// ===== App =====
const $=id=>document.getElementById(id);
const ic=(k,c='ic')=>`<svg class="${c}" aria-hidden="true"><use href="#i-${k}"/></svg>`;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
// ---------- language: English or German ----------
const I18N_READY=true; // German is ready
const LANG=(()=>{if(!I18N_READY)return 'en';try{const v=JSON.parse(localStorage.getItem('brp.lang')||'null');if(v==='de'||v==='en')return v}catch(e){}return /^de\b/i.test(navigator.language||'')?'de':'en'})();
const DEL=LANG==='de';
document.documentElement.lang=LANG;
const MON=DEL?['Jan.','Feb.','März','Apr.','Mai','Juni','Juli','Aug.','Sep.','Okt.','Nov.','Dez.']:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const MONL=DEL?['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember']:['January','February','March','April','May','June','July','August','September','October','November','December'];
const WDN=DEL?['So.','Mo.','Di.','Mi.','Do.','Fr.','Sa.']:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const ymd=dn=>{const d=new Date(dn*DAY);return [d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()]};
const fmtD=(dn,yr)=>{const [y,m,d]=ymd(dn);return DEL?`${WDN[dow(dn)]}, ${d}. ${MON[m]}`+(yr?` ${y}`:''):`${WDN[dow(dn)]}, ${MON[m]} ${d}`+(yr?`, ${y}`:'')};
const fmtS=dn=>{const [y,m,d]=ymd(dn);return DEL?`${d}. ${MON[m]} ${y}`:`${MON[m]} ${d}, ${y}`};
const num=n=>Math.round(n).toLocaleString(DEL?'de-DE':'en-US');
const VERS=[['NKJV','New King James Version'],['NIV','New International Version'],['ESV','English Standard Version'],['KJV','King James Version'],['NLT','New Living Translation'],['NASB','New American Standard Bible'],['CSB','Christian Standard Bible'],['AMP','Amplified Bible'],['MSG','The Message']];
const VERS_DE=[['LUT','Lutherbibel 2017'],['ELB','Elberfelder Bibel'],['SLT','Schlachter 2000'],['HFA','Hoffnung für alle'],['NGÜ','Neue Genfer Übersetzung']];
// a small picture for each reading order: how the readings run through the Bible
const ORDER_PIC=(()=>{const W=b=>`<svg class="opic" viewBox="0 0 120 44" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${b}</svg>`,
  L=(y,x1,x2,c)=>`<path d="M${x1} ${y}H${x2}" style="stroke:var(${c})" stroke-width="5" stroke-linecap="round"/>`;
 return {
  // a shelf of books read left to right
  bible:W([[8,14],[17,20],[26,12],[35,18],[44,22],[53,14],[62,19],[71,16],[80,21]].map(([x,h],i)=>`<rect x="${x}" y="${36-h}" width="7" height="${h}" rx="1.5" style="fill:var(${i%3===0?'--sky':i%3===1?'--ox2':'--teal'})"/>`).join('')+`<path d="M94 26h16m-6-6 6 6-6 6" fill="none" style="stroke:var(--mute)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`),
  // a timeline with events along it
  chrono:W(`<path d="M8 24H112" style="stroke:var(--mute)" stroke-width="2.5" stroke-linecap="round"/>${[[16,'--amber'],[36,'--sky'],[56,'--violet'],[76,'--ok'],[96,'--rose']].map(([x,c],i)=>`<circle cx="${x}" cy="24" r="${i===2?7:5.5}" style="fill:var(${c})"/>`).join('')}`),
  // four streams side by side every day
  mix:W(`${L(9,10,110,'--amber')}${L(18,10,110,'--ok')}${L(27,10,110,'--sky')}${L(36,10,110,'--violet')}`),
  // four streams; New Testament and Psalms go round twice
  mcheyne:W(`${L(9,10,110,'--amber')}${L(18,10,57,'--ok')}${L(18,63,110,'--ok')}${L(27,10,57,'--sky')}${L(27,63,110,'--sky')}${L(36,10,110,'--violet')}`)
 }})();
const STYLES=[['bible','Bible order','Genesis to Revelation, as printed.'],['chrono','Chronological','Events in the order they happened.'],['mix','Daily mix','Old and New Testament, Psalms and Proverbs, every day.'],['mcheyne','M’Cheyne-style','Four streams a day; New Testament and Psalms twice.'],['kids','Bible stories','95 favourite Bible stories, one a day, from Creation to the new heaven and earth. Each story is kept whole and has a child-friendly title. Lovely to read together.'],['kidjesus','Jesus stories','40 stories from the life of Jesus, from the angel’s visit to Mary to Jesus going up to heaven. Short readings, perfect for bedtime.'],['preteen','The big story','164 key readings that walk through the whole Bible story, from Genesis to Revelation, with titles that show where each part fits.'],['preluke','Luke & Acts: Jesus and His church','The life of Jesus in Luke, then the adventure of the early church in Acts. About a chapter a day.'],['preprov','Proverbs for growing up','Wisdom for friends, words, work and choices: one chapter of Proverbs a day for a month.']];
const WPMS=[[110,'Reading with a child'],[130,'Careful, with time to reflect'],[150,'Unhurried (recommended)'],[200,'Average'],[250,'Quick']];
const wpmOpts=v=>(WPMS.some(x=>x[0]===v)?'':`<option value="${v}" selected>Your measured speed (${v} words/min)</option>`)+WPMS.map(([w,l])=>`<option value="${w}"${w===v?' selected':''}>${l} (${w} words/min)</option>`).join('');
const upMin=w=>Math.max(1,Math.ceil(w));
const SNAME={bible:'Bible order',chrono:'Chronological',mix:'Daily mix',mcheyne:'M’Cheyne-style',kids:'Kids: Bible stories',kidjesus:'Kids: Jesus stories',preteen:'Preteens: The big story',preluke:'Preteens: Luke & Acts',preprov:'Preteens: Proverbs'};
const SPANS=[[30,'30 days'],[50,'50 days'],[90,'90 days'],[182,'6 months'],[365,'1 year'],[730,'2 years'],[1095,'3 years']];
const PRESETS=[['Whole Bible',()=>range(0,65)],['Old Testament',()=>range(0,38)],['New Testament',()=>range(39,65)],['Gospels only',()=>range(39,42)],['NT, Psalms & Proverbs',()=>[18,19,...range(39,65)]]];
const CATS=[];
let F, plan=null, plans={}, cur=null, last=null, db=null, uid=null, dl=null, calM=null, tmr=null;
const T0=()=>todayDn();
let saveMode='account';

// ---------- site settings: fill these in ----------
const SITE={
  contactEmail:'',               // dedicated contact address shown on the Contact page; '' hides it
  give:{
    link:'',                     // online giving page (e.g. PayPal, Stripe Payment Link, Ko-fi); '' hides it
    linkLabel:'Give online',
    holder:'',iban:'',bic:'',    // bank transfer details; '' hides them
    reference:'Theora',
    autoAsk:false,               // the automatic "Support it" pop-up is off for now (owner, Dec 2026); Give stays in the footer
    askAfterReadings:14,         // first gentle ask after this many ticked readings (never before someone has used it for a while)
    askEveryDays:30              // then at most once in this many days
  }
};
const payOn=()=>!!(SITE.give.link||SITE.give.iban),giveOn=()=>true;
const SAVE_TXT={browser:'Your plans are saved only in this browser. Download a backup now and then, or create a free account to keep them safe on every device.',
  account:'Saved to your account. Every tick, skip and plan is stored online, so you can sign in on any phone or computer and carry on.',
  saving:'Saving to your account…',
  offline:'Can’t reach the server right now. Your changes are kept on this device and will be saved to your account as soon as you’re back online.'};
function setSave(m){saveMode=m;const n=$('saveNote');if(n)n.textContent=SAVE_TXT[m]}

function toast(m){const t=$('toast');t.textContent=m;t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>t.hidden=true,3200)}
function presetName(books){const k=[...books].sort((a,b)=>a-b).join();const p=PRESETS.find(p=>p[1]().sort((a,b)=>a-b).join()===k);return p?p[0]:null}
function defaults(){
  const t=T0(),[y,m]=ymd(t);
  return {start:m===11?dnOf(y+1,0,1):t,pace:'span',span:365,dow:[1,1,1,1,1,1,1],weLoad:1,minWk:15,minWe:20,wpm:LS.get('brp.mywpm',150)||150,books:range(0,65),style:'bible',mixPs:true,mixPr:true,dPs:false,dPr:false,prMode:'verses',ver:DEL?'LUT':'NKJV',name:''};
}

// ---------- builder ----------
// book info pop-up: author and a short summary for each of the 66 books
const bkLocal=b=>DEL?BOOKS_DE[b]:BOOKS[b][1];
const binfoLabel=b=>DEL?`Über ${BOOKS_DE[b]}`:`About ${BOOKS[b][1]}`;
let binfoBack=null;
function bookInfo(b){
  const I=BINFO[b];if(!I)return;const o=DEL?2:0,box=$('bookBox');
  $('bxCat').textContent=`${T(BOOKS[b][2]==='OT'?'Old Testament':'New Testament')} · ${T(BOOKS[b][3])}`;
  $('bxT').textContent=bkLocal(b);
  $('bxAuL').textContent=DEL?'Verfasser':'Author';$('bxAu').textContent=I[o];
  $('bxSuL').textContent=DEL?'Worum es geht':'What it is about';$('bxSu').textContent=I[o+1];
  const n=NCH(b);$('bxCh').textContent=DEL?`${n} ${n===1?'Kapitel':'Kapitel'}`:`${n} chapter${n===1?'':'s'}`;
  $('bxX').textContent=DEL?'Schließen':'Close';
  binfoBack=document.activeElement;box.hidden=false;$('bxX').focus();
}
// on computers the same info shows as a tooltip while the pointer rests on a book
const HOVER=matchMedia('(hover:hover) and (pointer:fine)');
const binfoOf=el=>{const t=el&&el.closest&&el.closest('[data-book],[data-binfo]');if(!t||!t.closest('#books,.shelf'))return null;return {el:t,b:+(t.dataset.book??t.dataset.binfo)}};
let tipFor=null,tipT=0;
function bookTip(el,b){
  const I=BINFO[b];if(!I)return;const o=DEL?2:0,tip=$('bookTip');tipFor=el;
  tip.innerHTML=`<p class="bxcat">${esc(T(BOOKS[b][2]==='OT'?'Old Testament':'New Testament'))} · ${esc(T(BOOKS[b][3]))}</p><p class="btt">${esc(bkLocal(b))}</p><p class="bta"><b>${DEL?'Verfasser':'Author'}:</b> ${esc(I[o])}</p><p>${esc(I[o+1])}</p>`;
  tip.hidden=false;
  const r=el.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight,vw=innerWidth,vh=innerHeight;
  let x=Math.min(Math.max(8,r.left+r.width/2-w/2),vw-w-8),y=r.bottom+8;if(y+h>vh-8)y=Math.max(8,r.top-h-8);
  tip.style.left=x+'px';tip.style.top=y+'px';
}
function bookTipHide(){clearTimeout(tipT);tipFor=null;const t=$('bookTip');if(t)t.hidden=true}
function bindBookTips(){
  document.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const h=binfoOf(e.target);if(!h){if(tipFor)bookTipHide();return}if(h.el===tipFor)return;clearTimeout(tipT);tipT=setTimeout(()=>bookTip(h.el,h.b),tipFor?0:180)});
  document.addEventListener('focusin',e=>{const h=binfoOf(e.target);if(h&&e.target.matches(':focus-visible'))bookTip(h.el,h.b);else bookTipHide()});
  document.addEventListener('focusout',()=>bookTipHide());
  addEventListener('scroll',bookTipHide,{passive:true});
}
function bookInfoClose(){const box=$('bookBox');if(box.hidden)return;box.hidden=true;if(binfoBack&&binfoBack.isConnected)binfoBack.focus();binfoBack=null}
function buildForm(){
  BOOKS.forEach((b,i)=>{let c=CATS.find(c=>c.n===b[3]);if(!c)CATS.push(c={n:b[3],b:[]});c.b.push(i)});
  $('spanChips').innerHTML=SPANS.map(([d,l])=>`<button class="chip" data-span="${d}">${l}</button>`).join('');
  $('dows').innerHTML=[1,2,3,4,5,6,0].map(i=>`<button class="chip" data-dow="${i}" aria-label="${WDN[i]}">${WDN[i].slice(0,2)}</button>`).join('');
  $('presets').innerHTML=PRESETS.map((p,i)=>`<button class="chip" data-preset="${i}">${p[0]}</button>`).join('');
  $('books').innerHTML=CATS.map((c,ci)=>`<div class="bgrp"><header><span>${esc(c.n)}</span><button data-cat="${ci}">All / none</button></header><div class="chips">${c.b.map(b=>`<span class="bkw"><button class="chip bk" data-book="${b}">${esc(BOOKS[b][1])}</button><button type="button" class="bki" data-binfo="${b}" data-noi18n aria-label="${esc(binfoLabel(b))}" title="${esc(binfoLabel(b))}">i</button></span>`).join('')}</div></div>`).join('');
  document.querySelectorAll('.shelf .sp button').forEach((x,i)=>{x.dataset.binfo=i;x.setAttribute('aria-label',binfoLabel(i));x.title=bkLocal(i)});
  renderQuick();
  $('styles').innerHTML=STYLES.filter(([k])=>!STORY_SRC[k]).map(([k,n,d])=>`<button class="sty" data-style="${k}">${ORDER_PIC[k]||''}<b>${n}</b><span>${d}</span></button>`).join('');
  {const g=(lab,L)=>`<optgroup label="${lab}">`+L.map(([c,n])=>`<option value="${c}">${esc(n)} (${c})</option>`).join('')+'</optgroup>';const en=g('English · BibleGateway',VERS),de=g('Deutsch · bibleserver.com',VERS_DE);$('ver').innerHTML=DEL?de+en:en+de;if(![...VERS,...VERS_DE].some(x=>x[0]===F.ver))$('ver').insertAdjacentHTML('afterbegin',`<option value="${esc(F.ver)}">${esc(F.ver)}</option>`)}
}
function syncForm(){
  $('start').value=isoOf(F.start);
  const isSpan=F.pace==='span';
  $('paceSpan').setAttribute('aria-pressed',isSpan);$('paceMin').setAttribute('aria-pressed',!isSpan);
  $('spanBox').hidden=!isSpan;$('minBox').hidden=isSpan;$('weBox').hidden=!isSpan;
  document.querySelectorAll('[data-span]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.span===F.span));
  $('spanDays').value=F.span;$('endDate').value=isoOf(F.start+F.span-1);
  $('minWk').value=F.minWk;$('minWe').value=F.minWe;document.querySelectorAll('[data-mins]').forEach(b=>b.setAttribute('aria-pressed',String(!isSpan&&+b.dataset.mins===F.minWk&&F.minWk===F.minWe)));$('weLoad').value=String(F.weLoad);if(!(F.wpm>=60&&F.wpm<=450))F.wpm=150;$('wpm').innerHTML=wpmOpts(F.wpm);
  document.querySelectorAll('[data-dow]').forEach(b=>b.setAttribute('aria-pressed',!!F.dow[+b.dataset.dow]));
  const sel=new Set(F.books);
  document.querySelectorAll('[data-book]').forEach(b=>b.setAttribute('aria-pressed',sel.has(+b.dataset.book)));
  const pn=presetName(F.books);
  document.querySelectorAll('[data-preset]').forEach(b=>b.setAttribute('aria-pressed',PRESETS[+b.dataset.preset][0]===pn));
  const ch=F.books.reduce((a,b)=>a+NCH(b),0);
  $('bookCount').textContent=`${F.books.length} of 66 books · ${num(ch)} chapters${pn?'':' · custom selection'}`;
  document.querySelectorAll('[data-style]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.style===F.style));
  const mix=F.style==='mix',ps=mix?F.mixPs:F.dPs,pr=mix?F.mixPr:F.dPr;
  const story=isStory(F);['presets','books','bookCount'].forEach(id=>{const el=$(id);(el.closest('.fld')||el).hidden=story});$('storyNote').hidden=!story;$('styles').hidden=story;$('orderNote').hidden=!story;if(story)$('storyNote').textContent=`This plan follows its own list of ${STORYN[F.style]} readings from across the Bible, so the book choices don’t apply.`;
  $('dailyBox').hidden=F.style==='mcheyne'||story;$('mixPs').checked=!!ps;$('mixPr').checked=!!pr;
  const sel2=new Set(F.books),on=[ps&&sel2.has(PSA)&&'Psalms',pr&&sel2.has(PRO)&&'Proverbs'].filter(Boolean);
  $('prMode').hidden=!(pr&&sel2.has(PRO));$('prMode').value=F.prMode==='chapter'?'chapter':'verses';
  const prTxt=!(pr&&sel2.has(PRO))?'':F.prMode==='chapter'?' Proverbs follows the date (Proverbs 14 on the 14th), so you read it once a month. On the last day of a shorter month you read the remaining chapters.':' Proverbs is read once, a few verses a day, finishing on your last day.';
  $('dailyNote').textContent=(on.length?`${on.join(' and ')} ${on.length>1?'are':'is'} read only in ${on.length>1?'their':'its'} own short daily reading, never again as a full reading in the ${mix?'Old Testament':'main reading'}. Everything finishes by your plan’s last day.`:mix?'Psalms and Proverbs are read as part of the Old Testament.':'Tick these to add a short Psalm or Proverbs reading to every day.')+prTxt;
  $('ver').value=F.ver;$('pname').value=F.name;
  {const qi=quickMatch();document.querySelectorAll('#quick .qb').forEach(b=>b.setAttribute('aria-pressed',b.dataset.custom?qi<0:b.dataset.quick===String(qi)));lanesFit();laneShow('#quick')}
}
function changed(){if(!editing)LS.set('brp.form',F);syncForm();clearTimeout(tmr);tmr=setTimeout(preview,120)}
function preview(){
  last=generate(F,editing?editing.read:null);
  const sum=$('sum'),pv=$('pv'),warn=$('warn');
  if(last.error){sum.innerHTML=`<div><b>—</b><span>${esc(last.error)}</span></div>`;pv.innerHTML='';$('loadbar').innerHTML='';warn.hidden=false;warn.textContent=last.error;$('createBtn').disabled=true;return}
  $('createBtn').disabled=false;
  const P=last.portions,wpm=F.wpm,mins=P.map(p=>p.r.reduce((a,r)=>a+r[1],0)/wpm);
  const wk=[],we=[];P.forEach((p,i)=>(isWE(p.d)?we:wk).push(mins[i]));
  const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0, rm=m=>String(upMin(m));
  const perDay=(we.length&&wk.length&&Math.abs(avg(we)-avg(wk))>1.5)?`${rm(avg(wk))} / ${rm(avg(we))} min`:`${rm(avg(mins))} min`;
  const endD=P[P.length-1].d, hrs=last.total/wpm/60;
  sum.innerHTML=[[num(P.length),'reading days'],[perDay,we.length&&wk.length&&perDay.includes('/')?'a day, weekdays / weekends':'a day on average'],[fmtS(endD),`finish, ${WDN[dow(endD)]}`],[hrs<1?`${Math.round(hrs*60)} min`:`${num(hrs)} h`,'of reading in all']].map(([b,s])=>`<div><b>${b}</b><span>${s}</span></div>`).join('');
  // load bars
  const n=Math.min(P.length,140),step=P.length/n,mx=Math.max(...mins);
  let bars='';for(let i=0;i<n;i++){const a=Math.floor(i*step),z=Math.max(a+1,Math.floor((i+1)*step));let s=0;for(let k=a;k<z;k++)s+=mins[k];const v=s/(z-a);bars+=`<i class="${step===1&&isWE(P[a].d)?'we':''}" style="height:${Math.max(3,v/mx*100)}%"></i>`}
  $('loadbar').innerHTML=bars;$('loadNote').textContent=step===1?'Each bar is one reading day; its height is the reading time.':`Each bar is about ${Math.round(step)} reading days; its height is the average reading time.`;
  const iMax=mins.indexOf(mx),iMin=mins.indexOf(Math.min(...mins));
  $('loadLegend').textContent=`Longest day ${rm(mx)} min (${P[iMax].r.map(readingLabel).join('; ')}). Shortest ${rm(mins[iMin])} min.`+(step===1&&we.length?' Gold bars are weekends.':'');
  const w=[];
  if(F.pace==='span'){const days=readingDays(F,1).days.length;if(P.length<days)w.push(`Your selection only fills ${P.length} of ${days} reading days, so some days are left empty.`)}
  if(avg(mins)<2)w.push('Portions are very short, so many readings are only a few verses.');
  if(avg(mins)>90)w.push('That is a lot of reading each day. A longer timeline might be kinder.');
  if(F.pace==='minutes'&&P.length>=3650)w.push('At that pace this would take more than ten years; it stops at ten.');
  warn.hidden=!w.length;warn.textContent=w.join(' ');
  pv.innerHTML=P.slice(0,7).map(p=>`<div class="r"><div><b>${fmtD(p.d)}</b></div><div>${p.r.map(r=>`<div>${last.tracks.length>1?`<span class="tr">${esc(last.tracks[r[0]])}</span>`:''}${esc(readingLabel(r))}<small>${esc(headsFor(r,F,3).join(' · '))}</small></div>`).join('')}</div><div class="small">${rm(p.r.reduce((a,r)=>a+r[1],0)/wpm)} min</div></div>`).join('');
  $('createNote').textContent=`${num(P.length)} days of readings, ticked off one by one.`;
}

// ready-made plans: [label (also the plan's name), short description, settings, picture, group]
const QUICK=[
 ['Bible in a year','The whole Bible, Genesis to Revelation, in Bible order.',{style:'bible',books:range(0,65),pace:'span',span:365},'year','all'],
 ['Chronological year','The whole Bible in the order the events happened.',{style:'chrono',books:range(0,65),pace:'span',span:365},'chrono','all'],
 ['Daily mix in a year','Old and New Testament, a Psalm and a few Proverbs every day.',{style:'mix',books:range(0,65),pace:'span',span:365},'mix','all'],
 ['M’Cheyne in a year','Four short readings a day, in four streams through the Bible.',{style:'mcheyne',books:range(0,65),pace:'span',span:365},'mcheyne','all'],
 ['Gospels in 30 days','Matthew, Mark, Luke and John: the life of Jesus.',{style:'bible',books:range(39,42),pace:'span',span:30,dPs:false,dPr:false},'gospels','all'],
 ['New Testament in 90 days','Matthew to Revelation in three months.',{style:'bible',books:range(39,65),pace:'span',span:90,dPs:false,dPr:false},'nt','all'],
 ['Psalms & Proverbs in 30 days','A month of prayer and wisdom.',{style:'bible',books:[18,19],pace:'span',span:30,dPs:false,dPr:false},'psprov','all'],
 ['Kids: Bible stories','95 favourite stories, one a day, from Creation to the new heaven and earth.',{style:'kids'},'kids','kids'],
 ['Kids: Jesus stories','40 stories from the life of Jesus. Short and perfect for bedtime.',{style:'kidjesus'},'kidjesus','kids'],
 ['Preteens: The big story','164 readings that walk through the whole Bible story.',{style:'preteen'},'preteen','pre'],
 ['Preteens: Luke & Acts','Jesus, then the early church: about a chapter a day.',{style:'preluke'},'preluke','pre'],
 ['Preteens: Proverbs for growing up','Wisdom for friends, words, work and choices, for a month.',{style:'preprov'},'preprov','pre'],
];
const QGROUPS=[['all','Read through the Bible'],['kids','For kids (ages 6–9)'],['pre','For preteens (ages 10–13)']];
const qShort=l=>l.replace(/^(Kids|Preteens): /,'');
function qLen(s){if(STORY_SRC[s.style])return `${STORYN[s.style]} ${s.style==='kids'||s.style==='kidjesus'?'stories':'readings'}`;return (SPANS.find(x=>x[0]===s.span)||[0,`${s.span} days`])[1]}
// the picture for any plan's settings
function artFor(s){if(!s)return'custom';const st=s.style;if(['kids','kidjesus','preteen','preluke','preprov','chrono','mix','mcheyne'].includes(st))return st;
  const b=s.books||[],eq=a=>b.length===a.length&&a.every(x=>b.includes(x));if(eq(range(39,42)))return'gospels';if(eq([18,19]))return'psprov';if(eq(range(39,65)))return'nt';return b.length>=60?'year':'custom'}
// the plan gallery: "Build your own" first, then one sideways-scrolling row (swimlane) per group of ready-made plans
function galleryHtml(where){
  const card=(i,l,d,len,art)=>`<button type="button" class="qb pc" data-quick="${i}" aria-pressed="false"><span class="pa">${ART[art]}</span><span class="pt"><b>${esc(T(qShort(l)))}</b><small>${esc(T(len))}</small><span>${esc(T(d))}</span></span></button>`;
  const byo=`<button type="button" class="qb byo" data-custom="1" aria-pressed="false"><span class="pa">${ART.custom}</span><span class="pt"><b>${esc(T('Build your own'))}</b><span>${esc(T('Choose your timeline, your books and your order, at any length and pace.'))}</span><em>${esc(T('Start building'))}</em></span></button>`;
  const lane=([g,h])=>{const its=QUICK.map((q,i)=>[q,i]).filter(([q])=>q[4]===g);
    return `<section class="lane"><div class="lh"><h4>${esc(T(h))}</h4><span class="lc">${esc(T(its.length+' plans'))}</span><span class="la"><button type="button" class="lbtn" data-lane="-1" aria-label="${esc(T('Scroll back'))}">‹</button><button type="button" class="lbtn" data-lane="1" aria-label="${esc(T('Scroll on'))}">›</button></span></div><div class="lrow">${its.map(([[l,d,s,a],i])=>card(i,l,d,qLen(quickFull(s)),a)).join('')}</div></section>`};
  return `<h3 class="gh">${esc(T('Your own'))}</h3>${byo}<h3 class="gh">${esc(T('Ready-made plans'))}</h3>${QGROUPS.map(lane).join('')}`;
}
// show arrows only where a row is wider than the screen, and keep the chosen card in view
function lanesFit(){document.querySelectorAll('.lane').forEach(l=>{const r=l.querySelector('.lrow');l.classList.toggle('ovf',r.scrollWidth>r.clientWidth+4)})}
function laneShow(scope){document.querySelectorAll(scope+' .lrow .pc[aria-pressed=true]').forEach(c=>{const r=c.parentElement;if(c.offsetLeft<r.scrollLeft||c.offsetLeft+c.offsetWidth>r.scrollLeft+r.clientWidth)r.scrollLeft=c.offsetLeft-16})}
addEventListener('resize',()=>lanesFit());
function renderQuick(){renderFinder();const q=$('quick');if(q)q.innerHTML=galleryHtml('b');const a=$('aGal');if(a)a.innerHTML=galleryHtml('a');markPick();requestAnimationFrame(lanesFit)}
// sign-in page: remember the plan someone picked, and have it ready once they are in
function markPick(){const pk=LS.get('brp.pick',null);document.querySelectorAll('#aGal .qb').forEach(b=>b.setAttribute('aria-pressed',pk!==null&&String(pk)===(b.dataset.custom?'custom':b.dataset.quick)));
  const n=$('aPick');if(!n)return;n.hidden=pk===null;if(pk!==null)n.textContent=pk==='custom'?'Sign in, create an account or try without one, then build your own plan.':`You picked “${T(qShort(QUICK[+pk][0]))}”. Sign in, create an account or try without one, and it will be ready to start.`}
// start page: picking a plan starts it straight away, no account needed (an account can come later)
function pickPlan(k){LS.set('brp.pick',k);markPick();startGuest()}
function startGuest(){guest=true;LS.set('brp.guest',1);plans=LS.get('brp.plans',{});cur=LS.get('brp.plans.cur',null);renderAcct();show('plan');window.scrollTo(0,0)}
function showSignIn(focus=true){const c=$('signInSec');if(!c)return;c.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});if(focus)setTimeout(()=>$('aEmail').focus({preventScroll:true}),350)}
// the three big doors on the start page
const FINDER=[[0,'Whole Bible','A year, Genesis to Revelation'],[4,'New believers','Meet Jesus in the Gospels, 30 days'],[7,'Kids & families','Bible stories, one a day']];
function renderFinder(){const f=$('fTiles');if(!f)return;f.innerHTML=FINDER.map(([i,l,d])=>`<button type="button" class="ftile" data-quick="${i}"><span class="fpa">${ART[QUICK[i][3]]}</span><span class="ftx"><b>${esc(T(l))}</b><span>${esc(T(d))}</span></span></button>`).join('')}
function usePick(){const pk=LS.get('brp.pick',null);if(pk===null)return;LS.set('brp.pick',null);editing=null;if(pk==='custom'){leaveStory();setTimeout(()=>{const s=$('stepsTop');if(s)s.scrollIntoView({behavior:'smooth'})},300);return}if(QUICK[+pk])applyQuick(+pk)}
// the plan-shaping settings a Quick start sets; the rest (start date, reading days, pace, version) stay yours
const QKEYS=['style','books','pace','span','dPs','dPr','mixPs','mixPr','prMode'];
function quickFull(s){const d=defaults(),o={};QKEYS.forEach(k=>o[k]=k in s?s[k]:d[k]);if(STORY_SRC[o.style]){o.pace='span';o.span=spanForDays(STORYN[o.style])}return o}
// which ready-made plan (if any) the current settings still match
function quickMatch(f=F){return QUICK.findIndex(([,,s])=>{const q=quickFull(s);
  if(f.style!==q.style||f.pace!==q.pace||f.span!==q.span)return false;if(STORY_SRC[q.style])return true;
  if(f.books.length!==q.books.length||!q.books.every(b=>f.books.includes(b)))return false;
  if(q.style==='mix')return !!f.mixPs===!!q.mixPs&&!!f.mixPr===!!q.mixPr;
  if(q.style==='mcheyne')return true;
  return !!f.dPs===!!q.dPs&&!!f.dPr===!!q.dPr})}
