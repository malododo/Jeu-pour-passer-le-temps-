/* Simulation : temps, gares, lignes, trains, économie, objectifs */
'use strict';
const MONTH=30,GAP=.6,BRAKE=.75,R_ST=240;
const MOIS=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
const LINE_COLS=['#e0552b','#2f7fd1','#2e9e5b','#c9a227','#8e44ad','#16a2a2','#d63c78','#6d7f2a'];
const LIVERIES=['#2f5a3a','#1f3f66','#7a2a24','#2b2b2b','#c75a1c','#2f6fb5','#c58a2a','#e6702e','#6f2f6f','#3f6f6a','#ece6d6','#8a1c2b'];
const STYLES=[{n:'Brique',y:1850},{n:'Pierre',y:1880},{n:'Moderne',y:1950}];
const G={money:120000,month:0,loan:0,obj:0,nid:1,xp:0,lvl:1,lines:[],trains:[],buses:[],stats:{del:0,pax:0,dbl:0,bus:0},yr:{inc:0,cost:0},lyr:{inc:0,cost:0},spd:1,acc:0,puffs:[],pops:[]};
const LEVELS=[{n:'Compagnie d’omnibus',xp:0,loan:150000,u:['Arrêts et lignes de bus','Omnibus à chevaux']},
 {n:'Chemin de fer local',xp:80000,loan:1000000,u:['Voies ferrées simples','Tracé automatique entre deux gares','Gares jusqu’à 8 voies','Locomotives et voitures voyageurs']},
 {n:'Réseau régional',xp:600000,loan:3000000,u:['Wagons de marchandises','Voies doubles','Gares de 10 voies et quais longs','Ports, bateaux et camions de fret']},
 {n:'Grande compagnie',xp:2500000,loan:8000000,u:['Voies triples','Gares de 14 voies','Prêts jusqu’à 8 M€']},
 {n:'Empire du rail',xp:10000000,loan:20000000,u:['Prêts jusqu’à 20 M€','Prestige !']}];
const can=k=>({rail:2,station:2,freight:3,double:3,auto:2,triple:4,st3:3,st4:4,st6:5,st8:6,long:3,port:3}[k]||1)<=G.lvl;
function checkLevel(){while(G.lvl<LEVELS.length&&G.xp>=LEVELS[G.lvl].xp){G.lvl++;if(typeof levelUp==='function')levelUp(G.lvl)}}
const YEAR0=1900,year=()=>YEAR0+Math.floor(G.month/12);
const fmt=n=>(n<0?'−':'')+Math.round(Math.abs(n)).toLocaleString('fr-FR')+' €';
const fmtk=n=>Math.abs(n)>=1e6?(n<0?'−':'')+(Math.abs(n)/1e6).toLocaleString('fr-FR',{maximumFractionDigits:2})+' M€':fmt(n);
const TOWN_ACC=['pax','march','carburant','acier'];
const accepts=(st,c)=>TOWN_ACC.includes(c)?st.towns.length>0:st.inds.some(k=>(INDT[W.inds[k].type].acc||[]).includes(c));
const supplies=st=>{const r=[];if(st.towns.length)r.push('pax');for(const k of st.inds){const p=INDT[W.inds[k].type].prod||INDT[W.inds[k].type].out;if(p&&!r.includes(p))r.push(p)}return r};
function spend(v,what){G.money-=v;G.yr.cost+=v;const c=G.yr.cat||(G.yr.cat={});const k=what||'build';c[k]=(c[k]||0)+v}
function earn(v,what){G.money+=v;G.yr.inc+=v;if(what!=='_'){const c=G.yr.icat||(G.yr.icat={});const k=what||'other';c[k]=(c[k]||0)+v}G.xp+=v;checkLevel()}

/* ---------- gares ---------- */
function townRad(t){const n=townCount(t);return n?t.slots[n-1].d*.8:60}
function catchment(st){st.towns=[];st.inds=[];W.towns.forEach((t,k)=>{if(Math.hypot(t.x-st.x,t.z-st.z)<R_ST+townRad(t)*.6)st.towns.push(k)});
 W.inds.forEach((d,k)=>{if(Math.hypot(d.x-st.x,d.z-st.z)<R_ST+30)st.inds.push(k)})}
