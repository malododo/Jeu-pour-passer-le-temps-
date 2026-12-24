/* Mobilier urbain et vie de la rue autour de la caméra :
   feux tricolores (dès 1930), panneaux stop (dès 1950), bancs, poubelles, colonnes Morris, voitures garées,
   et piétons qui marchent sur les trottoirs. Tout est instancié et limité à la zone visible. */
'use strict';
{const _bm=buildModels;buildModels=function(){_bm();if(typeof roundBox!=='function')return;
 const DK=C('#2b2f36'),GR=C('#5b6770'),RD2=C('#d9412b'),YE=C('#f2c14e'),GN=C('#3cc46a'),WH=C('#fbf8f0'),BK=C('#1d1f24'),GRN=C('#2e6b4f'),WD=C('#8a6a44');
 let g=new Geo();g.cyl(null,0,0,0,.1,.09,3.4,6,GR);roundBox(g,0,3.2,.0,.5,1.4,.42,.12,BK);for(const[y,c]of[[4.3,RD2],[3.86,YE],[3.42,GN]])g.cyl(new Float32Array([1,0,0,0,0,0,1,0,0,-1,0,0,0,y,.22,1]),0,0,0,.14,.14,.05,10,c);MOD.feu=E.mesh(g);
 g=new Geo();g.cyl(null,0,0,0,.06,.06,2.4,6,GR);g.cyl(new Float32Array([1,0,0,0,0,0,1,0,0,-1,0,0,0,2.4,.04,1]),0,0,0,.42,.42,.05,8,RD2);g.cyl(new Float32Array([1,0,0,0,0,0,1,0,0,-1,0,0,0,2.4,.07,1]),0,0,0,.3,.3,.03,8,WH);MOD.stopS=E.mesh(g);
 g=new Geo();roundBox(g,0,.45,0,1.8,.12,.5,.05,WD);roundBox(g,0,.85,-.24,1.8,.4,.08,.04,WD);for(const s of[-1,1])roundBox(g,s*.75,0,0,.1,.45,.45,.03,DK);roundBox(g,1.4,0,0,.45,.8,.45,.12,GRN);MOD.banc=E.mesh(g);
 g=new Geo();g.cyl(null,0,0,0,.65,.65,.4,12,GRN);g.cyl(null,0,.4,0,.55,.55,2.4,12,C('#e8dfc8'));g.cyl(null,0,2.8,0,.7,.4,.6,12,GRN);g.ball(null,0,3.45,0,.18,GRN,6);MOD.morris=E.mesh(g);
 for(const m of[MOD.feu,MOD.stopS,MOD.banc,MOD.morris])E.inst(m,8)}}
const RUE={cx:null,cz:null,park:[],peds:[],pt:0};
/* rangement des rues et des carrefours par carrés de 400 m : on ne relit plus toute la France pour un quartier */
const RUEG={k:'',e:new Map(),n:new Map()};
function rueAutour(x,z,r,q='e'){const k=RD.edges.length+':'+RD.nodes.length+':'+W.seed;if(RUEG.k!==k){RUEG.k=k;RUEG.e=new Map();RUEG.n=new Map();const p=(M,a,b,o)=>{const i=Math.floor(a/400)*4096+Math.floor(b/400);let L=M.get(i);if(!L)M.set(i,L=[]);L.push(o)};for(const e of RD.edges)if(e&&e.pts){const m=e.pts[e.pts.length>>1];p(RUEG.e,m.x,m.z,e)}for(const n of RD.nodes)if(n)p(RUEG.n,n.x,n.z,n)}
 const O=[],M=RUEG[q];for(let i=Math.floor((x-r)/400);i<=Math.floor((x+r)/400);i++)for(let j=Math.floor((z-r)/400);j<=Math.floor((z+r)/400);j++){const L=M.get(i*4096+j);if(L)for(const o of L)O.push(o)}return O}
