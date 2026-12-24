/* Style dessiné : modèles « cartoon » aux formes douces (coins arrondis, toits épais qui débordent,
   cheminées rondes, arbres en boules lisses). Utilisés seulement avec le moteur three.js en style dessiné. */
'use strict';
 // boîte aux arêtes toutes arrondies (rayons par axe, en unités du modèle) ; base ouverte si noBottom
/* RBL : petites pièces des véhicules (arrondi de moins de 20 cm) : deux pans par arrondi au lieu de quatre, le lissage fait le reste */let RBL=0;
/* arrondi de quelques centimètres : un seul pan par arête, ombré comme un arrondi (44 triangles au lieu de 300) */
function rboxP(g,ox,oy,oz,sx,sy,sz,rx,ry,rz,col){const S=[sx,sy,sz],R=[rx,ry,rz],O=[ox,oy,oz],V=new Map(),k0=g.vc;let n=0;
 const v=(a,q)=>{/* sommet du coin q, côté de l'axe a */const k=a*8+q;let i=V.get(k);if(i===undefined){V.set(k,i=k0+n++);const p=[0,1,2].map(b=>{const h=q>>b&1;return O[b]+(h?S[b]:0)+(b===a?0:h?-R[b]:R[b])}),m=[0,0,0];m[a]=q>>a&1?1:-1;g.v(null,p[0],p[1],p[2],m[0],m[1],m[2],col)}return i};
 const P=g.p,t=(a,b,c,nx,ny,nz)=>{const ax=P[a*3],ay=P[a*3+1],az=P[a*3+2],ux=P[b*3]-ax,uy=P[b*3+1]-ay,uz=P[b*3+2]-az,vx=P[c*3]-ax,vy=P[c*3+1]-ay,vz=P[c*3+2]-az;(uy*vz-uz*vy)*nx+(uz*vx-ux*vz)*ny+(ux*vy-uy*vx)*nz>=0?g.i.push(a,b,c):g.i.push(a,c,b)},Q=(a,b,c,d,N)=>{t(a,b,c,...N);t(a,c,d,...N)};
 for(let a=0;a<3;a++){const b=(a+1)%3,c=(a+2)%3,B=1<<b,C1=1<<c;for(const h of[0,1]){const q=h<<a,N=[0,0,0];N[a]=h?1:-1;Q(v(a,q),v(a,q|B),v(a,q|B|C1),v(a,q|C1),N)}
  /* arêtes le long de l'axe a */for(const hb of[0,1])for(const hc of[0,1]){const q=(hb<<b)|(hc<<c),N=[0,0,0];N[b]=hb?1:-1;N[c]=hc?1:-1;Q(v(b,q),v(b,q|1<<a),v(c,q|1<<a),v(c,q),N)}}
 for(let q=0;q<8;q++)t(v(0,q),v(1,q),v(2,q),q&1?1:-1,q&2?1:-1,q&4?1:-1)}
function rbox(g,ox,oy,oz,sx,sy,sz,rx,ry,rz,col,noBottom){const rm=RBL===2?0:RBL?Math.max(rx*sx,ry*sy,rz*sz):9;if(rm<.121&&!noBottom)return rboxP(g,ox,oy,oz,sx,sy,sz,rx*sx,ry*sy,rz*sz,col);const leger=rm<.21,cs=(r)=>leger?[0,r,1-r,1]:[0,r*(1-Math.cos(Math.PI/4)),r,1-r,1-r*(1-Math.cos(Math.PI/4)),1];
  const ux=cs(rx),uy=cs(ry),uz=cs(rz),R=[rx,ry,rz];
  const P=(u,v,w)=>{const p=[u,v,w],o=[],n=[];let any=false;for(let i=0;i<3;i++){const lo=R[i],hi=1-R[i],c=Math.min(hi,Math.max(lo,p[i]));const d=(p[i]-c)/R[i];o.push(c);n.push(d);if(d)any=true}
   const l=Math.hypot(n[0],n[1],n[2])||1;const q=[0,1,2].map(i=>o[i]+n[i]/l*R[i]);const nn=[n[0]/R[0],n[1]/R[1],n[2]/R[2]],ln=Math.hypot(nn[0],nn[1],nn[2])||1;
   return[ox+q[0]*sx,oy+q[1]*sy,oz+q[2]*sz,nn[0]/ln,nn[1]/ln,nn[2]/ln]};
  const face=(A,B,fix,fv,flip,fn)=>{const k0=g.vc,na=A.length,nb=B.length;for(let j=0;j<nb;j++)for(let i=0;i<na;i++){const c=[0,0,0];c[fix[0]]=A[i];c[fix[1]]=B[j];c[fix[2]]=fv;const p=P(c[0],c[1],c[2]);
    let nx=p[3],ny=p[4],nz=p[5];if(!(nx||ny||nz)){nx=fn[0];ny=fn[1];nz=fn[2]}g.v(null,p[0],p[1],p[2],nx,ny,nz,col)}
   for(let j=0;j<nb-1;j++)for(let i=0;i<na-1;i++){const a=k0+j*na+i,b=a+1,c=a+na,d=c+1;if(flip)g.i.push(a,b,d,a,d,c);else g.i.push(a,c,d,a,d,b)/* faces tournées vers l'extérieur */}};
  face(ux,uz,[0,2,1],1,false,[0,1,0]);if(!noBottom)face(ux,uz,[0,2,1],0,true,[0,-1,0]);
  face(ux,uy,[0,1,2],1,true,[0,0,1]);face(ux,uy,[0,1,2],0,false,[0,0,-1]);
  face(uz,uy,[2,1,0],1,false,[1,0,0]);face(uz,uy,[2,1,0],0,true,[-1,0,0])}
