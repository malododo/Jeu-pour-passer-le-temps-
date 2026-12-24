/* ---------- Jouabilité, idées reprises des meilleurs jeux ----------
   1. Mini Metro : on crée une ligne en glissant le doigt d'un arrêt à l'autre (outil Lignes).
   2. Transport Fever : pendant le tracé d'une voie, la longueur, la pente et le prix s'affichent près du doigt. */
const LD={on:false,pid:null,ids:[],kind:null,x:0,y:0};
function stopScreen(id){const s=anyStop(id);if(!s)return null;const rail=TK.sts.has(id),y=rail?s.y+14:RD.y(s.x,s.z)+6;return E.proj(s.x,y,s.z)}
function stopNear(sx,sy,kind){let best=null,bd=30;const test=(s,k)=>{if(kind&&k!==kind)return;const p=stopScreen(s.id);if(!p)return;const d=Math.hypot(p.x-sx,p.y-sy);if(d<bd){bd=d;best={id:s.id,k}}};
 for(const s of TK.sts.values())test(s,'rail');for(const s of RD.stops.values())test(s,s.m==='eau'?'eau':s.m==='metro'?'metro':'route');return best}
{const glc=document.getElementById('gl');
 glc.addEventListener('pointerdown',e=>{if(!playing||UI.tool!=='lines'||UI.lpick||LD.on)return;if(e.pointerType==='mouse'&&e.button!==0)return;E.camUpdate();if(lineHandles().some(h=>Math.hypot(h.x-e.clientX,h.y-e.clientY)<22))return;const s=stopNear(e.clientX,e.clientY);if(!s)return;
  e.stopImmediatePropagation();e.preventDefault();glc.setPointerCapture(e.pointerId);Object.assign(LD,{on:true,pid:e.pointerId,ids:[s.id],kind:s.k,x:e.clientX,y:e.clientY,ext:null});vib(8)},true);
 glc.addEventListener('pointermove',e=>{if(!LD.on||LD.ext)return;if(e.pointerId!==LD.pid){LD.on=false;return}e.stopImmediatePropagation();LD.x=e.clientX;LD.y=e.clientY;
  const s=stopNear(e.clientX,e.clientY,LD.kind);if(!s)return;const last=LD.ids[LD.ids.length-1];
  if(s.id===last)return;if(LD.ids.length>1&&s.id===LD.ids[LD.ids.length-2]){LD.ids.pop();vib(4);return}// revenir en arrière retire l'arrêt
  if(!LD.ids.includes(s.id)){LD.ids.push(s.id);vib(8);sfx('click')}},true);
 const end=e=>{if(!LD.on||LD.ext||e.pointerId!==LD.pid)return;e.stopImmediatePropagation();LD.on=false;const ids=LD.ids.slice();LD.ids=[];
  if(ids.length<2){toast('Glisse jusqu’à un deuxième arrêt pour créer la ligne');return}
  const bus=LD.kind!=='rail',n=G.lines.filter(l=>!!l.bus===bus).length+1;
  const line={id:G.nid++,name:(bus?(LD.kind==='eau'?'Bateau ':LD.kind==='metro'?'Métro ':'Bus '):'Ligne ')+n,bus,m:['eau','metro'].includes(LD.kind)?LD.kind:undefined,color:LINE_COLS[G.lines.length%LINE_COLS.length],stops:ids};
  G.lines.push(line);if(bus)for(const id of ids){const s=RD.stops.get(id);if(s)s.served=true}
  sfx('build');vib([10,30,10]);toast(line.name+' créée · choisis son véhicule','good');UI.ver++;checkObj();save();UI.sel={k:'line',o:line};startComp(line)};
 glc.addEventListener('pointerup',end,true);glc.addEventListener('pointercancel',e=>{if(LD.on&&e.pointerId===LD.pid){LD.on=false;LD.ids=[]}},true)}
{const _h=hint;hint=function(){_h();if(UI.tool==='lines'&&!UI.lpick){const h=$('hint'),t='Glisse le doigt d’un arrêt à l’autre pour créer une ligne';if(UI.lastHint!==t){UI.lastHint=t;h.innerHTML=t;h.classList.remove('fade');clearTimeout(UI.hintT);UI.hintT=setTimeout(()=>h.classList.add('fade'),5000)}}}}
{const _d=drawOverlay;drawOverlay=function(dt){_d(dt);const d=E.dpr;oc.setTransform(d,0,0,d,0,0);
  // tracé de la ligne en cours
  if(LD.on&&LD.ids.length){const col=LINE_COLS[G.lines.length%LINE_COLS.length];oc.lineCap='round';oc.lineJoin='round';
   const pts=LD.ids.map(stopScreen).filter(Boolean);oc.strokeStyle='rgba(255,255,255,.9)';oc.lineWidth=9;oc.beginPath();pts.forEach((p,i)=>i?oc.lineTo(p.x,p.y):oc.moveTo(p.x,p.y));oc.lineTo(LD.x,LD.y);oc.stroke();
   oc.strokeStyle=col;oc.lineWidth=5;oc.beginPath();pts.forEach((p,i)=>i?oc.lineTo(p.x,p.y):oc.moveTo(p.x,p.y));oc.lineTo(LD.x,LD.y);oc.stroke();
   pts.forEach((p,i)=>pill(p.x+14,p.y-16,String(i+1),"700 12px 'Barlow Condensed',sans-serif",col,'#fff'))}
  // infos de la voie en cours de tracé
  const p=UI.tool==='rail'&&(UI.plan||UI.pend);if(p&&p.lanes&&p.lanes.length&&UI.lp){let len=0,gr=0;const S=p.lanes[0].sm||[];
   for(let i=1;i<S.length;i++){const ds=Math.hypot(S[i].x-S[i-1].x,S[i].z-S[i-1].z);len+=ds;if(ds>2&&S[i].y!=null&&S[i-1].y!=null)gr=Math.max(gr,Math.abs(S[i].y-S[i-1].y)/ds)}
   const t=(len/1000).toFixed(2).replace('.',',')+' km'+(gr?' · pente '+Math.round(gr*100)+' %':'')+' · '+(p.ok?fmtk(p.cost):(p.why||'impossible'));
   pill(UI.lp.x,UI.lp.y-58,t,"700 12.5px Barlow,sans-serif",p.ok?'rgba(30,22,14,.82)':'rgba(170,45,30,.9)','#fff')}}}

