/* BÂTIMENTS DE LA REFONTE (phase 7) — nouvelles parties (W.gv >= 7).
   - Chaque emplacement reçoit une typologie réelle selon sa région, son quartier, l'époque et la ville.
   - Près de la caméra, le bâtiment est le modèle complet du kit (maillage partagé, construit à la demande).
   - Plus loin, la version légère (pièces génériques) prend le relais ; un bâtiment affiché en modèle complet
     est masqué dans la version légère, sans double affichage. */
'use strict';
const BAT={cache:new Map(),used:new Map(),near:new Set(),lastX:1e9,lastZ:1e9,lastD:0,ver:0,seen:-1,stats:{}};
(function(){
const T=()=>TYPO.T;
const W8=(...a)=>a;/* liste [id, poids, ...] */
function pickW(list,r,year){let tot=0;const ok=[];for(let i=0;i<list.length;i+=2){const t=T()[list[i]];if(!t||year<t[3][0]||year>t[3][1])continue;ok.push(list[i],list[i+1]);tot+=list[i+1]}if(!tot)return null;let x=r*tot;for(let i=0;i<ok.length;i+=2){x-=ok[i+1];if(x<=0)return ok[i]}return ok[ok.length-2]}
const BIG=n=>['Paris','Lyon','Marseille','Toulon','Nice','Rouen','Le Havre','Reims'].includes(n);
/* choix de la typologie d'un emplacement */
BAT.pick=function(t,S,k,year){const r=hh(t.seed*7+k*131),z=S.zone||'sub',g=t.reg7||'idf',n=t.name,coast=t.coast,paris=t.tier===0;let L;
 if(z==='zi')L=W8('atelier',45,'entrepot',35,'garage',10,'supermarche',10);
 else if(z==='ens')L=W8('gdens',75,'tour',paris?25:5);
 else if(z==='farm')L={idf:W8('fermeidf',70,'longere',30),cha:W8('fermeidf',60,'vigneron',25,'longere',15),nor:W8('closmasure',45,'chaumiere',25,'longere',30),rho:W8('vigneron',50,'fermeidf',50),cen:W8('fermecen',60,'longere',40),
  pro:W8('mas',55,'bastide',25,'bergerie',20),azu:W8('mas',50,'cabanon',30,'bastide',20),mon:W8('villamc',100),alp:W8('bergerie',35,'fermecen',30,'chalet',35)}[g];
 else if(z==='core'){L=paris?W8('hauss',70,'artnouv',8,'rapport',8,'hotelp',4,'moderne',6,'grandmag',S.w>20?4:0):
  {idf:BIG(n)||t.tier<=1?W8('hauss',25,'rapport',40,'bourgidf',20,'moderne',8,'grandmag',S.w>20?3:0,'ecole',2):W8('bourgidf',60,'rapport',30,'ecole',4,'faub',6),
   nor:n==='Le Havre'?W8('perret',80,'rapport',20):t.tier<=1?W8('colombv',45,'rapport',35,'briquesilex',10,'grandmag',S.w>20?3:0,'moderne',7):W8('colombv',60,'briquesilex',20,'rapport',20),
   cha:n==='Reims'?W8('reimsdeco',35,'rapport',25,'briquecraie',25,'maisonchamp',S.w>16?10:0,'grandmag',S.w>20?3:0):W8('briquecraie',55,'bourgidf',30,'maisonchamp',n==='Épernay'&&S.w>16?15:0),
   rho:n==='Lyon'?W8('canut',55,'rapport',30,'moderne',10,'grandmag',S.w>20?3:0):W8('rhodan',45,'bourgidf',35,'vigneron',20),cen:W8('granit',75,'bourgidf',25),
   pro:(n==='Marseille'||n==='Toulon')?W8('troisfen',60,'immpro',28,'moderne',8,'grandmag',S.w>20?3:0):t.perche?W8('villagepro',100):W8('villagepro',55,'immpro',30,'rhodan',15),
   azu:t.tier<=2&&!t.perche?W8('immnicois',55,'vieuxnice',25,'palace',coast&&S.w>25?6:0,'moderne',12):W8('villagepro',40,'perchee',60),
   mon:W8('immmc',60,'vieuxnice',15,'palace',S.w>25?15:0,'villamc',10),alp:t.station?W8('chaletst',50,'immst',50):W8('perchee',70,'genoisealp',30)}[g]}
 else if(z==='inner'){L=paris?W8('hauss',45,'faub',30,'rapport',15,'hbm',6,'garage',2,'ecole',2):
  {idf:W8('faub',30,'rapport',20,'bourgidf',25,'maisonmaitre',10,'hbm',5,'garage',4,'ecole',3,'atelier',3),nor:W8('colomb',45,'briquesilex',25,'rapport',10,'villabal',coast?15:0,'pecheur',coast?10:0,'garage',3),
   cha:W8('briquecraie',55,'bourgidf',25,'maisonmaitre',10,'vigneron',10),rho:W8('rhodan',40,'vigneron',25,'bourgidf',25,'maisonmaitre',10),cen:W8('granit',80,'maisonmaitre',20),
   pro:W8('villagepro',40,'immpro',20,'pecheur',coast?20:0,'rhodan',15,'genoisealp',10),azu:t.perche?W8('perchee',70,'villagepro',30):W8('immnicois',35,'vieuxnice',15,'villabe',20,'pecheur',coast?15:0,'genoisealp',15),
   mon:W8('immmc',50,'villamc',30,'villabe',20),alp:t.station?W8('chaletst',70,'immst',30):W8('perchee',45,'genoisealp',35,'chalet',20)}[g]}
 else{L={idf:W8('pavillon',40,'meuliere',35,'maisonmaitre',10,'bourgidf',15),nor:coast?W8('villabal',50,'colomb',35,'pavillon',15):W8('colomb',55,'briquesilex',25,'pavillon',20),
   cha:W8('briquecraie',50,'pavillon',30,'maisonmaitre',20),rho:W8('vigneron',35,'rhodan',35,'pavillon',30),cen:W8('granit',60,'longere',25,'pavillon',15),
   pro:W8('genoisealp',30,'mas',20,'cabanon',coast?20:5,'villamod',15,'villabal',coast?10:0),azu:W8('villabe',45,'genoisealp',25,'villamod',30),mon:W8('villamc',60,'villabe',40),alp:t.station?W8('chaletst',80,'chalet',20):W8('chalet',55,'genoisealp',45)}[g]}
 const id=pickW(L||W8('pavillon',1),r,year)||pickW(W8('bourgidf',1,'genoisealp',1),r,1900);const ty=T()[id],ws=ty[4];
 let wi=0,bd=1e9;for(let i=0;i<ws.length;i++){const d=Math.abs(ws[i]-S.w);if(d<bd){bd=d;wi=i}}
 const v=(hh(t.seed*13+k*71)*4)|0,pal=ty[5],pc=stVar(pal[(hh(t.seed*3+k*29)*pal.length)|0],k+t.seed,.06);return{id,wi,v,pc}};
/* couleur de toit d'une variante (pour la version lointaine) */
const RC=new Map();BAT.roofC=function(b){const k=b.id+'|'+b.wi+'|'+b.v;let c=RC.get(k);if(!c){const ty=TYPO.T[b.id];const p=ty[6](b.v,ty[4][b.wi],.3);const r=p.roof||{};c=C(r.t==='flat'?(r.acro||'#cfc8ba'):(r.t==='mansard'?(r.c2||r.c||'#5f6873'):(r.c||'#a65a3c')));RC.set(k,c)}return c};
/* maillage partagé d'une variante (construit au premier besoin) */
BAT.mesh=function(id,wi,v,lv=0){const key=id+'|'+wi+'|'+v+'|'+lv;let o=BAT.cache.get(key);if(o)return o;const ty=TYPO.T[id],w=ty[4][wi];
 const p=ty[6](v,w,((wi*7+v*3)%10)/10);p.seed=wi*11+v*5+1;let g;KIT.lite=lv;try{g=GEN7.bldg(p)}catch(e){KIT.lite=0;console.error('typologie',id,e);g=GEN7.bldg({w,d:9,F:[3,3],roof:{t:'gable'}})}
 KIT.lite=0;o={key,m:E.mesh(g),w:p.w,d:p.d,tri:g.i.length/3};BAT.cache.set(key,o);return o};
/* rayon des modèles complets selon la qualité */
const RAD=()=>{const q=(typeof SET!=='undefined'&&SET.quality)||'moyen';return q==='bas'?{r:140,n:200,r1:45,n1:18}:q==='haut'?{r:280,n:650,r1:120,n1:150}:{r:210,n:380,r1:70,n1:28}};
/* masquer / réafficher un bâtiment dans la version légère */
function hide(S){if(S._hid||!S._ins)return;S._sv=[];for(let i=0;i<S._ins.length;i+=2){const m=S._ins[i],j=S._ins[i+1];if(!m.im)continue;const a=m.im.array;S._sv.push(a.slice(j*16,j*16+16));for(let q=0;q<12;q++)a[j*16+q]=0;BAT.touch.add(m)}S._hid=true}
function show(S){if(!S._hid)return;if(S._ins&&S._sv)for(let i=0,s=0;i<S._ins.length;i+=2,s++){const m=S._ins[i],j=S._ins[i+1];if(!m.im||!S._sv[s])continue;m.im.array.set(S._sv[s],j*16);BAT.touch.add(m)}S._hid=false;S._sv=null}
BAT.touch=new Set();
/* chaque image : bâtiments proches en modèle complet */
BAT.frame=function(){if(!(W.gv>=7)||typeof TYPO==='undefined'||window.BAT_OFF)return[];const c=E.cam,cx=c.tx,cz=c.tz,{r,n,r1,n1}=RAD(),y=typeof year==='function'?year():1900;
 const far=c.dist>1200;const moved=Math.hypot(cx-BAT.lastX,cz-BAT.lastZ)>22||Math.abs(c.dist-BAT.lastD)>c.dist*.15||BAT.seen!==BAT.ver;
 if(moved){BAT.lastX=cx;BAT.lastZ=cz;BAT.lastD=c.dist;BAT.seen=BAT.ver;const want=[];
  if(!far)for(const t of W.towns){if(Math.hypot(t.x-cx,t.z-cz)>t.Rs*1.3+r)continue;const N=townCount(t);for(let k=0;k<N;k++){if(t.blocked.has(k))continue;const S=t.slots[k];const d=Math.hypot(S.x-cx,S.z-cz);if(d<r)want.push([d,t,S,k])}}
  want.sort((a,b)=>a[0]-b[0]);if(want.length>n)want.length=n;const keep=new Set(want.map(w=>w[2]));
  for(const S of BAT.near)if(!keep.has(S))show(S);BAT.touch.forEach(m=>E.flush(m));
  const per=new Map();let nf=0;for(const[d,t,S,k]of want){if(!S._bt||S._bty!==(y<1930?0:y<1958?1:2))S._bt=BAT.pick(t,S,k,y),S._bty=(y<1930?0:y<1958?1:2);const b=S._bt,lv=d<r1&&nf<n1?0:1;if(!lv)nf++;const o=BAT.mesh(b.id,b.wi,b.v,lv);let L=per.get(o);if(!L)per.set(o,L=[]);L.push([t,S,b])}
  for(const S of keep)hide(S);BAT.touch.forEach(m=>E.flush(m));BAT.touch.clear();BAT.near=keep;
  for(const o of BAT.used.keys())if(!per.has(o)){E.inst(o.m,1);E.flush(o.m)}BAT.used=new Map();let tri=0;
  for(const[o,L]of per){E.inst(o.m,L.length);for(const[t,S,b]of L){let hm=1e9;for(const[a,q]of[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]])hm=Math.min(hm,W.hAt(S.x+a*S.w*S.ux-q*S.l*S.uz,S.z+a*S.w*S.uz+q*S.l*S.ux));
    const sx=Math.max(.8,Math.min(1.25,S.w/o.w)),sz=Math.max(.7,Math.min(1.35,S.l/o.d)),pc=C(b.pc);E.put(o.m,M4.trs(S.x,hm-.3,S.z,S.ry,sx,1,sz),pc[0],pc[1],pc[2],1)}E.flush(o.m);BAT.used.set(o,L.length);tri+=o.tri*L.length}
  BAT.stats={bat:want.length,variantes:per.size,triangles:Math.round(tri),cache:BAT.cache.size}}
 const out=[];for(const o of BAT.used.keys())out.push({m:o.m,mode:0,shadow:true});return out};
})();
/* branchements : la version légère note les instances de chaque bâtiment ; affichage des modèles complets */
{const _bt=buildTown;buildTown=function(t,y){if(W.gv>=7){const own=new Set(t.slots);for(const S of t.slots){S._ins=null;S._hid=false;S._sv=null}BAT.near=new Set([...BAT.near].filter(S=>!own.has(S)));BAT.ver++}return _bt(t,y)}}
{const _so=sceneObjs;sceneObjs=function(){const o=_so();if(W.gv>=7)try{o.push(...BAT.frame())}catch(e){console.error(e)}return o}}
