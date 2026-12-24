/* Routes : rues des villes, routes entre villes, arrêts et bus */
'use strict';
const RVEH=[
 {id:'omni',n:'Omnibus à chevaux',y:1850,vmax:22,cap:14,len:9,p:7000,run:700,mod:'omni',desc:'Deux chevaux, quatorze places.'},
 {id:'tram1',n:'Tramway à impériale',y:1890,vmax:24,cap:50,len:11,p:30000,run:2200,mod:'tram1',desc:'Tramway à deux étages : l’impériale à ciel ouvert. Beaucoup de places en ville.'},
 {id:'bus1',n:'Autobus Schneider',y:1906,vmax:35,cap:30,len:8,p:22000,run:1800,mod:'bus1',desc:'Le premier autobus à moteur.'},
 {id:'tram2',n:'Tramway électrique',y:1925,vmax:40,cap:70,len:13,p:52000,run:3600,mod:'tram2',desc:'Silencieux et électrique, idéal pour les grandes villes.'},
 {id:'bus2',n:'Autocar Isobloc',y:1938,vmax:70,cap:42,len:10,p:45000,run:3200,mod:'bus2',desc:'Rapide et confortable.'},
 {id:'bus3',n:'Bus Saviem',y:1966,vmax:80,cap:70,len:11,p:80000,run:5000,mod:'bus3',desc:'Grande capacité pour les villes.'},
 {id:'tram3',n:'Tramway moderne',y:2000,vmax:70,cap:220,len:32,p:420000,run:14000,mod:'tram3',desc:'Le retour du tramway : long, rapide, plancher bas. Le roi des grandes villes.'},
 {id:'bus4',n:'Bus articulé',y:1988,vmax:85,cap:110,len:18,p:160000,run:8000,mod:'bus4',desc:'Le géant des lignes urbaines.'},
 {id:'char',n:'Chariot à chevaux',y:1850,vmax:14,cap:8,len:8,p:6000,run:600,mod:'cart',cg:'fret',desc:'Fret routier, tout type de marchandise.'},
 {id:'cam1',n:'Camion Berliet',y:1910,vmax:30,cap:14,len:7,p:18000,run:1500,mod:'truck1',cg:'fret',desc:'Premier camion à moteur.'},
 {id:'cam2',n:'Camion Renault',y:1935,vmax:60,cap:22,len:8,p:38000,run:2600,mod:'truck2',cg:'fret',desc:'Robuste et rapide.'},
 {id:'cam3',n:'Semi-remorque',y:1965,vmax:80,cap:36,len:14,p:75000,run:4500,mod:'truck3',cg:'fret',desc:'Grande capacité.'}];
const RVEHI={};for(const v of RVEH)RVEHI[v.id]=v;
/* triangulation par oreilles d'un polygone simple (sens quelconque) ; null si impossible */
function earcut2(P){const n=P.length;if(n<3)return null;let A=0;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];A+=a.x*b.z-b.x*a.z}const s=A>0?1:-1,V=[...Array(n).keys()],T=[];
 const cr=(a,b,c)=>((b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x))*s,inside=(p,a,b,c)=>cr(a,b,p)>=0&&cr(b,c,p)>=0&&cr(c,a,p)>=0;
 let guard=0;while(V.length>3&&guard++<n*n){let found=false;for(let i=0;i<V.length;i++){const i0=V[(i+V.length-1)%V.length],i1=V[i],i2=V[(i+1)%V.length],a=P[i0],b=P[i1],c=P[i2];if(cr(a,b,c)<=1e-9)continue;
   let ok=true;for(const j of V){if(j===i0||j===i1||j===i2)continue;if(inside(P[j],a,b,c)){ok=false;break}}if(!ok)continue;T.push([i0,i1,i2]);V.splice(i,1);found=true;break}if(!found)return null}
 if(V.length===3)T.push([V[0],V[1],V[2]]);return T}
