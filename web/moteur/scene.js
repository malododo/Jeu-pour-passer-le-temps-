/* mémoire : tous les arbres ont la même forme (sinon le moteur JS passe en stockage « dictionnaire », trois fois plus lourd) */
/* Les arbres de toute la France : quinze octets chacun, rangés par carrés de 800 m. On les lit avec un curseur (un seul objet pour tous). */
class ArbreC{constructor(A){this.A=A;this.i=0}get x(){return this.A.X[this.i]}get z(){return this.A.Z[this.i]}get s(){return this.A.S[this.i]/100}get t(){return this.A.T[this.i]}get c(){return this.A.C[this.i]/1000}
 get ok(){return this.A.K[this.i]===1}set ok(v){this.A.K[this.i]=v?1:0}get e(){const e=this.A.E[this.i];return e>=0?e:null}get av(){return this.A.F[this.i]&1?1:0}get prom(){return this.A.F[this.i]&2?1:0}}
class Arbres{constructor(L){const n=this.length=L.length,S=SC.chunk,N=Math.ceil(WD.MW/S)*Math.ceil(WD.MD/S),D=this.D=new Uint32Array(N+1),Q=new Uint16Array(n);this.X=new Uint16Array(n);this.Z=new Uint16Array(n);this.S=new Uint16Array(n);this.C=new Uint16Array(n);this.T=new Uint8Array(n);this.K=new Uint8Array(n);this.F=new Uint8Array(n);this.E=new Int32Array(n);
  let k=0;for(const t of L){D[(Q[k++]=treeKey(Math.round(t.x),Math.round(t.z)))+1]++}for(let q=0;q<N;q++)D[q+1]+=D[q];const P=D.slice();k=0;for(const t of L){const i=P[Q[k++]]++;this.X[i]=Math.max(0,Math.round(t.x));this.Z[i]=Math.max(0,Math.round(t.z));this.S[i]=Math.round(t.s*100);this.C[i]=Math.round(t.c*1000);this.T[i]=t.t;this.K[i]=t.ok===false?0:1;this.F[i]=(t.av?1:0)|(t.prom?2:0);this.E[i]=t.e!=null?t.e|0:-1}}
 plage(a,b){const c=new ArbreC(this),o={value:c,done:false},f={value:undefined,done:true};c.i=a-1;return{[Symbol.iterator]:()=>({next:()=>++c.i<b?o:f})}}
 carre(k){return this.plage(this.D[k],this.D[k+1])}[Symbol.iterator](){return this.plage(0,this.length)[Symbol.iterator]()}}
/* Scène : arbres et villes par blocs visibles, monuments, routes, arrêts */
'use strict';
const SC={tchunks:[],towns:[],marks:[],chunk:800};
const PAL=[{w:['#e8dcc4','#d9c7a5','#cdb99a','#efe7d6','#c9b28f','#dcd0bb'],r:['#5b5f66','#9c4a36','#6a5f58','#8a4b3a','#4c5158','#7d3d30']},
 {w:['#f1e6cf','#ead3a8','#e6c79a','#f4efe4','#dcb98c','#efdcc0','#e9c9b5'],r:['#c8653f','#b9583a','#d07a4a','#a9503a','#bf7a52','#8f4a35']},
 {w:['#b3624a','#a75a44','#c27a5f','#d8c7ae','#9b5440','#c9b8a0'],r:['#3f4349','#59443b','#4a4f57','#6a3f33']}];