function stationName(x,z){let t=W.towns[0],bd=1e9;for(const o of W.towns){const d=Math.hypot(o.x-x,o.z-z);if(d<bd){bd=d;t=o}}
 let base=t.name;let di=null,dd=1e9;for(const o of W.inds){const d=Math.hypot(o.x-x,o.z-z);if(d<dd){dd=d;di=o}}
 if(bd>R_ST+townRad(t)&&di&&dd<R_ST+30)base=INDT[di.type].s+' '+deN(di.near);
 else if(bd>townRad(t)*.7){const dx=x-t.x,dz=z-t.z;base+=' '+(Math.abs(dx)>Math.abs(dz)?(dx>0?'Est':'Ouest'):(dz>0?'Sud':'Nord'))}
 let n=base,k=2;const names=[...TK.sts.values()].map(s=>s.name);while(names.includes(n))n=base+' '+k++;return n}
function newStation(x,z,ang,n,len,style){return{id:G.nid++,vp:W.gv>=7?1:0,x,z,ang,n,len,style,cargo:{},served:false,towns:[],inds:[],name:''}}

/* ---------- trains ---------- */
/* trains modernes réversibles : une motrice (ou une voiture-pilote motorisée) à chaque bout, plus de demi-tour de la locomotive au terminus */
function isPP(cons){const v=cons&&cons.length>1&&VEHI[cons[0]];return!!(v&&v.k==='loco'&&v.y>=1955&&!/^steam|^railcar|^ter$/.test(v.mod||''))}
function consInfo(cons){let L=0,wt=0,pw=0,vmax=999,cap={},price=0,run=0,elec=false;cons.forEach((id,i)=>{const v=VEHI[id];L+=v.len+(i?GAP:0);wt+=v.wt;price+=v.p;run+=v.run;vmax=Math.min(vmax,v.vmax);
 if(v.k==='loco'){pw+=v.pw;if(v.elec)elec=true}else cap[v.cg]=(cap[v.cg]||0)+v.cap});
 if(isPP(cons)){const v=VEHI[cons[0]];L+=v.len+GAP;wt+=v.wt;pw+=v.pw*.8;price+=Math.round(v.p*.5);run+=Math.round(v.run*.3)}
 return{L,wt,pw,vmax:vmax/3.6,cap,price,run,elec,pp:isPP(cons)}}
function lineMinPlatform(line){let m=1e9;for(const id of line.stops){const st=TK.sts.get(id);if(st)m=Math.min(m,st.len)}return m}
function freePlatform(st,L,self,dest){let best=null,bs=-1,relie;for(const id of st.segs){const sg=TK.segs.get(id),r=TK.res.get(id);if(!sg||(r&&r!==self))continue;
 let sc=sg.len;if(dest){const ok=findRoute([{sg,dir:1,rem:sg.len},{sg,dir:-1,rem:sg.len}],new Set(dest.segs),{vmax:99,ignoreRes:true});if(!ok&&relie===undefined)relie=st.segs.some(i=>{const g=TK.segs.get(i);return g&&findRoute([{sg:g,dir:1,rem:g.len},{sg:g,dir:-1,rem:g.len}],new Set(dest.segs),{vmax:99,ignoreRes:true})});if(!ok&&relie)continue;/* jamais un quai sans voie vers la destination */sc+=ok?1e5:0}
 if(sc>bs){bs=sc;best=sg}}return best}
function buyTrain(line,cons,liv,name){
 const ci=consInfo(cons),st=TK.sts.get(line.stops[0]);if(!st)return'Ligne sans gare';if(G.money<ci.price)return'Fonds insuffisants';
 const sg=freePlatform(st,ci.L,-1,TK.sts.get(line.stops[1%line.stops.length]));if(!sg)return'Aucun quai libre à '+st.name;
 const tr={id:G.nid++,name:name||('Train '+(G.trains.length+1)),line:line.id,cons:cons.slice(),liv:liv,k:1%line.stops.length,st:'dwell',t:6,v:0,F:0,flip:false,
  cargo:cons.map(()=>({c:null,q:0,from:0,t0:0})),py:0,ply:0,built:year(),sm:0};
 placeAt(tr,sg,1);spend(ci.price,"buy");G.trains.push(tr);for(const id of line.stops){const s=TK.sts.get(id);if(s)s.served=true}return tr}
