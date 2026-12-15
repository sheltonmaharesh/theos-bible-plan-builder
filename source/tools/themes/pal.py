# Each theme: key -> (label, group, {var: (light, dark)}, pattern-key, band-style)
def T(bg,panel,line,ink,mute,gink,ox,ox2,onox,gold, dbg,dpanel,dline,dink,dmute,dgink,dox,dox2):
    return dict(bg=(bg,dbg),panel=(panel,dpanel),line=(line,dline),ink=(ink,dink),mute=(mute,dmute),gink=(gink,dgink),
                ox=(ox,dox),ox2=(ox2,dox2),onox=(onox,onox),onox2=(onox2(onox),onox2(onox)),gold=(gold,gold))
def onox2(c):  # a touch lighter than onox
    h=c.lstrip('#');r,g,b=[int(h[i:i+2],16) for i in (0,2,4)]
    return '#%02x%02x%02x'%tuple(min(255,int(x+(255-x)*.45)) for x in (r,g,b))
P = {
 # Classic
 'burgundy':('Burgundy & gold','Classic',T('#ffffff','#faf6f5','#ebe3e1','#1f1517','#6c5f62','#8a620c','#5c1a2b','#7a2338','#f1dbe0','#e0ad2a', '#140d10','#1c1316','#34262a','#f3ece9','#b7aaad','#e8bd4c','#2b0c15','#3d1220'),None),
 'navy':('Midnight navy','Classic',T('#ffffff','#f5f7fb','#e2e7f0','#141a26','#5a6375','#86600c','#1b2a4a','#2a3d66','#d9e2f3','#e0ad2a', '#0c1018','#121826','#253048','#e9edf5','#a3acbd','#e8bd4c','#0f182b','#1a2742'),None),
 'royal':('Royal purple','Classic',T('#ffffff','#f8f5fb','#e8e1f0','#1c1526','#62596e','#86600c','#3f2466','#573487','#e4daf3','#e0ad2a', '#110d18','#181222','#2f2640','#eee9f5','#ada3bb','#e8bd4c','#1f1235','#2e1c4b'),None),
 'sand':('Parchment','Classic',T('#fbf6ec','#f4ecdc','#e6dac3','#2a2017','#685b4d','#74550e','#5a3e2b','#74523a','#f1e4d2','#e6b54a', '#15110c','#1d1812','#352b20','#efe6d8','#b5a894','#e0b85a','#2c1f15','#3d2b1f'),None),
 'charcoal':('Charcoal','Classic',T('#ffffff','#f6f6f7','#e6e6e8','#18191b','#5e6066','#86600c','#2b2d31','#3c3f45','#dfe0e4','#e0ad2a', '#0f1011','#17181a','#2a2c2f','#ececee','#a8aab0','#e8bd4c','#1a1b1e','#26282c'),None),
 # Seasonal
 'snow':('Snow','Seasonal',T('#f7fbff','#eef5fc','#dbe7f3','#14202c','#52657a','#1f5f99','#23476b','#3a6a94','#e6f2ff','#bfe3ff', '#0b121a','#111b26','#22344a','#e8f0f8','#9fb2c6','#9ccfff','#12263b','#1d3a57'),'flakes'),
 'christmas':('Christmas','Seasonal',T('#fffaf3','#fbf1e4','#efdfc9','#1f1a14','#645a4c','#9b1c2c','#1b4332','#2d6a4f','#e3f1e8','#f0c24b', '#0e1410','#141c17','#26352b','#eef2ea','#a9b5aa','#f2939c','#0f261c','#1a3d2e'),'stars'),
 # Pink & pastel
 'rose':('Rose','Pink & pastel',T('#fff8fb','#fdf0f5','#f3dbe6','#2a1520','#6e5563','#a3245e','#7d1f4d','#a3326b','#fbe1ee','#ffb3cf', '#160c11','#1f1118','#3a2230','#f6e9ef','#c0a6b3','#ff9cc4','#3d0f26','#5a1a3b'),'hearts'),
 'blush':('Blush','Pink & pastel',T('#fff6f9','#ffeaf2','#f6d6e3','#2b1a22','#6d5560','#a0305f','#8f3f63','#a14d74','#fff0f6','#ffd1e0', '#170e12','#20131a','#3b2531','#f7eaf0','#c2a8b5','#ffb0cf','#3a1a29','#4e2338'),'petals'),
 'lavender':('Lavender','Pink & pastel',T('#f9f7ff','#f1edfc','#e2dcf5','#1f1a2e','#615a75','#5b3fb0','#4f3f80','#5f4f96','#f1edff','#d9ccff', '#100e17','#17141f','#2c2740','#ece9f6','#aca5c0','#c3b3ff','#231c3a','#30284d'),'dots'),
 'mint':('Mint','Pink & pastel',T('#f5fcf9','#e9f7f1','#d3ece2','#14241f','#52675f','#1f6e5a','#2a6457','#357567','#e8fbf3','#bff0dc', '#0b1411','#111c18','#23372f','#e6f2ed','#a0b6ad','#8fe0c2','#123029','#1b4038'),'dots'),
 'peach':('Peach','Pink & pastel',T('#fff8f3','#ffeee3','#f5dccb','#2b1c14','#6f5a4c','#a4461b','#8c4227','#a65636','#fff0e6','#ffdcc4', '#16100c','#1f1712','#3a2b21','#f6ece4','#c2ad9e','#ffb48a','#3d1f12','#52291a'),'dots'),
 # Nature
 'forest':('Forest green','Nature',T('#fffdf8','#f6f4ec','#e6e2d4','#16201a','#58635b','#7a5a0e','#1f4a37','#2d6249','#d8ebdf','#e3b23c', '#0d140f','#131c16','#26332a','#e9efe9','#a5b3a8','#e3bd57','#10261c','#1a3a2b'),'leaves'),
 'ocean':('Ocean teal','Nature',T('#ffffff','#f3f8f9','#dde9ec','#122025','#53676d','#9a4a10','#0f4c5c','#16677b','#d3ebf0','#f7bd85', '#0a1316','#101c20','#21363c','#e6f0f2','#9fb4ba','#f4b27a','#0a2a33','#103d49'),'waves'),
 'meadow':('Meadow','Nature',T('#fbfdf6','#f1f6e6','#dfe8cc','#1b2414','#5a6650','#4c6b1f','#3a5527','#4b6a31','#eaf3dc','#e8d36a', '#0f130b','#161c11','#2a3420','#ecf1e4','#a9b59b','#c5df8a','#1d2c13','#283c1a'),'leaves'),
 'autumn':('Autumn','Nature',T('#fffaf5','#fbefe4','#f0dccb','#2a1a12','#6c584b','#a8481a','#6e2c14','#8c3a19','#ffe9da','#ffc15e', '#150e0a','#1e1510','#38281e','#f5ebe3','#c2ad9e','#ffa86e','#35160a','#48200f'),'autumn'),
 # Kids
 'rainbow':('Rainbow','Kids',T('#fffdf7','#fff6e0','#f3e6c4','#1f1a14','#625a4e','#b4400f','#2453ad','#6a2fa8','#ffffff','#ffd23f', '#100e0a','#1a160e','#363020','#f5f0e6','#bdb4a3','#ffb07a','#16306a','#3e1b60'),'confetti'),
 'sky':('Sky & sunshine','Kids',T('#f6fbff','#e8f4ff','#d3e6f7','#132033','#52627a','#1d5fa8','#1a58a0','#1f6cb8','#ffffff','#ffe066', '#0a111b','#101a28','#22344c','#e7f0fa','#a3b3c7','#ffd84d','#0f2f55','#16406f'),'clouds'),
}
def lum(h):
  h=h.lstrip('#');c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
  c=[x/12.92 if x<=.03928 else ((x+.055)/1.055)**2.4 for x in c];return .2126*c[0]+.7152*c[1]+.0722*c[2]
