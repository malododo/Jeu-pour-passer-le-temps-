/* Places publiques et parkings.
   - Places : là où plusieurs rues se croisent près du centre, les îlots d'angle laissent la place à un parvis pavé
     avec arbres en bordure, bancs, lampadaires, fontaine ou statue, et marché couvert de bâches colorées.
     Tout est posé dans les secteurs libres entre les rues, jamais sur la chaussée.
   - Parkings : quelques îlots des quartiers péricentraux deviennent des parkings en surface à partir de 1955. */
'use strict';
/* objet fabrique a la premiere vue */
const TARD=(f,o)=>{let m=null;return Object.defineProperty(Object.defineProperty(o,'m',{get(){return m||(m=f())},set(v){m=v},enumerable:true}),'pret',{get(){return !!m}})},TARDL=(L,cx,cz,lim)=>{/* 8 ms par image au plus : pas d'a-coup */const r=[];let att=0,fait=0;TARDL.n=(TARDL.n||0)+1;for(const q of L){if(!(q.r>1e4||Math.hypot(q.x-cx,q.z-cz)<lim))continue;if(q.pret===false){/* un seul modèle à la fois, et pas en même temps qu'une autre tâche */if(!window.POSE_VITE&&(fait||TARDL.n%3&&TACHES.L.size)){att++;continue}fait=1;q.m}r.push(q)}TARDL.att=att;return r};
const PLC={list:[],key:'',yr:0,fount:[],ft:0};
function fountainSpray(){const now=performance.now(),dt=Math.min(.25,((now-(PLC.last||now))/1000));PLC.last=now;if(!G.puffs||E.cam.dist>420)return;PLC.ft+=dt;const nE=Math.min(6,Math.floor(PLC.ft/.035));if(!nE)return;PLC.ft-=nE*.035;const cx=E.cam.tx,cz=E.cam.tz,lim=260+E.cam.dist;let n=0;
 for(const f of PLC.fount){if(Math.abs(f.x-cx)>lim||Math.abs(f.z-cz)>lim)continue;if(++n>24)break;for(let k=0;k<nE;k++){const a=Math.random()*6.283,v=.5+Math.random()*.7,l0=Math.random()*.1;G.puffs.push({x:f.x,y:f.y,z:f.z,r:.3*f.s,l:l0,m:.9,vx:Math.cos(a)*v*f.s,vy:3.3*f.s,vz:Math.sin(a)*v*f.s,gr:9,dr:.5,g:1,c:[.62,.82,1],a:.95})}}}
