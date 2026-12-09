/* Океан: акула в шейдері, заставка, бульбашки. window.Ocean — керування для app.js */
(()=>{
const $=i=>document.getElementById(i),root=document.documentElement,body=document.body,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
// M — центр пащі, J — піврозміри (x, вгору, вниз), E — око для підморгування, tw — ширина напису, pv — видима ширина на вертикальному екрані
const G={a:{M:[.497,.565],J:[.25,.215,.235],E:[.659,.176],tw:.3,pv:.54,cy:.53,ty:.575,bt:.97},b:{M:[.503,.48],J:[.21,.31,.31],E:null,kmin:.5,tw:.225,pv:.5,cy:.5,ty:.5,bt:1.04}};
let which=window.CFG.shark,g=G[which];try{const s=sessionStorage.sharkPick;if(window.CFG.switcher&&G[s]){which=s;g=G[s]}}catch(e){}
let W=0,H=0,depth=0,fr=0,mx=0,my=0,tx=0,ty=0,k=1,z=1,op=1,lid=0,eyes=1,gx=-2,shake=0,tex=false,vw=1,vh=1,cy=.5,por=0,q=1,wave=[.5,.5,9],t0=0,bit=false,let_=false,U=null,B=[],trail=[],last=0,slow=0,sp,sb,lastY=scrollY,pms=0,bt=0,hit=false,nextBite=0,armed=true,zb=1,gp=null,eo=0,ecy=0,endBite=false;
const tilt=$('tilt'),sea=$('sea'),gl=sea.getContext('webgl',{antialias:true,powerPreference:'high-performance'}),du=$('dust'),cx=du.getContext('2d');
const intro=()=>body.classList.contains('intro'),ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
if(gl){
 const mk=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o},pg=gl.createProgram();
 gl.attachShader(pg,mk(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
 gl.attachShader(pg,mk(gl.FRAGMENT_SHADER,`precision highp float;
 uniform vec2 uR,uC,uM,uE;uniform vec3 uV,uJ,uW;uniform float uT,uD,uK,uZ,uO,uP,uG,uL,uI;uniform sampler2D uS;
 float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
 float w(vec2 p){float a=0.,q=.5;for(int i=0;i<3;i++){a+=q*n(p);p=p*2.1+7.;q*=.5;}return a;}
 vec4 X(vec2 g){vec2 c=vec2(g.x,(g.y+.32033)/1.32033);vec2 b=step(vec2(0.),c)*step(c,vec2(1.));return texture2D(uS,clamp(c,.002,.998))*vec4(1.,1.,1.,b.x*b.y);}
 void main(){vec2 u=gl_FragCoord.xy/uR;float a=uR.x/uR.y,t=uT;
 vec2 wd=(u-uW.xy)*vec2(a,1.);float wl=length(wd),wr=exp(-pow((wl-uW.z*1.5)*8.,2.))*max(0.,1.-uW.z);vec2 rf=wd/max(wl,.001)*wr*.05;u+=rf;
 vec2 q=vec2((u.x-.5)*a,u.y)+uC*.03,e=q-vec2(.12,1.35);float an=atan(e.x,-e.y);
 float ray=pow(n(vec2(an*9.+t*.12,t*.1)),2.)*.7+pow(n(vec2(an*23.-t*.17,t*.13+5.)),3.)*.8,fall=smoothstep(-.1,1.1,u.y)*exp(-abs(an)*.9);
 float sun=1.-smoothstep(0.,.55,uD),mid=1.-smoothstep(.3,1.,uD);
 vec3 c=mix(vec3(.006,.018,.027),vec3(.02,.075,.115),smoothstep(0.,.6,u.y))*(.12+.88*mid);
 c=mix(c,vec3(.03,.2,.3),smoothstep(.5,1.15,u.y+w(q*2.+t*.05)*.22-.1)*sun);
 vec3 L=ray*fall*fall*vec3(.10,.50,.62)*(.06+.94*sun);c+=L;
 float cl=length((u-.5-uC)*vec2(a,1.));c+=vec3(.0,.06,.085)*exp(-cl*cl*9.);
 c+=vec3(.012,.05,.07)*w(q*1.7+vec2(t*.05,-t*.03))*(1.-smoothstep(0.,.6,u.y))*mid;
 if(uO>0.){
  vec2 g=vec2(.5+(u.x-.5)*uV.x,uV.z+(.5-u.y)*uV.y);g=uM+(g-uM)/uZ;g+=vec2(uC.x,-uC.y)*.012;
  float hd=smoothstep(.2,.42,abs(g.x-uM.x));g+=hd*.0035*vec2(sin(g.y*26.+t*1.3),cos(g.x*22.+t));
  // щелепи: верхня й нижня — два шари, кожен стовпчик рухається цілим, тому зуби не сплющуються
  float cj=max(0.,1.-uK),hx=smoothstep(.62,.3,abs(g.x-uM.x));g.x=uM.x+(g.x-uM.x)*(1.+.10*max(cj,0.)*hx);
  float qx=(g.x-uM.x)/(uJ.x*1.04),pf=max(0.,1.-qx*qx);pf=pf*(1.6-.6*pf);float gap=(uJ.y+uJ.z+.035)*pf*cj,du=gap*.17,dl=gap*.83,y0=g.y;
  float yu=y0-du*smoothstep(.0,.33,y0),lb=.945-dl,yl=y0<lb?y0+dl:mix(.945,1.02,clamp((y0-lb)/(1.02-lb),0.,1.));
  float vu=step(yu,uM.y),vl=step(uM.y,yl);
  vec4 xu=X(vec2(g.x,yu))*vu,xl=X(vec2(g.x,yl))*vl;vec3 pu=xu.rgb,pl=xl.rgb;float th=smoothstep(-.015,.07,y0-lb)*smoothstep(0.,.12,dl)*.94;xl.a=mix(xl.a,1.-smoothstep(.9,1.04,y0),th);
  pl=mix(pl,vec3(.035,.15,.205)*exp(-max(y0-lb,0.)*6.)*(1.-.5*qx*qx)+vec3(.004,.014,.02),th);
  float low=step(dot(pu,vec3(1.)),dot(pl,vec3(1.)));g.y=mix(yu,yl,low*vl);if(vu<.5)g.y=yl;
  float mk=max(xu.a,xl.a);
  vec3 p=max(pu,pl);
  if(uE.x>0.&&uL>0.){vec2 ev=(g-uE)/vec2(.019,.036);float r=dot(ev,ev);vec3 sk=X(g+vec2(-.026,.05)).rgb*.9;float ld=smoothstep(uL*2.4-1.35,uL*2.4-1.05,ev.y);p=mix(p,sk,(1.-ld)*(1.-smoothstep(.6,1.3,r)));}
  p+=L*.35*smoothstep(.03,.25,p.b);
  float lu=dot(p,vec3(.3,.5,.2)),el=length((g-uM)/vec2(uJ.x*1.08,uJ.y*1.45));
  float ca=1.-abs(w(g*vec2(22.,15.)+vec2(t*.22,-t*.16))*2.-1.);p+=pow(ca,10.)*smoothstep(.1,.4,lu)*(1.-smoothstep(0.,.45,g.y))*vec3(.16,.5,.6);
  float gg=g.x+(g.y-.5)*.3-uG;p+=exp(-gg*gg*420.)*smoothstep(.5,.75,el)*(1.-smoothstep(1.,1.4,el))*smoothstep(.16,.42,lu)*(1.05-clamp(lu,0.,1.))*vec3(.75,.92,1.)*1.1;
  p*=1.+.4*exp(-cl*cl*5.)*smoothstep(.05,.3,lu)*(1.-.6*clamp(lu,0.,1.));
  float ey=exp(-pow(length((g-vec2(.336,.165))*vec2(1.7,1.))*13.,2.))+exp(-pow(length((g-vec2(.659,.176))*vec2(1.7,1.))*13.,2.));p*=mix(clamp(ey,0.,1.),1.,uI);
  c=mix(c,p,mk*uO);
 }
 c+=wr*vec3(.05,.2,.26);c+=(h(gl_FragCoord.xy+fract(t))-.5)/120.;gl_FragColor=vec4(c,1.);}`));
 gl.bindAttribLocation(pg,0,'p');gl.linkProgram(pg);
 if(gl.getProgramParameter(pg,gl.LINK_STATUS)){sp=pg;sb=gl.createBuffer();gl.useProgram(pg);gl.bindBuffer(gl.ARRAY_BUFFER,sb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);U={};for(const c of 'RCMEVJWTDKZOPGLI')U[c]=gl.getUniformLocation(pg,'u'+c);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());if(!still)window.Life?.init(gl)}
}
const load=()=>{if(!U||!window.SHARKS){sea.style.backgroundImage=`url(shark-${which}.jpg)`;return}const im=new Image();im.onload=()=>{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);for(const[a,b]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);tex=true;if(still)paint(0)};im.src=window.SHARKS[which]};
// акула завжди вся в кадрі: не вужче за голову (.7 ширини кадру) і не нижче за спину з плавцем
const fit=()=>{const a=W/H,I=1920/1077,VH=1.22,raw=.67*I/a;vh=Math.max(VH,a<1?raw/Math.min(1.3,Math.max(1,raw/VH)):raw);vw=Math.max(.67,VH*a/I);por=0;cy=a<1?.45:.405;
 root.style.setProperty('--my',(.5+(g.ty-cy)/vh)*100+'%');root.style.setProperty('--fs','100px');const l=[...document.querySelectorAll('.big i')].reduce((x,e)=>x+e.offsetWidth,0)||420;root.style.setProperty('--fs',Math.min(g.tw/vw*W/l*100,H*.15)+'px');
 if(a<=1){const y=Math.min((.5+(g.bt-cy)/vh)*H,H-(H>700?240:190)),top=(.5+(g.ty-cy)/vh)*H-tilt.offsetHeight/2;root.style.setProperty('--by',y-top+'px')}};
const size=()=>{if(innerWidth===W&&Math.abs(innerHeight-H)<130&&W<900)return;W=du.width=innerWidth;H=du.height=innerHeight;res();B=Array.from({length:W<700?38:90},()=>({x:Math.random()*W,y:Math.random()*H,z:Math.random()**3,p:Math.random()*6,vx:0,v:0}));fit();place();if(still)paint(0)};
const res=()=>{const r=Math.min(devicePixelRatio||1,1.5,1800/Math.max(W,H))*q;sea.width=W*r;sea.height=H*r;if(gl)gl.viewport(0,0,sea.width,sea.height)};
const place=()=>{if(!U)sea.style.opacity=Math.max(.06,1-fr);const f=Math.min(fr,1);tilt.style.transform=`translate(-50%,-50%) translate(${mx*-16}px,${my*10-f*30}px) scale(${1+f*.5})`;tilt.style.opacity=Math.max(0,1-fr*2.2);tilt.style.visibility=fr>.5?'hidden':''};
const burst=(x,y,f)=>{for(const b of B){const X=b.x-x,Y=b.y-y,l=Math.hypot(X,Y)||1;b.vx=X/l*f;b.v=Y/l*f}};
const end=()=>{if(!intro())return;body.classList.remove('intro','pre');t0=0;k=z=op=eyes=1;lid=0;gx=-2;try{sessionStorage.shark3=1}catch(e){}const v=$('vid');if(v){v.style.opacity=0;setTimeout(()=>v.remove(),1000)}place()};
const script=ms=>{if($('vid')||!tex)return;if(!t0)t0=ms;const T=(ms-t0)/1000,E=!!g.E;
 eyes=E?ss(.7,1.5,T):1;op=E?ss(.1,.7,T):ss(.2,1.6,T);z=.7+.4*ss(.3,2.05,T)-.1*ss(3.6,4.8,T);
 k=T<2?1-.12*ss(.8,1.9,T):T<2.15?.88*(1-((T-2)/.15)**2)+.03:T<2.5?.03:T<3.6?.03+.2*ss(2.5,2.8,T):.23+.77*ss(3.6,4.5,T);
 if(g.kmin)k=g.kmin+(1-g.kmin)*k;
 gx=T>2.6?(T-2.6)*1.5:-2;lid=E?Math.max(0,ss(3.05,3.2,T)-ss(3.4,3.6,T)):0;
 if(T>2.13&&!bit){bit=true;shake=1;wave=[.5,.5,0];$('flash').classList.add('go');burst(W/2,H*.55,18);window.Sound?.bite()}
 if(T>3.8&&!let_){let_=true;body.classList.remove('pre')}
 if(T>4.8)end()};
/* укус: роззявила пащу, клацнула, тримає, відпускає */
const abyss=$('abyss'),aH=abyss.querySelector('h2'),aB=abyss.querySelector('.bigb'),h1=tilt.querySelector('h1'),slogan=tilt.querySelector('p'),busy=()=>!!document.querySelector('.cta a:hover,.cta a:focus-visible');
let loud=.5;const chomp=(v=.5)=>{if(still||!tex||!U||intro()||bt||gp||fr>.6&&eo<.5)return;endBite=fr>.6;bt=performance.now();hit=false;loud=v;slogan.style.transition='none'};
const eat=ms=>{const T=Math.max(0,(ms-bt)/1000);k=T<.34?1+.1*ss(0,.34,T):T<.45?1.1-1.07*((T-.34)/.11)**2:T<.72?.03:.03+.97*ss(.72,1.55,T);zb=1-.05*ss(0,.34,T)+.23*ss(.34,.46,T)-.18*ss(.75,1.6,T);
 const a=T<.6?1-ss(.36,.45,T):ss(.95,1.45,T),sc=T<.34?1:T<.6?1-.35*ss(.34,.45,T):.65+.35*ss(.9,1.5,T);const els=endBite?[aH,abyss.querySelector('.lead')]:[h1,slogan];for(const e of els){e.style.opacity=a;e.style.transform=`scale(${sc})`}
 if(T>.43&&!hit){hit=true;shake=.9;wave=[.5,.5,0];burst(W/2,H*.55,17);window.Life?.scare(0,0);window.Sound?.bite(loud)}
 if(T>1.6){bt=0;zb=k=1;nextBite=ms+11000;for(const e of[h1,slogan,aH,abyss.querySelector('.lead')])e.style.opacity=e.style.transform=e.style.transition=''}};
/* перехід «проковтнула»: акула на мить накриває сторінку, щелепи змикаються, і відкривається проєкт */
const gulp=cb=>{if(still||!tex||!U||gp||bt||intro())return cb();gp={t:0,cb,hit:false};sea.classList.add('top');const me=gp;setTimeout(()=>{if(gp===me)gulped()},1500)};
const gulped=()=>{const c=gp.cb;gp=null;k=zb=1;shake=0;c();setTimeout(()=>sea.classList.remove('top'),60)};
const paint=ms=>{const t=ms/1000,it=intro();
 if(gp){if(!gp.t)gp.t=ms;const T=(ms-gp.t)/1000;k=T<.3?1:T<.42?1-.97*((T-.3)/.12)**2:.03;zb=.72+.38*ss(0,.3,T)+.45*ss(.28,.46,T);if(T>.38&&!gp.hit){gp.hit=true;shake=.7;window.Sound?.bite(.75)}if(T>.6)gulped()}
 const ar=fr>2?abyss.getBoundingClientRect():null;eo=ar&&!gp?1-ss(.35,.95,ar.top/H):0;if(eo>0){const a=aH.getBoundingClientRect().top,b=aB.getBoundingClientRect().bottom;ecy=g.ty-((a+b)/2/H-.5)*vh}
 if(gp);else if(it){script(ms);nextBite=ms+4500}else if(bt)eat(ms);else if(!still){k=1-.03*(1+Math.sin(t*.9));
  if(!nextBite)nextBite=ms+2600;if(ms>nextBite&&fr<.12&&tex){if(busy())nextBite=ms+1500;else chomp()}
  if(fr<.02)armed=true;else if(armed&&fr>.05&&fr<.5){armed=false;chomp(.8)}}
 const dt=Math.min(.1,(ms-pms)/1000),dy=scrollY-lastY;pms=ms;lastY=scrollY;
 mx+=(tx-mx)*.09;my+=(ty-my)*.09;shake*=.9;wave[2]+=.022;place();const s=()=>(Math.random()-.5)*shake*2.4;
 if(U){gl.useProgram(sp);gl.bindBuffer(gl.ARRAY_BUFFER,sb);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);const o=!tex?0:gp?1:eo>0?eo:(it?op:1)*(1-ss(.45,1,fr)),ff=gp||eo>0?0:fr;gl.uniform2f(U.R,sea.width,sea.height);gl.uniform2f(U.C,mx+s(),my+s());gl.uniform2f(U.M,...g.M);gl.uniform2f(U.E,...(g.E||[-1,-1]));gl.uniform3f(U.V,vw,vh,eo>0&&!gp?ecy:cy);gl.uniform3f(U.J,...g.J);gl.uniform3f(U.W,...wave);gl.uniform1f(U.T,t%1000);gl.uniform1f(U.D,depth);gl.uniform1f(U.K,k);gl.uniform1f(U.Z,z*zb*(1+(still?0:.012*Math.sin(t*.5)+.015))*(1+ff*ff*1.8));gl.uniform1f(U.O,o);gl.uniform1f(U.P,por);gl.uniform1f(U.G,still?-2:it?gx:(t%7)/7*4-.4);gl.uniform1f(U.L,lid);gl.uniform1f(U.I,it?eyes:1);gl.drawArrays(gl.TRIANGLES,0,3);if(!still&&!it&&!gp&&window.Life?.ok){const e=document.activeElement;Life.frame({t,dt,W,H,fr,depth,mx,my,dy,hide:eo>.25||!!e?.closest?.('#of')})}}
 cx.clearRect(0,0,W,H);const dim=1-.6*depth,nB=Math.ceil(B.length*(1-.45*depth));
 for(let i=0;i<nB;i++){const b=B[i];b.vx*=.95;b.v*=.95;b.x+=b.vx;b.y-=.15+b.z*1.3-b.v+Math.max(-90,Math.min(90,dy))*(.04+.35*b.z);if(b.y<-9||b.x<-20||b.x>W+20||b.y>H+30){b.y=H+9;b.x=Math.random()*W;b.vx=b.v=0}const r=.5+b.z*4,x=b.x+Math.sin(t+b.p)*8*b.z-mx*30*b.z;cx.globalAlpha=(.15+b.z*.3)*dim;cx.beginPath();cx.arc(x,b.y,r,0,7);if(r>2.2){cx.strokeStyle='#bfeaff';cx.lineWidth=.8;cx.stroke();cx.beginPath();cx.arc(x-r*.3,b.y-r*.3,r*.2,0,7)}cx.fillStyle='#cdefff';cx.fill()}
 if(depth>.4&&!still){cx.fillStyle='#4fe3ff';for(let i=0;i<(W<700?26:60);i++){const b=B[i%B.length],x=(b.p*997+i*173.3+t*(3+i%5))%W,y=((i*311.7-t*(5+i%7)*1.4-scrollY*(.04+.02*(i%4)))%H+H)%H,a=ss(.4,.75,depth)*Math.max(0,Math.sin(t*(.6+i%5*.2)+i*2.4));cx.globalAlpha=a*.16;cx.beginPath();cx.arc(x,y,5,0,7);cx.fill();cx.globalAlpha=a*.8;cx.beginPath();cx.arc(x,y,1.1,0,7);cx.fill()}}
 trail=trail.filter(p=>(p.l-=.03)>0);cx.fillStyle='#00C8FF';for(const p of trail){p.y-=.5;cx.globalAlpha=p.l*.7;cx.beginPath();cx.arc(p.x,p.y,p.l*2.4,0,7);cx.fill()}cx.globalAlpha=1};
