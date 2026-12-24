/* JARDINS DE PÉRIPHÉRIE (refonte, phase 8) : chaque pavillon a sa clôture, son portail, son allée et son jardin.
   La clôture suit la région et l'époque : grille sur muret en Île-de-France et en Champagne, barrière blanche en Normandie,
   mur de pierre dans le Midi, lisses de bois en montagne, haie taillée après 1950. */
'use strict';
const JARD={near:[],used:new Set(),x:1e9,z:1e9,d:0};
(function(){
const LP=2;/* longueur d'un panneau */
JARD.build=function(){const M=JARD.m={},c=(h,t=0)=>C(h,t),wood=c('#8a6a48'),bl=c('#f4f1e8'),fer=c('#33413c'),mur=c('#d9ccb0'),cop=c('#ece2cc'),pie=c('#cdb892'),h1=c('#4f8a3a'),h2=c('#5f9a44');let g;
 const pan=(n,f)=>{g=new Geo();f(g);M[n]=E.mesh(g)};
 pan('grille',g=>{g.box(null,0,-.4,0,LP,.95,.28,mur);roundBox(g,0,.55,0,LP,.12,.38,.05,cop);for(let k=0;k<7;k++)g.box(null,-LP/2+(k+.5)*LP/7,.67,0,.05,.85,.05,fer);for(const y of[.8,1.35])g.box(null,0,y,0,LP,.05,.05,fer)});
 pan('barriere',g=>{for(let k=0;k<6;k++)roundBox(g,-LP/2+(k+.5)*LP/6,-.1,0,.2,1.15,.06,.05,bl);for(const y of[.3,.75])g.box(null,0,y,-.05,LP,.1,.05,bl)});
 pan('pierre',g=>{roundBox(g,0,-.4,0,LP,1.45,.42,.08,pie);roundBox(g,0,1.02,0,LP,.14,.52,.06,c('#e0cfab'));for(const[x,y]of[[-.6,.2],[.3,.55],[.65,.1],[-.2,.75]])g.box(null,x,y,.2,.34,.16,.05,c('#bda67f'))});
 pan('lisse',g=>{for(const x of[-LP/2,0])g.cyl(null,x,-.4,0,.09,.08,1.5,6,wood);for(const y of[.4,.85])g.box(null,0,y,0,LP,.12,.08,wood)});
 pan('haie',g=>{roundBox(g,0,-.3,0,LP+.05,1.55,.8,.25,h1);for(const x of[-.65,0,.65])g.ball(new Float32Array([.42,0,0,0,0,.2,0,0,0,0,.4,0,x,1.2,0,1]),0,0,0,1,h2,6)});
 const port=(n,pil,van)=>pan('p_'+n,g=>{for(const s of[-1,1]){pil(g,s*1.25);van(g,s)}});
 port('grille',(g,x)=>{roundBox(g,x,-.4,0,.5,2.1,.5,.08,mur);roundBox(g,x,1.7,0,.62,.14,.62,.05,cop);g.ball(null,x,1.98,0,.17,cop,8)},(g,s)=>{for(let k=0;k<4;k++)g.box(null,s*(.14+k*.26),.1,0,.05,1.25+k*.08,.05,fer);for(const y of[.2,1.2])g.box(null,s*.53,y,0,.95,.06,.06,fer)});
 port('barriere',(g,x)=>roundBox(g,x,-.3,0,.24,1.75,.24,.06,bl),(g,s)=>{for(let k=0;k<4;k++)roundBox(g,s*(.16+k*.26),.05,0,.2,.95+k*.06,.06,.04,bl);for(const y of[.25,.75])g.box(null,s*.55,y,-.05,1,.1,.05,bl)});
 port('pierre',(g,x)=>{roundBox(g,x,-.4,0,.62,2.5,.62,.1,pie);roundBox(g,x,2.1,0,.76,.16,.76,.06,cop)},(g,s)=>{for(let k=0;k<4;k++)g.box(null,s*(.14+k*.26),.1,0,.06,1.4+k*.1,.06,fer);for(const y of[.25,1.25])g.box(null,s*.53,y,0,.95,.06,.06,fer)});
 port('lisse',(g,x)=>g.cyl(null,x,-.4,0,.13,.11,1.85,7,wood),(g,s)=>{for(const y of[.35,.7,1.05])g.box(null,s*.56,y,0,1.05,.11,.07,wood)});
 port('haie',(g,x)=>roundBox(g,x,-.4,0,.34,1.8,.34,.08,cop),(g,s)=>{for(let k=0;k<4;k++)roundBox(g,s*(.16+k*.26),.05,0,.22,1.05,.06,.04,bl)});
 pan('dalle',g=>{for(let k=0;k<4;k++)roundBox(g,(k%2-.5)*.18,.02,(k+.5)/4-.5,1.15,.07,.2,.03,c('#d8ccb2'))});
 pan('potager',g=>{roundBox(g,0,-.1,0,3.4,.2,2.6,.06,c('#7a5638'));for(let r=0;r<4;r++)for(let k=0;k<6;k++)g.ball(null,-1.35+k*.54,.2,-.95+r*.63,.17,[c('#5fa03c'),c('#7bb84a'),c('#d9562f'),c('#4d8a36')][r],5)});
 pan('linge',g=>{for(const x of[-1.6,1.6])g.cyl(null,x,-.2,0,.05,.05,1.9,5,c('#6d6d6d'));g.box(null,0,1.6,0,3.2,.03,.03,c('#dddddd'));for(const[x,w,k]of[[-1,.7,'#f4f1e8'],[-.1,.6,'#7fb3d9'],[.75,.8,'#f0c6c0']])g.box(null,x,.75,0,w,.85,.04,c(k))});
 pan('fleurs',g=>{roundBox(g,0,-.1,0,2.6,.24,.8,.08,c('#6a4c34'));for(let k=0;k<9;k++){g.ball(null,-1.1+k*.28,.24,(k%3-1)*.2,.15,h2,5);g.ball(null,-1.1+k*.28,.42,(k%3-1)*.2,.12,[c('#e8505b'),c('#f7e07a'),c('#f28cb1'),c('#ffffff')][k%4],5)}});
 pan('salon',g=>{g.cyl(null,0,0,0,.05,.05,.7,6,bl);g.cyl(null,0,.7,0,.6,.6,.06,12,bl);for(const a of[0,2.1,4.2]){const x=Math.cos(a)*1,z=Math.sin(a)*1;roundBox(g,x,.38,z,.42,.07,.42,.03,c('#3f7d58'));for(const s of[-1,1])g.box(null,x+s*.15,0,z,.05,.4,.3,c('#3f7d58'))}})};
{const _bm=buildModels;buildModels=function(){_bm();if(typeof roundBox==='function')JARD.build()}}
const TYPE=(t,y,h)=>{const g=t.reg7||'idf';if(y>=1955&&h<.45)return'haie';return g==='nor'?'barriere':g==='pro'||g==='azu'||g==='mon'?'pierre':g==='alp'||g==='cen'?'lisse':'grille'};
JARD.frame=function(){if(!(W.gv>=7)||!JARD.m)return[];const c=E.cam,q=(typeof SET!=='undefined'&&SET.quality)||'moyen',R=q==='bas'?110:q==='haut'?300:210,y=year();
 if(c.dist>520){if(JARD.n){JARD.n=0;for(const k in JARD.m){E.inst(JARD.m[k],1);E.flush(JARD.m[k])}JARD.x=1e9}return[]}
 if(Math.hypot(c.tx-JARD.x,c.tz-JARD.z)>25||JARD.y!==(y|0)||JARD.v!==BAT.ver){JARD.x=c.tx;JARD.z=c.tz;JARD.y=y|0;JARD.v=BAT.ver;const L={};const put=(k,x,z,ry,sx=1,sz=1,dy=0)=>{(L[k]=L[k]||[]).push([x,W.hAt(x,z)+dy,z,ry,sx,sz])};
  for(const t of W.towns){if(Math.hypot(t.x-c.tx,t.z-c.tz)>t.Rs*1.35+R)continue;const N=townCount(t);for(let k=0;k<N;k++){if(t.blocked.has(k))continue;const S=t.slots[k];if(S.zone!=='sub'||!S.sb||Math.hypot(S.x-c.tx,S.z-c.tz)>R)continue;
    const h=((S.h*997)%1+1)%1,ty=TYPE(t,y,h),fx=Math.sin(S.ry),fz=Math.cos(S.ry),rx=Math.cos(S.ry),rz=-Math.sin(S.ry),W2=S.w+S.gap-.6,av=S.l/2+S.sb-.35,ar=-S.l/2-3.5,at=(u,v)=>[S.x+rx*u+fx*v,S.z+rz*u+fz*v];
    /* jamais de clôture sur une chaussée ni sur son trottoir, même à l'angle de deux rues */const libre=(x,z)=>!RD.near(x,z,5.6),pu=S.c<.5?0:(S.k<.5?-1:1)*Math.min(2,W2*.18);/* portail en face de la porte, ou un peu de côté */
    /* devant */const n=Math.max(2,Math.round(W2/LP)),pas=W2/n;for(let i=0;i<n;i++){const u=-W2/2+(i+.5)*pas;if(Math.abs(u-pu)<1.25+pas*.5)continue;const p=at(u,av);if(!RD.near(p[0],p[1],4.3))put(ty,p[0],p[1],S.ry,pas/LP)}
    /* raccords de part et d'autre du portail */const G=[[-W2/2,pu-1.5],[pu+1.5,W2/2]];for(const[a,b]of G){let last=a,first=null;for(let i=0;i<n;i++){const u=-W2/2+(i+.5)*pas;if(Math.abs(u-pu)<1.25+pas*.5)continue;if(u>a&&u<b){if(first==null)first=u-pas/2;last=u+pas/2}}const s0=a<pu?last:pu+1.5,s1=a<pu?pu-1.5:(first??W2/2);if(s1-s0>.15){const p=at((s0+s1)/2,av);if(!RD.near(p[0],p[1],4.3))put(ty,p[0],p[1],S.ry,(s1-s0)/LP)}}
    {const p=at(pu,av);put('p_'+ty,p[0],p[1],S.ry)}
    /* un côté (l'autre est la clôture du voisin) et le fond */const m=Math.max(2,Math.round((av-ar)/LP)),pv=(av-ar)/m;for(let i=0;i<m;i++){const v=ar+(i+.5)*pv;for(const s of(i%1===0?[1,-1]:[1])){const p=at(s*W2/2,v);if(s<0&&S._vg)continue;if(libre(p[0],p[1]))put(ty==='pierre'||ty==='grille'?(h>.5?'haie':'lisse'):ty,p[0],p[1],S.ry+Math.PI/2,pv/LP)}}
    for(let i=0;i<n;i++){const p=at(-W2/2+(i+.5)*pas,ar);if(libre(p[0],p[1]))put('haie',p[0],p[1],S.ry,pas/LP)}
    /* allée et jardin */{const l=S.sb-.4,p=at(pu*.5,S.l/2+l/2),a=Math.atan2(-pu,-l);put('dalle',p[0],p[1],S.ry+(pu?Math.atan2(pu,l):0),1,Math.hypot(l,pu))}
    const cote=pu>0?-1:1;{const p=at(cote*W2*.3,S.l/2+S.sb*.45);if(S.sb>3.8)put(h<.6?'fleurs':'salon',p[0],p[1],S.ry)}if(S.gap>5.5){const p=at(-(S.w/2+S.gap/2-.9)*.98,-1);if(h>.3&&S.gap>7)put('potager',p[0],p[1],S.ry+Math.PI/2)}{const p=at(cote*W2*.24,-S.l/2-1.8);put(h<.5?'linge':'fleurs',p[0],p[1],S.ry)}}}
  JARD.n=0;for(const k in JARD.m){const A=L[k]||[],m=JARD.m[k];E.inst(m,Math.max(1,A.length));for(const[x,h,z,ry,sx,sz]of A)E.put(m,M4.trs(x,h,z,ry,sx,1,sz),1,1,1,1);E.flush(m);JARD.n+=A.length}}
 return Object.values(JARD.m).filter(m=>m.ic).map(m=>({m,mode:0,shadow:c.dist<220}))};
{const _so=sceneObjs;sceneObjs=function(){const o=_so();try{o.push(...JARD.frame())}catch(e){if(!JARD.err){JARD.err=1;console.error('jardins',e)}}return o}}
})();