const PLACE_NOMS=['Place du Marché','Place de la République','Place de l’Hôtel-de-Ville','Place Gambetta','Place Jean-Jaurès','Place du Général-de-Gaulle','Place de la Liberté','Place Victor-Hugo','Place des Halles','Place Carnot'];
function placesGen(W2,r){const R=rng((W2.seed|0)^0x5a17);
 const alive=n=>n.e.filter(id=>{const e=RD.edges[id];return e&&!e.dead&&e.kind==='rue'});
 const dirOf=(n,e)=>{const P=e.a===n.id?e.pts:e.pts.slice().reverse();let d=0,q=P[0];for(let i=1;i<P.length;i++){d+=Math.hypot(P[i].x-P[i-1].x,P[i].z-P[i-1].z);q=P[i];if(d>9)break}return Math.atan2(q.z-n.z,q.x-n.x)};
 for(const t of W2.towns){t.places=[];t.parkings=[];t.lots=[];if(!t.slots||!t.slots.length)continue;
  const nMax=[6,3,2,1][t.tier],rq=[26,22,18,15][t.tier],inner=t.Rs*[.55,.55,.5,.4][t.tier];
  const cand=RD.nodes.filter(n=>n.town===t&&Math.hypot(n.x-t.x,n.z-t.z)<inner&&alive(n).length>=3).sort((a,b)=>Math.hypot(a.x-t.x,a.z-t.z)-Math.hypot(b.x-t.x,b.z-t.z));
  let ni=(t.name.length*7)%PLACE_NOMS.length;
  for(const n of cand){if(t.places.length>=nMax)break;if(t.tier===3&&!(W.gv>=6)&&R()<.4)continue;
   if(t.places.some(p=>Math.hypot(p.x-n.x,p.z-n.z)<rq*5.5))continue;
   if(W2.marks.some(m=>{if(m.town!==t.name)return false;const f=typeof markFootprint==='function'?markFootprint(m.type):null,mr=f?Math.max(Math.abs(f[0]),Math.abs(f[1]),Math.abs(f[2]),Math.abs(f[3]))*.85:14;return Math.hypot(m.x-n.x,m.z-n.z)<rq+mr+4}))continue;
   if(t.parks.some(p=>Math.hypot(p.x-n.x,p.z-n.z)<p.r+rq))continue;
   let hmin=1e9,hmax=-1e9;for(let a=0;a<8;a++){const h=W2.h0At(n.x+Math.cos(a*.785)*rq,n.z+Math.sin(a*.785)*rq);hmin=Math.min(hmin,h);hmax=Math.max(hmax,h)}if(hmin<1.2||hmax-hmin>3.5)continue;{let wet=false;for(let a=0;a<12;a++)if(W2.h0At(n.x+Math.cos(a*.524)*(rq+14),n.z+Math.sin(a*.524)*(rq+14))<1)wet=true;if(wet)continue}
   const ids=alive(n),roads=ids.map(id=>{const e=RD.edges[id];return{a:dirOf(n,e),hw:e.av?7:3.6}}).sort((p,q)=>p.a-q.a);
   const pl={x:n.x,z:n.z,r:rq,roads,market:t.places.length===0,name:PLACE_NOMS[ni++%PLACE_NOMS.length],seed:(R()*1e6)|0};t.places.push(pl);
   pl.avoid=[];t.slots.forEach((S,k)=>{if(t.blocked.has(k))return;const d=Math.hypot(S.x-n.x,S.z-n.z);if(d<rq+2)t.blocked.add(k);else if(d<rq+Math.max(S.w,S.l)*.75)pl.avoid.push(k)})}
  // rue piétonne (à partir de 1975) : deux ou trois rues ordinaires qui partent de la place du marché
  if(t.tier<=1&&t.places.length){const pl=t.places[0],n0=RD.nodes.find(n=>n.town===t&&Math.abs(n.x-pl.x)<.01&&Math.abs(n.z-pl.z)<.01);
   if(n0){let n=n0,prev=-1,len=0,dir=null;const want=t.tier===0?320:200;for(let k=0;k<12&&len<want;k++){
     const opts=alive(n).filter(id=>{const e=RD.edges[id];return id!==prev&&!e.av&&!e.main&&!e.ped&&e.len<220}).map(id=>{const e=RD.edges[id],a=dirOf(n,e);return{id,e,a,c:dir===null?R():Math.abs(Math.atan2(Math.sin(a-dir),Math.cos(a-dir)))}}).sort((p,q)=>p.c-q.c);
     if(!opts.length||(dir!==null&&opts[0].c>.6))break;const o=opts[0];o.e.ped=true;len+=o.e.len;t.pedE=(t.pedE||[]).concat(o.id);prev=o.id;const P=o.e.a===n.id?o.e.pts:o.e.pts.slice().reverse();n=RD.nodes[o.e.a===n.id?o.e.b:o.e.a];dir=Math.atan2(P[P.length-1].z-P[P.length-2].z,P[P.length-1].x-P[P.length-2].x)}}}
  // parkings : îlots péricentraux assez larges, à l'écart des places et des monuments
  if(t.tier<=2){const want=[8,4,2][t.tier];const cs=t.slots.map((S,k)=>[S,k]).filter(([S,k])=>!t.blocked.has(k)&&S.zone===(W2.gv>=7?'sub':'inner')&&S.w>=8.5&&S.l>=10);
   for(let i=0;i<cs.length*3&&t.parkings.length<want;i++){const[S,k]=cs[(R()*cs.length)|0];if(t.blocked.has(k))continue;
    if(t.parkings.some(p=>Math.hypot(p.x-S.x,p.z-S.z)<160)||t.places.some(p=>Math.hypot(p.x-S.x,p.z-S.z)<80))continue;
    // un parking prend aussi l'îlot voisin s'il est dans l'alignement : on obtient de vraies rangées
    const pk={x:S.x,z:S.z,w:S.w,l:S.l,ry:S.ry,k,e:S.e};const nb=t.slots.findIndex((Q,j)=>j!==k&&!t.blocked.has(j)&&Q.e===S.e&&Math.abs(Q.ry-S.ry)<.05&&Math.hypot(Q.x-S.x,Q.z-S.z)<(Q.w+S.w)/2+1.5);
    if(nb>=0){const Q=t.slots[nb];pk.x=(S.x+Q.x)/2;pk.z=(S.z+Q.z)/2;pk.w=S.w+Q.w;pk.l=Math.min(S.l,Q.l);t.blocked.add(nb)}
    t.blocked.add(k);t.parkings.push(pk)}}
  // équipements de quartier dans les zones résidentielles : aires de jeux, terrains de basket, courts de tennis
  t.lots=[];if(t.tier<=2){const plan=[['jeux',1955,[3,2,1][t.tier],false],['basket',1965,[2,1,1][t.tier],true],['tennis',1960,[2,1,0][t.tier],true]];
   const cs=t.slots.map((S,k)=>[S,k]).filter(([S,k])=>!t.blocked.has(k)&&(S.zone==='sub'||(S.zone==='inner'&&!(W2.gv>=7)))&&S.w>=7.5&&S.l>=9);
   for(const[type,y0,want,pair]of plan){let got=0;for(let i=0;i<cs.length*2&&got<want;i++){const[S,k]=cs[(R()*cs.length)|0];if(t.blocked.has(k))continue;
     if(t.lots.some(p=>Math.hypot(p.x-S.x,p.z-S.z)<140)||t.parkings.some(p=>Math.hypot(p.x-S.x,p.z-S.z)<60)||t.places.some(p=>Math.hypot(p.x-S.x,p.z-S.z)<60))continue;
     const L={type,x:S.x,z:S.z,w:S.w,l:S.l,ry:S.ry,k,e:S.e,y0};
     if(pair){const nb=t.slots.findIndex((Q,j)=>j!==k&&!t.blocked.has(j)&&Q.e===S.e&&Math.abs(Q.ry-S.ry)<.05&&Math.hypot(Q.x-S.x,Q.z-S.z)<(Q.w+S.w)/2+3);if(nb<0)continue;const Q=t.slots[nb];L.x=(S.x+Q.x)/2;L.z=(S.z+Q.z)/2;L.w=S.w+Q.w+1;L.l=Math.min(S.l,Q.l)+1;t.blocked.add(nb)}
     if(type==='tennis'&&(L.w<17||L.l<10))continue;
     t.blocked.add(k);t.lots.push(L);got++}}}}
 PLC.key=''}
