#!/usr/bin/env python3
"""Find the Vedanta Society's podcast episode for each class and talk, so it can play as sound
alone with the phone locked (src/lib/sound.ts). Writes src/data/podcast.json:
video id -> [episode id, seconds the podcast runs ahead of the video].

Gita classes pair up by class number. Other talks need the same length, the same numbers in the
title and a near identical title; anything less is left out.

Usage: python3 scripts/match-podcast.py
"""
import concurrent.futures, difflib, json, os, re, urllib.request
import xml.etree.ElementTree as ET

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GITA = '19ff6255-a97f-499f-808d-f23e3f125a9b'
TALKS = '''df516c27-a90a-4790-adc3-15faf8365c83 4c493929-a52a-46c0-814f-44ff70dd5956
07cf8895-9a13-4c60-a30a-d7414a5dc874 94e6cd08-d9cd-474d-9caf-2ab1c8504380
167557dc-96f8-42a0-9e63-813098b90dc4 72a30dc9-054a-4bc6-a740-4380f67a2066
28864530-13ef-47de-8b2f-beafd87b4ab2 dc44cf20-0614-4762-9a9c-603e066bf957
9d1bd2a6-8426-4877-8e2c-d41fb049eabd 40cfb735-4134-4179-8309-f3a9ca8a5965
029e32b7-8a46-4f86-800d-ba737cb44270 9844c10b-e29e-4e7c-84d3-0bcdf6087a67
0caa7be5-21f7-4878-bbfd-ac5ef06aae3f'''.split()
# Measured by finding a minute of the video's sound in the episode, early and late in the class.
SHIFT = {143: -18.4, 144: 0, 177: -20}
ITUNES = '{http://www.itunes.com/dtds/podcast-1.0.dtd}'


def feed(fid):
    with urllib.request.urlopen(f'https://feeds.redcircle.com/{fid}', timeout=90) as r:
        items = ET.fromstring(r.read()).find('channel').findall('item')
    out = []
    for i in items:
        e = i.find('enclosure')
        m = e is not None and re.search(r'redcircle\.com/episodes/([0-9a-f-]{36})/', e.get('url'))
        if not m:
            continue
        secs = 0
        for p in (i.findtext(ITUNES + 'duration') or '0').split(':'):
            secs = secs * 60 + int(float(p))
        out.append((m[1], i.findtext('title').strip(), secs))
    return out


bare = lambda t: re.sub(r'^\s*\d+[.)]?\s+', '', t)
words = lambda t: ' '.join(re.sub(r'swami|sarvapriyananda|[^a-z0-9 ]', ' ', bare(t).lower()).split())
nums = lambda t: re.findall(r'\d+', bare(t))
load = lambda f: json.load(open(os.path.join(root, 'src/data', f)))

with concurrent.futures.ThreadPoolExecutor(5) as ex:
    gita, *rest = ex.map(feed, [GITA, *TALKS])
out = {}
by_num = {int(re.match(r'\d+', t)[0]): (e, d) for e, t, d in gita}
for l in load('lectures.json'):
    e, d = by_num.get(l['num'], (None, 0))
    if not e or (l['num'] not in SHIFT and abs(d - l['duration']) > 2):
        print('no episode for class', l['num'])
        continue
    out[l['id']] = [e, SHIFT.get(l['num'], 0)]
print(len(out), 'classes')

episodes = [x for f in rest for x in f]
talks = {t['id']: t for v in load('series.json').values() for t in v}
near = []
for t in talks.values():
    if t['id'] in out:
        continue
    best = max(((difflib.SequenceMatcher(None, words(t['title']), words(p[1])).ratio(), p) for p in episodes
                if abs(p[2] - t['duration']) <= 2 and nums(p[1]) == nums(t['title'])), default=(0, None))
    if best[0] >= 0.8:
        out[t['id']] = [best[1][0], 0]
    if 0.6 <= best[0] < 0.92:
        near.append(f"{best[0]:.2f} {'yes' if best[0] >= 0.8 else 'no '} {t['title']}  |  {best[1][1]}")
print(len(out), 'with talks, of', len(talks), 'talks')
print('\n'.join(sorted(near)))
json.dump(out, open(os.path.join(root, 'src/data/podcast.json'), 'w'), separators=(',', ':'))
