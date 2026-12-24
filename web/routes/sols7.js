/* SOL UNIQUE DES VILLES ET DES ROUTES (refonte) — remplace, près de la caméra, l'empilement de bandes de
   chaussée, de trottoir, d'éventails de carrefour et de disques de place par UNE seule surface : le terrain.
   Une fenêtre carrée autour de la caméra contient, pour chaque mètre, la distance signée au bord de la
   chaussée la plus proche (négative dessus). Le terrain lit cette carte et peint chaussée, bordure, trottoir,
   parvis : il n'y a plus rien à raccorder, donc plus de trou, de chevauchement ni de sol qui perce.
   Les angles de trottoir sont arrondis par un minimum lissé entre deux rues qui se croisent.
   Au loin (hors fenêtre) et sur les ponts, les bandes d'origine restent affichées. */
'use strict';
const URB={N:1024,cx:1e9,cz:1e9,T:0,ver:0,seen:-1,on:false,ms:0};
(function(){
const N=URB.N;let A=null,B=null,D1,D2,DC,G1,G2,SF,SW,PD,QD;
/* rues qui se prolongent l'une l'autre : même groupe (pas d'arrondi entre elles) */
function*groups(){let pas=0;const n=RD.edges.length,p=new Int32Array(n);for(let i=0;i<n;i++)p[i]=i;const f=i=>{while(p[i]!==i)i=p[i]=p[p[i]];return i};
 for(const nd of RD.nodes){if((++pas&511)===0)yield;const L=[];for(const id of nd.e){const e=RD.edges[id];if(!e||e.dead||e.cut||!e.on)continue;const P=e.pts,q=e.a===nd.id?P[1]:P[P.length-2];if(!q)continue;L.push([id,Math.atan2(q.z-nd.z,q.x-nd.x)])}
  const C2=[];for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){let d=Math.abs(L[i][1]-L[j][1]);if(d>Math.PI)d=6.28318-d;if(d>2.35||L.length===2)C2.push([d,i,j])}
  C2.sort((a,b)=>b[0]-a[0]);const used=new Set();for(const[,i,j]of C2){if(used.has(i)||used.has(j))continue;used.add(i);used.add(j);p[f(L[i][0])]=f(L[j][0])}}
 return i=>f(i)}
URB.build=function(cx,cz,T){return TACHES.vite(URB.peindre(cx,cz,T))};
URB.peindre=function*(cx,cz,T){const t0=performance.now(),ver0=URB.ver;const M=N*N,S=N*T,ox=cx-S/2,oz=cz-S/2;
 if(!A){A=new Uint8Array(M*4);B=new Uint8Array(M*4)}if(!D1){D1=new Float32Array(M);D2=new Float32Array(M);DC=new Float32Array(M);SF=new Float32Array(M);SW=new Float32Array(M);PD=new Float32Array(M);QD=new Float32Array(M);G1=new Uint16Array(M);G2=new Uint16Array(M)}clearTimeout(URB.repos);const fini=()=>{clearTimeout(URB.repos);URB.repos=setTimeout(()=>{D1=D2=DC=SF=SW=PD=QD=G1=G2=null;URB.co=null},4000)};
 D1.fill(99);D2.fill(99);yield;DC.fill(99);SF.fill(0);yield;SW.fill(0);PD.fill(99);yield;QD.fill(-99);G1.fill(-1);G2.fill(-1);yield;let pas=0;
 const y=year(),tn=1,gv0=URB.ver,ne=RD.edges.length,grp=(URB.gv===gv0&&URB.gf)||(URB.gf=yield*groups());URB.gv=gv0;const near=(x,z,m)=>x>ox-m&&x<ox+S+m&&z>oz-m&&z<oz+S+m;
 const deck=typeof PONT!=='undefined'&&PONT.deckAt?(x,z)=>{PONT.ici=ec;const v=PONT.deckAt(x,z);PONT.ici=-1;return v!=null&&!(typeof TUNP!=='undefined'&&TUNP.devant(x,z))}:()=>false;let ec=-1;
 /* distance à un segment : appelle f(k, d) pour chaque texel à moins de R */
 const seg=(ax,az,bx,bz,R,f)=>{const i0=Math.max(0,Math.floor((Math.min(ax,bx)-R-ox)/T)),i1=Math.min(N-1,Math.ceil((Math.max(ax,bx)+R-ox)/T)),j0=Math.max(0,Math.floor((Math.min(az,bz)-R-oz)/T)),j1=Math.min(N-1,Math.ceil((Math.max(az,bz)+R-oz)/T));
  const dx=bx-ax,dz=bz-az,l2=dx*dx+dz*dz||1e-9,R2=R*R;for(let j=j0;j<=j1;j++){const z=oz+(j+.5)*T-az;for(let i=i0;i<=i1;i++){const x=ox+(i+.5)*T-ax;let q=(x*dx+z*dz)/l2;q=q<0?0:q>1?1:q;const px=x-dx*q,pz=z-dz*q,d=px*px+pz*pz;if(d<R2)f(j*N+i,Math.sqrt(d),x,z)}}};
 yield;for(const e of RD.edges){if((++pas&1023)===0)yield;if(!e||e.dead||e.cut||!e.on)continue;const P=e.pts,m=P[P.length>>1];if(!near(m.x,m.z,(e.len||0)/2+40))continue;yield;
  const rue=e.kind==='rue',hw=e.av?5.4:e.ru?2.4:rue?3.6:RDhw(e,3.1),sw=rue?(e.av?2.4:e.ru?.9:1.8):0,R=hw+8,g=e.id<ne?grp(e.id):60000,t=RD.nodes[e.a].town,core=t&&Math.hypot(m.x-t.x,m.z-t.z)<t.Rs*.45;
  const sf=(e.ped&&y>=1975)?.25:e.ru?.5:y<1910?(rue?.5:0):(y<1950&&rue&&core)?.5:((y<1925&&!rue)||(e.rank===3&&y<1950))?0:1;
  const TV=rue?[]:W.towns.filter(q=>{if(!townCount(q)||!near(q.x,q.z,q.Rs))return false;for(const p of P)if(Math.hypot(p.x-q.x,p.z-q.z)<q.Rs+60)return true;return false}),sf0=sf,sw0=sw;
  const put=(k,dc)=>{let sf=sf0,sw=sw0;if(TV.length){const x=ox+(k%N+.5)*T,z=oz+((k/N|0)+.5)*T;for(const q of TV){const r=Math.hypot(x-q.x,z-q.z)/q.Rs;if(r<.92){sf=y<1910||(y<1950&&r<.45)?.5:1;sw=1.8;break}}}const d=dc-hw;if(g===G1[k]){if(d<D1[k]){D1[k]=d;DC[k]=dc;SF[k]=sf;SW[k]=sw}}else if(d<D1[k]){D2[k]=D1[k];G2[k]=G1[k];D1[k]=d;G1[k]=g;DC[k]=dc;SF[k]=sf;SW[k]=sw}else if(d<D2[k]){D2[k]=d;G2[k]=g}};
  for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],L=Math.hypot(b.x-a.x,b.z-a.z);if(!near((a.x+b.x)/2,(a.z+b.z)/2,L/2+20))continue;yield;
   ec=e.id;const n=Math.max(1,Math.ceil(L/5));let st=null;/* les tronçons posés sur un pont ou un viaduc ne se peignent pas sur le sol */
   for(let q=0;q<=n;q++){const ok=q<n&&!deck(a.x+(b.x-a.x)*(q+.5)/n,a.z+(b.z-a.z)*(q+.5)/n);if(ok&&st===null)st=q;if(st!==null&&(!ok||q-st>=6)){/* par bouts de 30 m : une longue diagonale ne balaie plus tout le carré */seg(a.x+(b.x-a.x)*st/n,a.z+(b.z-a.z)*st/n,a.x+(b.x-a.x)*q/n,a.z+(b.z-a.z)*q/n,R,put);st=ok?q:null;if((q&31)===0)yield}}}}
 if(typeof TUNP!=='undefined'&&W.gv>=7)TUNP.effacer((cx,cz,r,ok)=>{if(!near(cx,cz,r+4))return;for(let j=Math.max(0,Math.floor((cz-r-oz)/T));j<=Math.min(N-1,Math.ceil((cz+r-oz)/T));j++)for(let i=Math.max(0,Math.floor((cx-r-ox)/T));i<=Math.min(N-1,Math.ceil((cx+r-ox)/T));i++)if(ok(ox+(i+.5)*T,oz+(j+.5)*T)){const k=j*N+i;D1[k]=99;D2[k]=99;DC[k]=99;G1[k]=-1;G2[k]=-1}});
 /* parvis, places, allées, îlots pavés */
 const pd=(k,d)=>{if(d<PD[k])PD[k]=d};
 const disc=(x,z,r)=>{if(near(x,z,r+8))seg(x,z,x,z,r+8,(k,d)=>pd(k,d-r))};
 const rect=(x,z,w,l,ry)=>{if(!near(x,z,w+l))return;const c=Math.cos(ry),s=Math.sin(ry);seg(x,z,x,z,Math.hypot(w,l)/2+8,(k,_,dx,dz)=>{const u=Math.abs(dx*c-dz*s)-w/2+1.2,v=Math.abs(dx*s+dz*c)-l/2+1.2;pd(k,Math.hypot(Math.max(u,0),Math.max(v,0))+Math.min(0,Math.max(u,v))-1.2)})};
 yield;for(const t of W.towns){if(!near(t.x,t.z,t.Rs+60))continue;yield;if(!t.pf&&townCount(t)&&typeof TOWN_PLAN!=='undefined')disc(t.x,t.z,TOWN_PLAN[t.tier].r0-1);for(const p of t.places||[])disc(p.x,p.z,p.r);if(t.plan==='paris'&&t.etoile)disc(t.etoile.x,t.etoile.z,36)}
 /* autour des grands lieux du centre, la place est pavée jusqu'à la rue qui la borde ; plus loin, c'est une pelouse */
 if(typeof N17!=='undefined')for(const t of W.towns){if(!N17.L[t.name]||!t.res||!near(t.x,t.z,t.Rs+60))continue;for(const q of t.res)if((!q.o.y0||y>=q.o.y0)&&Math.hypot(q.x-t.x,q.z-t.z)<t.Rs*.62&&!/lac|hortill|murs_|fort|chateau|dalle|stade|circuit|minguettes|axe_majeur/.test(q.type))disc(q.x,q.z,q.R+4)}
 if(typeof GARE7!=='undefined'&&typeof TK!=='undefined')for(const st of TK.sts.values()){const q=GARE7.parvis(st);rect(q.x,q.z,q.w,q.l,q.ry)}
 if(typeof PAR11!=='undefined'&&W.towns[0]&&W.towns[0].sites11)for(const m of W.marks){const q=PAR11[m.type];if(!q||(m.y0&&y<m.y0)||(m.y1&&y>=m.y1))continue;if(!near(m.x,m.z,120))continue;rect(m.x,m.z,q.w+14,q.l+14,m.ry||0)}
 for(const s of typeof RIV12!=='undefined'&&RIV12.paves?[...(URB.fill||[]),...RIV12.paves,...(typeof PROM12!=='undefined'&&PROM12.paves?PROM12.paves():[])]:URB.fill||[])rect(s.x,s.z,s.w,s.l,s.ry);
 /* le pied des immeubles du centre et des faubourgs est pavé jusqu'au trottoir : plus d'herbe entre la rue et la façade */
 for(const t of W.towns){if(!near(t.x,t.z,t.Rs*1.2))continue;const n=townCount(t);for(let k=0;k<n;k++){if((k&255)===0)yield;const s=t.slots[k];if((t.blocked.has(k)&&!s.deco)||(s.zone!=='core'&&s.zone!=='inner')||!near(s.x,s.z,20)||(TK.sts.size&&inStation(s.x,s.z,6)))continue;const fr=(s.sb||0)+1.6,cour=t.tier<=1?(s.zone==='core'?16:13):t.tier===2?9:0,f=(fr-cour)/2-.4;/* devant jusqu'au trottoir, derrière la cour pavée */rect(s.x+Math.sin(s.ry)*f,s.z+Math.cos(s.ry)*f,s.w+(cour?6:2.2),s.l+fr+cour,s.ry);if(k%8===0)yield}}
 for(const m of W.marks){const q=URB.pads[m.vm||m.type];if(!q||!q.r||(m.y0&&y<m.y0)||(m.y1&&y>=m.y1))continue;const c=Math.cos(m.ry||0),s=Math.sin(m.ry||0),r=q.r;rect(m.x+r[0]*c+r[1]*s,m.z-r[0]*s+r[1]*c,r[2],r[3],m.ry||0)}
 /* fontaine, kiosque, statue ou bâtiment public sans parvis : le sol est pavé autour, jamais posé dans l'herbe */
 yield;for(const m of W.marks){if((++pas&127)===0)yield;if(!m.town||!near(m.x,m.z,60)||(m.y0&&y<m.y0)||(m.y1&&y>=m.y1)||(typeof QUART17!=='undefined'&&(QUART17.T[m.type]||m.aero))||/jardin|hortill|palais_isle|^lac|murs_|port|plage|cimetiere|stade|giverny|marina|falaise|phare|moulin|chateau_eau|abbaye|centrale|parc|bois|vigne|calv|chateau|fort|station|centre_co|naval|hippo|golf|telepher|viaduc|pont/.test(m.type))continue;const q=URB.pads[m.type];if(q&&q.r)continue;const f=markFootprint(m.type,true)||markFootprint(m.type);if(!f)continue;const w=f[1]-f[0],l=f[3]-f[2],c=Math.cos(m.ry||0),s=Math.sin(m.ry||0);if(Math.max(w,l)>70)continue;if(/fontaine|kiosque|statue|rotonde|colonne|roue|carrousel/.test(m.type))disc(m.x,m.z,Math.max(w,l)/2+4.5);else{const u=(f[0]+f[1])/2,v=(f[2]+f[3])/2;rect(m.x+u*c+v*s,m.z-u*s+v*c,w+7,l+7,m.ry||0)}}
 if(typeof PARC!=='undefined')for(const p of PARC.peint||[]){if(!near(p.x,p.z,p.r))continue;yield;disc(p.x,p.z,p.pl);for(const s of p.S)seg(s[0],s[1],s[2],s[3],s[4]/2+8,(k,d)=>pd(k,d-s[4]/2))}
 for(const Q of[...(W.paths||[]),...(RD.sentiers||[])]){if((++pas&255)===0)yield;if(Q.y0&&y<Q.y0)continue;const p=Q.pts;if(!p.length||!near(p[0].x,p[0].z,320))continue;yield;for(let i=1;i<p.length;i++)seg(p[i-1].x,p[i-1].z,p[i].x,p[i].z,Q.w/2+8,(k,d)=>pd(k,d-Q.w/2))}
 yield;
 if(typeof QUAI!=='undefined')for(const w of QUAI.walls){const p=w.pts;for(let i=1;i<p.length;i++){if((++pas&63)===0)yield;const a=p[i-1],b=p[i];if(!near(a.x,a.z,60)||Math.hypot(b.x-a.x,b.z-a.z)>22)continue;const nx=a.nx,nz=a.nz;
  seg(a.x,a.z,b.x,b.z,12,(k,d,x,z)=>{const s=x*nx+z*nz;if(s<=.6)pd(k,d<9||D1[k]<SW[k]+3?-5:d-9);/* quai : pas de bordure intérieure */else if(d<Math.abs(QD[k]))QD[k]=d})}}
 /* cœurs d'îlots : toute la cour est pavée, d'un ton plus gris que le trottoir */
 yield;const CO=URB.co||(URB.co=new Uint8Array(M));CO.fill(0);if(typeof COUR!=='undefined'){const LI=[];COUR.ilots(f=>{if(!(f.x1<ox||f.x0>ox+S||f.z1<oz||f.z0>oz+S))LI.push(f)});for(const f of LI){yield;const P=f.P;for(let j=Math.max(0,Math.floor((f.z0-oz)/T));j<=Math.min(N-1,Math.ceil((f.z1-oz)/T));j++){const z=oz+(j+.5)*T+.007,I=[];for(let i=0,k=P.length-1;i<P.length;k=i++){const a=P[i],b=P[k];if((a.z>z)!==(b.z>z))I.push((b.x-a.x)*(z-a.z)/(b.z-a.z)+a.x)}I.sort((a,b)=>a-b);for(let q=0;q+1<I.length;q+=2)for(let i=Math.max(0,Math.ceil((I[q]-ox)/T-.5));i<=Math.min(N-1,Math.floor((I[q+1]-ox)/T-.5));i++){const k=j*N+i;if(PD[k]>-1)CO[k]=PD[k]>1?255:Math.max(0,PD[k]+1)*127;PD[k]=Math.min(PD[k],-5)}}}}
 yield;/* encodage */
 const enc=v=>{const q=(v/16+.5)*255;return q<0?0:q>255?255:q+.5|0},K=6.5;
 for(let k=0;k<M;k++){if((k&16383)===0)yield;let a=D1[k];const b=D2[k],h=K-(b-a);if(h>0&&a<4)a-=h*h/(4*K);const o=k*4;A[o]=enc(a);A[o+1]=SF[k]*255;A[o+2]=SW[k]*31.875;A[o+3]=Math.min(255,DC[k]*16);B[o]=enc(Math.min(PD[k],7.9));B[o+1]=QD[k]>0?Math.min(255,QD[k]*20):0;B[o+2]=CO[k];B[o+3]=255}
 /* ronds-points (dès 1970) : anneau de 7 m autour d'un terre-plein */
 if(y>=1970)for(const q of RD.ronds||[]){if(!near(q.x,q.z,30))continue;seg(q.x,q.z,q.x,q.z,24,(k,d)=>{const o=k*4;let a=(A[o]/255-.5)*16;a=Math.min(a,Math.abs(d-13)-3.7);if(d<9.3)a=9.3-d;A[o]=enc(a);if(d<17.5){A[o+1]=255;A[o+2]=d<9.3?16:Math.max(A[o+2],0)}if(d<9)B[o]=255})}
 E.urbTex(A,B,N,ox,oz,S);URB.cx=cx;URB.cz=cz;URB.T=T;URB.seen=ver0;URB.ms=performance.now()-t0;fini()};
