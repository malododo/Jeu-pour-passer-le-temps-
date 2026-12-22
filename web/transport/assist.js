/* ---------- Liaison express : relier deux villes (ou desservir une ville) en un seul geste ----------
   Le joueur touche une ville de départ puis une ville d'arrivée. Le jeu place les arrêts ou les gares,
   trace la route ou la voie, crée la ligne et achète le véhicule. Tout est montré avec le prix avant de construire. */
function townAt(x,z){let best=null,bd=1e9;for(const t of W.towns){const d=Math.hypot(t.x-x,t.z-z)-t.Rs*1.1;if(d<bd){bd=d;best=t}}return bd<220?best:null}
function lkState(){if(!UI.link)UI.link={mode:'bus',a:null,b:null,plan:null};return UI.link}
function linkUndoTemp(L){const P=L.plan;if(!P||!P.temp)return;for(const s of P.temp)if(TK.sts.has(s.id))removeStation(s);
 if(P.snap)for(const[t,b]of P.snap)t.blocked=new Set(b);P.temp=null;TK.townDirty=true;RD.cutByStations();RD.needMesh=true;UI.ver++}
function linkReset(keepA){const L=lkState();linkUndoTemp(L);L.b=null;L.plan=null;if(!keepA)L.a=null;previewMesh([],true);if(UI.panelFn===linkPanel)closePanel()}
function linkHint(){const L=lkState();if(L.plan)return L.plan.ok?'Vérifie la liaison puis touche <b>Tout construire</b>.':esc(L.plan.why);
 if(!L.a)return L.mode==='rail'?'Liaison express en train : touche la <b>ville de départ</b>.':'Liaison express en bus : touche une <b>ville</b>.';
 return L.mode==='rail'?'Touche maintenant la <b>ville d’arrivée</b>.':'Touche une <b>autre ville</b> à relier, ou crée une ligne dans '+esc(L.a.name)+'.'}
function linkOpts(){const L=lkState();let h=segBtn([['bus','🚌 Bus'],['rail','🚆 Train',G.lvl<2]],L.mode,'lkmode');
 if(L.a&&!L.plan&&L.mode==='bus')h+='<button class="ob go" data-o="lkin" data-v="1">Ligne dans '+esc(L.a.name)+'</button>';
 if(L.a||L.plan)h+='<button class="ob" data-o="lkno" data-v="0">✕</button>';return h}
function linkTap(sx,sy){const L=lkState();if(L.plan)return;const w=pick(sx,sy);if(!w)return;const t=townAt(w[0],w[2]);if(!t)return toast('Touche une ville','bad');
 if(!L.a){L.a=t;vib(8);sfx('click');opts();hint();return}
 if(t===L.a){if(L.mode==='bus')return linkPlan(t,t);return toast('Choisis une autre ville','bad')}
 linkPlan(L.a,t)}

/* arrêts de bus : on réutilise ceux qui existent et on en place de nouveaux sur les rues */
function lkStops(t,targets,taken){const out=[];
 for(const[x,z]of targets){let ex=null,bd=150;for(const s of RD.stops.values()){if(s.m)continue;const d=Math.hypot(s.x-x,s.z-z);if(d<bd&&!taken.some(q=>q.id===s.id)){bd=d;ex=s}}
  if(ex){out.push({id:ex.id,x:ex.x,z:ex.z,e:ex.e,s:ex.s,old:true});taken.push(out[out.length-1]);continue}
  let best=null;for(const r of[45,90,140]){const sn=RD.snap(x,z,r);if(!sn)continue;const far=[...taken,...RD.stops.values()].every(q=>Math.hypot(q.x-sn.x,q.z-sn.z)>=115);if(far&&Math.hypot(sn.x-t.x,sn.z-t.z)<t.Rs*1.25){best=sn;break}}
  if(best){const q={x:best.x,z:best.z,e:best.e.id,s:best.s,sn:best};out.push(q);taken.push(q)}}
 return out}
