/* ---------- Paris, version 4 : une vraie capitale ----------
   La Seine traverse la ville en méandres, avec l'île de la Cité au centre et des ponts réguliers.
   Quais sur les deux rives, grands boulevards et boulevards extérieurs, place de l'Étoile et ses avenues,
   grandes percées depuis le centre, et entre elles des quartiers haussmanniens aux rues droites. */

function parisFrame(t){if(t.pf)return t.pf;const R=t.Rs,sa=t.sang!=null?t.sang:t.ang,c0=Math.cos(sa),s0=Math.sin(sa),k0=.07*Math.sin(1.3);
 const vr=u=>R*(.24*Math.sin(u/(.55*R))+.07*Math.sin(u/(.2*R)+1.3)-k0),vrp=u=>(vr(u+2)-vr(u-2))/4,cs=u=>1/Math.sqrt(1+vrp(u)*vrp(u));
 const Li=.13*R,sl=u=>W.gv>=7?(u-.235*R)/(.085*R):9,/* île de la Cité, puis île Saint-Louis juste en amont */wi=u=>Math.abs(u)<Li?38*Math.sqrt(1-(u/Li)*(u/Li)):Math.abs(sl(u))<1?34*Math.sqrt(1-sl(u)*sl(u)):0,wH=u=>24+Math.min(10,Math.max(0,Math.abs(u)-1.3*R)/250);
 const L2W=(u,v)=>({x:t.x+c0*u-s0*v,z:t.z+s0*u+c0*v}),W2L=(x,z)=>{const dx=x-t.x,dz=z-t.z;return[dx*c0+dz*s0,-dx*s0+dz*c0]};
 return t.pf={R,c0,s0,vr,vrp,cs,Li,wi,wH,L2W,W2L}}

