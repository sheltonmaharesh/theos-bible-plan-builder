from urllib.parse import quote
def uri(svg): return 'url("data:image/svg+xml,'+quote(svg,safe=' =:/(),.-')+'")'
W='#ffffff'
def flake(x,y,s,o):
    arms=''.join(f'<path d="M0 0V-{s}M0 -{s*.55}l{s*.22} -{s*.22}M0 -{s*.55}l-{s*.22} -{s*.22}" transform="rotate({a})"/>' for a in range(0,360,60))
    return f'<g transform="translate({x} {y})" stroke="{W}" stroke-opacity="{o}" stroke-width="1.3" stroke-linecap="round" fill="none">{arms}</g>'
PAT={}
PAT['flakes']=(uri('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160">'+flake(30,34,8,.32)+flake(112,22,5,.24)+flake(86,96,9,.28)+flake(22,128,5,.22)+flake(140,136,7,.25)+''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff" fill-opacity=".3"/>' for x,y,r in [(64,52,1.6),(140,72,1.3),(52,92,1.2),(100,146,1.5),(8,70,1.3),(124,112,1.1)])+'</svg>'),'160px 160px')
def heart(x,y,s,o,c=W): return f'<path transform="translate({x} {y}) scale({s})" d="M0 3C-2-1-8 0-7 5c1 3 5 5 7 7 2-2 6-4 7-7 1-5-5-6-7-2z" fill="{c}" fill-opacity="{o}"/>'
PAT['hearts']=(uri('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120">'+heart(24,26,1.1,.12)+heart(86,64,.8,.1)+heart(40,96,.7,.09)+heart(104,14,.6,.08)+'</svg>'),'120px 120px')
def flower(x,y,r,o): return f'<g transform="translate({x} {y})" fill="{W}" fill-opacity="{o}">'+''.join(f'<circle cx="{r*__import__("math").cos(a*1.2566):.1f}" cy="{r*__import__("math").sin(a*1.2566):.1f}" r="{r*.75:.1f}"/>' for a in range(5))+f'<circle r="{r*.55:.1f}" fill="#ffd1e0" fill-opacity=".35"/></g>'
PAT['petals']=(uri('<svg xmlns="http://www.w3.org/2000/svg" width="130" height="130">'+flower(28,30,5,.13)+flower(96,78,4,.11)+flower(40,104,3,.1)+'<circle cx="104" cy="22" r="2" fill="#fff" fill-opacity=".18"/><circle cx="66" cy="60" r="1.6" fill="#fff" fill-opacity=".16"/></svg>'),'130px 130px')
PAT['dots']=(uri('<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44"><circle cx="11" cy="11" r="2.2" fill="#fff" fill-opacity=".10"/><circle cx="33" cy="33" r="2.2" fill="#fff" fill-opacity=".10"/></svg>'),'44px 44px')
def leaf(x,y,s,a,o,c=W): return f'<g transform="translate({x} {y}) rotate({a}) scale({s})"><path d="M0 0C6-8 18-8 24 0C18 8 6 8 0 0Z" fill="{c}" fill-opacity="{o}"/><path d="M1 0H21" stroke="{c}" stroke-opacity="{o*1.6:.2f}" stroke-width="1"/></g>'
PAT['leaves']=(uri('<svg xmlns="http://www.w3.org/2000/svg" width="150" height="150">'+leaf(14,30,1,-30,.1)+leaf(92,20,.8,25,.09)+leaf(56,86,1.1,-60,.1)+leaf(112,118,.8,10,.08)+leaf(10,124,.7,40,.08)+'</svg>'),'150px 150px')
PAT['autumn']=(uri('<svg xmlns="http://www.w3.org/2000/svg" width="150" height="150">'+leaf(14,30,1,-30,.22,'#ffc15e')+leaf(92,20,.8,25,.16,'#ff8f4d')+leaf(56,86,1.1,-60,.18,'#ffd27a')+leaf(112,118,.8,10,.15,'#ff8f4d')+leaf(10,124,.7,40,.14,'#ffc15e')+'</svg>'),'150px 150px')
PAT['waves']=(uri('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="40"><path d="M0 20q15-10 30 0t30 0 30 0 30 0" fill="none" stroke="#fff" stroke-opacity=".09" stroke-width="2"/></svg>'),'120px 40px')
def star(x,y,s,o,c='#f0c24b'): return f'<path transform="translate({x} {y}) scale({s})" d="M0-6l1.8 3.9 4.2.5-3.1 2.9.8 4.2L0 3.4l-3.7 2.1.8-4.2-3.1-2.9 4.2-.5z" fill="{c}" fill-opacity="{o}"/>'
PAT['stars']=(uri('<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140">'+star(24,26,1.1,.35)+star(100,58,.8,.28)+star(52,110,.7,.25)+'<circle cx="80" cy="18" r="2.4" fill="#e04b58" fill-opacity=".45"/><circle cx="124" cy="112" r="2" fill="#e04b58" fill-opacity=".4"/><circle cx="16" cy="76" r="1.6" fill="#fff" fill-opacity=".3"/></svg>'),'140px 140px')
conf=[(14,18,'#ffd23f','r'),(60,10,'#ff7ab6','c'),(104,30,'#5ee0ff','s'),(30,62,'#7dffa1','c'),(84,74,'#ffd23f','s'),(126,92,'#ff7ab6','r'),(46,112,'#5ee0ff','r'),(100,128,'#7dffa1','c'),(8,104,'#ff9f43','s')]
def cf(x,y,c,k):
    if k=='c': return f'<circle cx="{x}" cy="{y}" r="3" fill="{c}" fill-opacity=".55"/>'
    if k=='s': return star(x,y,.75,.6,c)
    return f'<rect x="{x}" y="{y}" width="8" height="3.2" rx="1.6" fill="{c}" fill-opacity=".55" transform="rotate(35 {x} {y})"/>'
PAT['confetti']=(uri('<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140">'+''.join(cf(*a) for a in conf)+'</svg>'),'140px 140px')
PAT['clouds']=(uri('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"><g fill="#fff" fill-opacity=".12"><path d="M20 70a16 16 0 0 1 30-8 14 14 0 0 1 23 10H20z"/><path d="M190 170a14 14 0 0 1 26-7 12 12 0 0 1 20 9h-46z"/><path d="M120 118a10 10 0 0 1 18-5 8 8 0 0 1 14 6h-32z"/></g><g fill="#ffe066">'+star(250,40,.6,.9,'#ffe066')+star(70,150,.45,.8,'#ffe066')+'<circle cx="160" cy="30" r="1.6"/><circle cx="270" cy="120" r="1.4"/></g></svg>'),'300px 200px')

# Large, faint corner pictures for the header bands (drawn in a 200x200 box)
def svg200(body): return uri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">'+body+'</svg>')
S='fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round"'
MOTIF={}
MOTIF['book']=svg200(f'<g {S} stroke-opacity=".13" stroke-width="5"><path d="M100 58c-22-14-50-16-72-10v104c22-6 50-4 72 10 22-14 50-16 72-10V48c-22-6-50-4-72 10z"/><path d="M100 58v104"/><path d="M44 74c14-3 28-2 40 3M44 96c14-3 28-2 40 3M116 77c12-5 26-6 40-3M116 99c12-5 26-6 40-3"/></g>')
MOTIF['star']=svg200(f'<g fill="#f0c24b" fill-opacity=".16"><path d="M100 22l14 50 50 14-50 14-14 50-14-50-50-14 50-14z"/></g><g fill="#fff" fill-opacity=".14"><circle cx="160" cy="40" r="4"/><circle cx="40" cy="150" r="3"/><circle cx="168" cy="150" r="2.5"/></g>')
MOTIF['heart']=svg200(f'<path d="M100 168C60 138 26 112 26 76c0-24 18-42 40-42 15 0 27 8 34 20 7-12 19-20 34-20 22 0 40 18 40 42 0 36-34 62-74 92z" fill="#fff" fill-opacity=".09"/><path d="M152 40c-9-7-21-4-24 6-3-10-15-13-24-6" {S} stroke-opacity=".15" stroke-width="4"/>')
import math
def petals(cx,cy,r,o,n=5):
    return ''.join(f'<ellipse cx="{cx+r*math.cos(2*math.pi*i/n):.1f}" cy="{cy+r*math.sin(2*math.pi*i/n):.1f}" rx="{r*.72:.1f}" ry="{r*.48:.1f}" transform="rotate({360*i/n:.0f} {cx+r*math.cos(2*math.pi*i/n):.1f} {cy+r*math.sin(2*math.pi*i/n):.1f})" fill="#fff" fill-opacity="{o}"/>' for i in range(n))
MOTIF['flower']=svg200(petals(100,96,34,.10)+'<circle cx="100" cy="96" r="18" fill="#fff" fill-opacity=".14"/>'+petals(160,160,12,.10)+'<circle cx="160" cy="160" r="6" fill="#fff" fill-opacity=".14"/>')
MOTIF['leaf']=svg200(f'<path d="M30 170C40 80 100 30 176 26c-4 76-54 136-146 144z" fill="#fff" fill-opacity=".09"/><path d="M30 170C70 120 110 80 160 42M70 128c-2-14 0-28 4-40M100 100c14 0 28-2 40-8" {S} stroke-opacity=".14" stroke-width="4"/>')
MOTIF['pine']=svg200(f'<path d="M100 18l44 56h-22l34 42h-24l30 40H38l30-40H44l34-42H56z" fill="#fff" fill-opacity=".09"/><path d="M100 156v28" {S} stroke-opacity=".14" stroke-width="10"/>')
MOTIF['wave']=svg200(f'<g {S} stroke-opacity=".13" stroke-width="7"><path d="M10 80q22-22 45 0t45 0 45 0 45 0"/><path d="M10 116q22-22 45 0t45 0 45 0 45 0"/><path d="M10 152q22-22 45 0t45 0 45 0 45 0"/></g>')
MOTIF['maple']=svg200(f'<path d="M100 20l12 34 26-14-6 32 32-4-18 26 22 16-34 6 6 30-32-20-8 40-8-40-32 20 6-30-34-6 22-16-18-26 32 4-6-32 26 14z" fill="#ffc15e" fill-opacity=".14"/><path d="M100 120v60" {S} stroke-opacity=".16" stroke-width="5"/>')
MOTIF['rainbow']=svg200(''.join(f'<path d="M{20+i*12} 160a{80-i*12} {80-i*12} 0 0 1 {160-i*24} 0" fill="none" stroke="{c}" stroke-opacity=".32" stroke-width="11"/>' for i,c in enumerate(['#ff6b6b','#ffa94d','#ffd43b','#69db7c','#4dabf7','#9775fa']))+'<g fill="#fff" fill-opacity=".22"><path d="M8 166a16 16 0 0 1 30-8 14 14 0 0 1 24 10H8z"/><path d="M140 166a16 16 0 0 1 30-8 14 14 0 0 1 24 10h-54z"/></g>')
MOTIF['sun']=svg200('<circle cx="100" cy="100" r="34" fill="#ffe066" fill-opacity=".62"/><g stroke="#ffe066" stroke-opacity=".6" stroke-width="7" stroke-linecap="round">'+''.join(f'<path d="M{100+50*math.cos(a):.1f} {100+50*math.sin(a):.1f}L{100+70*math.cos(a):.1f} {100+70*math.sin(a):.1f}"/>' for a in [i*math.pi/6 for i in range(12)])+'</g><path d="M120 170a18 18 0 0 1 34-9 16 16 0 0 1 27 11h-61z" fill="#fff" fill-opacity=".18"/>')
MOTIF['peachsun']=svg200('<circle cx="100" cy="100" r="40" fill="#fff" fill-opacity=".10"/><g stroke="#fff" stroke-opacity=".12" stroke-width="6" stroke-linecap="round">'+''.join(f'<path d="M{100+56*math.cos(a):.1f} {100+56*math.sin(a):.1f}L{100+74*math.cos(a):.1f} {100+74*math.sin(a):.1f}"/>' for a in [i*math.pi/4 for i in range(8)])+'</g>')
THEME_MOTIF={'burgundy':'book','navy':'book','royal':'book','sand':'book','charcoal':'book','christmas':'star','rose':'heart','blush':'flower','lavender':'flower','mint':'leaf','peach':'peachsun','forest':'pine','ocean':'wave','meadow':'flower','autumn':'maple','rainbow':'rainbow','sky':'sun'}
