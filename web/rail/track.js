/* Voies : nœuds, segments de Bézier, aiguillages, ponts, gares, recherche d'itinéraire */
'use strict';
const TTYPE=[{n:'Standard',v:120/3.6,c:110,y:1850},{n:'Renforcée',v:160/3.6,c:170,y:1920},{n:'LGV',v:300/3.6,c:330,y:1975}];
const ELEC={y:1920,c:95},LANE=5,GRADE=.1,RMIN=38,BRIDGE_C=700,TUNNEL_C=1100,TDEPTH=10;
/* cantons : plusieurs trains peuvent suivre la même voie s'ils vont dans le même sens ; un quai n'accueille qu'un train */
const CT={seq:1,occ:new Map(),prend(id,t,d){let m=CT.occ.get(id);if(!m)CT.occ.set(id,m=new Map());m.set(t,d);if(!TK.res.has(id))TK.res.set(id,t)},
 lache(id,t){const m=CT.occ.get(id);if(m){m.delete(t);if(!m.size)CT.occ.delete(id)}if(TK.res.get(id)===t){const n=m&&m.size?m.keys().next().value:0;if(n)TK.res.set(id,n);else TK.res.delete(id)}},
 tout(t){for(const id of[...CT.occ.keys(),...TK.res.keys()])CT.lache(id,t)},
 libre(sg,d,t,part){const m=CT.occ.get(sg.id);if(!m)return!TK.res.has(sg.id)||TK.res.get(sg.id)===t;for(const[o,q]of m)if(o!==t&&(sg.st||!part||q!==d))return false;return true}};
const TK={nodes:new Map(),segs:new Map(),sts:new Map(),nid:1,sid:1,res:new Map(),dirty:true,stDirty:true};

/* ---------- géométrie ---------- */
function bz(p,t){const u=1-t;return[u*u*u*p[0][0]+3*u*u*t*p[1][0]+3*u*t*t*p[2][0]+t*t*t*p[3][0],u*u*u*p[0][1]+3*u*u*t*p[1][1]+3*u*t*t*p[2][1]+t*t*t*p[3][1]]}
function bzd(p,t){const u=1-t;return[3*u*u*(p[1][0]-p[0][0])+6*u*t*(p[2][0]-p[1][0])+3*t*t*(p[3][0]-p[2][0]),3*u*u*(p[1][1]-p[0][1])+6*u*t*(p[2][1]-p[1][1])+3*t*t*(p[3][1]-p[2][1])]}
function bzSplit(p,t){const L=(a,b)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];const a=L(p[0],p[1]),b=L(p[1],p[2]),c=L(p[2],p[3]),d=L(a,b),e=L(b,c),f=L(d,e);return[[p[0],a,d,f],[f,e,c,p[3]]]}
function sampleBz(p){const ch=Math.hypot(p[3][0]-p[0][0],p[3][1]-p[0][1])+Math.hypot(p[1][0]-p[0][0],p[1][1]-p[0][1])*.5+Math.hypot(p[3][0]-p[2][0],p[3][1]-p[2][1])*.5;
 const N=Math.max(4,Math.ceil(ch/2.5)),out=[];let s=0,px=0,pz=0;
 for(let i=0;i<=N;i++){const t=i/N,q=bz(p,t),d=bzd(p,t),l=Math.hypot(d[0],d[1])||1;if(i)s+=Math.hypot(q[0]-px,q[1]-pz);px=q[0];pz=q[1];out.push({x:q[0],z:q[1],t,s,tx:d[0]/l,tz:d[1]/l,y:0,h0:0,br:false})}return out}
function minRadius(sm){let r=1e9;for(let i=2;i<sm.length-2;i++){const a=sm[i-2],b=sm[i+2];const da=Math.atan2(b.tz,b.tx)-Math.atan2(a.tz,a.tx);const ang=Math.abs(Math.atan2(Math.sin(da),Math.cos(da)));if(ang<1e-4)continue;r=Math.min(r,(b.s-a.s)/ang)}return r}
/* profil en long : suit le relief, pente limitée, tablier au-dessus de l'eau */
function profile(sm,ya,yb,flat,pm){const n=sm.length,L=sm[n-1].s,moy=Math.abs(ya-yb)/(L||1);if(!flat&&moy>GRADE+.002)return false;/* pente douce si possible, jamais de marche : tout le profil respecte la même limite */const g=Math.min(GRADE,Math.max(pm||.05,moy*1.12+.002));
 for(const q of sm){q.h0=W.h0At(q.x,q.z);q.tg=flat?ya+(yb-ya)*q.s/L:Math.max(q.h0,0)+.25}
 const R=Math.min(40,Math.max(8,(n/6)|0)),tg=sm.map((q,i)=>{let a=0,w=0;for(let j=Math.max(0,i-R);j<=Math.min(n-1,i+R);j++){a+=sm[j].tg;w++}return a/w});
 for(let i=0;i<n;i++){const q=sm[i],s=q.s;q.hi=Math.min(ya+g*s,yb+g*(L-s));q.lo=Math.max(ya-g*s,yb-g*(L-s));if(q.h0<.4&&s>4&&s<L-4)q.lo=Math.max(q.lo,3.4)}
 for(let i=1;i<n;i++)sm[i].lo=Math.max(sm[i].lo,sm[i-1].lo-g*(sm[i].s-sm[i-1].s));for(let i=n-2;i>=0;i--)sm[i].lo=Math.max(sm[i].lo,sm[i+1].lo-g*(sm[i+1].s-sm[i].s));
 for(let i=0;i<n;i++){const q=sm[i];q.lo=Math.min(q.lo,q.hi);q.y=Math.max(q.lo,Math.min(q.hi,tg[i]))}
 sm[0].y=ya;sm[n-1].y=yb;
 for(let it=0;it<6;it++){for(let i=1;i<n-1;i++){const v=(sm[i-1].y+sm[i].y*2+sm[i+1].y)/4;sm[i].y=Math.max(sm[i].lo,Math.min(sm[i].hi,v))}
  if(!flat){for(let i=1;i<n;i++){const d=g*(sm[i].s-sm[i-1].s);sm[i].y=Math.max(sm[i-1].y-d,Math.min(sm[i-1].y+d,sm[i].y))}for(let i=n-2;i>=0;i--){const d=g*(sm[i+1].s-sm[i].s);sm[i].y=Math.max(sm[i+1].y-d,Math.min(sm[i+1].y+d,sm[i].y))}sm[0].y=ya;sm[n-1].y=yb}}
 for(const q of sm){q.br=q.h0<.4||q.y-q.h0>5;q.tn=!q.br&&q.h0-q.y>TDEPTH}
 // pas de tunnel trop court : on le remplace par une tranchée
 for(let i=0;i<n;){if(!sm[i].tn){i++;continue}let j=i;while(j<n&&sm[j].tn)j++;if(sm[Math.min(n-1,j)].s-sm[i].s<30)for(let k=i;k<j;k++)sm[k].tn=false;i=j}
 return true}
