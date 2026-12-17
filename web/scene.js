/* Scène : arbres et villes par blocs visibles, monuments, routes, arrêts */
'use strict';
const SC={tchunks:[],towns:[],marks:[],chunk:800};
const PAL=[{w:['#e8dcc4','#d9c7a5','#cdb99a','#efe7d6','#c9b28f','#dcd0bb'],r:['#5b5f66','#9c4a36','#6a5f58','#8a4b3a','#4c5158','#7d3d30']},
 {w:['#f1e6cf','#ead3a8','#e6c79a','#f4efe4','#dcb98c','#efdcc0','#e9c9b5'],r:['#c8653f','#b9583a','#d07a4a','#a9503a','#bf7a52','#8f4a35']},
 {w:['#b3624a','#a75a44','#c27a5f','#d8c7ae','#9b5440','#c9b8a0'],r:['#3f4349','#59443b','#4a4f57','#6a3f33']}];
const HAUSS=['#e6dcc6','#ddd0b6','#e9e2d2','#d6c8ab'],BRICK=['#a5543e','#b0624a','#9a4b38','#b86f55'],MODERN=['#d8d2c8','#c9b9a5','#b7c3c8','#e3d4b0','#cfc6b4','#bfc9c2'],TOWER=['#cfd6da','#c4ccd0','#d9d4c8'];
const AWN=['#b8432f','#2f6b4f','#2f5d8c','#c9a227','#7a2a50','#d8d2c6'];
const hh=(n)=>{n=Math.imul(n^n>>>15,2246822519);n=Math.imul(n^n>>>13,3266489917);return((n^n>>>16)>>>0)/4294967296};
function treeKey(x,z){const S=SC.chunk,cx=Math.ceil(WD.MW/S),cz=Math.ceil(WD.MD/S);return Math.min(cx-1,Math.max(0,(x/S)|0))+Math.min(cz-1,Math.max(0,(z/S)|0))*cx}
function rebuildTrees(){
 const S=SC.chunk,cx=Math.ceil(WD.MW/S),cz=Math.ceil(WD.MD/S);let full=false;
 if(SC.tchunks.length!==cx*cz){SC.tchunks=[];for(let j=0;j<cz;j++)for(let i=0;i<cx;i++)SC.tchunks.push({x:(i+.5)*S,z:(j+.5)*S,d:null,c:null,p:null,list:[]});full=true}
 if(SC.treeSrc!==W.trees){SC.treeSrc=W.trees;full=true;for(const ch of SC.tchunks)ch.list=[];for(const t of W.trees)SC.tchunks[treeKey(t.x,t.z)].list.push(t)}
 const keys=full||!SC.tdirty?SC.tchunks.map((c,i)=>i):[...SC.tdirty];SC.tdirty=new Set();const m=new Float32Array(16);
 for(const k of keys){const ch=SC.tchunks[k],n=[0,0,0];for(const t of ch.list)if(t.ok)n[t.t]++;if(!ch.d&&n[0]+n[1]+n[2]){ch.d=E.clone(MOD.treeD);ch.c=E.clone(MOD.treeC);ch.p=E.clone(MOD.treeP)}if(!ch.d)continue;
  E.inst(ch.d,n[0]);E.inst(ch.c,n[1]);E.inst(ch.p,n[2]);
  for(const t of ch.list){if(!t.ok)continue;const h=W.hAt(t.x,t.z)-.3,v=.85+t.c*.3;M4.trs(t.x,h,t.z,t.c*6.28,t.s,t.s*(.9+t.c*.3),t.s,m);
   if(t.t===1)E.put(ch.c,m,.95*v,v,.95*v,1);else if(t.t===2)E.put(ch.p,m,v,1.02*v,.9*v,1);else E.put(ch.d,m,(.9+t.c*.25)*v,v,.85*v,1)}
  E.flush(ch.d);E.flush(ch.c);E.flush(ch.p);ch.y=W.hAt(ch.x,ch.z)}}
function clearTreesNear(pts,r){let ch=false;if(SC.treeSrc!==W.trees)rebuildTrees();if(!SC.tdirty)SC.tdirty=new Set();const seen=new Set();
 for(const p of pts)for(const dx of[-r,r])for(const dz of[-r,r])seen.add(treeKey(p.x+dx,p.z+dz));
 for(const k of seen){const c=SC.tchunks[k];for(const t of c.list){if(!t.ok)continue;for(const p of pts){if(Math.abs(p.x-t.x)<r&&Math.abs(p.z-t.z)<r&&Math.hypot(p.x-t.x,p.z-t.z)<r){t.ok=false;ch=true;SC.tdirty.add(k);break}}}}return ch}
