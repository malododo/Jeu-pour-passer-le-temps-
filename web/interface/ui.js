/* Interface, gestes, panneaux, boucle */
'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const UI={tool:'explore',topt:{count:1,type:0,elec:false,mode:'draw',flat:false},sopt:{n:2,len:120,style:0,ang:0},dopt:'piece',sel:null,panelFn:null,anchor:null,plan:null,pend:null,apick:null,lpick:null,comp:null,follow:0,
 ghost:null,ghostSt:null,ghostWhy:'',ghostT:0,autoPitch:true,top:false,lineVer:-1,ver:0};
const ov=$('ov'),oc=ov.getContext('2d');let playing=false;
function toast(t,k){const T=$('toasts');T.innerHTML='';const e=document.createElement('div');e.className='toast'+(k?' '+k:'');e.textContent=t;T.appendChild(e);setTimeout(()=>e.remove(),k==='bad'?3000:2200)}
function resize(){E.resize();ov.width=E.cv.width;ov.height=E.cv.height}
const wpp=()=>2*E.cam.dist*Math.tan(E.cam.fov/2)/E.H;
const pick=(x,y)=>E.pick(x,y,W.pickH);

/* ---------- monde ---------- */
function resetAll(cfg){cfg=cfg||{};TK.nodes.clear();TK.segs.clear();TK.sts.clear();TK.res.clear();CT.occ.clear();TK.nid=1;TK.sid=1;TK.dirty=true;SC.marks=[];RD.built=[];const d=cfg.diff??1;
 Object.assign(G,{money:DIFF[d].money,month:0,loan:0,obj:0,nid:1,xp:0,lvl:1,lines:[],trains:[],buses:[],stats:{del:0,pax:0,dbl:0,bus:0,frt:0},yr:{inc:0,cost:0},lyr:{inc:0,cost:0},acc:0,puffs:[],pops:[],started:false,
  diff:d,co:{name:cfg.name||'Compagnie du Grand Départ',color:cfg.color||'#e0552b'},missions:[],events:[],hist:[],feed:[],tod:.32});mRng=null;eRng=null}
function newWorld(seed,cfg){/* toute nouvelle partie se joue sur la France préparée ; les hasards de la partie ont leur propre numéro */const neuve=!cfg||cfg.money===undefined;if(neuve&&CARTE.la())seed=CARTE.graine;resetAll(cfg);if(neuve)G.al=(Math.random()*1e9)|0;W.gv=cfg&&cfg.money!==undefined?(cfg.gv||1):7;G.gv=W.gv;/* nouvelles parties : carte dessinée 32 × 22 km (refonte) ; les anciennes parties gardent leur carte */{const big=W.gv>=6;WD.MW=W.gv>=7?C7.MW:big?36000:24000;WD.MD=W.gv>=7?C7.MD:big?24000:16000;WD.NX=WD.MW/WD.G+1;WD.NZ=WD.MD/WD.G+1}freeTowns();W.gen(seed);rivInit();E.setHeightMap(W.H0,WD.NX,WD.NZ,WD.MW,WD.MD);W.buildTerrain();rebuildTrees();rebuildTowns(1900,true);rebuildTrackMesh();UI.ver++;UI.mm=null}
/* L'aviation a été retirée du jeu : les aéroports, lignes aériennes et avions d'une ancienne sauvegarde sont retirés et remboursés. */
const AIR_OLD=new Set(['av1','av2','avf','av3','av4']),AIR_PRICE={av1:180000,av2:380000,avf:220000,av3:1600000,av4:4200000};
function purgeAir(d){let ref=0;const air=new Set((d.stops||[]).filter(s=>s.m==='air').map(s=>s.id));if(!air.size&&!(d.buses||[]).some(b=>AIR_OLD.has(b.v)))return 0;
 d.stops=(d.stops||[]).filter(s=>!air.has(s.id));ref+=air.size*260000;
 const gone=new Set((d.lines||[]).filter(l=>l.m==='air'||l.stops.some(id=>air.has(id))).map(l=>l.id));d.lines=(d.lines||[]).filter(l=>!gone.has(l.id));
 d.buses=(d.buses||[]).filter(b=>{if(AIR_OLD.has(b.v)||gone.has(b.line)){ref+=Math.round((AIR_PRICE[b.v]||0)*.6);return false}return true});d.G.money=(d.G.money||0)+ref;return ref}
function restore(d){const refAir=purgeAir(d);newWorld(d.seed,d.G);const redes=(d.G.gv|0)>=7&&(d.G.mv|0)!==CARTEV;Object.assign(G,d.G);
 if(redes){/* partie commencée avant le nouveau tracé des rues : chaque arrêt rejoint la rue la plus proche, les parcelles sont recalculées */const perdu=new Set();const pose=L=>(L||[]).filter(s=>{if(s.e==null&&s.m)return true;const q=RD.snap(s.x,s.z,900);if(!q){perdu.add(s.id);return false}const P=q.e.pts,b=P[Math.min(P.length-1,q.i+1)],a=P[Math.max(0,q.i-1)];s.e=q.e.id;s.s=q.s;s.x=q.x;s.z=q.z;s.ang=Math.atan2(b.z-a.z,b.x-a.x);return true});
  d.stops=pose(d.stops);if(d.rivals&&d.rivals.stops)d.rivals.stops=pose(d.rivals.stops);if(perdu.size){for(const l of d.lines||[])l.stops=l.stops.filter(id=>!perdu.has(id));d.lines=(d.lines||[]).filter(l=>l.stops.length>1);const ok=new Set(d.lines.map(l=>l.id));d.buses=(d.buses||[]).filter(b=>ok.has(b.line));d.trains=(d.trains||[]).filter(t=>ok.has(t.line))}
  setTimeout(()=>{try{toast('Les villes ont été redessinées : tes arrêts ont été replacés sur les nouvelles rues','good')}catch(e){}},2500)}
G.feed=[];if(refAir)setTimeout(()=>{try{toast('L’aviation n’existe plus dans le jeu : aéroports et avions retirés, '+fmt(refAir)+' remboursés','good')}catch(e){}},1500);
 d.towns.forEach((t,k)=>{const o=W.towns[k];if(o){if(redes){if(k<C7.towns.length)o.pop=t.p;return}o.pop=t.p;if(t.e){o.elan=null;for(const[a,n]of t.e)TAILLE.elan(o,a,n)}o.blocked=new Set(t.b)}});setTimeout(()=>{try{reblockAll()}catch(e){console.error(e)}},0);d.inds.forEach((o,k)=>{if(W.inds[k]){W.inds[k].lvl=o.l;W.inds[k].stock=o.s;if(!redes&&o.x!=null&&W.gv>=7&&Math.hypot(o.x-W.inds[k].x,o.z-W.inds[k].z)>4)POSE7.deplacer(W.inds[k],o.x,o.z,o.r)}});if(redes)try{POSE7.suivre(d)}catch(e){console.error('industries',e)}
 for(const n of d.nodes){TK.nodes.set(n[0],{id:n[0],x:n[1],z:n[2],y:n[3],ax:n[4],az:n[5],segs:[],st:n[6]});TK.nid=Math.max(TK.nid,n[0]+1)}
 for(const s of d.sts){const st=newStation(s.x,s.z,s.ang,s.n,s.len,s.style);Object.assign(st,{id:s.id,vp:s.vp||0,name:s.name,cargo:s.cargo||{},served:s.served,elec:s.elec,term:!!s.term,segIds:s.segIds,nodeIds:s.nodeIds,lvl:s.lvl||0});
  const n0=TK.nodes.get(s.nodeIds[0]);st.y=n0?n0.y:W.hAt(s.x,s.z)+.25;buildStation(st);catchment(st)}
 for(const s of d.segs){const a=TK.nodes.get(s[1]),b=TK.nodes.get(s[2]);if(!a||!b)continue;const sg=mkSeg(a,b,s[3],{id:s[0],type:s[4],elec:!!s[5],flat:!!s[6]});
  const pts=[];for(const q of sg.sm)if(!q.br&&!q.tn)pts.push({x:q.x,z:q.z,h:q.y-.5});W.deform(pts,3.6,11);clearTreesNear(sg.sm.filter(q=>!q.tn),7.5)}
 for(const r of d.roads||[]){const a=roadSnap(r[0],r[1],2),b=roadSnap(r[2],r[3],2),p=planRoad(a,b);applyRoad(p)}
 for(const s of d.stops||[]){const st={...s,bus:true,towns:[],inds:[],n:1};if(st.m)terminalGround(st);RD.stops.set(st.id,st);stopCatch(st)}
 G.lines=d.lines||[];
 for(const t of d.trains||[]){const line=G.lines.find(l=>l.id===t.line);if(!line)continue;const n=line.stops.length;let placed=false;
  const tr={...t,st:'dwell',t:4+Math.random()*6,v:0,F:0,cargo:t.cons.map(()=>({c:null,q:0,from:0,t0:0})),sm:0};
  for(let j=0;j<n&&!placed;j++){const st=TK.sts.get(line.stops[(t.k-1+n+j)%n]);if(!st)continue;const sg=freePlatform(st,0,-1,TK.sts.get(line.stops[(t.k+j)%n]));if(sg){placeAt(tr,sg,1);tr.k=(t.k+j)%n;placed=true}}
  if(placed)G.trains.push(tr)}
 rivLoad(d.rivals);for(const b of d.buses||[])if(RD.stops.has(b.cur))G.buses.push({...b,bus:true,st:'dwell',t:2+Math.random()*5,sp:0,F:0,path:null,cargo:{c:null,q:0,from:0,t0:0}});
 RD.cutByStations();rebuildTrees();rebuildTrackMesh();rebuildTowns(year(),true);UI.ver++}

/* ---------- outils ---------- */
const TOOLV={rail:2,station:2,port:3};
const TNAME={link:'Liaison express',depot:'Dépôt',rail:'Voie',station:'Gare',road:'Route',stop:'Arrêt',port:'Port',metro:'Métro',demolish:'Démolir'};
const HINTS={metro:'Touche une rue de Paris (dès 1900) ou d’une grande ville (dès 1975) pour ouvrir une station de métro (150 000 €, tunnel compris). Les stations se relient ensuite avec l’outil Lignes ; chaque station dessert environ 400 m alentour.',depot:'Touche un endroit d’une ville, près d’une rue. Le dépôt réduit de 25 % l’entretien des véhicules des lignes qui desservent la ville.',port:'Touche la rive d’un fleuve ou de la mer pour construire un port ('+PORT_COST.toLocaleString('fr-FR')+' €).',road:'Touche le point de départ (sur une route ou en pleine nature), puis le point d’arrivée. 60 €/m.',stop:'Touche une rue ou une route pour poser un arrêt de bus (2 000 €).',station:'Touche l’endroit voulu (ou fais glisser la carte), oriente avec ⟲ ⟳, puis <b>Construire</b>. Vert = possible, rouge = impossible.',
 lines:'Une ligne relie des arrêts ou des gares dans l’ordre. Les véhicules la parcourent en boucle.',veh:'Achète des bus et des trains pour tes lignes.',demolish:'Touche une voie, une gare ou un arrêt.'};
function hint(){const h=$('hint');let t;
 if(UI.tool==='link')t=linkHint();
 else if(UI.lpick)t='Touche les '+({bus:'arrêts',rail:'gares',eau:'ports',metro:'stations de métro'}[UI.lpick.kind]||'arrêts, gares, ou ports')+' dans l’ordre. <b>'+UI.lpick.stops.length+'</b> choisi'+(UI.lpick.stops.length>1?'s':'')+'.';
 else if(UI.tool==='road')t=UI.rpend?'Vérifie le tracé puis touche <b>Construire</b>.':UI.ranchor?'Touche le point d’arrivée de la route.':HINTS.road;
 else if(UI.tool==='rail'){if(UI.topt.mode==='auto')t=UI.pend?'Vérifie le tracé puis touche <b>Construire</b>.':UI.apick?'Touche maintenant la gare d’arrivée.':'Touche la gare de départ puis la gare d’arrivée : le tracé se calcule tout seul.';
  else t=UI.pend?'Ajuste en touchant un autre point, puis <b>Construire</b>.':UI.anchor?'Touche le point d’arrivée.':'Touche un point de départ (bout de voie ou de gare), puis le point d’arrivée. Tu peux aussi glisser.'}
 else if(HINTS[UI.tool])t=HINTS[UI.tool];
 else t=G.obj<OBJ.length?'<b>Objectif</b> · '+OBJ[G.obj].t:'Tous les objectifs sont atteints. Fais grandir ton empire !';
 if(UI.lastHint!==t){UI.lastHint=t;h.innerHTML=t;h.classList.remove('fade');clearTimeout(UI.hintT);if(t)UI.hintT=setTimeout(()=>h.classList.add('fade'),4200)}}
function lockTools(){for(const b of document.querySelectorAll('#sub button')){const lv=+(b.dataset.lv||1);b.classList.toggle('lock',G.lvl<lv)}}
function clearPlan(){if(UI.link)linkReset();UI.anchor=null;UI.plan=null;UI.pend=null;UI.apick=null;UI.ranchor=null;UI.rpend=null;previewMesh([],true)}
function setTool(t){const lv=TOOLV[t]||1;if(G.lvl<lv){toast('Débloqué au niveau '+lv+' : '+LEVELS[lv-1].n,'bad');return}
 UI.tool=t;clearPlan();UI.lpick=null;UI.selSeg=null;selMesh(null);
 for(const b of document.querySelectorAll('#sub button'))b.classList.toggle('on',b.dataset.t===t);dockState();
 closePanel();if(t==='station'){let tw=null,bd=1e9;for(const o of W.towns){const d=Math.hypot(o.x-E.cam.tx,o.z-E.cam.tz);if(d<bd){bd=d;tw=o}}if(tw&&!UI.sopt.set)UI.sopt.ang=tw.ang;UI.ghost=null;
  if(UI.sopt.n>maxSt())UI.sopt.n=maxSt();if(UI.sopt.len>120&&!can('long'))UI.sopt.len=120}
 if(t==='rail'){if(UI.topt.count>maxTk())UI.topt.count=maxTk();if(!UI.topt.userSet)UI.topt.mode=TK.sts.size>=2?'auto':'draw'}
 if(t==='lines'&&!G.lines.length)openPanel(linesPanel);if(t==='veh')openPanel(vehPanel);opts();hint();sfx('click')}
function dockState(){const b=UI.build,t=UI.tool;$('sub').hidden=!b;document.body.classList.toggle('subo',!!b);for(const x of document.querySelectorAll('#dock button')){const d=x.dataset.d;x.classList.toggle('open',d==='build'&&b);x.classList.toggle('on',(d==='build'&&TNAME[t])||d===t||(d==='missions'&&UI.panelFn===missionsPanel)||(d==='company'&&UI.panelFn===menuPanel))}}
const maxSt=()=>[2,8,10,14,14][Math.max(0,Math.min(4,G.lvl-1))],maxTk=()=>can('triple')?3:can('double')?2:1;
function segBtn(items,cur,act){return'<div class="seg">'+items.map(([v,l,dis])=>'<button data-o="'+act+'" data-v="'+v+'"'+(v===cur?' class="on"':'')+(dis?' disabled':'')+'>'+l+'</button>').join('')+'</div>'}
function opts(){const o=$('opts'),y=year();let h='';
 if(UI.tool==='lines'&&G.lines.length&&!UI.lpick&&UI.panelFn!==linesPanel)h='<button class="lsbtn" data-o="lslist">☰ Mes lignes · '+G.lines.length+'</button>';
 else if(UI.tool==='link')h=linkOpts();
 else if(UI.tool==='depot')h=segBtn([['bus','🚌 Bus · 25 k€'],['rail','🚆 Trains · 60 k€',G.lvl<2]],UI.depk||'bus','depk');
 else if(UI.tool==='rail'){const t=UI.topt;
  if(UI.pend){const p=UI.pend;h='<button class="ob" data-o="cancel" data-v="0">✕ Annuler</button><button class="ob '+(p.ok?'ok':'')+'" data-o="confirm" data-v="0"'+(p.ok?'':' disabled')+'>'+(p.ok?'✓ Construire · '+fmtk(p.cost):esc(p.why))+'</button>'}
  else h=segBtn([['draw','Tracer'],['auto','Relier 2 gares']],t.mode,'mode')+segBtn([[1,'1 voie'],[2,'2 voies',maxTk()<2],[3,'3 voies',maxTk()<3]],t.count,'cnt')+segBtn(TTYPE.map((q,i)=>[i,q.n,q.y>y]),t.type,'typ')+segBtn([[0,'Suit le relief'],[1,'Niveau (ponts, tunnels)']],t.flat?1:0,'flat')+
   '<button class="ob'+(t.elec?' go':'')+'" data-o="elec" data-v="1"'+(y<ELEC.y?' disabled':'')+'>Électrifiée</button>'+(UI.anchor||UI.apick?'<button class="ob" data-o="cancel" data-v="0">✕</button>':'')}
 else if(UI.tool==='station'){const s=UI.sopt;h=segBtn([[1,'1'],[2,'2'],[4,'4',maxSt()<4],[6,'6',maxSt()<6],[8,'8',maxSt()<8],[12,'12',maxSt()<12],[14,'14 voies',maxSt()<14]],s.n,'sn')+segBtn([[120,'120 m'],[180,'180 m'],[260,'260 m',!can('long')],[380,'380 m · double rame',!can('long')]],s.len,'sl')+segBtn([[0,'Traversante'],[1,'Terminus']],s.term?1:0,'sterm')+
  segBtn(STYLES.map((q,i)=>[i,q.n,q.y>y]),s.style,'ss')+'<button class="ob" data-o="rot" data-v="-1" aria-label="Pivoter à gauche">⟲</button><button class="ob" data-o="rot" data-v="1" aria-label="Pivoter à droite">⟳</button>'+
  '<button class="ob go" data-o="build" data-v="1" id="stBuild">Construire</button>'}
 else if(UI.tool==='road'){if(UI.rpend){const p=UI.rpend;h='<button class="ob" data-o="cancel" data-v="0">✕ Annuler</button><button class="ob '+(p.ok?'ok':'')+'" data-o="rconfirm" data-v="0"'+(p.ok?'':' disabled')+'>'+(p.ok?'✓ Construire · '+fmtk(p.cost):esc(p.why))+'</button>'}else if(UI.ranchor)h='<button class="ob" data-o="cancel" data-v="0">✕ Terminer</button>'}
 else if(UI.tool==='demolish')h=segBtn([['piece','Un morceau'],['all','Voie entière']],UI.dopt,'dm');
 const html=h?'<div>'+h+'</div>':'';if(UI.lastOpts!==html){UI.lastOpts=html;o.innerHTML=html}}
