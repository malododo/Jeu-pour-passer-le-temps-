/* Flux de voyageurs et conseils de gestion
   - chaque ligne fait l'aller-retour (A→B→C→B→A) sauf si on la règle en boucle ; on charge dans les deux sens
   - remplissage moyen de chaque ligne, voyageurs en attente, destinations réelles des voyageurs
   - conseils : ligne saturée → ajouter un véhicule ; ligne presque vide → en retirer un
   - gares et arrêts saturés : on peut les agrandir (plus de place sur les quais, zone desservie plus large) */
'use strict';
const FLX={};
function lineCap(l){let c=0;for(const v of (l.bus?G.buses:G.trains))if(v.line===l.id)c+=vehCap(v);return c}
function vehCap(v){if(v.bus){const d=RVEHI[v.v];return d&&!d.cg?d.cap:0}let c=0;for(const id of v.cons){const d=VEHI[id];if(d&&d.cap&&d.cg==='pax')c+=d.cap}return c}
function vehLoad(v){if(v.bus)return v.cargo&&v.cargo.c==='pax'?v.cargo.q:0;let q=0;(v.cargo||[]).forEach(cg=>{if(cg&&cg.c==='pax')q+=cg.q});return q}
function lineRecord(l,v){const cap=vehCap(v);if(!cap)return;const r=Math.min(1,vehLoad(v)/cap);l.occ=l.occ==null?r:l.occ*.88+r*.12;l.trips=(l.trips||0)+1}
function lineWaiting(l){let w=0;for(const id of l.stops){const s=anyStop(id);if(s&&s.cargo)w+=Math.floor(s.cargo.pax||0)}return w}
function lineAdvice(l){const vs=(l.bus?G.buses:G.trains).filter(v=>v.line===l.id),cap1=vs.length?vehCap(vs[0]):0,w=lineWaiting(l),o=l.occ==null?null:l.occ;
 if(!vs.length)return{k:'bad',t:'Aucun véhicule : la ligne ne transporte personne.'};
 if(o==null||(l.trips||0)<4)return{k:'info',t:'Mesure en cours : attends quelques trajets.'};
 if(o>.8&&w>Math.max(20,cap1))return{k:'bad',t:'Ligne saturée : les véhicules partent pleins et '+w+' voyageurs attendent. Ajoute un véhicule.',a:'add'};
 if(o>.8)return{k:'warn',t:'Véhicules presque pleins : un véhicule de plus soulagerait la ligne.',a:'add'};
 if(o<.2&&vs.length>=2)return{k:'warn',t:'Ligne presque vide ('+Math.round(o*100)+' % de remplissage) : retire un véhicule pour économiser l’entretien.',a:'rm'};
 if(o<.2)return{k:'info',t:'Peu de voyageurs pour l’instant : relie d’autres quartiers ou d’autres villes.'};
 return{k:'good',t:'Bon équilibre entre voyageurs et places.'}}
