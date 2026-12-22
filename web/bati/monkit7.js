/* PIÈCES DE MONUMENT (refonte, phase 9) : ogives et pleins cintres moulurés, portails à voussures, rosaces, colonnes,
   balustrades, pinacles, arcs-boutants, coupoles et flèches lisses, statues. Tout est en volume, sans image.
   Échelle commune à tous les monuments : 0,75 fois la réalité (0,62 pour la tour Eiffel). */
'use strict';
const MK={};
(function(){
const P=KIT.P,Q=KIT.Q,T3=KIT.T3,PI=Math.PI;
const n3=F=>[F.N[0],0,F.N[1]],u3=F=>[F.U[0],0,F.U[1]],sh=(c,k)=>[Math.min(1,c[0]*k),Math.min(1,c[1]*k),Math.min(1,c[2]*k),c[3]];
MK.sh=sh;MK.F=KIT.face;MK.VI=C('#3f5f86');MK.OR=C('#e2b23c');
MK.b=(g,x,y,z,w,h,d,c,t)=>g.box(null,x,y,z,w,h,d,c,t);
MK.rb=(g,x,y,z,w,h,d,r,c)=>roundBox(g,x,y,z,w,h,d,r,c);
MK.cy=(g,x,y,z,r0,r1,h,s,c)=>g.cyl(null,x,y,z,r0,r1,h,s,c);
/* boîte posée sur une face */
MK.fb=(g,F,u0,u1,v0,v1,s0,s1,c,t)=>{t=t||sh(c,1.04);if(Math.abs(F.N[0]*F.N[1])<1e-6)return KIT.fb(g,F,u0,u1,v0,v1,s0,s1,c,t);/* face oblique : boîte tournée */
 const um=(u0+u1)/2,sm=(s0+s1)/2,p=P(F,um,Math.min(v0,v1),sm);g.box(M4.trs(p[0],p[1],p[2],Math.atan2(F.N[0],F.N[1]),1,1,1),0,0,0,Math.abs(u1-u0),Math.abs(v1-v0),Math.abs(s1-s0),c,t)};
/* corps de révolution : profil [[rayon,hauteur],…], normales lisses, portion d'angle au choix */
MK.tour=(g,x,y,z,pr,seg,c,a0=0,a1=PI*2)=>{const n=pr.length,ns=pr.map((p,i)=>{const a=pr[Math.max(0,i-1)],b=pr[Math.min(n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return[dy/l,-dx/l]});
 const k=g.vc;for(let i=0;i<n;i++)for(let s=0;s<=seg;s++){const a=a0+(a1-a0)*s/seg,co=Math.cos(a),si=Math.sin(a);g.v(null,x+co*pr[i][0],y+pr[i][1],z+si*pr[i][0],co*ns[i][0],ns[i][1],si*ns[i][0],Array.isArray(c[0])?c[Math.min(c.length-1,i)]:c)}
 for(let i=0;i<n-1;i++)for(let s=0;s<seg;s++){const a=k+i*(seg+1)+s,b=a+1,d=a+seg+1,e=d+1;g.i.push(a,d,e,a,e,b)}return g};
/* coupole : bombée, avec nervures, corniche et lanternon */
MK.coupole=(g,x,y,z,r,h,seg,c,o={})=>{const n=o.n||9,pr=[];for(let i=0;i<=n;i++){const t=i/n*PI/2;pr.push([r*Math.pow(Math.cos(t),o.e||1),h*Math.sin(t)])}MK.tour(g,x,y,z,pr,seg,c);
 if(o.nerv)for(let k=0;k<o.nerv;k++){const a=k/o.nerv*2*PI,co=Math.cos(a),si=Math.sin(a),w=o.nw||r*.03;for(let i=0;i<n-1;i++){const p=pr[i],q=pr[i+1],f=1.035,A=[x+co*p[0]*f,y+p[1]*f,z+si*p[0]*f],B=[x+co*q[0]*f,y+q[1]*f,z+si*q[0]*f],w2=w*(1-i/n*.5);
  Q(g,[A[0]-si*w2,A[1],A[2]+co*w2],[A[0]+si*w2,A[1],A[2]-co*w2],[B[0]+si*w2,B[1],B[2]-co*w2],[B[0]-si*w2,B[1],B[2]+co*w2],o.nc||sh(c,1.15),[co,.4,si])}}
 if(o.lan){const L=o.lan,yt=y+h*.985;MK.cy(g,x,yt,z,L.r*1.25,L.r*1.25,L.h*.12,16,L.c);for(let k=0;k<8;k++){const a=k/8*2*PI;MK.cy(g,x+Math.cos(a)*L.r*.86,yt+L.h*.12,z+Math.sin(a)*L.r*.86,L.r*.16,L.r*.16,L.h*.5,6,L.c)}MK.cy(g,x,yt+L.h*.12,z,L.r*.6,L.r*.6,L.h*.5,10,o.lv||MK.VI);MK.cy(g,x,yt+L.h*.6,z,L.r*1.15,L.r*1.15,L.h*.08,16,L.c);
  MK.tour(g,x,yt+L.h*.68,z,[[L.r,0],[L.r*.86,L.h*.12],[L.r*.45,L.h*.24],[.12,L.h*.32],[.08,L.h*.55]],14,L.t||c);if(L.croix)MK.croix(g,x,yt+L.h*1.2,z,L.croix)}return g};
MK.croix=(g,x,y,z,h,c=MK.OR,ax)=>{const w=h*.1;MK.b(g,x,y,z,w,h,w,c);ax?MK.b(g,x,y+h*.62,z,w,w,h*.56,c):MK.b(g,x,y+h*.62,z,h*.56,w,w,c)};
/* contour d'une baie : 'o' ogive, 'r' plein cintre, 'd' droite */
const baie=(w,h,k,n=6)=>{const H=w/2,L=[[-H,0]];if(k==='d'){L.push([-H,h],[H,h],[H,0]);return L}
 if(k==='o'){const v=Math.max(h*.2,h-w*.88),f=(h-v)/(w*.866);for(let i=0;i<=n;i++){const a=i/n*PI/3;L.push([H-w*Math.cos(a),v+w*Math.sin(a)*f])}for(let i=n-1;i>=0;i--){const a=i/n*PI/3;L.push([-H+w*Math.cos(a),v+w*Math.sin(a)*f])}}
 else{const v=h-H;for(let i=0;i<=2*n;i++){const a=PI-i/(2*n)*PI;L.push([Math.cos(a)*H,v+Math.sin(a)*H])}}L.push([H,0]);return L};MK.contour=baie;
const plein=(g,F,u,v,L,s,c)=>{const N=n3(F),o=P(F,u,v,s);for(let i=0;i<L.length-1;i++)T3(g,o,P(F,u+L[i][0],v+L[i][1],s),P(F,u+L[i+1][0],v+L[i+1][1],s),c,N)};MK.plein=plein;
/* anneau entre deux contours : face avant en s1, jouée intérieure jusqu'à s0, jouée extérieure jusqu'au mur */
const anneau=(g,F,u,v,I,O,s0,s1,c,ext=true)=>{const N=n3(F),U=u3(F);for(let i=0;i<I.length-1;i++){const a=I[i],b=I[i+1],p=O[i],q=O[i+1],du=b[0]-a[0],dv=b[1]-a[1],m=[-( -dv)*U[0]*-1,-du,-(-dv)*U[2]*-1],nn=[dv*U[0],-du,dv*U[2]];
  Q(g,P(F,u+a[0],v+a[1],s1),P(F,u+b[0],v+b[1],s1),P(F,u+q[0],v+q[1],s1),P(F,u+p[0],v+p[1],s1),c,N);
  Q(g,P(F,u+a[0],v+a[1],s0),P(F,u+b[0],v+b[1],s0),P(F,u+b[0],v+b[1],s1),P(F,u+a[0],v+a[1],s1),sh(c,.86),nn);
  if(ext)Q(g,P(F,u+p[0],v+p[1],0),P(F,u+q[0],v+q[1],0),P(F,u+q[0],v+q[1],s1),P(F,u+p[0],v+p[1],s1),c,[-nn[0],-nn[1],-nn[2]])}};MK.anneau=anneau;
/* fenêtre de monument : vitrail en retrait dans une moulure saillante, meneaux */
MK.fen=(g,F,u,v,w,h,k,o={})=>{const m=o.m||Math.min(.55,w*.16),s=o.s||.35,I=baie(w,h,k,o.n||5),O=baie(w+2*m,h+m*(k==='o'?1.5:1),k,o.n||5);plein(g,F,u,v,I,.05,o.vi||MK.VI);anneau(g,F,u,v,I,O,.05,s,o.c);
 if(o.men){const mw=Math.min(.16,w*.05);for(let i=1;i<=o.men;i++){const x=u-w/2+w*i/(o.men+1);MK.fb(g,F,x-mw,x+mw,v,v+h*(k==='d'?1:.72),.05,s*.7,o.c)}}if(o.app!==false)MK.fb(g,F,u-w/2-m*1.3,u+w/2+m*1.3,v-m*.8,v,0,s*1.4,o.c)};
/* portail à voussures : chaque ressaut s'enfonce un peu plus, tympan clair, porte de bois, gâble */
MK.portail=(g,F,u,v,w,h,k,o)=>{const S=o.s||2.4,n=o.n||4,c=o.c,st=w*(o.e||.075);let I=null;const Lk=i=>baie(w-2*st*i,h-st*i*1.35,k,6);const O=baie(w+2*st,h+st*1.4,k,6);anneau(g,F,u,v,Lk(0),O,S*(1-1/n),S,c);
 for(let i=1;i<n;i++)anneau(g,F,u,v,Lk(i),Lk(i-1),S*(1-(i+1)/n)+.06,S*(1-i/n),i&1?sh(c,.93):c,false);I=Lk(n-1);plein(g,F,u,v,I,.06,sh(c,1.03));const iw=w-2*st*(n-1),ih=h*(o.ph||.52);
 MK.fb(g,F,u-iw/2,u+iw/2,v+ih,v+ih+h*.035,.06,.35,c);KIT.fq(g,F,u-iw/2,v,u+iw/2,v+ih,.09,o.bois||C('#8a4f2c'));MK.fb(g,F,u-.09*w*.5,u+.09*w*.5,v,v+ih,.08,.4,c);
 for(const e of[-1,1])MK.fb(g,F,u+e*iw*.27-iw*.012,u+e*iw*.27+iw*.012,v+.2,v+ih-.1,.08,.18,C('#5f3319'));
 if(o.gable){const hw=w/2+st*1.6,y0=v+h*.62,y1=v+h+w*o.gable;for(const e of[-1,1]){const a=P(F,u+e*hw,y0,S*.8),b=P(F,u,y1,S*.8),a2=P(F,u+e*(hw-st*1.7),y0,S*.8),b2=P(F,u,y1-st*3.4,S*.8),d=P(F,u+e*hw,y0,S+.35),f=P(F,u,y1,S+.35),d2=P(F,u+e*(hw-st*1.7),y0,S+.35),f2=P(F,u,y1-st*3.4,S+.35),U=u3(F),N=n3(F);
   Q(g,d,f,f2,d2,c,N);Q(g,a,b,f,d,sh(c,1.05),[U[0]*e,.6,U[2]*e]);Q(g,a2,b2,f2,d2,sh(c,.85),[-U[0]*e,-.6,-U[2]*e])}
  const t=P(F,u,y1,S*.9);MK.cy(g,t[0],t[1]-.2,t[2],w*.05,w*.02,w*.16,6,c);g.ball(null,t[0],t[1]+w*.16,t[2],w*.04,c,6)}};
/* porte simple dans un encadrement */
MK.porte=(g,F,u,v,w,h,k,o)=>{const m=o.m||w*.14,I=baie(w,h,k),O=baie(w+2*m,h+m,k);plein(g,F,u,v,I,.06,o.bois||C('#8a4f2c'));anneau(g,F,u,v,I,O,.06,o.s||.35,o.c);MK.fb(g,F,u-.05,u+.05,v,v+h*.92,.06,.14,C('#5f3319'));if(k!=='d'||o.imp)MK.fb(g,F,u-w/2,u+w/2,v+h*.7,v+h*.7+.14,.06,.2,o.c)};
/* rosace : moulure ronde, pétales, cœur */
MK.rose=(g,F,u,v,r,c,o={})=>{const n=o.n||12,N=n3(F),L=k=>{const R=[];for(let i=0;i<=24;i++){const a=-i/24*2*PI;R.push([Math.cos(a)*k,Math.sin(a)*k])}return R},s=o.s||.6;const I=L(r),O=L(r*1.16);const ce=P(F,u,v,.06);
 for(let i=0;i<24;i++)T3(g,ce,P(F,u+I[i][0],v+I[i][1],.06),P(F,u+I[i+1][0],v+I[i+1][1],.06),i%2?(o.v1||C('#3a63a8')):(o.v2||C('#8a4a86')),N);anneau(g,F,u,v,I,O,.06,s,c);anneau(g,F,u,v,L(r*.2),L(r*.32),.06,s*.75,c);
 for(let i=0;i<n;i++){const a=i/n*2*PI,co=Math.cos(a),si=Math.sin(a),w=r*.032,q=(t,e,ss)=>P(F,u+co*t*r-si*w*e,v+si*t*r+co*w*e,ss);Q(g,q(.3,-1,s*.6),q(1.02,-1,s*.6),q(1.02,1,s*.6),q(.3,1,s*.6),c,N);
  const am=a+PI/n,pr=r*Math.sin(PI/n)*.78,cu=u+Math.cos(am)*r*.76,cv=v+Math.sin(am)*r*.76,A=[],B=[];for(let j=0;j<=8;j++){const b=-j/8*2*PI;A.push([Math.cos(b)*pr*.74,Math.sin(b)*pr*.74]);B.push([Math.cos(b)*pr,Math.sin(b)*pr])}for(let j=0;j<8;j++)Q(g,P(F,cu+A[j][0],cv+A[j][1],s*.6),P(F,cu+A[j+1][0],cv+A[j+1][1],s*.6),P(F,cu+B[j+1][0],cv+B[j+1][1],s*.6),P(F,cu+B[j][0],cv+B[j][1],s*.6),c,N)}};
/* colonne : base, fût galbé, chapiteau */
MK.col=(g,x,y,z,r,h,c,o={})=>{const s=o.seg||12;MK.b(g,x,y,z,r*2.7,r*.5,r*2.7,c);MK.tour(g,x,y+r*.5,z,[[r*1.3,0],[r*1.3,r*.35],[r,r*.6],[r*.99,h*.4],[r*.84,h-r*2.4],[r*.95,h-r*2.1],[o.cor?r*1.35:r*1.2,h-r*1.2]],s,c);MK.b(g,x,y+h-r*.72,z,r*2.7,r*.72,r*2.7,o.cc||c)};
/* balustrade d'un point à un autre */
MK.balu=(g,x0,z0,x1,z1,y,h,c,o={})=>{const dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz),a=Math.atan2(-dz,dx),M=M4.trs((x0+x1)/2,y,(z0+z1)/2,a,1,1,1),e=o.e||.3;g.box(M,0,h*.82,0,L,h*.18,e*1.5,c);g.box(M,0,0,0,L,h*.12,e*1.3,c);const p=o.p||h*.55,n=Math.max(1,Math.round(L/p));for(let i=0;i<n;i++)g.box(M,-L/2+(i+.5)*L/n,h*.12,0,p*.42,h*.7,e*.8,c)};
/* créneaux ronds sur une ligne */
MK.cren=(g,x0,z0,x1,z1,y,c,o={})=>{const dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz),a=Math.atan2(-dz,dx),w=o.w||1.5,n=Math.max(1,Math.round(L/(w*1.75))),h=o.h||1.5,e=o.e||.9,M=M4.trs((x0+x1)/2,y,(z0+z1)/2,a,1,1,1);for(let i=0;i<n;i++){const u=-L/2+(i+.5)*L/n;g.box(M,u,0,0,w,h*.8,e,c);const k=[u-w/2,u+w/2];g.roof(M,u,h*.8,0,w,h*.28,e,sh(c,1.05))}};
/* mâchicoulis : petites consoles sous un parapet en surplomb, le long d'une face */
MK.machi=(g,F,u0,u1,v,o)=>{const c=o.c,s=o.s||.9,h=o.h||1.6,p=o.p||1.5,n=Math.max(1,Math.round((u1-u0)/p));for(let i=0;i<n;i++){const u=u0+(i+.5)*(u1-u0)/n;MK.fb(g,F,u-.22,u+.22,v-.9,v,0,s*.95,sh(c,.9));MK.fb(g,F,u-.2,u+.2,v-1.6,v-.9,0,s*.5,sh(c,.9))}MK.fb(g,F,u0-s,u1+s,v,v+h,0,s,c)};
/* pinacle : dé, fût à pans, aiguille à crochets */
MK.pina=(g,x,y,z,r,h,c)=>{MK.b(g,x,y,z,r*2,h*.34,r*2,c);MK.b(g,x,y+h*.34,z,r*2.5,h*.05,r*2.5,sh(c,1.05));for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])MK.cy(g,x+a*r*.75,y+h*.36,z+b*r*.75,r*.3,.02,h*.2,4,c);MK.cy(g,x,y+h*.38,z,r*.95,.04,h*.6,8,c);g.ball(null,x,y+h*.97,z,r*.28,c,6)};
/* arc-boutant : du contrefort (x0,z0,y0) au mur haut (x1,z1,y1), dessous courbe */
MK.fly=(g,x0,y0,z0,x1,y1,z1,e,h,c)=>{const n=5,dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz)||1,nx=-dz/L*e/2,nz=dx/L*e/2,pt=(t,k)=>{const top=y0+(y1-y0)*t,bot=y0-h*2.6+(y1-h*1.1-y0+h*2.6)*Math.sin(t*PI/2);return[x0+dx*t+nx*k,0,z0+dz*t+nz*k,top,bot]};
 for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n;const A=pt(a,1),B=pt(b,1),D=pt(a,-1),E2=pt(b,-1);Q(g,[A[0],A[3],A[2]],[B[0],B[3],B[2]],[E2[0],E2[3],E2[2]],[D[0],D[3],D[2]],sh(c,1.05),[0,1,0]);Q(g,[A[0],A[4],A[2]],[B[0],B[4],B[2]],[E2[0],E2[4],E2[2]],[D[0],D[4],D[2]],sh(c,.85),[0,-1,0]);
  Q(g,[A[0],A[4],A[2]],[B[0],B[4],B[2]],[B[0],B[3],B[2]],[A[0],A[3],A[2]],c,[nx,0,nz]);Q(g,[D[0],D[4],D[2]],[E2[0],E2[4],E2[2]],[E2[0],E2[3],E2[2]],[D[0],D[3],D[2]],c,[-nx,0,-nz])}};
