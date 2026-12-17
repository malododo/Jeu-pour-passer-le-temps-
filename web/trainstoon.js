/* Trains en style dessiné : formes de jouet (caisses en gélule, chaudières rondes, nez arrondis,
   grandes fenêtres claires, roues à jantes rouges). Remplace les modèles détaillés quand le style dessiné est actif. */
'use strict';
function vehGeoToon(v){const g=new Geo(),L=v.len,T=C('#ffffff',1),DK=C('#2b2f36'),GR=C('#8d949b'),LG=C('#d9dde0'),GL=C('#8fd0f5'),WH=C('#fbf8f0'),RD=C('#d9412b'),AU=C('#f2c14e'),CR=C('#f3ead2'),BK=C('#1d1f24');
 const pill=(x,y,z,l,h,w,rad,col)=>roundBox(g,x,y,z,l,h,w,rad,col);
 const mx=(x,y,z)=>new Float32Array([0,-1,0,0,1,0,0,0,0,0,1,0,x,y,z,1]),mz=(x,y,z)=>new Float32Array([1,0,0,0,0,0,1,0,0,-1,0,0,x,y,z,1]);
 const cylX=(x,y,z,r,len,col,seg=16)=>g.cyl(mx(x-len/2,y,z),0,0,0,r,r,len,seg,col);
 const capX=(x,y,z,r,len,col)=>{cylX(x,y,z,r,len,col);g.ball(new Float32Array([.55,0,0,0,0,1,0,0,0,0,1,0,x+len/2,y,z,1]),0,0,0,r,col,14);g.ball(new Float32Array([.55,0,0,0,0,1,0,0,0,0,1,0,x-len/2,y,z,1]),0,0,0,r,col,14)};
 const wheel=(x,r,rim=RD)=>{for(const s of[-1,1]){g.cyl(mz(x,r,s*.78),0,0,0,r,r,.26,16,BK);g.cyl(mz(x,r,s*(.78+.14)),0,0,0,r*.78,r*.78,.06,16,rim);g.cyl(mz(x,r,s*(.78+.2)),0,0,0,r*.25,r*.25,.06,10,WH)}};
 const bogie=(x,r=.5,n=2,base=2.2)=>{pill(x,r-.2,0,base+1.1,.6,2.2,.25,DK);for(let k=0;k<n;k++)wheel(x-base/2+k*base/(n-1),r)};
 const buffers=(h=1.05)=>{for(const s of[-1,1]){pill(s*(L/2-.15),h-.25,0,.3,.55,2.6,.12,RD);for(const z of[-.8,.8])g.ball(null,s*(L/2+.12),h,z,.2,DK,10)}};
 const win=(x,y,z,w,h,side=1)=>{pill(x,y-.08,z*side,w+.22,h+.16,.1,.12,WH);pill(x,y,z*side+side*.04,w,h,.08,.12,GL)};
 const winRow=(x0,x1,y,w,h,n,z=1.5)=>{for(let k=0;k<n;k++){const x=n===1?(x0+x1)/2:x0+(x1-x0)*k/(n-1);for(const s of[-1,1])win(x,y,z,w,h,s)}};
 const front=(x,y,w,h,dir)=>{pill(x,y-.08,0,.1,h+.16,w+.22,.14,WH);pill(x+dir*.05,y,0,.08,h,w,.14,GL)};
 const panto=(x,y)=>{pill(x,y,0,1.2,.2,1,.08,DK);for(const s of[-1,1])g.cyl(new Float32Array([1,0,0,0,0,Math.cos(.6*s),Math.sin(.6*s),0,0,-Math.sin(.6*s),Math.cos(.6*s),0,x,y+.2,0,1]),0,0,0,.06,.06,1.1,6,DK);pill(x,y+1.05,0,.3,.1,1.6,.05,DK)};
 const body=(x0,x1,y,h,col=T,roof=LG,rad=.55)=>{const l=x1-x0;pill((x0+x1)/2,y,0,l,h,2.95,rad,col);pill((x0+x1)/2,y+h-.35,0,l-.5,.55,2.75,.27,roof)};
 const chassis=(y=.95)=>pill(0,y,0,L-.3,.4,2.7,.18,DK);
 const ell=(x,y,z,rx,ry,rz,col)=>g.ball(new Float32Array([rx,0,0,0,0,ry,0,0,0,0,rz,0,x,y,z,1]),0,0,0,1,col,18);
 const isSteam=/^steam/.test(v.mod),mod=v.mod;
 if(isSteam){const tank=mod==='steamT',big=mod==='steam2'||mod==='steam3';
  const P={crampton:{drv:[1.15],lead:[.55],trail:0},bourb:{drv:[.78,.78,.78],lead:[]},pacific:{drv:[1,1,1],lead:[.5,.5],trail:.55},mikado:{drv:[.75,.75,.75,.75],lead:[.5]},ta030:{drv:[.72,.72,.72],lead:[]},p241:{drv:[1,1,1,1],lead:[.5,.5],trail:.55}}[v.id]||{drv:[.85,.85,.85],lead:[]};
  const tl=tank?0:big?7.4:5.2,cabL=2.8,cabX=-L/2+tl+cabL/2+.2,fr=L/2-.3,bx1=cabX+cabL/2,bl=fr-bx1,br=big?1.2:1.05,by=big?3:2.7;
  buffers();pill((fr+(-L/2+tl))/2,.75,0,fr-(-L/2+tl),.7,2.4,.3,DK);pill((fr+bx1)/2,1.55,0,bl,.25,3,.12,RD);
  capX(bx1+bl/2-.3,by,0,br,bl-1.2,T);for(let k=1;k<4;k++)cylX(bx1+bl*k/4,by,0,br+.04,.16,AU);
  cylX(fr-.6,by,0,br+.05,1,BK);g.ball(new Float32Array([.3,0,0,0,0,1,0,0,0,0,1,0,fr-.1,by,0,1]),0,0,0,br*.85,DK,14);g.ball(null,fr+.15,by,0,.16,AU,8);
  const chx=fr-.7;g.cyl(null,chx,by+br-.2,0,.42,.62,big?1:1.5,14,BK);g.cyl(null,chx,by+br+(big?.8:1.3),0,.66,.66,.18,14,BK);
  const dx=bx1+bl*.5;g.ball(null,dx,by+br-.05,0,.6,AU,12);g.ball(null,bx1+bl*.25,by+br-.1,0,.45,T,12);
  if(mod==='steam3')for(const s of[-1,1])pill(fr-1.1,by-.9,s*(br+.35),2.4,2,.12,.35,BK);
  if(tank)for(const s of[-1,1])pill(bx1+bl*.38,1.6,s*1.1,bl*.62,1.9,.8,.35,T);
  for(let k=0;k<2;k++)for(const s of[-1,1])cylX(bx1+bl/2,by+.2,s*(br+.1),.05,bl-.8,AU,6);
  const nd=P.drv.length,dr=P.drv[0],x0=fr-1.8-(P.lead.length?P.lead.length*1.2+.4:0),xs=[];for(let k=0;k<nd;k++)xs.push(x0-k*dr*2.25);
  for(let k=0;k<nd;k++)wheel(xs[k],P.drv[k]);P.lead.forEach((r,k)=>wheel(fr-.9-k*1.2,r,DK));if(P.trail)wheel(cabX-.3,P.trail,DK);
  if(nd>1)for(const s of[-1,1])pill((xs[0]+xs[nd-1])/2,dr*.45,s*1.08,Math.abs(xs[0]-xs[nd-1])+.5,.22,.14,.1,GR);
  pill(cabX,1.5,0,cabL,3,3.1,.6,T);pill(cabX,4.35,0,cabL+.7,.4,3.4,.2,DK);for(const s of[-1,1])win(cabX+.2,3.1,1.56,1.1,.9,s);front(cabX+cabL/2+.02,3.3,1.8,.7,1);
  if(!tank){const tx=-L/2+tl/2+.15;pill(tx,1.1,0,tl-.3,2.6,3,.55,T);g.ball(new Float32Array([(tl-1.4)/2,0,0,0,0,.5,0,0,0,0,1.2,0,tx+.3,3.5,0,1]),0,0,0,1,BK,10);
   const tn=big?3:2;for(let k=0;k<tn;k++)wheel(tx+(k-(tn-1)/2)*1.7,.55);for(const s of[-1,1])pill(tx,2.2,s*1.52,tl-.8,.14,.06,.06,AU)}
  return g}
 switch(mod){
  case'diesel':{buffers();chassis();bogie(L/2-3,.55);bogie(-L/2+3,.55);const cx=-L/2+4;pill(cx,1.15,0,3.4,3.5,3.05,.7,T);pill(cx,4.5,0,3.7,.35,3.2,.17,DK);
   for(const s of[-1,1])win(cx,3.4,1.55,1.6,.85,s);front(cx+1.72,3.5,2.2,.8,1);front(cx-1.72,3.5,2.2,.8,-1);
   pill((L/2-.3+cx+1.7)/2,1.15,0,L/2-.3-cx-1.7,2.4,2.5,.6,T);pill((-L/2+.3+cx-1.7)/2,1.15,0,cx-1.7+L/2-.3,2.4,2.5,.6,T);
   for(const s of[-1,1])pill(0,1.75,s*1.28,L-1.2,.22,.06,.08,AU);g.cyl(null,(L/2+cx)/2,3.5,0,.3,.26,.5,10,DK);break}
  case'tgv':{// motrice TGV : long nez profilé, pare-brise enveloppant
   chassis(1);bogie(L/2-7,.5,2,3);bogie(-L/2+3,.5,2,3);const bx1=L/2-8.2;body(-L/2+.3,bx1+.5,1.15,3.2,T,LG,.9);
   ell(bx1,2.6,0,8.1,1.65,1.47,T);ell(bx1+.4,1.55,0,8.4,.55,1.45,DK);ell(bx1+3,3.45,0,3.2,.62,1.2,GL);ell(bx1+3,3.5,0,3.3,.5,1.24,[GL[0]*.6,GL[1]*.6,GL[2]*.7,0]);
   for(const s2 of[-1,1]){pill(-L/2+(bx1+L/2)/2-.4,2.35,s2*1.47,bx1+L/2-1,.38,.08,.12,WH);ell(bx1+4,2.35,s2*1.05,4.6,.19,.4,WH);win(-L/2+2.5,3.2,1.5,1,.6,s2)}
   for(const s2 of[-1,1])g.ball(null,L/2-.4,1.95,s2*.55,.18,C('#fff2b3'),8);panto(-L/4,4.45);break}
  case'elec':{// BB 9200 / BB 16500 : caisse ronde, faces avant à deux grandes vitres, « moustaches »
   buffers();chassis(1);bogie(L/2-3.3,.55);bogie(-L/2+3.3,.55);body(-L/2+.3,L/2-.3,1.2,3.15,T,LG,.8);
   for(const dir of[-1,1]){const x=dir*(L/2-.25);for(const z of[-.62,.62]){pill(x,2.95,z,.12,1,1.05,.25,WH);pill(x+dir*.05,3.02,z,.1,.86,.9,.22,GL)}
    for(let k=0;k<3;k++)pill(x+dir*.04,1.95-k*.22,0,.06,.1,2.4-k*.5,.05,WH)}
   for(const s2 of[-1,1]){pill(0,2.25,s2*1.48,L-1.6,.14,.06,.05,WH);pill(0,2.55,s2*1.48,L-1.6,.14,.06,.05,WH);for(let k=-1;k<=1;k++)pill(k*L/4.5,3.25,s2*1.5,1.2,.55,.08,.2,GL)}
   pill(0,4.35,0,L*.45,.35,1.6,.17,GR);panto(L/4,4.4);panto(-L/4,4.4);break}
  case'elec2':{// CC 6500 / BB 22200 : « nez cassé » incliné vers l'avant
   buffers();chassis(1);if(L>18){bogie(L/2-3.6,.55,3,3.4);bogie(-L/2+3.6,.55,3,3.4)}else{bogie(L/2-3.2,.55);bogie(-L/2+3.2,.55)}
   const bl=L-4;body(-bl/2,bl/2,1.2,3.2,T,LG,.8);
   for(const dir of[-1,1]){const x0=dir*bl/2,x1=dir*(L/2-.2);roundBox(g,(x0+x1)/2,1.2,0,Math.abs(x1-x0)+.6,2.05,2.95,.55,T);
    const sl=(y0,y1,xa,xb,w,col)=>g.quad(null,[xa,y1,-w],[xa,y1,w],[xb,y0,w],[xb,y0,-w],col);
    const xa=x0,xb=x1-dir*.15;g.quad(null,dir>0?[xa,4.3,-1.4]:[xa,4.3,1.4],dir>0?[xa,4.3,1.4]:[xa,4.3,-1.4],dir>0?[xb,3.2,1.35]:[xb,3.2,-1.35],dir>0?[xb,3.2,-1.35]:[xb,3.2,1.35],T);
    g.quad(null,dir>0?[xa+dir*.2,4.22,-1.15]:[xa+dir*.2,4.22,1.15],dir>0?[xa+dir*.2,4.22,1.15]:[xa+dir*.2,4.22,-1.15],dir>0?[xb-dir*.12,3.3,1.1]:[xb-dir*.12,3.3,-1.1],dir>0?[xb-dir*.12,3.3,-1.1]:[xb-dir*.12,3.3,1.1],GL);
    for(const s2 of[-1,1])g.quad(null,dir*s2>0?[xa,4.3,s2*1.47]:[xb,3.2,s2*1.47],dir*s2>0?[xb,3.2,s2*1.47]:[xa,4.3,s2*1.47],[xb,1.2,s2*1.47],[xa,1.2,s2*1.47],T);
    pill(x1-dir*.05,2.55,0,.08,.3,2.4,.1,WH);for(const z of[-.8,.8])g.ball(null,x1+dir*.05,2.05,z,.17,C('#fff2b3'),8)}
   for(const s2 of[-1,1]){pill(0,2.05,s2*1.48,bl-.6,.5,.07,.2,BK);for(let k=0;k<5;k++)pill(-bl/2+1.6+k*(bl-3.2)/4,3.25,s2*1.5,.9,.55,.08,.2,GL)}
   panto(L/5,4.4);panto(-L/5,4.4);break}
  case'diesel2':{// CC 72000 : longue caisse, cabines aux deux bouts, ventilateurs sur le toit
   buffers();chassis(1);bogie(L/2-3.6,.55,3,3.4);bogie(-L/2+3.6,.55,3,3.4);body(-L/2+.3,L/2-.3,1.2,3.15,T,LG,.85);
   for(const dir of[-1,1]){const x=dir*(L/2-.25);for(const z of[-.6,.6]){pill(x,3,z,.12,.9,1,.25,WH);pill(x+dir*.05,3.06,z,.1,.76,.86,.22,GL)}
    for(const s2 of[-1,1])win(dir*(L/2-1.4),3.25,1.5,1,.7,s2)}
   for(const s2 of[-1,1]){pill(0,1.8,s2*1.48,L-1.4,.35,.07,.15,WH);pill(0,2.25,s2*1.48,L-1.4,.12,.07,.05,WH)}
   for(let k=-2;k<=2;k++){g.cyl(null,k*2.2,4.3,0,.5,.5,.25,14,GR);g.cyl(null,k*2.2,4.5,0,.38,.38,.06,12,DK)}break}
  case'ter':{// autorail TER : face avant ronde, grand pare-brise
   chassis(1);bogie(L/2-3.2,.5);bogie(-L/2+3.2,.5);const bx1=L/2-2.4;pill((-L/2+.3+bx1)/2,1.15,0,bx1+L/2-.3,3.4,2.95,.95,WH);pill((-L/2+.3+bx1)/2,1.15,0,bx1+L/2-.3,1.25,2.97,.5,T);
   ell(bx1,2.85,0,2.6,1.7,1.47,WH);ell(bx1,1.75,0,2.65,.62,1.48,T);ell(bx1+.9,3.35,0,1.6,.8,1.3,GL);
   for(const s2 of[-1,1]){pill((-L/2+bx1)/2,3.05,s2*1.485,bx1+L/2-3,.95,.06,.4,GL);for(const x of[bx1-3,-L/2+3.5])pill(x,1.4,s2*1.49,1.4,2.5,.07,.35,T)}
   const x=-L/2+.25;pill(x,2.9,0,.1,1.1,2.3,.4,GL);pill(0,4.5,0,L*.4,.35,1.8,.17,GR);break}
  case'diesel':case'railcar1':{
   if(mod==='diesel'){buffers();chassis();bogie(L/2-3,.55);bogie(-L/2+3,.55);const cx=-L/2+4;pill(cx,1.15,0,3.4,3.5,3.05,.7,T);pill(cx,4.5,0,3.7,.35,3.2,.17,DK);
    for(const s2 of[-1,1])win(cx,3.4,1.55,1.6,.85,s2);front(cx+1.72,3.5,2.2,.8,1);front(cx-1.72,3.5,2.2,.8,-1);
    pill((L/2-.3+cx+1.7)/2,1.15,0,L/2-.3-cx-1.7,2.4,2.5,.6,T);pill((-L/2+.3+cx-1.7)/2,1.15,0,cx-1.7+L/2-.3,2.4,2.5,.6,T);
    for(const s2 of[-1,1])pill(0,1.75,s2*1.28,L-1.2,.22,.06,.08,AU);g.cyl(null,(L/2+cx)/2,3.5,0,.3,.26,.5,10,DK);break}
   buffers();chassis(1);bogie(L/2-3.3,.55);bogie(-L/2+3.3,.55);body(-L/2+.3,L/2-.3,1.2,1.4,T,T,.55);pill(0,2.45,0,L-.6,1.6,2.95,.55,CR);pill(0,3.8,0,L-1,.5,2.75,.25,GR);
   for(const d of[-1,1])front(d*(L/2-.25),3.1,2.2,.9,d);for(const s2 of[-1,1])pill(0,2.05,s2*1.47,L-1.2,.3,.08,.1,CR);
   winRow(-L/2+2.8,L/2-1.8,2.8,1.4,.9,Math.max(3,Math.floor((L-4.6)/2.2)));const kx=L*.18;pill(kx,3.9,0,2.8,1.5,2.5,.45,T);for(const s2 of[-1,1])win(kx,4.6,1.27,1.8,.6,s2);front(kx+1.41,4.6,1.8,.6,1);break}
  case'coach':case'coach2':case'coach3':case'tgvc':case'tgvdd':{const tall=mod==='tgvdd',old=mod==='coach';buffers();chassis(1);
   if(old){wheel(L/2-2.4,.55);wheel(-L/2+2.4,.55)}else{bogie(L/2-2.6,.5);bogie(-L/2+2.6,.5)}
   const h=tall?3.9:old?2.7:2.9;body(-L/2+.3,L/2-.3,1.25,h,T,mod==='coach3'||mod==='tgvc'||tall?LG:C('#6b7076'),.6);
   const n=Math.max(3,Math.floor((L-3)/(old?2.1:2)));winRow(-L/2+2,L/2-2,2.75,old?1.1:1.25,.85,n);if(tall)winRow(-L/2+2,L/2-2,4.2,1.25,.8,n);
   const band=mod==='coach3'?C('#e06c2b'):mod==='tgvc'||tall?C('#2b3a7a'):AU;for(const s of[-1,1])pill(0,2.05,s*1.47,L-1.4,.22,.08,.1,band);
   for(const x of[L/2-1.1,-L/2+1.1])for(const s of[-1,1])pill(x,1.5,s*1.48,.9,2.3,.08,.2,[.35,.35,.35,1]);break}
  case'tank':case'tank2':{buffers();chassis();if(mod==='tank2'){bogie(L/2-2.4,.5);bogie(-L/2+2.4,.5)}else{wheel(L/2-2.2,.55);wheel(-L/2+2.2,.55)}
   capX(0,2.55,0,1.35,L-2.4,T);g.cyl(null,0,3.75,0,.55,.5,.5,12,T);g.cyl(null,0,4.25,0,.7,.7,.1,12,DK);for(const x of[-L/4,L/4])cylX(x,2.55,0,1.39,.18,DK);break}
  case'hop':case'hop2':{buffers();chassis();if(mod==='hop2'){bogie(L/2-2,.5);bogie(-L/2+2,.5)}else{wheel(L/2-1.9,.55);wheel(-L/2+1.9,.55)}
   const H=mod==='hop2'?2.6:2;pill(0,1.3,0,L-.6,H,2.9,.45,T);g.ball(new Float32Array([(L-1.6)/2,0,0,0,0,.45,0,0,0,0,1.2,0,0,1.3+H-.1,0,1]),0,0,0,1,BK,12);break}
  case'flat':case'flat2':{buffers();chassis();if(mod==='flat2'){bogie(L/2-2.2,.5);bogie(-L/2+2.2,.5)}else{wheel(L/2-2,.55);wheel(-L/2+2,.55)}
   pill(0,1.15,0,L-.4,.4,2.8,.15,T);const WD=C('#9a6a3f'),EN=C('#e6c28f');for(let r=0;r<2;r++)for(let k=0;k<4-r;k++){const z=-1+k*.66+r*.33,y=1.95+r*.6;cylX(0,y,z,.33,L-1.2,WD,12);for(const s of[-1,1])g.cyl(mx(s*(L/2-.6)-(s>0?0:.02),y,z),0,0,0,.28,.28,.02,12,EN)}break}
  case'grain':case'grain2':default:{buffers();chassis();const b=/2$/.test(mod)||mod==='box2';if(b||L>12){bogie(L/2-2.3,.5);bogie(-L/2+2.3,.5)}else{wheel(L/2-2,.55);wheel(-L/2+2,.55)}
   if(mod==='cont'){pill(0,1.15,0,L-.4,.35,2.7,.15,T);const CC=['#e0553a','#3b7dd8','#f2b632','#4caf63','#9aa1a8','#b0508a'];const nc=Math.max(1,Math.floor((L-.6)/6.2));
    for(let k=0;k<nc;k++){const x=-L/2+.5+(k+.5)*(L-1)/nc;pill(x,1.5,0,(L-1)/nc-.3,2.5,2.45,.3,C(CC[(k*3+Math.round(L))%CC.length]))}break}
   if(mod==='autos'){pill(0,1.15,0,L-.4,.3,2.7,.12,T);pill(0,2.75,0,L-.6,.2,2.7,.08,T);const CA=['#e0553a','#f3ead2','#3b7dd8','#4caf63','#f2b632','#9aa1a8','#b0508a'],n2=Math.max(2,Math.floor((L-1)/4.2));
    for(const y of[1.45,2.95])for(let k=0;k<n2;k++){const x=-L/2+.6+(k+.5)*(L-1.2)/n2,c=C(CA[(k*5+(y>2?3:0)+Math.round(L))%CA.length]);pill(x,y,0,3.4,.7,1.6,.3,c);pill(x-.2,y+.55,0,1.9,.6,1.45,.28,c);pill(x-.2,y+.75,0,1.95,.3,1.48,.12,GL)}break}
   const grain=/^grain/.test(mod);pill(0,1.2,0,L-.6,2.6,2.95,.6,T);pill(0,3.55,0,L-1,.5,2.75,.25,grain?T:LG);
   if(!grain)for(const s of[-1,1]){pill(0,1.5,s*1.49,2.3,2.1,.08,.15,[.8,.8,.8,1]);pill(0,2.4,s*1.55,2.6,.12,.06,.05,GR)}
   else for(let k=-1;k<=1;k++)g.cyl(null,k*L/4,3.95,0,.4,.4,.15,10,DK)}
 }
 return g}
