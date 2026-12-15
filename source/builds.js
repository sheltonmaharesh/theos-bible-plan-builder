// ---------- progress pictures: something is built as you read ----------
// Each build is drawn in a 400x240 box: a background, an ordered list of pieces (stones, planks, leaves, bricks)
// and four milestones. Pieces not yet built show as a faint outline, so you can see what you are building toward.
const BUILDS=(()=>{
  const B={};
  const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647);
  // Nehemiah's wall
  {const pc=[],gh=[],sh=['#c9a27e','#bf956f','#d3ae88','#c59c76'];let n=0;
   for(let row=0;row<6;row++){const y=200-(row+1)*16,off=row%2?10:0;
     for(let x=60-off;x<340;x+=20){const x0=Math.max(60,x),x1=Math.min(340,x+20);if(x1-x0<6)continue;const cx=(x0+x1)/2,cy=y+8;
       if(cx>182&&cx<218&&cy>148)continue;
       const r=`x="${x0+.6}" y="${y+.6}" width="${x1-x0-1.2}" height="14.8" rx="2"`;
       pc.push(`<rect ${r} fill="${sh[n++%4]}" stroke="#8c6a4f" stroke-width=".8"/>`);gh.push(`<rect ${r}/>`)}}
   const tower=(x,fill)=>`<g><rect x="${x}" y="72" width="34" height="128" fill="${fill}" stroke="#8c6a4f"/>${[0,1,2].map(i=>`<rect x="${x+i*12}" y="62" width="10" height="12" fill="${fill}" stroke="#8c6a4f"/>`).join('')}<rect x="${x+12}" y="96" width="10" height="16" rx="5" fill="#5a4334"/></g>`;
   B.wall={title:'Nehemiah’s wall',ref:['Nehemiah 3–6','Nehemia 3–6'],unit:'stones laid',
     bg:`<rect width="400" height="240" fill="#f4e3c3"/><circle cx="330" cy="46" r="22" fill="#eeb15c"/><path d="M0 170Q90 140 190 160T400 150V240H0Z" fill="#dcc29a"/><rect y="200" width="400" height="40" fill="#b08661"/><path d="M200 240L192 200h16z" fill="#c9a27e"/>`,
     pieces:pc,ghost:`<g fill="none" stroke="#8c6a4f" stroke-opacity=".28" stroke-dasharray="3 3">${gh.join('')}<rect x="26" y="72" width="34" height="128"/><rect x="340" y="72" width="34" height="128"/><path d="M184 200v-34a16 16 0 0 1 32 0v34"/></g>`,
     ms:[[.25,'The Sheep Gate',['Nehemiah 3:1','Nehemia 3,1'],`<path d="M184 200v-34a16 16 0 0 1 32 0v34z" fill="#6b4a33"/><path d="M200 152v48M188 176h24" stroke="#3f2b1e" stroke-width="2"/><path d="M180 200v-34a20 20 0 0 1 40 0v34" fill="none" stroke="#8c6a4f" stroke-width="4"/>`],
         [.5,'The Tower of the Hundred',['Nehemiah 3:1','Nehemia 3,1'],tower(26,'#c59c76')],
         [.75,'The Tower of Hananel',['Nehemiah 3:1','Nehemia 3,1'],tower(340,'#c59c76')],
         [1,'The wall is finished',['Nehemiah 6:15','Nehemia 6,15'],`${[...Array(14)].map((_,i)=>`<rect x="${62+i*20}" y="96" width="10" height="9" fill="#c9a27e" stroke="#8c6a4f" stroke-width=".8"/>`).join('')}<path d="M43 62V34" stroke="#5a4334" stroke-width="2"/><path d="M43 34l20 6-20 6z" fill="#b5523b"/><path d="M357 62V34" stroke="#5a4334" stroke-width="2"/><path d="M357 34l20 6-20 6z" fill="#3d7a78"/>`]]}}
  // Noah's ark
  {const pc=[],gh=[],hull='M64 150H336L318 188Q300 198 200 198T82 188Z';
   for(let row=5;row>=0;row--){const y=150+row*8;for(let x=64;x<336;x+=24){const cx=x+12,w=row<2?336:row<4?326:316;if(cx<64+(row*5)||cx>w-row*3)continue;
     const r=`x="${x}" y="${y}" width="24" height="8"`;pc.push(`<rect ${r} fill="${row%2?'#9a6236':'#a96d3d'}" stroke="#6e4526" stroke-width=".7"/>`);gh.push(`<rect ${r}/>`)}}
   B.ark={title:'Noah’s ark',ref:['Genesis 6–9','1. Mose 6–9'],unit:'planks fitted',clip:hull,
     bg:`<rect width="400" height="240" fill="#cdeaf5"/><path d="M0 196Q100 182 200 194T400 190V240H0Z" fill="#7fae6a"/><path d="M0 214Q120 204 240 214T400 210V240H0Z" fill="#6a9a58"/>`,
     pieces:pc,ghost:`<path d="${hull}" fill="none" stroke="#6e4526" stroke-opacity=".3" stroke-dasharray="3 3"/><path d="M130 150v-36h140v36" fill="none" stroke="#6e4526" stroke-opacity=".3" stroke-dasharray="3 3"/>`,
     ms:[[.25,'A door in its side',['Genesis 6:16','1. Mose 6,16'],`<rect x="250" y="156" width="22" height="30" rx="2" fill="#5e3b22"/><circle cx="267" cy="172" r="1.8" fill="#e8c27a"/>`],
         [.5,'Three decks and a roof',['Genesis 6:16','1. Mose 6,16'],`<rect x="130" y="118" width="140" height="32" fill="#c98a4e" stroke="#6e4526"/><path d="M122 120l78-22 78 22z" fill="#7a4524"/>${[0,1,2,3].map(i=>`<rect x="${146+i*30}" y="128" width="14" height="12" fill="#f3dcb0"/>`).join('')}`],
         [.75,'Two by two',['Genesis 7:9','1. Mose 7,9'],`<path d="M92 196L150 150" stroke="#8a5a32" stroke-width="5"/><g fill="#6b6b6b"><ellipse cx="70" cy="188" rx="12" ry="8"/><ellipse cx="88" cy="190" rx="11" ry="7"/></g><g fill="#e2b24b"><rect x="36" y="168" width="4" height="22"/><ellipse cx="38" cy="166" rx="5" ry="3"/><rect x="48" y="172" width="4" height="18"/><ellipse cx="50" cy="170" rx="5" ry="3"/></g><g fill="#fff"><ellipse cx="112" cy="182" rx="6" ry="4"/><ellipse cx="122" cy="176" rx="6" ry="4"/></g>`],
         [1,'The rainbow',['Genesis 9:13','1. Mose 9,13'],`${['#e86a5a','#f0a04b','#f3d35b','#7bbe6a','#5aa0d6'].map((c,i)=>`<path d="M${40+i*8} 110A${160-i*8} ${100-i*6} 0 0 1 ${360-i*8} 110" fill="none" stroke="${c}" stroke-width="7" opacity=".85"/>`).join('')}<path d="M300 66c6-6 16-5 18 2l9-3-6 7c1 7-7 12-15 9-5 2-10 2-13-2 5 0 7-2 7-5Z" fill="#fff"/>`]]}}
  // The tree by the water (Psalm 1)
  {const pc=[],gh=[],r=rnd(7);
   for(let i=0;i<6;i++){const y=196-(i+1)*13,w=14-i;const s=`x="${200-w/2}" y="${y}" width="${w}" height="14"`;pc.push(`<rect ${s} fill="#7a5236"/>`);gh.push(`<rect ${s}/>`)}
   const br=[[200,150,150,118],[200,150,250,116],[200,134,160,96],[200,134,244,94],[200,122,186,84],[200,122,222,80],[160,96,132,96],[244,94,272,92]];
   for(const [a,b,c,d] of br){const s=`M${a} ${b}L${c} ${d}`;pc.push(`<path d="${s}" stroke="#7a5236" stroke-width="5" stroke-linecap="round"/>`);gh.push(`<path d="${s}"/>`)}
   const lv=[];for(let i=0;i<300&&lv.length<66;i++){const a=r()*Math.PI*2,d=Math.sqrt(r()),x=200+Math.cos(a)*d*86,y=96+Math.sin(a)*d*52;if(y>142)continue;lv.push([x,y,9+r()*5])}
   lv.sort((p,q)=>q[1]-p[1]);for(const [x,y,s] of lv){const c=`cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${s.toFixed(1)}"`;pc.push(`<circle ${c} fill="${['#5e8c55','#6fa064','#4f7f4a'][Math.floor(r()*3)]}"/>`);gh.push(`<circle ${c}/>`)}
   B.tree={title:'The tree by the water',ref:['Psalm 1','Psalm 1'],unit:'steps of growth',
     bg:`<rect width="400" height="240" fill="#e3efd9"/><circle cx="340" cy="44" r="20" fill="#f0b84c"/><rect y="196" width="400" height="44" fill="#8b6a4e"/><rect y="192" width="400" height="8" fill="#6e9b5a"/><path d="M0 222Q60 214 120 222T240 222T400 220V240H0Z" fill="#5aa0d6"/><path d="M30 228h30M150 232h40M280 228h36" stroke="#cfe8f7" stroke-width="2" stroke-linecap="round"/>`,
     pieces:pc,ghost:`<g fill="none" stroke="#4f7f4a" stroke-opacity=".28" stroke-dasharray="3 3">${gh.join('')}</g>`,
     ms:[[.25,'Planted by the rivers of water',['Psalm 1:3','Psalm 1,3'],`<g fill="none" stroke="#d9be9a" stroke-width="3" stroke-linecap="round"><path d="M200 198C196 206 180 210 168 218"/><path d="M200 198C204 208 222 210 236 218"/><path d="M200 200V220"/></g>`],
         [.5,'Birds rest in its branches',['Matthew 13:32','Matthäus 13,32'],`<path d="M238 86c6-6 16-5 17 2l8-3-5 7c1 7-7 11-14 8-5 2-9 2-12-2 4 0 6-2 6-4Z" fill="#fff"/><path d="M160 74q3-4 6 0q3-4 6 0" fill="none" stroke="#5a4334" stroke-width="1.6"/>`],
         [.75,'Its leaf shall not wither',['Psalm 1:3','Psalm 1,3'],`${[[170,80],[226,70],[150,104],[250,104],[200,60],[182,116],[220,112]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.2" fill="#f6c1cf"/>`).join('')}`],
         [1,'Fruit in its season',['Psalm 1:3','Psalm 1,3'],`${[[166,92],[232,84],[196,72],[150,116],[254,118],[214,104],[184,108],[240,62]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5" fill="#e8873a"/>`).join('')}`]]}}
  // The house on the rock (Matthew 7)
  {const pc=[],gh=[],sh=['#e7d3b1','#dcc39c','#efdfc2'];let n=0;
   for(let i=0;i<8;i++){const s=`x="${120+i*20+.6}" y="184.6" width="18.8" height="10.8" rx="1.5"`;pc.push(`<rect ${s} fill="#9d8a78" stroke="#6b5b4d" stroke-width=".8"/>`);gh.push(`<rect ${s}/>`)}
   for(let row=0;row<6;row++){const y=184-(row+1)*12,off=row%2?10:0;for(let x=124-off;x<276;x+=20){const x0=Math.max(124,x),x1=Math.min(276,x+20);if(x1-x0<6)continue;const cx=(x0+x1)/2,cy=y+6;
     if(cx>186&&cx<214&&cy>146)continue;if((cx>136&&cx<166||cx>234&&cx<264)&&cy>130&&cy<160)continue;
     const s=`x="${x0+.5}" y="${y+.5}" width="${x1-x0-1}" height="11" rx="1.5"`;pc.push(`<rect ${s} fill="${sh[n++%3]}" stroke="#a88c6a" stroke-width=".7"/>`);gh.push(`<rect ${s}/>`)}}
   for(let row=0;row<4;row++){const y=112-row*12,hw=86-row*20;for(let x=200-hw;x<200+hw-2;x+=18){const s=`x="${x}" y="${y}" width="${Math.min(18,200+hw-x)}" height="12"`;pc.push(`<rect ${s} fill="${row%2?'#a8483a':'#b5523b'}" stroke="#7a3328" stroke-width=".7"/>`);gh.push(`<rect ${s}/>`)}}
   B.house={title:'The house on the rock',ref:['Matthew 7:24–27','Matthäus 7,24–27'],unit:'bricks laid',
     bg:`<rect width="400" height="240" fill="#dde8f0"/><path d="M0 200Q60 186 120 196L150 196L250 196Q330 184 400 198V240H0Z" fill="#7e9a6f"/><path d="M90 240L112 196Q200 182 288 196L314 240Z" fill="#8f8a84"/><path d="M130 214l30-8M220 220l40-6" stroke="#6f6a64" stroke-width="2"/>`,
     pieces:pc,ghost:`<g fill="none" stroke="#6b5b4d" stroke-opacity=".28" stroke-dasharray="3 3">${gh.join('')}</g>`,
     ms:[[.25,'A door to come in',['John 10:9','Johannes 10,9'],`<rect x="188" y="148" width="24" height="36" rx="2" fill="#6b4a33"/><circle cx="207" cy="168" r="1.8" fill="#e8c27a"/>`],
         [.5,'Light in the windows',['Matthew 5:14','Matthäus 5,14'],`<rect x="138" y="132" width="26" height="26" fill="#f6d37a" stroke="#a88c6a" stroke-width="2"/><rect x="236" y="132" width="26" height="26" fill="#f6d37a" stroke="#a88c6a" stroke-width="2"/><path d="M151 132v26M138 145h26M249 132v26M236 145h26" stroke="#a88c6a" stroke-width="1.5"/>`],
         [.75,'Unless the Lord builds the house',['Psalm 127:1','Psalm 127,1'],`<rect x="244" y="54" width="16" height="30" fill="#9d8a78" stroke="#6b5b4d"/><path d="M252 50c-8-8 6-12-2-20M258 44c-6-6 4-10-2-16" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>`],
         [1,'It did not fall',['Matthew 7:25','Matthäus 7,25'],`<g fill="#8fa3b5"><circle cx="66" cy="44" r="16"/><circle cx="88" cy="38" r="20"/><circle cx="112" cy="46" r="14"/><rect x="58" y="44" width="62" height="16" rx="8"/></g><path d="M70 66l-6 14M86 66l-6 14M102 66l-6 14M118 66l-6 14" stroke="#7a95ad" stroke-width="2" stroke-linecap="round"/><circle cx="330" cy="46" r="20" fill="#f0b84c"/>`]]}}
  // The temple of living stones (for groups)
  {const pc=[],gh=[],sh=['#e9dcc0','#e0cfae','#efe4cc'];let n=0;
   const st=(x0,x1,y,h,fill,stroke)=>{const r=`x="${x0+.5}" y="${y+.5}" width="${x1-x0-1}" height="${h-1}" rx="1.5"`;pc.push(`<rect ${r} fill="${fill}" stroke="${stroke}" stroke-width=".8"/>`);gh.push(`<rect ${r}/>`)};
   for(let row=0;row<2;row++){const y=196-row*9,off=row%2?10:0;for(let x=66-off;x<334;x+=20){const x0=Math.max(66+row*6,x),x1=Math.min(334-row*6,x+20);if(x1-x0<6)continue;st(x0,x1,y,9,'#b8a588','#8a7860')}}
   for(let row=0;row<6;row++){const y=178-(row+1)*11+0,off=row%2?10:0;for(let x=104-off;x<296;x+=20){const x0=Math.max(104,x),x1=Math.min(296,x+20);if(x1-x0<6)continue;const cx=(x0+x1)/2,cy=y+5.5;
     if(cx>184&&cx<216&&cy>136)continue;st(x0,x1,y,11,sh[n++%3],'#b29d78')}}
   for(let x=98;x<302;x+=17)st(x,Math.min(302,x+17),104,8,'#8a5a32','#5e3b22');
   for(let x=92;x<308;x+=18)st(x,Math.min(308,x+18),96,8,'#e9dcc0','#b29d78');
   B.temple={title:'The temple of living stones',ref:['1 Peter 2:5','1. Petrus 2,5'],unit:'stones laid',
     bg:`<rect width="400" height="240" fill="#efe6d6"/><path d="M0 176Q100 140 200 156T400 150V240H0Z" fill="#d8c8a6"/><rect y="204" width="400" height="36" fill="#bfa77f"/><path d="M180 240l8-36h24l8 36z" fill="#cdb894"/>`,
     pieces:pc,ghost:`<g fill="none" stroke="#8a7860" stroke-opacity=".3" stroke-dasharray="3 3">${gh.join('')}<path d="M184 178v-30a16 16 0 0 1 32 0v30"/><rect x="156" y="118" width="12" height="60"/><rect x="232" y="118" width="12" height="60"/></g>`,
     ms:[[.25,'They sang as the foundation was laid',['Ezra 3:11','Esra 3,11'],`<g fill="#6b5640"><path d="M64 160v-18l10-3v18"/><circle cx="61" cy="160" r="3.5"/><circle cx="71" cy="157" r="3.5"/><path d="M330 150v-16"/><circle cx="327" cy="150" r="3.5"/><path d="M330 134l8 3" stroke="#6b5640" stroke-width="2"/></g><path d="M64 142l10-3" stroke="#6b5640" stroke-width="2"/>`],
         [.5,'Jachin and Boaz',['1 Kings 7:21','1. Könige 7,21'],`${[156,232].map(x=>`<rect x="${x}" y="122" width="12" height="56" fill="#b08d57" stroke="#7a5f36"/><path d="M${x-4} 122h20l-3-8h-14z" fill="#c9a86a" stroke="#7a5f36"/><circle cx="${x+6}" cy="112" r="6" fill="#c9a86a" stroke="#7a5f36"/>`).join('')}`],
         [.75,'Overlaid with gold',['1 Kings 6:22','1. Könige 6,22'],`<path d="M184 178v-30a16 16 0 0 1 32 0v30z" fill="#e2b84a" stroke="#a8862c"/><path d="M200 132v46" stroke="#a8862c" stroke-width="1.5"/><rect x="90" y="92" width="220" height="4" fill="#e2b84a"/><rect x="96" y="112" width="208" height="3" fill="#e2b84a"/>`],
         [1,'The glory of the Lord filled the house',['1 Kings 8:11','1. Könige 8,11'],`<g opacity=".9"><circle cx="200" cy="60" r="44" fill="#fff4d6" opacity=".7"/>${[...Array(12)].map((_,i)=>{const a=i*Math.PI/6;return `<path d="M${200+Math.cos(a)*30} ${60+Math.sin(a)*30}L${200+Math.cos(a)*60} ${60+Math.sin(a)*60}" stroke="#f0c75a" stroke-width="2" stroke-linecap="round"/>`}).join('')}<g fill="#fffaf0"><circle cx="176" cy="66" r="14"/><circle cx="196" cy="58" r="18"/><circle cx="220" cy="66" r="14"/><rect x="170" y="66" width="56" height="12" rx="6"/></g></g>`]]}}
  for(const k in B)B[k].N=B[k].pieces.length;
  return B;
})();
const BUILD_ORDER=['wall','ark','tree','house'];
// which picture fits a plan, from its own picture
function buildFor(s){const a=artFor(s);return ['kids','kidjesus'].includes(a)?'ark':['gospels','nt','preluke'].includes(a)?'house':['psprov','preprov','preteen'].includes(a)?'tree':'wall'}
let buildUid=0;
// the picture at a given share of the plan read. Pieces added since `fromFrac` slide in; `hold` keeps them hidden
// until Theora sets them down. The piece being worked on shows faintly, a little more with every reading.
function buildSvg(k,frac,fromFrac,hold){
  const b=BUILDS[k],N=b.N,x=Math.max(0,Math.min(1,frac))*N,n=Math.floor(x+1e-9),part=x-n,uid='bc'+(++buildUid);
  const anim=fromFrac!=null&&frac>fromFrac+1e-9&&progMode()==='anim'&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fromN=fromFrac==null?n:Math.floor(fromFrac*N+1e-9),st=anim?Math.max(fromN,n-24):n,cl=hold?'bnw bhold':'bnw';
  const tag=(p,d)=>p.replace(/^<(\w+)/,`<$1 class="${cl}" style="--d:${d}ms"`);
  let body=b.pieces.slice(0,n).map((p,i)=>i>=st?tag(p,(i-st)*45):p).join('');
  if(n<N&&part>.02)body+=`<g opacity="${(.22+.6*part).toFixed(2)}">${anim?tag(b.pieces[n],(n-st)*45):b.pieces[n]}</g>`;
  if(b.clip)body=`<clipPath id="${uid}"><path d="${b.clip}"/></clipPath><g clip-path="url(#${uid})">${body}</g>`;
  const ms=b.ms.map(([f,,,svg])=>frac+1e-9>=f?(anim&&fromFrac+1e-9<f?`<g class="${cl} bms" style="--d:${(n-st)*45+150}ms">${svg}</g>`:svg):'').join('');
  return `<svg viewBox="0 0 400 240" role="img" aria-label="${esc(T(b.title))}" preserveAspectRatio="xMidYMid meet">${b.bg}${b.ghost}${body}${ms}</svg>`;
}
