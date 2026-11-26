"""dist/index.html: the same page without its own document skeleton (the artifact host adds one)."""
import pathlib, re
ROOT = pathlib.Path(__file__).resolve().parents[1]
s = (ROOT / "index.html").read_text()
head = s.split("<!--head-start-->")[1].split("<!--head-end-->")[0]
head = re.sub(r'\s*<meta (charset|name="viewport")[^>]*>', "", head)
body = s.split("<!--body-start-->")[1].split("<!--body-end-->")[0]
(ROOT / "dist").mkdir(exist_ok=True)
(ROOT / "dist/index.html").write_text(head.strip() + "\n" + body.strip() + "\n")
print("dist/index.html", len(head) + len(body), "bytes")
