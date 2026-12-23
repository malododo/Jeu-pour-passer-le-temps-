/* ---------- Métro : stations souterraines dans les grandes villes (Paris dès 1900), rames invisibles sous terre ---------- */
'use strict';
RVEH.push(
 {id:'met1',n:'Rame Sprague-Thomson',y:1900,vmax:45,cap:520,len:44,p:220000,run:24000,mod:'metro1',m:'metro',desc:'Les rames vertes et rouges du métro parisien.'},
 {id:'met2',n:'Rame MP 59 sur pneus',y:1956,vmax:70,cap:640,len:76,p:480000,run:36000,mod:'metro1',m:'metro',desc:'Le métro sur pneus, silencieux et nerveux.'},
 {id:'met3',n:'Rame MF 77',y:1978,vmax:80,cap:720,len:76,p:620000,run:42000,mod:'metro1',m:'metro',desc:'Grande capacité pour les lignes chargées.'},
 {id:'met4',n:'Métro automatique',y:1998,vmax:80,cap:760,len:90,p:900000,run:50000,mod:'metro1',m:'metro',desc:'Sans conducteur, un train toutes les 90 secondes.'});
for(const v of RVEH)RVEHI[v.id]=v;
MOB_R.metro=[220,480];
const METRO_COST=150000;/* station + part du tunnel */
MODE_TXT.metro='Ligne de métro';
LTYPES.met={n:'Métro',i:'Ⓜ',f:.85,d:'Souterrain : rapide, très capacitaire, idéal pour les villes denses.'};
/* villes qui peuvent avoir un métro : Paris dès 1900, les grandes villes à partir de 1975 */
function metroTown(x,z){let t=null,bd=1e9;for(const o of W.towns){const d=Math.hypot(o.x-x,o.z-z)-townRad(o);if(d<bd){bd=d;t=o}}return bd<40?t:null}
function metroOK(t){const y=year();return t&&((t.tier===0&&y>=1900)||(t.tier<=1&&y>=1975))}
/* point d'accroche : une avenue (trottoirs larges) si possible, sinon la rue la plus proche */
function metroSnap(x,z){let best=null,bd=1e9;for(const e of RD.edges){if(e.cut||!e.on||!e.pts)continue;const pen=e.av?0:e.kind==='rue'?45:30;for(let i=1;i<e.pts.length-1;i++){const q=e.pts[i],d=Math.hypot(q.x-x,q.z-z);if(d>90)continue;if(d+pen<bd){bd=d+pen;best={e,i,s:e.cum[i],x:q.x,z:q.z}}}}return best}
function metroCheck(x,z){const t=metroTown(x,z);if(!t)return{why:'Le métro se construit dans une ville'};
 if(!metroOK(t))return{why:t.tier===0?'Le premier métro ouvre en 1900':t.tier<=1?'Métro possible dans '+t.name+' à partir de 1975':'Il faut une grande ville pour un métro'};
 const sn=metroSnap(x,z);if(!sn)return{why:'Place l’entrée du métro au bord d’une rue'};
 for(const s of RD.stops.values())if(s.m==='metro'&&Math.hypot(s.x-sn.x,s.z-sn.z)<260)return{why:'Une autre station est trop proche (260 m)'};
 return{t,sn}}
