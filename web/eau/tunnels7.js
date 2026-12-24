/* ENTRÉES DE TUNNEL (refonte, phase 4) : le terrain est redécoupé finement autour de chaque entrée.
   La route descend dans une vraie tranchée aux talus réguliers, un portail en pierre la ferme, et la montagne passe par-dessus. */
'use strict';
const TUNP={heads:[],HH:6.8,sol:null};
(function(){
const hy=Math.hypot,LG=30,TA=1.15;
TUNP.find=function(){TUNP.heads=[];TUNP.mm=null;TUNP.src=PONT.spans;for(const sp of PONT.spans){if(!sp.tunnel)continue;const e=RD.edges[sp.e],S=sp.S,n=S.length;if(!e||n<3)continue;const V=e.prof||[];
  for(const f of[0,1]){const q=S[f?n-1:0],p=S[f?n-3:2],l=hy(p.x-q.x,p.z-q.z)||1,ux=(p.x-q.x)/l,uz=(p.z-q.z)/l,out=[{x:q.x,z:q.z,y:q.y-.1,s:0}];
   /* tracé de la route devant l'entrée */let i=V.findIndex(v=>Math.abs(v.s-q.s)<.01);if(i>=0){let a=0;for(let k=i+(f?1:-1);k>=0&&k<V.length&&a<LG+8;k+=f?1:-1){const b=out[out.length-1];a+=hy(V[k].x-b.x,V[k].z-b.z);out.push({x:V[k].x,z:V[k].z,y:V[k].y,s:a})}}
   if(out.length<2)out.push({x:q.x-ux*30,z:q.z-uz*30,y:q.y-.1,s:30});
   const w=sp.hw+1.7;TUNP.heads.push({x:q.x,z:q.z,y0:q.y-.1,ux,uz,hw:sp.hw,w,W:w+TUNP.HH/TA+.3,out,e:sp.e})}}};
/* position par rapport à une entrée : t = profondeur dans la montagne, o = écart latéral, d/y/s = distance, hauteur et abscisse sur la route devant l'entrée */
TUNP.pos=function(H,x,z){const rx=x-H.x,rz=z-H.z,t=rx*H.ux+rz*H.uz,o=Math.abs(-rx*H.uz+rz*H.ux);let d=o,y=H.y0,s=0;if(t<0){d=1e9;const P=H.out;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],dx=b.x-a.x,dz=b.z-a.z,f=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1))),q=hy(x-a.x-dx*f,z-a.z-dz*f);if(q<d){d=q;y=a.y+(b.y-a.y)*f;s=a.s+(b.s-a.s)*f}}}return{t,o,d,y,s}};
TUNP.mailles=function(){if(typeof PONT==='undefined'||!PONT.spans)return null;if(TUNP.src!==PONT.spans)TUNP.find();if(TUNP.mm)return TUNP.mm;const M=TUNP.mm=new Map(),G=WD.G;for(const H of TUNP.heads){const add=(x,z,R)=>{for(let j=Math.floor((z-R)/G);j<=Math.floor((z+R)/G);j++)for(let i=Math.floor((x-R)/G);i<=Math.floor((x+R)/G);i++){const k=j*WD.NX+i;let L=M.get(k);if(!L)M.set(k,L=[]);if(!L.includes(H))L.push(H)}};for(const q of H.out)add(q.x,q.z,H.W+6);for(const t of[6,14])add(H.x+H.ux*t,H.z+H.uz*t,H.W+9)}return M};
const cel=(x,z)=>{const M=TUNP.mailles();if(!M||!M.size)return null;/* loin de toute entrée : réponse immédiate */if(TUNP.mk!==M){TUNP.mk=M;TUNP.kw=Math.ceil(WD.NX/16)+1;const K=TUNP.kq=new Uint8Array(TUNP.kw*(Math.ceil(WD.NZ/16)+1));for(const k of M.keys())K[((k/WD.NX|0)>>4)*TUNP.kw+((k%WD.NX)>>4)]=1}const ci=Math.floor(x/WD.G),cj=Math.floor(z/WD.G);if(ci<0||cj<0||!TUNP.kq[(cj>>4)*TUNP.kw+(ci>>4)])return null;return M.get(cj*WD.NX+ci)};
/* relief autour d'une entrée */
TUNP.h=function(L,x,z,h){for(const H of L){const q=TUNP.pos(H,x,z);if(q.t<6.4){if(q.s<LG+7){const rj=Math.max(0,Math.min(1,(q.s-12)/16)),b=(q.y-.12)*(1-rj)+h*rj+Math.max(0,q.d-H.w)*TA+Math.max(0,q.s-LG)*1.2;h=q.d<H.w&&q.s<LG?b:Math.min(h,b)}}
  else if(q.t<26){const c=H.y0+TUNP.HH-.3-Math.max(0,q.o-H.W)*.75-Math.max(0,q.t-11)*.75;h=Math.max(h,c)}}return h};
