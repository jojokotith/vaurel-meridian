/* Halfmoon hand: a skinned 3D hand with nails that change shape, length and polish.
   Needs js/vendor/three.min.js and js/hand-data.js. */
window.Hand3D=(function(){
  const T=THREE,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t)
  const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
  const FIN={gloss:0,matte:1,chrome:2,cateye:3,french:4,halfmoon:5,bare:6}

  /* ---------- nail shape: every shape is the same four numbers, so shapes can melt into each other ---------- */
  const SHAPES={ // width at the tip, roundness of the tip, squareness, how soon it narrows
    round:[.97,1,2,.1],square:[.99,.12,9,.1],almond:[.58,1.5,2,.15],ballerina:[.5,.07,9,.1],stiletto:[.13,.9,2,.12]}
  const NU=26,NV=46
  function nailIndex(){
    const I=[],W=NU+1,n=W*(NV+1)
    for(let v=0;v<NV;v++)for(let u=0;u<NU;u++){const a=v*W+u,b=a+1,c=a+W,d=c+1;I.push(a,b,d,a,d,c, n+a,n+d,n+b,n+a,n+c,n+d)}
    const rim=(a,b)=>I.push(a,n+a,n+b,a,n+b,b)
    for(let v=0;v<NV;v++){rim(v*W+W+0,v*W);rim(v*W+NU,v*W+W+NU)}
    for(let u=0;u<NU;u++){rim(u,u+1);rim(NV*W+u+1,NV*W+u)}
    return I
  }
  // nail: {cx,hw,line:[[y,z]…]} measured on the finger; form: four shape numbers; len: 0…1
  function shapeNail(geo,nail,form,len){
    // the plate reaches just under the skin folds on every side, so polish covers exactly what the bare nail covers
    const {cx,line}=nail,hw=nail.hw*(nail.snug||1),[tipW,round,pw,early]=form,P=geo.attributes.position.array,U=geo.attributes.nUv.array
    const y0=line[0][0]+hw*.03,yb=line[line.length-1][0],top=yb+hw*(.42+len*2.7),W=NU+1,n=W*(NV+1)
    const slope=(line[8][1]-line[4][1])/(line[8][0]-line[4][0])*.6
    const zAt=y=>{ // smooth bed line, then the free edge bends gently down
      const t=clamp((y-line[0][0])/(yb-line[0][0]))*8,i=Math.min(7,Math.floor(t)),f=t-i
      let z=mix(line[i][1],line[i+1][1],f)
      if(y>yb){const d=y-yb;z+=slope*d-d*d*.55/hw*.1}
      return z}
    for(let v=0;v<=NV;v++)for(let u=0;u<=NU;u++){
      const s0=u/NU*2-1,s=Math.sign(s0)*(1-Math.pow(1-Math.abs(s0),1.35)),vv=Math.pow(v/NV,.92)
      const a=Math.abs(s),base=y0+hw*.95*(1-Math.sqrt(Math.max(0,1-a*a*.985)))
      const tip=top-hw*round*(1-Math.pow(Math.max(0,1-Math.pow(a,pw)),1/pw))*(len*.75+.4>1?1:len*.75+.4)
      const y=mix(base,tip,vv),free=clamp((y-(yb-hw*early))/(top-yb+hw*early)),w=hw*mix(1,tipW,Math.pow(free,1.25)*(.25+.75*clamp(len*1.6)))
      const x=s*w,R=hw*mix(1.16,1.03,free),sag=R-Math.sqrt(Math.max(0,R*R-x*x))
      const apex=hw*.11*Math.sin(Math.PI*clamp((y-y0)/(top-y0)*.9+.06)),edge=Math.pow(a,9)*hw*.03+Math.pow(1-vv,16)*hw*.05
      const z=zAt(y)+hw*.13-sag+apex-edge,i=v*W+u,k=i*3,j=(n+i)*3,th=mix(.012,.0075,free)
      P[k]=cx+x;P[k+1]=y;P[k+2]=z;P[j]=cx+x*.985;P[j+1]=y-.0006*vv;P[j+2]=z-th
      for(const q of[k,j]){U[q]=s*w/hw;U[q+1]=(y-y0)/hw;U[q+2]=vv}
    }
    geo.attributes.position.needsUpdate=geo.attributes.nUv.needsUpdate=true
    geo.userData={top,zAt,y0,yb,hw,cx};geo.computeVertexNormals();geo.computeBoundingSphere()
  }
  function nailGeometry(){
    const g=new T.BufferGeometry(),n=(NU+1)*(NV+1)*2
    g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('nUv',new T.BufferAttribute(new Float32Array(n*3),3));g.setIndex(nailIndex());return g
  }

  /* ---------- polish: old and new coat live in one material, "front" moves from the cuticle to the tip ---------- */
  function polishMaterial(){
    const m=new T.MeshPhysicalMaterial({roughness:.3,clearcoat:1,clearcoatRoughness:.03,side:T.DoubleSide})
    const u=m.userData.u={cA:{value:new T.Color('#d81e5b')},cB:{value:new T.Color('#d81e5b')},fA:{value:0},fB:{value:0},front:{value:2},smile:{value:2.6},bed:{value:2.4},gain:{value:new T.Color(1,1,1)}}
    m.onBeforeCompile=s=>{
      Object.assign(s.uniforms,u)
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 nUv;varying vec3 vN3;').replace('#include <begin_vertex>','#include <begin_vertex>\nvN3=nUv;')
      s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vN3;uniform vec3 cA,cB;uniform float fA,fB,front,smile,bed;uniform vec3 gain;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
// returns colour, and p = roughness, metalness, clearcoat, clearcoat roughness
vec3 coat(vec3 c,float f,vec3 n,out vec4 p){
  vec3 nude=vec3(.83,.52,.45);p=vec4(.32,0.,1.,.03);
  if(f<.5)return c;
  if(f<1.5){p=vec4(.62,0.,0.,.6);return c*1.02;}
  if(f<2.5){p=vec4(.13,1.,.6,.02);return mix(c,vec3(1.),.42)*1.05;}
  if(f<3.5){float d=vN3.x*.75+vN3.y*.42-1.1+n.x*1.7-n.y*.6;float b=exp(-d*d*7.);float g=h2(floor(vN3.xy*95.));
    p=vec4(.34,.35*b+.2,1.,.02);return mix(c*.34,mix(c*1.25,vec3(1.),.42*b),b*(.78+.32*g))+c*.05*step(.93,g);}
  if(f<4.5){float e=smile+vN3.x*vN3.x*.42;float k=smoothstep(e-.035,e+.035,vN3.y);return mix(nude,c,k);}
  if(f>5.5){float e=smile+.08+vN3.x*vN3.x*.3;float k=smoothstep(e-.05,e+.05,vN3.y);float l=1.-smoothstep(.5,.62,length(vec2(vN3.x*.9,vN3.y-.02)));p=vec4(.36,0.,.35,.25);return mix(mix(vec3(.72,.38,.31),vec3(.80,.52,.45),l*.7),vec3(.86,.80,.74),k);}
  float r=length(vec2(vN3.x*.98,vN3.y+.02));float k=smoothstep(.70,.74,r);return mix(nude*1.06,c,k);
}`).replace('#include <color_fragment>',`#include <color_fragment>
  vec3 vn=normalize(vNormal);vec4 pA,pB;vec3 a=coat(cA,fA,vn,pA),b=coat(cB,fB,vn,pB);
  float wave=(ns(vec2(vN3.x*3.5,1.))-.5)*.07-vN3.x*vN3.x*.06;float q=front+wave-vN3.z;float k=smoothstep(-.012,.012,q);
  float wet=k*exp(-q*q*180.)*step(front,1.15);
  diffuseColor.rgb=mix(a,b,k)*(1.-wet*.22);vec4 pp=mix(pA,pB,k);pp.x=mix(pp.x,.12,wet);pp.z=mix(pp.z,1.,wet);pp.w=mix(pp.w,.0,wet);
  if(!gl_FrontFacing)diffuseColor.rgb*=.75;
  // the skin around the nail shades it and lends it a little warmth
  float rr=length(vec2(vN3.x,min(0.,(vN3.y-.95)/.95))),hug=1.-smoothstep(bed-.35,bed+.05,vN3.y),shade=smoothstep(.66,1.02,rr)*hug;
  diffuseColor.rgb*=mix(vec3(1.),vec3(.50,.36,.34),shade*.62);`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=pp.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=pp.y;')
      .replace('#include <lights_physical_fragment>',THREE_LIGHTS).replace('#include <opaque_fragment>','outgoingLight*=gain;\n#include <opaque_fragment>')
    }
    return m
  }
  const THREE_LIGHTS='#include <lights_physical_fragment>\nmaterial.clearcoat=pp.z*(1.-shade*.55);material.specularColor*=1.-shade*.4;material.clearcoatRoughness=max(pp.w,.0525);'

  /* ---------- light: a small photo studio with soft boxes ---------- */
  function studio(renderer,rot=0,warm=0){
    const s=new T.Scene(),g=new T.Group(),box=(w,h,x,y,z,c,i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.ShaderMaterial({uniforms:{c:{value:new T.Color(c).multiplyScalar(i)}},side:T.DoubleSide,transparent:true,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform vec3 c;void main(){vec2 e=smoothstep(vec2(0.),vec2(.32),v)*smoothstep(vec2(0.),vec2(.32),1.-v);gl_FragColor=vec4(c,e.x*e.y);}'}));m.position.set(x,y,z);m.lookAt(0,0,0);g.add(m)}
    s.background=new T.Color().setRGB(.40+warm*.05,.37,.37-warm*.05)
    box(5,7,-6,5,6,'#fff6ee',9);box(2.6,8,6,2,4.6,'#eef3ff',5);box(8,2.2,0,9,-1,'#ffffff',5);box(9,4,0,-7,3,'#ffd9cc',.9);box(3,3,4,-2,-7,'#ffffff',3)
    g.rotation.z=rot;s.add(g);const p=new T.PMREMGenerator(renderer),t=p.fromScene(s,.015).texture;p.dispose();return t
  }
  function makeRenderer(canvas){
    const r=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:false,powerPreference:'high-performance'})
    r.toneMapping=T.NeutralToneMapping;r.toneMappingExposure=1.02;r.outputColorSpace=T.SRGBColorSpace;return r
  }

  /* ---------- brush ---------- */
  function makeBrush(){
    const g=new T.Group(),L=a=>a.map(p=>new T.Vector2(p[0],p[1]))
    const cap=new T.Mesh(new T.LatheGeometry(L([[0,.94],[.036,.94],[.044,.925],[.05,.36],[.053,.33],[.053,.318],[.014,.318]]),40),new T.MeshPhysicalMaterial({color:'#17101a',roughness:.28,clearcoat:1,clearcoatRoughness:.05}))
    const stem=new T.Mesh(new T.LatheGeometry(L([[0,.36],[.016,.36],[.014,.12],[.018,.115],[.018,.1],[0,.1]]),20),new T.MeshPhysicalMaterial({color:'#2a2230',roughness:.3,clearcoat:.6}))
    const hair=new T.Mesh(new T.LatheGeometry(L([[.017,.106],[.024,.075],[.027,.04],[.02,.012],[.008,0],[0,-.002]]),24),new T.MeshPhysicalMaterial({roughness:.25,clearcoat:1,clearcoatRoughness:.02}))
    hair.scale.z=.45;g.add(cap,stem,hair);g.traverse(o=>{o.castShadow=true});g.userData.hair=hair.material;return g
  }

  /* ---------- the hand ---------- */
  async function create(canvas,opts={}){
    const D=window.HAND_DATA,renderer=makeRenderer(canvas),scene=new T.Scene(),calm=matchMedia('(prefers-reduced-motion:reduce)')
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
    scene.environment=studio(renderer);scene.environmentIntensity=.56
    const cam=new T.PerspectiveCamera(21,1,1,30);cam.position.set(.03,1.1,5.05);cam.lookAt(.03,1.07,0)
    const V=opts.view,FOV=V?V[3]:21,WIDE=V?V[4]:.86,live=opts.live||1 // view: camera x, y, distance, angle, narrowest shape that still fits
    if(V){cam.position.set(V[0],V[1],V[2]);cam.lookAt(V[0],V[1]-.03,0)}
    const key=new T.DirectionalLight('#fff1e6',2.35);key.position.set(-3.2,3.6,2.8);key.target.position.set(0,.9,0);key.castShadow=true
    key.shadow.mapSize.set(1536,1536);Object.assign(key.shadow.camera,{left:-1.3,right:1.3,top:1.4,bottom:-1.6,near:1,far:10});key.shadow.bias=-.0004;key.shadow.normalBias=.012;key.shadow.radius=9;key.shadow.intensity=.72
    const rim=new T.DirectionalLight('#dfe8ff',.9);rim.position.set(3,1.5,-1.5);scene.add(key,key.target,rim)

    const g=new T.BufferGeometry(),n=D.n,raw=new Uint16Array(bytes(D.pos).buffer),pos=new Float32Array(n*3)
    for(let i=0;i<n*3;i++)pos[i]=D.lo[i%3]+raw[i]/65535*(D.hi[i%3]-D.lo[i%3])
    g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(bytes(D.nor).buffer),3,true))
    g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(bytes(D.uv).buffer),2,true));g.setAttribute('skinIndex',new T.BufferAttribute(bytes(D.ji),4));g.setAttribute('skinWeight',new T.BufferAttribute(bytes(D.jw),4,true))
    g.setIndex(new T.BufferAttribute(new Uint16Array(bytes(D.idx).buffer),1))
    const tex=async(src,cs)=>{const im=new Image();im.src=src;await im.decode();const t=new T.Texture(im);t.colorSpace=cs;t.flipY=true;t.anisotropy=8;t.needsUpdate=true;return t}
    const [lit,dim,normalMap]=await Promise.all([tex(D.lit,T.NoColorSpace),tex(D.dim,T.NoColorSpace),tex(D.normalMap,T.NoColorSpace)])
    /* The soft light of the skin is not guessed here: it was traced through a layered skin beforehand, once for a light tone
       and once for a dark one, and lies in two maps. The page adds what depends on the eye: the sheen, the relief, moving shadows. */
    const skin=new T.MeshPhysicalMaterial({map:lit,normalMap,normalScale:new T.Vector2(1.1,1.1),roughness:.5,specularIntensity:.62})
    const tone=skin.userData.tone={value:new T.Color()}
    skin.onBeforeCompile=s=>{
      s.uniforms.tone=tone;s.uniforms.dim={value:dim}
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 tone;uniform sampler2D dim;vec3 glow;').replace('#include <map_fragment>',`
        vec3 la=pow(texture2D(map,vMapUv).rgb,vec3(2.2))*1.9,lb=pow(texture2D(dim,vMapUv).rgb,vec3(2.2))*1.9;
        float k=clamp((log(tone.g)-log(.0561))/(log(.552)-log(.0561)),-.15,1.15);vec3 lm=max(mix(lb,la,k),0.);float g=dot(lm,vec3(.3,.5,.2));lm=mix(vec3(g),lm,mix(.42,.85,clamp(k,0.,1.)));glow=tone*lm*vec3(1.,.945,1.08);
        diffuseColor.rgb=glow*.22;`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness+.10*(glow.r-glow.g);')
      .replace('#include <opaque_fragment>','outgoingLight+=glow*.66;\n#include <opaque_fragment>')
    }
    const bones=D.bones.map(b=>{const x=new T.Bone();x.name=b.name;x.userData.w=new T.Matrix4().fromArray(b.m);return x})
    D.bones.forEach((b,i)=>{const m=bones[i].userData.w.clone();if(b.parent>=0){m.premultiply(bones[b.parent].userData.w.clone().invert());bones[b.parent].add(bones[i])}m.decompose(bones[i].position,bones[i].quaternion,bones[i].scale);bones[i].userData.q=bones[i].quaternion.clone()})
    const hand=new T.SkinnedMesh(g,skin);hand.frustumCulled=false;hand.castShadow=hand.receiveShadow=true;hand.add(bones[0]);hand.updateMatrixWorld(true);hand.bind(new T.Skeleton(bones))
    const rig=new T.Group();rig.add(hand);scene.add(rig)
    const nails=D.nails.map((d,i)=>{const m=new T.Mesh(nailGeometry(),polishMaterial());m.castShadow=m.receiveShadow=true;m.frustumCulled=false;bones[1+i*3+2].add(m);m.userData.d={...d,snug:1.04};return m})
    const brush=makeBrush();brush.visible=false

    /* pose: curl and spread in radians for thumb, index, middle, ring, little */
    const REST=[[0,0,0],[0,0,0],[0,0,0],[0,0,0],[0,0,0]],SPREAD=[0,0,0,0,0],THUMB=[0,0]
    let ripple=9 // seconds since the fingers began to play
    const lift=[0,0,0,0,0],flex=[0,0,0,0,0],E=new T.Euler(),Q=new T.Quaternion()
    function pose(t){
      const k=calm.matches?0:1
      for(let f=0;f<5;f++)for(let j=0;j<3;j++){
        const b=bones[1+f*3+j],idle=Math.sin(t*.9+f*.7+j*.5)*.018*k*live,wave=Math.sin(Math.PI*clamp((ripple-(4-f)*.16)/.95)),play=wave*wave*(j?.27:.16)*(f?1:.35),c=REST[f][j]*(1+flex[f]*(j?2.1:1.4))+flex[f]*(live-1)*.12-lift[f]*(j?.05:.13)*(f?1:.35)+idle+play
        E.set(-c,f||j?0:THUMB[1],j?0:f?0:THUMB[0]);if(f)E.z=j?0:SPREAD[f]*(1-flex[f]*.4)+Math.sin(t*.6+f)*.008*k*live;b.quaternion.copy(b.userData.q).multiply(Q.setFromEuler(E))
      }
    }

    const cur={form:[...SHAPES.almond],len:.45,look:null},drag={x:0,y:0,tx:0,ty:0,on:false};let job=null,queued=null,raf=0,visible=true,morph=null,dirty=true,toneTo=new T.Color(),first=true
    const setTone=c=>{toneTo.set(c);if(first||calm.matches)tone.value.copy(toneTo);dirty=true}
    const reshape=()=>nails.forEach(m=>shapeNail(m.geometry,m.userData.d,cur.form,cur.len))
    const smile=()=>nails.forEach(m=>{const u=m.geometry.userData;m.material.userData.u.smile.value=Math.max((u.yb-u.y0)/u.hw-.18,(u.top-u.y0)/u.hw*.62);m.material.userData.u.bed.value=(u.yb-u.y0)/u.hw})
    function setLook(look,how={}){ // {colour,finish,shape,length,skin}
      setTone(look.skin)
      const to=SHAPES[look.shape],len=look.length/100
      if(first||calm.matches){cur.form=[...to];cur.len=len;reshape();smile()}
      else if(to.some((v,i)=>Math.abs(v-cur.form[i])>.001)||Math.abs(len-cur.len)>.001)morph={a:[...cur.form],b:to,la:cur.len,lb:len,t:0,d:Math.abs(len-cur.len)>.001&&to.every((v,i)=>Math.abs(v-cur.form[i])<.001)?.12:.75}
      if(morph&&how.slow&&morph.t===0)morph.d=how.slow
      const coat=look.colour+look.finish
      if(coat!==cur.look){
        if(first||calm.matches){nails.forEach(m=>{const u=m.material.userData.u;u.cA.value.set(look.colour);u.cB.value.set(look.colour);u.fA.value=u.fB.value=FIN[look.finish];u.front.value=2})}
        else{queued={colour:look.colour,finish:look.finish,quiet:how.quiet};if(job)job.hurry=true}
        cur.look=coat
      }
      first=false;dirty=true;run()
    }
    /* painting: little finger to thumb, one stroke of the brush per nail */
    const ORDER=[4,3,2,1,0],STEP=.46,STROKE=.44
    function startJob(q){
      nails.forEach(m=>{const u=m.material.userData.u;u.cA.value.copy(u.cB.value);u.fA.value=u.fB.value;u.cB.value.set(q.colour);u.fB.value=FIN[q.finish];u.front.value=-.2})
      brush.userData.hair.color.set(q.colour);brush.visible=!q.quiet;scene.add(brush);job={t:q.quiet?0:-.28,hurry:!!q.quiet,quiet:q.quiet}
    }
    const vA=new T.Vector3(),vB=new T.Vector3(),qA=new T.Quaternion(),qB=new T.Quaternion(),off=new T.Vector3(1.5,2.2,1.6),m4=new T.Matrix4()
    function brushAt(i,v,p,q){ // world place of the brush for nail i at stroke v
      const m=nails[i],u=m.geometry.userData,y=mix(u.y0+u.hw*.25,u.top-u.hw*.05,v),x=Math.sin(v*9)*u.hw*.12
      p.set(u.cx+x,y,u.zAt(y)+u.hw*.24+.012);m.localToWorld(p)
      const dir=vB.set(.28,.62,.78).normalize().transformDirection(m.matrixWorld);q.setFromUnitVectors(new T.Vector3(0,1,0),dir)
    }
    function paint(dt){
      job.t+=dt*(job.hurry?3.2:opts.pace||1);const end=(ORDER.length-1)*STEP+STROKE
      if(job.quiet)brush.visible=false
      ORDER.forEach((f,i)=>{const k=clamp((job.t-i*STEP)/STROKE);nails[f].material.userData.u.front.value=mix(-.12,1.2,ease(k));lift[f]=mix(lift[f],Math.sin(Math.PI*k),.35)})
      const i=clamp(Math.floor(job.t/STEP),0,4),loc=(job.t-i*STEP)
      const p=vA,q=qA
      if(job.t<0){brushAt(ORDER[0],0,p,q);p.lerp(off,ease(clamp(-job.t/.28)))}
      else if(job.t>end){brushAt(ORDER[4],1,p,q);p.lerp(off,ease(clamp((job.t-end)/.4)))}
      else{ // while one nail finishes the next begins, so the brush glides between them
        const a=i,k=clamp((job.t-a*STEP)/STROKE);brushAt(ORDER[a],ease(k),p,q)
        const gap=(loc-STEP*.8)/(STEP*.2);if(a<4&&gap>0){const p2=new T.Vector3();brushAt(ORDER[a+1],0,p2,qB);p.lerp(p2,ease(clamp(gap)));q.slerp(qB,ease(clamp(gap)));p.z+=Math.sin(Math.PI*clamp(gap))*.05}
      }
      if(brush.userData.set){brush.position.lerp(p,.85);brush.quaternion.slerp(q,.6)}else{brush.position.copy(p);brush.quaternion.copy(q);brush.userData.set=true}
      if(job.t>end+.42){nails.forEach(m=>m.material.userData.u.front.value=2);lift.fill(0);brush.visible=false;brush.userData.set=false;job=null}
    }

    function size(){
      const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return
      renderer.setPixelRatio(Math.min(devicePixelRatio||1,opts.maxRatio||2));renderer.setSize(w,h,false);cam.aspect=w/h;cam.fov=w/h<WIDE?FOV*WIDE/(w/h):FOV;cam.updateProjectionMatrix();dirty=true;run()
    }
    let last=0,clock=0
    function frame(now){
      raf=0;const dt=Math.min(.05,(now-last)/1000||.016);last=now;step(dt)
      if(visible&&!document.hidden&&!opts.paused?.()&&(!calm.matches||dirty||drag.on||job||morph))run()
    }
    let was=true
    function step(dt){
      clock+=dt;ripple+=dt;dirty=false;opts.tick?.(dt)
      const busy=!!(job||queued||morph);if(was&&!busy)setTimeout(()=>opts.settled?.());was=busy
      if(morph){morph.t+=dt/morph.d;const k=ease(clamp(morph.t));cur.form=morph.a.map((v,i)=>mix(v,morph.b[i],k));cur.len=mix(morph.la,morph.lb,k);reshape();smile();for(let f=0;f<5;f++)flex[f]=morph.d>.3?Math.sin(Math.PI*clamp(k*1.3-f*.07))*.5:0;if(morph.t>=1){morph=null;flex.fill(0)}}
      if(!job&&queued){startJob(queued);queued=null}
      tone.value.lerp(toneTo,1-Math.exp(-dt*7))
      drag.x=mix(drag.x,drag.tx,1-Math.exp(-dt*8));drag.y=mix(drag.y,drag.ty,1-Math.exp(-dt*8))
      const sway=calm.matches?0:1
      rig.rotation.set(.24+drag.y+Math.sin(clock*.5)*.012*sway*live,-.16+drag.x+Math.sin(clock*.38)*.03*sway*live,-.03);rig.position.set(-.02,-.03,0)
      pose(clock);scene.updateMatrixWorld(true);if(job)paint(dt)
      renderer.render(scene,cam)
    }
    const run=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}
    /* turn the hand by dragging or with arrow keys */
    let px=0,py=0
    canvas.addEventListener('pointerdown',e=>{drag.on=true;px=e.clientX;py=e.clientY;canvas.setPointerCapture(e.pointerId)})
    canvas.addEventListener('pointermove',e=>{if(drag.on){drag.tx=clamp(drag.tx+(e.clientX-px)*.006,-.95,.95);drag.ty=clamp(drag.ty+(e.clientY-py)*.004,-.3,.35);px=e.clientX;py=e.clientY;run()}else if(e.pointerType==='mouse'&&!calm.matches&&!V){const r=canvas.getBoundingClientRect();drag.tx=((e.clientX-r.left)/r.width-.5)*.42;drag.ty=((e.clientY-r.top)/r.height-.5)*.16}})
    for(const x of['pointerup','pointercancel'])canvas.addEventListener(x,()=>{drag.on=false})
    canvas.addEventListener('keydown',e=>{const d={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,-.08],ArrowDown:[0,.08]}[e.key];if(d){e.preventDefault();drag.tx=clamp(drag.tx+d[0],-.95,.95);drag.ty=clamp(drag.ty+d[1],-.3,.35);dirty=true;run()}})
    new IntersectionObserver(e=>{visible=e[0].isIntersecting;if(visible)run()}).observe(canvas);document.addEventListener('visibilitychange',run)
    new ResizeObserver(size).observe(canvas);size()
    const snapshot=()=>{renderer.render(scene,cam);return canvas.toDataURL('image/webp',.85)}
    return {setLook,step,snapshot,ripple(){if(!calm.matches){ripple=0;run()}},turn(x,y=0){drag.tx=x;drag.ty=y;run()},wake:run,debug:{THUMB,REST,scene,cam,rig,nails,brush,renderer,get busy(){return !!(job||queued||morph)}}}
  }
  return {create,SHAPES,FIN,nailGeometry,shapeNail,polishMaterial,studio,makeRenderer}
})()
