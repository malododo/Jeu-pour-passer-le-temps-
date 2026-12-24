/* LA CAMPAGNE HABITÉE (plan 13, 6.2 à 6.6) — hameaux aux carrefours, fermes de chaque région le long des routes, auberges, lavoirs, chapelles ;
   villas presque sans interruption de Cannes à Menton. Les maisons sont celles du pays (typologies), posées une fois pour toutes
   dans la carte préparée : HAM17.P contient [x, z, angle, modèle, année] pour chacune. */
'use strict';
const HAM17={P:null,ix:null,vu:null,st:{}};
(()=>{
const hy=Math.hypot;
/* [type, largeur, variante, couleur, année d'apparition] ; les petits objets commencent par une majuscule */
const M=[['longere',0,0],['longere',1,2],['bourgidf',1,0],['fermeidf',0,0],['fermeidf',1,2],['maisonmaitre',0,0],
 ['chaumiere',0,0],['chaumiere',1,2],['colomb',1,0],['closmasure',0,2],['briquesilex',1,0],
 ['briquecraie',1,0],['vigneron',0,0],['vigneron',1,2],['rhodan',1,0],['granit',0,0],['granit',1,2],['fermecen',0,0],
 ['mas',0,0],['mas',1,2],['cabanon',0,0],['bastide',0,0],['genoisealp',0,0],['genoisealp',1,2],
 ['villabe',0,0],['villabe',1,2],['villamod',0,0],['chalet',0,0],['chalet',1,2],['bergerie',0,0],['pavillon',1,0],['villabe',1,1],['villamod',1,2],
 ['Lavoir'],['Chapelle'],['Calvaire'],['Puits'],['Meules'],['Hangar']];
HAM17.M=M;const ix=n=>M.findIndex(m=>m.join()===n||m[0]===n);
const T={idf:{m:[0,1,2,2,5],f:[3,4,0],a:2},nor:{m:[6,7,8,10,0],f:[9,6,7],a:8},cha:{m:[11,10,12,11],f:[3,4,12],a:11},rho:{m:[12,13,14,2],f:[4,12,14],a:14},cen:{m:[15,16,15,0],f:[17,15,16],a:16},
 pro:{m:[14,20,22,23],f:[18,19,20],a:19},azu:{m:[22,23,20,24],f:[18,22,20],a:23},alp:{m:[27,28,22,29],f:[17,29,27],a:28},mon:{m:[24,25],f:[22,23],a:25}};
/* taille au sol d'un modèle */
const taille=k=>{const m=M[k];if(!TYPO.T[m[0]])return[{Lavoir:7,Chapelle:6,Calvaire:2,Puits:2.4,Meules:9,Hangar:12}[m[0]],{Lavoir:5,Chapelle:9,Calvaire:2,Puits:2.4,Meules:9,Hangar:8}[m[0]]];const ty=TYPO.T[m[0]],w=ty[4][m[1]],p=ty[6](m[2],w,.3);return[w,p.d]};
/* vide gardé : haute montagne, Camargue */
HAM17.sauvage=(x,z,rg)=>(rg==='alp'&&W.h0At(x,z)>300)||(((x-10000)/1900)**2+((z-19300)/1100)**2<1);
HAM17.gen=()=>{const r=rng(71717),P=[],G=new Map(),gk=(x,z)=>Math.floor(x/40)*100000+Math.floor(z/40),S=HAM17.st={hameaux:0,fermes:0,villas:0};const VT=W.towns.map(t=>({x:t.x,z:t.z,r:t.Rs*(t.ban||t.agglo?1.5:1.16)+20}));
 const Tg=new Map();VT.forEach(t=>{for(let i=Math.floor((t.x-t.r)/500);i<=Math.floor((t.x+t.r)/500);i++)for(let j=Math.floor((t.z-t.r)/500);j<=Math.floor((t.z+t.r)/500);j++){const k=i*1000+j;(Tg.get(k)||Tg.set(k,[]).get(k)).push(t)}});const enVille=(x,z)=>(Tg.get(Math.floor(x/500)*1000+Math.floor(z/500))||[]).some(t=>hy(t.x-x,t.z-z)<t.r);
 const Mg=new Map(),mk=(o,R)=>{for(let i=Math.floor((o.x-R)/200);i<=Math.floor((o.x+R)/200);i++)for(let j=Math.floor((o.z-R)/200);j<=Math.floor((o.z+R)/200);j++){const k=i*1000+j;(Mg.get(k)||Mg.set(k,[]).get(k)).push([o.x,o.z,R])}};for(const m of W.marks){const f=markFootprint(m.type)||[-10,10,-10,10];mk(m,hy(f[1]-f[0],f[3]-f[2])/2+14)}for(const d of W.inds)mk(d,120);
 const Sg=new Set();for(const t of W.towns)for(let k=0;k<t.slots.length;k++){const q=t.slots[k];Sg.add(Math.floor(q.x/24)*4000+Math.floor(q.z/24))}
 const libre=(x,z,ry,w,d,pente=1.5)=>{if(x<80||z<80||x>WD.MW-80||z>WD.MD-80)return false;const h=W.hAt(x,z);if(W.h0At(x,z)<2)return false;const R=hy(w,d)/2;if((Mg.get(Math.floor(x/200)*1000+Math.floor(z/200))||[]).some(q=>hy(q[0]-x,q[1]-z)<q[2]+R*.6))return false;const c=Math.cos(ry),s=Math.sin(ry);for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1],[0,1],[0,-1]]){const X=x+a*w/2*c+b*d/2*s,Z=z-a*w/2*s+b*d/2*c;if(Math.abs(W.hAt(X,Z)-h)>pente||RD.near(X,Z,4.7)||W.h0At(X,Z)<1.6||PONT.deckAt(X,Z)!=null)return false}
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){if(Sg.has((Math.floor(x/24)+i)*4000+Math.floor(z/24)+j))return false;const L=G.get(Math.floor(x/40+i)*100000+Math.floor(z/40+j));if(L)for(const q of L)if(hy(q[0]-x,q[1]-z)<R*.92+q[2])return false}return true};
 const pose=(x,z,ry,k,an,pente)=>{const[w,d]=taille(k);if(!libre(x,z,ry,w,d,pente))return false;P.push(x,z,ry,k,an||0);const g=gk(x,z);(G.get(g)||G.set(g,[]).get(g)).push([x,z,hy(w,d)/2*.92]);return true};
 const au=(e,s)=>{const C=e.cum;let i=1;while(i<e.pts.length-1&&C[i]<s)i++;const a=e.pts[i-1],b=e.pts[i],l=hy(b.x-a.x,b.z-a.z)||1,f=(s-C[i-1])/l;return{x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f,ux:(b.x-a.x)/l,uz:(b.z-a.z)/l}};
 /* maison tournée vers la route, à d mètres du bord */
 const bord=(e,s,sd,k,rec,an,pente)=>{if(s<4||s>e.len-4)return false;const q=au(e,s),nx=-q.uz*sd,nz=q.ux*sd,[w,d]=taille(k),of=RDhw(e,3.1)+rec+d/2;return pose(q.x+nx*of,q.z+nz*of,Math.atan2(-nx,-nz),k,an,pente)};
 const R=RD.edges.filter(e=>!e.dead&&!e.cut&&e.kind==='route'&&e.len>20);
 /* 1. la Côte d'Azur : villas et jardins des deux côtés, de Cannes à Menton */
 for(const e of R)for(let s=8;s<e.len;s+=12){const q=au(e,s),sea=C7.bil(C7.grid.SEA,q.x,q.z);if(q.x<21000||sea>760||sea<-5||enVille(q.x,q.z))continue;const rg=C7.region(q.x,q.z);if(rg!=='azu'&&rg!=='mon')continue;for(const sd of[1,-1])for(const rec of[6,34]){const u=r();if(u>(rec>10?.5:.86))continue;const an=u<.34?0:u<.58?1908+Math.floor(r()*28):1955+Math.floor(r()*30),L=an>1950?[26,32]:[24,25,31,24,22];if(bord(e,s+r()*5,sd,L[Math.floor(r()*L.length)],rec+r()*3,an,2.6))S.villas++}}
 /* 2. hameaux aux carrefours de campagne */
 const fait=[];for(const n of RD.nodes){if(n.dead)continue;const E=n.e.map(i=>RD.edges[i]).filter(e=>e&&!e.dead&&e.kind==='route'&&e.len>30);if(E.length<3||enVille(n.x,n.z))continue;const rg=C7.region(n.x,n.z);if(HAM17.sauvage(n.x,n.z,rg)||fait.some(f=>hy(f[0]-n.x,f[1]-n.z)<330))continue;const t=T[rg]||T.idf,nb=3+Math.floor(r()*9);let k=0;
  for(let g=0;g<70&&k<nb;g++){const e=E[Math.floor(r()*E.length)],dep=e.a===n.id,s=13+Math.floor(g/9)*13+r()*9;if(bord(e,dep?s:e.len-s,r()<.5?1:-1,t.m[Math.floor(r()*t.m.length)],3.5+r()*2.5+(r()<.16?17:0),r()<.8?0:1905+Math.floor(r()*60)))k++}
  if(k>=2){fait.push([n.x,n.z]);S.hameaux++;const pl=(o,rec)=>{for(let g=0;g<24;g++){const e=E[Math.floor(r()*E.length)],s=10+r()*70;if(bord(e,e.a===n.id?s:e.len-s,r()<.5?1:-1,o,rec,0,1.2))return}};if(k>4)pl(r()<.55?33:34,2.4);pl(r()<.5?35:36,1.6);if(k>6)pl(t.a,3)}}
 /* 3. fermes, auberges et maisons isolées : jamais plus de 260 m de route sans une maison */
 for(const e of R){let acc=120+r()*120;for(let s=6;s<e.len-6;s+=10){acc+=10;if(acc<235)continue;const q=au(e,s),rg=C7.region(q.x,q.z);if(enVille(q.x,q.z)){acc=60;continue}if(HAM17.sauvage(q.x,q.z,rg))continue;let pr=false;for(let i=-3;i<=3&&!pr;i++)for(let j=-3;j<=3;j++)if(G.has(gk(q.x+i*40,q.z+j*40))){pr=true;break}if(pr){acc=120;continue}
   const t=T[rg]||T.idf,sd=r()<.5?1:-1,u=r();let ok=false;for(const g of[sd,-sd]){if(u<.62){/* ferme : logis et granges autour d'une cour */const nx=-q.uz*g,nz=q.ux*g,D=RDhw(e,3.1)+26+r()*8,X=q.x+nx*D,Z=q.z+nz*D,a=Math.atan2(-nx,-nz),c=Math.cos(a),v=Math.sin(a),at=(x,z)=>[X+x*c+z*v,Z-x*v+z*c];const L=/idf|cha|rho/.test(rg)?[[0,-10,0,t.f[0]],[-15,3,Math.PI/2,t.f[1]],[15,3,-Math.PI/2,38]]:[[0,-9,0,t.f[0]],[(r()<.5?-1:1)*15,2,Math.PI/2*(r()<.5?1:-1),t.f[1+Math.floor(r()*(t.f.length-1))]]];let n=0;for(const[x,z,b,k]of L){const p=at(x,z);if(pose(p[0],p[1],a+b,k,0,1.9))n++;else if(!n)break}if(n){ok=true;S.fermes++;const p=at((r()-.5)*8,16);if(r()<.6)pose(p[0],p[1],a,37,0,1);const w=at(3,2);pose(w[0],w[1],a,36,0,1)}}
     else ok=bord(e,s,g,u<.74?t.a:t.m[Math.floor(r()*t.m.length)],4+r()*4,0,1.9);if(ok)break}
   if(ok)acc=0}}
 HAM17.P=Float32Array.from(P);S.total=P.length/5;HAM17.ix=null;return S};