function roundBox(g,x,y,z,w,h,d,rad,col){if(!(w>1e-4&&h>1e-4&&d>1e-4))return;rbox(g,x-w/2,y,z-d/2,w,h,d,Math.min(.45,rad/w),Math.min(.45,rad/h),Math.min(.45,rad/d),col,false)}
/* trains et véhicules : en style dessiné, les grands volumes (caisses, cabines, tenders) ont les arêtes arrondies */
const _vehGeoC=vehGeo0;
vehGeo0=function(v){if(!E.r3||!E.toon)return _vehGeoC(v);const ob=Geo.prototype.box;
 Geo.prototype.box=function(m,x,y,z,w,h,d,col,top){const mn=Math.min(w,h,d);if(!m&&mn>.12&&w*h*d>.03){roundBox(this,x,y,z,w,h,d,Math.min(1.05,mn*.46),col);return this}return ob.call(this,m,x,y,z,w,h,d,col,top)};
 const oq=Geo.prototype.quad,edges=[];Geo.prototype.quad=function(m,a,b,c2,d,col){if(!m){const n=Geo.nrm(a,b,c2);if(false)edges.push([a,b,col],[c2,d,col])}return oq.call(this,m,a,b,c2,d,col)};
 let g;try{g=_vehGeoC(v)}finally{Geo.prototype.box=ob;Geo.prototype.quad=oq}
 for(const[a,b,col]of edges){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz);if(l<.8||l>4)continue;const ux=dx/l,uy=dy/l,uz=dz/l;let px=-uz,pz=ux,pl=Math.hypot(px,pz)||1;px/=pl;pz/=pl;const qx=uy*pz,qy=uz*px-ux*pz,qz=-uy*px;
  g.cyl(new Float32Array([px,0,pz,0,ux,uy,uz,0,qx,qy,qz,0,a[0],a[1],a[2],1]),0,0,0,.16,.16,l,8,col,false)}
 // vitres claires façon cartoon
 const Cc=g.c;for(let i=0;i<Cc.length;i+=4)if(Math.abs(Cc[i]-.169)<.02&&Math.abs(Cc[i+1]-.216)<.02&&Math.abs(Cc[i+2]-.259)<.02){Cc[i]=.56;Cc[i+1]=.82;Cc[i+2]=.96}
 return g};

