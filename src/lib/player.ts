// One YouTube player for the whole site. It lives in #mini, which survives page
// navigation (Astro ClientRouter + transition:persist), so a class keeps playing while
// you move between verses. It sits over the class slot on the page ("docked"), floats
// bottom-right when that slot is out of view or gone ("mini"), and can pop out into an
// always-on-top Document Picture-in-Picture window that stays visible across tabs.

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady?: () => void;
    documentPictureInPicture?: { requestWindow(o: { width: number; height: number }): Promise<Window>; window: Window | null };
    __svp?: PlayerManager;
  }
}

let apiP: Promise<any> | null = null;
export const ytApi = () =>
  (apiP ??= new Promise((res) => {
    if (window.YT?.Player) return res(window.YT);
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { prev?.(); res(window.YT); };
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(s);
  }));

type Meta = { title: string; href: string };

// Listening position, kept in this browser only: per video, plus what was playing last.
const POS = 'pos';
type NowPlaying = { id: string; t: number; title: string; href: string; at: number };
const readPos = (): Record<string, number> => { try { return JSON.parse(localStorage.getItem(POS) || '{}'); } catch { return {}; } };
export const posOf = (id: string): number => readPos()[id] ?? 0;
export const watchedSet = (): Set<string> => { try { return new Set(JSON.parse(localStorage.getItem('watched') || '[]')); } catch { return new Set(); } };
export const nowPlaying = (): NowPlaying | null => { try { return JSON.parse(localStorage.getItem('np') || 'null'); } catch { return null; } };
function savePos(id: string, t: number, dur: number, meta: Meta) {
  const p = readPos();
  const done = dur > 0 && t > dur - 45;
  if (done) delete p[id]; else if (t > 5) p[id] = Math.floor(t);
  // keep the 200 most recent
  const keys = Object.keys(p);
  if (keys.length > 200) for (const k of keys.slice(0, keys.length - 200)) delete p[k];
  localStorage.setItem(POS, JSON.stringify(p));
  if (done) {
    const w = watchedSet(); w.add(id); localStorage.setItem('watched', JSON.stringify([...w]));
    localStorage.removeItem('np');
  } else if (t > 5) localStorage.setItem('np', JSON.stringify({ id, t: Math.floor(t), title: meta.title, href: meta.href, at: Date.now() }));
}
const RATES = [1, 1.25, 1.5, 1.75, 2];
const PV = { rel: 0, modestbranding: 1, playsinline: 1, autoplay: 1 } as const;

export class PlayerManager {
  yt: any = null;
  id: string | null = null;
  meta: Meta = { title: '', href: '/' };
  slot: HTMLElement | null = null;
  pinned = false;
  closed = true;
  inPip = false;
  private slotVisible = false;
  private io: IntersectionObserver;
  private ro: ResizeObserver;
  private raf = 0;
  private listeners = new Set<() => void>();
  private saver = 0;
  rate = (() => { const r = Number(localStorage.getItem('rate')); return RATES.includes(r) ? r : 1; })();
  setRate(r: number) {
    this.rate = r;
    localStorage.setItem('rate', String(r));
    try { this.yt?.setPlaybackRate?.(r); } catch {}
    this.layout();
  }

  constructor(public host: HTMLElement) {
    this.io = new IntersectionObserver((es) => {
      for (const e of es) if (e.target === this.slot) this.slotVisible = e.intersectionRatio > 0.35;
      this.layout();
    }, { threshold: [0, 0.35, 0.6, 1] });
    this.ro = new ResizeObserver(() => this.schedule());
    this.ro.observe(document.documentElement);
    addEventListener('resize', () => this.schedule(), { passive: true });
    addEventListener('scroll', () => this.schedule(), { passive: true });
    host.addEventListener('click', (e) => this.onClick(e));
    addEventListener('pagehide', () => this.save());
    document.addEventListener('visibilitychange', () => document.hidden && this.save());
    try {
      (navigator as any).mediaSession?.setActionHandler('enterpictureinpicture', () => this.popOut());
    } catch {}
  }

  onChange(fn: () => void) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  private emit() { this.listeners.forEach((f) => f()); }