/* toit à deux pans le long de z (faîte en z) avec faîtage arrondi et crête */
MK.toitZ=(g,x,y,z0,z1,w,h,c,o={})=>{const H=w/2+(o.d||.5),f=.93,p=[[-H,0],[-H*.09,h*f],[0,h],[H*.09,h*f],[H,0]];for(let i=0;i<4;i++){const a=p[i],b=p[i+1];Q(g,[x+a[0],y+a[1],z0],[x+a[0],y+a[1],z1],[x+b[0],y+b[1],z1],[x+b[0],y+b[1],z0],c,[a[0]+b[0],w*.6,0])}
 const pc=o.pc||c;for(const[z,s]of[[z0,-1],[z1,1]])if(!(o.no===s||o.no===2))for(let i=0;i<4;i++)T3(g,[x,y,z],[x+p[i][0],y+p[i][1],z],[x+p[i+1][0],y+p[i+1][1],z],pc,[0,0,s]);if(o.cr)for(let z=z0+.6;z<z1;z+=1.3)MK.b(g,x,y+h-.05,z,.14,.55,.5,o.cr)};
/* flèche à pans, lisse, avec crochets */
MK.fleche=(g,x,y,z,r,h,seg,c,o={})=>{MK.tour(g,x,y,z,[[r,0],[r*.52,h*.42],[r*.2,h*.78],[.06,h]],seg,c);if(o.cr)for(let k=0;k<o.cr;k++){const a=k/o.cr*2*PI;for(let i=1;i<9;i++){const t=i/10,rr=r*(1-t)*1.02;g.ball(null,x+Math.cos(a)*rr,y+h*t,z+Math.sin(a)*rr,Math.max(.12,r*.075*(1-t*.6)),o.cc||c,4)}}};
/* statue simple : robe, épaules, tête */
MK.stat=(g,x,y,z,h,c)=>{MK.tour(g,x,y,z,[[h*.19,0],[h*.15,h*.4],[h*.19,h*.72],[h*.08,h*.82]],8,c);g.ball(null,x,y+h*.9,z,h*.1,c,8)};
/* chien assis / lucarne sur une face */
MK.luc=(g,F,u,v,w,h,c,rf,s=.5)=>{MK.fb(g,F,u-w/2,u+w/2,v,v+h,-1.6,s,c);KIT.fq(g,F,u-w*.32,v+h*.15,u+w*.32,v+h*.85,s+.02,MK.VI);const a=P(F,u-w*.62,v+h,s+.12),b=P(F,u+w*.62,v+h,s+.12),t=P(F,u,v+h+w*.5,s+.12);T3(g,a,b,t,c,n3(F));const a2=P(F,u-w*.62,v+h,-2),b2=P(F,u+w*.62,v+h,-2),t2=P(F,u,v+h+w*.5,-2),U=u3(F);Q(g,a,t,t2,a2,rf,[-U[0],1,-U[2]]);Q(g,b,t,t2,b2,rf,[U[0],1,U[2]])};
/* comble à la française : tronc de pyramide sur un rectangle */
MK.comble=(g,x,y,z,w,d,h,i,c,o={})=>{const a=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]],b=a.map(p=>[p[0]-Math.sign(p[0])*Math.min(i,w/2),p[1]-Math.sign(p[1])*Math.min(i,d/2)]);const m=a.map((p,k)=>[p[0]+(b[k][0]-p[0])*.32,p[1]+(b[k][1]-p[1])*.32]);const S=[[a,0],[m,h*.62],[b,h]];for(let q=0;q<2;q++)for(let k=0;k<4;k++){const j=(k+1)%4,A=S[q][0],B=S[q+1][0],y0=y+S[q][1],y1=y+S[q+1][1];Q(g,[x+A[k][0],y0,z+A[k][1]],[x+A[j][0],y0,z+A[j][1]],[x+B[j][0],y1,z+B[j][1]],[x+B[k][0],y1,z+B[k][1]],c,[(A[k][0]+A[j][0])/2/w,.25,(A[k][1]+A[j][1])/2/d])}
 Q(g,[x+b[0][0],y+h,z+b[0][1]],[x+b[1][0],y+h,z+b[1][1]],[x+b[2][0],y+h,z+b[2][1]],[x+b[3][0],y+h,z+b[3][1]],o.top||sh(c,1.08),[0,1,0])};
