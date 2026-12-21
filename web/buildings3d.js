/* Catalogue de bâtiments français par époque et par région : des milliers de variantes
   (forme, nombre d'étages, toit, couleurs, annexes, jardins), construites avec les pièces de la ville. */
'use strict';
const BFAM={
 bourg:{y0:1800,w:['#f1e6cf','#e9d9b9','#efe0c4','#e6cfa8','#f3e9d6','#dfc9a5','#f0d0c0','#e8d4a0','#d7e0d0','#dfe4e6','#f2d7b8','#e9c9b5','#efe0a8','#d9d0e0','#cfe0d8','#f3dcc8'],r:['#5b626b','#4f565f','#9c4a36','#8a4b3a','#a85a3c','#6a5f58','#c4643e','#7a5a48'],code:1},
 colombage:{y0:1700,w:['#f4ecd9','#efe2c4','#f2e7d0','#eadcbf','#f6efe0','#e9dcc3','#f0e3d0','#ece0c8'],r:['#7d3d30','#6a3f33','#8a4b3a','#5b4a40','#4f565f'],code:.965},
 longere:{y0:1700,w:['#e2d6bd','#d8ccb2','#cfc2a7','#e7dcc5','#d4c6aa','#c9bb9d','#ddd1b8'],r:['#4f565f','#5a5f66','#46494f','#6a5f58','#7d3d30'],code:1},
 mas:{y0:1750,w:['#efd2a2','#e8c493','#f2dcb8','#e3b583','#f0c9a2','#e9b48f','#f4dfc0','#dca57a','#eec7a6','#f1d6b0'],r:['#c4643e','#b9583a','#cf7a4c','#a9503a','#d08356','#bf6c48'],code:1},
 basque:{y0:1750,w:['#f7f3ea','#f4efe4','#faf6ee'],r:['#a9503a','#b9583a','#9c4a36'],code:.965},
 bretonne:{y0:1750,w:['#b8b4ab','#c4c0b6','#aaa59b','#cfcabe','#bdb6a8','#a49e93'],r:['#3f4349','#4a4f57','#46494f','#53585f'],code:1},
 chalet:{y0:1850,w:['#9a6a44','#8a5c3a','#a87a52','#7d5235','#b08458'],r:['#5b4a40','#4a4f57','#6a3f33','#3f4349'],code:.965},
 maitre:{y0:1820,w:['#f3ecdc','#efe6d2','#ebe0c9','#f5efe3','#e6dcc6','#e9e1cf','#f1e4cf'],r:['#4f565f','#46494f','#5a5f66','#3f4349'],code:1},
 meuliere:{y0:1890,w:['#d9b98d','#cfa978','#e0c49b','#c99f70','#d6b182','#e4cda8'],r:['#a9503a','#9c4a36','#b9583a','#8a4b3a','#c4643e'],code:.945},
 brique:{y0:1850,w:['#a5543e','#b0624a','#9a4b38','#b86f55','#8f4433','#a85c45','#c07a5c'],r:['#3f4349','#4a4f57','#59443b','#6a3f33','#46494f'],code:.945},
 pav60:{y0:1950,w:['#f4ead6','#e9e4da','#f1dcc0','#d8e6ee','#f2e0c8','#f0d0d0','#dfe8d0','#f5e6b0','#e6dad0','#f0d6b8','#cfe3e0','#e8d8f0','#f6e3a8'],r:['#a9503a','#b9583a','#7d3d30','#5b626b','#8a4b3a','#c4643e'],code:1},
 artdeco:{y0:1925,w:['#f1e6d2','#e8dccb','#efe4d6','#dfd3bf','#f3ead9','#e5d7c0'],r:['#6f777e','#5f676e'],code:.98},
 immeuble:{y0:1800,w:['#ebe2ce','#ddd2b8','#efe8d8','#d8c9a8','#e4d6bf','#e8dcc4','#f0dcc0','#e9cfae','#e6d0c8','#dcd8c4','#efd9b0'],r:['#4f565f','#5a5f66','#9c4a36','#7d3d30','#6a5f58'],code:1},
 villa30:{y0:1922,w:['#f6f1e6','#efe6d4','#f3ead8','#e9eef0','#f1e2cf'],r:['#c4643e','#8a9096'],code:1},
 flamande:{y0:1650,w:['#a5543e','#9a4b38','#b0624a','#8f4433','#b86f55'],r:['#3f4349','#4a4f57','#59443b'],code:.945},
 resid70:{y0:1966,w:['#e8e2d6','#dcd8cc','#efe9dc','#d9dfe2','#eadcc4','#d6d0c0'],r:['#7d858c'],code:.9},
 grandmag:{y0:1880,w:['#f1e6d2','#efe0c4','#e8dcc8','#f3e9d6'],r:['#5f676e'],code:.98},
 nicois:{y0:1800,w:['#e8a24e','#e48c6e','#f0c05a','#e9a07a','#d9785a','#f1d08a','#e6b06a','#dd8a5e','#efc89a','#e9946a'],r:['#c4643e','#cf7a4c','#b9583a','#d08356'],code:1},
 villaRiv:{y0:1860,w:['#f3e3c8','#f1d6c8','#f6ead2','#e9d8e6','#f3e0b6','#dfe9e0','#f4d9b0'],r:['#c4643e','#cf7a4c','#b9583a'],code:1},
 savoyard:{y0:1750,w:['#8a6040','#7d5536','#9a6c48','#6e4a30'],r:['#4a4f57','#5b4a40','#3f4349','#6a5f58'],code:.965},
 immAlp:{y0:1820,w:['#e6e0d2','#d9d2c2','#efe9dc','#cfc8b8','#e2d8c4'],r:['#3f4349','#4a4f57','#53585f'],code:1},
 boutique:{y0:1800,w:['#efe3cc','#e8d4b0','#f1e6d0','#e3c9a3','#ece1cb','#f3e2c2','#d8e2e8','#f0d4c8','#e4e8d4'],r:['#4f565f','#9c4a36','#8a4b3a','#5a5f66'],code:.98}};