/* creuse le lit de la Seine dans le relief, d'un bout à l'autre de la carte (ou jusqu'à la mer) */
function carveSeine(t){
 // la Seine part vers l'eau la plus proche (fleuve ou mer) ; l'autre bout file vers le bord de la carte
 if(t.sangFix!=null){t.sang=t.sangFix;t.pf=null}else{let best=1e9,ba=t.ang;for(let k=0;k<24;k++){const a=k/24*6.2832;let d=t.Rs*1.3,hit=0;for(;d<9000;d+=60){const x=t.x+Math.cos(a)*d,z=t.z+Math.sin(a)*d;if(x<60||z<60||x>WD.MW-60||z>WD.MD-60)break;if(W.h0At(x,z)<-1){hit=1;break}}
  const sc=hit?d:d+6000;if(sc<best){best=sc;ba=a}}t.sang=ba;t.pf=null}
 const F=parisFrame(t),{R,vr,cs,wi,wH,L2W,W2L}=F,H0=W.H0,Hh=W.Hh,G=WD.G,NX=WD.NX,NZ=WD.NZ;
 const ends=[0,0];if(t.seineEnds){ends[0]=t.seineEnds[0];ends[1]=t.seineEnds[1]}else for(const sg of[-1,1]){let u=0,joined=-1;for(;Math.abs(u)<9000;u+=sg*40){const q=L2W(u,vr(u));if(q.x<80||q.z<80||q.x>WD.MW-80||q.z>WD.MD-80)break;
   if(Math.abs(u)>R*1.5&&W.h0At(q.x,q.z)<-1){if(joined<0)joined=u;if(Math.abs(u-joined)>120)break}}ends[sg<0?0:1]=u}
 const uMin=ends[0],uMax=ends[1];let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let u=uMin;u<=uMax;u+=40){const q=L2W(u,vr(u));x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);z0=Math.min(z0,q.z);z1=Math.max(z1,q.z)}
 const ss0=s=>{s=Math.max(0,Math.min(1,s));return s*s*(3-2*s)};
 /* relief adouci dans tout Paris (et pas seulement près de la Seine : c'était la cause des falaises) */
 {const RR=R*1.45,a0=Math.max(0,Math.floor((t.x-RR)/G)),a1=Math.min(NX-1,Math.ceil((t.x+RR)/G)),b0=Math.max(0,Math.floor((t.z-RR)/G)),b1=Math.min(NZ-1,Math.ceil((t.z+RR)/G));
  for(let j=b0;j<=b1;j++)for(let i=a0;i<=a1;i++){const k=j*NX+i,H=H0[k],dc=Math.hypot(i*G-t.x,j*G-t.z)/R;if(dc>=1.45||H<=2.8)continue;const wc=ss0((1.45-dc)/.6),Hn=H*(1-wc)+(2.8+(H-2.8)*.3)*wc;H0[k]=Hn;Hh[k]=Math.min(Hh[k],Hn)}}
 const pad=720,i0=Math.max(0,Math.floor((x0-pad)/G)),i1=Math.min(NX-1,Math.ceil((x1+pad)/G)),j0=Math.max(0,Math.floor((z0-pad)/G)),j1=Math.min(NZ-1,Math.ceil((z1+pad)/G));
 const ss=s=>{s=Math.max(0,Math.min(1,s));return s*s*(3-2*s)};
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const[u,v]=W2L(i*G,j*G);if(u<uMin-300||u>uMax+300)continue;let d=Math.abs(v-vr(u))*cs(u);if(d>pad)continue;
  const de=Math.max(0,uMin-u,u-uMax);d=Math.hypot(d,de);const k=j*NX+i,w=wi(u),ww=((W.gv>=6&&Math.abs(u)>R*1.15)?Math.max(wH(u),24):wH(u))+w;let tg,H=H0[k];/* hors de Paris, la Seine garde une largeur continue (plus de pointillés) */
  // dans Paris le relief est adouci (collines douces, pas de pentes raides près de la Seine)
  const dc=Math.hypot(i*G-t.x,j*G-t.z)/R;
  if(w>8&&d<w-2&&de===0){const s=ss((w-2-d)/9);const hv=-4.5+7.7*s;H0[k]=hv;Hh[k]=hv;continue}
  if(d<ww-4)tg=-4.5;else if(d<ww+6)tg=-4.5+7.3*ss((d-ww+4)/10);else{const bd=Math.min(Math.max(45,(H-2.8)*(dc<1.3?9:5)),pad-ww-60);tg=2.8+(H-2.8)*ss((d-ww-5)/bd)}
  // fondu en bord de zone : jamais de marche entre le terrain retouché et le terrain naturel
  const fe=ss((pad-d)/140);tg=H+(tg-H)*fe;
  if(tg<H){H0[k]=tg;Hh[k]=Math.min(Hh[k],tg)}}
 t.seine={uMin,uMax}}

