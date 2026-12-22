#!/usr/bin/env python3
"""Find where Swami chants each verse in a class: start and end times per verse.

Output: data/raw/chants/<id>.json. scripts/cut-chants.py turns these into audio clips.

How it works:
1. Whisper in English over the whole class, one timestamp per word. Chanted Sanskrit comes
   out either as a gap (Whisper skips it) or spelt in Roman letters ("sahasra yuga paryantam").
2. Roman-letter stretches are matched against each verse's IAST, on a loose consonant skeleton.
3. Gaps are decoded again in Sanskrit, in short windows, and matched against the Devanagari.
4. A verse the title says is taught but still unfound is tried with its first half as the
   prompt. It counts only if Whisper then also hears the second half, which the prompt did
   not give it.
5. Start and end move to the breath next to his English, then silence is trimmed.

A class where Swami reads the English and quotes the Sanskrit a phrase at a time between
explanations has no whole recitation to find, and correctly comes back empty.

Needs yt-dlp, ffmpeg and whisper.cpp (brew install whisper-cpp) with the model
ggml-large-v3-turbo.bin in ~/.cache/whisper (or WHISPER_MODEL).

Usage: python3 scripts/find-chants.py [video ids...] [--limit N] [--redo] [--cache DIR] [-v]
--cache keeps the audio and English transcript between runs (for tuning). Run `pnpm data` after.
"""
import difflib, glob, json, os, re, shutil, subprocess, sys, tempfile, time, unicodedata

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
outdir = os.path.join(root, 'data', 'raw', 'chants')
MODEL = os.environ.get('WHISPER_MODEL', os.path.expanduser('~/.cache/whisper/ggml-large-v3-turbo.bin'))
DEV_MATCH = 0.62   # Devanagari decode of a gap against a verse
ROM_MATCH = 0.62   # Roman-letter words in the English transcript against a verse
CONFIRM = 0.6      # unprompted second half, for a prompted decode
VERBOSE = False

# Loose phonetic skeleton: consonant classes only, no vowels. Whisper gets vowels, aspiration
# and nasals wrong far more often than the place of the consonant.
CLASSES = {'k': 'kgq', 'c': 'cjz', 't': 'td', 'p': 'pbf', 'n': 'nmṅñṇṃ', 'y': 'y', 'r': 'r', 'l': 'l', 'v': 'vw', 's': 'sśṣx', 'h': 'hḥ'}
LAT = {ch: g for g, cs in CLASSES.items() for ch in cs}
DEV = {}
for g, cs in {'k': 'कखगघक़ख़ग़', 'c': 'चछजझज़', 't': 'टठडढतथदधड़ढ़', 'p': 'पफबभफ़', 'n': 'ङञणनमंँ',
              'y': 'य', 'r': 'रऱ', 'l': 'लळ', 'v': 'व', 's': 'शषस', 'h': 'हः'}.items():
    for c in cs:
        DEV[c] = g


def dskel(s):
    return ''.join(DEV.get(c, '') for c in unicodedata.normalize('NFC', s))


def rskel(s):
    """Skeleton of IAST or of Whisper's English-letter spelling of Sanskrit."""
    s = s.lower().replace('ṭ', 't').replace('ḍ', 'd').replace('ṛ', 'r')
    s = re.sub(r'(?<=[kgcjtdpb])h', '', s)       # aspirates: kh gh ch jh th dh ph bh
    s = s.replace('sh', 's').replace('ksh', 'ks')
    return ''.join(LAT.get(c, '') for c in s)


def sim(a, b):
    if not a or not b:
        return 0.0
    m = difflib.SequenceMatcher(None, a, b, autojunk=False)
    return 2 * sum(x.size for x in m.get_matching_blocks()) / (len(a) + len(b))


