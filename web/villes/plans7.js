/* PLANS DE VILLES (refonte, phase 8, partie 3.3 du plan) — nouvelles parties (W.gv >= 7).
   Chaque ville est tracée comme elle s'est faite : la place, les routes qui y mènent, l'enceinte devenue boulevard,
   puis les rues de chaque quartier (sinueuses au centre, droites dans les faubourgs).
   Les grandes villes ont leur propre dessin, fait à la main d'après leur vraie forme.
   Repère d'un plan : mètres depuis le centre, x vers l'est, z vers le sud. */
'use strict';
const PLAN7={V:{},stat:{}};
(function(){
const PI=Math.PI,sq=Math.hypot;
/* carnet de tracé d'une ville */
function carnet(t,r){const S=[],CE=12,GR=new Map(),gk=(i,j)=>i*100003+j,nz=mkNoise(t.seed+77);
 const sec=(x,z)=>x>30&&z>30&&x<WD.MW-30&&z<WD.MD-30&&W.h0At(x,z)>1.1&&W.slope(x,z)<(t.perche?.62:.42)&&!SITES7.pris(t,x,z)&&(typeof BANL==='undefined'||BANL.chez(t,x,z))&&!t.parks.some(p=>sq(p.x-x,p.z-z)<p.r+6);
 const dense=P=>{const o=[P[0]];for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],n=Math.max(1,Math.ceil(sq(b.x-a.x,b.z-a.z)/4));for(let k=1;k<=n;k++)o.push({x:a.x+(b.x-a.x)*k/n,z:a.z+(b.z-a.z)*k/n})}return o};
 const pres=(x,z,R,f)=>{const n=Math.ceil(R/CE),gi=Math.floor(x/CE),gj=Math.floor(z/CE);let best=null,bd=R;for(let i=gi-n;i<=gi+n;i++)for(let j=gj-n;j<=gj+n;j++){const L=GR.get(gk(i,j));if(L)for(const q of L){const d=sq(q.x-x,q.z-z);if(d<bd&&(!f||f(q))){bd=d;best=q}}}return best&&{q:best,d:bd}};
 const para=(x,z,R,ux,uz,se)=>{const n=Math.ceil(R/CE),gi=Math.floor(x/CE),gj=Math.floor(z/CE);for(let i=gi-n;i<=gi+n;i++)for(let j=gj-n;j<=gj+n;j++){const L=GR.get(gk(i,j));if(L)for(let m=0;m<L.length;m++){const q=L[m],dx=q.x-x,dz=q.z-z;if(Math.abs(q.ux*ux+q.uz*uz)>se&&Math.sqrt(dx*dx+dz*dz)<R)return true}}return false};
 const range=(P,o)=>{const id=S.length;S.push({P,...o,id});for(let i=0;i<P.length;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],l=sq(b.x-a.x,b.z-a.z)||1,q={x:P[i].x,z:P[i].z,ux:(b.x-a.x)/l,uz:(b.z-a.z)/l,id,i};const k=gk(Math.floor(q.x/CE),Math.floor(q.z/CE));let L=GR.get(k);if(!L)GR.set(k,L=[]);L.push(q)}};
 /* ajoute une rue (coordonnées du monde) : coupée dans l'eau, et là où elle doublerait une rue déjà tracée */
 const rue=(P0,o={})=>{if(P0.length<2)return;const P=dense(P0),dg=o.dg??26,seuil=o.dans?.66:.8,/* une rue de quartier n'arrive jamais en biais (moins de 50 degrés) sur une autre */ok=P.map((p,i)=>{if(!sec(p.x,p.z)||(o.dans&&!o.dans(p.x-t.x,p.z-t.z)))return false;if(!S.length)return true;const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],l=sq(b.x-a.x,b.z-a.z)||1,ux=(b.x-a.x)/l,uz=(b.z-a.z)/l;return!para(p.x,p.z,dg,ux,uz,seuil)});
  let i=0;while(i<P.length){while(i<P.length&&!ok[i])i++;let j=i;while(j<P.length&&ok[j])j++;if((j-i)*4>=(o.min??44)){const Q=P.slice(i,j);
    /* chaque bout libre rejoint la rue voisine si elle est à portée */
    for(const fin of[0,1]){const e=fin?Q[Q.length-1]:Q[0],n=pres(e.x,e.z,34);if(n&&n.d>.5){const add=dense([e,{x:n.q.x,z:n.q.z}]).slice(1);if(add.every(p=>W.h0At(p.x,p.z)>1.1)){if(fin)Q.push(...add);else Q.unshift(...add.reverse())}}}
    range(Q,o)}i=j+1}};
 /* un pont : la seule rue qui passe au-dessus de l'eau */const pont=(P0,o)=>range(dense(P0.map(p=>({x:t.x+p[0],z:t.z+p[1]}))),o);
 const L=(x,z)=>({x:t.x+x,z:t.z+z});
 const T={t,r,nz,R:t.Rs,S,rue,pont,sec,L,
  trait:(pts,o)=>rue(lisse(pts.map(p=>L(p[0],p[1]))),o),
  anneau:(rx,rz,rot,a0,a1,o)=>{const p=[],n=Math.max(10,Math.ceil(Math.max(rx,rz)*Math.abs(a1-a0)/9));for(let k=0;k<=n;k++){const a=a0+(a1-a0)*k/n,w=1+(o&&o.irr?(nz(Math.cos(a)*1.3+7,Math.sin(a)*1.3+7)-.5)*o.irr:0),x=Math.cos(a)*rx*w,z=Math.sin(a)*rz*w;p.push(L((o.cx||0)+x*Math.cos(rot)-z*Math.sin(rot),(o.cz||0)+x*Math.sin(rot)+z*Math.cos(rot)))}rue(p,o)},
  rayon:(a,r0,r1,o={})=>{const p=[];for(let d=r0;d<=r1;d+=9){const w=(nz(d/150+a*3,a*7)-.5)*(o.ond??.35)*Math.min(1,(d-r0)/90);p.push(L(Math.cos(a+w)*d,Math.sin(a+w)*d))}rue(p,o)},
  /* quartier : rues longues espacées de su, reliées par des rues courtes espacées de sv ; irr = irrégularité 0 à 1 */
  quartier:(dans,ang,su,sv,irr,o={})=>{const c=Math.cos(ang),s=Math.sin(ang),M=t.Rs*1.35,W2=(u,v)=>L((o.cx||0)+u*c-v*s,(o.cz||0)+u*s+v*c),N=Math.ceil(M/su),off=(k,v)=>k*su+(nz(v/130+k*.37,k*1.7+3)-.5)*su*irr*1.5+((nz(k*2.3,5)-.5)*su*irr*.5);
   for(let k=-N;k<=N;k++){const p=[];for(let v=-M;v<=M;v+=10)p.push(W2(v,off(k,v)));rue(p,{dans,...o,min:55})}
   for(let k=-N;k<N;k++){const dec=irr>.12?r():0;for(let j=-Math.ceil(M/sv);j<=Math.ceil(M/sv);j++){if(irr>.12&&r()<.12)continue;const v=(j+dec+(r()-.5)*irr*.35)*sv,a=W2(v,off(k,v)),v2=v+(r()-.5)*sv*irr*.3,b=W2(v2,off(k+1,v2));rue([a,b],{dans,...o,min:16,dg:22,ru:irr>=.45&&t.tier<=2&&r()<.6})}}},
  /* rue qui suit le rivage, à recul mètres de l'eau (dir : direction de la mer) */
  rivage:(dir,larg,recul,o)=>{const ux=Math.cos(dir),uz=Math.sin(dir),p=[];let run=[];for(let v=-larg;v<=larg;v+=14){let hit=null;for(let d=-t.Rs*.4;d<t.Rs*1.3;d+=6){const x=t.x+ux*d-uz*v,z=t.z+uz*d+ux*v;if(W.h0At(x,z)<.5){hit=d;break}}if(hit!=null)run.push([v,hit-recul])}
   if(run.length<4)return null;const sm=run.map((q,i)=>{let s=0,n=0;for(let j=Math.max(0,i-3);j<=Math.min(run.length-1,i+3);j++){s+=run[j][1];n++}return[q[0],Math.min(q[1]+8,s/n)]});for(const[v,d]of sm)p.push(L(ux*d-uz*v,uz*d+ux*v));rue(p,o);return p}};
 return T}
