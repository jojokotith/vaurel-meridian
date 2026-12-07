(()=>{
const $=i=>document.getElementById(i),$$=(s,r=document)=>[...r.querySelectorAll(s)],root=document.documentElement,still=Ocean.still,C=window.CFG;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),safe=u=>/^(https:\/\/|shots\/)/.test(u||'')?u:'';
const num=n=>Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g,'\u00a0');
let L='uk',T=I18N.uk,P=window.PROJECTS;try{if(I18N[localStorage.sharkLang])L=localStorage.sharkLang}catch(e){}
const pick=o=>o&&typeof o==='object'&&!Array.isArray(o)?(o[L]||o.uk||''):o||'';
const onGH=/github\.io$|^localhost$|^127\./.test(location.hostname);
const siteUrl=p=>/^https:\/\//.test(p.url||'')?p.url:(onGH?'../':'https://jojokotith.github.io/vaurel-meridian/')+(/^[\w\-/]*$/.test(p.url||'')?p.url:'');
/* ---------- поява ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px',threshold:.06});
const watch=()=>$$('.rv:not(.on),.tx:not(.on),.scene:not(.on)').forEach(e=>io.observe(e));
const split=e=>{const t=e.textContent;e.setAttribute('aria-label',t);e.innerHTML=t.split(' ').map((w,i)=>`<span class="w" aria-hidden="true"><i style="--d:${i}">${esc(w)}</i></span>`).join(' ')};
/* ---------- мова ---------- */
const setLang=(l,first)=>{L=l;T=I18N[l];root.lang=l;try{localStorage.sharkLang=l}catch(e){}
 $$('[data-i]').forEach(e=>{const v=T[e.dataset.i];if(v!=null)e.textContent=v;if(e.classList.contains('tx'))split(e)});
 $$('#lang button').forEach((b,i)=>{const on=b.dataset.l===l;b.setAttribute('aria-pressed',on);if(on)$('lang').style.setProperty('--l',i)});
 document.title='SHARK WEB STUDIO';document.dispatchEvent(new CustomEvent('shark:lang',{detail:l}));projects();services();$('line').innerHTML=T.proc.map((p,i)=>`<li><span>0${i+1}</span><h3>${p[0]}</h3>${p[1]}</li>`).join('');$('pr').innerHTML=T.pr.map((x,i)=>`<li class="rv" style="--d:${i}">${x}</li>`).join('');calcUI();contacts();step(cur);scr();watch()};
$('lang').onclick=e=>{const b=e.target.closest('button');if(b)vt(()=>setLang(b.dataset.l))};
const vt=f=>document.startViewTransition&&!still?document.startViewTransition(f):f();
/* ---------- проєкти ---------- */
let cat='',all=false;
const projects=()=>{const A=P.filter(p=>!cat||p.cat===cat),V=all||cat?A:A.slice(0,6);
 $('fl').innerHTML=Object.entries(T.cats).map(([c,n])=>`<button data-c="${c}" aria-pressed="${c===cat}">${n}</button>`).join('');
 const seen=new Set($$('#gr .scene.on').map(e=>e.dataset.id));
 $('gr').innerHTML=V.map(p=>`<article class="scene ${seen.has(p.id)?'on':''}" data-id="${esc(p.id)}"><button class="dev" data-o aria-label="${T.more}: ${esc(p.name)}"><span class="lap"><img src="${esc(safe(p.img))}" alt="" loading="lazy" width="1200" height="750"></span><span class="base"></span>${safe(p.phone)?`<span class="tel"><img src="${esc(p.phone)}" alt="" loading="lazy" width="390" height="844"></span>`:''}</button><div><h3>${esc(p.name)}</h3><small>${esc(pick(p.kind))}, ${T.demoS}</small><p>${esc(pick(p.text))}</p><div class="lnk"><button class="btn" data-o>${T.more}</button><a href="${esc(siteUrl(p))}" target="_blank" rel="noopener">${T.openSite}</a></div></div></article>`).join('');
 $('more').style.display=V.length===A.length?'none':'';$('more').textContent=`${T.all} ${A.length}`;watch()};
