/* FORMES ARRONDIES (refonte, phase 7) : courbe un bâtiment entier au lieu d'ajouter des colonnettes.
   1. en plan : le rectangle w×d devient un rectangle à angles ronds de rayon r. Tout ce qui longe la façade
      (mur, socle, bandeau, corniche, balcon, avant-toit) tourne avec lui, car chaque carré autour du centre
      de l'angle est envoyé sur un cercle ;
   2. en hauteur : le sommet du toit est bombé.
   Les triangles qui traversent une zone courbe sont d'abord découpés ; les normales suivent la courbe. */
'use strict';
const ROND={};
(function(){
ROND.plier=function(g,o){/* o.gros : un angle plus arrondi que les autres (immeuble d'angle) */const G=o.gros,gx=G?o.w/2-G.r:0,gz=G?o.d/2-G.r:0,cx0=o.w/2-o.r,cz0=o.d/2-o.r,cx=G?Math.min(cx0,gx):cx0,cz=G?Math.min(cz0,gz):cz0,r=o.r,n=o.seg||3,top=o.top||0,k=o.k||0,yb=top-k;
 const map=q=>{let x=q[0],y=q[1],z=q[2];const gr=G&&x*G.sx>0&&z>0,cx=gr?gx:cx0,cz=gr?gz:cz0;const ax=Math.abs(x)-cx,az=Math.abs(z)-cz;
  if(ax>0&&az>0){const m=Math.max(ax,az),a=Math.min(ax,az)/m*Math.PI/4,c=m*Math.cos(a),s=m*Math.sin(a);x=Math.sign(x)*(cx+(ax>=az?c:s));z=Math.sign(z)*(cz+(ax>=az?s:c))}
  if(k&&y>yb){const t=(y-yb)/k;y=yb+k*(t<1?t-t*t*.42:.58+(t-1)*.16)}
  return[x,y,z]};
 /* plans de coupe : seulement là où la surface se courbe */
 const px=[],pz=[],py=[];for(let i=0;i<n;i++)for(const s of[-1,1]){px.push(s*(cx0+r*i/n));pz.push(s*(cz0+r*i/n))}if(G){const m=n+2;for(let i=0;i<m;i++){px.push(G.sx*(gx+G.r*i/m));pz.push(gz+G.r*i/m)}}
 if(k)for(let i=0;i<n;i++)py.push(yb+k*i/n);
 const CS=g.c.length/g.vc,P=g.p,Cc=g.c,I=g.i,out=new Geo(),keys=new Map();
 const cut=(T,ax,v)=>{const R=[];for(const t of T){const d=t.map(q=>q[ax]-v);if(Math.max(...d)<1e-4||Math.min(...d)>-1e-4){R.push(t);continue}
   const A=[],B=[];for(let i=0;i<3;i++){const a=t[i],b=t[(i+1)%3],da=d[i],db=d[(i+1)%3];if(da<=1e-4)A.push(a);if(da>=-1e-4)B.push(a);if((da<-1e-4&&db>1e-4)||(da>1e-4&&db<-1e-4)){const f=da/(da-db),m=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f];m[ax]=v;A.push(m);B.push(m)}}
   for(const L of[A,B])for(let i=1;i<L.length-1;i++)R.push([L[0],L[i],L[i+1]])}return R};
 const E1=.02;
 for(let q=0;q<I.length;q+=3){const id=[I[q],I[q+1],I[q+2]];let T=[id.map(j=>[P[j*3],P[j*3+1],P[j*3+2]])];const t=T[0];
  const mx=Math.max(...t.map(v=>Math.abs(v[0]))),mz=Math.max(...t.map(v=>Math.abs(v[2]))),my=Math.max(...t.map(v=>v[1]));
  const coin=mx>cx+1e-4&&mz>cz+1e-4,haut=k&&my>yb;
  if(coin){for(const v of px)T=cut(T,0,v);for(const v of pz)T=cut(T,2,v)}
  if(haut)for(const v of py)T=cut(T,1,v);
  const col=Cc.slice(id[0]*CS,id[0]*CS+CS);
  for(const s of T){const nf=Geo.nrm(s[0],s[1],s[2]);if(!(nf[0]||nf[1]||nf[2])||nf[0]!==nf[0])continue;
   for(let i=0;i<3;i++){const a=s[i];let nn=nf;const m=map(a);
    if(coin||haut){const b=s[(i+1)%3],c=s[(i+2)%3],st=u=>{const e=[u[0]-a[0],u[1]-a[1],u[2]-a[2]],L=Math.hypot(...e)||1,f=Math.min(1,E1/L);return map([a[0]+e[0]*f,a[1]+e[1]*f,a[2]+e[2]*f])};const w=Geo.nrm(m,st(b),st(c));if(w[0]===w[0]&&(w[0]||w[1]||w[2]))nn=w}
    const key=m.map(v=>Math.round(v*500)).join()+'|'+nn.map(v=>Math.round(v*20)).join()+'|'+col.join();let j=keys.get(key);
    if(j===undefined){j=out.vc;keys.set(key,j);out.p.push(m[0],m[1],m[2]);out.n.push(nn[0],nn[1],nn[2]);for(const v of col)out.c.push(v)}out.i.push(j)}}}
 g.p=out.p;g.n=out.n;g.c=out.c;g.i=out.i;return g};
/* mur unitaire à angles ronds, pour les bâtiments lointains */
ROND.boite=()=>{/* quatre murs et quatre angles arrondis ; le dessous et les découpes inutiles ne sont plus dessinés (34 triangles au lieu de 130) */const g=new Geo(),c=C('#ffffff',1),r=.15,L=[];for(let q=0;q<4;q++){const a0=q*Math.PI/2,ox=[.5-r,-.5+r,-.5+r,.5-r][q],oz=[.5-r,.5-r,-.5+r,-.5+r][q];for(let k=0;k<3;k++){const a=a0+k*Math.PI/4;L.push([ox+Math.cos(a)*r,oz+Math.sin(a)*r,Math.cos(a),Math.sin(a)])}}
 const n=L.length;for(let i=0;i<n;i++){const A=L[i],B=L[(i+1)%n],k=g.vc;g.v(null,A[0],0,A[1],A[2],0,A[3],c);g.v(null,A[0],1,A[1],A[2],0,A[3],c);g.v(null,B[0],1,B[1],B[2],0,B[3],c);g.v(null,B[0],0,B[1],B[2],0,B[3],c);g.i.push(k,k+1,k+2,k,k+2,k+3)}const k=g.vc;for(const p of L)g.v(null,p[0],1,p[1],0,1,0,c);for(let i=1;i<n-1;i++)g.i.push(k,k+i+1,k+i);return E.mesh(g)};
})();
