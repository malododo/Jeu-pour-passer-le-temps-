/* PROMENADE DU BORD DE MER — entre la route du littoral et l'eau, de Cannes à Menton.
   Plat : promenade pavée, muret, garde-corps, palmiers, lampadaires, bancs, puis la plage (sable jusqu'au cap d'Antibes, galets ensuite).
   Ports de Nice et Monaco : large quai planté. Corniche : parapet de pierre et pins parasols. Fabriqué par tronçons, quand on s'approche. */
'use strict';
const PROM12={L:[],cle:''};
(()=>{
const hy=Math.hypot,PI=Math.PI,Q=(g,a,b,c,d,col,n)=>KIT.Q(g,a,b,c,d,col,n),PO=(g,a,b,w,c)=>MK.poutre(g,a,b,w,C(c)),cy=(g,x,y,z,a,b,h,n,c)=>g.cyl(null,x,y,z,a,b,h,n,C(c)),bl=(g,x,y,z,r,c,n=8)=>g.ball(null,x,y,z,r,C(c),n),rb=(g,x,y,z,w,h,d,r,c)=>roundBox(g,x,y,z,w,h,d,r,C(c));
const WH='#fbf6ea',BORD=7.5,LP=14.6,h2=(a,b)=>{let v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)};
const H=(x,z)=>W.hAt(x,z);
/* profil en travers à chaque point de la route */
const prep=()=>{const P=RIV12.P,N=P.length,R=PROM12.R=[];const cum=[0];for(let i=1;i<N;i++)cum.push(cum[i-1]+hy(P[i].x-P[i-1].x,P[i].z-P[i-1].z));
 for(let i=0;i<N;i++){const p=P[i],a=P[Math.max(0,i-1)],b=P[Math.min(N-1,i+1)],l=hy(b.x-a.x,b.z-a.z)||1;let nx=-(b.z-a.z)/l,nz=(b.x-a.x)/l;/* vers la mer : à droite en allant vers l'est */let w=0;while(w<70&&RIV12.eau(p.x+nx*w,p.z+nz*w)>0)w+=1;R.push({x:p.x,z:p.z,nx,nz,w,s:cum[i]})}
 /* largeur lissée : le rivage devient une courbe */for(let it=0;it<8;it++){const q=R.map(r=>r.w);for(let i=1;i<N-1;i++)R[i].w=(q[i-1]+2*q[i]+q[i+1])/4}
 const mk=W.marks.filter(m=>/^(marina|port|jardins)$/.test(m.type)&&m.z>17900&&m.x>RIV12.X0-200).map(m=>{const o=PORT11.L.find(o=>o.m===m),k=o?o.s*1.95:1,f=markFootprint(m.type==='jardins'?'port':m.type)||[-27,27,-32,12];return{x:m.x,z:m.z,c:Math.cos(m.ry||0),n:Math.sin(m.ry||0),f:o?[-60*o.s,60*o.s,-104*o.s,31]:f}}),dans=(x,z,g)=>mk.some(m=>{const dx=x-m.x,dz=z-m.z,u=dx*m.c-dz*m.n,v=dx*m.n+dz*m.c;return u>m.f[0]-g&&u<m.f[1]+g&&v>m.f[2]-g&&v<m.f[3]+g});
 for(const r of R){const at=d=>[r.x+r.nx*d,r.z+r.nz*d];r.h=H(r.x,r.z);r.t='plage';if(W.h0At(r.x,r.z)<.9||r.h<.9||RIV12.roc(r.x,r.z)<RIV12.port(r.x,r.z)&&RIV12.roc(r.x,r.z)<34){r.t='rien';continue}
  const pt=RIV12.port(r.x,r.z),me=RIV12.mer(r.x,r.z);let mx=-9,mn=99;for(const d of[9,12,15]){const q=at(d),h=H(q[0],q[1]);mx=Math.max(mx,h);mn=Math.min(mn,h)}
  const q1=at(12),q2=at(20),q3=at(26);if(dans(q1[0],q1[1],2)){r.t='rien';continue}
  if(pt<me+6){r.t='quai';r.w=Math.max(10,Math.min(r.w-9,37));continue}
  if(dans(q2[0],q2[1],3)||dans(q3[0],q3[1],3)){r.t='court';continue}
  if(r.w<17){r.t='court';continue}
  if(r.h>15||mx>r.h+7){r.t='corniche'}}
 /* pas de confetti : un état de moins de 3 points prend celui du voisin */for(let i=0;i<N;){let j=i;while(j<N&&R[j].t===R[i].t)j++;if(j-i<(R[i].t==='plage'?5:3)&&i>0&&R[i].t!=='rien')for(let k=i;k<j;k++)R[k].t=R[i-1].t;i=j}
 for(const r of R)r.lp=Math.min(LP+Math.max(0,Math.min(5.5,(r.h-2.5)*.9)),r.w-8);for(let it=0;it<6;it++){const q=R.map(r=>r.lp);for(let i=1;i<N-1;i++)R[i].lp=(q[i-1]+2*q[i]+q[i+1])/4}
 /* la promenade est un trottoir : toujours 14 cm au-dessus de la chaussée, jamais un mur */for(const r of R)r.y=r.h+.14;for(let it=0;it<2;it++){const q=R.map(r=>r.y);for(let i=1;i<N-1;i++)if(R[i].t!=='rien'&&R[i-1].t!=='rien'&&R[i+1].t!=='rien')R[i].y=Math.max(R[i].h+.08,Math.min(R[i].h+.24,(q[i-1]+2*q[i]+q[i+1])/4))}
 const V=W.towns.filter(t=>t.x>20800&&t.z>17900&&!t.perche);for(const r of R){let b=9;for(const t of V)b=Math.min(b,hy(t.x-r.x,t.z-r.z)/t.Rs);r.v=b}};
const at=(i,f,d,y)=>{const R=PROM12.R,a=R[i],b=R[Math.min(R.length-1,i+1)],t=f,nx=a.nx+(b.nx-a.nx)*t,nz=a.nz+(b.nz-a.nz)*t;return[a.x+(b.x-a.x)*t+nx*d,y===undefined?a.y+(b.y-a.y)*t:y,a.z+(b.z-a.z)*t+nz*d]};
const pal=(y,x)=>({sol:y<1930?['#e6d3a8','#e0cb9c']:y<1970?['#eadfc6','#e2d5b8']:['#ecd9c4','#e5cfb8'],bande:y<1930?'#cfb98a':y<1970?'#c98f73':'#b9654e',mur:'#e9dcbf',sable:x<22700?['#f3e0b0','#efd9a2','#dcc48e']:['#ddd6c6','#d2cabb','#b9b2a4']});
/* sols : promenade, muret, plage */
const sols=(i0,i1,y)=>{const R=PROM12.R,g=new Geo(),SUB=2;for(let i=i0;i<i1;i++){const a=R[i],b=R[i+1];if(!b||a.t==='rien'||b.t==='rien')continue;const c=pal(y,a.x),bt=k=>{/* bouts arrondis */let m=9;for(let q=1;q<=3;q++){if(!R[k-q]||R[k-q].t==='rien')m=Math.min(m,q-1);if(!R[k+q]||R[k+q].t==='rien')m=Math.min(m,q-1)}return m>=3?1:[.45,.78,.94][m]},ea=bt(i),eb=bt(i+1);
  const large=r=>r.t==='quai'?Math.max(BORD+4,r.w):r.t==='corniche'?BORD+1.7:r.t==='court'?Math.max(BORD+1.5,Math.min(30,r.w-6)):r.lp;
  for(let s=0;s<SUB;s++){const f0=s/SUB,f1=(s+1)/SUB,mi=(p,q,f)=>p+(q-p)*f,La=mi(BORD+(large(a)-BORD)*ea,BORD+(large(b)-BORD)*eb,f0),Lb=mi(BORD+(large(a)-BORD)*ea,BORD+(large(b)-BORD)*eb,f1);
   const drape=/quai|court/.test(a.t+b.t),nd=drape?7:3,pt=(f,L,j)=>{const d=BORD-1.75+(L-BORD+1.75)*j/nd/* la promenade commence au bord de la chaussée : pas de coin d'herbe */,p=at(i,f,d);if(drape){const wm=a.w+(b.w-a.w)*f,an=a.t==='court'||b.t==='court'?Math.min(p[1]-.2,1.6+(wm-d)*.2):-9;p[1]=(j?Math.max(H(p[0],p[2]),an):p[1])+.14}return p};
   for(let j=0;j<nd;j++)Q(g,pt(f0,La,j),pt(f1,Lb,j),pt(f1,Lb,j+1),pt(f0,La,j+1),C(j===nd-1?c.bande:c.sol[(i*2+s+j)&1],.5),[0,1,0]);
   if(drape)continue;/* muret côté plage */
   const pied=(f,L)=>{const p=at(i,f,L);return Math.min(p[1]-.1,Math.max(.25,H(p[0],p[2])+.05))},A=at(i,f0,La),B=at(i,f1,Lb),ya=pied(f0,La)-.7,yb=pied(f1,Lb)-.7,n=[a.nx,.1,a.nz];{const nb=Math.max(1,Math.min(5,Math.round((A[1]-ya)/1.5))),X=(P,y0,f)=>{const o=(P[1]-y0)*.13*f;return[P[0]+a.nx*o,P[1]+(y0-P[1])*f,P[2]+a.nz*o]};for(let q=0;q<nb;q++)Q(g,X(A,ya,q/nb),X(B,yb,q/nb),X(B,yb,(q+1)/nb),X(A,ya,(q+1)/nb),C(nb<2?c.mur:['#e9dcbf','#dccdaa','#e3d5b4','#d5c5a0'][(q*2+i+s)%4],.5),n)}
   if(a.t==='plage'&&b.t==='plage'){const LD=5,W0=mi(a.w,b.w,f0)+1.6,W1=mi(a.w,b.w,f1)+1.6,sb=(f,L,Wd,j)=>{const t=j/LD,d=L-.1+(Wd-L)*t,p=at(i,f,d),ft=Math.min(2.1,Math.max(.7,p[1]-.75));let h=ft*(1-t)-.22*t;if(j<LD)h=Math.max(h,H(p[0],p[2])+.13);p[1]=Math.min(h,at(i,f,d)[1]-.05);return p};
    for(let j=0;j<LD;j++)Q(g,sb(f0,La,W0,j),sb(f1,Lb,W1,j),sb(f1,Lb,W1,j+1),sb(f0,La,W0,j+1),C(j===LD-1?c.sable[2]:c.sable[((i*3+s*5+j*7)%5)?0:1],.5),[0,1,0])}}}
 return g.i.length?g:null};
/* le terrain est creusé sous la promenade et la plage : ni herbe ni pointe de sable ne percent */
PROM12.zone=(x,z)=>{const G=PROM12.G;if(!G)return null;const L=G.get(Math.floor(x/40)*1e5+Math.floor(z/40));if(!L)return null;let b=null,bd=1e9;for(const i of L){const r=PROM12.R[i],d=hy(r.x-x,r.z-z);if(d<bd){bd=d;b=r}}if(!b||bd>60)return null;return[b,(x-b.x)*b.nx+(z-b.z)*b.nz]};
/* entre la chaussée et la promenade, et jusque dans les carrefours : toujours du pavé, jamais un coin d'herbe */PROM12.paves=()=>{const R=PROM12.R||[];if(PROM12.pvR===R)return PROM12.pv;PROM12.pvR=R;return PROM12.pv=R.filter((r,i)=>r.t!=='rien'||[-2,-1,1,2].some(k=>R[i+k]&&R[i+k].t!=='rien')).map((r,i)=>({x:r.x+r.nx*8,z:r.z+r.nz*8,w:9,l:16,ry:-Math.atan2(-r.nx,r.nz)+PI/2}))};
PROM12.prep=()=>prep();
PROM12.creuse=()=>{prep();const R=PROM12.R,G=PROM12.G=new Map();R.forEach((r,i)=>{for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const k=(Math.floor(r.x/40)+a)*1e5+Math.floor(r.z/40)+b;let L=G.get(k);if(!L)G.set(k,L=[]);L.push(i)}});
 const g=WD.G,NX=WD.NX,vu=new Set();for(const r of R)for(let j=Math.floor((r.z-60)/g);j<=(r.z+75)/g;j++)for(let i=Math.floor((r.x-60)/g);i<=(r.x+60)/g;i++){const k=j*NX+i;if(i<0||i>=NX||j<0||j>=WD.NZ||vu.has(k))continue;vu.add(k);const q=PROM12.zone(i*g,j*g);if(!q)continue;const[c,d]=q;if(c.t==='rien'||d<3)continue;if(d<BORD+.5){/* entre la chaussée et la promenade : ni talus ni trou d'herbe */const v=c.t==='corniche'?W.H0[k]:c.h-.03;if(v!==W.H0[k]){W.H0[k]=v;W.Hh[k]=v}continue}let h=W.H0[k],v=h;
  if(c.t==='corniche'){if(d>c.w-16)v=Math.min(h,(c.w-d)*.75)}else
  if(c.t==='quai'){if(d<c.w+2)v=h+(c.h-.05-h)*.95}
  else if(d<=8.9)v=Math.min(h,c.h-.1);
  else if(c.t==='court')v=Math.min(h,Math.min(c.h-.1,1.6+(c.w-d)*.2)-.4,d>c.w-7?(c.w-d)*.42:99);/* berge en pente douce : la ligne d'eau devient droite */
  else{const t=Math.max(0,Math.min(1,(d-c.lp+1)/(c.w-c.lp+1)));v=d>c.w-3?Math.min(h,-1.1):Math.min(h,Math.min(2.1,Math.max(.7,c.h-.75))*(1-t)-1.05)}
  if(v!==h){W.H0[k]=v;W.Hh[k]=v}}
 prep()};
{const _g=W.gen;W.gen=function(){PROM12.G=null;const r=_g.apply(this,arguments);if(W.gv>=7&&typeof RIV12!=='undefined'&&RIV12.P.length)try{PROM12.creuse()}catch(e){console.error('plage, terrain',e)}return r}}
/* rien n'est posé au hasard entre la route et l'eau */
PROM12.libre=s=>{const q=PROM12.zone(s.x,s.z);return!q||q[0].t==='rien'||q[1]<BORD-1||q[1]>q[0].w+2};
{const _c=POSE.contenu;POSE.contenu=function(){const L=_c.apply(this,arguments);return PROM12.G&&L?L.filter(PROM12.libre):L}}
/* mobilier */
const palmier=(g,x,y,z,h,k)=>{if(E.toon)return ROND17.palmier(g,x,y,z,h,k);const pn=.35*(h2(k,1)-.5),pq=.35*(h2(k,2)-.5),T=[x+pn*3,y+h,z+pq*3];MK.poutre(g,[x,y-.3,z],[x+pn*1.2,y+h*.5,z+pq*1.2],.5,C('#a98a63'));MK.poutre(g,[x+pn*1.2,y+h*.5,z+pq*1.2],T,.4,C('#b59670'));g.ball(null,T[0],T[1]-.1,T[2],.42,C('#8a7a4a'),7);
 for(let q=0;q<11;q++){const a=q*.571+k,c=Math.cos(a),s=Math.sin(a),u=q%2,l=u?2.7:3.3,d=u?.5:1.5,A=[T[0],T[1]+.1,T[2]],B=[T[0]+c*l*.5,T[1]+(u?.85:.55),T[2]+s*l*.5],D=[T[0]+c*l,T[1]-d+.2,T[2]+s*l],w=.42,co=C(u?'#5c9c46':'#4b8a3b'),nx=-s*w,nz=c*w;Q(g,[A[0]-nx*.3,A[1],A[2]-nz*.3],[A[0]+nx*.3,A[1],A[2]+nz*.3],[B[0]+nx,B[1],B[2]+nz],[B[0]-nx,B[1],B[2]-nz],co,[0,1,0]);Q(g,[B[0]-nx,B[1],B[2]-nz],[B[0]+nx,B[1],B[2]+nz],[D[0]+nx*.25,D[1],D[2]+nz*.25],[D[0]-nx*.25,D[1],D[2]-nz*.25],co,[c*.4,.8,s*.4]);Q(g,[B[0]+nx,B[1]-.04,B[2]+nz],[B[0]-nx,B[1]-.04,B[2]-nz],[D[0]-nx*.25,D[1]-.04,D[2]-nz*.25],[D[0]+nx*.25,D[1]-.04,D[2]+nz*.25],C('#3f7533'),[0,-1,0])}};
