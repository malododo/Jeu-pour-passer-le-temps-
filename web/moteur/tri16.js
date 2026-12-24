'use strict';
/* ======================================================================
   tri16.js : ne dessiner que ce qui se voit.
   1. chaque modèle reçoit trois versions allégées, calculées en arrière-plan ;
   2. chaque instance (maison, traverse, arbre, lampadaire…) prend la version qui
      convient à SA distance ; trop petite pour être vue, elle n'est pas dessinée ;
   3. les ombres du décor sont peintes une fois et gardées ; seuls les véhicules
      ont une ombre qui bouge, projetée au sol.
   Rien n'est réglé selon la vitesse de l'appareil : l'image reste la même.
   ====================================================================== */
const TRI={H:[.3,1,3],fil:[],att:new Map(),id:0,st:{},omb:{t:-9,h:0,n:0},SEUIL:.75};
/* ---------- allègement : regroupe les points voisins de même face et de même couleur ---------- */
function triAllege(p,n,c,I,h,rond,plat){
 const nv=p.length/3,sz=1<<Math.ceil(Math.log2(nv*2+4)),mk=sz-1,T=new Int32Array(sz).fill(-1),R=new Int32Array(nv),K=new Float64Array(nv);let m=0;const PL=[];
 const sn=[],src=[],E2=[];let gx=0,gy=0,gz=0;for(let i=0;i<nv;i++){gx+=p[i*3];gy+=p[i*3+1];gz+=p[i*3+2]}gx/=nv;gy/=nv;gz/=nv;/* on garde le point le plus à l'extérieur : la silhouette ne rétrécit pas */
 for(let i=0;i<nv;i++){const a=i*3,b=i*4,nx=n[a],ny=n[a+1],nz=n[a+2],ax=Math.abs(nx),ay=Math.abs(ny),az=Math.abs(nz);
  /* sols, allées, rues : couches posées à quelques centimètres l'une de l'autre, on n'y déplace aucun point */if(plat&&ny>118){sn.push(nx,ny,nz);E2.push(0);src.push(i);R[i]=m;PL[m]=1;m++;continue}
  const f=rond?0:ay>=ax&&ay>=az?(ny>0?0:1):ax>=az?(nx>0?2:3):(nz>0?4:5);
  const X=Math.round(p[a]/h)+4096,Y=Math.round(p[a+1]/h)+1024,Z=Math.round(p[a+2]/h)+4096;
  const k=(((X*2048+Y)*8192+Z)*6+f)*4096+((c[b]>>5)<<9|(c[b+1]>>5)<<6|(c[b+2]>>5)<<3|(c[b+3]>>5));
  let q=(Math.imul(X,73856093)^Math.imul(Y,19349663)^Math.imul(Z,83492791)^Math.imul(f*4096+(k%4096),2654435))&mk;
  while(T[q]>=0&&K[T[q]]!==k)q=(q+1)&mk;
  if(T[q]<0){T[q]=m;K[m]=k;src.push(i);sn.push(nx,ny,nz);E2.push((p[a]-gx)**2+(p[a+1]-gy)**2+(p[a+2]-gz)**2);m++}else{const j=T[q],e=(p[a]-gx)**2+(p[a+1]-gy)**2+(p[a+2]-gz)**2;sn[j*3]+=nx;sn[j*3+1]+=ny;sn[j*3+2]+=nz;if(e>E2[j]){E2[j]=e;src[j]=i}}
  R[i]=T[q]}
 const J=[],V=new Set();for(let t=0;t<I.length;t+=3){const a=R[I[t]],b=R[I[t+1]],d=R[I[t+2]];if(a===b||b===d||a===d)continue;
  if(PL[a]){/* un détail trop fin pour être vu (ligne blanche au loin) disparaît */const A=src[a]*3,B=src[b]*3,D=src[d]*3,ux=p[B]-p[A],uz=p[B+2]-p[A+2],vx=p[D]-p[A],vz=p[D+2]-p[A+2],L=Math.max(ux*ux+uz*uz,vx*vx+vz*vz,(ux-vx)**2+(uz-vz)**2);if(Math.abs(ux*vz-uz*vx)/Math.sqrt(L||1)<h*.4)continue}
  let u=a,v=b,w=d;while(u>v||u>w){const x=u;u=v;v=w;w=x}const k=(u*m+v)*m+w;if(m<200000){if(V.has(k))continue;V.add(k)}J.push(a,b,d)}
 /* ne garder que les points utilisés */
 const U=new Int32Array(m).fill(-1);let o=0;for(let i=0;i<J.length;i++){if(U[J[i]]<0)U[J[i]]=o++;J[i]=U[J[i]]}
 const P=new Float32Array(o*3),N=new Int8Array(o*3),C=new Uint8Array(o*4);
 for(let j=0;j<m;j++){const q=U[j];if(q<0)continue;const i=src[j];P[q*3]=p[i*3];P[q*3+1]=p[i*3+1];P[q*3+2]=p[i*3+2];let X=sn[j*3],Y=sn[j*3+1],Z=sn[j*3+2],l=Math.hypot(X,Y,Z);if(l<25){/* faces opposées réunies : la lumière vient alors de la forme elle-même (sinon la face serait noire) */X=p[i*3]-gx;Y=Math.abs(p[i*3+1]-gy)+.2;Z=p[i*3+2]-gz;l=Math.hypot(X,Y,Z)||1}N[q*3]=Math.round(X/l*127);N[q*3+1]=Math.round(Y/l*127);N[q*3+2]=Math.round(Z/l*127);for(let e=0;e<4;e++)C[q*4+e]=c[i*4+e]}
 return[P,N,C,o<65535?new Uint16Array(J):new Uint32Array(J)]}
