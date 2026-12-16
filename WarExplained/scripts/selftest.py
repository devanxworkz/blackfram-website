#!/usr/bin/env python3
"""Proves the pipeline on this computer: copies the bundled example, aligns it to its voice, checks it, mixes the sound, renders shots 1-3
at draft size and makes a contact sheet. Prints SELFTEST PASSED.   python selftest.py   (about 1-3 minutes)"""
import os, shutil, subprocess, sys, tempfile
SK = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); PY = sys.executable
T = os.path.join(tempfile.gettempdir(), 'warexplained_selftest')
shutil.rmtree(T, ignore_errors=True); shutil.copytree(os.path.join(SK, 'example'), T, ignore=shutil.ignore_patterns('renders', 'review', '*.mp4'))
def run(*a):
    print('>', ' '.join(os.path.basename(x) if os.path.isabs(x) else x for x in a), flush=True)
    r = subprocess.run([PY, *a], capture_output=True, text=True); print(r.stdout[-700:])
    if r.returncode: print(r.stderr[-1500:]); print('SELFTEST FAILED'); sys.exit(1)
run(os.path.join(SK, 'scripts', 'align.py'), T, '--timings', os.path.join(T, 'audio', 'timings.json'))
run(os.path.join(SK, 'scripts', 'check_timeline.py'), T)
run(os.path.join(SK, 'scripts', 'mix.py'), T)
out = os.path.join(T, 'renders', 'selftest.mp4')
run(os.path.join(SK, 'scripts', 'render.py'), os.path.join(T, 'timeline.json'), '--draft', '--shots', '1-3', '--out', out)
run(os.path.join(SK, 'scripts', 'sheet.py'), out, os.path.join(T, 'review'), '--step', '1')
d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out], capture_output=True, text=True).stdout.strip())
vol = subprocess.run(['ffmpeg', '-v', 'info', '-i', out, '-af', 'volumedetect', '-vn', '-f', 'null', '-'], capture_output=True, text=True).stderr
mean = [l for l in vol.splitlines() if 'mean_volume' in l]
if d < 5 or not mean or float(mean[0].split()[-2]) < -50: print(f'SELFTEST FAILED: video too short ({d:.1f}s) or silent'); sys.exit(1)
print(f'video {out} ({d:.1f} s) | contact sheet: {os.path.join(T, "review", "sheet_01.jpg")}\nOpen both and look at them.\nSELFTEST PASSED')