const RD={nodes:[],edges:[],stops:new Map(),grid:null,mesh:null,
 gen(r){this.nodes=[];this.edges=[];this.stops=new Map();const nk=new Map();
  const node=(x,z,town)=>{const n={id:this.nodes.length,x,z,e:[],town};this.nodes.push(n);return n};
  const edge=(a,b,pts,kind)=>{const e={id:this.edges.length,a:a.id,b:b.id,pts,kind,cut:false,scut:false,rcut:false,on:true};let c=0;e.cum=[0];for(let i=1;i<pts.length;i++){c+=Math.hypot(pts[i].x-pts[i-1].x,pts[i].z-pts[i-1].z);e.cum.push(c)}e.len=c;this.edges.push(e);a.e.push(e.id);b.e.push(e.id);return e};
  const line=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),N=Math.max(1,Math.ceil(L/8)),p=[];for(let i=0;i<=N;i++)p.push({x:x0+(x1-x0)*i/N,z:z0+(z1-z0)*i/N});return p};
  for(const t of W.towns){t.ti=W.towns.indexOf(t);(W.gv>=4&&t.tier===0?townParis:W.gv>=3&&t.tier>0?townStreets3:W.gv>=2?townStreets2:townStreets)(t,node,edge)}
  if(W.gv>=7&&typeof R7!=='undefined')R7.net(this,node,edge);else{
  // routes entre villes : arbre couvrant + voisins proches
  const T=W.towns,pairs=[],inT=new Set([0]);
  while(inT.size<T.length){let best=null;for(const i of inT)for(let j=0;j<T.length;j++){if(inT.has(j))continue;const d=Math.hypot(T[i].x-T[j].x,T[i].z-T[j].z);if(!best||d<best[2])best=[i,j,d]}if(!best)break;pairs.push(best);inT.add(best[1])}
  T.forEach((a,i)=>{const near=T.map((b,j)=>[j,Math.hypot(a.x-b.x,a.z-b.z)]).filter(q=>q[0]!==i).sort((x,y)=>x[1]-y[1]).slice(0,2);for(const[j,d]of near)if(d<5200&&!pairs.some(p=>(p[0]===i&&p[1]===j)||(p[0]===j&&p[1]===i)))pairs.push([i,j,d])});
  const CS=70,GW=Math.ceil(WD.MW/CS),GH=Math.ceil(WD.MD/CS),cost=new Float32Array(GW*GH);
  for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const x=i*CS+CS/2,z=j*CS+CS/2,h=W.h0At(x,z);let c=1+W.slope(x,z)*25;if(h<.5)c+=h<-4?400:25;for(const t of W.towns)if(Math.abs(t.x-x)<t.Rs&&Math.abs(t.z-z)<t.Rs)c+=4;
   if(W.inds.some(d=>Math.abs(d.x-x)<90&&Math.abs(d.z-z)<90)||W.marks.some(m=>Math.abs(m.x-x)<50&&Math.abs(m.z-z)<50))c=1e9;if(i<2||j<2||i>GW-3||j>GH-3)c=1e9;cost[j*GW+i]=c}
  const astar=(sx,sz,tx,tz)=>{const si=Math.floor(sx/CS)+Math.floor(sz/CS)*GW,ti=Math.floor(tx/CS)+Math.floor(tz/CS)*GW,g=new Float32Array(GW*GH).fill(1e18),fr=new Int32Array(GW*GH).fill(-1),hp=[[0,si]];g[si]=0;
   const push=(f,i)=>{hp.push([f,i]);let k=hp.length-1;while(k>0){const p=(k-1)>>1;if(hp[p][0]<=hp[k][0])break;[hp[p],hp[k]]=[hp[k],hp[p]];k=p}};
   const pop=()=>{const t=hp[0],l=hp.pop();if(hp.length){hp[0]=l;let k=0;for(;;){const a=2*k+1,b=a+1;let m=k;if(a<hp.length&&hp[a][0]<hp[m][0])m=a;if(b<hp.length&&hp[b][0]<hp[m][0])m=b;if(m===k)break;[hp[m],hp[k]]=[hp[k],hp[m]];k=m}}return t};
   const tX=ti%GW,tZ=(ti/GW)|0;let it=0;
   while(hp.length&&it++<200000){const[f,i]=pop();if(i===ti)break;if(f-Math.hypot(i%GW-tX,((i/GW)|0)-tZ)>g[i]+1e-6)continue;const x=i%GW,z=(i/GW)|0;
    for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dz)continue;const nx=x+dx,nz=z+dz;if(nx<0||nz<0||nx>=GW||nz>=GH)continue;const ni=nz*GW+nx,c=cost[ni];if(c>=1e9&&ni!==ti)continue;
     const ng=g[i]+Math.hypot(dx,dz)*(c+cost[i])/2;if(ng<g[ni]){g[ni]=ng;fr[ni]=i;push(ng+Math.hypot(nx-tX,nz-tZ),ni)}}}
   if(fr[ti]<0)return null;const out=[];let k=ti;while(k!==si&&k>=0){out.push({x:(k%GW)*CS+CS/2,z:((k/GW)|0)*CS+CS/2});k=fr[k]}out.reverse();return out};
  for(const[i,j]of pairs){const a=T[i],b=T[j];if(!a.rn||!b.rn)continue;
   const end=(t,o)=>{let best=null,bd=1e9;for(const n of t.rn.values()){const dc=Math.hypot(n.x-t.x,n.z-t.z);if(dc<t.Rs*.5)continue;const d=Math.hypot(n.x-o.x,n.z-o.z);if(d<bd){bd=d;best=n}}return best};
   const na=end(a,b),nb=end(b,a);if(!na||!nb)continue;const path=astar(na.x,na.z,nb.x,nb.z);if(!path)continue;
   let p=[{x:na.x,z:na.z},...path.slice(1,-1),{x:nb.x,z:nb.z}];
   for(let it=0;it<3;it++){const q=[p[0]];for(let k=0;k<p.length-1;k++){const A=p[k],B=p[k+1];q.push({x:A.x*.75+B.x*.25,z:A.z*.75+B.z*.25},{x:A.x*.25+B.x*.75,z:A.z*.25+B.z*.75})}q.push(p[p.length-1]);p=q}
   const rs=[p[0]];let acc=0;for(let k=1;k<p.length;k++){acc+=Math.hypot(p[k].x-p[k-1].x,p[k].z-p[k-1].z);if(acc>=8||k===p.length-1){rs.push(p[k]);acc=0}}
   edge(na,nb,rs,'route');
   }
  }
  /* nouvelles parties : deux carrefours à moins de 12 m n'en font plus qu'un (fini les petits bouts de rue et les carrefours qui se chevauchent) */
  if(W.gv>=5){const recum=e=>{let c=0;e.cum=[0];for(let i=1;i<e.pts.length;i++){c+=Math.hypot(e.pts[i].x-e.pts[i-1].x,e.pts[i].z-e.pts[i-1].z);e.cum.push(c)}e.len=c};
   for(let pass=0;pass<3;pass++){let ch=0;for(const e of this.edges){if(e.dead||e.kind!=='rue'||e.len>=12||e.a===e.b)continue;const A=this.nodes[e.a],B=this.nodes[e.b];if(!A.town||A.town!==B.town)continue;
     const rv=n=>n.e.some(id=>this.edges[id].riv),mm=rv(A)?A:rv(B)?B:{x:(A.x+B.x)/2,z:(A.z+B.z)/2},mx=mm.x,mz=mm.z;/* la route du bord de mer ne bouge pas */e.dead=true;A.e=A.e.filter(id=>id!==e.id);B.e=B.e.filter(id=>id!==e.id);
     for(const id of B.e){const f=this.edges[id];if(f.a===B.id)f.a=A.id;if(f.b===B.id)f.b=A.id;A.e.push(id)}B.e=[];B.dead=true;A.x=mx;A.z=mz;
     for(const id of A.e){const f=this.edges[id];if(f.a===f.b){f.dead=true;continue}if(f.a===A.id)f.pts[0]={x:mx,z:mz};if(f.b===A.id)f.pts[f.pts.length-1]={x:mx,z:mz};recum(f)}
     // deux rues entre les mêmes carrefours : on garde la plus courte
     const seen=new Map();for(const id of A.e){const f=this.edges[id];if(f.dead)continue;const o=f.a===A.id?f.b:f.a,g=seen.get(o);if(g){const lose=g.len<=f.len?f:g;lose.dead=true;if(lose===g)seen.set(o,f)}else seen.set(o,f)}
     A.e=A.e.filter(id=>!this.edges[id].dead);ch++}if(!ch)break}
   for(const n of this.nodes)n.e=n.e.filter(id=>!this.edges[id].dead);
   for(const t of W.towns)if(t.rn)for(const[k,n]of[...t.rn.entries()])if(n.dead)t.rn.delete(k)}
  this.mkGrid()},
 activate2(){const want=new Set();for(const s of this.stops.values())if(s.e!=null)want.add(s.e);
  for(const t of W.towns){const n=townCount(t);for(let k=0;k<n;k++){const s=t.slots[k];if(!t.blocked.has(k)&&s.e!=null)want.add(s.e)}}
  for(const e of this.edges){if(e.dead){e.on=false;continue}const t=this.nodes[e.a].town;if(e.kind==='route'||!t||e.user){e.on=true;continue}e.on=!!(e.ever||e.keep||want.has(e.id))}
  for(const t of W.towns){{t.par=new Map();let c=null,cd=1e9;for(const nd of t.rn.values()){const d=Math.hypot(nd.x-t.x,nd.z-t.z);if(d<cd){cd=d;c=nd}}
    if(c){const dist=new Map([[c.id,0]]),Q=[c.id];while(Q.length){let bi=0;for(let i=1;i<Q.length;i++)if(dist.get(Q[i])<dist.get(Q[bi]))bi=i;const u=Q.splice(bi,1)[0],du=dist.get(u);
      for(const id of this.nodes[u].e){const f=this.edges[id];if(f.dead||f.cut||f.kind!=='rue')continue;const o=f.a===u?f.b:f.a,nd=du+f.len;if(!dist.has(o)||nd<dist.get(o)){if(!dist.has(o))Q.push(o);dist.set(o,nd);t.par.set(o,id)}}}}}}
  const seen=new Set(),link=nid=>{let g=0;while(g++<200&&!seen.has(nid)){seen.add(nid);const t=this.nodes[nid].town;if(!t||!t.par)return;const id=t.par.get(nid);if(id==null)return;const f=this.edges[id];f.on=true;nid=f.a===nid?f.b:f.a}};
  for(const e of this.edges)if(e.on&&(e.kind==='rue'||e.kind==='route'))for(const nid of[e.a,e.b])link(nid);
  for(const e of this.edges)if(e.on&&e.kind==='rue')e.ever=true;
  this.mkGrid()},
 activate(){if(W.gv>=2)return this.activate2();for(const e of this.edges){if(e.dead){e.on=false;continue}if(e.kind==='route'){e.on=true;continue}const a=this.nodes[e.a],t=a.town;if(!t){e.on=true;continue}const n=townCount(t),R=(n?t.slots[n-1].d*.85:60)+55;
  const b=this.nodes[e.b];e.on=Math.hypot(a.x-t.x,a.z-t.z)<R&&Math.hypot(b.x-t.x,b.z-t.z)<R}
  // les extrémités des routes restent reliées au centre
  for(const e of this.edges)if(e.kind==='route')for(const nid of[e.a,e.b]){let n=this.nodes[nid],t=n.town;if(!t)continue;let g=0;while(g++<30){let best=null,bd=Math.hypot(n.x-t.x,n.z-t.z);for(const id of n.e){const f=this.edges[id];if(f.kind!=='rue')continue;const o=this.nodes[f.a===n.id?f.b:f.a],d=Math.hypot(o.x-t.x,o.z-t.z);if(d<bd){bd=d;best=[f,o]}}if(!best||best[0].on)break;best[0].on=true;n=best[1]}}
  this.mkGrid()},
 mkGrid(){/* refaite seulement quand on la consulte */if(this.grid)this.grid.vieux=true;else this.faireGrille()},
 faireGrille(){const X=Math.ceil(WD.MW/20)+2,Z=Math.ceil(WD.MD/20)+2,N=X*Z;let g=this.grid;if(!g||g.X!==X||g.Z!==Z)g=this.grid={X,Z,st:new Int32Array(N+1),pt:[]};const st=g.st;st.fill(0);let n=0;
  for(const e of this.edges){if(e.cut||!e.on)continue;const P=e.pts;for(let i=0;i<P.length;i++){const q=P[i];let a=(q.x/20)|0,b=(q.z/20)|0;a=a<0?0:a>=X?X-1:a;b=b<0?0:b>=Z?Z-1:b;st[a*Z+b]++;n++}}
  for(let k=1;k<=N;k++)st[k]+=st[k-1];const pt=new Array(n);
  for(const e of this.edges){if(e.cut||!e.on)continue;const P=e.pts;for(let i=0;i<P.length;i++){const q=P[i];let a=(q.x/20)|0,b=(q.z/20)|0;a=a<0?0:a>=X?X-1:a;b=b<0?0:b>=Z?Z-1:b;pt[--st[a*Z+b]]=q}}g.pt=pt;g.vieux=false},
 near(x,z,r){let g=this.grid;if(!g)return false;if(g.vieux){this.faireGrille();g=this.grid}const X=g.X,Z=g.Z,st=g.st,pt=g.pt;let i0=Math.floor((x-r)/20),i1=Math.floor((x+r)/20),j0=Math.floor((z-r)/20),j1=Math.floor((z+r)/20);i0=i0<0?0:i0>=X?X-1:i0;i1=i1<0?0:i1>=X?X-1:i1;j0=j0<0?0:j0>=Z?Z-1:j0;j1=j1<0?0:j1>=Z?Z-1:j1;
  for(let i=i0;i<=i1;i++)for(let k=st[i*Z+j0],f=st[i*Z+j1+1];k<f;k++){const q=pt[k],dx=q.x-x,dz=q.z-z;if(dx<r&&dx>-r&&dz<r&&dz>-r)return true}return false},
 /* profil des ponts : le tablier part au niveau des quais/berges (pas de marche au départ) et ne monte que s'il faut laisser passer les bateaux */
 bridgeProf(){const BG=new Map(),put=(x,z,y)=>{const k=((x/30)|0)*1000+((z/30)|0);let a=BG.get(k);if(!a)BG.set(k,a=[]);a.push({x,z,y})};
  for(const e of this.edges){if(e.dead||!e.pts||e.pts.length<2)continue;const S=[];for(let i=1;i<e.pts.length;i++){const a=e.pts[i-1],b=e.pts[i],n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/2));for(let k=(i===1?0:1);k<=n;k++){const x=a.x+(b.x-a.x)*k/n,z=a.z+(b.z-a.z)*k/n;S.push({x,z,w:W.h0At(x,z)<.5})}}
   for(let i=0;i<S.length;i++){if(!S[i].w)continue;let j=i;while(j+1<S.length&&S[j+1].w)j++;const A=S[Math.max(0,i-1)],B=S[Math.min(S.length-1,j+1)];
    const hA=A.w?Math.max(W.hAt(A.x,A.z),0)+2.4:W.hAt(A.x,A.z)+.14,hB=B.w?Math.max(W.hAt(B.x,B.z),0)+2.4:W.hAt(B.x,B.z)+.14;let wt=0;for(let k=i;k<=j;k++)wt=Math.max(wt,W.hAt(S[k].x,S[k].z),0);const span=(j-i+1)*2,need=span<12?0:wt+2.2,n=j-i+2;/* simple frôlement de berge : pas d'arche */
    for(let k=i-1;k<=j+1;k++){if(k<0||k>=S.length)continue;const t=Math.min(1,Math.max(0,(k-i+1)/n)),base=hA+(hB-hA)*t;put(S[k].x,S[k].z,base+Math.max(0,need-base)*Math.sin(Math.PI*t))}
    i=j}}
  this.bgrid=BG},
 y(x,z){const h0=W.h0At(x,z),off=W.gv>=7?.1:.14;if(W.gv>=7&&typeof PONT!=='undefined'){const tu=typeof TUNP!=='undefined'?TUNP.route(x,z):null;if(tu!=null)return tu+.02;const d=PONT.deckAt(x,z);if(d!=null)return d;const yq=typeof QUAI!=='undefined'?QUAI.ySol(x,z):null;if(yq!=null)return yq+.05;if(h0>=.5)return W.hAt(x,z)+off}/* refonte : la chaussée suit exactement le terrain gravé sous elle */let y=h0<.5?Math.max(W.hAt(x,z)+off,.6):W.hAt(x,z)+off;
  const B=this.bgrid;if(B){const i0=((x-24)/30)|0,i1=((x+24)/30)|0,j0=((z-24)/30)|0,j1=((z+24)/30)|0;let best=null,bd=24;for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const a=B.get(i*1000+j);if(a)for(const c of a){const d=Math.hypot(c.x-x,c.z-z);if(d<bd){bd=d;best=c}}}
   if(best){if(h0<.5&&bd<8)y=Math.max(best.y,W.hAt(x,z)+.14);else if(h0>=.5){const w=1-sstep(2,20,bd);y=Math.max(y,y*(1-w)+best.y*w)}}}
  const g=this.cgrid;
  if(g){const i0=((x-18)/40)|0,i1=((x+18)/40)|0,j0=((z-18)/40)|0,j1=((z+18)/40)|0;let best=null,bd=18;
   for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const a=g.get(i*1000+j);if(a)for(const c of a){const d=Math.hypot(c.x-x,c.z-z);if(d<bd){bd=d;best=c}}}
   if(best){const w=1-sstep(4.5,18,bd);y=Math.max(y,y*(1-w)+best.y*w)}}return y},
 /* point de route le plus proche */
 snap(x,z,r){let best=null,bd=r;for(const e of this.edges){if(e.cut||!e.on)continue;for(let i=0;i<e.pts.length;i++){const q=e.pts[i],d=Math.hypot(q.x-x,q.z-z);if(d<bd){bd=d;best={e,i,s:e.cum[i],x:q.x,z:q.z}}}}return best},
 cutByStations(){let ch=false;for(const e of this.edges){const c=e.pts.some(q=>inStation(q.x,q.z,1));if(c!==e.scut){e.scut=c;e.cut=!!e.dead||e.scut||e.rcut;ch=true}}if(ch)this.mkGrid();return ch},
 /* croisements avec les voies : passages à niveau, ou route supprimée si la voie la recouvre */
 applyTracks(){/* en ville et au village : jamais de route qui traverse les rails (la rue est coupée) ; passages à niveau en campagne */const cr=[],xs=[];let ch=false;
  for(const e of this.edges){let run=0,maxRun=0,hits=[],grp=[];for(let i=0;i<e.pts.length;i++){const q=e.pts[i],s=nearTrackSample(q.x,q.z,6.5);if(s){run++;hits.push(s);grp.push([i,s])}else{if(run)maxRun=Math.max(maxRun,run);run=0}}maxRun=Math.max(maxRun,run);
   if(e.dead)continue;const rc=maxRun>=4||(hits.length>0&&(e.len||0)<260&&hits.some(h=>inTownZone(h.x,h.z)));if(rc!==e.rcut){e.rcut=rc;ch=true}e.cut=e.scut||e.rcut;if(rc)continue;for(const s of hits)cr.push({x:s.x,z:s.z,y:s.y+.4});
   // un passage à niveau par voie croisée
   for(const[i,s]of grp){if(xs.some(x=>x.sg===s.sg&&Math.hypot(x.x-s.x,x.z-s.z)<14))continue;const a=e.pts[Math.max(0,i-1)],b=e.pts[Math.min(e.pts.length-1,i+1)],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1;
    xs.push({x:s.x,z:s.z,y:s.y+.4,sg:s.sg,dx:dx/l,dz:dz/l,tx:s.tx,tz:s.tz,closed:false,arm:0,e:e.id})}}
  this.xings=xs;
  this.cross=cr;const g=new Map();for(const c of cr){const k=((c.x/40)|0)*1000+((c.z/40)|0);let a=g.get(k);if(!a)g.set(k,a=[]);a.push(c)}this.cgrid=g;if(ch)this.mkGrid()},

 at(e,s){s=Math.max(0,Math.min(e.len,s));const C=e.cum;let lo=0,hi=C.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(C[m]<=s)lo=m;else hi=m}const a=e.pts[lo],b=e.pts[hi],k=(s-C[lo])/((C[hi]-C[lo])||1);return{x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k}},
 /* itinéraire entre deux arrêts : polyligne */
 route(A,B){if(A.e===B.e){const e=this.edges[A.e],p=this.part(e,A.s,B.s);p.edges=[e.id];p.eid=p.map(()=>(e.id+1)*(B.s>=A.s?1:-1));return p}
  const ea=this.edges[A.e],eb=this.edges[B.e],N=this.nodes.length,g=new Float64Array(N).fill(Infinity),fr=new Int32Array(N).fill(-1),fe=new Int32Array(N).fill(-1),done=new Uint8Array(N),hp=[];
  const push=(f,i)=>{hp.push([f,i]);hp.sort((x,y)=>x[0]-y[0])};
  g[ea.a]=A.s;push(A.s,ea.a);if(ea.len-A.s<g[ea.b]){g[ea.b]=ea.len-A.s;push(g[ea.b],ea.b)}
  let best=Infinity,bestN=-1;
  while(hp.length){const[f,i]=hp.shift();if(done[i])continue;done[i]=1;if(f>=best)break;
   if(i===eb.a&&f+B.s<best){best=f+B.s;bestN=i}if(i===eb.b&&f+eb.len-B.s<best){best=f+eb.len-B.s;bestN=i}
   for(const eid of this.nodes[i].e){const e=this.edges[eid];if(e.cut||!e.on||e===eb)continue;const o=e.a===i?e.b:e.a,ng=f+e.len;if(ng<g[o]){g[o]=ng;fr[o]=i;fe[o]=eid;push(ng,o)}}}
  if(bestN<0)return null;const chain=[];let k=bestN;while(fe[k]>=0){chain.push([fe[k],k]);k=fr[k]}chain.reverse();
  const startNode=k;let pts=this.part(ea,A.s,startNode===ea.a?0:ea.len);/* rue et sens de chaque point (tracé des lignes côte à côte) */const eid2=pts.map(()=>(ea.id+1)*(startNode===ea.a?-1:1)),aj=(q,e,d)=>{for(const p of q){pts.push(p);eid2.push((e.id+1)*d)}};
  for(const[eid,to]of chain){const e=this.edges[eid];aj(this.part(e,to===e.b?0:e.len,to===e.b?e.len:0).slice(1),e,to===e.b?1:-1)}
  aj(this.part(eb,bestN===eb.a?0:eb.len,B.s).slice(1),eb,bestN===eb.a?1:-1);pts.eid=eid2;pts.edges=[ea.id,...chain.map(c=>c[0]),eb.id];return pts},
 part(e,s0,s1){const out=[this.at(e,s0)];const C=e.cum;if(s0<s1){for(let i=0;i<C.length;i++)if(C[i]>s0&&C[i]<s1)out.push(e.pts[i])}else{for(let i=C.length-1;i>=0;i--)if(C[i]<s0&&C[i]>s1)out.push(e.pts[i])}out.push(this.at(e,s1));return out},
 buildMesh(year){return TACHES.vite(this.meshGen(year))},
 /* tout le pays en une seule tâche, par lots de 24 carreaux, sans recalculer les rues ouvertes entre deux lots */*meshGen(year){yield*this.meshLot(year,true);while(this.reste&&!this.partiel&&!window.POSE_VITE){yield;yield*this.meshLot(year,false)}},
 *meshLot(year,debut){if(debut){if(this.activeGen)yield*this.activeGen();else this.activate();yield}if(!debut);else if(W.gv>=7&&typeof PONT!=='undefined'){const sg=(this.edges.some(RDauto)?1+(year>=1975):0)+':'+(PONT.refaits?PONT.refaits(year):0)+':'+this.edges.filter(e=>!e.dead).length+':'+this.edges.length+':'+(PONT.spans||[]).reduce((h,s)=>(h*31+(this.edges[s.e]&&this.edges[s.e].on?s.e+1:0))>>>0,7);if(sg!==PONT.sig){PONT.sig=sg;if(typeof QUAI!=='undefined')QUAI.tops();yield;PONT.analyse(false);yield;yield*PONT.buildGen();yield;if(typeof QUAI!=='undefined'&&(!QUAI.mesh||QUAI.dirty)){QUAI.build();}}}else this.bridgeProf();{let sg=0;for(const e of this.edges)if(e.av&&e.on)sg=(sg*31+e.id)>>>0;if(sg!==this.avSig){this.avSig=sg;if(typeof SC!=='undefined')SC.treeSrc=null}}
  yield;/* maillage découpé en tuiles de 1 km : on ne reconstruit que les tuiles où quelque chose a changé (fini le gel à chaque construction) */
  const TS=1000,tk=(x,z)=>Math.floor(x/TS)*4096+Math.floor(z/TS),yb=[1910,1925,1950,1960,1975].filter(q=>year>=q).length,sig=new Map(),addS=(k,v)=>{let h=sig.get(k);if(h===undefined)h=7;sig.set(k,(Math.imul(h,1000003)^(v|0))>>>0)};
  for(const t of W.towns)addS(tk(t.x,t.z),t.ti*2+(townCount(t)?1:0));yield;
  {let q=0;for(const e of this.edges){if((++q&4095)===0)yield;if(e.cut||!e.on)continue;const p=e.pts[e.pts.length>>1],K=tk(p.x,p.z);addS(K,e.id);addS(K,e.pts.length*16+(e.kind==='rue'?1:e.kind==='route'?2:3)*2+(e.av?1:0));addS(K,Math.round(e.pts[0].x)*30011+Math.round(e.pts[e.pts.length-1].z))}yield;
  for(const n of this.nodes){if((++q&4095)===0)yield;let v=false;for(const id of n.e)if(!this.edges[id].cut&&this.edges[id].on){v=true;break}if(v)addS(tk(n.x,n.z),-n.id-1)}}
  if(!this.tiles)this.tiles=new Map();const dirtyT=this.dirtyT||new Set();this.dirtyT=new Set();const todo=new Map();
  for(const[k,v]of sig){const sg=yb+'|'+v,T=this.tiles.get(k);if(!T||T.sig!==sg||dirtyT.has(k)){todo.set(k,sg);if(!T)this.tiles.set(k,{sig:'',mesh:null})}}
  /* d'abord les routes autour de la caméra ; le reste du pays vient ensuite, en arrière-plan */{const c=E.cam,L=[...todo.keys()].map(k=>{const i=Math.floor(k/4096),j=k-i*4096;return[Math.hypot((i+.5)*TS-c.tx,(j+.5)*TS-c.tz),k]}).sort((a,b)=>a[0]-b[0]),NB=window.POSE_VITE&&!this.partiel?1e9:this.partiel?36:24;this.reste=Math.max(0,L.length-NB);for(const[,k]of L.slice(NB)){todo.delete(k);if(dirtyT.has(k))this.dirtyT.add(k);const T=this.tiles.get(k);if(T.sig)T.sig='?'}for(const[k,sg]of[...todo]){this.tiles.get(k).sig=sg;todo.set(k,new Geo())}}
  /* seuls les carrefours et les rues proches des carreaux à refaire comptent */const autour=new Set();for(const k of todo.keys())for(const a of[-4096,0,4096])for(const b of[-1,0,1])autour.add(k+a+b);const utile=(x,z)=>autour.has(tk(x,z));
  for(const[k,T]of this.tiles)if(!sig.has(k)&&T.mesh){E.update(T.mesh,new Geo());T.sig='';T.empty=true}
  yield;if(!todo.size)return;let g=null;const at=(x,z)=>{g=todo.get(tk(x,z))||null;return g};
  const tn=E.toon,dirt=C(tn?'#cfa874':'#bfae8c',.5),asph=C(tn?(year<1950?'#8a8d94':year<1975?'#5f6470':'#4a4f5c'):'#6f6e6b',.5),pav=C(tn?'#9b958f':'#a89f90',.5),edgeC=C(tn?'#ffffff':'#d9d2c2'),side=C(tn?'#e6dccb':'#c2baa9',.5),side0=C(tn?'#d8c9ad':'#b3a98f',.5);
  const coreE=e=>{const t=this.nodes[e.a].town,p=e.pts[e.pts.length>>1];return t&&Math.hypot(p.x-t.x,p.z-t.z)<t.Rs*.45};
  /* grille des chaussées : un trottoir ne se dessine jamais sur la chaussée d'une autre rue */
  const CG=20,cgrid=new Map(),RWc=e=>e.av?5.4:e.ru?2.4:e.kind==='rue'?3.6:RDhw(e,3.1);
  let pas=0;for(const e of this.edges){if(e.cut||!e.on||e.dead)continue;{const p=e.pts[e.pts.length>>1],a=e.pts[0],b=e.pts[e.pts.length-1];if(!utile(p.x,p.z)&&!utile(a.x,a.z)&&!utile(b.x,b.z))continue}if(++pas%100===0)yield;const w=RWc(e)+.2;for(let i=1;i<e.pts.length;i++){const a=e.pts[i-1],b=e.pts[i];const x0=Math.floor((Math.min(a.x,b.x)-w)/CG),x1=Math.floor((Math.max(a.x,b.x)+w)/CG),z0=Math.floor((Math.min(a.z,b.z)-w)/CG),z1=Math.floor((Math.max(a.z,b.z)+w)/CG);
   for(let gx=x0;gx<=x1;gx++)for(let gz=z0;gz<=z1;gz++){const k=gx*100000+gz;let L=cgrid.get(k);if(!L)cgrid.set(k,L=[]);L.push(a.x,a.z,b.x,b.z,w,e.id)}}}
  const onRoad=(x,z,eid)=>{const L=cgrid.get(Math.floor(x/CG)*100000+Math.floor(z/CG));if(!L)return false;for(let m=0;m<L.length;m+=6){if(L[m+5]===eid)continue;const ax=L[m],az=L[m+1],bx=L[m+2],bz=L[m+3],w=L[m+4],dx=bx-ax,dz=bz-az,l2=dx*dx+dz*dz||1,f=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/l2)),px=ax+dx*f-x,pz=az+dz*f-z;if(px*px+pz*pz<w*w)return true}return false};
  /* triangle toujours tourné vers le ciel (sinon il paraît sombre) */
  const triUp=(a,b,c,col)=>{const ux=b[0]-a[0],uz=b[2]-a[2],vx=c[0]-a[0],vz=c[2]-a[2];if(uz*vx-ux*vz<0)g.tri(null,a,c,b,col);else g.tri(null,a,b,c,col)};
  /* grand triangle découpé en petits morceaux qui suivent tous le sol (plus de sol qui perce au milieu d'un carrefour ou d'un angle de trottoir) */
  const triFine=(A,B,Cc,dy,col)=>{const L=Math.max(Math.hypot(B.x-A.x,B.z-A.z),Math.hypot(Cc.x-A.x,Cc.z-A.z),Math.hypot(Cc.x-B.x,Cc.z-B.z));let n=1;if(L>5){const yA=this.y(A.x,A.z),yB=this.y(B.x,B.z),yC=this.y(Cc.x,Cc.z),m=(p,q,yp,yq)=>Math.abs(this.y((p.x+q.x)/2,(p.z+q.z)/2)-(yp+yq)/2),dv=Math.max(m(A,B,yA,yB),m(B,Cc,yB,yC),m(A,Cc,yA,yC),Math.abs(this.y((A.x+B.x+Cc.x)/3,(A.z+B.z+Cc.z)/3)-(yA+yB+yC)/3));if(dv>.04)n=Math.min(8,Math.ceil(L/5))}
   const P=(i,j)=>{const u=i/n,v=j/n,x=A.x+(B.x-A.x)*u+(Cc.x-A.x)*v,z=A.z+(B.z-A.z)*u+(Cc.z-A.z)*v;return[x,this.y(x,z)+dy,z]};
   for(let i=0;i<n;i++)for(let j=0;j<n-i;j++){triUp(P(i,j),P(i+1,j),P(i,j+1),col);if(i+j<n-1)triUp(P(i+1,j),P(i+1,j+1),P(i,j+1),col)}};
  const miter=P0=>{const P=[P0[0]];for(let i=1;i<P0.length;i++){const q=P[P.length-1];if(Math.hypot(P0[i].x-q.x,P0[i].z-q.z)>.05)P.push(P0[i])}if(P.length<2)return null;if(W.gv>=7&&P.length>2)RDsimp(this,P);
   const N=[];for(let i=1;i<P.length;i++){const dx=P[i].x-P[i-1].x,dz=P[i].z-P[i-1].z,l=Math.hypot(dx,dz)||1;N.push([-dz/l,dx/l])}
   const O=P.map((p,i)=>{const a=N[Math.max(0,i-1)],c=N[Math.min(N.length-1,i)];let mx=a[0]+c[0],mz=a[1]+c[1];const ml=Math.hypot(mx,mz);if(ml<.3)return[a[0],a[1]];mx/=ml;mz/=ml;const k=1/Math.max(.5,mx*a[0]+mz*a[1]);return[mx*k,mz*k]});return[P,N,O]};
  const band=(P0,w0,w1,dy,col,eid)=>{const M=miter(P0);if(!M)return;const[P,N,O]=M;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],nx=N[i-1][0],nz=N[i-1][1],oa=O[i-1],ob=O[i];
   const L=Math.hypot(b.x-a.x,b.z-a.z),K=Math.max(1,Math.ceil(L/(W.gv>=7?8:1.2)));/* refonte : de près, le trottoir est peint par le sol unique */
   for(const sd of[1,-1]){const p0=w0*sd,p1=w1*sd,wm=(p0+p1)/2;
    // découpe en petits morceaux : on ne retire que ceux qui tombent sur la chaussée d'une autre rue (plus d'encoches visibles)
    const P=(f,p)=>{const ox=oa[0]+(ob[0]-oa[0])*f,oz=oa[1]+(ob[1]-oa[1])*f;return[a.x+(b.x-a.x)*f+ox*p,a.z+(b.z-a.z)*f+oz*p]};
    const emit=(f0,f1)=>{const q0=P(f0,p1),q1=P(f0,p0),q2=P(f1,p0),q3=P(f1,p1);g.quad(null,[q0[0],this.y(q0[0],q0[1])+dy,q0[1]],[q1[0],this.y(q1[0],q1[1])+dy,q1[1]],[q2[0],this.y(q2[0],q2[1])+dy,q2[1]],[q3[0],this.y(q3[0],q3[1])+dy,q3[1]],col)};
    let st=-1;for(let k=0;k<K;k++){const c=P((k+.5)/K,wm),off=onRoad(c[0],c[1],eid);if(!off&&st<0)st=k;if(off&&st>=0){emit(st/K,k/K);st=-1}}if(st>=0)emit(st/K,1)}}};
  const strip=(P0,w,dy,col)=>{/* joints en onglet, hauteur prise à chaque bord (la chaussée suit le sol au lieu de s'y enfoncer d'un côté) */
   const M=miter(P0);if(!M)return;const[P,N,O]=M;
   for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],oa=O[i-1],ob=O[i],L=Math.hypot(b.x-a.x,b.z-a.z);/* découpe seulement si le sol n'est pas plan sur ce tronçon (mémoire) */let K=1;/* loin de la caméra seulement : de près, c'est le sol unique */if(W.gv>=7&&L>6&&PONT.deckAt&&[0,.25,.5,.75,1].some(f=>PONT.deckAt(a.x+(b.x-a.x)*f,a.z+(b.z-a.z)*f)!=null))K=Math.ceil(L/2.2);/* tablier de pont : morceaux courts */if(K===1&&L>5&&!(W.gv>=7)){const ya=this.y(a.x,a.z),yb=this.y(b.x,b.z),mx=(a.x+b.x)/2,mz=(a.z+b.z)/2,nx=(oa[0]+ob[0])/2*w,nz=(oa[1]+ob[1])/2*w;const dv=Math.max(Math.abs(this.y(mx,mz)-(ya+yb)/2),Math.abs(this.y(mx+nx,mz+nz)-(this.y(a.x+oa[0]*w,a.z+oa[1]*w)+this.y(b.x+ob[0]*w,b.z+ob[1]*w))/2),Math.abs(this.y(mx-nx,mz-nz)-(this.y(a.x-oa[0]*w,a.z-oa[1]*w)+this.y(b.x-ob[0]*w,b.z-ob[1]*w))/2));if(dv>.04)K=Math.min(4,Math.ceil(L/4))}
    for(let k=0;k<K;k++){const f0=k/K,f1=(k+1)/K,pt=(f,sd)=>{const ox=oa[0]+(ob[0]-oa[0])*f,oz=oa[1]+(ob[1]-oa[1])*f,cx=a.x+(b.x-a.x)*f,cz=a.z+(b.z-a.z)*f,x=cx+ox*w*sd,z=cz+oz*w*sd,yc=this.y(cx,cz);/* dévers limité : la chaussée ne plonge pas dans la berge */return[x,(W.gv>=7?this.y(x,z):Math.min(yc+.6,Math.max(yc-.25,this.y(x,z))))+dy,z]};
     g.quad(null,pt(f0,1),pt(f0,-1),pt(f1,-1),pt(f1,1),col)}}};
  // places centrales pavées
  for(const t of W.towns){if(!at(t.x,t.z))continue;if(!townCount(t)||t.pf)continue;const rr=(TOWN_PLAN[t.tier].r0)-1,y=W.hAt(t.x,t.z)+.03,N=28;for(let k=0;k<N;k++){const a0=k/N*6.2832,a1=(k+1)/N*6.2832;
   g.tri(null,[t.x,y,t.z],[t.x+Math.cos(a1)*rr,W.hAt(t.x+Math.cos(a1)*rr,t.z+Math.sin(a1)*rr)+.03,t.z+Math.sin(a1)*rr],[t.x+Math.cos(a0)*rr,W.hAt(t.x+Math.cos(a0)*rr,t.z+Math.sin(a0)*rr)+.03,t.z+Math.sin(a0)*rr],year<1910?side0:side)}}
  /* ---- carrefours : vraie géométrie. Chaque rue s'arrête à l'entrée du carrefour ; la chaussée du carrefour et
     les angles de trottoir sont calculés à partir des bords réels des rues (plus de disques qui débordent) ---- */
  const live=e=>e&&e.on&&!e.cut&&!e.dead,RW=e=>e.av?5.4:e.ru?2.4:e.kind==='rue'?3.6:RDhw(e,3.1),SW=e=>e.kind==='rue'?RW(e)+(e.av?2.2:1.6):RW(e);
  if(this.trimE!==this.edges){this.trimE=this.edges;this.trim=null}const trim=new Map(this.trim||[]),JN=[];
  for(const n of this.nodes){if(!utile(n.x,n.z)&&!n.e.some(id=>{const p=this.edges[id].pts,m=p[p.length>>1];return utile(m.x,m.z)}))continue;const es=n.e.map(id=>this.edges[id]).filter(live);if(!es.length)continue;if(++pas%40===0)yield;const A=[];
   for(const e of es){const P=this.nodes[e.a]===n?e.pts:e.pts.slice().reverse();let q=P[1],acc=0;for(let i=1;i<P.length;i++){acc+=Math.hypot(P[i].x-P[i-1].x,P[i].z-P[i-1].z);q=P[i];if(acc>5)break}
    const dx=q.x-n.x,dz=q.z-n.z,l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l;A.push({e,ux,uz,lx:-uz,lz:ux,w:RW(e),s:SW(e),a:Math.atan2(uz,ux),end:this.nodes[e.a]===n?0:1,t:0})}
   A.sort((p,q)=>p.a-q.a);const C=[];
   const cross=(p,q,wp,wq)=>{/* bord gauche de p (décalé de wp) ∩ bord droit de q (décalé de wq) */const cr=p.ux*q.uz-p.uz*q.ux;
     if(A.length<2||cr<.26){const bx=p.lx-q.lx,bz=p.lz-q.lz,bl=Math.hypot(bx,bz)||1,ww=(wp+wq)/2;return{x:n.x+bx/bl*ww,z:n.z+bz/bl*ww,a:Math.max(0,(p.lx*wp)*0),b:0,par:true}}
     const rx=(-q.lx*wq)-(p.lx*wp),rz=(-q.lz*wq)-(p.lz*wp),a=(rx*q.uz-rz*q.ux)/cr,b=(rx*p.uz-rz*p.ux)/cr;const far=a>60||b>60,aa=Math.min(Math.max(a,0),60),bb=Math.min(Math.max(b,0),60);
     return{x:n.x+p.lx*wp+p.ux*aa,z:n.z+p.lz*wp+p.uz*aa,a:aa,b:bb,far}};
   for(let i=0;i<A.length;i++){const p=A[i],q=A[(i+1)%A.length];if(A.length===1)break;const ci=cross(p,q,p.w,q.w),co=cross(p,q,p.s,q.s);
    /* arrondi de bordure : rayon fixe, tangent aux deux bords (congé circulaire) */
    let fr=0,ft=0;const dot=Math.max(-1,Math.min(1,p.ux*q.ux+p.uz*q.uz)),th=Math.acos(dot);if(!ci.par&&!ci.far&&th>.2&&th<2.9){const R0=(p.e.av||q.e.av)?6.5:p.e.kind==='rue'&&q.e.kind==='rue'?4.5:5.5;ft=Math.min(R0/Math.tan(th/2),12);fr=ft*Math.tan(th/2)}
    C.push({ci,co,p,q,fr,ft,th});p.t=Math.max(p.t,co.a,ci.a+ft);q.t=Math.max(q.t,co.b,ci.b+ft)}
   for(const p of A){p.t=A.length>1?Math.min(p.t+.4,Math.max(2,(p.e.len||20)*.48)):0;trim.set(p.e.id*2+p.end,p.t)}
   JN.push({n,A,C})}
  this.trim=trim;this.JN=JN;
  const cut=(P,t0,t1)=>{const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i].x-P[i-1].x,P[i].z-P[i-1].z));const T=L[L.length-1];if(T-t0-t1<1)return null;
   const pt=s2=>{let i=1;while(i<P.length-1&&L[i]<s2)i++;const f=(s2-L[i-1])/((L[i]-L[i-1])||1);return{x:P[i-1].x+(P[i].x-P[i-1].x)*f,z:P[i-1].z+(P[i].z-P[i-1].z)*f}};
   const out=[pt(t0)];for(let i=1;i<P.length-1;i++)if(L[i]>t0&&L[i]<T-t1)out.push(P[i]);out.push(pt(T-t1));return out};
  for(const J of JN){const n=J.n;if(!at(n.x,n.z)||J.A.length<2&&!J.A.length)continue;if(++pas%3===0)yield;at(n.x,n.z);const yN=k=>this.y(k.x,k.z);
   const town=!!n.town,rueN=J.A.some(p=>p.e.kind==='rue'),old=year<1910||(tn&&year<1950&&n.town&&Math.hypot(n.x-n.town.x,n.z-n.town.z)<n.town.Rs*.45);
   const roadC=old?pav:(tn&&year<1925&&!n.town)?dirt:asph,sideC=year<1910?side0:side,curbC=C(year<1910?'#b9ab90':'#c9c0b0',.5);
   if(J.A.length===1){const p=J.A[0],y=yN(n)+.04,N=16;for(let k=0;k<N;k++){const a0=k/N*6.2832,a1=(k+1)/N*6.2832;g.tri(null,[n.x,y,n.z],[n.x+Math.cos(a1)*p.w,y,n.z+Math.sin(a1)*p.w],[n.x+Math.cos(a0)*p.w,y,n.z+Math.sin(a0)*p.w],roadC)}continue}
   // arc de bordure de chaque angle : T1 (sur le bord de p) → T2 (sur le bord de q)
   const arcOf=c=>{const I=c.ci;if(!c.ft)return[{x:I.x,z:I.z}];const p=c.p,q=c.q,T1={x:I.x+p.ux*c.ft,z:I.z+p.uz*c.ft},T2={x:I.x+q.ux*c.ft,z:I.z+q.uz*c.ft};
    let bx=p.ux+q.ux,bz=p.uz+q.uz;const bl=Math.hypot(bx,bz)||1;bx/=bl;bz/=bl;const dC=c.fr/Math.sin(c.th/2),O={x:I.x+bx*dC,z:I.z+bz*dC};
    let a0=Math.atan2(T1.z-O.z,T1.x-O.x),a1=Math.atan2(T2.z-O.z,T2.x-O.x),da=a1-a0;while(da>Math.PI)da-=6.2832;while(da<-Math.PI)da+=6.2832;const N=Math.max(3,Math.ceil(Math.abs(da)/.2)),out=[];
    for(let k=0;k<=N;k++){const a=a0+da*k/N;out.push({x:O.x+Math.cos(a)*c.fr,z:O.z+Math.sin(a)*c.fr})}return out};
   const ARC=J.C.map(arcOf);
   // chaussée du carrefour : bouches des rues + arrondis des angles, en éventail depuis le centre (même hauteur que la chaussée : plus de trait au raccord)
   const ring=[];for(let i=0;i<J.A.length;i++){const p=J.A[i],mx=n.x+p.ux*p.t,mz=n.z+p.uz*p.t;ring.push({x:mx-p.lx*p.w,z:mz-p.lz*p.w},{x:mx+p.lx*p.w,z:mz+p.lz*p.w});for(const v of ARC[i])ring.push(v)}
   {const T=earcut2(ring);if(T){for(const[i0,i1,i2]of T)triFine(ring[i0],ring[i1],ring[i2],.04,roadC)}
    else{const yc=yN(n)+.04;for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length];g.tri(null,[n.x,yc,n.z],[b.x,yN(b)+.04,b.z],[a.x,yN(a)+.04,a.z],roadC)}}}
   // angles de trottoir (et bordure) entre deux rues voisines
   if(town&&rueN)for(const c of J.C){const p=c.p,q=c.q;if(p.s<=p.w&&q.s<=q.w)continue;if(c.ci.far||c.co.far)continue;const pm={x:n.x+p.ux*p.t,z:n.z+p.uz*p.t},qm={x:n.x+q.ux*q.t,z:n.z+q.uz*q.t};
    const P1={x:pm.x+p.lx*p.w,z:pm.z+p.lz*p.w},P2={x:pm.x+p.lx*p.s,z:pm.z+p.lz*p.s},Q2={x:qm.x-q.lx*q.s,z:qm.z-q.lz*q.s},Q1={x:qm.x-q.lx*q.w,z:qm.z-q.lz*q.w},O=c.co,I=c.ci;
    {let bad=false;for(const v of[O,P2,Q2,{x:(I.x+O.x)/2,z:(I.z+O.z)/2}]){const L=cgrid.get(Math.floor(v.x/CG)*100000+Math.floor(v.z/CG));if(L)for(let m=0;m<L.length;m+=6){const id=L[m+5];if(id===p.e.id||id===q.e.id)continue;const ax=L[m],az=L[m+1],bx=L[m+2],bz=L[m+3],w=L[m+4],dx=bx-ax,dz=bz-az,l2=dx*dx+dz*dz||1,f=Math.max(0,Math.min(1,((v.x-ax)*dx+(v.z-az)*dz)/l2)),px=ax+dx*f-v.x,pz=az+dz*f-v.z;if(px*px+pz*pz<(w-.6)*(w-.6)){bad=true;break}}if(bad)break}if(bad)continue}
    const arc=ARC[J.C.indexOf(c)],curb=[P1,...arc,Q1],poly=[P2,...curb,Q2];for(let i=0;i<poly.length-1;i++)triFine(O,poly[i],poly[i+1],.015,sideC)
    // bordure qui suit l'arrondi
    strip(curb,.18,.03,curbC)}
   // passages piétons à l'entrée de chaque rue de ville (dès 1925)
   if(tn&&town&&J.A.length>=3&&year>=1925)for(const p of J.A){if(p.e.kind!=='rue'||(p.e.len||0)<p.t+8||(p.e.ped&&year>=1975))continue;const d0=p.t+1.6,cx=n.x+p.ux*d0,cz=n.z+p.uz*d0,yy=this.y(cx,cz)+.085,ux=p.ux,uz=p.uz,nx=p.lx,nz=p.lz,we=p.w;
    for(let k=-we+.45;k<we-.3;k+=1.05)g.quad(null,[cx+nx*k-ux*1.1,yy,cz+nz*k-uz*1.1],[cx+nx*(k+.55)-ux*1.1,yy,cz+nz*(k+.55)-uz*1.1],[cx+nx*(k+.55)+ux*1.1,yy,cz+nz*(k+.55)+uz*1.1],[cx+nx*k+ux*1.1,yy,cz+nz*k+uz*1.1],edgeC)}}
  const PEDC=C('#dcc59a',.5);
  for(const e of this.edges){if(e.cut||!e.on)continue;{const p=e.pts[e.pts.length>>1];if(!at(p.x,p.z))continue;PONT.ici=-1;if(++pas%3===0)yield;at(p.x,p.z);PONT.ici=e.id}const col=(e.ped&&year>=1975)?PEDC:year<1910?(e.kind==='rue'?pav:dirt):(tn&&year<1950&&e.kind==='rue'&&coreE(e))?pav:((tn&&year<1925&&e.kind==='route')||(e.rank===3&&year<1950))?dirt:asph,w=e.av?5.4:e.ru?2.4:e.kind==='rue'?3.6:RDhw(e,3.1);const t0=trim.get(e.id*2)||0,t1=trim.get(e.id*2+1)||0;let P=cut(e.pts,t0,t1),short=false;if(!P){P=e.pts;short=true}/* rue plus courte que ses carrefours : on garde la chaussée */const PM=cut(e.pts,t0+(t0>0?4:0),t1+(t1>0?4:0));
   if(e.kind==='rue'&&!short){band(P,w-.1,w+(e.av?2.2:1.6),.015,year<1910?side0:side,e.id);if(tn&&!(W.gv>=7))band(P,w-.05,w+.32,.03,C(year<1910?'#b9ab90':'#c9c0b0',.5),e.id)}/* trottoirs et bordures, coupés là où passe une autre rue */
   if(e.kind==='rue'&&(e.av||e.main||!W.towns[0].pf||RD.nodes[e.a].town!==W.towns[0])){let acc=e.id*7%30,sd=1;const LC=C('#fff2b3'),PC=C('#2d3033');for(let i=1;i<P.length;i++){const q0=P[i-1],q1=P[i],L=Math.hypot(q1.x-q0.x,q1.z-q0.z)||1;acc+=L;if(acc<(e.av?24:34))continue;acc=0;sd=-sd;const nx=-(q1.z-q0.z)/L,nz=(q1.x-q0.x)/L,x=q1.x+nx*sd*(w+1.25),z=q1.z+nz*sd*(w+1.25),y=this.y(q1.x,q1.z);
    g.cyl(null,x,y,z,.08,.06,4.3,4,PC);g.box(null,x,y+4.1,z,.5,.6,.5,LC)}}
   if(e.kind==='route'&&!short)band(P,w-.15,w+1.15,.012,year<1925?C('#bfb48f',.5):C('#b9b493',.5),e.id);/* accotements */
   strip(P,w,.04,col);
   if(e.kind==='route'&&!short&&W.gv>=7){/* 5.7 : à flanc de colline, muret arrondi côté vide et mur de soutènement côté montagne */const q0=P[P.length>>1],SX=C7.region&&/azu|mon|alp|pro/.test(C7.region(q0.x,q0.z)),MU=C(SX?'#d9c7a4':'#cbbf9f'),MC=C(SX?'#ebdcbc':'#ddd2b4'),MD=C(SX?'#bda983':'#b0a484');const O=[];for(let i=0;i<P.length;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],l=Math.hypot(b.x-a.x,b.z-a.z)||1,nx=-(b.z-a.z)/l,nz=(b.x-a.x)/l,q=P[i],y=this.y(q.x,q.z),o={x:q.x,z:q.z,nx,nz,y,v:[0,0],m:[0,0]};const dk=PONT.deckAt(q.x,q.z)!=null||PONT.tunAt(q.x,q.z);if(!dk)for(const k of[0,1]){const sd=k?1:-1,X=d=>[q.x+nx*sd*d,q.z+nz*sd*d];if(onRoad(...X(w+1.4),e.id)||onRoad(...X(w+3.2),e.id)||onRoad(...X(w+6),e.id)){(o.non=o.non||[])[k]=1;continue}const h1=W.hAt(...X(w+4.5)),h2=W.hAt(...X(w+2.8));if(y-h1>1.9)o.v[k]=1;else if(h2-y>1.1)o.m[k]=Math.min(2.6,h2-y+.35)}O.push(o)}
    /* jamais de bout de mur isolé : les trous courts sont comblés, les morceaux de moins de 34 m retirés */for(const c of['v','m'])for(const k of[0,1])for(const vise of[0,1])for(let i=0;i<O.length;){const u=!!O[i][c][k];let j=i,d=0;while(j+1<O.length&&!!O[j+1][c][k]===u){j++;d+=Math.hypot(O[j].x-O[j-1].x,O[j].z-O[j-1].z)}if(!vise&&!u&&i>0&&j<O.length-1&&d<22&&!O.slice(i,j+1).some(o=>o.non&&o.non[k]))for(let q=i;q<=j;q++)O[q][c][k]=c==='v'?1:.9;if(vise&&u&&d<34)for(let q=i;q<=j;q++)O[q][c][k]=0;i=j+1}
    for(let i=1;i<O.length;i++){const a=O[i-1],b=O[i],l=Math.hypot(b.x-a.x,b.z-a.z);if(l<.4||l>40)continue;for(const k of[0,1]){const sd=k?1:-1,V=a.v[k]&&b.v[k],M=a.m[k]&&b.m[k];if(!V&&!M)continue;const n=Math.max(1,Math.ceil(l/9));for(let c=0;c<n;c++){const L=(f,d,h)=>{const nx=a.nx+(b.nx-a.nx)*f,nz=a.nz+(b.nz-a.nz)*f,x=a.x+(b.x-a.x)*f+nx*sd*d,z=a.z+(b.z-a.z)*f+nz*sd*d;return[x,a.y+(b.y-a.y)*f+h,z]},f0=c/n,f1=(c+1)/n,D=V?w+1.05:w+1.35,ep=V?.42:.5,H0=V?.72:a.m[k]+(b.m[k]-a.m[k])*f0,H1=V?.72:a.m[k]+(b.m[k]-a.m[k])*f1,quad=(p,q,r,s,c)=>sd>0?g.quad(null,p,q,r,s,c):g.quad(null,s,r,q,p,c);
      quad(L(f0,D,-.7),L(f0,D,H0),L(f1,D,H1),L(f1,D,-.7),MU);quad(L(f0,D,H0),L(f0,D+ep*.3,H0+.16),L(f1,D+ep*.3,H1+.16),L(f1,D,H1),MC);quad(L(f0,D+ep*.3,H0+.16),L(f0,D+ep*.7,H0+.16),L(f1,D+ep*.7,H1+.16),L(f1,D+ep*.3,H1+.16),MC);quad(L(f0,D+ep*.7,H0+.16),L(f0,D+ep,H0),L(f1,D+ep,H1),L(f1,D+ep*.7,H1+.16),MC);if(V)quad(L(f0,D+ep,H0),L(f0,D+ep,-2.4),L(f1,D+ep,-2.4),L(f1,D+ep,H1),MD)}}}}
   if(e.kind==='route'&&year>=1960&&col===asph&&PM){/* lignes de rive discontinues */for(const sd of[-1,1]){let acc=0;for(let i=1;i<PM.length;i++){const a=PM[i-1],b=PM[i],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l,nx=-uz*sd,nz=ux*sd;for(let q=0;q<l;q+=1){acc+=1;if(acc%6.5>3)continue;const x=a.x+ux*q+nx*(w-.4),z=a.z+uz*q+nz*(w-.4),y=this.y(x,z)+.07;g.quad(null,[x-nx*.09,y,z-nz*.09],[x+nx*.09,y,z+nz*.09],[x+nx*.09+ux,y,z+nz*.09+uz],[x-nx*.09+ux,y,z-nz*.09+uz],edgeC)}}}}
   if(tn&&e.av&&year>=1950&&col===asph&&PM){let acc=0;for(let i=1;i<PM.length;i++){const a=PM[i-1],b=PM[i],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l,nx=-uz,nz=ux;for(let q=0;q<l;q+=5.5){acc+=5.5;if(acc<14)continue;const x=a.x+ux*q,z=a.z+uz*q,y=this.y(x,z)+.08;for(const sd of[1,-1]){const o=w-2.3;g.quad(null,[x+nx*sd*o-ux*.07,y,z+nz*sd*o-uz*.07],[x+nx*sd*(o+2.1)-ux*.07,y,z+nz*sd*(o+2.1)-uz*.07],[x+nx*sd*(o+2.1)+ux*.07,y,z+nz*sd*(o+2.1)+uz*.07],[x+nx*sd*o+ux*.07,y,z+nz*sd*o+uz*.07],edgeC)}}}}/* places de stationnement */
   if(tn&&col===asph){const dash=(year>=1950&&(e.kind==='route'||e.av))||(year>=1975&&e.kind==='rue');let acc=0;
    if(RDauto(e)&&PM){/* autoroute : terre-plein, glissières, deux voies de chaque côté */const GL=C('#d5d9dc'),HE=C('#6fa64a');let ac=0;for(let i=1;i<PM.length;i++){const a=PM[i-1],b=PM[i],l=Math.hypot(b.x-a.x,b.z-a.z)||1,ux=(b.x-a.x)/l,uz=(b.z-a.z)/l,nx=-uz,nz=ux,ya=this.y(a.x,a.z)+.06,yb=this.y(b.x,b.z)+.06,Q=(p,y,o,h)=>[p.x+nx*o,y+h,p.z+nz*o];g.quad(null,Q(a,ya,.55,.16),Q(a,ya,-.55,.16),Q(b,yb,-.55,.16),Q(b,yb,.55,.16),HE);for(const sd of[1,-1]){g.quad(null,Q(a,ya,sd*.6,.75),Q(b,yb,sd*.6,.75),Q(b,yb,sd*.6,.4),Q(a,ya,sd*.6,.4),GL);g.quad(null,Q(a,ya,sd*.6,.4),Q(b,yb,sd*.6,.4),Q(b,yb,sd*.6,.75),Q(a,ya,sd*.6,.75),GL);for(let s=0;s<l;s+=1.5){const v=ac+s;if(v%9>4.5)continue;const f=s/l,x=a.x+(b.x-a.x)*f+nx*sd*3.2,z=a.z+(b.z-a.z)*f+nz*sd*3.2,y=this.y(x,z)+.07;g.quad(null,[x-nx*.11,y,z-nz*.11],[x+nx*.11,y,z+nz*.11],[x+nx*.11+ux*1.5,y,z+nz*.11+uz*1.5],[x-nx*.11+ux*1.5,y,z-nz*.11+uz*1.5],edgeC)}}ac+=l}}
    else if(dash&&PM)for(let i=1;i<PM.length;i++){const a=PM[i-1],b=PM[i],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1,nx=-dz/l,nz=dx/l;for(let s=0;s<l;s+=1.5){acc+=1.5;if(acc%9>4.5)continue;const x=a.x+dx/l*s,z=a.z+dz/l*s,y=this.y(x,z)+.07;
      g.quad(null,[x-nx*.13,y,z-nz*.13],[x+nx*.13,y,z+nz*.13],[x+nx*.13+dx/l*1.5,y,z+nz*.13+dz/l*1.5],[x-nx*.13+dx/l*1.5,y,z-nz*.13+dz/l*1.5],edgeC)}}
    if(false)for(const end of[0,1]){const i=end?P.length-1:0,j=end?P.length-2:1,a=P[i],b=P[j],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l,nx=-uz,nz=ux,cx=a.x+ux*7,cz=a.z+uz*7,y=this.y(cx,cz)+.075;
     for(let k=-w+.5;k<w-.3;k+=1.1)g.quad(null,[cx+nx*k-ux*1.2,y,cz+nz*k-uz*1.2],[cx+nx*(k+.55)-ux*1.2,y,cz+nz*(k+.55)-uz*1.2],[cx+nx*(k+.55)+ux*1.2,y,cz+nz*(k+.55)+uz*1.2],[cx+nx*k+ux*1.2,y,cz+nz*k+uz*1.2],edgeC)}}
   for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1,nx=-dz/l,nz=dx/l,ya=this.y(a.x,a.z)+.06,yb=this.y(b.x,b.z)+.06;
    if(W.gv<7&&(W.h0At(a.x,a.z)<.5||W.h0At(b.x,b.z)<.5)){const SC=C(tn?'#d8ccb4':'#9d978b'),SD=C(tn?'#b9ab92':'#8a8478');
     // pont : tablier épais, parapets et piles en pierre
     for(const sd of[1,-1]){const o=w+.35;g.quad(null,[a.x+nx*w*sd,ya,a.z+nz*w*sd],[b.x+nx*w*sd,yb,b.z+nz*w*sd],[b.x+nx*w*sd,yb-1.4,b.z+nz*w*sd],[a.x+nx*w*sd,ya-1.4,a.z+nz*w*sd],SD);
      g.quad(null,[a.x+nx*o*sd,ya+.95,a.z+nz*o*sd],[b.x+nx*o*sd,yb+.95,b.z+nz*o*sd],[b.x+nx*o*sd,yb-.05,b.z+nz*o*sd],[a.x+nx*o*sd,ya-.05,a.z+nz*o*sd],SC);
      g.quad(null,[a.x+nx*(o-.35)*sd,ya+.95,a.z+nz*(o-.35)*sd],[b.x+nx*(o-.35)*sd,yb+.95,b.z+nz*(o-.35)*sd],[b.x+nx*o*sd,yb+.95,b.z+nz*o*sd],[a.x+nx*o*sd,ya+.95,a.z+nz*o*sd],SC)}
     g.quad(null,[a.x+nx*w,ya-1.4,a.z+nz*w],[b.x+nx*w,yb-1.4,b.z+nz*w],[b.x-nx*w,yb-1.4,b.z-nz*w],[a.x-nx*w,ya-1.4,a.z-nz*w],SD);
     e.bacc=(e.bacc||0)+l;if(e.bacc>22&&W.h0At(b.x,b.z)<.2){e.bacc=0;const bed=Math.min(W.hAt(b.x,b.z),-1),hh=yb-1.4-bed;if(hh>.5)g.box(M4.trs(b.x,bed,b.z,-Math.atan2(dz,dx),1,1,1),0,0,0,1.8,hh,w*2+1.2,SD)}}
    else if(year>=1910&&(e.kind==='route'||e.av)&&i%3===0)g.quad(null,[a.x+dx/l*.2-nx*.08,ya,a.z+dz/l*.2-nz*.08],[a.x+dx/l*.2+nx*.08,ya,a.z+dz/l*.2+nz*.08],[a.x+dx/l*3.5+nx*.08,ya,a.z+dz/l*3.5+nz*.08],[a.x+dx/l*3.5-nx*.08,ya,a.z+dz/l*3.5-nz*.08],edgeC)}}
  PONT.ici=-1;for(const[k,G2]of todo){yield;const T=this.tiles.get(k);T.empty=!G2.i.length;if(W.gv>=7&&PONT.deckAt){/* sur un pont, la chaussée reste une vraie surface */for(let q=0;q<G2.i.length;q+=3){const i0=G2.i[q],i1=G2.i[q+1],i2=G2.i[q+2];if(G2.c[i0*4+3]!==.5&&G2.c[i1*4+3]!==.5&&G2.c[i2*4+3]!==.5)continue;/* sommets partagés entre deux triangles */const mx=(G2.p[i0*3]+G2.p[i1*3]+G2.p[i2*3])/3,mz=(G2.p[i0*3+2]+G2.p[i1*3+2]+G2.p[i2*3+2])/3;if((PONT.deckAt(mx,mz)!=null||[i0,i1,i2].some(v=>PONT.deckAt(G2.p[v*3],G2.p[v*3+2])!=null))&&!PONT.tunAt(mx,mz)&&!(typeof TUNP!=='undefined'&&TUNP.devant(mx,mz)))for(const v of[i0,i1,i2])G2.c[v*4+3]=1}}if(T.mesh)E.update(T.mesh,G2);else T.mesh=E.mesh(G2,true)}
  this.mesh=null;for(const T of this.tiles.values())if(T.mesh&&!T.empty){this.mesh=this.mesh||T.mesh}}
};
/* découpe de la chaussée : morceaux de 3 m, 1,5 m dans les fortes pentes (elle épouse alors le relief) */
/* retire les points inutiles d'une rue droite et régulière (écart de moins de 20 cm en plan et en hauteur) */
function RDsimp(R,P){const Y=P.map(p=>R.y(p.x,p.z)),keep=new Uint8Array(P.length);keep[0]=keep[P.length-1]=1;const st=[[0,P.length-1]];while(st.length){const[a,b]=st.pop();if(b-a<2)continue;const A=P[a],B=P[b],dx=B.x-A.x,dz=B.z-A.z,l=Math.hypot(dx,dz)||1;let w=0,wi=-1;for(let i=a+1;i<b;i++){const px=P[i].x-A.x,pz=P[i].z-A.z,f=(px*dx+pz*dz)/(l*l),d=Math.max(Math.abs(px*dz-pz*dx)/l,Math.abs(Y[i]-(Y[a]+(Y[b]-Y[a])*f))*.8);if(d>w){w=d;wi=i}}if(w>.2||l>60){const m=w>.2?wi:(a+b)>>1;keep[m]=1;st.push([a,m],[m,b])}}
 let n=0;for(let i=0;i<P.length;i++)if(keep[i])P[n++]=P[i];P.length=n}
