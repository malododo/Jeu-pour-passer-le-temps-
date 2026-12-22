/* Arrêts de bus selon l'époque + pôles d'échanges (gare + bus) */
// modèles : 0 = poteau et banc (avant 1925), 1 = abri en bois (1925-1965), MOD.stop = abribus vitré (après)
{const _bm=buildModels;buildModels=function(){_bm();if(typeof roundBox!=='function')return;
 const PV=C('#e8dcc0'),DK=C('#3d4248'),BL=C('#2f6fb5'),WH=C('#fbf8f0'),WD=C('#b97a45'),GR=C('#2e6b4f'),RF=C('#8a4b3a'),LP=C('#fff2b3'),YE=C('#f2c14e');
 const sign=(g,x,z,h)=>{g.cyl(null,x,0,z,.08,.08,h,8,DK);g.cyl(new Float32Array([1,0,0,0,0,0,1,0,0,-1,0,0,x,h-.05,z,1]),0,0,0,.45,.45,.08,16,BL);g.cyl(new Float32Array([1,0,0,0,0,0,1,0,0,-1,0,0,x,h-.05,z+.05,1]),0,0,0,.32,.32,.04,16,WH)};
 const lamp=(g,x,z)=>{g.cyl(null,x,0,z,.1,.08,4.4,8,DK);g.ball(null,x,4.5,z,.34,LP,8);roundBox(g,x,4.75,z,.6,.12,.6,.05,DK)};
 const bench=(g,x,z)=>{roundBox(g,x,.45,z,2.2,.14,.5,.06,WD);roundBox(g,x,.85,z-.25,2.2,.4,.08,.04,WD);for(const s of[-1,1])roundBox(g,x+s*.9,0,z,.12,.45,.45,.03,DK)};
 let g=new Geo();roundBox(g,0,-.1,-.8,4.2,.2,2.2,.1,PV);sign(g,1.6,.3,3);bench(g,-.6,-1.2);lamp(g,-1.9,.2);MOD.stop0=E.mesh(g);
 g=new Geo();roundBox(g,0,-.1,-.75,5.6,.2,2.6,.1,PV);for(const x of[-2.2,2.2])for(const z of[-1.6,-.1])g.cyl(null,x,0,z,.1,.1,2.6,8,GR);
 roundBox(g,0,-.0,-1.7,4.6,2.4,.14,.05,WD);for(const x of[-2.2,2.2])roundBox(g,x,0,-.9,.12,2.4,1.4,.04,WD);if(window.TOON_ROOF)addGeo(g,window.TOON_ROOF,0,2.55,-.85,5.4,1.1,2.6,0,RF);else roundBox(g,0,2.55,-.85,5.4,.3,2.6,.1,RF);
 bench(g,0,-1.3);sign(g,2.9,.4,3.1);MOD.stop1=E.mesh(g);
 // pôle d'échanges : quai bus, deux abris, totem, lampadaires, marquage, arbres
 const hub=modern=>{const g=new Geo();roundBox(g,0,-.12,0,16,.22,8,.15,C('#d6cdb8'));roundBox(g,0,-.1,-3.9,16,.3,.35,.05,C('#bdb4a2'));
  for(let x=-6;x<=6;x+=1.5)roundBox(g,x,.13,-2.6,.9,.02,.18,.02,YE);roundBox(g,0,.13,-2.6,13,.02,.12,.02,YE);
  for(const x of[-4.2,3.2]){for(const xx of[-2,2])for(const z of[.6,2.2])g.cyl(null,x+xx,0,z,.08,.08,2.7,8,modern?C('#8a949c'):GR);
   roundBox(g,x,2.7,1.4,4.8,.3,2.4,.12,modern?C('#e9edf0'):RF);roundBox(g,x,.1,2.5,4.2,2.3,.1,.04,modern?C('#a9dcf5'):WD);bench(g,x,2)}
  g.cyl(null,7,0,1.2,.25,.25,3.6,10,BL);roundBox(g,7,1.2,.95,.9,2,.1,.05,WH);g.ball(null,7,3.7,1.2,.32,YE,8);
  lamp(g,-7.4,-2.6);lamp(g,.0,-2.6);lamp(g,7.4,-2.6);for(const x of[-7,7])g.ball(null,x,2.4,3.4,1.5,C('#5e8c3e'),8);for(const x of[-7,7])g.cyl(null,x,0,3.4,.18,.15,1.6,6,C('#7a5535'));
  return E.mesh(g)};
 MOD.hub0=hub(false);MOD.hub1=hub(true)}}
