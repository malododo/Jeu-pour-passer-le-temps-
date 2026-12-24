/* PARIS PAR ARRONDISSEMENTS (refonte, phase 8) — nouvelles parties.
   1. Les grands axes sont dessinés à la main d'après le vrai Paris : quais, ponts, Rivoli, Grands Boulevards, Haussmann, Étoile et ses
      douze avenues, Sébastopol, Saint-Germain, Saint-Michel, Raspail, Montparnasse, boulevards extérieurs, Maréchaux.
   2. Entre eux, chaque quartier est découpé en îlots : une rue va toujours d'une rue à une autre. Il ne peut donc plus y avoir
      de cul-de-sac, de rue isolée ni de rue qui s'arrête devant un pont.
   Repère : u le long de la Seine (l'ouest est négatif), s la distance au fleuve (la rive droite, au nord, est négative), en fractions du rayon. */
'use strict';
const PARIS7={};
(function(){
const hy=Math.hypot;
const aire=P=>{let a=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];a+=p.x*q.z-q.x*p.z}return a/2};
const dedans=(P,x,z)=>{let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a.z>z)!==(b.z>z)&&x<(b.x-a.x)*(z-a.z)/(b.z-a.z)+a.x)r=!r}return r};
const dBord=(P,x,z)=>{let m=1e9;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1)));m=Math.min(m,hy(a.x+dx*t-x,a.z+dz*t-z))}return m};
PARIS7.dedans=dedans;
/* réseau : enlève les bouts sans issue, puis rend les îlots (faces du graphe) */
function reseau(net){const E=net.pieces.map(p=>({A:net.find(p.a).id,B:net.find(p.b).id,pts:p.pts,pl:p.pl})).filter(e=>e.A!==e.B);
 const vu=new Set(),U=[];for(const e of E){let L=0;for(let i=1;i<e.pts.length;i++)L+=hy(e.pts[i].x-e.pts[i-1].x,e.pts[i].z-e.pts[i-1].z);e.L=L;const m=e.pts[e.pts.length>>1],k=Math.min(e.A,e.B)+'_'+Math.max(e.A,e.B)+'_'+Math.round(L/6);if(L<1||vu.has(k))continue;vu.add(k);const a=net.nodes[e.A],b=net.nodes[e.B];e.pts=e.pts.slice();e.pts[0]={x:a.x,z:a.z};e.pts[e.pts.length-1]={x:b.x,z:b.z};U.push(e)}
 let R=U,coupe=0;for(;;){const d=new Map();for(const e of R)for(const n of[e.A,e.B])d.set(n,(d.get(n)||0)+1);const S=R.filter(e=>d.get(e.A)>1&&d.get(e.B)>1);if(S.length===R.length)break;coupe+=R.length-S.length;R=S}
 return{E:R,coupe}}
function ilots(net,E){const out=new Map(),H=[];for(const e of E){const f={e,P:e.pts,a:e.A,b:e.B},g={e,P:e.pts.slice().reverse(),a:e.B,b:e.A};f.r=g;g.r=f;H.push(f,g)}
 for(const h of H){let q=h.P[1],i=1;while(i<h.P.length-1&&hy(q.x-h.P[0].x,q.z-h.P[0].z)<4)q=h.P[++i];h.an=Math.atan2(q.z-h.P[0].z,q.x-h.P[0].x);if(!out.has(h.a))out.set(h.a,[]);out.get(h.a).push(h)}
 for(const L of out.values()){L.sort((a,b)=>a.an-b.an);L.forEach((h,i)=>h.sv=L[(i+1)%L.length])}
 const F=[];for(const h of H){if(h.vu)continue;const P=[];let c=h,g=0;while(!c.vu&&g++<4000){c.vu=1;for(let i=0;i<c.P.length-1;i++)P.push(c.P[i]);const L=out.get(c.b),k=L.indexOf(c.r);c=L[(k+1)%L.length]}F.push(P)}return F}
