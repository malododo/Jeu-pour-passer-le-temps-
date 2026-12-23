/* Phase 15 — conduite : le joueur prend les commandes d'un train de sa compagnie. Vue du conducteur ou vue de derrière, tableau de bord selon l'époque. */
'use strict';
const C15={};
(()=>{
const B=document.body,A=H13.act,hy=Math.hypot,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),nb=n=>Math.round(n).toLocaleString('fr-FR'),dist=m=>m>=950?(m/1000).toFixed(1).replace('.',',')+' km':Math.round(m/10)*10+' m';
const ic=(s,t=20)=>'<svg viewBox="0 0 24 24" width="'+t+'" height="'+t+'" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+s+'</svg>';
const I={vue:ic('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>'),x:ic('<path d="M6 6l12 12M18 6L6 18"/>',18),sif:ic('<path d="M4 10h9l6-4v12l-6-4H4z"/><path d="M7 14v4"/>',22),por:ic('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M12 4v16M9 12H7M15 12h2"/>',22)};
let K=null,EL=null,tm=0;C15.K=()=>K;C15.actif=()=>!!K;
const veh=()=>VEHI[K.o.cons[0]];
/* ---------- style du poste de conduite selon la machine ---------- */
const genre=v=>/^steam/.test(v.mod||'')?'vapeur':/^tgv/.test(v.mod||'')?'tgv':v.y>=1978?'moderne':v.y>=1950?'annees50':'autorail';C15.genre=genre;
/* cadran rond : graduations de 0 à max sur 270° */
const cadran=(id,r,max,pas,txt,s)=>{const P=(a,q)=>[(r+Math.sin(a)*q).toFixed(1),(r-Math.cos(a)*q).toFixed(1)],an=v=>(-135+270*v/max)*Math.PI/180;let g='';const n=Math.round(max/pas);
 for(let i=0;i<=n*2;i++){const a=an(i*pas/2),[x0,y0]=P(a,r-7),[x1,y1]=P(a,r-(i%2?10:13));g+='<path d="M'+x0+' '+y0+'L'+x1+' '+y1+'" stroke="'+s.t+'" stroke-width="'+(i%2?1:1.8)+'"/>'}
 for(let i=0;i<=n;i+=n>8?2:1){const[x,y]=P(an(i*pas),r-20);g+='<text x="'+x+'" y="'+(+y+3)+'" font-size="'+(r>40?9:7.5)+'" text-anchor="middle" fill="'+s.t+'" font-weight="600">'+i*pas+'</text>'}
 return'<svg class="cd15" width="'+r*2+'" height="'+r*2+'" viewBox="0 0 '+r*2+' '+r*2+'"><circle cx="'+r+'" cy="'+r+'" r="'+(r-1)+'" fill="'+s.b+'" stroke="#14251f" stroke-width="1.6"/><circle cx="'+r+'" cy="'+r+'" r="'+(r-5)+'" fill="'+s.f+'" stroke="#14251f" stroke-width="1"/>'+g+'<g id="'+id+'L"></g><text x="'+r+'" y="'+(r>40?r*1.62:r*1.43)+'" font-size="'+(r>40?8:7.5)+'" text-anchor="middle" fill="'+s.t+'">'+txt+'</text><g id="'+id+'"><path d="M'+(r-1.8)+' '+(r+7)+'L'+(r-.8)+' '+(r*.36)+'h1.6L'+(r+1.8)+' '+(r+7)+'z" fill="'+s.a+'"/></g><circle cx="'+r+'" cy="'+r+'" r="4" fill="'+s.b+'" stroke="#14251f"/></svg>'};
const aig=(id,v,max,r)=>{const e=document.getElementById(id);if(e)e.setAttribute('transform','rotate('+(-135+270*cl(v/max,0,1)).toFixed(1)+' '+r+' '+r+')')};
const ST={vapeur:{b:'#d9a63f',f:'#fbf4e0',t:'#2b2118',a:'#a8321c'},autorail:{b:'#c9c2ae',f:'#fbf7ec',t:'#23302b',a:'#c4431f'},annees50:{b:'#b9c2bd',f:'#17231f',t:'#eef3ea',a:'#e2b04a'},moderne:{b:'#39454b',f:'#10181b',t:'#e6eef0',a:'#e8703a'},tgv:{b:'#3a444c',f:'#0d1519',t:'#e6eef0',a:'#e8703a'}};
C15.cadran=cadran;C15.ST=ST;C15.aig=aig;C15.I=I;
/* ---------- limites de vitesse le long du trajet ---------- */
const limites=tr=>{const R=tr.route,L=tr.ci.L,F=tr.F;let ici=1e9,suiv=null;for(const p of R){if(p.c1<F-L)continue;if(p.c0<=F)ici=Math.min(ici,p.vm);else if(p.vm<ici-1&&(!suiv||p.vm<suiv.v-1)&&p.c0-F<1500){suiv={v:p.vm,d:p.c0-F};break}}return{ici:Math.min(ici,tr.ci.vmax),suiv}};
/* limite ronde : 5 km/h près, vers le bas */const rond=v=>Math.max(10,Math.floor(v*3.6/5+.01)*5);
const FR=[0,.35,.75,1.25];
/* la locomotive passe en tête du train : le conducteur voit la voie devant lui */
const enTete=tr=>{if(tr.flip&&!isPP(tr.cons)){tr.flip=false;return true}};
/* vue de la cabine : la fumée passe au-dessus du conducteur au lieu de boucher la vue */
{const _s=steamPuff;steamPuff=function(tr,k){const n=G.puffs.length;_s(tr,k);if(K&&K.o===tr&&K.vf!==false&&G.puffs.length>n){const p=G.puffs[G.puffs.length-1],q=routePos(tr,Math.max(0,tr.F));p.r*=.55;p.vy=7+tr.v*.35;p.vx=q.tx*tr.v*.55+1;p.vz=q.tz*tr.v*.55;p.m=1.5}}}
/* ---------- marche du train ---------- */
{const _u=upTrain;upTrain=function(tr,dt){if(!K||K.t!=='train'||K.o!==tr)return _u(tr,dt);
 K.tps+=dt;const v0=veh(),vap=/^steam/.test(v0.mod||'');
 if(tr.st!=='run'){tr.v=0;K.a=0;tr.t=Math.max(0,tr.t-dt);if(vap&&Math.random()<dt*1.2)steamPuff(tr,.6);
  if(K.pret){if(tr.t>0&&tr.st==='dwell')return;K.ret=(K.ret||0)-dt;if(K.ret>0)return;K.ret=1.2;const f=tr.flip;tryDepart(tr);if(tr.st==='run'){K.pret=0;K.urg=0;K.d0=tr.route[tr.route.length-1].c1-tr.F;if(enTete(tr))fondu();dire('Signal vert','La voie est libre : desserre le frein et avance.')}}return}
 const R=tr.route,ci=tr.ci,L=ci.L,end=R[R.length-1].c1,reste=end-tr.F,lim=limites(tr),mass=ci.wt+tr.cargo.reduce((a,c)=>a+(c.c==='pax'?c.q*.08:c.q),0),vm=ci.vmax*speedMult()*wxSpeed(tr);
 let a=0;const n=K.lev;if(n>0&&tr.v<vm)a=Math.max(.09,Math.min(1.1,ci.pw/(mass*Math.max(tr.v,3)))*1.25)*n/3;else if(n<0)a=-FR[-n];a-=.012+.00002*tr.v*tr.v;
 /* protections : fin de quai, train devant, grand excès de vitesse */
 const arret=Math.min(end,CT.limite(tr,end)),da=arret-tr.F,bes=tr.v*tr.v/(2*Math.max(.05,da));K.urg2=0;K.dev=arret<end-1?da:0;
 if(tr.v>.3&&bes>1.35&&a>-bes){a=-Math.min(8,bes);K.urg2=1}else if(tr.v>lim.ici*1.18+1.5){a=Math.min(a,-.9);K.urg2=2}
 if(K.urg2){K.urg=Math.max(K.urg||0,K.urg2===1?2:1);K.lev=Math.min(K.lev,0)}
 K.a+=(a-K.a)*Math.min(1,dt*5);const av=tr.v;tr.v=Math.max(0,Math.min(vm,tr.v+a*dt));if(da<=.05)tr.v=0;tr.F=Math.min(arret,tr.F+tr.v*dt);if(av>.2&&tr.v===0)K.sec=Math.max(K.sec||0,0);
 for(let i=0;i<R.length-1;i++){const p=R[i];if(p.rel||p.c1>tr.F-L-2)continue;p.rel=true;if(!R.slice(i+1).some(q=>q.sg===p.sg))CT.lache(p.sg.id,tr.id)}
 if(vap){tr.sm-=dt;if(tr.sm<=0){tr.sm=tr.v<.2?.7:.12+.35*(1-tr.v/ci.vmax);steamPuff(tr,n>0?1.1:.6)}}
 K.lim=lim;K.reste=reste}}
/* ouvrir les portes : les voyageurs descendent, la prime dépend de la précision et de la douceur */
const portes=()=>{const tr=K.o;if(tr.st!=='run'){if(tr.st==='wait'){dire('Signal rouge','Un autre train occupe la voie. Départ dès qu’elle se libère.');return}K.pret=1;K.ret=0;return}
 if(tr.v>.1)return dire('Arrête-toi d’abord','Les portes s’ouvrent seulement à l’arrêt.');const d=K.reste;if(d>15)return dire('Encore '+dist(d),'Avance jusqu’au quai pour ouvrir les portes.');
 const p=tr.route[tr.route.length-1],s=p.from+p.dir*(tr.F-p.c0),py=tr.py,st=TK.sts.get(tr.dst);arrive(tr);tr.at.s=s;K.pret=0;K.lev=0;
 const g=tr.py-py,note=K.urg?0:d<2?3:d<6?2:1,pr=[0,100,250,500][note]*(year()<1950?1:4);if(pr)earn(pr,'rail');K.urg=0;sfx(note>1?'win':'cash');
 dire((st?st.name:'Arrivée')+' : '+['arrivée brusque','bon arrêt','bel arrêt','arrêt parfait'][note],(g>0?'Billets '+nb(g)+' €. ':'')+(pr?'Prime du conducteur '+nb(pr)+' €. ':'')+'Appuie sur « Partir » pour continuer.',5)};
/* ---------- messages du poste ---------- */
let msT=0;const dire=(t,d,s=3.5)=>{if(!EL)return;const m=EL.querySelector('.ms15');m.innerHTML='<b>'+t+'</b>'+(d?'<span>'+d+'</span>':'');m.hidden=false;clearTimeout(msT);msT=setTimeout(()=>{m.hidden=true},s*1000)};C15.dire=dire;
const fondu=()=>{if(!EL)return;const f=document.createElement('div');f.className='fo15';EL.append(f);setTimeout(()=>f.remove(),900)};C15.fondu=fondu;
/* ---------- son ---------- */
let sn=null;const son=()=>{if(sn||!SET.sound)return;try{sfx('click');if(!AC)return;const n=AC.sampleRate*2,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){l=l*.96+(Math.random()*2-1)*.04;d[i]=l*4}const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;s.loop=true;f.type='lowpass';f.frequency.value=200;g.gain.value=0;s.connect(f);f.connect(g);g.connect(AC.destination);s.start();const o=AC.createOscillator(),og=AC.createGain();o.type='sawtooth';o.frequency.value=50;og.gain.value=0;const of=AC.createBiquadFilter();of.type='lowpass';of.frequency.value=380;o.connect(of);of.connect(og);og.connect(AC.destination);o.start();sn={s,f,g,o,og,t:0,b}}catch(e){sn=null}};
const bruit=(f,v,d)=>{try{const s=AC.createBufferSource(),q=AC.createBiquadFilter(),g=AC.createGain(),t=AC.currentTime;s.buffer=sn.b;q.type='bandpass';q.frequency.value=f;q.Q.value=.8;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(q);q.connect(g);g.connect(AC.destination);s.start(t,Math.random());s.stop(t+d+.02)}catch(e){}};
const sonFin=()=>{if(!sn)return;try{sn.s.stop();sn.o.stop()}catch(e){}sn=null};
const sonMaj=dt=>{if(!sn)return;const v=K.vit(),t=AC.currentTime,vap=K.g==='vapeur';sn.g.gain.setTargetAtTime(SET.sound&&G.spd?Math.min(.12,v*.004):0,t,.15);sn.f.frequency.setTargetAtTime(180+v*16,t,.2);
 const mo=K.moteur?K.moteur():vap?[0,0]:[45+v*2.2,.006+(K.lev>0?.012:0)];sn.o.frequency.setTargetAtTime(mo[0]||40,t,.08);sn.og.gain.setTargetAtTime(SET.sound&&G.spd?mo[1]:0,t,.1);
 if(K.t!=='train'||v<.4||!G.spd||!SET.sound)return;sn.t+=v*dt;const pas=vap?2.4:18;if(sn.t>pas){sn.t%=pas;if(vap)bruit(900,K.lev>0?.16:.05,.14);else{bruit(300,.12,.07);setTimeout(()=>sn&&bruit(280,.1,.07),Math.min(300,2500/v))}}};
