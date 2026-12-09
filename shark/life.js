/* Живність океану: акула, що пропливає, манта, зграї риб, медузи. Малює в тому ж полотні й тому ж циклі, що й ocean.js */
(()=>{
const mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},rnd=(a,b)=>a+Math.random()*(b-a),TAN=Math.tan(.4);
let gl,G=null,W=1,H=1;
const NOISE=`float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
 float w(vec2 p){float a=0.,q=.5;for(int i=0;i<3;i++){a+=q*n(p);p=p*2.1+7.;q*=.5;}return a;}`;
const V_BODY=`attribute vec3 p,n;attribute float k;uniform mat4 uP,uM;uniform float uT,uLook,uBend,uAmp;varying vec3 vP,vN,vW;varying float vK;
 float off(float s){float f=1.-smoothstep(0.,.5,s);return uAmp*(.006+.085*s*s*s)*sin(uT*2.2-s*4.4)+uBend*s*s+uLook*f*f*.16;}
 void main(){float s=p.x,o=off(s),d=(off(s+.02)-off(s-.02))/.04;vec3 l=vec3(.42-s,p.y,p.z+o);vec3 nn=vec3(n.x+n.z*d,n.y,n.z-n.x*d*0.2);
 vec4 wp=uM*vec4(l,1.);vW=wp.xyz;vN=mat3(uM)*nn;vP=p;vK=k;gl_Position=uP*wp;}`;
const F_BODY=`precision highp float;varying vec3 vP,vN,vW;varying float vK;uniform float uT,uVis,uFog,uSun;${NOISE}
 void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 V=normalize(-vW);float s=vP.x,y=vP.y,az=abs(vP.z);
 float ln=mix(-.012,-.004,smoothstep(.1,.6,s))+.016*(n(vec2(s*26.,vP.z*9.))-.5)+.006*(n(vec2(s*90.,y*90.))-.5);
 float top=vK>.5?1.:mix(smoothstep(ln-.006,ln+.01,y),smoothstep(ln-.034,ln+.044,y),.72);
 vec3 al=mix(vec3(.80,.87,.90),vec3(.20,.27,.32),top);al*=.86+.28*w(vec2(s*60.,y*70.+vP.z*40.));
 if(vK<.5){float g=0.;for(int i=0;i<5;i++){float c=.222+.0135*float(i)+.05*y;g=max(g,exp(-pow((s-c)*620.,2.)));}g*=smoothstep(-.052,-.03,y)*(1.-smoothstep(.016,.034,y))*smoothstep(.03,.05,az);al*=1.-.8*g;
  float ml=-.018-.30*(.118-s)*step(s,.118);float m=exp(-pow((y-(-.030+.16*(s-.06)))*260.,2.))*smoothstep(.038,.05,s)*(1.-smoothstep(.112,.122,s));al=mix(al,vec3(.02),m*.92);
  float tt=exp(-pow((y-(-.025+.16*(s-.06)))*420.,2.))*step(.35,abs(fract(s*190.)-.5)*2.)*smoothstep(.042,.05,s)*(1.-smoothstep(.1,.11,s));al=mix(al,vec3(.9),tt*.7);
  float e=length(vec2(s-.083,y-.014));al=mix(al,vec3(.004),1.-smoothstep(.0055,.0075,e));al+=vec3(.8,.95,1.)*(1.-smoothstep(.0008,.002,length(vec2(s-.0815,y-.0162))));}
 else al=mix(al,al*.55,smoothstep(.0,1.,abs(y)*2.));
 // контактна тінь на тілі біля грудного плавця
 if(vK<.5){float cp=exp(-pow((s-.335)/.062,2.)-pow((y+.062)/.020,2.))*smoothstep(.03,.055,az);al*=1.-.55*cp;}
 float L=max(dot(N,normalize(vec3(.12,1.,.35))),0.),ca=1.-abs(w(vW.xz*1.6+vec2(uT*.2,-uT*.15))*2.-1.);
 float fr=pow(1.-abs(dot(N,V)),3.)*(.35+.65*max(N.y,0.));
 vec3 c=al*(vec3(.018,.055,.08)+vec3(.26,.58,.68)*(L*.85+.18)*uSun+vec3(.10,.25,.30)*pow(max(dot(N,V),0.),1.5));
 c+=pow(ca,8.)*L*vec3(.12,.42,.5)*uSun*top+fr*vec3(.05,.34,.44)*uSun;
 float a=exp(-max(length(vW)-3.,0.)*uFog)*uVis;gl_FragColor=vec4(c,a);}`;

const V_FISH=`attribute vec3 p,n;attribute vec4 k;uniform mat4 uP;uniform vec3 uC,uF,uS;uniform float uT,uD;varying vec3 vN,vW;varying float vY;
 void main(){vec3 o=(k.xyz-.5)*uS;o.x*=1.-.35*abs(k.y-.5);o+=vec3(.35,.14,.25)*sin(uT*(.5+k.w*.6)+k.yzx*40.);vec3 c=uC+o;vec2 d=c.xy-uF.xy;float f=uF.z*exp(-dot(d,d)*.45);c.xy+=normalize(d+.001)*f*(1.+k.w);
 float a=.28*sin(uT*.8+k.w*25.)+f*(k.x-.5)*2.,pt=.18*sin(uT*.6+k.x*30.)+f*(k.y-.5)*2.,b=.5-p.x;vec3 l=p;l.z+=sin(uT*(10.+k.w*4.)+k.w*40.+b*4.)*b*b*.22;
 l*=.15+.13*k.w;mat3 R=mat3(cos(a),0.,sin(a),0.,1.,0.,-sin(a),0.,cos(a));mat3 Q=mat3(cos(pt),sin(pt),0.,-sin(pt),cos(pt),0.,0.,0.,1.);l=R*(Q*l);vec3 nn=R*(Q*n);l.x*=uD;nn.x*=uD;
 vec3 w=c+l;vW=w;vN=nn;vY=p.y;gl_Position=uP*vec4(w,1.);}`;
const F_FISH=`precision highp float;varying vec3 vN,vW;varying float vY;uniform float uA;
 void main(){vec3 N=normalize(vN);if(N.z<0.)N=-N;float L=max(dot(N,normalize(vec3(.1,1.,.5))),0.),s=pow(max(dot(N,normalize(vec3(.25,.6,1.))),0.),14.);
 vec3 al=mix(vec3(.78,.9,.95),vec3(.10,.26,.36),smoothstep(-.05,.12,vY));vec3 c=al*(vec3(.06,.17,.23)+vec3(.25,.55,.62)*L)+s*vec3(.35,.65,.75);gl_FragColor=vec4(c,uA*exp(-max(length(vW)-3.,0.)*.07));}`;
const V_MANTA=`attribute vec3 p,n;uniform mat4 uP,uM;uniform float uT;varying vec3 vN,vW;varying float vY;
 void main(){float u=abs(p.z),f=.42*pow(u,1.6)*sin(uT*1.5-u*1.6)+.03*sin(uT*1.5+2.),d=sign(p.z)*.6*pow(u,.6)*cos(uT*1.5-u*1.6)*.6;vec3 l=p;l.y+=f;vec3 nn=normalize(n+vec3(0.,0.,-d*n.y));vec4 w=uM*vec4(l,1.);vW=w.xyz;vN=mat3(uM)*nn;vY=n.y;gl_Position=uP*w;}`;
const F_MANTA=`precision highp float;varying vec3 vN,vW;varying float vY;uniform float uA;
 void main(){vec3 N=normalize(vN),V=normalize(-vW);float L=max(N.y,0.),fr=pow(1.-abs(dot(N,V)),2.5);vec3 al=mix(vec3(.62,.74,.8),vec3(.07,.13,.18),smoothstep(-.2,.3,vY));
 vec3 c=al*(vec3(.05,.13,.18)+vec3(.25,.6,.72)*L+vec3(.06,.16,.2)*abs(dot(N,V)))+fr*vec3(.03,.26,.36);gl_FragColor=vec4(c,uA*exp(-max(length(vW)-3.,0.)*.055));}`;
const V_JELLY=`attribute vec3 p;attribute vec2 k;uniform mat4 uP;uniform vec4 uC;uniform float uT,uH;varying vec3 vN,vW;varying float vK,vU;
 void main(){float ph=sin(uT*2.1+uH),u=k.y;vec3 l=p;vK=k.x;vU=u;vec3 nn;
 if(k.x<.5){float s=1.-.20*(ph*.5+.5)*smoothstep(.2,1.,u);l.xz*=s;l.y*=1.+.14*ph;nn=normalize(vec3(p.x,p.y+.25,p.z));}
 else{float q=u*u;l.x+=sin(uT*1.5-u*5.+p.x*9.+uH)*.22*u;l.z+=cos(uT*1.2-u*4.+p.z*9.+uH)*.22*u;l.xz*=1.-.15*(ph*.5+.5)*(1.-u);nn=vec3(0.,0.,1.);}
 float tl=.18*sin(uT*.5+uH);l.xy=mat2(cos(tl),sin(tl),-sin(tl),cos(tl))*l.xy;vec3 w=uC.xyz+l*uC.w;vW=w;vN=nn;gl_Position=uP*vec4(w,1.);}`;
const F_JELLY=`precision highp float;varying vec3 vN,vW;varying float vK,vU;uniform float uA,uT,uH;
 void main(){vec3 V=normalize(-vW);float g;vec3 c;if(vK<.5){float f=1.-abs(dot(normalize(vN),V));g=.08+.85*pow(f,2.2)+.35*smoothstep(.86,1.,vU);c=mix(vec3(.25,.85,1.),vec3(.45,.45,1.),vU*.7);g+=.22*exp(-vU*vU*9.);}
 else{g=.30*(1.-vU)*(.75+.25*sin(vU*30.-uT*4.));c=mix(vec3(.3,.8,1.),vec3(.6,.4,1.),vU);}
 gl_FragColor=vec4(c*g,uA*exp(-max(length(vW)-3.,0.)*.06));}`;
const spline=(T,s,c)=>{let i=0;while(i<T.length-2&&s>T[i+1][0])i++;const a=T[Math.max(0,i-1)],b=T[i],d=T[i+1],e=T[Math.min(T.length-1,i+2)],t=(s-b[0])/(d[0]-b[0]),m=(x,y)=>y[0]===x[0]?0:(y[c]-x[c])/(y[0]-x[0])*(d[0]-b[0]),m0=m(a,d)*.9,m1=m(b,e)*.9,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*b[c]+(t3-2*t2+t)*m0+(-2*t3+3*t2)*d[c]+(t3-t2)*m1};
const sharkMesh=()=>{const P=[],N=[],K=[],I=[];
 const part=(grid,k,flip)=>{const R=grid.length,C=grid[0].length,base=P.length/3;for(const r of grid)for(const v of r){P.push(...v);N.push(0,0,0);K.push(k)}
  for(let i=0;i<R-1;i++)for(let j=0;j<C-1;j++){const a=base+i*C+j,b=a+1,c=a+C,d=c+1;for(const t of flip?[[a,b,c],[b,d,c]]:[[a,c,b],[b,c,d]]){I.push(...t);const[x,y,z]=t.map(q=>[P[q*3],P[q*3+1],P[q*3+2]]),u=[y[0]-x[0],y[1]-x[1],y[2]-x[2]],w=[z[0]-x[0],z[1]-x[1],z[2]-x[2]],m=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];for(const q of t)for(let o=0;o<3;o++)N[q*3+o]+=m[o]*(o===0?-1:1)}}
  // замкнути шов кільця
  if(k===0)for(let i=0;i<R;i++){const a=(base+i*C)*3,b=(base+i*C+C-1)*3;for(let o=0;o<3;o++)N[a+o]=N[b+o]=N[a+o]+N[b+o]}};
 //        s     верх  низ   ширина
 const T=[[0,.001,.001,.001],[.012,.014,.009,.013],[.04,.030,.024,.030],[.08,.046,.038,.047],[.13,.060,.052,.061],[.2,.075,.066,.074],[.28,.087,.078,.082],[.36,.092,.084,.083],[.44,.088,.079,.078],[.53,.075,.065,.066],[.63,.055,.047,.049],[.73,.036,.031,.032],[.82,.021,.019,.021],[.87,.015,.014,.023],[.905,.013,.012,.016],[.93,.006,.006,.005]];
 const rings=[];for(let i=0;i<=60;i++){const s=.93*Math.pow(i/60,1.15),u=Math.max(.0005,spline(T,s,1)),d=Math.max(.0005,spline(T,s,2)),w=Math.max(.0005,spline(T,s,3)),r=[];for(let j=0;j<=30;j++){const a=j/30*Math.PI*2,c=Math.cos(a),t=Math.sin(a);r.push([s,(t>0?u:d)*Math.sign(t)*Math.pow(Math.abs(t),.92),w*Math.sign(c)*Math.pow(Math.abs(c),.88)])}rings.push(r)}
 part(rings,0);
 const bz=(a,b,c,t)=>a.map((_,i)=>(1-t)*(1-t)*a[i]+2*t*(1-t)*b[i]+t*t*c[i]);
 const fin=(L,Q,nv,th)=>{for(const sg of[1,-1]){const g=[];for(let i=0;i<=12;i++){const u=i/12,l=bz(...L,u),e=bz(...Q,u),r=[];for(let j=0;j<=8;j++){const v=j/8,t=th*(1-u*.92)*Math.sin(Math.PI*Math.pow(v,.6))*sg;r.push([0,1,2].map(o=>mix(l[o],e[o],v)+nv[o]*t))}g.push(r)}part(g,1,sg<0)}};
 fin([[.375,.082,0],[.44,.15,0],[.515,.205,0]],[[.53,.066,0],[.488,.10,0],[.528,.2,0]],[0,0,1],.012);
 fin([[.865,.008,0],[.925,.06,0],[1.04,.19,0]],[[.93,0,0],[.945,.055,0],[1.05,.185,0]],[0,0,1],.009);
 fin([[.865,-.008,0],[.92,-.05,0],[.995,-.15,0]],[[.93,0,0],[.94,-.045,0],[1.003,-.146,0]],[0,0,1],.009);
 fin([[.735,.032,0],[.765,.05,0],[.795,.06,0]],[[.785,.024,0],[.775,.035,0],[.8,.058,0]],[0,0,1],.004);
 fin([[.755,-.026,0],[.785,-.045,0],[.812,-.054,0]],[[.8,-.02,0],[.79,-.032,0],[.817,-.052,0]],[0,0,1],.004);
 for(const z of[1,-1]){fin([[.268,-.045,.066*z],[.335,-.085,.19*z],[.455,-.135,.285*z]],[[.375,-.052,.062*z],[.375,-.075,.14*z],[.465,-.136,.283*z]],[0,1,0],.010);fin([[.6,-.045,.028*z],[.635,-.065,.055*z],[.665,-.08,.07*z]],[[.65,-.038,.022*z],[.648,-.055,.04*z],[.67,-.08,.068*z]],[0,1,0],.004)}
 return{P,N,K,I}};
