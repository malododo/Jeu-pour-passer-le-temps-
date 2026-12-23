/* IMPLANTATION DES VILLES (refonte, phase 8, partie 3.2 du plan) — nouvelles parties (W.gv >= 7).
   Chaque côté de rue est découpé en parcelles en lanières, d'un carrefour à l'autre :
   - centre et faubourgs : façades posées sur le bord du trottoir, chacune commence où finit la précédente ;
   - périphérie : recul de 3 à 6 m avec jardin ; hameaux : cours de ferme ;
   - une rue entière se construit d'un bout à l'autre avant la suivante : pas de dent creuse. */
'use strict';
/* rues rangées par cases de 1 km (les deux bouts), refait quand le réseau change */
const SLOT7={pres(x,z,R){const n=RD.edges.length;if(SLOT7.in!==n||SLOT7.ie!==RD.edges){SLOT7.in=n;SLOT7.ie=RD.edges;const M=SLOT7.im=new Map();for(const e of RD.edges)for(const p of[e.pts[0],e.pts[e.pts.length-1]]){const k=Math.floor(p.x/1000)*1000+Math.floor(p.z/1000);let L=M.get(k);if(!L)M.set(k,L=new Set());L.add(e)}}
 const out=new Set();for(let i=Math.floor((x-R)/1000);i<=Math.floor((x+R)/1000);i++)for(let j=Math.floor((z-R)/1000);j<=Math.floor((z+R)/1000);j++){const L=SLOT7.im.get(i*1000+j);if(L)for(const e of L)out.add(e)}return out},trot:e=>e.av?7.9:e.ru?3.4:e.kind==='route'?RDhw(e,5)+1.2:5.5};
{const _ms=makeSlots;makeSlots=function(t){if(!(W.gv>=7))return _ms(t);if(!t.pop0)t.pop0=t.pop;
 const r=rng(t.seed^40503),R=t.Rs,ti=t.tier,gN=mkNoise(t.seed+991),g=t.reg7||'idf';t.slots=[];t.blocked=new Set();
 if(!t.pf&&!t.reg&&typeof townIdent==='function')townDistricts(t,rng(t.seed^77011));
 /* chaussées et trottoirs, en segments, rangés par cases de 30 m */
 const RG=new Map(),rk=(i,j)=>i*100000+j;
 for(const e of SLOT7.pres(t.x,t.z,R+520)){if(e.dead)continue;const p0=e.pts[0],p1=e.pts[e.pts.length-1];if(Math.hypot(p0.x-t.x,p0.z-t.z)>R+500&&Math.hypot(p1.x-t.x,p1.z-t.z)>R+500)continue;const hw=SLOT7.trot(e);
  for(let i=1;i<e.pts.length;i++){const a=e.pts[i-1],b=e.pts[i],q=[a.x,a.z,b.x,b.z,hw,e.id];for(let x=Math.floor((Math.min(a.x,b.x)-hw)/30);x<=Math.floor((Math.max(a.x,b.x)+hw)/30);x++)for(let z=Math.floor((Math.min(a.z,b.z)-hw)/30);z<=Math.floor((Math.max(a.z,b.z)+hw)/30);z++){const k=rk(x,z);let L=RG.get(k);if(!L)RG.set(k,L=[]);L.push(q)}}}
 /* la parcelle empiète-t-elle sur une rue ? (distance de la rue au rectangle) */
 const surRue=(cx,cz,ux,uz,hw,hl,eid)=>{const RR=Math.hypot(hw,hl),i0=Math.floor((cx-RR)/30),i1=Math.floor((cx+RR)/30),j0=Math.floor((cz-RR)/30),j1=Math.floor((cz+RR)/30);
  for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const L=RG.get(rk(i,j));if(L)for(const q of L){const w=q[5]===eid?q[4]-.6:q[4]-.35;const ax=q[0]-cx,az=q[1]-cz,bx=q[2]-cx,bz=q[3]-cz,u0=ax*ux+az*uz,v0=-ax*uz+az*ux,u1=bx*ux+bz*uz,v1=-bx*uz+bz*ux;
    if((u0>hw+w&&u1>hw+w)||(u0<-hw-w&&u1<-hw-w)||(v0>hl+w&&v1>hl+w)||(v0<-hl-w&&v1<-hl-w))continue;
    const du=u1-u0,dv=v1-v0,w2=w*w;/* le segment entre-t-il dans le rectangle ? sinon : distance des bouts au rectangle et des coins au segment */
    let t0=0,t1=1,dedans=true;for(let m=0;m<2;m++){const p=m?v0:u0,d=m?dv:du,h=m?hl:hw;if(Math.abs(d)<1e-9){if(Math.abs(p)>h){dedans=false;break}}else{let a=(-h-p)/d,b=(h-p)/d;if(a>b){const c=a;a=b;b=c}if(a>t0)t0=a;if(b<t1)t1=b;if(t0>t1){dedans=false;break}}}if(dedans)return true;
    for(let m=0;m<2;m++){const p=m?u1:u0,s=m?v1:v0,a=Math.max(0,Math.abs(p)-hw),b=Math.max(0,Math.abs(s)-hl);if(a*a+b*b<w2)return true}
    const l2=du*du+dv*dv||1e-9;for(let m=0;m<4;m++){const a=m<2?-hw:hw,b=m&1?hl:-hl,f=Math.max(0,Math.min(1,((a-u0)*du+(b-v0)*dv)/l2)),x=u0+du*f-a,y=v0+dv*f-b;if(x*x+y*y<w2)return true}}}return false};
 const SG=new Map(),put=s=>{const k=rk(Math.floor(s.x/30),Math.floor(s.z/30));let a=SG.get(k);if(!a)SG.set(k,a=[]);a.push(s)};
 const sepa=(a,b,x,z)=>Math.abs((b.x-a.x)*x+(b.z-a.z)*z)>Math.abs(a.ux*x+a.uz*z)*a.hw+Math.abs(-a.uz*x+a.ux*z)*a.hl+(Math.abs(b.ux*x+b.uz*z)*b.hw+Math.abs(-b.uz*x+b.ux*z)*b.hl);
 const obb=(a,b)=>{const dx=b.x-a.x,dz=b.z-a.z;/* trop loin pour se toucher */if(dx*dx+dz*dz>2.01*(a.hw*a.hw+a.hl*a.hl+b.hw*b.hw+b.hl*b.hl))return false;return!(sepa(a,b,a.ux,a.uz)||sepa(a,b,-a.uz,a.ux)||sepa(a,b,b.ux,b.uz)||sepa(a,b,-b.uz,b.ux))};
 let coins=[];const pris=(S,prev)=>{const gi=Math.floor(S.x/30),gj=Math.floor(S.z/30);for(let i=gi-2;i<=gi+2;i++)for(let j=gj-2;j<=gj+2;j++){const a=SG.get(rk(i,j));if(a)for(const o of a)if(o!==prev&&o!==coins[0]&&o!==coins[1]&&obb(S,o))return true}return false};
 const edges=[...SLOT7.pres(t.x,t.z,R*1.6+300)].filter(e=>!e.dead&&e.kind==='rue'&&RD.nodes[e.a].town===t).sort((a,b)=>(b.av?2:b.main?1:0)-(a.av?2:a.main?1:0));
 const at=(e,s)=>{const c=e.cum;let i=1;while(i<c.length-1&&c[i]<s)i++;const a=e.pts[i-1],b=e.pts[i],f=Math.max(0,Math.min(1,(s-c[i-1])/((c[i]-c[i-1])||1))),l=Math.hypot(b.x-a.x,b.z-a.z)||1;return{x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f,ux:(b.x-a.x)/l,uz:(b.z-a.z)/l}};
 const coreF=[.4,.34,.26,.16][ti],innerF=[.74,.68,.6,.44][ti];
 /* Paris : le quartier de l'Étoile est bâti aussi serré que le centre, et dès le début */const ET=t.pf&&t.plan==='paris'&&t.etoile,zf=(f,x,z)=>ET?Math.min(f*.9,.24+Math.hypot(x-ET.x,z-ET.z)/900):f,prem=(D,m)=>ET?Math.min(D,130+Math.hypot(m.x-ET.x,m.z-ET.z)*.8):D;
 /* largeur de façade typique du centre, selon la ville et la région */
 const LG=t.pf?[12,17]:t.name==='Le Havre'?[17,23]:t.name==='Lyon'?[11.5,15]:t.name==='Marseille'||t.name==='Toulon'?[7,9]:{idf:[8,12],nor:[6.5,9],cha:[8.5,12],rho:[8,11],cen:[8,10.5],pro:[5.6,8],azu:ti<=2&&!t.perche?[9.5,13.5]:[5.4,7.6],mon:[11.5,15],alp:t.station?[12,19]:[5.4,8]}[g]||[8,11];
 const KC=t.pf?.42:ti===1?.52:ti===2?.68:t.perche?.5:.8;/* habitants par bâtiment : une ville remplit vraiment son plan */
/* ---- immeubles d'angle : posés avant les rangées, au coin exact des deux trottoirs ---- */
 const DEB=new Map(),FIN=new Map(),RANG=new Map(),rang0=(e,side)=>{const q=e.id+':'+side;let D=RANG.get(q);if(D==null){const mid=at(e,e.len/2),fm=Math.hypot(mid.x-t.x,mid.z-t.z)/R,thm=Math.atan2(mid.z-t.z,mid.x-t.x);
  D=t.pf?(()=>{const L=t.pf.W2L(mid.x,mid.z),dv=L[1]-t.pf.vr(L[0]);return Math.hypot(L[0]/1.18,dv/.82)*(.68+.64*gN(Math.cos(thm)*2.6+5,Math.sin(thm)*2.6+9))*(e.main||e.av?.8:1)})():fm*R*(.76+.48*gN(Math.cos(thm)*1.6+5,Math.sin(thm)*1.6+9))*(e.main||e.av?.66:1);D=prem(D,mid)+r()*R*.04;RANG.set(q,D)}return D};
 {const ok=new Set(edges.map(e=>e.id));for(const n of new Set(edges.flatMap(e=>[RD.nodes[e.a],RD.nodes[e.b]]))){const f=zf(Math.hypot(n.x-t.x,n.z-t.z)/R,n.x,n.z);if(f>innerF||(ti===3&&f>coreF*2.2))continue;const A=[];for(const id of n.e){if(!ok.has(id))continue;const e=RD.edges[id];if(e.len<16||e.bridge)continue;const dep=e.a===n.id,p=at(e,dep?9:e.len-9),d=Math.hypot(p.x-n.x,p.z-n.z)||1;A.push({e,dep,ux:(p.x-n.x)/d,uz:(p.z-n.z)/d,a:Math.atan2(p.z-n.z,p.x-n.x)})}
   if(A.length<2)continue;A.sort((a,b)=>a.a-b.a);for(let i=0;i<A.length;i++){let P=A[i],Q=A[(i+1)%A.length];if(P===Q)continue;let ph=Q.a-P.a;if(ph<=0)ph+=2*Math.PI;if(ph<1.29||ph>1.87)continue;let sg=1;/* le secteur est du côté + de P */if((Q.e.av?2:Q.e.main?1:0)>(P.e.av?2:P.e.main?1:0)){const x=P;P=Q;Q=x;sg=-1}
     const h1=SLOT7.trot(P.e),h2=SLOT7.trot(Q.e),sn=Math.sin(ph),co=Math.cos(ph),nx=-P.uz*sg,nz=P.ux*sg;let S=null;
     for(const kk of[1,.85,.7]){const w=Math.max(6,(t.pf?14:Math.min(12,(LG[0]+LG[1])/2+2))*kk),l=Math.max(6,(t.pf?13:10.5)*kk),dec=h2/sn+h1*co/sn+Math.max(0,l*co/sn),cx=n.x+P.ux*(dec+w/2)+nx*(h1+l/2),cz=n.z+P.uz*(dec+w/2)+nz*(h1+l/2);
      if(dec+w>P.e.len*.62||h1+l>Q.e.len*.62||cx<30||cz<30||cx>WD.MW-30||cz>WD.MD-30)continue;const T={x:cx,z:cz,ux:P.ux,uz:P.uz,hw:w/2-.45,hl:l/2-.7,w,l,dec};let hm=1e9,hx=-1e9;for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const h=W.h0At(cx+P.ux*a*w/2+nx*b*l/2,cz+P.uz*a*w/2+nz*b*l/2);hm=Math.min(hm,h);hx=Math.max(hx,h)}
      if(hm<1||hx-hm>5||t.parks.some(q=>Math.hypot(q.x-cx,q.z-cz)<q.r+w*.6)||surRue(cx,cz,P.ux,P.uz,w/2-.3,l/2-.3,-1)||pris(T,null))continue;S=T;break}
     if(!S)continue;const side=P.dep?sg:-sg,ux=P.dep?P.ux:-P.ux,uz=P.dep?P.uz:-P.uz,th=Math.atan2(uz,ux),q1=P.e.id+':'+side,sQ=Q.dep?-sg:sg,q2=Q.e.id+':'+sQ,f2=zf(Math.hypot(S.x-t.x,S.z-t.z)/R,S.x,S.z);
     const slot=new Parcelle({x:S.x,z:S.z,w:S.w,l:S.l,ry:-(th+(side>0?Math.PI:0)),f:f2,zone:f2<coreF?'core':'inner',e:P.e.id,d:rang0(P.e,side)-R*.01,c:r(),h:r(),k:r(),cap:ZCAP[f2<coreF?'core':'inner'][ti]*KC,ux,uz,hw:S.hw,hl:S.hl,s0:P.dep?S.dec:P.e.len-S.dec-S.w,side,an:(side>0)===P.dep?1:-1});
     t.slots.push(slot);put(slot);const m1=S.dec+S.w,m2=(h1+S.l)/sn+Math.max(0,-h2*co/sn);(P.dep?DEB:FIN).set(q1,[m1,slot]);(Q.dep?DEB:FIN).set(q2,[m2,slot])}}}
 for(const e of edges)for(const side of[-1,1]){if(e.riv&&RIV12.cote(e)===side)continue;/* rien entre la route et la mer */
  const mid=at(e,e.len/2),fm=Math.hypot(mid.x-t.x,mid.z-t.z)/R,thm=Math.atan2(mid.z-t.z,mid.x-t.x);if(fm>1.35&&!e.dist)continue;
  /* rang de construction de tout ce côté de rue */
  let D=t.pf?(()=>{const L=t.pf.W2L(mid.x,mid.z),dv=L[1]-t.pf.vr(L[0]);return Math.hypot(L[0]/1.18,dv/.82)*(.68+.64*gN(Math.cos(thm)*2.6+5,Math.sin(thm)*2.6+9))*(e.main||e.av?.8:1)})():fm*R*(.76+.48*gN(Math.cos(thm)*1.6+5,Math.sin(thm)*1.6+9))*(e.main||e.av?.66:1);D=rang0(e,side);if(e.riv)D=e.dist?R*(.03+.27*((e.id*37%100)/100)):D*.5;
  const zr=r(),rang=r()<.8,hw=SLOT7.trot(e);const deb=DEB.get(e.id+':'+side),fin=FIN.get(e.id+':'+side),bout=e.len-(fin?fin[0]:0);coins=[deb&&deb[1],fin&&fin[1]];let s=deb?deb[0]:1,prev=null,pend=0;
  const zoneDe=f=>{if(e.dist)return e.dist;if((ti===3&&f>.62&&zr<.35)||(ti===2&&f>.95&&zr<.2))return'farm';return f<coreF?'core':f<innerF?'inner':'sub'};
  while(s<bout-3){const p=at(e,s),f=zf(Math.hypot(p.x-t.x,p.z-t.z)/R,p.x,p.z),zone=zoneDe(f);let w,l,sb,gap;const a=r(),b=r();
   if(zone==='ens'){w=40+a*18;l=11.5;sb=11+b*4;gap=12+b*5}else if(zone==='zi'){w=22+a*22;l=18+b*10;sb=6;gap=6+b*4}
   else if(zone==='core'){w=LG[0]+a*(LG[1]-LG[0]);l=t.pf?12.5+b*2:10+b*2.5;sb=0;gap=0}
   else if(zone==='inner'){w=LG[0]*.95+a*(LG[1]-LG[0]);l=9.5+b*2;sb=rang?0:2.2;gap=rang?0:2.5}
   else if(zone==='sub'){w=8+a*3.5;l=8.5+b*2;sb=3.5+zr*2.5;gap=5+b*4}else{w=17+a*5;l=11+b*3;sb=8;gap=14}
   const rest=bout-s;const serre=gap===0;if(serre&&rest<w*1.55&&rest>w)w=Math.min(w*1.24,rest/ (rest>w*1.24?2:1));
   let ok=false,S=null;
   /* la plus petite parcelle possible passe-t-elle ? sinon inutile d'essayer les autres */
   if(serre){const w2=Math.max(4.7,w*.62),l2=l*.62,q0=at(e,s),q1=at(e,Math.min(e.len,s+w2)),L=Math.hypot(q1.x-q0.x,q1.z-q0.z)||1,ux=(q1.x-q0.x)/L,uz=(q1.z-q0.z)/L,off=hw+sb+l2/2,cx=q0.x+ux*w2/2-uz*side*off,cz=q0.z+uz*w2/2+ux*side*off;if(W.h0At(cx,cz)<1||surRue(cx,cz,ux,uz,w2/2-.6,l2/2-.6,e.id)){s+=1.6;prev=null;continue}}
   for(const kl of serre?[1,.8,.62]:[1,.8]){for(const kw of serre?[1,.8,.62]:[1]){const w2=w*kw,l2=l*kl;if(w2<4.6)break;const q0=at(e,s),q1=at(e,Math.min(e.len,s+w2));let ux=q1.x-q0.x,uz=q1.z-q0.z;const L=Math.hypot(ux,uz);if(L<w2*.6)continue;ux/=L;uz/=L;
     /* façade sur la corde : les façades voisines se touchent même dans une rue courbe */
     const nx=-uz*side,nz=ux*side,m=at(e,Math.min(e.len,s+w2/2));let bomb=0;for(const qq of[q0,m,q1])bomb=Math.max(bomb,(qq.x-q0.x)*nx+(qq.z-q0.z)*nz);if(bomb>2.4)continue;
     const off=hw+sb+bomb+l2/2,cx=q0.x+ux*w2/2+nx*off,cz=q0.z+uz*w2/2+nz*off;
     if(cx<30||cz<30||cx>WD.MW-30||cz>WD.MD-30||(ET&&Math.hypot(cx-ET.x,cz-ET.z)<40))continue;
     S={x:cx,z:cz,ux,uz,hw:w2/2-(serre?.45:-.5),hl:l2/2-(serre?.7:-.5),w:w2,l:l2};
     let hmin=1e9,hmax=-1e9;for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const h=W.h0At(cx+ux*i*w2/2+nx*j*l2/2,cz+uz*i*w2/2+nz*j*l2/2);hmin=Math.min(hmin,h);hmax=Math.max(hmax,h)}if(hmin<1||hmax-hmin>6.5)continue;
     if(t.parks.some(q=>Math.hypot(q.x-cx,q.z-cz)<q.r+Math.max(w2,l2)*.55))continue;
     if(surRue(cx,cz,ux,uz,w2/2,l2/2,e.id))continue;if(pris(S,serre?prev:null))continue;ok=true;break}if(ok)break}
   if(!ok){s+=1.2;prev=null;continue}
   const th=Math.atan2(S.uz,S.ux),f2=zf(Math.hypot(S.x-t.x,S.z-t.z)/R,S.x,S.z);
   const slot=new Parcelle({x:S.x,z:S.z,w:S.w,l:S.l,ry:-(th+(side>0?Math.PI:0)),f:f2,zone,e:e.id,d:D+s*.002,c:r(),h:r(),k:r(),cap:ZCAP[zone][ti]*KC*(serre?S.w/((LG[0]+LG[1])/2):1),ux:S.ux,uz:S.uz,hw:S.hw,hl:S.hl,s0:s,side,sb,gap});
   if(zone==='zi')slot.d=R*.16+slot.d*.03;else if(zone==='ens')slot.d=R*.2+slot.d*.03;
   t.slots.push(slot);put(slot);prev=slot;s+=S.w+gap}}
 /* une rue presque sans maison n'a pas lieu d'exister : on ne la construit pas (pas de rue pavée au milieu des prés) */
 const F=new Map();for(const S of t.slots)F.set(S.e,(F.get(S.e)||0)+S.w+(S.zone==='sub'?6:0));t.slots=t.slots.filter(S=>{const e=RD.edges[S.e];return e.dist||e.main||e.av||F.get(S.e)>e.len*.7});
 t.slots.sort((a,b)=>a.d-b.d);let c=0;t.cum=t.slots.map(s=>c+=s.cap)}}
/* contrôle : longueur de façade manquante entre deux bâtiments d'un même côté de rue, au centre */
SLOT7.audit=function(){let run=0,trou=0,n=0,trav=0,tot=0;const ex=[];for(const t of W.towns){const N=townCount(t),M=new Map();for(let k=0;k<N;k++){const S=t.slots[k];tot++;if(S.zone!=='core')continue;/* un monument ou une place à cet endroit n'est pas un trou */const q=S.e+':'+S.side;let L=M.get(q);if(!L)M.set(q,L=[]);L.push(S)}
  for(const L of M.values()){L.sort((a,b)=>a.s0-b.s0);for(let i=1;i<L.length;i++){const g=L[i].s0-L[i-1].s0-L[i-1].w;run+=L[i].w;if(g>1.5){trou+=g;n++;if(ex.length<5)ex.push([t.name,L[i].x|0,L[i].z|0,g|0])}}}}
 return{batiments:tot,facade_m:Math.round(run),trous:n,trou_m:Math.round(trou),ex}};