/* ---------- caméra ---------- */
const FOV0=.8;
/* direction et position lissées ; le regard tourne quand on glisse le doigt */
const poser=(cam,x,y,z,dx,dz,pi,D,fov)=>{const L=hy(dx,dz)||1;dx/=L;dz/=L;const ya=Math.atan2(-dx,-dz)+(K.rx||0),p=cl(pi+(K.ry||0),-.5,1.2),cp=Math.cos(p);cam.dist=D;cam.pitch=p;cam.yaw=ya;cam.fov=fov;cam.tx=x-D*cp*Math.sin(ya);cam.tz=z-D*cp*Math.cos(ya);cam.ty=y-D*Math.sin(p)};C15.poser=poser;
{const _c=E.camUpdate;E.camUpdate=function(){if(K){if(!playing||(K.t==='train'&&!G.trains.includes(K.o))){quitter()}else K.cam(this.cam)}return _c.apply(this,arguments)}}
const eclat=()=>{if(!EL)return;const f=document.createElement('div');f.className='fo15 j';EL.prepend(f);setTimeout(()=>f.remove(),900)};
const enGare=(tr,d)=>{const R=tr.route;d=Math.max(0,d);for(const p of R)if(d<=p.c1)return!!p.sg.st;return!!R[R.length-1].sg.st};
const camTrain=c=>{const tr=K.o;if(!tr.route)return;const v=veh(),F=tr.F,vap=K.g==='vapeur';const p=d=>routePos(tr,Math.max(0,d));if(K.tubR!==tr.route&&tr.st==='run')tube(tr);
 /* dans un tunnel, on revient toujours à la place du conducteur */const re0=vap?v.len*.36:.4,tn=!!K.tub&&tr.st==='run'&&p(F-(K.vue?v.len+8:re0)).tn;if(K.tubV&&!tn)eclat();K.tubV=tn;/* sous la halle d'une gare aussi : le toit cacherait le train */const ga=K.vue&&!tn&&enGare(tr,F-v.len*.5);if(K.vf!==(K.vue===0||tn||ga)){K.vf=K.vue===0||tn||ga;if(EL){EL.classList.toggle('v0',K.vf);EL.classList.toggle('v1',!K.vf)}}
 if(K.vf){/* place du conducteur : au bout avant pour les machines modernes, juste devant l'abri pour la vapeur */
  const re=vap?v.len*.36:.4,q=p(F-re),a=p(F),b=p(F-Math.min(v.len,F)),dx=a.x-b.x,dz=a.z-b.z,ex=hy(dx,dz)>1;const h=vap?4.35:K.g==='tgv'?2.7:3.05;const lg=vap?0:-.55;poser(c,q.x-q.tz*lg,q.y+h,q.z+q.tx*lg,ex?dx:q.tx,ex?dz:q.tz,(vap?.075:.03)-Math.atan2(a.y-b.y,hy(dx,dz)||1),40,1.0)}
 else{const q=p(F-v.len*.5),a=p(F),b=p(F-Math.min(40,F)),dx=a.x-b.x,dz=a.z-b.z,l=hy(dx,dz)||1,D=v.len+26,m=K.m||(K.m=[dx/l,dz/l]);m[0]+=(dx/l-m[0])*.08;m[1]+=(dz/l-m[1])*.08;const ya=Math.atan2(-m[0],-m[1])+.42+(K.rx||0),pi=cl(.3+(K.ry||0),.08,1.2),sol=W.pickH?W.hAt(q.x,q.z):0;Object.assign(c,{dist:D,pitch:pi,yaw:ya,fov:.85,tx:q.x+m[0]*6,tz:q.z+m[1]*6,ty:q.y+2.4});const ex=c.tx+D*Math.cos(pi)*Math.sin(ya),ez=c.tz+D*Math.cos(pi)*Math.cos(ya),hs=W.hAt(ex,ez)+2.5,ey=c.ty+D*Math.sin(pi);if(ey<hs)c.pitch=Math.asin(cl((hs-c.ty)/D,-1,1))}};
