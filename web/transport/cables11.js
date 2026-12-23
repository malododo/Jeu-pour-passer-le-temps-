/* Phase 11 — catalogue 4.7, câbles et crémaillères : Montmartre, ascenseur de Notre-Dame-de-la-Garde, la Côte au Havre, Grasse, La Turbie,
   téléphériques du Faron et d'Auron, télésièges de Valberg, télécabine d'Isola 2000.
   Chaque ligne trouve sa pente dans le vrai relief, change de matériel avec les époques, roule, et sa concession s'achète. */
'use strict';
const CAB={L:[],M:{},ok:false};
(()=>{
const PI=Math.PI,hy=Math.hypot,c4=C,PO=(g,a,b,e,c)=>MK.poutre(g,a,b,e,C(c)),rb=(g,x,y,z,w,h,d,r,c)=>roundBox(g,x,y,z,w,h,d,r,C(c)),cy=(g,x,y,z,a,b,h,n,c)=>g.cyl(null,x,y,z,a,b,h,n,C(c));
const FE='#3b4a50',WH='#f6efdd',BO='#8f5c36',ZN='#98a4ad',VI='#bfe3ee',OR='#d9ac3a';
/* roue ou poulie, axe en travers (z) */const roue=(g,x,y,z,r,e,c,n=12)=>g.cyl(new Float32Array([1,0,0,0,0,0,1,0,0,-1,0,0,x,y,z-e/2,1]),0,0,0,r,r,e,n,C(c));
const vit=(g,x,y,z,w,h,s)=>{rb(g,x,y-.07,z,w+.16,h+.14,.07,.03,'#fbf6ea');rb(g,x,y,z+s*.04,w,h,.06,.03,VI)};
/* voiture de funiculaire : roues sur le rail (y = 0 au-dessus du rail), toute la caisse suit la pente de la voie.
   À l'intérieur, compartiments en gradins : on les voit aux fenêtres et aux portes qui montent d'une marche à l'autre. */
const chassis=(g,L,c)=>{for(const x of[-L*.31,L*.31]){for(const s of[-.72,.72])for(const t of[-.52,.52])roue(g,x+t,.31,s,.31,.17,'#2c2f33');rb(g,x,.2,0,1.75,.3,1.2,.08,c)}rb(g,0,.44,0,L*.98,.26,1.9,.1,c);rb(g,0,.12,0,.5,.34,.5,.08,'#6d7479');return.66};
const funi=(o)=>g=>{const{L=6.4,c,c2=WH,toit=ZN,n=3,h=2.35,deco=0,verre=0}=o;const y0=chassis(g,L,FE);rb(g,0,y0,0,L,.98,2.3,.34,c);
  if(verre){rb(g,0,y0+.8,0,L-.12,h-.75,2.22,.42,VI);for(let i=0;i<=n;i++)rb(g,-L/2+.25+i*(L-.5)/n,y0+.8,0,.14,h-.78,2.28,.06,c2)}
  else{rb(g,0,y0+.8,0,L-.1,h-.75,2.22,.34,c2);for(let i=0;i<n;i++){const x=-L/2+(i+.5)*L/n;for(const s of[-1,1])vit(g,x,y0+1.05,s*1.11,L/n-.5,.88,s)}for(const s of[-1,1])rb(g,s*(L/2-.02),y0+1.05,0,.1,.9,1.45,.04,VI)}
  /* portes, une par compartiment */for(let i=0;i<n;i++)for(const q of[-1,1])rb(g,-L/2+(i+.5)*L/n+L/n*.5-.08,y0+.06,q*1.15,i<n-1?.62:.01,1.9,.08,.04,o.porte||c);
  rb(g,0,y0+h,0,L+.35,.36,2.62,.17,toit);if(deco){rb(g,0,y0+h+.3,0,L*.72,.28,1.3,.13,toit);for(const s of[-1,1])rb(g,0,y0+.44,s*1.17,L*.86,.12,.05,.02,OR)}
  for(const s of[-1,1]){rb(g,s*(L/2+.1),y0+.18,0,.2,.26,1.9,.09,FE);g.ball(null,s*(L/2+.1),y0+.62,0,.19,C('#ffe9a8'),8)}};
/* suspentes : origine au câble, tout pend dessous */
const susp=(g,h,c=FE)=>{rb(g,0,-.12,0,1.5,.28,.34,.1,c);for(const s of[-.5,.5])roue(g,s,.08,0,.2,.14,'#2c2f33',9);PO(g,[0,-.1,0],[0,-h,0],.16,c)};
const cabine=(o)=>g=>{const{L=4,l=2.2,h=2.3,c,c2=WH,b=2,n=2,rond=.45}=o;susp(g,b);const y=-b-h;rb(g,0,y,0,L,h,l,rond,c);for(let i=0;i<n;i++)for(const s of[-1,1])vit(g,-L/2+(i+.5)*(L-.5)/n+.25,y+h*.42,s*(l/2+.0),(L-.7)/n-.25,h*.4,s);for(const s of[-1,1])rb(g,s*L/2,y+h*.42,0,.1,h*.4,l*.62,.04,VI);rb(g,0,y+h*.24,0,L+.05,.2,l+.05,.08,c2);rb(g,0,y+h-.12,0,L*.8,.24,l*.8,.1,o.toit||'#e6e0d0')};
const siege=n=>g=>{susp(g,2.2,'#7b878d');const w=.62*n,z0=-w/2;PO(g,[0,-2.2,z0],[0,-2.2,-z0],.1,'#7b878d');for(const s of[-1,1])PO(g,[0,-2.2,s*w/2],[.1,-3.5,s*w/2],.09,'#7b878d');rb(g,.35,-3.55,0,.62,.13,w,.06,n>2?'#2f6fae':'#c8412f');rb(g,.06,-3.5,0,.12,.75,w,.06,n>2?'#2f6fae':'#c8412f');if(n>1)PO(g,[.75,-3,z0],[.75,-3,-z0],.07,OR);/* skieurs */for(let i=0;i<n;i++){const z=z0+.31+i*.62,k=['#e0b23c','#3f8a6a','#d85a7a','#3f7fae'][i];rb(g,.3,-3.4,z,.4,.72,.42,.16,k);g.ball(null,.32,-2.5,z,.2,C('#f0c9a4'),7);g.ball(null,.32,-2.42,z,.2,C(k),6);rb(g,.72,-4.05,z,.2,.65,.24,.08,'#3a4a66');rb(g,.95,-4.15,z,1.5,.06,.12,.02,'#f2efe4')}};
const D={
 fm1900:['Funiculaire à eau de Montmartre',funi({c:'#4f7a58',deco:1,n:4,L:7.2,banc:1,porte:'#3d6246'})],
 fm1935:['Funiculaire électrique de 1935',funi({c:'#3f6f5c',c2:'#efe6cc',n:3,L:6.6,toit:'#e6dcc0'})],
 fm1991:['Cabine panoramique de 1991',funi({c:'#e9eef0',c2:'#c9d3d8',verre:1,n:3,L:5.8,h:2.6,toit:'#cfd8dc'})],
 asc:['Ascenseur de Notre-Dame-de-la-Garde',funi({c:'#8a5a35',c2:'#f0dfb8',n:2,L:4.6,deco:1,toit:'#b9603c'})],
 fh1890:['Funiculaire à vapeur de la Côte',funi({c:'#7a3b34',n:3,L:6,deco:1})],
 fh1911:['Funiculaire électrique de la Côte',funi({c:'#c9973a',c2:'#fbf3dc',n:4,L:6.8})],
 fh1970:['Funiculaire de la Côte, 1970',funi({c:'#3f7fae',c2:'#f4f4ee',n:2,L:7,toit:'#e8e8e0'})],
 fg:['Funiculaire de Grasse',funi({c:'#d8a23c',c2:'#fdf3d8',n:3,L:6.2,toit:'#b9603c',deco:1})],
 crem:['Crémaillère de La Turbie',g=>{/* petite locomotive à crémaillère qui pousse sa voiture : tout roule sur le rail, incliné comme la voie */
   rb(g,-5,.5,0,4.9,.34,1.7,.12,'#a8382c');for(const x of[-6.4,-5,-3.6])for(const s of[-.76,.76])roue(g,x,.45,s,.45,.18,'#a8382c');roue(g,-5,.34,0,.34,.24,OR,14);g.cyl(new Float32Array([0,1,0,0,-1,0,0,0,0,0,1,0,-3.7,1.5,0,1]),0,0,0,.66,.66,3.4,14,C('#2f5f4a'));g.ball(null,-7.05,1.5,0,.6,C('#2c2f33'),10);cy(g,-6.5,2,0,.17,.25,1.05,10,'#2c2f33');g.ball(null,-5.4,2.15,0,.36,C(OR),9);rb(g,-3.4,.8,0,1.6,2.1,2,.24,'#2f5f4a');rb(g,-3.4,2.85,0,2,.26,2.4,.12,'#2c2f33');for(const s of[-1,1])vit(g,-3.4,1.85,s*1.0,.85,.7,s);for(const s of[-1,1])g.ball(null,-7.35,.95,s*.62,.17,C('#ffe9a8'),8);
   for(const x of[-1.1,3.9])for(const s of[-.76,.76])for(const t of[-.45,.45])roue(g,x+t,.31,s,.31,.17,'#2c2f33');rb(g,1.4,.44,0,7.3,.28,1.9,.1,FE);rb(g,1.4,.7,0,7.2,.95,2.25,.3,'#c8553f');for(let i=0;i<6;i++)for(const s of[-1,1])rb(g,-1.95+i*1.34,1.5,s*1.02,.14,1.25,.14,.05,WH);rb(g,1.4,2.7,0,7.7,.32,2.6,.15,WH);for(let i=0;i<5;i++)rb(g,-1.2+i*1.3,1.4,0,.5,.45,1.9,.12,BO);rb(g,-2.35,.55,0,.5,.2,.3,.06,FE)}],
 faron:['Téléphérique du mont Faron',cabine({c:'#d8412f',L:4.4,n:3,h:2.4})],
 faron87:['Téléphérique du Faron, cabine de 1987',cabine({c:'#e25a3a',c2:'#ffffff',L:3.8,l:2.4,h:2.6,n:2,rond:.8,toit:'#d8412f'})],
 auron37:['Téléphérique de Las Donnas',cabine({c:'#3f6fa0',c2:OR,L:3.6,l:1.9,n:3,rond:.25,toit:'#6b4a30'})],
 auron73:['Grande cabine d’Auron',cabine({c:'#f0b63a',c2:'#d8412f',L:5.6,l:2.6,h:2.6,n:4,rond:.5})],
 perche:['Téléski à perches',g=>{susp(g,.7,'#7b878d');PO(g,[0,-.7,0],[-1.6,-3.4,0],.08,'#7b878d');cy(g,-1.6,-3.55,0,.26,.26,.1,10,'#c8412f')}],
 siege1:['Télésiège à une place',siege(1)],siege2:['Télésiège à deux places',siege(2)],siege4:['Télésiège à quatre places',siege(4)],
 oeuf:['Œufs de 1971',g=>{susp(g,1.3,'#7b878d');g.ball(new Float32Array([1.05,0,0,0,0,1.25,0,0,0,0,1.05,0,0,-2.5,0,1]),0,0,0,1,C('#f08a2c'),14);g.ball(new Float32Array([1.08,0,0,0,0,.62,0,0,0,0,1.08,0,0,-2.15,0,1]),0,0,0,1,C(VI),14);rb(g,0,-3.85,0,1.3,.18,1.3,.08,FE)}],
 cabine8:['Télécabine à huit places',cabine({c:'#3a4f63',c2:'#e8edf0',L:2.6,l:2.2,h:2.3,b:1.2,n:1,rond:.6,toit:'#2f3f50'})]};
const LG=[
 {id:'montmartre',n:'Funiculaire de Montmartre',t:'Paris',mk:'basilique',k:'funi',R:[100,180],G:[[1900,'fm1900'],[1935,'fm1935'],[1991,'fm1991']],prix:180000,st:'#e9dcc0'},
 {id:'garde',n:'Ascenseur de Notre-Dame-de-la-Garde',t:'Marseille',mk:'bonne_mere',k:'funi',R:[60,130],G:[[1892,'asc']],fin:1967,prix:150000,st:'#f0d8a8'},
 {id:'cote',n:'Funiculaire de la Côte',t:'Le Havre',k:'funi',R:[150,300],G:[[1890,'fh1890'],[1911,'fh1911'],[1970,'fh1970']],prix:160000,st:'#c8795a'},
 {id:'grasse',n:'Funiculaire de Grasse',t:'Grasse',k:'funi',R:[130,280],G:[[1909,'fg']],fin:1938,prix:110000,st:'#f3cf94'},
 {id:'turbie',n:'Crémaillère de Monte-Carlo à La Turbie',t:'Monaco',k:'crem',R:[420,700],G:[[1894,'crem']],fin:1932,prix:190000,st:'#f6e3c0'},
 {id:'faron',n:'Téléphérique du mont Faron',t:'Toulon',k:'tele',R:[420,760],G:[[1959,'faron'],[1987,'faron87']],prix:320000,st:'#f4efe2'},
 {id:'auron',n:'Téléphérique de Las Donnas',t:'Auron',k:'tele',R:[450,820],G:[[1937,'auron37'],[1973,'auron73']],prix:280000,st:'#c79a66'},
 {id:'valberg',n:'Remontées de Valberg',t:'Valberg',k:'sieg',R:[320,560],G:[[1936,'perche'],[1958,'siege1'],[1972,'siege2'],[1990,'siege4']],prix:200000,st:'#c79a66'},
 {id:'isola',n:'Télécabine d’Isola 2000',t:'Isola 2000',k:'sieg',R:[420,760],G:[[1971,'oeuf'],[1995,'cabine8']],prix:340000,st:'#a9794a'}];
CAB.D=D;CAB.LG=LG;
/* ---------- où passe la ligne ---------- */
const H=(x,z)=>W.hAt(x,z),bord=(x,z)=>x<60||z<60||x>WD.MW-60||z>WD.MD-60;
const trace=l=>{const t=W.towns.find(t=>t.name===l.t);if(!t)return null;let best=null;const N=townCount(t),mk=l.mk&&W.marks.find(m=>m.type===l.mk);
 const essai=(ax,az,bx,bz,bonus)=>{if(bord(ax,az)||bord(bx,bz))return;const L=hy(bx-ax,bz-az),ha=H(ax,az),hb=H(bx,bz),dh=hb-ha;if(W.h0At(ax,az)<1.5||W.h0At(bx,bz)<1.5||dh<(l.k==='funi'?9:l.k==='crem'?30:45))return;/* même sans aucun défaut, ce tracé ne battrait pas le meilleur */if(best&&dh*(l.k==='funi'?1:.16)+bonus<=best.sc)return;const ux=(bx-ax)/L,uz=(bz-az)/L,n=Math.ceil(L/12);let mal=0;for(let i=0;i<=n;i++){const x=ax+ux*L*i/n,z=az+uz*L*i/n,h=H(x,z),li=ha+dh*i/n;if(W.h0At(x,z)<1){if(l.k==='funi'||l.k==='crem')return;mal+=1}if(l.k==='funi'||l.k==='crem'){mal+=Math.max(0,h-li-3)*1.2+Math.max(0,li-h-9)*.7;if(RD.near(x,z,7))mal+=l.mk?3.5:l.k==='crem'?30:9}else{if(h>li+Math.min(i,n-i)*6)mal+=2;if(li-h>60)mal+=4}}
  for(const m of W.marks){if(m===mk||Math.abs(m.x-ax)>L+60||Math.abs(m.z-az)>L+60)continue;const s=Math.max(0,Math.min(L,(m.x-ax)*ux+(m.z-az)*uz));if(hy(ax+ux*s-m.x,az+uz*s-m.z)<20)mal+=12}
  if(W.inds.some(d=>hy(d.x-ax,d.z-az)<120||hy(d.x-bx,d.z-bz)<120))return;if(RD.near(ax,az,11)||RD.near(bx,bz,11))mal+=9;for(const p of t.parks||[])if(hy(p.x-ax,p.z-az)<p.r+12)mal+=15;
  if((l.k==='sieg'&&dh>L*.42)||(l.k==='tele'&&dh>L*.6))return;const sc=dh*(l.k==='funi'?1:.16)-mal+bonus;if(!best||sc>best.sc)best={sc,ax,az,bx,bz,L,ux,uz,ha,hb}};
 if(mk){for(let a=0;a<72;a++)for(let r=l.R[0];r<=l.R[1];r+=12)for(const e of[26,34,44]){const c=Math.cos(a/72*2*PI),s=Math.sin(a/72*2*PI);essai(mk.x+c*r,mk.z+s*r,mk.x+c*e,mk.z+s*e,(c*Math.sin(mk.ry||0)+s*Math.cos(mk.ry||0))*6-(r-l.R[0])*.05)}}
 else for(let d=t.Rs*(l.k==='funi'?.15:.3);d<=t.Rs*(l.k==='funi'?.95:l.k==='sieg'?1.1:1.35);d+=t.Rs*.07)for(let a=0;a<40;a++){const ax=t.x+Math.cos(a/40*2*PI)*d,az=t.z+Math.sin(a/40*2*PI)*d;if(W.h0At(ax,az)<1.5)continue;for(let q=0;q<20;q++)for(const r of l.k==='crem'?[320,420,520,700]:[l.R[0],(l.R[0]+l.R[1])/2,l.R[1]])essai(ax,az,ax+Math.cos(q/20*2*PI)*r,az+Math.sin(q/20*2*PI)*r,-d/t.Rs*(l.k==='funi'?8:14))}
 return best&&best.sc>(l.k==='funi'?-4:-8)&&{...best,t}};
/* ---------- la voie, les pylônes, les gares ---------- */
const enceinte=(g,o,x,y,z,ry,f)=>{const h=new Geo();f(h);GARE7.colle(g,h,x,y,z,ry)};
const gareF=(c,haut,tr)=>h=>{/* gare de funiculaire : pavillon, marquise, horloge */rb(h,0,-1.2,0,9,5.2,8.4,.35,c);rb(h,0,3.9,0,9.7,.4,9.1,.16,WH);GARE11.outils.toit2(h,-4.9,4.9,-4.6,4.6,4.3,2.6,C(tr));for(const s of[-1,1]){for(const x of[-2.8,0,2.8]){rb(h,x,.7,s*4.22,1.5,2.4,.14,.06,WH);rb(h,x,.85,s*4.28,1.15,2.05,.1,.05,VI)}rb(h,0,3,s*5.1,9.2,.2,1.9,.08,'#a9d6e2');for(const x of[-4,4])PO(h,[x,0,s*5.8],[x,3,s*5.8],.14,FE)}rb(h,haut?4.6:-4.6,-.2,0,.2,3,3,.08,'#5b4632');cy(h,0,6.6,0,.5,.45,.9,10,WH);for(const s of[-1,1])rb(h,0,4.9,s*4.75,1.3,1.3,.14,.3,'#fbf6ea')},
 gareT=(c,mod)=>h=>{/* gare de téléphérique : grand abri ouvert vers le câble (côté +x) */rb(h,-2,-3,0,12,7,9.5,.4,c);rb(h,3.6,-3,-4,4.6,9.8,1.2,.25,c);rb(h,3.6,-3,4,4.6,9.8,1.2,.25,c);if(mod){rb(h,.6,6.4,0,15,.7,11,.3,'#e8e4d8');rb(h,.6,7,0,10,.5,7,.2,ZN)}else GARE11.outils.toit2(h,-8.8,6.8,-5.9,5.9,6.4,3.4,C('#7a4c30'));for(const s of[-1,1])for(const x of[-6,-3,0]){rb(h,x,.6,s*4.76,2,1.9,.14,.06,WH);rb(h,x,.75,s*4.82,1.65,1.6,.1,.05,VI)}rb(h,-8.05,-.2,0,.16,2.7,2.6,.06,'#5b4632');roue(h,3.2,4.6,0,2,.4,FE,16);rb(h,3.2,2.2,0,.5,2.6,.5,.1,FE)},
 gareS=(c,haut)=>h=>{/* gare de remontée : poulie sur portique et cabane en bois */rb(h,-3.4,-.8,5,4.4,3.6,3.6,.2,c);GARE11.outils.toit2(h,-6,-.8,2.8,7.2,2.8,1.5,C('#6b4a30'));rb(h,-3.4,1,3.15,1.8,1,.1,.05,VI);for(const s of[-1,1])rb(h,0,-.8,s*.7,.8,5.6,.5,.12,'#7b878d');rb(h,.4,4.5,0,3.4,.8,1.6,.3,haut?'#c8412f':'#e0a62b');h.cyl(null,1.2,4.1,0,2.1,2.1,.3,18,C(FE));h.cyl(null,1.2,4.35,0,1.8,1.8,.12,18,C('#7b878d'))};
const pylone=(g,x,y,z,ry,h,k,ec)=>enceinte(g,0,x,y,z,ry,q=>{if(k==='treillis'){const b=1.5+h*.04;for(const a of[-1,1])for(const s of[-1,1])PO(q,[a*b,-2,s*b],[a*.45,h,s*.45],.24,FE);for(let e=0;e<h-2;e+=3){const f=e/h,b0=b*(1-f)+.45*f,g1=Math.min(1,(e+3)/h),b1=b*(1-g1)+.45*g1;for(const s of[-1,1]){PO(q,[-b0,e,s*b0],[b1,e+3,s*b1],.12,FE);PO(q,[s*b0,e,-b0],[s*b1,e+3,b1],.12,FE)}}}else{cy(q,0,-2,0,.62,.4,h+2,12,'#8d999f');cy(q,0,-.5,0,1.2,1.1,.9,12,'#cfc6b4')}rb(q,0,h-.35,0,.5,.45,ec*2+1.2,.12,k==='treillis'?FE:'#8d999f');for(const s of[-1,1]){rb(q,0,h+.05,s*ec,2.4,.28,.3,.1,'#e0a62b');for(const a of[-.8,0,.8])roue(q,a,h+.32,s*ec,.24,.14,'#2c2f33',9)}});
/* profil : points [distance, hauteur du rail ou du câble] */
const profil=o=>{const l=o.l,n=Math.max(8,Math.ceil(o.L/4)),P=[];if(l.k==='funi'||l.k==='crem'){for(let i=0;i<=n;i++){const s=o.L*i/n,x=o.ax+o.ux*s,z=o.az+o.uz*s;P.push([s,Math.max(o.ha+(o.hb-o.ha)*i/n,Math.max(H(x,z),H(x-o.uz*3,z+o.ux*3),H(x+o.uz*3,z-o.ux*3))+.35)])}/* lissé, sans rentrer dans le sol */for(let k=0;k<6;k++)for(let i=1;i<n;i++){const x=o.ax+o.ux*P[i][0],z=o.az+o.uz*P[i][0];P[i][1]=Math.max(H(x,z)+.35,(P[i-1][1]+2*P[i][1]+P[i+1][1])/4)}o.S=[];return P}
 /* câble porté : pylônes là où il faut, garde au sol d'au moins 7 m */const g0=l.k==='tele'?5.2:4.3,S=[[0,o.ha+g0],[o.L,o.hb+g0]],pas=l.k==='tele'?190:62;const m=Math.max(1,Math.round(o.L/pas));for(let i=1;i<m;i++)S.push([o.L*i/m,H(o.ax+o.ux*o.L*i/m,o.az+o.uz*o.L*i/m)+(l.k==='tele'?17:8.5)]);S.sort((a,b)=>a[0]-b[0]);const y=s=>{let i=1;while(i<S.length-1&&S[i][0]<s)i++;const a=S[i-1],b=S[i],f=(s-a[0])/(b[0]-a[0]),d=b[0]-a[0];return a[1]+(b[1]-a[1])*f-4*f*(1-f)*d*(l.k==='tele'?.028:.022)};
 for(let k=0;k<24;k++){let pire=0,ou=0;for(let s=14;s<o.L-14;s+=6){const e=H(o.ax+o.ux*s,o.az+o.uz*s)+(l.k==='tele'?8:5.4)-y(s);if(e>pire){pire=e;ou=s}}if(pire<=0)break;let b=null,bd=1e9;for(const q of S)if(q[0]>1&&q[0]<o.L-1&&Math.abs(q[0]-ou)<bd){bd=Math.abs(q[0]-ou);b=q}if(b&&bd<pas*.7)b[1]+=pire*1.3+.5;else{S.push([ou,y(ou)+pire+1]);S.sort((a,b)=>a[0]-b[0])}}
 for(let i=0;i<=n;i++)P.push([o.L*i/n,y(o.L*i/n)]);o.S=S.slice(1,-1);return P};
/* pente de la voie sous la voiture */const pente=(o,s)=>(yA(o,s+2.2)-yA(o,s-2.2))/4.4;
const yA=(o,s)=>{const P=o.P,n=P.length-1,f=Math.max(0,Math.min(n-.001,s/o.L*n)),i=f|0;return P[i][1]+(P[i+1][1]-P[i][1])*(f-i)};
const dessine=(o,y)=>{const l=o.l,g=new Geo(),a=-Math.atan2(o.uz,o.ux),pt=(s,v,h)=>[o.ax+o.ux*s-o.uz*v,h,o.az+o.uz*s+o.ux*v],P=o.P;
 if(l.k==='funi'||l.k==='crem'){const dbl=l.k==='funi',vs=dbl?[-1.75,1.75]:[0],lw=dbl?7.4:4.2,W1=C('#e2d4b4'),W2=C('#cdbd9a');
  for(let i=1;i<P.length;i++){const A=P[i-1],B=P[i],q=(s,v,h)=>pt(s,v,h);/* mur porteur, bombé en haut */const ga=Math.min(...[-1,0,1].map(k=>{const p=pt(A[0],k*lw/2,0);return H(p[0],p[2])}))-1,gb=Math.min(...[-1,0,1].map(k=>{const p=pt(B[0],k*lw/2,0);return H(p[0],p[2])}))-1;const mr=pt((A[0]+B[0])/2,0,0),rue=RD.near(mr[0],mr[2],7);/* rue traversée : tablier léger, pas de mur */if(!rue)for(const s of[-1,1]){const e=s*lw/2;KIT.Q(g,q(A[0],e,ga),q(B[0],e,gb),q(B[0],e,B[1]),q(A[0],e,A[1]),i&1?W1:W2,[-o.uz*s,0,o.ux*s])}KIT.Q(g,q(A[0],-lw/2,A[1]),q(B[0],-lw/2,B[1]),q(B[0],lw/2,B[1]),q(A[0],lw/2,A[1]),C('#bfb096'),[0,1,0]);
   for(const v of vs){for(const r of[-.72,.72])MK.poutre(g,q(A[0],v+r,A[1]+.2),q(B[0],v+r,B[1]+.2),.13,C('#6d7479'));if(l.k==='crem')MK.poutre(g,q(A[0],v,A[1]+.2),q(B[0],v,B[1]+.2),.2,C('#4a5156'));else MK.poutre(g,q(A[0],v,A[1]+.24),q(B[0],v,B[1]+.24),.05,C('#2c2f33'));for(const f of[.17,.5,.83]){const s=A[0]+(B[0]-A[0])*f,h=A[1]+(B[1]-A[1])*f;MK.poutre(g,q(s,v-1.05,h+.07),q(s,v+1.05,h+.07),.2,C(BO))}}
   if(!rue)for(const s of[-1,1]){MK.poutre(g,q(A[0],s*(lw/2-.15),A[1]+.25),q(B[0],s*(lw/2-.15),B[1]+.25),.34,C(WH));if(i%2===0){MK.poutre(g,q(A[0],s*(lw/2-.15),A[1]+.2),q(A[0],s*(lw/2-.15),A[1]+1.35),.1,C(FE))}MK.poutre(g,q(A[0],s*(lw/2-.15),A[1]+1.3),q(B[0],s*(lw/2-.15),B[1]+1.3),.08,C(FE))}}
  const tr=l.id==='cote'?'#5f6873':l.id==='montmartre'?ZN:'#b9603c';for(const[s,u]of[[-5.4,0],[o.L+5.4,1]]){const p=pt(s,0,0),h=u?P[P.length-1][1]:P[0][1];enceinte(g,0,p[0],h+.1,p[2],a,gareF(l.st,u,tr))}}
 else{const tele=l.k==='tele',ec=tele?2.6:1.9,mod=y>=1955;for(const v of[-ec,ec]){for(let i=1;i<P.length;i++)MK.poutre(g,pt(P[i-1][0],v,P[i-1][1]),pt(P[i][0],v,P[i][1]),tele?.13:.1,C('#30363a'));if(tele)for(let i=1;i<P.length;i++)MK.poutre(g,pt(P[i-1][0],v+.5,P[i-1][1]+.05),pt(P[i][0],v+.5,P[i][1]+.05),.07,C('#30363a'))}
  for(const[s,h]of o.S){const p=pt(s,0,0),y0=H(p[0],p[2]);pylone(g,p[0],y0,p[2],a,h-y0-.45,(tele&&y<1980)||y<1955?'treillis':'tube',ec)}
  for(const[s,u]of[[-1.5,0],[o.L+1.5,1]]){const p=pt(s,0,0),h=u?o.hb:o.ha;enceinte(g,0,p[0],h,p[2],a+(u?PI:0),tele?gareT(l.st,mod&&l.id!=='auron'):gareS(l.st,u))}}
 return g};
/* ---------- mise en place ---------- */
CAB.trace=()=>{for(const o of CAB.L)if(o.m)E.free(o.m);CAB.L=[];if(!(W.gv>=7))return;for(const l of LG){let b=null;try{b=trace(l)}catch(e){console.error('câble',l.id,e)}if(!b)continue;const o={...b,l,cl:null};o.P=profil(o);CAB.L.push(o);const Q=[];if(l.k==='funi'||l.k==='crem')for(let s=-9;s<=o.L+9;s+=5)Q.push({x:o.ax+o.ux*s,z:o.az+o.uz*s,s});else{for(const s of[-6,0,6,o.L-6,o.L,o.L+6,...o.S.map(q=>q[0])])Q.push({x:o.ax+o.ux*s,z:o.az+o.uz*s,s});for(let s=0;s<o.L;s+=10){const x=o.ax+o.ux*s,z=o.az+o.uz*s;if(yA(o,s)-H(x,z)<19)Q.push({x,z,s})}}o.Q=Q;blockTownNear(Q,6.5)}};
CAB.pres=(x,z,r)=>CAB.L.some(o=>Math.abs((x-o.ax)*-o.uz+(z-o.az)*o.ux)<r+5&&o.Q.some(q=>hy(q.x-x,q.z-z)<r+6));
{const _p=POSE.plan;POSE.plan=function(){try{CAB.trace()}catch(e){console.error('câbles',e)}const r=_p.apply(this,arguments);if(CAB.L.length)for(const[k,L]of POSE.rare){const M=L.filter(s=>!CAB.pres(s.x,s.z,Math.max(3,s.W||0,s.p?Math.max(s.p.w,s.p.d)/2:0)));if(M.length!==L.length)POSE.rare.set(k,M)}CAB.arb=1;return r}}
{const _bm=buildModels;buildModels=function(){_bm();for(const k in D){const g=new Geo();try{D[k][1](g)}catch(e){console.error('cabine',k,e)}const m=E.mesh(g);E.inst(m,4);CAB.M[k]=m}}}
const gen=(l,y)=>{if(l.fin&&y>=l.fin)return null;let r=null;for(const[a,k]of l.G)if(y>=a)r=k;return r};CAB.gen=gen;
/* ---------- mouvement ---------- */
let last=0;const mat=(o,s,v,sens,dy)=>{const y=yA(o,s),X=o.ax+o.ux*s-o.uz*v,Z=o.az+o.uz*s+o.ux*v;return M4.basis(X,y+dy,Z,o.ux*sens,o.l.k==='funi'||o.l.k==='crem'?pente(o,s)*sens:0,o.uz*sens,1,new Float32Array(16))};
CAB.frame=()=>{if(!(W.gv>=7)||!CAB.L.length)return[];if(CAB.arb&&SC.treeSrc){CAB.arb=0;for(const o of CAB.L)if(clearTreesNear(o.Q,o.l.k==='funi'||o.l.k==='crem'?8:6))TK.treesDirty=true}
 const c=E.cam,y=year(),now=performance.now()/1000,dt=Math.min(.1,now-last);last=now;const go=G.paused?0:Math.min(3,UI.speed||1),O=[],use=new Map();
 for(const o of CAB.L){const l=o.l,k=gen(l,y);if(!k){if(o.m){E.free(o.m);o.m=null;o.cl=null}continue}const cl=k+(y>=1955)+(y>=1980);const d=hy(o.ax+o.ux*o.L/2-c.tx,o.az+o.uz*o.L/2-c.tz);if(d>2600+c.dist||c.dist>2600)continue;if(o.cl!==cl){if(o.m)E.free(o.m);o.m=E.mesh(dessine(o,y));o.cl=cl}O.push({m:o.m,mode:0,shadow:c.dist<900,cull:[o.ax+o.ux*o.L/2,(o.ha+o.hb)/2,o.az+o.uz*o.L/2,o.L/2+60]});if(c.dist>1300)continue;
  let U=use.get(k);if(!U)use.set(k,U=[]);
  if(l.k==='sieg'){const pas=k==='oeuf'||k==='cabine8'?34:k==='perche'?20:16;o.t=((o.t||0)+dt*go*(k==='perche'?2.4:3))%pas;for(let s=o.t;s<o.L;s+=pas){if(s>2&&s<o.L-2)U.push(mat(o,s,1.9,1,-.1));const r=o.L-s;if(r>2&&r<o.L-2)U.push(mat(o,r,-1.9,-1,-.1))}}
  else{/* va-et-vient avec arrêt en gare, départ et arrivée en douceur */const v=l.k==='tele'?7:l.k==='crem'?4:3.2,T=o.L/v+8,m0=l.k==='tele'?7:l.k==='crem'?8.5:4.2;o.t=((o.t||0)+dt*go)%(2*T);const f0=o.t<T?o.t:2*T-o.t,f=Math.max(0,Math.min(1,(f0-4)/(T-8))),e=f*f*(3-2*f),s=m0+(o.L-2*m0)*e;if(l.k==='crem')U.push(mat(o,s,0,1,.265));else{const ec=l.k==='tele'?2.6:1.75;U.push(mat(o,s,ec,1,l.k==='tele'?-.05:.265));U.push(mat(o,o.L-s,-ec,1,l.k==='tele'?-.05:.265))}}}
 for(const[k,U]of use){const m=CAB.M[k];if(!m||!U.length)continue;E.inst(m,Math.max(4,U.length));for(const q of U)E.put(m,q,1,1,1,1);E.flush(m);O.push({m,mode:0,shadow:c.dist<420})}
 /* recettes de la concession */const mo=Math.floor(G.month);if(CAB.mo!==mo){if(CAB.mo!=null&&mo===CAB.mo+1&&G.cables)for(const o of CAB.L)if(G.cables[o.l.id]&&gen(o.l,y))earn(CAB.rec(o),'cables');CAB.mo=mo}return O};
/* plus de visiteurs l'été, et l'hiver au ski */
CAB.rec=o=>{const m=((Math.floor(G.month)%12)+12)%12,ski=/auron|valberg|isola/.test(o.l.id),s=ski?[1.9,1.9,1.5,.7,.3,.4,.8,.9,.4,.3,.5,1.8][m]:[.6,.6,.8,1,1.2,1.4,1.7,1.7,1.2,.9,.7,.7][m];return Math.round(o.l.prix*.011*s/10)*10};
{const _so=sceneObjs;sceneObjs=function(){const o=_so();try{o.push(...CAB.frame())}catch(e){if(!CAB.err){CAB.err=1;console.error('câbles',e)}}return o}}
/* ---------- toucher une ligne : sa fiche et sa concession ---------- */
CAB.panel=()=>{const o=UI.sel.o,l=o.l,k=gen(l,year()),a=G.cables&&G.cables[l.id];setPanel(head(l.n)+'<p class="sub">'+esc(D[k]?D[k][0]:'')+' · '+Math.round(o.L)+' m de long, '+Math.round(o.hb-o.ha)+' m de montée.</p><div class="kv"><span>Recette moyenne par mois</span><b>'+fmt(Math.round(l.prix*.011))+'</b></div>'+(a?'<p class="sub">Cette ligne t’appartient : sa recette arrive chaque mois.</p>':'<div class="acts"><button class="btn" data-cable="'+l.id+'"'+(G.money<l.prix?' disabled':'')+'>Acheter la concession · '+fmt(l.prix)+'</button></div>'))};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-cable]');if(!b)return;const o=CAB.L.find(o=>o.l.id===b.dataset.cable);if(!o||G.money<o.l.prix||(G.cables&&G.cables[o.l.id]))return;spend(o.l.prix,'build');(G.cables=G.cables||{})[o.l.id]=1;toast(o.l.n+' : la concession est à toi','good');if(typeof sfx==='function')sfx('build');UI.ver++;save();CAB.panel()});
{const _pk=pickThing;pickThing=function(sx,sy,only){const r=_pk(sx,sy,only);if(only||(r&&r.k!=='town'&&r.k!=='mark'))return r;const w=pick(sx,sy);if(w)for(const o of CAB.L){if(!gen(o.l,year()))continue;const s=(w[0]-o.ax)*o.ux+(w[2]-o.az)*o.uz,v=-(w[0]-o.ax)*o.uz+(w[2]-o.az)*o.ux;if(s>-14&&s<o.L+14&&Math.abs(v)<8)return{k:'cable',o}}return r}}
{const _s=select;select=function(s){if(s&&s.k==='cable'){UI.sel=s;UI.selSeg=null;selMesh(null);return openPanel(CAB.panel)}return _s(s)}}
{const _s=ser;ser=function(){const d=_s();if(G.cables)d.G.cables=G.cables;return d}}
{const _n=newWorld;newWorld=function(){G.cables=undefined;CAB.mo=null;return _n.apply(this,arguments)}}
})();