function placeAt(tr,sg,dir){const ci=consInfo(tr.cons),L=ci.L,len=sg.len,head=Math.min(len-1,Math.max(Math.min(L,len-1),len/2+L/2));
 const s=dir>0?head:len-head,tail=Math.max(0,Math.min(len,s-dir*L));
 tr.at={sg:sg.id,s,dir};tr.route=[{sg,dir,from:tail,to:s,c0:0,c1:Math.abs(s-tail),rel:false}];tr.F=Math.abs(s-tail);CT.prend(sg.id,tr.id,dir)}
function trLine(tr){return G.lines.find(l=>l.id===tr.line)}
function tryDepart(tr){
 const line=trLine(tr);if(!line||line.stops.length<2){tr.st='nopath';tr.t=3;tr.msg='Ligne incomplète';return}
 tr.k%=line.stops.length;const dst=TK.sts.get(line.stops[tr.k]);if(!dst){tr.st='nopath';tr.t=3;tr.msg='Gare supprimée';return}
 const ci=consInfo(tr.cons),sg=TK.segs.get(tr.at.sg);if(!sg){tr.st='nopath';tr.t=3;tr.msg='Voie supprimée';return}
 const dir=tr.at.dir,s=tr.at.s,tail=Math.max(0,Math.min(sg.len,s-dir*ci.L));
 const starts=[{sg,dir,rem:dir>0?sg.len-s:s,pen:0,rev:false,from:tail},{sg,dir:-dir,rem:-dir>0?sg.len-tail:tail,pen:30,rev:true,from:s}];
 const targets=new Set(dst.segs);if(targets.has(sg.id))targets.delete(sg.id);
 /* on laisse passer à son tour un train qui attend depuis longtemps en face */const part=!G.trains.some(o=>o!==tr&&o.st==='wait'&&(o.att||0)>20&&o.at&&dst.segs.includes(o.at.sg)),opts={train:tr.id,vmax:ci.vmax,elec:ci.elec,part};let r=findRoute(starts,targets,opts);
 if(!r){const r2=findRoute(starts,targets,{...opts,ignoreRes:true});tr.st=r2?'wait':'nopath';tr.t=r2?1.5:4;tr.msg=r2?'Attend une voie libre':(ci.elec?'Pas d’itinéraire électrifié vers ':'Pas d’itinéraire vers ')+dst.name;return}
 const pcs=[];let c=0;
 r.path.forEach(([g,d],i)=>{let from=d>0?0:g.len,to=d>0?g.len:0;if(i===0)from=r.start.from;
  if(i===r.path.length-1){const L=ci.L,u=Math.min(g.len-1.5,Math.max(Math.min(L,g.len-1.5),g.len/2+L/2));to=d>0?u:g.len-u}
  const l=Math.abs(to-from);pcs.push({sg:g,dir:d,from,to,c0:c,c1:c+l,rel:false,vm:Math.min(g.vmax,ci.vmax)});c+=l});
 if(r.start.rev)tr.flip=!tr.flip;
 tr.route=pcs;tr.F=Math.min(ci.L,Math.abs(s-tail));tr.st='run';tr.v=0;tr.msg='';tr.dst=dst.id;
 tr.att=0;tr.rs=CT.seq++;for(const p of pcs)CT.prend(p.sg.id,tr.id,p.dir);tr.ci=ci;if(typeof sfx==='function'&&Math.hypot(sg.sm[0].x-E.cam.tx,sg.sm[0].z-E.cam.tz)<Math.max(400,E.cam.dist*1.2)&&E.time-(G.lastWh||0)>3){G.lastWh=E.time;sfx('whistle')}}
function routePos(tr,d){const R=tr.route;let lo=0,hi=R.length-1;while(lo<hi){const m=(lo+hi+1)>>1;if(R[m].c0<=d)lo=m;else hi=m-1}
 const p=R[lo],u=Math.max(0,Math.min(p.c1-p.c0,d-p.c0)),q=segAt(p.sg,p.from+p.dir*u);q.tx*=p.dir;q.tz*=p.dir;return q}
