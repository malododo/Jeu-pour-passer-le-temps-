/* LIGNES FACILES À LIRE (2.17 à 2.19) : un trait arrondi à la couleur de la ligne, posé sur la vraie rue ; dans une même rue, les lignes se
   rangent côte à côte comme sur un plan de métro. On tire le trait pour changer de rue ou ajouter un arrêt, avec la prévision avant de valider. */
'use strict';
const LIG={ech:[],t:null,p:null};
(()=>{
const hy=Math.hypot,A=H13.act,nb=n=>Math.round(n).toLocaleString('fr-FR'),clé=(a,b)=>a.id<b.id?a.id+'-'+b.id:b.id+'-'+a.id;
/* trajet d'une ligne entre deux arrêts, en passant par la rue choisie par le joueur */
const CR=new Map();let crK='';
const colle=(p,q)=>{if(!p||!q)return p||q;const r=p.concat(q.slice(1));r.eid=p.eid.concat(q.eid.slice(1));r.edges=(p.edges||[]).concat(q.edges||[]);return r};
RD.trajet=function(l,a,b){const k0=RD.edges.length+':'+(RD.lastYear||0)+':'+(TK.segs.size);if(k0!==crK){crK=k0;CR.clear()}const v=l&&l.via&&l.via[clé(a,b)],k=a.id+'>'+b.id+(v?'@'+v.e+','+Math.round(v.s):'');let r=CR.get(k);if(r!==undefined)return r;r=null;if(v){const e=RD.edges[v.e];if(e&&e.on&&!e.cut&&!e.dead){const V={e:v.e,s:Math.min(v.s,e.len)},p=RD.route(a,V),q=RD.route(V,b);if(p&&q)r=colle(p,q)}}if(!r)r=RD.route(a,b);if(CR.size>600)CR.clear();CR.set(k,r);return r};
{const _d=setInterval(()=>{if(playing&&G.month!==LIG.m){LIG.m=G.month;if(G.month%12===0)CR.clear()}},2000)}
const couples=l=>{const n=l.stops.length,m=l.loop&&n>2?n:n-1,L=[];for(let i=0;i<m;i++)L.push([l.stops[i],l.stops[(i+1)%n],i]);return L};LIG.couples=couples;
/* chemin d'une ligne : points avec la rue (ou la voie) et le sens */
const chemin=l=>{const O=[];for(const[ia,ib,i]of couples(l)){const a=anyStop(ia),b=anyStop(ib);if(!a||!b||a===b)continue;let P=null;
  if(l.bus&&l.m){const Q=l.m==='metro'?metroRoute(a,b).filter((q,k,A)=>k%3===0||k===A.length-1):waterRoute(a,b);if(Q){const k='m'+clé(a,b),d=a.id<b.id?1:-1;P=Q.map(q=>[q.x,q.z,k,d,l.m==='eau'?.6:Math.max(q.y,W.hAt(q.x,q.z)+2.5)])}}
  else if(l.bus){const Q=RD.trajet(l,a,b);if(Q)P=Q.map((q,k)=>[q.x,q.z,Math.abs(Q.eid[k]),Math.sign(Q.eid[k]),null])}
  else{const S=[];for(const id of a.segs){const s=TK.segs.get(id);if(s)S.push({sg:s,dir:1,rem:s.len/2},{sg:s,dir:-1,rem:s.len/2})}const q=findRoute(S,new Set(b.segs),{vmax:99,ignoreRes:true});if(q){P=[];for(const[sg,d]of q.path){const D=(d&&d.dir||d)===-1?-1:1,sm=D>0?sg.sm:sg.sm.slice().reverse();for(let j=0;j<sm.length;j+=2)P.push([sm[j].x,sm[j].z,'s'+sg.id,D,sm[j].y])}}}
  if(P&&P.length>1)O.push({i,P})}return O};
const doux=(V,n)=>{for(let r=0;r<n;r++){const U=V.slice();for(let i=1;i<V.length-1;i++)V[i]=(U[i-1]+U[i]*2+U[i+1])/4}return V};
/* un trait épais aux bouts ronds */
const trait=(g,L,w,dy,c,rond)=>{const n=L.length;if(n<2)return;let k0=-1;for(let i=0;i<n;i++){const a=L[Math.max(0,i-1)],b=L[Math.min(n-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=hy(dx,dz)||1,nx=-dz/l*w/2,nz=dx/l*w/2,p=L[i],k=g.vc;g.v(null,p[0]+nx,p[2]+dy,p[1]+nz,0,1,0,c);g.v(null,p[0]-nx,p[2]+dy,p[1]-nz,0,1,0,c);if(k0>=0)g.i.push(k0,k0+1,k+1,k0,k+1,k);k0=k}if(rond)for(const i of[0,n-1])disque(g,L[i],w/2,dy,c)};
const disque=(g,p,r,dy,c)=>{const k=g.vc;g.v(null,p[0],p[2]+dy,p[1],0,1,0,c);for(let a=0;a<16;a++)g.v(null,p[0]+Math.cos(a/16*6.2832)*r,p[2]+dy,p[1]+Math.sin(a/16*6.2832)*r,0,1,0,c);for(let a=0;a<16;a++)g.i.push(k,k+1+(a+1)%16,k+1+a)};
const large=()=>Math.max(1.7,Math.min(70,wpp()*5.5));
lineOverlay=function(){const g=new Geo(),w=large(),pas=Math.max(2.5,Math.min(40,w*1.1)),sel=UI.sel&&UI.sel.k==='line'?UI.sel.o:null,D0=E.cam.dist,h=.45+D0*.0011;const Q=G.lines.map(l=>({l,C:chemin(l)})),R=new Map();
 for(const{l,C}of Q)for(const{P}of C)for(const p of P){let s=R.get(p[2]);if(!s)R.set(p[2],s=new Set());s.add(l.id)}for(const[k,s]of R)R.set(k,[...s].sort((a,b)=>a-b));
 LIG.ech=[];const T=[];for(const{l,C}of Q)for(const{i,P}of C){/* points réguliers, puis décalage dans la rue, adouci pour des virages ronds */
   const X=[],Z=[],O=[],Y=[];let r=0;const rg=p=>{const s=R.get(p[2]);return(s.indexOf(l.id)-(s.length-1)/2)*p[3]};for(let j=1;j<P.length;j++){const a=P[j-1],b=P[j],d=hy(b[0]-a[0],b[1]-a[1]);if(d<.01)continue;while(r<d){const f=r/d;X.push(a[0]+(b[0]-a[0])*f);Z.push(a[1]+(b[1]-a[1])*f);O.push(rg(b));Y.push(a[4]==null?null:a[4]+(b[4]-a[4])*f);r+=pas}r-=d}const e=P[P.length-1];if(X.length>1&&hy(e[0]-X[X.length-1],e[1]-Z[Z.length-1])<pas*.6)for(const q of[X,Z,O,Y])q.pop();X.push(e[0]);Z.push(e[1]);O.push(rg(e));Y.push(e[4]);if(X.length<2)continue;
   doux(X,3);doux(Z,3);doux(O,4);const L=X.map((x,j)=>{const a=Math.max(0,j-1),b=Math.min(X.length-1,j+1),dx=X[b]-X[a],dz=Z[b]-Z[a],l=hy(dx,dz)||1,o=O[j]*w*1.12,px=x-dz/l*o,pz=Z[j]+dx/l*o;return[px,pz,Y[j]==null?RD.y(px,pz):Y[j]]});T.push({l,i,L})}
 const pale=l=>sel&&sel!==l,ordre=sel?[...T.filter(t=>pale(t.l)),...T.filter(t=>!pale(t.l))]:T;const bord=C('#fbf6ea',1),noir=C('#23302b',1),coul=l=>{const c=C(l.color,1),k=pale(l)?.62:0;return[Math.min(1,c[0]*1.18)*(1-k)+.86*k,Math.min(1,c[1]*1.18)*(1-k)+.83*k,Math.min(1,c[2]*1.18)*(1-k)+.76*k,1]};
 for(const t of ordre)if(!pale(t.l))trait(g,t.L,w*1.74,h-.02,noir,1);
 for(const t of ordre)trait(g,t.L,w*1.42,h,bord,1);for(const t of ordre)trait(g,t.L,w,h+.02,coul(t.l),1);
 /* arrêts : pastille blanche cerclée, aussi large que toutes les lignes qui s'y posent */
 const vu=new Set();for(const t of ordre){if(pale(t.l))continue;for(const p of[t.L[0],t.L[t.L.length-1]]){const k=Math.round(p[0]/w)+','+Math.round(p[1]/w);if(vu.has(k))continue;vu.add(k);disque(g,p,w*.82,h+.04,C('#23302b',1));disque(g,p,w*.56,h+.06,C('#ffffff',1))}LIG.ech.push(t)}
 if(!TMESH.lines)TMESH.lines=E.mesh(g,true);else E.update(TMESH.lines,g)};

/* ---------- prévision ---------- */
const longueur=l=>{let L=0;for(const{P}of chemin(l))for(let i=1;i<P.length;i++)L+=hy(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);return L};
LIG.temps=l=>{const v=lineVehs(l)[0];let sp=l.bus?6:20;if(v)sp=l.bus?Math.max(3,RVEHI[v.v].vmax/3.6*.6):Math.max(9,Math.min(45,consInfo(v.cons).vmax/3.6*.6));return longueur(l)/sp/60+l.stops.length*(l.bus?.6:1.5)};
/* voyageurs qui se présentent chaque mois aux arrêts de la ligne : la formule du jeu (mobTowns) */
const demande=ids=>{MOB.stamp='';mobCompute();let T=0;const em=k=>typeof evPax==='function'?evPax(k):1;for(const id of ids){const s=anyStop(id),m=s&&MOB.stops.get(id);if(!m||!m.pop)continue;let q=0;for(const[ti,p]of m.byTown){const t=W.towns[ti],D=paxDemand(t,ti),sh=p/Math.max(1,t.pop);q+=(D.w+D.tou)*sh*em(ti)}q+=m.tou*.012;T+=q*m.A*(.3+.7*m.q)*1.45}return T};
const essai=(l,f,ids)=>{const s=l.stops,v=l.via,sv=ids.map(id=>[anyStop(id),anyStop(id)&&anyStop(id).served]);try{const a=[LIG.temps(l),demande(ids)];f();for(const[o]of sv)if(o)o.served=l.stops.includes(o.id)||o.served;const b=[LIG.temps(l),demande(ids)];return{a,b}}finally{l.stops=s;l.via=v;for(const[o,x]of sv)if(o)o.served=x;MOB.stamp='';l.tm=null}};
LIG.essai=essai;
/* applique : chaque véhicule garde sa route en cours, puis reprend la liste d'arrêts au bon endroit */
const change=(l,S,via)=>{const av=l.stops;for(const t of lineVehs(l)){const but=av[t.k%av.length];let k=S.indexOf(but);if(k<0){/* arrêt retiré : le suivant qui reste */for(let j=1;j<av.length&&k<0;j++)k=S.indexOf(av[(t.k+j)%av.length])}t.k=Math.max(0,k)}l.stops=S;l.via=via;l.tm=null;for(const id of S){const s=anyStop(id);if(s&&s.bus)s.served=true}MOB.stamp='';UI.ver++;save()};
LIG.change=change;
const propose=p=>{LIG.p=p;UI.sel={k:'line',o:p.l};UI.lineVer=-1;openPanel(LIG.cadre)};
const net0=()=>{LIG.p=null;UI.plan=null;previewMesh([],true);UI.lineVer=-1};
LIG.cadre=()=>{const p=LIG.p;if(!p||!G.lines.includes(p.l)){net0();return openPanel(linesPanel)}const r=p.r,mn=v=>v<1?'< 1 min':Math.round(v)+' min',d=Math.round(r.b[1]-r.a[1]),kv=(a,b,c)=>'<div><span>'+a+'</span><b class="'+(c||'')+'">'+b+'</b></div>';
 setPanel(U14.tete(esc(p.l.name),p.t)+'<div class="c14">'+(p.choix?'<div class="sg14 w"><button data-h13="lg16" data-v="rue" class="'+(p.m==='rue'?'on':'')+'">Changer de rue</button><button data-h13="lg16" data-v="arret" class="'+(p.m==='arret'?'on':'')+'">Ajouter un arrêt</button></div>':'')+'<div class="kv14">'+kv('Trajet, avant',mn(r.a[0]))+kv('Trajet, après',mn(r.b[0]),r.b[0]>r.a[0]*1.05?'ja':r.b[0]<r.a[0]*.97?'po':'')+kv('Voyageurs par mois',(d>0?'+ ':d<0?'− ':'')+nb(Math.abs(d)),d>0?'po':d<0?'ne':'')+kv('Prix',p.prix?fmt(p.prix):'gratuit',p.prix>G.money?'ne':'')+'</div><p class="no14">Les bus finissent leur trajet, puis prennent le nouveau.</p><div class="bs14"><button class="b14 k2" data-h13="lgn16">Annuler</button><button class="b14 k1" data-h13="lgo16"'+(p.prix>G.money?' disabled':'')+'>Valider</button></div></div>')};
A.lgn16=()=>{const l=LIG.p&&LIG.p.l;net0();if(l){UI.sel={k:'line',o:l};openPanel(linePanel)}};
A.lgo16=()=>{const p=LIG.p;if(!p)return;if(p.prix>G.money)return toast('Fonds insuffisants','bad');p.fait();const l=p.l;net0();sfx('build');vib(12);toast(l.name+' : nouveau trajet','good');UI.sel={k:'line',o:l};openPanel(linePanel)};
A.lg16=b=>{const p=LIG.p;if(p)depose(p.l,p.i,p.g,b.dataset.v)};
const depose=(l,i,g,m)=>{const[a,b]=[l.stops[i],l.stops[(i+1)%l.stops.length]],pr=g.st;let p;
 if(m==='rue'&&!pr){const via={...(l.via||{}),[clé(anyStop(a),anyStop(b))]:{e:g.e.id,s:g.s}};p={l,i,g,m,choix:1,t:'Changer de rue',prix:0,r:essai(l,()=>{l.via=via},l.stops),fait:()=>change(l,l.stops,via)}}
 else{/* arrêt : celui qui existe sous le doigt, ou un nouveau */const S=l.stops.slice();if(pr){S.splice(i+1,0,pr.id);p={l,i,g,m:'arret',t:'Ajouter '+esc(U14.net(pr.name)),prix:0,r:essai(l,()=>{l.stops=S},[...l.stops,pr.id]),fait:()=>change(l,S,l.via)}}
  else{const f={id:-7,bus:true,e:g.e.id,s:g.s,x:g.x,z:g.z,ang:0,name:'',cargo:{},served:true,towns:[],inds:[],n:1};RD.stops.set(-7,f);S.splice(i+1,0,-7);let r;try{r=essai(l,()=>{l.stops=S},[...l.stops,-7])}finally{RD.stops.delete(-7);MOB.stamp=''}p={l,i,g,m,choix:1,t:'Ajouter un arrêt',prix:2000,r,fait:()=>{const st=placeStop(g);spend(2000);const N=l.stops.slice();N.splice(i+1,0,st.id);change(l,N,l.via)}}}}
 dessine(l,i,g);propose(p)};
LIG.retire=(l,j)=>{if(l.stops.length<=2)return toast('Une ligne garde au moins deux arrêts','bad');const S=l.stops.slice(),id=S.splice(j,1)[0],s=anyStop(id);propose({l,t:'Retirer '+esc(U14.net(s?s.name:'')),prix:0,r:essai(l,()=>{l.stops=S},l.stops),fait:()=>change(l,S,l.via)})};
A.lgr16=b=>{const l=UI.sel&&UI.sel.o;if(G.lines.includes(l))LIG.retire(l,+b.dataset.v)};
/* ---------- tirer le trait ---------- */
const dessine=(l,i,g)=>{const a=anyStop(l.stops[i]),b=anyStop(l.stops[(i+1)%l.stops.length]),V=g.st?g.st:{e:g.e.id,s:g.s},p=RD.route(a,V),q=RD.route(V,b),P=p&&q?colle(p,q):null;if(!P)return previewMesh([],false);previewMesh([{sm:P.map((q,k)=>{const c=P[Math.min(P.length-1,k+1)],o=P[Math.max(0,k-1)],dx=c.x-o.x,dz=c.z-o.z,L=hy(dx,dz)||1;return{x:q.x,z:q.z,y:RD.y(q.x,q.z)+.4,tx:dx/L,tz:dz/L}})}],true);UI.plan={lanes:[]}};
const sous=(sx,sy)=>{let b=null,bd=20;for(const t of LIG.ech){if(!t.l.bus||t.l.m)continue;for(let j=0;j<t.L.length;j++){const p=t.L[j],q=E.proj(p[0],p[2]+.5,p[1]);if(!q)continue;const d=hy(q.x-sx,q.y-sy);if(d<bd){bd=d;b=t}}}return b};
const voit=()=>playing&&!UI.lpick&&(UI.tool==='lines'||UI.sel&&UI.sel.k==='line')&&!(typeof C15!=='undefined'&&C15.K&&C15.K());
const cv=document.getElementById('gl');let T=null;
cv.addEventListener('pointerdown',e=>{T=null;if(!voit()||ptrs.size>1||!gest)return;const surArret=[...RD.stops.values()].some(s=>{const q=E.proj(s.x,RD.y(s.x,s.z)+2,s.z);return q&&hy(q.x-e.clientX,q.y-e.clientY)<16});if(surArret&&UI.tool==='lines')return;const t=sous(e.clientX,e.clientY);if(t){T={id:e.pointerId,l:t.l,i:t.i,x:e.clientX,y:e.clientY,g:null};gest.mode='ligne';clearTimeout(CV.lpT)}});
cv.addEventListener('pointermove',e=>{if(!T||T.id!==e.pointerId||ptrs.size>1)return;if(!T.on&&hy(e.clientX-T.x,e.clientY-T.y)<12)return;T.on=1;const w=pick(e.clientX,e.clientY-22);if(!w)return;let st=null;for(const s of RD.stops.values()){if(s.own||s.m||T.l.stops.includes(s.id))continue;if(hy(s.x-w[0],s.z-w[2])<Math.max(14,30*wpp())){st=s;break}}const g=st?{st}:ZONE.accroche(w[0],w[2],Math.max(16,40*wpp()));if(!g||g.court)return;const k=st?'a'+st.id:g.e.id+':'+Math.round(g.s/6);if(T.k===k)return;T.k=k;T.g=g;dessine(T.l,T.i,g)});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(!T||T.id!==e.pointerId)return;const t=T;T=null;if(n==='pointercancel')return net0();if(!t.on){UI.sel={k:'line',o:t.l};UI.lineVer=-1;return openPanel(linePanel)}if(t.g){vib(8);depose(t.l,t.i,t.g,t.g.st?'arret':'rue')}else net0()});
{const _c=closePanel;closePanel=function(){if(LIG.p)net0();return _c.apply(this,arguments)}}
})();
