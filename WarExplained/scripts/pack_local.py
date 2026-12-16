#!/usr/bin/env python3
"""Prepare the FINAL render on the user's own computer (much faster than a small cloud machine, and the big MP4 never has to be moved).

  python pack_local.py <project> <outdir> [--title "Vietnam War"]

<outdir> = the video's folder in the user's Downloads, where the PNGs already are. Builds:
  <outdir>/../WarExplained_renderer/   engine/ scripts/ style/fonts/ (shared by all videos; node_modules installed once by setup)
  <outdir>/timeline.json                   image paths rewritten to the PNGs that sit next to it (S###_<name>.png in the video folder)
  audio/soundtrack.m4a            the final mix as AAC (small: a 10-minute WAV is ~200 MB and is too big to move)
  photos/                         archive photos
  RENDER_FINAL.bat / render_final.sh   double-click: installs once (Python, ffmpeg, Node must exist), renders <title>.mp4 into the folder
Then copy both folders to the user's computer (in a cloud session: device tools, 50 files per call) and tell them to double-click RENDER_FINAL.bat.
"""
import argparse, json, os, re, shutil, subprocess, sys

SK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser(); ap.add_argument('project'); ap.add_argument('outdir'); ap.add_argument('--title', default='final'); a = ap.parse_args()
P = a.project; O = a.outdir
os.makedirs(O, exist_ok=True)
R = os.path.join(os.path.dirname(os.path.abspath(O)), 'WarExplained_renderer')   # outside the video folder: Remotion copies its public folder
for d in ('engine', 'scripts', 'style/fonts'):
    src = os.path.join(SK, d); dst = os.path.join(R, d)
    shutil.copytree(src, dst, dirs_exist_ok=True, ignore=shutil.ignore_patterns('node_modules', '__pycache__', '*.pyc'))
tl = json.load(open(os.path.join(P, 'timeline.json'), encoding='utf-8'))
# PNGs in the video folder are named S###_<short name>.png; point the timeline at them
pngs = {m.group(1): f for f in os.listdir(O) if (m := re.match(r'(S\d+)(?:_.*)?\.png$', f))}
missing = []
def fix(rel):
    if not rel: return rel
    m = re.match(r'images/(S\d+)\.png$', rel)
    if m:
        if m.group(1) in pngs: return pngs[m.group(1)]
        missing.append(rel)
        src = os.path.join(P, rel)
        if os.path.exists(src): shutil.copy(src, os.path.join(O, os.path.basename(rel))); return os.path.basename(rel)
    elif not os.path.exists(os.path.join(O, rel)) and os.path.exists(os.path.join(P, rel)):
        os.makedirs(os.path.dirname(os.path.join(O, rel)) or O, exist_ok=True); shutil.copy(os.path.join(P, rel), os.path.join(O, rel))
    return rel
for sh in tl['shots']:
    if sh.get('image'): sh['image'] = fix(sh['image'])
    if sh.get('polaroid', {}).get('image'): sh['polaroid']['image'] = fix(sh['polaroid']['image'])
PJ = O
if os.path.isdir(os.path.join(P, 'photos')):
    shutil.copytree(os.path.join(P, 'photos'), os.path.join(PJ, 'photos'), dirs_exist_ok=True)
snd = tl.get('soundtrack') or tl.get('audio')
if snd and os.path.exists(os.path.join(P, snd)):
    os.makedirs(os.path.join(PJ, 'audio'), exist_ok=True)
    dst = os.path.join(PJ, 'audio', 'soundtrack.m4a')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(P, snd), '-c:a', 'aac', '-b:a', '192k', dst], check=True)
    tl['soundtrack'] = 'audio/soundtrack.m4a'; tl.pop('audio', None)
dur_min = sum(float(sh.get('duration', 0)) for sh in tl['shots']) / 60
est = f"about {max(5, round(dur_min * 2.5))}-{max(8, round(dur_min * 4))} minutes on a 6-core desktop"
json.dump(tl, open(os.path.join(PJ, 'timeline.json'), 'w', encoding='utf-8'), indent=1)
safe = re.sub(r'[^\w\- ]+', '', a.title).strip() or 'final'
open(os.path.join(O, 'RENDER_FINAL.bat'), 'w', newline='\r\n').write(f'''@echo off
cd /d "%~dp0"
echo WarExplained: final render of "{safe}" ({dur_min:.1f} min of video). Keep this window open: {est}.
python ..\\WarExplained_renderer\\scripts\\setup.py || (echo Fix the items above, then double-click again. & pause & exit /b 1)
python ..\\WarExplained_renderer\\scripts\\render.py timeline.json --out "%~dp0..\\{safe}.mp4"
ffmpeg -v error -y -i "%~dp0..\\{safe}.mp4" -vf "fps=1/{max(5, round(dur_min*60/16))},scale=480:-1,tile=4x4" -frames:v 1 "%~dp0..\\{safe}_check.jpg"
echo.
echo Done: "%~dp0..\\{safe}.mp4"
echo A small preview sheet for Claude to check: "%~dp0..\\{safe}_check.jpg"
pause
''')
open(os.path.join(O, 'render_final.sh'), 'w').write(f'''#!/bin/sh
cd "$(dirname "$0")" && python3 ../WarExplained_renderer/scripts/setup.py && python3 ../WarExplained_renderer/scripts/render.py timeline.json --out "../{safe}.mp4" && ffmpeg -v error -y -i "../{safe}.mp4" -vf "fps=1/{max(5, round(dur_min*60/16))},scale=480:-1,tile=4x4" -frames:v 1 "../{safe}_check.jpg"
''')
print('packed for a local render:', O, '+ renderer', R)
if missing: print('note: copied these images into the folder (they were not there yet):', ' '.join(missing))