function placeGeo(t,pl){const g=new Geo(),gs=new Geo(),rr=rng(pl.seed),H=(x,z)=>W.hAt(x,z),cx=pl.x,cz=pl.z,R=pl.r;
 const PV=C('#e6d2a8',.5),PV3=C('#d3b98b',.5),PV2=C('#a8916b',.5),ST=C('#cfc6b4'),WA=C('#5fa7c9'),WD2=C('#8a6a44'),DK=C('#3d4248'),LP=C('#fff2b3'),TR=C('#7a5535'),TC=[C('#5e8c3e'),C('#6a9a46'),C('#4f7f39')];
 const AW=[C('#d9412b'),C('#2f6fb5'),C('#f2c14e'),C('#2e8b57'),C('#f2f2ee'),C('#c2185b')];
 // sol pavé suivant le relief (posé sous les rues, qui passent par-dessus)
 const NR=5,NS=48,pt=(i,j)=>{const rad=i>=NR?R:i===NR-1?R-2.2:(R-2.2)*i/(NR-1),a=j/NS*6.2832,x=cx+Math.cos(a)*rad,z=cz+Math.sin(a)*rad;return[x,H(x,z)+.03,z]};
 for(let i=0;i<NR;i++)for(let j=0;j<NS;j++){const a=pt(i,j),b=pt(i+1,j),c=pt(i+1,j+1),d=pt(i,j+1),col=i===NR-1?PV2:((i+j)%2?PV:PV3);gs.tri(null,a,c,b,col);if(i>0)gs.tri(null,a,d,c,col)}
 // libre ? (loin de toutes les chaussées)
 const AV=(pl.avoid||[]).filter(k=>!t.blocked.has(k)).map(k=>t.slots[k]);const free=(x,z,m)=>{for(const S of AV){const dx=x-S.x,dz=z-S.z,c=Math.cos(S.ry),s=Math.sin(S.ry),lx=dx*c-dz*s,lz=dx*s+dz*c;if(Math.abs(lx)<S.w/2+m&&Math.abs(lz)<S.l/2+m)return false}for(const q of pl.roads){const ux=Math.cos(q.a),uz=Math.sin(q.a),dx=x-cx,dz=z-cz,s=dx*ux+dz*uz;if(s<-2)continue;if(Math.abs(-dx*uz+dz*ux)<q.hw+2.6+m)return false}return Math.hypot(x-cx,z-cz)<R-.8-m*.5};
 const tree=(x,z,s,c)=>{const y=H(x,z);g.cyl(null,x,y,z,.26*s,.2*s,2.4*s,5,TR);g.ball(null,x,y+3.5*s,z,2*s,c,6);g.cyl(null,x,y,z,.8,.8,.1,8,PV2)};
 const bench=(x,z,a)=>{const m=M4.trs(x,H(x,z),z,a,1,1,1);g.box(m,0,.45,0,2,.12,.5,WD2);g.box(m,0,.85,-.25,2,.35,.08,WD2);g.box(m,-.85,0,0,.1,.45,.45,DK);g.box(m,.85,0,0,.1,.45,.45,DK)};
 const lamp=(x,z)=>{const y=H(x,z);g.cyl(null,x,y,z,.09,.07,4.2,6,DK);g.ball(null,x,y+4.3,z,.3,LP,6)};
 const stall=(x,z,a,c)=>{const m=M4.trs(x,H(x,z),z,a,1,1,1);g.box(m,0,0,0,2.8,.9,1.6,C('#b97a45'));for(const[ox,oz]of[[-1.3,-.7],[1.3,-.7],[-1.3,.7],[1.3,.7]])g.box(m,ox,0,oz,.08,2.3,.08,DK);
  g.box(m,0,2.3,0,3.1,.12,2,c);g.box(m,0,2.42,0,3.1,.12,1,c);for(let k=0;k<4;k++)g.box(m,-1+k*.66,.9,-.2,.45,.22,.45,[C('#e0553a'),C('#f2b632'),C('#6aa84f'),C('#f08a3a')][k])};
 // secteurs entre rues
 const rs=pl.roads,secs=[];for(let i=0;i<rs.length;i++){const a0=rs[i].a,a1=i+1<rs.length?rs[i+1].a:rs[0].a+6.2832;secs.push({a0,a1,span:a1-a0})}
 secs.sort((p,q)=>q.span-p.span);
 secs.forEach((s,si)=>{const mid=(s.a0+s.a1)/2;
  // arbres en couronne
  const nT=Math.floor(s.span*(R-3)/5.6);for(let k=1;k<nT;k++){const a=s.a0+s.span*k/nT,x=cx+Math.cos(a)*(R-3),z=cz+Math.sin(a)*(R-3);if(free(x,z,1.6))tree(x,z,.9+rr()*.25,TC[k%3])}
  if(s.span<.9)return;
  const d=Math.min(R*.55,R-7),ox=cx+Math.cos(mid)*d,oz=cz+Math.sin(mid)*d;
  if(si===0&&pl.market){// marché : deux rangées d'étals face à face
   for(let row=-1;row<=1;row+=2)for(let k=-2;k<=2;k++){const ux=Math.cos(mid),uz=Math.sin(mid),px=-uz,pz=ux,x=ox+px*k*3.4+ux*row*2.3,z=oz+pz*k*3.4+uz*row*2.3;if(free(x,z,1.5))stall(x,z,-Math.atan2(pz,px),AW[(((k+row+pl.seed)%6)+6)%6])}}
  else if(si<=1){// fontaine ou statue
   const y=H(ox,oz);if(free(ox,oz,3)){if((pl.seed+si)%2===0){PLC.fount.push({x:ox,y:y+3.4,z:oz,s:1});g.cyl(null,ox,y,oz,2.8,3,.7,20,ST);g.cyl(null,ox,y+.4,oz,2.4,2.4,.35,20,WA);g.cyl(null,ox,y+.6,oz,.5,.7,1.3,10,ST);g.cyl(null,ox,y+1.9,oz,1.1,1.1,.2,12,ST);g.cyl(null,ox,y+2.1,oz,.18,.06,1.4,6,C('#86c4de'))}
    else{g.box(null,ox,y,oz,2.2,1.8,2.2,ST);g.box(null,ox,y+1.8,oz,1.6,.3,1.6,PV2);g.cyl(null,ox,y+2.1,oz,.35,.3,1.6,8,C('#6d7a70'));g.ball(null,ox,y+4,oz,.45,C('#6d7a70'),8)}}}
  if(si===(pl.market?1:2)||(si>=2&&s.span>1.2)){// terrasse de café : tables rondes et parasols contre les façades
   for(let k=0;k<6;k++){const a=s.a0+s.span*(.22+.56*(k%3)/2),dd=R-5.5-((k/3)|0)*3,x=cx+Math.cos(a)*dd,z=cz+Math.sin(a)*dd;if(!free(x,z,1.3))continue;const y=H(x,z),pc=[C('#d9412b'),C('#f2f2ee'),C('#2e6b4f'),C('#f2c14e')][(pl.seed+si)%4];
    g.cyl(null,x,y,z,.45,.45,.75,10,C('#f2f2ee'));g.cyl(null,x,y,z,.05,.05,2.3,5,DK);g.cyl(null,x,y+2.1,z,1.25,0,.45,10,pc);for(const o of[-1,1])g.box(null,x+o*.75,y,z,.35,.5,.35,C('#8a5a3a'))}}
  // bancs et lampadaires le long de l'arc intérieur
  for(const f of[-.28,.28]){const a=mid+f*s.span,x=cx+Math.cos(a)*(R-7),z=cz+Math.sin(a)*(R-7);if(free(x,z,1.2))bench(x,z,-a-Math.PI/2)}
  {const a=mid,x=cx+Math.cos(a)*(R-1.6),z=cz+Math.sin(a)*(R-1.6);if(free(x,z,.5))lamp(x,z)}});
 return[g,gs]}
