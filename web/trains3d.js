/* Trains détaillés : locomotives à vapeur (chaudière, boîte à fumée, cheminée, dôme, bielles, tender), diesels,
   électriques avec pantographes, nez cassé de la CC 6500, TGV, voitures à compartiments, métalliques, Corail,
   et wagons de marchandises détaillés. Remplace les modèles simples de models.js. */
'use strict';
function vehGeo0(v){const g=new Geo(),L=v.len,T=C('#ffffff',1),D=C('#222527'),D2=C('#2e3134'),BK=C('#161718'),GR=C('#5d6266'),ST=C('#8a8f93'),RED=C('#9c2b22'),BR=C('#c79a3e'),GL=C('#2b3742'),FR=C('#d9d4c8'),WD=C('#6b4c33');
 const rz=(x,y,z,a)=>{const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,s,0,0,-s,c,0,0,0,0,1,0,x,y,z,1])};
 const sy=(x,y,z,k)=>new Float32Array([1,0,0,0,0,k,0,0,0,0,1,0,x,y,z,1]);
 const wheel=(x,r,col,z=.8)=>{for(const s of[-1,1]){cylZ(g,null,x,r,s*z,r,.14,16,BK);cylZ(g,null,x,r,s*(z+.05),r*.86,.08,16,col||RED);cylZ(g,null,x,r,s*(z+.1),r*.22,.1,8,ST)}};
 const axleBox=(x,r)=>{for(const s of[-1,1])g.box(null,x,r-.22,s*1.02,.45,.44,.16,D2)};
 const bogie=(x,base=2.4,r=.46,n=2)=>{for(const s of[-1,1]){g.box(null,x,r-.3,s*1.05,base+1.2,.5,.12,D);g.box(null,x,r+.1,s*1.05,.7,.35,.16,D2)}
  for(let k=0;k<n;k++){const ax=x-base/2+k*base/(n-1);wheel(ax,r,D2);axleBox(ax,r)}};
 const ends=(h=.9,col=RED,w=2.8)=>{for(const s of[-1,1]){g.box(null,s*(L/2-.12),h,0,.24,.5,w,col);for(const z of[-.82,.82]){g.cylX(null,s*(L/2+.12),h+.25,z,.1,.28,8,ST);g.cylX(null,s*(L/2+.29),h+.25,z,.22,.06,10,ST)}g.box(null,s*(L/2+.1),h+.1,0,.2,.12,.12,ST)}};
 const roofArc=(x,len,y,w,col)=>{g.cylX(sy(0,y,0,.28),x,0,0,w/2,len,16,col)};
 const winRow=(x0,x1,y,h,w,step,col=GL,frame=FR,z=1.46)=>{for(let x=x0;x<=x1+1e-3;x+=step)for(const s of[-1,1]){g.box(null,x,y-.06,s*z,w+.14,h+.12,.05,frame);g.box(null,x,y,s*(z+.02),w,h,.05,col)}};
 const door=(x,y,h,w=.95)=>{for(const s of[-1,1]){g.box(null,x,y,s*1.47,w,h,.05,D2);g.box(null,x,y+h*.55,s*1.5,w*.6,h*.3,.04,GL);g.box(null,x+w*.3,y+h*.45,s*1.51,.05,.2,.04,ST)}};
 const panto=(x,y)=>{g.box(null,x,y,0,1.4,.18,1.2,D2);for(const s of[-1,1])g.box(null,x-.4,y+.15,s*.45,.18,.25,.18,FR);
  g.box(rz(x-.3,y+.3,0,.55),0,0,0,1.7,.08,.9,BK);g.box(rz(x+.4,y+1.1,0,-.75),0,0,0,1.6,.07,.5,BK);g.box(null,x-.15,y+1.62,0,.12,.08,1.9,ST)};
 const grille=(x,w,y,h)=>{for(const s of[-1,1])for(let k=0;k<6;k++)g.box(null,x-w/2+w*(k+.5)/6,y,s*1.48,w/6-.12,h,.04,D2)};
 switch(v.mod){
  case'steam':case'steam2':case'steamT':case'steam3':{
   const tank=v.mod==='steamT',big=v.mod==='steam2'||v.mod==='steam3',P={ta030:{drv:[.7,.7,.7],lead:[],trail:0},p241:{drv:[.98,.98,.98,.98],lead:[.5,.5],trail:.55},crampton:{drv:[1.05],dx:[-1.2],lead:[.55,.55],trail:0},bourb:{drv:[.72,.72,.72],lead:[],trail:0},pacific:{drv:[.95,.95,.95],lead:[.48,.48],trail:.55},mikado:{drv:[.68,.68,.68,.68],lead:[.48],trail:.5}}[v.id]||{drv:[.8,.8,.8],lead:[],trail:0};
   const tl=tank?.4:big?7.2:5,cabL=2.6,cabX=-L/2+tl+cabL/2+.2,front=L/2-.35,bx1=cabX+cabL/2,blen=front-bx1,br=big?1.02:.86,by=big?2.85:2.55,rb=1.5;
   ends(1.05,RED,2.9);
   // châssis et tablier
   g.box(null,(front+(-L/2+tl))/2,.75,0,front-(-L/2+tl),.75,1.3,BK);g.box(null,(front+bx1)/2+.1,rb,0,blen+.4,.12,3,BK);for(const s of[-1,1])g.box(null,(front+bx1)/2+.1,rb-.28,s*1.45,blen+.4,.28,.06,RED);
   // chaudière, boîte à fumée, porte, cheminée, dôme, soupapes, mains courantes
   g.cylX(null,bx1+blen/2-.6,by,0,br,blen-1.2,18,T);for(let k=1;k<4;k++)g.cylX(null,bx1+blen*k/4,by,0,br+.025,.08,18,BR);
   g.cylX(null,front-.7,by,0,br+.06,1.4,18,BK);g.cylX(null,front+.02,by,0,br*.82,.12,18,D2);g.box(null,front+.12,by-.04,0,.1,.08,.5,ST);
   const chx=front-.75;g.cyl(null,chx,by+br-.2,0,.3,.38,big?.95:1.5,12,BK);g.cyl(null,chx,by+br+(big?.72:1.27),0,.44,.42,.16,12,BK);
   const dx=bx1+blen*.52;g.cyl(null,dx,by+br-.25,0,.48,.42,.55,12,big?T:BR);g.ball(null,dx,by+br+.3,0,.42,big?T:BR,8);g.cyl(null,bx1+.6,by+br-.1,0,.16,.12,.4,8,BR);
   g.cyl(null,bx1+blen*.3,by+br-.15,0,.32,.28,.35,10,T);g.ball(null,bx1+blen*.3,by+br+.2,0,.28,T,6);
   for(const s of[-1,1])g.box(null,bx1+blen/2,by+.35,s*(br+.08),blen-.6,.05,.05,ST);
   g.box(null,bx1-.05,by-br,0,.25,br*2,br*1.6,BK);
   // cylindres et bielles
   for(const s of[-1,1]){g.cylX(null,front-1.5,1.2,s*1.2,.38,1.5,12,D2);g.box(null,front-1.5,1.55,s*1.2,1.2,.25,.3,D2)}
   // roues
   const nd=P.drv.length,dr=P.drv[0],span=(nd-1)*(dr*2.15),dx0=(P.dx?P.dx[0]:(front-1.9-(P.lead.length?P.lead.length*1.15+.6:0)))-0;const drvX=[];for(let k=0;k<nd;k++)drvX.push(dx0-k*dr*2.15);
   if(v.id==='crampton')drvX[0]=cabX+1.4;
   for(let k=0;k<nd;k++)wheel(drvX[k],P.drv[k],T,.86);
   P.lead.forEach((r,k)=>wheel(front-.8-k*1.15,r,D2,.82));if(P.trail)wheel(cabX-.4,P.trail,D2,.82);
   if(nd>1)for(const s of[-1,1]){const y=dr*.55;g.box(null,(drvX[0]+drvX[nd-1])/2,y,s*1.08,Math.abs(drvX[0]-drvX[nd-1])+.3,.12,.07,ST);
    const cx=front-2.2,cy=1.2,ex=drvX[Math.min(1,nd-1)],ey=dr*.35,a=Math.atan2(ey-cy,ex-cx),l=Math.hypot(ex-cx,ey-cy);g.box(rz((cx+ex)/2,(cy+ey)/2,s*1.13,a),0,-.06,0,l,.12,.07,ST)}
   else for(const s of[-1,1]){const cx=front-2.2,cy=1.2,ex=drvX[0],ey=dr*.4,a=Math.atan2(ey-cy,ex-cx),l=Math.hypot(ex-cx,ey-cy);g.box(rz((cx+ex)/2,(cy+ey)/2,s*1.13,a),0,-.06,0,l,.12,.07,ST)}
   // cabine
   const c0=cabX-cabL/2;g.box(null,cabX,rb,0,cabL,2.75,3,T,D);g.box(null,cabX,rb+2.75,0,cabL+.5,.12,3.2,D);roofArc(cabX,cabL+.4,rb+2.82,3.1,D);
   for(const s of[-1,1]){g.box(null,cabX+.3,rb+1.4,s*1.51,1,.95,.04,GL);g.box(null,cabX-.55,rb+.2,s*1.52,.7,2.1,.04,D2)}
   for(const s of[-1,1])g.box(null,cabX+cabL/2+.02,rb+1.85,s*.85,.05,.55,.5,GL);
   if(tank){for(const s2 of[-1,1]){g.box(null,bx1+blen*.36,rb,s2*1.12,blen*.62,1.55,.7,T,D);g.box(null,bx1+blen*.36,rb+1.55,s2*1.12,blen*.62+.05,.08,.74,D)}g.box(null,cabX-cabL/2-.5,rb,0,1,1.6,2.8,T,D);break}
   if(v.mod==='steam3'){for(const s2 of[-1,1]){g.box(null,front-1.2,by-.6,s2*(br+.35),2.4,1.9,.05,BK);g.box(null,(front+bx1)/2,rb-.05,s2*1.5,blen,.1,.04,RED)}}
   // tender
   const tx=-L/2+tl/2+.1;g.box(null,tx,1.05,0,tl-.3,.4,2.6,BK);g.box(null,tx,1.45,0,tl-.4,1.95,2.9,T,D);g.box(null,tx,3.4,0,tl-.4,.1,3,D);
   g.roof(null,tx+.3,3.4,0,tl-1.4,.6,2.3,C('#121212'));g.cyl(null,tx-tl/2+.9,3.4,0,.3,.3,.2,8,D2);for(const s of[-1,1])g.box(null,tx,2.1,s*1.47,tl-.6,.06,.04,BR);
   const tn=big?3:2;for(let k=0;k<tn;k++){const x=tx+(k-(tn-1)/2)*1.6;wheel(x,.5,D2,.82);axleBox(x,.5)}break}
  case'diesel':{ends(1.05,C('#e0c341'),2.9);bogie(L/2-3,2.2,.5);bogie(-L/2+3,2.2,.5);g.box(null,0,1.4,0,L-.4,.18,2.9,D);
   const cw=3.2;g.box(null,-L/2+4.2,1.58,0,cw,2.9,2.95,T,D);g.box(null,-L/2+4.2,4.48,0,cw+.3,.15,3.05,D);for(const s of[-1,1])g.box(null,-L/2+4.2,3.15,s*1.49,cw-.8,.85,.04,GL);
   for(const s of[-1,1])g.box(null,-L/2+4.2+s*(cw/2+.01),3.2,0,.04,.8,2.4,GL);
   const hx1=(L/2-.3+(-L/2+4.2+cw/2))/2,hl=L/2-.3-(-L/2+4.2+cw/2);g.box(null,hx1,1.58,0,hl,2.1,2.3,T,D);grille(hx1,hl-1,2,1.2);g.cyl(null,hx1+.5,3.68,0,.25,.22,.6,8,D2);
   const hx2=(-L/2+.3+(-L/2+4.2-cw/2))/2,hl2=(-L/2+4.2-cw/2)-(-L/2+.3);g.box(null,hx2,1.58,0,hl2,2.1,2.3,T,D);
   for(const s of[-1,1])g.box(null,0,1.6,s*1.2,L-1,.15,.05,C('#e8d34a'));break}
  case'diesel2':{ends(1.05,D,2.95);bogie(L/2-3.6,3.6,.52,3);bogie(-L/2+3.6,3.6,.52,3);g.box(null,0,1.4,0,L-.3,.2,2.95,D);
   g.box(null,0,1.6,0,L-1.4,2.75,2.95,T,ST);roofArc(0,L-1.4,4.32,2.95,ST);
   for(const s of[-1,1]){const x=s*(L/2-.7);g.box(null,x,1.6,0,1.4,2.3,2.95,T);g.quad(null,[s*(L/2-1.4),4.35,-1.45],[s*(L/2-1.4),4.35,1.45],[s*(L/2),3.9,1.4],[s*(L/2),3.9,-1.4],T);
    g.quad(null,[s*(L/2-.02),3.85,-1.3],[s*(L/2-.02),3.85,1.3],[s*(L/2-.02),3,1.3],[s*(L/2-.02),3,-1.3],GL);for(const z of[-1,1])g.box(null,s*(L/2-.7),3,z*1.48,.9,.75,.04,GL)}
   grille(0,L-6,2.6,1.1);for(const s of[-1,1])g.box(null,0,2.2,s*1.49,L-1,.25,.03,C('#e9e2cf'));g.cyl(null,1.5,4.55,0,.5,.5,.25,12,D2);g.cyl(null,-1.5,4.55,0,.5,.5,.25,12,D2);break}
  case'elec':{ends(1.05,D,2.95);bogie(L/2-3.4,2.6,.55);bogie(-L/2+3.4,2.6,.55);g.box(null,0,1.4,0,L-.3,.2,2.95,D);
   g.box(null,0,1.6,0,L-.6,2.8,2.95,T,ST);g.box(null,0,4.4,0,L-.8,.2,2.6,ST);
   for(const s of[-1,1]){g.box(null,s*(L/2-.31),3.05,0,.04,.85,2.5,GL);for(const z of[-1,1])g.box(null,s*(L/2-1.2),3.1,z*1.48,1,.75,.04,GL);g.box(null,s*(L/2-.3),2.4,0,.05,.18,2.95,C('#e9e2cf'))}
   grille(0,L-5,2.65,1);for(const s of[-1,1])g.box(null,0,2.2,s*1.49,L-.8,.3,.03,C('#e9e2cf'));panto(L/4,4.6);panto(-L/4,4.6);break}
  case'elec2':{ // CC 6500 « nez cassé »
   ends(1.05,D,2.95);bogie(L/2-3.6,3.6,.55,3);bogie(-L/2+3.6,3.6,.55,3);g.box(null,0,1.4,0,L-.3,.2,2.95,D);
   const bl=L-3.2;g.box(null,0,1.6,0,bl,2.9,2.95,T,ST);g.box(null,0,4.5,0,bl-.4,.2,2.5,ST);
   for(const s of[-1,1]){const x0=s*bl/2,x1=s*(L/2-.1);
    g.quad(null,[x0,4.5,-1.47],[x0,4.5,1.47],[x1,3.3,1.4],[x1,3.3,-1.4],T);g.quad(null,[x1,3.3,-1.4],[x1,3.3,1.4],[x1-s*.6,1.6,1.47],[x1-s*.6,1.6,-1.47],T);
    for(const z of[-1,1]){g.quad(null,[x0,4.5,z*1.47],[x1,3.3,z*1.4],[x1-s*.6,1.6,z*1.47],[x0,1.6,z*1.47],T)}
    g.quad(null,[x0+s*.15,4.35,-1.2],[x0+s*.15,4.35,1.2],[x1-s*.1,3.4,1.15],[x1-s*.1,3.4,-1.15],GL);
    g.quad(null,[x1-s*.05,3.25,-1.3],[x1-s*.05,3.25,1.3],[x1-s*.45,2.1,1.35],[x1-s*.45,2.1,-1.35],C('#d8d1bc'))}
   for(const s of[-1,1]){g.box(null,0,2.1,s*1.49,bl,.35,.03,C('#2a2a2a'));for(let k=0;k<5;k++)g.box(null,-bl/2+1.6+k*(bl-3.2)/4,3.2,s*1.49,.8,.6,.04,GL)}
   panto(L/5,4.7);panto(-L/5,4.7);break}
  case'tgv':{ends(.95,D,2.8);bogie(L/2-6.5,3,.46);bogie(-L/2+3,3,.46);g.box(null,0,1.2,0,L-.4,.2,2.85,D);
   const bx=L/2-8.5;g.box(null,(bx+(-L/2+.3))/2,1.35,0,bx+L/2-.3,3,2.9,T,C('#d6d9dc'));roofArc((bx+(-L/2+.3))/2,bx+L/2-.3,4.33,2.9,C('#d6d9dc'));
   const N=8;for(let k=0;k<N;k++){const t0=k/N,t1=(k+1)/N,f=t=>[bx+t*(L/2-bx),4.35-Math.pow(t,1.6)*2.5,1.45-Math.pow(t,2)*.55,1.35+Math.pow(t,1.3)*.1];const a=f(t0),b=f(t1);
    g.quad(null,[a[0],a[1],-a[2]],[a[0],a[1],a[2]],[b[0],b[1],b[2]],[b[0],b[1],-b[2]],k>2&&k<6?GL:T);for(const s of[-1,1])g.quad(null,[a[0],a[1],s*a[2]],[b[0],b[1],s*b[2]],[b[0],a[3],s*b[2]],[a[0],a[3],s*a[2]],T)}
   g.quad(null,[L/2,1.35,-.9],[L/2,1.35,.9],[L/2,1.85,.9],[L/2,1.85,-.9],T);
   for(const s of[-1,1]){g.box(null,(bx-L/2)/2,2.05,s*1.46,bx+L/2-1,.32,.03,C('#2b3a7a'));g.box(null,bx-1.2,3.1,s*1.46,1.2,.6,.03,GL);g.box(null,bx+2.5,1.6,s*1.43,4.5,.28,.03,C('#2b3a7a'))}
   panto(-L/4,4.55);break}
  case'coach':{ends(.95,D,2.7);g.box(null,0,.75,0,L-.6,.35,1.6,BK);wheel(L/2-2.4,.5,D2);wheel(-L/2+2.4,.5,D2);axleBox(L/2-2.4,.5);axleBox(-L/2+2.4,.5);
   g.box(null,0,1.15,0,L-.5,2.5,2.85,T,D);roofArc(0,L-.3,3.65,3,C('#3b3f42'));for(const x of[-L/4,0,L/4])g.cyl(null,x,3.95,0,.16,.12,.3,8,D2);
   const nc=Math.max(3,Math.round((L-1)/2.3));for(let k=0;k<nc;k++){const x=-L/2+.5+(k+.5)*(L-1)/nc;door(x,1.3,2.1,.8);for(const s of[-1,1]){g.box(null,x+(L-1)/nc/2-.04,1.2,s*1.45,.06,2.4,.05,WD)}}
   for(const s of[-1,1]){g.box(null,0,.95,s*1.55,L-1,.08,.3,WD);g.box(null,0,3.3,s*1.45,L-.6,.08,.06,BR)}break}
  case'coach2':case'coach3':case'tgvc':{const cor=v.mod==='coach3',tg=v.mod==='tgvc';ends(.95,D,2.8);bogie(L/2-2.6,2.4,.46);bogie(-L/2+2.6,2.4,.46);
   g.box(null,0,1.15,0,L-.4,.25,2.7,D);for(const x of[-L/6,L/6])g.box(null,x,.75,0,2.2,.45,1.6,D2);
   g.box(null,0,1.4,0,L-.5,2.55,2.95,T,ST);roofArc(0,L-.5,3.95,2.95,tg?C('#d6d9dc'):C('#555b60'));
   const dz=1.6;door(L/2-1.1,1.45,2.2);door(-L/2+1.1,1.45,2.2);
   const n=Math.max(3,Math.floor((L-4.4)/(cor?2.2:1.9)));winRow(-L/2+2.2+(L-4.4)/n/2,L/2-2.2-(L-4.4)/n/2+.01,2.45,cor?.95:.85,cor?1.6:1.15,(L-4.4)/n);
   if(cor){for(const s of[-1,1]){g.box(null,L/2-1.1,1.4,s*1.475,.95,2.5,.03,C('#e06c2b'));g.box(null,-L/2+1.1,1.4,s*1.475,.95,2.5,.03,C('#e06c2b'));for(let k=0;k<3;k++)g.box(null,0,1.75+k*.15,s*1.48,L-3,.04,.02,C('#aeb4b8'))}}
   else if(tg){for(const s of[-1,1])g.box(null,0,2.05,s*1.48,L-.6,.3,.03,C('#2b3a7a'))}
   else for(const s of[-1,1])g.box(null,0,2.15,s*1.48,L-.6,.06,.03,C('#d8cf9a'));
   if(!tg)for(let k=-2;k<=2;k++)g.cyl(null,k*L/6,4.35,0,.22,.18,.18,8,D2);break}
  case'tank':case'tank2':{const b=v.mod==='tank2';ends(.95,D,2.7);if(b){bogie(L/2-2.4,2.2,.46);bogie(-L/2+2.4,2.2,.46)}else{wheel(L/2-2.2,.48,D2);wheel(-L/2+2.2,.48,D2);axleBox(L/2-2.2,.48);axleBox(-L/2+2.2,.48)}
   g.box(null,0,1,0,L-.4,.3,2.6,D);g.cylX(null,0,2.55,0,1.32,L-1.2,18,T);for(const s of[-1,1])g.cyl(rz(s*(L/2-.6),2.55,0,-s*Math.PI/2),0,0,0,1.32,.9,.35,18,T);
   g.cyl(null,0,3.75,0,.55,.5,.45,12,T);g.box(null,0,4.15,0,1.4,.06,1.4,D2);for(const s of[-1,1]){g.box(null,0,1.4,s*1.38,.08,2.5,.08,D2);for(let k=0;k<5;k++)g.box(null,0,1.5+k*.5,s*1.42,.5,.05,.05,ST)}
   for(const x of[-L/4,L/4])g.cylX(null,x,2.55,0,1.36,.12,18,D2);break}
  case'hop':case'hop2':{const b=v.mod==='hop2';ends(.95,D,2.7);if(b){bogie(L/2-2,2,.46);bogie(-L/2+2,2,.46)}else{wheel(L/2-1.9,.48,D2);wheel(-L/2+1.9,.48,D2);axleBox(L/2-1.9,.48);axleBox(-L/2+1.9,.48)}
   g.box(null,0,1,0,L-.4,.3,2.6,D);const H=b?2.6:2;g.box(null,0,1.6,0,L-.8,H,2.85,T,C('#1b1b1b'));
   for(const s of[-1,1]){for(let x=-L/2+.6;x<=L/2-.5;x+=(L-1.2)/(b?6:4))g.box(null,x,1.6,s*1.45,.12,H,.08,ST);g.box(null,0,1.6+H-.1,s*1.45,L-.8,.12,.08,ST)}
   for(const s of[-1,1])g.quad(null,[s*(L/2-.4),1.6,-1.2],[s*(L/2-.4),1.6,1.2],[s*(L/2-1.6),.85,1],[s*(L/2-1.6),.85,-1],D2);break}
  case'flat':case'flat2':{const b=v.mod==='flat2';ends(.95,D,2.7);if(b){bogie(L/2-2.2,2.2,.46);bogie(-L/2+2.2,2.2,.46)}else{wheel(L/2-2,.48,D2);wheel(-L/2+2,.48,D2);axleBox(L/2-2,.48);axleBox(-L/2+2,.48)}
   g.box(null,0,1,0,L-.4,.45,2.8,T,WD);for(let k=0;k<6;k++)g.box(null,0,1.46,-1.25+k*.5,L-.5,.02,.06,C('#4e3a29'));
   for(let x=-L/2+.6;x<L/2;x+=(L-1.2)/(b?6:4))for(const s of[-1,1])g.box(null,x,1.45,s*1.38,.15,1.5,.15,GR);break}
  case'grain':case'grain2':{const b=v.mod==='grain2';ends(.95,D,2.7);if(b){bogie(L/2-2.2,2.2,.46);bogie(-L/2+2.2,2.2,.46)}else{wheel(L/2-2,.48,D2);wheel(-L/2+2,.48,D2);axleBox(L/2-2,.48);axleBox(-L/2+2,.48)}
   g.box(null,0,1,0,L-.4,.3,2.6,D);g.box(null,0,1.3,0,L-.8,2.3,2.85,T,T);roofArc(0,L-.8,3.6,2.85,T);
   for(const s of[-1,1])for(let x=-L/2+.7;x<=L/2-.6;x+=(L-1.4)/(b?7:4))g.box(null,x,1.3,s*1.45,.1,2.3,.06,D2);for(let k=-1;k<=1;k++)g.box(null,k*L/4,4.15,0,.8,.12,.8,D2);break}
  case'railcar1':{ // autorail « Picasso » X 3800 : poste de conduite surélevé
   const CR=C('#efe4c8');ends(.95,D,2.8);bogie(L/2-3,2.4,.46);bogie(-L/2+3,2.4,.46);g.box(null,0,1.15,0,L-.4,.25,2.8,D);
   g.box(null,0,1.4,0,L-.5,1.3,2.95,T);g.box(null,0,2.7,0,L-.5,1.25,2.95,CR);roofArc(0,L-.5,3.95,2.95,C('#8f8a7e'));
   for(const s2 of[-1,1]){g.box(null,0,2.62,s2*1.48,L-.8,.1,.03,T);for(const xx of[-1,1])g.quad(null,[xx*(L/2-.25),1.4,s2*1.47],[xx*(L/2-.25),3.95,s2*1.47],[xx*(L/2+.15),3.7,s2*1.2],[xx*(L/2+.15),1.6,s2*1.25],T)}
   winRow(-L/2+2,L/2-2,2.95,.8,1.1,1.7,GL,CR);door(L/2-1.2,1.45,2.3);door(-L/2+1.2,1.45,2.3);
   const kx=L*.18;g.box(null,kx,4.05,0,2.6,1.35,2.5,T);g.box(null,kx,5.4,0,2.8,.12,2.7,D);for(const s2 of[-1,1]){g.box(null,kx,4.55,s2*1.26,2.2,.7,.04,GL);g.box(null,kx+s2*1.31,4.55,0,.04,.7,2.1,GL)}
   for(const s2 of[-1,1])g.box(null,s2*(L/2-.2),3.05,0,.05,.7,2.3,GL);break}
  case'ter':{ // autorail moderne X 73500
   ends(.95,D,2.8);bogie(L/2-3.2,2.4,.46);bogie(-L/2+3.2,2.4,.46);g.box(null,0,1.1,0,L-.4,.3,2.8,D);const bl=L-3.4,SV=C('#d7dbde');
   g.box(null,0,1.4,0,bl,2.8,2.95,SV);roofArc(0,bl,4.2,2.95,C('#bfc4c8'));
   for(const s2 of[-1,1]){const x0=s2*bl/2,x1=s2*(L/2-.05);
    g.quad(null,[x0,4.2,-1.47],[x0,4.2,1.47],[x1,3.2,1.2],[x1,3.2,-1.2],T);g.quad(null,[x1,3.2,-1.2],[x1,3.2,1.2],[x1,1.4,1.3],[x1,1.4,-1.3],T);
    for(const z of[-1,1])g.quad(null,[x0,4.2,z*1.47],[x1,3.2,z*1.2],[x1,1.4,z*1.3],[x0,1.4,z*1.47],T);
    g.quad(null,[x0+s2*.2,4.05,-1.2],[x0+s2*.2,4.05,1.2],[x1-s2*.05,3.15,1.05],[x1-s2*.05,3.15,-1.05],GL);
    g.box(null,0,1.45,s2*1.48,bl,.55,.03,T);g.box(null,0,2.4,s2*1.485,bl-1.2,1,.03,GL);door(bl*.25,1.4,2.4,1.3);door(-bl*.25,1.4,2.4,1.3)}break}
  case'tgvdd':{ // remorque TGV Duplex à deux niveaux
   ends(.95,D,2.8);bogie(L/2-1.4,3,.46);bogie(-L/2+1.4,3,.46);g.box(null,0,1.1,0,L-.4,.2,2.8,D);
   g.box(null,0,1.1,0,L-.4,3.6,2.95,C('#dfe3e7'));roofArc(0,L-.4,4.7,2.95,C('#cfd4d8'));
   for(const s2 of[-1,1]){g.box(null,0,1.3,s2*1.48,L-.8,.45,.03,T);g.box(null,0,2.1,s2*1.485,L-2.2,.75,.03,GL);g.box(null,0,3.45,s2*1.485,L-2.2,.75,.03,GL);g.box(null,0,4.35,s2*1.48,L-.8,.12,.03,T)}
   door(L/2-.8,1.3,2.3,.9);door(-L/2+.8,1.3,2.3,.9);break}
  case'cont':{ // porte-conteneurs
   ends(.95,D,2.7);bogie(L/2-2.2,2.2,.46);bogie(-L/2+2.2,2.2,.46);g.box(null,0,1,0,L-.4,.35,2.7,T);
   const CC=['#b8412e','#2b5f8f','#d49a2a','#3f7d4a','#8a8f93','#7a3a5c'],nc=Math.max(1,Math.floor((L-.6)/6.2));
   for(let k=0;k<nc;k++){const x=-L/2+.5+(k+.5)*(L-1)/nc,col=C(CC[(k*3+Math.round(L))%CC.length]);g.box(null,x,1.35,0,(L-1)/nc-.3,2.55,2.45,col);
    for(const s2 of[-1,1])for(let q=0;q<7;q++)g.box(null,x-((L-1)/nc-.5)/2+q*((L-1)/nc-.5)/6,1.4,s2*1.235,.06,2.45,.03,C('#000000'))}break}
  case'autos':{ // porte-autos à deux étages
   ends(.95,D,2.7);bogie(L/2-2.2,2.2,.46);bogie(-L/2+2.2,2.2,.46);g.box(null,0,1,0,L-.4,.25,2.7,D);g.box(null,0,2.7,0,L-.6,.12,2.7,T);
   for(const s2 of[-1,1]){for(let x=-L/2+.6;x<=L/2-.5;x+=(L-1.2)/6)g.box(null,x,1.2,s2*1.3,.14,2.9,.1,T);g.box(null,0,4.05,s2*1.3,L-.6,.1,.12,T)}
   const CA=['#c94c3c','#e8e2d0','#2f5d8c','#3f7d4a','#d9a83a','#4a4f57','#8c3a5a'];const n2=Math.max(2,Math.floor((L-1)/4.2));
   for(const y of[1.25,2.82])for(let k=0;k<n2;k++){const x=-L/2+.6+(k+.5)*(L-1.2)/n2,col=C(CA[(k*5+(y>2?3:0)+Math.round(L))%CA.length]);g.box(null,x,y,0,3.6,.7,1.6,col);g.box(null,x-.2,y+.7,0,1.9,.55,1.45,col);g.box(null,x-.2,y+.78,0,1.95,.4,1.47,GL)}break}
  default:{const b=v.mod==='box2';ends(.95,D,2.7);if(b){bogie(L/2-2.4,2.2,.46);bogie(-L/2+2.4,2.2,.46)}else{wheel(L/2-2.1,.48,D2);wheel(-L/2+2.1,.48,D2);axleBox(L/2-2.1,.48);axleBox(-L/2+2.1,.48)}
   g.box(null,0,1,0,L-.4,.3,2.6,D);g.box(null,0,1.3,0,L-.8,2.55,2.85,T,T);roofArc(0,L-.6,3.85,2.95,C('#4a4744'));
   for(const s of[-1,1]){for(let x=-L/2+.6;x<=L/2-.5;x+=(L-1.2)/(b?8:5))g.box(null,x,1.3,s*1.45,.1,2.55,.06,D2);g.box(null,0,1.35,s*1.5,2.2,2.3,.06,T);g.box(null,0,3.65,s*1.53,2.6,.12,.1,ST);for(let k=0;k<4;k++)g.box(null,0,1.6+k*.55,s*1.53,2.1,.04,.03,D2)}}
 }
 return g}