function placeMetro(ck){const{sn,t}=ck,e=sn.e,P=e.pts,a=P[Math.max(0,sn.i-1)],b=P[Math.min(P.length-1,sn.i+1)];
 let dx=b.x-a.x,dz=b.z-a.z;{const L=Math.hypot(dx,dz)||1;dx/=L;dz/=L}
 /* l'entrée est sur le trottoir, du côté où aucun immeuble ne gêne */const rw=e.av?5.4:e.kind==='rue'?3.6:3.1,n0=townCount(t);
 const inB=(x,z)=>{for(let k=0;k<n0;k++){if(t.blocked.has(k))continue;const S=t.slots[k];if(Math.abs(S.x-x)>25||Math.abs(S.z-z)>25)continue;const ddx=x-S.x,ddz=z-S.z,u=ddx*S.ux+ddz*S.uz,v=-ddx*S.uz+ddz*S.ux;if(Math.abs(u)<(S.hl||5)+2.6&&Math.abs(v)<(S.hw||4)+1.3)return true}return false};
 let x=sn.x-dz*(rw+.35),z=sn.z+dx*(rw+.35);for(const[sd,o]of[[1,rw+(e.av?1.3:.35)],[-1,rw+(e.av?1.3:.35)],[1,rw-1.1],[-1,rw-1.1]]){const xx=sn.x-dz*o*sd,zz=sn.z+dx*o*sd;if(!inB(xx,zz)){x=xx;z=zz;if(sd<0){dx=-dx;dz=-dz}break}}
 const used=new Set([...RD.stops.values()].filter(s=>s.m==='metro').map(s=>s.name)),tmp=[];let nm='';
 /* nom réel encore libre : on masque temporairement les noms déjà pris par d'autres stations de métro */
 for(const s of RD.stops.values())if(s.m==='metro'){const k=-1e6-tmp.length;RD.stops.set(k,{id:k,name:t.name+' · '+s.name.replace(/^.*· /,'')});tmp.push(k)}
 try{for(let tr=0;tr<6;tr++){const full=stopName(sn.x,sn.z),base=full.replace(/^.*· /,''),cand=t.tier!==0?t.name+' · '+base:base;nm=cand;if(!used.has(cand)&&!/ – |Nord$|Sud$|Est$|Ouest$/.test(base))break;const k=-2e6-tr;RD.stops.set(k,{id:k,name:full});tmp.push(k)}}finally{for(const k of tmp)RD.stops.delete(k)}if(used.has(nm))for(const suf of[' – Nord',' – Sud',' – Est',' – Ouest',' II',' III']){if(!used.has(nm+suf)){nm+=suf;break}}
 const st={id:G.nid++,bus:true,m:'metro',e:null,s:0,x,z,ang:Math.atan2(dz,dx),name:nm,cargo:{},served:false,towns:[],inds:[],n:1,y0:W.hAt(x,z)};
 RD.stops.set(st.id,st);stopCatch(st);return st}
{const _sc=stopCatch;stopCatch=function(st){if(st.m!=='metro')return _sc(st);st.towns=[];st.inds=[];W.towns.forEach((t,k)=>{if(Math.hypot(t.x-st.x,t.z-st.z)<townRad(t)+400)st.towns.push(k)})}}
/* tracé : tunnel droit à 22 m sous la surface */
const METRO_SMALL=new Set(['kiosque','statue','fontaine','jardin','jardin2','jardins','station_service','centre_co','ecole','poste','cinema','theatre','marche','halle','port','plage','marina','cimetiere','stade','chateau_eau','moulin']);
function metroRoute(A,B){const L=Math.hypot(B.x-A.x,B.z-A.z),n=Math.max(2,Math.ceil(L/20)),P=[];
 /* franchissement de la Seine en viaduc aérien (comme à Bir-Hakeim ou Austerlitz) : la rampe sort sur le quai, juste avant l'eau */
 const wet=[];for(let k=0;k<=n;k++){const t=k/n;wet.push(W.h0At(A.x+(B.x-A.x)*t,A.z+(B.z-A.z)*t)<0)}
 const dW=k=>{let d=1e9;for(let j=0;j<=n;j++)if(wet[j])d=Math.min(d,Math.abs(j-k)*L/n);return d};
 for(let k=0;k<=n;k++){const t=k/n,x=A.x+(B.x-A.x)*t,z=A.z+(B.z-A.z)*t,d=dW(k),g=W.hAt(x,z);const up=Math.max(0,Math.min(1,(70-d)/45));
  /* surface : niveau du quai au-dessus de l'eau ou du sol */const top=Math.max(g,W.h0At(x,z)<0?0:g)+9;P.push({x,z,y:up>0?(g-22)*(1-up)+top*up:g-22,air:up>.98,up})}
 /* un monument au bord du fleuve : la ligne passe sous la Seine au lieu de l'enjamber (comme la ligne 4) */
 if(P.some(q=>q.up>0&&W.marks.some(m=>!METRO_SMALL.has(m.type)&&Math.abs(m.x-q.x)<60&&Math.abs(m.z-q.z)<60&&Math.hypot(m.x-q.x,m.z-q.z)<50)))for(const q of P){q.y=Math.min(W.hAt(q.x,q.z),W.h0At(q.x,q.z))-22;q.air=false;q.up=0}
 return P}
