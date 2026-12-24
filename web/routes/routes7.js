/* ROUTES (refonte, phase 4) — nouvelles parties (W.gv >= 7).
   1) Réseau hiérarchisé et logique : nationales sur les tracés historiques, puis départementales, puis chemins.
      Une nouvelle route rejoint le réseau existant en T (à angle franc) au lieu de le doubler en parallèle.
   2) Une seule hauteur : chaque route a un profil en long lissé, à pente limitée, gravé dans le terrain avec ses talus ;
      la chaussée est ensuite posée exactement sur le terrain (mêmes triangles), à 6 cm au-dessus.
   3) Contrôles : chaque ville reliée, aucun morceau de route isolé. */
'use strict';
const R7={};
/* nationales historiques : suites de villes (seules celles présentes sur la carte comptent) */
R7.NAT=[
 ['Paris','Boulogne-Billancourt','Saint-Germain-en-Laye','Mantes-la-Jolie','Vernon','Évreux','Lisieux','Caen','Bayeux'],          // N13
 ['Paris','Saint-Denis','Pontoise','Gisors','Rouen','Le Havre'],                                                                    // N14 et N15
 ['Rouen','Dieppe'],['Le Havre','Étretat','Fécamp','Dieppe'],['Rouen','Jumièges','Le Havre'],['Lisieux','Deauville','Honfleur','Le Havre'],['Rouen','Évreux'],['Caen','Cabourg','Deauville'],
 ['Paris','Vincennes','Meaux','Épernay','Châlons-en-Champagne','Sainte-Menehould'],['Paris','Meaux','Reims'],['Reims','Épernay'],['Reims','Châlons-en-Champagne'],                       // N3, N31, N44
 ['Paris','Versailles','Rambouillet'],['Paris','Melun','Fontainebleau','Moret-sur-Loing'],['Paris','Étampes'],['Fontainebleau','Auxerre','Avallon','Semur-en-Auxois','Dijon'],          // N10, N6
 ['Dijon','Beaune','Mâcon','Lyon'],['Auxerre','Vézelay','Avallon'],['Lyon','Vienne','Tournon-sur-Rhône','Valence','Montélimar','Orange','Avignon'],                                // N74, N7
 ['Avignon','Cavaillon','Salon-de-Provence','Aix-en-Provence','Marseille'],['Avignon','Arles','Les Saintes-Maries-de-la-Mer'],['Arles','Salon-de-Provence'],['Marseille','Cassis','La Ciotat','Toulon','Hyères'],
 ['Aix-en-Provence','Draguignan','Fréjus','Cannes'],['Nice','Èze','Monaco'],['Toulon','Saint-Tropez','Fréjus','Saint-Raphaël','Cannes'], // N7 et N98
 ['Cannes','Grasse','Castellane','Digne-les-Bains','Sisteron','Gap','Embrun','Briançon'],['Nice','Puget-Théniers','Entrevaux','Annot','Digne-les-Bains'],['Nice','Sospel','Breil-sur-Roya','Saorge','Tende'],      // route Napoléon, N202, N204
 ['Avignon','Gordes','Manosque','Sisteron'],['Aix-en-Provence','Manosque'],['Gap','Barcelonnette'],['Nice','Utelle','Lantosque','Saint-Martin-Vésubie'],['Lyon','Le Puy-en-Velay'],['Valence','Le Puy-en-Velay']];
R7.HW={1:3.6,2:3.1,3:2.4};
/* demi-largeur de chaussée d'une route (les rues gardent leurs valeurs) */
/* un axe devenu autoroute (1960 : Paris-Lyon-Marseille ; 1975 : Normandie, Champagne, Côte d'Azur) a deux fois deux voies */
const RDauto=e=>e&&e.auto&&W.genT&&typeof year==='function'&&year()>=e.auto;
function RDhw(e,def){if(RDauto(e))return 6+(def-3.1);return e&&e.kind==='route'&&e.rank?R7.HW[e.rank]+(def-3.1):def}