function nodeY(x,z){const h=W.hAt(x,z),h0=W.h0At(x,z);return h0<.4?3.4:Math.max(h,0)+.25}
function segAt(sg,d){const S=sg.sm;d=Math.max(0,Math.min(sg.len,d));let lo=0,hi=S.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(S[m].s<=d)lo=m;else hi=m}
 const a=S[lo],b=S[hi],k=(d-a.s)/((b.s-a.s)||1);return{tn:a.tn&&b.tn,x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k,y:a.y+(b.y-a.y)*k,tx:a.tx+(b.tx-a.tx)*k,tz:a.tz+(b.tz-a.tz)*k,t:a.t+(b.t-a.t)*k}}

/* ---------- graphe ---------- */
function mkNode(x,z,y,ax,az,st){const n={id:TK.nid++,x,z,y,ax,az,segs:[],st:st||0};TK.nodes.set(n.id,n);return n}
function mkSeg(a,b,p,o){const sg={id:o.id||TK.sid++,a:a.id,b:b.id,p,type:o.type||0,elec:!!o.elec,st:o.st||0,pl:o.pl??-1};if(sg.id>=TK.sid)TK.sid=sg.id+1;
 sg.flat=!!o.flat;sg.sm=sampleBz(p);sg.len=sg.sm[sg.sm.length-1].s;if(!profile(sg.sm,a.y,b.y,sg.flat)){for(const q of sg.sm)q.y=a.y+(b.y-a.y)*q.s/sg.len}
 const d0=bzd(p,0),d1=bzd(p,1),l0=Math.hypot(...d0)||1,l1=Math.hypot(...d1)||1;sg.t0=[d0[0]/l0,d0[1]/l0];sg.t1=[d1[0]/l1,d1[1]/l1];
 for(const q of sg.sm)q.sg=sg.id;sg.minR=minRadius(sg.sm);sg.vmax=Math.min(TTYPE[sg.type].v,4.6*Math.sqrt(sg.minR)/3.6);if(sg.st)sg.vmax=Math.min(sg.vmax,TTYPE[sg.type].v);
 TK.segs.set(sg.id,sg);a.segs.push(sg.id);b.segs.push(sg.id);TK.dirty=true;return sg}
function delSeg(sg){TK.segs.delete(sg.id);for(const nid of[sg.a,sg.b]){const n=TK.nodes.get(nid);if(!n)continue;n.segs=n.segs.filter(i=>i!==sg.id);if(!n.segs.length&&!n.st)TK.nodes.delete(nid)}TK.dirty=true}
/* départs possibles depuis l'extrémité d'un segment parcouru dans le sens dir */
function nexts(sg,dir){const nid=dir>0?sg.b:sg.a,n=TK.nodes.get(nid);if(!n)return[];const ax=dir>0?sg.t1[0]:-sg.t0[0],az=dir>0?sg.t1[1]:-sg.t0[1],r=[];
 for(const id of n.segs){if(id===sg.id)continue;const s2=TK.segs.get(id);if(!s2)continue;
  if(s2.a===nid){if(ax*s2.t0[0]+az*s2.t0[1]>.86)r.push([s2,1])}
  if(s2.b===nid){if(-(ax*s2.t1[0]+az*s2.t1[1])>.86)r.push([s2,-1])}}return r}
/* A* : starts=[{sg,dir,rem,pen}], cible = ensemble d'id de segments ; opts {train, elec, ignoreRes} */
function findRoute(starts,targets,opts){
 const best=new Map(),hp=[],tg=[...targets].map(id=>TK.segs.get(id)).filter(Boolean);if(!tg.length)return null;
 const tx=tg.reduce((a,s)=>a+s.sm[s.sm.length>>1].x,0)/tg.length,tz=tg.reduce((a,s)=>a+s.sm[s.sm.length>>1].z,0)/tg.length,VM=84;
 const push=(f,e)=>{hp.push([f,e]);let k=hp.length-1;while(k>0){const p=(k-1)>>1;if(hp[p][0]<=hp[k][0])break;[hp[p],hp[k]]=[hp[k],hp[p]];k=p}};
 const pop=()=>{const t=hp[0],l=hp.pop();if(hp.length){hp[0]=l;let k=0;for(;;){const a=2*k+1,b=a+1;let m=k;if(a<hp.length&&hp[a][0]<hp[m][0])m=a;if(b<hp.length&&hp[b][0]<hp[m][0])m=b;if(m===k)break;[hp[m],hp[k]]=[hp[k],hp[m]];k=m}}return t};
 const ok=(sg,d)=>{if(opts.elec&&!sg.elec)return false;return!!opts.ignoreRes||CT.libre(sg,d,opts.train,opts.part)};
 const h=(sg,dir)=>{const e=TK.nodes.get(dir>0?sg.b:sg.a);return Math.hypot(e.x-tx,e.z-tz)/VM};
 for(const s of starts){if(!ok(s.sg,s.dir))continue;const g=s.rem/Math.min(s.sg.vmax,opts.vmax)+(s.pen||0),e={sg:s.sg,dir:s.dir,g,prev:null,start:s};push(g+h(s.sg,s.dir),e)}
 let found=null,it=0;
 while(hp.length&&it++<20000){const e=pop()[1],key=e.sg.id*2+(e.dir>0?1:0);if(best.has(key)&&best.get(key)<=e.g)continue;best.set(key,e.g);
  if(targets.has(e.sg.id)&&e.prev){found=e;break}
  for(const[s2,d2]of nexts(e.sg,e.dir)){if(!ok(s2,d2))continue;const g=e.g+s2.len/Math.min(s2.vmax,opts.vmax);const k2=s2.id*2+(d2>0?1:0);if(best.has(k2)&&best.get(k2)<=g)continue;push(g+h(s2,d2),{sg:s2,dir:d2,g,prev:e})}}
 if(!found)return null;const path=[];let e=found;while(e){path.push([e.sg,e.dir]);if(!e.prev)break;e=e.prev}path.reverse();return{path,start:e.start,cost:found.g}}

/* ---------- accroche ---------- */
function snapAt(x,z,r,opt={}){let bn=null,bd=r;for(const n of TK.nodes.values()){if(n.term)continue;const d=Math.hypot(n.x-x,n.z-z);if(d<bd){bd=d;bn=n}}
 if(bn)return{kind:'node',node:bn,x:bn.x,z:bn.z};
 let bs=null,bq=null;bd=r*.85;for(const sg of TK.segs.values()){if(opt.noStation&&sg.st)continue;for(const q of sg.sm){const d=Math.hypot(q.x-x,q.z-z);if(d<bd){bd=d;bs=sg;bq=q}}}
 if(bs){if(bq.s<6||bq.s>bs.len-6)return null;return{kind:'seg',sg:bs,q:bq,x:bq.x,z:bq.z}}return null}
