/* Villes : noms, plans organiques (avenues rayonnantes, boulevards en anneaux, places), parcelles le long des rues
   et bâtiments détaillés (immeubles haussmanniens, maisons de ville, pavillons, villas, fermes, ateliers). */
'use strict';
const TN={1:['Rouen','Reims','Orléans','Amiens','Le Havre','Chartres'],
 2:['Versailles','Pontoise','Beauvais','Évreux','Compiègne','Meaux','Melun','Fontainebleau','Soissons','Dieppe','Laon','Saint-Quentin','Sens','Épernay','Montargis','Dreux','Vernon','Étampes'],
 3:['Senlis','Chantilly','Provins','Gisors','Rambouillet','Dourdan','Houdan','L’Isle-Adam','Magny-en-Vexin','Auvers-sur-Oise','Giverny','Montfort-l’Amaury','Nemours','Coulommiers','Crépy-en-Valois','Noyon','Méru','Honfleur','Étretat','Barbizon','Milly-la-Forêt','Moret-sur-Loing','Chevreuse','La Roche-Guyon','Lyons-la-Forêt','Gerberoy','Vétheuil','Marly-le-Roi','Écouen','Luzarches','Arpajon','Pontchartrain']};
const TIER_RS=[1350,640,380,215],TIER_POP=[17000,4300,1500,430];
/* population réelle affichée (recensement vers 1900), qui suit ensuite la croissance de la simulation */
const REALPOP={'Paris':2714000,'Rouen':116000,'Le Havre':130000,'Reims':108000,'Amiens':90000,'Orléans':67000,'Chartres':23000,'Versailles':54000,'Cergy':1500,'Meaux':13000,'Étampes':9000,'Pontoise':7500,'Melun':13000,'Dreux':10000,'Évreux':18000,'Vernon':8500,'Laon':15000,'Épernay':20000,'Sens':15000,'Soissons':14000,'Compiègne':16000,'Fontainebleau':13000,'Beauvais':20000,'Senlis':7000,'Chantilly':5000,'Nemours':4500,'Montargis':12000,'Provins':8000,'Dieppe':22000,'Rambouillet':6000,'Mantes':8000,'Saint-Germain-en-Laye':17000,'Coulommiers':6000,'Étretat':2000,'Honfleur':9000,'Giverny':300,'Barbizon':400,'Auvers-sur-Oise':2000,'L’Isle-Adam':3000,'Gisors':4500,'Noyon':7000,'Arpajon':3000,'Chevreuse':1800,'Luzarches':1500,'Écouen':1200,'Lyons-la-Forêt':900,'Milly-la-Forêt':1700,'Houdan':2000,'Méru':5000,'Montfort-l’Amaury':1700,'Pontchartrain':900,'Crépy-en-Valois':5000,'Marly-le-Roi':1800,
 'Nice':105000,'Cannes':30000,'Antibes':15000,'Menton':15000,'Grasse':15000,'Saint-Raphaël':5000,'Villefranche-sur-Mer':3500,'Èze':700,'Fréjus':4000,'Saint-Tropez':3500,'Beaulieu-sur-Mer':1500,'Vence':3000,
 'Grenoble':68000,'Chambéry':22000,'Annecy':13000,'Albertville':6000,'Chamonix':3000,'Briançon':7000,'Modane':3500,'Megève':2000,'Bourg-Saint-Maurice':3000,'Val-d’Isère':400,
 'Avignon':48000,'Aix-en-Provence':29000,'Arles':29000,'Gordes':1500,'Salon-de-Provence':12000,'Cavaillon':10000};
