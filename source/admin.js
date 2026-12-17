// ---------- usage counts and the owner's dashboard (/admin) ----------
// Privacy-friendly usage counts: each feature is counted at most once per day and browser, and only
// as a number per day (table usage_daily). For signed-in readers the database also notes the days they
// open the planner (table active_days), so the dashboard can show daily and returning readers.
// No third-party trackers, no cookies. The owner's own use is not counted (see log_use() in
// supabase/admin-dashboard.sql). The dashboard numbers come from admin_stats(), which answers only
// accounts listed in the app_admins table, so hiding the page in the browser is not the protection.
// A count is remembered as sent only after the database took it, so a quick page change loses nothing.
let trkBusy=false;
function trkState(){
  const t=T0(),k=K(),s=LS.get('brp.tk',null)||{};
  if(s.d!==t||s.k!==k||!Array.isArray(s.f)||!Array.isArray(s.q))return {d:t,k,f:[],q:[]};
  return s;
}
function track(f){
  try{
    const s=trkState();if(s.f.includes(f)||s.q.includes(f))return;
    s.q.push(f);LS.set('brp.tk',s);
    clearTimeout(track.t);track.t=setTimeout(flushTrack,1500);
  }catch(e){}
}
async function flushTrack(){
  clearTimeout(track.t);
  if(trkBusy)return;
  if(!sb){track.t=setTimeout(flushTrack,3000);return}
  let s=trkState();if(!s.q.length)return;
  const f=s.q.slice(0,40);trkBusy=true;
  let ok=false;try{const {error}=await sb.rpc('log_use',{p_features:f});ok=!error}catch(e){}
  trkBusy=false;
  s=trkState();                                    // re-read: more may have been added meanwhile
  if(ok){s.f.push(...f);s.q=s.q.filter(x=>!f.includes(x));LS.set('brp.tk',s);if(s.q.length)track.t=setTimeout(flushTrack,1500)}
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flushTrack()});

// ---------- counts for every plan and every button ----------
// Besides the named features above, the planner counts, by name only:
//   pq_  which ready-made plan was created (or pq_custom)      pt_  which kind of plan people read (ticked a reading)
//   pf_  which kind of plan was finished                       ps_ pl_ pp_ pv_ pb_ po_  how new plans are set up
//   b_   each button that was pressed (its id)                 o_   each setting that was changed (its id)
// Never what was typed or picked in a text field, never a group, plan or person. The database takes these
// names only in this shape, and only a few hundred different names a day (see log_use()).
const snake=s=>String(s).replace(/([a-z0-9])([A-Z])/g,'$1_$2').replace(/[^A-Za-z0-9]+/g,'_').toLowerCase().replace(/^_+|_+$/g,'').slice(0,40);
const TRK_VAL=['nav','theme','pal','style','span','tgtab','atab','mode','preset','start','dow','cat','lane','sp','rtrack','de','k','pv'];
function trackButton(b){
  try{
    if(b.closest('#adminView'))return;
    let n=b.id?snake(b.id):'';
    if(!n){
      const ds=b.dataset,k=Object.keys(ds)[0];if(!k)return;
      if(k==='quick'){const q=QUICK[+ds.quick];n='quick_'+(q?q[3]:'other')}
      else{n='d_'+snake(k);const v=snake(ds[k]);if(TRK_VAL.includes(k)&&/^[a-z0-9_]{1,16}$/.test(v))n+='_'+v}
    }
    if(n)track('b_'+n.slice(0,44));
  }catch(e){}
}
function trackSetting(el){
  try{if(el&&el.id&&!el.closest('#adminView'))track('o_'+snake(el.id).slice(0,44))}catch(e){}
}
// the kind of plan: the ready-made plan it still matches, or "custom"
function planKind(s){try{const q=quickMatch(s);return q>=0?QUICK[q][3]:'custom'}catch(e){return 'custom'}}
function planLen(days){return days<=7?'week':days<=31?'month':days<=92?'quarter':days<=183?'half_year':days<=366?'year':'longer'}
function trackPlanChoice(s,P){
  try{
    track('pq_'+planKind(s));track('ps_'+snake(s.style));
    if(P&&P.length)track('pl_'+planLen(P[P.length-1].d-P[0].d+1));
    if(isStory(s))return;
    track('pp_'+(s.pace==='minutes'?'minutes':'days'));
    if(s.ver)track('pv_'+snake(s.ver));
    const b=s.books||[],eq=a=>b.length===a.length&&a.every(x=>b.includes(x));
    track('pb_'+(b.length===66?'whole':eq(range(0,38))?'ot':eq(range(39,65))?'nt':'chosen'));
    const mix=s.style==='mix';
    if(mix?s.mixPs:s.dPs)track('po_daily_psalm');
    if(mix?s.mixPr:s.dPr)track('po_daily_proverbs');
    if(Array.isArray(s.dow)&&s.dow.some(x=>!x))track('po_days_off');
  }catch(e){}
}
function trackPlanReading(p){
  try{const k=planKind(p.s);track('pt_'+k);const S=stats();if(S.tw&&S.dw>=S.tw)track('pf_'+k)}catch(e){}
}

