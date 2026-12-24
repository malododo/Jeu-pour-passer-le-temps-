/* EAU, QUAIS ET PONTS (refonte, phase 5) — nouvelles parties (W.gv >= 7).
   - Chaque passage d'une route au-dessus de l'eau est analysé : un vrai pont traverse d'une rive à l'autre ;
     une rue qui trempe dans l'eau sans traverser est corrigée (le quai est remblayé).
   - Le pont commence en haut de la berge (pas de chaussée qui plonge dans le talus) ; son tablier est calculé
     une fois, et la route le suit exactement. Quatre modèles : pierre à arches, métal en treillis, suspendu, béton.
   - Viaducs : une route de montagne qui franchit un ravin passe sur des arches au lieu d'un remblai.
   - Quais de pierre continus à Paris (deux rives et île de la Cité), à Rouen, au Vieux-Port de Marseille, au port de Nice. */
'use strict';
const PONT={spans:[],grid:new Map(),CG:10,mesh:null,quayMesh:null,sig:''};
(function(){
const wet=(x,z)=>W.h0At(x,z)<.5;
/* rive d'un point : côté (gauche/droite) du fleuve le plus proche */
function riverSide(x,z){if(!C7.rv)return null;let bd=1e9,res=null;for(let r=0;r<C7.rv.length;r++){const P=C7.rv[r].P;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1];if(Math.abs(a[0]-x)>3000&&Math.abs(b[0]-x)>3000)continue;const dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/l2)),px=a[0]+dx*t,pz=a[1]+dz*t,d=Math.hypot(x-px,z-pz);
 if(d<bd){bd=d;res={r,side:Math.sign(dx*(z-a[1])-dz*(x-a[0])),d,hw:a[2]+(b[2]-a[2])*t}}}}return res}
