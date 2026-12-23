/* Compagnies concurrentes pilotées par l'ordinateur : elles ouvrent des lignes de bus urbaines et interurbaines,
   se partagent les voyageurs des villes avec toi, peuvent faire faillite… ou être rachetées. */
'use strict';
const RIV_DEF=[
 {id:'r1',name:'Compagnie du Nord',color:'#3f7d4f',style:'prudent'},
 {id:'r2',name:'Transports Lumière',color:'#8a4fb5',style:'urbain'},
 {id:'r3',name:'Société des Omnibus',color:'#c28a1e',style:'agressif'}];
const RIV={list:[],stops:new Map(),lines:new Map(),buses:[],
 by(id){return this.list.find(r=>r.id===id)},line(id){return this.lines.get(id)},
 reset(){this.list=[];this.stops=new Map();this.lines=new Map();this.buses=[]}};
function stopGet(id){return RD.stops.get(id)||RIV.stops.get(id)}
function lineGet(id){return G.lines.find(l=>l.id===id)||RIV.lines.get(id)}
function rivEarn(b,pay,cg){const R=RIV.by(b.own);if(!R)return;R.money+=pay;R.inc+=pay;if(cg.c==='pax')R.pax+=cg.q;b.py+=pay}
function rivValue(R){return Math.round(R.money+RIV.buses.filter(b=>b.own===R.id).reduce((a,b)=>a+RVEHI[b.v].p*.6,0)+[...RIV.stops.values()].filter(s=>s.own===R.id).length*4000)}
function playerValue(){return Math.round(G.money-G.loan+G.buses.reduce((a,b)=>a+RVEHI[b.v].p*.6,0)+G.trains.reduce((a,t)=>a+consInfo(t.cons).price*.6,0)+[...TK.sts.values()].reduce((a,s)=>a+stationCost(s)*.5,0))}
function rivInit(){RIV.reset();const n=(G.diff??1)===0?1:(G.diff??1)===2?3:2;for(const d of RIV_DEF.slice(0,n))RIV.list.push({...d,money:150000+(G.diff??1)*50000,inc:0,pax:0,paxY:0,incY:0,debt:0,next:2+((Math.random()*4)|0),alive:true,born:G.month})}

function rivStop(R,sn){const e=sn.e,i=Math.max(1,Math.min(e.pts.length-1,sn.i)),a=e.pts[i-1],b=e.pts[i];
 for(const s of[...RD.stops.values(),...RIV.stops.values()])if(Math.hypot(s.x-sn.x,s.z-sn.z)<45)return null;
 const st={id:G.nid++,bus:true,own:R.id,e:e.id,s:sn.s,x:sn.x,z:sn.z,ang:Math.atan2(b.z-a.z,b.x-a.x),name:stopName(sn.x,sn.z),cargo:{},served:true,towns:[],inds:[],n:1};RIV.stops.set(st.id,st);stopCatch(st);return st}
function rivBus(R,line){const av=RVEH.filter(v=>v.y<=year()&&vMode(v)==='route'&&!v.cg&&!/^tram/.test(v.mod)),v=av[av.length-1];if(!v||R.money<v.p)return null;R.money-=v.p;
 const st=RIV.stops.get(line.stops[0]),b={id:G.nid++,bus:true,own:R.id,name:R.name,line:line.id,v:v.id,liv:R.color,k:1%line.stops.length,st:'dwell',t:2+Math.random()*6,sp:0,F:0,path:null,cargo:{c:null,q:0,from:0,t0:0},py:0,ply:0,built:year(),cur:st.id};RIV.buses.push(b);return b}