function upTrain(tr,dt){
 if(tr.st!=='run'){if(tr.st==='wait')tr.att=(tr.att||0)+dt;tr.t-=dt;if(tr.t<=0)tryDepart(tr);
  const v=VEHI[tr.cons[0]];if(v.mod.startsWith('steam')&&Math.random()<dt*1.2)steamPuff(tr,.6);return}
 const R=tr.route,ci=tr.ci,L=ci.L,end=R[R.length-1].c1,F=tr.F;
 let va=Math.min(ci.vmax*speedMult()*wxSpeed(tr),Math.sqrt(2*BRAKE*Math.max(0,end-F))+.3);
 for(const p of R){if(p.c1<F-L)continue;if(p.c0<=F)va=Math.min(va,p.vm);else{const lim=Math.sqrt(p.vm*p.vm+2*BRAKE*(p.c0-F));if(lim<va)va=lim;if(p.c0-F>1500)break}}
 {/* train qui précède sur la même voie : on garde ses distances */const lim=CT.limite(tr,end);if(lim<end)va=Math.min(va,Math.sqrt(2*BRAKE*Math.max(0,lim-F)))}
 const mass=ci.wt+tr.cargo.reduce((a,c)=>a+(c.c==='pax'?c.q*.08:c.q),0);
 const acc=Math.max(.06,Math.min(1.1,ci.pw/(mass*Math.max(tr.v,3))));
 tr.v=tr.v<va?Math.min(va,tr.v+acc*dt):Math.max(va,tr.v-BRAKE*2*dt);tr.F+=tr.v*dt;
 for(let i=0;i<R.length-1;i++){const p=R[i];if(p.rel||p.c1>tr.F-L-2)continue;p.rel=true;if(!R.slice(i+1).some(q=>q.sg===p.sg))CT.lache(p.sg.id,tr.id)}
 const v0=VEHI[tr.cons[0]];if(v0.mod.startsWith('steam')){tr.sm-=dt;if(tr.sm<=0){tr.sm=.12+.35*(1-tr.v/ci.vmax);steamPuff(tr,1)}}
 if(tr.F>=end-.05){tr.F=end;arrive(tr)}}
/* jusqu'où ce train peut avancer sans rattraper ceux partis avant lui */
CT.limite=(tr,end)=>{let lim=end;const F=tr.F;for(const p of tr.route){if(p.c1<=F-1)continue;if(p.c0-F>1600)break;const m=CT.occ.get(p.sg.id);if(!m||m.size<2)continue;for(const oid of m.keys()){if(oid===tr.id)continue;const o=G.trains.find(t=>t.id===oid);if(!o||o.st!=='run'||o.rs>tr.rs)continue;const q=o.route.find(q=>q.sg===p.sg&&q.dir===p.dir);if(!q)continue;const tail=o.F-(o.ci?o.ci.L:60);if(tail<q.c0)lim=Math.min(lim,p.c0-5);else{const s=q.from+q.dir*(tail-q.c0),my=p.c0+(s-p.from)*p.dir;lim=Math.min(lim,my-14)}}}return lim};
function steamPuff(tr,k){if(G.spd>2&&Math.random()>2/G.spd)return;const L=tr.ci?tr.ci.L:consInfo(tr.cons).L,v=VEHI[tr.cons[0]],off=tr.flip?tr.F-L+2.2:tr.F-2.2;if(!tr.route)return;const q=routePos(tr,Math.max(0,off));if(q.tn)return;
 G.puffs.push({x:q.x,y:q.y+(v.mod==='steam2'?4.9:4.6),z:q.z,r:.7*k,l:0,m:2.6,vx:(Math.random()-.5)*.6+1.2,vy:2.2,vz:(Math.random()-.5)*.6,g:.92})}
