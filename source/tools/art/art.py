# Original flat illustrations for the plan cards. Run: python3 art.py  -> ../../art.js
# Each scene is a 320x240 SVG with its own small palette.
import json, math, os
W,H=320,240
def svg(body,bg): return f'<svg viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><rect width="{W}" height="{H}" fill="{bg}"/>{body}</svg>'
def stars(pts,c,r=1.6): return ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/>' for x,y in pts)
def birds(pts,c): return ''.join(f'<path d="M{x-6} {y}q3-4 6 0q3-4 6 0" fill="none" stroke="{c}" stroke-width="1.6" stroke-linecap="round"/>' for x,y in pts)
A={}

# 1. Bible in a year: a winding path over the hills towards the sunrise
A['year']=svg(f'''
<circle cx="214" cy="96" r="40" fill="#E9894A"/>
<circle cx="214" cy="96" r="58" fill="#E9894A" opacity=".18"/>
<path d="M0 130Q60 96 120 122T240 112T320 118V240H0Z" fill="#D7A97F"/>
<path d="M0 158Q80 126 170 150T320 140V240H0Z" fill="#A9705B"/>
<path d="M0 190Q90 160 190 184T320 176V240H0Z" fill="#3F5E5A"/>
<path d="M150 240C170 214 128 204 160 190S214 170 196 152S206 132 214 128" fill="none" stroke="#F4E6CF" stroke-width="10" stroke-linecap="round"/>
<path d="M150 240C170 214 128 204 160 190S214 170 196 152S206 132 214 128" fill="none" stroke="#3F5E5A" stroke-width="2" stroke-dasharray="2 9" stroke-linecap="round" opacity=".5"/>
{birds([(92,70),(110,58),(124,74)],"#6B4A3E")}''','#F3DDB8')

# 2. Chronological: a timeline across the land: tent, temple, cross, city
A['chrono']=svg('''
<path d="M0 150Q80 120 160 140T320 132V240H0Z" fill="#9FB8B0"/>
<path d="M0 182Q100 160 200 178T320 172V240H0Z" fill="#5E7F79"/>
<path d="M18 200H302" stroke="#F3E9D6" stroke-width="3" stroke-dasharray="1 10" stroke-linecap="round"/>
<g fill="#2E3F5C">
<path d="M40 176l22-34 22 34Z"/><path d="M62 176l-6-14h12Z" fill="#F3E9D6"/>
<path d="M110 176v-26l26-14 26 14v26Z"/><rect x="118" y="156" width="4" height="20" fill="#F3E9D6"/><rect x="128" y="156" width="4" height="20" fill="#F3E9D6"/><rect x="138" y="156" width="4" height="20" fill="#F3E9D6"/><rect x="148" y="156" width="4" height="20" fill="#F3E9D6"/>
<rect x="196" y="128" width="6" height="48"/><rect x="186" y="140" width="26" height="6"/>
<rect x="240" y="146" width="16" height="30"/><rect x="258" y="134" width="16" height="42"/><rect x="276" y="150" width="14" height="26"/>
</g>
<g fill="#E3A653"><circle cx="62" cy="200" r="6"/><circle cx="136" cy="200" r="6"/><circle cx="199" cy="200" r="6"/><circle cx="265" cy="200" r="6"/></g>
<circle cx="70" cy="62" r="22" fill="#E3A653"/>''','#DCE7E3')

# 3. Daily mix: four streams woven into one
A['mix']=svg('''
<circle cx="160" cy="66" r="30" fill="#E8B04B"/>
<g fill="none" stroke-width="16" stroke-linecap="round">
<path d="M20 240C40 180 120 170 150 110" stroke="#3D7A78"/>
<path d="M110 240C110 190 150 160 156 110" stroke="#C46A5A"/>
<path d="M210 240C210 190 170 160 164 110" stroke="#D99A3E"/>
<path d="M300 240C280 180 200 170 170 110" stroke="#33475B"/>
</g>''','#F1E6D6')

# 4. M'Cheyne: four lights, four streams of reading
cand=''
for i,(h,x) in enumerate([(70,70),(96,130),(84,190),(60,250)]):
    top=200-h
    cand+=f'<circle cx="{x}" cy="{top-16}" r="26" fill="url(#mchG)"/><rect x="{x-12}" y="{top}" width="24" height="{h}" rx="3" fill="#F4E9D8"/><path d="M{x} {top-28}c7 9 8 15 0 20c-8-5-7-11 0-20Z" fill="#F2C14E"/><rect x="{x-1}" y="{top-8}" width="2" height="8" fill="#23304A"/>'