/* aller-retour : index du prochain arrêt */
function nextStop(v,l,from){const n=l.stops.length;if(n<3||l.loop)return(from+1)%n;let d=v.kd||1,k=from+d;if(k>=n){d=-1;k=n-2}else if(k<0){d=1;k=1}v.kd=d;return k}
{const _arr=arrive;arrive=function(tr){const k0=tr.k,l=trLine(tr);_arr(tr);if(l){tr.k=nextStop(tr,l,k0);lineRecord(l,tr)}}}
{const _up=upBus;upBus=function(b,dt){const st0=b.st,k0=b.k;_up(b,dt);if(st0==='run'&&b.st==='dwell'){const l=lineGet(b.line);if(l&&!b.own)b.k=nextStop(b,l,k0)}}}
{const _bd=busDepart;busDepart=function(b){_bd(b);if(b.st==='run'&&!b.own){const l=lineGet(b.line);if(l)lineRecord(l,b)}}}
/* destinations : qui va où */
{const _dl=delivered;delivered=function(st,c,q,from){_dl(st,c,q,from);if(c==='pax'&&from!=null&&st){G.flow=G.flow||{};const k=from+'>'+st.id;G.flow[k]=(G.flow[k]||0)+q}}}
function lineDest(l){const F=G.flow||{},out=[];for(const id of l.stops){let q=0;for(const o of l.stops)if(o!==id)q+=F[o+'>'+id]||0;const s=anyStop(id);if(s)out.push([s.name,q])}return out}
/* capacité des gares et arrêts */
function stCap(st){return 1500*(1+(st.lvl||0))}
{const _ac=addCargo;addCargo=function(st,c,p){const L=st.lvl||0;st.cargo[c]=Math.min(stCap(st),(st.cargo[c]||0)+p*(1+.25*L))}}
function stSat(st){return Math.floor(st.cargo&&st.cargo.pax||0)/stCap(st)}
function upCost(st){return(st.bus?6000:60000)*((st.lvl||0)+1)}
function stUpgrade(st){const L=st.lvl||0;if(L>=2)return toast('Déjà au plus grand','bad');const c=upCost(st);if(G.money<c)return toast('Fonds insuffisants','bad');spend(c);st.lvl=L+1;
 if(st.bus)stopCatch(st);else catchment(st);for(const k of st.towns||[]){}toast((st.bus?'Arrêt':'Gare')+' agrandi'+(st.bus?'':'e')+' : plus de place et une zone desservie plus large','good');if(typeof sfx==='function')sfx('build');UI.ver++;save()}
{const _c=catchment;catchment=function(st){_c(st);const L=st.lvl||0;if(!L)return;const R=R_ST*(1+.3*L);W.towns.forEach((t,k)=>{if(!st.towns.includes(k)&&Math.hypot(t.x-st.x,t.z-st.z)<R+townRad(t))st.towns.push(k)})}}
{const _sc=stopCatch;stopCatch=function(st){_sc(st);const L=st.lvl||0;if(!L)return;W.towns.forEach((t,k)=>{if(!st.towns.includes(k)&&Math.hypot(t.x-st.x,t.z-st.z)<t.Rs+90+60*L)st.towns.push(k)})}}
/* panneaux : on ajoute les informations sans réécrire les panneaux existants */
const inject=(fn,mark,extra)=>function(){const sp=setPanel;setPanel=h=>sp(h.includes(mark)?h.replace(mark,extra()+mark):h);try{fn.apply(this,arguments)}finally{setPanel=sp}};
const bar=(r,col)=>'<span style="display:inline-block;width:120px;height:8px;border-radius:4px;background:rgba(0,0,0,.15);vertical-align:middle;margin:0 6px"><span style="display:block;height:8px;border-radius:4px;width:'+Math.round(Math.min(1,r)*100)+'%;background:'+col+'"></span></span>';
linePanel=inject(linePanel,'<h3>Véhicules',()=>{const l=UI.sel.o,A=lineAdvice(l),o=l.occ==null?0:l.occ,w=lineWaiting(l),cap=lineCap(l),D=lineDest(l),mx=Math.max(1,...D.map(d=>d[1]));
 const col=A.k==='bad'?'#d9412b':A.k==='warn'?'#e0a020':A.k==='good'?'#3a9a4a':'#6b7680';
 return'<h3>Fréquentation</h3><p class="sub">Remplissage moyen'+bar(o,col)+'<b>'+Math.round(o*100)+' %</b></p><p class="sub">'+w+' voyageurs attendent aux arrêts · '+cap+' places en circulation</p>'+
  '<p class="sub" style="color:'+col+';font-weight:600">'+(A.k==='bad'?'🔴 ':A.k==='warn'?'🟠 ':A.k==='good'?'🟢 ':'ℹ️ ')+esc(A.t)+'</p>'+
  (A.a==='add'?'<div class="acts"><button class="btn" data-a="lplus" data-v="'+l.id+'">＋ Ajouter un véhicule</button></div>':A.a==='rm'?'<div class="acts"><button class="btn alt" data-a="fxrm" data-v="'+l.id+'">－ Retirer un véhicule (vendre)</button></div>':'')+
  (typeof mobOn==='function'&&mobOn()?(()=>{const Y=lineWhy(l),cc={good:'#3a9a4a',warn:'#e0a020',bad:'#d9412b',info:'#6b7680'};return'<h3>Pourquoi ce résultat</h3>'+Y.rows.map(([a,b,k])=>'<p class="sub">'+a+' : <b style="color:'+cc[k]+'">'+b+'</b></p>').join('')+Y.tips.map(t=>'<p class="sub" style="color:#b5651d">💡 '+esc(t)+'</p>').join('')})():'')+
  '<h3>Où vont les voyageurs</h3>'+D.map(([n,q])=>'<p class="sub">'+esc(n)+bar(q/mx,'#2f6fb5')+q+'</p>').join('')+
  '<h3>Parcours</h3><div class="seg2"><button data-a="fxloop" data-v="0" class="'+(l.loop?'':'on')+'">Aller-retour</button><button data-a="fxloop" data-v="1" class="'+(l.loop?'on':'')+'">Boucle</button></div>'});
const stExtra=()=>{const o=UI.sel.o,s=stSat(o),L=o.lvl||0,col=s>.7?'#d9412b':s>.45?'#e0a020':'#3a9a4a';
 return'<h3>Affluence</h3><p class="sub">Voyageurs sur les quais'+bar(s,col)+'<b>'+Math.round(s*100)+' %</b></p>'+(s>.7?'<p class="sub" style="color:#d9412b;font-weight:600">🔴 '+(o.bus?'Arrêt':'Gare')+' saturé'+(o.bus?'':'e')+' : agrandis-l'+(o.bus?'e':'a')+' ou ajoute des véhicules sur ses lignes.</p>':'')+
  '<p class="sub">Taille : '+['normale','agrandie','grande'][L]+'</p>'+(L<2||(!o.bus&&FSC.pas(o)>0)?'<div class="acts"><button class="btn" data-a="fxup" data-v="'+o.id+'">Agrandir'+(!o.bus&&FSC.pas(o)?' : +'+FSC.pas(o)+' voies':'')+' · '+fmtk(upCost(o))+'</button></div>':'')};