/* nouveaux modèles de trains */
for(const v of[
 {id:'ta030',k:'loco',n:'030 TA tender',y:1880,vmax:65,pw:600,wt:55,len:11,p:70000,run:11000,mod:'steamT',col:'#3a2e28',desc:'Petite vapeur sans tender, pour les manœuvres et les petites lignes.'},
 {id:'p241',k:'loco',n:'241 P Mountain',y:1948,vmax:120,pw:2900,wt:131,len:27,p:340000,run:34000,mod:'steam3',col:'#1f1f22',desc:'La dernière grande vapeur française, pour les express lourds.'},
 {id:'x3800',k:'loco',n:'Autorail Picasso',y:1950,vmax:120,pw:250,wt:32,len:21,p:160000,run:16000,mod:'railcar1',col:'#b3362b',desc:'Autorail des lignes régionales, avec son poste de conduite sur le toit.'},
 {id:'bb16500',k:'loco',n:'BB 16500',y:1958,vmax:140,pw:2580,wt:71,len:14,p:380000,run:33000,mod:'elec',col:'#2f6b4a',elec:1,desc:'Électrique polyvalente « danseuse ». Voie électrifiée requise.'},
 {id:'bb22200',k:'loco',n:'BB 22200',y:1976,vmax:160,pw:4360,wt:89,len:17.5,p:560000,run:44000,mod:'elec2',col:'#c86b2a',elec:1,desc:'Électrique bicourant au nez cassé. Voie électrifiée requise.'},
 {id:'x73500',k:'loco',n:'Autorail TER',y:1999,vmax:140,pw:514,wt:49,len:28,p:720000,run:52000,mod:'ter',col:'#2a6fb3',desc:'Autorail régional moderne, sans électrification.'},
 {id:'tgvdx',k:'loco',n:'Motrice TGV Duplex',y:1996,vmax:300,pw:8800,wt:68,len:22,p:1600000,run:110000,mod:'tgv',col:'#2b4a8a',elec:1,desc:'Grande vitesse à deux niveaux. Voie électrifiée requise.'},
 {id:'vl',k:'wag',n:'Voiture-lits',y:1925,vmax:140,wt:52,len:23,p:70000,run:3200,cap:36,cg:'pax',mod:'coach2',col:'#1d2f5e'},
 {id:'vdd',k:'wag',n:'Remorque Duplex',y:1996,vmax:300,wt:40,len:19,p:240000,run:6000,cap:100,cg:'pax',mod:'tgvdd',col:'#2b4a8a'},
 {id:'m3',k:'wag',n:'Wagon frigorifique',y:1930,vmax:100,wt:20,len:12,p:28000,run:1500,cap:30,cg:'march',mod:'box2',col:'#e9e4d8'},
 {id:'m4',k:'wag',n:'Porte-conteneurs',y:1968,vmax:120,wt:22,len:19,p:52000,run:2200,cap:60,cg:'march',mod:'cont',col:'#4a4f57'},
 {id:'m5',k:'wag',n:'Porte-autos',y:1965,vmax:120,wt:26,len:26,p:60000,run:2400,cap:50,cg:'march',mod:'autos',col:'#8a8f93'}
]){if(!VEHI[v.id]){VEH.push(v);VEHI[v.id]=v}}