/* découpe un îlot trop grand par une rue droite, à peu près perpendiculaire à ses bords et loin des carrefours */
/* la façade se met d'équerre avec la rue qu'elle regarde */
const rueDevant=(P,c,ry)=>{let b=null,bd=1e9;for(let i=0;i<P.length;i++){const A=P[i],C=P[(i+1)%P.length],dx=C.x-A.x,dz=C.z-A.z,L=dx*dx+dz*dz;if(L<4)continue;const t=Math.max(0,Math.min(1,((c.x-A.x)*dx+(c.z-A.z)*dz)/L)),x=A.x+dx*t-c.x,z=A.z+dz*t-c.z,a=Math.atan2(x,z),e=Math.abs(Math.atan2(Math.sin(a-ry),Math.cos(a-ry))),d=hy(x,z)*(1+e*.8);if(e<1.25&&d<bd){bd=d;let n=Math.atan2(dz,-dx);if(Math.cos(n-a)<0)n+=Math.PI;b=n}}return b==null?ry:b};
const RES=[],gene=(A,C)=>RES.some(([x,z,q])=>{const dx=C.x-A.x,dz=C.z-A.z,t=Math.max(0,Math.min(1,((x-A.x)*dx+(z-A.z)*dz)/(dx*dx+dz*dz||1)));return hy(A.x+dx*t-x,A.z+dz*t-z)<q+5});
const DECO={};/* penchant de chaque quartier : dans les faubourgs, les rues suivent les anciens chemins de village, pas un quadrillage */
function decoupe(P,Lmax,out,r,prof=0){if(prof>9||P.length<3)return;let x0=0,z0=0;for(const p of P){x0+=p.x;z0+=p.z}x0/=P.length;z0/=P.length;
 let best=null;for(let k=0;k<18;k++){const a=k*Math.PI/18,c=Math.cos(a),s=Math.sin(a);let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const p of P){const u=p.x*c+p.z*s,v=-p.x*s+p.z*c;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}const A=(u1-u0)*(v1-v0);if(!best||A<best.A)best={A,a:u1-u0>=v1-v0?a:a+Math.PI/2,l:Math.max(u1-u0,v1-v0),w:Math.min(u1-u0,v1-v0),um:(u0+u1)/2,vm:(v0+v1)/2,a0:a}}
 if(DECO.n){const q=DECO.n(x0/330,z0/330),d=DECO.d(x0,z0);DECO.k=Math.round((q-.5)*13*d);DECO.f=Math.round((DECO.n(x0/210+9,z0/210+4)-.5)*8*d)}else DECO.k=DECO.f=0;const lm=Lmax(x0,z0);if(best.l<=lm||Math.abs(aire(P))<lm*lm*.42)return;
 const n=P.length,coin=[];for(let i=0;i<n;i++){let j=i,k=i,d=0;while(d<6&&j>i-n){d+=hy(P[(j+n)%n].x-P[(j-1+n)%n].x,P[(j+n)%n].z-P[(j-1+n)%n].z);j--}d=0;while(d<6&&k<i+n){d+=hy(P[k%n].x-P[(k+1)%n].x,P[k%n].z-P[(k+1)%n].z);k++}const a=P[(j+n)%n],b=P[i],c=P[k%n],q=Math.atan2(b.z-a.z,b.x-a.x)-Math.atan2(c.z-b.z,c.x-b.x);if(Math.abs(Math.atan2(Math.sin(q),Math.cos(q)))>.42)coin.push(b)}
 const cx=best.um*Math.cos(best.a0)-best.vm*Math.sin(best.a0),cz=best.um*Math.sin(best.a0)+best.vm*Math.cos(best.a0),ax=Math.cos(best.a),az=Math.sin(best.a);
 for(const[dm,am]of[[25,.5],[18,.68],[13,.85]]){let B=null;for(let fi=-6;fi<=6;fi++)for(let k=-5;k<=5;k++){const o=fi/6*.3*best.l,an=best.a+Math.PI/2+k*.09,dx=Math.cos(an),dz=Math.sin(an),ox=cx+ax*o,oz=cz+az*o,X=[];
   for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],ex=b.x-a.x,ez=b.z-a.z,den=dx*ez-dz*ex;if(Math.abs(den)<1e-9)continue;const t=((a.x-ox)*ez-(a.z-oz)*ex)/den,u=((a.x-ox)*dz-(a.z-oz)*dx)/den;if(u<0||u>=1)continue;const l=hy(ex,ez)||1;X.push({t,i,x:ox+dx*t,z:oz+dz*t,bi:Math.abs((ex*dx+ez*dz)/l)})}
   if(X.length<2)continue;X.sort((a,b)=>a.t-b.t);for(let j=0;j<X.length-1;j+=1){const A=X[j],C=X[j+1],L=C.t-A.t;if(L<38||!dedans(P,(A.x+C.x)/2,(A.z+C.z)/2))continue;if(A.bi>am||C.bi>am||gene(A,C))continue;if(coin.some(q=>hy(q.x-A.x,q.z-A.z)<dm||hy(q.x-C.x,q.z-C.z)<dm))continue;
    const sc=Math.abs(fi-(DECO.f||0))*.16+Math.abs(k-(DECO.k||0))*.1+(A.bi+C.bi)*1.2+L/best.w*.4+r()*.05;if(!B||sc<B.sc)B={sc,A,C}}}
  if(!B)continue;const{A,C}=B,cut=(p,q)=>{const o=[{x:p.x,z:p.z}];let i=(p.i+1)%n,g=0;while(g++<=n){o.push(P[i]);if(i===q.i)break;i=(i+1)%n}o.push({x:q.x,z:q.z});return o},P1=cut(A,C),P2=cut(C,A);
  if(Math.min(Math.abs(aire(P1)),Math.abs(aire(P2)))<1700)continue;const m=Math.max(1,Math.ceil(hy(C.x-A.x,C.z-A.z)/10)),L=[];for(let i=0;i<=m;i++)L.push({x:A.x+(C.x-A.x)*i/m,z:A.z+(C.z-A.z)*i/m});out.push(L);decoupe(P1,Lmax,out,r,prof+1);decoupe(P2,Lmax,out,r,prof+1);return}}
