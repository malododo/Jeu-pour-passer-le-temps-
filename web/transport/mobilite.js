/* Mobilité (nouvelles parties) : la demande vient des habitants, bâtiment par bâtiment.
   - Un arrêt ne dessert que les habitants à quelques minutes à pied (bus : ~3 min plein, 7 min au plus ;
     gare : ~6 min plein, 13 min au plus). Une grande ville a besoin de nombreux arrêts.
   - Chaque arrêt attire des voyageurs selon : les habitants desservis, les destinations réellement
     accessibles par le réseau (directement ou avec une correspondance), la fréquence des lignes.
   - Les villes grandissent selon la part de leurs habitants vraiment desservis. */
'use strict';
const MOB={ver:-1,slot:null,stops:new Map(),stamp:''};
const MOB_R={bus:[55,110],rail:[300,700]};/* arrêt de bus : environ 100 m à pied en ville ; gare : quelques minutes */
function walkF(d,r){return d<=r[0]?1:d>=r[1]?0:1-(d-r[0])/(r[1]-r[0])}
function mobOn(){return(G.gv|0)>=6}
function mobStops(){return[...TK.sts.values(),...RD.stops.values()].filter(s=>!s.own&&!(s.m&&s.bus===undefined))}
/* temps de parcours et fréquence d'une ligne */
function lineTiming(l){const S=l.stops.map(anyStop).filter(Boolean);if(S.length<2)return{len:0,cyc:0,head:999,n:0};let len=0;for(let i=1;i<S.length;i++)len+=Math.hypot(S[i].x-S[i-1].x,S[i].z-S[i-1].z)*1.25;
 if(l.loop)len+=Math.hypot(S[0].x-S[S.length-1].x,S[0].z-S[S.length-1].z)*1.25;else len*=2;
 const vs=(l.bus?G.buses:G.trains).filter(v=>v.line===l.id);let sp=l.bus?6:20;/* m/s utiles, arrêts compris */
 if(vs.length){if(l.bus){const v=RVEHI[vs[0].v];if(v)sp=Math.max(3,v.vmax/3.6*.6)}else{const ci=vs[0].ci||consInfo(vs[0].cons);sp=Math.max(9,Math.min(45,ci.vmax/3.6*.6))}}
 const cyc=len/sp/60+S.length*(l.bus?.6:1.5)*(l.loop?1:2);/* minutes */return{len,cyc,head:vs.length?cyc/vs.length:999,n:vs.length,oneWay:len/(l.loop?1:2)/sp/60}}
function headQ(h){return Math.max(.15,Math.min(1,1.3-h/40))}
/* couverture bâtiment par bâtiment */
function mobCompute(){const stops=mobStops(),key=stops.map(s=>s.id+':'+(s.served?1:0)+':'+(s.lvl||0)).join(',')+'|'+W.towns.map(t=>townCount(t)>>3).join('.')+'|'+G.lines.map(l=>l.id+':'+l.stops.join('-')+':'+(l.bus?G.buses:G.trains).filter(v=>v.line===l.id).length).join(',');
 if(key===MOB.stamp)return;MOB.stamp=key;MOB.stops=new Map();for(const s of stops)MOB.stops.set(s.id,{pop:0,cen:0,tou:0,byTown:new Map(),q:0,A:0});
 const GS=200,grid=new Map();for(const s of stops){if(!s.served)continue;const k=Math.floor(s.x/GS)*4096+Math.floor(s.z/GS);(grid.get(k)||grid.set(k,[]).get(k)).push(s)}
 W.towns.forEach((t,ti)=>{const n=townCount(t),c=t.cum;let covPop=0,tot=0;const R=4;if(t._rmS!==t.slots){t._rmS=t.slots;let m=0;for(const S of t.slots)m=Math.max(m,Math.hypot(S.x-t.x,S.z-t.z));t._rm=m}let pres=false;for(const L of grid.values()){if(pres)break;for(const s of L)if(Math.hypot(s.x-t.x,s.z-t.z)<t._rm+1150){pres=true;break}}if(!pres){t.cov=0;return}
  for(let k=0;k<n;k++){if(t.blocked.has(k))continue;const S=t.slots[k],cap=(c[k]-(k?c[k-1]:0))*t.pop/Math.max(1,c[n-1]);tot+=cap;const gi=Math.floor(S.x/GS),gj=Math.floor(S.z/GS);let fs=[],sum=0;
   for(let a=gi-R;a<=gi+R;a++)for(let b=gj-R;b<=gj+R;b++){const L=grid.get(a*4096+b);if(!L)continue;for(const s of L){const r=s.m==='metro'?MOB_R.metro:s.bus?MOB_R.bus:MOB_R.rail,Lv=1+.25*(s.lvl||0),f=walkF(Math.hypot(s.x-S.x,s.z-S.z),[r[0]*Lv,r[1]*Lv]);if(f>0){fs.push([s,f]);sum+=f}}}
   if(!sum)continue;const F=Math.min(1,sum);covPop+=cap*F;const cen=S.zone==='core'?1:S.zone==='inner'?.5:0;
   for(const[s,f]of fs){const m=MOB.stops.get(s.id),p=cap*F*f/sum;m.pop+=p;m.cen+=p*cen;m.byTown.set(ti,(m.byTown.get(ti)||0)+p)}}
  t.cov=tot?covPop/tot:0});
 // attraits touristiques : monuments et plages à moins de 600 m d'un arrêt
 for(const mk of W.marks){if(mk.aero){/* un aéroport ouvert remplit les arrêts tout proches, comme une petite ville */const y=year();if(y<mk.y0||mk.y1&&y>=mk.y1||mk.fer&&y>=1975||/musee/.test(mk.type))continue;const F=[mk.x+Math.sin(mk.ry)*96+Math.cos(mk.ry)*20,mk.z+Math.cos(mk.ry)*96-Math.sin(mk.ry)*20],p=mk.type==='aero_pre'?250:y<1960?1400:4200,ti=W.towns.findIndex(t=>t.name===mk.town);for(const s of stops)if(Math.hypot(s.x-F[0],s.z-F[1])<420){const m=MOB.stops.get(s.id);if(m){m.pop+=p;m.cen+=p*.5;m.tou+=p*.6;if(ti>=0)m.byTown.set(ti,(m.byTown.get(ti)||0)+p)}}continue}for(const s of stops){if(Math.hypot(s.x-mk.x,s.z-mk.z)<600){const m=MOB.stops.get(s.id);if(m)m.tou+=['plage','port','cathedrale','notredame','tour_fer','basilique','chateau','arenes','opera','abbaye'].includes(mk.type)?400:120}}}
 // qualité (fréquence) et destinations accessibles
 const lineOf=new Map();for(const l of G.lines){const T=lineTiming(l);l.tm=T;for(const id of l.stops){(lineOf.get(id)||lineOf.set(id,[]).get(id)).push(l)}}
 const attr=id=>{const m=MOB.stops.get(id);if(!m)return 0;return m.pop*(1+1.2*(m.pop?m.cen/m.pop:0))+m.tou};
 for(const s of stops){const m=MOB.stops.get(s.id),L=lineOf.get(s.id)||[];let miss=1;for(const l of L)miss*=1-headQ(l.tm.head);m.q=L.length?1-miss:0;
  const seen=new Map(),add=(id,w)=>{if(id===s.id)return;seen.set(id,Math.max(seen.get(id)||0,w))};
  for(const l of L){for(const id of l.stops)add(id,1);
   // correspondances : lignes qui passent à moins de 250 m d'un arrêt de cette ligne
   for(const id of l.stops){const a=anyStop(id);if(!a)continue;for(const l2 of G.lines){if(l2===l)continue;if(l2.stops.some(j=>{const b=anyStop(j);return b&&Math.hypot(a.x-b.x,a.z-b.z)<250})){for(const j of l2.stops)add(j,.6)}}}}
  let sum=0;const myTown=[...m.byTown.keys()];for(const[id,w]of seen){const d=MOB.stops.get(id);if(!d)continue;const other=[...d.byTown.keys()].some(k=>!myTown.includes(k));sum+=attr(id)*w*(other?1.35:1)}
  m.A=1-Math.exp(-sum/1800);m.dest=seen.size}}