PONT.riverSide=riverSide;
const hwOf=e=>e.kind==='route'?RDhw(e,3.1):e.av?7.7:e.ru?3.4:5.3;/* le tablier porte aussi les trottoirs */
/* ---------- analyse du réseau : ponts, viaducs, rues dans l'eau ---------- */
PONT.analyse=function(doFill=true){PONT.spans=[];PONT.grid=new Map();let fills=0;const fillCells=[];
 for(const e of RD.edges){if(e.dead||!e.pts||e.pts.length<2)continue;const hw=hwOf(e);
  // échantillons tous les 2 m
  const S=[];let s=0;for(let i=0;i<e.pts.length;i++){if(i){const a=e.pts[i-1],b=e.pts[i],L=Math.hypot(b.x-a.x,b.z-a.z),n=Math.max(1,Math.ceil(L/2));for(let k=1;k<=n;k++){const x=a.x+(b.x-a.x)*k/n,z=a.z+(b.z-a.z)*k/n;s+=L/n;S.push({x,z,s})}}else S.push({x:e.pts[0].x,z:e.pts[0].z,s:0})}
  for(const q of S){q.w=wet(q.x,q.z)}
  // viaducs déjà décidés par le profil en long (montagne)
  const V=e.prof?e.prof:null;
  /* hauteur voulue par le profil de la route, à une distance s */let pk=0;const prY=s=>{if(!V)return null;while(pk>0&&V[pk].s>s)pk--;while(pk<V.length-2&&V[pk+1].s<s)pk++;const a=V[pk],b=V[Math.min(V.length-1,pk+1)],f=b.s>a.s?Math.max(0,Math.min(1,(s-a.s)/(b.s-a.s))):0;return a.y+(b.y-a.y)*f};
  for(let i=0;i<S.length;i++){if(!S[i].w)continue;let j=i;while(j+1<S.length&&S[j+1].w)j++;if(V&&V.some(q=>q.v&&q.s>S[i].s-2&&q.s<S[j].s+2)){/* le viaduc franchit déjà cette eau */i=j;continue}
   // la travée s'étend sur la berge en pente, jusqu'au haut du talus (pas de creux à l'entrée du pont)
   let a=i,b=j;while(a>0&&S[i].s-S[a-1].s<26&&W.h0At(S[a-1].x,S[a-1].z)<2.1)a--;while(b<S.length-1&&S[b+1].s-S[j].s<26&&W.h0At(S[b+1].x,S[b+1].z)<2.1)b++;
   /* et jusqu'à l'endroit où la terre rejoint vraiment la chaussée : une culée pleine, jamais une marche */if(V){while(a>0&&S[i].s-S[a-1].s<140&&prY(S[a].s)-W.hAt(S[a].x,S[a].z)>.22)a--;while(b<S.length-1&&S[b+1].s-S[j].s<140&&prY(S[b].s)-W.hAt(S[b].x,S[b].z)>.22)b++}
   const A=S[Math.max(0,a-1)],B=S[Math.min(S.length-1,b+1)],sa=riverSide(A.x,A.z),sb=riverSide(B.x,B.z),Lw=S[j].s-S[i].s;
   const far=(q)=>!q||q.d>Math.max(300,q.hw*4);/* hors des fleuves tracés (Seine dans Paris, ports) : un passage de plus de 15 m est un pont */
   const edgeEnd=a===0||b===S.length-1,cross=!edgeEnd&&((sa&&sb&&!far(sa)&&!far(sb)&&sa.r===sb.r&&sa.side!==sb.side)||Lw>40||((far(sa)||far(sb))&&Lw>15));
   /* une rue qui part du quai et franchit le fleuve est un pont, jamais un remblai (sinon la Seine est coupée) */
   if((cross&&a>0&&b<S.length-1)||(edgeEnd&&i>0&&j<S.length-1&&(Lw>15||(sa&&sb&&!far(sa)&&!far(sb)&&sa.r===sb.r&&sa.side!==sb.side)))){const yA=W.hAt(A.x,A.z)+.1,yB=W.hAt(B.x,B.z)+.1,L=B.s-A.s,SS=S.slice(Math.max(0,a-1),b+2);for(const q of SS)q.py=prY(q.s);PONT.spans.push({e:e.id,S:SS,yA,yB,L,hw,kind:e.kind,rank:e.rank,river:sa?sa.r:-1,water:Lw})}
   else if(edgeEnd&&doFill){/* rue qui finit dans l'eau : elle s'arrête au quai (le fleuve n'est pas remblayé) */const endA=a===0,nd=RD.nodes[endA?e.a:e.b];if(nd&&nd.e.filter(id=>!RD.edges[id].dead).length===1){(PONT.trims=PONT.trims||[]).push({e,endA,s:endA?S[Math.min(S.length-1,b+1)].s:S[Math.max(0,a-1)].s});i=b;continue}
    for(let k=a;k<=b;k++)fillCells.push({x:S[k].x,z:S[k].z,r:hw+8,y:Math.max(W.hAt(A.x,A.z),W.hAt(B.x,B.z),2.4)});fills++}
   else{/* rue dans l'eau sans traverser : le quai est remblayé à hauteur de rue */for(let k=a;k<=b;k++)fillCells.push({x:S[k].x,z:S[k].z,r:Lw<20?hw+12:hw+6,y:Math.max(W.hAt(A.x,A.z),W.hAt(B.x,B.z),2.4)});fills++}
   i=b}
  // viaducs de montagne
  if(V){for(let i=0;i<V.length;i++){if(!V[i].v)continue;let j=i;while(j+1<V.length&&V[j+1].v)j++;/* le tablier commence là où la terre rejoint vraiment la chaussée */const i0=i,j0=j;while(i>1&&V[i0].s-V[i-1].s<90&&Math.abs(V[i-1].y-W.hAt(V[i-1].x,V[i-1].z))>.25)i--;while(j<V.length-2&&V[j+1].s-V[j0].s<90&&Math.abs(V[j+1].y-W.hAt(V[j+1].x,V[j+1].z))>.25)j++;const A=V[Math.max(0,i-1)],B=V[Math.min(V.length-1,j+1)];
   PONT.spans.push({e:e.id,S:V.slice(Math.max(0,i-1),j+2).map(q=>({x:q.x,z:q.z,s:q.s,yy:q.y})),yA:A.y+.1,yB:B.y+.1,L:B.s-A.s,hw,kind:e.kind,rank:e.rank,river:-1,water:0,viaduc:true});i=j}
   /* tunnels : la galerie commence 11 m après l'entrée de la tranchée */
   for(let i=0;i<V.length;i++){if(!V[i].u)continue;let j=i;while(j+1<V.length&&V[j+1].u)j++;let a=i,b=j;while(a<b&&V[a].s-V[i].s<11)a++;while(b>a&&V[j].s-V[b].s<11)b--;if(V[b].s-V[a].s>8)PONT.spans.push({e:e.id,S:V.slice(a,b+1).map(q=>({x:q.x,z:q.z,s:q.s,yy:q.y})),yA:V[a].y+.1,yB:V[b].y+.1,L:V[b].s-V[a].s,hw,kind:e.kind,rank:e.rank,river:-1,water:0,viaduc:true,tunnel:true});i=j}}}
 // rues raccourcies jusqu'au quai
 for(const tr of PONT.trims||[]){const e=tr.e;if(e.dead)continue;const keep=[];let c=0;const P=e.pts;if(tr.endA){let i=0;while(i<P.length-1&&e.cum[i]<tr.s)i++;keep.push(...P.slice(i))}else{let i=P.length-1;while(i>0&&e.cum[i]>tr.s)i--;keep.push(...P.slice(0,i+1))}
  if(keep.length<2||(tr.endA?e.cum[e.cum.length-1]-tr.s:tr.s)<8){e.dead=true;for(const nid of[e.a,e.b]){const n=RD.nodes[nid];n.e=n.e.filter(id=>id!==e.id)}continue}
  e.pts=keep;e.cum=[0];for(let i=1;i<keep.length;i++){c+=Math.hypot(keep[i].x-keep[i-1].x,keep[i].z-keep[i-1].z);e.cum.push(c)}e.len=c;const n=RD.nodes[tr.endA?e.a:e.b],q=tr.endA?keep[0]:keep[keep.length-1];n.x=q.x;n.z=q.z}
 PONT.trims=[];
 // remblais des quais
 if(doFill&&fillCells.length){const G=WD.G,NX=WD.NX,NZ=WD.NZ;for(const c of fillCells){const i0=Math.max(0,Math.floor((c.x-c.r)/G)),i1=Math.min(NX-1,Math.ceil((c.x+c.r)/G)),j0=Math.max(0,Math.floor((c.z-c.r)/G)),j1=Math.min(NZ-1,Math.ceil((c.z+c.r)/G));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const d=Math.hypot(i*G-c.x,j*G-c.z);if(d>c.r)continue;const k=j*NX+i;if(W.H0[k]<c.y){W.H0[k]=c.y;W.Hh[k]=c.y}}}}
 // profil des tabliers : hauteur aux culées, léger bombement au milieu, grille de consultation
 for(const sp of PONT.spans){const S=sp.S,L=sp.L||1,s0=S[0].s;const camber=sp.viaduc?0:sp.kind==='rue'&&sp.L<30?.15:Math.min(2.2,sp.L*.025);
  for(const q of S){const t=Math.max(0,Math.min(1,(q.s-s0)/L));q.y=sp.viaduc&&q.yy!=null?q.yy+.1:sp.yA+(sp.yB-sp.yA)*t+camber*Math.sin(Math.PI*t);if(!sp.viaduc&&typeof QUAI!=='undefined'){const yq=QUAI.ySol(q.x,q.z);if(yq!=null)q.y=Math.max(q.y,yq+.07)}/* jamais sous le pavage du quai */}
  dresser(sp);for(let i=0;i<S.length;i++){const q=S[i];
   const k=Math.floor(q.x/PONT.CG)*100000+Math.floor(q.z/PONT.CG);let a=PONT.grid.get(k);if(!a)PONT.grid.set(k,a=[]);const nv={x:q.x,z:q.z,y:q.y,r:sp.hw+1.3,t:sp.tunnel?1:0,e:!sp.viaduc,i:sp,id:sp.e,b:i===0||i===S.length-1?1:0,s:null};a.push(nv);if(i)sp._p.s=nv;sp._p=nv}delete sp._p;
  sp.model=PONT.model(sp)}
 PONT.stats={ponts:PONT.spans.filter(s=>!s.viaduc).length,viaducs:PONT.spans.filter(s=>s.viaduc&&!s.tunnel).length,tunnels:PONT.spans.filter(s=>s.tunnel).length,rues_remblayees:fills};return PONT.stats};