const AWN2=['#b03a2e','#2e6b3f','#2c4f7c','#c8892a','#7a2f4a','#3d6b6b','#d0632c','#5a4a8c'];
// familles possibles selon la région (style de la ville) et la zone
const BREG=[
 {core:['bourg','immeuble','boutique','boutique','maitre','colombage','grandmag','resid70'],inner:['bourg','maitre','meuliere','colombage','brique','villa30','resid70'],sub:['bourg','longere','meuliere','pav60','colombage','maitre','villa30'],farm:['longere']},
 {core:['mas','immeuble','boutique','bourg','resid70'],inner:['mas','bourg','maitre','meuliere','villa30'],sub:['mas','pav60','mas','bourg','basque','villa30'],farm:['mas']},
 {core:['brique','immeuble','boutique','colombage','flamande','flamande'],inner:['brique','colombage','maitre','bourg','flamande','resid70'],sub:['brique','pav60','longere','bretonne','colombage','flamande'],farm:['longere','bretonne']},
 {core:['immeuble','boutique','boutique','artdeco','maitre','grandmag','resid70'],inner:['immeuble','maitre','meuliere','artdeco','villa30','resid70'],sub:['meuliere','pav60','maitre','bourg','chalet','villa30'],farm:['longere']}];
BREG[4]={core:['nicois','nicois','immeuble','boutique','nicois','resid70'],inner:['nicois','villaRiv','nicois','mas','resid70'],sub:['villaRiv','mas','villaRiv','pav60','mas'],farm:['mas']};
BREG[5]={core:['immAlp','immAlp','boutique','savoyard','immAlp'],inner:['savoyard','immAlp','chalet','savoyard'],sub:['chalet','savoyard','chalet','pav60'],farm:['savoyard']};
function pickFam(r,region,zone,year){const L=(BREG[region]||BREG[0])[zone]||BREG[0].sub;for(let k=0;k<8;k++){const f=L[(r()*L.length)|0];if(BFAM[f].y0<=year)return f}return'bourg'}
/* construit un bâtiment de la famille fam dans une parcelle w×l ; ctx fournit P/wall/plain/gable */
function genBuilding(ctx,r,fam,year,w,l){const F=BFAM[fam],pk=a=>C(a[(r()*a.length)|0]),wc=pk(F.w),rc=pk(F.r),{P,wall,plain,gable}=ctx;
 const STONE=C('#d6ccb6'),GREEN=C(['#4c6e34','#567a3a','#3f6330'][(r()*3)|0]),WOOD=C('#6b4a32'),WH=C('#f4efe4');
 const chim=(x,y,z,s)=>P('c',x,y,z,0,s,2.6,s,[1,1,1],1);
 const tree=(x,z)=>{if(r()<.5)P('tr',x,0,z,r()*6,.45+r()*.25,.5+r()*.25,.45+r()*.25,[.85+r()*.2,1,.8+r()*.15],1);else P('tp',x,0,z,0,.5+r()*.2,.6+r()*.25,.5+r()*.2,[1,1,1],1)};
 const garden=(bw,bl,lz)=>{const hz=l*.5+1.6;const t=r();if(t<.45)plain(0,0,hz,w+2,.9+r()*.5,.6,GREEN);else if(t<.7){plain(0,0,hz,w+2,.9,.3,r()<.5?STONE:WH);}
  else if(t<.85){for(let x=-w/2;x<=w/2;x+=1.6)plain(x,0,hz,.12,1,.12,WH);plain(0,.8,hz,w+.2,.1,.1,WH)}
  const nt=(r()*3)|0;for(let i=0;i<nt;i++)tree((r()-.5)*w*.9,-l*.5-1-r()*3)};
 switch(fam){
 case'bourg':{const fl=1+((r()*3)|0),H=fl*3.1+.6,bw=w*(.85+r()*.15),bl=l*(.75+r()*.2),perp=r()<.2,ph=1.8+(perp?bw:bl)*(.12+r()*.12);
  wall(0,0,bw,H,bl,wc,1);if(r()<.5)plain(0,0,0,bw+.15,.7,bl+.15,STONE);
  if(r()<.25&&!perp)P('h',0,H,0,0,bw,ph*.8,bl,rc,1);else gable(0,H,0,bw,ph,bl,rc,perp);
  if(fl>=2&&r()<.5)P('dm',0,H,0,0,bw,ph,bl,wc,1);chim(bw*(r()-.5)*.7,H+.4,-bl*.15,.9+r()*.4);if(r()<.4)chim(-bw*.4,H+.4,0,.9);
  if(r()<.35){const aw=bw*(.3+r()*.2),al=bl*.6;wall(bw*.5+aw*.5,-bl*.1,aw,3.2,al,wc,1);gable(bw*.5+aw*.5,3.2,-bl*.1,aw,1.4+aw*.2,al,rc,true)}
  if(r()<.3)garden(bw,bl,0);break}
 case'colombage':{const fl=2+((r()*2)|0),H=fl*3.1+.4,bw=w*(.8+r()*.2),bl=l*(.7+r()*.2),perp=r()<.5,ph=(perp?bw:bl)*(.45+r()*.2);
  plain(0,0,0,bw,.8,bl,STONE);P('w',0,.8,0,0,bw,3.1,bl,wc,.965);P('w',0,3.9,0,0,bw+.5,H-3.9+.01,bl+.5,wc,.965);gable(0,H,0,bw+.6,ph,bl+.6,rc,perp);
  if(r()<.6)P('dm',0,H,0,0,bw,ph,bl,wc,1);chim(bw*.3*(r()<.5?1:-1),H+ph*.4,0,1.1);if(r()<.4)garden(bw,bl,0);break}
 case'longere':{const H=3.4+r()*.6,bw=w*(.9+r()*.1),bl=Math.min(l*.8,7+r()*2),ph=3.6+r()*1.6;
  wall(0,0,bw,H,bl,wc,1);gable(0,H,0,bw+.4,ph,bl+.5,rc,false);chim(-bw*.46,H+ph*.3,0,1.2);chim(bw*.46,H+ph*.3,0,1.2);if(r()<.6)P('dm',0,H,0,0,bw*.7,ph,bl,wc,1);
  if(r()<.6){const aw=4+r()*3;wall(bw*.5+aw*.5,0,aw,H*.85,bl*.9,pk(F.w),1);gable(bw*.5+aw*.5,H*.85,0,aw,ph*.75,bl*.9+.3,rc,false)}garden(bw,bl,0);break}
 case'mas':{const fl=1+((r()*2)|0),H=fl*3.1+.7,bw=w*(.75+r()*.2),bl=l*(.7+r()*.2);wall(0,0,bw,H,bl,wc,1);
  if(r()<.5)P('h',0,H,0,0,bw+.6,1.3+bw*.06,bl+.6,rc,1);else gable(0,H,0,bw+.5,1.3+bl*.1,bl+.5,rc,false);chim(bw*.25,H+.3,-bl*.2,1.1);
  if(r()<.7){const aw=bw*(.35+r()*.25),side=r()<.5?1:-1,ah=H-3.1+(fl===1?3.1:0)*.0+(fl===2?0:0);const hh2=fl===2?3.4:2.8;wall(side*(bw*.5+aw*.5),-bl*.1,aw,hh2,bl*.8,pk(F.w),1);gable(side*(bw*.5+aw*.5),hh2,-bl*.1,aw+.4,1+aw*.1,bl*.8+.4,rc,false)}
  if(r()<.5)tree(-bw*.6,l*.4);garden(bw,bl,0);break}
 case'basque':{const H=2*3.1+.6,bw=w*(.85+r()*.1),bl=l*(.75+r()*.15);wall(0,0,bw,H,bl,wc,.965);gable(0,H,0,bw+.8,2+bw*.2,bl+.8,rc,true);chim(bw*.2,H+1,0,1);if(r()<.5)P('bl',0,3.6,0,0,bw*.7,1,bl+.3,C('#7a2a22'),1);garden(bw,bl,0);break}
 case'bretonne':{const fl=1+((r()*2)|0),H=fl*3.1+.6,bw=w*(.85+r()*.15),bl=l*(.7+r()*.15),ph=3.8+r()*1.2;wall(0,0,bw,H,bl,wc,1);gable(0,H,0,bw+.2,ph,bl+.4,rc,false);
  plain(-bw*.5+.3,H,0,.7,ph*.8,1.4,wc);plain(bw*.5-.3,H,0,.7,ph*.8,1.4,wc);chim(-bw*.5+.3,H+ph*.8,0,1.3);chim(bw*.5-.3,H+ph*.8,0,1.3);if(r()<.7)P('dm',0,H,0,0,bw*.6,ph,bl,WH,1);garden(bw,bl,0);break}
 case'nicois':{/* immeuble niçois : façade ocre ou rose, volets verts, balcons en fer forgé, toit de tuiles presque plat */const fl=3+((r()*3)|0),H=fl*3.15+.6,bw=w*(.92+r()*.08),bl=l*(.78+r()*.15);
  wall(0,0,bw,H,bl,wc,1);plain(0,H-.05,0,bw+.6,.35,bl+.6,C('#efe4cc'));P('h',0,H+.3,0,0,bw+.5,.9+bw*.04,bl+.5,rc,1);
  for(let f=1;f<fl;f++)if(r()<.75)P('bl',0,f*3.15+.3,0,0,bw*.92,1,bl+.35,C('#3a3d40'),1);chim(bw*.3,H+.6,0,.8);break}
 case'villaRiv':{/* villa Belle Époque : enduit pastel, corniche, tour d'angle, jardin méditerranéen */const fl=2+((r()*2)|0),H=fl*3.3+.6,bw=w*(.7+r()*.15),bl=l*(.62+r()*.15);
  wall(0,0,bw,H,bl,wc,1);plain(0,H-.1,0,bw+.5,.4,bl+.5,WH);P('h',0,H+.3,0,0,bw+.6,1.3+bw*.05,bl+.6,rc,1);
  if(r()<.45){const tx=bw*.5*(r()<.5?1:-1),tz=bl*.35;P('tu',tx,0,tz,0,3.2,H+2.2,3.2,wc,1)}
  if(r()<.6)P('bl',0,3.6,0,0,bw*.6,1,bl+.5,WH,1);for(let i=0;i<2;i++)tree((r()-.5)*w*.9,-l*.5-1.5-r()*2);plain(0,0,l*.5+1.4,w+1.5,1,.35,WH);break}
 case'savoyard':{/* ferme savoyarde : soubassement de pierre, étage en bois, grand toit très débordant, balcon courant */const H=2*3.1+.6,bw=w*(.8+r()*.12),bl=l*(.72+r()*.15);
  plain(0,0,0,bw,3.1,bl,STONE);P('w',0,3.1,0,0,bw,H-3.1,bl,wc,.965);gable(0,H,0,bw+3,2.4+bw*.2,bl+2.6,rc,true);
  P('bl',0,3.5,0,0,bw+1.6,1,bl+1.8,WOOD,1);chim(-bw*.2,H+1.6,0,1);if(r()<.5){for(let i=0;i<3;i++)plain(-bw*.5-1.2,0,-bl*.3+i*1.2,1.2,1.1,1,C('#8a6a44'))}garden(bw,bl,0);break}
 case'immAlp':{/* immeuble de bourg alpin : pierre claire, toit d'ardoise pentu, lucarnes */const fl=2+((r()*3)|0),H=fl*3.1+.6,bw=w*(.88+r()*.1),bl=l*(.75+r()*.15),ph=3+bl*.28;
  wall(0,0,bw,H,bl,wc,1);plain(0,0,0,bw+.15,.9,bl+.15,STONE);gable(0,H,0,bw+.6,ph,bl+.6,rc,false);P('dm',0,H,0,0,bw,ph,bl,WH,1);chim(bw*.35,H+ph*.5,0,1);if(fl>=3&&r()<.5)P('bl',0,3.5,0,0,bw*.8,1,bl+.3,WOOD,1);break}
 case'chalet':{const H=2*3.1+.4,bw=w*(.75+r()*.15),bl=l*(.7+r()*.15);plain(0,0,0,bw,1.2,bl,STONE);P('w',0,1.2,0,0,bw,H-1.2,bl,wc,.965);gable(0,H,0,bw+2.4,1.8+bw*.18,bl+2.2,rc,true);
  P('bl',0,3.8,0,0,bw+1,1,bl+1.4,WOOD,1);chim(bw*.25,H+1.2,-bl*.2,1);garden(bw,bl,0);break}
 case'maitre':{const fl=2+((r()*2)|0),H=fl*3.3+.8,bw=Math.min(w*.9,9+r()*4),bl=Math.min(l*.85,8+r()*3),ph=2.6+r()*1.6;wall(0,0,bw,H,bl,wc,1);plain(0,0,0,bw+.2,.9,bl+.2,STONE);plain(0,H-.35,0,bw+.4,.35,bl+.4,STONE);
  if(r()<.25){P('ms',0,H,0,0,bw,ph+.8,bl,C('#5a6068'),1);P('dm',0,H,0,0,bw,ph+.8,bl,wc,1)}else{P('h',0,H,0,0,bw+.5,ph,bl+.5,rc,1);P('dm',0,H,0,0,bw,ph,bl,wc,1)}
  chim(-bw*.32,H+ph*.5,0,1.1);chim(bw*.32,H+ph*.5,0,1.1);if(r()<.5){plain(0,0,bl*.5+1,3,.5,2,STONE);plain(0,0,bl*.5+1.8,3.6,.25,.6,STONE)}
  garden(bw,bl,0);if(r()<.6)tree(bw*.6,-bl*.6);break}
 case'meuliere':{const fl=1+((r()*2)|0),H=fl*3.1+.9,bw=w*(.7+r()*.15),bl=l*(.65+r()*.15),perp=r()<.6;plain(0,0,0,bw+.2,1,bl+.2,C('#b98d62'));wall(0,0,bw,H,bl,wc,.945);
  gable(0,H,0,bw+.6,2+(perp?bw:bl)*.3,bl+.6,rc,perp);chim(bw*.3,H+.8,-bl*.2,1);
  if(r()<.45)P('tu',bw*.42*(r()<.5?1:-1),0,bl*.35,0,3,H+1,3,wc,1);else if(r()<.6){const pw=2.6+r(),pz=bl*.5+.9;wall(bw*.2,pz,pw,2.8,1.8,wc,.945);gable(bw*.2,2.8,pz,pw+.3,1.3,2.1,rc,true)}
  garden(bw,bl,0);break}
 case'brique':{const fl=1+((r()*3)|0),H=fl*3.1+.6,bw=w*(.85+r()*.15),bl=l*(.75+r()*.2),perp=r()<.25;wall(0,0,bw,H,bl,wc,.945);gable(0,H,0,bw+.3,2+(perp?bw:bl)*.2,bl+.3,rc,perp);
  chim(bw*.4*(r()<.5?1:-1),H+.5,0,1);if(fl>=2&&r()<.4)P('dm',0,H,0,0,bw,2+bl*.2,bl,wc,1);if(r()<.3)garden(bw,bl,0);break}
 case'pav60':{const H=3.2+r()*.4+(r()<.25?3.1:0),bw=w*(.7+r()*.15),bl=l*(.6+r()*.15);plain(0,0,0,bw+.3,.6,bl+.3,C('#cfc8bb'));wall(0,0,bw,H,bl,wc,1);
  P('h',0,H,0,0,bw+.9,1.2+bw*.08,bl+.9,rc,1);chim(bw*.25,H+.4,0,.8);
  const gw=3.2,gx=(r()<.5?1:-1)*(bw*.5+gw*.5);wall(gx,bl*.05,gw,2.6,bl*.6,wc,1);plain(gx,2.6,bl*.05,gw+.3,.25,bl*.6+.3,C('#8f8a80'));garden(bw,bl,0);tree(-bw*.5,-l*.45);break}
 case'artdeco':{const fl=3+((r()*3)|0),H=fl*3.2+.8,bw=w,bl=l*(.85+r()*.1);wall(0,0,bw,H,bl,wc,.98);plain(0,H,0,bw+.3,.6,bl+.3,STONE);P('f',0,H+.6,0,0,bw*.92,1.2,bl*.9,pk(F.w),1);
  for(let k=1;k<fl;k++)if(r()<.5)P('bl',0,k*3.2+.6,0,0,bw*.5,1,bl+.6,C('#3d3f42'),1);if(r()<.4)P('tu',bw*.5-1.2,0,bl*.5-1.2,0,3,H+.4,3,wc,1);break}
 case'immeuble':{const fl=3+((r()*3)|0),H=fl*3.1+.6,ph=2.2+r()*1.2;wall(0,0,w,H,l,wc,1);plain(0,H-.3,0,w+.3,.3,l+.3,STONE);if(r()<.35){P('ms',0,H,0,0,w,3.6,l,C('#5f676e'),1);P('dm',0,H,0,0,w,3.6,l,wc,1)}else{gable(0,H,0,w+.3,ph,l+.3,rc,false);if(r()<.6)P('dm',0,H,0,0,w,ph,l,wc,1)}
  chim(w*.38,H+.8,0,1.1);chim(-w*.38,H+.8,0,1.1);if(r()<.5)P('bl',0,3.1*2+.5,0,0,w,1,l+.5,C('#3a3d40'),1);break}
 case'boutique':{const fl=2+((r()*2)|0),H=fl*3.1+.6,a=C(AWN2[(r()*AWN2.length)|0]);wall(0,0,w,H,l,wc,.98);P('aw',0,3.1,l*.02,0,w,1,l,a,1);gable(0,H,0,w+.3,2+l*.12,l+.3,rc,false);chim(w*.35,H+.6,0,1);
  if(r()<.4&&w>8)P('te',0,0,l*.5+2.8,0,1,1,1,a,1);
  const sg=r();if(typeof roundBox==='function'){const sp=(x,y,z,ww,hh,dd,col)=>P('w',x,y,z,0,ww,hh,dd,col,.5);
   if(sg<.2){sp(w*.5-.3,4.2,l*.5+.6,.25,1.4,1.4,C('#3caa4a'));sp(w*.5-.3,4.6,l*.5+.6,.3,.6,.4,C('#ffffff'));sp(w*.5-.3,4.2+.5,l*.5+.6,.3,.4,.4,C('#ffffff'))}
   else if(sg<.4){sp(0,3.95,l*.5+.45,w*.5,.7,.15,C('#f2c14e'));sp(0,4.05,l*.5+.55,1.2,.5,.12,C('#c98a4a'))}
   else if(sg<.55){sp(w*.5-.3,4,l*.5+.6,.2,.9,.9,C('#d9412b'))}}break}
 case'villa30':{const fl=1+((r()*2)|0),H=fl*3.2+.6,bw=w*(.7+r()*.15),bl=l*(.6+r()*.15),flat=r()<.6;wall(0,0,bw,H,bl,wc,1);plain(0,H,0,bw+.4,.45,bl+.4,WH);
  if(flat){plain(0,H+.45,0,bw,.8,bl,WH);if(r()<.6)P('tu',bw*.42,0,bl*.3,0,3.2,H+.4,3.2,wc,1)}else P('h',0,H,0,0,bw+.6,1.2+bw*.06,bl+.6,rc,1);
  plain(-bw*.2,0,bl*.5+.6,bw*.45,.3,1.4,STONE);plain(-bw*.2,2.9,bl*.5+.7,bw*.5,.2,1.6,WH);garden(bw,bl,0);if(r()<.7)tree(bw*.55,-bl*.55);break}
 case'flamande':{const fl=2+((r()*2)|0),H=fl*3.1+.6,bw=w*(.85+r()*.15),bl=l*(.8+r()*.15);wall(0,0,bw,H,bl,wc,.945);gable(0,H,0,bw,2.4+bw*.25,bl,rc,true);
  for(let i=0;i<3;i++){const sw=bw*(.95-i*.3);plain(0,H+i*1.05,bl*.5-.15,sw,1.05,.5,wc)}plain(0,H-.25,0,bw+.2,.25,bl+.2,WH);chim(bw*.3,H+1,-bl*.2,1);break}
 case'resid70':{const fl=4+((r()*4)|0),H=fl*2.9,bw=w*.95,bl=l*(.8+r()*.15);wall(0,0,bw,H,bl,wc,.9);P('f',0,H,0,0,bw,.5,bl,[.6,.61,.6],1);
  for(let k=2;k<fl;k+=2)P('bl',0,k*2.9,0,0,bw*.9,.8,bl+.4,C(['#c9c4b8','#8a8f94','#b56a4a','#5f8a9a'][((r()*4)|0)]),1);plain(0,0,bl*.5+2,w+2,.25,2.4,GREEN);break}
 case'grandmag':{const fl=4+((r()*2)|0),H=fl*3.4+.8,a=C(AWN2[(r()*AWN2.length)|0]);wall(0,0,w,H,l,wc,.98);P('aw',0,3.4,l*.02,0,w,1,l,a,1);plain(0,H,0,w+.4,.6,l+.4,STONE);
  P('ms',0,H+.6,0,0,w,3.6,l,C('#5f676e'),1);P('tu',w*.5-2,0,l*.5-2,0,4,H+2,4,wc,1);for(let k=1;k<fl;k++)if(r()<.5)P('bl',0,k*3.4+.6,0,0,w*.8,1,l+.5,C('#3a3d40'),1);break}}
}
// signature d'un bâtiment (pour compter les variantes différentes)
function buildingSig(seed,fam,year,w,l){const r=rng(seed),out=[];const ctx={P:(k,a,b,c,d,sx,sy,sz,col)=>k==='tr'||k==='tp'||k==='w'&&sx<.2?0:out.push(k,a.toFixed(1),b.toFixed(1),c.toFixed(1),sx.toFixed(1),sy.toFixed(1),sz.toFixed(1),col.map(v=>v.toFixed(2)).join()),wall:(lx,lz,w2,H,l2,col)=>out.push('w',lx.toFixed(1),lz.toFixed(1),w2.toFixed(1),H.toFixed(1),l2.toFixed(1),col.join()),plain:(lx,ly,lz,w2,H,l2,col)=>out.push('p',w2.toFixed(1),H.toFixed(1),col.join()),gable:(lx,ly,lz,w2,h,l2,col,perp)=>out.push('g',h.toFixed(1),col.join(),!!perp)};
 genBuilding(ctx,r,fam,year,w,l);return fam+':'+out.join('|')}