/* demande mensuelle */
function mobTowns(allSt){mobCompute();const em=k=>typeof evPax==='function'?evPax(k):1;
 W.towns.forEach((t,k)=>{const cov=t.cov||0;
  // croissance : seulement si les habitants sont vraiment desservis
  t.pop=cov>.02?Math.min((t.cum&&t.cum.length?t.cum[t.cum.length-1]:16000)*.98,t.pop*(1.0015+.0065*cov+(t.goods>0?.004:0))+2):t.pop*1.001;t.goods=Math.max(0,(t.goods||0)*.85)});
 for(const s of allSt){if(!s.served)continue;const m=MOB.stops.get(s.id);if(!m||!m.pop)continue;let q=0,tq=0,wq=0;
  for(const[ti,p]of m.byTown){const t=W.towns[ti],D=typeof paxDemand==='function'?paxDemand(t,ti):{w:t.pop/12,tou:0},sh=p/Math.max(1,t.pop);wq+=D.w*sh;tq+=D.tou*sh;q+=(D.w+D.tou)*sh*em(ti)}
  q+=m.tou*.012;{const Ls=G.lines.filter(l=>l.stops.includes(s.id)).map(lineType),mo=G.month%12;if(Ls.includes('tou'))q+=tq*(mo>=5&&mo<=7?1.2:.5);if(Ls.includes('gl'))q*=1.25}const k=m.A*(.3+.7*m.q)*1.45;addCargo(s,'pax',q*k);s.wq=(s.wq||0)*.7+wq*k*.3;s.tq=(s.tq||0)*.7+tq*k*.3;s.mob={pop:Math.round(m.pop),A:m.A,q:m.q,dest:m.dest||0}}}
/* informations pour les panneaux */
/* habitants à pied des arrêts d'une ligne (sans partage avec les autres lignes) */
function lineReach(l){const S=l.stops.map(anyStop).filter(Boolean);let pop=0,tp=0;
 W.towns.forEach(t=>{if(!S.some(s=>Math.hypot(s.x-t.x,s.z-t.z)<t.Rs+900))return;const K=realPop(t)/Math.max(1,t.pop);tp+=t.pop*K;const n=townCount(t),c=t.cum;
  for(let k=0;k<n;k++){if(t.blocked.has(k))continue;const P=t.slots[k];let F=0;for(const s of S){const r=s.m==='metro'?MOB_R.metro:s.bus?MOB_R.bus:MOB_R.rail,Lv=1+.25*(s.lvl||0);F+=walkF(Math.hypot(s.x-P.x,s.z-P.z),[r[0]*Lv,r[1]*Lv])}
   if(F>0)pop+=K*Math.min(1,F)*(c[k]-(k?c[k-1]:0))*t.pop/Math.max(1,c[n-1])}});return{pop,tp}}