const _buildModelsC=buildModels;
buildModels=function(){_buildModelsC();if(!E.r3||!E.toon)return;
 MOD.lo={wall:MOD.wall,roof:MOD.roof,hip:MOD.hip};
 const T=C('#ffffff',1);
 // prisme à coins arrondis : x,z dans [-.5,.5], y dans [0,1]
 function rounded(g,r,seg,col,top=true){const pts=[];const cs=[[.5-r,.5-r,0],[-.5+r,.5-r,1],[-.5+r,-.5+r,2],[.5-r,-.5+r,3]];
  for(const[cx,cz,q]of cs)for(let k=0;k<=seg;k++){const a=(q+k/seg)*Math.PI/2;pts.push([cx+Math.cos(a)*r,cz+Math.sin(a)*r,Math.cos(a),Math.sin(a)])}
  const n=pts.length,k0=g.vc;for(const p of pts){g.v(null,p[0],0,p[1],p[2],0,p[3],col);g.v(null,p[0],1,p[1],p[2],0,p[3],col)}
  for(let i=0;i<n;i++){const j=(i+1)%n,a=k0+i*2,b=k0+j*2;g.i.push(a,b,b+1,a,b+1,a+1)}
  if(top){const kc=g.vc;g.v(null,0,1,0,0,1,0,col);for(const p of pts)g.v(null,p[0],1,p[1],0,1,0,col);for(let i=0;i<n;i++){const j=(i+1)%n;g.i.push(kc,kc+1+j,kc+1+i)}}}
 // toit à deux pans épais avec débord (faîtage selon x), pignons teintés plus sombres
 function thickGable(g,col,ov=.07,ex=.06,th=.1){const a=-.5-ex,b=.5+ex,f=-.5-ov,h=.5+ov,y0=-ov*1.1,t=1;
  const dk=C('#c8c8c8',1);g.tri(null,[.5,0,.5],[.5,0,-.5],[.5,t-th*.6,0],dk);g.tri(null,[-.5,0,-.5],[-.5,0,.5],[-.5,t-th*.6,0],dk);
  g.quad(null,[a,y0,h],[b,y0,h],[b,t,0],[a,t,0],col);g.quad(null,[b,y0,f],[a,y0,f],[a,t,0],[b,t,0],col);
  g.quad(null,[b,y0-th,h],[a,y0-th,h],[a,t-th,0],[b,t-th,0],col);g.quad(null,[a,y0-th,f],[b,y0-th,f],[b,t-th,0],[a,t-th,0],col);
  g.quad(null,[a,y0-th,h],[b,y0-th,h],[b,y0,h],[a,y0,h],col);g.quad(null,[b,y0-th,f],[a,y0-th,f],[a,y0,f],[b,y0,f],col);
  for(const x of[a,b]){const s=x>0?1:-1;g.quad(null,[x,y0-th,s>0?f:h],[x,y0-th,s>0?h:f],[x,y0,s>0?h:f],[x,y0,s>0?f:h],col);
   g.quad(null,[x,y0,h],[x,t,0],[x,t-th,0],[x,y0-th,h],col);g.quad(null,[x,t,0],[x,y0,f],[x,y0-th,f],[x,t-th,0],col)}
  cylX(g,0,t-.02,0,th*.9,b-a,8,col)}
 // toit à quatre pans épais avec débord
 function thickHip(g,col,ov=.08,th=.1){const a=-.5-ov,b=.5+ov,f=-.5-ov,h=.5+ov,y0=-ov,rx=.26;
  g.quad(null,[a,y0,h],[b,y0,h],[rx,1,0],[-rx,1,0],col);g.quad(null,[b,y0,f],[a,y0,f],[-rx,1,0],[rx,1,0],col);g.tri(null,[b,y0,h],[b,y0,f],[rx,1,0],col);g.tri(null,[a,y0,f],[a,y0,h],[-rx,1,0],col);
  g.quad(null,[a,y0-th,h],[b,y0-th,h],[b,y0,h],[a,y0,h],col);g.quad(null,[b,y0-th,f],[a,y0-th,f],[a,y0,f],[b,y0,f],col);
  g.quad(null,[b,y0-th,h],[b,y0-th,f],[b,y0,f],[b,y0,h],col);g.quad(null,[a,y0-th,f],[a,y0-th,h],[a,y0,h],[a,y0,f],col);
  g.quad(null,[a,y0-th,f],[b,y0-th,f],[b,y0-th,h],[a,y0-th,h],col);cylX(g,0,1-.02,0,th*.8,rx*2+.04,8,col)}
 function cylX(g,x,y,z,r,len,seg,col){const m=new Float32Array([0,-1,0,0,1,0,0,0,0,0,1,0,x-len/2,y,z,1]);g.cyl(m,0,0,0,r,r,len,seg,col)}
 // toit en champ de hauteur : faîtage et arêtiers arrondis, bord épais arrondi
 function hfRoof(g,col,H,a,f,th,gableEnds){const nx=6,nz=10,k0=g.vc,X=i=>-a+2*a*i/nx,Z=j=>-f+2*f*j/nz,e=.002;
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=X(i),z=Z(j),y=H(x,z),dx=(H(x+e,z)-H(x-e,z))/(2*e),dz=(H(x,z+e)-H(x,z-e))/(2*e),l=Math.hypot(dx,1,dz);g.v(null,x,y,z,-dx/l,1/l,-dz/l,col)}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const p=k0+j*(nx+1)+i;g.i.push(p,p+nx+1,p+nx+2,p,p+nx+2,p+1)}
  // bord : demi-rond sous l'avancée de toit
  const ring=[];for(let i=0;i<nx;i++)ring.push([X(i),-f,0,-1]);for(let j=0;j<nz;j++)ring.push([a,Z(j),1,0]);for(let i=nx;i>0;i--)ring.push([X(i),f,0,1]);for(let j=nz;j>0;j--)ring.push([-a,Z(j),-1,0]);
  const n=ring.length,kb=g.vc,steps=2;for(const[x,z,ox,oz]of ring){const y=H(x,z);for(let s=0;s<=steps;s++){const t=s/steps*Math.PI,c=Math.cos(t),sn=Math.sin(t);
    g.v(null,x+ox*sn*th*.45,y-th*(1-c)/2,z+oz*sn*th*.45,ox*sn,c,oz*sn,col)}}
  for(let r=0;r<n;r++){const q=(r+1)%n;for(let s=0;s<steps;s++){const A=kb+r*(steps+1)+s,B=kb+q*(steps+1)+s;g.i.push(A,A+1,B+1,A,B+1,B)}}}
 const sabs=(v,k)=>Math.sqrt(v*v+k*k)-k;
 const ov=.09,y0=-.1,th=.12;
 const gableH=(x,z)=>{const z0=.5+ov;return 1-(1-y0)*sabs(z,.07)/sabs(z0,.07)};
 const hipH=(x,z)=>{const z0=.5+ov,a0=.5+ov,rx=.24,k=.045;const hz=1-(1-y0)*sabs(z,.06)/sabs(z0,.06),hx=1-(1-y0)*Math.max(0,sabs(x,.06)-rx)/(sabs(a0,.06)-rx);return -k*Math.log(Math.exp(-hz/k)+Math.exp(-hx/k))+k*Math.log(2)*.5};
 let g=new Geo();rounded(g,.085,3,T,true);MOD.wall=E.mesh(g);
 g=new Geo();hfRoof(g,T,gableH,.5+ov*.7,.5+ov,th,true);{const dk=C('#cfcfcf',1);g.tri(null,[.5,0,.5],[.5,0,-.5],[.5,gableH(0,0)-th,0],dk);g.tri(null,[-.5,0,-.5],[-.5,0,.5],[-.5,gableH(0,0)-th,0],dk)}
 {/* faîtage plus sombre et gouttières sous les avant-toits */const xa=.5+ov*.7;roundBox(g,0,gableH(0,0)-.035,0,xa*2+.02,.06,.032,.012,C('#8f8f8f',1));for(const sd of[-1,1])roundBox(g,0,y0-.07,sd*(.5+ov-.012),xa*2,.045,.028,.01,C('#7a8288'))}
 window.TOON_ROOF=g;MOD.roof=E.mesh(g);
 g=new Geo();hfRoof(g,T,hipH,.5+ov,.5+ov,th,false);window.TOON_HIP=g;MOD.hip=E.mesh(g);
 g=new Geo();rbox(g,-.51,0,-.51,1.02,1,1.02,.06,.06,.06,T,true);g.box(null,.2,1,.15,.18,1.2,.14,C('#9aa0a4'));MOD.flat=E.mesh(g);
 // cheminée ronde avec chapeau
 g=new Geo();g.cyl(null,0,0,0,.42,.4,.86,6,C('#b4553d'),false);g.cyl(null,0,.86,0,.5,.5,.12,6,C('#e8e0d0'));g.cyl(null,0,.98,0,.22,.22,.14,4,C('#3a3d40'));MOD.chim=E.mesh(g);
 // lucarnes arrondies
 g=new Geo();for(const x of[-.25,.25]){g.box(null,x,.03,.3,.16,.3,.22,T);g.cyl(new Float32Array([0,-1,0,0,1,0,0,0,0,0,1,0,x-.12,.34,.3,1]),0,0,0,.12,.12,.24,6,C('#5a5f66'));g.quad(null,[x-.045,.1,.412],[x+.045,.1,.412],[x+.045,.27,.412],[x-.045,.27,.412],C('#7fb8e6'))}MOD.dorm=E.mesh(g);
 // abribus arrondi : vitrage, toit rouge, banc, poteau et panneau rond
 g=new Geo();{const fr=C('#2e6b4f'),gl=C('#a9dcf5'),rf=C('#d9412b'),pv=C('#e8dcc0'),wd=C('#b97a45');roundBox(g,0,-.1,-.7,5.8,.2,2.7,.1,pv);
  for(const x of[-2.2,2.2])for(const z of[-1.6,-.2])g.cyl(null,x,0,z,.08,.08,2.6,8,fr);roundBox(g,0,2.55,-.85,5.2,.35,2.3,.17,rf);roundBox(g,0,2.45,-.85,5,.12,2.2,.06,C('#fbf8f0'));
  roundBox(g,-.4,.25,-1.62,3.4,2.1,.08,.04,gl);for(const x of[-2.2,2.2])roundBox(g,x,.25,-.9,.08,2.1,1.2,.04,gl);roundBox(g,1.7,.15,-1.6,1.2,2.3,.18,.08,C('#fff2b3'));
  roundBox(g,-.5,.45,-1.25,2.6,.14,.5,.06,wd);g.cyl(null,2.9,0,.4,.08,.08,3,8,C('#4a4f57'));g.cyl(new Float32Array([1,0,0,0,0,0,1,0,0,-1,0,0,2.9,2.95,.4,1]),0,0,0,.42,.42,.08,16,C('#2f6fb5'));g.cyl(new Float32Array([1,0,0,0,0,0,1,0,0,-1,0,0,2.9,2.95,.45,1]),0,0,0,.3,.3,.04,16,C('#ffffff'))}MOD.stop=E.mesh(g);
 g=new Geo();roundBox(g,0,-.16,0,.34,.15,2.6,.06,C('#a87452'));MOD.sleeper=E.mesh(g);
 g=new Geo();g.cyl(null,0,0,0,.18,.15,7.2,8,C('#5b6770'));roundBox(g,0,6.55,-1.6,.22,.22,3.4,.1,C('#5b6770'));MOD.pole=E.mesh(g);
 // tourelle ronde au toit pointu
 g=new Geo();g.cyl(null,0,0,0,.5,.5,1,14,T);g.cyl(null,0,1,0,.62,.62,.06,14,C('#e8e0d0'));g.cyl(null,0,1.06,0,.62,0,.55,14,C('#4f5660'));g.ball(null,0,1.62,0,.06,C('#d9a83a'),6);MOD.turret=E.mesh(g);
 // arbres en boules lisses
 const TR=C('#7a5236'),LF=C('#ffffff',1);
 g=new Geo();g.cyl(null,0,0,0,.42,.3,4.2,8,TR);for(const[x,y,z,r]of[[0,6.6,0,2.9],[1.5,5.6,.5,2.1],[-1.4,5.7,-.6,2.2]])g.ball(null,x,y,z,r,[LF[0]*.62,LF[1]*.86,LF[2]*.42,1],10);MOD.treeD=E.mesh(g);
 g=new Geo();g.cyl(null,0,0,0,.35,.25,2.2,8,TR);const DG=[.2,.48,.26,1];for(const[y,r,h]of[[1.6,3,3.6],[3.8,2.4,3.2],[5.8,1.8,2.8],[7.6,1.1,2.2]])g.cyl(null,0,y,0,r,0,h,9,DG);MOD.treeC=E.mesh(g);
 g=new Geo();g.cyl(null,0,0,0,.3,.22,3,8,TR);g.ball(new Float32Array([1.6,0,0,0,0,4.4,0,0,0,0,1.6,0,0,6.4,0,1]),0,0,0,1,[.5,.74,.32,1],8);MOD.treeP=E.mesh(g);
 // arbres allégés pour le lointain (même silhouette, beaucoup moins de triangles)
 {const LD=[LF[0]*.62,LF[1]*.86,LF[2]*.42,1],DG2=[.2,.48,.26,1],LP=[.5,.74,.32,1];
  g=new Geo();g.cyl(null,0,0,0,.42,.3,4.2,4,TR);g.ball(new Float32Array([3.3,0,0,0,0,2.9,0,0,0,0,3.3,0,.1,6.3,0,1]),0,0,0,1,LD,6);MOD.lo.treeD=E.mesh(g);
  g=new Geo();g.cyl(null,0,0,0,.35,.25,2.2,4,TR);g.cyl(null,0,1.6,0,3,0,4.6,6,DG2);g.cyl(null,0,4.6,0,2.1,0,5.2,6,DG2);MOD.lo.treeC=E.mesh(g);
  g=new Geo();g.cyl(null,0,0,0,.3,.22,3,4,TR);g.ball(new Float32Array([1.6,0,0,0,0,4.4,0,0,0,0,1.6,0,0,6.4,0,1]),0,0,0,1,LP,6);MOD.lo.treeP=E.mesh(g);
  g=new Geo();g.ball(new Float32Array([3.4,0,0,0,0,4.6,0,0,0,0,3.4,0,0,4.6,0,1]),0,0,0,1,LD,4);MOD.lo.treeD2=E.mesh(g);
  g=new Geo();g.cyl(null,0,.3,0,3,0,9.5,4,DG2);MOD.lo.treeC2=E.mesh(g);
  g=new Geo();g.ball(new Float32Array([1.6,0,0,0,0,5.6,0,0,0,0,1.6,0,0,5.2,0,1]),0,0,0,1,LP,4);MOD.lo.treeP2=E.mesh(g)}
};

