/* Finds nails on a photo. A small neural network (js/nail-model.js) runs right here in the browser:
   it marks every pixel that belongs to a nail and says which way the nail points.
   Trained on nails-segmentation-dataset by vpapenko (CC0) and on renders of this template's own hand. */
window.NailFinder=(function(){
  const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
  let W=null // weights in the order the layers ask for them
  function weights(){
    if(W)return W
    const {shapes,scales,data}=window.NAIL_MODEL,b=Uint8Array.from(atob(data),c=>c.charCodeAt(0)),v=new Int16Array(b.buffer);let o=0
    return W=shapes.map((n,i)=>{const f=new Float32Array(n);for(let k=0;k<n;k++)f[k]=v[o+k]*scales[i];o+=n;return f})
  }

  /* ---------- the layers. A map is {c,w,h,d}: channels one after another ---------- */
  const map=(c,w,h)=>({c,w,h,d:new Float32Array(c*w*h)})
  function conv(x,w,b,out,k,stride,relu){ // ordinary convolution
    const nw=Math.ceil(x.w/stride),nh=Math.ceil(x.h/stride),y=map(out,nw,nh),p=k>>1,A=x.w*x.h,B=nw*nh
    for(let o=0;o<out;o++){
      const Y=y.d.subarray(o*B,o*B+B);Y.fill(b[o])
      for(let c=0;c<x.c;c++)for(let j=0;j<k;j++)for(let i=0;i<k;i++){
        const q=w[((o*x.c+c)*k+j)*k+i];if(!q)continue
        const x0=Math.max(0,Math.ceil((p-i)/stride)),x1=Math.min(nw,Math.floor((x.w-1+p-i)/stride)+1)
        for(let v=0;v<nh;v++){const sy=v*stride+j-p;if(sy<0||sy>=x.h)continue;let s=c*A+sy*x.w+x0*stride+i-p,t=v*nw+x0;const e=v*nw+x1;const X=x.d;for(;t<e;t++,s+=stride)Y[t]+=q*X[s]}
      }
      if(relu)for(let i=0;i<B;i++)if(Y[i]<0)Y[i]=0
    }
    return y
  }
  function depth(x,w,b,stride,dil){ // every channel has its own 3×3
    const nw=Math.ceil(x.w/stride),nh=Math.ceil(x.h/stride),y=map(x.c,nw,nh),A=x.w*x.h,B=nw*nh,X=x.d
    for(let c=0;c<x.c;c++){
      const Y=y.d.subarray(c*B,c*B+B);Y.fill(b[c])
      for(let j=0;j<3;j++)for(let i=0;i<3;i++){
        const q=w[(c*3+j)*3+i],dx=(i-1)*dil,dy=(j-1)*dil,x0=Math.max(0,Math.ceil(-dx/stride)),x1=Math.min(nw,Math.floor((x.w-1-dx)/stride)+1)
        for(let v=0;v<nh;v++){const sy=v*stride+dy;if(sy<0||sy>=x.h)continue;let s=c*A+sy*x.w+x0*stride+dx,t=v*nw+x0;const e=v*nw+x1;for(;t<e;t++,s+=stride)Y[t]+=q*X[s]}
      }
      for(let i=0;i<B;i++)if(Y[i]<0)Y[i]=0
    }
    return y
  }
  function up(x,scale=2){
    const w=x.w*scale,h=x.h*scale,y=map(x.c,w,h),A=x.w*x.h,X=x.d
    const at=(n,m)=>Array.from({length:n},(_,i)=>{const s=clamp((i+.5)/scale-.5,0,m-1),a=Math.floor(s);return [a,Math.min(m-1,a+1),s-a]}),gx=at(w,x.w),gy=at(h,x.h)
    for(let c=0,t=0;c<x.c;c++)for(let j=0;j<h;j++){const [a,b,f]=gy[j],r=c*A+a*x.w,q=c*A+b*x.w;for(let i=0;i<w;i++,t++){const [l,m,g]=gx[i];y.d[t]=(X[r+l]*(1-g)+X[r+m]*g)*(1-f)+(X[q+l]*(1-g)+X[q+m]*g)*f}}
    return y
  }
  const add=(a,b)=>{for(let i=0;i<a.d.length;i++)a.d[i]+=b.d[i];return a}
  function run(x){
    const w=weights();let n=0;const next=()=>w[n++]
    const sep=(x,out,s=1,d=1)=>{const y=conv(depth(x,next(),next(),s,d),next(),next(),out,1,1,false);if(x.c===out&&s===1)add(y,x);for(let i=0;i<y.d.length;i++)if(y.d[i]<0)y.d[i]=0;return y}
    const [A,B,E,F]=window.NAIL_MODEL.widths,one=(x,o)=>conv(x,next(),next(),o,1,1,true)
    const stem=conv(x,next(),next(),A,3,2,true),a=sep(stem,A),b=sep(sep(a,B,2),B),e=sep(sep(sep(b,E,2),E),E),f=sep(sep(sep(sep(e,F,2),F),F,1,2),F)
    let y=sep(add(up(one(f,E)),e),E);y=sep(add(up(one(y,B)),b),B);y=sep(add(up(one(y,A)),a),A)
    return up(conv(y,next(),next(),3,3,1,false))
  }

  /* ---------- from pixels to nails ---------- */
  const scratch=document.createElement('canvas')
  function look(source,w,h,transform){ // part of the photo, redrawn to w×h, through the network
    scratch.width=w;scratch.height=h;const x=scratch.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high'
    x.fillStyle='#808080';x.fillRect(0,0,w,h);x.setTransform(...transform);x.drawImage(source,0,0)
    const p=x.getImageData(0,0,w,h).data,m=map(3,w,h),n=w*h
    for(let i=0;i<n;i++){m.d[i]=p[i*4+2]/255;m.d[n+i]=p[i*4+1]/255;m.d[2*n+i]=p[i*4]/255}
    return run(m)
  }
  function blobs(m,min){ // connected groups of nail pixels
    const {w,h,d}=m,n=w*h,seen=new Uint8Array(n),out=[],stack=[]
    for(let s=0;s<n;s++)if(!seen[s]&&d[s]>0){
      seen[s]=1;stack.push(s);const px=[];let X=0,Y=0,P=0,U=0,V=0
      while(stack.length){const i=stack.pop(),x=i%w,y=(i-x)/w;px.push(i);X+=x;Y+=y;P+=1/(1+Math.exp(-d[i]));const l=Math.hypot(d[n+i],d[2*n+i])||1;U+=d[n+i]/l;V+=d[2*n+i]/l
        for(const [j,ok] of[[i-1,x>0],[i+1,x<w-1],[i-w,y>0],[i+w,y<h-1]])if(ok&&!seen[j]&&d[j]>0){seen[j]=1;stack.push(j)}}
      if(px.length>=min){const k=px.length;out.push({px,area:k,x:X/k,y:Y/k,sure:P/k,ux:U/k,uy:V/k})}
    }
    return out
  }
  const S=128,TALL=50,LEAN=.14,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
  /* the true outline of the nail, in half widths: left and right side along the length, and the line of the cuticle.
     Read between pixels, then smoothed, because a cuticle is a calm curve even when the photo is not. */
  function edges(m,fit,{x:X,y:Y,H,half,k}){
    const {w,d}=m,val=(x,y)=>{x=clamp(x-.5,0,w-1.01);y=clamp(y-.5,0,w-1.01);const a=Math.floor(x),b=Math.floor(y),f=x-a,g=y-b,i=b*w+a;return (d[i]*(1-f)+d[i+1]*f)*(1-g)+(d[i+w]*(1-f)+d[i+w+1]*f)*g}
    const mid=y=>X+k*(y-Y),side=(y,s)=>{for(let r=half*.45;r<half*1.7;r+=.25)if(val(mid(y)+s*r,y)<0)return r;return half}
    const L=[],R=[],n=13
    for(let i=0;i<n;i++){const y=Y+H/2-H*(.28+.5*i/(n-1));L.push(clamp(side(y,-1)/half,.88,1.14));R.push(clamp(side(y,1)/half,.88,1.14))}
    const base=[];for(let j=0;j<11;j++){const x=(j/10*2-1)*.92*half;let r=H*.1;for(;r<H*.75;r+=.25)if(val(X+x,Y+r)<0)break;base.push((H/2-r)/half)} // how far the cuticle lies above the lowest point
    // the sides are nearly straight: the best line through the points, so that the edge never waves
    const line=a=>{const m=(n-1)/2,c=[...a].sort((p,q)=>p-q)[n>>1],k=clamp(.6*a.reduce((s,v,i)=>s+(i-m)*(clamp(v,c-.12,c+.12)-c),0)/a.reduce((s,v,i)=>s+(i-m)**2,0)*n,-.05,.05);return [c-k*1.05,c+k*.9]}
    // the cuticle: height, slant and roundness that fit the points best
    const M=[[0,0,0,0],[0,0,0,0],[0,0,0,0]];base.forEach((v,j)=>{const x=(j/10*2-1)*.92,q=[1,x,1-Math.sqrt(1-x*x*.985)];for(let r=0;r<3;r++){for(let c=0;c<3;c++)M[r][c]+=q[r]*q[c];M[r][3]+=q[r]*v}})
    for(let r=0;r<3;r++){const p=M[r][r]||1;for(let c=0;c<4;c++)M[r][c]/=p;for(let o=0;o<3;o++)if(o!==r){const f=M[o][r];for(let c=0;c<4;c++)M[o][c]-=f*M[r][c]}}
    return {L:line(L),R:line(R),base:[clamp(M[0][3],-.1,.25),clamp(M[1][3],-.3,.3),clamp(M[2][3],.35,1.15)]}
  }
  /* Where the finger points. A short wide nail says little about its direction, the finger behind it says it clearly:
     its two edges are followed from the cuticle down, and the line halfway between them is the axis. */
  function finger(src,g){
    const U=9,w=128,h=112,s=U/g.hw,top=20,c=Math.cos(-g.angle)*s,q=Math.sin(-g.angle)*s
    scratch.width=w;scratch.height=h;const x=scratch.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.setTransform(c,q,-q,c,w/2-(c*g.x-q*g.y),top-(q*g.x+c*g.y));x.drawImage(src,0,0)
    const p=x.getImageData(0,0,w,h).data,F=new Float32Array(w*h*3)
    for(let i=0;i<w*h;i++){const r=p[i*4],a=p[i*4+1],b=p[i*4+2],l=r+a+b+30;F[i*3]=p[i*4+3]<200?9:r/l*3.4;F[i*3+1]=b/l*3.4;F[i*3+2]=Math.log(l)*.55}
    const from=Math.round(top+g.tall/2*s+U*.35),mids=[];let m=w/2
    const ref=(x0,y0)=>[0,1,2].map(k=>{const v=[];for(let y=y0-2;y<=y0+2;y++)for(let x=Math.round(x0-U*.6);x<=x0+U*.6;x++)if(x>=0&&x<w&&y>=0&&y<h)v.push(F[(y*w+x)*3+k]);v.sort((a,b)=>a-b);return v[v.length>>1]})
    let skin=ref(m,from+3)
    for(let y=from;y<Math.min(h-3,from+U*7);y++){
      const here=ref(m,y);skin=skin.map((v,k)=>v+(here[k]-v)*.12) // light changes slowly along a finger
      const off=x=>{const i=(y*w+x)*3;return Math.abs(F[i]-skin[0])+Math.abs(F[i+1]-skin[1])+Math.abs(F[i+2]-skin[2])}
      const edge=d=>{let out=0;for(let k=4;k<U*2.7;k++){const x=Math.round(m+d*k);if(x<1||x>w-2)return null;if(off(x)>.30){if(++out>2)return k-2}else out=0}return null}
      const l=edge(-1),r=edge(1);if(l==null||r==null)continue
      const wide=(l+r)/U;if(wide<1.7||wide>4.4)continue
      const n=m+(r-l)/2;m+=clamp(n-m,-1.2,1.2);mids.push([y,n])
    }
    if(mids.length<U*1.6)return null
    const k=[];for(let i=0;i<mids.length;i++)for(let j=i+6;j<mids.length;j+=2)k.push((mids[j][1]-mids[i][1])/(mids[j][0]-mids[i][0]))
    if(!k.length)return null
    k.sort((a,b)=>a-b);const t=k[k.length>>1],b=mids.map(([y,x])=>x-t*y).sort((a,b)=>a-b)[mids.length>>1],miss=mids.map(([y,x])=>Math.abs(x-t*y-b)).sort((a,b)=>a-b)[Math.floor(mids.length*.7)]
    return miss>U*.28?null:{turn:-Math.atan(t),rows:mids.length}
  }
  // one nail up close, turned so that it points up; measured, and measured again from the better place
  // way: the direction of the finger when the hand is known; the nail may lean from it only a little
  function measure(src,g,way=null){
    let fit=null,lock=way!=null,axis=false
    for(let pass=0;pass<5;pass++){
      const s=TALL/g.tall,c=Math.cos(-g.angle)*s,q=Math.sin(-g.angle)*s,T=[c,q,-q,c,S/2-(c*g.x-q*g.y),S/2-(q*g.x+c*g.y)]
      const m=look(src,S,S,T),near=blobs(m,25).filter(b=>Math.hypot(b.x-S/2,b.y-S/2)<TALL*.6).sort((a,b)=>b.area-a.area),main=near[0]
      if(!main||main.area<60)return null
      // a bright highlight can cut a nail in two: pieces inside the same outline go back together
      const box=b=>{let l=S,r=0,t=S,d=0;for(const i of b.px){const x=i%S,y=(i-x)/S;l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);d=Math.max(d,y)}return [l,r,t,d]},B=box(main)
      for(const o of near.slice(1)){const c=box(o),ox=Math.min(B[1],c[1])-Math.max(B[0],c[0]),oy=Math.min(B[3],c[3])-Math.max(B[2],c[2]);if(ox>(c[1]-c[0])*.6&&oy>-7||oy>(c[3]-c[2])*.6&&ox>-4)main.px=main.px.concat(o.px)}
      const b={b:main}
      const rows=new Map();for(const i of b.b.px){const x=i%S,y=(i-x)/S,r=rows.get(y);if(!r)rows.set(y,[x,x]);else{if(x<r[0])r[0]=x;if(x>r[1])r[1]=x}}
      const ys=[...rows.keys()].sort((a,b)=>a-b),y0=ys[0],y1=ys[ys.length-1]+1,H=y1-y0
      // the middle line of the rows gives the tilt; round ends are left out
      let n=0,sy=0,sx=0,syy=0,sxy=0;const wide=[]
      for(const y of ys){const [l,r]=rows.get(y),t=(y+.5-y0)/H;wide.push(r-l+1);if(t>.18&&t<.82){const X=(l+r+1)/2;n++;sy+=y;sx+=X;syy+=y*y;sxy+=y*X}}
      const k=n>4?(n*sxy-sx*sy)/(n*syy-sy*sy||1):0;wide.sort((a,b)=>a-b);const half=wide[Math.floor(wide.length*.86)]/2
      const turn=clamp(-Math.atan(k),-.3,.3)*.8,X=n?sx/n+k*((y0+y1)/2-sy/n):b.b.x,Y=(y0+y1)/2,dx=(X-S/2)/s,dy=(Y-S/2)/s,ca=Math.cos(g.angle),sa=Math.sin(g.angle)
      g={x:g.x+dx*ca-dy*sa,y:g.y+dx*sa+dy*ca,angle:g.angle+(lock?0:turn)+(pass||way!=null?0:clamp(Math.atan2(b.b.ux,-b.b.uy),-.5,.5)*.5),tall:clamp(H/s,g.tall*.5,g.tall*2)}
      fit={...g,axis,hw:half/s,sure:b.b.sure,area:b.b.area/s/s}
      if(pass===2||pass===3){
        // ask the finger; a long nail keeps part of its own opinion
        const f=finger(src,fit)
        if(way!=null){if(f){g={...g,angle:way+clamp(wrap(g.angle+f.turn-way),-LEAN,LEAN)};axis=true}}else if(f&&Math.abs(f.turn)<.85){const own=lock?0:clamp((fit.tall/fit.hw-2.6)/2,0,.6);g={...g,angle:g.angle+f.turn*(1-own)};axis=true;lock=true}else if(pass===2)lock=true
      }
      if(pass===4)fit.edge=edges(m,fit,{x:X,y:Y,H,half,k:lock?0:k})
    }
    return fit
  }
  // photo: canvas. Gives back [{x,y,angle,hw,tall}] in photo pixels: middle of the nail, where it points, half its width, its length
  async function find(photo,hand=null){
    if(!window.NAIL_MODEL)throw Error('no model')
    const W=photo.width,H=photo.height,long=Math.max(W,H),found=[]
    for(const size of[224,384,640]){
      const k=size/long,w=Math.max(32,Math.round(W*k/16)*16),h=Math.max(32,Math.round(H*k/16)*16),kx=w/W,ky=h/H
      // shrink in halves first, so that thin nails do not turn into noise
      let src=photo,z=1;while(src.width*.5>=w){const c=document.createElement('canvas');c.width=src.width>>1;c.height=src.height>>1;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(src,0,0,c.width,c.height);src=c}
      const m=look(src,w,h,[w/src.width,0,0,h/src.height,0,0])
      for(const b of blobs(m,24)){
        const tall=Math.sqrt(b.area*1.5);if(tall<8||tall>105)continue
        found.push({x:(b.x+.5)/kx,y:(b.y+.5)/ky,tall:tall/kx,angle:Math.atan2(b.ux,-b.uy),good:b.sure-Math.abs(Math.log(tall/36))*.12})
      }
      await new Promise(r=>setTimeout(r))
    }
    found.sort((a,b)=>b.good-a.good);const nails=[]
    for(const f of found){
      if(nails.length>=24)break
      if(nails.some(n=>Math.hypot(n.x-f.x,n.y-f.y)<Math.max(n.tall,f.tall)*.55))continue
      const n=measure(photo,f);if(n&&!nails.some(q=>Math.hypot(n.x-q.x,n.y-q.y)<Math.max(n.tall,q.tall)*.55))nails.push(n)
    }
    // one finger has one nail: of two that lie along the same finger the outer one stays, unless they are two hands over each other
    const extra=new Set()
    for(const a of nails)for(const b of nails)if(a!==b&&a.axis&&a.sure>.8){
      const X=b.x-a.x,Y=b.y-a.y,s=Math.sin(a.angle),c=Math.cos(a.angle),back=-(X*s-Y*c)/a.hw,side=Math.abs(X*c+Y*s)/a.hw,turn=Math.abs(Math.atan2(Math.sin(b.angle-a.angle),Math.cos(b.angle-a.angle)))
      if(back>1.5&&back<9&&side<1.5&&(turn>.6||b.sure<a.sure-.015||b.hw<a.hw*.7))extra.add(b)
    }
    // keep nails that look like nails and are about one size
    const ok=nails.filter(n=>!extra.has(n)&&n.sure>(n.axis?.835:.88)&&n.tall/n.hw>.9&&n.tall/n.hw<6.5),mid=ok.map(n=>n.hw).sort((a,b)=>b-a)[Math.floor(ok.length/3)]||1
    const alone=ok.filter(n=>n.hw>mid*.28&&n.hw<mid*2.4).sort((a,b)=>b.sure-a.sure)
    return (hand&&onHand(photo,hand.points,hand,nails,alone)||alone.slice(0,10)).sort((a,b)=>a.x-b.x)
  }
  /* The hand is known: every finger gets its one nail, at its tip and along the finger.
     all: everything that looked like a nail; alone: what would be kept without the hand. */
  function onHand(photo,P,{score=1,fit=9,back=false},all,alone){
    const D=(a,b)=>Math.hypot(P[a][0]-P[b][0],P[a][1]-P[b][1]),palm=Math.max(D(0,9),D(5,17)*1.3),W=photo.width,H=photo.height
    const tips=[4,8,12,16,20].map(i=>{
      const T=P[i],B=P[i-1],len=Math.hypot(T[0]-B[0],T[1]-B[1])||1,u=[(T[0]-B[0])/len,(T[1]-B[1])/len]
      return {i,len,u,x:T[0]-u[0]*len*.07,y:T[1]-u[1]*len*.07,angle:Math.atan2(u[0],-u[1]),size:Math.max(len,palm*.2)}
    }).filter(t=>t.x>0&&t.y>0&&t.x<W&&t.y<H)
    const near=(n,t,r)=>Math.hypot(n.x-t.x,n.y-t.y)<t.size*r
    // five fingers never lie on top of each other: such a hand was guessed, not seen
    for(const a of tips)for(const b of tips)if(a.i<b.i&&Math.hypot(a.x-b.x,a.y-b.y)<palm*.13)return null
    const clear=back&&score>.93&&fit>2,agree=tips.filter(t=>all.some(n=>near(n,t,.45)&&n.sure>.75)).length,away=alone.filter(n=>!tips.some(t=>near(n,t,.8))).length
    // the two finders must agree; otherwise the nails that were seen stay as they are
    if(agree<2&&(alone.length>=2||score<.9||fit<1.5)||away>=agree&&away)return null
    const done=[]
    for(const t of tips){
      // first where a nail was already seen, then from the fingertip itself
      const seen=all.filter(n=>near(n,t,.75)).sort((a,b)=>b.sure-a.sure)[0],tries=[seen&&{x:seen.x,y:seen.y,tall:seen.tall},{x:t.x,y:t.y,tall:t.len*.7},{x:t.x,y:t.y,tall:t.len*.95}]
      let best=null
      for(const g of tries){if(!g)continue
        const n=measure(photo,{...g,angle:t.angle},t.angle);if(!n||!near(n,t,.75)||n.tall/n.hw<1||n.tall/n.hw>6.5||n.hw<t.size*.12||n.hw>t.size*.55)continue
        if(!best||n.sure>best.sure+.02)best=n
        if(best.sure>.85)break
      }
      done.push({t,soft:best,n:best&&best.sure>.72?best:null})
    }
    const same=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)<Math.max(a.tall,b.tall)*.6
    done.forEach((d,i)=>{if(d.n&&done.some((e,j)=>e.n&&j!==i&&same(d.n,e.n)&&(e.n.sure>d.n.sure||e.n.sure===d.n.sure&&j<i)))d.n=null})
    // one hand, one size: a nail far off the others was measured on a shadow or a highlight
    let good=done.filter(d=>d.n);const mid=k=>good.map(k).sort((a,b)=>a-b)[good.length>>1],w=good.length?clamp(mid(d=>d.n.hw/d.t.size),.17,.4):.27,r=good.length?clamp(mid(d=>d.n.tall/d.n.hw),1.7,3.6):2.6
    if(good.length>2)for(const d of good)if(d.n.hw/d.t.size<w*.5||d.n.hw/d.t.size>w*1.8)d.n=null
    good=done.filter(d=>d.n);if(good.length<2&&!(clear&&!alone.length))return null
    // the rest of the hand is certain: a weaker answer at a fingertip is enough
    if(good.length>2&&back)for(const d of done)if(!d.n&&d.soft&&d.soft.sure>.58&&d.soft.hw/d.t.size>w*.5&&d.soft.hw/d.t.size<w*1.7&&!done.some(e=>e.n&&same(e.n,d.soft)))d.n=d.soft
    good=done.filter(d=>d.n)
    const size=good.map(d=>d.n.hw).sort((a,b)=>a-b)[good.length>>1]||palm*.06,out=good.map(d=>d.n)
    // what was seen away from the fingertips stays only when it is certain and does not lie on the hand itself
    const bones=[[0,1],[1,2],[2,3],[0,5],[5,6],[6,7],[0,9],[9,10],[10,11],[0,13],[13,14],[14,15],[0,17],[17,18],[18,19]]
    const onBone=n=>bones.some(([a,b])=>{const A=P[a],vx=P[b][0]-A[0],vy=P[b][1]-A[1],t=clamp(((n.x-A[0])*vx+(n.y-A[1])*vy)/(vx*vx+vy*vy||1),0,1);return Math.hypot(n.x-A[0]-vx*t,n.y-A[1]-vy*t)<palm*.12})
    for(const n of alone)if(!out.some(q=>same(n,q))&&!tips.some(t=>near(n,t,.75))&&n.axis&&n.sure>.88&&n.hw>size*.45&&n.hw<size*2.2&&!onBone(n))out.push(n)
    // a fingertip without a readable nail (dark, blurred) still gets one when the rest of this hand is certain
    if(good.length>=3&&away===0&&score>.85||good.length<2)for(const d of done)if(!d.n&&d.t.i>4&&d.t.len>palm*.2){
      const hw=d.t.size*w,n={x:d.t.x,y:d.t.y,angle:d.t.angle,hw,tall:hw*r,sure:.5,axis:true,guess:true};if(!out.some(q=>same(n,q)))out.push(n)}
    return out.slice(0,10)
  }
  return {find,measure,run,look}
})()
