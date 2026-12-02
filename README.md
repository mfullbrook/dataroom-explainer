# dataroom.ai explainer (interactive)

An HTML motion-graphics player: one paused GSAP timeline, seeked every frame from the audio clock.
Chapters, scrubbing (bar, keys, mouse wheel over the picture), captions and a live transcript.

- `index.html` page, player chrome and styles · `js/core.js` timing, helpers, camera rig, background
- `js/s1-3.js` scenes 1–3 · `js/room.js` the shared 3D room · `js/s4-8.js` scenes 4–8 · `js/player.js` controls
- `js/logos.js` the analytics library marks shown in scene 6
- `script.md` the video script: voiceover and what is on screen, scene by scene
- `js/data.js` scene timing, word times and caption groups, built by `tools/gen_data.py` from `tools/timing.json`
- `media/` sources: voiceover per scene (`vo/`, with word timings in `vo/words/`), the music bed, sound effects
- `audio/mix.mp3` the one file the page plays

## Voiceover (ElevenLabs only)
Script text is in `tools/vo_text.json` (keep it in step with `script.md`) (pronunciation overrides, if ever needed, in `tools/vo_spoken.json`).
The key is read from `../.env` and never printed.
1. `python3 tools/vo.py tts 6` regenerates a scene (voice `TYKLc7ViOIGE13dSZYlK`, `eleven_v4`) with word timings
2. `python3 tools/vo.py timing` rebuilds the scene slots, then `python3 tools/gen_data.py`
3. Rebuild the audio (below). If a scene's length changes, add a music jump in `BED_JUMPS` in `tools/mix.py`
   so the bed still covers the running time (lengths there are whole musical loops).

## Audio
After changing timing or any `DR.cue(...)`:
1. `node tools/shoot.mjs <outdir> 1` then copy `<outdir>/cues.json` to `tools/cues.json`
2. `python3 tools/mix.py` (voiceover at its offsets, the extended music bed, effects at `SFX_GAIN`, loudness −15 LUFS)

QA stills: `node tools/shoot.mjs <outdir> 12.5,40,95` (renders exact times in still mode).
Serve locally with seeking support: `node tools/serve.mjs <host> 3005`.
Artifact copy: `python3 tools/build_artifact.py` writes `dist/index.html` (no document skeleton).

## Deploy
Static site, no build step. Vercel serves `index.html`, `js/` and `audio/mix.mp3`; `.vercelignore` keeps `tools/`,
`media/`, `script.md` and other sources off the site. `vercel --prod` from this folder.
