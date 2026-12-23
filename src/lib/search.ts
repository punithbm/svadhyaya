// Search over verses, chapters, classes, talks and the moments inside them. Runs in the browser on /search.json.
export type VerseRow = { r: string; d: string; k: string; i: string; e: string; p: string; km: string; w: string; a: string; s: 0 | 1 };
export type ChapterRow = { ch: number; en: string; kn: string; names: string; about: string };
/** o: the moments of a class or talk, [seconds, title]. */
export type TalkRow = { id: string; t: string; h: string; g: string; o: [number, string][] };
export type Data = { verses: VerseRow[]; chapters: ChapterRow[]; talks: TalkRow[] };
export type Moment = { talk: TalkRow; t: number | null; title: string };
export type Results = { verses: VerseRow[]; chapters: ChapterRow[]; moments: Moment[]; loose: boolean };

/** Lower case, no accents: "Kṛṣṇa’s" and "krsna's" read the same. */
export const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').toLowerCase().replace(/[’‘]/g, "'");
const words = (s: string) => ` ${plain(s).replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim()} `;

/** Roman Sanskrit the way people type it: karmanye, Krishna, sthitapragya. Spaces and spelling habits drop out. */
export const roman = (s: string) =>
  plain(s).replace(/[^a-z]/g, '')
    .replace(/chh|ch/g, 'c').replace(/ksh/g, 'ks').replace(/x/g, 'ks').replace(/sh/g, 's').replace(/([kgjtdpb])h/g, '$1').replace(/gy|jn/g, 'jn')
    .replace(/w/g, 'v').replace(/aa/g, 'a').replace(/ee/g, 'i').replace(/oo/g, 'u')
    .replace(/r[iu]/g, 'r').replace(/[nm](?=[^aeiouyrvnm])/g, 'n').replace(/m$/, 'n').replace(/([a-z])\1/g, '$1');

/** Devanagari or Kannada without spaces, dandas or nasal spelling differences. */
export const indic = (s: string) =>
  s.normalize('NFC').replace(/[ङञणनम]्(?=[क-म])/g, 'ं').replace(/[ಙಞಣನಮ]್(?=[ಕ-ಮ])/g, 'ಂ').replace(/[\s।॥ऽಽ॒॑,.\-–?!'"’‘“”\u200b-\u200d]/g, '');

const digits = (s: string) => s.replace(/[०-९]/g, (c) => String(c.charCodeAt(0) - 0x966)).replace(/[೦-೯]/g, (c) => String(c.charCodeAt(0) - 0xce6));
const STOP = new Set('a an and are as at be by do does for from how i in is it of on or say says that the this to was what when where which who why with about gita bhagavad verse verses'.split(' '));

export function makeSearch(data: Data) {
  const V = data.verses.map((v) => ({ v, e: words(v.e), p: words(v.p), w: words(v.w), i: roman(v.i), d: indic(v.d), k: indic(v.k), km: v.km }));
  const byRef = new Map(data.verses.map((v) => [v.r, v]));
  const C = data.chapters.map((c) => ({ c, n: words(`${c.en} ${c.names}`), r: roman(c.names), a: words(c.about), x: indic(`${c.kn} ${c.names}`) }));
  const M = data.talks.flatMap((talk) => [
    { m: { talk, t: null, title: talk.t } as Moment, n: words(`${talk.t} ${talk.g}`), top: 3 },
    ...talk.o.map(([t, title]) => ({ m: { talk, t, title } as Moment, n: words(title), top: 0 })),
  ]);
  const none = (): Results => ({ verses: [], chapters: [], moments: [], loose: false });

  return (input: string): Results => {
    const q = digits(input).trim().slice(0, 200);
    if (!q) return none();

    // A verse, chapter or class number. "2.47", "2:47", "2 47", "chapter 2", "class 45".
    const ref = q.match(/^\D{0,24}?(\d{1,2})\s*(?:[.:,/\s-]|verse|ಶ್ಲೋಕ|श्लोक)+\s*(\d{1,2})\D{0,3}$/iu);
    if (ref) { const v = byRef.get(`${+ref[1]}.${+ref[2]}`); return { ...none(), verses: v ? [v] : [], chapters: data.chapters.filter((c) => !v && c.ch === +ref[1]) }; }
    const cls = q.match(/^(?:class|ತರಗತಿ)\s*#?(\d{1,3})$/iu);
    if (cls) return { ...none(), moments: M.filter((x) => x.m.t === null && x.m.talk.h === `/classes/${+cls[1]}`).map((x) => x.m) };
    const chap = q.match(/^(?:chapter|ch|adhyaya|ಅಧ್ಯಾಯ|अध्याय)?\.?\s*(\d{1,2})$/iu);
    if (chap) return { ...none(), chapters: data.chapters.filter((c) => c.ch === +chap[1]) };

    // Devanagari or Kannada letters.
    if (/[\u0900-\u097f\u0c80-\u0cff]/.test(q)) {
      const x = indic(q);
      if (x.length < 2) return none();
      const ks = q.split(/\s+/).filter((s) => s.length > 1);
      const hit = V.filter((r) => r.d.includes(x) || r.k.includes(x));
      const mean = V.filter((r) => !hit.includes(r) && ks.length && ks.every((k) => r.km.includes(k)));
      return { ...none(), verses: [...hit, ...mean].map((r) => r.v), chapters: C.filter((r) => r.x.includes(x)).map((r) => r.c) };
    }

    const all = words(q).trim().split(' ').filter(Boolean);
    const kept = all.filter((t) => !STOP.has(t));
    const toks = kept.length ? kept : all;
    const phrase = all.join(' ');
    const rq = roman(q);
    // Matches at the start of a word: "medit" finds meditation. Whole words count for more.
    const at = (text: string, t: string) => (text.includes(` ${t} `) ? 1 : t.length > 2 && text.includes(` ${t}`) ? 0.6 : 0);
    const run = (every: boolean): Results => {
      const need = (hits: number[]) => (every ? hits.every(Boolean) : hits.some(Boolean));
      const verses = V.map((r) => {
        const hits = toks.map((t) => Math.max(at(r.e, t) * 3, at(r.p, t) * 2, at(r.w, t) * 1.5));
        let s = need(hits) ? hits.reduce((a, b) => a + b, 0) / (every ? toks.length : 1) : 0;
        if (s && all.length > 1 && (r.e.includes(` ${phrase} `) || r.p.includes(` ${phrase} `))) s += 5;
        if (rq.length > 3 && r.i.includes(rq)) s += rq.length > 7 ? 12 : 2.5;
        return { r, s };
      }).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).map((x) => x.r.v);
      const chapters = C.filter((r) => need(toks.map((t) => at(r.n, t))) || (rq.length > 4 && r.r.includes(rq)) || (every && toks.every((t) => at(r.a, t) === 1))).map((r) => r.c);
      const moments = M.map((x) => {
        const hits = toks.map((t) => at(x.n, t));
        return { x, s: need(hits) ? hits.reduce((a, b) => a + b, 0) + x.top + (all.length > 1 && x.n.includes(` ${phrase} `) ? 4 : 0) : 0 };
      }).filter((y) => y.s > 0).sort((a, b) => b.s - a.s).map((y) => y.x.m);
      return { verses, chapters, moments, loose: !every };
    };
    const exact = run(true);
    return exact.verses.length || exact.chapters.length || exact.moments.length || toks.length < 2 ? exact : run(false);
  };
}