/* hauteur de la chaussée devant une entrée (null ailleurs) */
TUNP.route=function(x,z){const L=cel(x,z);if(!L)return null;for(const H of L){if(PONT.ici>=0&&H.e!==PONT.ici)continue;const q=TUNP.pos(H,x,z);if(PONT.haut!=null&&Math.abs(q.y-PONT.haut)>5)continue;if(q.t<1&&q.d<H.w+.6&&q.s<LG){const rj=Math.max(0,Math.min(1,(q.s-12)/16));let b=W.hAt(x,z)+.08;if(rj>0&&PONT.deckAt){const d=PONT.deckAt(x,z);if(d!=null)b=d-.02}return q.y*(1-rj)+b*rj}}return null};
TUNP.devant=function(x,z){const L=cel(x,z);if(!L)return false;for(const H of L){const q=TUNP.pos(H,x,z);if(q.t<3.2&&q.d<H.w+2&&q.s<LG)return true}return false};
/* pas d'arbre dans la tranchée ni sur le portail */
TUNP.libre=function(x,z){const L=cel(x,z);if(!L)return true;for(const H of L){const q=TUNP.pos(H,x,z);if(q.t<1?(q.d<H.w+7&&q.s<LG+4):(q.t<10&&q.o<H.W+1.5))return false}return true};
/* le revêtement de la route s'arrête net au portail */
TUNP.effacer=function(f){TUNP.mailles();for(const H of TUNP.heads)f(H.x+H.ux*9,H.z+H.uz*9,13,(x,z)=>(x-H.x)*H.ux+(z-H.z)*H.uz>2.3)};
/* portails */
TUNP.build=function(g){if(TUNP.src!==PONT.spans)TUNP.find();const gs=new Geo(),sc=C('#d2c5a6'),sj=C('#a89a7e'),sd=C('#bfb192'),nr=C('#14161a'),HH=TUNP.HH;
 for(const H of TUNP.heads){const F=KIT.face(H.x,H.y0,H.z,-H.ux,-H.uz);F.o=[H.x-F.U[0]*H.W,H.y0-.7,H.z-F.U[1]*H.W];const WW=H.W*2,cx=H.W,rr=H.hw+1,T=HH+.7,yn=3,ar=Math.min(T-yn-1.1,rr*.95),K=16,arc=[];for(let k=0;k<=K;k++){const a=Math.PI*(1-k/K);arc.push([cx+Math.cos(a)*rr,yn+Math.sin(a)*ar])}
  const P=KIT.P,N=[F.N[0],0,F.N[1]];KIT.fq(g,F,0,0,cx-rr,T,0,sc);KIT.fq(g,F,cx+rr,0,WW,T,0,sc);
  for(let k=0;k<K;k++){const a=arc[k],b=arc[k+1];KIT.Q(g,P(F,a[0],a[1],0),P(F,b[0],b[1],0),P(F,b[0],T,0),P(F,a[0],T,0),sc,N);
   /* voussoirs alternés autour de la voûte */const e=1.2,A=[cx+(a[0]-cx)*e,yn+(a[1]-yn)*(e+.04)],B=[cx+(b[0]-cx)*e,yn+(b[1]-yn)*(e+.04)];KIT.Q(g,P(F,a[0],a[1],.2),P(F,b[0],b[1],.2),P(F,B[0],B[1],.2),P(F,A[0],A[1],.2),k%2?sj:sd,N);KIT.Q(g,P(F,A[0],A[1],.2),P(F,B[0],B[1],.2),P(F,B[0],B[1],0),P(F,A[0],A[1],0),sj,[0,1,0]);
   KIT.Q(g,P(F,a[0],a[1],.2),P(F,b[0],b[1],.2),P(F,b[0],b[1],-2.3),P(F,a[0],a[1],-2.3),sj,[0,-1,0])}
  for(const s of[-1,1]){const u=cx+s*rr;KIT.Q(g,P(F,u,0,.2),P(F,u,yn,.2),P(F,u,yn,-2.3),P(F,u,0,-2.3),sj,[-s*F.U[0],0,-s*F.U[1]]);KIT.fb(g,F,s<0?u-.75:u,s<0?u:u+.75,0,yn,0,.2,sd);
   /* contreforts */KIT.fb(g,F,cx+s*(rr+2.4)-.55,cx+s*(rr+2.4)+.55,0,T-.2,0,.55,sd)}
  KIT.fq(g,F,cx-rr-.1,0,cx+rr+.1,yn+ar+.1,-2.25,nr);
  /* clé de voûte, corniche et parapet */KIT.fb(g,F,cx-.45,cx+.45,yn+ar-.1,yn+ar+1,0,.42,sj);KIT.fb(g,F,-.15,WW+.15,T-.2,T+.05,-2.6,.24,sj);KIT.fb(g,F,0,WW,T+.05,T+.55,-.35,.06,sc);KIT.fb(g,F,-.08,WW+.08,T+.55,T+.68,-.42,.14,sj);
  for(let v=.9;v<T-.4;v+=.9)for(const[a,b]of[[0,cx-rr-1.1],[cx+rr+1.1,WW]])KIT.fb(g,F,a,b,v,v+.05,0,.015,sj);
  /* le sol passe par-dessus : même matière que le terrain */const lat=(o,t,y)=>[H.x+H.ux*t+F.U[0]*o,y,H.z+H.uz*t+F.U[1]*o],top=t=>H.y0+HH-.12-Math.max(0,t-11)*.75,cs=(o,t)=>{const p=lat(o,t,0),c=[.47,.63,.29];return[c[0],c[1],c[2],W.gv>=6?regionAt(p[0],p[2])*.25:0]};
  for(let k=0;k<5;k++){const t0=2.2+k*2.3,t1=t0+2.3;for(let m=-3;m<3;m++){const a=m/3*H.W,b=(m+1)/3*H.W;KIT.Q(gs,lat(a,t0,top(t0)),lat(b,t0,top(t0)),lat(b,t1,top(t1)),lat(a,t1,top(t1)),cs((a+b)/2,(t0+t1)/2),[0,1,0])}}
  for(const s of[-1,1])KIT.Q(g,lat(s*H.W,0,H.y0+HH),lat(s*H.W,11,H.y0+HH),lat(s*H.W,11,H.y0-1),lat(s*H.W,0,H.y0-1),sc,[s*F.U[0],0,s*F.U[1]])}
 if(TUNP.sol)E.update(TUNP.sol,gs);else TUNP.sol=E.mesh(gs,true)};
{const _so=sceneObjs;sceneObjs=function(){const o=_so();if(W.gv>=7&&TUNP.sol&&TUNP.heads.length)o.push({m:TUNP.sol,mode:1});return o}}
{const _pt=W.placeTrees;W.placeTrees=function(r){_pt.call(this,r);if(W.gv>=7&&TUNP.mailles()&&TUNP.heads.length)this.trees=this.trees.filter(t=>TUNP.libre(t.x,t.z))}}
})();
