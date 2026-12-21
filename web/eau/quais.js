/* QUAIS DE PIERRE (refonte, phase 5) : murs verticaux continus, margelle, parapet et pavage du quai
   le long de la Seine à Paris (deux rives et île de la Cité), à Rouen, et autour des bassins du Vieux-Port et du port de Nice.
   Les berges sont trouvées en coupe : là où le terrain passe de l'eau à la terre. */
'use strict';
const QUAI={walls:[],mesh:null};
(function(){
const LV=1.3;/* hauteur du terrain qui marque le bord de l'eau */
/* coupes perpendiculaires à un axe : renvoie les points de berge, rangés par ordre de traversée */
function sections(axis,half){const out=[];for(let i=0;i<axis.length;i++){const a=axis[Math.max(0,i-1)],b=axis[Math.min(axis.length-1,i+1)],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1,nx=-dz/l,nz=dx/l,c=axis[i];
  const T=[];let prev=null;for(let v=-half;v<=half;v+=.5){const x=c.x+nx*v,z=c.z+nz*v,w=W.h0At(x,z)<LV;if(prev!==null&&w!==prev)T.push({x,z,v,toWater:w,nx:w?nx:-nx,nz:w?nz:-nz});prev=w}out.push(T)}return out}
/* relie les points de berge d'une coupe à l'autre en murs continus */
function chain(secs){const walls=[];let open=[];for(const T of secs){const next=[];for(const p of T){let best=null,bd=18;for(const w of open){const q=w[w.length-1];if(q.toWater!==p.toWater)continue;const d=Math.hypot(q.x-p.x,q.z-p.z);if(d<bd){bd=d;best=w}}
  if(best){best.push(p);next.push(best);open=open.filter(w=>w!==best)}else{const w=[p];walls.push(w);next.push(w)}}open=next}return walls.filter(w=>w.length>=4)}
QUAI.find=function(){QUAI.walls=[];
 // Paris : la Seine dessinée par le cadre de Paris
 const P=W.towns[0];if(P&&P.pf&&P.seine){const F=P.pf,ax=[];for(let u=P.seine.uMin+20;u<=P.seine.uMax-20;u+=3){const q=F.L2W(u,F.vr(u));ax.push(q)}QUAI.walls.push(...chain(sections(ax,140)).map(w=>({pts:w,town:'Paris'})))}
 // Rouen et les autres grandes villes sur la Seine ou le Rhône : axe du fleuve dans la ville
 if(C7.rv)for(const t of W.towns){if(t.tier>1||t.tier===0)continue;for(const rv of C7.rv){if(rv.n!=='Seine'&&rv.n!=='Rhône'&&rv.n!=='Saône')continue;const ax=[];for(const p of rv.P){if(Math.hypot(p[0]-t.x,p[1]-t.z)<t.Rs*1.25)ax.push({x:p[0],z:p[1]})}
  if(ax.length<4)continue;const dense=[];for(let i=0;i<ax.length-1;i++){const a=ax[i],b=ax[i+1],L=Math.hypot(b.x-a.x,b.z-a.z),n=Math.max(1,Math.ceil(L/5));for(let k=0;k<n;k++)dense.push({x:a.x+(b.x-a.x)*k/n,z:a.z+(b.z-a.z)*k/n})}
  QUAI.walls.push(...chain(sections(dense,160)).map(w=>({pts:w,town:t.name})))}}
 // bassins des ports : contour par coupes le long de l'axe du bassin
 for(const h of C7.harbors||[]){const ax=[];for(let s=-h.L*.5;s<=h.L*.5;s+=5)ax.push({x:h.x+h.ux*s,z:h.z+h.uz*s});QUAI.walls.push(...chain(sections(ax,h.W*.5+70)).map(w=>({pts:w,town:h.town})))}
 // soudure des tronçons d'un même mur dont les bouts se touchent
 for(let pass=0;pass<4;pass++){let ch=false;for(const A of QUAI.walls){if(A.dead)continue;for(const B of QUAI.walls){if(B===A||B.dead||B.town!==A.town)continue;const a=A.pts[A.pts.length-1],b=B.pts[0];if(a.toWater===b.toWater&&Math.hypot(a.x-b.x,a.z-b.z)<22){A.pts.push(...B.pts);B.dead=true;ch=true}}}if(!ch)break}
 QUAI.walls=QUAI.walls.filter(w=>!w.dead);QUAI.lisser();return QUAI.walls.length};
/* ligne du quai : une courbe douce et continue. On lisse la berge, puis on avance la courbe vers l'eau
   juste assez pour envelopper les avancées ; le pavage (largeur L) comble les creux jusqu'à la terre. */
QUAI.lisser=function(){const gau=(A,s)=>{const R=s*2,n=A.length;return A.map((_,i)=>{let a=0,b=0;const m=Math.min(R,i,n-1-i);for(let j=-m;j<=m;j++){const w=Math.exp(-j*j/(2*s*s));a+=A[i+j]*w;b+=w}return a/b})};
 const out=[];for(const w of QUAI.walls){let run=[w.pts[0]];const runs=[run];for(let i=1;i<w.pts.length;i++){const a=w.pts[i-1],b=w.pts[i];if(Math.hypot(a.x-b.x,a.z-b.z)>22)runs.push(run=[]);run.push(b)}
  for(const p of runs){if(p.length<2)continue;const n=p.length,st=Math.max(1,p.reduce((s,q,i)=>i?s+Math.hypot(q.x-p[i-1].x,q.z-p[i-1].z):0,0)/n),sg=Math.max(2,Math.round(26/st)),K=sg*2;
   const X=gau(p.map(q=>q.x),sg),Z=gau(p.map(q=>q.z),sg);const nr=(X,Z,i)=>{const a=Math.max(0,i-1),b=Math.min(n-1,i+1);let x=-(Z[b]-Z[a]),z=X[b]-X[a];const l=Math.hypot(x,z);if(l<1e-6)return[p[i].nx,p[i].nz];x/=l;z/=l;return x*p[i].nx+z*p[i].nz<0?[-x,-z]:[x,z]};
   const N=p.map((_,i)=>nr(X,Z,i)),D=p.map((q,i)=>(q.x-X[i])*N[i][0]+(q.z-Z[i])*N[i][1]);const hi=p.map((_,i)=>{let m=0;for(let j=Math.max(0,i-K);j<=Math.min(n-1,i+K);j++)m=Math.max(m,D[j]);return Math.min(m,16)}),lo=p.map((_,i)=>{let m=0;for(let j=Math.max(0,i-K);j<=Math.min(n-1,i+K);j++)m=Math.min(m,D[j]);return m});
   const O=gau(hi,sg),X2=X.map((x,i)=>x+N[i][0]*O[i]),Z2=Z.map((z,i)=>z+N[i][1]*O[i]);
   const pts=p.map((q,i)=>{const m=nr(X2,Z2,i);return{...q,x:X2[i],z:Z2[i],nx:m[0],nz:m[1],L:Math.min(45,8+O[i]-lo[i])}});
   const T=pts.map(q=>{let t=2.3;for(const k of[7,q.L]){t=Math.max(t,Math.min(6,W.hAt(q.x-q.nx*k,q.z-q.nz*k)))}return t}),T2=gau(T,sg);pts.forEach((q,i)=>q.top=T2[i]+.05);out.push({pts,town:w.town})}}
 /* largeur du pavage : jusqu'à la terre ferme, ou jusqu'au quai d'en face sur une île étroite */
 const cell=new Map(),kk=(x,z)=>Math.floor(x/12)+','+Math.floor(z/12);for(const w of out)for(const q of w.pts){const k=kk(q.x,q.z);let a=cell.get(k);if(!a)cell.set(k,a=[]);a.push(q)}
 const face=(x,z,q)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const o of cell.get(kk(x+i*12,z+j*12))||[])if(o.nx*q.nx+o.nz*q.nz<.2&&Math.hypot(o.x-x,o.z-z)<5)return true;return false};
 for(const w of out){const Ls=w.pts.map(q=>{let L=14.5;for(let s=2;s<=70;s+=2){const x=q.x-q.nx*s,z=q.z-q.nz*s;if(face(x,z,q)){L=Math.min(L,Math.max(2,s/2+1));break}if(s>16)break}return L});
  w.pts.forEach((q,i)=>{let m=99;for(let j=Math.max(0,i-2);j<=Math.min(Ls.length-1,i+2);j++)m=Math.min(m,Ls[j]);q.L=m})}
 QUAI.walls=out};