const HAUSS=['#e6dcc6','#ddd0b6','#e9e2d2','#d6c8ab'],BRICK=['#a5543e','#b0624a','#9a4b38','#b86f55'],MODERN=['#d8d2c8','#c9b9a5','#b7c3c8','#e3d4b0','#cfc6b4','#bfc9c2'],TOWER=['#cfd6da','#c4ccd0','#d9d4c8'];
const AWN=['#b8432f','#2f6b4f','#2f5d8c','#c9a227','#7a2a50','#d8d2c6'];
const hh=(n)=>{n=Math.imul(n^n>>>15,2246822519);n=Math.imul(n^n>>>13,3266489917);return((n^n>>>16)>>>0)/4294967296};
function treeKey(x,z){const S=SC.chunk,cx=Math.ceil(WD.MW/S),cz=Math.ceil(WD.MD/S);return Math.min(cx-1,Math.max(0,(x/S)|0))+Math.min(cz-1,Math.max(0,(z/S)|0))*cx}
function rebuildTrees(){
 const S=SC.chunk,cx=Math.ceil(WD.MW/S),cz=Math.ceil(WD.MD/S);let full=false;
 if(SC.tchunks.length!==cx*cz){SC.tchunks=[];for(let j=0;j<cz;j++)for(let i=0;i<cx;i++)SC.tchunks.push({x:(i+.5)*S,z:(j+.5)*S,d:null,c:null,p:null,k:j*cx+i});full=true}
 if(SC.treeSrc!==W.trees){if(!(W.trees instanceof Arbres))W.trees=new Arbres(W.trees);SC.treeSrc=W.trees;full=true}
 /* les matrices d'un carré d'arbres ne sont calculées que lorsque la caméra s'en approche, et jetées quand elle s'éloigne */
 const keys=full||!SC.tdirty?SC.tchunks.map((c,i)=>i):[...SC.tdirty];SC.tdirty=new Set();for(const k of keys)SC.tchunks[k].sale=true}
function treeVide(ch){for(const k of['d','c','p','q','a','o','cy'])if(ch[k]){E.free(ch[k]);ch[k]=null}if(ch.es){for(const e in ch.es)E.free(ch.es[e]);ch.es=null}ch.sale=true}
function treeFait(ch){ch.sale=false;const m=new Float32Array(16);
 /* les arbres d'avenue n'apparaissent qu'avec leur avenue */const vis=t=>t.ok&&!(t.e!=null&&RD.edges[t.e]&&!RD.edges[t.e].on);
 {const n=new Array(15).fill(0);let nt=0;for(const t of W.trees.carre(ch.k))if(vis(t)){n[t.t]++;nt++}if(!ch.d&&nt){ch.d=E.clone(MOD.treeD);ch.c=E.clone(MOD.treeC);ch.p=E.clone(MOD.treeP)}if(!ch.d)return;
  if(n[3]&&!ch.q&&MOD.treePin)ch.q=E.clone(MOD.treePin);if(n[4]&&!ch.a&&MOD.treePalm)ch.a=E.clone(MOD.treePalm);if(n[5]&&!ch.o&&MOD.treeOli)ch.o=E.clone(MOD.treeOli);if(n[6]&&!ch.cy&&MOD.treeCyp)ch.cy=E.clone(MOD.treeCyp);for(let e=7;e<15;e++)if(n[e]&&MOD.esp){ch.es=ch.es||{};if(!ch.es[e])ch.es[e]=E.clone(MOD.esp[e])}if(ch.es)for(const e in ch.es)E.inst(ch.es[e],n[e]);if(ch.o)E.inst(ch.o,n[5]);if(ch.cy)E.inst(ch.cy,n[6]);
  E.inst(ch.d,n[0]);E.inst(ch.c,n[1]);E.inst(ch.p,n[2]);if(ch.q)E.inst(ch.q,n[3]);if(ch.a)E.inst(ch.a,n[4]);
  for(const t of W.trees.carre(ch.k)){if(!vis(t))continue;const h=W.hAt(t.x,t.z)-.3,v=.85+t.c*.3;M4.trs(t.x,h,t.z,t.c*6.28,t.s,t.s*(.9+t.c*.3),t.s,m);
   if(t.t>6){if(ch.es&&ch.es[t.t])E.put(ch.es[t.t],m,v,v,v,1)}else if(t.t===1)E.put(ch.c,m,.95*v,v,.95*v,1);else if(t.t===2)E.put(ch.p,m,v,1.02*v,.9*v,1);else if(t.t===3){if(ch.q)E.put(ch.q,m,v,v,v,1)}else if(t.t===4){if(ch.a)E.put(ch.a,m,v,v,v,1)}else if(t.t===5){if(ch.o)E.put(ch.o,m,v,v,v,1)}else if(t.t===6){if(ch.cy)E.put(ch.cy,m,v,v,v,1)}else E.put(ch.d,m,(.9+t.c*.25)*v,v,.85*v,1)}
  E.flush(ch.d);E.flush(ch.c);E.flush(ch.p);if(ch.q)E.flush(ch.q);if(ch.a)E.flush(ch.a);if(ch.o)E.flush(ch.o);if(ch.cy)E.flush(ch.cy);if(ch.es)for(const e in ch.es)E.flush(ch.es[e]);ch.y=W.hAt(ch.x,ch.z)}}