function lineWhy(l){mobCompute();const T=l.tm||lineTiming(l);let A=0,n=0;for(const id of l.stops){const m=MOB.stops.get(id);if(!m)continue;A+=m.A;n++}A=n?A/n:0;
 const R=lineReach(l),pop=R.pop,tp=R.tp,sh=tp?pop/tp:0;
 const r=[];r.push(['👥 Habitants à quelques minutes à pied',Math.round(pop).toLocaleString('fr-FR')+(tp?' ('+Math.round(sh*100)+' % des villes desservies)':''),sh>.5?'good':sh>.2?'warn':'bad']);
 r.push(['🎯 Destinations utiles',Math.round(A*100)+' %',A>.6?'good':A>.3?'warn':'bad']);
 r.push(['⏱ Un passage toutes les',T.n?(T.head<1?'<1':Math.round(T.head))+' min':'—',T.head<20?'good':T.head<45?'warn':'bad']);
 r.push(['🕒 Trajet d’un bout à l’autre',T.n?Math.round(T.oneWay)+' min':'—','info']);
 const tips=[];if(sh<.2)tips.push('Rapproche les arrêts des quartiers habités : chacun ne dessert qu’environ 100 m autour de lui : en ville dense, il faut beaucoup d’arrêts.');if(A<.3)tips.push('La ligne ne mène nulle part d’intéressant : relie un centre-ville, une gare ou une autre ville.');if(T.head>45)tips.push('Trop peu de passages : ajoute des véhicules pour attirer plus de monde.');
 return{rows:r,tips}}
{const _mt=monthTick;monthTick=function(){if(mobOn())MOB.active=true;_mt()}}
/* ---------- demandes des habitants (liées à la simulation) ---------- */
{const _mt=missionText,_mp=missionProg,_gm=genMission;
 missionText=function(m){const T=W.towns;switch(m.type){
  case'couvrir':return'Les habitants '+deN(T[m.town].name)+' veulent un arrêt près de chez eux : desservir '+Math.round(m.goal*100)+' % de la ville à pied';
  case'frequence':{const l=G.lines.find(x=>x.id===m.line);return'Les usagers de '+(l?l.name:'la ligne')+' réclament un passage toutes les '+m.goal+' min au plus'}
  case'tourisme':return'L’office du tourisme '+deN(T[m.b].name)+' veut un train direct depuis '+T[m.a].name}return _mt(m)};
 missionProg=function(m){switch(m.type){case'couvrir':{mobCompute();return Math.min(1,(W.towns[m.town].cov||0)/m.goal)}
  case'frequence':{const l=G.lines.find(x=>x.id===m.line);if(!l)return 0;const T=lineTiming(l);return T.n?Math.min(1,m.goal/T.head):0}
  case'tourisme':return railCovers(m.a,m.b)?1:0}return _mp(m)};
 genMission=function(r){if(!mobOn()||r()<.45)return _gm(r);mobCompute();const T=W.towns,pick=a=>a[(r()*a.length)|0],k=r();let m=null;
  if(k<.45){/* villes déjà touchées mais mal desservies, ou grandes villes oubliées */const c=T.map((t,i)=>[t,i]).filter(([t])=>t.pop>800&&(t.cov||0)<.45);if(!c.length)return _gm(r);const[t,i]=pick(c.sort((a,b)=>b[0].pop-a[0].pop).slice(0,6));const goal=Math.min(.8,Math.max(.3,Math.round(((t.cov||0)+.25)*20)/20));m={type:'couvrir',town:i,goal,reward:25000+Math.round(t.pop*goal*12),months:30}}
  else if(k<.75){const c=G.lines.filter(l=>{const t=lineTiming(l);return t.n&&t.head>18});if(!c.length)return _gm(r);const l=pick(c),h=lineTiming(l).head,goal=Math.max(6,Math.round(h*.55/5)*5);m={type:'frequence',line:l.id,goal,reward:25000+Math.round(h*900),months:24}}
  else{/* tourisme : relier une grande ville à une ville touristique d'une autre région */const tou=T.map((t,i)=>[t,i]).filter(([t])=>t.reg||t.tou),big=T.map((t,i)=>[t,i]).filter(([t])=>t.tier<=1);if(!tou.length||!big.length||G.lvl<2)return _gm(r);const[b,bi]=pick(tou),cand=big.filter(([t])=>t!==b&&Math.hypot(t.x-b.x,t.z-b.z)>3000).sort((x,y)=>Math.hypot(x[0].x-b.x,x[0].z-b.z)-Math.hypot(y[0].x-b.x,y[0].z-b.z));if(!cand.length)return _gm(r);const[a,ai]=cand[0],d=Math.hypot(a.x-b.x,a.z-b.z);m={type:'tourisme',a:ai,b:bi,reward:Math.round(d/1000*55)*1000+60000,months:60}}
  m.id=G.nid++;m.st='offre';m.reward=Math.round(m.reward/1000)*1000;m.xp=Math.round(m.reward*.5);return m}}
