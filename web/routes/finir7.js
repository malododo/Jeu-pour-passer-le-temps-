/* FINITIONS DU RÉSEAU (refonte, phases 4 et 8) : plus aucune rue ne finit dans le vide.
   Chaque bout de rue rejoint la rue voisine quand elle est à portée ; sinon la portion sans issue est retirée.
   Fait avant la pose des maisons, pour que les façades suivent le réseau définitif. */
'use strict';
RD.finir=function(){const hy=Math.hypot,N=this.nodes,E=this.edges,CS=30,st={relies:0,retires:0,eau:0,boucles:0};
 const vif=e=>e&&!e.dead,recum=e=>{let c=0;e.cum=[0];for(let i=1;i<e.pts.length;i++){c+=hy(e.pts[i].x-e.pts[i-1].x,e.pts[i].z-e.pts[i-1].z);e.cum.push(c)}e.len=c};
 const G=new Map(),mark=e=>{for(let i=1;i<e.pts.length;i++){const a=e.pts[i-1],b=e.pts[i],n=Math.max(1,Math.ceil(hy(b.x-a.x,b.z-a.z)/15));for(let k=0;k<=n;k++){const q=Math.floor((a.x+(b.x-a.x)*k/n)/CS)*100003+Math.floor((a.z+(b.z-a.z)*k/n)/CS);let L=G.get(q);if(!L)G.set(q,L=new Set());L.add(e)}}};
 const tuer=e=>{e.dead=true;for(const i of[e.a,e.b])N[i].e=N[i].e.filter(id=>id!==e.id)};
 const node=(x,z,town)=>{const n={id:N.length,x,z,e:[],town};N.push(n);if(town&&town.rn)town.rn.set('f'+n.id,n);return n};
 const COPIE=['rank','main','av','ru','bridge','isl','isle','rempart','user','ever','v'];
 const edge=(a,b,pts,kind,o)=>{const e={id:E.length,a:a.id,b:b.id,pts,kind,cut:false,scut:false,rcut:false,on:true};if(o)for(const k of COPIE)if(o[k]!=null)e[k]=o[k];recum(e);E.push(e);a.e.push(e.id);b.e.push(e.id);mark(e);return e};
 const couper=(e,s)=>{const A=N[e.a],B=N[e.b];if(s<11)return A;if(s>e.len-11)return B;let i=1;while(i<e.cum.length-1&&e.cum[i]<s)i++;const f=(s-e.cum[i-1])/((e.cum[i]-e.cum[i-1])||1),p={x:e.pts[i-1].x+(e.pts[i].x-e.pts[i-1].x)*f,z:e.pts[i-1].z+(e.pts[i].z-e.pts[i-1].z)*f},n=node(p.x,p.z,A.town||B.town);
  const p1=e.pts.slice(0,i),p2=e.pts.slice(i);if(hy(p1[p1.length-1].x-p.x,p1[p1.length-1].z-p.z)<.6&&p1.length>1)p1.pop();if(p2.length>1&&hy(p2[0].x-p.x,p2[0].z-p.z)<.6)p2.shift();p1.push({x:p.x,z:p.z});p2.unshift({x:p.x,z:p.z});tuer(e);edge(A,n,p1,e.kind,e);edge(n,B,p2,e.kind,e);return n};
 for(const n of N)n.e=n.e.filter(id=>vif(E[id]));for(const e of E)if(vif(e))mark(e);
 /* un bout de rue dans l'eau s'arrête à la rive */
 for(const e of E){if(!vif(e)||e.bridge||e.isl)continue;for(const fin of[0,1]){if(!vif(e))break;const n=N[fin?e.b:e.a];if(n.e.length!==1||W.h0At(n.x,n.z)>=1)continue;let P=fin?e.pts.slice().reverse():e.pts.slice(),i=0;while(i<P.length&&W.h0At(P[i].x,P[i].z)<1.2)i++;st.eau++;if(i>=P.length-1){tuer(e);continue}P=P.slice(i);n.x=P[0].x;n.z=P[0].z;P[0]={x:n.x,z:n.z};e.pts=fin?P.reverse():P;recum(e)}}
 const rap=(x,z,R)=>{const o=new Set(),r=Math.ceil(R/CS),i0=Math.floor(x/CS),j0=Math.floor(z/CS);for(let i=i0-r;i<=i0+r;i++)for(let j=j0-r;j<=j0+r;j++){const L=G.get(i*100003+j);if(L)for(const e of L)if(vif(e))o.add(e)}return o};
 for(let pass=0;pass<12;pass++){let ch=0;const Q=N.filter(n=>n.e.length===1);if(!Q.length)break;for(const n of Q){if(n.e.length!==1)continue;const e=E[n.e[0]];if(!vif(e)||e.bridge)continue;const P=e.b===n.id?e.pts:e.pts.slice().reverse(),R=pass>3?0:e.kind==='route'?170:n.town&&n.town.tier<=1?95:80;
   let q=P[P.length-1],k=P.length-2;while(k>0&&hy(P[k].x-q.x,P[k].z-q.z)<10)k--;const l=hy(q.x-P[k].x,q.z-P[k].z)||1,ux=(q.x-P[k].x)/l,uz=(q.z-P[k].z)/l;let B=null;
   if(R)for(const f of rap(n.x,n.z,R)){if(f===e||f.bridge)continue;for(let i=1;i<f.pts.length;i++){const a=f.pts[i-1],b=f.pts[i],dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz||1;
      for(const t of[Math.max(0,Math.min(1,((n.x-a.x)*dx+(n.z-a.z)*dz)/l2)),(()=>{const d=ux*dz-uz*dx;return Math.abs(d)<1e-6?0:Math.max(0,Math.min(1,((n.x-a.x)*uz-(n.z-a.z)*ux)/-d))})()]){const x=a.x+dx*t,z=a.z+dz*t,d=hy(x-n.x,z-n.z);if(d>R)continue;const vx=(x-n.x)/(d||1),vz=(z-n.z)/(d||1),c=d<2?1:vx*ux+vz*uz;if(c<.15)continue;const bi=d<2?0:Math.abs((vx*dx+vz*dz)/Math.sqrt(l2));if(bi>.78)continue;const sc=d*(1+(1-c)*.9+bi*.5);if(!B||sc<B.sc)B={sc,f,s:f.cum[i-1]+t*(f.cum[i]-f.cum[i-1]),x,z,d}}}}
   if(B){const m=Math.max(1,Math.ceil(B.d/8));let ok=true;for(let i=1;i<=m&&ok;i++){const x=n.x+(B.x-n.x)*i/m,z=n.z+(B.z-n.z)*i/m;if(W.h0At(x,z)<1.1||W.slope(x,z)>.5||(n.town&&n.town.parks.some(p=>hy(p.x-x,p.z-z)<p.r+5)))ok=false}
    if(ok){const o=couper(B.f,B.s);if(o!==n&&o.id!==e.a+e.b-n.id&&vif(e)){/* le bout avance jusqu'à l'autre rue */const pp=e.b===n.id?e.pts:e.pts.reverse();const ex=[];for(let i=1;i<=m;i++)ex.push({x:n.x+(o.x-n.x)*i/m,z:n.z+(o.z-n.z)*i/m});const z=N[e.a+e.b-n.id];tuer(e);const F=edge(z,o,[...pp,...ex],e.kind,e);if(z.e.filter(id=>{const g=E[id];return g!==F&&g.a+g.b-z.id===o.id&&Math.abs(g.len-F.len)<12}).length){tuer(F);st.boucles++}st.relies++;ch++;continue}}}
   if(!vif(e))continue;/* route de campagne vers un lieu : on garde */if(e.kind==='route'&&(W.inds.some(d=>hy(d.x-n.x,d.z-n.z)<200)||n.x<60||n.z<60||n.x>WD.MW-60||n.z>WD.MD-60))continue;if(pass>=1||e.len<60){tuer(e);st.retires++;ch++}}
  if(!ch)break}
 for(const n of N)if(!n.e.length)n.dead=true;for(const t of W.towns)if(t.rn)for(const[k,n]of[...t.rn.entries()])if(n.dead)t.rn.delete(k);
 st.reste=N.filter(n=>n.e.length===1).length;RD.finiStat=st;this.mkGrid()};
{const _g=RD.gen;RD.gen=function(r){_g.call(this,r);if(W.gv>=7)try{this.finir()}catch(e){console.error('finitions',e)}}}
/* dernier contrôle, une fois les monuments, ponts et quais posés : les petits bouts créés entre-temps disparaissent */
RD.finir2=function(){let ch=1,nb=0,g=0;const tue=new Set();while(ch&&g++<6){ch=0;for(const n of this.nodes){const L=n.e.filter(id=>!this.edges[id].dead);if(L.length!==1)continue;const e=this.edges[L[0]];if(e.keep||e.dist||e.port||e.isle||e.bridge||e.kind==='route'||e.len>90)continue;e.dead=true;tue.add(e.id);for(const i of[e.a,e.b])this.nodes[i].e=this.nodes[i].e.filter(id=>id!==e.id);ch=1;nb++}}
 if(nb)for(const t of W.towns)(t.slots||[]).forEach((S,k)=>{if(tue.has(S.e))t.blocked.add(k)});if(RD.finiStat)RD.finiStat.tard=nb;this.mkGrid()};
{const _g=W.gen;W.gen=function(s){const r=_g.call(this,s);if(W.gv>=7)try{RD.finir2()}catch(e){console.error('finitions 2',e)}return r}}
/* ce qu'on voit à l'écran : une rue ouverte ne s'arrête jamais au milieu de nulle part. Si sa suite n'est pas encore ouverte,
   on ouvre le plus court chemin jusqu'à la prochaine rue ouverte. */
