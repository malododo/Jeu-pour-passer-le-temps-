/* Régions des nouvelles parties (carte 36 × 24 km) :
   - Île-de-France au nord-ouest (plaines, deux rivières, Paris),
   - Alpes à l'est (grands massifs, vallées, villages de chalets),
   - Côte d'Azur au sud-est (vraie mer, caps et baies, plages, ports, villes colorées),
   - Provence au sud-ouest (collines sèches, mas, pins). */
'use strict';
const REG={coast:null,alp:null};
function coastZ(x){return REG.coast?REG.coast(x):1e9}
/* 0 Île-de-France · 1 Alpes · 2 Côte d'Azur · 3 Provence */
function regionAt(x,z){if(!(W.gv>=6))return 0;const MW=WD.MW,MD=WD.MD;/* frontières ondulées, pas de lignes droites */const q2=W.nd?(W.nd(x/2400,z/2400)-.5)*2200+(W.nd(x/650+7,z/650+3)-.5)*560+(W.nd(x/260+3,z/260+11)-.5)*1100:0;/* découpe en 2D : avancées et enclaves */
 const n1=q2+Math.sin(z*.0013)*700+Math.sin(z*.0037+1.3)*380+Math.sin(z*.0091+.4)*150,n2=q2+Math.sin(x*.0014+.7)*650+Math.sin(x*.0041)*340+Math.sin(x*.0097+2.1)*140;
 if(x>MW*.3+n1&&z>coastZ(x)-3200+n2)return 2;if(x<MW*.34+n1&&z>MD*.68+n2)return 3;if(x>MW*.62+n1&&z<coastZ(x)-2500+n2)return 1;return 0}
function alpF(x,z){return W.gv>=6&&REG.alp?REG.alp(x,z):0}

function regionsTerrain(H,NX,NZ,G,seed,r){const MW=WD.MW,MD=WD.MD,nc=mkNoise(seed+31),nm=mkNoise(seed+32),nv=mkNoise(seed+33),nh=mkNoise(seed+34);
 const ph=r()*6.28;
 // littoral : grandes baies et caps (inspiré de la baie des Anges, du cap d'Antibes, du cap Ferrat)
 REG.coast=x=>MD*.79+620*Math.sin(x/2600+ph)+380*Math.sin(x/1100+ph*2.3)+520*(nc(x/2200,4.2)-.5)*2-260*Math.max(0,Math.sin(x/5200+ph*.7));
 // facteur montagne : nul en plaine, plein dans les Alpes, encore fort près de la mer à l'est (Alpes-Maritimes)
 REG.alp=(x,z)=>{const a=sstep(MW*.6,MW*.74,x+(nm(x/3000,z/3000)-.5)*2200),c=coastZ(x),near=1-sstep(c-4200,c-900,z);return a*(.45+.55*near)};
 const ridge=v=>1-Math.abs(v*2-1);
 for(let j=0;j<NZ;j++){const z=j*G;for(let i=0;i<NX;i++){const x=i*G,k=j*NX+i;let h=H[k];
   // Alpes
   const A=REG.alp(x,z);if(A>.01){const r1=ridge(nm(x/1700,z/1700)),r2=ridge(nm(x/640+11,z/640)),r3=ridge(nm(x/230+23,z/230));
    const m=Math.pow(r1,1.6)*.62+r2*r2*.28+r3*.1,vy=Math.abs(nv(x/3400,z/3400)-.5),vm=sstep(.012,.075,vy);/* réseau de vallées larges où passent routes, rails et villages */
    const base=Math.max(h,6)+A*55,pk=Math.pow(m,1.35);h=base+A*vm*(90+640*pk);/* sommets plus hauts et plus acérés */if(h>0&&H[k]<1&&A>.3)h=Math.max(h,2)}
   // Provence : collines sèches et douces
   if(x<MW*.36&&z>MD*.62){const p=sstep(MD*.62,MD*.74,z)*(1-sstep(MW*.3,MW*.36,x));h=h*(1-p*.4)+p*(14+40*ridge(nh(x/1500,z/1500))*ridge(nh(x/700+5,z/700)))}
   // mer et côte
   const c=coastZ(x),dz=z-c,sea=sstep(MW*.26,MW*.33,x);
   if(sea>0){if(dz>0){const d=Math.min(1,dz/900);h=h*(1-sea)+sea*(-(1.5+(nh(x/400,z/400)-.5)*3)*sstep(0,60,dz)-d*26)}
    else if(dz>-70){/* plage de sable ou rochers selon la côte */const t=(dz+70)/70,rocky=nh(x/900,7)>.62||REG.alp(x,z)>.5;h=h*(1-sea)+sea*(rocky?2.2+t*3.5*(1-t)+(nh(x/60,z/60)-.5)*1.5*(1-t)-t*1.8:1.6*(1-t)+.25*t)}
    else if(dz>-3400){/* l'arrière-pays monte vite vers les collines et les baous */const t=Math.min(1,1-(dz+3400)/3240),e=sstep(WD.MW*.4,WD.MW*.7,x);const hi=Math.max(h,2.5,h*(1-t*.3)+t*(16+(40+120*e)*ridge(nh(x/1300,z/1300))*sstep(0,.5,t))),u=sstep(-70,-1900,dz);/* rampe douce depuis le haut de la plage */const b0=1.9+1.1*sstep(-70,-140,dz);h=h*(1-sea)+sea*(b0+(hi-b0)*u*u)}}
   H[k]=h}}
 /* Île-de-France : pas de grands lacs imaginaires dans les plaines (les rivières sont creusées ensuite) */
 for(let j=0;j<NZ;j++){const z=j*G;for(let i=0;i<NX;i++){const x=i*G,k=j*NX+i;if(H[k]>=1.4)continue;const ed=Math.min(x,z,MW-x,MD-z);if(ed<2600||z>coastZ(x)-2600)continue;if(REG.alp(x,z)>.05)continue;
  const f=sstep(2600,3600,ed);H[k]=H[k]*(1-f)+f*(1.4+(nh(x/300,z/300))*1.6)}}
 /* lac d'Annecy : long lac de vallée entre les montagnes, rives douces */
 {const lx=MW*(.715+.03*r()),lz=MD*(.16+.06*r()),ang=-.9,A=1700,Bb=420,ca=Math.cos(ang),sa=Math.sin(ang);REG.lake={x:lx,z:lz,ang,a:A,b:Bb};
  const i0=Math.max(0,Math.floor((lx-A-900)/G)),i1=Math.min(NX-1,Math.ceil((lx+A+900)/G)),j0=Math.max(0,Math.floor((lz-A-900)/G)),j1=Math.min(NZ-1,Math.ceil((lz+A+900)/G));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=i*G,z=j*G,dx=x-lx,dz=z-lz,u=(dx*ca+dz*sa)/A,v=(-dx*sa+dz*ca)/Bb,wob=(nv(x/700,z/700)-.5)*.25,d=Math.hypot(u,v)+wob,k=j*NX+i;
   if(d<1)H[k]=-7*(1-d*d)-1.2;else if(d<2.2){const f=sstep(1,2.2,d),floor=4+14*f;H[k]=Math.min(H[k],floor+(H[k]-floor)*f*f)}}}}

