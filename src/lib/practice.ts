// Listen-and-repeat drill on the device's own speech voice.
// The voice says a piece of the verse, stays quiet long enough for you to say it back,
// repeats, then moves on. At the end it says the whole verse once.

export type DrillVerse = { ref: string; dev: string[]; kn: string[] };
export type DrillOpts = { unit: 'line' | 'quarter'; reps: number; pause: number; rate: number };
type Hooks = {
  onChunk?: (ref: string, lineIdx: number | null, text: string, rep: number) => void;
  onTurn?: (seconds: number) => void;
  onVerse?: (ref: string) => void;
  onDone?: () => void;
};

const PREF = ['sa-IN', 'hi-IN', 'mr-IN', 'ne-NP', 'kn-IN'];

export function pickVoice(): SpeechSynthesisVoice | null {
  if (!('speechSynthesis' in window)) return null;
  const vs = speechSynthesis.getVoices();
  for (const lang of PREF) {
    const cands = vs.filter((v) => v.lang.replace('_', '-').toLowerCase() === lang.toLowerCase());
    // Prefer higher quality voices where the platform marks them.
    const best = cands.find((v) => /premium|enhanced|natural|neural|google/i.test(v.name)) ?? cands[0];
    if (best) return best;
  }
  return null;
}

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
  }

  private say(text: string, rate: number): Promise<number> {
    return new Promise((resolve) => {
      const u = new SpeechSynthesisUtterance(text);
      const v = this.voice;
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'hi-IN';
      u.rate = rate;
      let t0 = 0;
      u.onstart = () => (t0 = performance.now());
      const end = () => resolve(t0 ? (performance.now() - t0) / 1000 : text.length * 0.09 / rate);
      u.onend = end;
      u.onerror = end;
      speechSynthesis.speak(u);
    });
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
      const chunks: { line: number; text: string }[] = [];
      lines.forEach((l, i) => {
        if (o.unit === 'quarter') quarters(l).forEach((q) => chunks.push({ line: i, text: q }));
        else chunks.push({ line: i, text: strip(l) });
      });
      for (const c of chunks) {
        for (let r = 0; r < o.reps; r++) {
          if (this.stopped) return;
          this.hooks.onChunk?.(v.ref, c.line, c.text, r);
          const measured = await this.say(c.text, o.rate);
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
      const dur = await this.say(lines.map(strip).join(' । '), o.rate);
      if (this.stopped) return;
      const gap = Math.max(3, dur * o.pause + 1);
      this.hooks.onTurn?.(gap);
      await this.wait(gap);
    }
    this.hooks.onDone?.();
  }
}