/* quart de tour : la façade +z devient −x (repère des cathédrales du jeu) */
MK.versX=g=>{for(const A of[g.p,g.n])for(let i=0;i<A.length;i+=3){const x=A[i],z=A[i+2];A[i]=-z;A[i+2]=x}return g};
MK.ech=(g,k)=>{for(let i=0;i<g.p.length;i++)g.p[i]*=k;return g};
/* poutre entre deux points quelconques (charpente métallique) */
MK.poutre=(g,p,q,w,c)=>{const d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],l=Math.hypot(...d)||1;let a=Math.abs(d[1])/l>.9?[1,0,0]:[0,1,0];const cr=(u,v)=>[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],nm=v=>{const k=Math.hypot(...v)||1;return v.map(x=>x/k*w/2)};const A=nm(cr(d,a)),B=nm(cr(d,A)),pt=(o,i,j)=>[o[0]+A[0]*i+B[0]*j,o[1]+A[1]*i+B[1]*j,o[2]+A[2]*i+B[2]*j];
 for(const[i,j,k,m]of[[1,1,1,-1],[1,-1,-1,-1],[-1,-1,-1,1],[-1,1,1,1]])Q(g,pt(p,i,j),pt(p,k,m),pt(q,k,m),pt(q,i,j),c,[A[0]*(i+k)+B[0]*(j+m),A[1]*(i+k)+B[1]*(j+m),A[2]*(i+k)+B[2]*(j+m)])};
