/* Circulation urbaine : fiacres puis voitures qui sillonnent les rues des villes proches de la caméra */
'use strict';
const TRF={cars:[],t:0,col:['#8c2f2a','#2f4f7a','#2d5a3d','#d8d2c4','#1f2326','#7a6a52','#b8892f','#5d6e7e','#a3a8ab','#6b2f4f'],on:true};
function carKind(y){const r=Math.random(),M=MOD.cars.modern||[],pickM=()=>M[(Math.random()*M.length)|0];if(y<1912)return r<.8?0:1;if(y<1935)return r<.15?0:1;if(y<1955)return r<.3?1:2;
 if(M.length){if(y<1968)return r<.35?(r<.15?2:3):pickM();return r<.08?3:pickM()}if(y<1968)return r<.6?2:3;return r<.15?2:3}
function carPath(t){const nodes=[...t.rn.values()].filter(n=>n.e.some(id=>{const e=RD.edges[id];return e&&e.on&&!e.cut&&!e.dead&&!e.ped}));if(!nodes.length)return null;
 let n=nodes[(Math.random()*nodes.length)|0],prev=-1;const pts=[];const steps=5+((Math.random()*8)|0);
 for(let k=0;k<steps;k++){const opts=n.e.filter(id=>{const e=RD.edges[id];return e&&id!==prev&&e.on&&!e.cut&&!e.dead&&!e.ped});if(!opts.length)break;const id=opts[(Math.random()*opts.length)|0],e=RD.edges[id],fw=RD.nodes[e.a]===n;
  const P=fw?e.pts:e.pts.slice().reverse();for(let i=pts.length?1:0;i<P.length;i++)pts.push(P[i]);n=RD.nodes[fw?e.b:e.a];prev=id}
 if(pts.length<4)return null;
 const out=[];for(let i=0;i<pts.length;i++){const a=pts[Math.max(0,i-1)],c=pts[Math.min(pts.length-1,i+1)],dx=c.x-a.x,dz=c.z-a.z,l=Math.hypot(dx,dz)||1;out.push({x:pts[i].x-dz/l*1.75,z:pts[i].z+dx/l*1.75})}
 const cum=[0];for(let i=1;i<out.length;i++)cum.push(cum[i-1]+Math.hypot(out[i].x-out[i-1].x,out[i].z-out[i-1].z));return{P:out,cum}}
function trafficTick(dt){if(!TRF.on||!playing)return;TRF.t-=dt;const cx=E.cam.tx,cz=E.cam.tz,y=year();
 if(TRF.t<=0){TRF.t=1;const near=W.towns.filter(t=>Math.hypot(t.x-cx,t.z-cz)<townRad(t)+2200&&E.cam.dist<3500);
  TRF.cars=TRF.cars.filter(c=>near.includes(c.town));
  const mult=(SET.quality==='bas'?.5:SET.quality==='ultra'?1.6:1)*(y<1915?.45:y<1940?.75:1);
  for(const t of near){const want=Math.min(90,Math.round(townCount(t)/14*mult)),have=TRF.cars.filter(c=>c.town===t).length;
   for(let k=have;k<Math.min(want,have+6);k++){const p=carPath(t);if(!p)break;const kd=carKind(y);TRF.cars.push({town:t,P:p.P,cum:p.cum,F:Math.random()*p.cum[p.cum.length-1]*.5,sp:0,vmax:(typeof V11!=='undefined'&&V11.L?V11.allure(kd):kd<4?[4.5,9,12,13][kd]:12)*(.85+Math.random()*.3),k:kd,col:C(TRF.col[(Math.random()*TRF.col.length)|0])})}}}
 for(const c of TRF.cars){const end=c.cum[c.cum.length-1];c.sp+=(c.vmax-c.sp)*Math.min(1,dt*.8);c.F+=c.sp*dt*Math.min(G.spd||1,3);if(c.F>=end-1){const p=carPath(c.town);if(p){c.P=p.P;c.cum=p.cum;c.F=0;c.sp=0}else c.F=0}}}
function carPos(c,d){const C_=c.cum,P=c.P;let lo=0,hi=C_.length-1;d=Math.max(0,Math.min(C_[hi],d));while(hi-lo>1){const m=(lo+hi)>>1;if(C_[m]<=d)lo=m;else hi=m}
 const a=P[lo],b=P[hi],k=(d-C_[lo])/((C_[hi]-C_[lo])||1);return{x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k}}
function trafficMats(){const K=MOD.cars.length,n=new Array(K).fill(0);for(const c of TRF.cars)n[c.k]++;for(let k=0;k<K;k++)E.inst(MOD.cars[k],n[k]);const m=new Float32Array(16);
 for(const c of TRF.cars){const L=typeof V11!=='undefined'&&V11.L?V11.long(c.k):c.k===0?5.5:c.k<4?4:4.8,q=carPos(c,c.F-L*.4),f=carPos(c,c.F),r=carPos(c,c.F-L);let dx=f.x-r.x,dz=f.z-r.z;if(Math.hypot(dx,dz)<.01){dx=1;dz=0}
  PONT.haut=c.hy==null||c.hP!==c.P?null:c.hy;const yq=RD.y(q.x,q.z);PONT.haut=yq;const yf=RD.y(f.x,f.z),yr=RD.y(r.x,r.z);PONT.haut=null;c.hy=yq;c.hP=c.P;M4.basis(q.x,(yq+Math.max(yq,(yf+yr)/2))/2,q.z,dx,Math.max(-.35,Math.min(.35,(yf-yr)/(Math.hypot(dx,dz)||1)))*Math.hypot(dx,dz),dz,1,m);E.put(MOD.cars[c.k],m,c.col[0],c.col[1],c.col[2],1)}for(let k=0;k<K;k++)E.flush(MOD.cars[k])}
