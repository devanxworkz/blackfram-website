# Scene Production Plan — Video Generation (Google Flow)

**Project:** The Sea Peoples: The Mystery That Erased the Ancient World
**Narration audio:** `youtube-production/narration.mp3` — 4,911,899 bytes (4.68 MB), **00:05:06**, 128 kbps MP3 (verified `ID3` header)
**Total planned scene duration:** **306 s (5:06)** — matches narration exactly
**Aspect ratio:** 16:9 · **Models:** `veo-3.1-fast` (default), `veo-3.1-quality` (5 hero scenes)

---

## Global Settings

**Global style suffix — append to EVERY Flow prompt:**
> Cinematic documentary re-enactment, photorealistic, natural earthy color grade with warm bronze tones, volumetric light, subtle 35mm film grain, period-accurate clothing and architecture, no text, no watermarks.

**Continuity rules:**
- Light/sky arc: Hook+Act1 = golden morning → Act2 = desaturating, smoky → Act3 = night, fire → Act4 = sandstone dawn → Outro = cold blue-grey dusk.
- Anchor object: **cuneiform clay tablet** appears in Scenes 2, 6, 16, 17, 21, 23 — generate the Scene 6 tablet macro FIRST, reuse its best frame as image-to-image reference for the others.
- Every scene ends holding its last frame in the edit to absorb narration pauses.

**Narration text source of truth:** `documentary-script.md` (spoken audio verbatim). Three fixes vs. the old scene-plan are applied: Scene 11 adds "He's starving.", Scene 13 adds the bridge sentence "Now multiply that by whole tribes. And set them moving at the same time.", Scene 16 narration says "probably never fully looted" (dropping "even").

**Duration correction note:** The old scene plan totaled 4:30 at an assumed 145 wpm. George's actual delivery measures ~306 s. Per-scene durations below are corrected (scaled ×1.133 and re-balanced) so the edit locks to the real audio.

**Generation economy:** Generate ONE 8 s clip per scene by default (23 clips ≈ 23 of 70 daily videos; a second take still fits the daily cap). Scenes ≥ 16 s can optionally get extra clips — noted per scene. Edit-side trimming/freezing covers any gap. **Only the 8 s duration option; trims happen in FFmpeg.**

---

# ACT 0 — HOOK (0:00–0:32)

### SCENE 1 — 0:00–0:07 · 7 s · 1 clip · **veo-3.1-quality**
- **Narration:** "Around 3,200 years ago, the richest, most connected part of the ancient world fell apart — in about fifty years."
- **Visual:** Aerial view of a prosperous Late Bronze Age port city at golden dawn — stone walls, harbor ships, terracotta roofs.
- **Flow prompt:** Slow aerial dolly-in over a Late Bronze Age Mediterranean port city at dawn, golden light, dozens of wooden ships in a stone harbor, clay-brick rooftops, smoke from cook fires, 16:9. [+ global style suffix]
- **Camera/Atmosphere:** Slow descending dolly; serene, faintly ominous string drone underneath.

### SCENE 2 — 0:07–0:17 · 10 s · 1–2 clips
- **Narration:** "Great cities burned. Empires that had stood for centuries just… stopped. Writing, trade, law, luxury — erased."
- **Visual:** Quick montage — palace gate devoured by fire; abandoned marketplace; a cracked cuneiform tablet half-buried in ash.
- **Flow prompt:** Late Bronze Age mudbrick city burning at dusk, collapsing temple doorway, silhouetted figures fleeing with bundles, a cracked cuneiform clay tablet lying broken in ash in the foreground, embers drifting through the air, moody desaturated bronze-and-grey grade, 16:9. [+ global style suffix]
- **Camera/Atmosphere:** Handheld shake, whip cuts between three shots; chaotic; loud fire crackle.

### SCENE 3 — 0:17–0:26 · 9 s · 2 clips
- **Narration:** "And ancient inscriptions blame one group for starting it all. A people whose name tells you almost nothing about them: the Sea Peoples."
- **Visual:** Macro push-in on carved Egyptian hieroglyphs and Sea Peoples reliefs at Medinet Habu as torchlight passes across them.
- **Flow prompt:** Extreme close-up of weathered sandstone wall covered in Egyptian hieroglyphs and carved reliefs of ancient warriors with feathered headdresses and horned helmets, warm torchlight slowly moving across the carved faces, floating dust motes, macro documentary shot, 16:9. [+ global style suffix]
- **Camera/Atmosphere:** Macro rack-focus to hero glyphs; mysterious, hushed; low sub-bass swell.

