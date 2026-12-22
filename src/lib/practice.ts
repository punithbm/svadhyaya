// Device speech voices, for the name buttons (Say.astro) that have no recorded clip.

const PREF = ['sa-IN', 'hi-IN', 'mr-IN', 'ne-NP', 'kn-IN'];

// Ranked candidates: voices installed on the device first (they always play),
// better-quality ones before plain ones, online voices last.
export function voiceList(): SpeechSynthesisVoice[] {
  if (!('speechSynthesis' in window)) return [];
  const vs = speechSynthesis.getVoices();
  const out: SpeechSynthesisVoice[] = [];
  for (const lang of PREF) {
    const cands = vs.filter((v) => v.lang.replace('_', '-').toLowerCase() === lang.toLowerCase());
    const score = (v: SpeechSynthesisVoice) => (v.localService ? 0 : 2) + (/premium|enhanced|natural|neural/i.test(v.name) ? 0 : 1);
    out.push(...cands.sort((a, b) => score(a) - score(b)));
  }
  // No Indian-language voice on this device: fall back to an English one.
  // Indian English first, male voices before female, then any English voice.
  const male = /rishi|male|aaron|daniel|arthur|fred|alex|tom|oliver|james/i;
  const en = vs.filter((v) => /^en[-_]/i.test(v.lang));
  const escore = (v: SpeechSynthesisVoice) => (/^en[-_]in/i.test(v.lang) ? 0 : 4) + (male.test(v.name) ? 0 : 2) + (v.localService ? 0 : 1);
  out.push(...en.sort((a, b) => escore(a) - escore(b)));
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
