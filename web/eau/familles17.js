/* Point 5.16 : huit familles de ponts (pierre, brique, métal riveté, treillis, suspendu, béton, haubané, dalle).
   Chaque pont a sa famille d'origine selon la région et la largeur du fleuve ; un pont sur deux est refait au cours du siècle.
   Point 5.12 : vraies culées, le pont s'appuie toujours sur un mur. */
'use strict';
(()=>{
const hy=Math.hypot,ha=(a,b)=>{const s=Math.sin(a*12.9898+b*78.233)*43758.5453;return s-Math.floor(s)};
const cle=sp=>{const q=sp.S[sp.S.length>>1];return[Math.round(q.x/6),Math.round(q.z/6)]};
/* famille d'origine (1900) : par région, puis largeur d'eau */
const ORI={idf:['pierre','rivete','pierre','rivete'],nor:['brique','rivete','treillis','suspendu'],cha:['brique','pierre','treillis','rivete'],cen:['pierre','suspendu','treillis','pierre'],rho:['suspendu','pierre','rivete','treillis'],pro:['pierre','suspendu','treillis','rivete'],azu:['pierre','rivete','pierre','treillis'],mon:['pierre','treillis','suspendu','pierre'],alp:['treillis','pierre','suspendu','pierre']};
/* année où le pont est refait (0 : jamais) */
const refait=sp=>{const P=W.towns[0],q0=sp.S[sp.S.length>>1];if(P&&P.tier===0&&hy(q0.x-P.x,q0.z-P.z)<P.Rs*.6)return 0;/* les ponts historiques de Paris restent */const[a,b]=cle(sp),h=ha(a,b);return h<.5?1946+Math.floor(h*2*42):0};
PONT.refaits=y=>{let n=0;for(const s of PONT.spans)if(!s.viaduc&&!s.tunnel){const r=refait(s);if(r&&r<=y)n++}return n};
let vus=null,src=null;
PONT.model=sp=>{if(sp.tunnel)return'tunnel';const q=sp.S[sp.S.length>>1],reg=typeof C7!=='undefined'&&C7.region?C7.region(q.x,q.z):'idf',[a,b]=cle(sp);
 if(sp.viaduc)return /idf|nor|cha/.test(reg)&&ha(a+3,b)<.6?'viaducb':'viaduc';
 if(src!==PONT.spans){src=PONT.spans;vus=[]}
 const y=typeof year==='function'?year():1900,r=refait(sp),L=ORI[reg]||ORI.idf,k0=Math.floor(ha(a+7,b+1)*4);let C;
 if(r&&y>=r)C=r<1957?['beton','dalle']:r<1972?(sp.water>75?['beton','hauban','dalle']:['dalle','beton']):sp.water>60?['hauban','dalle','beton']:['dalle','beton'];
 else{C=[0,1,2,3].map(i=>L[(k0+i)%4]);if(sp.water<34)C=C.map(m=>m==='suspendu'?'pierre':m);if(sp.water<16)C=C.map(m=>m==='treillis'?'pierre':m)}
 /* jamais deux ponts de la même famille côte à côte */const p=vus.filter(v=>hy(v.x-q.x,v.z-q.z)<520).map(v=>v.m),m=C.find(c=>!p.includes(c))||C[0];vus.push({x:q.x,z:q.z,m});return m};
/* nombre de travées toujours impair : le milieu du fleuve reste libre pour les bateaux */
PONT.imp=v=>{let n=Math.max(1,Math.round(v));if(n%2===0)n=v>n?n+1:n-1;return n};PONT.nba=(sp,m)=>m==='viaduc'||m==='viaducb'?Math.max(1,Math.round(sp.L/16)):PONT.imp(sp.L/20);
/* une pile ne se pose jamais sur une route qui passe dessous */{let MC=new Map(),src=null;PONT.gene=(q,id)=>{if(src!==PONT.spans){if(MC.size>4000)MC.clear();src=PONT.spans}const k=Math.round(q.x)*40000+Math.round(q.z);let r=MC.get(k);if(r!==undefined)return r;r=false;for(const e of SLOT7.pres(q.x,q.z,900)){if(e.id===id||e.dead||e.cut)continue;const P=e.pts;if(Math.abs(P[0].x-q.x)>e.len+8||Math.abs(P[0].z-q.z)>e.len+8)continue;for(let m=1;m<P.length;m++){const a=P[m-1],b=P[m];if(Math.min(a.x,b.x)-8>q.x||Math.max(a.x,b.x)+8<q.x||Math.min(a.z,b.z)-8>q.z||Math.max(a.z,b.z)+8<q.z)continue;const dx=b.x-a.x,dz=b.z-a.z,f=Math.max(0,Math.min(1,((q.x-a.x)*dx+(q.z-a.z)*dz)/((dx*dx+dz*dz)||1)));if(Math.hypot(a.x+dx*f-q.x,a.z+dz*f-q.z)<7.4){r=true;break}}if(r)break}MC.set(k,r);return r}}
const K=c=>C(c),po=(g,a,b,r,c,n)=>MK.poutre(g,a,b,r,K(c));
const lit=(x,z)=>Math.min(-1,W.hAt(x,z)),ang=n=>-Math.atan2(n[0],-n[1]);
/* 5.12 : murs de culée jusqu'au sol, des deux côtés, et mur de front face à l'eau */
PONT.culees=(g,sp,S,n,N,P,pw,g0,g1,dk)=>{const br=sp.model==='brique'||sp.model==='viaducb',be=/beton|dalle|hauban/.test(sp.model),wc=K(br?'#c9785a':be?'#cfcac0':'#d3c5a8'),cc=K(br?'#ead9bd':be?'#dedad0':'#e6dabf');
 const sol=(i,o)=>{const p=P(i,o,0);return Math.min(p[1],W.hAt(p[0],p[2]))};
 for(let i=0;i<n-1;i++){if(i>=g0&&i<g1)continue;for(const sd of[1,-1]){const a=sol(i,sd*(pw+.3)),b=sol(i+1,sd*(pw+.3)),da=S[i].y-a,db=S[i+1].y-b;if(Math.max(da,db)<.14)continue;const A=P(i,sd*pw,.04),B=P(i+1,sd*pw,.04);
   KIT.Q(g,A,B,[B[0],b-.9,B[2]],[A[0],a-.9,A[2]],wc,[N[i][0]*sd,.1,N[i][1]*sd]);
   if(Math.max(da,db)>.55){/* muret arrondi sur la culée */const o=sd*(pw-.16);KIT.Q(g,P(i,o-.2*sd,0),P(i+1,o-.2*sd,0),P(i+1,o-.2*sd,.8),P(i,o-.2*sd,.8),wc,[-N[i][0]*sd,0,-N[i][1]*sd]);KIT.Q(g,P(i,o+.2*sd,0),P(i+1,o+.2*sd,0),P(i+1,o+.2*sd,.8),P(i,o+.2*sd,.8),wc,[N[i][0]*sd,0,N[i][1]*sd]);po(g,P(i,o,.8),P(i+1,o,.8),.5,br?'#ead9bd':be?'#dedad0':'#e6dabf')}}}
 for(const[i,s]of[[g0,1],[g1,-1]]){const q=S[i],b=Math.min(lit(q.x,q.z),W.hAt(q.x,q.z)-.6),h=q.y-.05-b;if(h<.5||sp.viaduc)continue;/* massif de culée aux coins ronds */const m=M4.trs(q.x,b,q.z,ang(N[i]),1,1,1);g.box(m,0,0,0,1.9,h,pw*2,wc);for(const sd of[1,-1]){const p=P(i,sd*pw,0);g.cyl(null,p[0],b,p[2],1,.95,h+.95,10,wc);g.cyl(null,p[0],b+h+.95,p[2],1.14,1.14,.22,10,cc);g.ball(null,p[0],b+h+1.2,p[2],.62,cc,7)}}};
/* tablier commun : flancs adoucis, dessous, garde-corps rond */
const tab=(g,S,N,P,pw,g0,g1,ep,fl,ds)=>{const a=K(fl),b=K(ds);for(let i=g0;i<g1;i++){for(const sd of[1,-1]){const V=[N[i][0]*sd,0,N[i][1]*sd];KIT.Q(g,P(i,sd*pw,.12),P(i+1,sd*pw,.12),P(i+1,sd*pw,-ep*.55),P(i,sd*pw,-ep*.55),a,V);KIT.Q(g,P(i,sd*pw,-ep*.55),P(i+1,sd*pw,-ep*.55),P(i+1,sd*(pw-ep*.6),-ep),P(i,sd*(pw-ep*.6),-ep),b,[V[0]*.6,-.8,V[2]*.6]);KIT.Q(g,P(i,sd*(pw-.45),.14),P(i+1,sd*(pw-.45),.14),P(i+1,sd*pw,.12),P(i,sd*pw,.12),a,[0,1,0])}const w=pw-ep*.6;KIT.Q(g,P(i,w,-ep),P(i+1,w,-ep),P(i+1,-w,-ep),P(i,-w,-ep),b,[0,-1,0])}};
const corde=(g,S,P,pw,g0,g1,c,mi)=>{for(const sd of[1,-1]){const o=sd*(pw-.14);for(let i=g0;i<g1;i+=2){const j=Math.min(g1,i+2);po(g,P(i,o,1.02),P(j,o,1.02),.14,c);if(mi)po(g,P(i,o,.55),P(j,o,.55),.08,c);po(g,P(i,o,.05),P(i,o,1.02),.12,c)}}};
const pile=(g,q,Nn,pw,dk,c,r,nb)=>{const b=lit(q.x,q.z),h=q.y-dk-b;if(h<.5)return;for(let k=0;k<nb;k++){const o=nb>1?-pw*.62+pw*1.24*k/(nb-1):0,x=q.x+Nn[0]*o,z=q.z+Nn[1]*o;g.cyl(null,x,b,z,r*1.1,r,h,10,K(c));g.cyl(null,x,b,z,r*1.7,r*1.55,Math.max(.4,1.1-b),10,K('#b9b2a4'))}};
/* pile de pierre à bouts ronds, pour le métal */
const pileP=(g,q,Nn,pw,dk)=>{const b=lit(q.x,q.z),h=q.y-dk-b,c=K('#d3c5a8');if(h<.5)return;g.box(M4.trs(q.x,b,q.z,ang(Nn),1,1,1),0,0,0,2,h,pw*2-.6,c);for(const sd of[1,-1]){const x=q.x+Nn[0]*sd*(pw-.3),z=q.z+Nn[1]*sd*(pw-.3);g.cyl(null,x,b,z,1,1,h,10,c);g.ball(null,x,b+h,z,1,K('#e6dabf'),8)}};
const ix=(S,s)=>{let k=0;while(k<S.length-1&&S[k+1].s<=s)k++;return k};
const pt=(S,N,s,o,y)=>{const i=Math.min(S.length-2,ix(S,s)),a=S[i],b=S[i+1],f=Math.max(0,Math.min(1,(s-a.s)/((b.s-a.s)||1)));return[a.x+(b.x-a.x)*f+N[i][0]*o,a.y+(b.y-a.y)*f+y,a.z+(b.z-a.z)*f+N[i][1]*o]};
PONT.FAM={
 /* métal riveté : arcs peints sous le tablier, montants et rivets */
 rivete(g,sp,S,n,N,P,pw,g0,g1){const V=['#4f7a5c','#5a7690','#8a4a3c'][Math.floor(ha(...cle(sp))*2.99)];tab(g,S,N,P,pw,g0,g1,.55,V,'#3d4a44');corde(g,S,P,pw,g0,g1,V,1);const s0=S[g0].s,L=S[g1].s-s0,na=PONT.imp(L/34);
  for(let a=0;a<na;a++){const A=s0+L*a/na+(a?1:.6),B=s0+L*(a+1)/na-(a<na-1?1:.6),nk=12;for(const o of[-pw*.86,-pw*.3,pw*.3,pw*.86]){const Y=t=>-.75-Math.min(2.7,L/na*.12)*Math.pow(Math.abs(2*t-1),2);let p=null;for(let k=0;k<=nk;k++){const t=k/nk,q=pt(S,N,A+(B-A)*t,o,Y(t));if(p)po(g,p,q,.36,V);if(Math.abs(o)>pw*.8&&k%2===0&&k>0&&k<nk){po(g,q,pt(S,N,A+(B-A)*t,o,-.4),.16,V);g.ball(null,q[0],q[1],q[2],.24,K('#e8d9a8'),5)}p=q}}if(a&&!PONT.gene(S[ix(S,s0+L*a/na)],sp.e))pileP(g,S[ix(S,s0+L*a/na)],N[ix(S,s0+L*a/na)],pw,.75)}},
 /* arc de béton à jour : deux grands arcs et des colonnettes */
 beton(g,sp,S,n,N,P,pw,g0,g1){const c='#d9d4c8';tab(g,S,N,P,pw,g0,g1,.6,c,'#b8b2a5');corde(g,S,P,pw,g0,g1,'#eceae2',0);const s0=S[g0].s,L=S[g1].s-s0,na=PONT.imp(L/48);
  for(let a=0;a<na;a++){const A=s0+L*a/na+.8,B=s0+L*(a+1)/na-.8,nk=14;for(const o of[-pw*.72,pw*.72]){let p=null;for(let k=0;k<=nk;k++){const t=k/nk,s=A+(B-A)*t,q=pt(S,N,s,o,0),d=q[1]+.2,h=Math.min(d-.2,(B-A)*.16);q[1]-=.85+h*Math.pow(2*t-1,2);if(p)po(g,p,q,.85,c);if(k>0&&k<nk&&k%2===0&&h*Math.pow(2*t-1,2)>.5)po(g,q,pt(S,N,s,o,-.5),.4,c);p=q}}if(a&&!PONT.gene(S[ix(S,s0+L*a/na)],sp.e))pile(g,S[ix(S,s0+L*a/na)],N[ix(S,s0+L*a/na)],pw,.6,c,.95,2)}},
 /* dalle : tablier mince, colonnes rondes */
 dalle(g,sp,S,n,N,P,pw,g0,g1){tab(g,S,N,P,pw,g0,g1,.5,'#e2ded4','#bdb8ac');corde(g,S,P,pw,g0,g1,'#7d8a90',1);const s0=S[g0].s,L=S[g1].s-s0,na=PONT.imp(L/22);for(let a=1;a<na;a++){const i=ix(S,s0+L*a/na),q=S[i];if(PONT.gene(q,sp.e))continue;pile(g,q,N[i],pw,.85,'#d6d1c5',.55,3);po(g,P(i,-pw*.86,-.75),P(i,pw*.86,-.75),.8,'#d6d1c5')}},
 /* haubané : un mât (ou deux) et ses câbles en éventail */
 hauban(g,sp,S,n,N,P,pw,g0,g1){tab(g,S,N,P,pw,g0,g1,.7,'#eceae4','#c2beb3');corde(g,S,P,pw,g0,g1,'#9aa6ac',1);const s0=S[g0].s,L=S[g1].s-s0,TH=Math.max(13,Math.min(28,L*.24)),M=L>150?[.27,.73]:[.42];
  for(const m of M){const s=s0+L*m,i=ix(S,s),q=S[i],b=lit(q.x,q.z),c=[q.x,q.y+TH,q.z];for(const sd of[1,-1]){const p=P(i,sd*(pw+.7),0);po(g,[p[0],b,p[2]],[p[0],q.y+.5,p[2]],1.5,'#eceae4');po(g,[p[0],q.y+.4,p[2]],c,1.2,'#eceae4')}g.ball(null,c[0],c[1],c[2],.95,K('#d8574a'),8);g.cyl(null,q.x,b,q.z,3,2.7,Math.max(.6,1-b),14,K('#c2beb3'));
   const da=M.length>1?Math.min(m,.5-Math.abs(.5-m)*1)*L*.92:0;for(let k=1;k<=7;k++)for(const d of[-1,1]){const port=M.length>1?(d*(m<.5?1:-1)>0?L*.215:L*.25):(d<0?L*m:L*(1-m))*.94,e=s+d*port*k/7;if(e<s0||e>s0+L)continue;for(const sd of[1,-1])po(g,[c[0],q.y+TH*(.62+.34*k/7),c[2]],pt(S,N,e,sd*(pw-.1),.12),.13,'#f4f3ee')}}}
};
PONT.FAM.rivete.dk=.55;PONT.FAM.beton.dk=.6;PONT.FAM.dalle.dk=.5;PONT.FAM.hauban.dk=.7;
/* 5.14 : piles (cercles avec leur hauteur) et parapets, durs pour l'auto du joueur */
PONT.piles=(X,Z,R)=>{const o=[];for(const sp of PONT.spans){if(sp.tunnel)continue;const m0=sp.S[sp.S.length>>1];if(Math.abs(m0.x-X)>R+sp.L||Math.abs(m0.z-Z)>R+sp.L)continue;const e=RD.edges[sp.e];if(!e||e.dead||!e.on)continue;const S=sp.S,m=sp.model,L=sp.L,s0=S[0].s,na=m==='viaduc'||m==='viaducb'||m==='pierre'||m==='brique'?PONT.nba(sp,m):m==='treillis'?PONT.imp(L/38):m==='rivete'?PONT.imp(L/34):m==='beton'?PONT.imp(L/48):m==='dalle'?PONT.imp(L/22):0;
  for(let a=1;a<na;a++){const i=ix(S,s0+L*a/na),q=S[i];/* la même règle que le dessin : pas de pile, donc pas de choc */if(PONT.gene(q,sp.e))continue;if(Math.abs(q.x-X)>R||Math.abs(q.z-Z)>R)continue;const b=S[Math.min(S.length-1,i+1)],c=S[Math.max(0,i-1)],dx=b.x-c.x,dz=b.z-c.z,l=hy(dx,dz)||1;for(const u of[-1,0,1])o.push([q.x-dz/l*u*(sp.hw-.6),q.z+dx/l*u*(sp.hw-.6),1.5,q.y-1.6])}}return o};
PONT.bord=(x,z,y,r)=>{if(!PONT.mq||!PONT.mq[Math.floor(z/50)*PONT.mw+Math.floor(x/50)])return null;const CG=PONT.CG,i=Math.floor(x/CG),j=Math.floor(z/CG);let b=null,bd=1e9;for(let a=i-1;a<=i+1;a++)for(let c=j-1;c<=j+1;c++){const L=PONT.grid.get(a*100000+c);if(L)for(const q of L){const s=q.s;if(!s||q.t||Math.abs(q.y-y)>2.4)continue;const dx=s.x-q.x,dz=s.z-q.z,l=hy(dx,dz);if(l<1e-3||l>20)continue;const f0=((x-q.x)*dx+(z-q.z)*dz)/l/l;if(f0<0&&(q.b||f0*l<-1.4)||f0>1&&(s.b||(f0-1)*l>1.4))continue;const f=Math.max(0,Math.min(1,f0)),ex=x-q.x-dx*f,ez=z-q.z-dz*f,o=Math.sign(ex*-dz+ez*dx)*hy(ex,ez);if(Math.abs(o)<bd){bd=Math.abs(o);const g=bd>.01?1/o:0;b={o,nx:g?ex*g:-dz/l,nz:g?ez*g:dx/l,hw:q.i.hw,q}}}}
 if(!b)return null;const lim=b.hw+.05-r;if(bd<=lim||bd>b.hw+1.2)return null;const g=Math.sign(b.o),p=b.hw+1,gx=b.q.x+b.nx*g*p,gz=b.q.z+b.nz*g*p;if(b.q.y-W.hAt(gx,gz)<.55)return null;return[-b.nx*g,-b.nz*g,bd-lim,0,1]};
/* 5.15 : place libre sous un pont ; mâts et cheminées des bateaux se couchent pour passer, comme les vraies cheminées basculantes */
PONT.tirant=(x,z,ux,uz,L)=>{if(!PONT.grid.size)return null;let h=null;for(const d of[-L*.7,-L*.35,0,L*.35,L*.7,L]){const a=x+ux*d,b=z+uz*d,y=W.h0At(a,b)<.5?PONT.deckAt(a,b):null;if(y!=null&&(h==null||y<h))h=y}return h==null?null:h-1.05};
PONT.coucher=(o,x,z,dx,dz,L,H)=>{const l=hy(dx,dz)||1,h=PONT.tirant(x,z,dx/l,dz/l,L),but=h==null?1:Math.max(.3,Math.min(1,h/H)),v=o.plie==null?1:o.plie;return o.plie=v+(but-v)*(but<v?.09:.04)};
/* l'année où un pont est refait, il change de famille sous les yeux du joueur */
{const _so=sceneObjs;let ya=0,na=-1,sd=null;sceneObjs=function(){const o=_so();if(W.gv>=7&&PONT.spans.length){const y=year();if(y!==ya||sd!==W.seed){const n=PONT.refaits(y);if(na>=0&&sd===W.seed&&n!==na)RD.needMesh=true;ya=y;na=n;sd=W.seed}}return o}}
/* une ville à deux rives a toujours un pont ouvert, relié à son centre dès 1900 */
RES17.ouvrages=()=>{const L=[],vu=new Set();for(const sp of PONT.spans){const e=RD.edges[sp.e];if(!e||e.dead||e.kind!=='route'||sp.tunnel||e.grand||vu.has(e.id))continue;const S=sp.S,n=S.length;let m=0;for(let i=0,j=0;i<n;i++){while(j<n&&S[j].s-S[i].s<8)j++;if(j>=n)break;m=Math.max(m,Math.abs(S[j].y-S[i].y)/(S[j].s-S[i].s))}if(n>1)m=Math.max(m,Math.abs(S[n-1].y-S[0].y)/Math.max(1,S[n-1].s-S[0].s));let c=0;/* deux ouvrages qui se frôlent */if(m<=.19)for(const o of PONT.spans){if(o===sp||o.e===sp.e||o.tunnel)continue;const f=RD.edges[o.e];if(!f||f.dead||vu.has(o.e))continue;const q0=o.S[o.S.length>>1],p0=S[n>>1];if(hy(q0.x-p0.x,q0.z-p0.z)>(o.L+sp.L)*.5+20)continue;for(let i=2;i<n-2&&!c;i++)for(const q of o.S)if(hy(q.x-S[i].x,q.z-S[i].z)<sp.hw+o.hw+1&&Math.abs(q.y-S[i].y)>1&&Math.abs(q.y-S[i].y)<6.5){c=1;break}if(c)break}
 if(m>.19||c){vu.add(e.id);L.push([m+c,e])}}
 L.sort((a,b)=>b[0]-a[0]);const n=RES17.retirer(L);PONT.spans=PONT.spans.filter(s=>RD.edges[s.e]&&!RD.edges[s.e].dead);PONT.recaler();RES17.st.ouvrages=[L.length,n];return n};
RES17.ouverts=()=>{let n=0;for(const t of W.towns){if(!t.rn)continue;const L=PONT.spans.filter(s=>!s.viaduc&&s.kind==='rue'&&s.water>10).map(s=>RD.edges[s.e]).filter(e=>e&&!e.dead&&!e.cut&&RD.nodes[e.a].town===t);if(!L.length)continue;const m=e=>e.pts[e.pts.length>>1];L.sort((a,b)=>hy(m(a).x-t.x,m(a).z-t.z)-hy(m(b).x-t.x,m(b).z-t.z));const b=L[0];let c=null,cd=1e9;for(const q of t.rn.values()){if(q.dead)continue;const d=hy(q.x-t.x,q.z-t.z);if(d<cd){cd=d;c=q}}if(!c)continue;b.ever=true;b.keep=true;n++;
 const D=new Map([[c.id,0]]),F=new Map(),Q=[c.id];while(Q.length){let bi=0;for(let i=1;i<Q.length;i++)if(D.get(Q[i])<D.get(Q[bi]))bi=i;const u=Q.splice(bi,1)[0];for(const id of RD.nodes[u].e){const f=RD.edges[id];if(!f||f.dead||f.cut||f.kind!=='rue')continue;const o=f.a===u?f.b:f.a,d=D.get(u)+f.len;if(!D.has(o)||d<D.get(o)){if(!D.has(o))Q.push(o);D.set(o,d);F.set(o,id)}}}
 for(let u of[b.a,b.b])for(let k=0;k<200&&F.has(u);k++){const f=RD.edges[F.get(u)];f.ever=true;u=f.a===u?f.b:f.a}}return n};
})();