R7.net=function(RDo,node,edge){const T=W.towns,MW=WD.MW,MD=WD.MD,CS=75,GW=Math.ceil(MW/CS),GH=Math.ceil(MD/CS),N=GW*GH;
 /* coût du terrain : pente, eau (pont), mer interdite, monuments et industries interdits */
 const cost=new Float32Array(N),SG=C7.grid;
 for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const x=i*CS+CS/2,z=j*CS+CS/2,h=W.h0At(x,z),k=j*GW+i;const sl=Math.min(1.2,W.slope(x,z));let c=Math.min(40,1+sl*12+Math.pow(sl*3,2));
  if(h<.5){c=SG&&C7.bil(SG.SEA,x,z)<30?1e9:c+38}
  if(i<2||j<2||i>GW-3||j>GH-3)c=1e9;cost[k]=c}
 for(const d of W.inds){const i0=Math.floor((d.x-90)/CS),i1=Math.floor((d.x+90)/CS),j0=Math.floor((d.z-90)/CS),j1=Math.floor((d.z+90)/CS);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(i>=0&&j>=0&&i<GW&&j<GH)cost[j*GW+i]=1e9}
 for(const t of T){const R=t.Rs*.8,i0=Math.floor((t.x-R)/CS),i1=Math.floor((t.x+R)/CS),j0=Math.floor((t.z-R)/CS),j1=Math.floor((t.z+R)/CS);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(i>=0&&j>=0&&i<GW&&j<GH&&cost[j*GW+i]<1e9)cost[j*GW+i]+=6}
 const HC=new Float32Array(N);for(let j=0;j<GH;j++)for(let i=0;i<GW;i++)HC[j*GW+i]=W.h0At(i*CS+CS/2,j*CS+CS/2);
 const occ=new Int32Array(N).fill(-1);/* case → arête de route déjà tracée */
 const mark=e=>{for(const q of e.pts){const i=Math.floor(q.x/CS),j=Math.floor(q.z/CS);if(i>=0&&j>=0&&i<GW&&j<GH)occ[j*GW+i]=e.id}};
 const NB=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1],[2,1],[2,-1],[-2,1],[-2,-1],[1,2],[1,-2],[-1,2],[-1,-2]].map(([a,b])=>[a,b,Math.hypot(a,b)]);
 const NX_=new Int32Array(NB.map(b=>b[0])),NZ_=new Int32Array(NB.map(b=>b[1])),NL_=new Float64Array(NB.map(b=>b[2])),NC_=NL_.map(l=>l*CS);let HF=new Float64Array(65536),HI=new Float64Array(65536),hn=0;const gArr=new Float32Array(N),fr=new Int32Array(N),stamp=new Int32Array(N);let run=0;
 const astar=(sx,sz,tx,tz,reuse,lim=220000,hwt=1.6,soft)=>{run++;const si=Math.floor(sz/CS)*GW+Math.floor(sx/CS),ti=Math.floor(tz/CS)*GW+Math.floor(tx/CS),tX=ti%GW,tZ=(ti/GW)|0,sX=si%GW,sZ=(si/GW)|0,elim=Math.hypot(sX-tX,sZ-tZ)*1.45+24;hn=0;
  const push=(f,i)=>{if(hn===HF.length){const a=new Float64Array(hn*2),b=new Float64Array(hn*2);a.set(HF);b.set(HI);HF=a;HI=b}let k=hn++;while(k>0){const p=(k-1)>>1;if(HF[p]<=f)break;HF[k]=HF[p];HI[k]=HI[p];k=p}HF[k]=f;HI[k]=i};
  const pop=()=>{const i=HI[0];hn--;if(hn>0){HF[0]=HI[hn];HI[0]=HF[hn];const n=hn;let k=0;for(;;){const a=2*k+1,b=a+1;let m=k;if(a<n&&HF[a]<HF[m])m=a;if(b<n&&HF[b]<HF[m])m=b;if(m===k)break;const x=HF[m],y=HI[m];HF[m]=HF[k];HI[m]=HI[k];HF[k]=x;HI[k]=y;k=m}}return i};
  const G=i=>stamp[i]===run?gArr[i]:1e30;stamp[si]=run;gArr[si]=0;fr[si]=-1;push(0,si);let it=0;
  while(hn&&it++<lim){const i=pop();if(i===ti)break;const x=i%GW,z=(i/GW)|0,gi=gArr[i];if(!soft&&Math.sqrt((x-sX)*(x-sX)+(z-sZ)*(z-sZ))+Math.sqrt((x-tX)*(x-tX)+(z-tZ)*(z-tZ))>elim)continue;/* une route ne fait pas de détour déraisonnable */
   const ci=cost[i],hi=HC[i];for(let nb=0;nb<16;nb++){const dx=NX_[nb],dz=NZ_[nb],L=NL_[nb],nx=x+dx,nz=z+dz;if(nx<0||nz<0||nx>=GW||nz>=GH)continue;const ni=nz*GW+nx;let c=cost[ni];if(c>=1e9&&ni!==ti){if(!soft)continue;c=SG&&C7.bil(SG.SEA,nx*CS+CS/2,nz*CS+CS/2)<30?1e9:60;if(c>=1e9)continue}if(reuse&&occ[ni]>=0)c=Math.max(.45,c*.45);
    /* pente le long du trajet : les routes montent en biais (lacets) plutôt que tout droit */const dh=Math.abs(HC[ni]-hi)/NC_[nb];
    const q14=dh*dh*140,ng=gi+L*(c+ci)/2*(1+(q14<14?q14:14));if(ng<(stamp[ni]===run?gArr[ni]:1e30)){stamp[ni]=run;gArr[ni]=ng;fr[ni]=i;push(ng+Math.sqrt((nx-tX)*(nx-tX)+(nz-tZ)*(nz-tZ))*hwt,ni)}}}
  R7.exp=(R7.exp||0)+it;R7.calls=(R7.calls||0)+1;if(stamp[ti]!==run){R7.fail=(R7.fail||0)+1;return null}const out=[];let k=ti,g=0;while(k>=0&&g++<100000){out.push(k);if(k===si)break;k=fr[k]}out.reverse();return out};
 const cellP=k=>({x:(k%GW)*CS+CS/2,z:((k/GW)|0)*CS+CS/2});
 const smooth=p=>{for(let it=0;it<3;it++){const q=[p[0]];for(let k=0;k<p.length-1;k++){const A=p[k],B=p[k+1];q.push({x:A.x*.75+B.x*.25,z:A.z*.75+B.z*.25},{x:A.x*.25+B.x*.75,z:A.z*.25+B.z*.75})}q.push(p[p.length-1]);p=q}
  const rs=[p[0]];let acc=0;for(let k=1;k<p.length;k++){acc+=Math.hypot(p[k].x-p[k-1].x,p[k].z-p[k-1].z);if(acc>=8||k===p.length-1){rs.push(p[k]);acc=0}}return rs};
 /* coupe une route existante au point i : carrefour en T */
 const split=(e,i)=>{i=Math.max(1,Math.min(e.pts.length-2,i));const n=node(e.pts[i].x,e.pts[i].z,null),A=RDo.nodes[e.a],B=RDo.nodes[e.b];
  const e1=edge(A,n,e.pts.slice(0,i+1),'route'),e2=edge(n,B,e.pts.slice(i),'route');e1.rank=e2.rank=e.rank;e.dead=true;A.e=A.e.filter(id=>id!==e.id);B.e=B.e.filter(id=>id!==e.id);mark(e1);mark(e2);return n};
 const endNode=(t,o)=>{let best=null,bd=1e9;if(!t.rn)return null;for(const n of t.rn.values()){if(n.dead)continue;const dc=Math.hypot(n.x-t.x,n.z-t.z);if(dc<t.Rs*.5)continue;const d=Math.hypot(n.x-o.x,n.z-o.z);if(d<bd){bd=d;best=n}}return best};
 const made=new Set(),key=(a,b)=>a<b?a+'|'+b:b+'|'+a;
 /* relie deux villes ; avec reuse, la route se raccorde en T au réseau déjà tracé */
 const link=(a,b,rank,reuse)=>{const k=key(a.ti,b.ti);if(made.has(k)||!a.rn||!b.rn)return false;const na=endNode(a,b),nb=endNode(b,a);if(!na||!nb)return false;
  /* estimation calée sur le terrain traversé : en montagne une case coûte bien plus qu'en plaine */let cs=0;for(let q=0;q<=24;q++){const x=na.x+(nb.x-na.x)*q/24,z=na.z+(nb.z-na.z)*q/24,i=Math.max(0,Math.min(GW-1,Math.floor(x/CS))),j=Math.max(0,Math.min(GH-1,Math.floor(z/CS)));cs+=Math.min(40,cost[j*GW+i])}const hw0=Math.max(1.6,cs/25*.9);
  let path=astar(na.x,na.z,nb.x,nb.z,reuse,220000,hw0);if(!path)(R7.failed=R7.failed||[]).push(a.name+'>'+b.name);path=path||astar(na.x,na.z,nb.x,nb.z,reuse,400000,hw0*1.6+1,true);R7.nA=(R7.nA||0)+1;if(!path)return false;made.add(k);
  // découpe le chemin en morceaux hors réseau ; chaque morceau part d'une ville ou d'un carrefour en T
  const pieces=[];let cur=[];for(let q=0;q<path.length;q++){const on=reuse&&q>2&&q<path.length-3&&occ[path[q]]>=0;if(!on)cur.push(q);else{if(cur.length){pieces.push([cur,q]);cur=[]}}}if(cur.length)pieces.push([cur,-1]);
  for(const[ids,hit]of pieces){if(ids.length<2&&hit<0)continue;const first=ids[0],last=ids[ids.length-1];
   if(first>0&&hit>=0){const e1=occ[path[first-1]],e2=occ[path[hit]];const c1=cellP(path[first-1]),c2=cellP(path[hit]);if(ids.length<5||e1===e2||Math.hypot(c1.x-c2.x,c1.z-c2.z)<400)continue}let A=first===0?na:null,B=last===path.length-1?nb:null;let pts=ids.map(q=>cellP(path[q]));
   const joinAt=(cellIdx,toward)=>{const e=RDo.edges[occ[path[cellIdx]]];if(!e||e.dead)return null;const c=cellP(path[cellIdx]);let bi=1,bd=1e9;for(let i=1;i<e.pts.length-1;i++){const d=Math.hypot(e.pts[i].x-c.x,e.pts[i].z-c.z);if(d<bd){bd=d;bi=i}}if(e.pts.length<3)return null;
    const J=e.pts[bi],P0=e.pts[Math.max(0,bi-1)],P1=e.pts[Math.min(e.pts.length-1,bi+1)];let tx=P1.x-P0.x,tz=P1.z-P0.z;const L=Math.hypot(tx,tz)||1;tx/=L;tz/=L;let nx=-tz,nz=tx;if((toward.x-J.x)*nx+(toward.z-J.z)*nz<0){nx=-nx;nz=-nz}
    return{n:split(e,bi),app:{x:J.x+nx*45,z:J.z+nz*45}}};
   if(!A&&first>0){const j=joinAt(first-1,pts[Math.min(pts.length-1,2)]);if(!j)continue;A=j.n;pts=[{x:A.x,z:A.z},j.app,...pts.slice(1)]}
   if(!B&&hit>=0){const j=joinAt(hit,pts[Math.max(0,pts.length-3)]);if(!j)continue;B=j.n;pts=[...pts.slice(0,-1),j.app,{x:B.x,z:B.z}]}
   if(!A||!B||A===B)continue;pts[0]={x:A.x,z:A.z};pts[pts.length-1]={x:B.x,z:B.z};const sp=smooth(pts);if(sp.length<2)continue;const e=edge(A,B,sp,'route');e.rank=rank;mark(e)}
  return true};
 const byName=new Map(T.map(t=>[t.name,t]));
 /* reliées par la route du bord de mer : pas de seconde route parallèle */if(typeof RIV12!=='undefined'&&RIV12.P.length){const L=T.filter(t=>t.coast&&t.x>21000&&t.x<28000&&t.z>17900);for(const a of L)for(const b of L)if(a!==b)made.add(key(a.ti,b.ti))}
 // 1) nationales, dans l'ordre des grandes routes historiques (elles se partagent les troncs communs)
 for(const L of R7.NAT){const S=L.map(n=>byName.get(n)).filter(Boolean);for(let i=0;i<S.length-1;i++)link(S[i],S[i+1],1,true)}
 // 2) départementales : chaque ville d'au moins 2 000 habitants vers ses deux plus proches voisines du même rang ou plus
 const big=T.filter(t=>t.tier<=2);for(const a of big){const nb=big.filter(b=>b!==a).map(b=>[b,Math.hypot(a.x-b.x,a.z-b.z)]).sort((p,q)=>p[1]-q[1]).slice(0,2);for(const[b,d]of nb)if(d<9000)link(a,b,2,true)}
 // 3) chemins : arbre couvrant des villages (chaque village vers le plus proche déjà relié), plus un second voisin proche
 const inT=new Set(big.map(t=>t.ti));const rest=T.filter(t=>!inT.has(t.ti));rest.sort((a,b)=>{const da=Math.min(...big.map(o=>Math.hypot(o.x-a.x,o.z-a.z))),db=Math.min(...big.map(o=>Math.hypot(o.x-b.x,o.z-b.z)));return da-db});
 for(const a of rest){let best=null,bd=1e9;for(const b of T){if(b===a||!inT.has(b.ti))continue;const d=Math.hypot(a.x-b.x,a.z-b.z);if(d<bd){bd=d;best=b}}if(best)link(a,best,best.tier<=2?2:3,true);inT.add(a.ti)}
 for(const a of rest){const nb=T.filter(b=>b!==a).map(b=>[b,Math.hypot(a.x-b.x,a.z-b.z)]).sort((p,q)=>p[1]-q[1]);const b=nb[1];if(b&&b[1]<2600)link(a,b[0],3,true)}
 // garantie : toute ville encore isolée est raccordée à la ville reliée la plus proche
 const comp=()=>{const seen=new Set(),P=T[0];let st=null;for(const n of P.rn.values())if(!n.dead){st=n.id;break}const Q=[st];seen.add(st);while(Q.length){const u=Q.pop();for(const id of RDo.nodes[u].e){const e=RDo.edges[id];if(e.dead)continue;const o=e.a===u?e.b:e.a;if(!seen.has(o)){seen.add(o);Q.push(o)}}}return seen};
 for(let pass=0;pass<3;pass++){const seen=comp(),lone=T.filter(t=>t.rn&&![...t.rn.values()].some(n=>seen.has(n.id)));if(!lone.length)break;
  for(const a of lone){const ok=T.filter(b=>b!==a&&b.rn&&[...b.rn.values()].some(n=>seen.has(n.id))).sort((p,q)=>Math.hypot(p.x-a.x,p.z-a.z)-Math.hypot(q.x-a.x,q.z-a.z));for(const b of ok.slice(0,3).filter(b=>Math.hypot(b.x-a.x,b.z-a.z)<12000)){made.delete(key(a.ti,b.ti));if(link(a,b,a.tier<=2?2:3,false))break}}}
 R7.stats={pairs:made.size}};