/* index par cases de 400 m */
const range=()=>{const P=HAM17.P,I=HAM17.ix=new Map();for(let i=0;i<P.length;i+=5){const k=Math.floor(P[i]/400)*1000+Math.floor(P[i+1]/400);(I.get(k)||I.set(k,[]).get(k)).push(i)}HAM17.src=P};
HAM17.pres=(x,z,R,f)=>{const P=HAM17.P;if(!P||!P.length)return;if(HAM17.src!==P)range();for(let i=Math.floor((x-R)/400);i<=Math.floor((x+R)/400);i++)for(let j=Math.floor((z-R)/400);j<=Math.floor((z+R)/400);j++){const L=HAM17.ix.get(i*1000+j);if(L)for(const k of L)f(P,k)}};
/* ---------- modèles ---------- */
const PET={Lavoir:g=>{roundBox(g,0,-.6,0,7,.9,5,.2,C('#cfc3a6'));roundBox(g,0,.28,0,4.6,.12,2.6,.05,C('#4fa6a8'));for(const x of[-3,0,3])for(const z of[-2.1,2.1])g.cyl(null,x,.2,z,.16,.14,2.5,7,C('#7a5634'));toit(g,0,2.65,0,8,6,1.7,'#a7603f')},
 Chapelle:g=>{roundBox(g,0,-1,0,5,5,8,.3,C('#efe3c8'));toit(g,0,4,0,8.8,5.8,2.6,'#8a4f38',1);roundBox(g,0,4.6,3.2,1.6,3.4,1.2,.2,C('#efe3c8'));g.cyl(null,0,8,3.2,1,.05,1.5,8,C('#8a4f38'));roundBox(g,0,0,4.02,1.4,2.6,.14,.3,C('#6b4326'));for(const s of[-1,1])for(const z of[-2,1])roundBox(g,s*2.5,1.4,z,.14,1.7,.8,.3,C('#4a6a86'))},
 Calvaire:g=>{roundBox(g,0,-.4,0,1.7,.9,1.7,.2,C('#bdb6a8'));roundBox(g,0,.4,0,1.1,.5,1.1,.15,C('#cbc4b6'));g.cyl(null,0,.8,0,.17,.13,3.1,8,C('#bdb6a8'));roundBox(g,0,3,0,1.4,.24,.24,.1,C('#bdb6a8'));roundBox(g,0,3,0,.24,1,.24,.1,C('#bdb6a8'))},
 Puits:g=>{g.cyl(null,0,-.4,0,1,1,1.25,12,C('#c4b89d'));g.cyl(null,0,.84,0,1.12,1.12,.16,12,C('#e0d4b8'));for(const s of[-1,1])g.cyl(null,s*.95,.8,0,.08,.08,1.7,6,C('#6b4326'));g.cylX(null,0,1.9,0,.09,1.9,6,C('#6b4326'));toit(g,0,2.4,0,2.7,1.9,.8,'#a7603f')},
 Meules:g=>{const H=C('#e3c26a'),H2=C('#d2ae54');for(const[x,z,k]of[[-2.6,-2,1],[2,-1.6,1.15],[-.4,2.4,.95]]){g.cyl(null,x,-.3,z,1.5*k,1.65*k,1.9*k,10,H);g.cyl(null,x,1.55*k,z,1.75*k,.2,1.7*k,10,H2);g.ball(null,x,3.2*k,z,.3,H,6)}},
 Hangar:g=>{const B=C('#8a6440');roundBox(g,0,-.6,0,12,.7,8,.1,C('#bfae8c'));for(const x of[-5.4,0,5.4])for(const z of[-3.4,3.4])g.cyl(null,x,0,z,.2,.18,4.2,7,B);roundBox(g,0,0,-3.6,11.6,4,.3,.1,B);toit(g,0,4.1,0,13,9.2,2.2,'#8f8474');roundBox(g,-3,0,-1,4,2.2,3.4,.5,C('#e3c26a'));roundBox(g,3,0,-1.4,3.4,1.5,3,.5,C('#d2ae54'))}};
