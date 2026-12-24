/* SOL ET NATURE (refonte, phase 6) — nouvelles parties (W.gv >= 7).
   1) Carte d'occupation du sol (mailles de 50 m) : région, type de terre (labours, prairies, bocage, vignes,
      lavande, oliveraies, garrigue, forêt, alpages, marais), densité de forêt.
   2) Parcellaire procédural, partagé à l'identique entre JavaScript et le shader du terrain (même hachage entier) :
      parcelles irrégulières orientées par terroir, taille et forme propres à chaque région ; les limites des terroirs
      deviennent des chemins ruraux.
   3) Arbres placés d'après cette même carte : vraies forêts, haies du bocage sur les limites des parcelles,
      oliveraies en rangs, cyprès, platanes le long des nationales, peupliers au bord des rivières. */
'use strict';
const SOL={tex:null,G:null};
(function(){
/* hachage entier identique en JavaScript et en GLSL */
function hu(a,b){let h=Math.imul(a|0,0x27d4eb2d)^Math.imul(b|0,0x165667b1);h=Math.imul(h^(h>>>15),0x85ebca6b|0);h^=h>>>13;h=Math.imul(h,0xc2b2ae35|0);h^=h>>>16;return(h>>>0)/4294967296}
function vn2(x,z){const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j,su=u*u*(3-2*u),sv=v*v*(3-2*v);const a=hu(i,j),b=hu(i+1,j),c=hu(i,j+1),d=hu(i+1,j+1);return a+(b-a)*su+(c-a)*sv+(a-b-c+d)*su*sv}
SOL.hu=hu;SOL.vn2=vn2;
/* classes d'occupation du sol */
const K={vide:0,labour:1,pre:2,bocage:3,vigne:4,lavande:5,olive:6,garrigue:7,foret:8,alpage:9,marais:10};SOL.K=K;
/* taille des parcelles (long, large) par classe ; la Provence a des lanières étroites */
SOL.PS=[[300,150],[140,90],[320,160],[190,110],[170,110],[200,150],[95,60],[115,55],[95,60]];/* parcelles par région : openfield, bocage, Champagne, Bourgogne, Morvan, Alpes, Côte d'Azur, Provence, Monaco */
/* parcelle d'un point : identifiant, distance au bord (m), distance à un chemin de terroir (m) */
SOL.parcel=function(x,z,cls,reg){const P=SOL.PS[reg]||SOL.PS[0],L=P[0],Wd=P[1];
 const wx=x+(vn2(x/310,z/310)-.5)*70,wz=z+(vn2(x/310+17,z/310+5)-.5)*70;
 const TZ=1700,ti=Math.floor(wx/TZ),tj=Math.floor(wz/TZ),ang=hu(ti,tj)*3.1416,ca=Math.cos(ang),sa=Math.sin(ang);
 const u=wx*ca+wz*sa,v=-wx*sa+wz*ca,cu=Math.floor(u/L),fu=u/L-cu,vv=v/Wd+hu(cu,77),cv=Math.floor(vv),fv=vv-cv;
 let id=hu(cu,cv*7+13),eu=Math.min(fu,1-fu)*L;if(hu(cu,cv+911)<.45){const half=fu<.5?0:1;id=hu(cu*2+half,cv*7+29);eu=Math.min(eu,Math.abs(fu-.5)*L)}
 const ev=Math.min(fv,1-fv)*Wd,fx=wx/TZ-ti,fz=wz/TZ-tj,track=Math.min(fx,1-fx,fz,1-fz)*TZ;
 // centre de la parcelle (sans la déformation) : sa culture est lue à cet endroit, toute la parcelle a la même
 const half=hu(cu,cv+911)<.45?(fu<.5?.25:.75):.5,uc=(cu+half)*L,vc=(cv+.5-hu(cu,77))*Wd,cx=uc*ca-vc*sa,cz=uc*sa+vc*ca;
 return{id,edge:Math.min(eu,ev),track,ang,u,v,cx,cz}};
/* ---------- carte d'occupation du sol ---------- */
SOL.build=function(){const g=C7.grid;if(!g)return;const CX=g.CX,CZ=g.CZ,CG=g.CG,N=CX*CZ,D=new Uint8Array(N*4),T=W.towns;
 const thr={idf:.57,nor:.63,cha:.58,rho:.57,cen:.5,pro:.56,azu:.53,alp:.47,mon:2};
 // villes : masque rapide
 const urb=new Uint8Array(N);for(const t of T){const R=t.Rs*1.08,i0=Math.max(0,Math.floor((t.x-R)/CG)),i1=Math.min(CX-1,Math.ceil((t.x+R)/CG)),j0=Math.max(0,Math.floor((t.z-R)/CG)),j1=Math.min(CZ-1,Math.ceil((t.z+R)/CG));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(Math.hypot(i*CG-t.x,j*CG-t.z)<R)urb[j*CX+i]=1}
 const inZ=(x,z,cx,cz,a,b)=>((x-cx)/a)**2+((z-cz)/b)**2<1;
 for(let j=0;j<CZ;j++)for(let i=0;i<CX;i++){const x=i*CG,z=j*CG,k=j*CX+i,h=W.h0At(x,z),rg=C7.RC[g.REG7[k]],ri=g.REG7[k],sl=W.slope(x,z),f=W.forestN(x,z);let c=K.vide;
  if(h>.5){const sea=C7.bil(g.SEA,x,z);
   if(rg==='alp'&&h>400)c=sl>.6?K.vide:K.alpage;
   else if(!urb[k]&&f>(thr[rg]??.56)+(sl>.3?-.08:0))c=K.foret;
   else if(sea<120&&h<2.3)c=K.vide;
   else if(rg==='pro'&&inZ(x,z,10000,19050,1500,800)&&h<4)c=K.marais;/* Camargue */
   else if(rg==='pro'&&(inZ(x,z,17000,15400,1500,950)||inZ(x,z,14400,16300,1300,600)||inZ(x,z,14000,17000,1600,500)))c=sl>.25?K.garrigue:K.lavande;
   else if((rg==='cha'&&(inZ(x,z,20100,4050,1700,700)||inZ(x,z,19950,5300,700,1100)))||(rg==='rho'&&(inZ(x,z,15300,11050,700,1900)||inZ(x,z,13000,12400,900,1200)))||(rg==='pro'&&(inZ(x,z,12500,16400,1000,700)||inZ(x,z,13200,18900,900,500))))c=sl>.35?K.garrigue:K.vigne;
   else if((rg==='azu'||rg==='mon'||rg==='pro')&&sea<4200&&sl<.3&&sea>150)c=K.olive;
   else if(rg==='pro'||rg==='azu'||rg==='mon')c=sl>.22?K.garrigue:K.labour;
   else if(rg==='nor')c=sl>.25?K.pre:(vn2(x/900,z/900)<.78?K.bocage:K.labour);
   else if(rg==='cen')c=sl>.25?K.pre:(vn2(x/800,z/800)<.6?K.bocage:K.pre);
   else if(rg==='alp')c=sl>.45?K.vide:K.pre;
   else c=sl>.2?K.pre:K.labour
   /* entre les rues d'une ville : des prés et des jardins, jamais un champ de blé */if(urb[k]&&(c===K.labour||c===K.bocage||c===K.vigne||c===K.lavande))c=K.pre}
  D[k*4]=ri*25;D[k*4+1]=c*20;D[k*4+2]=c===K.foret?255:0;/* sable : seulement au bord de la mer et des rivières */{const ss=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)};D[k*4+3]=Math.round(255*Math.max(1-ss(90,280,C7.bil(g.SEA,x,z)),1-ss(12,60,C7.bil(g.RVD,x,z)-g.RVH[k])))}}
 /* masque de forêt adouci (contours arrondis au lieu de marches de 50 m) */{const B=new Uint8Array(N);for(let p=0;p<2;p++){for(let j=1;j<CZ-1;j++)for(let i=1;i<CX-1;i++){const k=j*CX+i;let s2=0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)s2+=D[((j+b)*CX+i+a)*4+2];B[k]=s2/9}for(let k=0;k<N;k++)D[k*4+2]=B[k]}}
 SOL.G={D,CX,CZ,CG};if(E.solTex)E.solTex(D,CX,CZ);return D};