/* copie d'un modèle (toit) dans une géométrie, avec placement, échelle et couleur */
function addGeo(g,src,x,y,z,sx,sy,sz,ry,col){const cs=Math.cos(ry),sn=Math.sin(ry),P=src.p,N=src.n,Cc=src.c,k0=g.vc;
 for(let i=0;i<P.length/3;i++){const px=P[i*3]*sx,py=P[i*3+1]*sy,pz=P[i*3+2]*sz,nx=N[i*3]/sx,ny=N[i*3+1]/sy,nz=N[i*3+2]/sz,l=Math.hypot(nx,ny,nz)||1;
  const t=Cc[i*4+3]>.5,cc=t?[col[0]*Cc[i*4],col[1]*Cc[i*4+1],col[2]*Cc[i*4+2],0]:[Cc[i*4],Cc[i*4+1],Cc[i*4+2],0];
  g.v(null,x+px*cs+pz*sn,y+py,z-px*sn+pz*cs,(nx*cs+nz*sn)/l,ny/l,(-nx*sn+nz*cs)/l,cc)}for(const i of src.i)g.i.push(k0+i)}
/* gares en style dessiné : quais arrondis, marquises colorées, bâtiment voyageurs, horloge, remise à locomotives */
const _stationGeoC=stationGeo;
stationGeo=function(n,len,style,vid,yr){if(!E.r3||!E.toon||!window.TOON_ROOF)return _stationGeoC(n,len,style);
 const hv=((vid||0)*2654435761>>>0)%997,va=hv%4,year=yr||1900,modern=year>=1960&&style>=1,deco=!modern&&year>=1925&&style>=1&&hv%3===0;
 const g=new Geo(),L=len-8,half=(n-1)/2*TRK,ST=C('#efe3c6'),YE=C('#f2c14e'),WH=C('#fbf8f0'),GL=C('#8fd0f5'),DK=C('#2b2f36');
 const RF=modern?C('#e9edf0'):C(['#d9412b','#2e6b4f','#2f5d9c','#c98a1e','#8a2f45'][(hv+style)%5]),RG=window.__stReg|0,WC=C(RG===1?['#8b6a4c','#a5835f','#7a5a40','#c9bca2'][va]:RG===2?['#e8b866','#e09b7a','#f0d08a','#e6a77a'][va]:RG===3?['#dcc29a','#e3cfa8','#d2b88e','#e8d4ae'][va]:['#f3e6c8','#b4553d','#ddd5c6','#e8c28a'][va]),RC=C(RG===1?['#4f5660','#5a4636','#3f454c','#4f5660'][(hv>>2)%4]:RG===2||RG===3?['#b5603f','#c46a45','#a9563d','#b5603f'][(hv>>2)%4]:['#d9412b','#5b636c','#4f8a6e','#3f5f8a'][(hv>>2)%4]);
 const plats=[];for(let k=0;k<n-1;k++)plats.push((k+.5)*TRK-half);plats.push(-half-4.6,half+4.6);
 for(const z of plats){roundBox(g,0,-.3,z,L,1.25,4.3,.35,ST);for(const s of[-1,1])roundBox(g,0,.93,z+s*1.75,L-.6,.05,.28,.02,YE);
  const cl=style===2?L*.75:L*.45;for(let x=-cl/2;x<=cl/2+.1;x+=10){g.cyl(null,x,.95,z,.16,.13,3.4,10,RF);g.ball(null,x,4.3,z,.28,RF,8)}
  roundBox(g,0,4.35,z,cl+1.5,.45,5.2,.22,RF);roundBox(g,0,4.25,z,cl+1.3,.12,5,.06,WH);for(let x=-cl/2-.5;x<=cl/2+.5;x+=1.2)for(const s of[-1,1])g.ball(null,x,4.28,z+s*2.55,.32,WH,8);
  for(let x=-L/2+6;x<L/2-4;x+=14){roundBox(g,x,.95,z+1.1,1.8,.45,.5,.18,C('#b97a45'));g.cyl(null,x+3,.95,z-1.4,.07,.07,3,6,DK);g.ball(null,x+3,4,z-1.4,.3,C('#fff2b3'),8)}}
 const bz=half+6.8+7;
 const house=(x,z,w,h,d,wc,rc,roofH,hip)=>{roundBox(g,x,-.3,z,w,h,d,.7,wc);addGeo(g,hip?window.TOON_HIP:window.TOON_ROOF,x,h-.3,z,w,roofH,d,0,rc);
  const nw=Math.max(1,Math.floor(w/3.2));for(let k=0;k<nw;k++){const wx=x-w/2+(k+.5)*w/nw;for(const s of[-1,1]){roundBox(g,wx,1.4,z+s*(d/2+.02),1.5,2,.12,.3,WH);roundBox(g,wx,1.55,z+s*(d/2+.07),1.1,1.7,.1,.25,GL);if(h>8){roundBox(g,wx,5.2,z+s*(d/2+.02),1.3,1.8,.12,.3,WH);roundBox(g,wx,5.35,z+s*(d/2+.07),.95,1.5,.1,.22,GL)}}}};
 const clock=(x,y,z)=>{g.cyl(new Float32Array([1,0,0,0,0,0,1,0,0,-1,0,0,x,y,z,1]),0,0,0,1.25,1.25,.25,20,WH);g.cyl(new Float32Array([1,0,0,0,0,0,1,0,0,-1,0,0,x,y,z-.05,1]),0,0,0,1.45,1.45,.2,20,YE);roundBox(g,x,y-.05,z-.28,.12,.9,.05,.04,DK);roundBox(g,x+.25,y-.05,z-.28,.6,.12,.05,.04,DK)};
 if(modern){const bw=style===2?56:36;roundBox(g,0,-.3,bz,bw,7,12,.8,WH);roundBox(g,0,1,bz-6.05,bw-3,4.6,.2,.5,GL);roundBox(g,0,6.5,bz,bw+3,.8,15,.35,C('#e9edf0'));roundBox(g,0,6.2,bz-7.4,bw*.5,1.1,.4,.5,C('#2f5d9c'));
  roundBox(g,bw/2-4,-.3,bz-2,5,13,5,.8,C('#e9edf0'));clock(bw/2-4,10.5,bz-4.6);for(let x=-bw/2+3;x<bw/2-2;x+=4)g.cyl(null,x,-.3,bz-7,.18,.18,6.8,8,DK)}
 else if(style===0){house(0,bz,22,6,9,WC,RC,4.2,va%2===1);clock(0,7.6,bz-4.7);roundBox(g,0,5.9,bz-4.75,7,1,.25,.3,C('#2f5d9c'));if(va===2){roundBox(g,9,-.3,bz,5,9.5,5,.6,WC);addGeo(g,window.TOON_HIP,9,9.2,bz,5.6,3.4,5.6,0,RC)}}
 else if(deco){const bw=style===2?52:34;roundBox(g,0,-.3,bz+1,bw,8,12,.9,WC);roundBox(g,0,7.7,bz+1,bw+.8,.7,12.8,.3,WH);roundBox(g,0,-.3,bz+1,9,15,9,.9,WC);roundBox(g,0,14.6,bz+1,7,2.2,7,.7,WC);roundBox(g,0,16.7,bz+1,4.6,1.6,4.6,.6,WH);clock(0,11.5,bz-3.55);
  for(const x of[-bw/2+5,-bw/2+11,bw/2-11,bw/2-5]){roundBox(g,x,1,bz-5.05,3.6,5.4,.2,1.4,WH);roundBox(g,x,1.2,bz-5.15,3,5,.15,1.2,GL)}}
 else if(style===1){house(0,bz+1,34,8.5,12,WC,RC,4.5,true);roundBox(g,0,-.3,bz+1,9,18,9,.9,WC);addGeo(g,window.TOON_HIP,0,17.7,bz+1,10,6,10,0,RC);clock(0,13,bz-3.5);
  for(const x of[-21,21])house(x,bz+1,10,6.5,10,WC,va===1?C('#5b636c'):C('#d9412b'),3.5,va===3)}
 else{if(!deco){roundBox(g,0,-.3,bz,54,9,13,1.2,WC);roundBox(g,0,8.5,bz,55,1,13.6,.45,C('#d9c7a0'))}g.cyl(new Float32Array([1,0,0,0,0,0,1,0,0,-1,0,0,0,7,bz-6.4,1]),0,0,0,5,5,.3,24,WH);g.cyl(new Float32Array([1,0,0,0,0,0,1,0,0,-1,0,0,0,7,bz-6.5,1]),0,0,0,4.3,4.3,.3,24,GL);clock(0,13.5,bz-6.6);
  for(const x of[-18,-9,9,18]){roundBox(g,x,1,bz-6.55,4,5.5,.25,.9,WH);roundBox(g,x,1.2,bz-6.65,3.3,5,.2,.8,GL)}
  // grande halle vitrée en arc au-dessus des voies
  const R=half+6,hl=Math.min(L,80);for(let k=0;k<=18;k++){const a0=k/18*Math.PI,a1=(k+1)/18*Math.PI;if(k<18){const z0=-Math.cos(a0)*R,y0=Math.sin(a0)*R*.55+5,z1=-Math.cos(a1)*R,y1=Math.sin(a1)*R*.55+5;
   g.quad(null,[-hl/2,y0,z0],[hl/2,y0,z0],[hl/2,y1,z1],[-hl/2,y1,z1],k%3===1?C('#cfe9f7'):GL)}}
  for(let x=-hl/2;x<=hl/2+.1;x+=8)for(let k=0;k<18;k++){const a0=k/18*Math.PI,a1=(k+1)/18*Math.PI,z0=-Math.cos(a0)*R,y0=Math.sin(a0)*R*.55+5,z1=-Math.cos(a1)*R,y1=Math.sin(a1)*R*.55+5,dl=Math.hypot(z1-z0,y1-y0),an=Math.atan2(y1-y0,z1-z0);
   g.box(new Float32Array([1,0,0,0,0,Math.cos(an),Math.sin(an),0,0,-Math.sin(an),Math.cos(an),0,x,y0,z0,1]),0,-.2,dl/2,.35,.4,dl,WH)}
  for(const s of[-1,1])for(let x=-hl/2;x<=hl/2+.1;x+=8)g.cyl(null,x,0,s*R,.3,.3,5,10,WH)}
 // remise à locomotives (dépôt) à côté du bâtiment voyageurs
 if(style>=1&&L>=44){const dx=style===1?-L/2+12:L/2-14,dz=bz+23;roundBox(g,dx,-.3,dz,22,7.5,13,.8,C('#b4553d'));addGeo(g,window.TOON_ROOF,dx,7.2,dz,22.6,3.2,13.6,Math.PI/2,C('#5b636c'));
  for(const s of[-1,1]){roundBox(g,dx+s*4.5,-.2,dz-6.55,4.2,5.6,.3,1.6,DK);roundBox(g,dx+s*4.5,4.2,dz-6.6,4.4,.6,.3,.25,WH)}for(let k=-1;k<=1;k++)roundBox(g,dx+k*7,7.6,dz,1.6,1.2,1.6,.5,GL)}
 roundBox(g,0,-.5,bz+(style===1?12:10),style===2?60:40,.7,8,.3,C('#d8ccb0'));
 return g};