/* hauteur du tablier au point (x,z), ou null hors pont */
PONT.masque=function(){/* cases de 50 m où il y a un tablier : partout ailleurs la réponse est immédiate */const w=Math.ceil(WD.MW/50)+2,h=Math.ceil(WD.MD/50)+2,M=new Uint8Array(w*h);for(const L of PONT.grid.values())for(const q of L){const r=q.r+1;for(let a=Math.floor((q.x-r)/50);a<=Math.floor((q.x+r)/50);a++)for(let b=Math.floor((q.z-r)/50);b<=Math.floor((q.z+r)/50);b++)if(a>=0&&b>=0&&a<w&&b<h)M[b*w+a]=1}PONT.mq=M;PONT.mw=w;PONT.mg=PONT.grid;PONT.mn=PONT.grid.size};
PONT.tunAt=function(x,z){const CG=PONT.CG,i=Math.floor(x/CG),j=Math.floor(z/CG);for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){const L=PONT.grid.get(a*100000+b);if(L)for(const q of L)if(q.t&&Math.hypot(q.x-x,q.z-z)<q.r+6)return true}return false};
/* PONT.ici : rue qu'on dessine (seul son propre pont compte) ; PONT.haut : hauteur d'où l'on vient (on reste dessus, ou dessous) */
PONT.ici=-1;PONT.haut=null;const CA=[];
PONT.deckAt=function(x,z){if(!PONT.grid.size)return null;if(PONT.mg!==PONT.grid||PONT.mn!==PONT.grid.size)PONT.masque();if(!PONT.mq[Math.floor(z/50)*PONT.mw+Math.floor(x/50)])return null;const CG=PONT.CG,i=Math.floor(x/CG),j=Math.floor(z/CG);let n=0;
 const R=(sp,d,y,b)=>{let k=0;while(k<n&&CA[k].sp!==sp)k++;if(k===n){if(!CA[n])CA[n]={};const c=CA[n++];c.sp=sp;c.d=1e9;c.m=1e9;c.y=y;c.b=0}return CA[k]};
 for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){const L=PONT.grid.get(a*100000+b);if(L)for(const q of L){const d=Math.hypot(q.x-x,q.z-z);if(d<q.r){const c=R(q.i);if(d<c.d){c.d=d;c.p=q.y;c.b=q.b;c.e=q.id}}}}
 if(!n)return null;const nc=n;for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){const L=PONT.grid.get(a*100000+b);if(L)for(const q of L){const s=q.s;if(!s)continue;let c=null;for(let k=0;k<nc;k++)if(CA[k].sp===q.i){c=CA[k];break}if(!c)continue;const dx=s.x-q.x,dz=s.z-q.z,l=dx*dx+dz*dz;if(l<1e-6||l>400)continue;const f=((x-q.x)*dx+(z-q.z)*dz)/l;if(f<-.02||f>1.02)continue;const d=Math.hypot(q.x+dx*f-x,q.z+dz*f-z);if(d<c.m){c.m=d;c.y=q.y+(s.y-q.y)*f}}}
 /* une seule surface : la hauteur est lue entre deux points du tablier, jamais au plus proche */let best=null,bs=1e9;const h=PONT.haut,mi=PONT.ici;let g=null;if(h!=null&&W.h0At(x,z)>=.3){g=W.hAt(x,z)+.1;bs=Math.abs(g-h)}
 let moi=false;if(mi>=0)for(let k=0;k<nc;k++)if(CA[k].e===mi)moi=true;
 for(let k=0;k<nc;k++){const c=CA[k];if(c.m>=1e9){if(c.b)continue;c.y=c.p}if(mi>=0){if(moi?c.e!==mi:Math.abs(c.y-W.hAt(x,z))>.6&&W.h0At(x,z)>.3)continue}const v=h!=null?Math.max(0,Math.abs(c.y-h)-1.3)+Math.min(c.m,c.d)*.004:Math.min(c.m,c.d);if(v<bs){bs=v;best=c}}
 return best?best.y:null};
