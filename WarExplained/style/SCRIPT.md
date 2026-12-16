# WarExplained script rules

## A. Finding 10 topics (Stage 1, answer 1)
Use ONLY free tools every viewer has: the web search tool, and youtube.com itself (open it in a browser tool if one exists, or fetch
`https://www.youtube.com/results?search_query=<subject>` pages). **Never use vidIQ, TubeBuddy or any other paid or third-party connector or
API**, even if one is connected in this session: the skill must give the same kind of result for every user. If no browser and no YouTube page
can be read, use web search alone and say the view numbers could not be checked.
Look for war-history subjects that are getting views right now: anniversaries this month and next (battles, invasions, ceasefires), wars in
the news, famous weapons and machines (tanks, rifles, aircraft, ships), elite units, spy agencies, whole wars. Check that people watch the
subject: search YouTube for it and note the views of the top long videos from the last year.
Show 10 numbered topics, one line each:

`N. <working title, any formula from SKILL.md section 8> — hook: <the final scene you would open with> — why now: <anniversary / views seen / news>`

Never list a topic from `new_video.py --done`. Mix them: 4 whole wars or campaigns, 2 weapons or machines, 2 units or agencies, 2 single battles. Avoid copying titles a competitor already
uploaded word for word; the same subject told your own way is fine.

## B. Research (before writing)
Read at least 4 good sources (encyclopedias, museum and government history pages, respected books quoted online). Write `data/sources.md`:
one line per fact you will use, with the URL. Collect: the key dates, the leaders on every side, 6-10 numbers (troops, losses, money,
distances, days), the turning points, one striking final image for the cold open, and what happened to the place afterwards ("today").
Where numbers disagree, use the most cited one with "around" / "more than".

## C. Structure (the reference pattern)
1. **Cold open (0:00-0:20)**: the END of the story as a picture, in the present tense. "A narrow ladder on a rooftop in Saigon. At the top,
   one helicopter with room for about a dozen people. Below it, a line that does not end." Then the date and a contrast with the start
   ("10 years earlier, American Marines came ashore here to win."), then the big question: "So how did <the strongest army on Earth> end up
   <on this roof>?"
2. **Title line**: "This is the <X> explained." (or "This is the entire history of the <X>.")
3. **Chapters in time order**, each opening with its name (the narrator says it, the screen shows it big): 6-10 chapters for 15-20 minutes.
   Each chapter: where and when → who → what they wanted → what happened (with numbers) → what it changed.
4. **Subscribe beat near 40%**: one short line inside the story, then straight on.
5. **"The bill"**: the cost in numbers (dead on every side, money, years), what happened next, "today".
6. **The loop**: return to the opening picture and answer the big question in three sentences ("It measured the war in bodies. Its enemy
   measured it in years.").
7. **Comments question**: "Which army, unit or weapon should we tell next? Write it in the comments. The most liked answer is our next film."

## D. Sentences
- Plain spoken English, 8-18 words, present tense for the action, one idea per sentence. A line = one sentence = about one shot.
- Every sentence carries a date, a name, a place or a number, or it sets up the next one.
- Numbers spelled as said: "around three-quarters of the bill", "eighty-eight to two", "five hundred thousand".
- Explain every side's motive fairly in one line ("France, which ruled the country for decades, does not agree.").
- No quotes you cannot source; short famous quotes only if sourced ("All men are created equal.").
- No gore, no mocking, no taking sides; the drama comes from decisions, numbers and irony.

## E. Length
180 words per minute: 10 min ≈ 1,800 words (~150 lines), 15 min ≈ 2,700 words (~220 lines), 20 min ≈ 3,600 words (~290 lines).

## F. How to show the script for approval
```
TITLE IDEA: The ENTIRE History of the Korean War in 17 Minutes
COLD OPEN
  1. <line>
  2. <line>
CHAPTER 1: THE 38TH PARALLEL
  5. <line>
...
THE BILL
LOOP + QUESTION
Sources: 14 (data/sources.md)   Words: 3,050   Estimated length: 16:55
```
After approval write `script.json`: `{"title": "...", "lines": [{"text": "...", "chapter": "THE 38TH PARALLEL"}]}` (no numbers or labels inside text).
