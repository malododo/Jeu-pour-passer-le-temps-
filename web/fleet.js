/* Ports, bateaux, aéroports et avions : ils réutilisent les lignes et la logique des véhicules routiers */
'use strict';
RVEH.push(
 {id:'vap1',n:'Vapeur de passagers',y:1880,vmax:24,cap:160,len:34,p:70000,run:5200,mod:'boat1',m:'eau',desc:'Roues à aubes, idéal sur les fleuves.'},
 {id:'cab1',n:'Caboteur à vapeur',y:1890,vmax:20,cap:90,len:38,p:60000,run:4500,mod:'boat2',m:'eau',cg:'fret',desc:'Transporte tout type de marchandise.'},
 {id:'paq1',n:'Paquebot mixte',y:1925,vmax:34,cap:380,len:60,p:240000,run:14000,mod:'boat3',m:'eau',desc:'Le confort des grandes traversées.'},
 {id:'cab2',n:'Cargo diesel',y:1950,vmax:30,cap:260,len:62,p:210000,run:12000,mod:'boat4',m:'eau',cg:'fret',desc:'Gros volumes de fret.'},
 {id:'hov1',n:'Aéroglisseur',y:1968,vmax:95,cap:250,len:40,p:520000,run:30000,mod:'boat5',m:'eau',desc:'Rapide et spectaculaire.'},
 {id:'av1',n:'Latécoère 28',y:1929,vmax:220,cap:8,len:14,p:180000,run:22000,mod:'plane1',m:'air',desc:'Le temps de l’Aéropostale.'},
 {id:'av2',n:'Dewoitine D.338',y:1936,vmax:260,cap:22,len:22,p:380000,run:38000,mod:'plane2',m:'air',desc:'Trimoteur de ligne.'},
 {id:'avf',n:'Avion postal',y:1931,vmax:240,cap:10,len:16,p:220000,run:24000,mod:'plane1',m:'air',cg:'fret',desc:'Fret urgent et courrier.'},
 {id:'av3',n:'Caravelle',y:1959,vmax:780,cap:80,len:32,p:1600000,run:120000,mod:'jet1',m:'air',desc:'Le premier biréacteur moyen-courrier.'},
 {id:'av4',n:'Airbus A300',y:1974,vmax:900,cap:250,len:54,p:4200000,run:260000,mod:'jet2',m:'air',desc:'Le gros-porteur européen.'});
for(const v of RVEH)RVEHI[v.id]=v;
const deN=n=>/^Le /.test(n)?'du '+n.slice(3):/^Les /.test(n)?'des '+n.slice(4):/^[AEIOUYÉÈÊÂÎÔ]/i.test(n)?'d’'+n:'de '+n;
const vMode=v=>v.m||'route',lineMode=l=>l.bus?(l.m||'route'):'rail',stopMode=s=>s.m||'route';
const MODE_TXT={route:'Ligne routière (bus et camions)',eau:'Ligne maritime et fluviale',air:'Ligne aérienne',rail:'Ligne ferroviaire'};

/* ---------- navigation : grille d'eau ---------- */
const NAV={C:40,g:null,cache:new Map()};
function navGrid(){if(NAV.g)return NAV.g;const C=NAV.C,NX=Math.ceil(WD.MW/C),NZ=Math.ceil(WD.MD/C),g=new Uint8Array(NX*NZ);
 for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=i*C+C/2,z=j*C+C/2;g[j*NX+i]=W.h0At(x,z)<-1.3?1:0}NAV.g=g;NAV.NX=NX;NAV.NZ=NZ;return g}
function navCell(x,z){return[Math.floor(x/NAV.C),Math.floor(z/NAV.C)]}
function portWater(st){navGrid();const nx=Math.cos(st.ang),nz=Math.sin(st.ang);let best=null,bd=1e9;
 for(let d=20;d<=220;d+=10)for(let s=-60;s<=60;s+=20){const x=st.x+nx*d-nz*s,z=st.z+nz*d+nx*s,[i,j]=navCell(x,z);if(i<0||j<0||i>=NAV.NX||j>=NAV.NZ)continue;if(NAV.g[j*NAV.NX+i]){const q=d+Math.abs(s)*.5;if(q<bd){bd=q;best={i,j}}}}return best}
