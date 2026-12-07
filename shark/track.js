/* Аналітика лише за згодою: випадковий номер, без імен, без відбитків пристрою. */
(()=>{
const C=window.CFG,on=!!(C.supabase.url&&C.supabase.key),url=C.supabase.url+'/functions/v1/'+(C.fn||'shark')+'/collect';
const TX={uk:['Можна рахувати відвідування? Без імен і контактів, дані зберігаються до 180 днів.','Дозволити','Ні, дякую','Детальніше'],en:['May we count visits? No names or contacts, kept for up to 180 days.','Allow','No, thanks','Details'],ru:['Можно считать посещения? Без имён и контактов, данные хранятся до 180 дней.','Разрешить','Нет, спасибо','Подробнее']};
const ls=(k,v)=>{try{if(v===undefined)return localStorage[k];if(v===null)localStorage.removeItem(k);else localStorage[k]=v}catch(e){}},ses=(k,v)=>{try{return v===undefined?sessionStorage[k]:sessionStorage[k]=v}catch(e){}};
const U=new URLSearchParams(location.search),utm={};for(const k of['utm_source','utm_medium','utm_campaign'])if(U.get(k))utm[k]=U.get(k).slice(0,60);
let ref='';try{const h=document.referrer&&new URL(document.referrer).hostname;if(h&&h!==location.hostname)ref=h}catch(e){}
let ok=false,q=[],v,s,tm,io,bar=null,formed=false;
const source=()=>[utm.utm_source,ref].filter(Boolean).join(' / ').slice(0,80);
const flush=()=>{if(!ok)return;clearTimeout(tm);const events=q.splice(0,25);fetch(url,{method:'POST',keepalive:true,headers:{'content-type':'application/json',apikey:C.supabase.key},body:JSON.stringify({v,s,consent:true,source:source(),utm,events})}).catch(()=>{});ses('sharkAt',Date.now())};
const ev=(n,l='')=>{if(!ok)return;q.push({n,l:String(l).slice(0,80)});clearTimeout(tm);tm=setTimeout(flush,n==='lead'||n==='calc'?100:5000)};
const start=()=>{if(ok)return;ok=true;v=ls('sharkV')||crypto.randomUUID();ls('sharkV',v);s=ses('sharkS');if(!s||Date.now()-(+ses('sharkAt')||0)>18e5){s=crypto.randomUUID();ses('sharkS',s)}
 const seen=new Set();io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&!seen.has(e.target.id)){seen.add(e.target.id);ev('view',e.target.id)}}),{threshold:.15});document.querySelectorAll('main section[id]').forEach(e=>io.observe(e));flush()};
const stop=()=>{ok=false;q=[];io?.disconnect();clearTimeout(tm);ls('sharkV',null);try{sessionStorage.removeItem('sharkS')}catch(e){}};
setInterval(()=>{if(ok&&!document.hidden)flush()},45000);document.addEventListener('visibilitychange',()=>{if(document.hidden&&q.length)flush()});
document.addEventListener('click',e=>{if(!ok)return;const b=e.target.closest('a,button');if(!b||b.closest('.ck0'))return;const sc=b.closest('.scene'),nm=sc?.querySelector('h3')?.textContent;if(sc&&b.matches('[data-o]'))ev('project',nm);else if(sc)ev('visit',nm);else if(b.id==='dl')ev('visit',document.getElementById('dn').textContent);else if(b.closest('.res'))ev('calc',document.getElementById('cv').textContent);else if(b.matches('.btn,nav a,.ct a'))ev('click',b.textContent.trim())});
document.addEventListener('focusin',e=>{if(ok&&!formed&&e.target.closest?.('#of input')){formed=true;ev('form')}});
document.addEventListener('shark:lead',()=>ev('lead'));
let lang='uk';document.addEventListener('shark:lang',e=>{lang=e.detail;if(bar)ask()});
const ask=()=>{bar?.remove();const t=TX[lang];bar=document.createElement('aside');bar.className='ck0';const p=document.createElement('p');p.textContent=t[0]+' ';const a=document.createElement('a');a.href='privacy.html';a.textContent=t[3];p.append(a);const d=document.createElement('div');[[1,'yes'],[2,'no']].forEach(([i,r])=>{const b=document.createElement('button');b.className='btn ghost';b.textContent=t[i];b.onclick=()=>{ls('sharkOk',r);bar.remove();bar=null;r==='yes'?start():stop()};d.append(b)});bar.append(p,d);document.body.append(bar)};
window.Track={source,ev};
if(on){const b=document.getElementById('cks');b.hidden=false;b.onclick=ask;const c=ls('sharkOk');if(c==='yes')start();else if(!c&&!navigator.globalPrivacyControl)setTimeout(ask,6000)}
})();
