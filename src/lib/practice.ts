// Listen-and-repeat drill on the device's own speech voice.
// The voice says a piece of the verse, stays quiet long enough for you to say it back,
// repeats, then moves on. At the end it says the whole verse once.

export type DrillVerse = { ref: string; dev: string[]; kn: string[]; iast?: string[]; audio?: string[] };
export type DrillOpts = { unit: 'line' | 'quarter'; reps: number; pause: number; rate: number };
type Hooks = {
  onChunk?: (ref: string, lineIdx: number | null, text: string, rep: number) => void;
  onTurn?: (seconds: number) => void;
  onVerse?: (ref: string) => void;
  onDone?: () => void;
  onVoice?: (v: SpeechSynthesisVoice | null) => void;
  onSource?: (s: 'recording' | 'device') => void;
  onBlocked?: () => void;
};

const PREF = ['sa-IN', 'hi-IN', 'mr-IN', 'ne-NP', 'kn-IN'];

// Voices that failed to make any sound this session (Chrome's online "Google" voices often do).
const broken = new Set<string>((() => { try { return JSON.parse(sessionStorage.getItem('badVoices') || '[]'); } catch { return []; } })());
const markBroken = (uri: string) => { broken.add(uri); try { sessionStorage.setItem('badVoices', JSON.stringify([...broken])); } catch {} };