const model=(x,y,z,ya,pi,ro,s)=>{const cy=Math.cos(ya),sy=Math.sin(ya),cp=Math.cos(pi),sp=Math.sin(pi),cr=Math.cos(ro),sr=Math.sin(ro);
 // вперед = (cos ya·cos pi, sin pi, sin ya·cos pi): ya=0 — боком, ya=π/2 — просто на глядача
 const f=[cy*cp,sp,sy*cp],r0=[-sy,0,cy],u0=[-cy*sp,cp,-sy*sp],u=u0.map((v,i)=>v*cr+r0[i]*sr),r=r0.map((v,i)=>v*cr-u0[i]*sr);return[f[0]*s,f[1]*s,f[2]*s,0,u[0]*s,u[1]*s,u[2]*s,0,r[0]*s,r[1]*s,r[2]*s,0,x,y,z,1]};


const norm=(P,I)=>{const N=new Array(P.length).fill(0);for(let i=0;i<I.length;i+=3){const t=[I[i]*3,I[i+1]*3,I[i+2]*3],[a,b,c]=t,u=[0,1,2].map(o=>P[b+o]-P[a+o]),v=[0,1,2].map(o=>P[c+o]-P[a+o]),m=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];for(const q of t)for(let o=0;o<3;o++)N[q+o]+=m[o]}for(let i=0;i<N.length;i+=3){const l=Math.hypot(N[i],N[i+1],N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l}return N};
const fishMesh=n=>{const P=[],I=[],R=7,C=8;const T=[[.5,.005],[.42,.07],[.28,.125],[.08,.145],[-.14,.105],[-.3,.05],[-.38,.03]];for(const[x,r]of T)for(let j=0;j<C;j++){const a=j/C*6.2832;P.push(x,r*Math.sin(a),r*.46*Math.cos(a))}for(let i=0;i<R-1;i++)for(let j=0;j<C;j++){const a=i*C+j,b=i*C+(j+1)%C;I.push(a,a+C,b,b,a+C,b+C)}
 const tri=(...v)=>{const o=P.length/3;P.push(...v);I.push(o,o+1,o+2)};tri(-.34,0,0,-.62,.19,0,-.5,0,0);tri(-.34,0,0,-.5,0,0,-.62,-.17,0);tri(.18,.13,0,-.06,.24,0,-.16,.1,0);tri(.02,-.14,0,-.16,-.21,0,-.18,-.09,0);tri(.16,-.03,.06,-.02,-.12,.12,.02,-.02,.05);
 const N=norm(P,I),p=[],m=[],k=[],x=[],V=P.length/3;for(let f=0;f<n;f++){const s=[Math.random(),Math.random(),Math.random(),Math.random()];p.push(...P);m.push(...N);for(let v=0;v<V;v++)k.push(...s);for(const q of I)x.push(q+f*V)}return{p,m,k,x}};