URB.frame=function(){const c=E.cam;if(!(W.gv>=7)||!RD.edges.length||window.URB_OFF||c.dist>1500){TACHES.ote('sol');if(URB.on){URB.on=false;E.urbOn(0)}return}
 const T=c.dist<(URB.T===1?520:440)?1:2,S=N*T,DV=typeof DEVANT!=='undefined'&&DEVANT.p,/* en conduite, le carré peint est posé en avant de l'auto */AV=DV&&[Math.max(-250,Math.min(250,DV[0]-c.tx)),Math.max(-250,Math.min(250,DV[1]-c.tz))];if(!URB.on||T!==URB.T||URB.seen!==URB.ver||(AV?Math.max(Math.abs(c.tx+AV[0]*.35-URB.cx),Math.abs(c.tz+AV[1]*.35-URB.cz))>S*.24:Math.max(Math.abs(c.tx-URB.cx),Math.abs(c.tz-URB.cz))>S*.16)){const x=Math.round((c.tx+(AV?AV[0]:0))/32)*32,z=Math.round((c.tz+(AV?AV[1]:0))/32)*32,P=URB.enc,ok=()=>{URB.on=true;E.urbOn(1);URB.enc=null};if(window.POSE_VITE){URB.build(x,z,T);ok()}else{/* le sol manque-t-il sous la caméra ? alors il passe avant tout le reste. Un sol commencé va toujours jusqu'au bout : s'il a changé entre-temps, il est repeint après, l'ancien restant visible */const Sv=N*(URB.T||1),manque=!URB.on||Math.max(Math.abs(c.tx-URB.cx),Math.abs(c.tz-URB.cz))>Sv*.42,now=performance.now();if(!TACHES.a('sol')||!P){if(manque||T!==URB.T||now-(URB.fin||0)>900||Math.max(Math.abs(c.tx-URB.cx),Math.abs(c.tz-URB.cz))>Sv*.2){URB.enc=[x,z,T,URB.ver,0];TACHES.lance('sol',URB.peindre(x,z,T),()=>{ok();URB.fin=performance.now()},manque?0:1)}}else if(Math.max(Math.abs(c.tx-P[0]),Math.abs(c.tz-P[1]))>S*.45){URB.enc=[x,z,T,URB.ver,0];TACHES.lance('sol',URB.peindre(x,z,T),()=>{ok();URB.fin=performance.now()},0)}else if(manque)TACHES.L.get('sol').n=0}}};
{const _b=RD.meshGen;RD.meshGen=function*(){yield*_b.apply(this,arguments);URB.ver++}}
{const _p=placesBuild;placesBuild=function(){const k=PLC.key;_p();if(PLC.key!==k)URB.ver++}}
{const _so=sceneObjs;sceneObjs=function(){const o=_so();try{URB.frame()}catch(e){console.error(e)}return o}}
})();
/* monuments : la dalle plate autour d'une église ou d'une mairie n'est plus un objet posé sur la rue,
   elle devient un parvis peint dans le sol unique (les rues passent devant, le trottoir la contourne) */