A['mcheyne']=svg(f'''<defs><radialGradient id="mchG"><stop offset="0" stop-color="#F2C14E" stop-opacity=".55"/><stop offset="1" stop-color="#F2C14E" stop-opacity="0"/></radialGradient></defs>{stars([(30,30),(300,44),(270,22),(52,80),(150,26)],"#F4E9D8",1.4)}{cand}<rect x="30" y="200" width="260" height="10" rx="5" fill="#8A6A4F"/>''','#23304A')

# 5. Gospels in 30 days: a fishing boat on the Sea of Galilee
A['gospels']=svg('''
<circle cx="236" cy="84" r="28" fill="#F0A35E"/>
<path d="M0 128Q70 104 140 122T320 112V150H0Z" fill="#7E9A6F"/>
<rect y="140" width="320" height="100" fill="#3C6E8F"/>
<g stroke="#9CC3D5" stroke-width="2" stroke-linecap="round"><path d="M30 170h40M210 160h50M60 214h60M230 204h50M150 226h30"/></g>
<path d="M104 176h110l-16 22h-78Z" fill="#7A4B33"/>
<path d="M158 176V96" stroke="#5A3726" stroke-width="4"/>
<path d="M162 100l40 70h-40Z" fill="#F6E6CC"/><path d="M154 110l-30 62h30Z" fill="#EBD3AE"/>
<path d="M222 190q10 18 30 22" fill="none" stroke="#F6E6CC" stroke-width="1.6" stroke-dasharray="3 4"/>
<g fill="#F0A35E"><path d="M252 214c6-6 14-6 18 0c-4 6-12 6-18 0Zm18 0l6-5v10Z"/></g>''','#F6D9AC')

# 6. New Testament in 90 days: a journey by sea between the islands
A['nt']=svg('''
<g fill="#E9D3A8"><path d="M18 70c20-20 60-18 70 6s-30 34-52 26-30-16-18-32Z"/><path d="M220 40c30-10 70 4 72 30s-40 30-62 18-30-38-10-48Z"/><path d="M150 170c24-12 64-6 66 18s-34 30-56 22-30-28-10-40Z"/><path d="M30 190c14-8 40-2 40 12s-26 18-38 10-14-16-2-22Z"/></g>
<path d="M60 82C110 100 130 140 168 178M168 178C210 150 220 110 250 74" fill="none" stroke="#B5523B" stroke-width="2.4" stroke-dasharray="5 6" stroke-linecap="round"/>
<g><path d="M104 126h34l-6 9h-22Z" fill="#7A4B33"/><path d="M121 126V102l14 22Z" fill="#FBF3E4"/><path d="M119 126V106l-10 18Z" fill="#F1E2C6"/></g>
<g transform="translate(276 196)"><path d="M0-18L5-5 18 0 5 5 0 18-5 5-18 0-5-5Z" fill="#2E4A5F"/><circle r="3" fill="#BFD8D2"/></g>
<g fill="#B5523B"><circle cx="60" cy="82" r="5"/><circle cx="168" cy="178" r="5"/><circle cx="250" cy="74" r="5"/></g>''','#BFD8D2')

# 7. Psalms & Proverbs: a harp under the night sky, with an olive branch
A['psprov']=svg(f'''
{stars([(40,40),(80,24),(122,52),(260,28),(290,70),(210,46),(30,110),(300,130)],"#F4E3B5",1.5)}
<circle cx="250" cy="70" r="26" fill="#F2D48A"/><circle cx="262" cy="62" r="24" fill="#2B3A55"/>
<path d="M110 200C96 150 110 92 150 70C176 56 200 66 200 86C200 110 176 112 178 140L178 200Z" fill="none" stroke="#E8B04B" stroke-width="8" stroke-linejoin="round"/>
<path d="M104 204h84" stroke="#E8B04B" stroke-width="8" stroke-linecap="round"/>
<g stroke="#F4E3B5" stroke-width="1.6"><path d="M124 200V96M138 200V80M152 200V74M166 200V104"/></g>
<path d="M214 214C240 196 262 178 292 170" fill="none" stroke="#7FA06A" stroke-width="3" stroke-linecap="round"/>
<g fill="#9DBB84"><ellipse cx="232" cy="196" rx="10" ry="4" transform="rotate(-40 232 196)"/><ellipse cx="248" cy="196" rx="10" ry="4" transform="rotate(30 248 196)"/><ellipse cx="258" cy="180" rx="10" ry="4" transform="rotate(-40 258 180)"/><ellipse cx="276" cy="180" rx="10" ry="4" transform="rotate(30 276 180)"/></g>
<circle cx="244" cy="206" r="4" fill="#5C6E3C"/>''','#2B3A55')