RD.ouvrir=function(){const N=this.nodes,E=this.edges,vif=id=>{const e=E[id];return e&&!e.dead&&!e.cut},on=n=>{let c=0;for(const id of n.e)if(vif(id)&&E[id].on)c++;return c};let nb=0,reste=0;
 for(let pass=0;pass<3;pass++){let ch=0;reste=0;for(const n of N){if(n.dead||!n.e.length||on(n)!==1)continue;const e0=E[n.e.find(id=>vif(id)&&E[id].on)];if(e0.keep||e0.port||e0.dist)continue;
   /* recherche du plus proche carrefour ouvert par les rues fermées */const D=new Map([[n.id,0]]),P=new Map(),Q=[n.id];let but=null,g=0;while(Q.length&&g++<400){let bi=0;for(let i=1;i<Q.length;i++)if(D.get(Q[i])<D.get(Q[bi]))bi=i;const u=Q.splice(bi,1)[0];if(u!==n.id&&on(N[u])>0){but=u;break}const du=D.get(u);if(du>900)break;for(const id of N[u].e){if(!vif(id)||E[id].on)continue;const f=E[id],o=f.a===u?f.b:f.a,d=du+f.len;if(!D.has(o)||d<D.get(o)){if(!D.has(o))Q.push(o);D.set(o,d);P.set(o,id)}}}
   if(but!=null){let u=but;while(u!==n.id){const f=E[P.get(u)];f.on=true;if(f.kind==='rue')f.ever=true;u=f.a===u?f.b:f.a;nb++}ch++}else reste++}
  if(!ch)break}RD.ouvStat={ouvertes:nb,reste};return nb};