/* les quais bougent le sol après coup : chaque bout de pont est remis exactement au niveau de la chaussée */
PONT.recaler=()=>{const G=PONT.grid=new Map();for(const sp of PONT.spans){dresser(sp);const S=sp.S;let p=null;for(let i=0;i<S.length;i++){const q=S[i],k=Math.floor(q.x/PONT.CG)*100000+Math.floor(q.z/PONT.CG),v={x:q.x,z:q.z,y:q.y,r:sp.hw+1.3,t:sp.tunnel?1:0,e:!sp.viaduc,i:sp,id:sp.e,b:i===0||i===S.length-1?1:0,s:null};let a=G.get(k);if(!a)G.set(k,a=[]);a.push(v);if(p)p.s=v;p=v}}};
/* tablier d'un pont : il suit le profil de la route, ne passe jamais sous le sol de la berge et rejoint exactement la chaussée à ses deux bouts */
const dresser=sp=>{const S=sp.S,n=S.length;if(sp.tunnel||n<3)return;const g=sp.viaduc&&RES17.gm&&RD.edges[sp.e]?Math.max(.055,RES17.gm(RD.edges[sp.e])):sp.kind==='rue'?.06:.055,bas0=sp.viaduc?-1e9:sp.kind==='rue'?2.5:3.4,gp=sp.kind==='rue'?.055:.04;const bt=q=>{const y=typeof QUAI!=='undefined'?QUAI.ySol(q.x,q.z):null;return y!=null?y+.05:W.hAt(q.x,q.z)+.1};S[0].y=bt(S[0]);S[n-1].y=bt(S[n-1]);for(let i=1;i<n-1;i++){const q=S[i],yq=typeof QUAI!=='undefined'?QUAI.ySol(q.x,q.z):null,h=Math.max(W.hAt(q.x,q.z)+.1,yq!=null?yq+.07:-9);if(q.py!=null)q.y=q.py+.1;if(q.w){/* le milieu monte pour laisser passer les bateaux */const u=Math.min(q.s-S[0].s,S[n-1].s-q.s);q.y=Math.max(q.y,sp.water>44?Math.max(bas0,Math.min(6.4,2.4+gp*u)):bas0)}q.y=Math.max(q.y,h)}
 /* pas de creux ni de marche : on remplit vers le haut, puis on arrondit */for(let i=1;i<n-1;i++)S[i].y=Math.max(S[i].y,S[i-1].y-g*(S[i].s-S[i-1].s));for(let i=n-2;i>0;i--)S[i].y=Math.max(S[i].y,S[i+1].y-g*(S[i+1].s-S[i].s));
 const y0=S[0].y,y1=S[n-1].y,G=Math.max(g,Math.abs(y1-y0)/Math.max(1,S[n-1].s-S[0].s)*1.05);for(let k=0;k<2;k++){for(let i=1;i<n;i++)S[i].y=Math.min(S[i].y,(i===n-1?y1:S[i-1].y+G*1.12*(S[i].s-S[i-1].s)));for(let i=n-2;i>=0;i--)S[i].y=i?Math.min(S[i].y,S[i+1].y+G*1.12*(S[i+1].s-S[i].s)):y0}
 for(let k=0;k<4;k++){const Y=S.map(q=>q.y);for(let i=1;i<n-1;i++)S[i].y=(Y[i-1]+2*Y[i]+Y[i+1])/4}sp.yA=y0;sp.yB=y1};
