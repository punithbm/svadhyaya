#!/usr/bin/env python3
"""Cut Swami's recitation of each verse out of the class audio, one file per verse.

Reads data/raw/chants/<id>.json (from find-chants.py) and writes
public/audio/swami/<ch>/<n>.m4a. Used with the Vedanta Society of New York's permission.
When a verse is chanted in more than one class, the best match is used. Each clip is transcribed
again and dropped if it does not match its verse (listed in data/raw/chants-rejected.txt).
Existing files are kept unless --redo, or --recut with a list of verses, which replaces a clip
only with one that holds more of its verse.

Usage: python3 scripts/cut-chants.py [--redo] [--recut 2.1,2.47] [--cache DIR]
--cache reuses downloaded class audio between runs.
"""
import array, glob, importlib.util, json, math, os, re, shutil, subprocess, sys, tempfile, wave

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = os.path.join(root, 'public', 'audio', 'swami')
RANK = {'sanskrit': 3, 'roman': 3, 'prompted': 2}
GOOD = 0.7    # a clip's start and end must match the verse's first and last sounds this well
CHECK = 0.5   # a cut clip, transcribed again, must match its verse at least this well

_spec = importlib.util.spec_from_file_location('fc', os.path.join(root, 'scripts', 'find-chants.py'))
fc = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(fc)


def skel(text):
    """Whisper sometimes writes the Sanskrit in English letters, so read either script."""
    return max(fc.dskel(text), fc.rskel(text), key=len)


def check(clip, verse, work):
    """Transcribe the finished clip and score it against the verse's Devanagari."""
    wav = os.path.join(work, 'check.wav')
    run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-i', clip, '-ar', '16000', '-ac', '1', wav])
    want = fc.dskel(''.join(verse['dev']))
    r = fc.best_sub(want, skel(fc.whisper_text(wav)))
    # Sanskrit decoding sometimes collapses into repeated syllables on a clean chant; Hindi reads it.
    return r if r >= CHECK else max(r, fc.best_sub(want, skel(fc.whisper_text(wav, lang='hi'))))


# Words that only turn up when he is speaking English, not in Whisper's spelling of a chant.
ENGLISH = set("""the of is are was an and or in this that these those who whom what which when whenever where how
all you your i he she it but as for from by with one will would so even therefore thus because verse number said
says lord blessed twelfth tenth next here hear know knowing knows self always first even though unless enjoy
surrendering giving having being person people means like now then others""".split())


def hear(wav, a, b):
    """English decode of wav between a and b seconds."""
    part = wav[:-4] + '.edge.wav'
    run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-ss', f'{a:.2f}', '-t', f'{b - a:.2f}', '-i', wav, part])
    # -ac 512: a short window needs a third of the encoder, so it runs in a fraction of the time
    return run(['whisper-cli', '-m', fc.MODEL, '-f', part, '-l', 'en', '-ac', '512', '-np', '-nt']).stdout.strip()