PARIS7.reseau=reseau;PARIS7.ilots=ilots;PARIS7.decoupe=decoupe;PARIS7.aire=aire;PARIS7.dBord=dBord;
PARIS7.streets=function(t,node,edge){const F=parisFrame(t),{R,vr,cs,wi,wH,L2W,Li}=F,r=rng(t.seed^71993),PL=[];t.plan='paris';
 const at=(u,s)=>{const a=Math.abs(s),b=a<.15?1:Math.max(.5,1-(a-.15)*.75);return L2W(u*R,vr(u*R)*b+s*R)},off=u=>(wH(u)+wi(u)+13)/cs(u),qu=(u,sd)=>L2W(u*R,vr(u*R)+sd*off(u*R));
 const pt=p=>p[1]==='N'?qu(p[0],-1):p[1]==='S'?qu(p[0],1):at(p[0],p[1]);
 const seg=(a,b)=>{const n=Math.max(1,Math.ceil(hy(b.x-a.x,b.z-a.z)/10)),o=[];for(let i=0;i<=n;i++)o.push({x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n});return o};
 /* rue droite d'un point à l'autre ; boulevard courbe qui passe par tous ses points */
 const droit=(L,o={})=>{const Q=L.map(pt),p=[Q[0]];for(let i=1;i<Q.length;i++)p.push(...seg(Q[i-1],Q[i]).slice(1));PL.push({pts:p,main:1,snap:9,...o})};
 const courbe=(L,o={})=>{const Q=L.map(pt),p=[Q[0]];for(let i=1;i<Q.length;i++){const a=Q[Math.max(0,i-2)],b=Q[i-1],c=Q[i],d=Q[Math.min(Q.length-1,i+1)],n=Math.max(2,Math.ceil(hy(c.x-b.x,c.z-b.z)/10));for(let k=1;k<=n;k++){const f=k/n,g=f*f,h=g*f,m=(A,B,C,D)=>.5*(2*B+(C-A)*f+(2*A-5*B+4*C-D)*g+(3*B-A-3*C+D)*h);p.push(k===n?c:{x:m(a.x,b.x,c.x,d.x),z:m(a.z,b.z,c.z,d.z)})}}PL.push({pts:p,main:1,snap:9,...o})};
 const AV={av:1},UM=.98;
 /* quais des deux rives, d'un pont des Maréchaux à l'autre */
 for(const sd of['N','S']){const p=[];for(let u=-UM*R;u<=UM*R+1;u+=9)p.push(qu(Math.min(UM,u/R),sd==='N'?-1:1));PL.push({pts:p,main:1,av:1,snap:9})}
 /* île de la Cité : le tour de l'île, et quatre petits ponts */
 {const l=[],e=.74;for(let k=0;k<=36;k++){const a=k/36*2*Math.PI,u=Math.cos(a)*Li*e;l.push(L2W(u,vr(u)+Math.sign(Math.sin(a))*Math.max(0,wi(u)-14)/cs(u)*Math.min(1,Math.abs(Math.sin(a))*1.6)))}l[36]=l[0];PL.push({pts:l,isl:1,snap:0});
  for(const u of[-.05,.05])for(const sd of[-1,1]){const A=L2W(u*R,vr(u*R)+sd*(wi(u*R)-14)/cs(u*R)),B=qu(u,sd);PL.push({pts:seg(A,B),main:1,bridge:1,snap:14})}}
 /* ponts sur toute la largeur du fleuve : Garigliano, Grenelle, Iéna, Alexandre-III, Concorde, Sully, Austerlitz, Bercy, Tolbiac, National */
 /* île Saint-Louis : sa grande rue, et deux ponts à chaque bout */
 const SL0=.18,SL1=.29;{const p=[];for(let k=0;k<=18;k++){const u=SL0+(SL1-SL0)*k/18;p.push(L2W(u*R,vr(u*R)))}PL.push({pts:p,main:1,isl:1,snap:0});for(const u of[SL0,SL1])for(const sd of[-1,1])PL.push({pts:seg(L2W(u*R,vr(u*R)),qu(u,sd)),main:1,bridge:1,snap:14})}
 const PO=[-UM,-.74,-.56,-.33,-.2,.38,.58,.78,UM];for(const u of PO)PL.push({pts:seg(qu(u,-1),qu(u,1)),main:1,bridge:1,av:u===-.2||u===-.74||u===.58||Math.abs(u)===UM?1:0,snap:12});
 /* Maréchaux : la limite de la ville, un anneau fermé */
 for(const sd of[-1,1]){const L=[[-UM,sd<0?'N':'S']];for(let k=1;k<16;k++){const a=Math.PI*(1-k/16);L.push([Math.cos(a)*UM,sd*(.06+.72*Math.sin(a))])}L.push([UM,sd<0?'N':'S']);courbe(L,AV)}
 /* ----- rive droite ----- */
 const ET=[-.5,-.37],CO=[-.2,-.155],MA=[-.19,-.27],OP=[-.06,-.32],BD=[.075,-.36],RE=[.22,-.35],BA=[.27,-.165],NA=[.7,-.3],GE=[.1,-.55],BB=[.0,-.63],CH=[.062,-.165];
 droit([[-.2,'N'],CO],AV);droit([CO,[-.06,-.155],CH,[.2,-.165],BA],AV);/* Rivoli, Saint-Antoine */
 droit([[-.06,'N'],[-.06,-.155]]);droit([CO,MA]);courbe([MA,OP,BD,RE,BA],AV);droit([OP,[-.035,-.155]],AV);/* avenue de l'Opéra */
 droit([[.05,'N'],CH,BD,GE],AV);droit([GE,[.115,-.66]]);/* Sébastopol, gare de l'Est */
 droit([RE,GE,BB,[-.03,-.77]],AV);/* Magenta, Barbès, Ornano */
 droit([RE,[.45,-.325],NA],AV);droit([BA,[.48,-.23],NA]);droit([[.38,'N'],[.46,-.15],NA],AV);droit([BA,[.46,-.15],[.66,-.12],[.9,-.2]]);droit([[SL1,'N'],BA],AV);
 courbe([[-.74,'N'],[-.68,-.2],[-.62,-.3],ET],{});/* Passy, Trocadéro */
 courbe([ET,[-.38,-.55],[-.2,-.61],BB,[.115,-.66],[.3,-.62],[.48,-.53],[.62,-.42],NA,[.67,-.16],[.58,'N']],AV);/* boulevards extérieurs */
 courbe([[-.36,-.405],[-.2,-.395],[-.06,-.4],BD],AV);/* Haussmann */
 droit([RE,[.36,-.5],[.45,-.74]]);droit([RE,[.52,-.505]]);droit([[.3,-.62],[.28,-.77]]);droit([MA,[-.2,-.395],[-.2,-.61],[-.24,-.76]]);droit([OP,[-.06,-.4],[-.09,-.61]]);droit([NA,[.93,-.3]],AV);
 /* l'Étoile : la place ronde et ses douze avenues */
 const E=pt(ET);t.etoile=E;{const c=[];for(let k=0;k<=30;k++){const a=k/30*2*Math.PI;c.push({x:E.x+Math.cos(a)*38,z:E.z+Math.sin(a)*38})}c[30]=c[0];PL.push({pts:c,main:1,av:1,snap:0});
  const but=[[CO,1],[[-.36,-.405],1],[[-.29,-.585],0],[[-.44,-.62],0],[[-.56,-.62],0],[[-.68,-.56],0],[[-.81,-.46],1],[[-.9,-.32],1],[[-.8,-.2],0],[[-.66,-.24],0],[[-.56,'N'],0],[[-.4,'N'],1]];
  for(const[b,av]of but){const B=pt(b),l=hy(B.x-E.x,B.z-E.z);PL.push({pts:seg({x:E.x+(B.x-E.x)/l*38,z:E.z+(B.z-E.z)/l*38},B),main:1,av,snap:40,et:1})}}
 /* ----- rive gauche ----- */
 const LU=[.015,.2],PR=[.02,.42],DE=[-.01,.52],IT=[.25,.58],MO=[-.19,.41],EM=[-.47,.29],IN=[-.33,.2],GO=[.2,.42];
 courbe([[-.2,'S'],[-.13,.15],LU,[.1,.17],[SL0,'S']],AV);/* Saint-Germain */
 droit([[.05,'S'],LU,PR,DE],AV);/* Saint-Michel */
 courbe([IN,[-.28,.33],MO,PR,GO],AV);courbe([[-.13,.15],[-.13,.31],DE],AV);droit([[-.1,.17],MO]);/* Montparnasse, Raspail, Rennes */
 droit([[.38,'S'],IT],AV);courbe([[-.74,'S'],[-.62,.24],[-.4,.41],[-.2,.5],DE,[.12,.57],IT,[.46,.4],[.58,'S']],AV);/* boulevards extérieurs sud */
 droit([[-.33,'S'],IN],AV);droit([[-.56,'S'],[-.52,.31]]);droit([[-.42,'S'],[-.415,.27]]);droit([[-.64,.2],EM,IN],{});/* Invalides, Champ-de-Mars, École militaire */
 droit([DE,[-.09,.77]],AV);droit([DE,[.08,.77]]);droit([IT,[.31,.75]],AV);droit([MO,[-.35,.72]],AV);droit([EM,[-.62,.59]]);droit([[.78,'S'],[.52,.36],[.42,.7]]);droit([GO,IT]);droit([LU,[.13,.29],GO]);droit([[-.415,.27],[-.4,.41]]);
 droit([LU,[-.11,.215]]);droit([[-.13,.355],[.018,.36]]);/* bords du Luxembourg */
 droit([[.3,-.62],[.42,-.72]]);/* Buttes-Chaumont */
 for(const p of PL)for(const q of p.pts)if(q.x<40||q.z<40)console.warn('Paris hors carte');
 /* premier réseau, puis îlots */
 const n1=planarize(PL,9),g1=reseau(n1);
 const parcs=[['tour',[-.485,.15]],['tui',[-.13,-.105]],['lux',[-.06,.285]],['but',[.4,-.6]],
  /* îlots réservés aux grands monuments : lieu, puis point vers lequel il regarde */['louvre',[-.005,-.105],[-.2,-.105]],['concorde',[-.235,-.115],[-.12,-.105]],['grandpalais',[-.34,-.13],[-.3,0]],['madeleine',[-.155,-.225],[-.17,-.13]],['pantheon',[.075,.27],[-.06,.285]],['invalides',[-.27,.255],[-.29,.05]],['trocadero',[-.487,-.125],[-.485,.15]],['pompidou',[.1,-.225],[.02,-.2]],['tourmp',[-.16,.375],[-.1,.17]]].map(([n,p,v])=>({n,q:pt(p),v:v&&pt(v)}));t.parks=[];t.sites11={};RES.length=0;const LX=[pt([-.06,.23]),pt([-.06,.34])],AXE={lux:LX,tui:[pt([-.07,-.105]),pt([-.19,-.105])],tour:[pt([-.56,.1]),pt([-.47,.29])],but:[pt([.36,-.6]),pt([.44,-.6])]};t.parkPoly=[];
 const rues=[],f1=ilots(n1,g1.E);let nf=0;for(const P of f1){const A=aire(P);if(Math.abs(A)<900)continue;/* la face extérieure tourne en sens inverse */if(P.length>3&&A>0===(PARIS7.sens??(PARIS7.sens=f1.reduce((s,Q)=>Math.abs(aire(Q))>Math.abs(s)?aire(Q):s,0)>0)))continue;
  let eau=0,n=0,x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of P){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);z0=Math.min(z0,p.z);z1=Math.max(z1,p.z)}for(let i=1;i<9;i++)for(let j=1;j<9;j++){const x=x0+(x1-x0)*i/9,z=z0+(z1-z0)*j/9;if(dedans(P,x,z)){n++;if(W.h0At(x,z)<.5)eau++}}if(n&&eau/n>.18)continue;
  /* monuments : l'îlot garde ses rues et ses immeubles, sauf dans un cercle autour du monument */
  const RR={louvre:0,concorde:50,grandpalais:38,madeleine:36,pantheon:36,invalides:64,trocadero:78,pompidou:38,tourmp:26};
  const LK=parcs.filter(k=>!k.ok&&dedans(P,k.q.x,k.q.z));let garde=false;for(const pk of LK){let b=pk.q,bd=dBord(P,b.x,b.z),c=null,cd=1e9;const rr=(pk.v?RR[pk.n]:0)||0,pris=(x,z)=>RES.some(q=>hy(q[0]-x,q[1]-z)<q[2]+rr+4);if(rr&&bd>rr+4&&!pris(b.x,b.z)){c=b;cd=Math.max(0,bd-rr-9)*1.6}
   for(let i=1;i<40;i++)for(let j=1;j<40;j++){const x=x0+(x1-x0)*i/40,z=z0+(z1-z0)*j/40;if(!dedans(P,x,z))continue;const d=dBord(P,x,z);if(d>bd&&!pris(x,z)){bd=d;b={x,z}}if(rr&&d>rr+4&&!pris(x,z)){const e=hy(x-pk.q.x,z-pk.q.z)*.6+Math.max(0,d-rr-9)*1.6;/* au bord d'une rue, pas perdu au milieu de l'îlot */if(e<cd){cd=e;c={x,z}}}}
   pk.ok=1;if(rr){c=c||b;t.sites11[pk.n]={x:c.x,z:c.z,r:rr,ry:pk.n==='trocadero'?Math.atan2(pk.v.x-c.x,pk.v.z-c.z):rueDevant(P,c,Math.atan2(pk.v.x-c.x,pk.v.z-c.z)),P,q:pk.q};RES.push([c.x,c.z,rr])}
   else{garde=true;t.parkPoly.push(P);if(pk.v)t.sites11[pk.n]={x:b.x,z:b.z,r:bd,ry:rueDevant(P,b,Math.atan2(pk.v.x-pk.q.x,pk.v.z-pk.q.z)),P,q:pk.q};else t.parks.push({poly:P,kind:pk.n,axe:AXE[pk.n]&&Math.atan2(AXE[pk.n][1].x-AXE[pk.n][0].x,AXE[pk.n][1].z-AXE[pk.n][0].z),x:b.x,z:b.z,r:Math.max(24,Math.min(120,bd-13)),main:pk.n==='tour',...(pk.n==='lux'?{lux:1,vry:Math.atan2(LX[1].x-LX[0].x,LX[1].z-LX[0].z)}:{})})}}
  if(garde)continue;
  nf++;if(!DECO.n){DECO.n=mkNoise(t.seed+515);DECO.d=(x,z)=>Math.max(0,Math.min(1,(hy(x-t.x,z-t.z)/R-.35)*2.6))}decoupe(P,(x,z)=>{const d=hy(x-t.x,z-t.z)/R,q=DECO.n(x/260+3,z/260+7);return d<.4?128:d<.7?120+q*50:104+q*120},rues,r)}DECO.n=null;
 const PL2=g1.E.map(e=>({pts:e.pts,main:e.pl.main,av:e.pl.av,bridge:e.pl.bridge,isl:e.pl.isl,snap:0}));for(const p of rues)PL2.push({pts:p,snap:4});
 const n2=planarize(PL2,.01),g2=reseau(n2);
 /* tout doit tenir d'un seul bloc */
 const adj=new Map();for(const e of g2.E)for(const[a,b]of[[e.A,e.B],[e.B,e.A]]){if(!adj.has(a))adj.set(a,[]);adj.get(a).push(b)}let K=new Set();const seen=new Set();for(const s of adj.keys()){if(seen.has(s))continue;const c=new Set([s]),Q=[s];seen.add(s);while(Q.length)for(const y of adj.get(Q.pop()))if(!seen.has(y)){seen.add(y);c.add(y);Q.push(y)}if(c.size>K.size)K=c}
 const map=new Map();t.rn=map;const nd=id=>{let n=map.get(id);if(!n){const q=n2.nodes[id];n=node(q.x,q.z,t);map.set(id,n)}return n};let nb=0,per=0;
 for(const e of g2.E){if(!K.has(e.A)){per++;continue}const A=nd(e.A),B=nd(e.B),d=edge(A,B,e.pts,'rue');if(e.pl.main){d.main=1;d.ever=true}/* les grands axes et les ponts sont ouverts dès le début : aucun pont sans sa rue */if(e.pl.av)d.av=1;if(e.pl.bridge)d.bridge=1;nb++}
 t.radii=[R*.12,R*.34,R*.7];t.base=[Math.atan2(E.z-t.z,E.x-t.x)];t.pos=(th,rr)=>({x:t.x+Math.cos(th)*rr,z:t.z+Math.sin(th)*rr});
 /* emplacements des grands monuments, tournés vers leur place */
 const vers=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z),O=pt([-.06,-.355]),SC=pt([-.05,-.69]),HV=pt([.12,-.11]),HA=pt([.02,-.235]);t.sites={opera:[O,vers(O,pt([-.04,-.2]))],basilique:[SC,vers(SC,pt([-.04,-.4]))],mairie:[HV,vers(HV,pt([.12,0]))],halle:[HA,vers(HA,pt([.02,-.1]))],arc:[E,0]};
 PLAN7.stat.Paris={plan:'paris',ilots:nf,rues:nb,axesPerdus:g1.coupe,bouts:g2.coupe,isoles:per,parcs:t.parks.length};return nb};
{const _p=townParis;townParis=function(t,node,edge){if(!(W.gv>=7))return _p(t,node,edge);const n0=RD.nodes.length,e0=RD.edges.length;try{if(PARIS7.streets(t,node,edge)>200)return}catch(e){console.error('Paris',e)}RD.nodes.length=n0;RD.edges.length=e0;t.parks=[];t.parkPoly=null;t.plan='secours';return _p(t,node,edge)}}
/* aucune maison dans un jardin public */
{const _m=makeSlots;makeSlots=function(t){_m(t);if(W.gv>=7&&t.butte&&t.slots){/* le village de Montmartre existe déjà en 1900 : petites maisons serrées sur la butte */const b=t.butte;for(const S of t.slots){const d=hy(S.x-b.x,S.z-b.z);if(d<270){S.mont=1;S.zone='inner';S.d=t.Rs*(.1+d/270*.25);S.cap*=.5}}t.slots.sort((a,b)=>a.d-b.d);let c=0;t.cum=t.slots.map(s=>c+=s.cap)}if(t.parkPoly&&t.slots)t.slots.forEach((S,k)=>{if(t.parkPoly.some(P=>dedans(P,S.x,S.z)))t.blocked.add(k)})}}
/* Montmartre sur sa butte : une vraie colline sous le Sacré-Cœur */
{const _pt=W.placeTowns;W.placeTowns=function(r){_pt.call(this,r);const t=this.towns&&this.towns[0];if(!(W.gv>=7)||!t||t.tier!==0)return;const F=parisFrame(t),R=t.Rs,q=F.L2W(-.05*R,F.vr(-.05*R)*.595-.69*R),G=WD.G,RR=250,H0=this.H0,Hh=this.Hh;t.butte=q;
 for(let j=Math.max(0,Math.floor((q.z-RR)/G));j<=Math.min(WD.NZ-1,Math.ceil((q.z+RR)/G));j++)for(let i=Math.max(0,Math.floor((q.x-RR)/G));i<=Math.min(WD.NX-1,Math.ceil((q.x+RR)/G));i++){const d=Math.hypot((i*G-q.x)/1.15,j*G-q.z);if(d>=RR)continue;const k=j*WD.NX+i;if(H0[k]<1.5)continue;const f=d<34?1:Math.pow(.5+.5*Math.cos(Math.PI*(d-34)/(RR-34)),1.15);H0[k]+=36*f;Hh[k]=H0[k]}}}
/* monuments à leur vraie place */
{const _pm=W.placeMarks;W.placeMarks=function(r){_pm.call(this,r);const t=this.towns[0];if(!(W.gv>=7)||!t||!t.sites)return;for(const m of this.marks){if(m.town!==t.name||!t.sites[m.type])continue;const[q,ry]=t.sites[m.type];m.x=q.x;m.z=q.z;if(m.type!=='arc')m.ry=ry;this.flatten(q.x,q.z,20,this.h0At(q.x,q.z))}}}
{const _ib=islandBridges;islandBridges=function(W2){const t=W2.towns&&W2.towns[0];if(t&&t.plan==='paris')return;return _ib(W2)}}
})();