  get playing() { return !!this.yt && !this.closed; }
  time(): number { try { return this.yt?.getCurrentTime?.() ?? 0; } catch { return 0; } }
  save() {
    if (!this.yt || !this.id || this.inPip) return;
    let d = 0; try { d = this.yt.getDuration?.() ?? 0; } catch {}
    savePos(this.id, this.time(), d, this.meta);
  }
  private onState() {
    let st = -1; try { st = this.yt?.getPlayerState?.() ?? -1; } catch {}
    clearInterval(this.saver);
    if (st === 1) {
      this.saver = window.setInterval(() => this.save(), 5000);
      try { if (this.yt.getPlaybackRate?.() !== this.rate) this.yt.setPlaybackRate(this.rate); } catch {}
    }
    else if (st === 2 || st === 0) this.save();
    this.layout(); this.emit();
  }

  async play(id: string, start: number | undefined, meta: Meta, slot?: HTMLElement | null) {
    if (this.id && this.id !== id) this.save();
    this.closed = false;
    this.meta = meta;
    // No explicit start: pick up where this video was left.
    if (start == null) { const p = posOf(id); if (p > 10) start = p; }
    if (slot !== undefined) this.attach(slot);
    const YT = await ytApi();
    if (!this.yt) {
      const el = document.createElement('div');
      this.host.querySelector('.mp-video')!.appendChild(el);
      await new Promise<void>((res) => {
        this.yt = new YT.Player(el, {
          videoId: id,
          host: 'https://www.youtube-nocookie.com',
          playerVars: { ...PV, start: Math.floor(start ?? 0) },
          events: { onReady: () => { this.yt.playVideo(); res(); }, onStateChange: () => this.onState() },
        });
      });
      this.id = id;
    } else if (this.id !== id) {
      this.id = id;
      this.yt.loadVideoById({ videoId: id, startSeconds: Math.floor(start ?? 0) });
    } else {
      if (start != null) this.yt.seekTo(start, true);
      this.yt.playVideo();
    }
    this.layout();
    this.emit();
    return this.yt;
  }

  attach(slot: HTMLElement | null) {
    if (this.slot) this.io.unobserve(this.slot);
    this.slot = slot;
    this.slotVisible = false;
    if (slot) { this.io.observe(slot); this.ro.observe(slot); }
    this.layout();
  }

  close() {
    this.save();
    this.closed = true;
    try { this.yt?.stopVideo?.(); } catch {}
    this.layout();
    this.emit();
  }

  private schedule() {
    if (this.raf) return;
    this.raf = requestAnimationFrame(() => { this.raf = 0; this.layout(); });
  }

  layout() {
    const h = this.host;
    const docked = !!this.slot && this.slot.isConnected && this.slotVisible && !this.pinned;
    const mode = this.closed || this.inPip ? 'hidden' : docked ? 'docked' : 'mini';
    if (h.dataset.mode !== mode) h.dataset.mode = mode;
    h.dataset.pinned = String(this.pinned);
    let st = -1;
    try { st = this.yt?.getPlayerState?.() ?? -1; } catch {}
    const pp = h.querySelector<HTMLElement>('.mp-pp');
    if (pp) pp.textContent = st === 1 || st === 3 ? '❚❚' : '▶';
    const rb = h.querySelector<HTMLElement>('.mp-rate');
    if (rb) rb.textContent = `${this.rate}×`;
    const a = h.querySelector<HTMLAnchorElement>('.mp-title');
    if (a && a.textContent !== this.meta.title) { a.textContent = this.meta.title; a.href = this.meta.href; }
    if (mode === 'docked') {
      const r = this.slot!.getBoundingClientRect();
      const top = `${Math.round(r.top + scrollY)}px`, left = `${Math.round(r.left + scrollX)}px`, w = `${Math.round(r.width)}px`, hh = `${Math.round(r.height)}px`;
      if (h.style.top !== top) h.style.top = top;
      if (h.style.left !== left) h.style.left = left;
      if (h.style.width !== w) h.style.width = w;
      if (h.style.height !== hh) h.style.height = hh;
    } else if (h.style.top) {
      h.style.top = h.style.left = h.style.width = h.style.height = '';
    }
    // tell slots whether they are covered, so they hide their poster
    document.querySelectorAll<HTMLElement>('[data-mp-slot]').forEach((s) => {
      const covered = this.playing && !this.inPip && s.dataset.mpSlot === this.id;
      s.toggleAttribute('data-covered', covered);
    });
  }

