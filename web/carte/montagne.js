/* Montagne habitée (nouvelles parties) : hameaux de chalets, granges d'alpage, chapelles,
   remontées mécaniques et pistes de ski taillées dans la forêt autour des stations.
   Tout est regroupé en quelques gros maillages par zone (fluide sur mobile). */
'use strict';
const ALP={made:false,ch:[],lifts:[],meshes:null,lm:null};
const SKI_TOWNS={'Chamonix':[1924,3],'Megève':[1933,3],'Val-d’Isère':[1936,3],'Bourg-Saint-Maurice':[1960,2],'Briançon':[1941,2],'Modane':[1950,1],'Albertville':[1955,1]};
function alpGen(W2){ALP.made=true;ALP.skirt=undefined;ALP.ch=[];ALP.lifts=[];ALP.meshes=null;ALP.lm=null;if(!(W.gv>=6)||typeof alpF!=='function')return;
 const r=rng((W2.seed||1)^0x5a1f3),tw=W2.towns,MW=WD.MW,MD=WD.MD,BX=REG.box||{x0:MW*.6,x1:MW*.99,z0:MD*.03,z1:MD*.73},rx=()=>BX.x0+r()*(BX.x1-BX.x0),rz=()=>BX.z0+r()*(BX.z1-BX.z0);
 const farTown=(x,z,d)=>tw.every(t=>Math.hypot(t.x-x,t.z-z)>t.Rs+d),okSpot=(x,z,sl)=>{const h=W2.h0At(x,z);return h>110&&h<500&&W2.slope(x,z)<sl&&!RD.near(x,z,9)&&!W2.inds.some(q=>Math.hypot(q.x-x,q.z-z)<160)};
 /* hameaux : quelques chalets serrés autour d'un replat, souvent près d'une route */
 let nh=0;for(let k=0;k<2600&&nh<52;k++){const x=rx(),z=rz();if(alpF(x,z)<.35||!okSpot(x,z,.2)||!farTown(x,z,550))continue;
  if(!RD.near(x,z,320)&&r()<.65)continue;if(ALP.ch.some(c=>c.h0&&Math.hypot(c.x-x,c.z-z)<700))continue;nh++;
  const n=3+((r()*5)|0),ry0=r()*6.28;ALP.ch.push({x,z,ry:ry0,k:0,s:1,h0:1});for(let i=1;i<n;i++){const a=r()*6.28,d=16+r()*34,cx=x+Math.cos(a)*d,cz=z+Math.sin(a)*d;if(!okSpot(cx,cz,.32)||ALP.ch.some(c=>Math.hypot(c.x-cx,c.z-cz)<14))continue;ALP.ch.push({x:cx,z:cz,ry:ry0+(r()<.5?0:Math.PI/2)+(r()-.5)*.3,k:r()<.25?1:0,s:.85+r()*.3})}
  if(r()<.35){const a=r()*6.28,cx=x+Math.cos(a)*60,cz=z+Math.sin(a)*60;if(okSpot(cx,cz,.3))ALP.ch.push({x:cx,z:cz,ry:r()*6.28,k:2,s:1})}}
 /* granges et chalets d'alpage isolés sur les pâturages */
 for(let k=0;k<1800;k++){const x=rx(),z=rz();const h=W2.h0At(x,z);if(alpF(x,z)<.4||h<240||h>520||W2.slope(x,z)>.28||RD.near(x,z,10)||!farTown(x,z,300))continue;if(ALP.ch.some(c=>Math.hypot(c.x-x,c.z-z)<120))continue;ALP.ch.push({x,z,ry:r()*6.28,k:1,s:.9+r()*.3});if(ALP.ch.filter(c=>c.k===1).length>170)break}
 /* stations de ski : remontées qui montent la pente la plus franche, piste taillée dans la forêt */
 for(const t of tw){const S=SKI_TOWNS[t.name];if(!S)continue;const[y0,nl]=S;let made=0;
  for(let tr=0;tr<40&&made<nl;tr++){const a0=r()*6.28;let x=t.x+Math.cos(a0)*(t.Rs+70),z=t.z+Math.sin(a0)*(t.Rs+70);if(W2.h0At(x,z)<2||RD.near(x,z,12))continue;
   const pts=[{x,z}];let dir=a0;for(let s=0;s<22;s++){let best=null;for(let da=-.6;da<=.61;da+=.3){const a=dir+da,nx=x+Math.cos(a)*55,nz=z+Math.sin(a)*55,h=W2.h0At(nx,nz);if(!best||h>best.h)best={a,x:nx,z:nz,h}}
    if(best.h-W2.h0At(x,z)<4||best.h>700)break;dir=best.a;x=best.x;z=best.z;pts.push({x,z})}
   const gain=W2.h0At(pts[pts.length-1].x,pts[pts.length-1].z)-W2.h0At(pts[0].x,pts[0].z);if(pts.length<5||gain<90)continue;
   if(ALP.lifts.some(L=>L.pts.some(p=>pts.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<90))))continue;
   /* ligne droite entre gare aval et gare amont, pylônes réguliers */const A=pts[0],Bp=pts[pts.length-1];ALP.lifts.push({pts,A,B:Bp,y0:y0+made*9,town:t.name});made++}}
 /* Aiguille du Midi : grand téléphérique de Chamonix vers le sommet le plus haut des environs */
 {const t=tw.find(o=>o.name==='Chamonix');if(t){let best=null;for(let a=0;a<64;a++)for(let d=900;d<=3600;d+=150){const x=t.x+Math.cos(a/64*6.283)*d,z=t.z+Math.sin(a/64*6.283)*d;if(x<200||z<200||x>MW-200||z>MD-200)continue;const h=W2.h0At(x,z);if(!best||h>best.h)best={x,z,h}}
  if(best&&best.h-W2.h0At(t.x,t.z)>250){const dx=best.x-t.x,dz=best.z-t.z,L=Math.hypot(dx,dz),A={x:t.x+dx/L*(t.Rs+60),z:t.z+dz/L*(t.Rs+60)},M={x:A.x+(best.x-A.x)*.55,z:A.z+(best.z-A.z)*.55};
   ALP.lifts.push({big:true,A,M,B:{x:best.x,z:best.z},pts:[A,M,{x:best.x,z:best.z}],y0:1955,town:'Chamonix'})}}}
 /* les pistes et les remontées dégagent la forêt */
 /* grille : on ne compare chaque arbre qu'aux chalets et pylônes voisins */const GR=new Map(),gk=(x,z)=>Math.floor(x/60)*100000+Math.floor(z/60),put=(x,z,r)=>{for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const k=gk(x+a*60,z+b*60);(GR.get(k)||GR.set(k,[]).get(k)).push([x,z,r])}};
 for(const L of ALP.lifts){if(L.big)continue;const n=Math.ceil(Math.hypot(L.B.x-L.A.x,L.B.z-L.A.z)/15);for(let i=0;i<=n;i++)put(L.A.x+(L.B.x-L.A.x)*i/n,L.A.z+(L.B.z-L.A.z)*i/n,24);for(const p of L.pts)put(p.x,p.z,26)}for(const c of ALP.ch)put(c.x,c.z,c.k===0?11:9);
 if(GR.size)W2.trees=W2.trees.filter(q=>{const L=GR.get(gk(q.x,q.z));return!L||!L.some(([x,z,r])=>Math.hypot(x-q.x,z-q.z)<r)})}
{const _pt=W.placeTrees;W.placeTrees=function(r){_pt.call(this,r);try{alpGen(this)}catch(e){console.error(e)}}}