function bundleOf(n){const ax=n.ax,az=n.az,nx=-az,nz=ax,r=[];
 for(const m of TK.nodes.values()){if(Math.abs(m.ax*ax+m.az*az)<.995)continue;const dx=m.x-n.x,dz=m.z-n.z;if(Math.abs(dx*ax+dz*az)>1.6)continue;const o=dx*nx+dz*nz;if(Math.abs(o)>30)continue;r.push({n:m,o})}
 r.sort((a,b)=>a.o-b.o);const out=[r[0]];for(let i=1;i<r.length;i++)if(r[i].o-r[i-1].o<10.5)out.push(r[i]);else if(out.some(q=>q.n===n))break;else{out.length=0;out.push(r[i])}
 return out.some(q=>q.n===n)?out:[{n,o:0}]}
/* extrémité de tracé : retourne centre, tangente orientée, voies {node,off,split} */
function endInfo(sn,ox,oz,count,isEnd){
 if(!sn)return null;
 if(sn.kind==='node'){const n=sn.node;
  if(!n.segs.length&&!n.st)return{x:n.x,z:n.z,t:null,y:n.y,lanes:[{node:n,off:0}],free:true};
  let ax=n.ax,az=n.az;if(ax*(ox-n.x)+az*(oz-n.z)<0){ax=-ax;az=-az}if(isEnd){ax=-ax;az=-az}
  const nx=-az,nz=ax;let bl=bundleOf(n).map(q=>({n:q.n,o:(q.n.x-n.x)*nx+(q.n.z-n.z)*nz})).sort((a,b)=>a.o-b.o);
  if(bl.length>=count){const i=bl.findIndex(q=>q.n===n),st=Math.max(0,Math.min(bl.length-count,i-((count-1)>>1)));bl=bl.slice(st,st+count);
   const cx=bl.reduce((a,q)=>a+q.n.x,0)/count,cz=bl.reduce((a,q)=>a+q.n.z,0)/count;
   return{x:cx,z:cz,t:[ax,az],y:n.y,lanes:bl.map(q=>({node:q.n,off:(q.n.x-cx)*nx+(q.n.z-cz)*nz}))}}
  const side=(nx*(ox-n.x)+nz*(oz-n.z))>=0?1:-1,lanes=[];for(let k=0;k<count;k++)lanes.push({node:k?null:n,off:k*LANE*side});
  const mid=(count-1)/2*LANE*side;for(const l of lanes)l.off-=mid;lanes.sort((a,b)=>a.off-b.off);
  return{x:n.x+nx*mid,z:n.z+nz*mid,t:[ax,az],y:n.y,lanes}}
 if(sn.kind==='seg'&&count===1){let tx=sn.q.tx,tz=sn.q.tz;if(tx*(ox-sn.x)+tz*(oz-sn.z)<0){tx=-tx;tz=-tz}if(isEnd){tx=-tx;tz=-tz}
  return{x:sn.x,z:sn.z,t:[tx,tz],y:sn.q.y,lanes:[{split:sn,off:0}]}}
 return null}
/* plan de construction */
function planTrack(sp,ep,o){
 const count=o.count||1,res={lanes:[],cost:0,ok:true,why:'',o:{...o}};
 const S=endInfo(sp,ep.x,ep.z,count,false)||{x:sp.x,z:sp.z,t:null,lanes:null},Ee=endInfo(ep,S.x,S.z,count,true)||{x:ep.x,z:ep.z,t:null,lanes:null};
 if(S.t&&Ee.t===null&&!Ee.lanes){}
 const cx=Ee.x-S.x,cz=Ee.z-S.z,ch=Math.hypot(cx,cz);if(ch<8){res.ok=false;res.why='Trop court';return res}
 const ux=cx/ch,uz=cz/ch;let ts=S.t,te=Ee.t;
 if(!ts&&!te){ts=[ux,uz];te=[ux,uz]}
 else if(!ts){const d=te[0]*ux+te[1]*uz;ts=[2*d*ux-te[0],2*d*uz-te[1]]}
 else if(!te){const d=ts[0]*ux+ts[1]*uz;te=[2*d*ux-ts[0],2*d*uz-ts[1]]}
 if(ts[0]*ux+ts[1]*uz<-.2||te[0]*ux+te[1]*uz<-.2){res.ok=false;res.why='Raccordement impossible dans ce sens'}
 const sl=S.lanes||std(count),el=Ee.lanes||std(count);if(sl.length!==count||el.length!==count){res.ok=false;res.why='Nombre de voies incompatible'}
 const nS=[-ts[1],ts[0]],nE=[-te[1],te[0]],d=ch*.38;
 const tc=TTYPE[o.type].c+(o.elec?ELEC.c:0);
 for(let k=0;k<Math.min(sl.length,el.length);k++){
  const a=sl[k],b=el[k];const P0=a.node?[a.node.x,a.node.z]:[S.x+nS[0]*a.off,S.z+nS[1]*a.off],P3=b.node?[b.node.x,b.node.z]:[Ee.x+nE[0]*b.off,Ee.z+nE[1]*b.off];
  const p=[P0,[P0[0]+ts[0]*d,P0[1]+ts[1]*d],[P3[0]-te[0]*d,P3[1]-te[1]*d],P3];
  let na=a.node,nb=b.node;
  if(!na&&!a.split)na=nodeNear(P0[0],P0[1],ts);if(!nb&&!b.split)nb=nodeNear(P3[0],P3[1],te);
  const ya=na?na.y:a.split?a.split.q.y:nodeY(P0[0],P0[1]),yb=nb?nb.y:b.split?b.split.q.y:nodeY(P3[0],P3[1]);
  const sm=sampleBz(p),len=sm[sm.length-1].s,ln={p,na,nb,sa:a.split,sb:b.split,ts,te,ya,yb,sm,len,ok:true,why:''};
  if(!profile(sm,ya,yb,o.flat)){ln.ok=false;ln.why='Pente trop forte ('+Math.round(Math.abs(ya-yb)/len*100)+' %, max '+Math.round(GRADE*100)+' %)'}
  const mr=minRadius(sm);if(mr<RMIN){ln.ok=false;ln.why='Courbe trop serrée'}ln.minR=mr;
  for(const q of sm){if(q.x<6||q.z<6||q.x>WD.MW-6||q.z>WD.MD-6){ln.ok=false;ln.why='Hors de la carte';break}
   if(W.inds.some(dd=>Math.hypot(dd.x-q.x,dd.z-q.z)<50)){ln.ok=false;ln.why='Une industrie bloque le tracé';break}
   if(q.s>3&&q.s<len-3&&inStation(q.x,q.z,1)){ln.ok=false;ln.why='Une gare bloque le tracé';break}}
  let br=0;for(let i=1;i<sm.length;i++)if(sm[i].br)br+=sm[i].s-sm[i-1].s;
  let tn=0;for(let i=1;i<sm.length;i++)if(sm[i].tn)tn+=sm[i].s-sm[i-1].s;ln.tun=tn;
  ln.cost=len*tc+br*BRIDGE_C+tn*TUNNEL_C;res.cost+=ln.cost;res.lanes.push(ln);if(!ln.ok&&res.ok){res.ok=false;res.why=ln.why}}
 res.cost=Math.round(res.cost/100)*100;
 return res}