function RDpieces(R,a,b,L){const g=Math.abs(R.y(b.x,b.z)-R.y(a.x,a.z))/(L||1);return Math.max(1,Math.ceil(L/(g>.08?1.5:3)))}
/* ---------- arrêts et bus ---------- */
function stopName(x,z){let t=W.towns[0],bd=1e9;for(const o of W.towns){const d=Math.hypot(o.x-x,o.z-z);if(d<bd){bd=d;t=o}}let suf;
 const m=W.marks.find(m=>Math.hypot(m.x-x,m.z-z)<90);if(m)suf={notredame:'Notre-Dame',cathedrale:'Cathédrale',eglise:'Église',chapelle:'Chapelle',mairie:'Mairie',beffroi:'Beffroi',halle:'Halle',chateau_eau:'Château d’eau',moulin:'Moulin',chateau:'Château',phare:'Phare',tour_fer:'Tour Eiffel',arc:'Étoile',kiosque:'Kiosque',fontaine:'Fontaine',statue:'Statue',theatre:'Théâtre',marche:'Marché',grande_roue:'Grande roue',arenes:'Arènes',abbaye:'Abbaye',ecole:'École',poste:'Poste',cinema:'Cinéma',jardin:'Jardin',jardin2:'Square',basilique:'Sacré-Cœur',opera:'Opéra'}[m.type]||'Centre';
 else if(bd<t.Rs*.3)suf='Centre';else if(bd>t.Rs*1.2)suf='Route';else{const dx=x-t.x,dz=z-t.z;suf=Math.abs(dx)>Math.abs(dz)?(dx>0?'Est':'Ouest'):(dz>0?'Sud':'Nord')}
 let base=t.name+' · '+suf,n=base,k=2;const names=[...RD.stops.values()].map(s=>s.name);while(names.includes(n))n=base+' '+k++;return n}