// arrêts : modèle selon l'année (même emplacement que l'abribus d'origine)
{const _sm=stopMats;stopMats=function(){_sm();if(!MOD.stop0)return;const y=year(),era=y<1925?0:y<1965?1:2;if(era===2){E.inst(MOD.stop0,1);E.inst(MOD.stop1,1);E.flush(MOD.stop0);E.flush(MOD.stop1);return}
 const tgt=era===0?MOD.stop0:MOD.stop1,src=MOD.stop,n=src.ic;E.inst(tgt,Math.max(1,n));if(n&&src.im){tgt.im.array.set(src.im.array.subarray(0,n*16));tgt.icA.array.set(src.icA.array.subarray(0,n*4))}else if(n&&src.idata){tgt.idata.set(src.idata.subarray(0,n*20))}tgt.ic=n;E.flush(tgt);src.ic=0;E.flush(src);
 const o=era===0?MOD.stop1:MOD.stop0;E.inst(o,1);E.flush(o)}}
/* pôles d'échanges : une gare desservie et un arrêt de bus desservi à moins de 170 m */
const PL={poles:null,stops:new Set()};
function poleScan(){const first=!PL.poles,old=PL.poles||{},nw={};if(!TK||!TK.sts)return;
 for(const st of TK.sts.values()){const half=VQ.demi(st),bz=half+6.8+7+10,ca=Math.cos(st.ang),sa=Math.sin(st.ang),px=st.x-sa*bz,pz=st.z+ca*bz;
  let best=null,bd=170;for(const s of RD.stops.values()){if(s.m||!s.served)continue;const d=Math.hypot(s.x-px,s.z-pz);if(d<bd){bd=d;best=s}}
  const srv=G.lines.some(l=>!l.bus&&l.stops.includes(st.id));if(best&&srv)nw[st.id]=best.id}
 if(!first)for(const k in nw)if(!old[k]){const st=TK.sts.get(+k);if(st&&typeof showFeed==='function'&&G.started)showFeed('🔁 Pôle d’échanges créé à '+deN(st.name)+' : bus et trains se correspondent, +20 % de voyageurs et de recettes')}
 PL.poles=nw;PL.stops=new Set(Object.values(nw));poleMesh()}
function isPole(st){if(!st||!PL.poles)return false;return st.bus?PL.stops.has(st.id):!!PL.poles[st.id]}
function poleMesh(){const y=year();for(const st of TK.sts.values()){const on=PL.poles&&PL.poles[st.id];if(!on){st.hubM=null;continue}
  const half=VQ.demi(st),bz=half+6.8+7+10,u=(st.style===2?30:20)+9.5,ca=Math.cos(st.ang),sa=Math.sin(st.ang),W2=(a,b)=>[st.x+ca*a-sa*b,st.z+sa*a+ca*b];
  const[x,z]=W2(u,bz+.5);st.hubM=M4.trs(x,(st.y||W.hAt(x,z))-.1,z,-st.ang+Math.PI,1,1,1);st.hubMod=y>=1960?'hub1':'hub0';
  if(!st.hubB){st.hubB=1;const P=[];for(let a=-9;a<=9;a+=4.5)for(let b=-5;b<=5;b+=5){const q=W2(u+a,bz+.5+b);P.push({x:q[0],z:q[1]})}if(blockTownNear(P,6))TK.townDirty=true;if(clearTreesNear(P,6))TK.treesDirty=true}}}
{const _so=sceneObjs;sceneObjs=function(){const o=_so();if(MOD.stop0)o.push({m:MOD.stop0,shadow:true},{m:MOD.stop1,shadow:true});
 if(MOD.hub0&&PL.poles)for(const st of TK.sts.values())if(st.hubM&&Math.hypot(st.x-E.cam.tx,st.z-E.cam.tz)<3500)o.push({m:MOD[st.hubMod],M:st.hubM,shadow:true,cull:[st.x,st.y||0,st.z,90]});return o}}
// bonus : +20 % de voyageurs produits et de recettes
{const _ac=addCargo;addCargo=function(st,c,p){_ac(st,c,c==='pax'&&isPole(st)?p*1.2:p)}}
{const _rm=revMult;revMult=function(st,rail){return _rm(st,rail)*(isPole(st)?1.2:1)}}
{const _nw=newWorld;newWorld=function(...a){PL.poles=null;return _nw(...a)}}
{const _mt=monthTick;monthTick=function(){_mt();try{poleScan()}catch(e){console.error(e)}}}
{const _rs=restore;restore=function(...a){PL.poles=null;const r=_rs(...a);setTimeout(()=>{try{poleScan()}catch(e){console.error(e)}},0);return r}}
// panneau de la gare : mention du pôle
{const _sp=stationPanel;stationPanel=function(){_sp();const o=UI.sel&&UI.sel.o;if(!o)return;const p=document.querySelector('#panel .sub');if(!p||document.querySelector('#panel .pole'))return;
 const d=document.createElement('p');d.className='sub pole';d.innerHTML=isPole(o)?'🔁 <b>Pôle d’échanges</b> : +20 % de voyageurs et de recettes':'Astuce : une ligne de bus avec un arrêt près du parvis crée un <b>pôle d’échanges</b> (+20 %).';p.after(d)}}