function applyQuick(i){
  const [l,n,s]=QUICK[i];const was=isStory(F);Object.assign(F,quickFull(s));
  if(isStory(F))F.wpm=110;else if(was&&F.wpm===110)F.wpm=LS.get('brp.mywpm',150)||150;
  F.name='';changed();
  toast(l+' is set up. Check the summary, then create it.');
}
// "Build your own" after a story plan: go back to a normal plan so books and order can be chosen again
function leaveStory(){if(!isStory(F))return;const d=defaults();F.style=d.style;F.books=d.books;F.pace='span';F.span=d.span;if(F.wpm===110)F.wpm=LS.get('brp.mywpm',150)||150;F.name='';changed()}
function spanForDays(n){let k=0,d=F.start;for(;d<F.start+3653;d++){if(dayWeight(F,d)>0&&++k>=n)break}return d-F.start+1}
const headsFor=(r,s,n=3)=>{if(isStory(s)){const t=storyTitles(r,s.style).filter(Boolean);if(t.length)return t}return DEL?[]:readingHeads(r,n)};
function autoName(plain){
  if(!plain){const qi=quickMatch();if(qi>=0)return T(QUICK[qi][0])}
  if(isStory(F)){const sp=F.pace==='span'?(SPANS.find(s=>s[0]===F.span)||[0,`${F.span} days`])[1]:`${F.minWk} min a day`;return T(`${SNAME[F.style]} · ${sp}`)}
  const pn=presetName(F.books)||'Custom selection';
  const sp=F.pace==='span'?(SPANS.find(s=>s[0]===F.span)||[0,`${F.span} days`])[1]:`${F.minWk} min a day`;
  const ex=F.style!=='mix'&&F.style!=='mcheyne'?[F.dPs&&'daily Psalm',F.dPr&&'daily Proverbs'].filter(Boolean):[];
  return T(pn)+' · '+T(SNAME[F.style])+(ex.length?' + '+ex.map(T).join(' & '):'')+' · '+T(sp);
}
// ---------- edit a plan: keep what was read, re-plan the rest ----------
let editing=null;
const COSMETIC=['name','ver'];
function readSetOf(p){const s=new Set();let n=0;
  for(const q of p.portions)q.r.forEach((r,i)=>{if(!q.x[i])return;n++;for(let k=2;k<r.length;k+=5){const [b,c1,v1,c2,v2]=r.slice(k,k+5);for(let c=c1;c<=c2;c++){const a=c===c1?v1:1,z=c===c2?v2:NV(b,c);for(let v=a;v<=z;v++)s.add(b+':'+c+':'+v)}}});
  return {s,n}}
function startEdit(id){
  const p=plans[id];if(!p)return;const t=T0(),{s,n}=readSetOf(p),tot=p.portions.reduce((a,q)=>a+q.r.length,0);
  F=Object.assign(defaults(),JSON.parse(JSON.stringify(p.s)));const wasAuto=autoName()===p.name||autoName(1)===p.name;F.name=wasAuto?'':p.name;
  const started=n>0||t>=p.s.start;
  if(started){const from=Math.max(t,p.s.start);F.span=Math.max(1,(F.start+F.span)-from);F.start=from}
  editing={id,read:s,n,tot,started};
  show('new');window.scrollTo(0,0);
}
// Advanced settings start folded for a ready-made plan, and open for your own or an edited custom plan
function advSync(){const a=$('advBox');if(a)a.open=quickMatch(F)<0}
function setBuilderMode(){if($('quickBox'))$('quickBox').hidden=!!editing;
  const ed=!!editing;
  $('bTitle').textContent=ed?'Edit your plan':'Build your Bible reading plan';
  $('editNote').hidden=!ed;$('editCancel').hidden=!ed;
  $('createBtn').textContent=ed?'Save changes':'Create my plan';
  $('startL').textContent=ed&&editing.started?'Continue from':'Start date';
  if(ed)$('editNote').textContent=editing.n?`You have read ${editing.n} of ${editing.tot} readings. They stay ticked. Only what you haven’t read yet is planned again with the settings below${editing.started?', starting from the date you choose':''}.`:'Nothing is ticked yet, so the whole plan is made again with the settings below.';
}
function applyEdit(){
  track('plan_edit');
  const old=plans[editing.id];if(!old){editing=null;return}
  const sameCore=Object.keys(F).every(k=>COSMETIC.includes(k)||JSON.stringify(F[k])===JSON.stringify(old.s[k]));
  if(sameCore){old.name=F.name.trim()||old.name;old.s.ver=F.ver;persist(old);editing=null;cur=old.id;show('plan');toast('Plan updated');return}
  const sel=new Set(F.books),tracks=last.tracks.slice(),hist=[];
  for(const q of old.portions){const r=[],x=[];
    q.r.forEach((rd,i)=>{if(!q.x[i])return;let inSel=false;for(let k=2;k<rd.length;k+=5)if(sel.has(rd[k]))inSel=true;if(!inSel)return;
      const nm=old.tracks[rd[0]]||'Reading';let ti=tracks.indexOf(nm);if(ti<0){tracks.push(nm);ti=tracks.length-1}
      const c=rd.slice();c[0]=ti;r.push(c);x.push(q.x[i])});
    if(r.length)hist.push({d:q.d,r,x})}
  const P=hist.concat(last.portions).sort((a,b)=>a.d-b.d);let c=0;const pc=[];
  for(const p of P){c+=p.r.reduce((s,r)=>s+r[1],0);pc.push(p.d,c)}
  const ns=JSON.parse(JSON.stringify(F)),st=Math.min(F.start,P[0].d);ns.span=Math.max(1,(F.start+F.span)-st);ns.start=st;
  Object.assign(old,{name:F.name.trim()||autoName(),s:ns,tracks,portions:P,pc,end:last.portions[last.portions.length-1].d,total:c,skipped:(old.skipped||[]).filter(d=>d<F.start)});
  const kept=hist.reduce((s,q)=>s+q.r.length,0);
  persist(old);editing=null;cur=old.id;navSel='today';show('plan');window.scrollTo(0,0);
  toast(kept?`Plan updated. Your ${kept} finished reading${kept>1?'s':''} stay ticked.`:'Plan updated');
}
function createPlan(){
  clearTimeout(tmr);preview();
  if(!last||last.error)return;
  if(editing)return applyEdit();
  const P=last.portions;let c=0;const pc=[];
  for(const p of P){c+=p.r.reduce((a,r)=>a+r[1],0);pc.push(p.d,c)}
  const id='p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  plan={id,name:F.name.trim()||autoName(),s:JSON.parse(JSON.stringify(F)),tracks:last.tracks,portions:P,skipped:[],pc,end:P[P.length-1].d,total:last.total,created:T0(),u:Date.now()};
  // a brand-new plan opens quietly: no Theora bubble on top of the first reading
  if(!LS.get('brp.angelDay',0))LS.set('brp.angelDay',T0());
  plans[id]=plan;cur=id;persist(plan);track('plan_create');if(quickMatch(F)>=0)track('plan_quick');if(isStory(F))track('plan_story');trackPlanChoice(F,P);navSel='today';show('plan');window.scrollTo(0,0);toast('Plan created');
}

// ---------- storage (online: Supabase) ----------
const SB_URL='https://zexpezpcexmlfkikbyjl.supabase.co',SB_KEY='sb_publishable_19wO-fPOGZYB_mT85PXbGQ_9jCTFwL2';
let sb=null,me=null,guest=false,saving=false;const dirty=new Set();
const K=()=>me?'brp.u.'+me.id:'brp.plans';
function synced(){return new Set(LS.get(K()+'.sy',[]))}
function saveLocal(){LS.set(K(),plans);LS.set(K()+'.cur',cur)}
// Every change (new plan, tick, untick, skip, rename) lands here; signed-in changes are written to the database
function persist(p){p.u=Date.now();plans[p.id]=p;saveLocal();if(me){publishSoon();dirty.add(p.id);setSave('saving');clearTimeout(persist.t);persist.t=setTimeout(pushDirty,600)}}
async function pushDirty(){
  if(!me||saving||!dirty.size)return;saving=true;
  const ids=[...dirty].filter(id=>plans[id]);dirty.clear();
  try{
    if(ids.length){
      const rows=ids.map(id=>({user_id:me.id,id,data:plans[id],updated_at:new Date(plans[id].u||Date.now()).toISOString()}));
      const {error}=await sb.from('plans').upsert(rows,{onConflict:'user_id,id'});if(error)throw error;
      const s=synced();ids.forEach(i=>s.add(i));LS.set(K()+'.sy',[...s]);
    }
    setSave('account');
  }catch(e){ids.forEach(i=>dirty.add(i));setSave('offline');clearTimeout(pushDirty.t);pushDirty.t=setTimeout(pushDirty,20000)}
  saving=false;if(dirty.size)pushDirty();
}
async function cloudDelete(id){
  dirty.delete(id);const s=synced();s.delete(id);LS.set(K()+'.sy',[...s]);
  if(me){const {error}=await sb.from('plans').delete().eq('id',id);if(error)toast('Could not delete it online. Please try again.')}
}
async function loadCloud(){
  plans=LS.get(K(),{});cur=LS.get(K()+'.cur',null);
  const {data,error}=await sb.from('plans').select('id,data');
  if(error){setSave('offline');return}
  const seen=new Set(),s=synced();
  for(const row of data){seen.add(row.id);const v=row.data;if(!v||!v.id)continue;const l=plans[v.id];
    if(!l||(v.u||0)>=(l.u||0))plans[v.id]=v;else dirty.add(v.id);s.add(v.id)}
  for(const k of Object.keys(plans))if(!seen.has(k)){if(s.has(k)){delete plans[k];s.delete(k)}else dirty.add(k)}
  LS.set(K()+'.sy',[...s]);saveLocal();
  if(!plans[cur])cur=newest();
  setSave('account');pushDirty();publishSoon();
}
const newest=()=>{const a=Object.values(plans).sort((a,b)=>(b.u||0)-(a.u||0));return a[0]?a[0].id:null};

// ---------- account ----------
// Eye button beside each password box: shows or hides what was typed.
function pwShow(b,on){
  const i=$(b.getAttribute('aria-controls'));i.type=on?'text':'password';
  b.setAttribute('aria-label',T(on?'Hide password':'Show password'));
  b.querySelector('use').setAttribute('href',on?'#i-eyeoff':'#i-eye');
}
function pwHide(){document.querySelectorAll('.pweye').forEach(b=>pwShow(b,false))}
function authMsg(t,err){const m=$('aMsg');m.textContent=t;m.className=err?'err':'ok';m.hidden=!t}
function authTab(t){
  authTab.cur=t;
  document.querySelectorAll('[data-atab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.atab===t));
  $('aConsent').hidden=t!=='up';$('aNames').hidden=t!=='up';$('aPwF').hidden=t==='reset';pwHide();$('aPwL').hidden=t==='reset';$('aForgot').hidden=t!=='in';
  $('aPw').autocomplete=t==='up'?'new-password':'current-password';
  $('aGo').textContent=t==='up'?'Create account':t==='reset'?'Send reset link':'Sign in';
  $('aH').textContent=t==='up'?'Create your free account':t==='reset'?'Reset your password':'Welcome back';
  authMsg('');
}
let tsWidget=null;
window.onTurnstileLoad=function(){try{tsWidget=window.turnstile.render('#aCaptcha',{sitekey:'0x4AAAAAAG0YLPWmeKYEi4xG'})}catch(e){}};
function captchaToken(){try{return(window.turnstile&&tsWidget!=null)?window.turnstile.getResponse(tsWidget)||'':''}catch(e){return''}}
function captchaReady(){return window.turnstile&&tsWidget!=null}
function captchaReset(){try{if(captchaReady())window.turnstile.reset(tsWidget)}catch(e){}}
async function authSubmit(){
  const email=$('aEmail').value.trim(),pw=$('aPw').value,t=authTab.cur,back=location.origin+location.pathname;
  if(!/^\S+@\S+\.\S+$/.test(email))return authMsg('Please enter a valid email address.',1);
  if(t!=='reset'&&pw.length<8)return authMsg('The password needs at least 8 characters.',1);
  const fn=$('aFn').value.trim().slice(0,40),ln=$('aLn').value.trim().slice(0,60);
  if(t==='up'&&!fn)return authMsg('Please enter your first name.',1);
  if(t==='up'&&!$('aOk').checked)return authMsg('Please agree to the privacy notice to create an account.',1);
  const ct=captchaToken();
  $('aGo').disabled=true;
  try{
    if(t==='up'){
      const {data,error}=await sb.auth.signUp({email,password:pw,options:{emailRedirectTo:back,captchaToken:ct,data:{first_name:fn,last_name:ln,privacy_accepted:new Date().toISOString()}}});
      if(error)throw error;
      track('signup');flushTrack();
      if(!data.session)authMsg('Almost done: we sent you an email. Click the link in it to confirm your account, then sign in here.');
    }else if(t==='in'){
      const {error}=await sb.auth.signInWithPassword({email,password:pw,options:{captchaToken:ct}});
      if(error)throw error;
    }else{
      const {error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:back,captchaToken:ct});
      if(error)throw error;
      authMsg('If an account exists for that email, a reset link is on its way.');
    }
  }catch(e){
    const m=String(e&&e.message||'');
    authMsg(/confirm/i.test(m)?'Please confirm your email first: click the link we sent you.':/invalid login/i.test(m)?'That email and password don’t match.':/registered|exists/i.test(m)?'There is already an account with this email. Try signing in.':/captcha/i.test(m)?'The security check didn’t go through. Please try again.':/rate|too many/i.test(m)?'Too many tries. Please wait a few minutes and try again.':'Something went wrong: '+m,1);
  }
  captchaReset();
  $('aGo').disabled=false;
}
async function setNewPw(){
  const pw=$('nPw').value;if(pw.length<8){$('nMsg').textContent='At least 8 characters, please.';return}
  const {error}=await sb.auth.updateUser({password:pw});
  if(error){$('nMsg').textContent='Could not change it: '+error.message;return}
  $('pwBox').hidden=true;pwHide();toast('Password changed');
}
function renderAcct(){const l=$('navAcctL');if(l)l.textContent=me?'Account':'Sign in';
  const b=$('navAcct');if(b){if(me){b.setAttribute('aria-haspopup','menu');b.setAttribute('aria-controls','amList');b.setAttribute('aria-expanded',String(amIsOpen()))}else{amHide();['aria-haspopup','aria-controls','aria-expanded'].forEach(a=>b.removeAttribute(a))}}}
// ---------- Account quick menu ----------
// Signed in, the Account tab opens a small menu (settings, download, contact, and a clear Sign out)
// instead of jumping straight to the Account page. Arrow keys move, Escape or Tab closes it.
const NARROW=matchMedia('(max-width:860px)');
const amItems=()=>[...document.querySelectorAll('#amList [role=menuitem]:not([hidden])')];
const amIsOpen=()=>{const m=$('acctMenu');return !!m&&!m.hidden};
function amPlace(){
  const m=$('acctMenu'),r=$('navAcct').getBoundingClientRect(),vw=document.documentElement.clientWidth;
  m.classList.toggle('mob',NARROW.matches);m.style.top=m.style.bottom=m.style.right='';
  m.style.right=Math.max(8,vw-r.right)+'px';
  if(NARROW.matches)m.style.bottom=(window.innerHeight-r.top+8)+'px';
  else m.style.top=(r.bottom+window.scrollY+6)+'px';
}
function amShow(focus=0){
  if(!me)return;const md=me.user_metadata||{},nm=[md.first_name,md.last_name].filter(Boolean).join(' ');
  $('amName').textContent=nm||me.email||'';$('amEmail').textContent=nm?(me.email||''):'';$('amEmail').hidden=!nm;
  $('amAdmin').hidden=!isAdmin;  $('acctMenu').hidden=false;$('navAcct').setAttribute('aria-expanded','true');amPlace();
  const it=amItems();if(focus!=null&&it.length)it[(focus+it.length)%it.length].focus();
}
function amHide(back){const m=$('acctMenu');if(!m||m.hidden)return;m.hidden=true;const b=$('navAcct');if(b&&me)b.setAttribute('aria-expanded','false');if(back&&b)b.focus()}
function amKeys(e){
  const it=amItems(),i=it.indexOf(document.activeElement);
  const go=n=>{e.preventDefault();it[(n+it.length)%it.length].focus()};
  if(e.key==='ArrowDown')go(i+1);else if(e.key==='ArrowUp')go(i-1);else if(e.key==='Home')go(0);else if(e.key==='End')go(it.length-1);
  else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();amHide(true)}
  else if(e.key==='Tab')amHide();
}
function guestOffer(){
  const g=LS.get('brp.plans',{}),n=Object.keys(g).length,box=$('moveBox');
  if(!me||!n){box.hidden=true;return}
  box.hidden=false;$('moveTxt').textContent=`This browser has ${n} plan${n>1?'s':''} made without an account.`;
}
function moveGuest(){
  const g=LS.get('brp.plans',{});for(const p of Object.values(g)){plans[p.id]=p;persist(p)}
  LS.set('brp.plans',{});LS.set('brp.plans.cur',null);$('moveBox').hidden=true;if(!cur)cur=newest();show();toast('Plans moved to your account');
}
async function deleteAccount(){
  const {error}=await sb.rpc('delete_my_account');
  if(error){toast('Could not delete the account: '+error.message);return}
  const k=K();try{localStorage.removeItem(k);localStorage.removeItem(k+'.cur');localStorage.removeItem(k+'.sy')}catch(e){}
  await sb.auth.signOut();toast('Your account and all its plans are deleted.');
}
async function onAuth(session){
  const was=me&&me.id;me=session?session.user:null;
  if((me&&me.id)===was){renderGreet();return}
  admData=null;checkAdmin();if(me){track('visit');if(DEL)track('visit_de')}
  if(me){guest=false;LS.set('brp.guest',0);adoptAccountTheme();await loadCloud()}
  else{plans=guest?LS.get('brp.plans',{}):{};cur=guest?LS.get('brp.plans.cur',null):null}
  plan=null;view=bootView||'plan';bootView=null;navSel='today';renderAcct();show();guestOffer();handlePending();
}

