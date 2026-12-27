(function(){
  const S=window.SITE,$=id=>document.getElementById(id)
  const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
  const services=S.services.flatMap(g=>g.items)
  const store={get(){try{return localStorage.getItem('lang')}catch{return null}},set(v){try{localStorage.setItem('lang',v)}catch{}}}
  let lang=S.languages.includes(store.get())?store.get():S.languages[0]
  const T=()=>S.text[lang],L=o=>o[lang]??Object.values(o)[0]
  const state={...S.start,services:new Set(services.filter(s=>s.on).map(s=>s.id)),artist:-1,day:null,time:null}

  /* ---------- helpers ---------- */
  const money=n=>S.currency.before+n.toLocaleString(lang).replace(/,/g,' ')+S.currency.after
  const span=m=>[m>=60?Math.floor(m/60)+' '+T().h:'',m%60?m%60+' '+T().m:''].filter(Boolean).join(' ')||'0 '+T().m
  const mins=t=>+t.split(':')[0]*60+ +t.split(':')[1]
  const clock=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
  const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')
  const fmt=(d,o)=>new Intl.DateTimeFormat(lang,o).format(d)
  const chosen=()=>services.filter(s=>state.services.has(s.id))
  const total=k=>chosen().reduce((n,s)=>n+s[k],0)
  const radio=(name,value,on,html,extra='')=>`<label><input type="radio" name="${name}" value="${value}" ${on?'checked':''} ${extra}>${html}</label>`
  function readable(hex){ // white or ink, whichever contrasts more
    const lum=h=>{const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(c=>c<=.03928?c/12.92:((c+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2]}
    const a=lum(hex);return 1.05/(a+.05)>=(a+.05)/(lum('#2a1026')+.05)?'#ffffff':'#2a1026'
  }

  /* ---------- try-on ---------- */
  const colour=()=>S.polishes[state.polish]
  const look=()=>({colour:colour().hex,shape:state.shape,finish:state.finish,length:state.length,skin:S.skins[state.skin]})
  const lookName=()=>[L(colour().name),T().shapes[state.shape],T().finishes[state.finish]].join(', ')
  let hand=null,photo=null,ready;const demo={hand:null,at:0,t:0,off:false},started=new Promise(r=>{ready=r})
  function blend(hex,to,t){const h=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),x=h(hex),y=h(to);return 'rgb('+x.map((v,i)=>Math.round(v+(y[i]-v)*t)).join()+')'}
  function paint(){
    const r=document.documentElement.style,hex=colour().hex,[a,b,c]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))
    r.setProperty('--polish',hex);r.setProperty('--on',readable(hex))
    r.setProperty('--arch',a*.3+b*.59+c*.11>150?blend(hex,'#2a1026',.72):blend(hex,'#ffffff',.84))
    $('hand').setAttribute('aria-label',T().handAlt+': '+lookName());$('polishName').textContent=L(colour().name)
    document.querySelectorAll('[data-pick]').forEach(box=>{const k=box.dataset.pick,v=String(state[k]);if(k==='length')box.value=v;else box.querySelectorAll('input').forEach(i=>{i.checked=i.value===v})})
    if(hand)hand.setLook(look());else if(flat)flatHand()
    photo?.setLook(look());ticket()
  }
  /* A device without 3D gets the picture of the same hand, with the nails mixed to the chosen colour.
     Another shape, finish or skin is not in the picture, so then a simple drawing takes over. */
  let flat=null
  function flatHand(){
    const l=look(),same=l.shape==='almond'&&l.finish==='gloss'&&l.skin===S.skins[1]&&l.length===45,img=$('poster')
    img.hidden=!same;$('flat').hidden=same
    if(!same)$('flat').innerHTML=Nails.hand(l)
    else if(flat.data){
      const {w,h,data}=flat,o=new ImageData(new Uint8ClampedArray(data),w,h),d=o.data,c=[1,3,5].map(i=>parseInt(l.colour.slice(i,i+2),16)),x=flat.canvas.getContext('2d')
      for(let i=0;i<d.length;i+=4){
        const R=d[i],G=d[i+1],B=d[i+2];if(!d[i+3]||R-G<40)continue
        const on=Math.min(1,Math.max(0,(B-G-4)/16));if(!on)continue // polish is bluer than it is green, skin never is
        const k=(R-G)/186,white=Math.max(0,G-30*k);for(let n=0;n<3;n++)d[i+n]+=(c[n]*k+white-d[i+n])*on}
      x.putImageData(o,0,0);img.src=flat.canvas.toDataURL()
    }
    mini()
  }
  async function startFlat(){
    flat={};$('hand').hidden=true;$('turn').hidden=true
    try{const i=new Image();i.src='media/hand.webp';await i.decode();const c=document.createElement('canvas'),w=c.width=i.width,h=c.height=i.height,x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);flat={canvas:c,w,h,data:x.getImageData(0,0,w,h).data}}catch{}
    flatHand()
  }
  // the ticket shows the same hand as the first screen
  function mini(){
    if(hand){const i=new Image();i.alt='';i.src=hand.snapshot();$('mini').replaceChildren(i)}else if(flat&&!$('poster').hidden){const i=new Image();i.alt='';i.src=$('poster').src;$('mini').replaceChildren(i)}else $('mini').innerHTML=Nails.set([look()])
  }
  /* bottles: one rendered bottle, mixed with each colour of the shelf */
  let bottle=null
  async function bottles(){
    const load=async src=>{const i=new Image();i.src=src;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,0,0);return x.getImageData(0,0,i.width,i.height)}
    const [l,m]=await Promise.all([load(BOTTLE.light),load(BOTTLE.mask)]);bottle=(hex,c)=>{
      const rgb=[1,3,5].map(i=>(parseInt(hex.slice(i,i+2),16)/255)**2.2),o=new ImageData(l.width,l.height);c.width=l.width;c.height=l.height
      for(let i=0;i<o.data.length;i+=4){const b=(l.data[i]/255)**2,g=(l.data[i+1]/255)**2*1.45;for(let k=0;k<3;k++)o.data[i+k]=Math.min(1,b+g*rgb[k])**(1/2.2)*255;o.data[i+3]=m.data[i]}
      c.getContext('2d').putImageData(o,0,0)}
    fillBottles()
  }
  const fillBottles=()=>bottle&&document.querySelectorAll('.shelf canvas').forEach(c=>bottle(c.dataset.hex,c))
  function tools(){
    const html={polish:n=>S.polishes.map((p,i)=>`<label><input type="radio" name="${n}" value="${i}" aria-label="${esc(L(p.name))}"><canvas data-hex="${p.hex}" title="${esc(L(p.name))}"></canvas><u></u></label>`).join(''),
      shape:n=>Object.entries(T().shapes).map(([k,v])=>radio(n,k,false,`<span>${esc(v)}</span>`)).join(''),finish:n=>Object.entries(T().finishes).map(([k,v])=>radio(n,k,false,`<span>${esc(v)}</span>`)).join(''),
      skin:n=>S.skins.map((c,i)=>radio(n,i,false,`<i style="--c:${c}"></i>`,`aria-label="${esc(T().skin)} ${i+1}"`)).join('')}
    document.querySelectorAll('div[data-pick]').forEach((box,i)=>{box.innerHTML=html[box.dataset.pick](box.dataset.pick+i)});fillBottles()
  }
  for(const id of['tools','side'])$(id).addEventListener('input',e=>{
    const k=e.target.closest('[data-pick]')?.dataset.pick;if(!k)return
    state[k]=['polish','skin','length'].includes(k)?+e.target.value:e.target.value;paint()
  })
  function wear([polish,finish,shape,length]){Object.assign(state,{polish,finish,shape,length});paint();$('look').scrollIntoView()}

  /* the 3D hand loads after the page is readable; the picture stays if the device cannot draw it */
  const script=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.append(s)})
  let engine;const load3d=()=>engine||(engine=script('js/vendor/three.min.js').then(()=>script('js/hand3d.js')))
  async function start3d(){
    try{
      if(!document.createElement('canvas').getContext('webgl2'))throw Error('no webgl')
      await Promise.all([load3d(),script('js/hand-data.js')])
      hand=await Hand3D.create($('hand'),{settled:mini})
      // the first coat goes on in front of the visitor
      const l=look();hand.setLook({...l,finish:matchMedia('(prefers-reduced-motion:reduce)').matches?l.finish:'bare'})
      document.querySelector('.hand').classList.add('on');setTimeout(()=>hand.setLook(look()),450)
      $('hand').addEventListener('pointerdown',()=>$('turn').classList.add('off'),{once:true})
    }catch(e){hand=null;await startFlat()}
    ready()
  }

  /* ---------- the visit, acted out ----------
     A second hand goes through the four steps on its own: the fingers play, the nails get their shape, the brush lays the
     visitor's own colour, the finished hand turns in the light. It loads near the screen and rests when out of sight. */
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches
  const act=[
    {s:3,go:h=>{h.setLook({...look(),finish:'bare',shape:'round',length:6},{quiet:true,slow:.9});h.turn(-.12);setTimeout(()=>h.ripple(),900)}},
    {s:3,go:h=>{h.setLook({...look(),finish:'bare',length:Math.max(40,state.length)},{slow:2.2});h.turn(.14,.04)}},
    {s:6.6,go:h=>{h.setLook({...look(),length:Math.max(40,state.length)},{slow:.8});h.turn(0)}},
    {s:4.2,go:h=>{h.turn(.42,-.05);h.ripple();setTimeout(()=>{if(demo.at===3)h.turn(-.34,.03)},1700)}}
  ]
  function scene(i){demo.at=i;demo.t=0;act[i].go(demo.hand)}
  function tick(dt){
    if(!demo.hand)return
    demo.t+=dt;const a=act[demo.at];[...$('steps').children].forEach((li,i)=>li.style.setProperty('--done',i<demo.at?1:i>demo.at?0:Math.min(1,demo.t/a.s).toFixed(3)))
    if(demo.t>=a.s)scene((demo.at+1)%4)
  }
  if(!still)new IntersectionObserver(async(e,o)=>{
    if(!e.some(x=>x.isIntersecting))return;o.disconnect();await started;if(!hand)return
    try{
      const h=await Hand3D.create($('show').querySelector('canvas'),{view:[-.04,1.02,4.75,21,.80],pace:.52,live:2.4,maxRatio:1.5,tick,paused:()=>demo.off})
      h.setLook({...look(),finish:'bare',shape:'round',length:6});demo.hand=h;scene(0);$('show').classList.add('on');$('pause').hidden=false
    }catch(e){}
  },{rootMargin:'700px'}).observe($('how'))
  $('pause').onclick=()=>{demo.off=!demo.off;$('pause').textContent=demo.off?T().playOn:T().pause;if(!demo.off)demo.hand.wake()}
  $('steps').addEventListener('click',e=>{const li=e.target.closest('li');if(!li||!demo.hand)return;demo.off=false;$('pause').textContent=T().pause;scene([...$('steps').children].indexOf(li));demo.hand.wake()})

  /* ---------- prices ---------- */
  function menu(){
    $('menu').innerHTML=S.services.map(g=>`<div><h3>${esc(L(g.group))}</h3>${g.items.map(s=>`<label><input type="checkbox" value="${s.id}" ${state.services.has(s.id)?'checked':''}><b>${esc(L(s.name))}</b><em>${esc(money(s.price))}</em><small>${esc(L(s.about))}, ${span(s.min)}</small></label>`).join('')}</div>`).join('')
  }
  $('menu').addEventListener('change',e=>{state.services[e.target.checked?'add':'delete'](e.target.value);times();ticket()})

  /* ---------- booking ---------- */
  const open=d=>S.closedDates.includes(iso(d))?null:S.hours[d.getDay()]
  function starts(d){
    const h=open(d);if(!h)return []
    const now=new Date(),from=iso(d)===iso(now)?now.getHours()*60+now.getMinutes()+60:0,out=[]
    for(let m=mins(h[0]);m+Math.max(total('min'),S.slotMinutes)<=mins(h[1]);m+=S.slotMinutes)if(m>=from)out.push(clock(m))
    return out
  }
  const dates=()=>Array.from({length:S.daysAhead},(_,i)=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+i);return d})
  const day=()=>dates().find(d=>iso(d)===state.day)
  function calendar(){
    const list=dates()
    if(!day()||!starts(day()).length){const first=list.find(d=>starts(d).length);state.day=first?iso(first):null}
    $('days').innerHTML=list.map(d=>radio('day',iso(d),iso(d)===state.day,`<span>${esc(fmt(d,{weekday:'short'}))}<b>${esc(fmt(d,{day:'numeric',month:'short'}))}</b></span>`,open(d)?'':'disabled')).join('')
    times()
  }
  function times(){
    const list=day()?starts(day()):[]
    if(!list.includes(state.time))state.time=null
    $('times').innerHTML=list.map(t=>radio('time',t,t===state.time,`<span>${t}</span>`)).join('')||`<p>${esc(T().noTimes)}</p>`
  }
  function people(){
    $('artists').innerHTML=radio('artist',-1,state.artist<0,`<span>${esc(T().any)}</span>`)+S.artists.map((a,i)=>radio('artist',i,i===state.artist,`<span>${esc(L(a.name))}</span>`)).join('')
  }
  $('form').addEventListener('change',e=>{
    const {name,value}=e.target
    if(name==='artist')state.artist=+value
    if(name==='day'){state.day=value;times()}
    if(name==='time')state.time=value
    ticket()
  })
  const whenText=()=>day()?fmt(day(),{weekday:'long',day:'numeric',month:'long'})+(state.time?', '+state.time:''):''
  const rows=()=>[[T().look,lookName()],[T().services,chosen().map(s=>L(s.name)).join(', ')||T().none],[T().artist,state.artist<0?T().any:L(S.artists[state.artist].name)],[T().when,whenText()],[T().takes,span(total('min'))]]
  function ticket(){
    $('sum').innerHTML=rows().map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')+`<dt>${esc(T().total)}</dt><dd class="total">${esc(money(total('price')))}</dd>`
    const x=services.find(s=>s.finishes?.includes(state.finish)&&!state.services.has(s.id))
    $('hint').innerHTML=x?`${esc(T().extra)}<button type="button" data-add="${x.id}">${esc(T().add+': '+L(x.name)+', '+money(x.price))}</button>`:''
    if($('err').textContent&&!problem())fail()
  }
  $('hint').addEventListener('click',e=>{const id=e.target.dataset.add;if(id){state.services.add(id);menu();times();ticket();document.querySelector('.ticket [type=submit]').focus()}})
  function problem(){
    if(!state.services.size)return ['errService',document.querySelector('#menu input')]
    if(!state.day||!state.time)return ['errTime',document.querySelector('#times input')||document.querySelector('#days input:not(:disabled)')]
    if(!$('name').value.trim())return ['errName',$('name')]
    if($('phone').value.replace(/\D/g,'').length<9)return ['errPhone',$('phone')]
  }
  function fail(p){
    for(const id of ['name','phone'])$(id).setAttribute('aria-invalid',!!p&&p[1]===$(id))
    $('err').textContent=p?T()[p[0]]:'';p?.[1]?.focus()
  }
  $('form').addEventListener('input',e=>{if(['name','phone'].includes(e.target.id)&&$('err').textContent&&!problem())fail()})
  const message=()=>[S.brand+': '+T().book,...rows().map(r=>r.join(': ')),T().total+': '+money(total('price')),T().name+': '+$('name').value.trim(),T().phone+': '+$('phone').value.trim(),$('note').value.trim()].filter(Boolean).join('\n')

  $('form').addEventListener('submit',async e=>{
    e.preventDefault()
    const p=problem();if(p)return fail(p)
    fail()
    const {mode,to}=S.booking,text=message(),t=T(),b=e.submitter
    if(mode==='form'){
      if(b)b.disabled=true
      try{
        const r=await fetch(to,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({name:$('name').value.trim(),phone:$('phone').value.trim(),message:text})})
        if(!r.ok)throw 0
        finish(t.sentTitle,t.sentText,text)
      }catch{$('err').textContent=t.errSend}
      if(b)b.disabled=false
      return
    }
    const link=mode==='whatsapp'?'https://wa.me/'+to+'?text='+encodeURIComponent(text):mode==='telegram'?'https://t.me/'+to+'?text='+encodeURIComponent(text):''
    link?finish(t.openTitle,t.openText,text,link):finish(t.demoTitle,t.demoText,text)
  })
  function finish(title,body,text,link){
    $('form').hidden=true;$('done').hidden=false
    $('done').innerHTML=`<h2>${esc(title)}</h2><p>${esc(body)}</p><pre>${esc(text)}</pre><div class="go">${link?`<a class="btn dark" target="_blank" rel="noopener" href="${esc(link)}">${esc(T().openBtn)}</a>`:''}<button class="btn" id="again">${esc(T().again)}</button></div>`
    $('again').onclick=()=>{$('form').reset();$('done').hidden=true;$('form').hidden=false;state.time=null;state.artist=-1;people();calendar();ticket();$('booking').scrollIntoView()}
    $('done').focus({preventScroll:true});$('booking').scrollIntoView()
  }

  /* ---------- artists, tips, contacts ---------- */
  function rest(){
    $('cards').innerHTML=S.artists.map((a,i)=>`<article><button data-i="${i}" style="background:${a.bg}" aria-label="${esc(T().tryOn+' '+L(a.name))}"><img src="${a.image}" alt="" loading="lazy" width="620" height="700"></button><h3>${esc(L(a.name))}</h3><p>${esc(L(a.about))}</p></article>`).join('')
    $('works').innerHTML=S.works.map((w,i)=>`<button data-i="${i}" style="--b:${w.bg}"><img src="${w.image}" alt="" loading="lazy" width="560" height="560"><span>${esc(L(w.name))}</span></button>`).join('')
    $('steps').innerHTML=S.visit.map(v=>`<li style="--m:${v.min}"><button type="button"><b>${esc(L(v.t))}</b><em>${v.min} ${T().m}</em><span>${esc(L(v.p))}</span></button></li>`).join('');$('pause').textContent=demo.off?T().playOn:T().pause
    $('tips').innerHTML=S.tips.map(x=>`<li><strong>${esc(L(x.t))}</strong>${esc(L(x.p))}</li>`).join('')
    $('faq').innerHTML=S.faq.map(x=>`<details><summary>${esc(L(x.q))}</summary><p>${esc(L(x.a))}</p></details>`).join('')
    $('address').textContent=L(S.address);$('map').href=S.mapUrl
    const week=[1,2,3,4,5,6,0].map(i=>[i,S.hours[i]?S.hours[i].join(' – '):T().closed]),groups=[]
    for(const [i,h] of week){const g=groups.at(-1);g&&g.h===h?g.to=i:groups.push({from:i,to:i,h})}
    const wd=i=>fmt(new Date(2024,0,7+i,12),{weekday:'short'}) // 7 January 2024 is a Sunday
    $('hours').innerHTML=groups.map(g=>`<dt>${esc(wd(g.from)+(g.to!==g.from?' – '+wd(g.to):''))}</dt><dd>${esc(g.h)}</dd>`).join('')
    const c=S.contacts
    $('contacts').innerHTML=(c.phone?`<a href="tel:${esc(c.phone.replace(/[^+\d]/g,''))}">${esc(c.phone)}</a>`:'')+(c.instagram?`<a target="_blank" rel="noopener" href="https://instagram.com/${esc(c.instagram)}">Instagram @${esc(c.instagram)}</a>`:'')
  }
  $('works').addEventListener('click',e=>{const b=e.target.closest('button');if(b)wear(S.works[b.dataset.i].look)})
  $('cut').addEventListener('input',e=>$('compare').style.setProperty('--cut',e.target.value+'%'))
  $('cards').addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return
    state.artist=+b.dataset.i;people();wear(S.artists[b.dataset.i].look)
  })

  /* ---------- nails on the visitor's photo ---------- */
  const box=$('tryon'),show=id=>{for(const x of['intro','live','fit'])$(x).hidden=x!==id};let stream=null
  const stopCam=()=>{stream?.getTracks().forEach(t=>t.stop());stream=null}
  document.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>{$('camErr').textContent='';if(!photo?.ready)show('intro');box.showModal();load3d().catch(()=>{})}))
  $('closeTry').onclick=()=>box.close();box.addEventListener('close',stopCam)
  // the hand finder is heavy, so it starts loading while the visitor is still taking the photo
  const early=()=>script('js/hand-finder.js').then(()=>HandFinder.load()).catch(()=>{})
  $('openFile').onclick=()=>{early();$('file').click()}
  $('openCam').onclick=async()=>{early();
    // phones open their own camera, which takes better pictures; computers use the webcam
    if(matchMedia('(pointer:coarse)').matches){$('shot').click();return}
    try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment',width:{ideal:1920}}});$('video').srcObject=stream;show('live');await $('video').play()}
    catch{stopCam();show('intro');$('camErr').textContent=T().noCam}
  }
  $('shoot').onclick=()=>{const v=$('video'),c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;c.getContext('2d').drawImage(v,0,0);stopCam();fitPhoto(c)}
  for(const id of['file','shot'])$(id).onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{fitPhoto(await createImageBitmap(f))}catch{show('intro');$('camErr').textContent=T().badPhoto}}
  let seen=null
  async function fitPhoto(img){
    show('fit');$('wait').hidden=false;$('state').textContent=''
    try{
      await load3d();if(!window.PhotoTryOn)await Promise.all(['js/nail-model.js','js/nail-finder.js','js/hand-finder.js','js/photo.js'].map(script))
      if(!photo){photo=PhotoTryOn.create({stage:$('stage'),photo:$('photo'),over:$('over'),glass:$('glass')});photo.onpick=i=>{$('hideNail').hidden=i<0;$('which').textContent=i<0?T().all:T().one}}
      photo.setPhoto(img);photo.setLook(look());await new Promise(r=>setTimeout(r,60))
      seen=await photo.find();$('state').textContent=seen?T().found:T().lost
    }catch{photo=null;show('intro');$('camErr').textContent=T().noGl}
    $('wait').hidden=true
  }
  $('side').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)photo.adjust(b.dataset.a,+b.dataset.v)})
  for(const [n,on] of[['pointerdown',1],['pointerup',0],['pointerleave',0],['pointercancel',0]])$('before').addEventListener(n,()=>photo.before(!!on))
  $('before').addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter')photo.before(true)});$('before').addEventListener('keyup',()=>photo.before(false))
  $('save').onclick=()=>photo.picture().toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=S.brand.toLowerCase()+'-look.jpg';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)},'image/jpeg',.92)
  $('again2').onclick=()=>{$('camErr').textContent='';show('intro')}
  $('bookTry').onclick=()=>{box.close();$('booking').scrollIntoView()}
  $('stage').addEventListener('dragstart',e=>e.preventDefault())

  /* ---------- language ---------- */
  function render(){
    document.documentElement.lang=lang
    $('brand').textContent=S.brand
    document.querySelectorAll('[data-t]').forEach(x=>{x.textContent=T()[x.dataset.t]})
    document.querySelectorAll('[data-ta]').forEach(x=>{x.setAttribute('aria-label',T()[x.dataset.ta])});$('cut').setAttribute('aria-label',T().slide);$('which').textContent=T().all;$('state').textContent=seen==null?'':seen?T().found:T().lost
    $('langs').innerHTML=S.languages.length>1?S.languages.map(l=>`<button aria-pressed="${l===lang}" data-l="${l}" lang="${l}">${{uk:'Укр'}[l]||l[0].toUpperCase()+l.slice(1)}</button>`).join(''):''
    $('err').textContent=''
    if(!$('done').hidden){$('done').hidden=true;$('form').hidden=false}
    tools();menu();people();calendar();rest();paint()
  }
  $('langs').addEventListener('click',e=>{const l=e.target.dataset.l;if(l){lang=l;store.set(l);render();document.querySelector(`[data-l="${l}"]`).focus()}})
  render();bottles();window.addEventListener('load',()=>setTimeout(start3d,50));window.Halfmoon={get hand(){return hand},get photo(){return photo},get show(){return demo}}
})()