$('opts').addEventListener('click',e=>{const b=e.target.closest('button[data-o]');if(!b||b.disabled)return;const k=b.dataset.o,v=b.dataset.v;
 if(k==='cnt')UI.topt.count=+v;else if(k==='typ')UI.topt.type=+v;else if(k==='elec')UI.topt.elec=!UI.topt.elec;else if(k==='flat'){UI.topt.flat=v==='1';clearPlan()}else if(k==='mode'){UI.topt.mode=v;UI.topt.userSet=1;clearPlan()}
 else if(k==='lslist'){openPanel(linesPanel);opts();return}else if(k==='depk'){UI.depk=v}else if(k==='lkmode'){lkState().mode=v;linkReset()}else if(k==='lkin'){const L=lkState();if(L.a)linkPlan(L.a,L.a);return}else if(k==='lkno'){linkReset()}
 else if(k==='cancel'){clearPlan()}else if(k==='confirm'){confirmPlan()}else if(k==='rconfirm'){confirmRoad()}else if(k==='dm')UI.dopt=v;
 else if(k==='sn'){UI.sopt.n=+v;UI.ghost=null}else if(k==='sl'){UI.sopt.len=+v;UI.ghost=null}else if(k==='sterm'){UI.sopt.term=+v===1;UI.ghost=null}else if(k==='ss'){UI.sopt.style=+v;UI.ghost=null}
 else if(k==='rot'){UI.sopt.ang+=(+v)*Math.PI/12;UI.sopt.set=1}else if(k==='build'){buildGhost();return}
 opts();hint()});
$('sub').addEventListener('click',e=>{const b=e.target.closest('button[data-t]');if(b&&playing){if(UI.tool===b.dataset.t)setTool('explore');else setTool(b.dataset.t)}});
$('dock').addEventListener('click',e=>{const b=e.target.closest('button[data-d]');if(!b||!playing)return;const d=b.dataset.d;sfx('click');
 if(d==='build'){UI.build=!UI.build;if(!UI.build&&TNAME[UI.tool])setTool('explore');dockState();return}
 UI.build=false;if(d==='lines'||d==='veh'){if(UI.tool===d){setTool('explore')}else setTool(d)}
 else{setTool('explore');if(d==='missions')openPanel(missionsPanel);else openPanel(menuPanel)}dockState()});
$('spd').addEventListener('click',e=>{const b=e.target.closest('button[data-s]');if(!b)return;G.spd=+b.dataset.s;for(const x of $('spd').children)x.classList.toggle('on',x===b)});
$('co').onclick=()=>{UI.ctab='fin';openPanel(menuPanel);dockState()};$('lvl').onclick=()=>{UI.ctab='obj';openPanel(menuPanel);dockState()};$('misB').onclick=()=>{openPanel(missionsPanel);dockState()};$('setB').onclick=()=>openPanel(setPanel_);
$('mapB').onclick=()=>openPanel(mapPanel);$('rotB').onclick=()=>{UI.rotT=(UI.rotT||0)+Math.PI/4;vib(5)};$('topB').onclick=()=>{const i=CAMMODES.findIndex(m=>m[0]===(UI.camMode||'auto'));const n=CAMMODES[(i+1)%CAMMODES.length];camMode(n[0]);toast(n[1]);vib(5)};
$('cmpB').onclick=()=>{CV.yawT=0;vib(5)};$('phX').onclick=()=>photoMode(false);$('zinB').onclick=()=>zoomAt(.55);$('zoutB').onclick=()=>zoomAt(1.8);$('fsB').onclick=()=>goFull(true);
function levelUp(l){const L=LEVELS[l-1];lockTools();sfx('level');notify('Niveau '+l+' : '+L.n,'good');opts();setTimeout(()=>{UI.sel=null;openPanel(()=>setPanel(head('Niveau '+l)+'<div class="lvup"><div class="big">'+esc(L.n)+'</div><p class="sub">Ta compagnie grandit. Nouveautés débloquées :</p><ul>'+L.u.map(u=>'<li>'+esc(u)+'</li>').join('')+'</ul></div><div class="acts"><button class="btn" data-a="close">Continuer</button></div>'))},300);toast('Niveau '+l+' atteint !','good')}

/* ---------- carte d'ensemble ---------- */
function mmBase(){const c=document.createElement('canvas'),w=400,h=300;c.width=w;c.height=h;const x=c.getContext('2d'),img=x.createImageData(w,h);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const X=(i+.5)/w*WD.MW,Z=(j+.5)/h*WD.MD,v=W.h0At(X,Z),f=W.forestN(X,Z),p=(j*w+i)*4;let r,g,b;
  if(v<0){const d=Math.min(1,-v/20);r=70-40*d;g=130-50*d;b=160-40*d}else if(v<1.5){r=214;g=200;b=150}else{const k=Math.min(1,v/70);r=120+40*k;g=160-10*k;b=80+30*k;if(f>.56){r*=.72;g*=.82;b*=.7}}
  img.data[p]=r;img.data[p+1]=g;img.data[p+2]=b;img.data[p+3]=255}x.putImageData(img,0,0);return c}
function mapPanel(){if(!UI.mm)UI.mm=mmBase();setPanel(head('Carte du pays')+'<canvas id="mm" width="800" height="600" style="width:100%;border-radius:12px;display:block;margin-top:8px;cursor:pointer"></canvas><p class="sub">Touche un endroit pour t’y rendre.</p>');
 const cv=$('mm');if(!cv)return;const x=cv.getContext('2d'),sx=800/WD.MW,sz=600/WD.MD;x.drawImage(UI.mm,0,0,800,600);
 x.strokeStyle='rgba(120,110,95,.8)';x.lineWidth=1.5;x.beginPath();for(const e of RD.edges){if(e.kind!=='route'||e.cut)continue;e.pts.forEach((q,i)=>i?x.lineTo(q.x*sx,q.z*sz):x.moveTo(q.x*sx,q.z*sz))}x.stroke();
 x.strokeStyle='#2b2b2b';x.lineWidth=2.5;x.beginPath();for(const sg of TK.segs.values()){sg.sm.forEach((q,i)=>i?x.lineTo(q.x*sx,q.z*sz):x.moveTo(q.x*sx,q.z*sz))}x.stroke();
 for(const t of W.towns){const r=[9,6,4.5,3][t.tier];x.fillStyle='#9a3f2c';x.beginPath();x.arc(t.x*sx,t.z*sz,r,0,7);x.fill();if(t.tier<3){x.font='600 '+[22,18,15][t.tier]+'px Barlow,sans-serif';x.fillStyle='#16301f';x.textAlign='center';x.fillText(t.name,t.x*sx,t.z*sz-r-5)}}
 for(const s of TK.sts.values()){x.fillStyle='#fff';x.strokeStyle='#16301f';x.lineWidth=2;x.fillRect(s.x*sx-4,s.z*sz-4,8,8);x.strokeRect(s.x*sx-4,s.z*sz-4,8,8)}
 const c=E.cam;x.strokeStyle='#f0c34a';x.lineWidth=3;x.beginPath();x.arc(c.tx*sx,c.tz*sz,10,0,7);x.stroke();
 cv.onclick=e=>{const r=cv.getBoundingClientRect(),X=(e.clientX-r.left)/r.width*WD.MW,Z=(e.clientY-r.top)/r.height*WD.MD;camGo(X,Z,Math.min(E.cam.dist,900));closePanel()}}

/* ---------- construction des voies ---------- */
function railSnap(w,excl){if(!w)return null;const r=Math.max(5,26*wpp());const s=snapAt(w[0],w[2],r);if(s&&excl&&s.kind==='node'&&excl.kind==='node'&&s.node===excl.node)return{x:w[0],z:w[2]};
 if(!s){const st=inStation(w[0],w[2],8);if(st){let b=null,bd=1e9;for(const id of st.nodes){const n=TK.nodes.get(id);if(!n||n.segs.length>1)continue;const d=Math.hypot(n.x-w[0],n.z-w[2]);if(d<bd){bd=d;b=n}}if(b)return{kind:'node',node:b,x:b.x,z:b.z}}}
 return s||{x:w[0],z:w[2]}}
function doPlan(sp,ep){const p=planTrack(sp,ep,UI.topt);if(p.ok&&p.cost>G.money){p.ok=false;p.why='Fonds insuffisants ('+fmtk(p.cost)+')'}UI.plan=p;previewMesh(p.lanes,p.ok);return p}
function setPending(p){UI.pend=p;UI.plan=p;previewMesh(p.lanes,p.ok);opts();hint()}
function confirmPlan(){const p=UI.pend;if(!p)return;const made=buildPlan(p);if(!made)return;
 if(p.auto){clearPlan();UI.topt.mode='auto'}else{const last=made[made.length-1],n=TK.nodes.get(last.b);clearPlan();if(n&&UI.topt.count===1)UI.anchor={kind:'node',node:n,x:n.x,z:n.z}}opts();hint()}
function buildPlan(p){if(!p||!p.lanes.length)return false;if(!p.ok){toast(p.why,'bad');return false}if(p.cost>G.money){toast('Fonds insuffisants','bad');return false}
 const o=p.o||UI.topt;const made=applyTrack(p,o);if(!made){toast('Un train occupe cette voie','bad');return false}
 spend(p.cost);sfx('build');if(o.count>1)G.stats.dbl++;const m=made[0].sm[made[0].sm.length>>1];G.pops.push({x:m.x,y:m.y+10,z:m.z,t:'−'+fmt(p.cost),c:'#ffb59e',l:0});
 UI.ver++;checkObj();save();return made}
function confirmRoad(){const p=UI.rpend;if(!p||!p.ok)return;if(G.money<p.cost)return toast('Fonds insuffisants','bad');const e=applyRoad(p);spend(p.cost);sfx('build');
 G.pops.push({x:p.b.x,y:RD.y(p.b.x,p.b.z)+8,z:p.b.z,t:'−'+fmt(p.cost),c:'#ffb59e',l:0});const n=RD.nodes[e.b];UI.rpend=null;UI.ranchor={kind:'node',n,x:n.x,z:n.z};previewMesh([],true);UI.plan=null;UI.ver++;opts();hint();save()}
function buildGhost(){const st=UI.ghostSt;if(!st)return;if(UI.ghostWhy)return toast(UI.ghostWhy,'bad');const cost=stationCost(st);if(G.money<cost)return toast('Fonds insuffisants ('+fmt(cost)+')','bad');
 const s=newStation(st.x,st.z,st.ang,st.n,st.len,st.style);s.term=!!st.term;if(UI.sopt.gm&&st.n<4&&!st.term)s.gm=UI.sopt.gm;s.y=st.y;s.elec=year()>=ELEC.y;s.name=stationName(s.x,s.z);buildStation(s);catchment(s);spend(cost);sfx('build');if(typeof stationAccess==='function'){const ac=stationAccess(s,true);if(ac)setTimeout(()=>toast('Route d’accès à la gare construite ('+fmt(ac)+')'),400)}
 G.pops.push({x:s.x,y:s.y+14,z:s.z,t:'−'+fmt(cost),c:'#ffb59e',l:0});toast('Gare '+deN(s.name)+' construite'+(supplies(s).length?'':' · rien à charger ici'));UI.ver++;checkObj();save()}
function ghostUpdate(dt){if(UI.tool!=='station')return;const o=UI.sopt;
 if(!UI.ghost){window.__stTerm=!!o.term;const g=stationGeo(o.n,o.len,o.style);window.__stTerm=false;const st={n:o.n,len:o.len,style:o.style,term:!!o.term},r=stRect(st,0);g.quad(null,[r.x0,.4,r.z0],[r.x1,.4,r.z0],[r.x1,.4,r.z1],[r.x0,.4,r.z1],C('#ffffff',1));UI.ghost=E.mesh(g)}
 UI.ghostT-=dt;if(UI.ghostT<=0){UI.ghostT=.15;const pw=$('panel').hidden?0:0;const w=pick(E.W/2,E.H*.5);if(w){const st=newStation(Math.round(w[0]),Math.round(w[2]),o.ang,o.n,o.len,o.style);st.term=!!o.term;UI.ghostWhy=stationCheck(st);UI.ghostSt=st;
  const b=$('stBuild');if(b)b.textContent='Poser, '+fmtk(stationCost(st))}}
 const st=UI.ghostSt;if(!st)return;const ok=!UI.ghostWhy;E.inst(UI.ghost,1);E.put(UI.ghost,M4.trs(st.x,st.y||W.hAt(st.x,st.z),st.z,-st.ang,1,1,1),ok?.5:1,ok?1:.4,ok?.55:.35,.62);E.flush(UI.ghost)}

/* ---------- panneaux ---------- */
function openPanel(fn){if(UI.panelFn!==fn)$('panel').scrollTop=0;UI.panelFn=fn;fn();$('panel').hidden=false;document.body.classList.add('pan')}
function closePanel(){UI.panelFn=null;if(UI.tool==='lines')setTimeout(opts,0);UI.sel=null;$('panel').hidden=true;document.body.classList.remove('pan');if(typeof dockState==='function')setTimeout(dockState,0);if(UI.tool!=='demolish'){UI.selSeg=null;selMesh(null)}}
function setPanel(h){const p=$('panel');p.classList.toggle('mini',!!UI.lpick);if(UI.lastHtml!==h){UI.lastHtml=h;const sc=p.scrollTop;p.innerHTML=h;p.scrollTop=sc}}
let head=(t,ren)=>'<div class="ph"><h2>'+esc(t)+'</h2>'+(ren?'<button class="ed" data-a="rename" data-v="'+ren+'" aria-label="Renommer"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg></button>':'')+'<button class="x" data-a="close" aria-label="Fermer">×</button></div>';
const sw=c=>'<i style="background:'+CARGO[c].c+'"></i>';
const lineDot=l=>'<span class="dot" style="background:'+l.color+'"></span>';
const vehName=v=>v.bus?RVEHI[v.v].n:VEHI[v.cons[0]].n;
function statusTxt(tr){const d=anyStop(tr.dst),line=G.lines.find(l=>l.id===tr.line),nx=line?anyStop(line.stops[tr.k%line.stops.length]):null,sp=tr.bus?tr.sp:tr.v;
 if(tr.wait)return'Attend au passage à niveau';if(tr.st==='run')return'En route vers '+(d?d.name:'?')+' · '+Math.round(sp*3.6)+' km/h';if(tr.st==='dwell')return'À l’arrêt · prochain : '+(nx?nx.name:'?');
 return(tr.st==='nopath'?'⚠ ':'')+(tr.msg||'En attente')}
function cargoBlock(o){const sup=supplies(o),acc=Object.keys(CARGO).filter(c=>accepts(o,c));
 return'<h3>En attente</h3>'+(sup.length?sup.map(c=>{const q=Math.floor(o.cargo[c]||0);return'<div class="row">'+sw(c)+'<span>'+CARGO[c].n+'</span><b>'+q+'</b><div class="bar"><span style="width:'+Math.min(100,q/8)+'%;background:'+CARGO[c].c+'"></span></div></div>'}).join(''):'<p class="sub">Aucune ville ni industrie productrice dans la zone.</p>')+
 '<h3>Accepte</h3><div class="chips">'+(acc.length?acc.map(c=>'<span class="chip">'+CARGO[c].n+'</span>').join(''):'<span class="chip">Rien</span>')+'</div>'}