$('home').addEventListener('pointerdown',e=>{if(!e.target.closest('a,button'))chomp(1)});
aB.addEventListener('click',e=>{if(still||!tex||!U||bt||eo<.5)return;e.preventDefault();chomp(1);setTimeout(()=>$('order').scrollIntoView({behavior:'smooth'}),900)});
abyss.addEventListener('pointerdown',e=>{if(!e.target.closest('a,button'))chomp(1)});
window.Ocean={still,chomp,gulp,get W(){return W},get H(){return H},
 scroll(d,f){depth=d;fr=f;if(still){place();paint(0)}},
 pointer(x,y){tx=x/W-.5;ty=.5-y/H;if(!still&&trail.length<46)trail.push({x:x+Math.random()*8-4,y:y+Math.random()*8-4,l:1})},
 ripple(x,y){wave=[x/W,1-y/H,.25]},surface(){for(const b of B)b.v=-14-Math.random()*16},
 pick(){which=which==='a'?'b':'a';g=G[which];try{sessionStorage.sharkPick=which}catch(e){}tex=false;fit();load();return which},get which(){return which}};
const start=()=>{let seen;try{seen=sessionStorage.shark3}catch(e){}if(still||seen||location.hash||scrollY>9)return;const v=window.CFG.video||{};
 if(!U&&!v.mp4&&!v.webm)return;body.classList.add('intro','pre');$('skip').onclick=end;for(const e of['wheel','touchmove','keydown'])addEventListener(e,ev=>{if(intro()&&!['Tab','Shift'].includes(ev.key))end()},{passive:true});
 if(v.mp4||v.webm){const el=document.createElement('video');el.id='vid';el.muted=el.playsInline=true;el.preload='auto';el.poster='';for(const[u,t]of[[v.webm,'video/webm'],[v.mp4,'video/mp4']])if(u){const s=document.createElement('source');s.src=u;s.type=t;el.append(s)}
  const drop=()=>{if(el.isConnected&&el.currentTime<.05)el.remove()};el.onended=end;el.lastElementChild.onerror=drop;el.ontimeupdate=()=>{if(el.duration&&el.currentTime>el.duration-1)body.classList.remove('pre')};body.append(el);el.play().catch(drop);setTimeout(drop,3500)}
 setTimeout(()=>{if(!tex&&!$('vid'))end()},4500);setTimeout(end,14000)};
start();size();load();document.fonts?.load('80px Michroma').then(fit);document.fonts?.ready.then(fit);addEventListener('resize',size);document.addEventListener('shark:lang',()=>fit());
if(!still){const loop=ms=>{requestAnimationFrame(loop);if(document.hidden||document.querySelector('dialog[open]'))return;const d=ms-last;if(d<15)return;last=ms;
 if(!intro()&&d<200){slow=slow*.95+d*.05;if(slow>30&&q>.5){q-=.15;slow=16;res()}}paint(ms)};requestAnimationFrame(loop)}
})();
