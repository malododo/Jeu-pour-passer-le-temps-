/* Rendu three.js : remplace l'ancien moteur WebGL en gardant la même interface (E.mesh, E.inst, E.render…).
   Matériaux PBR, éclairage d'environnement calculé depuis le ciel, ombres douces, bloom, occlusion ambiante. */
'use strict';
window.installThree=function(){
const T=window.THREE,A=window.THREE_ADDONS;
const U3={uNight:{value:0},uSnow:{value:0},uAut:{value:0},uTime:{value:0},uWet:{value:0}};
const NOISE=`float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}`;
const VARS=`varying vec3 vC3;varying float vA3;varying vec3 vW3;varying vec3 vL3;varying vec3 vLN3;flat varying vec3 vT3;varying vec3 vH3;varying vec3 vWN3;`;
const SEG1=`
 if(uMode==1){float d1=vn(vW.xz*.05),d2=vn(vW.xz*.23),d3=vn(vW.xz*1.1),d4=vn(vW.xz*4.3);c*=.8+(d1*.45+d2*.3+d3*.25)*.42;
  float dry=smoothstep(.58,.85,vn(vW.xz*.011+7.));c=mix(c,c*vec3(1.12,1.02,.72),dry*.4);c*=.9+.2*d4;
  float sl=1.-n.y;vec3 rock=pow(vec3(.5,.47,.42),vec3(2.2))*(.7+.55*vn(vec2(vW.x+vW.z,vW.y*2.6)*.4));c=mix(c,rock,smoothstep(.2,.4,sl+(d3-.5)*.14));
  float beach=1.-smoothstep(.25,1.1,vW.y+(d2-.5)*.6);c=mix(c,pow(vec3(.8,.74,.57),vec3(2.2))*(.9+.2*d4),beach*(1.-smoothstep(.3,.5,sl)));if(vW.y<.1)c*=.62;
  float hb=vn(vW.xz*.7),bx=vn(vW.xz*.7+vec2(.45,0.))-hb,bz=vn(vW.xz*.7+vec2(0.,.45))-hb;n=normalize(n+vec3(-bx,0.,-bz)*.8);}
 if(uMode==6){c*=.82+.36*vn(vW.xz*1.7+vW.y*1.3);c*=.75+.25*smoothstep(1.,6.,vW.y-vT.y);}

 if(uAut>0.&&(uMode==0||uMode==6)){float gd=vC.g-max(vC.r,vC.b);if(gd>.05){float h=hs(floor(vT.xz*.21)+floor(vW.xz*.05));vec3 au=pow(mix(vec3(.82,.36,.1),vec3(.93,.7,.18),h),vec3(2.2));c=mix(c,au*(.35+length(c)*1.6),uAut*smoothstep(.05,.14,gd)*(.55+.45*h));}}
 if(uAut>0.&&uMode==1)c*=mix(vec3(1.),vec3(1.12,.98,.72),uAut*.45);
 if(uSnow>0.&&(uMode==1||uMode==0||uMode==4||uMode==5||uMode==6)&&n.y>.55&&vW.y>.6){float k=smoothstep(.55,.85,n.y)*uSnow*(.75+.25*vn(vW.xz*.3));c=mix(c,vec3(.92,.94,.97),k);}
`,SEG2=` if(uMode==4&&abs(vLN.y)<.5){bool sx=abs(vLN.x)>.5;float u=sx?vL.z:vL.x,y=vL.y,hw=sx?vH.z:vH.x;vec3 gl=mix(vec3(.05,.07,.1),vec3(.32,.4,.48),clamp(fract(y/3.1)*.6+.2,0.,1.));
  float th=hs(vT.xz*.013+vec2(3.1,7.7));vec3 SH=th<.25?vec3(.28,.42,.3):th<.45?vec3(.45,.55,.62):th<.6?vec3(.55,.24,.18):th<.8?vec3(.86,.85,.8):vec3(.3,.36,.5);
  float wl=step(.62,hs(floor(vec2((u+hw)/2.7,y/3.1))+floor(vT.xz*.37)));bool front=vLN.z>.5;
  float ao=.72+.28*smoothstep(0.,2.2,y);float grime=.94+.06*vn(vec2((u+vT.x)*1.7,y*.25));
  if(vA>.75){
   float Nb=max(1.,floor(hw*2./2.7+.35)),sp=hw*2./Nb,bu=(u+hw)/sp,fu=fract(bu),bi=floor(bu),fv=fract(y/3.1),fl=floor(y/3.1);bool door=front&&bi==floor(Nb*.5)&&y<2.6;
   if(vA>.995){ // maison : volets, encadrements, porte, soubassement
    if(y<.65)c*=.7;
    else if(door){if(fu>.3&&fu<.7&&y<2.35)c=vec3(.2,.12,.07)*(fu>.49&&fu<.51?.6:1.);else if(fu>.26&&fu<.74&&y<2.5)c*=1.15;}
    else if(y>.8&&fv>.28&&fv<.8){if(fu>.32&&fu<.68){c=(fu<.345||fu>.655||fv<.3||fv>.78||abs(fv-.6)<.012||abs(fu-.5)<.01)?vec3(.85,.84,.8):gl;gz=1.;if(fu>.345&&fu<.655&&fv>.3&&fv<.78)em=wl;}else if(fu>.17&&fu<.83)c=SH*(.85+.15*step(.5,fract(fv*14.)));}
    else if(y>.8&&fu>.3&&fu<.7&&fv>.24&&fv<.84)c*=1.12;}
   else if(vA>.985){ // haussmannien
    if(y<4.){c*=.86+.14*step(.12,fract(y*2.));if(fu>.25&&fu<.75&&y>.3&&y<3.4){c=door?vec3(.18,.14,.1):mix(gl,vec3(.5,.42,.3),.2);em=door?0.:1.;}}
    else{float yy=y-4.,fv2=fract(yy/3.1),fl2=floor(yy/3.1);if(fv2<.06)c*=.82;
     if(fu>.3&&fu<.7&&fv2>.12&&fv2<.86){c=(fu<.32||fu>.68||abs(fu-.5)<.012)?vec3(.86,.84,.78):gl;gz=1.;em=wl;}else if(fu>.26&&fu<.74&&fv2>.08&&fv2<.9)c*=1.1;
     if((fl2==1.||fl2==4.)&&fv2>.1&&fv2<.3&&fu>.2&&fu<.8)c=mix(vec3(.08,.09,.1),c,step(.5,fract(fu*30.))*.6);}}
   else if(vA>.975){ // commerce
    if(y<3.3){float g2=fract((u+hw)/4.2);if(y>.25&&y<2.7&&g2>.12&&g2<.88){{gz=1.;c=mix(gl,vec3(.55,.45,.3),.15);}em=1.;}else if(y<.25)c*=.6;}
    else if(fu>.32&&fu<.68&&fv>.28&&fv<.8){c=gl;gz=1.;em=wl;}else if(fu>.18&&fu<.82&&fv>.28&&fv<.8)c=SH;}
   else if(vA>.955){ // colombages
    vec3 bm=vec3(.25,.16,.1);if(y<.7)c*=.68;
    else{bool win=fu>.36&&fu<.64&&fv>.32&&fv<.74&&y>.8;if(win){c=gl;gz=1.;em=wl;}
     else if(fu<.06||fu>.94||fv<.07||fv>.95||(mod(bi+fl,2.)<1.&&abs((fu-.5)-(fv-.5)*.75)<.05&&!(fu>.3&&fu<.7&&fv>.26&&fv<.8)))c=bm;}}
   else if(vA>.935){ // brique, chaînages et linteaux
    c*=.9+.1*step(.14,fract(y*4.))*step(.06,fract((u+hw)*2.+step(.5,fract(y*2.))*.5));
    if(hw-abs(u)<.55&&fract(y/1.)<.5)c=vec3(.86,.82,.74);
    if(y<.6)c*=.75;
    else if(door){if(fu>.3&&fu<.7&&y<2.35)c=vec3(.22,.15,.1);}
    else if(y>.8&&fu>.32&&fu<.68&&fv>.28&&fv<.78){c=(abs(fu-.5)<.012)?vec3(.85,.84,.8):gl;gz=1.;em=wl;}
    else if(y>.8&&fu>.28&&fu<.72&&fv>.78&&fv<.86)c=vec3(.88,.84,.76);}
   else if(vA>.85){if(y>.6&&fv>.32&&fv<.82){{gz=1.;c=mix(gl,vec3(.45,.55,.6),.25);}em=wl*step(.3,hs(floor(vec2(u/3.,y/3.1)+vT.xz*.07)));}else if(fv<.05)c*=.9;}
   else{float fu6=fract((u+40.)/6.),fv5=fract(y/5.);if(y>1.&&fu6>.15&&fu6<.85&&fv5>.25&&fv5<.7){gz=1.;c=mix(gl,vec3(.5,.6,.55),.3);}}
   c*=grime;}
  c*=ao;}
 if(uMode==0&&vC.r>.99&&abs(vC.g-.949)<.012&&abs(vC.b-.702)<.014)em=uNight>.05?3.5:0.;
 if(uMode==5){float tr=fract(vW.y*2.4+vn(vW.xz*.5)*.3);c*=mix(.8,1.04,smoothstep(0.,.3,tr))*(.88+.16*vn(vW.xz*.9+vT.xz));}
`;
function patch(sh){Object.assign(sh.uniforms,U3);sh.uniforms.uMode=this.userData.uMode;
 sh.vertexShader=sh.vertexShader.replace('#include <common>',`#include <common>
attribute vec4 aC;
#ifdef USE_INSTANCING
attribute vec4 iC;
#endif
uniform float uTime;uniform int uMode;
${VARS}`).replace('#include <begin_vertex>',`#include <begin_vertex>
mat4 IM3=mat4(1.);vec4 ic3=vec4(1.);
#ifdef USE_INSTANCING
IM3=instanceMatrix;ic3=iC;
#endif
vec3 sc3=vec3(length(IM3[0].xyz),length(IM3[1].xyz),length(IM3[2].xyz));
vC3=mix(aC.rgb,aC.rgb*ic3.rgb,aC.a);vA3=ic3.a;vL3=position*sc3;vLN3=normal;vT3=IM3[3].xyz;vH3=.5*sc3;
if(uMode==6&&position.y>1.){float k=(position.y-1.)*(position.y-1.)*.0075,s=sin(uTime*1.3+IM3[3].x*.031+IM3[3].z*.017)+.45*sin(uTime*2.7+IM3[3].z*.05);transformed.xz+=vec2(s,s*.55+.3)*k;}
vW3=(modelMatrix*IM3*vec4(transformed,1.)).xyz;vWN3=mat3(modelMatrix*IM3)*normal;`);
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
uniform float uNight,uSnow,uAut,uTime,uWet;uniform int uMode;
${VARS}
${NOISE}
float gz3=0.,em3=0.;vec3 nW3=vec3(0.,1.,0.);`).replace('#include <color_fragment>',`#include <color_fragment>
{vec3 vC=vC3,vW=vW3,vL=vL3,vLN=vLN3,vT=vT3,vH=vH3;float vA=vA3;vec3 n=dot(vWN3,vWN3)>1e-10?normalize(vWN3):vec3(0.,1.,0.);vec3 vv=normalize(cameraPosition-vW);if(dot(n,vv)<0.&&uMode!=1)n=-n;vec3 c=pow(max(vC,vec3(0.)),vec3(2.2));float gz=0.,em=0.;
${SEG1}
${SEG2}
 gz3=gz;em3=em;nW3=n;diffuseColor.rgb=c;if(uMode==3)diffuseColor.a*=vA;}`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
if(uMode==1)normal=normalize((viewMatrix*vec4(nW3,0.)).xyz);`).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
roughnessFactor=gz3>0.?.1:uMode==1?mix(.97,.35,uWet):uMode==5?.8:uMode==4?.9:uMode==6?.92:.55;`).replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
metalnessFactor=gz3>0.?.1:0.;`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
totalEmissiveRadiance+=vec3(1.,.55,.2)*em3*uNight*1.4;`)}
function stdMat(mode){const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.8,metalness:0,side:T.DoubleSide,transparent:mode===3,depthWrite:mode!==3});m.userData.uMode={value:mode};m.onBeforeCompile=patch;m.customProgramCacheKey=()=>'ldh3';return m}
/* ---------- eau ---------- */
function waterMat(){return new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:Object.assign({uSun:{value:new T.Vector3()},uSunC:{value:new T.Vector3()},uFogC:{value:new T.Vector3()},uZen:{value:new T.Vector3()},uAmbS:{value:new T.Vector3()},uAmbG:{value:new T.Vector3()},uHm:{value:null},uMapS:{value:new T.Vector2(1,1)},uFogD:{value:3000}},U3),
 vertexShader:`varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`uniform vec3 uSun,uSunC,uFogC,uZen,uAmbS,uAmbG;uniform sampler2D uHm;uniform vec2 uMapS;uniform float uTime,uFogD;varying vec3 vW;
${NOISE}
vec3 skyc(vec3 d){float h=max(d.y,0.);vec3 hz=pow(uFogC,vec3(2.2)),zn=pow(uZen,vec3(2.2));vec3 c=mix(hz,zn,pow(h,.5));float s=max(dot(d,uSun),0.);c+=uSunC*(pow(s,10.)*.06+pow(s,300.)*.9);if(d.y<0.)c=hz*.7;return c;}
void main(){vec3 vv=normalize(cameraPosition-vW);vec2 p=vW.xz;float t=uTime,th=texture2D(uHm,p/uMapS).r,depth=max(0.,vW.y-th);
 float e1=vn(p*.045+t*vec2(.05,.03)),e2=vn(p*.19-t*vec2(.09,.05)),e3=vn(p*.8+t*.35),f1=vn(p*.045+31.-t*vec2(.03,.05)),f2=vn(p*.19+57.+t*vec2(.05,.1)),f3=vn(p*.8+83.-t*.35);
 vec3 nn=normalize(vec3((e1-.5)*.45+(e2-.5)*.25+(e3-.5)*.12,1.,(f1-.5)*.45+(f2-.5)*.25+(f3-.5)*.12));
 float fr=.02+.98*pow(1.-max(dot(nn,vv),0.),5.);vec3 sky=skyc(reflect(-vv,nn));
 vec3 wc=mix(pow(vec3(.2,.55,.52),vec3(2.2)),pow(vec3(.025,.11,.17),vec3(2.2)),1.-exp(-depth*.16));vec3 amb=mix(uAmbG,uAmbS,.8);
 vec3 hh=normalize(vv+uSun);float sp=pow(max(dot(nn,hh),0.),260.);
 vec3 col=mix(wc*(amb*.8+uSunC*.3),sky,fr*.85)+uSunC*sp*5.;
 float fm=(1.-smoothstep(.05,.7,depth))*smoothstep(.45,.85,vn(p*.4+t*.25)*.55+vn(p*1.6-t*.45)*.45+(.6-depth)*.3);
 col=mix(col,pow(vec3(.9,.93,.95),vec3(2.2))*(amb+uSunC*.7),fm*.75);
 float a=max(mix(.55,.94,smoothstep(0.,2.5,depth)),fm*.9);
 float dist=length(cameraPosition-vW),f=clamp(1.-exp(-pow(dist/uFogD,2.)),0.,1.);col=mix(col,pow(uFogC,vec3(2.2)),f);
 gl_FragColor=vec4(col,a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`})}