/* ---------- identité de chaque ville : toits, enduits, zone d'activités ---------- */
function townIdent(t){if(t._id)return t._id;const h=[...t.name].reduce((a,ch)=>(a*31+ch.charCodeAt(0))>>>0,7),f=i=>((h>>>(i*3))%997)/997;
 const RT=[['#5b626b','#9c4a36','#b5603f','#4a4f57','#a0522d','#6a5f58','#c06a45'],['#c4643e','#d27a4a','#b9583a','#cf8a5a','#a9503a'],['#3f4349','#59443b','#6a3f33','#4a4f57','#8a4b3a'],['#7d858c','#6b737a','#8a9096']][t.style|0]||['#5b626b'];
 const WT=['#f1e3c6','#e8d2b0','#dcd6cc','#efe0d6','#e4d9c0','#f3e9d2','#d9c7a8','#e9d9c9','#f0dcc0','#d8d2c0'];
 let ia=f(3)*6.2832;if(W.inds&&W.inds.length){let bd=2400;for(const d of W.inds){const q=Math.hypot(d.x-t.x,d.z-t.z);if(q<bd){bd=q;ia=Math.atan2(d.z-t.z,d.x-t.x)}}}
 return t._id={roof:C(RT[(h>>>4)%RT.length]),wall:C(WT[(h>>>9)%WT.length]),mr:.22+f(1)*.4,mw:.12+f(2)*.25,ind:t.tier===0||t.tier===1||(t.tier===2&&(W.gv>=6||h%3!==0)),ia,iw:W.gv>=6?(t.tier===0?.5:t.tier===1?.75:.68):t.tier===0?.42:t.tier===1?.62:.5,if0:W.gv>=6?(t.tier===0?.78:.55):t.tier===0?.82:t.tier===1?.66:.62}}