function stationPanel(){const o=UI.sel.o;if(!TK.sts.has(o.id))return closePanel();const ls=G.lines.filter(l=>l.stops.includes(o.id));let c=0;
 for(const id of o.segs){const sg=TK.segs.get(id);if(!sg)continue;const a=TK.nodes.get(sg.a),b=TK.nodes.get(sg.b);if((a&&a.segs.length>1)||(b&&b.segs.length>1))c++}
 setPanel(head('Gare '+deN(o.name),'st')+'<p class="sub">'+o.n+' voie'+(o.n>1?'s':'')+' à quai · '+o.len+' m · '+STYLES[o.style].n.toLowerCase()+(o.elec?' · électrifiée':'')+'</p><p class="sub'+(c<o.n?' warn':'')+'">Voies raccordées : '+c+' / '+o.n+'</p>'+cargoBlock(o)+
  '<h3>Zone desservie</h3><div class="chips">'+([...o.towns.map(k=>W.towns[k].name),...o.inds.map(k=>INDT[W.inds[k].type].n)].map(n=>'<span class="chip">'+esc(n)+'</span>').join('')||'<span class="chip">Rien</span>')+'</div>'+
  (ls.length?'<h3>Lignes</h3><div class="chips">'+ls.map(l=>'<span class="chip">'+lineDot(l)+esc(l.name)+'</span>').join('')+'</div>':'')+
  '<div class="acts">'+(!o.elec&&year()>=ELEC.y?'<button class="btn" data-a="stelec">Électrifier · '+fmtk(o.n*o.len*ELEC.c)+'</button>':'')+'<button class="btn alt" data-a="stdel">Démolir</button></div>')}
function stopPanel(){const o=UI.sel.o;if(!RD.stops.has(o.id))return closePanel();const ls=G.lines.filter(l=>l.stops.includes(o.id));
 setPanel(head(o.name,'stop')+'<p class="sub">Arrêt · '+(o.served?'desservi':'pas encore desservi')+'</p>'+cargoBlock(o)+(ls.length?'<h3>Lignes</h3><div class="chips">'+ls.map(l=>'<span class="chip">'+lineDot(l)+esc(l.name)+'</span>').join('')+'</div>':'')+
  '<div class="acts"><button class="btn alt" data-a="stopdel">Supprimer l’arrêt</button></div>')}
function vehPanelOne(){const o=UI.sel.o;if(!(o.bus?G.buses:G.trains).includes(o))return closePanel();const line=G.lines.find(l=>l.id===o.line);
 let body='';if(o.bus){const v=RVEHI[o.v];body='<div class="kv"><span>Modèle</span><b>'+esc(v.n)+'</b><span>Places</span><b>'+v.cap+'</b><span>À bord</span><b>'+(o.cargo.q||0)+'</b><span>Vitesse max</span><b>'+v.vmax+' km/h</b>'}
 else{const ci=consInfo(o.cons);body='<div class="cons">'+o.cons.map((id,i)=>{const v=VEHI[id],c=o.cargo[i];return'<span title="'+esc(v.n)+'" style="width:'+Math.max(10,v.len*1.6)+'px;background:'+(v.k==='loco'?o.liv:c&&c.q?CARGO[c.c].c:v.col)+'"></span>'}).join('')+'</div>'+
  '<div class="kv"><span>Composition</span><b>'+esc(VEHI[o.cons[0]].n)+' + '+(o.cons.length-1)+'</b><span>Vitesse max</span><b>'+Math.round(ci.vmax*3.6)+' km/h</b><span>Longueur</span><b>'+Math.round(ci.L)+' m</b>'}
 body+='<span>Bénéfice cette année</span><b class="'+(o.py>=0?'pos':'negv')+'">'+fmt(o.py)+'</b><span>L’an dernier</span><b class="'+(o.ply>=0?'pos':'negv')+'">'+fmt(o.ply)+'</b><span>Mis en service</span><b>'+o.built+'</b><span>Âge</span><b class="'+(worn(o)?'negv':'')+'">'+vehAge(o)+' an'+(vehAge(o)>1?'s':'')+(worn(o)?' · usé':' / '+vehLife(o))+'</b></div>'+
  (worn(o)?'<p class="sub warn">Véhicule usé : entretien plus cher et pannes. '+(o.bus&&renewModel(o)!==o.v?'Remplacement par '+esc(RVEHI[renewModel(o)].n):'Rénovation')+' pour '+fmt(renewCost(o))+'.</p>':'');
 const lm=o.bus?vMode(RVEHI[o.v]):'rail',lines=G.lines.filter(l=>lineMode(l)===lm);
 setPanel(head(o.name,'veh')+'<p class="sub">'+(line?lineDot(line)+' '+esc(line.name):'Sans ligne')+'</p><h3>'+esc(statusTxt(o))+'</h3>'+body+
  '<h3>Ligne</h3><div class="chips">'+lines.map(l=>'<button class="chip'+(l.id===o.line?' on':'')+'" data-a="trline" data-v="'+l.id+'">'+lineDot(l)+esc(l.name)+'</button>').join('')+'</div>'+
  '<div class="acts"><button class="btn" data-a="follow">'+(UI.follow===o.id?'Ne plus suivre':'Suivre')+'</button>'+(o.bus?'':'<button class="btn alt" data-a="recomp">Modifier</button>')+'<button class="btn alt" data-a="renew">'+(o.bus&&renewModel(o)!==o.v?'Remplacer':'Rénover')+' · '+fmtk(renewCost(o))+'</button><button class="btn alt" data-a="sell">Vendre</button></div>')}
function townPanel(){const o=UI.sel.o,k=W.towns.indexOf(o),sv=[...TK.sts.values(),...RD.stops.values()].some(s=>s.served&&s.towns.includes(k)),mk=W.marks.filter(m=>m.town===o.name);
 setPanel(head(o.name)+'<p class="sub">'+['Capitale régionale','Ville','Village'][o.tier]+'</p><div class="kv"><span>Habitants</span><b>'+fmtPop(o)+'</b><span>Croissance</span><b>'+(sv?(o.goods>0?'forte':'bonne'):'lente')+'</b><span>Desservie</span><b>'+(sv?'oui':'non')+'</b></div>'+
  (mk.length?'<h3>Monuments</h3><div class="chips">'+mk.map(m=>'<span class="chip">'+esc(m.name)+'</span>').join('')+'</div>':'')+'<p class="sub">Une ville desservie produit des voyageurs. Le train la fait grandir plus vite que le bus, et les marchandises encore davantage.</p>')}
function markPanel(){const m=UI.sel.o;setPanel(head(m.name)+'<p class="sub">Monument de '+esc(m.town)+'. Un arrêt ou une gare à proximité prendra son nom.</p>')}
function indPanel(){const o=UI.sel.o,I=INDT[o.type];
 setPanel(head(I.n+' '+deN(o.near))+'<div class="kv">'+(I.prod?'<span>Produit</span><b>'+CARGO[I.prod].n+'</b><span>Production</span><b>'+(o.served?Math.round(o.last)+' / mois':'à l’arrêt')+'</b>':'')+
  (I.acc?'<span>Accepte</span><b>'+I.acc.map(c=>CARGO[c].n).join(', ')+'</b>':'')+(I.out?'<span>Transforme en</span><b>'+CARGO[I.out].n+'</b><span>Production</span><b>'+(o.served?Math.round(o.last)+' / mois':'—')+'</b>':'')+'</div>'+
  '<p class="sub">'+(can('freight')?(I.prod?'Construis une gare à moins de '+R_ST+' m et fais-y passer un train de marchandises.':'Livre-lui sa matière première par le train.'):'Le fret se débloque au niveau 3.')+'</p>')}
function segPanel(){const o=UI.sel.o;if(!TK.segs.has(o.id))return closePanel();const y=year(),up=TTYPE.map((t,i)=>[t,i]).filter(([t,i])=>i>o.type&&t.y<=y);
 setPanel(head('Voie '+TTYPE[o.type].n.toLowerCase())+'<div class="kv"><span>Longueur</span><b>'+Math.round(o.len)+' m</b><span>Rayon de courbe mini</span><b>'+(o.minR>5000?'ligne droite':Math.round(o.minR)+' m')+'</b><span>Vitesse limite</span><b>'+Math.round(o.vmax*3.6)+' km/h</b><span>Électrifiée</span><b>'+(o.elec?'oui':'non')+'</b></div>'+
  '<div class="acts">'+(!o.elec&&y>=ELEC.y?'<button class="btn" data-a="selec">Électrifier · '+fmtk(o.len*ELEC.c)+'</button>':'')+up.map(([t,i])=>'<button class="btn alt" data-a="supg" data-v="'+i+'">Passer en '+t.n+' · '+fmtk(o.len*(t.c-TTYPE[o.type].c))+'</button>').join('')+'</div>')}
function linesPanel(){if(UI.lpick){const p=UI.lpick;setPanel(head(p.line?'Arrêts de '+p.line.name:'Nouvelle ligne')+'<p class="sub">Touche les '+({rail:'gares',bus:'arrêts de bus',eau:'ports',metro:'stations de métro'}[p.kind]||'arrêts, gares, ou ports')+' sur la carte, dans l’ordre.</p><div class="chips" style="margin-top:10px">'+
  (p.stops.map((id,i)=>{const s=anyStop(id);return'<button class="chip" data-a="lrm" data-v="'+i+'">'+(i+1)+'. '+esc(s?s.name:'?')+' ×</button>'}).join('')||'<span class="chip">Rien de choisi</span>')+'</div>'+
  '<div class="acts"><button class="btn" data-a="lok"'+(p.stops.length<2?' disabled':'')+'>Valider</button><button class="btn alt" data-a="lcancel">Annuler</button></div>');return}
 setPanel(head('Lignes')+(G.lines.length?G.lines.map(l=>{const n=(l.bus?G.buses:G.trains).filter(t=>t.line===l.id).length;return'<button class="item" data-a="lopen" data-v="'+l.id+'">'+lineDot(l)+'<span><strong>'+esc(l.name)+'</strong><small>'+(l.bus?'Bus · ':'Train · ')+l.stops.map(id=>{const s=anyStop(id);return s?esc(s.name):'?'}).join(' → ')+'</small></span><small>'+n+' véh.</small></button>'}).join(''):'<p class="sub">Aucune ligne. Pose au moins deux arrêts de bus (ou deux gares reliées), puis crée une ligne.</p>')+
  '<div class="acts"><button class="btn" data-a="lnew"'+(RD.stops.size+TK.sts.size<2?' disabled':'')+'>Nouvelle ligne</button></div>')}
function linePanel(){const l=UI.sel.o;if(!G.lines.includes(l))return openPanel(linesPanel);const n=(l.bus?G.buses:G.trains).filter(t=>t.line===l.id);
 setPanel(head(l.name,'line')+'<p class="sub">'+MODE_TXT[lineMode(l)]+'</p><div class="chips" style="margin-top:6px">'+l.stops.map((id,i)=>{const s=anyStop(id);return'<span class="chip">'+(i+1)+'. '+esc(s?s.name:'supprimé')+'</span>'}).join('')+'</div>'+
  '<h3>Couleur</h3><div class="pal">'+LINE_COLS.map(c=>'<button data-a="lcol" data-v="'+c+'" class="'+(c===l.color?'on':'')+'" style="background:'+c+'" aria-label="Couleur"></button>').join('')+'</div>'+
  '<h3>Véhicules ('+n.length+')</h3>'+(n.map(t=>'<button class="item" data-a="vopen" data-v="'+t.id+'"><span class="dot" style="background:'+t.liv+'"></span><span><strong>'+esc(t.name)+'</strong><small>'+esc(statusTxt(t))+'</small></span><small class="'+(t.py>=0?'pos':'negv')+'">'+fmtk(t.py)+'</small></button>').join('')||'<p class="sub">Aucun véhicule sur cette ligne.</p>')+
  '<div class="acts"><button class="btn" data-a="lbuy">Ajouter un véhicule</button><button class="btn alt" data-a="ledit">Modifier les arrêts</button><button class="btn alt" data-a="ldel">Supprimer</button></div>')}
function vehPanel(){const all=[...G.buses,...G.trains];setPanel(head('Véhicules')+(all.length?all.map(t=>{const l=G.lines.find(x=>x.id===t.line);return'<button class="item" data-a="vopen" data-v="'+t.id+'"><span class="dot" style="background:'+(l?l.color:'#999')+'"></span><span><strong>'+esc(t.name)+' · '+esc(vehName(t))+'</strong><small>'+esc(statusTxt(t))+'</small></span><small class="'+(t.py>=0?'pos':'negv')+'">'+fmtk(t.py)+'</small></button>'}).join(''):'<p class="sub">Aucun véhicule pour l’instant.</p>')+
  '<div class="acts"><button class="btn" data-a="buy"'+(G.lines.length?'':' disabled')+'>Acheter un véhicule</button></div>'+(G.lines.length?'':'<p class="sub">Crée d’abord une ligne avec l’outil Lignes.</p>'))}
function busComp(){const c=UI.comp,y=year(),line=G.lines.find(l=>l.id===c.line),lm=line?lineMode(line):'route',list=RVEH.filter(v=>v.y<=y&&(!v.fin||y<=v.fin||v.id===c.bus)&&vMode(v)===lm&&(!v.cg||can('freight'))&&regOK(v,line)),v=RVEHI[c.bus];
 setPanel(head({route:'Nouveau véhicule routier',eau:'Nouveau bateau',metro:'Nouvelle rame de métro'}[lm])+'<h3>Ligne</h3><div class="chips">'+G.lines.filter(l=>l.bus&&lineMode(l)===lm).map(l=>'<button class="chip'+(l.id===c.line?' on':'')+'" data-a="cline" data-v="'+l.id+'">'+lineDot(l)+esc(l.name)+'</button>').join('')+'</div>'+
  '<h3>Modèle</h3>'+(lm==='route'?'<div class="chips">'+['Autobus','Tramways','Trolleybus','Autocars','Camions'].filter(f=>list.some(m=>V11.fam(m)===f)).map(f=>'<button class="chip'+(f===(c.fam||V11.fam(v))?' on':'')+'" data-a="cfam" data-v="'+f+'">'+f+'</button>').join('')+'</div>':'')+list.filter(m=>lm!=='route'||V11.fam(m)===(c.fam||V11.fam(v))).reverse().map(m=>'<button class="item'+(m.id===c.bus?' on':'')+'" data-a="cbus" data-v="'+m.id+'"><span class="dot" style="background:'+(m.id===c.bus?'#e0552b':'#cfc7b2')+';width:14px;height:14px"></span><span><strong>'+esc(m.n)+'</strong><small>'+m.cap+(m.cg?' t de fret':' places')+' · '+m.vmax+' km/h · '+esc(m.desc)+'</small></span><small>'+fmtk(m.p)+'</small></button>').join('')+
  '<h3>Livrée</h3><div class="pal">'+LIVERIES.map(l=>'<button data-a="cliv" data-v="'+l+'" class="'+(l===c.liv?'on':'')+'" style="background:'+l+'" aria-label="Livrée"></button>').join('')+'</div>'+(typeof EQ11!=='undefined'?EQ11.pal(c):'')+
  '<div class="kv" style="margin-top:12px"><span>Entretien</span><b>'+fmt(v.run)+'/an</b></div><div class="acts"><button class="btn" data-a="bbuy"'+(!line||G.money<v.p?' disabled':'')+'>Acheter · '+fmtk(v.p)+'</button><button class="btn alt" data-a="ccancel">Annuler</button></div>')}