const pin=(g,x,y,z,k)=>{const h=6.5+h2(k,3)*1.5;MK.poutre(g,[x,y-.4,z],[x+.5,y+h,z+.2],.46,C('#8a6244'));for(const[a,b,r]of[[0,0,2.5],[1.9,.4,1.8],[-1.8,-.3,1.9],[.3,1.8,1.7],[.2,-1.8,1.7]]){const m=new Float32Array([1,0,0,0,0,.42,0,0,0,0,1,0,x+.5+a,y+h+.4,z+.2+b,1]);g.ball(m,0,0,0,r,C(r>2?'#4f8a45':'#457c3d'),9)}};
const lampe=(g,p,y)=>{const c=y<1960?'#2f4a42':'#e8e4da';cy(g,p[0],p[1],p[2],.17,.12,.5,8,c);cy(g,p[0],p[1]+.4,p[2],.08,.06,3.9,7,c);if(y<1960){bl(g,p[0],p[1]+4.5,p[2],.3,'#fff1b8')}else for(const s of[-1,1]){PO(g,[p[0],p[1]+4.2,p[2]],[p[0]+s*.7,p[1]+4.35,p[2]],.08,c);bl(g,p[0]+s*.75,p[1]+4.45,p[2],.27,'#fff1b8')}};
const mob=(i0,i1,y)=>{const R=PROM12.R,g=new Geo(),M=PLAGE12.M,ge=y<1922?0:y<1965?1:2;const colle=(n,p,ry,k)=>{const h=new Geo();M[n](h,k);GARE7.colle(g,h,p[0],p[1],p[2],ry)};
 for(let i=i0;i<i1;i++){const a=R[i],b=R[i+1];if(!b||a.t==='rien'||b.t==='rien')continue;const k=i,ang=Math.atan2(a.nx,a.nz),ville=a.v<1.25;
  if(a.t==='corniche'||a.t==='court'){/* parapet de pierre à créneaux */const L=BORD+1.4;if(a.t==='corniche'&&(b.t===a.t||b.t==='plage'))for(let s=0;s<2;s++){const p=at(i,s/2+.02,L),q=at(i,s/2+.46,L);PO(g,[p[0],p[1]+.28,p[2]],[q[0],q[1]+.28,q[2]],.62,s?'#d8cbaa':'#e2d6b8')}
   if(a.t==='corniche'&&a.w<60)for(let q=0;q<3;q++){let d9=a.w;while(d9<80&&H(...at(i,q/3,d9).filter((_,m)=>m!==1))>.2)d9+=2;const p=at(i,q/3,d9-h2(k,q)*2),R0=1+h2(q,k)*1.3;p[1]=Math.max(-.3,H(p[0],p[2])-.3);g.ball(new Float32Array([1,0,.2,0,0,.7,0,0,-.2,0,1,0,p[0],p[1]+R0*.25,p[2],1]),0,0,0,R0,C(['#b8b0a0','#a9a192','#c6bda9'][(k+q)%3]),7)}
   if(a.t==='corniche'&&k%4===1){const p=at(i,.5,BORD+4.5);pin(g,p[0],H(p[0],p[2]),p[2],k)}if(a.t==='corniche'&&k%4===3){const p=at(i,.5,BORD+4);for(let q=0;q<7;q++){const t=q*.9,c=Math.cos(t),s=Math.sin(t),yy=H(p[0],p[2]);PO(g,[p[0],yy,p[2]],[p[0]+c*.9,yy+.9,p[2]+s*.9],.2,'#7fa58a')}}if(a.t==='corniche')continue}
  if(a.t==='court'&&a.w>BORD+8&&k%2===0){const p=at(i,.4,BORD+2.2);palmier(g,p[0],H(p[0],p[2]),p[2],6.2+h2(k,3)*1.5,k)}
  if(a.t==='quai'){if(k%2===0)for(const d of[BORD+2.2,a.w-5]){if(d<BORD+2)continue;const p=at(i,.4,d);palmier(g,p[0],H(p[0],p[2]),p[2],6.4+h2(k,d)*1.6,k+d)}else{const p=at(i,.5,BORD+9);if(a.w>BORD+12){p[1]=H(p[0],p[2])+.15;lampe(g,p,y)}}continue}
  if(a.t==='court')continue;
  /* garde-corps le long de la plage */
  for(let s=0;s<3;s++){const p=at(i,s/3,a.lp-.35),q=at(i,(s+1)/3,b.lp-.35);cy(g,p[0],p[1],p[2],.13,.11,.95,6,WH);for(const u of[.5,.92])PO(g,[p[0],p[1]+u,p[2]],[q[0],q[1]+u,q[2]],.09,WH)}
  if(k%2===0||!ville&&k%3===0){const p=at(i,.3,BORD+1.3);palmier(g,p[0],p[1],p[2],6+h2(k,7)*2,k)}
  if(k%3===1){lampe(g,at(i,.6,a.lp-1.1),y);if(k%6===1&&a.lp>17)palmier(g,...at(i,.1,a.lp-3.4),6.5+h2(k,9)*1.5,k)}
  if(k%2===1){const p=at(i,.5,BORD+3.7);if(y>=1950&&a.x>23450&&a.x<24250){/* chaises bleues de Nice */for(const s of[-.8,0,.8]){const c=Math.cos(ang),n=Math.sin(ang),X=p[0]+c*s,Z=p[2]-n*s;rb(g,X,p[1]+.42,Z,.5,.07,.5,.03,'#2f6fd0');PO(g,[X-a.nx*.24,p[1]+.42,Z-a.nz*.24],[X-a.nx*.36,p[1]+1,Z-a.nz*.36],.42,'#2f6fd0');for(const e of[-.2,.2])PO(g,[X+c*e,p[1],Z-n*e],[X+c*e,p[1]+.45,Z-n*e],.05,'#24539c')}}
   else{const h=new Geo();rb(h,0,.42,0,1.9,.1,.55,.04,'#a9703f');rb(h,0,.75,-.28,1.9,.34,.08,.04,'#a9703f');for(const s of[-.7,.7])rb(h,s,0,0,.12,.44,.5,.04,'#4a4f55');GARE7.colle(g,h,p[0],p[1],p[2],ang)}}
  if(k%7===3&&ville){const p=at(i,.5,BORD+2.2);rb(g,p[0],p[1],p[2],2.1,.5,1.2,.18,'#e2d6b8');for(let q=0;q<6;q++)bl(g,p[0]+(q%3-1)*.6,p[1]+.62,p[2]+(q>2?.25:-.25),.3,['#e8505b','#f2c14e','#f28cb1','#fbf6ea'][(q+k)%4],6)}
  /* plage : concessions devant les villes, sable libre entre elles */
  if(a.t!=='plage'||b.t!=='plage'||a.w<21)continue;const on=ville?(k%9)<6:(k%17)<2,sy=d=>{const p=at(i,.5,d),t=(d-a.lp)/(a.w+1.6-a.lp),ft=Math.min(2.1,Math.max(.7,p[1]-.75));p[1]=Math.max(ft*(1-t)-.22*t,H(p[0],p[2])+.13);return p},li=(f,d)=>{const q=sy(d),p=at(i,f,d);p[1]=q[1];return p};
  if(on){if(ge===0){if(k%2)colle(k%4===1?'tente':'roulotte',li(.5,a.lp+3),ang,k)}else for(const f of[.25,.72]){colle('parasol',li(f,a.lp+3.2+(k%2)*.4),ang,k>>2);colle('transat',li(f+.1,a.lp+5.6),ang,k>>2)}
   if(k%9===2)colle(ge?'paillote':'barque',li(.5,ge?a.lp+2.6:a.w-2),ang,k)}
  if(k%11===8)colle('barque',li(.4,a.w-1.6),ang+.3,k);if(ge===2&&k%23===5&&ville)colle('poste',li(.5,a.lp+4),ang,k);if(ge===2&&k%9===7&&ville)colle('pedalo',li(.5,a.w-1),ang+PI/2,k)}
 return g.i.length?g:null};