function rueBuild(){const c=E.cam;if(c.dist>1300){if(RUE.cx!==-1){RUE.cx=-1;for(const m of[MOD.feu,MOD.stopS,MOD.banc,MOD.morris]){E.inst(m,8);E.flush(m)}RUE.park=[]}return}
 const y=year(),R=Math.min(1100,450+c.dist);if(RUE.cx!=null&&RUE.cx!==-1&&Math.hypot(c.tx-RUE.cx,c.tz-RUE.cz)<R*.25&&RUE.y===y&&RUE.v===RD.edges.length)return;RUE.cx=c.tx;RUE.cz=c.tz;RUE.y=y;RUE.v=RD.edges.length;
 const L={feu:[],stop:[],banc:[],morris:[]},park=[],near=(x,z)=>Math.abs(x-c.tx)<R&&Math.abs(z-c.tz)<R,h=n=>{let v=n*2654435761>>>0;v^=v>>>13;return(v%1000)/1000};
 for(const n of rueAutour(c.tx,c.tz,R,'n')){if(!n.town||!near(n.x,n.z))continue;const E2=n.e.map(id=>RD.edges[id]).filter(e=>e&&e.on&&!e.cut&&!e.dead);if(E2.length<3)continue;const av=E2.some(e=>e.av),w=av?5.6:3.9;
  for(const e of E2){const P=RD.nodes[e.a]===n?e.pts:e.pts.slice().reverse(),b=P[1],dx=b.x-n.x,dz=b.z-n.z,l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l,nx=-uz,nz=ux,we=(e.av?5.4:3.6)+1.2,px=n.x+ux*(w+3)+nx*we,pz=n.z+uz*(w+3)+nz*we,ry=-Math.atan2(-uz,-ux)+Math.PI/2;
   if(av&&y>=1930)L.feu.push([px,pz,ry]);else if(!av&&y>=1950&&e.kind==='rue'&&h(n.id*7+e.id)<.45)L.stop.push([px,pz,ry])}}
 for(const e of rueAutour(c.tx,c.tz,R)){if(!e.on||e.cut||e.dead||e.kind!=='rue'||(e.ped&&year()>=1975))continue;const t=RD.nodes[e.a].town;if(!t)continue;const P=e.pts,m=P[P.length>>1];if(!near(m.x,m.z))continue;const w=e.av?5.4:3.6,core=Math.hypot(m.x-t.x,m.z-t.z)<t.Rs*.5;let acc=h(e.id)*20,sAt=0;let dg=-99;const T0=((RD.trim&&RD.trim.get(e.id*2))||6)+9,T1=(e.len||0)-((RD.trim&&RD.trim.get(e.id*2+1))||6)-9;
  for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l,nx=-uz,nz=ux;
   for(let q=0;q<l;q+=6){acc+=6;const sq=sAt+q,x=a.x+ux*q,z=a.z+uz*q,hh=h(e.id*131+i*17+((q/6)|0));if(sq<T0||sq>T1)continue;
    // voitures garées le long des avenues (et des rues du centre après 1950)
    if(y>=1925&&park.length<500&&Math.abs(x-c.tx)<520&&Math.abs(z-c.tz)<520&&(e.av||(core&&y>=1950))&&(e.len||0)>40&&hh<(e.av?.32:.16)&&sq-dg>6.4){dg=sq;const sd=hh<.27?1:-1,o=w-1.25;park.push({x:x+nx*sd*o,z:z+nz*sd*o,dx:ux*sd,dz:uz*sd,k:Math.floor(h(e.id+i*3+q)*997)})}
    if(core&&acc>38&&!(W.gv>=7&&typeof POSE!=='undefined')){acc=0;const sd=hh<.5?1:-1,o=w+1.6,bx=x+nx*sd*o,bz=z+nz*sd*o,ry=-Math.atan2(nz*sd,nx*sd)+Math.PI/2;if(t.tier===0&&hh>.8)L.morris.push([bx,bz,0]);else L.banc.push([bx,bz,ry])}}sAt+=l}}
 const put=(m,A)=>{E.inst(m,Math.max(8,A.length));for(const[x,z,ry]of A)E.put(m,M4.trs(x,RD.y(x,z),z,ry,1,1,1),1,1,1,1);E.flush(m)};
 put(MOD.feu,L.feu);put(MOD.stopS,L.stop);put(MOD.banc,L.banc);put(MOD.morris,L.morris);RUE.park=park;RUE.parkDirty=true}
