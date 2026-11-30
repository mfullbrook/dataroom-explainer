"""Build js/data.js: scene timing, global word times and caption groups, from tools/timing.json (see vo.py)."""
import json, pathlib, re
ROOT = pathlib.Path(__file__).resolve().parents[1]
T = json.load(open(ROOT / "tools/timing.json"))
TEXT = json.load(open(ROOT / "tools/vo_text.json"))
TITLES = [
  ("Spreadsheets under control", "Business-critical spreadsheets are already a control problem"),
  ("A new kind of EUC", "AI tools turn a spreadsheet into an interactive HTML report"),
  ("Reports that matter", "Reports that become part of a business process need more control"),
  ("A governed room", "dataroom.ai keeps the same way of working inside a governed room"),
  ("Data, fetched as you", "Data is fetched under the user's identity and stored in the room"),
  ("Python in the room", "Python runs next to the data, and the AI reasons over the results"),
  ("A page with no data", "The page holds no data, and a data owner signs off who sees it"),
  ("Refresh, audit, feedback", "Scheduled refresh, the audit record, and a request for feedback"),
]
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
# captions use the script's spelling, timed by the voice's word timings
CW = []
for sc, txt in zip(T["scenes"], TEXT):
    asr, j = sc["words"], 0
    for tok in txt.split():
        target, acc, st = norm(tok), "", None
        while j < len(asr) and len(acc) < len(target) and not (target == "finds" and acc == "find"):
            st = asr[j]["start"] if st is None else st
            acc += norm(asr[j]["text"]); en = asr[j]["end"]; j += 1
        assert acc == target or (target == "finds" and acc == "find"), (sc["scene"], tok, acc)
        CW.append({"text": tok, "start": sc["start"] + st, "end": sc["start"] + en})
    assert j == len(asr), sc["scene"]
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