function compPanel(){const c=UI.comp;if(c.bus)return busComp();const y=year(),locos=VEH.filter(v=>v.k==='loco'&&v.y<=y&&(y<=v.y+48||v.id===c.loco)&&regOK(v,G.lines.find(l=>l.id===c.line))),wags=VEH.filter(v=>v.k==='wag'&&v.y<=y&&(TR11.tgv[c.loco]?TR11.tgv[c.loco].includes(v.id):!Object.values(TR11.tgv).some(L=>L.includes(v.id)))&&(v.cg==='pax'||can('freight')));
 if(!c.fix)for(const k in c.wag)if(!wags.some(v=>v.id===k))delete c.wag[k];
 const cons=TR11.cons(c);const ci=consInfo(cons),line=G.lines.find(l=>l.id===c.line),minP=line?lineMinPlatform(line):0;
 let price=ci.price;if(c.edit){const old=consInfo(c.edit.cons);price=ci.price-old.price*.5}
 let elecW='';if(ci.elec&&line){for(let i=0;i<line.stops.length;i++){const a=TK.sts.get(line.stops[i]),b=TK.sts.get(line.stops[(i+1)%line.stops.length]);if(!a||!b)continue;
  const starts=[];for(const id of a.segs){const s=TK.segs.get(id);if(s)starts.push({sg:s,dir:1,rem:s.len},{sg:s,dir:-1,rem:s.len})}if(!findRoute(starts,new Set(b.segs),{vmax:99,elec:true,ignoreRes:true})){elecW='La ligne n’est pas entièrement électrifiée : ce train ne pourra pas circuler.';break}}}
 setPanel(head(c.edit?'Modifier '+c.edit.name:'Nouveau train')+
  '<h3>Ligne</h3><div class="chips">'+G.lines.filter(l=>!l.bus).map(l=>'<button class="chip'+(l.id===c.line?' on':'')+'" data-a="cline" data-v="'+l.id+'">'+lineDot(l)+esc(l.name)+'</button>').join('')+'</div>'+
  '<h3>Trains tout prêts</h3><div class="chips">'+TR11.compos.filter(q=>q.y<=y&&(!q.fret||can('freight'))).reverse().sort((a,b)=>(a.fret?1:0)-(b.fret?1:0)).map(q=>'<button class="chip'+(c.fn===q.n?' on':'')+'" data-a="cpre" data-v="'+esc(q.n)+'">'+esc(q.n)+' · '+Math.round(consInfo(q.cons).L)+' m</button>').join('')+'</div>'+
  (TR11.tgv[c.loco]||TR11.auto(c.loco)?'<h3>Rames accrochées</h3><div class="chips">'+[[1,'Rame simple'],[2,'Double rame']].map(([k,n])=>'<button class="chip'+((c.um||1)===k&&!c.fix?' on':'')+'" data-a="cum" data-v="'+k+'">'+n+'</button>').join('')+'</div>':'')+
  '<h3>Locomotive</h3>'+locos.map(v=>'<button class="item'+(v.id===c.loco?' on':'')+'" data-a="cloco" data-v="'+v.id+'"><span class="dot" style="background:'+(v.id===c.loco?'#e0552b':'#cfc7b2')+';width:14px;height:14px"></span><span><strong>'+esc(v.n)+'</strong><small>'+v.vmax+' km/h · '+v.pw+' kW · '+esc(v.desc)+'</small></span><small>'+fmtk(v.p)+'</small></button>').join('')+
  '<h3>Voitures et wagons</h3>'+wags.map(v=>'<div class="item"><span class="dot" style="background:'+CARGO[v.cg].c+'"></span><span><strong>'+esc(v.n)+'</strong><small>'+v.cap+' '+CARGO[v.cg].n.toLowerCase()+' · '+v.vmax+' km/h · '+fmtk(v.p)+'</small></span><span class="cnt"><button data-a="wm" data-v="'+v.id+'" aria-label="Retirer">−</button><b>'+(c.wag[v.id]||0)+'</b><button data-a="wp" data-v="'+v.id+'" aria-label="Ajouter">+</button></span></div>').join('')+
  (can('freight')?'':'<p class="sub">Les wagons de marchandises se débloquent au niveau 3.</p>')+
  '<h3>Livrée</h3><div class="pal">'+LIVERIES.map(l=>'<button data-a="cliv" data-v="'+l+'" class="'+(l===c.liv?'on':'')+'" style="background:'+l+'" aria-label="Livrée"></button>').join('')+'</div>'+(typeof EQ11!=='undefined'?EQ11.pal(c):'')+
  '<h3>Résumé</h3><div class="cons">'+cons.map(id=>{const v=VEHI[id];return'<span style="width:'+Math.max(8,v.len*1.4)+'px;background:'+(v.k==='loco'||v.cg==='pax'?c.liv:v.col)+'"></span>'}).join('')+'</div>'+
  '<div class="kv"><span>Longueur</span><b class="'+(line&&ci.L>minP-2?'negv':'')+'">'+Math.round(ci.L)+' m'+(line?' / quai '+minP+' m':'')+'</b><span>Vitesse max</span><b>'+Math.round(ci.vmax*3.6)+' km/h</b>'+
  Object.keys(ci.cap).map(k=>'<span>'+CARGO[k].n+'</span><b>'+ci.cap[k]+'</b>').join('')+'<span>Entretien</span><b>'+fmt(ci.run)+'/an</b><span>'+(c.edit?'Coût (reprise déduite)':'Prix')+'</span><b>'+fmt(price)+'</b></div>'+
  (line&&ci.L>minP-2?'<p class="sub warn">Le train est plus long que le quai le plus court de la ligne.</p>':'')+(elecW?'<p class="sub warn">'+elecW+'</p>':'')+
  '<div class="acts"><button class="btn" data-a="cbuy"'+(!line||(cons.length<2&&!TR11.auto(cons[0]))||G.money<price?' disabled':'')+'>'+(c.edit?'Remplacer':'Acheter')+' · '+fmtk(price)+'</button><button class="btn alt" data-a="ccancel">Annuler</button></div>')}
function svgChart(series,w,h,fmtY){const all=series.flatMap(s=>s.v);if(!all.length)return'<p class="sub">Pas encore de données.</p>';let mn=Math.min(0,...all),mx=Math.max(1,...all);const n=Math.max(...series.map(s=>s.v.length));
 const X=i=>8+i/(Math.max(1,n-1))*(w-16),Y=v=>h-18-(v-mn)/(mx-mn||1)*(h-30);let g='<svg class="chart" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none">';
 g+='<line x1="8" x2="'+(w-8)+'" y1="'+Y(0)+'" y2="'+Y(0)+'" stroke="#c9bfa8" stroke-width="1"/>';
 for(const s of series){if(s.bar){const bw=(w-16)/Math.max(1,s.v.length)*.38;s.v.forEach((v,i)=>{const x=8+(i+.5)/s.v.length*(w-16)+(s.off||0)*bw;g+='<rect x="'+(x-bw/2)+'" y="'+Math.min(Y(v),Y(0))+'" width="'+bw+'" height="'+Math.abs(Y(v)-Y(0))+'" fill="'+s.c+'" rx="2"/>'})}
  else g+='<polyline fill="none" stroke="'+s.c+'" stroke-width="2.5" stroke-linejoin="round" points="'+s.v.map((v,i)=>X(i).toFixed(1)+','+Y(v).toFixed(1)).join(' ')+'"/>'}
 g+='<text x="10" y="12" font-size="11" fill="#5b6b5e">'+esc(fmtY(mx))+'</text></svg>';return g}
function yearly(){const out=[];const H=G.hist||[];for(const h of H)if(h.m%12===0&&h.m>0)out.push({y:YEAR0+h.m/12-1});return out}
/* comptes détaillés : d'où vient l'argent, où il part */
const FIN_IN={rail:'🚆 Billets et fret (trains)',road:'🚌 Billets et fret (bus et bateaux)',sub:'🏛 Subventions de l’État',mis:'🎯 Missions et objectifs',cables:'🚡 Funiculaires et téléphériques',event:'🎉 Événements',other:'Divers'},
 FIN_OUT={staff:'👷 Salaires du personnel',energy:'⚡ Énergie (charbon, gazole, électricité)',vmaint:'🔧 Entretien des véhicules',track:'🛤 Entretien des voies',stations:'🚉 Entretien des gares',stops:'🚏 Entretien des arrêts',loan:'💳 Intérêts de l’emprunt',buy:'🛒 Achat de véhicules',build:'🏗 Constructions'};
function finDetail(y,l){const row=(D,o,cls)=>Object.keys(D).filter(k=>(o[k]||0)>=1).sort((a,b)=>o[b]-o[a]).map(k=>'<span>'+D[k]+'</span><b class="'+cls+'">'+fmt(o[k])+'</b>').join('');
 const ic=y.icat||{},oc=y.cat||{},li=l&&l.icat,lo=l&&l.cat;let h='<h3>D’où vient l’argent ('+year()+')</h3><div class="kv">'+(row(FIN_IN,ic,'pos')||'<span>Rien encore cette année</span><b></b>')+'</div><h3>Où part l’argent ('+year()+')</h3><div class="kv">'+(row(FIN_OUT,oc,'negv')||'<span>Rien encore cette année</span><b></b>')+'</div>';
 const run=['staff','energy','vmaint','track','stations','stops','loan'].reduce((a,k)=>a+(oc[k]||0),0),op=(ic.rail||0)+(ic.road||0);
 h+='<p class="sub">Exploitation seule (billets − frais courants) : <b class="'+(op-run>=0?'pos':'negv')+'">'+fmt(op-run)+'</b>. '+(op-run<0?'Les billets ne couvrent pas encore les frais : ajoute des arrêts là où vivent les gens ou supprime les véhicules vides.':'Le réseau paie ses frais courants.')+'</p>';return h}
function menuPanel(){const tab=UI.ctab||'fin',net=G.money-G.loan,y=G.yr,l=G.lyr,L=LEVELS[G.lvl-1],nx=LEVELS[G.lvl],lim=L.loan,tabs=[['fin','Finances'],['stats','Statistiques'],['conc','Concurrence'],['ev','Événements'],['obj','Objectifs'],['ach','Trophées']];
 let h=head(G.co.name,'co')+'<p class="sub">Niveau '+G.lvl+' · '+esc(L.n)+(nx?' · prochain niveau à '+fmtk(nx.xp)+' ('+fmtk(G.xp)+')':'')+' · '+DIFF[G.diff??1].n+'</p><div class="tabs">'+tabs.map(([k,n])=>'<button data-a="ctab" data-v="'+k+'" class="'+(k===tab?'on':'')+'">'+n+'</button>').join('')+'</div>';
 if(tab==='fin')h+='<div class="kv" style="margin-top:10px"><span>Trésorerie</span><b>'+fmt(G.money)+'</b><span>Emprunt (5 %/an, max '+fmtk(lim)+')</span><b>'+fmt(G.loan)+'</b><span>Valeur nette</span><b>'+fmt(net)+'</b></div>'+
  '<div class="acts"><button class="btn alt sm" data-a="borrow"'+(G.loan+50000>lim?' disabled':'')+'>Emprunter '+fmtk(Math.max(50000,Math.round(lim/6/50000)*50000))+'</button><button class="btn alt sm" data-a="repay"'+(G.loan<=0?' disabled':'')+'>Rembourser</button></div>'+
  '<h3>Bilan</h3><div class="kv"><span>Recettes cette année</span><b class="pos">'+fmt(y.inc)+'</b><span>Dépenses cette année</span><b class="negv">'+fmt(y.cost)+'</b><span>Résultat '+(year()-1)+'</span><b class="'+(l.inc-l.cost>=0?'pos':'negv')+'">'+fmt(l.inc-l.cost)+'</b>'+
  '<span>Véhicules</span><b>'+(G.buses.length+G.trains.length)+'</b><span>Gares et arrêts</span><b>'+(TK.sts.size+RD.stops.size)+'</b><span>Voyageurs transportés</span><b>'+G.stats.pax.toLocaleString('fr-FR')+'</b><span>Fret transporté</span><b>'+(G.stats.frt||0).toLocaleString('fr-FR')+' t</b></div>'+
  finDetail(y,l)+
  '<h3>Flotte</h3><div class="setrow"><span>Renouvellement automatique<small>Remplace chaque janvier les véhicules usés si la trésorerie le permet</small></span><button class="btn alt sm" data-a="arenew">'+(G.autoRenew?'Activé':'Désactivé')+'</button></div><div class="acts"><button class="btn alt sm" data-a="journal">Lire le journal de l’année</button></div>'+
  '<h3>Couleur de la compagnie</h3><div class="pal">'+LIVERIES.map(c=>'<button data-a="cocol" data-v="'+c+'" class="'+(c===G.co.color?'on':'')+'" style="background:'+c+'" aria-label="Couleur"></button>').join('')+'</div>';
 else if(tab==='ach')h+=achHtml();
 else if(tab==='conc')h+=rivHtml();
 else if(tab==='stats'){const H=(G.hist||[]).filter((x,i,a)=>i%Math.max(1,Math.floor(a.length/80))===0);const Y=[];for(const x of G.hist||[])if(x.m%12===11)Y.push(x);
  h+='<h3>Trésorerie</h3>'+svgChart([{v:H.map(x=>x.money),c:'#e0552b'}],360,150,fmtk)+'<h3>Recettes et dépenses par an</h3>'+svgChart([{v:Y.map(x=>x.inc),c:'#2f8a4a',bar:1,off:-.55},{v:Y.map(x=>x.cost),c:'#c8372d',bar:1,off:.55}],360,150,fmtk)+
  '<h3>Voyageurs et fret cumulés</h3>'+svgChart([{v:H.map(x=>x.pax),c:'#2f5d8c'},{v:H.map(x=>x.frt),c:'#9a6332'}],360,150,v=>Math.round(v).toLocaleString('fr-FR'))+'<p class="sub">Bleu : voyageurs. Brun : fret.</p>'}
 else if(tab==='ev'){h+='<h3>En cours</h3>'+((G.events||[]).map(e=>'<div class="ev"><b>'+esc(EVDEF[e.t].n)+'</b> · jusqu’en '+MOIS[e.end%12]+' '+(YEAR0+Math.floor(e.end/12))+'<small>'+esc(EVDEF[e.t].txt(e))+'</small></div>').join('')||'<p class="sub">Aucun événement en cours.</p>')+
  '<h3>Journal</h3>'+((G.feed||[]).slice(0,30).map(n=>'<div class="ev">'+esc(n.t)+'<small>'+esc(n.date)+'</small></div>').join('')||'<p class="sub">Rien pour l’instant.</p>')}
 else h+=OBJ.map((o,i)=>'<div class="obj'+(i<G.obj?' done':'')+'"><span>'+(i<G.obj?'✓':i===G.obj?'›':'')+'</span><span>'+esc(o.t.replace(/ :.*/,''))+' · '+fmtk(o.r)+'</span></div>').join('');
 setPanel(h)}
function missionsPanel(){const M=G.missions||[],on=M.filter(m=>m.st==='on'),off=M.filter(m=>m.st==='offre'),done=M.filter(m=>m.st==='ok'||m.st==='ko');const left=m=>{const n=m.end-G.month;return n>=12?Math.floor(n/12)+' an'+(n>=24?'s':'')+(n%12?' et '+n%12+' mois':''):n+' mois'};
 setPanel(head('Missions')+'<p class="sub">Accepte jusqu’à 3 missions. Une mission réussie rapporte de l’argent et de la réputation.</p>'+
  '<h3>En cours ('+on.length+'/3)</h3>'+(on.map(m=>{const p=missionProg(m);return'<div class="mis"><strong>'+esc(missionText(m))+'</strong><small>Prime '+fmtk(m.reward)+' · reste '+left(m)+(m.n?' · '+Math.round(m.done).toLocaleString('fr-FR')+' / '+m.n.toLocaleString('fr-FR'):'')+'</small><div class="prog"><span style="width:'+Math.round(p*100)+'%"></span></div><div class="acts" style="margin-top:8px"><button class="btn alt sm" data-a="mgo" data-v="'+m.id+'">Voir</button></div></div>'}).join('')||'<p class="sub">Aucune mission en cours.</p>')+
  '<h3>Propositions</h3>'+(off.map(m=>'<div class="mis"><strong>'+esc(missionText(m))+'</strong><small>Prime '+fmtk(m.reward)+' · délai '+Math.round(m.months/12*10)/10+' ans</small><div class="acts" style="margin-top:8px"><button class="btn sm" data-a="macc" data-v="'+m.id+'"'+(on.length>=3?' disabled':'')+'>Accepter</button><button class="btn alt sm" data-a="mgo" data-v="'+m.id+'">Voir</button></div></div>').join('')||'<p class="sub">De nouvelles missions arrivent régulièrement.</p>')+
  (done.length?'<h3>Terminées</h3>'+done.map(m=>'<div class="ev">'+(m.st==='ok'?'✓ ':'✕ ')+esc(missionText(m))+'</div>').join(''):''))}
function setPanel_(){const seg=(k,items)=>'<div class="seg2">'+items.map(([v,l])=>'<button data-a="set" data-k="'+k+'" data-v="'+v+'" class="'+(String(SET[k])===String(v)?'on':'')+'">'+l+'</button>').join('')+'</div>';
 setPanel(head('Paramètres')+
  '<div class="setrow"><span>Style graphique<small>Dessiné (contours, couleurs douces) ou réaliste (textures photo). Le jeu se recharge.</small></span>'+seg('style',[['dessin','Dessiné'],['realiste','Réaliste']])+'</div>'+
  '<div class="setrow"><span>Qualité graphique<small>Ombres, effets de lumière, résolution et distance d’affichage</small></span>'+seg('quality',[['auto','Auto'],['bas','Basse'],['moyen','Moyenne'],['haut','Haute'],['ultra','Ultra']])+'</div>'+
  '<div class="setrow"><span>Jour et nuit<small>Les fenêtres s’allument la nuit</small></span>'+seg('daynight',[[true,'Oui'],[false,'Non']])+'</div>'+
  '<div class="setrow"><span>Durée d’une journée<small>En minutes réelles à vitesse 1×</small></span>'+seg('daylen',[[2,'2'],[4,'4'],[8,'8']])+'</div>'+
  '<h3>Commandes</h3>'+
  '<div class="setrow"><span>Vibrations<small>Petit retour quand tu touches un bouton</small></span>'+seg('haptic',[[true,'Oui'],[false,'Non']])+'</div>'+
  '<div class="setrow"><span>Taille de l’interface</span>'+seg('big',[[false,'Normale'],[true,'Grande']])+'</div>'+
  '<div class="setrow"><span>Plein écran au lancement<small>Masque la barre du navigateur, si le navigateur l’autorise</small></span>'+seg('fs',[[true,'Oui'],[false,'Non']])+'</div>'+
  '<div class="acts" style="margin-top:6px"><button class="btn alt sm" data-a="tuto">Revoir la prise en main</button><button class="btn alt sm" data-a="fsnow">Plein écran</button><button class="btn alt sm" data-a="photo">Mode photo</button></div>'+
  '<h3>Jeu</h3>'+
  '<div class="setrow"><span>Sons</span>'+seg('sound',[[true,'Oui'],[false,'Non']])+'</div>'+
  '<div class="setrow"><span>Noms sur la carte</span>'+seg('labels',[[true,'Oui'],[false,'Non']])+'</div>'+
  '<div class="setrow"><span>Sauvegarde automatique<small>Chaque mois de jeu</small></span>'+seg('autosave',[[true,'Oui'],[false,'Non']])+'</div>'+
  '<div class="acts"><button class="btn" data-a="savenow">Sauvegarder maintenant</button><button class="btn alt" data-a="newgame">Nouvelle partie</button></div>')}