// ---------- together: groups & accountability partners ----------
let G={groups:[],members:[],partners:[],invites:[],prog:{},loaded:false,err:false};
const appUrl=()=>location.origin+'/';
function shareName(){const md=me&&me.user_metadata||{};return String(md.share_name||[md.first_name,String(md.last_name||'').slice(0,1)].filter(Boolean).join(' ')||String(me&&me.email||'').split('@')[0]||'Reader').trim().slice(0,60)}
function sharedPlanId(){const md=me&&me.user_metadata||{};if(md.share_plan==='none')return null;if(md.share_plan&&plans[md.share_plan])return md.share_plan;return newest()}
// small summary only: totals and, per day for the last ~120 days and next week, how many readings were due and done
function progressData(p){
  const t=T0(),from=Math.max(p.s.start,t-120),to=t+7,map=new Map(),ticks=new Set();
  let tw=0,dw=0,due=0,dueDone=0,last=0;
  for(const q of p.portions)q.r.forEach((r,i)=>{const x=q.x[i];tw+=r[1];if(x){dw+=r[1];ticks.add(x);if(x>last)last=x}
    if(q.d<=t){due++;if(x)dueDone++}
    if(q.d>=from&&q.d<=to){const m=map.get(q.d)||[q.d,0,0];m[1]++;if(x)m[2]++;map.set(q.d,m)}});
  const st=lampCalc(p).cur;
  return {v:1,start:p.s.start,end:p.portions.length?p.portions[p.portions.length-1].d:p.end,tw,dw,due,dueDone,last,streak:st,upd:t,series:[...map.values()].sort((a,b)=>a[0]-b[0])};
}
let lastPub='';
function publishSoon(){if(!me)return;clearTimeout(publishSoon.t);publishSoon.t=setTimeout(publishProgress,1500)}
async function publishProgress(){
  if(!me||!sb)return;
  const pid=sharedPlanId(),p=pid&&plans[pid];
  const row={user_id:me.id,display_name:shareName(),plan_name:p?p.name.slice(0,80):null,data:p?progressData(p):{v:1,none:true},updated_at:new Date().toISOString()};
  const key=JSON.stringify([row.display_name,row.plan_name,row.data]);if(key===lastPub)return;
  const {error}=await sb.from('progress').upsert(row,{onConflict:'user_id'});if(!error)lastPub=key;
}
function pstats(d){
  if(!d||d.none||!d.tw)return null;
  const t=T0(),S=new Map((d.series||[]).map(x=>[x[0],x]));
  const td=S.get(t)||[t,0,0],w0=t-((dow(t)+6)%7),week=[];let wd=0,wn=0;
  for(let x=w0;x<w0+7;x++){const s=S.get(x)||[x,0,0];week.push({d:x,due:s[1],done:s[2]});wd+=s[1];wn+=s[2]}
  let due=d.due||0,dd=d.dueDone||0;for(const s of d.series||[])if(s[0]>d.upd&&s[0]<=t){due+=s[1];dd+=s[2]}
  return {today:{due:td[1],done:td[2]},week,wdue:wd,wdone:wn,overall:d.dw/d.tw*100,sched:due?dd/due*100:100,behind:Math.max(0,due-dd),streak:d.last>=t-1?d.streak||0:0,last:d.last||0};
}
const pct=n=>(n>0&&n<1?'<1':Math.round(n))+'%';
function lastTxt(l){const t=T0();if(!l)return 'not started yet';if(l>=t)return 'last ticked today';if(l===t-1)return 'last ticked yesterday';return `last ticked ${fmtD(l)}`}
async function loadTogether(){
  if(!me||!sb)return;
  const [g,m,p,i,pr]=await Promise.all([sb.from('groups').select('id,name,code,owner'),sb.from('group_members').select('group_id,user_id,role'),sb.from('partners').select('a,b'),sb.from('partner_invites').select('code,expires_at'),sb.from('progress').select('user_id,display_name,plan_name,data')]);
  G.err=!!(g.error||m.error||p.error||pr.error);
  G.groups=g.data||[];G.members=m.data||[];G.partners=p.data||[];G.invites=i.data||[];G.prog={};(pr.data||[]).forEach(r=>G.prog[r.user_id]=r);G.loaded=true;
  if(view==='together')renderTogether();
}
function nameOf(uid){const r=G.prog[uid];return r&&r.display_name||'A member'}
let tgTab='groups',openGroup=null;
// per-day due/done for one person from their shared summary
function seriesMap(d){return new Map(((d&&d.series)||[]).map(x=>[x[0],x]))}
function miniCal(d){
  const t=T0(),S=seriesMap(d),w0=t-((dow(t)+6)%7)-21;let h='';
  for(let x=w0;x<w0+28;x++){const s=S.get(x)||[x,0,0],c=x>t?'fut':!s[1]?'rest':s[2]>=s[1]?'full':s[2]?'part':'miss';h+=`<i class="${c}${x===t?' now':''}" title="${fmtD(x)}: ${s[2]} of ${s[1]}"></i>`}
  return `<div class="cal4" aria-label="Last 4 weeks">${['M','T','W','T','F','S','S'].map(l=>`<b>${l}</b>`).join('')}${h}</div>`;
}
function partnerCard(uid){
  const r=G.prog[uid],s=r&&pstats(r.data),n=esc(nameOf(uid));
  const head=`<div class="tc-h"><b>${n}</b><button class="btn tiny" data-unpartner="${esc(uid)}">Remove</button></div>`;
  if(!s)return `<div class="tcard">${head}<p class="small">${r&&r.data&&r.data.none?'Doesn’t share a plan right now.':'No progress shared yet.'}</p></div>`;
  const td=s.today.due?`${s.today.done} of ${s.today.due}`:'Rest';
  return `<div class="tcard">${head}<p class="small" style="margin:-4px 0 0">${esc(r.plan_name||'')}</p>
    <div class="tstats"><div><span>Today</span><b>${td}</b></div><div><span>This week</span><b>${s.wdone} of ${s.wdue}</b></div><div><span>Overall</span><b>${pct(s.overall)}</b></div></div>
    <div class="pb"><i style="width:${Math.min(100,s.overall)}%"></i></div>
    <p class="small" style="margin:0">${s.behind?`<span class="lt">${s.behind} reading${s.behind>1?'s':''} behind</span>`:'On schedule'} · ${lastTxt(s.last)}${s.streak>1?` · ${s.streak}-day streak`:''}</p>
    <p class="small" style="margin:6px 0 -4px">Last 4 weeks</p>${miniCal(r.data)}
    <p class="legend4"><i class="full"></i>done <i class="part"></i>part <i class="miss"></i>missed <i class="rest"></i>no reading</p></div>`;
}
function groupStats(g){
  const ms=G.members.filter(m=>m.group_id===g.id),t=T0();
  // your own numbers come straight from this device, so the group view never lags behind your last tick
  const mineNow=()=>{const pid=sharedPlanId(),p=pid&&plans[pid];return p?{data:progressData(p)}:null};
  const sh=ms.map(m=>{const r=me&&m.user_id===me.id&&G.prog[m.user_id]?mineNow()||G.prog[m.user_id]:G.prog[m.user_id];return r&&pstats(r.data)?{uid:m.user_id,st:pstats(r.data),S:seriesMap(r.data)}:null}).filter(Boolean);
  const avg=k=>sh.length?sh.reduce((a,x)=>a+x.st[k],0)/sh.length:0;
  const days=[];for(let d=t-27;d<=t;d++){let due=0,done=0,comp=0,had=0;for(const x of sh){const s=x.S.get(d);if(s&&s[1]){had++;due+=s[1];done+=Math.min(s[2],s[1]);if(s[2]>=s[1])comp++}}days.push({d,due,done,comp,had})}
  return {ms,sh,overall:avg('overall'),sched:avg('sched'),wdue:sh.reduce((a,x)=>a+x.st.wdue,0),wdone:sh.reduce((a,x)=>a+x.st.wdone,0),today:sh.filter(x=>x.st.today.due&&x.st.today.done>=x.st.today.due).length,todayDue:sh.filter(x=>x.st.today.due).length,days};
}
function codeBox(g){return `<div class="codebox"><div><span>Invite code</span><b>${esc(g.code)}</b></div><div class="acts"><button class="btn tiny" data-copy="${esc(g.code)}">${ic('copy')}Copy code</button><button class="btn tiny" data-copylink="${esc(g.code)}">${ic('copy')}Copy link</button>${navigator.share?`<button class="btn tiny" data-sharelink="${esc(g.code)}">${ic('share')}Share…</button>`:''}</div></div>`}
function groupCard(g){
  const s=groupStats(g);
  return `<div class="tcard"><button class="po" data-gopen="${esc(g.id)}">${s.sh.length&&progMode()!=='off'?`<span class="gthumb">${buildSvg('temple',s.overall/100,null)}</span>`:''}<div class="tc-h"><b>${esc(g.name)}</b><span class="small">${s.ms.length} member${s.ms.length>1?'s':''} ›</span></div>
    ${s.sh.length?`<div class="tstats"><div><span>Group progress</span><b>${pct(s.overall)}</b></div><div><span>On schedule</span><b>${pct(s.sched)}</b></div><div><span>Read today</span><b>${s.today} of ${s.todayDue||s.ms.length}</b></div></div><div class="pb"><i style="width:${Math.min(100,s.overall)}%"></i></div>`:'<p class="small" style="margin:0">No progress shared yet.</p>'}</button>
    ${codeBox(g)}</div>`;
}
function renderGroupPage(g){
  const s=groupStats(g);gFrac=s.overall/100;const mine=s.ms.find(m=>m.user_id===me.id),lead=mine&&mine.role==='leader',t=T0();
  const mx=Math.max(1,...s.days.map(d=>d.due));
  const bars=s.days.map(d=>`<div class="bc${d.d===t?' now':''}" title="${fmtD(d.d)}: ${d.done} of ${d.due} readings"><i class="due" style="height:${d.due/mx*100}%"><i class="done" style="height:${d.due?d.done/d.due*100:0}%"></i></i></div>`).join('');
  const ticks=s.days.map((d,i)=>`<span>${i%7===0||d.d===t?(d.d===t?'Today':DEL?ymd(d.d)[2]+'. '+MON[ymd(d.d)[1]]:MON[ymd(d.d)[1]]+' '+ymd(d.d)[2]):''}</span>`).join('');
  const w0=t-((dow(t)+6)%7),week=[];for(let d=w0;d<w0+7;d++){const x=s.days.find(y=>y.d===d);week.push({d,comp:x?x.comp:0,had:x?x.had:0,fut:d>t})}
  const wbars=week.map(w=>`<div class="wrow"><span>${WDN[dow(w.d)]}</span><div class="wb"><i style="width:${s.sh.length?w.comp/Math.max(1,s.sh.length)*100:0}%"></i></div><em>${w.fut?'–':`${w.comp} of ${w.had||0}`}</em></div>`).join('');
  const chips=s.ms.map(m=>`<span class="mchip">${esc(nameOf(m.user_id))}${m.role==='leader'?' <small>leader</small>':''}${m.user_id===me.id?' <small>you</small>':''}${lead&&m.user_id!==me.id?`<button class="x" data-kick="${esc(g.id)}|${esc(m.user_id)}" aria-label="Remove ${esc(nameOf(m.user_id))}">×</button>`:''}</span>`).join('');
  const done28=s.days.reduce((a,d)=>a+d.done,0),due28=s.days.reduce((a,d)=>a+d.due,0);
  return `<button class="linkbtn" data-gback>← ${ic('users')}All groups</button>
  <h1 style="margin-top:6px">${esc(g.name)}</h1><p class="lede2">${s.ms.length} member${s.ms.length>1?'s':''} · ${lead?'you lead this group':'you are a member'}</p>
  ${codeBox(g)}
  <div class="kpis">
    <div><span>Group progress</span><b>${pct(s.overall)}</b><em>average share of each person’s own plan</em></div>
    <div><span>On schedule</span><b>${pct(s.sched)}</b><em>of readings due so far are done</em></div>
    <div><span>Read today</span><b>${s.today} of ${s.todayDue}</b><em>members finished today’s reading</em></div>
    <div><span>This week</span><b>${s.wdone} of ${s.wdue}</b><em>readings done by the group</em></div>
  </div>
  ${s.sh.length?`<div class="bcard" id="gBuild" style="margin-top:22px"></div>`:''}
  ${s.sh.length?`<h2 class="sec">${ic('bars')}Last 4 weeks</h2><p class="small" style="margin:0 0 10px">${done28} of ${due28} readings done by the group (${due28?Math.round(done28/due28*100):0}%). Each bar is a day: the outline is what was due, the gold part what was read.</p>
  <div class="chart28">${bars}</div><div class="ticks28">${ticks}</div>
  <h2 class="sec">${ic('week')}This week</h2><p class="small" style="margin:0 0 10px">How many members finished their reading each day.</p><div class="wchart">${wbars}</div>`:'<p class="small" style="margin-top:24px">The charts appear once members share their progress (Together → My sharing).</p>'}
  <h2 class="sec">${ic('users')}Members</h2><div class="mchips">${chips}</div>
  <p class="small">Members see who is in the group and these group totals, never each other’s readings.</p>
  <div class="acts" style="margin-top:18px">${g.owner===me.id?`<button class="btn" data-gdel="${esc(g.id)}">Delete group</button>`:`<button class="btn" data-leave="${esc(g.id)}">Leave group</button>`}</div>`;
}
function renderTogether(){
  const box=$('tgBody');
  if(!me){box.innerHTML=`<h1>${ic('users')}Together</h1><p class="lede2">Groups and accountability partners need a free account, so progress can be shared safely.</p><button class="btn pri" id="toAuth">Sign in or create account</button>`;return}
  const g=openGroup&&G.groups.find(x=>x.id===openGroup);
  if(openGroup&&g){box.innerHTML=renderGroupPage(g);renderGroupBuild();return}
  openGroup=null;
  const sp=sharedPlanId(),ps=Object.values(plans).sort((a,b)=>(b.u||0)-(a.u||0)),others=G.partners.map(p=>p.a===me.id?p.b:p.a);
  const tabs=`<div class="tgtabs" role="tablist">${[['groups','Groups','users'],['partners','Accountability','partner'],['sharing','My sharing','eye']].map(([k,l,i])=>`<button role="tab" data-tgtab="${k}" aria-selected="${tgTab===k}">${ic(i)} ${l}</button>`).join('')}</div>`;
  let body='';
  if(tgTab==='groups')body=`<p class="lede2">Read alongside your church, family or Bible study. Everyone keeps their own plan; the group sees its overall progress together.</p>
    <div class="acts" style="margin-bottom:16px"><button class="btn pri" id="newGroup">${ic('plus')}Create a group</button><button class="btn" id="joinCode">${ic('join')}Join with a code</button></div>
    <div class="tgrid">${G.groups.map(groupCard).join('')||'<p class="small">You’re not in a group yet. Create one, or join with a code someone sent you.</p>'}</div>`;
  else if(tgTab==='partners')body=`<p class="lede2">One person you trust. You and your accountability partner see each other’s daily, weekly and overall progress.</p>
    <div class="acts" style="margin-bottom:16px"><button class="btn pri" id="addPartner">${ic('plus')}Add a partner</button></div>
    <div class="tgrid">${others.map(partnerCard).join('')||'<p class="small">No partners yet. Tap “Add a partner” and send the link to someone you trust.</p>'}</div>
    ${G.invites.length?`<div class="small" style="margin-top:14px">${G.invites.map(i=>`<div class="invrow">Partner link waiting, valid until ${fmtS(Math.floor(Date.parse(i.expires_at)/DAY))} <button class="linkbtn" data-pinv="${esc(i.code)}">Copy link</button> <button class="linkbtn" data-pcancel="${esc(i.code)}">Cancel</button></div>`).join('')}</div>`:''}`;
  else body=`<p class="lede2">Choose what your groups and accountability partners see.</p>
    <div class="row2" style="max-width:720px"><div><label for="shName">Your name for groups and partners</label><input class="inp" id="shName" maxlength="60" value="${esc(shareName())}"></div>
    <div><label for="shPlan">Plan you share</label><select class="inp" id="shPlan">${ps.map(p=>`<option value="${esc(p.id)}"${p.id===sp?' selected':''}>${esc(p.name)}</option>`).join('')}<option value="none"${!sp?' selected':''}>Don’t share progress</option></select></div></div>
    <p class="small" style="max-width:720px">They see only this name, the plan’s name and numbers: readings due and done per day for recent weeks, overall %, last day you ticked. Never your readings, other plans or your email.</p>`;
  box.innerHTML=`<p class="greet" id="greetG"></p><h1>${ic('users')}Together</h1>${G.err?'<p class="err">Couldn’t load your groups. Please check your connection and try again.</p>':''}${tabs}${body}`;
  renderGreet();
  if(tgTab==='sharing'){
    $('shName').addEventListener('change',async e=>{const v=e.target.value.trim().slice(0,60);if(!v)return;const {data,error}=await sb.auth.updateUser({data:{share_name:v}});if(!error){me=data.user;await publishProgress();loadTogether();toast('Name saved')}});
    $('shPlan').addEventListener('change',async e=>{const {data,error}=await sb.auth.updateUser({data:{share_plan:e.target.value}});if(!error){me=data.user;await publishProgress();loadTogether();toast(e.target.value==='none'?'You no longer share progress':'Shared plan updated')}});
  }
}
// small dialogs
function ask(o){return new Promise(res=>{
  $('askT').textContent=o.title;$('askX').textContent=o.text||'';
  const inp=$('askIn');inp.hidden=!o.input;inp.value=o.value||'';inp.placeholder=o.placeholder||'';inp.maxLength=o.max||60;
  $('askYes').textContent=o.yes||'OK';$('askNo').textContent=o.no||'Cancel';$('askBox').hidden=false;if(o.input)setTimeout(()=>inp.focus(),50);
  const done=v=>{$('askBox').hidden=true;$('askYes').onclick=$('askNo').onclick=null;inp.onkeydown=null;res(v)};
  $('askYes').onclick=()=>done(o.input?inp.value.trim():true);$('askNo').onclick=()=>done(false);
  inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();done(inp.value.trim())}};
})}
function showLink(title,text,url,code){
  $('lnkT').textContent=title;$('lnkX').textContent=text;$('lnkUrl').value=url;$('lnkCode').textContent=code||'';$('lnkCodeRow').hidden=!code;
  $('lnkShare').hidden=!navigator.share;$('linkBox').hidden=false;
}
async function rpcOr(name,args){const {data,error}=await sb.rpc(name,args);if(error){toast(friendly(error));return null}return data}
function friendly(e){const m=String(e&&e.message||'');return /expired|already used/.test(m)?'That invitation has expired or was already used.':/own invitation/.test(m)?'That’s your own invitation link. Send it to your partner instead.':/no group/.test(m)?'There’s no group with that code.':/not signed in/.test(m)?'Please sign in first.':'Something went wrong: '+m}
async function addPartner(){
  const c=await rpcOr('create_partner_invite',{});if(!c)return;track('partner_invite');await publishProgress();tgTab='partners';
  showLink('Invite an accountability partner','Send this link to one person you trust (WhatsApp, Signal, email…). When they open it and accept, you both see each other’s progress. The link works once and is valid for 14 days.',appUrl()+'?partner='+c,'');loadTogether();
}
async function newGroup(){
  const n=await ask({title:'Create a group',text:'Give your group a name, for example your church, family or Bible study.',input:true,placeholder:'Group name',yes:'Create group'});
  if(!n)return;const d=await rpcOr('create_group',{p_name:n});if(!d)return;track('group_create');const g=Array.isArray(d)?d[0]:d;await publishProgress();await loadTogether();
  tgTab='groups';openGroup=g.id;renderTogether();
  showLink(`“${n}” is ready`,'Share this link, or the code, with the people you want in the group. Anyone with it can join, so share it only with them.',appUrl()+'?join='+g.code,g.code);
}
async function joinByCode(c){
  const {data}=await sb.rpc('peek_group',{p_code:c});const g=data&&data[0];
  if(!g){toast('There’s no group with that code.');return}
  const ok=await ask({title:`Join “${g.name}”?`,text:`${g.members} member${g.members===1?'':'s'} so far. Members see who is in the group and the group’s overall progress. Your plan stays your own.`,yes:'Join group',no:'No thanks'});
  if(!ok)return;const gid=await rpcOr('join_group',{p_code:c});if(!gid)return;track('group_join');await publishProgress();tgTab='groups';openGroup=gid;await loadTogether();toast(`You joined ${g.name}`);
}
async function acceptPartner(c){
  const {data:n}=await sb.rpc('peek_partner',{p_code:c});
  if(!n){toast('That partner link has expired or was already used.');return}
  const ok=await ask({title:`${n} invited you`,text:'Become accountability partners? You will see each other’s daily, weekly and overall reading progress. Either of you can stop this at any time.',yes:'Accept',no:'Decline'});
  if(!ok)return;await publishProgress();const nm=await rpcOr('accept_partner_invite',{p_code:c});if(!nm)return;track('partner_accept');tgTab='partners';openGroup=null;await loadTogether();toast(`You and ${nm} are now accountability partners`);
}
async function handlePending(){
  const pd=LS.get('brp.pending',null);if(!pd)return;
  if(!me){if(!$('auth').hidden){authMsg(pd.t==='join'?'Sign in or create a free account to join the group.':'Sign in or create a free account to accept the invitation.');showSignIn(false)}return}
  LS.set('brp.pending',null);navSel='together';show('together');
  if(pd.t==='join')await joinByCode(pd.c);else if(pd.t==='partner')await acceptPartner(pd.c);
}
function readLinkParams(){
  try{const q=new URLSearchParams(location.search),j=q.get('join'),p=q.get('partner');
    if(j||p){const c=String(j||p).toUpperCase().replace(/[^A-Z2-9]/g,'').slice(0,8);if(c.length===8)LS.set('brp.pending',{t:j?'join':'partner',c});history.replaceState(null,'',location.pathname)}}catch(e){}
}


