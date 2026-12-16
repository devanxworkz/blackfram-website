# Flow prompts and batches (tested in Google Flow, Nov 2026)

The user pastes each batch into the **Flow agent** (the Gemini chat panel in a Flow project, model Nano Banana 2.1, 16:9). One message with
20 numbered scenes makes 20 images in about two minutes, all in the same style, at no credit cost on the user's plan. Do not send prompts into
Flow yourself: automated typing into Flow is refused as "unusual activity". The user generates; you only collect at the end.

## The STYLE block (use exactly, once per batch)
```
STYLE FOR EVERY IMAGE: detailed comic book illustration in a clean ligne claire graphic novel style, uniform medium-thick black ink outlines,
flat cel-shaded colors with soft simple shading, warm and slightly saturated colors, slightly cartoonish faces with big expressive eyes and
simple features, highly detailed background, wide cinematic 16:9 composition, many small background figures and props, historically accurate
uniforms, weapons, vehicles, ships and buildings of <ERA, e.g. 1950-1975>. No text, no letters, no captions, no signs with words, no
watermark. No blood, no visible wounds.
```

## Batch template (one message = one batch of 20)
```
Generate 20 separate images, one image for each numbered scene below, in this exact order. Use Nano Banana 2.1, 16:9, one image per scene.
Do not combine scenes, do not skip any. Start the title of every image with its scene code (for example "S021 Marines land at Da Nang").

<STYLE block>

S021. <scene>
S022. <scene>
...
S040. <scene>
```
(The agent often ignores the naming line; keep it anyway. The scene's first words should be a clear short subject — "USS Arizona burning",
"Radar station on a hill" — because the agent's own titles echo them, and unpack_images.py matches images to scenes by those titles.)

## What Flow refuses (tested) and what to draw instead
Flow refuses prompts that name or show Nazi leaders, Nazi rallies or the Reichstag, swastikas and other extremist symbols, executions,
atrocities and graphic violence, even in neutral wording; a refused image also costs the user time. Show these moments from another angle:
the news arriving elsewhere (a newsroom teletype, families at a radio, a newspaper stand), a map, an empty building, documents on a desk,
soldiers seen from far away, the aftermath without bodies. Never ask for a real dictator's likeness.

## Writing a scene (one line, 25-45 words)
`<place and time of day/weather>. <who, how many, doing what>. <key objects and vehicles>. <background>. <light/mood>.`
- One moment per image. Name the era-specific kit: "M1 helmets and olive drab fatigues", "Huey helicopters", "M48 tanks", "Japanese Zero
  fighters", "Panzer IV", "slouch hats". Name the side's look: flags, uniforms, colours.
- Real leaders: describe as role + look + setting ("an American president with grey hair at a desk in the Oval Office, a map of Southeast Asia
  on an easel"); never ask for a photoreal likeness.
- Crowds, columns, fleets and bases make the style: ask for "many small figures".
- No-people shots (a map on a table, an empty roof, a ballot box): write "no people" twice, at the start and the end.
- Close-ups: a calendar with red crosses, a rifle on a tarp, a typewriter with newspapers, a document on a desk with a fountain pen.
- Night: "deep blue night, orange firelight, searchlights". Rain: "grey-green monsoon rain, mud". Desert: "harsh sun, heat haze".
- The opening scene and the closing scene show the same place (the loop).
- Chapter-title images are wide, simple and iconic (a crowd with flags, a fleet, a column of tanks on a road) so the big word reads.

## prompts.txt (for you; the batches are built from it)
```
S001 | Rooftop ladder Saigon | Late afternoon, 29 April 1975, Saigon. An empty concrete rooftop with a narrow wooden ladder up to a small water tower, ... no people.
S002 | Helicopter on roof | ...
```
Keep the codes in order of the timeline. Fix batches use the same codes (the new image replaces the old one).

## Thumbnail prompt
See `THUMBNAIL.md`. It is one image, made by the user in Flow (not via the agent batch), 16:9, with the text baked in.
