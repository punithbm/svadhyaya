// The verse text of one chapter, fetched by the Listen page as it plays.
import type { APIContext } from 'astro';
import { chapters, classOf, versesOf } from '../../lib/data';

export const getStaticPaths = () => chapters.map((c) => ({ params: { ch: String(c.ch) } }));
export const GET = ({ params }: APIContext) =>
  new Response(JSON.stringify(Object.fromEntries(versesOf(Number(params.ch)).map((v) => [v.ref, { dev: v.dev, kn: v.kn, iast: v.iast, en: v.en.sivananda, knm: v.knMeaning, cls: classOf(v) }]))), {
    headers: { 'Content-Type': 'application/json' },
  });
