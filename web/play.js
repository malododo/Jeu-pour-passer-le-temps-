/* ---------- Jouabilité, idées reprises des meilleurs jeux ----------
   1. Mini Metro : on crée une ligne en glissant le doigt d'un arrêt à l'autre (outil Lignes).
   2. Transport Fever : pendant le tracé d'une voie, la longueur, la pente et le prix s'affichent près du doigt. */
const LD={on:false,pid:null,ids:[],kind:null,x:0,y:0};
function stopScreen(id){const s=anyStop(id);if(!s)return null;const rail=TK.sts.has(id),y=rail?s.y+14:RD.y(s.x,s.z)+6;return E.proj(s.x,y,s.z)}
function stopNear(sx,sy,kind){let best=null,bd=30;const test=(s,k)=>{if(kind&&k!==kind)return;const p=stopScreen(s.id);if(!p)return;const d=Math.hypot(p.x-sx,p.y-sy);if(d<bd){bd=d;best={id:s.id,k}}};
 for(const s of TK.sts.values())test(s,'rail');for(const s of RD.stops.values())test(s,s.m==='eau'?'eau':s.m==='air'?'air':'route');return best}
{const glc=document.getElementById('gl');
 glc.addEventListener('pointerdown',e=>{if(!playing||UI.tool!=='lines'||UI.lpick||LD.on)return;if(e.pointerType==='mouse'&&e.button!==0)return;E.camUpdate();const s=stopNear(e.clientX,e.clientY);if(!s)return;
  e.stopImmediatePropagation();e.preventDefault();glc.setPointerCapture(e.pointerId);Object.assign(LD,{on:true,pid:e.pointerId,ids:[s.id],kind:s.k,x:e.clientX,y:e.clientY});vib(8)},true);
 glc.addEventListener('pointermove',e=>{if(!LD.on)return;if(e.pointerId!==LD.pid){LD.on=false;return}e.stopImmediatePropagation();LD.x=e.clientX;LD.y=e.clientY;
  const s=stopNear(e.clientX,e.clientY,LD.kind);if(!s)return;const last=LD.ids[LD.ids.length-1];
  if(s.id===last)return;if(LD.ids.length>1&&s.id===LD.ids[LD.ids.length-2]){LD.ids.pop();vib(4);return}// revenir en arrière retire l'arrêt
  if(!LD.ids.includes(s.id)){LD.ids.push(s.id);vib(8);sfx('click')}},true);
 const end=e=>{if(!LD.on||e.pointerId!==LD.pid)return;e.stopImmediatePropagation();LD.on=false;const ids=LD.ids.slice();LD.ids=[];
  if(ids.length<2){toast('Glisse jusqu’à un deuxième arrêt pour créer la ligne');return}
  const bus=LD.kind!=='rail',n=G.lines.filter(l=>!!l.bus===bus).length+1;
  const line={id:G.nid++,name:(bus?(LD.kind==='eau'?'Bateau ':LD.kind==='air'?'Vol ':'Bus '):'Ligne ')+n,bus,color:LINE_COLS[G.lines.length%LINE_COLS.length],stops:ids};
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