function applySet(){document.body.classList.toggle('big',!!SET.big);const q=QUAL[SET.quality]||QUAL.fluide;E.maxDpr=q.dpr;E.shadowOn=q.sh;E.post=q.post||E.toon;E.msaa=q.msaa;E.bloom=q.bloom;E.ssao=false;E.tex=true;TRI.regle(q);SC.treeF=q.tree;SC.bldF=q.bld;resize();document.documentElement.style.setProperty('--co',G.co?G.co.color:'#e0552b')}
function ask(title,val,cb){const d=$('dlg');d.innerHTML='<div><h2>'+esc(title)+'</h2><input type="text" id="dlgI" maxlength="32"><div class="acts"><button class="btn alt" id="dlgC">Annuler</button><button class="btn" id="dlgO">Valider</button></div></div>';
 const i=$('dlgI');i.value=val;d.hidden=false;setTimeout(()=>{i.focus();i.select()},50);const close=()=>{d.hidden=true;d.innerHTML=''};$('dlgC').onclick=close;
 const ok=()=>{const v=i.value.trim().slice(0,32);close();if(v)cb(v)};$('dlgO').onclick=ok;i.onkeydown=e=>{if(e.key==='Enter')ok();if(e.key==='Escape')close()}}
/* ---------- notifications ---------- */
function showFeed(n){if(!playing)return;const f=$('feed'),b=document.createElement('button');b.className='fc '+n.kind;b.innerHTML='<span>'+esc(n.t)+'<small>'+esc(n.date)+'</small></span>';
 b.onclick=()=>{if(n.at)camGo(n.at.x,n.at.z,Math.min(E.cam.dist,900));if(n.kind==='mission')openPanel(missionsPanel);if(n.act==='journal')showJournal();if(typeof n.act==='string'&&n.act.startsWith('line:')){const l=G.lines.find(x=>x.id===+n.act.slice(5));if(l){UI.sel={k:'line',o:l};openPanel(linePanel)}}b.remove()};
 f.prepend(b);while(f.children.length>4)f.lastChild.remove();setTimeout(()=>{b.style.opacity='0';setTimeout(()=>b.remove(),700)},9000)}
$('panel').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const a=b.dataset.a,v=b.dataset.v,o=UI.sel&&UI.sel.o;
 switch(a){
  case'lkgo':linkGo();break;
  case'depdel':{const i=(G.depots||[]).findIndex(d=>d.id===+v);if(i>=0){G.depots.splice(i,1);toast('Dépôt démoli');closePanel();save()}break}
  case'lplus':{const l=G.lines.find(x=>x.id===+v);if(l)cloneVeh(l);break}
  case'lexp':closePanel();UI.build=true;setTool('link');break;
  case'lkno':linkReset();opts();hint();break;
  case'close':closePanel();if(UI.lpick){UI.lpick=null;hint()}break;
  case'ctab':UI.ctab=v;break;
  case'rbuy':{const R=RIV.by(v);if(!R)break;const r=rivBuy(R);if(r!==true)toast(r,'bad');else{toast(R.name+' rachetée ! Ses lignes et ses bus sont à toi.','good');sfx('win');achTick();save()}break}
  case'rgo':{const s=[...RIV.stops.values()].find(s=>s.own===v);if(s){closePanel();camGo(s.x,s.z,Math.min(E.cam.dist,900))}break}
  case'renew':{const r=renew(o);if(r!==true)toast(r,'bad');else{toast(o.name+' remis à neuf','good');sfx('build');achTick()}break}
  case'arenew':G.autoRenew=!G.autoRenew;break;
  case'journal':showJournal();break;
  case'photo':photoMode(true);break;
  case'cocol':G.co.color=v;applySet();break;
  case'macc':{const m=G.missions.find(x=>x.id===+v);if(m)acceptMission(m);break}
  case'mgo':{const m=G.missions.find(x=>x.id===+v);if(!m)break;if(m.line!=null){const l=G.lines.find(x=>x.id===m.line);if(l){closePanel();UI.sel={k:'line',o:l};openPanel(linePanel)}break}const t=m.town!=null?W.towns[m.town]:m.ind!=null?W.inds[m.ind]:m.a!=null?W.towns[m.a]:null;if(t){E.cam.tx=t.x;E.cam.tz=t.z;E.cam.dist=m.b!=null?Math.max(1200,Math.hypot(W.towns[m.b].x-t.x,W.towns[m.b].z-t.z)*1.3):700;if(m.b!=null){E.cam.tx=(t.x+W.towns[m.b].x)/2;E.cam.tz=(t.z+W.towns[m.b].z)/2}}break}
  case'set':{const k=b.dataset.k;let val=v==='true'?true:v==='false'?false:isNaN(+v)?v:+v;SET[k]=val;saveSet();if(k==='style'){try{save()}catch(e){}location.reload();break}if(k==='quality'||k==='big')applySet();break}
  case'tuto':closePanel();showTuto();break;
  case'fsnow':goFull(true);break;
  case'savenow':save();toast('Partie sauvegardée','good');break;
  case'rename':{const k=v;if(k==='co')ask('Nom de la compagnie',G.co.name,n=>{G.co.name=n;hud();UI.lastHtml=''});else if(k==='st'||k==='stop'||k==='veh'||k==='line')ask('Renommer',o.name,n=>{o.name=n;UI.lastHtml='';UI.ver++;if(UI.panelFn)UI.panelFn()});break}
  case'stdel':openPanel(()=>setPanel(head('Démolir la gare ?')+'<p class="sub">Les trains présents seront vendus et la gare retirée des lignes.</p><div class="acts"><button class="btn" data-a="stdel2">Démolir</button><button class="btn alt" data-a="close">Annuler</button></div>'));break;
  case'stdel2':delStation(o);closePanel();break;
  case'stopdel':delStop(o);closePanel();break;
  case'stelec':{const c=o.n*o.len*ELEC.c;if(G.money<c)return toast('Fonds insuffisants','bad');spend(c);o.elec=true;for(const id of o.segs){const s=TK.segs.get(id);if(s)s.elec=true}TK.dirty=true;toast('Gare électrifiée');break}
  case'selec':{const c=o.len*ELEC.c;if(G.money<c)return toast('Fonds insuffisants','bad');spend(c);o.elec=true;TK.dirty=true;UI.ver++;toast('Voie électrifiée');break}
  case'supg':{const i=+v,c=o.len*(TTYPE[i].c-TTYPE[o.type].c);if(G.money<c)return toast('Fonds insuffisants','bad');spend(c);o.type=i;o.vmax=Math.min(TTYPE[i].v,4.6*Math.sqrt(o.minR)/3.6);TK.dirty=true;toast('Voie modernisée');break}
  case'trline':o.line=+v;o.k=0;if(o.st!=='run'){o.st='dwell';o.t=1}break;
  case'follow':UI.follow=UI.follow===o.id?0:o.id;break;
  case'sell':{const val=o.bus?sellBus(o):sellTrain(o);toast(o.name+' vendu · +'+fmt(val));closePanel();break}
  case'recomp':{const w={};for(const id of o.cons.slice(1))w[id]=(w[id]||0)+1;UI.comp={line:o.line,loco:o.cons[0],wag:w,liv:o.liv,edit:o};openPanel(compPanel);break}
  case'lnew':UI.lpick={line:null,stops:[],kind:null};openPanel(linesPanel);hint();break;
  case'lrm':UI.lpick.stops.splice(+v,1);if(!UI.lpick.stops.length&&!UI.lpick.line)UI.lpick.kind=null;hint();break;
  case'lcancel':UI.lpick=null;openPanel(linesPanel);hint();break;
  case'lok':{const p=UI.lpick;if(p.line){p.line.stops=p.stops.slice();for(const t of[...G.trains,...G.buses])if(t.line===p.line.id)t.k%=p.stops.length}
   else{const n=G.lines.length+1,bus=p.kind!=='rail',m=p.kind==='eau'||p.kind==='metro'?p.kind:undefined,pre={bus:'Bus ',rail:'Ligne ',eau:'Navette ',metro:'Métro '}[p.kind]||'Ligne ';G.lines.push({id:G.nid++,name:pre+(G.lines.filter(l=>lineMode(l)===(m||(bus?'route':'rail'))).length+1),bus,m,color:LINE_COLS[(n-1)%LINE_COLS.length],stops:p.stops.slice()});
    for(const id of p.stops){const s=anyStop(id);if(s&&s.bus)s.served=true}}
   UI.lpick=null;UI.ver++;checkObj();save();const nl=G.lines[G.lines.length-1];UI.sel={k:'line',o:nl};openPanel(linePanel);hint();break}
  case'lopen':UI.sel={k:'line',o:G.lines.find(l=>l.id===+v)};openPanel(linePanel);break;
  case'lcol':o.color=v;UI.ver++;break;
  case'ledit':UI.lpick={line:o,stops:o.stops.slice(),kind:o.bus?(o.m||'bus'):'rail'};openPanel(linesPanel);hint();break;
  case'ldel':for(const t of[...G.trains,...G.buses])if(t.line===o.id){t.line=0;t.st='nopath';t.msg='Sans ligne'}G.lines=G.lines.filter(l=>l!==o);UI.ver++;openPanel(linesPanel);break;
  case'lbuy':startComp(o);break;
  case'vopen':{const id=+v;const t=[...G.trains,...G.buses].find(x=>x.id===id);UI.sel={k:'veh',o:t};openPanel(vehPanelOne);break}
  case'buy':startComp(G.lines[0]);break;
  case'cline':{const l=G.lines.find(x=>x.id===+v);if(!!l.bus!==!!UI.comp.bus||(l.bus&&lineMode(l)!==lineMode(G.lines.find(x=>x.id===UI.comp.line)||l)))startComp(l);else UI.comp.line=+v;break}
  case'cfam':UI.comp.fam=v;break;
  case'cloco':UI.comp.loco=v;UI.comp.fix=UI.comp.fn=null;if(TR11.tgv[v]){UI.comp.wag={[TR11.tgv[v][0]]:v==='tgva'?8:6}}else if(TR11.auto(v))UI.comp.wag={};break;case'cpre':{const q=TR11.compos.find(q=>q.n===v);if(q){UI.comp.fix=q.cons.slice();UI.comp.fn=q.n;UI.comp.loco=q.cons[0];UI.comp.wag={};for(const id of q.cons)if(VEHI[id].k==='wag')UI.comp.wag[id]=(UI.comp.wag[id]||0)+1}break}case'cum':UI.comp.um=+v;UI.comp.fix=UI.comp.fn=null;break;case'cliv':UI.comp.liv=v;break;case'cbus':UI.comp.bus=v;break;
  case'wp':{const c=UI.comp;c.fix=c.fn=null;const n=Object.values(c.wag).reduce((a,b)=>a+b,0);if(n<16)c.wag[v]=(c.wag[v]||0)+1;break}
  case'wm':{const c=UI.comp;c.fix=c.fn=null;if(c.wag[v])c.wag[v]--;break}
  case'ccancel':{const c=UI.comp;UI.comp=null;if(c.edit){UI.sel={k:'veh',o:c.edit};openPanel(vehPanelOne)}else openPanel(vehPanel);break}
  case'cbuy':compBuy();break;
  case'bbuy':{const c=UI.comp,line=G.lines.find(l=>l.id===c.line);const r=buyBus(line,c.bus,c.liv);if(typeof r==='string')return toast(r,'bad');toast(r.name+' en service sur '+line.name,'good');UI.comp=null;UI.sel={k:'veh',o:r};openPanel(vehPanelOne);checkObj();save();break}
  case'borrow':{const st=Math.max(50000,Math.round(LEVELS[G.lvl-1].loan/6/50000)*50000),add=Math.min(st,LEVELS[G.lvl-1].loan-G.loan);if(add>0){G.loan+=add;G.money+=add}break}
  case'repay':{const r=Math.min(G.loan,Math.max(0,G.money),Math.max(50000,Math.round(LEVELS[G.lvl-1].loan/6/50000)*50000));G.loan-=r;G.money-=r;if(r>0&&G.loan<=0)G.repaid=true;break}
  case'shadow':E.shadowOn=!E.shadowOn;break;
  case'newgame':openPanel(()=>setPanel(head('Nouvelle partie ?')+'<p class="sub">La partie en cours sera effacée.</p><div class="acts"><button class="btn" data-a="newgame2">Recommencer</button><button class="btn alt" data-a="close">Annuler</button></div>'));break;
  case'newgame2':closePanel();newWorld((Math.random()*1e9)|0,{name:G.co.name,color:G.co.color,diff:G.diff});start();break}
 if(UI.panelFn)UI.panelFn()});
function startComp(line){if(!line)return;if(line.bus){const lm=lineMode(line),av=RVEH.filter(x=>x.y<=year()&&vMode(x)===lm&&!x.cg&&regOK(x,line));if(!av.length){toast('Aucun véhicule disponible','bad');return}UI.comp={bus:av[av.length-1].id,line:line.id,liv:G.co.color}}
 else{const lv=VEH.filter(x=>x.k==='loco'&&x.y<=year());UI.comp={line:line.id,loco:lv[0].id,wag:{[VEH.filter(x=>x.k==='wag'&&x.cg==='pax'&&x.y<=year()).pop().id]:3},liv:G.co.color}}
 openPanel(compPanel)}
function compBuy(){const c=UI.comp;const cons=TR11.cons(c);
 const line=G.lines.find(l=>l.id===c.line);if(!line)return;
 if(c.edit){const tr=c.edit,old=consInfo(tr.cons),ci=consInfo(cons),cost=ci.price-old.price*.5;if(G.money<cost)return toast('Fonds insuffisants','bad');
  spend(cost,'buy');tr.cons=cons;tr.liv=c.liv;tr.line=c.line;tr.ci=ci;tr.cargo=cons.map(()=>({c:null,q:0,from:0,t0:0}));tr.built=y;toast(tr.name+' modifié');UI.comp=null;UI.sel={k:'veh',o:tr};openPanel(vehPanelOne);checkObj();return}
 const r=buyTrain(line,cons,c.liv);if(typeof r==='string')return toast(r,'bad');toast(r.name+' en service sur '+line.name,'good');UI.comp=null;UI.sel={k:'veh',o:r};openPanel(vehPanelOne);checkObj();save()}
function delStation(st){for(const id of st.segs){const t=TK.res.get(id);if(t&&G.trains.find(x=>x.id===t&&x.st==='run')){toast('Un train arrive en gare, réessaie dans un instant','bad');return}}
 let ref=0;G.trains=G.trains.filter(tr=>{const sg=TK.segs.get(tr.at&&tr.at.sg);if(sg&&sg.st===st.id){ref+=consInfo(tr.cons).price*.3;CT.tout(tr.id);return false}return true});
 earn(ref,'_');G.xp-=ref;G.yr.inc-=ref;removeStation(st);for(const l of G.lines)l.stops=l.stops.filter(id=>id!==st.id);UI.ver++;toast('Gare démolie'+(ref?' · trains vendus +'+fmt(ref):''))}
function delStop(st){RD.stops.delete(st.id);for(const l of G.lines)l.stops=l.stops.filter(id=>id!==st.id);for(const b of G.buses)if(b.cur===st.id){const l=G.lines.find(x=>x.id===b.line);b.cur=l&&l.stops[0]||0;if(!RD.stops.has(b.cur)){b.st='nopath';b.msg='Arrêt supprimé'}}
 G.buses=G.buses.filter(b=>RD.stops.has(b.cur)||b.st==='run');toast('Arrêt supprimé')}

/* ---------- sélection sur la carte ---------- */
function pickThing(sx,sy,only){
 if(!only)for(const tr of[...G.trains,...G.buses])if(tr.pos)for(const p of tr.pos){const q=E.proj(p[0],p[1]+2,p[2]);if(q&&Math.hypot(q.x-sx,q.y-sy)<26)return{k:'veh',o:tr}}
 for(const s of RD.stops.values()){if(only==='rail')break;const q=E.proj(s.x,RD.y(s.x,s.z)+2,s.z);if(q&&Math.hypot(q.x-sx,q.y-sy)<28)return{k:'stop',o:s}}
 const w=pick(sx,sy);if(!w)return null;if(only!=='bus'){const st=inStation(w[0],w[2],6);if(st)return{k:'st',o:st};
  for(const s of TK.sts.values()){const q=E.proj(s.x,s.y,s.z);if(q&&Math.hypot(q.x-sx,q.y-sy)<30)return{k:'st',o:s}}}
 if(only)return null;
 for(const d of W.inds)if(Math.hypot(d.x-w[0],d.z-w[2])<58)return{k:'ind',o:d};
 const sn=snapAt(w[0],w[2],Math.max(4,18*wpp()),{noStation:true});if(sn&&sn.kind==='seg')return{k:'seg',o:sn.sg,q:sn.q};
 if(sn&&sn.kind==='node'){const n=sn.node;const sg=n.segs.map(id=>TK.segs.get(id)).find(s=>s&&!s.st);if(sg)return{k:'seg',o:sg,q:{s:sg.a===n.id?0:sg.len}}}
 for(const m of W.marks)if(Math.hypot(m.x-w[0],m.z-w[2])<35)return{k:'mark',o:m};
 for(const t of W.towns)if(Math.hypot(t.x-w[0],t.z-w[2])<t.Rs)return{k:'town',o:t};return null}
function select(s){UI.sel=s;if(!s)return closePanel();UI.selSeg=s.k==='seg'?s.o:null;selMesh(UI.selSeg);
 openPanel({st:stationPanel,stop:stopPanel,veh:vehPanelOne,town:townPanel,ind:indPanel,seg:segPanel,mark:markPanel}[s.k])}
