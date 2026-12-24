/* Monde : relief, rivière, forêts, villes, industries */
'use strict';
const WD={MW:24000,MD:16000,G:12.5,T:64};WD.NX=WD.MW/WD.G+1;WD.NZ=WD.MD/WD.G+1;
const CARGO={
 pax:{n:'Voyageurs',c:'#3f6fa8',r:200,b:28},
 charbon:{n:'Charbon',c:'#2b2b2b',r:120,b:25},
 bois:{n:'Bois',c:'#9a6332',r:125,b:25},
 cereales:{n:'Céréales',c:'#d6b443',r:130,b:28},
 march:{n:'Marchandises',c:'#b8432f',r:220,b:60},
 petrole:{n:'Pétrole',c:'#2a2622',r:140,b:30},
 carburant:{n:'Carburant',c:'#d18b2c',r:210,b:55},
 fer:{n:'Minerai de fer',c:'#8a4b3a',r:125,b:25},
 acier:{n:'Acier',c:'#7d8a96',r:200,b:50}};
const INDT={
 mine:{n:'Mine de charbon',s:'Mine',prod:'charbon',base:45},
 centrale:{n:'Centrale électrique',s:'Centrale',acc:['charbon']},
 foret:{n:'Exploitation forestière',s:'Forêt',prod:'bois',base:40},
 scierie:{n:'Scierie',s:'Scierie',acc:['bois'],out:'march'},
 ferme:{n:'Ferme céréalière',s:'Ferme',prod:'cereales',base:40},
 usine:{n:'Usine agroalimentaire',s:'Usine',acc:['cereales'],out:'march'},
 puits:{n:'Puits de pétrole',s:'Puits',prod:'petrole',base:40},
 raffinerie:{n:'Raffinerie',s:'Raffinerie',acc:['petrole'],out:'carburant'},
 minefer:{n:'Mine de fer',s:'Mine de fer',prod:'fer',base:42},
 acierie:{n:'Aciérie',s:'Aciérie',acc:['fer','charbon'],out:'acier'}};

function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function mkNoise(seed){const r=rng(seed),P=new Uint16Array(512),V=new Float32Array(256);for(let i=0;i<256;i++){P[i]=i;V[i]=r()}
 for(let i=255;i>0;i--){const j=(r()*(i+1))|0;[P[i],P[j]]=[P[j],P[i]]}for(let i=0;i<256;i++)P[i+256]=P[i];
 const f=(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,X=xi&255,Y=yi&255,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
  const a=V[P[P[X]+Y]],b=V[P[P[X+1]+Y]],c=V[P[P[X]+Y+1]],d=V[P[P[X+1]+Y+1]];return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};f.P=P;f.V=V;return f}
/* même bruit, lu sur une grille régulière : tout ce qui dépend de la colonne ou de la ligne n'est calculé qu'une fois */
class NoiseG{constructor(n,N,fx){this.P=n.P;this.V=n.V;this.X=new Uint8Array(N);this.U=new Float64Array(N);this.A=new Float64Array(257);this.B=new Float64Array(257);this.v=0;for(let i=0;i<N;i++){const x=fx(i),xi=Math.floor(x),f=x-xi;this.X[i]=xi&255;this.U[i]=f*f*(3-2*f)}}
 row(y){const yi=Math.floor(y),f=y-yi,Y=yi&255,P=this.P,V=this.V,A=this.A,B=this.B;this.v=f*f*(3-2*f);for(let X=0;X<257;X++){const q=P[X]+Y;A[X]=V[P[q]];B[X]=V[P[q+1]]}}
 at(i){const X=this.X[i],u=this.U[i],v=this.v,a=this.A[X],b=this.A[X+1],c=this.B[X],d=this.B[X+1];return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}}
const sstep=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};

