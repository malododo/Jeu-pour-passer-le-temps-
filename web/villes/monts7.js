/* POSE DES GRANDS MONUMENTS (refonte, phase 9) : à leur place réservée, alignés sur leur place ; le Gros-Horloge enjambe sa rue. */
'use strict';
{const _pt=W.placeTowns;W.placeTowns=function(r){_pt.call(this,r);if(!(W.gv>=7))return;for(const t of this.towns)SITES7.pose(t);SITES7.relief(this);ROCHE.trace()}}
/* FALAISE DU ROCHER DE MONACO : paroi calcaire modelée tout autour du plateau, corniche et éboulis au pied */
const ROCHE={mesh:null,pts:[],neuf:false};
ROCHE.trace=function(){const P=ROCHE.pts=[];ROCHE.mesh=ROCHE.mesh;if(!W.towns.some(t=>t.name==='Monaco'&&t.res))return;const h=C7.harbors[2],cv=h.W/2+124,D=21,a=cv-66-12,b=cv+66+D,e=206+D,R=26,L=[],add=(u,v,nu,nv)=>L.push([u,v,nu,nv]);
 const ar=-16;for(let u=-22;u<e-R;u+=6)add(u,a,0,-1);for(let i=0;i<=5;i++){const q=i/5*Math.PI/2;add(e-R+Math.sin(q)*R,a+R-Math.cos(q)*R,Math.sin(q),-Math.cos(q))}for(let v=a+R+6;v<b-R;v+=6)add(e,v,1,0);for(let i=0;i<=5;i++){const q=i/5*Math.PI/2;add(e-R+Math.cos(q)*R,b-R+Math.sin(q)*R,Math.cos(q),Math.sin(q))}for(let u=e-R-6;u>ar+R;u-=6)add(u,b,0,1);/* côté ville : pente d'herbe, pas de paroi */
 for(const[u,v,nu,nv]of L)P.push({x:h.x+u*h.ux-v*h.uz,z:h.z+u*h.uz+v*h.ux,nx:nu*h.ux-nv*h.uz,nz:nu*h.uz+nv*h.ux});ROCHE.neuf=true};
