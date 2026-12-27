/* Halfmoon photo try-on: finds the nails on the visitor's own photo and puts the chosen look on them.
   Everything happens in the browser; the photo is never uploaded. Needs js/nail-finder.js and js/nail-model.js. */
window.PhotoTryOn=(function(){
  const T=window.THREE,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),HW=.045,GROW=1.04

  /* ---------- reading the photo ---------- */
  function reader(canvas){
    const w=canvas.width,h=canvas.height,d=canvas.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data
    const at=(x,y,r=2)=>{let c=[0,0,0],n=0;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const a=Math.round(x+i),b=Math.round(y+j);if(a>=0&&b>=0&&a<w&&b<h){const k=(b*w+a)*4;c[0]+=d[k];c[1]+=d[k+1];c[2]+=d[k+2];n++}}return n?c.map(v=>v/n):null}
    const lum=c=>(c[0]*.3+c[1]*.59+c[2]*.11)/255
    return {at,lum,d,w,h}
  }
  // where the light comes from, how bright it is and what colour it has
  function light(nails,read){
    const q=[];for(let i=0;i<read.d.length;i+=4*97){const c=[read.d[i],read.d[i+1],read.d[i+2]];q.push([read.lum(c),c])}
    q.sort((a,b)=>b[0]-a[0]);const top=q.slice(Math.floor(q.length*.01),Math.max(4,Math.floor(q.length*.08)))
    const white=[0,1,2].map(k=>top.reduce((s,t)=>s+t[1][k],0)/top.length),m=Math.max(...white)||255,power=clamp(top[Math.floor(top.length/2)][0]/.88,.5,1.08)
    let dir=[0,0];const loc=nails.map(a=>{const s=[-.95,0,.95].map(k=>read.at(a.x-a.dx[0]*(a.tall/2+a.hw*1.3)+a.n[0]*a.hw*k,a.y-a.dx[1]*(a.tall/2+a.hw*1.3)+a.n[1]*a.hw*k,3)).map(c=>c?read.lum(c):null)
      if(s[0]!=null&&s[2]!=null){const g=(s[2]-s[0])/((s[0]+s[2])/2+.05);dir[0]+=a.n[0]*g;dir[1]+=a.n[1]*g}
      return s[1]??.6})
    const med=[...loc].sort((a,b)=>a-b)[nails.length>>1]||.6
    return {dir:[clamp(dir[0]/2,-1,1),clamp(dir[1]/2-.45,-1,1)],gain:loc.map(l=>power*clamp(.55+.45*l/med,.6,1.18)),tint:white.map(c=>1-(1-c/m)*.55)}
  }


  function create({stage,photo,glass,over}){
    // photo: 2D canvas with the picture; over: 2D canvas for shadows and the selection; glass: WebGL canvas with nails
    const renderer=Hand3D.makeRenderer(glass),scene=new T.Scene(),cam=new T.OrthographicCamera(0,1,0,-1,-2000,2000);cam.position.z=0
    const key=new T.DirectionalLight('#ffffff',2.1);scene.add(key)
    let W=0,H=0,nails=[],pick=-1,look=null,L=null,bare=false,onpick=()=>{}
    const mesh=Array.from({length:10},()=>{const m=new T.Mesh(Hand3D.nailGeometry(),Hand3D.polishMaterial());m.geometry.setDrawRange(0,26*46*12);m.frustumCulled=false;m.rotation.order='ZYX';scene.add(m);return m})
    function setPhoto(img){
      const k=Math.min(4,1600/Math.max(img.width,img.height));W=Math.round(img.width*k);H=Math.round(img.height*k)
      for(const c of[photo,over]){c.width=W;c.height=H}
      const px=photo.getContext('2d',{willReadFrequently:true});px.imageSmoothingQuality='high';px.drawImage(img,0,0,W,H);stage.style.setProperty('--ratio',W/H)
      renderer.setPixelRatio(1);renderer.setSize(W,H,false);Object.assign(cam,{left:0,right:W,top:0,bottom:-H});cam.updateProjectionMatrix();nails=[];pick=-1;L=null;draw()
    }
    // a place for a nail: middle of the visitor's own nail, direction, half width, length
    const nailAt=n=>({roll:0,...n,dx:[Math.sin(n.angle),-Math.cos(n.angle)],n:[Math.cos(n.angle),Math.sin(n.angle)]})
    async function find(){
      const read=reader(photo);let ok=false
      try{const hand=await (window.HandFinder?Promise.race([HandFinder.find(photo),new Promise(r=>setTimeout(r,25000))]).catch(()=>null):null),f=await NailFinder.find(photo,hand);if(f.length){nails=f.map(nailAt);ok=true}}catch(e){console.warn(e)}
      if(!ok)nails=[]
      L=light(nails,read);scene.environment?.dispose();scene.environment=Hand3D.studio(renderer,-L.dir[0]*.7);scene.environmentIntensity=.6
      key.position.set(L.dir[0]*3,-L.dir[1]*3,2.6);if(look)setLook(look);onpick(pick);return ok
    }
    // bend the model nail to the outline read from the photo; past the visitor's own nail it goes on in its own shape
    const at=(a,t)=>{t=clamp(t,0,1)*(a.length-1);const i=Math.min(a.length-2,Math.floor(t));return a[i]+(a[i+1]-a[i])*(t-i)}
    function hug(geo,e,half){
      const p=geo.attributes.position.array,hw=geo.userData.hw
      for(let i=0;i<p.length;i+=3){
        const t=(p[i+1]+half)/(2*half),s=clamp(p[i]/hw,-1,1),round=1-Math.sqrt(Math.max(0,1-s*s*.985)),own=(e.base[0]+e.base[1]*s+e.base[2]*round)*HW,model=hw*.95*round
        p[i]*=at(s<0?e.L:e.R,t);const f=clamp(1-t/.62,0,1);p[i+1]+=(clamp(own-model,-HW*.7,HW*.7))*f*f*(3-2*f)
      }
      geo.attributes.position.needsUpdate=true;geo.computeVertexNormals()
    }
    // each nail is built over the visitor's own: same width, same cuticle, never shorter than what has grown
    function setLook(l){
      look=l;const form=Hand3D.SHAPES[l.shape]
      mesh.forEach((m,i)=>{
        const a=nails[i],half=(a?a.tall/a.hw/2:1.4)*HW,bed=half*2-HW*.12,y0=-half-HW*.04,ratio=a?a.tall/a.hw:2.8,
          // the free tip keeps the proportion it has on the 3D hand: a short nail gets a shorter tip, a long one already has it
          free=(.42+l.length/100*2.7)*clamp(ratio/2.9,.5,1.05)-Math.max(0,ratio-3),extra=clamp((free-.42)/2.7,-.09,1)
        const line=Array.from({length:9},(_,k)=>{const y=y0+bed*k/8;return [y,-y*y*.9]})
        Hand3D.shapeNail(m.geometry,{cx:0,hw:HW*GROW,line},form,extra)
        if(a?.edge)hug(m.geometry,a.edge,half)
        const g=m.geometry.userData,u=m.material.userData.u;u.bed.value=(half*2-HW*.1)/g.hw;u.cA.value.set(l.colour);u.cB.value.set(l.colour);u.fA.value=u.fB.value=Hand3D.FIN[l.finish];u.front.value=2
        u.smile.value=Math.max(Math.min((g.yb-g.y0)/g.hw-.18,2.35),(g.top-g.y0)/g.hw*.62)});draw()
    }
    function outline(i,grow=1){ // the nail as a flat path on the photo
      const p=mesh[i].geometry.attributes.position.array,N=27,R=46,a=nails[i],k=a.hw/HW,c=Math.cos(a.angle),s=Math.sin(a.angle),cr=Math.cos(a.roll),pts=[]
      const add=j=>{const x=p[j*3]*k*grow*cr,y=-p[j*3+1]*k*grow;pts.push([a.x+x*c-y*s,a.y+x*s+y*c])}
      for(let u=0;u<N;u+=2)add(u);for(let v=1;v<=R;v+=3)add(v*N+N-1);for(let u=N-1;u>=0;u-=2)add(R*N+u);for(let v=R-1;v>0;v-=3)add(v*N)
      const q=new Path2D();pts.forEach((t,j)=>j?q.lineTo(...t):q.moveTo(...t));q.closePath();return q
    }
    /* ---------- joining the polish with the photo ----------
       The rendered nail is not laid on top like a sticker: it takes the light and shade that lie on the visitor's own nail,
       the glints of the room, the softness and the grain of the camera. */
    const soft=(a,w,h,r)=>{ // three quick box blurs, close to a round one
      r=Math.round(r);if(r<1)return a;const b=new Float32Array(a.length),n=2*r+1
      for(let q=0;q<2;q++){
        for(let y=0;y<h;y++){let s=0;const o=y*w;for(let i=-r;i<=r;i++)s+=a[o+clamp(i,0,w-1)];for(let x=0;x<w;x++){b[o+x]=s/n;s+=a[o+Math.min(w-1,x+r+1)]-a[o+Math.max(0,x-r)]}}
        for(let x=0;x<w;x++){let s=0;for(let i=-r;i<=r;i++)s+=b[clamp(i,0,h-1)*w+x];for(let y=0;y<h;y++){a[y*w+x]=s/n;s+=b[Math.min(h-1,y+r+1)*w+x]-b[Math.max(0,y-r)*w+x]}}
      }
      return a}
    const shot=document.createElement('canvas')
    function join(a,i,x){
      const u=mesh[i].geometry.userData,k=a.hw/HW,reach=Math.max(a.tall/2+a.hw*.4,u.top*k)+a.hw*.5,x0=Math.floor(clamp(a.x-reach,0,W-2)),y0=Math.floor(clamp(a.y-reach,0,H-2)),w=Math.ceil(clamp(a.x+reach,2,W))-x0,h=Math.ceil(clamp(a.y+reach,2,H))-y0
      if(w<4||h<4)return
      // each nail on its own, so that neighbours do not mix
      mesh.forEach((m,j)=>{m.visible=j===i});renderer.setScissor(x0,H-y0-h,w,h);renderer.setScissorTest(true);renderer.render(scene,cam)
      shot.width=w;shot.height=h;const c=shot.getContext('2d',{willReadFrequently:true});c.drawImage(glass,x0,y0,w,h,0,0,w,h)
      const G=c.getImageData(0,0,w,h),g=G.data,P=photo.getContext('2d').getImageData(x0,y0,w,h).data,n=w*h,lum=new Float32Array(n),A=new Float32Array(n)
      for(let q=0;q<n;q++){lum[q]=(P[q*4]*.3+P[q*4+1]*.59+P[q*4+2]*.11)/255;A[q]=g[q*4+3]/255}
      const ca=Math.cos(a.angle),sa=Math.sin(a.angle),own=new Float32Array(n) // 1 over the visitor's nail, 0 on the free tip
      for(let q=0;q<n;q++){const X=q%w+x0-a.x,Y=(q/w|0)+y0-a.y;own[q]=A[q]*clamp((.90-(X*sa-Y*ca)/a.tall-.5)/.16,0,1)}
      // brightness of the bare nail alone: skin and table next to it must not leak in
      const calm=r=>{const m=soft(own.slice(),w,h,r),v=lum.slice();for(let q=0;q<n;q++)v[q]*=own[q];soft(v,w,h,r);for(let q=0;q<n;q++)v[q]=m[q]>.02?v[q]/m[q]:0;return v},wide=calm(a.hw*.30),fine=calm(Math.max(1,a.hw*.05))
      const grain=a.grain??=(()=>{let s=0,m=0;for(let q=1;q<n-1;q+=3)if(A[q]>.5){s+=Math.min(.05,Math.abs(lum[q]*2-lum[q-1]-lum[q+1]));m++}return m?s/m*.5:0})()
      const inner=[];for(let q=0;q<n;q+=5)if(own[q]>.95)inner.push(wide[q]);inner.sort((p,q)=>p-q);const mid=inner[inner.length>>1]||.6
      // edges as soft as the photo itself
      const blur=clamp(a.hw*.028,.8,2.2),R=[0,1,2].map(t=>{const v=new Float32Array(n);for(let q=0;q<n;q++)v[q]=g[q*4+t]/255*A[q];return blur>=.8?soft(v,w,h,blur):v});const F=soft(A,w,h,Math.max(1,blur))
      const shiny={gloss:.8,chrome:.3,cateye:.7,french:.8,halfmoon:.8,matte:.12,bare:.8}[look.finish]
      let seed=i*977+1
      for(let q=0;q<n;q++){
        const f=F[q];if(f<.004){g[q*4+3]=0;continue}
        const o=own[q]/Math.max(.05,A[q])
        const shade=1+(clamp((wide[q]||mid)/mid,.45,1.4)-1)*.75*o,glint=clamp(fine[q]-wide[q]-.045,0,.5)*2.1*shiny*o
        seed=seed*16807%2147483647;const z=(seed/2147483647-.5)*grain*2.4
        for(let t=0;t<3;t++){const v=R[t][q]/f*shade+z;g[q*4+t]=255*clamp(1-(1-v)*(1-glint),0,1)}
        g[q*4+3]=255*clamp(f,0,1)
      }
      c.putImageData(G,0,0);x.drawImage(shot,x0,y0)
    }
    function draw(){
      const x=over.getContext('2d');x.clearRect(0,0,W,H);glass.style.visibility='hidden'
      if(!nails.length||!look||bare){sel.width=sel.width;return}
      nails.forEach((a,i)=>{
        const m=mesh[i],k=a.hw/HW;m.position.set(a.x,-a.y,0);m.scale.setScalar(k);m.rotation.set(0,a.roll,-a.angle)
        const g=L?L.gain[i]??1:1,t=L?L.tint:[1,1,1];m.material.userData.u.gain.value.setRGB(g*t[0],g*t[1],g*t[2])
      })
      nails.forEach((a,i)=>{
        if(a.gone)return
        // a faint soft shadow and the thin dark line of the cuticle
        const s=outline(i,1),cast=(alpha,blur,dx,dy)=>{x.save();x.shadowColor=`rgba(46,14,10,${alpha})`;x.shadowBlur=blur;x.shadowOffsetX=W*2+dx;x.shadowOffsetY=dy;x.translate(-W*2,0);x.fill(s);x.restore()}
        cast(.16,a.hw*.32,-(L?.dir[0]||0)*a.hw*.10,a.hw*.06);cast(.12,Math.max(1,a.hw*.09),0,0)
        join(a,i,x)
      })
      renderer.setScissorTest(false)
      if(pick>=0){const y=sel.getContext('2d');sel.width=W;sel.height=H;y.lineWidth=Math.max(2,W/350);y.setLineDash([W/90,W/130]);y.strokeStyle='#fff';y.shadowColor='#000';y.shadowBlur=4;y.stroke(outline(pick,1.12))}else sel.width=sel.width
    }
    const sel=document.createElement('canvas');sel.className='sel';stage.append(sel)
    /* tap a nail to choose it, drag to move it */
    let grab=null
    const spot=e=>{const r=photo.getBoundingClientRect();return [(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]}
    stage.addEventListener('pointerdown',e=>{
      if(!L)return;const [x,y]=spot(e);let b=0,d=1e9;nails.forEach((a,i)=>{const t=Math.hypot(a.x-x,a.y-y);if(t<d){d=t;b=i}})
      if(nails.length&&d<Math.max(nails[b].tall*.75,W*.03)){pick=b;grab={x:x-nails[b].x,y:y-nails[b].y};stage.setPointerCapture(e.pointerId);e.preventDefault();draw()}
      else if(pick>=0){pick=-1;draw()}
      else if(nails.length<mesh.length){ // a tap on a bare nail that was missed adds one there
        const by=k=>nails.map(n=>n[k]).sort((a,b)=>a-b)[nails.length>>1],s=Math.min(W,H),guess=nails.length?{x,y,angle:nails[b].angle,tall:by('tall'),hw:by('hw')}:{x,y,angle:0,tall:s*.09,hw:s*.034}
        let f=null;for(const g of[guess,{...guess,tall:guess.tall*1.5},{...guess,tall:guess.tall*.7}]){f=NailFinder.measure(photo,g);if(f&&Math.hypot(f.x-x,f.y-y)<guess.tall&&!nails.some(n=>Math.hypot(n.x-f.x,n.y-f.y)<n.tall*.5))break;f=null}
        nails.push(nailAt(f||guess));pick=nails.length-1;L=light(nails,reader(photo));setLook(look)
      }
      onpick(pick)})
    stage.addEventListener('pointermove',e=>{if(grab){const [x,y]=spot(e);nails[pick].x=clamp(x-grab.x,0,W);nails[pick].y=clamp(y-grab.y,0,H);draw()}})
    for(const n of['pointerup','pointercancel'])stage.addEventListener(n,()=>{grab=null})
    return {setPhoto,find,setLook,
      adjust(k,f){(pick>=0?[nails[pick]]:nails).forEach(a=>{if(k==='size')a.hw=clamp(a.hw*f,4,W*.2);if(k==='turn')a.angle+=f;if(k==='hide')a.gone=pick>=0?!a.gone:false});draw()},
      nudge(x,y){if(pick>=0){nails[pick].x+=x;nails[pick].y+=y;draw()}},
      before(on){bare=on;draw()},select(i){pick=i;draw();onpick(i)},set onpick(f){onpick=f},get ready(){return nails.length>0},
      picture(){const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),p=pick;pick=-1;draw();x.drawImage(photo,0,0);x.drawImage(over,0,0);pick=p;draw();return c},
      debug:{outline,get nails(){return nails},get light(){return L}}}
  }
  return {create}
})()