/* ---------- contrôles : villes reliées, morceaux isolés supprimés ---------- */
R7.check=function(){const nodes=RD.nodes,edges=RD.edges,seen=new Set(),P=W.towns[0];if(!P||!P.rn)return;let start=null;for(const n of P.rn.values())if(!n.dead){start=n.id;break}if(start==null)return;
 const Q=[start];seen.add(start);while(Q.length){const u=Q.pop();for(const id of nodes[u].e){const e=edges[id];if(e.dead)continue;const o=e.a===u?e.b:e.a;if(!seen.has(o)){seen.add(o);Q.push(o)}}}
 let cut=0;for(const e of edges){if(e.dead||e.kind!=='route')continue;if(!seen.has(e.a)){e.dead=true;cut++}}
 for(const n of nodes)n.e=n.e.filter(id=>!edges[id].dead);
 R7.stats.isolated=cut;R7.stats.unlinked=W.towns.filter(t=>t.rn&&![...t.rn.values()].some(n=>seen.has(n.id))).map(t=>t.name)};

/* profil en long d'une route : échantillons tous les 4 m, lissage, raccord aux carrefours, pente limitée, déblai et remblai limités */
R7.profile=function(e,hN,isR){
  // échantillons tous les 4 m
  const S=[];for(let i=1;i<e.pts.length;i++){const a=e.pts[i-1],b=e.pts[i],L=Math.hypot(b.x-a.x,b.z-a.z),n=Math.max(1,Math.ceil(L/4));for(let k=(i===1?0:1);k<=n;k++){const x=a.x+(b.x-a.x)*k/n,z=a.z+(b.z-a.z)*k/n,h=W.h0At(x,z);S.push({x,z,h,w:h<.4})}}
  if(S.length<2)return null;let c=0;S.forEach((q,i)=>{if(i)c+=Math.hypot(q.x-S[i-1].x,q.z-S[i-1].z);q.s=c});const Ltot=c;
  // lissage (fenêtre de 40 m en ville, 90 m sur les routes), sans tenir compte de l'eau (ponts)
  const win=isR?90:40,Y=S.map(q=>q.w?null:q.h);for(let i=0;i<S.length;i++){let s=0,n=0;for(let j=i;j>=0&&S[i].s-S[j].s<=win/2;j--)if(Y[j]!=null){s+=Y[j];n++}for(let j=i+1;j<S.length&&S[j].s-S[i].s<=win/2;j++)if(Y[j]!=null){s+=Y[j];n++}S[i].y=n?s/n:Math.max(.6,S[i].h)}
  // extrémités calées sur les carrefours, raccord doux sur 25 m
  const ya=hN.get(e.a)??S[0].y,yb=hN.get(e.b)??S[S.length-1].y;for(const q of S){const fa=1-sstep(0,25,q.s),fb=1-sstep(0,25,Ltot-q.s);q.y=q.y*(1-fa)+ya*fa;q.y=q.y*(1-fb)+yb*fb}
  // pente maximale (8 % routes, 11 % rues), dans les deux sens
  const gm=isR?.08:.11;for(let p=0;p<2;p++){for(let i=1;i<S.length;i++){const d=S[i].s-S[i-1].s;S[i].y=Math.min(Math.max(S[i].y,S[i-1].y-gm*d),S[i-1].y+gm*d)}for(let i=S.length-2;i>=0;i--){const d=S[i+1].s-S[i].s;S[i].y=Math.min(Math.max(S[i].y,S[i+1].y-gm*d),S[i+1].y+gm*d)}}
  // jamais plus de 6 m de déblai ou de remblai : au-delà, la route suit le relief (plus raide), comme une vraie route de montagne
  {const sm=S.map((q,i)=>{if(q.w)return null;let s2=0,n2=0;for(let j=i;j>=0&&q.s-S[j].s<=12;j--)if(!S[j].w){s2+=S[j].h;n2++}for(let j=i+1;j<S.length&&S[j].s-q.s<=12;j++)if(!S[j].w){s2+=S[j].h;n2++}return n2?s2/n2:q.h});
   /* viaduc : un remblai de plus de 8 m sur au moins 30 m devient un ouvrage (pas de mur de terre) */
   if(isR){for(let i=0;i<S.length;i++){if(sm[i]==null||S[i].y-sm[i]<8)continue;let j=i;while(j+1<S.length&&sm[j+1]!=null&&S[j+1].y-sm[j+1]>=8)j++;if(S[j].s-S[i].s>=30&&i>0&&j<S.length-1)for(let k=i;k<=j;k++)S[k].v=1;i=j}}
   /* tunnel : un déblai de plus de 9 m sur au moins 50 m passe sous la montagne au lieu de l'éventrer */
   if(isR&&(e.rank||3)<=2){for(let i=0;i<S.length;i++){if(sm[i]==null||sm[i]-S[i].y<10)continue;let j=i;while(j+1<S.length&&sm[j+1]!=null&&sm[j+1]-S[j+1].y>=7)j++;if(S[j].s-S[i].s>=95&&S[j].s-S[i].s<=700&&i>2&&j<S.length-3)for(let k=i;k<=j;k++)S[k].u=1;i=j}}
   for(let i=0;i<S.length;i++)if(sm[i]!=null&&!S[i].v&&!S[i].u)S[i].y=Math.min(sm[i]+6,Math.max(sm[i]-6,S[i].y));
   for(let p=0;p<2;p++)for(let i=1;i<S.length-1;i++)if(!S[i].v&&!S[i].u)S[i].y=(S[i-1].y+S[i].y*2+S[i+1].y)/4}
  return S};
