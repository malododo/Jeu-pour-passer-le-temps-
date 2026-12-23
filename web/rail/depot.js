/* ---------- Dépôts de bus et de trains ----------
   Un dépôt posé dans une ville réduit de 25 % l'entretien des véhicules des lignes qui la desservent
   (et ils vieillissent moins vite). On le pose d'un toucher, il remplace les maisons sous son emprise. */
const DEPOT={bus:{n:'Dépôt de bus',cost:25000,w:34,l:24,lv:1},rail:{n:'Dépôt de trains',cost:60000,w:46,l:26,lv:2}};
{const _bm=buildModels;buildModels=function(){_bm();const T=C('#ffffff',1),RB=C('#b5553f'),DK=C('#2f3338'),WH=C('#f4efe2'),GL=C('#8fd0f5'),GR=C('#6f7a63'),RF=C('#5f6670');
  const rb=(g,x,y,z,w,h,d,r,c)=>roundBox(g,x,y,z,w,h,d,r,c);MOD.depot={};
  // dépôt de bus : grande halle à trois travées, portes sur l'avant, petit bureau
  let g=new Geo();rb(g,0,0,0,30,7.5,18,.9,C('#e7d6b8'));for(let k=-1;k<=1;k++){g.cyl(new Float32Array([1,0,0,0,0,0,1,0,0,-1,0,0,k*10,7.4,-8.8,1]),0,0,0,4.95,4.95,17.6,14,RB)}
  for(let k=-1;k<=1;k++){rb(g,k*10,.1,9.02,7,5.4,.3,.6,DK);rb(g,k*10,5.6,9.05,7.4,.5,.25,.2,WH);for(let s=0;s<4;s++)rb(g,k*10,1.2+s*1.15,9.2,6.6,.12,.08,.04,C('#4a4f57'))}
  rb(g,-19,0,-3,8,5,10,.8,WH);rb(g,-19,5,-3,8.6,.6,10.6,.3,RF);for(const z of[-6,-2,2])rb(g,-23.05,2.2,z,.2,1.4,1.4,.3,GL);rb(g,-14.6,6.1,0,.4,1.6,5,.3,C('#e0552b'));
  rb(g,0,0,14,34,.12,9,.3,C('#7d7f84'));MOD.depot.bus=E.mesh(g);
  // dépôt de trains (remise) : halle voûtée sur deux voies, haute cheminée
  g=new Geo();rb(g,0,0,0,40,8,22,.9,C('#c98a62'));g.cyl(new Float32Array([0,-1,0,0,1,0,0,0,0,0,1,0,-20.4,8,0,1]),0,0,0,10.6,10.6,40.8,16,RF);
  for(const z of[-5.5,5.5]){rb(g,20.05,.1,z,.3,6.8,8,.9,DK);rb(g,20.2,6.9,z,.25,.5,8.6,.2,WH);rb(g,24,.05,z,8,.25,3.2,.1,C('#8a7a66'))}
  for(let x=-16;x<=16;x+=6.4)for(const s of[-1,1])rb(g,x,3.2,s*11.05,3,2.6,.2,.5,GL);g.cyl(null,-14,0,-8,1.1,.8,19,10,C('#9a4b38'));g.cyl(null,-14,19,-8,1.25,1.25,.8,10,DK);
  MOD.depot.rail=E.mesh(g)}}

window.__depots=()=>G.depots||[];
function depotsOf(t){return(G.depots||[]).filter(d=>d.town===t.ti)}
function depotRect(d){const c=Math.cos(d.ang),s=Math.sin(d.ang),D=DEPOT[d.kind],pts=[];if(W.gv>=7){const Z=d.kind==='rail'?[-15,19]:[-13,17];for(let i=0;i<=8;i++)for(let j=0;j<=6;j++){const u=(i/8-.5)*(D.w+2),v=Z[0]+(Z[1]-Z[0])*j/6;pts.push({x:d.x+c*u-s*v,z:d.z+s*u+c*v})}return pts}for(let u=-D.w/2;u<=D.w/2;u+=6)for(let v=-D.l/2;v<=D.l/2+8;v+=6)pts.push({x:d.x+c*u-s*v,z:d.z+s*u+c*v});return pts}
function depotCheck(x,z,kind){const D=DEPOT[kind];let t=null,bd=1e9;for(const o of W.towns){const dd=Math.hypot(o.x-x,o.z-z);if(dd<o.Rs*1.15&&dd<bd){bd=dd;t=o}}if(!t)return{why:'Un dépôt se construit dans une ville'};
 if((G.depots||[]).some(d=>Math.hypot(d.x-x,d.z-z)<70))return{why:'Trop près d’un autre dépôt'};
 const near=RD.snap(x,z,60);if(!near)return{why:'Place-le près d’une rue'};
 const a=Math.atan2(near.z-z,near.x-x)-Math.PI/2;/* la cour s'arrête au bord du trottoir, jamais dans la rue */if(W.gv>=7){const e=(kind==='rail'?19:17)+7.5;x=near.x+Math.sin(a)*e;z=near.z-Math.cos(a)*e;for(const p of depotRect({x,z,ang:a,kind}))if(RD.snap(p.x,p.z,5.5))return{why:'Une rue traverse l’emplacement'};for(const m of W.marks||[]){if(Math.abs(m.x-x)>70||Math.abs(m.z-z)>70)continue;const R=Math.max(11,(m.r||14)*.8);if(depotRect({x,z,ang:a,kind}).some(p=>Math.hypot(p.x-m.x,p.z-m.z)<R))return{why:'Trop près d’un monument'}}}let h0=1e9,h1=-1e9;for(const p of depotRect({x,z,ang:a,kind})){const h=W.h0At(p.x,p.z);if(h<1)return{why:'Impossible sur l’eau'};h0=Math.min(h0,h);h1=Math.max(h1,h)}
 if(h1-h0>(W.gv>=7?3:6))return{why:'Terrain trop en pente'};if(inStation(x,z,D.w/2+4))return{why:'Chevauche une gare'};return{t,ang:a,h:W.gv>=7?h1+.1:h0,x,z}}