function pedGeo(t){const g=new Geo(),H=(x,z)=>W.hAt(x,z),rr=rng((t.seed|0)^777),DK=C('#3d4248'),LP=C('#fff2b3'),PL=C('#b97a45'),FL=[C('#e8505b'),C('#f2c14e'),C('#f28cb1'),C('#ffffff'),C('#9b6fd6')],TC=C('#5e8c3e');
 for(const id of t.pedE||[]){const e=RD.edges[id];if(!e)continue;const P=e.pts;let acc=6;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],l=Math.hypot(b.x-a.x,b.z-a.z)||1,ux=(b.x-a.x)/l,uz=(b.z-a.z)/l,nx=-uz,nz=ux;
  for(let s=0;s<l;s+=1){acc+=1;if(acc<11)continue;if(e.len&&((e.cum&&e.cum[i-1]+s<8)||(e.cum&&e.len-(e.cum[i-1]+s)<8)))continue;acc=0;const x=a.x+ux*s,z=a.z+uz*s,y=H(x,z);const k=(rr()*3)|0;
   if(k===0){// jardinière fleurie au milieu
    g.box(M4.trs(x,y,z,-Math.atan2(uz,ux),1,1,1),0,0,0,2.4,.6,1,PL);for(let f=0;f<7;f++)g.ball(null,x+ux*(f-3)*.32+nx*(rr()-.5)*.6,y+.75,z+uz*(f-3)*.32+nz*(rr()-.5)*.6,.22,FL[(f+i)%FL.length],4)}
   else if(k===1){// arbre en bac
    g.box(null,x,y,z,1.2,.7,1.2,PL);g.cyl(null,x,y+.7,z,.12,.1,1.6,5,C('#7a5535'));g.ball(null,x,y+3,z,1.35,TC,6)}
   else{// terrasse : deux tables et un parasol de chaque côté
    for(const sd of[-1,1]){const tx=x+nx*sd*2.3,tz=z+nz*sd*2.3,ty=H(tx,tz);g.cyl(null,tx,ty,tz,.4,.4,.75,8,C('#f2f2ee'));g.cyl(null,tx,ty,tz,.04,.04,2.2,4,DK);g.cyl(null,tx,ty+2,tz,1.1,0,.4,10,[C('#d9412b'),C('#2e6b4f'),C('#f2f2ee')][(i+sd+3)%3])}}
   const lx=x+nx*3.1,lz=z+nz*3.1;if(k!==2){g.cyl(null,lx,H(lx,lz),lz,.08,.06,3.8,5,DK);g.ball(null,lx,H(lx,lz)+3.9,lz,.28,LP,6)}}}
  // bornes aux deux entrées de la rue piétonne
  for(const end of[0,1]){const q0=end?P[P.length-1]:P[0],q1=end?P[P.length-2]:P[1],l=Math.hypot(q1.x-q0.x,q1.z-q0.z)||1,ux=(q1.x-q0.x)/l,uz=(q1.z-q0.z)/l,nx=-uz,nz=ux,d0=Math.min(l*.5,(RD.trim&&RD.trim.get(e.id*2+end))||8)+1.5;
   for(let k=-2;k<=2;k++){const x=q0.x+ux*d0+nx*k*1.5,z=q0.z+uz*d0+nz*k*1.5,y=H(x,z);g.cyl(null,x,y,z,.16,.14,.9,8,DK);g.cyl(null,x,y+.75,z,.17,.17,.12,8,C('#e0c040'))}}}
 return g}