const lisse=P=>{let p=P;for(let k=0;k<2;k++){const q=[p[0]];for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1];q.push({x:a.x*.75+b.x*.25,z:a.z*.75+b.z*.25},{x:a.x*.25+b.x*.75,z:a.z*.25+b.z*.75})}q.push(p[p.length-1]);p=q}return p};
/* direction de la mer (ou null) et d'un fleuve proche */
function mer(t){let sx=0,sz=0,n=0;for(let a=0;a<32;a++)for(let d=t.Rs*.4;d<t.Rs*1.5;d+=40){const x=t.x+Math.cos(a*PI/16)*d,z=t.z+Math.sin(a*PI/16)*d;if(W.h0At(x,z)<-.3&&W.edgeSea(x,z)){sx+=Math.cos(a*PI/16);sz+=Math.sin(a*PI/16);n++;break}}return n>2?Math.atan2(sz,sx):null}
function fleuve(t){let b=null,bd=t.Rs*1.4;for(const rv of C7.rv||[])for(let i=1;i<rv.P.length;i++){const a=rv.P[i-1],c=rv.P[i],d=sq((a[0]+c[0])/2-t.x,(a[1]+c[1])/2-t.z);if(d<bd&&(c[2]||0)>=9){bd=d;b={d,ang:Math.atan2(c[1]-a[1],c[0]-a[0]),x:(a[0]+c[0])/2-t.x,z:(a[1]+c[1])/2-t.z,n:rv.n,l:c[2]}}}return b}
PLAN7.mer=mer;PLAN7.fleuve=fleuve;
const V=PLAN7.V,dansR=(a,b)=>(x,z)=>{const d=sq(x,z);return d>=a&&d<b};
/* place centrale rectangulaire (l'église ou la cathédrale en occupe le milieu) */
const place=(T,a,b,rot,o={main:1})=>{const c=Math.cos(rot),s=Math.sin(rot),q=[[-a,-b],[a,-b],[a,b],[-a,b],[-a,-b]].map(([x,z])=>T.L(x*c-z*s,x*s+z*c));for(let i=0;i<4;i++)T.rue([q[i],q[i+1]],{...o,min:10,dg:8});/* aucune rue ne traverse la place */if(!T.t.rects)T.t.rects=[];T.t.rects.push({x:T.t.x,z:T.t.z,c,s,a:a-7,b:b-7});if(T.t.pRot===undefined)T.t.pRot=rot};
/* ---------- formes générales ---------- */
/* bourg ou ville ancienne : place, routes d'accès, tour de ville sur l'ancienne enceinte, faubourgs */
V.bourg=T=>{const{R,t,r}=T,ti=t.tier,m=mer(t),a0=r()*PI,nR=ti===1?6:ti===2?5:r()<.5?3:4;place(T,ti===1?60:ti===2?38:29,ti===1?36:ti===2?28:22,a0);
 const Rv=R*(ti===1?.5:ti===2?.52:.5);if(m!=null)T.rivage(m,R*.95,ti===1?46:38,{main:1,av:ti<=1});
 for(let k=0;k<nR;k++){const a=a0+k*2*PI/nR+(r()-.5)*.45;if(m!=null&&Math.cos(a-m)>.75)continue;T.rayon(a,ti===1?48:ti===2?36:27,R*1.24,{main:1,av:ti===1})}
 if(ti<=2)T.anneau(Rv,Rv*(.72+r()*.2),a0,0,2*PI,{main:1,av:ti===1,irr:.22});else if(r()<.6)T.anneau(Rv*1.05,Rv*.8,a0,0,2*PI,{irr:.3});
 T.quartier(ti<=2?dansR(0,Rv*.98):dansR(0,R*.8),a0+.12,ti===3?50:47,ti===3?66:60,.55);if(ti<=2)T.quartier(dansR(Rv*.8,R*1.02),a0+.12,74,104,.18)};
