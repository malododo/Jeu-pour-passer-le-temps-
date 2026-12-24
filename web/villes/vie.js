/* Monde vivant : péniches et bateaux sur la Seine et les rivières, vols d'oiseaux au-dessus des villes,
   jets d'eau qui bougent. Instancié, limité autour de la caméra. */
'use strict';
{const _bm=buildModels;buildModels=function(){_bm();if(typeof roundBox!=='function')return;
 let g=new Geo();roundBox(g,0,-.6,0,22,1.6,4.6,.8,C('#3d4248'));roundBox(g,0,.9,0,20.5,.3,4.2,.15,C('#7a5a3a'));roundBox(g,-7.5,1,0,4.2,2.3,3.4,.5,C('#fbf8f0'));roundBox(g,-7.5,3.3,0,4.6,.3,3.8,.15,C('#d9412b'));
 for(let i=0;i<3;i++)roundBox(g,-1+i*4.2,1.1,0,3.2,1,3.6,.4,[C('#c98a1e'),C('#2f6fb5'),C('#8a6a44')][i]);MOD.peniche=E.mesh(g);
 g=new Geo();roundBox(g,0,-.4,0,7,1.2,2.4,.6,C('#fbf8f0'));roundBox(g,-.5,.8,0,2.6,1.2,1.8,.4,C('#2f6fb5'));g.cyl(null,1.2,.8,0,.06,.06,5.5,5,C('#8a6a44'));g.tri(null,[1.3,1.3,0],[1.3,6,0],[3.6,1.4,0],C('#fbf8f0'));g.tri(null,[1.3,1.3,0],[3.6,1.4,0],[1.3,6,0],C('#fbf8f0'));MOD.voilier=E.mesh(g);
 g=new Geo();const B=C('#2b2f36');g.tri(null,[0,0,0],[-.6,.25,1.1],[.25,0,0],B);g.tri(null,[0,0,0],[.25,0,0],[-.6,.25,1.1],B);g.tri(null,[0,0,0],[-.6,.25,-1.1],[.25,0,0],B);g.tri(null,[0,0,0],[.25,0,0],[-.6,.25,-1.1],B);g.ball(null,0,0,0,.18,B,4);MOD.oiseau=E.mesh(g);
 for(const m of[MOD.peniche,MOD.voilier,MOD.oiseau])E.inst(m,8)}}
const VIE={paths:null,boats:[],birds:[],key:''};
function viePaths(){const key=W.seed+':'+W.towns.length;if(VIE.key===key)return;VIE.key=key;VIE.paths=[];VIE.boats=[];
 // rivière principale : on garde les tronçons en eau profonde
 if(W.riverZ){let cur=[];for(let x=60;x<WD.MW-60;x+=30){const z=W.riverZ(x);const ok=W.h0At(x,z)<-2.5;if(ok)cur.push({x,z});else{if(cur.length>25)VIE.paths.push(cur);cur=[]}}if(cur.length>25)VIE.paths.push(cur)}
 // la Seine dans Paris
 for(const t of W.towns)if(t.pf&&t.seine){const F=t.pf,P=[];for(let u=t.seine.uMin+100;u<=t.seine.uMax-100;u+=30){const q=F.L2W(u,F.vr(u)+(Math.abs(u)<F.Li?F.wi(u)/F.cs(u)+14:0));if(W.h0At(q.x,q.z)<-2.5)P.push(q)}if(P.length>20)VIE.paths.push(P)}
 let k=0;for(const P of VIE.paths){const n=Math.max(2,Math.min(8,Math.round(P.length/40)));for(let i=0;i<n;i++)VIE.boats.push({P,s:(i+.5)/n*(P.length-1),v:(k%2?1:-1)*(.5+((k*37)%10)/25),k:k++})}}
function vieFrame(dt){if(!MOD.peniche)return;viePaths();const c=E.cam,y=year(),tt=performance.now()/1000,R=Math.min(5000,1500+c.dist*1.4),go=G.paused?0:1;
 const L1=[],L2=[];for(const b of VIE.boats){const P=b.P;b.s+=b.v*dt*go*(1+(UI.speed||1)*.3);if(b.s>P.length-1.01){b.s=P.length-1.01;b.v=-Math.abs(b.v)}if(b.s<0){b.s=0;b.v=Math.abs(b.v)}
  const i=Math.floor(b.s),f=b.s-i,a=P[i],q=P[i+1];const x=a.x+(q.x-a.x)*f,z=a.z+(q.z-a.z)*f;if(Math.abs(x-c.tx)>R||Math.abs(z-c.tz)>R)continue;
  const dx=(q.x-a.x)*Math.sign(b.v),dz=(q.z-a.z)*Math.sign(b.v),side=b.k%2?2.5:-2.5,l=Math.hypot(dx,dz)||1;(y<1960||b.k%3)?L1.push([x-dz/l*side,z+dx/l*side,dx,dz,b]):L2.push([x-dz/l*side,z+dx/l*side,dx,dz,b])}
 const put=(m,A,sc)=>{E.inst(m,Math.max(8,A.length));const M=new Float32Array(16);for(const[x,z,dx,dz,b]of A){M4.basis(x,-.1+Math.sin(tt*1.3+x)*.08,z,dx,0,dz,sc,M);if(W.gv>=7&&PONT.coucher){const k=PONT.coucher(b,x,z,dx,dz,9,m===MOD.voilier?6:4.2);if(k<.995){M[4]*=k;M[5]*=k;M[6]*=k}}E.put(m,M,1,1,1,1)}E.flush(m)};
 put(MOD.peniche,y>=1960?L1.filter((_,i)=>i%2===0):L1,1);put(MOD.voilier,y>=1960?L2.concat(L1.filter((_,i)=>i%2)):L2,1);
 // oiseaux : trois vols qui tournent au-dessus des villes proches de la caméra
 const towns=W.towns.filter(t=>Math.abs(t.x-c.tx)<R&&Math.abs(t.z-c.tz)<R).slice(0,3),M=new Float32Array(16),BL=[];
 if(SET.vie)towns.forEach((t,j)=>{const r0=Math.min(220,t.Rs*.35),h=W.hAt(t.x,t.z)+45+j*12;for(let k=0;k<7;k++){const a=tt*(.18+j*.03)+k*.09,rr=r0+Math.sin(k*1.7)*14,x=t.x+Math.cos(a)*rr,z=t.z+Math.sin(a)*rr,flap=1+Math.sin(tt*9+k)*.35;BL.push([x,h+Math.sin(tt*2+k)*2,z,-Math.sin(a),Math.cos(a),flap])}});
 E.inst(MOD.oiseau,Math.max(8,BL.length));for(const[x,yy,z,dx,dz,fl]of BL){M4.basis(x,yy,z,dx,0,dz,1.6,M);M[8]*=fl;M[9]*=fl;M[10]*=fl;E.put(MOD.oiseau,M,1,1,1,1)}E.flush(MOD.oiseau)}
{const _so=sceneObjs;sceneObjs=function(){const o=_so();if(MOD.peniche&&W.towns&&W.towns.length){try{vieFrame(1/30)}catch(e){console.error(e)}o.push({m:MOD.peniche,shadow:E.cam.dist<1500},{m:MOD.voilier,shadow:E.cam.dist<1500});if(SET.vie&&E.cam.dist<2200)o.push({m:MOD.oiseau,shadow:false})}return o}}
