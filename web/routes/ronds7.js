/* RONDS-POINTS (refonte, phase 4, partie 3.1 du plan) : seulement après 1970, aux grands carrefours d'entrée de ville. */
'use strict';
RD.ronds=[];
RD.genRonds=function(){const R=RD.ronds=[];for(const n of RD.nodes){if(!n||n.dead)continue;const E2=n.e.map(i=>RD.edges[i]).filter(e=>e&&!e.dead);if(E2.length<3)continue;const rt=E2.filter(e=>e.kind==='route'&&(e.rank||3)<=2).length;if(!rt||E2.some(e=>(e.len||0)<34))continue;
  if(R.some(q=>Math.hypot(q.x-n.x,q.z-n.z)<700))continue;const h=W.h0At(n.x,n.z);if(h<1.5)continue;let ok=true;for(let a=0;a<8&&ok;a++){const q=W.h0At(n.x+Math.cos(a*.785)*20,n.z+Math.sin(a*.785)*20);if(q<1.2||Math.abs(q-h)>1.6)ok=false}
  if(!ok)continue;for(const t of W.towns){if(Math.hypot(t.x-n.x,t.z-n.z)>t.Rs*1.6)continue;if(t.slots.some((S,k)=>!t.blocked.has(k)&&Math.hypot(S.x-n.x,S.z-n.z)<19+Math.max(S.w,S.l)*.5)){ok=false;break}}
  if(ok&&!W.marks.some(m=>Math.hypot(m.x-n.x,m.z-n.z)<45))R.push({x:n.x,z:n.z,id:n.id})}
 const G=RD.rondG=new Map();for(const q of R)for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)G.set((Math.floor(q.x/40)+i)*100000+Math.floor(q.z/40)+j,q);return R.length};
RD.rondAt=function(x,z){if(!RD.rondG||!RD.rondG.size||!(W.gv>=7)||year()<1970)return null;const q=RD.rondG.get(Math.floor(x/40)*100000+Math.floor(z/40));return q&&Math.hypot(q.x-x,q.z-z)<13?q:null};
/* un véhicule qui traverse le carrefour suit l'anneau, dans le sens contraire des aiguilles d'une montre */
RD.tourner=function(P,C,d,pos,q){const r=RD.rondAt(q.x,q.z);if(!r)return q;let k=0,bd=1e9;for(let i=0;i<P.length;i++){const e=Math.hypot(P[i].x-r.x,P[i].z-r.z);if(e<bd&&Math.abs(C[i]-d)<60){bd=e;k=i}}if(bd>3)return q;const c=C[k],a=pos(c-13),b=pos(c+13),a0=Math.atan2(a.z-r.z,a.x-r.x);let a1=Math.atan2(b.z-r.z,b.x-r.x);
 /* repère x est, z sud : le sens inverse des aiguilles fait décroître l'angle */while(a1>a0-.05)a1-=6.28318;const f=Math.max(0,Math.min(1,(d-c+13)/26)),an=a0+(a1-a0)*f;q.x=r.x+Math.cos(an)*13;q.z=r.z+Math.sin(an)*13;if(q.y!==undefined)q.y=RD.y(q.x,q.z);return q};
{const _b=busPos;busPos=function(b,d){const q=_b(b,d);return RD.rondG&&year()>=1970?RD.tourner(b.path,b.cum,d,s=>_b(b,s),q):q}}
{const _c=carPos;carPos=function(c,d){const q=_c(c,d);return RD.rondG&&year()>=1970?RD.tourner(c.P,c.cum,d,s=>_c(c,s),q):q}}
