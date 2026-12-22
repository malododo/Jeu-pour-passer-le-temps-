/* GRANDS SITES (refonte, phase 9) : chaque monument a sa vraie place dans la ville. Le terrain (butte, Rocher) est préparé
   avant les rues, et la place du monument est réservée : aucune rue ne passe dessous.
   dx, dz : mètres depuis le centre ; r : façade (angle) ; R : rayon réservé ; b : butte [hauteur, rayon, plat] */
'use strict';
const SITES7={
 L:{
  'Marseille':[['bonne_mere',330,250,-1.9,44,'Notre-Dame-de-la-Garde',{b:[46,235,46]}],['fort_stjean',-385,165,0,32,'Fort Saint-Jean',{}]],
  'Nice':[['bellanda',150,140,.2,24,'Colline du Château',{b:[20,60,20]}],['negresco',-189,336,.17,27,'Hôtel Negresco',{y0:1913}]],
  'Cannes':[['carlton',72,126,0,38,'Hôtel Carlton',{y0:1911}]],
  'Monaco':[['palais_princier',null,null,null,44,'Palais princier',{rocher:1}],['oceano',null,null,null,28,'Musée océanographique',{oc:1}],['casino_mc',null,null,null,40,'Casino de Monte-Carlo',{mc:1}]],
  'Avignon':[['palais_papes',-10,-118,0,54,'Palais des Papes',{b:[9,150,62]}]],
  'Arles':[['arenes',112,-112,.5,46,'Arènes d’Arles',{}]],
  'Caen':[['chateau_caen',0,-165,0,60,'Château ducal de Caen',{b:[8,120,62]}]],
  'Versailles':[['versailles',null,null,Math.PI/2,50,'Château de Versailles',{ver:1}]]},
 a:(t,type)=>!!(t.res&&t.res.some(q=>q.type===type)),
 pris(t,x,z){if(t.res)for(const q of t.res)if(Math.hypot(q.x-x,q.z-z)<q.R)return true;if(t.rects)for(const q of t.rects){const dx=x-q.x,dz=z-q.z;if(Math.abs(dx*q.c+dz*q.s)<q.a&&Math.abs(-dx*q.s+dz*q.c)<q.b)return true}return false},
 pose(t){const L=SITES7.L[t.name];t.res=null;t.rects=null;t.cP=null;t.portP=null;t.pRot=undefined;if(!L)return;t.res=[];if(t.name==='Monaco'){const h=C7.harbors[2],v=-h.W/2-12,u=h.L/2-60;t.portP={x:h.x+u*h.ux-v*h.uz,z:h.z+u*h.uz+v*h.ux,ry:Math.atan2(h.uz,-h.ux)}}for(const[type,dx,dz,ry,R,nom,o]of L){let x=t.x+dx,z=t.z+dz,a=ry;
   if(t.name==='Monaco'){const h=C7.harbors[2],P=(u,v)=>[h.x+u*h.ux-v*h.uz,h.z+u*h.uz+v*h.ux];if(o.rocher){[x,z]=P(-36,h.W/2+124);a=Math.atan2(h.ux,h.uz)}if(o.oc){[x,z]=P(186,h.W/2+122);a=Math.atan2(h.ux,h.uz)}if(o.mc){[x,z]=P(-18,-h.W/2-122);a=Math.atan2(-h.uz,h.ux)}}
   if(o.ver){x=t.x-t.Rs*.6-66;z=t.z}
   t.res.push({type,x,z,ry:a,R,nom,b:o.b,o})}},
 /* relief : buttes, Rocher de Monaco (falaise côté mer et côté port, pente douce côté terre) */
 relief(W2){const G=WD.G,NX=WD.NX,NZ=WD.NZ,H0=W2.H0,Hh=W2.Hh,zone=(x,z,R,f)=>{for(let j=Math.max(0,Math.floor((z-R)/G));j<=Math.min(NZ-1,Math.ceil((z+R)/G));j++)for(let i=Math.max(0,Math.floor((x-R)/G));i<=Math.min(NX-1,Math.ceil((x+R)/G));i++){const k=j*NX+i,v=f(i*G,j*G,H0[k]);if(v!=null){H0[k]=v;Hh[k]=v}}};const ss=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)};
  /* villes balnéaires : la ville descend jusqu'au front de mer au lieu de rester perchée sur un plateau */
  const g=C7.grid;for(const t of W2.towns){if(!t.coast||t.perche||t.tier===0||t.tier>3||t.name==='Monaco'||t.name==='Étretat')continue;const R=t.Rs*1.7;zone(t.x,t.z,R,(x,z,h)=>{if(h<3)return null;const s=C7.bil(g.SEA,x,z),d=Math.hypot(x-t.x,z-t.z),lim=4.8+Math.max(0,s-92)*.12+Math.max(0,d-t.Rs*.95)*.32;return h>lim?lim:null})}
  for(const t of W2.towns)for(const q of t.res||[]){if(q.b){const[H,RR,F]=q.b;zone(q.x,q.z,RR,(x,z,h)=>{const d=Math.hypot(x-q.x,z-q.z);if(d>=RR||h<1.5)return null;const f=d<F?1:Math.pow(.5+.5*Math.cos(Math.PI*(d-F)/(RR-F)),1.1);return h+H*f});}
   if(q.o.rocher){const h=C7.harbors[2],cv=h.W/2+124,T=33;zone(h.x+50*h.ux-cv*h.uz,h.z+50*h.uz+cv*h.ux,330,(x,z,h0)=>{const dx=x-h.x,dz=z-h.z,u=dx*h.ux+dz*h.uz,v=-dx*h.uz+dz*h.ux;const e=Math.max(-(u+92),0),m=Math.max(u-206,0),p=Math.max(cv-66-v,0),o=Math.max(v-cv-66,0);const f=Math.min(1-ss(0,150,e),1-ss(0,14,m),1-ss(0,14,p),1-ss(0,u>40?14:14+Math.min(1,(40-u)/110)*80,o));/* à l'ouest du Rocher, la côte descend en pente vers la mer */const lim=v>cv+66?Math.max(1.6,2.2+C7.bil(g.SEA,x,z)*.42):1e9;if(f<=0)return h0>=1.5&&h0>lim?lim:null;if(h0<1.5&&f<.14)return h0;const base=Math.min(lim,Math.max(h0,1.6));return base+(T-base)*f})}
   if(q.o.mc)zone(q.x,q.z,90,(x,z,h0)=>{const d=Math.hypot(x-q.x,z-q.z),y=17;if(d>=90||h0<1.5)return null;return h0+(y-h0)*(1-ss(40,90,d))});
   if(q.o.ver)zone(q.x,q.z,150,(x,z,h0)=>{const d=Math.hypot(x-q.x,z-q.z),y=C7.H(t.x-t.Rs*.6,t.z);if(d>=150)return null;return h0+(y-h0)*(1-ss(80,150,d))})}}
};
