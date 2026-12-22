/* CATHÉDRALES (refonte, phase 9). Un même savoir-faire gothique (nef, bas-côtés, arcs-boutants, transept à rosaces,
   chœur en rond, flèche) mais les dimensions, le nombre de travées, la façade et les tours sont propres à chacune.
   Dimensions réelles × 0,75. Façade construite vers +z puis tournée vers −x, comme l'attend le jeu. */
'use strict';
(function(){
const {b,rb,cy,fb,fen,portail,rose,pina,fly,tour,toitZ,fleche,col,balu,stat,croix,sh,F}=MK,PI=Math.PI,Q=KIT.Q,T3=KIT.T3;
/* corps de l'église : L longueur, W largeur hors contreforts, n largeur de nef, ha bas-côtés, hn mur de nef, hr faîte */
function corps(g,o){const c=o.c,rf=o.rf,L=o.L,W=o.W,n=o.n,ha=o.ha,hn=o.hn,rh=o.hr-hn,zf=L/2-o.ft,ab=W/2,za=-L/2+ab,zt=o.zt??-L*.06,tw=o.tw||n,tl=o.tl||W/2+3,c2=sh(c,.94),c3=sh(c,1.05);
 /* bas-côtés et chapelles */
 b(g,0,0,(zf+za)/2,W,ha,zf-za,c);for(const e of[-1,1]){fb(g,F(e*W/2,0,e>0?zf:za,e,0),0,zf-za,0,1.1,0,.5,c2);fb(g,F(e*W/2,0,e>0?zf:za,e,0),0,zf-za,ha-.7,ha+.5,0,.5,c3);
  Q(g,[e*(W/2+.3),ha+.3,za],[e*(W/2+.3),ha+.3,zf],[e*n/2,ha+4.2,zf],[e*n/2,ha+4.2,za],rf,[e*.3,1,0])}
 /* nef et chœur */
 b(g,0,ha,(zf+za)/2,n,hn-ha,zf-za,c);toitZ(g,0,hn,za,zf,n,rh,rf,{cr:o.crete?sh(rf,.8):0,no:-1,pc:c});
 for(const e of[-1,1])fb(g,F(e*n/2,0,e>0?zf:za,e,0),0,zf-za,hn-.6,hn+.7,0,.7,c3);
 /* chevet : couronne de chapelles, déambulatoire, abside haute, toit en demi-cône */
 const A0=PI,A1=2*PI;tour(g,0,0,za,[[ab+.5,0],[ab+.5,1.1],[ab,1.1],[ab,ha-.7],[ab+.5,ha-.7],[ab+.5,ha+.5],[ab,ha+.5],[n/2,ha+4.2]],22,[c2,c2,c,c,c3,c3,rf,rf],A0,A1);
 tour(g,0,0,za,[[n/2,ha],[n/2,hn-.6],[n/2+.7,hn-.6],[n/2+.7,hn+.7],[n/2+.5,hn+.7],[.05,o.hr]],20,[c,c,c3,c3,rf,rf],A0,A1);
 const nc=o.nc??5;for(let k=0;k<nc;k++){const a=PI+(k+.5)/nc*PI,cx=Math.cos(a)*(ab+1.2),cz=za+Math.sin(a)*(ab+1.2),r=ab*PI/nc*.36;tour(g,cx,0,cz,[[r+.3,0],[r+.3,1],[r,1],[r,ha*.72],[r+.35,ha*.72],[r+.35,ha*.78],[.05,ha*1.12]],12,[c2,c2,c,c,c3,rf,rf]);
  const f=F(cx+Math.cos(a)*r,0,cz+Math.sin(a)*r,Math.cos(a),Math.sin(a));fen(g,f,0,ha*.2,r*.7,ha*.45,'o',{c:c3,s:.3})}
 for(let k=0;k<7;k++){const a=PI+(k+.5)/7*PI,f=F(Math.cos(a)*n/2*.985,0,za+Math.sin(a)*n/2*.985,Math.cos(a),Math.sin(a));fen(g,f,0,ha+5,n*.15,hn-ha-7,'o',{c:c3,s:.3})}
 /* contreforts et arcs-boutants du chevet */
 for(let k=0;k<=nc;k++){const a=PI+k/nc*PI,co=Math.cos(a),si=Math.sin(a),R=ab+1.6,x=co*R,z=za+si*R;if(k===0||k===nc)continue;cy(g,x,0,z,1.25,1.05,ha+4.5,8,c);pina(g,x,ha+4.5,z,.95,5,c3);fly(g,x,ha+4,z,co*n/2,hn-2.2,za+si*n/2,.8,1.5,c)}
 /* travées : fenêtres hautes et basses, contreforts, pinacles, arcs-boutants */
 const bay=o.bay||6.2,seg=(z0,z1)=>{const N=Math.max(1,Math.round((z1-z0)/bay)),w=(z1-z0)/N;for(const e of[-1,1])for(let i=0;i<N;i++){const z=z0+(i+.5)*w,fb0=F(e*W/2,0,z,e,0),fh=F(e*n/2,0,z,e,0);fen(g,fb0,0,2.4,w*.46,ha-4.2,'o',{c:c3,men:1});fen(g,fh,0,ha+4.8,w*.56,hn-ha-6.4,'o',{c:c3,men:2});
   }for(const e of[-1,1])for(let i=0;i<=N;i++){const z=z0+i*w;b(g,e*(W/2+1),0,z,2.6,ha*.55,1.5,c);b(g,e*(W/2+.8),ha*.55,z,2.1,ha*.45+4,1.3,c);pina(g,e*(W/2+.8),ha+4,z,.9,5.2,c3);fly(g,e*(W/2),ha+3.8,z,e*n/2,hn-2.2,z,.8,1.5,c)}};
 seg(zt+tw/2+1.6,zf-1.4);seg(za+.6,zt-tw/2-1.6);
 /* transept : pignons à rosace */
 b(g,0,0,zt,tl*2,hn,tw,c);for(const e of[-1,1]){const f=F(e*tl,0,zt+e*tw/2,e,0),U=tw/2;const p=KIT.P;portail(g,f,U,0,tw*.36,ha*.62,'o',{c:c3,s:1.4,n:3,gable:.55});for(let i=0;i<5;i++)fen(g,f,U+(i-2)*tw*.155,ha*.92,tw*.1,hn*.2,'o',{c:c3,s:.3,app:false});rose(g,f,U,ha*.92+hn*.2+tw*.34,tw*.27,c3,{n:12});
  T3(g,p(f,-.4,hn,0),p(f,tw+.4,hn,0),p(f,U,hn+rh,0),c,[e,0,0]);fb(g,f,-.3,tw+.3,hn-.5,hn+.3,0,.5,c3);fen(g,f,U,hn+1.2,tw*.13,rh*.36,'o',{c:c3,s:.3,app:false});
  for(const s of[0,tw]){const q=p(f,s,0,.4);b(g,q[0],0,q[2],2,hn+1,2,c);pina(g,q[0],hn+1,q[2],.95,7,c3)}const s=p(f,U,hn+rh,0);croix(g,s[0]-e*.3,s[1]-.2,s[2],2.2,c3,1)}
 { /* toit du transept, croisant celui de la nef */const h=[];for(const e of[-1,1]){const x0=0,x1=e*tl;for(const s of[-1,1])Q(g,[x0,hn+rh,zt],[x1,hn+rh,zt],[x1,hn,zt+s*(tw/2+.5)],[x0,hn,zt+s*(tw/2+.5)],rf,[0,1,s])}}
 return{zf,za,zt,ab,c2,c3}}
/* tour carrée de façade : contreforts d'angle, baies jumelles très hautes, balustrade */
function tourF(g,x,z,w,y0,y1,yb,c,o={}){const c3=sh(c,1.05);b(g,x,y0,z,w,y1-y0,w,c);for(const e of[-1,1])for(const s of[-1,1]){b(g,x+e*w*.46,y0,z+s*w*.46,w*.2,y1-y0,w*.2,c);}
 for(const[nx,nz]of[[0,1],[0,-1],[1,0],[-1,0]]){const f=F(x+nx*w/2,0,z+nz*w/2,nx,nz);for(const u of[-1,1])fen(g,f,u*w*.185,yb,w*.21,y1-yb-2.2,'o',{c:c3,s:.55,vi:C('#4a5563'),men:1});fb(g,f,-w*.56,w*.56,yb-1.3,yb-.5,0,.8,c3);fb(g,f,-w*.58,w*.58,y1-1,y1,0,.9,c3)}
 if(!o.nb){const h=w*.56;for(const[a0,b0,a1,b1]of[[-h,h,h,h],[-h,-h,h,-h],[h,-h,h,h],[-h,-h,-h,h]])balu(g,x+a0,z+b0,x+a1,z+b1,y1,1.5,c3,{e:.35,p:1.1})}}
/* flancs du massif de façade : baies par étage, bandeaux et contreforts */
function flancs(g,W,zf,ft,H,ys,c){const c3=sh(c,1.05);for(const e of[-1,1]){const f=F(e*W/2,0,zf-ft/2,e,0);for(const[y,h]of ys){for(const u of[-1,1])fen(g,f,u*ft*.2,y,ft*.17,h,'o',{c:c3,s:.4});fb(g,f,-ft/2,ft/2,y-1.6,y-1,0,.7,c3)}for(const u of[-1,1])fb(g,f,u*(ft/2-.9)-.9,u*(ft/2-.9)+.9,0,H,0,1.1,c);fb(g,f,-ft/2,ft/2,0,1.2,0,1.3,sh(c,.94))}}
const dalle=(g,w,d,z=0)=>b(g,0,-.4,z,w,.65,d,C('#d9ceb2'));
const LEAD=C('#7f9aa8'),LEAD2=C('#6d8896');
/* flèche de charpente et de plomb au-dessus de la croisée */
function flecheBois(g,y,z,r,h,c){tour(g,0,y-3,z,[[r*1.25,0],[r*1.1,3],[r,5]],8,c);for(let k=0;k<8;k++){const a=k/8*2*PI;cy(g,Math.cos(a)*r*.9,y+2,z+Math.sin(a)*r*.9,.22,.2,h*.14,5,c)}cy(g,0,y+2,z,r*.5,r*.5,h*.14,8,sh(c,.7));cy(g,0,y+2+h*.14,z,r*1.12,r*1.12,.5,8,c);fleche(g,0,y+2.5+h*.14,z,r*.92,h*.78,8,c,{cr:4});g.ball(null,0,y+2.6+h*.92,z,.5,MK.OR,8);croix(g,0,y+3+h*.92,z,3)}

/* ---- Notre-Dame de Paris : 128 × 48 m, tours 69 m sans flèche, galerie des Rois, rose de 10 m, flèche 96 m ---- */
MONU3D.notredame=()=>{const g=new Geo(),c=C('#eadfc4'),o={c,rf:LEAD,L:94,W:33,n:10.5,ha:12.5,hn:26,hr:33.5,ft:11,zt:-6,tw:11,tl:18,crete:1,nc:5};const r=corps(g,o),zf=47,W=33,tw=12.2,c3=r.c3,f=F(-W/2,0,zf,0,1);
 b(g,0,0,zf-6,W,34,12,c);for(const x of[-1,1])tourF(g,x*(W/2-tw/2),zf-tw/2+.1,tw,34,51.5,36.5,c);
 for(const u of[.4,11.6,W-11.6,W-.4])for(const[y0,y1,s]of[[0,17,1.5],[17,34.3,1.1]])fb(g,f,u-1.05,u+1.05,y0,y1,0,s,c);
 for(const[u,w,h]of[[5.9,5.6,8.8],[W/2,6.6,10.2],[W-5.9,5.6,8.8]])portail(g,f,u,.5,w,h,'o',{c:c3,s:2.1,n:4});
 fb(g,f,-.6,W+.6,12.1,12.8,0,1.7,c3);/* galerie des Rois */for(let i=0;i<21;i++){const u=1.9+i*(W-3.8)/20,p=KIT.P(f,u,12.8,1.05);stat(g,p[0],p[1],p[2],2.7,c3);fb(g,f,u-.72,u-.6,12.8,15.7,.3,1.2,c)}fb(g,f,-.6,W+.6,15.7,16.5,0,1.7,c3);
 rose(g,f,W/2,22,4.1,c3,{n:12,s:.9});for(const u of[5.9,W-5.9]){for(const e of[-1,1])fen(g,f,u+e*1.75,17.6,2.5,7.4,'o',{c:c3,s:.6});}
 fb(g,f,-.6,W+.6,27.2,27.9,0,1.5,c3);/* grande galerie ajourée */for(let i=0;i<22;i++){const p=KIT.P(f,1+i*(W-2)/21,27.9,1);cy(g,p[0],p[1],p[2],.17,.17,4.8,6,c3)}KIT.fq(g,f,.3,27.9,W-.3,33,.06,C('#9b917c'));fb(g,f,-.6,W+.6,32.7,34.4,0,1.5,c3);
 flancs(g,W,zf,12,34,[[4,7],[17.6,7.4]],c);flecheBois(g,33.5,o.zt,2.1,38,LEAD2);for(const e of[-1,1])for(const s of[-1,1])stat(g,e*2.6,31.5,o.zt+s*3.4,2.4,C('#6fa391'));
 rb(g,0,0,zf+1,W+4,.5,4,.2,c3);dalle(g,40,14,zf+7);return MK.versX(g)};

/* ---- Reims : 149 × 49 m, tours 81 m, façade couverte de statues, trois portails à gâble très saillants, ange au sourire ---- */
MONV.cath_reims=()=>{const g=new Geo(),c=C('#eedfba'),o={c,rf:LEAD,L:104,W:34,n:11.5,ha:13,hn:29,hr:37.5,ft:12,zt:-14,tw:12,tl:20,crete:1,nc:5};const r=corps(g,o),zf=52,W=34,tw=12.4,c3=r.c3,f=F(-W/2,0,zf,0,1);
 b(g,0,0,zf-6.2,W,36.5,12.4,c);for(const u of[.3,11.3,W-11.3,W-.3]){fb(g,f,u-1,u+1,0,31,0,1.3,c);const p=KIT.P(f,u,31,.6);pina(g,p[0],31,p[2],1,7,c3)}
 for(const[u,w,h,G]of[[5.8,6.6,10.4,.5],[W/2,7.8,12.4,.58],[W-5.8,6.6,10.4,.5]])portail(g,f,u,.5,w,h,'o',{c:c3,s:3.6,n:5,gable:G,e:.07});for(const u of[1.6,10.9,W-10.9,W-1.6])for(let k=0;k<2;k++){const p=KIT.P(f,u,2.4,3.2-k*1.3);stat(g,p[0],2.4,p[2],3,c3);b(g,p[0],0,p[2],1.1,2.4,1.1,c3)}
 rose(g,f,W/2,23,4.8,c3,{n:12,s:1});for(const u of[5.8,W-5.8])for(const e of[-1,1])fen(g,f,u+e*1.9,16.8,2.7,11,'o',{c:c3,s:.7,men:1});
 fb(g,f,-.5,W+.5,29.6,30.3,0,1.3,c3);for(let i=0;i<17;i++){const u=1.3+i*(W-2.6)/16,p=KIT.P(f,u,30.3,.85);stat(g,p[0],30.3,p[2],4,c3);fb(g,f,u-1,u-.84,30.3,34.4,.1,1.1,c);const q=KIT.P(f,u,34.4,.75);cy(g,q[0],34.4,q[2],.85,.05,2.2,4,c3)}fb(g,f,-.5,W+.5,34.4,35,0,1.3,c3);
 for(const x of[-1,1]){const cx=x*(W/2-tw/2),cz=zf-tw/2;tourF(g,cx,cz,tw*.86,35,57,38,c);for(const e of[-1,1])for(const s of[-1,1]){cy(g,cx+e*tw*.47,35,cz+s*tw*.47,1.55,1.5,20,8,c);for(let k=0;k<3;k++)cy(g,cx+e*tw*.47,40+k*5.4,cz+s*tw*.47,1.72,1.72,.5,8,c3);fleche(g,cx+e*tw*.47,55,cz+s*tw*.47,1.5,6,8,c3)}}
 flancs(g,W,zf,12.4,36.5,[[4,9],[18,10]],c);flecheBois(g,37.5,r.za+2,1.5,17,LEAD2);rb(g,0,0,zf+2,W+5,.5,6,.2,c3);dalle(g,42,16,zf+8);return MK.versX(g)};

/* ---- Rouen : tours dissemblables (Saint-Romain au toit d'ardoise, tour de Beurre couronnée), flèche de fonte de 151 m ---- */
MONV.cath_rouen=()=>{const g=new Geo(),c=C('#e4d8bd'),ir=C('#5f7f7a'),o={c,rf:LEAD,L:98,W:30,n:10.5,ha:12,hn:25,hr:33,ft:9,zt:-8,tw:12,tl:20,crete:1,nc:3};const r=corps(g,o),zf=49,W=30,c3=r.c3,f=F(-W/2,0,zf,0,1);
 b(g,0,0,zf-4.5,W,27,9,c);for(const[u,w,h]of[[5,5.2,8.6],[15,7,11.6],[25,5.2,8.6]])portail(g,f,u,.5,w,h,'o',{c:c3,s:2.6,n:5,gable:.95});rose(g,f,15,20,3.7,c3,{n:12});
 for(const u of[1,9.8,20.2,29]){fb(g,f,u-.75,u+.75,0,27,0,1.2,c);const p=KIT.P(f,u,27,.6);pina(g,p[0],27,p[2],.95,11,c3)}for(const u of[5.4,24.6])for(let k=0;k<3;k++)fen(g,f,u+(k-1)*2.4,15.5,1.8,9.5,'o',{c:c3,s:.6});/* écran de gâbles ajourés */for(let i=0;i<7;i++){const u=3+i*4,p=KIT.P(f,u,27,.5);T3(g,KIT.P(f,u-1.9,27,.5),KIT.P(f,u+1.9,27,.5),KIT.P(f,u,32,.5),c3,[0,0,1]);T3(g,KIT.P(f,u-1.9,27,.1),KIT.P(f,u+1.9,27,.1),KIT.P(f,u,32,.1),c3,[0,0,-1])}
 const y=zf-7;/* Saint-Romain */tourF(g,-21,y,12,0,50,33,c);for(const[nx,nz]of[[0,1],[0,-1],[-1,0]])for(const q of[6,18])for(const u of[-1,1])fen(g,F(-21+nx*6,0,y+nz*6,nx,nz),u*2.5,q,2.3,8.5,'o',{c:c3,s:.4});{const R=LEAD2;MK.comble(g,-21,50.2,y,12.6,12.6,13,5.6,R);croix(g,-21,63,y,2.6)}
 /* tour de Beurre */tourF(g,21,y,12.4,0,42,24,c,{nb:1});for(const[nx,nz]of[[0,1],[0,-1],[1,0]])for(const u of[-1,1])fen(g,F(21+nx*6.2,0,y+nz*6.2,nx,nz),u*2.6,8,2.5,11.5,'o',{c:c3,s:.4,men:1});for(const e of[-1,1])for(const s of[-1,1]){pina(g,21+e*6,42,y+s*6,1.2,10,c3);fly(g,21+e*5.6,46,y+s*5.6,21+e*3,52,y+s*3,.5,.9,c)}cy(g,21,42,y,4.9,4.7,14.5,8,c);for(let k=0;k<8;k++){const a=(k+.5)/8*2*PI,f2=F(21+Math.cos(a)*4.45,0,y+Math.sin(a)*4.45,Math.cos(a),Math.sin(a));fen(g,f2,0,44.5,1.9,10,'o',{c:c3,s:.4});const a2=k/8*2*PI;pina(g,21+Math.cos(a2)*4.8,56,y+Math.sin(a2)*4.8,.6,4.4,c3)}cy(g,21,56.3,y,5.2,5.2,.6,8,c3);
 /* flèche de fonte */const z=o.zt;b(g,0,30,z,10.5,17,10.5,c);for(const[nx,nz]of[[0,1],[0,-1],[1,0],[-1,0]]){const f2=F(nx*5.25,0,z+nz*5.25,nx,nz);for(const u of[-1,1])fen(g,f2,u*2.2,36,2.2,9,'o',{c:c3,s:.4})}for(const e of[-1,1])for(const s of[-1,1]){pina(g,e*5.2,47,z+s*5.2,1.1,4,c3);cy(g,e*4.6,47,z+s*4.6,1.1,1,7,8,ir);fleche(g,e*4.6,54,z+s*4.6,1.2,11,8,ir)}
 for(let k=0;k<8;k++){const a=(k+.5)/8*2*PI;cy(g,Math.cos(a)*3.9,47,z+Math.sin(a)*3.9,.45,.4,13,6,ir)}cy(g,0,47,z,2.4,2.3,13,8,sh(ir,.72));cy(g,0,60,z,4.5,4.5,.8,8,ir);fleche(g,0,60.8,z,4,50,8,ir,{cr:8});for(const t of[.18,.36,.54,.7])cy(g,0,60.8+50*t,z,4*(1-t)*1.02,4*(1-t)*.99,.5,8,sh(ir,1.2));croix(g,0,110.5,z,3.6);
 rb(g,0,0,zf+2,W+3,.5,5,.2,c3);dalle(g,58,16,zf+7);return MK.versX(g)};

/* ---- Bayeux : deux flèches romanes et gothiques très aiguës, tour centrale au lanternon octogonal de cuivre ---- */
MONV.cath_bayeux=()=>{const g=new Geo(),c=C('#efe3c2'),o={c,rf:LEAD,L:76,W:26,n:9,ha:10,hn:19,hr:25.5,ft:9,zt:-6,tw:9.5,tl:15.5,nc:3};const r=corps(g,o),zf=38,W=26,c3=r.c3,f=F(-W/2,0,zf,0,1);b(g,0,0,zf-4.5,W,20,9,c);MK.toitZ(g,0,20,zf-9,zf,10,6,LEAD,{pc:c});
 for(const[u,w,h]of[[2.6,3.2,6],[7.4,3.6,7],[13,5.2,8.4],[18.6,3.6,7],[23.4,3.2,6]])portail(g,f,u,.4,w,h,'o',{c:c3,s:1.6,n:3,gable:.6});fen(g,f,13,10,6,9.5,'o',{c:c3,s:.6,men:3});
 flancs(g,W,zf,9,20,[[3.5,6.5],[12.4,6]],c);for(const x of[-1,1]){const cx=x*8.6,cz=zf-4.6;tourF(g,cx,cz,8.6,0,34,23,c,{nb:1});fleche(g,cx,34,cz,4.4,24,8,c,{cr:4});for(const e of[-1,1])for(const s of[-1,1])pina(g,cx+e*3.9,34,cz+s*3.9,.8,7,c3);for(let k=0;k<3;k++)cy(g,cx,38+k*4.4,cz,4.4*(1-(4+k*4.4)/28)*1.02,4.4*(1-(4.4+k*4.4)/28),.35,8,c3);croix(g,cx,57.7,cz,2)}
 const z=o.zt;b(g,0,22,z,9.4,12,9.4,c);for(const[nx,nz]of[[0,1],[0,-1],[1,0],[-1,0]]){const f2=F(nx*4.7,0,z+nz*4.7,nx,nz);for(const u of[-1,1])fen(g,f2,u*2,26.5,2,6,'o',{c:c3,s:.4})}cy(g,0,34,z,4.6,4.4,11,8,c);cy(g,0,33.8,z,5.4,5.4,.7,8,c3);for(let k=0;k<8;k++){const a=(k+.5)/8*2*PI;fen(g,F(Math.cos(a)*4.12,0,z+Math.sin(a)*4.12,Math.cos(a),Math.sin(a)),0,35.6,1.7,7.6,'o',{c:c3,s:.35});const q=k/8*2*PI;pina(g,Math.cos(q)*4.7,43.5,z+Math.sin(q)*4.7,.5,3.5,c3)}
 MK.coupole(g,0,45,z,4.4,5,16,C('#6fae95'),{nerv:8,lan:{r:1.1,h:5,c:C('#6fae95'),croix:2.2}});dalle(g,34,12,zf+6);return MK.versX(g)};

/* ---- cathédrale gothique générique (Meaux, Senlis, Soissons, Sens, Évreux…) : une grande tour, l'autre inachevée ---- */
MONU3D.cathedrale=()=>{const g=new Geo(),c=C('#e8dcbd'),o={c,rf:LEAD,L:72,W:25,n:8.6,ha:9.5,hn:19.5,hr:26,ft:8.5,zt:-5,tw:9,tl:14.5,nc:3};const r=corps(g,o),zf=36,W=25,c3=r.c3,f=F(-W/2,0,zf,0,1);b(g,0,0,zf-4.4,W,23,8.8,c);toitZ(g,0,23,zf-8.8,zf,7.5,5,LEAD,{pc:c});
 for(const[u,w,h]of[[4.4,4,6.6],[12.5,5,8],[20.6,4,6.6]])portail(g,f,u,.4,w,h,'o',{c:c3,s:1.8,n:4,gable:.5});rose(g,f,12.5,16.2,3.1,c3,{n:10});for(const u of[4.4,20.6])for(const e of[-1,1])fen(g,f,u+e*1.4,11.5,2,8,'o',{c:c3,s:.5});for(const u of[.4,8.6,16.4,24.6])fb(g,f,u-.7,u+.7,0,23,0,1.1,c);fb(g,f,-.4,W+.4,22,23,0,1.2,c3);
 tourF(g,-8.2,zf-4.4,8.6,23,45,28,c);tourF(g,8.2,zf-4.4,8.6,23,27.5,23.9,c,{nb:1});MK.comble(g,8.2,27.5,zf-4.4,9.6,9.6,5,4.6,LEAD2);for(const e of[-1,1])for(const s of[-1,1])pina(g,-8.2+e*4.2,45,zf-4.4+s*4.2,.8,5,c3);flecheBois(g,26,o.zt,1.3,16,LEAD2);flancs(g,W,zf,8.8,23,[[3,6],[11.8,8]],c);dalle(g,32,12,zf+6);return MK.versX(g)};
for(const k of['cath_chartres','cath_amiens','cath_orleans','cath_laon','cath_beauvais'])delete MONV[k];
MONV.cath_chartres=()=>MONU3D.cathedrale();MONV.cath_amiens=MONV.cath_orleans=MONV.cath_laon=MONV.cath_beauvais=MONV.cath_chartres;
/* ---- Sainte-Réparate, Nice : baroque ocre, façade à colonnes engagées, coupole de tuiles vernissées, campanile ---- */
MONV.cath_nice=()=>{const g=new Geo(),oc=C('#f0b65c'),cr=C('#fff1d2'),rd=C('#d8773f'),ti=C('#d9603a'),vt=C('#4f9f7b'),L=46,W=21,zf=23,f=F(-W/2,0,zf,0,1);
 b(g,0,0,-2,W,10,L-6,oc);b(g,0,10,-2,11,6,L-6,oc);toitZ(g,0,16,-22,zf-4,11.5,3.4,ti,{pc:oc});for(const e of[-1,1]){Q(g,[e*(W/2+.5),9.8,-22],[e*(W/2+.5),9.8,zf-4],[e*5.4,12.8,zf-4],[e*5.4,12.8,-22],ti,[e*.3,1,0]);for(let i=0;i<6;i++){fen(g,F(e*W/2,0,-18+i*6.4,e,0),0,3.6,2,4,'r',{c:cr,s:.25});fen(g,F(e*5.5,0,-18+i*6.4,e,0),0,13.1,1.8,2.2,'r',{c:cr,s:.2})}fb(g,F(e*W/2,0,e>0?17:-22,e,0),0,39,9.2,9.9,0,.4,cr)}
 tour(g,0,0,-22,[[6.5,0],[6.5,12],[7,12],[7,12.6],[.1,16]],16,[oc,oc,cr,ti,ti],PI,2*PI);
 /* façade à deux ordres */b(g,0,0,zf-2.5,W+1,12,5,oc);b(g,0,12,zf-2.5,12.6,9.5,5,oc);for(const u of[1,4.6,7.4,13.6,16.4,20]){const p=KIT.P(f,u,0,.7);col(g,p[0],1,p[2],.55,9.8,cr,{cor:1});b(g,p[0],0,p[2],1.8,1,1.8,cr)}fb(g,f,-.9,W+.9,10.8,12.2,0,1.7,cr);
 for(const u of[5.2,8,13,15.8]){const p=KIT.P(f,u,0,.55);col(g,p[0],12.9,p[2],.45,6.9,cr,{cor:1})}fb(g,f,3.9,W-3.9,19.8,21.4,0,1.5,cr);T3(g,KIT.P(f,3.6,21.4,1.2),KIT.P(f,W-3.6,21.4,1.2),KIT.P(f,W/2,25.6,1.2),oc,[0,0,1]);for(const e of[-1,1]){const u=W/2+e*6.9,p=[KIT.P(f,u,21.4,1.6),KIT.P(f,W/2,25.9,1.6),KIT.P(f,W/2,25.9,-5),KIT.P(f,u,21.4,-5)];Q(g,...p,ti,[e*.5,1,0]);Q(g,KIT.P(f,u,21.4,1.6),KIT.P(f,W/2,25.9,1.6),KIT.P(f,W/2,25,1.6),KIT.P(f,u-e*1.8,21.4,1.6),cr,[0,0,1]);
  /* ailerons à volute */const A=[];for(let i=0;i<=8;i++){const t=i/8;A.push([W/2+e*(6.3+4.2*t),12.6+5.2*(1-Math.sin(t*PI/2))])}for(let i=0;i<8;i++){Q(g,KIT.P(f,A[i][0],12,0),KIT.P(f,A[i+1][0],12,0),KIT.P(f,A[i+1][0],A[i+1][1],0),KIT.P(f,A[i][0],A[i][1],0),cr,[0,0,1]);Q(g,KIT.P(f,A[i][0],A[i][1],0),KIT.P(f,A[i+1][0],A[i+1][1],0),KIT.P(f,A[i+1][0],A[i+1][1],-1.6),KIT.P(f,A[i][0],A[i][1],-1.6),cr,[e,1,0])}}
 portail(g,f,W/2,.5,3.8,7,'r',{c:cr,s:1,n:2});for(const u of[3,W-3]){MK.porte(g,f,u,.4,2.1,4.2,'r',{c:cr});fen(g,f,u,6,1.7,2.8,'r',{c:cr,s:.3})}fen(g,f,W/2,13.6,3,5,'r',{c:cr,s:.5});for(const u of[6.6,W-6.6]){fen(g,f,u,13.6,1.5,3.6,'r',{c:cr,s:.3,vi:sh(rd,.8)});const p=KIT.P(f,u,13.7,.4);stat(g,p[0],13.7,p[2],2.6,cr)}
 /* coupole vernissée */const z=-9;b(g,0,14,z,10.5,4.5,10.5,oc);cy(g,0,18.5,z,5.1,5.1,4.4,16,oc);for(let k=0;k<8;k++){const a=(k+.5)/8*2*PI;fen(g,F(Math.cos(a)*5,0,z+Math.sin(a)*5,Math.cos(a),Math.sin(a)),0,19.3,1.5,2.8,'r',{c:cr,s:.25})}cy(g,0,22.9,z,5.7,5.7,.6,20,cr);MK.coupole(g,0,23.5,z,5.2,6.6,24,vt,{nerv:8,nc:C('#f2c14e'),nw:.22,lan:{r:1,h:4.6,c:cr,t:vt,croix:1.8}});
 /* campanile */const tx=7.4,tz=-17;b(g,tx,0,tz,5.6,25,5.6,oc);for(const y of[8,16,25])b(g,tx,y,tz,6.4,.6,6.4,cr);for(const[nx,nz]of[[0,1],[0,-1],[1,0],[-1,0]]){const q=F(tx+nx*2.8,0,tz+nz*2.8,nx,nz);fen(g,q,0,18,2.1,5.6,'r',{c:cr,s:.3,vi:C('#4a4038')});fen(g,q,0,10.6,1.5,3,'r',{c:cr,s:.25})}cy(g,tx,25.6,tz,2.3,2.2,3.6,8,oc);cy(g,tx,29.2,tz,2.7,2.7,.4,12,cr);MK.coupole(g,tx,29.6,tz,2.3,2.8,16,vt,{});croix(g,tx,32.3,tz,2);
 dalle(g,28,10,zf+5);return MK.versX(g)};
})();
