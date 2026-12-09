/* Звук: усе синтезується в браузері, без файлів. Вмикається з першим натисканням, кнопка в шапці вимикає й запам'ятовує вибір. */
window.Sound=(()=>{
let A=null,M,wet,dry,N,on=false,tm=[],lastHover=0;
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],hz=m=>440*2**((m-69)/12),now=()=>A.currentTime;
const save=v=>{try{localStorage.sharkSound=v?1:0}catch(e){}},muted=()=>{try{return localStorage.sharkSound==='0'}catch(e){return false}};
const build=()=>{A=new(window.AudioContext||window.webkitAudioContext)();M=A.createGain();M.gain.value=0;const c=A.createDynamicsCompressor();c.threshold.value=-16;c.ratio.value=5;M.connect(c).connect(A.destination);
 N=A.createBuffer(1,A.sampleRate*4,A.sampleRate);const d=N.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 // «великий підводний зал»
 const ir=A.createBuffer(2,A.sampleRate*3.2,A.sampleRate);for(let ch=0;ch<2;ch++){const x=ir.getChannelData(ch);let l=0;for(let i=0;i<x.length;i++){const t=i/x.length;l+=(Math.random()*2-1-l)*(.5-.42*t);x[i]=l*Math.pow(1-t,2.6)}}
 const rv=A.createConvolver();rv.buffer=ir;wet=A.createGain();wet.connect(rv);const rg=A.createGain();rg.gain.value=.55;rv.connect(rg).connect(M);dry=A.createGain();dry.connect(M);
 // тиха вода
 const n=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain(),o=A.createOscillator(),og=A.createGain();n.buffer=N;n.loop=true;f.type='lowpass';f.frequency.value=260;g.gain.value=.045;o.frequency.value=.07;og.gain.value=110;o.connect(og).connect(f.frequency);n.connect(f).connect(g).connect(M);n.start();o.start()};
const out=(g,w=.4)=>{g.connect(dry);if(w){const s=A.createGain();s.gain.value=w;g.connect(s).connect(wet)}};
const tone=(f0,f1,len,v,{type='sine',at=0,w=.4,a=.006}={})=>{const o=A.createOscillator(),g=A.createGain(),t=now()+at;o.type=type;o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+len);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g);out(g,w);o.start(t);o.stop(t+len+.05)};
const hiss=(type,f0,f1,q,len,v,{at=0,w=.25,a=.002}={})=>{const n=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain(),t=now()+at;n.buffer=N;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+len);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+len);n.connect(f).connect(g);out(g,w);n.start(t,Math.random()*3,len+.1)};
const bubbles=(n,at=0,v=.05)=>{for(let i=0;i<n;i++){const f=rnd(320,900);tone(f,f*rnd(1.7,2.4),rnd(.05,.11),v*rnd(.5,1),{at:at+i*rnd(.035,.08),w:.5})}};
/* фон: повільні теплі акорди й рідкі краплі-ноти */
const CH=[[45,52,59,60,64],[41,48,57,60,64],[48,55,59,62,64],[43,50,57,59,66]],PENT=[69,72,74,76,79,81,84];let ci=0;
const pad=()=>{if(!on)return;const t=now();for(const[i,m]of CH[ci++%CH.length].entries())for(const dt of[-5,5]){const o=A.createOscillator(),f=A.createBiquadFilter(),g=A.createGain();o.type=i?'triangle':'sine';o.frequency.value=hz(m);o.detune.value=dt;f.type='lowpass';f.frequency.setValueAtTime(260,t);f.frequency.linearRampToValueAtTime(820,t+5);f.frequency.linearRampToValueAtTime(240,t+12);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(i?.017:.034,t+4.5);g.gain.linearRampToValueAtTime(.0001,t+12.5);o.connect(f).connect(g);out(g,.7);o.start(t);o.stop(t+13)}tm[0]=setTimeout(pad,9000)};
const drops=()=>{if(!on)return;const m=pick(PENT);tone(hz(m),hz(m),2.4,.028,{w:1.1,a:.01});tone(hz(m)*2,hz(m)*2,1.1,.008,{w:1.2});if(Math.random()<.35){const k=pick(PENT);tone(hz(k),hz(k),2,.018,{at:.32,w:1.1})}if(Math.random()<.25)bubbles(4,.8,.018);tm[1]=setTimeout(drops,rnd(2600,6500))};
const whale=()=>{if(!on)return;const f=rnd(120,190),t=now(),o=A.createOscillator(),g=A.createGain();o.frequency.setValueAtTime(f,t);o.frequency.linearRampToValueAtTime(f*1.9,t+1.4);o.frequency.linearRampToValueAtTime(f*1.1,t+3.4);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.022,t+1);g.gain.linearRampToValueAtTime(.0001,t+3.5);o.connect(g);out(g,1.4);o.start(t);o.stop(t+3.6);tm[2]=setTimeout(whale,rnd(24000,46000))};
const set=async v=>{if(v&&!A)build();if(!A)return on;if(v)await A.resume();on=v;M.gain.cancelScheduledValues(now());M.gain.setTargetAtTime(v?.85:0,now(),.12);tm.forEach(clearTimeout);if(v){pad();tm[1]=setTimeout(drops,2500);tm[2]=setTimeout(whale,14000)}document.getElementById('snd')?.setAttribute('aria-pressed',v);return v};
const play=f=>(...a)=>{if(on&&A?.state==='running')try{f(...a)}catch(e){}};
document.addEventListener('visibilitychange',()=>{if(!A)return;document.hidden?A.suspend():on&&A.resume()});
return{get on(){return on},muted,start:()=>on||muted()?Promise.resolve(on):set(true),async toggle(){const v=await set(!on);save(v);return v},
 // великий укус: щелепи клацнули, хрускіт, удар, вода
 bite:play((v=1)=>{v*=.65;hiss('lowpass',260,1500,.6,.22,.16*v,{w:.2,a:.15});const t=.16;hiss('bandpass',2600,1500,1.1,.05,.75*v,{at:t});hiss('highpass',4200,3000,.7,.03,.28*v,{at:t});tone(170,36,.42,.8*v,{at:t,w:.25,a:.003});tone(82,46,.2,.28*v,{type:'square',at:t,w:.1});for(let i=0;i<7;i++)hiss('bandpass',rnd(700,2600),rnd(500,1400),rnd(3,7),rnd(.02,.05),rnd(.2,.5)*v,{at:t+.03+i*rnd(.018,.034)});hiss('lowpass',1100,140,.5,.9,.22*v,{at:t+.04,w:.6});bubbles(11,t+.22,.06*v)}),
 // малий кусь: перехід на сайт, відкриття проєкту
 snap:play(()=>{hiss('bandpass',3000,1900,1.3,.035,.42,{});tone(240,70,.16,.36,{w:.2,a:.002});for(let i=0;i<4;i++)hiss('bandpass',rnd(1100,3000),rnd(800,1700),rnd(4,8),.03,rnd(.12,.28),{at:.035+i*.027});bubbles(5,.14,.05);tone(hz(76),hz(76),1.1,.03,{at:.16,w:1})}),
 // крапля: звичайні кнопки
 tick:play(()=>{const m=pick(PENT);tone(hz(m)*.75,hz(m)*1.25,.09,.09,{w:.7});tone(hz(m)*2,hz(m)*2,.5,.018,{at:.04,w:.9})}),
 hover:play(()=>{const t=performance.now();if(t-lastHover<90)return;lastHover=t;tone(hz(pick(PENT)+12),hz(81),.12,.010,{w:.8})}),
 next:play(()=>{[69,76].forEach((m,i)=>tone(hz(m),hz(m),.6,.06,{at:i*.09,w:.8}))}),
 close:play(()=>{tone(620,210,.2,.08,{w:.5});bubbles(3,.1,.035)}),
 win:play(()=>{[69,72,76,81,84].forEach((m,i)=>tone(hz(m),hz(m),1.6,.07,{at:i*.11,w:1}));bubbles(10,.5,.04)}),
 ping:play(()=>{tone(hz(81),hz(80.6),1.5,.024,{w:1.3})})};
})();