function clearTreesNear(pts,r){let ch=false;if(SC.treeSrc!==W.trees)rebuildTrees();if(!SC.tdirty)SC.tdirty=new Set();const seen=new Set();
 for(const p of pts)for(const dx of[-r,r])for(const dz of[-r,r])seen.add(treeKey(p.x+dx,p.z+dz));
 /* points rangés par cases de r mètres : chaque arbre ne regarde que ses neuf cases voisines */
 const B=new Map(),K=(i,j)=>i*65536+j,r2=r*r;for(const p of pts){const k=K(Math.floor(p.x/r),Math.floor(p.z/r)),L=B.get(k);if(L)L.push(p);else B.set(k,[p])}
 for(const k of seen){const c=SC.tchunks[k];if(!c)continue;for(const t of W.trees.carre(c.k)){if(!t.ok)continue;const i=Math.floor(t.x/r),j=Math.floor(t.z/r);let hit=false;
  for(let a=-1;a<2&&!hit;a++)for(let b=-1;b<2&&!hit;b++){const L=B.get(K(i+a,j+b));if(L)for(const p of L){const dx=p.x-t.x,dz=p.z-t.z;if(dx*dx+dz*dz<r2){hit=true;break}}}
  if(hit){t.ok=false;ch=true;SC.tdirty.add(k)}}}return ch}
function rebuildTowns(year,force){TACHES.ote('villes');RD.partiel=!window.POSE_VITE;TACHES.vite(villesGen(year,force));RD.partiel=false;if(RD.reste){RD.needMesh=true;TK.townDirty=true}}
function*villesGen(year,force){
 for(const t of W.towns){const o=SC.towns[t.ti],n=townCount(t);if(force||!o||Math.abs(o.n-n)>Math.max(2,n*.015)||o.blk!==t.blocked.size||(o.year<1930)!==(year<1930)||(o.year<1958)!==(year<1958)){yield*villeGen(t,year);SC.gDirty=true}}
 if(SC.gDirty&&E.townMask){SC.gDirty=false;yield*solsGen()}
 const stamp=W.towns.reduce((a,t)=>a+Math.round(townCount(t)/40),0);
 if(force||RD.needMesh||RD.lastYear===undefined||[1910,1925,1950,1960,1975].some(y=>(RD.lastYear<y)!==(year<y))||(RD.stamp!==stamp&&(!G.started||G.month%6===3||G.month-(RD.mStamp||0)>6||G.month<(RD.mStamp||0)))){RD.mStamp=G.month;RD.lastYear=year;RD.needMesh=false;RD.stamp=stamp;yield*RD.meshGen(year)}}