/* ---------- dans les tunnels : voûte en pierre, lampes et lumière du jour au bout ---------- */
const PRT=(()=>{const P=[[-2.95,-.1],[-2.95,3.1]];for(let i=1;i<8;i++){const a=Math.PI-i*Math.PI/8;P.push([Math.cos(a)*2.95,3.1+Math.sin(a)*2.75])}P.push([2.95,3.1],[2.95,-.1]);return P})();
const tube=tr=>{if(K.tub){E.free(K.tub);K.tub=null}K.tubR=tr.route;const end=tr.route[tr.route.length-1].c1,g=new Geo(),PI=[C('#7d6f5e'),C('#8a7b68'),C('#75685a')],BA=C('#8d7a62'),TR=C('#5e4632'),RA=C('#dfe5ea'),LA=C('#ffe9a8'),JO=C('#eaf6ff');let n=0,av=null,k=0;K.por=[];const pt=(q,o)=>[q.x-q.tz*o[0],q.y+o[1],q.z+q.tx*o[0]];
 const jour=(q,s)=>{const c=pt(q,[0,2.4]);for(let i=0;i<PRT.length-1;i++){const a=pt(q,PRT[i]),b=pt(q,PRT[i+1]);s>0?g.tri(null,c,b,a,JO):g.tri(null,c,a,b,JO);s>0?g.tri(null,c,a,b,JO):g.tri(null,c,b,a,JO)}};
 for(let d=0;d<=end;d+=5){const q=routePos(tr,d);if(!q.tn){if(av){jour(av,1);K.por.push([d-5,-1])}av=null;continue}n++;if(!av){av=q;K.por.push([d,1]);jour(q,-1);continue}k++;
  for(let i=0;i<PRT.length-1;i++)g.quad(null,pt(av,PRT[i]),pt(q,PRT[i]),pt(q,PRT[i+1]),pt(av,PRT[i+1]),PI[(k+(i>>1))%3]);
  g.quad(null,pt(av,[2.95,-.1]),pt(q,[2.95,-.1]),pt(q,[-2.95,-.1]),pt(av,[-2.95,-.1]),BA);
  for(let j=0;j<7;j++){const s=routePos(tr,d-5+j*.72),z=s.y+.04,w=.13,A=(u,v)=>[s.x-s.tz*u+s.tx*v,z,s.z+s.tx*u+s.tz*v];g.quad(null,A(1.25,-w),A(1.25,w),A(-1.25,w),A(-1.25,-w),TR)}
  for(const u of[-.74,.74])g.quad(null,pt(av,[u+.05,.18]),pt(q,[u+.05,.18]),pt(q,[u-.05,.18]),pt(av,[u-.05,.18]),RA);
  if(k%5===0)for(const u of[-2.8,2.8])g.box(M4.basis(...pt(q,[u,2.75]),q.tx,0,q.tz,1),0,0,0,.5,.34,.16,LA);av=q}
 /* devant chaque entrée : la tranchée, murs de soutènement et voie bien dégagée */
 for(const[d0,s]of K.por)for(let i=0;i<8;i++){const a=routePos(tr,cl(d0-s*(20-i*3),0,end)),b=routePos(tr,cl(d0-s*(17-i*3),0,end));const[p,q]=s>0?[a,b]:[b,a];g.quad(null,pt(p,[3.4,-.32]),pt(q,[3.4,-.32]),pt(q,[-3.4,-.32]),pt(p,[-3.4,-.32]),BA);for(const u of[-3.4,3.4]){const hp=Math.max(-.2,W.hAt(...pt(p,[u*1.05,0]).filter((_,j)=>j!==1))-p.y+.35),hq=Math.max(-.2,W.hAt(...pt(q,[u*1.05,0]).filter((_,j)=>j!==1))-q.y+.35);if(hp<.15&&hq<.15)continue;const w=[pt(p,[u,-.4]),pt(q,[u,-.4]),pt(q,[u,hq]),pt(p,[u,hp])];if(u>0)w.reverse();g.quad(null,...w,PI[1]);w.reverse();g.quad(null,...w,PI[1]);g.quad(null,pt(p,[u-.25,hp]),pt(q,[u-.25,hq]),pt(q,[u+.25,hq]),pt(p,[u+.25,hp]),PI[2]);g.quad(null,pt(p,[u+.25,hp]),pt(q,[u+.25,hq]),pt(q,[u-.25,hq]),pt(p,[u-.25,hp]),PI[2])}}
 if(n)K.tub=E.mesh(g)};
