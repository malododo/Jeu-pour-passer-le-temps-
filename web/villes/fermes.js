/* Campagne habitée : fermes isolées, granges et meules le long des routes, entre les villes.
   Un seul maillage instancié par modèle : quelques centaines de fermes pour presque rien. */
'use strict';
{const _bm=buildModels;buildModels=function(){_bm();if(typeof roundBox!=='function')return;const RF=window.TOON_ROOF;
 const WL=C('#efe3c6'),WL2=C('#d8cbb0'),WD=C('#8a6a44'),RT=C('#b9583a'),SL=C('#5b626b'),GR=C('#6f9a46'),HY=C('#e3c26a'),DK=C('#3d4248'),WH=C('#fbf8f0');
 const house=(g,x,z,w,h,d,wc,rc,ry)=>{roundBox(g,x,0,z,w,h,d,.35,wc);if(RF)addGeo(g,RF,x,h,z,w+.6,2.6,d+.6,ry||0,rc);g.box(null,x+w*.3,h+.6,z,.8,1.8,.8,C('#c4643e'))};
 // ferme en L : logis, grange, cour, meules, potager
 let g=new Geo();g.box(null,0,-.15,0,30,.3,24,C('#cdbf9c'));house(g,-6,-4,12,4,7,WL,RT,0);house(g,6,4,8,6,14,WL2,SL,Math.PI/2);g.box(null,6,0,-3.05,4,4.4,.2,WD);
 for(const[x,z]of[[-10,8],[-6,9]]){g.cyl(null,x,0,z,1.6,1.6,1.8,8,HY);g.cyl(null,x,1.8,z,1.6,.2,1.4,8,HY)}for(let i=0;i<4;i++)g.box(null,-12+i*1.4,0,-10,1,.35,4,i%2?GR:C('#7a5a3a'));
 for(const x of[-14,14]){g.box(null,x,.7,0,.08,.12,22,WD);g.box(null,x,.35,0,.08,.12,22,WD)}MOD.farmA=E.mesh(g);
 // mas / grange isolée avec silo et pommiers
 g=new Geo();g.box(null,0,-.15,0,24,.3,20,C('#d6c49e'));house(g,-3,0,10,4.5,8,C('#f0d6b0'),C('#c4643e'),0);g.box(null,7,0,1,7,5,9,WD);if(RF)addGeo(g,RF,7,5,1,7.4,2.4,9.4,Math.PI/2,SL);
 g.cyl(null,10,0,-6,1.4,1.4,7,8,C('#cfd6da'));g.cyl(null,10,7,-6,1.5,.1,1.4,8,SL);for(const[x,z]of[[-9,-7],[-5,-8],[-9,7]]){g.cyl(null,x,0,z,.2,.18,1.6,5,WD);g.ball(null,x,2.6,z,1.5,C('#5e8c3e'),5)}MOD.farmB=E.mesh(g);
 // champ de meules (été) et calvaire de carrefour
 g=new Geo();for(const[x,z]of[[-6,-3],[0,2],[5,-4],[-2,-7],[7,3]]){g.cyl(null,x,0,z,1.3,1.3,1.5,7,HY);g.cyl(null,x,1.5,z,1.3,.2,1.2,7,HY)}MOD.farmC=E.mesh(g);
 g=new Geo();g.box(null,0,0,0,1.6,.6,1.6,C('#b9b4aa'));g.box(null,0,.6,0,.3,4,.3,C('#b9b4aa'));g.box(null,0,3.4,0,1.6,.3,.3,C('#b9b4aa'));MOD.calv=E.mesh(g);
 for(const m of[MOD.farmA,MOD.farmB,MOD.farmC,MOD.calv])E.inst(m,8)}}
