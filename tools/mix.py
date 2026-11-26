"""Build audio/mix.mp3: the original voiceover (one file per scene, at its measured offset), the music bed,
and the sound cues the animation registers (tools/cues.json, dumped from window.DR_CUES).
Each effect is placed so its loudest sample lands one frame after its picture event."""
import json, pathlib, subprocess, array, sys
ROOT = pathlib.Path(__file__).resolve().parents[1]
V = ROOT.parent / "video"
T = json.load(open(V / "tools/timing.json"))
TOTAL = T["total"]
CUES = json.load(open(ROOT / "tools/cues.json"))
NEW = ROOT / "audio/sfx"; OLD = V / "assets/sfx/norm"
F = 1 / 30

def pcm(path):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", "22050", "-f", "s16le", "-"])
    a = array.array("h"); a.frombytes(raw); return a

info = {}
def sfx(name):
    if name in info: return info[name]
    p = NEW / f"{name}.mp3"
    if not p.exists(): p = OLD / f"{name}.mp3"
    a = pcm(p)
    peak_i = max(range(len(a)), key=lambda i: abs(a[i]))
    peak = abs(a[peak_i]) / 32768
    gain = (10 ** (-3 / 20)) / max(peak, 1e-4)          # peak-normalise to -3 dBFS
    info[name] = (p, peak_i / 22050, gain)
    return info[name]

inputs, chains = [], []
def add(path, start, vol, extra=""):
    k = len(inputs) // 2; inputs.extend(["-i", str(path)])
    ms = max(0, int(round(start * 1000)))
    chains.append(f"[{k}:a]aformat=sample_rates=44100:channel_layouts=stereo,{extra}volume={vol:.4f},adelay={ms}|{ms}[a{k}]")

for s in T["scenes"]:
    add(V / s["vo_file"], s["start"] + s["vo_offset"], 1.0)
add(V / "assets/music/bed.mp3", 0, 0.14, f"afade=t=in:d=0.4,afade=t=out:st={TOTAL - 2.5:.2f}:d=2.5,")
placed = []
last = {}
for c in sorted(CUES, key=lambda c: c["t"]):
    if c["t"] - last.get(c["name"], -9) < 0.08: continue   # one hit per name per instant
    last[c["name"]] = c["t"]
    p, pk, g = sfx(c["name"])
    start = c["t"] + F - pk
    add(p, start, c["vol"] * g)
    placed.append((round(c["t"], 2), c["name"], round(start, 3)))

n = len(chains)
fc = ";".join(chains) + ";" + "".join(f"[a{k}]" for k in range(n)) + f"amix=inputs={n}:normalize=0:dropout_transition=0,atrim=0:{TOTAL},apad=whole_dur={TOTAL},alimiter=limit=0.89:level=false,loudnorm=I=-15:TP=-1.5:LRA=11[out]"
out = ROOT / "audio/mix.mp3"
cmd = ["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", fc, "-map", "[out]", "-ar", "44100", "-ac", "2", "-b:a", "192k", str(out)]
subprocess.check_call(cmd)
json.dump(placed, open(ROOT / "tools/placed.json", "w"))
dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(out)]))
print(f"{n} tracks ({len(CUES)} effects), {dur:.2f}s -> {out.relative_to(ROOT)}")