/* ---------- profil en long et terrain gravé sous chaque route ---------- */
R7.imprint=function(){const G=WD.G,NX=WD.NX,NZ=WD.NZ,H0=W.H0,Hh=W.Hh,t0=performance.now();
 const ORIG=Float32Array.from(H0);/* le profil se calcule sur le terrain naturel */
 const hN=new Map();for(const n of RD.nodes){if(!n.e.length)continue;let s=0,c=0;for(let a=0;a<8;a++)for(const r of[0,6,12]){const h=W.h0At(n.x+Math.cos(a*.785)*r,n.z+Math.sin(a*.785)*r);if(h>.3){s+=h;c++}}hN.set(n.id,c?s/c:Math.max(.6,W.h0At(n.x,n.z)))}
 const SUM=new Float32Array(NX*NZ),WT=new Float32Array(NX*NZ),TW=new Float32Array(NX*NZ),TY=new Float32Array(NX*NZ);
 for(const e of RD.edges){if(e.dead||!e.pts||e.pts.length<2)continue;const isR=e.kind==='route',hw=isR?(R7.HW[e.rank]||3.1)+1.2:(e.av?7.6:5);
  const S=R7.profile(e,hN,isR);if(!S)continue;const Ltot=S[S.length-1].s;
  e.prof=S;
  // gravure : plateforme pleine sur la chaussée et les accotements, talus de part et d'autre
  const core0=hw+18,tal0=isR?24:12;let core=core0,tal=tal0,RR=core+tal;const TU=S.filter(q=>q.u).map(q=>q.s);
  for(let i=1;i<S.length;i++){const a=S[i-1],b=S[i];if((a.w||a.v||a.u)&&(b.w||b.v||b.u))continue;if(TU.length){/* devant un tunnel : tranchée étroite, la montagne reste au-dessus de l'entrée */let m=1e9;for(const u of TU)m=Math.min(m,Math.abs(u-b.s));const pr=m<34;core=pr?hw+9:core0;tal=pr?9:tal0;RR=core+tal}{/* à flanc de colline : plateforme étroite et talus court, pour que deux lacets voisins ne se mangent pas */const lx=b.x-a.x,lz=b.z-a.z,l=Math.hypot(lx,lz)||1,ux=-lz/l*22,uz=lx/l*22,q=(x,z)=>{const k=Math.max(0,Math.min(NZ-1,Math.round(z/G)))*NX+Math.max(0,Math.min(NX-1,Math.round(x/G)));return ORIG[k]},de=Math.abs(q(a.x+ux,a.z+uz)-q(a.x-ux,a.z-uz))/44;if(de>.13&&core>hw+9.5){core=isR?hw+9:hw+13;tal=isR?9:8;RR=core+tal}else if(!TU.length){core=core0;tal=tal0;RR=core+tal}}const x0=Math.max(0,Math.floor((Math.min(a.x,b.x)-RR)/G)),x1=Math.min(NX-1,Math.ceil((Math.max(a.x,b.x)+RR)/G)),z0=Math.max(0,Math.floor((Math.min(a.z,b.z)-RR)/G)),z1=Math.min(NZ-1,Math.ceil((Math.max(a.z,b.z)+RR)/G));
   const dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz||1,ax=a.x,az=a.z,R2=RR*RR*(1+1e-9);
   for(let j=z0;j<=z1;j++)for(let ii=x0;ii<=x1;ii++){const x=ii*G,z=j*G;let t=((x-ax)*dx+(z-az)*dz)/l2;t=t<0?0:t>1?1:t;const ex=x-ax-dx*t,ez=z-az-dz*t,d2=ex*ex+ez*ez;if(d2>R2)continue;const d=Math.sqrt(d2);if(d>RR)continue;const k=j*NX+ii;if(ORIG[k]<.3)continue;
    const y=a.y+(b.y-a.y)*t;if(d<=core){const wc=1/Math.pow(1+d*.5,3);SUM[k]+=y*wc;WT[k]+=wc}else{const w=Math.pow(1-(d-core)/tal,1.5);if(w>TW[k]){TW[k]=w;TY[k]=y}}}}}
 // application : plateforme = moyenne pondérée des profils ; talus = mélange avec le terrain naturel
 let n=0;for(let k=0;k<SUM.length;k++){let v;if(WT[k]>0)v=SUM[k]/WT[k];else if(TW[k]>0)v=ORIG[k]*(1-TW[k])+TY[k]*TW[k];else continue;H0[k]=v;Hh[k]=v;n++}
 /* les profils en long ne servent plus qu’aux ouvrages : on libère les autres (70 Mo) */setTimeout(()=>{for(const e of RD.edges)if(e.prof&&!e.prof.some(q=>q.v||q.u||q.w))e.prof=null},0);R7.stats.imprintMs=Math.round(performance.now()-t0);R7.stats.cells=n};