function arrive(tr){
 const last=tr.route[tr.route.length-1],st=TK.sts.get(tr.dst);tr.at={sg:last.sg.id,s:last.to,dir:last.dir};tr.st='dwell';tr.v=0;
 for(const p of tr.route)if(p.sg.id!==last.sg.id)CT.lache(p.sg.id,tr.id);CT.prend(last.sg.id,tr.id,last.dir);
 const line=trLine(tr);let units=0;
 if(st){st.served=true;let inc=0;
  tr.cargo.forEach((cg,i)=>{if(!cg.q||!accepts(st,cg.c))return;const fr=TK.sts.get(cg.from),dist=fr?Math.hypot(fr.x-st.x,fr.z-st.z)/1000:.5;
   const secs=Math.max(5,(G.month+G.acc/MONTH-cg.t0)*MONTH),kmh=dist/(secs/3600);const sf=.65+.35*Math.min(1,kmh/90);
   const pay=cg.q*(CARGO[cg.c].b+Math.max(.3,dist)*CARGO[cg.c].r)*sf*revMult(st,true)*(cg.c==='pax'&&typeof lineFare==='function'?lineFare(line):1);inc+=pay;G.stats.del+=cg.q;if(cg.c==='pax')G.stats.pax+=cg.q;else G.stats.frt=(G.stats.frt||0)+cg.q;
   delivered(st,cg.c,cg.q,cg.from);
   units+=cg.q;cg.q=0;cg.c=null});
  if(inc>0){inc=Math.round(inc);earn(inc,'rail');tr.py+=inc;G.pops.push({x:st.x,y:st.y+16,z:st.z,t:'+'+fmt(inc),c:'#ffe27a',l:0})}
  // chargement
  const others=line?line.stops.filter(id=>id!==st.id).map(id=>TK.sts.get(id)).filter(Boolean):[];
  tr.cons.forEach((id,i)=>{const v=VEHI[id];if(!v.cap)return;const cg=tr.cargo[i];if(cg.q>0)return;const c=v.cg;
   if(!others.some(o=>accepts(o,c)))return;const q=Math.min(v.cap,Math.floor(st.cargo[c]||0));if(q<=0)return;st.cargo[c]-=q;cg.c=c;cg.q=q;cg.from=st.id;cg.t0=G.month+G.acc/MONTH;units+=q})}
 tr.t=10+units*.04;if(line)tr.k=(tr.k+1)%line.stops.length;checkObj()}
function sellTrain(tr){const ci=consInfo(tr.cons),age=year()-tr.built,val=ci.price*Math.max(.15,.55-age*.02);earn(val,'_');G.yr.inc-=val;G.xp-=val;
 CT.tout(tr.id);G.trains=G.trains.filter(t=>t!==tr);return val}
/* ---------- rendu des trains ---------- */
function trainMats(){const cnt={},lc={};for(const tr of G.trains){for(const id of tr.cons)cnt[id]=(cnt[id]||0)+1;if(isPP(tr.cons))cnt[tr.cons[0]]=(cnt[tr.cons[0]]||0)+1}
 for(const v of VEH)if(cnt[v.id]||typeof MOD.veh.$[v.id]!=='function')E.inst(MOD.veh[v.id],cnt[v.id]||0);{let nw=1;for(const k in cnt)if(VEHI[k].k==='wag')nw+=cnt[k];for(const k in MOD.load)E.inst(MOD.load[k],nw)}
 const m=new Float32Array(16);
 for(const tr of G.trains){if(!tr.route)continue;const ci=tr.ci||(tr.ci=consInfo(tr.cons)),L=ci.L,liv=C(tr.liv);let o=0;
  const CS=isPP(tr.cons)?[...tr.cons,tr.cons[0]]:tr.cons,nC=tr.cons.length;CS.forEach((id,i)=>{const v=VEHI[id],rear=i>=nC||(i>0&&v.k==='loco'&&TR11.tgv[id]&&VEHI[CS[i-1]].k==='wag');let fa,fb;if(!tr.flip){fa=tr.F-o;fb=fa-v.len}else{fa=tr.F-L+o;fb=fa+v.len}if(rear){const t=fa;fa=fb;fb=t}
   const A=routePos(tr,Math.max(0,fa)),B=routePos(tr,Math.max(0,fb));
   const cx=(A.x+B.x)/2,cy=(A.y+B.y)/2,cz=(A.z+B.z)/2;let dx=A.x-B.x,dy=A.y-B.y,dz=A.z-B.z;if(Math.hypot(dx,dz)<.01){dx=tr.flip?-A.tx:A.tx;dz=tr.flip?-A.tz:A.tz;dy=0}
   M4.basis(cx,cy+.36,cz,dx,dy,dz,1,m);const lv=v.k==='loco'||v.cg==='pax'?liv:C(v.col);E.put(MOD.veh[id],m,lv[0],lv[1],lv[2],1);
   const cg=i>=nC?null:tr.cargo[i];if(cg&&cg.q>0&&MOD.load[cg.c]&&!(typeof TR11!=='undefined'&&TR11.F[id])){const s=(v.len-1.6)*Math.min(1,.3+cg.q/v.cap*.7),mm=Float32Array.from(m);mm[0]*=v.len-1.6;mm[1]*=v.len-1.6;mm[2]*=v.len-1.6;
    if(cg.c==='charbon'||cg.c==='cereales'||cg.c==='fer'){const k=.25+.75*cg.q/v.cap;mm[4]*=k;mm[5]*=k;mm[6]*=k}E.put(MOD.load[cg.c],mm,1,1,1,1)}
   o+=v.len+GAP;if(i<nC){tr.pos=tr.pos||[];tr.pos[i]=[cx,cy,cz]}})}
 for(const v of VEH)if(typeof MOD.veh.$[v.id]!=='function')E.flush(MOD.veh[v.id]);for(const k in MOD.load)E.flush(MOD.load[k])}
