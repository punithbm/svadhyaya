// The search index, loaded only when someone opens the search page (src/lib/search.ts).
import { chapters, lectures, verses } from '../lib/data';
import { classTitle } from '../lib/seo';
import { yogaName, yogaNameKn } from '../lib/names';
import { chapterInfo } from '../content/chapters';
import { texts } from '../content/journey';
import series from '../data/series.json';
import type { Data } from '../lib/search';

type Talk = { id: string; title: string; outline?: { t: number; title: string }[] };
const moments = (o: Talk['outline'] = []) => o.filter((x) => !/^(opening|intro(duction)?|closing)$/i.test(x.title)).map((x): [number, string] => [x.t, x.title]);
const seen = new Set<string>();
const data: Data = {
  verses: verses.map((v) => ({
    r: v.ref, d: v.dev.join('\n'), k: v.kn.join('\n'), i: v.iast.join('\n'), e: v.en.sivananda, p: v.en.purohit, km: v.knMeaning ?? '',
    w: v.words.map((w) => w.join(' ')).join(' '), a: v.swami ?? v.recite, s: v.swami ? 1 : 0,
  })),
  chapters: chapters.map(({ ch }) => {
    const c = chapterInfo[ch];
    return { ch, en: c.name.en, kn: c.name.kn, names: `${yogaName(ch)} ${c.sa} ${yogaNameKn(ch)}`, about: c.summary.en };
  }),
  talks: [
    ...lectures.map((l) => ({ id: l.id, t: classTitle(l), h: `/classes/${l.num}`, g: 'Gita class', o: moments(l.outline) })),
    ...texts.flatMap((t) => ((series as Record<string, Talk[]>)[t.playlist] ?? []).map((x) => ({ id: x.id, t: x.title, h: `/texts/${t.slug}`, g: t.name, o: moments(x.outline) }))),
  ].filter((x) => !seen.has(x.id) && seen.add(x.id)),
};
export const GET = () => new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json' } });