/* le terrain est ouvert au-dessus de la tranchée la plus proche */
const tranchee=()=>{const u=E.cut15;if(!u)return;let b=null,bd=500;if(K&&K.t==='train'&&K.por&&K.tubR===K.o.route&&K.o.st==='run')for(const q of K.por){const d=Math.abs(q[0]-K.o.F);if(d<bd){bd=d;b=q}}if(!b)return u.set(0,0,0,0);const e=K.tubR[K.tubR.length-1].c1,p=routePos(K.o,cl(b[0]-b[1]*19,0,e)),q=routePos(K.o,cl(b[0]+b[1]*9,0,e));u.set(p.x,p.z,q.x,q.z)};
const dansTunnel=()=>K&&K.t==='train'&&K.o.route&&K.tubV;
{const _s=sceneObjs;sceneObjs=function(){tranchee();if(dansTunnel())return[{m:K.tub}];const o=_s.apply(this,arguments);if(K&&K.tub)o.push({m:K.tub});return o};const _t=trackObjs;trackObjs=function(){return dansTunnel()?[]:_t.apply(this,arguments)}}
/* au ras du sol, le terrain proche est préparé en premier, avec toute sa finesse */
{const _o=W.terrainObjs;W.terrainObjs=function(){if(K){const e=E.eye;let b=null,bd=1e9;for(const t of this.tiles){if(t.m[0])continue;const d=Math.max(Math.abs(t.cx-e[0]),Math.abs(t.cz-e[2]));if(d<760&&d<bd){bd=d;b=t}}this.proche=b}else this.proche=null;return _o.apply(this,arguments)}}
/* ---------- écran ---------- */
const BT=(k,t,c='')=>'<button data-c="'+k+'" class="bt15 '+c+'">'+t+'</button>';
const NIV=g=>g==='vapeur'?['Vapeur 3','Vapeur 2','Vapeur 1','Neutre','Frein 1','Frein 2','Frein 3']:['Traction 3','Traction 2','Traction 1','Neutre','Frein 1','Frein 2','Frein 3'];
const planche=()=>{const g=K.g,s=ST[g],vm=Math.ceil((veh().vmax+5)/20)*20,pas=vm>200?40:20;let c=cadran('vi15',48,vm,pas,'km/h',s);if(g==='vapeur')c=cadran('pr15',38,16,4,'bar',s)+c+cadran('fr15',38,6,2,'frein',s);else if(g==='tgv'||g==='moderne')c='<div class="ec15"><b id="nv15">0</b><small>km/h</small><i id="bv15"></i></div>'+c+'<div class="ec15 d"><small>Prochain arrêt</small><b id="nd15"></b><i id="bd15"></i></div>';else c=cadran('pr15',38,g==='autorail'?3:15,g==='autorail'?1:5,g==='autorail'?'tr ×1000':veh().elec?'A ×100':'tr ×100',s)+c+cadran('fr15',38,6,2,'frein',s);return c};
const monter=()=>{EL=document.createElement('div');EL.id='c15';EL.className='g-'+K.g+' v'+K.vue;const N=NIV(K.g);
 EL.innerHTML='<div class="vi15"><i></i></div><div class="ti15"></div><div class="ta15"><div class="pl15">'+planche()+'</div></div>'+
 '<div class="ha15"><div class="ar15"><small>Prochain arrêt</small><b></b><span></span><i class="pr15"><u></u></i></div><div class="li15"><b></b></div><div class="su15" hidden></div></div>'+
 '<div class="dr15">'+BT('spd','× 1')+BT('vue',I.vue)+BT('fin',I.x+'<span>Quitter</span>','q')+'</div>'+
 '<div class="ms15" hidden></div><div class="ga15">'+BT('sif',I.sif+'<span>Siffler</span>')+BT('por',I.por+'<span>Portes</span>','p')+'</div>'+
 '<div class="le15"><em></em><div class="ra15">'+N.map((t,i)=>'<i style="top:'+(i/6*100)+'%"'+(i===3?' class="z"':'')+'></i>').join('')+'<b><u></u></b></div><span class="h">'+(K.g==='vapeur'?'Vapeur':'Avance')+'</span><span class="l">Frein</span></div>';
 B.append(EL);
 EL.addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;e.stopPropagation();vib(8);const k=b.dataset.c;if(k==='fin')quitter();else if(k==='vue'){K.vue=1-K.vue;K.rx=K.ry=0;K.m=null;K.vf=null;if(K.vue&&K.o.route&&enGare(K.o,K.o.F-veh().len*.5))dire('Vue de derrière','Elle s’affiche dès que le train sort de la gare.')}else if(k==='spd'){G.spd=G.spd>=4?1:G.spd===2?4:2}else if(k==='sif')U14.siffle(K.o);else if(k==='por')portes()});
 /* manette : on la fait glisser, elle garde sa position */
 const R=EL.querySelector('.ra15'),lev=e=>{const r=R.getBoundingClientRect(),n=3-Math.round(cl((e.clientY-r.top)/r.height,0,1)*6);if(n!==K.lev){K.lev=n;vib(6);maj()}};let pr=0;const LE=EL.querySelector('.le15');LE.addEventListener('pointerdown',e=>{pr=1;try{LE.setPointerCapture(e.pointerId)}catch(x){}lev(e);e.stopPropagation();e.preventDefault()});LE.addEventListener('pointermove',e=>{if(pr)lev(e)});for(const k of['pointerup','pointercancel'])LE.addEventListener(k,()=>pr=0);
 regard(EL)};
