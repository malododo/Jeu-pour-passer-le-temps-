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
  roundBox(g,0,-.12,0,62,.5,40,.3,TR);for(let k=0;k<8;k++)roundBox(g,-24.5+k*7,.36,0,7,.14,28,.02,k%2?GR:G2);
  for(const s of[-1,1]){roundBox(g,0,.5,s*14,56,.03,.25,.01,WH);roundBox(g,s*28,.5,0,.25,.03,28,.01,WH);roundBox(g,s*25,1.2,0,.2,2.4,7,.05,WH)}
  roundBox(g,0,.51,0,.25,.03,28,.01,WH);g.cyl(null,0,.5,0,4,4,.03,24,WH);g.cyl(null,0,.51,0,3.7,3.7,.03,24,GR);
  for(let k=0;k<4;k++)roundBox(g,0,k*1.1,-19-k*1.3,44,1.1,1.4,.1,ST);for(let x=-21;x<=21;x+=7)g.cyl(null,x,0,-23.4,.15,.15,7.6,8,DK);roundBox(g,0,7.5,-21.5,46,.4,6,.2,RF);
  for(const[x,z]of[[-31,-20],[31,-20],[-31,20],[31,20]]){g.cyl(null,x,0,z,.2,.2,14,8,DK);roundBox(g,x,14,z,2.4,1.4,.5,.2,C('#fff2b3'))}
  return liftG(g,.3)},
 station_service(){const g=new Geo(),WH=C('#fbf8f0'),RD2=C('#d9412b'),YE=C('#f2c14e'),DK=C('#2b2f36'),AS=C('#6f737b'),GL=C('#8fd0f5'),BL=C('#2f6fb5');
  roundBox(g,0,-.1,0,30,.3,22,.3,AS);for(let i=-1;i<=1;i+=2)roundBox(g,i*4,.15,4,.25,.02,9,.01,WH);
  // auvent sur deux piliers, pompes
  for(const x of[-6,6])roundBox(g,x,0,4,.6,5,.6,.15,WH);roundBox(g,0,5,4,16,.9,9,.35,WH);roundBox(g,0,5.3,4,16.2,.5,9.2,.2,RD2);
  for(const x of[-3,3]){roundBox(g,x,0,4,1.3,.3,2.4,.15,C('#cfc6b4'));roundBox(g,x,.3,4,.8,1.8,.6,.25,RD2);roundBox(g,x,1.5,4.32,.5,.4,.05,.1,WH)}
  // boutique et enseigne
  roundBox(g,0,0,-6,12,3.6,6,.4,WH);roundBox(g,0,3.6,-6,12.4,.5,6.4,.2,RD2);roundBox(g,0,.3,-2.95,8,2.4,.1,.1,GL);
  g.cyl(null,12,0,8,.18,.18,7,8,DK);g.cyl(new Float32Array([1,0,0,0,0,0,1,0,0,-1,0,0,12,7.4,8,1]),0,0,0,1.4,1.4,.3,20,YE);g.cyl(new Float32Array([1,0,0,0,0,0,1,0,0,-1,0,0,12,7.4,8.18,1]),0,0,0,1,1,.06,20,RD2);
  return liftG(g,.3)},
 centre_co(){const g=new Geo(),WH=C('#f1ede4'),BD=[C('#2f6fb5'),C('#d9412b'),C('#f2c14e')],AS=C('#6f737b'),GL=C('#8fd0f5'),DK=C('#2b2f36'),GR=C('#5e8c3e');
  roundBox(g,0,-.1,0,96,.3,70,.4,AS);
  // grand bâtiment plat, bandeau coloré, entrée vitrée
  roundBox(g,0,0,-18,80,9,30,.6,WH);roundBox(g,0,7,-2.9,80.4,1.6,.4,.2,BD[0]);roundBox(g,0,0,-2.85,22,5.5,.3,.2,GL);roundBox(g,0,5.5,-1.5,24,.5,3.5,.2,BD[1]);
  roundBox(g,-28,9,-20,10,1.4,8,.4,C('#b9bdc2'));roundBox(g,25,9,-22,7,1.2,6,.4,C('#b9bdc2'));
  // parking : lignes, voitures colorées, arbres
  const CC=[C('#c0392b'),C('#2f6fb5'),C('#f2c14e'),C('#ecf0f1'),C('#2e6b4f'),C('#8e5ea2'),C('#e67e22'),C('#34495e')];let k=0;
  for(const z of[10,24])for(let x=-40;x<=40;x+=4){roundBox(g,x-2,.12,z,.15,.02,5.5,.01,WH);if(((x*7+z*3)&7)<5){const c=CC[(k++)%CC.length];roundBox(g,x,.1,z,2.1,1.1,4.2,.45,c);roundBox(g,x,1,z+.2,1.8,.7,2.2,.3,C('#a9dcf5'))}}
  for(let x=-44;x<=44;x+=11){g.cyl(null,x,0,32,.25,.2,2,5,C('#7a5535'));g.ball(null,x,3.4,32,2.2,GR,6)}
  g.cyl(null,44,0,-2,.4,.4,12,8,DK);roundBox(g,44,10,-2,6,4,1,.5,BD[1]);roundBox(g,44,10.3,-1.45,4.4,2.6,.1,.3,WH);
  return liftG(g,.3)},
 port(){const g=new Geo(),ST=C('#cfc6b4'),S2=C('#b9b09c'),WD2=C('#8a6a44'),WH=C('#fbf8f0'),RD2=C('#d9412b'),BL=C('#2f5d9c'),GR=C('#4a6b3a'),DK=C('#2b2f36'),RF=C('#8a4b3a');
  // quai le long du rivage (x) et jetée vers le large (-z)
  roundBox(g,0,-2.2,4,54,3,10,.4,ST);roundBox(g,0,.75,-.9,54,.25,.4,.1,S2);roundBox(g,-8,-2.2,-16,7,3,32,.4,ST);g.cyl(null,-8,.8,-31,1.1,1.1,5,12,WH);g.cyl(null,-8,5.8,-31,1.2,1.2,.8,12,RD2);
  for(let x=-24;x<=24;x+=6)g.cyl(null,x,.8,-.6,.25,.3,.6,8,DK);
  // bateaux de pêche colorés
  const boat=(x,z,a,c)=>{const m=M4.trs(x,-.6,z,a,1,1,1);roundBox(g,0,0,0,1,1,1,0,c);};
  for(const[x,z,c]of[[4,-6,BL],[11,-7,RD2],[18,-5.5,C('#2e6b4f')],[-16,-9,C('#c98a1e')],[-1,-12,BL]]){roundBox(g,x,-1,z,6,1.4,2.2,.9,c);roundBox(g,x,.3,z,5.4,.2,1.8,.3,WD2);roundBox(g,x-1,.4,z,1.8,1.3,1.4,.4,WH);g.cyl(null,x+1.2,.4,z,.08,.08,4.2,6,WD2)}
  // entrepôts et grue
  for(const x of[-18,0,16]){roundBox(g,x,0,8,11,5,6,.5,x===0?C('#b4553d'):C('#d8cbb0'));if(window.TOON_ROOF)addGeo(g,window.TOON_ROOF,x,5,8,11.4,2.2,6.4,0,RF)}
  roundBox(g,24,0,2,1.6,.6,1.6,.2,DK);g.cyl(null,24,.6,2,.25,.25,9,8,C('#c98a1e'));roundBox(g,21,9.4,1,8,.5,.6,.2,C('#c98a1e'));g.cyl(null,18,0,1,.04,.04,9.4,4,DK);
  for(let i=0;i<4;i++)roundBox(g,-24+i*2.4,.9,1.5,2,1.6,2,.2,[C('#8a6a44'),BL,RD2,C('#2e6b4f')][i]);
  return liftG(g,.3)},
 plage(){const g=new Geo(),SA=C('#f2dfae'),WH=C('#fbf8f0'),cols=[C('#d9412b'),C('#2f6fb5'),C('#f2c14e'),C('#2e6b4f')],WD2=C('#b97a45');
  roundBox(g,0,-.3,0,60,.45,16,.4,SA);roundBox(g,0,-.1,7.5,60,.6,2,.3,C('#d8ccae'));
  for(let i=0;i<10;i++){const x=-26+i*5.8;roundBox(g,x,0,4.5,2.2,2.2,2,.4,i%2?WH:cols[i%4]);for(let k=0;k<3;k++)roundBox(g,x-.75+k*.75,.1,3.44,.6,1.9,.05,.05,k%2?WH:cols[i%4])}
  for(let i=0;i<9;i++){const x=-24+i*6+((i*7)%3),z=-2-((i*5)%4);g.cyl(null,x,0,z,.06,.06,2.4,6,WD2);g.cyl(null,x,2.2,z,1.5,0,.6,12,cols[i%4]);roundBox(g,x+1,.0,z+.6,1.6,.15,.8,.1,WH)}
  return liftG(g,.25)},
 jardins(){const g=new Geo(),SO=C('#8a6a44'),S2=C('#7a5a3a'),GR=C('#6f9a46'),G2=C('#93b55a'),PA=C('#d8ccae'),FE=C('#e8e0cc'),CB=[C('#b97a45'),C('#5b8a9a'),C('#c9a227'),C('#8a4b3a')];
  roundBox(g,0,-.1,0,26,.45,22,.2,PA);let k=0;
  for(let x=-9.5;x<=9.5;x+=6.3)for(const z of[-5.5,5.5]){roundBox(g,x,0,z,5.6,.2,9,.15,k%2?SO:S2);for(let r=-3.6;r<=3.6;r+=1.2)roundBox(g,x,.2,z+r,4.8,.25,.45,.1,(k+r*2)%3<1?G2:GR);
   roundBox(g,x+2,0,z-4.2,1.6,1.8,1.4,.2,CB[k%4]);k++}
  for(const s of[-1,1]){roundBox(g,0,0,s*11,26,.9,.12,.03,FE);roundBox(g,s*13,0,0,.12,.9,22,.03,FE)}
  return liftG(g,.3)}});
{const _bm=buildModels;buildModels=function(){_bm();for(const t of['cimetiere','stade','jardins','port','plage','station_service','centre_co'])lazyMark(t)}}
{const _pm=W.placeMarks;W.placeMarks=function(r){_pm.call(this,r);const W2=this;
 const add=(t,type,x,z,ry,name,rad,y0)=>{W2.marks.push({type,x,z,ry,town:t.name,name,y0:y0||0});/* une plage garde la pente naturelle du rivage */if(type!=='plage'||!(W.gv>=7))W2.flatten(x,z,rad,W2.h0At(x,z));t.slots.forEach((s,k)=>{if(Math.hypot(s.x-x,s.z-z)<rad+Math.max(s.w,s.l)*.45)t.blocked.add(k)})};
 const edge=t=>{const n=Math.max(1,townCount(t)),fs=t.slots.slice(0,n).map(s=>s.f).sort((a,b)=>a-b);return Math.max(.3,fs[Math.floor(fs.length*.85)]||.5)};
 const pick=(t,f0,f1,clear)=>{const fe=edge(t);for(let k=0;k<90;k++){const a=r()*6.2832,d=t.Rs*fe*(f0+r()*(f1-f0))+clear,x=t.x+Math.cos(a)*d,z=t.z+Math.sin(a)*d;
   if(x<90||z<90||x>WD.MW-90||z>WD.MD-90)continue;if(RD.near(x,z,clear+4)||!RD.near(x,z,clear+45))continue;if(W2.marks.some(m=>Math.hypot(m.x-x,m.z-z)<clear+34))continue;if(W2.inds&&W2.inds.some(q=>Math.hypot(q.x-x,q.z-z)<clear+80))continue;
   let hmin=1e9,hmax=-1e9;for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1],[0,0]]){const h=W2.h0At(x+u*clear,z+v*clear);hmin=Math.min(hmin,h);hmax=Math.max(hmax,h)}if(hmin<1.5||hmax-hmin>4)continue;
   return{x,z,ry:-a+Math.PI/2}}return null};
 // rivage : un point de terre basse avec la mer devant ; orientation : -z local vers le large
 // au bord d'une route qui sort de la ville, façade tournée vers la route
 const roadside=(t,off,clear,f0,f1)=>{const fe=edge(t),C2=[];for(const e of RD.edges){if(e.dead||e.cut||(e.kind!=='route'&&!e.av))continue;
   for(let i=1;i<e.pts.length;i++){const a=e.pts[i-1],b=e.pts[i],d=Math.hypot(b.x-t.x,b.z-t.z)/(t.Rs*fe);if(d<f0||d>f1)continue;const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1;
    for(const sd of[1,-1]){const nx=-dz/l*sd,nz=dx/l*sd,x=b.x+nx*off,z=b.z+nz*off;if(x<90||z<90||x>WD.MW-90||z>WD.MD-90)continue;if(RD.near(x,z,off-5))continue;if(W2.marks.some(m=>Math.hypot(m.x-x,m.z-z)<clear+34))continue;if(W2.inds&&W2.inds.some(q=>Math.hypot(q.x-x,q.z-z)<clear+80))continue;
     let hmin=1e9,hmax=-1e9;for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1],[0,0]]){const h=W2.h0At(x+u*clear,z+v*clear);hmin=Math.min(hmin,h);hmax=Math.max(hmax,h)}if(hmin<1.5||hmax-hmin>3.5)continue;C2.push({x,z,ry:Math.atan2(-nx,-nz)})}}}
   return C2.length?C2[(r()*C2.length)|0]:null};
 const blk=(t,c,R)=>t.slots.forEach((s,k)=>{if(Math.hypot(s.x-c.x,s.z-c.z)<R+Math.max(s.w,s.l)*.45)t.blocked.add(k)});
 const coastSpot=(t,avoid)=>{let best=null;for(let a=0;a<48;a++){const th=a/48*6.2832;for(let d=t.Rs*.4;d<t.Rs*1.15+160;d+=12){const x=t.x+Math.cos(th)*d,z=t.z+Math.sin(th)*d;if(x<60||z<60||x>WD.MW-60||z>WD.MD-60)break;
   if(W2.h0At(x,z)<0){/* vraie étendue d'eau devant (mer ou large estuaire), pas une rivière étroite */let open=true;const cx=Math.cos(th),cz=Math.sin(th);for(let q=10;q<=60&&open;q+=10){if(W2.h0At(x+cx*q,z+cz*q)>=-.5)open=false;else if(q>=30)for(const lat of[-32,32])if(W2.h0At(x+cx*q-cz*lat,z+cz*q+cx*lat)>=-.5)open=false}if(!open)break;
    const bx=t.x+Math.cos(th)*(d-14),bz=t.z+Math.sin(th)*(d-14);const h=W2.h0At(bx,bz);if(h>.6&&h<4&&!RD.near(bx,bz,22)&&!(avoid&&Math.hypot(avoid.x-bx,avoid.z-bz)<120)&&!W2.marks.some(m=>Math.hypot(m.x-bx,m.z-bz)<50)){const sc=d;if(!best||sc<best.sc)best={sc,x:bx,z:bz,ry:-th-Math.PI/2}}break}}}return best};
 for(const t of this.towns){if(!t.slots||!t.slots.length)continue;
  if(t.tier<=2||r()<.5){const s=pick(t,.85,1.15,20);if(s)add(t,'cimetiere',s.x,s.z,s.ry,'Cimetière '+deN(t.name),17)}
  if(t.tier<=1){const s=pick(t,.9,1.2,34)||pick(t,1,1.6,32);if(s)add(t,'stade',s.x,s.z,s.ry,'Stade '+deN(t.name),31,1920)}
  if(t.coast){const c=t.portP||coastSpot(t);if(c){add(t,W.gv>=7&&t.name==='Le Havre'?'port_havre':W.gv>=7&&t.name==='La Ciotat'?'chantier_naval':'port',c.x,c.z,c.ry,t.name==='La Ciotat'&&W.gv>=7?'Chantier naval de La Ciotat':'Port de '+t.name,10);blk(t,c,36);const b=coastSpot(t,c);if(b){add(t,'plage',b.x,b.z,b.ry,'Plage de '+t.name,10,W.gv>=7?1880:1920);blk(t,b,34)}}}
  if(t.tier<=2){const s=roadside(t,19,14,1.0,1.35)||pick(t,.9,1.2,14);if(s)add(t,'station_service',s.x,s.z,s.ry,'Station-service '+deN(t.name),16,1925)}
  if(t.tier<=1){const s=roadside(t,48,44,1.05,1.5)||pick(t,1,1.35,50);if(s)add(t,'centre_co',s.x,s.z,s.ry,'Centre commercial '+deN(t.name),52,1968)}
  if(t.tier<=2&&t.tier>0&&r()<.7){const s=pick(t,.85,1.2,16);if(s)add(t,'jardins',s.x,s.z,s.ry,'Jardins ouvriers '+deN(t.name),14,1900)}}
 if(W.gv>=6)linkMarks(this)}}
