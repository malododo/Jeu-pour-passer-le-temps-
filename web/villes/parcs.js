/* Parcs aménagés : allées, rond-point central avec fontaine, massifs de fleurs, alignements d'arbres,
   bancs, lampadaires, kiosque à musique et bassin dans les grands parcs. Un maillage par parc, posé sur le relief. */
'use strict';
const PARC={list:[],key:''};
function parcGeo(t,p){const S7=W.gv>=7,PT=S7?{x:p.x,z:p.z,r:p.r+20,pl:0,S:[]}:null,g=new Geo(),rr=rng((t.seed|0)*13+Math.round(p.x)),H=(x,z)=>W.hAt(x,z);
 const PA=C('#e3d6b6'),PA2=C('#d4c49e'),ST=C('#cfc6b4'),WA=C('#5fa7c9'),WA2=C('#86c4de'),WD2=C('#8a6a44'),DK=C('#3d4248'),LP=C('#fff2b3'),GR=C('#5e8c3e');
 const FL=[C('#e8505b'),C('#f2c14e'),C('#f28cb1'),C('#ffffff'),C('#9b6fd6'),C('#f08a3c')],TC=[C('#5e8c3e'),C('#6a9a46'),C('#4f7f39'),C('#7aa84e'),C('#8aa83e')];
 const R=p.r,cx=p.x,cz=p.z,tower=W.marks.some(m=>m.type==='tour_fer'&&Math.hypot(m.x-cx,m.z-cz)<R*.6),plazaR=tower?30:Math.min(11,R*.2),rot0=rr()*6.283,ac=S7&&(RD.sentiers||[]).find(q=>Math.hypot(q.m.x-p.x,q.m.z-p.z)<12),e0=ac&&ac.pts[ac.pts.length-2],acc=S7?(()=>{/* l'entrée regarde la rue la plus proche */if(e0)return null;let b=null,bd=R+75;for(const e of RD.edges){if(!e.on||e.dead||e.cut)continue;const q0=e.pts[e.pts.length>>1];if(Math.abs(q0.x-cx)>420||Math.abs(q0.z-cz)>420)continue;for(let i=1;i<e.pts.length;i++){const A=e.pts[i-1],B=e.pts[i],dx=B.x-A.x,dz=B.z-A.z,f=Math.max(0,Math.min(1,((cx-A.x)*dx+(cz-A.z)*dz)/(dx*dx+dz*dz||1))),x=A.x+dx*f,z=A.z+dz*f,d=Math.hypot(x-cx,z-cz);if(d<bd){bd=d;b={x,z}}}}return b})():null,rot=e0?Math.atan2(e0.z-cz,e0.x-cx):acc?Math.atan2(acc.z-cz,acc.x-cx):rot0;
 const seg=(x0,z0,x1,z1,w,col)=>{if(PT){PT.S.push([x0,z0,x1,z1,w]);return}const l=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.ceil(l/8));for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,xa=x0+(x1-x0)*a,za=z0+(z1-z0)*a,xb=x0+(x1-x0)*b,zb=z0+(z1-z0)*b,mx=(xa+xb)/2,mz=(za+zb)/2;
   const m=M4.trs(mx,H(mx,mz)+.06,mz,-Math.atan2(zb-za,xb-xa),1,1,1);g.box(m,0,0,0,l/n+.6,.12,w,col)}};
 const tree=(x,z,s,c)=>{s*=1.45;const y=H(x,z);g.cyl(null,x,y,z,.28*s,.22*s,2.2*s,7,C('#7a5535'));g.ball(null,x,y+3.4*s,z,2.1*s,c,10);if(s>1.05)g.ball(null,x+.8*s,y+4.4*s,z-.4*s,1.3*s,c,8)};
 const bench=(x,z,a)=>{const m=M4.trs(x,H(x,z),z,a,1,1,1);g.box(m,0,.45,0,2,.12,.5,WD2);g.box(m,0,.85,-.25,2,.35,.08,WD2);g.box(m,-.85,0,0,.1,.45,.45,DK);g.box(m,.85,0,0,.1,.45,.45,DK)};
 const lamp=(x,z)=>{const y=H(x,z);g.cyl(null,x,y,z,.09,.07,4,6,DK);g.ball(null,x,y+4.15,z,.32,LP,6)};
 const bed=(x,z,r)=>{const y=H(x,z);g.cyl(null,x,y,z,r,r,.35,14,C('#7a5a3a'));for(let k=0;k<Math.round(r*r*1.6);k++){const a=rr()*6.283,d=Math.sqrt(rr())*(r-.4);g.ball(null,x+Math.cos(a)*d,y+.55,z+Math.sin(a)*d,.42,FL[(k+((x*7)|0))%FL.length],4)}};
 // chemin de ceinture
 const ringR=R-5,nRing=Math.max(16,Math.round(ringR*6.283/9));for(let i=0;i<nRing;i++){const a0=i/nRing*6.283,a1=(i+1)/nRing*6.283;seg(cx+Math.cos(a0)*ringR,cz+Math.sin(a0)*ringR,cx+Math.cos(a1)*ringR,cz+Math.sin(a1)*ringR,3.6,PA)}
 // allées vers le centre, avec arbres, bancs et lampadaires
 const nA=R>=60?6:4;for(let k=0;k<nA;k++){const a=rot+k/nA*6.283,ca=Math.cos(a),sa=Math.sin(a);if(PT&&k===0&&(e0||acc))seg(cx+ca*ringR,cz+sa*ringR,(acc||e0).x,(acc||e0).z,4.2,PA);seg(cx+ca*plazaR,cz+sa*plazaR,cx+ca*ringR,cz+sa*ringR,tower&&k%2===0?9:4.2,tower&&k%2===0?PA2:PA);
  for(let d=plazaR+6;d<ringR-4;d+=9){for(const s of[-1,1]){const ox=-sa*s*(tower&&k%2===0?7.5:4.6),oz=ca*s*(tower&&k%2===0?7.5:4.6);tree(cx+ca*d+ox,cz+sa*d+oz,.9+rr()*.3,TC[(k+((d/9)|0))%TC.length])}
   if(((d/9)|0)%2===0)bench(cx+ca*(d+4.5)-sa*3.1,cz+sa*(d+4.5)+ca*3.1,-a+Math.PI/2);else lamp(cx+ca*(d+4.5)+sa*3,cz+sa*(d+4.5)-ca*3)}}
 // rond-point central : fontaine (ou esplanade sous la tour)
 if(PT){PT.pl=plazaR;/* haie taillée, arrondie, ouverte devant chaque allée */const HD=C('#5a9440'),HD2=C('#6aa84c'),nH=Math.round(R*2.2),pr=[[-.6,-.3],[-.6,.75],[-.35,1.02],[.35,1.02],[.6,.75],[.6,-.3]],ouv=a=>{for(let k=0;k<(e0||acc?1:0);k++){const d=Math.abs(Math.atan2(Math.sin(a-rot-k/nA*6.2832),Math.cos(a-rot-k/nA*6.2832)));if(d*R<3.4)return true}return false};for(let i=0;i<nH;i++){const a0=i/nH*6.2832,a1=(i+1)/nH*6.2832;if(ouv(a0)||ouv(a1)){if(!ouv(a0)||!ouv(a1)){const a=ouv(a0)?a1:a0,x=cx+Math.cos(a)*(R-.6),z=cz+Math.sin(a)*(R-.6);g.ball(null,x,H(x,z)+.7,z,.85,HD2,8)}continue}const Pq=(a,q)=>{const x=cx+Math.cos(a)*(R-.6+q[0]),z=cz+Math.sin(a)*(R-.6+q[0]);return[x,H(x,z)+q[1],z]};for(let j=0;j<5;j++)g.quad(null,Pq(a0,pr[j]),Pq(a0,pr[j+1]),Pq(a1,pr[j+1]),Pq(a1,pr[j]),j===2?HD2:HD)}PARC.peint.push(PT)}
 {const y=H(cx,cz);if(!PT)g.cyl(null,cx,y-.1,cz,plazaR,plazaR,.22,28,PA2);if(!tower){g.cyl(null,cx,y,cz,4.2,4.4,.9,22,ST);g.cyl(null,cx,y+.5,cz,3.7,3.7,.45,22,WA);g.cyl(null,cx,y+.9,cz,.9,1.2,1.4,12,ST);g.cyl(null,cx,y+2.2,cz,1.6,1.6,.25,14,ST);g.cyl(null,cx,y+2.4,cz,.25,.08,2.2,6,WA2);for(let k=0;k<6;k++){const a=k/6*6.283;bench(cx+Math.cos(a)*(plazaR-1.6),cz+Math.sin(a)*(plazaR-1.6),-a-Math.PI/2)}}}
 // massifs de fleurs entre les allées, bosquets
 for(let k=0;k<nA;k++){const a=rot+(k+.5)/nA*6.283,ca=Math.cos(a),sa=Math.sin(a);bed(cx+ca*(plazaR+7),cz+sa*(plazaR+7),2.4);
  const nT=R>=60?12:5;for(let i=0;i<nT;i++){const d=plazaR+14+rr()*(ringR-plazaR-20),aa=a+(rr()-.5)*(6.283/nA)*.55;tree(cx+Math.cos(aa)*d,cz+Math.sin(aa)*d,1+rr()*.45,TC[(i+k)%TC.length])}}
 // grands parcs : bassin et kiosque à musique
 if(R>=60&&!tower){const a=rot+.5/nA*6.283+6.283/nA,d=R*.55,px=cx+Math.cos(a)*d,pz=cz+Math.sin(a)*d,y=H(px,pz);const m=M4.trs(px,y,pz,a,1.6,1,1);g.cyl(m,0,-.05,0,6.5,6.5,.4,24,ST);g.cyl(m,0,.05,0,6,6,.4,24,WA);
  for(let i=0;i<2;i++){const bx=px+(rr()-.5)*5,bz=pz+(rr()-.5)*4;g.box(null,bx,y+.45,bz,1.2,.3,.6,C('#fbf8f0'))}
  const a2=a+2.2,kx=cx+Math.cos(a2)*R*.5,kz=cz+Math.sin(a2)*R*.5,ky=H(kx,kz);g.cyl(null,kx,ky,kz,4,4,.8,16,ST);for(let k=0;k<8;k++){const b=k/8*6.283;g.cyl(null,kx+Math.cos(b)*3.4,ky+.8,kz+Math.sin(b)*3.4,.12,.12,3,6,C('#2e6b4f'))}g.cyl(null,kx,ky+3.8,kz,4.4,.2,2.4,16,C('#2e6b4f'));g.ball(null,kx,ky+6.3,kz,.35,C('#f2c14e'),6)}
 if(tower){for(let k=0;k<2;k++){const a=rot+(k+.5)*Math.PI,d=R*.62,px=cx+Math.cos(a)*d,pz=cz+Math.sin(a)*d,y=H(px,pz);g.box(M4.trs(px,y,pz,-a,1,1,1),0,-.05,0,R*.45,.4,10,ST);g.box(M4.trs(px,y,pz,-a,1,1,1),0,.05,0,R*.43,.4,9,WA)}}
 return g}