/* pan de mur [u0,u1]×[v0,v1] percé d'une arche ouverte (centre u, départ v0), avec sa voûte sur la profondeur dp */
MK.percee=(g,F,u0,u1,v0,v1,u,w,h,k,dp,c,o={})=>{const N=n3(F),L=baie(w,h,k,7).slice(1,-1),W0=u-w/2,W1=u+w/2,ci=o.ci||sh(c,.86);for(const s of o.dos?[0,-dp]:[0]){const M=s?[-N[0],0,-N[2]]:N,q=(a,b,d,e)=>Q(g,P(F,a,b,s),P(F,d,b,s),P(F,d,e,s),P(F,a,e,s),c,M);if(W0>u0+.01)q(u0,v0,W0,v1);if(u1>W1+.01)q(W1,v0,u1,v1);
  for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1];if(b[0]-a[0]<1e-3)continue;Q(g,P(F,u+a[0],v0+a[1],s),P(F,u+b[0],v0+b[1],s),P(F,u+b[0],v1,s),P(F,u+a[0],v1,s),c,M)}}
 const I=baie(w,h,k,7),U=u3(F);for(let i=0;i<I.length-1;i++){const a=I[i],b=I[i+1],du=b[0]-a[0],dv=b[1]-a[1];if(o.pied===false&&(i===0||i===I.length-2))continue;Q(g,P(F,u+a[0],v0+a[1],0),P(F,u+b[0],v0+b[1],0),P(F,u+b[0],v0+b[1],-dp),P(F,u+a[0],v0+a[1],-dp),ci,[dv*U[0],-du,dv*U[2]])}
 if(o.m){const O=baie(w+2*o.m,h+o.m,k,7);anneau(g,F,u,v0,I,O,0,o.s||.3,o.mc||sh(c,1.06))}};