/* route d'accès : une gare neuve est reliée à la rue la plus proche (devant le parvis) */
function stationAccess(st,charge){try{const half=VQ.demi(st),[fx,fz]=stFront(st,false);
 if(RD.near(fx,fz,14))return 0;let b=null;const s=RD.snap(fx,fz,420);if(s&&s.i>0&&s.i<s.e.pts.length-1)b={kind:'edge',e:s.e,i:s.i,x:s.x,z:s.z};else{const n=roadSnap(fx,fz,420);if(n.kind)b=n}
 if(!b)return 0;const p=planRoad({x:fx,z:fz},b);if(!p.ok||p.cost>90000||(charge&&G.money<p.cost))return 0;applyRoad(p);if(charge)spend(p.cost);return p.cost}catch(e){console.error(e);return 0}}
{const _lg=linkGo;linkGo=function(){const L=lkState(),P=L.plan,neu=P&&P.mode!=='bus'&&P.temp?P.temp.slice():[];const r=_lg.apply(this,arguments);let c=0;for(const s of neu)if(TK.sts.has(s.id))c+=stationAccess(s,true);if(c)toast('Gare reliée à la ville par une route ('+fmt(c)+')');return r}}
/* vue lointaine : les voies du joueur restent lisibles (trait fin sous les étiquettes) */
window.preOverlay=function(){const far=E.cam.dist;if(far<=750||!TK.segs.size)return;const a=Math.min(1,(far-750)/500);oc.lineCap='round';oc.lineJoin='round';
 const st=far>3000?6:3;for(const pass of[0,1]){oc.strokeStyle=pass?'rgba(92,64,44,'+(.95*a)+')':'rgba(255,248,230,'+(.55*a)+')';oc.lineWidth=pass?(far>3000?1.6:2.2):(far>3000?3.2:4.2);
  for(const sg of TK.segs.values()){const S=sg.sm;if(!S||S.length<2)continue;oc.beginPath();let on=false;for(let i=0;i<S.length+st-1;i+=st){const q=S[Math.min(i,S.length-1)],p=E.proj(q.x,q.y+1,q.z);if(!p){on=false;continue}if(on)oc.lineTo(p.x,p.y);else{oc.moveTo(p.x,p.y);on=true}}oc.stroke()}}};
/* règle : une gare donne sur une rue. Le parvis se tourne tout seul vers la rue la plus proche ;
   s'il n'y a aucune route à moins de 400 m, la gare est refusée. */
function stFront(st,flip){if(st.term&&W.gv>=7){const u=(st.len/2+42)*(flip?-1:1);return[st.x+Math.cos(st.ang)*u,st.z+Math.sin(st.ang)*u]}const half=VQ.demi(st),bz=half+6.8+7+14.5,a=st.ang+(flip?Math.PI:0),ca=Math.cos(a),sa=Math.sin(a);return[st.x-sa*bz,st.z+ca*bz]}
function roadDist(x,z,R){const s=RD.snap(x,z,R);let d=s?Math.hypot(s.x-x,s.z-z):1e9;for(const n of RD.nodes){if(n.dead)continue;const q=Math.hypot(n.x-x,n.z-z);if(q<d&&n.e.some(id=>RD.edges[id]&&!RD.edges[id].dead))d=q}return d}
{const _sc=stationCheck;stationCheck=function(st){const why=_sc(st);if(why||st._acc)return why;if(st.term&&W.gv>=7){const[x,z]=stFront(st,false),d=roadDist(x,z,450);st._acc=d;return d>420?'Une gare doit donner sur une rue : aucune route à moins de 400 m':''}
 const[ax,az]=stFront(st,false),[bx,bz]=stFront(st,true),da=roadDist(ax,az,450),db=roadDist(bx,bz,450);
 if(db+6<da){const a0=st.ang;st.ang=a0+Math.PI;const w2=_sc(st);if(w2){st.ang=a0}else{st._acc=db;return ''}}
 st._acc=Math.min(da,db);if(Math.min(da,db)>420)return 'Une gare doit donner sur une rue : aucune route à moins de 400 m';return why}}