const inView=e=>{const b=e.getBoundingClientRect();return b.bottom>0&&b.top<innerHeight};
const flip=f=>{if(!document.startViewTransition||still)return f();const tag=()=>$$('#gr .scene').forEach(e=>e.style.viewTransitionName=inView(e)?'p-'+e.dataset.id.replace(/\W/g,'_'):'');tag();const v=document.startViewTransition(()=>{f();$$('#gr .scene').slice(0,3).forEach(e=>e.classList.add('on'));tag()});v.finished.finally(()=>$$('#gr .scene').forEach(e=>e.style.viewTransitionName=''))};
$('fl').onclick=e=>{const b=e.target.closest('button');if(b){flip(()=>{cat=b.dataset.c;projects()});setTimeout(()=>$('fl').querySelector('[aria-pressed=true]')?.focus({preventScroll:true}),30)}};
$('more').onclick=()=>{all=true;projects();$('gr').children[6]?.querySelector('.dev').focus({preventScroll:true})};
/* ---------- вікно проєкту ---------- */
let now=null,dv='d';const DV={d:[1440,900],t:[820,1100],m:[390,844]};
const frame=()=>{const box=$('view').getBoundingClientRect(),[w,h]=DV[dv],s=Math.min((box.width-16)/w,(box.height-16)/h,1),f=$('frame');f.style.width=w*s+16+'px';f.style.height=h*s+16+'px';const i=f.querySelector('iframe');if(i){i.style.width=w+'px';i.style.height=h+'px';i.style.transform=`scale(${s})`}};
const device=d=>{dv=d;const im={d:now.img,t:now.tab,m:now.phone}[d],f=$('frame'),list=onGH?['d','t','m']:['d',...(safe(now.tab)?['t']:[]),...(safe(now.phone)?['m']:[])];
 $('dv').innerHTML=list.map(x=>`<button data-d="${x}" aria-pressed="${x===d}">${{d:'Desktop',t:'Tablet',m:'Mobile'}[x]}</button>`).join('');
 if(onGH){if(!f.querySelector('iframe'))f.innerHTML=`<iframe src="${esc(siteUrl(now))}" title="${esc(now.name)}" loading="lazy" sandbox="allow-scripts allow-same-origin allow-popups allow-forms"></iframe>`}else f.innerHTML=safe(im)?`<img src="${esc(im)}" alt="${esc(now.name)}">`:'';frame()};