/* ---------- villes des régions ---------- */
const REGTOWNS={
 riv:[['Nice',1],['Cannes',2],['Antibes',2],['Menton',2],['Grasse',2],['Saint-Raphaël',3],['Villefranche-sur-Mer',3],['Èze',3],['Fréjus',3],['Saint-Tropez',3],['Beaulieu-sur-Mer',3],['Vence',3]],
 alp:[['Grenoble',1],['Chambéry',2],['Annecy',2],['Albertville',3],['Chamonix',3],['Briançon',3],['Modane',3],['Megève',3],['Bourg-Saint-Maurice',3],['Val-d’Isère',3]],
 pro:[['Avignon',2],['Aix-en-Provence',2],['Arles',3],['Gordes',3],['Salon-de-Provence',3],['Cavaillon',3]]};
const REALPOP_KNOWN=n=>['Étretat','Fécamp','Honfleur','Deauville','Trouville','Dieppe','Le Havre','Rouen','Caen'].includes(n);
{const _pt=W.placeTowns;W.placeTowns=function(r){
 if(!(W.gv>=6))return _pt.call(this,r);
 // Île-de-France : on réutilise la génération d'origine dans le quart nord-ouest
 const MW=WD.MW,MD=WD.MD;WD.MW=Math.round(MW*.6/WD.G)*WD.G;WD.MD=Math.round(MD*.57/WD.G)*WD.G;try{_pt.call(this,r)}finally{WD.MW=MW;WD.MD=MD}
 for(const t of this.towns)t.reg=0;
 const place=(name,tier,reg,ok)=>{const Rs=TIER_RS[tier]*(.9+r()*.2);for(let k=0;k<26000;k++){let x,z;
   if(reg===2){x=MW*(.33+.64*r());const c=coastZ(x);z=c-Rs*(.42+r()*.2)-85-(name==='Grasse'||name==='Vence'?1100+r()*800:0)}
   else if(reg===1){if(name==='Annecy'&&REG.lake&&k<4000){/* Annecy au bout du lac */const L=REG.lake,e=L.a+Rs*(.55+r()*.4);x=L.x-Math.cos(L.ang)*e+(r()-.5)*200;z=L.z-Math.sin(L.ang)*e+(r()-.5)*200}else{x=MW*(.71+.27*r());z=MD*(.05+.6*r())}}else{x=MW*(.04+.28*r());z=MD*(.72+.24*r())}
   if(x<Rs+150||z<Rs+150||x>MW-Rs-150||z>MD-Rs-150)continue;const h=this.h0At(x,z);if(h<(reg===2?1.85:2.5))continue;
   let bad=0,hmax=-1e9,hmin=1e9;for(let a=0;a<16;a++){const xx=x+Math.cos(a*.39)*Rs*.6,zz=z+Math.sin(a*.39)*Rs*.6,hh=this.h0At(xx,zz);hmax=Math.max(hmax,hh);hmin=Math.min(hmin,hh);if(this.slope(xx,zz)>(reg===1?.22:.2))bad++;if(hh<.8&&reg!==2)bad++}
   if(bad>(k<14000?2:5))continue;if(reg===1&&(hmax-hmin>(k<14000?40:70)))continue;if(reg===1&&k<16000){const hc=this.h0At(x,z),lim=tier<=2?(name==='Annecy'?60:150):['Val-d’Isère','Chamonix','Megève','Briançon','Modane'].includes(name)?420:260;if(hc>lim)continue}/* fond de vallée pour les villes, altitude pour les stations */if(reg===2){let wet=0;for(let a=0;a<16;a++)if(this.h0At(x+Math.cos(a*.39)*Rs*.5,z+Math.sin(a*.39)*Rs*.5)<.8)wet++;if(wet>5)continue}
   if(this.towns.some(t=>Math.hypot(t.x-x,t.z-z)<(t.Rs+Rs)*1.3+(k<14000?600:200)))continue;
   const t={name,tier,Rs,x,z,ang:r()*Math.PI/2,ti:this.towns.length,pop:Math.round(TIER_POP[tier]*(.8+r()*.4)),slots:[],blocked:new Set(),style:reg===2?4:reg===1?5:1,seed:(r()*1e6)|0,parks:[],cum:[],reg};
   if(reg===2)t.tou=1;if(reg===1&&tier===3)t.tou=1;this.towns.push(t);return t}return null};
 for(const[n,tier]of REGTOWNS.riv)place(n,tier,2);for(const[n,tier]of REGTOWNS.alp)place(n,tier,1);for(const[n,tier]of REGTOWNS.pro)place(n,tier,3);
 /* les villes côtières normandes doivent être sur la côte : on échange le nom avec le village côtier le plus proche du Havre */
 {const sea=t=>{for(let a=0;a<16;a++)for(const d of[t.Rs+250,t.Rs+700])if(this.h0At(t.x+Math.cos(a*.39)*d,t.z+Math.sin(a*.39)*d)<-1&&this.h0At(t.x+Math.cos(a*.39)*(d+1000),t.z+Math.sin(a*.39)*(d+1000))<-1)return true;return false};
  const LH=this.towns.find(t=>t.name==='Le Havre');
  for(const nm of['Étretat','Fécamp','Honfleur','Deauville','Trouville']){const E=this.towns.find(t=>t.name===nm);if(!E||!LH||sea(E))continue;
   let best=null,bd=1e9;for(const t of this.towns){if(t===E||t===LH||t.tier!==E.tier||t.reg!==0||REALPOP_KNOWN(t.name)||!sea(t))continue;const d=Math.hypot(t.x-LH.x,t.z-LH.z);if(d>2200&&d<bd){bd=d;best=t}}
   if(best&&bd<14000){const n=best.name;best.name=E.name;E.name=n}}}}}

