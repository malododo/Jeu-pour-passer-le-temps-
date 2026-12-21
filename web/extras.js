/* Saisons, météo, vieillissement des véhicules, trophées, journal annuel, mode photo */
'use strict';
/* ---------- vieillissement ---------- */
const LIFE={route:15,eau:30,air:20,rail:25,metro:35};
const vehAge=o=>year()-(o.built||year()),vehLife=o=>o.bus?LIFE[vMode(RVEHI[o.v])]:LIFE.rail,worn=o=>vehAge(o)>=vehLife(o);
const ageF=o=>1+Math.max(0,vehAge(o)-vehLife(o))*.07;
function renewModel(o){const v=RVEHI[o.v],vm=vMode(v),c=RVEH.filter(x=>x.y<=year()&&vMode(x)===vm&&!!x.cg===!!v.cg&&/^tram/.test(x.mod)===/^tram/.test(v.mod));return c.length?c[c.length-1].id:o.v}
function renewCost(o){if(o.bus){const nv=RVEHI[renewModel(o)],ov=RVEHI[o.v];return Math.max(Math.round(nv.p*.25/100)*100,Math.round((nv.p-ov.p*Math.max(.15,.5-vehAge(o)*.03))/100)*100)}return Math.round(consInfo(o.cons).price*.55/100)*100}
function renew(o){const c=renewCost(o);if(G.money<c)return'Fonds insuffisants ('+fmt(c)+')';spend(c,'buy');if(o.bus)o.v=renewModel(o);o.built=year();G.stats.renew=(G.stats.renew||0)+1;return true}
const _busDepart=busDepart;
busDepart=function(b){if(worn(b)&&Math.random()<.04+.01*(vehAge(b)-vehLife(b))){b.st='dwell';b.t=22;b.msg='En panne : réparation en cours';G.stats.pannes=(G.stats.pannes||0)+1;return}_busDepart(b)};
function yearlyFleet(){const old=[...G.trains,...G.buses].filter(worn);if(!old.length)return;
 if(G.autoRenew){let n=0,c=0;for(const o of old){const k=renewCost(o);if(G.money>k*3){renew(o);n++;c+=k}}if(n)notify(n+' véhicule'+(n>1?'s':'')+' renouvelé'+(n>1?'s':'')+' automatiquement ('+fmt(c)+')','good')}
 const left=old.filter(worn).length;if(left)notify(left+' véhicule'+(left>1?'s sont usés':' est usé')+' : coûts d’entretien en hausse et pannes. Renouvelle-les depuis leur fiche.','bad')}

/* ---------- saisons et météo ---------- */
const WX={clair:{n:'Beau temps',i:'☀️'},nuages:{n:'Nuageux',i:'⛅'},pluie:{n:'Pluie',i:'🌧️'},orage:{n:'Orage',i:'⛈️'},brouillard:{n:'Brouillard',i:'🌫️'},neige:{n:'Neige',i:'❄️'}};
let wxR=null;
function weatherTick(){if(!wxR)wxR=rng(W.seed*7+G.month);const r=wxR(),mo=G.month%12,winter=mo===11||mo<=1,summer=mo>=5&&mo<=7;
 let t='clair';if(r<.3)t='nuages';else if(r<.48)t=winter&&r<.4?'neige':'pluie';else if(r<.53)t=summer?'orage':'pluie';else if(r<.6&&!summer)t='brouillard';
 if(evActive('hiver').length)t=r<.6?'neige':'nuages';const prev=G.wx;G.wx=t;
 if(prev!==t&&(t==='orage'||t==='brouillard'||t==='neige'))notify({orage:'Orage sur la région : les bateaux restent à quai par prudence, les bus ralentissent.',brouillard:'Brouillard épais : les avions volent plus lentement ce mois-ci.',neige:'Il neige : tous les véhicules ralentissent un peu.'}[t],'event')}
function wxSpeed(b){const t=G.wx;if(!b)return t==='neige'?.88:t==='pluie'||t==='orage'?.94:1;const vm=b.bus?vMode(RVEHI[b.v]):'rail';
 if(vm==='metro')return 1;if(t==='orage'&&vm==='eau')return .35;if(t==='brouillard'&&vm==='air')return .6;if(t==='neige')return .85;if((t==='pluie'||t==='orage')&&vm==='route')return .85;return 1}