  private onClick(e: Event) {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-mp]');
    if (!b) return;
    const act = b.dataset.mp;
    if (act === 'close') this.close();
    else if (act === 'toggle') { this.yt?.getPlayerState?.() === 1 ? this.yt.pauseVideo() : this.yt?.playVideo(); }
    else if (act === 'rew') this.yt?.seekTo(Math.max(0, this.time() - 10), true);
    else if (act === 'pin') { this.pinned = !this.pinned; this.layout(); }
    else if (act === 'pip') this.popOut();
    else if (act === 'size') {
      const order = ['s', 'm', 'l'];
      const n = order[(order.indexOf(this.host.dataset.size || 'm') + 1) % 3];
      this.host.dataset.size = n;
      localStorage.setItem('mpsize', n);
    }
    else if (act === 'rate') {
      const i = (RATES.indexOf(this.rate) + 1) % RATES.length;
      this.setRate(RATES[i]);
    }
    else if (act === 'back') {
      if (this.slot?.isConnected) { this.pinned = false; this.slot.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      else location.assign(this.meta.href);
    }
  }

  get canPip() { return 'documentPictureInPicture' in window; }

  async popOut() {
    if (!this.canPip || !this.yt || this.closed || this.inPip) return;
    const t = this.time();
    const id = this.id!;
    const pip = await window.documentPictureInPicture!.requestWindow({ width: 480, height: 270 });
    this.yt.pauseVideo();
    this.inPip = true;
    this.layout();
    const d = pip.document;
    d.title = this.meta.title;
    d.body.style.cssText = 'margin:0;background:#1a1611;overflow:hidden';
    d.body.innerHTML = '<div id="p" style="position:fixed;inset:0"></div>';
    let pp: any = null;
    let last = t;
    let ticks = 0;
    const poll = pip.setInterval(() => {
      try { const x = pp?.getCurrentTime?.(); if (x && x > 0.5) last = x; } catch {}
      if (++ticks % 10 === 0) savePos(id, last, 0, this.meta);
    }, 500);
    (pip as any).onYouTubeIframeAPIReady = () => {
      pp = new (pip as any).YT.Player(d.getElementById('p'), {
        width: '100%', height: '100%', videoId: id,
        host: 'https://www.youtube-nocookie.com',
        playerVars: { ...PV, start: Math.floor(t) },
      });
    };
    const s = d.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    d.head.appendChild(s);
    pip.addEventListener('pagehide', () => {
      pip.clearInterval(poll);
      let t2 = last;
      try { const x = pp?.getCurrentTime?.(); if (x && x > 0.5) t2 = x; } catch {}
      this.inPip = false;
      this.yt.seekTo(t2, true);
      this.yt.playVideo();
      this.layout();
    });
  }
}

const BAR = `
  <div class="mp-bar">
    <a class="mp-title" href="/"></a>
    <button type="button" class="mp-b mp-only-m" data-mp="rew" title="Back 10 seconds">↺</button>
    <button type="button" class="mp-b mp-only-m mp-pp" data-mp="toggle" title="Play or pause">❚❚</button>
    <button type="button" class="mp-b mp-only-d" data-mp="back" title="Back to the class">⤢</button>
    <button type="button" class="mp-b mp-only-d mp-size" data-mp="size" title="Player size">⇲</button>
    <button type="button" class="mp-b mp-only-d mp-pin" data-mp="pin" title="Keep floating">📌</button>
    <button type="button" class="mp-b mp-only-d mp-pip" data-mp="pip" title="Pop out over other tabs" hidden>⧉</button>
    <button type="button" class="mp-b mp-rate" data-mp="rate" title="Playback speed">1×</button>
    <button type="button" class="mp-b" data-mp="close" title="Close">✕</button>
  </div>
  <div class="mp-video"></div>`;

// The host is a child of <html>, outside <body>. Page navigation replaces <body> only,
// so the YouTube iframe is never moved or reloaded (Safari reloads moved iframes).
export function manager(): PlayerManager | null {
  if (window.__svp) return window.__svp;
  const host = document.createElement('div');
  host.id = 'mini';
  host.dataset.mode = 'hidden';
  host.setAttribute('aria-label', 'Class video');
  host.innerHTML = BAR;
  host.dataset.size = ['s', 'm', 'l'].includes(localStorage.getItem('mpsize') || '') ? localStorage.getItem('mpsize')! : 'm';
  document.documentElement.appendChild(host);
  const m = (window.__svp = new PlayerManager(host));
  if (m.canPip) host.querySelector<HTMLElement>('.mp-pip')!.hidden = false;
  return m;
}