function rivOpenLine(R){const yr=year(),r=Math.random;
 // villes candidates : assez peuplées, peu couvertes par ce concurrent
 const own=new Set([...RIV.stops.values()].filter(s=>s.own===R.id).flatMap(s=>s.towns));
 const cands=W.towns.map((t,k)=>({t,k})).filter(o=>o.t.pop>(R.style==='urbain'?900:600)&&townCount(o.t)>20&&(!own.has(o.k)||R.style==='agressif'&&o.t.pop>6000));
 if(!cands.length)return null;
 const inter=yr>=1908&&r()<(R.style==='prudent'?.5:.3);
 if(inter){const A=cands[(r()*cands.length)|0].t,near=W.towns.filter(t=>t!==A&&t.pop>400&&Math.hypot(t.x-A.x,t.z-A.z)<7000).sort((a,b)=>Math.hypot(a.x-A.x,a.z-A.z)-Math.hypot(b.x-A.x,b.z-A.z));
  if(near.length){const B=near[(r()*Math.min(3,near.length))|0];const sA=RD.snap(A.x+(r()-.5)*townRad(A)*.5,A.z+(r()-.5)*townRad(A)*.5,120),sB=RD.snap(B.x+(r()-.5)*townRad(B)*.5,B.z+(r()-.5)*townRad(B)*.5,120);
   if(sA&&sB){const a=rivStop(R,sA),b=rivStop(R,sB);if(a&&b&&RD.route(a,b)){const L={id:G.nid++,own:R.id,bus:true,name:A.name+' – '+B.name,color:R.color,stops:[a.id,b.id]};RIV.lines.set(L.id,L);return{L,txt:'ouvre une ligne d’autocars '+A.name+' – '+B.name,at:{x:a.x,z:a.z}}}
    for(const s of[a,b])if(s)RIV.stops.delete(s.id)}}}
 // ligne urbaine : 2 à 4 arrêts répartis dans la ville
 const{t}=cands.sort((a,b)=>b.t.pop*(own.has(b.k)?.3:1)-a.t.pop*(own.has(a.k)?.3:1))[(r()*Math.min(4,cands.length))|0],R0=townRad(t),n=t.pop>3000?4:t.pop>1200?3:2,sts=[];
 const a0=r()*6.283;for(let k=0;k<n;k++){const an=a0+k/n*6.283+(r()-.5)*.5,d=R0*(.25+r()*.55),sn=RD.snap(t.x+Math.cos(an)*d,t.z+Math.sin(an)*d,90);if(!sn)continue;const s=rivStop(R,sn);if(s)sts.push(s)}
 if(sts.length<2){for(const s of sts)RIV.stops.delete(s.id);return null}
 for(let k=1;k<sts.length;k++)if(!RD.route(sts[k-1],sts[k])){for(const s of sts)RIV.stops.delete(s.id);return null}
 const L={id:G.nid++,own:R.id,bus:true,name:'Ligne '+t.name,color:R.color,stops:sts.map(s=>s.id)};RIV.lines.set(L.id,L);return{L,txt:'ouvre une ligne de bus à '+t.name,at:{x:sts[0].x,z:sts[0].z}}}
function rivalsMonth(){if(window.POSE_VITE)TACHES.vite(rivauxGen());else TACHES.lance('rivaux',rivauxGen(),null,5)}
function*rivauxGen(){if(!RIV.list.length)return;const rm=DIFF[G.diff??1].run;
 for(const R of RIV.list){yield;if(!R.alive)continue;
  // coûts
  let c=0;for(const b of RIV.buses)if(b.own===R.id)c+=RVEHI[b.v].run/12*rm*.9;c+=[...RIV.stops.values()].filter(s=>s.own===R.id).length*10;R.money-=c;
  if(G.month%12===0){R.paxY=R.pax;R.incY=R.inc;R.pax=0;R.inc=0}
  // développement
  if(--R.next<=0){R.next=(R.style==='agressif'?3:R.style==='urbain'?4:6)+((Math.random()*4)|0);
   const lines=[...RIV.lines.values()].filter(l=>l.own===R.id);
   const best=lines.map(l=>({l,py:RIV.buses.filter(b=>b.line===l.id).reduce((a,b)=>a+b.py,0)/Math.max(1,RIV.buses.filter(b=>b.line===l.id).length)})).sort((a,b)=>b.py-a.py)[0];
   if(best&&best.py>3000&&Math.random()<.6){if(rivBus(R,best.l))continue}
   const v=RVEH.filter(x=>x.y<=year()&&vMode(x)==='route'&&!x.cg&&!/^tram/.test(x.mod)).pop();
   if(v&&R.money>v.p*2+20000){const o=rivOpenLine(R);if(o){const nb=1+(R.money>v.p*5?1:0)+(R.style==='agressif'&&R.money>v.p*8?1:0);for(let k=0;k<nb;k++)rivBus(R,o.L);
     if(o.L.stops.some(id=>{const s=RIV.stops.get(id);return s&&s.towns.some(k=>[...TK.sts.values(),...RD.stops.values()].some(p=>p.served&&p.towns.includes(k)))})||Math.random()<.35)notify(R.name+' '+o.txt+'.','event',o.at)}}}
  // lignes déficitaires abandonnées, faillite
  if(G.month%12===6){for(const l of[...RIV.lines.values()].filter(l=>l.own===R.id)){const bs=RIV.buses.filter(b=>b.line===l.id);if(bs.length&&bs.every(b=>b.ply<-800)&&Math.random()<.5){rivCloseLine(l);}}}
  if(R.money<-60000){R.alive=false;for(const l of[...RIV.lines.values()].filter(l=>l.own===R.id))rivCloseLine(l);notify(R.name+' fait faillite ! Ses voyageurs sont à prendre.','good');
   setTimeout(()=>{},0);R.reborn=G.month+36}}
 // une nouvelle compagnie apparaît après une faillite
 for(const R of RIV.list)if(!R.alive&&R.reborn&&G.month>=R.reborn){Object.assign(R,{alive:true,money:250000+year()*0,inc:0,pax:0,next:2,born:G.month,reborn:0,name:R.name.replace(/^(Nouvelle )?/,'Nouvelle ')});notify('Une nouvelle concurrente apparaît : '+R.name+'.','event')}
 for(const b of RIV.buses)if(G.month%12===0){b.ply=b.py;b.py=0}}
