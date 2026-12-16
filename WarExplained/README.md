# WarExplained

One prompt: topic -> research with sources -> script -> voice (yours or a free generated one) -> Flow image prompts in batches of 20
(you paste them into the Flow agent) -> one zip, one "Save" click -> Remotion edit (illustrations with camera moves, hand captions,
big comic words, code-drawn maps, archive polaroids) -> sound -> QA -> YouTube package with two thumbnails (A/B test).

Start: write `/warexplained` (or "make a war history video about ...").
First run: `python scripts/setup.py` (add `--voice` for the free voice), then `python scripts/selftest.py`.

Files: `SKILL.md` workflow · `style/STYLE.md` measured look · `style/SCRIPT.md` script rules · `style/PROMPTS.md` Flow batches ·
`style/THUMBNAIL.md` thumbnail · `engine/` Remotion renderer · `flow/collect_zip.js` one-zip collector · `scripts/` tools · `example/` sample.

Tested: engine stills and a full 36 s example render with a generated voice (Linux); Flow agent batch of 20 images; browser collection of Flow
images and a public-domain Wikimedia photo; zip -> folder; packing a local final render (RENDER_FINAL.bat) and rendering from it (Linux). Not tested: Windows/Mac rendering speed, the agent naming images with S-codes.
