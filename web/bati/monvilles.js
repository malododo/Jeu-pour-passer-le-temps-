/* Monuments propres à chaque ville (nouvelles parties) et églises régionales.
   Chaque grande ville garde sa silhouette : flèches dissymétriques de Chartres, flèche de fonte de Rouen,
   Palais des Papes d'Avignon, Gros-Horloge de Rouen, Negresco de Nice, Carlton de Cannes, Bastille de Grenoble,
   Palais de l'Isle d'Annecy, église Saint-Joseph du Havre, château de Versailles, citadelle de Saint-Tropez…
   Les villages ont l'église de leur région : bulbe savoyard, campanile provençal en fer forgé, baroque niçois. */
'use strict';
const MONV={};
{const B=(g,x,y,z,w,h,d,c)=>g.box(null,x,y,z,w,h,d,c),CY=(g,x,y,z,r0,r1,h,s,c)=>g.cyl(null,x,y,z,r0,r1,h,s,c),BA=(g,x,y,z,r,c,s)=>g.ball(null,x,y,z,r,c,s||8);
 /* rangée de fenêtres sombres sur une façade perpendiculaire à z (face avant/arrière) ou à x */
 const winZ=(g,x0,x1,z,y0,rows,col,w,h,step)=>{for(let r=0;r<rows;r++)for(let x=x0+step/2;x<x1;x+=step)B(g,x,y0+r*3.2,z,w,h,.15,col)};
 const winX=(g,z0,z1,x,y0,rows,col,w,h,step)=>{for(let r=0;r<rows;r++)for(let z=z0+step/2;z<z1;z+=step)B(g,x,y0+r*3.2,z,.15,h,w,col)};
 const crenX=(g,x0,x1,z,y,c,s)=>{for(let x=x0+.6;x<x1;x+=s||2.4)B(g,x,y,z,1.2,1.1,1.3,c)};
 const crenZ=(g,z0,z1,x,y,c,s)=>{for(let z=z0+.6;z<z1;z+=s||2.4)B(g,x,y,z,1.3,1.1,1.2,c)};
 const DK=C('#22262b'),GL=C('#3a4c66'),SL=C('#4f5660'),TI=C('#b5603f'),GOLD=C('#d1a63a');

 /* ---------- cathédrales des grandes villes : base gothique + silhouette propre ---------- */
 const cathBase=()=>MONU3D.cathedrale(false);const FX=-19.5,XC=12.8,TY=36.8;
 MONV.cath_chartres=()=>{const g=cathBase(),st=C('#d6c9ab'),st2=C('#c2b391');
  /* clocher vieux (sud) : flèche romane octogonale lisse ; clocher neuf (nord) : flèche flamboyante plus haute et ajourée */
  B(g,FX,TY+.8,8.5,7,6,7,st);CY(g,FX,TY+6.8,8.5,4.4,0,30,8,st2);
  B(g,FX,TY+.8,-8.5,7,9,7,st);for(const[a,b]of[[-3,-3],[3,-3],[-3,3],[3,3]])CY(g,FX+a,TY+9.8,-8.5+b,.6,0,6,4,st2);
  CY(g,FX,TY+9.8,-8.5,3.8,2.6,8,8,st);CY(g,FX,TY+17.8,-8.5,2.6,0,26,8,st2);for(let y=TY+12;y<TY+40;y+=4)CY(g,FX,y,-8.5,Math.max(.3,2.8-(y-TY-12)*.09),Math.max(.3,2.8-(y-TY-12)*.09),.4,8,st);
  CY(g,FX-3.85,24,0,3.2,3.2,.2,16,C('#4a3a6a'));return g};
 MONV.cath_rouen=()=>{const g=cathBase(),ir=C('#3c4a45'),st=C('#d3c6a6');
  /* la plus haute flèche de France : fonte ajourée vert-de-gris à la croisée */
  CY(g,XC,31,0,3.4,2.8,8,8,ir);for(let k=0;k<12;k++){const y=39+k*5.2,r=Math.max(.25,2.8-k*.23);CY(g,XC,y,0,r,r*.85,5.2,8,ir);CY(g,XC,y,0,r+.3,r+.3,.35,8,C('#5d6d66'))}CY(g,XC,101,0,.3,.05,6,4,GOLD);
  for(const[dx,dz]of[[-2.6,-2.6],[2.6,-2.6],[-2.6,2.6],[2.6,2.6]])CY(g,XC+dx,39,dz,.35,0,10,4,ir);
  /* tour de Beurre : couronne octogonale flamboyante */B(g,FX,TY+.8,-8.5,7,6,7,st);CY(g,FX,TY+6.8,-8.5,4,3.4,5,8,st);for(let k=0;k<8;k++){const a=k/8*6.283;CY(g,FX+Math.cos(a)*3.4,TY+11.8,-8.5+Math.sin(a)*3.4,.4,0,4,4,st)}
  CY(g,FX,TY+.8,8.5,3.6,0,9,8,SL);return g};
 MONV.cath_amiens=()=>{const g=cathBase(),st=C('#ddd2b8');
  /* tours inégales et fine flèche dorée à la croisée */B(g,FX,TY+.8,-8.5,7.5,8,8,st);for(const[a,b]of[[-3.2,-3.2],[3.2,-3.2],[-3.2,3.2],[3.2,3.2]])CY(g,FX+a,TY+8.8,-8.5+b,.5,0,3.5,4,st);
  CY(g,XC,31,0,1.6,0,30,8,C('#6d7378'));CY(g,XC,58,0,.6,.1,3,6,GOLD);return g};
 MONV.cath_reims=()=>{const g=cathBase(),st=C('#e4d6b4');
  /* façade du sacre : grands pinacles, ange au sourire */for(const s of[-1,1]){for(const[a,b]of[[-3.6,-4.8],[3.6,-4.8],[-3.6,4.8],[3.6,4.8]])CY(g,FX+a,TY+.8,s*8.5+b,.7,0,6.5,4,st);B(g,FX,TY+.8,s*8.5,5,4,6,st);CY(g,FX,TY+4.8,s*8.5,1.6,0,4,8,st)}
  BA(g,FX-3.9,20,0,.9,GOLD,6);for(const z of[-8,0,8])lancetZ(g,FX-3.9,4,z,3,7,C('#2d3140'));return g};
 const lancetZ=(g,x,y,z,w,h,col)=>{g.box(null,x,y,z,.2,h,w,col);g.tri(null,[x,y+h,z-w/2],[x,y+h,z+w/2],[x,y+h+w*.8,z],col);g.tri(null,[x,y+h,z+w/2],[x,y+h,z-w/2],[x,y+h+w*.8,z],col)};
 MONV.cath_orleans=()=>{const g=cathBase(),st=C('#dccfb2');
  /* tours couronnées de pinacles ajourés */for(const s of[-1,1]){B(g,FX,TY+.8,s*8.5,6,7,6,st);for(let k=0;k<8;k++){const a=k/8*6.283;CY(g,FX+Math.cos(a)*3.6,TY+7.8,s*8.5+Math.sin(a)*3.6,.45,0,5,4,st)}CY(g,FX,TY+7.8,s*8.5,2,1.2,4,8,st)}return g};
 MONV.cath_nice=()=>{const g=new Geo(),oc=C('#e8b866'),cr=C('#f3e3c4'),pk=C('#d98a5a');
  /* cathédrale Sainte-Réparate : façade baroque, dôme de tuiles vernissées, campanile */
  B(g,0,-.5,0,60,1,34,C('#cfc3a8'));B(g,4,0,0,38,14,18,oc);g.roof(null,4,14,0,39,5,19,TI);B(g,-17,0,0,4,20,20,cr);
  g.tri(null,[-19,20,-10],[-19,20,10],[-19,25,0],cr);g.tri(null,[-15,20,10],[-15,20,-10],[-15,25,0],cr);for(const z of[-6,0,6])CY(g,-19.2,8+(z?0:4),z,1.2,1.2,.2,10,DK);
  CY(g,10,14,0,6,6,4,12,oc);BA(g,10,18,0,6,C('#3f8f6f'),12);CY(g,10,23.5,0,.8,.3,3,6,GOLD);
  B(g,24,0,-8,6,28,6,oc);B(g,24,28,-8,6.6,.8,6.6,cr);BA(g,24,30.5,-8,2.6,C('#d9a63a'),10);return g};

 /* ---------- églises régionales ---------- */
 const egAlp=(S)=>{const g=new Geo(),wh=C('#f1ece0'),wd=C('#6a4a32'),bu=C('#4f3a2a'),cu=C('#5f8f7a');
  B(g,2*S,0,0,18*S,8*S,9*S,wh);g.roof(null,2*S,8*S,0,19.5*S,6*S,11*S,C('#5a5f66'));B(g,-9*S,0,0,5*S,15*S,5*S,wh);B(g,-9*S,15*S,0,5.6*S,.6*S,5.6*S,wd);
  CY(g,-9*S,15.6*S,0,2.6*S,2.2*S,2*S,8,bu);BA(g,-9*S,19.6*S,0,2.6*S,bu,10);CY(g,-9*S,21.8*S,0,1*S,1*S,1.6*S,8,bu);BA(g,-9*S,24*S,0,1.1*S,cu,8);CY(g,-9*S,25*S,0,.25*S,.05*S,2.2*S,4,GOLD);
  CY(g,-11.6*S,11*S,0,1.3*S,1.3*S,.15,12,C('#e8d9a8'));B(g,-11.55*S,0,0,.2,3.4*S,2*S,wd);B(g,2*S,1.5*S,-4.55*S,12*S,2.6*S,.15,C('#8fb1d1'));return g};
 const egProv=(S)=>{const g=new Geo(),oc=C('#dcc29a'),ir=C('#2b2b2b');
  B(g,2*S,0,0,18*S,8.5*S,9*S,oc);g.roof(null,2*S,8.5*S,0,19*S,3*S,10*S,TI);B(g,-9*S,0,0,5*S,16*S,5*S,oc);g.roof(null,-9*S,16*S,0,5.4*S,1.2*S,5.4*S,TI);
  /* campanile en fer forgé : cage bombée et cloche */for(const[a,b]of[[-1.6,-1.6],[1.6,-1.6],[-1.6,1.6],[1.6,1.6]])g.box(null,-9*S+a*S,17.2*S,b*S,.18,3.6*S,.18,ir);
  BA(g,-9*S,20.6*S,0,1.9*S,ir,8);BA(g,-9*S,19*S,0,.8*S,C('#b08a3a'),6);CY(g,-9*S,22.4*S,0,.1,.1,2*S,4,ir);B(g,-9*S,23.6*S,0,.1,.12,1.2*S,ir);
  CY(g,-11.6*S,12*S,0,1.2*S,1.2*S,.15,12,C('#f2e6c6'));B(g,-11.55*S,0,0,.2,3.4*S,2*S,C('#6b4b2e'));return g};
 const egRiv=(S)=>{const g=new Geo(),ye=C('#eec46a'),pk=C('#e09b7a'),cr=C('#fbf0d6');
  B(g,3*S,0,0,20*S,10*S,10*S,ye);g.roof(null,3*S,10*S,0,21*S,3.2*S,11*S,TI);
  /* façade baroque à volutes */B(g,-8*S,0,0,2.4*S,14*S,12*S,pk);g.tri(null,[-9.2*S,14*S,-6*S],[-9.2*S,14*S,6*S],[-9.2*S,18*S,0],pk);g.tri(null,[-6.8*S,14*S,6*S],[-6.8*S,14*S,-6*S],[-6.8*S,18*S,0],pk);
  for(const z of[-4.5,4.5])B(g,-9.3*S,0,z*S,.4,14*S,1*S,cr);CY(g,-9.4*S,10*S,0,1.3*S,1.3*S,.15,12,cr);B(g,-9.35*S,0,0,.2,4*S,2.2*S,C('#6b3e2e'));
  /* campanile à tuiles vernissées */B(g,12*S,0,-6.5*S,4.6*S,22*S,4.6*S,ye);B(g,12*S,22*S,-6.5*S,5.2*S,.6*S,5.2*S,cr);for(const sd of[-1,1])B(g,12*S+sd*2.31*S,17*S,-6.5*S,.15,3*S,1.6*S,DK);
  CY(g,12*S,22.6*S,-6.5*S,2.6*S,.4*S,5*S,8,C('#3f8f6f'));for(let k=0;k<4;k++)CY(g,12*S,22.6*S+k*1.2*S,-6.5*S,2.62*S-k*.55*S,2.62*S-k*.55*S,.35*S,8,k%2?C('#d9a63a'):C('#2f6f8f'));return g};
 MONV.eglise_alp=()=>egAlp(1);MONV.chapelle_alp=()=>egAlp(.62);MONV.eglise_prov=()=>egProv(1);MONV.chapelle_prov=()=>egProv(.62);MONV.eglise_riv=()=>egRiv(1);MONV.chapelle_riv=()=>egRiv(.62);MONV.basil_menton=()=>egRiv(1.55);

 /* ---------- monuments uniques ---------- */
 MONV.palais_papes=()=>{const g=new Geo(),st=C('#dcc79c'),st2=C('#c9b183'),sh=C('#8c7a5a');B(g,0,-.6,0,96,1,74,C('#cdbb98'));
  /* palais vieux et palais neuf autour de la cour d'honneur */B(g,-14,0,-18,56,26,18,st);B(g,-14,0,18,56,22,18,st);B(g,22,0,0,16,30,54,st);B(g,-38,0,0,12,24,54,st);
  for(const[x,z,w,d,h]of[[-14,-18,56,18,26],[-14,18,56,18,22]]){crenX(g,x-w/2,x+w/2,z-d/2,h,st2);crenX(g,x-w/2,x+w/2,z+d/2,h,st2)}
  crenZ(g,-27,27,30,30,st2);crenZ(g,-27,27,14,30,st2);
  /* grandes tours à mâchicoulis */for(const[x,z,h]of[[-40,-24,36],[26,-26,44],[26,26,40],[-40,24,32],[0,-28,38]]){B(g,x,0,z,12,h,12,st);B(g,x,h,z,13.6,2.4,13.6,st2);crenX(g,x-6.8,x+6.8,z-6.8,h+2.4,st2,2.2);crenX(g,x-6.8,x+6.8,z+6.8,h+2.4,st2,2.2);for(let y=6;y<h-4;y+=7)B(g,x-6.1,y,z,.2,3,1.2,DK)}
  /* hautes arcades en ogive sur la façade */for(let z=-20;z<=20;z+=8){B(g,-44.1,0,z,.3,18,4.2,sh);B(g,-44.2,0,z,.3,16,3.2,DK)}
  /* Notre-Dame-des-Doms et sa Vierge dorée */B(g,40,0,-18,10,24,10,st);B(g,40,24,-18,8,6,8,st2);BA(g,40,32,-18,1.4,GOLD,8);B(g,40,0,-6,22,12,10,st);g.roof(null,40,12,-6,23,4,11,TI);return g};
 MONV.gros_horloge=()=>{const g=new Geo(),st=C('#d8c9a6'),sl=C('#4b535c'),bl=C('#2a4f8f');B(g,0,-.4,0,34,.6,18,C('#bcae92'));
  /* arche Renaissance enjambant la rue, grand cadran bleu et or sur chaque face */B(g,-5,0,0,3,7.5,9,st);B(g,5,0,0,3,7.5,9,st);B(g,0,7.5,0,13,7,9,st);g.roof(null,0,14.5,0,14,4.5,10,sl);
  for(const s of[-1,1]){CY(g,0,11,s*4.6,2.6,2.6,.25,20,GOLD);CY(g,0,11,s*4.75,2.2,2.2,.15,20,bl);B(g,.6,11,s*4.9,.25,1.8,.1,GOLD);BA(g,0,13.9,s*4.7,.5,GOLD,6)}
  /* beffroi gothique accolé */B(g,-13,0,0,8,24,8,st);CY(g,-13,24,0,5.2,4.6,4,8,st);CY(g,-13,28,0,4.8,0,4,8,sl);CY(g,-13,32,0,.8,.8,2,6,sl);for(const s of[-1,1])B(g,-13,18,s*4.05,2,4,.2,DK);return g};
 MONV.negresco=()=>{const g=new Geo(),cr=C('#f6ecd8'),pk=C('#e38c95'),gr=C('#7a8a6a');B(g,0,-.4,0,62,.6,26,C('#d8ccb0'));
  B(g,0,0,0,54,22,18,cr);B(g,0,22,0,55,1,19,C('#e9dcc0'));winZ(g,-26,26,-9.05,4,6,C('#5a7a9a'),1.4,1.8,3.2);winZ(g,-26,26,9.05,4,6,C('#5a7a9a'),1.4,1.8,3.2);
  for(let x=-25;x<26;x+=3.2)B(g,x,3.6,-9.6,2.2,.2,1.2,cr);
  /* coupole rose et lanternon */CY(g,-18,23,0,6,6,4,16,cr);BA(g,-18,27,0,6,pk,14);CY(g,-18,32.5,0,1.4,1,2.5,8,cr);BA(g,-18,35.5,0,1,pk,8);CY(g,-18,36.5,0,.15,.1,2,4,gr);
  B(g,-18,0,-10.5,10,4.2,3,cr);B(g,-18,4.2,-10.5,11,.5,4,pk);return g};
 MONV.carlton=()=>{const g=new Geo(),wh=C('#fbf7ee'),dk=C('#2b2c30');B(g,0,-.4,0,72,.6,26,C('#ddd2b8'));
  B(g,0,0,0,64,24,16,wh);winZ(g,-31,31,-8.05,4,6,C('#6f8aa6'),1.4,1.8,3);for(let x=-30;x<31;x+=3)B(g,x,7.2,-8.8,2.2,.2,1.4,wh);
  /* deux coupoles noires célèbres aux angles */for(const x of[-30,30]){B(g,x,0,0,9,27,17,wh);CY(g,x,27,0,4.4,4.4,2,12,wh);BA(g,x,30.5,0,4.6,dk,12);CY(g,x,35,0,.6,.1,3,6,dk)}
  B(g,0,24,0,30,4,12,wh);g.roof(null,0,28,0,30,2.5,12,C('#c4b79c'));B(g,0,0,-10.5,14,4.5,4,wh);return g};
 MONV.bastille_gre=()=>{const g=new Geo(),st=C('#b9ae96'),st2=C('#9f947c'),ro=C('#7d8a5a');B(g,0,-.6,0,44,1,34,C('#a99f88'));
  /* fort de la Bastille : casernement crénelé, tour de guet, remparts en zigzag, gare du téléphérique et ses bulles */
  B(g,0,0,0,26,9,14,st);crenX(g,-13,13,-7,9,st2);crenX(g,-13,13,7,9,st2);crenZ(g,-7,7,-13,9,st2);crenZ(g,-7,7,13,9,st2);winZ(g,-12,12,-7.05,2.5,2,DK,1,1.6,3.4);
  B(g,-10,0,-9,7,14,7,st);crenX(g,-13.5,-6.5,-12.5,14,st2,2);crenX(g,-13.5,-6.5,-5.5,14,st2,2);
  for(const[x0,z0,x1,z1]of[[13,6,24,16],[24,16,14,26],[-13,6,-22,18]]){const m=M4.basis((x0+x1)/2,0,(z0+z1)/2,x1-x0,0,z1-z0);g.box(m,0,0,0,Math.hypot(x1-x0,z1-z0),4.5,1.8,st2)}
  B(g,16,0,-10,9,5,7,C('#d8d2c4'));g.roof(null,16,5,-10,9.5,1.6,7.5,SL);const bub=C('#dff0f8');for(const[k,a]of[[0,.0],[1,.6]]){B(g,20+k*6,6.5-k*2,-10,.15,2.5,.15,DK);BA(g,20+k*6,5-k*2,-10,1.5,bub,10)}return g};
 MONV.palais_isle=()=>{const g=new Geo(),st=C('#d8ccb0'),ti=C('#a9563d'),wa=C('#3e8fb0');B(g,0,-.55,0,70,1,22,wa);for(const q of[-1,1])B(g,0,-.4,q*11.6,71,1.3,1.4,C('#d9ccb0'));
  /* le « vieux bateau » : château-prison en proue au milieu du canal */B(g,4,0,0,30,9,8,st);g.roof(null,4,9,0,31,4,9,ti);g.tri(null,[-11,0,-4],[-11,0,4],[-19,0,0],st);g.tri(null,[-11,9,4],[-11,9,-4],[-19,9,0],st);
  g.quad(null,[-11,0,-4],[-19,0,0],[-19,9,0],[-11,9,-4],st);g.quad(null,[-19,0,0],[-11,0,4],[-11,9,4],[-19,9,0],st);g.tri(null,[-11,9,-4],[-19,9,0],[-11,13,0],ti);g.tri(null,[-19,9,0],[-11,9,4],[-11,13,0],ti);
  B(g,16,0,0,6,14,8,st);g.roof(null,16,14,0,7,4,9,ti);for(const x of[-30,30])B(g,x,0,6,10,.6,1.6,st);winZ(g,-6,16,-4.05,2.5,2,DK,.9,1.4,3);return g};
 MONV.st_joseph=()=>{const g=new Geo(),bt=C('#c9c4b8'),bt2=C('#b3ad9f');B(g,0,-.4,0,46,.6,46,C('#bcb6aa'));
  /* église Saint-Joseph (Perret) : nef carrée et tour-lanterne octogonale de béton, vitraux colorés */B(g,0,0,0,32,14,32,bt);
  for(let k=0;k<12;k++){const y=14+k*5,r=7.2-k*.42;CY(g,0,y,0,r,r-.42,5,8,k%2?bt:bt2)}CY(g,0,74,0,2.2,0,8,8,bt);
  const cols=[C('#d9a63a'),C('#c0463a'),C('#3f6fb0'),C('#4f9a5a'),C('#9a5ab0')];for(let k=0;k<11;k++)for(let a=0;a<8;a+=2){const ang=a/8*6.283+.39,r=7.25-k*.42;B(g,Math.cos(ang)*r,16+k*5,Math.sin(ang)*r,.8,2.6,.8,cols[(k+a)%5])}return g};
 const palace=(S,gardens)=>{const g=new Geo(),st=C('#efe3c8'),sl=C('#4b5560'),go=GOLD,gr=C('#4f8a3c'),gr2=C('#6aa64e'),wa=C('#5f9fc0');
  B(g,0,-.4,0,150*S,.6,120*S,C('#d8cfb8'));
  /* corps central et ailes en U, combles d'ardoise, cour de marbre */B(g,20*S,0,0,26*S,18*S,60*S,st);g.roof(null,20*S,18*S,0,27*S,6*S,61*S,sl);
  for(const s of[-1,1]){B(g,-6*S,0,s*30*S,56*S,16*S,14*S,st);g.roof(null,-6*S,16*S,s*30*S,57*S,5*S,15*S,sl);B(g,0,0,s*50*S,18*S,14*S,26*S,st);g.roof(null,0,14*S,s*50*S,19*S,4.5*S,27*S,sl)}
  winX(g,-28*S,28*S,6.9*S,2*S,4,C('#5d7590'),1.2*S,2.2*S,3.2*S);B(g,-14*S,-.3,0,30*S,.4,44*S,C('#e7dcc6'));B(g,-28*S,0,0,1*S,2.4*S,40*S,go);
  for(let k=-2;k<=2;k++)BA(g,20*S,24.5*S,k*10*S,.6*S,go,6);
  if(gardens){for(const[x,z]of[[45,-22],[45,22],[70,-22],[70,22]])B(g,x*S,0,z*S,20*S,.4,18*S,gr);B(g,58*S,0,0,6*S,.3,60*S,C('#e6dcc4'));CY(g,58*S,.1,0,7*S,7*S,.4,20,wa);B(g,95*S,-.2,0,14*S,.3,50*S,wa);
   for(let x=36;x<=80;x+=6)for(const z of[-34,34])BA(g,x*S,2.5*S,z*S,2.2*S,gr2,8)}return g};
 MONV.versailles=()=>palace(1,true);MONV.chateau_royal=()=>palace(.62,true);
 MONV.citadelle=()=>{const g=new Geo(),st=C('#cdbb98'),st2=C('#b8a682'),gr=C('#6f8a52');B(g,0,-.4,0,70,.6,70,gr);
  /* donjon hexagonal à trois tours rondes, enceinte bastionnée */CY(g,0,0,0,11,11,14,6,st);CY(g,0,14,0,11.5,11.5,1.2,6,st2);for(let k=0;k<3;k++){const a=k/3*6.283;CY(g,Math.cos(a)*11,0,Math.sin(a)*11,4.5,4.5,17,12,st);CY(g,Math.cos(a)*11,17,Math.sin(a)*11,4.8,4.8,1,12,st2)}
  for(let k=0;k<5;k++){const a=k/5*6.283,b=(k+1)/5*6.283,R=30;const x0=Math.cos(a)*R,z0=Math.sin(a)*R,x1=Math.cos(b)*R,z1=Math.sin(b)*R,m=M4.basis((x0+x1)/2,0,(z0+z1)/2,x1-x0,0,z1-z0);g.box(m,0,0,0,Math.hypot(x1-x0,z1-z0),5,2.4,st2);
   g.tri(null,[x0,5,z0],[x0*1.12-z0*.12,5,z0*1.12+x0*.12],[x0*1.15,5,z0*1.15],st2)}return g};
 MONV.rotonde=()=>{const g=new Geo(),st=C('#e3d6b8'),wa=C('#6fb0cf'),br=C('#4a6a5a');
  /* fontaine de la Rotonde : bassin, vasques étagées, lions et statues */CY(g,0,-.3,0,16,16,.5,24,C('#d6c9ab'));CY(g,0,0,0,12,12,1.2,24,st);CY(g,0,1.1,0,11.3,11.3,.2,24,wa);
  CY(g,0,1,0,2.4,1.8,4,12,st);CY(g,0,5,0,5,5,.6,16,st);CY(g,0,5.5,0,4.5,4.5,.15,16,wa);CY(g,0,5.5,0,1.2,1,3,10,st);CY(g,0,8.5,0,2.6,2.6,.4,12,st);
  for(let k=0;k<3;k++){const a=k/3*6.283;B(g,Math.cos(a)*1.6,9,Math.sin(a)*1.6,.9,2.6,.9,br);BA(g,Math.cos(a)*1.6,12,Math.sin(a)*1.6,.5,br,6)}for(let k=0;k<4;k++){const a=k/4*6.283+.78;B(g,Math.cos(a)*9,1.2,Math.sin(a)*9,1.4,1.2,2.4,st)}return g};
 MONV.chateau_fort=()=>{const g=new Geo(),st=C('#c9bc9f'),st2=C('#ab9e82'),sl=C('#4f5660');B(g,0,-.5,0,52,1,46,C('#8f9a6a'));
  /* château fort : donjon carré, enceinte crénelée, tours rondes coiffées, porte fortifiée */
  for(const[x0,z0,x1,z1]of[[-18,-16,18,-16],[18,-16,18,16],[18,16,-18,16],[-18,16,-18,-16]]){const m=M4.basis((x0+x1)/2,0,(z0+z1)/2,x1-x0,0,z1-z0);g.box(m,0,0,0,Math.hypot(x1-x0,z1-z0),8,2.2,st);for(let t=-15;t<=15;t+=2.5)g.box(m,t,8,0,1.2,1.1,2.4,st2)}
  for(const[x,z]of[[-18,-16],[18,-16],[18,16],[-18,16]]){CY(g,x,0,z,3.4,3.4,12,10,st);CY(g,x,12,z,3.8,0,6,10,sl)}
  B(g,4,0,2,12,22,12,st);crenX(g,-2,10,-4,22,st2);crenX(g,-2,10,8,22,st2);for(const y of[8,14])B(g,-2.1,y,2,.2,2.6,1.2,DK);
  B(g,-18,0,0,6,11,8,st);B(g,-21.1,0,0,.2,5,3.4,C('#3b2a1e'));crenZ(g,-4,4,-21,11,st2);return g};
 MONV.fort_vauban=()=>{const g=new Geo(),st=C('#d2c4a2'),st2=C('#b9aa86'),gr=C('#7a9a5a');B(g,0,-.5,0,76,1,76,gr);
  /* fort bastionné de Vauban : enceinte en étoile, remparts à talus, caserne et poudrière */
  const pts=[];for(let k=0;k<10;k++){const a=k/10*6.283,R=k%2?20:32;pts.push([Math.cos(a)*R,Math.sin(a)*R])}
  for(let k=0;k<10;k++){const[x0,z0]=pts[k],[x1,z1]=pts[(k+1)%10],m=M4.basis((x0+x1)/2,0,(z0+z1)/2,x1-x0,0,z1-z0);g.box(m,0,0,0,Math.hypot(x1-x0,z1-z0)+1.5,6,3.2,st);g.box(m,0,6,0,Math.hypot(x1-x0,z1-z0)+1.5,.6,3.6,st2)}
  B(g,0,0,0,22,8,8,st);g.roof(null,0,8,0,23,3,9,C('#7a3b2e'));B(g,8,0,10,6,5,6,st);g.roof(null,8,5,10,6.5,2.5,6.5,SL);CY(g,-14,0,-6,2.4,2.4,7,10,st);CY(g,-14,7,-6,2.8,0,3,10,SL);
  B(g,0,10,-12,.12,4,.12,DK);B(g,.7,13,-12,1.4,.9,.05,C('#2b4fa0'));B(g,2.1,13,-12,1.4,.9,.05,C('#f2f2f2'));B(g,3.5,13,-12,1.4,.9,.05,C('#c8372d'));return g};
 MONV.fontaine_elephants=()=>{const g=new Geo(),st=C('#d9cfba'),br=C('#4d5a52');CY(g,0,-.3,0,9,9,.5,20,C('#cfc4ac'));CY(g,0,0,0,6,6,1,20,st);CY(g,0,.95,0,5.5,5.5,.12,20,C('#6fb0cf'));
  /* fontaine des Éléphants : socle et quatre éléphants de bronze, colonne et statue */B(g,0,0,0,4.4,4,4.4,st);for(let k=0;k<4;k++){const a=k*1.5708,x=Math.cos(a)*2.9,z=Math.sin(a)*2.9;B(g,x,1.2,z,1.4,2.2,1.4,br);B(g,x*1.25,1.2,z*1.25,.5,1.6,.5,br)}
  CY(g,0,4,0,.9,.75,13,10,st);CY(g,0,17,0,1.3,1.3,.6,10,st);B(g,0,17.6,0,.8,2.4,.8,br);return g};
 MONV.giverny=()=>{const g=new Geo(),pk=C('#e8a9a0'),gr=C('#3f8a52'),wa=C('#5a9ab0'),fl=C('#d8579a');B(g,0,-.4,0,60,.6,44,C('#7fae5a'));
  /* maison de Monet : façade rose, volets verts ; jardin fleuri et bassin aux nymphéas avec le pont japonais */
  B(g,-12,0,-10,26,7,8,pk);g.roof(null,-12,7,-10,27,3.4,9,C('#9a6a55'));for(let x=-23;x<0;x+=3.2){B(g,x,1.4,-5.94,1.1,1.7,.1,gr);B(g,x,4.4,-5.94,1.1,1.6,.1,gr)}
  for(let x=-24;x<0;x+=2.4)for(let z=0;z<10;z+=2.4)BA(g,x,.6,z,.8,[fl,C('#f0c040'),C('#8a5ad0'),C('#f07a3a')][((x+z)|0)&3],6);
  CY(g,14,-.2,8,10,10,.4,20,wa);for(let k=0;k<9;k++)CY(g,10+((k*37)%9),.25,3+((k*53)%10),1,1,.1,8,C('#4f8a3a'));const br2=C('#3f8a52');for(let k=0;k<=8;k++){const t=k/8,x=6+t*16,y=1+Math.sin(t*3.1416)*1.6;B(g,x,y,8,2.2,.3,3,br2)}return g};
 MONV.eglise_bois=()=>{const g=new Geo(),wd=C('#8b6a4c'),wd2=C('#5e4632'),sl=C('#4f5660');B(g,0,-.3,0,34,.5,22,C('#b7aa8e'));
  /* Sainte-Catherine de Honfleur : double nef en bois, clocher séparé */B(g,2,0,-3.5,24,6,7,wd);g.roof(null,2,6,-3.5,25,5,8,sl);B(g,2,0,3.5,24,6,7,wd);g.roof(null,2,6,3.5,25,5,8,sl);
  B(g,-15,0,0,6,8,6,wd2);g.roof(null,-15,8,0,6.5,1,6.5,sl);B(g,-15,9,0,4,4,4,wd);CY(g,-15,13,0,3,0,9,4,sl);return g};
 MONV.cath_laon=()=>{const g=cathBase(),st=C('#d6cbb0');/* tours ajourées et leurs bœufs sculptés */for(const s of[-1,1]){B(g,FX,TY+.8,s*8.5,6,9,6,st);for(const[a,b]of[[-3,-3],[3,-3],[-3,3],[3,3]])CY(g,FX+a,TY+.8,s*8.5+b,.5,.5,9,6,st);B(g,FX-3.4,TY+2,s*8.5,.8,1.4,1.8,C('#bcb096'))}
  for(const x of[XC-4,XC+10])for(const s of[-1,1]){B(g,x,19,s*10,6,14,6,st);for(const[a,b]of[[-2.6,-2.6],[2.6,-2.6],[-2.6,2.6],[2.6,2.6]])CY(g,x+a,33,s*10+b,.4,.4,6,6,st)}return g};
 MONV.cath_beauvais=()=>{const g=new Geo(),st=C('#ddd2b8'),lead=C('#56616a'),gl=C('#34405a');B(g,0,-.5,0,80,1,56,C('#c2b8a3'));
  /* le chœur gothique le plus haut du monde, jamais achevé : transept et chœur immenses, pas de nef */
  B(g,6,0,0,30,34,16,st);g.roof(null,6,34,0,31,12,17,lead);B(g,-10,0,0,10,34,38,st);g.roof(M4.trs(-10,0,0,Math.PI/2,1,1,1),0,34,0,38,12,11,lead);CY(g,22,0,0,8,8,34,14,st);CY(g,22,34,0,8.3,0,9,14,lead);
  for(let x=-4;x<20;x+=4.5)for(const s of[-1,1]){lancetZ2(g,x,18,s*8.05,2,9,gl);B(g,x+2,0,s*13,1.4,24,1.8,st);g.box(rxM(x+2,22,s*10,s*.5),0,-.4,0,.8,.8,7,st)}
  B(g,-15.2,0,0,.4,26,14,C('#cfc4aa'));CY(g,-15.4,22,0,4,4,.2,16,C('#4a3a6a'));return g};
 const lancetZ2=(g,x,y,z,w,h,col)=>{g.box(null,x,y,z,w,h,.2,col);g.tri(null,[x-w/2,y+h,z],[x+w/2,y+h,z],[x,y+h+w*.8,z],col);g.tri(null,[x+w/2,y+h,z],[x-w/2,y+h,z],[x,y+h+w*.8,z],col)};
 MONV.marina=()=>{const g=new Geo(),ST=C('#d7cdb8'),RK=C('#8f877a'),WD=C('#9a7a54'),WH=C('#fbf8f0'),BL=C('#2f5d9c'),RE=C('#c8372d'),DK2=C('#2b2f36');
  /* port de plaisance : quai, digue en enrochement, pontons et voiliers ; -z vers le large */
  B(g,0,-1.6,6,110,2.4,14,ST);B(g,0,.75,-.9,110,.25,.5,C('#bfb5a0'));for(let x=-50;x<=50;x+=8)CY(g,x,.8,-.4,.25,.3,.6,8,DK2);
  {/* digue courbe d'un seul tenant : dessus en dalles, talus de roches de chaque côté */const pt=t=>[-58+Math.sin(t*1.9)*12+t*40,-Math.sin(t*2.6)*62-4],N=44;for(let k=0;k<N;k++){const a=pt(k/N),b=pt((k+1)/N),d=(u,q)=>{const l=Math.hypot(u[0],u[1])||1;return[-u[1]/l*q,u[0]/l*q]},T=t=>{const p=pt(Math.max(0,t-.01)),q=pt(Math.min(1,t+.01));return[q[0]-p[0],q[1]-p[1]]},na=T(k/N),nb=T((k+1)/N),P=(p,n,q,y)=>{const o=d(n,q);return[p[0]+o[0],y,p[1]+o[1]]},prof=[[-8,-3],[-4.6,1.1],[-4,1.45],[4,1.45],[4.6,1.1],[8,-3]];for(let i=0;i<5;i++){const u=prof[i],v=prof[i+1],col=i===2?C('#e6dcc4'):RK;g.quad(null,P(a,na,u[0],u[1]),P(b,nb,u[0],u[1]),P(b,nb,v[0],v[1]),P(a,na,v[0],v[1]),col);g.quad(null,P(a,na,v[0],v[1]),P(b,nb,v[0],v[1]),P(b,nb,u[0],u[1]),P(a,na,u[0],u[1]),col)}if(k%2===0)for(const s of[-1,1]){const p=P(a,na,s*(5.4+(k%3)*.7),.2);g.ball(null,p[0],p[1],p[2],1.2+(k%3)*.25,RK,6)}}}CY(g,-12,1,-62,1.2,1.2,6,10,WH);CY(g,-12,7,-62,1.3,1.3,1,10,C('#3a9a4a'));
  for(let k=0;k<4;k++){const x=-34+k*20;B(g,x,.1,-22,2.2,.4,44,WD);for(let z=-6;z>-42;z-=5.5)for(const sd of[-1,1]){const big=((k*7+z*3)&3)===0,hx=x+sd*3.2,m=M4.trs(hx,0,z,0,1,1,1);
    g.box(m,0,-.4,0,2.2,1.1,big?8:6.4,WH);g.box(m,0,.2,0,2.25,.25,big?8:6.4,((k+z)&1)?BL:C('#e0e6ea'));if(((k+(z|0))&3)!==1){g.cyl(m,0,.7,.4,.1,.08,big?11:8.5,4,C('#d0d0d0'));g.box(m,0,.7,1.2,.05,big?7:5.5,1.6,C('#f6f3ea'))}else g.box(m,0,.7,.8,1.6,1,2.4,WH)}}
  B(g,40,0,8,14,6,8,C('#f1e3c6'));g.roof(null,40,6,8,15,2,9,C('#b5603f'));B(g,40,0,3.9,14,2.6,.2,C('#2f5d9c'));return g};
 /* Étretat : le plateau et la paroi de craie sont le vrai relief (peint en craie par le sol) ; la maquette ne porte que
    la Porte d'Aval (éperon percé d'une arche) et l'Aiguille, pied dans l'eau. y=0 : niveau de la mer ; -z vers le large */
 MONV.falaises=()=>{const g=new Geo(),ch=C('#f3efe2'),ch2=C('#d9d2bd'),gr=C('#86b84c'),bis=C('#c9c1a8'),nz=(a,b)=>Math.sin(a*1.7+b*.9)*.5+Math.sin(a*.63-b*1.31)*.5;
  const Z0=26,Z1=-66,NK=46,LV=[-7,1.2,2,8,8.8,15,15.8,22,22.8,29,29.8,99],zAt=k=>Z0+(Z1-Z0)*k/NK;
  const top=z=>{const t=(Z0-z)/(Z0-Z1);return 39-7*t-2.2*Math.sin(t*9)*t-(t>.93?(t-.93)*(t-.93)*700:0)},wid=z=>{const t=(Z0-z)/(Z0-Z1);return(13-6.5*t+1.2*Math.sin(t*13))*(t>.88?Math.sqrt(Math.max(.02,1-Math.pow((t-.88)/.125,2))):1)};
  const zc=-40,ra=11.5,hA=21,bot=z=>{const u=Math.abs(z-zc)/ra;return u<1?Math.max(-7,hA*Math.pow(1-u*u*u,.5)):-7},axe=z=>Math.sin(z*.05)*3;
  const P=(k,s,y)=>{const z=zAt(k),T=top(z),f=Math.max(0,Math.min(1,(y+7)/(T+7)));return[axe(z)+s*(wid(z)*(1.12-.16*f)+nz(z*.35,y*.22+s)*.7),y,z]};
  for(let k=0;k<NK;k++){const za=zAt(k),zb=zAt(k+1),Ta=top(za),Tb=top(zb),Ba=bot(za),Bb=bot(zb);
   for(const s of[-1,1]){for(let l=0;l<LV.length-1;l++){const a0=Math.min(Ta,Math.max(Ba,LV[l])),a1=Math.min(Ta,Math.max(Ba,LV[l+1])),b0=Math.min(Tb,Math.max(Bb,LV[l])),b1=Math.min(Tb,Math.max(Bb,LV[l+1]));if(a1-a0<.02&&b1-b0<.02)continue;if(a1-a0<.02||b1-b0<.02){/* pointe : un triangle, jamais un quad écrasé */const q=a1-a0<.02?[P(k,s,(a0+a1)/2),P(k+1,s,b0),P(k+1,s,b1)]:[P(k,s,a0),P(k+1,s,(b0+b1)/2),P(k,s,a1)];if(s<0)q.reverse();const n=Geo.nrm(q[0],q[1],q[2]),v=g.vc,cc=l===0?bis:l&1?ch2:ch;for(const w of q)g.v(null,w[0],w[1],w[2],n[0],n[1],n[2],cc);g.i.push(v,v+1,v+2);continue}const col=l===0?bis:l&1?ch2:ch,A=P(k,s,a0),B2=P(k+1,s,b0),C2=P(k+1,s,b1),D=P(k,s,a1);s>0?g.quad(null,A,B2,C2,D,col):g.quad(null,B2,A,D,C2,col)}
    /* dessus herbu, bombé, qui déborde un peu */const d=1.5,E0=P(k,s,Ta),E1=P(k+1,s,Tb),m0=[axe(za),Ta+d,za],m1=[axe(zb),Tb+d,zb],e0=[E0[0]+s*.35,Ta-.5,za],e1=[E1[0]+s*.35,Tb-.5,zb],h0=[axe(za)+(E0[0]-axe(za))*.72,Ta+d*.8,za],h1=[axe(zb)+(E1[0]-axe(zb))*.72,Tb+d*.8,zb];
    if(s>0){g.quad(null,e0,e1,h1,h0,gr);g.quad(null,h0,h1,m1,m0,gr)}else{g.quad(null,e1,e0,h0,h1,gr);g.quad(null,h1,h0,m0,m1,gr)}}
   /* voûte de l'arche */if(Ba>-6.9||Bb>-6.9){const a=P(k,-1,Ba),b=P(k,1,Ba),c=P(k+1,1,Bb),d=P(k+1,-1,Bb);g.quad(null,a,b,c,d,ch2);g.quad(null,d,c,b,a,ch2)}}
  /* l'Aiguille : cône de craie arrondi, lits de silex */{const R=[[5.4,-7],[5,1],[4.7,8],[4.6,8.8],[4,15],[3.9,15.8],[3,22],[2.9,22.8],[1.9,28],[1,30.6],[.05,31.6]],n=14,Q=(i,j)=>{const a=j/n*6.2832,q=R[i],r=q[0]*(1+.09*Math.sin(j*2.1+i*.7));return[4+Math.cos(a)*r,q[1],-86+Math.sin(a)*r]};for(let i=0;i<R.length-1;i++)for(let j=0;j<n;j++)g.quad(null,Q(i,j+1),Q(i,j),Q(i+1,j),Q(i+1,j+1),i===0?bis:(i===2||i===4||i===6)?ch2:ch)}
  /* blocs tombés au pied */for(let k=0;k<13;k++){const s=k&1?1:-1,z=16-k*6.4;if(Math.abs(z-zc)<ra)continue;g.ball(null,axe(z)+s*(wid(z)*1.15+2+(k%3)),-.5,z,1.3+(k%3)*.5,k%2?ch2:ch,7)}
  return g};
 MONV.basilique_fourviere=null;
 MONV.telepherique=null;
}
/* le plateau de craie est le vrai sol : on relève le terrain derrière la paroi (la maquette ne garde que la falaise) */
const CLss=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
function cliffRaise(sp,W2){const G=WD.G,NX=WD.NX,c=Math.cos(sp.ry),sn=Math.sin(sp.ry),y0=W2.hAt(sp.x,sp.z),hF=x=>(28+Math.sin(x*.045)*3+Math.sin(x*.19+1)*.9)*(x<0?1-.88*CLss((-x-60)/40):1-.3*CLss((x-66)/30)),ss=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
 const i0=Math.max(0,Math.floor((sp.x-260)/G)),i1=Math.min(NX-1,Math.ceil((sp.x+260)/G)),j0=Math.max(0,Math.floor((sp.z-260)/G)),j1=Math.min(WD.NZ-1,Math.ceil((sp.z+260)/G));
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const dx=i*G-sp.x,dz=j*G-sp.z,lx=dx*c-dz*sn,lz=dx*sn+dz*c;if(lz<9||lz>200||Math.abs(lx)>130)continue;
  const f=(1-ss((lz-45)/150))*(lx<-100?1-ss((-lx-100)/12):lx>96?1-ss((lx-96)/22):1);if(f<=0)continue;const k=j*NX+i,hn0=y0+(hF(Math.max(-100,Math.min(96,lx)))-.4)*f,mq=W2.marks.reduce((v,m)=>{if(m===sp||m.type==='falaises')return v;const d=Math.hypot(m.x-i*G,m.z-j*G);return d<70?Math.min(v,W2.h0At(m.x,m.z)+Math.max(0,d-26)*.45):v},1e9),hn=Math.min(hn0,mq);/* pas de fosse autour d'un lieu déjà posé */if(hn>W2.Hh[k]){W2.Hh[k]=hn;W2.H0[k]=Math.max(W2.H0[k],hn)}}}
{const _mg=markGeo;markGeo=function(t){const f=MONV[t];if(!f)return _mg(t);const g=f();if(t==='rotonde')for(let i=0;i<g.p.length;i++)g.p[i]*=.62;return g}}
{const _bm=buildModels;buildModels=function(){_bm();for(const t of Object.keys(MONV))if(MONV[t])lazyMark(t)}}

