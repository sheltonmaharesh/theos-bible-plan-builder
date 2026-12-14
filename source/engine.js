// ===== Plan engine: needs BOOKS, VW, HD, PR =====
let ID, NCH, NV, VP, WDS, HM, PS, MAJ, PSA, PRO, CHRONO, MSS, FIXS, WEAK;
function initEngine(){
  ID = {}; BOOKS.forEach((b,i)=>ID[b[0]]=i);
  NCH = b => VW[b].length;
  NV = (b,c) => VW[b][c-1].length;
  VP = VW.map(bk=>bk.map(ch=>{const p=[0];for(const w of ch)p.push(p[p.length-1]+w);return p}));
  WDS = (b,c,a,z)=>VP[b][c-1][z]-VP[b][c-1][a-1];
  HM = HD.map(bk=>bk.map(ch=>{const m={};for(const h of ch)m[h[0]]=h;return m}));
  PS = PR.map(bk=>bk.map(ch=>new Set(ch)));
  const MAJOR={GEN:[12,25,37],EXO:[15,19,25,32,35],LEV:[8,11,16,17,23],NUM:[10,20,26],DEU:[5,12,27,31],JOS:[13,23],JDG:[3,13,17],'1SA':[8,16,31],'2SA':[11],'1KI':[12,17],'2KI':[2,18],'1CH':[10],'2CH':[10,29],NEH:[8],JOB:[3,38],ISA:[13,24,36,40,56],JER:[26,46],EZK:[25,33,40],DAN:[7],MAT:[5,8,13,26],MRK:[11,14],LUK:[9,19,22],JHN:[13,18],ACT:[13,21],ROM:[9,12],'1CO':[7,12,15],HEB:[11],REV:[4,12,21]};
  MAJ = BOOKS.map(b=>new Set(MAJOR[b[0]]||[]));
  PSA=ID.PSA; PRO=ID.PRO;
  MSS = MS.map(bk=>bk.map(ch=>new Set(ch)));
  // Chapter divisions that cut a passage in two: the real break is after the verse given, not at the chapter end
  FIXS=new Map();WEAK=new Set();
  for(const [bk,c,v,wc] of [['GEN',2,3,1],['ISA',52,12,52],['MRK',9,1,8],['1CO',11,1,10],['2CO',7,1,6],['EPH',5,2,4],['PHP',4,1,3],['COL',4,1,3]]){FIXS.set(ID[bk]+':'+c+':'+v,1);WEAK.add(ID[bk]+':'+wc)}
  // a chapter that ends mid-sentence (e.g. Deut 31:30 introduces the song in ch. 32): offer the last clean break before it
  BOOKS.forEach((_,b)=>{for(let c=1;c<NCH(b);c++){const n=NV(b,c);if(!MSS[b][c-1].has(n))continue;WEAK.add(b+':'+c);
    for(let v=n-1;v>=1;v--)if(!MSS[b][c-1].has(v)&&(PS[b][c-1].has(v+1)||HM[b][c-1][v+1])){FIXS.set(b+':'+c+':'+v,1);break}}});
  CHRONO = parseChrono(CHRONO_SRC);
}