/* ---------- couleurs du sol selon la région ---------- */
{const _gc=W.groundCol;W.groundCol=function(x,z,h,sl,k){let c=_gc.call(this,x,z,h,sl,k);if(!(W.gv>=6))return c;
 const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],n=this.nd(x/40,z/40),R=regionAt(x,z);
 if(h<-.3){// mer Méditerranée : bleu profond et turquoise près des plages
  if(x>WD.MW*.28&&z>coastZ(x)-50){const d=Math.min(1,-h/18);c=h>-4?mix([.86,.8,.62],[.36,.72,.70],Math.max(0,-h-1.5)/2.5):mix([.36,.72,.70],[.07,.27,.45],d)}return c}
 const fl=(R!==0&&h>1.1)?this.fieldAt(x,z):-1;
 if(R===2||R===3){// garrigue et herbe sèche, terre ocre ; en Provence, lavande et vignes à la place des blés
  const dry=R===3?mix([.62,.6,.36],[.7,.62,.4],n):mix([.47,.5,.33],[.58,.56,.4],n);c=mix(c,dry,R===3?.55:.52);/* Riviera : garrigue vert olive, moins de vert pré */
  if(fl>=0){if(R===3){const P=[[.56,.46,.72],[.6,.5,.76],[.48,.56,.3],[.78,.7,.42],[.52,.55,.34]],col=P[Math.floor(fl*5)%5];c=mix(dry,col,.25)}else c=mix(dry,[.5,.55,.32],(fl*7)%1<.5?.35:0)}
  if(h<2.2&&z>coastZ(x)-75&&x>WD.MW*.28)c=mix(c,[.9,.83,.62],.8);
  else if(h<7&&z>coastZ(x)-72&&x>WD.MW*.28)c=mix(c,mix([.66,.62,.54],[.52,.49,.44],n),.75);/* côte rocheuse : calcaire clair */}
 const A=alpF(x,z);if(A>.05){// alpages, éboulis, falaises et neiges éternelles
  if(fl>=0)c=mix(c,mix([.46,.64,.3],[.52,.68,.33],fl),.8*A);
  const meadow=mix(mix([.36,.56,.24],[.47,.63,.28],n),[.55,.6,.36],sstep(380,520,h)*.6);c=mix(c,meadow,Math.min(1,.9*A+.1));
  const rock=mix([.5,.47,.43],[.6,.57,.52],n);c=mix(c,rock,Math.max(sstep(.38,.7,sl),sstep(520,580,h)*.8)*A);
  c=mix(c,[.94,.96,1],sstep(590,650,h+(n-.5)*60)*A*(1-sstep(.55,.9,sl)*.75))}
 return c}}

