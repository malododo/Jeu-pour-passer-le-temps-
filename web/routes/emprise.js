/* Emprises : après la pose des lieux, aucun bâtiment ordinaire ne doit empiéter sur un monument,
   un parvis, un jardin, ni sur la chaussée d'une route. On prend l'emprise réelle du modèle (boîte englobante tournée)
   et les segments complets des routes, pas seulement leurs points. */
'use strict';
const EMPR={fp:{}};
function markFootprint(type,body){const key=type+(body?'#b':'');if(EMPR.fp[key]!==undefined)return EMPR.fp[key];let r=null;if(typeof EMPR7!=='undefined'&&EMPR7[key]!==undefined)return EMPR.fp[key]=EMPR7[key];
 try{const g=markGeo(type);if(g&&g.p&&g.p.length){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;const P=g.p;for(let i=0;i<P.length;i+=3){const y=P[i+1];if(y>60||(body&&y<1.2))continue;x0=Math.min(x0,P[i]);x1=Math.max(x1,P[i]);z0=Math.min(z0,P[i+2]);z1=Math.max(z1,P[i+2])}if(x1>x0)r=[x0,x1,z0,z1]}}catch(e){}
 return EMPR.fp[key]=r}
function slotPoly(S,sh){const hw=S.w/2-sh,hl=S.l/2-sh,c=Math.cos(S.ry),s=Math.sin(S.ry);return[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{const lx=a*hw,lz=b*hl;return[S.x+lx*c+lz*s,S.z-lx*s+lz*c]})}
function polyHit(A,B){for(const P of[A,B])for(let i=0;i<P.length;i++){const a=P[i],c=P[(i+1)%P.length],ax=-(c[1]-a[1]),az=c[0]-a[0];let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const q of A){const v=q[0]*ax+q[1]*az;a0=Math.min(a0,v);a1=Math.max(a1,v)}for(const q of B){const v=q[0]*ax+q[1]*az;b0=Math.min(b0,v);b1=Math.max(b1,v)}if(a1<=b0||b1<=a0)return false}return true}
function blockFootprints(W2){
 // monuments et lieux
 for(const m of W2.marks){const f=markFootprint(m.type);if(!f)continue;const t=W2.towns.find(q=>q.name===m.town);if(!t)continue;const c=Math.cos(m.ry||0),s=Math.sin(m.ry||0),M=1.2;
  const P=[[f[0]-M,f[2]-M],[f[1]+M,f[2]-M],[f[1]+M,f[3]+M],[f[0]-M,f[3]+M]].map(([lx,lz])=>[m.x+lx*c+lz*s,m.z-lx*s+lz*c]),R=Math.hypot(f[1]-f[0],f[3]-f[2])/2+30;
  t.slots.forEach((S,k)=>{if(t.blocked.has(k)||Math.abs(S.x-m.x)>R||Math.abs(S.z-m.z)>R)return;if(polyHit(P,slotPoly(S,.3)))t.blocked.add(k)})}
 // chaussées : chaque segment de route, à sa demi-largeur réelle
 const G=new Map(),gk=(x,z)=>Math.floor(x/40)*100000+Math.floor(z/40);
 for(const e of RD.edges){if(!e||e.dead)continue;const hw=e.av?7:e.ru?2.4:e.kind==='route'?RDhw(e,4.2):3.6;for(let i=1;i<e.pts.length;i++){const a=e.pts[i-1],b=e.pts[i],n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/20));
  for(let k=0;k<=n;k++){const key=gk(a.x+(b.x-a.x)*k/n,a.z+(b.z-a.z)*k/n);let L=G.get(key);if(!L)G.set(key,L=[]);if(L[L.length-1]!==a)L.push(a,b,hw)}}}
 const sd=(px,pz,a,b)=>{const dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((px-a.x)*dx+(pz-a.z)*dz)/l)),ex=px-a.x-dx*t,ez=pz-a.z-dz*t;return Math.sqrt(ex*ex+ez*ez)};
 for(const t of W2.towns)t.slots.forEach((S,k)=>{if(t.blocked.has(k))return;let P4=null;const rS=Math.hypot(S.w,S.l)/2;const gi=Math.floor(S.x/40),gj=Math.floor(S.z/40);
  for(let i=gi-1;i<=gi+1;i++)for(let j=gj-1;j<=gj+1;j++){const L=G.get(i*100000+j);if(!L)continue;for(let q=0;q<L.length;q+=3){const hw=L[q+2],d0=sd(S.x,S.z,L[q],L[q+1]);if(d0<hw){t.blocked.add(k);return}if(d0>rS+hw)continue;if(!P4)P4=slotPoly(S,.8);for(let c=0;c<4;c++)if(sd(P4[c][0],P4[c][1],L[q],L[q+1])<hw){t.blocked.add(k);return}}}})}