// Approximate chronological order (chapter level). Psalms placed with the events they are linked to.
const CHRONO_SRC = `GEN 1-11|JOB 1-42|GEN 12-50|EXO 1-40|LEV 1-27|NUM 1-36|DEU 1-34|PSA 90|JOS 1-24|JDG 1-21|RUT 1-4|1SA 1-20|PSA 11,59|1SA 21-24|PSA 7,27,31,34,52,56,120,140,141,142|1SA 25-27|PSA 17,35,54,63|1SA 28-31|PSA 18|1CH 1-10|2SA 1-4|PSA 6,8,9,10,14,16,19,21|1CH 11-12|PSA 43,44,45,49,84,85,87|2SA 5|1CH 13-16|PSA 1,2,15,22,23,24,47,68,89,96,100,101,105,132|2SA 6-7|1CH 17|PSA 25,29,33,36,39|2SA 8-9|1CH 18|PSA 50,53,60,75|2SA 10|1CH 19|PSA 20,65,66,67,69,70|2SA 11-12|1CH 20|PSA 32,51,86,122|2SA 13-15|PSA 3,4,12,13,28,55|2SA 16-18|PSA 26,40,58,61,62,64|2SA 19-21|PSA 5,38,41,42|2SA 22-23|PSA 57|2SA 24|1CH 21-22|PSA 30|PSA 108,109,110|1CH 23-27|PSA 131,138,139,143,144,145|1CH 28-29|PSA 127|1KI 1-2|PSA 37,71,94|1KI 3-4|2CH 1|PSA 72|SNG 1-8|PRO 1-24|1KI 5-8|2CH 2-7|PSA 134,136,146,147,148,149,150|1KI 9-11|2CH 8-9|PRO 25-31|ECC 1-12|1KI 12-14|2CH 10-12|1KI 15|2CH 13-16|1KI 16-22|2CH 17-20|2KI 1-8|2CH 21-22|OBA 1|PSA 82,83|2KI 9-12|2CH 23-24|JOL 1-3|2KI 13-14|2CH 25|JON 1-4|2CH 26|AMO 1-9|2KI 15|ISA 1-6|HOS 1-14|2CH 27|ISA 7-12|MIC 1-7|2CH 28|2KI 16-17|ISA 13-27|2KI 18|2CH 29-31|PSA 48|2KI 19|PSA 46,80,135|ISA 28-39|2KI 20|2CH 32|ISA 40-66|2KI 21|2CH 33|NAM 1-3|2KI 22-23|2CH 34-35|ZEP 1-3|JER 1-23|HAB 1-3|JER 24-39|2KI 24-25|2CH 36|JER 40-52|LAM 1-5|PSA 74,79,137|EZK 1-48|DAN 1-12|EZR 1-6|PSA 126|HAG 1-2|ZEC 1-14|PSA 113,114,115,116,117,118,119|EST 1-10|EZR 7-10|NEH 1-13|PSA 1-150|MAL 1-4|LUK 1-2|MAT 1-2|MRK 1|MAT 3-4|LUK 3-4|JHN 1-4|MRK 2-3|MAT 5-7|LUK 5-6|MAT 8-13|LUK 7-8|MRK 4-6|JHN 5-6|MAT 14-18|MRK 7-9|LUK 9-18|JHN 7-11|MAT 19-20|MRK 10|LUK 19|MAT 21-25|MRK 11-13|LUK 20-21|JHN 12-17|MAT 26-28|MRK 14-16|LUK 22-24|JHN 18-21|ACT 1-14|JAS 1-5|ACT 15|GAL 1-6|ACT 16-18|1TH 1-5|2TH 1-3|ACT 19|1CO 1-16|2CO 1-13|ACT 20|ROM 1-16|ACT 21-28|EPH 1-6|PHP 1-4|COL 1-4|PHM 1|1TI 1-6|TIT 1-3|1PE 1-5|2TI 1-4|2PE 1-3|HEB 1-13|JUD 1|1JN 1-5|2JN 1|3JN 1|REV 1-22`;
// "PSA 1-150" near the end is a catch-all: chapters already placed are skipped, the rest land there.
function parseChrono(src){
  const seen=new Set(), out=[];
  for(const part of src.split('|')){
    const [bk,rest]=part.trim().split(' '); const b=ID[bk];
    for(const r of rest.split(',')){
      const [a,z]=r.split('-').map(Number);
      for(let c=a;c<=(z||a);c++){const k=b*1000+c; if(seen.has(k))continue; seen.add(k); out.push([b,c]);}
    }
  }
  // anything missed goes at the end in canonical order
  for(let b=0;b<66;b++)for(let c=1;c<=NCH(b);c++)if(!seen.has(b*1000+c))out.push([b,c]);
  return out;
}