def pauses(wav):
    """(pauses of 0.15s or more, length) in seconds."""
    with wave.open(wav) as w:
        x = array.array('h', w.readframes(w.getnframes()))
    n = 800
    quiet = [20 * math.log10(math.sqrt(sum(v * v for v in x[i:i + n]) / n) / 32768 + 1e-6) < -38 for i in range(0, len(x) // n * n, n)]
    out, i = [], 0
    while i < len(quiet):
        j = i
        while j < len(quiet) and quiet[j]:
            j += 1
        if j - i >= 3:
            out.append((i * 0.05, j * 0.05))
        i = max(j, i + 1)
    return out, len(x) / 16000


def trim_talk(clip, work):
    """(start, end) of the chant in a clip, leaving out English spoken just before or after it."""
    wav = os.path.join(work, 'trim.wav')
    run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-i', clip, '-ar', '16000', '-ac', '1', wav])
    gaps, d = pauses(wav)
    a, b = 0.0, d
    is_en = lambda w: re.sub(r'[^a-z]', '', w.lower()) in ENGLISH
    for _ in range(4):
        if not any(map(is_en, hear(wav, max(a, b - 7), b).split()[-6:])):
            break
        g = [g for g in gaps if g[1] < b - 0.2 and g[0] > a + 3]
        if not g:
            break
        b = (g[-1][0] + min(g[-1][1], g[-1][0] + 0.6)) / 2
    for _ in range(4):
        if not any(map(is_en, hear(wav, a, min(b, a + 5)).split()[:4])):
            break
        g = [g for g in gaps if g[0] > a + 0.2 and g[1] < b - 3]
        if not g:
            break
        a = max(g[0][0], g[0][1] - 0.2)
    return a, b


def edges(wav, want, spans):
    """For each (a, b) in seconds, how well the sounds `want` match anything heard there (0 to 1)."""
    if not spans:
        return []
    cuts = []
    for n, (a, b) in enumerate(spans):
        a = max(0, a)
        cuts.append(f'{wav[:-4]}.part{n}.wav')
        run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-ss', f'{a:.2f}', '-t', f'{b - a:.2f}', '-i', wav, cuts[-1]])
    best = [0] * len(spans)
    for lang in ('hi', 'en'):
        # All the pieces in one call: loading the model costs more than decoding a few seconds.
        run(['whisper-cli', '-m', fc.MODEL, '-l', lang, '-ac', '512', '-np', '-nt', '-otxt'] + [x for c in cuts for x in ('-f', c)])
        for n, c in enumerate(cuts):
            t = skel(open(c + '.txt', errors='replace').read()) if os.path.exists(c + '.txt') else ''
            best[n] = max([best[n]] + [fc.sim(want, t[i:i + len(want) + k]) for i in range(max(1, len(t) - len(want) + 1)) for k in (0, 2)])
            if os.path.exists(c + '.txt'):
                os.remove(c + '.txt')
    return best


def ends(clip, verse, work):
    """How well the clip's first and last seconds match the verse's first and last sounds (0 to 1)."""
    wav = os.path.join(work, 'ends.wav')
    run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-i', clip, '-ar', '16000', '-ac', '1', wav])
    _, d = pauses(wav)
    dev = fc.dskel(''.join(verse['dev']))
    return edges(wav, dev[:9], [(0, min(6, d))])[0], edges(wav, dev[-9:], [(d - 7, d)])[0]


def widen(src, a, b, head, tail, verse, work, reach=16):
    """Move a start that is late, or an end that is early, to the pause where the verse really
    begins or ends. An end that already matches stays where it is."""
    wav, o = os.path.join(work, 'wide.wav'), max(0, a - reach)
    run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-ss', f'{o:.2f}', '-t', f'{b + reach - o:.2f}', '-i', src, '-ar', '16000', '-ac', '1', wav])
    gaps, d = pauses(wav)
    dev = fc.dskel(''.join(verse['dev']))
    if head < GOOD:
        # A short window, so a start is not credited with a line that comes seconds later.
        at = [g1 for _, g1 in gaps if g1 + o < a + 1]
        t = list(zip(edges(wav, dev[:9], [(g - 0.1, g + 4.5) for g in at]), at))
        top = max(t, default=(0, 0))[0]
        if top > max(head, GOOD):
            a = min(g for k, g in t if k >= top - 0.05) + o - 0.12
    if tail < GOOD:
        at = [g0 for g0, _ in gaps if g0 + o > b - 1]
        t = list(zip(edges(wav, dev[-9:], [(g - 4.5, g + 0.1) for g in at]), at))
        top = max(t, default=(0, 0))[0]
        if top > max(tail, GOOD):
            b = min(g for k, g in t if k >= top - 0.05) + o + 0.25
    return max(0, a), b


def render(src, a, b, dst):
    dur = b - a
    fade = f'afade=t=in:d=0.08,afade=t=out:st={max(0, dur - 0.3):.2f}:d=0.3,loudnorm=I=-18:TP=-1.5'
    run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-ss', f'{a:.2f}', '-t', f'{dur:.2f}', '-i', src,
         '-af', fade, '-ac', '1', '-ar', '44100', '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', dst])


def make(src, a, b, verse, work, dst):
    """Cut a..b to dst without English at either end and with the whole verse if it is there.
    Returns (start, end, how well the start matches, how well the end does)."""
    render(src, a, b, dst)
    ta, tb = trim_talk(dst, work)
    if ta or tb < b - a - 0.2:
        a, b = a + ta, a + tb
        render(src, a, b, dst)
    head, tail = ends(dst, verse, work)
    if min(head, tail) < GOOD:
        a2, b2 = widen(src, a, b, head, tail, verse, work)
        if (a2, b2) != (a, b) and b2 - a2 <= 45:
            render(src, a2, b2, dst)
            ta, tb = trim_talk(dst, work)   # the wider cut can reach his English again
            if ta or tb < b2 - a2 - 0.2:
                a2, b2 = a2 + ta, a2 + tb
                render(src, a2, b2, dst)
            h2, t2 = ends(dst, verse, work)
            if min(h2, t2) >= min(head, tail) and h2 + t2 > head + tail:
                return a2, b2, h2, t2
            render(src, a, b, dst)
    return a, b, head, tail


def run(cmd):
    return subprocess.run(cmd, stdin=subprocess.DEVNULL, capture_output=True, text=True, errors='replace', check=True)


