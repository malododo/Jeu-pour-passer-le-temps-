/* Mobilité (nouvelles parties) : la demande vient des habitants, bâtiment par bâtiment.
   - Un arrêt ne dessert que les habitants à quelques minutes à pied (bus : ~3 min plein, 7 min au plus ;
     gare : ~6 min plein, 13 min au plus). Une grande ville a besoin de nombreux arrêts.
   - Chaque arrêt attire des voyageurs selon : les habitants desservis, les destinations réellement
     accessibles par le réseau (directement ou avec une correspondance), la fréquence des lignes.
   - Les villes grandissent selon la part de leurs habitants vraiment desservis. */
'use strict';
const MOB={ver:-1,slot:null,stops:new Map(),stamp:''};
const MOB_R={bus:[180,420],rail:[350,800]};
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
 const GS=200,grid=new Map();for(const s of stops){if(!s.served)continue;const k=Math.floor(s.x/GS)+','+Math.floor(s.z/GS);(grid.get(k)||grid.set(k,[]).get(k)).push(s)}
 W.towns.forEach((t,ti)=>{const n=townCount(t),c=t.cum;let covPop=0,tot=0;const R=4;
  for(let k=0;k<n;k++){if(t.blocked.has(k))continue;const S=t.slots[k],cap=(c[k]-(k?c[k-1]:0))*t.pop/Math.max(1,c[n-1]);tot+=cap;const gi=Math.floor(S.x/GS),gj=Math.floor(S.z/GS);let fs=[],sum=0;
   for(let a=gi-R;a<=gi+R;a++)for(let b=gj-R;b<=gj+R;b++){const L=grid.get(a+','+b);if(!L)continue;for(const s of L){const r=s.bus?MOB_R.bus:MOB_R.rail,Lv=1+.25*(s.lvl||0),f=walkF(Math.hypot(s.x-S.x,s.z-S.z),[r[0]*Lv,r[1]*Lv]);if(f>0){fs.push([s,f]);sum+=f}}}
   if(!sum)continue;const F=Math.min(1,sum);covPop+=cap*F;const cen=S.zone==='core'?1:S.zone==='inner'?.5:0;
   for(const[s,f]of fs){const m=MOB.stops.get(s.id),p=cap*F*f/sum;m.pop+=p;m.cen+=p*cen;m.byTown.set(ti,(m.byTown.get(ti)||0)+p)}}
  t.cov=tot?covPop/tot:0});
 // attraits touristiques : monuments et plages à moins de 600 m d'un arrêt
 for(const mk of W.marks){for(const s of stops){if(Math.hypot(s.x-mk.x,s.z-mk.z)<600){const m=MOB.stops.get(s.id);if(m)m.tou+=['plage','port','cathedrale','notredame','tour_fer','basilique','chateau','arenes','opera','abbaye'].includes(mk.type)?400:120}}}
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
  q+=m.tou*.012;const k=m.A*(.3+.7*m.q)*1.45;addCargo(s,'pax',q*k);s.wq=(s.wq||0)*.7+wq*k*.3;s.tq=(s.tq||0)*.7+tq*k*.3;s.mob={pop:Math.round(m.pop),A:m.A,q:m.q,dest:m.dest||0}}}
/* informations pour les panneaux */
/* habitants à pied des arrêts d'une ligne (sans partage avec les autres lignes) */
function lineReach(l){const S=l.stops.map(anyStop).filter(Boolean);let pop=0,tp=0;
 W.towns.forEach(t=>{if(!S.some(s=>Math.hypot(s.x-t.x,s.z-t.z)<t.Rs+900))return;tp+=t.pop;const n=townCount(t),c=t.cum;
  for(let k=0;k<n;k++){if(t.blocked.has(k))continue;const P=t.slots[k];let F=0;for(const s of S){const r=s.bus?MOB_R.bus:MOB_R.rail,Lv=1+.25*(s.lvl||0);F+=walkF(Math.hypot(s.x-P.x,s.z-P.z),[r[0]*Lv,r[1]*Lv])}
   if(F>0)pop+=Math.min(1,F)*(c[k]-(k?c[k-1]:0))*t.pop/Math.max(1,c[n-1])}});return{pop,tp}}
function lineWhy(l){mobCompute();const T=l.tm||lineTiming(l);let A=0,n=0;for(const id of l.stops){const m=MOB.stops.get(id);if(!m)continue;A+=m.A;n++}A=n?A/n:0;
 const R=lineReach(l),pop=R.pop,tp=R.tp,sh=tp?pop/tp:0;
 const r=[];r.push(['👥 Habitants à quelques minutes à pied',Math.round(pop).toLocaleString('fr-FR')+(tp?' ('+Math.round(sh*100)+' % des villes desservies)':''),sh>.5||pop>4000?'good':sh>.2?'warn':'bad']);
 r.push(['🎯 Destinations utiles',Math.round(A*100)+' %',A>.6?'good':A>.3?'warn':'bad']);
 r.push(['⏱ Un passage toutes les',T.n?(T.head<1?'<1':Math.round(T.head))+' min':'—',T.head<20?'good':T.head<45?'warn':'bad']);
 r.push(['🕒 Trajet d’un bout à l’autre',T.n?Math.round(T.oneWay)+' min':'—','info']);
 const tips=[];if(sh<.2&&pop<4000)tips.push('Rapproche les arrêts des quartiers habités : chacun ne dessert qu’environ 400 m autour de lui.');if(A<.3)tips.push('La ligne ne mène nulle part d’intéressant : relie un centre-ville, une gare ou une autre ville.');if(T.head>45)tips.push('Trop peu de passages : ajoute des véhicules pour attirer plus de monde.');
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