function triPack(g){const nv=g.p.length/3,N=new Int8Array(nv*3),C=new Uint8Array(nv*4),n=g.n,c=g.c;for(let i=0;i<nv*3;i++){const v=n[i];N[i]=v>=1?127:v<=-1?-127:Math.round(v*127)}for(let i=0;i<nv*4;i++){const v=c[i];C[i]=v>=1?255:v<=0?0:Math.round(v*255)}return[new Float32Array(g.p),N,C,nv<65535?new Uint16Array(g.i):new Uint32Array(g.i)]}
function triNiveaux(p,n,c,I,H,rond,plat){const o=[];let a=[p,n,c,I];for(const h of H){const b=triAllege(a[0],a[1],a[2],a[3],h,rond,plat&&h<2);if(b[3].length&&b[3].length<a[3].length*.8){o.push(b);a=b}else o.push(b[3].length?0:-1)}return o}
/* un très grand maillage (tous les ponts du pays, un parc entier) est coupé en carreaux : on ne dessine que ceux qu'on voit */
function triCarreaux(p,n,c,I,CT){const G=new Map();for(let t=0;t<I.length;t+=3){const a=I[t]*3,b=I[t+1]*3,d=I[t+2]*3,k=Math.floor((p[a]+p[b]+p[d])/3/CT)*100003+Math.floor((p[a+2]+p[b+2]+p[d+2])/3/CT);let g=G.get(k);if(!g)G.set(k,g=[]);g.push(I[t],I[t+1],I[t+2])}
 const o=[];for(const J of G.values()){const U=new Map(),K=[];for(const i of J){let q=U.get(i);if(q===undefined)U.set(i,q=U.size);K.push(q)}const m=U.size,P=new Float32Array(m*3),N=new Int8Array(m*3),C=new Uint8Array(m*4);for(const[i,q]of U){for(let e=0;e<3;e++){P[q*3+e]=p[i*3+e];N[q*3+e]=n[i*3+e]}for(let e=0;e<4;e++)C[q*4+e]=c[i*4+e]}o.push([P,N,C,m<65535?new Uint16Array(K):new Uint32Array(K)])}return o}
(function(){let w=null;try{const src=triAllege.toString()+'\n'+triNiveaux.toString()+'\n'+triCarreaux.toString()+'\nonmessage=e=>{const d=e.data;let o=[];const t=[],tr=o=>{for(const l of o)if(l&&l!==-1)for(const a of l)t.push(a.buffer)};try{if(d.CT){o=triCarreaux(d.p,d.n,d.c,d.i,d.CT).map(k=>[k,...triNiveaux(...k,d.H,0,1)]);o.forEach(tr)}else{o=triNiveaux(d.p,d.n,d.c,d.i,d.H,d.rond,d.fixe);tr(o)}}catch(x){}postMessage({id:d.id,o},t)}';
  w=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})));w.onmessage=e=>{TRI.recu(e.data.id,e.data.o);TRI.envoi()};w.onerror=()=>{TRI.w=null;for(const[id,r]of TRI.att)TRI.fil.push(r);TRI.att.clear()}}catch(e){w=null}TRI.w=w})();
TRI.recu=function(id,o){const r=TRI.att.get(id);TRI.att.delete(id);if(!r||r.m.P0!==r.P)return;const m=r.m,P=r.P;m.P0=null;m.P1=r.CT?null:P;const DQ=DISQUE.w,mk=(o,m)=>{const L=[m];let der=m;if(DQ){/* tout part sur le stockage : le modèle entier et ses versions allégées */const P1=m.P1&&m.P1!==1?m.P1:null;if(P1&&!m.dq){m.dq=DISQUE.range(P1,true);DISQUE.suit(m)}m.P1=null;const l0=m.dq,R=[l0];let q=l0;for(const l of o){if(l&&l!==-1){const rec=DISQUE.range(l),x={geo:DISQUE.forme(rec,m.geo.boundingSphere,m.geo.userData.leaf),n:rec.ni,o3:{},icap:0,ic:0,inst:false,fixe:1,fx:r.fixe,dq:rec};x.geo.userData.S.m=x;x.qui=m.qui;der=x;q=rec}L.push(der);R.push(q)}if(r.fixe&&R[2]&&R[2].ni<20000){m.A2=R[2];m.A1=R[1]&&R[1].ni<20000?R[1]:null}m.L=L;return}if(r.fixe&&!m.A2){const v=x=>x&&x!==-1?x:null,P1=m.P1&&m.P1!==1?m.P1:null,l1=v(o[0])||P1,l2=v(o[1])||l1;if(l2&&l2[3].length<20000)m.A2=l2;if(l1&&m.A2)m.A1=l1[3].length<20000?l1:null;m.P1=null}for(const l of o){if(l&&l!==-1){const x={geo:E.geo(...l),n:l[3].length,o3:{},icap:0,ic:0,inst:false,fixe:1};x.geo.userData.leaf=m.geo.userData.leaf;/* même volume que l'original */x.geo.boundingSphere=m.geo.boundingSphere;x.qui=m.qui;der=x}L.push(der)}m.L=L};
 if(r.CT){if(!o.length)return;m.T=o.map(k=>{const t={geo:E.geo(...k[0]),n:k[0][3].length,o3:{},icap:0,ic:0,inst:false,ver:1,qui:m.qui,P1:k[0]};mk(k.slice(1),t);return t});for(const k in m.o3)m.o3[k].removeFromParent();m.o3={};m.geo.dispose();if(m.dq){DISQUE.ote(m.dq);m.dq=null}}else mk(o,m)};