function lotGeo(L){const g=new Geo(),H=(x,z)=>W.hAt(x,z),c=Math.cos(L.ry),s=Math.sin(L.ry),at=(lx,lz,dy)=>{const x=L.x+lx*c+lz*s,z=L.z-lx*s+lz*c;return[x,H(x,z)+dy,z]};
 const quadL=(x0,z0,x1,z1,dy,col)=>{const nx=Math.max(1,Math.ceil((x1-x0)/6)),nz=Math.max(1,Math.ceil((z1-z0)/6));for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const a0=x0+(x1-x0)*i/nx,a1=x0+(x1-x0)*(i+1)/nx,b0=z0+(z1-z0)*j/nz,b1=z0+(z1-z0)*(j+1)/nz;const a=at(a0,b0,dy),b=at(a1,b0,dy),cc=at(a1,b1,dy),d=at(a0,b1,dy);g.tri(null,a,cc,b,col);g.tri(null,a,d,cc,col)}};
 const box=(lx,lz,dy,w,h,d,col,rot)=>{const p=at(lx,lz,dy);g.box(M4.trs(p[0],p[1],p[2],L.ry+(rot||0),1,1,1),0,0,0,w,h,d,col)};
 const cyl=(lx,lz,dy,r0,r1,h,col)=>{const p=at(lx,lz,dy);g.cyl(null,p[0],p[1],p[2],r0,r1,h,8,col)};
 const W2=L.w-1,L2=L.l-1.2,WH=C('#f6f6f0'),DK=C('#3d4248'),HE=C('#4f8a3a');
 // haie basse sur trois côtés (le côté rue reste ouvert)
 const hedge=()=>{for(const sd of[-1,1])box(sd*W2/2,0,0,.7,.9,L2,HE);box(0,L2/2,0,W2,.9,.7,HE)};
 if(L.type==='jeux'){quadL(-W2/2,-L2/2,W2/2,L2/2,.03,C('#8fbf5a'));quadL(-W2/2+1,-L2/2+1,-.5,L2/2-1,.05,C('#e8d39a'));hedge();
  // bac à sable, toboggan, balançoire, tourniquet, bancs
  box(-W2/4-.2,-L2/4,0,2.6,.3,2.6,C('#c98a4a'));box(-W2/4-.2,-L2/4,.25,2.2,.08,2.2,C('#f2dfae'));
  box(W2/4,-L2/5,0,1.2,2,1.2,C('#d9412b'));const p0=at(W2/4,-L2/5+.6,2),p1=at(W2/4,-L2/5+3.4,.2);{const m=M4.basis((p0[0]+p1[0])/2,(p0[1]+p1[1])/2,(p0[2]+p1[2])/2,p1[0]-p0[0],p1[1]-p0[1],p1[2]-p0[2],1,new Float32Array(16));g.box(m,0,0,0,Math.hypot(p1[0]-p0[0],p1[1]-p0[1],p1[2]-p0[2]),.1,.8,C('#f2c14e'))}
  for(const sd of[-1,1])box(-W2/4+sd*1.6,L2/4,0,.12,2.4,.12,C('#2f6fb5'));box(-W2/4,L2/4,2.35,3.4,.14,.14,C('#2f6fb5'));for(const sd of[-.6,.6])box(-W2/4+sd,L2/4,.6,.6,.08,.3,C('#d9412b'));
  cyl(W2/4,L2/4,0,1.1,1.1,.25,C('#4caf63'));cyl(W2/4,L2/4,.25,.12,.12,.8,DK);
  for(const sd of[-1,1]){box(sd*(W2/2-1.4),-L2/2+1.2,.45,1.8,.12,.5,C('#8a6a44'));box(sd*(W2/2-1.4),-L2/2+.98,.85,1.8,.35,.08,C('#8a6a44'))}}
 else if(L.type==='basket'){quadL(-W2/2,-L2/2,W2/2,L2/2,.03,C('#7d8a8f'));const cw=Math.min(W2-2,15),cl=Math.min(L2-2,14);quadL(-cw/2,-cl/2,cw/2,cl/2,.05,C('#d27d3f'));
  for(const[x0,z0,x1,z1]of[[-cw/2,-cl/2,cw/2,-cl/2],[-cw/2,cl/2,cw/2,cl/2],[-cw/2,-cl/2,-cw/2,cl/2],[cw/2,-cl/2,cw/2,cl/2]])box((x0+x1)/2,(z0+z1)/2,.06,Math.max(.22,Math.abs(x1-x0)),.03,Math.max(.22,Math.abs(z1-z0)),WH);
  quadL(-2.4,cl/2-5.6,2.4,cl/2,.065,C('#c46a30'));box(0,cl/2-5.6,.07,4.8,.02,.12,WH);
  box(0,cl/2+.4,0,.18,3.4,.18,DK);box(0,cl/2-.2,3.05,1.8,1.05,.08,WH);cyl(0,cl/2-.75,3.05,.25,.25,.05,C('#e0553a'));
  // grillage
  for(const sd of[-1,1])box(sd*W2/2,0,0,.06,2.2,L2,C('#5a6a60'));box(0,L2/2,0,W2,2.2,.06,C('#5a6a60'))}
 else if(L.type==='tennis'){quadL(-W2/2,-L2/2,W2/2,L2/2,.03,C('#a8513a'));const cw=Math.min(W2-3,23.8),cl=Math.min(L2-2,10.97);quadL(-cw/2,-cl/2,cw/2,cl/2,.05,C('#c3623f'));
  for(const z of[-cl/2,cl/2,-cl/2+1.37,cl/2-1.37])box(0,z,.06,cw,.02,.1,WH);for(const x of[-cw/2,cw/2])box(x,0,.06,.1,.02,cl,WH);for(const x of[-cw/2+5.5,cw/2-5.5])box(x,0,.06,.1,.02,cl-2.74,WH);box(0,0,.06,11,.02,.1,WH);
  box(0,0,0,.08,.95,cl+1,C('#f2f2f2'));for(const sd of[-1,1])box(0,sd*(cl/2+.5),0,.12,1.07,.12,DK);
  for(const sd of[-1,1])box(sd*W2/2,0,0,.06,3,L2,C('#2e5a3a'));for(const sd of[-1,1])box(0,sd*L2/2,0,W2,3,.06,C('#2e5a3a'))}
 return g}