const aphor=(b,c)=> b===PRO && c>=10 && c<=29;
function brkAfter(b,c,v){
  if(FIXS.has(b+':'+c+':'+v)) return 0.85;
  if(v>=NV(b,c)){
    if(c>=NCH(b)) return 1;
    if(MSS[b][c-1].has(v)) return -0.6;
    if(WEAK.has(b+':'+c)) return 0.2;
    if(b===PSA) return 0.8;
    return MAJ[b].has(c+1)?0.85:0.6;
  }
  if(MSS[b][c-1].has(v)) return -1;
  const h=HM[b][c-1][v+1];
  if(h) return h[1]===1?0.38:0.3;
  if(PS[b][c-1].has(v+1)) return aphor(b,c)?0.24:0.14;
  return aphor(b,c)?0.12:0;
}
function mkUnit(b,c,a,z){return {b,c,a,z,w:WDS(b,c,a,z),k:brkAfter(b,c,z)}}
function splitPiece(b,c,a,z,thr,out,lvl){
  if(WDS(b,c,a,z)<=thr||a===z){out.push(mkUnit(b,c,a,z));return}
  // Psalm 119: its 22 eight-verse stanzas are the smallest piece, never cut further
  if(b===PSA&&c===119&&lvl>0){out.push(mkUnit(b,c,a,z));return}
  for(let L=lvl;L<3;L++){
    const pts=[];
    for(let s=a+1;s<=z;s++) if(!MSS[b][c-1].has(s-1)&&(L===0?HM[b][c-1][s]:L===1?(PS[b][c-1].has(s)||HM[b][c-1][s]):true)) pts.push(s);
    if(pts.length){let st=a;for(const s of pts){splitPiece(b,c,st,s-1,thr,out,L+1);st=s}splitPiece(b,c,st,z,thr,out,L+1);return}
  }
  out.push(mkUnit(b,c,a,z));
}
// passages: [b,c1,v1,c2,v2]
function mergePassages(ps){
  const out=[];
  for(const p of ps){
    const q=out[out.length-1];
    if(q&&q[0]===p[0]){
      const nextC = q[4]>=NV(q[0],q[3]) ? q[3]+1 : q[3], nextV = q[4]>=NV(q[0],q[3]) ? 1 : q[4]+1;
      if(p[1]===nextC&&p[2]===nextV){q[3]=p[3];q[4]=p[4];continue}
    }
    out.push(p.slice());
  }
  return out;
}
function buildUnits(passages,thr){
  const units=[];
  for(const [b,c1,v1,c2,v2] of mergePassages(passages)){
    for(let c=c1;c<=c2;c++){
      let a=c===c1?v1:1; const z=c===c2?v2:NV(b,c);
      for(let v=a;v<z;v++)if(FIXS.has(b+':'+c+':'+v)){splitPiece(b,c,a,v,thr,units,0);a=v+1}
      splitPiece(b,c,a,z,thr,units,0);
    }
    const u=units[units.length-1]; if(u) u.k=Math.max(u.k,0.75);
  }
  return units;
}
function passageWords(ps){let w=0;for(const [b,c1,v1,c2,v2] of ps)for(let c=c1;c<=c2;c++)w+=WDS(b,c,c===c1?v1:1,c===c2?v2:NV(b,c));return w}

// DP partition of units into D consecutive groups, matching per-day targets, preferring good stopping points
function partition(units,T,lam){
  const U=units.length,D=T.length,S=U+1;
  const P=new Float64Array(S);for(let i=0;i<U;i++)P[i+1]=P[i]+units[i].w;
  let prev=new Float64Array(S).fill(Infinity),cur=new Float64Array(S);prev[0]=0;
  const back=new Uint16Array(D*S);
  for(let d=1;d<=D;d++){
    cur.fill(Infinity);const t=Math.max(T[d-1],1),maxW=2.6*t+1,lo=d,hi=U-(D-d),base=(d-1)*S;
    for(let i=lo;i<=hi;i++){
      const kp=lam*(1-units[i-1].k);let best=Infinity,bj=-1;
      for(let j=i-1;j>=d-1;j--){
        const W=P[i]-P[j]; if(j<i-1&&(W>maxW||units[j].force))break;
        const pv=prev[j]; if(pv===Infinity)continue;
        const dv=(W-t)/t, c=pv+dv*dv+kp;
        if(c<best){best=c;bj=j}
      }
      cur[i]=best;back[base+i]=bj<0?0:i-bj;
    }
    const tmp=prev;prev=cur;cur=tmp;
  }
  const g=new Array(D);let i=U;
  for(let d=D;d>=1;d--){const L=back[(d-1)*S+i]||1;g[d-1]=[i-L,i];i-=L}
  return g;
}
// units fewer than days: spread them out, leaving some days empty
function spread(U,D){const g=[];let k=0;for(let d=0;d<D;d++){const e=Math.round((d+1)*U/D);g.push([k,e]);k=e}return g}