const openP=(p,img)=>{now=p;if(img)img.style.viewTransitionName='shot';vt(()=>{if(img)img.style.viewTransitionName='';$('dn').textContent=p.name;$('dp2').textContent=pick(p.text);$('dl').href=siteUrl(p);$('df').innerHTML=[pick(p.kind),...(pick(p.f)||[])].map(x=>`<li>${esc(x)}</li>`).join('');$('dk').textContent=`${T.tech}: ${p.tech||''}`;$('shots').innerHTML=[p.img,p.tab,p.phone].filter(safe).length>1?[p.img,p.tab,p.phone].filter(safe).map(x=>`<img src="${esc(x)}" alt="" loading="lazy">`).join(''):'';$('dg').showModal();$('dg').scrollTop=0;root.style.overflow='hidden';device('d')})};
$('gr').onclick=e=>{if(e.target.closest('[data-o]')){const s=e.target.closest('.scene');openP(P.find(p=>p.id===s.dataset.id),s.querySelector('.lap img'))}};
$('dv').onclick=e=>{const b=e.target.closest('button');if(b){device(b.dataset.d);$('dv').querySelector('[aria-pressed=true]').focus()}};
$('dx').onclick=()=>vt(()=>$('dg').close());$('dg').onclose=()=>{root.style.overflow='';$('frame').innerHTML=''};
/* ---------- послуги ---------- */
const ICO={landing:'<rect pathLength="1" x="8" y="6" width="32" height="36" rx="3"/><path pathLength="1" d="M14 15h20M14 22h12M14 33h20"/>',cafe:'<path pathLength="1" d="M9 18h25v10a11 11 0 0 1-11 11h-3A11 11 0 0 1 9 28Z"/><path pathLength="1" d="M34 21h3a5 5 0 0 1 0 10h-4M16 12c0-4 4-3 4-7M25 12c0-4 4-3 4-7"/>',restaurant:'<path pathLength="1" d="M14 6v12a5 5 0 0 0 10 0V6M19 6v36"/><path pathLength="1" d="M34 42V6c-6 3-6 16 0 20"/>',corp:'<path pathLength="1" d="M7 42V14l17-8v36M24 18l17 6v18M4 42h40"/><path pathLength="1" d="M13 20h4M13 28h4M31 30h3"/>',shop:'<path pathLength="1" d="M9 15h30l-3 26H12Z"/><path pathLength="1" d="M17 20v-7a7 7 0 0 1 14 0v7"/>',uiux:'<path pathLength="1" d="M8 40l4-14L32 6l10 10-20 20Z"/><path pathLength="1" d="M27 11l10 10M12 26l10 10"/>',webgl:'<path pathLength="1" d="M24 5l17 10v19L24 43 7 34V15Z"/><path pathLength="1" d="M7 15l17 9 17-9M24 24v19"/>',seo:'<circle pathLength="1" cx="21" cy="21" r="14"/><path pathLength="1" d="M31 31l11 11M15 24l5-5 4 3 5-6"/>',care:'<circle pathLength="1" cx="24" cy="24" r="7"/><path pathLength="1" d="M24 5v7M24 36v7M5 24h7M36 24h7M11 11l5 5M32 32l5 5M37 11l-5 5M16 32l-5 5"/>'};
const price=k=>Number(C.prices[k])||0,money=k=>`${T.from} ${num(price(k))} ${T.uah}${k==='care'?'/'+T.mon:''}`;
const services=()=>{$('sv').innerHTML=Object.entries(T.serv).map(([k,s])=>`<details name="sv"><summary><div class="row"><svg viewBox="0 0 48 48" aria-hidden="true">${ICO[k]}</svg><h3>${s[0]}</h3><b>${money(k)}</b></div></summary><div class="more"><p>${s[1]}</p><button class="btn" data-k="${k}">${T.cGo}</button></div></details>`).join('')};
$('sv').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;const k=b.dataset.k;if(T.types[k])sel.type=k;else if(T.extra[k])sel[k]=true;else if(k==='uiux')sel.level=1;calcUI();$('price').scrollIntoView()};
if(matchMedia('(hover:hover)').matches){let tm;$('sv').addEventListener('pointerover',e=>{const d=e.target.closest('details');clearTimeout(tm);if(d&&!d.open)tm=setTimeout(()=>{$$('#sv details[open]').forEach(x=>{if(x!==d&&d.compareDocumentPosition(x)&4)x.open=false});d.open=true},260)});$('sv').addEventListener('pointerleave',()=>clearTimeout(tm))}
/* ---------- калькулятор ---------- */
const sel={type:'cafe',pages:1,level:0};let shown=0,raf=0,total=0;
const calcUI=()=>{$('ct').innerHTML=Object.entries(T.types).map(([k,n])=>`<label><input type="radio" name="type" value="${k}" ${sel.type===k?'checked':''}><span>${n}</span></label>`).join('');
 $('cx').innerHTML=Object.entries(T.extra).map(([k,n])=>`<label>${n}<em>+${num(price(k))} ${T.uah}${k==='care'?'/'+T.mon:''}</em><input type="checkbox" name="${k}" ${sel[k]?'checked':''}></label>`).join('');$('cd').value=sel.level;$('cp').value=sel.pages;
 $('f_type').innerHTML=Object.entries(T.types).map(([k,n])=>`<option value="${k}" ${k===sel.type?'selected':''}>${n}</option>`).join('');calc()};
const calc=()=>{total=price(sel.type)+Math.max(0,sel.pages-5)*price('page')+(sel.level>0?price('uiux'):0)+(sel.level>1?price('motion'):0)+['webgl','booking','admin','seo'].reduce((a,k)=>a+(sel[k]?price(k):0),0);
 $('cpo').textContent=sel.pages;$('cdo').textContent=T.levels[sel.level];$('cp').style.setProperty('--v',(sel.pages-1)/14*100+'%');$('cd').style.setProperty('--v',sel.level*50+'%');$('cm').textContent=sel.care?`+ ${num(price('care'))} ${T.uah}/${T.mon}`:'';
 $('cc').innerHTML=[T.types[sel.type],T.levels[sel.level],...Object.keys(T.extra).filter(k=>sel[k]).map(k=>T.extra[k])].map(x=>`<span>${x}</span>`).join('');
 cancelAnimationFrame(raf);const a=shown,t0=performance.now(),go=t=>{const p=still?1:Math.min(1,(t-t0)/700),e=1-(1-p)**4;shown=a+(total-a)*e;$('cv').textContent=`${T.from} ${num(shown)} ${T.uah}`;if(p<1)raf=requestAnimationFrame(go);else shown=total};go(still?t0+999:t0);};
