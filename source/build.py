"""Builds ../index.html from the three source files.

    python3 source/build.py

template.html holds the page (HTML + CSS); engine.js is the plan engine
(splitting readings, scheduling, labels); app.js is the app (screens,
accounts, saving). The engine and app are inlined into one script block.
"""
from pathlib import Path
here = Path(__file__).resolve().parent
engine = (here / "engine.js").read_text().split("if(typeof module")[0]
app = (here / "app.js").read_text()
page = (here / "template.html").read_text().replace("/*ENGINE*/", engine).replace("/*APP*/", app)
(here.parent / "index.html").write_text(page)
print("wrote index.html,", len(page), "bytes")