/* ---------- forêts : massifs denses, essences par région, clairières et lisières ---------- */
{const _ptr=W.placeTrees;W.placeTrees=function(r){if(!(W.gv>=6))return _ptr.call(this,r);
 this.trees=[];const tw=this.towns,MW=WD.MW,MD=WD.MD,nf=this.nf,ncl=mkNoise(this.seed+41),
  DG=new Map(),dk=(x,z)=>Math.floor(x/60)*100000+Math.floor(z/60),near=(px,pz)=>(DG.get(dk(px,pz))||[]).some(S=>Math.hypot(S.x-px,S.z-pz)<Math.max(S.w,S.l)*.5+22)||tw.some(t=>{const R=t.Rs*1.3+20;return Math.abs(t.x-px)<R&&Math.abs(t.z-pz)<R&&Math.hypot(t.x-px,t.z-pz)<R})||this.inds.some(d=>Math.abs(d.x-px)<75&&Math.abs(d.z-pz)<75)||this.marks.some(m=>Math.abs(m.x-px)<40&&Math.abs(m.z-pz)<40)||RD.near(px,pz,7);
 for(const t of tw)for(const S of t.slots)if(S.zone==='ens'||S.zone==='zi')for(const[a,b]of[[0,0],[60,0],[-60,0],[0,60],[0,-60]]){const k=dk(S.x+a,S.z+b);(DG.get(k)||DG.set(k,[]).get(k)).push(S)}
 const TS=(navigator.deviceMemory&&navigator.deviceMemory<=4)?30:24;/* téléphones modestes : forêts un peu moins denses, beaucoup moins de mémoire */
 for(let z=8;z<MD-8;z+=TS)for(let x=8;x<MW-8;x+=TS){const px=x+(r()-.5)*(TS-3),pz=z+(r()-.5)*(TS-3),h=this.h0At(px,pz);if(h<1.2)continue;const R=regionAt(px,pz),A=alpF(px,pz);
  if(h>(A>.3?520:360))continue;/* au-dessus de la limite des arbres */const sl=this.slope(px,pz);if(sl>.85)continue;
  const f=this.forestN(px,pz)+(A>.3?.08+.22*sstep(.15,.45,sl)*(1-sstep(430,520,h)):0)-(R===2?.04:0),clear=ncl(px/260,pz/260)>.72;/* clairières */let p=f>.6?.95:f>.54?.55:f>.5?.12:.004;if(clear&&f>.5)p*=.08;if(r()>p)continue;if(near(px,pz))continue;
  const q=r();let ty;
  if(R===2||R===3)ty=h<40&&R===2&&q<.18&&Math.abs(pz-coastZ(px))<900?4:q<.55?3:q<.7?1:0;/* pins parasols, quelques palmiers près de la mer, chênes verts */
  else if(A>.25||h>120)ty=h>180?(q<.9?1:0):(q<.6?1:0);/* sapins en altitude */
  else ty=q<.12?1:q<.18?2:0;
  this.trees.push({x:px,z:pz,s:(.85+r()*.65+(f>.62?.2:0))*(TS>24?1.12:1),t:ty,c:r(),ok:true})
  // sous-bois : un petit arbre de plus au cœur des forêts
  if(f>.62&&r()<.12&&ty!==4){const sx=px+(r()-.5)*8,sz=pz+(r()-.5)*8;if(!near(sx,sz))this.trees.push({x:sx,z:sz,s:.45+r()*.25,t:ty===3?3:ty,c:r(),ok:true})}}
 townTrees(r);
 /* cités : arbres sur les pelouses entre les barres */
 for(const t of tw)t.slots.forEach(S=>{if(S.zone!=='ens')return;const ux=Math.cos(S.ry),uz=-Math.sin(S.ry),bx=Math.sin(S.ry),bz=Math.cos(S.ry);
  for(const[a,b]of[[-.5,-1],[0,-1.1],[.5,-1],[-.6,1.05],[.6,1.05]]){const x=S.x+ux*a*S.w+bx*b*(S.l/2+9),z=S.z+uz*a*S.w+bz*b*(S.l/2+9);if(RD.near(x,z,6))continue;if(t.slots.some(o=>o!==S&&Math.abs(o.x-x)<o.w/2+o.l/2+4&&Math.abs(o.z-z)<o.w/2+o.l/2+4&&Math.hypot(o.x-x,o.z-z)<Math.max(o.w,o.l)/2+4))continue;this.trees.push({x,z,s:.9+r()*.4,t:r()<.3?1:0,c:r(),ok:true})}});
 /* promenade du bord de mer : une rangée de palmiers derrière la plage des villes de la Côte d'Azur */
 for(const t of tw){if(regionAt(t.x,t.z)!==2)continue;const cz=coastZ(t.x);if(cz-t.z>t.Rs+700)continue;
  for(let x=t.x-t.Rs*1.25;x<=t.x+t.Rs*1.25;x+=15){const pz=coastZ(x)-92;if(this.h0At(x,pz)<1.5||this.h0At(x,pz)>9)continue;if(RD.near(x,pz,6))continue;if(t.slots.some(S=>Math.abs(S.x-x)<S.w+6&&Math.abs(S.z-pz)<S.l+6))continue;if(this.marks.some(m=>Math.hypot(m.x-x,m.z-pz)<30))continue;
   this.trees.push({x,z:pz,s:1.05+r()*.15,t:4,c:r(),ok:true,prom:1})}}}}

