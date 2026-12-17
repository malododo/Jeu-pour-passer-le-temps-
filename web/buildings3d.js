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
 grandmag:{y0:1880,w:['#f1e6d2','#efe0c4','#e8dcc8','#f3e9d6'],r:['#5f676e'],code:.98},
 boutique:{y0:1800,w:['#efe3cc','#e8d4b0','#f1e6d0','#e3c9a3','#ece1cb','#f3e2c2','#d8e2e8','#f0d4c8','#e4e8d4'],r:['#4f565f','#9c4a36','#8a4b3a','#5a5f66'],code:.98}};
const AWN2=['#b03a2e','#2e6b3f','#2c4f7c','#c8892a','#7a2f4a','#3d6b6b','#d0632c','#5a4a8c'];
// familles possibles selon la région (style de la ville) et la zone
const BREG=[
 {core:['bourg','immeuble','boutique','boutique','maitre','colombage','grandmag'],inner:['bourg','maitre','meuliere','colombage','brique'],sub:['bourg','longere','meuliere','pav60','colombage','maitre'],farm:['longere']},
 {core:['mas','immeuble','boutique','bourg'],inner:['mas','bourg','maitre','meuliere'],sub:['mas','pav60','mas','bourg','basque'],farm:['mas']},
 {core:['brique','immeuble','boutique','colombage'],inner:['brique','colombage','maitre','bourg'],sub:['brique','pav60','longere','bretonne','colombage'],farm:['longere','bretonne']},
 {core:['immeuble','boutique','boutique','artdeco','maitre','grandmag'],inner:['immeuble','maitre','meuliere','artdeco'],sub:['meuliere','pav60','maitre','bourg','chalet'],farm:['longere']}];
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
 case'grandmag':{const fl=4+((r()*2)|0),H=fl*3.4+.8,a=C(AWN2[(r()*AWN2.length)|0]);wall(0,0,w,H,l,wc,.98);P('aw',0,3.4,l*.02,0,w,1,l,a,1);plain(0,H,0,w+.4,.6,l+.4,STONE);
  P('ms',0,H+.6,0,0,w,3.6,l,C('#5f676e'),1);P('tu',w*.5-2,0,l*.5-2,0,4,H+2,4,wc,1);for(let k=1;k<fl;k++)if(r()<.5)P('bl',0,k*3.4+.6,0,0,w*.8,1,l+.5,C('#3a3d40'),1);break}}
}
// signature d'un bâtiment (pour compter les variantes différentes)
function buildingSig(seed,fam,year,w,l){const r=rng(seed),out=[];const ctx={P:(k,a,b,c,d,sx,sy,sz,col)=>k==='tr'||k==='tp'||k==='w'&&sx<.2?0:out.push(k,a.toFixed(1),b.toFixed(1),c.toFixed(1),sx.toFixed(1),sy.toFixed(1),sz.toFixed(1),col.map(v=>v.toFixed(2)).join()),wall:(lx,lz,w2,H,l2,col)=>out.push('w',lx.toFixed(1),lz.toFixed(1),w2.toFixed(1),H.toFixed(1),l2.toFixed(1),col.join()),plain:(lx,ly,lz,w2,H,l2,col)=>out.push('p',w2.toFixed(1),H.toFixed(1),col.join()),gable:(lx,ly,lz,w2,h,l2,col,perp)=>out.push('g',h.toFixed(1),col.join(),!!perp)};
 genBuilding(ctx,r,fam,year,w,l);return fam+':'+out.join('|')}