function realPop(t){if(!t)return 0;if(!(W.gv>=6))return t.pop;const n=t.name.replace(/'/g,'’');let b=REALPOP[n];if(!b){const h=[...t.name].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7)%1000/1000;b=[2000000,50000,12000,1500][t.tier]*(.6+h*.9)}
 const p0=t.pop0||t.pop;return Math.round(b*t.pop/p0/10)*10}
function fmtPop(t){return realPop(t).toLocaleString('fr-FR')}
/* LA TAILLE D'UNE VILLE (plan 13, étape 4) : une seule règle pour toutes, d'après les vrais habitants de 1900.
   500 habitants : 50 bâtiments ; 100 000 : 1 180 ; Marseille : 3 050 ; Paris : 8 500. */
const TAILLE={hab:t=>{const p=t.pop;t.pop=t.pop0||p;const h=realPop(t);t.pop=p;return h},bat:h=>Math.max(34,1180*Math.pow(h/101000,.6)),
 /* rayon du plan pour loger ces bâtiments et un siècle de croissance */ray:(h,perche)=>Math.max(perche?118:128,588*Math.sqrt(TAILLE.bat(h)/1180)),
 /* la population mène au nombre de bâtiments : deux fois plus d'habitants, 1,75 fois plus de maisons */
 poser(t,fin){const n0=t.nb0=TAILLE.bat(TAILLE.hab(t)),p0=t.pop0||t.pop,c=t.cum=[];let i=0,v=0;t.slots.forEach((s,k)=>{if(!(fin&&t.blocked.has(k))){i++;const q=p0*Math.pow(i/n0,1.25);s.cap=q-v;v=q}else s.cap=0;c.push(v)})}};
/* la ville pousse vers sa gare (4.6) : les terrains encore libres de ce côté passent devant les autres ; ce qui est bâti ne bouge pas */
TAILLE.elan=(t,ang,n0)=>{const old=t.slots,n=Math.min(old.length,n0),L=old.slice(n).map((s,i)=>{const d=Math.abs(Math.atan2(Math.sin(Math.atan2(s.z-t.z,s.x-t.x)-ang),Math.cos(Math.atan2(s.z-t.z,s.x-t.x)-ang)));return[i*(d<.45?.3:d<.9?.55:1.15),s,i+n]}).sort((a,b)=>a[0]-b[0]||a[2]-b[2]),M=new Map(L.map((q,i)=>[q[2],i+n])),re=k=>M.has(k)?M.get(k):k;t.slots=[...old.slice(0,n),...L.map(q=>q[1])];t.blocked=new Set([...t.blocked].map(re));for(const p of t.places||[])if(p.avoid)p.avoid=p.avoid.map(re);t._ca=t._vois=t._rmS=null;TAILLE.poser(t,1);(t.elan=t.elan||[]).push([+ang.toFixed(3),n])};
const TOWN_PLAN=[{nA:8,ring:82,r0:64,arc:150},{nA:6,ring:70,r0:40,arc:140},{nA:5,ring:64,r0:30,arc:135},{nA:3,ring:80,r0:24,arc:150}];
/* capacité (habitants) d'un bâtiment selon la zone */
const ZCAP={core:[7,7,7,7],inner:[3.4,4.6,5.2,7],sub:[1.9,3,3.6,6.2],farm:[1.5,3,3.5,5],ens:[14,14,12,12],zi:[1.2,1.2,1.2,1.2]};

W.placeTowns=function(r){
 this.towns=[];const tiers=[0,2,1,1,1,1,1];for(let k=0;k<13;k++)tiers.push(2);for(let k=0;k<24;k++)tiers.push(3);
 const pools={};for(const k of[1,2,3]){const a=TN[k].slice();for(let i=a.length-1;i>0;i--){const j=(r()*(i+1))|0;[a[i],a[j]]=[a[j],a[i]]}pools[k]=a}
 for(let k=0;k<90000&&this.towns.length<tiers.length;k++){const idx=this.towns.length,tier=tiers[idx],Rs=TIER_RS[tier]*(tier===0?1:.9+r()*.2);
  let x=Rs+120+r()*(WD.MW-2*Rs-240),z=Rs+120+r()*(WD.MD-2*Rs-240);
  if(idx===0&&k<20000&&(x<WD.MW*.3||x>WD.MW*.7||z<WD.MD*.3||z>WD.MD*.7))continue;
  const P=this.towns[0];
  if(idx===1){const a=r()*6.283,d=P.Rs+Rs+900+r()*1400;x=P.x+Math.cos(a)*d;z=P.z+Math.sin(a)*d;if(x<Rs+150||z<Rs+150||x>WD.MW-Rs-150||z>WD.MD-Rs-150)continue}
  const h=this.h0At(x,z);if(h<4||h>70)continue;
  let bad=0;for(let a=0;a<16;a++){const xx=x+Math.cos(a*.39)*Rs*.65,zz=z+Math.sin(a*.39)*Rs*.65;if(this.h0At(xx,zz)<.8)bad++;if(this.slope(xx,zz)>.2)bad++}
  if(bad>(k<45000?(tier===0?3:2):6))continue;
  if(W.gv>=4&&tier===0&&k<40000){let wet=0;for(let a=0;a<32&&!wet;a++)for(const f of[.3,.65,1,1.4])if(this.h0At(x+Math.cos(a*.196)*Rs*f,z+Math.sin(a*.196)*Rs*f)<.8){wet=1;break}if(wet)continue}
  const relax=k>50000;if(this.towns.some((t,i)=>!(idx===1&&i===0)&&Math.hypot(t.x-x,t.z-z)<(t.Rs+Rs)*(relax?1.12:1.45)+(relax?300:800)))continue;
  const name=idx===0?'Paris':idx===1?'Cergy':pools[tier].pop()||('Bourg '+idx);
  const style=idx===0?3:z<WD.MD*.34?2:z>WD.MD*.68?1:0;
  const t={name,tier,Rs,x,z,ang:r()*Math.PI/2,ti:idx,pop:Math.round(TIER_POP[tier]*(tier===0?1:.8+r()*.4)),slots:[],blocked:new Set(),style,seed:(r()*1e6)|0,parks:[],cum:[]};
  this.towns.push(t)}};

/* ---------- plan des rues ---------- */
function townStreets(t,node,edge){
 const r=rng(t.seed^23893),nz=mkNoise(t.seed+77),P=TOWN_PLAN[t.tier],R=t.Rs,big=t.tier<=1;
 const nA=P.nA+(t.tier>0&&t.tier<3&&r()<.4?1:0),a0=r()*6.283,base=[];for(let i=0;i<nA;i++)base.push(a0+(i+(r()-.5)*.45)/nA*6.2832);
 const amp=t.tier===3?.34:t.tier===0?.12:.18,radii=[P.r0];
 for(;;){const q=radii[radii.length-1]+P.ring*(.86+r()*.28);if(q>R*.97)break;radii.push(q)}if(t.tier===3&&radii.length>2)radii.length=2;
 const AS=[];let A=base.slice();for(const rk of radii){while(2*Math.PI*rk/A.length>P.arc){const B=[];for(let i=0;i<A.length;i++){const a=A[i],b=i===A.length-1?A[0]+6.2832:A[i+1];B.push(a,(a+b)/2)}A=B}AS.push(A.slice())}
 const pos=(th,rad)=>{const off=amp*(nz(rad/230+Math.cos(th)*1.7,Math.sin(th)*1.7+20)-.5)*2,rw=rad+(nz(Math.cos(th)*2.3+40,Math.sin(th)*2.3+rad/300)-.5)*P.ring*.34;
  return{x:t.x+Math.cos(th+off)*rw,z:t.z+Math.sin(th+off)*rw}};
 const okp=q=>q.x>20&&q.z>20&&q.x<WD.MW-20&&q.z<WD.MD-20&&W.h0At(q.x,q.z)>.7&&!t.parks.some(p=>Math.hypot(p.x-q.x,p.z-q.z)<p.r+4);
 // parcs : Paris a son Champ-de-Mars, les villes moyennes un jardin public
 if(t.tier<=1){const th=base[(r()*nA)|0]+3.1416/nA,rad=t.tier===0?R*.42:R*.3,c=pos(th,rad);t.parks.push({x:c.x,z:c.z,r:t.tier===0?120:48,main:t.tier===0})}
 const map=new Map();t.rn=map;const key=(k,th)=>k+'/'+Math.round(th*1e4);
 const K=radii.length;
 for(let k=0;k<K;k++){const NK=AS[Math.min(k+1,K-1)];for(const th of NK){const q=pos(th,radii[k]);if(!okp(q)||W.slope(q.x,q.z)>.3)continue;map.set(key(k,th),node(q.x,q.z,t))}}
 const mk=(na,nb,f,n,kind,av)=>{if(!na||!nb)return null;const pts=[];for(let i=0;i<=n;i++){const q=i===0?{x:na.x,z:na.z}:i===n?{x:nb.x,z:nb.z}:f(i/n);if(!okp(q))return null;pts.push(q)}const e=edge(na,nb,pts,kind);if(av)e.av=1;return e};
 for(let k=0;k<K;k++){const NK=AS[Math.min(k+1,K-1)],rk=radii[k];if(k>=2&&k===K-1&&t.tier>=2&&r()<.3)continue;
  for(let i=0;i<NK.length;i++){const a=NK[i],b=i===NK.length-1?NK[0]+6.2832:NK[i+1];if(k>=2&&r()<.07)continue;
   const n=Math.max(2,Math.ceil((b-a)*rk/8));mk(map.get(key(k,a)),map.get(key(k,NK[(i+1)%NK.length])),s=>pos(a+(b-a)*s,rk),n,'rue',t.tier===0&&k===Math.floor(K*.45))}}
 for(let k=0;k<K-1;k++){const ra=radii[k],rb=radii[k+1];for(const th of AS[k+1]){const n=Math.max(2,Math.ceil((rb-ra)/8)),isB=base.some(b=>Math.abs(b-th)<1e-6);
   mk(map.get(key(k,th)),map.get(key(k+1,th)),s=>pos(th,ra+(rb-ra)*s),n,'rue',big&&isB)}}
 // avenues de sortie vers la campagne
 for(const th of base){const ra=radii[K-1],rb=R*1.1,q=pos(th,rb);if(!okp(q))continue;const nb=node(q.x,q.z,t);map.set('x/'+th,nb);const n=Math.max(2,Math.ceil((rb-ra)/8));
  if(!mk(map.get(key(K-1,th)),nb,s=>pos(th,ra+(rb-ra)*s),n,'rue',big))map.delete('x/'+th)}
 for(const[k2,n]of[...map])if(!n.e.length)map.delete(k2);
 t.radii=radii;t.base=base;t.pos=pos}

/* plan des rues, version 2 : formes irrégulières, vieux centre tortueux, impasses, faubourgs le long des routes */
function townStreets2(t,node,edge){
 const r=rng(t.seed^23893),nz=mkNoise(t.seed+77),P=TOWN_PLAN[t.tier],R=t.Rs,big=t.tier<=1;
 const nA=P.nA+(t.tier>0&&t.tier<3&&r()<.4?1:0),a0=r()*6.283,base=[];for(let i=0;i<nA;i++)base.push(a0+(i+(r()-.5)*.45)/nA*6.2832);
 const amp=t.tier===3?.34:t.tier===0?.12:.18,radii=[P.r0];
 for(;;){const q=radii[radii.length-1]+P.ring*(.86+r()*.28);if(q>R*.97)break;radii.push(q)}if(t.tier===3&&radii.length>2)radii.length=2;
 const AS=[];let A=base.slice();for(const rk of radii){while(2*Math.PI*rk/A.length>P.arc){const B=[];for(let i=0;i<A.length;i++){const a=A[i],b=i===A.length-1?A[0]+6.2832:A[i+1];B.push(a,(a+b)/2)}A=B}AS.push(A.slice())}
 const thE=r()*6.283,el=t.tier===0?.2:.2+r()*.1,lob=t.tier===0?.26:.3;
 const shape=th=>1-lob*nz(Math.cos(th)*1.1+90,Math.sin(th)*1.1+31)-el*(1+Math.cos(2*(th-thE)))/2;
 const pos=(th,rad)=>{const old=rad<(radii[1]||1e9)*1.01,ampk=amp*(old?2.3:1),off=ampk*(nz(rad/(old?90:230)+Math.cos(th)*1.7,Math.sin(th)*1.7+20)-.5)*2,
   rw=(rad+(nz(Math.cos(th)*2.3+40,Math.sin(th)*2.3+rad/300)-.5)*P.ring*(old?.5:.34))*(rad<=P.r0*1.01?1:shape(th+off*.5));
  return{x:t.x+Math.cos(th+off)*rw,z:t.z+Math.sin(th+off)*rw}};
 const okp=q=>q.x>20&&q.z>20&&q.x<WD.MW-20&&q.z<WD.MD-20&&W.h0At(q.x,q.z)>.7&&!t.parks.some(p=>Math.hypot(p.x-q.x,p.z-q.z)<p.r+4);
 // parcs : Paris a son Champ-de-Mars, les villes moyennes un jardin public
 if(t.tier<=1){const th=base[(r()*nA)|0]+3.1416/nA,rad=t.tier===0?R*.42:R*.3,c=pos(th,rad);t.parks.push({x:c.x,z:c.z,r:t.tier===0?120:48,main:t.tier===0})}
 const map=new Map();t.rn=map;const key=(k,th)=>k+'/'+Math.round(th*1e4);
 const K=radii.length;
 for(let k=0;k<K;k++){const NK=AS[Math.min(k+1,K-1)];for(const th of NK){const q=pos(th,radii[k]);if(!okp(q)||W.slope(q.x,q.z)>.3)continue;map.set(key(k,th),node(q.x,q.z,t))}}
 const mk=(na,nb,f,n,kind,av)=>{if(!na||!nb)return null;const pts=[];for(let i=0;i<=n;i++){const q=i===0?{x:na.x,z:na.z}:i===n?{x:nb.x,z:nb.z}:f(i/n);if(!okp(q))return null;pts.push(q)}const e=edge(na,nb,pts,kind);if(av)e.av=1;return e};
 for(let k=0;k<K;k++){const NK=AS[Math.min(k+1,K-1)],rk=radii[k];if(k>=2&&k===K-1&&t.tier>=2&&r()<.3)continue;
  const isBase=th=>base.some(b=>Math.abs(b-th)<1e-6||Math.abs(b-th+6.2832)<1e-6);
  for(let i=0;i<NK.length;i++){const a=NK[i],b=i===NK.length-1?NK[0]+6.2832:NK[i+1];
   if(k>=1&&r()<(t.tier===0?.05:.13))continue;
   if(t.tier>=1&&k===K-1&&(K>2||t.tier===3)&&!isBase(a)&&!isBase(NK[(i+1)%NK.length])&&r()<(t.tier===3?.75:.6))continue;
   const na=map.get(key(k,a)),nb=map.get(key(k,NK[(i+1)%NK.length])),L=(b-a)*rk,av=t.tier===0&&k===Math.floor(K*.45);
   if(k>=1&&L>55&&r()<.5&&na&&nb){const mid=(a+b)/2,q=pos(mid,rk);if(okp(q)){const nm=node(q.x,q.z,t),n2=Math.max(2,Math.ceil(L/16));
     const e1=mk(na,nm,s=>pos(a+(mid-a)*s,rk),n2,'rue',av),e2=mk(nm,nb,s=>pos(mid+(b-mid)*s,rk),n2,'rue',av);
     if(e1&&e2){const dir=(k<K-1&&r()<.5)?1:-1,rn=radii[k+dir]||rk+P.ring,len=Math.abs(rn-rk)*(.38+r()*.14),re=rk+dir*len,q2=pos(mid+(r()-.5)*.05,re);
      if(okp(q2)&&W.slope(q2.x,q2.z)<.3){const ne=node(q2.x,q2.z,t);map.set('i/'+k+'/'+i,ne);mk(nm,ne,s=>pos(mid,rk+dir*len*s),Math.max(2,Math.ceil(len/8)),'rue',false)}}
     map.set('m/'+k+'/'+i,nm);continue}}
   mk(na,nb,s=>pos(a+(b-a)*s,rk),Math.max(2,Math.ceil(L/8)),'rue',av)}}
 for(let k=0;k<K-1;k++){const ra=radii[k],rb=radii[k+1];for(const th of AS[k+1]){const n=Math.max(2,Math.ceil((rb-ra)/8)),isB=base.some(b=>Math.abs(b-th)<1e-6);
   const e=mk(map.get(key(k,th)),map.get(key(k+1,th)),s=>pos(th,ra+(rb-ra)*s),n,'rue',big&&isB);if(e&&isB)e.main=1}}
 // avenues de sortie vers la campagne
 for(const th of base){const ra=radii[K-1],rb=R*(t.tier===0?1.1:1.24),q=pos(th,rb);if(!okp(q))continue;const nb=node(q.x,q.z,t);map.set('x/'+th,nb);const n=Math.max(2,Math.ceil((rb-ra)/8));
  const ex=mk(map.get(key(K-1,th)),nb,s=>pos(th,ra+(rb-ra)*s),n,'rue',big);if(ex)ex.main=1;else map.delete('x/'+th)}
 for(const[k2,n]of[...map])if(!n.e.length)map.delete(k2);
 t.radii=radii;t.base=base;t.pos=pos}

/* plan des rues, version 3 (villes et villages) : quadrillage déformé comme une vraie ville française.
   Vieux centre serré et irrégulier autour d'une place, deux grands axes qui se croisent au centre,
   quartiers plus réguliers et îlots plus grands en périphérie, impasses dans les lotissements. */
function townStreets3(t,node,edge){
 const r=rng(t.seed^61211),nz=mkNoise(t.seed+77),R=t.Rs,ti=t.tier;
 const thE=r()*6.283,el=.18+r()*.12,lob=.28;
 const shape=th=>1-lob*nz(Math.cos(th)*1.1+90,Math.sin(th)*1.1+31)-el*(1+Math.cos(2*(th-thE)))/2;
 const s0=ti===1?36:ti===2?40:44,s1=ti===1?82:ti===2?78:70,a0=r()*6.283;
 // rayon monde en fonction du rayon dans la grille : îlots petits au centre, grands dehors
 const Rc=R*(ti===3?.55:.34),rho1=Rc/s0,wr=rho=>rho<=rho1?rho*s0:Rc+(rho-rho1)*s1;
 const warp=(u,v)=>{const rho=Math.hypot(u,v),a=Math.atan2(v,u),old=rho<=rho1;
   const tw=(nz(u*.11+3,v*.11+7)-.5)*(old?.9:.5)+(nz(u*.05+11,v*.05+2)-.5)*.6;
   const w=wr(rho)*(1+(nz(u*.3+40,v*.3+9)-.5)*(old?.16:.06));return{x:t.x+Math.cos(a+a0+tw*.35)*w,z:t.z+Math.sin(a+a0+tw*.35)*w}};
 const okp=q=>q.x>20&&q.z>20&&q.x<WD.MW-20&&q.z<WD.MD-20&&W.h0At(q.x,q.z)>.7&&!t.parks.some(p=>Math.hypot(p.x-q.x,p.z-q.z)<p.r+4);
 const pos=(th,rad)=>({x:t.x+Math.cos(th)*rad,z:t.z+Math.sin(th)*rad});
 if(ti<=2){const th=r()*6.283,c=pos(th,R*(ti<=1?.45:.5));t.parks.push({x:c.x,z:c.z,r:ti<=1?44:30,main:false})}
 // nœuds de la grille (décalée d'une demi-maille : le centre tombe sur la place)
 const N=Math.ceil(rho1+(R*1.05-Rc)/s1)+2,key=(i,j)=>i+'/'+j,P=new Map(),jit=new Map();
 for(let i=-N;i<=N;i++)for(let j=-N;j<=N;j++){const u=i+.5,v=j+.5,rho=Math.hypot(u,v),old=rho<=rho1;
  const ju=old?(r()-.5)*.24:(r()-.5)*.06,jv=old?(r()-.5)*.24:(r()-.5)*.06,q=warp(u+ju,v+jv);
  const th=Math.atan2(q.z-t.z,q.x-t.x),d=Math.hypot(q.x-t.x,q.z-t.z);if(d>R*shape(th)*1.02+8)continue;if(!okp(q)||W.slope(q.x,q.z)>.3)continue;
  P.set(key(i,j),{i,j,u:u+ju,v:v+jv,q,old});jit.set(key(i,j),[ju,jv])}
 // rues : arêtes de la grille, certaines retirées pour casser la régularité
 const axis=(i,j,di)=>di?j===0||j===-1&&false:i===0;
 const E=[];for(const p of P.values())for(const[di,dj]of[[1,0],[0,1]]){const o=P.get(key(p.i+di,p.j+dj));if(!o)continue;
  const main=di?p.j===0:p.i===0,drop=main?0:p.old?.18:.08;E.push({a:p,b:o,main,keep:r()>=drop,di})}
 // garder un réseau d'un seul tenant : on part du centre et on ne garde que ce qui est relié
 const adj=new Map();for(const e of E)if(e.keep){for(const[x,y]of[[e.a,e.b],[e.b,e.a]]){const k=key(x.i,x.j);if(!adj.has(k))adj.set(k,[]);adj.get(k).push(y)}}
 let c0=null,cd=1e9;for(const p of P.values()){const d=Math.hypot(p.u,p.v);if(adj.has(key(p.i,p.j))&&d<cd){cd=d;c0=p}}
 const seen=new Set();if(c0){const Q=[c0];seen.add(key(c0.i,c0.j));while(Q.length){const p=Q.pop();for(const o of adj.get(key(p.i,p.j))||[]){const k=key(o.i,o.j);if(!seen.has(k)){seen.add(k);Q.push(o)}}}}
 const map=new Map();t.rn=map;const nd=p=>{const k=key(p.i,p.j);let n=map.get(k);if(!n){n=node(p.q.x,p.q.z,t);map.set(k,n)}return n};
 const seg=(a,b,f0,f1)=>{const L=Math.hypot(b.q.x-a.q.x,b.q.z-a.q.z)*(f1-f0),n=Math.max(2,Math.ceil(L/8)),pts=[];
  for(let k=0;k<=n;k++){const s=f0+(f1-f0)*k/n;pts.push(k===0&&f0===0?{x:a.q.x,z:a.q.z}:k===n&&f1===1?{x:b.q.x,z:b.q.z}:warp(a.u+(b.u-a.u)*s,a.v+(b.v-a.v)*s))}
  return pts.every(okp)?pts:null};
 for(const e of E){const ka=key(e.a.i,e.a.j),kb=key(e.b.i,e.b.j);
  if(e.keep&&seen.has(ka)&&seen.has(kb)){const pts=seg(e.a,e.b,0,1);if(!pts)continue;const ed=edge(nd(e.a),nd(e.b),pts,'rue');if(e.main){ed.main=1;if(ti<=1)ed.av=1}}
  else if(!e.keep&&!e.a.old&&r()<.45){// impasse
   const[A,B]=r()<.5?[e.a,e.b]:[e.b,e.a];if(!seen.has(key(A.i,A.j)))continue;const f=.45+r()*.15,pts=seg(A,B,0,f);if(!pts||Math.hypot(pts[0].x-pts[pts.length-1].x,pts[0].z-pts[pts.length-1].z)<20)continue;
   const end=pts[pts.length-1],ne=node(end.x,end.z,t);map.set('i/'+ka+'/'+kb,ne);edge(nd(A),ne,pts,'rue')}}
 // sorties vers la campagne : prolongent les axes et quelques rues jusqu'aux routes
 const base=[];for(const p of P.values()){const k=key(p.i,p.j);if(!seen.has(k)||!map.has(k))continue;const onAxis=p.i===0||p.j===0;if(!onAxis)continue;
  const th=Math.atan2(p.q.z-t.z,p.q.x-t.x),d=Math.hypot(p.q.x-t.x,p.q.z-t.z);if(d<R*shape(th)*.72)continue;
  const nxt=P.get(key(p.i+(p.j===0?Math.sign(p.i+.5):0),p.j+(p.i===0?Math.sign(p.j+.5):0)));if(nxt&&seen.has(key(nxt.i,nxt.j)))continue;
  const rb=Math.max(d+30,R*1.24),q2=pos(th,rb);if(!okp(q2))continue;const n=Math.max(2,Math.ceil((rb-d)/8)),pts=[];
  for(let k=0;k<=n;k++){const s=k/n,w=d+(rb-d)*s,a=th+(nz(w/120,th*3)-.5)*.12*s;pts.push(k===0?{x:p.q.x,z:p.q.z}:pos(a,w))}
  if(!pts.every(okp))continue;const nb=node(pts[n].x,pts[n].z,t);map.set('x/'+k,nb);const ex=edge(map.get(k),nb,pts,'rue');ex.main=1;if(ti<=1)ex.av=1;base.push(th)}
 for(const[k2,n]of[...map])if(!n.e.length)map.delete(k2);
 t.radii=[Rc*.3,Rc,R*.7];t.base=base.length?base:[a0];t.pos=pos}

/* ---------- îlots de quartier (nouvelles parties) : zone d'activités et cité de grands ensembles, avec leurs propres rues ---------- */
function townDistricts(t,r){const ID=townIdent(t),R=t.Rs,da=(a,b)=>Math.abs(((a-b)%6.2832+9.4248)%6.2832-3.1416),made=[];
 const free=(x,z,h0,skip)=>{if(x<60||z<60||x>WD.MW-60||z>WD.MD-60)return false;const h=W.h0At(x,z);if(h<1.3||Math.abs(h-h0)>14)return false;if(!skip&&RD.near(x,z,16))return false;
  if(W.towns.some(o=>o!==t&&Math.hypot(o.x-x,o.z-z)<o.Rs*1.3+60))return false;if(W.inds.some(d=>Math.hypot(d.x-x,d.z-z)<120))return false;return true};
 const street=(A,ux,uz,len,kind)=>{const pts=[{x:A.x,z:A.z}];let L=0;for(let d=12;d<=len;d+=12){const x=A.x+ux*d,z=A.z+uz*d;if(!free(x,z,W.h0At(A.x,A.z),d<30))break;pts.push({x,z});L=d}
  if(L<90)return null;const B={id:RD.nodes.length,x:pts[pts.length-1].x,z:pts[pts.length-1].z,e:[],town:t};RD.nodes.push(B);t.rn.set('d'+B.id,B);const e=rdEdge(A,B,pts,'rue');e.user=false;e.dist=kind;made.push(e);return{e,B,pts}};
 const build=(ang,kind,len)=>{let N=null,bd=-1;for(const n of t.rn.values()){if(n.dead)continue;const d=Math.hypot(n.x-t.x,n.z-t.z);if(d<R*.5||d>R*1.05||da(Math.atan2(n.z-t.z,n.x-t.x),ang)>.45)continue;if(d>bd){bd=d;N=n}}if(!N)return;
  const ux=Math.cos(ang),uz=Math.sin(ang),sp=street(N,ux,uz,len,kind);if(!sp)return;
  for(const fr of[.45,.95]){const i=Math.min(sp.pts.length-1,Math.round((sp.pts.length-1)*fr));if(i<4)continue;const q=sp.pts[i];
   const M=i===sp.pts.length-1?sp.B:(()=>{const n={id:RD.nodes.length,x:q.x,z:q.z,e:[],town:t};RD.nodes.push(n);t.rn.set('d'+n.id,n);return n})();
   if(M!==sp.B){/* coupe la rue principale au croisement */const e=sp.e,A=RD.nodes[e.a],e1=rdEdge(A,M,sp.pts.slice(0,i+1),'rue'),e2=rdEdge(M,sp.B,sp.pts.slice(i),'rue');for(const x of[e1,e2]){x.user=false;x.dist=kind;made.push(x)}e.dead=e.cut=true;e.on=false;A.e=A.e.filter(id=>id!==e.id);sp.B.e=sp.B.e.filter(id=>id!==e.id);sp.e=e2}
   for(const sd of[-1,1])street(M,-uz*sd,ux*sd,kind==='zi'?130:110,kind)}};
 if(ID.ind)build(ID.ia,'zi',280);
 if(t.tier<=1)build(ID.ia+Math.PI,'ens',250);
 if(made.length)RD.mkGrid();return made}
/* immeubles modernes détaillés (barres et tours des nouvelles parties) : hall vitré en retrait, balcons filants,
   cages d'escalier en saillie, panneaux de couleur, acrotère, édicules et antennes */
function modernBlock(c,w,l,fl,col,r1,r3,tower){const{P,wall,plain}=c,H=fl*3.1,dk=C('#3b4148'),ed=C('#d9d6cf'),acc=C(['#b5533c','#3f6f9a','#d39a2c','#4f8a5b','#8a5a8c'][Math.floor(r3*5)%5]);
 wall(0,3.2,w,H-3.2,l,col,.9);
 /* rez-de-chaussée : hall vitré en retrait sur pilotis */plain(0,0,0,w-1.6,3.2,l-2.2,dk);for(let x=-w/2+2;x<=w/2-2;x+=Math.max(4,w/6))plain(x,0,0,.6,3.2,l-.4,ed);plain(0,3.05,l/2+.9,Math.min(8,w*.4),.25,2.2,ed);
 /* loggias : balcons par travées, garde-corps teintés */const bc=C('#b9b6ae'),nb=tower?2:Math.max(3,Math.round(w/9)),bw=w/nb*.55;for(let f=1;f<fl;f++){const y=3.2+f*3.1-.12;for(let i=0;i<nb;i++){const x=-w/2+(i+.5)*w/nb;plain(x,y,0,bw,.16,l+1.5,bc);plain(x,y+.16,0,bw,.75,l+1.45,(i+f)%3?bc:acc)}}
 /* cages d'escalier et panneaux de couleur */if(!tower)for(const x of[-w*.32,w*.32]){plain(x,3.2,l/2+.6,2.6,H-3.2,1.2,ed);plain(x+2.2,3.2,l/2+.15,1.4,H-3.2,.3,acc)}else plain(w/2+.2,3.2,0,.3,H-3.2,l*.4,acc);
 /* toit : acrotère, édicules, antennes */plain(0,H,0,w+.2,.7,l+.2,ed);plain(0,H,0,w-.8,.25,l-.8,C('#7a7d80'));plain(-w*.2,H,0,Math.min(5,w*.2),2.4,Math.min(4,l*.4),ed);if(w>20)plain(w*.25,H,0,4,2.4,3.5,ed);
 for(let k=0;k<(tower?3:2);k++)plain(-w*.3+k*w*.25,H+.7,-l*.25,.15,3+r1*2,.15,dk)}
/* ---------- parcelles ---------- */
function makeSlots(t){if(!t.pop0)t.pop0=t.pop;
 const r=rng(t.seed^40503),R=t.Rs,ti=t.tier,gN=mkNoise(t.seed+991);t.slots=[];t.blocked=new Set();
 if(W.gv>=6&&!t.pf&&!t.reg&&typeof townIdent==='function')townDistricts(t,rng(t.seed^77011));
 const RG=new Map(),gk=(x,z)=>(Math.floor(x/10)+5000)*100000+Math.floor(z/10)+5000;
 for(const e of RD.edges){if(e.dead)continue;const p0=e.pts[0],p1=e.pts[e.pts.length-1];if(Math.hypot(p0.x-t.x,p0.z-t.z)>R+500&&Math.hypot(p1.x-t.x,p1.z-t.z)>R+500)continue;
  const hw=e.av?7.6:e.kind==='route'?RDhw(e,5):4.7;for(const q of e.pts){const k=gk(q.x,q.z);let a=RG.get(k);if(!a)RG.set(k,a=[]);a.push({x:q.x,z:q.z,hw})}}
 const SG=new Map(),put=s=>{const k=Math.floor(s.x/24)*10000+Math.floor(s.z/24);let a=SG.get(k);if(!a)SG.set(k,a=[]);a.push(s)};
 const obb=(a,b)=>{for(const o of[a,b])for(const ax of[[o.ux,o.uz],[-o.uz,o.ux]]){let ok=false;const pa=Math.abs(a.ux*ax[0]+a.uz*ax[1])*a.hw+Math.abs(-a.uz*ax[0]+a.ux*ax[1])*a.hl,pb=Math.abs(b.ux*ax[0]+b.uz*ax[1])*b.hw+Math.abs(-b.uz*ax[0]+b.ux*ax[1])*b.hl;
   if(Math.abs((b.x-a.x)*ax[0]+(b.z-a.z)*ax[1])>pa+pb)ok=true;if(ok)return false}return true};
 const edges=RD.edges.filter(e=>!e.dead&&e.kind==='rue'&&RD.nodes[e.a].town===t);
 const at=(e,s)=>{const c=e.cum;let i=1;while(i<c.length-1&&c[i]<s)i++;const a=e.pts[i-1],b=e.pts[i],f=Math.max(0,Math.min(1,(s-c[i-1])/((c[i]-c[i-1])||1))),l=Math.hypot(b.x-a.x,b.z-a.z)||1;return[{x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f},{x:(b.x-a.x)/l,z:(b.z-a.z)/l}]};
 const coreF=[.34,.3,.2,.0][ti],innerF=[.62,.62,.55,.38][ti];
 const G3=W.gv>=3;for(const e of edges)for(const side of[-1,1]){let s=G3?3+r()*2:2+r()*3;const rs=r(),rw=r(),rg=r();
  while(s<e.len-2){let p,tg;if(G3){const[a0]=at(e,s),[a1,t1]=at(e,Math.min(e.len,s+11)),dx=a1.x-a0.x,dz=a1.z-a0.z,dl=Math.hypot(dx,dz)||1;tg={x:dx/dl,z:dz/dl};
    const[,t0]=at(e,s);if(t0.x*tg.x+t0.z*tg.z<.94||t1.x*tg.x+t1.z*tg.z<.94){s+=3;continue}p={x:a0.x+tg.x*4,z:a0.z+tg.z*4}}else[p,tg]=at(e,Math.min(e.len,s+4));const f=Math.hypot(p.x-t.x,p.z-t.z)/R;if(f>(W.gv>=2?1.26:1.03)&&!e.dist){s+=8;continue}
   let zone=f<coreF?'core':f<innerF?'inner':'sub';if((ti===3&&f>.45&&r()<.33)||(ti===2&&f>.8&&r()<.18))zone='farm';
   if(e.dist)zone=e.dist;
   let w,l,sb,gap;
   if(zone==='ens'){w=36+r()*16;l=11.5;sb=12+r()*4;gap=10+r()*5}else if(zone==='zi'){w=24+r()*18;l=20+r()*12;sb=7;gap=7+r()*5}else
if(G3){const jw=r()*.25;if(zone==='core'){w=ti===0?10+(rw+jw)*5:7+(rw+jw)*4;l=ti===0?17+r()*5:12+r()*4;sb=.8;gap=0}
    else if(zone==='inner'){const row=rg<.65;w=7+(rw+jw)*3.5;l=10+r()*3;sb=row?1:2.5+rs*2;gap=row?0:1.5+rs*1.5}
    else if(zone==='sub'){w=7.5+(rw+jw)*3;l=8+r()*3;sb=4+rs*3;gap=3+rg*3}
    else{w=15+r()*5;l=13+r()*4;sb=7;gap=12}}
   else if(zone==='core'){w=ti===0?10+r()*6:7.5+r()*5;l=ti===0?17+r()*6:13+r()*5;sb=.5;gap=0}
   else if(G3);else if(zone==='inner'){if(W.gv>=2&&r()<.72){w=7+r()*3.5;l=10+r()*3;sb=.6;gap=0}else{w=8+r()*4.5;l=10+r()*3.5;sb=2+r()*1.5;gap=1+r()*1.5}}
   else if(zone==='sub'){w=7.5+r()*3.5;l=8+r()*3;sb=4.5+r()*2.5;gap=W.gv>=2?3+r()*4:6+r()*5}
   else{w=15+r()*5;l=13+r()*4;sb=7;gap=12}
   const hw=e.av?7.6:4.7,off=hw+sb+l/2,nx=-tg.z,nz=tg.x,cx=p.x+nx*side*off+tg.x*(w/2-4),cz=p.z+nz*side*off+tg.z*(w/2-4);
   const S={x:cx,z:cz,ux:tg.x,uz:tg.z,hw:w/2+gap/2-(zone==='core'?.9:.3),hl:l/2+gap/2-(zone==='core'?1.2:.3)};let ok=cx>30&&cz>30&&cx<WD.MW-30&&cz<WD.MD-30&&(e.dist||Math.hypot(cx-t.x,cz-t.z)<R*(W.gv>=2?1.28:1.06));
   if(ok){let hmin=1e9,hmax=-1e9;for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1],[0,0]]){const x=cx+tg.x*a*w/2+nx*b*l/2,z=cz+tg.z*a*w/2+nz*b*l/2,h=W.h0At(x,z);hmin=Math.min(hmin,h);hmax=Math.max(hmax,h)}if(hmin<1||hmax-hmin>4)ok=false}
   if(ok&&t.parks.some(q=>Math.hypot(q.x-cx,q.z-cz)<q.r+Math.max(w,l)*.6))ok=false;
   if(ok){const RR=W.gv>=6?Math.ceil(Math.max(w,l)/20)+1:2,i0=Math.floor(cx/10)-RR,j0=Math.floor(cz/10)-RR;scan:for(let i=i0;i<=i0+2*RR;i++)for(let j=j0;j<=j0+2*RR;j++){const a=RG.get((i+5000)*100000+j+5000);if(!a)continue;
     for(const q of a){const dx=q.x-cx,dz=q.z-cz,u=Math.abs(dx*tg.x+dz*tg.z),v=Math.abs(-dx*tg.z+dz*tg.x);if(u<w/2+q.hw-.4&&v<l/2+q.hw-.4){ok=false;break scan}}}}
   if(ok){const gi=Math.floor(cx/24),gj=Math.floor(cz/24),R2=W.gv>=6?3:1;scan2:for(let i=gi-R2;i<=gi+R2;i++)for(let j=gj-R2;j<=gj+R2;j++){const a=SG.get(i*10000+j);if(!a)continue;for(const o of a)if(obb(S,o)){ok=false;break scan2}}}
   if(ok){const a=Math.atan2(tg.z,tg.x),th=Math.atan2(cz-t.z,cx-t.x),slot={x:cx,z:cz,w,l,ry:-(a+(side>0?Math.PI:0)),f,zone,e:e.id,d:t.pf?(()=>{const L=t.pf.W2L(cx,cz),dv=L[1]-t.pf.vr(L[0]);return Math.hypot(L[0]/1.18,dv/.82)*(.68+.64*gN(Math.cos(th)*2.6+5,Math.sin(th)*2.6+9))*(.85+.3*gN(cx*.004+1,cz*.004+7))*(e.main?.8:1)+r()*90})():W.gv>=2?f*R*(.72+.56*gN(Math.cos(th)*1.6+5,Math.sin(th)*1.6+9))*(e.main?.62:1)+r()*20:f*R*(.9+r()*.2)+r()*14,c:r(),h:r(),k:r(),cap:ZCAP[zone][ti],ux:S.ux,uz:S.uz,hw:S.hw,hl:S.hl};
    t.slots.push(slot);put(slot);s+=w+gap}else s+=2.5}}
 if(W.gv>=6&&typeof townIdent==='function'&&!t.pf){/* les quartiers poussent en même temps que le centre : usines, grands ensembles, rues commerçantes */
  const ID=townIdent(t),da=(a,b)=>Math.abs(((a-b)%6.2832+9.4248)%6.2832-3.1416);
  for(const S of t.slots){const th=Math.atan2(S.z-t.z,S.x-t.x),E0=RD.edges[S.e];
   if(S.zone==='zi')S.d=R*.16+S.d*.03;else if(S.zone==='ens')S.d=R*.2+S.d*.03;
   else if(E0&&(E0.main||E0.av))S.d*=.8}}
 t.slots.sort((a,b)=>a.d-b.d);let c=0;t.cum=t.slots.map(s=>c+=s.cap)}