function std(c){const r=[];for(let k=0;k<c;k++)r.push({node:null,off:(k-(c-1)/2)*LANE});return r}
function nodeNear(x,z,t){for(const n of TK.nodes.values())if(Math.hypot(n.x-x,n.z-z)<1.2&&(Math.abs(n.ax*t[0]+n.az*t[1])>.98||!n.segs.length))return n;return null}
function splitSeg(sn){const sg=sn.sg;if(TK.res.get(sg.id))return null;const[p1,p2]=bzSplit(sg.p,sn.q.t),a=TK.nodes.get(sg.a),b=TK.nodes.get(sg.b);
 const q=sn.q,n=mkNode(q.x,q.z,q.y,q.tx,q.tz);delSeg(sg);if(!TK.nodes.has(a.id))TK.nodes.set(a.id,a);if(!TK.nodes.has(b.id))TK.nodes.set(b.id,b);
 mkSeg(a,n,p1,{type:sg.type,elec:sg.elec,flat:sg.flat});mkSeg(n,b,p2,{type:sg.type,elec:sg.elec,flat:sg.flat});return n}
function applyTrack(plan,o){
 for(const ln of plan.lanes){for(const w of['sa','sb'])if(ln[w]&&TK.res.get(ln[w].sg.id))return false}
 const made=[];
 for(const ln of plan.lanes){
  let a=ln.na||(ln.sa?splitSeg(ln.sa):null),b=ln.nb||(ln.sb?splitSeg(ln.sb):null);
  if(!a)a=nodeNear(ln.p[0][0],ln.p[0][1],ln.ts)||mkNode(ln.p[0][0],ln.p[0][1],ln.ya,ln.ts[0],ln.ts[1]);if(!b)b=nodeNear(ln.p[3][0],ln.p[3][1],ln.te)||mkNode(ln.p[3][0],ln.p[3][1],ln.yb,ln.te[0],ln.te[1]);
  if(!a.segs.length&&!a.st){a.ax=ln.ts[0];a.az=ln.ts[1]}if(!b.segs.length&&!b.st){b.ax=ln.te[0];b.az=ln.te[1]}
  const sg=mkSeg(a,b,[[a.x,a.z],ln.p[1],ln.p[2],[b.x,b.z]],{type:o.type,elec:o.elec,flat:o.flat});made.push(sg)}
 const pts=[];for(const sg of made)for(const q of sg.sm)if(!q.br&&!q.tn)pts.push({x:q.x,z:q.z,h:q.y-.5});
 W.deform(pts,3.6,11);const all=[];for(const sg of made)for(const q of sg.sm)if(!q.tn)all.push(q);
 if(clearTreesNear(all,7.5))TK.treesDirty=true;blockTownNear(all,13.5);TK.townDirty=true;
 return made}

/* ---------- gares ---------- */
function stFrame(x,z,a){return{d:[Math.cos(a),Math.sin(a)],s:[-Math.sin(a),Math.cos(a)]}}
function stRect(st,pad){const half=VQ.demi(st);/* cul-de-sac : bâtiment et parvis au bout des voies */if(st.term&&W.gv>=7)return{x0:-st.len/2-pad,x1:st.len/2+40+pad,z0:-half-11-pad,z1:half+11+pad};return{x0:-st.len/2-pad,x1:st.len/2+(st.term?20:0)+pad,z0:-half-7.5-pad,z1:half+6.8+(st.style>=1&&st.len>=52?37:st.style===1?27:23)+pad}}
function toLocal(st,x,z){const f=stFrame(st.x,st.z,st.ang),dx=x-st.x,dz=z-st.z;return[dx*f.d[0]+dz*f.d[1],dx*f.s[0]+dz*f.s[1]]}
function inStation(x,z,pad,skip){for(const st of TK.sts.values()){if(st===skip)continue;const[u,v]=toLocal(st,x,z),r=stRect(st,pad);if(u>r.x0&&u<r.x1&&v>r.z0&&v<r.z1)return st}return null}
/* une gare ne doit jamais couper une route entre villes ni une rue où passe un bus */
function stCutsRoad(st,x,z){if(typeof RD==='undefined'||!RD.edges.length||(G.gv|0)<6)return false;if(st.__rk!==RD.edges.length+':'+RD.stops.size){st.__rk=RD.edges.length+':'+RD.stops.size;const se=new Set();for(const s of RD.stops.values())se.add(s.e);
  for(const l of G.lines){if(!l.bus)continue;const S=l.stops.map(id=>RD.stops.get(id)).filter(Boolean);for(let i=0;i<S.length;i++){const a=S[i],b=S[(i+1)%S.length];if(a&&b&&a.e!==b.e){const p=RD.route(a,b);if(p&&p.edges)for(const id of p.edges)se.add(id)}}}
  st.__ce=RD.edges.filter(e=>e&&!e.dead&&!e.cut&&(e.kind==='route'||se.has(e.id))&&e.pts.some(q=>Math.abs(q.x-st.x)<260&&Math.abs(q.z-st.z)<260))}
 for(const e of st.__ce)for(let i=1;i<e.pts.length;i++){const a=e.pts[i-1],b=e.pts[i],dx=b.x-a.x,dz=b.z-a.z,L=dx*dx+dz*dz||1,k=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/L));if(Math.hypot(a.x+dx*k-x,a.z+dz*k-z)<6)return true}return false}
function stationCheck(st){const r=stRect(st,0),f=stFrame(st.x,st.z,st.ang);let mn=1e9,mx=-1e9,sum=0,c=0;
 for(let u=r.x0;u<=r.x1;u+=8)for(let v=r.z0;v<=r.z1;v+=6){const x=st.x+f.d[0]*u+f.s[0]*v,z=st.z+f.d[1]*u+f.s[1]*v;
  if(x<10||z<10||x>WD.MW-10||z>WD.MD-10)return'Hors de la carte';const h=W.h0At(x,z);if(h<1)return'Impossible sur l’eau';
  if(W.inds.some(d=>Math.hypot(d.x-x,d.z-z)<55))return'Trop près d’une industrie';if(inStation(x,z,3,st))return'Chevauche une autre gare';if(stCutsRoad(st,x,z))return'Couperait une route principale ou une ligne de bus';
  const hh=W.hAt(x,z);mn=Math.min(mn,hh);mx=Math.max(mx,hh);sum+=hh;c++}
 if(mx-mn>40)return'Terrain trop accidenté';
 for(const sg of TK.segs.values())for(const q of sg.sm){const[u,v]=toLocal(st,q.x,q.z);if(u>r.x0-2&&u<r.x1+2&&v>r.z0-2&&v<r.z1+2)return'Une voie traverse l’emplacement'}
 st.y=sum/c+.25;return''}