// Ranked candidates: voices installed on the device first (they always play),
// better-quality ones before plain ones, online voices last.
export function voiceList(): SpeechSynthesisVoice[] {
  if (!('speechSynthesis' in window)) return [];
  const vs = speechSynthesis.getVoices().filter((v) => !broken.has(v.voiceURI));
  const out: SpeechSynthesisVoice[] = [];
  for (const lang of PREF) {
    const cands = vs.filter((v) => v.lang.replace('_', '-').toLowerCase() === lang.toLowerCase());
    const score = (v: SpeechSynthesisVoice) => (v.localService ? 0 : 2) + (/premium|enhanced|natural|neural/i.test(v.name) ? 0 : 1);
    out.push(...cands.sort((a, b) => score(a) - score(b)));
  }
  // No Indian-language voice on this device: an English voice reads the verse in Roman letters.
  // Indian English first, male voices before female, then any English voice.
  const male = /rishi|male|aaron|daniel|arthur|fred|alex|tom|oliver|james/i;
  const en = vs.filter((v) => /^en[-_]/i.test(v.lang));
  const escore = (v: SpeechSynthesisVoice) => (/^en[-_]in/i.test(v.lang) ? 0 : 4) + (male.test(v.name) ? 0 : 2) + (v.localService ? 0 : 1);
  out.push(...en.sort((a, b) => escore(a) - escore(b)));
  return out;
}
export const isRoman = (v: SpeechSynthesisVoice | null) => !!v && /^en[-_]/i.test(v.lang);
// IAST without diacritics reads better with an English voice.
const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[|‖]+/g, ' ').replace(/'/g, '').replace(/\s+/g, ' ').trim();
export const pickVoice = (): SpeechSynthesisVoice | null => voiceList()[0] ?? null;

export function voicesReady(): Promise<void> {
  return new Promise((res) => {
    if (!('speechSynthesis' in window)) return res();
    if (speechSynthesis.getVoices().length) return res();
    speechSynthesis.addEventListener('voiceschanged', () => res(), { once: true });
    setTimeout(res, 1500);
  });
}

const strip = (s: string) => s.replace(/[।॥|‖]/g, ' ').replace(/\s+/g, ' ').trim();

// Split a half-verse into two quarters at the word break nearest its middle.
export function quarters(line: string): string[] {
  const words = strip(line).split(' ');
  if (words.length < 2) return [strip(line)];
  const total = words.join('').length;
  let acc = 0, best = 1, bestDiff = Infinity;
  for (let i = 0; i < words.length - 1; i++) {
    acc += words[i].length;
    const d = Math.abs(acc - total / 2);
    if (d < bestDiff) { bestDiff = d; best = i + 1; }
  }
  return [words.slice(0, best).join(' '), words.slice(best).join(' ')];
}

export class Drill {
  private stopped = false;
  private timer: number | undefined;
  private wake: (() => void) | null = null;
  voice: SpeechSynthesisVoice | null = null;
  private seen = new Map<string, number>();
  private short = new Map<string, boolean>();
  constructor(private hooks: Hooks = {}) {}

  stop() {
    this.stopped = true;
    clearTimeout(this.timer);
    this.wake?.();
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    try { this.audio.pause(); } catch {}
  }

  private say(c: { text: string; roman: string }, rate: number, tries = 0): Promise<number> {
    return new Promise(async (resolve) => {
      const text = isRoman(this.voice) ? c.roman : c.text;
      // Chrome cuts off an utterance that is queued right after a cancel; let the engine settle.
      if (speechSynthesis.speaking || speechSynthesis.pending) { speechSynthesis.cancel(); await new Promise((r) => setTimeout(r, 150)); }
      if (this.stopped) return resolve(0);
      const u = new SpeechSynthesisUtterance(text);
      const v = this.voice;
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'hi-IN';
      u.rate = isRoman(v) ? Math.min(1, rate + 0.15) : rate;
      u.volume = 1;
      let t0 = 0;
      let done = false;
      const estimate = (text.length * 0.09) / rate;
      u.onstart = () => (t0 = performance.now());
      const finish = async (err?: string) => {
        if (done) return;
        done = true;
        clearTimeout(guard);
        const dur = t0 ? (performance.now() - t0) / 1000 : 0;
        if (this.stopped) return resolve(dur);
        if (err === 'not-allowed') { this.hooks.onBlocked?.(); return resolve(estimate); }
        // A real failure: drop this voice and use the next one.
        if (err && err !== 'interrupted' && err !== 'canceled' && v && tries < 3) {
          markBroken(v.voiceURI);
          this.voice = pickVoice();
          this.hooks.onVoice?.(this.voice);
          return resolve(this.say(c, rate, tries + 1));
        }
        // Cut off almost at once: try once more after a pause, then give up on this voice
        // (macOS voices sometimes stop reading Devanagari in Chrome).
        if (!err && dur < 0.3 && v && tries < 10) {
          if (this.short.get(v.voiceURI)) {
            markBroken(v.voiceURI);
            this.voice = pickVoice();
            this.hooks.onVoice?.(this.voice);
          } else this.short.set(v.voiceURI, true);
          await new Promise((r) => setTimeout(r, 300));
          return resolve(this.say(c, rate, tries + 1));
        }
        if (v && dur >= 0.3) this.short.delete(v.voiceURI);
        resolve(dur > 0.3 ? dur : estimate);
      };
      // Some online voices never start; move on after 4 seconds.
      const guard = window.setTimeout(() => { if (!t0) { speechSynthesis.cancel(); finish('no-start'); } }, 4000);
      u.onend = () => finish();
      u.onerror = (e) => finish(e.error);
      speechSynthesis.speak(u);
    });
  }

  // Play a recorded clip. The speed setting (0.5 to 0.85 for the device voice) maps to
  // 0.8 to 1.1 here, because the recording is already slow. Pitch is kept.
  private audio = new Audio();
  private play(url: string, rate: number): Promise<number> {
    return new Promise((resolve) => {
      const a = this.audio;
      a.src = url;
      a.playbackRate = Math.min(1.2, Math.max(0.7, 0.8 + (rate - 0.5) * (0.3 / 0.35)));
      (a as any).preservesPitch = true;
      const t0 = performance.now();
      const end = () => { a.onended = a.onerror = null; resolve((performance.now() - t0) / 1000); };
      a.onended = end;
      a.onerror = end;
      this.wake = end;
      a.play().catch(end);
    });
  }
  private async playAll(urls: string[], rate: number): Promise<number> {
    let total = 0;
    for (const u of urls) { if (this.stopped) break; total += await this.play(u, rate); }
    return total;
  }

  private wait(sec: number): Promise<void> {
    return new Promise((res) => {
      this.wake = res;
      this.timer = window.setTimeout(res, sec * 1000);
    });
  }

  async run(list: DrillVerse[], o: DrillOpts) {
    this.stopped = false;
    await voicesReady();
    this.voice = pickVoice();
    const useKannada = this.voice?.lang.toLowerCase().startsWith('kn');
    for (const v of list) {
      if (this.stopped) return;
      this.hooks.onVerse?.(v.ref);
      const lines = useKannada ? v.kn : v.dev;
      const roman = (v.iast ?? lines).map(plain);
      const rec = v.audio;
      const chunks: { line: number; text: string; roman: string }[] = [];
      lines.forEach((l, i) => {
        // Recordings are per half-verse, so with a recording the piece is always a half-verse.
        if (o.unit === 'quarter' && !rec) {
          const r = quarters(roman[i]);
          quarters(l).forEach((q, k) => chunks.push({ line: i, text: q, roman: r[k] ?? roman[i] }));
        } else chunks.push({ line: i, text: strip(l), roman: roman[i] });
      });
      this.hooks.onSource?.(rec ? 'recording' : 'device');
      for (const c of chunks) {
        for (let r = 0; r < o.reps; r++) {
          if (this.stopped) return;
          this.hooks.onChunk?.(v.ref, c.line, c.text, r);
          const measured = rec ? await this.play(rec[c.line], o.rate) : await this.say(c, o.rate);
          // Some browsers report a short duration on repeats; keep the longest seen.
          const dur = Math.max(measured, this.seen.get(c.text) ?? 0);
          this.seen.set(c.text, dur);
          if (this.stopped) return;
          const gap = Math.max(1.5, dur * o.pause + 0.5);
          this.hooks.onTurn?.(gap);
          await this.wait(gap);
        }
      }
      // whole verse once, then your turn
      if (this.stopped) return;
      this.hooks.onChunk?.(v.ref, null, '', 0);
      const dur = rec ? await this.playAll(rec, o.rate) : await this.say({ text: lines.map(strip).join(' । '), roman: roman.join(', ') }, o.rate);
      if (this.stopped) return;
      const gap = Math.max(3, dur * o.pause + 1);
      this.hooks.onTurn?.(gap);
      await this.wait(gap);
    }
    this.hooks.onDone?.();
  }
}
