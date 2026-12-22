/* KIT DE PIÈCES (refonte, phase 2 puis phase 7) : façades vraiment percées, fenêtres en creux,
   encadrements, volets, balcons, corniches, colombages et toits modélisés.
   Repère d'un bâtiment : emprise centrée en (0,0), largeur w selon x (façade sur rue), profondeur d selon z,
   façade principale tournée vers +z, sol à y=0.
   Une « face » F est un plan vertical : origine o (coin bas-gauche vu de l'extérieur) et normale sortante N ;
   un point de la face s'écrit (u le long de la façade, v en hauteur, s en saillie). */
'use strict';
const KIT={};
(function(){
const col=(h,t=0)=>C(h,t);
const shade=(hex,k)=>{const n=parseInt(hex.slice(1),16);const f=v=>Math.max(0,Math.min(255,Math.round(v*k)));return'#'+((1<<24)|(f(n>>16)<<16)|(f(n>>8&255)<<8)|f(n&255)).toString(16).slice(1)};
KIT.shade=shade;
/* face : o=[x,y,z], N=[nx,nz] unitaire et horizontal ; U = direction le long de la façade (de gauche à droite vu de dehors) */
function face(ox,oy,oz,nx,nz){return{o:[ox,oy,oz],N:[nx,nz],U:[nz,-nx]}}
KIT.face=face;
/* les quatre faces d'un volume w×d posé en y0 */
KIT.faces=(w,d,y0=0)=>({av:face(-w/2,y0,d/2,0,1),ar:face(w/2,y0,-d/2,0,-1),dr:face(w/2,y0,d/2,1,0),ga:face(-w/2,y0,-d/2,-1,0)});
function P(F,u,v,s){return[F.o[0]+F.U[0]*u+F.N[0]*s,F.o[1]+v,F.o[2]+F.U[1]*u+F.N[1]*s]}
KIT.P=P;
/* quadrilatère orienté : on inverse l'ordre si la normale ne va pas dans le sens voulu */
function Q(g,a,b,c,d,cl,n){let m=Geo.nrm(a,b,c);if(!(m[0]||m[1]||m[2])){/* deux premiers points confondus : on part du coin opposé, sinon la normale serait nulle (face noire) */const t=a,u=b;a=c;b=d;c=t;d=u;m=Geo.nrm(a,b,c);if(!(m[0]||m[1]||m[2]))return}
 if(n&&m[0]*n[0]+m[1]*n[1]+m[2]*n[2]<0)g.quad(null,c,b,a,d,cl);else g.quad(null,a,b,c,d,cl)}
function T3(g,a,b,c,cl,n){const m=Geo.nrm(a,b,c);if(n&&m[0]*n[0]+m[1]*n[1]+m[2]*n[2]<0)g.tri(null,a,c,b,cl);else g.tri(null,a,b,c,cl)}
KIT.Q=Q;KIT.T3=T3;
const N3=F=>[F.N[0],0,F.N[1]],U3=F=>[F.U[0],0,F.U[1]];
/* rectangle à plat sur la face, en saillie s */
function fq(g,F,u0,v0,u1,v1,s,cl){Q(g,P(F,u0,v0,s),P(F,u1,v0,s),P(F,u1,v1,s),P(F,u0,v1,s),cl,N3(F))}
KIT.fq=fq;
/* boîte collée à la face, de la saillie s0 à s1 */
function fb(g,F,u0,u1,v0,v1,s0,s1,cl,top){if(KIT.lite&&F.N){const sm=Math.max(s0,s1),sn=Math.min(s0,s1),vl=Math.min(v0,v1),vh=Math.max(v0,v1);fq(g,F,u0,vl,u1,vh,sm,cl);if(sm-sn>.09)Q(g,P(F,u0,vh,sn),P(F,u1,vh,sn),P(F,u1,vh,sm),P(F,u0,vh,sm),top||cl,[0,1,0]);if(sm-sn>.3){Q(g,P(F,u0,vl,sn),P(F,u0,vl,sm),P(F,u0,vh,sm),P(F,u0,vh,sn),cl,U3(F).map(x=>-x));Q(g,P(F,u1,vl,sn),P(F,u1,vl,sm),P(F,u1,vh,sm),P(F,u1,vh,sn),cl,U3(F))}return}const a=P(F,u0,v0,s0),b=P(F,u1,v1,s1);const x0=Math.min(a[0],b[0]),x1=Math.max(a[0],b[0]),z0=Math.min(a[2],b[2]),z1=Math.max(a[2],b[2]);
 g.box(null,(x0+x1)/2,Math.min(v0,v1)+F.o[1],(z0+z1)/2,Math.max(.001,x1-x0),Math.abs(v1-v0),Math.max(.001,z1-z0),cl,top)}
KIT.fb=fb;
/* mur percé : remplit le rectangle [0,w]×[0,h] sauf les trous (u0,v0,u1,v1), en regroupant les cases par rangée */
function wall(g,F,w,h,holes,cl){const us=new Set([0,w]),vs=new Set([0,h]);for(const o of holes){us.add(o[0]);us.add(o[2]);vs.add(o[1]);vs.add(o[3])}
 const U=[...us].filter(x=>x>=0&&x<=w).sort((a,b)=>a-b),V=[...vs].filter(x=>x>=0&&x<=h).sort((a,b)=>a-b);
 for(let j=0;j<V.length-1;j++){const v0=V[j],v1=V[j+1],vm=(v0+v1)/2;let run=null;
  for(let i=0;i<U.length-1;i++){const um=(U[i]+U[i+1])/2,hole=holes.some(o=>um>o[0]&&um<o[2]&&vm>o[1]&&vm<o[3]);
   if(!hole){if(run==null)run=U[i]}else if(run!=null){fq(g,F,run,v0,U[i],v1,0,cl);run=null}}
  if(run!=null)fq(g,F,run,v0,U[U.length-1],v1,0,cl)}}
KIT.wall=wall;
/* tableau (embrasure) d'une ouverture : 4 faces intérieures de profondeur dp */
function reveal(g,F,u0,v0,u1,v1,dp,cl){const n=N3(F),u=U3(F);
 Q(g,P(F,u0,v0,0),P(F,u0,v1,0),P(F,u0,v1,-dp),P(F,u0,v0,-dp),cl,u);
 Q(g,P(F,u1,v0,0),P(F,u1,v1,0),P(F,u1,v1,-dp),P(F,u1,v0,-dp),cl,[-u[0],0,-u[2]]);
 Q(g,P(F,u0,v1,0),P(F,u1,v1,0),P(F,u1,v1,-dp),P(F,u0,v1,-dp),cl,[0,-1,0]);
 Q(g,P(F,u0,v0,0),P(F,u1,v0,0),P(F,u1,v0,-dp),P(F,u0,v0,-dp),cl,[0,1,0])}
KIT.reveal=reveal;
/* fenêtre complète dans un trou déjà découpé.
   o : {dp profondeur, me menuiserie, vi vitre, bois:nb de petits bois, type:'fr'|'simple'|'atelier', volet:{c,t:'battant'|'persienne'}, appui, linteau:{c,cle}, garde:{c} } */
/* angles du haut arrondis : un écoinçon courbe comble chaque coin de l'ouverture, au nu du mur */
function arc(g,F,u0,u1,v1,r,cl,s=.004,dp=0,ci){const n=KIT.lite?2:5,N=N3(F);for(const e of[-1,1]){const uc=e<0?u0+r:u1-r,k=P(F,e<0?u0:u1,v1,s);let pv=null;for(let i=0;i<=n;i++){const a=i/n*Math.PI/2,u=uc+e*Math.sin(a)*r,v=v1-r+Math.cos(a)*r,q=P(F,u,v,s);if(pv){T3(g,k,pv[0],q,cl,N);if(dp&&!KIT.lite)Q(g,pv[0],q,P(F,u,v,-dp),P(F,pv[1],pv[2],-dp),ci||cl,[-e*F.U[0],-1,-e*F.U[1]])}pv=[q,u,v]}}}
KIT.arc=arc;
function win(g,F,u0,v0,u1,v1,o){if(o.arc)arc(g,F,u0,u1,v1,Math.min(o.arc,(u1-u0)/2,(v1-v0)*.4),col(o.arcC||'#f4f1ea',o.arcC?0:1),.004,(o.dp||STYLE.P.tableau)-.05);const dp=o.dp||STYLE.P.tableau,me=col(o.me||'#efe9dc'),vi=col(o.vi||STYLE.VITRE),rv=col(o.rv||shade(o.mur||'#d8cbb0',.86)),w=u1-u0,h=v1-v0,f=.07;
 reveal(g,F,u0,v0,u1,v1,dp,rv);const s=-dp+.03;fq(g,F,u0,v0,u1,v1,-dp,vi);
 // cadre dormant
 if(KIT.lite){if(o.type!=='simple'&&w>.7)fq(g,F,(u0+u1)/2-.04,v0,(u0+u1)/2+.04,v1,s+.02,me)}else{fb(g,F,u0,u1,v0,v0+f,s-.02,s+.04,me);fb(g,F,u0,u1,v1-f,v1,s-.02,s+.04,me);fb(g,F,u0,u0+f,v0,v1,s-.02,s+.04,me);fb(g,F,u1-f,u1,v0,v1,s-.02,s+.04,me)}
 if(!KIT.lite&&o.type!=='simple'&&w>.7){const um=(u0+u1)/2;fb(g,F,um-.04,um+.04,v0,v1,s-.02,s+.04,me)}
 if(!KIT.lite&&o.type==='atelier'){for(let k=1;k<4;k++){const uu=u0+w*k/4;fb(g,F,uu-.025,uu+.025,v0,v1,s-.01,s+.03,me)}}
 const nb=KIT.lite?0:o.bois??(h>1.6?2:1);for(let k=1;k<=nb;k++){const vv=v0+h*k/(nb+1);fb(g,F,u0,u1,vv-.025,vv+.025,s-.01,s+.03,me)}
 if(!KIT.lite&&o.imposte){const vv=v1-h*.22;fb(g,F,u0,u1,vv-.04,vv+.04,s-.02,s+.04,me)}
 // appui saillant
 if(o.appui!==false){const ac=col(o.appui||shade(o.mur||'#d8cbb0',.94));if(KIT.lite)fq(g,F,u0-.08,v0-.1,u1+.08,v0,.06,ac);else fb(g,F,u0-.08,u1+.08,v0-.1,v0,-.02,.12,ac,col(shade(o.appui||o.mur||'#d8cbb0',1.03)))}
 // linteau, arc ou clé
 if(o.linteau){const lc=col(o.linteau.c||shade(o.mur||'#d8cbb0',1.04));fb(g,F,u0-.12,u1+.12,v1,v1+.2,0,.04,lc);if(o.linteau.cle)fb(g,F,(u0+u1)/2-.13,(u0+u1)/2+.13,v1-.02,v1+.3,0,.07,lc);
  if(o.linteau.fronton){const a=P(F,u0-.18,v1+.22,.07),b=P(F,u1+.18,v1+.22,.07),c=P(F,(u0+u1)/2,v1+.62,.07);T3(g,a,b,c,lc,N3(F));fb(g,F,u0-.2,u1+.2,v1+.2,v1+.26,0,.12,lc)}}
 // garde-corps de porte-fenêtre (balconnet)
 if(o.garde){const gc=col(o.garde.c||'#2e3135'),gh=.95;fb(g,F,u0,u1,v0+gh-.05,v0+gh,.02,.1,gc);if(KIT.lite)fq(g,F,u0,v0+.12,u1,v0+gh-.05,.05,col(shade(o.garde.c||'#2e3135',1.25)));else fb(g,F,u0,u1,v0+.12,v0+.17,.02,.08,gc);for(let uu=u0+.12;uu<u1-.05;uu+=.16)fb(g,F,uu-.015,uu+.015,v0+.12,v0+gh,.04,.07,gc)}
 // volets ouverts contre le mur
 if(o.volet){const vc=col(o.volet.c),vd=col(shade(o.volet.c,.8)),hw=w/2;for(const sd of[-1,1]){const a=sd<0?u0-hw-.02:u1+.02,b=a+hw;if(KIT.lite){fq(g,F,a,v0,b,v1,.05,vc);continue}fb(g,F,a,b,v0,v1,.02,.07,vc);
   if(KIT.lite){}else if(o.volet.t==='persienne'){for(let vv=v0+.17;vv<v1-.1;vv+=.21)fb(g,F,a+.05,b-.05,vv,vv+.03,.07,.085,vd)}
   else{for(const t of[.18,.5,.82])fb(g,F,a+.04,b-.04,v0+h*t-.04,v0+h*t+.04,.07,.09,vd);fb(g,F,a+.06,b-.06,v0+.12,v1-.12,.07,.075,vd)}}}}
KIT.win=win;KIT.lite=0;
/* porte : battants en bois à panneaux, imposte vitrée, encadrement */
function door(g,F,u0,v0,u1,v1,o){if(o.arc)arc(g,F,u0,u1,v1,Math.min(o.arc,(u1-u0)/2),col('#f4f1ea',1),.004,(o.dp||.3)-.05);const dp=o.dp||.3,wc=col(o.c||'#6b4a2a'),dk=col(shade(o.c||'#6b4a2a',.78)),rv=col(o.rv||shade(o.mur||'#d8cbb0',.84)),w=u1-u0,h=v1-v0;
 reveal(g,F,u0,v0,u1,v1,dp,rv);const ih=o.imposte?h*.2:0;fq(g,F,u0,v0,u1,v1-ih,-dp,wc);if(ih){fq(g,F,u0,v1-ih,u1,v1,-dp,col(STYLE.VITRE));fb(g,F,u0,u1,v1-ih-.06,v1-ih,-dp,-dp+.06,dk)}
 const n=w>1.6?2:1;for(let k=0;k<n;k++){const a=u0+w*k/n,b=a+w/n;fb(g,F,a+.12,b-.12,v0+.2,v0+(h-ih)*.45,-dp,-dp+.05,dk);fb(g,F,a+.12,b-.12,v0+(h-ih)*.55,v1-ih-.15,-dp,-dp+.05,dk)}
 if(n>1){const um=(u0+u1)/2;fb(g,F,um-.03,um+.03,v0,v1-ih,-dp,-dp+.06,dk)}
 if(o.cadre){const cc=col(o.cadre);fb(g,F,u0-.22,u0,v0,v1+.22,0,.06,cc);fb(g,F,u1,u1+.22,v0,v1+.22,0,.06,cc);fb(g,F,u0-.22,u1+.22,v1,v1+.25,0,.08,cc)}}
KIT.door=door;
/* bandeau ou corniche le long d'une face */
KIT.band=(g,F,w,v,h,s,c,c2)=>fb(g,F,-s*.6,w+s*.6,v,v+h,0,s,col(c),col(c2||shade(c,1.05)));
KIT.corniche=(g,F,w,v,c)=>{const cl=col(c),ct=col(shade(c,1.06)),cd=col(shade(c,.82));fb(g,F,-.1,w+.1,v,v+.18,0,.16,cl);fb(g,F,-.22,w+.22,v+.18,v+.3,0,.3,cd);fb(g,F,-.32,w+.32,v+.3,v+.48,0,.42,cl,ct)};
/* bossages / refends : lignes horizontales en creux sur le soubassement */
KIT.refends=(g,F,w,v0,v1,c)=>{const cd=col(shade(c,.8));for(let v=v0+.45;v<v1-.1;v+=.45)fb(g,F,0,w,v,v+.05,0,.012,cd)};
/* balcon filant ou balconnet : dalle, consoles, garde-corps en fer forgé */
KIT.balcon=(g,F,u0,u1,v,o)=>{const dc=col(o.dalle||'#ddd2bd'),gc=col(o.fer||'#2e3135'),pr=o.prof||.75,gh=1.0;
 fb(g,F,u0,u1,v-.16,v,0,pr,dc,col(shade(o.dalle||'#ddd2bd',1.05)));for(let u=u0+.4;u<u1-.2;u+=1.6)fb(g,F,u-.12,u+.12,v-.55,v-.16,0,pr*.7,dc);
 fb(g,F,u0,u1,v+gh-.05,v+gh,pr-.08,pr,gc);fb(g,F,u0,u1,v+.08,v+.13,pr-.07,pr-.02,gc);for(const uu of[u0,u1])fb(g,F,uu-.03,uu+.03,v,v+gh,0,pr,gc);
 const cs=[[u0,v,pr-.06],[u1,v,pr-.06]];for(let u=u0+.15;u<u1-.08;u+=.17)fb(g,F,u-.014,u+.014,v+.08,v+gh,pr-.065,pr-.035,gc);
 for(const uu of[u0,u1]){fb(g,F,uu-.025,uu+.025,v+gh-.05,v+gh,0,pr,gc)}};
/* colombages : poteaux, sablières par étage et décharges en croix ou en biais (pas de 0,55 à 0,75 m) */
KIT.colomb=(g,F,w,v0,v1,etages,c,seed,holes=[])=>{const bc=col(c),t=.18,s=.05,hit=(u,v)=>holes.some(o=>u>o[0]-.02&&u<o[2]+.02&&v>o[1]-.02&&v<o[3]+.02);let r=seed*9301+49297;const rnd=()=>(r=(r*9301+49297)%233280)/233280;
 const eh=(v1-v0)/etages;for(let e=0;e<=etages;e++){const v=v0+e*eh;fb(g,F,-.02,w+.02,v-(e?t/2:0),v+(e<etages?t/2:0)+(e?0:t/2),0,s,bc)}
 const step=.6+rnd()*.15,n=Math.max(2,Math.round(w/step));
 for(let e=0;e<etages;e++){const a=v0+e*eh+t/2,b=v0+(e+1)*eh-t/2;for(let k=0;k<=n;k++){const u=w*k/n;if(k>0&&k<n&&hit(u,(a+b)/2))continue;fb(g,F,Math.max(-.02,u-t/2),Math.min(w+.02,u+t/2),a,b,0,s,bc)}
  for(let k=0;k<n;k++){const ua=w*k/n+t/2,ub=w*(k+1)/n-t/2,um=(ua+ub)/2;if(hit(um,(a+b)/2)||hit(ua+.05,a+.1)||hit(ub-.05,b-.1))continue;const md=rnd();
   const brace=(x0,y0,x1,y1)=>{const du=x1-x0,dv=y1-y0,L=Math.hypot(du,dv),pu=-dv/L*t*.42,pv=du/L*t*.42;Q(g,P(F,x0+pu,y0+pv,s),P(F,x1+pu,y1+pv,s),P(F,x1-pu,y1-pv,s),P(F,x0-pu,y0-pv,s),bc,N3(F))};
   if(md<.35){brace(ua,a,ub,b);brace(ua,b,ub,a)}else if(md<.7)brace(ua,a,ub,b);else if(md<.85)brace(ua,b,ub,a)}}};
/* ---------- toits ---------- */
/* toit à deux pans épais avec débords ; faîtage selon x (axis 'x') ou selon z ; pignons dans la couleur du mur */
KIT.gable=(g,w,d,H,o)=>{const ax=o.axis||'x',pit=o.pente||.6,ov=o.debord??.4,ep=o.ep||.22,rc=col(o.c),ru=col(shade(o.c,.62)),wc=col(o.mur||'#ddd',0);
 const W2=(ax==='x'?w:d)/2,D2=(ax==='x'?d:w)/2,rh=D2*pit;const M=(a,b,c)=>ax==='x'?[a,b,c]:[c,b,a];
 const y0=H-ov*pit,ext=W2+(o.debordPignon??ov*.6);
 for(const sd of[1,-1]){const a=M(-ext,y0,sd*(D2+ov)),b=M(ext,y0,sd*(D2+ov)),c=M(ext,H+rh,0),d2=M(-ext,H+rh,0);const up=ax==='x'?[0,1,sd*pit]:[sd*pit,1,0];
  Q(g,[a[0],a[1]+ep,a[2]],[b[0],b[1]+ep,b[2]],[c[0],c[1]+ep,c[2]],[d2[0],d2[1]+ep,d2[2]],rc,up);Q(g,a,b,c,d2,ru,[-up[0],-1,-up[2]]);
  Q(g,a,b,[b[0],b[1]+ep,b[2]],[a[0],a[1]+ep,a[2]],ru,ax==='x'?[0,0,sd]:[sd,0,0]);
  for(const e of[-1,1]){const p=M(e*ext,y0,sd*(D2+ov)),q=M(e*ext,H+rh,0);Q(g,p,q,[q[0],q[1]+ep,q[2]],[p[0],p[1]+ep,p[2]],ru,ax==='x'?[e,0,0]:[0,0,e])}
  if(o.cotes){const n=Math.round(ext*2/o.cotes);for(let k=0;k<n;k++){const t=-ext+(k+.5)*ext*2/n,cw=o.cotes*.22;const A=M(t-cw,y0+ep,sd*(D2+ov)),B=M(t+cw,y0+ep,sd*(D2+ov)),Cc=M(t+cw,H+rh+ep,0),Dd=M(t-cw,H+rh+ep,0);
   const lift=.06;Q(g,[A[0],A[1]+lift,A[2]],[B[0],B[1]+lift,B[2]],[Cc[0],Cc[1]+lift,Cc[2]],[Dd[0],Dd[1]+lift,Dd[2]],col(shade(o.c,k%2?.9:1.08)),up)}}}
 // pignons
 for(const e of[-1,1]){const a=M(e*W2,H,D2),b=M(e*W2,H,-D2),c=M(e*W2,H+rh,0);T3(g,a,b,c,wc,ax==='x'?[e,0,0]:[0,0,e])}
 // faîtage
 const r0=M(-ext,H+rh+ep-.05,0);g.box(null,ax==='x'?0:r0[0],H+rh+ep-.06,ax==='x'?0:0,ax==='x'?ext*2:.26,.14,ax==='x'?.26:ext*2,col(shade(o.c,.85)));
 return rh};
/* toit en croupe (4 pans) */
KIT.hip=(g,w,d,H,o)=>{const pit=o.pente||.6,ov=o.debord??.4,ep=o.ep||.2,rc=col(o.c),ru=col(shade(o.c,.62));const W2=w/2+ov,D2=d/2+ov,m=Math.min(W2,D2),rh=m*pit,y0=H-ov*pit;
 const rx=Math.max(0,W2-m),rz=Math.max(0,D2-m),top=H+rh-ov*pit;const pts=[[-W2,y0,D2],[W2,y0,D2],[W2,y0,-D2],[-W2,y0,-D2]],rid=[[-rx,top,rz],[rx,top,rz],[rx,top,-rz],[-rx,top,-rz]];
 for(let k=0;k<4;k++){const a=pts[k],b=pts[(k+1)%4],c=rid[(k+1)%4],d2=rid[k],n=[[0,1,1],[1,1,0],[0,1,-1],[-1,1,0]][k];const L=p=>[p[0],p[1]+ep,p[2]];
  if(Math.hypot(c[0]-d2[0],c[2]-d2[2])>.01)Q(g,L(a),L(b),L(c),L(d2),rc,n);else T3(g,L(a),L(b),L(c),rc,n);Q(g,a,b,L(b),L(a),ru,[n[0],0,n[2]]);
  /* mêmes rangs de tuiles que sur les toits à deux pans, coupés le long des arêtiers */if(o.cotes){const B=Math.hypot(b[0]-a[0],b[2]-a[2]),ux=(b[0]-a[0])/B,uz=(b[2]-a[2])/B,nb=Math.max(2,Math.round(B/o.cotes)),cw=o.cotes*.22,ix=-n[0]*m,iz=-n[2]*m,hh=top-y0;for(let q=0;q<nb;q++){const t=(q+.5)*B/nb,f=Math.min(1,Math.min(t,B-t)/m)*.985;if(f<.06)continue;const G=(u,v)=>[a[0]+ux*u+ix*v,a[1]+ep+.05+hh*v,a[2]+uz*u+iz*v];Q(g,G(t-cw,0),G(t+cw,0),G(t+cw,f),G(t-cw,f),col(shade(o.c,q%2?.9:1.08)),n)}}
  if(Math.hypot(c[0]-d2[0],c[2]-d2[2])>.01)Q(g,a,b,c,d2,ru,[-n[0],-1,-n[2]]);else T3(g,a,b,c,ru,[-n[0],-1,-n[2]])}
 if(rx>0||rz>0)g.box(null,0,top+ep-.06,0,rx*2+.26,.14,rz*2+.26,col(shade(o.c,.85)));return rh};
/* toit mansardé parisien : brisis en ardoise presque vertical avec lucarnes, terrasson en zinc */
KIT.mansard=(g,w,d,H,o)=>{const hb=o.hb||3.1,ins=o.ins||.75,sl=col(o.ardoise||'#5f6873'),zc=col(o.zinc||'#8f9aa3'),zd=col(shade(o.zinc||'#8f9aa3',.75)),gh=o.lucH||1.5;
 const W2=w/2,D2=d/2,w2=W2-ins,d2=D2-ins,top=H+hb;
 // brisis
 const Bp=[[-W2,H,D2],[W2,H,D2],[W2,H,-D2],[-W2,H,-D2]],Tp=[[-w2,top,d2],[w2,top,d2],[w2,top,-d2],[-w2,top,-d2]];
 for(let k=0;k<4;k++){const n=[[0,.3,1],[1,.3,0],[0,.3,-1],[-1,.3,0]][k];Q(g,Bp[k],Bp[(k+1)%4],Tp[(k+1)%4],Tp[k],sl,n)}
 // bourrelet de zinc entre brisis et terrasson
 g.box(null,0,top-.06,0,w2*2+.12,.12,d2*2+.12,zd);
 // terrasson faiblement pentu
 const th=Math.min(d2,w2)*.28;KIT.hip(g,w2*2+.1,d2*2+.1,top+.06,{c:o.zinc||'#8f9aa3',pente:.28,debord:0,ep:.08});
 // lucarnes : petit volume en pierre qui sort du brisis, fenêtre, fronton et toit à deux pans
 for(const L of o.lucarnes||[]){const sd=L.side||1,u=L.u,lw=o.lucW||1.15,y0=H+.3,zf=sd*(D2-.12),zb=sd*(d2-.2),mc=o.lucMur||'#e8dcc4',mur=col(mc),xc=sd>0?u:-u;
  const F=sd>0?face(xc-lw/2,y0,zf,0,1):face(xc+lw/2,y0,zf,0,-1);
  wall(g,F,lw,gh,[[.16,.16,lw-.16,gh-.12]],mur);win(g,F,.16,.16,lw-.16,gh-.12,{dp:.14,me:o.me,mur:mc,appui:false,bois:1});
  for(const e of[-1,1]){const x=xc+e*lw/2;Q(g,[x,y0,zf],[x,y0+gh,zf],[x,y0+gh,zb],[x,y0,zb],mur,[e,0,0])}
  const yt=y0+gh,yr=yt+.5,xl=xc-lw/2-.12,xr=xc+lw/2+.12,z1=zf+sd*.14;
  T3(g,[xl+.12,yt,zf+sd*.005],[xr-.12,yt,zf+sd*.005],[xc,yr-.06,zf+sd*.005],mur,[0,0,sd]);
  for(const e of[-1,1]){const xe=e<0?xl:xr;Q(g,[xe,yt-.04,z1],[xc,yr,z1],[xc,yr,zb],[xe,yt-.04,zb],zc,[e,1,0]);Q(g,[xe,yt-.12,z1],[xc,yr-.08,z1],[xc,yr-.08,zb],[xe,yt-.12,zb],zd,[-e,-1,0])}
  Q(g,[xl,yt-.12,z1],[xc,yr-.08,z1],[xc,yr,z1],[xl,yt-.04,z1],zd,[0,0,sd]);Q(g,[xc,yr-.08,z1],[xr,yt-.12,z1],[xr,yt-.04,z1],[xc,yr,z1],zd,[0,0,sd])}
 return top+th};
/* toit plat avec acrotère */
KIT.flat=(g,w,d,H,o)=>{const c=col(o.c||'#9a9890'),a=col(o.acro||'#d9d6ce');g.box(null,0,H,0,w,.08,d,c);for(const[x,z,ww,dd]of[[0,d/2-.12,w,.24],[0,-d/2+.12,w,.24],[w/2-.12,0,.24,d],[-w/2+.12,0,.24,d]])g.box(null,x,H,z,ww,.55,dd,a);return .55};
/* génoise provençale : 2 ou 3 rangs de tuiles en encorbellement sous l'égout */
KIT.genoise=(g,F,w,v,rangs,c)=>{const tc=col(c),td=col(shade(c,.7));for(let r=0;r<rangs;r++){const s0=r*.1,vv=v+r*.12;fb(g,F,-.05,w+.05,vv,vv+.12,s0,s0+.12,td);if(KIT.lite)fq(g,F,-.05,vv+.02,w+.05,vv+.12,s0+.13,tc);else for(let u=.06;u<w;u+=.16)fb(g,F,u,u+.1,vv+.02,vv+.12,s0+.1,s0+.14,tc)}};
/* cheminée avec couronnement et mitrons */
KIT.chem=(g,x,z,y0,h,w,d,c,pots)=>{const cl=col(c),ct=col(shade(c,1.1));g.box(null,x,y0,z,w,h,d,cl);g.box(null,x,y0+h,z,w+.14,.14,d+.14,ct);for(let k=0;k<(pots||0);k++){const px=x-w/2+(k+.5)*w/pots;g.cyl(null,px,y0+h+.14,z,.11,.09,.35,7,col('#b5633f'))}};
})();
