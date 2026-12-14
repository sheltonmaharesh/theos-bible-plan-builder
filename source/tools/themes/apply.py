# Regenerates the themes and writes them into source/template.html and source/app.js.
# Run from anywhere: python3 source/tools/themes/apply.py   then python3 source/build.py
import os,re,json,subprocess,sys
here=os.path.dirname(os.path.abspath(__file__)); src=os.path.dirname(os.path.dirname(here))
subprocess.run([sys.executable,os.path.join(here,'gen2.py')],check=True)
css=open(os.path.join(here,'theme.css')).read(); pals=json.load(open(os.path.join(here,'pals.json')))
p=os.path.join(src,'template.html'); L=open(p).read().split('\n')
i=[n for n,l in enumerate(L) if l.startswith(':root{color-scheme:light dark;')][0]
j=[n for n,l in enumerate(L) if l.startswith('@keyframes snowfall')][0]
L[i:j+1]=[css]; open(p,'w').write('\n'.join(L))
p=os.path.join(src,'app.js'); a=open(p).read()
a=re.sub(r'const PALS=\[.*?\]\];','const PALS='+json.dumps(pals,ensure_ascii=False).replace('\\','\\\\')+';',a,count=1,flags=re.S)
open(p,'w').write(a)
for f in ('theme.css','pals.json'): os.remove(os.path.join(here,f))
print('themes applied:',len(pals))