# 8. Kids: Bible stories: the ark and the rainbow
rb=''.join(f'<path d="M40 170A120 120 0 0 1 280 170" fill="none" stroke="{c}" stroke-width="9" transform="translate(0 {i*9}) scale(1)" opacity=".95"/>' for i,c in enumerate(['#E86A5A','#F0A04B','#F3D35B','#7BBE6A','#5AA0D6']))
A['kids']=svg(f'''{rb}
<path d="M0 186q40-12 80 0t80 0 80 0 80 0V240H0Z" fill="#4A90B8"/>
<path d="M92 180h136l-18 30h-100Z" fill="#9A6236"/>
<rect x="128" y="150" width="64" height="30" fill="#C98A4E"/><path d="M120 152l40-22 40 22Z" fill="#7A4524"/>
<rect x="152" y="160" width="16" height="20" fill="#7A4524"/>
<path d="M0 212q40-12 80 0t80 0 80 0 80 0V240H0Z" fill="#3A7AA0"/>
<path d="M236 92c8-8 20-6 22 2l10-4-6 8c2 8-8 14-18 10-6 2-12 2-16-2 6 0 8-2 8-6Z" fill="#FFFFFF"/>''','#CDEAF5')

# 9. Kids: Jesus stories: the star over the stable
rays=''.join(f'<path d="M160 58L{160+70*math.cos(a):.0f} {58+70*math.sin(a):.0f}" stroke="#F7D774" stroke-width="1.4" opacity=".5"/>' for a in [i*math.pi/6 for i in range(12)])
A['kidjesus']=svg(f'''{stars([(30,30),(60,90),(280,40),(250,100),(100,30),(220,20),(300,120)],"#F4E9D8",1.4)}{rays}
<path d="M160 36l6 16 17 2-13 10 4 17-14-9-14 9 4-17-13-10 17-2Z" fill="#F7D774"/>
<path d="M0 196Q80 160 160 176T320 170V240H0Z" fill="#4E6B4F"/>
<path d="M112 186v-40l48-30 48 30v40Z" fill="#8B5E3C"/><path d="M104 150l56-38 56 38" fill="none" stroke="#5E3B22" stroke-width="8" stroke-linejoin="round"/>
<rect x="138" y="150" width="44" height="36" fill="#F2C76B"/><path d="M146 186l6-14h16l6 14Z" fill="#B57E3E"/>''','#2F3B6B')

# 10. Preteens: The big story: from the garden to the city
A['preteen']=svg('''
<path d="M0 160Q80 130 160 150T320 140V240H0Z" fill="#B9C98F"/>
<path d="M0 196Q100 170 200 190T320 186V240H0Z" fill="#7E9E62"/>
<path d="M60 200C110 196 120 170 160 168S230 150 262 142" fill="none" stroke="#F7EBD3" stroke-width="7" stroke-linecap="round"/>
<rect x="52" y="150" width="8" height="40" fill="#7A5236"/><circle cx="56" cy="136" r="26" fill="#4F7F4A"/><circle cx="44" cy="146" r="14" fill="#5E9258"/>
<g fill="#E3A94B"><circle cx="48" cy="130" r="3.5"/><circle cx="66" cy="140" r="3.5"/><circle cx="58" cy="122" r="3.5"/></g>
<g fill="#D9A441"><rect x="244" y="104" width="16" height="40"/><rect x="262" y="88" width="18" height="56"/><rect x="282" y="108" width="16" height="36"/><path d="M262 88l9-12 9 12Z"/></g>
<g fill="#FBEBC4"><rect x="250" y="114" width="4" height="6"/><rect x="269" y="100" width="4" height="6"/><rect x="288" y="118" width="4" height="6"/></g>
<circle cx="270" cy="96" r="50" fill="#F2C76B" opacity=".18"/>''','#F4E3C3')

