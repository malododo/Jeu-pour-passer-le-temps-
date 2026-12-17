/* Ligne d'Horizon — moteur WebGL2 minimal : maillages, instances, ombres, caméra */
'use strict';
const M4={
 id(){return new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1])},
 mul(a,b,o=new Float32Array(16)){for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o},
 persp(fov,asp,n,f){const t=1/Math.tan(fov/2),o=new Float32Array(16);o[0]=t/asp;o[5]=t;o[10]=(f+n)/(n-f);o[11]=-1;o[14]=2*f*n/(n-f);return o},
 ortho(l,r,b,t,n,f){const o=new Float32Array(16);o[0]=2/(r-l);o[5]=2/(t-b);o[10]=-2/(f-n);o[12]=-(r+l)/(r-l);o[13]=-(t+b)/(t-b);o[14]=-(f+n)/(f-n);o[15]=1;return o},
 look(e,c,u){let zx=e[0]-c[0],zy=e[1]-c[1],zz=e[2]-c[2],l=Math.hypot(zx,zy,zz);zx/=l;zy/=l;zz/=l;
  let xx=u[1]*zz-u[2]*zy,xy=u[2]*zx-u[0]*zz,xz=u[0]*zy-u[1]*zx;l=Math.hypot(xx,xy,xz);xx/=l;xy/=l;xz/=l;
  const yx=zy*xz-zz*xy,yy=zz*xx-zx*xz,yz=zx*xy-zy*xx;
  return new Float32Array([xx,yx,zx,0,xy,yy,zy,0,xz,yz,zz,0,-(xx*e[0]+xy*e[1]+xz*e[2]),-(yx*e[0]+yy*e[1]+yz*e[2]),-(zx*e[0]+zy*e[1]+zz*e[2]),1])},
 inv(m){const o=new Float32Array(16),a=m;
  const b00=a[0]*a[5]-a[1]*a[4],b01=a[0]*a[6]-a[2]*a[4],b02=a[0]*a[7]-a[3]*a[4],b03=a[1]*a[6]-a[2]*a[5],b04=a[1]*a[7]-a[3]*a[5],b05=a[2]*a[7]-a[3]*a[6],
  b06=a[8]*a[13]-a[9]*a[12],b07=a[8]*a[14]-a[10]*a[12],b08=a[8]*a[15]-a[11]*a[12],b09=a[9]*a[14]-a[10]*a[13],b10=a[9]*a[15]-a[11]*a[13],b11=a[10]*a[15]-a[11]*a[14];
  let d=b00*b11-b01*b10+b02*b09+b03*b08-b04*b07+b05*b06;if(!d)return o;d=1/d;
  o[0]=(a[5]*b11-a[6]*b10+a[7]*b09)*d;o[1]=(a[2]*b10-a[1]*b11-a[3]*b09)*d;o[2]=(a[13]*b05-a[14]*b04+a[15]*b03)*d;o[3]=(a[10]*b04-a[9]*b05-a[11]*b03)*d;
  o[4]=(a[6]*b08-a[4]*b11-a[7]*b07)*d;o[5]=(a[0]*b11-a[2]*b08+a[3]*b07)*d;o[6]=(a[14]*b02-a[12]*b05-a[15]*b01)*d;o[7]=(a[8]*b05-a[10]*b02+a[11]*b01)*d;
  o[8]=(a[4]*b10-a[5]*b08+a[7]*b06)*d;o[9]=(a[1]*b08-a[0]*b10-a[3]*b06)*d;o[10]=(a[12]*b04-a[13]*b02+a[15]*b00)*d;o[11]=(a[9]*b02-a[8]*b04-a[11]*b00)*d;
  o[12]=(a[5]*b07-a[4]*b09-a[6]*b06)*d;o[13]=(a[0]*b09-a[1]*b07+a[2]*b06)*d;o[14]=(a[13]*b01-a[12]*b03-a[14]*b00)*d;o[15]=(a[8]*b03-a[9]*b01+a[10]*b00)*d;return o},
 /* translation + rotation Y + échelle */
 trs(x,y,z,ry,sx,sy,sz,o=new Float32Array(16)){const c=Math.cos(ry),s=Math.sin(ry);o[0]=c*sx;o[1]=0;o[2]=-s*sx;o[3]=0;o[4]=0;o[5]=sy;o[6]=0;o[7]=0;o[8]=s*sz;o[9]=0;o[10]=c*sz;o[11]=0;o[12]=x;o[13]=y;o[14]=z;o[15]=1;return o},
 /* repère : x local = avant (dx,dy,dz), y = haut, z = côté */
 basis(x,y,z,dx,dy,dz,s=1,o=new Float32Array(16)){let l=Math.hypot(dx,dy,dz)||1;dx/=l;dy/=l;dz/=l;
  let sx=-dz,sy=0,sz=dx;l=Math.hypot(sx,sz)||1;sx/=l;sz/=l;
  const ux=sy*dz-sz*dy,uy=sz*dx-sx*dz,uz=sx*dy-sy*dx;
  o[0]=dx*s;o[1]=dy*s;o[2]=dz*s;o[3]=0;o[4]=ux*s;o[5]=uy*s;o[6]=uz*s;o[7]=0;o[8]=sx*s;o[9]=sy*s;o[10]=sz*s;o[11]=0;o[12]=x;o[13]=y;o[14]=z;o[15]=1;return o},
 xp(m,x,y,z){return[m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]]},
 xn(m,x,y,z){const a=m[0]*x+m[4]*y+m[8]*z,b=m[1]*x+m[5]*y+m[9]*z,c=m[2]*x+m[6]*y+m[10]*z,l=Math.hypot(a,b,c)||1;return[a/l,b/l,c/l]}};

