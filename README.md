# dataroom.ai explainer (interactive)

An HTML motion-graphics player: one paused GSAP timeline, seeked every frame from the audio clock.
Chapters, scrubbing (bar, keys, mouse wheel over the picture), captions and a live transcript.

- `index.html` page, player chrome and styles · `js/core.js` timing, helpers, camera rig, background
- `js/s1-3.js` scenes 1–3 · `js/room.js` the shared 3D room · `js/s4-8.js` scenes 4–8 · `js/player.js` controls
- `js/data.js` scene timing, word times and caption groups (from `../video/tools`), built by `tools/gen_data.py`

Rebuild audio after changing any `DR.cue(...)`:
1. `node tools/shoot.mjs <outdir> 1` then copy `<outdir>/cues.json` to `tools/cues.json`
2. `python3 tools/mix.py` (voiceover and music from `../video/assets`, effects from `audio/sfx` and `../video/assets/sfx/norm`)

QA stills: `node tools/shoot.mjs <outdir> 12.5,40,95` (renders exact times in still mode).
Serve locally with seeking support: `node tools/serve.mjs <host> 3005`.
Artifact copy: `python3 tools/build_artifact.py` writes `dist/index.html` (no document skeleton).

## Deploy
Static site, no build step. Vercel serves `index.html`, `js/` and `audio/mix.mp3`; `.vercelignore` keeps `tools/` and source audio off the site.
`vercel --prod` from this folder. The audio tools read the voiceover and music from the sibling `../video` project, which is not in this repo.