/* ---------- placement : chaque ville reçoit ses monuments, insérés dans la trame et reliés aux rues ---------- */
const MON_CITY={
 'Chartres':{cath:'cath_chartres'},'Rouen':{cath:'cath_rouen',add:[['gros_horloge','centre','Gros-Horloge',16]]},'Amiens':{cath:'cath_amiens'},'Reims':{cath:'cath_reims'},'Orléans':{cath:'cath_orleans'},
 'Nice':{cath:'cath_nice',add:[['negresco','coast','Hôtel Negresco',30,1913]]},'Cannes':{add:[['carlton','coast','Hôtel Carlton',36,1911]]},'Menton':{add:[['basil_menton','centre','Basilique Saint-Michel',22]]},
 'Avignon':{add:[['palais_papes','centre','Palais des Papes',46]]},'Arles':{add:[['arenes','centre','Arènes d’Arles',30]]},'Aix-en-Provence':{add:[['rotonde','centre','Fontaine de la Rotonde',10,1860]]},
 'Grenoble':{add:[['bastille_gre','edge','Fort de la Bastille',40]]},'Annecy':{add:[['palais_isle','centre','Palais de l’Isle',22]]},'Le Havre':{add:[['st_joseph','centre','Église Saint-Joseph',24,1957]]},
 'Versailles':{add:[['versailles','edge','Château de Versailles',80]]},'Fontainebleau':{add:[['chateau_royal','edge','Château de Fontainebleau',52]]},'Compiègne':{add:[['chateau_royal','edge','Château de Compiègne',52]]},
 'Saint-Tropez':{add:[['citadelle','edge','Citadelle de Saint-Tropez',34]]},
 'Laon':{cath:'cath_laon',up:1},'Beauvais':{cath:'cath_beauvais',up:1},'Meaux':{cath:'cathedrale',up:1},'Senlis':{cath:'cathedrale',up:1},'Soissons':{cath:'cathedrale',up:1},'Sens':{cath:'cathedrale',up:1},'Évreux':{cath:'cathedrale',up:1},'Noyon':{cath:'cathedrale',up:1},'Pontoise':{cath:'cathedrale',up:1},
 'Gisors':{add:[['chateau_fort','edge','Château de Gisors',30]]},'Provins':{add:[['chateau_fort','edge','Tour César et remparts',30]]},'Dieppe':{add:[['chateau_fort','edge','Château de Dieppe',30]]},'Nemours':{add:[['chateau_fort','centre','Château de Nemours',26]]},
 'Salon-de-Provence':{add:[['chateau_fort','centre','Château de l’Empéri',28]]},'Gordes':{add:[['chateau_fort','centre','Château de Gordes',26]]},'Albertville':{add:[['chateau_fort','edge','Cité médiévale de Conflans',30]]},
 'Briançon':{add:[['fort_vauban','edge','Fortifications de Vauban',38]]},'Antibes':{add:[['fort_vauban','edge','Fort Carré',38]]},'Villefranche-sur-Mer':{add:[['fort_vauban','edge','Citadelle Saint-Elme',38]]},'Modane':{add:[['fort_vauban','edge','Forts de l’Esseillon',38]]},
 'Chambéry':{add:[['fontaine_elephants','centre','Fontaine des Éléphants',10,1838],['chateau_fort','centre','Château des ducs de Savoie',30]]},'Giverny':{add:[['giverny','edge','Maison de Claude Monet',30,1883]]},
 'Bayeux':{cath:'cath_bayeux',up:1},'Falaise':{add:[['chateau_fort','edge','Château de Guillaume le Conquérant',30]]},'Les Andelys':{add:[['chateau_fort','edge','Château-Gaillard',30]]},'Entrevaux':{add:[['fort_vauban','edge','Citadelle d’Entrevaux',36]]},'Marseille':{cath:'cath_major'},
 'Honfleur':{add:[['eglise_bois','centre','Église Sainte-Catherine',18]]},'Fréjus':{add:[['arenes','edge','Amphithéâtre romain de Fréjus',30]]},
 'Étretat':{add:[['falaises','seacoast','Falaises d’Étretat',40]]},
 'Chantilly':{add:[['chateau_royal','edge','Château de Chantilly',52]]},'Saint-Germain-en-Laye':{add:[['chateau_royal','edge','Château de Saint-Germain-en-Laye',52]]},'Rambouillet':{add:[['chateau_royal','edge','Château de Rambouillet',52]]}};
{const _pm=W.placeMarks;W.placeMarks=function(r){_pm.call(this,r);if(!(W.gv>=6))return;const W2=this,added=[];
 const block=(t,x,z,R)=>t.slots.forEach((s,k)=>{if(Math.hypot(s.x-x,s.z-z)<R+Math.max(s.w,s.l)*.45)t.blocked.add(k)});
 const add=(t,type,x,z,ry,name,R,y0)=>{const m={type,x,z,ry,town:t.name,name,y0:y0||0};W2.marks.push(m);added.push(m);W2.flatten(x,z,R,W2.h0At(x,z));block(t,x,z,R)};
 /* pas d'arènes romaines au hasard : seulement là où elles existent vraiment */
 for(const m of W2.marks)if(m.type==='arenes'&&m.town!=='Arles'&&m.town!=='Fréjus'){m.type='theatre';m.name='Théâtre '+deN(m.town)}
 for(const t of W2.towns){/* églises régionales */const reg=t.reg===1?'alp':t.reg===2?'riv':t.reg===3?'prov':null;
  if(reg)for(const m of W2.marks)if(m.town===t.name&&(m.type==='eglise'||m.type==='chapelle'))m.type=m.type+'_'+reg;
  const D=MON_CITY[t.name];if(!D)continue;
  if(D.up)for(const m of W2.marks)if(m.town===t.name&&(m.type==='eglise'||m.type==='chapelle')){m.type='cathedrale';break}
  if(D.cath&&!(D.g7&&W2.gv<7))for(const m of W2.marks)if(m.town===t.name&&m.type==='cathedrale'){m.type=D.cath;m.name='Cathédrale '+({Orléans:'Sainte-Croix',Nice:'Sainte-Réparate',Meaux:'Saint-Étienne',Sens:'Saint-Étienne',Soissons:'Saint-Gervais',Pontoise:'Saint-Maclou',Marseille:'de la Major',Beauvais:'Saint-Pierre'}[t.name]||'Notre-Dame')}
  for(const[type,where,name,R,y0]of D.add||[]){let spot=null;
   if(W2.marks.some(m=>m.town===t.name&&m.type===type)||SITES7.a(t,type))continue;
   if(type==='rotonde'){const f=W2.marks.find(m=>m.town===t.name&&m.type==='fontaine');if(f){f.type='rotonde';f.name=name;f.y0=y0||0;block(t,f.x,f.z,R);W2.flatten(f.x,f.z,R,W2.h0At(f.x,f.z));continue}}
   if(where==='centre'){/* une parcelle du centre, alignée sur sa rue, loin des autres monuments */const c=t.slots.map((s,k)=>[s,k]).filter(([s,k])=>s.f>.08&&s.f<.5&&!t.blocked.has(k)&&!W2.marks.some(m=>Math.hypot(m.x-s.x,m.z-s.z)<R+40));
    if(c.length){const[s]=c[(r()*c.length)|0];const ux=Math.sin(s.ry),uz=Math.cos(s.ry);spot={x:s.x-ux*R*.35,z:s.z-uz*R*.35,ry:s.ry}}}
   else if(where==='seacoast'&&W2.gv>=7){/* la haute falaise la plus proche du village, loin du port, face au large */let best=null;for(let a=0;a<96;a++){const th=a/96*6.2832,ct=Math.cos(th),st=Math.sin(th);for(let d=t.Rs*.4;d<t.Rs+900;d+=8){const x=t.x+ct*d,z=t.z+st*d;if(x<120||z<120||x>WD.MW-120||z>WD.MD-120)break;if(W2.h0At(x,z)<0){/* normale au rivage */let nx=0,nz=0;for(let q=0;q<16;q++){const b=q/16*6.2832,h=W2.h0At(x+Math.cos(b)*45,z+Math.sin(b)*45);nx-=Math.cos(b)*h;nz-=Math.sin(b)*h}const l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;const hi=W2.h0At(x-nx*42,z-nz*42);if(hi<30||W2.h0At(x+nx*110,z+nz*110)>-3||W2.marks.some(m=>Math.hypot(m.x-x,m.z-z)<115)||RD.near(x-nx*20,z-nz*20,16))break;if(!best||d<best.d)best={d,x:x-nx*4,z:z-nz*4,ry:Math.atan2(-nx,-nz)};break}}}spot=best}
   else if(where==='seacoast'){/* rivage le plus proche : direction de la mer depuis la ville */let best=null;for(let a=0;a<48;a++){const th=a/48*6.2832;for(let d=t.Rs*.5;d<t.Rs+900;d+=15){const x=t.x+Math.cos(th)*d,z=t.z+Math.sin(th)*d;if(x<40||z<40||x>WD.MW-40||z>WD.MD-40)break;if(W2.h0At(x,z)<-.5){if(W2.h0At(x+Math.cos(th)*400,z+Math.sin(th)*400)>-.5||W2.h0At(x+Math.cos(th)*1000,z+Math.sin(th)*1000)>-.5)break;if(!best||d<best.d)best={d,x:x-Math.cos(th)*12,z:z-Math.sin(th)*12,ry:-th-Math.PI/2};break}}}spot=best}
   else if(where==='coast'){/* front de mer bâti, face à la mer, derrière la promenade, au plus près du centre */const n=Math.max(30,townCount(t)),dxs=[];for(let dx=-t.Rs*.7;dx<=t.Rs*.7;dx+=23)dxs.push(dx);dxs.sort((a,b)=>Math.abs(a)-Math.abs(b));for(const dx of dxs){if(spot)break;const x=t.x+dx,z=coastZ(x)-112-R*.5;if(!t.slots.slice(0,n).some(S=>Math.hypot(S.x-x,S.z-z)<R+70))continue;if(Math.abs(W2.h0At(x,z)-3)>6)continue;if(W2.marks.some(m=>Math.hypot(m.x-x,m.z-z)<R+30))continue;if(RD.near(x,z,R*.55))continue;spot={x,z,ry:0}}}
   else{/* en bordure de ville, côté le plus haut (fort) ou le plus dégagé (château) */let best=null;for(let k=0;k<70;k++){const a=r()*6.283,d=t.Rs*(.95+r()*.4)+R,x=t.x+Math.cos(a)*d,z=t.z+Math.sin(a)*d;if(x<120||z<120||x>WD.MW-120||z>WD.MD-120)continue;
     const h=W2.h0At(x,z);if(h<2||RD.near(x,z,R*.7)||!RD.near(x,z,R+70)||W2.marks.some(m=>Math.hypot(m.x-x,m.z-z)<R+50)||W2.inds.some(q=>Math.hypot(q.x-x,q.z-z)<R+90))continue;let hm=1e9,hx=-1e9;for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const q=W2.h0At(x+u*R*.6,z+v*R*.6);hm=Math.min(hm,q);hx=Math.max(hx,q)}
     if(hm<1.2)continue;if((type==='bastille_gre'||type==='citadelle')&&(h-W2.h0At(t.x,t.z)>70||hx-hm>14))continue;const sc=type==='bastille_gre'||type==='citadelle'?h:-(hx-hm);if(!best||sc>best.sc)best={sc,x,z,ry:Math.atan2(t.x-x,t.z-z)}}spot=best}
   if(spot){if(type==='falaises'&&W2.gv>=7){W2.marks.push({type,x:spot.x,z:spot.z,ry:spot.ry,town:t.name,name,y0:y0||0,mer:1});continue}add(t,type,spot.x,spot.z,spot.ry,name,R,y0);if(type==='falaises')cliffRaise(spot,W2)}}}
 /* Côte d'Azur : chaque ville du bord de mer a son port de plaisance et sa plage aménagée */
 for(const t of W2.towns){if(t.reg!==2||typeof coastZ!=='function')continue;if(coastZ(t.x)-t.z>t.Rs+650)continue;const spot=(dx,back)=>{const x=t.x+dx,s=(coastZ(x+20)-coastZ(x-20))/40,th=Math.atan2(1,-s),z=coastZ(x)-back;return{x,z,ry:-th-Math.PI/2}};
  if(t.name!=='Monaco'&&!W2.marks.some(m=>m.town===t.name&&m.type==='marina')){let best=null;for(const dx of[0,-.3,.3,-.6,.6].map(f=>f*t.Rs)){const p=spot(dx,8);if(W2.marks.some(m=>Math.hypot(m.x-p.x,m.z-p.z)<90))continue;best=p;break}
   if(best){W2.marks.push({type:'marina',x:best.x,z:best.z,ry:best.ry,town:t.name,name:(t.tier<=1?'Port ':'Port de plaisance ')+deN(t.name)});block(t,best.x,best.z-20,46)}}
  if(!W2.marks.some(m=>m.town===t.name&&m.type==='plage')){for(const dx of[.45,-.45,.75,-.75].map(f=>f*t.Rs)){const p=spot(dx,32);if(W2.marks.some(m=>Math.hypot(m.x-p.x,m.z-p.z)<110))continue;if(W2.h0At(p.x,p.z)>4)continue;W2.marks.push({type:'plage',x:p.x,z:p.z,ry:p.ry,town:t.name,name:'Plage '+deN(t.name),y0:1920});break}}}
 if(typeof linkMarks==='function')linkMarks(W2)}}