/* ---------- audit : un point par mètre sur toutes les routes ---------- */
R7.audit=function(){/* reproduit la chaussée dessinée : morceaux de 3 m au plus, chaque bord à sa propre hauteur */let n=0,under=0,far=0,max=0,wet=0;const bad=[];
 for(const e of RD.edges){if(e.dead||!e.on||e.cut||!e.pts)continue;const hw=e.kind==='route'?RDhw(e,3.1):e.av?5.4:3.6;
  for(let i=1;i<e.pts.length;i++){const a=e.pts[i-1],b=e.pts[i],L=Math.hypot(b.x-a.x,b.z-a.z)||1,K=RDpieces(RD,a,b,L),nx=-(b.z-a.z)/L,nz=(b.x-a.x)/L;
   for(let k=0;k<K;k++)for(const o of[0,-hw*.95,hw*.95]){const p0={x:a.x+(b.x-a.x)*k/K+nx*o,z:a.z+(b.z-a.z)*k/K+nz*o},p1={x:a.x+(b.x-a.x)*(k+1)/K+nx*o,z:a.z+(b.z-a.z)*(k+1)/K+nz*o};
    const y0=RD.y(p0.x,p0.z)+.04,y1=RD.y(p1.x,p1.z)+.04,m=Math.max(1,Math.round(Math.hypot(p1.x-p0.x,p1.z-p0.z)));
    for(let q=0;q<m;q++){const f=(q+.5)/m,x=p0.x+(p1.x-p0.x)*f,z=p0.z+(p1.z-p0.z)*f;if(W.h0At(x,z)<.5||W.h0At(p0.x,p0.z)<.5||W.h0At(p1.x,p1.z)<.5||(typeof PONT!=='undefined'&&(PONT.deckAt(p0.x,p0.z)!=null||PONT.deckAt(p1.x,p1.z)!=null))){wet++;continue}const d=y0+(y1-y0)*f-W.hAt(x,z);n++;
     if(d<0){under++;if(bad.length<8)bad.push([x|0,z|0,+d.toFixed(2),e.kind])}else if(d>.3){far++;if(bad.length<8)bad.push([x|0,z|0,+d.toFixed(2),e.kind])}max=Math.max(max,Math.abs(d))}}}}
 return{points:n,sous_le_terrain:under,ecart_sup_30cm:far,max:+max.toFixed(2),ponts_exclus:wet,ex:bad}};