function parkingGeo(t,P,yr){const g=new Geo(),H=(x,z)=>W.hAt(x,z),c=Math.cos(P.ry),s=Math.sin(P.ry),AS=C('#5d6268'),LN=C('#eef0f0'),CU=C('#c9c0b0');
 const W2=P.w-1,L2=P.l-1.4,at=(lx,lz,dy)=>{const x=P.x+lx*c+lz*s,z=P.z-lx*s+lz*c;return[x,H(x,z)+dy,z]};
 const NX=Math.max(2,Math.ceil(W2/6)),NZ=Math.max(2,Math.ceil(L2/6));for(let i=0;i<NX;i++)for(let j=0;j<NZ;j++){const x0=-W2/2+W2*i/NX,x1=-W2/2+W2*(i+1)/NX,z0=-L2/2+L2*j/NZ,z1=-L2/2+L2*(j+1)/NZ;const a=at(x0,z0,.02),b=at(x1,z0,.02),cc=at(x1,z1,.02),d=at(x0,z1,.02);g.tri(null,a,cc,b,AS);g.tri(null,a,d,cc,AS)}
 // bordure basse
 for(const[x0,z0,x1,z1]of[[-W2/2,-L2/2,W2/2,-L2/2],[W2/2,-L2/2,W2/2,L2/2],[W2/2,L2/2,-W2/2,L2/2],[-W2/2,L2/2,-W2/2,-L2/2]]){const mx=(x0+x1)/2,mz=(z0+z1)/2,p=at(mx,mz,0),len=Math.hypot(x1-x0,z1-z0);g.box(M4.trs(p[0],p[1],p[2],P.ry+(Math.abs(z1-z0)>.1?Math.PI/2:0),1,1,1),0,0,0,len+.3,.18,.3,CU)}
 // places de stationnement : deux rangées, allée au milieu
 const bw=2.5,nB=Math.floor((W2-.6)/bw),rows=L2>=13?[-L2/2+2.6,L2/2-2.6]:[-L2/2+2.6],rr=rng(((P.x*13)|0)^((P.z*7)|0));
 for(const rz of rows){for(let k=0;k<=nB;k++){const lx=-W2/2+.3+k*bw,p=at(lx,rz,.03);g.box(M4.trs(p[0],p[1],p[2],P.ry,1,1,1),0,0,0,.12,.02,4.6,LN)}
  for(let k=0;k<nB;k++){if(rr()<.35)continue;const lx=-W2/2+.3+bw*(k+.5),p=at(lx,rz,.05),m=M4.trs(p[0],p[1],p[2],P.ry+Math.PI/2,1,1,1),col=C(TRF_COLS[(rr()*TRF_COLS.length)|0]);
   g.box(m,0,.3,0,4.1,.7,1.75,col);g.box(m,.25,1,0,2.2,.55,1.55,col);g.box(m,.25,1.02,0,2.26,.42,1.6,C('#9fc3d8'));for(const wx of[-1.3,1.3])for(const wz of[-.8,.8])g.box(m,wx,0,wz,.62,.6,.22,C('#25282c'))}}
 return g}