function splitTrack(passages,T,lam=0.35){
  const total=passageWords(passages),D=T.length; if(!total||!D) return {units:[],groups:T.map(()=>[0,0])};
  let thr=0.7*Math.min(...T.filter(x=>x>0)), units;
  for(let n=0;n<12;n++){units=buildUnits(passages,thr); if(units.length>=D*1.15||thr<5)break; thr/=2}
  if(total/D<5000){
    // Psalm 119 never fills one day: cut it at its midpoint (v. 88 | 89) and forbid joining the halves
    const i=units.findIndex(u=>u.b===PSA&&u.c===119&&u.a===1&&u.z===176);
    if(i>=0)units.splice(i,1,mkUnit(PSA,119,1,88),mkUnit(PSA,119,89,176));
    for(const u of units)if(u.b===PSA&&u.c===119&&u.z===88){u.force=true;u.k=Math.max(u.k,0.7)}
  }
  // small daily streams (a Psalm, a few Proverbs): a complete unit matters more than equal length
  if(total/D<400) lam=Math.max(lam,0.9);
  const groups = units.length>=D ? partition(units,T,lam) : spread(units.length,D);
  return {units,groups};
}
function unitsToReading(t,us){
  const segs=[];let w=0;
  for(const u of us){
    w+=u.w;const s=segs[segs.length-1];
    if(s&&s[0]===u.b){
      const endC=s[3],endV=s[4],contig=(u.c===endC&&u.a===endV+1)||(u.c===endC+1&&u.a===1&&endV>=NV(s[0],endC));
      if(contig){s[3]=u.c;s[4]=u.z;continue}
    }
    segs.push([u.b,u.c,u.a,u.c,u.z]);
  }
  return [t,w].concat(...segs);
}

// ---- books, orders, tracks ----
const range=(a,z)=>Array.from({length:z-a+1},(_,i)=>a+i);
const whole=b=>[b,1,1,NCH(b),NV(b,NCH(b))];
function canon(list,sel){return list.filter(b=>sel.has(b)).map(whole)}
function chronoPassages(sel){return CHRONO.filter(([b])=>sel.has(b)).map(([b,c])=>[b,c,1,c,NV(b,c)])}
function tracksFor(s){
  const sel=new Set(s.books), all=range(0,65);
  const daily=s.style==='mix'?[s.mixPs,s.mixPr]:s.style==='mcheyne'?[false,false]:[s.dPs,s.dPr];
  const psT=!!daily[0]&&sel.has(PSA), prT=!!daily[1]&&sel.has(PRO);
  // books read in their own daily stream never appear again in the main reading
  const ex=b=>!(psT&&b===PSA)&&!(prT&&b===PRO);
  const extra=[psT&&{n:'Psalms',p:[whole(PSA)]},prT&&{n:'Proverbs',p:[whole(PRO)],cyc:s.prMode==='chapter'}].filter(Boolean);
  const main=n=>extra.length?'Main reading':n;
  if(s.style==='chrono') return [{n:main('Reading'),p:chronoPassages(sel).filter(([b])=>ex(b))},...extra].filter(t=>t.p.length);
  if(s.style==='mix'){
    return [{n:'Old Testament',p:canon(all.filter(b=>b<39&&ex(b)),sel)},{n:'New Testament',p:canon(range(39,65),sel)},...extra].filter(t=>t.p.length);
  }
  if(s.style==='mcheyne'){
    return [{n:'Family · Old Testament',p:canon(range(0,13),sel)},{n:'Family · New Testament',p:canon(range(39,65),sel)},
      {n:'Private · Old Testament',p:canon(range(14,38),sel)},{n:'Private · NT & Psalms',p:canon([...range(43,65),...range(39,42),PSA],sel)}].filter(t=>t.p.length);
  }
  return [{n:main('Reading'),p:canon(all.filter(ex),sel)},...extra].filter(t=>t.p.length);
}
// ---- dates (day numbers, UTC-safe) ----
const DAY=864e5;
const dnOf=(y,m,d)=>Math.round(Date.UTC(y,m,d)/DAY);
const todayDn=()=>{const n=new Date();return dnOf(n.getFullYear(),n.getMonth(),n.getDate())};
const dow=dn=>((dn%7)+11)%7; // 0=Sun
const isoOf=dn=>new Date(dn*DAY).toISOString().slice(0,10);
const dnFromIso=s=>{const [y,m,d]=s.split('-').map(Number);return dnOf(y,m-1,d)};
const isWE=dn=>{const w=dow(dn);return w===0||w===6};