/* village-rue : tout le long de la route */
V.rue=T=>{const{R,r}=T,a=r()*PI,c=Math.cos(a),s=Math.sin(a),W2=(u,v)=>[u*c-v*s,u*s+v*c],b=(r()-.5)*70;T.trait([W2(-R*1.24,b),W2(-R*.5,b*.25),W2(-30,26),W2(30,26),W2(R*.5,b*-.2),W2(R*1.24,-b)],{main:1});T.trait([W2(-34,26),W2(-34,-30),W2(34,-30),W2(34,26)],{main:1,min:10,dg:10});
 for(const[u,sd,l]of[[-R*.62,1,70],[-R*.33,-1,85],[R*.3,1,90],[R*.6,-1,70]])T.trait([W2(u,sd*4),W2(u+(r()-.5)*24,sd*l)],{min:30});T.trait([W2(-34,-30),W2(-R*.33,-80),W2(-R*.7,-60)],{})};
/* village perché : les rues s'enroulent autour du sommet, reliées par des calades en escalier */
V.perche=T=>{const{R,t,r}=T,a0=r()*2*PI,Rm=Math.min(R*.9,128),sp=[];place(T,24,20,a0);const tours=2.35;for(let k=0;k<=150;k++){const f=k/150,a=a0+f*tours*2*PI,d=36+(Rm-36)*Math.pow(f,.92);sp.push(T.L(Math.cos(a)*d,Math.sin(a)*d*.86))}
 T.rue(sp,{main:1,dg:21});for(let k=0;k<7;k++){const a=a0+.4+k*2*PI/7+(r()-.5)*.3;T.rayon(a,24,Rm*(k%2?1:.72),{ond:.12,min:18,dg:14,ru:true})}T.rayon(a0+tours*2*PI,Rm-4,Math.max(R*1.24,190),{main:1,ond:.8,min:20})};
/* ---------- grandes villes, dessinées d'après leur vraie forme ---------- */
/* Rouen : cathédrale au centre, rue du Gros-Horloge, rue Jeanne-d'Arc, boulevards sur l'ancienne enceinte, quais de Seine */
V.Rouen=T=>{const{R}=T,f=fleuve(T.t),n=f?Math.atan2(-f.z,-f.x):-PI/2,A=n+PI/2,c=Math.cos(A),s=Math.sin(A),P=(u,v)=>[u*c-v*s,u*s+v*c];/* u : le long du fleuve ; v négatif : vers les collines */
 place(T,72,40,A);T.trait([P(-72,0),P(-150,-6),P(-300,-20),P(-R*1.2,-60)],{main:1});T.trait([P(72,0),P(200,-24),P(360,-10),P(R*1.2,-40)],{main:1});
 T.trait([P(-150,R*.75),P(-150,150),P(-152,-120),P(-160,-R*.62),P(-190,-R*1.24)],{av:1,main:1});T.trait([P(70,R*.75),P(70,120),P(64,-100),P(70,-R*.6),P(130,-R*1.2)],{av:1,main:1});
 T.anneau(R*.62,R*.55,A,PI*.94,PI*2.06,{av:1,main:1,irr:.1});T.rivage(n+PI,R*1.05,34,{av:1,main:1});
 T.quartier((x,z)=>sq(x,z)<R*.56,A+.06,46,58,.6);T.quartier(dansR(R*.5,R*1.02),A,74,100,.2)};
