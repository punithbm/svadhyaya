// Builds src/data/*.json from data/raw (gita/gita dataset, Unlicense) and
// the Vedanta Society of New York playlist metadata (titles, durations, chapters).
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import Sanscript from '@indic-transliteration/sanscript';

const root = path.resolve(import.meta.dirname, '..');
const raw = (f) => JSON.parse(fs.readFileSync(path.join(root, 'data/raw', f), 'utf8'));
const out = (f, d) => {
  fs.mkdirSync(path.join(root, 'src/data'), { recursive: true });
  fs.writeFileSync(path.join(root, 'src/data', f), JSON.stringify(d));
};

const verses = raw('verse.json');
const translations = raw('translation.json');
const tr = (author) =>
  Object.fromEntries(
    translations.filter((t) => t.authorName === author).map((t) => [t.verse_id, clean(t.description)]),
  );
function clean(s) {
  return s
    .replace(/^\s*।।\s*\d+\.\d+\s*।।\s*/, '')
    .replace(/\s+/g, ' ')
    .trim();
}
// House style: no em dashes, even inside the old translations.
const noDash = (t) => t.replace(/\s*[—―]\s*/g, ', ').replace(/,\s*([,.;:!?])/g, '$1');
const sivananda = tr('Swami Sivananda');
const purohit = tr('Shri Purohit Swami');

// Kannada meanings (machine-drafted, reviewed by readers), optional.
const knMeaning = {};
for (let c = 1; c <= 18; c++) {
  const f = path.join(root, 'data/kannada', `kn-${String(c).padStart(2, '0')}.json`);
  if (!fs.existsSync(f)) continue;
  for (const row of JSON.parse(fs.readFileSync(f, 'utf8'))) knMeaning[row.ref] = row.kn.trim();
}

const SPEAKERS = [
  ['धृतराष्ट्र उवाच', 'dhritarashtra'],
  ['सञ्जय उवाच', 'sanjaya'],
  ['अर्जुन उवाच', 'arjuna'],
  ['श्री भगवानुवाच', 'krishna'],
  ['श्रीभगवानुवाच', 'krishna'],
];

function splitVerse(text) {
  let t = text.replace(/[।॥]*\s*\d+\.\d+\s*[।॥]+/g, '॥').replace(/\s+/g, ' ').trim();
  let speaker = null;
  for (const [s, id] of SPEAKERS) {
    if (t.startsWith(s)) {
      speaker = id;
      t = t.slice(s.length).trim();
      break;
    }
  }
  // A line ends at every danda. Keep the danda on the line.
  const lines = t
    .split(/(?<=[।॥])/)
    .map((l) => l.trim())
    .filter((l) => l && l !== '॥' && l !== '।');
  // Fold a stray trailing double danda back on the last line.
  return { speaker, lines: lines.map((l, i) => (i === lines.length - 1 ? l.replace(/।$/, '॥') : l)) };
}

const tl = (s, to) => Sanscript.t(s, 'devanagari', to);
const toIast = (s) =>
  tl(s, 'iast')
    .replace(/\|\|/g, '‖')
    .replace(/\|/g, '|')
    .replace(/\s+([|‖])/g, ' $1');

// Word-by-word meanings, "word—meaning; word—meaning". Three words come without a meaning in the
// dataset, and 11.19 has none at all (left out).
const WORD_GAPS = { tathā: 'and also', 'saḥ': 'that person', 'mām': 'Me' };
const wordsOf = (text) => {
  const list = text.replace(/\s+/g, ' ').split(';').map((p) => p.trim()).filter(Boolean).map((p) => {
    const m = p.match(/^(.*?)\s*—\s*(.+)$/) ?? p.match(/^(\S+)-(\S+)$/);
    return m ? [m[1].trim(), noDash(m[2]).trim().replace(/\.$/, '')] : WORD_GAPS[p] ? [p, WORD_GAPS[p]] : null;
  });
  return list.length && list.every(Boolean) ? list : [];
};