/* voitures, autobus et camions en style dessiné, par époque */
function toonRoadGeo(kind){const g=new Geo(),T=C('#ffffff',1),GL=C('#8fd0f5'),BK=C('#1d1f24'),WH=C('#fbf8f0'),DK=C('#2b2f36'),YL=C('#fff2b3'),BR=C('#8a5a3c');
 const mz=(x,y,z)=>new Float32Array([1,0,0,0,0,0,1,0,0,-1,0,0,x,y,z,1]),ell=(x,y,z,a,b,c,col)=>g.ball(new Float32Array([a,0,0,0,0,b,0,0,0,0,c,0,x,y,z,1]),0,0,0,1,col,14);
 const wheels=(xs,r,z,spoke)=>{for(const x of xs)for(const s of[-1,1]){g.cyl(mz(x,r,s*z),0,0,0,r,r,.24,14,BK);g.cyl(mz(x,r,s*(z+.13)),0,0,0,r*.55,r*.55,.05,12,spoke?C('#d9412b'):WH)}};
 const lamps=(x,y,z)=>{for(const s of[-1,1])g.ball(null,x,y,s*z,.14,YL,8)};
 const horse=(x)=>{ell(x,1.35,0,.9,.42,.35,BR);ell(x+.95,1.85,0,.35,.25,.2,BR);for(const[a,b]of[[-.55,-.2],[-.55,.2],[.55,-.2],[.55,.2]])g.cyl(null,x+a,0,b,.09,.08,1.1,6,BR);g.cyl(null,x+.65,1.4,0,.14,.12,.55,6,BR)};
 switch(kind){
  case'cart':horse(2.4);roundBox(g,-.3,.75,0,2.4,.6,1.5,.2,C('#b97a45'));wheels([-.3],.6,.85,true);for(const s of[-1,1])g.cyl(new Float32Array([0,-1,0,0,1,0,0,0,0,0,1,0,.9,1,s*.45,1]),0,0,0,.05,.05,1.4,5,BR);break;
  case'car1':roundBox(g,0,.45,0,3.6,.55,1.5,.25,T);roundBox(g,-.4,.95,0,1.9,1.05,1.4,.35,T);roundBox(g,-.4,1.95,0,2.1,.14,1.55,.07,DK);for(const s of[-1,1])roundBox(g,-.4,1.3,s*.71,1.5,.5,.05,.2,GL);roundBox(g,1.2,.95,0,.9,.4,1,.2,DK);wheels([-1.2,1.2],.48,.78,true);lamps(1.75,1.05,.55);break;
  case'car2':ell(0,.85,0,2,.55,.82,T);ell(-.25,1.35,0,1.2,.55,.72,T);ell(-.15,1.45,0,.95,.35,.74,GL);for(const s of[-1,1]){ell(1.2,.55,s*.72,.55,.35,.22,T);ell(-1.2,.55,s*.72,.55,.35,.22,T)}wheels([-1.2,1.2],.36,.72,false);lamps(1.9,.95,.5);break;
  case'car3':roundBox(g,0,.3,0,4,.75,1.65,.35,T);roundBox(g,-.3,1,0,2.2,.75,1.5,.35,T);roundBox(g,-.3,1.08,0,2.25,.55,1.53,.25,GL);roundBox(g,-.3,1.6,0,2,.12,1.42,.06,T);wheels([-1.3,1.3],.36,.8,false);lamps(2,.75,.55);break;
  case'hatch':roundBox(g,0,.3,0,3.6,.8,1.7,.4,T);roundBox(g,-.2,1.05,0,2.4,.8,1.58,.4,T);roundBox(g,-.2,1.1,0,2.45,.55,1.61,.25,GL);wheels([-1.15,1.15],.38,.82,false);lamps(1.8,.85,.55);break;
  case'sedan':roundBox(g,0,.3,0,4.4,.75,1.75,.38,T);roundBox(g,-.25,1,0,2.4,.75,1.6,.38,T);roundBox(g,-.25,1.06,0,2.45,.5,1.63,.24,GL);wheels([-1.45,1.45],.38,.84,false);lamps(2.2,.8,.6);break;
  case'van':roundBox(g,0,.35,0,4.6,1.9,1.85,.45,T);roundBox(g,1.6,1.25,0,1.2,.7,1.88,.3,GL);for(const s of[-1,1])roundBox(g,-.6,1.4,s*.93,2.4,.6,.05,.2,GL);wheels([-1.5,1.5],.42,.88,false);lamps(2.3,.9,.6);break;
  case'suv':roundBox(g,0,.45,0,4.3,1,1.9,.45,T);roundBox(g,-.3,1.35,0,2.8,.85,1.75,.4,T);roundBox(g,-.3,1.42,0,2.85,.6,1.78,.25,GL);wheels([-1.4,1.4],.48,.9,false);lamps(2.15,1.1,.62);break;
 }return g}
