/* Lieux de vie des villes : cimetières, stades, jardins ouvriers */
'use strict';
const liftG=(g,dy)=>{for(let i=1;i<g.p.length;i+=3)g.p[i]+=dy;return g};
Object.assign(MONU3D,{
 cimetiere(){const g=new Geo(),WL=C('#d9cfb8'),ST=C('#b9b4aa'),GR=C('#6f8f4a'),PA=C('#d8ccae'),DK=C('#3d4248'),CY=C('#2f5a35');
  roundBox(g,0,-.1,0,28,.45,28,.2,GR);roundBox(g,0,0,0,3,.12,28,.05,PA);roundBox(g,0,0,0,28,.12,3,.05,PA);
  for(const s of[-1,1]){roundBox(g,s*14,0,0,.6,2,28.6,.15,WL);roundBox(g,0,0,s*14,28.6,2,.6,.15,WL)}
  roundBox(g,0,0,14.2,3.4,2.6,.9,.2,DK);
  for(let x=-12;x<=12;x+=2.4)for(let z=-12;z<=12;z+=2.6){if(Math.abs(x)<2.4||Math.abs(z)<2.4)continue;const h=((x*7+z*13)&3)===0;
   if(h){roundBox(g,x,0,z,.25,1.6,.25,.05,ST);roundBox(g,x,1.05,z,.9,.22,.22,.05,ST)}else roundBox(g,x,0,z,.9,.9+((x*3+z)&1)*.3,.3,.12,ST)}
  roundBox(g,-8,0,-8,5,4,6,.5,WL);if(window.TOON_ROOF)addGeo(g,window.TOON_ROOF,-8,4,-8,5.4,2.6,6.4,0,C('#5b636c'));
  for(const[x,z]of[[-12.5,12.5],[12.5,12.5],[12.5,-12.5],[-12.5,-12.5],[-3,12.5],[3,12.5]]){g.cyl(null,x,0,z,.6,.1,6.5,8,CY)}
  return liftG(g,.3)},
 stade(){const g=new Geo(),GR=C('#5fa042'),G2=C('#6db24d'),WH=C('#fbf8f0'),TR=C('#b5553f'),ST=C('#cfc6b4'),RF=C('#2f5d9c'),DK=C('#3d4248');
  roundBox(g,0,-.12,0,62,.5,40,.3,TR);for(let k=0;k<8;k++)roundBox(g,-24.5+k*7,0,0,7,.14,28,.02,k%2?GR:G2);
  for(const s of[-1,1]){roundBox(g,0,.15,s*14,56,.03,.25,.01,WH);roundBox(g,s*28,.15,0,.25,.03,28,.01,WH);roundBox(g,s*25,1.2,0,.2,2.4,7,.05,WH)}
  roundBox(g,0,.15,0,.25,.03,28,.01,WH);g.cyl(null,0,.14,0,4,4,.03,24,WH);g.cyl(null,0,.15,0,3.7,3.7,.03,24,GR);
  for(let k=0;k<4;k++)roundBox(g,0,k*1.1,-19-k*1.3,44,1.1,1.4,.1,ST);for(let x=-21;x<=21;x+=7)g.cyl(null,x,0,-23.4,.15,.15,7.6,8,DK);roundBox(g,0,7.5,-21.5,46,.4,6,.2,RF);
  for(const[x,z]of[[-31,-20],[31,-20],[-31,20],[31,20]]){g.cyl(null,x,0,z,.2,.2,14,8,DK);roundBox(g,x,14,z,2.4,1.4,.5,.2,C('#fff2b3'))}
  return liftG(g,.3)},
 jardins(){const g=new Geo(),SO=C('#8a6a44'),S2=C('#7a5a3a'),GR=C('#6f9a46'),G2=C('#93b55a'),PA=C('#d8ccae'),FE=C('#e8e0cc'),CB=[C('#b97a45'),C('#5b8a9a'),C('#c9a227'),C('#8a4b3a')];
  roundBox(g,0,-.1,0,26,.45,22,.2,PA);let k=0;
  for(let x=-9.5;x<=9.5;x+=6.3)for(const z of[-5.5,5.5]){roundBox(g,x,0,z,5.6,.2,9,.15,k%2?SO:S2);for(let r=-3.6;r<=3.6;r+=1.2)roundBox(g,x,.2,z+r,4.8,.25,.45,.1,(k+r*2)%3<1?G2:GR);
   roundBox(g,x+2,0,z-4.2,1.6,1.8,1.4,.2,CB[k%4]);k++}
  for(const s of[-1,1]){roundBox(g,0,0,s*11,26,.9,.12,.03,FE);roundBox(g,s*13,0,0,.12,.9,22,.03,FE)}
  return liftG(g,.3)}});
{const _bm=buildModels;buildModels=function(){_bm();for(const t of['cimetiere','stade','jardins'])MOD.mark[t]=E.mesh(markGeo(t))}}
{const _pm=W.placeMarks;W.placeMarks=function(r){_pm.call(this,r);const W2=this;
 const add=(t,type,x,z,ry,name,rad,y0)=>{W2.marks.push({type,x,z,ry,town:t.name,name,y0:y0||0});W2.flatten(x,z,rad,W2.h0At(x,z));t.slots.forEach((s,k)=>{if(Math.hypot(s.x-x,s.z-z)<rad+Math.max(s.w,s.l)*.45)t.blocked.add(k)})};
 const edge=t=>{const n=Math.max(1,townCount(t)),fs=t.slots.slice(0,n).map(s=>s.f).sort((a,b)=>a-b);return Math.max(.3,fs[Math.floor(fs.length*.85)]||.5)};
 const pick=(t,f0,f1,clear)=>{const fe=edge(t);for(let k=0;k<90;k++){const a=r()*6.2832,d=t.Rs*fe*(f0+r()*(f1-f0))+clear,x=t.x+Math.cos(a)*d,z=t.z+Math.sin(a)*d;
   if(x<90||z<90||x>WD.MW-90||z>WD.MD-90)continue;if(RD.near(x,z,clear+4)||!RD.near(x,z,clear+45))continue;if(W2.marks.some(m=>Math.hypot(m.x-x,m.z-z)<clear+34))continue;if(W2.inds&&W2.inds.some(q=>Math.hypot(q.x-x,q.z-z)<clear+80))continue;
   let hmin=1e9,hmax=-1e9;for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1],[0,0]]){const h=W2.h0At(x+u*clear,z+v*clear);hmin=Math.min(hmin,h);hmax=Math.max(hmax,h)}if(hmin<1.5||hmax-hmin>4)continue;
   return{x,z,ry:-a+Math.PI/2}}return null};
 for(const t of this.towns){if(!t.slots||!t.slots.length)continue;
  if(t.tier<=2||r()<.5){const s=pick(t,.85,1.15,20);if(s)add(t,'cimetiere',s.x,s.z,s.ry,'Cimetière '+deN(t.name),17)}
  if(t.tier<=1){const s=pick(t,.9,1.2,34)||pick(t,1,1.6,32);if(s)add(t,'stade',s.x,s.z,s.ry,'Stade '+deN(t.name),31,1920)}
  if(t.tier<=2&&t.tier>0&&r()<.7){const s=pick(t,.85,1.2,16);if(s)add(t,'jardins',s.x,s.z,s.ry,'Jardins ouvriers '+deN(t.name),14,1900)}}}}