function onTap(sx,sy){const t=UI.tool;
 if(t==='link')return linkTap(sx,sy);
 if(t==='station'){const w=pick(sx,sy);if(w){camGo(w[0],w[2]);vib(6)}return}
 if(UI.lpick){const p=UI.lpick;const s=pickThing(sx,sy,p.kind||undefined);const ok=s&&(s.k==='st'||s.k==='stop');
  if(ok){const kind=s.k==='stop'?(s.o.m||'bus'):'rail';if(p.kind&&p.kind!==kind)return toast({bus:'Une ligne de bus relie des arrêts de bus',rail:'Une ligne ferroviaire relie des gares',eau:'Une ligne maritime relie des ports',metro:'Une ligne de métro relie des stations de métro'}[p.kind],'bad');p.kind=kind;if(p.stops[p.stops.length-1]!==s.o.id)p.stops.push(s.o.id);openPanel(linesPanel);hint()}
  else toast('Touche un arrêt ou une gare','bad');return}
 if(t==='explore'||t==='lines'||t==='veh'){const s=pickThing(sx,sy);if(s)select(s);else if(t==='explore')closePanel();return}
 if(t==='stop'){const w=pick(sx,sy);if(!w)return;let sn=RD.snap(w[0],w[2],Math.max(10,30*wpp()));if(!sn)return toast('Touche une rue ou une route','bad');
  {/* jamais au milieu d'un carrefour : l'arrêt glisse le long de la rue, à au moins 8 m de la sortie du carrefour */const e=sn.e,t0=(RD.trim&&RD.trim.get(e.id*2))||0,t1=(RD.trim&&RD.trim.get(e.id*2+1))||0,lo=t0+8,hi=e.len-t1-8;
   if(hi<lo)return toast('Trop près d’un carrefour : pose l’arrêt un peu plus loin dans la rue','bad');const s2=Math.max(lo,Math.min(hi,sn.s));if(s2!==sn.s){const q=RD.at(e,s2);sn={...sn,s:s2,x:q.x,z:q.z,i:Math.max(1,e.cum.findIndex(c=>c>=s2))}}}
  {const near=[...RD.stops.values()].find(s=>Math.hypot(s.x-sn.x,s.z-sn.z)<35);if(near){select({k:'stop',o:near});return toast('L’arrêt « '+near.name+' » est juste là : plusieurs lignes peuvent s’y arrêter, inutile d’en poser un autre','bad')}}
  if(G.money<2000)return toast('Fonds insuffisants','bad');
  const st=placeStop(sn);spend(2000);toast('Arrêt « '+st.name+' » posé');G.pops.push({x:st.x,y:RD.y(st.x,st.z)+8,z:st.z,t:'−2 000 €',c:'#ffb59e',l:0});UI.ver++;checkObj();save();return}
 if(t==='metro'){const w=pick(sx,sy);if(!w)return;const ck=metroCheck(w[0],w[2]);if(ck.why)return toast(ck.why,'bad');if(G.money<METRO_COST)return toast('Fonds insuffisants','bad');const st=placeMetro(ck);spend(METRO_COST,'stops');sfx('build');vib(12);toast('Station '+st.name+' construite','good');G.pops.push({x:st.x,y:W.hAt(st.x,st.z)+10,z:st.z,t:'−'+fmt(METRO_COST),c:'#ffb59e',l:0});UI.ver++;save();return}
 if(t==='port'){const w=pick(sx,sy);if(!w)return;const cost=PORT_COST;
  const ck=portCheck(w[0],w[2]);if(ck.why)return toast(ck.why,'bad');if(G.money<cost)return toast('Fonds insuffisants','bad');
  const st=placeTerminal('eau',w[0],w[2],ck.ang,ck.h);spend(cost);sfx('build');vib(12);toast(st.name+' construit','good');G.pops.push({x:st.x,y:W.hAt(st.x,st.z)+14,z:st.z,t:'−'+fmt(cost).slice(0),c:'#ffb59e',l:0});UI.ver++;RD.needMesh=true;checkObj();save();return}
 if(t==='road'){const w=pick(sx,sy);if(!w)return;const sn=roadSnap(w[0],w[2],Math.max(8,26*wpp()));
  if(!UI.ranchor){UI.ranchor=sn;opts();hint();return}
  const p=planRoad(UI.ranchor,sn);if(p.ok&&p.cost>G.money){p.ok=false;p.why='Fonds insuffisants'}UI.rpend=p;
  const sm=p.pts.map((q,i)=>{const c=p.pts[Math.min(p.pts.length-1,i+1)],o=p.pts[Math.max(0,i-1)],dx=c.x-o.x,dz=c.z-o.z,L=Math.hypot(dx,dz)||1;return{x:q.x,z:q.z,y:RD.y(q.x,q.z),tx:dx/L,tz:dz/L}});
  previewMesh([{sm}],p.ok);UI.plan={lanes:[{sm}]};opts();hint();if(!p.ok)toast(p.why,'bad');return}
 if(t==='rail'&&UI.topt.mode==='auto'){const s=pickThing(sx,sy,'rail');if(!s||s.k!=='st')return toast('Touche une gare','bad');
  if(!UI.apick){UI.apick=s.o;opts();hint();return}if(UI.apick===s.o)return;
  const p=autoPlan(UI.apick,s.o,UI.topt);if(p.ok&&p.cost>G.money){p.ok=false;p.why='Fonds insuffisants ('+fmtk(p.cost)+')'}UI.apick=null;setPending(p);if(!p.ok)toast(p.why,'bad');return}
 if(t==='demolish'){const s=pickThing(sx,sy);if(s&&s.k==='st'){UI.sel=s;openPanel(()=>setPanel(head('Démolir '+s.o.name+' ?')+'<p class="sub">Les trains présents seront vendus.</p><div class="acts"><button class="btn" data-a="stdel2">Démolir</button><button class="btn alt" data-a="close">Annuler</button></div>'))}
  else if(s&&s.k==='stop'){delStop(s.o)}
  else if(s&&s.k==='road'){if(removeRoad(s.o)){toast('Route démolie');UI.ver++}else toast('Seules tes routes peuvent être démolies','bad')}
  else if(s&&s.k==='seg'){const sg=s.o;if(TK.res.get(sg.id))return toast('Un train occupe cette voie','bad');if(UI.dopt==='all')delSeg(sg);else cutSeg(sg,s.q?s.q.s:sg.len/2);UI.ver++;toast('Voie démolie');selMesh(null)}
  else{const w=pick(sx,sy);const r=w&&RD.snap(w[0],w[2],Math.max(6,18*wpp()));if(r&&r.e.user){removeRoad(r.e);toast('Route démolie');UI.ver++}else toast('Rien à démolir ici')}return}}

/* ---------- gestes (refonte tactile) ---------- */
const ptrs=new Map();let gest=null;const glc=$('gl');
const CV={vx:0,vz:0,zd:null,zt:null,pt:null,yawT:null,lastTap:0,ltx:0,lty:0,lpT:0,hist:[]};
const DMAX=14000,clampD=d=>Math.max(30,Math.min(DMAX,d));
function vib(n){if(SET.haptic&&navigator.vibrate)try{navigator.vibrate(n)}catch(e){}}
function zoomAt(f,x,y){E.camUpdate();const g=x!=null?pick(x,y):null,c=E.cam;const d0=CV.zd||c.dist,d1=clampD(d0*f),k=d1/d0;CV.zd=d1;
 if(g){const bx=CV.zt?CV.zt[0]:c.tx,bz=CV.zt?CV.zt[1]:c.tz;CV.zt=[g[0]+(bx-g[0])*k,g[2]+(bz-g[2])*k]}}
function camGo(x,z,d){CV.zt=[x,z];CV.zd=d!=null?clampD(d):null;CV.vx=CV.vz=0;UI.follow=0}
glc.addEventListener('contextmenu',e=>e.preventDefault());
glc.addEventListener('pointerdown',e=>{if(!playing)return;glc.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});UI.lp={x:e.clientX,y:e.clientY};
 CV.vx=CV.vz=0;CV.zt=null;CV.zd=null;CV.pt=null;CV.yawT=null;UI.rotT=0;clearTimeout(CV.lpT);
 if(e.pointerType==='mouse'&&(e.button===2||e.button===1)){gest={mode:'orbit',sx:e.clientX,sy:e.clientY,yaw:E.cam.yaw,pitch:E.cam.pitch};return}
 if(ptrs.size===2){const[a,b]=[...ptrs.values()],mx=(a.x+b.x)/2,my=(a.y+b.y)/2;E.camUpdate();
  gest={mode:'two',sub:null,t0:performance.now(),mx0:mx,my0:my,d0:Math.hypot(a.x-b.x,a.y-b.y)||1,a0:Math.atan2(b.y-a.y,b.x-a.x),yaw0:E.cam.yaw,dist0:E.cam.dist,pitch0:E.cam.pitch,g0:pick(mx,my)};
  if(UI.tool==='rail'&&!UI.pend){UI.plan=null;previewMesh([],true)}return}
 if(ptrs.size>2)return;E.camUpdate();const w=pick(e.clientX,e.clientY);
 const railDraw=UI.tool==='rail'&&UI.topt.mode==='draw';
 gest={mode:railDraw?'rail':'tap',sx:e.clientX,sy:e.clientY,moved:false,g0:w,t0:performance.now()};CV.hist=[];
 if(railDraw){gest.sp=UI.pend?null:railSnap(w);if(gest.sp&&!gest.sp.kind&&!UI.anchor)gest.free=true}
 const gg=gest;CV.lpT=setTimeout(()=>{if(gest===gg&&!gg.moved&&ptrs.size===1&&(gg.mode==='tap'||gg.free)){gg.mode='long';vib(15);const s=pickThing(gg.sx,gg.sy);if(s){select(s);toast('Infos : '+(s.name||'sélection'))}else{camGo(gg.g0?gg.g0[0]:E.cam.tx,gg.g0?gg.g0[2]:E.cam.tz)}}},520)});
glc.addEventListener('pointermove',e=>{if(!playing||!ptrs.has(e.pointerId))return;ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});UI.lp={x:e.clientX,y:e.clientY};if(!gest)return;
 if(gest.mode==='orbit'){E.cam.yaw=gest.yaw+(e.clientX-gest.sx)*.006;E.cam.pitch=Math.max(.16,Math.min(1.5,gest.pitch+(e.clientY-gest.sy)*.004));UI.autoPitch=false;return}
 if(gest.mode==='two'){if(ptrs.size<2)return;const[a,b]=[...ptrs.values()],mx=(a.x+b.x)/2,my=(a.y+b.y)/2,d=Math.hypot(a.x-b.x,a.y-b.y)||1;
  let da=Math.atan2(b.y-a.y,b.x-a.x)-gest.a0;da=Math.atan2(Math.sin(da),Math.cos(da));
  if(!gest.sub){const dd=Math.abs(d-gest.d0),dy=my-gest.my0,dx=mx-gest.mx0,arc=Math.abs(da)*d/2;
   if(Math.abs(dy)>16&&Math.abs(dy)>Math.abs(dx)*1.6&&dd<Math.abs(dy)*.6&&arc<Math.abs(dy)*.6&&Math.abs(a.y-b.y)<Math.abs(a.x-b.x)*1.4)gest.sub='tilt';
   else if(dd>12||arc>14||Math.hypot(dx,dy)>14)gest.sub='pinch';else return}
  if(gest.sub==='tilt'){E.cam.pitch=Math.max(.16,Math.min(1.5,gest.pitch0+(my-gest.my0)*.0065));UI.autoPitch=false;UI.camMode='libre';return}
  E.cam.dist=clampD(gest.dist0*gest.d0/d);E.cam.yaw=gest.yaw0+da;
  E.camUpdate();const g=pick(mx,my);if(g&&gest.g0){E.cam.tx+=gest.g0[0]-g[0];E.cam.tz+=gest.g0[2]-g[2]}UI.follow=0;return}
 const dx=e.clientX-gest.sx,dy=e.clientY-gest.sy;if(!gest.moved&&Math.hypot(dx,dy)>(e.pointerType==='mouse'?5:11)){gest.moved=true;clearTimeout(CV.lpT)}if(!gest.moved||gest.mode==='long')return;
 if(gest.mode==='rail'&&(!gest.sp||gest.free))gest.mode='pan';
 if(gest.mode==='tap')gest.mode='pan';
 if(gest.mode==='pan'){E.camUpdate();const g=pick(e.clientX,e.clientY);if(g&&gest.g0){E.cam.tx+=gest.g0[0]-g[0];E.cam.tz+=gest.g0[2]-g[2]}UI.follow=0;
  const t=e.timeStamp;CV.hist.push([t,E.cam.tx,E.cam.tz]);while(CV.hist.length>2&&t-CV.hist[0][0]>90)CV.hist.shift()}
 if(gest.mode==='rail'){const w=pick(e.clientX,e.clientY-40);if(w){const ep=railSnap(w,gest.sp);doPlan(gest.sp,ep)}}});
function endPtr(e,cancel){if(!ptrs.has(e.pointerId))return;ptrs.delete(e.pointerId);clearTimeout(CV.lpT);if(!gest)return;
 if(gest.mode==='two'){
  if(!cancel&&!gest.sub&&performance.now()-gest.t0<280&&!gest.tapped){gest.tapped=1;zoomAt(2.2,gest.mx0,gest.my0)}
  if(ptrs.size===1){const p=[...ptrs.values()][0];E.camUpdate();gest={mode:'pan',sx:p.x,sy:p.y,moved:true,g0:pick(p.x,p.y),tapped:gest.tapped};CV.hist=[]}else if(!ptrs.size)gest=null;return}
 if(gest.mode==='orbit'||gest.mode==='long'){gest=null;return}
 if(!cancel){
  if(gest.mode==='pan'&&CV.hist.length>1&&!gest.tapped){const a=CV.hist[0],b=CV.hist[CV.hist.length-1],t=e.timeStamp;const dtm=(b[0]-a[0])/1000;
   if(dtm>.012&&t-b[0]<70){CV.vx=(b[1]-a[1])/dtm;CV.vz=(b[2]-a[2])/dtm;const sp=Math.hypot(CV.vx,CV.vz),mx=E.cam.dist*6;if(sp>mx){CV.vx*=mx/sp;CV.vz*=mx/sp}if(sp<E.cam.dist*.15)CV.vx=CV.vz=0}}
  if(gest.mode==='rail'&&gest.moved&&UI.plan){UI.plan.src=gest.sp;setPending(UI.plan);UI.anchor=null;vib(8)}
  else if(!gest.moved&&(gest.mode==='rail')){const w=pick(e.clientX,e.clientY);vib(6);
   if(UI.pend&&UI.pend.src){const p=doPlan(UI.pend.src,railSnap(w,UI.pend.src));p.src=UI.pend.src;setPending(p)}
   else if(!UI.anchor){UI.anchor=railSnap(w);opts()}
   else{const ep=railSnap(w,UI.anchor);if(Math.hypot(ep.x-UI.anchor.x,ep.z-UI.anchor.z)<6){UI.anchor=null}else{const p=doPlan(UI.anchor,ep);p.src=UI.anchor;UI.anchor=null;setPending(p)}}
   opts();hint()}
  else if(gest.mode==='tap'&&!gest.moved){const t=e.timeStamp;
   if(UI.tool==='explore'&&t-CV.lastTap<320&&Math.hypot(e.clientX-CV.ltx,e.clientY-CV.lty)<40){CV.lastTap=0;zoomAt(.42,e.clientX,e.clientY)}
   else{CV.lastTap=t;CV.ltx=e.clientX;CV.lty=e.clientY;onTap(e.clientX,e.clientY)}}}
 if(gest.mode==='rail'&&!UI.pend){UI.plan=null;previewMesh([],true)}
 gest=null}
glc.addEventListener('pointerup',e=>endPtr(e,false));glc.addEventListener('pointercancel',e=>endPtr(e,true));
glc.addEventListener('wheel',e=>{if(!playing)return;e.preventDefault();zoomAt(Math.exp(e.deltaY*.0013),e.clientX,e.clientY)},{passive:false});
addEventListener('keydown',e=>{if(!playing)return;const c=E.cam,s=c.dist*.12;
 if(e.key==='Escape'){if(UI.anchor||UI.pend||UI.apick){clearPlan();opts();hint()}else closePanel();return}
 if(e.target&&e.target.tagName==='INPUT')return;
 const f=[Math.sin(c.yaw),Math.cos(c.yaw)],r=[Math.cos(c.yaw),-Math.sin(c.yaw)];
 if(e.key==='w'||e.key==='z'||e.key==='ArrowUp'){c.tx-=f[0]*s;c.tz-=f[1]*s}if(e.key==='s'||e.key==='ArrowDown'){c.tx+=f[0]*s;c.tz+=f[1]*s}
 if(e.key==='a'||e.key==='q'||e.key==='ArrowLeft'){c.tx-=r[0]*s;c.tz-=r[1]*s}if(e.key==='d'||e.key==='ArrowRight'){c.tx+=r[0]*s;c.tz+=r[1]*s}
 if(e.key==='e')UI.rotT=(UI.rotT||0)+Math.PI/8;if(e.key==='+')zoomAt(.7);if(e.key==='-')zoomAt(1.4);if(e.key===' '){G.spd=G.spd?0:1;e.preventDefault()}});