function stationCost(st){return Math.round((30000+st.n*20000+st.len*130)*[1,1.3,1.6][st.style]/1000)*1000}
function buildStation(st){
 const f=stFrame(st.x,st.z,st.ang),r=stRect(st,0),G=WD.G,NX=WD.NX,yb=st.y-.5;
 // aplanissement du rectangle
 const pad=18,cs=[];for(const[u,v]of[[r.x0,r.z0],[r.x1,r.z0],[r.x0,r.z1],[r.x1,r.z1]])cs.push([st.x+f.d[0]*u+f.s[0]*v,st.z+f.d[1]*u+f.s[1]*v]);
 const i0=Math.max(0,Math.floor((Math.min(...cs.map(c=>c[0]))-pad)/G)),i1=Math.min(NX-1,Math.ceil((Math.max(...cs.map(c=>c[0]))+pad)/G)),j0=Math.max(0,Math.floor((Math.min(...cs.map(c=>c[1]))-pad)/G)),j1=Math.min(WD.NZ-1,Math.ceil((Math.max(...cs.map(c=>c[1]))+pad)/G));
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const[u,v]=toLocal(st,i*G,j*G);const du=Math.max(0,r.x0-u,u-r.x1),dv=Math.max(0,r.z0-v,v-r.z1),d=Math.hypot(du,dv),w=1-sstep(2,pad,d),k=j*NX+i;
  const h0=W.h0k(k);if(h0<-.2)continue;if(W.HO&&W.H0===W.Hh&&!W.HO.has(k)&&w>0)W.HO.set(k,h0);W.Hh[k]=W.Hh[k]*(1-w)+yb*w;if(d>0&&W.gv>=7)W.Hh[k]=Math.min(W.Hh[k],Math.max(C7.rive(i*G,j*G,W.Hh[k]),h0))}
 W.refreshTerrain(i0-1,j0-1,i1+1,j1+1,true);
 st.segs=[];st.nodes=[];const half=VQ.demi(st);
 for(let k=0;k<st.n;k++){const off=VQ.v(st,k),ax=st.x+f.s[0]*off-f.d[0]*st.len/2,az=st.z+f.s[1]*off-f.d[1]*st.len/2,bx=ax+f.d[0]*st.len,bz2=az+f.d[1]*st.len;
  const A=st.nodeIds?TK.nodes.get(st.nodeIds[k*2]):null,B=st.nodeIds?TK.nodes.get(st.nodeIds[k*2+1]):null;
  const na=A||mkNode(ax,az,st.y,f.d[0],f.d[1],st.id),nb=B||mkNode(bx,bz2,st.y,f.d[0],f.d[1],st.id);na.st=nb.st=st.id;nb.term=!!st.term;
  const L=st.len,p=[[ax,az],[ax+f.d[0]*L/3,az+f.d[1]*L/3],[ax+f.d[0]*L*2/3,az+f.d[1]*L*2/3],[bx,bz2]];
  const sg=mkSeg(na,nb,p,{type:st.ttype||0,elec:st.elec,st:st.id,pl:k,id:st.segIds?st.segIds[k]:0});for(const q of sg.sm){q.y=st.y;q.br=false}
  st.segs.push(sg.id);st.nodes.push(na.id,nb.id)}
 const pts=[];for(let u=r.x0;u<=r.x1;u+=6)for(let v=r.z0;v<=r.z1;v+=6)pts.push({x:st.x+f.d[0]*u+f.s[0]*v,z:st.z+f.d[1]*u+f.s[1]*v});
 if(clearTreesNear(pts,8))TK.treesDirty=true;if(blockTownNear(pts,9))TK.townDirty=true;
 if(typeof RD!=='undefined'&&RD.cutByStations())TK.townDirty=true;
 window.__stTerm=!!st.term;window.__stReg=(W.gv>=6&&typeof regionAt==='function')?regionAt(st.x,st.z):0;st.mesh=E.mesh(stationGeo(st.n,st.len,st.style,st.id,typeof year==='function'?year():1900));window.__stTerm=false;window.__stReg=0;st.M=M4.trs(st.x,st.y,st.z,-st.ang,1,1,1);TK.sts.set(st.id,st);TK.dirty=true}
function removeStation(st){for(const id of st.segs){const sg=TK.segs.get(id);if(sg)delSeg(sg)}for(const id of st.nodes){const n=TK.nodes.get(id);if(n){n.st=0;if(!n.segs.length)TK.nodes.delete(id)}}TK.sts.delete(st.id);TK.dirty=true;if(RD.cutByStations())TK.townDirty=true}

/* ---------- maillage des voies ---------- */
const TMESH={main:null,prev:null,sel:null};
function ribbon(g,sm,prof,col,i0=0,i1=sm.length-1,yOff=0){
 for(let i=i0;i<i1;i++){const a=sm[i],b=sm[i+1];for(let k=0;k<prof.length-1;k++){const p=prof[k],q=prof[k+1];
  const A=(s,o)=>[s.x-s.tz*o[0],s.y+o[1]+yOff,s.z+s.tx*o[0]];g.quad(null,A(a,p),A(b,p),A(b,q),A(a,q),col)}}}
const PROF={ballast:[[-2.6,-.8],[-1.65,-.02],[1.65,-.02],[2.6,-.8]],deck:[[-2.5,-1.7],[-2.5,-.05],[2.5,-.05],[2.5,-1.7]],par:[[2.3,-.05],[2.3,.9],[2.5,.9],[2.5,-.05]],
 parL:[[-2.5,-.05],[-2.5,.9],[-2.3,.9],[-2.3,-.05]],r1:[[-.78,.2],[-.78,.36],[-.7,.36],[-.7,.2]],r2:[[.7,.2],[.7,.36],[.78,.36],[.78,.2]],wire:[[-.05,6.25],[.05,6.25]]};