/* découpe un ensemble de polylignes en un vrai réseau : nœuds aux croisements, raccords en T */
function planarize(PL,snapR){
 const rs=pl=>{const out=[pl.pts[0]];for(let i=1;i<pl.pts.length;i++){const a=pl.pts[i-1],b=pl.pts[i],L=Math.hypot(b.x-a.x,b.z-a.z),n=Math.max(1,Math.ceil(L/10));for(let k=1;k<=n;k++)out.push({x:a.x+(b.x-a.x)*k/n,z:a.z+(b.z-a.z)*k/n})}pl.pts=out};
 PL=PL.filter(p=>p.pts.length>=2);PL.forEach(rs);
 const CS=24,hash=new Map(),hk=(i,j)=>i*65536+j;
 const addSeg=(p,i)=>{const a=PL[p].pts[i],b=PL[p].pts[i+1];const ia=Math.floor(Math.min(a.x,b.x)/CS),ib=Math.floor(Math.max(a.x,b.x)/CS),ja=Math.floor(Math.min(a.z,b.z)/CS),jb=Math.floor(Math.max(a.z,b.z)/CS);
  for(let ii=ia;ii<=ib;ii++)for(let jj=ja;jj<=jb;jj++){const k=hk(ii,jj);let L=hash.get(k);if(!L)hash.set(k,L=[]);L.push(p,i)}};
 PL.forEach((pl,p)=>{for(let i=0;i<pl.pts.length-1;i++)addSeg(p,i)});
 const nodes=[],mkN=(x,z)=>{const n={id:nodes.length,x,z,par:nodes.length};nodes.push(n);return n};
 const cuts=PL.map(()=>[]);
 // raccords en T : une extrémité proche d'une autre rue s'y accroche (calculés d'abord, appliqués ensuite)
 const snaps=[];PL.forEach((pl,p)=>{for(const end of[0,1]){const q=end?pl.pts[pl.pts.length-1]:pl.pts[0],R=pl.snap||snapR;let best=null,bd=R;
   const ci=Math.floor(q.x/CS),cj=Math.floor(q.z/CS),r=Math.ceil(R/CS);
   for(let ii=ci-r;ii<=ci+r;ii++)for(let jj=cj-r;jj<=cj+r;jj++){const L=hash.get(hk(ii,jj));if(!L)continue;for(let k=0;k<L.length;k+=2){const o=L[k],i=L[k+1];if(o===p)continue;
     const a=PL[o].pts[i],b=PL[o].pts[i+1],dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz||1,s=Math.max(0,Math.min(1,((q.x-a.x)*dx+(q.z-a.z)*dz)/l2)),px=a.x+dx*s,pz=a.z+dz*s,d=Math.hypot(px-q.x,pz-q.z);
     if(d<bd){bd=d;best={o,s:i+s,x:px,z:pz,d}}}}
   if(best)snaps.push({p,end,best})}});
 const shift=PL.map(()=>0);for(const{p,end,best}of snaps)if(!end&&best.d>.5)shift[p]=1;
 for(const{p,end,best}of snaps){const pl=PL[p],n=mkN(best.x,best.z);cuts[best.o].push({s:best.s+shift[best.o],n,t:1});pl['e'+end]=n}
 for(const{p,end,best}of snaps){if(best.d<=.5)continue;const pl=PL[p];if(end)pl.pts.push({x:best.x,z:best.z});else pl.pts.unshift({x:best.x,z:best.z})}
 hash.clear();PL.forEach((pl,p)=>{for(let i=0;i<pl.pts.length-1;i++)addSeg(p,i)});
 // croisements
 const seen=new Set();
 PL.forEach((pl,p)=>{for(let i=0;i<pl.pts.length-1;i++){const a=pl.pts[i],b=pl.pts[i+1];const ia=Math.floor(Math.min(a.x,b.x)/CS),ib=Math.floor(Math.max(a.x,b.x)/CS),ja=Math.floor(Math.min(a.z,b.z)/CS),jb=Math.floor(Math.max(a.z,b.z)/CS);
  for(let ii=ia;ii<=ib;ii++)for(let jj=ja;jj<=jb;jj++){const L=hash.get(hk(ii,jj));if(!L)continue;for(let k=0;k<L.length;k+=2){const o=L[k],j=L[k+1];if(o<p||(o===p&&j<=i+1))continue;
    const key=p*1e6+i+'_'+o*1e6+j;if(seen.has(key))continue;seen.add(key);
    if(j>=PL[o].pts.length-1)continue;const c=PL[o].pts[j],d=PL[o].pts[j+1];
    const r1x=b.x-a.x,r1z=b.z-a.z,r2x=d.x-c.x,r2z=d.z-c.z,den=r1x*r2z-r1z*r2x;if(Math.abs(den)<1e-9)continue;
    const ta=((c.x-a.x)*r2z-(c.z-a.z)*r2x)/den,tb=((c.x-a.x)*r1z-(c.z-a.z)*r1x)/den;if(ta<0||ta>1||tb<0||tb>1)continue;
    const n=mkN(a.x+r1x*ta,a.z+r1z*ta);cuts[p].push({s:i+ta,n});cuts[o].push({s:j+tb,n})}}}});
 // fusion des nœuds très proches
 const find=n=>{while(n.par!==n.id)n=nodes[n.par=nodes[nodes[n.par].par].id];return n};
 {const h=new Map();for(const n of nodes){const k=Math.round(n.x/3)*100000+Math.round(n.z/3);for(const dk of[0,1,-1,100000,-100000,100001,-100001,99999,-99999]){const m=h.get(k+dk);if(m&&Math.hypot(m.x-n.x,m.z-n.z)<3){find(n).par=find(m).id;break}}h.set(k,n)}}
 // morceaux entre nœuds
 const pieces=[];
 PL.forEach((pl,p)=>{const P=pl.pts,cs=cuts[p].slice();const n0=pl.e0||mkN(P[0].x,P[0].z),n1=pl.e1||mkN(P[P.length-1].x,P[P.length-1].z);
  // les raccords en T ajoutés ont décalé les indices : on recalcule les paramètres des coupes par projection
  cs.push({s:0,n:n0},{s:P.length-1,n:n1});cs.sort((a,b)=>a.s-b.s);
  for(let k=0;k<cs.length-1;k++){const A=cs[k],B=cs[k+1];if(B.s-A.s<1e-6)continue;const pts=[{x:A.n.x,z:A.n.z}];for(let i=Math.floor(A.s)+1;i<=Math.ceil(B.s)-1;i++)if(i>A.s&&i<B.s)pts.push(P[i]);pts.push({x:B.n.x,z:B.n.z});
   pieces.push({a:A.n,b:B.n,pts,pl})}});
 return{nodes,pieces,find}}