// ---------- the angel: encouraging verses (Berean Standard Bible, public domain) ----------
const VERSES_DE={"Psalm 119:105": ["Dein Wort ist meines Fußes Leuchte und ein Licht auf meinem Wege.", "Psalm 119,105"], "Psalm 119:11": ["Ich behalte dein Wort in meinem Herzen, auf daß ich nicht wieder dich sündige.", "Psalm 119,11"], "Joshua 1:8": ["Und laß dieses Buch des Gesetzes nicht von deinem Munde kommen, sondern betrachte es Tag und Nacht, auf daß du haltest und tust allerdinge nach dem, was darin geschrieben steht. Alsdann wird es dir gelingen in allem, was du tust, und wirst weise handeln können.", "Josua 1,8"], "Isaiah 40:8": ["Das Gras verdorrt, die Blume verwelkt; aber das Wort unsres Gottes bleibt ewiglich.", "Jesaja 40,8"], "Matthew 4:4": ["Und er antwortete und sprach: Es steht geschrieben: \"Der Mensch lebt nicht vom Brot allein, sondern von einem jeglichen Wort, das durch den Mund Gottes geht.\"", "Matthäus 4,4"], "2 Timothy 3:16–17": ["Denn alle Schrift, von Gott eingegeben, ist nütze zur Lehre, zur Strafe, zur Besserung, zur Züchtigung in der Gerechtigkeit, daß ein Mensch Gottes sei vollkommen, zu allem guten Werk geschickt.", "2. Timotheus 3,16–17"], "Hebrews 4:12": ["Denn das Wort Gottes ist lebendig und kräftig und schärfer denn kein zweischneidig Schwert, und dringt durch, bis daß es scheidet Seele und Geist, auch Mark und Bein, und ist ein Richter der Gedanken und Sinne des Herzens.", "Hebräer 4,12"], "Psalm 1:2–3": ["Sondern hat Lust zum Gesetz des HERRN und redet von seinem Gesetz Tag und Nacht! Der ist wie ein Baum, gepflanzt an den Wasserbächen, der seine Frucht bringt zu seiner Zeit, und seine Blätter verwelken nicht; und was er macht, das gerät wohl.", "Psalm 1,2–3"], "James 1:22": ["Seid aber Täter des Worts und nicht Hörer allein, wodurch ihr euch selbst betrügt.", "Jakobus 1,22"], "John 8:31–32": ["Da sprach nun Jesus zu den Juden, die an ihn glaubten: So ihr bleiben werdet an meiner Rede, so seid ihr meine rechten Jünger und werdet die Wahrheit erkennen, und die Wahrheit wird euch frei machen.", "Johannes 8,31–32"], "Romans 15:4": ["Was aber zuvor geschrieben ist, das ist uns zur Lehre geschrieben, auf daß wir durch Geduld und Trost der Schrift Hoffnung haben.", "Römer 15,4"], "Psalm 19:7–8": ["Das Gesetz des HERRN ist vollkommen und erquickt die Seele; das Zeugnis des HERRN ist gewiß und macht die Unverständigen weise. Die Befehle des HERRN sind richtig und erfreuen das Herz; die Gebote des HERRN sind lauter und erleuchten die Augen.", "Psalm 19,7–8"], "Psalm 119:18": ["Öffne mir die Augen, daß ich sehe die Wunder an deinem Gesetz.", "Psalm 119,18"], "Psalm 119:103": ["Dein Wort ist meinem Munde süßer denn Honig.", "Psalm 119,103"], "Luke 11:28": ["Er aber sprach: Ja, selig sind, die das Wort Gottes hören und bewahren.", "Lukas 11,28"], "Colossians 3:16": ["Lasset das Wort Christi unter euch reichlich wohnen in aller Weisheit; lehret und vermahnet euch selbst mit Psalmen und Lobgesängen und geistlichen lieblichen Liedern und singt dem HERRN in eurem Herzen.", "Kolosser 3,16"], "Jeremiah 15:16": ["Dein Wort ward mir Speise, da ich's empfing; und dein Wort ist meines Herzens Freude und Trost; denn ich bin ja nach deinem Namen genannt; HERR, Gott Zebaoth.", "Jeremia 15,16"], "1 Peter 2:2": ["Und seid begierig nach der vernünftigen, lautern Milch als die jetzt geborenen Kindlein, auf daß ihr durch dieselbe zunehmet.", "1. Petrus 2,2"], "Isaiah 40:31": ["Aber die auf den HERRN harren, kriegen neue Kraft, daß sie auffahren mit Flügeln wie Adler, daß sie laufen und nicht matt werden, daß sie wandeln und nicht müde werden.", "Jesaja 40,31"], "Philippians 4:13": ["Ich vermag alles durch den, der mich mächtig macht, Christus.", "Philipper 4,13"], "Galatians 6:9": ["Lasset uns aber Gutes tun und nicht müde werden; denn zu seiner Zeit werden wir auch ernten ohne Aufhören.", "Galater 6,9"], "Hebrews 12:1–2": ["Darum wir auch, dieweil wir eine solche Wolke von Zeugen um uns haben, lasset uns ablegen die Sünde, so uns immer anklebt und träge macht, und lasset uns laufen durch Geduld in dem Kampf, der uns verordnet ist. und aufsehen auf Jesum, den Anfänger und Vollender des Glaubens; welcher, da er wohl hätte mögen Freude haben, erduldete das Kreuz und achtete der Schande nicht und hat sich gesetzt zur Rechten auf den Stuhl Gottes.", "Hebräer 12,1–2"], "1 Corinthians 15:58": ["Darum, meine lieben Brüder, seid fest, unbeweglich, und nehmet immer zu in dem Werk des HERRN, sintemal ihr wisset, daß eure Arbeit nicht vergeblich ist in dem HERRN.", "1. Korinther 15,58"], "Joshua 1:9": ["Siehe, ich habe dir geboten, daß du getrost und freudig seist. Laß dir nicht grauen und entsetze dich nicht; denn der HERR, dein Gott, ist mit dir in allem, was du tun wirst.", "Josua 1,9"], "Isaiah 41:10": ["Fürchte dich nicht, ich bin mit dir; weiche nicht, denn ich bin dein Gott; ich stärke dich, ich helfe dir auch, ich erhalte dich durch die rechte Hand meiner Gerechtigkeit.", "Jesaja 41,10"], "Philippians 1:6": ["Und bin desselben in guter Zuversicht, daß, der in euch angefangen hat das gute Werk, der wird's auch vollführen bis an den Tag Jesu Christi.", "Philipper 1,6"], "2 Corinthians 4:16": ["Darum werden wir nicht müde; sondern, ob unser äußerlicher Mensch verdirbt, so wird doch der innerliche von Tag zu Tag erneuert.", "2. Korinther 4,16"], "Psalm 46:1": ["Gott ist unsre Zuversicht und Stärke. Eine Hilfe in den großen Nöten, die uns getroffen haben.", "Psalm 46,1"], "Nehemiah 8:10": ["Darum sprach er zu ihnen: Geht hin und eßt das Fette und trinkt das Süße und sendet denen auch Teile, die nichts für sich bereitet haben; denn dieser Tag ist heilig unserm HERRN. Und bekümmert euch nicht; denn die Freude am HERRN ist eure Stärke.", "Nehemia 8,10"], "Zephaniah 3:17": ["Denn der HERR, dein Gott, ist bei dir, ein starker Heiland; er wird sich über dich freuen und dir freundlich sein und vergeben und wird über dir mit Schall fröhlich sein.", "Zefanja 3,17"], "Matthew 11:28": ["Kommet her zu mir alle, die ihr mühselig und beladen seid; ich will euch erquicken.", "Matthäus 11,28"], "Proverbs 3:5–6": ["Verlaß dich auf den HERRN von ganzem Herzen und verlaß dich nicht auf deinen Verstand; sondern gedenke an ihn in allen deinen Wegen, so wird er dich recht führen.", "Sprüche 3,5–6"], "Deuteronomy 31:8": ["Der HERR aber, der selber vor euch her geht, der wird mit dir sein und wird die Hand nicht abtun noch dich verlassen. Fürchte dich nicht und erschrick nicht.", "5. Mose 31,8"], "Lamentations 3:22–23": ["Die Güte des HERRN ist's, daß wir nicht gar aus sind; seine Barmherzigkeit hat noch kein Ende, sondern sie ist alle Morgen neu, und deine Treue ist groß.", "Klagelieder 3,22–23"], "Isaiah 43:19": ["Denn siehe, ich will ein Neues machen; jetzt soll es aufwachsen, und ihr werdet's erfahren, daß ich Weg in der Wüste mache und Wasserströme in der Einöde.", "Jesaja 43,19"], "Micah 7:8": ["Freue dich nicht, meine Feindin, daß ich darniederliege! Ich werde wieder aufkommen; und so ich im Finstern sitze, so ist doch der HERR mein Licht.", "Micha 7,8"], "Psalm 103:13–14": ["Wie sich ein Vater über Kinder erbarmt, so erbarmt sich der HERR über die, so ihn fürchten. Denn er kennt, was für ein Gemächte wir sind; er gedenkt daran, daß wir Staub sind.", "Psalm 103,13–14"], "2 Corinthians 12:9": ["Und er hat zu mir gesagt: Laß dir an meiner Gnade genügen; denn meine Kraft ist in den Schwachen mächtig. Darum will ich mich am allerliebsten rühmen meiner Schwachheit, auf daß die Kraft Christi bei mir wohne.", "2. Korinther 12,9"], "Philippians 3:13–14": ["Meine Brüder, ich schätze mich selbst noch nicht, daß ich's ergriffen habe. Eines aber sage ich: Ich vergesse, was dahinten ist, und strecke mich zu dem, was da vorne ist, und jage nach dem vorgesteckten Ziel, nach dem Kleinod, welches vorhält die himmlische Berufung Gottes in Christo Jesu.", "Philipper 3,13–14"], "Proverbs 24:16": ["Denn ein Gerechter fällt siebenmal und steht wieder auf; aber die Gottlosen versinken im Unglück.", "Sprüche 24,16"], "Psalm 145:14": ["Der HERR erhält alle, die da fallen, und richtet auf alle, die niedergeschlagen sind.", "Psalm 145,14"], "Psalm 51:12": ["Tröste mich wieder mit deiner Hilfe, und mit einem freudigen Geist rüste mich aus.", "Psalm 51,12"], "Psalm 30:5": ["Denn sein Zorn währt einen Augenblick, und lebenslang seine Gnade; den Abend lang währt das Weinen, aber des Morgens ist Freude.", "Psalm 30,5"], "Hebrews 4:16": ["Darum laßt uns hinzutreten mit Freudigkeit zu dem Gnadenstuhl, auf daß wir Barmherzigkeit empfangen und Gnade finden auf die Zeit, wenn uns Hilfe not sein wird.", "Hebräer 4,16"], "Psalm 37:23–24": ["Von dem HERRN wird solches Mannes Gang gefördert, und er hat Lust an seinem Wege. Fällt er, so wird er nicht weggeworfen; denn der HERR hält ihn bei der Hand.", "Psalm 37,23–24"], "Psalm 118:24": ["Dies ist der Tag, den der HERR macht; lasset uns freuen und fröhlich darinnen sein.", "Psalm 118,24"], "2 Timothy 4:7": ["Ich habe einen guten Kampf gekämpft, ich habe den Lauf vollendet, ich habe Glauben gehalten.", "2. Timotheus 4,7"], "Psalm 16:11": ["Du tust mir kund den Weg zum Leben; vor dir ist Freude die Fülle und liebliches Wesen zu deiner Rechten ewiglich.", "Psalm 16,11"], "Psalm 126:3": ["Der HERR hat Großes an uns getan; des sind wir fröhlich.", "Psalm 126,3"], "Psalm 34:8": ["Schmecket und sehet, wie freundlich der HERR ist. Wohl dem, der auf ihn traut!", "Psalm 34,8"]}; // Luther 1912 (public domain), same verses as VERSES
const VERSES=[["word", "Your word is a lamp to my feet and a light to my path.", "Psalm 119:105"], ["word", "I have hidden Your word in my heart that I might not sin against You.", "Psalm 119:11"], ["word", "This Book of the Law must not depart from your mouth; meditate on it day and night, so that you may be careful to do everything written in it. For then you will prosper and succeed in all you do.", "Joshua 1:8"], ["word", "The grass withers and the flowers fall, but the word of our God stands forever.", "Isaiah 40:8"], ["word", "But Jesus answered, “It is written: ‘Man shall not live on bread alone, but on every word that comes from the mouth of God.’”", "Matthew 4:4"], ["word", "All Scripture is God-breathed and is useful for instruction, for conviction, for correction, and for training in righteousness, so that the man of God may be complete, fully equipped for every good work.", "2 Timothy 3:16–17"], ["word", "For the word of God is living and active. Sharper than any double-edged sword, it pierces even to dividing soul and spirit, joints and marrow. It judges the thoughts and intentions of the heart.", "Hebrews 4:12"], ["word", "But his delight is in the Law of the LORD, and on His law he meditates day and night. He is like a tree planted by streams of water, yielding its fruit in season, whose leaf does not wither, and who prospers in all he does.", "Psalm 1:2–3"], ["word", "Be doers of the word, and not hearers only. Otherwise, you are deceiving yourselves.", "James 1:22"], ["word", "So He said to the Jews who had believed Him, “If you continue in My word, you are truly My disciples. Then you will know the truth, and the truth will set you free.”", "John 8:31–32"], ["word", "For everything that was written in the past was written for our instruction, so that through endurance and the encouragement of the Scriptures, we might have hope.", "Romans 15:4"], ["word", "The Law of the LORD is perfect, reviving the soul; the testimony of the LORD is trustworthy, making wise the simple. The precepts of the LORD are right, bringing joy to the heart; the commandments of the LORD are radiant, giving light to the eyes.", "Psalm 19:7–8"], ["word", "Open my eyes that I may see wondrous things from Your law.", "Psalm 119:18"], ["word", "How sweet are Your words to my taste — sweeter than honey in my mouth!", "Psalm 119:103"], ["word", "But He replied, “Blessed rather are those who hear the word of God and obey it.”", "Luke 11:28"], ["word", "Let the word of Christ richly dwell within you as you teach and admonish one another with all wisdom, and as you sing psalms, hymns, and spiritual songs with gratitude in your hearts to God.", "Colossians 3:16"], ["word", "Your words were found, and I ate them. Your words became my joy and my heart’s delight. For I bear Your name, O LORD God of Hosts.", "Jeremiah 15:16"], ["word", "Like newborn babies, crave pure spiritual milk, so that by it you may grow up in your salvation.", "1 Peter 2:2"], ["strength", "But those who wait upon the LORD will renew their strength; they will mount up with wings like eagles; they will run and not grow weary, they will walk and not faint.", "Isaiah 40:31"], ["strength", "I can do all things through Christ who gives me strength.", "Philippians 4:13"], ["strength", "Let us not grow weary in well-doing, for in due time we will reap a harvest if we do not give up.", "Galatians 6:9"], ["strength", "Therefore, since we are surrounded by such a great cloud of witnesses, let us throw off every encumbrance and the sin that so easily entangles, and let us run with endurance the race set out for us. Let us fix our eyes on Jesus, the author and perfecter of our faith, who for the joy set before Him endured the cross, scorning its shame, and sat down at the right hand of the throne of God.", "Hebrews 12:1–2"], ["strength", "Therefore, my beloved brothers, be steadfast and immovable. Always excel in the work of the Lord, because you know that your labor in the Lord is not in vain.", "1 Corinthians 15:58"], ["strength", "Have I not commanded you to be strong and courageous? Do not be afraid; do not be discouraged, for the LORD your God is with you wherever you go.", "Joshua 1:9"], ["strength", "Do not fear, for I am with you; do not be afraid, for I am your God. I will strengthen you; I will surely help you; I will uphold you with My right hand of righteousness.", "Isaiah 41:10"], ["strength", "Being confident of this, that He who began a good work in you will carry it on to completion until the day of Christ Jesus.", "Philippians 1:6"], ["strength", "Therefore we do not lose heart. Though our outer self is wasting away, yet our inner self is being renewed day by day.", "2 Corinthians 4:16"], ["strength", "God is our refuge and strength, an ever-present help in times of trouble.", "Psalm 46:1"], ["strength", "Then Nehemiah told them, “Go and eat what is rich, drink what is sweet, and send out portions to those who have nothing prepared, since today is holy to our Lord. Do not grieve, for the joy of the LORD is your strength.”", "Nehemiah 8:10"], ["strength", "The LORD your God is among you; He is mighty to save. He will rejoice over you with gladness; He will quiet you with His love; He will rejoice over you with singing.", "Zephaniah 3:17"], ["strength", "Come to Me, all you who are weary and burdened, and I will give you rest.", "Matthew 11:28"], ["strength", "Trust in the LORD with all your heart, and lean not on your own understanding; in all your ways acknowledge Him, and He will make your paths straight.", "Proverbs 3:5–6"], ["strength", "The LORD Himself goes before you; He will be with you. He will never leave you nor forsake you. Do not be afraid or discouraged.", "Deuteronomy 31:8"], ["grace", "Because of the loving devotion of the LORD we are not consumed, for His mercies never fail. They are new every morning; great is Your faithfulness!", "Lamentations 3:22–23"], ["grace", "Behold, I am about to do something new; even now it is coming. Do you not see it? Indeed, I will make a way in the wilderness and streams in the desert.", "Isaiah 43:19"], ["grace", "Do not gloat over me, my enemy! Though I have fallen, I will arise; though I sit in darkness, the LORD will be my light.", "Micah 7:8"], ["grace", "As a father has compassion on his children, so the LORD has compassion on those who fear Him. For He knows our frame; He is mindful that we are dust.", "Psalm 103:13–14"], ["grace", "But He said to me, “My grace is sufficient for you, for My power is perfected in weakness.” Therefore I will boast all the more gladly in my weaknesses, so that the power of Christ may rest on me.", "2 Corinthians 12:9"], ["grace", "Brothers, I do not consider myself yet to have taken hold of it. But one thing I do: Forgetting what is behind and straining toward what is ahead, I press on toward the goal to win the prize of God’s heavenly calling in Christ Jesus.", "Philippians 3:13–14"], ["grace", "For though a righteous man may fall seven times, he still gets up; but the wicked stumble in bad times.", "Proverbs 24:16"], ["grace", "The LORD upholds all who fall and lifts up all who are bowed down.", "Psalm 145:14"], ["grace", "Restore to me the joy of Your salvation, and sustain me with a willing spirit.", "Psalm 51:12"], ["grace", "For His anger is fleeting, but His favor lasts a lifetime. Weeping may stay the night, but joy comes in the morning.", "Psalm 30:5"], ["grace", "Let us then approach the throne of grace with confidence, so that we may receive mercy and find grace to help us in our time of need.", "Hebrews 4:16"], ["grace", "The steps of a man are ordered by the LORD who takes delight in his journey. Though he falls, he will not be overwhelmed, for the LORD is holding his hand.", "Psalm 37:23–24"], ["joy", "This is the day that the LORD has made; we will rejoice and be glad in it.", "Psalm 118:24"], ["joy", "I have fought the good fight, I have finished the race, I have kept the faith.", "2 Timothy 4:7"], ["joy", "You have made known to me the path of life; You will fill me with joy in Your presence, with eternal pleasures at Your right hand.", "Psalm 16:11"], ["joy", "The LORD has done great things for us; we are filled with joy.", "Psalm 126:3"], ["joy", "Taste and see that the LORD is good; blessed is the man who takes refuge in Him!", "Psalm 34:8"]];
const ANGEL_SKIP=['Oh, a skipped day. That’s okay. His mercies are new every morning, so let’s pick it up again tomorrow.','I’ll miss reading with you today! Rest well, and we’ll carry on together.','Missing a day doesn’t undo your progress. Every step still counts.','Life gets busy. Come back when you can; the Word will be waiting for you.','No guilt, just grace. Tomorrow is a fresh start.'];
const ANGEL_CATCH=['That’s the way! Catching up step by step.','Well done! Every reading counts.','You’re back on the path. Keep going!','Lovely, one more reading done.'];
const ANGEL_DONE=['Well done! Today’s reading is finished.','Wonderful! Another day in God’s Word.','You did it! Keep going, you’re doing great.','Today’s reading is complete. Praise God!','Faithful again today. That makes me smile!'];
const angelOn=()=>!LS.get('brp.angelOff',0);
// progress pictures: 'anim' (Theora carries the pieces), 'still' (no movement) or 'off' (hidden)
const progMode=()=>{const m=LS.get('brp.prog','anim');return ['anim','still','off'].includes(m)?m:'anim'};
const progSetHTML=()=>`<label class="psel" style="display:flex;align-items:center;gap:10px;margin-top:14px;font-size:15px;flex-wrap:wrap"><span>Progress pictures</span><select id="progSel" class="inp" style="width:auto;min-height:40px">${[['anim','Show, with Theora carrying the pieces'],['still','Show, without animation'],['off','Hide']].map(([k,l])=>`<option value="${k}"${progMode()===k?' selected':''}>${l}</option>`).join('')}</select></label>`;
function setProg(m){track('progress_pics');LS.set('brp.prog',m);if(me&&sb)sb.auth.updateUser({data:{prog:m}}).catch(()=>{});applyProg()}
function applyProg(){const off=progMode()==='off',b=$('buildSec');if(b)b.hidden=off;const g=$('gBuild');if(g)g.hidden=off;document.querySelectorAll('.gthumb').forEach(x=>x.hidden=off)}
let angelT=null;
function angelVisible(){const a=$('angel');if(!a)return;a.hidden=!((me||guest)&&!PAGEV.includes(view)&&view!=='admin');const on=angelOn();$('agBody').hidden=!on;$('agMini').hidden=on;if(!on)$('agBub').hidden=true}
function pickVerse(kind){
  const recent=LS.get('brp.angelRecent',[]),pool=VERSES.map((v,i)=>i).filter(i=>!kind||VERSES[i][0]===kind);
  let opts=pool.filter(i=>!recent.includes(i));if(!opts.length)opts=pool;
  const i=opts[Math.floor(Math.random()*opts.length)];LS.set('brp.angelRecent',[i].concat(recent).slice(0,12));return VERSES[i];
}
function angelSay(o){
  if(!angelOn())return;if(o.auto&&anyOverlay())return;angelVisible();
  const v=o.verse||pickVerse(o.kind),a=$('angel');
  a.className='angel m-'+(o.mood||'happy');
  $('agMsg').textContent=o.msg||'';$('agMsg').hidden=!o.msg;{const g=DEL&&VERSES_DE[v[2]];$('agVerse').textContent=g?g[0]:v[1];$('agRef').textContent='— '+(g?g[1]+' (Luther 1912)':v[2])}$('agBub').hidden=false;
  // a message Theora starts on her own folds away by itself after a few seconds (not while you are reading or using it)
  clearTimeout(angelSay.t);if(o.auto)angelSay.t=setTimeout(angelFold,AUTO_FOLD);
  clearTimeout(angelT);if(o.mood&&o.mood!=='happy')angelT=setTimeout(()=>{a.className='angel m-happy'},o.mood==='sad'?9000:5000);
}
const AUTO_FOLD=9000;
function angelFold(){const b=$('agBub');if(!b||b.hidden)return;if(b.matches(':hover')||b.contains(document.activeElement)){angelSay.t=setTimeout(angelFold,3000);return}b.hidden=true;$('angel').className='angel m-happy'}
function anyOverlay(){return [...document.querySelectorAll('.ov')].some(o=>!o.hidden)}
function angelDaily(){
  if(!angelOn()||!plan||LS.get('brp.angelDay',0)===T0())return;
  LS.set('brp.angelDay',T0());
  const S=stats(),n=firstName(),hi=n?`, ${n}`:'';
  const t=T0(),daily=VERSES[(t*7)%VERSES.length];
  setTimeout(()=>{
    if(S.dw>=S.tw)angelSay({auto:1,mood:'cheer',msg:`You finished the whole plan${hi}! What a journey.`,kind:'joy'});
    else if(S.lateR>=2)angelSay({auto:1,msg:`Hello${hi}! You’re ${S.lateR} readings behind, and that’s okay. One step today is enough.`,kind:'strength'});
    else angelSay({auto:1,msg:`Hello${hi}! Here’s a verse for today.`,verse:daily});
  },1200);
}
function angelAfterTick(pi){
  if(!angelOn())return;
  const t=T0(),todays=plan.portions.filter(p=>p.d===t),p=plan.portions[pi];
  const S=stats();
  if(S.dw>=S.tw){angelSay({auto:1,mood:'cheer',msg:'You finished the whole plan! “I have finished the race.” Well done!',kind:'joy'});return}
  if(p&&p.d===t&&todays.length&&todays.every(done)){angelSay({auto:1,mood:'cheer',msg:ANGEL_DONE[Math.floor(Math.random()*ANGEL_DONE.length)]+(S.st>=7&&S.st%7===0?` That’s ${S.st} days in a row!`:''),kind:'joy'});return}
  // any other tick: if the angel is sad or still showing a message, cheer it up straight away
  if(/m-sad/.test($('angel').className)||!$('agBub').hidden)angelSay({auto:1,mood:'cheer',msg:ANGEL_CATCH[Math.floor(Math.random()*ANGEL_CATCH.length)],kind:'strength'});
}
function angelAfterSkip(){angelSay({auto:1,mood:'sad',msg:ANGEL_SKIP[Math.floor(Math.random()*ANGEL_SKIP.length)],kind:'grace'})}

// ---------- tracker helpers ----------
const pw=p=>p.r.reduce((a,r)=>a+r[1],0);
const done=p=>p.x.every(Boolean);
function stats(){
  const t=T0(),P=plan.portions;let dw=0,tw=0,late=0,ahead=0,lateR=0;
  for(const p of P){p.r.forEach((r,i)=>{tw+=r[1];if(p.x[i])dw+=r[1];else if(p.d<t)lateR++});if(!done(p)&&p.d<t)late++;if(done(p)&&p.d>t)ahead++}
  const curEnd=P.length?P[P.length-1].d:plan.end;
  const dayNo=P.filter(p=>p.d<=t).length;
  const st=lampCalc(plan).cur;
  const el=t-plan.s.start+1;let proj=null;
  if(dw>0&&el>3&&dw<tw)proj=t+Math.ceil((tw-dw)/(dw/el));
  return {t,dw,tw,late,lateR,ahead,curEnd,dayNo,st,proj};
}
function isRD(dn){return dayWeight(plan.s,dn)>0&&!plan.skipped.includes(dn)}
function fixCyc(){for(const p of plan.portions)p.r.forEach((r,i)=>{if(!p.x[i]&&isCyc(plan.s,plan.tracks[r[0]]))p.r[i]=cycReading(r[0],p.d)})}
function reflowUndone(k,from){
  let d=from;const P=plan.portions;
  for(let i=k;i<P.length;i++){if(done(P[i]))continue;let g=0;while(!isRD(d)&&g++<3700)d++;P[i].d=d;d++}
  P.sort((a,b)=>a.d-b.d);fixCyc();
}
function skipDay(pi){
  track('skip_day');
  const p=plan.portions[pi],d0=p.d,t=T0();
  if(!plan.skipped.includes(d0))plan.skipped.push(d0);
  if($('skipMode').value==='keep'&&plan.end>Math.max(t,d0)){
    rebalance(plan,Math.max(t,plan.s.start),plan.end);toast(`${fmtD(d0)} skipped. The rest is spread out so you still finish ${fmtS(plan.end)}.`);
  } else {reflowUndone(pi,d0+1);toast(`${fmtD(d0)} skipped. Readings moved on a day; you now finish ${fmtS(plan.portions[plan.portions.length-1].d)}.`)}
  persist(plan);renderTracker();angelAfterSkip();
}
function unskip(dn){
  plan.skipped=plan.skipped.filter(d=>d!==dn);
  const k=plan.portions.findIndex(p=>p.d>dn&&!done(p));
  if(k>=0)reflowUndone(k,dn);
  persist(plan);renderTracker();toast('Skip undone');if(angelOn())angelSay({msg:'Welcome back! Let’s keep reading together.',kind:'word'});
}
function restartToday(){
  track('catch_up');
  const t=T0(),k=plan.portions.findIndex(p=>!done(p)&&p.d<t);if(k<0)return;
  reflowUndone(k,t);persist(plan);renderTracker();toast(`Open readings now start today. You finish ${fmtS(plan.portions[plan.portions.length-1].d)}.`);if(angelOn())angelSay({msg:'A fresh start today. You can do this!',kind:'grace'});
}
function spreadOut(){
  track('catch_up');
  const t=T0();
  if(plan.end<t){toast('Your planned finish date has passed, so use “Restart from today” instead.');return}
  rebalance(plan,Math.max(t,plan.s.start),plan.end);persist(plan);renderTracker();toast(`Open readings spread over the days left. You still finish ${fmtS(plan.end)}.`);if(angelOn())angelSay({msg:'All spread out. A little each day and you’ll still finish on time!',kind:'strength'});
}
function link(r){const v=plan.s.ver;if(VERS_DE.some(x=>x[0]===v)){const s=r.slice(2,5);return `https://www.bibleserver.com/${encodeURIComponent(v)}/${encodeURIComponent(BOOKS_DE[s[0]].replace('. ','.').replace('Psalmen','Psalm'))}${s[1]}${s[2]>1?'%2C'+s[2]:''}`}return `https://www.biblegateway.com/passage/?search=${encodeURIComponent(readingLinkQuery(r))}&version=${encodeURIComponent(v)}`}
function readHtml(pi,ri,noAsk){
  const p=plan.portions[pi],r=p.r[ri],ok=!!p.x[ri],trk=plan.tracks.length>1?plan.tracks[r[0]]:'';const tk=/Psalm/.test(trk)?'ps':/Proverb/.test(trk)?'pr':/New Testament|NT/.test(trk)?'nt':'ot';
  return `<label class="rd${ok?' ok':''}"><input type="checkbox" data-p="${pi}" data-r="${ri}"${ok?' checked':''}><span>${trk?`<span class="trk" data-k="${tk}">${esc(trk)}</span>`:''}<span class="ref"><a href="${esc(link(r))}" target="_blank" rel="noopener">${esc(readingLabel(r))}</a></span>${noAsk?'':`<button type="button" class="askq" data-askp="${pi}" data-askr="${ri}" title="Ask Theora about this reading">Ask Theora</button>`}<small>${esc(headsFor(r,plan.s,2).filter(h=>!/^\+\d/.test(h)).join(' · '))}</small></span></label>`;
}
const mins=p=>String(upMin(pw(p)/plan.s.wpm));
// ---------- Ask Theora: short, Bible-only answers from an open model on Cloudflare (functions/api/ask.js) ----------
let qaCtx=null,qaBusy=false,qaBack=null;
function qaOpen(pi,ri){
  qaBack=document.activeElement;
  const r=pi!=null&&plan&&plan.portions[pi]?plan.portions[pi].r[ri]:null;
  qaCtx=r?{ref:readingLabel(r),segs:segsOf(r)}:null;
  $('qaAbout').textContent=qaCtx?qaCtx.ref:'';$('qaAboutRow').hidden=!qaCtx;
  $('qaIn').placeholder=T(qaCtx?'For example: What does this chapter teach me about God?':'For example: What does the Bible say about worry?');
  $('qaOut').hidden=true;$('qaA').textContent='';$('qaErr').hidden=true;
  $('qaSign').hidden=!!me;$('qaForm').hidden=!me;
  $('qaBox').hidden=false;if(me)$('qaIn').focus();else $('qaAuth').focus();
  track('ask_open');if(me&&sb)sb.rpc('ask_left').then(({data,error})=>{if(!error&&typeof data==='number')qaLeft(data)}).catch(()=>{});
}
function qaClose(){const box=$('qaBox');if(box.hidden)return;box.hidden=true;if(qaBack&&qaBack.isConnected)qaBack.focus();qaBack=null}
function qaLeft(n){const el=$('qaLeft');el.textContent=n<=0?T('You have used today’s questions. You can ask again tomorrow.'):n===1?T('1 question left today'):T(`${n} questions left today`);el.hidden=false}
function qaFail(k,detail){const m={signin:'Please sign in again to ask Theora.',limit:'You have used today’s questions. You can ask again tomorrow.',site:'Theora has answered many questions today. Please try again tomorrow.',length:'Please write a question of up to 300 characters.',setup:'Ask Theora isn’t switched on yet. Please try again later.'}[k]||'Theora couldn’t answer just now. Please try again in a moment.';const e=$('qaErr');e.textContent=T(m);if(detail){const d=document.createElement('small');d.setAttribute('data-noi18n','');d.style.cssText='display:block;margin-top:4px;opacity:.7;font-size:11px;word-break:break-word';d.textContent=String(detail).slice(0,300);e.appendChild(d)}e.hidden=false}
async function qaAsk(){
  if(qaBusy)return;const q=$('qaIn').value.replace(/\s+/g,' ').trim();$('qaErr').hidden=true;
  if(q.length<3||q.length>300){qaFail('length');return}
  if(!me||!sb){$('qaSign').hidden=false;$('qaForm').hidden=true;return}
  qaBusy=true;const go=$('qaGo');go.disabled=true;go.textContent=T('Theora is thinking…');$('qaOut').hidden=true;
  try{
    const {data}=await sb.auth.getSession();const tok=data&&data.session&&data.session.access_token;if(!tok){qaFail('signin');return}
    const body={q,lang:DEL?'de':'en',ref:qaCtx?qaCtx.ref:'',segs:qaCtx?qaCtx.segs:[]};
    const res=await fetch('/api/ask',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+tok},body:JSON.stringify(body)});
    let j={};try{j=await res.json()}catch(_){}
    if(!res.ok||!j.answer){qaFail(j.error||'busy',j.detail);if(j.error==='limit')qaLeft(0);return}
    $('qaA').textContent=j.answer;$('qaQ').textContent=q;$('qaOut').hidden=false;if(typeof j.left==='number')qaLeft(j.left);track('ask_theora');
  }catch(_){qaFail('busy')}
  finally{qaBusy=false;go.disabled=false;go.textContent=T('Ask')}
}



// ---------- reading speed test (Berean Standard Bible text, public domain) ----------
const SPEED_TEXTS={"ps128": {"words": 95, "paras": [[[1, "Blessed are all who fear the LORD, who walk in His ways!"], [2, "For when you eat the fruit of your labor, blessings and prosperity will be yours."], [3, "Your wife will be like a fruitful vine flourishing within your house, your sons like olive shoots sitting around your table."], [4, "In this way indeed shall blessing come to the man who fears the LORD."]], [[5, "May the LORD bless you from Zion, that you may see the prosperity of Jerusalem all the days of your life,"], [6, "that you may see your children’s children. Peace be upon Israel!"]]], "ref": "Psalm 128"}, "kings": {"words": 197, "paras": [[[1, "Now the wife of one of the sons of the prophets cried out to Elisha, “Your servant, my husband, is dead, and you know that your servant feared the LORD. And now his creditor is coming to take my two children as his slaves!”"]], [[2, "“How can I help you?” asked Elisha. “Tell me, what do you have in the house?”"]], [[2, "She answered, “Your servant has nothing in the house but a jar of oil.”"]], [[3, "“Go,” said Elisha, “borrow jars, even empty ones, from all your neighbors. Do not gather just a few."], [4, "Then go inside, shut the door behind you and your sons, and pour oil into all these jars, setting the full ones aside.”"]], [[5, "So she left him, and after she had shut the door behind her and her sons, they kept bringing jars to her, and she kept pouring."], [6, "When all the jars were full, she said to her son, “Bring me another.”"]], [[6, "But he replied, “There are no more jars.” Then the oil stopped flowing."]], [[7, "She went and told the man of God, and he said, “Go, sell the oil, and pay your debt. Then you and your sons can live on the remainder.”"]]], "ref": "2 Kings 4:1–7"}, "neh": {"words": 260, "paras": [[[4, "When I heard these words, I sat down and wept. I mourned for days, fasting and praying before the God of heaven."]], [[5, "Then I said:"]], [[5, "“O LORD, God of heaven, the great and awesome God who keeps His covenant of loving devotion with those who love Him and keep His commandments,"], [6, "let Your eyes be open and Your ears attentive to hear the prayer that I, Your servant, now pray before You day and night for Your servants, the Israelites."]], [[6, "I confess the sins that we Israelites have committed against You. Both I and my father’s house have sinned."], [7, "We have behaved corruptly against You and have not kept the commandments, statutes, and ordinances that You gave Your servant Moses."]], [[8, "Remember, I pray, the word that You commanded Your servant Moses when You said, ‘If you are unfaithful, I will scatter you among the nations,"], [9, "but if you return to Me and keep and practice My commandments, then even if your exiles have been banished to the farthest horizon, I will gather them from there and bring them to the place I have chosen as a dwelling for My Name.’"]], [[10, "They are Your servants and Your people. You redeemed them by Your great power and mighty hand."], [11, "O Lord, may Your ear be attentive to my prayer and to the prayers of Your servants who delight to revere Your name. Give Your servant success this day, I pray, and grant him mercy in the sight of this man.” (At that time I was the cupbearer to the king.)"]]], "ref": "Nehemiah 1:4–11"}};
const SPEED_DE={"kings": {"ref": "2. Könige 4,1–7", "paras": [[[1, "Und es schrie ein Weib unter den Weibern der Kinder der Propheten zu Elisa und sprach: Dein Knecht, mein Mann, ist gestorben, so weißt du, daß er, dein Knecht, den HERRN fürchtete; nun kommt der Schuldherr und will meine beiden Kinder nehmen zu leibeigenen Knechten."], [2, "Elisa sprach zu ihr: Was soll ich dir tun? Sage mir, was hast du im Hause? Sie sprach: Deine Magd hat nichts im Hause denn einen Ölkrug."], [3, "Er sprach: Gehe hin und bitte draußen von allen deinen Nachbarinnen leere Gefäße, und derselben nicht wenig,"], [4, "und gehe hinein und schließe die Tür zu hinter dir und deinen Söhnen und gieß in alle Gefäße; und wenn du sie gefüllt hast, so gib sie hin."], [5, "Sie ging hin und schloß die Tür zu hinter sich und ihren Söhnen; die brachten ihr die Gefäße zu, so goß sie ein."], [6, "Und da die Gefäße voll waren, sprach sie zu ihrem Sohn: Lange mir noch ein Gefäß her! Er sprach: Es ist kein Gefäß mehr hier. Da stand das Öl."], [7, "Und sie ging hin und sagte es dem Mann Gottes an. Er sprach: Gehe hin, verkaufe das Öl und bezahle deinen Schuldherrn; du aber und deine Söhne nähret euch von dem übrigen."]]]}, "neh": {"ref": "Nehemia 1,4–11", "paras": [[[4, "Da ich aber solche Worte hörte, saß ich und weinte und trug Leid etliche Tage und fastete und betete vor dem Gott des Himmels"], [5, "und sprach: Ach HERR, Gott des Himmels, großer und schrecklicher Gott, der da hält den Bund und die Barmherzigkeit denen, die ihn lieben und seine Gebote halten,"], [6, "laß doch deine Ohren aufmerken und deine Augen offen sein, daß du hörst das Gebet deines Knechtes, das ich nun vor dir bete Tag und Nacht für die Kinder Israel, deine Knechte, und bekenne die Sünden der Kinder Israel, die wir an dir getan haben; und ich und meines Vaters Haus haben auch gesündigt."], [7, "Wir haben an dir mißgehandelt, daß wir nicht gehalten haben die Gebote, Befehle und Rechte, die du geboten hast deinem Knecht Mose."], [8, "Gedenke aber doch des Wortes, das du deinem Knecht Mose gebotest und sprachst: Wenn ihr euch versündigt, so will ich euch unter die Völker streuen."], [9, "Wo ihr euch aber bekehrt zu mir und haltet meine Gebote und tut sie, und ob ihr verstoßen wäret bis an der Himmel Ende, so will ich euch doch von da versammeln und will euch bringen an den Ort, den ich erwählt habe, daß mein Name daselbst wohne."], [10, "Sie sind ja doch deine Knechte und dein Volk, die du erlöst hast durch deine große Kraft und mächtige Hand."], [11, "Ach HERR, laß deine Ohren aufmerken auf das Gebet deines Knechtes und auf das Gebet deiner Knechte, die da begehren deinen Namen zu fürchten; und laß es deinem Knecht heute gelingen und gib ihm Barmherzigkeit vor diesem Manne! Denn ich war des Königs Schenke."]]]}, "ps128": {"ref": "Psalm 128", "paras": [[[1, "Wohl dem, der den HERRN fürchtet und auf seinen Wegen geht!"], [2, "Du wirst dich nähren deiner Hände arbeit; wohl dir, du hast es gut."], [3, "Dein Weib wird sein wie ein fruchtbarer Weinstock drinnen in deinem Hause, deine Kinder wie Ölzweige um deinen Tisch her."], [4, "Siehe, also wird gesegnet der Mann, der den HERRN fürchtet."], [5, "Der HERR wird dich segnen aus Zion, daß du sehest das Glück Jerusalems dein Leben lang"], [6, "und sehest deiner Kinder Kinder. Friede über Israel!"]]]}}; // Luther 1912 (public domain); timing still counts the same English words
const SPEED_ORDER=[['kings','A story','Less familiar, so the most accurate'],['neh','A prayer','Less familiar, a little longer'],['ps128','Well known','Short and familiar, so it may come out a bit fast']];
let spPick='kings',spT0=0,spTimer=null,spFor='form',spW=0;
function openSpeed(forWhat){spFor=forWhat;['spStep2','spStep3'].forEach(id=>$(id).hidden=true);$('spStep1').hidden=false;renderSpPick();$('speedBox').hidden=false}
const spRef=k=>DEL?SPEED_DE[k].ref:SPEED_TEXTS[k].ref;
function renderSpPick(){$('spPick').innerHTML=SPEED_ORDER.map(([k,l])=>`<button type="button" class="chip" data-sp="${k}" aria-pressed="${k===spPick}" data-noi18n>${esc(T(l))}: ${esc(spRef(k))}</button>`).join('');$('spPickNote').textContent=SPEED_ORDER.find(x=>x[0]===spPick)[2]+` · ${SPEED_TEXTS[spPick].words} words`}
function spClockTick(){const s=Math.floor((Date.now()-spT0)/1000);$('spClock').textContent=`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`}
function startSpeed(){const T=DEL?SPEED_DE[spPick]:SPEED_TEXTS[spPick];$('spRef').textContent=T.ref+(DEL?' (Luther 1912)':'');let lv=0;$('spText').innerHTML=T.paras.map(p=>'<p>'+p.map(([v,x])=>{const s=v!==lv?`<sup>${v}</sup>`:'';lv=v;return s+esc(x)}).join(' ')+'</p>').join('');
  $('spStep1').hidden=true;$('spStep2').hidden=false;$('spText').scrollTop=0;spT0=Date.now();spClockTick();clearInterval(spTimer);spTimer=setInterval(spClockTick,1000)}