function townCount(t){const c=t.cum;if(!c||!c.length)return 0;let lo=0,hi=c.length;while(lo<hi){const m=(lo+hi)>>1;if(c[m]<t.pop)lo=m+1;else hi=m}return Math.min(c.length,lo+1)}

/* ---------- monuments ---------- */
W.placeMarks=function(r){
 this.marks=[];const NM=['Saint-Martin','Saint-Pierre','Notre-Dame','Saint-Étienne','Sainte-Anne','Saint-Jacques','Saint-Michel','Saint-Rémi','Sainte-Foy','Saint-Germain','Saint-Denis','Saint-Louis'];
 const uniq=['chateau','moulin','beffroi','halle','chateau_eau','moulin','chateau','halle','beffroi'];let ui=0;
 const add=(t,type,x,z,ry,name,rad)=>{this.marks.push({type,x,z,ry,town:t.name,name});this.flatten(x,z,rad,this.h0At(x,z));t.slots.forEach((s,k)=>{if(Math.hypot(s.x-x,s.z-z)<rad+Math.max(s.w,s.l)*.45)t.blocked.add(k)})};
 const pick=(t,f0,f1,minW)=>{const c=t.slots.filter((s,k)=>s.f>=f0&&s.f<=f1&&s.w>=minW&&!t.blocked.has(k));return c.length?c[(r()*c.length)|0]:null};
 this.towns.forEach((t,ti)=>{const paris=t.tier===0;
  if(paris){let nx=t.x,nz=t.z,nr=-t.ang;if(t.pf){const F=t.pf,q0=F.L2W(-25,F.vr(-25)),q1=F.L2W(25,F.vr(25)),c=F.L2W(0,F.vr(0));nx=c.x;nz=c.z;nr=-Math.atan2(q1.z-q0.z,q1.x-q0.x)}add(t,'notredame',nx,nz,nr,'Cathédrale Notre-Dame',14);t.slots.forEach((s,k)=>{if(Math.hypot(s.x-nx,s.z-nz)<44+Math.max(s.w,s.l)*.45)t.blocked.add(k)});
   const pk=t.parks.find(p=>p.main);if(pk)add(t,'tour_fer',pk.x,pk.z,Math.atan2(t.z-pk.z,t.x-pk.x),'Tour Eiffel',0);
   const k=Math.max(1,Math.floor(t.radii.length*.55)),th=t.base[(r()*t.base.length)|0],q=t.pos(th,t.radii[k]),q2=t.pos(th,t.radii[k]+10);add(t,'arc',q.x,q.z,-Math.atan2(q2.z-q.z,q2.x-q.x),'Arc de Triomphe',14);
   const s=pick(t,.04,.25,10);if(s)add(t,'mairie',s.x,s.z,s.ry,'Hôtel de ville de Paris',16);
   const s2=pick(t,.1,.35,10);if(s2)add(t,'halle',s2.x,s2.z,s2.ry,'Les Halles',18);return}
  add(t,t.tier===1?'cathedrale':t.tier<3?'eglise':'chapelle',t.x,t.z,-t.ang,(t.tier===1?'Cathédrale ':t.tier<3?'Église ':'Chapelle ')+NM[ti%NM.length],t.tier===1?30:20);
  if(t.tier===3&&r()<.5)return;
  if(t.tier<3){const s=pick(t,.05,.4,8);if(s)add(t,'mairie',s.x,s.z,s.ry,(t.tier<=1?'Hôtel de ville ':'Mairie ')+deN(t.name),14)}
  let coast=null;for(let a=0;a<24&&!coast;a++)for(let d=t.Rs*.6;d<t.Rs+700;d+=25){const x=t.x+Math.cos(a/24*6.283)*d,z=t.z+Math.sin(a/24*6.283)*d;if(x<30||z<30||x>WD.MW-30||z>WD.MD-30)break;
   const h=this.h0At(x,z);if(h<0){const bx=t.x+Math.cos(a/24*6.283)*(d-35),bz=t.z+Math.sin(a/24*6.283)*(d-35);if(this.h0At(bx,bz)>1.5&&this.edgeSea(x,z)&&!RD.near(bx,bz,14))coast=[bx,bz];break}}
  t.coast=!!coast;let type=coast&&this.marks.filter(m=>m.type==='phare').length<4?'phare':uniq[ui++%uniq.length];
  if(t.tier===3&&type==='chateau')type='moulin';
  if(type==='phare'){add(t,'phare',coast[0],coast[1],0,'Phare '+deN(t.name),12);return}
  if(type==='chateau'||type==='moulin'){let best=null;for(let k=0;k<80;k++){const a=r()*6.283,d=t.Rs+(type==='chateau'?140:70)+r()*240,x=t.x+Math.cos(a)*d,z=t.z+Math.sin(a)*d;
    if(x<80||z<80||x>WD.MW-80||z>WD.MD-80)continue;const h=this.h0At(x,z);if(h<6||this.slope(x,z)>.2||RD.near(x,z,type==='chateau'?45:16))continue;if(this.inds.some(d2=>Math.hypot(d2.x-x,d2.z-z)<160))continue;if(!best||h>best.h)best={x,z,h}}
   if(best){add(t,type,best.x,best.z,r()*6.28,(type==='chateau'?'Château ':'Moulin ')+deN(t.name),type==='chateau'?34:10);return}type='halle'}
  const s=type==='chateau_eau'?pick(t,.55,.95,7):pick(t,.08,.45,9);
  if(s)add(t,type,s.x,s.z,s.ry,{beffroi:'Beffroi ',halle:'Halle ',chateau_eau:'Château d’eau '}[type]+deN(t.name),type==='halle'?16:10)});
 // lieux uniques, jardins et équipements : chaque ville a quelque chose à elle
 const UQ=[['kiosque','Kiosque à musique',10,0],['theatre','Théâtre',22,0],['statue','Statue',6,0],['marche','Marché',16,0],['grande_roue','Grande roue',16,1900],['abbaye','Abbaye',26,0],['cinema','Cinéma',14,1920]],UQS=[['grande_roue','Grande roue',16,1900],['marche','Marché provençal',16,0],['theatre','Théâtre antique',22,0]];
 const CINE=['Le Rex','L’Éden','Le Lux','Le Palace','L’Olympia','Le Royal'];let ci=0;
 this.towns.forEach((t,ti)=>{if(t.tier===0||!t.slots)return;const hsh=[...t.name].reduce((a,ch)=>a*31+ch.charCodeAt(0)>>>0,7);
  for(const p of t.parks)if(!p.main&&!p.poly)this.marks.push({type:p.r>=40?'jardin':'jardin2',x:p.x,z:p.z,ry:0,town:t.name,name:'Jardin public '+deN(t.name)});
  const f=pick(t,.02,.25,7);if(f)add(t,'fontaine',f.x,f.z,f.ry,'Fontaine '+deN(t.name),7);
  if(t.tier<=2){const L=t.style===1&&hsh%2===0?UQS:UQ,u=L[(hsh+ti)%L.length],s=pick(t,.1,.6,u[2]>16?11:8);
   if(s)add(t,u[0],s.x,s.z,s.ry,u[0]==='cinema'?'Cinéma '+CINE[ci++%CINE.length]:u[1]+' '+deN(t.name),u[2]);if(u[3])this.marks[this.marks.length-1].y0=u[3];
   const sc=pick(t,.2,.7,10);if(sc){add(t,'ecole',sc.x,sc.z,sc.ry,'École '+deN(t.name),14);this.marks[this.marks.length-1].y0=1882}
   if(t.tier<=1){const po=pick(t,.1,.5,9);if(po){add(t,'poste',po.x,po.z,po.ry,'Poste '+deN(t.name),10);this.marks[this.marks.length-1].y0=1900}
    const u2=UQ[(hsh+ti+3)%UQ.length],s2=pick(t,.15,.7,u2[2]>16?11:8);if(s2&&u2[0]!==u[0]){add(t,u2[0],s2.x,s2.z,s2.ry,u2[0]==='cinema'?'Cinéma '+CINE[ci++%CINE.length]:u2[1]+' '+deN(t.name),u2[2]);if(u2[3])this.marks[this.marks.length-1].y0=u2[3]}}}
  else if(hsh%2===0){const k2=pick(t,.05,.5,8);if(k2)add(t,'kiosque',k2.x,k2.z,k2.ry,'Kiosque '+deN(t.name),9)}})};