/* Le Havre : damier d'Auguste Perret, place de l'Hôtel-de-Ville, avenue Foch vers la mer, triangle vers le port */
V['Le Havre']=T=>{const{R}=T,m=mer(T.t)??PI,c=Math.cos(m),s=Math.sin(m),P=(u,v)=>[u*c-v*s,u*s+v*c];T.rivage(m,R,44,{av:1,main:1});place(T,70,48,m);
 T.trait([P(70,0),P(R*1.1,0)],{av:1,main:1});T.trait([P(-70,0),P(-R*1.24,30)],{av:1,main:1});T.trait([P(0,48),P(0,R*1.2)],{av:1,main:1});T.trait([P(0,-48),P(0,-R*1.24)],{av:1,main:1});T.trait([P(R*.55,-R*.5),P(R*.2,-R*.12),P(-10,48)],{main:1});
 T.quartier(dansR(0,R*1.02),m,66,92,0)};
/* Marseille : Vieux-Port, Canebière, rue de Rome vers le Prado, rue de la République, Panier à l'ouest du port */
V.Marseille=T=>{const{R,t}=T,h=C7.harbors[0],hx=h.x-t.x,hz=h.z-t.z,w=h.W/2+34,top=hz-h.L/2-30,Z=hz+h.L*.5-20;
 T.trait([[hx+w,Z],[hx+w,top+120],[hx+w*.7,top+36],[hx,top],[hx-w*.7,top+36],[hx-w,top+120],[hx-w,Z]],{av:1,main:1});
 T.trait([[hx,top],[hx+150,top-34],[hx+420,top-92],[R*1.24,top-190]],{av:1,main:1});T.trait([[hx+330,top-74],[hx+350,60],[hx+330,R*.6],[hx+380,R*1.24]],{av:1,main:1});T.trait([[hx-w*.7,top+36],[hx-210,top-150],[hx-330,-R*1.2]],{av:1,main:1});
 T.trait([[hx+w,top+190],[hx+260,top+170],[R*1.1,top+120]],{main:1});T.trait([[hx+150,top-34],[hx+170,-R*1.24]],{main:1});place(T,58,36,-.2);
 T.anneau(R*.95,R*.9,0,-PI*.75,PI*.38,{av:1,main:1,irr:.12});T.quartier((x,z)=>x<hx-20&&x>hx-330&&sq(x,z)<R*1.05,.5,42,50,.65);T.quartier((x,z)=>x>=hx-20&&sq(x,z)<R*1.05,-.2,58,86,.16)};
/* Nice : promenade des Anglais, Vieux-Nice serré près de la mer, place Masséna et Paillon, ville moderne en damier, port Lympia */
V.Nice=T=>{const{R,t}=T,m=mer(t)??PI/2,h=C7.harbors[1],hx=h.x-t.x,hz=h.z-t.z,w=h.W/2+32;T.rivage(m,R*1.15,40,{av:1,main:1});
 T.trait([[hx-w,hz+h.L*.3],[hx-w,hz-h.L*.3],[hx-w*.6,hz-h.L*.5-22],[hx+w*.6,hz-h.L*.5-22],[hx+w,hz-h.L*.3],[hx+w,hz+h.L*.3]],{main:1});place(T,46,36,.05);
 T.trait([[-90,-44],[-40,-150],[40,-300],[150,-R*1.2]],{av:1,main:1});T.trait([[-90,190],[-90,-44],[-110,-280],[-120,-R*1.24]],{av:1,main:1});T.trait([[-90,-44],[-300,-60],[-R*1.24,-40]],{av:1,main:1});T.trait([[-46,0],[hx-w,hz-h.L*.35]],{main:1});
 T.quartier((x,z)=>x>-80&&x<hx-w&&z>-120,.35,36,44,.6);T.quartier((x,z)=>sq(x,z)<R*1.05,.05,72,94,.05)};
/* Reims : cathédrale, place Royale, promenades en amande sur l'enceinte, rue de Vesle, avenues vers les caves */
V.Reims=T=>{const{R}=T,A=-.45,c=Math.cos(A),s=Math.sin(A),P=(u,v)=>[u*c-v*s,u*s+v*c];place(T,76,40,A);T.anneau(R*.68,R*.47,A,0,2*PI,{av:1,main:1,irr:.05});
 T.trait([P(-76,0),P(-R*.68,20),P(-R*1.24,60)],{main:1});T.trait([P(76,0),P(R*.68,-14),P(R*1.24,-60)],{av:1,main:1});T.trait([P(60,0),P(80,-R*.47),P(120,-R*1.24)],{av:1,main:1});T.trait([P(-60,20),P(-70,R*.47),P(-150,R*1.24)],{main:1});T.trait([P(R*.4,-10),P(R*.6,R*.3),P(R*.95,R*.8)],{main:1});
 T.quartier((x,z)=>{const u=x*c+z*s,v=-x*s+z*c;return(u/(R*.66))**2+(v/(R*.45))**2<1},A+.05,50,66,.45);T.quartier(dansR(R*.4,R*1.02),A,78,108,.1)};
