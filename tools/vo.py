"""Voiceover pipeline (ElevenLabs only). Key is read from ../../.env and never printed.
  vo.py tts 6      generate media/vo/s6.mp3 (voice TYKLc7ViOIGE13dSZYlK, eleven_v4), stitched to its neighbours,
                   with word timings from the generation's own alignment -> media/vo/words/s6.json
  vo.py timing     scene slots (pre-roll + voice + post-roll) -> tools/timing.json
Spoken-text overrides (pronunciation only) go in tools/vo_spoken.json, keyed by scene number."""
import json, sys, pathlib, subprocess, urllib.request, base64
ROOT = pathlib.Path(__file__).resolve().parents[1]
VO = ROOT / "media/vo"
VOICE, MODEL = "TYKLc7ViOIGE13dSZYlK", "eleven_v4"
PRE  = [1.2, 0.8, 0.8, 1.6, 0.8, 0.8, 0.8, 1.0]   # motion before the voice starts
POST = [1.6, 4.012, 2.4, 2.4, 2.4, 3.604, 2.4, 3.4]   # after the voice ends; s2 and s6 grew by whole music loops (see mix.py BED_JUMPS)

def key():
    for line in open(ROOT.parent / ".env"):
        if line.startswith("ELEVENLABS_API_KEY="): return line.split("=", 1)[1].strip().strip("\"'")
    sys.exit("ELEVENLABS_API_KEY missing from .env")

def texts():
    t = dict(enumerate(json.load(open(ROOT / "tools/vo_text.json")), 1))
    ov = ROOT / "tools/vo_spoken.json"
    if ov.exists(): t.update({int(k): v for k, v in json.load(open(ov)).items()})
    return t

def call(req):
    try:
        with urllib.request.urlopen(req, timeout=300) as r: return r.read(), r.headers.get("request-id")
    except urllib.error.HTTPError as e:
        sys.exit(f"ElevenLabs HTTP {e.code}: {e.read().decode()[:400]}")

def tts(n):
    sp = texts()
    body = {"text": sp[n], "model_id": MODEL, "language_code": "en", "voice_settings": {"stability": 0.6, "similarity_boost": 0.75}}
    if n > 1: body["previous_text"] = sp[n - 1]
    if n < 8: body["next_text"] = sp[n + 1]
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128",
        data=json.dumps(body).encode(), headers={"xi-api-key": key(), "Content-Type": "application/json"})
    raw, rid = call(req)
    d = json.loads(raw)
    (VO / f"s{n}.mp3").write_bytes(base64.b64decode(d["audio_base64"]))
    a = d["alignment"]; words, cur = [], None
    for ch, st, en in zip(a["characters"], a["character_start_times_seconds"], a["character_end_times_seconds"]):
        if ch.isspace():
            if cur: words.append(cur); cur = None
            continue
        if cur is None: cur = {"text": "", "start": st, "end": en}
        cur["text"] += ch; cur["end"] = en
    if cur: words.append(cur)
    words = [{"id": f"w{i}", "text": w["text"], "start": round(w["start"], 3), "end": round(w["end"], 3)} for i, w in enumerate(words)]
    json.dump(words, open(VO / f"words/s{n}.json", "w"), indent=1)
    print(f"s{n}: tts ok, {len(words)} words, request {rid}")

def timing():
    out, t = [], 0.0
    for i in range(8):
        f = VO / f"s{i+1}.mp3"
        dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(f)]))
        words = json.load(open(VO / f"words/s{i+1}.json"))
        slot = round(PRE[i] + dur + POST[i], 2)
        out.append({"scene": i + 1, "start": round(t, 2), "duration": slot, "vo_offset": PRE[i], "vo_file": f"media/vo/s{i+1}.mp3",
                    "vo_duration": dur, "words": [{"text": w["text"], "start": round(PRE[i] + w["start"], 3), "end": round(PRE[i] + w["end"], 3)} for w in words]})
        t += slot
    json.dump({"total": round(t, 2), "scenes": out}, open(ROOT / "tools/timing.json", "w"), indent=1)
    for s in out: print(f"S{s['scene']}: {s['start']:7.2f} -> {s['start'] + s['duration']:7.2f}  ({s['duration']:5.2f}s)  voice {s['vo_duration']:5.2f}s")
    print("total", round(t, 2))

if __name__ == "__main__":
    cmd, *args = sys.argv[1:] or ["timing"]
    if cmd == "timing": timing()
    else:
        for a in args: {"tts": tts}[cmd](int(a))