const PEDC2=['#c0392b','#2f6fb5','#f2c14e','#2e6b4f','#8e5ea2','#e67e22'];
function rueFrame(dt){if(!MOD.feu)return;
 // voitures garées : réutilise les modèles de la circulation
 if(RUE.parkDirty&&MOD.cars){RUE.parkDirty=false;const y=year(),K=MOD.cars.length,lists=Array.from({length:K},()=>[]);for(const p of RUE.park){const MM=MOD.cars.modern||[];let k=y<1950?(p.k%2?2:1):y<1968?2+(p.k%2):MM.length?MM[p.k%MM.length]:3;const PK=MOD.cars.park;if(PK&&PK.length)k=PK[p.k%PK.length];k=Math.max(0,Math.min(K-1,k|0));if(lists[k])lists[k].push(p)}
  if(!RUE.pm||RUE.pmSrc!==MOD.cars[0]){RUE.pm=Array.from(MOD.cars,m=>m&&E.clone?E.clone(m):null);RUE.pmSrc=MOD.cars[0]}for(let k=0;k<K;k++){const m=RUE.pm[k];if(!m)continue;E.inst(m,Math.max(8,lists[k].length));for(const p of lists[k]){const c0=TRF.col[p.k%TRF.col.length],col=typeof c0==='string'?C(c0):(c0&&c0.length?c0:[.6,.6,.6]),M=new Float32Array(16);M4.basis(p.x,RD.y(p.x,p.z),p.z,p.dx,0,p.dz,1,M);E.put(m,M,col[0],col[1],col[2],1)}E.flush(m)}}
rueGens(dt)}
/* quelques passants sur les trottoirs, seulement tout près de l'auto que tu conduis : 16 au plus, à moins de 90 m, jamais ailleurs */
function rueGens(dt){const k=typeof C15!=='undefined'&&C15.K&&C15.K(),au=k&&k.t==='auto'&&MOD.ped;if(!au){if(RUE.pedN){RUE.pedN=0;RUE.peds=[];for(const m of[RUE.pedM,RUE.pedF])if(m){E.inst(m,1);E.flush(m)}}return}
 if(RUE.pedSrc!==MOD.ped){RUE.pedSrc=MOD.ped;RUE.pedM=E.clone(MOD.ped);RUE.pedF=E.clone(MOD.ped2||MOD.ped)}
 const A=RUE.peds;for(let i=A.length;i--;)if(Math.hypot(A[i].x-k.x,A[i].z-k.z)>105||A[i].e.dead)A.splice(i,1);
 RUE.pedT=(RUE.pedT||0)-dt;if(RUE.pedT<=0&&A.length<16){RUE.pedT=.4;const L=[];for(const e of rueAutour(k.x,k.z,130)){if(!e.on||e.cut||e.dead||e.kind!=='rue'||e.len<24||RD.nodes[e.a].town==null)continue;const m=e.pts[e.pts.length>>1];if(Math.abs(m.x-k.x)<130&&Math.abs(m.z-k.z)<130)L.push(e)}
  const max=Math.min(16,Math.ceil(L.length*1.6));for(let n=0;n<6&&L.length&&A.length<max;n++){const e=L[Math.random()*L.length|0],s=8+Math.random()*(e.len-16),sd=Math.random()<.5?1:-1,q=edgeAt(e,s);if(!q)continue;const x=q.x+q.nx*sd*((e.av?5.4:3.6)+1.1),z=q.z+q.nz*sd*((e.av?5.4:3.6)+1.1),d=Math.hypot(x-k.x,z-k.z);/* jamais d'apparition sous les yeux du conducteur */if(d>90||d<(RUE.pedN?48:9)||A.some(p=>Math.hypot(p.x-x,p.z-z)<5))continue;A.push({e,s,sd,v:(.8+Math.random()*.5)*(Math.random()<.5?1:-1),c:Math.random()*6|0,x,z})}if(A.length)RUE.pedN=1}
 const m=RUE.pedM,f=RUE.pedF,M=new Float32Array(16);E.inst(m,16);E.inst(f,16);for(const p of A){const e=p.e;if(!G.paused)p.s+=p.v*dt;if(p.s>e.len-6){p.s=e.len-6;p.v=-Math.abs(p.v)}if(p.s<6){p.s=6;p.v=Math.abs(p.v)}const q=edgeAt(e,p.s);if(!q)continue;const w=(e.av?5.4:3.6)+1.1,di=p.v>0?1:-1;p.x=q.x+q.nx*p.sd*w;p.z=q.z+q.nz*p.sd*w;M4.basis(p.x,RD.y(p.x,p.z),p.z,q.dx*di,0,q.dz*di,1,M);const c=C(PEDC2[p.c]);E.put(p.c%2?f:m,M,c[0],c[1],c[2],1)}E.flush(m);E.flush(f)}
