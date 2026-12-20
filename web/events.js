/* Missions, événements, statistiques, réglages, difficulté, notifications */
'use strict';
const DIFF=[{n:'Facile',money:250000,rev:1.25,run:.8},{n:'Normal',money:120000,rev:1,run:1},{n:'Difficile',money:70000,rev:.85,run:1.2}];
const SET=Object.assign({style:'dessin',quality:'auto',daynight:true,sound:true,labels:true,autosave:true,daylen:4,haptic:true,big:false,fs:true,tuto:false},(()=>{try{return JSON.parse(localStorage.getItem('ldh-set')||'{}')}catch(e){return{}}})());if(SET.qv!==2){SET.quality='auto';SET.qv=2}
function saveSet(){try{localStorage.setItem('ldh-set',JSON.stringify(SET))}catch(e){}}
const QUAL={auto:{dpr:1.5,sh:true,tree:1,bld:1,post:true,msaa:0,bloom:false,auto:true},bas:{dpr:1,sh:false,tree:.55,bld:.6,post:false},moyen:{dpr:1.25,sh:true,tree:.8,bld:.85,post:true,msaa:0,bloom:false},haut:{dpr:1.5,sh:true,tree:1.1,bld:1,post:true,msaa:4,bloom:true},ultra:{dpr:2,sh:true,tree:1.4,bld:1.2,post:true,msaa:4,bloom:true,ssao:true}};

/* ---------- notifications ---------- */
function notify(t,kind,at,act){G.feed=G.feed||[];const n={t,kind:kind||'info',at:at||null,act,date:MOIS[G.month%12]+' '+year(),time:performance.now()};G.feed.unshift(n);if(G.feed.length>60)G.feed.length=60;if(typeof showFeed==='function')showFeed(n)}

/* ---------- effets des événements ---------- */
const evActive=t=>(G.events||[]).filter(e=>e.t===t);
function revMult(st,rail){let m=DIFF[G.diff??1].rev;for(const e of G.events||[]){if(e.t==='crise')m*=.8;if(e.t==='greve'&&rail)m*=.6;if(e.t==='expo'&&st&&st.towns.includes(e.town))m*=1.3;if(e.t==='bain'&&st&&st.towns.some(k=>W.towns[k].coast))m*=1.25;if(e.t==='jo'&&st&&st.towns.includes(0))m*=1.4;if(e.t==='poste'&&st&&st.m==='air')m*=1.3}return m}
function evPax(k){let m=1;for(const e of G.events||[]){if((e.t==='expo'||e.t==='fete')&&e.town===k)m*=e.t==='expo'?2:1.5;if(e.t==='bain'&&W.towns[k].coast)m*=1.6;if(e.t==='jo'&&k===0)m*=2.5;if(e.t==='pelerinage'&&e.town===k)m*=1.8}return m}
function evInd(k){let m=1;for(const e of G.events||[]){if(e.ind!==k)continue;if(e.t==='boom')m*=2;if(e.t==='incendie')m*=0}return m}
function speedMult(){return evActive('hiver').length?.8:1}
const snowLevel=()=>evActive('hiver').length?1:0;

/* ---------- livraisons ---------- */
function delivered(st,c,q,from){
 const acc=st.inds.filter(j=>(INDT[W.inds[j].type].acc||[]).includes(c));for(const j of acc){const d=W.inds[j];d.stock=Math.min(3000,d.stock+q/acc.length);d.got=(d.got||0)+q}
 if(c!=='pax'&&TOWN_ACC.includes(c))for(const k of st.towns)W.towns[k].goods=(W.towns[k].goods||0)+q/st.towns.length;
 const fr=anyStop(from);
 for(const m of G.missions||[]){if(m.st!=='on')continue;
  if(m.type==='livrer'&&m.c===c&&((m.ind!=null&&st.inds.includes(m.ind))||(m.town!=null&&st.towns.includes(m.town))))m.done+=q;
  if(m.type==='voyageurs'&&c==='pax'&&fr&&fr.towns.includes(m.town))m.done+=q}}

