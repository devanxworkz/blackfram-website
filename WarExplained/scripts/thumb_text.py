#!/usr/bin/env python3
"""Fallback for the thumbnail: put the title text on a Flow thumbnail image yourself (when Flow misspells a word).
Generate the image in Flow WITHOUT text (same prompt, but "leave the <left/right> 45% as clean sky/background, no text"), then:

  python thumb_text.py <image> <out.png> --title "VIETNAM" --sub "1955 – 1975" --side right [--style slab|block] [--badge]

--side   where the text goes (the side opposite the character)
--style  slab  = black heavy slab-serif title with a thin white edge, yellow subline (like "VIETNAM / 1955 – 1975")
         block = yellow heavy title with a thick black outline, white subline with black outline (like "AFRIKA KORPS / 1941 – 1943")
--badge  small olive square with a white star after the title (army-style emblem)
Output 1280x720 PNG."""
import argparse, os
from PIL import Image, ImageDraw, ImageFont

SK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
F_SLAB = os.path.join(SK, 'style', 'fonts', 'AlfaSlabOne.woff'); F_BLOCK = os.path.join(SK, 'style', 'fonts', 'ArchivoBlack.woff')
ap = argparse.ArgumentParser(); ap.add_argument('image'); ap.add_argument('out'); ap.add_argument('--title', required=True); ap.add_argument('--sub', default='')
ap.add_argument('--side', choices=['left', 'right'], default='right'); ap.add_argument('--style', choices=['slab', 'block'], default='slab'); ap.add_argument('--badge', action='store_true')
a = ap.parse_args()
W, H = 1280, 720
im = Image.open(a.image).convert('RGB')
s = max(W / im.width, H / im.height); im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
im = im.crop(((im.width - W) // 2, (im.height - H) // 2, (im.width - W) // 2 + W, (im.height - H) // 2 + H))
d = ImageDraw.Draw(im)
box_w = int(W * 0.56); x0 = W - box_w - 30 if a.side == 'right' else 30
def fit(path, text, maxw, start, lines=1):
    size = start
    while size > 30:
        f = ImageFont.truetype(path, size); w = d.textbbox((0, 0), text, font=f)[2]
        if w <= maxw: return f
        size -= 4
    return ImageFont.truetype(path, 30)
title_lines = a.title.split('\\n') if '\\n' in a.title else [a.title]
y = 46
for tl_ in title_lines:
    f = fit(F_SLAB if a.style == 'slab' else F_BLOCK, tl_, box_w - (110 if a.badge else 0), 190 if len(title_lines) == 1 else 150)
    bb = d.textbbox((0, 0), tl_, font=f); tw, th = bb[2] - bb[0], bb[3] - bb[1]
    tx = x0 + (box_w - tw - (110 if a.badge else 0)) // 2 - bb[0]
    if a.style == 'slab': d.text((tx, y - bb[1]), tl_, font=f, fill=(18, 18, 18), stroke_width=5, stroke_fill=(255, 255, 255))
    else: d.text((tx, y - bb[1]), tl_, font=f, fill=(255, 214, 10), stroke_width=12, stroke_fill=(15, 15, 15))
    if a.badge and tl_ is title_lines[0]:
        bx, by, bs = tx + tw + 20, y + (th - 96) // 2, 96
        d.rectangle([bx, by, bx + bs, by + bs], fill=(92, 98, 62), outline=(40, 40, 30), width=3)
        d.ellipse([bx + 14, by + 14, bx + bs - 14, by + bs - 14], outline=(245, 245, 235), width=6)
        import math
        cx, cy, r1, r2 = bx + bs / 2, by + bs / 2, 30, 12
        pts = [(cx + (r1 if k % 2 == 0 else r2) * math.sin(math.pi * k / 5), cy - (r1 if k % 2 == 0 else r2) * math.cos(math.pi * k / 5)) for k in range(10)]
        d.polygon(pts, fill=(245, 245, 235))
    y += th + 26
if a.sub:
    f = fit(F_SLAB if a.style == 'slab' else F_BLOCK, a.sub, box_w, 112)
    bb = d.textbbox((0, 0), a.sub, font=f); tw = bb[2] - bb[0]
    tx = x0 + (box_w - tw) // 2 - bb[0]
    fill = (255, 214, 10) if a.style == 'slab' else (255, 255, 255)
    d.text((tx, y + 6 - bb[1]), a.sub, font=f, fill=fill, stroke_width=8, stroke_fill=(15, 15, 15))
im.save(a.out)
print('thumbnail:', a.out)
