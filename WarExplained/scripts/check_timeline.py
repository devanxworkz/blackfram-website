#!/usr/bin/env python3
"""Check a WarExplained timeline before rendering:  python check_timeline.py <project>
Fails (exit 1) on errors: missing files, missing fields, bad map boxes. Warns when the edit drifts from the measured reference style
(median shot ~3 s, nothing over ~7.5 s, ~85% illustrations, a hand caption or big word every 3-5 shots, a map every ~1-2 minutes,
a few archive polaroids, no image used in more than 2 shots in a row)."""
import json, os, statistics, sys

P = sys.argv[1]
tl = json.load(open(os.path.join(P, 'timeline.json'), encoding='utf-8'))
shots = tl.get('shots', []); err = []; warn = []
if not shots: sys.exit('no shots')
def exists(rel): return rel and os.path.exists(os.path.join(P, rel))
for i, sh in enumerate(shots, 1):
    sid = sh.get('id', f'#{i}'); ty = sh.get('type', 'image')
    if ty not in ('image', 'map', 'polaroid', 'black'): err.append(f'{sid}: unknown type {ty}')
    if 'lines' not in sh: err.append(f'{sid}: needs "lines": [first, last]')
    if ty == 'image' and not exists(sh.get('image')): err.append(f'{sid}: image not found: {sh.get("image")}')
    if ty == 'polaroid':
        p = sh.get('polaroid') or {}
        if not exists(p.get('photo')): err.append(f'{sid}: polaroid photo not found: {p.get("photo")}')
        if p.get('image') and not exists(p['image']): err.append(f'{sid}: polaroid illustration not found: {p["image"]}')
        if not p.get('label'): err.append(f'{sid}: polaroid needs a label')
    if ty == 'map':
        m = sh.get('map') or {}
        for key in ('from', 'to'):
            b = m.get(key)
            if b is None: continue
            try:
                (w, s_), (e, n) = b
                if not (-360 <= w < e <= 360 and e - w < 359 and -85 <= s_ < n <= 85): raise ValueError
            except Exception: err.append(f'{sid}: map.{key} must be [[west, south], [east, north]] in degrees (east may go past 180 to cross the date line, e.g. [[140, 15], [205, 50]])')
        if 'from' not in m: err.append(f'{sid}: map needs "from"')
        if m.get('pins') and float(sh.get('duration') or 9) < 3.0: warn.append(f'{sid}: map with pins is only {sh.get("duration")} s; pins need ~3 s+ to drop and type their label')
    c = (sh.get('caption') or {}).get('text', '')
    if len(c) > 28: warn.append(f'{sid}: caption "{c}" is long (keep 1-4 words: a date, a name, a place)')
    b = (sh.get('big') or {}).get('text', '')
    if len(b) > 22: warn.append(f'{sid}: big text "{b}" is long (1-3 words or one number)')
    if c and c != c.upper(): warn.append(f'{sid}: write captions in CAPITALS like the reference')
    if b and b != b.upper(): warn.append(f'{sid}: write big text in CAPITALS')
d = [float(sh.get('duration', 0)) for sh in shots]
if all(d):
    med = statistics.median(d); total = sum(d)
    if not 2.2 <= med <= 4.2: warn.append(f'median shot {med:.1f} s (reference 3.0 s)')
    long_ = [shots[i].get('id') for i, x in enumerate(d) if x > 7.6]
    if long_: warn.append(f'shots over 7.6 s (split them or add a second image): {", ".join(long_[:12])}')
    per_min = len(shots) / (total / 60)
    if not 15 <= per_min <= 26: warn.append(f'{per_min:.1f} cuts per minute (reference ~20)')
else:
    total = 0; warn.append('no durations yet: run align.py first')
n = len(shots)
img = sum(1 for s in shots if s.get('type', 'image') == 'image'); maps = sum(1 for s in shots if s.get('type') == 'map'); pol = sum(1 for s in shots if s.get('type') == 'polaroid')
txt = sum(1 for s in shots if s.get('caption') or s.get('big'))
if n >= 20:
    if img / n < 0.7: warn.append(f'only {img / n:.0%} illustration shots (reference ~85%)')
    if txt / n < 0.15: warn.append(f'only {txt} of {n} shots carry a caption or big word (aim for 1 in 3-5)')
    if total > 300 and maps < total / 120: warn.append(f'{maps} map shots for {total / 60:.0f} min (aim for one every 1-2 minutes)')
    if total > 300 and pol < 3: warn.append(f'{pol} archive polaroids (the reference uses ~6-8 in 17 min)')
run = 1
for a, b in zip(shots, shots[1:]):
    run = run + 1 if a.get('image') and a.get('image') == b.get('image') else 1
    if run > 2: warn.append(f'{b.get("id")}: same image in 3+ shots in a row')
for w in warn: print('WARN ', w)
for e in err: print('ERROR', e)
print(f'{n} shots ({img} images, {maps} maps, {pol} polaroids, {txt} with text), {total:.1f} s')
if err: print('TIMELINE HAS ERRORS'); sys.exit(1)
print('TIMELINE OK')