function waterRoute(A,B){const key=A.id+'>'+B.id;if(NAV.cache.has(key))return NAV.cache.get(key);const a=portWater(A),b=portWater(B);let res=null;
 if(a&&b){const NX=NAV.NX,NZ=NAV.NZ,N=NX*NZ,gs=new Float32Array(N).fill(1e30),fr=new Int32Array(N).fill(-1),cl=new Uint8Array(N),s=a.j*NX+a.i,t=b.j*NX+b.i;
  const H=[],push=(f,n)=>{H.push([f,n]);let i=H.length-1;while(i){const p=(i-1)>>1;if(H[p][0]<=H[i][0])break;[H[p],H[i]]=[H[i],H[p]];i=p}},pop=()=>{const top=H[0],l=H.pop();if(H.length){H[0]=l;let i=0;for(;;){const a2=2*i+1,b2=a2+1;let m=i;if(a2<H.length&&H[a2][0]<H[m][0])m=a2;if(b2<H.length&&H[b2][0]<H[m][0])m=b2;if(m===i)break;[H[m],H[i]]=[H[i],H[m]];i=m}}return top};
  const hx=n=>Math.hypot(n%NX-b.i,((n/NX)|0)-b.j);gs[s]=0;push(hx(s),s);let it=0;
  while(H.length&&it++<400000){const[,n]=pop();if(cl[n])continue;cl[n]=1;if(n===t)break;const i=n%NX,j=(n/NX)|0;
   for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const ii=i+di,jj=j+dj;if(ii<0||jj<0||ii>=NX||jj>=NZ)continue;const m=jj*NX+ii;if(!NAV.g[m]||cl[m])continue;
    const c=gs[n]+(di&&dj?1.414:1)+(NAV.g[m]?0:50);if(c<gs[m]){gs[m]=c;fr[m]=n;push(c+hx(m),m)}}}
  if(cl[t]){let p=[];for(let n=t;n>=0;n=fr[n])p.push({x:(n%NX)*NAV.C+NAV.C/2,z:((n/NX)|0)*NAV.C+NAV.C/2});p.reverse();
   // simplification par visibilité puis lissage
   const vis=(p0,p1)=>{const L=Math.hypot(p1.x-p0.x,p1.z-p0.z),k=Math.ceil(L/15);for(let q=1;q<k;q++){const x=p0.x+(p1.x-p0.x)*q/k,z=p0.z+(p1.z-p0.z)*q/k;if(W.h0At(x,z)>-1)return false}return true};
   const sp=[p[0]];let i=0;while(i<p.length-1){let j=p.length-1;while(j>i+1&&!vis(p[i],p[j]))j--;sp.push(p[j]);i=j}
   const sx=A.x+Math.cos(A.ang)*14,sz=A.z+Math.sin(A.ang)*14,ex=B.x+Math.cos(B.ang)*14,ez=B.z+Math.sin(B.ang)*14;p=[{x:sx,z:sz},...sp,{x:ex,z:ez}];
   for(let k=0;k<2;k++){const q=[p[0]];for(let m=0;m<p.length-1;m++){const P0=p[m],P1=p[m+1];q.push({x:P0.x*.75+P1.x*.25,z:P0.z*.75+P1.z*.25},{x:P0.x*.25+P1.x*.75,z:P0.z*.25+P1.z*.75})}q.push(p[p.length-1]);p=q}
   res=[];for(let m=0;m<p.length;m++){if(m&&Math.hypot(p[m].x-p[m-1].x,p[m].z-p[m-1].z)<1)continue;res.push({x:p[m].x,z:p[m].z,y:-.15})}}}
 NAV.cache.set(key,res);return res}