/* angles de carrefour hors ville et chemins isolés */
R7.junctions=function(){let n=0,sharp=0;const ex=[];for(const nd of RD.nodes){const E=nd.e.map(id=>RD.edges[id]).filter(e=>e&&!e.dead&&e.kind==='route');if(E.length<2||nd.town)continue;const dirs=E.map(e=>{const P=e.a===nd.id?e.pts:e.pts.slice().reverse();const q=P[Math.min(P.length-1,1)];return Math.atan2(q.z-nd.z,q.x-nd.x)});
  dirs.sort((a,b)=>a-b);n++;let mn=1e9;for(let i=0;i<dirs.length;i++){const d=((dirs[(i+1)%dirs.length]-dirs[i])+Math.PI*4)%(Math.PI*2);mn=Math.min(mn,d)}if(mn<Math.PI/3){sharp++;if(ex.length<5)ex.push([nd.x|0,nd.z|0,Math.round(mn*57.3)])}}
 return{carrefours:n,aigus:sharp,ex}};
/* diagnostic de l'audit : où sont les points hors tolérance */
R7.diag=function(){const H={};const add=(k)=>H[k]=(H[k]||0)+1;const nodeNear=(x,z)=>RD.nodes.some(n=>n.e.length&&Math.abs(n.x-x)<14&&Math.abs(n.z-z)<14&&Math.hypot(n.x-x,n.z-z)<14);
 let s=0;for(const e of RD.edges){if(e.dead||!e.on||e.cut||!e.pts)continue;const hw=e.kind==='route'?RDhw(e,3.1):e.av?5.4:3.6;
  for(let i=1;i<e.pts.length;i++){const a=e.pts[i-1],b=e.pts[i],L=Math.hypot(b.x-a.x,b.z-a.z)||1,m=Math.max(1,Math.ceil(L)),ya=RD.y(a.x,a.z)+.04,yb=RD.y(b.x,b.z)+.04,nx=-(b.z-a.z)/L,nz=(b.x-a.x)/L;
   for(let k=0;k<m;k+=2){const t=k/m;for(const o of[0,-hw*.92,hw*.92]){const x=a.x+(b.x-a.x)*t+nx*o,z=a.z+(b.z-a.z)*t+nz*o;if(W.h0At(a.x,a.z)<.5||W.h0At(b.x,b.z)<.5)continue;const d=ya+(yb-ya)*t-W.hAt(x,z);if(d>=0&&d<=.3)continue;
    if((s++)%7)continue;const wet=[0,1,2,3,4,5,6,7].some(q=>W.h0At(x+Math.cos(q*.785)*25,z+Math.sin(q*.785)*25)<.5);const mag=d<0?(d<-1?'<-1':d<-.3?'-1..-.3':'-.3..0'):(d>2?'>2':'.3..2');
    add(e.kind+(o?'_bord':'_axe')+' '+mag+(wet?' eau':'')+(nodeNear(x,z)?' carrefour':'')+(RD.bgrid&&false?'':''))}}}}
 return Object.entries(H).sort((a,b)=>b[1]-a[1]).slice(0,18)};