/* un monument traversé par une rue est décalé juste assez pour la dégager (jamais plus de 40 m, jamais dans l'eau ni sur une autre rue) */
function nudgeMarks(W2){const SKIP=new Set(['port_havre','chantier_naval','port','plage','notredame','tour_fer','jardin','jardin2','cimetiere','arc','gros_horloge']);
 const segs=[];for(const e of RD.edges){if(!e||e.dead)continue;const hw=(e.av?7:e.ru?2.4:e.kind==='route'?RDhw(e,4.2):3.6)+.6;for(let i=1;i<e.pts.length;i++)segs.push([e.pts[i-1],e.pts[i],hw])}
 const G=new Map(),gk=(x,z)=>Math.floor(x/60)*100000+Math.floor(z/60);for(const sg of segs){const a=sg[0],b=sg[1],n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/30));for(let k=0;k<=n;k++){const key=gk(a.x+(b.x-a.x)*k/n,a.z+(b.z-a.z)*k/n);let L=G.get(key);if(!L)G.set(key,L=new Set());L.add(sg)}}
 const intr=(x,z,ry,f)=>{const c=Math.cos(ry),s=Math.sin(ry),R=Math.ceil(Math.hypot(f[1]-f[0],f[3]-f[2])/120)+1,gi=Math.floor(x/60),gj=Math.floor(z/60),pts=[];
  for(let i=gi-R;i<=gi+R;i++)for(let j=gj-R;j<=gj+R;j++){const L=G.get(i*100000+j);if(!L)continue;for(const sg of L){const a=sg[0],b=sg[1],hw=sg[2];/* segment entièrement d'un même côté du monument : rien à échantillonner */{const ax=a.x-x,az=a.z-z,bx=b.x-x,bz=b.z-z,u0=ax*c-az*s,v0=ax*s+az*c,u1=bx*c-bz*s,v1=bx*s+bz*c,m=1-1e-6;if((u0<f[0]-hw+m&&u1<f[0]-hw+m)||(u0>f[1]+hw-m&&u1>f[1]+hw-m)||(v0<f[2]-hw+m&&v1<f[2]-hw+m)||(v0>f[3]+hw-m&&v1>f[3]+hw-m))continue}const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/2));
   for(let k=0;k<=n;k++){const px=a.x+(b.x-a.x)*k/n-x,pz=a.z+(b.z-a.z)*k/n-z,lx=px*c-pz*s,lz=px*s+pz*c;if(lx>f[0]-hw+1&&lx<f[1]+hw-1&&lz>f[2]-hw+1&&lz<f[3]+hw-1)pts.push([lx,lz,hw])}}}return pts};
 for(const m of W2.marks){if(SKIP.has(m.type)||m.fixe)continue;const f=markFootprint(m.type,true);if(!f)continue;let x=m.x,z=m.z,ok=false;
  for(let it=0;it<3;it++){const P=intr(x,z,m.ry||0,f);if(!P.length){ok=true;break}
   const opt=[[Math.max(...P.map(p=>p[0]-f[0]+p[2])),0],[-Math.max(...P.map(p=>f[1]+p[2]-p[0])),0],[0,Math.max(...P.map(p=>p[1]-f[2]+p[2]))],[0,-Math.max(...P.map(p=>f[3]+p[2]-p[1]))]].sort((a,b)=>Math.hypot(...a)-Math.hypot(...b));
   const[dl,dz2]=opt[0];if(Math.hypot(dl,dz2)>40)break;const c=Math.cos(m.ry||0),s=Math.sin(m.ry||0);x+=dl*c+dz2*s;z+=-dl*s+dz2*c}
  if(!ok){// recherche d'un emplacement libre tout autour (jusqu'à 130 m, en tournant aussi le monument d'un quart de tour)
   const big=Math.hypot(f[1]-f[0],f[3]-f[2])>50,lim=big?130:70;
   search:for(let r=6;r<=lim;r+=6)for(let a=0;a<24;a++){const th=a/24*6.2832,cx=m.x+Math.cos(th)*r,cz=m.z+Math.sin(th)*r;for(const dr of[0,Math.PI/2]){const ry=(m.ry||0)+dr;if(intr(cx,cz,ry,f).length)continue;
     const c=Math.cos(ry),s=Math.sin(ry);let bad=false,hmin=1e9,hmax=-1e9;for(const[lx,lz]of[[f[0],f[2]],[f[1],f[2]],[f[1],f[3]],[f[0],f[3]],[0,0]]){const h=W2.h0At(cx+lx*c+lz*s,cz-lx*s+lz*c);if(h<1.2)bad=true;hmin=Math.min(hmin,h);hmax=Math.max(hmax,h)}
     if(bad||hmax-hmin>6)continue;if(W2.marks.some(o=>o!==m&&Math.hypot(o.x-cx,o.z-cz)<Math.hypot(f[1]-f[0],f[3]-f[2])*.5+12))continue;x=cx;z=cz;m.ry=ry;ok=true;break search}}}
  if(ok&&(x!==m.x||z!==m.z)){let wet=false;const c=Math.cos(m.ry||0),s=Math.sin(m.ry||0);for(const[lx,lz]of[[f[0],f[2]],[f[1],f[2]],[f[1],f[3]],[f[0],f[3]],[0,0]])if(W2.h0At(x+lx*c+lz*s,z-lx*s+lz*c)<1.2)wet=true;
   if(!wet&&Math.hypot(x-m.x,z-m.z)<=140){m.x=x;m.z=z;W2.flatten(x,z,Math.max(10,Math.min(30,Math.hypot(f[1]-f[0],f[3]-f[2])*.35)),W2.h0At(x,z));m.nudged=true}}}
 // il reste une petite rue qui traverse le monument : on la supprime si le quartier reste desservi par ailleurs
 const deg=n=>n.e.filter(id=>{const e=RD.edges[id];return e&&!e.dead}).length;
 for(const m of W2.marks){if(SKIP.has(m.type))continue;const f=markFootprint(m.type,true);if(!f)continue;const c=Math.cos(m.ry||0),s=Math.sin(m.ry||0);
  const big=Math.hypot(f[1]-f[0],f[3]-f[2])>45;for(const e of(W.gv>=7&&typeof SLOT7!=='undefined'?SLOT7.pres(m.x,m.z,320):RD.edges)){if(!e||e.dead||e.riv||e.kind!=='rue'||((e.av||e.main)&&!big))continue;const p0=e.pts[0];if(Math.abs(p0.x-m.x)>220||Math.abs(p0.z-m.z)>220)continue;
   let hit=false;for(let i=1;i<e.pts.length&&!hit;i++){const a=e.pts[i-1],b=e.pts[i],n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/2));for(let k=0;k<=n;k++){const px=a.x+(b.x-a.x)*k/n-m.x,pz=a.z+(b.z-a.z)*k/n-m.z,lx=px*c-pz*s,lz=px*s+pz*c;if(lx>f[0]+2&&lx<f[1]-2&&lz>f[2]+2&&lz<f[3]-2){hit=true;break}}}
   if(!hit||W.gv<5)continue;const A=RD.nodes[e.a],B=RD.nodes[e.b];if(!big&&(deg(A)<3||deg(B)<3))continue;e.dead=true;e.on=false;
   const t=A.town;if(t&&t.slots)t.slots.forEach((S,k)=>{if(S.e===e.id)t.blocked.add(k)})}}}