function rivCloseLine(l){for(const b of RIV.buses.filter(b=>b.line===l.id)){const R=RIV.by(b.own);if(R)R.money+=RVEHI[b.v].p*.3}RIV.buses=RIV.buses.filter(b=>b.line!==l.id);for(const id of l.stops)RIV.stops.delete(id);RIV.lines.delete(l.id)}
function rivBuy(R){const price=Math.round(Math.max(200000,rivValue(R)*1.3)/1000)*1000;if(G.money<price)return'Il faut '+fmt(price);
 spend(price);for(const s of[...RIV.stops.values()].filter(s=>s.own===R.id)){delete s.own;RIV.stops.delete(s.id);RD.stops.set(s.id,s)}
 for(const l of[...RIV.lines.values()].filter(l=>l.own===R.id)){delete l.own;RIV.lines.delete(l.id);l.name=l.name.replace(/^Ligne /,'Bus ');G.lines.push(l)}
 for(const b of RIV.buses.filter(b=>b.own===R.id)){delete b.own;b.liv=G.co.color;b.name='Bus '+(G.buses.length+1);G.buses.push(b)}RIV.buses=RIV.buses.filter(b=>b.own);
 R.alive=false;R.reborn=G.month+48;G.bought=(G.bought||0)+1;RD.needMesh=true;return true}
function rivSer(){return{list:RIV.list,stops:[...RIV.stops.values()].map(s=>({id:s.id,own:s.own,e:s.e,s:s.s,x:s.x,z:s.z,ang:s.ang,name:s.name})),lines:[...RIV.lines.values()],buses:RIV.buses.map(b=>({id:b.id,own:b.own,name:b.name,line:b.line,v:b.v,liv:b.liv,k:b.k,py:Math.round(b.py),ply:Math.round(b.ply||0),built:b.built,cur:b.cur}))}}
function rivLoad(d){RIV.reset();if(!d){rivInit();return}RIV.list=d.list||[];for(const s of d.stops||[]){const st={...s,bus:true,cargo:{},served:true,towns:[],inds:[],n:1};RIV.stops.set(st.id,st);stopCatch(st)}
 for(const l of d.lines||[])RIV.lines.set(l.id,l);for(const b of d.buses||[])if(RIV.stops.has(b.cur))RIV.buses.push({...b,bus:true,st:'dwell',t:2+Math.random()*5,sp:0,F:0,path:null,cargo:{c:null,q:0,from:0,t0:0}})}
function rivHtml(){const rows=[{name:G.co.name,color:G.co.color,v:playerValue(),pax:G.lastPaxY||0,l:G.lines.length,b:G.buses.length+G.trains.length,me:1},...RIV.list.filter(R=>R.alive).map(R=>({R,name:R.name,color:R.color,v:rivValue(R),pax:R.paxY,l:[...RIV.lines.values()].filter(l=>l.own===R.id).length,b:RIV.buses.filter(b=>b.own===R.id).length}))].sort((a,b)=>b.v-a.v);
 return'<p class="sub">Les compagnies concurrentes se partagent les voyageurs des villes qu’elles desservent avec toi. Plus tu as d’arrêts et de gares dans une ville, plus ta part est grande.</p>'+
 rows.map((o,i)=>'<div class="mis"><b><span style="display:inline-block;width:10px;height:10px;border-radius:5px;background:'+o.color+';margin-right:6px"></span>'+(i+1)+'. '+esc(o.name)+(o.me?' (toi)':'')+'</b><small>Valeur '+fmtk(o.v)+' · '+o.l+' ligne'+(o.l>1?'s':'')+' · '+o.b+' véhicule'+(o.b>1?'s':'')+(o.me?'':' · '+Math.round(o.pax).toLocaleString('fr-FR')+' voyageurs l’an passé')+'</small>'+
  (o.R?'<div class="acts" style="margin-top:6px"><button class="btn alt sm" data-a="rbuy" data-v="'+o.R.id+'">Racheter · '+fmtk(Math.round(Math.max(200000,rivValue(o.R)*1.3)/1000)*1000)+'</button><button class="btn alt sm" data-a="rgo" data-v="'+o.R.id+'">Voir</button></div>':'')+'</div>').join('')}
