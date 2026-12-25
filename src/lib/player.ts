// One YouTube player for the whole site. It lives in #mini, which survives page
// navigation (Astro ClientRouter + transition:persist), so a class keeps playing while
// you move between verses. It sits over the class slot on the page ("docked"), floats
// bottom-right when that slot is out of view or gone ("mini"), and can pop out into an
// always-on-top Document Picture-in-Picture window that stays visible across tabs.
// It can also play the class as sound alone (sound.ts), which keeps going on a locked phone.
import { Sound, hasSound, loadEpisodes } from './sound';
import { fmtTime } from './time';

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
// Phones and tablets stop a YouTube video when they lock or the page is left. Computers don't.
const onPhone = () => matchMedia('(pointer: coarse)').matches;
const PV = { rel: 0, modestbranding: 1, playsinline: 1, autoplay: 1 } as const;

export class PlayerManager {
  video: any = null;
  snd: Sound;
  sound = false; // sound alone, instead of the video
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
  private vid: string | null = null; // what the video player has loaded
  private listeners = new Set<() => void>();
  private saver = 0;
  private ticker = 0;
  private dragging = false;
  private locked = ''; // title on the lock screen while its buttons are ours
  private ranAt = 0; // when the video was last seen playing
  rate = (() => { const r = Number(localStorage.getItem('rate')); return RATES.includes(r) ? r : 1; })();
  setRate(r: number) {
    this.rate = r;
    localStorage.setItem('rate', String(r));
    try { this.yt?.setPlaybackRate?.(r); } catch {}
    this.layout();
  }