/* chaque port reçoit une rue d'accès jusqu'au réseau de la ville (nouvelles parties) */
function portRoads(W2){if(W2.gv<5)return;for(const m of W2.marks){if(m.type!=='port'&&m.type!=='port_havre'&&m.type!=='chantier_naval')continue;const t=W2.towns.find(q=>q.name===m.town);if(!t)continue;const c=Math.cos(m.ry||0),s=Math.sin(m.ry||0);
  const sx=m.x+21*s,sz=m.z+21*c;// derrière les entrepôts, côté terre
  const cand=RD.nodes.filter(n=>n.town===t&&n.e.some(id=>{const e=RD.edges[id];return e&&!e.dead})).map(n=>[n,Math.hypot(n.x-sx,n.z-sz)]).filter(q=>q[1]<600).sort((a,b)=>a[1]-b[1]).slice(0,8);
  for(const[n,d]of cand){const N=Math.max(2,Math.ceil(d/8)),pts=[];let ok=true;for(let i=0;i<=N;i++){const x=sx+(n.x-sx)*i/N,z=sz+(n.z-sz)*i/N;pts.push({x,z});if(i>0&&i<N&&W2.h0At(x,z)<1.2)ok=false}
   for(let i=1;i<pts.length&&ok;i++)if(Math.abs(W2.h0At(pts[i].x,pts[i].z)-W2.h0At(pts[i-1].x,pts[i-1].z))/(d/N)>.14)ok=false;
   if(ok)for(const o of W2.marks){if(o===m)continue;const f=markFootprint(o.type,true);if(!f)continue;const oc=Math.cos(o.ry||0),os=Math.sin(o.ry||0);for(const p of pts){const dx=p.x-o.x,dz=p.z-o.z,lx=dx*oc-dz*os,lz=dx*os+dz*oc;if(lx>f[0]-5&&lx<f[1]+5&&lz>f[2]-5&&lz<f[3]+5){ok=false;break}}if(!ok)break}
   if(!ok)continue;const A=rdNode(sx,sz);A.town=t;const e=rdEdge(A,n,pts,'rue');e.user=false;e.ever=true;e.port=true;break}}}
