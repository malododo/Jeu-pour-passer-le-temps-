/* ---------- Vie : voyageurs qui attendent aux arrêts et sur les quais ----------
   Leur nombre suit les voyageurs réellement en attente : on voit d'un coup d'œil où la demande est forte. */
{const _bm=buildModels;buildModels=function(){_bm();const g=new Geo(),T=C('#ffffff',1),SK=C('#f1c9a5'),DK=C('#3a3d44');
  // petit personnage cartoon : corps arrondi teinté, tête, jambes
  g.cyl(null,0,.0,-.11,.07,.07,.8,5,DK);g.cyl(null,0,.0,.11,.07,.07,.8,5,DK);
  g.ball(new Float32Array([.26,0,0,0,0,.42,0,0,0,0,.3,0,0,1.15,0,1]),0,0,0,1,T,8);g.ball(null,0,1.72,0,.2,SK,8);MOD.ped=E.mesh(g)}}
const PEDC=['#e0552b','#2f7fd1','#2e9e5b','#c9a227','#8e44ad','#16a2a2','#d63c78','#6d7f2a','#f2efe6','#3b5b8a'];
let pedT=0;
function pedMats(dt){if(!MOD.ped)return;pedT-=dt;if(pedT>0&&!pedMats.dirty)return;pedT=.6;pedMats.dirty=false;
 const c=E.cam,far=c.dist>1100;if(far){E.inst(MOD.ped,1);E.flush(MOD.ped);return}
 const list=[],R=Math.max(700,c.dist*1.4);
 for(const st of RD.stops.values()){if(st.m)continue;if(Math.abs(st.x-c.tx)>R||Math.abs(st.z-c.tz)>R)continue;/* de 1 à 8 personnes debout par arrêt */const n=Math.max(1,Math.min(8,Math.ceil((st.cargo.pax||0)/8)));
  const nx=-Math.sin(st.ang),nz=Math.cos(st.ang),dx=Math.cos(st.ang),dz=Math.sin(st.ang);
  for(let k=0;k<n;k++){const h=hh(st.id*31+k*7),u=(k-(n-1)/2)*1.05+(h-.5)*.4,v=8.2+hh(st.id+k*13)*1.6,x=st.x+nx*v+dx*u,z=st.z+nz*v+dz*u;list.push([x,RD.y(x,z),z,h])}}
 for(const st of TK.sts.values()){if(Math.abs(st.x-c.tx)>R||Math.abs(st.z-c.tz)>R)continue;const n=Math.min(24,Math.ceil((st.cargo.pax||0)/12));if(!n)continue;
  const f=stFrame(st.x,st.z,st.ang),half=VQ.demi(st);
  for(let k=0;k<n;k++){const h=hh(st.id*17+k*5),u=(h-.5)*st.len*.7,QQ=VQ.quais(st),v=QQ[Math.floor(hh(st.id+k*3)*QQ.length)]+(hh(k*11+st.id)-.5)*1.2,x=st.x+f.d[0]*u+f.s[0]*v,z=st.z+f.d[1]*u+f.s[1]*v;list.push([x,(st.y||W.hAt(x,z))+1.1,z,h])}}
 E.inst(MOD.ped,list.length+1);const m=new Float32Array(16);for(const[x,y,z,h]of list){const cc=C(PEDC[(h*PEDC.length)|0]);M4.trs(x,y,z,h*6.28,1.3,1.2+h*.3,1.3,m);E.put(MOD.ped,m,cc[0],cc[1],cc[2],1)}E.flush(MOD.ped)}
{const _so=sceneObjs;sceneObjs=function(){const o=_so();try{pedMats(1/30)}catch(e){}if(MOD.ped)o.push({m:MOD.ped,shadow:true});return o}}