function blockTownNear(pts,r){let ch=false;const CG=32,grid=new Map();for(const p of pts){const k=Math.floor(p.x/CG)*65536+Math.floor(p.z/CG);let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push(p)}
 for(const t of W.towns){let near=false;for(const p of pts)if(Math.abs(p.x-t.x)<t.Rs*1.3+r+30&&Math.abs(p.z-t.z)<t.Rs*1.3+r+30){near=true;break}if(!near)continue;
 for(let k=0;k<t.slots.length;k++){const s=t.slots[k];if(t.blocked.has(k))continue;
  // on teste toute l'emprise du bâtiment (tournée), pas seulement son centre
  const c=Math.cos(s.ry||0),sn=Math.sin(s.ry||0),hw=(s.w||10)/2+r*.75,hl=(s.l||10)/2+r*.75,R=Math.hypot(hw,hl);
  const gi0=Math.floor((s.x-R)/CG),gi1=Math.floor((s.x+R)/CG),gj0=Math.floor((s.z-R)/CG),gj1=Math.floor((s.z+R)/CG);
  scan:for(let gi=gi0;gi<=gi1;gi++)for(let gj=gj0;gj<=gj1;gj++){const A=grid.get(gi*65536+gj);if(!A)continue;for(const p of A){const dx=p.x-s.x,dz=p.z-s.z;if(Math.abs(dx)>R||Math.abs(dz)>R)continue;const u=dx*c-dz*sn,v=dx*sn+dz*c;if(Math.abs(u)<hw&&Math.abs(v)<hl){t.blocked.add(k);ch=true;break scan}}}}}if(ch)SC.retraits=(SC.retraits||0)+1;return ch}
/* au chargement d'une partie : rails, gares et routes du joueur libèrent à nouveau leur emprise */
function reblockAll(){let ch=false;const pts=[];for(const sg of TK.segs.values())for(const q of sg.sm||[])if(!q.tn)pts.push(q);if(pts.length&&blockTownNear(pts,11))ch=true;
 for(const st of TK.sts.values()){const P=[];const f=stFrame(st.x,st.z,st.ang),half=VQ.demi(st)+9;for(let u=-st.len/2-4;u<=st.len/2+4;u+=6)for(let v=-half;v<=half+16;v+=6)P.push({x:st.x+f.d[0]*u+f.s[0]*v,z:st.z+f.d[1]*u+f.s[1]*v});if(blockTownNear(P,8))ch=true}
 if(ch)TK.townDirty=true;return ch}
function indMatrix(d){return M4.trs(d.x,W.hAt(d.x,d.z)+.3,d.z,d.ry,1,1,1)}
function markObjs(){if(!SC.marks.length)for(const k of W.marks){if(k.vm&&!(k.vm in MOD.mark))lazyMark(k.vm);SC.marks.push({type:k.vm||k.type,get m(){return this._m||(this._m=MOD.mark[this.type])},set m(v){this._m=v},M:M4.trs(k.x,k.mer?0:k.type==='marina'?Math.max(.55,W.hAt(k.x,k.z)-.2):W.hAt(k.x,k.z)-.2,k.z,k.ry,1,1,1),shadow:true,cull:[k.x,W.hAt(k.x,k.z),k.z,k.mer?120:70],mode:0,x:k.x,z:k.z,y0:k.y0||0,y1:k.y1||0})}const y=typeof year==='function'?year():3000;return SC.marks.filter(o=>(!o.y0||y>=o.y0)&&!(o.y1&&y>=o.y1))}
const MKL={};function markLoin(t){if(MKL[t]!==undefined)return MKL[t];let r=null;try{const g=URB&&URB.markGeo?URB.markGeo(t):markGeo(t);if(g){const I=g.i,P=g.p;g.i=[];for(let q=0;q<I.length;q+=3){const a=I[q]*3,b=I[q+1]*3,c=I[q+2]*3;if(P[a+1]<=.62&&P[b+1]<=.62&&P[c+1]<=.62&&!/port|chantier|marina|plage|jardin|hortill|palais_isle|^lac|murs_/.test(t))continue;g.i.push(I[q],I[q+1],I[q+2])}}if(g&&g.i.length>9000)r=E.mesh(MK.loin(g))}catch(e){}return MKL[t]=r}
function bladeMats(time){const mills=W.marks.filter(m=>m.type==='moulin');E.inst(MOD.blades,mills.length);
 for(const k of mills){const ry=k.ry,y=W.hAt(k.x,k.z)+12,hx=k.x-5.4*Math.sin(ry),hz=k.z-5.4*Math.cos(ry),a=time*.6;
  const T=M4.trs(hx,y,hz,ry-Math.PI/2,1,1,1),c=Math.cos(a),s=Math.sin(a),R=new Float32Array([1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]);E.put(MOD.blades,M4.mul(T,R),1,1,1,1)}E.flush(MOD.blades)}