/* arbres d'alignement des avenues et des parcs */
function townTrees(r){for(const t of W.towns){
 for(const p of t.parks){if(p.poly)continue;for(let k=0;k<(p.main?70:22);k++){const a=r()*6.283,d=Math.sqrt(r())*p.r*.95,x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d;if(d<(p.main?34:16))continue;if(RD.near(x,z,6))continue;W.trees.push({x,z,s:.7+r()*.35,t:r()<.15?2:0,c:r(),ok:true,town:t.name})}}
 for(const e of RD.edges){if(!e.av||RD.nodes[e.a].town!==t)continue;for(let i=1;i<e.pts.length;i+=2){const a=e.pts[i-1],b=e.pts[i],l=Math.hypot(b.x-a.x,b.z-a.z)||1,nx=-(b.z-a.z)/l,nz=(b.x-a.x)/l;
   for(const sd of[-1,1]){const x=b.x+nx*sd*6.6,z=b.z+nz*sd*6.6;if(W.h0At(x,z)<1)continue;if(e.riv){/* bord de mer : palmiers, côté façades seulement */if(RIV12.cote(e)===sd||i%4>1)continue;W.trees.push({x,z,s:.8+r()*.12,t:4,c:r(),ok:true,town:t.name,av:1,e:e.id});continue}W.trees.push({x,z,s:.62+r()*.12,t:0,c:.4+r()*.2,ok:true,town:t.name,av:1,e:e.id})}}}}}