function stopSpeed(){clearInterval(spTimer);const sec=(Date.now()-spT0)/1000,T=SPEED_TEXTS[spPick];spW=Math.round(T.words/(sec/60));
  const m=Math.floor(sec/60),s=Math.round(sec%60);
  $('spRes').textContent=`You read ${T.words} words in ${m?m+' min ':''}${s} sec: about ${spW} words a minute.`;
  let note=spW>400?'That’s very fast for Bible reading. If you skimmed, try again at your normal pace.':spW<70?'That’s quite slow. If you were interrupted, try again.':'Reading times in your plans will be based on this.';
  if(spPick==='ps128'&&spW<=400)note+=' Psalm 128 is short and well known, so you may read longer passages a little slower.';
  $('spNote').textContent=note;spW=Math.min(450,Math.max(60,spW));
  $('spStep2').hidden=true;$('spStep3').hidden=false}
function useSpeed(){track('speed_test');LS.set('brp.mywpm',spW);
  if(spFor==='plan'&&plan){plan.s.wpm=spW;plan.s.wv=2;persist(plan);renderTracker();toast(plan.s.pace==='min'?'Reading times updated. To change how much you read each day, use Edit plan.':`Reading times now use your speed: ${spW} words a minute`)}
  else{F.wpm=spW;changed();syncForm();toast(`Your speed is set: ${spW} words a minute`)}
  if(me&&sb)sb.auth.updateUser({data:{wpm:spW}}).then(({data})=>{if(data&&data.user)me=data.user}).catch(()=>{});
  $('speedBox').hidden=true}
function closeSpeed(){clearInterval(spTimer);$('speedBox').hidden=true}

// ---------- print / save as PDF ----------
function openPrint(){
  const st=isStory(plan.s);$('pTalkL').hidden=!st;$('pTalk').checked=st;
  document.querySelector(`input[name=pLay][value=${st?'roomy':'compact'}]`).checked=true;$('pHeads').checked=st;
  document.querySelectorAll('input[name=pLay]').forEach(r=>r.onchange=()=>{$('pHeads').checked=r.value==='roomy'});
  $('printBox').hidden=false;
}
function buildPrint(o){
  const s=plan.s,P=plan.portions,mt=plan.tracks.length>1,st=isStory(s);
  const css=getComputedStyle(document.documentElement);
  const pac=(PALS.find(p=>p[0]===themeNow().pal)||PALS[0]),probe=document.createElement('i');
  probe.style.cssText='position:absolute;color:var(--g2)';document.body.appendChild(probe);const acc=getComputedStyle(probe).color;probe.remove();
  const pn=st?`${STORYN[s.style]} readings`:presetName(s.books)||`${s.books.length} books`;
  const days=[1,2,3,4,5,6,0].filter(i=>s.dow[i]).map(i=>WDN[i]);
  const minsAll=P.map(p=>pw(p)/s.wpm),avg=minsAll.reduce((a,b)=>a+b,0)/(minsAll.length||1);
  const nDone=P.filter(done).length;
  const facts=[['Plan',SNAME[s.style]],['Reading',pn],['Bible version',s.ver],['Dates',`${fmtS(P[0]?P[0].d:s.start)} to ${fmtS(plan.end)}`],['Length',`${num(P.length)} reading days · about ${avg<1?'1':Math.round(avg)} min a day`],['Reading days',days.length===7?'Every day':days.join(', ')]];
  if(o.mine)facts.push(['Progress',`${num(nDone)} of ${num(P.length)} days ticked`]);
  facts.push(['Made with',`${location.host} · printed ${fmtS(T0())}`]);
  let h=`<div class="wm">Theora</div>
  <header class="ph"><div class="brand"><i></i>Theora</div><h1>${esc(plan.name)}</h1><div class="facts">${facts.map(([k,v])=>`<div><b>${k}</b>${esc(v)}</div>`).join('')}</div>${o.name?'<p class="owner">This plan belongs to:<span></span></p>':''}</header>`;
  let curM=-1,open=false;
  P.forEach((p,i)=>{
    const [y,m]=ymd(p.d);const key=y*12+m;
    if(key!==curM){if(open)h+='</ol></section>';h+=`<section class="mo"><h2>${MONL[m]} ${y}</h2><ol>`;curM=key;open=true}
    const items=p.r.map((r,ri)=>{const ok=o.mine&&!!p.x[ri];const hd=o.heads?headsFor(r,s,3).join(' · '):'';
      return `<div class="it"><span class="bx">${ok?'✓':''}</span><span>${mt?`<span class="tk">${esc(plan.tracks[r[0]])}</span>`:''}<span class="rf">${esc(readingLabel(r))}</span>${hd?`<span class="hd">${esc(hd)}</span>`:''}</span><span class="mn">${upMin(r[1]/s.wpm)} min</span></div>`}).join('');
    const talk=st&&o.talk?`<div class="talk">What happened? What does it show me about God?<div></div><div></div></div>`:'';
    h+=`<li><span class="dt"><span>${WDN[dow(p.d)]} ${ymd(p.d)[2]}${DEL?'.':''} ${MON[ymd(p.d)[1]]}</span><span class="dn">Day ${i+1}</span></span>${items}${talk}</li>`;
  });
  if(open)h+='</ol></section>';
  h+=`<p class="end">“Your word is a lamp to my feet and a light to my path.” Psalm 119:105</p>`;
  const d=$('printDoc');d.className=o.roomy?'roomy':'compact';d.style.setProperty('--pac',acc);d.style.setProperty('--pgold',pac[4]);d.innerHTML=h;
}
function doPrint(){
  track('print');
  const o={mine:document.querySelector('input[name=pTick]:checked').value==='mine',roomy:document.querySelector('input[name=pLay]:checked').value==='roomy',heads:$('pHeads').checked,talk:$('pTalk').checked,name:$('pName').checked};
  buildPrint(o);$('printBox').hidden=true;
  const t0=document.title;document.title=`${plan.name} · Theora`;
  setTimeout(()=>{window.print();document.title=t0},60);
}

// ---------- tracker render ----------
function renderHero(){
  const S=stats(),s=plan.s,pct=S.tw?S.dw/S.tw*100:0;
  if(document.activeElement!==$('tName'))$('tName').textContent=plan.name;
  const pn=isStory(s)?`${STORYN[s.style]} readings`:presetName(s.books)||`${s.books.length} books`;
  $('tMeta').textContent=`${SNAME[s.style]} · ${pn} · ${s.ver} · ${fmtS(s.start)} to ${fmtS(plan.end)}`;
  {const el=$('tPct'),fin=(pct>0&&pct<1?'<1':Math.round(pct))+'%',to=Math.round(pct);
   // the big percentage counts up once when a plan opens (not after every tick, and not with reduced motion)
   if(el.dataset.plan!==plan.id&&to>1&&!matchMedia('(prefers-reduced-motion: reduce)').matches){el.dataset.plan=plan.id;const t0=performance.now(),run=now=>{const f=Math.min(1,(now-t0)/900),e=1-Math.pow(1-f,3);el.textContent=(f<1?Math.round(to*e):fin.replace('%',''))+'%';if(f<1&&el.dataset.plan===plan.id)requestAnimationFrame(run)};requestAnimationFrame(run)}
   else{el.dataset.plan=plan.id;el.textContent=fin}}
  const nDone=plan.portions.filter(done).length;
  // the % counts how much of the plan's Bible text is read (by length), so a long day counts for more than a short one
  $('tPctSub').textContent=`of the plan’s text read · ${num(nDone)} of ${num(plan.portions.length)} days done`;
  $('tPctSub').title=T('Measured by the length of the readings, so a long reading counts for more than a short one.');
  const status=S.late?[`${S.late} day${S.late>1?'s':''} behind`,`${S.lateR} open reading${S.lateR>1?'s':''} from earlier days`,'warn']:S.ahead?[`${S.ahead} day${S.ahead>1?'s':''} ahead`,'read ahead of schedule','']:[S.t<s.start?'Not started':'On track',S.t<s.start?`starts ${fmtD(s.start)}`:'all caught up','' ];
  const fin=[fmtS(S.curEnd),S.curEnd>plan.end?`finish now · ${S.curEnd-plan.end} day${S.curEnd-plan.end>1?'s':''} after the planned ${fmtS(plan.end)}`:'finish date'];
  if(S.proj&&S.late)fin[1]+=` · at your pace, ${fmtS(S.proj)}`;
  const left=(S.tw-S.dw)/s.wpm/60;
  const FI=['cal','flag','target','flame'];$('tFigs').innerHTML=[S.t<s.start?[`${num(plan.portions.length)} days`,'of readings in this plan']:[`Day ${num(Math.min(S.dayNo,plan.portions.length))} of ${num(plan.portions.length)}`,'reading days'],status,fin,[S.st?`${S.st} day${S.st>1?'s':''}`:`${left<1?Math.round(left*60)+' min':num(left)+' h'}`,S.st?'reading streak':'of reading left']].map(([b,sp,c],i)=>`<div class="${c||''}"><b>${b}</b><span>${ic(i===3&&!S.st?'clock':FI[i])} ${sp}</span></div>`).join('');
  drawMap();drawJourney(S);drawTimeline(S);
}
// ---------- the journey: a winding road from start to finish, with you and the plan on it ----------
// Moses walking with his staff; feet at (0,0), about 50 tall
const MOSES=`<g class="moses"><ellipse cx="0" cy="0" rx="13" ry="3.2" fill="#00000038"/>
<path d="M12 2L13 -46" stroke="#7a4f2a" stroke-width="2.6" stroke-linecap="round"/>
<path d="M13 -46q1-7-4.5-7.5q-4.5 0-4.5 4.5" fill="none" stroke="#7a4f2a" stroke-width="2.6" stroke-linecap="round"/>
<path d="M-4 -1.5h5M3 -1.5h5" stroke="#5a3a22" stroke-width="3" stroke-linecap="round"/>
<path d="M-8 -1L-6 -27Q0 -31 6 -27L9 -1Z" fill="#c98a4b"/>
<path d="M-8 -1L-6 -27Q-3 -29.5 0 -29.5L-2 -1Z" fill="#8c5a34"/>
<path d="M-6.5 -16L7.5 -15.5" stroke="#e0ad2a" stroke-width="2"/>
<path d="M3 -24Q8 -20 12 -19" fill="none" stroke="#c98a4b" stroke-width="4.2" stroke-linecap="round"/>
<circle cx="12.4" cy="-19" r="2.3" fill="#d9a273"/>
<circle cx="0.5" cy="-34" r="5.6" fill="#d9a273"/>
<path d="M-4.5 -32Q-3 -21 1 -21Q5.5 -22 6 -32Q3.5 -30 1 -30.2Q-2 -30 -4.5 -32Z" fill="#eeeae2"/><circle cx="3.2" cy="-34.6" r=".95" fill="#3a2414"/><path d="M1.4 -36.6h3" stroke="#eeeae2" stroke-width="1"/>
<path d="M-6.8 -31.5Q-7.5 -41.5 0.5 -41.5Q8.5 -41.5 7.6 -33L6.4 -34.5Q5.2 -38.3 0.5 -38.3Q-4.5 -38.3 -4.8 -34L-6 -24Z" fill="#f2ead8"/>
<path d="M-5.8 -37.6Q0.5 -40.6 7 -37.4" fill="none" stroke="#8c5a34" stroke-width="1.4"/></g>`;
// Canaan, the promised land: green hills, a palm and a vine; base at (0,0) on the road's end
const CANAAN=`<circle cx="-14" cy="-30" r="7" fill="#f3c955" opacity=".9"/>
<path d="M-50 2Q-38 -22 -20 -12Q-8 -30 14 -6L16 2Z" fill="#6fbf73"/>
<path d="M-34 2Q-20 -12 -4 -6Q6 -12 16 -2V2Z" fill="#4e9f5a"/>
<path d="M-36 -2Q-35 -18 -31 -30" fill="none" stroke="#8a5a34" stroke-width="2.4" stroke-linecap="round"/>
<path d="M-31 -30q-9-3-14 3M-31 -30q-6-7-13-5M-31 -30q2-8 9-8M-31 -30q8-2 12 4M-31 -30q-1 6 -6 9" fill="none" stroke="#3f8a4a" stroke-width="2.6" stroke-linecap="round"/>
<g fill="#7b4fa0"><circle cx="3" cy="-15" r="2.2"/><circle cx="7.2" cy="-15" r="2.2"/><circle cx="5.1" cy="-11.4" r="2.2"/><circle cx="1" cy="-11.4" r="2.2"/><circle cx="9.2" cy="-11.4" r="2.2"/><circle cx="3" cy="-7.8" r="2.2"/><circle cx="7.2" cy="-7.8" r="2.2"/><circle cx="5.1" cy="-4.2" r="2.2"/></g>
<path d="M5 -17q1-4 4-5" fill="none" stroke="#3f8a4a" stroke-width="1.6" stroke-linecap="round"/>`;
// boy collecting manna, kneeling at the left of the basket, picking up a flake
const BOY=`<g class="boy" transform="translate(-4 -26) scale(1.3)"><path d="M6 87h44" stroke="#00000014" stroke-width="3" stroke-linecap="round"/>
<path d="M12 86Q10 76 18 74L30 74Q34 80 32 86Z" fill="#d39a6a"/>
<path d="M9 86h11" stroke="#8b5a35" stroke-width="3.4" stroke-linecap="round"/>
<path d="M14 76Q8 62 18 52Q26 47 33 52Q38 58 34 76Z" fill="#4f84bd"/>
<path d="M12 70Q22 72 35 69" stroke="#2f5d8f" stroke-width="2.4" fill="none"/>
<path d="M28 56Q38 64 41 80" fill="none" stroke="#4f84bd" stroke-width="5" stroke-linecap="round"/>
<circle cx="41.5" cy="81.5" r="2.6" fill="#d39a6a"/>
<ellipse cx="45.5" cy="85.5" rx="3.6" ry="2" fill="#fbf5e3" stroke="#d3bd84" stroke-width=".9"/>
<circle cx="29" cy="43" r="8" fill="#d39a6a"/>
<path d="M21 42Q20 33 29 33Q37 33 37 40Q33 37 28 38Q24 39 23 45Z" fill="#4a3020"/>
<circle cx="33.2" cy="44" r="1" fill="#2a1a10"/>
<path d="M32 47.5q2 1 3.4-.4" fill="none" stroke="#7a4a2a" stroke-width="1" stroke-linecap="round"/></g>`;
// Landmarks of the Exodus along the road; each drawn around its point on the road (0,0)
const SEA=`<path d="M-32 -2V-24q4-7 8-2t7-1t7 3V-2Z" fill="#3f97d0"/><path d="M32 -2V-24q-4-7-8-2t-7-1t-7 3V-2Z" fill="#3586bd"/>
<path d="M-30 -18q3-2 6 0t6 0t5 0M-30 -10q3-2 6 0t6 0t5 0M30 -18q-3-2-6 0t-6 0t-5 0M30 -10q-3-2-6 0t-6 0t-5 0" fill="none" stroke="#a9dcf7" stroke-width="1.3" stroke-linecap="round" opacity=".9"/>`
const SINAI=`<path d="M-38 -6L-8 -52L4 -40L12 -48L40 -6Z" fill="#9a7b62"/><path d="M-8 -52L-1 -41L-12 -30L-20 -24Z" fill="#b8987c"/><path d="M-8 -52L4 -40L12 -48L6 -36L-2 -42Z" fill="#eadfcf" opacity=".85"/>
<path d="M-26 -58q-2 -8 7 -8q3 -7 12 -4q8 -4 12 3q8 0 7 9Z" fill="#f4f6fa" opacity=".92"/>
<path d="M-3 -56l-3 8h4l-3 8" fill="none" stroke="#f3c955" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
const CAMP=`<path d="M-30 -6L-18 -28L-6 -6Z" fill="#d8c3a0"/><path d="M-18 -28L-14 -6H-22Z" fill="#8c6a4a"/><path d="M-18 -28v-4" stroke="#8c6a4a" stroke-width="1.6"/>
<path d="M2 -6L13 -24L24 -6Z" fill="#cdb38c"/><path d="M13 -24L16 -6H10Z" fill="#7c5a3e"/>
<path d="M27 -5h8" stroke="#7a4f2a" stroke-width="1.6" stroke-linecap="round"/><path d="M28 -6q3-9 6 0z" fill="#e78a3c"/><path d="M29.6 -6q1.4-4 2.8 0z" fill="#f3c955"/>`;
// pillar of cloud that goes before you
const PILLAR=`<path d="M-7 0Q-12 -20 -8 -40Q-14 -50 -6 -58Q-2 -66 6 -60Q14 -56 9 -46Q13 -22 8 0Z" fill="#ffffff" opacity=".55"/><path d="M-3 -10Q-5 -26 -2 -44" stroke="#ffffff" stroke-width="2" opacity=".5" fill="none" stroke-linecap="round"/>`;
const JPATH='M24 196C110 196 120 120 200 120S300 168 380 132 470 52 576 48';
let jRO=null;
function pview(){return LS.get('brp.pview','jour')==='map'?'map':'jour'}
function setPview(v){LS.set('brp.pview',v);document.querySelectorAll('[data-pv-tab]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.pvTab===v)));$('pjour').hidden=v!=='jour';$('bmap').hidden=v!=='map';$('pvT').textContent=T(v==='map'?'Your Bible map':'Your journey')}
function drawJourney(S){
  const box=$('pjour');if(!box||!plan)return;setPview(pview());
  if(!jRO&&window.ResizeObserver){let lw=box.clientWidth;jRO=new ResizeObserver(()=>{if(Math.abs(box.clientWidth-lw)>20&&plan&&!$('tracker').hidden){lw=box.clientWidth;box.dataset.plan=plan.id;drawJourney(stats())}});jRO.observe(box)}
  const tw=S.tw||1,f=Math.min(1,S.dw/tw);let due=0;for(const p of plan.portions)if(p.d<=S.t)due+=pw(p);const g=Math.min(1,due/tw);
  // the planned day for each milestone (25, 50, 75%)
  const mday=q=>{let c=0;for(const p of plan.portions){c+=pw(p);if(c>=q*tw-1e-6)return p.d}return plan.end};
  const still=box.dataset.plan===plan.id;box.classList.toggle('still',still);box.dataset.plan=plan.id;
  const diff=Math.round((f-g)*100),chip=f>=.999?'':S.late?`<span class="jchip late">${esc(T('Behind'))}</span>`:`<span class="jchip ok">${esc(T(diff>0?'Ahead':'On track'))}</span>`;
  const W=Math.round(Math.max(330,Math.min(600,box.clientWidth||600))),sx=W/600,ns=' vector-effect="non-scaling-stroke"';
  box.innerHTML=`<svg viewBox="0 0 ${W} 236" role="img" aria-label="${esc(T('Your journey'))}"><g transform="scale(${sx} 1)"><path class="hill"${ns} d="M0 236V170C80 120 150 150 230 110S380 40 460 70 560 60 600 40V236z"/><path class="road"${ns} d="${JPATH}"/><path class="jlane"${ns} d="${JPATH}"/><path class="done"${ns} id="jDone" d="${JPATH}" style="stroke-dasharray:0 9999"/></g><g id="jMarks"></g></svg>`+
    `<div class="jstats"><div class="y"><span>${esc(T('You’ve read'))}${chip}</span><b>${Math.round(f*100)}%</b><em><i style="width:${(f*100).toFixed(1)}%"></i></em></div><div><span>${esc(T('Target for today'))}</span><b>${Math.round(g*100)}%</b><em><i style="width:${(g*100).toFixed(1)}%"></i></em></div></div>`;
  const path=box.querySelector('.road'),L=path.getTotalLength(),pt=q=>{const p=path.getPointAtLength(L*Math.max(0,Math.min(1,q)));return {x:p.x*sx,y:p.y}};
  // the gold line's length in screen units (the road is drawn with non-scaling strokes, so dashes are measured on screen, not in path units)
  let Ls=0;{let o=pt(0);for(let i=1;i<=160;i++){const q=pt(i/160);Ls+=Math.hypot(q.x-o.x,q.y-o.y);o=q}}Ls*=(box.querySelector('svg').getBoundingClientRect().width||W)/W;const dash=`${(f*Ls).toFixed(1)} 99999`;if(still)$('jDone').style.strokeDasharray=dash;
  let m='';const z=pt(1);
  // landmarks of the Exodus instead of numbered milestones: the Red Sea (25%), Mount Sinai (50%), the camp in the wilderness (75%)
  // a landmark is in full colour once you've passed it; the date and % are in its tooltip, so the picture carries no labels
  const y=pt(f),LMS=[[.25,'Red Sea',SEA],[.5,'Mount Sinai',SINAI],[.75,'Camp in the wilderness',CAMP]];
  for(const [q,nm,art] of LMS){const p=pt(q),on=f+1e-9>=q;m+=`<g class="lm${on?' on':''}"><title>${esc(T(nm))} · ${q*100}% · ${esc(fmtS(mday(q)))}</title><g transform="translate(${p.x} ${p.y})">${art}</g></g>`}
  m+=`<g class="fin${f>=.999?' on':''}"><title>${esc(T('Canaan, the promised land'))}</title><g transform="translate(${z.x} ${z.y})">${CANAAN}</g></g>`;
  // the pillar of cloud goes just ahead of you
  if(f<.95){const c=pt(f+.045);m+=`<g class="pillar" transform="translate(${c.x} ${c.y})">${PILLAR}</g>`}
  m+=`<g class="you"><title>${esc(T('Moses with his staff: that’s you'))}</title><ellipse class="h" cx="${y.x}" cy="${y.y}" rx="16" ry="5"/><g transform="translate(${y.x} ${y.y+2}) scale(1.2)">${MOSES}</g><text class="tag" x="${y.x}" y="${y.y+(f<.07?-72:32)}" text-anchor="middle">${esc(T('You'))}</text></g>`;
  if(f<.999&&g>.03&&Math.abs(f-g)>.02){const p=pt(g);m+=`<g class="plan"><circle cx="${p.x}" cy="${p.y}" r="10"/><text class="tag" x="${p.x}" y="${p.y+(Math.abs(f-g)<.08?-72:32)}" text-anchor="middle">${esc(T('Target'))}</text></g>`}
  box.querySelector('#jMarks').innerHTML=m;
  if(!still)requestAnimationFrame(()=>requestAnimationFrame(()=>{const d=$('jDone');if(d)d.style.strokeDasharray=dash}));
}
// ---------- the Bible map: every book as a tile that fills as you read it ----------
const bkShort=b=>{const n=bkLocal(b).replace(/\.\s*/g,' ');const m=n.match(/^(\d)\s*(.*)$/);return m?m[1]+m[2].slice(0,2):n.slice(0,3)};
function bookWords(){const tot=new Float64Array(66),rd=new Float64Array(66);
  plan.portions.forEach(p=>p.r.forEach((r,ri)=>{for(const [b,c1,v1,c2,v2] of segsOf(r)){let w=0;for(let c=c1;c<=c2;c++){const vs=VW[b][c-1];if(!vs)continue;const a=c===c1?v1:1,z=c===c2?Math.min(v2,vs.length):vs.length;for(let v=a;v<=z;v++)w+=vs[v-1]||0}tot[b]+=w;if(p.x[ri])rd[b]+=w}}));
  return {tot,rd}}
function drawMap(){
  const box=$('bmap');if(!box||!plan)return;
  const {tot,rd}=bookWords(),inPlan=b=>tot[b]>0,f=b=>tot[b]?rd[b]/tot[b]:0;
  const np=plan.portions.find(p=>p.x.some(x=>!x)),nr=np&&np.r[np.x.findIndex(x=>!x)],nowB=nr?segsOf(nr)[0][0]:-1;
  const books=[...Array(66).keys()],planned=books.filter(inPlan),fin=planned.filter(b=>f(b)>=.999).length;
  const tile=b=>{const k=f(b),cls=!inPlan(b)?'out':k>=.999?'done':'';const pc=Math.round(k*100);
    return `<span class="bt ${cls}${b===nowB?' now':''}" style="--f:${(k*100).toFixed(1)}%;--k:${b}" title="${esc(bkLocal(b))}${inPlan(b)?` · ${pc}%`:''}" data-noi18n><i></i><b>${esc(bkShort(b))}</b></span>`};
  const part=(lab,from,to)=>{const bs=books.slice(from,to),pl=bs.filter(inPlan);return `<p class="tt"><span>${esc(T(lab))}</span><span>${pl.filter(b=>f(b)>=.999).length} / ${pl.length}</span></p><div class="tiles">${bs.map(tile).join('')}</div>`};
  box.classList.toggle('still',box.dataset.plan===plan.id);box.dataset.plan=plan.id;
  box.innerHTML=`<div class="mh"><span><span>${esc(T(`${fin} of ${planned.length} books finished`))}</span>${nowB>=0?` · <span>${esc(T('Reading now:'))}</span> <span data-noi18n>${esc(bkLocal(nowB))}</span>`:''}</span></div>`+
    part('Old Testament',0,39)+part('New Testament',39,66)+
    `<div class="lg"><span><i class="l1"></i>${esc(T('Finished'))}</span><span><i class="l2"></i>${esc(T('Being read'))}</span><span><i class="l3"></i>${esc(T('Not in this plan'))}</span></div>`;
}
function drawTimeline(S){
  const x0=plan.s.start,x1=Math.max(plan.end,S.curEnd,S.t)+1,P=d=>Math.max(0,Math.min(100,(d-x0)/(x1-x0)*100));
  // where the reader is: date in the plan's own schedule that matches words read
  let at=x0;for(let i=0;i<plan.pc.length;i+=2){if(plan.pc[i+1]<=S.dw)at=plan.pc[i]+1;else break}
  let h=`<i class="el" style="width:${P(S.t+1)}%"></i><i class="dn" style="width:${P(at)}%"></i>`;
  if(S.curEnd>plan.end)h+=`<i class="ext" style="left:${P(plan.end+1)}%;width:${P(S.curEnd+1)-P(plan.end+1)}%"></i>`;
  for(const d of plan.skipped)h+=`<i class="sk" style="left:${P(d)}%"></i>`;
  if(S.t>=x0&&S.t<x1)h+=`<i class="nowm" style="left:${P(S.t)}%"></i>`;
  {const tb=$('tlbar');tb.classList.toggle('still',tb.dataset.plan===plan.id);tb.dataset.plan=plan.id;tb.innerHTML=h}
  $('tlax').innerHTML=`<span>Start ${fmtS(x0)}</span><span>${S.dw?`Reading as far as ${fmtS(at)} in the plan`:''}</span><span>${S.curEnd>plan.end?`Planned ${fmtS(plan.end)} · now ${fmtS(S.curEnd)}`:`Finish ${fmtS(plan.end)}`}</span>`;
}
// ---------- daily manna: the reading streak (named "lamp" in the code from its first version) ----------
// Each day you read gathers manna. Only the plan's chosen reading days count: days not in the plan are left out.
// Any chosen reading day without a reading (also a skipped or pushed-back one) starts the streak again.
function lampCalc(p=plan){
  const t=T0(),R=new Set();for(const q of p.portions)for(const x of q.x)if(x)R.add(x);
  const st=p.s.start,rest=d=>!dayWeight(p.s,d);let cur=0,best=0,kind={};
  for(let d=st;d<t;d++){if(R.has(d)){cur++;kind[d]='read'}else if(rest(d))kind[d]='rest';else{cur=0;kind[d]='miss'}best=Math.max(best,cur)}
  if(R.has(t)){cur++;kind[t]='read'}else kind[t]=rest(t)?'rest':'open';best=Math.max(best,cur);
  return {cur,best,kind,t}
}
const LAMP_MS=[[7,'A week of daily manna! Keep gathering.'],[30,'30 days! “Give us this day our daily bread.”'],[100,'100 days of manna. He gives faithfully every morning.'],[365,'A whole year of days in the Word!']];
// the streak picture: a boy gathering manna into a basket that fills with manna as the streak grows; an empty basket with flakes on the ground when it's 0
function lampSvg(n){const lv=n<=0?0:n<3?1:n<7?2:n<14?3:n<30?4:5,cnt=[0,3,6,10,15,21][lv];let w='',k=0;
  for(let r=0;r<6&&k<cnt;r++){const c=6-r;for(let i=0;i<c&&k<cnt;i++,k++)w+=`<ellipse class="mn" cx="${60+(i-(c-1)/2)*14}" cy="${55-r*6.5}" rx="7.6" ry="4" fill="#fbf5e3" stroke="#d3bd84" stroke-width="1.1"/>`}
  const flakes=lv?'':[[66,89],[132,86],[142,82],[147,90]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="3.4" ry="1.9" fill="#fbf5e3" stroke="#d3bd84" stroke-width=".9"/>`).join('');
  return `<svg viewBox="0 0 150 94" aria-hidden="true">${flakes}<g transform="translate(42 7) scale(.9)">${w}
  <path d="M14 58h92l-10 30H24z" fill="#c9a77c"/><path d="M14 58h92" stroke="#a9875c" stroke-width="4.5" stroke-linecap="round"/>
  <path d="M19 68h82M22 78h76" stroke="#a9875c" stroke-width="1.5" opacity=".7"/><path d="M36 60l-3 27M50 60l-1 27M64 60l1 27M78 60l3 27M92 60l-1 6" stroke="#a9875c" stroke-width="1.2" opacity=".5"/></g>${BOY}</svg>`}
