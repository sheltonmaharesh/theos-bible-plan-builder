# Checks story-plan lists: every verse exists, each story starts and ends on a full sentence, and shows lengths.
# Run: python3 source/tools/stories/check.py source/tools/stories/*.txt   (the lists are copied into STORY_SRC in source/engine.js)
import json,re,sys
d=json.load(open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'..','..','..','bible-data.json')))
B=d['BOOKS'];VW=d['VW'];MS=d['MS'];PR=d['PR'];HD=d['HD']
ID={b[0]:i for i,b in enumerate(B)}
def nv(b,c):return len(VW[b][c-1])
def parse(ref):
    m=re.match(r'^(\w+) (\d+)(?::(\d+))?(?:-(\d+)(?::(\d+))?)?$',ref)
    bk,c1,v1,x,y=m.groups();b=ID[bk];c1=int(c1)
    if v1 is None:  # whole chapter(s)
        c2=int(x) if x else c1;return b,c1,1,c2,nv(b,c2)
    v1=int(v1)
    if y: c2,v2=int(x),int(y)
    else: c2,v2=c1,int(x)
    return b,c1,v1,c2,v2
def words(b,c1,v1,c2,v2):
    w=0
    for c in range(c1,c2+1):
        a=v1 if c==c1 else 1;z=v2 if c==c2 else nv(b,c);w+=sum(VW[b][c-1][a-1:z])
    return w
def ms(b,c,v): return v in set(MS[b][c-1])
for f in sys.argv[1:]:
    print('==',f);ws=[];bad=0
    for line in open(f):
        ref,title=line.strip().split('|');b,c1,v1,c2,v2=parse(ref)
        probs=[]
        if c2>len(VW[b]) or v2>nv(b,c2) or v1>nv(b,c1): probs.append('out of range')
        else:
            # start: previous verse must end a sentence
            if v1>1 and ms(b,c1,v1-1): probs.append(f'starts mid-sentence (after {c1}:{v1-1})')
            if v1==1 and c1>1 and ms(b,c1-1,nv(b,c1-1)): probs.append('starts mid-sentence (prev chapter end)')
            if ms(b,c2,v2): probs.append('ends mid-sentence')
        w=words(b,c1,v1,c2,v2);ws.append(w)
        if probs or w>1400: bad+=1;print(f'{ref:22} {w:5} {title}  <<',probs or 'long')
    ws.sort();print(len(ws),'readings; words min',ws[0],'median',ws[len(ws)//2],'max',ws[-1],'total',sum(ws),'| problems',bad)