function placeStop(sn){{/* jamais dans un carrefour : glisse le long de la rue */const e0=sn.e,t0=(RD.trim&&RD.trim.get(e0.id*2))||0,t1=(RD.trim&&RD.trim.get(e0.id*2+1))||0,lo=t0+8,hi=e0.len-t1-8,s2=hi<lo?e0.len/2:Math.max(lo,Math.min(hi,sn.s));if(Math.abs(s2-sn.s)>.5){const q=RD.at(e0,s2);sn={...sn,s:s2,x:q.x,z:q.z,i:Math.max(1,e0.cum.findIndex(c=>c>=s2))}}}
 const e=sn.e,i=Math.max(1,Math.min(e.pts.length-1,sn.i)),a=e.pts[i-1],b=e.pts[i],ang=Math.atan2(b.z-a.z,b.x-a.x);
 const st={id:G.nid++,bus:true,e:e.id,s:sn.s,x:sn.x,z:sn.z,ang,name:stopName(sn.x,sn.z),cargo:{},served:false,towns:[],inds:[],n:1};RD.stops.set(st.id,st);stopCatch(st);return st}
function stopCatch(st){st.towns=[];W.towns.forEach((t,k)=>{if(Math.hypot(t.x-st.x,t.z-st.z)<t.Rs+90)st.towns.push(k)});st.inds=[];W.inds.forEach((d,k)=>{if(Math.hypot(d.x-st.x,d.z-st.z)<230)st.inds.push(k)})}
function anyStop(id){return TK.sts.get(id)||RD.stops.get(id)}
function busInfo(id){return RVEHI[id]}
function buyBus(line,id,liv){liv=liv||G.co.color;const v=RVEHI[id],st=RD.stops.get(line.stops[0]);if(!st)return'Ligne sans arrêt';if(G.money<v.p)return'Fonds insuffisants';
 const vm=vMode(v),pre={route:v.cg?'Camion ':'Bus ',eau:'Bateau ',metro:'Rame '}[vm],b={id:G.nid++,bus:true,name:pre+(G.buses.filter(o=>vMode(RVEHI[o.v])===vm&&!!RVEHI[o.v].cg===!!v.cg).length+1),line:line.id,v:id,liv,k:1%line.stops.length,st:'dwell',t:3+Math.random()*4,sp:0,F:0,path:null,cargo:{c:null,q:0,from:0,t0:0},py:0,ply:0,built:year(),cur:st.id};
 spend(v.p,'buy');G.buses.push(b);for(const s of line.stops){const o=RD.stops.get(s);if(o)o.served=true}return b}