### SCENE 4 — 0:26–0:32 · 6 s · 1 clip
- **Narration:** "Who were they? And how did a handful of migrants bring down the ancient world?"
- **Visual:** Wide dark seascape in moonlight; a distant flotilla of small boats on the horizon.
- **Flow prompt:** Wide night seascape, full moon behind thin clouds, distant fleet of dark Bronze Age wooden ships silhouetted on the horizon, moonlight reflecting on slow-moving water, teal-grey palette, 16:9. [+ global style suffix]
- **Camera/Atmosphere:** Locked wide with subtle slow push; brooding; wind and creaking rigging.

---

# ACT 1 — THE GOLDEN AGE (0:32–1:21)

### SCENE 5 — 0:32–0:48 · 16 s · 2 clips
- **Narration:** "To understand how big this collapse was, you have to see what it destroyed. This is the Late Bronze Age — roughly 3,300 years ago. Five great powers rule the eastern Mediterranean: Egypt. The Hittite Empire. Babylon. Assyria. Mitanni."
- **Visual:** Hand-drawn parchment map of the eastern Mediterranean; emblem markers glow one by one over each power.
- **Flow prompt:** Animated ancient parchment map of the eastern Mediterranean with hand-drawn coastlines, glowing golden emblem markers lighting up one by one over Egypt, Anatolia, Babylon, Assyria and Mitanni, gentle top-down camera pan, warm parchment palette, 16:9.
- **Camera/Atmosphere:** Slow overhead glide moving right; majestic, informative; soft harp note on each emblem.

### SCENE 6 — 0:48–1:00 · 12 s · 2 clips — **GENERATE FIRST (tablet reference master)**
- **Narration:** "They fight wars, but they also trade, marry their royal children to one another, and send each other letters on clay tablets — the Amarna Letters, hundreds of which still survive."
- **Visual:** Close-up of a scribe's hands pressing cuneiform into a wet clay tablet; then couriers loading tablets into a wooden carrying box.
- **Flow prompt:** Close-up of an ancient scribe's hands pressing cuneiform symbols into a wet clay tablet with a reed stylus, warm firelight playing over linen sleeves, shallow depth of field, 16:9. [+ global style suffix]
- **Camera/Atmosphere:** Slow macro orbit; intimate, scholarly; stylus scratch SFX.

### SCENE 7 — 1:00–1:14 · 14 s · 2 clips
- **Narration:** "Think of it as the first globalized world. What happens in one capital echoes in all the others. One tiny shipwreck proves it. Found off the Turkish coast, the Uluburun wreck was carrying over ten tons of raw copper and a full ton of tin — enough metal, in one small vessel, to equip an army."
- **Visual:** Underwater shot of a Bronze Age wreck — stacked copper ingots and amphorae in clear sunlit water; brief cut to the ship in full sail above.
- **Flow prompt:** Underwater documentary shot of a Late Bronze Age shipwreck, fat ox-hide copper ingots and dozens of ceramic amphorae resting on the sandy seabed, sunbeams piercing clear blue-green water, small fish drifting, slow parallax glide, 16:9. [+ global style suffix]
- **Camera/Atmosphere:** Slow underwater drift; wonder and weight; muffled underwater ambience.

### SCENE 8 — 1:14–1:21 · 7 s · 1 clip
- **Narration:** "That's how tight the network was. And that's exactly what made it fragile."
- **Visual:** The parchment map returns; golden trade-route lines pulse, then flicker slightly.
- **Flow prompt:** Animated ancient parchment map with glowing golden trade route lines connecting cities across the eastern Mediterranean, pulses of light traveling along the routes, gentle flicker in one line, amber grade, 16:9.
- **Camera/Atmosphere:** Slow zoom-out; a taut undertone; single low cello note.

---

# ACT 2 — THE PERFECT STORM (1:21–2:32)

### SCENE 9 — 1:21–1:27 · 6 s · 1 clip
- **Narration:** "The first blow wasn't an army. It was the sky."
- **Visual:** Same port city as Scene 1 — now under a rolling ochre storm front, banners whipping.
- **Flow prompt:** Time-lapse of a Late Bronze Age coastal city under an encroaching storm front, towering dark ochre clouds rolling over harbor masts, wind whipping fabric banners, desaturated dusty grade, 16:9. [+ global style suffix]
- **Camera/Atmosphere:** Static locked time-lapse; dread; thunder rumble building.