function lkBusVeh(tram){const av=RVEH.filter(x=>!x.reg&&x.y<=year()&&vMode(x)==='route'&&!x.cg&&(tram||!/^tram/.test(x.mod)));return av.length?av[av.length-1]:null}
function lkRailCons(){const y=year(),lv=VEH.filter(x=>!x.reg&&x.k==='loco'&&x.y<=y&&!x.elec),wg=VEH.filter(x=>x.k==='wag'&&x.cg==='pax'&&x.y<=y);if(!lv.length||!wg.length)return null;
 const loco=lv.reduce((a,b)=>b.vmax>a.vmax||(b.vmax===a.vmax&&b.y>a.y)?b:a),w=wg[wg.length-1];return[loco.id,w.id,w.id,w.id]}
function lkSpot(t,o){const by=Math.atan2(o.z-t.z,o.x-t.x),y=year();let style=0;STYLES.forEach((s,i)=>{if(s.y<=y&&i<2)style=i});
 /* au bord de la ville bâtie, pas en plein champ */let fe=1;if(W.gv>=6&&t.slots&&t.slots.length){const n=Math.max(1,townCount(t)),fs=t.slots.slice(0,n).map(s=>s.f).sort((a,b)=>a-b);fe=Math.max(.35,fs[Math.floor(fs.length*.85)]||1)}
 const RFS=W.gv>=6&&!window.__lkWide?[fe*.9,fe*1.05,fe*1.2,fe*1.4,.8,1,1.2,1.45,1.75]:[.8,1,1.2,1.45,1.75];
 for(const len of[120,90])for(const rf of RFS)for(const dp of[0,.3,-.3,.6,-.6,1,-1,1.4,-1.4])for(const da of[0,.25,-.25,.5,-.5]){
  const a=by+dp,st=newStation(Math.round(t.x+Math.cos(a)*t.Rs*rf),Math.round(t.z+Math.sin(a)*t.Rs*rf),by+da,2,len,style);if(!stationCheck(st))return st}
 return null}
function lkStationOf(t,o){let best=null,bd=1e9;for(const s of TK.sts.values()){const d=Math.hypot(s.x-t.x,s.z-t.z);if(d<t.Rs*1.4+150&&d<bd){bd=d;best=s}}return best}

function linkPlan(A,B){const L=lkState();L.b=B;const P={ok:true,why:'',items:[],cost:0,mode:L.mode,A,B};L.plan=P;
 try{if(L.mode==='bus')lkPlanBus(P);else{lkPlanRail(P);/* second essai : gares plus à l'écart, mieux orientées vers la vallée */if(!P.ok&&W.gv>=6&&P.temp&&P.temp.length){linkUndoTemp(L);Object.assign(P,{ok:true,why:'',items:[],cost:0});window.__lkWide=1;try{lkPlanRail(P)}finally{window.__lkWide=0}}}}catch(e){console.error(e);P.ok=false;P.why='Impossible de calculer cette liaison'}
 if(P.ok&&P.cost>G.money){P.ok=false;P.why='Il manque '+fmt(P.cost-G.money)+' pour cette liaison'}
 opts();hint();openPanel(linkPanel);if(!P.ok)toast(P.why,'bad')}