function townParis(t,node,edge){
 const F=parisFrame(t),{R,vr,cs,wi,wH,L2W,W2L,Li}=F,r=rng(t.seed^90127),nz=mkNoise(t.seed+177);
 const thE=r()*6.283,shape=th=>1-.16*nz(Math.cos(th)*1.1+90,Math.sin(th)*1.1+31)-.1*(1+Math.cos(2*(th-thE)))/2;
 const inCity=(q,f=1)=>{const L=W2L(q.x,q.z),dv=L[1]-vr(L[0])*.6,d=Math.hypot(L[0]/1.15,dv/.88);return d<R*shape(Math.atan2(q.z-t.z,q.x-t.x))*f};
 const inMap=q=>q.x>30&&q.z>30&&q.x<WD.MW-30&&q.z<WD.MD-30,wet=q=>W.h0At(q.x,q.z)<.9;
 const bankOff=u=>(wH(u)+wi(u)+11)/cs(u);
 // parcs : Champ-de-Mars (rive gauche, à l'ouest), Tuileries, Luxembourg, Buttes
 const P=(u,s,dv)=>{const v=vr(u)+s*(bankOff(u)+dv);return L2W(u,v)};
 const parks=[[P(-.42*R,-1,95),110,true],[P(-.16*R,1,55),52,false],[P(.05*R,-1,200),70,false],[P(.45*R,1,330),62,false]];
 t.parks=[];for(const[q,rad,main]of parks)if(inCity(q,.92)&&!wet(q))t.parks.push({x:q.x,z:q.z,r:rad,main});
 const inPark=q=>t.parks.some(p=>Math.hypot(p.x-q.x,p.z-q.z)<p.r+5);
 const PL=[];
 // découpe une ligne en tronçons valides (dans la ville, hors de l'eau sauf pont, hors des parcs)
 const runs=(pts,o)=>{let cur=[];const flush=()=>{if(cur.length>=2){let L=0;for(let i=1;i<cur.length;i++)L+=Math.hypot(cur[i].x-cur[i-1].x,cur[i].z-cur[i-1].z);if(L>=(o.minL||30))PL.push(Object.assign({pts:cur},o))}cur=[]};
  for(const q of pts){const ok=inMap(q)&&(o.out||inCity(q,o.cityF||1))&&(o.water||!wet(q))&&!inPark(q);if(ok)cur.push(q);else flush()}flush()};
 const U0=-1.2*R,U1=1.2*R;
 // quais sur les deux rives
 for(const s of[-1,1]){const pts=[];for(let u=U0;u<=U1;u+=10)pts.push(P(u,s,0));runs(pts,{av:1,main:1})}
 // île de la Cité : tour de l'île et rue centrale
 {const loop=[];for(let u=-Li*.8;u<=Li*.8;u+=10)loop.push(L2W(u,vr(u)+(wi(u)-12)/cs(u)));for(let u=Li*.8;u>=-Li*.8;u-=10)loop.push(L2W(u,vr(u)-(wi(u)-12)/cs(u)));loop.push(loop[0]);
  PL.push({pts:loop,isl:1});const mid=[];for(let u=-Li*.75;u<=Li*.75;u+=10)mid.push(L2W(u,vr(u)));PL.push({pts:mid,isl:1})}
 // ponts
 const bridges=[];for(let u=-1.08*R+r()*40;u<=1.08*R;u+=.17*R+r()*.06*R){if(Math.abs(u)<Li*.9&&Math.abs(u)>Li*.15){for(const s of[-1,1]){const a=L2W(u,vr(u)+s*(wi(u)-12)/cs(u)),b=P(u,s,0);bridges.push([a,b])}}
  else if(Math.abs(u)>=Li*.9)bridges.push([P(u,-1,0),P(u,1,0)])}
 for(const[a,b]of bridges){const pts=[];const n=Math.max(2,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/8));for(let k=0;k<=n;k++)pts.push({x:a.x+(b.x-a.x)*k/n,z:a.z+(b.z-a.z)*k/n});if(inCity(pts[0],1.02)&&inCity(pts[n],1.02))PL.push({pts,water:1,main:1,bridge:1,minL:10})}
 // grands boulevards et boulevards extérieurs (franchissent la Seine par un pont)
 for(const[rf,amp]of[[.4,.05],[.8,.04]]){const pts=[];for(let k=0;k<=Math.ceil(6.283*rf*R/10);k++){const a=k/Math.ceil(6.283*rf*R/10)*6.2832,rr=R*rf*(1+amp*(nz(Math.cos(a)*1.4+5,Math.sin(a)*1.4+rf*9)-.5)*2),uu=Math.cos(a)*rr*1.15;pts.push(L2W(uu,vr(uu)*.6+Math.sin(a)*rr*.88))}
  runs(pts,{av:1,main:1,water:1,cityF:1.02})}
 // place de l'Étoile et ses avenues, sur la rive droite à l'ouest
 let Et=null;for(const[uf,vf]of[[-.5,.32],[-.45,.38],[-.55,.26],[-.4,.3],[.5,.32],[-.5,-.32]]){const q=L2W(uf*R,vr(uf*R)+vf*R);if(inCity(q,.85)&&!wet(q)&&!inPark(q)){Et=q;break}}
 if(Et){t.etoile=Et;const rc=[];for(let k=0;k<=24;k++){const a=k/24*6.2832;rc.push({x:Et.x+Math.cos(a)*34,z:Et.z+Math.sin(a)*34})}PL.push({pts:rc,av:1,main:1});
  const a0=r()*6.283;for(let k=0;k<12;k++){const a=a0+k/12*6.2832,pts=[];for(let d=34;d<.5*R;d+=10)pts.push({x:Et.x+Math.cos(a)*d,z:Et.z+Math.sin(a)*d});runs(pts,{av:k%3===0?1:0,main:1,minL:60})}
  // les Champs-Élysées : de l'Étoile vers le centre
  const C1=L2W(-.1*R,vr(-.1*R)+bankOff(-.1*R)+60),pts=[];const L=Math.hypot(C1.x-Et.x,C1.z-Et.z),n=Math.ceil(L/10);for(let k=0;k<=n;k++)pts.push({x:Et.x+(C1.x-Et.x)*k/n,z:Et.z+(C1.z-Et.z)*k/n});runs(pts,{av:1,main:1,minL:60})}
 // grandes percées depuis les quais du centre vers la campagne (elles servent aussi de sorties)
 const rad=[];{const n=9,a0=r()*6.283;for(let k=0;k<n;k++)rad.push(a0+(k+(r()-.5)*.35)/n*6.2832)}
 for(const a of rad){const pts=[];for(let d=.12*R;d<1.18*R;d+=10)pts.push({x:t.x+Math.cos(a)*d,z:t.z+Math.sin(a)*d});
  let cur=[];const out=[];for(const q of pts){const ok=inMap(q)&&!wet(q)&&!inPark(q)&&(inCity(q)||Math.hypot(q.x-t.x,q.z-t.z)<R*1.18);if(ok)cur.push(q);else{if(cur.length>3)out.push(cur);cur=[]}}if(cur.length>3)out.push(cur);
  for(const o of out)PL.push({pts:o,av:1,main:1,exit:1})}
 // quartiers haussmanniens : rues droites, orientées dans chaque secteur entre deux percées
 const sorted=rad.slice().map(a=>((a%6.2832)+6.2832)%6.2832).sort((a,b)=>a-b);
 for(let k=0;k<sorted.length;k++){const a0=sorted[k],a1=k+1<sorted.length?sorted[k+1]:sorted[0]+6.2832,am=(a0+a1)/2,ori=am+(r()-.5)*.5;
  const inSec=q=>{let a=Math.atan2(q.z-t.z,q.x-t.x);while(a<a0)a+=6.2832;while(a>a0+6.2832)a-=6.2832;return a>a0+.012&&a<a1-.012};
  for(const fam of[0,1]){const dir=ori+fam*Math.PI/2,dx=Math.cos(dir),dz=Math.sin(dir),px=-dz,pz=dx;
   for(let o=-1.25*R;o<=1.25*R;o+=0){const d0=Math.hypot(t.x+px*o-t.x,t.z+pz*o-t.z),sp=(d0<.45*R?78:96)*(.92+r()*.16);o+=sp;
    const pts=[];for(let s=-1.25*R;s<=1.25*R;s+=10){const q={x:t.x+px*o+dx*s,z:t.z+pz*o+dz*s};pts.push(inSec(q)?q:{x:-1e6,z:-1e6})}
    runs(pts,{minL:45,snap:26})}}}
 const net=planarize(PL,14);
 // on garde le réseau principal (d'un seul tenant), ponts compris
 const okPiece=pc=>{if(pc.pl.water)return true;return!pc.pts.some(q=>wet(q))};
 const adj=new Map();for(const pc of net.pieces){if(!okPiece(pc))continue;const a=net.find(pc.a).id,b=net.find(pc.b).id;if(a===b)continue;pc.A=a;pc.B=b;for(const[x,y]of[[a,b],[b,a]]){if(!adj.has(x))adj.set(x,[]);adj.get(x).push(y)}}
 // la plus grande composante connexe
 let keep=new Set(),c0=null;const vis=new Set();for(const s of adj.keys()){if(vis.has(s))continue;const comp=new Set([s]);vis.add(s);const Q=[s];while(Q.length){const x=Q.pop();for(const y of adj.get(x)||[])if(!vis.has(y)){vis.add(y);comp.add(y);Q.push(y)}}if(comp.size>keep.size){keep=comp;c0=s}}
 t.dbg={pl:PL.length,pts:PL.reduce((a,p)=>a+p.pts.length,0),nodes:net.nodes.length,pieces:net.pieces.length,okp:net.pieces.filter(okPiece).length,adj:adj.size,keep:keep.size,c0,kinds:{quai:PL.filter(p=>p.av&&!p.exit).length,br:PL.filter(p=>p.bridge).length,ex:PL.filter(p=>p.exit).length,inf:PL.filter(p=>p.snap).length}};
 const map=new Map();t.rn=map;const nd=id=>{let n=map.get(id);if(!n){const q=net.nodes[id];n=node(q.x,q.z,t);map.set(id,n)}return n};const done=new Set();
 for(const pc of net.pieces){if(pc.A==null||!keep.has(pc.A))continue;const k=Math.min(pc.A,pc.B)+'_'+Math.max(pc.A,pc.B)+'_'+Math.round(pc.pts.length);if(done.has(k))continue;done.add(k);
  const A=nd(pc.A),B=nd(pc.B),pts=pc.pts.slice();pts[0]={x:A.x,z:A.z};pts[pts.length-1]={x:B.x,z:B.z};let L=0;for(let i=1;i<pts.length;i++)L+=Math.hypot(pts[i].x-pts[i-1].x,pts[i].z-pts[i-1].z);if(L<1.5)continue;
  const e=edge(A,B,pts,'rue');if(pc.pl.main)e.main=1;if(pc.pl.av)e.av=1;if(pc.pl.bridge)e.bridge=1}
 // pour les monuments : l'Arc de Triomphe se place sur l'Étoile
 const dE=Et?Math.hypot(Et.x-t.x,Et.z-t.z):R*.5,thE2=Et?Math.atan2(Et.z-t.z,Et.x-t.x):0;
 t.radii=[dE,dE,dE];t.base=[thE2];t.pos=(th,rr)=>({x:t.x+Math.cos(th)*rr,z:t.z+Math.sin(th)*rr})}