/* ---------- trajectoire aérienne ---------- */
function airRoute(A,B){const ax=Math.cos(A.ang),az=Math.sin(A.ang),bx=Math.cos(B.ang),bz=Math.sin(B.ang),ya=A.y0||W.hAt(A.x,A.z),yb=B.y0||W.hAt(B.x,B.z);
 const s0={x:A.x-ax*130,z:A.z-az*130},s1={x:A.x+ax*150,z:A.z+az*150},e0={x:B.x-bx*150,z:B.z-bz*150},e1={x:B.x+bx*120,z:B.z+bz*120};
 const D=Math.hypot(e0.x-s1.x,e0.z-s1.z),cruise=Math.min(420,140+D*.03),pts=[];
 const seg=(p,q,n,f)=>{for(let k=0;k<n;k++){const t=k/n;pts.push(f(p.x+(q.x-p.x)*t,p.z+(q.z-p.z)*t,t))}};
 seg(s0,s1,8,(x,z)=>({x,z,y:ya+.3}));
 // montée puis croisière puis descente, avec une courbe douce aux virages
 const c1={x:s1.x+ax*700,z:s1.z+az*700},c2={x:e0.x-bx*700,z:e0.z-bz*700},bez=(t)=>{const u=1-t;return{x:u*u*u*s1.x+3*u*u*t*c1.x+3*u*t*t*c2.x+t*t*t*e0.x,z:u*u*u*s1.z+3*u*u*t*c1.z+3*u*t*t*c2.z+t*t*t*e0.z}};
 const n=Math.max(30,Math.ceil((D+900)/60));for(let k=0;k<n;k++){const t=k/n,q=bez(t),climb=Math.min(1,t*(D+900)/1600),desc=Math.min(1,(1-t)*(D+900)/1900),h=Math.min(climb,desc);
  const base=ya+(yb-ya)*t;pts.push({x:q.x,z:q.z,y:Math.max(base+.3+cruise*Math.pow(h,.8)*(t<.5?1:1),W.hAt(q.x,q.z)+60*h)})}
 seg(e0,e1,8,(x,z)=>({x,z,y:yb+.3}));pts.push({x:e1.x,z:e1.z,y:yb+.3});return pts}

/* ---------- construction des terminaux ---------- */
const PORT_COST=45000,AERO_COST=260000;
function portCheck(x,z){const h=W.h0At(x,z);if(h<.6)return{why:'Place le port sur la rive, pas dans l’eau'};if(h>12)return{why:'Trop haut au-dessus de l’eau'};
 let best=null,bd=1e9;for(let a=0;a<32;a++){const an=a/32*6.2832;for(let d=15;d<=90;d+=5){const xx=x+Math.cos(an)*d,zz=z+Math.sin(an)*d;if(W.h0At(xx,zz)<-1.3){if(d<bd){bd=d;best=an}break}}}
 if(best==null)return{why:'Pas d’eau navigable à proximité'};
 for(const s of RD.stops.values())if(s.m==='eau'&&Math.hypot(s.x-x,s.z-z)<160)return{why:'Un autre port est trop proche'};
 return{ang:best}}
function aeroCheck(x,z,ang){const ca=Math.cos(ang),sa=Math.sin(ang);let mn=1e9,mx=-1e9;
 for(let u=-170;u<=170;u+=17)for(let v=-40;v<=55;v+=19){const xx=x+ca*u-sa*v,zz=z+sa*u+ca*v;if(xx<60||zz<60||xx>WD.MW-60||zz>WD.MD-60)return{why:'Trop près du bord de la carte'};const h=W.h0At(xx,zz);if(h<1)return{why:'Il faut un terrain sec'};mn=Math.min(mn,h);mx=Math.max(mx,h)}
 if(mx-mn>16)return{why:'Terrain trop accidenté pour une piste'};
 for(const t of W.towns)if(Math.hypot(t.x-x,t.z-z)<townRad(t)+140)return{why:'Trop près des maisons de '+t.name};
 for(const s of RD.stops.values())if(s.m==='air'&&Math.hypot(s.x-x,s.z-z)<1500)return{why:'Un autre aéroport est trop proche'};
 for(const st of TK.sts.values())if(Math.hypot(st.x-x,st.z-z)<260)return{why:'Trop près d’une gare'};
 if(W.inds.some(d=>Math.hypot(d.x-x,d.z-z)<260))return{why:'Trop près d’une industrie'};
 return{h:(mn+mx)/2}}