function lkPlanBus(P){const{A,B}=P,taken=[],veh=lkBusVeh(A===B&&A.tier<=1);if(!veh){P.ok=false;P.why='Aucun bus disponible';return}
 let stops;
 if(A===B){const R=A.Rs,a0=A.ang||0;if((W.gv|0)>=6){/* ligne urbaine : boucle d'arrêts rapprochés autour du centre, ou du quartier le plus mal desservi */const C0=window.__lkCenter||{x:A.x,z:A.z},n=A.tier<=1?8:A.tier===2?5:3,rr=Math.min(R*.45,n*200/6.283);stops=lkStops(A,[[C0.x,C0.z],...Array.from({length:n},(_,k)=>[C0.x+Math.cos(a0+k/n*6.283)*rr,C0.z+Math.sin(a0+k/n*6.283)*rr])],taken)}else stops=lkStops(A,[[A.x+Math.cos(a0)*R*.15,A.z+Math.sin(a0)*R*.15],...[0,2.1,4.2].map(k=>[A.x+Math.cos(a0+k)*R*.55,A.z+Math.sin(a0+k)*R*.55])],taken)}
 else{const ab=Math.atan2(B.z-A.z,B.x-A.x),gv6=(W.gv|0)>=6;
  /* nouvelles parties : un arrêt tous les ~200 m dans la ville (chaque arrêt ne dessert que 100 m à pied) */
  const tg=(T,dir)=>{if(!gv6)return dir<0?[[T.x-Math.cos(ab)*T.Rs*.45,T.z-Math.sin(ab)*T.Rs*.45],[T.x+Math.cos(ab)*T.Rs*.1,T.z+Math.sin(ab)*T.Rs*.1]]:[[T.x-Math.cos(ab)*T.Rs*.1,T.z-Math.sin(ab)*T.Rs*.1],[T.x+Math.cos(ab)*T.Rs*.45,T.z+Math.sin(ab)*T.Rs*.45]];
   const n=T.tier<=1?5:T.tier===2?3:2,span=Math.min(T.Rs*.9,(n-1)*210),o=[];for(let i=0;i<n;i++){const f=n===1?0:-span/2+span*i/(n-1);o.push([T.x+Math.cos(ab)*f,T.z+Math.sin(ab)*f])}return o};
  stops=lkStops(A,tg(A,-1),taken).concat(lkStops(B,tg(B,1),taken))}
 {/* un arrêt sur un bout de rue isolé ne sert à rien : on le retire */const pk=q=>q.old?anyStop(q.id):q,near=(q,t)=>Math.hypot(q.x-t.x,q.z-t.z);
  const grp=A===B?[stops]:[stops.filter(q=>near(q,A)<=near(q,B)),stops.filter(q=>near(q,A)>near(q,B))];
  stops=[].concat(...grp.map(g=>{if(g.length<2)return g;let best=[];for(const q of g){const comp=g.filter(o=>o===q||(RD.route(pk(q),pk(o))&&RD.route(pk(o),pk(q))));if(comp.length>best.length)best=comp}return best.length?best:g.slice(0,1)}))}
 if(stops.length<2){P.ok=false;P.why='Pas assez de rues pour poser des arrêts ici';return}
 P.stops=stops;const nNew=stops.filter(s=>!s.old).length;
 // la route existe-t-elle entre les arrêts ? sinon on propose d'en construire une
 if(A!==B){const ia=stops.findIndex(s=>Math.hypot(s.x-B.x,s.z-B.z)<Math.hypot(s.x-A.x,s.z-A.z));const sa=stops[Math.max(0,ia-1)],sb=stops[Math.max(1,ia)];
  const pk2=q=>q.old?anyStop(q.id):q;if(!RD.route(pk2(sa),pk2(sb))||!RD.route(pk2(sb),pk2(sa))){const ab=Math.atan2(B.z-A.z,B.x-A.x);let na=roadSnap(A.x+Math.cos(ab)*A.Rs*.9,A.z+Math.sin(ab)*A.Rs*.9,A.Rs),nb=roadSnap(B.x-Math.cos(ab)*B.Rs*.9,B.z-Math.sin(ab)*B.Rs*.9,B.Rs);
   if((W.gv|0)>=6){/* la route part des rues où sont posés les arrêts : elles seront forcément reliées */const a2=roadSnap(pk2(sa).x,pk2(sa).z,40),b2=roadSnap(pk2(sb).x,pk2(sb).z,40);if(a2&&a2.kind)na=a2;if(b2&&b2.kind)nb=b2}
   const rp=na&&nb&&na.kind&&nb.kind?planRoad(na,nb):null;if(!rp||!rp.ok){P.ok=false;P.why=rp&&rp.why?'Route impossible : '+rp.why:'Aucune route ne relie ces villes';return}
   P.road=rp;let rl=0;for(let i=1;i<rp.pts.length;i++)rl+=Math.hypot(rp.pts[i].x-rp.pts[i-1].x,rp.pts[i].z-rp.pts[i-1].z);P.items.push(['Route de '+(rl/1000).toFixed(1)+' km entre les deux villes',rp.cost]);P.cost+=rp.cost;
   const sm=rp.pts.map((q,i)=>{const c=rp.pts[Math.min(rp.pts.length-1,i+1)],o=rp.pts[Math.max(0,i-1)],dx=c.x-o.x,dz=c.z-o.z,l=Math.hypot(dx,dz)||1;return{x:q.x,z:q.z,y:RD.y(q.x,q.z),tx:dx/l,tz:dz/l}});previewMesh([{sm}],true)}}
 if(!P.road){const pk3=q=>q.old?anyStop(q.id):q;for(let k=0;k<stops.length;k++){const a=pk3(stops[k]),b=pk3(stops[(k+1)%stops.length]);if(!RD.route(a,b)){P.ok=false;P.why='Ces arrêts ne sont pas reliés par la route';return}}}
 if(nNew)P.items.push([nNew+(nNew>1?' nouveaux arrêts':' nouvel arrêt')+(stops.length>nNew?' (+'+(stops.length-nNew)+' déjà en place)':''),nNew*2000]);P.cost+=nNew*2000;
 P.items.push(['Ligne de bus '+(A===B?'dans '+A.name:A.name+' ↔ '+B.name),0]);P.veh=veh;P.items.push(['1 × '+veh.n,veh.p]);P.cost+=veh.p}