/* la Seine est creusée juste après le placement des villes (nouvelles parties) */
{const _pt=W.placeTowns;W.placeTowns=function(r){_pt.call(this,r);if(W.gv>=4&&this.towns[0]&&this.towns[0].tier===0)carveSeine(this.towns[0])}}

/* ---------- monuments parisiens en plus : Sacré-Cœur sur sa butte, Opéra Garnier sur les grands boulevards ---------- */
Object.assign(MONU3D,{
 basilique(){const g=new Geo(),W1=C('#f7f3ea'),W2=C('#ebe4d6'),GL=C('#8fd0f5');
  roundBox(g,0,0,0,34,6,40,1.2,W2);roundBox(g,0,6,0,26,12,30,1.4,W1);roundBox(g,0,0,22,30,4,6,.6,W2);
  for(let k=0;k<5;k++)roundBox(g,-10+k*5,6,15.2,3,8,.6,1.4,W2);g.cyl(null,0,18,0,8.5,8.5,6,24,W1);
  g.ball(new Float32Array([9,0,0,0,0,11,0,0,0,0,9,0,0,23,0,1]),0,0,0,1,W1,24);g.cyl(null,0,33.5,0,1.6,1.4,4,12,W1);g.ball(null,0,38,0,1.7,W1,12);
  for(const[x,z]of[[-10,10],[10,10],[-10,-10],[10,-10]]){g.cyl(null,x,18,z,3,3,3,14,W1);g.ball(new Float32Array([3.2,0,0,0,0,4.2,0,0,0,0,3.2,0,x,21,z,1]),0,0,0,1,W1,14)}
  g.cyl(null,0,0,-20,4.2,3.6,34,12,W1);g.ball(new Float32Array([4,0,0,0,0,5.5,0,0,0,0,4,0,0,34,-20,1]),0,0,0,1,W1,12);
  for(let k=0;k<6;k++)roundBox(g,-12.5+k*5,10,13.9,2.2,4,.3,.8,GL);
  // escaliers de la butte
  for(let k=0;k<6;k++)roundBox(g,0,-k*.9,26+k*3,24-k*1.5,.9,3.2,.3,W2);return g},
 opera(){const g=new Geo(),ST=C('#efe0bd'),GO=C('#e6b84a'),GN=C('#4f9a86'),GL=C('#8fd0f5'),RD=C('#b03a2e');
  roundBox(g,0,0,0,40,14,56,1,ST);roundBox(g,0,14,0,40.6,1,56.6,.4,C('#f8efd8'));
  for(let k=0;k<7;k++){const x=-15+k*5;roundBox(g,x,3,28.1,3,9,.5,1.4,GL);g.cyl(null,x+2.5,2.5,28.6,.6,.6,11,10,C('#f8efd8'))}
  roundBox(g,0,0,30,40,2.2,5,.5,C('#d9cdb0'));for(const s of[-1,1])g.ball(null,s*17,17,26,1.6,GO,10);
  g.cyl(null,0,15,-6,13,13,4,24,ST);g.ball(new Float32Array([13,0,0,0,0,7,0,0,0,0,13,0,0,19,-6,1]),0,0,0,1,GN,24);g.ball(null,0,26.3,-6,1.4,GO,10);
  roundBox(g,0,15,-24,30,14,8,1,ST);g.cyl(new Float32Array([0,-1,0,0,1,0,0,0,0,0,1,0,-15,29,-24,1]),0,0,0,4,4,30,16,GN);
  for(const s of[-1,1])roundBox(g,s*16,15,20,6,4,8,.8,RD);return g}});
{const _bm=buildModels;buildModels=function(){_bm();for(const t of['basilique','opera'])MOD.mark[t]=E.mesh(markGeo(t))}}
{const _pm=W.placeMarks;W.placeMarks=function(r){_pm.call(this,r);const t=this.towns[0];if(!t||!t.pf)return;const F=t.pf;
  const add=(type,x,z,ry,name,rad)=>{this.marks.push({type,x,z,ry,town:t.name,name,y0:0});this.flatten(x,z,rad,this.h0At(x,z));t.slots.forEach((s,k)=>{if(Math.hypot(s.x-x,s.z-z)<rad+Math.max(s.w,s.l)*.45)t.blocked.add(k)})};
  const free=(x,z,R)=>this.marks.every(m=>Math.hypot(m.x-x,m.z-z)>R+40)&&W.h0At(x,z)>2&&!t.parks.some(p=>Math.hypot(p.x-x,p.z-z)<p.r+R);
  // Sacré-Cœur : le point le plus haut de la rive nord, loin du centre
  // … mais dans la ville déjà bâtie (plus de basilique perdue au milieu des champs)
  const nb=Math.max(1,townCount(t)),fs=t.slots.slice(0,nb).map(s=>Math.hypot(s.x-t.x,s.z-t.z)).sort((a,b)=>a-b),inR=(fs[Math.floor(fs.length*.8)]||t.Rs*.5)*.92;
  let best=null,bh=-1e9;for(let u=-.7*t.Rs;u<=.7*t.Rs;u+=30)for(let v=.18*t.Rs;v<=.55*t.Rs;v+=25){const q=F.L2W(u,F.vr(u)+v);if(Math.hypot(q.x-t.x,q.z-t.z)>inR||!RD.near(q.x,q.z,60))continue;if(!free(q.x,q.z,40))continue;const h=W.h0At(q.x,q.z);if(h>bh){bh=h;best=q}}
  if(best)add('basilique',best.x,best.z,Math.atan2(t.z-best.z,t.x-best.x)-Math.PI/2,'Basilique du Sacré-Cœur',42);
  // Opéra : sur les grands boulevards, rive nord
  for(const a of[1.57,1.2,1.9,.9,2.2]){const u=Math.cos(a)*.4*t.Rs*1.15,q=F.L2W(u,F.vr(u)*.6+Math.sin(a)*.4*t.Rs*.88-30);if(free(q.x,q.z,40)){add('opera',q.x,q.z,Math.atan2(t.z-q.z,t.x-q.x)-Math.PI/2,'Opéra Garnier',38);break}}}}
/* l'île de la Cité devient un jardin arboré autour de la cathédrale (plus d'esplanade nue) */
{const _tt=townTrees;townTrees=function(r){_tt(r);for(const t of W.towns){if(t.tier!==0||!t.pf)continue;const F=t.pf;
 for(let u=-F.Li*.85;u<=F.Li*.85;u+=7)for(let s=-1;s<=1;s+=.18){const half=(F.wi(u)-15)/F.cs(u);if(half<4)continue;const q=F.L2W(u,F.vr(u)+s*half),x=q.x,z=q.z;
  if(Math.hypot(x-t.x,z-t.z)<44)continue;if(W.h0At(x,z)<1.2||RD.near(x,z,6))continue;if(r()<.45)continue;
  W.trees.push({x:x+(r()-.5)*4,z:z+(r()-.5)*4,s:.6+r()*.3,t:r()<.2?2:0,c:r(),ok:true,town:t.name})}}}}