const CAMMODES=[['auto','Vue 3D'],['plongee','Vue de dessus'],['cine','Vue rasante']];
function camMode(m){UI.camMode=m;if(m==='auto'){UI.top=false;UI.autoPitch=true}else if(m==='plongee'){UI.top=true;UI.autoPitch=true}else{UI.autoPitch=false;CV.pt=.2;if(E.cam.dist>420)CV.zd=320}}
function camTick(dt){const c=E.cam;
 if(CV.zd!=null){const k=Math.min(1,dt*9);c.dist+=(CV.zd-c.dist)*k;if(Math.abs(CV.zd-c.dist)<.5)CV.zd=null}
 if(CV.zt){const k=Math.min(1,dt*7);c.tx+=(CV.zt[0]-c.tx)*k;c.tz+=(CV.zt[1]-c.tz)*k;if(Math.hypot(CV.zt[0]-c.tx,CV.zt[1]-c.tz)<.5)CV.zt=null}
 if(CV.pt!=null){c.pitch+=(CV.pt-c.pitch)*Math.min(1,dt*5);if(Math.abs(CV.pt-c.pitch)<.002)CV.pt=null}
 if(CV.yawT!=null){let d=CV.yawT-c.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));c.yaw+=d*Math.min(1,dt*6);if(Math.abs(d)<.002)CV.yawT=null}
 if(CV.vx||CV.vz){c.tx+=CV.vx*dt;c.tz+=CV.vz*dt;const f=Math.exp(-dt*4.2);CV.vx*=f;CV.vz*=f;if(Math.hypot(CV.vx,CV.vz)<c.dist*.02)CV.vx=CV.vz=0}
 const cp=$('cmpI');if(cp)cp.style.transform='rotate('+(c.yaw*180/Math.PI)+'deg)'}

/* ---------- surcouche 2D ---------- */
function pill(x,y,t,font,bg,fg){oc.font=font;const w=oc.measureText(t).width+10,h=parseInt(font.match(/(\d+)px/)[1])+6;oc.fillStyle=bg;oc.beginPath();oc.roundRect?oc.roundRect(x-w/2,y-h/2,w,h,h/2):oc.rect(x-w/2,y-h/2,w,h);oc.fill();
 oc.fillStyle=fg;oc.textAlign='center';oc.textBaseline='middle';oc.fillText(t,x,y+.5);return w}
const onScr=(p,m)=>p&&p.w<E.cam.dist*2.6+1800&&p.x>-m&&p.y>-m&&p.x<E.W+m&&p.y<E.H+m;
function drawOverlay(dt){const d=E.dpr;oc.setTransform(1,0,0,1,0,0);oc.clearRect(0,0,ov.width,ov.height);oc.setTransform(d,0,0,d,0,0);if(!playing)return;if(window.preOverlay)try{preOverlay()}catch(e){}
 const far=E.cam.dist;const LB=[],hit=(x,y,w,h)=>{for(const q of LB)if(Math.abs(q[0]-x)<(q[2]+w)/2+4&&Math.abs(q[1]-y)<(q[3]+h)/2+2)return true;LB.push([x,y,w,h]);return false};
 if(SET.labels)for(const t of W.towns){if(far>[1e9,9500,5200,2600][t.tier])continue;if(MONDE.on&&t.tier>1&&far>3000)continue;const p=E.proj(t.x,W.hAt(t.x,t.z)+60,t.z);if(!onScr(p,80))continue;
  if(hit(p.x,p.y,110,24))continue;U14.plaque(p.x,p.y,t.name,far<[3200,1700,1000,650][t.tier]?fmtPop(t)+' hab.':'',t.tier)}
 if(SET.labels&&far<300)for(const m of W.marks){if((m.y0&&year()<m.y0)||(m.y1&&year()>=m.y1))continue;const p=E.proj(m.x,W.hAt(m.x,m.z)+(m.type==='cathedrale'||m.type==='notredame'||m.type==='chateau'?48:30),m.z);if(onScr(p,40)){oc.font='italic 600 10px Barlow,sans-serif';if(hit(p.x,p.y,oc.measureText(m.name).width+12,18))continue;pill(p.x,p.y,m.name,'italic 600 10px Barlow,sans-serif','rgba(255,255,255,.7)','#3a2f22')}}
 if(SET.labels&&far<430&&typeof N17!=='undefined')for(const q of N17.rues()){if(Math.abs(q.x-E.cam.tx)>520||Math.abs(q.z-E.cam.tz)>520)continue;const p=E.proj(q.x,W.hAt(q.x,q.z)+3,q.z);if(onScr(p,40)){oc.font='600 10px Barlow,sans-serif';if(hit(p.x,p.y,oc.measureText(q.nom).width+12,18))continue;pill(p.x,p.y,q.nom,'600 10px Barlow,sans-serif','rgba(38,74,120,.82)','#fff')}}
 if(SET.labels&&far<700)for(const dd of W.inds){const p=E.proj(dd.x,W.hAt(dd.x,dd.z)+8,dd.z);if(onScr(p,60))pill(p.x,p.y,INDT[dd.type].s,'600 10px Barlow,sans-serif','rgba(255,255,255,.75)','#2a2a2a')}
 /* icônes d'arrêts et de gares, visibles à toutes les distances */
 const linesOf=id=>G.lines.filter(l=>l.stops.includes(id));
 UI.pinsDone=[];const pin=(s,y,kind)=>{const p=E.proj(s.x,y,s.z);if(!onScr(p,30))return null;const dense=kind!=='rail'&&UI.tool!=='lines'&&UI.tool!=='stop'&&!UI.lpick&&(far>900||UI.pinsDone.some(q=>Math.abs(q[0]-p.x)<26&&Math.abs(q[1]-p.y)<26));if(!dense&&kind!=='rail')UI.pinsDone.push([p.x,p.y]);if(dense){const ls=G.lines.filter(l=>l.bus&&l.stops.includes(s.id));oc.fillStyle='#fff';oc.beginPath();oc.arc(p.x,p.y,far>2500?2.6:3.6,0,7);oc.fill();oc.fillStyle=ls.length?ls[0].color:'#2f5d8c';oc.beginPath();oc.arc(p.x,p.y,far>2500?1.7:2.5,0,7);oc.fill();return null}const ls=linesOf(s.id),R=far<1500?9.5:far<5000?8:6.5;
  const bg=kind==='rail'?'#9a3f2c':s.m==='eau'?'#1f6f8b':s.m==='metro'?'#2f5a3e':'#2f5d8c';
  oc.save();oc.translate(p.x,p.y);oc.fillStyle='rgba(0,0,0,.28)';oc.beginPath();oc.arc(0,1.5,R+2,0,7);oc.fill();
  oc.fillStyle='#fff';oc.beginPath();oc.arc(0,0,R+2,0,7);oc.fill();oc.fillStyle=bg;oc.beginPath();oc.arc(0,0,R,0,7);oc.fill();
  if(ls.length){const n=Math.min(ls.length,6);for(let i=0;i<n;i++){oc.strokeStyle=ls[i].color;oc.lineWidth=3;oc.beginPath();oc.arc(0,0,R+4.5,-Math.PI/2+i*6.283/n+.08,-Math.PI/2+(i+1)*6.283/n-.08);oc.stroke()}}
  const k=R/12;oc.scale(k,k);oc.fillStyle='#fff';
  if(kind==='rail'){oc.beginPath();oc.roundRect(-5,-7,10,11,3);oc.fill();oc.fillStyle=bg;oc.fillRect(-3.5,-5,7,4);oc.fillStyle='#fff';oc.fillRect(-4.5,5,2,2.5);oc.fillRect(2.5,5,2,2.5)}
  else if(s.m==='eau'){oc.beginPath();oc.moveTo(-7,1);oc.lineTo(7,1);oc.lineTo(4.5,6);oc.lineTo(-4.5,6);oc.closePath();oc.fill();oc.fillRect(-1,-7,2,8);oc.beginPath();oc.moveTo(1,-6);oc.lineTo(6,-1);oc.lineTo(1,-1);oc.fill()}
  else if(s.m==='metro'){oc.fillStyle='#e8b23a';oc.font='800 15px Barlow,sans-serif';oc.textAlign='center';oc.textBaseline='middle';oc.fillText('M',0,.5)}
  else{oc.beginPath();oc.roundRect(-6,-7,12,12,2.5);oc.fill();oc.fillStyle=bg;oc.fillRect(-4.5,-5,9,4.5);oc.fillStyle='#fff';oc.beginPath();oc.arc(-3.5,6,1.6,0,7);oc.arc(3.5,6,1.6,0,7);oc.fill()}
  oc.restore();return{p,R}};
 const stopLbl=(s,y,bg,kind)=>{const pp=pin(s,y,kind);if(!pp)return;const{p,R}=pp;if(far>(kind==='rail'||kind==='metro'?900:420)&&UI.tool!=='lines'&&UI.tool!=='stop'&&!UI.lpick)return;
  oc.font='600 10.5px Barlow,sans-serif';if(kind!=='rail'&&hit(p.x,p.y-R-11,oc.measureText(s.name).width+10,17))return;else if(kind==='rail')LB.push([p.x,p.y-R-11,oc.measureText(s.name).width+10,17]);
  const w=pill(p.x,p.y-R-11,s.name,'600 10.5px Barlow,sans-serif',bg,'#fff');let bx=p.x-w/2+4;
  for(const c of supplies(s)){const q=s.cargo[c]||0,bw=Math.min(40,3+q/10);oc.fillStyle=CARGO[c].c;oc.fillRect(bx,p.y-R-14+11,bw,5);bx+=bw+3}
  if(UI.lpick){const i=UI.lpick.stops.indexOf(s.id);if(i>=0)pill(p.x+R+10,p.y-R-4,String(i+1),"700 14px 'Barlow Condensed',sans-serif",'#f0c34a','#1c2a21')}};
 for(const s of TK.sts.values())stopLbl(s,s.y+14,'#9a3f2c','rail');
 try{metroOverlay(oc,far)}catch(e){}
 for(const s of RD.stops.values())stopLbl(s,RD.y(s.x,s.z)+6,s.m==='eau'?'#1f6f8b':s.m==='metro'?'#2f5a3e':'#2f5d8c',s.m==='metro'?'metro':'stop');
 if(W.gv>=7&&typeof BORD17!=='undefined'&&far<5200)for(const[n,x,z]of BORD17.PAN){if(Math.hypot(x-E.cam.tx,z-E.cam.tz)>1500+far*1.2)continue;const p=E.proj(x,Math.max(2,W.hAt(x,z))+26,z);if(p)pill(p.x,p.y,n,'700 12px Barlow,sans-serif','#f3efe2','#1c4a36')}
 if(UI.apick){const p=E.proj(UI.apick.x,UI.apick.y+30,UI.apick.z);if(p)pill(p.x,p.y,'Départ','700 13px Barlow,sans-serif','#f0c34a','#1c2a21')}
 for(const tr of[...G.trains,...G.buses]){if(tr.st!=='nopath'||!tr.pos)continue;const q=tr.pos[0],p=E.proj(q[0],q[1]+9,q[2]);if(p)pill(p.x,p.y,'⚠','700 13px Barlow,sans-serif','#e0552b','#fff')}
 if(UI.sel&&UI.sel.k==='veh'&&UI.sel.o.pos){const q=UI.sel.o.pos[0],p=E.proj(q[0],q[1]+3,q[2]);if(p){oc.strokeStyle='#fff';oc.lineWidth=2;oc.setLineDash([5,4]);oc.beginPath();oc.arc(p.x,p.y,22,0,7);oc.stroke();oc.setLineDash([])}}
 for(const pp of G.pops){if(!pp.snd){pp.snd=1;if(pp.t[0]==='+'&&Math.hypot(pp.x-E.cam.tx,pp.z-E.cam.tz)<E.cam.dist*1.5&&E.time-(UI.lastCash||0)>.4){UI.lastCash=E.time;sfx('cash')}}pp.l+=dt;const p=E.proj(pp.x,pp.y,pp.z);if(!p)continue;oc.globalAlpha=Math.min(1,(2.2-pp.l)*2);oc.font="700 14px 'Barlow Condensed',sans-serif";oc.textAlign='center';oc.lineWidth=3;oc.strokeStyle='rgba(20,30,20,.85)';
  const y=p.y-pp.l*28;oc.strokeText(pp.t,p.x,y);oc.fillStyle=pp.c;oc.fillText(pp.t,p.x,y)}oc.globalAlpha=1;G.pops=G.pops.filter(p=>p.l<2.2);U14.poser();
 if(UI.tool==='rail'&&far<2000)for(const n of TK.nodes.values()){if(n.segs.length>1)continue;const p=E.proj(n.x,n.y+.5,n.z);if(!onScr(p,0))continue;oc.fillStyle='rgba(255,255,255,.95)';oc.strokeStyle='#16301f';oc.lineWidth=2.5;oc.beginPath();oc.arc(p.x,p.y,7,0,7);oc.fill();oc.stroke()}
 if(UI.anchor){const p=E.proj(UI.anchor.x,W.pickH(UI.anchor.x,UI.anchor.z)+1,UI.anchor.z);if(p){const a=.5+.5*Math.sin(E.time*5);oc.strokeStyle='rgba(240,195,74,'+(.6+a*.4)+')';oc.lineWidth=3.5;oc.beginPath();oc.arc(p.x,p.y,11+a*5,0,7);oc.stroke()}}
 const pl=UI.pend||(gest&&gest.mode==='rail'?UI.plan:null);
 if(pl&&pl.lanes.length){const ln=pl.lanes[Math.floor(pl.lanes.length/2)],q=ln.sm[ln.sm.length>>1],p=E.proj(q.x,q.y+8,q.z);const mr=Math.min(...pl.lanes.map(l=>l.minR));
  if(p){const tun=Math.round(Math.max(0,...pl.lanes.map(l=>l.tun||0))),brg=0;const t=pl.ok?fmtk(pl.cost)+(tun?' · tunnel '+tun+' m':'')+(mr<500?' · '+Math.round(4.6*Math.sqrt(mr))+' km/h max':''):pl.why;pill(Math.max(90,Math.min(E.W-90,p.x)),Math.max(90,p.y-20),t,"700 16px 'Barlow Condensed',sans-serif",pl.ok?'rgba(18,40,27,.92)':'#e0552b','#fff')}}
 if(UI.tool==='station'&&UI.ghostSt){const s=UI.ghostSt,p=E.proj(s.x,(s.y||0)+24,s.z);if(p)pill(p.x,p.y,UI.ghostWhy||'Emplacement libre',"700 15px 'Barlow Condensed',sans-serif",UI.ghostWhy?'#e0552b':'rgba(18,40,27,.92)','#fff')}}

/* ---------- lignes : tracé coloré ---------- */
function lineOverlay(){const g=new Geo();
 G.lines.forEach((l,li)=>{const col=C(l.color);for(let i=0;i<l.stops.length;i++){const a=anyStop(l.stops[i]),b=anyStop(l.stops[(i+1)%l.stops.length]);if(!a||!b||a===b)continue;
  if(l.bus&&l.m){const pts=l.m==='metro'?metroRoute(a,b).filter((q,k,arr)=>k%3===0||k===arr.length-1):waterRoute(a,b);if(!pts)continue;const sm=pts.map((q,k)=>{const c=pts[Math.min(pts.length-1,k+1)],o=pts[Math.max(0,k-1)],dx=c.x-o.x,dz=c.z-o.z,L=Math.hypot(dx,dz)||1;return{x:q.x,z:q.z,y:l.m==='eau'?.6:Math.max(q.y,W.hAt(q.x,q.z)+3),tx:dx/L,tz:dz/L}});ribbon(g,sm,[[-1,6],[1,6]],col);continue}
  if(l.bus){const pts=RD.route(a,b);if(!pts)continue;const sm=pts.map((q,k)=>{const c=pts[Math.min(pts.length-1,k+1)],o=pts[Math.max(0,k-1)],dx=c.x-o.x,dz=c.z-o.z,L=Math.hypot(dx,dz)||1;return{x:q.x,z:q.z,y:RD.y(q.x,q.z),tx:dx/L,tz:dz/L}});ribbon(g,sm,[[-1,4],[1,4]],col);continue}
  const starts=[];for(const id of a.segs){const s=TK.segs.get(id);if(s)starts.push({sg:s,dir:1,rem:s.len/2},{sg:s,dir:-1,rem:s.len/2})}
  const r=findRoute(starts,new Set(b.segs),{vmax:99,ignoreRes:true});if(!r)continue;for(const[sg]of r.path)ribbon(g,sg.sm,[[-1.1+li*.5,6.5],[1.1+li*.5,6.5]],col)}});
 if(!TMESH.lines)TMESH.lines=E.mesh(g,true);else E.update(TMESH.lines,g)}