function placeTerminal(m,x,z,ang,h){const st={id:G.nid++,bus:true,m,e:null,s:0,x,z,ang,name:'',cargo:{},served:false,towns:[],inds:[],n:1,y0:h};terminalGround(st);
 const tw=W.towns.reduce((b,t)=>!b||Math.hypot(t.x-x,t.z-z)<Math.hypot(b.x-x,b.z-z)?t:b,null);st.name=(m==='air'?'Aéroport ':'Port ')+(tw?deN(tw.name):'de la côte');
 if([...RD.stops.values()].some(s=>s.name===st.name))st.name+=' '+(m==='air'?'II':'Nord');
 RD.stops.set(st.id,st);stopCatch(st);return st}
function terminalGround(st){const{m,x,z,ang}=st,h=st.y0;
 if(m==='air'){const ca=Math.cos(ang),sa=Math.sin(ang),pts=[];for(let u=-175;u<=175;u+=12)for(const v of[-24,0,24,48])pts.push({x:x+ca*u-sa*v,z:z+sa*u+ca*v,h});W.deform(pts,9,14);clearTreesNear(pts,14);TK.treesDirty=true}
 else{const pts=[];for(let u=-20;u<=20;u+=6)for(let v=-26;v<=4;v+=6){const ca=Math.cos(ang),sa=Math.sin(ang);pts.push({x:x+ca*v-sa*u,z:z+sa*v+ca*u})}clearTreesNear(pts,9);TK.treesDirty=true}
 blockTownNear([{x,z}],m==='air'?200:30);TK.townDirty=true}
const _stopCatch=stopCatch;
stopCatch=function(st){if(!st.m)return _stopCatch(st);st.towns=[];st.inds=[];const R=st.m==='air'?900:160;
 W.towns.forEach((t,k)=>{if(Math.hypot(t.x-st.x,t.z-st.z)<townRad(t)+R)st.towns.push(k)});W.inds.forEach((d,k)=>{if(Math.hypot(d.x-st.x,d.z-st.z)<(st.m==='eau'?420:300))st.inds.push(k)})};