function lkPlanRail(P){const{A,B}=P,cons=lkRailCons();if(!cons){P.ok=false;P.why='Aucun train disponible';return}
 P.snap=W.towns.map(t=>[t,new Set(t.blocked)]);P.temp=[];const sts=[];
 const mkSt=(t,o)=>{const g=lkSpot(t,o);if(!g)return null;const s=newStation(g.x,g.z,g.ang,g.n,g.len,g.style);lkTerm(s,t,o);s.y=g.y;s.elec=year()>=ELEC.y;s.name=stationName(s.x,s.z);buildStation(s);catchment(s);P.temp.push(s);P.items.push(['Gare '+deN(s.name),stationCost(s)]);P.cost+=stationCost(s);return s};
 for(const[t,o]of[[A,B],[B,A]]){let s=lkStationOf(t,o);if(!s){const g=lkSpot(t,o);if(!g){P.ok=false;P.why='Pas de place pour une gare à '+t.name;return}
   s=newStation(g.x,g.z,g.ang,g.n,g.len,g.style);lkTerm(s,t,o);s.y=g.y;s.elec=year()>=ELEC.y;s.name=stationName(s.x,s.z);buildStation(s);catchment(s);P.temp.push(s);P.items.push(['Gare '+deN(s.name),stationCost(s)]);P.cost+=stationCost(s)}
  sts.push(s)}
 TK.dirty=true;let ty=0;TTYPE.forEach((q,i)=>{if(q.y<=year()&&i<2)ty=i});
 /* deux grandes gares : double voie d'emblée si la compagnie en a les moyens */const nv=can('double')&&sts[0].n>=4&&sts[1].n>=4&&G.money>25e5?2:1;let p=autoPlan(sts[0],sts[1],{count:nv,type:ty,flat:false,elec:false,mode:'auto'});if(nv>1&&(!p||!p.ok))p=autoPlan(sts[0],sts[1],{count:1,type:ty,flat:false,elec:false,mode:'auto'});
 // gare existante mal orientée pour cette destination : on essaie une nouvelle gare tournée vers l'autre ville
 if((!p||!p.ok)&&sts.some(s=>!P.temp.includes(s))){const alt=sts.slice();[[A,B],[B,A]].forEach(([t,o],i)=>{if(!P.temp.includes(alt[i])){const n=mkSt(t,o);if(n)alt[i]=n}});TK.dirty=true;const q=autoPlan(alt[0],alt[1],{count:1,type:ty,flat:false,elec:false,mode:'auto'});if(q&&q.ok){p=q;sts[0]=alt[0];sts[1]=alt[1]}}
 if(!p||!p.ok){P.ok=false;P.why=(p&&p.why)||'Aucun tracé possible entre ces gares';return}
 P.track=p;P.sts=sts;let len=0;for(const l of p.lanes){const S=l.sm||[];for(let i=1;i<S.length;i++)len+=Math.hypot(S[i].x-S[i-1].x,S[i].z-S[i-1].z)}
 P.items.push([(p.o&&p.o.count>1?'Double voie ':'Voie ')+(len?(len/1000).toFixed(1)+' km':'')+' '+TTYPE[ty].n.toLowerCase(),p.cost]);P.cost+=p.cost;previewMesh(p.lanes,true);
 const ci=consInfo(cons);P.cons=cons;P.items.push(['Ligne '+A.name+' ↔ '+B.name,0]);P.items.push(['1 train : '+VEHI[cons[0]].n+' + 3 voitures',ci.price]);P.cost+=ci.price}