function lampHtml(){
  const L=lampCalc(),t=L.t;let wk='';
  // one slot for each reading day in a week (5 on a Mon–Fri plan), the latest ending today; days off are left out
  const n=[0,1,2,3,4,5,6].filter(i=>plan.s.dow[i]).length||7,ds=[];
  for(let d=t;ds.length<n&&d>t-60;d--)if(dayWeight(plan.s,d)||n===7)ds.unshift(d);
  for(const d of ds){const k=L.kind[d]||'fut';wk+=`<span class="ld ${k}"><i></i><b>${WDN[dow(d)].slice(0,2)}</b></span>`}
  const out=L.cur===0&&L.best>0;
  return `<div class="lamp"><div class="lpic">${lampSvg(L.cur)}</div><div class="ltx"><p class="lk">${esc(T('Daily manna'))}</p>`+
   `<h3>${L.cur?esc(T(`${L.cur}-day reading streak`)):esc(T(out?'Gather your manna again today':'Gather today’s manna'))}</h3>`+
   `<p class="small">${out?esc(T('“His compassions fail not. They are new every morning.” Lamentations 3:22–23')):esc(T('“Man does not live on bread alone, but on every word that comes from the mouth of the LORD.” Deuteronomy 8:3'))}</p>`+
   `<div class="lweek">${wk}</div>${L.best>L.cur?`<p class="small lnote">${esc(T(L.best===1?'Best: 1 day':`Best: ${L.best} days`))}</p>`:''}</div></div>`;
}
// ---------- today: the reading for today comes first; the numbers come after ----------
function todayStats(S){
  const pct=S.tw?S.dw/S.tw*100:0,L=lampCalc();
  return `<div class="tstat"><button type="button" class="tsi" data-nav="progress"><b>${pct>0&&pct<1?'&lt;1':Math.round(pct)}%</b><span>${esc(T('of the plan read'))}</span></button>`+
   `<button type="button" class="tsi" data-nav="progress"><b>${esc(T(L.cur===1?'1 day':`${L.cur} days`))}</b><span>${esc(T('reading streak'))}</span></button>`+
   `<button type="button" class="tsi" data-nav="progress"><b>${esc(fmtS(Math.max(plan.end,S.curEnd)))}</b><span>${esc(T('finish date'))}</span></button></div>`;
}
function renderToday(){
  const S=stats(),t=S.t,P=plan.portions,box=$('todayBox'),N=P.length;
  const idx=P.map((p,i)=>i).filter(i=>P[i].d===t);
  const head=(k,title,sub)=>`<p class="tk">${ic(k)}<span class="tkt">${title}</span></p>`+(sub?`<p class="tsub">${sub}</p>`:'');
  const dayOf=i=>esc(T(`Day ${num(i+1)} of ${num(N)}`));
  const actions=(is)=>{const open=is.flatMap(i=>P[i].r.map((r,ri)=>[i,ri]).filter(([i2,ri])=>!P[i2].x[ri]));const [i0,r0]=open[0]||[is[0],0];
    return `<div class="tacts">`+(open.length?`<a class="btn pri" id="todayOpen" href="${esc(link(P[i0].r[r0]))}" target="_blank" rel="noopener">${ic('book')}${esc(T('Read today’s Scripture'))}</a><button type="button" class="btn" id="todayDone" data-pis="${is.join(',')}">${ic('check')}${esc(T('Mark as read'))}</button>`:`<span class="tdone">${ic('check')}${esc(T('All read for today. Well done!'))}</span>`)+
     `<button type="button" class="btn askq" data-askp="${i0}" data-askr="${r0}" id="todayAsk" title="${esc(T('Ask Theora about this reading'))}">${esc(T('Ask Theora'))}</button></div>`};
  let h='<div class="tcard">';
  if(S.dw>=S.tw){h+=head('flag',esc(T('Finished')))+`<p>${esc(T('Every reading in this plan is ticked. Well done.'))}</p>`}
  else if(t<plan.s.start){h+=head('cal',esc(T(`Starts ${fmtD(plan.s.start,true)}`)),`<span>${dayOf(0)}</span> · <span>${esc(T('Your first reading:'))}</span>`)+`<div class="trd">${P[0].r.map((r,ri)=>readHtml(0,ri)).join('')}</div>`}
  else if(idx.length){const mn=upMin(idx.reduce((a,i)=>a+pw(P[i]),0)/plan.s.wpm);
    h+=head('sun',`<span>${esc(T('Today’s reading'))}</span> · <span>${esc(fmtD(t))}</span>`,`<span>${dayOf(idx[0])}</span> · <span>${esc(T(`about ${mn} min`))}</span> · <span data-noi18n>${esc(plan.name)}</span>`)+
     `<div class="trd">${idx.map(i=>P[i].r.map((r,ri)=>readHtml(i,ri,1)).join('')).join('')}</div>`+(isStory(plan.s)?`<p class="kidq"><b>Talk about it:</b> What happened in the story? What does it show you about God?</p>`:'')+actions(idx)}
  else{const n=P.findIndex(p=>p.d>t&&!done(p));h+=head('sun',esc(T('No reading today')),n>=0?`<span>${esc(T(`Next: ${fmtD(P[n].d)}`))}</span> · <span>${dayOf(n)}</span>`:'')+(n>=0?`<div class="trd">${P[n].r.map((r,ri)=>readHtml(n,ri)).join('')}</div>`:'')}
  if(S.late)h+=`<div class="notice"><p style="margin:0 0 10px"><b>${S.lateR} reading${S.lateR>1?'s':''}</b> from earlier days ${S.lateR>1?'are':'is'} still open.</p><div class="acts"><button class="btn" id="restartBtn">${ic('sun')}Restart from today</button>${plan.end>=t?`<button class="btn" id="spreadBtn">${ic('route')}Spread over the days left</button>`:''}<button class="btn" id="showOpen">${ic('list')}Show them</button></div></div>`;
  const skippable=idx.filter(i=>!done(P[i]));
  h+=`<div class="spd">`+(skippable.length?`<button type="button" class="linkbtn" data-skip="${skippable[0]}">${ic('flag')}${esc(T('Skip today'))}</button>`:'<span></span>')+`<label>Reading speed <select class="inp" id="planWpm">${wpmOpts(plan.s.wpm)}</select></label><button type="button" class="linkbtn" id="speedTestP">${ic('clock')}Test my speed</button></div>`;
  h+='</div><div class="tside">'+todayStats(S)+lampHtml()+'</div>';box.innerHTML=h;
}
function monthKey(dn){const [y,m]=ymd(dn);return y*12+m}
function listItems(){
  const f=$('filter').value,t=T0(),items=[];
  plan.portions.forEach((p,i)=>{if(f==='up'&&p.d<t)return;if(f==='open'&&done(p))return;items.push({d:p.d,i})});
  if(f!=='open')plan.skipped.forEach(d=>{if(f==='up'&&d<t)return;items.push({d,sk:1})});
  return items.sort((a,b)=>a.d-b.d||(a.sk?-1:1));
}
function rowHtml(it){
  const t=T0();
  if(it.sk)return `<div class="row skipped"><div class="dt"><b>${fmtD(it.d)}</b></div><div style="padding-top:8px">Skipped. Readings moved on.</div><div class="side"><button class="btn skip" data-unskip="${it.d}">Undo</button></div></div>`;
  const p=plan.portions[it.i],ad=done(p);
  return `<div class="row${p.d===t?' now':''}${!ad&&p.d<t?' late':''}${ad?' alldone':''}" id="row${it.i}"><div class="dt"><b>${fmtD(p.d)}</b>Day ${it.i+1}</div><div>${p.r.map((r,ri)=>readHtml(it.i,ri)).join('')}</div><div class="side"><span>${mins(p)} min</span>${ad?'':`<button class="btn skip" data-skip="${it.i}">Skip</button>`}</div></div>`;
}
function monthHead(k,its){
  const ps=its.filter(x=>!x.sk).map(x=>plan.portions[x.i]),dn=ps.filter(done).length;
  const pc=ps.length?Math.round(dn/ps.length*100):0;
  return `<h3>${MONL[k%12]} ${Math.floor(k/12)}</h3><span class="mcount">${dn} of ${ps.length} days read</span><span class="mbar" style="--n:${Math.max(1,ps.length)}" data-st="${pc>=100?'done':k===monthKey(T0())?'now':pc>0?'part':''}"><i style="width:${pc}%"></i></span><span class="mpct">${pc}%</span>`;
}
function renderList(){
  if($('view').value==='cal'){track('calendar');$('list').hidden=true;$('calBox').hidden=false;renderCal();return}
  $('list').hidden=false;$('calBox').hidden=true;
  const items=listItems(),groups=new Map(),t=T0();
  for(const it of items){const k=monthKey(it.d);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(it)}
  const keys=[...groups.keys()],tk=monthKey(t);
  let openK=keys.filter(k=>k===tk||k===monthKey(t+20));if(!openK.length)openK=keys.slice(0,1);
  if($('filter').value==='open')openK=keys.slice(0,2);
  $('list').innerHTML=keys.length?keys.map(k=>`<details class="mo" data-k="${k}"${openK.includes(k)?' open':''}><summary>${monthHead(k,groups.get(k))}</summary><div class="mb">${openK.includes(k)?groups.get(k).map(rowHtml).join(''):''}</div></details>`).join(''):'<p class="small" style="padding:16px 0">Nothing to show here.</p>';
  renderList.groups=groups;
}
function renderCal(){
  const P=plan.portions,t=T0();
  if(calM==null){calM=monthKey(Math.max(Math.min(t,P[P.length-1].d),P[0].d))}
  const y=Math.floor(calM/12),m=calM%12,first=dnOf(y,m,1),lastD=dnOf(m===11?y+1:y,(m+1)%12,1)-1;
  const byD=new Map();P.forEach((p,i)=>{if(!byD.has(p.d))byD.set(p.d,[]);byD.get(p.d).push(i)});
  const sk=new Set(plan.skipped);
  let h=`<div class="calnav"><button class="btn" id="calPrev" aria-label="Previous month">‹</button><h3>${MONL[m]} ${y}</h3><button class="btn" id="calNext" aria-label="Next month">›</button></div><div class="cal">`+['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>`<div class="h">${d}</div>`).join('');
  const lead=(dow(first)+6)%7;
  for(let i=0;i<lead;i++)h+='<div class="c out"></div>';
  for(let d=first;d<=lastD;d++){
    const ids=byD.get(d)||[],ad=ids.length&&ids.every(i=>done(P[i])),late=ids.some(i=>!done(P[i]))&&d<t;
    const refs=ids.map(i=>P[i].r.map(readingLabel).join('; ')).join('; ');
    h+=`<div class="c${d===t?' now':''}${ad?' done':''}${late?' late':''}${sk.has(d)?' sk':''}"><div class="n"><span>${ymd(d)[2]}</span>${ids.length?`<input type="checkbox" data-day="${d}" aria-label="Mark ${fmtD(d)} read"${ad?' checked':''}>`:''}</div><div class="rf">${sk.has(d)?'Skipped':esc(refs)}</div></div>`;
  }
  $('calBox').innerHTML=h+'</div>';
}
function renderSel(){}
// ---------- views & navigation ----------
let view='plan',navSel='today';
const NAV_OF={plan:null,new:'plans',plans:'plans',account:'account',together:'together',contact:null};
function markNav(){[['topRead','read'],['topStory','about']].forEach(([id,v])=>{const e=$(id);if(e)e.setAttribute('aria-current',view===v?'page':'false')});const k=view==='plan'?navSel:NAV_OF[view];document.querySelectorAll('#tabs [data-nav]').forEach(b=>b.setAttribute('aria-current',b.dataset.nav===k?'page':'false'))}
function firstName(){return me&&me.user_metadata&&String(me.user_metadata.first_name||'').trim()}
function renderGreet(){
  const h=new Date().getHours(),g=h<12?'Good morning':h<18?'Good afternoon':'Good evening',n=firstName();
  const txt=me?(n?`${g}, ${n}`:g):'';
  for(const id of ['greetT','greetB','greetP','greetP2','greetG']){const el=$(id);if(!el)continue;el.textContent=txt;el.hidden=!txt}
  const ask=$('nameAsk');if(ask)ask.hidden=!(me&&!n);
}
function navGo(k){
  navSel=k;
  if(k==='plans')return show('plans');
  if(k==='account')return show('account');
  if(k==='together'){openGroup=null;return show('together')}
  if(!plan&&!(cur&&plans[cur]))return show(Object.keys(plans).length?'plans':'new');
  show('plan');
  const tgt=k==='today'?$('todaySec'):k==='readings'?$('readings'):null;
  requestAnimationFrame(()=>{if(tgt)tgt.scrollIntoView({behavior:'smooth',block:'start'});else window.scrollTo({top:0,behavior:'smooth'})});
}
function renderPlans(){
  const ps=Object.values(plans).sort((a,b)=>(b.u||0)-(a.u||0)),t=T0();
  $('plansList').innerHTML=ps.length?ps.map(p=>{
    let dw=0,tw=0,late=0;for(const q of p.portions){q.r.forEach((r,i)=>{tw+=r[1];if(q.x[i])dw+=r[1]});if(q.d<t&&!q.x.every(Boolean))late++}
    const pct=tw?Math.round(dw/tw*100):0,end=p.portions.length?p.portions[p.portions.length-1].d:p.end;
    const st=t<p.s.start?`Starts ${fmtS(p.s.start)}`:dw>=tw?'Finished':late?`${late} day${late>1?'s':''} behind`:'On track';
    return `<div class="pcard${p.id===cur?' cur':''}"><span class="pthumb">${ART[artFor(p.s)]}</span><button class="po" data-open="${esc(p.id)}"><span class="pn">${esc(p.name)}</span><span class="pm">${esc(SNAME[p.s.style]||'')} · ${fmtS(p.s.start)} to ${fmtS(end)}</span><span class="pb"><i style="width:${pct}%"></i></span><span class="ps"><b>${pct}%</b> read · <span class="${late&&dw<tw&&t>=p.s.start?'lt':''}">${st}</span></span></button><div class="pact"><button class="btn" data-edit="${esc(p.id)}">Edit</button><button class="btn" data-del="${esc(p.id)}">Delete</button></div></div>`}).join('')
    :'<p class="small">No plans yet. Create your first one.</p>';
}
async function shareApp(){
  track('share_app');
  const url=location.origin+'/',text='Theora: a free Bible reading plan that fits your life and adapts when you miss a day.';
  try{if(navigator.share){await navigator.share({title:'Theora',text,url});return}}catch(e){if(e&&e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(text+' '+url);toast('Link copied. Paste it into WhatsApp, email or anywhere.')}catch(e){toast(url)}
}
function renderContact(){
  const md=me&&me.user_metadata||{};
  if(!$('cName').value)$('cName').value=[md.first_name,md.last_name].filter(Boolean).join(' ');
  if(!$('cEmail').value&&me)$('cEmail').value=me.email;
  $('cMail').hidden=!SITE.contactEmail;
  if(SITE.contactEmail){$('cMailA').textContent=SITE.contactEmail;$('cMailA').href='mailto:'+SITE.contactEmail}
}
let cFiles=[];
const OKTYPE=/^(image\/(png|jpe?g|webp|gif|heic|heif)|application\/pdf)$/;
function addFiles(list){
  for(const f of list){
    if(cFiles.length>=3){toast('You can attach up to 3 files.');break}
    if(!OKTYPE.test(f.type)){toast(`“${f.name}” isn’t an image or PDF.`);continue}
    if(f.size>5*1024*1024){toast(`“${f.name}” is larger than 5 MB.`);continue}
    cFiles.push(f);
  }
  renderFiles();
}
function renderFiles(){
  $('cList').innerHTML=cFiles.map((f,i)=>`<li>${/^image\//.test(f.type)?`<img alt="" src="${URL.createObjectURL(f)}">`:'<span class="pdf">PDF</span>'}<span class="fn">${esc(f.name)}</span><span class="small">${(f.size/1024<1000?Math.max(1,Math.round(f.size/1024))+' KB':(f.size/1048576).toFixed(1)+' MB')}</span><button type="button" class="x" data-rmfile="${i}" aria-label="Remove ${esc(f.name)}">×</button></li>`).join('');
}
async function sendFeedback(e){
  e.preventDefault();
  const out=$('cOut'),say=(t,bad)=>{out.textContent=t;out.className=bad?'err':'ok';out.hidden=false};
  if($('cHp').value)return say('Thank you! Your message has been sent.');      // filled only by spam robots
  const msg=$('cMsg').value.trim(),email=$('cEmail').value.trim();
  if(msg.length<3)return say('Please write a message first.',1);
  if(email&&!/^\S+@\S+\.\S+$/.test(email))return say('That email address doesn’t look right. You can also leave it empty.',1);
  if(Date.now()-(sendFeedback.t||0)<30000)return say('Thanks! Please wait a moment before sending another message.',1);
  if(!sb)return say('Sending isn’t possible right now. Please try again later.',1);
  $('cGo').disabled=true;
  const paths=[],folder=(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2));
  for(const [i,f] of cFiles.entries()){
    say(`Uploading ${i+1} of ${cFiles.length}…`);
    const ext=(f.name.match(/\.[A-Za-z0-9]{1,5}$/)||[''])[0].toLowerCase(),path=`${folder}/${i+1}${ext}`;
    const {error:ue}=await sb.storage.from('feedback').upload(path,f,{contentType:f.type,upsert:false});
    if(ue){$('cGo').disabled=false;return say('Sorry, an attachment could not be uploaded. Try a smaller file, or send the message without it.',1)}
    paths.push(path);
  }
  const {error}=await sb.from('feedback').insert({name:$('cName').value.trim().slice(0,80)||null,email:email.slice(0,120)||null,topic:$('cTopic').value,message:msg.slice(0,2000),page:prevView,attachments:paths});
  $('cGo').disabled=false;
  if(error)return say('Sorry, your message could not be sent. Please try again later.',1);
  sendFeedback.t=Date.now();track('feedback_send');$('cMsg').value='';cFiles=[];renderFiles();
  say('Thank you! Your message has been sent.'+(email?' We may reply to '+email+'.':''));
}
let giveAmt=10;
function openGive(auto){
  if(auto&&anyOverlay())return;
  const g=SITE.give;$('gSoon').hidden=payOn();
  $('gLink').hidden=!g.link;if(g.link){$('gLink').href=g.link;$('gLink').textContent=g.linkLabel}
  $('gBank').hidden=!g.iban;
  if(g.iban){$('gHolder').textContent=g.holder;$('gIban').textContent=g.iban.replace(/\s/g,'').replace(/(.{4})/g,'$1 ').trim();$('gBic').textContent=g.bic;$('gBicRow').hidden=!g.bic;$('gBic').hidden=!g.bic;$('gRef').textContent=g.reference;drawQR()}
  $('gNever').hidden=!auto;$('giveBox').hidden=false;track(auto?'give_prompt':'give_open');
  if(auto)LS.set('brp.giveLast',Date.now());
}
function drawQR(){
  const g=SITE.give,amt=giveAmt>0?'EUR'+giveAmt.toFixed(2):'';
  // EPC QR code ("GiroCode"): banking apps in Austria, Germany and much of the EU fill in the transfer from it
  const data=['BCD','002','1','SCT',g.bic||'',g.holder.slice(0,70),g.iban.replace(/\s/g,''),amt,'','',g.reference.slice(0,140)].join('\n');
  try{const q=qrcode(0,'M');q.addData(data);q.make();$('gQr').innerHTML=q.createSvgTag({cellSize:4,margin:2,scalable:true,alt:'Bank transfer QR code'})}catch(e){$('gQr').textContent=''}
  document.querySelectorAll('[data-amt]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.amt===giveAmt)));
}
function maybeAskGive(){
  if(!SITE.give.autoAsk)return;
  if(LS.get('brp.giveNever',0))return;
  if(Date.now()-LS.get('brp.giveLast',0)<SITE.give.askEveryDays*864e5)return;
  let n=0;for(const p of Object.values(plans))for(const q of p.portions)for(const x of q.x)if(x)n++;
  if(n<SITE.give.askAfterReadings)return;
  setTimeout(()=>{if(!anyOverlay())openGive(true)},1500);
}

// ---------- Themes: colour palette + light / dark / automatic ----------
const PALS=[["calm", "Calm blue", "Classic"], ["burgundy", "Burgundy & gold", "Classic"], ["navy", "Midnight navy", "Classic"], ["royal", "Royal purple", "Classic"], ["sand", "Parchment", "Classic"], ["charcoal", "Charcoal", "Classic"], ["snow", "Snow", "Seasonal"], ["christmas", "Christmas", "Seasonal"], ["rose", "Rose", "Pink & pastel"], ["blush", "Blush", "Pink & pastel"], ["lavender", "Lavender", "Pink & pastel"], ["mint", "Mint", "Pink & pastel"], ["peach", "Peach", "Pink & pastel"], ["forest", "Forest green", "Nature"], ["ocean", "Ocean teal", "Nature"], ["meadow", "Meadow", "Nature"], ["autumn", "Autumn", "Nature"], ["rainbow", "Rainbow", "Kids"], ["sky", "Sky & sunshine", "Kids"], ["pyear", "Sunrise path", "Plan pictures"], ["pchrono", "Timeline", "Plan pictures"], ["pmix", "Woven streams", "Plan pictures"], ["pmcheyne", "Candlelight", "Plan pictures"], ["pgospels", "Galilee", "Plan pictures"], ["pnt", "Journeys", "Plan pictures"], ["ppsprov", "Night harp", "Plan pictures"], ["pkids", "Rainbow ark", "Plan pictures"], ["pkidjesus", "Bethlehem star", "Plan pictures"], ["ppreteen", "Garden to city", "Plan pictures"], ["ppreluke", "Open road", "Plan pictures"], ["ppreprov", "Deep roots", "Plan pictures"], ["pcustom", "Blueprint", "Plan pictures"]];
// "Match my plan": the colours follow the picture of the plan you are reading
PALS.unshift(['auto','Match my plan','Automatic']);
{const gr=g=>g==='Automatic'?0:g==='Plan pictures'?1:2;PALS.sort((a,b)=>gr(a[2])-gr(b[2]))}
function autoPal(){const p=plan||(cur&&plans[cur]);return p&&p.s?'p'+artFor(p.s):'burgundy'}
function syncAutoPal(){if(themeNow().pal!=='auto')return;const k=autoPal(),r=document.documentElement;LS.set('brp.theme.auto',k);if(k==='burgundy')r.removeAttribute('data-pal');else if(r.getAttribute('data-pal')!==k)r.setAttribute('data-pal',k)}
// the default theme for anyone who has not picked one: Calm blue
const DEFPAL='calm';
const MODES=[['auto','Automatic','auto'],['light','Light','sun'],['dark','Dark','moon']];
function themeNow(){const t=LS.get('brp.theme',{})||{};return {pal:t.pal==null?DEFPAL:PALS.some(p=>p[0]===t.pal)?t.pal:'burgundy',mode:['light','dark'].includes(t.mode)?t.mode:'auto'}}
function applyTheme(t){
  const r=document.documentElement;
  const pal=t.pal==='auto'?autoPal():t.pal;if(t.pal==='auto')LS.set('brp.theme.auto',pal);
  if(pal&&pal!=='burgundy')r.setAttribute('data-pal',pal);else r.removeAttribute('data-pal');
  if(t.mode==='light'||t.mode==='dark')r.setAttribute('data-theme',t.mode);else r.removeAttribute('data-theme');
    const dark=t.mode==='dark'||(t.mode!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches);
  const m=document.querySelector('meta[name=theme-color]');if(m){const c=document.createElement('i');c.style.cssText='position:absolute;color:var(--ox)';document.body.appendChild(c);m.content=getComputedStyle(c).color;c.remove()}
  if(view==='plan'&&plan)try{renderTracker()}catch(e){}
}
async function setTheme(part,save=true){
  const t={...themeNow(),...part};LS.set('brp.theme',t);applyTheme(t);
  document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===t.mode));
  document.querySelectorAll('[data-pal]').forEach(b=>{if(b.classList.contains('sw'))b.setAttribute('aria-pressed',b.dataset.pal===t.pal)});
  if(save)track('theme_change');
  if(save&&me&&sb){try{const {data}=await sb.auth.updateUser({data:{theme:t}});if(data&&data.user)me=data.user}catch(e){}}
}
function setLang(l){LS.set('brp.lang',l);if(me&&sb){sb.auth.updateUser({data:{lang:l}}).finally(()=>location.reload())}else location.reload()}
function adoptAccountLang(){const l=me&&me.user_metadata&&me.user_metadata.lang;if((l==='de'||l==='en')&&l!==LANG&&!LS.get('brp.lang',null)){LS.set('brp.lang',l);location.reload()}}
function adoptAccountTheme(){adoptAccountLang();{const pm=me&&me.user_metadata&&me.user_metadata.prog;if(['anim','still','off'].includes(pm))LS.set('brp.prog',pm)}const w=me&&me.user_metadata&&me.user_metadata.wpm;if(w>=60&&w<=450&&!LS.get('brp.mywpm',0))LS.set('brp.mywpm',w);const t=me&&me.user_metadata&&me.user_metadata.theme;if(t&&t.pal){const c=themeNow();if(c.pal!==t.pal||c.mode!==t.mode){LS.set('brp.theme',{pal:t.pal,mode:t.mode||'auto'});applyTheme(themeNow())}}}
function appearanceHTML(){
  const t=themeNow();
  return `<section class="appear" aria-labelledby="apH"><h2 id="apH">${ic('palette')}Appearance</h2>
  ${I18N_READY?`<p class="small" style="margin:4px 0 10px">Language · Sprache</p>
  <div class="tseg" role="group" aria-label="Language" data-noi18n><button type="button" id="langEn" aria-pressed="${!DEL}">English</button><button type="button" id="langDe" aria-pressed="${DEL}">Deutsch</button></div>`:''}
  <p class="small" style="margin:18px 0 10px">Light or dark</p>
  <div class="tseg" role="group" aria-label="Light or dark">${MODES.map(([k,l,i])=>`<button type="button" data-mode="${k}" aria-pressed="${t.mode===k}">${ic(i)}${l}</button>`).join('')}</div>
  <p class="small" style="margin:8px 0 0">Automatic follows your phone or computer, so it turns dark at night if your device does.</p>
  <p class="small" style="margin:18px 0 0">Colour theme</p>
  ${[...new Set(PALS.map(p=>p[2]))].map(g=>`<p class="swgrp">${g}</p><div class="swatches" role="group" aria-label="${g} themes">${PALS.filter(p=>p[2]===g).map(([k,l])=>`<button type="button" class="sw" data-pal="${k}" aria-pressed="${t.pal===k}"><div class="pv" data-pv="${k==="auto"?autoPal():k}"><i></i><b></b></div><span>${l}</span></button>`).join('')}</div>`).join('')}
  ${me?'<p class="small" style="margin-top:10px">Saved to your account, so your other devices use it too.</p>':''}</section>`;
}
function wireAppearance(){
  document.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>setTheme({mode:b.dataset.mode})));
  document.querySelectorAll('.sw[data-pal]').forEach(b=>b.addEventListener('click',()=>setTheme({pal:b.dataset.pal})));
}
try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>applyTheme(themeNow()))}catch(e){}
function renderAccount(){
  const box=$('acctBody');
  if(!me){box.innerHTML=`<h1>${ic('user')}You’re not signed in</h1><p class="lede2">Right now your plans are saved only in this browser. Create a free account to keep them safe and use them on every device.</p><div class="acts"><button class="btn pri" id="toAuth">Sign in or create account</button><button class="btn" id="exportAll">Download all my plans</button></div><label class="consent" style="display:flex;margin-top:22px;font-size:15px"><input type="checkbox" id="angelTog"${angelOn()?' checked':''}> Show Theora the angel with encouraging verses</label>${progSetHTML()}${appearanceHTML()}`;$('angelTog').addEventListener('change',e=>{track(e.target.checked?'angel_back':'angel_hide');LS.set('brp.angelOff',e.target.checked?0:1);angelVisible()});$('progSel').addEventListener('change',e=>setProg(e.target.value));wireAppearance();return}
  const md=me.user_metadata||{};
  box.innerHTML=`<h1 id="greetP"></h1><p class="lede2">Signed in as <b>${esc(me.email)}</b></p>
  <form id="nameForm" class="namef"><div><label for="fn">First name</label><input class="inp" id="fn" autocomplete="given-name" maxlength="40" value="${esc(md.first_name||'')}"></div><div><label for="ln">Last name</label><input class="inp" id="ln" autocomplete="family-name" maxlength="60" value="${esc(md.last_name||'')}"></div><button class="btn pri" type="submit">Save name</button></form>
  <label class="consent" style="display:flex;margin-top:22px;font-size:15px"><input type="checkbox" id="angelTog"${angelOn()?' checked':''}> Show Theora the angel with encouraging verses</label>
  ${progSetHTML()}
  ${appearanceHTML()}
  <div class="acts" style="margin-top:22px"><button class="btn" id="signOut">${ic('logout')}Sign out</button><button class="btn" id="exportAll">${ic('download')}Download all my data</button><button class="btn" id="toContact">${ic('mail')}Contact & feedback</button><button class="btn" id="acctRead">${ic('route')}How to read the Bible</button><button class="btn" id="acctApp">${ic('book')}About the app</button><button class="btn" id="acctAbout">${ic('heart')}Why I built this</button>${giveOn()?`<button class="btn" id="openGive">${ic('gift')}Give</button>`:''}<a class="btn" href="/privacy.html">${ic('shield')}Privacy notice</a></div>
  <p class="small" style="max-width:720px">Your plans are stored safely in your account. “Download all my data” saves a copy of your name, email and every plan to your device as one file, which you can also use with “Restore from a backup”.</p>
  <p id="admLinkP" data-noi18n${isAdmin?'':' hidden'}><a href="/admin" data-route class="btn">Dashboard (only you see this)</a></p>
  <div class="danger"><h2>${ic('trash')}Delete account</h2><p class="small">This removes your name, email and every plan and tick for good. Copy a backup first if you want to keep a plan.</p><button class="btn" id="delAcct" style="color:var(--late)">Delete my account</button></div>`;
  $('nameForm').addEventListener('submit',saveName);
  wireAppearance();
  $('angelTog').addEventListener('change',e=>{track(e.target.checked?'angel_back':'angel_hide');LS.set('brp.angelOff',e.target.checked?0:1);angelVisible();if(e.target.checked)angelSay({msg:'Hello again! I’m glad to be back.'})});
  $('progSel').addEventListener('change',e=>setProg(e.target.value));
}
async function saveName(e){
  e.preventDefault();
  const first_name=$('fn').value.trim().slice(0,40),last_name=$('ln').value.trim().slice(0,60);
  if(!first_name){toast('Please enter your first name.');return}
  const {data,error}=await sb.auth.updateUser({data:{first_name,last_name}});
  if(error){toast('Could not save your name: '+error.message);return}
  me=data.user;renderGreet();toast(`Thanks, ${first_name}!`);
}
// "How to read the Bible": passage links, the two reading paths and the study-method tabs
let readInit=false;
function initRead(){
  document.querySelectorAll('#readView a.ref').forEach(a=>{a.href=DEL?`https://www.bibleserver.com/LUT/${a.dataset.de}`:`https://www.biblegateway.com/passage/?search=${encodeURIComponent(a.dataset.r)}&version=BSB`;a.target='_blank';a.rel='noopener'});
  if(readInit)return;readInit=true;
  const tracks={new:$('rdNew'),explore:$('rdExplore')};
  document.querySelectorAll('#readView [data-rtrack]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.rtrack;document.querySelectorAll('#readView [data-rtrack]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));for(const [n,el] of Object.entries(tracks))el.hidden=n!==k;tracks[k].scrollIntoView({behavior:'smooth',block:'start'})}));
  const tabs=[...document.querySelectorAll('#readView [role=tab]')];
  const pick=t=>{tabs.forEach(x=>{const on=x===t;x.setAttribute('aria-selected',String(on));x.tabIndex=on?0:-1;$(x.getAttribute('aria-controls')).hidden=!on})};
  tabs.forEach((t,i)=>{t.addEventListener('click',()=>pick(t));t.addEventListener('keydown',e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!d)return;e.preventDefault();const n=tabs[(i+d+tabs.length)%tabs.length];pick(n);n.focus()})});
  const m=document.querySelector('#readView a[href="#rdMethods"]');if(m)m.addEventListener('click',e=>{e.preventDefault();$('rdMethods').scrollIntoView({behavior:'smooth',block:'start'})});
}
let prevView='plan';
// "Why I built this": the full story and the family photo are kept in the database and given only to
// signed-in readers (table members_content, readable by signed-in users only). Everyone else sees the
// short "About me" that is in the page itself, with no family names and no photo.
let memberStory=null;
async function renderStory(){
  const pub=$('abPublic'),mem=$('abMember'),join=$('abJoinP');
  const showPublic=()=>{mem.hidden=true;mem.innerHTML='';pub.hidden=false};
  join.hidden=!!me;
  if(!me||!sb){memberStory=null;showPublic();return}
  const uid=me.id;
  if(!memberStory||memberStory.lang!==LANG||memberStory.uid!==uid){
    try{
      const {data,error}=await sb.from('members_content').select('key,body').in('key',['story.'+LANG,'family-photo']);
      if(error)throw error;
      const m=Object.fromEntries((data||[]).map(r=>[r.key,r.body]));
      memberStory=m['story.'+LANG]?{lang:LANG,uid,html:m['story.'+LANG],photo:m['family-photo']||''}:null;
    }catch(e){memberStory=null}
  }
  if(view!=='about'||!me||me.id!==uid)return;
  if(!memberStory){showPublic();return}
  mem.innerHTML=memberStory.html;
  const img=mem.querySelector('img[data-photo]');
  if(img){if(/^data:image\/(webp|jpeg|png);base64,/.test(memberStory.photo))img.src=memberStory.photo;else img.closest('figure').remove()}
  pub.hidden=true;mem.hidden=false;track('story_full');
}
const PAGEV=['contact','about','aboutapp','read'];
// each page has its own address, so a refresh or a shared link opens the same page
const ROUTES={'/':'plan','/new':'new','/plans':'plans','/together':'together','/account':'account','/story':'about','/about':'aboutapp','/contact':'contact','/how-to-read':'read','/admin':'admin'};
const PATHS={plan:'/',new:'/new',plans:'/plans',together:'/together',account:'/account',about:'/story',aboutapp:'/about',contact:'/contact',read:'/how-to-read',admin:'/admin'};
let bootView=ROUTES[location.pathname.replace(/\/+$/,'')||'/']||'plan',popping=false;
function syncUrl(){if(popping)return;const p=PATHS[view]||'/';if(location.pathname!==p){try{history.pushState(null,'',p+(p==='/'?location.search:''))}catch(e){}}const T_=T({plan:'',new:'New plan',plans:'My plans',together:'Together',account:'Account',about:'Why I built this',aboutapp:'About the app',contact:'Contact & feedback',read:'How to read the Bible',admin:'Dashboard'}[view]||'');document.title=(T_?T_+' · ':'')+'Theora'}
document.addEventListener('click',e=>{const l=e.target.closest('a[data-route]');if(!l||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();show(ROUTES[l.getAttribute('href')]||'plan');window.scrollTo(0,0)});
window.addEventListener('popstate',()=>{popping=true;try{show(ROUTES[location.pathname.replace(/\/+$/,'')||'/']||'plan')}finally{popping=false}window.scrollTo(0,0)});
function show(v){
  if(v&&v!==view){if(!PAGEV.includes(view))prevView=view;view=v}
  if(view!=='admin')track('page_'+view);
  $('loading').hidden=true;$('siteFoot').hidden=false;$('footGive').hidden=!giveOn();
  const signedOut=!me&&!guest;
  $('contactView').hidden=view!=='contact';$('aboutView').hidden=view!=='about';$('appView').hidden=view!=='aboutapp';$('readView').hidden=view!=='read';
  appHeader(!signedOut);
  if(PAGEV.includes(view)){angelVisible();$('auth').hidden=true;$('topSignIn').hidden=true;$('tabs').hidden=signedOut;['builder','tracker','plansView','acctView','groupsView','adminView'].forEach(id=>$(id).hidden=true);if(view==='contact')renderContact();if(view==='read')initRead();if(view==='about')renderStory();markNav();syncUrl();return}
  const out=signedOut;$('auth').hidden=!out;$('topSignIn').hidden=!out;$('tabs').hidden=out;if(out){$('angel').hidden=true}
  for(const p of Object.values(plans))if(p&&p.s&&p.s.wpm===200&&p.s.pace==='span'&&!p.s.wv){p.s.wpm=150;p.s.wv=2}
  plan=cur&&plans[cur]?plans[cur]:null;syncAutoPal();
  if(!out&&view==='plan'&&!plan)view=Object.keys(plans).length?'plans':'new';
  if(!out&&LS.get('brp.pick',null)!==null)view='new';
  $('builder').hidden=out||view!=='new';$('tracker').hidden=out||view!=='plan';$('plansView').hidden=out||view!=='plans';$('acctView').hidden=out||view!=='account';$('groupsView').hidden=out||view!=='together';$('adminView').hidden=out||view!=='admin';
  if(out){syncUrl();return}
  if(view==='plan'){calM=null;renderTracker()}else if(view==='new'){setBuilderMode();syncForm();advSync();preview();usePick()}else if(view==='plans')renderPlans();else if(view==='together'){renderTogether();loadTogether()}else if(view==='admin')renderAdmin();else renderAccount();
  markNav();renderGreet();angelVisible();if(view==='plan')angelDaily();syncUrl();
}
// ---------- the header "More" menu: How to read, About, Contact and the language, out of the main row ----------
function appHeader(on){document.querySelector('header.top').classList.toggle('app',on);$('moreBtn').hidden=!on;if(!on)mmHide();$('mmLang').textContent=DEL?'English':'Deutsch';$('mmLang').setAttribute('lang',DEL?'en':'de')}
const mmIsOpen=()=>!$('moreMenu').hidden;
const mmItems=()=>[...document.querySelectorAll('#moreList [role=menuitem]')];
function mmPlace(){const m=$('moreMenu'),r=$('moreBtn').getBoundingClientRect(),vw=document.documentElement.clientWidth;m.style.right=Math.max(8,vw-r.right)+'px';m.style.top=(r.bottom+window.scrollY+6)+'px'}
function mmShow(focus=0){amHide();$('moreMenu').hidden=false;$('moreBtn').setAttribute('aria-expanded','true');mmPlace();const it=mmItems();if(focus!=null&&it.length)it[(focus+it.length)%it.length].focus()}
function mmHide(back){const m=$('moreMenu');if(!m||m.hidden)return;m.hidden=true;$('moreBtn').setAttribute('aria-expanded','false');if(back)$('moreBtn').focus()}
function mmKeys(e){const it=mmItems(),i=it.indexOf(document.activeElement),go=n=>{e.preventDefault();it[(n+it.length)%it.length].focus()};
  if(e.key==='ArrowDown')go(i+1);else if(e.key==='ArrowUp')go(i-1);else if(e.key==='Home')go(0);else if(e.key==='End')go(it.length-1);
  else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();mmHide(true)}else if(e.key==='Tab')mmHide()}
