"""Rebuilds ../../bible-data.json from the Berean Standard Bible (public domain).

    curl -LO https://raw.githubusercontent.com/seven1m/open-bibles/master/eng-bsb.usfx.xml
    python3 source/tools/build_bible_data.py eng-bsb.usfx.xml

What it extracts for every verse of every chapter (the planner never ships the Bible text itself):
  VW  word count of each verse            -> reading time and balanced days
  HD  section headings [verse, level, title] -> preferred stopping places and the titles shown under readings
  PR  verses that start a paragraph/stanza -> second-best stopping places
  MS  verses that end mid-sentence         -> a day may never stop after these
  BOOKS [id, name, testament, category]
"""
import html, json, re, sys
from pathlib import Path

src = Path(sys.argv[1]).read_text(encoding="utf-8")
src = re.sub(r'<f caller.*?</f>', ' ', src, flags=re.S)        # footnotes
src = re.sub(r'<x caller.*?</x>', ' ', src, flags=re.S)        # cross references
src = re.sub(r'<p sfm="(?:r|mr|sr|qa|ms)"[^>]*>.*?</p>', ' ', src, flags=re.S)  # reference lines, stanza letters, psalm book titles

TOKEN = re.compile(r'<c id="(\d+)" />|<s (?:level="\d" )?style="s(\d)">(.*?)</s>|<p sfm="(\w+)"[^>]*>|<q [^>]*>|(<b style="b" />)'
                   r'|<v id="(\d+)[^"]*"[^>]*/>|<d[^>]*>.*?</d>|<[^>]+>|([^<]+)', re.S)
raw = []
for bm in re.finditer(r'<book id="(\w+)">(.*?)</book>', src, flags=re.S):
    chapters, cur, v, head, para = [], None, None, None, False
    for t in TOKEN.finditer(bm.group(2)):
        if t.group(1):                                   # new chapter
            cur = {'words': [], 'heads': [], 'paras': [], 'tail': []}; chapters.append(cur); v = None; para = False; head = None
        elif t.group(2):                                 # section heading (s1 / s2)
            head = (int(t.group(2)), html.unescape(t.group(3)).strip())
        elif t.group(4):                                 # paragraph start
            if t.group(4) not in ('r', 'mt', 'mt1', 'mt2', 'ms', 'd', 'cl'): para = True
        elif t.group(5):                                 # blank line between stanzas
            para = True
        elif t.group(6):                                 # verse marker
            if cur is None: continue
            vn = int(t.group(6))
            while len(cur['words']) < vn: cur['words'].append(0); cur['tail'].append('')
            v = vn
            if head: cur['heads'].append([v, head[0], head[1]]); head = None
            if para and v > 1: cur['paras'].append(v)
            para = False
        elif t.group(7):                                 # verse text
            if cur is not None and v:
                txt = html.unescape(t.group(7))
                cur['words'][v-1] += len(re.findall(r"[A-Za-z0-9’']+", txt))
                if txt.strip(): cur['tail'][v-1] = (cur['tail'][v-1] + txt.strip())[-6:]
            if t.group(7).strip(): para = False if v else para
    raw.append({'id': bm.group(1), 'chapters': chapters})

NAMES = ("Genesis|Exodus|Leviticus|Numbers|Deuteronomy|Joshua|Judges|Ruth|1 Samuel|2 Samuel|1 Kings|2 Kings|1 Chronicles|2 Chronicles|"
         "Ezra|Nehemiah|Esther|Job|Psalms|Proverbs|Ecclesiastes|Song of Songs|Isaiah|Jeremiah|Lamentations|Ezekiel|Daniel|Hosea|Joel|"
         "Amos|Obadiah|Jonah|Micah|Nahum|Habakkuk|Zephaniah|Haggai|Zechariah|Malachi|Matthew|Mark|Luke|John|Acts|Romans|1 Corinthians|"
         "2 Corinthians|Galatians|Ephesians|Philippians|Colossians|1 Thessalonians|2 Thessalonians|1 Timothy|2 Timothy|Titus|Philemon|"
         "Hebrews|James|1 Peter|2 Peter|1 John|2 John|3 John|Jude|Revelation").split('|')
CATS = (['Law']*5 + ['History']*12 + ['Wisdom & Poetry']*5 + ['Major Prophets']*5 + ['Minor Prophets']*12 + ['Gospels']*4 + ['Acts']
        + ["Paul's Letters"]*13 + ['General Letters']*8 + ['Revelation'])
assert len(raw) == 66

raw[37]['chapters'][11]['words'][0] = 14   # Zechariah 12:1 sits in a title block in the source; count it as normal text
HEB = "Aleph Beth Gimel Daleth He Waw Zayin Heth Teth Yodh Kaph Lamedh Mem Nun Samekh Ayin Pe Tsadhe Qoph Resh Shin Taw".split()
raw[18]['chapters'][118]['heads'] = [[1 + 8*i, 2, HEB[i]] for i in range(22)]   # Psalm 119 stanzas

def ends_sentence(t):
    t = t.rstrip('”’)] ')
    return bool(t) and (t[-1] in '.?!' or t.endswith('elah'))

out = {'BOOKS': [], 'VW': [], 'HD': [], 'PR': [], 'MS': []}
for i, b in enumerate(raw):
    out['BOOKS'].append([b['id'], NAMES[i], 'OT' if i < 39 else 'NT', CATS[i]])
    out['VW'].append([c['words'] for c in b['chapters']])
    out['HD'].append([c['heads'] for c in b['chapters']])
    out['PR'].append([c['paras'] for c in b['chapters']])
    out['MS'].append([[j+1 for j, t in enumerate(c['tail']) if t and not ends_sentence(t)] for c in b['chapters']])

dest = Path(__file__).resolve().parents[2] / 'bible-data.json'
dest.write_text(json.dumps(out, separators=(',', ':'), ensure_ascii=False))
print('wrote', dest, sum(len(c) for b in out['VW'] for c in b), 'verses')
