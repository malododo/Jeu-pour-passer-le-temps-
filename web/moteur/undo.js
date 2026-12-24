/* ---------- Annuler : la dernière construction peut être défaite pendant 20 secondes, remboursée en entier ---------- */
const UNDO={last:null,el:null,t:0};
function undoRec(kind,o,cost,label){UNDO.last={kind,o,cost,label,t:performance.now()};undoShow()}
function undoShow(){if(!UNDO.el){const b=document.createElement('button');b.id='undoB';b.className='undo';b.onclick=undoDo;document.body.appendChild(b);UNDO.el=b}
 const L=UNDO.last;if(!L){UNDO.el.hidden=true;return}const left=Math.ceil(20-(performance.now()-L.t)/1000);if(left<=0){UNDO.last=null;UNDO.el.hidden=true;return}
 UNDO.el.hidden=false;UNDO.el.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px;margin-right:5px"><path d="M8 5L4 9l4 4M4.500 9H15a5 5 0 0 1 0 10h-5"/></svg>Annuler '+esc(L.label)+' <small>'+left+' s</small>';clearTimeout(UNDO.tm);UNDO.tm=setTimeout(undoShow,500)}
function undoDo(){const L=UNDO.last;if(!L)return;let ok=true,why='';
 if(L.kind==='stop'){if(RD.stops.has(L.o.id))delStop(L.o)}
 else if(L.kind==='road'){ok=removeRoad(L.o);RD.needMesh=true;TK.townDirty=true}
 else if(L.kind==='track'){if(L.o.some(sg=>TK.res.get(sg.id))){ok=false;why='Un train est sur cette voie'}else{for(const sg of L.o)if(TK.segs.has(sg.id))delSeg(sg);TK.dirty=true}}
 else if(L.kind==='station'){const s=L.o;if(G.lines.some(l=>l.stops.includes(s.id))){ok=false;why='Cette gare est déjà sur une ligne'}else if(s.segs.some(id=>TK.res.get(id))){ok=false;why='Un train est en gare'}else{removeStation(s);TK.townDirty=true}}
 else if(L.kind==='depot'){const i=(G.depots||[]).indexOf(L.o);if(i>=0)G.depots.splice(i,1)}
 if(!ok){toast(why||'Impossible d’annuler','bad');return}
 G.money+=L.cost;G.yr.cost=Math.max(0,G.yr.cost-L.cost);toast(L.label.charAt(0).toUpperCase()+L.label.slice(1)+' annulé'+(/^la |^une /.test(L.label)?'e':'')+' · '+fmt(L.cost)+' remboursés','good');sfx('click');
 UNDO.last=null;undoShow();UI.ver++;save()}
{const _ps=placeStop;placeStop=function(sn){const st=_ps(sn);if(UI.tool==='stop')undoRec('stop',st,2000,'l’arrêt');return st}}
{const _ar=applyRoad;applyRoad=function(p){const e=_ar(p);if(UI.tool==='road'&&e)undoRec('road',e,p.cost,'la route');return e}}
{const _bp=buildPlan;buildPlan=function(p){const m=_bp(p);if(m&&UI.tool==='rail')undoRec('track',m,p.cost,'la voie');return m}}
{const _bs=buildStation;buildStation=function(s){const r=_bs.apply(this,arguments);if(UI.tool==='station')undoRec('station',s,stationCost(s),'la gare');return r}}
{const _dt=depotTap;depotTap=function(sx,sy){const n=(G.depots||[]).length;_dt(sx,sy);if((G.depots||[]).length>n){const d=G.depots[G.depots.length-1];undoRec('depot',d,DEPOT[d.kind].cost,'le dépôt')}}}
