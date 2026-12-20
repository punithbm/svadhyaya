// Listen-and-repeat drill on the device's own speech voice.
// The voice says a piece of the verse, stays quiet long enough for you to say it back,
// repeats, then moves on. At the end it says the whole verse once.

export type DrillVerse = { ref: string; dev: string[]; kn: string[]; audio?: string[] };
export type DrillOpts = { unit: 'line' | 'quarter'; reps: number; pause: number; rate: number };
type Hooks = {
  onChunk?: (ref: string, lineIdx: number | null, text: string, rep: number) => void;
  onTurn?: (seconds: number) => void;
  onVerse?: (ref: string) => void;
  onDone?: () => void;
  onVoice?: (v: SpeechSynthesisVoice | null) => void;
  onSource?: (s: 'recording' | 'device') => void;
};

const PREF = ['sa-IN', 'hi-IN', 'mr-IN', 'ne-NP', 'kn-IN'];

// Voices that failed to make any sound this session (Chrome's online "Google" voices often do).
const broken = new Set<string>();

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
  return out;
}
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
  constructor(private hooks: Hooks = {}) {}

  stop() {
    this.stopped = true;
    clearTimeout(this.timer);
    this.wake?.();
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    try { this.audio.pause(); } catch {}
  }

  private say(text: string, rate: number, tries = 0): Promise<number> {
    return new Promise((resolve) => {
      const u = new SpeechSynthesisUtterance(text);
      const v = this.voice;
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'hi-IN';
      u.rate = rate;
      u.volume = 1;
      let t0 = 0;
      let done = false;
      u.onstart = () => (t0 = performance.now());
      const finish = (ok: boolean) => {
        if (done) return;
        done = true;
        clearTimeout(guard);
        const dur = t0 ? (performance.now() - t0) / 1000 : 0;
        // No sound came out (error, or it "ended" instantly): drop this voice and try the next one.
        if (!this.stopped && v && (!ok || dur < 0.25) && tries < 3) {
          broken.add(v.voiceURI);
          speechSynthesis.cancel();
          this.voice = pickVoice();
          this.hooks.onVoice?.(this.voice);
          return resolve(this.say(text, rate, tries + 1));
        }
        resolve(dur || (text.length * 0.09) / rate);
      };
      // Some online voices never start at all; give up on them after 4 seconds.
      const guard = window.setTimeout(() => { if (!t0) finish(false); }, 4000);
      u.onend = () => finish(true);
      u.onerror = (e) => finish(e.error === 'interrupted' || e.error === 'canceled');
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
      const rec = v.audio;
      const chunks: { line: number; text: string }[] = [];
      lines.forEach((l, i) => {
        // Recordings are per half-verse, so with a recording the piece is always a half-verse.
        if (o.unit === 'quarter' && !rec) quarters(l).forEach((q) => chunks.push({ line: i, text: q }));
        else chunks.push({ line: i, text: strip(l) });
      });
      this.hooks.onSource?.(rec ? 'recording' : 'device');
      for (const c of chunks) {
        for (let r = 0; r < o.reps; r++) {
          if (this.stopped) return;
          this.hooks.onChunk?.(v.ref, c.line, c.text, r);
          const measured = rec ? await this.play(rec[c.line], o.rate) : await this.say(c.text, o.rate);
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
      const dur = rec ? await this.playAll(rec, o.rate) : await this.say(lines.map(strip).join(' । '), o.rate);
      if (this.stopped) return;
      const gap = Math.max(3, dur * o.pause + 1);
      this.hooks.onTurn?.(gap);
      await this.wait(gap);
    }
    this.hooks.onDone?.();
  }
}