const outVerses = [];
for (const v of verses) {
  const ch = v.chapter_number;
  let n = v.verse_number;
  // Chapter 13: most editions, and Shankara's text that Swami Sarvapriyananda teaches from,
  // count 34 verses and leave out Arjuna's opening question. We keep it as 13.0.
  if (ch === 13) n -= 1;
  const { speaker, lines } = splitVerse(v.text);
  outVerses.push({
    ref: `${ch}.${n}`,
    ch,
    n,
    speaker,
    dev: lines,
    kn: lines.map((l) => tl(l, 'kannada')),
    iast: lines.map(toIast),
    en: { sivananda: noDash(sivananda[v.id] ?? ''), purohit: noDash(purohit[v.id] ?? '') },
    knMeaning: knMeaning[`${ch}.${n}`] ?? null,
    words: wordsOf(v.word_meanings ?? ''),
  });
}

// Lectures: parse "Chapter 2 Verses 11-12" style titles.
const playlist = fs
  .readFileSync(path.join(root, 'data/raw/gita_playlist.tsv'), 'utf8')
  .trim()
  .split('\n')
  .map((l) => l.split('\t'));
const lectures = [];
for (const [, id, duration, title] of playlist) {
  const metaFile = path.join(root, 'data/raw/lectures', `${id}.json`);
  const meta = fs.existsSync(metaFile) ? JSON.parse(fs.readFileSync(metaFile, 'utf8')) : {};
  const num = Number(title.match(/^(\d+)/)[1]);
  const ch = Number(title.match(/Chapter\s+(\d+)/i)[1]);
  const vm = title.match(/Verses?\s+(\d+)(?:\s*-\s*(\d+))?/i);
  const from = vm ? Number(vm[1]) : null;
  const to = vm ? Number(vm[2] ?? vm[1]) : null;
  const kind = /Summary|Overview/i.test(title) && !vm ? 'summary' : /Cont/i.test(title) ? 'continued' : /Revision/i.test(title) ? 'revision' : 'verses';
  const outline = (meta.chapters ?? [])
    .map((c) => ({ t: Math.round(c.start_time), title: c.title.replace(/^<Untitled Chapter \d+>$/, 'Opening') }))
    .filter((c, i, a) => a.length > 1);
  lectures.push({
    id,
    num,
    ch,
    from,
    to,
    kind,
    hasSummary: /Summary|Overview/i.test(title),
    title: title.replace(/\s*[|Il]\s*Swami Sarvapriyananda\s*$/, '').replace(/^\d+\.?\s*/, '').replace(/\s+I\s+/g, ' | ').replace(/\s+l\s+/g, ' | ').replace(/\s+/g, ' ').trim(),
    duration: Number(duration),
    date: meta.upload_date ?? null,
    outline,
  });
}
lectures.sort((a, b) => a.num - b.num);

// Attach lectures to verses.
const byRef = Object.fromEntries(outVerses.map((v) => [v.ref, v]));
for (const v of outVerses) v.lectures = [];
for (const l of lectures) {
  if (l.from == null) continue;
  for (let n = l.from; n <= l.to; n++) byRef[`${l.ch}.${n}`]?.lectures.push(l.id);
}

