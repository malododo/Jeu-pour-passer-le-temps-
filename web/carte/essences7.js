/* ESSENCES RÉGIONALES ET SAISONS (refonte, phases 5 et 6) : saule têtard, pommier en fleur, mélèze, chêne vert, platane,
   roseaux, buisson fleuri, hêtre. Style dessiné : houppiers en boules, troncs arrondis. */
'use strict';
const ESP={SAULE:7,POMMIER:8,MELEZE:9,VERT:10,PLATANE:11,ROSEAU:12,BUISSON:13,HETRE:14};
{const _bm=buildModels;buildModels=function(){_bm();const M=MOD.esp={},V=(r,g,b)=>[r,g,b,1],BO=(g,x,y,z,sx,sy,sz,c,n=8)=>g.ball(new Float32Array([sx,0,0,0,0,sy,0,0,0,0,sz,0,x,y,z,1]),0,0,0,1,c,n);let g;
 /* saule têtard : gros tronc court, tête en boule et rameaux qui retombent */g=new Geo();g.cyl(null,0,0,0,.6,.48,2.2,9,C('#6d5a44'));g.ball(null,0,2.35,0,.72,C('#6d5a44'),8);BO(g,0,3.7,0,1.9,1.5,1.9,V(.56,.7,.36),9);for(let k=0;k<7;k++){const a=k/7*6.283;BO(g,Math.cos(a)*1.6,2.75,Math.sin(a)*1.6,.62,1.45,.62,V(.6,.74,.4),6)}M[7]=E.mesh(g);
 /* pommier : tronc penché, couronne basse ; la couleur exacte sert de repère pour la floraison */g=new Geo();g.cyl(null,0,0,0,.26,.19,1.5,7,C('#6b513b'));for(const[x,y,z,r]of[[0,2.6,0,1.45],[.95,2.2,.3,1],[-.85,2.3,-.35,1.05],[.1,2.25,-.95,.95]])BO(g,x,y,z,r,r*.8,r,V(.45,.66,.29),8);M[8]=E.mesh(g);
 /* mélèze : fuseau clair à étages souples */g=new Geo();g.cyl(null,0,0,0,.3,.12,8.8,7,C('#7a5a40'));for(const[y,r,h]of[[1.7,2.3,3],[3.6,1.85,2.8],[5.4,1.35,2.5],[7.1,.85,2.3]])g.cyl(null,0,y,0,r,.12,h,9,V(.58,.72,.36));M[9]=E.mesh(g);
 /* chêne vert : boule dense et sombre */g=new Geo();g.cyl(null,0,0,0,.36,.26,1.7,7,C('#54463a'));for(const[x,y,z,r]of[[0,3.2,0,2.1],[1.3,2.7,.4,1.4],[-1.2,2.8,-.5,1.45]])BO(g,x,y,z,r,r*.82,r,V(.29,.43,.24),9);M[10]=E.mesh(g);
 /* platane : tronc clair tacheté, grande couronne étalée */g=new Geo();g.cyl(null,0,0,0,.42,.32,3.8,9,C('#c9bfa2'));for(const[y,a]of[[1,.4],[2,2.4],[2.9,4.4]])g.box(null,Math.cos(a)*.36,y,Math.sin(a)*.36,.22,.4,.22,C('#a89a78'));for(const[x,y,z,r]of[[0,6,0,2.7],[1.9,5.3,.5,1.9],[-1.8,5.4,-.6,2],[.3,5.2,-1.9,1.8],[-.4,5.3,1.9,1.8]])BO(g,x,y,z,r,r*.78,r,V(.47,.68,.3),9);M[11]=E.mesh(g);
 /* roseaux : touffe de tiges et quelques plumets */g=new Geo();for(let k=0;k<13;k++){const a=k*2.4,d=.25+(k%4)*.28,h=1.3+(k%5)*.22,x=Math.cos(a)*d,z=Math.sin(a)*d;g.cyl(M4.trs(x,-.2,z,0,1,1,1),0,0,0,.05,.025,h,4,V(.58,.68,.32));if(k%3===0)g.cyl(null,x,h-.25,z,.075,.05,.42,5,C('#8a5f3a'))}M[12]=E.mesh(g);
 /* buisson fleuri */g=new Geo();BO(g,0,.55,0,1,.75,1,V(.4,.6,.28),8);BO(g,.7,.4,.3,.6,.5,.6,V(.44,.64,.3),7);for(let k=0;k<11;k++){const a=k*2.399,y=.55+(k%4)*.18;g.ball(null,Math.cos(a)*.85*(1.15-y*.4),y,Math.sin(a)*.85*(1.15-y*.4),.11,C(['#f28cb1','#fbf3e6','#e8505b'][k%3]),4)}M[13]=E.mesh(g);
 /* hêtre : couronne haute, étagée, vert tendre */g=new Geo();g.cyl(null,0,0,0,.36,.26,4,8,C('#9a9488'));for(const[x,y,z,r]of[[0,7.6,0,2],[.9,6.2,.5,2.1],[-1,6,-.4,2.1],[0,4.9,.9,1.8],[.3,4.9,-1.1,1.7]])BO(g,x,y,z,r,r*.8,r,V(.5,.72,.3),8);M[14]=E.mesh(g)}}