/* bâtiments d'activité : usines à sheds, entrepôts, halles, silos, cours */
function indBuilding(ctx,r,year,w,l,ID){const{P,wall,plain,gable}=ctx,BR=C(['#a5543e','#9a4b38','#b0624a','#8f4433'][(r()*4)|0]),LT=C(['#cfc6b4','#bdb4a2','#d8d0c0','#b9ad99'][(r()*4)|0]),GR=C('#8a8178'),YD=C('#a59d8e'),DK=C('#4a4a48'),RF=C(['#6a6f74','#8a4b3a','#5b626b'][(r()*3)|0]);
 const v=r(),bw=w*.96,bl=l*.92;plain(0,0,0,w+1.5,.18,l+1.5,YD);
 if(v<.34){const H=6+r()*2.5;wall(0,0,bw,H,bl,year<1930?BR:LT,.945);P('sw',0,H,0,0,bw,2.6+r(),bl,GR,1);
  if(r()<.45)P('c',bw*.38*(r()<.5?1:-1),H,-bl*.32,0,2.2,8+r()*6,2.2,[1.2,.75,.6],1);plain(0,0,bl*.5+.05,bw*.3,4,.2,DK)}
 else if(v<.62){const H=5+r()*2;wall(0,0,bw,H,bl*.95,LT,.8);gable(0,H,0,bw+.4,2+bw*.1,bl*.95+.4,RF,true);for(let i=-1;i<=1;i+=2)plain(i*bw*.22,0,bl*.475+.05,bw*.22,3.6,.15,DK)}
 else if(v<.8&&year>=1900){const H=7+r()*3;wall(0,0,bw,H,bl,C('#d8d6d0'),.9);P('f',0,H,0,0,bw,.5,bl,[.62,.63,.62],1);plain(0,H*.55,bl*.5+.05,bw*.9,1.4,.1,C('#7fa3b8'));plain(0,0,bl*.5+.05,bw*.25,4.5,.15,DK)}
 else if(r()<.35){const sw=Math.min(bw*.4,4.4);for(const s of[-1,1]){wall(s*sw*.6,-bl*.15,sw,10+r()*3,sw,LT,.8);plain(s*sw*.6,10,-bl*.15,sw+.3,.6,sw+.3,GR)}wall(0,bl*.25,bw*.9,4,bl*.35,BR,.945);gable(0,4,bl*.25,bw*.9,1.4,bl*.35,RF,false)}
 else{const H=4.5+r()*2;wall(0,0,bw,H,bl*.9,BR,.945);gable(0,H,0,bw+.4,1.6+bw*.12,bl*.9+.4,RF,false);plain(0,0,bl*.45+.05,bw*.35,3.4,.15,DK);if(r()<.2)P('c',-bw*.35,H,0,0,1.6,6,1.6,[1.2,.75,.6],1)}
 for(let i=0,n=(r()*3)|0;i<n;i++)plain((r()-.5)*w*.8,0,l*.5+.6,1.2,1.1,1.2,C('#8a6a44'))}
/* square ou cour plantée */
function cityGarden(ctx,r,w,l){const{P,plain}=ctx,GR=C(['#5f8a3e','#6a9444','#557f38'][(r()*3)|0]),PA=C('#d8ccae'),FE=C('#2f3a34');
 plain(0,0,0,w+2,.25,l+2,GR);plain(0,.02,0,w*.25,.25,l+2,PA);plain(0,0,l*.5+1,w+2,.9,.12,FE);plain(0,0,-l*.5-1,w+2,.9,.12,FE);
 for(let i=0,n=3+((r()*3)|0);i<n;i++){const x=(r()-.5)*w*.85,z=(r()-.5)*l*.85;if(Math.abs(x)<w*.15)continue;if(r()<.6)P('tr',x,0,z,r()*6,.55+r()*.2,.6+r()*.25,.55+r()*.2,[.9,1,.85],1);else P('tp',x,0,z,0,.6,.75,.6,[1,1,1],1)}
 if(r()<.5)P('te',0,0,0,0,.8,.8,.8,C('#2f6b4f'),1)}