/* maillage livré avec ses versions allégées déjà prêtes */
TRI.niveaux=function(L){const m={geo:E.geo(...L[0]),n:L[0][3].length,o3:{},icap:0,ic:0,inst:false,ver:1,P0:1};if(window.__qui)m.qui='ATELIER';if(DISQUE.w){m.dq=DISQUE.range(L[0],true);m.geo.userData.S.m=m;DISQUE.suit(m)}TRI.att.set(0,{m,P:1});TRI.recu(0,L.slice(1));return m};
/* demande l'allègement d'un maillage (une seule fois, à la première vue de loin) */
TRI.demande=function(m,sm,rond,fixe){/* sm : taille réelle d'une instance (certains modèles sont des cubes d'un mètre étirés) */const H=TRI.H.map((h,i)=>rond?Math.min(h*2.8/(sm||1),m.geo.boundingSphere.radius*[.22,.5,.85][i]):sm>3?Math.max(h/sm,[.05,.12,.2][i]):h/(sm||1)),CT=fixe&&m.n>9000&&m.geo.boundingSphere.radius>330?300:0;const P=m.P0;if(!P||P.dem)return;if(P.rg){P.dem=1;DISQUE.lis(m.dq,a=>{if(m.P0!==P)return;m.P0=a||null;if(a)TRI.demande(m,sm,rond,fixe)});return}if(m.n<40){if(fixe)m.A2=m.A1=P;m.P0=null;return}P.dem=1;const r={m,P,H,CT,rond,fixe};
 TRI.fil.push(r);TRI.envoi()};
