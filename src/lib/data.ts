import versesJson from '../data/verses.json';
import lecturesJson from '../data/lectures.json';
import chaptersJson from '../data/chapters.json';

export type Verse = {
  ref: string;
  ch: number;
  n: number;
  speaker: string | null;
  dev: string[];
  kn: string[];
  iast: string[];
  en: { sivananda: string; purohit: string };
  knMeaning: string | null;
  lectures: string[];
  /** Where Swami chants this verse in a class, in seconds. */
  chants: { id: string; a: number; b: number }[];
  /** Swami's recitation as an audio file, where cut. */
  swami: string | null;
  /** Recitation from the gita/gita dataset, played where Swami's is missing. */
  recite: string;
  /** Word by word: [word, meaning]. */
  words: [string, string][];
};
export type Lecture = {
  id: string;
  num: number;
  ch: number;
  from: number | null;
  to: number | null;
  kind: string;
  hasSummary: boolean;
  title: string;
  duration: number;
  date: string | null;
  outline: { t: number; title: string }[];
};

export const verses = versesJson as Verse[];
export const lectures = lecturesJson as Lecture[];
export const chapters = chaptersJson as { ch: number; verses: number; lectures: string[]; taught: number }[];
export const lectureById = Object.fromEntries(lectures.map((l) => [l.id, l]));
/** Number of the class that teaches a verse, if there is one. */
export const classOf = (v: Verse): number | null => lectureById[v.lectures[0] ?? v.chants[0]?.id]?.num ?? null;
export const verseByRef = Object.fromEntries(verses.map((v) => [v.ref, v]));
export const versesOf = (ch: number) => verses.filter((v) => v.ch === ch);

export { fmtTime } from './time';
export const mins = (s: number) => Math.round(s / 60);
export const lectureRange = (l: Lecture) =>
  l.from == null ? 'Summary' : l.from === l.to ? `${l.ch}.${l.from}` : `${l.ch}.${l.from}–${l.to}`;
export const knDigits = (s: string | number) => String(s).replace(/\d/g, (d) => '೦೧೨೩೪೫೬೭೮೯'[+d]);
