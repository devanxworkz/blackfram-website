---
name: warexplained
description: Make a faceless long-form war history documentary (10-20 min, 16:9) in the "entire history of a war in N minutes" style - detailed comic/graphic-novel illustrations made in Google Flow (Nano Banana) with slow camera moves, handwritten date/name captions with a red underline, big yellow comic words for numbers and chapters, code-drawn beige maps with red pins and routes, and real public-domain archive photos as taped polaroids, plus TWO illustrated thumbnails for an A/B test. Finds 10 topics or takes the user's topic, script or voice-over; researches with sources, writes the script, makes the voice or syncs the user's, writes the Flow prompts in batches, collects all images in one zip, edits and renders with Remotion, QA, YouTube package. Use for any war, battle, army, navy, weapon, tank, aircraft, spy agency or military history video, or when the user writes "warexplained" or "WarExplained". Always works in English.
---

# WarExplained: illustrated war history documentaries (Flow images + Remotion)

You turn one war-history topic (or the user's script, or only their voice-over) into a finished 10-20 minute video. `SKILL` = the folder this file is in.
Projects live in `~/war-videos/<name>/`. **Language: ENGLISH ONLY** in everything you write: chat, questions, script, prompts, on-screen text, titles.
Everything is ORIGINAL: own scripts, own frames. The look follows `style/STYLE.md`, measured from a reference video: copy the general style,
never another creator's script, titles word for word, or frames. History must be accurate: every fact comes from a source you found.

## STYLE SPEC (measured from the reference; trust these numbers)
- ~20 cuts per minute (reference 19.9), median shot 3.0 s, shortest 0.8 s, longest 7.6 s. A 17-minute film = ~340 shots, ~300 illustrations.
- Five kinds of shot: (1) illustration full frame with a slow camera move, ~85% of the film; (2) handwritten caption at the top with a red
  underline that draws itself (dates, names, places, short phrases); (3) BIG yellow comic word in the centre (numbers, chapter titles,
  one-word punches); (4) beige minimal map: zoom in, red pin drops, handwritten label, red dashed routes, red rings; (5) real archive photo as
  a taped polaroid next to the illustration, typed label, small source line (~6-8 per 17 minutes). Hard cuts only, no transitions.
- Narration ~180 words per minute, one calm male documentary narrator. A quiet music bed under the voice, very few sound effects. -14 LUFS.
- Full guide: `style/STYLE.md`. Script rules: `style/SCRIPT.md`. Flow prompts and batches: `style/PROMPTS.md`. Thumbnail: `style/THUMBNAIL.md`.

## 0. First use on a computer (quietly, while you ask Stage 1)
1. `python SKILL/scripts/setup.py` until it prints **All set** (Python 3.10+, ffmpeg, Node.js 18+; `npm ci` in `engine/`, about 1-3 minutes).
   For a generated voice or the voice-over mode also `python SKILL/scripts/setup.py --voice` (~850 MB, once).
2. `python SKILL/scripts/selftest.py` must print **SELFTEST PASSED** (aligns, checks, mixes and renders the bundled example at draft size).
Windows: `python`; Mac/Linux: `python3`. Install missing tools the official way; ask before anything that needs a password.

## HOW YOU TALK: one question per message
- Ask EXACTLY ONE question per message, then STOP and wait. No question lists, no pre-filled answers, no skipped stages.
- Your FIRST reply to `/warexplained` (or any start phrase) is only this, word for word:

**WarExplained: Stage 1 of 8.** How do you want to start?

1. Find 10 war-history topics
2. My own topic
3. My own script
4. My voice-over file (I'll build the video from your audio)

(Keep the blank line before the list and one option per line, or the app drops the numbers.)

- Acknowledge each answer in one short line, then ask the next stage's single question. Show "Stage N of 8" every time.
- One stage per message: finish a stage (e.g. the voice, Stage 4) in its own message, then start the next (the shot plan, Stage 5).

## The 8 stages
1. **Start** (menu above). 1 → first run `python SKILL/scripts/new_video.py --done` and read the topics already made; never suggest any of them
   again (nor the same war/battle/weapon under another name). Then research with free tools only (web search + youtube.com; never vidIQ or other paid connectors, `style/SCRIPT.md` A)
   and show 10 topics; ask for a number.
   2 → confirm the topic in one line (if it is in the done list, say so and ask if they really want it again).
   As soon as the topic is fixed: `python SKILL/scripts/new_video.py <name> --topic "<topic>"` (this records it in the done list).
   **Cloud sessions are wiped between chats**, so the done list must live on the user's computer: at the start, bring
   `Downloads/WarExplained_topics_done.txt` into `~/war-videos/topics_done.txt` with the device tools (if it exists), and after recording a new
   topic write the file back to the same place. If the computer is not reachable, ask the user which war topics they already made.
   3 → ask them to paste it, clean it (one narrator, no labels or brackets) and split it into lines. 4 → ask for the audio file, then "Voice-over mode".
2. **Length** (not for 3/4): "How long? 1. 10 minutes 2. 15 minutes 3. 20 minutes (or type a length)". 180 words per minute.
3. **Script**: research first (web search; keep every URL in `data/sources.md`), then write with `style/SCRIPT.md` B-E: cold open from the end of
   the story, the big question, "This is the <X> explained.", chapters in time order, a subscribe beat near 40%, "The bill", the loop back, the
   comments question. Show it in the SCRIPT.md F format and ask "Approve, or what should change?" After approval write `script.json`.
4. **Voice**: ask "How do you want the voice-over? 1. My own voice file (recorded, or made in ElevenLabs or any voice tool) · 2. Generate it here
   for free (a synthetic voice made inside this session). Tip: if you can afford an ElevenLabs subscription, use it: it sounds far more human than
   the free voice and makes a big difference for a real channel." 1 → give the numbered script, wait for the audio (mp3/wav/m4a), copy it to
   `audio/`, set `"audio"` in the timeline; Stage 7 aligns it to the lines by its pauses (if the reading differs a lot from the script, use
   Voice-over mode step 2 instead). 2 → section 5.2 (local Kokoro voice, checked by speech recognition).
5. **Shot plan**: write `timeline.json` (section 5.3) and show ONE screen: title · chapter list · shot counts (illustrations / maps / polaroids /
   captions / big words) · the shot list grouped by chapter (`S### | line | shot kind | what we see | caption or BIG text | camera`). Ask "Build it?"
6. **Images in Flow** (section 6): write `prompts.txt`, give the user the batches of 20 one at a time in code blocks, and tell them: "Paste each batch
   into the Flow agent (Nano Banana 2.1, 16:9). Tell me when ALL batches are done." Do not download anything while they generate. When they say
   all are done: collect everything into ONE zip with `flow/collect_zip.js` (archive photos included), they click "Save" once, you unpack,
   check, and copy the PNGs into a folder named after the video. Missing or wrong images → give a small fix batch, repeat.
7. **Build**: align, check, render 4-6 test stills and LOOK at them, mix, draft render (half size), contact sheets, QA against `style/STYLE.md` 9,
   show the draft, ask "Any changes?", apply, final render 1080p (on the user's own computer when possible: section 7.6).
8. **YouTube package**: ask "Do you want the title, description and thumbnail now?" Then deliver in this order: title → description (chapters with
   real times + sources) → TWO thumbnails with different ideas for YouTube's A/B test (`style/THUMBNAIL.md`), generated in Flow by the user from
   your prompts, checked by you. Ask "Another video?"
No subtitle question (captions off), no music question (quiet bed; the user may give a YouTube Audio Library track path), no style question.

## Voice-over mode (Stage 1 answer 4)
1. `python SKILL/scripts/new_video.py <name> --topic "<topic of the audio>"`, copy the file into `audio/`.
2. `python SKILL/scripts/transcribe.py <project> <audio file>`: writes `script.json` (one sentence or half-sentence per line), `audio/timings.json`
   and `data/transcript.txt`. Fix misheard names, places and numbers in `script.json` (same number of lines).
3. Show the transcript split into chapters and ask "Is the text right?" Then Stage 5. In Stage 7 align with
   `align.py <project> --timings audio/timings.json` and set `"audio": "audio/voiceover.wav"`.

## 5. Voice and plan
### 5.1 Project
`python SKILL/scripts/new_video.py <name> --topic "<topic>"` → `~/war-videos/<name>/` with audio/ data/ images/ photos/ renders/ review/
(done in Stage 1; Voice-over mode and own-script mode call it with the topic of the script).
### 5.2 Generated voice (free, local)
Write `audio/lines.json` `{"lexicon": {...}, "lines": [{"id": "s001", "text": "...", "gap": 0.25}]}` from `script.json` (one entry per line).
**First** `python SKILL/scripts/tts.py oov audio/lines.json --model ~/.robbiskill/models/kokoro-multi-lang-v1_0`. The voice SILENTLY SKIPS any
word missing from its dictionary. `oov` builds plurals/-ed/-ing forms automatically ("carriers", "minutes") and lists every word still unknown
(foreign names, rare words). Give each a respelling in `lexicon` made of ordinary English words or syllables ("Yamamoto": "Yah mah moe toe",
"Hitokappu": "He toe cop pooh"); `oov` also checks the respellings. Repeat until it prints NO UNKNOWN WORDS (`say` refuses before that).
Then `python SKILL/scripts/tts.py say audio/lines.json audio/tts --model ~/.robbiskill/models/kokoro-multi-lang-v1_0 --speed 1.15`
(1.15 gives ~180 words per minute; the voice is slower than the script estimate at 1.0-1.1), then
`python SKILL/scripts/tts.py check audio/tts audio/lines.json --asr ~/.robbiskill/models/sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8`.
Respell every word the check still flags in `lexicon` (Dien Bien Phu → "Dyen Byen Foo", Vo Nguyen Giap → "Vaw Nwyen Zahp") and redo those lines.
Never change the approved script to work around the voice without telling the user which line changed.
Copy `audio/tts/voice.wav` → `audio/voice.wav`, `audio/tts/timings.json` → `audio/timings.json`. Tell the user honestly: synthetic voice, good
for a test; ElevenLabs sounds more human for a real channel.
### 5.3 timeline.json (the edit)
One shot per narrated beat, ~3 s each. Every shot has `"lines": [first, last]` (0-based script lines it covers) and optionally `"at": 0.5` (start
halfway into its first line, for two shots inside one long line). Long lines (> 5 s) get 2 shots. Kinds:
```json
{"id": "s001", "type": "image", "lines": [0, 0], "image": "images/S001.png", "move": {"kind": "in", "amount": 0.07}, "caption": {"text": "29 APRIL 1975"}}
{"id": "s004", "type": "image", "lines": [3, 3], "image": "images/S004.png", "move": {"kind": "out"}, "big": {"text": "INDEPENDENCE DAY"}}
{"id": "s020", "type": "map", "lines": [19, 19], "map": {"from": [[95, 5], [115, 25]], "to": [[101, 19], [105, 23]],
  "pins": [{"at": [103.0, 21.39], "label": "DIEN BIEN PHU"}], "routes": [{"points": [[105.8, 21.0], [103.0, 21.4]]}],
  "rings": [{"at": [106, 16], "rx": 140, "label": "17TH PARALLEL"}], "labels": [{"at": [112, 16], "text": "SOUTH CHINA SEA"}],
  "tint": [{"names": ["Vietnam"]}], "tag": "INDOCHINA, 1954"}}
{"id": "s061", "type": "polaroid", "lines": [60, 60], "polaroid": {"image": "images/S061.png", "photo": "photos/P03_Johnson_signs.png",
  "label": "JOHNSON SIGNS", "credit": "Photo: Wikimedia Commons, public domain"}}
```
- `move.kind`: in, out, left, right, up, down, still (rarely). Alternate them; never the same move 3 times in a row. `amount` 0.05-0.12.
- `caption` (handwritten, CAPITALS, 1-4 words): every new date, person, place, unit or short phrase ("THE ROOF", "US ADVISERS", "12 MONTHS").
- `big` (yellow comic, CAPITALS, 1-3 words or one number): chapter titles, the key number of a beat ("98 PERCENT", "88 TO 2", "500,000"),
  one-word punches ("TET", "FREE", "DOUBTS"), and "SUBSCRIBE" once near 40%. `start` delays it (seconds into the shot).
- A shot can carry a caption OR a big word, not both. About 1 shot in 3 carries text.
- Chapter title = an establishing illustration with `big` = the chapter name, often shown twice: first clean, then the same image with the word.
- `map`: boxes are `[[west, south], [east, north]]` in degrees; `from` wide, `to` closer. To cross the date line let east go past 180
  (Japan → Hawaii: `[[135, 10], [215, 55]]`, Pearl Harbor as `[202.05, 21.36]`): one map can show the whole route. Close views (under ~25° wide)
  switch to fine coastlines automatically, so small islands (Oahu, Midway) keep their real shape. Give a map with pins ≥ 3 s (the zoom takes
  ~55% of the shot, max 2.2 s, then pins drop and type their labels; routes draw before the shot ends). Check one still per map. Country names for `tint` as in Natural Earth ("United States of America", "Vietnam", "France", "Turkey").
- `flash: true` on explosions and gunfire cuts (white flash + boom).
- `polaroid.image` is the illustration of the same moment; the photo must be public domain (section 6.4).
Then: `python SKILL/scripts/check_timeline.py <project>` must print TIMELINE OK; read every WARN and fix what makes sense.

## 6. Images in Flow (the user generates, you collect)
### 6.1 Prompts
Write `prompts.txt`, one line per illustration: `S001 | short scene name | full scene description`. Rules in `style/PROMPTS.md`: one moment per
image, era-accurate uniforms, weapons, vehicles, buildings; crowds and small background figures; the light of the scene (dawn, rain, night);
no text in the image (captions are added by the engine); real leaders as generic figures described by role, uniform and setting.
### 6.2 Batches for the Flow agent
Split into batches of 20. Each batch is ONE message the user pastes into the Flow agent, built exactly like the template in `style/PROMPTS.md`
(header with the image count, the naming rule "start each image title with its code, e.g. S021", the STYLE block once, then the numbered scenes).
Give the batches in code blocks, 2-3 per message, and say how many are left. The user generates them all, then tells you.
### 6.3 Collect in one zip (one "Save" click)
Use the browser tools on the user's Flow project page (the built-in browser; never the user's own Chrome unless they ask):
1. Read `SKILL/flow/collect_zip.js`, set `CFG.zipName` (`<Video_Title>_images.zip`) and `CFG.photos` (6.4), run it with the javascript tool.
   It only STARTS a background job and returns at once (a long javascript call times out and nothing gets saved). Poll `window.__warZip`
   every 15-20 s; it shows state, done/total and zip size. It zips the ORIGINAL files (WebP from Flow, ~250 KB each), never converting in the
   browser, so 300 images stay around 75 MB. If state is "error", read the message and run again.
2. When state is "saved-window-opened", tell the user: "A Save window is open for <zip name>: click Save once." Wait, then find the zip in
   their Downloads (it can take a few seconds to finish writing; a .tmp file means it is still being saved).
3. Bring the zip to the project (in a cloud session: stage it with the device tools) and run
   `python SKILL/scripts/unpack_images.py <project> <zip> [--folder "<Downloads>/<Video Title>"]`.
4. The Flow agent usually ignores the S-code naming rule (in a 171-image test it named none; 47 had no title at all). `unpack_images.py`
   matches images to scenes by their Flow titles automatically (`review/auto_matched.txt`); CHECK those on a contact sheet. The rest stay
   `U###.png`: open `review/untitled.jpg`, compare with `prompts.txt` and rename each to its `S###.png`. Only then decide what is missing
   (an image counted "missing" may just be untitled). Missing → a fix batch.
5. LOOK at every image (contact sheets of 24): wrong era, text in the image, wrong count of people, broken hands on a close-up → regenerate.
6. The final PNGs go into one folder named after the video (Downloads/<Video Title>), never loose files. In a cloud session write them there
   with the device tools. The user deletes the zip afterwards.
7. Fix images (one or a few): collect them the same way (`collect_zip.js` with only those, or a single download). Every download from the
   built-in browser opens a Save window the user must click. After asking, CHECK the user's Downloads for the file; if it is not there, say so
   and ask again. Never continue with a stand-in image without telling the user which shot uses it.
### 6.4 Archive photos (public domain only)
Find 6-8 real photos for key moments on Wikimedia Commons (in the browser: the Commons API with `origin=*` works from any page). Use only
files whose licence says "Public domain" (US military and government photos usually are) or "No restrictions". Put their image URLs into
`CFG.photos` so they ride in the same zip, name them `P01_<short>` and credit them on the polaroid ("Photo: Wikimedia Commons, public domain").
Never use photos of identifiable dead or wounded people as a visual gag; keep the tone respectful.

## 7. Build
1. `python SKILL/scripts/align.py <project>` (add `--timings audio/timings.json` for a generated voice or Voice-over mode).
2. `python SKILL/scripts/check_timeline.py <project>`.
3. Test stills: `python SKILL/scripts/render.py <project>/timeline.json --still <seconds> --png review/still_N.png` for a caption shot, a big word,
   a map after its pins drop, a polaroid. LOOK at them; fix sizes or positions in the timeline (`big.size`, `big.pos`) before the full render.
4. `python SKILL/scripts/mix.py <project>` (or `--music path/to/track.mp3` with the user's YouTube Audio Library track).
5. Draft: `python SKILL/scripts/render.py <project>/timeline.json --draft --out renders/draft.mp4`, then
   `python SKILL/scripts/sheet.py renders/draft.mp4 review --step 3` and LOOK at every sheet (STYLE.md 9). Rendering is slow on small machines
   (about 0.1-0.3 s per frame): tell the user the expected time before you start, and render the draft first.
6. Show the draft, ask "Any changes?", apply, then the final 1080p render, where it is fastest:
   - **Cloud session linked to the user's computer (the usual case): render the final on THEIR computer.** A small cloud machine needs hours for
     17 minutes and the 1-2.5 GB MP4 is too big to move back; a normal desktop CPU (e.g. a 6-core Intel i5) needs about 40-60 minutes.
     `python SKILL/scripts/pack_local.py <project> "<project>/handoff/<Video Title>" --title "<Video Title>"`, then copy BOTH folders it made
     (`<Video Title>/` minus the PNGs already in the user's Downloads folder, and `WarExplained_renderer/`, only the first time) into the user's
     Downloads with the device tools (50 files per call). Tell the user: "Double-click RENDER_FINAL.bat in Downloads/<Video Title>. The first
     time it installs the renderer (Python, ffmpeg and Node.js must be installed; it says what is missing). The video appears as
     Downloads/<Video Title>.mp4." The audio goes as a small AAC file (pack_local does this; a WAV is too big to move). Wait for them to say it
     finished. The final MP4 is usually over the 400 MB transfer limit, so the .bat also writes `Downloads/<Video Title>_check.jpg` (16 frames):
     bring THAT file over and look at it as the final check.
   - **Session running on the user's own computer**: `render.py <project>/timeline.json --out renders/final.mp4` directly.
   - **No access to the user's computer**: render in the cloud with `--crf 23` (smaller file) in parts (`--shots a-b`), join with ffmpeg, warn about time.

## 8. YouTube package
- Title: pick the formula that fits THIS story best (vary them from video to video: read `"title"` in the `project.json` of the last 3 projects and do not
  reuse the formula of the previous video; write the chosen title into this project's `project.json`), N = the real length in minutes:
  1. "The ENTIRE History of the <X> in <N> Minutes" (whole wars, armies, agencies)
  2. "The <X> Explained in <N> Minutes" (complex wars, causes)
  3. "How <side> Lost/Won the <X>" or "Why <side> Lost the <X>" (a clear outcome with a surprise)
  4. "<N> Days That Decided the <X>" / "The Day <event>" (one battle, one turning point)
  5. "What Really Happened at <place>" (a famous or disputed event)
  6. "<Number> vs <Number>: The Battle of <X>" (a battle with dramatic odds)
  7. "The <weapon/machine> That <what it did>" (weapons, tanks, ships, aircraft)
  Give the best title, then two alternatives built with DIFFERENT formulas, each with one line on why it would get clicks. Never copy a
  competitor's title word for word; keep under ~70 characters.
- Description: 2 sentences about the story, chapters with real times (from `data/lines.json` and the chapter starts), a "Sources" list from
  `data/sources.md`, the photo credits, 3-5 hashtags.
- Thumbnails: TWO variants with clearly different ideas for YouTube's "Test & Compare" (`style/THUMBNAIL.md`), e.g. A = one side's soldier and
  the date/years, B = the other side or a key object and a hook. Give both Flow prompts (text baked in), look at both results full size and at
  320 px; if any letter is wrong, ask for the same image without text and add it with `python SKILL/scripts/thumb_text.py`.

## Rules
- Free tools only: web search, youtube.com, Wikimedia Commons, Google Flow. Never vidIQ or other paid connectors, even when connected.
- Facts: dates, numbers, names, places from sources; when sources disagree, say "around" and use the most cited figure. No invented quotes.
- Respect: war dead are real people. No jokes about atrocities, no gore in images ("no blood, no wounds visible" in prompts), no glorifying
  any side; explain motives of all sides in plain words.
- One question per message. Stage counter every time. English only.
- Resume: `project.json` keeps the stage; saved images are skipped; re-running a stage never deletes the user's files.
