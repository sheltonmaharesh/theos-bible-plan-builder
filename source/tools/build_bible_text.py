"""Builds bible/en/<book>.json (KJV) and bible/de/<book>.json (Luther 1912) for "Ask Theora".

Both translations are in the public domain. Each file is one book: a list of chapters, each a
list of verse texts (verse 1 first). Book numbers 0-65 follow the app's BOOKS order. The files
are only read by functions/api/ask.js on the server, to give the model the passage being asked
about; the page itself never downloads them.

    python3 -I source/tools/build_bible_text.py KJV.json deu-luther1912.osis.xml

Sources:
  KJV.json                https://raw.githubusercontent.com/scrollmapper/bible_databases/master/formats/json/KJV.json
  deu-luther1912.osis.xml https://raw.githubusercontent.com/seven1m/open-bibles/master/deu-luther1912.osis.xml
"""
import json
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

root = Path(__file__).resolve().parents[2] / "bible"
kjv_path, lut_path = sys.argv[1], sys.argv[2]


def clean(t):
    t = re.sub(r"[\[\]]", "", t)          # KJV italics markers
    return re.sub(r"\s+", " ", t).strip()


def write(lang, books):
    assert len(books) == 66, (lang, len(books))
    (root / lang).mkdir(parents=True, exist_ok=True)
    for i, chapters in enumerate(books):
        (root / lang / f"{i}.json").write_text(json.dumps(chapters, ensure_ascii=False, separators=(",", ":")))


# KJV: {"books":[{"chapters":[{"verses":[{"verse":1,"text":...}]}]}]}
kjv = json.load(open(kjv_path, encoding="utf-8"))["books"][:66]
write("en", [[[clean(v["text"]) for v in sorted(c["verses"], key=lambda v: v["verse"])] for c in b["chapters"]] for b in kjv])

# Luther 1912: OSIS with <div type="book"><chapter><verse osisID="Gen.1.1">text<note/>...</verse>
ns = {"o": "http://www.bibletechnologies.net/2003/OSIS/namespace"}
tree = ET.parse(lut_path)
books = []
for div in tree.getroot().iter("{%s}div" % ns["o"]):
    if div.get("type") != "book":
        continue
    chapters = []
    for ch in div.findall("o:chapter", ns):
        verses = {}
        for v in ch.findall("o:verse", ns):
            n = int(v.get("osisID").split(".")[-1])
            parts = [v.text or ""]
            for child in v:
                if not child.tag.endswith("note"):
                    parts.append("".join(child.itertext()))
                parts.append(child.tail or "")
            verses[n] = clean("".join(parts))
        chapters.append([verses.get(k, "") for k in range(1, max(verses) + 1)])
    books.append(chapters)
books = books[:66]
# Put German chapter numbers on the English layout the app uses for two books:
# Joel 3,1-5 is Joel 2:28-32 and Joel 4 is Joel 3; Maleachi 3,19-24 is Malachi 4.
joel, mal = books[28], books[38]
books[28] = [joel[0], joel[1] + joel[2], joel[3]]
books[38] = [mal[0], mal[1], mal[2][:18], mal[2][18:]]
write("de", books)
print("wrote", root)
