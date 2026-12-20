// Reading position and learned verses, kept in this browser only.
const LKEY = 'learned';
export const learned = (): Set<string> => new Set(JSON.parse(localStorage.getItem(LKEY) || '[]'));
export function toggleLearned(ref: string): boolean {
  const s = learned();
  const on = !s.has(ref);
  on ? s.add(ref) : s.delete(ref);
  localStorage.setItem(LKEY, JSON.stringify([...s]));
  return on;
}
export const setLast = (ref: string) => localStorage.setItem('last', ref);
export const getLast = () => localStorage.getItem('last');
// Mark every element carrying data-learn-ref.
export function paintLearned(root: ParentNode = document) {
  const s = learned();
  root.querySelectorAll<HTMLElement>('[data-learn-ref]').forEach((e) => e.toggleAttribute('data-learned', s.has(e.dataset.learnRef!)));
}