function edgeAt(e,s){const P=e.pts;let acc=0;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],l=Math.hypot(b.x-a.x,b.z-a.z)||1;if(acc+l>=s){const f=(s-acc)/l,dx=(b.x-a.x)/l,dz=(b.z-a.z)/l;return{x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f,dx,dz,nx:-dz,nz:dx}}acc+=l}return null}
{const _so=sceneObjs;sceneObjs=function(){const o=_so();if(MOD.feu&&RD.nodes&&RD.nodes.length){try{rueBuild();rueFrame(1/30)}catch(e){console.error(e)}if(E.cam.dist<=1300){o.push({m:MOD.feu,shadow:true},{m:MOD.stopS,shadow:false},{m:MOD.banc,shadow:false},{m:MOD.morris,shadow:true});
  if(RUE.pm)for(const m of RUE.pm)if(m)o.push({m,shadow:true});if(RUE.pedN&&RUE.pedM)o.push({m:RUE.pedM,shadow:false},...(RUE.pedF?[{m:RUE.pedF,shadow:false}]:[]))}}return o}}
/* aucun arbre sur une chaussée ou dans un carrefour : chaque arbre est testé contre les vrais bords des routes */
function treesOffRoads(){const key=RD.edges.length+':'+RD.edges.filter(e=>e.cut).length+':'+W.trees.length+(year()>=1960?year()>=1975?2:1:0);if(treesOffRoads.k===key&&treesOffRoads.t===W.trees)return false;treesOffRoads.k=key;treesOffRoads.t=W.trees;
 const CS=24,grid=new Map(),RW=e=>(e.av?5.4:e.kind==='rue'?3.6:RDhw(e,3.1))+(RDauto(e)?3.4:.9);
 for(const e of RD.edges){if(!e.on||e.cut||e.dead)continue;const w=RW(e);for(let i=1;i<e.pts.length;i++){const a=e.pts[i-1],b=e.pts[i],x0=Math.floor((Math.min(a.x,b.x)-w)/CS),x1=Math.floor((Math.max(a.x,b.x)+w)/CS),z0=Math.floor((Math.min(a.z,b.z)-w)/CS),z1=Math.floor((Math.max(a.z,b.z)+w)/CS);
  for(let gx=x0;gx<=x1;gx++)for(let gz=z0;gz<=z1;gz++){const k=gx*100000+gz;let L=grid.get(k);if(!L)grid.set(k,L=[]);L.push(a.x,a.z,b.x,b.z,w)}}}
 let n=0;for(const t of W.trees){if(t.ok===false)continue;const L=grid.get(Math.floor(t.x/CS)*100000+Math.floor(t.z/CS));if(!L)continue;
  for(let m=0;m<L.length;m+=5){const ax=L[m],az=L[m+1],bx=L[m+2],bz=L[m+3],w=L[m+4],dx=bx-ax,dz=bz-az,l2=dx*dx+dz*dz||1,f=Math.max(0,Math.min(1,((t.x-ax)*dx+(t.z-az)*dz)/l2)),px=ax+dx*f-t.x,pz=az+dz*f-t.z;if(px*px+pz*pz<w*w){t.ok=false;n++;break}}}
 return n>0}
{const _rt=rebuildTrees;rebuildTrees=function(){try{if(treesOffRoads())SC.treeSrc=null}catch(e){console.error(e)}return _rt.apply(this,arguments)}}