const mantaMesh=()=>{const P=[],I=[];for(const sg of[1,-1]){const o=P.length/3;for(let i=0;i<=28;i++){const z=-1+i/14,u=Math.abs(z),le=.42-.5*Math.pow(u,1.7)-.04*Math.exp(-u*u*60),te=-.34+.30*Math.pow(u,.8)-.42*Math.pow(u,3);for(let j=0;j<=10;j++){const v=j/10,x=mix(le,u>.98?le-.02:Math.min(te,le-.03),v);P.push(x,sg*.11*Math.pow(1-u,1.3)*Math.pow(Math.sin(Math.PI*Math.pow(v,.75)),.8),z*1.0)}}for(let i=0;i<28;i++)for(let j=0;j<10;j++){const a=o+i*11+j,c=a+11;sg>0?I.push(a,a+1,c,a+1,c+1,c):I.push(a,c,a+1,a+1,c,c+1)}}
 const q=(a,b,c,d)=>{const o=P.length/3;P.push(...a,...b,...c,...d);I.push(o,o+1,o+2,o,o+2,o+3)};for(const s of[1,-1])q([.36,0,.1*s],[.58,-.05,.15*s],[.57,-.09,.11*s],[.34,-.04,.06*s]);q([-.3,.015,.015],[-1.25,0,.003],[-1.25,0,-.003],[-.3,.015,-.015]);q([-.3,.02,0],[-1.25,.004,0],[-1.25,-.004,0],[-.3,-.02,0]);return{P,I,N:norm(P,I)}};
