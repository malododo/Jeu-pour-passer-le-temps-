/* Monuments détaillés : cathédrale gothique (tours, rosace, portails, arcs-boutants, flèche, abside),
   église de village (clocher, horloge, flèche d'ardoise), hôtel de ville (fronton, horloge, campanile, drapeau). */
'use strict';
const _markGeoBase=markGeo;
markGeo=function(t){const f=MONU3D[t];return f?f():_markGeoBase(t)};
const rxM=(x,y,z,a)=>{const c=Math.cos(a),s=Math.sin(a);return new Float32Array([1,0,0,0,0,c,s,0,0,-s,c,0,x,y,z,1])};
const lancet=(g,x,y,z,w,h,face,col)=>{ // fenêtre en arc brisé sur une face (face='x' : mur perpendiculaire à x, 'z' : à z)
 if(face==='x'){g.box(null,x,y,z,.12,h,w,col);g.tri(null,[x,y+h,z-w/2],[x,y+h,z+w/2],[x,y+h+w*.75,z],col);g.tri(null,[x,y+h,z+w/2],[x,y+h,z-w/2],[x,y+h+w*.75,z],col)}
 else{g.box(null,x,y,z,w,h,.12,col);g.tri(null,[x-w/2,y+h,z],[x+w/2,y+h,z],[x,y+h+w*.75,z],col);g.tri(null,[x+w/2,y+h,z],[x-w/2,y+h,z],[x,y+h+w*.75,z],col)}};