function seasonAut(){const mo=G.month%12+G.acc/MONTH;return Math.max(0,1-Math.abs(mo-9.6)/1.8)}
const WXS={dark:0,fog:1,rain:0,flash:0,drops:null};
function applyWeather(dt){const t=playing?G.wx||'clair':'clair',tg={clair:[0,1,0],nuages:[.18,.85,0],pluie:[.38,.6,.55],orage:[.55,.5,1],brouillard:[.25,.22,0],neige:[.3,.6,0]}[t];
 const k=Math.min(1,dt*.6);WXS.dark+=(tg[0]-WXS.dark)*k;WXS.fog+=(tg[1]-WXS.fog)*k;WXS.rain+=(tg[2]-WXS.rain)*k;
 const mo=G.month%12,cold=(mo===0||mo===1||mo===11)&&hh(W.seed+Math.floor(G.month/12))<.5?.3:0;E.snow=Math.max(E.snow,t==='neige'?.75:cold);
 E.aut=playing?seasonAut():0;E.fogK=WXS.fog;const cl={clair:.22,nuages:.62,pluie:.88,orage:.96,brouillard:.55,neige:.82}[t];E.cloud=(E.cloud==null?cl:E.cloud)+(cl-(E.cloud==null?cl:E.cloud))*k;E.wet=(E.wet||0)+(((t==='pluie'||t==='orage')?1:0)-(E.wet||0))*Math.min(1,dt*.15);const d=WXS.dark;
 if(d>.01){for(let i=0;i<3;i++){E.sunC[i]*=1-d*.75;E.ambS[i]=E.ambS[i]*(1-d*.3)+.25*d*.3;E.ambG[i]*=1-d*.2;E.sky[i]=E.sky[i]*(1-d*.6)+.55*d*.6;E.zen[i]=E.zen[i]*(1-d*.6)+.5*d*.6}}
 if(t==='orage'&&Math.random()<dt*.15)WXS.flash=1;if(WXS.flash>0){for(let i=0;i<3;i++){E.ambS[i]+=WXS.flash*.6;E.sky[i]+=WXS.flash*.3}WXS.flash=Math.max(0,WXS.flash-dt*5)}
 drawRain(dt)}
function drawRain(dt){const cv=$('wx');if(!cv)return;const ctx=cv.getContext('2d'),w=innerWidth,h=innerHeight,snow=G.wx==='neige'&&playing,amt=snow?.8:WXS.rain;
 if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}ctx.clearRect(0,0,w,h);if(amt<.02||E.cam.dist>6000)return;
 if(!WXS.drops){WXS.drops=[];for(let i=0;i<260;i++)WXS.drops.push({x:Math.random(),y:Math.random(),s:.6+Math.random()*.8})}
 const n=Math.floor(WXS.drops.length*Math.min(1,amt));ctx.strokeStyle=snow?'rgba(255,255,255,.85)':'rgba(200,215,230,.45)';ctx.fillStyle='rgba(255,255,255,.9)';ctx.lineWidth=1.2;ctx.beginPath();
 for(let i=0;i<n;i++){const p=WXS.drops[i];p.y+=dt*(snow?.12:1.6)*p.s;p.x+=dt*(snow?Math.sin(p.y*9+i)*.02:.12);if(p.y>1){p.y-=1;p.x=Math.random()}if(p.x>1)p.x-=1;const x=p.x*w,y=p.y*h;
  if(snow)ctx.rect(x,y,2*p.s,2*p.s);else{ctx.moveTo(x,y);ctx.lineTo(x-4*p.s,y-16*p.s)}}
 if(snow)ctx.fill();else ctx.stroke()}

/* ---------- trophées ---------- */
const ACH=[
 ['bus1','Premiers pas','Mettre en service un premier bus',()=>G.buses.length>=1],
 ['line5','Réseau naissant','Ouvrir 5 lignes',()=>G.lines.length>=5],
 ['line15','Toile d’araignée','Ouvrir 15 lignes',()=>G.lines.length>=15],
 ['train1','En voiture !','Mettre en service un premier train',()=>G.trains.length>=1],
 ['train10','Dix locomotives','Avoir 10 trains en circulation',()=>G.trains.length>=10],
 ['bus25','Flotte urbaine','Avoir 25 véhicules routiers',()=>G.buses.filter(b=>vMode(RVEHI[b.v])==='route').length>=25],
 ['boat1','Moussaillon','Lancer un premier bateau',()=>G.buses.some(b=>vMode(RVEHI[b.v])==='eau')],
 ['plane1','Pionnier du ciel','Faire voler un premier avion',()=>G.buses.some(b=>vMode(RVEHI[b.v])==='air')],
 ['paris','Monter à Paris','Desservir Paris',()=>[...TK.sts.values(),...RD.stops.values()].some(s=>s.served&&s.towns.includes(0))],
 ['cergy','Paris – Cergy','Relier Paris et Cergy par une même ligne',()=>G.lines.some(l=>{const ts=l.stops.map(id=>anyStop(id)).filter(Boolean);return ts.some(s=>s.towns.includes(0))&&ts.some(s=>s.towns.includes(1))})],
 ['pax10k','Dix mille voyageurs','Transporter 10 000 voyageurs',()=>G.stats.pax>=10000],
 ['pax250k','Marée humaine','Transporter 250 000 voyageurs',()=>G.stats.pax>=250000],
 ['frt5k','Bon pour le fret','Livrer 5 000 unités de marchandises',()=>(G.stats.frt||0)>=5000],
 ['mil','Premier million','Atteindre 1 M€ en caisse',()=>G.money>=1e6],
 ['mil50','Magnat','Atteindre 50 M€ en caisse',()=>G.money>=5e7],
 ['nodebt','Sans dettes','Rembourser entièrement un prêt',()=>G.repaid],
 ['mis3','Homme de parole','Réussir 3 missions',()=>(G.misOk||0)>=3],
 ['towns10','Tour de France','Desservir 10 villes',()=>new Set([...TK.sts.values(),...RD.stops.values()].filter(s=>s.served).flatMap(s=>s.towns)).size>=10],
 ['big','Métropole','Faire grandir une ville au-delà de 30 000 habitants',()=>W.towns.some(t=>t.pop>=30000)],
 ['renew','Flotte entretenue','Renouveler 5 véhicules',()=>(G.stats.renew||0)>=5],
 ['y1950','Un demi-siècle','Faire vivre la compagnie jusqu’en 1950',()=>year()>=1950],
 ['lvl5','Empire du rail','Atteindre le niveau 5',()=>G.lvl>=5],
 ['buyr','Requin de la finance','Racheter une compagnie concurrente',()=>(G.bought||0)>=1],
 ['top1','Numéro un','Devenir la compagnie la plus puissante du pays',()=>RIV.list.length&&G.month>24&&RIV.list.filter(R=>R.alive).every(R=>playerValue()>rivValue(R)*1.5)]];