const W={
 seed:1,H0:null,Hh:null,towns:[],inds:[],trees:[],
 hAt(x,z){const G=WD.G,mx=WD.MW-.001,mz=WD.MD-.001;x=(x>0?x<mx?x:mx:0)/G;z=(z>0?z<mz?z:mz:0)/G;const i=x|0,j=z|0,u=x-i,v=z-j,N=WD.NX,H=this.Hh;
  const a=H[j*N+i],b=H[j*N+i+1],c=H[(j+1)*N+i],d=H[(j+1)*N+i+1];/* mêmes triangles que le maillage du terrain : routes, bâtiments et arbres posés exactement sur le sol */return u+v<=1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v)},
 /* sol d'origine : le même tableau que le sol actuel, plus la liste des cases que le joueur a terrassées */
 h0k(k){const O=this.HO;return O&&O.size?O.get(k)??this.H0[k]:this.H0[k]},
 h0Uni(){this.HO=new Map();if(this.H0===this.Hh)return;const A=this.H0,B=this.Hh;let n=0;for(let k=0;k<A.length;k++)if(A[k]!==B[k]){n++;if(n>400000)return;this.HO.set(k,A[k])}this.H0=B},
 h0At(x,z){const G=WD.G,mx=WD.MW-.001,mz=WD.MD-.001;x=(x>0?x<mx?x:mx:0)/G;z=(z>0?z<mz?z:mz:0)/G;const i=x|0,j=z|0,u=x-i,v=z-j,N=WD.NX,H=this.H0;
  let a=H[j*N+i],b=H[j*N+i+1],c=H[(j+1)*N+i],d=H[(j+1)*N+i+1];const O=this.HO;if(O&&O.size){const k=j*N+i;a=O.get(k)??a;b=O.get(k+1)??b;c=O.get(k+N)??c;d=O.get(k+N+1)??d}/* mêmes triangles que le maillage du terrain : routes, bâtiments et arbres posés exactement sur le sol */return u+v<=1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v)},
 pickH(x,z){return(x<0||z<0||x>WD.MW||z>WD.MD)?-14:Math.max(0,W.hAt(x,z))},
 slope(x,z){const e=6;return Math.hypot(this.hAt(x+e,z)-this.hAt(x-e,z),this.hAt(x,z+e)-this.hAt(x,z-e))/(2*e)},
 gen(seed){
  const t00=performance.now();this.seed=seed;const r=rng(seed),n1=mkNoise(seed+1),n2=mkNoise(seed+2),n3=mkNoise(seed+3),nf=mkNoise(seed+4),nr=mkNoise(seed+5);
  this.nf=nf;this.nd=mkNoise(seed+6);
  const NX=WD.NX,NZ=WD.NZ,G=WD.G,raw=new Float32Array(NX*NZ);
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=i*G,z=j*G;
   let v=.58*n1(x/2600,z/2600)+.25*n2(x/1000,z/1000)+.11*n3(x/380,z/380)+.04*n3(x/120+50,z/120)+.02*n2(x/40+9,z/40);
   const ridge=1-Math.abs(n2(x/3000+9,z/3000)*2-1);v+=ridge*ridge*.1;
   const ed=Math.min(x,z,WD.MW-x,WD.MD-z)+(n3(x/900+70,z/900)-.5)*1100;v-=.7*(1-sstep(150,1600,ed));raw[j*NX+i]=v}
  const smp=[];for(let k=0;k<raw.length;k+=37)smp.push(raw[k]);smp.sort((a,b)=>a-b);const wl=smp[(smp.length*.23)|0],hi=smp[(smp.length*.997)|0];
  const H=new Float32Array(NX*NZ);for(let k=0;k<H.length;k++){const t=(raw[k]-wl)/(hi-wl);H[k]=t>0?Math.pow(t,1.5)*78:Math.max(-24,t*90)}
  // massifs montagneux (nouvelles parties) : un ou deux, loin des bords
  if(W.gv>=6&&typeof regionsTerrain==='function')regionsTerrain(H,NX,NZ,G,seed,r);
  if(W.gv>=3&&W.gv<6){const nm=1+(r()<.5?1:0),nmo=mkNoise(seed+9);for(let q=0;q<nm;q++){const cx=WD.MW*(.15+.7*r()),cz=WD.MD*(.18+.64*r()),RR=1800+r()*1400,ax=.7+r()*.6;
    for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=i*G,z=j*G,dx=(x-cx)/(RR*ax),dz=(z-cz)/RR,d=Math.hypot(dx,dz);if(d>1)continue;const k=j*NX+i;if(H[k]<1)continue;
     const fall=Math.pow(1-d*d,2.2),r1=1-Math.abs(nmo(x/520,z/520)*2-1),r2=1-Math.abs(nmo(x/210+40,z/210)*2-1);H[k]+=fall*(30+170*(r1*r1*.65+r2*r2*.35)*Math.min(1,(1-d)*2.2))}}}
  // deux rivières sinueuses
  const g6=W.gv>=6,rivers=g6?[x=>WD.MD*(.22+.24*nr(x/4200,3.3))+Math.sin(x/900+seed%7)*220,x=>WD.MD*(.44+.2*nr(x/3800,7.7))+Math.sin(x/700+seed%5)*180]:[x=>WD.MD*(.32+.36*nr(x/4200,3.3))+Math.sin(x/900+seed%7)*220,x=>WD.MD*(.6+.3*nr(x/3800,7.7))+Math.sin(x/700+seed%5)*180];this.riverZ=rivers[0];
  for(const rz of rivers){const x0=g6?WD.MW*(.03+.12*r()):WD.MW*(.08+.3*r()),x1=g6?WD.MW*(.42+.15*r()):WD.MW*(.62+.3*r());for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=i*G;if(x<x0||x>x1)continue;const z=j*G,d=Math.abs(z-rz(x)),k=j*NX+i;
   const wid=sstep(x0,x0+1500,x);if(d<150){const w=sstep(18+wid*10,150,d),e=sstep(x0,x0+450,x)*(1-sstep(x1-450,x1,x)),cv=H[k]*w-5.5*(1-w);H[k]=Math.min(H[k],H[k]*(1-e)+cv*e)}}}/* fondu aux deux bouts : plus de mur en travers de la vallée */
  // bords en pente douce vers le socle
  this.H0=H;this.Hh=Float32Array.from(H);
  this.forestN=(x,z)=>.62*nf(x/420,z/420)+.38*nf(x/110+20,z/110);
  const T=[performance.now()],tk=()=>T.push(performance.now());tk();this.marks=[];this.placeTowns(r);tk();this.placeInds(r);tk();RD.gen(r);tk();for(const t of this.towns)makeSlots(t);tk();this.placeMarks(r);tk();this.placeTrees(r);tk();this.genT=T.map((v,i)=>i?Math.round(v-T[i-1]):Math.round(v-t00));
 },
 edgeSea(x,z){return Math.min(x,z,WD.MW-x,WD.MD-z)<2400},
 placeInds(r){
  this.inds=[];const base=['mine','centrale','foret','scierie','ferme','usine','puits','raffinerie','minefer','acierie','ferme','foret','mine','puits','minefer','ferme'],list=[];for(let k=0;k<64;k++)list.push(base[k%base.length]);
  for(const type of list){for(let k=0;k<4000;k++){
   const x=300+r()*(WD.MW-600),z=300+r()*(WD.MD-600),h=this.h0At(x,z);if(h<2||h>70)continue;
   if(type==='foret'&&this.forestN(x,z)<.5&&k<2000)continue;
   let ok=true;for(let a=0;a<10;a++){const xx=x+Math.cos(a*.63)*55,zz=z+Math.sin(a*.63)*55;if(this.h0At(xx,zz)<1||Math.abs(this.h0At(xx,zz)-h)>9)ok=false}if(!ok)continue;
   if(this.towns.some(t=>Math.hypot(t.x-x,t.z-z)<t.Rs+160))continue;if(this.inds.some(d=>Math.hypot(d.x-x,d.z-z)<(d.type===type?1400:600)))continue;if(this.marks.some(m=>Math.hypot(m.x-x,m.z-z)<120))continue;
   let near=this.towns[0],bd=1e9;for(const t of this.towns){const d=Math.hypot(t.x-x,t.z-z);if(d<bd){bd=d;near=t}}
   const d={id:this.inds.length,type,x,z,ry:r()*Math.PI*2,near:near?near.name:'',lvl:1,stock:0,served:false,last:0,sm:0};
   this.inds.push(d);this.flatten(x,z,58,h);break}}},
 /* aplanit un disque (industrie, gare) */
 flatten(x,z,rad,h){const G=WD.G,NX=WD.NX,i0=Math.max(0,Math.floor((x-rad-30)/G)),i1=Math.min(NX-1,Math.ceil((x+rad+30)/G)),j0=Math.max(0,Math.floor((z-rad-30)/G)),j1=Math.min(WD.NZ-1,Math.ceil((z+rad+30)/G));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const d=Math.hypot(i*G-x,j*G-z),w=1-sstep(rad,rad+30,d),k=j*NX+i;if(this.Hh[k]<0)continue;this.Hh[k]=this.Hh[k]*(1-w)+h*w;this.H0[k]=this.Hh[k]}},
 placeTrees(r){
  this.trees=[];
  const tw=this.towns;for(let z=8;z<WD.MD-8;z+=20)for(let x=8;x<WD.MW-8;x+=20){
   const px=x+(r()-.5)*18,pz=z+(r()-.5)*18,h=this.h0At(px,pz);if(h<1.2||h>100)continue;
   const f=this.forestN(px,pz),g3=W.gv>=3?.035:0;let p=f>.56-g3?.8:f>.52-g3?.3:.006;if(r()>p)continue;
   if(tw.some(t=>{const R=t.Rs*(W.gv>=2?1.3:1)+20;return Math.abs(t.x-px)<R&&Math.abs(t.z-pz)<R&&Math.hypot(t.x-px,t.z-pz)<R}))continue;if(this.inds.some(d=>Math.abs(d.x-px)<75&&Math.abs(d.z-pz)<75))continue;if(this.marks.some(m=>Math.abs(m.x-px)<40&&Math.abs(m.z-pz)<40))continue;if(RD.near(px,pz,7))continue;
   const q=r(),ty=h>45?(q<.75?1:0):(q<.22?1:q<.3?2:0);this.trees.push({x:px,z:pz,s:.75+r()*.6,t:ty,c:r(),ok:true})}
  townTrees(r)},
 /* bande de champs autour des villes / fermes */
 fieldAt(x,z){for(const t of this.towns){if(Math.abs(x-t.x)>t.Rs+420||Math.abs(z-t.z)>t.Rs+420)continue;const d=Math.hypot(x-t.x,z-t.z);if(d<t.Rs+20||d>t.Rs+400)continue;const ca=Math.cos(t.ang),sa=Math.sin(t.ang),u=(x-t.x)*ca+(z-t.z)*sa,v=-(x-t.x)*sa+(z-t.z)*ca;
   const fu=Math.floor(u/70),fv=Math.floor(v/45),hh=Math.abs(Math.sin(fu*12.9898+fv*78.233)*43758.5)%1;if(hh<.55)return hh/.55;return -1}
  for(const d of this.inds)if(d.type==='ferme'&&Math.abs(x-d.x)<240&&Math.abs(z-d.z)<240){const dd=Math.hypot(x-d.x,z-d.z);if(dd>60&&dd<240){const fu=Math.floor((x-d.x)/60),fv=Math.floor((z-d.z)/40),hh=Math.abs(Math.sin(fu*12.9898+fv*78.233)*43758.5)%1;return hh}}
  return -1},
 /* terrain en tuiles avec niveaux de détail */
 buildTerrain(){if(this.tiles)for(const t of this.tiles)for(const m of t.m)E.free(m);
  const T=WD.T,TW=Math.ceil((WD.NX-1)/T),TH=Math.ceil((WD.NZ-1)/T),G=WD.G;this.tiles=[];
  for(let j=0;j<TH;j++)for(let i=0;i<TW;i++)this.tiles.push({i,j,cx:(i+.5)*T*G,cz:(j+.5)*T*G,m:[null,null,null,null]});
  const w=new Geo(),M=WD.MW,D=WD.MD,wc=C('#2f6f86'),X=30000;w.quad(null,[-X,0,-X],[-X,0,D+X],[M+X,0,D+X],[M+X,0,-X],wc);this.water=E.mesh(w);
  const b=new Geo();b.quad(null,[-X,-26,-X],[M+X,-26,-X],[M+X,-26,D+X],[-X,-26,D+X],C('#2a4f55'));this.base=E.mesh(b)},
 tileMesh(t,lod){return TACHES.vite(this.tileGen(t,lod))},
 *tileGen(t,lod){const T=WD.T,st=1<<lod,n=T/st+1,G=WD.G,NX=WD.NX,NZ=WD.NZ,H=this.Hh,/* mailles traversées par un quai : redécoupées en 5 × 5 pour que la terre s'arrête net derrière le mur */qc=lod===0&&typeof QUAI!=='undefined'&&QUAI.walls.length?QUAI.mailles():null,tc=lod===0&&typeof TUNP!=='undefined'&&W.gv>=7?TUNP.mailles():null,QL=[],vc0=n*n+4*n;if(qc||tc)for(let b=0;b<n-1;b++)for(let a=0;a<n-1;a++){const id=(t.j*T+b)*NX+t.i*T+a;const A=qc&&qc.get(id),B=tc&&tc.get(id);if(A||B)QL.push([a,b,A,B])}const vc=vc0+QL.length*56,P=new Float32Array(vc*3),N=new Float32Array(vc*3),Cc=new Float32Array(vc*4);
  /* niveaux de détail : un point grossier prend le fond de l'eau s'il y en a dans sa maille (fleuves étroits continus de loin) */
  const mr=W.gv>=7&&typeof C7!=='undefined'&&C7.grid?C7.grid.SEA:null;const lowW=(gi,gj,h)=>{if(st===1||h<=0)return h;/* au bord de la mer, la côte garde sa hauteur : seuls les fleuves étroits sont creusés */if(mr&&C7.bil(mr,gi*G,gj*G)<st*G*1.5)return h;const r=st>>1;let mn=h;for(let jj=Math.max(0,gj-r);jj<=Math.min(NZ-1,gj+r);jj++)for(let ii=Math.max(0,gi-r);ii<=Math.min(NX-1,gi+r);ii++){const q=H[jj*NX+ii];if(q<mn)mn=q}return mn<0?mn:h};
  let v=0;const put=(gi,gj,dy)=>{gi=Math.min(NX-1,gi);gj=Math.min(NZ-1,gj);const k=gj*NX+gi,h=lowW(gi,gj,H[k]);
   const hl=H[gj*NX+Math.max(0,gi-st)],hr=H[gj*NX+Math.min(NX-1,gi+st)],hd=H[Math.max(0,gj-st)*NX+gi],hu=H[Math.min(NZ-1,gj+st)*NX+gi];
   let nx=hl-hr,ny=2*G*st,nz=hd-hu;const l=Math.hypot(nx,ny,nz);nx/=l;ny/=l;nz/=l;const x=gi*G,z=gj*G;
   P[v*3]=x;P[v*3+1]=h+dy;P[v*3+2]=z;N[v*3]=nx;N[v*3+1]=ny;N[v*3+2]=nz;const c=this.groundCol(x,z,h,1-ny,k);Cc[v*4]=c[0];Cc[v*4+1]=c[1];Cc[v*4+2]=c[2];Cc[v*4+3]=W.gv>=6&&typeof regionAt==='function'?regionAt(x,z)*.25:0;v++};
  const i0=t.i*T,j0=t.j*T;for(let b=0;b<n;b++){for(let a=0;a<n;a++)put(i0+a*st,j0+b*st,0);yield}
  const sk=v;for(let a=0;a<n;a++)put(i0+a*st,j0,-14);for(let a=0;a<n;a++)put(i0+a*st,j0+(n-1)*st,-14);for(let b=0;b<n;b++)put(i0,j0+b*st,-14);for(let b=0;b<n;b++)put(i0+(n-1)*st,j0+b*st,-14);
  const I=new Uint32Array((n-1)*(n-1)*6+4*(n-1)*6+QL.length*270),qs=new Set(QL.map(c=>c[1]*n+c[0]));let q=0;
  for(let b=0;b<n-1;b++)for(let a=0;a<n-1;a++){const p=b*n+a;if(qs.has(p))continue;I[q++]=p;I[q++]=p+n;I[q++]=p+1;I[q++]=p+1;I[q++]=p+n;I[q++]=p+n+1}
  for(let a=0;a<n-1;a++){for(const[top,sb]of[[a,sk],[(n-1)*n+a,sk+n]]){const s2=sb+a;I[q++]=top;I[q++]=top+1;I[q++]=s2;I[q++]=s2;I[q++]=top+1;I[q++]=s2+1}}
  for(let b=0;b<n-1;b++){for(const[top,sb,step]of[[b*n,sk+2*n,n],[b*n+n-1,sk+3*n,n]]){const s2=sb+b;I[q++]=top;I[q++]=top+step;I[q++]=s2;I[q++]=s2;I[q++]=top+step;I[q++]=s2+1}}
  for(const[a,b,sg,tl]of QL){yield;const p=b*n+a,K=[p,p+1,p+n,p+n+1],v0=v;for(let y=0;y<6;y++)for(let x=0;x<6;x++){const u=x/5,w=y/5,W4=u+w<=1?[1-u-w,u,w,0]:[0,1-w,1-u,u+w-1],X=P[p*3]+u*G,Z=P[p*3+2]+w*G;let h=0,nx=0,ny=0,nz=0;for(let k=0;k<4;k++){const f=W4[k],o=K[k];h+=P[o*3+1]*f;nx+=N[o*3]*f;ny+=N[o*3+1]*f;nz+=N[o*3+2]*f;for(let c=0;c<4;c++)Cc[v*4+c]+=Cc[o*4+c]*f}
    const sd=sg?QUAI.cote(sg,X,Z):null;if(sd!=null&&sd>-2.7){h=Math.min(h,-1.7);nx=nz=0;ny=1}else if(sd!=null){nx=nz=0;ny=1}
    if(tl){const h2=TUNP.h(tl,X,Z,h);if(h2!==h){h=h2}}
    P[v*3]=X;P[v*3+1]=h;P[v*3+2]=Z;N[v*3]=nx;N[v*3+1]=ny;N[v*3+2]=nz;v++}
   for(let y=0;y<5;y++)for(let x=0;x<5;x++){const o=v0+y*6+x;I[q++]=o;I[q++]=o+6;I[q++]=o+1;I[q++]=o+1;I[q++]=o+6;I[q++]=o+7}
   /* jupe sous les quatre bords : aucune fente au raccord avec les mailles voisines */
   {const B=[];for(let x=0;x<5;x++)B.push(v0+x);for(let y=0;y<5;y++)B.push(v0+y*6+5);for(let x=5;x>0;x--)B.push(v0+30+x);for(let y=5;y>0;y--)B.push(v0+y*6);const s0=v;for(const o of B){P[v*3]=P[o*3];P[v*3+1]=P[o*3+1]-1.5;P[v*3+2]=P[o*3+2];N[v*3]=N[o*3];N[v*3+1]=N[o*3+1];N[v*3+2]=N[o*3+2];for(let c=0;c<4;c++)Cc[v*4+c]=Cc[o*4+c];v++}
    for(let k=0;k<20;k++){const n=(k+1)%20;I[q++]=B[k];I[q++]=s0+k;I[q++]=B[n];I[q++]=B[n];I[q++]=s0+k;I[q++]=s0+n}}}
  const mr0=E.meshRaw(P,N,Cc,qs.size?I.slice(0,q):I);if(lod>=2){/* loin : le relief se dessine par grands carrés */const N8=new Int8Array(N.length),C8=new Uint8Array(Cc.length);for(let i=0;i<N.length;i++)N8[i]=Math.round(N[i]*127);for(let i=0;i<Cc.length;i++)C8[i]=Math.max(0,Math.min(255,Math.round(Cc[i]*255)));mr0.A2=mr0.A1=[P,N8,C8,I]}return mr0},
 terrainObjs(){const out=[],e=E.eye,c=E.cam;let best=1e9,choix=null;
  for(const t of this.tiles){const h=Math.max(0,this.hAt(t.cx,t.cz));if(!E.vis(t.cx,h,t.cz,600))continue;
   const d=Math.hypot(t.cx-e[0],h-e[1],t.cz-e[2]);let lod=d<1500?0:d<3200?1:d<7000?2:3;
   let m=t.m[lod];if(!m){if(window.POSE_VITE){m=t.m[lod]=this.tileMesh(t,lod)}else{const pr=d/1500+(this.proche===t?-9:0);if(pr<best){best=pr;choix=[t,lod]}for(let l=lod-1;l>=0;l--)if(t.m[l]){m=t.m[l];break}if(!m)for(let l=lod+1;l<4;l++)if(t.m[l]){m=t.m[l];break}if(!m){m=t.m[3]=this.tileMesh(t,3)}}}
   out.push({m,mode:1})}
  if(choix&&!TACHES.a('terrain')){const[t,l]=choix;t.enc=1;TACHES.lance('terrain',this.tileGen(t,l),m=>{if(t.enc!==1){E.free(m);return}t.enc=0;if(t.m[l])E.free(t.m[l]);t.m[l]=m},2)}return out},
 markDirty(x0,z0,x1,z1){const S=WD.T*WD.G;for(const t of this.tiles){const ax=t.i*S,az=t.j*S;if(ax>x1+20||az>z1+20||ax+S<x0-20||az+S<z0-20)continue;t.enc=2;for(let l=0;l<4;l++){E.free(t.m[l]);t.m[l]=null}}},
 refreshTerrain(i0,j0,i1,j1){const G=WD.G;this.markDirty(i0*G,j0*G,i1*G,j1*G)},
 groundCol(x,z,h,sl,k){
  const n=this.nd(x/40,z/40),mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
  let c;
  if(h<-.3){const d=Math.min(1,-h/14);c=mix([.62,.64,.46],[.14,.27,.3],d)}
  else if(h<1.1)c=mix([.8,.76,.58],[.5,.63,.31],sstep(.15,1.1,h));
  else{c=mix([.47,.62,.28],[.56,.66,.33],n);c=mix(c,[.5,.57,.32],sstep(30,55,h/(W.gv>=7?6:1)));c=mix(c,[.58,.57,.48],sstep(62,80,h/(W.gv>=7?6:1)));
   const f=this.forestN(x,z);if(f>.5&&h<100)c=mix(c,[.33,.43,.21],sstep(.5,.6,f));
   const fl=this.fieldAt(x,z);if(fl>=0){const P=[[.82,.72,.38],[.55,.67,.3],[.62,.5,.33],[.74,.76,.4],[.45,.58,.26]];c=mix(c,P[Math.floor(fl*5)%5],.85)}}
  if(this.Hh[k]!==this.h0k(k)&&h>0)c=mix(c,[.62,.55,.44],Math.min(1,Math.abs(this.Hh[k]-this.h0k(k))/2.5)*.8);
  /* centres-villes : sol de pierre et de cours pavées au lieu de la pelouse entre les immeubles */
  if(h>0&&this.towns)for(const t of this.towns){if(t.tier>2)continue;const dx=x-t.x,dz=z-t.z,R=t.Rs*(t.tier===0?.7:t.tier===1?.5:.32);if(dx*dx+dz*dz>R*R*1.3)continue;const f=Math.sqrt(dx*dx+dz*dz)/R,u=(1-sstep(.7,1.12,f))*(t.tier===0?.9:.75);if(u>0){const st=mix([.70,.665,.585],[.63,.6,.53],n);c=mix(c,st,u)}}
  c=mix(c,[.55,.53,.5],sstep(.45,.75,sl));
  return c},
 /* déformation le long d'une voie : pts = [{x,z,h}] (non pont) */
 deform(pts,core,blend){
  const G=WD.G,NX=WD.NX,NZ=WD.NZ;if(!pts.length)return;let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const p of pts){x0=Math.min(x0,p.x);z0=Math.min(z0,p.z);x1=Math.max(x1,p.x);z1=Math.max(z1,p.z)}
  const R=core+blend,i0=Math.max(0,Math.floor((x0-R)/G)),i1=Math.min(NX-1,Math.ceil((x1+R)/G)),j0=Math.max(0,Math.floor((z0-R)/G)),j1=Math.min(NZ-1,Math.ceil((z1+R)/G));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*NX+i;if(this.h0k(k)<-.2)continue;const vx=i*G,vz=j*G;let bw=0,bh=0;
   for(const p of pts){const d=Math.hypot(vx-p.x,vz-p.z);if(d>R)continue;const w=1-sstep(core,R,d);if(w>bw){bw=w;bh=p.h}}
   if(bw>0)this.Hh[k]=this.Hh[k]*(1-bw)+bh*bw}
  this.refreshTerrain(i0-1,j0-1,i1+1,j1+1,true)},
};