/* contrôle : emplacements de bâtiments (non bloqués) qui empiètent sur une chaussée */
R7.slotsOnRoad=function(){const G=new Map(),gk=(x,z)=>Math.floor(x/40)*100000+Math.floor(z/40);for(const e of RD.edges){if(e.dead||!e.on||e.cut)continue;const hw=e.kind==='route'?RDhw(e,3.1):e.av?5.4:3.6;for(let i=1;i<e.pts.length;i++){const a=e.pts[i-1],b=e.pts[i];for(const q of[a,b]){const k=gk(q.x,q.z);let L=G.get(k);if(!L)G.set(k,L=[]);L.push([a,b,hw])}}}
 const sd=(px,pz,a,b)=>{const dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((px-a.x)*dx+(pz-a.z)*dz)/l));return Math.hypot(px-a.x-dx*t,pz-a.z-dz*t)};let n=0,bad=0;const ex=[];
 for(const t of W.towns){const N=townCount(t);for(let k=0;k<N;k++){if(t.blocked.has(k))continue;const S=t.slots[k];n++;const poly=slotPoly(S,.5);const pts=[[S.x,S.z],...poly];let hit=false;const gi=Math.floor(S.x/40),gj=Math.floor(S.z/40);
  for(let i=gi-1;i<=gi+1&&!hit;i++)for(let j=gj-1;j<=gj+1&&!hit;j++){const L=G.get(i*100000+j);if(L)for(const[a,b,hw]of L){if(pts.some(p=>sd(p[0],p[1],a,b)<hw-.3)){hit=true;break}}}if(hit){bad++;if(ex.length<5)ex.push([t.name,S.x|0,S.z|0])}}}return{batiments:n,sur_la_chaussee:bad,ex}};
