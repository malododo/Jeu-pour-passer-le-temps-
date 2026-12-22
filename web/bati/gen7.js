/* GÉNÉRATEUR DE BÂTIMENTS (refonte, phase 7) : assemble les pièces du kit selon des réglages.
   Repère : façade principale vers +z, largeur selon x, sol à y=0. Les murs sont construits en blanc et
   teintés par la couleur de l'instance (palette de la région) ; tout le reste a ses couleurs propres.
   Style cartoon : le volume entier est arrondi par ROND.plier (angles ronds, toit bombé), cheminées rondes. */
'use strict';
const GEN7={};
(function(){
const K=KIT,S=STYLE,col=(h,t=0)=>C(h,t),TW=C('#f4f1ea',1);/* mur blanc teinté par l'instance */
const sh=(h,k)=>K.shade(h,k);
/* façade percée d'une grille de baies ; renvoie la liste des trous pour les détails */
function grid(p,F,Wd,levels,bays,opt){const holes=[],T=[];const bw=Wd/bays;
 for(let e=0;e<levels.length;e++){const L=levels[e];for(let b=0;b<bays;b++){const u0=b*bw+(bw-L.l)/2;let item=L.at?L.at(b,bays):null;if(item==='none')continue;
   if(item&&item.k){holes.push(item.h);T.push(item);continue}
   const v0=L.v+L.al,v1=v0+L.h;holes.push([u0,v0,u0+L.l,v1]);T.push({k:'fen',h:[u0,v0,u0+L.l,v1],L,e,b})}}
 return{holes,T}}
/* ---------- bâtiment générique ---------- */
GEN7.bldg=function(p){const g=new Geo(),w=p.w,d=p.d,FL=p.F,V=[0];for(const h of FL)V.push(V[V.length-1]+h);const H=V[V.length-1];
 const trim=p.trim||'#ece4d2',rv=col(p.rv||'#cfc6b4'),me=p.me||'#f3efe6',faces=K.faces(w,d);
 const glass={dp:p.dp||S.P.tableau,me,mur:p.rvh||'#ddd3bf',rv:p.rv||'#cfc6b4'};
 // ----- façade avant -----
 const Fa=faces.av,bays=p.bays||Math.max(1,Math.round(w/(p.bayW||3))),bw=w/bays,lv=[];
 for(let e=1;e<FL.length;e++){const fh=FL[e],wl=Math.min(bw-.7,p.winL||1.15),wh=Math.min(fh-.9,p.winH||(fh*.62)),al=p.bal&&p.bal.includes(e)?.02:Math.min(.95,fh-wh-.35);lv.push({v:V[e],al,h:p.bal&&p.bal.includes(e)?Math.min(fh-.5,wh+.8):wh,l:wl,e})}
 const holes=[],items=[];
 // rez-de-chaussée
 const g0=p.rdc||'porte',door=Math.min(bays-1,Math.floor(bays/2));
 for(let b=0;b<bays;b++){const u0=b*bw;let h;
  if(g0==='boutique'){if(b===door&&p.entree){h=[u0+bw/2-.65,0,u0+bw/2+.65,2.5];items.push({k:'porte',h})}else{h=[u0+.35,.3,u0+bw-.35,Math.min(FL[0]-.6,3.3)];items.push({k:'vitrine',h,b})}}
  else if(g0==='cochere'&&b===door){h=[u0+bw/2-1.3,0,u0+bw/2+1.3,Math.min(FL[0]-.3,3.7)];items.push({k:'porte',h,cochere:1})}
  else if(g0==='garage'&&b===0&&bays>1){h=[u0+.4,0,u0+bw-.2,2.4];items.push({k:'garage',h})}
  else if(g0==='arcade'){h=[u0+.45,0,u0+bw-.45,FL[0]-.5];items.push({k:'arcade',h})}
  else if(b===door&&g0!=='plain'){h=[u0+bw/2-.6,0,u0+bw/2+.6,2.35];items.push({k:'porte',h})}
  else if(FL[0]>2.6){const wl=Math.min(bw-.8,p.winL||1.1),wh=Math.min(FL[0]-1.1,p.winH0||1.6);h=[u0+(bw-wl)/2,.9,u0+(bw+wl)/2,.9+wh];items.push({k:'fen',h,L:{e:0}})}
  if(h)holes.push(h)}
 for(const L of lv)for(let b=0;b<bays;b++){if(p.skip&&p.skip(L.e,b,bays))continue;const u0=b*bw+(bw-L.l)/2,h=[u0,L.v+L.al,u0+L.l,L.v+L.al+L.h];holes.push(h);items.push({k:'fen',h,L})}
 K.wall(g,Fa,w,H,holes,p.tint===false?col(p.mur||'#e8dcc4'):TW);
 /* lignes de pierre ou de brique, interrompues devant les ouvertures */
 const ligne=(v,h,s,c)=>{let u=0;for(const o of holes.filter(o=>v+h>o[1]-.05&&v<o[3]+.05).sort((a,b)=>a[0]-b[0])){if(o[0]-.1>u)K.fb(g,Fa,u,o[0]-.1,v,v+h,0,s,c);u=Math.max(u,o[2]+.1)}if(u<w)K.fb(g,Fa,u,w,v,v+h,0,s,c)};
 if(p.mat==='pierre'){const pc=col(sh(p.mur||'#e3d6bb',.8));for(let v=.45;v<FL[0]-.1;v+=.45)ligne(v,.05,.012,pc)}
 if(p.mat==='brique'){const bc=col(p.joint||'#e9dfcc');for(let v=.5;v<H-.3;v+=.7)ligne(v,.04,.008,bc)}
 for(const it of items){const[u0,v0,u1,v1]=it.h;
  if(it.k==='porte')K.door(g,Fa,u0,v0,u1,v1,{arc:.6,c:p.porte||'#5b4434',mur:p.rvh||'#ddd3bf',rv:p.rv,imposte:v1-v0>2.6,cadre:p.cadre||(p.mat==='pierre'?trim:null),dp:it.cochere?.45:.28});
  else if(it.k==='garage'){K.reveal(g,Fa,u0,v0,u1,v1,.2,rv);K.fq(g,Fa,u0,v0,u1,v1,-.2,col('#9a8c7a'));for(let v=v0+.3;v<v1;v+=.3)K.fb(g,Fa,u0,u1,v,v+.04,-.2,-.17,col('#857868'))}
  else if(it.k==='vitrine'){const cc=p.devanture||'#7a2e2e';K.reveal(g,Fa,u0,v0,u1,v1,.3,rv);K.fq(g,Fa,u0,v0,u1,v1,-.3,col(S.VITRE));K.fb(g,Fa,u0-.12,u1+.12,v1,v1+.55,0,.16,col(cc));K.fb(g,Fa,u0-.12,u0+.04,0,v1,0,.16,col(cc));K.fb(g,Fa,u1-.04,u1+.12,0,v1,0,.16,col(cc));K.fb(g,Fa,u0,u1,v0-.3,v0,0,.1,col(sh(cc,.8)));
   K.fb(g,Fa,u0+.25,u1-.25,v1+.12,v1+.42,.16,.19,col('#efe6cf'));if(p.store&&typeof POSE==='undefined'/* les stores viennent des devantures du décor */){const sc=it.b%2?p.store:'#efe6cf',sc2=it.b%2?'#efe6cf':p.store;for(let k=0;k<5;k++){const a=u0+(u1-u0)*k/5,b2=a+(u1-u0)/5;K.Q(g,K.P(Fa,a,v1+.05,.18),K.P(Fa,b2,v1+.05,.18),K.P(Fa,b2,v1-.5,1.3),K.P(Fa,a,v1-.5,1.3),col(k%2?sc:sc2),[0,1,1])}}}
  else if(it.k==='arcade'){K.arc(g,Fa,u0,u1,v1,(u1-u0)/2,TW,.004,1.5,col('#d9cdb4'));K.reveal(g,Fa,u0,v0,u1,v1,1.6,col('#d9cdb4'));K.fq(g,Fa,u0,v0,u1,v1,-1.6,col('#bfb39b'));const m2=(u0+u1)/2;K.fb(g,Fa,m2-.45,m2+.45,v0+.2,v0+2.3,-1.6,-1.55,col(S.VITRE))}
  else{const e=it.L.e,bal=p.bal&&p.bal.includes(e),noble=p.noble===e;K.win(g,Fa,u0,v0,u1,v1,{...glass,arc:p.arc??((p.wtype||'fr')==='fr'?.32:.2),type:p.wtype||'fr',bois:p.bois,volet:p.volet&&!(p.voletSkip&&p.voletSkip(e))?{c:p.volet,t:p.voletT||'persienne'}:null,linteau:p.linteau?{c:trim,cle:noble||p.cle,fronton:noble&&p.fronton}:null,garde:!bal&&p.garde&&e>0?{c:p.fer||'#2e3135'}:null,appui:bal?false:p.appui||trim})}}
 // décor de façade
 if(p.bandes)for(const e of p.bandes)K.band(g,Fa,w,V[e]-.06,.2,.1,trim);
 if(p.bal)for(const e of p.bal)K.balcon(g,Fa,p.balF?.35:0,p.balF?w-.35:w,V[e],{dalle:trim,fer:p.fer||'#2e3135',prof:p.balP||.7});
 if(p.chaines)for(const u of[0,w-.5])for(let v=FL[0];v<H-.2;v+=.62)K.fb(g,Fa,u+(Math.round(v/.62)%2?0:.08),u+.5,v,v+.3,0,.05,col(trim));
 if(p.colomb)K.colomb(g,Fa,w,p.colomb.v0||.6,H,FL.length,p.colomb.c,p.seed||1,holes);
 if(p.corniche)K.corniche(g,Fa,w,H,trim);
 if(p.genoise)K.genoise(g,Fa,w,H,p.genoise,p.tuile||'#b8643f');
 if(p.trompe){/* Nice : encadrements et bandeaux peints en trompe-l'œil */const tc=col(p.trompe);for(const it of items)if(it.k==='fen'){const[u0,v0,u1,v1]=it.h;K.fb(g,Fa,u0-.22,u0-.02,v0-.1,v1+.2,0,.01,tc);K.fb(g,Fa,u1+.02,u1+.22,v0-.1,v1+.2,0,.01,tc);K.fb(g,Fa,u0-.22,u1+.22,v1+.02,v1+.28,0,.012,tc)}}
 // ----- autres façades -----
 const HM=H+(p.corniche?.48:0)+(p.genoise?.3:0);/* les murs montent jusqu'au toit */
 const side=(F,L,mit)=>{if(mit){K.wall(g,F,L,HM,[],TW);return}const hs=[],n=Math.max(1,Math.round(L/4.2));for(let e=0;e<FL.length;e++)for(let b=0;b<n;b++){if((b+e)%2&&p.rare)continue;const u0=(b+.5)*L/n-.5,v0=V[e]+(e?Math.min(.9,FL[e]-1.9):.9);hs.push([u0,v0,u0+1,v0+Math.min(1.5,FL[e]-1.1)])}
  K.wall(g,F,L,HM,hs,TW);for(const h of hs)K.win(g,F,h[0],h[1],h[2],h[3],{...glass,arc:.28,type:'simple',bois:1,volet:p.volet?{c:p.volet,t:p.voletT||'persienne'}:null,appui:trim})};
 side(faces.ar,w,false);if(p.an!==1)side(faces.dr,d,!!p.mitoyen);if(p.an!==-1)side(faces.ga,d,!!p.mitoyen);
 if(p.an){/* immeuble d'angle : la seconde rue a une vraie façade, avec ses boutiques, ses balcons et sa corniche */const F=p.an>0?faces.dr:faces.ga,nb=Math.max(2,Math.round(d/(p.bayW||3))),b2=d/nb,hs=[],it2=[];
  for(let b=0;b<nb;b++){const u0=b*b2;let h;if(g0==='boutique'){h=[u0+.35,.3,u0+b2-.35,Math.min(FL[0]-.6,3.3)];it2.push({v:1,h,b})}else{const wl=Math.min(b2-.8,p.winL||1.1);h=[u0+(b2-wl)/2,.9,u0+(b2+wl)/2,Math.min(FL[0]-.3,2.5)];it2.push({h,e:0})}hs.push(h);
   for(const L of lv){const l=Math.min(L.l,b2-.7),q=[u0+(b2-l)/2,L.v+L.al,u0+(b2+l)/2,L.v+L.al+L.h];hs.push(q);it2.push({h:q,e:L.e})}}
  K.wall(g,F,d,HM,hs,p.tint===false?col(p.mur||'#e8dcc4'):TW);
  for(const o of it2){const[u0,v0,u1,v1]=o.h;if(o.v){const cc=p.devanture||'#7a2e2e';K.reveal(g,F,u0,v0,u1,v1,.3,rv);K.fq(g,F,u0,v0,u1,v1,-.3,col(S.VITRE));K.fb(g,F,u0-.12,u1+.12,v1,v1+.55,0,.16,col(cc));K.fb(g,F,u0-.12,u0+.04,0,v1,0,.16,col(cc));K.fb(g,F,u1-.04,u1+.12,0,v1,0,.16,col(cc));K.fb(g,F,u0,u1,v0-.3,v0,0,.1,col(sh(cc,.8)))}
   else{const bal=p.bal&&p.bal.includes(o.e);K.win(g,F,u0,v0,u1,v1,{...glass,arc:p.arc??((p.wtype||'fr')==='fr'?.32:.2),type:p.wtype||'fr',bois:p.bois,volet:p.volet?{c:p.volet,t:p.voletT||'persienne'}:null,linteau:p.linteau?{c:trim}:null,garde:!bal&&p.garde&&o.e>0?{c:p.fer||'#2e3135'}:null,appui:bal?false:p.appui||trim})}}
  if(p.bandes)for(const e of p.bandes)K.band(g,F,d,V[e]-.06,.2,.1,trim);if(p.bal)for(const e of p.bal)K.balcon(g,F,0,d,V[e],{dalle:trim,fer:p.fer||'#2e3135',prof:p.balP||.7});if(p.corniche)K.corniche(g,F,d,H,trim);if(p.genoise)K.genoise(g,F,d,H,p.genoise,p.tuile||'#b8643f')}
 if(p.genoise)K.genoise(g,faces.ar,w,H,p.genoise,p.tuile||'#b8643f');
 if(p.colomb){for(const fk of['dr','ga','ar'])K.colomb(g,faces[fk],fk==='ar'?w:d,p.colomb.v0||.6,H,FL.length,p.colomb.c,(p.seed||1)+fk.length,[])}
 // soubassement
 g.box(null,0,-.6,0,w+.1,.6+(p.socle||.25),d+.1,col(p.soubC||sh(p.mur||'#d8cbb0',.82)));
 // ----- toit -----
 const R=p.roof||{t:'gable'},rc=R.c||'#a2583c';let top=H;
 if(R.t==='mansard'){const luc=[];for(let b=0;b<bays;b++){luc.push({u:-w/2+b*bw+bw/2,side:1});if(!p.mitoyen||true)luc.push({u:-w/2+b*bw+bw/2,side:-1})}
  if(p.corniche)top=H+.48;K.mansard(g,w,d,top,{ardoise:R.c2||'#5f6873',zinc:rc,lucarnes:R.noLuc?[]:luc,lucMur:R.lucMur||'#e8dcc4',me});top+=3.1}
 else if(R.t==='flat'){K.flat(g,w,d,H+(p.corniche?.48:0),{c:'#9a9890',acro:R.acro||'#e2ded4'})}
 else if(R.t==='hip'){const rh=K.hip(g,w+.1,d+.1,H+(p.corniche?.48:0)+(p.genoise?.3:0),{c:rc,pente:R.pente||.55,debord:R.debord??.45,ep:.24,cotes:KIT.lite?0:R.cotes||.62});top=H+rh;if(R.ridgeRound)g.cyl(null,0,H+rh+.1,0,.18,.18,.01,6,col(sh(rc,.85)))}
 else{const ax=R.axis||'x',rh=K.gable(g,w,d,H+(p.genoise?.3:0)+(p.corniche?.48:0),{axis:ax,c:rc,pente:R.pente||.6,debord:R.debord??.4,debordPignon:R.dp??.25,mur:R.pignon||p.mur||'#e8dcc4',cotes:KIT.lite?0:Math.max(.62,(R.cotes||.3)*1.6),ep:R.ep||.24});top=H+rh;
  // faîtage arrondi (style dessiné)
  const L=(ax==='x'?w:d)+((R.dp??.25)*2)+.2,mR=new Float32Array(ax==='x'?[0,-1,0,0,1,0,0,0,0,0,1,0,-L/2,H+(p.genoise?.3:0)+(p.corniche?.48:0)+rh+.2,0,1]:[1,0,0,0,0,0,1,0,0,-1,0,0,0,H+(p.genoise?.3:0)+(p.corniche?.48:0)+rh+.2,-L/2,1]);g.cyl(mR,0,0,0,.2,.2,L,8,col(sh(rc,.82)));
  if(R.lucarnes&&ax==='x'){for(let b=0;b<bays;b+=R.lucarnes){const u=-w/2+b*bw+bw/2,zf=d/2-.2,F2=K.face(u-.6,H+.25,zf,0,1);K.wall(g,F2,1.2,1.4,[[.15,.15,1.05,1.25]],TW);K.win(g,F2,.15,.15,1.05,1.25,{...glass,dp:.12,appui:false,bois:1});
   K.Q(g,[u-.78,H+1.62,zf+.15],[u,H+2.15,zf+.15],[u,H+2.15,zf-1.6],[u-.78,H+1.62,zf-1.6],col(rc),[-1,1,0]);K.Q(g,[u,H+2.15,zf+.15],[u+.78,H+1.62,zf+.15],[u+.78,H+1.62,zf-1.6],[u,H+2.15,zf-1.6],col(rc),[1,1,0])}}}
 if(p.ep)EPO.facade(g,p,{Fa,items,FL,w,H});
 // ----- tout le volume est courbé d'un bloc : angles ronds et sommet du toit bombé -----
 {const rr=Math.min(p.coin||(p.mitoyen?1.5:2.1),Math.min(w,d)*.25);let ym=0;for(let q=1;q<g.p.length;q+=3)if(g.p[q]>ym)ym=g.p[q];const flat=R.t==='flat';
  ROND.plier(g,{w,d,gros:p.an?{sx:p.an,r:Math.min(3.8,Math.min(w,d)*.42)}:null,r:rr,seg:KIT.lite?1:2,top:ym,k:flat?0:Math.min(1.5,(ym-H)*.45)});if(!flat)top-=.42*Math.min(1.5,(ym-H)*.45)}
 // cheminées rondes et bombées
 const nc=p.chem??Math.max(1,Math.round(w/8));for(let k=0;k<nc;k++){const x=-w/2+(k+.5)*w/nc,z=p.mitoyen?-d/4:-d*.15,h0=(R.t==='flat'?H+.5:top-1.2);const ns=KIT.lite?7:12;g.cyl(null,x,h0-.6,z,.46,.38,2.5,ns,col(p.chemC||'#d9cfbd'));g.cyl(null,x,h0+1.9,z,.5,.46,.2,ns,col(sh(p.chemC||'#d9cfbd',1.08)));if(p.mitrons!==false){g.cyl(null,x-.15,h0+2.08,z,.1,.09,.35,6,col('#b5633f'));g.cyl(null,x+.15,h0+2.08,z,.1,.09,.3,6,col('#b5633f'))}}
 // extras
 if(p.tour){/* tourelle d'angle à toit conique (villas balnéaires, hôtels) */const x=w/2-.6,z=d/2-.6,rr=1.6,th=H+2.2;g.cyl(null,x,0,z,rr,rr,th,12,TW);const nw=6;for(let k=0;k<nw;k++){const a=k/nw*6.283;g.box(null,x+Math.cos(a)*(rr+.01),th-2.6,z+Math.sin(a)*(rr+.01),.05,1.4,.5,col(S.VITRE))}g.cyl(null,x,th,z,rr+.35,.05,3.4,12,col(R.c2||rc));g.cyl(null,x,th+3.3,z,.08,.02,.8,5,col('#3b3f42'))}
 if(p.terrasse){g.box(null,0,0,d/2+p.terrasse/2,w*.9,.25,p.terrasse,col('#d8cbb0'));for(let x=-w*.45;x<=w*.45;x+=.5)g.box(null,x,.25,d/2+p.terrasse-.1,.08,.9,.08,col('#e8e0d0'));g.box(null,0,1.1,d/2+p.terrasse-.1,w*.9,.08,.12,col('#e8e0d0'))}
 if(p.pergola){g.box(null,0,2.6,d/2+1.6,w*.7,.15,3,col('#8a6a48'));for(const x of[-w*.33,w*.33])g.cyl(null,x,0,d/2+3,.1,.1,2.6,6,col('#8a6a48'));g.box(null,0,2.75,d/2+1.6,w*.72,.25,3.1,col('#5f7f3e'))}
 if(p.enseigne){g.box(null,0,FL[0]+.2,d/2+.25,Math.min(w-1,6),.7,.12,col(p.enseigne))}
 if(p.ep)EPO.toit(g,p,{w,d,H,top,R});
 g.H=top;return g};
})();
