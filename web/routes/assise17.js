/* ASSISE DES RUES ET DES ROUTES (refonte, 5.19 et 8.5) — la correction à la racine de ce que le robot trouve en roulant partout.
   Le terrain est gravé sous les routes une première fois, puis les places, jardins, quais, plages et monuments le modifient encore :
   des rues se retrouvaient penchées, coupées par un talus ou au bord d'un trou. On repasse donc en tout dernier, sur le terrain fini.
   Partout où une chaussée est penchée, trop raide ou bordée d'un mur ou d'un trou, le sol est refait : plat en travers, doux en long. */
'use strict';
const ASSISE={st:{}};
(()=>{
const hy=Math.hypot,cl=(v,a,b)=>v<a?a:v>b?b:v,hwd=e=>e.av?5.4:e.ru?2.4:e.kind==='rue'?3.6:RDhw(e,3.1);
/* Chaque point de chaussée pose des règles simples au sol : même hauteur des deux côtés, bords au ras de la rue, pente douce en long.
   Les cases du terrain bougent un tout petit peu, encore et encore, jusqu'à ce que toutes les rues soient d'accord entre elles. */
/* une rue ne revient jamais sur ses pas : les bouts repliés (demi-tour de quelques mètres au carrefour) sont retirés, les angles vifs arrondis */
ASSISE.replis=function(){let rp=0,ar=0;const ang=(a,b,c)=>{const u=Math.atan2(b.z-a.z,b.x-a.x),v=Math.atan2(c.z-b.z,c.x-b.x);return Math.abs(Math.atan2(Math.sin(v-u),Math.cos(v-u)))};
 for(const e of RD.edges){if(e.dead||!e.pts||e.pts.length<3||e.isl||e.prof&&e.prof.some(q=>q.v||q.u))continue;let P=e.pts,ch=false;
  for(let g=0;g<60;g++){let w=-1,m=1.75;for(let i=1;i<P.length-1;i++){const d=ang(P[i-1],P[i],P[i+1]);if(d>m){m=d;w=i}}if(w<0)break;P=P.filter((q,i)=>i!==w);ch=true;rp++}
  P=P.filter((q,i)=>!i||i===P.length-1||hy(q.x-P[i-1].x,q.z-P[i-1].z)>.8);
  /* angle de plus de 32° au milieu d'une rue : deux passes de lissage local, les carrefours ne bougent pas */
  for(let p=0;p<3;p++){const Q=[P[0]];let c=0;for(let i=1;i<P.length-1;i++){const a=P[i-1],b=P[i],d=P[i+1];if(ang(a,b,d)<.56){Q.push(b);continue}const l1=hy(b.x-a.x,b.z-a.z),l2=hy(d.x-b.x,d.z-b.z),f1=Math.min(.4,7/l1),f2=Math.min(.4,7/l2);Q.push({x:b.x+(a.x-b.x)*f1,z:b.z+(a.z-b.z)*f1},{x:b.x+(d.x-b.x)*f2,z:b.z+(d.z-b.z)*f2});c++}Q.push(P[P.length-1]);if(!c)break;P=Q;ch=true;ar+=c}
  if(ch){e.pts=P;e.cum=[0];let c=0;for(let i=1;i<P.length;i++){c+=hy(P[i].x-P[i-1].x,P[i].z-P[i-1].z);e.cum.push(c)}e.len=c}}
 ASSISE.st.replis=rp;ASSISE.st.angles=ar;RD.mkGrid&&RD.mkGrid()};
/* une maison qui mord sur une rue (la sienne ou une rue voisine tracée après elle) est retirée */
ASSISE.maisons=function(){const G=new Map(),gk=(x,z)=>Math.floor(x/40)*1e5+Math.floor(z/40);for(const e of RD.edges){if(e.dead||e.isl||e.dig||!e.pts)continue;const hw=hwd(e)+.7;for(let i=1;i<e.pts.length;i++){const a=e.pts[i-1],b=e.pts[i],n=Math.max(1,Math.ceil(hy(b.x-a.x,b.z-a.z)/20)),q=[a,b,hw];for(let k=0;k<=n;k++){const key=gk(a.x+(b.x-a.x)*k/n,a.z+(b.z-a.z)*k/n);let L=G.get(key);if(!L)G.set(key,L=[]);if(L[L.length-1]!==q)L.push(q)}}}
 let n=0;for(const t of W.towns)t.slots.forEach((S,k)=>{if(t.blocked.has(k)||S._hid)return;const R=hy(S.w,S.l)/2,gi=Math.floor(S.x/40),gj=Math.floor(S.z/40);let P=null;for(let i=gi-1;i<=gi+1;i++)for(let j=gj-1;j<=gj+1;j++){const L=G.get(i*1e5+j);if(L)for(const[a,b,hw]of L){const dx=b.x-a.x,dz=b.z-a.z,l=hy(dx,dz)||1,f=cl(((S.x-a.x)*dx+(S.z-a.z)*dz)/(l*l),0,1);if(hy(S.x-a.x-dx*f,S.z-a.z-dz*f)>R+hw)continue;P=P||slotPoly(S,.15);const nx=-dz/l*hw,nz=dx/l*hw;if(polyHit(P,[[a.x+nx,a.z+nz],[b.x+nx,b.z+nz],[b.x-nx,b.z-nz],[a.x-nx,a.z-nz]])){t.blocked.add(k);n++;return}}}});ASSISE.st.maisons=n};
/* une montée impossible (plus de 20 %) qu'aucun terrassement n'a pu adoucir : la route est retirée quand un autre chemin dessert les mêmes lieux */
ASSISE.raides=function(){const L=[];for(const e of RD.edges){if(e.dead||e.isl||e.dig||e.bridge||!e.pts||e.len<14)continue;PONT.ici=e.id;let m=0,y0=null;for(let s=0;s<=e.len;s+=4){const p=RD.at(e,s),d=PONT.deckAt(p.x,p.z),y=d!=null?d:W.hAt(p.x,p.z);if(y0&&y0.length>1)m=Math.max(m,Math.abs(y-y0[y0.length-2])/8);(y0=y0||[]).push(y)}PONT.ici=-1;if(m>.2)L.push([m,e])}L.sort((a,b)=>b[0]-a[0]);const n=L.length?RES17.retirer(L):0;ASSISE.st.raides=[L.length,n,L.slice(0,5).map(q=>[q[1].id,Math.round(q[0]*100)])];if(n){PONT.spans=PONT.spans.filter(s=>RD.edges[s.e]&&!RD.edges[s.e].dead);PONT.recaler()}};
ASSISE.points=function(){PONT.analyse(false);const R=[];for(const e of RD.edges){if(e.dead||e.isl||!e.pts||e.pts.length<2||e.dig)continue;const S=[];let c=0;for(let i=1;i<e.pts.length;i++){const a=e.pts[i-1],b=e.pts[i],l=hy(b.x-a.x,b.z-a.z);if(l<.01)continue;const n=Math.max(1,Math.ceil(l/4)),nx=-(b.z-a.z)/l,nz=(b.x-a.x)/l;for(let k=S.length?1:0;k<=n;k++)S.push({x:a.x+(b.x-a.x)*k/n,z:a.z+(b.z-a.z)*k/n,nx,nz,s:c+l*k/n,p:0});c+=l}
  if(S.length<2)continue;PONT.ici=e.id;for(const q of S){const y=PONT.deckAt(q.x,q.z);if(y!=null)q.p=1;else if(W.h0At(q.x,q.z)<1.3)q.eau=1;/* rue au bord de l'eau, sans pont : elle a toujours un sol sec */if(y!=null&&!PONT.tunAt(q.x,q.z))q.pl=y-.12}PONT.ici=-1;
  if(e.prof)for(const r of e.prof)if(r.v||r.u){const i=Math.round(r.s/c*(S.length-1));for(let k=-2;k<=2;k++)if(S[i+k])S[i+k].p=1}
  R.push([e,S,hwd(e)])}return R};
ASSISE.faire=function(it=window.__atelier?500:40){ASSISE.replis();ASSISE.maisons();const t0=performance.now(),G=WD.G,NX=WD.NX,NZ=WD.NZ,H=W.Hh,n=NX*NZ,H1=Float32Array.from(H),M=new Uint8Array(n).fill(1);const R=ASSISE.points();
 /* l'eau ne bouge pas, sauf la case qui porte la chaussée */for(let k=0;k<n;k++)if(H[k]<.45)M[k]=0;for(const[e,S,hw]of R)for(const q of S){if(q.p)continue;const r=hw+4;for(let j=Math.max(0,Math.ceil((q.z-r)/G));j<=Math.min(NZ-1,Math.floor((q.z+r)/G));j++)for(let i=Math.max(0,Math.ceil((q.x-r)/G));i<=Math.min(NX-1,Math.floor((q.x+r)/G));i++)if(!M[j*NX+i]&&hy(i*G-q.x,j*G-q.z)<r)M[j*NX+i]=1}
 /* une règle : deux points du sol, écart permis, force */let nb=0;for(const[,S]of R)nb+=S.length;const cap=nb*7,I=new Int32Array(cap*2),F=new Float32Array(cap*4),T=new Float32Array(cap*2);let m=0;
 const pt=(o,x,z)=>{x=cl(x/G,0,NX-1.001);z=cl(z/G,0,NZ-1.001);const i=x|0,j=z|0;I[o]=j*NX+i;F[o*2]=x-i;F[o*2+1]=z-j},reg=(ax,az,bx,bz,t,f)=>{pt(m*2,ax,az);pt(m*2+1,bx,bz);T[m*2]=t;T[m*2+1]=f;m++};
 for(const[e,S,hw]of R){const rue=e.kind==='rue',g=rue?.115:.09,u=hw-.3,v=hw+2.6;for(let i=0;i<S.length;i++){const q=S[i];if(q.p)continue;reg(q.x+q.nx*u,q.z+q.nz*u,q.x-q.nx*u,q.z-q.nz*u,.03*2*u,.9);
   for(const s of[-1,1]){const x=q.x+q.nx*v*s,z=q.z+q.nz*v*s;if(W.h0At(q.x+q.nx*(v+7)*s,q.z+q.nz*(v+7)*s)>.5)reg(q.x,q.z,x,z,.4,.5)}
   for(const d of[1,3]){const o=S[i+d];if(o&&!o.p&&!S[i+1].p)reg(q.x,q.z,o.x,o.z,g*(o.s-q.s),.8)}}}
 /* un tablier de pont n'est jamais recouvert par la colline d'à côté : sous lui et sur ses bords, le sol reste plus bas */const PL=[];for(const[e,S,hw]of R)for(const q of S)if(q.pl!=null)for(const u of[-hw-3.2,-hw*.5,hw*.5,hw+3.2]){const x=cl((q.x+q.nx*u)/G,0,NX-1.001),z=cl((q.z+q.nz*u)/G,0,NZ-1.001),i=x|0,j=z|0;PL.push(j*NX+i,x-i,z-j,q.pl)}const SO=[];for(const[e,S,hw]of R)for(const q of S)if(q.eau&&!q.p)for(const u of[-hw-1,0,hw+1]){const x=cl((q.x+q.nx*u)/G,0,NX-1.001),z=cl((q.z+q.nz*u)/G,0,NZ-1.001),i=x|0,j=z|0;for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]]){const k=(j+b)*NX+i+a;if(H[k]<1.55){H[k]=1.55;M[k]=1}}SO.push(j*NX+i)}ASSISE.st.sec=SO.length/3;ASSISE.st.tabliers=PL.length/4;
 ASSISE.st.regles=m;/* mêmes triangles que W.hAt */const W4=o=>{const k=I[o],u=F[o*2],v=F[o*2+1];return u+v<=1?H[k]*(1-u-v)+H[k+1]*u+H[k+NX]*v:H[k+NX+1]*(u+v-1)+H[k+NX]*(1-u)+H[k+1]*(1-v)};
 const K=new Int32Array(8),Q=new Float32Array(8);let act=0,mx=0;for(let p=0;p<it;p++){act=0;mx=0;for(let w=0;w<m;w++){const r=p&1?m-1-w:w,d=W4(r*2)-W4(r*2+1),t=T[r*2];if(d<=t&&d>=-t)continue;const ex=d>0?d-t:d+t;if(ex<.004&&ex>-.004)continue;act++;if(Math.abs(ex)>mx)mx=Math.abs(ex);
   /* poids de chaque case dans la différence */let c=0,su=0;for(let s=0;s<2;s++){const o=r*2+s,k=I[o],a=F[o*2],b=F[o*2+1],sg=s?-1:1,L=a+b<=1?[[k,1-a-b],[k+1,a],[k+NX,b]]:[[k+NX+1,a+b-1],[k+NX,1-a],[k+1,1-b]];for(let y=0;y<3;y++){const kk=L[y][0],ww=L[y][1]*sg;if(!M[kk])continue;let z=0;while(z<c&&K[z]!==kk)z++;if(z===c){K[c]=kk;Q[c]=0;c++}Q[z]+=ww}}
   for(let z=0;z<c;z++)su+=Q[z]*Q[z];if(su<1e-4)continue;const l=-ex*T[r*2+1]/Math.max(su,.02);for(let z=0;z<c;z++)H[K[z]]+=cl(l*Q[z],-.8,.8)}
  if(p%4===3||p===it-1)for(let w=0;w<PL.length;w+=4){const k=PL[w],u=PL[w+1],v=PL[w+2],y=PL[w+3],h=u+v<=1?H[k]*(1-u-v)+H[k+1]*u+H[k+NX]*v:H[k+NX+1]*(u+v-1)+H[k+NX]*(1-u)+H[k+1]*(1-v);if(h<=y)continue;const L=u+v<=1?[[k,1-u-v],[k+1,u],[k+NX,v]]:[[k+NX+1,u+v-1],[k+NX,1-u],[k+1,1-v]];let su=0;for(const[,b]of L)su+=b*b;for(const[c,b]of L)if(b>.02&&H[c]>.45)H[c]=Math.max(.5,H[c]-(h-y)*b/su)}
  if(p===0)ASSISE.st.avant=[act,Math.round(mx*10)/10];if(act<400)break}
 ASSISE.st.apres=[act,Math.round(mx*10)/10];
 /* le changement se fond dans le terrain alentour : ni marche ni fossé à côté d'une rue refaite */
 let D=new Float32Array(n);const X=new Uint8Array(n);for(let k=0;k<n;k++){D[k]=H[k]-H1[k];if(Math.abs(D[k])>.02)X[k]=1}for(let r=0;r<2*m;r++){const k=I[r];for(const o of[0,1,NX,NX+1])X[k+o]=1}for(let w=0;w<PL.length;w+=4)for(const o of[0,1,NX,NX+1])X[PL[w]+o]=1;for(const k of SO)for(const o of[0,1,NX,NX+1]){X[k+o]=1;H[k+o]=Math.max(H[k+o],1.3)}
 for(let p=0;p<14;p++){const D2=Float32Array.from(D);for(let j=1;j<NZ-1;j++)for(let i=1;i<NX-1;i++){const k=j*NX+i;if(X[k]||H1[k]<.45)continue;const a=D[k-1],b=D[k+1],c=D[k-NX],d=D[k+NX];if(a||b||c||d)D2[k]=(a+b+c+d)*.245}D=D2}
 let ch=0;for(let k=0;k<n;k++){if(X[k]){if(M[k]&&H[k]<1.05&&H[k]!==H1[k])H[k]=Math.max(H[k],Math.min(1.05,Math.max(H1[k],1.05)));}else if(D[k])H[k]=H1[k]>=.45?Math.max(.5,H1[k]+D[k]):H1[k];if(Math.abs(H[k]-H1[k])>.02)ch++;if(W.H0!==H)W.H0[k]=H[k]}
 PONT.analyse(false);if(window.__atelier!==0)ASSISE.raides();if(PROM12.G)PROM12.prep();ASSISE.st.cases=ch;ASSISE.st.ms=Math.round(performance.now()-t0);console.log('assise '+JSON.stringify(ASSISE.st));return ASSISE.st};
{const _g=W.gen;W.gen=function(){const r=_g.apply(this,arguments);if(W.gv>=7)try{ASSISE.faire()}catch(e){console.error('assise',e)}return r}}
})();