# 11. Preteens: Luke & Acts: the road, the dove and the open gate
A['preluke']=svg(f'''
<path d="M0 170Q100 150 200 166T320 160V240H0Z" fill="#D7B48A"/>
<path d="M120 240L152 150h16l32 90Z" fill="#EAD2B0"/>
<rect x="116" y="96" width="88" height="62" fill="#8E5A4A"/><path d="M144 158v-30a16 16 0 0 1 32 0v30Z" fill="#F7E1D0"/>
<g fill="#8E5A4A"><rect x="116" y="88" width="12" height="10"/><rect x="138" y="88" width="12" height="10"/><rect x="170" y="88" width="12" height="10"/><rect x="192" y="88" width="12" height="10"/></g>
<path d="M60 70c10-10 26-8 28 2l14-5-8 10c2 10-10 18-24 13-8 3-16 3-20-3 8 0 10-3 10-8Z" fill="#FFFFFF"/>
<circle cx="262" cy="64" r="22" fill="#E07A4F"/>{birds([(240,112),(258,100)],"#8E5A4A")}''','#F7E1D0')

# 12. Preteens: Proverbs for growing up: a young tree with deep roots
A['preprov']=svg('''
<circle cx="262" cy="56" r="24" fill="#F0B84C"/>
<rect y="150" width="320" height="90" fill="#8B6A4E"/><rect y="146" width="320" height="10" fill="#6E9B5A"/>
<g fill="none" stroke="#D9BE9A" stroke-width="4" stroke-linecap="round"><path d="M160 150C160 180 130 190 110 222"/><path d="M160 150C162 186 190 196 214 224"/><path d="M160 156C150 176 120 172 90 186"/><path d="M160 156C172 176 204 172 232 184"/><path d="M160 160V230"/></g>
<rect x="154" y="96" width="12" height="56" fill="#7A5236"/>
<circle cx="160" cy="80" r="40" fill="#5E8C55"/><circle cx="132" cy="94" r="22" fill="#6FA064"/><circle cx="190" cy="94" r="22" fill="#6FA064"/>
<g fill="#F0B84C"><circle cx="146" cy="70" r="4"/><circle cx="176" cy="78" r="4"/><circle cx="160" cy="96" r="4"/></g>''','#E3EFD9')

# 13. Build your own: a blueprint with a compass and a pencil
grid=''.join(f'<path d="M{x} 0V240" stroke="#5B86A6" stroke-width="1"/>' for x in range(0,321,20))+''.join(f'<path d="M0 {y}H320" stroke="#5B86A6" stroke-width="1"/>' for y in range(0,241,20))
A['custom']=svg(f'''{grid}
<path d="M70 70h80v100H70Z M150 70h80v100h-80" fill="none" stroke="#EAF2F7" stroke-width="3" stroke-linejoin="round"/>
<path d="M150 70v100" stroke="#EAF2F7" stroke-width="3"/>
<g stroke="#EAF2F7" stroke-width="2" opacity=".7"><path d="M86 94h48M86 110h48M86 126h36M166 94h48M166 110h48M166 126h40"/></g>
<g transform="translate(236 150) rotate(-35)"><rect x="-6" y="-70" width="12" height="80" fill="#F2C14E"/><path d="M-6 10h12l-6 14Z" fill="#F4D9A4"/><rect x="-6" y="-78" width="12" height="8" fill="#E07A6F"/></g>
<g stroke="#F2C14E" stroke-width="3" fill="none" stroke-linecap="round"><path d="M70 214l20-44 20 44"/><circle cx="90" cy="168" r="4" fill="#F2C14E"/></g>''','#2F5D7C')

out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','art.js')
open(out,'w').write('// Plan card illustrations, made by source/tools/art/art.py\nconst ART='+json.dumps(A,ensure_ascii=False)+';\n')
sheet='<html><body style="margin:0;background:#eee;display:grid;grid-template-columns:repeat(4,320px);gap:12px;padding:12px">'+''.join(f'<div><div style="width:320px;height:240px;border-radius:14px;overflow:hidden">{v}</div><b style="font:14px sans-serif">{k}</b></div>' for k,v in A.items())+'</body></html>'
open('/home/claude/build/artsheet.html','w').write(sheet)
print(len(A),'scenes,',sum(len(v) for v in A.values())//1024,'KB')
