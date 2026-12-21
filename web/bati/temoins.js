/* Les 6 TÉMOINS de la bible artistique (phase 2) : un modèle de référence par grande famille,
   construit uniquement avec le kit et les constantes de style. Ils servent d'étalon pour tous les modèles suivants. */
'use strict';
const TEMOINS={};
(function(){
const K=KIT,S=STYLE,R=S.R,col=(h,t=0)=>C(h,t);
/* ---------- 1. Immeuble haussmannien (Paris, 1860-1910) ---------- */
TEMOINS.haussmann=function(o={}){const g=new Geo(),w=o.w||15,d=o.d||12,bays=Math.round(w/3),bw=w/bays,mur=o.mur||R.idf.mur[1],me=R.idf.menuiserie[0],fer=R.idf.ferronnerie,com=o.com||R.idf.commerce;
 const H=[4.2,3.0,3.2,3.0,2.9,2.8],V=[0];for(const h of H)V.push(V[V.length-1]+h);const top=V[V.length-1];
 const F=K.faces(w,d).av,holes=[],todo=[];
 const porte=Math.floor(bays/2);
 // rez-de-chaussée : boutiques et porte cochère
 for(let b=0;b<bays;b++){const u0=b*bw;if(b===porte){holes.push([u0+bw/2-1.3,0,u0+bw/2+1.3,3.7]);todo.push(['porte',u0+bw/2-1.3,0,u0+bw/2+1.3,3.7])}
  else{holes.push([u0+.3,.35,u0+bw-.3,3.35]);todo.push(['boutique',u0+.3,.35,u0+bw-.3,3.35,b])}}
 // étages : fenêtres hautes ; porte-fenêtres sur balcon aux 2e et 5e
 for(let e=1;e<H.length;e++){const fh=e===2?2.35:e===5?1.95:2.1,al=e===2||e===5?.02:.85;for(let b=0;b<bays;b++){const u0=b*bw+bw/2-.6,u1=u0+1.2,v0=V[e]+al,v1=Math.min(V[e+1]-.35,v0+fh);holes.push([u0,v0,u1,v1]);todo.push(['fen',u0,v0,u1,v1,e])}}
 K.wall(g,F,w,top,holes,col(mur));K.refends(g,F,w,0,V[1],mur);
 for(const t of todo){const[k,u0,v0,u1,v1,x]=t;
  if(k==='porte')K.door(g,F,u0,v0,u1,v1,{c:'#3b4a3a',mur,imposte:true,cadre:K.shade(mur,1.05),dp:.45});
  else if(k==='boutique'){const cc=stPick(com,x*7+(o.seed||0));K.reveal(g,F,u0,v0,u1,v1,.35,col(K.shade(mur,.85)));K.fq(g,F,u0,v0,u1,v1,-.35,col(S.VITRE));
   // devanture en bois peint, enseigne et store
   K.fb(g,F,u0-.15,u1+.15,v1,v1+.65,0,.18,col(cc));K.fb(g,F,u0-.15,u0+.05,0,v1,0,.18,col(cc));K.fb(g,F,u1-.05,u1+.15,0,v1,0,.18,col(cc));K.fb(g,F,u0,u1,v0-.35,v0,0,.12,col(K.shade(cc,.8)));
   K.fb(g,F,u0+.3,u1-.3,v1+.15,v1+.5,.18,.21,col('#efe6cf'));for(let m=u0+.9;m<u1-.3;m+=.9)K.fb(g,F,m-.03,m+.03,v0,v1,-.33,-.29,col(cc));
   const sc=x%2?'#b73a32':'#2f5a46';for(let k2=0;k2<6;k2++){const a=u0+(u1-u0)*k2/6,b=a+(u1-u0)/6;K.Q(g,K.P(F,a,v1+.1,.2),K.P(F,b,v1+.1,.2),K.P(F,b,v1-.55,1.5),K.P(F,a,v1-.55,1.5),col(k2%2?'#efe6cf':sc),[0,1,1])}}
  else{const bal=x===2||x===5;K.win(g,F,u0,v0,u1,v1,{me,mur,linteau:x<=3?{c:K.shade(mur,1.04),cle:x===2,fronton:x===2&&false}:null,garde:!bal&&x!==1?{c:fer}:null,appui:bal?false:undefined})}}
 K.band(g,F,w,V[1]-.05,.3,.18,mur);K.band(g,F,w,V[2]-.05,.14,.08,mur);
 K.balcon(g,F,0,w,V[2],{dalle:K.shade(mur,1.02),fer});K.balcon(g,F,0,w,V[5],{dalle:K.shade(mur,1.02),fer,prof:.6});
 // chaînes d'angle légèrement saillantes
 for(const u of[0,w-.45])K.fb(g,F,u,u+.45,V[1],top,0,.05,col(K.shade(mur,1.03)));
 K.corniche(g,F,w,top,mur);
 // façade sur cour plus simple, murs mitoyens
 const B=K.faces(w,d).ar,bh=[];for(let e=0;e<H.length;e++)for(let b=0;b<bays;b++){const u0=b*bw+bw/2-.5,v0=V[e]+(e?.9:.4);bh.push([u0,v0,u0+1,v0+1.6])}
 const cour=K.shade(mur,.97);K.wall(g,B,w,top,bh,col(cour));for(const h of bh)K.win(g,B,h[0],h[1],h[2],h[3],{me,mur:cour,dp:.18,appui:undefined});
 for(const fk of['dr','ga']){const Fs=K.faces(w,d)[fk];K.wall(g,Fs,d,top,[],col(K.shade('#e9e0cf',1)))}
 // toit mansardé avec une lucarne par travée, souches de cheminées sur les murs mitoyens
 const luc=[];for(let b=0;b<bays;b++)luc.push({u:-w/2+b*bw+bw/2,side:1},{u:-w/2+b*bw+bw/2,side:-1});
 K.mansard(g,w,d,top+.48,{ardoise:R.idf.ardoise,zinc:R.idf.toitZinc,lucarnes:luc,lucMur:mur,me});
 for(const e of[-1,1]){K.chem(g,e*(w/2-.55),-1.5,top+.4,4.6,.9,3.2,'#d8cdb8',4);K.chem(g,e*(w/2-.55),2.6,top+.4,4.2,.9,1.6,'#d8cdb8',2)}
 g.box(null,0,-.6,0,w,.6,d,col(K.shade(mur,.8)));return g};

/* ---------- 2. Maison normande à pans de bois ---------- */
TEMOINS.normande=function(o={}){const g=new Geo(),w=o.w||8.4,d=o.d||7,R0=R.nor,bois=o.bois||R0.bois[0],torchis=o.mur||R0.mur[0],h1=2.8,h2=2.6,enc=.38;
 const F1=K.faces(w,d).av,ho1=[[1.0,.75,2.1,2.15],[3.6,0,4.7,2.25],[6.0,.75,7.1,2.15]];
 // soubassement en silex et brique, rez-de-chaussée en pans de bois
 K.wall(g,F1,w,h1,ho1,col(torchis));K.fb(g,F1,-.02,w+.02,0,.6,0,.06,col(R0.silex));for(let u=0;u<w;u+=.5)K.fb(g,F1,u,u+.24,.6,.68,0,.065,col(R0.brique));
 K.colomb(g,F1,w,.6,h1,1,bois,3,ho1);
 K.win(g,F1,1.0,.75,2.1,2.15,{me:'#f2eee6',mur:torchis,bois:2,dp:.12,appui:bois});K.win(g,F1,6.0,.75,7.1,2.15,{me:'#f2eee6',mur:torchis,bois:2,dp:.12,appui:bois});
 K.door(g,F1,3.6,0,4.7,2.25,{c:'#5d7b5a',mur:torchis,dp:.15});
 // étage en encorbellement
 const g2=K.faces(w+.2,d+enc,h1),F2=K.face(-(w+.2)/2,h1,d/2+enc,0,1),ho2=[[1.2,.6,2.2,1.9],[3.7,.6,4.7,1.9],[6.2,.6,7.2,1.9]];
 K.wall(g,F2,w+.2,h2,ho2,col(K.shade(torchis,1.02)));K.colomb(g,F2,w+.2,0,h2,1,bois,7,ho2);for(const h of ho2)K.win(g,F2,h[0],h[1],h[2],h[3],{me:'#f2eee6',mur:torchis,bois:2,dp:.12,appui:bois});
 g.box(null,0,h1-.22,d/2+enc/2-.05,w+.2,.22,enc+.1,col(bois));for(let x=-w/2+.4;x<w/2;x+=.9)g.box(null,x,h1-.42,d/2+.1,.16,.2,.3,col(bois));
 // côtés et arrière
 for(const fk of['dr','ga','ar']){const Fs=K.faces(w,d)[fk],L=fk==='ar'?w:d;K.wall(g,Fs,L,h1,[],col(torchis));K.colomb(g,Fs,L,.6,h1,1,bois,fk.length*5,[])}
 for(const fk of['dr','ga']){const Fs=K.face(fk==='dr'?(w+.2)/2:-(w+.2)/2,h1,fk==='dr'?d/2+enc:-d/2,fk==='dr'?1:-1,0),L=d+enc;K.wall(g,Fs,L,h2,[],col(torchis));K.colomb(g,Fs,L,0,h2,1,bois,fk==='dr'?11:13,[])}
 {const Fs=K.face((w+.2)/2,h1,-d/2,0,-1);K.wall(g,Fs,w+.2,h2,[[3.4,.6,4.4,1.8]],col(torchis));K.colomb(g,Fs,w+.2,0,h2,1,bois,17,[[3.4,.6,4.4,1.8]]);K.win(g,Fs,3.4,.6,4.4,1.8,{me:'#f2eee6',mur:torchis,dp:.12,appui:bois})}
 // toit très pentu en tuiles plates brunes, faîtage parallèle à la rue, essentage des pignons
 const sub=new Geo();const toit=o.toit||R0.tuile;const rh=K.gable(sub,w+.2,d+enc,h1+h2,{c:toit,pente:1.25,debord:.55,mur:K.shade(R0.toit,1.1),cotes:.32});
 // essentage d'ardoise des pignons : rangs d'écailles
 for(const e of[-1,1]){const x=e*((w+.2)/2+.02);for(let y=.3;y<(d+enc)/2*1.25-.2;y+=.32){const hw=((d+enc)/2)*(1-y/((d+enc)/2*1.25))-.05;if(hw<.1)break;sub.box(null,x,h1+h2+y,0,.04,.05,hw*2,C(K.shade(R0.toit,.75)))}}for(let i=0;i<sub.p.length;i+=3)sub.p[i+2]+=enc/2;KITmerge(g,sub);
 K.chem(g,w/2-.6,enc/2,h1+h2+rh*.35,rh*.75+.8,.8,.9,R0.brique,2);
 g.box(null,0,-.5,0,w+.2,.5,d+enc,col('#8f887a'));return g};

/* ---------- 3. Mas provençal ---------- */
TEMOINS.mas=function(o={}){const g=new Geo(),w=o.w||14,d=o.d||8,P0=R.pro,mur=o.mur||P0.mur[0],vol=o.volet||P0.volet[1],h=5.6;
 const F=K.faces(w,d).av,ho=[[1.2,.9,2.1,2.2],[4.0,.9,4.9,2.2],[6.4,0,7.6,2.4],[9.6,.9,10.5,2.2],[12.0,.9,12.9,2.2],[1.2,3.4,2.0,4.6],[4.0,3.4,4.8,4.6],[6.6,3.4,7.4,4.6],[9.7,3.4,10.5,4.6],[12.1,3.4,12.9,4.6]];
 K.wall(g,F,w,h,ho,col(mur));
 for(const x of ho){if(x[1]===0)K.door(g,F,x[0],x[1],x[2],x[3],{c:K.shade(vol,.75),mur,imposte:true,cadre:K.shade(mur,1.06)});else K.win(g,F,x[0],x[1],x[2],x[3],{me:'#efe6d4',mur,dp:.3,bois:x[1]>3?1:2,volet:{c:vol,t:'persienne'},appui:K.shade(mur,1.05)})}
 K.genoise(g,F,w,h,2,P0.tuile);
 const B=K.faces(w,d).ar,hb=[[3,1,3.8,2],[9,1,9.8,2],[6,3.5,6.7,4.4]];K.wall(g,B,w,h,hb,col(K.shade(mur,.97)));for(const x of hb)K.win(g,B,x[0],x[1],x[2],x[3],{me:'#efe6d4',mur,dp:.3,volet:{c:vol,t:'persienne'}});K.genoise(g,B,w,h,2,P0.tuile);
 for(const fk of['dr','ga']){const Fs=K.faces(w,d)[fk];K.wall(g,Fs,d,h,fk==='ga'?[[3.6,3.6,4.3,4.4]]:[],col(mur));if(fk==='ga')K.win(g,Fs,3.6,3.6,4.3,4.4,{me:'#efe6d4',mur,dp:.3,volet:{c:vol,t:'persienne'}})}
 K.gable(g,w,d,h+.24,{c:P0.tuile,pente:.32,debord:.12,mur,cotes:.24,debordPignon:.08});
 // remise basse accolée (décrochement de toiture), pierres d'angle
 const a=new Geo(),aw=5.5,ad=6.5,ah=3.4;const Fa=K.faces(aw,ad).av;K.wall(a,Fa,aw,ah,[[1.2,0,4.3,2.8]],col(K.shade(mur,1.04)));K.door(a,Fa,1.2,0,4.3,2.8,{c:K.shade(vol,.7),mur,dp:.3});
 for(const fk of['dr','ar'])K.wall(a,K.faces(aw,ad)[fk],fk==='ar'?aw:ad,ah,[],col(K.shade(mur,1.04)));K.genoise(a,Fa,aw,ah,1,P0.tuile);K.gable(a,aw,ad,ah+.12,{c:P0.tuile2,pente:.3,debord:.1,mur,cotes:.24,debordPignon:.06});
 for(let i=0;i<a.p.length;i+=3){a.p[i]+=w/2+aw/2;a.p[i+2]+=-(d-ad)/2}KITmerge(g,a);
 for(const u of[0,w-.5])for(let v=0;v<h-.2;v+=.6)K.fb(g,F,u+(v%1.2?0:.08),u+.5,v,v+.28,0,.03,col(P0.pierre));
 K.chem(g,-w/2+2.5,-1.2,h+1.3,1.8,.8,.7,K.shade(mur,1.03),0);g.box(null,-w/2+2.5,h+3.1,-1.2,1,.12,.9,col(P0.tuile));
 g.box(null,0,-.5,0,w,.5,d,col('#b8a486'));return g};

/* ---------- 4. Chalet des Alpes du Sud ---------- */
TEMOINS.chalet=function(o={}){const g=new Geo(),w=o.w||9,d=o.d||10,A=R.alp,pierre=A.mur[0],bois=A.bois[0],h1=3,h2=2.8;
 // rez-de-chaussée en pierre, pignon sur rue (façade avant = petit côté, faîtage selon z)
 const F=K.faces(w,d).av,ho=[[1,.9,1.9,2.1],[3.9,0,5.1,2.3],[7.1,.9,8,2.1]];K.wall(g,F,w,h1,ho,col(pierre));
 for(let v=.25;v<h1;v+=.5)for(let u=(v*3.1)%0.9;u<w-.3;u+=.9+((u*7)%.4))K.fb(g,F,u,u+.5,v,v+.22,0,.02,col(K.shade(pierre,.9+((u+v)*13%1)*.2)));
 K.win(g,F,1,.9,1.9,2.1,{me:A.menuiserie[0],mur:pierre,dp:.4,volet:{c:bois,t:'battant'}});K.win(g,F,7.1,.9,8,2.1,{me:A.menuiserie[0],mur:pierre,dp:.4,volet:{c:bois,t:'battant'}});K.door(g,F,3.9,0,5.1,2.3,{c:bois,mur:pierre,dp:.4});
 for(const fk of['dr','ga','ar'])K.wall(g,K.faces(w,d)[fk],fk==='ar'?w:d,h1,[],col(pierre));
 // étage en bois : bardage de planches verticales
 const F2=K.face(-w/2,h1,d/2,0,1),h2o=[[1.3,.5,2.4,1.9],[3.9,.0,5.1,2.2],[6.6,.5,7.7,1.9]];const wb=col(bois),wd=col(K.shade(bois,.8));K.wall(g,F2,w,h2,h2o,wb);
 for(let u=.1;u<w;u+=.22)if(!h2o.some(x=>u>x[0]-.05&&u<x[2]+.05&&true))K.fb(g,F2,u,u+.03,0,h2,0,.02,wd);for(const x of h2o)K.win(g,F2,x[0],x[1],x[2],x[3],{me:A.menuiserie[0],mur:bois,dp:.15,appui:false,volet:{c:K.shade(bois,1.15),t:'battant'}});
 for(const fk of['dr','ga','ar']){const Fs=K.face(fk==='dr'?w/2:fk==='ga'?-w/2:w/2,h1,fk==='dr'?d/2:fk==='ga'?-d/2:-d/2,fk==='dr'?1:fk==='ga'?-1:0,fk==='ar'?-1:0);K.wall(g,Fs,fk==='ar'?w:d,h2,[],wb);for(let u=.1;u<(fk==='ar'?w:d);u+=.22)K.fb(g,Fs,u,u+.03,0,h2,0,.02,wd)}
 // balcon de bois sur la façade et les côtés
 const bp=1.3;g.box(null,0,h1-.05,d/2+bp/2,w+.4,.16,bp,wd);for(let x=-w/2;x<=w/2+.01;x+=w/4)g.box(null,x,h1-1.2,d/2+bp-.15,.16,1.15,.16,wd);
 for(let x=-w/2;x<w/2;x+=.2)g.box(null,x+.1,h1+.11,d/2+bp-.08,.12,.95,.05,col(K.shade(bois,x%0.4?1:1.1)));g.box(null,0,h1+1.02,d/2+bp-.08,w+.4,.1,.12,wd);
 // toit à larges débords, pente douce, couverture en planches ou lauzes, pignon sur rue
 const rh=K.gable(g,w,d,h1+h2,{axis:'z',c:o.toit||A.lauze,pente:.5,debord:1.2,debordPignon:1.4,mur:bois,cotes:.5});
 // pignon : planches et petite fenêtre
 const Fp=K.face(-w/2,h1+h2,d/2,0,1);K.win(g,Fp,w/2-.45,.4,w/2+.45,1.3,{me:A.menuiserie[0],mur:bois,dp:.1,appui:false});
 K.chem(g,1.5,-1.5,h1+h2+rh*.6,2,.8,.8,pierre,0);g.box(null,1.5,h1+h2+rh*.6+2.1,-1.5,1.1,.12,1.1,col(A.lauze));
 g.box(null,0,-.6,0,w,.6,d,col(K.shade(pierre,.85)));return g};

/* ---------- 5. Gare régionale (bâtiment voyageurs type PLM, vers 1900) ---------- */
TEMOINS.gare=function(o={}){const g=new Geo(),pierre='#e3d6bb',brique='#b4623f',ard=R.idf.ardoise,me='#e9e2d2',nom=o.nom;
 const part=(x0,w,d,h,floors,roofH)=>{const sub=new Geo(),F=K.faces(w,d).av,B=K.faces(w,d).ar,ho=[],hb=[];const n=Math.max(1,Math.round(w/3.2)),bw=w/n;
  for(let f=0;f<floors;f++)for(let b=0;b<n;b++){const u0=b*bw+bw/2-.65,v0=f?4.5+.8:.5,v1=f?v0+1.8:3.6;(f||b%2===0||n<3?ho:ho).push([u0,f?v0:(b===Math.floor(n/2)&&floors>1?0:v0),u0+1.3,v1]);hb.push([u0,f?v0:0,u0+1.3,f?v0+1.8:3.4])}
  for(const[Fc,H]of[[F,ho],[B,hb]]){K.wall(sub,Fc,w,h,H,col(brique));for(const x of H){if(x[1]===0)K.door(sub,Fc,x[0],0,x[2],x[3],{c:'#3d4f5e',mur:pierre,imposte:true,dp:.3});else K.win(sub,Fc,x[0],x[1],x[2],x[3],{me,mur:pierre,dp:.3,imposte:true,linteau:{c:pierre,cle:true},appui:pierre})}
   for(let b=0;b<=n;b++){const u=b*bw;for(let v=0;v<h;v+=.6)K.fb(sub,Fc,Math.max(0,u-.3+(v%1.2?.1:0)),Math.min(w,u+.3),v,v+.3,0,.04,col(pierre))}
   K.band(sub,Fc,w,0,.6,.06,pierre);K.band(sub,Fc,w,4.4,.28,.12,pierre);K.corniche(sub,Fc,w,h-.4,pierre)}
  for(const fk of['dr','ga']){const Fs=K.faces(w,d)[fk];K.wall(sub,Fs,d,h,[],col(brique));K.band(sub,Fs,d,4.4,.28,.12,pierre)}
  K.hip(sub,w+.3,d+.3,h+.05,{c:ard,pente:roofH,debord:.35});for(let i=0;i<sub.p.length;i+=3)sub.p[i]+=x0;KITmerge(g,sub)};
 part(0,10,10,8.6,2,.75);part(-9.5,9,8,5,1,.55);part(9.5,9,8,5,1,.55);
 // horloge au-dessus de l'entrée et plaque du nom
 const m=new Float32Array([1,0,0,0,0,0,1,0,0,-1,0,0,0,7.2,5.08,1]);g.cyl(m,0,0,0,.75,.75,.12,20,col('#efe9da'));g.cyl(m,0,.12,0,.62,.62,.02,20,col('#fbf8f0'));
 g.box(null,0,7.18,5.22,.06,.5,.04,col('#222'));g.box(null,.18,7.18,5.22,.4,.06,.04,col('#222'));
 g.box(null,0,4.75,5.1,5.2,.7,.12,col('#20375c'));g.box(null,0,4.85,5.17,4.8,.5,.02,col('#f1ece0'));
 // marquise côté quai : colonnes en fonte, auvent vitré, quai
 const L=30,mz=-4-2.6;for(let x=-L/2;x<=L/2+.01;x+=5){g.cyl(null,x,0,mz-2,.13,.13,4,8,col('#3b4f45'));g.box(null,x,3.9,mz,.14,.25,5.2,col('#3b4f45'))}
 K.Q(g,[-L/2-.3,4.4,-4],[L/2+.3,4.4,-4],[L/2+.3,4.0,mz-2.9],[-L/2-.3,4.0,mz-2.9],col('#7f8b84'),[0,1,0]);K.Q(g,[-L/2-.3,4.32,-4],[L/2+.3,4.32,-4],[L/2+.3,3.92,mz-2.9],[-L/2-.3,3.92,mz-2.9],col('#55615a'),[0,-1,0]);
 for(let x=-L/2;x<L/2;x+=.5)g.box(null,x+.25,3.75,mz-2.9,.3,.3,.04,col('#3b4f45'));
 g.box(null,0,0,-4-4.2,L+10,.55,8.4,col('#c9bfae'),col('#bdb3a2'));g.box(null,0,.55,-4-8.25,L+10,.02,.35,col('#e7dcb5'));
 g.box(null,0,-.5,0,30,.5,11,col('#cfc4b0'));return g};

/* ---------- 6. Tramway électrique parisien (motrice, vers 1900) ---------- */
TEMOINS.tram=function(o={}){const g=new Geo(),L=9.6,Wd=2.15,bas=o.bas||'#2f5a46',haut=o.haut||'#ece2c6',filet='#c9a44a',dk='#25292d',vi=STYLE.VITRE;
 const cab=6.2;g.box(null,0,.75,0,cab,1.05,Wd,col(bas));g.box(null,0,1.8,0,cab,1.05,Wd-.06,col(haut));g.box(null,0,1.78,0,cab+.02,.05,Wd+.02,col(filet));
 for(let k=0;k<6;k++){const x=-cab/2+.45+k*(cab-.9)/6+.42;for(const s of[-1,1]){g.box(null,x,1.98,s*(Wd/2-.01),.7,.75,.04,col(vi));g.box(null,x,2.73,s*(Wd/2),.82,.07,.04,col(haut))}}
 // toit bombé et lanterneau
 g.box(null,0,2.85,0,L-.4,.12,Wd+.1,col('#d8d1bf'));g.box(null,0,2.97,0,cab-1,.35,1.1,col('#d8d1bf'));for(const s of[-1,1])g.box(null,0,3.04,s*.56,cab-1.2,.2,.03,col(vi));
 // plates-formes ouvertes aux extrémités avec tablier arrondi
 for(const e of[-1,1]){const x=e*(cab/2+.8);g.box(null,x,.55,0,1.6,.12,Wd,col('#4a4036'));for(let a=0;a<7;a++){const t=(a/6-.5)*2.2,cx=x+e*(.55+Math.cos(t)*.25),cz=Math.sin(t)*1.0;g.box(null,cx,.67,cz,.3,1,.32,col(bas))}
  g.box(null,x+e*.65,1.7,0,.06,.05,Wd-.3,col(filet));for(const s of[-1,1])g.cyl(null,x+e*.6,.67,s*.95,.04,.04,2.2,6,col(dk));g.box(null,x+e*.82,1.15,0,.12,.25,.55,col('#efe6cf'))}
 // bogies, roues, perche de trolley
 for(const e of[-1,1]){g.box(null,e*2,.2,0,1.6,.4,1.7,col(dk));for(const s of[-1,1])for(const x of[-.5,.5]){const m=new Float32Array([1,0,0,0,0,0,1,0,0,-1,0,0,e*2+x,.38,s*.72,1]);g.cyl(m,0,0,0,.38,.38,.1,12,col('#2a2a2a'))}}
 const pm=new Float32Array([.94,.34,0,0,-.34,.94,0,0,0,0,1,0,-1.5,3.2,0,1]);g.cyl(pm,0,0,0,.04,.04,4.6,6,col(dk));g.box(null,-1.5,3.05,0,.5,.2,.4,col(dk));
 return g};
})();
/* fusion de deux géométries */
function KITmerge(g,s){const k=g.vc;g.p.push(...s.p);g.n.push(...s.n);g.c.push(...s.c);for(const i of s.i)g.i.push(i+k)}