function lkName(o){return o.name||((INDT[o.type]?INDT[o.type].s:'Industrie')+(o.near?' de '+o.near:''))}
function linkPanel(){const L=lkState(),P=L.plan;if(!P)return closePanel();
 setPanel(head('Liaison express')+'<p class="sub">'+(P.mode==='bus'?'🚌 ':P.mode==='fret'?'📦 ':'🚆 ')+esc(P.A===P.B?'Ligne dans '+lkName(P.A):lkName(P.A)+' → '+lkName(P.B))+'</p>'+
  (P.items.length?'<div class="lkl">'+P.items.map(([n,c])=>'<div class="lki"><span>'+esc(n)+'</span><b>'+(c?fmt(c):'inclus')+'</b></div>').join('')+'<div class="lki tot"><span>Total</span><b>'+fmt(P.cost)+'</b></div></div>':'')+
  (P.ok?'':'<p class="sub bad">'+esc(P.why)+'</p>')+
  '<div class="acts stick"><button class="btn" data-a="lkgo"'+(P.ok?'':' disabled')+'>✓ Tout construire</button><button class="btn alt" data-a="lkno">Annuler</button></div>')}
function linkGo(){const L=lkState(),P=L.plan;if(!P||!P.ok)return;if(G.money<P.cost)return toast('Fonds insuffisants','bad');let line;
 if(P.mode==='bus'){if(P.road){applyRoad(P.road);spend(P.road.cost)}
  const ids=[];for(const q of P.stops){if(q.old){ids.push(q.id);continue}const sn=RD.snap(q.x,q.z,6)||q.sn;const st=placeStop(sn);spend(2000);ids.push(st.id)}
  const n=G.lines.filter(l=>lineMode(l)==='route').length+1;line={id:G.nid++,name:'Bus '+n,bus:true,color:LINE_COLS[G.lines.length%LINE_COLS.length],stops:ids};G.lines.push(line);
  for(const id of ids){const s=RD.stops.get(id);if(s)s.served=true}
  const r=buyBus(line,P.veh.id,G.co.color);if(typeof r==='string')toast(r,'bad')}
 else{for(const s of P.temp)spend(stationCost(s));P.temp=null;const made=buildPlan(P.track);if(!made){toast('La voie n’a pas pu être posée','bad');return}
  const n=G.lines.filter(l=>lineMode(l)==='rail').length+1;line={id:G.nid++,name:(P.mode==='fret'?'Fret ':'Ligne ')+n,bus:false,color:LINE_COLS[G.lines.length%LINE_COLS.length],stops:P.sts.map(s=>s.id)};G.lines.push(line);
  const r=buyTrain(line,P.cons,G.co.color);if(typeof r==='string')toast('Ligne créée, mais '+r.charAt(0).toLowerCase()+r.slice(1),'bad')}
 sfx('build');vib([10,40,10]);toast('Liaison '+(P.A===P.B?'dans '+lkName(P.A):lkName(P.A)+' ↔ '+lkName(P.B))+' en service !','good');
 L.plan=null;L.a=null;L.b=null;previewMesh([],true);UI.ver++;RD.needMesh=true;checkObj();save();UI.build=false;setTool('explore');UI.sel={k:'line',o:line};openPanel(linePanel)}

