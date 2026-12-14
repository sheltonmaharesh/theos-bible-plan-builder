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