/* Lyon : Presqu'île le long du fleuve (République, Bellecour), pentes serrées au nord, damier de la rive gauche */
V.Lyon=T=>{const{R,t}=T,f=fleuve(t),A=f?f.ang:PI/2,c=Math.cos(A),s=Math.sin(A),P=(u,v)=>[u*c-v*s,u*s+v*c];place(T,64,46,A);for(const v of[-46,46])T.trait([P(-R*1.24,v*1.3),P(-R*.5,v),P(0,v),P(R*.5,v),P(R*1.24,v*1.2)],{av:1,main:1});
 for(const u of[-R*.7,-R*.35,R*.35,R*.7])T.trait([P(u,-R),P(u+20,0),P(u,R)],{main:1});T.quartier((x,z)=>sq(x,z)<R*.45,A,48,62,.35);T.quartier(dansR(R*.4,R*1.05),A,68,96,.05)};
/* Avignon : remparts presque ovales, rue de la République de la porte à la place de l'Horloge, dédale à l'intérieur */
V.Avignon=T=>{const{R}=T;place(T,42,32,.3);T.anneau(R*.62,R*.48,.3,0,2*PI,{main:1,irr:.08,rempart:1});T.trait([[6,32],[14,R*.4],[10,R*1.24]],{av:1,main:1});T.trait([[-42,-6],[-R*.5,-20],[-R*1.24,10]],{main:1});T.trait([[42,-8],[R*.5,20],[R*1.24,-20]],{main:1});T.trait([[0,-32],[-20,-R*.5],[10,-R*1.2]],{main:1});
 T.anneau(R*.42,R*.34,.3,0,2*PI,{irr:.35});T.quartier((x,z)=>{const u=x*.955+z*.296,v=-x*.296+z*.955;return(u/(R*.77))**2+(v/(R*.59))**2<1},.3,44,56,.7);T.quartier(dansR(R*.75,R*1.05),.3,84,120,.2)};
/* Versailles : trois avenues en patte-d'oie qui convergent sur la place d'Armes, devant le château ; deux quartiers en damier */
V.Versailles=T=>{const{R}=T,x0=-R*.6;T.trait([[x0,-46],[x0,46]],{av:1,main:1});T.trait([[x0,0],[R*1.24,0]],{av:1,main:1});T.trait([[x0,-20],[x0+60,-60],[R*.95,-R*.95]],{av:1,main:1});T.trait([[x0,20],[x0+60,60],[R*.95,R*.95]],{av:1,main:1});
 T.trait([[x0,-46],[x0+10,-R*.55],[x0-20,-R*1.1]],{main:1});T.trait([[x0,46],[x0+10,R*.55],[x0-20,R*1.1]],{main:1});T.t.pRot=0;const E=30,cz=-R*.42,cx=-R*.12;for(const[u,v]of[[cx,cz],[cx,-cz]])T.trait([[u-E,v-E],[u+E,v-E],[u+E,v+E],[u-E,v+E],[u-E,v-E]],{main:1,min:10,dg:8});T.quartier((x,z)=>x>x0+14&&sq(x,z)<R*1.02,0,58,78,.05)};
/* Monaco : quais du port Hercule, vieille ville sur le Rocher, Monte-Carlo en face, Condamine et Moneghetti en terrasses */
V.Monaco=T=>{const{R,t}=T,h=C7.harbors[2],hx=h.x-t.x,hz=h.z-t.z,P=(u,v)=>[hx+u*h.ux-v*h.uz,hz+u*h.uz+v*h.ux],w=h.W/2+30,l=h.L/2+30;
 T.trait([P(l*.5,w),P(-l*.6,w),P(-l,w*.6),P(-l,-w*.6),P(-l*.6,-w),P(l*.5,-w)],{av:1,main:1});{/* place de la Condamine, derrière le port */const[cx,cz]=P(-l-74,18),a=.32,c=Math.cos(a),s=Math.sin(a),A=30,B=24;T.trait([[-A,-B],[A,-B],[A,B],[-A,B],[-A,-B]].map(([x,z])=>[cx+x*c-z*s,cz+x*s+z*c]),{main:1,min:10,dg:8});t.rects=[{x:t.x+cx,z:t.z+cz,c,s,a:A-7,b:B-7}];t.pRot=a;t.cP={x:t.x+cx,z:t.z+cz}}
 /* montée au Rocher et rues de Monaco-Ville */T.trait([P(-l*.6,w),P(-70,w+30),P(-36,w+44),P(24,w+44),P(90,w+47),P(152,w+46)],{main:1,min:20,dg:12});T.trait([P(24,w+44),P(20,w+94),P(24,w+146),P(90,w+150),P(152,w+146),P(152,w+46)],{main:1,min:14,dg:12});T.trait([P(66,w+45),P(64,w+148)],{main:1,min:12,dg:12});T.trait([P(110,w+46),P(110,w+148)],{main:1,min:12,dg:12});T.trait([P(20,w+94),P(152,w+97)],{main:1,min:14,dg:12});
 /* Monte-Carlo */T.trait([P(-l,-w*.6),P(-l*.9,-w-70),P(-l*.35,-w-150),P(l*.2,-w-165),P(l*.6,-w-250)],{av:1,main:1});T.trait([P(l*.5,-w),P(l*.45,-w-60),P(l*.5,-w-160)],{main:1});T.trait([P(-l,18),P(-l-50,18)],{main:1,min:10});T.trait([P(-l-98,18),P(-l-150,40),P(-l-190,-60)],{main:1});T.trait([P(-l,w*.6),P(-l-60,w+80),P(-l-40,w+240)],{main:1});
 T.quartier((x,z)=>sq(x,z)<R*1.05&&(()=>{const dx=x-hx,dz=z-hz;return!(-dx*h.uz+dz*h.ux>w&&dx*h.ux+dz*h.uz>-l-20)})(),.32,46,66,.4)};