function stopMats(){const all=[...RD.stops.values(),...RIV.stops.values()],ps=all.filter(s=>s.m==='eau');E.inst(MOD.port,ps.length);
 for(const st of ps)E.put(MOD.port,M4.trs(st.x,W.hAt(st.x,st.z)+.1,st.z,-st.ang,1,1,1),1,1,1,1);E.flush(MOD.port);
 let nb=0;for(const st of all)if(!st.m)nb+=1+(st.lvl||0)*2;E.inst(MOD.stop,nb);for(const st of all){if(st.m)continue;const nx=-Math.sin(st.ang),nz=Math.cos(st.ang),ux=Math.cos(st.ang),uz=Math.sin(st.ang),L=st.lvl||0;
  /* arrêt agrandi : abris supplémentaires le long du trottoir, puis de l'autre côté de la rue */const spots=[[0,1]];if(L>=1)spots.push([5,1],[-5,1]);if(L>=2)spots.push([0,-1],[5,-1]);if(L>=1&&L<2)spots.length=2;
  for(const[o,sd]of spots){let x=st.x+nx*5.5*sd+ux*o,z=st.z+nz*5.5*sd+uz*o;if(W.gv>=7&&W.hAt(x,z)<1){/* jamais d'abri au-dessus de l'eau : on le décale jusqu'à la rive */let ok=false;for(let d=4;d<90&&!ok;d+=4)for(const g of[d,-d])if(W.hAt(x+ux*g,z+uz*g)>=1.2){x+=ux*g;z+=uz*g;ok=true;break}if(!ok)continue}E.put(MOD.stop,M4.trs(x,RD.y(x,z),z,-st.ang+(sd>0?Math.PI:0),1,1,1),1,1,1,1)}}E.flush(MOD.stop)}