/* modèles : bouche de métro (style Guimard : balustrade verte, deux candélabres, enseigne « Métropolitain ») et rame */
function metroKioskGeo(){const g=new Geo(),gr=C('#2f5a3e'),dk=C('#1f2a24'),am=C('#e8b23a'),st=C('#7d7a73'),wh=C('#efe6c8');
 g.box(null,0,.02,0,7.2,.12,3.2,st);/* trémie */g.box(null,.4,-.4,0,5.2,.5,2.2,dk);
 for(const s of[-1,1]){g.box(null,0,.12,s*1.5,6.6,1.05,.12,gr);g.box(null,-3.25,.12,s*.75,.12,1.05,1.5,gr)}
 for(const s of[-1,1]){g.cyl(null,-3.1,.12,s*1.5,.09,.07,3.4,6,gr);g.ball(null,-3.1,3.6,s*1.5,.28,am,8)}
 g.box(null,-3.1,2.8,0,.14,.55,3.2,gr);g.box(null,-3.05,2.86,0,.06,.4,2.6,wh);for(let i=0;i<g.p.length;i+=3){g.p[i]*=.7;g.p[i+2]*=.7}return g}
function metroTrainGeo(v){const g=new Geo(),L=v.len,gn=C('#3f6b4a'),rd=C('#8a2f25'),win=C('#2a3440');g.box(null,0,.3,0,L,3,2.5,v.id==='met1'?gn:C('#d9dcd6'));for(const s of[-1,1])g.box(null,0,1.9,s*1.26,L*.9,.9,.05,win);g.box(null,0,.3,0,L*.98,.5,2.55,v.id==='met1'?rd:C('#2c5ea8'));return g}
{const _bg=busGeo;busGeo=function(v){return v.m==='metro'?metroTrainGeo(v):_bg(v)}}
{const _bm=buildModels;buildModels=function(){_bm();MOD.metroK=E.mesh(metroKioskGeo());for(const v of RVEH)if(v.m==='metro'&&!(v.id in MOD.bus))MOD.bus[v.id]=()=>E.mesh(busGeo(v))}}
{const _sm=stopMats;stopMats=function(){_sm();if(!MOD.metroK)return;const ms=[...RD.stops.values()].filter(s=>s.m==='metro');E.inst(MOD.metroK,ms.length);for(const st of ms)E.put(MOD.metroK,M4.trs(st.x,W.hAt(st.x,st.z)+.05,st.z,-st.ang,1,1,1),1,1,1,1);E.flush(MOD.metroK)}}
/* surimpression : rames visibles en pointillés sur le tracé quand on regarde la ville */
function metroOverlay(oc,far){if(far>9000)return;for(const b of G.buses){const v=RVEHI[b.v];if(!v||v.m!=='metro'||!b.pos)continue;const[x,,z]=b.pos[0],p=E.proj(x,W.hAt(x,z)+2,z);if(!p||p.w>far*2.6+1800)continue;const l=G.lines.find(o=>o.id===b.line);
 oc.fillStyle='#fff';oc.beginPath();oc.roundRect?oc.roundRect(p.x-6,p.y-4,12,8,3):oc.rect(p.x-6,p.y-4,12,8);oc.fill();oc.fillStyle=l?l.color:'#2f5a3e';oc.beginPath();oc.roundRect?oc.roundRect(p.x-4.5,p.y-2.5,9,5,2):oc.rect(p.x-4.5,p.y-2.5,9,5);oc.fill()}}
{const _so=sceneObjs;sceneObjs=function(){const o=_so.apply(this,arguments);if(MOD.metroK)o.push({m:MOD.metroK,shadow:true});return o}}
/* ---------- bouton « Créer une ligne de métro » dans la fiche d'une ville ---------- */
function metroAutoLine(t){if(!metroOK(t))return toast(t.tier===0?'Le premier métro ouvre en 1900':'Métro possible dans les grandes villes à partir de 1975','bad');
 const k=G.lines.filter(l=>l.m==='metro'&&l.stops.some(id=>{const s=RD.stops.get(id);return s&&metroTown(s.x,s.z)===t})).length,a=(t.ang||0)+[0,Math.PI/2,Math.PI/4,-Math.PI/4][k%4]+(k>=4?.2:0);
 const R=townRad(t)*.78,n=t.tier===0?6:5,v=RVEH.filter(x=>x.m==='metro'&&x.y<=year()).pop();if(!v)return toast('Aucune rame disponible','bad');
 const plan=[];for(let i=0;i<n;i++){const u=-R+2*R*i/(n-1);let ok=null;for(const dv of[0,60,-60,120,-120]){const x=t.x+Math.cos(a)*u-Math.sin(a)*dv,z=t.z+Math.sin(a)*u+Math.cos(a)*dv;
   /* une station déjà là sert de correspondance */const ex=[...RD.stops.values()].find(s=>s.m==='metro'&&Math.hypot(s.x-x,s.z-z)<200);if(ex){ok={ex};break}
   const ck=metroCheck(x,z);if(!ck.why&&!plan.some(p=>p.ck&&Math.hypot(p.ck.sn.x-ck.sn.x,p.ck.sn.z-ck.sn.z)<260)){ok={ck};break}}if(ok&&!plan.some(p=>p.ex&&ok.ex&&p.ex===ok.ex))plan.push(ok)}
 if(plan.length<3)return toast('Pas assez de place pour une ligne de métro ici','bad');
 const cost=plan.filter(p=>p.ck).length*METRO_COST+v.p;if(G.money<cost)return toast('Il faut '+fmt(cost)+' pour cette ligne ('+plan.filter(p=>p.ck).length+' stations et une rame)','bad');
 const ids=plan.map(p=>p.ex?p.ex.id:placeMetro(p.ck).id);spend(plan.filter(p=>p.ck).length*METRO_COST,'stops');
 const nb=G.lines.filter(l=>l.m==='metro').length+1,line={id:G.nid++,name:'Métro '+nb,bus:true,m:'metro',color:['#f2c12e','#2a6fd6','#9a5bb5','#e0762b','#3aa56a','#d6457a'][(nb-1)%6],stops:ids};G.lines.push(line);
 for(const id of ids){const s=RD.stops.get(id);if(s)s.served=true}buyBus(line,v.id);if(plan.length>=5&&G.money>v.p*2)buyBus(line,v.id);
 sfx('build');vib([10,30,10]);toast(line.name+' ouverte : '+ids.length+' stations','good');UI.ver++;checkObj();save();UI.sel={k:'line',o:line};openPanel(linePanel)}