/* Caen, Toulon, Dijon… : ville ancienne avec sa mer ou son fleuve : la forme générale suffit */
V.Bayeux=V.Honfleur=T=>V.bourg(T);
/* QUAIS : dans une ville, une rue longe chaque rive de chaque fleuve ; la ville descend jusqu'à l'eau au lieu de s'arrêter devant une bande de sable */
PLAN7.quais=T=>{const{t,R}=T;if(t.tier<1||t.tier>2||t.perche)return;for(const rv of C7.rv||[]){const P=rv.P,A=[];for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],L=sq(b[0]-a[0],b[1]-a[1])||1,n=Math.max(1,Math.round(L/12));for(let k=0;k<n;k++){const f=k/n,x=a[0]+(b[0]-a[0])*f,z=a[1]+(b[1]-a[1])*f;if(sq(x-t.x,z-t.z)<R*1.02)A.push([x,z,-(b[1]-a[1])/L,(b[0]-a[0])/L,(a[2]||0)+((b[2]||0)-(a[2]||0))*f])}}
  if(A.length<8||A[A.length>>1][4]<7)continue;const lac=/Lac/.test(rv.n);for(const c of[-1,1]){let run=[];const trace=()=>{if(run.length>=7){const m=run.map((q,i)=>{let x=0,z=0,n=0;for(let j=Math.max(0,i-3);j<=Math.min(run.length-1,i+3);j++){x+=run[j][0];z+=run[j][1];n++}return{x:x/n,z:z/n}});T.rue(m.filter((q,i)=>i%2===0||i===m.length-1),{main:1,av:t.tier===1&&!lac,dg:14,min:60,quai:1})}run=[]};
   for(const[x,z,nx,nz,w]of A){let e=null;for(let d=w*.5;d<w+60;d+=2)if(W.h0At(x+nx*c*d,z+nz*c*d)>1.3){e=d;break}if(e===null){trace();continue}const X=x+nx*c*(e+13),Z=z+nz*c*(e+13);if(run.length&&sq(run[run.length-1][0]-X,run[run.length-1][1]-Z)>70)trace();run.push([X,Z])}trace()}}};
/* une ville sur un fleuve est bâtie sur ses deux rives : quais en face, quartier derrière, un à trois ponts dans l'axe des rues */
const rive2=T=>{const{t,R}=T;if(t.tier<1||t.tier>2||t.perche)return;const f=fleuve(t);if(!f||f.d>R*1.02||t.name==='Nice'||t.name==='Lyon')return;/* le côté d'en face */const dx=f.x/f.d,dz=f.z/f.d,px=-dz,pz=dx,P=(u,v)=>[px*u+dx*v,pz*u+dz*v],eau=(x,z)=>W.h0At(t.x+x,t.z+z)<1.1;
 const berge=u=>{let e=null;for(let v=Math.max(0,f.d-160);v<f.d+190;v+=4){const[x,z]=P(u,v);if(eau(x,z)){if(e===null)e=v}else if(e!==null&&v-e>8)return[e,v]}return null};
 const L=Math.min(R*.95,430),Q=[];for(let u=-L;u<=L;u+=12){const b=berge(u);if(b)Q.push([u,b[1]+30,b[0]])}if(Q.length<8)return;const lis=Q.map((q,i)=>{let s=0,n=0;for(let j=Math.max(0,i-4);j<=Math.min(Q.length-1,i+4);j++){s+=Q[j][1];n++}return[q[0],Math.max(q[1]-4,s/n)]});
 T.trait(lis.filter((q,i)=>i%2===0||i===lis.length-1).map(q=>P(q[0],q[1])),{av:t.tier===1,main:1,dg:16});const prof=t.tier===1?250:165,de=u=>{let b=lis[0];for(const q of lis)if(Math.abs(q[0]-u)<Math.abs(b[0]-u))b=q;return b[1]};
 const dans=(x,z)=>{const u=x*px+z*pz,v=x*dx+z*dz;if(Math.abs(u)>L*(.96-.0))return false;const d=v-de(u);return d>4&&d<prof*Math.sqrt(Math.max(0,1-(u/(L*1.02))**2))};T.t.rive={px,pz,dx,dz,L,prof,lis};
 /* ponts : dans le prolongement des rues qui arrivent au quai */const pts=t.tier===1?[-.5,0,.5]:[-.08,.5];for(const k of pts){let bu=null,bc=1e9;for(let u=k*L-L*.2;u<=k*L+L*.2;u+=8){const b=berge(u);if(!b)continue;let c=(b[1]-b[0])*1.2+Math.abs(u-k*L)*.3;for(const s of T.S)for(const q of[s.P[0],s.P[s.P.length-1]]){const a=(q.x-t.x)*px+(q.z-t.z)*pz,v=(q.x-t.x)*dx+(q.z-t.z)*dz;if(Math.abs(v-b[0])<60&&Math.abs(a-u)<14)c-=30}if(c<bc){bc=c;bu=[u,b]}}
  if(!bu)continue;const[u,b]=bu;/* on remonte jusqu'à la première rue de la rive d'origine */let v0=b[0]-14;for(let v=b[0]-10;v>b[0]-120;v-=4){const[x,z]=P(u,v);if(T.S.some(s=>s.P.some(q=>sq(q.x-t.x-x,q.z-t.z-z)<6))){v0=v;break}}
  T.pont([P(u,v0),P(u,de(u)),P(u,de(u)+prof*.86)],{av:t.tier===1&&k===0,main:1})}
 T.quartier(dans,Math.atan2(pz,px)+.02,t.tier===1?54:50,t.tier===1?82:74,.22,{cx:dx*f.d,cz:dz*f.d})};