/* ---------- Express fret : relier une industrie à son client (usine, centrale, ville) ---------- */
function indAt(x,z){let b=null,bd=150;for(const d of W.inds){const q=Math.hypot(d.x-x,d.z-z);if(q<bd){bd=q;b=d}}return b}
function indProd(d){const I=INDT[d.type];return I.prod||I.out||null}
function lkFretCons(c){const y=year(),lv=VEH.filter(x=>x.k==='loco'&&x.y<=y&&!x.elec),wg=VEH.filter(x=>x.k==='wag'&&x.cg===c&&x.y<=y);if(!lv.length||!wg.length)return null;
 const loco=lv.reduce((a,b)=>(b.pw||0)>(a.pw||0)?b:a),w=wg[wg.length-1];return[loco.id,w.id,w.id,w.id,w.id]}
function lkSpotNear(p,o){const by=Math.atan2(o.z-p.z,o.x-p.x),y=year();let style=0;STYLES.forEach((s,i)=>{if(s.y<=y&&i<2)style=i});
 for(const len of[120,90])for(const rr of[110,140,170,200])for(const dp of[0,.4,-.4,.8,-.8,1.3,-1.3,1.8,-1.8,2.4,-2.4,3.1])for(const da of[0,.3,-.3]){
  const a=by+dp,st=newStation(Math.round(p.x+Math.cos(a)*rr),Math.round(p.z+Math.sin(a)*rr),by+da,2,len,style);if(!stationCheck(st))return st}return null}