/* devant le mur, le lit du fleuve est creusé ; derrière, la terre monte jusqu'au niveau du quai */
QUAI.creuser=function(){const G=WD.G,NX=WD.NX,NZ=WD.NZ,D=new Map();for(const w of QUAI.walls){const p=w.pts;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i];if(Math.hypot(b.x-a.x,b.z-a.z)>22)continue;const R=48,dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz||1e-6;
  for(let j=Math.max(0,Math.floor((Math.min(a.z,b.z)-R)/G));j<=Math.min(NZ-1,Math.ceil((Math.max(a.z,b.z)+R)/G));j++)for(let k=Math.max(0,Math.floor((Math.min(a.x,b.x)-R)/G));k<=Math.min(NX-1,Math.ceil((Math.max(a.x,b.x)+R)/G));k++){const x=k*G-a.x,z=j*G-a.z,q=Math.max(0,Math.min(1,(x*dx+z*dz)/l2)),d=Math.hypot(x-dx*q,z-dz*q);if(d>R)continue;const f=(x*dx+z*dz)/l2,bout=(i===1&&f<0)||(i===p.length-1&&f>1);const id=j*NX+k,o=D.get(id);if(!o||d<o[0])D.set(id,[d,x*a.nx+z*a.nz,a.top,bout,w.town==='Paris'])}}}
 let x0=1e9,x1=0,z0=1e9,z1=0;for(const[id,[d,s,top,bout,paris]]of D){const h=W.Hh[id];let v=h;if(bout&&d>4)continue;if(s>0){if(d>20)continue;if(typeof PONT!=='undefined'&&PONT.deckAt(id%NX*G,Math.floor(id/NX)*G)!=null&&h<0)continue;v=Math.min(h,s<3?-1.2:-2.2)}else{if(h<top-.15)v=top-.12;else if(!paris)v=Math.min(h,top-.12+Math.max(0,-s-15)*.75)}if(v!==h){W.Hh[id]=v;if(W.H0)W.H0[id]=v;const x=id%NX,z=Math.floor(id/NX);x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}}
 /* un jardin public ne peut pas se trouver dans un bassin */for(const t of W.towns)if(t.parks)t.parks=t.parks.filter(p=>{for(let k=0;k<12;k++)for(const f of[0,.6,1])if(W.hAt(p.x+Math.cos(k*.5236)*p.r*f,p.z+Math.sin(k*.5236)*p.r*f)<.9)return false;return true});
 return x1>x0?[x0,z0,x1,z1]:null};