/* Couleurs : '#rrggbb' -> [r,g,b,teinte] */
function C(h,t=0){const n=parseInt(h.slice(1),16);return[(n>>16)/255,(n>>8&255)/255,(n&255)/255,t]}

/* Constructeur de géométrie */
class Geo{
 constructor(){this.p=[];this.n=[];this.c=[];this.i=[]}
 get vc(){return this.p.length/3}
 v(m,x,y,z,nx,ny,nz,c){const P=m?M4.xp(m,x,y,z):[x,y,z],N=m?M4.xn(m,nx,ny,nz):[nx,ny,nz];this.p.push(P[0],P[1],P[2]);this.n.push(N[0],N[1],N[2]);this.c.push(c[0],c[1],c[2],c[3])}
 quad(m,a,b,c,d,col){const n=Geo.nrm(a,b,c),k=this.vc;for(const q of[a,b,c,d])this.v(m,q[0],q[1],q[2],n[0],n[1],n[2],col);this.i.push(k,k+1,k+2,k,k+2,k+3)}
 tri(m,a,b,c,col){const n=Geo.nrm(a,b,c),k=this.vc;for(const q of[a,b,c])this.v(m,q[0],q[1],q[2],n[0],n[1],n[2],col);this.i.push(k,k+1,k+2)}
 static nrm(a,b,c){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=Math.hypot(x,y,z)||1;return[x/l,y/l,z/l]}
 /* boîte centrée en x,z, base en y */
 box(m,x,y,z,w,h,d,col,top){const a=x-w/2,b=x+w/2,f=z-d/2,g=z+d/2,t=y+h;const ct=top||col;
  this.quad(m,[a,t,f],[a,t,g],[b,t,g],[b,t,f],ct);this.quad(m,[a,y,g],[b,y,g],[b,t,g],[a,t,g],col);this.quad(m,[b,y,f],[a,y,f],[a,t,f],[b,t,f],col);
  this.quad(m,[b,y,g],[b,y,f],[b,t,f],[b,t,g],col);this.quad(m,[a,y,f],[a,y,g],[a,t,g],[a,t,f],col);return this}
 /* toit à deux pans, faîtage selon x */
 roof(m,x,y,z,w,h,d,col){const a=x-w/2,b=x+w/2,f=z-d/2,g=z+d/2,t=y+h;
  this.quad(m,[a,y,g],[b,y,g],[b,t,z],[a,t,z],col);this.quad(m,[b,y,f],[a,y,f],[a,t,z],[b,t,z],col);
  this.tri(m,[b,y,g],[b,y,f],[b,t,z],col);this.tri(m,[a,y,f],[a,y,g],[a,t,z],col);return this}
 /* cylindre / cône vertical : r1 en bas, r2 en haut */
 cyl(m,x,y,z,r1,r2,h,seg,col,cap=true){const k0=this.vc;
  for(let s=0;s<seg;s++){const a0=s/seg*Math.PI*2,a1=(s+1)/seg*Math.PI*2,c0=Math.cos(a0),s0=Math.sin(a0),c1=Math.cos(a1),s1=Math.sin(a1);
   const sl=(r1-r2)/h,k=this.vc;
   this.v(m,x+c0*r1,y,z+s0*r1,c0,sl,s0,col);this.v(m,x+c1*r1,y,z+s1*r1,c1,sl,s1,col);this.v(m,x+c1*r2,y+h,z+s1*r2,c1,sl,s1,col);this.v(m,x+c0*r2,y+h,z+s0*r2,c0,sl,s0,col);
   this.i.push(k,k+2,k+1,k,k+3,k+2);
   if(cap&&r2>0){const q=this.vc;this.v(m,x,y+h,z,0,1,0,col);this.v(m,x+c1*r2,y+h,z+s1*r2,0,1,0,col);this.v(m,x+c0*r2,y+h,z+s0*r2,0,1,0,col);this.i.push(q,q+1,q+2)}}return this}
 /* cylindre couché selon x */
 cylX(m,x,y,z,r,len,seg,col){const rot=new Float32Array([0,-1,0,0,1,0,0,0,0,0,1,0,x-len/2,y,z,1]);return this.cyl(m?M4.mul(m,rot):rot,0,0,0,r,r,len,seg,col)}
 /* sphère basse résolution */
 ball(m,x,y,z,r,col,seg=6){const rows=seg>>1;for(let j=0;j<rows;j++){const t0=j/rows*Math.PI,t1=(j+1)/rows*Math.PI;for(let s=0;s<seg;s++){const p0=s/seg*Math.PI*2,p1=(s+1)/seg*Math.PI*2;
   const P=(t,p)=>[x+r*Math.sin(t)*Math.cos(p),y+r*Math.cos(t),z+r*Math.sin(t)*Math.sin(p)];const N=(t,p)=>[Math.sin(t)*Math.cos(p),Math.cos(t),Math.sin(t)*Math.sin(p)];
   const k=this.vc;for(const[t,p]of[[t0,p0],[t1,p0],[t1,p1],[t0,p1]]){const q=P(t,p),n=N(t,p);this.v(m,q[0],q[1],q[2],n[0],n[1],n[2],col)}this.i.push(k,k+1,k+2,k,k+2,k+3)}}return this}
}

