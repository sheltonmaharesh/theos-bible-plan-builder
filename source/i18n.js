// ---------- German translation layer ----------
// The app is written in English. When German is chosen, every piece of text that appears on the
// page is looked up here and replaced: exact sentences in I18N_DE, sentences with numbers or names
// in I18N_RX. Anything inside an element marked data-noi18n (plan names, people, Bible text) is left
// alone. Missing translations are collected in window.__i18nMiss so they are easy to find.
const I18N_DE=/*DICT*/{};
const I18N_RX=/*RX*/[];
const trMiss=new Set(),trOut=new Set();window.__i18nMiss=trMiss;
function trLook(k){
  let v=I18N_DE[k];if(v!==undefined)return v;
  for(const [re,rep] of I18N_RX){const m=k.match(re);if(m){const r=typeof rep==='function'?rep(...m):k.replace(re,rep);if(r!=null)return r}}
  if(k.includes(' · ')){let hit=false;const out=k.split(' · ').map(p=>{const x=trLook(p.trim());if(x!==undefined){hit=true;return x}return p});if(hit)return out.join(' · ')}
  return undefined;
}
function trS(s){
  const k=s.replace(/\s+/g,' ').trim();if(!k||!/[A-Za-z]/.test(k))return s;
  if(trOut.has(k))return s;
  const v=trLook(k);
  if(v===undefined){trMiss.add(k);return s}
  trOut.add(v.replace(/\s+/g,' ').trim());
  const lead=s.match(/^\s*/)[0],tail=s.match(/\s*$/)[0];return lead+v+tail;
}
const T=s=>typeof DEL!=='undefined'&&DEL?trS(String(s)):s;
const TR_ATTR=['placeholder','title','aria-label','alt'];
function trSkip(el){return el&&el.closest&&el.closest('[data-noi18n],script,style,textarea,#printDoc .rf')}
function trText(n){if(trSkip(n.parentElement))return;const v=trS(n.data);if(v!==n.data)n.data=v}
function trEl(el){
  if(el.nodeType===3){trText(el);return}
  if(el.nodeType!==1||trSkip(el))return;
  for(const a of TR_ATTR){const v=el.getAttribute(a);if(v){const w=trS(v);if(w!==v)el.setAttribute(a,w)}}
  if(el.tagName==='OPTGROUP'){const v=el.label;const w=trS(v);if(w!==v)el.label=w}
  const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT,{acceptNode:n=>n.nodeType===1&&n.matches('[data-noi18n],script,style,textarea')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  let n;while((n=w.nextNode())){if(n.nodeType===3)trText(n);else{for(const a of TR_ATTR){const v=n.getAttribute(a);if(v){const x=trS(v);if(x!==v)n.setAttribute(a,x)}}if(n.tagName==='OPTGROUP'){const v=n.label,x=trS(v);if(x!==v)n.label=x}}}
}
function startI18n(){
  if(!DEL)return;
  trEl(document.body);document.title=trS(document.title);
  new MutationObserver(ms=>{for(const m of ms){
    if(m.type==='characterData'){if(m.target.nodeType===3)trText(m.target)}
    else if(m.type==='attributes'){trEl(m.target)}
    else for(const n of m.addedNodes)trEl(n)
  }}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:TR_ATTR});
}
