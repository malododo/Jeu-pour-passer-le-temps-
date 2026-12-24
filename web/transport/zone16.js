/* ZONE DE DESSERTE (2.7 à 2.16) : une ville, une zone. Une seule ligne arrondie fait le tour des maisons ; dedans, un vrai dégradé
   rouge, orange, jaune, vert, calculé comme les voyageurs. Rien qu'une image de 256 points posée sur le sol de la ville regardée. */
'use strict';
const ZONE={t:null,a:0,g:null,main:0,vn:0};
(()=>{
const N=256,D=new Uint8Array(N*N*4),SD=new Float32Array(N*N),F0=new Float32Array(N*N),H0=new Float32Array(N*N),hy=Math.hypot;
const FORCE={leg:.3,nor:.46,for:.66};
/* distance (en cases) au point allumé le plus proche : deux passages exacts, lignes puis colonnes */
const f1=new Float32Array(N),v1=new Int16Array(N),z1=new Float32Array(N+1);
const edt1=(A,o,p)=>{for(let i=0;i<N;i++)f1[i]=A[o+i*p];let k=0;v1[0]=0;z1[0]=-1e9;z1[1]=1e9;for(let q=1;q<N;q++){let s;for(;;){const v=v1[k];s=(f1[q]+q*q-f1[v]-v*v)/(2*q-2*v);if(s<=z1[k]&&k>0)k--;else break}if(s<=z1[k]){v1[k]=q;z1[k+1]=1e9;continue}k++;v1[k]=q;z1[k]=s;z1[k+1]=1e9}k=0;for(let q=0;q<N;q++){while(z1[k+1]<q)k++;const d=q-v1[k];A[o+q*p]=d*d+f1[v1[k]]}};
const edt=on=>{const A=new Float32Array(N*N);for(let i=0;i<A.length;i++)A[i]=on(i)?0:1e7;for(let j=0;j<N;j++)edt1(A,j*N,1);for(let i=0;i<N;i++)edt1(A,i,N);for(let i=0;i<A.length;i++)A[i]=Math.sqrt(A[i]);return A};
const flou=(A,r)=>{if(r<1)return;const B=new Float32Array(N*N),pass=(S,O,p,q)=>{for(let j=0;j<N;j++){let s=0;for(let i=-r;i<=r;i++)s+=S[j*q+Math.max(0,Math.min(N-1,i))*p];for(let i=0;i<N;i++){O[j*q+i*p]=s/(2*r+1);s+=S[j*q+Math.min(N-1,i+r+1)*p]-S[j*q+Math.max(0,i-r)*p]}}};for(let k=0;k<3;k++){pass(A,B,1,N);pass(B,A,N,1)}};
/* contour : une rue de marge autour des maisons ; les quartiers séparés se rejoignent, il n'y a jamais qu'une forme */
const contour=t=>{const n=townCount(t);let rm=80;const P=[];for(let k=0;k<n;k++){if(t.blocked.has(k))continue;const s=t.slots[k];P.push(s);rm=Math.max(rm,hy(s.x-t.x,s.z-t.z))}
 const S=2*(rm+230),T=S/N,ox=t.x-S/2,oz=t.z-S/2,M=new Uint8Array(N*N);for(const s of P)M[Math.floor((s.z-oz)/T)*N+Math.floor((s.x-ox)/T)]=1;if(!P.length)M[(N>>1)*N+(N>>1)]=1;
 const dm=edt(i=>M[i]),I=new Uint8Array(N*N),L=new Int32Array(N*N),Q=[],remplit=(i,v,id,ok)=>{let c=0;Q.push(i);L[i]=id;while(Q.length){const k=Q.pop();c+=M[k];const x=k%N;for(const q of[x>0?k-1:-1,x<N-1?k+1:-1,k-N,k+N])if(q>=0&&q<N*N&&!L[q]&&I[q]===v){L[q]=id;Q.push(q)}}return c};
 for(let R=95,e=0;e<6;e++,R*=1.45){const r=Math.min(R,205)/T,d=edt(i=>dm[i]>r),m=Math.max(1.2,(Math.min(R,205)-34)/T);for(let i=0;i<I.length;i++)I[i]=d[i]>m?1:0;
  /* le plus grand morceau seulement, s'il tient presque toutes les maisons ; sinon on élargit pour réunir les quartiers */L.fill(0);let g=1,mx=-1,tot=0,id=0;for(let i=0;i<I.length;i++)if(I[i]&&!L[i]){const c=remplit(i,1,++id);tot+=c;if(c>mx){mx=c;g=id}}if(tot-mx>tot*.02&&R<205)continue;for(let i=0;i<I.length;i++)if(L[i]!==g)I[i]=0;break}
 /* jardins et places au milieu : dans la zone, sans deuxième ligne */L.fill(0);remplit(0,0,1);for(let i=0;i<I.length;i++)if(!I[i]&&!L[i])I[i]=1;
 {const a=edt(i=>!I[i]),b=edt(i=>I[i]);for(let i=0;i<SD.length;i++)SD[i]=I[i]?a[i]-.5:.5-b[i]}flou(SD,Math.max(1,Math.round(34/T)));
 for(let i=0;i<SD.length;i++)SD[i]*=T;Object.assign(ZONE,{S,T,ox,oz,P,n});/* habitants de chaque maison, comme dans le calcul des voyageurs */
 const c=t.cum,K=realPop(t)/Math.max(1,t.pop),G=ZONE.gr=new Map();for(let k=0;k<n;k++){if(t.blocked.has(k))continue;const s=t.slots[k],q=[s.x,s.z,(c[k]-(k?c[k-1]:0))*t.pop/Math.max(1,c[n-1])*K,0],i=Math.floor(s.x/120)*4096+Math.floor(s.z/120);let L=G.get(i);if(!L)G.set(i,L=[]);L.push(q)}};
const rayons=s=>{const r=s.m==='metro'?MOB_R.metro:s.bus?MOB_R.bus:MOB_R.rail,L=1+.25*(s.lvl||0);return[r[0]*L,r[1]*L]};
const arrets=()=>mobStops().filter(s=>s.m!=='eau');
/* ajoute un arrêt : F = part des habitants servis à pied (le calcul du jeu), H = juste trop loin à pied (orange) */
const ajoute=(F,H,x,z,r)=>{const R=r[1]*1.9,T=ZONE.T,i0=Math.max(0,Math.floor((x-R-ZONE.ox)/T)),i1=Math.min(N-1,Math.ceil((x+R-ZONE.ox)/T)),j0=Math.max(0,Math.floor((z-R-ZONE.oz)/T)),j1=Math.min(N-1,Math.ceil((z+R-ZONE.oz)/T));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const d=hy(ZONE.ox+(i+.5)*T-x,ZONE.oz+(j+.5)*T-z),k=j*N+i,h=1-(d-r[1])/(r[1]*.9);F[k]+=walkF(d,r);if(h>H[k])H[k]=Math.min(1,h)}};
const niveau=(f,h)=>f>0?.34+.66*Math.min(1,f):.34*h*h*(3-2*h);
const peint=()=>{let F=F0,H=H0;if(ZONE.g){F=F0.slice();H=H0.slice();ajoute(F,H,ZONE.g.x,ZONE.g.z,MOB_R.bus)}const V=new Float32Array(N*N);for(let k=0;k<V.length;k++)V[k]=niveau(F[k],H[k]);flou(V,Math.min(2,Math.round(9/ZONE.T)));for(let k=0;k<V.length;k++){D[k*4]=V[k]*255;D[k*4+1]=Math.max(0,Math.min(255,(SD[k]/160+.5)*255));D[k*4+3]=255}E.zoneTex(D,N,ZONE.ox,ZONE.oz,ZONE.S)};
/* habitants à pied d'un point : [tous, dont ceux que personne ne sert] */
ZONE.habitants=(x,z,r=MOB_R.bus)=>{let a=0,b=0;const R=r[1];for(let i=Math.floor((x-R)/120);i<=Math.floor((x+R)/120);i++)for(let j=Math.floor((z-R)/120);j<=Math.floor((z+R)/120);j++){const L=ZONE.gr&&ZONE.gr.get(i*4096+j);if(L)for(const q of L){const f=walkF(hy(q[0]-x,q[1]-z),r);if(f>0){a+=q[2]*f;b+=q[2]*(Math.min(1,q[3]+f)-Math.min(1,q[3]))}}}return[Math.round(a),Math.round(b)]};
const base=()=>{F0.fill(0);H0.fill(0);for(const L of ZONE.gr.values())for(const q of L)q[3]=0;for(const s of arrets()){const r=rayons(s);if(hy(s.x-ZONE.t.x,s.z-ZONE.t.z)>ZONE.S)continue;ajoute(F0,H0,s.x,s.z,r);for(let i=Math.floor((s.x-r[1])/120);i<=Math.floor((s.x+r[1])/120);i++)for(let j=Math.floor((s.z-r[1])/120);j<=Math.floor((s.z+r[1])/120);j++){const L=ZONE.gr.get(i*4096+j);if(L)for(const q of L)q[3]+=walkF(hy(q[0]-s.x,q[1]-s.z),r)}}};
const outil=()=>playing&&(UI.tool==='stop'||UI.tool==='station');
const regardee=()=>{const c=E.cam;let b=null,bd=1e9;for(const t of W.towns){if(!townCount(t))continue;const d=hy(t.x-c.tx,t.z-c.tz)-t.Rs;if(d<bd){bd=d;b=t}}return bd<Math.max(700,c.dist*.9)?b:null};
let kv='',ka='',kg='',tr=0,am=0;
ZONE.frame=dt=>{const on=outil(),n=performance.now();if(!on){if(ZONE.a>0){ZONE.a=Math.max(0,ZONE.a-dt*5);E.zoneOn(ZONE.a*FORCE[SET.zone]||0,SET.dalt)}if(!ZONE.a&&ZONE.t){ZONE.t=null;ZONE.gr=null;kv='';ka=null}ZONE.poseFin();return}
 if(n>tr){tr=n+250;const t=regardee();if(t){const v=t.ti+':'+(townCount(t)>>2)+':'+t.blocked.size;if(v!==kv){kv=v;if(ZONE.t!==t)ZONE.a=0;ZONE.t=t;contour(t);ka=null}}else if(ZONE.t){ZONE.t=null;kv='';E.zoneOn(0)}}
 if(!ZONE.t)return;const a=arrets().map(s=>s.id+'.'+(s.lvl||0)+'.'+Math.round(s.x)).join();if(a!==ka){ka=a;base();kg='?'}
 const g=ZONE.g?Math.round(ZONE.g.x*2)+','+Math.round(ZONE.g.z*2):'';if(g!==kg){kg=g;peint();if(ZONE.g)ZONE.g.h=ZONE.habitants(ZONE.g.x,ZONE.g.z)}
 ZONE.a=Math.min(1,ZONE.a+dt*4);const v=ZONE.a*(FORCE[SET.zone]||FORCE.nor);if(v!==am||SET.dalt!==ZONE.d){am=v;ZONE.d=SET.dalt}E.zoneOn(v,SET.dalt);ZONE.bulle()};

/* ---------- l'arrêt en main : il glisse le long des rues, la zone change en direct ---------- */
let el=null;const boite=()=>{if(el)return el;el=document.createElement('div');el.id='zg16';el.innerHTML='<div class="zb"><b></b><small></small></div><button class="b14 k1" data-z="ok"></button><button class="zx" data-z="non" aria-label="Annuler"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button>';document.body.append(el);
 el.addEventListener('click',e=>{const b=e.target.closest('[data-z]');if(!b)return;if(b.dataset.z==='ok')ZONE.pose();else{ZONE.g=null;ZONE.poseFin()}});return el};
ZONE.poseFin=()=>{if(ZONE.g&&!outil())ZONE.g=null;if(el&&!ZONE.g)el.hidden=true};
/* le point de rue le plus proche du doigt, jamais dans un carrefour */
ZONE.accroche=(x,z,r)=>{let b=null,bd=r;for(const e of rueAutour(x,z,r+260)){if(!e.on||e.cut||e.dead)continue;const P=e.pts;for(let i=1;i<P.length;i++){const p=P[i-1],q=P[i],dx=q.x-p.x,dz=q.z-p.z,l=dx*dx+dz*dz||1,f=Math.max(0,Math.min(1,((x-p.x)*dx+(z-p.z)*dz)/l)),d=hy(p.x+dx*f-x,p.z+dz*f-z);if(d<bd){bd=d;b={e,s:e.cum[i-1]+Math.sqrt(l)*f}}}}if(!b)return null;
 const e=b.e,t0=(RD.trim&&RD.trim.get(e.id*2))||0,t1=(RD.trim&&RD.trim.get(e.id*2+1))||0,lo=t0+8,hi=e.len-t1-8,s=hi<lo?e.len/2:Math.max(lo,Math.min(hi,b.s)),q=RD.at(e,s);return{e,s,x:q.x,z:q.z,i:Math.max(1,e.cum.findIndex(c=>c>=s)),court:hi<lo}};
const prend=(sx,sy,haut)=>{const w=pick(sx,sy-(haut||0));if(!w)return false;const q=ZONE.accroche(w[0],w[2],Math.max(16,46*wpp()));if(!q)return false;if(q.court)return false;ZONE.g={...q,h:ZONE.g&&ZONE.g.h||[0,0]};return true};
ZONE.touche=(sx,sy)=>{if(!prend(sx,sy))return toast('Touche une rue','bad');vib(6)};
ZONE.bulle=()=>{const g=ZONE.g;if(!g){if(el)el.hidden=true;return}const b=boite(),p=E.proj(g.x,RD.y(g.x,g.z)+7,g.z);if(!p){b.hidden=true;return}b.hidden=false;const pr=proche(g),[a,n]=g.h||[0,0],T1=pr?'Un arrêt est déjà là':a.toLocaleString('fr-FR')+' habitant'+(a>1?'s':''),T2=pr?esc(pr.name):n?'dont '+n.toLocaleString('fr-FR')+' nouveau'+(n>1?'x':''):'déjà tous desservis',B=b.querySelector('b'),S=b.querySelector('small'),O=b.querySelector('[data-z=ok]');if(B.textContent!==T1)B.textContent=T1;if(S.innerHTML!==T2)S.innerHTML=T2;const t=pr?'Ouvrir':'Poser, 2 000 €';if(O.textContent!==t)O.textContent=t;O.disabled=!pr&&G.money<2000;
 const w=b.offsetWidth||250,h=b.offsetHeight||50,P=document.getElementById('panel'),R=P&&!P.hidden?P.getBoundingClientRect():null,mx=(R&&R.left>innerWidth*.45?R.left:innerWidth)-w/2-8;b.style.transform='translate('+Math.round(Math.max(76+w/2,Math.min(mx,p.x))-w/2)+'px,'+Math.round(Math.max(58,p.y-h-34))+'px)'};
const proche=g=>[...RD.stops.values()].find(s=>!s.own&&!s.m&&hy(s.x-g.x,s.z-g.z)<35);
ZONE.pose=()=>{const g=ZONE.g;if(!g)return;const pr=proche(g);if(pr){ZONE.g=null;return select({k:'stop',o:pr})}if(G.money<2000)return toast('Fonds insuffisants','bad');
 const st=placeStop(g);spend(2000);sfx('build');vib(12);toast('Arrêt « '+st.name+' » posé','good');G.pops.push({x:st.x,y:RD.y(st.x,st.z)+8,z:st.z,t:'−2 000 €',c:'#ffb59e',l:0});ZONE.g=null;ZONE.dern=st;UI.ver++;checkObj();save()};
{const _t=onTap;onTap=function(sx,sy){if(UI.tool==='stop'&&!UI.lpick)return ZONE.touche(sx,sy);return _t.apply(this,arguments)}}
{const _s=setTool;setTool=function(t){if(t!=='stop')ZONE.g=null;return _s.apply(this,arguments)}}
/* poser le doigt sur l'arrêt en main (ou sur sa rue, tout près) le fait glisser ; ailleurs, la carte bouge comme d'habitude */
const cv=document.getElementById('gl');let tire=null;
cv.addEventListener('pointerdown',e=>{if(!playing||UI.tool!=='stop'||!ZONE.g||ptrs.size>1){tire=null;return}const p=E.proj(ZONE.g.x,RD.y(ZONE.g.x,ZONE.g.z)+2,ZONE.g.z);if(p&&hy(p.x-e.clientX,p.y-e.clientY)<46){tire=e.pointerId;if(gest)gest.mode='arret';clearTimeout(CV.lpT)}});
cv.addEventListener('pointermove',e=>{if(tire===e.pointerId&&ptrs.size===1)prend(e.clientX,e.clientY,26)});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(tire===e.pointerId){tire=null;vib(6)}});
/* le repère de l'arrêt en main */
{const _d=drawOverlay;drawOverlay=function(){const r=_d.apply(this,arguments);const g=ZONE.g;if(g&&playing){const y=RD.y(g.x,g.z),p=E.proj(g.x,y+.5,g.z);if(p){const k=1+Math.sin(performance.now()/260)*.06;oc.save();oc.translate(p.x,p.y);oc.lineJoin='round';oc.fillStyle='rgba(20,37,31,.28)';oc.beginPath();oc.ellipse(0,2,11,5,0,0,7);oc.fill();oc.scale(k,k);oc.strokeStyle='#14251f';oc.lineWidth=2.5;oc.fillStyle='#c4431f';oc.beginPath();oc.moveTo(0,0);oc.bezierCurveTo(-5,-11,-15,-15,-15,-27);oc.arc(0,-27,15,Math.PI,0);oc.bezierCurveTo(15,-15,5,-11,0,0);oc.closePath();oc.fill();oc.stroke();oc.fillStyle='#fbf6ea';oc.beginPath();oc.roundRect(-8,-34,16,13,3.5);oc.fill();oc.fillStyle='#14251f';oc.beginPath();oc.roundRect(-5.500,-31.500,11,5,1.5);oc.fill();oc.beginPath();oc.arc(-4,-21,2,0,7);oc.arc(4,-21,2,0,7);oc.fill();oc.restore()}}return r}}
/* ---------- « Aide-moi » : la rue qui servirait le plus d'habitants encore oubliés ---------- */
ZONE.aide=()=>{if(!ZONE.t)return toast('Approche-toi d’une ville','bad');let b=null,bv=0;for(const e of rueAutour(ZONE.t.x,ZONE.t.z,ZONE.S/2)){if(!e.on||e.cut||e.dead||e.len<30)continue;const q=RD.at(e,e.len/2);if(proche(q))continue;const v=ZONE.habitants(q.x,q.z)[1]*(e.av?1.08:1);if(v>bv){bv=v;b=q}}if(!b||bv<5)return toast('Tout le monde a déjà un arrêt à '+ZONE.t.name,'good');
 const q=ZONE.accroche(b.x,b.z,30);if(!q)return;ZONE.g={...q,h:ZONE.habitants(q.x,q.z)};camGo(q.x,q.z,Math.min(E.cam.dist,480));toast('Ici, '+ZONE.g.h[1].toLocaleString('fr-FR')+' habitants n’ont encore aucun arrêt')};
H13.act.zaide=ZONE.aide;
{const _so=sceneObjs;let av=0;sceneObjs=function(){const o=_so();const n=performance.now(),dt=Math.min(.1,(n-av)/1000);av=n;try{ZONE.frame(dt)}catch(e){console.error('zone',e)}return o}}
})();
