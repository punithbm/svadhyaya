import type { APIContext } from 'astro';
import { chapters, lectures, verses } from '../lib/data';
import { texts } from '../content/journey';

export function GET({ site }: APIContext) {
  const paths = [
    '/', '/gita', '/classes', '/listen', '/path', '/start', '/practice', '/living', '/about',
    ...chapters.map((c) => `/gita/${c.ch}`),
    ...verses.map((v) => `/gita/${v.ch}/${v.n}`),
    ...lectures.map((l) => `/classes/${l.num}`),
    ...texts.map((t) => `/texts/${t.slug}`),
    ...chapters.map((c) => `/practice/${c.ch}`),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `<url><loc>${new URL(p, site)}</loc></url>`).join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