### SCENE 10 — 1:27–1:39 · 12 s · 2 clips
- **Narration:** "Tree rings from Anatolia and pollen cores from the seabed of the Sea of Galilee tell the same story: starting around 1200 BCE, the rains simply began to fail."
- **Visual:** Close-up of a cracked, weathered tree trunk with tight, starved growth rings; match-cut to gloved hands pulling a long lake-sediment core from sparkling water.
- **Flow prompt:** Close-up of a cracked ancient olive tree trunk showing decades of abnormally narrow growth rings, parched cracked earth below, then match cut to gloved hands pulling a long cylindrical lake sediment core sample from calm blue-green water, bright scientific daylight, photorealistic, 16:9.
- **Camera/Atmosphere:** Clean precise cuts; forensic calm; no music, just ambience.

### SCENE 11 — 1:39–1:57 · 18 s · 2–3 clips · **veo-3.1-quality**
- **Narration:** "Decade after decade of drought. Harvests shrink. Grain stores empty. From Ugarit, a rich port city on the Syrian coast, the last king sends an urgent letter to Cyprus: send me two thousand measures of grain — and save my citizens. He's starving."
- **Visual:** Ugarit harbor — tall merchant ships, a gaunt merchant tipping an almost-empty grain sack, thin worried crowd.
- **Flow prompt:** Late Bronze Age harbor city, tall wooden merchant ships with square sails at stone quays, a gaunt merchant slowly tipping an almost emptied grain sack, thin worried crowd, hazy sunlight, muted desaturated bronze grade, 16:9. [+ global style suffix]
- **Camera/Atmosphere:** Slow dolly through the crowd; melancholy urgency; seabirds and low murmuring.

### SCENE 12 — 1:57–2:12 · 15 s · 2 clips
- **Narration:** "Then the earth moves. Seismologists point out that the same fault lines that had always shaken this region line up almost perfectly with the map of cities destroyed in this period. Earthquake storms — decades of tremors ripping through weakened, hungry cities."
- **Visual:** Mudbrick city wall shearing apart in slow motion; dust clouds; people running.
- **Flow prompt:** Dramatic wide shot of mudbrick city walls cracking and collapsing in slow motion, stone blocks tumbling, dust clouds rolling across rooftops, terrified figures running through a collapsing Late Bronze Age street, grey dusty light, 16:9. [+ global style suffix]
- **Camera/Atmosphere:** Violent handheld; panic; sub-bass rumble and masonry impacts.

### SCENE 13 — 2:12–2:32 · 20 s · 3 clips
- **Narration:** "Now imagine being a farmer in that world. Your crops have failed. Your king can't feed you. Your city's collapsing. You load your family onto a cart — or a boat — and you go looking for somewhere better. Now multiply that by whole tribes. And set them moving at the same time."
  *(Includes the bridge sentence previously missing from the scene plan.)*
- **Visual:** A farming family at dawn loading bundles and a goat onto an ox-cart; the grandmother glances back once at her home; final beat widens to show neighboring families doing the same down the valley.
- **Flow prompt:** Dawn light, a tired farming family loading woven baskets and household belongings onto an ox-cart beside a withered wheat field, the grandmother glancing back at her home with quiet sorrow, cracked dry earth stretching to the horizon, muted grey-orange palette, 16:9. [+ global style suffix]
- **Camera/Atmosphere:** Slow push-in to faces, then a soft wide; sorrowful dignity; single low flute note and wind.

---

# ACT 3 — THE SEA PEOPLES (2:32–3:42)

### SCENE 14 — 2:32–2:49 · 17 s · 2–3 clips
- **Narration:** "The Egyptians named them. We still don't fully understand them. On the wall of the temple of Medinet Habu, Pharaoh Ramesses III carved his account. He lists the names: the Peleset, the Tjeker, the Shekelesh, the Denyen, the Weshesh."
- **Visual:** Return to Medinet Habu — relief of Ramesses III thrusting a spear over captured warriors; slow pan across the carved name-rings.
- **Flow prompt:** Slow pan across an ancient Egyptian carved temple relief, a pharaoh in war crown thrusting a spear over captured Sea Peoples warriors with feathered headdresses and horned helmets, sun-heated sandstone texture with deep warm shadows, 16:9. [+ global style suffix]
- **Camera/Atmosphere:** Monumental glide; imperial weight; ceremonial percussion.

