// When a class ends, the next class in the series starts, like a playlist. On that class's
// own page the page moves along with it; anywhere else it keeps playing in the mini player.
import { navigate } from 'astro:transitions/client';
import { manager } from './player';

type Order = Record<string, { num: number; next: { id: string; num: number; title: string } | null }>;
let order: Promise<Order> | null = null;

export function autoNext() {
  const m = manager();
  if (!m || (m as any).autoNext) return;
  (m as any).autoNext = true;
  let done = '';
  m.onChange(async () => {
    let st = -1;
    try { st = m.yt?.getPlayerState?.() ?? -1; } catch {}
    if (st === 1 && m.id !== done) done = '';
    if (st !== 0 || !m.id || done === m.id) return;
    done = m.id;
    order ??= fetch('/class-order.json').then((r) => r.json());
    const cur = (await order)[m.id];
    if (!cur?.next) return;
    const onPage = location.pathname === `/classes/${cur.num}`;
    const href = `/classes/${cur.next.num}`;
    await m.play(cur.next.id, 0, { title: cur.next.title, href }, onPage ? null : undefined);
    if (onPage) navigate(href);
  });
}