/* sols à plat sous les jardins publics et sous les quais du port (plus de pelouse en surplomb) */
function flatPads(W2){for(const m of W2.marks){if(m.type==='jardin'||m.type==='jardin2'){const R=m.type==='jardin'?44:30;W2.flatten(m.x,m.z,R*.85,W2.h0At(m.x,m.z))}
 else if(m.type==='port_havre'||m.type==='chantier_naval'){const c=Math.cos(m.ry||0),s=Math.sin(m.ry||0);for(let u=-50;u<=50;u+=20){const x=m.x+u*c+13*s,z=m.z-u*s+13*c;W2.flatten(x,z,14,1.5)}}
 else if(m.type==='port'){const c=Math.cos(m.ry||0),s=Math.sin(m.ry||0),x=m.x+8*s,z=m.z+8*c,h=Math.max(1.4,W2.h0At(x,z));W2.flatten(x,z,22,h)}}}
/* Paris : deux ponts relient l'île de la Cité aux quais, devant le parvis de Notre-Dame (nouvelles parties) */
function islandBridges(W2){if(W2.gv<5)return;const m=W2.marks.find(q=>q.type==='notredame');if(!m)return;const t=W2.towns.find(q=>q.name===m.town);if(!t)return;
 const c=Math.cos(m.ry||0),s=Math.sin(m.ry||0),L2W=(lx,lz)=>({x:m.x+lx*c+lz*s,z:m.z-lx*s+lz*c});
 let P0=null;for(const ox of[-62,-56,-38]){const q=L2W(ox,0);if(W2.h0At(q.x,q.z)>=1){P0=q;break}}if(!P0)return;
 const live=n=>n.e.some(id=>{const e=RD.edges[id];return e&&!e.dead});let A=null;
 for(const sd of[-1,1]){const dx=s*sd,dz=c*sd;let wet=false,land=null,dry=0;for(let d=4;d<220;d+=3){const x=P0.x+dx*d,z=P0.z+dz*d,h=W2.h0At(x,z);if(h<.5)wet=true;else if(wet&&h>=1){if(++dry>=2){land={x,z,d};break}}else dry=0}
  if(!land)continue;const cand=RD.nodes.filter(n=>n.town===t&&!n.dead&&live(n)&&Math.hypot(n.x-land.x,n.z-land.z)<80).sort((a,b)=>Math.hypot(a.x-land.x,a.z-land.z)-Math.hypot(b.x-land.x,b.z-land.z));if(!cand.length)continue;
  const n=cand[0];if(!A){A=rdNode(P0.x,P0.z);A.town=t}const pts=[];const N1=Math.max(1,Math.ceil(land.d/8));for(let i=0;i<=N1;i++)pts.push({x:P0.x+dx*land.d*i/N1,z:P0.z+dz*land.d*i/N1});
  const N2=Math.max(1,Math.ceil(Math.hypot(n.x-land.x,n.z-land.z)/8));for(let i=1;i<=N2;i++)pts.push({x:land.x+(n.x-land.x)*i/N2,z:land.z+(n.z-land.z)*i/N2});
  const e=rdEdge(A,n,pts,'rue');e.user=false;e.ever=true;e.isle=true}}