/* berges naturelles, vergers, forêts : ajoute ou change les essences après la plantation générale */
{const _pt=W.placeTrees;W.placeTrees=function(r){_pt.call(this,r);if(!C7.on()||!C7.rv)return;const T=this.towns,K=SOL.K;
 for(const t of this.trees){if(t.verger){t.t=ESP.POMMIER;t.s*=1.5;continue}if(t.av){if(t.t!==4)t.t=ESP.PLATANE;/* bord de mer : le palmier reste un palmier */continue}if(t.hd||t.t>4)continue;const rg=C7.region(t.x,t.z);
  if(rg==='alp'&&t.t===1&&t.c<.38)t.t=ESP.MELEZE;else if((rg==='pro'||rg==='azu'||rg==='mon')&&t.t===0)t.t=ESP.VERT;else if((rg==='nor'||rg==='idf'||rg==='cen')&&t.t===0&&t.c<.4)t.t=ESP.HETRE}
 const add=(x,z,s,ty)=>this.trees.push({x,z,s,t:ty,c:r(),ok:true});
 for(const rv of C7.rv){const P=rv.P;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L,n=Math.max(1,Math.round(L/16));
  for(let k=0;k<n;k++)for(const sd of[1,-1]){const q=r();if(q>.62)continue;const f=(k+r())/n,hw=a[2]+(b[2]-a[2])*f,cx=a[0]+(b[0]-a[0])*f,cz=a[1]+(b[1]-a[1])*f;
   /* on cherche le vrai bord de l'eau, puis on plante juste au-dessus */let o=hw-6,h=-1;for(;o<hw+26;o+=2){h=this.h0At(cx+nx*sd*o,cz+nz*sd*o);if(h>.15)break}if(h<.15||h>3)continue;const dd=q<.42?r()*1.5:5+r()*7,x=cx+nx*sd*(o+dd),z=cz+nz*sd*(o+dd);if(x<20||z<20||x>WD.MW-20||z>WD.MD-20)continue;
   if(T.some(t=>Math.abs(t.x-x)<t.Rs*1.1&&Math.abs(t.z-z)<t.Rs*1.1)||RD.near(x,z,7)||PONT.deckAt(x,z)!=null)continue;
   if(q<.42)for(let m=0;m<2;m++)add(x+(r()-.5)*3,z+(r()-.5)*3,.9+r()*.7,ESP.ROSEAU);else if(q<.55)add(x,z,.85+r()*.4,ESP.SAULE);else add(x,z,.7+r()*.6,ESP.BUISSON)}}}}}
