"""Build js/data.js: scene timing, global word times and caption groups, from the video project's measured timings."""
import json, pathlib, re
ROOT = pathlib.Path(__file__).resolve().parents[1]
V = ROOT.parent / "video"
T = json.load(open(V / "tools/timing.json"))
CW = json.load(open(V / "tools/caption_words.json"))  # script spelling, global times
TITLES = [
  ("Spreadsheets under control", "Business-critical spreadsheets are already a control problem"),
  ("A new kind of EUC", "AI tools turn a spreadsheet into an interactive HTML report"),
  ("Reports that matter", "Reports that become part of a business process need more control"),
  ("A governed room", "dataroom.ai keeps the same way of working inside a governed room"),
  ("Data, fetched as you", "Data is fetched under the user's identity and stored in the room"),
  ("Python in the room", "Python runs inside the room, next to the data"),
  ("A page with no data", "The page holds no data, and a data owner signs off who sees it"),
  ("Refresh, audit, feedback", "Scheduled refresh, the audit record, and a request for feedback"),
]
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
scenes = []
for s, (title, sub) in zip(T["scenes"], TITLES):
    st = s["start"]
    scenes.append({"n": s["scene"], "start": st, "dur": s["duration"], "title": title, "sub": sub,
                   "words": [[norm(w["text"]), round(st + w["start"], 3), round(st + w["end"], 3)] for w in s["words"]]})
# caption groups: break at sentence end, colon, comma after 3+ words, a pause >= 0.15 s, 6 words or 38 chars
groups, cur = [], []
for i, w in enumerate(CW):
    cur.append(w)
    nxt = CW[i + 1] if i + 1 < len(CW) else None
    txt = " ".join(x["text"] for x in cur)
    end = w["text"][-1] in ".?!:" or (w["text"].endswith(",") and len(cur) >= 3)
    pause = nxt is not None and nxt["start"] - w["end"] >= 0.15
    full = len(cur) >= 6 or (nxt is not None and len(txt) + 1 + len(nxt["text"]) > 38)
    if nxt is None or end or pause or full:
        groups.append([[x["text"], round(x["start"], 3), round(x["end"], 3)] for x in cur]); cur = []
data = {"total": T["total"], "scenes": scenes, "captions": groups}
(ROOT / "js/data.js").write_text("window.DR_DATA = " + json.dumps(data, separators=(",", ":")) + ";\n")
print(len(scenes), "scenes,", len(groups), "caption groups, total", T["total"])