const MONU3D={
 notredame(){return MONU3D.cathedrale(true)},
 cathedrale(onIsland){const g=new Geo(),st=C('#ddd1b5'),st2=C('#cbbd9e'),dk=C('#2a2b2f'),lead=C('#56616a'),gl=C('#34405a'),gl2=C('#5a3d63');
  if(onIsland){/* sur l'île : parvis pavé devant la façade seulement, jardin au chevet */g.box(null,-38,-.6,0,34,.9,40,C('#d8ccae'));g.box(null,42,-.6,0,22,.8,30,C('#6f9a46'))}else g.box(null,0,-.6,0,96,1,54,C('#c2b8a3'));
  const x0=-16,nl=48,xe=x0+nl,xc=x0+nl*.6;
  // nef, bas-côtés, transept, abside
  g.box(null,x0+nl/2,0,0,nl,19,14,st);g.roof(null,x0+nl/2,19,0,nl,10,15,lead);g.box(null,x0+nl/2,19,0,nl,.5,14.4,st2);
  for(const s of[-1,1]){g.box(null,x0+nl/2,0,s*10,nl,9.5,6,st2);g.quad(null,[x0,9.5,s*13],[xe,9.5,s*13],[xe,12.5,s*7],[x0,12.5,s*7],lead)}
  g.box(null,xc,0,0,10,19,36,st);g.roof(M4.trs(xc,0,0,Math.PI/2,1,1,1),0,19,0,36,10,10.8,lead);
  for(const s of[-1,1]){g.cylX(null,xc,14,s*18.05,3,.15,20,gl2);g.cylX(null,xc,14,s*18.02,3.4,.1,20,st2)}
  g.cyl(null,xe,0,0,7,7,19,18,st);g.cyl(null,xe,19,0,7.4,0,7,18,lead);
  // flèche à la croisée
  g.box(null,xc,28,0,3.4,3,3.4,lead);g.cyl(null,xc,31,0,2,0,24,8,lead);g.cyl(null,xc,55,0,.12,.05,2.5,4,C('#b8933a'));
  for(const[dx,dz]of[[-1.7,-1.7],[1.7,-1.7],[-1.7,1.7],[1.7,1.7]])g.cyl(null,xc+dx,31,dz,.35,0,4,4,lead);
  // fenêtres hautes et basses, arcs-boutants avec pinacles
  for(let x=x0+4;x<xe-2;x+=5.2){if(Math.abs(x-xc)<6)continue;for(const s of[-1,1]){lancet(g,x,11.5,s*7.05,1.6,5.2,'z',gl);lancet(g,x,3,s*13.05,1.4,4,'z',gl);
   g.box(null,x+2.6,0,s*14.5,1.3,13,1.8,st2);g.cyl(null,x+2.6,13,s*14.5,.75,0,3.5,4,st2);g.box(rxM(x+2.6,15,s*10.6,s*.42),0,-.4,0,.8,.8,8.4,st2)}}
  // façade ouest, tours, rosace, galerie des rois, portails
  const fx=x0-3.5;g.box(null,fx,0,0,7,23,27,st);for(const s of[-1,1]){g.box(null,fx,23,s*8.5,7.5,13,10,st);g.box(null,fx,36,s*8.5,8,.8,10.5,st2);
   for(const z of[-2,2])lancet(g,fx-3.82,26,s*8.5+z,1.5,6.5,'x',dk);for(const xx of[-1.8,1.8])lancet(g,fx+xx,26,s*(8.5+5.06),1.5,6.5,'z',dk);
   for(const[a,b]of[[-3.6,-4.8],[3.6,-4.8],[-3.6,4.8],[3.6,4.8]])g.cyl(null,fx+a,36.8,s*8.5+b,.4,0,2.2,4,st2)}
  g.box(null,fx-3.6,23,0,.5,1.2,7,st2);for(let z=-12;z<=12;z+=1.6)g.box(null,fx-3.8,14,z,.3,2.2,.9,st2);g.box(null,fx-3.6,13.6,0,.6,.4,27,st2);g.box(null,fx-3.6,16.4,0,.6,.4,27,st2);
  g.cylX(null,fx-3.85,19.6,0,3.2,.2,28,gl2);g.cylX(null,fx-3.8,19.6,0,3.7,.12,28,st2);for(let k=0;k<12;k++){const a=k/12*Math.PI*2;g.box(M4.mul(rxM(fx-3.97,19.6,0,a),M4.trs(0,0,0,0,1,1,1)),0,-.06,1.6,.06,.12,3.2,st2)}
  for(const z of[-8.5,0,8.5]){const w=z?4:4.6;g.box(null,fx-3.62,0,z,.4,6,w+1,st2);g.box(null,fx-3.86,0,z,.12,5.4,w,dk);g.tri(null,[fx-3.87,5.4,z-w/2],[fx-3.87,5.4,z+w/2],[fx-3.87,8.6,z],dk);g.tri(null,[fx-3.87,5.4,z+w/2],[fx-3.87,5.4,z-w/2],[fx-3.87,8.6,z],dk)}
  for(const z of[-13.7,-4.3,4.3,13.7])g.box(null,fx-4,0,z,1.4,23,1.2,st2);
  return g},
 eglise(){const g=new Geo(),st=C('#d9cdb2'),st2=C('#c4b694'),sl=C('#4f565f'),dk=C('#2b2b2e'),gl=C('#35415a');
  g.box(null,0,-.4,0,42,.8,24,C('#c2b8a3'));g.box(null,3,0,0,22,10,11,st);g.roof(null,3,10,0,22.6,5.5,12,sl);
  g.cyl(null,14,0,0,5.5,5.5,10,14,st);g.cyl(null,14,10,0,5.8,0,4.5,14,sl);
  for(let x=-5;x<=11;x+=4)for(const s of[-1,1]){lancet(g,x,3.6,s*5.56,1.2,3.6,'z',gl);g.box(null,x+2,0,s*6.1,1,7,1.2,st2)}
  // clocher : tour carrée, horloge, abat-sons, flèche d'ardoise
  const tx=-11;g.box(null,tx,0,0,7,20,7,st);g.box(null,tx,20,0,7.6,.6,7.6,st2);
  for(const[fx,fz,face]of[[-3.53,0,'x'],[3.53,0,'x'],[0,-3.53,'z'],[0,3.53,'z']]){lancet(g,tx+fx,15,fz,1.6,3.4,face,dk);if(face==='x')g.cylX(null,tx+fx*1.005,11,fz,1.2,.12,18,C('#f2efe6'));else cylZ(g,null,tx+fx,11,fz*1.005,1.2,.12,18,C('#f2efe6'))}
  for(const s of[-1,1]){g.box(null,tx-3.62,11,0,.06,.9,.12,dk);g.box(null,tx-3.62,11,0,.06,.12,.6,dk)}
  g.cyl(null,tx,20.6,0,4.3,0,15,8,sl);g.box(null,tx,35.4,0,.12,2.2,.12,dk);g.box(null,tx,36.6,0,.12,.12,1.1,dk);
  g.box(null,tx-3.55,0,0,.2,4.2,2.6,dk);g.tri(null,[tx-3.67,4.2,-1.3],[tx-3.67,4.2,1.3],[tx-3.67,5.8,0],dk);g.tri(null,[tx-3.67,4.2,1.3],[tx-3.67,4.2,-1.3],[tx-3.67,5.8,0],dk);
  return g},
 mairie(){const g=new Geo(),wh=C('#ece4d2'),st=C('#d3c8b0'),sl=C('#59616a'),dk=C('#2b2d31'),gl=C('#2f3a46'),fr=C('#f4f1e8');
  g.box(null,0,-.4,0,40,.8,28,C('#c9c0ad'));for(let k=0;k<3;k++)g.box(null,0,k*.25,7.4+k*.6,10,.25,1.2,C('#bfb6a2'));
  g.box(null,0,0,0,30,12.5,13,wh);g.box(null,0,0,0,30.2,1.2,13.2,st);g.box(null,0,12.5,0,30.6,.6,13.6,st);g.roof(null,0,13.1,0,30.6,4.5,13.6,sl);
  // avant-corps central avec fronton
  g.box(null,0,0,1,9,15,13.6,st);g.box(null,0,15,1,9.6,.6,14,wh);g.tri(null,[-4.8,15.6,7.8],[4.8,15.6,7.8],[0,18.6,7.8],st);g.tri(null,[4.8,15.6,7.8],[-4.8,15.6,7.8],[0,18.6,7.8],st);
  g.roof(M4.trs(0,0,1,Math.PI/2,1,1,1),0,15.6,0,14,3,9.6,sl);
  cylZ(g,null,0,16.4,7.86,1.25,.1,24,fr);cylZ(g,null,0,16.4,7.8,1.45,.08,24,C('#b8933a'));g.box(null,0,16.4,7.93,.07,.85,.04,dk);g.box(null,.3,16.4,7.93,.6,.07,.04,dk);
  // campanile et drapeau
  g.box(null,0,18,1,3,3,3,wh);for(const[a,b]of[[-1.5,-1.5],[1.5,-1.5],[-1.5,1.5],[1.5,1.5]])g.box(null,a,21,1+b,.35,2.4,.35,st);g.box(null,0,23.4,1,3.6,.4,3.6,st);g.ball(null,0,24.6,1,1.5,sl,8);g.cyl(null,0,25.8,1,.08,.05,4.5,4,dk);
  g.box(null,.9,28.4,1,1.2,1.1,.05,C('#21468b'));g.box(null,2.1,28.4,1,1.2,1.1,.05,C('#f2f2f2'));g.box(null,3.3,28.4,1,1.2,1.1,.05,C('#cf2a2a'));
  // fenêtres, balcon, arcades
  for(let x=-13;x<=13;x+=2.6){if(Math.abs(x)<4.6)continue;for(const y of[5,9])for(const s of[-1,1]){g.box(null,x,y-.15,s*6.53,1.5,2.9,.06,fr);g.box(null,x,y,s*6.56,1.15,2.55,.05,gl)}
   for(const s of[-1,1]){g.box(null,x,.9,s*6.53,1.6,2.8,.06,st);g.box(null,x,.9,s*6.56,1.2,2.5,.05,dk)}}
  for(const x of[-2.6,0,2.6]){g.box(null,x,5,7.83,1.4,3.6,.06,fr);g.box(null,x,5.15,7.86,1.1,3.3,.05,gl);g.box(null,x,9.6,7.83,1.4,3.1,.06,fr);g.box(null,x,9.75,7.86,1.1,2.8,.05,gl);
   g.box(null,x,.4,7.83,1.8,3.8,.06,st);g.box(null,x,.4,7.86,1.4,3.4,.05,dk)}
  g.box(null,0,4.8,8.2,7.2,.18,1,st);for(let k=0;k<12;k++)g.box(null,-3.4+k*.62,4.95,8.66,.06,.9,.06,dk);g.box(null,0,5.8,8.66,7.2,.08,.08,dk);
  for(const s of[-1,1])for(const x of[-15.2,15.2])g.box(null,x,0,s*6.6,.6,12.5,.3,st);
  return g},
 chateau(){const g=new Geo(),st=C('#d6ccb4'),st2=C('#c2b597'),sl=C('#4b535d'),dk=C('#2a2c30'),gl=C('#33404e'),wd=C('#5a4330'),S=24;
  g.box(null,0,-.5,0,66,1,66,C('#a7a08f'));
  const crenel=(x,z,len,alongX,y)=>{for(let k=-len/2+.8;k<len/2;k+=2.2){if(alongX)g.box(null,x+k,y,z,1.2,1.3,3.1,st);else g.box(null,x,y,z+k,3.1,1.3,1.2,st)}};
  for(const s of[-1,1]){g.box(null,s*S,0,0,2.6,11,2*S,st);g.box(null,s*S,10,0,3.4,1,2*S,st2);crenel(s*S,0,2*S-8,false,11);
   g.box(null,0,0,s*S,2*S,11,2.6,st);g.box(null,0,10,s*S,2*S,1,3.4,st2);crenel(0,s*S,2*S-8,true,11)}
  for(const[x,z]of[[-S,-S],[S,-S],[-S,S],[S,S]]){g.cyl(null,x,0,z,5.2,4.8,17,14,st);g.cyl(null,x,15,z,5.6,5.6,1.2,14,st2);g.cyl(null,x,16.2,z,5.5,0,9,14,sl);g.cyl(null,x,25.2,z,.12,.06,2,4,dk);
   for(let a=0;a<4;a++){const an=a*Math.PI/2+.4;lancet(g,x+Math.cos(an)*5.0,9,z+Math.sin(an)*5.0,.7,1.6,Math.abs(Math.cos(an))>.7?'x':'z',dk)}}
  // logis Renaissance : fenêtres à meneaux, lucarnes, cheminées
  const lx=4,lz=3;g.box(null,lx,0,lz,22,18,16,st2);g.box(null,lx,18,lz,22.6,.7,16.6,st);g.roof(null,lx,18.7,lz,22.6,8,16.6,sl);
  for(let x=lx-8.5;x<=lx+8.5;x+=3.4)for(const y of[2.5,8,13]){g.box(null,x,y,lz+8.04,1.8,3.4,.08,C('#efe8d6'));g.box(null,x,y+.15,lz+8.08,1.4,3.1,.06,gl);g.box(null,x,y+1.6,lz+8.12,1.4,.16,.06,C('#efe8d6'));g.box(null,x,y+.15,lz+8.12,.16,3.1,.06,C('#efe8d6'))}
  for(let x=lx-7;x<=lx+7;x+=4.6){g.box(null,x,19.5,lz+5.6,2,3,1.6,st);g.tri(null,[x-1.1,22.5,lz+6.42],[x+1.1,22.5,lz+6.42],[x,24.4,lz+6.42],st);g.tri(null,[x+1.1,22.5,lz+6.42],[x-1.1,22.5,lz+6.42],[x,24.4,lz+6.42],st);g.box(null,x,19.9,lz+6.42,1.1,2,.06,gl)}
  for(const x of[lx-9,lx+9])g.box(null,x,22,lz,1.4,8,1.8,st2);
  // donjon et porte avec pont-levis
  g.cyl(null,-8,0,-8,4.4,4.2,30,14,st);g.cyl(null,-8,28,-8,5,5,1.6,14,st2);for(let a=0;a<12;a++){const an=a/12*Math.PI*2;g.box(null,-8+Math.cos(an)*4.7,29.6,-8+Math.sin(an)*4.7,1.1,1.3,1.1,st)}
  g.cyl(null,-8,26,-8,3.2,0,10,10,sl);
  g.box(null,-S-1.4,0,0,.3,6.5,5,dk);g.tri(null,[-S-1.56,6.5,-2.5],[-S-1.56,6.5,2.5],[-S-1.56,8.5,0],dk);g.tri(null,[-S-1.56,6.5,2.5],[-S-1.56,6.5,-2.5],[-S-1.56,8.5,0],dk);
  for(const z of[-4.5,4.5]){g.cyl(null,-S-1,0,z,2.4,2.2,15,10,st);g.cyl(null,-S-1,15,z,2.6,0,5,10,sl)}
  g.box(null,-S-6,.1,0,10,.4,4.6,wd);for(let k=-4;k<=4;k++)g.box(null,-S-6+k*1.1,.5,0,.15,.05,4.6,C('#3e2e20'));
  return g},
 beffroi(){const g=new Geo(),br=C('#a14f38'),br2=C('#8c4330'),st=C('#ddd2b8'),sl=C('#454c55'),dk=C('#25272b'),cu=C('#5f9a86'),au=C('#c49a3c');
  g.box(null,0,-.3,0,16,.6,16,C('#bdb39f'));g.box(null,0,0,0,10,28,10,br);for(let y=0;y<28;y+=1.6)for(const[x,z]of[[-5,-5],[5,-5],[-5,5],[5,5]])g.box(null,x,y,z,1.5-(y/1.6%2)*.4,.8,1.5-(y/1.6%2)*.4,st);
  for(const y of[9,18,27])g.box(null,0,y,0,10.6,.5,10.6,st);
  for(const[fx,fz,face]of[[-5.03,0,'x'],[5.03,0,'x'],[0,-5.03,'z'],[0,5.03,'z']]){for(const o of[-1.8,1.8])lancet(g,fx+(face==='z'?o:0),20.2,fz+(face==='x'?o:0),1.4,4.6,face,dk);
   lancet(g,fx,4,fz,1.2,2.6,face,C('#2f3a46'));lancet(g,fx,10,fz,1.2,2.2,face,C('#2f3a46'));
   if(face==='x'){g.cylX(null,fx*1.004,15,fz,1.7,.14,20,C('#f4efe2'));g.cylX(null,fx*1.0,15,fz,1.95,.1,20,au)}else{cylZ(g,null,fx,15,fz*1.004,1.7,.14,20,C('#f4efe2'));cylZ(g,null,fx,15,fz*1.0,1.95,.1,20,au)}}
  g.box(null,-5.12,15,0,.04,1.1,.12,dk);g.box(null,-5.12,15,.35,.04,.12,.8,dk);
  g.box(null,0,28,0,11.2,1,11.2,st);for(let k=-5;k<=5;k+=1.25)for(const s of[-1,1]){g.box(null,k,29,s*5.4,.6,1,.4,st);g.box(null,s*5.4,29,k,.4,1,.6,st)}
  for(const[x,z]of[[-5.2,-5.2],[5.2,-5.2],[-5.2,5.2],[5.2,5.2]]){g.cyl(null,x,26,z,1.1,1.1,5,10,br2);g.cyl(null,x,31,z,1.25,0,4.2,10,sl)}
  g.cyl(null,0,29,0,4,3.8,4,8,br2);g.cyl(null,0,33,0,4.4,4.4,.5,8,st);g.ball(M4.trs(0,0,0,0,1,1.3,1),0,27,0,3.6,cu,10);
  for(let a=0;a<8;a++){const an=a/8*Math.PI*2;g.box(null,Math.cos(an)*1.8,38.5,Math.sin(an)*1.8,.35,3,.35,cu)}g.cyl(null,0,41.5,0,2.3,0,3.2,8,cu);g.cyl(null,0,44.7,0,.1,.05,2.5,4,au);g.ball(null,0,46.2,0,.4,au,6);
  g.box(null,-5.1,0,0,.25,4.2,2.6,dk);g.tri(null,[-5.24,4.2,-1.3],[-5.24,4.2,1.3],[-5.24,5.5,0],dk);g.tri(null,[-5.24,4.2,1.3],[-5.24,4.2,-1.3],[-5.24,5.5,0],dk);
  return g},
 halle(){const g=new Geo(),wd=C('#6b4a32'),wd2=C('#58391f'),st=C('#c7bda6'),tl=C('#8f4734');
  g.box(null,0,-.3,0,40,.6,24,C('#bdb39f'));
  for(let x=-16;x<=16;x+=4)for(const z of[-8,0,8]){if(z===0&&Math.abs(x)%8)continue;g.box(null,x,0,z,1.2,.8,1.2,st);g.box(null,x,.8,z,.55,z?5.6:9.4,.55,wd);
   if(z){g.box(rxM(x,5.6,z-Math.sign(z)*.9,Math.sign(z)*.75),0,-.15,0,.3,.3,2.2,wd2)}}
  for(const z of[-8,8])g.box(null,0,6.2,z,34,.6,.7,wd2);g.box(null,0,10,0,34,.6,.7,wd2);
  for(let x=-16;x<=16;x+=8)g.box(null,x,6.4,0,.5,.5,17,wd2);
  g.roof(null,0,6.8,0,38,6.5,22,tl);for(let x=-18;x<=18;x+=3)g.box(null,x,6.75,-11,.12,.12,.12,C('#3a2a1c'));
  g.box(null,0,13.3,0,4,1.4,4,wd);g.roof(null,0,14.7,0,4.6,1.6,4.6,tl);
  for(let k=0;k<5;k++)g.box(null,-12+k*6,.1,-3+(k%2)*5,2,.9,1.2,C(['#7a5b3a','#a8762f','#5c6e3a','#8a3f2c','#6a5a43'][k]));
  return g},
 chateau_eau(){const g=new Geo(),st=C('#d8d0bf'),st2=C('#bfb6a4'),dk=C('#2c3036');
  g.cyl(null,0,0,0,3.6,2.6,24,14,st);for(let a=0;a<6;a++){const an=a/6*Math.PI*2;g.box(M4.trs(Math.cos(an)*3,0,Math.sin(an)*3,-an,1,1,1),0,0,0,.5,24,.9,st2)}
  g.cyl(null,0,22,0,3.6,7,3,14,st2);g.cyl(null,0,24.8,0,7.2,7.2,.6,20,st2);g.cyl(null,0,25.4,0,7,7,7,20,st);
  for(let a=0;a<10;a++){const an=a/10*Math.PI*2;g.box(M4.trs(Math.cos(an)*7.02,25.4,Math.sin(an)*7.02,-an,1,1,1),0,0,0,.08,7,.5,st2);g.box(M4.trs(Math.cos(an+.31)*7.03,29,Math.sin(an+.31)*7.03,-an-.31,1,1,1),0,0,0,.08,1.6,.9,dk)}
  g.cyl(null,0,32.4,0,7.4,7.4,.5,20,st2);g.cyl(null,0,32.9,0,7.2,0,2.6,20,C('#8f8a80'));g.cyl(null,0,35.5,0,.8,.8,1.2,8,st);
  g.box(null,-3.2,0,0,.3,3.4,1.6,dk);return g},
 chapelle(){const g=new Geo(),st=C('#d8ccb0'),rf=C('#7a3b2e'),dk=C('#2b2b2e');
  g.box(null,0,0,0,14,6.5,7,st);g.roof(null,0,6.5,0,15,3.6,8,rf);g.cyl(null,7,0,0,3.4,3.4,6.5,10,st);g.cyl(null,7,6.5,0,3.7,0,3,10,rf);
  for(let x=-4;x<=4;x+=4)for(const s of[-1,1])lancet(g,x,2.4,s*3.53,.9,2.4,'z',C('#34405a'));
  g.box(null,-7,6.5,0,.9,3.2,2.4,st);g.box(null,-7,7.5,0,.95,1.4,1.2,dk);g.tri(null,[-7.5,9.7,-1.2],[-7.5,9.7,1.2],[-7.5,11,0],rf);g.tri(null,[-7.5,9.7,1.2],[-7.5,9.7,-1.2],[-7.5,11,0],rf);
  g.box(null,-7.06,0,0,.1,3,1.6,dk);g.box(null,-7.5,11,0,.1,1.2,.1,dk);g.box(null,-7.5,11.7,0,.1,.1,.6,dk);return g},
 moulin(){const g=new Geo(),st=C('#e2d9c3'),st2=C('#c9bea4'),wd=C('#5b4636'),dk=C('#2b2b2e');
  g.cyl(null,0,0,0,5.2,3.7,13,16,st);for(const y of[4.2,8.6])g.cyl(null,0,y,0,5.2-(y/13)*1.5+.1,5.2-(y/13)*1.5+.1,.35,16,st2);
  g.cyl(null,0,12.6,0,4,4,.4,16,wd);g.cyl(null,0,13,0,4.1,3.6,1,16,wd);g.roof(null,0,14,-.3,5.6,2.8,8.6,C('#6b5240'));
  g.box(null,0,12.2,4.6,.35,.35,6,wd);g.box(rxM(0,9.5,7.2,.5),0,0,0,.3,5.8,.3,wd);
  g.box(null,0,0,-5.1,1.6,2.6,.3,wd);g.box(null,0,2.6,-5.12,1.9,.3,.35,st2);
  for(const[a,y]of[[1.2,6],[-1.4,9.6],[2.6,3.2]]){const r=5.2-(y/13)*1.5;g.box(M4.trs(Math.sin(a)*r,y,-Math.cos(a)*r,-a,1,1,1),0,0,0,.8,1.1,.25,dk)}
  return g}};