QUAI.build=function(){QUAI.dirty=false;const g=new Geo(),gp=new Geo(),stone=C('#d6c9ad'),joint=C('#b9ab8f'),cope=C('#e4d9c3'),pave=C('#cbbd9f',0),para=C('#d9ceb6');
 for(const W2 of QUAI.walls){const p=W2.pts;for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1];if(Math.hypot(b.x-a.x,b.z-a.z)>22)continue;
   const top=(a.top+b.top)/2;
   if(typeof PONT!=='undefined'&&PONT.deckAt&&(PONT.deckAt(a.x,a.z)!=null&&PONT.deckAt(b.x,b.z)!=null)){/* sous un pont : mur seul */}
   const n=[a.nx,0,a.nz];KIT.Q(g,[a.x,a.top,a.z],[b.x,b.top,b.z],[b.x,-1.6,b.z],[a.x,-1.6,a.z],stone,n);
   KIT.Q(g,[a.x-a.nx*.3,-.35,a.z-a.nz*.3],[b.x-b.nx*.3,-.35,b.z-b.nz*.3],[b.x+b.nx*13,-4.2,b.z+b.nz*13],[a.x+a.nx*13,-4.2,a.z+a.nz*13],C('#6f7a68'),[0,1,0]);/* pied du mur sous l'eau */
   for(let y=.4;y<top-.2;y+=.9)KIT.Q(g,[a.x+a.nx*.02,y+.06,a.z+a.nz*.02],[b.x+b.nx*.02,y+.06,b.z+b.nz*.02],[b.x+b.nx*.02,y,b.z+b.nz*.02],[a.x+a.nx*.02,y,a.z+a.nz*.02],joint,n);
   // margelle débordante et pavage du quai jusqu'à 8 m côté terre
   const A2={x:a.x-a.nx*a.L,z:a.z-a.nz*a.L},B2={x:b.x-b.nx*b.L,z:b.z-b.nz*b.L};KIT.Q(g,[a.x+a.nx*.25,a.top+.18,a.z+a.nz*.25],[b.x+b.nx*.25,b.top+.18,b.z+b.nz*.25],[b.x-b.nx*.5,b.top+.18,b.z-b.nz*.5],[a.x-a.nx*.5,a.top+.18,a.z-a.nz*.5],cope,[0,1,0]);
   KIT.Q(g,[a.x+a.nx*.25,a.top+.18,a.z+a.nz*.25],[b.x+b.nx*.25,b.top+.18,b.z+b.nz*.25],[b.x+b.nx*.25,b.top-.1,b.z+b.nz*.25],[a.x+a.nx*.25,a.top-.1,a.z+a.nz*.25],cope,n);
   KIT.Q(gp,[a.x-a.nx*.5,a.top+.02,a.z-a.nz*.5],[b.x-b.nx*.5,b.top+.02,b.z-b.nz*.5],[B2.x,b.top+.02,B2.z],[A2.x,a.top+.02,A2.z],pave,[0,1,0]);
   // parapet en pierre (interrompu au droit des ponts)
   if(!(PONT.deckAt&&(PONT.deckAt(a.x-a.nx*2,a.z-a.nz*2)!=null||PONT.deckAt(b.x-b.nx*2,b.z-b.nz*2)!=null))){const o=-.15;
    KIT.Q(g,[a.x+a.nx*o,a.top+.95,a.z+a.nz*o],[b.x+b.nx*o,b.top+.95,b.z+b.nz*o],[b.x+b.nx*o,b.top+.18,b.z+b.nz*o],[a.x+a.nx*o,a.top+.18,a.z+a.nz*o],para,n);
    KIT.Q(g,[a.x+a.nx*(o-.4),a.top+.95,a.z+a.nz*(o-.4)],[b.x+b.nx*(o-.4),b.top+.95,b.z+b.nz*(o-.4)],[b.x+b.nx*(o-.4),b.top+.18,b.z+b.nz*(o-.4)],[a.x+a.nx*(o-.4),a.top+.18,a.z+a.nz*(o-.4)],para,[-n[0],0,-n[2]]);
    KIT.Q(g,[a.x+a.nx*o,a.top+.95,a.z+a.nz*o],[b.x+b.nx*o,b.top+.95,b.z+b.nz*o],[b.x+b.nx*(o-.4),b.top+.95,b.z+b.nz*(o-.4)],[a.x+a.nx*(o-.4),a.top+.95,a.z+a.nz*(o-.4)],cope,[0,1,0])}}}
 if(QUAI.mesh)E.update(QUAI.mesh,g);else QUAI.mesh=E.mesh(g,true);if(QUAI.sol)E.update(QUAI.sol,gp);else QUAI.sol=E.mesh(gp,true);QUAI.tri=g.i.length/3};
/* contrôle : le mur de quai de la Seine à Paris est-il continu ? (plus grand trou le long des berges) */
QUAI.check=function(){const pw=QUAI.walls.filter(w=>w.town==='Paris');let len=0,gaps=0;const G=[];for(const w of pw){for(let i=1;i<w.pts.length;i++){const d=Math.hypot(w.pts[i].x-w.pts[i-1].x,w.pts[i].z-w.pts[i-1].z);if(d>22){gaps++;if(G.length<6)G.push([w.pts[i].x|0,w.pts[i].z|0,d|0])}else len+=d}}return{murs_paris:pw.length,longueur_m:Math.round(len),trous:gaps,ex:G,longueurs:pw.map(w=>w.pts.length).sort((a,b)=>b-a).slice(0,8),murs_total:QUAI.walls.length}};
})();