function segGeo(sg,g,inst){const tn=E.toon,sm=sg.sm,bal=tn?(sg.type===2?C('#b8ad9c'):C('#b29b7c')):sg.type===2?C('#9a968e'):C('#8b8273'),rail=tn?C('#d3d9e0'):C('#b9bcc0'),deck=C('#9d978b'),old=C('#9a7b5c');
 // ballast, tablier ou tunnel, par plages
 const key=i=>(sm[i].tn&&sm[i+1].tn)?2:(sm[i].br||sm[i+1].br)?1:0;
 let i=0;while(i<sm.length-1){const kk=key(i);let j=i;while(j<sm.length-1&&key(j)===kk)j++;
  if(kk===1){ribbon(g,sm,PROF.deck,sg.type===2?C('#b5b1a8'):deck,i,j);ribbon(g,sm,PROF.par,deck,i,j);ribbon(g,sm,PROF.parL,deck,i,j);ribbon(g,sm,[[-1.6,-.06],[1.6,-.06]],bal,i,j)}
  else if(kk===0)ribbon(g,sm,PROF.ballast,bal,i,j);
  if(kk!==2){ribbon(g,sm,PROF.r1,rail,i,j);ribbon(g,sm,PROF.r2,rail,i,j);if(sg.elec)ribbon(g,sm,PROF.wire,C('#3b3b3b'),i,j)}i=j}
 for(let k=1;k<sm.length;k++)if(sm[k].tn!==sm[k-1].tn){const q=sm[sm[k].tn?k-1:k],dir=sm[k].tn?1:-1;portal(g,q,dir)}
 const m=new Float32Array(16);
 for(let d=.4;d<sg.len;d+=.72){const q=segAt(sg,d);if(q.tn)continue;M4.basis(q.x,q.y+.2,q.z,q.tx,0,q.tz,1,m);inst.sl.push(Float32Array.from(m))}
 if(sg.elec)for(let d=8;d<sg.len-4;d+=48){const q=segAt(sg,d);if(q.tn)continue;const cp=sg.st&&TK.sts.get(sg.st),sP=cp&&cp.vp&&!(sg.pl&1)?-1:1,nx=-q.tz*sP,nz=q.tx*sP,px=q.x+nx*3.4,pz=q.z+nz*3.4;inst.po.push(M4.trs(px,q.y-.6,pz,Math.atan2(nx,nz),1,.79,1))}
 for(let d=10;d<sg.len-5;d+=22){const q=segAt(sg,d);const k=sm.findIndex(s=>s.s>=d);if(k<0||!sm[k].br)continue;const base=Math.max(W.h0At(q.x,q.z),-12)-.5,top=q.y-1.6;if(top-base<1)continue;
  inst.pi.push(M4.trs(q.x,base,q.z,Math.atan2(-q.tz,q.tx),1,top-base,1))}}
function portal(g,q,dir){const m=M4.basis(q.x,q.y-1.2,q.z,q.tx*dir,0,q.tz*dir,1),st=C('#8a8275'),st2=C('#9b9384'),dk=C('#07090a'),ct=C('#6f685c');
 /* mur de tête en pierre : piédroits, voûte en plein cintre (gradins), corniche */
 g.box(m,.9,0,-6.2,2.2,12.5,3.4,st);g.box(m,.9,0,6.2,2.2,12.5,3.4,st);
 for(let k=0;k<5;k++){const a=(k+.5)/5*Math.PI,w=4.6*Math.cos(a),y0=7.2+4.4*Math.sin(a);g.box(m,.9,y0,w,2.2,12.5-y0+.2,1.9,k%2?st:st2)}
 g.box(m,.9,7.2,0,2.2,5.3,9.2,st);g.box(m,1,12.4,0,2.6,.7,16.4,ct);g.box(m,1.2,13.1,0,1.4,.5,15,st2);
 /* intérieur sombre : on ne voit pas le fond */
 g.box(m,5,-.2,0,8,7.6,9,dk);for(let k=0;k<4;k++){const a=(k+.5)/4*Math.PI;g.box(m,5,7.2+3.6*Math.sin(a)-.6,3.6*Math.cos(a)-0,8,1.6,2.6,dk)}
 /* murs en aile qui retiennent la montagne */
 for(const sd of[-1,1]){g.quad(m,[-.2,12.5,sd*7.9],[-.2,0,sd*7.9],[-9,0,sd*13],[-9,3,sd*13],st);g.quad(m,[-9,3,sd*13.6],[-9,0,sd*13.6],[-.2,0,sd*8.5],[-.2,12.5,sd*8.5],st)}}
function rebuildTrackMesh(){
 const g=new Geo(),inst={sl:[],po:[],pi:[]};for(const sg of TK.segs.values())segGeo(sg,g,inst);
 if(TMESH.main)E.update(TMESH.main,g);else TMESH.main=E.mesh(g,true);
 for(const[k,m]of[['sl',MOD.sleeper],['po',MOD.pole],['pi',MOD.pier]]){E.inst(m,inst[k].length);for(const mm of inst[k])E.put(m,mm,1,1,1,1);E.flush(m)}
 TK.dirty=false;trackGrid();if(typeof RD!=='undefined'&&RD.edges.length){RD.applyTracks();RD.needMesh=true;TK.townDirty=true}}
function previewMesh(lanes,ok,count){const g=new Geo(),col=C('#ffffff',1);
 for(const ln of lanes){const sm=ln.sm;ribbon(g,sm,[[-2.2,.5],[2.2,.5]],col)}
 if(!TMESH.prev)TMESH.prev=E.mesh(g,true);else E.update(TMESH.prev,g);E.inst(TMESH.prev,1);E.put(TMESH.prev,M4.id(),ok?.45:1,ok?1:.35,ok?.55:.3,.6);E.flush(TMESH.prev)}
function selMesh(sg){const g=new Geo();if(sg)ribbon(g,sg.sm,[[-2.8,.7],[2.8,.7]],C('#ffffff',1));if(!TMESH.sel)TMESH.sel=E.mesh(g,true);else E.update(TMESH.sel,g);
 E.inst(TMESH.sel,1);E.put(TMESH.sel,M4.id(),1,.3,.25,.65);E.flush(TMESH.sel)}
function trackGrid(){const g=new Map();for(const sg of TK.segs.values())for(const q of sg.sm){const k=((q.x/16)|0)*1000+((q.z/16)|0);let a=g.get(k);if(!a)g.set(k,a=[]);a.push(q)}TK.grid=g}
function nearTrackSample(x,z,r){if(!TK.grid)trackGrid();const g=TK.grid;let best=null,bd=r;for(let i=Math.floor((x-r)/16);i<=Math.floor((x+r)/16);i++)for(let j=Math.floor((z-r)/16);j<=Math.floor((z+r)/16);j++){const a=g.get(i*1000+j);if(a)for(const q of a){if(q.br||q.tn)continue;const d=Math.hypot(q.x-x,q.z-z);if(d<bd){bd=d;best=q}}}return best}
function nearTrack(x,z,r){if(!TK.grid)trackGrid();const g=TK.grid,c0=Math.floor((x-r)/16),c1=Math.floor((x+r)/16),d0=Math.floor((z-r)/16),d1=Math.floor((z+r)/16);
 for(let i=c0;i<=c1;i++)for(let j=d0;j<=d1;j++){const a=g.get(i*1000+j);if(a)for(const q of a)if(Math.abs(q.x-x)<r&&Math.abs(q.z-z)<r)return true}return false}
function trackObjs(){const o=[{m:TMESH.main,shadow:true,mode:9},{m:MOD.sleeper},{m:MOD.pole,shadow:true},{m:MOD.pier,shadow:true}];
 for(const st of TK.sts.values())o.push({m:st.mesh,M:st.M,shadow:true});return o}