/* chaque monument ou lieu éloigné de la rue reçoit une allée qui le relie à la rue la plus proche */
function markPaths(W2){W2.paths=[];const SKIP=new Set(['port_havre','chantier_naval','gros_horloge','port','plage','notredame','tour_fer','arc','jardin','jardin2']);
 const segs=[];for(const e of RD.edges){if(!e||e.dead)continue;const hw=e.av?5.4:e.kind==='route'?RDhw(e,3.1):3.6;for(let i=1;i<e.pts.length;i++)segs.push([e.pts[i-1],e.pts[i],hw])}
 const G=new Map(),gk=(x,z)=>Math.floor(x/80)*100000+Math.floor(z/80);for(const sg of segs){const k=gk((sg[0].x+sg[1].x)/2,(sg[0].z+sg[1].z)/2);let L=G.get(k);if(!L)G.set(k,L=[]);L.push(sg)}
 const closest=(x,z,R)=>{let best=null,bd=R;const gi=Math.floor(x/80),gj=Math.floor(z/80),r=Math.ceil(R/80);for(let i=gi-r;i<=gi+r;i++)for(let j=gj-r;j<=gj+r;j++){const L=G.get(i*100000+j);if(!L)continue;for(const[a,b,hw]of L){const dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz||1,f=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/l2)),px=a.x+dx*f,pz=a.z+dz*f,d=Math.hypot(px-x,pz-z)-hw;if(d<bd){bd=d;best={x:px,z:pz,hw,d,ux:dx/Math.sqrt(l2),uz:dz/Math.sqrt(l2)}}}}return best};
 for(const m of W2.marks){if(SKIP.has(m.type))continue;const f=markFootprint(m.type,true)||markFootprint(m.type);if(!f)continue;const c=Math.cos(m.ry||0),s=Math.sin(m.ry||0),W2L=(lx,lz)=>({x:m.x+lx*c+lz*s,z:m.z-lx*s+lz*c});
  // points du pourtour (milieux des côtés et coins), on garde celui qui est le plus près d'une rue
  let best=null;for(const[lx,lz]of[[(f[0]+f[1])/2,f[3]],[(f[0]+f[1])/2,f[2]],[f[0],(f[2]+f[3])/2],[f[1],(f[2]+f[3])/2]]){const p=W2L(lx,lz),q=closest(p.x,p.z,160);if(q&&(!best||q.d<best.q.d))best={p,q}}
  if(!best||best.q.d<3)continue;const{p,q}=best;const dx=p.x-q.x,dz=p.z-q.z,l=Math.hypot(dx,dz)||1,ex=q.x+dx/l*(q.hw+.2),ez=q.z+dz/l*(q.hw+.2);
  const pts=[];const N=Math.max(1,Math.ceil(Math.hypot(p.x-ex,p.z-ez)/4));let wet=false;for(let i=0;i<=N;i++){const x=ex+(p.x-ex)*i/N,z=ez+(p.z-ez)*i/N;if(W2.h0At(x,z)<.8)wet=true;pts.push({x,z})}if(wet)continue;
  W2.paths.push({pts,w:m.type==='cimetiere'||m.type==='stade'||m.type==='centre_co'?3.2:2.2,town:m.town,y0:m.y0||0});
  const t=W2.towns.find(o=>o.name===m.town);if(t)t.slots.forEach((S,k)=>{if(t.blocked.has(k))return;for(const pt of pts){const ddx=pt.x-S.x,ddz=pt.z-S.z,cc=Math.cos(S.ry),ss=Math.sin(S.ry),lx=ddx*cc-ddz*ss,lz=ddx*ss+ddz*cc;if(Math.abs(lx)<S.w/2+1.6&&Math.abs(lz)<S.l/2+1.6){t.blocked.add(k);return}}})}}
{const _pm=W.placeMarks;W.placeMarks=function(r){_pm.call(this,r);try{flatPads(this)}catch(e){console.error(e)}try{islandBridges(this)}catch(e){console.error(e)}try{nudgeMarks(this)}catch(e){console.error(e)}try{portRoads(this)}catch(e){console.error(e)}try{markPaths(this)}catch(e){console.error(e)}try{blockFootprints(this)}catch(e){console.error(e)}}}