/* ---------- types de lignes ---------- */
const LTYPES={
 urb:{n:'Ligne urbaine',i:'🏙',f:1,d:'Trajets courts dans une ville : la fréquence compte plus que la vitesse.'},
 peri:{n:'Ligne périurbaine',i:'🏘',f:1.1,d:'Relie une ville à ses voisines proches : trajets domicile-travail.'},
 car:{n:'Car interurbain',i:'🚌',f:1.15,d:'Relie des villes éloignées par la route : moins cher qu’un train à construire, plus lent.'},
 ter:{n:'TER régional',i:'🚆',f:1,d:'Dessert les villes d’une région, avec de nombreux arrêts.'},
 gl:{n:'Grandes lignes',i:'🚄',f:1.35,d:'Relie les grandes villes, vite et loin : billets plus chers.'},
 tou:{n:'Ligne touristique',i:'🏖',f:1.25,d:'Mène vers la mer, la montagne ou des monuments : beaucoup de touristes, surtout l’été.'},
 eau:{n:'Navette maritime',i:'⛴',f:1,d:'Relie les ports.'}};
function lineType(l){if(l.m==='eau')return l.m;if(l.m==='metro')return'met';const S=l.stops.map(anyStop).filter(Boolean);if(!S.length)return l.bus?'urb':'ter';
 const tw=new Set();for(const s of S){let b=null,bd=1e9;W.towns.forEach((t,k)=>{const d=Math.hypot(t.x-s.x,t.z-s.z)-t.Rs;if(d<bd){bd=d;b=k}});if(b!=null&&bd<900)tw.add(b)}
 let span=0;for(const a of S)for(const b of S)span=Math.max(span,Math.hypot(a.x-b.x,a.z-b.z));
 const T=[...tw].map(k=>W.towns[k]),tour=T.some(t=>t.tou||t.reg===2);
 if(l.bus){if(tw.size<=1)return'urb';return span<6000?'peri':'car'}
 if(tour&&T.some(t=>!t.tou&&!t.reg))return'tou';
 const big=T.filter(t=>t.tier<=1).length;if(span>9000&&big>=2&&S.length<=4)return'gl';return'ter'}
function lineFare(l){if(!l||!mobOn())return 1;const k=lineType(l),f=LTYPES[k]?LTYPES[k].f:1,m=G.month%12;return k==='tou'&&m>=5&&m<=7?f*1.2:f}
function lineXfers(l){const out=new Set();for(const id of l.stops){const a=anyStop(id);if(!a)continue;for(const o of G.lines){if(o===l||out.has(o.name))continue;if(o.stops.some(j=>{const b=anyStop(j);return b&&Math.hypot(a.x-b.x,a.z-b.z)<250}))out.add(o.name)}}return[...out]}
{const _lw=lineWhy;lineWhy=function(l){const Y=_lw(l),k=lineType(l),T=LTYPES[k],X=lineXfers(l);
 Y.rows.unshift(['🔀 Correspondances',X.length?X.slice(0,4).join(', ')+(X.length>4?'…':''):'aucune',X.length?'good':'warn']);
 Y.rows.unshift([T.i+' '+T.n,(T.f!==1?'billets ×'+T.f.toFixed(2).replace('.',','):'tarif normal'),'info']);Y.type=T;
 if(!X.length&&G.lines.length>1)Y.tips.push('Aucune correspondance : fais passer la ligne à moins de 250 m d’un arrêt d’une autre ligne pour que les voyageurs changent de ligne.');
 if(k==='ter'&&!l.bus&&lineTiming(l).head>60)Y.tips.push('Un TER passe en général au moins toutes les heures : ajoute un train.');
 return Y}}
/* ---------- noms d'arrêts réalistes (nouvelles parties) ---------- */
const STOP_REAL={
 'Paris':{c:['Châtelet','Hôtel de Ville','Louvre-Rivoli','Saint-Michel','Cité','Palais-Royal','Les Halles','Pont-Neuf'],
  s:[['Bastille','Nation','Gare de Lyon','Ledru-Rollin','Faidherbe','Charonne'],['Place d’Italie','Gobelins','Bercy','Tolbiac','Corvisart'],['Montparnasse','Denfert-Rochereau','Alésia','Raspail','Port-Royal'],['Convention','Vaugirard','Javel','Pasteur','Volontaires'],['Trocadéro','Passy','Étoile','Iéna','Alma','Victor-Hugo'],['Saint-Lazare','Batignolles','Clichy','Villiers','Europe'],['Gare du Nord','Barbès','Montmartre','Pigalle','Anvers','Gare de l’Est'],['République','Belleville','Buttes-Chaumont','Oberkampf','Parmentier']]},
 'Nice':{c:['Masséna','Garibaldi','Vieux-Nice','Opéra','Cathédrale'],s:[['Port','Riquier'],['Promenade des Anglais','Rue de France'],['Magnan','Fabron'],['Gare Thiers','Musiciens'],['Cimiez','Libération','Pasteur'],['Saint-Roch','Pasteur'],['Libération','Borriglione'],['Riquier','Mont-Boron']]},
 'Grenoble':{c:['Victor-Hugo','Grenette','Notre-Dame','Sainte-Claire'],s:[['Île Verte'],['Chavant'],['Alsace-Lorraine'],['Gares'],['Saint-Bruno'],['Berriat'],['Bastille'],['Mutualité']]},
 'Rouen':{c:['Gros-Horloge','Cathédrale','Vieux-Marché','Hôtel de Ville'],s:[['Saint-Maclou'],['Saint-Sever'],['Gare'],['Jeanne-d’Arc'],['Beauvoisine'],['Martainville'],['Mont-Riboudet'],['Boulingrin']]},
 'Le Havre':{c:['Hôtel de Ville','Saint-Joseph','Place de l’Hôtel de Ville'],s:[['Bassin du Commerce'],['Plage'],['Saint-François'],['Gare'],['Sanvic'],['Graville'],['Rond-Point'],['Les Docks']]},
 'Reims':{c:['Cathédrale','Place Drouet-d’Erlon','Hôtel de Ville','Opéra'],s:[['Saint-Remi'],['Jean-Jaurès'],['Gare'],['Erlon'],['Courlancy'],['Clairmarais'],['Cernay'],['Saint-Thomas']]},
 'Avignon':{c:['Palais des Papes','Place de l’Horloge','Rocher des Doms'],s:[['Pont Saint-Bénezet'],['Saint-Ruf'],['Gare Centre'],['Remparts'],['Saint-Lazare'],['Carnot'],['Champfleury'],['Monclar']]},
 'Cannes':{c:['Croisette','Palais des Festivals','Mairie'],s:[['Le Suquet'],['Gare'],['Californie'],['Carnot'],['La Bocca'],['Croix-des-Gardes'],['Forville'],['Port Canto']]}};
