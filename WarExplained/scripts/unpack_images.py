#!/usr/bin/env python3
"""Unpack the one zip made by flow/collect_zip.js into the project and check it against the shot list.

  python unpack_images.py <project> <zip file> [--folder "<Downloads>/<Video Title>"]

- Extracts images/S###.png and photos/*.png into <project>/images and <project>/photos.
- Images whose Flow title had no S-number arrive as U###.png: they are listed, and a contact sheet
  review/untitled.jpg is made so you can LOOK at them and rename each to the right S### (compare with prompts.txt).
- Reports which S-numbers from prompts.txt are missing (regenerate those in Flow) and which are extra.
- --folder: also copies the final PNGs (named S###_<short scene name>.png) into the user's folder named after the video.
  (In a cloud session without access to the user's disk, copy them with the device tools instead.)
"""
import argparse, json, os, re, shutil, sys, zipfile

ap = argparse.ArgumentParser(); ap.add_argument('project'); ap.add_argument('zip'); ap.add_argument('--folder'); a = ap.parse_args()
P = a.project
for d in ('images', 'photos', 'review', 'data'): os.makedirs(os.path.join(P, d), exist_ok=True)
from PIL import Image
titles = {}
with zipfile.ZipFile(a.zip) as z:
    for n in z.namelist():
        if n.endswith('/'): continue
        if n == 'titles.json': titles = json.loads(z.read(n)); continue
        sub = 'photos' if n.startswith('photos/') else 'images'
        base = os.path.splitext(os.path.basename(n))[0]
        with z.open(n) as src:   # everything becomes PNG (Flow gives WebP, Wikimedia JPG)
            Image.open(src).convert('RGB').save(os.path.join(P, sub, base + '.png'))
json.dump(titles, open(os.path.join(P, 'data', 'flow_titles.json'), 'w'), indent=1) if titles else None
imgs = sorted(f for f in os.listdir(os.path.join(P, 'images')) if f.lower().endswith('.png'))
have = {int(m.group(1)) for f in imgs if (m := re.match(r'S(\d+)\.png$', f))}
untitled = [f for f in imgs if f.startswith('U')]
want = {}; desc = {}
pp = os.path.join(P, 'prompts.txt')
if os.path.exists(pp):
    for line in open(pp, encoding='utf-8'):
        m = re.match(r'\s*S(\d+)\s*\|\s*([^|]*)\|(.*)', line)
        if m: want[int(m.group(1))] = m.group(2).strip(); desc[int(m.group(1))] = m.group(3).strip()
# The Flow agent usually ignores the "start the title with S###" rule but gives its own short title ("Burning battleship").
# Match those titles to the scenes by shared words (unique, greedy, best first); weak matches stay U### for a visual check.
STOP = set('a an the of in on at to and with from for by into over under near its his her their is are 1941 1942 1945 scene image'.split())
def toks(x): return {w for w in re.findall(r"[a-z0-9]+", x.lower()) if w not in STOP and len(w) > 2}
auto = []
if want and titles:
    free = {n for n in want if n not in have}
    cand = []
    for f in [f for f in imgs if f.startswith('U')]:
        t = next((v for k, v in titles.items() if os.path.splitext(os.path.basename(k))[0] == f[:-4]), '')
        T = toks(t)
        if not T or 'editor' in T: continue
        for n in free:
            A, B = toks(want[n]), toks(desc.get(n, ''))
            sc = (2 * len(T & A) + len(T & B)) / (2 * len(T) + 0.01)
            if sc > 0: cand.append((sc, f, n, t))
    used_f, used_n = set(), set()
    for sc, f, n, t in sorted(cand, reverse=True):
        if f in used_f or n in used_n or sc < 0.45: continue
        os.rename(os.path.join(P, 'images', f), os.path.join(P, 'images', f'S{n:03d}.png'))
        used_f.add(f); used_n.add(n); auto.append((f, n, t, round(sc, 2)))
    if auto:
        imgs = sorted(f for f in os.listdir(os.path.join(P, 'images')) if f.lower().endswith('.png'))
        have = {int(m.group(1)) for f in imgs if (m := re.match(r'S(\d+)\.png$', f))}
        untitled = [f for f in imgs if f.startswith('U')]
        with open(os.path.join(P, 'review', 'auto_matched.txt'), 'w', encoding='utf-8') as h:
            for f, n, t, sc in auto: h.write(f'S{n:03d} <- {f} "{t}" (score {sc}) | scene: {want[n]}\n')
missing = sorted(set(want) - have); extra = sorted(have - set(want)) if want else []
if untitled:
    try:
        from PIL import Image, ImageDraw
        th = [Image.open(os.path.join(P, 'images', f)).convert('RGB').resize((384, 216)) for f in untitled]
        cols = 4; rows = (len(th) + cols - 1) // cols; sheet = Image.new('RGB', (cols * 384, rows * 216), 'black'); dr = ImageDraw.Draw(sheet)
        for i, (im, f) in enumerate(zip(th, untitled)):
            x, y = (i % cols) * 384, (i // cols) * 216; sheet.paste(im, (x, y)); dr.rectangle([x, y, x + 90, y + 24], fill='yellow'); dr.text((x + 4, y + 4), f[:-4], fill='black')
        sheet.save(os.path.join(P, 'review', 'untitled.jpg'), quality=85)
    except Exception as e: print('contact sheet failed:', e)
print(f'{len(imgs)} images, {len(os.listdir(os.path.join(P, "photos")))} photos in {P}')
if untitled:
    print('UNTITLED (look at review/untitled.jpg, then rename each U###.png to its S###.png):')
    for f in untitled: print('  ', f, '| Flow title:', next((v for k, v in titles.items() if os.path.splitext(os.path.basename(k))[0] == f[:-4]), '') or '(none)')
if missing: print('MISSING S-numbers' + (' (or among the untitled ones above)' if untitled else '') + ' (regenerate in Flow if really missing):', ' '.join(f'S{n:03d}' for n in missing))
if extra: print('extra (not in prompts.txt):', ' '.join(f'S{n:03d}' for n in extra))
if auto: print(f'{len(auto)} images matched to scenes by their Flow titles (review/auto_matched.txt): CHECK them on a contact sheet')
if not untitled and not missing: print('ALL IMAGES PRESENT')
if a.folder:
    os.makedirs(a.folder, exist_ok=True)
    for f in imgs:
        m = re.match(r'S(\d+)\.png$', f)
        short = re.sub(r'[^\w]+', '_', want.get(int(m.group(1)), ''))[:40].strip('_') if m else ''
        shutil.copy(os.path.join(P, 'images', f), os.path.join(a.folder, f[:-4] + ('_' + short if short else '') + '.png'))
    print('copied to', a.folder)