/* ---------- ciel ---------- */
function skyMat(){return new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,uniforms:Object.assign({uSun:{value:new T.Vector3()},uSunC:{value:new T.Vector3()},uHor:{value:new T.Vector3()},uZen:{value:new T.Vector3()},uCloud:{value:.3}},U3),
 vertexShader:`varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;gl_Position.z=gl_Position.w*.99999;}`,
 fragmentShader:`uniform vec3 uSun,uSunC,uHor,uZen;uniform float uTime,uNight,uCloud;varying vec3 vW;
${NOISE}
float fbm(vec2 p){float a=.5,r=0.;for(int i=0;i<5;i++){r+=a*vn(p);p=p*2.03+vec2(17.3,9.1);a*=.5;}return r;}
void main(){vec3 d=normalize(vW-cameraPosition);float h=max(d.y,0.);vec3 hz=pow(uHor,vec3(2.2)),zn=pow(uZen,vec3(2.2));vec3 c=mix(hz,zn,pow(h,.5));float s=max(dot(d,uSun),0.);
 c+=uSunC*(pow(s,6.)*.05+pow(s,60.)*.18);c+=uSunC*smoothstep(.9994,.9997,s)*14.;
 if(d.y>0.){vec2 cp=d.xz/(d.y+.12)*900.+uTime*vec2(9.,3.);float f=fbm(cp*.0011)*.75+fbm(cp*.004)*.25,cov=uCloud;
  float cl=smoothstep(1.-cov*.85-.12,1.-cov*.85+.18,f)*smoothstep(0.,.18,d.y);float lit=clamp(.55+(fbm(cp*.0011+uSun.xz*.6)-f)*2.2,0.,1.);
  vec3 base=mix(hz,zn,.3)*.85;vec3 cc=mix(base*.75,uSunC*.55+hz*.6,lit)*(1.-uNight*.85);cc+=uSunC*pow(s,8.)*.35*lit;c=mix(c,cc,cl*.92);
  if(uNight>0.){vec2 g=floor(d.xz/(d.y+.3)*260.);c+=vec3(step(.9965,hs(g))*hs(g+3.)*uNight*(1.-cl)*3.);}}
 else c=hz*mix(1.,.75,min(1.,-d.y*5.));
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`})}
const GRADE={uniforms:{tDiffuse:{value:null},sat:{value:1.12},night:{value:0}},vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform sampler2D tDiffuse;uniform float sat,night;varying vec2 vUv;void main(){vec3 c=texture2D(tDiffuse,vUv).rgb;float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,sat);c=mix(c,c*c*(3.-2.*c),.18);c*=mix(vec3(1.02,1.,.97),vec3(.93,.97,1.07),night);vec2 q=vUv-.5;c*=1.-dot(q,q)*.36;gl_FragColor=vec4(c,1.);}`};

Object.assign(E,{
 init(cv){this.cv=cv;let r;try{r=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance',stencil:false})}catch(e){return false}
  if(!r.capabilities.isWebGL2)return false;this.r=r;r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.setClearColor(0x9fb8cc);
  const S=this.scene=new T.Scene();this.cam3=new T.PerspectiveCamera(45,1,1,10000);
  this.sunL=new T.DirectionalLight(0xffffff,3);this.sunL.castShadow=true;this.sunL.shadow.mapSize.set(2048,2048);this.sunL.shadow.bias=-.0004;this.sunL.shadow.normalBias=.6;this.sunL.shadow.radius=2.5;S.add(this.sunL);S.add(this.sunL.target);
  this.hemi=new T.HemisphereLight(0xbcd0e0,0x5a5040,1);S.add(this.hemi);S.fog=new T.FogExp2(0xbcd0e0,.0003);
  this.skyM=skyMat();this.skyMesh=new T.Mesh(new T.SphereGeometry(1,32,16),this.skyM);this.skyMesh.frustumCulled=false;this.skyMesh.renderOrder=-1000;S.add(this.skyMesh);
  this.envScene=new T.Scene();this.envSky=new T.Mesh(new T.SphereGeometry(50,32,16),this.skyM);this.envScene.add(this.envSky);this.pmrem=new T.PMREMGenerator(r);this.envT=-99;
  this.mats={};for(const k of[0,1,3,4,5,6])this.mats[k]=stdMat(k);this.mats[2]=waterMat();
  this.hm=new T.DataTexture(new Uint16Array([T.DataUtils.toHalfFloat(-10)]),1,1,T.RedFormat,T.HalfFloatType);this.hm.needsUpdate=true;this.mapS=[1,1];
  this.live=new Set();this.cbf=true;this.postOk=true;
  const s=[.55,.62,.45],l=Math.hypot(...s);this.sun=s.map(v=>v/l);return true},
 resize(){const d=this.dpr=Math.min(this.maxDpr||1.6,window.devicePixelRatio||1);this.W=innerWidth;this.H=innerHeight;this.r.setPixelRatio(d);this.r.setSize(this.W,this.H,false);this.cv.width=Math.round(this.W*d);this.cv.height=Math.round(this.H*d);this.compKey=null},
 setHeightMap(H,nx,nz,w,d){const a=new Uint16Array(H.length);for(let i=0;i<H.length;i++)a[i]=T.DataUtils.toHalfFloat(Math.max(-60000,Math.min(60000,H[i])));
  const t=new T.DataTexture(a,nx,nz,T.RedFormat,T.HalfFloatType);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;if(this.hm)this.hm.dispose();this.hm=t;this.mapS=[w,d]},
 /* ---------- maillages ---------- */
 geo(P,N,Cc,I){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('aC',new T.BufferAttribute(Cc,4));g.setIndex(new T.BufferAttribute(I,1));g.computeBoundingSphere();return g},
 mesh(g,dyn){const m={geo:this.geo(new Float32Array(g.p),new Float32Array(g.n),new Float32Array(g.c),new Uint32Array(g.i)),n:g.i.length,o3:{},icap:0,ic:0,inst:false};return m},
 meshRaw(P,N,Cc,I){return{geo:this.geo(P,N,Cc,I),n:I.length,o3:{},icap:0,ic:0,inst:false,raw:true}},
 clone(src){const g=new T.BufferGeometry();for(const k of['position','normal','aC'])g.setAttribute(k,src.geo.getAttribute(k));g.setIndex(src.geo.index);g.boundingSphere=src.geo.boundingSphere;return{geo:g,n:src.n,o3:{},icap:0,ic:0,inst:false,src}},
 free(m){if(!m)return;for(const k in m.o3){const o=m.o3[k];this.scene.remove(o);this.live.delete(o)}m.o3={};if(!m.src)m.geo.dispose()},
 update(m,g){const old=m.geo;m.geo=this.geo(new Float32Array(g.p),new Float32Array(g.n),new Float32Array(g.c),new Uint32Array(g.i));m.n=g.i.length;for(const k in m.o3)m.o3[k].geometry=m.geo;old.dispose()},
 updateArr(m,which,arr){const k={pb:'position',nb:'normal',cb:'aC'}[which];const a=m.geo.getAttribute(k);a.array.set(arr);a.needsUpdate=true},
 inst(m,cap){if(cap>m.icap||!m.im){m.icap=Math.max(cap,1);m.im=new T.InstancedBufferAttribute(new Float32Array(m.icap*16),16);m.im.setUsage(T.DynamicDrawUsage);m.icA=new T.InstancedBufferAttribute(new Float32Array(m.icap*4),4);m.icA.setUsage(T.DynamicDrawUsage);
  m.geo.setAttribute('iC',m.icA);for(const k in m.o3){const o=m.o3[k];this.scene.remove(o);this.live.delete(o)}m.o3={}}m.ic=0;m.inst=true;return m.im.array},
 put(m,mat,r,g,b,a){if(m.ic>=m.icap)return;m.im.array.set(mat,m.ic*16);const o=m.ic*4,d=m.icA.array;d[o]=r;d[o+1]=g;d[o+2]=b;d[o+3]=a;m.ic++},
 flush(m){if(!m.im)return;m.im.needsUpdate=true;m.icA.needsUpdate=true;m.inst=true},
 obj(m,mode,blend){const key=mode+(blend?'b':'');let o=m.o3[key];if(o)return o;const mat=this.mats[mode]||this.mats[0];
  if(m.inst&&m.im){o=new T.InstancedMesh(m.geo,mat,m.icap);o.instanceMatrix=m.im}else o=new T.Mesh(m.geo,mat);
  o.matrixAutoUpdate=false;o.frustumCulled=false;o.receiveShadow=mode!==2&&mode!==3;if(mode===2)o.renderOrder=5;if(mode===3)o.renderOrder=6;m.o3[key]=o;this.scene.add(o);return o},
 /* ---------- rendu ---------- */
 postSetup(){const r=this.r,key=[this.cv.width,this.cv.height,this.post,this.bloom,this.msaa,this.ssao].join();if(this.compKey===key)return;this.compKey=key;
  if(this.comp){this.comp.dispose&&this.comp.dispose();this.comp=null}if(!this.post||!A)return;
  const rt=new T.WebGLRenderTarget(this.cv.width,this.cv.height,{type:T.HalfFloatType,samples:this.msaa?4:0});const c=this.comp=new A.EffectComposer(r,rt);c.setPixelRatio(1);c.setSize(this.cv.width,this.cv.height);
  c.addPass(new A.RenderPass(this.scene,this.cam3));
  if(this.ssao&&A.GTAOPass){const g=new A.GTAOPass(this.scene,this.cam3,this.cv.width,this.cv.height);g.blendIntensity=.85;g.updateGtaoMaterial({radius:6,distanceExponent:1.5,thickness:4,scale:1,samples:12});c.addPass(g);this.gtao=g}else this.gtao=null;
  if(this.bloom){this.bloomP=new A.UnrealBloomPass(new T.Vector2(this.cv.width>>1,this.cv.height>>1),.22,.5,1.05);c.addPass(this.bloomP)}
  c.addPass(new A.OutputPass());this.gradeP=new A.ShaderPass(GRADE);c.addPass(this.gradeP);if(!this.msaa&&A.SMAAPass)c.addPass(new A.SMAAPass(this.cv.width,this.cv.height))},
 render(objs){const r=this.r,S=this.scene,c=this.cam,cm=this.cam3;
  U3.uNight.value=this.night;U3.uSnow.value=this.snow;U3.uAut.value=this.aut||0;U3.uTime.value=this.time;U3.uWet.value=this.wet||0;
  const near=Math.max(1,c.dist*.02),far=c.dist*6+6000;cm.near=near;cm.far=far;cm.fov=c.fov*180/Math.PI;cm.aspect=this.W/this.H;cm.position.set(...this.eye);cm.up.set(0,1,0);cm.lookAt(c.tx,c.ty,c.tz);cm.updateProjectionMatrix();cm.updateMatrixWorld();
  // lumières
  const sc=this.sunC,mx=Math.max(sc[0],sc[1],sc[2],1e-4),sun=this.sun;this.sunL.color.setRGB(sc[0]/mx,sc[1]/mx,sc[2]/mx,T.LinearSRGBColorSpace);this.sunL.intensity=mx*Math.PI*.95;
  const tx=Math.round(c.tx/4)*4,tz=Math.round(c.tz/4)*4,s=Math.min(900,c.dist*1.15+80);this.sunL.position.set(tx+sun[0]*800,c.ty+sun[1]*800,tz+sun[2]*800);this.sunL.target.position.set(tx,c.ty,tz);this.sunL.target.updateMatrixWorld();
  const sh=this.sunL.shadow.camera;if(sh.right!==s){sh.left=-s;sh.right=s;sh.top=s;sh.bottom=-s;sh.near=100;sh.far=1700;sh.updateProjectionMatrix()}this.sunL.castShadow=!!this.shadowOn;
  const a=this.ambS,g=this.ambG;this.hemi.color.setRGB(a[0],a[1],a[2],T.LinearSRGBColorSpace);this.hemi.groundColor.setRGB(g[0],g[1],g[2],T.LinearSRGBColorSpace);this.hemi.intensity=Math.PI*.55;
  S.environmentIntensity=.45;
  S.fog.color.setRGB(this.sky[0],this.sky[1],this.sky[2],T.SRGBColorSpace);S.fog.density=1/((c.dist*3.4+1600)*(this.fogK||1));
  const su=this.skyM.uniforms;su.uSun.value.set(...sun);su.uSunC.value.set(...sc);su.uHor.value.set(...this.sky);su.uZen.value.set(...this.zen);su.uCloud.value=this.cloud==null?.3:this.cloud;
  this.skyMesh.position.copy(cm.position);this.skyMesh.scale.setScalar(far*.9);this.skyMesh.updateMatrixWorld();
  const wu=this.mats[2].uniforms;wu.uSun.value.set(...sun);wu.uSunC.value.set(...sc);wu.uFogC.value.set(...this.sky);wu.uZen.value.set(...this.zen);wu.uAmbS.value.set(...a);wu.uAmbG.value.set(...g);wu.uHm.value=this.hm;wu.uMapS.value.set(this.mapS[0],this.mapS[1]);wu.uFogD.value=(c.dist*3.4+1600)*(this.fogK||1);
  // éclairage d'environnement recalculé depuis le ciel de temps en temps
  if(this.time-this.envT>2.5||Math.abs((this.envNight??-1)-this.night)>.08){this.envT=this.time;this.envNight=this.night;const prev=this.envRT;this.envSky.updateMatrixWorld();this.envRT=this.pmrem.fromScene(this.envScene,0,.1,200);S.environment=this.envRT.texture;if(prev)prev.dispose()}
  // objets
  const seen=new Set();
  for(const o of objs){const m=o.m;if(!m||!m.n||o.show===false)continue;if(m.inst&&m.ic===0)continue;if(o.cull&&!this.vis(o.cull[0],o.cull[1],o.cull[2],o.cull[3]))continue;
   const ob=this.obj(m,o.mode||0,o.blend);if(seen.has(ob))continue;seen.add(ob);
   if(o.M)ob.matrix.fromArray(o.M);else ob.matrix.identity();ob.matrixWorld.copy(ob.matrix);
   if(ob.isInstancedMesh){ob.count=m.ic;if(ob.instanceMatrix!==m.im)ob.instanceMatrix=m.im}
   ob.castShadow=!!o.shadow&&(!o.shDist||c.dist<o.shDist);ob.visible=true}
  for(const ob of this.live)if(!seen.has(ob))ob.visible=false;this.live=seen;
  for(const ch of S.children)if(ch.isMesh&&ch!==this.skyMesh&&!seen.has(ch))ch.visible=false;
  r.toneMappingExposure=(this.exposure||.55)*(1+this.night*.3);
  this.postSetup();
  if(this.comp){if(this.gradeP){this.gradeP.uniforms.night.value=this.night;this.gradeP.uniforms.sat.value=this.sat||1.12}this.comp.render()}else r.render(S,cm)}
});
};
