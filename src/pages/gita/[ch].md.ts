// A whole chapter as Markdown, for AI tools and anyone who wants plain text.
import type { APIContext } from 'astro';
import { chapters, lectureById, versesOf } from '../../lib/data';
import { chapterInfo, speakers } from '../../content/chapters';
import { chapterTitle } from '../../lib/seo';

export const getStaticPaths = () => chapters.map((c) => ({ params: { ch: String(c.ch) } }));

export function GET({ params, site }: APIContext) {
  const ch = Number(params.ch);
  const info = chapterInfo[ch];
  const u = (p: string) => new URL(p, site).href;
  const verses = versesOf(ch).map((v) => {
    const classes = v.lectures.map((id) => lectureById[id]).map((l) => `[class ${l.num}](${u(`/classes/${l.num}`)})`);
    return [
      `## ${v.ref}`,
      v.speaker ? `${speakers[v.speaker].en}:` : '',
      v.dev.join('  \n'),
      v.iast.join('  \n'),
      `Swami Sivananda: ${v.en.sivananda}`,
      `Shri Purohit Swami: ${v.en.purohit}`,
      `Page: ${u(`/gita/${v.ch}/${v.n}`)}${classes.length ? `. Taught by Swami Sarvapriyananda in ${classes.join(', ')}` : ''}`,
    ].filter(Boolean).join('\n\n');
  });
  const body = `# ${chapterTitle(ch)}\n\n${info.sa} (${info.iast})\n\n${info.summary.en}\n\nPage: ${u(`/gita/${ch}`)}\n\n${verses.join('\n\n')}\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
}
