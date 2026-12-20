#!/usr/bin/env python3
"""Refresh the class list from the Vedanta Society of New York Gita playlist.

Needs yt-dlp. Run from the repo root, then `pnpm data && pnpm build`.
YouTube rate-limits bulk metadata requests, so this only fetches classes it has not seen.
"""
import json, os, subprocess, sys, time

PLAYLIST = "https://www.youtube.com/playlist?list=PLDqahtm2vA72IzPW1nuJohTvoTGCJUKGR"
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
raw = os.path.join(root, "data", "raw")
os.makedirs(os.path.join(raw, "lectures"), exist_ok=True)

out = subprocess.run(
    ["yt-dlp", "--flat-playlist", "--print", "%(playlist_index)s\t%(id)s\t%(duration)s\t%(title)s", PLAYLIST],
    capture_output=True, text=True, check=True,
).stdout.strip()
open(os.path.join(raw, "gita_playlist.tsv"), "w").write(out + "\n")

new = 0
for line in out.splitlines():
    vid = line.split("\t")[1]
    path = os.path.join(raw, "lectures", f"{vid}.json")
    if os.path.exists(path):
        continue
    r = subprocess.run(["yt-dlp", "-j", "--skip-download", f"https://www.youtube.com/watch?v={vid}"], capture_output=True, text=True)
    if r.returncode:
        print("skip", vid, r.stderr.strip().splitlines()[-1:], file=sys.stderr)
        continue
    d = json.loads(r.stdout)
    json.dump({k: d.get(k) for k in ["id", "title", "duration", "upload_date", "chapters"]}, open(path, "w"), ensure_ascii=False)
    new += 1
    time.sleep(2)
print(f"{len(out.splitlines())} classes in playlist, {new} new")