URB.pads={};
/* plusieurs parvis chargés à la suite : un seul repeint, une fois le calme revenu */
URB.plus=()=>{clearTimeout(URB.att);URB.att=setTimeout(()=>{URB.ver++},1200)};
URB.markMesh=function(type){let q=URB.pads[type];if(q)return q.m;let g=null;try{g=markGeo(type)}catch(e){}if(!g||!g.i.length)return(URB.pads[type]={m:MOD.mark[type],r:null}).m;/* quartiers : leur sol (allées, rails, parking) fait partie du dessin, il n'est pas remplacé par du sable */if(typeof QUART17!=='undefined'&&(QUART17.T[type.split('~')[0]]||type.startsWith('aero_')))return(URB.pads[type]={m:E.mesh(g),r:null}).m;
 const I=[],P=g.p,K=g.c;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,n=0;const jardin=/jardin|port|plage|cimetiere|stade|giverny|marina|falaises|hortill|palais_isle|^lac|murs_/.test(type);
 for(let i=0;i<g.i.length;i+=3){const a=g.i[i],b=g.i[i+1],c=g.i[i+2],ya=P[a*3+1],yb=P[b*3+1],yc=P[c*3+1];let cut=false;
  if(!jardin&&ya<=.62&&yb<=.62&&yc<=.62){const ux=P[b*3]-P[a*3],uz=P[b*3+2]-P[a*3+2],vx=P[c*3]-P[a*3],vz=P[c*3+2]-P[a*3+2],ar=Math.abs(ux*vz-uz*vx)/2,r=K[a*4],gr=K[a*4+1],bl=K[a*4+2],beige=r>.5&&r>=gr-.02&&gr>=bl&&r-bl<.4;
   const ext=Math.max(Math.hypot(ux,uz),Math.hypot(vx,vz));if(beige&&(ar>14||(ar<.6&&ext>9))){cut=true;if(ar>14){n++;for(const v of[a,b,c]){x0=Math.min(x0,P[v*3]);x1=Math.max(x1,P[v*3]);z0=Math.min(z0,P[v*3+2]);z1=Math.max(z1,P[v*3+2])}}}}
  if(!cut)I.push(a,b,c)}
 if(!n)return(URB.pads[type]={m:MOD.mark[type],r:null}).m;g.i=I;q=URB.pads[type]={m:E.mesh(g),r:[(x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0]};URB.plus();return q.m};
{const _mo=markObjs;markObjs=function(){const L=_mo();if(!(W.gv>=7)||window.URB_OFF)return L;const c=E.cam;for(const o of L){if(o._u===undefined&&Math.hypot(o.x-c.tx,o.z-c.tz)<1400){o._u=1;o.m=URB.markMesh(o.type)}}return L}}