/* ---------- modèles ---------- */
function fleetGeo(v){const g=new Geo(),L=v.len,T=C('#ffffff',1),wh=C('#f1eee6'),dk=C('#262a2e'),hull=C('#2c2f33'),red=C('#8a2f25'),win=C('#2a3440'),wood=C('#8a6a48');
 const hullG=(L,W,H,col)=>{g.box(null,-L*.08,-.6,0,L*.84,H,W,col,C('#a08a6c'));const a=L*.34,b=L*.5;g.quad(null,[a,H-.6,W/2],[a,H-.6,-W/2],[b,H-.6,0],[b,H-.6,0],C('#a08a6c'));g.quad(null,[a,-.6,W/2],[b,H-.6,0],[b,H-.6,0],[a,H-.6,W/2],col);g.tri(null,[a,-.6,W/2],[b,H-.6,0],[a,H-.6,W/2],col);g.tri(null,[a,-.6,-W/2],[a,H-.6,-W/2],[b,H-.6,0],col);g.tri(null,[a,-.6,W/2],[a,-.6,-W/2],[b,H-.6,0],col)};
 switch(v.mod){
  case'boat1':hullG(L,7,2.6,hull);g.box(null,-2,2,0,L*.6,2.6,6.4,wh);g.box(null,-2,4.6,0,L*.55,.25,6.8,dk);for(const s of[-1,1])g.box(null,-2,2.7,s*3.21,L*.55,.9,.05,win);g.cyl(null,2,4.8,0,.8,.8,6,10,T);g.box(null,2,10.6,0,1.9,.6,1.9,dk);for(const s of[-1,1])cylZ(g,null,0,1.8,s*4.2,3,1.2,12,red);break;
  case'boat2':hullG(L,8,3,C('#3b3f42'));g.box(null,-L*.32,2.4,0,7,4.5,6.5,wh);g.cyl(null,-L*.32,6.9,0,.9,.9,4,10,T);for(let k=0;k<2;k++)g.box(null,2+k*9,2.4,0,7,1.6,6.4,C('#6b5a45'));g.box(null,7,2.4,0,.4,11,.4,wood);g.box(null,7,9,0,9,.25,.25,wood);break;
  case'boat3':hullG(L,11,4.5,C('#1d2023'));g.box(null,-3,3.9,0,L*.62,3.2,10,wh);g.box(null,-4,7.1,0,L*.48,2.6,9,wh);g.box(null,4,9.7,0,8,2.2,7,wh);for(const s of[-1,1]){g.box(null,-3,4.8,s*5.01,L*.6,1,.05,win);g.box(null,-4,7.8,s*4.51,L*.46,.8,.05,win)}for(const x of[-8,3])g.cyl(null,x,9.7,0,1.6,1.6,6,12,T);g.box(null,-L*.3,3.9,0,.12,.12,.12,red);break;
  case'boat4':hullG(L,12,5,C('#5a2a22'));g.box(null,-L*.38,4.4,0,9,9,11,wh);g.cyl(null,-L*.42,13.4,0,1.4,1.4,4,10,T);const cc=[C('#2f6fb5'),C('#b5402f'),C('#c99a2e'),C('#3c7a4a')];for(let k=0;k<6;k++)for(let r=0;r<2;r++)g.box(null,-8+k*6.5,4.4+r*2.6,0,6,2.5,10.4,cc[(k+r*3)%4]);break;
  case'boat5':g.box(null,0,.2,0,L,2.2,16,C('#3a3d40'),C('#3a3d40'));g.box(null,-2,2.4,0,L*.8,3.4,13,wh);for(const s of[-1,1])g.box(null,-2,3.2,s*6.51,L*.75,1.2,.05,win);for(const s of[-1,1]){g.box(null,-L*.38,5.8,s*4,2,7,.5,T);cylZ(g,null,-L*.36,10,s*4,2.4,.6,12,dk)}break;
  case'plane1':cylZ0(g,0,0,0,1.1,L*.85,10,T);g.cyl(cone(L*.42),0,0,0,1.1,.4,1.6,10,dk);g.box(null,0,-.4,0,3.2,.3,17,T);g.box(null,-L*.4,.4,0,1.8,.2,6,T);g.box(null,-L*.4,.2,0,2,3,.25,T);g.box(null,1.5,.6,0,1.6,.8,1.4,win);
   for(const s of[-1,1]){g.box(null,0,-2.2,s*1.4,.25,2,.25,dk);cylZ(g,null,0,-2.4,s*1.4,.6,.3,10,dk)}break;
  case'plane2':cylZ0(g,0,0,0,1.5,L*.9,12,T);g.box(null,1,-.5,0,4,.4,25,T);g.box(null,-L*.42,.6,0,2.4,.25,8,T);g.box(null,-L*.42,.3,0,2.6,3.6,.3,T);
   for(const s of[-1,0,1]){const m=new Float32Array([0,-1,0,0,1,0,0,0,0,0,1,0,L*.38+(s?-6:0),s?-.3:0,s*6,1]);g.cyl(m,0,0,0,.8,.7,3,10,C('#c9c4b8'))}
   g.box(null,2,.9,0,L*.6,.6,.05,win);break;
  case'jet1':case'jet2':{const R=v.mod==='jet1'?1.9:2.8;cylZ0(g,0,0,0,R,L*.82,14,T);g.cyl(cone(L*.41),0,0,0,R,.3,L*.12,14,T);
   const ws=v.mod==='jet1'?17:22;for(const s of[-1,1]){g.quad(null,[3,-R*.5,s*R],[-5,-R*.5,s*R],[-9,-R*.3,s*ws],[-6.5,-R*.3,s*ws],T);g.quad(null,[3,-R*.45,s*R],[-6.5,-R*.25,s*ws],[-9,-R*.25,s*ws],[-5,-R*.45,s*R],T)}
   g.box(null,-L*.42,R*.4,0,4,.3,11,T);g.quad(null,[-L*.36,R,0],[-L*.46,R+6,0],[-L*.5,R+6,0],[-L*.48,R,0],T);g.quad(null,[-L*.48,R,0],[-L*.5,R+6,0],[-L*.46,R+6,0],[-L*.36,R,0],T);
   if(v.mod==='jet1'){for(const s of[-1,1]){const m=new Float32Array([0,-1,0,0,1,0,0,0,0,0,1,0,-L*.38,R*.4,s*(R+1),1]);g.cyl(m,0,0,0,1,1,5,10,C('#cfcac0'))}}
   else{for(const s of[-1,1]){const m=new Float32Array([0,-1,0,0,1,0,0,0,0,0,1,0,-1,-R*.9,s*8,1]);g.cyl(m,0,0,0,1.4,1.4,5,12,C('#cfcac0'))}}
   for(const s of[-1,1])g.box(null,0,R*.25,s*(R-.02),L*.6,.5,.05,win);g.box(null,L*.37,R*.35,0,1.2,.6,R*1.3,win);break}}
 return g}