function toonBusGeo(v){const g=new Geo(),L=v.len,T=C('#ffffff',1),GL=C('#8fd0f5'),BK=C('#1d1f24'),WH=C('#fbf8f0'),DK=C('#2b2f36'),YL=C('#fff2b3'),BR=C('#8a5a3c'),CR=C('#f3ead2');
 const mz=(x,y,z)=>new Float32Array([1,0,0,0,0,0,1,0,0,-1,0,0,x,y,z,1]),ell=(x,y,z,a,b,c,col)=>g.ball(new Float32Array([a,0,0,0,0,b,0,0,0,0,c,0,x,y,z,1]),0,0,0,1,col,14);
 const wheels=(xs,r,z)=>{for(const x of xs)for(const s of[-1,1]){g.cyl(mz(x,r,s*z),0,0,0,r,r,.3,14,BK);g.cyl(mz(x,r,s*(z+.16)),0,0,0,r*.55,r*.55,.05,12,WH)}};
 const winRow=(x0,x1,y,h,n)=>{for(let k=0;k<n;k++){const x=x0+(x1-x0)*(n>1?k/(n-1):.5);for(const s of[-1,1]){roundBox(g,x,y-.06,s*1.24,(x1-x0)/n*.85+.12,h+.12,.06,.18,WH);roundBox(g,x,y,s*1.27,(x1-x0)/n*.85,h,.05,.16,GL)}}};
 const m=v.mod;
 if(m==='omni'){for(const z of[-.45,.45]){ell(L/2+1.6,1.35,z,.9,.42,.3,BR);ell(L/2+2.5,1.85,z,.33,.25,.18,BR);for(const a of[-.5,.5])g.cyl(null,L/2+1.6+a,0,z,.08,.07,1.1,6,BR)}
  roundBox(g,-.5,.7,0,L-1.5,2.2,2.3,.5,T);roundBox(g,-.5,2.9,0,L-1.3,.2,2.4,.1,CR);winRow(-L/2+1.5,L/2-2.5,2,.7,4);for(let x=-L/2+1;x<L/2-1.5;x+=.8)g.cyl(null,x,3.1,1.1,.04,.04,.7,4,DK);wheels([-L/2+1.6,L/2-2.4],.7,1.05);return g}
 if(/^truck|^cart/.test(m)){const cab=1.9;roundBox(g,L/2-cab/2,.55,0,cab,2.3,2.3,.55,T);roundBox(g,L/2-cab/2+.3,1.75,0,1,.8,2.33,.3,GL);roundBox(g,-cab/2,.7,0,L-cab-.2,m==='truck1'?.5:2.4,2.35,m==='truck1'?.15:.4,m==='truck3'?C('#d9dde0'):CR);if(m==='truck1')for(let k=0;k<4;k++)roundBox(g,-cab/2-L/4+k*.9,1.2,0,.8,.8,1.8,.3,C('#b97a45'));wheels([-L/2+1.3,L/2-1.2],.5,1);return g}
 if(/^tram/.test(m)){const RF=C('#d9dde0');
  if(m==='tram3'){const n=3,sl=(L-.6)/n;for(let k=0;k<n;k++){const x=-L/2+.3+sl*(k+.5);roundBox(g,x,.32,0,sl-.35,3.05,2.4,.85,T);roundBox(g,x,1.45,0,sl-.9,1.35,2.44,.45,GL);roundBox(g,x,3.3,0,sl*.55,.42,1.5,.2,RF);if(k<n-1)roundBox(g,x+sl/2,.45,0,.5,2.7,2.1,.25,DK);
    for(const s of[-1,1])roundBox(g,x-sl*.18,.2,s*1.0,1.6,.5,.35,.15,DK)}
   for(const s of[-1,1]){ell(s*(L/2-.25),1.75,0,.75,1.4,1.18,T);ell(s*(L/2-.3),2.15,0,.55,.6,1.05,GL);for(const z of[-.6,.6])g.ball(null,s*(L/2+.38),.95,z,.13,s>0?YL:C('#e0402a'),8)}
   g.cyl(null,0,3.7,0,.05,.05,1.1,5,DK);g.box(null,0,4.75,0,1.2,.06,.5,DK);return g}
  roundBox(g,0,.45,0,L-1.2,2.55,2.3,.55,T);roundBox(g,0,1.3,0,L-1.15,.16,2.33,.08,CR);winRow(-L/2+1.4,L/2-1.4,2.05,.8,Math.max(4,Math.floor(L/1.7)));
  for(const s of[-1,1]){roundBox(g,s*(L/2-.35),.45,0,.9,2.2,2,.4,T);g.ball(null,s*(L/2+.15),1.2,0,.17,YL,8)}
  if(m==='tram1'){roundBox(g,0,3.0,0,L-1.3,.14,2.3,.07,CR);for(let x=-L/2+1;x<=L/2-1;x+=1.3)for(const s of[-1,1])g.cyl(null,x,3.1,s*1.1,.04,.04,.75,4,DK);
   for(const s of[-1,1])roundBox(g,0,3.82,s*1.1,L-1.4,.08,.08,.04,DK);for(let x=-L/2+1.8;x<L/2-1.5;x+=1.6)roundBox(g,x,3.15,0,.6,.45,1.7,.2,C('#9a6a42'));
   for(let k=0;k<5;k++)roundBox(g,-L/2+.6+k*.18,.5+k*.55,0,.3,.12,.8,.05,DK)}
  else{roundBox(g,0,3.0,0,L-1.3,.32,2.2,.16,RF);const pm=new Float32Array([.55,.83,0,0,-.83,.55,0,0,0,0,1,0,-L/4,3.3,0,1]);g.cyl(pm,0,0,0,.045,.045,3.4,5,DK)}
  wheels([-L/2+2.2,L/2-2.2],.38,1.0);return g}
 const old=m==='bus1',round=m==='bus2';
 if(round){roundBox(g,-.6,.45,0,L-1.6,2.6,2.5,.9,T);ell(L/2-1.4,1.55,0,1.5,1.12,1.25,T);ell(L/2-1.1,2.25,0,1.05,.42,1.1,GL);roundBox(g,0,1.3,0,L-.4,.22,2.53,.1,CR)}
 else{roundBox(g,0,.4,0,L,old?2.6:2.9,2.5,old?.5:.7,T);roundBox(g,0,old?2.95:3.2,0,L-.4,.25,2.35,.12,old?DK:C('#d9dde0'));roundBox(g,L/2-.02,1.6,0,.08,1.25,2,.3,GL);roundBox(g,0,1.25,0,L+.02,.18,2.52,.08,old?CR:WH)}
 winRow(-L/2+1,L/2-(round?2.4:1.6),2,round?.8:old?.75:1,Math.max(3,Math.floor(L/(old?1.6:2))));wheels([-L/2+1.6,L/2-1.7],.5,1.05);for(const s of[-1,1])g.ball(null,L/2+.02,.9,s*.8,.16,YL,8);return g}