function renderSwitch(){
  const s=$('switchPlan'),ps=Object.values(plans).sort((a,b)=>(b.u||0)-(a.u||0));
  s.hidden=ps.length<2;if(ps.length<2)return;
  s.innerHTML='<option value="" disabled>Switch plan…</option>'+ps.map(p=>`<option value="${esc(p.id)}"${p.id===plan.id?' selected':''}>${esc(p.name)}</option>`).join('');
}
// ---------- progress picture ----------
function buildKind(p=plan){return p&&BUILDS[p.build]?p.build:buildFor(p?p.s:null)}
const bref=r=>DEL?r[1]:r[0];
function buildFrac(){const S=stats();return S.tw?S.dw/S.tw:0}
// Theora flies over with a stone, plank, leaf or brick and sets it in place
let bFly=false,bAgain=false,bObs=null;
const flyOK=()=>{const a=$('angel'),b=$('agBody');return progMode()==='anim'&&a&&!a.hidden&&b&&!b.hidden&&angelOn()&&!matchMedia('(prefers-reduced-motion: reduce)').matches};
function whenSeen(el,fn){if(bObs){bObs.disconnect();bObs=null}const r=el.getBoundingClientRect(),vis=Math.min(r.bottom,innerHeight)-Math.max(r.top,0);
  if(vis>r.height*.35)return requestAnimationFrame(fn);
  bObs=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){bObs.disconnect();bObs=null;setTimeout(fn,250)}},{threshold:.35});bObs.observe(el)}
function deliver(k,key,n,box=$('buildBox')){
  const items=[...box.querySelectorAll('.bhold')],img=document.querySelector('#agBody .agfig img');
  if(!items.length||!img||!flyOK()){items.forEach(e=>e.classList.remove('bhold'));LS.set(key,n);return}
  const tg=items.find(e=>!e.classList.contains('bms'))||items[0],a=img.getBoundingClientRect(),W=70,H=86;
  const S={x:a.left+a.width/2-W/2,y:a.top+a.height/2-H/2};
  // where the piece is right now (the page may still be scrolling)
  const T_=()=>{const t=tg.getBoundingClientRect();return {x:t.left+t.width/2-W/2,y:t.top-H+8}};
  const ease=p=>p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;
  const bez=(A,Bp,p)=>{const C={x:(A.x+Bp.x)/2,y:Math.max(8,Math.min(A.y,Bp.y)-90)},q=1-p;return {x:q*q*A.x+2*q*p*C.x+p*p*Bp.x,y:q*q*A.y+2*q*p*C.y+p*p*Bp.y}};
  const tween=(dur,fn,done)=>{const t0=performance.now(),st=now=>{const p=Math.min(1,(now-t0)/dur);fn(ease(p),p);if(p<1)requestAnimationFrame(st);else done()};requestAnimationFrame(st)};
  bFly=true;const fl=document.createElement('div');fl.className='flyer';fl.innerHTML=`<img src="/theora.webp" alt="" width="70" height="86"><i class="blk ${k}"></i>`;document.body.appendChild(fl);$('angel').classList.add('away');
  const put=(P,r)=>{fl.style.transform=`translate(${P.x}px,${P.y}px) rotate(${r}deg)`};put(S,0);
  tween(1300,(e,p)=>put(bez(S,T_(),e),-8*Math.sin(p*Math.PI)),()=>{
    fl.querySelector('.blk').animate([{transform:'translateY(0)',opacity:1},{transform:'translateY(22px)',opacity:0}],{duration:320,fill:'forwards'});
    setTimeout(()=>{items.forEach(e=>e.classList.remove('bhold'));LS.set(key,n);
      setTimeout(()=>{const B0=T_();tween(1200,(e,p)=>put(bez(B0,S,e),8*Math.sin(p*Math.PI)),()=>{fl.remove();$('angel').classList.remove('away');bFly=false;if(bAgain){bAgain=false;renderBuild();if(openGroup)renderGroupBuild()}})},250)},220)});
}
// milestone list: reached ones are filled in green with a tick, the next one shows how close it is
function msList(b,frac){let prev=0,nxt=false;return `<ul class="bmsl">${b.ms.map(([f,name,r])=>{const on=frac+1e-9>=f,nx=!on&&!nxt;if(nx)nxt=true;const tw=nx?Math.max(0,Math.min(1,(frac-prev)/(f-prev))):0;prev=f;
  return `<li class="${on?'on':nx?'nx':''}"${nx?` style="--tw:${Math.round(tw*100)}%"`:''}><i>${on?'✓ ':''}${Math.round(f*100)}%</i><span><b>${esc(T(name))}</b><small>${esc(bref(r))}</small></span>${on?`<em>${esc(T('Reached'))}</em>`:''}</li>`}).join('')}</ul>`}
function renderBuild(){const box=$('buildBox');if(!box||!plan)return;applyProg();if(progMode()==='off')return;if(bFly){bAgain=true;return}
  const k=buildKind(),b=BUILDS[k],frac=buildFrac(),n=Math.floor(frac*b.N+1e-9),key='brp.built2.'+plan.id+'.'+k,seen=LS.get(key,null);
  const pending=seen!=null&&frac>seen+1e-9,fly=pending&&flyOK();if(!fly)LS.set(key,frac);
  const nx=b.ms.find(m=>frac+1e-9<m[0]),pct=Math.round(frac*100);
  box.innerHTML=`<div class="bpic">${buildSvg(k,frac,pending?seen:null,fly)}</div><div class="binfo"><p class="bk">${esc(T('Your progress picture'))}</p><h2>${esc(T(b.title))}</h2><p class="bref">${esc(bref(b.ref))}</p>`+
   `<p class="bnum"><b>${pct}%</b><span>${esc(T(`${n} of ${b.N} ${b.unit}`))}</span></p>`+
   `<p class="bnext">${nx?esc(T(`Next: ${nx[1]} at ${Math.round(nx[0]*100)}%`)):esc(T('Finished! “Well done, good and faithful servant.” Matthew 25:21'))}</p>`+
   msList(b,frac)+
   `<label class="bsel"><span>${esc(T('Picture'))}</span><select id="buildPick">${['auto',...BUILD_ORDER].map(x=>`<option value="${x}"${(BUILDS[plan.build]?plan.build:'auto')===x?' selected':''}>${esc(T(x==='auto'?'Match my plan':BUILDS[x].title))}</option>`).join('')}</select></label></div>`;
  if(fly)whenSeen(box,()=>deliver(k,key,frac));
}
// the group's temple: every reading by any member lays a stone (group totals only, never who laid which)
let gFrac=0;
function renderGroupBuild(){const box=$('gBuild');if(!box||!openGroup)return;applyProg();if(progMode()==='off')return;if(bFly){bAgain=true;return}
  const k='temple',b=BUILDS[k],frac=Math.max(0,Math.min(1,gFrac)),n=Math.floor(frac*b.N+1e-9),key='brp.gbuilt.'+openGroup,seen=LS.get(key,null);
  const pending=seen!=null&&frac>seen+1e-9,fly=pending&&flyOK();if(!fly)LS.set(key,frac);
  const nx=b.ms.find(m=>frac+1e-9<m[0]);
  box.innerHTML=`<div class="bpic">${buildSvg(k,frac,pending?seen:null,fly)}</div><div class="binfo"><p class="bk">${esc(T('Your group’s progress picture'))}</p><h2>${esc(T(b.title))}</h2><p class="bref">${esc(bref(b.ref))}</p>`+
   `<p class="bnum"><b>${Math.round(frac*100)}%</b><span>${esc(T(`${n} of ${b.N} ${b.unit}`))}</span></p>`+
   `<p class="small" style="margin:4px 0 6px">${esc(T('Every reading by anyone in the group lays a stone. It shows the group’s total, not who laid which stone.'))}</p>`+
   `<p class="bnext">${nx?esc(T(`Next: ${nx[1]} at ${Math.round(nx[0]*100)}%`)):esc(T('Finished! “Well done, good and faithful servant.” Matthew 25:21'))}</p>`+
   msList(b,frac)+`</div>`;
  if(fly)whenSeen(box,()=>deliver(k,key,frac,box));
}
function renderTracker(){renderHero();renderToday();renderBuild();renderList();renderSel();renderSwitch();setSave(me?saveMode:'browser')}