/* viaducs aériens du métro au-dessus de l'eau : tablier métallique, garde-corps et piliers */
const MVIA={key:'',m:null};
function metroViaductGeo(){const g=new Geo(),ir=C('#4b5a50'),ir2=C('#6d7d72'),st=C('#b9b0a0');let any=false;const seen=new Set();
 for(const l of G.lines){if(l.m!=='metro')continue;for(let i=0;i<l.stops.length-1;i++){const A=RD.stops.get(l.stops[i]),B=RD.stops.get(l.stops[i+1]);if(!A||!B)continue;const k=Math.min(A.id,B.id)+'-'+Math.max(A.id,B.id);if(seen.has(k))continue;seen.add(k);
  const P=metroRoute(A,B);for(let j=0;j<P.length-1;j++){const a=P[j],b=P[j+1],ga=W.hAt(a.x,a.z),gb=W.hAt(b.x,b.z);if(a.y<ga+.5||b.y<gb+.5)continue;any=true;
   const dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz)||1,nx=-dz/L*4,nz=dx/L*4;
   g.quad(null,[a.x+nx,a.y,a.z+nz],[b.x+nx,b.y,b.z+nz],[b.x-nx,b.y,b.z-nz],[a.x-nx,a.y,a.z-nz],ir);
   for(const s of[1,-1]){g.quad(null,[a.x+nx*s,a.y-1.4,a.z+nz*s],[b.x+nx*s,b.y-1.4,b.z+nz*s],[b.x+nx*s,b.y,b.z+nz*s],[a.x+nx*s,a.y,a.z+nz*s],ir);g.quad(null,[a.x+nx*s,a.y+1.1,a.z+nz*s],[b.x+nx*s,b.y+1.1,b.z+nz*s],[b.x+nx*s*1.02,b.y+1.25,b.z+nz*s*1.02],[a.x+nx*s*1.02,a.y+1.25,a.z+nz*s*1.02],ir2)}
   if(j%2===0&&a.air){const base=Math.min(ga,W.h0At(a.x,a.z))-2;for(const s of[.7,-.7])g.box(null,a.x+nx*s,base,a.z+nz*s,1.4,a.y-1.4-base,1.4,j%6===0?st:ir)}}}}
 return any?E.mesh(g):null}
{const _so2=sceneObjs;sceneObjs=function(){const o=_so2.apply(this,arguments);try{const key=G.lines.filter(l=>l.m==='metro').map(l=>l.stops.join('-')).join('|');if(key!==MVIA.key){MVIA.key=key;MVIA.m=key?metroViaductGeo():null}if(MVIA.m)o.push({m:MVIA.m,shadow:true})}catch(e){console.error(e)}return o}}