/* ---------- bus : rendu ---------- */
function busMats(){const cnt={};const AB=[...G.buses,...RIV.buses];for(const b of AB)cnt[b.v]=(cnt[b.v]||0)+1;const pret=k=>typeof MOD.bus.$[k]!=='function';for(const v of RVEH)if(cnt[v.id]||pret(v.id))E.inst(MOD.bus[v.id],cnt[v.id]||0);const m=new Float32Array(16);
 for(const b of AB){const v=RVEHI[b.v];let x,y,z,dx,dz;
  let dy=0;const vm=vMode(v);
  if(b.path){const q=busPos(b,b.F-v.len/2);x=q.x;y=q.y;z=q.z;const f=busPos(b,b.F),r=busPos(b,b.F-v.len);dx=f.x-r.x;dz=f.z-r.z;dy=0}
  else{const s=stopGet(b.cur);if(!s)continue;const ca=Math.cos(s.ang),sa=Math.sin(s.ang),idx=AB.filter(o=>o.cur===s.id&&!o.path).indexOf(b);
   if(vm==='eau'){x=s.x+ca*30-sa*(idx*14-8);z=s.z+sa*30+ca*(idx*14-8);y=-.15;dx=-sa;dz=ca}
   else{x=s.x-Math.sin(s.ang)*1.7;z=s.z+Math.cos(s.ang)*1.7;y=RD.y(x,z);dx=Math.cos(s.ang);dz=Math.sin(s.ang)}}
  
  if(vm==='metro'){if(!b.path)y=W.hAt(x,z)-30;else{y=y+.4;}dy=0}
  if(Math.hypot(dx,dz)<.01){dx=1;dz=0}M4.basis(x,y,z,dx,dy,dz,1,m);if(vm==='eau'&&b.path&&PONT.coucher){const k=PONT.coucher(b,x,z,dx,dz,v.len/2,v.len>50?15:9);if(k<.995){m[4]*=k;m[5]*=k;m[6]*=k}}const c=C(b.liv);E.put(MOD.bus[b.v],m,c[0],c[1],c[2],1);b.pos=[[x,y,z]]}
 for(const v of RVEH)if(pret(v.id))E.flush(MOD.bus[v.id])}

/* ---------- qualité automatique : la résolution et les effets s'adaptent au téléphone ---------- */
/* ---------- boucle ---------- */
let last=performance.now(),uiT=0,pT=0,perf={t:0,n:0,done:false};
function hud(){const m=$('money'),t=fmt(G.money);if(m.textContent!==t){m.textContent=t;m.classList.toggle('neg',G.money<0)}const w=G.wx&&G.wx!=='clair'?' '+WX[G.wx].i:'',d=MOIS[G.month%12]+' '+year()+w;if($('dateT').textContent!==d)$('dateT').textContent=d;
 const L=LEVELS[G.lvl-1],nx=LEVELS[G.lvl],n='Niv. '+G.lvl+' · '+L.n;if($('lvlN').textContent!==n)$('lvlN').textContent=n;$('lvlB').style.width=(nx?Math.min(100,(G.xp-L.xp)/(nx.xp-L.xp)*100):100)+'%';
 if($('coN').textContent!==G.co.name){$('coN').textContent=G.co.name;$('coL').textContent=G.co.name.replace(/^(Compagnie|Société|Les|La|Le)\s+(d[eu’']\s*|des\s+|de l’)?/i,'').charAt(0).toUpperCase()||'C'}
 const nOff=(G.missions||[]).filter(m=>m.st==='offre').length,bd=$('misBd');bd.hidden=!nOff;bd.textContent=nOff;
 $('sunI').style.color=E.night>.5?'#9fb7ff':'#f0c34a'}
function step(h){G.acc+=h;G.tod=((G.tod||0)+h/(SET.daylen*60))%1;while(G.acc>=MONTH){G.acc-=MONTH;monthTick()}for(const tr of G.trains)upTrain(tr,h);for(const b of G.buses)upBus(b,h);for(const b of RIV.buses)upBus(b,h);industrySmoke(h);updateXings(h)}
function loop(now){if(window.__ctxLost){requestAnimationFrame(loop);return}const dt=Math.min(.1,(now-last)/1000);last=now;/* en pause, l'eau, les bateaux et le petit décor s'arrêtent aussi */G.paused=playing&&!G.spd;if(!G.paused)E.time+=dt;
 if(playing&&G.spd>0){let s=dt*G.spd;while(s>1e-6){const h=Math.min(s,.1);step(h);s-=h}}
 const c=E.cam;
 if(!playing)c.yaw+=dt*.04;else camTick(dt);
 if(UI.rotT){const k=Math.min(UI.rotT,dt*3);c.yaw+=k;UI.rotT-=k;if(UI.rotT<.001)UI.rotT=0}
 if(UI.follow){const tr=[...G.trains,...G.buses].find(t=>t.id===UI.follow);if(tr&&tr.pos){c.tx+=(tr.pos[0][0]-c.tx)*Math.min(1,dt*3);c.tz+=(tr.pos[0][2]-c.tz)*Math.min(1,dt*3)}else UI.follow=0}
 c.tx=Math.max(0,Math.min(WD.MW,c.tx));c.tz=Math.max(0,Math.min(WD.MD,c.tz));if(playing&&W.gv>=7&&typeof BORD17!=='undefined'&&!(typeof C15!=='undefined'&&C15.K&&C15.K()))BORD17.frein(c,dt);c.ty+=(W.pickH(c.tx,c.tz)-c.ty)*Math.min(1,dt*4);
 if(UI.autoPitch)c.pitch+=((UI.top?1.38:.46+.62*Math.max(0,Math.min(1,(c.dist-50)/2400))+.12*Math.max(0,Math.min(1,(c.dist-2500)/6000)))-c.pitch)*Math.min(1,dt*5);
 if(SET.daynight)E.setDay(G.tod||.32);else E.setDay(.42);E.snow+=((playing?snowLevel():0)-E.snow)*Math.min(1,dt*.5);applyWeather(dt);
 E.camUpdate();
 if(typeof REPOS!=='undefined'&&REPOS.dort(dt)){uiT+=dt;if(uiT>.25){uiT=0;hud();opts();pT++;if(UI.panelFn&&pT%2===0&&!UI.comp)UI.panelFn()}requestAnimationFrame(loop);return}
 /* plan du réseau à l'écran : la 3D cachée dessous n'est pas calculée du tout */if(playing&&typeof H13!=='undefined'&&H13.plan&&H13.plan.plein&&H13.plan.plein()){trafficTick(dt);TACHES.tour();drawOverlay(dt);uiT+=dt;if(uiT>.25){uiT=0;hud();opts();pT++;if(UI.panelFn&&pT%2===0&&!UI.comp)UI.panelFn()}requestAnimationFrame(loop);return}
 /* une seule grosse reconstruction par image : le travail est étalé, pas de gel */if(TK.dirty){rebuildTrackMesh();UI.ver++}else if(TK.treesDirty){rebuildTrees();TK.treesDirty=false}else if(TK.townDirty&&!TACHES.a('villes')){TK.townDirty=false;TACHES.lance('villes',villesGen(year()),()=>{UI.ver++;if(RD.reste){RD.needMesh=true;TK.townDirty=true}},RD.needMesh&&!RD.reste?0:6)}
 const showLines=UI.tool==='lines'||(UI.sel&&UI.sel.k==='line');if(showLines&&typeof EQ11!=='undefined')EQ11.zoom();if(showLines&&UI.lineVer!==UI.ver){lineOverlay();UI.lineVer=UI.ver}
 trainMats();busMats();trafficTick(dt);trafficMats();puffMats(dt);ghostUpdate(dt);bladeMats(E.time);stopMats();barrierMats();
 /* les tâches passent avant la liste à dessiner : une forme remplacée n'y est plus */TACHES.tour();const o=sceneObjs().concat(trackObjs());for(const m of MOD.cars)o.push({m,shadow:E.cam.dist<900});for(const v of VEH)if(typeof MOD.veh.$[v.id]!=='function')o.push({m:MOD.veh[v.id],shadow:true});for(const k in MOD.load)o.push({m:MOD.load[k]});for(const v of RVEH)if(typeof MOD.bus.$[v.id]!=='function')o.push({m:MOD.bus[v.id],shadow:true});o.push({m:MOD.bpost,shadow:true},{m:MOD.barm,shadow:true},{m:MOD.blight});
 o.push({m:W.water,mode:2,blend:true});
 if(showLines)o.push({m:TMESH.lines,mode:3});
 if(UI.plan&&TMESH.prev)o.push({m:TMESH.prev,mode:3,blend:true});if(UI.selSeg&&TMESH.sel)o.push({m:TMESH.sel,mode:3,blend:true});
 if(UI.tool==='station'&&UI.ghost&&UI.ghostSt)o.push({m:UI.ghost,mode:3,blend:true});
 o.push({m:MOD.puff,mode:3,blend:true});
 if(typeof REPOS!=='undefined')REPOS.O=o;E.render(o);drawOverlay(dt);
 uiT+=dt;if(uiT>.25){uiT=0;hud();opts();pT++;if(UI.panelFn&&pT%2===0&&!UI.comp)UI.panelFn()}
 requestAnimationFrame(loop)}
function goFull(force){const d=document.documentElement;if(document.fullscreenElement){if(force)document.exitFullscreen().catch(()=>{});return}
 const rq=d.requestFullscreen||d.webkitRequestFullscreen;if(!rq){if(force)toast('Plein écran non disponible ici : ajoute le jeu à l’écran d’accueil','bad');return}
 try{const pr=rq.call(d,{navigationUI:'hide'});const ok=()=>{try{screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})}catch(e){}};if(pr&&pr.then)pr.then(ok).catch(()=>{if(force)toast('Le navigateur refuse le plein écran ici','bad')});else ok()}catch(e){}}
const TUTO=[
 ['Déplacer la carte','Glisse un doigt pour te déplacer. Lâche d’un coup sec : la carte continue sur sa lancée.','<path d="M30 60c0-10 6-14 12-14s10 6 10 6V28c0-4 6-4 6 0v20l2-4c2-4 8-2 6 2l-6 16c-2 8-8 12-16 12s-14-6-14-14z" fill="#f7f2e4"/><path d="M14 30h-8m0 0l5-5m-5 5l5 5M86 30h8m0 0l-5-5m5 5l-5 5" stroke="#f0c34a" stroke-width="3" fill="none" stroke-linecap="round"/>'],
 ['Zoomer et pivoter','Écarte ou rapproche deux doigts pour zoomer, fais-les tourner pour pivoter. Double tape pour zoomer sur un endroit, tape à deux doigts pour reculer.','<circle cx="34" cy="46" r="9" fill="#f7f2e4"/><circle cx="66" cy="34" r="9" fill="#f7f2e4"/><path d="M24 56l-8 8m0 0h7m-7 0v-7M76 24l8-8m0 0h-7m7 0v7" stroke="#f0c34a" stroke-width="3" fill="none" stroke-linecap="round"/>'],
 ['Incliner la vue','Glisse deux doigts ensemble vers le haut ou vers le bas pour incliner la caméra. Le bouton montagne passe en vue 3D, de dessus ou rasante.','<circle cx="38" cy="44" r="9" fill="#f7f2e4"/><circle cx="62" cy="44" r="9" fill="#f7f2e4"/><path d="M50 14v14m0-14l-5 5m5-5l5 5M50 74v-14m0 14l-5-5m5 5l5-5" stroke="#f0c34a" stroke-width="3" fill="none" stroke-linecap="round"/>'],
 ['Construire','Ouvre « Construire ». L’outil ⚡ Express fait tout pour toi : touche deux villes, il pose les arrêts ou les gares, trace la route ou la voie, crée la ligne et achète le véhicule. Les autres outils servent à tout construire à la main.','<rect x="16" y="20" width="22" height="50" rx="7" fill="#f7f2e4"/><rect x="20" y="26" width="14" height="10" rx="3" fill="#e0552b"/><path d="M48 58l30-30" stroke="#f0c34a" stroke-width="4" stroke-linecap="round"/><rect x="50" y="62" width="34" height="12" rx="6" fill="#2f8a4a"/>'],
 ['Tout savoir','Touche une ville, une gare, une usine ou un véhicule pour voir ses infos. Un appui long fonctionne même pendant la construction. Missions et compagnie sont en bas.','<circle cx="50" cy="40" r="24" fill="none" stroke="#f7f2e4" stroke-width="4"/><path d="M50 30v2M50 38v14" stroke="#f0c34a" stroke-width="5" stroke-linecap="round"/>']];
function showTuto(i){i=i||0;const t=TUTO[i];const el=$('tuto');el.hidden=false;
 el.innerHTML='<div class="tc"><svg viewBox="0 0 100 86" class="ti">'+t[2]+'</svg><div><small>Prise en main · '+(i+1)+'/'+TUTO.length+'</small><h2>'+t[0]+'</h2><p>'+t[1]+'</p><div class="dots">'+TUTO.map((_,k)=>'<i class="'+(k===i?'on':'')+'"></i>').join('')+'</div>'+
  '<div class="acts"><button class="btn alt" data-t="skip">Passer</button><button class="btn" data-t="'+(i<TUTO.length-1?'n'+(i+1):'end')+'">'+(i<TUTO.length-1?'Suivant':'C’est parti')+'</button></div></div></div>';
 el.onclick=e=>{const b=e.target.closest('button[data-t]');if(!b)return;vib(6);const v=b.dataset.t;if(v[0]==='n')showTuto(+v.slice(1));else{el.hidden=true;SET.tuto=true;saveSet()}}}
function start(){CARTE.oct=null;if(SET.fs)goFull(false);$('title').hidden=true;playing=true;G.started=true;document.body.classList.add('play');applySet();UI.build=false;
 let t=W.towns[0];for(const o of W.towns)if(o.pop>t.pop)t=o;Object.assign(E.cam,{tx:t.x,tz:t.z,ty:W.hAt(t.x,t.z),dist:650,yaw:.5});UI.autoPitch=true;
 lockTools();setTool('explore');dockState();hud();hint();save();if(!SET.tuto)setTimeout(()=>showTuto(0),400);if(G.month===0&&!(G.missions||[]).length){missionsTick();notify('Bienvenue chez '+G.co.name+' ! Commence par poser des arrêts et une ligne d’omnibus.','good')}}
function boot(data){
 if(!E.init(glc)){$('nogl').hidden=false;$('title').hidden=true;return}
 resize();addEventListener('resize',resize);buildModels();if(window.__atelier){$('load').hidden=true;$('bNew').disabled=false;return}
 const saved=(data&&data.save)||loadSave();let used=false;
 if(saved){try{restore(saved);$('bCont').hidden=false}catch(e){console.error(e);newWorld((Math.random()*1e9)|0)}}else{newWorld((Math.random()*1e9)|0);UI.neuve=W.seed}
 {let t=W.towns[0];Object.assign(E.cam,{tx:t.x,tz:t.z,dist:2600,pitch:.62,yaw:.4})}
 $('bCont').onclick=()=>start();
 const cols=['#e0552b','#2f6fb5','#2f8a4a','#c9a227','#7a2a50','#16a2a2','#8a1c2b','#2b2b2b'];let sc=cols[0],sd=1;
 const rs=()=>{$('sCol').innerHTML=cols.map(c=>'<button data-c="'+c+'" class="'+(c===sc?'on':'')+'" style="background:'+c+'" aria-label="Couleur"></button>').join('');$('sDiff').innerHTML=DIFF.map((d,i)=>'<button data-i="'+i+'" class="'+(i===sd?'on':'')+'">'+d.n+'</button>').join('')};rs();
 $('sCol').onclick=e=>{const b=e.target.closest('button');if(b){sc=b.dataset.c;rs()}};$('sDiff').onclick=e=>{const b=e.target.closest('button');if(b){sd=+b.dataset.i;rs()}};
 $('bNew').onclick=()=>{CARTE.charge();$('menu0').hidden=true;$('setup').hidden=false};$('bBack').onclick=()=>{$('menu0').hidden=false;$('setup').hidden=true};
 $('bGo').onclick=()=>{const cfg={name:$('sName').value.trim()||'Compagnie du Grand Départ',color:sc,diff:sd};$('load').hidden=false;$('setup').hidden=true;
  CARTE.charge().then(()=>setTimeout(()=>{/* premier lancement : la carte de l'accueil n'a jamais servi, on la garde au lieu d'en créer une autre */if(UI.neuve!=null&&UI.neuve===W.seed&&!G.started&&W.gv>=7){resetAll(cfg);G.al=(Math.random()*1e9)|0;W.gv=G.gv=7;rebuildTrackMesh();UI.ver++;UI.mm=null}else newWorld((Math.random()*1e9)|0,cfg);UI.neuve=null;$('load').hidden=true;start()},40))};
 $('load').hidden=true;$('bNew').disabled=false;
 window.claude?.hot?.snapshot?.(()=>G.started?{save:ser()}:{});
 addEventListener('visibilitychange',()=>{if(document.hidden)save()});
 requestAnimationFrame(loop)}
window.__ldh={showTuto,zoomAt,camMode,CV,applySet,missionsTick,monthEvents,roadSnap,planRoad,applyRoad,newWorld,W,TK,G,E,UI,RD,planTrack,autoPlan,applyTrack,buildPlan,buildStation,stationCheck,newStation,catchment,stationName,buyTrain,buyBus,placeStop,consInfo,setTool,select,monthTick,start,snapAt,restore,ser,doPlan,cutSeg,setPending,confirmPlan};
const boot2=d=>{const t0=performance.now(),go=()=>{if((window.__threeReady&&CARTE.pret)||performance.now()-t0>9000)boot(d);else setTimeout(go,30)};setTimeout(go,60)};window.claude?.hot?.ready?window.claude.hot.ready(boot2):boot2(window.claude?.hot?.data??{});


document.body.classList.toggle('dessin',(SET.style||'dessin')==='dessin');