/* lieux uniques et équipements de ville (style dessiné, formes arrondies) */
Object.assign(MONU3D,{
 kiosque(){const g=new Geo(),ST=C('#e8dcc0'),GN=C('#2e8a6e'),WH=C('#fbf8f0'),AU=C('#f2c14e');g.cyl(null,0,0,0,5.4,5.2,1.1,16,ST);for(let k=0;k<8;k++){const a=k/8*6.283;g.cyl(null,Math.cos(a)*4.6,1.1,Math.sin(a)*4.6,.18,.18,3.6,8,GN);roundBox(g,Math.cos(a)*4.6,1.1,Math.sin(a)*4.6,1.6,.9,.15,.05,WH)}
  g.cyl(null,0,4.6,0,6.2,6.2,.35,16,WH);g.cyl(null,0,4.95,0,6,0,3.2,16,GN);g.ball(null,0,8.3,0,.4,AU,8);return g},
 fontaine(){const g=new Geo(),ST=C('#e8dcc0'),WA=C('#6fc3ee'),AU=C('#f2c14e');g.cyl(null,0,0,0,4.6,4.8,.9,20,ST);g.cyl(null,0,.6,0,4.1,4.1,.32,20,WA);g.cyl(null,0,0,0,.6,.45,3,10,ST);g.cyl(null,0,2.6,0,1.2,2,.5,14,ST);g.cyl(null,0,2.95,0,1.7,1.7,.1,14,WA);
  g.cyl(null,0,3,0,.3,.25,1.4,8,ST);g.ball(null,0,4.6,0,.55,AU,10);for(let k=0;k<6;k++){const a=k/6*6.283;g.cyl(null,Math.cos(a)*1.4,2.9,Math.sin(a)*1.4,.06,.03,.9,4,C('#cfeefc'))}return g},
 statue(){const g=new Geo(),ST=C('#e8dcc0'),BZ=C('#4f8a6e');roundBox(g,0,0,0,3,3.2,2.2,.3,ST);roundBox(g,0,3.1,0,3.4,.35,2.6,.15,ST);const e=(x,y,z,a,b,c)=>g.ball(new Float32Array([a,0,0,0,0,b,0,0,0,0,c,0,x,y,z,1]),0,0,0,1,BZ,12);
  e(0,5,0,1.5,.75,.6);e(1.35,5.8,0,.55,.45,.35);for(const[x,z]of[[-.9,-.35],[-.9,.35],[.9,-.35],[.9,.35]])g.cyl(null,x,3.45,z,.16,.14,1.4,6,BZ);e(-.1,6.2,0,.35,.7,.35);g.ball(null,-.1,7.1,0,.32,BZ,10);return g},
 theatre(){const g=new Geo(),WC=C('#f1e2c4'),WH=C('#fbf8f0'),CU=C('#4f9a86'),RD=C('#b03a2e'),GL=C('#8fd0f5');roundBox(g,0,0,-1,24,12,18,.9,WC);roundBox(g,0,11.6,-1,24.6,.8,18.6,.35,WH);for(let k=0;k<3;k++)roundBox(g,0,k*.3-.3,9.5+k*.7,16-k*.6,.35,1.4,.12,C('#e8dcc0'));
  for(let k=0;k<6;k++)g.cyl(null,-7.5+k*3,0,8.4,.55,.5,8.5,12,WH);roundBox(g,0,8.3,8.4,17.5,1,1.6,.35,WH);g.tri(null,[-8.8,9.3,9.2],[8.8,9.3,9.2],[0,12.4,9.2],WH);g.tri(null,[8.8,9.3,9.2],[-8.8,9.3,9.2],[0,12.4,9.2],WH);
  for(let k=0;k<4;k++){roundBox(g,-5.4+k*3.6,1,7.95,1.8,4,.15,.8,RD)}for(let k=0;k<5;k++)roundBox(g,-8+k*4,9.5-.1,7.95,1.4,1.6,.12,.6,GL);g.cyl(null,0,12.4,-2,5.5,5.5,1.2,20,WH);g.ball(new Float32Array([5.2,0,0,0,0,4,0,0,0,0,5.2,0,0,13.6,-2,1]),0,0,0,1,CU,18);g.ball(null,0,17.8,-2,.5,C('#f2c14e'),8);return g},
 marche(){const g=new Geo(),PV=C('#d8ccb0'),WD=C('#b97a45'),CS=['#e0553a','#3b7dd8','#f2b632','#4caf63','#b0508a','#f08a3a'];g.cyl(null,0,-.2,0,14,14,.35,24,PV);
  for(let k=0;k<9;k++){const a=k/9*6.283+.3,d=k%2?9:5,x=Math.cos(a)*d,z=Math.sin(a)*d;roundBox(g,x,0,z,2.4,.95,1.3,.2,WD);g.cyl(null,x,0,z,.08,.08,2.6,6,C('#4a4f57'));g.cyl(null,x,2.4,z,2,0,1,12,C(CS[k%6]));g.cyl(null,x,2.3,z,2,2,.12,12,C('#fbf8f0'));
   for(let q=0;q<3;q++)g.ball(null,x-.7+q*.7,1.05,z,.28,C(['#e0553a','#f2b632','#4caf63'][(k+q)%3]),8)}return g},
 grande_roue(){const g=new Geo(),WH=C('#fbf8f0'),RD=C('#d9412b'),CS=['#e0553a','#3b7dd8','#f2b632','#4caf63','#b0508a','#f08a3a'],R=12,H=14;
  for(const s of[-1,1]){for(let k=0;k<36;k++){const a=k/36*6.283,b=(k+1)/36*6.283,x0=Math.cos(a)*R,y0=H+Math.sin(a)*R,x1=Math.cos(b)*R,y1=H+Math.sin(b)*R,an=Math.atan2(y1-y0,x1-x0),l=Math.hypot(x1-x0,y1-y0);
    g.box(new Float32Array([Math.cos(an),Math.sin(an),0,0,-Math.sin(an),Math.cos(an),0,0,0,0,1,0,x0,y0,s*1.2,1]),l/2,-.2,0,l+.1,.4,.4,RD)}
   for(let k=0;k<12;k++){const a=k/12*6.283;g.box(new Float32Array([Math.cos(a),Math.sin(a),0,0,-Math.sin(a),Math.cos(a),0,0,0,0,1,0,0,H,s*1.2,1]),R/2,-.08,0,R,.16,.16,WH)}
   for(const d of[-1,1])g.box(new Float32Array([Math.cos(Math.PI/2+d*.42),Math.sin(Math.PI/2+d*.42),0,0,-Math.sin(Math.PI/2+d*.42),Math.cos(Math.PI/2+d*.42),0,0,0,0,1,0,0,0,s*1.6,1]),H*1.1/2,-.25,0,H*1.12,.5,.5,WH)}
  g.cyl(new Float32Array([1,0,0,0,0,0,1,0,0,-1,0,0,0,H,-1.8,1]),0,0,0,.6,.6,3.6,10,WH);for(let k=0;k<12;k++){const a=k/12*6.283;roundBox(g,Math.cos(a)*R,H+Math.sin(a)*R-2,0,1.8,1.6,1.8,.6,C(CS[k%6]))}roundBox(g,0,-.2,0,10,.4,6,.2,C('#d8ccb0'));return g},
 arenes(){const g=new Geo(),ST=C('#e9cf9f'),DK=C('#7a5a3a'),SA=C('#f2dca8');g.ball(new Float32Array([20,0,0,0,0,.25,0,0,0,0,14,0,0,0,0,1]),0,0,0,1,SA,24);
  for(let k=0;k<40;k++){const a=k/40*6.283,b=(k+1)/40*6.283,x0=Math.cos(a)*22,z0=Math.sin(a)*16,x1=Math.cos(b)*22,z1=Math.sin(b)*16,an=Math.atan2(z1-z0,x1-x0),l=Math.hypot(x1-x0,z1-z0);
   const M=new Float32Array([Math.cos(an),0,-Math.sin(an),0,0,1,0,0,Math.sin(an),0,Math.cos(an),0,(x0+x1)/2,0,(z0+z1)/2,1]);g.box(M,0,0,0,l+.2,9,3.6,ST);g.box(M,0,2,1.85,l*.5,3,.1,DK);g.box(M,0,6,1.85,l*.45,2,.1,DK)}return g},
 abbaye(){const g=markGeo('eglise');const WC=C('#e6dcc4'),RF=C('#d9412b'),GN=C('#6cbf4a');roundBox(g,-6,0,16,20,.2,16,.1,GN);for(const[x,z,w,d]of[[-6,8.5,20,3],[-6,23.5,20,3],[-15.5,16,3,12],[3.5,16,3,12]]){roundBox(g,x,0,z,w,4.5,d,.5,WC);roundBox(g,x,4.4,z,w+.6,.6,d+.6,.25,RF)}g.cyl(null,-6,0,16,1.2,1.2,1,12,C('#e8dcc0'));return g},
 ecole(){const g=new Geo(),WC=C('#f1e2c4'),RF=C('#5b636c'),GL=C('#8fd0f5'),WH=C('#fbf8f0');roundBox(g,0,0,0,26,8.5,10,.8,WC);if(window.TOON_HIP)addGeo(g,window.TOON_HIP,0,8.2,0,26.6,3.6,10.6,0,RF);else g.roof(null,0,8.5,0,26.6,3.6,10.6,RF);
  for(let k=0;k<8;k++)for(const y of[1.2,4.8]){roundBox(g,-11.3+k*3.2,y,5.03,1.7,2.4,.12,.3,WH);roundBox(g,-11.3+k*3.2,y+.15,5.08,1.3,2.1,.1,.25,GL)}g.cyl(new Float32Array([1,0,0,0,0,0,1,0,0,-1,0,0,0,9.4,5.1,1]),0,0,0,1,1,.2,16,WH);
  g.cyl(null,11,0,8,.1,.1,9,6,C('#4a4f57'));roundBox(g,11.8,7.6,8,.6,1,.05,.02,C('#2f5d9c'));roundBox(g,12.4,7.6,8,.6,1,.05,.02,WH);roundBox(g,13,7.6,8,.6,1,.05,.02,C('#d9412b'));roundBox(g,0,-.2,10,26,.3,8,.2,C('#d8ccb0'));return g},
 poste(){const g=new Geo(),WC=C('#f3ead2'),RF=C('#5b636c'),YE=C('#f2c14e'),BL=C('#2f5d9c'),GL=C('#8fd0f5'),WH=C('#fbf8f0');roundBox(g,0,0,0,16,7.5,10,.7,WC);if(window.TOON_ROOF)addGeo(g,window.TOON_ROOF,0,7.2,0,16.6,3.2,10.6,0,RF);else g.roof(null,0,7.5,0,16.6,3.2,10.6,RF);
  roundBox(g,0,5.4,5.1,9,1.3,.25,.5,YE);roundBox(g,0,5.6,5.25,7,.9,.1,.4,BL);for(let k=0;k<4;k++){roundBox(g,-5.4+k*3.6,1,5.03,1.8,3,.12,.35,WH);roundBox(g,-5.4+k*3.6,1.15,5.08,1.4,2.7,.1,.3,GL)}g.cyl(null,7,0,6.5,.45,.45,1.4,12,YE);g.ball(null,7,1.4,6.5,.45,YE,10);return g},
 cinema(){const g=new Geo(),WC=C('#f2d9b8'),WH=C('#fbf8f0'),RD=C('#d9412b'),YE=C('#fff2b3');roundBox(g,0,0,0,16,11,18,.8,WC);roundBox(g,0,7,9.2,10,4.8,.6,.5,RD);for(let k=0;k<12;k++)g.ball(null,-4.6+k*.84,9.6,9.55,.2,YE,6);roundBox(g,0,3.6,9.4,14,1.2,2.6,.4,WH);
  for(let k=0;k<3;k++)roundBox(g,-4+k*4,0,9.05,2.6,3.2,.15,.8,C('#2b2f36'));roundBox(g,0,10.8,0,16.6,.6,18.6,.3,WH);return g},
 jardin(R=44){const k=R/44;const g=new Geo(),GN=C('#7fcf5a'),PA=C('#efdcb0'),WA=C('#6fc3ee'),ST=C('#e8dcc0'),FL=['#e0553a','#f2b632','#b0508a','#fbf8f0'];g.cyl(null,0,-.15,0,R,R,.3,32,GN);
  for(const a of[0,Math.PI/2])roundBox(g,0,.1,0,a?3.4:R*1.95,.1,a?R*1.95:3.4,.05,PA);g.cyl(null,0,.1,0,12,12,.12,24,PA);g.cyl(null,0,.15,0,8,8.4,.6,24,ST);g.cyl(null,0,.5,0,7.4,7.4,.3,24,WA);g.cyl(null,0,.5,0,.5,.4,2.2,10,ST);g.ball(null,0,2.8,0,.5,C('#f2c14e'),8);
  for(let k=0;k<8;k++){const a=k/8*6.283+.39;g.ball(new Float32Array([5,0,0,0,0,.6,0,0,0,0,3,0,Math.cos(a)*24*k,0,Math.sin(a)*24*k,1]),0,0,0,1,C(FL[k%4]),12);
   roundBox(g,Math.cos(a)*14.5*k,.1,Math.sin(a)*14.5*k,2.2,.5,.6,.2,C('#b97a45'))}return g},
 jardin2(){return MONU3D.jardin(30)}});
const _bmMon=buildModels;buildModels=function(){_bmMon();for(const t of['kiosque','fontaine','statue','theatre','marche','grande_roue','arenes','abbaye','ecole','poste','cinema','jardin','jardin2'])MOD.mark[t]=E.mesh(markGeo(t))};
