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
/* mailles du terrain proches d'un mur, et côté du mur où se trouve un point (positif : l'eau) */
QUAI.mailles=function(){if(QUAI.mm&&QUAI.mw===QUAI.walls)return QUAI.mm;QUAI.mw=QUAI.walls;const M=QUAI.mm=new Map(),G=WD.G,NX=WD.NX;for(const w of QUAI.walls){const p=w.pts;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i];if(Math.hypot(b.x-a.x,b.z-a.z)>22)continue;const s=[a,b,i===1,i===p.length-1],R=6;
  for(let j=Math.floor((Math.min(a.z,b.z)-R)/G);j<=Math.floor((Math.max(a.z,b.z)+R)/G);j++)for(let k=Math.floor((Math.min(a.x,b.x)-R)/G);k<=Math.floor((Math.max(a.x,b.x)+R)/G);k++){const id=j*NX+k;let l=M.get(id);if(!l)M.set(id,l=[]);l.push(s)}}}return M};
QUAI.cote=function(L,x,z){let bd=1e9,r=null;for(const[a,b,d0,d1]of L){const dx=b.x-a.x,dz=b.z-a.z,f=((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1e-6),q=Math.max(0,Math.min(1,f)),d=Math.hypot(x-a.x-dx*q,z-a.z-dz*q);if(d<bd){bd=d;r=(d0&&f<0)||(d1&&f>1)?null:((x-a.x)*a.nx+(z-a.z)*a.nz>0?d:-d)}}return r};
/* pas de quai de pierre en pleine campagne : on ne garde que les longueurs bordées de maisons, ailleurs la berge reste naturelle */
QUAI.enVille=function(){const S=90,B=new Set();for(const t of W.towns)for(const l of t.slots||[])B.add(Math.floor(l.x/S)+','+Math.floor(l.z/S));if(!B.size)return;
 const pres=q=>{const x=Math.floor((q.x-q.nx*45)/S),z=Math.floor((q.z-q.nz*45)/S);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(B.has((x+i)+','+(z+j)))return true;return false};const out=[];
 for(const w of QUAI.walls){const p=w.pts,k=p.map(pres),st=Math.max(1,p.reduce((s,q,i)=>i?s+Math.hypot(q.x-p[i-1].x,q.z-p[i-1].z):0,0)/p.length);let last=-1;for(let i=0;i<p.length;i++)if(k[i]){if(last>=0&&(i-last)*st<220)for(let j=last;j<i;j++)k[j]=true;last=i}
  let run=null;for(let i=0;i<=p.length;i++){if(i<p.length&&k[i])(run=run||[]).push(p[i]);else if(run){if(run.length*st>70)out.push({pts:run,town:w.town});run=null}}}QUAI.walls=out;
 /* fond de bassin : deux murs qui se font face et s'arrêtent côte à côte sont reliés par un mur de fond */
 for(let pass=0;pass<8;pass++){let ok=false;for(const A of QUAI.walls){for(const B of QUAI.walls){if(A.town!==B.town)continue;for(const ea of[0,1])for(const eb of[0,1]){if(ok||(A===B&&ea===eb)||(A===B&&A.pts.length<20))continue;const a=A.pts[ea?A.pts.length-1:0],b=B.pts[eb?B.pts.length-1:0],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);if(d<4||d>45||A.ferme)continue;let nx=-dz/d,nz=dx/d;const mx=(a.x+b.x)/2,mz=(a.z+b.z)/2;
   const eau=s=>W.h0At(mx+nx*s,mz+nz*s)<LV;if(!eau(9)&&eau(-9)){nx=-nx;nz=-nz}if(!eau(9)||eau(-14))continue;if(PONT.deckAt(mx,mz)!=null)continue;const n=Math.max(1,Math.round(d/3)),M=[];for(let k=1;k<n;k++)M.push({...a,x:a.x+dx*k/n,z:a.z+dz*k/n,nx,nz});
   if(A===B){A.pts=ea?[...A.pts,...M]:[...M.reverse(),...A.pts];A.ferme=true}else{const P=ea?A.pts:A.pts.slice().reverse(),Q=eb?B.pts.slice().reverse():B.pts;A.pts=[...P,...M,...Q];QUAI.walls=QUAI.walls.filter(w=>w!==B)}ok=true}if(ok)break}if(ok)break}if(!ok)break}};