const jellyMesh=()=>{const P=[],K=[],I=[],R=14,C=24;for(let i=0;i<=R;i++){const u=i/R,a=u*1.75,r=.5*Math.sin(Math.min(a,1.571))*(a>1.571?1-.18*(a-1.571)/.18*.3:1),y=.42*Math.cos(a);for(let j=0;j<=C;j++){const t=j/C*6.2832,w=1+.05*u*u*Math.cos(t*8);P.push(r*w*Math.cos(t),y,r*w*Math.sin(t));K.push(0,u)}}for(let i=0;i<R;i++)for(let j=0;j<C;j++){const a=i*(C+1)+j,c=a+C+1;I.push(a,c,a+1,a+1,c,c+1)}
 const rib=(x,z,len,w)=>{const o=P.length/3;for(let i=0;i<=20;i++){const u=i/20,q=w*(1-u*.8)*(1+.5*Math.sin(u*22));for(const s of[-1,1]){P.push(x+s*q,-.03-u*len,z);K.push(1,u)}}for(let i=0;i<20;i++){const a=o+i*2;I.push(a,a+2,a+1,a+1,a+2,a+3)}};
 for(let i=0;i<12;i++){const t=i/12*6.2832;rib(.43*Math.cos(t),.43*Math.sin(t),rnd(1.1,1.9),.008)}for(let i=0;i<5;i++){const t=i/5*6.2832;rib(.13*Math.cos(t),.13*Math.sin(t),1.0,.05)}return{P,K,I}};
