// The sound of a class from the Vedanta Society's own podcast (scripts/match-podcast.py).
// Phones pause an embedded YouTube video when they lock; a plain audio element carries on.
// Speaks the same few methods as a YouTube player, so the rest of the site need not care which is on.

// video id -> [episode id, seconds the podcast runs ahead of the video]
type Episodes = Record<string, [string, number]>;
let eps: Episodes = {};
let loading: Promise<void> | null = null;
export const loadEpisodes = () =>
  (loading ??= fetch('/class-audio.json').then((r) => r.json()).then((d) => { eps = { ...eps, ...d }; }).catch(() => { loading = null; }));
export const addEpisode = (id: string, ep: [string, number]) => { eps[id] = ep; };
export const hasSound = (id: string | null) => !!id && Object.hasOwn(eps, id);

export class Sound {
  el = new Audio();
  private id: string | null = null;
  private shift = 0;
  private want: number | null = null; // where to start, until the file is ready to seek

  constructor(onState: () => void, onFail: () => void) {
    this.el.preload = 'auto';
    this.el.addEventListener('loadedmetadata', () => {
      if (this.want != null) { this.el.currentTime = this.want; this.want = null; }
    });
    for (const e of ['play', 'playing', 'pause', 'waiting', 'ended']) this.el.addEventListener(e, onState);
    this.el.addEventListener('error', () => { if (this.id) { this.id = null; onFail(); } });
  }
  // Everything up to play() runs inside the tap, which iOS insists on.
  load(id: string, t: number) {
    const [ep, shift] = eps[id];
    this.id = id;
    this.shift = shift;
    this.want = Math.max(0, t + shift);
    this.el.src = `https://audio2.redcircle.com/episodes/${ep}/stream.mp3`;
  }
  loaded(id: string) { return this.id === id; }
  playVideo() { this.el.play().catch(() => {}); }
  pauseVideo() { if (!this.el.paused) this.el.pause(); }
  stopVideo() { this.id = null; this.want = null; this.el.pause(); this.el.removeAttribute('src'); this.el.load(); }
  seekTo(t: number) {
    const x = Math.max(0, t + this.shift);
    if (this.el.readyState > 0) this.el.currentTime = x; else this.want = x;
  }
  getCurrentTime() { return Math.max(0, (this.want ?? this.el.currentTime) - this.shift); }
  getDuration() { return this.el.duration > 0 ? this.el.duration - this.shift : 0; }
  // The numbers YouTube uses: -1 nothing, 0 ended, 1 playing, 2 paused, 3 loading
  getPlayerState() {
    if (!this.id) return -1;
    if (this.el.ended) return 0;
    if (this.el.paused) return 2;
    return this.el.readyState < 3 ? 3 : 1;
  }
  setPlaybackRate(r: number) { this.el.defaultPlaybackRate = this.el.playbackRate = r; }
  getPlaybackRate() { return this.el.playbackRate; }
}