QUAI.find=function(){QUAI.walls=[];
 // Paris : la Seine dessinée par le cadre de Paris
 const P=W.towns[0];if(P&&P.pf&&P.seine){const F=P.pf,ax=[];for(let u=P.seine.uMin+20;u<=P.seine.uMax-20;u+=3){const q=F.L2W(u,F.vr(u));ax.push(q)}QUAI.walls.push(...chain(sections(ax,140)).map(w=>({pts:w,town:'Paris'})))}
 // Rouen et les autres grandes villes sur la Seine ou le Rhône : axe du fleuve dans la ville
 if(C7.rv)for(const t of W.towns){if(t.tier>2||t.tier===0)continue;for(const rv of C7.rv){if(/^Lac/.test(rv.n))continue;const ax=[];for(const p of rv.P){if(Math.hypot(p[0]-t.x,p[1]-t.z)<t.Rs*1.25)ax.push({x:p[0],z:p[1]})}
  if(ax.length<4)continue;const dense=[];for(let i=0;i<ax.length-1;i++){const a=ax[i],b=ax[i+1],L=Math.hypot(b.x-a.x,b.z-a.z),n=Math.max(1,Math.ceil(L/5));for(let k=0;k<n;k++)dense.push({x:a.x+(b.x-a.x)*k/n,z:a.z+(b.z-a.z)*k/n})}
  QUAI.walls.push(...chain(sections(dense,160)).map(w=>({pts:w,town:t.name})))}}
 // bassins des ports : contour par coupes le long de l'axe du bassin
 for(const h of C7.harbors||[]){const ax=[];for(let s=-h.L*.5;s<=h.L*.5;s+=5)ax.push({x:h.x+h.ux*s,z:h.z+h.uz*s});QUAI.walls.push(...chain(sections(ax,h.W*.5+70)).map(w=>({pts:w,town:h.town})))}
 // soudure des tronçons d'un même mur dont les bouts se touchent
 for(let pass=0;pass<4;pass++){let ch=false;for(const A of QUAI.walls){if(A.dead)continue;for(const B of QUAI.walls){if(B===A||B.dead||B.town!==A.town)continue;const a=A.pts[A.pts.length-1],b=B.pts[0];if(a.toWater===b.toWater&&Math.hypot(a.x-b.x,a.z-b.z)<22){A.pts.push(...B.pts);B.dead=true;ch=true}}}if(!ch)break}
 QUAI.walls=QUAI.walls.filter(w=>!w.dead);QUAI.enVille();QUAI.lisser();return QUAI.walls.length};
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
  w.pts.forEach((q,i)=>{let m=99;for(let j=Math.max(0,i-2);j<=Math.min(Ls.length-1,i+2);j++)m=Math.min(m,Ls[j]);q.L=Math.max(6.6,m)})}
 QUAI.walls=out};
/* devant le mur, le lit du fleuve est creusé ; derrière, la terre monte jusqu'au niveau du quai */
QUAI.creuser=function(){const G=WD.G,NX=WD.NX,NZ=WD.NZ,D=new Map();for(const w of QUAI.walls){const p=w.pts;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i];if(Math.hypot(b.x-a.x,b.z-a.z)>22)continue;const R=48,dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz||1e-6;
  for(let j=Math.max(0,Math.floor((Math.min(a.z,b.z)-R)/G));j<=Math.min(NZ-1,Math.ceil((Math.max(a.z,b.z)+R)/G));j++)for(let k=Math.max(0,Math.floor((Math.min(a.x,b.x)-R)/G));k<=Math.min(NX-1,Math.ceil((Math.max(a.x,b.x)+R)/G));k++){const x=k*G-a.x,z=j*G-a.z,q=Math.max(0,Math.min(1,(x*dx+z*dz)/l2)),d=Math.hypot(x-dx*q,z-dz*q);if(d>R)continue;const f=(x*dx+z*dz)/l2,bout=(i===1&&f<0)||(i===p.length-1&&f>1);const id=j*NX+k,o=D.get(id);if(!o||d<o[0])D.set(id,[d,x*a.nx+z*a.nz,a.top,bout,w.town==='Paris'])}}}
 let x0=1e9,x1=0,z0=1e9,z1=0;for(const[id,[d,s,top,bout,paris]]of D){const h=W.Hh[id];let v=h;if(bout&&(s>0||d>4))continue;if(s>0){if(d>20)continue;if(typeof PONT!=='undefined'&&PONT.deckAt(id%NX*G,Math.floor(id/NX)*G)!=null&&h<0)continue;v=Math.min(h,s<3?-1.2:-2.2)}else{if(h<top-.15)v=top-.12;else if(!paris)v=Math.min(h,top-.12+Math.max(0,-s-15)*.75)}if(v!==h){W.Hh[id]=v;if(W.H0)W.H0[id]=v;const x=id%NX,z=Math.floor(id/NX);x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}}
 /* un jardin public ne peut pas se trouver dans un bassin */for(const t of W.towns)if(t.parks)t.parks=t.parks.filter(p=>{for(let k=0;k<12;k++)for(const f of[0,.6,1])if(W.hAt(p.x+Math.cos(k*.5236)*p.r*f,p.z+Math.sin(k*.5236)*p.r*f)<.9)return false;return true});
 return x1>x0?[x0,z0,x1,z1]:null};