$('cf').oninput=e=>{const t=e.target;if(t.id==='cp')sel.pages=+t.value;else if(t.id==='cd')sel.level=+t.value;else if(t.name==='type'){sel.type=t.value;$('f_type').value=t.value}else sel[t.name]=t.checked;calc();Sound.tick()};$('cf').onsubmit=e=>e.preventDefault();
/* ---------- заявка ---------- */
let cur=0,opened=Date.now(),busy=false;const val=k=>$('f_'+k).value.trim(),server=()=>C.supabase.url&&C.supabase.key;
const step=n=>{cur=n;$$('.st').forEach((s,i)=>s.hidden=i!==n);$('fb').style.width=(n+1)/3*100+'%';$('fs').textContent=`${T.step} ${n+1} ${T.of} 3`;$('fp').hidden=!n;$('fn').textContent=n<2?T.next:server()?T.send:T.prep;$('fe').textContent=''};
const check=n=>n===0?(val('name')?'':T.eName):n===1?(!(val('phone')||val('telegram')||val('email'))?T.eCont:val('email')&&!/^\S+@\S+\.\S+$/.test(val('email'))?T.eMail:''):$('f_ok').checked?'':T.eOk;
$('fp').onclick=()=>step(cur-1);
const letter=d=>[T.hello,`${T.fName}: ${d.name}`,d.business&&`${T.fBiz}: ${d.business}`,`${T.cont}: ${[d.phone,d.telegram,d.email].filter(Boolean).join(', ')}`,`${T.cType}: ${T.types[d.type]}`,`${T.calcL}: ${d.estimate}`,d.budget&&`${T.fBudget}: ${d.budget}`,d.message&&`${T.fMsg}: ${d.message}`].filter(Boolean).join('\n');
const fallback=(d,msg)=>{const x=letter(d);$('done').hidden=false;$('done').innerHTML=`<p style="margin-bottom:18px;color:#fff">${msg}</p><pre></pre><div class="lnk"><button class="btn" id="cpy">${T.copy}</button><a class="btn ghost" target="_blank" rel="noopener" href="https://www.instagram.com/${esc(C.contacts.instagram)}/">${T.openIg}</a></div>`;const pre=$('done').querySelector('pre');pre.textContent=x;$('cpy').onclick=async()=>{try{await navigator.clipboard.writeText(x);$('cpy').textContent=T.copied}catch(e){const r=document.createRange();r.selectNodeContents(pre);getSelection().removeAllRanges();getSelection().addRange(r)}};$('done').scrollIntoView({block:'nearest'})};
$('of').onsubmit=async e=>{e.preventDefault();if(busy)return;const er=check(cur);$('fe').textContent=er;if(er)return;if(cur<2){step(cur+1);$$('.st')[cur].querySelector('input,select').focus({preventScroll:true});return}
 const d={};for(const k of['name','business','phone','telegram','email','type','budget','message'])d[k]=val(k);d.estimate=`${num(total)} ${T.uah}`;d.lang=L;d.services=[T.levels[sel.level],...Object.keys(T.extra).filter(k=>sel[k]).map(k=>T.extra[k])].join(', ');
 if(!server())return fallback(d,T.cpT);
 busy=true;$('fn').textContent=T.sending;try{const c=new AbortController(),tm=setTimeout(()=>c.abort(),15000),r=await fetch(C.supabase.url+'/functions/v1/'+(C.fn||'shark')+'/lead',{method:'POST',signal:c.signal,headers:{'content-type':'application/json',apikey:C.supabase.key},body:JSON.stringify({...d,type:T.types[d.type],estimate:total,source:window.Track?.source()||'',consent:true,website:val('site'),elapsed:Date.now()-opened})});clearTimeout(tm);const j=await r.json().catch(()=>({}));if(!r.ok||j.ok!==true)throw 0;
  $('of').hidden=true;$('done').hidden=false;$('done').innerHTML=`<svg class="okr" viewBox="0 0 48 48"><circle pathLength="1" cx="24" cy="24" r="21"/><path pathLength="1" d="M14 25l7 7 14-15"/></svg><h3>${T.okT}</h3><p class="lead">${T.okP}</p>`;Ocean.surface();document.dispatchEvent(new CustomEvent('shark:lead'))}catch(x){step(2);fallback(d,T.eSend)}busy=false};
