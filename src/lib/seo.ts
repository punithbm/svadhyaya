// Titles, descriptions and structured data for search engines and AI tools.
import { lectureRange, type Lecture, type Verse } from './data';
import { yogaName } from './names';
import { chapterInfo } from '../content/chapters';

export const SITE_NAME = 'Svādhyāya';

/** Cut at a word, so descriptions do not end mid-word in search results. */
export const clip = (s: string, max = 158) => {
  const t = s.replace(/\s+/g, ' ').trim();
  return t.length <= max ? t : t.slice(0, max - 1).replace(/\s+\S*$/, '').replace(/[,;:.]$/, '') + '…';
};

export const verseName = (v: Verse) => `Bhagavad Gita ${v.ref}`;
export const chapterTitle = (ch: number) => `Bhagavad Gita Chapter ${ch}: ${chapterInfo[ch].name.en}`;
export const classTitle = (l: Lecture) =>
  l.from == null ? `Bhagavad Gita Chapter ${l.ch} summary, class ${l.num}` : `Bhagavad Gita ${lectureRange(l)}, class ${l.num}`;

/** What a class covers: "verse 13.7", "verses 3.40–42", "a summary of chapter 2". */
export const covers = (l: Lecture) =>
  l.from == null ? `a summary of chapter ${l.ch}` : `${l.from === l.to ? 'verse' : 'verses'} ${lectureRange(l)}`;

const abs = (site: URL | undefined, path: string) => new URL(path, site).href;

export const crumbs = (site: URL | undefined, items: [string, string][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(site, path) })),
});

const gita = (site: URL | undefined) => ({ '@type': 'Book', '@id': abs(site, '/gita#book'), name: 'Bhagavad Gita', inLanguage: 'sa', url: abs(site, '/gita') });

export const bookLd = (site: URL | undefined, chapters: number[]) => ({
  ...gita(site),
  alternateName: ['Bhagavad Gītā', 'भगवद्गीता', 'ಭಗವದ್ಗೀತೆ'],
  hasPart: chapters.map((ch) => ({ '@type': 'Chapter', position: ch, name: chapterInfo[ch].name.en, alternateName: [chapterInfo[ch].sa, chapterInfo[ch].iast, yogaName(ch)], url: abs(site, `/gita/${ch}`) })),
});

export const chapterLd = (site: URL | undefined, ch: number) => ({
  '@type': 'Chapter',
  name: chapterTitle(ch),
  alternateName: [chapterInfo[ch].sa, chapterInfo[ch].iast, yogaName(ch)],
  position: ch,
  abstract: chapterInfo[ch].summary.en,
  url: abs(site, `/gita/${ch}`),
  isPartOf: gita(site),
});

export const verseLd = (site: URL | undefined, v: Verse) => ({
  '@type': 'CreativeWork',
  name: verseName(v),
  url: abs(site, `/gita/${v.ch}/${v.n}`),
  position: v.ref,
  inLanguage: 'sa',
  text: v.dev.join('\n'),
  isPartOf: { '@type': 'Chapter', name: chapterTitle(v.ch), url: abs(site, `/gita/${v.ch}`), isPartOf: gita(site) },
  workTranslation: [
    { '@type': 'CreativeWork', inLanguage: 'en', text: v.en.sivananda, translator: { '@type': 'Person', name: 'Swami Sivananda' } },
    ...(v.knMeaning ? [{ '@type': 'CreativeWork', inLanguage: 'kn', text: v.knMeaning }] : []),
  ],
  audio: { '@type': 'AudioObject', name: `${verseName(v)} recitation`, contentUrl: abs(site, v.swami ?? v.recite), encodingFormat: v.swami ? 'audio/mp4' : 'audio/mpeg' },
});

export const videoLd = (l: Lecture) => ({
  '@type': 'VideoObject',
  name: l.title,
  description: `Swami Sarvapriyananda teaches ${covers(l)} of the Bhagavad Gita, at the Vedanta Society of New York.`,
  thumbnailUrl: `https://i.ytimg.com/vi/${l.id}/hqdefault.jpg`,
  ...(l.date ? { uploadDate: `${l.date.slice(0, 4)}-${l.date.slice(4, 6)}-${l.date.slice(6, 8)}T00:00:00Z` } : {}),
  duration: `PT${Math.floor(l.duration / 60)}M${Math.round(l.duration % 60)}S`,
  embedUrl: `https://www.youtube.com/embed/${l.id}`,
  inLanguage: 'en',
  creator: { '@type': 'Person', name: 'Swami Sarvapriyananda' },
  publisher: { '@type': 'Organization', name: 'Vedanta Society of New York', url: 'https://vedantany.org' },
});
