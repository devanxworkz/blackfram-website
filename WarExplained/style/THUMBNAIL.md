# The thumbnails (TWO per video, for YouTube's A/B test)

Make two variants with clearly DIFFERENT ideas (not the same picture with other words): e.g. A = an ordinary soldier of one side + the
date/years, B = the other side's soldier or the key object/machine + a hook ("85 YEARS AGO", "4 OF 6"). Upload both to "Test & Compare".
Do not reuse the same layout formula for both; each still follows the layout rules below.

Measured from three reference thumbnails (a Vietnam soldier, an Afrika Korps soldier with a jerrycan, a sailor at Pearl Harbor).

## Layout
- **One person, big, waist-up, on one side** (left or right, ~40% of the width): an ordinary soldier, sailor or pilot of that war, in the same
  comic style as the video, with a strong emotion: sweat and exhaustion, worry, shock with an open mouth.
- **Optional story object in the hands** that tells the theme (a leaking jerrycan = fuel shortage, a letter, a helmet, binoculars).
- **Background: the iconic scene of that war in bright daylight**: rice paddies with Huey helicopters; desert with a stuck tank and a burning
  truck; burning battleships in a harbour with attacking planes; snowy forest with tanks; a beach landing.
- **Text on the free side, two lines at most**:
  - line 1: the subject in 1-2 words, huge: black heavy slab-serif letters ("VIETNAM", "DEC 7, 1941") OR yellow heavy letters with a thick black
    outline ("AFRIKA KORPS");
  - line 2: the years ("1955 – 1975", "1941 – 1943") or a hook ("85 YEARS AGO"), yellow or white with a black outline;
  - optional small army emblem (white star in a circle on an olive square) after line 1.
- The title says what and how long; the thumbnail carries the subject and the years. Do not repeat the title's words beyond the subject.

## Flow prompt (fill the <...>)
```
YouTube thumbnail, 16:9, detailed comic book illustration in a clean ligne claire graphic novel style, thick black ink outlines, flat cel-shaded
warm saturated colors, bright daylight sky. On the <left/right> side, waist-up close portrait of a <soldier of the war: nationality, uniform,
helmet or cap, gear>, <emotion: sweaty exhausted / worried / shocked with open mouth>, <optional object in hands>. Behind him: <iconic scene of
the war, era-accurate vehicles>. On the <other> side, big bold text in two lines: "<LINE 1>" in <huge black heavy slab serif letters / huge
yellow heavy letters with a thick black outline>, and below it "<LINE 2>" in <yellow / white> letters with a black outline<, with a small olive
square emblem with a white star after line 1>. Clean composition, high contrast, the text easy to read at small size. No other text, no watermark.
```
After the user generates it: look at it full size. Check every letter. Wrong letter → ask for the same image "with the <side> side left as
clean sky, no text", then `python SKILL/scripts/thumb_text.py <image> thumbnail.png --title "<LINE 1>" --sub "<LINE 2>" --side <side>
--style slab|block [--badge]`. Check it at 320 px wide: the subject and the face must read.