/* une allée n'existe qu'avec son monument, un lotissement qu'avec ses maisons */
RD.allees=function(){const y=year(),N=this.nodes;let ch=0,sl=null;const actif=id=>{if(!sl){sl=new Set();for(const t of W.towns){const n=townCount(t);for(let k=0;k<n;k++)if(!t.blocked.has(k)&&t.slots[k])sl.add(t.slots[k].e)}for(const s of this.stops.values())if(s.e!=null)sl.add(s.e)}return sl.has(id)};
 for(let pass=0;pass<4;pass++){let c=0;for(const e of this.edges){if(e.dead||!(e.keep||e.dist)||!e.on)continue;let bout=null;for(const i of[e.a,e.b]){const n=N[i];if(n.e.filter(id=>{const f=this.edges[id];return f&&!f.dead&&f.on}).length===1)bout=n}if(!bout||actif(e.id))continue;
   if(e.keep){const o=N[bout.id===e.a?e.b:e.a];let m=null,bd=70;for(const k of W.marks){const d=Math.hypot(k.x-bout.x,k.z-bout.z);if(d<bd){bd=d;m=k}}if(m&&(!m.y0||m.y0<=y))continue}e.on=false;c++}
  ch+=c;if(!c)break}return ch};
{const _a=RD.activate2;RD.activate2=function(){_a.call(this);if(W.gv>=7){const a=this.allees(),b=this.ouvrir();if(a+b)this.mkGrid()}}}

/* aucun monument ne déborde dans l'eau : il est reculé vers sa ville jusqu'à être entièrement au sec, hors des rues */
RD.monumentsAuSec=function(){const res=[];for(const m of W.marks){if(m.fixe||['port_havre','chantier_naval','port','plage','phare','notredame','marina','falaises','gros_horloge'].includes(m.type)||/pont|digue|jetee|viaduc/.test(m.type))continue;const f=markFootprint(m.type,true);if(!f)continue;const t=W.towns.find(t=>t.name===m.town);if(!t)continue;
 const grille=(x,z,ry,n,fn)=>{const c=Math.cos(ry),s=Math.sin(ry);let k=0;for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){const lx=f[0]+(f[1]-f[0])*i/n,lz=f[2]+(f[3]-f[2])*j/n;if(fn(x+lx*c+lz*s,z-lx*s+lz*c))k++}return k},ry=m.ry||0,mou=(a,b)=>W.h0At(a,b)<1.1,rue=(a,b)=>RD.near(a,b,5);if(!grille(m.x,m.z,ry,4,mou))continue;
 let B=null;const D=Math.hypot(f[1]-f[0],f[3]-f[2]),a0=Math.atan2(t.z-m.z,t.x-m.x);for(let d=6;d<=260;d+=8)for(let k=0;k<16;k++){const a=a0+(k%2?-1:1)*Math.ceil(k/2)*.39,x=m.x+Math.cos(a)*d,z=m.z+Math.sin(a)*d;if(grille(x,z,ry,4,mou)||W.marks.some(o=>o!==m&&Math.hypot(o.x-x,o.z-z)<D*.5+16))continue;const sc=d+grille(x,z,ry,8,rue)*14;if(!B||sc<B.sc)B={sc,x,z}}
 if(B){res.push([m.type,m.town,Math.round(Math.hypot(B.x-m.x,B.z-m.z))]);m.x=B.x;m.z=B.z;W.flatten(m.x,m.z,Math.max(14,D*.36),W.h0At(m.x,m.z))}else res.push([m.type,m.town,'ECHEC'])}
 RD.auSec=res};
{const _pm=W.placeMarks;W.placeMarks=function(r){_pm.call(this,r);if(W.gv>=7)try{RD.monumentsAuSec()}catch(e){console.error('monuments',e)}}}