/* chaque lieu est desservi : la rue la plus proche reste toujours tracée, et une allée le relie si besoin */
function linkMarks(W2){const RAD={centre_co:52,stade:31,cimetiere:17,station_service:16,jardins:14,port:12,plage:12,ecole:14,mairie:12,eglise:12,cathedrale:30,chateau:30,halle:12,marche:12,theatre:12,poste:10};
 /* rues rangées par cases de 900 m (selon leur premier point) : on ne cherche que dans les 9 cases voisines */
 const CB=900,BK=new Map(),bkey=(i,j)=>i*4096+j;for(const e of RD.edges){if(e.dead||e.cut||!e.pts||!e.pts.length)continue;const p0=e.pts[0],k=bkey(Math.floor(p0.x/CB),Math.floor(p0.z/CB));let L=BK.get(k);if(!L)BK.set(k,L=[]);L.push(e)}
 const nearE=(x,z)=>{const i=Math.floor(x/CB),j=Math.floor(z/CB),out=[];for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L=BK.get(bkey(i+a,j+b));if(L)for(const e of L)out.push(e)}return out};
 const TBY=new Map(W2.towns.map(o=>[o.name,o]));
 for(const m of W2.marks){const t=TBY.get(m.town);if(!t||m.type==='notredame'||m.type==='tour_fer')continue;const R=RAD[m.type]||12;
  let best=null,bd=1e9;for(const e of nearE(m.x,m.z)){if(e.dead||e.cut)continue;const p0=e.pts[0];if(Math.abs(p0.x-m.x)>900||Math.abs(p0.z-m.z)>900)continue;/* rue trop courte pour arriver plus près que la meilleure */if(e.len>0&&Math.hypot(p0.x-m.x,p0.z-m.z)-e.len-1>bd)continue;
   const EP=e.pts;for(let i=1;i<EP.length-1;i++){const q=EP[i],dx=q.x-m.x;if(dx>bd||dx<-bd)continue;const dz=q.z-m.z,d=Math.sqrt(dx*dx+dz*dz);if(d<bd){bd=d;if(best){best.e=e;best.i=i}else best={e,i}}}}
  if(!best||bd>R+90)continue;best.e.keep=true;if(m.type==='cimetiere'&&W2.gv>=7){/* la grille s'ouvre du côté de la rue */const q=best.e.pts[best.i];m.ry=Math.atan2(q.x-m.x,q.z-m.z)}
  if(bd>R+14&&best.e.kind!=='route'){/* allée d'accès jusqu'au bord du lieu */const q=best.e.pts[best.i],dx=m.x-q.x,dz=m.z-q.z,L=Math.hypot(dx,dz)||1,ex=m.x-dx/L*(R+2),ez=m.z-dz/L*(R+2),len=Math.hypot(ex-q.x,ez-q.z);if(len<8)continue;
   const pts=[];for(let s=0;s<=len;s+=8)pts.push({x:q.x+dx/L*s,z:q.z+dz/L*s});pts.push({x:ex,z:ez});
   if(pts.some((p,k)=>k>1&&W2.h0At(p.x,p.z)<1))continue;
   const N=rdSplit(best.e,best.i);N.town=t;if(t.rn)t.rn.set('m'+N.id,N);const B=rdNode(ex,ez);B.town=t;if(t.rn)t.rn.set('m'+B.id,B);const e=rdEdge(N,B,pts,'rue');e.user=false;e.keep=true;
   for(const x of RD.edges)if(!x.dead&&x.a===N.id||!x.dead&&x.b===N.id)x.keep=true;
   t.slots.forEach((s,k)=>{for(const p of pts)if(Math.hypot(s.x-p.x,s.z-p.z)<Math.max(s.w,s.l)*.6+5){t.blocked.add(k);break}})}}
 for(const t of W2.towns)for(const q of t.parks||[]){/* jardins publics : les rues qui les bordent restent tracées */for(const e of nearE(q.x,q.z)){if(e.dead||e.kind!=='rue')continue;if(e.pts.some(p=>Math.abs(Math.hypot(p.x-q.x,p.z-q.z)-q.r)<28))e.keep=true}}
 RD.mkGrid()}