function depotTap(sx,sy){const kind=UI.depk||'bus',D=DEPOT[kind];if(G.lvl<D.lv)return toast('Débloqué au niveau '+D.lv,'bad');const w=pick(sx,sy);if(!w)return;const ck=depotCheck(w[0],w[2],kind);if(ck.why)return toast(ck.why,'bad');
 if(G.money<D.cost)return toast('Fonds insuffisants ('+fmt(D.cost)+')','bad');
 const d={id:G.nid++,kind,x:ck.x,z:ck.z,ang:ck.ang,town:ck.t.ti,y:ck.h};G.depots=G.depots||[];G.depots.push(d);
 if(blockTownNear(depotRect(d),W.gv>=7?12:9))TK.townDirty=true;spend(D.cost);sfx('build');vib(12);G.pops.push({x:d.x,y:ck.h+14,z:d.z,t:'−'+fmt(D.cost),c:'#ffb59e',l:0});
 toast(D.n+' de '+ck.t.name+' construit : −25 % d’entretien pour les lignes qui desservent la ville','good');UI.ver++;save()}
/* l'économie : 25 % de l'entretien remboursé chaque mois pour les véhicules concernés */
function depotRebate(){if(!G.depots||!G.depots.length)return;const rm=DIFF[G.diff??1].run;let tot=0;
 const has=(line,kind)=>line.stops.some(id=>{const s=anyStop(id);return s&&s.towns&&s.towns.some(k=>G.depots.some(d=>d.kind===kind&&d.town===k))});
 for(const l of G.lines){const kind=l.bus?'bus':'rail';if(lineMode(l)!=='route'&&l.bus)continue;if(!has(l,kind))continue;
  for(const v of(l.bus?G.buses:G.trains)){if(v.line!==l.id)continue;const r=(l.bus?RVEHI[v.v].run:consInfo(v.cons).run)/12*rm*ageF(v)*.25;tot+=r;v.py+=r}}
 if(tot>0){G.money+=tot;if(G.yr)G.yr.cost=Math.max(0,(G.yr.cost||0)-tot)}}
{const _mt=monthTick;monthTick=function(){_mt.apply(this,arguments);try{depotRebate()}catch(e){console.error(e)}}}
{const _so=sceneObjs;sceneObjs=function(){const o=_so();if(MOD.depot)for(const d of G.depots||[]){if(Math.hypot(d.x-E.cam.tx,d.z-E.cam.tz)>4000)continue;
  if(!d.M)d.M=M4.trs(d.x,d.y-.2,d.z,-d.ang,1,1,1);o.push({m:W.gv>=7&&typeof DEP11!=='undefined'?DEP11.de(d.kind,year()):MOD.depot[d.kind],M:d.M,shadow:true,cull:[d.x,d.y,d.z,40]})}return o}}
{const _r=restore;restore=function(d){const x=_r.apply(this,arguments);for(const dp of G.depots||[]){dp.M=null;blockTownNear(depotRect(dp),W.gv>=7?12:9)}TK.townDirty=true;return x}}
function depotPanel(d){const D=DEPOT[d.kind],t=W.towns[d.town];
 setPanel(head(D.n+' · '+(t?t.name:''))+'<p class="sub">Les véhicules des lignes qui desservent '+esc(t?t.name:'la ville')+' coûtent 25 % de moins à entretenir.</p><div class="acts"><button class="btn alt" data-a="depdel" data-v="'+d.id+'">Démolir (sans remboursement)</button></div>')}
{const _ot=onTap;onTap=function(sx,sy){if(UI.tool==='depot')return depotTap(sx,sy);
  if((UI.tool==='explore'||UI.tool==='demolish')&&G.depots&&G.depots.length){const w=pick(sx,sy);const d=w&&G.depots.find(q=>Math.hypot(q.x-w[0],q.z-w[2])<Math.max(DEPOT[q.kind].w,DEPOT[q.kind].l)*.55);if(d){UI.sel={k:'depot',o:d};openPanel(()=>depotPanel(d));return}}
  return _ot(sx,sy)}}