let isAdmin=false;
async function checkAdmin(){
  isAdmin=false;
  if(me&&sb){try{const {data}=await sb.rpc('is_app_admin');isAdmin=data===true}catch(e){}}
  const l=$('admLinkP');if(l)l.hidden=!isAdmin;const m=$('amAdmin');if(m)m.hidden=!isAdmin;
}

const ADM_FEAT={
  visit:'Opened the planner (signed in)',visit_guest:'Opened the planner (guest)',visit_de:'Used it in German',
  page_plan:'Today page',page_new:'New plan page',page_plans:'My plans',page_together:'Together page',page_account:'Account page',
  page_about:'Why I built this',page_aboutapp:'About the app',page_contact:'Contact page',page_read:'How to read the Bible',
  plan_create:'Created a plan',plan_quick:'Used a ready-made plan',plan_story:'Kids and preteen story plan',plan_edit:'Edited a plan',
  tick:'Ticked a reading',skip_day:'Skipped a day',catch_up:'Catch up (restart or spread out)',calendar:'Calendar view',
  print:'Printed a plan',export_plan:'Copied or saved as CSV',backup_download:'Downloaded a backup',backup_restore:'Restored a backup',
  group_create:'Created a group',group_join:'Joined a group',partner_invite:'Invited a partner',partner_accept:'Accepted a partner',
  feedback_send:'Sent feedback',theme_change:'Changed the colour theme',speed_test:'Reading speed test',angel_tap:'Tapped the angel',
  book_info:'Opened book info',share_app:'Shared the app',
  signup:'Created an account',story_full:'Read the full story (signed in)',story_join:'Joined from the About me page',
  give_open:'Opened Give',give_prompt:'Planner asked about giving',give_link:'Clicked Give online',give_iban:'Copied the IBAN',give_never:'Said “don’t ask again” to giving',
  angel_verse:'Asked Theora for another verse',angel_hide:'Hid Theora',angel_back:'Brought Theora back',progress_pics:'Changed progress pictures',
  invite_send:'Copied or shared an invite link',ask_open:'Opened Ask Theora',ask_theora:'Asked Theora a question'
};
let admRange='30',admData=null;
const ADM_PRE=/^(b|o|pq|pt|pf|ps|pl|pp|pv|pb|po)_/;
const ADM_LBL={
  ps_bible:'Bible order',ps_chrono:'Chronological',ps_mix:'Daily mix',ps_mcheyne:'M’Cheyne',ps_kids:'Kids: Bible stories',ps_kidjesus:'Kids: Jesus stories',
  ps_preteen:'Preteens: The big story',ps_preluke:'Preteens: Luke & Acts',ps_preprov:'Preteens: Proverbs',
  pl_week:'Up to a week',pl_month:'Up to a month',pl_quarter:'Up to 3 months',pl_half_year:'Up to 6 months',pl_year:'Up to a year',pl_longer:'Longer than a year',
  pp_days:'Pace: finish in a number of days',pp_minutes:'Pace: minutes a day',
  pb_whole:'Books: the whole Bible',pb_ot:'Books: Old Testament',pb_nt:'Books: New Testament',pb_chosen:'Books: chosen books',
  po_daily_psalm:'A Psalm every day',po_daily_proverbs:'Proverbs every day',po_days_off:'Some days of the week off'
};
// a readable name for a counted button or setting: its text on the page where it can be found
let admNames=null;
function admDomNames(){
  if(admNames)return admNames;admNames={};
  document.querySelectorAll('[id]').forEach(el=>{
    if(el.closest('#adminView'))return;
    const lab=el.labels&&el.labels[0];
    const t=(el.getAttribute('aria-label')||(lab&&lab.textContent)||(el.tagName==='BUTTON'?el.textContent:'')||el.title||'').replace(/\s+/g,' ').trim().slice(0,60);
    if(t)admNames[snake(el.id)]=t;
  });
  return admNames;
}
function admLabel(k){
  if(ADM_LBL[k])return ADM_LBL[k];
  const m=k.match(/^([a-z]+)_(.*)$/),pre=m[1],rest=m[2];
  if(['pq','pt','pf'].includes(pre)){if(rest==='custom')return 'Built their own';const q=QUICK.find(x=>x[3]===rest);return q?q[0]:rest}
  if(pre==='pv')return 'Bible version: '+rest.toUpperCase();
  if(pre==='b'&&rest.startsWith('quick_')){const q=QUICK.find(x=>x[3]===rest.slice(6));return 'Plan card: '+(q?q[0]:rest.slice(6))}
  if(pre==='b'||pre==='o'){const t=admDomNames()[rest];return t?`${t} (${rest})`:rest.replace(/_/g,' ')}
  return rest.replace(/_/g,' ');
}
function admBars(rows,max,lab,show){
  const tr=([k,v])=>`<tr><td>${esc(lab(k))}</td><td class="bc"><span class="s1" style="width:${Math.max(2,v/max*100)}%"></span></td><td>${nf(v)}</td></tr>`;
  const top=rows.slice(0,show),more=rows.slice(show);
  return `<table class="adtab adbars"><tbody>${top.map(tr).join('')}</tbody></table>`+(more.length?`<details class="admore"><summary>Show ${more.length} more</summary><table class="adtab adbars"><tbody>${more.map(tr).join('')}</tbody></table></details>`:'');
}
function admGroup(F,pres){
  const rows=Object.entries(F).filter(([k])=>pres.some(p=>k.startsWith(p))).sort((a,b)=>b[1]-a[1]);
  if(!rows.length)return '<p class="small">Nothing counted yet.</p>';
  return admBars(rows,Math.max(1,...rows.map(r=>r[1])),admLabel,12);
}
const nf=n=>Number(n||0).toLocaleString('en-GB');
const pctOf=(a,b)=>b?Math.round(a/b*100)+'%':'–';
const isoShort=s=>{const d=new Date(s+'T00:00:00Z');return d.toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'})};

async function renderAdmin(force){
  const box=$('admBody');if(!box)return;
  if(!me||!sb){box.innerHTML='<h1>Dashboard</h1><p class="lede2">Please sign in.</p>';return}
  if(admData&&!force){drawAdmin();return}
  box.innerHTML='<h1>Dashboard</h1><p class="lede2" id="admMsg">Loading the numbers…</p>';
  let res;try{res=await sb.rpc('admin_stats')}catch(e){res={error:e}}
  if(view!=='admin')return;
  const {data,error}=res||{};
  if(error||!data){
    const m=String((error&&(error.code+' '+error.message))||'');
    $('admBody').innerHTML='<h1>Dashboard</h1><p class="lede2">'+(/42501|admins only|permission/i.test(m)?'This page is only for the site owner.'
      :/PGRST202|does not exist|Could not find/i.test(m)?'The dashboard is not set up yet. Run supabase/admin-dashboard.sql in the Supabase SQL Editor.'
      :'The numbers could not be loaded. Please try again.')+'</p>';
    return;
  }
  admData=data;drawAdmin();
}

function tile(label,value,sub){return `<div class="adt"><span>${esc(label)}</span><b>${value}</b>${sub?`<small>${sub}</small>`:''}</div>`}

// one bar per week (single series, so no legend); every bar has a hover title
function barsSvg(rows,{h=190}={}){
  const n=rows.length,W=admW(),pl=30,pr=6,pt=14,pb=24,max=Math.max(1,...rows.map(r=>r.v)),step=niceStep(max),top=Math.ceil(max/step)*step;
  const bw=(W-pl-pr)/n,y=v=>pt+(h-pt-pb)*(1-v/top);
  let g='';for(let v=0;v<=top;v+=step)g+=`<line x1="${pl}" x2="${W-pr}" y1="${y(v)}" y2="${y(v)}" class="gl"/><text x="${pl-6}" y="${y(v)+4}" class="ax" text-anchor="end">${v}</text>`;
  const bars=rows.map((r,i)=>{const x=pl+i*bw+bw*.18,w=bw*.64,yy=y(r.v),hh=Math.max(0,y(0)-yy);
    return `<g class="hit"><title>${esc(r.tip)}</title><rect x="${pl+i*bw}" y="${pt}" width="${bw}" height="${h-pt-pb}" fill="transparent"/>${r.v?`<path d="${roundTop(x,yy,w,hh)}" class="s1"/>`:''}${r.v&&(i===n-1||r.v===max)?`<text x="${x+w/2}" y="${yy-4}" class="vl" text-anchor="middle">${r.v}</text>`:''}${(n-1-i)%(W<520?3:2)===0?`<text x="${x+w/2}" y="${h-6}" class="ax" text-anchor="middle">${esc(r.lab)}</text>`:''}</g>`}).join('');
  return `<svg viewBox="0 0 ${W} ${h}" class="adsvg" width="${W}" height="${h}" role="img" aria-label="New accounts per week">${g}${bars}</svg>`;
}
// charts are drawn at the real width, so text stays readable on a phone
function admW(){const b=$('admBody');return Math.max(280,Math.round((b&&b.clientWidth||640)-(innerWidth<600?26:46)))}
addEventListener('resize',()=>{if(view==='admin'&&admData){clearTimeout(admW.t);admW.t=setTimeout(drawAdmin,200)}});
function roundTop(x,y,w,h){const r=Math.min(4,w/2,h);return `M${x},${y+h}V${y+r}Q${x},${y} ${x+r},${y}H${x+w-r}Q${x+w},${y} ${x+w},${y+r}V${y+h}Z`}
function niceStep(max){const raw=max/4,p=Math.pow(10,Math.floor(Math.log10(raw||1))),m=raw/p;return Math.max(1,(m<=1?1:m<=2?2:m<=5?5:10)*p)}

// daily lines: people who ticked a reading, signed-in readers who opened it, guest visits (all counts of people)
function linesSvg(days,series){
  const W=admW(),h=210,pl=30,pr=6,pt=14,pb=24,n=days.length,max=Math.max(1,...series.flatMap(s=>days.map(d=>d[s.k]||0))),step=niceStep(max),top=Math.ceil(max/step)*step;
  const x=i=>pl+(W-pl-pr)*(n>1?i/(n-1):.5),y=v=>pt+(h-pt-pb)*(1-v/top);
  let g='';for(let v=0;v<=top;v+=step)g+=`<line x1="${pl}" x2="${W-pr}" y1="${y(v)}" y2="${y(v)}" class="gl"/><text x="${pl-6}" y="${y(v)+4}" class="ax" text-anchor="end">${v}</text>`;
  const lab=[0,Math.round((n-1)/2),n-1].map(i=>`<text x="${x(i)}" y="${h-6}" class="ax" text-anchor="${i===0?'start':i===n-1?'end':'middle'}">${esc(isoShort(days[i].day))}</text>`).join('');
  const lines=series.map(s=>{const pts=days.map((d,i)=>[i,d[s.k]||0]).filter(([i])=>!s.from||days[i].day>=s.from);if(!pts.length)return '';
    return `<polyline points="${pts.map(([i,v])=>x(i)+','+y(v)).join(' ')}" class="ln ${s.c}"/>`+(pts.length===1?`<circle cx="${x(pts[0][0])}" cy="${y(pts[0][1])}" r="4" class="dot ${s.c}"/>`:'')}).join('');
  const cw=(W-pl-pr)/Math.max(1,n-1);
  const hits=days.map((d,i)=>`<g class="hit"><title>${esc(isoShort(d.day)+'\n'+series.map(s=>`${s.name}: ${s.from&&d.day<s.from?'not counted yet':d[s.k]||0}`).join('\n'))}</title><rect x="${x(i)-cw/2}" y="${pt}" width="${cw}" height="${h-pt-pb}" fill="transparent"/><line x1="${x(i)}" x2="${x(i)}" y1="${pt}" y2="${h-pb}" class="xh"/></g>`).join('');
  return `<svg viewBox="0 0 ${W} ${h}" class="adsvg" width="${W}" height="${h}" role="img" aria-label="Daily active readers, last 30 days">${g}${lines}${lab}${hits}</svg>`;
}

function drawAdmin(){
  const D=admData,box=$('admBody'),U=D.users||{},A=D.activity||{},G=D.together||{},P=D.pace||{};
  const since=D.tracking_since;
  const paceRows=[['on_track','On track','pg'],['a_bit_behind','A bit behind','pw'],['behind','Behind','pc'],['finished','Finished','s1'],['not_started','Not started yet','pn']];
  const paceTot=paceRows.reduce((a,[k])=>a+(P[k]||0),0),paceDue=paceTot-(P.not_started||0),keep=(P.on_track||0)+(P.finished||0);
  const weeks=(D.new_per_week||[]).map(w=>({v:w.n,lab:isoShort(w.week),tip:`Week of ${isoShort(w.week)}: ${w.n} new account${w.n===1?'':'s'}`}));
  const days=D.daily||[];
  const series=[{k:'readers',name:'Ticked a reading',c:'s1'},{k:'opened',name:'Opened it (signed in)',c:'s2',from:since},{k:'guests',name:'Guest visits',c:'s3',from:since}];
  const F=admRange==='all'?D.features_all||{}:D.features_30d||{};
  const feats=Object.entries(F).filter(([k])=>!ADM_PRE.test(k)).sort((a,b)=>b[1]-a[1]),fmax=Math.max(1,...feats.map(f=>f[1]));
  const upd=new Date(D.generated_at);
  box.innerHTML=`
  <div class="adhead"><h1>Dashboard</h1><button class="btn" id="admRefresh">Refresh</button></div>
  <p class="lede2">Updated ${upd.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}. Only you can see this page.</p>
  <div class="adtiles">
    ${tile('Accounts',nf(U.total),`+${nf(U.new_7d)} this week · +${nf(U.new_30d)} in 30 days`)}
    ${tile('With a plan',nf(U.with_plan),`${pctOf(U.with_plan,U.total)} of accounts · ${nf(U.plans)} plans`)}
    ${tile('Read today',nf(A.readers_today),`${nf(A.readers_7d)} this week · ${nf(A.readers_30d)} in 30 days`)}
    ${tile('Keeping up',pctOf(keep,paceDue),`${nf(keep)} of ${nf(paceDue)} readers with readings due`)}
    ${tile('Groups',nf(G.groups),`${nf(G.users_in_groups)} people in groups`)}
    ${tile('With a partner',nf(G.users_with_partner),`${nf(G.partner_pairs)} partner pairs`)}
  </div>

  <section class="adcard"><h2>New accounts per week</h2><p class="small">Last 12 weeks, weeks start on Monday.</p>${barsSvg(weeks)}</section>

  <section class="adcard"><h2>Daily active readers</h2><p class="small">Last 30 days. “Ticked a reading” comes from the plans themselves, so it goes back in time. “Opened it” and guest visits are counted ${since?'since '+esc(isoShort(since)):'from when the dashboard went live'}.</p>
    <ul class="adleg">${series.map(s=>`<li><i class="${s.c}"></i>${esc(s.name)}: <b>${nf((days[days.length-1]||{})[s.k])}</b> today</li>`).join('')}</ul>
    ${linesSvg(days,series)}
    <div class="adtiles sm">
      ${tile('Opened it today',nf(A.opened_today),`${nf(A.opened_7d)} this week · ${nf(A.opened_30d)} in 30 days`)}
    </div>
  </section>

  <section class="adcard"><h2>Coming back</h2>
    <div class="adtiles sm">
      ${tile('Repeat readers',nf(A.repeat_readers),'ticked readings on 2 or more days, ever')}
      ${tile('Came back this month',nf(A.repeat_readers_30d),'ticked on 2 or more days in the last 30')}
      ${tile('Regulars',nf(A.regular_readers_30d),'ticked on 8 or more days in the last 30')}
      ${tile('Returning visitors',nf(A.returning_30d),'signed in readers who opened it on 2 or more days in the last 30')}
    </div>
    <p class="small">${nf(A.ticks_total)} readings ticked in total.</p>
  </section>

  <section class="adcard"><h2>Keeping up with their plan</h2><p class="small">Each reader’s most recent plan: share of the readings due before today that are ticked. On track is 90% or more, a bit behind is 60 to 89%.</p>
    <div class="adseg" role="img" aria-label="Readers by pace">${paceRows.filter(([k])=>P[k]).map(([k,l,c])=>`<span class="${c}" style="flex:${P[k]}" title="${esc(l)}: ${P[k]}"></span>`).join('')||'<span class="pn" style="flex:1"></span>'}</div>
    <table class="adtab"><tbody>${paceRows.map(([k,l,c])=>`<tr><td><i class="${c}"></i>${esc(l)}</td><td>${nf(P[k])}</td><td>${pctOf(P[k]||0,paceTot)}</td></tr>`).join('')}</tbody></table>
  </section>

  <section class="adcard"><h2>Together</h2>
    <div class="adtiles sm">
      ${tile('Groups',nf(G.groups),G.avg_group_size?`about ${G.avg_group_size} people each`:'')}
      ${tile('People in groups',nf(G.users_in_groups),pctOf(G.users_in_groups,U.total)+' of accounts')}
      ${tile('People with a partner',nf(G.users_with_partner),pctOf(G.users_with_partner,U.total)+' of accounts')}
      ${tile('In a group or with a partner',nf(G.users_together),pctOf(G.users_together,U.total)+' of accounts')}
      ${tile('Sharing progress',nf(G.sharing_progress),'publish a progress summary')}
    </div>
  </section>

  <section class="adcard"><div class="adhead"><h2>Most used features</h2>
    <div class="adrng" role="group" aria-label="Time range"><button class="chip" data-admr="30" aria-pressed="${admRange==='30'}">30 days</button><button class="chip" data-admr="all" aria-pressed="${admRange==='all'}">All time</button></div></div>
    <p class="small">How many people used each feature, counted once per person and day${since?', since '+esc(isoShort(since)):''}. Your own use is not counted.</p>
    ${feats.length?admBars(feats,fmax,k=>ADM_FEAT[k]||k,20):'<p>No usage counted yet. Numbers appear as people use the planner.</p>'}
  </section>

  <section class="adcard"><h2>Plans</h2>
    <p class="small">Which plans people create, read in (ticked a reading) and finish. Same counting as above.</p>
    <h3>Created</h3>${admGroup(F,['pq_'])}
    <h3>Read in</h3>${admGroup(F,['pt_'])}
    <h3>Finished</h3>${admGroup(F,['pf_'])}
  </section>

  <section class="adcard"><h2>How new plans are set up</h2>
    <h3>Reading order</h3>${admGroup(F,['ps_'])}
    <h3>Length</h3>${admGroup(F,['pl_'])}
    <h3>Pace, books and Bible version</h3>${admGroup(F,['pp_','pb_','pv_'])}
    <h3>Extras</h3>${admGroup(F,['po_'])}
  </section>

  <section class="adcard"><h2>Buttons and settings</h2>
    <p class="small">Every button pressed and every setting changed, by name only. Nothing typed is ever counted.</p>
    <h3>Buttons</h3>${admGroup(F,['b_'])}
    <h3>Settings changed</h3>${admGroup(F,['o_'])}
  </section>`;
  $('admRefresh').addEventListener('click',()=>renderAdmin(true));
  box.querySelectorAll('[data-admr]').forEach(b=>b.addEventListener('click',()=>{admRange=b.dataset.admr;drawAdmin()}));
}