/* ---------- maillages ---------- */
function alpBuild(){const CH=1600,map=new Map(),key=(x,z)=>Math.floor(x/CH)+','+Math.floor(z/CH),get=k=>{let g=map.get(k);if(!g){g=new Geo();map.set(k,g)}return g};
 const ST=C('#9d958a'),WD1=C('#7a5236'),WD2=C('#5e3f2a'),RF=C('#4c4f55'),RF2=C('#6b5a48'),WH=C('#f0ebe0'),WIN=C('#2a3038'),FL=C('#c0473a');
 for(const c of ALP.ch){const g=get(key(c.x,c.z)),y=W.hAt(c.x,c.z)-.3,m=M4.trs(c.x,y,c.z,c.ry,c.s,c.s,c.s);
  if(c.k===0){/* chalet savoyard : soubassement de pierre, étage en bois, grand toit débordant, balcon fleuri */g.box(m,0,0,0,9,3.2,11,ST);g.box(m,0,3.2,0,9,3.4,11,WD1);g.roof(m,0,6.6,0,10.6,3.6,13.4,RF);
   g.box(m,0,3.6,5.9,8,.25,1.2,WD2);g.box(m,0,3.85,6.45,8,.9,.12,WD2);g.box(m,0,4.75,6.45,8,.25,.3,FL);for(const x of[-2.5,2.5])g.box(m,x,1.2,5.55,1.2,1.4,.12,WIN);g.box(m,0,4.4,5.56,1.4,1.5,.12,WIN);g.box(m,2.8,7.5,-2,.9,2.2,.9,ST)}
  else if(c.k===1){/* grange d'alpage */g.box(m,0,0,0,8,4,10,WD2);g.roof(m,0,4,0,9.4,3,11.4,RF2);g.box(m,0,0,5.05,3,3,.12,C('#3b2a1e'))}
  else{/* chapelle de hameau */g.box(m,0,0,0,6,5,9,WH);g.roof(m,0,5,0,7,3,10,RF);g.box(m,0,0,-5,2.4,9,2.4,WH);g.cyl(m,0,9,-5,1.4,0,3.5,8,RF);g.box(m,0,2,-6.25,.8,1.4,.1,WIN)}}
 ALP.meshes=[];for(const[k,g]of map){const[i,j]=k.split(',').map(Number),cx=(i+.5)*CH,cz=(j+.5)*CH;ALP.meshes.push({m:E.mesh(g),cull:[cx,W.hAt(cx,cz),cz,CH*.8],cx,cz})}
 /* remontées : un maillage par appareil (elles apparaissent avec leur année) */
 const bigLift=L=>{const g=new Geo(),ST=C('#cfc8ba'),RK=C('#6e6a66'),CA=C('#2a2c30'),RE=C('#c8372d'),pts=[L.A,L.M,L.B],tops=[];
  pts.forEach((p,i)=>{const y=W.hAt(p.x,p.z),m=M4.trs(p.x,y-.4,p.z,0,1,1,1);if(i<2){g.box(m,0,0,0,12,9,10,ST);g.roof(m,0,9,0,12.6,2.4,10.6,C('#5a5f66'));tops.push([p.x,y+11,p.z])}
   else{/* l'aiguille rocheuse et la gare sommitale accrochée */g.cyl(m,0,-6,0,9,2.2,26,6,RK);g.box(m,4,14,0,10,7,8,ST);g.box(m,-1,20,0,4,10,4,ST);g.cyl(m,-1,30,0,.6,.15,14,6,C('#d8d8d8'));g.box(m,-1,36,0,.2,.6,3,RE);tops.push([p.x,y+20,p.z])}});
  for(let i=1;i<tops.length;i++){const a=tops[i-1],b=tops[i];for(const off of[-1.6,1.6]){const m=M4.basis(a[0],a[1],a[2]+off,b[0]-a[0],b[1]-a[1],b[2]-a[2]);g.box(m,Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/2,-.1,0,Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),.2,.2,CA)}
   const t=.4,cx=a[0]+(b[0]-a[0])*t,cy=a[1]+(b[1]-a[1])*t-4.5,cz=a[2]+(b[2]-a[2])*t;g.box(null,cx,cy,cz,4.6,3.6,3.4,RE);g.box(null,cx,cy+1.4,cz-1.71,3.8,1.4,.1,C('#9fc3dc'));g.box(null,cx,cy+3.6,cz,.3,1,.3,CA)}
  const cx=(L.A.x+L.B.x)/2,cz=(L.A.z+L.B.z)/2,len=Math.hypot(L.B.x-L.A.x,L.B.z-L.A.z);return{m:E.mesh(g),y0:L.y0,cull:[cx,W.hAt(cx,cz)+150,cz,len*.6+80]}};
 ALP.lm=ALP.lifts.map(L=>{if(L.big)return bigLift(L);const g=new Geo(),P=C('#6d737a'),CA=C('#2a2c30'),SS=C('#c9c2b4'),RD2=C('#b8432f');const{A,B}=L,dx=B.x-A.x,dz=B.z-A.z,len=Math.hypot(dx,dz),n=Math.max(2,Math.round(len/70)),ry=-Math.atan2(dz,dx);
  const tops=[];for(let i=0;i<=n;i++){const t=i/n,x=A.x+dx*t,z=A.z+dz*t,y=W.hAt(x,z),H=i===0||i===n?6:11;tops.push([x,y+H,z]);
   if(i===0||i===n){const m=M4.trs(x,y-.3,z,ry,1,1,1);g.box(m,0,0,0,9,5,7,SS);g.roof(m,0,5,0,10,2,8,RD2);g.box(m,0,5,0,2,1.5,8,P)}else{const m=M4.trs(x,y-.5,z,ry,1,1,1);g.box(m,0,0,0,.7,H,.7,P);g.box(m,0,H-.4,0,.6,.5,5,P)}}
  for(let i=1;i<tops.length;i++)for(const off of[-2.2,2.2]){const a=tops[i-1],b=tops[i],ox=-Math.sin(-ry)*off*0,oz=off;const ax=a[0]+Math.sin(ry)*off,az=a[2]+Math.cos(ry)*off,bx=b[0]+Math.sin(ry)*off,bz=b[2]+Math.cos(ry)*off,ddx=bx-ax,ddy=b[1]-a[1],ddz=bz-az,Lc=Math.hypot(ddx,ddy,ddz);
   const m=M4.basis(ax,a[1],az,ddx,ddy,ddz);g.box(m,Lc/2,-.08,0,Lc,.16,.16,CA);
   for(let s=12;s<Lc-6;s+=24){const t=s/Lc;const mm=M4.trs(ax+ddx*t,a[1]+ddy*t-2.2,az+ddz*t,ry,1,1,1);g.box(mm,0,0,0,1.4,.2,.8,C(off<0?'#d0473a':'#2f6fa8'));g.box(mm,0,.2,0,.12,2,.12,CA)}}
  const cx=(A.x+B.x)/2,cz=(A.z+B.z)/2;return{m:E.mesh(g),y0:L.y0,cull:[cx,W.hAt(cx,cz)+40,cz,len*.6+40]}})}
{const _so=sceneObjs;sceneObjs=function(){const o=_so();try{if(W.gv>=6&&ALP.made&&(ALP.ch.length||ALP.lifts.length)){if(!ALP.meshes)alpBuild();const tx=E.cam.tx,tz=E.cam.tz,R=Math.min(9000,E.cam.dist*2.6+2500);
   for(const q of ALP.meshes)if(Math.hypot(q.cx-tx,q.cz-tz)<R)o.push({m:q.m,shadow:E.cam.dist<2600,cull:q.cull});const y=year();for(const q of ALP.lm)if(y>=q.y0&&Math.hypot(q.cull[0]-tx,q.cull[2]-tz)<R)o.push({m:q.m,shadow:false,cull:q.cull})}}catch(e){console.error(e)}return o}}