const TRF_COLS=['#d9412b','#2f6fb5','#f2f2ee','#3a3d40','#c9a227','#6b8e9b','#8a2b2b','#2e6b4f','#b8bcc0'];
function pathGeo(list,yr){const g=new Geo(),H=(x,z)=>W.hAt(x,z),PA=C('#d9c9a3',.5),BO=C('#b8a682',.5);
 for(const P of list){if(yr<P.y0)continue;const pts=P.pts,w=P.w/2;for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1,nx=-dz/l*w,nz=dx/l*w,ex=dx/l*.1,ez=dz/l*.1;
  g.quad(null,[a.x+nx-ex,H(a.x+nx,a.z+nz)+.035,a.z+nz-ez],[a.x-nx-ex,H(a.x-nx,a.z-nz)+.035,a.z-nz-ez],[b.x-nx+ex,H(b.x-nx,b.z-nz)+.035,b.z-nz+ez],[b.x+nx+ex,H(b.x+nx,b.z+nz)+.035,b.z+nz+ez],PA);
  for(const sd of[1,-1]){const ox=nx*sd*1.08,oz=nz*sd*1.08;g.quad(null,[a.x+ox,H(a.x+ox,a.z+oz)+.04,a.z+oz],[a.x+ox*.92,H(a.x,a.z)+.04,a.z+oz*.92],[b.x+ox*.92,H(b.x,b.z)+.04,b.z+oz*.92],[b.x+ox,H(b.x+ox,b.z+oz)+.04,b.z+oz],BO)}}}
 return g}
/* les îlots laissés vides en ville (bâtiment retiré pour un monument, une allée…) deviennent de petits squares pavés : plus de trous de pelouse */
function fillGeo(list){const g=new Geo(),gs=new Geo(),H=(x,z)=>W.hAt(x,z),PV=C('#ddd0b4',.5),PV2=C('#c9b994',.5),TR=C('#7a5535'),TC=[C('#5e8c3e'),C('#6a9a46')],WD2=C('#8a6a44'),DK=C('#3d4248');
 for(const S of list){const c=Math.cos(S.ry),s=Math.sin(S.ry),at=(lx,lz,dy)=>{const x=S.x+lx*c+lz*s,z=S.z-lx*s+lz*c;return[x,H(x,z)+dy,z]},w=S.w/2-.3,l=S.l/2-.3;
  const n=Math.max(1,Math.ceil(Math.max(S.w,S.l)/5));for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x0=-w+2*w*i/n,x1=-w+2*w*(i+1)/n,z0=-l+2*l*j/n,z1=-l+2*l*(j+1)/n,col=(i+j)%2?PV:PV2;const a=at(x0,z0,.025),b=at(x1,z0,.025),d=at(x1,z1,.025),e=at(x0,z1,.025);gs.tri(null,a,d,b,col);gs.tri(null,a,e,d,col)}
  const t=at(0,0,0),k=((S.x*7+S.z*3)|0)%2;g.cyl(null,t[0],t[1],t[2],.26,.2,2.3,5,TR);g.ball(null,t[0],t[1]+3.3,t[2],1.9,TC[k],6);g.cyl(null,t[0],t[1],t[2],1,1,.12,10,PV2);
  const b0=at(w*.55,0,0);g.box(M4.trs(b0[0],b0[1],b0[2],S.ry+Math.PI/2,1,1,1),0,.45,0,1.8,.12,.5,WD2);g.box(M4.trs(b0[0],b0[1],b0[2],S.ry+Math.PI/2,1,1,1),0,0,0,.1,.45,.45,DK)}
 return[g,gs]}