const antoine=y=>{const g=new Geo(),h=C7.harbors[2];for(let k=0;k<11;k++)for(const v of[h.W/2+17,h.W/2+36]){const u=-34+k*11.5+(v>125?5:0),x=h.x+u*h.ux-v*h.uz,z=h.z+u*h.uz+v*h.ux;if(W.h0At(x,z)<1.2)continue;if(k%4===3&&v<125)lampe(g,[x,H(x,z),z],y);else palmier(g,x,H(x,z),z,6.4+h2(k,v)*1.6,k+v)}return g};
const PAS=22,vider=()=>{for(const o of PROM12.L){if(o.s)E.free(o.s);if(o.m)E.free(o.m)}PROM12.L=[]};
{const _so=sceneObjs;sceneObjs=function(){const O=_so();if(!(W.gv>=7)||typeof RIV12==='undefined'||!RIV12.P.length||!W.towns.length)return O;try{const y=year(),ep=y<1922?0:y<1930?1:y<1950?2:y<1960?3:y<1965?4:y<1970?5:6,cle=W.seed+':'+RIV12.P.length+':'+ep;
  if(cle!==PROM12.cle){vider();PROM12.cle=cle;prep();const n=PROM12.R.length;for(let i=0;i<n-1;i+=PAS){const c=PROM12.R[Math.min(n-1,i+(PAS>>1))];PROM12.L.push({i,x:c.x,z:c.z,y:c.h})}if(C7.harbors[2]){const h=C7.harbors[2];PROM12.L.push({i:0,f:antoine,x:h.x+30*h.ux-130*h.uz,z:h.z+30*h.uz+130*h.ux,y:3})}const K=[];for(const r of PROM12.R)if(r.t!=='rien')for(let d=BORD;d<r.w;d+=4)K.push({x:r.x+r.nx*d,z:r.z+r.nz*d});if(clearTreesNear(K,4.5))TK.treesDirty=true}
  const c=E.cam;let f=0;/* le plus proche d'abord ; ce qui est à moins de 260 m est là tout de suite */for(const o of PROM12.L)o.d=hy(o.x-c.tx,o.z-c.tz)+c.dist*.5;PROM12.L.sort((a,b)=>a.d-b.d);for(const o of PROM12.L){const d=o.d;if(o.d<260&&c.dist<200)f=0;if(d>5200){if(o.s&&d>8000){E.free(o.s);o.s=null;o.sf=0}}else{if(!o.sf&&f<(window.POSE_VITE?20:1)){f++;o.sf=1;const g=o.f?null:sols(o.i,o.i+PAS,y);o.s=g&&E.mesh(g)}if(o.s)O.push({m:o.s,mode:0,shadow:false,cull:[o.x,o.y,o.z,150]})}
   if(d<1150){if(!o.mf&&f<(window.POSE_VITE?20:1)){f++;o.mf=1;const g=o.f?o.f(y):mob(o.i,o.i+PAS,y);o.m=g&&E.mesh(g)}if(o.m)O.push({m:o.m,mode:0,shadow:c.dist<700,cull:[o.x,o.y+3,o.z,150]})}else if(o.m&&d>2600){E.free(o.m);o.m=null;o.mf=0}}PROM12.att=f}catch(e){if(!PROM12.err){PROM12.err=1;console.error('promenade',e)}}return O}}
})();