/* Moteur */
const E={
 gl:null,cv:null,W:1,H:1,dpr:1,time:0,
 cam:{tx:1024,ty:30,tz:768,dist:420,yaw:.6,pitch:.85,fov:.8},
 VP:null,V:null,P:null,eye:[0,0,0],sun:null,LVP:null,shadowOn:true,shSize:2048,
 sky:[.74,.83,.9],zen:[.33,.52,.78],sunC:[2.05,1.9,1.65],ambS:[.42,.52,.66],ambG:[.2,.19,.15],night:0,snow:0,
 /* heure du jour t (0 = minuit, .5 = midi) */
 setDay(t){const L=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),cl=v=>Math.max(0,Math.min(1,v));const el=Math.sin((t-.25)*Math.PI*2),az=(t-.5)*Math.PI*1.6+.9;
  const day=cl(el*3+.15),dusk=cl(1-Math.abs(el)*4)*cl(el*4+1);this.night=cl(-el*4+.15);
  const hor=L(L([.06,.08,.14],[.74,.83,.9],day),[.98,.62,.42],dusk*.75),zen=L([.02,.03,.08],[.33,.52,.78],day);this.sky=hor;this.zen=L(zen,[.32,.34,.55],dusk*.4);
  let se=Math.max(.12,Math.abs(el)),sx=Math.cos(az)*Math.sqrt(1-se*se),sz=Math.sin(az)*Math.sqrt(1-se*se);if(el<-.05){sx=-sx;sz=-sz}this.sun=[sx,se,sz];
  const sc=el>-.05?L(L([2.2,1.05,.55],[2.05,1.9,1.65],cl(el*2.5)),[0,0,0],cl(-el*10)):[.18,.22,.36];this.sunC=sc;
  this.ambS=L([.07,.09,.16],L([.42,.52,.66],[.55,.42,.42],dusk*.5),day);this.ambG=L([.03,.03,.04],[.2,.19,.15],day)},
 init(cv){
  this.cv=cv;const gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});if(!gl)return false;this.gl=gl;
  const vs=`#version 300 es
precision highp float;
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 aC;
layout(location=3) in vec4 m0;layout(location=4) in vec4 m1;layout(location=5) in vec4 m2;layout(location=6) in vec4 m3;layout(location=7) in vec4 iC;
uniform mat4 uVP,uM,uL;
out vec3 vN;out vec3 vC;out vec3 vW;out vec4 vS;out float vA;out vec3 vL;out vec3 vLN;flat out vec3 vT;out vec3 vH;
void main(){mat4 I=mat4(m0,m1,m2,m3);mat4 M=uM*I;vec4 w=M*vec4(aP,1.);vW=w.xyz;vN=mat3(M)*aN;vC=mix(aC.rgb,aC.rgb*iC.rgb,aC.a);vA=iC.a;vS=uL*w;vL=aP*vec3(length(m0.xyz),length(m1.xyz),length(m2.xyz));vLN=aN;vT=m3.xyz;vH=.5*vec3(length(m0.xyz),length(m1.xyz),length(m2.xyz));gl_Position=uVP*w;}`;
  const fs=`#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec3 vN;in vec3 vC;in vec3 vW;in vec4 vS;in float vA;in vec3 vL;in vec3 vLN;flat in vec3 vT;in vec3 vH;
uniform vec3 uSun,uSunC,uSky,uGnd,uFog,uEye;uniform float uFogD,uShOn,uTime,uTex,uNight,uSnow,uAut;uniform int uMode;uniform sampler2DShadow uSh;
out vec4 o;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float shd(){vec3 p=vS.xyz/vS.w*.5+.5;if(p.x<0.||p.x>1.||p.y<0.||p.y>1.||p.z>1.)return 1.;float s=0.;
 for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)s+=texture(uSh,vec3(p.xy+vec2(x,y)*uTex,p.z-.0012));return s/9.;}
void main(){vec3 n=normalize(vN);vec3 vv=normalize(uEye-vW);if(dot(n,vv)<0.&&uMode!=1)n=-n;vec3 c=pow(vC,vec3(2.2));
 if(uMode==1){float d=vn(vW.xz*.05)*.45+vn(vW.xz*.23)*.3+vn(vW.xz*1.1)*.25;c*=.8+d*.4;}
 float em=0.;
 if(uAut>0.&&uMode==0){float gd=vC.g-max(vC.r,vC.b);if(gd>.05){float h=hs(floor(vT.xz*.21)+floor(vW.xz*.05));vec3 au=pow(mix(vec3(.82,.36,.1),vec3(.93,.7,.18),h),vec3(2.2));c=mix(c,au*(.35+length(c)*1.6),uAut*smoothstep(.05,.14,gd)*(.55+.45*h));}}
 if(uAut>0.&&uMode==1)c*=mix(vec3(1.),vec3(1.12,.98,.72),uAut*.45);
 if(uSnow>0.&&(uMode==1||uMode==0||uMode==4||uMode==5)&&n.y>.55&&vW.y>.6){float k=smoothstep(.55,.85,n.y)*uSnow*(.75+.25*vn(vW.xz*.3));c=mix(c,vec3(.92,.94,.97),k);}
 float sh=uShOn>.5?shd():1.;
 float cl=vn(vW.xz*.0014+uTime*vec2(.010,.004))*.65+vn(vW.xz*.004-uTime*vec2(.004,.009))*.35;sh*=1.-.42*smoothstep(.52,.78,cl);
 if(uMode==4&&abs(vLN.y)<.5){bool sx=abs(vLN.x)>.5;float u=sx?vL.z:vL.x,y=vL.y,hw=sx?vH.z:vH.x;vec3 gl=mix(vec3(.05,.07,.1),vec3(.32,.4,.48),clamp(fract(y/3.1)*.6+.2,0.,1.));
  float th=hs(vT.xz*.013+vec2(3.1,7.7));vec3 SH=th<.25?vec3(.28,.42,.3):th<.45?vec3(.45,.55,.62):th<.6?vec3(.55,.24,.18):th<.8?vec3(.86,.85,.8):vec3(.3,.36,.5);
  float wl=step(.42,hs(floor(vec2((u+hw)/2.7,y/3.1))+floor(vT.xz*.37)));bool front=vLN.z>.5;
  float ao=.72+.28*smoothstep(0.,2.2,y);float grime=.94+.06*vn(vec2((u+vT.x)*1.7,y*.25));
  if(vA>.75){
   float Nb=max(1.,floor(hw*2./2.7+.35)),sp=hw*2./Nb,bu=(u+hw)/sp,fu=fract(bu),bi=floor(bu),fv=fract(y/3.1),fl=floor(y/3.1);bool door=front&&bi==floor(Nb*.5)&&y<2.6;
   if(vA>.995){ // maison : volets, encadrements, porte, soubassement
    if(y<.65)c*=.7;
    else if(door){if(fu>.3&&fu<.7&&y<2.35)c=vec3(.2,.12,.07)*(fu>.49&&fu<.51?.6:1.);else if(fu>.26&&fu<.74&&y<2.5)c*=1.15;}
    else if(y>.8&&fv>.28&&fv<.8){if(fu>.32&&fu<.68){c=(fu<.345||fu>.655||fv<.3||fv>.78||abs(fv-.6)<.012||abs(fu-.5)<.01)?vec3(.85,.84,.8):gl;if(fu>.345&&fu<.655&&fv>.3&&fv<.78)em=wl;}else if(fu>.17&&fu<.83)c=SH*(.85+.15*step(.5,fract(fv*14.)));}
    else if(y>.8&&fu>.3&&fu<.7&&fv>.24&&fv<.84)c*=1.12;}
   else if(vA>.985){ // haussmannien
    if(y<4.){c*=.86+.14*step(.12,fract(y*2.));if(fu>.25&&fu<.75&&y>.3&&y<3.4){c=door?vec3(.18,.14,.1):mix(gl,vec3(.5,.42,.3),.2);em=door?0.:1.;}}
    else{float yy=y-4.,fv2=fract(yy/3.1),fl2=floor(yy/3.1);if(fv2<.06)c*=.82;
     if(fu>.3&&fu<.7&&fv2>.12&&fv2<.86){c=(fu<.32||fu>.68||abs(fu-.5)<.012)?vec3(.86,.84,.78):gl;em=wl;}else if(fu>.26&&fu<.74&&fv2>.08&&fv2<.9)c*=1.1;
     if((fl2==1.||fl2==4.)&&fv2>.1&&fv2<.3&&fu>.2&&fu<.8)c=mix(vec3(.08,.09,.1),c,step(.5,fract(fu*30.))*.6);}}
   else if(vA>.975){ // commerce
    if(y<3.3){float g2=fract((u+hw)/4.2);if(y>.25&&y<2.7&&g2>.12&&g2<.88){c=mix(gl,vec3(.55,.45,.3),.15);em=1.;}else if(y<.25)c*=.6;}
    else if(fu>.32&&fu<.68&&fv>.28&&fv<.8){c=gl;em=wl;}else if(fu>.18&&fu<.82&&fv>.28&&fv<.8)c=SH;}
   else if(vA>.955){ // colombages
    vec3 bm=vec3(.25,.16,.1);if(y<.7)c*=.68;
    else{bool win=fu>.36&&fu<.64&&fv>.32&&fv<.74&&y>.8;if(win){c=gl;em=wl;}
     else if(fu<.06||fu>.94||fv<.07||fv>.95||(mod(bi+fl,2.)<1.&&abs((fu-.5)-(fv-.5)*.75)<.05&&!(fu>.3&&fu<.7&&fv>.26&&fv<.8)))c=bm;}}
   else if(vA>.935){ // brique, chaînages et linteaux
    c*=.9+.1*step(.14,fract(y*4.))*step(.06,fract((u+hw)*2.+step(.5,fract(y*2.))*.5));
    if(hw-abs(u)<.55&&fract(y/1.)<.5)c=vec3(.86,.82,.74);
    if(y<.6)c*=.75;
    else if(door){if(fu>.3&&fu<.7&&y<2.35)c=vec3(.22,.15,.1);}
    else if(y>.8&&fu>.32&&fu<.68&&fv>.28&&fv<.78){c=(abs(fu-.5)<.012)?vec3(.85,.84,.8):gl;em=wl;}
    else if(y>.8&&fu>.28&&fu<.72&&fv>.78&&fv<.86)c=vec3(.88,.84,.76);}
   else if(vA>.85){if(y>.6&&fv>.32&&fv<.82){c=mix(gl,vec3(.45,.55,.6),.25);em=wl*step(.3,hs(floor(vec2(u/3.,y/3.1)+vT.xz*.07)));}else if(fv<.05)c*=.9;}
   else{float fu6=fract((u+40.)/6.),fv5=fract(y/5.);if(y>1.&&fu6>.15&&fu6<.85&&fv5>.25&&fv5<.7)c=mix(gl,vec3(.5,.6,.55),.3);}
   c*=grime;}
  c*=ao;}
 if(uMode==5){float tr=fract(vW.y*2.4+vn(vW.xz*.5)*.3);c*=mix(.8,1.04,smoothstep(0.,.3,tr))*(.88+.16*vn(vW.xz*.9+vT.xz));}
 float dif=max(dot(n,uSun),0.);
 vec3 amb=mix(uGnd,uSky,n.y*.5+.5);vec3 col=c*(amb+uSunC*dif*sh);float a=1.;
 if(uMode==2){vec3 v=normalize(uEye-vW);float w1=vn(vW.xz*.07+uTime*.25)-.5,w2=vn(vW.xz*.31-uTime*.4)-.5;vec3 nn=normalize(vec3(w1*.25+w2*.12,1.,w2*.25-w1*.1));
  vec3 h=normalize(v+uSun);float sp=pow(max(dot(nn,h),0.),120.)*sh;float fr=pow(1.-max(dot(nn,v),0.),4.);
  col=mix(c*(amb+uSunC*.5*sh),pow(uSky,vec3(2.2))*1.05,fr*.7)+uSunC*sp*1.6;a=.86;}
 if(uMode==3){col=c*(amb*1.2+uSunC*.5);a=vA;}
 col+=vec3(1.,.72,.38)*em*uNight*1.6;
 col=pow(col,vec3(1./2.2));
 float dist=length(uEye-vW);float f=1.-exp(-pow(dist/uFogD,2.));col=mix(col,uFog,clamp(f,0.,1.));
 o=vec4(col,a);}`;
  const svs=`#version 300 es
layout(location=0) in vec3 aP;layout(location=3) in vec4 m0;layout(location=4) in vec4 m1;layout(location=5) in vec4 m2;layout(location=6) in vec4 m3;
uniform mat4 uL,uM;void main(){gl_Position=uL*uM*mat4(m0,m1,m2,m3)*vec4(aP,1.);}`;
  const sfs=`#version 300 es
precision mediump float;out vec4 o;void main(){o=vec4(1.);}`;
  this.prog=this.mkProg(vs,fs);this.sprog=this.mkProg(svs,sfs);
  this.skyP=this.mkProg(`#version 300 es
const vec2 P[3]=vec2[3](vec2(-1,-1),vec2(3,-1),vec2(-1,3));out vec2 vP;void main(){vP=P[gl_VertexID];gl_Position=vec4(vP,.9999,1.);}`,`#version 300 es
precision highp float;in vec2 vP;uniform mat4 uI;uniform vec3 uSun,uHor,uZen;out vec4 o;
void main(){vec4 a=uI*vec4(vP,-1.,1.),b=uI*vec4(vP,1.,1.);vec3 d=normalize(b.xyz/b.w-a.xyz/a.w);float h=max(d.y,0.);
 vec3 c=mix(uHor,uZen,pow(h,.55));float s=max(dot(d,uSun),0.);c+=vec3(1.,.85,.6)*(pow(s,400.)*1.5+pow(s,12.)*.12);if(d.y<0.)c=mix(uHor,uHor*.82,min(1.,-d.y*6.));o=vec4(c,1.);}`);
  this.skyU={uI:gl.getUniformLocation(this.skyP,'uI'),uSun:gl.getUniformLocation(this.skyP,'uSun'),uHor:gl.getUniformLocation(this.skyP,'uHor'),uZen:gl.getUniformLocation(this.skyP,'uZen')};
  this.skyVao=gl.createVertexArray();
  const u=(p,n)=>gl.getUniformLocation(p,n);this.U={};for(const n of['uVP','uM','uL','uSun','uSunC','uSky','uGnd','uFog','uEye','uFogD','uShOn','uTime','uTex','uMode','uSh','uNight','uSnow','uAut'])this.U[n]=u(this.prog,n);
  this.SU={uL:u(this.sprog,'uL'),uM:u(this.sprog,'uM')};
  // carte d'ombre
  this.shTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.shTex);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,this.shSize,this.shSize,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
  this.shFB=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.shFB);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,this.shTex,0);
  gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)this.shadowOn=false;
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  const s=[.55,.62,.45],l=Math.hypot(...s);this.sun=s.map(v=>v/l);
  gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);
  return true},
 mkProg(v,f){const gl=this.gl,p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const sh=gl.createShader(t);gl.shaderSource(sh,s);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh));gl.attachShader(p,sh)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));return p},
 resize(){const d=this.dpr=Math.min(this.maxDpr||1.6,window.devicePixelRatio||1);this.W=innerWidth;this.H=innerHeight;this.cv.width=Math.round(this.W*d);this.cv.height=Math.round(this.H*d)},
 /* maillage depuis Geo ; dyn = mise à jour fréquente */
 mesh(g,dyn){const gl=this.gl,m={vao:gl.createVertexArray(),n:g.i.length,bufs:[]};gl.bindVertexArray(m.vao);
  const U=dyn?gl.DYNAMIC_DRAW:gl.STATIC_DRAW;
  const ab=(loc,data,size)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,U);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,0,0);m.bufs.push(b);return b};
  m.pb=ab(0,new Float32Array(g.p),3);m.nb=ab(1,new Float32Array(g.n),3);m.cb=ab(2,new Float32Array(g.c),4);
  m.ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(g.i),U);
  m.it=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,m.it);gl.bufferData(gl.ARRAY_BUFFER,80,gl.DYNAMIC_DRAW);
  for(let k=0;k<5;k++){gl.vertexAttribPointer(3+k,4,gl.FLOAT,false,80,k*16);gl.vertexAttribDivisor(3+k,1)}
  m.icap=1;m.ic=0;m.idata=new Float32Array(20);
  gl.bindVertexArray(null);return m},
 meshRaw(P,N,Cc,I){const gl=this.gl,m={vao:gl.createVertexArray(),n:I.length,raw:true};gl.bindVertexArray(m.vao);
  const ab=(loc,data,size)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,0,0);return b};
  m.pb=ab(0,P,3);m.nb=ab(1,N,3);m.cb=ab(2,Cc,4);m.ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW);
  m.it=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,m.it);gl.bufferData(gl.ARRAY_BUFFER,80,gl.DYNAMIC_DRAW);for(let k=0;k<5;k++){gl.vertexAttribPointer(3+k,4,gl.FLOAT,false,80,k*16);gl.vertexAttribDivisor(3+k,1)}
  m.icap=1;m.ic=0;m.idata=new Float32Array(20);gl.bindVertexArray(null);return m},
 free(m){if(!m)return;const gl=this.gl;for(const b of[m.pb,m.nb,m.cb,m.ib,m.it])if(b)gl.deleteBuffer(b);gl.deleteVertexArray(m.vao)},
 clone(src){const gl=this.gl,m={vao:gl.createVertexArray(),n:src.n,pb:src.pb,nb:src.nb,cb:src.cb,ib:src.ib,src};gl.bindVertexArray(m.vao);
  for(const[loc,b,sz]of[[0,src.pb,3],[1,src.nb,3],[2,src.cb,4]]){gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,sz,gl.FLOAT,false,0,0)}
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,src.ib);m.it=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,m.it);gl.bufferData(gl.ARRAY_BUFFER,80,gl.DYNAMIC_DRAW);
  for(let k=0;k<5;k++){gl.vertexAttribPointer(3+k,4,gl.FLOAT,false,80,k*16);gl.vertexAttribDivisor(3+k,1)}m.icap=1;m.ic=0;m.idata=new Float32Array(20);gl.bindVertexArray(null);return m},
 update(m,g){const gl=this.gl;gl.bindVertexArray(m.vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,m.pb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(g.p),gl.DYNAMIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER,m.nb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(g.n),gl.DYNAMIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER,m.cb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(g.c),gl.DYNAMIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(g.i),gl.DYNAMIC_DRAW);m.n=g.i.length;gl.bindVertexArray(null)},
 updateArr(m,which,arr){const gl=this.gl;gl.bindBuffer(gl.ARRAY_BUFFER,m[which]);gl.bufferSubData(gl.ARRAY_BUFFER,0,arr)},
 /* instances : list = tableau de {m:Float32Array16, c:[r,g,b,a]} ou remplissage direct */
 inst(m,cap){if(cap>m.icap){m.icap=cap;m.idata=new Float32Array(cap*20);const gl=this.gl;gl.bindBuffer(gl.ARRAY_BUFFER,m.it);gl.bufferData(gl.ARRAY_BUFFER,m.idata.byteLength,gl.DYNAMIC_DRAW)}m.ic=0;return m.idata},
 put(m,mat,r,g,b,a){if(m.ic>=m.icap)return;const o=m.ic*20,d=m.idata;d.set(mat,o);d[o+16]=r;d[o+17]=g;d[o+18]=b;d[o+19]=a;m.ic++},
 flush(m){const gl=this.gl;gl.bindBuffer(gl.ARRAY_BUFFER,m.it);gl.bufferSubData(gl.ARRAY_BUFFER,0,m.idata,0,m.ic*20);m.inst=true},
 /* caméra */
 camUpdate(){const c=this.cam,cp=Math.cos(c.pitch);this.eye=[c.tx+c.dist*cp*Math.sin(c.yaw),c.ty+c.dist*Math.sin(c.pitch),c.tz+c.dist*cp*Math.cos(c.yaw)];
  this.P=M4.persp(c.fov,this.W/this.H,Math.max(1,c.dist*.02),c.dist*6+6000);this.V=M4.look(this.eye,[c.tx,c.ty,c.tz],[0,1,0]);this.VP=M4.mul(this.P,this.V);this.IVP=M4.inv(this.VP);const m=this.VP;this.fr=[];for(const[a,sg]of[[0,1],[0,-1],[1,1],[1,-1],[2,1]]){let x=m[3]+sg*m[a],y=m[7]+sg*m[4+a],z=m[11]+sg*m[8+a],w=m[15]+sg*m[12+a];const l=Math.hypot(x,y,z);this.fr.push([x/l,y/l,z/l,w/l])}
  const s=Math.min(900,c.dist*1.15+80),L=this.sun,T=[c.tx,c.ty,c.tz];
  const tx=Math.round(T[0]/4)*4,tz=Math.round(T[2]/4)*4;
  const le=[tx+L[0]*800,T[1]+L[1]*800,tz+L[2]*800];this.LVP=M4.mul(M4.ortho(-s,s,-s,s,100,1700),M4.look(le,[tx,T[1],tz],[0,1,0]));this.shTexel=1/this.shSize},
 vis(x,y,z,r){for(const p of this.fr)if(p[0]*x+p[1]*y+p[2]*z+p[3]<-r)return false;return true},
 /* rayon écran -> monde */
 ray(sx,sy){const x=sx/this.W*2-1,y=1-sy/this.H*2,I=this.IVP;
  const un=(z)=>{const v=[I[0]*x+I[4]*y+I[8]*z+I[12],I[1]*x+I[5]*y+I[9]*z+I[13],I[2]*x+I[6]*y+I[10]*z+I[14],I[3]*x+I[7]*y+I[11]*z+I[15]];return[v[0]/v[3],v[1]/v[3],v[2]/v[3]]};
  const a=un(-1),b=un(1),d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d);return{o:a,d:d.map(v=>v/l)}},
 /* intersection avec un champ de hauteurs hf(x,z) */
 pick(sx,sy,hf){const r=this.ray(sx,sy);let t=0,step=Math.max(2,this.cam.dist*.01),prev=0;const max=this.cam.dist*8+3000;
  for(;t<max;t+=step){const x=r.o[0]+r.d[0]*t,y=r.o[1]+r.d[1]*t,z=r.o[2]+r.d[2]*t;if(y<hf(x,z)){let a=prev,b=t;for(let k=0;k<20;k++){const m=(a+b)/2,X=r.o[0]+r.d[0]*m,Y=r.o[1]+r.d[1]*m,Z=r.o[2]+r.d[2]*m;if(Y<hf(X,Z))b=m;else a=m}
   return[r.o[0]+r.d[0]*b,r.o[1]+r.d[1]*b,r.o[2]+r.d[2]*b]}prev=t;step*=1.01}
  return null},
 proj(x,y,z){const m=this.VP,X=m[0]*x+m[4]*y+m[8]*z+m[12],Y=m[1]*x+m[5]*y+m[9]*z+m[13],W=m[3]*x+m[7]*y+m[11]*z+m[15];if(W<=0)return null;return{x:(X/W*.5+.5)*this.W,y:(1-(Y/W*.5+.5))*this.H,w:W}},
 /* rendu : objs = [{m:mesh,M?:mat,mode,shadow,blend,show}] */
 render(objs){const gl=this.gl,U=this.U,I=M4.id();
  const setInst=(m)=>{if(m.inst&&m.ic>0){for(let k=0;k<5;k++)gl.enableVertexAttribArray(3+k);return m.ic}for(let k=0;k<5;k++)gl.disableVertexAttribArray(3+k);gl.vertexAttrib4f(3,1,0,0,0);gl.vertexAttrib4f(4,0,1,0,0);gl.vertexAttrib4f(5,0,0,1,0);gl.vertexAttrib4f(6,0,0,0,1);gl.vertexAttrib4f(7,1,1,1,1);return 0};
  const draw=(o,uM,sh)=>{const m=o.m;if(!m||!m.n||o.show===false)return;if(o.cull&&!this.vis(o.cull[0],o.cull[1],o.cull[2],o.cull[3]+(sh?120:0)))return;if(m.inst&&m.ic===0)return;gl.bindVertexArray(m.vao);const n=setInst(m);gl.uniformMatrix4fv(uM,false,o.M||I);
   if(n)gl.drawElementsInstanced(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0,n);else gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0)};
  if(this.shadowOn){gl.bindFramebuffer(gl.FRAMEBUFFER,this.shFB);gl.viewport(0,0,this.shSize,this.shSize);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(this.sprog);
   gl.uniformMatrix4fv(this.SU.uL,false,this.LVP);gl.cullFace(gl.FRONT);gl.disable(gl.CULL_FACE);for(const o of objs)if(o.shadow&&(!o.shDist||this.cam.dist<o.shDist))draw(o,this.SU.uM,1);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
  gl.viewport(0,0,this.cv.width,this.cv.height);const sk=this.sky;gl.clearColor(sk[0],sk[1],sk[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.useProgram(this.skyP);gl.disable(gl.DEPTH_TEST);gl.uniformMatrix4fv(this.skyU.uI,false,this.IVP);gl.uniform3fv(this.skyU.uSun,this.sun);gl.uniform3fv(this.skyU.uHor,this.sky);gl.uniform3fv(this.skyU.uZen,this.zen);gl.bindVertexArray(this.skyVao);gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.DEPTH_TEST);
  gl.useProgram(this.prog);gl.uniformMatrix4fv(U.uVP,false,this.VP);gl.uniformMatrix4fv(U.uL,false,this.LVP);
  gl.uniform3fv(U.uSun,this.sun);gl.uniform3fv(U.uSunC,this.sunC);gl.uniform3fv(U.uSky,this.ambS);gl.uniform3fv(U.uGnd,this.ambG);gl.uniform1f(U.uNight,this.night);gl.uniform1f(U.uSnow,this.snow);gl.uniform1f(U.uAut,this.aut||0);
  gl.uniform3fv(U.uFog,sk);gl.uniform3fv(U.uEye,this.eye);gl.uniform1f(U.uFogD,(this.cam.dist*3.4+1600)*(this.fogK||1));gl.uniform1f(U.uShOn,this.shadowOn?1:0);gl.uniform1f(U.uTime,this.time);gl.uniform1f(U.uTex,1/this.shSize);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.shTex);gl.uniform1i(U.uSh,0);
  gl.disable(gl.CULL_FACE);
  for(const o of objs)if(!o.blend){gl.uniform1i(U.uMode,o.mode||0);draw(o,U.uM)}
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
  for(const o of objs)if(o.blend){gl.uniform1i(U.uMode,o.mode||0);draw(o,U.uM)}
  gl.depthMask(true);gl.disable(gl.BLEND);gl.enable(gl.CULL_FACE)}
};