const persp=()=>{const f=1/TAN,n=.1,z=60;return[f/(W/H),0,0,0,0,f,0,0,0,0,(z+n)/(n-z),-1,0,0,2*z*n/(n-z),0]},hw=z=>TAN*z*W/H;
const draw=(m,set,solid)=>{gl.useProgram(m.pr.p);for(let i=0;i<8;i++)gl.disableVertexAttribArray(i);for(const[l,b,s]of m.at){if(l<0)continue;gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,0,0)}set(m.pr.U);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.i);const go=()=>gl.drawElements(gl.TRIANGLES,m.c,gl.UNSIGNED_SHORT,0);if(solid){gl.colorMask(false,false,false,false);go();gl.colorMask(true,true,true,true)}go()};
const init=g=>{gl=g;try{
 const mk=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
 const prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,mk(gl.VERTEX_SHADER,v));gl.attachShader(p,mk(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const U={},A={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;U[n]=gl.getUniformLocation(p,n)}for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_ATTRIBUTES);i++){const n=gl.getActiveAttrib(p,i).name;A[n]=gl.getAttribLocation(p,n)}return{p,U,A}};
 const buf=(d,t=gl.ARRAY_BUFFER)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,t===gl.ARRAY_BUFFER?new Float32Array(d):new Uint16Array(d),gl.STATIC_DRAW);return b},mesh=(pr,at,I)=>({pr,at:Object.entries(at).map(([n,[d,s]])=>[pr.A[n]??-1,buf(d),s]),i:buf(I,gl.ELEMENT_ARRAY_BUFFER),c:I.length});
 const s=sharkMesh(),f=fishMesh(innerWidth<700?46:90),m=mantaMesh(),j=jellyMesh();
 G={shark:mesh(prog(V_BODY,F_BODY),{p:[s.P,3],n:[s.N,3],k:[s.K,1]},s.I),fish:mesh(prog(V_FISH,F_FISH),{p:[f.p,3],n:[f.m,3],k:[f.k,4]},f.x),manta:mesh(prog(V_MANTA,F_MANTA),{p:[m.P,3],n:[m.N,3]},m.I),jelly:mesh(prog(V_JELLY,F_JELLY),{p:[j.P,3],k:[j.K,2]},j.I)}
 }catch(e){console.warn('Life:',e.message);G=null}};