function tick(pi,ri,on){
  const p=plan.portions[pi];if(!p)return;const f0=buildFrac(),l0=lampCalc().cur;p.x[ri]=on?T0():0;persist(plan);if(on){track('tick');trackPlanReading(plan);maybeAskGive();angelAfterTick(pi)}
  renderHero();renderToday();renderBuild();
  if(on){const l1=lampCalc().cur,m=LAMP_MS.find(([n])=>l0<n&&l1>=n);if(m)setTimeout(()=>toast(T(m[1])),1400)}
  if(on&&progMode()!=='off'){const b=BUILDS[buildKind()],f1=buildFrac(),m=b.ms.filter(x=>f0+1e-9<x[0]&&f1+1e-9>=x[0]).pop();if(m)setTimeout(()=>toast(`${T(m[1])} · ${bref(m[2])}`),700)}
  if($('view').value==='cal'){renderCal();return}
  const row=$('row'+pi);if(row){const it={d:p.d,i:pi};row.outerHTML=rowHtml(it)}
  const k=monthKey(p.d),det=document.querySelector(`details.mo[data-k="${k}"]`);
  if(det&&renderList.groups){const sm=det.querySelector('summary');sm.innerHTML=monthHead(k,renderList.groups.get(k)||[]);sm.querySelector('.mbar')?.classList.add('still')}
}
function parseBackups(txt){
  let o;try{o=JSON.parse(String(txt).trim())}catch(e){return null}
  const list=o&&Array.isArray(o.plans)?o.plans:o&&o.plan?[o.plan]:null;
  if(!list||!list.length)return null;
  const out=list.map(p=>checkPlan(p)).filter(Boolean);
  return out.length?out:null;
}
function checkPlan(p){
  try{
    p=JSON.parse(JSON.stringify(p));
    if(!p||typeof p.id!=='string'||!/^[\w-]{1,40}$/.test(p.id)||!Array.isArray(p.portions)||!p.portions.length||!p.s||!Array.isArray(p.tracks))return null;
    const okNum=x=>typeof x==='number'&&isFinite(x);
    for(const q of p.portions){if(!okNum(q.d)||!Array.isArray(q.r)||!Array.isArray(q.x))return null;
      for(const r of q.r){if(!Array.isArray(r)||r.length<7||(r.length-2)%5||!r.every(okNum))return null;for(let k=2;k<r.length;k+=5){const b=r[k];if(b<0||b>65||!VW[b][r[k+1]-1]||!VW[b][r[k+3]-1])return null}}}
    if(!Array.isArray(p.pc))p.pc=[];if(!Array.isArray(p.skipped))p.skipped=[];
    p.name=String(p.name||'Restored plan').slice(0,80);p.tracks=p.tracks.map(String);p.s.ver=String(p.s.ver||'NIV').replace(/[^\w-]/g,'');
    p.sy=0;return p;
  }catch(e){return null}
}
function download(name,text,type){
  const el=document.createElement('a');el.href=URL.createObjectURL(new Blob([text],{type}));el.download=name;document.body.appendChild(el);el.click();el.remove();setTimeout(()=>URL.revokeObjectURL(el.href),4000);
}
const fileSafe=s=>(String(s).replace(/[^\w \-]+/g,'').trim().replace(/\s+/g,' ').slice(0,60)||'plan');
function restoreFrom(txt){
  const list=parseBackups(txt);
  if(!list){$('restoreErr').textContent='That doesn’t look like a backup from this planner. Choose the .json backup file, or paste the whole backup text.';$('restoreErr').hidden=false;return}
  for(const p of list){plans[p.id]=p;persist(p)}
  track('backup_restore');
  cur=list[0].id;$('restoreBox').hidden=true;navSel='today';show(list.length>1?'plans':'plan');window.scrollTo(0,0);
  toast(list.length>1?`${list.length} plans restored`:'Plan restored');
}
function planText(){return plan.portions.map((p,i)=>`${isoOf(p.d)}\tDay ${i+1}\t${p.r.map(r=>(plan.tracks.length>1?plan.tracks[r[0]]+': ':'')+readingLabel(r)).join(' | ')}\t${mins(p)} min\t${done(p)?'done':''}`).join('\n')}

// ---------- events ----------
function bind(){
  // only one pop-up at a time: when one opens, any other closes, and Theora's speech bubble steps aside
  {const ovs=[...document.querySelectorAll('.ov')];const mo=new MutationObserver(ms=>{for(const m of ms){const el=m.target;if(el.hidden)continue;ovs.forEach(o=>{if(o!==el&&!o.hidden)o.hidden=true});const b=$('agBub');if(b)b.hidden=true}});ovs.forEach(o=>mo.observe(o,{attributes:true,attributeFilter:['hidden']}))}
  bindBookTips();
  $('gLink').addEventListener('click',()=>{track('give_link');flushTrack()});
  document.addEventListener('click',e=>{
    if(amIsOpen()&&!e.target.closest('#navAcct'))amHide();
    if(mmIsOpen()&&!e.target.closest('#moreBtn'))mmHide();
    const b=e.target.closest('button');if(!b)return;const ds=b.dataset;trackButton(b);
    if(ds.binfo!=null){if(HOVER.matches&&b.closest('.shelf'))return;track('book_info');bookInfo(+ds.binfo);return}
    if(b.id==='bxX'){bookInfoClose();return}
    if(ds.atab){authTab(ds.atab);return}
    if(ds.amt!=null){giveAmt=+ds.amt;drawQR();return}
    if(b.id==='agBody'){track('angel_tap');if($('agBub').hidden)angelSay({});else angelSay({kind:Math.random()<.5?'word':'strength'});return}
    if(b.id==='agMore'){track('angel_verse');angelSay({});return}
    if(ds.askp!=null){e.preventDefault();qaOpen(+ds.askp,+ds.askr);return}
    if(b.id==='agAsk'){qaOpen(null);return}
    if(b.id==='qaX'){qaClose();return}
    if(b.id==='qaAuth'){qaClose();guest=false;LS.set('brp.guest',0);plan=null;renderAcct();show();window.scrollTo(0,0);return}
    if(b.id==='agX'){$('agBub').hidden=true;$('angel').className='angel m-happy';return}
    if(b.id==='agHide'){track('angel_hide');LS.set('brp.angelOff',1);angelVisible();toast('The angel is resting. Tap the little halo in the corner to bring it back.');return}
    if(b.id==='agMini'){track('angel_back');LS.set('brp.angelOff',0);angelVisible();angelSay({msg:'Hello again! I’m glad to be back.'});return}
    if(ds.rmfile!=null){cFiles.splice(+ds.rmfile,1);renderFiles();return}
    if(ds.tgtab){tgTab=ds.tgtab;openGroup=null;renderTogether();return}
    if(ds.gopen){openGroup=ds.gopen;renderTogether();window.scrollTo(0,0);return}
    if(ds.gback!=null){openGroup=null;tgTab='groups';renderTogether();return}
    if(ds.copy){try{navigator.clipboard.writeText(ds.copy).then(()=>toast('Code copied'))}catch(_){}return}
    if(ds.copylink){try{navigator.clipboard.writeText(appUrl()+'?join='+ds.copylink).then(()=>toast('Invite link copied'))}catch(_){}return}
    if(ds.sharelink){navigator.share&&navigator.share({title:'Join my Bible reading group',text:'Join my group on Theora',url:appUrl()+'?join='+ds.sharelink}).catch(()=>{});return}
    if(ds.ginvite){const g=G.groups.find(x=>x.id===ds.ginvite);if(g)showLink(`Invite people to “${g.name}”`,'Share this link, or the code, with the people you want in the group. Anyone with it can join, so share it only with them.',appUrl()+'?join='+g.code,g.code);return}
    if(ds.pinv){showLink('Invite an accountability partner','Send this link to one person you trust. It works once.',appUrl()+'?partner='+ds.pinv,'');return}
    if(ds.pcancel){sb.from('partner_invites').delete().eq('code',ds.pcancel).then(loadTogether);return}
    if(ds.leave||ds.gdel||ds.unpartner||ds.kick){
      if(!b.dataset.arm){b.dataset.arm=1;b.dataset.txt=b.textContent;b.textContent=ds.kick?'Remove?':'Tap again to confirm';setTimeout(()=>{if(b.isConnected){b.dataset.arm='';b.textContent=b.dataset.txt}},4000);return}
      const q=ds.leave?sb.from('group_members').delete().eq('group_id',ds.leave).eq('user_id',me.id)
        :ds.gdel?sb.from('groups').delete().eq('id',ds.gdel)
        :ds.kick?sb.from('group_members').delete().eq('group_id',ds.kick.split('|')[0]).eq('user_id',ds.kick.split('|')[1])
        :sb.from('partners').delete().eq('a',me.id<ds.unpartner?me.id:ds.unpartner).eq('b',me.id<ds.unpartner?ds.unpartner:me.id);
      q.then(({error})=>{if(error)toast('That didn’t work. Please try again.');if(ds.leave||ds.gdel)openGroup=null;loadTogether()});return}
    if(b.id==='navAcct'&&me){mmHide();amIsOpen()?amHide():amShow(0);return}
    if(b.id==='moreBtn'){mmIsOpen()?mmHide():mmShow(null);return}
    if(b.id==='mmLang'){setLang(DEL?'en':'de');return}
    if(ds.nav){if(editing&&ds.nav!=='plans')editing=null;navGo(ds.nav);return}
    if(ds.edit){startEdit(ds.edit);return}
    if(ds.del){
      if(b.dataset.arm){const id=ds.del;delete plans[id];cloudDelete(id);if(cur===id)cur=newest();saveLocal();renderPlans();toast('Plan deleted')}
      else{b.dataset.arm=1;b.textContent='Tap again to delete';b.style.color='var(--late)';setTimeout(()=>{if(!b.isConnected)return;b.dataset.arm='';b.textContent='Delete';b.style.color=''},4000)}
      return}
    if(ds.open){cur=ds.open;saveLocal();navSel='today';show('plan');window.scrollTo(0,0);return}
    if(ds.span){F.span=+ds.span;F.pace='span';changed()}
    else if(ds.dow){const i=+ds.dow;F.dow[i]=F.dow[i]?0:1;changed()}
    else if(ds.mins){F.pace='minutes';F.minWk=F.minWe=+ds.mins;changed()}
    else if(ds.preset){F.books=PRESETS[+ds.preset][1]();changed()}
    else if(ds.book){const k=+ds.book,s=new Set(F.books);s.has(k)?s.delete(k):s.add(k);F.books=[...s].sort((a,b)=>a-b);changed()}
    else if(ds.cat){const c=CATS[+ds.cat].b,s=new Set(F.books),all=c.every(x=>s.has(x));c.forEach(x=>all?s.delete(x):s.add(x));F.books=[...s].sort((a,b)=>a-b);changed()}
    else if(ds.sp){spPick=ds.sp;renderSpPick()}
    else if(ds.pvTab){setPview(ds.pvTab)}
    else if(ds.lane){const r=b.closest('.lane').querySelector('.lrow');r.scrollBy({left:+ds.lane*r.clientWidth*.8,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
    else if(ds.quick!==undefined){if(b.closest('#auth'))pickPlan(+ds.quick);else applyQuick(+ds.quick)}
    else if(ds.custom){if(b.closest('#auth'))pickPlan('custom');else{leaveStory();$('advBox').open=true;const s=$('stepsTop');if(s)s.scrollIntoView({behavior:'smooth'});toast('Set your timeline, books and order below.')}}
    else if(ds.style){const was=isStory(F);F.style=ds.style;if(isStory(F)){F.pace='span';F.span=spanForDays(STORYN[F.style]);F.wpm=110}else if(was&&F.wpm===110)F.wpm=150;changed()}
    else if(ds.start){const t=T0(),[y]=ymd(t);F.start=ds.start==='today'?t:ds.start==='monday'?t+((8-dow(t))%7||7):dnOf(ymd(t)[1]===0&&ymd(t)[2]===1?y:y+1,0,1);changed()}
    else if(ds.skip!=null){skipDay(+ds.skip)}
    else if(ds.unskip!=null){unskip(+ds.unskip)}
    else switch(b.id){
      case 'paceSpan':F.pace='span';changed();break;
      case 'paceMin':F.pace='minutes';changed();break;
      case 'createBtn':createPlan();break;
      case 'newBtn':editing=null;F=Object.assign(defaults(),LS.get('brp.form',{}));F.name='';show('new');window.scrollTo(0,0);break;
      case 'editBtn':editing=null;F=JSON.parse(JSON.stringify(plan.s));F.name='';F.start=T0();show('new');window.scrollTo(0,0);toast('Settings copied. Adjust them and create a new plan.');break;
      case 'restartBtn':restartToday();break;
      case 'todayDone':{const pis=String(b.dataset.pis||'').split(',').filter(Boolean).map(Number);for(const pi of pis){const p=plan.portions[pi];if(p)p.r.forEach((r,ri)=>{if(!p.x[ri])tick(pi,ri,true)})}break}
      case 'spreadBtn':spreadOut();break;
      case 'showOpen':$('filter').value='open';$('view').value='list';renderList();$('list').scrollIntoView({behavior:'smooth'});break;
      case 'calPrev':calM--;renderCal();break;
      case 'calNext':calM++;renderCal();break;
      case 'copyBtn':track('export_plan');try{navigator.clipboard.writeText(planText()).then(()=>toast('Plan copied. Paste it into a sheet or a note.'),()=>toast('Copying was blocked here.'))}catch(_){toast('Copying was blocked here.')}break;
      case 'csvBtn':{track('export_plan');const rows=[['Date','Day','Readings','Minutes','Done']].concat(plan.portions.map((p,i)=>[isoOf(p.d),i+1,p.r.map(r=>(plan.tracks.length>1?plan.tracks[r[0]]+': ':'')+readingLabel(r)).join(' | '),mins(p),done(p)?'yes':'']));
        const csv=rows.map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n');
        const el=document.createElement('a');el.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv'}));el.download=(plan.name.replace(/[^\w \-]+/g,'').trim().slice(0,60)||'bible-plan')+'.csv';document.body.appendChild(el);el.click();el.remove();break}
      case 'seePlans':case 'seePlans2':$('plansIntro').scrollIntoView({behavior:'smooth'});break;
      case 'aGuest':startGuest();break;
      case 'aStart':startGuest();break;
      case 'topSignIn':authTab('in');showSignIn();break;
      case 'toAuth':guest=false;LS.set('brp.guest',0);plan=null;renderAcct();show();window.scrollTo(0,0);break;
      case 'signOut':case 'amOut':sb.auth.signOut();break;
      case 'amAdmin':show('admin');window.scrollTo(0,0);break;
      case 'amSettings':navGo('account');window.scrollTo(0,0);break;
      case 'addPartner':addPartner();break;
      case 'newGroup':newGroup();break;
      case 'joinCode':ask({title:'Join a group',text:'Type the 8-letter code you were sent.',input:true,placeholder:'e.g. WK5C3PBW',max:12,yes:'Continue'}).then(c=>{c=String(c||'').toUpperCase().replace(/[^A-Z2-9]/g,'');if(c.length===8)joinByCode(c);else if(c)toast('A group code has 8 letters and numbers.')});break;
      case 'lnkCopy':track('invite_send');try{navigator.clipboard.writeText($('lnkUrl').value).then(()=>toast('Link copied'))}catch(_){$('lnkUrl').select()}break;
      case 'lnkShare':track('invite_send');navigator.share&&navigator.share({title:'Theora',text:$('lnkT').textContent,url:$('lnkUrl').value}).catch(()=>{});break;
      case 'lnkClose':$('linkBox').hidden=true;break;
      case 'toContact':case 'amContact':case 'footContact':show('contact');window.scrollTo(0,0);break;
      case 'footAbout':case 'authAbout':case 'acctAbout':show('about');window.scrollTo(0,0);break;
      case 'footApp':case 'authApp':case 'acctApp':case 'apStoryBack':show('aboutapp');window.scrollTo(0,0);break;
      case 'apBack':show(!me&&!guest?'plan':prevView);window.scrollTo(0,0);break;
      case 'apStory':case 'apStory2':show('about');window.scrollTo(0,0);break;
      case 'footRead':case 'authRead':case 'acctRead':case 'apRead':show('read');window.scrollTo(0,0);break;
      case 'rdBack':show(!me&&!guest?'plan':prevView);window.scrollTo(0,0);break;
      case 'rdGospels':case 'rdLuke':LS.set('brp.pick',QUICK.findIndex(q=>q[0]==='Gospels in 30 days'));show(!me&&!guest?'plan':'new');if(!me&&!guest){markPick();const c=$('authCard');if(c)setTimeout(()=>c.scrollIntoView({behavior:'smooth',block:'center'}),50)}else window.scrollTo(0,0);break;
      case 'rdTogether':show(!me&&!guest?'plan':'together');window.scrollTo(0,0);break;
      case 'rdAsk':show('contact');window.scrollTo(0,0);break;
      case 'rdStart':show(!me&&!guest?'plan':'new');window.scrollTo(0,0);break;
      case 'rdApp':show('aboutapp');window.scrollTo(0,0);break;
      case 'apContact':show('contact');window.scrollTo(0,0);break;
      case 'apStart':show(!me&&!guest?'plan':'new');window.scrollTo(0,0);break;
      case 'abJoin':track('story_join');guest=false;LS.set('brp.guest',0);plan=null;renderAcct();show('plan');window.scrollTo(0,0);break;
      case 'abBack':show(!me&&!guest?'plan':prevView);window.scrollTo(0,0);break;
      case 'abContact':show('contact');window.scrollTo(0,0);break;
      case 'abGive':openGive(false);break;
      case 'abShare':shareApp();break;
      case 'printBtn':openPrint();break;
      case 'langBtn':setLang(DEL?'en':'de');break;
      case 'langEn':setLang('en');break;
      case 'langDe':setLang('de');break;
      case 'speedTestB':openSpeed('form');break;
      case 'speedTestP':openSpeed('plan');break;
      case 'spStart':startSpeed();break;
      case 'spDone':stopSpeed();break;
      case 'spUse':useSpeed();break;
      case 'spAgain':openSpeed(spFor);break;
      case 'spHide':{const c=$('spClock');c.hidden=!c.hidden;$('spHide').textContent=c.hidden?'Show timer':'Hide timer'}break;
      case 'spCancel':case 'spCancel2':case 'spCancel3':closeSpeed();break;
      case 'printGo':doPrint();break;
      case 'printCancel':$('printBox').hidden=true;break;
      case 'cBack':show(!me&&!guest?'plan':prevView);window.scrollTo(0,0);break;
      case 'openGive':case 'footGive':openGive(false);break;
      case 'gClose':$('giveBox').hidden=true;if(angelOn()&&plan)angelSay({msg:'Enjoy your reading! The planner stays free for you.',kind:'word'});else toast('Enjoy your reading! The planner stays free.');break;
      case 'gNever':track('give_never');LS.set('brp.giveNever',1);$('giveBox').hidden=true;toast('Okay, we won’t ask again. You can always find “Give” at the bottom of the page.');break;
      case 'gCopy':track('give_iban');try{navigator.clipboard.writeText(SITE.give.iban.replace(/\s/g,'')).then(()=>toast('IBAN copied'))}catch(_){}break;
      case 'delAcct':if(b.dataset.arm){deleteAccount()}else{b.dataset.arm=1;b.textContent='Tap again: delete my account and all plans for good';setTimeout(()=>{b.dataset.arm='';b.textContent='Delete my account'},5000)}break;
      case 'nGo':setNewPw();break;
      case 'moveGo':moveGuest();break;
      case 'moveNo':$('moveBox').hidden=true;break;
      case 'backupBtn':try{navigator.clipboard.writeText(JSON.stringify({brp:1,plan})).then(()=>toast('Backup copied. Paste it into a note or email to keep it.'),()=>toast('Copying was blocked here.'))}catch(_){toast('Copying was blocked here.')}break;
      case 'restoreOpen':case 'restoreOpen2':case 'restoreOpen3':$('restoreTxt').value='';$('restoreErr').hidden=true;$('restoreBox').hidden=false;break;
      case 'restoreCancel':$('restoreBox').hidden=true;break;
      case 'restoreGo':restoreFrom($('restoreTxt').value);break;
      case 'dlBackup':download(`${fileSafe(plan.name)} backup ${isoOf(T0())}.json`,JSON.stringify({brp:1,app:'Theora',saved:new Date().toISOString(),plan}),'application/json');toast('Backup downloaded. Keep the file somewhere safe.');break;
      case 'exportAll':case 'amExport':{track('backup_download');const md=me&&me.user_metadata||{};
        download(`Theora Bible plans ${isoOf(T0())}.json`,JSON.stringify({brp:1,app:'Theora',saved:new Date().toISOString(),account:me?{email:me.email,first_name:md.first_name||'',last_name:md.last_name||''}:null,plans:Object.values(plans)},null,1),'application/json');
        toast('All your data downloaded.');break}
      case 'editPlan':startEdit(plan.id);break;
      case 'editCancel':{const id=editing&&editing.id;editing=null;if(id){cur=id;show('plan')}else show('plans');window.scrollTo(0,0);break}
      case 'delBtn':
        if(b.dataset.arm){const id=plan.id;delete plans[id];cloudDelete(id);cur=newest();saveLocal();show(cur?'plans':'new');toast('Plan deleted')}
        else{b.dataset.arm=1;b.textContent='Tap again to delete for good';setTimeout(()=>{b.dataset.arm='';b.textContent='Delete this plan'},4000)}
        break;
    }
  });
  document.addEventListener('change',e=>{
    const el=e.target;trackSetting(el);
    if(el.dataset.p!=null){tick(+el.dataset.p,+el.dataset.r,el.checked);return}
    if(el.dataset.day!=null){const d=+el.dataset.day;plan.portions.forEach(p=>{if(p.d===d)p.x=p.x.map(()=>el.checked?T0():0)});persist(plan);renderHero();renderToday();renderCal();return}
    switch(el.id){
      case 'start':if(el.value){F.start=dnFromIso(el.value);changed()}break;
      case 'spanDays':{const v=Math.max(1,Math.min(3650,+el.value||1));F.span=v;changed();break}
      case 'endDate':if(el.value){const v=dnFromIso(el.value)-F.start+1;if(v>=1){F.span=Math.min(3650,v);changed()}}break;
      case 'minWk':F.minWk=Math.max(0,+el.value||0);changed();break;
      case 'minWe':F.minWe=Math.max(0,+el.value||0);changed();break;
      case 'weLoad':F.weLoad=+el.value;changed();break;
      case 'wpm':F.wpm=+el.value;changed();break;
      case 'planWpm':if(plan){plan.s.wpm=+el.value;plan.s.wv=2;persist(plan);renderTracker();toast(plan.s.pace==='min'?'Reading times updated. To change how much you read each day, use Edit plan.':'Reading times updated')}break;
      case 'mixPs':F.style==='mix'?F.mixPs=el.checked:F.dPs=el.checked;changed();break;
      case 'prMode':F.prMode=el.value;changed();break;
      case 'mixPr':F.style==='mix'?F.mixPr=el.checked:F.dPr=el.checked;changed();break;
      case 'ver':F.ver=el.value;changed();break;
      case 'pname':F.name=el.value;LS.set('brp.form',F);break;
            case 'buildPick':if(plan){if(el.value==='auto')delete plan.build;else plan.build=el.value;persist(plan);renderBuild()}break;
            case 'switchPlan':if(el.value&&plans[el.value]){cur=el.value;saveLocal();navSel='today';show('plan');window.scrollTo(0,0);toast('Switched to '+plans[cur].name)}break;
            case 'planSel':if(el.value){cur=el.value;saveLocal();show()}break;
      case 'view':case 'filter':renderList();break;
    }
  });
  $('acctMenu').addEventListener('keydown',amKeys);$('moreMenu').addEventListener('keydown',mmKeys);
  $('moreBtn').addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();mmShow(e.key==='ArrowUp'?-1:0)}else if(e.key==='Escape'&&mmIsOpen()){e.preventDefault();mmHide(true)}});
  window.addEventListener('resize',()=>{if(mmIsOpen())mmPlace()});
  $('navAcct').addEventListener('keydown',e=>{if(!me)return;if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();amShow(e.key==='ArrowUp'?-1:0)}else if(e.key==='Escape'&&amIsOpen()){e.preventDefault();amHide(true)}});
  window.addEventListener('resize',()=>{if(amIsOpen())amPlace()});NARROW.addEventListener('change',()=>amHide());
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){bookInfoClose();qaClose();$('restoreBox').hidden=true;$('giveBox').hidden=true;$('linkBox').hidden=true;if(!$('askBox').hidden)$('askNo').click()}});
  $('restoreFile').addEventListener('change',async e=>{const f=e.target.files&&e.target.files[0];if(!f)return;if(f.size>5e6){$('restoreErr').textContent='That file is too big to be a plan backup.';$('restoreErr').hidden=false;return}restoreFrom(await f.text());e.target.value=''});
  $('authForm').addEventListener('submit',e=>{e.preventDefault();pwHide();authSubmit()});
  document.querySelectorAll('.pweye').forEach(b=>b.addEventListener('click',()=>pwShow(b,$(b.getAttribute('aria-controls')).type==='password')));
  $('cForm').addEventListener('submit',sendFeedback);
  $('qaForm').addEventListener('submit',e=>{e.preventDefault();qaAsk()});
  $('qaIn').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();qaAsk()}});
  $('cFiles').addEventListener('change',e=>{addFiles([...e.target.files]);e.target.value=''});
  $('cMsg').addEventListener('paste',e=>{const fs=[...(e.clipboardData&&e.clipboardData.files||[])].filter(f=>/^image\//.test(f.type));if(fs.length){e.preventDefault();addFiles(fs.map((f,i)=>new File([f],`screenshot-${new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')}${i?'-'+i:''}.png`,{type:f.type})));toast('Screenshot attached')}});
  $('tName').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();e.target.blur()}});
  $('tName').addEventListener('blur',e=>{const v=e.target.textContent.trim().slice(0,80);if(v&&plan&&v!==plan.name){plan.name=v;persist(plan);renderSel()}else if(plan)e.target.textContent=plan.name});
  document.addEventListener('toggle',e=>{
    const d=e.target;if(!d.classList||!d.classList.contains('mo')||!d.open)return;
    const mb=d.querySelector('.mb');if(mb&&!mb.innerHTML&&renderList.groups)mb.innerHTML=(renderList.groups.get(+d.dataset.k)||[]).map(rowHtml).join('');
  },true);
  
}

async function boot(){
  setTimeout(()=>$('loadMsg').classList.remove('slowonly'),2000);
  try{
    const res=await fetch('/bible-data.json');
    if(!res.ok)throw new Error(res.status);const txt=await res.text();
    const D=JSON.parse(txt);BOOKS=D.BOOKS;VW=D.VW;HD=D.HD;PR=D.PR;MS=D.MS||[];
  }catch(e){$('loadMsg').classList.remove('slowonly');$('loadMsg').textContent='The Bible index could not be loaded. Please reload the page.';return}
  setEngineLang(LANG);initEngine();applyTheme(themeNow());
  $('langBtn').hidden=!I18N_READY;$('langBtn').innerHTML=`<span class="${DEL?'':'on'}">EN</span><span class="${DEL?'on':''}">DE</span>`;$('langBtn').setAttribute('role','switch');$('langBtn').setAttribute('aria-checked',String(DEL));$('langBtn').setAttribute('aria-label',DEL?'Sprache: Deutsch. Zu Englisch wechseln':'Language: English. Switch to German');$('langBtn').title=DEL?'Switch to English':'Auf Deutsch umschalten';startI18n();
  if(window.__moved){const n=document.createElement('div');n.className='moved';n.innerHTML='<b>This planner has moved to <a href="https://theorabible.com">theorabible.com</a>.</b> Your plans here are saved only in this browser. Go to Account → “Download all my plans”, then open the new address and use “Restore from a backup”.';document.body.prepend(n)}
  F=Object.assign(defaults(),LS.get('brp.form',{}));if(F.wpm===200&&!F.wv){F.wpm=150;F.wv=2}
  guest=!!LS.get('brp.guest',0);
  readLinkParams();buildForm();bind();authTab('in');
  if(!window.supabase){$('loadMsg').classList.remove('slowonly');$('loadMsg').textContent='The sign-in service could not be loaded. Please check your connection and reload.';return}
  sb=window.supabase.createClient(SB_URL,SB_KEY);
  setTimeout(flushTrack,1500);
  sb.auth.onAuthStateChange((ev,session)=>{
    if(ev==='PASSWORD_RECOVERY'){$('pwBox').hidden=false;$('nPw').focus()}
    setTimeout(()=>onAuth(session),0);
  });
  const {data}=await sb.auth.getSession();
  if(!data.session){track('visit');if(DEL)track('visit_de');plans=guest?LS.get('brp.plans',{}):{};cur=guest?LS.get('brp.plans.cur',null):null;renderAcct();const bv=bootView;if(guest||PAGEV.includes(bv)){bootView=null;show(bv||'plan')}else show('plan');handlePending()}
  window.addEventListener('online',pushDirty);
}
boot();