function dayWeight(s,dn){
  if(!s.dow[dow(dn)]) return 0;
  if(s.pace==='minutes') return isWE(dn)?s.minWe:s.minWk;
  return isWE(dn)?s.weLoad:1;
}
// Proverbs "a chapter a day": the chapter matches the date (Proverbs 14 on the 14th);
// on the last day of a shorter month the remaining chapters are read too, so all 31 come every month
function proverbsByDate(dn){const d=new Date(dn*DAY),dom=d.getUTCDate(),last=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();return [dom,dom===last?31:dom]}
function cycReading(ti,dn){const [a,z]=proverbsByDate(dn),n=NV(PRO,z);return [ti,passageWords([[PRO,a,1,z,n]]),PRO,a,1,z,n]}
const isCyc=(s,name)=>name==='Proverbs'&&s.prMode==='chapter'&&(s.style==='mix'?!!s.mixPr:s.style!=='mcheyne'&&!!s.dPr);
function readingDays(s,totalWords,fixedPerDay=0){
  const days=[],wts=[];
  if(s.pace==='minutes'){
    let cap=0;
    for(let dn=s.start;dn<s.start+3653&&cap<totalWords;dn++){const w=dayWeight(s,dn);if(w>0){days.push(dn);wts.push(w);cap+=Math.max(0,w*s.wpm-fixedPerDay)}}
  } else {
    for(let dn=s.start;dn<s.start+s.span;dn++){const w=dayWeight(s,dn);if(w>0){days.push(dn);wts.push(w)}}
  }
  return {days,wts};
}

function buildPortions(tracks,days,wts){
  const sumW=wts.reduce((a,b)=>a+b,0);
  const per=tracks.map((tr,ti)=>{
    if(tr.cyc)return {cyc:true};
    const tot=passageWords(tr.p), T=wts.map(w=>tot*w/sumW);
    return splitTrack(tr.p,T);
  });
  const portions=[];
  days.forEach((d,i)=>{
    const r=[];
    per.forEach((x,ti)=>{if(x.cyc){r.push(cycReading(ti,d));return}const [a,z]=x.groups[i]||[0,0]; if(z>a) r.push(unitsToReading(ti,x.units.slice(a,z)))});
    if(r.length) portions.push({d,r,x:r.map(()=>0)});
  });
  return portions;
}

// remove verses already read (keys "book:chapter:verse") from a passage list, keeping the rest in order
function subtractRead(ps,read){
  if(!read||!read.size)return ps;
  const out=[];
  for(const [b,c1,v1,c2,v2] of ps){
    let run=null;
    for(let c=c1;c<=c2;c++){const a=c===c1?v1:1,z=c===c2?v2:NV(b,c);
      for(let v=a;v<=z;v++){
        if(read.has(b+':'+c+':'+v)){if(run){out.push(run);run=null}}
        else if(run){run[3]=c;run[4]=v}else run=[b,c,v,c,v];
      }}
    if(run)out.push(run);
  }
  return out;
}
function generate(s,read){
  const tracks=tracksFor(s).map(t=>({n:t.n,cyc:!!t.cyc,p:t.cyc?t.p:subtractRead(t.p,read)})).filter(t=>t.p.length);
  if(read&&read.size&&!tracks.some(t=>!t.cyc)) return {error:'You have already read everything in these books.'};
  let total=tracks.reduce((a,t)=>a+(t.cyc?0:passageWords(t.p)),0);
  if(!total&&tracks.some(t=>t.cyc))total=1;
  if(!total) return {error:'Pick at least one book.'};
  if(!s.dow.some(Boolean)) return {error:'Pick at least one reading day.'};
  if(s.pace==='minutes'&&!(s.minWk>0||s.minWe>0)) return {error:'Set how many minutes you can read.'};
  const {days,wts}=readingDays(s,total,tracks.some(t=>t.cyc)?passageWords([whole(PRO)])/31:0);
  if(!days.length) return {error:'No reading days fall in that time span.'};
  const portions=buildPortions(tracks,days,wts);
  total=portions.reduce((a,p)=>a+p.r.reduce((b,r)=>b+r[1],0),0);
  return {tracks:tracks.map(t=>t.n),portions,total};
}

