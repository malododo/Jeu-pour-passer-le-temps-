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
 QUAI.walls=QUAI.walls.filter(w=>!w.dead);return QUAI.walls.length};
QUAI.build=function(){const g=new Geo(),stone=C('#d6c9ad'),joint=C('#b9ab8f'),cope=C('#e4d9c3'),pave=C('#bfb4a0'),para=C('#d9ceb6');
 for(const W2 of QUAI.walls){const p=W2.pts;for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1];if(Math.hypot(b.x-a.x,b.z-a.z)>22)continue;
   const la=(q)=>({x:q.x-q.nx*7,z:q.z-q.nz*7});/* côté terre : le quai */const top=Math.max(2.3,Math.min(W.hAt(la(a).x,la(a).z),W.hAt(la(b).x,la(b).z)))+.05;
   if(typeof PONT!=='undefined'&&PONT.deckAt&&(PONT.deckAt(a.x,a.z)!=null&&PONT.deckAt(b.x,b.z)!=null)){/* sous un pont : mur seul */}
   const n=[a.nx,0,a.nz];KIT.Q(g,[a.x,top,a.z],[b.x,top,b.z],[b.x,-1.6,b.z],[a.x,-1.6,a.z],stone,n);
   for(let y=.4;y<top-.2;y+=.9)KIT.Q(g,[a.x+a.nx*.02,y+.06,a.z+a.nz*.02],[b.x+b.nx*.02,y+.06,b.z+b.nz*.02],[b.x+b.nx*.02,y,b.z+b.nz*.02],[a.x+a.nx*.02,y,a.z+a.nz*.02],joint,n);
   // margelle débordante et pavage du quai jusqu'à 8 m côté terre
   const A2={x:a.x-a.nx*8,z:a.z-a.nz*8},B2={x:b.x-b.nx*8,z:b.z-b.nz*8};KIT.Q(g,[a.x+a.nx*.25,top+.18,a.z+a.nz*.25],[b.x+b.nx*.25,top+.18,b.z+b.nz*.25],[b.x-b.nx*.5,top+.18,b.z-b.nz*.5],[a.x-a.nx*.5,top+.18,a.z-a.nz*.5],cope,[0,1,0]);
   KIT.Q(g,[a.x+a.nx*.25,top+.18,a.z+a.nz*.25],[b.x+b.nx*.25,top+.18,b.z+b.nz*.25],[b.x+b.nx*.25,top-.1,b.z+b.nz*.25],[a.x+a.nx*.25,top-.1,a.z+a.nz*.25],cope,n);
   KIT.Q(g,[a.x-a.nx*.5,top+.02,a.z-a.nz*.5],[b.x-b.nx*.5,top+.02,b.z-b.nz*.5],[B2.x,Math.max(top-.02,W.hAt(B2.x,B2.z)+.03),B2.z],[A2.x,Math.max(top-.02,W.hAt(A2.x,A2.z)+.03),A2.z],pave,[0,1,0]);
   // parapet en pierre (interrompu au droit des ponts)
   if(!(PONT.deckAt&&(PONT.deckAt(a.x-a.nx*2,a.z-a.nz*2)!=null||PONT.deckAt(b.x-b.nx*2,b.z-b.nz*2)!=null))){const o=-.15;
    KIT.Q(g,[a.x+a.nx*o,top+.95,a.z+a.nz*o],[b.x+b.nx*o,top+.95,b.z+b.nz*o],[b.x+b.nx*o,top+.18,b.z+b.nz*o],[a.x+a.nx*o,top+.18,a.z+a.nz*o],para,n);
    KIT.Q(g,[a.x+a.nx*(o-.4),top+.95,a.z+a.nz*(o-.4)],[b.x+b.nx*(o-.4),top+.95,b.z+b.nz*(o-.4)],[b.x+b.nx*(o-.4),top+.18,b.z+b.nz*(o-.4)],[a.x+a.nx*(o-.4),top+.18,a.z+a.nz*(o-.4)],para,[-n[0],0,-n[2]]);
    KIT.Q(g,[a.x+a.nx*o,top+.95,a.z+a.nz*o],[b.x+b.nx*o,top+.95,b.z+b.nz*o],[b.x+b.nx*(o-.4),top+.95,b.z+b.nz*(o-.4)],[a.x+a.nx*(o-.4),top+.95,a.z+a.nz*(o-.4)],cope,[0,1,0])}}}
 if(QUAI.mesh)E.update(QUAI.mesh,g);else QUAI.mesh=E.mesh(g,true);QUAI.tri=g.i.length/3};
/* contrôle : le mur de quai de la Seine à Paris est-il continu ? (plus grand trou le long des berges) */
QUAI.check=function(){const pw=QUAI.walls.filter(w=>w.town==='Paris');let len=0,gaps=0;const G=[];for(const w of pw){for(let i=1;i<w.pts.length;i++){const d=Math.hypot(w.pts[i].x-w.pts[i-1].x,w.pts[i].z-w.pts[i-1].z);if(d>22){gaps++;if(G.length<6)G.push([w.pts[i].x|0,w.pts[i].z|0,d|0])}else len+=d}}return{murs_paris:pw.length,longueur_m:Math.round(len),trous:gaps,ex:G,longueurs:pw.map(w=>w.pts.length).sort((a,b)=>b-a).slice(0,8),murs_total:QUAI.walls.length}};
})();