/* ---------- bâtiments ---------- */
const TPAL=[
 {w:['#ebe2ce','#ddd2b8','#efe8d8','#d8c9a8','#e4d6bf','#e8dcc4','#d2c4a6'],r:['#4f565f','#5a5f66','#9c4a36','#8a4b3a','#6a5f58','#7d3d30'],tim:.18,brk:.08},
 {w:['#efd7aa','#e8c493','#f2e4c6','#dfb487','#e9cfae','#e3bba0','#f0dcc0'],r:['#c4643e','#b9583a','#cf7a4c','#a9503a','#bf7a52'],tim:0,brk:.02,hip:.55},
 {w:['#a5543e','#b0624a','#9a4b38','#b86f55','#8f4433','#e6dcc6','#a85c45'],r:['#3f4349','#4a4f57','#59443b','#6a3f33','#46494f'],tim:.22,brk:.7},
 {w:['#e6dcc6','#ddd0b6','#e9e2d2','#d6c8ab','#e2d5bd','#ebe3d1','#efe0bf','#e3cfae','#d9d6cf','#f1e6d0','#e8d3b5','#cfc6b8'],r:['#7d858c','#6b737a','#8a9096','#5f676e'],tim:0,brk:.04},
 {w:['#e8a24e','#e48c6e','#f0c05a','#e9a07a','#d9785a','#f1d08a','#efc89a','#f3e3c8'],r:['#c4643e','#cf7a4c','#b9583a','#d08356'],tim:0,brk:0,hip:.7},
 {w:['#e6e0d2','#d9d2c2','#8a6040','#cfc8b8','#7d5536','#e2d8c4'],r:['#3f4349','#4a4f57','#5b4a40','#53585f'],tim:.3,brk:0}];