/* choix du modèle : pierre en ville et pour les petites portées ; métal ou suspendu à la campagne ; béton après 1950 */
PONT.model=function(sp){if(sp.tunnel)return'tunnel';if(sp.viaduc)return'viaduc';const town=W.towns.find(t=>Math.hypot(t.x-sp.S[0].x,t.z-sp.S[0].z)<t.Rs*1.15);const y=sp.built||1900;
 if(y>=1950)return'beton';if(town||sp.water<30)return'pierre';if(sp.water>95||sp.rank===3)return'suspendu';return'metal'};
/* ---------- géométrie des ouvrages ---------- */
PONT.build=function(){TACHES.vite(PONT.buildGen())};
PONT.buildGen=function*(){const g=new Geo();TUNP.build(g);yield;const C1=(h)=>C(h);const STONE={brique:['#c9785a','#ead9bd','#a85f46'],pierre:['#dccfb4','#c9bb9e','#b7a988'],viaduc:['#cdbfa2','#b8aa8c','#a49577']};
 /* le tracé des routes a peu de points : on le redécoupe tous les 1,6 m pour que voûtes et garde-corps soient bien courbes */
 const fin=S=>{const o=[];for(let i=0;i<S.length-1;i++){const a=S[i],b=S[i+1],k=Math.max(1,Math.ceil((b.s-a.s)/1.6));for(let j=0;j<k;j++){const f=j/k;o.push({...a,x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f,y:a.y+(b.y-a.y)*f,s:a.s+(b.s-a.s)*f})}}o.push(S[S.length-1]);return o};
 for(const sp of PONT.spans){if(sp.S.length<2)continue;yield;/* un pont n'existe que si sa rue est ouverte */{const e=RD.edges[sp.e];if(!e||e.dead||!e.on)continue}const S=/^(pierre|brique|viaduc|viaducb)$/.test(sp.model)?fin(sp.S):sp.S,n=S.length;const hw=sp.hw,BR=sp.model==='brique'||sp.model==='viaducb',m=sp.model==='brique'?'pierre':sp.model==='viaducb'?'viaduc':sp.model==='treillis'?'metal':sp.model,dk=PONT.FAM[m]?PONT.FAM[m].dk:m==='metal'?.55:m==='beton'||m==='grand'?.7:m==='suspendu'?.45:1.0,pw=hw+.45;
  const N=S.map((q,i)=>{const a=S[Math.max(0,i-1)],b=S[Math.min(n-1,i+1)],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1;return[-dz/l,dx/l]});
  const P=(i,o,dy)=>[S[i].x+N[i][0]*o,S[i].y+dy,S[i].z+N[i][1]*o];
  const st=BR?STONE.brique:STONE[m==='viaduc'?'viaduc':'pierre'],wallC=C1(m==='pierre'||m==='viaduc'?st[0]:m==='beton'||m==='grand'?'#cfcac0':'#6f7a74'),underC=C1(m==='pierre'||m==='viaduc'?st[2]:m==='beton'||m==='grand'?'#b5b0a6':'#4a524e');
  if(m==='tunnel')continue;/* entrées : tunnels7.js */
  // garde-corps : au-dessus de l'eau et 2 m de culée seulement (ils ne traversent plus le quai)
  let g0=0,g1=n-1;if(sp.water&&!sp.viaduc){const mou=q=>W.h0At(q.x,q.z)<1.4;while(g0<n-2&&!mou(S[g0]))g0++;while(g1>1&&!mou(S[g1]))g1--;const a=S[g0].s-1.6,b=S[g1].s+1.6;while(g0>0&&S[g0-1].s>=a)g0--;while(g1<n-1&&S[g1+1].s<=b)g1++;if(g1-g0<2){g0=0;g1=n-1}}
  PONT.culees(g,sp,S,n,N,P,pw,g0,g1,dk);if(PONT.FAM[m]){PONT.FAM[m](g,sp,S,n,N,P,pw,g0,g1);continue}
  // tablier : faces latérales et dessous
  for(let i=g0;i<g1;i++){for(const sd of[1,-1])KIT.Q(g,P(i,sd*pw,.02),P(i+1,sd*pw,.02),P(i+1,sd*pw,-dk),P(i,sd*pw,-dk),wallC,[N[i][0]*sd,0,N[i][1]*sd]);KIT.Q(g,P(i,pw,-dk),P(i+1,pw,-dk),P(i+1,-pw,-dk),P(i,-pw,-dk),underC,[0,-1,0])}
  const rail=m==='pierre'||m==='viaduc'?C1(st[1]):m==='beton'?C1('#d8d3c8'):C1('#2f3a35');
  for(let i=g0;i<g1;i++)for(const sd of[1,-1]){const o0=sd*(hw+.1),o1=sd*pw;if(m==='pierre'||m==='viaduc'){KIT.Q(g,P(i,o0,.95),P(i+1,o0,.95),P(i+1,o1,.95),P(i,o1,.95),C1(st[0]),[0,1,0]);for(const o of[o0,o1])KIT.Q(g,P(i,o,.95),P(i+1,o,.95),P(i+1,o,0),P(i,o,0),rail,[N[i][0]*Math.sign(o),0,N[i][1]*Math.sign(o)])}
   else{KIT.Q(g,P(i,o1,1.05),P(i+1,o1,1.05),P(i+1,o1,.95),P(i,o1,.95),rail,[N[i][0]*sd,0,N[i][1]*sd]);if(i%2===0)g.box(null,S[i].x+N[i][0]*o1,S[i].y,S[i].z+N[i][1]*o1,.08,1,.08,rail)}}
  const bedAt=(x,z)=>Math.min(-1,W.hAt(x,z));
  if(m==='pierre'||m==='viaduc'){/* arches : piles dans l'eau, voûtes et tympans */const na=PONT.nba(sp,m),s0=S[0].s;
   const idx=s=>{let k=0;while(k<n-1&&S[k+1].s-s0<s)k++;return k};
   for(let a=0;a<na;a++){const sA=sp.L*a/na,sB=sp.L*(a+1)/na,ia=idx(sA),ib=Math.min(n-1,idx(sB)),pi=m==='viaduc'?1.25:1.05,rise=(sB-sA-2*pi)*(m==='viaduc'?.5:.32);
    // voûte : courbe de l'intrados de chaque côté
    const K=m==='viaduc'?10:8,arc=[];for(let k=0;k<=K;k++){const t=k/K,sv=sA+pi+(sB-sA-2*pi)*t,ii=Math.min(n-1,idx(sv)),y=S[ii].y-dk-.2-(rise*(1-Math.pow(2*t-1,2))>0?0:0);const spring=Math.max(bedAt(S[ii].x,S[ii].z),S[ii].y-dk-rise-(m==='viaduc'?Math.max(0,S[ii].y-W.hAt(S[ii].x,S[ii].z)-rise-dk):0));arc.push({ii,y:S[ii].y-dk-.1-rise*(1-Math.sqrt(Math.max(0,1-(2*t-1)*(2*t-1))))*.98,spring})}
    for(let k=0;k<K;k++){const p=arc[k],q=arc[k+1];if(p.ii===q.ii)continue;for(const sd of[1,-1]){KIT.Q(g,P(p.ii,sd*pw,-dk),P(q.ii,sd*pw,-dk),[S[q.ii].x+N[q.ii][0]*sd*pw,q.y,S[q.ii].z+N[q.ii][1]*sd*pw],[S[p.ii].x+N[p.ii][0]*sd*pw,p.y,S[p.ii].z+N[p.ii][1]*sd*pw],wallC,[N[p.ii][0]*sd,0,N[p.ii][1]*sd])}
     KIT.Q(g,[S[p.ii].x+N[p.ii][0]*pw,p.y,S[p.ii].z+N[p.ii][1]*pw],[S[q.ii].x+N[q.ii][0]*pw,q.y,S[q.ii].z+N[q.ii][1]*pw],[S[q.ii].x-N[q.ii][0]*pw,q.y,S[q.ii].z-N[q.ii][1]*pw],[S[p.ii].x-N[p.ii][0]*pw,p.y,S[p.ii].z-N[p.ii][1]*pw],underC,[0,-1,0])}
    // pile (sauf aux culées) avec avant-bec
    if(a>0){const q=S[ia],base=m==='viaduc'?W.hAt(q.x,q.z)-1:bedAt(q.x,q.z),top=q.y-dk,ang=-Math.atan2(N[ia][0],-N[ia][1]);if(top>base+.5&&!PONT.gene(q,sp.e)){g.box(M4.trs(q.x,base,q.z,ang,1,1,1),0,0,0,m==='viaduc'?2.6:2.2,top-base,pw*2+.24,wallC);g.box(M4.trs(q.x,base,q.z,ang,1,1,1),0,Math.max(.1,top-base-rise-.35),0,m==='viaduc'?3.1:2.6,.34,pw*2+.7,C1(st[0]));
     if(m!=='viaduc'){g.box(M4.trs(q.x,base,q.z,ang,1,1,1),0,0,pw+.9,1.6,Math.min(top-base,3.4-base),1.6,C1(st[1]));g.box(M4.trs(q.x,base,q.z,ang,1,1,1),0,0,-pw-.9,1.6,Math.min(top-base,3.4-base),1.6,C1(st[1]))}}}}
   // culées en pierre jusqu'au sol
   for(const i of[0,n-1]){const q=S[i],gnd=W.hAt(q.x,q.z);if(q.y-dk>gnd+.2){const ang=-Math.atan2(N[i][0],-N[i][1]);g.box(M4.trs(q.x,gnd-1,q.z,ang,1,1,1),0,0,0,3,q.y-dk-gnd+1,pw*2+.8,wallC)}}}
  else if(m==='metal'){/* poutres latérales en treillis */const H=Math.min(5,2.2+sp.L*.03),tc=C1('#4f6158');for(const sd of[1,-1]){for(let i=0;i<n-1;i++)KIT.Q(g,P(i,sd*(pw+.1),H),P(i+1,sd*(pw+.1),H),P(i+1,sd*(pw+.1),H-.3),P(i,sd*(pw+.1),H-.3),tc,[N[i][0]*sd,0,N[i][1]*sd]);
    for(let i=0;i<n-1;i+=2){const j=Math.min(n-1,i+2),a0=P(i,sd*(pw+.1),.1),b0=P(j,sd*(pw+.1),H-.2),dx=b0[0]-a0[0],dy=b0[1]-a0[1],dz=b0[2]-a0[2],L=Math.hypot(dx,dy,dz);const ux=dx/L,uy=dy/L,uz=dz/L;let px=-uz,pz=ux;const pl=Math.hypot(px,pz)||1;px/=pl;pz/=pl;const qx=uy*pz,qy=uz*px-ux*pz,qz=-uy*px;
     g.cyl(new Float32Array([px,0,pz,0,ux,uy,uz,0,qx,qy,qz,0,a0[0],a0[1],a0[2],1]),0,0,0,.1,.1,L,5,tc,false);if(i%4===0)g.box(null,a0[0],a0[1],a0[2],.22,H,.22,tc)}}
   const np=PONT.imp(sp.L/38)-1;for(let k=1;k<=np;k++){const i=Math.round(n*k/(np+1)),q=S[i],base=bedAt(q.x,q.z);if(PONT.gene(q,sp.e))continue;g.box(M4.trs(q.x,base,q.z,-Math.atan2(N[i][0],-N[i][1]),1,1,1),0,0,0,2,q.y-dk-base,pw*2,C1('#bdb3a0'))}}
  else if(m==='suspendu'){/* deux portiques, câbles porteurs et suspentes */const tc=C1('#d6ccb5'),cc=C1('#3a3f42'),TH=Math.min(16,7+sp.L*.06),tw=[Math.min(n-1,Math.round(n*.06)),Math.max(0,Math.round(n*.94))];
   for(const i of tw){const q=S[i];for(const sd of[1,-1]){const x=q.x+N[i][0]*sd*(pw+.4),z=q.z+N[i][1]*sd*(pw+.4),b=Math.min(-1,W.hAt(q.x,q.z)),h=q.y+TH-b;g.cyl(null,x,b,z,.95,.68,h,10,tc);g.cyl(null,x,b,z,1.5,1.4,Math.max(.4,q.y+.5-b),10,C1('#c4b89d'));g.ball(null,x,b+h,z,.95,C1('#e8dfca'),8)}
    for(const h of[TH-1,TH-3.4])MK.poutre(g,P(i,-(pw+.4),h),P(i,pw+.4,h),h>TH-2?1.1:.7,tc)}
   for(const sd of[1,-1])for(let i=tw[0];i<tw[1];i++){const t0=(i-tw[0])/(tw[1]-tw[0]),t1=(i+1-tw[0])/(tw[1]-tw[0]),c0=TH*(1-4*t0*(1-t0))*.92+.9,c1=TH*(1-4*t1*(1-t1))*.92+.9;const A=P(i,sd*(pw+.4),c0),B=P(i+1,sd*(pw+.4),c1);
    KIT.Q(g,A,B,[B[0],B[1]-.12,B[2]],[A[0],A[1]-.12,A[2]],cc,[N[i][0]*sd,0,N[i][1]*sd]);if(i%2===0)g.box(null,A[0],S[i].y,A[2],.05,Math.max(.1,c0-.1),.05,cc)}}
  else if(m==='grand')PONT.grand(g,sp,S,n,N,P,pw,dk);
  else{/* béton : piles fines */const np=Math.max(0,Math.round(sp.L/30)-1);for(let k=1;k<=np;k++){const i=Math.round(n*k/(np+1)),q=S[i],base=bedAt(q.x,q.z);if(PONT.gene(q,sp.e))continue;g.box(M4.trs(q.x,base,q.z,-Math.atan2(N[i][0],-N[i][1]),1,1,1),0,0,0,1.4,q.y-dk-base,pw*1.6,C1('#c9c3b6'))}}}
 yield;if(PONT.mesh)E.update(PONT.mesh,g);else PONT.mesh=E.mesh(g,true);PONT.tri=g.i.length/3};
})();
/* contrôle : points de route au-dessus de l'eau qui ne sont pas sur un pont */
PONT.check=function(){let n=0,wetRoad=0,onBridge=0;const ex=[];for(const e of RD.edges){if(e.dead||!e.on||e.cut||!e.pts)continue;for(let i=1;i<e.pts.length;i++){const a=e.pts[i-1],b=e.pts[i],L=Math.hypot(b.x-a.x,b.z-a.z),m=Math.max(1,Math.ceil(L/2));
 for(let k=0;k<=m;k++){const x=a.x+(b.x-a.x)*k/m,z=a.z+(b.z-a.z)*k/m;n++;if(W.h0At(x,z)>=.5)continue;if(PONT.deckAt(x,z)!=null){onBridge++;continue}wetRoad++;if(ex.length<6)ex.push([x|0,z|0,e.kind])}}}
 return{points:n,sur_pont:onBridge,rue_dans_eau:wetRoad,ex}};
