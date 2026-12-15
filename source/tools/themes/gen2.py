# Builds the theme CSS and theme list. Run apply.py to put them into template.html and app.js.
# Check contrast: python3 source/tools/themes/pal.py
import sys,json,re
import os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pal import P
from patterns import PAT,MOTIF,THEME_MOTIF
def mix(a,b,t):
  a=a.lstrip('#');b=b.lstrip('#');return '#'+''.join('%02x'%round(int(a[i:i+2],16)*(1-t)+int(b[i:i+2],16)*t) for i in (0,2,4))
def ld(l,d): return f'light-dark({l},{d})' if l!=d else l
def block(k,v,pat):
    o=[f'--{n}:{ld(*v[n])}' for n in ['bg','ink','mute','line','panel','ox','ox2','gink','onox','onox2']]
    o.append(f"--gold:{v['gold'][0]}")
    o.append(f"--navon:light-dark({v['ox'][0]},{v['gold'][0]})")
    o.append(f"--g1:{v['ox2'][0]};--g2:{v['ox'][0]}")
    o.append(f"--band2:{ld(mix(v['ox'][0],v['ox2'][0],.35),mix(v['ox'][1],v['ox2'][1],.35))}")
    if pat: o.append(f'--pat:{PAT[pat][0]};--patsz:{PAT[pat][1]}')
    else: o.append('--pat:none;--patsz:auto')
    m=THEME_MOTIF.get(k)
    o.append(f'--motif:var(--m-{m})' if m else '--motif:none')
    if k=='rainbow':
        g='linear-gradient(100deg,light-dark(#2453ad,#16306a),light-dark(#5b33a8,#2c1a55) 50%,light-dark(#a02a6a,#4f1435))'
        o.append(f'--bandimg:{g};--topimg:{g}')
    else: o.append('--bandimg:linear-gradient(180deg,var(--ox),var(--band2));--topimg:none')
    return ';'.join(o)
css=[]
for k,(lab,grp,v,pat) in P.items():
    sel=f'[data-pv={k}]' if k=='burgundy' else f':root[data-pal={k}],[data-pv={k}]'
    if k=='burgundy':
        css.append(':root{color-scheme:light dark;'+block(k,v,pat)+';--late:light-dark(#b4401f,#ff8a6a);--serif:"Literata",Georgia,serif;'+';'.join(f'--m-{n}:{u}' for n,u in MOTIF.items())+'}')
    css.append(sel+'{'+block(k,v,pat)+'}')
# Calm on the working pages: the top bar, the builder band and the plan dashboard get the theme colour only,
# with a soft gradient: no patterns, no corner pictures, no snow.
css.append('html :is(.top,.hero,.th){background-color:var(--ox);background-image:linear-gradient(180deg,var(--ox),var(--band2));background-size:100% 100%;background-repeat:no-repeat}')
css.append('html .top{background-image:none}')
# The decoration lives only on the first page and the story page's "Will you stand with me?" box,
# and even there a veil of the theme colour softens the pattern.
css.append('html .ah,html .about .ask{background-color:var(--ox);background-image:linear-gradient(color-mix(in srgb,var(--ox) 45%,transparent),color-mix(in srgb,var(--ox) 45%,transparent)),var(--pat),var(--bandimg);background-size:100% 100%,var(--patsz),100% 100%;background-repeat:no-repeat,repeat,no-repeat}')
css.append(':root:not([data-pal=snow]) .ah{position:relative;isolation:isolate;overflow:hidden}')
css.append(':root:not([data-pal=snow]) .ah::after{content:"";position:absolute;right:-56px;top:-40px;width:min(320px,62vw);aspect-ratio:1;background:var(--motif) center/contain no-repeat;z-index:-1;pointer-events:none;opacity:.7}')
# gentle snow on the first page only
css.append(':root[data-pal=snow] .ah{position:relative;isolation:isolate;overflow:hidden;background-image:var(--bandimg);background-size:100% 100%}')
css.append(':root[data-pal=snow] .ah::before{content:"";position:absolute;left:0;right:0;top:-160px;bottom:0;background-image:var(--pat);background-size:160px 160px;z-index:-1;pointer-events:none;opacity:.55;animation:snowfall 22s linear infinite}')
css.append('@media(prefers-reduced-motion:reduce){:root[data-pal=snow] .ah::before{animation:none}}')
css.append('@keyframes snowfall{to{transform:translateY(160px)}}')
out='\n'.join(css)
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'theme.css'),'w').write(out)
pals=[[k,lab,grp] for k,(lab,grp,v,pat) in P.items()]
json.dump(pals,open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'pals.json'),'w'),ensure_ascii=False)
print(len(out),'bytes css;',len(pals),'themes')