/* ---------- поведінка ---------- */
let sh=null,ma=null,wait=2.5,waitM=6,acc=0,dir=1,dirM=-1,sw=0,sv=0,ph=0,scare=0,fv=[0,0];
const schools=[{x:-9,y:-1.5,z:7,d:1,v:.55},{x:8,y:1.1,z:9.5,d:-1,v:.42}],jel=Array.from({length:6},(_,i)=>({s:i%2?1:-1,l:rnd(.72,1.05),z:rnd(5,9),y:rnd(-4,4),r:rnd(.6,1.25),h:rnd(0,6),v:rnd(.14,.26)}));
window.Life={init,get ok(){return!!G},get busy(){return!!sh},scare(x=0,y=0){scare=1;fv=[x,y]},
 // o: t, dt — секунди; fr — екранів від початку; depth 0…1; mx,my — курсор −.5…5; dy — прокрутка за кадр у px; hide — форма у фокусі
 frame(o){if(!G)return;W=o.W;H=o.H;const dt=Math.min(o.dt,.05);sv+=(Math.abs(o.dy)/Math.max(dt,.008)/H-sv)*.08;sv=Math.min(sv,6);ph+=dt*(1+Math.min(1.2,sv*.5));scare*=Math.pow(.22,dt);sw+=((o.hide?.06:1)-sw)*.05;
  const sea=ss(.55,1,o.fr),P=persp(),lift=o.dy/H*2*TAN,par=W<H;
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);
  const cur=z=>[o.mx*2*hw(z),o.my*2*TAN*z];
  // манта
  if(sea>.02&&o.depth<.85){if(!ma){if((waitM-=dt)<0){dirM=-dirM;const z=rnd(8,10);ma={z,x:-dirM*(hw(z)+2.6),y:rnd(.3,1.9),d:dirM}}}}
  if(ma){ma.x+=ma.d*dt*(.75+sv*.25);ma.y+=lift*.35*ma.z*.3;const a=sea*sw*(1-ss(.7,.9,o.depth));if(ma.x*ma.d>hw(ma.z)+2.6||Math.abs(ma.y)>TAN*ma.z+2){ma=null;waitM=rnd(9,16)}else if(a>.01)draw(G.manta,u=>{gl.uniformMatrix4fv(u.uP,false,P);gl.uniformMatrix4fv(u.uM,false,model(ma.x,ma.y+.15*Math.sin(o.t*.4),-ma.z,ma.d>0?.35:Math.PI-.35,.1*Math.sin(o.t*.5),.5*ma.d,1.9));gl.uniform1f(u.uT,ph);gl.uniform1f(u.uA,a*.95)},true)}
  // зграї: на першому екрані пливуть перед акулою, тікають від курсора й від укусу
  const fa=(1-ss(.5,.78,o.depth))*sw;for(const[i,s]of schools.entries()){s.x+=s.d*dt*(s.v+sv*.2+scare*2.2);s.y+=lift*s.z*(o.fr>1?.45:.15);const lim=hw(s.z)+3.2,top=TAN*s.z*.95;if(s.x*s.d>lim){s.x=-s.d*lim;s.y=rnd(-.62,.62)*top}if(o.fr>1){if(s.y>top+1.4)s.y=-top-1.2;if(s.y<-top-1.4)s.y=top+1.2}else s.y=mix(s.y,Math.max(-top*.8,Math.min(top*.6,s.y)),.05);const a=fa*(i&&o.fr<.6?0:1);if(a<.01)continue;const c=scare>.15?[fv[0]*s.z,fv[1]*s.z,scare*2.6]:[...cur(s.z),Math.hypot(o.mx,o.my)<.001?0:.9];
   if(sh&&scare<.15&&Math.abs(sh.z-s.z)<2.5){c[0]=sh.x+sh.d*1.6;c[1]=sh.y;c[2]=1.5}
   draw(G.fish,u=>{gl.uniformMatrix4fv(u.uP,false,P);gl.uniform3f(u.uC,s.x,s.y+.2*Math.sin(o.t*.35+i),-s.z);gl.uniform3f(u.uF,...c);gl.uniform3f(u.uS,par?2.6:4.2,par?1.3:1.7,2);gl.uniform1f(u.uT,ph);gl.uniform1f(u.uD,s.d);gl.uniform1f(u.uA,a)},true)}
  // акула пропливає: за таймером і щоразу, коли прогортали понад екран
  acc+=Math.abs(o.dy)/H;wait-=dt;if(!sh&&sea>.4&&(wait<0||acc>1.1&&wait<9)){dir=-dir;acc=0;const z=(par?8:rnd(6.2,8.4));sh={z,d:dir,x:-dir*(hw(z)+3.3),y:rnd(-.9,.75),b:0}}
  if(sh){sh.x+=sh.d*dt*(1.35+Math.min(2.4,sv*.9));sh.y+=lift*sh.z*.10;const lim=hw(sh.z)+3.3,p=sh.x*sh.d/lim,tu=ss(-.8,.05,p)*(1-ss(.25,.95,p)),yw=.08+.62*tu,sway=Math.sin(ph*1.1);
   sh.z-=dt*.16*tu;const a=sea*sw*ss(-1,-.85,p);if(p>1||Math.abs(sh.y)>TAN*sh.z+1.6){sh=null;wait=rnd(8,14);acc=0}else if(a>.01)draw(G.shark,u=>{gl.uniformMatrix4fv(u.uP,false,P);gl.uniformMatrix4fv(u.uM,false,model(sh.x,sh.y+.1*sway,-sh.z,sh.d>0?yw:Math.PI-yw,.06*Math.sin(ph*.5),(.12*tu+.04*sway)*sh.d,5.2));gl.uniform1f(u.uT,ph*1.25);gl.uniform1f(u.uLook,sh.d*tu*1.1);gl.uniform1f(u.uBend,-sh.d*.08*tu);gl.uniform1f(u.uAmp,1.15);gl.uniform1f(u.uVis,a);gl.uniform1f(u.uFog,.05);gl.uniform1f(u.uSun,mix(1.6,.95,ss(.1,.9,o.depth)))},true)}
  // медузи в глибині
  const ja=ss(.28,.5,o.depth)*sw;if(ja>.01){gl.depthMask(false);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);for(const j of jel){const top=TAN*j.z+1.6;j.y+=dt*j.v*(1+.8*Math.max(0,Math.sin(o.t*2.1+j.h)))+lift*j.z*.5;if(j.y>top+j.r)j.y=-top-.3;if(j.y<-top-j.r*1.5)j.y=top;draw(G.jelly,u=>{gl.uniformMatrix4fv(u.uP,false,P);gl.uniform4f(u.uC,j.s*j.l*hw(j.z)+.3*Math.sin(o.t*.2+j.h),j.y,-j.z,j.r);gl.uniform1f(u.uT,o.t%1000);gl.uniform1f(u.uH,j.h);gl.uniform1f(u.uA,ja*.6)})}gl.depthMask(true)}
  gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND)}};
})();