### SCENE 15 — 2:49–3:06 · 17 s · 2–3 clips
- **Narration:** "But he also shows us something historians find more revealing: women and children, traveling in ox-carts, beside the warriors. These people weren't a navy. They were a migration — raiders and refugees at once, pushed out of their own broken world and moving into everyone else's."
- **Visual:** Aerial tracking of a caravan along a coastal road — armed warriors beside ox-carts of families, sea shimmering behind.
- **Flow prompt:** Aerial tracking shot of a long Bronze Age caravan on a coastal dirt road, armed warriors with horned helmets and feathered headdresses walking beside ox-carts carrying women and children, shimmering turquoise sea in the background, dry coastal scrubland, 16:9. [+ global style suffix]
- **Camera/Atmosphere:** Slow parallel aerial pace; uneasy blend of resolve and desperation; deep heartbeat percussion.

### SCENE 16 — 3:06–3:23 · 17 s · 2–3 clips
- **Narration:** "And the great powers fell like dominoes. The Hittite capital, Hattusa, was abandoned — probably never fully looted, just burned and left. In Greece, the Mycenaean palaces collapsed, and writing disappears from the region for three hundred years."
- **Visual:** Montage — Hittite lion gate standing smoke-covered and empty; toppled Mycenaean column; then a blank, unwritten clay tablet.
- **Flow prompt:** Cinematic montage: a monumental Hittite stone lion gate standing untouched while smoke rises from the burning city behind it, then a toppled Mycenaean stone column with a bird flying through the dust, then an empty blank clay tablet in declining torchlight, cold grey-blue grade, 16:9. [+ global style suffix]
- **Camera/Atmosphere:** Linked slow push-ins; hollow inevitability; long silences between cuts.

### SCENE 17 — 3:23–3:42 · 19 s · 3 clips · **veo-3.1-quality**
- **Narration:** "At Ugarit, in the very last days of the city, the king writes one final letter — found still in the archive, apparently never delivered: 'The enemy's ships came. My cities were burned. All my troops and chariots are in the land of Hatti. All my ships are in the land of Lukka. The country is abandoned to itself.'"
- **Visual:** Dim archive room — a scribe presses the final words into wet clay while distant orange glow leaks through the doorway; cut to burning ships in the distant bay.
- **Flow prompt:** Dim clay-walled ancient archive room at dusk, a royal scribe pressing cuneiform into a fresh tablet while distant orange fire glow and smoke rise from a burning harbor through the open doorway, torchlight the only interior light, 16:9. [+ global style suffix]
- **Camera/Atmosphere:** Very slow push-in on the hands, then cut to the harbor fire; elegiac; near-silence with faint crackle.

---

# ACT 4 — THE LAST PHARAOH (3:42–4:19)

### SCENE 18 — 3:42–3:48 · 6 s · 1 clip
- **Narration:** "Only one power was left standing: Egypt."
- **Visual:** Dawn silhouette of the intact Medinet Habu temple against an orange sky.
- **Flow prompt:** Wide dawn shot of the colossal sandstone walls of an ancient Egyptian temple standing intact against a glowing orange sky with thin clouds and drifting morning mist, monumental and solitary, warm golden grade, 16:9. [+ global style suffix]
- **Camera/Atmosphere:** Static low angle; defiance; one sustained brass note.

### SCENE 19 — 3:48–4:05 · 17 s · 2–3 clips · **veo-3.1-quality**
- **Narration:** "Ramesses III set a trap. Instead of meeting the Sea Peoples at sea, he let them land — then blocked their escape with archers at the river mouth, and ambushed the fleet. He won. And he had it carved into stone — the whole campaign."
- **Visual:** Epic wide of the Nile river mouth — trapped ships between the banks, thousands of archers releasing volleys, hulls burning; resolve into stillness.
- **Flow prompt:** Epic wide cinematic shot of a Bronze Age naval battle at a Nile river mouth, dozens of enemy wooden ships trapped between stone banks as thousands of Egyptian archers release volleys of arrows across the water, burning hulls, chaos and smoke, hot dusty sunlight, 16:9. [+ global style suffix]
- **Camera/Atmosphere:** Sweeping crane move over the river, then slow push through the chaos; adrenaline; whistling arrows, war horns.