SOL.at=(x,z)=>{const G=SOL.G;if(!G)return{c:0,r:0};const i=Math.max(0,Math.min(G.CX-1,Math.round(x/G.CG))),j=Math.max(0,Math.min(G.CZ-1,Math.round(z/G.CG))),k=(j*G.CX+i)*4;return{r:Math.round(G.D[k]/25),c:Math.round(G.D[k+1]/20),f:G.D[k+2]/255}};
/* culture d'une parcelle selon sa classe et sa région (le shader fait le même choix) */
SOL.crop=function(cls,reg,id){if(cls===K.vigne)return id<.82?'vigne':'ble';if(cls===K.lavande)return id<.62?'lavande':id<.82?'ble':'friche';if(cls===K.olive)return id<.6?'olive':id<.75?'vigne':'friche';
 if(cls===K.bocage)return id<.72?'pre':id<.86?'verger':'ble';if(cls===K.labour&&reg===7)return id<.3?'vigne':id<.5?'ble':id<.62?'lavande':id<.78?'olive':'friche';return cls===K.labour?(id<.35?'ble':id<.5?'orge':id<.62?'colza':id<.76?'betterave':id<.88?'labour':'pre'):'pre'};
})();

/* ---------- placement des arbres d'après la carte d'occupation du sol ---------- */
{const _ptr=W.placeTrees;W.placeTrees=function(r){if(!C7.on())return _ptr.call(this,r);
 SOL.build();this.trees=[];const tw=this.towns,MW=WD.MW,MD=WD.MD,K=SOL.K;
 /* villes, industries et monuments rangés par cases de 400 m : on ne teste que ceux du coin */
 const CB=400,BW=Math.ceil(MW/CB)+1,BH=Math.ceil(MD/CB)+1,BK=new Array(BW*BH);const ranger=(x,z,R,q)=>{for(let j=Math.max(0,Math.floor((z-R)/CB));j<=Math.min(BH-1,Math.floor((z+R)/CB));j++)for(let i=Math.max(0,Math.floor((x-R)/CB));i<=Math.min(BW-1,Math.floor((x+R)/CB));i++)(BK[j*BW+i]=BK[j*BW+i]||[]).push(q)};
 for(const t of tw){const R=t.Rs*1.15+12;ranger(t.x,t.z,R,[t.x,t.z,R,1])}for(const d of this.inds)ranger(d.x,d.z,75,[d.x,d.z,75,0]);for(const m of this.marks)ranger(m.x,m.z,40,[m.x,m.z,40,0]);if(typeof HAM17!=='undefined'&&HAM17.P)for(let i=0;i<HAM17.P.length;i+=5)if(HAM17.P[i+4]<1901){const x=HAM17.P[i],z=HAM17.P[i+1];ranger(x,z,11,[x,z,11,1])}
 const pris=(px,pz)=>{const L=BK[Math.floor(pz/CB)*BW+Math.floor(px/CB)];if(!L)return false;for(let i=0;i<L.length;i++){const q=L[i],dx=q[0]-px,dz=q[1]-pz;if(q[3]?dx*dx+dz*dz<q[2]*q[2]:Math.abs(dx)<q[2]&&Math.abs(dz)<q[2])return true}return false};
 const busy=(px,pz,rr=7)=>pris(px,pz)||RD.near(px,pz,rr)||(typeof PONT!=='undefined'&&PONT.deckAt(px,pz)!=null);
 const add=(x,z,s,t,extra)=>{const o={x,z,s,t,c:r(),ok:true};this.trees.push(extra?Object.assign(o,extra):o)};
 const TS=(navigator.deviceMemory&&navigator.deviceMemory<=4)?30:25;
 // forêts : massifs denses, lisières plus claires, clairières ; essences selon la région et l'altitude
 const ncl=mkNoise(this.seed+41);
 for(let z=8;z<MD-8;z+=TS)for(let x=8;x<MW-8;x+=TS){const px=x+(r()-.5)*(TS-3),pz=z+(r()-.5)*(TS-3),s=SOL.at(px,pz);if(s.c!==K.foret)continue;const h=this.h0At(px,pz);if(h<1.2)continue;
  if(ncl(px/260,pz/260)>.74&&r()<.9)continue;if(r()>.86)continue;if(busy(px,pz))continue;const rg=C7.RC[s.r],q=r();let ty;
  if(rg==='alp')ty=h>220?1:(q<.55?1:0);else if(rg==='pro'||rg==='azu'||rg==='mon')ty=q<.5?3:q<.62?6:0;else if(rg==='cen')ty=h>120?(q<.6?1:0):(q<.2?1:0);else ty=q<.08?1:q<.14?2:0;
  add(px,pz,.85+r()*.65,ty)}
 // parcelles : haies du bocage, oliveraies, vergers, cyprès en bordure en Provence
 const S9=14;for(let z=6;z<MD-6;z+=S9)for(let x=6;x<MW-6;x+=S9){const s=SOL.at(x,z);if(s.c!==K.bocage&&s.c!==K.olive&&s.c!==K.labour&&s.c!==K.lavande&&s.c!==K.vigne&&s.c!==K.pre)continue;
  const p=SOL.parcel(x,z,s.c,s.r),sc=SOL.at(p.cx,p.cz),crop=SOL.crop(sc.c,s.r,p.id);if(sc.c===K.foret||sc.c===K.vide)continue;
  if(sc.c===K.bocage&&p.edge<4.2&&p.track>6){if(r()<.45&&!busy(x,z,6))add(x+(r()-.5)*2,z+(r()-.5)*2,.62+r()*.45,0,{hd:1});continue}
  if(crop==='olive'&&p.edge>5){/* rangs d'oliviers : grille de 9 m dans la parcelle */if(!busy(x,z,5)&&r()<.85)add(x+(r()-.5)*1.2,z+(r()-.5)*1.2,.85+r()*.4,5);continue}
  if(crop==='verger'&&p.edge>4){if(!busy(x,z,5)&&r()<.8)add(x,z,.55+r()*.2,0,{verger:1});continue}
  if((s.r===7||s.r===6)&&p.edge<2.6&&p.track>6&&r()<.08&&!busy(x,z,5))add(x,z,.9+r()*.4,6)}
 // platanes le long des nationales (hors ville), peupliers au bord des rivières du nord
 for(const e of RD.edges){if(e.dead||e.kind!=='route'||e.rank!==1)continue;let acc=0;for(let i=1;i<e.pts.length;i++){const a=e.pts[i-1],b=e.pts[i],L=Math.hypot(b.x-a.x,b.z-a.z)||1;acc+=L;if(acc<14)continue;acc=0;const nx=-(b.z-a.z)/L,nz=(b.x-a.x)/L;
  for(const sd of[1,-1]){const x=b.x+nx*sd*7.5,z=b.z+nz*sd*7.5;if(tw.some(t=>Math.hypot(t.x-x,t.z-z)<t.Rs*1.05))continue;if(this.h0At(x,z)<1||RD.near(x,z,4.5))continue;add(x,z,1.05+r()*.2,0,{av:1,e:e.id})}}}
 if(C7.rv)for(const rv of C7.rv){if(['Seine','Marne','Oise','Orne','Saône','Vesle'].indexOf(rv.n)<0)continue;const P=rv.P;for(let i=1;i<P.length;i+=1){const a=P[i-1],b=P[i],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L;
  for(const sd of[1,-1]){if(r()<.55)continue;const o=a[2]+16+r()*10,x=a[0]+nx*sd*o,z=a[1]+nz*sd*o;if(this.h0At(x,z)<1.5||busy(x,z,6))continue;add(x,z,.9+r()*.3,2)}}}
 townTrees(r);
 SOL.trees={n:this.trees.length}}}