QUAI.tops=function(){QUAI.ym=null;
 /* le dessus du mur suit le sol réel juste derrière lui : plus de marche ni de terre qui dépasse le long du parapet */
 for(const w of QUAI.walls){const p=w.pts,n=p.length,T=p.map(q=>{let t=2.3;for(const k of[3.5,5.5])t=Math.max(t,Math.min(6.5,W.hAt(q.x-q.nx*k,q.z-q.nz*k)));return t}),N0=p.length;/* moyenne douce, jamais le point le plus haut des voisins : la dalle ne recouvre plus la rue */p.forEach((q,i)=>{let a=0,b=0;const R=Math.min(4,i,N0-1-i);for(let j=-R;j<=R;j++){a+=T[i+j];b++}q.top=Math.min(T[i]+.35,Math.max(T[i],a/b))+.04})}
 /* cases proches d'un mur : hauteur du pavage */const M=QUAI.ym=new Map();for(const w of QUAI.walls)for(const q of w.pts){const R=16;for(let i=Math.floor((q.x-R)/12);i<=Math.floor((q.x+R)/12);i++)for(let j=Math.floor((q.z-R)/12);j<=Math.floor((q.z+R)/12);j++){const k=i*100003+j;let L=M.get(k);if(!L)M.set(k,L=[]);L.push(q)}}};
