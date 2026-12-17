"""Builds ../index.html from the three source files.

    python3 source/build.py

template.html holds the page (HTML + CSS); engine.js is the plan engine
(splitting readings, scheduling, labels); app.js is the app (screens,
accounts, saving). The engine and app are inlined into one script block.
"""
from pathlib import Path
here = Path(__file__).resolve().parent
engine = (here / "engine.js").read_text().split("if(typeof module")[0]
app = (here / "art.js").read_text() + "\n" + (here / "builds.js").read_text() + "\n" + (here / "bookinfo.js").read_text() + "\n" + (here / "admin.js").read_text() + "\n" + (here / "app.js").read_text()
i18n = (here / "i18n.js").read_text()
import json as _j
_d = _j.loads((here / "i18n-de.json").read_text()) if (here / "i18n-de.json").exists() else {"dict":{},"rx":[]}
i18n = i18n.replace("/*DICT*/{}", _j.dumps(_d["dict"], ensure_ascii=False)).replace("/*RX*/[]", "[" + ",".join("[/%s/,%s]" % (r[0].replace("/", "\\/"), _j.dumps(r[1], ensure_ascii=False) if not r[1].startswith("(") else r[1]) for r in _d["rx"]) + "]")
page = (here / "template.html").read_text().replace("/*ENGINE*/", engine).replace("/*APP*/", i18n + "\n" + app)
(here.parent / "index.html").write_text(page)
print("wrote index.html,", len(page), "bytes")