/* ---------- missions ---------- */
const nameT=k=>W.towns[k].name,nameI=k=>INDT[W.inds[k].type].n+' '+deN(W.inds[k].near);
function lineCovers(a,b){return G.lines.some(l=>{const st=l.stops.map(anyStop).filter(Boolean);return st.some(s=>s.towns.includes(a))&&st.some(s=>s.towns.includes(b))&&(l.bus?G.buses:G.trains).some(v=>v.line===l.id)})}
function missionText(m){switch(m.type){
 case'relier':return'Relier '+nameT(m.a)+' et '+nameT(m.b)+(m.rail?' par le train':' par une ligne régulière');
 case'livrer':return'Livrer '+m.n+' '+CARGO[m.c].n.toLowerCase()+' à '+(m.ind!=null?nameI(m.ind):nameT(m.town));
 case'voyageurs':return'Transporter '+m.n.toLocaleString('fr-FR')+' voyageurs au départ de '+nameT(m.town);
 case'desservir':return'Desservir '+nameI(m.ind);
 case'gare':return'Construire une gare de 3 voies ou plus à '+nameT(m.town)}}
function missionProg(m){switch(m.type){case'livrer':case'voyageurs':return Math.min(1,m.done/m.n);case'relier':return lineCovers(m.a,m.b)&&(!m.rail||railCovers(m.a,m.b))?1:0;
 case'desservir':return W.inds[m.ind].served?1:0;case'gare':return[...TK.sts.values()].some(s=>s.n>=3&&s.towns.includes(m.town))?1:0}return 0}
function railCovers(a,b){return G.lines.some(l=>!l.bus&&l.stops.some(id=>{const s=TK.sts.get(id);return s&&s.towns.includes(a)})&&l.stops.some(id=>{const s=TK.sts.get(id);return s&&s.towns.includes(b)})&&G.trains.some(v=>v.line===l.id))}
function genMission(r){const T=W.towns,lv=G.lvl,y=year(),pick=a=>a[(r()*a.length)|0];let m=null;
 const near=(t,max)=>T.map((o,k)=>[k,Math.hypot(o.x-t.x,o.z-t.z)]).filter(q=>q[1]>200&&q[1]<max).sort((a,b)=>a[1]-b[1]);
 const typ=pick(lv<2?['relier','voyageurs','livrer','relier']:lv<3?['relier','relier','voyageurs','livrer','desservir']:['relier','livrer','livrer','voyageurs','desservir','gare']);
 if(typ==='relier'){const a=(r()*T.length)|0,cand=near(T[a],lv<2?3200:9000);if(!cand.length)return null;const[b,d]=pick(cand.slice(0,4));const rail=lv>=2&&d>2500;m={type:'relier',a,b,rail,reward:Math.round((rail?60:15)*d/1000)*1000+20000,months:rail?48:30}}
 else if(typ==='voyageurs'){const k=(r()*T.length)|0,n=Math.round(T[k].pop*(lv<2?.25:.6)/50)*50+200;m={type:'voyageurs',town:k,n,done:0,reward:n*(lv<2?18:25),months:36}}
 else if(typ==='livrer'){const prodOK=lv>=3?null:1;const ind=W.inds.map((d,k)=>[d,k]).filter(([d])=>INDT[d.type].acc);if(!ind.length)return null;const[d,k]=pick(ind);const c=pick(INDT[d.type].acc);const n=lv<2?150:lv<3?400:900;
  m={type:'livrer',c,ind:k,n,done:0,reward:n*(lv<2?120:90)+20000,months:lv<2?36:48}}
 else if(typ==='desservir'){const ind=W.inds.map((d,k)=>[d,k]).filter(([d])=>!d.served&&INDT[d.type].prod);if(!ind.length)return null;const[d,k]=pick(ind);m={type:'desservir',ind:k,reward:60000+lv*40000,months:36}}
 else{const k=pick(T.map((t,k)=>[t,k]).filter(([t])=>t.tier<=1))[1];m={type:'gare',town:k,reward:150000,months:36}}
 m.id=G.nid++;m.st='offre';m.reward=Math.round(m.reward/1000)*1000;m.xp=Math.round(m.reward*.5);return m}
