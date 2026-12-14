# Builds source/i18n-de.json (German text) from the files in this folder.
#   ui1.txt, ui2.txt, extra.txt, books.txt : "English => Deutsch", one per line
#   titles.py : German titles of the children's stories
#   rx.py     : rules for sentences with numbers, dates or names
# Run: python3 source/tools/i18n/build_dict.py   then python3 source/build.py
import json, os, sys
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
from titles import TITLES
from rx import RX
D = {}
for f in ['ui1.txt', 'ui2.txt', 'extra.txt', 'books.txt']:
    for l in open(os.path.join(here, f), encoding='utf-8').read().split('\n'):
        if ' => ' in l:
            a, b = l.split(' => ', 1); D[a.strip()] = b.strip()
D.update(TITLES)
out = os.path.join(here, '..', '..', 'i18n-de.json')
json.dump({'dict': D, 'rx': RX}, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(len(D), 'entries,', len(RX), 'rules')