const ZINCS=['#6f777e','#7d8890','#5d646b','#8a9399','#4f565e','#8b9aa8','#9aa4ad','#6b7f8f','#7e8a84','#a0a8b0'],SHOPF=['#2f5b46','#7a2f2f','#2d4a73','#3b3b3b','#8a6a2e','#5a2d4f','#2e6a6a'];
const TK_KEYS=['w','g','h','ms','f','sw','dm','bl','aw','c','tu','tr','tp','te','mc'];
function buildTown(t,year){TACHES.vite(villeGen(t,year))}
/* la ville est refaite à part, morceau par morceau ; l'ancienne reste affichée jusqu'à l'échange final */
const PIERRE7={idf:C('#cbbf9f'),nor:C('#a89c86'),cha:C('#d8ccb0'),rho:C('#cdb78c'),cen:C('#a39a8c'),pro:C('#d9c496'),azu:C('#d8c49a'),mon:C('#e0cfa8'),alp:C('#a9a295')};
/* niveau du rez-de-chaussée : celui du point le plus haut du trottoir devant la façade ; renvoie [niveau, point le plus bas, point le plus haut] */
function solMaison(S){const fx=Math.sin(S.ry),fz=Math.cos(S.ry),ux=Math.cos(S.ry),uz=-Math.sin(S.ry),a=S.w/2,b=S.l/2,h=(u,v)=>W.hAt(S.x+ux*u+fx*v,S.z+uz*u+fz*v),f0=h(-a,b),f1=h(a,b),d0=h(-a,-b),d1=h(a,-b),F=Math.max(f0,f1),M=Math.max(F,d0,d1);return[Math.min(M,F+1.75)-.3,Math.min(f0,f1,d0,d1),M]}
const CMUR=new Map();/* une couleur de mur = un seul tableau */
function*villeGen(t,year){const vieux=SC.towns[t.ti],o={sec:new Map()};if(W.gv>=7&&!MOD.wallR&&typeof ROND!=='undefined')MOD.wallR=ROND.boite();const SRC={w:W.gv>=7&&MOD.wallR?MOD.wallR:MOD.wall,g:MOD.roof,h:MOD.hip,ms:MOD.mansard,f:MOD.flat,sw:MOD.saw,dm:MOD.dorm,bl:MOD.balc,aw:MOD.awn,c:MOD.chim,tu:MOD.turret,tr:MOD.treeD,tp:MOD.treeP,te:MOD.terr,mc:MOD.morris};
 const n=townCount(t);o.n=n;o.year=year;o.blk=t.blocked.size;
 const G7=W.gv>=7&&typeof BAT!=='undefined',yb7=year<1930?0:year<1958?1:2;
 const capF={w:14,g:3,h:2,ms:1,f:1.5,sw:1.5,dm:1.5,bl:2.5,aw:1,c:4.5,tu:1.2,tr:3.2,tp:2,te:.6,mc:.1};
 // la ville est découpée en secteurs : chacun a son niveau de détail selon la distance
 const SCS=420,sk=S=>Math.floor(S.x/SCS)*4096+Math.floor(S.z/SCS),cnt=new Map();
 for(let k=0;k<n;k++){if(k%60===0)yield;if(t.blocked.has(k))continue;const S=t.slots[k],q=sk(S);let e=cnt.get(q);if(!e)cnt.set(q,e={n:0,x0:1e9,x1:-1e9,z0:1e9,z1:-1e9});e.n++;if(G7){if(!S._bt||S._bty!==yb7){S._bt=BAT.pick(t,S,k,year);S._bty=yb7}const v=BAT.vol(S._bt);e.c=e.c||{};e.c[v.k]=(e.c[v.k]||0)+1;e.c.w=e.n;if(v.ch)e.c.c=(e.c.c||0)+1}const r=Math.max(S.w,S.l)*.8+6;e.x0=Math.min(e.x0,S.x-r);e.x1=Math.max(e.x1,S.x+r);e.z0=Math.min(e.z0,S.z-r);e.z1=Math.max(e.z1,S.z+r)}
 for(const[q,sec]of o.sec)if(!cnt.has(q)){for(const k of TK_KEYS){E.inst(sec.m[k],1);E.flush(sec.m[k])}}
 for(const[q,e]of cnt){let sec=o.sec.get(q);if(!sec){sec={m:{}};for(const k of TK_KEYS)sec.m[k]=E.clone(SRC[k]);o.sec.set(q,sec);yield}
  for(const k of TK_KEYS)E.inst(sec.m[k],G7?(e.c[k]||0)+1:Math.ceil(e.n*capF[k])+8);const mx=(e.x0+e.x1)/2,mz=(e.z0+e.z1)/2;sec.cull=[mx,W.hAt(mx,mz)+8,mz,Math.hypot(e.x1-e.x0,e.z1-e.z0)/2+25]}
 let cur=null,insN=null;
 o.cull=[t.x,W.hAt(t.x,t.z),t.z,t.Rs*1.3+60];
 const pal=TPAL[t.style],m=new Float32Array(16),paris=t.tier===0,big=t.tier<=1;
 const pk=(a,q)=>C(a[Math.min(a.length-1,(q*a.length)|0)]);
 let S,cs,sn,y0;
 const ID=townIdent(t);let mixR=0,mixW=0;
 const P=(key,lx,ly,lz,dr,sx,sy,sz,col,al)=>{M4.trs(S.x+lx*cs+lz*sn,y0+ly,S.z-lx*sn+lz*cs,S.ry+dr,sx,sy,sz,m);
  if(mixR&&(key==='g'||key==='h')){const q=ID.roof;col=[col[0]+(q[0]-col[0])*mixR,col[1]+(q[1]-col[1])*mixR,col[2]+(q[2]-col[2])*mixR]}
  else if(mixW&&key==='w'&&al>.9){const q=ID.wall;col=[col[0]+(q[0]-col[0])*mixW,col[1]+(q[1]-col[1])*mixW,col[2]+(q[2]-col[2])*mixW]}
  if(S._cw){if(key==='w'&&al>.9)col=S._cw;else if(key==='g'||key==='h')col=S._cr}
  if(G7)FUZ(m,S,1,1,sx);if(insN)insN.push(cur[key],cur[key].ic);E.put(cur[key],m,col[0],col[1],col[2],al)};
 const wall=(lx,lz,w,H,l,col,code)=>P('w',lx,0,lz,0,w,H,l,col,code);
 const plain=(lx,ly,lz,w,H,l,col)=>P('w',lx,ly,lz,0,w,H,l,col,.5);
 const gable=(lx,ly,lz,w,h,l,col,perp)=>perp?P('g',lx,ly,lz,Math.PI/2,l,h,w,col,1):P('g',lx,ly,lz,0,w,h,l,col,1);
 const GREEN=C('#4c6e34'),STONE=C('#d6ccb6'),WOOD=C('#86684a'),ZINC=C('#6f777e'),DARK=C('#3a3d40'),BRICKC=C('#9a4b38');
 const neuf=new Map();for(let k=0;k<n;k++){if(k%25===0)yield;if(t.blocked.has(k))continue;S=t.slots[k];const sc0=S&&o.sec.get(sk(S));if(!sc0)continue;cur=o.sec.get(sk(S)).m;if(W.gv>=7){neuf.set(S,insN=[]);if(typeof BAT!=='undefined'){const yb=year<1930?0:year<1958?1:2;if(!S._bt||S._bty!==yb){S._bt=BAT.pick(t,S,k,year);S._bty=yb}S._cw=CMUR.get(S._bt.pc)||(CMUR.set(S._bt.pc,C(S._bt.pc)),CMUR.get(S._bt.pc));S._cr=BAT.roofC(S._bt)}}cs=Math.cos(S.ry);sn=Math.sin(S.ry);
  let hm=1e9;if(G7){[y0,hm]=solMaison(S);y0-=.03}else{for(const[a,b]of[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]])hm=Math.min(hm,W.hAt(S.x+a*S.w*S.ux-b*S.l*S.uz,S.z+a*S.w*S.uz+b*S.l*S.ux));y0=hm-.35}
  if(G7){/* refonte : le vrai volume de la typologie (mur, toit, cheminée), même silhouette que le modèle de près */
   const v=BAT.vol(S._bt),w7=S.w,l7=S.l,H7=v.H;if(y0>hm-.1){/* terrain en pente : soubassement de pierre jusqu'au sol, marches devant la porte */const tp=insN;insN=null;P('w',0,hm-.6-y0,0,0,w7+.06,y0-hm+.72,l7+.06,PIERRE7[t.reg7]||PIERRE7.idf,.5);const hp=W.hAt(S.x+Math.sin(S.ry)*(l7/2+.4),S.z+Math.cos(S.ry)*(l7/2+.4)),mo=y0+.32-hp;if(mo>.34&&mo<2.4){const n=Math.min(5,Math.ceil(mo/.24));for(let i=0;i<n;i++)P('w',0,hp-.3-y0,l7/2+.16+i*.3,0,2.2,.3+mo*(n-i)/(n+1),.34,STONE,.5)}insN=tp}P('w',0,0,0,0,w7,H7,l7,S._cw,v.code);
   if(v.k==='ms')P('ms',0,H7,0,0,w7,4,l7,S._cr,1);else if(v.k==='f')P('f',0,H7,0,0,w7,.5,l7,S._cr,1);else if(v.k==='h')P('h',0,H7,0,0,w7+v.db*2,Math.min(w7,l7)/2*v.pt+.3,l7+v.db*2,S._cr,1);else gable(0,H7,0,w7+v.db,(v.z?w7:l7)/2*v.pt+.25,l7+v.db,S._cr,v.z);
   if(v.ch)P('c',w7*(S.c<.5?.25:-.25),H7+.6,-l7*.18,0,.9,(v.k==='ms'?4.2:(v.z?w7:l7)/2*v.pt)+.7,.9,C(v.cc),1);continue}
  const r1=hh(t.seed+k*7),r2=hh(t.seed+k*13+5),r3=hh(t.seed+k*29+11),wc=pk(pal.w,S.c),rc=pk(pal.r,S.h),w=S.w,l=S.l,z=S.zone;
  let kind;mixR=paris?0:ID.mr*(.55+r3*.6);mixW=paris?0:ID.mw*(.5+r2*.7);
  // zone d'activités : un secteur au bord de la ville, près d'une sortie
  const th=Math.atan2(S.z-t.z,S.x-t.x),dA=Math.abs(((th-ID.ia)%6.2832+9.4248)%6.2832-3.1416);
  if(ID.ind&&year>=1840&&S.f>ID.if0&&dA<ID.iw&&z!=='core'){mixR=mixW=0;indBuilding({P,wall,plain,gable},rng(t.seed*17+k*131),year,w,l,ID);continue}
  // Paris : squares et cours plantées, faubourgs populaires au bord
  if(paris&&z!=='core'&&r3>.955&&S.f>.1){mixR=mixW=0;cityGarden({P,plain},rng(t.seed+k*977),w,l);continue}
  if(paris&&S.f>.74&&r1<.75){const rr=rng(t.seed*29+k*7919+5);if(r3<.05&&year>=1860){mixR=mixW=0;indBuilding({P,wall,plain,gable},rr,year,w,l,ID);continue}const fam=r2<.25?'boutique':r2<.5?'immeuble':r2<.72?'brique':r2<.86?'maitre':'bourg';mixR=.35;mixW=0;genBuilding({P,wall,plain,gable},rr,fam,year,w,l);
continue}
    /* nouvelles parties : de vrais quartiers lisibles */
  if(W.gv>=6&&!paris&&z!=='farm'){const E0=RD.edges[S.e],axe=E0&&(E0.main||E0.av),dO=Math.abs(((th-ID.ia-Math.PI)%6.2832+9.4248)%6.2832-3.1416);
   if(z==='zi'){mixR=mixW=0;indBuilding({P,wall,plain,gable},rng(t.seed*17+k*131),year,w,l,ID);continue}
   if(z==='ens'){if(year>=1958){mixR=mixW=0;kind=year>=1964&&r2<.25&&t.tier===0?'tour':'barre'}else{const rr=rng(t.seed*31+k*7919+3);genBuilding({P,wall,plain,gable},rr,pickFam(rr,t.style|0,'sub',year),year,Math.min(w,11),Math.min(l,10));continue}}
   else if(axe&&z==='inner'&&S.f<.9){const rr=rng(t.seed*31+k*7919+3);genBuilding({P,wall,plain,gable},rr,'boutique',year,w,l);continue}/* rues commerçantes */
   if(z==='core'||axe&&z==='inner')S._shop=1;/* centre : vitrines au rez-de-chaussée */
  }
  if(W.gv>=6&&S._shop&&w>6&&!kind){const sc=C(SHOPF[Math.floor(r3*SHOPF.length)%SHOPF.length]);plain(0,0,0,w+.22,3.5,l+.22,sc);P('aw',0,3.1,l*.02,0,w*.92,1,l,C(AWN[Math.floor(r2*AWN.length)%AWN.length]),1)}
  if(kind){}else if(z==='core'){kind=paris||(big&&r1<.55)?'hauss':r1<.3?'commerce':r1<.55?'immeuble':'mville';
   if(year>=1930&&big&&r2<.16)kind='moderne';if(year>=1962&&paris&&r2<.05&&S.f>.15)kind='tour'}
  else if(z==='inner'){kind=paris&&r1<.6?'hauss':r1<.14?'commerce':r1<.36?'immeuble':r1<.52?'villa':'mville';if(big&&r1>.95)kind='atelier';if(year>=1935&&big&&r2<.1)kind='moderne'}
  else if(z==='farm')kind='ferme';
  else{kind=r1<.16?'villa':'maison';if(big&&r1>.965)kind='atelier';if(year>=1956&&big&&S.f<.85&&r2<.07)kind='barre'}
  if(W.gv>=3&&kind!=='hauss'&&kind!=='moderne'&&kind!=='tour'&&kind!=='barre'&&kind!=='atelier'){const rr=rng(t.seed*31+k*7919+3),zz=z==='core'||z==='inner'||z==='farm'?z:'sub';
   const fam=kind==='commerce'?'boutique':kind==='ferme'?(t.style===1||t.style===4?'mas':t.style===5?'savoyard':'longere'):pickFam(rr,t.style|0,zz,year);genBuilding({P,wall,plain,gable},rr,fam,year,w,l);continue}
  const tim=r3<pal.tim&&year<1950,brick=r3>1-pal.brk,code=tim?.965:brick?.945:1;
  if(kind==='hauss'){const fl=paris?4+Math.floor(r2*3.2+(1-Math.min(1,S.f||0))*1.2):4+(r2<.4?1:0),H=4+(fl-1)*3.1,col=pk(TPAL[3].w,(r2*7.31+r3*3.7)%1);wall(0,0,w,H,l,col,.99);
   if(paris&&r1<.6)plain(0,0,0,w+.18,3.7,l+.18,C(SHOPF[Math.floor(r3*SHOPF.length)%SHOPF.length]));
   plain(0,H-.25,0,w+.35,.35,l+.35,C('#efe8d8'));P('bl',0,4+3.1-.05,0,0,w,1,l+.5,DARK,1);P('bl',0,H-3.1-.05,0,0,w,1,l+.5,DARK,1);
   const zc=C(ZINCS[Math.floor(r1*97)%ZINCS.length]);P('ms',0,H,0,0,w,4.2,l,zc,1);if(r3>.25)P('dm',0,H,0,0,w,4.2,l,col,1);P('c',w*.3,H+2.2,-l*.2,0,1.6,2.6,1.6,[1,1,1],1);if(w>12)P('c',-w*.3,H+2.2,-l*.25,0,1.6,2.6,1.6,[1,1,1],1);if(r3<.12&&w>9)P('te',0,0,l*.5+2.4,0,1,1,1,pk(AWN,r1),1);if(paris&&r1>.93)P('mc',w*.5+1.2,0,l*.5+2,0,1,1,1,[1,1,1],1)}
  else if(kind==='immeuble'){const fl=3+(r2<.45?1:0),H=fl*3.1+.6;wall(0,0,w,H,l,brick?pk(TPAL[2].w,r2*.7):wc,code);gable(0,H,0,w,2.4+l*.12,l,rc,false);P('c',w*.38,H+.8,0,0,1.2,3,1.2,[1,1,1],1);P('c',-w*.38,H+.8,0,0,1.2,3,1.2,[1,1,1],1);if(r2>.6)P('dm',0,H,0,0,w,2.4+l*.12,l,wc,1)}
  else if(kind==='commerce'){const fl=big?3:2,H=fl*3.1+.6,a=pk(AWN,r2);wall(0,0,w,H,l,wc,.98);P('aw',0,3.1,l*.02,0,w,1,l,a,1);
   if(pal.hip&&r2<pal.hip)P('h',0,H,0,0,w,1.8+w*.1,l,rc,1);else gable(0,H,0,w,2.2+l*.12,l,rc,false);P('c',w*.35,H+.6,0,0,1,2.6,1,[1,1,1],1);if(r3<.55&&w>8)P('te',0,0,l*.5+2.8,0,1,1,1,a,1)}
  else if(kind==='mville'){const fl=2+(r2<.35?1:0),H=fl*3.1+.6;wall(0,0,w,H,l,brick?pk(TPAL[2].w,r2*.7):wc,code);gable(0,H,0,w,2.2+l*.13,l,rc,false);if(r2>.55)P('dm',0,H,0,0,w,2.2+l*.13,l,wc,1);P('c',w*.4*(r1<.5?1:-1),H+.6,-l*.15,0,1,2.8,1,[1,1,1],1)}
  else if(kind==='villa'){const fl=2,H=fl*3.1+.7,bw=w*.82,bl=l*.78,col=r2<.5?C('#efe7d6'):wc;wall(0,-l*.05,bw,H,bl,col,brick?.945:1);plain(0,H-.3,-l*.05,bw+.3,.3,bl+.3,STONE);
   P('h',0,H,-l*.05,0,bw,3.2,bl,rc,1);P('dm',0,H,-l*.05,0,bw,3.2,bl,col,1);P('c',bw*.3,H+1,-l*.2,0,1.1,3.2,1.1,[1,1,1],1);
   if(r1<.5||t.style===2){const tx=(r2<.5?-1:1)*bw*.42,tz=bl*.32;P('tu',tx,0,tz,0,3.4,H+1.2,3.4,col,1)}
   plain(0,0,l*.5+S.l*.0+1.2,w+3,1.1,.7,GREEN);P('tr',-w*.35,0,-l*.6-2,r1*6,.55,.6,.55,[.9,1,.85],1);P('tp',w*.38,0,-l*.55-1.5,0,.6,.7,.6,[1,1,1],1)}
  else if(kind==='maison'){const fl=r2<.6?1:2,bw=w*(.68+r3*.12),bl=l*(.66+r1*.12),H=fl*3.1+.6,lz=l*.08;
   const perp=r1>.55,hip=pal.hip&&r2<pal.hip;wall(0,lz,bw,H,bl,wc,tim?.965:brick?.945:1);
   if(hip)P('h',0,H,lz,0,bw,1.6+bw*.12,bl,rc,1);else gable(0,H,lz,bw,2+(perp?bw:bl)*.18,bl,rc,perp);
   P('c',bw*.32*(r3<.5?1:-1),H+.3,lz-bl*.15,0,.9,2.6,.9,[1,1,1],1);
   if(r3>.55){const ww=bw*.5,wl=bl*.65,wx=(r1<.5?-1:1)*(bw*.5-ww*.5),wz=lz-bl*.5-wl*.4;wall(wx,wz,ww,3.6,wl,wc,1);gable(wx,3.6,wz,ww,1.8+ww*.16,wl,rc,true)}
   if(r2>.7){plain(bw*.2,0,lz+bl*.5+.8,bw*.34,2.6,1.6,STONE);plain(bw*.2,2.6,lz+bl*.5+.8,bw*.4,.22,2,C('#5a5f66'))}
   const hz=l*.5+2.2;if(r1<.7)plain(0,0,hz,w+3,1+r3*.3,.6,r3<.75?GREEN:STONE);
   P('tr',(r2<.5?-1:1)*w*.38,0,-l*.55-2.5,r2*6,.5+r3*.25,.55+r1*.3,.5+r3*.25,[.9+r1*.15,1,.85],1);if(r3<.4)P('tp',(r2<.5?1:-1)*w*.4,0,-l*.6-1,0,.55,.7,.55,[1,1,1],1)}
  else if(kind==='ferme'){const H=r2<.5?3.7:6.8,bw=w*.5,bl=l*.52;wall(-w*.22,l*.2,bw,H,bl,tim?pk(pal.w,r1):wc,tim?.965:1);gable(-w*.22,H,l*.2,bw,2.6,bl,rc,false);P('c',-w*.36,H+.3,l*.2,0,.9,2.4,.9,[1,1,1],1);
   const gx=w*.26,gz=-l*.05,gw=w*.42,gl=l*.85,gc=r3<.5?WOOD:STONE;plain(gx,0,gz,gw,5.8,gl,gc);gable(gx,5.8,gz,gw,3.4,gl,r3<.5?C('#6b4f3a'):rc,true);
   plain(-w*.2,0,-l*.3,w*.4,3,l*.3,gc);gable(-w*.2,3,-l*.3,w*.4,1.6,l*.3,rc,false);P('tp',w*.5,0,l*.4,0,.7,.8,.7,[1,1,1],1);P('tr',-w*.5,0,-l*.5,r1*6,.7,.7,.7,[1,1,1],1)}
  else if(kind==='atelier'){const H=6.5;wall(0,0,w,H,l,C('#b9ad99'),.8);P('sw',0,H,0,0,w,3,l,C('#8a8178'),1);P('c',w*.35,H,-l*.3,0,2.2,14,2.2,[1.2,.75,.6],1)}
  else if(kind==='moderne'){const fl=Math.max(4,Math.min(8,Math.round(4+t.pop/4000+r2*3))),H=fl*3.1;wall(0,0,w,H,l,pk(MODERN,r2),.9);P('f',0,H,0,0,w,.5,l,[.6,.6,.58],1)}
  else if(kind==='tour'){const fl=14+((r2*10)|0),H=fl*3.1,ww=Math.min(w,16),ll=Math.min(l,16);if(W.gv>=6){modernBlock({P,wall,plain},ww,ll,fl,pk(TOWER,r2),r1,r3,true);continue}wall(0,0,ww,H,ll,pk(TOWER,r2),.9);P('f',0,H,0,0,ww,.6,ll,[.55,.56,.58],1)}
  else if(kind==='barre'){const fl=8+((r2*4)|0),H=fl*3.1;if(W.gv>=6){modernBlock({P,wall,plain},w,l,fl,pk(MODERN,r2),r1,r3,false);continue}wall(0,0,w,H,l,pk(MODERN,r2),.9);P('f',0,H,0,0,w,.5,l,[.6,.6,.58],1)}}
 for(const sec of o.sec.values())for(const k of TK_KEYS)E.flush(sec.m[k]);
 /* échange : tout d'un coup, sans trou ni double affichage */for(const S of t.slots){S._ins=neuf.get(S)||null;S._hid=false;S._sv=null}if(typeof BAT!=='undefined'){for(const S of t.slots)BAT.near.delete(S);BAT.ver++}
 SC.towns[t.ti]=o;if(vieux&&vieux.sec)for(const sec of vieux.sec.values())for(const k of TK_KEYS)E.free(sec.m[k])}