/* ---------- démolition partielle ---------- */
function cutSeg(sg,s0){if(sg.st||TK.res.get(sg.id))return false;const R=15;
 if(sg.len<2*R+10){delSeg(sg);return true}
 let s1=Math.max(0,s0-R),s2=Math.min(sg.len,s0+R);if(s1<8)s1=0;if(s2>sg.len-8)s2=sg.len;
 const a=TK.nodes.get(sg.a),b=TK.nodes.get(sg.b),o={type:sg.type,elec:sg.elec,flat:sg.flat};let left=null,right=null,rest=sg.p;
 const t1=s1>0?segAt(sg,s1).t:0,t2=s2<sg.len?segAt(sg,s2).t:1;
 if(t1>0){const[pl,pr]=bzSplit(sg.p,t1);left=pl;rest=pr}
 if(t2<1){const tt=(t2-t1)/(1-t1);right=bzSplit(rest,tt)[1]}
 delSeg(sg);if(!TK.nodes.has(a.id)&&left)TK.nodes.set(a.id,a);if(!TK.nodes.has(b.id)&&right)TK.nodes.set(b.id,b);
 if(left){const e=left[3],y=segAt(sg,s1).y,d=bzd(left,1),l=Math.hypot(d[0],d[1])||1;
  const n=mkNode(e[0],e[1],y,d[0]/l,d[1]/l);mkSeg(a,n,left,o)}
 if(right){const e=right[0],y=segAt(sg,s2).y,d=bzd(right,0),l=Math.hypot(d[0],d[1])||1;const n=mkNode(e[0],e[1],y,d[0]/l,d[1]/l);mkSeg(n,b,right,o)}
 return true}

/* ---------- tracé automatique entre deux gares ---------- */
function stEnds(st){const f=stFrame(st.x,st.z,st.ang),out=[];for(const side of[-1,1]){if(st.term&&side>0)continue;const ids=[];for(let k=0;k<st.n;k++)ids.push(st.nodes[k*2+(side>0?1:0)]);
 const ns=ids.map(id=>TK.nodes.get(id)).filter(Boolean);out.push({nodes:ns,x:ns.reduce((a,n)=>a+n.x,0)/ns.length,z:ns.reduce((a,n)=>a+n.z,0)/ns.length,y:ns[0].y,dx:f.d[0]*side,dz:f.d[1]*side})}return out}
function autoPlan(A,B,o){
 const EA=stEnds(A),EB=stEnds(B);let best=null;
 for(const ea of EA)for(const eb of EB){const d=Math.hypot(ea.x-eb.x,ea.z-eb.z),fa=(eb.x-ea.x)*ea.dx+(eb.z-ea.z)*ea.dz,fb=(ea.x-eb.x)*eb.dx+(ea.z-eb.z)*eb.dz;const sc=d-Math.min(0,fa)*1.5-Math.min(0,fb)*1.5;if(!best||sc<best.sc)best={sc,ea,eb}}
 const{ea,eb}=best,count=Math.min(o.count,A.n,B.n);
 const free=ea.nodes.filter(n=>n.segs.length<2),freeB=eb.nodes.filter(n=>n.segs.length<2);
 const pickN=(list,all)=>{return typeof FSC!=='undefined'?FSC.milieu(list,all,count):(list.length>=count?list:all).slice(0,count)};
 const la=pickN(free,ea.nodes),lb=pickN(freeB,eb.nodes);
 const ca={x:la.reduce((a,n)=>a+n.x,0)/count,z:la.reduce((a,n)=>a+n.z,0)/count},cb={x:lb.reduce((a,n)=>a+n.x,0)/count,z:lb.reduce((a,n)=>a+n.z,0)/count};
 const PA={x:ca.x+ea.dx*70,z:ca.z+ea.dz*70},PB={x:cb.x+eb.dx*70,z:cb.z+eb.dz*70};
 // grille de coût
 const CS=25,GW=Math.ceil(WD.MW/CS),GH=Math.ceil(WD.MD/CS);
 const cost=i=>{const x=(i%GW)*CS+CS/2,z=((i/GW)|0)*CS+CS/2;if(x<30||z<30||x>WD.MW-30||z>WD.MD-30)return 1e9;const h=W.h0At(x,z);let c=1+W.slope(x,z)*30;if(h<.4)c+=h<-6?60:8;
  if(W.inds.some(d=>Math.abs(d.x-x)<62&&Math.abs(d.z-z)<62&&Math.hypot(d.x-x,d.z-z)<62))return 1e9;if(inStation(x,z,14))return 1e9;if(W.marks.some(m=>Math.hypot(m.x-x,m.z-z)<45))return 1e9;
  for(const t of W.towns){if(Math.abs(t.x-x)>t.Rs||Math.abs(t.z-z)>t.Rs)continue;const d=Math.hypot(t.x-x,t.z-z);if(d<t.Rs*.75)c+=6*(1-d/(t.Rs*.75))+2}if(nearTrack(x,z,8))c+=3;return c};
 const si=Math.floor(PA.x/CS)+Math.floor(PA.z/CS)*GW,ti=Math.floor(PB.x/CS)+Math.floor(PB.z/CS)*GW,g=new Float32Array(GW*GH).fill(1e18),fr=new Int32Array(GW*GH).fill(-1),cc=new Float32Array(GW*GH).fill(-1),hp=[[0,si]];g[si]=0;
 const HA=new Float32Array(GW*GH).fill(-99),alt=i=>{if(HA[i]===-99)HA[i]=W.h0At((i%GW)*CS+CS/2,((i/GW)|0)*CS+CS/2);return HA[i]};const cget=i=>{if(cc[i]<0)cc[i]=cost(i);return cc[i]};
 const push=(f,i)=>{hp.push([f,i]);let k=hp.length-1;while(k>0){const p=(k-1)>>1;if(hp[p][0]<=hp[k][0])break;[hp[p],hp[k]]=[hp[k],hp[p]];k=p}};
 const pop=()=>{const t=hp[0],l=hp.pop();if(hp.length){hp[0]=l;let k=0;for(;;){const a=2*k+1,b=a+1;let m=k;if(a<hp.length&&hp[a][0]<hp[m][0])m=a;if(b<hp.length&&hp[b][0]<hp[m][0])m=b;if(m===k)break;[hp[m],hp[k]]=[hp[k],hp[m]];k=m}}return t};
 const tx=ti%GW,tz=(ti/GW)|0;let it=0;/* estimation pondérée : la recherche file vers l'arrivée au lieu d'explorer toute la montagne */const HW=(W.gv|0)>=6?1.5:1;
 while(hp.length&&it++<2500000){const[f,i]=pop();if(i===ti)break;const x=i%GW,z=(i/GW)|0;if(f-HW*Math.hypot(x-tx,z-tz)>g[i]+1e-3)continue;
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dz)continue;const nx=x+dx,nz=z+dz;if(nx<0||nz<0||nx>=GW||nz>=GH)continue;const ni=nz*GW+nx;let c=cget(ni);if(c>=1e9&&(W.gv|0)>=6&&(Math.hypot(nx-tx,nz-tz)<4||Math.hypot(nx-(si%GW),nz-((si/GW)|0))<4))c=6;/* abords immédiats des gares : jamais enfermés */if(c>=1e9&&ni!==ti)continue;
   const dl=Math.hypot(dx,dz),ha=alt(i),hb=alt(ni),pe=ha<.4||hb<.4?0:Math.abs(hb-ha)/(dl*CS);const ng=g[i]+dl*(c+Math.max(0,pe-.04)*90);if(ng<g[ni]){g[ni]=ng;fr[ni]=i;push(ng+HW*Math.hypot(nx-tx,nz-tz),ni)}}}
 if(fr[ti]<0&&si!==ti)return{ok:false,why:'Aucun passage trouvé entre ces gares'+(window.__dbgT?' ['+it+'/'+hp.length+']':''),lanes:[],cost:0};
 let path=[];let k=ti;while(k!==si&&k>=0){path.push({x:(k%GW)*CS+CS/2,z:((k/GW)|0)*CS+CS/2});k=fr[k]}path.reverse();
 let pts=[PA,...path.slice(1,-1),PB];
 for(let r=0;r<4;r++){const q=[pts[0]];for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1];q.push({x:a.x*.75+b.x*.25,z:a.z*.75+b.z*.25},{x:a.x*.25+b.x*.75,z:a.z*.25+b.z*.75})}q.push(pts[pts.length-1]);pts=q}
 let res=null;
 for(const step of[160,240,360,520,99999]){
  const wp=[ca,PA];let acc=0;for(let i=1;i<pts.length-1;i++){acc+=Math.hypot(pts[i].x-pts[i-1].x,pts[i].z-pts[i-1].z);if(acc>=step&&Math.hypot(pts[i].x-PB.x,pts[i].z-PB.z)>step*.6){wp.push(pts[i]);acc=0}}wp.push(PB,cb);
  let r2=chainPlan(wp,{x:ea.dx,z:ea.dz},{x:-eb.dx,z:-eb.dz},la,lb,count,{...o,pm:.045});/* d'abord 4,5 %, puis ce que la montagne impose */for(const pm of[.065,.085])if(!r2.ok&&/Pente/.test(r2.why))r2=chainPlan(wp,{x:ea.dx,z:ea.dz},{x:-eb.dx,z:-eb.dz},la,lb,count,{...o,pm});r2.mr=Math.min(...r2.lanes.map(l=>l.minR));
  if(!res||(r2.ok&&!res.ok)||(r2.ok===res.ok&&r2.mr>res.mr*1.15))res=r2}
 return res}
