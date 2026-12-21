#!/usr/bin/env python3
"""Cut Swami's recitation of each verse out of the class audio, one file per verse.

Reads data/raw/chants/<id>.json (from find-chants.py) and writes
public/audio/swami/<ch>/<n>.m4a. Used with the Vedanta Society of New York's permission.
When a verse is chanted in more than one class, the best match is used. Each clip is transcribed
again and dropped if it does not match its verse (listed in data/raw/chants-rejected.txt).
Existing files are kept unless --redo.

Usage: python3 scripts/cut-chants.py [--redo] [--cache DIR]
--cache reuses downloaded class audio between runs.
"""
import glob, importlib.util, json, os, shutil, subprocess, sys, tempfile

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = os.path.join(root, 'public', 'audio', 'swami')
RANK = {'sanskrit': 3, 'roman': 3, 'prompted': 2}
CHECK = 0.5   # a cut clip, transcribed again, must match its verse at least this well

_spec = importlib.util.spec_from_file_location('fc', os.path.join(root, 'scripts', 'find-chants.py'))
fc = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(fc)


def check(clip, verse, work):
    """Transcribe the finished clip and score it against the verse's Devanagari."""
    wav = os.path.join(work, 'check.wav')
    run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-i', clip, '-ar', '16000', '-ac', '1', wav])
    want = fc.dskel(''.join(verse['dev']))
    r = fc.best_sub(want, fc.dskel(fc.whisper_text(wav)))
    # Sanskrit decoding sometimes collapses into repeated syllables on a clean chant; Hindi reads it.
    return r if r >= CHECK else max(r, fc.best_sub(want, fc.dskel(fc.whisper_text(wav, lang='hi'))))


def run(cmd):
    return subprocess.run(cmd, stdin=subprocess.DEVNULL, capture_output=True, text=True, errors='replace', check=True)


def main():
    args = sys.argv[1:]
    verses = {v['ref']: v for v in json.load(open(os.path.join(root, 'src/data/verses.json')))}
    rejected = []
    redo = '--redo' in args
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
            src = next(iter(glob.glob(os.path.join(work, 'best.*'))), None)
            if not src:
                run(['yt-dlp', '-q', '--no-update', '-f', 'bestaudio', '-o', os.path.join(work, 'best.%(ext)s'), '--', vid])
                src = glob.glob(os.path.join(work, 'best.*'))[0]
            for ref, a, b, dst in items:
                # A whole verse takes him 10 to 16 seconds: much shorter is a part, much longer
                # has talk in it.
                if not 7 <= b - a <= 32:
                    rejected.append(f'{ref} {vid} {a:.1f}-{b:.1f} length {b - a:.1f}s')
                    print(ref, vid, f'{a:.1f}-{b:.1f}', f'REJECTED (length {b - a:.1f}s)', flush=True)
                    continue
                os.makedirs(os.path.dirname(dst), exist_ok=True)
                a0, dur = max(0, a - 0.15), b - a + 0.4
                fade = f'afade=t=in:d=0.08,afade=t=out:st={dur - 0.3:.2f}:d=0.3,loudnorm=I=-18:TP=-1.5'
                run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-ss', f'{a0:.2f}', '-t', f'{dur:.2f}', '-i', src,
                     '-af', fade, '-ac', '1', '-ar', '44100', '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', dst + '.tmp.m4a'])
                r = check(dst + '.tmp.m4a', verses[ref], work)
                if r < CHECK:
                    os.remove(dst + '.tmp.m4a')
                    rejected.append(f'{ref} {vid} {a:.1f}-{b:.1f} check {r:.2f}')
                    print(ref, vid, f'{a:.1f}-{b:.1f}', f'REJECTED (check {r:.2f})', flush=True)
                    continue
                os.replace(dst + '.tmp.m4a', dst)
                print(ref, vid, f'{a:.1f}-{b:.1f}', f'ok {r:.2f}', flush=True)
        except subprocess.CalledProcessError as e:
            print(vid, 'failed:', (e.stderr or '').strip()[-200:], flush=True)
        finally:
            if not cache:
                shutil.rmtree(work, ignore_errors=True)


if __name__ == '__main__':
    main()
