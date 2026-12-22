/* Phase 11 — grandes gares : nombre de voies selon la ville, faisceau d'aiguillages en éventail, ajout de voies à l'agrandissement. */
'use strict';
const FSC={};
(()=>{
const ville=st=>{let t=null,bd=1e9;for(const o of W.towns){const d=Math.hypot(o.x-st.x,o.z-st.z)-(o.Rs||200)*1.45-180;if(d<bd){bd=d;t=o}}return bd<0?t:null};
/* voies à la construction et voies maximum : Paris, grandes villes, villes moyennes, bourgs */
FSC.DEP=[14,8,4,2];FSC.MAX=[14,12,12,6];
FSC.max=st=>{const t=ville(st);return t?FSC.MAX[t.tier]??4:4};
FSC.depart=t=>{const n=FSC.DEP[t.tier]??2,m=G.money;return Math.min(maxSt(),m>9e5?n:m>4.5e5?Math.min(n,t.tier===0?8:4):Math.min(n,t.tier===0?4:2))};
/* le tracé automatique part des voies du milieu : l'éventail est court des deux côtés */
const mid=(L,all,c)=>{/* une double voie arrive sur deux voies du même quai */if(c===2&&all.length>=4){let b=-1,m=(all.length-2)/2;for(let k=0;k<all.length-1;k+=2)if((b<0||Math.abs(k-m)<Math.abs(b-m))&&L.includes(all[k])&&L.includes(all[k+1]))b=k;if(b>=0)return[all[b],all[b+1]]}const src=L.length>=c?L:all,m=(all.length-1)/2,ix=n=>all.indexOf(n);return src.slice().sort((a,b)=>Math.abs(ix(a)-m)-Math.abs(ix(b)-m)).slice(0,c).sort((a,b)=>ix(a)-ix(b))};
FSC.milieu=mid;
/* remonte la voie principale depuis la gare et s'arrête à la distance voulue */
const avance=(n0,D)=>{let n=n0,reste=D,sg=n.segs.map(i=>TK.segs.get(i)).find(s=>s&&!s.st);for(let k=0;k<12&&sg;k++){const dir=sg.a===n.id?1:-1;if(reste<sg.len-7){if(reste<8)reste=8;const q=segAt(sg,dir>0?reste:sg.len-reste);if(q.tn)return null;let b=null,bd=1e9;for(const e of sg.sm){const d=Math.abs(e.s-(dir>0?reste:sg.len-reste));if(e.s>6.5&&e.s<sg.len-6.5&&d<bd){bd=d;b=e}}return b?{kind:'seg',sg,q:b,x:b.x,z:b.z}:null}
  reste-=sg.len;const N=TK.nodes.get(dir>0?sg.b:sg.a);if(!N||N.st)return null;const nx=nexts(sg,dir);if(!nx.length)return null;sg=nx[0][0];n=N;if(reste<8)reste=8}return null};
/* relie toutes les voies à quai d'un côté de la gare à la voie qui y arrive */
FSC.cote=(st,side)=>{const N=[];for(let k=0;k<st.n;k++)N.push(TK.nodes.get(st.nodes[k*2+side]));if(N.some(n=>!n))return 0;const lib=n=>n.segs.every(i=>{const s=TK.segs.get(i);return!s||s.st});const pris=N.map((n,k)=>lib(n)?-1:k).filter(k=>k>=0);if(!pris.length||pris.length===st.n)return 0;let fait=0;
 const L=N.map((n,k)=>k).filter(k=>!pris.includes(k)).map(k=>{const b=pris.reduce((a,q)=>Math.abs(q-k)<Math.abs(a-k)?q:a,pris[0]);return[k,b,Math.abs(k-b)]}).sort((a,b)=>a[2]-b[2]);
 for(const[k,b,d]of L){const r=N[b].segs.map(i=>TK.segs.get(i)).find(s=>s&&!s.st);if(!r)continue;let ok=false;for(const base of[b,...N.map((n,q)=>q).filter(q=>q!==b&&!lib(N[q])).sort((x,y)=>Math.abs(x-k)-Math.abs(y-k)).slice(0,2)]){const off=Math.abs(VQ.v(st,k)-VQ.v(st,base));for(const R of[62,50,78,100]){const D=Math.sqrt(4*off*R)+6,sp=avance(N[base],D);if(!sp)continue;const s0=sp.sg;const p=planTrack(sp,{kind:'node',node:N[k],x:N[k].x,z:N[k].z},{count:1,type:r.type,elec:r.elec,flat:false});if(!p.ok||p.lanes[0].tun)continue;if(applyTrack(p,{count:1,type:r.type,elec:r.elec,flat:false})){ok=true;fait++;break}}if(ok)break}}
 return fait};
FSC.gare=st=>{let n=0;for(const s of st.term?[0]:[0,1])n+=FSC.cote(st,s);if(n){TK.dirty=true;UI.ver++}return n};
/* surveillance légère : dès qu'une voie arrive dans une gare d'au moins trois voies, l'éventail se construit */
let t0=0;FSC.veille=()=>{if(++t0%40||!TK.sts.size||(UI.link&&UI.link.plan)||UI.pend||UI.rpend)return;for(const st of TK.sts.values()){if(st.n<3)continue;const c=st.nodes.reduce((a,id)=>{const n=TK.nodes.get(id);return a+(n&&n.segs.some(i=>{const s=TK.segs.get(i);return s&&!s.st})?1:0)},0),k=st.n+':'+c;if(st.fk===k||c===0)continue;try{FSC.gare(st)}catch(e){console.error('faisceau',e)}st.fk=st.n+':'+st.nodes.reduce((a,id)=>{const n=TK.nodes.get(id);return a+(n&&n.segs.some(i=>{const s=TK.segs.get(i);return s&&!s.st})?1:0)},0);return}};
{const _so=sceneObjs;sceneObjs=function(){FSC.veille();return _so()}}
/* ajoute m voies derrière la gare : les voies existantes, les trains et les lignes ne bougent pas */
FSC.ajoute=(st,m)=>{const f=stFrame(st.x,st.z,st.ang),n0=st.n,H0=VQ.demi(st),H1=VQ.demi({n:n0+m,vp:st.vp}),Hm=VQ.demi({n:m,vp:st.vp}),dz=H1-H0,z0=-H0-2*dz+Hm;/* bande de voies neuves, collée derrière */const t=newStation(st.x+f.s[0]*z0,st.z+f.s[1]*z0,st.ang,m,st.len,0);t.vp=st.vp;t.y=st.y;t.term=st.term;t.elec=st.elec;
 /* place libre derrière ? on ne regarde que la bande ajoutée */const half=Hm,za=-half-8,zb=half+4.4;for(let u=-st.len/2;u<=st.len/2+(st.term?40:0);u+=9)for(let v=za;v<=zb;v+=5){const x=t.x+f.d[0]*u+f.s[0]*v,z=t.z+f.d[1]*u+f.s[1]*v;if(x<12||z<12||x>WD.MW-12||z>WD.MD-12||W.h0At(x,z)<1)return'Pas de place derrière la gare (eau ou bord de carte)';if(Math.abs(W.hAt(x,z)-st.y)>22)return'Terrain trop accidenté derrière la gare';const o=inStation(x,z,1,st);if(o)return'Une autre gare occupe la place';if(W.inds.some(d=>Math.hypot(d.x-x,d.z-z)<50))return'Une industrie occupe la place';if(W.marks.some(k=>Math.hypot(k.x-x,k.z-z)<26))return'Un monument occupe la place';if(stCutsRoad(st,x,z))return'Une route importante passe derrière la gare'}
 for(const sg of TK.segs.values()){if(sg.st===st.id)continue;for(const q of sg.sm){const[u,v]=toLocal(t,q.x,q.z);if(Math.abs(u)<st.len/2+1&&v>za&&v<zb-1)return'Une voie passe derrière la gare'}}
 t.id=st.id;window.__stTmp=1;const old=TK.sts.get(st.id);try{buildStation(t)}finally{window.__stTmp=0}for(const id of st.segs){const s=TK.segs.get(id);if(s)s.pl+=m}
 st.segs=[...t.segs,...st.segs];st.nodes=[...t.nodes,...st.nodes];if(st.segIds)st.segIds=null;st.nodeIds=null;st.n=n0+m;st.x-=f.s[0]*dz;st.z-=f.s[1]*dz;TK.sts.set(st.id,st);st.M=M4.trs(st.x,st.y,st.z,-st.ang,1,1,1);GARE11.refaire(st);st.fk='';TK.dirty=true;TK.stDirty=true;return''};
/* une ville où la ligne finit : sa gare officielle est un cul-de-sac, tournée vers la ville */
FSC.terminus=t=>{if(!(W.gv>=7))return t.tier===0;if(t.tier===0)return true;let k=0;for(const s of TK.sts.values())if(s.len>=100&&ville(s)===t)k++;const y=year(),q=GARE11.OFF.find(q=>q.v.split('|').includes(t.name)&&!q.nom&&q.k===k&&y>=q.y0&&!(q.y1&&y>=q.y1));return!!(q&&q.te)};
{const _t=lkTerm;lkTerm=function(s,t,o){if(!t||!(W.gv>=7)||!FSC.terminus(t))return _t(s,t&&t.tier===0?{...t,tier:1}:t,o);s.term=true;const f=stFrame(s.x,s.z,s.ang);if(f.d[0]*(o.x-s.x)+f.d[1]*(o.z-s.z)>0)s.ang+=Math.PI}}
/* à Paris, la gare porte le nom de sa direction : Normandie → Saint-Lazare, Champagne → Est, Sud → Gare de Lyon */
let vers=null;{const _t=lkTerm;lkTerm=function(s,t,o){vers=t&&t.tier===0?o:null;return _t(s,t,o)}}
{const _n=stationName;stationName=function(x,z){const o=vers;vers=null;if(o&&W.gv>=7){const q={nor:['Paris-Saint-Lazare','Paris-Nord'],cha:['Paris-Est','Paris-Nord'],rho:['Paris-Gare de Lyon','Paris-Bercy'],cen:['Paris-Austerlitz','Paris-Gare de Lyon','Paris-Bercy'],pro:['Paris-Gare de Lyon','Paris-Bercy'],azu:['Paris-Gare de Lyon','Paris-Bercy'],mon:['Paris-Gare de Lyon','Paris-Bercy'],alp:['Paris-Gare de Lyon','Paris-Bercy']}[o.reg7];if(q)for(const n of q)if(![...TK.sts.values()].some(s=>s.name===n))return n}return _n(x,z)}}
/* une gare en cul-de-sac ne sert que les villes placées du bon côté : sinon la ville reçoit une seconde gare, comme à Paris */
{const _l=lkStationOf;lkStationOf=function(t,o){if(!(W.gv>=7))return _l(t,o);let b=null,bd=1e9;for(const s of TK.sts.values()){const d=Math.hypot(s.x-t.x,s.z-t.z);if(d>=t.Rs*1.4+150)continue;let pen=0;if(s.term){const f=stFrame(s.x,s.z,s.ang),l=Math.hypot(o.x-s.x,o.z-s.z)||1,c=-(f.d[0]*(o.x-s.x)+f.d[1]*(o.z-s.z))/l;if(c<.2)continue;pen=(1-c)*400}if(d+pen<bd){bd=d+pen;b=s}}return b}}
/* agrandir : deux voies et un quai de plus à chaque fois */
FSC.pas=st=>{const t=ville(st),mx=FSC.max(st);return Math.max(0,Math.min(mx-st.n,2))};
{const _c=upCost;upCost=function(st){return st.bus?_c(st):_c({lvl:Math.min(2,st.lvl||0)})+FSC.pas(st)*(9000+st.len*130)}}
{const _u=stUpgrade;stUpgrade=function(st){if(st.bus)return _u(st);const L=st.lvl||0,m=FSC.pas(st);if(L>=2&&!m)return toast('Déjà au plus grand','bad');const c=upCost(st);if(G.money<c)return toast('Fonds insuffisants','bad');let w='';if(m){w=FSC.ajoute(st,m);if(w&&L>=2)return toast(w,'bad')}
 if(L<2){const pay=w?60000*(L+1):c;spend(pay);st.lvl=L+1;catchment(st);GARE11.refaire(st)}else{spend(c);catchment(st)}toast(w?'Gare agrandie, sans nouvelle voie : '+w.toLowerCase():'Gare agrandie : '+(m?st.n+' voies à quai, ':'')+'plus de place et une zone plus large',w?'bad':'good');if(typeof sfx==='function')sfx('build');UI.ver++;save()}}
{const _s=stCap;stCap=function(st){return _s(st)*(st.bus?1:Math.max(1,(st.n||2)/3))}}
})();