ROCHE.build=function(){const P=ROCHE.pts;if(!P.length)return;const g=new Geo(),n=P.length,C1=['#e9dcbc','#dccba4','#cbb88e','#bba67c'].map(c=>C(c)),HB=C('#dccfa4'),bruit=(i,k)=>{const v=Math.sin(i*1.7+k*4.1)*.5+Math.sin(i*.63+k*2.3)*.5;return v},O=[];
 for(let i=0;i<n;i++){const p=P[i],hi=Math.max(1.2,W.hAt(p.x-p.nx*24,p.z-p.nz*24)),q=(d,y)=>[p.x+p.nx*d,y,p.z+p.nz*d];const f=Math.min(1,Math.max(0,(hi-5)/14)),A=[];/* dedans, corniche, puis assises qui avancent et reculent jusqu'à l'eau */
  const sol7=d=>W.hAt(p.x+p.nx*d,p.z+p.nz*d);A.push(q(-15+bruit(i,5)*1.4,sol7(-15)-.25),q(-6.5+bruit(i,1),Math.max(sol7(-7),hi-1.5)+.2),q(-2+bruit(i,2)*1.2,hi-1));const lv=[.8,.58,.36,.16];lv.forEach((t,k)=>A.push(q((.6+k*.9+bruit(i,3+k)*2)*f,hi*t)));A.push(q((5+bruit(i,8)*2)*f,-2.4));const pied7=Math.max(0,W.hAt(p.x+p.nx*13,p.z+p.nz*13));O.push({A,f:hi-pied7<4.5?0:f,hi})}
 const K=O[0].A.length;for(let i=0;i<n-1;i++){const a=O[i],b=O[i+1];if(a.f<=0||b.f<=0)continue;for(let k=0;k<K-1;k++){const m=P[i];KIT.Q(g,a.A[k],b.A[k],b.A[k+1],a.A[k+1],k===0?HB:C1[(k===1?0:(k+((i*7+k*3)%5===0?1:0)))%4],k===0?[0,1,0]:[m.nx,.35,m.nz])}}
 /* rochers au pied */for(let i=2;i<n;i+=2){const o=O[i],p=P[i];if(o.f<.5||W.h0At(p.x+p.nx*12,p.z+p.nz*12)>.4)continue;const r=1.2+Math.abs(bruit(i,9))*1.8;g.ball(new Float32Array([1.3,0,0,0,0,.8,0,0,0,0,1,0,p.x+p.nx*(6+r),-.3,p.z+p.nz*(6+r),1]),0,0,0,r,C1[i%3],8)}
 if(ROCHE.mesh)E.update(ROCHE.mesh,g);else ROCHE.mesh=E.mesh(g,true)};
{const _g=W.gen;W.gen=function(s){ROCHE.pts=[];PONT.sig='';QUAI.walls=[];QUAI.ym=null;return _g.call(this,s)}}
{const _so=sceneObjs;sceneObjs=function(){const o=_so();if(W.gv>=7&&ROCHE.pts.length){if(ROCHE.neuf){ROCHE.neuf=false;ROCHE.build()}const p=ROCHE.pts[0];if(ROCHE.mesh&&Math.hypot(p.x-E.cam.tx,p.z-E.cam.tz)<4500)o.push({m:ROCHE.mesh,mode:0,shadow:E.cam.dist<900})}return o}}
{const _pm=W.placeMarks;W.placeMarks=function(r){if(W.gv>=7)for(const t of this.towns)for(const q of t.res||[])t.slots.forEach((s,k)=>{if(Math.hypot(s.x-q.x,s.z-q.z)<q.R*.8)t.blocked.add(k)});
 /* vue dégagée des palaces sur la mer */for(const t of W.gv>=7?this.towns:[])for(const q of t.res||[])if(q.type==='negresco'||q.type==='carlton'){const c=Math.cos(q.ry),s=Math.sin(q.ry);t.slots.forEach((S,k)=>{const dx=S.x-q.x,dz=S.z-q.z,lx=dx*c-dz*s,lz=dx*s+dz*c;if(Math.abs(lx)<46&&lz>0&&lz<130)t.blocked.add(k)})}
 for(const t of W.gv>=7?this.towns:[])if(t.name==='Versailles'&&t.res)t.slots.forEach((s,k)=>{/* place d'Armes dégagée devant le château */const q=t.res[0];if(s.x-q.x<78&&Math.abs(s.z-q.z)<64)t.blocked.add(k)});
 _pm.call(this,r);if(!(W.gv>=7))return;const W2=this;
 for(const t of W2.towns){
  /* église ou cathédrale : au milieu de sa place, parallèle à ses côtés */
  if(t.pRot!==undefined&&t.tier>0&&t.rects){const C0=t.cP||t;if(W2.h0At(C0.x,C0.z)>1.5)for(const m of W2.marks)if(m.town===t.name&&/^(cath|eglise|chapelle)/.test(m.type)&&Math.hypot(m.x-t.x,m.z-t.z)<(t.cP?400:90)){m.x=C0.x;m.z=C0.z;m.ry=-t.pRot;m.fixe=1;W2.flatten(C0.x,C0.z,26,W2.h0At(C0.x,C0.z));break}}
  if(t.name==='Monaco'){for(let i=W2.marks.length-1;i>=0;i--)if(W2.marks[i].town==='Monaco'&&(W2.marks[i].type==='plage'||W2.marks[i].type==='station_service'))W2.marks.splice(i,1);t.slots.forEach((s,k)=>{if(ROCHE.pts.some(p=>Math.hypot(s.x-p.x,s.z-p.z)<19+Math.min(s.w,s.l)*.3))t.blocked.add(k)})}
  for(const q of t.res||[]){/* rien d'autre sur le site */for(let i=W2.marks.length-1;i>=0;i--){const m=W2.marks[i];if(Math.hypot(m.x-q.x,m.z-q.z)<q.R+16&&!m.fixe)W2.marks.splice(i,1)}
   W2.marks.push({type:q.type,x:q.x,z:q.z,ry:q.ry,town:t.name,name:q.nom,y0:q.o.y0||0,fixe:1});if(!q.o.oc)W2.flatten(q.x,q.z,q.R*.95,W2.h0At(q.x,q.z))}
  /* Gros-Horloge : au-dessus de la rue qui part de la cathédrale vers l'ouest */
  if(t.name==='Rouen'){const m=W2.marks.find(m=>m.type==='gros_horloge');if(m&&t.pRot!==undefined){const c=Math.cos(t.pRot),s=Math.sin(t.pRot),tx=t.x-128*c,tz=t.z-128*s;let b=null,bd=60;for(const e of RD.edges){if(e.dead||e.kind!=='rue')continue;for(let i=2;i<e.pts.length-2;i++){const p=e.pts[i],a=e.pts[i-1],d=e.pts[i+1],l=Math.hypot(d.x-a.x,d.z-a.z)||1,ux=(d.x-a.x)/l,uz=(d.z-a.z)/l;if(Math.abs(ux*c+uz*s)<.8)continue;const q=Math.hypot(p.x-tx,p.z-tz);if(q<bd){bd=q;b={x:p.x,z:p.z,ux,uz,e}}}}
    if(b){m.x=b.x;m.z=b.z;m.ry=Math.atan2(b.ux,b.uz);m.fixe=1;b.e.keep=true;b.e.ever=true}}}}
 try{blockFootprints(W2)}catch(e){console.error(e)}}}
/* un monument fixe garde son nom de type dans les listes du jeu ; bâtiments neufs jamais dessus */