function parcBuild(){const key=W.towns.map(t=>(t.parks||[]).length).join(',')+':'+W.seed;if(key===PARC.key)return;PARC.key=key;for(const q of PARC.list)if(q.pret!==false)E.free(q.m);PARC.list=[];PARC.peint=[];if(typeof URB!=='undefined')URB.ver++;
 for(const t of W.towns)for(const p of t.parks||[]){if(W.h0At(p.x,p.z)<.8)continue;PARC.list.push(TARD(()=>{const m=E.mesh(parcGeo(t,p));if(typeof URB!=='undefined')URB.plus();return m},{x:p.x,z:p.z,r:p.r,y:W.hAt(p.x,p.z)}));const Q=[];for(let a=0;a<16;a++)for(const f of[.15,.45,.75,.95])Q.push({x:p.x+Math.cos(a/16*6.283)*p.r*f,z:p.z+Math.sin(a/16*6.283)*p.r*f});if(clearTreesNear(Q,p.r*.2))TK.treesDirty=true}}
{const _so=sceneObjs;sceneObjs=function(){const o=_so();if(W.towns&&W.towns.length&&typeof roundBox==='function'){try{parcBuild()}catch(e){console.error(e)}
 const cx=E.cam.tx,cz=E.cam.tz,lim=Math.min(6000,1800+E.cam.dist*1.5);for(const q of TARDL(PARC.list,cx,cz,lim))o.push({m:q.m,shadow:E.cam.dist<1200,cull:[q.x,q.y,q.z,q.r+10]})}return o}}