def main():
    args = sys.argv[1:]
    verses = {v['ref']: v for v in json.load(open(os.path.join(root, 'src/data/verses.json')))}
    rejected = []
    if set(a for a in args if a.startswith('-')) - {'--redo', '--recut', '--cache'}:
        sys.exit(__doc__)
    redo = '--redo' in args
    recut = set(args[args.index('--recut') + 1].split(',')) if '--recut' in args else set()
    cache = args[args.index('--cache') + 1] if '--cache' in args else None

    # Every take per verse, best first. A take that fails the check gives way to the next.
    takes = {}
    for f in sorted(glob.glob(os.path.join(root, 'data/raw/chants/*.json'))):
        d = json.load(open(f))
        for c in d['chants']:
            takes.setdefault(c['ref'], []).append(((RANK.get(c['how'], 1), c['score']), d['id'], c['a'], c['b']))
    for t in takes.values():
        t.sort(reverse=True)
    dst_of = lambda ref: os.path.join(out, ref.split('.')[0], ref.split('.')[1] + '.m4a')
    if redo:
        for ref in takes:
            if os.path.exists(dst_of(ref)):
                os.remove(dst_of(ref))
    print(f'{len(takes)} verses with a recitation, {sum(not os.path.exists(dst_of(r)) for r in takes)} to cut', flush=True)
    if recut:
        todo = {}
        for ref in recut & set(takes):
            _, vid, a, b = takes[ref][0]
            todo.setdefault(vid, []).append((ref, a, b, dst_of(ref)))
        cut_all(todo, verses, cache, rejected)
        return
    for k in range(max(map(len, takes.values()), default=0)):
        todo = {}
        for ref, t in takes.items():
            if k < len(t) and not os.path.exists(dst_of(ref)):
                _, vid, a, b = t[k]
                todo.setdefault(vid, []).append((ref, a, b, dst_of(ref)))
        if todo:
            cut_all(todo, verses, cache, rejected)
    if rejected:
        f = os.path.join(root, 'data', 'raw', 'chants-rejected.txt')
        open(f, 'a').write('\n'.join(rejected) + '\n')
        print(f'{len(rejected)} takes failed the check, listed in {f}', flush=True)


def cut_all(todo, verses, cache, rejected):
    for vid, items in todo.items():
        work = os.path.join(cache, vid) if cache else tempfile.mkdtemp(prefix='cut-')
        os.makedirs(work, exist_ok=True)
        try:
            src = fc.fetch(vid, work)
            for ref, a, b, dst in items:
                # A whole verse takes him 10 to 16 seconds: much shorter is a part, much longer
                # has talk in it.
                if not 7 <= b - a <= 32:
                    rejected.append(f'{ref} {vid} {a:.1f}-{b:.1f} length {b - a:.1f}s')
                    print(ref, vid, f'{a:.1f}-{b:.1f}', f'REJECTED (length {b - a:.1f}s)', flush=True)
                    continue
                os.makedirs(os.path.dirname(dst), exist_ok=True)
                tmp = dst + '.tmp.m4a'
                a0, b0, head, tail = make(src, max(0, a - 0.15), b + 0.25, verses[ref], work, tmp)
                if b0 - a0 < 7:
                    os.remove(tmp)
                    rejected.append(f'{ref} {vid} {a:.1f}-{b:.1f} mostly English')
                    print(ref, vid, f'{a:.1f}-{b:.1f}', 'REJECTED (mostly English)', flush=True)
                    continue
                r = check(dst + '.tmp.m4a', verses[ref], work)
                if r < CHECK:
                    os.remove(dst + '.tmp.m4a')
                    rejected.append(f'{ref} {vid} {a:.1f}-{b:.1f} check {r:.2f}')
                    print(ref, vid, f'{a:.1f}-{b:.1f}', f'REJECTED (check {r:.2f})', flush=True)
                    continue
                if os.path.exists(dst):   # --recut: only a clip that is more whole replaces the old one
                    h, t = ends(dst, verses[ref], work)
                    if min(head, tail) <= min(h, t):
                        os.remove(tmp)
                        print(ref, vid, f'kept the old clip ({h:.2f}, {t:.2f}), new one no better ({head:.2f}, {tail:.2f})', flush=True)
                        continue
                if min(head, tail) < GOOD:
                    # Still starts late or stops early: listen before publishing.
                    open(os.path.join(root, 'data', 'raw', 'chants-review.txt'), 'a').write(f'{ref} {vid} {a0:.1f}-{b0:.1f} start {head:.2f} end {tail:.2f}\n')
                os.replace(dst + '.tmp.m4a', dst)
                print(ref, vid, f'{a0:.1f}-{b0:.1f}', f'ok {r:.2f} start {head:.2f} end {tail:.2f}', flush=True)
        except fc.Blocked:
            print(vid, 'blocked: YouTube is refusing downloads, stopping', flush=True)
            sys.exit(75)
        except subprocess.CalledProcessError as e:
            print(vid, 'failed:', (e.stderr or '').strip()[-200:], flush=True)
        finally:
            if not cache:
                shutil.rmtree(work, ignore_errors=True)


if __name__ == '__main__':
    main()