/* ---------- Mini Metro (suite) : tirer le bout d'une ligne pour la prolonger, ou revenir en arrière pour retirer l'arrêt du bout ---------- */
function lineKind(l){if(!l.bus)return'rail';const s=RD.stops.get(l.stops[0]);return s&&s.m==='eau'?'eau':s&&s.m==='metro'?'metro':'route'}
function lineHandles(){/* beaucoup de lignes : seulement celle qui est choisie, sinon les bouts se mélangent */const sel=UI.sel&&UI.sel.k==='line'?UI.sel.o:null,LL=sel?[sel]:G.lines.length>4?[]:G.lines;const out=[];for(const l of LL){if(l.stops.length<2)continue;for(const end of['head','tail']){const i=end==='head'?0:l.stops.length-1,j=end==='head'?1:l.stops.length-2;
  const p=stopScreen(l.stops[i]),q=stopScreen(l.stops[j]);if(!p||!q)continue;let dx=p.x-q.x,dy=p.y-q.y;const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;
  // plusieurs lignes au même bout : on décale un peu les poignées
  const k=out.filter(h=>Math.hypot(h.px-p.x,h.py-p.y)<4).length;out.push({line:l,end,x:p.x+dx*28-dy*k*14,y:p.y+dy*28+dx*k*14,px:p.x,py:p.y,dx,dy})}}return out}
{const glc=document.getElementById('gl');
 glc.addEventListener('pointerdown',e=>{if(!playing||UI.tool!=='lines'||UI.lpick||LD.on)return;if(e.pointerType==='mouse'&&e.button!==0)return;E.camUpdate();
  let best=null,bd=22;for(const h of lineHandles()){const d=Math.hypot(h.x-e.clientX,h.y-e.clientY);if(d<bd){bd=d;best=h}}if(!best)return;
  e.stopImmediatePropagation();e.preventDefault();glc.setPointerCapture(e.pointerId);
  Object.assign(LD,{on:true,pid:e.pointerId,ids:best.line.stops.slice(),kind:lineKind(best.line),x:e.clientX,y:e.clientY,ext:{line:best.line,end:best.end}});vib(10)},true);
 // le déplacement et le relâchement d'un prolongement passent avant ceux de la création de ligne
 glc.addEventListener('pointermove',e=>{if(!LD.on||!LD.ext||e.pointerId!==LD.pid)return;e.stopImmediatePropagation();LD.x=e.clientX;LD.y=e.clientY;
  const s=stopNear(e.clientX,e.clientY,LD.kind);if(!s)return;const ids=LD.ids,head=LD.ext.end==='head',endId=head?ids[0]:ids[ids.length-1],prev=head?ids[1]:ids[ids.length-2];
  if(s.id===endId)return;if(s.id===prev&&ids.length>2){head?ids.shift():ids.pop();vib(6);return}
  if(!ids.includes(s.id)){head?ids.unshift(s.id):ids.push(s.id);vib(8);sfx('click')}},true);
 glc.addEventListener('pointerup',e=>{if(!LD.on||!LD.ext||e.pointerId!==LD.pid)return;e.stopImmediatePropagation();const{line}=LD.ext,ids=LD.ids.slice();LD.on=false;LD.ext=null;LD.ids=[];
  if(ids.join()===line.stops.join())return;const added=ids.filter(id=>!line.stops.includes(id)).length,removed=line.stops.filter(id=>!ids.includes(id)).length;
  LIG.change(line,ids,line.via);
  sfx('build');toast(line.name+(added?' prolongée (+'+added+' arrêt'+(added>1?'s':'')+')':'')+(removed?(added?', ':' ')+'raccourcie (−'+removed+')':''),'good');UI.ver++;save();
  if(UI.panelFn===linesPanel||UI.panelFn===linePanel)openPanel(UI.panelFn)},true);
 glc.addEventListener('pointercancel',e=>{if(LD.on&&LD.ext&&e.pointerId===LD.pid){LD.on=false;LD.ext=null;LD.ids=[]}},true)}
{const _d=drawOverlay;drawOverlay=function(dt){_d(dt);if(UI.tool!=='lines'||UI.lpick)return;const d=E.dpr;oc.setTransform(d,0,0,d,0,0);
  // les poignées au bout des lignes (le « T » de Mini Metro)
  for(const h of lineHandles()){if(LD.on&&LD.ext&&LD.ext.line===h.line&&LD.ext.end===h.end)continue;oc.lineCap='round';for(const[c,w]of[['#23302b',9],['#fbf6ea',7],[h.line.color,4.5]]){oc.strokeStyle=c;oc.lineWidth=w;oc.beginPath();oc.moveTo(h.px+h.dx*15,h.py+h.dy*15);oc.lineTo(h.x,h.y);oc.stroke()}
   /* un bouton rond avec un plus : tire-le pour prolonger la ligne */oc.lineWidth=2;oc.strokeStyle='#23302b';oc.fillStyle=h.line.color;oc.beginPath();oc.arc(h.x,h.y,9,0,7);oc.fill();oc.stroke();oc.strokeStyle='#fff';oc.lineWidth=2.4;oc.beginPath();oc.moveTo(h.x-4,h.y);oc.lineTo(h.x+4,h.y);oc.moveTo(h.x,h.y-4);oc.lineTo(h.x,h.y+4);oc.stroke()}
  // prolongement en cours : la ligne entière, le bout suit le doigt
  if(LD.on&&LD.ext){const pts=LD.ids.map(stopScreen).filter(Boolean),col=LD.ext.line.color;if(LD.ext.end==='head')pts.reverse();
   oc.lineCap='round';oc.lineJoin='round';oc.strokeStyle='rgba(255,255,255,.9)';oc.lineWidth=9;oc.beginPath();pts.forEach((p,i)=>i?oc.lineTo(p.x,p.y):oc.moveTo(p.x,p.y));oc.lineTo(LD.x,LD.y);oc.stroke();
   oc.strokeStyle=col;oc.lineWidth=5;oc.beginPath();pts.forEach((p,i)=>i?oc.lineTo(p.x,p.y):oc.moveTo(p.x,p.y));oc.lineTo(LD.x,LD.y);oc.stroke()}}}
{const _h2=hint;hint=function(){_h2();if(UI.tool==='lines'&&!UI.lpick&&G.lines.length){const h=$('hint'),t='Glisse d’un arrêt à l’autre pour une nouvelle ligne · tire le bouton « + » au bout d’une ligne pour la prolonger';if(UI.lastHint!==t){UI.lastHint=t;h.innerHTML=t;h.classList.remove('fade');clearTimeout(UI.hintT);UI.hintT=setTimeout(()=>h.classList.add('fade'),6000)}}}}
// garde-fou : les « +€ » flottants ne s'accumulent jamais (vitesse 8×, appli en arrière-plan…)
{const _s=step;step=function(h){_s(h);if(G.pops.length>60)G.pops.splice(0,G.pops.length-60)}}