/* glisser sur le paysage : tourner la tête ; elle revient d'elle-même */
const regard=el=>{let r=null;el.addEventListener('pointerdown',e=>{if(e.target.closest('button,.le15,.vo15,.pe15'))return;r={x:e.clientX,y:e.clientY,a:K.rx||0,b:K.ry||0,id:e.pointerId};K.tient=1});el.addEventListener('pointermove',e=>{if(!r||r.id!==e.pointerId||!K)return;K.rx=cl(r.a+(r.x-e.clientX)*-.005,-2.6,2.6);K.ry=cl(r.b+(e.clientY-r.y)*.003,-.35,.6)});for(const k of['pointerup','pointercancel'])el.addEventListener(k,e=>{if(r&&r.id===e.pointerId){r=null;if(K)K.tient=0}})};C15.regard=regard;
const tx=(e,t)=>{if(e&&e.textContent!==t)e.textContent=t},q=s=>EL.querySelector(s);C15.tx=tx;
const maj=()=>{if(!K||!EL)return;K.maj()};
const majTrain=()=>{const tr=K.o,run=tr.st==='run',v=tr.v*3.6,l=trLine(tr),st=run?TK.sts.get(tr.dst):l&&TK.sts.get(l.stops[tr.k%l.stops.length]),lim=run?K.lim||limites(tr):null,d=run?tr.route[tr.route.length-1].c1-tr.F:0,qp=tr.cargo.reduce((a,c)=>a+(c.c==='pax'?c.q:0),0);
 tx(q('.ar15 b'),st?st.name:'Aucun arrêt');tx(q('.ar15 span'),run?d<15&&tr.v<.1?'À quai':dist(d)+(qp?', '+nb(qp)+' voyageurs':''):(tr.st==='wait'?'Attend le signal':tr.st==='nopath'?'Voie bloquée':tr.t>.5?'Les voyageurs montent':'Prêt à partir')+(qp?', '+nb(qp)+' voyageurs':''));q('.ar15 u').style.setProperty('--w',(run?cl(100*(1-d/Math.max(d,K.d0||d)),0,100):0).toFixed(1)+'%');
 const lb=q('.li15');lb.hidden=!run;if(run){const r=rond(lim.ici);tx(q('.li15 b'),''+r);lb.classList.toggle('al',v>r+5)}
 const su=q('.su15');let s='';if(run){if(K.urg2===1)s='Freinage d’urgence';else if(K.urg2===2)s='Trop vite : freinage automatique';else if(v>rond(lim.ici)+5)s='Trop vite, ralentis';else if(K.dev&&K.dev<900)s='Train devant à '+dist(K.dev);else if(d<tr.v*tr.v/(2*.6)+60&&d>15&&tr.v>3)s='Freine pour la gare';else if(d<=15&&tr.v<.1)s='À quai : ouvre les portes';else if(lim.suiv&&lim.suiv.d<tr.v*22+80)s=rond(lim.suiv.v)+' km/h dans '+dist(lim.suiv.d)}if(tr.st==='nopath')s=tr.msg;su.hidden=!s;tx(su,s);su.classList.toggle('ro',!!K.urg2||(run&&v>rond(lim.ici)+5));
 tx(q('.le15 em'),NIV(K.g)[3-K.lev]);q('.ra15 b').style.setProperty('--p',((3-K.lev)/6*100)+'%');q('.le15').dataset.s=K.lev>0?'a':K.lev<0?'f':'n';
 const po=q('[data-c=por]'),ouv=!run;tx(po.querySelector('span'),ouv?'Partir':'Ouvrir');po.classList.toggle('ok',ouv?tr.t<=.5&&!K.pret:d<=15&&tr.v<.1);tx(q('[data-c=spd]'),'× '+(G.spd||0));
 const vm=Math.ceil((veh().vmax+5)/20)*20;aig('vi15',v,vm,48);if(lim){const e=document.getElementById('vi15L'),a=-135+270*cl(rond(lim.ici)/vm,0,1);if(e&&K.la!==a){K.la=a;e.innerHTML='<path d="M48 4v9" stroke="#e8703a" stroke-width="3" stroke-linecap="round" transform="rotate('+a.toFixed(1)+' 48 48)"/>'}}
 K.fp=(K.fp||0)+(((K.lev<0?-K.lev*1.7:run?0:3.5))-(K.fp||0))*.3;aig('fr15',K.fp,6,38);const mo=K.g==='vapeur'?[12.5-Math.max(0,K.lev)*.8+Math.sin(E.time*.7)*.15,16]:K.g==='autorail'?[.6+v/veh().vmax*1.6+Math.max(0,K.lev)*.2,3]:[1.2+Math.max(0,K.lev)*3.8+v*.01,15];aig('pr15',mo[0],mo[1],38);
 tx(document.getElementById('nv15'),''+Math.round(v));tx(document.getElementById('nd15'),run?dist(d):'À quai');const bv=document.getElementById('bv15');if(bv){bv.style.setProperty('--w',(100*cl(v/veh().vmax,0,1)).toFixed(0)+'%');document.getElementById('bd15').style.setProperty('--w',(run?cl(100*(1-d/Math.max(d,K.d0||d)),0,100):100).toFixed(0)+'%')}};