function puffMats(dt){const P=G.puffs;for(const p of P){p.l+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.gr){p.vy-=p.gr*dt;p.r+=dt*(p.dr||0)}else{p.vy*=.985;p.r+=dt*1.6}}G.puffs=P.filter(p=>p.l<p.m);
 if(G.puffs.length>500)G.puffs.splice(0,G.puffs.length-500);E.inst(MOD.puff,G.puffs.length);const m=new Float32Array(16);
 for(const p of G.puffs){M4.trs(p.x,p.y,p.z,0,p.r,p.r*.8,p.r,m);const a=(1-p.l/p.m)*(p.a||.55);if(p.c)E.put(MOD.puff,m,p.c[0],p.c[1],p.c[2],a);else E.put(MOD.puff,m,p.g,p.g,p.g*.98,a)}E.flush(MOD.puff)}
function industrySmoke(dt){for(const d of W.inds){if(!d.served)continue;d.sm-=dt;if(d.sm>0)continue;d.sm=.5;const c=Math.cos(d.ry),s=Math.sin(d.ry),y0=W.hAt(d.x,d.z);
 const em=(lx,lz,h,g,r)=>G.puffs.push({x:d.x+lx*c+lz*s,y:y0+h,z:d.z-lx*s+lz*c,r,l:0,m:4,vx:1.6,vy:2.6,vz:.4,g});
 if(d.type==='centrale'){em(16,-8,59,.55,1.6);em(16,8,59,.55,1.6);em(-24,30,34,.97,4)}else if(d.type==='usine')em(28,10,33,.7,1.3);else if(d.type==='scierie')em(30,-16,23,.75,1)}}