/* ---------- au-delà du bord de la carte : le relief continue jusqu'à l'horizon (pas de falaise dans le vide) ---------- */
function skirtBuild(){const g=new Geo(),MW=WD.MW,MD=WD.MD,nz=mkNoise((W.seed||1)+777),D=[0,120,350,800,1500,2600,4200,6500],step=150;
 const col=(h,a,x,z)=>{if(h>620)return[.93,.95,.99];if(h>470)return[.55,.53,.5];if(a>.3)return[.36,.52,.26];const R=typeof regionAt==='function'?regionAt(Math.min(MW-1,Math.max(1,x)),Math.min(MD-1,Math.max(1,z))):0;return R===3?[.58,.56,.36]:R===2?[.47,.5,.33]:[.44,.55,.31]};
 const side=(n,P,O)=>{/* P(t) : point du bord ; O : direction vers l'extérieur */for(let i=0;i<n;i++){const t0=i*step,t1=Math.min(n*step,(i+1)*step);const rows=[];
  for(const t of[t0,t1]){const p=P(t),he=W.hAt(Math.min(MW-1,Math.max(1,p.x)),Math.min(MD-1,Math.max(1,p.z))),a=typeof alpF==='function'?alpF(Math.min(MW-1,Math.max(1,p.x)),Math.min(MD-1,Math.max(1,p.z))):0;
   rows.push(D.map(d=>{const x=p.x+O[0]*d,z=p.z+O[1]*d,f=d/D[D.length-1],m=1-Math.abs(nz(x/1800,z/1800)*2-1),hh=he<1?-6:Math.max(-6,he*(1-f)*(1-f*.4)+a*(1-f*.6)*Math.pow(m,1.4)*650*Math.min(1,d/600));return{x,z,y:hh,c:col(hh,a,p.x,p.z)}}))}
  const[A,B]=rows;for(let k=0;k<D.length-1;k++){const a=A[k],b=B[k],c=B[k+1],d=A[k+1];if(a.y<-5&&b.y<-5&&c.y<-5&&d.y<-5)continue;const v=.86+.24*nz((a.x+c.x)/700,(a.z+c.z)/700),cc=[(a.c[0]+c.c[0])/2*v,(a.c[1]+c.c[1])/2*v,(a.c[2]+c.c[2])/2*(v*.96)];g.quad(null,[a.x,a.y,a.z],[b.x,b.y,b.z],[c.x,c.y,c.z],[d.x,d.y,d.z],cc)}}};/* une seule face : le matériau est double face (deux faces superposées faisaient des rayures) */
 side(Math.ceil(MW/step),t=>({x:t,z:0}),[0,-1]);side(Math.ceil(MW/step),t=>({x:t,z:MD}),[0,1]);side(Math.ceil(MD/step),t=>({x:0,z:t}),[-1,0]);side(Math.ceil(MD/step),t=>({x:MW,z:t}),[1,0]);
 return g.vc?E.mesh(g):null}
{const _so=sceneObjs;sceneObjs=function(){const o=_so();try{if(W.gv>=7&&typeof BORD17!=='undefined')o.push(...BORD17.objs());else if(W.gv>=6&&W.towns&&W.towns.length){if(ALP.skirt===undefined||ALP.skirtSeed!==W.seed){ALP.skirt=skirtBuild();ALP.skirtSeed=W.seed}if(ALP.skirt)o.push({m:ALP.skirt,shadow:false})}}catch(e){console.error(e)}return o}}