def cr(a,b):
  la,lb=sorted([lum(a),lum(b)],reverse=True);return (la+.05)/(lb+.05)
# Plan pictures: colours taken from each plan's illustration (source/tools/art/art.py); calm, no patterns
def _mix(a,b,t):
  a=a.lstrip('#');b=b.lstrip('#');return '#'+''.join('%02x'%round(int(a[i:i+2],16)*(1-t)+int(b[i:i+2],16)*t) for i in (0,2,4))
def _fit(c,against,need,toward):
  # move colour c toward black or white until it reaches the contrast it needs
  t=0
  while cr(c,against)<need and t<1: t+=.04; c2=_mix(c,toward,t)
  return c2 if t>0 else c
def PT(ox,gold,gink,tint):
  bg=_mix('#ffffff',tint,.14); panel=_mix('#ffffff',tint,.38); line=_mix(panel,ox,.14)
  ink=_mix(ox,'#000000',.62); mute=_fit(_mix(ox,'#777777',.55),panel,4.6,'#000000'); gk=_fit(gink,panel,4.6,'#000000')
  ox2=_mix(ox,'#ffffff',.1); onox=_fit(_mix('#ffffff',tint,.3),ox2,4.6,'#ffffff')
  dbg=_mix(ox,'#000000',.86); dpanel=_mix(ox,'#000000',.8); dline=_mix(ox,'#000000',.6)
  dink=_mix('#ffffff',tint,.12); dmute=_fit(_mix(tint,'#8a8a8a',.45),dpanel,4.6,'#ffffff'); dgk=_fit(gold,dpanel,4.6,'#ffffff')
  dox=_mix(ox,'#000000',.45); dox2=_mix(ox,'#000000',.3)
  return T(bg,panel,line,ink,mute,gk,ox,ox2,onox,gold, dbg,dpanel,dline,dink,dmute,dgk,dox,dox2)