const FARM={key:'',list:[]};
function farmBuild(){const key=RD.edges.length+':'+TK.segs.size+':'+TK.sts.size;if(key===FARM.key)return;FARM.key=key;
 const L={A:[],B:[],C:[],V:[]},hs=n=>{let h=n*2654435761>>>0;h^=h>>>15;return(h%10000)/10000};
 const ok=(x,z,r)=>{if(x<80||z<80||x>WD.MW-80||z>WD.MD-80)return false;const h=W.h0At(x,z);if(h<1.5)return false;
  for(const t of W.towns)if(Math.hypot(t.x-x,t.z-z)<t.Rs*1.3+60)return false;for(const d of W.inds)if(Math.hypot(d.x-x,d.z-z)<160)return false;
  for(const m of W.marks)if(Math.hypot(m.x-x,m.z-z)<70)return false;if(typeof AERO17!=='undefined'&&AERO17.dans(x,z,40))return false;if(RD.near(x,z,r))return false;if(typeof nearTrackSample==='function'&&nearTrackSample(x,z,r+8))return false;if(inStation(x,z,30))return false;
  let mx=0;for(const[a,b]of[[r,0],[-r,0],[0,r],[0,-r]])mx=Math.max(mx,Math.abs(W.h0At(x+a,z+b)-h));return mx<2.5};
 for(const e of RD.edges){if(e.dead||e.cut||e.kind!=='route')continue;const P=e.pts;let acc=hs(e.id)*360;
  for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],l=Math.hypot(b.x-a.x,b.z-a.z)||1;acc+=l;if(acc<380)continue;acc=0;const u=hs(e.id*31+i),sd=u<.5?1:-1,nx=-(b.z-a.z)/l*sd,nz=(b.x-a.x)/l*sd,d=26+u*30,x=b.x+nx*d,z=b.z+nz*d;
   if(!ok(x,z,17))continue;const ry=-Math.atan2(b.z-a.z,b.x-a.x)+(sd>0?0:Math.PI),v=hs(e.id*7+i*13);(v<.55?L.A:v<.85?L.B:L.C).push({x,z,ry,y:W.hAt(x,z)});
   if(hs(e.id+i)<.12){const cx=b.x-nx*7,cz=b.z-nz*7;if(!RD.near(cx,cz,4))L.V.push({x:cx,z:cz,ry,y:W.hAt(cx,cz)})}}}
 FARM.cx=null;
 FARM.list=L;FARM.n=L.A.length+L.B.length+L.C.length;
 if(!FARM.cleared){FARM.cleared=1;const P=[];for(const k of['A','B','C'])for(const f of L[k])P.push({x:f.x,z:f.z});if(P.length&&clearTreesNear(P,16))TK.treesDirty=true}}
{const _so=sceneObjs;sceneObjs=function(){const o=_so();if(MOD.farmA&&W.towns&&W.towns.length){try{farmBuild();farmInst()}catch(e){console.error(e)}if(E.cam.dist<5200)o.push({m:MOD.farmA,shadow:E.cam.dist<1500},{m:MOD.farmB,shadow:E.cam.dist<1500},{m:MOD.farmC,shadow:false},{m:MOD.calv,shadow:false})}return o}}
// seules les fermes proches de la caméra sont envoyées à la carte graphique
function farmInst(){const c=E.cam,R=Math.min(4200,1400+c.dist*1.3);if(FARM.cx!=null&&Math.hypot(c.tx-FARM.cx,c.tz-FARM.cz)<R*.15&&Math.abs(R-FARM.R)<R*.2)return;FARM.cx=c.tx;FARM.cz=c.tz;FARM.R=R;
 for(const[k,m]of[['A',MOD.farmA],['B',MOD.farmB],['C',MOD.farmC],['V',MOD.calv]]){const L=FARM.list[k]||[],rr=k==='V'?Math.min(R,1500):R;let n=0;for(const f of L)if(Math.abs(f.x-c.tx)<rr&&Math.abs(f.z-c.tz)<rr)n++;E.inst(m,Math.max(8,n));
  for(const f of L)if(Math.abs(f.x-c.tx)<rr&&Math.abs(f.z-c.tz)<rr)E.put(m,M4.trs(f.x,f.y-.15,f.z,f.ry,1,1,1),1,1,1,1);E.flush(m)}}