/* ---------- entrer, sortir ---------- */
/* de près, les ombres collent aux roues */const ombre=p=>{const s=E.sunL&&E.sunL.shadow;if(s){s.normalBias=p?.2:.6;s.bias=p?-.0003:-.0004}};
const entrer=k=>{if(K)quitter();if(UI.cab)H13.sortir();UI.tool!=='explore'&&setTool('explore');U14.ferme&&U14.ferme();closePanel();K=Object.assign({rx:0,ry:0,vue:0,lev:0,a:0,tps:0,av:{...E.cam},spd:G.spd},k);UI.follow=0;UI.autoPitch=false;CV.zd=CV.zt=CV.pt=CV.yawT=null;CV.vx=CV.vz=0;ombre(1);B.classList.add('cab13','cond15');if(!G.spd)G.spd=1;if(G.spd>1)G.spd=1};C15.entrer=entrer;
const train=tr=>{const v=VEHI[tr.cons[0]];entrer({t:'train',o:tr,g:genre(v),cam:camTrain,maj:majTrain,vit:()=>tr.v});if(!tr.ci)tr.ci=consInfo(tr.cons);enTete(tr);if(tr.st==='run'){K.d0=tr.route[tr.route.length-1].c1-tr.F;K.lev=tr.v>1?1:0}else{K.pret=0;tr.t=Math.min(tr.t,4)}monter();son();maj();tm=setInterval(maj,120);dire(v.n||'Train',tr.st==='run'?'Tu as les commandes. Pousse la manette pour avancer, tire-la pour freiner.':'Appuie sur « Partir », puis pousse la manette vers le haut.',6)};C15.train=train;
const quitter=()=>{if(!K)return;const k=K;if(k.tub)E.free(k.tub);K=null;clearInterval(tm);sonFin();if(EL)EL.remove();EL=null;ombre(0);B.classList.remove('cab13','cond15');E.near15=0;if(k.t==='auto')Object.assign(E.cam,{tx:k.x,tz:k.z});else if(k.o.pos)Object.assign(E.cam,{tx:k.o.pos[0][0],tz:k.o.pos[0][2]});Object.assign(E.cam,{dist:Math.min(420,k.av.dist),pitch:k.av.pitch,yaw:k.av.yaw,fov:FOV0});G.spd=k.spd||1;UI.autoPitch=true;if(k.fin)k.fin();UI.ver++;save()};C15.quitter=quitter;
C15.monte=e=>{EL=e};C15.pose=()=>EL;C15.demarre=()=>{son();maj();tm=setInterval(maj,120)};
A.cond=b=>{const o=G.trains.find(t=>t.id===+b.dataset.v);if(o)train(o)};
/* le regard revient devant, le son suit */
{const _t=trainMats;let d=performance.now();trainMats=function(){const n=performance.now(),dt=Math.min(.1,(n-d)/1000);d=n;if(K){if(!K.tient){const f=Math.exp(-dt*2.2);K.rx*=f;K.ry*=f}sonMaj(dt*(G.spd||0))}return _t.apply(this,arguments)}}
{const _j=E.setDay;E.setDay=function(t){return _j.call(this,K?cl(t,.3,.68):t)}}
/* rien ne s'ouvre par-dessus la conduite */
document.addEventListener('keydown',e=>{if(!K||K.t!=='train')return;const k=e.key;if(k==='ArrowUp'||k==='z')K.lev=Math.min(3,K.lev+1);else if(k==='ArrowDown'||k==='s')K.lev=Math.max(-3,K.lev-1);else return;e.preventDefault();e.stopImmediatePropagation();maj()},true);
})();