/* étages de fenêtres régulières sur une face : lignes [v,h,type,encadrement] */
MK.rangs=(g,F,u0,u1,n,rg,o)=>{const p=(u1-u0)/n;for(const[v,h,k,x]of rg)for(let i=0;i<n;i++){const u=u0+(i+.5)*p;MK.fen(g,F,u,v,o.w||p*.42,h,k||'d',{c:o.c,s:o.s||.22,m:o.m||.22,n:4,vi:o.vi});if(x==='f'){const a=P(F,u-p*.36,v+h+.35,.35),b=P(F,u+p*.36,v+h+.35,.35),t=P(F,u,v+h+1,.35);T3(g,a,b,t,o.c,n3(F));MK.fb(g,F,u-p*.38,u+p*.38,v+h+.2,v+h+.42,0,.5,o.c)}
  if(x==='b'){MK.fb(g,F,u-p*.36,u+p*.36,v-.25,v,0,.9,o.c);MK.fb(g,F,u-p*.36,u+p*.36,v+.75,v+.86,.8,.9,o.fer||C('#39424a'));for(let j=0;j<=5;j++){const q=u-p*.34+j*p*.136;MK.fb(g,F,q-.04,q+.04,v,v+.8,.82,.88,o.fer||C('#39424a'))}}}};
