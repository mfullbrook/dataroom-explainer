"""Extra kinetic sound effects (ElevenLabs text-to-sound v2) for the presentation. Key is read from ../../.env, never printed."""
import json, pathlib, urllib.request, sys
ROOT = pathlib.Path(__file__).resolve().parents[1]
KEY = [l.split("=",1)[1].strip().strip('"\'') for l in open(ROOT.parent/".env") if l.startswith("ELEVENLABS_API_KEY=")][0]
FX = {
  "impact":  ("Deep clean cinematic sub bass impact hit with a short tail, modern motion graphics, no music", 1.6),
  "riser":   ("Short airy synth riser building up then stopping, modern motion graphics transition, clean", 2.0),
  "swish":   ("Very fast clean air swish, quick motion graphics movement, crisp, short", 0.5),
  "pop":     ("Soft bubbly user interface pop, short and light, clean", 0.5),
  "glitch":  ("Short digital glitch stutter, data corruption, crisp electronic", 0.8),
  "scan":    ("Futuristic scanner sweep, soft electronic shimmer moving left to right", 1.4),
  "chime":   ("Bright positive two note confirmation chime, clean modern interface", 1.0),
  "zoom":    ("Deep cinematic whoosh zooming through, fast build then release, clean, no impact", 1.2),
  "tick":    ("Tiny glassy tick, user interface micro interaction, very short", 0.5),
  "shimmer": ("Gentle sparkling shimmer, magical reveal, light, clean", 1.5),
}
names = sys.argv[1:] or list(FX)
for n in names:
    text, dur = FX[n]
    req = urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128",
        data=json.dumps({"text": text, "duration_seconds": dur, "prompt_influence": 0.6, "model_id": "eleven_text_to_sound_v2"}).encode(),
        headers={"xi-api-key": KEY, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=180) as r: (ROOT/f"audio/sfx/{n}.mp3").write_bytes(r.read()); print(n, "ok")
    except urllib.error.HTTPError as e:
        print(n, "HTTP", e.code, e.read().decode()[:300]); sys.exit(1)