/* ---------- arbres du Midi : pin parasol et palmier ---------- */
{const _bm=buildModels;buildModels=function(){_bm();const TR=C('#6a4a32'),TR2=C('#8a6a48');
 let g=new Geo();// pin parasol : tronc haut légèrement penché, houppier plat en ombrelle
 g.cyl(M4.trs(0,0,0,0,1,1,1),0,0,0,.38,.26,3,7,TR);g.cyl(M4.mul(M4.trs(0,2.9,0,0,1,1,1),new Float32Array([1,0,0,0, 0,.97,.24,0, 0,-.24,.97,0, 0,0,0,1])),0,0,0,.26,.18,3.4,6,TR);
 for(const[x,y,z,r]of[[0,7,.8,3.6],[1.9,6.6,1.6,2.4],[-1.8,6.7,.2,2.5],[.4,6.5,-1.2,2.4],[-.6,7.5,1.4,2.2]])g.ball(new Float32Array([1,0,0,0,0,.36,0,0,0,0,1,0,x,y,z,1]),0,0,0,r,[.26,.44,.22,1],8);
 MOD.treePin=E.mesh(g);
 g=new Geo();// palmier : stipe annelé et palmes retombantes
 for(let i=0;i<7;i++)g.cyl(null,0,i*1.05,0,.3-i*.015,.27-i*.015,1.02,7,i%2?TR2:TR);
 const top=7.3;g.ball(null,0,top,0,.55,[.4,.5,.22,1],6);
 for(let k=0;k<9;k++){const a=k/9*6.283;for(let s=0;s<4;s++){const d=.7+s*.85,y=top+.25-s*s*.18,m=M4.trs(Math.cos(a)*d,y,Math.sin(a)*d,-a,1,1,1);g.box(m,0,0,0,.95,.08,.55-s*.08,[.3+s*.03,.55,.24,1])}}
 MOD.treePalm=E.mesh(g)}}