const _bmRoad=buildModels;buildModels=function(){_bmRoad();if(!E.r3||!E.toon)return;
 const base=['cart','car1','car2','car3'],mod=['hatch','sedan','van','suv','hatch','sedan','van','sedan'];
 while(MOD.cars.length<12)MOD.cars.push(null);MOD.cars.modern=[4,5,6,7,8,9,10,11];for(let i=0;i<MOD.cars.length;i++){const k=i<4?base[i]:mod[(i-4)%mod.length];MOD.cars[i]=E.mesh(toonRoadGeo(k))}
 for(const v of RVEH)MOD.bus[v.id]=()=>E.mesh(toonBusGeo(v))};

/* nez lisse « lofté » : sections en rectangle très arrondi dont la hauteur et la largeur varient le long du nez.
   patches : [t0,t1,k0,k1,couleur] = pièces collées sur la surface (pare-brise, bandeau) */
function loftNose(g,x0,x1,top,bot,hw,col,patches,ex){const NA=32,NT=16,rings=[],E2=ex||.45;
 const sec=(t,ext,dx)=>{const x=x0+(x1-x0)*t+(dx||0),tp=top(t),bt=bot(t),w=hw(t),yc=(tp+bt)/2,hy=Math.max(.02,(tp-bt)/2),ring=[];
  for(let k=0;k<NA;k++){const a=k/NA*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a),sz=Math.sign(ca)*Math.pow(Math.abs(ca),E2),sy=Math.sign(sa)*Math.pow(Math.abs(sa),E2);ring.push([x,yc+hy*sy*ext,w*sz*ext])}return ring};
 for(let i=0;i<=NT;i++)rings.push(sec(i/NT,1));
 const cl=Math.abs(x1-x0)*.07;for(let k=1;k<=4;k++){const a=k/4*Math.PI/2;rings.push(sec(1,Math.max(.03,Math.cos(a)),Math.sign(x1-x0)*cl*Math.sin(a)))}
 const R=rings.length,c0=[x0,(top(0)+bot(0))/2,0];
 const nrm=(i,k)=>{const a=rings[Math.min(R-1,i+1)][k],b=rings[Math.max(0,i-1)][k],c2=rings[i][(k+1)%NA],d=rings[i][(k+NA-1)%NA],p=rings[i][k];
  const u=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],v=[c2[0]-d[0],c2[1]-d[1],c2[2]-d[2]];let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  const l=Math.hypot(n[0],n[1],n[2])||1;n=n.map(q=>q/l);if(n[0]*(p[0]-c0[0])+n[1]*(p[1]-c0[1])+n[2]*p[2]<0)n=n.map(q=>-q);return n};
 const k0=g.vc;for(let i=0;i<R;i++)for(let k=0;k<NA;k++){const p=rings[i][k],n=nrm(i,k);g.v(null,p[0],p[1],p[2],n[0],n[1],n[2],col)}
 for(let i=0;i<R-1;i++)for(let k=0;k<NA;k++){const a=k0+i*NA+k,b=k0+i*NA+(k+1)%NA;g.i.push(a,a+NA,b+NA,a,b+NA,b)}
 for(const P of patches||[]){const[t0,t1,ka,kb,pc]=P,S=8,Wd=kb-ka+1,kg=g.vc;
  for(let s=0;s<=S;s++){const t=t0+(t1-t0)*s/S,r=sec(t,1),ri=Math.min(R-1,Math.round(t*NT));for(let k=ka;k<=kb;k++){const kk=(k+NA)%NA,p=r[kk],n=nrm(ri,kk);g.v(null,p[0]+n[0]*.035,p[1]+n[1]*.035,p[2]+n[2]*.035,n[0],n[1],n[2],pc)}}
  for(let s=0;s<S;s++)for(let k=0;k<Wd-1;k++){const a=kg+s*Wd+k;g.i.push(a,a+Wd,a+Wd+1,a,a+Wd+1,a+1)}}}
{const _vg2=vehGeo0;vehGeo0=function(v){if(!E.r3||!E.toon||(v.mod!=='elec2'&&v.mod!=='tgv'))return _vg2(v);const L=v.len,T=C('#ffffff',1),GL=C('#8fd0f5'),CR=C('#cfc9ba'),DK=C('#3a3f45');
 const bl=v.mod==='elec2'?L-3.2:0,bx=L/2-8.5,oq=Geo.prototype.quad;
 // on retire les plaques plates du nez d'origine, remplacées par un nez lisse
 Geo.prototype.quad=function(m,a,b,c2,d,col){if(!m){const xs=[a,b,c2,d].map(p=>p[0]);if(v.mod==='elec2'?xs.every(x=>Math.abs(x)>=bl/2-.02):xs.every(x=>x>=bx-.02))return this}return oq.call(this,m,a,b,c2,d,col)};
 let g;try{g=_vg2(v)}finally{Geo.prototype.quad=oq}
 const ez=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
 if(v.mod==='elec2'){for(const s of[-1,1]){
   // profil « nez cassé » : pare-brise incliné vers l'arrière en haut, face basse inclinée vers l'arrière en bas, pointe à mi-hauteur
   loftNose(g,s*(bl/2-.35),s*(L/2-.02),t=>4.6-1.25*ez((t-.12)/.88),t=>1.45+1.7*Math.pow(ez((t-.6)/.4),1.3),t=>1.49-.1*t*t,T,
    [[.3,.9,4,12,GL],[.74,.97,21,27,CR]],.42)}}
 else{loftNose(g,bx-.4,L/2+.15,t=>4.36-2.5*Math.pow(t,1.35),t=>1.28+.22*Math.pow(t,2),t=>1.47-.62*t*t,T,[[.22,.6,3,13,GL],[.78,.97,22,26,DK]],.5)}
 return g}}