MK.drapeau=(g,x,y,z,h,cs)=>{MK.cy(g,x,y,z,.12,.08,h,6,C('#d9d3c4'));g.ball(null,x,y+h,z,.2,MK.OR,6);const w=h*.42/cs.length,H=h*.3;cs.forEach((c,i)=>MK.b(g,x+.1+w*(i+.5),y+h-H-.1,z,w,H,.08,C(c)))};
/* version de loin : on retire les pièces trop fines pour être vues (moulures, balustres, poutrelles) */
MK.loin=(g,ep=.5)=>{const P0=g.p,I=g.i,o=new Geo(),m=new Map(),CS=g.c.length/g.vc;for(let q=0;q<I.length;q+=3){const a=I[q]*3,b=I[q+1]*3,c=I[q+2]*3,ux=P0[b]-P0[a],uy=P0[b+1]-P0[a+1],uz=P0[b+2]-P0[a+2],vx=P0[c]-P0[a],vy=P0[c+1]-P0[a+1],vz=P0[c+2]-P0[a+2],wx=vx-ux,wy=vy-uy,wz=vz-uz,x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,L=Math.sqrt(Math.max(ux*ux+uy*uy+uz*uz,vx*vx+vy*vy+vz*vz,wx*wx+wy*wy+wz*wz));if(Math.sqrt(x*x+y*y+z*z)/(L||1)<ep)continue;
 for(let k=0;k<3;k++){const j=I[q+k];let n=m.get(j);if(n===undefined){n=o.vc;m.set(j,n);o.p.push(P0[j*3],P0[j*3+1],P0[j*3+2]);o.n.push(g.n[j*3],g.n[j*3+1],g.n[j*3+2]);for(let e=0;e<CS;e++)o.c.push(g.c[j*CS+e])}o.i.push(n)}}return o};
})();