/* gare terminus : heurtoirs au bout des voies et bâtiment voyageurs en tête de quai */
{const _sg=stationGeo;stationGeo=function(n,len,style,vid,yr){const g=_sg(n,len,style,vid,yr);if(!window.__stTerm||typeof roundBox!=='function')return g;
 const half=VQ.demi(n),x0=len/2,WC=C(['#efe3c6','#e8d6b4','#ddd5c6'][style%3]),RC=C(['#5b636c','#2e6b4f','#8a4b3a'][(vid||0)%3]),WH=C('#fbf8f0'),GL=C('#8fd0f5'),RD2=C('#d9412b'),DK=C('#2b2f36'),YE=C('#f2c14e');
 for(let k=0;k<n;k++){const z=VQ.v(n,k);roundBox(g,x0-2.2,-.2,z,1.4,1.5,3.2,.3,DK);roundBox(g,x0-2.8,.7,z,.4,.7,2.6,.15,RD2);for(const s of[-1,1])g.ball(null,x0-3.05,1.05,z+s*.8,.28,YE,8)}
 const bw=2*half+18,bx=x0+9.5,H=style>=1?11:8;roundBox(g,bx,-.3,0,16,H,bw,.8,WC);roundBox(g,bx,H-.6,0,16.8,.8,bw+.8,.3,WH);
 if(window.TOON_ROOF)addGeo(g,window.TOON_ROOF,bx,H,0,bw+.6,3.6,16.6,Math.PI/2,RC);
 const nw=Math.max(2,Math.floor(bw/5));for(let i=0;i<nw;i++){const z=-bw/2+(i+.5)*bw/nw;roundBox(g,bx-8.05,1.2,z,.15,3.8,2.4,.6,WH);roundBox(g,bx-8.15,1.4,z,.1,3.3,1.9,.5,GL);if(H>9){roundBox(g,bx-8.05,6.2,z,.15,2.6,2,.5,WH);roundBox(g,bx-8.15,6.4,z,.1,2.2,1.6,.4,GL)}}
 g.cyl(new Float32Array([0,0,1,0,0,1,0,0,-1,0,0,0,bx+8.1,H-2.6,0,1]),0,0,0,1.6,1.6,.25,20,WH);g.cyl(new Float32Array([0,0,1,0,0,1,0,0,-1,0,0,0,bx+8.2,H-2.6,0,1]),0,0,0,1.85,1.85,.2,20,YE);
 roundBox(g,bx+8.3,-.3,0,4,.7,bw*.6,.3,C('#d8ccb0'));return g}}
/* terrain retouché (gare, aplanissement) : les tuiles de routes concernées sont refaites à la bonne hauteur */
{const _rt=W.refreshTerrain;if(_rt)W.refreshTerrain=function(i0,j0,i1,j1,...a){const r=_rt.call(this,i0,j0,i1,j1,...a);try{if(RD.tiles){const G=WD.G,TS=1000;if(!RD.dirtyT)RD.dirtyT=new Set();
 for(let x=Math.floor(i0*G/TS)-1;x<=Math.floor(i1*G/TS)+1;x++)for(let z=Math.floor(j0*G/TS)-1;z<=Math.floor(j1*G/TS)+1;z++)RD.dirtyT.add(x*4096+z);RD.needMesh=true}}catch(e){}return r}}
/* un bus qui ne trouve plus de chemin vers un arrêt (rue coupée par une voie…) passe au suivant au lieu de rester bloqué */
{const _bd=busDepart;busDepart=function(b){_bd(b);if(b.st==='nopath'&&/^Pas de route/.test(b.msg||'')){b.skip=(b.skip||0)+1;if(b.skip>=2){const l=lineGet(b.line);if(l&&l.stops.length>2){b.k=(b.k+1)%l.stops.length;b.skip=0;b.msg+=' · arrêt sauté'}}}else if(b.st==='run')b.skip=0}}
/* les grandes gares de Paris portent leurs vrais noms selon leur direction */
{const _sn=stationName;stationName=function(x,z){const t=W.towns.find(o=>o.tier===0);if(t&&Math.hypot(t.x-x,t.z-z)<t.Rs*1.35){
 const a=Math.atan2(-(z-t.z),x-t.x)*180/Math.PI,L=[[67.5,112.5,'Paris-Nord'],[22.5,67.5,'Paris-Est'],[-22.5,22.5,'Paris-Bercy'],[-67.5,-22.5,'Paris-Lyon'],[-112.5,-67.5,'Paris-Austerlitz'],[-157.5,-112.5,'Paris-Montparnasse'],[112.5,157.5,'Paris-Saint-Lazare']];
 let n='Paris-Invalides';for(const[a0,a1,nm]of L)if(a>=a0&&a<a1){n=nm;break}if(![...TK.sts.values()].some(s=>s.name===n))return n}return _sn(x,z)}}