  nextRate() { this.setRate(RATES[(RATES.indexOf(this.rate) + 1) % RATES.length]); }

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
    this.snd = new Sound(() => this.sound && this.onState(), () => this.soundFailed());
    const seek = host.querySelector<HTMLInputElement>('.mp-seek')!;
    seek.addEventListener('input', () => { this.dragging = true; this.clock(+seek.value); });
    seek.addEventListener('change', () => { this.dragging = false; this.yt?.seekTo?.(+seek.value, true); });
    // The Listen page and a class never talk over each other.
    document.addEventListener('play', (e) => {
      if (!(e.target as HTMLElement).classList?.contains('ls-audio')) return;
      try { this.yt?.pauseVideo?.(); } catch {}
      this.lockScreen(false);
    }, true);
    addEventListener('pagehide', () => this.save());
    document.addEventListener('visibilitychange', () => { if (document.hidden) { this.save(); this.handOver(); } });
    try {
      (navigator as any).mediaSession?.setActionHandler('enterpictureinpicture', () => this.popOut());
    } catch {}
  }

  onChange(fn: () => void) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  private emit() { this.listeners.forEach((f) => f()); }

  // Whichever is on: the video or the sound. Both answer to the same calls.
  get yt(): any { return this.sound ? this.snd : this.video; }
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
    clearInterval(this.ticker);
    if (!this.sound) this.ranAt = st === 1 ? Infinity : this.ranAt === Infinity ? Date.now() : this.ranAt;
    if (st === 1) {
      document.dispatchEvent(new Event('ssay:stop'));
      document.querySelectorAll<HTMLAudioElement>('.ls-audio').forEach((a) => a.paused || a.pause());
      if (this.sound) this.lockScreen(true);
      this.ticker = window.setInterval(() => this.clock(), 1000);
      this.saver = window.setInterval(() => { this.save(); this.keepReady(); }, 5000);
      this.keepReady();
      try { if (this.yt.getPlaybackRate?.() !== this.rate) this.yt.setPlaybackRate(this.rate); } catch {}
    }
    else if (st === 2 || st === 0) this.save();
    // Last, because Safari marks the whole page paused when any other sound on it is paused.
    if (this.sound && navigator.mediaSession) navigator.mediaSession.playbackState = st === 1 || st === 3 ? 'playing' : 'paused';
    this.layout(); this.emit();
  }

  // `sound` picks sound alone or the video; left out, it stays with whichever is on.
  async play(id: string, start: number | undefined, meta: Meta, slot?: HTMLElement | null, sound = this.sound) {
    if (this.id && this.id !== id) this.save();
    loadEpisodes().then(() => this.layout());
    sound = sound && hasSound(id);
    // Changing between video and sound carries on from the same moment.
    if (sound !== this.sound) {
      if (start == null && this.id === id && !this.closed) start = this.time();
      try { this.yt?.pauseVideo?.(); } catch {}
      this.sound = sound;
      this.ranAt = 0;
      if (!sound) this.lockScreen(false);
    }
    this.closed = false;
    this.meta = meta;
    // No explicit start: pick up where this video was left.
    if (start == null && this.id !== id) { const p = posOf(id); if (p > 10) start = p; }
    if (slot !== undefined) this.attach(slot);
    if (sound) {
      this.id = id;
      if (!this.snd.loaded(id)) this.snd.load(id, start ?? (posOf(id) > 10 ? posOf(id) : 0));
      else if (start != null) this.snd.seekTo(start);
      this.snd.setPlaybackRate(this.rate);
      this.snd.playVideo();
      this.layout();
      this.emit();
      return this.snd;
    }
    this.id = id;
    // Loaded inside the tap, so iOS lets the sound start by itself when the phone locks.
    if (onPhone() && hasSound(id) && !this.snd.loaded(id)) this.snd.load(id, start ?? 0);
    const YT = await ytApi();
    if (this.sound || this.id !== id) return this.yt;
    if (!this.video) {
      const el = document.createElement('div');
      this.host.querySelector('.mp-video')!.appendChild(el);
      this.vid = id;
      await new Promise<void>((res) => {
        this.video = new YT.Player(el, {
          videoId: id,
          host: 'https://www.youtube-nocookie.com',
          playerVars: { ...PV, start: Math.floor(start ?? 0) },
          events: { onReady: () => { if (!this.sound && !this.closed) this.video.playVideo(); res(); }, onStateChange: () => !this.sound && this.onState() },
        });
      });
    } else if (this.vid !== id) {
      this.vid = id;
      this.video.loadVideoById({ videoId: id, startSeconds: Math.floor(start ?? 0) });
    } else {
      if (start != null) this.video.seekTo(start, true);
      this.video.playVideo();
    }
    this.layout();
    this.emit();
    return this.yt;
  }

  // While the video plays on a phone, the sound waits at the same moment.
  private keepReady() {
    if (this.sound || !this.id || !onPhone() || !hasSound(this.id)) return;
    if (this.snd.loaded(this.id)) this.snd.seekTo(this.time());
    else this.snd.load(this.id, this.time());
  }

  // The phone locked, or the page was left, with the video on: the sound carries on from there.
  // It stays with the sound afterwards, so coming back never cuts it.
  private handOver() {
    if (this.sound || this.closed || this.inPip || !this.id || !onPhone() || !hasSound(this.id)) return;
    // The phone may have paused the video a moment before telling the page.
    if (Date.now() - this.ranAt > 400) return;
    this.play(this.id, this.time(), this.meta, undefined, true);
  }

  // The podcast did not load: carry on with the video from the same moment.
  private soundFailed() {
    if (!this.sound || this.closed || !this.id) return;
    const t = this.time();
    this.snd.stopVideo();
    this.play(this.id, t, this.meta, undefined, false);
  }

  // Title and buttons on the lock screen and in the car.
  private lockScreen(on: boolean) {
    const ms = navigator.mediaSession;
    if (!ms || (on ? this.locked === this.meta.title : !this.locked)) return;
    this.locked = on ? this.meta.title : '';
    // Tells iOS this is a long listen, so it holds the speaker through a lock.
    const as = (navigator as any).audioSession;
    if (as) try { as.type = on ? 'playback' : 'auto'; } catch {}
    if (!on) ms.playbackState = 'none';
    const h: Record<string, MediaSessionActionHandler> = {
      play: () => this.snd.playVideo(),
      pause: () => this.snd.pauseVideo(),
      seekbackward: (d) => this.skip(-(d.seekOffset || 10)),
      seekforward: (d) => this.skip(d.seekOffset || 30),
      seekto: (d) => d.seekTime != null && (this.snd.el.currentTime = d.seekTime),
    };
    for (const a of ['previoustrack', 'nexttrack'] as const) { try { ms.setActionHandler(a, null); } catch {} }
    for (const a in h) { try { ms.setActionHandler(a as MediaSessionAction, on ? h[a] : null); } catch {} }
    if (on) ms.metadata = new MediaMetadata({
      title: this.meta.title, artist: 'Swami Sarvapriyananda', album: 'Vedanta Society of New York',
      artwork: [{ src: '/icon-512.png', sizes: '512x512', type: 'image/png' }],
    });
  }

  skip(d: number) { this.yt?.seekTo?.(Math.max(0, this.time() + d), true); this.clock(this.time()); }

  // Time and progress in the floating window.
  private clock(t = this.time()) {
    if (this.host.dataset.mode !== 'mini') return;
    let d = 0; try { d = this.yt?.getDuration?.() ?? 0; } catch {}
    const seek = this.host.querySelector<HTMLInputElement>('.mp-seek')!;
    seek.max = String(Math.max(1, Math.floor(d)));
    if (!this.dragging) seek.value = String(Math.floor(t));
    seek.style.setProperty('--p', `${d ? Math.min(100, (t / d) * 100) : 0}%`);
    seek.setAttribute('aria-valuetext', fmtTime(t));
    this.host.querySelector('.mp-time')!.textContent = d ? `${fmtTime(t)} / ${fmtTime(d)}` : '';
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
    clearInterval(this.ticker);
    this.vid = null;
    this.ranAt = 0;
    this.snd.stopVideo();
    if (this.sound) { this.sound = false; this.lockScreen(false); }
    try { this.video?.stopVideo?.(); } catch {}
    this.layout();
    this.emit();
  }

  private schedule() {
    if (this.raf) return;
    this.raf = requestAnimationFrame(() => { this.raf = 0; this.layout(); });
  }

  layout() {
    const h = this.host;
    const here = !!this.slot && this.slot.isConnected && this.slotVisible;
    const docked = here && !this.pinned && !this.sound;
    // The listen card has its own buttons, so the floating player waits until it is out of view.
    const card = here && this.sound && this.slot!.classList.contains('cp-listen');
    const mode = this.closed || this.inPip || card ? 'hidden' : docked ? 'docked' : 'mini';
    if (h.dataset.mode !== mode) h.dataset.mode = mode;
    h.dataset.pinned = String(this.pinned);
    h.toggleAttribute('data-sound', this.sound);
    let st = -1;
    try { st = this.yt?.getPlayerState?.() ?? -1; } catch {}
    const pp = h.querySelector<HTMLElement>('.mp-pp');
    if (pp) { const on = st === 1 || st === 3; pp.toggleAttribute('data-on', on); pp.setAttribute('aria-label', on ? 'Pause' : 'Play'); }
    const sb = h.querySelector<HTMLElement>('.mp-snd');
    if (sb) {
      sb.hidden = !hasSound(this.id);
      sb.setAttribute('aria-pressed', String(this.sound));
      sb.title = this.sound ? 'Back to the video' : 'Sound only: keeps playing when the phone locks';
      sb.setAttribute('aria-label', sb.title);
    }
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
    this.clock();
    // tell slots whether they are covered, so they hide their poster
    document.querySelectorAll<HTMLElement>('[data-mp-slot]').forEach((s) => {
      const covered = this.playing && !this.inPip && !this.sound && s.dataset.mpSlot === this.id;
      s.toggleAttribute('data-covered', covered);
    });
  }

  private onClick(e: Event) {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-mp]');
    if (!b) return;
    const act = b.dataset.mp;
    if (act === 'close') this.close();
    else if (act === 'toggle') { this.yt?.getPlayerState?.() === 1 ? this.yt.pauseVideo() : this.yt?.playVideo(); }
    else if (act === 'rew') this.skip(-10);
    else if (act === 'fwd') this.skip(30);
    else if (act === 'sound') { if (this.id) this.play(this.id, undefined, this.meta, undefined, !this.sound); }
    else if (act === 'pin') { this.pinned = !this.pinned; this.layout(); }
    else if (act === 'pip') this.popOut();
    else if (act === 'size') {
      const order = ['s', 'm', 'l'];
      const n = order[(order.indexOf(this.host.dataset.size || 'm') + 1) % 3];
      this.host.dataset.size = n;
      localStorage.setItem('mpsize', n);
    }
    else if (act === 'rate') this.nextRate();
    else if (act === 'back') {
      if (this.slot?.isConnected) { this.pinned = false; this.slot.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      else location.assign(this.meta.href);
    }
  }

  get canPip() { return 'documentPictureInPicture' in window; }

  async popOut() {
    if (!this.canPip || !this.yt || this.sound || this.closed || this.inPip) return;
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

const svg = (d: string, c = '') => `<svg class="${c}" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const btn = (act: string, label: string, inner: string, cls = '', attrs = '') =>
  `<button type="button" class="mp-b ${cls}" data-mp="${act}" title="${label}" aria-label="${label}" ${attrs}>${inner}</button>`;
const BAR = `
  <div class="mp-video"></div>
  <div class="mp-bar">
    <div class="mp-top">
      <a class="mp-title" href="/"></a>
      ${btn('back', 'Back to the class', svg('<path d="M9 15 4 20M4 15v5h5M15 9l5-5M15 4h5v5"/>'), 'mp-only-d')}
      ${btn('size', 'Window size', svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M12 12h6v4h-6z"/>'), 'mp-only-d mp-size')}
      ${btn('pin', 'Keep floating', svg('<path d="M9 4h6l-1 6 3 3H7l3-3zM12 13v7"/>'), 'mp-only-d mp-pin')}
      ${btn('pip', 'Pop out over other tabs', svg('<path d="M10 5H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-5M14 4h6v6M20 4l-9 9"/>'), 'mp-only-d mp-pip', 'hidden')}
      ${btn('close', 'Close', svg('<path d="M6 6l12 12M18 6 6 18"/>'))}
    </div>
    <div class="mp-line">
      <input class="mp-seek" type="range" min="0" max="1" value="0" step="1" aria-label="Position in the class" />
    </div>
    <div class="mp-ctl">
      ${btn('rew', 'Back 10 seconds', svg('<path d="M4 5v5h5"/><path d="M4.6 10A8 8 0 1 1 4 14"/>') + '<small>10</small>', 'mp-skip')}
      ${btn('toggle', 'Play', svg('<path d="M8 5v14l11-7z" fill="currentColor"/>', 'i-play') + svg('<path d="M8.5 5.5v13M15.5 5.5v13" stroke-width="3.4"/>', 'i-pause'), 'mp-pp')}
      ${btn('fwd', 'Forward 30 seconds', svg('<path d="M20 5v5h-5"/><path d="M19.4 10A8 8 0 1 0 20 14"/>') + '<small>30</small>', 'mp-skip')}
      <span class="mp-time"></span>
      ${btn('rate', 'Playback speed', '1×', 'mp-rate')}
      ${btn('sound', 'Sound only', svg('<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4.5" height="6" rx="1.6"/><rect x="16.5" y="14" width="4.5" height="6" rx="1.6"/>'), 'mp-snd', 'hidden')}
    </div>
  </div>`;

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