function busDepart(b){const line=lineGet(b.line);if(!line||line.stops.length<2){b.st='nopath';b.msg='Ligne incomplète';b.t=3;return}
 b.k%=line.stops.length;const A=stopGet(b.cur),B=stopGet(line.stops[b.k]);if(!A||!B){b.st='nopath';b.msg='Arrêt supprimé';b.t=3;return}
 const vm=vMode(RVEHI[b.v]);let P;
 if(vm==='route'){const pts=RD.trajet?RD.trajet(line,A,B):RD.route(A,B);if(!pts||pts.length<2){b.st='nopath';b.msg='Pas de route vers '+B.name;b.t=4;return}
  // décalage à droite
  P=[];for(let i=0;i<pts.length;i++){const a=pts[Math.max(0,i-1)],c=pts[Math.min(pts.length-1,i+1)],dx=c.x-a.x,dz=c.z-a.z,l=Math.hypot(dx,dz)||1;P.push({x:pts[i].x-dz/l*1.7,z:pts[i].z+dx/l*1.7})}}
 else if(vm==='eau'){P=waterRoute(A,B);if(!P||P.length<2){b.st='nopath';b.msg='Pas de passage par l’eau vers '+B.name;b.t=5;return}}
 else P=metroRoute(A,B);
 const cum=[0];for(let i=1;i<P.length;i++)cum.push(cum[i-1]+Math.hypot(P[i].x-P[i-1].x,P[i].z-P[i-1].z));
 const turn=P.map((q,i)=>{if(i===0||i===P.length-1)return 0;const a=P[i-1],c=P[i+1];const a1=Math.atan2(q.z-a.z,q.x-a.x),a2=Math.atan2(c.z-q.z,c.x-q.x);return Math.abs(Math.atan2(Math.sin(a2-a1),Math.cos(a2-a1)))});
 // chargement
 const v=RVEHI[b.v],others=line.stops.filter(id=>id!==A.id).map(id=>stopGet(id)).filter(Boolean);
 if(!b.cargo.q){let c=null;if(v.cg==='fret'){let bq=1;for(const k in A.cargo)if(k!=='pax'&&A.cargo[k]>=bq&&others.some(o=>accepts(o,k))){bq=A.cargo[k];c=k}}else if(others.some(o=>accepts(o,'pax')))c='pax';
  if(c){const q=Math.min(v.cap,Math.floor(A.cargo[c]||0));if(q>0){A.cargo[c]-=q;b.cargo={c,q,from:A.id,t0:G.month+G.acc/MONTH}}}}
 const xs=[];if(vm==='route')for(const x of RD.xings||[]){let bd=8,bi=-1;for(let i=0;i<P.length;i++){const d=Math.hypot(P[i].x-x.x,P[i].z-x.z);if(d<bd){bd=d;bi=i}}if(bi>=0)xs.push({d:cum[bi],x})}xs.sort((a,b)=>a.d-b.d);
 b.path=P;b.cum=cum;b.turn=turn;b.F=0;b.sp=0;b.st='run';b.dst=B.id;b.msg='';b.xs=xs}