/* ---------- контакти ---------- */
const contacts=()=>{const c=C.contacts,a=[];if(/^[\w.]+$/.test(c.instagram||''))a.push([`https://www.instagram.com/${c.instagram}/`,`Instagram @${c.instagram}`]);if(/^\w+$/.test(c.telegram||''))a.push([`https://t.me/${c.telegram}`,`Telegram @${c.telegram}`]);if(/^\S+@\S+\.\S+$/.test(c.email||''))a.push([`mailto:${c.email}`,c.email]);$('ctc').innerHTML=a.map(x=>`<a href="${esc(x[0])}" target="_blank" rel="noopener">${esc(x[1])}</a>`).join('')};
/* ---------- глибина ---------- */
const D=[['home',0],['projects',100],['services',300],['process',600],['about',1000],['abyss',2000]],N=['home','projects','services','about','abyss'];
D.forEach(([id,m],i)=>{const a=document.createElement('a');a.href='#'+id;a.tabIndex=-1;a.textContent=m;a.style.top=i*20+'%';$('gauge').append(a)});
const top=e=>e.getBoundingClientRect().top+scrollY;
const scr=()=>{const y=scrollY+innerHeight*.35,S=D.map(d=>top($(d[0])));let i=0;while(i<5&&y>=S[i+1])i++;const p=i<5?Math.min(1,Math.max(0,(y-S[i])/(S[i+1]-S[i]))):0;let m=i<5?D[i][1]+(D[i+1][1]-D[i][1])*p:2000;if(scrollY<5)m=0;
 $('dp').textContent=`${Math.round(m)} ${T.m}`;$('gauge').style.setProperty('--p',scrollY<5?0:(i+p)/5);$$('#gauge a').forEach((a,j)=>a.classList.toggle('on',j===i));$('hd').classList.toggle('on',scrollY>innerHeight*.5);
 const c={home:0,projects:1,services:2,process:2,about:3,abyss:4}[D[i][0]];[...$('nv').children].forEach((a,j)=>j===c?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
 Ocean.scroll(Math.min(1,(i+p)/5),scrollY/innerHeight);
 const l=$('line').getBoundingClientRect(),lp=Math.min(1,Math.max(0,(innerHeight*.8-l.top)/(innerHeight<900&&innerWidth<900?l.height:innerHeight*.5)));$('line').style.setProperty('--p',lp);[...$('line').children].forEach((x,j)=>x.classList.toggle('on',lp>=j/6+.02));
 const ab=$('abyss').getBoundingClientRect();$('abyss').style.setProperty('--p',Math.min(1,Math.max(0,1-ab.top/innerHeight)));};
let tk=false;addEventListener('scroll',()=>{if(!tk){tk=true;requestAnimationFrame(()=>{tk=false;scr()})}},{passive:true});addEventListener('resize',()=>{scr();if($('dg').open)frame()});
$('up').onclick=()=>{Ocean.surface();Sound.tick();scrollTo({top:0,behavior:still?'auto':'smooth'})};
/* ---------- меню ---------- */
const menu=o=>{$('nv').classList.toggle('open',o);$('mb').setAttribute('aria-expanded',o);root.style.overflow=o?'hidden':''};$('mb').onclick=()=>menu(!$('nv').classList.contains('open'));$('nv').onclick=e=>{if(e.target.closest('a'))menu(false)};addEventListener('keydown',e=>{if(e.key==='Escape'&&$('nv').classList.contains('open')){menu(false);$('mb').focus()}});matchMedia('(min-width:1081px)').onchange=()=>menu(false);
/* ---------- курсор ---------- */
if(matchMedia('(hover:hover) and (pointer:fine)').matches&&!still){root.classList.add('fine');const c=$('cur'),ci=c.firstElementChild;let mg=null;
 addEventListener('pointermove',e=>{Ocean.pointer(e.clientX,e.clientY);c.style.transform=`translate(${e.clientX}px,${e.clientY}px)`;const v=e.target.closest?.('.dev'),h=e.target.closest?.('a,button,label,summary,input');c.className='cur'+(v?' v':h?' h':'');ci.textContent=v?'VIEW PROJECT':'';
  const b=e.target.closest?.('.btn');if(mg&&mg!==b){mg.style.setProperty('--x','0px');mg.style.setProperty('--y','0px')}mg=b;if(b){const r=b.getBoundingClientRect();b.style.setProperty('--x',(e.clientX-r.x-r.width/2)*.18+'px');b.style.setProperty('--y',(e.clientY-r.y-r.height/2)*.28+'px')}
  if(v){const r=v.getBoundingClientRect();v.style.transform=`rotateY(${((e.clientX-r.x)/r.width-.5)*9}deg) rotateX(${(.5-(e.clientY-r.y)/r.height)*6}deg)`}});
 document.addEventListener('pointerout',e=>{const d=e.target.closest?.('.dev');if(d&&!d.contains(e.relatedTarget))d.style.transform=''});
 document.querySelector('dialog').addEventListener('close',()=>document.body.append(c));new MutationObserver(()=>{if($('dg').open)$('dg').append(c)}).observe($('dg'),{attributes:true})}
addEventListener('pointerdown',e=>{if(still)return;const r=document.createElement('i');r.className='rip';r.style.left=e.clientX+'px';r.style.top=e.clientY+'px';($('dg').open?$('dg'):document.body).append(r);r.onanimationend=()=>r.remove();Ocean.ripple(e.clientX,e.clientY);if(e.target.closest?.('a,button'))Sound.tick()});
/* ---------- звук: синтез, без файлів ---------- */
const Sound=window.Sound=(()=>{let A=null,M=null,on=false,tm=0;const noise=s=>{const b=A.createBuffer(1,A.sampleRate*s,A.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=(l+.02*(Math.random()*2-1))/1.02;d[i]=l*3.5}return b},src=(s,loop)=>{const n=A.createBufferSource();n.buffer=noise(s);n.loop=loop;return n};
 const blip=(f,t,v)=>{const o=A.createOscillator(),g=A.createGain(),n=A.currentTime;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(f*2.2,n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0001,n+t);o.connect(g).connect(M);o.start();o.stop(n+t)};
 const loop=()=>{if(!on)return;blip(260+Math.random()*420,.09+Math.random()*.08,.035);tm=setTimeout(loop,500+Math.random()*2600)};
 return{async toggle(){if(!A){A=new(window.AudioContext||window.webkitAudioContext)();M=A.createGain();M.gain.value=0;M.connect(A.destination);const n=src(6,true),f=A.createBiquadFilter(),g=A.createGain(),o=A.createOscillator(),og=A.createGain();f.type='lowpass';f.frequency.value=320;g.gain.value=.5;o.frequency.value=.08;og.gain.value=140;o.connect(og).connect(f.frequency);n.connect(f).connect(g).connect(M);n.start();o.start()}await A.resume();on=!on;M.gain.linearRampToValueAtTime(on?.6:0,A.currentTime+.8);clearTimeout(tm);if(on)loop();return on},tick(){if(on)blip(520,.07,.05)},bite(){if(!on)return;const n=src(.6),g=A.createGain(),f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=180;g.gain.setValueAtTime(1.4,A.currentTime);g.gain.exponentialRampToValueAtTime(.001,A.currentTime+.6);n.connect(f).connect(g).connect(M);n.start()}}})();
$('snd').onclick=async()=>{try{$('snd').setAttribute('aria-pressed',await Sound.toggle())}catch(e){}};
/* ---------- порівняння акул (лише перегляд) ---------- */
if(C.switcher){const b=document.createElement('button');b.id='sw';b.className='btn ghost';const t=()=>b.textContent=Ocean.which==='b'?'Акула 2 ⇄':'Акула 1 ⇄';t();b.onclick=()=>{Ocean.pick();t();scrollTo({top:0})};document.body.append(b)}
/* ---------- дані з бази, якщо підключено ---------- */
const remote=async()=>{if(!server())return;const get=async q=>{const c=new AbortController();setTimeout(()=>c.abort(),6000);const r=await fetch(`${C.supabase.url}/rest/v1/${q}`,{signal:c.signal,headers:{apikey:C.supabase.key}});if(!r.ok)throw 0;return r.json()};
 try{const[s,p]=await Promise.all([get('settings?select=key,value'),get('projects?select=id,data&published=eq.true&order=sort')]);for(const r of s)if(['prices','contacts'].includes(r.key))Object.assign(C[r.key],r.value);if(p.length)P=p.map(r=>({...r.data,id:r.id}));setLang(L)}catch(e){console.warn('База недоступна, показую вбудовані дані')}};
setLang(L,true);remote();
})();