function rebuildTowns(year,force){
 for(const t of W.towns){const o=SC.towns[t.ti],n=townCount(t);if(force||!o||Math.abs(o.n-n)>Math.max(2,n*.015)||o.blk!==t.blocked.size||(o.year<1930)!==(year<1930)||(o.year<1958)!==(year<1958))buildTown(t,year)}
 const stamp=W.towns.reduce((a,t)=>a+Math.round(townCount(t)/40),0);
 if(force||RD.needMesh||RD.lastYear===undefined||(RD.lastYear<1910)!==(year<1910)||RD.stamp!==stamp){RD.lastYear=year;RD.needMesh=false;RD.stamp=stamp;RD.buildMesh(year)}}
function blockTownNear(pts,r){let ch=false;for(const t of W.towns){let near=false;for(const p of pts)if(Math.abs(p.x-t.x)<t.Rs+r+30&&Math.abs(p.z-t.z)<t.Rs+r+30){near=true;break}if(!near)continue;
 for(let k=0;k<t.slots.length;k++){const s=t.slots[k];if(t.blocked.has(k))continue;for(const p of pts)if(Math.abs(p.x-s.x)<r&&Math.abs(p.z-s.z)<r){t.blocked.add(k);ch=true;break}}}return ch}
function indMatrix(d){return M4.trs(d.x,W.hAt(d.x,d.z)+.3,d.z,d.ry,1,1,1)}
function markObjs(){if(!SC.marks.length)for(const k of W.marks)SC.marks.push({m:MOD.mark[k.type],M:M4.trs(k.x,W.hAt(k.x,k.z)-.2,k.z,k.ry,1,1,1),shadow:true,cull:[k.x,W.hAt(k.x,k.z),k.z,70],mode:0,x:k.x,z:k.z});return SC.marks}
function bladeMats(time){const mills=W.marks.filter(m=>m.type==='moulin');E.inst(MOD.blades,mills.length);
 for(const k of mills){const ry=k.ry,y=W.hAt(k.x,k.z)+12,hx=k.x-5.4*Math.sin(ry),hz=k.z-5.4*Math.cos(ry),a=time*.6;
  const T=M4.trs(hx,y,hz,ry-Math.PI/2,1,1,1),c=Math.cos(a),s=Math.sin(a),R=new Float32Array([1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]);E.put(MOD.blades,M4.mul(T,R),1,1,1,1)}E.flush(MOD.blades)}
function stopMats(){const all=[...RD.stops.values(),...RIV.stops.values()],ps=all.filter(s=>s.m==='eau'),as=all.filter(s=>s.m==='air');E.inst(MOD.port,ps.length);E.inst(MOD.aero,as.length);
 for(const st of ps)E.put(MOD.port,M4.trs(st.x,W.hAt(st.x,st.z)+.1,st.z,-st.ang,1,1,1),1,1,1,1);for(const st of as)E.put(MOD.aero,M4.trs(st.x,st.y0+.05,st.z,-st.ang,1,1,1),1,1,1,1);E.flush(MOD.port);E.flush(MOD.aero);
 E.inst(MOD.stop,all.length-ps.length-as.length);for(const st of all){if(st.m)continue;const nx=-Math.sin(st.ang),nz=Math.cos(st.ang),x=st.x+nx*5.5,z=st.z+nz*5.5;E.put(MOD.stop,M4.trs(x,RD.y(x,z),z,-st.ang+Math.PI,1,1,1),1,1,1,1)}E.flush(MOD.stop)}
function sceneObjs(){const o=W.terrainObjs();o.push({m:W.base},{m:RD.mesh});const cx=E.cam.tx,cz=E.cam.tz,dist=E.cam.dist,TR=Math.min(3200,900+dist*1.1)*(SC.treeF||1),BR=Math.min(7000,2200+dist*2)*(SC.bldF||1);
 for(const ch of SC.tchunks){if(!ch.d)continue;if(Math.hypot(ch.x-cx,ch.z-cz)>TR+560)continue;const c=[ch.x,ch.y||30,ch.z,600];o.push({m:ch.d,mode:6,shadow:true,shDist:1600,cull:c},{m:ch.c,mode:6,shadow:true,shDist:1600,cull:c},{m:ch.p,mode:6,shadow:true,shDist:1600,cull:c})}
 townObjs(o,cx,cz,BR,dist);
 for(const d of W.inds){if(Math.hypot(d.x-cx,d.z-cz)>BR)continue;o.push({m:MOD.ind[d.type],M:d.M||(d.M=indMatrix(d)),shadow:true,cull:[d.x,W.hAt(d.x,d.z),d.z,80]})}
 for(const k of markObjs())if(Math.hypot(k.x-cx,k.z-cz)<BR+2000)o.push(k);o.push({m:MOD.blades,shadow:true},{m:MOD.stop,shadow:true},{m:MOD.port,shadow:true},{m:MOD.aero,shadow:true});return o}