PLAN7.choix=t=>V[t.name]?t.name:t.ban?'bourg':t.perche?'perche':t.tier===3&&t.reg7==='nor'&&t.seed%3!==0?'rue':t.tier===3&&t.seed%4===0?'rue':'bourg';
/* ---------- du dessin au réseau ---------- */
PLAN7.streets=function(t,node,edge){const r=rng(t.seed^61211),R=t.Rs;t.parks=t.parks||[];
 if(t.tier<=2){/* jardin public, au bord du centre, sur un sol plat et sec */for(let k=0;k<12;k++){const a=r()*2*PI,d=R*(t.tier===1?.56:.6),x=t.x+Math.cos(a)*d,z=t.z+Math.sin(a)*d,pr=t.tier===1?44:30;let ok=true;for(let q=0;q<8;q++)if(W.h0At(x+Math.cos(q*.785)*(pr+20),z+Math.sin(q*.785)*(pr+20))<1.5)ok=false;if(ok){t.parks.push({x,z,r:pr,main:false});break}}}
 const T=carnet(t,r),nom=PLAN7.choix(t);PLAN7.quais(T);V[nom](T);rive2(T);t.plan=nom;if(t.ban||t.agglo){/* la dernière couronne va jusqu'à la commune voisine */const a=r()*PI;for(let k=0;k<4;k++)T.rayon(a+k*PI/2,R*.9,R*1.5,{main:1,ond:.2});T.quartier(dansR(R*.93,t.agglo?R+330:R*1.5),a,t.agglo?86:76,t.agglo?124:112,.12)}const S=T.S;
 /* croisements et raccords */
 const C=14,H=new Map(),k2=(i,j)=>i*100003+j;for(const s of S){s.cum=[0];for(let i=1;i<s.P.length;i++)s.cum.push(s.cum[i-1]+sq(s.P[i].x-s.P[i-1].x,s.P[i].z-s.P[i-1].z));s.X=[];for(let i=1;i<s.P.length;i++){const a=s.P[i-1],b=s.P[i],q={s,i,a,b};const set=new Set([k2(Math.floor(a.x/C),Math.floor(a.z/C)),k2(Math.floor(b.x/C),Math.floor(b.z/C)),k2(Math.floor((a.x+b.x)/2/C),Math.floor((a.z+b.z)/2/C))]);for(const k of set){let L=H.get(k);if(!L)H.set(k,L=[]);L.push(q)}}}
 const J=[];const jn=(x,z)=>{for(const j of J)if(sq(j.x-x,j.z-z)<13)return j;const j={x,z,id:J.length};J.push(j);return j};
 for(const s of S)for(let i=1;i<s.P.length;i++){const a=s.P[i-1],b=s.P[i],gi=Math.floor(a.x/C),gj=Math.floor(a.z/C);const seen=new Set();for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++)for(const q of H.get(k2(gi+u,gj+v))||[]){if(q.s.id<=s.id||seen.has(q))continue;seen.add(q);
   const d=(b.x-a.x)*(q.b.z-q.a.z)-(b.z-a.z)*(q.b.x-q.a.x);if(Math.abs(d)<1e-9)continue;const f=((q.a.x-a.x)*(q.b.z-q.a.z)-(q.a.z-a.z)*(q.b.x-q.a.x))/d,g=((q.a.x-a.x)*(b.z-a.z)-(q.a.z-a.z)*(b.x-a.x))/d;if(f<-.05||f>1.05||g<-.05||g>1.05)continue;
   const x=a.x+(b.x-a.x)*f,z=a.z+(b.z-a.z)*f,j=jn(x,z);s.X.push([s.cum[i-1]+f*(s.cum[i]-s.cum[i-1]),j]);q.s.X.push([q.s.cum[q.i-1]+g*(q.s.cum[q.i]-q.s.cum[q.i-1]),j])}}
 for(const s of S)for(const fin of[0,1]){const e=fin?s.P[s.P.length-1]:s.P[0],se=fin?s.cum[s.cum.length-1]:0;if(s.X.some(x=>Math.abs(x[0]-se)<14))continue;let bd=9,best=null;const gi=Math.floor(e.x/C),gj=Math.floor(e.z/C);for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++)for(const q of H.get(k2(gi+u,gj+v))||[]){if(q.s===s)continue;const dx=q.b.x-q.a.x,dz=q.b.z-q.a.z,l2=dx*dx+dz*dz||1,f=Math.max(0,Math.min(1,((e.x-q.a.x)*dx+(e.z-q.a.z)*dz)/l2)),d=sq(q.a.x+dx*f-e.x,q.a.z+dz*f-e.z);if(d<bd){bd=d;best=[q,f]}}
   if(best){const[q,f]=best,j=jn(q.a.x+(q.b.x-q.a.x)*f,q.a.z+(q.b.z-q.a.z)*f);s.X.push([se,j]);q.s.X.push([q.s.cum[q.i-1]+f*(q.s.cum[q.i]-q.s.cum[q.i-1]),j])}}
 /* tronçons entre carrefours */
 const E=[],vus=new Set();for(const s of S){const Lt=s.cum[s.cum.length-1];s.X.sort((a,b)=>a[0]-b[0]);const X=[];for(const x of s.X)if(!X.length||X[X.length-1][1]!==x[1])X.push(x);if(!X.length)continue;
  const pt=q=>{let i=1;while(i<s.cum.length-1&&s.cum[i]<q)i++;const f=Math.max(0,Math.min(1,(q-s.cum[i-1])/((s.cum[i]-s.cum[i-1])||1)));return{x:s.P[i-1].x+(s.P[i].x-s.P[i-1].x)*f,z:s.P[i-1].z+(s.P[i].z-s.P[i-1].z)*f}};
  const bout=o=>{const j={x:o.x,z:o.z,id:J.length};J.push(j);return j};if(X[0][0]>38)X.unshift([0,bout(s.P[0])]);if(Lt-X[X.length-1][0]>38)X.push([Lt,bout(s.P[s.P.length-1])]);
  for(let i=1;i<X.length;i++){const[a,A]=X[i-1],[b,B]=X[i];if(A===B||b-a<9)continue;const k=Math.min(A.id,B.id)+'/'+Math.max(A.id,B.id);if(vus.has(k))continue;vus.add(k);const n=Math.max(1,Math.round((b-a)/8)),pts=[{x:A.x,z:A.z}];for(let q=1;q<n;q++){const p=pt(a+(b-a)*q/n),w=Math.max(0,1-Math.min(q,n-q)*8/24);/* fondu vers le carrefour */const ea=q<n/2?A:B,pe=pt(q<n/2?a:b);pts.push({x:p.x+(ea.x-pe.x)*w,z:p.z+(ea.z-pe.z)*w})}pts.push({x:B.x,z:B.z});E.push({A,B,pts,s})}}
 /* un seul réseau, à partir de la place */
 const adj=new Map();for(const e of E)for(const[p,q]of[[e.A,e.B],[e.B,e.A]]){let L=adj.get(p);if(!L)adj.set(p,L=[]);L.push(q)}let c0=null,cd=1e9;for(const j of adj.keys()){const d=sq(j.x-t.x,j.z-t.z);if(d<cd){cd=d;c0=j}}const ok=new Set();if(c0){const Q=[c0];ok.add(c0);while(Q.length)for(const o of adj.get(Q.pop()))if(!ok.has(o)){ok.add(o);Q.push(o)}}
 const map=new Map();t.rn=map;const nd=j=>{let n=map.get('p'+j.id);if(!n){n=node(j.x,j.z,t);map.set('p'+j.id,n)}return n};let nb=0;
 for(const e of E){if(!ok.has(e.A))continue;const ed=edge(nd(e.A),nd(e.B),e.pts,'rue');if(e.s.main)ed.main=1;if(e.s.av&&t.tier<=1)ed.av=1;if(e.s.rempart)ed.rempart=1;if(e.s.ru)ed.ru=1;nb++}
 t.radii=[R*.12,R*.34,R*.7];const B=[];for(const s of S)if(s.main){const e=s.P[s.P.length-1],d=sq(e.x-t.x,e.z-t.z);if(d>R*.8)B.push(Math.atan2(e.z-t.z,e.x-t.x))}t.base=B.length?B:[0];t.pos=(th,rad)=>({x:t.x+Math.cos(th)*rad,z:t.z+Math.sin(th)*rad});
 PLAN7.stat[t.name]={plan:nom,rues:nb,perdues:E.length-nb};return nb};
{const _s3=townStreets3;townStreets3=function(t,node,edge){if(W.gv>=7&&typeof mkNoise==='function'){const n0=RD.nodes.length,e0=RD.edges.length;try{if(PLAN7.streets(t,node,edge)>=5)return}catch(e){console.error('plan',t.name,e)}
 /* secours : l'ancien tracé */RD.nodes.length=n0;RD.edges.length=e0;t.parks=[];PLAN7.stat[t.name]={plan:'secours'}}return _s3(t,node,edge)}}
})();
