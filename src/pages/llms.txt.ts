// A short guide to the site for AI tools: https://llmstxt.org
import type { APIContext } from 'astro';
import { chapters, lectures, verses } from '../lib/data';
import { yogaName } from '../lib/names';
import { chapterInfo } from '../content/chapters';
import { texts } from '../content/journey';

export function GET({ site }: APIContext) {
  const u = (p: string) => new URL(p, site).href;
  const body = `# Svādhyāya

> The Bhagavad Gita verse by verse: Sanskrit, Roman letters, English and Kannada meanings, word-by-word meanings and recitation, with Swami Sarvapriyananda's Vedanta Society of New York classes linked to the verses they cover. Free, no sign-in.

An unofficial study companion, not affiliated with the Vedanta Society of New York or the Ramakrishna Order.

- Verse pages: ${u('/gita/2/47')} is chapter 2, verse 47. Every verse follows this pattern.
- Chapter text in Markdown: ${u('/gita/2.md')} is all of chapter 2. Every chapter follows this pattern.
- Numbering: chapter 13 counts 34 verses, as in Shankaracharya's text. Arjuna's opening question, verse 1 in some editions, is 13.0 here.
- English translations are by Swami Sivananda and Shri Purohit Swami. Please credit the translator when quoting.
- ${lectures.length} classes so far. The series is ongoing, so later chapters have no classes yet.

## Chapters

${chapters.map((c) => `- [Chapter ${c.ch}: ${chapterInfo[c.ch].name.en} (${yogaName(c.ch)})](${u(`/gita/${c.ch}.md`)}): ${verses.filter((v) => v.ch === c.ch).length} verses. ${chapterInfo[c.ch].summary.en}`).join('\n')}

## Study

- [Start here](${u('/start')}): a short path into Vedanta and the Gita for beginners
- [Classes](${u('/classes')}): every class, with the verses it covers
- [Listen](${u('/listen')}): the verses chanted, by Swami Sarvapriyananda only or all 18 chapters in full
- [Practice](${u('/practice')}): learn verses by heart
- [Living it](${u('/living')}): verses for worry, anger, work, grief and a restless mind
- [The Path](${u('/path')}): Vedanta texts in a suggested order

## Other Vedanta texts

${texts.map((t) => `- [${t.name}](${u(`/texts/${t.slug}`)}): ${t.about.en}`).join('\n')}

## Optional

- [Sources and licences](${u('/about')})
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
