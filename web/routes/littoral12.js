/* ROUTE DU BORD DE MER — Côte d'Azur, de Cannes à Menton (ajout demandé pendant la phase 11).
   Repère réel : l'ancienne N98, au ras de l'eau, de la Croisette à la promenade des Anglais, puis la Basse Corniche jusqu'à Menton.
   La route suit le trait de côte à distance constante, contourne les ports, coupe les rues qu'elle croise,
   et un ruban de façades côté terre relie les villes entre elles. Côté mer : la plage et la promenade, jamais d'immeuble. */
'use strict';
const RIV12={DREF:31,X0:21180,X1:27900,P:[],st:{}};
(()=>{
const hy=Math.hypot;
/* villages du littoral absents de la carte : posés après les autres, avec leur propre tirage (le reste de la carte ne bouge pas) */
RIV12.villes=[['Juan-les-Pins',22.1,19.36],['Saint-Jean-Cap-Ferrat',24.79,19.0],['Cap-d’Ail',25.72,18.78],['Roquebrune-Cap-Martin',26.77,18.71]];
RIV12.actif=()=>W.gv>=7&&C7.on()&&!!C7.grid;
/* distance au rivage ou au bassin du port le plus proche */
const mer=(x,z)=>C7.bil(C7.grid.SEA,x,z),port=(x,z)=>{let m=1e9;for(const b of C7.harbors||[]){if(b.town==='Marseille')continue;const dx=x-b.x,dz=z-b.z,u=dx*b.ux+dz*b.uz,v=-dx*b.uz+dz*b.ux,q=Math.max(-b.L*.5+b.W*.5,Math.min(b.L*.5+300,u));m=Math.min(m,hy(u-q,v)-b.W*.5-14)}return m};
/* Rocher de Monaco : distance à sa paroi (négative dessus) ; la route le contourne côté ville */
const roc=(x,z)=>{const h=(C7.harbors||[])[2];if(!h)return 1e9;const cv=h.W/2+124,dx=x-h.x,dz=z-h.z,u=dx*h.ux+dz*h.uz,v=-dx*h.uz+dz*h.ux,a=Math.max(-16-u,u-227),b=Math.abs(v-cv)-87;return a>0&&b>0?hy(a,b):Math.max(a,b)};
const terre=(x,z)=>roc(x,z)<4?99:mer(x,z);
const F=(x,z)=>Math.min(mer(x,z),port(x,z),roc(x,z)+12),grad=(f,x,z)=>{const a=f(x+14,z)-f(x-14,z),b=f(x,z+14)-f(x,z-14),l=hy(a,b)||1;return[a/l,b/l]};
RIV12.mer=mer;RIV12.roc=roc;RIV12.port=port;RIV12.eau=(x,z)=>Math.min(mer(x,z),port(x,z)+14);RIV12.grad=(x,z)=>grad(mer,x,z);
RIV12.trace=()=>{const D=RIV12.DREF,cale=(x,z)=>{for(let k=0;k<8;k++){const d=F(x,z)-D,n=grad(F,x,z);if(Math.abs(d)<.4)break;x-=n[0]*d*.8;z-=n[1]*d*.8}return[x,z]};
 let p=cale(RIV12.X0,C7.coastSz(RIV12.X0)-D),L=[p],hx=1,hz=0;for(let i=0;i<2600&&p[0]<RIV12.X1;i++){const n=grad(F,p[0],p[1]);let tx=-n[1],tz=n[0];if(tx*hx+tz*hz<0){tx=-tx;tz=-tz}const q=cale(p[0]+tx*10,p[1]+tz*10),l=hy(q[0]-p[0],q[1]-p[1]);if(l<2)break;hx=(q[0]-p[0])/l;hz=(q[1]-p[1])/l;p=q;L.push(p)}
 /* lissage : une route ne garde pas les petites dents du rivage */
 for(let it=0;it<14;it++){const Q=L.map(q=>q.slice());for(let i=1;i<L.length-1;i++){Q[i][0]=(L[i-1][0]+2*L[i][0]+L[i+1][0])/4;Q[i][1]=(L[i-1][1]+2*L[i][1]+L[i+1][1])/4}L=Q}
 return L.map(q=>({x:q[0],z:q[1]}))};
const ville=(x,z)=>{let b=null,bd=1e9;for(const t of W.towns){if(t.perche||t.z<17900||t.x<20800)continue;const d=hy(t.x-x,t.z-z)/t.Rs;if(d<bd){bd=d;b=t}}return b};
const coupe=(a,b,c,d)=>{const rx=b.x-a.x,rz=b.z-a.z,sx=d.x-c.x,sz=d.z-c.z,k=rx*sz-rz*sx;if(Math.abs(k)<1e-9)return null;const t=((c.x-a.x)*sz-(c.z-a.z)*sx)/k,u=((c.x-a.x)*rz-(c.z-a.z)*rx)/k;return t>=0&&t<=1&&u>=0&&u<=1?[t,u]:null};
RIV12.route=(R,node,edge)=>{RIV12.P=[];RIV12.paves=[];{const h=(C7.harbors||[])[2];if(h&&RIV12.actif()){/* quai Antoine, entre le port et le Rocher : pavé d'un seul tenant */const P=(u,v)=>({x:h.x+u*h.ux-v*h.uz,z:h.z+u*h.uz+v*h.ux});RIV12.paves.push({...P(-2,h.W/2+27),w:40,l:122,ry:-Math.atan2(h.uz,h.ux)+Math.PI/2})}}if(!RIV12.actif())return;const P=RIV12.P=RIV12.trace(),st=RIV12.st={m:0,croise:0,tues:0,bretelles:0};if(P.length<50)return;
 const cum=[0];for(let i=1;i<P.length;i++)cum.push(cum[i-1]+hy(P[i].x-P[i-1].x,P[i].z-P[i-1].z));st.m=Math.round(cum[cum.length-1]);
 /* cases de 40 m pour chercher vite */const G=new Map(),kk=(x,z)=>Math.floor(x/40)*1e5+Math.floor(z/40);P.forEach((p,i)=>{for(const a of[-1,0,1])for(const b of[-1,0,1]){const k=(Math.floor(p.x/40)+a)*1e5+Math.floor(p.z/40)+b;let L=G.get(k);if(!L)G.set(k,L=[]);L.push(i)}});
 const dist=(x,z)=>{let m=1e9,j=-1;for(const i of G.get(kk(x,z))||[]){const d=hy(P[i].x-x,P[i].z-z);if(d<m){m=d;j=i}}return[m,j]};
 const tuer=e=>{e.dead=true;for(const id of[e.a,e.b])R.nodes[id].e=R.nodes[id].e.filter(q=>q!==e.id);st.tues++};
 /* rues existantes qui font double emploi avec la route, ou qui courent sur la plage */
 const E=R.edges.filter(e=>!e.dead&&!e.isl&&e.pts.some(p=>(G.get(kk(p.x,p.z))||[]).length));
 for(const e of E){let pr=0,pl=0;for(const p of e.pts){if(dist(p.x,p.z)[0]<17)pr++;if(terre(p.x,p.z)<RIV12.DREF-6)pl++}if(pr>e.pts.length*.6||pl>e.pts.length*.6)tuer(e)}
 /* carrefours avec les rues qui croisent */
 const J=[];/* [abscisse, nœud] */const copie=(o,n)=>{for(const k of['main','av','ru','rank','isle','rempart'])if(o[k]!=null)n[k]=o[k]};
 const jonction=(s,x,z)=>{for(const j of J)if(Math.abs(j[0]-s)<15)return j[1];const t=ville(x,z),n=node(x,z,t);if(t&&t.rn)t.rn.set('r'+n.id,n);J.push([s,n]);return n};
 for(const e of R.edges.slice()){if(e.dead||!E.includes(e))continue;let hit=null;for(let i=1;i<e.pts.length&&!hit;i++){const a=e.pts[i-1],b=e.pts[i],S=new Set([...(G.get(kk(a.x,a.z))||[]),...(G.get(kk(b.x,b.z))||[])]);for(const k of S){if(k<1)continue;const c=coupe(a,b,P[k-1],P[k]);if(c){hit=[i,cum[k-1]+c[1]*(cum[k]-cum[k-1]),a.x+(b.x-a.x)*c[0],a.z+(b.z-a.z)*c[0]];break}}}
  if(!hit)continue;const[i,s,x,z]=hit,n=jonction(s,x,z),A=R.nodes[e.a],B=R.nodes[e.b],q={x:n.x,z:n.z},p1=[...e.pts.slice(0,i),q],p2=[q,...e.pts.slice(i)];st.croise++;tuer(e);
  for(const[u,v,p]of[[A,n,p1],[n,B,p2]]){if(p.length<2||u===v)continue;const l=p.reduce((c,w,k)=>k?c+hy(w.x-p[k-1].x,w.z-p[k-1].z):0,0),m=p[p.length>>1];if(l<9||(terre(m.x,m.z)<RIV12.DREF-3&&l<260))continue;copie(e,edge(u,v,p,e.kind))}}
 /* bouts de rue proches : ils rejoignent la route ; ailleurs, une bretelle tous les 150 m dans les villes */
 const libre=(a,b)=>{const L=hy(b.x-a.x,b.z-a.z),m=Math.ceil(L/6);for(let k=1;k<m;k++){const x=a.x+(b.x-a.x)*k/m,z=a.z+(b.z-a.z)*k/m;if(W.h0At(x,z)<1.2||W.slope(x,z)>.45)return false}for(const e of R.edges){if(e.dead||Math.abs(e.pts[0].x-a.x)>700||Math.abs(e.pts[0].z-a.z)>700)continue;if(e.a===a.id||e.b===a.id)continue;for(let i=1;i<e.pts.length;i++)if(coupe(a,b,e.pts[i-1],e.pts[i]))return false}return true};
 const C=[];for(const n of R.nodes){if(n.dead||!n.e.length||n.x<RIV12.X0-200||n.x>RIV12.X1+200||n.z<17900||J.some(j=>j[1]===n))continue;const m=terre(n.x,n.z);if(roc(n.x,n.z)<4||m<RIV12.DREF+14||m>270)continue;let b=1e9,bi=-1;for(let i=0;i<P.length;i+=2){const d=hy(P[i].x-n.x,P[i].z-n.z);if(d<b){b=d;bi=i}}if(b<240)C.push([b,n,bi])}
 C.sort((a,b)=>a[0]-b[0]);for(const[b,n,i]of C){const s=cum[i],bout=n.e.length===1;if(J.some(j=>Math.abs(j[0]-s)<(bout&&b<90?44:120)))continue;if(!libre(n,P[i]))continue;const o=jonction(s,P[i].x,P[i].z),L=hy(o.x-n.x,o.z-n.z),m=Math.max(1,Math.ceil(L/8)),p=[];for(let k=0;k<=m;k++)p.push({x:n.x+(o.x-n.x)*k/m,z:n.z+(o.z-n.z)*k/m});edge(n,o,p,'rue');st.bretelles++}
 /* un nœud là où l'on change de commune, et tous les 330 m au plus */
 let tv=ville(P[0].x,P[0].z),ds=0;for(let i=1;i<P.length;i++){const t=ville(P[i].x,P[i].z);if(t!==tv||cum[i]-ds>330){if(!J.some(j=>Math.abs(j[0]-cum[i])<40))jonction(cum[i],P[i].x,P[i].z);ds=cum[i];tv=t}for(const j of J)if(j[0]<=cum[i]&&j[0]>ds)ds=j[0]}
 if(!J.some(j=>j[0]<20))jonction(0,P[0].x,P[0].z);J.sort((a,b)=>a[0]-b[0]);
 for(let q=1;q<J.length;q++){const[s0,A]=J[q-1],[s1,B]=J[q];const p=[{x:A.x,z:A.z}];for(let i=0;i<P.length;i++)if(cum[i]>s0+4&&cum[i]<s1-4)p.push({x:P[i].x,z:P[i].z});p.push({x:B.x,z:B.z});
  /* un carrefour posé un peu à côté de la ligne : la route s'y rend en douceur, sans crochet */{const pos=v=>{let i=1;while(i<P.length-1&&cum[i]<v)i++;const f=Math.max(0,Math.min(1,(v-cum[i-1])/((cum[i]-cum[i-1])||1)));return[P[i-1].x+(P[i].x-P[i-1].x)*f,P[i-1].z+(P[i].z-P[i-1].z)*f]},a0=pos(s0),b0=pos(s1),da=[A.x-a0[0],A.z-a0[1]],db=[B.x-b0[0],B.z-b0[1]],D2=Math.min(60,(s1-s0)*.8);let k=1;for(let i=0;i<P.length;i++)if(cum[i]>s0+4&&cum[i]<s1-4){const f=v=>{v=Math.max(0,1-v/D2);return v*v*(3-2*v)},u=f(cum[i]-s0),v=f(s1-cum[i]);p[k].x+=da[0]*u+db[0]*v;p[k].z+=da[1]*u+db[1]*v;k++}}
  const e=edge(A,B,p,'rue');e.av=1;e.main=1;e.riv=1;const m=p[p.length>>1],t=A.town;if(t&&hy(m.x-t.x,m.z-t.z)>t.Rs*.55)e.dist='inner'}
 st.troncons=J.length-1};
{const _n=R7.net;R7.net=function(R,node,edge){try{RIV12.route(R,node,edge)}catch(e){console.error('littoral',e)}return _n.apply(this,arguments)}}
/* la route du littoral est ouverte d'un bout à l'autre dès 1900 */
{const _a=RD.activate;RD.activate=function(){const r=_a.apply(this,arguments);let ch=0;for(const e of this.edges)if(e.riv&&!e.dead&&!e.cut&&!e.on){e.on=true;ch=1}if(ch)this.mkGrid();return r}}
/* ports de plaisance, ports de pêche et grands hôtels : décalés juste ce qu'il faut pour laisser passer la route */
RIV12.ecarte=W2=>{const P=RIV12.P;if(!P.length||!(W.gv>=7))return;/* anciens ports de plaisance (barres blanches) : un seul vrai port par station, du même modèle que Cannes et Menton */{const M=[];for(const m of W2.marks){if(m.type==='marina'){if(/^(Juan-les-Pins|Saint-Jean-Cap-Ferrat|Roquebrune-Cap-Martin)$/.test(m.town)&&!W2.marks.some(o=>o.type==='port'&&o.town===m.town)){m.type='port';m.name='Port de plaisance';M.push(m)}}else M.push(m)}W2.marks=M}for(const m of W2.marks){const mar=/^(marina|port)$/.test(m.type),bel=/^(negresco|carlton|casino_mc|palais_princier|bellanda)$/.test(m.type);if(!mar&&!bel)continue;if(m.x<RIV12.X0-100||m.x>RIV12.X1+100||m.z<17900)continue;const t=W2.towns.find(t=>t.name===m.town),ts=t?[1,1,.86,.7][t.tier]:.8,f=mar?[-60*ts,60*ts,-90*ts,29]:markFootprint(m.type);/* port : quai et maisons compris */if(!f)continue;const c=Math.cos(m.ry||0),n=Math.sin(m.ry||0),pas=mar?-1:1;let k=0;
  for(;k<45;k++){const hit=P.some(p=>{const dx=p.x-m.x,dz=p.z-m.z;if(Math.abs(dx)+Math.abs(dz)>190)return false;const u=dx*c-dz*n,v=dx*n+dz*c,ex=Math.max(f[0]-u,u-f[1],0),ez=Math.max(f[2]-v,v-f[3],0);return hy(ex,ez)<8.6});if(!hit)break;const g=grad(mer,m.x,m.z);m.x+=g[0]*pas;m.z+=g[1]*pas}if(k)(RIV12.st.deplaces=RIV12.st.deplaces||[]).push([m.type,m.town,k])}};
{const _n=nudgeMarks;nudgeMarks=function(W2){try{RIV12.ecarte(W2)}catch(e){console.error('littoral, ports',e)}return _n.apply(this,arguments)}}
/* côté mer d'un tronçon (+1 ou -1 dans le repère des parcelles) */
RIV12.cote=e=>{const i=e.pts.length>>1,a=e.pts[Math.max(0,i-1)],b=e.pts[Math.min(e.pts.length-1,i+1)],n=grad(F,a.x,a.z);return -(b.z-a.z)*-n[0]+(b.x-a.x)*-n[1]>0?1:-1};
})();