// rebalance unread readings over reading days from `from` to `end`
function rebalance(plan,from,end){
  const s=plan.s, keep=[], pend=plan.tracks.map(()=>[]);
  for(const p of plan.portions){
    const kr=[],kx=[];
    p.r.forEach((r,i)=>{
      if(p.x[i]){kr.push(r);kx.push(p.x[i])}
      else if(!isCyc(s,plan.tracks[r[0]]))for(let k=2;k<r.length;k+=5)pend[r[0]].push(r.slice(k,k+5));
    });
    if(kr.length)keep.push({d:p.d,r:kr,x:kx});
  }
  const days=[],wts=[],skip=new Set(plan.skipped||[]);
  for(let dn=from;dn<=end;dn++){const w=dayWeight(s,dn);if(w>0&&!skip.has(dn)){days.push(dn);wts.push(w)}}
  if(!days.length) return false;
  const sumW=wts.reduce((a,b)=>a+b,0), nu=[];
  const per=pend.map((ps,ti)=>{if(isCyc(s,plan.tracks[ti]))return {cyc:true};const tot=passageWords(ps);return tot?splitTrack(ps,wts.map(w=>tot*w/sumW)):null});
  days.forEach((d,i)=>{
    const r=[];
    per.forEach((x,ti)=>{if(!x)return;if(x.cyc){r.push(cycReading(ti,d));return}const [a,z]=x.groups[i]||[0,0];if(z>a)r.push(unitsToReading(ti,x.units.slice(a,z)))});
    if(r.length)nu.push({d,r,x:r.map(()=>0)});
  });
  plan.portions=keep.concat(nu).sort((a,b)=>a.d-b.d);
  return true;
}

// ---- labels ----
function bookName(b,one){const n=BOOKS[b][1];return one&&b===PSA?'Psalm':n}
function segRef(seg,link){
  const [b,c1,v1,c2,v2]=seg, full1=v1===1, full2=v2>=NV(b,c2), single=NCH(b)===1;
  const dash=link?'-':'–';
  if(single){ if(full1&&full2) return ''; return v1===v2?`1:${v1}`:`1:${v1}${dash}${v2}` }
  if(full1&&full2) return c1===c2?`${c1}`:`${c1}${dash}${c2}`;
  if(c1===c2) return v1===v2?`${c1}:${v1}`:`${c1}:${v1}${dash}${v2}`;
  if(!link&&full2) return `${c1}:${v1}${dash}${c2}`;
  if(!link&&full1) return `${c1}${dash}${c2}:${v2}`;
  return `${c1}:${v1}${dash}${c2}:${v2}`;
}
function segsOf(r){const s=[];for(let k=2;k<r.length;k+=5)s.push(r.slice(k,k+5));return s}
function readingLabel(r){
  const groups=[];
  for(const s of segsOf(r)){
    const g=groups[groups.length-1];
    if(g&&g.b===s[0])g.refs.push(segRef(s));else groups.push({b:s[0],refs:[segRef(s)],segs:[]});
    groups[groups.length-1].segs.push(s);
  }
  return groups.map(g=>{
    const one=g.segs.length===1&&g.segs[0][1]===g.segs[0][3];
    const refs=g.refs.filter(Boolean);
    return (bookName(g.b,one)+' '+refs.join(', ')).trim();
  }).join('; ');
}
function readingLinkQuery(r){return segsOf(r).map(s=>(BOOKS[s[0]][1]+' '+segRef(s,true)).trim()).join('; ')}
function readingHeads(r,max=3){
  const out=[];
  for(const [b,c1,v1,c2,v2] of segsOf(r))
    for(let c=c1;c<=c2;c++)for(const h of HD[b][c-1]){
      if(h[1]!==1&&b!==PSA)continue;
      const v=h[0]; if((c===c1&&v<v1)||(c===c2&&v>v2))continue;
      if(!out.includes(h[2]))out.push(h[2]);
    }
  return out.slice(0,max).concat(out.length>max?[`+${out.length-max} more`]:[]);
}
if(typeof module!=="undefined")module.exports={initEngine,generate,rebalance,readingLabel,readingHeads,readingLinkQuery,dnOf,isoOf,tracksFor,passageWords};