function lkStationNearInd(d){let b=null,bd=R_ST-20;for(const s of TK.sts.values()){const q=Math.hypot(s.x-d.x,s.z-d.z);if(q<bd){bd=q;b=s}}return b}
function lkPlanFret(P){const{A,B,c}=P,cons=lkFretCons(c);if(!cons){P.ok=false;P.why='Aucun wagon pour '+((CARGO[c]&&CARGO[c].n)||c)+' cette année';return}
 P.snap=W.towns.map(t=>[t,new Set(t.blocked)]);P.temp=[];const sts=[];
 for(const[e,o]of[[A,B],[B,A]]){const isT=!!e.Rs;let s=isT?lkStationOf(e,o):lkStationNearInd(e);
  if(!s){const g=isT?lkSpot(e,o):lkSpotNear(e,o);if(!g){P.ok=false;P.why='Pas de place pour une gare près de '+(e.name||INDT[e.type].n);return}
   s=newStation(g.x,g.z,g.ang,g.n,g.len,g.style);lkTerm(s,t,o);s.y=g.y;s.elec=year()>=ELEC.y;s.name=stationName(s.x,s.z);buildStation(s);catchment(s);P.temp.push(s);P.items.push(['Gare '+deN(s.name),stationCost(s)]);P.cost+=stationCost(s)}
  sts.push(s)}
 if(!supplies(sts[0]).includes(c)){P.ok=false;P.why='La gare de départ ne dessert pas l’industrie';return}if(!accepts(sts[1],c)){P.ok=false;P.why='L’arrivée n’accepte pas cette marchandise';return}
 TK.dirty=true;let ty=0;TTYPE.forEach((q,i)=>{if(q.y<=year()&&i<2)ty=i});
 let p=autoPlan(sts[0],sts[1],{count:1,type:ty,flat:false,elec:false,mode:'auto'});
 // gare existante mal orientée pour cette destination : on essaie une nouvelle gare tournée vers l'autre ville
 if((!p||!p.ok)&&sts.some(s=>!P.temp.includes(s))){const alt=sts.slice();[[A,B],[B,A]].forEach(([t,o],i)=>{if(!P.temp.includes(alt[i])){const n=mkSt(t,o);if(n)alt[i]=n}});TK.dirty=true;const q=autoPlan(alt[0],alt[1],{count:1,type:ty,flat:false,elec:false,mode:'auto'});if(q&&q.ok){p=q;sts[0]=alt[0];sts[1]=alt[1]}}if(!p||!p.ok){P.ok=false;P.why=(p&&p.why)||'Aucun tracé possible';return}
 P.track=p;P.sts=sts;let len=0;for(const l of p.lanes){const S=l.sm||[];for(let i=1;i<S.length;i++)len+=Math.hypot(S[i].x-S[i-1].x,S[i].z-S[i-1].z)}P.items.push(['Voie '+(len?(len/1000).toFixed(1)+' km':''),p.cost]);P.cost+=p.cost;previewMesh(p.lanes,true);
 const ci=consInfo(cons);P.cons=cons;P.items.push(['Ligne de fret : '+((CARGO[c]&&CARGO[c].n)||c),0]);P.items.push(['1 train : '+VEHI[cons[0]].n+' + 4 × '+VEHI[cons[1]].n.toLowerCase(),ci.price]);P.cost+=ci.price}
{const _tap=linkTap;linkTap=function(sx,sy){const L=lkState();if(L.mode!=='fret')return _tap(sx,sy);if(L.plan)return;const w=pick(sx,sy);if(!w)return;
  if(!L.a){const d=indAt(w[0],w[2]);if(!d||!indProd(d))return toast('Touche une industrie qui produit (mine, forêt, ferme, puits…)','bad');L.a=d;L.c=indProd(d);vib(8);sfx('click');opts();hint();return}
  const d=indAt(w[0],w[2]),t=d?null:townAt(w[0],w[2]),c=L.c;let B=null;
  if(d&&d!==L.a&&(INDT[d.type].acc||[]).includes(c))B=d;else if(t&&TOWN_ACC.includes(c))B=t;
  if(!B)return toast('Choisis une destination qui accepte '+((CARGO[c]&&CARGO[c].n)||c)+(TOWN_ACC.includes(c)?' (une usine ou une ville)':' (une usine)'),'bad');
  L.b=B;const P={ok:true,why:'',items:[],cost:0,mode:'fret',A:L.a,B,c};L.plan=P;try{lkPlanFret(P)}catch(e){console.error(e);P.ok=false;P.why='Impossible de calculer cette liaison'}
  if(P.ok&&P.cost>G.money){P.ok=false;P.why='Il manque '+fmt(P.cost-G.money)+' pour cette liaison'}opts();hint();openPanel(linkPanel);if(!P.ok)toast(P.why,'bad')}}
{const _h=linkHint;linkHint=function(){const L=lkState();if(L.mode!=='fret'||L.plan)return _h();return!L.a?'Fret express : touche une <b>industrie</b> qui produit (mine, forêt, ferme…).':'Touche maintenant le <b>client</b> : une usine qui accepte '+esc((CARGO[L.c]&&CARGO[L.c].n)||L.c)+(TOWN_ACC.includes(L.c)?' ou une ville':'')+'.'}}
{const _o=linkOpts;linkOpts=function(){let h=_o();return h.replace('</div>',"<button data-o=\"lkmode\" data-v=\"fret\""+(lkState().mode==='fret'?' class="on"':'')+(can('freight')?'':' disabled')+">📦 Fret</button></div>")}}

/* Paris : les grandes gares sont des terminus en cul-de-sac, tournées vers la ville d'arrivée */
function lkTerm(s,t,o){if(!t||t.tier!==0){if(typeof stFront==='function'){const a0=s.ang,y0=s.y;const w=stationCheck(s);if(w){s.ang=a0;s.y=y0}delete s._acc}return}s.term=true;const f=stFrame(s.x,s.z,s.ang);if(f.d[0]*(o.x-s.x)+f.d[1]*(o.z-s.z)>0)s.ang+=Math.PI}
