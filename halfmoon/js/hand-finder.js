/* Finds the hand on a photo: 21 points, five of them fingertips. js/nail-finder.js uses them to know which way
   each finger points and where to look for its nail. Runs in the browser with MediaPipe Hands (Apache 2.0),
   kept in js/vendor/hands/ and loaded only when a visitor opens the photo try-on. */
window.HandFinder=(function(){
  const LIB='js/vendor/hands/',clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
  let engine // the hand finder loads once, on the first photo

  function finder(){
    return engine||(engine=(async()=>{
      if(location.protocol==='file:')throw Error('needs hosting')
      if(!window.Hands)await new Promise((ok,no)=>{const s=document.createElement('script');s.src=LIB+'hands.js';s.onload=ok;s.onerror=no;document.head.append(s)})
      const h=new window.Hands({locateFile:f=>new URL(LIB+(window.HAND_FILES?.[f]||f),document.baseURI).href})
      h.setOptions({staticImageMode:true,maxNumHands:1,modelComplexity:1,minDetectionConfidence:.35})
      let got;h.onResults(r=>got=r);await h.initialize()
      const look=async image=>{got=null;await h.send({image});const l=got?.multiHandLandmarks?.[0];return l?{points:l.map(p=>[p.x*image.width,p.y*image.height,p.z*image.width]),score:got.multiHandedness?.[0]?.score||0,label:got.multiHandedness?.[0]?.label}:null}
      // the finder likes a big upright hand with some air around it: search in four turns, then look again closely
      return async (image,quality)=>{
        const W=image.width,H=image.height
        const see=async(cx,cy,size,a)=>{
          const k=Math.min(1.5,900/size),c=document.createElement('canvas');c.width=c.height=Math.round(size*k)
          const x=c.getContext('2d'),m=c.width/2;x.fillStyle='#8a8a8a';x.fillRect(0,0,c.width,c.height);x.translate(m,m);x.rotate(a);x.scale(k,k);x.drawImage(image,-cx,-cy)
          const f=await look(c);if(!f)return null
          f.points=f.points.map(([X,Y,Z])=>{const u=(X-m)/k,v=(Y-m)/k;return [u*Math.cos(a)+v*Math.sin(a)+cx,-u*Math.sin(a)+v*Math.cos(a)+cy,Z/k]})
          return f
        }
        let best=null
        // a guess is judged by the photo itself: skin along the bones, something else between and around the fingers
        const keep=f=>{if(f&&(f.fit=quality(f.points)*(.5+f.score/2))>(best?.fit||0))best=f}
        for(const turn of[0,90,-90,180])keep(await see(W/2,H/2,Math.max(W,H)*1.25,turn*Math.PI/180))
        if(!best)return null
        const L=best.points,xs=L.map(p=>p[0]),ys=L.map(p=>p[1]),up=Math.atan2(L[9][0]-L[0][0],L[0][1]-L[9][1]),span=Math.max(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys))
        const cx=(Math.max(...xs)+Math.min(...xs))/2,cy=(Math.max(...ys)+Math.min(...ys))/2
        for(const zoom of[1.75,2.2])keep(await see(cx,cy,span*zoom,-up))
        return best
      }
    })().catch(e=>{engine=null;throw e}))
  }

  function reader(canvas){
    const w=canvas.width,h=canvas.height,d=canvas.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data
    const at=(x,y,r=2)=>{let c=[0,0,0],n=0;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const a=Math.round(x+i),b=Math.round(y+j);if(a>=0&&b>=0&&a<w&&b<h){const k=(b*w+a)*4;c[0]+=d[k];c[1]+=d[k+1];c[2]+=d[k+2];n++}}return n?c.map(v=>v/n):null}
    const lum=c=>(c[0]*.3+c[1]*.59+c[2]*.11)/255
    return {at,lum,d,w,h}
  }
  // skin or background: each pixel is compared with samples of both, taken from this very photo
  function skinTest(L,read){
    const bones=[[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[0,17],[17,18],[18,19],[19,20]]
    const palm=Math.hypot(L[5][0]-L[17][0],L[5][1]-L[17][1])||1,f=c=>{const l=Math.log(c[0]+c[1]+c[2]+24),s=c[0]+c[1]+c[2]+24;return [c[0]/s*3.2,c[1]/s*3.2,c[2]/s*3.2,l*.42]}
    const skin=[],back=[],put=(list,x,y)=>{const c=read.at(x,y,2);if(c)list.push(f(c))}
    for(const [a,b] of bones)for(let t=.1;t<1;t+=.2)for(const s of[-.07,0,.07]){const A=L[a],B=L[b],q=Math.hypot(B[0]-A[0],B[1]-A[1])||1;put(skin,A[0]+(B[0]-A[0])*t-(B[1]-A[1])/q*s*palm,A[1]+(B[1]-A[1])*t+(B[0]-A[0])/q*s*palm)}
    // a nail can reach past the point the finder calls the tip
    const gap=(x,y)=>Math.min(...bones.map(([a,b])=>{const A=L[a],r=b%4||!b?1:2.3,vx=(L[b][0]-A[0])*r,vy=(L[b][1]-A[1])*r,t=clamp(((x-A[0])*vx+(y-A[1])*vy)/(vx*vx+vy*vy||1),0,1);return Math.hypot(x-A[0]-vx*t,y-A[1]-vy*t)}))
    const tips=[4,8,12,16,20].map(i=>L[i]);for(const p of tips)for(let r=.34;r<1.2;r+=.17)for(let a=0;a<6.28;a+=.42){const x=p[0]+Math.cos(a)*r*palm,y=p[1]+Math.sin(a)*r*palm;if(gap(x,y)>palm*.27)put(back,x,y)}
    const mid=[0,1,2,3].map(k=>skin.map(v=>v[k]).sort((a,b)=>a-b)[skin.length>>1]??0),off=v=>v.reduce((s,x,k)=>s+Math.abs(x-mid[k]),0),mean=l=>l.length?l.reduce((s,v)=>s+Math.min(off(v),.6),0)/l.length:0
    const quality=mean(back)/(mean(skin)+.03)
    // a few samples always miss the hand; the odd ones out are dropped
    skin.sort((a,b)=>off(a)-off(b));skin.length=Math.ceil(skin.length*.86)
    const near=(list,v)=>{let m=9;for(const q of list){const d=Math.abs(q[0]-v[0])+Math.abs(q[1]-v[1])+Math.abs(q[2]-v[2])+Math.abs(q[3]-v[3]);if(d<m)m=d}return m}
    return {quality,is:(x,y)=>{const c=read.at(x,y,1);if(!c)return false;const v=f(c),b=near(back,v);return b>.13||near(skin,v)<b}} // a bare nail is neither: it counts as hand unless it looks like the table
  }
  // photo: canvas. Gives back {points,score,fit} or null when there is no hand or the finder cannot run here
  async function find(photo){const read=reader(photo),run=await finder();const f=await run(photo,p=>skinTest(p,read).quality);if(!f)return null
    // back of the hand or palm: nails can be seen only from the back (a fist shows them too, and the palm side with it)
    const [a,b,c]=[0,5,17].map(i=>f.points[i]);f.back=((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])<0)===(f.label==='Right');return f}
  return {find,load:()=>finder().then(()=>true,()=>false)}
})()