/* quatre modèles au plus en route vers l'ouvrier : pas de copies qui s'empilent en mémoire */
TRI.envoi=function(){while(TRI.w&&TRI.fil.length&&TRI.att.size<4){const r=TRI.fil.shift(),P=r.P;if(r.m.P0!==P)continue;const id=++TRI.id;TRI.att.set(id,r);TRI.w.postMessage({id,p:P[0],n:P[1],c:P[2],i:P[3],H:r.H,CT:r.CT,rond:r.rond,fixe:r.fixe})}};
TRI.installe=function(T){
 const hyp=(a,b,c)=>c===undefined?Math.sqrt(a*a+b*b):Math.sqrt(a*a+b*b+c*c);
 const vieux={mesh:E.mesh,update:E.update,free:E.free,flush:E.flush,inst:E.inst};
 E.mesh=function(g,dyn){const pk=this.pack(g),m={geo:this.geo(...pk),n:g.i.length,o3:{},icap:0,ic:0,inst:false,ver:1};m.P0=pk;DISQUE.neuf(m);if(window.__qui)m.qui=(new Error).stack.split('\n').slice(2,9).map(l=>(l.match(/at (\S+)?.*?([\w]+\.js):(\d+)/)||[]).slice(1,4).join('@')).filter(x=>!/render3|tri16/.test(x)).slice(0,2).join(' < ');return m};
 const oteL=m=>{DISQUE.plusNeuf(m);if(m.los){for(const l of m.los.values())E.free(l);m.los=null}if(m.L){const vu=new Set([m]);for(const l of m.L)if(!vu.has(l)){vu.add(l);for(const k in l.o3){l.o3[k].removeFromParent();E.live.delete(l.o3[k])}l.geo.dispose();if(l.dq){DISQUE.ote(l.dq);l.dq=null}}m.L=null}if(m.dq){DISQUE.ote(m.dq);m.dq=null}m.dem=0;m.A2=m.A1=null;if(m.vu){m.vu=null}if(m.T){for(const t of m.T){oteL(t);for(const k in t.o3)t.o3[k].removeFromParent();if(t.los)for(const l of t.los.values())for(const k in l.o3)l.o3[k].removeFromParent();t.geo.dispose()}m.T=null}if(m.vo){ote(m.vo);m.vo=null}m.P0=null};
 const ote=v=>{for(const k in v.o3){const o=v.o3[k];o.removeFromParent();E.live.delete(o);if(o.dispose)o.dispose()}v.o3={};/* les points appartiennent au modèle : on ne libère que les listes d'instances */const g=v.geo;g.setIndex(null);for(const k of['position','normal','aC'])g.deleteAttribute(k);g.dispose();const S=g.userData.S;g.userData.S=null;v.ote=true;GEO_LACHE(S,g)};
 E.update=function(m,g){oteL(m);const old=m.geo,pk=this.pack(g);m.geo=this.geo(...pk);m.n=g.i.length;m.P0=pk;DISQUE.neuf(m);m.ver=(m.ver||0)+1;for(const k in m.o3)m.o3[k].geometry=m.geo;old.dispose()};
 E.free=function(m){if(!m)return;oteL(m);vieux.free.call(this,m)};
 E.flush=function(m){vieux.flush.call(this,m);m.ver=(m.ver||0)+1;m.vf=TRI.f};
 E.inst=function(m,c){const a=m.im,r=vieux.inst.call(this,m,c);if(m.im!==a)m.ver=(m.ver||0)+1;return r};
 /* ---------- ombre portée des véhicules : le modèle est couché sur le sol, dans le sens du soleil ---------- */
 const matO=TRI.matO=new T.ShaderMaterial({/* une seule couche d'ombre par point (pochoir), sans toucher à la profondeur : plus de contour ni de plaques dans l'ombre */transparent:true,depthWrite:false,stencilWrite:true,stencilRef:1,stencilFunc:T.NotEqualStencilFunc,stencilZPass:T.ReplaceStencilOp,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-6,side:T.DoubleSide,uniforms:{uS:{value:new T.Vector3(0,1,0)},uA:{value:.4},uE:{value:new T.Vector3()}},
  vertexShader:`uniform vec3 uS,uE;varying float vD;void main(){mat4 I=mat4(1.);
#ifdef USE_INSTANCING
I=instanceMatrix;
#endif
vec3 p=position;p.x+=(I[2].w-p.z)*(I[0].w+I[1].w*p.x);I[0].w=0.;I[1].w=0.;I[2].w=0.;mat4 M=modelMatrix*I;vec3 s=normalize(transpose(mat3(M))*uS);float y=max(p.y,0.);p.xz-=s.xz/max(s.y,.28)*y;p.y=.07;vec4 w=M*vec4(p,1.);vD=distance(w.xyz,uE);gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform float uA;varying float vD;void main(){float a=uA*(1.-smoothstep(260.,420.,vD));if(a<.02)discard;gl_FragColor=vec4(.03,.045,.09,a);}`});
 /* ---------- scène à part pour peindre les ombres du décor ---------- */
 const S=TRI.S=new T.Scene();S.matrixWorldAutoUpdate=false;const so=TRI.so=new T.DirectionalLight(0xffffff,1);so.castShadow=true;S.add(so);S.add(so.target);TRI.rt=new T.WebGLRenderTarget(1,1);TRI.cv=new T.PerspectiveCamera(10,1,.1,1);TRI.cv.position.set(0,-1e6,0);TRI.cv.updateMatrixWorld();
 TRI.lie=()=>{so.shadow=E.sunL.shadow;E.r.shadowMap.autoUpdate=false};
 TRI.regle=q=>{TRI.fin=q.fin;TRI.haut=q.dpr;if(so.shadow.mapSize.x!==q.om){so.shadow.mapSize.set(q.om,q.om);if(so.shadow.map){so.shadow.map.dispose();so.shadow.map=null}TRI.omb.R=0}};
 /* sphère englobante de toutes les instances */
 const etendue=m=>{if(m.ev===m.ver&&m.es)return m.es;const a=m.im.array,g=m.geo.boundingSphere,n=m.ic;let x0=1e9,y0=1e9,z0=1e9,x1=-1e9,y1=-1e9,z1=-1e9,sm=0;
  for(let i=0,o=0;i<n;i++,o+=16){const x=a[o+12],y=a[o+13],z=a[o+14];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z;const s=Math.max(a[o]*a[o]+a[o+1]*a[o+1]+a[o+2]*a[o+2],a[o+4]*a[o+4]+a[o+5]*a[o+5]+a[o+6]*a[o+6],a[o+8]*a[o+8]+a[o+9]*a[o+9]+a[o+10]*a[o+10]);if(s>sm)sm=s}
  sm=Math.sqrt(sm);const r0=(g.radius+g.center.length())*sm;m.ev=m.ver;return m.es=[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,hyp(x1-x0,y1-y0,z1-z0)/2+r0,r0,sm]};
 const racine=m=>m.src||m;
 const vueDe=(l,cap)=>{const geo=l.geo,g=new T.BufferGeometry();GEO_PTS(g,geo);g.boundingSphere=geo.boundingSphere;g.userData.leaf=geo.userData.leaf;GEO_PART(g,geo);const v={geo:g,n:l.n,o3:{},ic:0,icap:cap,inst:true,g0:geo};
  v.im=new T.InstancedBufferAttribute(new Float32Array(cap*16),16);v.icA=new T.InstancedBufferAttribute(new Float32Array(cap*4),4);v.im.setUsage(T.DynamicDrawUsage);v.icA.setUsage(T.DynamicDrawUsage);g.setAttribute('iC',v.icA);return v};
 const envoie=v=>{for(const[a,k]of[[v.im,16],[v.icA,4]]){a.clearUpdateRanges();a.addUpdateRange(0,v.ic*k);a.needsUpdate=true}};
 const met=(v,A,C,i)=>{const o=v.ic*16,s=i*16,B=v.im.array;for(let k=0;k<16;k++)B[o+k]=A[s+k];const p=v.ic*4,q=i*4,D=v.icA.array;D[p]=C[q];D[p+1]=C[q+1];D[p+2]=C[q+2];D[p+3]=C[q+3];v.ic++};
 const cnt=[0,0,0,0];
 /* répartit les instances selon leur distance : une liste par version du modèle */
 const repartit=(m,L,D,ex,ey,ez,px,frac)=>{const A=m.im.array,C=m.icA.array,n=m.ic,g=m.geo.boundingSphere,rg=g.radius+g.center.length(),B=m.nv&&m.nv.length>=n?m.nv:(m.nv=new Int8Array(Math.max(16,m.icap)));cnt[0]=cnt[1]=cnt[2]=cnt[3]=0;
  const ar=m.rond?.55:1,d0=D[0]*D[0],d1=D[1]*D[1]*ar*ar,d2=D[2]*D[2]*ar*ar,lim=(rg*px/TRI.SEUIL)**2;
  for(let i=0,o=0;i<n;i++,o+=16){const x=A[o+12]-ex,y=A[o+13]-ey,z=A[o+14]-ez,d=x*x+y*y+z*z,s=Math.max(A[o]*A[o]+A[o+1]*A[o+1]+A[o+2]*A[o+2],A[o+4]*A[o+4]+A[o+5]*A[o+5]+A[o+6]*A[o+6],A[o+8]*A[o+8]+A[o+9]*A[o+9]+A[o+10]*A[o+10]);
   if(d>lim*s||(frac<1&&d>2.25e6&&(i*.6180339)%1>frac)){B[i]=-1;continue}const k=d<d0?0:d<d1?1:d<d2?2:3;B[i]=k;cnt[k]++}
  /* versions identiques : une seule liste */
  if(L[3]===L[2]){cnt[2]+=cnt[3];cnt[3]=0}if(L[2]===L[1]){cnt[1]+=cnt[2];cnt[2]=0}if(L[1]===L[0]){cnt[0]+=cnt[1];cnt[1]=0}
  const V=m.vu||(m.vu=[null,null,null,null]),re=k=>{while(k>0&&L[k]===L[k-1])k--;return k};
  for(let k=0;k<4;k++){if(!cnt[k]){if(V[k])V[k].ic=0;continue}let v=V[k];if(!v||v.cap<cnt[k]){const cap=Math.ceil(cnt[k]*1.3)+4;v=V[k]={cap,A:new Float32Array(cap*16),C:new Float32Array(cap*4),ic:0,uid:++TRI.id}}v.ic=0;v.rev=(v.rev||0)+1}
  const map=[re(0),re(1),re(2),re(3)];for(let i=0;i<n;i++)if(B[i]>=0){const v=V[map[B[i]]],o=v.ic*16,s=i*16,D2=v.A;for(let k=0;k<16;k++)D2[o+k]=A[s+k];const p=v.ic*4,q=i*4,E2=v.C;E2[p]=C[q];E2[p+1]=C[q+1];E2[p+2]=C[q+2];E2[p+3]=C[q+3];v.ic++}};
 /* ---------- groupes : toutes les maisons de même modèle, de tous les quartiers visibles, en un seul objet ---------- */
 const GR=TRI.gr=new Map();
 const groupe=(l,mode,bouge,A,C,ic,sig,qui)=>{if(!l.geo.index){DISQUE.veut(l);return}const u=l.uid||(l.uid=++TRI.id),k=u*16+mode+(bouge?.5:0);let g=GR.get(k);if(!g)GR.set(k,g={v:null,l,mode,bouge,P:[],sig:0,qui});if(g.f!==TRI.f){g.f=TRI.f;g.P.length=0;g.h=0;g.n=0}g.P.push(A,C,ic);g.n+=ic;g.h=(g.h*131+sig)%1e9};
 /* ---------- le tri de l'image ---------- */
 /* ---------- pâtés : tout ce qui est fixe et loin dans un même carré devient un seul objet ---------- */
 const PT=TRI.pt=new Map(),CP0=900;
 const fond=m=>{let nv=0,ni=0;for(const a of m){nv+=a[0].length/3;ni+=a[3].length}const P=new Float32Array(nv*3),N=new Int8Array(nv*3),C=new Uint8Array(nv*4),I=new Uint32Array(ni);let v=0,i=0;for(const a of m){P.set(a[0],v*3);N.set(a[1],v*3);C.set(a[2],v*4);const J=a[3];for(let k=0;k<J.length;k++)I[i+k]=J[k]+v;v+=J.length?a[0].length/3:a[0].length/3;i+=J.length}return{geo:E.geo(P,N,C,I),n:ni,o3:{},icap:0,ic:0,inst:false,fixe:1,qui:'PATE'}};
 const libere=c=>{if(c.m){for(const k in c.m.o3){c.m.o3[k].removeFromParent();E.live.delete(c.m.o3[k])}c.m.geo.dispose();c.m=null}};
 TRI.image=function(objs,c){const f=TRI.f=(TRI.f||0)+1,ex=E.eye[0],ey=E.eye[1],ez=E.eye[2],px=E.cv.height/(2*Math.tan(c.fov/2)),K=px*(TRI.fin||.8),D=[TRI.H[0]*K,TRI.H[1]*K,TRI.H[2]*K],st=TRI.st={obj:0,tri:0,cach:0,petit:0};let hash=0,bat=1;for(const C of PT.values()){C.n=0;C.h=0}
  const range=(m,x,z,mode,q)=>{const G2=mode!==9&&mode!==1&&Math.max(Math.abs((Math.floor(x/3600)+.5)*3600-ex),Math.abs((Math.floor(z/3600)+.5)*3600-ez))>1800+D[2]*.8,CP=mode===9?3000:mode===1?4000:G2?3600:900,k=((Math.floor(x/CP)*4001+Math.floor(z/CP))*16+mode)*2+(G2?1:0);let C=PT.get(k);if(!C)PT.set(k,C={L:[],n:0,h:0,hb:-1,s:0,m:null,cp:CP,x:(Math.floor(x/CP)+.5)*CP,z:(Math.floor(z/CP)+.5)*CP,mode});C.L[C.n++]=m;C.L[C.n++]=q;C.h=(C.h*31+(m.uid||(m.uid=++TRI.id))*7+(m.ver||1))%1e9;C.f=f};
  if(TRI.fil.length&&!TRI.w){const r=TRI.fil.shift();TRI.att.set(-1,r);TRI.recu(-1,r.CT?triCarreaux(...r.P,r.CT).map(k=>[k,...triNiveaux(...k,r.H,0,1)]):triNiveaux(...r.P,r.H,r.rond,r.fixe))}
  const vif=[];TRI.vifs=TRI.vifs||[];/* version k d'un modèle, ou la plus proche déjà en mémoire */const la=(L,k)=>{if(L[k].geo.index)return L[k];DISQUE.veut(L[k]);for(const e of[1,-1,2,-2,3,-3]){const j=k+e;if(j>=0&&j<4&&L[j].geo.index)return L[j]}return L[k]};const mort=m=>{const S=m.geo.userData.S;if(m.ote||S&&S.mort){TRI.morts=(TRI.morts||0)+1;if(window.__qui)(TRI.mq=TRI.mq||[]).push(m.qui);return true}return false};const pose=(m,q)=>{if(mort(m))return;{const S=m.geo.userData.S;if(S){S.uf=f;S.ut=DISQUE.t}}if(!m.geo.index){DISQUE.veut(m);st.vide=(st.vide||0)+1;return}const ob=E.obj(m,q.mode||0,q.blend);if(ob.vf===f)return ob;ob.vf=f;vif.push(ob);if(q.M)ob.matrix.fromArray(q.M);else ob.matrix.identity();ob.matrixWorld.copy(ob.matrix);if(ob.isInstancedMesh){ob.count=m.ic;if(ob.instanceMatrix!==m.im)ob.instanceMatrix=m.im}ob.castShadow=false;ob.receiveShadow=(q.mode||0)!==2&&q.mode!==3;ob.visible=true;st.obj++;{const t=m.n/3*(ob.isInstancedMesh?m.ic:1);st.tri+=t;if(window.__qui){const k=(m.q0||racine(m).qui||'?')+(m.fixe||m.g0&&m.n!==racine(m).n?' L':''),e=(st.qui||(st.qui={}));const a=e[k]||(e[k]=[0,0,0]);a[0]+=t;a[1]++;a[2]+=ob.isInstancedMesh?m.ic:1}}return ob};
  const couche=(m,q)=>{if(!TRI.oA||mort(m)||!m.geo.index)return;let o=m.o3.omb;if(!o||o.isInstancedMesh&&o.instanceMatrix!==m.im){if(o)E.scene.remove(o);if(m.inst&&m.im){o=new T.InstancedMesh(m.geo,matO,m.icap);o.instanceMatrix=m.im}else o=new T.Mesh(m.geo,matO);o.matrixAutoUpdate=false;o.frustumCulled=false;o.renderOrder=1;m.o3.omb=o;E.scene.add(o)}if(o.isInstancedMesh)o.count=m.ic;if(q.M)o.matrix.fromArray(q.M);else o.matrix.identity();o.matrixWorld.copy(o.matrix);o.visible=true;o.vf=f;vif.push(o);st.obj++};
  const fixe=(m,q)=>{const b=m.geo.boundingSphere,o=b.center,r=b.radius;if(!E.vis(o.x,o.y,o.z,r)){st.cach++;return}const d=Math.max(0,hyp(o.x-ex,o.y-ey,o.z-ez)-r);if(r/Math.max(d,1)*px<TRI.SEUIL){st.petit++;return}const L=m.L;if(!L)return pose(m,q);let k=d<D[0]?0:d<D[1]?1:d<D[2]?2:3;if(!L[k].geo.index){DISQUE.veut(L[k]);/* en attendant ses points : la version la plus proche déjà là */const k0=k;for(const e of[1,-1,2,-2,3,-3]){const j=k0+e;if(j>=0&&j<4&&L[j].geo.index){k=j;break}}}pose(L[k],q)},
  /* tout ce qui se verra de ce carré est-il là ? (sinon on demande, et l'ancien pâté reste affiché) */
  prets=C=>{let ok=true;for(let i=0;i<C.n;i+=2){const m=C.L[i],b=m.geo.boundingSphere,o=b.center,r=b.radius;if(!E.vis(o.x,o.y,o.z,r))continue;const d=Math.max(0,hyp(o.x-ex,o.y-ey,o.z-ez)-r);if(r/Math.max(d,1)*px<TRI.SEUIL)continue;const L=m.L;if(!L){if(!m.geo.index){DISQUE.veut(m);ok=false}continue}if(!L[0].geo.index&&!L[1].geo.index&&!L[2].geo.index&&!L[3].geo.index){const l=L[d<D[0]?0:d<D[1]?1:d<D[2]?2:3];DISQUE.veut(l);ok=false}}return ok};
  const BRUME=2.15*(c.dist*3.4+1600)*(E.fogK||1);
  const om=TRI.lo||(TRI.lo=[]);om.length=0;const O=TRI.omb,ox=c.tx,oz=c.tz,sR=TRI.sR=Math.min(1100,(c.dist*1.15+80)*1.22);
  for(const q of objs){const m=q.m;if(!m||!m.n||q.show===false)continue;const inst=m.inst&&m.im;if(inst&&!m.ic)continue;const mode=q.mode||0;
   let x,y,z,r;if(inst){const e=etendue(m);x=e[0];y=e[1];z=e[2];r=e[3];if(q.M){/* instances dans un repère déplacé */const M=q.M,X=x,Y=y,Z=z;x=M[0]*X+M[4]*Y+M[8]*Z+M[12];y=M[1]*X+M[5]*Y+M[9]*Z+M[13];z=M[2]*X+M[6]*Y+M[10]*Z+M[14]}}
   else{const g=m.geo.boundingSphere,o=g.center,M=q.M;r=g.radius;if(M){x=M[0]*o.x+M[4]*o.y+M[8]*o.z+M[12];y=M[1]*o.x+M[5]*o.y+M[9]*o.z+M[13];z=M[2]*o.x+M[6]*o.y+M[10]*o.z+M[14];r*=Math.max(hyp(M[0],M[1],M[2]),hyp(M[4],M[5],M[6]),hyp(M[8],M[9],M[10]))}else{x=o.x;y=o.y;z=o.z}}
   /* bouge-t-il ? */let bouge=false;if(inst)bouge=m.vf===f||f-(m.bg||-99)<40;if(inst&&m.vf>=f-1){m.nf=(m.nf||0)+1;if(m.nf>3)m.bg=f}else if(inst)m.nf=0;
   if(!inst&&q.M){const M=q.M;if(m.mx!==undefined&&m.mf===f-1&&(m.mx!==M[12]||m.mz!==M[14]||m.mr!==M[0]))m.bg=f;m.mx=M[12];m.mz=M[14];m.mr=M[0];m.mf=f;bouge=f-(m.bg||-99)<40}
   const om0=q.shadow&&(!q.shDist||c.dist<q.shDist);
   if(om0&&!bouge&&hyp(x-ox,z-oz)-r<sR*1.5){om.push(q);hash=(hash*31+(m.ver||1)*7+(m.uid||(m.uid=++TRI.id))+(q.M?Math.round(q.M[12]+q.M[14]):0))%1e9}
   if(mode!==1&&mode!==2&&!inst&&hyp(x-ex,z-ez)-r>BRUME){st.loin=(st.loin||0)+1;if(!q.M&&!m.raw&&m.P0&&!m.P0.dem&&m.n>=40&&!TRI.fil.length&&TRI.att.size<2)TRI.demande(m,1,mode===6,true);continue}
   if(!inst&&!q.M&&m.A2&&!q.blend&&mode!==2&&mode!==3){range(m,x,z,mode,q);continue}
   if(mode!==1&&mode!==2&&hyp(x-ex,z-ez)-r>BRUME){st.loin=(st.loin||0)+1;continue}/* noyé dans la brume */
   /* un peu de marge avant de cacher : la liste ne change pas à chaque petit mouvement */if(!E.vis(x,y,z,inst&&m.vi?r*1.35+30:r)){st.cach++;m.vi=0;continue}m.vi=1;
   if(m.T){for(const t of m.T){const o=t.geo.boundingSphere,u=o.center;if(t.A2&&!q.blend)range(t,u.x,u.z,mode,q);else fixe(t,q)}continue}
   const dc=hyp(x-ex,y-ey,z-ez),dm=Math.max(0,dc-r),fr=q.frac||1;
   if(!inst&&r/Math.max(dm,1)*px<TRI.SEUIL){st.petit++;continue}
   const R=racine(m);if(!R.L&&R.P0&&(R.n>3000||dm+r*(inst?2:.2)>D[0]*.7)&&!m.raw)TRI.demande(R,inst?m.es[5]:q.M?hyp(q.M[0],q.M[1],q.M[2]):1,mode===6,!inst&&!q.M&&mode!==2);const L=R.L;
   if(!inst&&!q.M&&L&&R.dq&&L[3].fx){fixe(m,q);continue}
   if(!inst){const k=!L||mode===2?0:dm<D[0]?0:dm<D[1]?1:dm<D[2]?2:3;const l=L?la(L,k):m;let v=m;if(l!==R&&l!==m)v=E.lod(m,l);pose(v,q);if(om0&&bouge&&dm<420)couche(v,q);continue}
   /* instances : toutes à la même distance, ou réparties une par une */
   const e=m.es,etal=2*(e[3]-e[4]);
   if(q.M){pose(m,q);if(om0&&bouge&&dm<420)couche(m,q);continue}
   if(m.ic<2||(etal<dm*.3&&fr===1)){if(e[4]/Math.max(dm,1)*px<TRI.SEUIL){st.petit++;continue}const k=!L?0:dm<D[0]?0:dm<D[1]?(mode===6?2:1):dm<D[2]?(mode===6?3:2):3;groupe(L?la(L,k):R,mode,bouge&&om0,m.im.array,m.icA.array,m.ic,(m.uid||(m.uid=++TRI.id))*17+m.ver,R.qui);continue}
   const LL=L||[R,R,R,R],P=m.pp;if(!P||P[3]!==m.ver||P[4]!==L||P[5]!==px||P[6]!==fr||hyp(P[0]-ex,P[1]-ey,P[2]-ez)>Math.max(4,P[7]*.1)){m.rond=mode===6;repartit(m,LL,D,ex,ey,ez,px,fr);m.pp=[ex,ey,ez,m.ver,L,px,fr,Math.max(dm,ey-y,20)]}
   for(let k=0;k<4;k++){const v=m.vu&&m.vu[k];if(v&&v.ic)groupe(la(LL,k),mode,bouge&&om0,v.A,v.C,v.ic,v.uid*17+v.rev,R.qui)}}
  for(const[k,C]of PT){if(C.f!==f){if(f-(C.f||0)>400){libere(C);PT.delete(k)}continue}const dc=Math.max(0,hyp(Math.max(0,Math.abs(C.x-ex)-C.cp/2),Math.max(0,Math.abs(C.z-ez)-C.cp/2),ey-60));
   if(C.h!==C.hs){C.hs=C.h;C.s=f}
   const nv=dc>D[1]*(C.nv===2?.92:1)?2:dc>D[0]*(C.nv===1?.9:1)?1:0;
   if(C.m&&f%50===0&&f-(C.m.geo.userData.S.uf||f)>700){libere(C);C.hb=-1}
   if(C.n>3&&nv){const S0=C.h*3+nv;if(C.hb!==S0&&C.dem!==S0&&f-C.s>12&&bat>0){bat--;const a=[],R0=[];for(let i=0;i<C.n;i+=2){const m=C.L[i],l=nv===2?m.A2:m.A1;if(l)a.push(l);else R0.push(m,C.L[i+1])}const mets=r=>{libere(C);C.m=r;C.R0=R0;C.hb=S0;C.nv=nv;C.dem=null};if(!a.length)mets(null);else if(DISQUE.w){C.dem=S0;DISQUE.fond(a,r=>{if(C.dem!==S0||PT.get(k)!==C)return;if(!r){C.dem=null;C.s=TRI.f+30;return}mets({geo:E.geo(...r),n:r[3].length,o3:{},icap:0,ic:0,inst:false,fixe:1,qui:'PATE'})})}else mets(fond(a))}
    if((C.hb===S0||C.dem===S0||C.hb!==-1&&f-C.s<=12)&&C.m){for(let i=0;i<C.R0.length;i+=2)fixe(C.R0[i],C.R0[i+1]);const b=C.m.geo.boundingSphere,o=b.center;if(E.vis(o.x,o.y,o.z,b.radius))pose(C.m,C);else st.cach++;continue}}
   if(C.m&&!prets(C)){const b=C.m.geo.boundingSphere,o=b.center;if(E.vis(o.x,o.y,o.z,b.radius))pose(C.m,C);for(let i=0;i<C.R0.length;i+=2)fixe(C.R0[i],C.R0[i+1]);continue}
   for(let i=1;i<C.n;i+=2)fixe(C.L[i-1],C.L[i])}
  /* en conduite : les formes de l'endroit où l'auto sera dans quelques secondes sont relues d'avance, et gardées */
  if(typeof DEVANT!=='undefined'&&DEVANT.p&&f%12===0){const[ax,az]=DEVANT.p;let n=0;const va=m=>{const o=m.geo.boundingSphere,r=o.radius,d=Math.max(0,hyp(o.center.x-ax,o.center.z-az)-r);if(d>D[1]*.8)return;const L=m.L,l=L?L[d<D[0]?0:1]:m,S=l.geo.userData.S;if(l.ote||S&&S.mort)return;if(l.geo.index){if(S)S.ut=DISQUE.t}else if(n++<6)DISQUE.veut(l)};for(const C of PT.values())if(C.f===f&&Math.abs(C.x-ax)<C.cp/2+D[1]&&Math.abs(C.z-az)<C.cp/2+D[1])for(let i=0;i<C.n;i+=2)va(C.L[i])}
  DISQUE.tour(f);
  for(const[k,g]of GR){if(g.f!==f){if(f-g.f>300){if(g.v)ote(g.v);GR.delete(k)}continue}let v=g.v;if(!v||v.icap<g.n||v.g0!==g.l.geo){if(v)ote(v);v=g.v=vueDe(g.l,Math.ceil(g.n*1.4)+4);v.q0=g.qui;g.sig=-1}
   if(g.sig!==g.h){g.sig=g.h;let o=0;const A=v.im.array,C=v.icA.array,P=g.P;for(let i=0;i<P.length;i+=3){const n=P[i+2];if(P[i].length===n*16){A.set(P[i],o*16);C.set(P[i+1],o*4)}else{A.set(P[i].subarray(0,n*16),o*16);C.set(P[i+1].subarray(0,n*4),o*4)}o+=n}v.ic=o;envoie(v)}
   pose(v,g);if(g.bouge)couche(v,g)}
  /* ce qui n'est plus demandé est caché */
  for(const ob of TRI.vifs)if(ob.vf!==f)ob.visible=false;TRI.vifs=vif;
  const s=E.sun;matO.uniforms.uS.value.set(s[0],s[1],s[2]);matO.uniforms.uE.value.set(ex,ey,ez);TRI.oA=E.shadowOn&&s[1]>.1?.42*(1-(E.night||0)*.85)*Math.min(1,(s[1]-.1)*6):0;matO.uniforms.uA.value=TRI.oA;
  TRI.ombres(c,hash)};
 /* ---------- ombres du décor : peintes puis gardées ---------- */
 TRI.ombres=function(c,hash){const O=TRI.omb,s=E.sun,sR=TRI.sR,t=performance.now()/1000;if(!E.shadowOn){O.h=-1;return}
  const ds=O.s?s[0]*O.s[0]+s[1]*O.s[1]+s[2]*O.s[2]:0,dep=O.R?hyp(c.tx-O.x,c.tz-O.z):1e9;
  if(!(!O.R||dep>O.R*.17||sR>O.R*1.02||sR<O.R*.6||ds<.9994&&t-O.t>.5||hash!==O.h&&t-O.t>.9))return;
  const R=sR*1.08;Object.assign(O,{x:c.tx,z:c.tz,R,h:hash,s:[s[0],s[1],s[2]],t});O.n++;
  const pasT=2*R/so.shadow.mapSize.x;so.shadow.normalBias=Math.max(.6,Math.min(2.4,pasT*5));const k=pasT<.16?0:pasT<.35?1:pasT<.7?2:3,vus=new Set();let tri=0;
  const L0=so.shadow.camera;L0.left=L0.bottom=-R;L0.right=L0.top=R;L0.near=100;L0.far=1900;L0.updateProjectionMatrix();
  so.position.set(c.tx+s[0]*900,c.ty+s[1]*900,c.tz+s[2]*900);so.target.position.set(c.tx,c.ty,c.tz);so.updateMatrixWorld();so.target.updateMatrixWorld();
  const poser=(m,q)=>{const Rm=racine(m);if(!Rm.L&&Rm.P0)TRI.demande(Rm,m.inst&&m.im?m.es[5]:1,q.mode===6,!m.inst&&!q.M);let l=Rm.L?Rm.L[k]:Rm;let v=m,cle='sh';if(!l.geo.index&&l.dq){l.omw=1;DISQUE.veut(l);l=Rm.L&&Rm.L.find(x=>x.geo.index);if(!l)return}{const S=l.geo.userData.S;if(S){S.uf=TRI.f;S.ut=DISQUE.t}}
   if(m.inst&&m.im){let w=m.vo;if(!w||w.icap<m.ic||w.g0!==l.geo){if(w)ote(w);w=m.vo=vueDe(l,m.ic)}w.ic=0;const A=m.im.array,C=m.icA.array,lim=(R*1.45)**2;for(let i=0,o=0;i<m.ic;i++,o+=16){const dx=A[o+12]-c.tx,dz=A[o+14]-c.tz;if(dx*dx+dz*dz<lim)met(w,A,C,i)}if(!w.ic)return;envoie(w);v=w}
   else if(l!==m)v=l.fx?l:E.lod(m,l);
   {const S=v.geo.userData.S;if(v.ote||S&&S.mort){TRI.morts=(TRI.morts||0)+1;return}}
   let o=v.o3[cle];if(!o||(o.isInstancedMesh&&o.instanceMatrix!==v.im)){if(o)S.remove(o);if(v.inst&&v.im){o=new T.InstancedMesh(v.geo,E.mats[0],v.icap);o.instanceMatrix=v.im}else o=new T.Mesh(v.geo,E.mats[0]);o.matrixAutoUpdate=o.matrixWorldAutoUpdate=false;o.castShadow=true;if(v.geo.userData.leaf)o.customDepthMaterial=E.leafDepth();v.o3[cle]=o;S.add(o)}
   if(o.geometry!==v.geo)o.geometry=v.geo;if(o.isInstancedMesh){o.count=v.ic;const e=m.es;o.boundingSphere=o.boundingSphere||new T.Sphere();o.boundingSphere.center.set(e[0],e[1],e[2]);o.boundingSphere.radius=e[3]}
   if(q.M)o.matrix.fromArray(q.M);else o.matrix.identity();o.matrixWorld.copy(o.matrix);o.visible=true;vus.add(o);tri+=v.n/3*(v.inst?v.ic:1)};
  for(const q of TRI.lo){const m=q.m;if(m.T){for(const t of m.T){const b=t.geo.boundingSphere;if(hyp(b.center.x-c.tx,b.center.z-c.tz)-b.radius<R*1.45)poser(t,q)}}else if((m.inst&&m.im?m.es[4]:m.geo.boundingSphere.radius)>pasT*1.5)poser(m,q)}
  for(const o of S.children.slice())if(o.isMesh&&!vus.has(o))o.visible=false;
  O.tri=tri;O.obj=vus.size;const r=E.r,rt=r.getRenderTarget();r.shadowMap.needsUpdate=true;r.setRenderTarget(TRI.rt);r.render(S,TRI.cv);r.setRenderTarget(rt)}};