// Where Swami chants each verse in a class (scripts/find-chants.py): times for the embed.
const lecNum = Object.fromEntries(lectures.map((l) => [l.id, l.num]));
for (const v of outVerses) v.chants = [];
const chantDir = path.join(root, 'data/raw/chants');
if (fs.existsSync(chantDir)) {
  for (const f of fs.readdirSync(chantDir).filter((f) => f.endsWith('.json'))) {
    const c = JSON.parse(fs.readFileSync(path.join(chantDir, f), 'utf8'));
    if (!(c.id in lecNum)) continue;
    for (const x of c.chants) byRef[x.ref]?.chants.push({ id: c.id, a: x.a, b: x.b });
  }
  for (const v of outVerses) v.chants.sort((p, q) => lecNum[p.id] - lecNum[q.id]);
}
// Swami's recitation cut into a file (scripts/cut-chants.py), with the Vedanta Society's permission,
// and the recitation from the gita/gita dataset that stands in until there is one.
// Browsers keep audio for 30 days, so the address changes whenever the file does.
const stamped = (f) => `${f}?v=${createHash('md5').update(fs.readFileSync(path.join(root, 'public', f))).digest('hex').slice(0, 6)}`;
for (const v of outVerses) {
  const f = `/audio/swami/${v.ch}/${v.n}.m4a`;
  v.swami = fs.existsSync(path.join(root, 'public', f)) ? stamped(f) : null;
  const r = `/audio/recite/${v.ch}/${v.n}.mp3`;
  if (!fs.existsSync(path.join(root, 'public', r))) throw new Error(`no recitation for ${v.ref}`);
  v.recite = stamped(r);
}

const chapters = [];
for (let c = 1; c <= 18; c++) {
  const vs = outVerses.filter((v) => v.ch === c && v.n > 0);
  chapters.push({
    ch: c,
    verses: vs.length,
    lectures: lectures.filter((l) => l.ch === c).map((l) => l.id),
    taught: vs.filter((v) => v.lectures.length).length,
  });
}

out('verses.json', outVerses);
out('lectures.json', lectures);
out('chapters.json', chapters);
const kn = outVerses.filter((v) => v.knMeaning).length;
console.log(
  `verses ${outVerses.length}, lectures ${lectures.length}, verses with a class ${outVerses.filter((v) => v.lectures.length).length}, with Swami's chant marked ${outVerses.filter((v) => v.chants.length).length}, as audio ${outVerses.filter((v) => v.swami).length}, kannada meanings ${kn}`,
);

// Key moments from YouTube chapter markers (data/raw/chapters/<id>.json, empty when a talk has none).
function chaptersOf(id) {
  const f = path.join(root, 'data/raw/chapters', `${id}.json`);
  let c = [];
  try { c = JSON.parse(fs.readFileSync(f, 'utf8')); } catch {}
  if (!Array.isArray(c) || c.length < 2) return [];
  return c.map((x) => ({ t: Math.round(x.start_time), title: noDash(String(x.title)).replace(/^<Untitled Chapter \d+>$/, 'Opening').trim() }));
}

// Other teaching series (Upanishads, introductory texts, talks).
const plDir = path.join(root, 'data/raw/playlists');
const series = {};
if (fs.existsSync(plDir)) {
  for (const f of fs.readdirSync(plDir).filter((f) => f.endsWith('.tsv') && f !== 'list.tsv')) {
    const rows = fs
      .readFileSync(path.join(plDir, f), 'utf8')
      .trim()
      .split('\n')
      .filter(Boolean)
      .map((l) => {
        const [id, duration, ...t] = l.split('\t');
        const title = t.join('\t');
        const num = title.match(/^(\d+)\.\s/);
        return {
          id,
          duration: Number(duration) || 0,
          n: num ? Number(num[1]) : null,
          outline: chaptersOf(id),
          title: title.replace(/\s*[|]\s*Swami Sarvapriyananda.*$/, '').replace(/\s*by Swami Sarvapriyananda\s*$/, '').replace(/^\|\|\s*|\s*\|\|$/g, '').replace(/^\d+\.\s*/, '').replace(/\s*\|\s*$/, '').replace(/\s+\|\s+/g, ': ').trim(),
        };
      })
      .filter((r) => r.duration > 0);
    // Numbered series: oldest first. Otherwise keep the playlist's own order.
    if (rows.filter((r) => r.n != null).length >= rows.length / 2) rows.sort((a, b) => (a.n ?? 1e9) - (b.n ?? 1e9));
    series[f.replace('.tsv', '')] = rows;
  }
}
out('series.json', series);
console.log(`series ${Object.keys(series).length}, talks ${Object.values(series).reduce((a, r) => a + r.length, 0)}`);
