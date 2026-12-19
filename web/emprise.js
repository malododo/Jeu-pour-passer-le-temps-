/* Emprises : après la pose des lieux, aucun bâtiment ordinaire ne doit empiéter sur un monument,
   un parvis, un jardin, ni sur la chaussée d'une route. On prend l'emprise réelle du modèle (boîte englobante tournée)
   et les segments complets des routes, pas seulement leurs points. */
'use strict';
const EMPR={fp:{}};
function markFootprint(type){if(EMPR.fp[type]!==undefined)return EMPR.fp[type];let r=null;
 try{const g=markGeo(type);if(g&&g.p&&g.p.length){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;const P=g.p;for(let i=0;i<P.length;i+=3){const y=P[i+1];if(y>60)continue;x0=Math.min(x0,P[i]);x1=Math.max(x1,P[i]);z0=Math.min(z0,P[i+2]);z1=Math.max(z1,P[i+2])}if(x1>x0)r=[x0,x1,z0,z1]}}catch(e){}
 return EMPR.fp[type]=r}
function slotPoly(S,sh){const hw=S.w/2-sh,hl=S.l/2-sh,c=Math.cos(S.ry),s=Math.sin(S.ry);return[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{const lx=a*hw,lz=b*hl;return[S.x+lx*c+lz*s,S.z-lx*s+lz*c]})}
function polyHit(A,B){for(const P of[A,B])for(let i=0;i<P.length;i++){const a=P[i],c=P[(i+1)%P.length],ax=-(c[1]-a[1]),az=c[0]-a[0];let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const q of A){const v=q[0]*ax+q[1]*az;a0=Math.min(a0,v);a1=Math.max(a1,v)}for(const q of B){const v=q[0]*ax+q[1]*az;b0=Math.min(b0,v);b1=Math.max(b1,v)}if(a1<=b0||b1<=a0)return false}return true}
function blockFootprints(W2){
 // monuments et lieux
 for(const m of W2.marks){const f=markFootprint(m.type);if(!f)continue;const t=W2.towns.find(q=>q.name===m.town);if(!t)continue;const c=Math.cos(m.ry||0),s=Math.sin(m.ry||0),M=1.2;
  const P=[[f[0]-M,f[2]-M],[f[1]+M,f[2]-M],[f[1]+M,f[3]+M],[f[0]-M,f[3]+M]].map(([lx,lz])=>[m.x+lx*c+lz*s,m.z-lx*s+lz*c]),R=Math.hypot(f[1]-f[0],f[3]-f[2])/2+30;
  t.slots.forEach((S,k)=>{if(t.blocked.has(k)||Math.abs(S.x-m.x)>R||Math.abs(S.z-m.z)>R)return;if(polyHit(P,slotPoly(S,.3)))t.blocked.add(k)})}
 // chaussées : chaque segment de route, à sa demi-largeur réelle
 const G=new Map(),gk=(x,z)=>Math.floor(x/40)*100000+Math.floor(z/40);
 for(const e of RD.edges){if(!e||e.dead)continue;const hw=e.av?7:e.kind==='route'?4.2:3.6;for(let i=1;i<e.pts.length;i++){const a=e.pts[i-1],b=e.pts[i],n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/20));
  for(let k=0;k<=n;k++){const key=gk(a.x+(b.x-a.x)*k/n,a.z+(b.z-a.z)*k/n);let L=G.get(key);if(!L)G.set(key,L=[]);if(L[L.length-1]!==a)L.push(a,b,hw)}}}
 const sd=(px,pz,a,b)=>{const dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((px-a.x)*dx+(pz-a.z)*dz)/l));return Math.hypot(px-a.x-dx*t,pz-a.z-dz*t)};
 for(const t of W2.towns)t.slots.forEach((S,k)=>{if(t.blocked.has(k))return;const smp=[[S.x,S.z],...slotPoly(S,.8)];const gi=Math.floor(S.x/40),gj=Math.floor(S.z/40);
  for(let i=gi-1;i<=gi+1;i++)for(let j=gj-1;j<=gj+1;j++){const L=G.get(i*100000+j);if(!L)continue;for(let q=0;q<L.length;q+=3){for(const p of smp)if(sd(p[0],p[1],L[q],L[q+1])<L[q+2]){t.blocked.add(k);return}}}})}
{const _pm=W.placeMarks;W.placeMarks=function(r){_pm.call(this,r);try{blockFootprints(this)}catch(e){console.error(e)}}}