function townObjs(o,cx,cz,BR,dist){const ex=E.eye[0],ez=E.eye[2],L=MOD.lo||{};
 for(const t of W.towns){const s=SC.towns[t.ti];if(!s||!s.sec)continue;if(Math.hypot(t.x-cx,t.z-cz)-t.Rs>BR)continue;
  for(const q of s.sec.values()){const M=q.m,c=q.cull;if(!M.w.ic&&!M.g.ic&&!M.tr.ic)continue;const de=Math.max(0,Math.hypot(c[0]-ex,c[2]-ez)-c[3]);
   const near=de<380,mid=de<1700,sh=dist<2400&&de<900;
   o.push({m:near?M.w:E.lod(M.w,L.wall),mode:4,shadow:sh,cull:c},{m:near?M.g:E.lod(M.g,L.roof),mode:5,shadow:sh,cull:c},{m:near?M.h:E.lod(M.h,L.hip),mode:5,shadow:sh,cull:c},{m:M.ms,mode:5,shadow:sh,cull:c},{m:M.f,shadow:sh,cull:c});
   if(mid)o.push({m:M.sw,cull:c},{m:M.tu,shadow:sh,cull:c});
   if(near)o.push({m:M.dm,cull:c},{m:M.bl,cull:c},{m:M.aw,cull:c},{m:M.c,cull:c},{m:M.te,cull:c},{m:M.mc,cull:c});
   const nt=de<140;if(mid&&dist<2600)o.push({m:nt?M.tr:E.lod(M.tr,L.treeD),mode:6,shadow:sh,cull:c},{m:nt?M.tp:E.lod(M.tp,L.treeP),mode:6,shadow:sh,cull:c})}}}