function achTick(){G.ach=G.ach||{};for(const[id,n,d,f]of ACH){if(G.ach[id])continue;let ok=false;try{ok=f()}catch(e){}if(ok){G.ach[id]=G.month;notify('🏆 Trophée débloqué : '+n+' — '+d,'good');sfx('win');vib(30)}}}
function achHtml(){G.ach=G.ach||{};const n=ACH.filter(a=>G.ach[a[0]]!=null).length;return'<p class="sub">'+n+' trophée'+(n>1?'s':'')+' sur '+ACH.length+'</p><div class="prog" style="margin:6px 0 10px"><span style="width:'+(n/ACH.length*100)+'%;background:#d9a52b"></span></div>'+
 ACH.map(([id,nm,d])=>{const g=G.ach[id]!=null;return'<div class="mis'+(g?'':' dim')+'" style="'+(g?'':'opacity:.55')+'"><b>'+(g?'🏆 ':'🔒 ')+esc(nm)+'</b><small>'+esc(d)+(g?' · '+(YEAR0+Math.floor(G.ach[id]/12)):'')+'</small></div>'}).join('')}

/* ---------- journal annuel ---------- */
function journal(){const y=year(),h=G.hist||[],l=h.slice(-12),inc=l.reduce((a,x)=>a+(x.inc||0),0),pax=l.length?l[l.length-1].pax-(h[h.length-13]?h[h.length-13].pax:0):0;
 const big=W.towns.slice().sort((a,b)=>b.pop-a.pop)[0],news=[];
 const nv=[...VEH.filter(v=>v.y===y).map(v=>v.n),...RVEH.filter(v=>v.y===y).map(v=>v.n)];if(nv.length)news.push(['Nouveauté',nv.join(', ')+(nv.length>1?' font':' fait')+' leur apparition cette année.']);
 if(y===ELEC.y)news.push(['Progrès','Les premières lignes électrifiées sont désormais possibles.']);
 if(y===1929)news.push(['Aviation','Les compagnies peuvent ouvrir leurs premiers aéroports.']);
 for(const e of G.events||[])news.push([EVDEF[e.t].n,EVDEF[e.t].txt(e)]);
 news.push(['Villes',big.name+' compte '+fmtPop(big)+' habitants. '+W.towns.filter(t=>t.pop>2000).length+' villes dépassent 2 000 habitants.']);
 news.push([G.co.name,'Recettes de l’an passé : '+fmt(inc)+'. '+Math.max(0,pax).toLocaleString('fr-FR')+' voyageurs transportés. Flotte : '+G.trains.length+' trains, '+G.buses.length+' autres véhicules.']);
 return'<div class="jr"><div class="jrh"><small>Édition du 1er janvier '+y+'</small><h2>L’Écho des Transports</h2></div>'+news.map(([a,b])=>'<p><b>'+esc(a)+'</b> '+esc(b)+'</p>').join('')+'<div class="acts"><button class="btn" data-a="jclose">Fermer</button></div></div>'}
function showJournal(){const d=$('dlg');d.innerHTML=journal();d.hidden=false;d.onclick=e=>{const b=e.target.closest('[data-a=jclose]');if(b||e.target===d){d.hidden=true}}}

/* ---------- mode photo ---------- */
function photoMode(on){document.body.classList.toggle('photo',on);UI.photo=on;if(on){closePanel();toast('Mode photo : touche le bouton en haut pour sortir')}}

/* ---------- hook mensuel ---------- */
function extrasMonth(){weatherTick();rivalsMonth();if(G.month%12===0){G.lastPaxY=G.stats.pax-(G.paxMark||0);G.paxMark=G.stats.pax}achTick();if(G.month%12===0&&G.month>0){yearlyFleet();notify('L’Écho des Transports '+year()+' est paru.','info',null,'journal')}}