stationPanel=inject(stationPanel,'<h3>Zone desservie',stExtra);
stopPanel=inject(stopPanel,'<div class="acts">',stExtra);
$('panel').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const a=b.dataset.a,v=b.dataset.v;
 if(a==='fxloop'){const l=UI.sel&&UI.sel.o;if(l&&G.lines.includes(l)){l.loop=v==='1';for(const t of[...G.trains,...G.buses])if(t.line===l.id)t.kd=1;UI.ver++;save();openPanel(linePanel)}}
 else if(a==='fxrm'){const l=G.lines.find(x=>x.id===+v);if(!l)return;const vs=(l.bus?G.buses:G.trains).filter(t=>t.line===l.id).sort((p,q)=>(p.py||0)-(q.py||0));if(vs.length<2)return;const t=vs[0],val=t.bus?sellBus(t):sellTrain(t);toast(t.name+' vendu · +'+fmt(val));openPanel(linePanel)}
 else if(a==='fxup'){const o=UI.sel&&UI.sel.o;if(o){stUpgrade(o);openPanel(UI.panelFn||stopPanel)}}});
/* alertes mensuelles (une fois par an et par ligne au plus) */
{const _mt=monthTick;monthTick=function(){_mt();try{for(const l of G.lines){const A=lineAdvice(l);if(A.a==='add'&&A.k==='bad'&&(l.alY==null||G.month-l.alY>=12)){l.alY=G.month;notify(l.name+' est saturée : ajoute un véhicule','warn',null,'line:'+l.id)}
   else if(A.a==='rm'&&(l.alY==null||G.month-l.alY>=12)){l.alY=G.month;notify(l.name+' roule presque à vide : un véhicule pourrait être retiré','info',null,'line:'+l.id)}}
  for(const s of[...TK.sts.values(),...RD.stops.values()]){if(s.own)continue;if(stSat(s)>.8&&(s.alY==null||G.month-s.alY>=12)){s.alY=G.month;notify((s.bus?'Arrêt ':'Gare ')+s.name+' saturé'+(s.bus?'':'e')+' : agrandis-l'+(s.bus?'e':'a'),'warn',{x:s.x,z:s.z})}}}catch(e){console.error(e)}}}
/* carte de desserte : quand on pose un arrêt ou une gare, chaque quartier se colore (vert : desservi, orange : un peu loin, rouge : personne ne passe) */
const COV={key:'',m:null};
function covBuild(){const y=year(),pts=[...RD.stops.values()].filter(s=>!s.m&&!s.own).map(s=>[s.x,s.z,300]).concat([...TK.sts.values()].map(s=>[s.x,s.z,R_ST*(1+.3*(s.lvl||0))+120]));
 const key=pts.map(p=>p[0]|0).join(',')+':'+W.towns.map(t=>townCount(t)>>4).join('.');if(key===COV.key&&COV.m)return COV.m;COV.key=key;if(COV.m)E.free(COV.m);
 const g=new Geo(),S=36,GR=[.25,.78,.35,.42],OR=[1,.62,.12,.42],RE=[.92,.2,.15,.42];
 for(const t of W.towns){const n=townCount(t);if(!n)continue;const cells=new Map();for(let k=0;k<n;k++){if(t.blocked.has(k))continue;const s=t.slots[k];const key=Math.floor(s.x/S)+','+Math.floor(s.z/S);cells.set(key,(cells.get(key)||0)+1)}
  for(const key of cells.keys()){const[i,j]=key.split(',').map(Number),x=(i+.5)*S,z=(j+.5)*S;let d=1e9;
   if(typeof mobOn==='function'&&mobOn()){let F=0;for(const s of mobStops()){if(!s.served&&!s.bus)continue;const r=s.bus?MOB_R.bus:MOB_R.rail,Lv=1+.25*(s.lvl||0);F+=walkF(Math.hypot(s.x-x,s.z-z),[r[0]*Lv,r[1]*Lv])}d=F>=.75?1:F>.2?1.5:9}else for(const p of pts){const q=Math.hypot(p[0]-x,p[1]-z)/p[2];if(q<d)d=q}
   const col=d<=1?GR:d<=1.7?OR:RE,h=W.hAt(x,z)+.6,a=S*.46;g.quad(null,[x-a,h,z-a],[x+a,h,z-a],[x+a,h,z+a],[x-a,h,z+a],col)}}
 COV.m=E.mesh(g);return COV.m}
{const _so=sceneObjs;sceneObjs=function(){const o=_so();try{if(UI&&(UI.tool==='stop'||UI.tool==='station')&&W.towns&&W.towns.length){const m=covBuild();if(m)o.push({m,mode:3,blend:true})}}catch(e){console.error(e)}return o}}