const STREETS=[['Victor-Hugo',1885],['Jean-Jaurès',1914],['Gambetta',1882],['Pasteur',1895],['de la République',1875],['Carnot',1894],['Foch',1919],['Clemenceau',1929],['Jules-Ferry',1893],['de la Gare',1850],['Voltaire',1800],['Émile-Zola',1902],['Thiers',1877],['Saint-Martin',1500],['des Écoles',1882],['de Verdun',1916],['Nationale',1800],['de la Liberté',1800],['Diderot',1800],['Lamartine',1869],['Molière',1800],['Racine',1800],['du Château',1500],['de l’Église',1500],['des Tilleuls',1500],['du Moulin',1500],['de la Paix',1919],['Aristide-Briand',1932],['Jean-Moulin',1945],['du Général-Leclerc',1947],['Charles-de-Gaulle',1970],['Pierre-Mendès-France',1982],['François-Mitterrand',1996],['des Lilas',1500],['Pierre-Curie',1906],['Anatole-France',1924],['Louis-Blériot',1936],['des Écoles',1882],['Paul-Bert',1886],['Danton',1880]];
const ENS_NAMES=['Cité des Tilleuls','Les Peupliers','Cité Jean-Jaurès','Les Hauts-de-Ville','Résidence du Parc','La Pépinière','Les Érables','Cité des Fleurs'];
function streetName(e,t){if(!e)return null;if(e.sname)return e.sname;const y=year(),av=e.av||e.main,h=((e.id*2654435761)>>>0)%9973;
 const ok=STREETS.filter(s=>s[1]<=y),nm=ok[h%ok.length][0];e.sname=(av?(h%3?'Avenue ':'Boulevard '):'Rue ')+nm;return e.sname}
{const _sn=stopName;stopName=function(x,z){if(!(W.gv>=6))return _sn(x,z);let t=W.towns[0],bd=1e9;for(const o of W.towns){const d=Math.hypot(o.x-x,o.z-z)-o.Rs;if(d<bd){bd=d;t=o}}
 const used=new Set([...RD.stops.values()].map(s=>s.name)),pre=t.name+' · ',free=n=>!used.has(pre+n),th=Math.atan2(z-t.z,x-t.x),f=Math.hypot(x-t.x,z-t.z)/t.Rs;
 const cands=[];const R=STOP_REAL[t.name];
 // gare proche
 for(const s of TK.sts.values())if(Math.hypot(s.x-x,s.z-z)<140)cands.push(s.name&&s.name.startsWith(t.name)&&s.name!==t.name?'Gare '+s.name.slice(t.name.length).trim():'Gare');
 const m=W.marks.filter(m=>Math.hypot(m.x-x,m.z-z)<110).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0];
 if(m){const SAINTS=['Saint-Pierre','Saint-Martin','Notre-Dame','Saint-Jacques','Saint-Étienne','Saint-Jean','Sainte-Marie','Saint-Nicolas'],sa=SAINTS[(m.x*7+m.z*3|0)%SAINTS.length];
  const mm={notredame:'Notre-Dame',cathedrale:'Cathédrale',eglise:'Église '+sa,chapelle:'Chapelle '+sa,mairie:'Hôtel de Ville',beffroi:'Beffroi',halle:'Les Halles',chateau:'Château',phare:'Phare',tour_fer:'Tour Eiffel',arc:'Charles-de-Gaulle-Étoile',kiosque:'Jardin public',fontaine:'Place de la Fontaine',theatre:'Théâtre',marche:'Place du Marché',arenes:'Arènes',abbaye:'Abbaye',ecole:'Groupe scolaire Jules-Ferry',poste:'La Poste',cinema:'Cinéma',jardin:'Jardin public',jardin2:'Square',basilique:'Sacré-Cœur',opera:'Opéra',station:null,stade:'Stade municipal',cimetiere:'Cimetière',hopital:'Hôpital',lycee:'Lycée',college:'Collège',piscine:'Piscine',centre_co:'Centre commercial',port:'Port',plage:'Plage',gare:'Gare'}[m.type]||(/^cath_/.test(m.type)?'Cathédrale':/^(eglise|chapelle)_/.test(m.type)?(m.type[0]==='e'?'Église ':'Chapelle ')+sa:['palais_papes','gros_horloge','negresco','carlton','bastille_gre','palais_isle','st_joseph','versailles','chateau_royal','citadelle','rotonde','basil_menton','chateau_fort','fort_vauban','eglise_bois','giverny','fontaine_elephants','marina'].includes(m.type)?m.name.replace(/ d[e’'].*$/,''):null);
  if(mm)cands.push(mm)}
 if(R){if(f<.3)cands.push(...R.c);const sec=Math.floor(((th+Math.PI*2+Math.PI/8)%(Math.PI*2))/(Math.PI/4))%8;cands.push(...R.s[sec]);if(f<.5)cands.push(...R.c)}
 const sn=RD.snap(x,z,25),e=sn&&sn.e;
 if(e&&e.dist==='zi')cands.push('Zone d’activités','ZA '+t.name.split(/[ -]/)[0]);if(e&&e.dist==='ens'){const h=(t.seed>>>3)%ENS_NAMES.length;cands.push(ENS_NAMES[h],ENS_NAMES[(h+1)%ENS_NAMES.length])}
 if(f<.25)cands.push('Centre-ville','Place de la République','Place du Marché');
 const st=streetName(e,t);if(st)cands.push(st);
 {const y=year(),ok=STREETS.filter(q=>q[1]<=y);for(let k=0;k<8;k++)cands.push('Rue '+ok[(Math.abs((x*13+z*7)|0)+k*17)%ok.length][0])}
 for(const c of cands)if(free(c))return pre+c;let k=2;while(!free(cands[0]+' '+k))k++;return pre+cands[0]+' '+k}}
/* ---------- interface : pastille du réseau et panneau de ville enrichi ---------- */
function netStats(){if(netStats.c&&netStats.m===G.month)return netStats.c;mobCompute();let tot=0,cov=0;for(const t of W.towns){const K=realPop(t);tot+=K;cov+=K*(t.cov||0)}
 const lp=G.hist&&G.hist.length>1?G.hist[G.hist.length-1].pax-G.hist[G.hist.length-2].pax:0;netStats.m=G.month;return netStats.c={share:tot?cov/tot:0,pax:Math.max(0,lp)}}
{const _h=hud;hud=function(){_h.apply(this,arguments);if(!(W.gv>=6))return;let c=document.getElementById('netC');const L=document.getElementById('chipL');if(!L)return;
 if(!c){c=document.createElement('span');c.id='netC';c.className='netc';c.title='Voyageurs du dernier mois · part des habitants desservis à pied';const s=document.createElement('span');s.className='tsep';L.append(s,c)}
 if(hud._t&&performance.now()-hud._t<1500)return;hud._t=performance.now();const S=netStats(),t='👥 '+(S.pax>=1000?(S.pax/1000).toFixed(S.pax>=1e4?0:1).replace('.',',')+' k':S.pax)+' · '+Math.round(S.share*100)+' %';}}
{const st=document.createElement('style');st.textContent='.netc{font:600 12px Barlow,sans-serif;white-space:nowrap;opacity:.92}.covbar{height:8px;border-radius:5px;background:#e6dccb;overflow:hidden;margin:4px 0 8px}.covbar i{display:block;height:100%;background:linear-gradient(90deg,#d9412b,#e0a020 45%,#3a9a4a 75%)}.tips p{margin:4px 0}';document.head.appendChild(st)}
function townAdvice(t){mobCompute();const n=townCount(t),c=t.cum,K=realPop(t)/Math.max(1,t.pop),sec=new Map(),NAMES=['Est','Sud-Est','Sud','Sud-Ouest','Ouest','Nord-Ouest','Nord','Nord-Est'],stops=mobStops().filter(s=>s.served||s.bus);
 for(let k=0;k<n;k++){if(t.blocked.has(k))continue;const S=t.slots[k],cap=(c[k]-(k?c[k-1]:0))*t.pop/Math.max(1,c[n-1])*K;let F=0;for(const s of stops){if(Math.abs(s.x-S.x)>800||Math.abs(s.z-S.z)>800)continue;const r=s.m==='metro'?MOB_R.metro:s.bus?MOB_R.bus:MOB_R.rail,Lv=1+.25*(s.lvl||0);F+=walkF(Math.hypot(s.x-S.x,s.z-S.z),[r[0]*Lv,r[1]*Lv])}
  const name=S.f<.3?'Centre':S.zone==='zi'?'Zone d’activités':S.zone==='ens'?'Cité':'Quartier '+NAMES[Math.round(((Math.atan2(S.z-t.z,S.x-t.x)+6.2832)%6.2832)/(Math.PI/4))%8];const q=sec.get(name)||{n,tot:0,cov:0};q.tot+=cap;q.cov+=cap*Math.min(1,F);sec.set(name,q)}
 return[...sec.entries()].map(([k,q])=>({k,tot:q.tot,miss:q.tot-q.cov,sh:q.tot?q.cov/q.tot:0})).sort((a,b)=>b.miss-a.miss)}
{const _tp=townPanel;townPanel=function(){if(!(W.gv>=6))return _tp();const o=UI.sel.o,mk=W.marks.filter(m=>m.town===o.name&&(!m.y0||year()>=m.y0)),cov=o.cov||0,A=townAdvice(o),fmtN=v=>Math.round(v/10)*10;
 const D=[];if(o.slots.some(s=>s.zone==='core'))D.push('Centre ancien');if(o.slots.some((s,k)=>k<townCount(o)&&RD.edges[s.e]&&(RD.edges[s.e].main||RD.edges[s.e].av)))D.push('Rues commerçantes');if(o.slots.some(s=>s.zone==='zi'))D.push('Zone d’activités');if(o.slots.some(s=>s.zone==='ens')&&year()>=1958)D.push('Grands ensembles');if(o.slots.some(s=>s.zone==='sub'))D.push('Pavillons');if(o.slots.some(s=>s.zone==='farm'))D.push('Fermes');
 const bad=A.filter(a=>a.miss>Math.max(200,a.tot*.4)).slice(0,3);
 setPanel(head(o.name)+'<p class="sub">'+['Capitale','Grande ville','Ville','Village'][o.tier]+(o.reg===2?' de la Côte d’Azur':o.reg===1?' des Alpes':o.reg===3?' de Provence':'')+'</p>'+
  '<div class="kv"><span>Habitants</span><b>'+fmtPop(o)+'</b><span>Croissance</span><b>'+(cov>.5?'forte':cov>.15?'bonne':cov>.02?'faible':'à l’arrêt')+'</b></div>'+
  '<h3>Habitants à moins de 100 m d’un arrêt : '+Math.round(cov*100)+' %</h3><div class="covbar"><i style="width:'+Math.round(cov*100)+'%"></i></div>'+
  (typeof metroOK==='function'&&metroOK(o)&&cov<.6&&realPop(o)>200000?'<p class="sub" style="color:#2f5a3e">Ⓜ Ville très dense : une station de métro dessert environ 400 m alentour, quatre fois plus qu’un arrêt de bus.</p>':'')+(bad.length?'<div class="tips">'+bad.map(a=>'<p class="sub" style="color:#b5651d">💡 '+esc(a.k)+' : '+fmtN(a.miss).toLocaleString('fr-FR')+' habitants sans arrêt proche</p>').join('')+'</div>':cov>.02?'<p class="sub" style="color:#3a9a4a">✓ Tous les quartiers ont un arrêt proche.</p>':'<p class="sub">Aucune ligne ne dessert encore la ville : pose des arrêts dans les rues habitées (environ un tous les 200 m).</p>')+
  (D.length?'<h3>Quartiers</h3><div class="chips">'+D.map(d=>'<span class="chip">'+d+'</span>').join('')+'</div>':'')+
  '<div class="acts"><button class="btn" id="mkCityBus">'+(o.tier>=3&&villageHub(o)?'🚌 Relier à '+esc(villageHub(o).name):'🚌 Créer une ligne de bus urbaine')+'</button>'+(typeof metroOK==='function'&&metroOK(o)?'<button class="btn" id="mkMetro">Ⓜ Créer une ligne de métro</button>':'')+'</div>'+
  (mk.length?'<h3>Monuments et lieux</h3><div class="chips">'+mk.map(m=>'<span class="chip">'+esc(m.name)+'</span>').join('')+'</div>':''));
 {const bm=document.getElementById('mkMetro');if(bm)bm.onclick=e=>{e.stopPropagation();try{metroAutoLine(o)}catch(err){console.error(err)}}}
 const b=document.getElementById('mkCityBus');if(b)b.onclick=e=>{e.stopPropagation();try{if(typeof setTool==='function')setTool('link');const L=lkState();L.mode='bus';L.a=o;
  /* centre de la boucle : là où le plus d'habitants n'ont pas d'arrêt */let best=null;{const n=townCount(o),stops=mobStops().filter(s=>s.bus);const G2=new Map();for(let k=0;k<n;k++){if(o.blocked.has(k))continue;const S=o.slots[k];let F=0;for(const s of stops){if(Math.abs(s.x-S.x)>200||Math.abs(s.z-S.z)>200)continue;F+=walkF(Math.hypot(s.x-S.x,s.z-S.z),MOB_R.bus)}if(F>=.8)continue;const key=Math.floor(S.x/300)+','+Math.floor(S.z/300);const q=G2.get(key)||{x:0,z:0,n:0};q.x+=S.x;q.z+=S.z;q.n++;G2.set(key,q)}for(const q of G2.values())if(!best||q.n>best.n)best=q}
  window.__lkCenter=best&&W.towns.indexOf(o)>=0&&(G.lines.some(l=>l.bus&&l.stops.some(id=>{const s=anyStop(id);return s&&Math.hypot(s.x-o.x,s.z-o.z)<o.Rs})))?{x:best.x/best.n,z:best.z/best.n}:null;try{const hb=o.tier>=3?villageHub(o):null;linkPlan(o,hb||o)}finally{window.__lkCenter=null}}catch(err){console.error(err)}}}}
/* ---------- panneau de ligne : tuiles des chiffres clés en tête ---------- */
{const st=document.createElement('style');st.textContent='.kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:8px 0 10px}.kpi{background:#f3ead8;border-radius:10px;padding:6px 4px 5px;text-align:center;line-height:1.1}.kpi b{display:block;font:700 15px "Barlow Condensed",Barlow,sans-serif;color:#1c2a21}.kpi small{display:block;font:500 10px Barlow,sans-serif;color:#6b6457;margin-top:2px}.kpi.good b{color:#2f8a4a}.kpi.bad b{color:#c8372d}.kpi.warn b{color:#c98a12}.ltype{display:inline-flex;align-items:center;gap:5px;font:600 12px Barlow,sans-serif;background:#1c2a21;color:#fff;border-radius:999px;padding:3px 9px;margin:2px 0 0}';document.head.appendChild(st)}
{const _lp=linePanel;linePanel=function(){_lp.apply(this,arguments);try{if(!(W.gv>=6))return;const l=UI.sel&&UI.sel.o;if(!l||!G.lines.includes(l))return;const P=document.getElementById('panel');if(!P||P.querySelector('.kpis'))return;
 const vs=(l.bus?G.buses:G.trains).filter(v=>v.line===l.id),T=lineTiming(l),K=LTYPES[lineType(l)],y=vs.reduce((a,v)=>a+(v.py||0),0),occ=l.occ==null?null:l.occ;
 const pax=Math.round(vs.reduce((a,v)=>a+(v.paxY||0),0));const tiles=[[y>=0?'+'+fmtk(y):fmtk(y),'cette année',y>=0?'good':'bad'],[occ==null?'—':Math.round(occ*100)+' %','remplissage',occ==null?'':occ>.85?'warn':occ>.35?'good':'bad'],[T.n?(T.head<1?'<1':Math.round(T.head))+' min':'—','un passage',T.n?(T.head<20?'good':T.head<45?'warn':'bad'):''],[vs.length+'','véhicule'+(vs.length>1?'s':''),vs.length?'':'bad']];
 const h='<div class="ltype">'+K.i+' '+K.n+'</div><div class="kpis">'+tiles.map(([b,s,c])=>'<div class="kpi '+c+'"><b>'+b+'</b><small>'+s+'</small></div>').join('')+'</div>';
 const hd=P.querySelector('h2,.ph,header')||P.firstElementChild;if(hd)hd.insertAdjacentHTML('afterend',h)}catch(e){console.error(e)}}}
/* ---------- statistiques : classement des lignes et desserte des villes ---------- */
{const st=document.createElement('style');st.textContent='.rk{width:100%;border-collapse:collapse;font:500 12px Barlow,sans-serif;margin:4px 0 10px}.rk td{padding:4px 3px;border-bottom:1px solid #eadfca}.rk td:last-child,.rk td.n{text-align:right;white-space:nowrap}.rk .pos{color:#2f8a4a;font-weight:700}.rk .neg{color:#c8372d;font-weight:700}.rk i{display:inline-block;width:9px;height:9px;border-radius:3px;margin-right:5px;vertical-align:-1px}';document.head.appendChild(st)}
{const _mp=menuPanel;menuPanel=function(){_mp.apply(this,arguments);try{if(!(W.gv>=6)||(UI.ctab||'fin')!=='stats')return;const P=document.getElementById('panel');if(!P||P.querySelector('.rk'))return;
 const L=G.lines.map(l=>{const vs=(l.bus?G.buses:G.trains).filter(v=>v.line===l.id);return{l,y:vs.reduce((a,v)=>a+(v.py||0)+(v.ply||0),0),o:l.occ}}).sort((a,b)=>b.y-a.y);
 let h='<h3>Classement des lignes</h3>'+(L.length?'<table class="rk">'+L.slice(0,12).map(q=>'<tr><td><i style="background:'+q.l.color+'"></i>'+esc(q.l.name)+'</td><td class="n">'+(q.o==null?'—':Math.round(q.o*100)+' %')+'</td><td class="'+(q.y>=0?'pos':'neg')+'">'+fmtk(q.y)+'</td></tr>').join('')+'</table>':'<p class="sub">Aucune ligne pour l’instant.</p>');
 mobCompute();const T=W.towns.filter(t=>t.tier<=2).map(t=>({t,c:t.cov||0})).sort((a,b)=>realPop(b.t)-realPop(a.t)).slice(0,10);
 h+='<h3>Desserte des grandes villes</h3><table class="rk">'+T.map(q=>'<tr><td>'+esc(q.t.name)+'</td><td class="n">'+fmtPop(q.t)+' hab.</td><td class="'+(q.c>.5?'pos':q.c>.1?'':'neg')+'">'+Math.round(q.c*100)+' %</td></tr>').join('')+'</table>';
 P.insertAdjacentHTML('beforeend',h)}catch(e){console.error(e)}}}
/* ---------- écran d'accueil : la caméra fait la visite des régions ---------- */
{let k=0,t0=0;setInterval(()=>{try{if(typeof playing==='undefined'||playing||!(W.gv>=6)||!W.towns||!W.towns.length)return;const now=performance.now();
 const T=[W.towns[0],W.towns.find(t=>t.name==='Nice'),W.towns.find(t=>t.name==='Chamonix'||t.name==='Annecy'),W.towns.find(t=>t.name==='Avignon')].filter(Boolean);if(!T.length)return;
 if(t0&&now-t0<13000)return;t0=now;k=(k+1)%T.length;const t=T[k],c=E.cam;c.tx=t.x;c.tz=t.z;c.dist=t.tier===0?2600:t.reg===1?2300:1400;if(typeof CV!=='undefined')CV.zd=null}catch(e){}},500)}

/* un village se relie à la ville voisine (même région de préférence) plutôt que par une boucle urbaine */
function villageHub(o){let b=null,bd=1e9;for(const t of W.towns){if(t===o||t.tier>=3)continue;const d=Math.hypot(t.x-o.x,t.z-o.z)*((t.reg||0)===(o.reg||0)?1:1.8);if(d<bd){bd=d;b=t}}return bd<14000?b:null}