/* aucun arbre dans un monument */
{const _pt=W.placeTrees;W.placeTrees=function(r){_pt.call(this,r);try{const W2=this,F=[];for(const m of W2.marks){const f=markFootprint(m.type,true);if(!f)continue;F.push([m,f,Math.cos(m.ry||0),Math.sin(m.ry||0),Math.hypot(f[1]-f[0],f[3]-f[2])/2+3])}
 const G=new Map(),gk=(x,z)=>Math.floor(x/100)*100000+Math.floor(z/100);for(const q of F){const R=Math.ceil(q[4]/100);for(let i=-R;i<=R;i++)for(let j=-R;j<=R;j++){const k=gk(q[0].x+i*100,q[0].z+j*100);let L=G.get(k);if(!L)G.set(k,L=[]);L.push(q)}}
 const PG=new Map();for(const P of W2.paths||[])for(const q of P.pts){const k=Math.floor(q.x/20)*100000+Math.floor(q.z/20);let L=PG.get(k);if(!L)PG.set(k,L=[]);L.push(q)}
 W2.trees=W2.trees.filter(t=>{{const i=Math.floor(t.x/20),j=Math.floor(t.z/20);for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){const L=PG.get(a*100000+b);if(L)for(const q of L)if(Math.hypot(q.x-t.x,q.z-t.z)<3.2)return false}}const L=G.get(gk(t.x,t.z));if(!L)return true;for(const[m,f,c,s,R]of L){const dx=t.x-m.x,dz=t.z-m.z;if(dx*dx+dz*dz>R*R)continue;const lx=dx*c-dz*s,lz=dx*s+dz*c;if(lx>f[0]-2.5&&lx<f[1]+2.5&&lz>f[2]-2.5&&lz<f[3]+2.5)return false}return true})}catch(e){console.error(e)}}}

/* lit des routes : le terrain sous chaque rue et chaque route est mis au niveau d'un profil lissé (plus de sol qui perce la chaussée, plus de chaussée en dévers ou en bosses) */
function roadBeds(W2){const G=WD.G,NX=WD.NX,NZ=WD.NZ,TW=new Float32Array(NX*NZ),TH=new Float32Array(NX*NZ);let any=false;
 for(const e of RD.edges){if(!e||e.dead||!e.pts||e.pts.length<2)continue;const hw=(e.av?7.6:e.kind==='route'?RDhw(e,4.4):5.4),R=hw+11;
  const P=[];for(let i=1;i<e.pts.length;i++){const a=e.pts[i-1],b=e.pts[i],n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/4));for(let k=(i===1?0:1);k<=n;k++)P.push({x:a.x+(b.x-a.x)*k/n,z:a.z+(b.z-a.z)*k/n})}
  const raw=P.map(p=>W2.h0At(p.x,p.z)<.6?null:W2.hAt(p.x,p.z)),sm=raw.map((h,i)=>{if(h==null)return null;let s=0,c=0;for(let k=Math.max(0,i-3);k<=Math.min(raw.length-1,i+3);k++)if(raw[k]!=null){s+=raw[k];c++}return s/c});
  for(let q=0;q<P.length;q++){const h=sm[q];if(h==null)continue;const p=P[q],i0=Math.max(0,Math.floor((p.x-R)/G)),i1=Math.min(NX-1,Math.ceil((p.x+R)/G)),j0=Math.max(0,Math.floor((p.z-R)/G)),j1=Math.min(NZ-1,Math.ceil((p.z+R)/G));
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*NX+i;const d=Math.hypot(i*G-p.x,j*G-p.z);if(d>R)continue;if(W2.H0[k]<.3&&d>hw+7)continue;/* sous la chaussée, la berge est remblayée */const wv=1-sstep(hw,R,d);if(wv>TW[k]){TW[k]=wv;TH[k]=h;any=true}}}}
 if(!any)return;for(let k=0;k<TW.length;k++)if(TW[k]>0)W2.Hh[k]=W2.Hh[k]*(1-TW[k])+TH[k]*TW[k];if(W2.markDirty&&Array.isArray(W2.tiles))W2.markDirty(0,0,WD.MW,WD.MD)}
{const _pt=W.placeTrees;W.placeTrees=function(r){/* refonte : le terrain sous les routes est gravé une seule fois par R7.imprint */if(!(W.gv>=7))try{roadBeds(this)}catch(e){console.error(e)}_pt.call(this,r)}}