/* profil du pavage à la distance o derrière le mur, et hauteur du quai en un point (null ailleurs) */
QUAI.pro=(q,o,h)=>o<4?q.top+.02:Math.max(h+.02,q.top+.02-Math.max(0,o-4)*.45);
QUAI.ySol=function(x,z){if(!QUAI.ym)return null;const L=QUAI.ym.get(Math.floor(x/12)*100003+Math.floor(z/12));if(!L)return null;let b=null,bd=1e9;for(const q of L){const d=(q.x-x)*(q.x-x)+(q.z-z)*(q.z-z);if(d<bd){bd=d;b=q}}const o=(b.x-x)*b.nx+(b.z-z)*b.nz;if(o<.1||o>b.L||bd>(o+4)*(o+4)+16)return null;return QUAI.pro(b,Math.max(0,o),W.hAt(x,z))};
QUAI.build=function(){QUAI.dirty=false;
 QUAI.tops();
const g=new Geo(),gp=new Geo(),stone=C('#d6c9ad'),joint=C('#b9ab8f'),cope=C('#e4d9c3'),pave=C('#cbbd9f',0),para=C('#d9ceb6');
 for(const W2 of QUAI.walls){const p=W2.pts;
  /* bouts du quai : mur en retour vers la terre et borne d'angle */for(const[i,j]of[[0,1],[p.length-1,p.length-2]]){const q=p[i],o=p[j],l=Math.hypot(q.x-o.x,q.z-o.z)||1,n=[(q.x-o.x)/l,0,(q.z-o.z)/l],X=q.x-q.nx*(q.L+3),Z=q.z-q.nz*(q.L+3),t=q.top+.18;KIT.Q(g,[q.x+q.nx*.25,t,q.z+q.nz*.25],[X,t,Z],[X,-1.8,Z],[q.x+q.nx*.25,-1.8,q.z+q.nz*.25],stone,n);if(PONT.deckAt(q.x,q.z)==null){g.cyl(null,q.x-q.nx*.3,-1.6,q.z-q.nz*.3,.95,.85,t+2.75,12,stone);g.ball(null,q.x-q.nx*.3,t+1.15,q.z-q.nz*.3,.95,cope,10)}}
  for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1];if(Math.hypot(b.x-a.x,b.z-a.z)>22)continue;
   const top=(a.top+b.top)/2;
   if(typeof PONT!=='undefined'&&PONT.deckAt&&(PONT.deckAt(a.x,a.z)!=null&&PONT.deckAt(b.x,b.z)!=null)){/* sous un pont : mur seul */}
   const n=[a.nx,0,a.nz];KIT.Q(g,[a.x,a.top,a.z],[b.x,b.top,b.z],[b.x,-1.6,b.z],[a.x,-1.6,a.z],stone,n);
   KIT.Q(g,[a.x-a.nx*.3,-.35,a.z-a.nz*.3],[b.x-b.nx*.3,-.35,b.z-b.nz*.3],[b.x+b.nx*13,-4.2,b.z+b.nz*13],[a.x+a.nx*13,-4.2,a.z+a.nz*13],C('#6f7a68'),[0,1,0]);/* pied du mur sous l'eau */
   for(let y=.4;y<top-.2;y+=.9)KIT.Q(g,[a.x+a.nx*.02,y+.06,a.z+a.nz*.02],[b.x+b.nx*.02,y+.06,b.z+b.nz*.02],[b.x+b.nx*.02,y,b.z+b.nz*.02],[a.x+a.nx*.02,y,a.z+a.nz*.02],joint,n);
   // margelle débordante et pavage du quai jusqu'à 8 m côté terre
   const A2={x:a.x-a.nx*a.L,z:a.z-a.nz*a.L},B2={x:b.x-b.nx*b.L,z:b.z-b.nz*b.L},pont=PONT.deckAt(a.x+a.nx*2,a.z+a.nz*2)!=null||PONT.deckAt(b.x+b.nx*2,b.z+b.nz*2)!=null;if(!pont)KIT.Q(g,[a.x+a.nx*.25,a.top+.18,a.z+a.nz*.25],[b.x+b.nx*.25,b.top+.18,b.z+b.nz*.25],[b.x-b.nx*.5,b.top+.18,b.z-b.nz*.5],[a.x-a.nx*.5,a.top+.18,a.z-a.nz*.5],cope,[0,1,0]);
   if(!pont)KIT.Q(g,[a.x+a.nx*.25,a.top+.18,a.z+a.nz*.25],[b.x+b.nx*.25,b.top+.18,b.z+b.nz*.25],[b.x+b.nx*.25,b.top-.1,b.z+b.nz*.25],[a.x+a.nx*.25,a.top-.1,a.z+a.nz*.25],cope,n);
   {const q1=[a.x-a.nx*.5,a.top+.02,a.z-a.nz*.5],q2=[b.x-b.nx*.5,b.top+.02,b.z-b.nz*.5],q3=[B2.x,b.top+.02,B2.z],q4=[A2.x,a.top+.02,A2.z];const nl=Math.max(1,Math.ceil(Math.max(a.L,b.L)/3)),pp=(q,f)=>{const o=.5+(q.L-.5)*f,x=q.x-q.nx*o,z=q.z-q.nz*o,h=Math.max(W.hAt(x,z),W.hAt(x+1.4,z),W.hAt(x-1.4,z),W.hAt(x,z+1.4),W.hAt(x,z-1.4))+(o>4?.05:0);return[x,QUAI.pro(q,o,h),z]};for(let k=0;k<nl;k++){const A=pp(a,k/nl),B=pp(b,k/nl),D=pp(a,(k+1)/nl),E2=pp(b,(k+1)/nl);/* la dalle s'arrête au bord de la chaussée : elle ne barre jamais une rue */{const mx=(A[0]+B[0]+D[0]+E2[0])/4,mz=(A[2]+B[2]+D[2]+E2[2])/4;if(RD.near(mx,mz,k?3.4:2.6)||PONT.deckAt(mx,mz)!=null)continue}KIT.T3(gp,A,B,E2,pave,[0,1,0]);KIT.T3(gp,A,E2,D,pave,[0,1,0])}/* triangle par triangle : dans un virage serré une dalle repliée reste visible */}
   // parapet en pierre (interrompu au droit des ponts)
   if(!pont){const o=-.15;
    KIT.Q(g,[a.x+a.nx*o,a.top+.95,a.z+a.nz*o],[b.x+b.nx*o,b.top+.95,b.z+b.nz*o],[b.x+b.nx*o,b.top+.18,b.z+b.nz*o],[a.x+a.nx*o,a.top+.18,a.z+a.nz*o],para,n);
    KIT.Q(g,[a.x+a.nx*(o-.4),a.top+.95,a.z+a.nz*(o-.4)],[b.x+b.nx*(o-.4),b.top+.95,b.z+b.nz*(o-.4)],[b.x+b.nx*(o-.4),b.top+.18,b.z+b.nz*(o-.4)],[a.x+a.nx*(o-.4),a.top+.18,a.z+a.nz*(o-.4)],para,[-n[0],0,-n[2]]);
    KIT.Q(g,[a.x+a.nx*o,a.top+.95,a.z+a.nz*o],[b.x+b.nx*o,b.top+.95,b.z+b.nz*o],[b.x+b.nx*(o-.4),b.top+.95,b.z+b.nz*(o-.4)],[a.x+a.nx*(o-.4),a.top+.95,a.z+a.nz*(o-.4)],cope,[0,1,0])}}}
 /* bas-ports : quai bas au ras de l'eau, 110 m tous les 260 m, avec un escalier de pierre à chaque bout (Paris, Rouen, Lyon) */
 for(const w of QUAI.walls){if(w.town!=='Paris'&&w.town!=='Rouen'&&w.town!=='Lyon')continue;const p=w.pts;let s=0;const cs=p.map((q,i)=>i?s+=Math.hypot(q.x-p[i-1].x,q.z-p[i-1].z):0),Lt=s;for(let b0=40;b0+110<Lt;b0+=260){const b1=b0+110,ii=[];for(let i=0;i<p.length;i++)if(cs[i]>=b0&&cs[i]<=b1)ii.push(i);if(ii.length<5)continue;
   if(ii.some(i=>{const q=p[i];for(const o of[-3,3,9])if(PONT.deckAt(q.x+q.nx*o,q.z+q.nz*o)!=null)return true;return W.h0At(q.x+q.nx*16,q.z+q.nz*16)>-.6}))continue;const Y=.78,WB=5.6,at=(i,o,y)=>[p[i].x+p[i].nx*o,y,p[i].z+p[i].nz*o];
   for(let k=1;k<ii.length;k++){const a=ii[k-1],b=ii[k],n=[p[a].nx,0,p[a].nz];KIT.Q(g,at(a,-.1,Y),at(b,-.1,Y),at(b,WB,Y),at(a,WB,Y),pave,[0,1,0]);KIT.Q(g,at(a,WB-.45,Y+.06),at(b,WB-.45,Y+.06),at(b,WB+.12,Y+.06),at(a,WB+.12,Y+.06),cope,[0,1,0]);KIT.Q(g,at(a,WB+.12,Y+.06),at(b,WB+.12,Y+.06),at(b,WB,-1.6),at(a,WB,-1.6),stone,n);
    if(k%4===2){const q=at(a,WB-.9,Y);g.cyl(null,q[0],q[1],q[2],.22,.16,.55,7,C('#3a3d40'));g.ball(null,q[0],q[1]+.6,q[2],.24,C('#3a3d40'),6)}/* bittes d'amarrage */}
   for(const f of[0,1]){const i=ii[f?ii.length-1:0],j=ii[f?ii.length-3:2],q=p[i],r=p[j],l=Math.hypot(r.x-q.x,r.z-q.z)||1,ux=(r.x-q.x)/l,uz=(r.z-q.z)/l,top=q.top+.05,ns=Math.max(6,Math.round((top-Y)/.22)),st=.42;
    KIT.Q(g,at(i,-.1,Y),at(i,WB,Y),at(i,WB,-1.6),at(i,-.1,-1.6),stone,[-ux,0,-uz]);
    for(let k=0;k<ns;k++){const y=top-(top-Y)*(k+.5)/ns,x=q.x+ux*(k+.5)*st+q.nx*1.15,z=q.z+uz*(k+.5)*st+q.nz*1.15;g.box(M4.trs(x,Y-.05,z,-Math.atan2(uz,ux),1,1,1),0,0,0,st+.02,y-Y+.05,2.1,k%2?stone:cope)}
    g.box(M4.trs(q.x+ux*ns*st*.5+q.nx*2.35,Y,q.z+uz*ns*st*.5+q.nz*2.35,-Math.atan2(uz,ux),1,1,1),0,0,0,ns*st,.9,.28,para)}}}
 if(QUAI.mesh)E.update(QUAI.mesh,g);else QUAI.mesh=E.mesh(g,true);if(QUAI.sol)E.update(QUAI.sol,gp);else QUAI.sol=E.mesh(gp,true);QUAI.tri=g.i.length/3;QUAI.gp=window.__dbg?gp:null};
/* contrôle : le mur de quai de la Seine à Paris est-il continu ? (plus grand trou le long des berges) */
QUAI.check=function(){const pw=QUAI.walls.filter(w=>w.town==='Paris');let len=0,gaps=0;const G=[];for(const w of pw){for(let i=1;i<w.pts.length;i++){const d=Math.hypot(w.pts[i].x-w.pts[i-1].x,w.pts[i].z-w.pts[i-1].z);if(d>22){gaps++;if(G.length<6)G.push([w.pts[i].x|0,w.pts[i].z|0,d|0])}else len+=d}}return{murs_paris:pw.length,longueur_m:Math.round(len),trous:gaps,ex:G,longueurs:pw.map(w=>w.pts.length).sort((a,b)=>b-a).slice(0,8),murs_total:QUAI.walls.length}};
})();