/* ---------- mois ---------- */
function monthTick(){
 G.month++;const yr=year();
 for(const st of TK.sts.values())catchment(st);
 const allSt=[...TK.sts.values(),...RD.stops.values(),...RIV.stops.values()];
 if(typeof mobOn==='function'&&mobOn())mobTowns(allSt);else W.towns.forEach((t,k)=>{const cov=allSt.filter(s=>s.served&&s.towns.includes(k));
  if(cov.length){t.pop=Math.min((t.cum&&t.cum.length?t.cum[t.cum.length-1]:16000)*.98,t.pop*(1.005+(t.goods>0?.004:0)+(cov.some(s=>!s.bus)?.002:0))+2);const em=evPax(k);const D=typeof paxDemand==='function'?paxDemand(t,k):{w:t.pop/12,tou:0};for(const s of cov){const q=(D.w*(s.bus?.7:1)+D.tou*(s.bus?.5:1))/cov.length*em;addCargo(s,'pax',q);s.tq=(s.tq||0)*.7+D.tou*(s.bus?.5:1)/cov.length*em*.3;s.wq=(s.wq||0)*.7+D.w*(s.bus?.7:1)/cov.length*em*.3}}else t.pop*=1.001;t.goods=Math.max(0,(t.goods||0)*.85)});
 W.inds.forEach((d,k)=>{const cov=allSt.filter(s=>s.served&&s.inds.includes(k)),I=INDT[d.type];d.served=cov.length>0;if(!cov.length){d.last=0;return}
  if(I.prod){d.lvl=Math.min(4,d.lvl+.012);const p=I.base*d.lvl*evInd(k);d.last=p;for(const s of cov)addCargo(s,I.prod,p/cov.length)}
  if(I.out&&d.stock>0){const p=d.stock*.9;d.last=p;d.stock=0;for(const s of cov)addCargo(s,I.out,p/cov.length)}});
 const rm=DIFF[G.diff??1].run;let c=0;for(const tr of G.trains){const r=consInfo(tr.cons).run/12*rm*ageF(tr);c+=r;tr.py-=r}for(const b of G.buses){const r=RVEHI[b.v].run/12*rm*ageF(b);c+=r;b.py-=r}/* exploitation détaillée : personnel, énergie, entretien des véhicules ; voies ; gares ; intérêts */
 let ce=0;for(const tr of G.trains){const ci=consInfo(tr.cons);if(ci.elec)ce+=ci.run/12*rm*ageF(tr)*.1}
 spend(c*.45,'staff');spend(c*.33+ce,'energy');spend(c*.22-ce,'vmaint');
 spend(RD.stops.size*120/12,'stops');
 let tl=0;for(const sg of TK.segs.values())if(!sg.st)tl+=sg.len*(1+(sg.elec?.6:0)+(sg.type?.5*sg.type:0));spend(tl*3.2/12,'track');
 let cs=0;for(const st of TK.sts.values())cs+=stationCost(st)*.012/12;spend(cs,'stations');spend(G.loan*.05/12,'loan');
 if(G.month%12===0){G.lyr={...G.yr};G.yr={inc:0,cost:0};for(const tr of[...G.trains,...G.buses]){tr.ply=tr.py;tr.py=0}
  for(const v of RVEH)if(v.y===yr)toast('Nouveau véhicule routier : '+v.n,'good');
  const nv=VEH.filter(v=>v.y===yr);for(const v of nv)toast('Nouveau : '+v.n+(v.k==='loco'?' ('+v.vmax+' km/h)':''),'good');
  for(const t of TTYPE)if(t.y===yr&&yr>1900)toast('Nouvelle voie disponible : '+t.n,'good');if(yr===ELEC.y)toast('L’électrification des voies est disponible','good');
  for(const s of STYLES)if(s.y===yr&&yr>1900)toast('Nouveau style de gare : '+s.n,'good')}
 if(G.month%3===0)TK.townDirty=true;
 monthEvents();extrasMonth();recordStats();checkObj();if(SET.autosave)save()}
function addCargo(st,c,p){st.cargo[c]=Math.min(1500,(st.cargo[c]||0)+p)}

/* ---------- objectifs ---------- */
const OBJ=[
 {t:'Crée ta première ligne de bus : Construire → ⚡ Express, touche une ville puis « Ligne dans… ». (Ou pose deux arrêts avec l’outil Arrêt.)',ok:()=>RD.stops.size>=2,r:5000},
 {t:'Crée une ligne de bus : outil Lignes, touche les arrêts dans l’ordre.',ok:()=>G.lines.some(l=>l.bus&&l.stops.length>=2),r:5000},
 {t:'Mets un omnibus en service : outil Véhicules.',ok:()=>G.buses.length>=1,r:8000},
 {t:'Transporte 300 voyageurs.',ok:()=>G.stats.pax>=300,r:10000},
 {t:'Relie deux villes par une ligne de bus.',ok:()=>G.lines.some(l=>l.bus&&new Set(l.stops.map(id=>{const s=RD.stops.get(id);return s?s.towns[0]:-1})).size>=2),r:15000},
 {t:'Atteins le niveau 2 pour débloquer le train (80 000 € de recettes cumulées).',ok:()=>G.lvl>=2,r:20000},
 {t:'Relie deux villes par le train : ⚡ Express en mode Train, touche les deux villes. (Ou construis gares et voie toi-même.)',ok:()=>TK.sts.size>=2&&[...TK.segs.values()].some(s=>!s.st),r:40000},
 {t:'Mets un train en service sur une ligne.',ok:()=>G.trains.length>=1,r:60000},
 {t:'Transporte 10 000 voyageurs.',ok:()=>G.stats.pax>=10000,r:120000},
 {t:'Au niveau 3, dessers une industrie avec un train de marchandises.',ok:()=>W.inds.some(d=>d.served),r:150000},
 {t:'Construis une voie double.',ok:()=>G.stats.dbl>0,r:150000},
 {t:'Relie six villes à ton réseau.',ok:()=>W.towns.filter((t,k)=>[...TK.sts.values(),...RD.stops.values()].some(s=>s.served&&s.towns.includes(k))).length>=6,r:400000},
 {t:'Fais rouler 15 véhicules en même temps.',ok:()=>G.trains.length+G.buses.length>=15,r:500000},
 {t:'Fais rouler un train électrique (dès 1957).',ok:()=>G.trains.some(t=>consInfo(t.cons).elec),r:800000},
 {t:'Atteins 25 M€ de trésorerie nette.',ok:()=>G.money-G.loan>=25e6,r:1000000},
 {t:'Mets en service un TGV (dès 1981).',ok:()=>G.trains.some(t=>t.cons[0]==='tgv'),r:2000000}];