function placesBuild(){const yr=year(),key=W.seed+':'+(W.paths||[]).filter(P=>yr>=P.y0).length+':'+W.towns.map(t=>(t.places||[]).length+'/'+(t.parkings||[]).length).join(',')+':'+W.towns.map(t=>t.tier<=1?Math.floor(townCount(t)/60):0).join('.')+':'+(yr>=1955)+(yr>=1960)+(yr>=1965)+(yr>=1975)+':'+W.towns.map(t=>(t.lots||[]).filter(L=>L.k<=townCount(t)*.9&&RD.edges[L.e]&&RD.edges[L.e].on).length).join('')+':'+W.towns.map(t=>(t.parkings||[]).filter(P=>P.k<=townCount(t)*.85&&RD.edges[P.e]&&RD.edges[P.e].on).length).join('');if(key===PLC.key)return;PLC.key=key;
 for(const q of PLC.list)if(q.pret!==false)E.free(q.m);PLC.list=[];PLC.fount=[];
 {const FL=[];for(const t of W.towns){if(t.tier>1)continue;const n=townCount(t),occ=[...(t.places||[]).map(p=>({x:p.x,z:p.z,r:p.r+6})),...(t.parkings||[]).map(p=>({x:p.x,z:p.z,r:Math.max(p.w,p.l)*.7})),...(t.lots||[]).map(p=>({x:p.x,z:p.z,r:Math.max(p.w,p.l)*.7})),...t.parks.map(p=>({x:p.x,z:p.z,r:p.r+6}))];
   const mk=W.marks.filter(m=>m.town===t.name);for(let k=0;k<n;k++){if(!t.blocked.has(k))continue;const S=t.slots[k];if(S.zone!=='core'&&S.zone!=='inner')continue;if(!(RD.edges[S.e]&&RD.edges[S.e].on))continue;
    if(occ.some(o=>Math.hypot(o.x-S.x,o.z-S.z)<o.r))continue;if(mk.some(m=>{const f=typeof markFootprint==='function'?markFootprint(m.type):null,R=f?Math.hypot(f[1]-f[0],f[3]-f[2])/2+Math.max(S.w,S.l)*.5:30;return Math.hypot(m.x-S.x,m.z-S.z)<R}))continue;
    if((W.paths||[]).some(P=>P.pts.some(q=>Math.hypot(q.x-S.x,q.z-S.z)<Math.max(S.w,S.l)*.6)))continue;if(RD.near&&RD.near(S.x,S.z,4))continue;FL.push(S)}}
  if(FL.length){const[g,gs]=fillGeo(FL);if(typeof URB!=='undefined')URB.fill=FL;PLC.list.push({m:E.mesh(gs),x:WD.MW/2,z:WD.MD/2,r:1e5+1,y:0,mode:9},{m:E.mesh(g),x:WD.MW/2,z:WD.MD/2,r:1e5+1,y:0,mode:0})}}
 if(W.paths&&W.paths.length){const g=pathGeo(W.paths,yr);if(g.i.length)PLC.list.push({m:E.mesh(g),x:WD.MW/2,z:WD.MD/2,r:1e5,y:0,mode:9})}
 for(const t of W.towns)for(const pk of t.parks||[]){if(pk.poly||W.h0At(pk.x,pk.z)<.8)continue;if(W.marks.some(m=>m.type==='tour_fer'&&Math.hypot(m.x-pk.x,m.z-pk.z)<pk.r*.6))continue;PLC.fount.push({x:pk.x,y:W.hAt(pk.x,pk.z)+4.4,z:pk.z,s:1.2})}
 for(const m of W.marks)if(m.type==='fontaine')PLC.fount.push({x:m.x,y:W.hAt(m.x,m.z)+3.7,z:m.z,s:1});
 for(const t of W.towns){for(const pl of t.places||[]){const y=W.hAt(pl.x,pl.z);let P2=null;const deux=k=>{if(!P2){const[g,gs]=placeGeo(t,pl);P2=[E.mesh(g),E.mesh(gs)]}return P2[k]};PLC.list.push(TARD(()=>deux(1),{x:pl.x,z:pl.z,r:pl.r,y,mode:9}),TARD(()=>deux(0),{x:pl.x,z:pl.z,r:pl.r,y,mode:0}));
   const Q=[];for(let a=0;a<12;a++)for(const f of[.3,.7,1])Q.push({x:pl.x+Math.cos(a/12*6.283)*pl.r*f,z:pl.z+Math.sin(a/12*6.283)*pl.r*f});if(clearTreesNear(Q,pl.r*.25))TK.treesDirty=true}
  if(yr>=1975&&t.pedE&&t.pedE.length){const e=RD.edges[t.pedE[0]],q=e.pts[e.pts.length>>1];PLC.list.push({m:E.mesh(pedGeo(t)),x:q.x,z:q.z,r:180,y:W.hAt(q.x,q.z),mode:0})}
  for(const L of t.lots||[]){if(yr<L.y0||L.k>townCount(t)*.9||!(RD.edges[L.e]&&RD.edges[L.e].on))continue;PLC.list.push(TARD(()=>E.mesh(lotGeo(L)),{x:L.x,z:L.z,r:Math.max(L.w,L.l),y:W.hAt(L.x,L.z),mode:0}));if(clearTreesNear([{x:L.x,z:L.z}],Math.max(L.w,L.l)*.6))TK.treesDirty=true}
  const tc=townCount(t);if(yr>=1955)for(const P of t.parkings||[]){if(P.k>tc*.85||!(RD.edges[P.e]&&RD.edges[P.e].on))continue;PLC.list.push(TARD(()=>E.mesh(parkingGeo(t,P,yr)),{x:P.x,z:P.z,r:Math.max(P.w,P.l),y:W.hAt(P.x,P.z),mode:0}));const Q=[{x:P.x,z:P.z}];if(clearTreesNear(Q,Math.max(P.w,P.l)*.6))TK.treesDirty=true}}}
{const _pm=W.placeMarks;W.placeMarks=function(r){_pm.call(this,r);try{placesGen(this,r)}catch(e){console.error(e)}}}
{const _so=sceneObjs;sceneObjs=function(){const o=_so();if(W.towns&&W.towns.length&&typeof roundBox==='function'){try{placesBuild();fountainSpray()}catch(e){console.error("places "+e.stack.replace(/\n/g," <- "))}
 const cx=E.cam.tx,cz=E.cam.tz,lim=Math.min(4500,1400+E.cam.dist*1.4);for(const q of TARDL(PLC.list,cx,cz,lim))o.push(q.mode===9?{m:q.m,mode:9}:{m:q.m,shadow:E.cam.dist<1200,cull:[q.x,q.y,q.z,q.r+10]})}return o}}