function upBus(b,dt){if(b.st!=='run'){b.t-=dt;if(b.t<=0)busDepart(b);return}
 const v=RVEHI[b.v],vmax=v.vmax/3.6*speedMult()*wxSpeed(b),end=b.cum[b.cum.length-1];let va=Math.min(vmax,Math.sqrt(2*1.4*Math.max(0,end-b.F))+.2);
 const vm=vMode(v);if(vm==='route')for(let i=0;i<b.cum.length;i++){const d=b.cum[i]-b.F;if(d<-4)continue;if(d>40)break;if(b.turn[i]>.45)va=Math.min(va,Math.max(4.5,Math.sqrt(4.5*4.5+2*1.4*Math.max(0,d))))}
 b.wait=false;for(const c of b.xs||[]){const d=c.d-b.F;if(d<-3)continue;if(d>60)break;if(c.x.closed&&d>2){const stop=Math.max(0,d-9);va=Math.min(va,Math.sqrt(2*2*stop));if(stop<.5){va=0;b.wait=true}}break}
 const ac=vm==='eau'?.5:1.1;b.sp=b.sp<va?Math.min(va,b.sp+ac*dt):Math.max(va,b.sp-(vm==='eau'?1:4)*dt);b.F+=b.sp*dt;
 if(b.F>=end-.05){b.F=end;const st=stopGet(b.dst);b.cur=b.dst;b.st='dwell';b.sp=0;
  if(st){st.served=true;const cg=b.cargo;if(cg.q&&accepts(st,cg.c)){const fr=stopGet(cg.from)||TK.sts.get(cg.from),dist=fr?Math.hypot(fr.x-st.x,fr.z-st.z)/1000:.3;
    const secs=Math.max(5,(G.month+G.acc/MONTH-cg.t0)*MONTH),kmh=dist/(secs/3600),pay=Math.round(cg.q*(CARGO[cg.c].b+CARGO[cg.c].r*Math.max(.2,dist))*(.65+.35*Math.min(1,kmh/60))*revMult(st)*(vm==='eau'?1.1:1)*(cg.c==='pax'&&typeof lineFare==='function'?lineFare(G.lines.find(x=>x.id===b.line)):1));
    if(!b.own)delivered(st,cg.c,cg.q,cg.from);if(pay>0&&b.own)rivEarn(b,pay,cg);else if(pay>0){earn(pay,'road');b.py+=pay;G.stats.del+=cg.q;if(cg.c==='pax'){G.stats.pax+=cg.q;G.stats.bus=(G.stats.bus||0)+cg.q}else G.stats.frt=(G.stats.frt||0)+cg.q;G.pops.push({x:st.x,y:RD.y(st.x,st.z)+12,z:st.z,t:'+'+fmt(pay),c:'#ffe27a',l:0})}b.cargo={c:null,q:0,from:0,t0:0}}}
  const line=lineGet(b.line);b.t=6+(b.cargo.q||0)*.05;if(line)b.k=(b.k+1)%line.stops.length;checkObj()}}