function checkObj(){while(G.obj<OBJ.length&&OBJ[G.obj].ok()){earn(OBJ[G.obj].r,'mis');toast('Objectif atteint ! +'+fmtk(OBJ[G.obj].r),'good');G.obj++}if(typeof hint==='function')hint()}

/* ---------- sauvegarde ---------- */
const KEY='ldh3d-3';
/* version du dessin de la carte : les rues ont été retracées, les anciennes parties replacent leurs arrêts */
const CARTEV=11;
function ser(){return{v:3,seed:W.seed,G:{gv:G.gv||1,mv:CARTEV,al:G.al,money:Math.round(G.money),month:G.month,loan:G.loan,obj:G.obj,nid:G.nid,stats:G.stats,yr:G.yr,lyr:G.lyr,xp:Math.round(G.xp),lvl:G.lvl,diff:G.diff,co:G.co,missions:G.missions,events:G.events,wx:G.wx,ach:G.ach,autoRenew:G.autoRenew,misOk:G.misOk,repaid:G.repaid,hist:(G.hist||[]).slice(-480),tod:G.tod},
 roads:RD.built||[],
 rivals:rivSer(),buses:G.buses.map(b=>({id:b.id,name:b.name,line:b.line,v:b.v,liv:b.liv,k:b.k,py:Math.round(b.py),ply:Math.round(b.ply),built:b.built,cur:b.cur})),
 stops:[...RD.stops.values()].map(s=>({id:s.id,e:s.e,s:s.s,x:s.x,z:s.z,ang:s.ang,name:s.name,cargo:s.cargo,served:s.served,m:s.m,y0:s.y0,lvl:s.lvl||0})),
 lines:G.lines,trains:G.trains.map(t=>({id:t.id,name:t.name,line:t.line,cons:t.cons,liv:t.liv,k:t.k,py:Math.round(t.py),ply:Math.round(t.ply),built:t.built,flip:t.flip})),
 order:TK.order||[],towns:W.towns.map(t=>({p:Math.round(t.pop),b:[...t.blocked],...(t.elan?{e:t.elan}:{})})),inds:W.inds.map(d=>({l:d.lvl,s:d.stock,x:Math.round(d.x),z:Math.round(d.z),r:+d.ry.toFixed(3)})),
 sts:[...TK.sts.values()].map(s=>({id:s.id,x:s.x,z:s.z,ang:s.ang,n:s.n,vp:s.vp?1:0,len:s.len,style:s.style,name:s.name,cargo:s.cargo,served:s.served,elec:s.elec,term:s.term?1:0,segIds:s.segs,nodeIds:s.nodes,lvl:s.lvl||0})),
 nodes:[...TK.nodes.values()].map(n=>[n.id,+n.x.toFixed(2),+n.z.toFixed(2),+n.y.toFixed(2),+n.ax.toFixed(5),+n.az.toFixed(5),n.st]),
 segs:[...TK.segs.values()].filter(s=>!s.st).map(s=>[s.id,s.a,s.b,s.p.map(q=>[+q[0].toFixed(2),+q[1].toFixed(2)]),s.type,s.elec?1:0,s.flat?1:0])}}
function save(){if(!G.started)return;try{localStorage.setItem(KEY,JSON.stringify(ser()))}catch(e){}}
function loadSave(){try{const s=localStorage.getItem(KEY);return s?JSON.parse(s):null}catch(e){return null}}