R7.cuts=function(){let n=0,c15=0,f15=0,mx=0;for(const e of RD.edges){if(e.dead||!e.prof)continue;for(const q of e.prof){if(q.w)continue;const d=q.y-q.h;n++;if(d<-15)c15++;if(d>15)f15++;mx=Math.max(mx,Math.abs(d))}}return{points:n,deblai_sup_15m:c15,remblai_sup_15m:f15,max:+mx.toFixed(1)}};

R7.where=function(){const C={};const add=k=>C[k]=(C[k]||0)+1;for(const e of RD.edges){if(e.dead||!e.on||e.cut||!e.pts)continue;const hw=e.kind==='route'?RDhw(e,3.1):e.av?5.4:3.6;
 for(let i=1;i<e.pts.length;i++){const a=e.pts[i-1],b=e.pts[i],L=Math.hypot(b.x-a.x,b.z-a.z)||1,K=RDpieces(RD,a,b,L),nx=-(b.z-a.z)/L,nz=(b.x-a.x)/L;
  for(let k=0;k<K;k++)for(const o of[0,-hw*.95,hw*.95]){const p0={x:a.x+(b.x-a.x)*k/K+nx*o,z:a.z+(b.z-a.z)*k/K+nz*o},p1={x:a.x+(b.x-a.x)*(k+1)/K+nx*o,z:a.z+(b.z-a.z)*(k+1)/K+nz*o};const y0=RD.y(p0.x,p0.z)+.04,y1=RD.y(p1.x,p1.z)+.04,m=Math.max(1,Math.round(Math.hypot(p1.x-p0.x,p1.z-p0.z)));
   for(let q=0;q<m;q++){const f=(q+.5)/m,x=p0.x+(p1.x-p0.x)*f,z=p0.z+(p1.z-p0.z)*f;if(W.h0At(x,z)<.5||W.h0At(p0.x,p0.z)<.5||W.h0At(p1.x,p1.z)<.5)continue;const d=y0+(y1-y0)*f-W.hAt(x,z);if(d>=0&&d<=.3)continue;
    let wd=1e9;for(let r=20;r<=120&&wd>1e8;r+=20)for(let aa=0;aa<12;aa++)if(W.h0At(x+Math.cos(aa*.52)*r,z+Math.sin(aa*.52)*r)<.5){wd=r;break}
    const t=W.towns.reduce((bb,tt)=>{const dd=Math.hypot(tt.x-x,tt.z-z);return dd<bb[1]?[tt,dd]:bb},[null,1e9]);add((d<0?'sous ':'dessus ')+(wd<=40?'eau<40m':wd<=120?'eau<120m':'loin eau')+' '+(t[1]<t[0].Rs?(t[0].tier===0?'Paris':'ville'):'campagne')+' '+(o?'bord':'axe'))}}}}
 return Object.entries(C).sort((a,b)=>b[1]-a[1])};