function busPos(b,d){const P=b.path,C=b.cum;let lo=0,hi=C.length-1;d=Math.max(0,Math.min(C[hi],d));while(hi-lo>1){const m=(lo+hi)>>1;if(C[m]<=d)lo=m;else hi=m}
 const a=P[lo],c=P[hi],k=(d-C[lo])/((C[hi]-C[lo])||1),x=a.x+(c.x-a.x)*k,z=a.z+(c.z-a.z)*k;let y,dy;if(a.y!=null){y=a.y+(c.y-a.y)*k;dy=c.y-a.y}else{/* chaque point du trajet connaît sa rue : dessus ou dessous du pont, jamais au travers */const L=Math.hypot(c.x-a.x,c.z-a.z)||1,ux=(c.x-a.x)/L,uz=(c.z-a.z)/L,id=P.eid?Math.abs(P.eid[k<.5?lo:hi]||0)-1:-1,V=(X,Z)=>{PONT.ici=id;const v=RD.y(X,Z);PONT.ici=-1;return v};y=V(x,z);dy=(V(x+ux*2.4,z+uz*2.4)-V(x-ux*2.4,z-uz*2.4))/4.8*L}return{x,z,y,dx:c.x-a.x,dz:c.z-a.z,dy}}
function sellBus(b){const v=RVEHI[b.v],val=v.p*Math.max(.15,.5-(year()-b.built)*.03);earn(val,'_');G.yr.inc-=val;G.xp-=val;G.buses=G.buses.filter(x=>x!==b);return val}

