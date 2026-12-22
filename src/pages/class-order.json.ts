// The next class after each one, for playing the series straight through (src/lib/autonext.ts).
import { lectures, lectureRange } from '../lib/data';

export function GET() {
  const title = (l: (typeof lectures)[number]) => `Class ${l.num} · ${l.from == null ? `Chapter ${l.ch} summary` : `${l.from === l.to ? 'Verse' : 'Verses'} ${lectureRange(l)}`}`;
  const order = Object.fromEntries(lectures.map((l, i) => {
    const n = lectures[i + 1];
    return [l.id, { num: l.num, next: n ? { id: n.id, num: n.num, title: title(n) } : null }];
  }));
  return new Response(JSON.stringify(order), { headers: { 'Content-Type': 'application/json' } });
}