function chainPlan(wp,t0,tN,la,lb,count,o){
 const n=wp.length,T=wp.map((p,i)=>{if(i===0)return[t0.x,t0.z];if(i===n-1)return[tN.x,tN.z];const a=wp[i-1],b=wp[i+1],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1;return[dx/l,dz/l]});
 const offs=(nodes,c,t)=>{const nx=-t[1],nz=t[0];return nodes.map(nd=>(nd.x-c.x)*nx+(nd.z-c.z)*nz).sort((a,b)=>a-b)};
 const oA=offs(la,wp[0],T[0]),oB=offs(lb,wp[n-1],T[n-1]),std=[];for(let k=0;k<count;k++)std.push((k-(count-1)/2)*LANE);
 // hauteurs du centre avec pente limitée
 const cum=[0];for(let i=1;i<n;i++)cum.push(cum[i-1]+Math.hypot(wp[i].x-wp[i-1].x,wp[i].z-wp[i-1].z));
 const ys=wp.map(p=>nodeY(p.x,p.z));ys[0]=la[0].y;ys[n-1]=lb[0].y;for(let i=1;i<n-1;i++)if(W.h0At(wp[i].x,wp[i].z)<.4)ys[i]=Math.max(ys[i],3.4);const g=o.pm||GRADE*.85;
 for(let i=1;i<n-1;i++)ys[i]=Math.min(ys[i],ys[i-1]+g*(cum[i]-cum[i-1]));for(let i=n-2;i>0;i--)ys[i]=Math.min(ys[i],ys[i+1]+g*(cum[i+1]-cum[i]));
 for(let i=1;i<n-1;i++)ys[i]=Math.max(ys[i],ys[i-1]-g*(cum[i]-cum[i-1]));for(let i=n-2;i>0;i--)ys[i]=Math.max(ys[i],ys[i+1]-g*(cum[i+1]-cum[i]));

 const res={lanes:[],cost:0,ok:true,why:'',auto:true,o:{...o}},tc=TTYPE[o.type].c+(o.elec?ELEC.c:0);
 for(let k=0;k<count;k++){
  const off=i=>i===0?oA[k]:i===n-1?oB[k]:std[k];
  const P=i=>{const t=T[i];return[wp[i].x-t[1]*off(i),wp[i].z+t[0]*off(i)]};
  for(let i=0;i<n-1;i++){const p0=P(i),p3=P(i+1),d=Math.hypot(p3[0]-p0[0],p3[1]-p0[1])*.36;
   const p=[p0,[p0[0]+T[i][0]*d,p0[1]+T[i][1]*d],[p3[0]-T[i+1][0]*d,p3[1]-T[i+1][1]*d],p3];
   const na=i===0?la[k]:null,nb=i===n-2?lb[k]:null,ya=i===0?la[k].y:ys[i],yb=i===n-2?lb[k].y:ys[i+1];
   const sm=sampleBz(p),len=sm[sm.length-1].s,ln={p,na,nb,ts:T[i],te:T[i+1],ya,yb,sm,len,ok:true,why:''};
   if(!profile(sm,ya,yb,o.flat,o.pm)){ln.ok=false;ln.why='Pente trop forte'}const mr=minRadius(sm);ln.minR=mr;if(mr<RMIN){ln.ok=false;ln.why='Courbe trop serrée'}
   for(const q of sm){if(W.inds.some(dd=>Math.hypot(dd.x-q.x,dd.z-q.z)<50)){ln.ok=false;ln.why='Une industrie bloque le tracé';break}
    if(q.s>3&&q.s<len-3&&inStation(q.x,q.z,1)){ln.ok=false;ln.why='Une gare bloque le tracé';break}}
   let br=0,tn=0;for(let j=1;j<sm.length;j++){if(sm[j].br)br+=sm[j].s-sm[j-1].s;if(sm[j].tn)tn+=sm[j].s-sm[j-1].s}ln.tun=tn;ln.cost=len*tc+br*BRIDGE_C+tn*TUNNEL_C;res.cost+=ln.cost;res.lanes.push(ln);if(!ln.ok&&res.ok){res.ok=false;res.why=ln.why}}}
 res.cost=Math.round(res.cost/100)*100;return res}