def best_sub(target, text):
    """Best similarity of target against any stretch of text about its length."""
    if len(text) <= len(target) * 1.3:
        return sim(target, text)
    n, step = len(target), max(1, len(target) // 6)
    return max(sim(target, text[i:i + int(n * 1.2)]) for i in range(0, len(text) - n // 2, step))


def log(*a):
    if VERBOSE:
        print('   ', *a, flush=True)


def run(cmd, **kw):
    # whisper.cpp can cut a token mid-character, so decode leniently.
    return subprocess.run(cmd, stdin=subprocess.DEVNULL, capture_output=True, text=True, errors='replace', **kw)


def whisper_words(wav, out):
    """English pass, one segment per word."""
    if not os.path.exists(out + '.json'):
        run(['whisper-cli', '-m', MODEL, '-f', wav, '-l', 'en', '-np', '-ml', '1', '-sow', '-oj', '-of', out], check=True)
    segs = json.load(open(out + '.json', errors='replace'))['transcription']
    return [(s['offsets']['from'] / 1000, s['offsets']['to'] / 1000, s['text'].strip()) for s in segs if s['text'].strip()]


def whisper_text(wav, prompt=None, lang='sa'):
    cmd = ['whisper-cli', '-m', MODEL, '-f', wav, '-l', lang, '-np', '-nt']
    if prompt:
        cmd += ['--prompt', prompt]
    return run(cmd, check=True).stdout.strip()


def cut(src, a, b, dst):
    run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-ss', f'{max(0, a):.2f}', '-to', f'{b:.2f}', '-i', src, dst], check=True)
    return dst


def silences(src, a, b):
    w0 = max(0, a)
    r = run(['ffmpeg', '-nostdin', '-ss', f'{w0:.2f}', '-to', f'{b:.2f}', '-i', src,
             '-af', 'silencedetect=n=-35dB:d=0.3', '-f', 'null', '-'])
    st = [w0 + float(x) for x in re.findall(r'silence_start: ([\d.]+)', r.stderr)]
    en = [w0 + float(x) for x in re.findall(r'silence_end: ([\d.]+)', r.stderr)]
    en += [b] * (len(st) - len(en))
    return list(zip(st, en))


# Common English words. Whisper sometimes writes the chant in plain Roman letters, so
# "Latin script" is no sign of English; these words are.
ENGLISH = set("""a an the and or but so of to in on at by for from with as is are was were be been
this that these those it it's its he she we you they i me my his her our your their him them us
not no yes what which who how why when where there here then now one two three
verse verses next says said say say great beautiful actually very also just like all
will would can could should do does did have has had about into over again chapter
translation means meaning krishna arjuna okay right""".split())


def refine(src, a, b, work, extend=False):
    """Tighten [a, b] to the recitation itself.

    He chants a verse as four phrases of about 3 seconds with short breaths between, and talks
    in English just before and after. Decode the stretch in Sanskrit with word timings, cut at
    the breath next to any English word, then trim silence at both ends.
    """
    a0, b0 = a, b
    lo, hi = max(0, a - 2), max(b + 3, a + 22) if extend else b + 3
    sil = silences(src, lo, hi)
    clip = cut(src, lo, hi, os.path.join(work, 'r.wav'))
    run(['whisper-cli', '-m', MODEL, '-f', clip, '-l', 'sa', '-np', '-ml', '1', '-sow', '-oj', '-of', clip[:-4]])
    try:
        segs = json.load(open(clip[:-4] + '.json', errors='replace'))['transcription']
    except Exception:
        segs = []
    words = [(lo + x['offsets']['from'] / 1000, x['text'].strip()) for x in segs if x['text'].strip()]
    english = lambda w: re.sub(r"[^a-z']", '', w.lower()) in ENGLISH
    first = next((i for i, (_, w) in enumerate(words) if not english(w)), None)
    if first is not None:
        # English before the recitation: start after the breath that follows it.
        if first > 0:
            t = words[first - 1][0]
            a = max(a, min([e for s0, e in sil if e > t] + [words[first][0]]))
        # A span from the English pass's word times can stop short: run on to the last
        # Sanskrit word before English resumes.
        if extend:
            for t, w in words[first:]:
                if english(w):
                    break
                b = max(b, t + 0.5)
        # English after it: end at the breath before it.
        for t, w in words[first:]:
            if english(w) and t > a + 4:
                b = min(b + 3, max([s0 for s0, e in sil if a + 4 <= s0 <= t] + [t]))
                break
    # Snap to whole phrases. Sound runs between silences; a chanted phrase is about 3 seconds,
    # a stray piece under 1.2 seconds next to it is the tail or head of an English word.
    sound, t = [], lo
    for s0, e in sil:
        if s0 > t:
            sound.append((t, s0))
        t = e
    if hi > t:
        sound.append((t, hi))
    def run_at(x):
        return next(((p, q) for p, q in sound if p - 0.3 <= x <= q + 0.3), None)
    r = run_at(a)
    if r:
        p, q = r
        nxt = [x for x in sound if x[0] >= q]
        if (q - p < 1.2 or q - a < 0.5) and nxt:
            a = nxt[0][0]
        elif a - p <= 1.5:
            a = p
    else:
        a = min([p for p, q in sound if p >= a] + [a])
    r = run_at(b)
    if r:
        p, q = r
        prv = [x for x in sound if x[1] <= p]
        if q - p < 1.2 and prv:
            b = prv[-1][1]
        elif q - b <= 1.5:
            b = q
    else:
        b = max([q for p, q in sound if q <= b] + [b])
    if b - a < 5 or a > a0 + 4:  # refinement went wrong: keep the plain span
        a, b = a0, b0
    return round(a, 1), round(b, 1)


def roman_hits(words, targets):
    """Stretches of the English transcript that spell a verse in Roman letters."""
    sk = [rskel(w) for _, _, w in words]
    hits = []
    for ref, t in targets.items():
        best = (0, 0, 0)
        for i in range(len(words)):
            if not sk[i]:
                continue
            acc = ''
            for j in range(i, min(i + 40, len(words))):
                acc += sk[j]
                if words[j][1] - words[i][0] > 45:
                    break
                if len(acc) >= len(t) * 0.8:
                    r = sim(t, acc)
                    if r > best[0]:
                        best = (r, i, j)
                if len(acc) > len(t) * 1.4:
                    break
        r, i, j = best
        log('roman', ref, round(r, 2), ' '.join(w for _, _, w in words[i:j + 1])[:120] if r else '')
        if r >= ROM_MATCH:
            hits.append({'ref': ref, 'a': words[i][0], 'b': words[j][1], 'score': round(r, 2), 'how': 'roman'})
    return hits


def gaps(words, total):
    # Whisper often stretches one word over a recitation instead of leaving a hole, so a
    # word longer than 2 seconds counts as part of the gap.
    solid = [w for w in words if w[1] - w[0] < 2]
    out, prev = [], 0.0
    for a, b, _ in solid + [(total, total, '')]:
        if a - prev >= 4:
            out.append((prev, a))
        prev = max(prev, b)
    return out


def windows(a, b, size=16, hop=8):
    """The gap itself, and for long gaps also short overlapping windows over it."""
    out = [(a - 1, b + 1)]
    if b - a > size + 4:
        t = a - 1
        while t < b:
            out.append((t, min(t + size, b + 1)))
            t += hop
    return out


class Blocked(Exception):
    """YouTube is refusing downloads from here. Every further try makes it worse: stop and wait."""


def podcast(episode, shift, work):
    """The same class from the Vedanta Society's podcast (scripts/match-podcast.py), on the video's clock."""
    part = os.path.join(work, 'pod.mp3.part')
    run(['curl', '-sfL', '--retry', '3', '--max-time', '900', '-o', part, f'https://audio2.redcircle.com/episodes/{episode}/stream.mp3'], check=True)
    if not shift:
        os.replace(part, os.path.join(work, 'best.mp3'))
        return os.path.join(work, 'best.mp3')
    move = f'adelay={round(-shift * 1000)}:all=1' if shift < 0 else f'atrim=start={shift},asetpts=PTS-STARTPTS'
    tmp = os.path.join(work, 'pod.flac')
    run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-i', part, '-af', move, tmp], check=True)
    os.replace(tmp, os.path.join(work, 'best.flac'))
    os.remove(part)
    return os.path.join(work, 'best.flac')


def fetch(vid, work):
    """The class audio, downloaded once and shared with cut-chants.py through --cache."""
    have = [f for f in glob.glob(os.path.join(glob.escape(work), 'best.*')) if not f.endswith('.part')]
    if have:
        return have[0]
    eps = os.path.join(root, 'src/data/podcast.json')
    ep = json.load(open(eps)).get(vid) if os.path.exists(eps) else None
    if ep:
        return podcast(*ep, work)
    time.sleep(60)  # go easy on YouTube: one class at a time, with a gap
    try:
        run(['yt-dlp', '-q', '--no-update', '-f', 'bestaudio', '-o', os.path.join(work, 'best.%(ext)s'), '--', vid], check=True)
    except subprocess.CalledProcessError as e:
        if 'not a bot' in (e.stderr or '') or 'HTTP Error 429' in (e.stderr or ''):
            raise Blocked(vid) from e
        raise
    return fetch(vid, work)


def process(lec, verses, work):
    vid = lec['id']
    wav = os.path.join(work, f'{vid}.wav')
    if not os.path.exists(wav):
        run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-i', fetch(vid, work), '-ar', '16000', '-ac', '1', wav + '.tmp.wav'], check=True)
        os.replace(wav + '.tmp.wav', wav)
    total = lec['duration']
    words = whisper_words(wav, os.path.join(work, f'{vid}.words'))
    lo, hi = lec['from'] - 1, lec['to'] + 2
    want = [v for v in verses if v['ch'] == lec['ch'] and lo <= v['n'] <= hi]
    core = {v['ref'] for v in want if lec['from'] <= v['n'] <= lec['to']}
    order = [v['ref'] for v in want]
    dtar = {v['ref']: dskel(''.join(v['dev'])) for v in want}
    rtar = {v['ref']: rskel(''.join(v['iast'])) for v in want}

    found = {}
    def keep(h):
        if h['ref'] not in found or h['score'] > found[h['ref']]['score']:
            found[h['ref']] = h

    for h in roman_hits(words, rtar):
        keep(h)

    # Gaps, decoded in Sanskrit.
    clips = []
    for k, (a, b) in enumerate(gaps(words, total)):
        for m, (wa, wb) in enumerate(windows(a, b)):
            clip = cut(wav, wa, wb, os.path.join(work, f'g{k}-{m}.wav'))
            sk = dskel(whisper_text(clip))
            clips.append({'a': wa, 'b': wb, 'clip': clip})
            if not sk:
                continue
            r, ref = max((best_sub(t, sk), ref) for ref, t in dtar.items())
            log('gap', f'{wa:.0f}-{wb:.0f}', ref, round(r, 2))
            if r >= DEV_MATCH:
                keep({'ref': ref, 'a': max(a, wa), 'b': min(b, wb), 'score': round(r, 2), 'how': 'sanskrit'})

    # Prompted, for taught verses still missing, between the neighbours already found.
    for v in want:
        ref = v['ref']
        if ref in found or ref not in core or len(v['dev']) < 2:
            continue
        i = order.index(ref)
        after = max([found[r]['b'] for r in order[:i] if r in found], default=0)
        before = min([found[r]['a'] for r in order[i + 1:] if r in found], default=1e9)
        first, rest = dskel(v['dev'][0]), dskel(''.join(v['dev'][1:]))
        prompt = re.sub(r'[।॥|‖\d]', '', v['dev'][0]).strip()
        for c in clips:
            if not (after - 1 <= c['a'] <= before + 1) or not 6 <= c['b'] - c['a'] <= 30:
                continue
            sk = dskel(whisper_text(c['clip'], prompt))
            r1, r2 = best_sub(first, sk), best_sub(rest, sk)
            log('prompted', ref, f"{c['a']:.0f}", round(r1, 2), round(r2, 2))
            if r1 >= DEV_MATCH and r2 >= CONFIRM:
                keep({'ref': ref, 'a': c['a'] + 1, 'b': c['b'] - 1, 'score': round(r2, 2), 'how': 'prompted'})

    chants = []
    for ref in order:
        if ref in found:
            f = found[ref]
            f['a'], f['b'] = refine(wav, f['a'], f['b'], work, extend=f['how'] == 'roman')
            chants.append(f)
    return {'id': vid, 'ch': lec['ch'], 'from': lec['from'], 'to': lec['to'], 'chants': chants,
            'missing': [r for r in order if r in core and r not in found]}


def main():
    global VERBOSE
    args = sys.argv[1:]
    VERBOSE = '-v' in args
    redo = '--redo' in args
    limit = int(args[args.index('--limit') + 1]) if '--limit' in args else None
    cache = args[args.index('--cache') + 1] if '--cache' in args else None
    skip = {limit and str(limit), cache}
    ids = [a for a in args if not a.startswith('-') and a not in skip]
    for tool in ('yt-dlp', 'ffmpeg', 'whisper-cli'):
        if not shutil.which(tool):
            sys.exit(f'{tool} not found')
    if not os.path.exists(MODEL):
        sys.exit(f'model not found: {MODEL}')
    os.makedirs(outdir, exist_ok=True)
    lectures = json.load(open(os.path.join(root, 'src/data/lectures.json')))
    verses = json.load(open(os.path.join(root, 'src/data/verses.json')))
    todo = [l for l in lectures if l['from'] is not None and (not ids or l['id'] in ids)]
    todo = [l for l in todo if redo or not os.path.exists(os.path.join(outdir, f"{l['id']}.json"))]
    if limit:
        todo = todo[:limit]
    print(f'{len(todo)} classes to do', flush=True)
    failed = 0
    for n, lec in enumerate(todo, 1):
        t = time.time()
        work = os.path.join(cache, lec['id']) if cache else tempfile.mkdtemp(prefix='chants-')
        os.makedirs(work, exist_ok=True)
        try:
            res = process(lec, verses, work)
        except Blocked:
            print(f"[{n}/{len(todo)}] {lec['id']} blocked: YouTube is refusing downloads, stopping", flush=True)
            sys.exit(75)
        except Exception as e:  # one bad class should not stop a 15-hour run
            why = (getattr(e, 'stderr', None) or repr(e)).strip()[-200:]
            print(f"[{n}/{len(todo)}] {lec['id']} failed: {why}", flush=True)
            failed += 1
            continue
        finally:
            if not cache:
                shutil.rmtree(work, ignore_errors=True)
            else:  # keep the small download, drop the large wav
                for f in glob.glob(os.path.join(glob.escape(work), '*.wav')):
                    os.remove(f)
        json.dump(res, open(os.path.join(outdir, f"{lec['id']}.json"), 'w'), ensure_ascii=False, indent=1)
        got = ' '.join(f"{c['ref']}({c['how'][0]} {c['score']})" for c in res['chants'])
        print(f"[{n}/{len(todo)}] #{lec['num']} {lec['id']} {round(time.time() - t)}s found: {got or '-'}"
              f"{' missing: ' + ' '.join(res['missing']) if res['missing'] else ''}", flush=True)
    if failed:
        sys.exit(f'{failed} classes failed')


if __name__ == '__main__':
    main()