/* toit à deux pans, bords arrondis ; prof : faîtage dans la profondeur */
const toit=(g,x,y,z,L,l,h,col,prof)=>{const c=C(col),c2=C(col),N=5,pt=(u,k)=>{const t=k/N,b=1-Math.abs(2*t-1),H=h*Math.pow(b,.86),v=(t-.5)*l;return prof?[x+v,y+H,z+u*L/2]:[x+u*L/2,y+H,z+v]};for(let k=0;k<N;k++){const a=pt(-1,k),b=pt(1,k),d=pt(1,k+1),e=pt(-1,k+1);if(prof){g.quad(null,a,e,d,b,c);const B=q=>[q[0],q[1]-.28,q[2]];g.quad(null,B(b),B(d),B(e),B(a),c2)}else{g.quad(null,b,a,e,d,c);const B=q=>[q[0],q[1]-.28,q[2]];g.quad(null,B(d),B(e),B(a),B(b),c2)}}for(const u of[-1,1]){const P=[];for(let k=0;k<=N;k++)P.push(pt(u,k));for(let k=1;k<N;k++){const T=[P[0],P[k],P[k+1]];g.tri(null,T[0],T[1],T[2],C('#d8c9a6'));g.tri(null,T[0],T[2],T[1],C('#d8c9a6'))}}};
const MS=[];const maille=k=>{let o=MS[k];if(o)return o;const m=M[k];if(PET[m[0]]){const g=new Geo();PET[m[0]](g);o={m:E.mesh(g)}}else{const q=batGeo(m[0],m[1],m[2],1,0,0),pal=TYPO.T[m[0]][5];o={m:E.mesh(q.g),pal:(pal&&pal.length?pal:['#e8dcc4']).map(c=>C(c)),w:q.w,d:q.d}}return MS[k]=o};
let soc=null;
/* ---------- affichage : seules les maisons proches ---------- */
HAM17.frame=()=>{const P=HAM17.P,c=E.cam;if(!(W.gv>=7)||!P||!P.length||c.dist>4200)return[];const y=year(),R=Math.min(2600,650+c.dist*1.15),v=HAM17.vu;
 if(!v||v.P!==P||v.y!==y&&!((y-v.y)<2)||hy(c.tx-v.x,c.tz-v.z)>R*.12||Math.abs(R-v.R)>R*.16){const per=new Map(),B=[];HAM17.pres(c.tx,c.tz,R,(P,i)=>{if(P[i+4]>y)return;const d=hy(P[i]-c.tx,P[i+1]-c.tz);if(d<R)B.push([d,i])});B.sort((a,b)=>a[0]-b[0]);if(B.length>700)B.length=700;for(const[,i]of B){const k=P[i+3];(per.get(k)||per.set(k,[]).get(k)).push(i)}
  if(!soc){const g=new Geo();roundBox(g,0,-1,0,1,1,1,.02,C('#c9bda1'));soc=E.mesh(g)}E.inst(soc,Math.max(1,B.length));let fab=0;const reste=[];for(const[k,L]of per){if(!MS[k]&&fab>=1&&!window.POSE_VITE){reste.push(k);continue}if(!MS[k])fab++;const o=maille(k);E.inst(o.m,L.length);for(const i of L){const x=P[i],z=P[i+1],a=P[i+2],pc=o.pal?o.pal[(Math.round(x)*7+Math.round(z))%o.pal.length]:[1,1,1];let h=W.hAt(x,z);if(o.pal){const C1=Math.cos(a),S1=Math.sin(a);let mn=h;for(const[u,w]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const q=W.hAt(x+u*o.w/2*C1+w*o.d/2*S1,z-u*o.w/2*S1+w*o.d/2*C1);h=Math.max(h,q);mn=Math.min(mn,q)}h+=.06;E.put(soc,M4.trs(x,h+.03,z,a,o.w+.3,h-mn+1.2,o.d+.3),1,1,1,1)}E.put(o.m,M4.trs(x,h,z,a,1,1,1),pc[0],pc[1],pc[2],1)}E.flush(o.m)}E.flush(soc);
  const avant=v?v.L:[];HAM17.vu={P,y,x:reste.length?1e9:c.tx,z:c.tz,R,L:[...per.keys()].filter(k=>MS[k]),n:B.length};for(const k of avant)if(!per.has(k)){E.inst(MS[k].m,1);E.flush(MS[k].m)}}
 const o=[{m:soc,shadow:false}];for(const k of HAM17.vu.L)o.push({m:MS[k].m,shadow:c.dist<1300});return o};
{const _so=sceneObjs;sceneObjs=function(){const o=_so();try{o.push(...HAM17.frame())}catch(e){if(!HAM17.err){HAM17.err=1;console.error('hameaux',e)}}return o}}
/* les anciennes fermes isolées, toutes pareilles, laissent la place */
{const _f=farmBuild;farmBuild=function(){if(W.gv>=7&&HAM17.P){FARM.list={A:[],B:[],C:[],V:[]};FARM.key='17';return}return _f()}}
/* dures pour l'auto du joueur */
HAM17.murs=(X,Z,R)=>{const o=[],y=year();HAM17.pres(X,Z,R,(P,i)=>{if(P[i+4]>y||Math.abs(P[i]-X)>R||Math.abs(P[i+1]-Z)>R)return;const[w,d]=taille(P[i+3]);o.push([P[i],P[i+1],P[i+2],w,d])});return o};
})();