function sceneObjs(){const o=W.terrainObjs();o.push({m:W.base});if(RD.tiles)for(const T of RD.tiles.values()){if(T.mesh&&!T.empty)o.push({m:T.mesh,mode:9})}else if(RD.mesh)o.push({m:RD.mesh,mode:9});const cx=E.cam.tx,cz=E.cam.tz,dist=E.cam.dist,TR=Math.min(3200,900+dist*1.1)*(SC.treeF||1),BR=Math.min(7000,2200+dist*2)*(SC.bldF||1);
 const ex=E.eye[0],ez=E.eye[2],L=MOD.lo||{};
 let tf=0;for(const ch of SC.tchunks){const dt=Math.hypot(ch.x-cx,ch.z-cz);if(dt>TR+560){if(ch.d&&dt>TR+2200)treeVide(ch);continue}if(ch.sale&&(window.POSE_VITE||tf<(ch.d?1:3)||dt<700)){tf++;treeFait(ch)}if(!ch.d)continue;const c=[ch.x,ch.y||30,ch.z,600],de=Math.max(0,Math.hypot(ch.x-ex,ch.z-ez)-420);
  // niveau de détail selon la distance à l'œil : complet, allégé, très allégé et éclairci
  const lv=de<260?0:de<1500?1:2,fr=lv<2?0:Math.max(.3,.7-de/9000),sh=lv<2;
  const D=lv===0?ch.d:E.lod(ch.d,lv===1?L.treeD:L.treeD2),Cc=lv===0?ch.c:E.lod(ch.c,lv===1?L.treeC:L.treeC2),P=lv===0?ch.p:E.lod(ch.p,lv===1?L.treeP:L.treeP2);
  o.push({m:D,mode:6,shadow:sh,shDist:1600,cull:c,frac:fr},{m:Cc,mode:6,shadow:sh,shDist:1600,cull:c,frac:fr},{m:P,mode:6,shadow:sh,shDist:1600,cull:c,frac:fr});if(ch.q)o.push({m:ch.q,mode:6,shadow:sh,shDist:1600,cull:c,frac:fr});if(ch.a)o.push({m:ch.a,mode:6,shadow:sh,shDist:1600,cull:c,frac:fr});if(ch.o)o.push({m:ch.o,mode:6,shadow:sh,shDist:1600,cull:c,frac:fr});if(ch.cy)o.push({m:ch.cy,mode:6,shadow:sh,shDist:1600,cull:c,frac:fr});if(ch.es)for(const e in ch.es){if((e==12||e==13)&&de>900)continue;/* roseaux et buissons : de près seulement */o.push({m:ch.es[e],mode:6,shadow:sh,shDist:1600,cull:c,frac:fr})}}
 townObjs(o,cx,cz,BR,dist);
 for(const d of W.inds){if(Math.hypot(d.x-cx,d.z-cz)>BR)continue;o.push({m:W.gv>=7&&typeof INDUS7!=='undefined'?INDUS7.mesh(d,Math.hypot(d.x-ex,d.z-ez)>620):MOD.ind[d.type],M:d.M||(d.M=indMatrix(d)),shadow:true,cull:[d.x,W.hAt(d.x,d.z),d.z,80]})}
 const BIGM={bonne_mere:1,palais_princier:1,oceano:1,casino_mc:1,cath_major:1,cath_bayeux:1,chateau_caen:1,fort_stjean:1,bellanda:1,port_havre:1,chantier_naval:1,basilique:1,opera:1,notredame:1,cathedrale:1,tour_fer:1,chateau:1,beffroi:1,abbaye:1,arenes:1,grande_roue:1,phare:1,moulin:1,chateau_eau:1,arc:1,eglise:1,mairie:1,cath_chartres:1,cath_rouen:1,cath_amiens:1,cath_reims:1,cath_orleans:1,cath_nice:1,eglise_alp:1,eglise_prov:1,eglise_riv:1,basil_menton:1,palais_papes:1,gros_horloge:1,negresco:1,carlton:1,bastille_gre:1,palais_isle:1,st_joseph:1,versailles:1,chateau_royal:1,citadelle:1,rotonde:1,chateau_fort:1,fort_vauban:1,cath_laon:1,cath_beauvais:1,eglise_bois:1,giverny:1,fontaine_elephants:1,marina:1,falaises:1};
 for(const k of markObjs()){if(Math.hypot(k.x-cx,k.z-cz)>BR+2000)continue;const de=Math.hypot(k.x-ex,k.z-ez);if(de>(BIGM[k.type]?6000:1300))continue;k.shadow=de<900;if(W.gv>=7&&typeof MK!=='undefined'){/* loin : modèle allégé */let lo=null;if(k.m0===undefined&&(k._m===undefined||k._m===k.m1)&&de>700&&(lo=markLoin(k.type))){k.m1=lo;k._m=lo}else{if(k.m0===undefined&&k.m1&&k._m===k.m1)k._m=undefined;if(k.m0===undefined||(k.m!==k.m0&&k.m!==k.m1)){k.m0=k.m;k.m1=markLoin(k.type)}k.m=de>700&&k.m1?k.m1:k.m0}}o.push(k)}o.push({m:MOD.blades,shadow:true},{m:MOD.stop,shadow:true},{m:MOD.port,shadow:true});return o}