/* olivier (tronc noueux, houppier gris-vert en boules) et cyprès (fuseau sombre), style dessiné arrondi */
{const _bm=buildModels;buildModels=function(){_bm();const TR=C('#7a6450');
 let g=new Geo();g.cyl(null,0,0,0,.34,.24,1.5,7,TR);g.cyl(M4.trs(.1,1.4,0,.5,1,1,1),0,0,0,.22,.16,1,6,TR);g.cyl(M4.trs(-.15,1.35,.1,2.3,1,1,1),0,0,0,.2,.14,.9,6,TR);
 for(const[x,y,z,r]of[[0,2.6,0,1.55],[1.05,2.25,.35,1.05],[-.95,2.35,-.25,1.1],[.25,2.3,-1,1],[-.3,3.15,.55,.95]])g.ball(new Float32Array([1,0,0,0,0,.78,0,0,0,0,1,0,x,y,z,1]),0,0,0,r,[.5,.58,.42,1],9);
 MOD.treeOli=E.mesh(g);
 g=new Geo();g.cyl(null,0,0,0,.18,.14,.9,6,TR);g.ball(new Float32Array([1.15,0,0,0,0,5.2,0,0,0,0,1.15,0,0,5.2,0,1]),0,0,0,1,[.18,.33,.2,1],10);g.ball(new Float32Array([.8,0,0,0,0,2,0,0,0,0,.8,0,.05,9.6,0,1]),0,0,0,1,[.2,.36,.22,1],8);
 MOD.treeCyp=E.mesh(g)}}
