/* TOUT EST ROND (style dessiné) — réglé à la source, dans l'outil qui fabrique tous les modèles du jeu.
   Boîtes : arêtes adoucies pour les lieux uniques. Cylindres et boules : assez de côtés pour ne plus voir de facettes. Poutres : rondes.
   Les versions vues de loin restent légères (tri16). Les points sont partagés : pas plus de mémoire qu'avant. */
'use strict';
const ROND17={on:!window.__rondoff};
(()=>{
const P=Geo.prototype,_box=P.box,_cyl=P.cyl,_ball=P.ball,PI2=Math.PI*2,ech=m=>m?Math.max(Math.hypot(m[0],m[1],m[2]),Math.hypot(m[4],m[5],m[6]),Math.hypot(m[8],m[9],m[10])):1,actif=()=>ROND17.on&&E.r3&&E.toon;
const cotes=(n,R)=>n<5?n:Math.max(n,R>6?28:R>2?20:R>.7?14:R>.25?10:6);
P.ball=function(m,x,y,z,r,col,seg=6){if(!actif())return _ball.apply(this,arguments);const R=r*ech(m),n=Math.max(seg,R>2?16:R>.8?14:R>.35?10:6),h=n>>1,k0=this.vc;
 for(let j=0;j<=h;j++){const t=j/h*Math.PI,s=Math.sin(t),c=Math.cos(t);for(let i=0;i<=n;i++){const a=i/n*PI2,X=s*Math.cos(a),Z=s*Math.sin(a);this.v(m,x+r*X,y+r*c,z+r*Z,X,c,Z,col)}}
 for(let j=0;j<h;j++)for(let i=0;i<n;i++){const a=k0+j*(n+1)+i,b=a+n+1;if(j<h-1)this.i.push(a,b,b+1);if(j)this.i.push(a,b+1,a+1)}return this};
P.cyl=function(m,x,y,z,r1,r2,h,seg,col,cap=true){if(!actif()||seg<5)return _cyl.apply(this,arguments);const R=Math.max(r1,r2)*ech(m),n=cotes(seg,R),sl=(r1-r2)/h,k0=this.vc;
 for(let i=0;i<=n;i++){const a=i/n*PI2,c=Math.cos(a),s=Math.sin(a);this.v(m,x+c*r1,y,z+s*r1,c,sl,s,col);this.v(m,x+c*r2,y+h,z+s*r2,c,sl,s,col)}
 for(let i=0;i<n;i++){const a=k0+i*2;this.i.push(a,a+3,a+2,a,a+1,a+3)}
 if(cap&&r2>0){const q=this.vc;this.v(m,x,y+h,z,0,1,0,col);for(let i=0;i<=n;i++){const a=i/n*PI2;this.v(m,x+Math.cos(a)*r2,y+h,z+Math.sin(a)*r2,0,1,0,col)}for(let i=0;i<n;i++)this.i.push(q,q+2+i,q+1+i)}return this};
/* boîte : un pan fin par arête, éclairé comme un arrondi ; mêmes 24 points, dessous ouvert comme avant */
P.box=function(m,x,y,z,w,h,d,col,top){/* demandé modèle par modèle (lieux uniques, monuments) : sur toute la ville, cela coûterait 130 Mo */if(!actif()||!ROND17.fort)return _box.apply(this,arguments);const e=m?ech(m):1,mn=Math.min(w,h,d);/* les pièces fines (moins de 20 cm) gardent leurs arêtes : à l'écran l'arrondi ne se verrait pas, et la mémoire du téléphone est comptée */if(!(mn*e>.2)||Math.max(w,h,d)*e<1||mn<=0||0)return _box.apply(this,arguments);
 const r=Math.min(mn*.24,.16/e),O=[x-w/2,y,z-d/2],S=[w,h,d],k0=this.vc,ct=top||col;for(let a=0;a<3;a++)for(let q=0;q<8;q++){const p=[0,0,0],n=[0,0,0];for(let b=0;b<3;b++){const u=q>>b&1;p[b]=O[b]+(u?S[b]:0)+(b===a||b===1&&!u?0:u?-r:r)}n[a]=q>>a&1?1:-1;this.v(m,p[0],p[1],p[2],n[0],n[1],n[2],a===1&&q&2?ct:col)}
 const I=this.i,A=(a,q)=>k0+a*8+q,sg=(q,b)=>q>>b&1?1:-1,t=(a,b,c,s)=>s>0?I.push(a,b,c):I.push(a,c,b);
 for(let a=0;a<3;a++){const b=(a+1)%3,c=(a+2)%3,B=1<<b,D=1<<c;for(const u of[0,1]){if(a===1&&!u)continue;const q=u<<a,s=u?1:-1;t(A(a,q),A(a,q|B),A(a,q|B|D),s);t(A(a,q),A(a,q|B|D),A(a,q|D),s)}
  /* pans le long de l'axe a, entre les faces b et c */for(const hb of[0,1])for(const hc of[0,1]){if(b===1&&!hb||c===1&&!hc)continue;const q=(hb<<b)|(hc<<c),s=(hb?1:-1)*(hc?1:-1);t(A(b,q),A(b,q|1<<a),A(c,q|1<<a),-s);t(A(b,q),A(c,q|1<<a),A(c,q),-s)}}
 for(let q=0;q<8;q++)if(q&2)t(A(0,q),A(1,q),A(2,q),sg(q,0)*sg(q,1)*sg(q,2));return this};
/* poutre : ronde dès qu'elle est assez grosse pour qu'on voie sa forme */
{const _p=MK.poutre;MK.poutre=function(g,p,q,w,c){if(!actif()||w<.2)return _p.apply(this,arguments);return ROND17.tige(g,[p,q],[w*.54,w*.54],c)}}
/* tige qui passe par plusieurs points, avec un rayon à chacun : troncs, mâts, branches */
ROND17.tige=(g,L,R,c)=>{const n=cotes(8,Math.max(...R)),k0=g.vc,N=L.length;let A=null;for(let i=0;i<N;i++){const a=L[Math.max(0,i-1)],b=L[Math.min(N-1,i+1)],d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)||1;d[0]/=l;d[1]/=l;d[2]/=l;if(!A)A=Math.abs(d[1])>.9?[1,0,0]:[0,1,0];const k=A[0]*d[0]+A[1]*d[1]+A[2]*d[2];A=[A[0]-d[0]*k,A[1]-d[1]*k,A[2]-d[2]*k];const la=Math.hypot(...A)||1;A=A.map(v=>v/la);const B=[d[1]*A[2]-d[2]*A[1],d[2]*A[0]-d[0]*A[2],d[0]*A[1]-d[1]*A[0]];
  for(let s=0;s<=n;s++){const t=s/n*PI2,u=Math.cos(t),v=Math.sin(t),X=A[0]*u+B[0]*v,Y=A[1]*u+B[1]*v,Z=A[2]*u+B[2]*v,r=R[i];g.v(null,L[i][0]+X*r,L[i][1]+Y*r,L[i][2]+Z*r,X,Y,Z,c)}}
 for(let i=0;i<N-1;i++)for(let s=0;s<n;s++){const a=k0+i*(n+1)+s,b=a+n+1;g.i.push(a,a+1,b+1,a,b+1,b)}
 for(const[i,sg]of[[0,-1],[N-1,1]]){const o=L[i],e=L[i?N-2:1],d=[o[0]-e[0],o[1]-e[1],o[2]-e[2]],l=Math.hypot(...d)||1,q=g.vc;g.v(null,o[0],o[1],o[2],d[0]/l,d[1]/l,d[2]/l,c);for(let s=0;s<=n;s++){const k=(k0+i*(n+1)+s)*3;g.v(null,g.p[k],g.p[k+1],g.p[k+2],d[0]/l,d[1]/l,d[2]/l,c)}for(let s=0;s<n;s++)sg>0?g.i.push(q,q+1+s,q+2+s):g.i.push(q,q+2+s,q+1+s)}};
/* palmier dessiné : tronc souple et annelé, palmes en arc bien larges au bout rond, cœur en boule */
ROND17.palmier=(g,x,y,z,h,k=0,ec=1)=>{const f=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)},px=1.6*(f(k,1)-.5),pz=1.6*(f(k,2)-.5),L=[],R=[],N=6;for(let i=0;i<=N;i++){const t=i/N;L.push([x+px*t*t,y-.3+(h+.3)*t,z+pz*t*t]);R.push((.36-.14*t+(i===0?.1:0))*ec)}ROND17.tige(g,L,R,C('#a98a63'));
 const T=L[N];for(let i=1;i<N*2;i++){const t=i/N/2,p=[x+px*t*t,y-.3+(h+.3)*t,z+pz*t*t],r=(.36-.14*t+.045)*ec;g.cyl(null,p[0],p[1]-.07,p[2],r,r*.96,.15,10,C(i&1?'#8f7250':'#98794f'),true)}
 g.ball(null,T[0],T[1]+.05,T[2],.52*ec,C('#8a7a4a'),10);for(let q=0;q<4;q++)g.ball(null,T[0]+Math.cos(q*1.57+k)*.42*ec,T[1]-.28,T[2]+Math.sin(q*1.57+k)*.42*ec,.2*ec,C('#d9913f'),8);
 for(let q=0;q<12;q++){const a=q*PI2/12*1+(q&1?.13:0)+k,u=q&1,l=(u?2.8:3.5)*ec,c=Math.cos(a),s=Math.sin(a),n=6,W=[.16,.46,.62,.66,.56,.34,.06],co=C(u?'#69b04c':'#55983f'),cd=C(u?'#5a9c42':'#478638'),mo=u?1.15:.55,ch=u?1.5:2.3,O=[];
  for(let i=0;i<=n;i++){const t=i/n,r=l*(t-.12*t*t),Y=T[1]+.2+(mo*2.2*t-ch*t*t)*ec,wd=W[i]*ec;O.push([T[0]+c*r,Y,T[2]+s*r,wd])}
  /* deux moitiés repliées de chaque côté de la nervure, vues des deux côtés */
  for(const sd of[-1,1]){const k0=g.vc;for(const o of O){const nx=-s*sd,nz=c*sd;g.v(null,o[0],o[1],o[2],nx*.25+c*.2,.95,nz*.25+s*.2,co);g.v(null,o[0]+nx*o[3],o[1]-o[3]*.42,o[2]+nz*o[3],nx*.6+c*.2,.75,nz*.6+s*.2,sd>0?co:cd)}for(let i=0;i<n;i++){const A=k0+i*2;sd>0?g.i.push(A,A+3,A+2,A,A+1,A+3):g.i.push(A,A+2,A+3,A,A+3,A+1)}
   const k1=g.vc;for(const o of O){const nx=-s*sd,nz=c*sd;g.v(null,o[0],o[1]-.03,o[2],0,-1,0,cd);g.v(null,o[0]+nx*o[3],o[1]-o[3]*.42-.03,o[2]+nz*o[3],0,-1,0,cd)}for(let i=0;i<n;i++){const A=k1+i*2;sd>0?g.i.push(A,A+2,A+3,A,A+3,A+1):g.i.push(A,A+3,A+2,A,A+1,A+3)}}}};
/* arbres : couronnes en boules bien rondes qui se fondent, tronc évasé */
let env=0;const _bm=buildModels;buildModels=function(){if(!env){env=1;const _g=markGeo;markGeo=function(t){const f=ROND17.fort;ROND17.fort=true;try{return _g(t)}catch(e){/* un modèle en erreur ne doit jamais éteindre l'image : il est remplacé par un petit socle et noté au journal */console.error('modèle '+t,e);const g=new Geo();g.box(null,0,0,0,4,.4,4,C('#d8cdb5'));return g}finally{ROND17.fort=f}}}_bm();if(!actif())return;let g=new Geo();ROND17.palmier(g,0,0,0,7.3,1);E.free&&MOD.treePalm&&E.free(MOD.treePalm);MOD.treePalm=E.mesh(g)};
})();