let mRng=null;
function missionsTick(){G.missions=G.missions||[];if(!mRng)mRng=rng(W.seed*7+G.month);
 for(const m of G.missions){if(m.st==='on'){if(missionProg(m)>=1){m.st='ok';G.misOk=(G.misOk||0)+1;earn(m.reward,'mis');G.xp+=m.xp;checkLevel();notify('Mission réussie : '+missionText(m)+' · +'+fmtk(m.reward),'mission');sfx('win')}
   else if(G.month>=m.end){m.st='ko';notify('Mission échouée : '+missionText(m),'bad')}}
  if(m.st==='offre'&&G.month>=m.exp)m.st='old'}
 G.missions=G.missions.filter(m=>m.st==='on'||m.st==='offre'||(m.st==='ok'||m.st==='ko')&&G.month-m.end<24);
 const offers=G.missions.filter(m=>m.st==='offre').length;
 if(offers<3&&(G.month%3===0||offers===0)){const m=genMission(mRng);if(m&&!G.missions.some(o=>o.st!=='old'&&missionText(o)===missionText(m))){m.exp=G.month+12;G.missions.push(m);notify('Nouvelle mission proposée : '+missionText(m),'mission')}}}
function acceptMission(m){if(G.missions.filter(x=>x.st==='on').length>=3)return toast('Trois missions en cours au maximum','bad');m.st='on';m.end=G.month+m.months;sfx('click');toast('Mission acceptée','good')}

/* ---------- événements ---------- */
const EVDEF={
 expo:{n:'Exposition universelle',d:12,txt:e=>'Exposition universelle à '+nameT(e.town)+' : voyageurs ×2 et recettes +30 % pendant un an.'},
 boom:{n:'Boom industriel',d:18,txt:e=>'Boom à '+nameI(e.ind)+' : production doublée pendant 18 mois.'},
 greve:{n:'Grève des cheminots',d:3,txt:e=>'Grève des cheminots : recettes ferroviaires −40 % pendant 3 mois.'},
 crise:{n:'Crise économique',d:12,txt:e=>'Crise économique : toutes les recettes −20 % pendant un an.'},
 hiver:{n:'Hiver rigoureux',d:3,txt:e=>'Hiver rigoureux : la neige ralentit tous les véhicules de 20 % pendant 3 mois.'},
 fete:{n:'Grande fête',d:6,txt:e=>'Grande fête à '+nameT(e.town)+' : la ville attire 50 % de voyageurs en plus.'},
 subv:{n:'Subvention de l’État',d:0,txt:e=>'Subvention de l’État pour le développement des transports : +'+fmtk(e.amt)+'.'},
 incendie:{n:'Incendie',d:6,txt:e=>'Incendie à '+nameI(e.ind)+' : production arrêtée pendant 6 mois.'},
 bain:{n:'Mode des bains de mer',d:4,txt:e=>'La mode est aux bains de mer : les villes côtières attirent 60 % de voyageurs en plus cet été.'},
 jo:{n:'Jeux olympiques de Paris',d:3,txt:e=>'Les Jeux olympiques se tiennent à Paris : voyageurs ×2,5 vers la capitale et recettes +40 %.'},
 pelerinage:{n:'Grand pèlerinage',d:2,txt:e=>'Grand pèlerinage vers '+nameT(e.town)+' : la ville attire 80 % de voyageurs en plus.'},
 poste:{n:'Contrat postal',d:12,txt:e=>'L’État confie le courrier aux compagnies aériennes : recettes des aéroports +30 % pendant un an.'},
 record:{n:'Record de vitesse',d:0,txt:e=>'Un de tes trains bat un record de vitesse ! La presse en parle : prime de '+fmtk(e.amt)+'.'}};