function updateXings(dt){const X=RD.xings;if(!X||!X.length)return;
 for(const x of X){let c=false;for(const tr of G.trains){if(!tr.pos||tr.st!=='run'&&!tr.pos.some(p=>Math.abs(p[0]-x.x)<14&&Math.abs(p[2]-x.z)<14))continue;
   const h=tr.pos[0],t=tr.pos[tr.pos.length-1];if(Math.hypot(h[0]-x.x,h[2]-x.z)<170||Math.hypot(t[0]-x.x,t[2]-x.z)<30){c=true;break}
   for(const p of tr.pos)if(Math.abs(p[0]-x.x)<16&&Math.abs(p[2]-x.z)<16){c=true;break}if(c)break}
  x.closed=c;x.arm+=((c?1:0)-x.arm)*Math.min(1,dt*2.5)}}
function barrierMats(){const X=RD.xings||[],cx=E.cam.tx,cz=E.cam.tz,R=Math.min(2500,E.cam.dist*2+400),vis=X.filter(x=>Math.abs(x.x-cx)<R&&Math.abs(x.z-cz)<R);
 E.inst(MOD.bpost,vis.length*2);E.inst(MOD.barm,vis.length*2);E.inst(MOD.blight,vis.length*2);
 for(const x of vis){const nx=-x.dz,nz=x.dx,y=RD.y(x.x,x.z)-.4;
  for(const sd of[1,-1]){const px=x.x-x.dx*7*sd+nx*4.2*sd,pz=x.z-x.dz*7*sd+nz*4.2*sd,py=W.hAt(px,pz),ax=-nx*sd,az=-nz*sd,ry=Math.atan2(-az,ax);
   E.put(MOD.bpost,M4.trs(px,py,pz,ry,1,1,1),1,1,1,1);
   const ang=(1-x.arm)*1.45,c=Math.cos(ang),s=Math.sin(ang),T=M4.trs(px,py+1.05,pz,ry,1,1,1),Rz=new Float32Array([c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]);
   E.put(MOD.barm,M4.mul(T,Rz),1,1,1,1);const on=x.closed&&(E.time*2%2<1);E.put(MOD.blight,M4.trs(px,py,pz,ry,1,1,1),on?1:.25,on?.15:.2,on?.1:.2,1)}}
 E.flush(MOD.bpost);E.flush(MOD.barm);E.flush(MOD.blight)}

/* ---------- construction de routes ---------- */
function roadSnap(x,z,r){let bn=null,bd=r;for(const n of RD.nodes){if(n.dead||!n.e.some(id=>!RD.edges[id].cut&&RD.edges[id].on))continue;const d=Math.hypot(n.x-x,n.z-z);if(d<bd){bd=d;bn=n}}if(bn)return{kind:'node',n:bn,x:bn.x,z:bn.z};
 const s=RD.snap(x,z,r*.9);if(s&&s.i>0&&s.i<s.e.pts.length-1)return{kind:'edge',e:s.e,i:s.i,x:s.x,z:s.z};return{x,z}}
function planRoad(a,b){const L=Math.hypot(b.x-a.x,b.z-a.z),res={a,b,ok:true,why:'',cost:0,pts:[]};if(L<16){res.ok=false;res.why='Trop court';return res}
 const N=Math.ceil(L/8);let br=0;for(let i=0;i<=N;i++){const x=a.x+(b.x-a.x)*i/N,z=a.z+(b.z-a.z)*i/N;res.pts.push({x,z});
  if(x<20||z<20||x>WD.MW-20||z>WD.MD-20){res.ok=false;res.why='Hors de la carte'}if(W.h0At(x,z)<.5)br+=L/N;
  if(i>1&&i<N-1){if(W.inds.some(d=>Math.abs(d.x-x)<55&&Math.abs(d.z-z)<55&&Math.hypot(d.x-x,d.z-z)<55)){res.ok=false;res.why='Une industrie bloque la route'}if(inStation(x,z,2)){res.ok=false;res.why='Une gare bloque la route'}if(typeof nearTrackSample==='function'&&nearTrackSample(x,z,5)&&inTownZone(x,z)){res.ok=false;res.why='En ville, une route ne peut pas traverser les rails'}}}
 for(let i=1;i<res.pts.length;i++){const p0=res.pts[i-1],p1=res.pts[i];if(Math.abs(W.hAt(p1.x,p1.z)-W.hAt(p0.x,p0.z))/8>.16&&W.h0At(p1.x,p1.z)>.5){res.ok=false;res.why='Pente trop forte pour une route'}}
 if(br>260){res.ok=false;res.why='Pont routier trop long'}
 res.cost=Math.round((L*60+br*350)/100)*100;return res}
function rdNode(x,z){const n={id:RD.nodes.length,x,z,e:[]};RD.nodes.push(n);return n}
function rdEdge(a,b,pts,kind){const e={id:RD.edges.length,a:a.id,b:b.id,pts,kind,cut:false,scut:false,rcut:false,on:true,user:true};let c=0;e.cum=[0];for(let i=1;i<pts.length;i++){c+=Math.hypot(pts[i].x-pts[i-1].x,pts[i].z-pts[i-1].z);e.cum.push(c)}e.len=c;RD.edges.push(e);a.e.push(e.id);b.e.push(e.id);return e}
function rdSplit(e,i){const n=rdNode(e.pts[i].x,e.pts[i].z),A=RD.nodes[e.a],B=RD.nodes[e.b],ci=e.cum[i];
 const e1=rdEdge(A,n,e.pts.slice(0,i+1),e.kind),e2=rdEdge(n,B,e.pts.slice(i),e.kind);e1.user=e2.user=!!e.user;for(const k of['av','main','ru','rank','auto','isle','rempart','riv','dist','ever'])if(e[k]!=null)e1[k]=e2[k]=e[k];
 e.dead=e.cut=true;e.on=false;A.e=A.e.filter(id=>id!==e.id);B.e=B.e.filter(id=>id!==e.id);
 for(const st of RD.stops.values())if(st.e===e.id){if(st.s<=ci){st.e=e1.id}else{st.e=e2.id;st.s-=ci}}return n}
function applyRoad(p){const end=s=>s.kind==='node'?s.n:s.kind==='edge'&&!s.e.dead?rdSplit(s.e,s.i):rdNode(s.x,s.z);
 const A=end(p.a),B=end(p.b),pts=p.pts.slice();pts[0]={x:A.x,z:A.z};pts[pts.length-1]={x:B.x,z:B.z};const e=rdEdge(A,B,pts,'route');
 /* refonte : une route construite par le joueur a son profil gravé dans le terrain, comme les autres */if(W.gv>=7&&typeof R7!=='undefined'){e.rank=2;try{const S=R7.profile(e,new Map(),true);if(S)W.deform(S.filter(q=>!q.w).map(q=>({x:q.x,z:q.z,h:q.y})),R7.HW[2]+6,12)}catch(er){console.error(er)}}
 RD.built=RD.built||[];RD.built.push([+p.a.x.toFixed(1),+p.a.z.toFixed(1),+p.b.x.toFixed(1),+p.b.z.toFixed(1)]);
 if(clearTreesNear(pts,7))TK.treesDirty=true;blockTownNear(pts,9);RD.applyTracks();RD.mkGrid();RD.needMesh=true;TK.townDirty=true;return e}
function removeRoad(e){if(!e.user)return false;e.dead=e.cut=true;e.on=false;for(const nid of[e.a,e.b]){const n=RD.nodes[nid];n.e=n.e.filter(id=>id!==e.id)}
 for(const st of[...RD.stops.values()])if(st.e===e.id)RD.stops.delete(st.id);RD.mkGrid();RD.needMesh=true;TK.townDirty=true;return true}

function inTownZone(x,z){for(const t of W.towns){const R=t.Rs*(W.gv>=2?1.12:1)+25;if(Math.abs(t.x-x)<R&&Math.abs(t.z-z)<R&&Math.hypot(t.x-x,t.z-z)<R)return true}return false}
