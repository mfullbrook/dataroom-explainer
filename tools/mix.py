"""Build audio/mix.mp3 from the sources in media/: the voiceover (one file per scene, at its measured offset),
the music bed (extended to the new running time by beat-aligned jump-backs), and the sound cues the animation
registers (tools/cues.json, dumped from window.DR_CUES by shoot.mjs). Each effect is placed so its loudest
sample lands one frame after its picture event."""
import json, pathlib, subprocess, array
ROOT = pathlib.Path(__file__).resolve().parents[1]
M = ROOT / "media"
T = json.load(open(ROOT / "tools/timing.json"))
TOTAL = T["total"]
CUES = json.load(open(ROOT / "tools/cues.json"))
F = 1 / 30
SFX_GAIN = 0.6          # all effects about 4.4 dB below the earlier mix
MUSIC_GAIN = 0.14
# The bed was composed for the 174.92 s cut. Each jump replays the D seconds before X (in bed time), crossfading
# over XF seconds, so later sections stay on the beat. D values are whole musical loops, found by spectral match.
BED_JUMPS = [(39.25, 1.612, 1.0), (115.75, 14.764, 1.5)]

def pcm(path):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", "22050", "-f", "s16le", "-"])
    a = array.array("h"); a.frombytes(raw); return a

def bed():
    out = ROOT / "media/music/.bed-extended.wav"
    src = M / "music/bed.mp3"
    segs, start = [], 0.0
    for X, D, XF in BED_JUMPS:
        segs.append((start, X + XF / 2)); start = X - D - XF / 2
    segs.append((start, None))
    fc, prev = [], None
    for i, (a, b) in enumerate(segs):
        fc.append(f"[0:a]atrim=start={a:.4f}" + (f":end={b:.4f}" if b else "") + f",asetpts=PTS-STARTPTS[s{i}]")
    prev = "s0"
    for i, (_, _, XF) in enumerate(BED_JUMPS):
        nxt = f"x{i}"
        fc.append(f"[{prev}][s{i + 1}]acrossfade=d={XF}:c1=qsin:c2=qsin[{nxt}]"); prev = nxt
    subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-filter_complex", ";".join(fc), "-map", f"[{prev}]", str(out)])
    return out

info = {}
def sfx(name):
    if name in info: return info[name]
    p = M / f"sfx/{name}.mp3"
    a = pcm(p)
    peak_i = max(range(len(a)), key=lambda i: abs(a[i]))
    gain = (10 ** (-3 / 20)) / max(abs(a[peak_i]) / 32768, 1e-4)      # peak-normalise to -3 dBFS
    info[name] = (p, peak_i / 22050, gain)
    return info[name]

inputs, chains = [], []
def add(path, start, vol, extra=""):
    k = len(inputs) // 2; inputs.extend(["-i", str(path)])
    ms = max(0, int(round(start * 1000)))
    chains.append(f"[{k}:a]aformat=sample_rates=44100:channel_layouts=stereo,{extra}volume={vol:.4f},adelay={ms}|{ms}[a{k}]")

for s in T["scenes"]:
    add(ROOT / s["vo_file"], s["start"] + s["vo_offset"], 1.0)
add(bed(), 0, MUSIC_GAIN, f"afade=t=in:d=0.4,afade=t=out:st={TOTAL - 2.5:.2f}:d=2.5,")
placed, last = [], {}
for c in sorted(CUES, key=lambda c: c["t"]):
    if c["t"] - last.get(c["name"], -9) < 0.08: continue   # one hit per name per instant
    last[c["name"]] = c["t"]
    p, pk, g = sfx(c["name"])
    start = c["t"] + F - pk
    add(p, start, c["vol"] * g * SFX_GAIN)
    placed.append((round(c["t"], 2), c["name"], round(start, 3)))

n = len(chains)
fc = ";".join(chains) + ";" + "".join(f"[a{k}]" for k in range(n)) + f"amix=inputs={n}:normalize=0:dropout_transition=0,atrim=0:{TOTAL},apad=whole_dur={TOTAL},alimiter=limit=0.89:level=false,loudnorm=I=-15:TP=-1.5:LRA=11[out]"
out = ROOT / "audio/mix.mp3"
subprocess.check_call(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", fc, "-map", "[out]", "-ar", "44100", "-ac", "2", "-b:a", "192k", str(out)])
json.dump(placed, open(ROOT / "tools/placed.json", "w"))
dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(out)]))
print(f"{n} tracks ({len(placed)} effects), {dur:.2f}s -> {out.relative_to(ROOT)}")
