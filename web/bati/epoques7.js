/* ÉPOQUES DES BÂTIMENTS (refonte, phase 7) : un même immeuble vieillit avec la rue.
   0 = 1900 · 1 = 1930 (Art déco, marquises) · 2 = 1960 (néons, antennes, volets roulants, garages) · 3 = 1990 (Velux, paraboles, menuiseries blanches).
   Ce sont de vraies pièces en plus ou en moins, pas de simples couleurs. */
'use strict';
const EPO={};
(function(){
const K=KIT,col=(h,t=0)=>C(h,t),DEV=[null,['#1f3b4d','#7a1f2b','#2c4a3a','#3a2f4d'],['#c8452f','#2f6f8f','#d99a2b','#3f7d58'],['#2b3440','#a8322d','#2f5d8a','#4a7a3a']];
/* chaque bâtiment change à sa propre date (étalée sur 14 ans) : une rue mélange toujours deux époques */
EPO.de=(y,h)=>{const q=y-h*14;return q<1922?0:q<1950?1:q<1978?2:3};
EPO.regler=function(p,ep,v,ty){p.ep=ep;p.ev=v;if(!ep||ty[3][0]>=1955)return p;const shop=p.rdc==='boutique';p.maison=!shop&&!p.mitoyen&&p.F.length<=3&&p.w<=14;
 if(shop){p.devanture=DEV[ep][(v*7+p.w)%4];if(ep===1)p.store=['#c9a13b','#7a1f2b','#1f5a5a','#8a4a2a'][v];if(ep===2)p.store=v&1?null:['#d9622b','#2f7f9f','#c8452f','#3f7d58'][v];if(ep===3)p.store=v&2?['#2b3440','#a8322d','#2f5d8a','#4a7a3a'][v]:null}
 if(ep>=2){p.bois=0;if(p.maison&&(v&1)&&p.w>=8)p.rdc='garage'}
 if(ep===2&&!p.colomb&&(v===1||v===2)&&p.volet){p.volet=null;p.roulant='#e9e3d4'}
 if(ep===3){p.me='#ffffff';if(!p.colomb&&(v===0||v===2)&&p.volet){p.volet=null;p.roulant='#f4f4f2'}}return p};
/* pièces de façade (posées avant que le volume soit arrondi) */
EPO.facade=function(g,p,q){const{Fa,items,FL,w,H}=q,ep=p.ep,v=p.ev;if(!ep)return;const L=KIT.lite;
 if(p.roulant)for(const it of items)if(it.k==='fen'){const[u0,v0,u1,v1]=it.h,c=col(p.roulant),bas=((it.h[0]*7+it.h[1]*3|0)+v)%4;K.fb(g,Fa,u0-.05,u1+.05,v1-.05,v1+.2,0,.1,c);if(!L&&bas<2){const y=v1-(v1-v0)*(bas?.45:.2);K.fb(g,Fa,u0,u1,y,v1,-.1,-.04,c)}}
 const vit=items.filter(i=>i.k==='vitrine'),pt=items.find(i=>i.k==='porte'&&!i.cochere);
 if(vit.length){const a=vit[0].h,b=vit[vit.length-1].h,y=Math.min(FL[0]-.1,a[3]+.05),m=(a[0]+b[2])/2;
  if(ep===1){/* bandeau Art déco à gradins, lettrage doré */const c=col(p.devanture),o=col('#d9b45a');K.fb(g,Fa,a[0]-.1,b[2]+.1,y,y+.62,.02,.24,c);K.fb(g,Fa,m-1.5,m+1.5,y+.62,y+.95,.02,.26,c);K.fb(g,Fa,m-.8,m+.8,y+.95,y+1.2,.02,.28,c);if(!L)for(let k=-5;k<=5;k++)K.fb(g,Fa,m+k*.26-.08,m+k*.26+.08,y+.2,y+.5,.24,.27,o)}
  if(ep===2){/* enseigne néon verticale en drapeau et caisson lumineux */const x=v&1?b[2]-.15:a[0]+.15,c=col(p.devanture),n=col(['#ffd84a','#ff7a5c','#7fe0ff','#a8f08a'][v]);K.fb(g,Fa,x-.09,x+.09,y+.9,Math.min(H-.6,y+4),.12,1.05,c);if(!L)for(let k=0;k<4;k++){const yy=y+1.15+k*.68;if(yy+.42<Math.min(H-.6,y+4))for(const s of[-.12,.09])K.fb(g,Fa,x+s,x+s+.03,yy,yy+.42,.32,.85,n)}K.fb(g,Fa,a[0],b[2],y,y+.6,.05,.32,col('#f3efe2'));K.fb(g,Fa,a[0]+.4,b[2]-.4,y+.16,y+.44,.32,.35,c)}
  if(ep===3){K.fb(g,Fa,a[0]-.05,b[2]+.05,y,y+.7,.04,.22,col(p.devanture));K.fb(g,Fa,m-1.2,m+1.2,y+.18,y+.52,.22,.26,col('#ffffff'));if(!L)K.fb(g,Fa,b[2]-.7,b[2]-.02,y+1,y+1.5,.02,.42,col('#dfe2e4'))/* climatiseur */}}
 else if(pt&&p.maison){const[u0,,u1,v1]=pt.h;
  if(ep===1){/* marquise de verre et fer */K.fb(g,Fa,u0-.45,u1+.45,v1+.32,v1+.4,.02,1.15,col('#2f4a44'));K.fb(g,Fa,u0-.38,u1+.38,v1+.4,v1+.45,.08,1.08,col('#a9d3dc'));for(const u of[u0-.4,u1+.34])K.fb(g,Fa,u,u+.06,v1-.2,v1+.32,.02,.7,col('#2f4a44'))}
  if(ep===2)K.fb(g,Fa,u0-.5,u1+.5,v1+.25,v1+.4,.02,1.2,col('#e6e0d2'));/* auvent de béton */
  if(ep===3){K.fb(g,Fa,u1+.2,u1+.55,1.15,1.5,.02,.16,col('#d8a02b'))/* boîte aux lettres */;K.fb(g,Fa,u0-.3,u0-.12,v1-.35,v1,.02,.2,col('#fff3cf'))}}};
/* pièces de toit */
EPO.toit=function(g,p,q){const{w,d,H,top,R}=q,ep=p.ep,v=p.ev;if(!ep)return;const L=KIT.lite,gr=col('#4a4f55'),flat=R.t==='flat';
 const ant=(x,z,y,h)=>{g.cyl(null,x,y,z,.04,.03,h,4,gr);if(L)return;for(const[f,l]of[[.98,1.2],[.86,1],[.74,.8]]){g.box(null,x,y+h*f,z,l,.05,.05,gr)}g.box(null,x,y+h*.74,z,.05,h*.26,.05,gr)};
 if(ep===2||(ep===3&&v&1)){const n=p.maison?1:Math.max(1,Math.round(w/7));for(let k=0;k<n;k++)ant(-w/2+(k+.62)*w/n,-d*.08,flat?H:top-.5,2.4+(k%2)*.5)}
 if(ep===3){const pc=col('#f1f1ee');{const x=w*.28*(v&1?1:-1),z=d*.02,y=(flat?H:top)+.35;g.cyl(null,x,y-.9,z,.04,.04,1,4,gr);const m=new Float32Array([1,0,0,0,0,.6,.8,0,0,-.8,.6,0,x,y+.1,z+.08,1]);g.cyl(m,0,0,0,.18,.5,.14,L?8:12,pc)}/* parabole */
  if(R.t==='gable'&&(R.axis||'x')==='x'&&top-H>1.6){const s=(top-H)/(d/2),n=p.maison?2:Math.max(2,Math.round(w/4)),l=Math.hypot(1,s),ny=1/l,nz=s/l;for(let k=0;k<n;k++){if(R.lucarnes&&!p.maison)break;const x=-w/2+(k+.5)*w/n,z0=d*.3,z1=d*.17,Y=z=>H+(d/2-z)*s+.1,P=(dx,z,o)=>[x+dx,Y(z)+ny*o,z+nz*o];
    KIT.Q(g,P(-.5,z0,.2),P(.5,z0,.2),P(.5,z1,.2),P(-.5,z1,.2),gr,[0,ny,nz]);KIT.Q(g,P(-.4,z0-.12,.23),P(.4,z0-.12,.23),P(.4,z1+.12,.23),P(-.4,z1+.12,.23),col(STYLE.VITRE),[0,ny,nz]);for(const[a,b,c,e,nn]of[[-.5,z0,.5,z0,[0,-1,1]],[-.5,z0,-.5,z1,[-1,0,0]],[.5,z0,.5,z1,[1,0,0]]])KIT.Q(g,P(a,b,-.2),P(c,e,-.2),P(c,e,.2),P(a,b,.2),gr,nn)}}/* fenêtres de toit */
  if(p.maison&&v&2){/* véranda à l'arrière */const z=-d/2-1.3,fr=col('#ffffff'),vi=col('#b9dbe2');g.box(null,0,0,z,w*.5,.3,2.6,col('#cfc6b4'));g.box(null,0,.3,z,w*.5-.1,1.9,2.5,vi);g.box(null,0,2.2,z,w*.5+.1,.14,2.7,fr);for(let k=0;k<=4;k++)g.box(null,-w*.25+k*w*.125,.3,z-1.28,.09,1.95,.09,fr)}}};
})();
