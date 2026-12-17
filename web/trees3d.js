/* Arbres réalistes : tronc, branches et feuillage en plaques texturées (amas de feuilles, rameaux de sapin).
   Uniquement avec le moteur three.js (mode 8) ; l'ancien moteur garde les arbres simples. */
'use strict';
const _buildModelsT=buildModels;
buildModels=function(){_buildModelsT();if(!E.r3||E.toon)return;
 let sd=12345;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const nrm=(x,y,z)=>{const l=Math.hypot(x,y,z)||1;return[x/l,y/l,z/l]};
 const rx=a=>{const c=Math.cos(a),s=Math.sin(a);return new Float32Array([1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1])};
 const BARK=(sh)=>[.93,.5,sh,0];
 // plaque : centre p, axes A (demi-largeur, sens u) et B (demi-hauteur, sens v), normales depuis le centre du houppier
 function card(g,p,A,B,u0,u1,shade,ctr,up){const k=g.vc;
  for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const x=p[0]+A[0]*a+B[0]*b,y=p[1]+A[1]*a+B[1]*b,z=p[2]+A[2]*a+B[2]*b;
   const n=nrm(x-ctr[0],(y-ctr[1])+up,z-ctr[2]);g.v(null,x,y,z,n[0],n[1],n[2],[u0+(a+1)/2*(u1-u0),(1-b)/2,shade,1])}
  g.i.push(k,k+1,k+2,k,k+2,k+3)}
 function branch(g,y0,yaw,tilt,len,r){g.cyl(M4.mul(M4.trs(0,y0,0,yaw,1,1,1),rx(tilt)),0,0,0,r,r*.45,len,5,BARK(.55))}
 function crown(g,ctr,rad,n,sz,dark){for(let i=0;i<n;i++){
   const a=rnd()*6.283,e=Math.acos(rnd()*2-1),d=Math.pow(rnd(),.45);
   const p=[ctr[0]+Math.sin(e)*Math.cos(a)*rad[0]*d,ctr[1]+Math.cos(e)*rad[1]*d,ctr[2]+Math.sin(e)*Math.sin(a)*rad[2]*d];
   const yaw=rnd()*6.283,tilt=(rnd()-.5)*1.1,s=sz*(.8+rnd()*.45)/2,cy=Math.cos(yaw),sy=Math.sin(yaw),ct=Math.cos(tilt),st=Math.sin(tilt);
   const A=[cy*s,0,-sy*s],B=[sy*st*s,ct*s,cy*st*s];
   const hgt=(p[1]-ctr[1])/rad[1],shade=.62+.34*Math.max(0,hgt*.5+.5)+rnd()*.1;
   card(g,p,A,B,0,.5,shade,ctr,.4)}}
 // feuillu
 let g=new Geo();g.cyl(null,0,0,0,.36,.22,4.6,7,BARK(.62));
 for(let i=0;i<5;i++)branch(g,2.6+i*.45,i*1.3+rnd(),.55+rnd()*.35,2.4+rnd(),.13);
 crown(g,[0,6.2,0],[3.4,2.8,3.4],46,2.7);crown(g,[.4,7.7,-.3],[2.3,1.4,2.3],12,2.3);crown(g,[-1.6,5.2,1.2],[1.6,1.2,1.6],8,2.2);
 MOD.treeD=E.mesh(g);MOD.treeD.geo.userData.leaf=true;
 // conifère
 g=new Geo();g.cyl(null,0,0,0,.3,.07,10.2,6,BARK(.5));
 for(let y=1.5,t=0;y<9.6;y+=.62,t++){const R=2.9*(1-(y-1.4)/8.8)+.4,nb=y<7?6:4;
  for(let j=0;j<nb;j++){const a=j/nb*6.283+t*.55+rnd()*.3,dr=-.32-rnd()*.15,D=nrm(Math.cos(a),dr,Math.sin(a)),Tg=[-Math.sin(a),0,Math.cos(a)];
   const w=R*.42+.25,Bv=nrm(Tg[0],.45,Tg[2]);const p=[D[0]*R*.52,y+D[1]*R*.52,D[2]*R*.52];
   card(g,p,[D[0]*R*.52,D[1]*R*.52,D[2]*R*.52],[Bv[0]*w,Bv[1]*w,Bv[2]*w],.5,.875,.62+.38*(y/9.6)+rnd()*.08,[0,y-1.2,0],.3)}}
 for(const a of[0,1.57]){const c=Math.cos(a),s=Math.sin(a);card(g,[0,10.1,0],[0,.9,0],[c*.45,0,s*.45],.5,.875,1,[0,8.5,0],.5)}
 MOD.treeC=E.mesh(g);MOD.treeC.geo.userData.leaf=true;
 // peuplier
 g=new Geo();g.cyl(null,0,0,0,.28,.12,7.5,6,BARK(.6));for(let i=0;i<6;i++)branch(g,1.6+i*.9,i*1.1,.25+rnd()*.15,1.6,.08);
 crown(g,[0,6.2,0],[1.5,4.3,1.5],34,1.9);MOD.treeP=E.mesh(g);MOD.treeP.geo.userData.leaf=true};