PLAN_PALS={
 'pyear':('Sunrise path','#3F5E5A','#F2B27E','#9A5426','#F3DDB8'),
 'pchrono':('Timeline','#2E3F5C','#E3A653','#8A5A12','#DCE7E3'),
 'pmix':('Woven streams','#33475B','#E8B04B','#2F6E6C','#F1E6D6'),
 'pmcheyne':('Candlelight','#23304A','#F2C14E','#86600C','#F4E9D8'),
 'pgospels':('Galilee','#2F5F80','#F6C08A','#A0522D','#F6D9AC'),
 'pnt':('Journeys','#2E4A5F','#EBC98F','#A2432E','#BFD8D2'),
 'ppsprov':('Night harp','#2B3A55','#F2D48A','#7A5A10','#E9E4D2'),
 'pkids':('Rainbow ark','#2F6A8F','#FFE08A','#B04A3A','#CDEAF5'),
 'pkidjesus':('Bethlehem star','#2F3B6B','#F7D774','#6B5A0A','#E6E6F2'),
 'ppreteen':('Garden to city','#4A653A','#F6D58A','#7A5A14','#F4E3C3'),
 'ppreluke':('Open road','#7E4E40','#F7D9A8','#8E4A36','#F7E1D0'),
 'ppreprov':('Deep roots','#3F663A','#F0D27A','#6E5222','#E3EFD9'),
 'pcustom':('Blueprint','#2F5D7C','#F2C14E','#7A5A0C','#DDE8F0'),
}
for _k,(_l,*_c) in PLAN_PALS.items(): P[_k]=(_l,'Plan pictures',PT(*_c),None)
if __name__=='__main__':
  bad=0
  for k,(lab,grp,v,pat) in P.items():
    for i,m in enumerate(('light','dark')):
      g=lambda n:v[n][i]
      checks={'ink/bg':cr(g('ink'),g('bg')),'mute/bg':cr(g('mute'),g('bg')),'mute/panel':cr(g('mute'),g('panel')),'gink/bg':cr(g('gink'),g('bg')),'gink/panel':cr(g('gink'),g('panel')),
              'onox/ox':cr(g('onox'),g('ox')),'onox/ox2':cr(g('onox'),g('ox2')),'gold/ox':cr(g('gold'),g('ox')),'gold/ox2':cr(g('gold'),g('ox2')),'btn':cr('#2a1a00',g('gold')),
              'navon/bg':cr(g('ox') if i==0 else g('gold'),g('bg')),'white/ox':cr('#ffffff',g('ox'))}
      low={a:round(b,2) for a,b in checks.items() if b<(4.5 if a not in('gold/ox','gold/ox2') else 3)}
      if low:bad+=1;print(k,m,low)
  print('bad',bad,'of',len(P)*2)