let eRng=null;
function monthEvents(){G.events=G.events||[];if(!eRng)eRng=rng(W.seed*13+G.month);const r=eRng;
 for(const e of G.events)if(G.month>=e.end)notify('Fin : '+EVDEF[e.t].n,'info');G.events=G.events.filter(e=>G.month<e.end);
 missionsTick();
 if(G.month<6||G.events.length>=2||r()>.07)return;
 const mo=G.month%12,keys=Object.keys(EVDEF).filter(k=>(k!=='hiver'||mo===11||mo===0)&&(k!=='bain'||mo===5||mo===6)&&(k!=='jo'||(year()===1924||year()===1964&&!G.events.some(x=>x.t==='jo')))&&(k!=='poste'||RD.stops&&[...RD.stops.values()].some(s=>s.m==='air'))&&(k!=='record'||G.trains.length>=3));const t=keys[(r()*keys.length)|0];const e={t,id:G.nid++,end:G.month+EVDEF[t].d};
 if(t==='expo'){const c=W.towns.map((x,k)=>k).filter(k=>W.towns[k].tier<=1);e.town=c[(r()*c.length)|0]}
 if(t==='fete'||t==='pelerinage')e.town=(r()*W.towns.length)|0;
 if(t==='record'){e.amt=Math.round((50000+G.lvl*60000)/1000)*1000;earn(e.amt,'event');G.xp-=e.amt}
 if(t==='boom'||t==='incendie'){const c=W.inds.map((d,k)=>k).filter(k=>INDT[W.inds[k].type].prod&&(t==='incendie'||W.inds[k].served));if(!c.length)return;e.ind=c[(r()*c.length)|0]}
 if(t==='subv'){e.amt=Math.round((30000+G.lvl*G.lvl*40000)/1000)*1000;earn(e.amt,'event');G.xp-=e.amt;G.yr.inc-=0}
 if(t==='greve'&&!G.trains.length)return;
 G.events.push(e);const at=e.town!=null?W.towns[e.town]:e.ind!=null?W.inds[e.ind]:null;if(t==='record')e.end=G.month;notify(EVDEF[t].txt(e),t==='crise'||t==='greve'||t==='incendie'||t==='hiver'?'bad':'event',at?{x:at.x,z:at.z}:null);sfx(t==='subv'?'win':'event')}

/* ---------- statistiques ---------- */
function recordStats(){G.hist=G.hist||[];const l=G.hist[G.hist.length-1]||{pax:0,frt:0};G.hist.push({m:G.month,money:Math.round(G.money),inc:Math.round(G.yr.inc),cost:Math.round(G.yr.cost),pax:G.stats.pax,frt:G.stats.frt||0,veh:G.trains.length+G.buses.length});if(G.hist.length>720)G.hist.shift()}

/* ---------- sons (synthèse WebAudio) ---------- */
let AC=null;
function sfx(k){if(!SET.sound)return;try{if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();const t=AC.currentTime;
 const tone=(f,d,type,vol,at,f2)=>{const o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t+at);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+at+d);g.gain.setValueAtTime(0,t+at);g.gain.linearRampToValueAtTime(vol,t+at+.015);g.gain.exponentialRampToValueAtTime(.0001,t+at+d);o.connect(g);g.connect(AC.destination);o.start(t+at);o.stop(t+at+d+.05)};
 if(k==='click')tone(880,.06,'triangle',.05,0);
 else if(k==='build'){tone(180,.12,'square',.05,0,90);tone(120,.15,'square',.04,.08,70)}
 else if(k==='cash'){tone(1320,.08,'triangle',.04,0);tone(1760,.12,'triangle',.04,.06)}
 else if(k==='win'){[523,659,784,1046].forEach((f,i)=>tone(f,.22,'triangle',.06,i*.1))}
 else if(k==='event'){tone(440,.2,'sine',.06,0);tone(554,.3,'sine',.05,.15)}
 else if(k==='whistle'){tone(740,.5,'sawtooth',.025,0,720);tone(932,.5,'sawtooth',.02,0,900)}
 else if(k==='level'){[392,523,659,784,1046,1318].forEach((f,i)=>tone(f,.28,'triangle',.07,i*.09))}}catch(e){}}