### SCENE 20 — 4:05–4:19 · 14 s · 2 clips
- **Narration:** "But Egypt won and never truly recovered. A few years later, its own tomb-builders went on strike over unpaid rations — the first recorded labor strike in history — while Egypt's empire shrank back to the Nile."
- **Visual:** Stone-workers of Deir el-Medina sitting down with folded arms; officials staring.
- **Flow prompt:** Ancient Egyptian stone workers sitting down on dusty ground with arms crossed in silent protest outside a tomb-workers' village, officials in white linen staring in disbelief, harsh midday desert light, sparse adobe walls, 16:9. [+ global style suffix]
- **Camera/Atmosphere:** Slow lateral track past the seated men; weary dignity; silence plus faint wind.

---

# OUTRO (4:19–5:06)

### SCENE 21 — 4:19–4:37 · 18 s · 2–3 clips
- **Narration:** "So what actually caused the collapse? Honest answer: no one theory covers it. Drought. Earthquakes. Famine. Migration. War. Systems that were so efficient, so specialized, they couldn't bend. Most scholars today call it a perfect storm — each disaster hitting before the last one could be absorbed."
- **Visual:** Slow night montage — smoldering ruins, the cracked tablet, empty fields, empty walls — each shot near-static.
- **Flow prompt:** Slow cinematic night montage: smoldering city ruins, a cracked clay tablet resting on ash, wind moving over withered empty fields, great stone walls without a single person, stars emerging above dark horizons, blue-grey grade with faint embers, meditative pacing, 16:9. [+ global style suffix]
- **Camera/Atmosphere:** Very slow drift; fading echo; three seconds of silence before soft piano enters.

### SCENE 22 — 4:37–4:54 · 17 s · 2–3 clips
- **Narration:** "And that's why this story still matters. Because the Bronze Age world was, in its own way, the closest thing to ours: densely connected, dependent on long supply chains, global in its reach. When one link failed, the network didn't cushion the blow. It spread it."
- **Visual:** Dawn aerial of a modern Mediterranean harbour — container cranes, cargo ships — with a subtle parchment map texture ghosting beneath.
- **Flow prompt:** Aerial dawn shot of a modern Mediterranean container harbor with cranes and cargo ships in soft light, slowly dissolving into faint golden parchment map lines overlaid across the frame, subtle and respectful, cool blue-grey dawn grade, 16:9.
- **Camera/Atmosphere:** Slow forward drift; reflective; warm sustained strings.

### SCENE 23 — 4:54–5:06 · 12 s · 2 clips · **veo-3.1-quality**
- **Narration:** "The Sea Peoples didn't end the ancient world. They were just the wave that broke it. The cracks were already there. Our job is to notice them before the storm finds us. Thanks for watching. Next time: Göbekli Tepe — a temple older than every civilization on Earth."
- **Visual:** The exact reverse of Scene 1's opening move — same camera path over the same city, now a cold, ruined, smoke-faded morning.
- **Flow prompt:** Slow aerial dolly over the same Late Bronze Age port city from the opening shot, now ruined and cold blue-grey, collapsed stone walls, ash drifting in morning wind, fading smoke, same aerial camera path for a visual callback, 16:9. [+ global style suffix]
- **Camera/Atmosphere:** Mirror of opening shot; resolution and chills; solo cello resolve; then full silence for the final second.

---

## Generation Order & Credit Budget

| Phase | Scenes | Model | Clips (single-take default) |
|---|---|---|---|
| 0 | Scene 6 FIRST (tablet master for image-to-image refs) | fast | 1 |
| 1 | Hero shots: 1, 11, 13, 17, 19, 23 | quality | 6 |
| 2 | Remaining scenes in narration order | fast | 16 |
| **Total** | 23 scenes | — | **~23 clips ≈ 23 videos (within the 70/day Flow cap; a 2nd take on any scene still fits)** |

**Edit-side padding rules (FFmpeg):** scenes shorter in clip-length than narration slot → hold last frame / slow to 0.95–0.9× / crossfade; scenes with cut points (2, 16, 17) & montage → trim to beats of narration.

**Continuity trick:** After Scene 6 generates, pick the best tablet frame → `flow-image-to-image` with that frame as the reference for scenes 2, 16, 17, 21, 23 tablet appearances.

**No videos generated yet — this file is the generation-ready execution plan.**