function cylZ0(g,x,y,z,r,len,seg,col){const m=new Float32Array([0,-1,0,0,1,0,0,0,0,0,1,0,-len/2,y,z,1]);g.cyl(m,0,0,0,r,r,len,seg,col)}
function cone(x){return new Float32Array([0,-1,0,0,1,0,0,0,0,0,1,0,x,0,0,1])}
function portGeo(){const g=new Geo(),st=C('#b9b0a0'),dk=C('#4a4d50'),wd=C('#7a5b3e'),rf=C('#8a4b3a'),wh=C('#e4dccb'),yl=C('#c9a03a');
 g.box(null,10,-6,0,30,7,46,st,C('#9c968a'));for(let k=-2;k<=2;k++)g.cyl(null,23,1,k*9,.35,.3,.8,6,dk);
 g.box(null,-6,0,-8,14,6.5,22,wh);g.roof(null,-6,6.5,-8,15,3.2,23,rf);g.box(null,-8,0,13,10,4,9,C('#c9b597'));g.roof(null,-8,4,13,11,2,10,rf);
 // grue
 g.box(null,17,1,-12,.8,13,.8,yl);g.box(null,17,1,-9,.8,13,.8,yl);g.box(null,17,13.5,-10.5,1.2,1.2,4,yl);g.box(null,23,14,-10.5,18,.8,.8,yl);g.box(null,28,8,-10.5,.06,6,.06,dk);
 for(let k=0;k<3;k++)g.box(null,-14+k*3.2,0,22,2.8,1.4,2.6,[C('#8a5a3c'),C('#5c6b4a'),C('#7a7a72')][k]);
 return g}
function aeroGeo(){const g=new Geo(),ru=C('#4b4d4f'),li=C('#e8e4da'),gr=C('#8f9a7a'),wh=C('#e6e1d6'),gl=C('#2d3a46'),dk=C('#3a3d40');
 g.box(null,0,-.1,0,350,.32,30,ru);for(let u=-160;u<=160;u+=16)g.box(null,u,.23,0,8,.02,.7,li);for(const s of[-1,1])g.box(null,0,.23,s*13.8,346,.02,.5,li);
 for(const e of[-1,1])for(let k=-5;k<=5;k++)g.box(null,e*168,.23,k*2.2,6,.02,1.1,li);
 g.box(null,0,-.1,36,260,.3,16,ru);for(const u of[-120,0,120])g.box(null,u,-.1,22,14,.3,14,ru);
 g.box(null,10,-.1,58,160,.3,30,C('#6a6c6e'));
 g.box(null,10,0,80,90,9,18,wh);g.box(null,10,9,80,92,.6,19,dk);g.box(null,10,3,70.95,86,4.2,.05,gl);
 g.box(null,-60,0,84,6,26,6,wh);g.box(null,-60,26,84,9,4,9,gl);g.box(null,-60,30,84,10,.6,10,dk);
 for(const x of[80,112]){g.box(null,x,0,78,26,11,24,C('#9aa3a8'));g.roof(null,x,11,78,26,4,24,C('#7d868c'))}
 g.cyl(null,-90,0,60,.15,.15,9,4,dk);g.box(null,-90,8,60,.12,1.2,3.2,C('#e07a2b'));
 return g}