/* sol des villes : cours pavées, trottoirs, jardins (masque lu par le shader du terrain) */
function townGround(){TACHES.vite(solsGen())}
function*solsGen(){const CS=8,w=Math.ceil(WD.MW/CS),h=Math.ceil(WD.MD/CS);const M=new Uint8Array(w*h);M.fill(0);
 const box=(cx,cz,ux,uz,hw,hl,v)=>{const R=Math.hypot(hw,hl),i0=Math.max(0,Math.floor((cx-R)/CS)),i1=Math.min(w-1,Math.ceil((cx+R)/CS)),j0=Math.max(0,Math.floor((cz-R)/CS)),j1=Math.min(h-1,Math.ceil((cz+R)/CS));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const dx=(i+.5)*CS-cx,dz=(j+.5)*CS-cz,u=Math.abs(dx*ux+dz*uz),q=Math.abs(-dx*uz+dz*ux);if(u<hw&&q<hl){const k=j*w+i;if(M[k]<v)M[k]=v}}};
 // fond urbain : rues bordées de trottoirs et cœur de ville entièrement minéral
 const AS=new Set(),ak=(x,z)=>Math.floor(x/30)*100000+Math.floor(z/30);for(const t of W.towns){const n=townCount(t);let fm=0;for(let k=0;k<n;k++){if(t.blocked.has(k))continue;const q=t.slots[k];fm=Math.max(fm,Math.hypot(q.x-t.x,q.z-t.z));AS.add(ak(q.x,q.z))}t._fm=fm}
 const nearAct=(x,z)=>{const i=Math.floor(x/30),j=Math.floor(z/30);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(AS.has((i+a)*100000+j+b))return true;return false};
 let pas=0;if(W.gv>=3)for(const e of RD.edges){if(!e.on||e.cut||e.kind!=='rue')continue;if(++pas%20===0)yield;const t=RD.nodes[e.a].town;if(!t)continue;const hw=(e.av?7.6:4.7)+3.5;
  for(let i=1;i<e.pts.length;i++){const a=e.pts[i-1],b=e.pts[i],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1,mx=(a.x+b.x)/2,mz=(a.z+b.z)/2,f=Math.hypot(mx-t.x,mz-t.z)/t.Rs;if(!nearAct(mx,mz))continue;if(W.gv>=7&&!t.pf){box(mx,mz,dx/l,dz/l,l/2+4,hw-2,105);continue}/* hors du centre : herbe jusqu'au trottoir */box(mx,mz,dx/l,dz/l,l/2+hw,hw,f<.45?240:180)}}
 for(const t of W.towns){if(!t.pf)continue;const R=t.Rs*.84,i0=Math.max(0,Math.floor((t.x-R)/CS)),i1=Math.min(w-1,Math.ceil((t.x+R)/CS)),j0=Math.max(0,Math.floor((t.z-R)/CS)),j1=Math.min(h-1,Math.ceil((t.z+R)/CS));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const d=Math.hypot((i+.5)*CS-t.x,(j+.5)*CS-t.z);if(d<R){const k=j*w+i;if(M[k]<118)M[k]=118}}}
 for(const t of W.towns){if(W.gv<3||t.pf||(W.gv>=7&&t.tier>=2))continue;const n=townCount(t);let fm=0;for(let k=0;k<n;k++)if(t.slots[k].zone!=='sub'&&t.slots[k].zone!=='farm')fm=Math.max(fm,Math.hypot(t.slots[k].x-t.x,t.slots[k].z-t.z));
  if(fm>0){const R=Math.min(fm,t.Rs*.24),i0=Math.max(0,Math.floor((t.x-R)/CS)),i1=Math.min(w-1,Math.ceil((t.x+R)/CS)),j0=Math.max(0,Math.floor((t.z-R)/CS)),j1=Math.min(h-1,Math.ceil((t.z+R)/CS));
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const d=Math.hypot((i+.5)*CS-t.x,(j+.5)*CS-t.z);if(d<R){const k=j*w+i,v=d<R*.7?225:200;if(M[k]<v)M[k]=v}}}}
 /* cours et jardins des hameaux, des fermes et des villas : la maison n'est plus posée dans les sillons */if(typeof HAM17!=='undefined'&&HAM17.P){const P=HAM17.P;for(let i=0;i<P.length;i+=5){if((i&1023)===0)yield;if(P[i+3]>=33)continue;const a=P[i+2],c=Math.cos(a),q=Math.sin(a);box(P[i]+q*2,P[i+1]+c*2,c,-q,15,14,105)}}
 for(const t of W.towns){const n=townCount(t);for(let k=0;k<n;k++){if(k%60===0)yield;if(t.blocked.has(k))continue;const s=t.slots[k],ux=Math.cos(s.ry),uz=-Math.sin(s.ry),bx=Math.sin(s.ry),bz=Math.cos(s.ry);
  // bx,bz : vers la rue (avant du bâtiment)
  if(W.gv>=7&&(t.tier>=2||s.zone!=='core')&&s.zone!=='zi'&&s.zone!=='farm'){box(s.x-bx*5,s.z-bz*5,ux,uz,s.w/2+3,s.l/2+8,105);continue}/* bourgs et faubourgs : jardins derrière les maisons */
  if(s.zone==='core'){box(s.x,s.z,ux,uz,s.w/2+3,s.l/2+4,255)}
  else if(s.zone==='inner'){box(s.x-bx*6,s.z-bz*6,ux,uz,s.w/2+1,s.l/2+9,110);box(s.x+bx*1.5,s.z+bz*1.5,ux,uz,s.w/2+2,s.l/2+2.5,235)}
  else if(s.zone==='farm'){box(s.x,s.z,ux,uz,s.w/2+6,s.l/2+6,190)}
  else if(s.zone==='zi'){box(s.x,s.z,ux,uz,s.w/2+5,s.l/2+6,235)}
  else if(s.zone==='ens'){box(s.x,s.z,ux,uz,s.w/2+16,s.l/2+22,110);box(s.x+bx*(s.l/2+6),s.z+bz*(s.l/2+6),ux,uz,s.w/2-2,4,235)}
  else{box(s.x-bx*4,s.z-bz*4,ux,uz,s.w/2+6,s.l/2+10,105);box(s.x+bx*1,s.z+bz*1,ux,uz,s.w/2+1.5,s.l/2+2,200)}}}
 /* îlots bâtis : minéraux aussi vus de très haut */if(typeof COUR!=='undefined'&&W.gv>=7)COUR.ilots(f=>{const P=f.P;for(let j=Math.max(0,Math.floor(f.z0/CS));j<=Math.min(h-1,Math.ceil(f.z1/CS));j++){const z=(j+.5)*CS+.011,I=[];for(let i=0,k=P.length-1;i<P.length;k=i++){const a=P[i],b=P[k];if((a.z>z)!==(b.z>z))I.push((b.x-a.x)*(z-a.z)/(b.z-a.z)+a.x)}I.sort((a,b)=>a-b);for(let q=0;q+1<I.length;q+=2)for(let i=Math.max(0,Math.ceil(I[q]/CS-.5));i<=Math.min(w-1,Math.floor(I[q+1]/CS-.5));i++){const k=j*w+i;if(M[k]<228)M[k]=228}}},0,1);
 yield;E.townMask(M,w,h,WD.MW,WD.MD)}

/* libère la mémoire graphique des villes (nouvelle partie, chargement) */
function freeTowns(){for(const o of SC.towns){if(o&&o.sec)for(const q of o.sec.values())for(const k in q.m)E.free(q.m[k])}SC.towns=[]}

/* ponts, viaducs et quais de la refonte */
{const _so=sceneObjs;sceneObjs=function(){const o=_so();if(W.gv>=7){if(typeof PONT!=='undefined'&&PONT.mesh)o.push({m:PONT.mesh,shadow:true,mode:0});if(typeof QUAI!=='undefined'&&QUAI.mesh)o.push({m:QUAI.mesh,shadow:true,mode:0},{m:QUAI.sol,mode:1})}return o}}
