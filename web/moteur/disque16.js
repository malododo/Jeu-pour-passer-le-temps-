/* DISQUE : tout ce qui est fixe et loin de la caméra vit sur le stockage du téléphone, pas en mémoire.
   Un maillage rangé garde seulement sa taille et son emprise ; ses points reviennent quand on s'approche et repartent quand on s'éloigne.
   Un ouvrier s'occupe des lectures et des écritures, et réunit lui-même les pâtés : le jeu n'attend jamais. */
'use strict';
const DISQUE={id:0,q:new Map(),nq:0,envois:[],otes:[],veux:[],arrive:[],pl:new Set(),mo:0,moEcrit:0,lus:0,f:0,t:0,BUD:5e6,GARDE:4500,MT:0,w:null,ram:false,att:0};
(function(){
const src=`'use strict';
let db=null,ram=new Map(),att=[],mode=0;
const depart=()=>{const a=att;att=null;mode=db?1:2;postMessage({m:mode});for(const d of a)fais(d)};
try{const r=indexedDB.deleteDatabase('gd-formes');const ouvre=()=>{const o=indexedDB.open('gd-formes',1);o.onupgradeneeded=()=>o.result.createObjectStore('f');o.onsuccess=()=>{db=o.result;db.onversionchange=()=>{};depart()};o.onerror=()=>depart()};r.onsuccess=r.onerror=r.onblocked=(()=>{let f=0;return()=>{if(!f){f=1;ouvre()}}})()}catch(e){setTimeout(depart,0)}
/* pas de stockage disponible : on garde ici, le jeu marche quand même */
const ecris=L=>{for(const[id,a]of L)ram.set(id,a);if(!db)return;try{const t=db.transaction('f','readwrite',{durability:'relaxed'}),s=t.objectStore('f');for(const[id,a]of L)s.put(a,id);t.oncomplete=()=>{for(const[id]of L)ram.delete(id)};t.onerror=t.onabort=()=>{postMessage({err:String(t.error)})}}catch(e){postMessage({err:String(e)})}};
const lis=(ids,fin)=>{const R=new Map(),M=[];for(const i of ids){const a=ram.get(i);if(a)R.set(i,a);else M.push(i)}if(!M.length||!db)return fin(R);let s;try{s=db.transaction('f').objectStore('f')}catch(e){return fin(R)}let n=M.length;for(const i of M){const r=s.get(i);r.onsuccess=()=>{if(r.result)R.set(i,r.result);if(!--n)fin(R)};r.onerror=()=>{if(!--n)fin(R)}}};
const fond=m=>{let nv=0,ni=0;for(const a of m){nv+=a[0].length/3;ni+=a[3].length}const P=new Float32Array(nv*3),N=new Int8Array(nv*3),C=new Uint8Array(nv*4),I=nv<65536?new Uint16Array(ni):new Uint32Array(ni);let v=0,i=0;for(const a of m){P.set(a[0],v*3);N.set(a[1],v*3);C.set(a[2],v*4);const J=a[3];for(let k=0;k<J.length;k++)I[i+k]=J[k]+v;v+=a[0].length/3;i+=J.length}return[P,N,C,I]};
const fais=d=>{if(d.put)ecris(d.put);if(d.del){for(const i of d.del)ram.delete(i);if(db)try{const s=db.transaction('f','readwrite').objectStore('f');for(const i of d.del)s.delete(i)}catch(e){}}
if(d.get)lis(d.get,R=>{const o=[],t=[];for(const[i,a]of R){const c=ram.has(i)?a.map(x=>x.slice()):a;o.push([i,c]);for(const x of c)t.push(x.buffer)}postMessage({lu:o,dem:d.get},t)});
if(d.fond)lis(d.fond.filter(x=>typeof x==='number'),R=>{const L=[];let ok=true;for(const x of d.fond){const a=typeof x==='number'?R.get(x):x;if(a)L.push(a);else ok=false}const r=ok&&L.length?fond(L):null;postMessage({id:d.id,r},r?r.map(x=>x.buffer):[])})};
onmessage=e=>{if(att)att.push(e.data);else fais(e.data)};`;
let w=null;try{w=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})))}catch(e){}
DISQUE.w=w;for(const k of['neuf','plusNeuf','veut','suit','ote','tour'])DISQUE[k]=()=>{};if(!w)return;
const cb=new Map(),M=new Map();/* M : numéro -> maillage qui attend ses points */
w.onmessage=e=>{const d=e.data;if(d.m){DISQUE.mode=d.m;return}if(d.err){DISQUE.erreur=d.err;return}
 if(d.lu){DISQUE.att--;const vu=new Set();for(const[i,a]of d.lu){vu.add(i);const m=M.get(i);M.delete(i);if(m){if(m.dq&&m.dq.id===i)DISQUE.arrive.push([m,a]);else m.dem=0}}for(const i of d.dem)if(!vu.has(i)){const m=M.get(i);if(m){m.dem=0;M.delete(i);DISQUE.perdus=(DISQUE.perdus||0)+1}}return}
 if(d.id!==undefined){DISQUE.att--;const f=cb.get(d.id);cb.delete(d.id);if(f)f(d.r)}};
w.onerror=e=>{DISQUE.erreur=e.message};
const octets=a=>a[0].byteLength+a[1].byteLength+a[2].byteLength+a[3].byteLength;
/* range quatre tableaux (points, normales, couleurs, triangles) ; copie=true si le jeu s'en sert encore */
DISQUE.range=(a,copie)=>{const id=++DISQUE.id,o=octets(a);DISQUE.envois.push([id,copie?a.map(x=>x.slice()):a.map(x=>x.byteOffset||x.buffer.byteLength!==x.byteLength?x.slice():x)]);DISQUE.moEcrit+=o;return{id,ni:a[3].length,nv:a[0].length/3,o}};
DISQUE.ote=r=>{if(r&&r.id){DISQUE.otes.push(r.id);r.id=0}};
/* une forme rangée : la géométrie existe (emprise connue), sans points tant qu'on n'en a pas besoin */
DISQUE.forme=(rec,bs,leaf)=>{const g=E.geoVide();g.boundingSphere=bs;g.userData.leaf=leaf;return g};
DISQUE.la=m=>!!m.geo.index;
/* demande les points d'une forme (ou de celle dont elle partage les points) */
DISQUE.veut=m=>{const S=m.geo.userData.S,o=S&&S.m||m;if(o.dem||o.geo.index||!o.dq||!o.dq.id)return;if(S)S.ut=DISQUE.t;o.dem=1;M.set(o.dq.id,o);DISQUE.veux.push(o.dq.id)};
DISQUE.suit=m=>{/* a ses points en ce moment, et une copie rangée : pourra repartir */if(m.dq){const S=m.geo.userData.S;S.m=m;if(!S.ut)S.ut=DISQUE.t;DISQUE.pl.add(m)}};
/* relit les tableaux eux-mêmes (pour fabriquer les versions allégées) */
DISQUE.lis=(rec,f)=>{const id=rec&&rec.id;if(!id)return f(null);const q=++DISQUE.nq;cb.set(q,f);DISQUE.flux();DISQUE.att++;w.postMessage({fond:[id],id:q})};
/* un maillage tout neuf : dès qu'il est affiché (ou s'il ne l'est pas), sa copie part sur le stockage */
const NF=new Set();DISQUE.nf=NF;DISQUE.neuf=m=>{m.geo.userData.S.ut=DISQUE.t||0;NF.add(m)};DISQUE.plusNeuf=m=>NF.delete(m);
DISQUE.fond=(L,f)=>{const id=++DISQUE.nq;cb.set(id,f);DISQUE.flux();DISQUE.att++;w.postMessage({fond:L.map(x=>x.id?x.id:x),id})};
DISQUE.flux=()=>{if(DISQUE.envois.length){const L=DISQUE.envois;DISQUE.envois=[];const t=[];for(const[,a]of L)for(const x of a)t.push(x.buffer);w.postMessage({put:L},t)}
 if(DISQUE.otes.length){w.postMessage({del:DISQUE.otes});DISQUE.otes=[]}
 if(DISQUE.veux.length){w.postMessage({get:DISQUE.veux});DISQUE.att++;DISQUE.veux=[]}};
DISQUE.tour=f=>{DISQUE.f=f;const t=DISQUE.t=performance.now();DISQUE.flux();
 /* les points qui reviennent : jamais plus de quelques Mo par image vers la carte graphique */
 let b=window.POSE_VITE?1e12:DISQUE.BUD;while(DISQUE.arrive.length&&b>0){const[m,a]=DISQUE.arrive.shift();m.dem=0;if(!m.dq||!m.dq.id||m.geo.index||m.geo.userData.S&&m.geo.userData.S.mort)continue;E.geoMet(m.geo,a);if(m.geo.userData.S)m.geo.userData.S.ut=t;b-=octets(a);DISQUE.lus++;DISQUE.pl.add(m);if(m.omw){m.omw=0;if(typeof TRI!=='undefined')TRI.omb.h=-2}}
 /* ce qui ne sert plus depuis quelques secondes repart */
 if(f%8===0){let n=0;for(const m of NF){const P=m.P0,S=m.geo.userData.S;if(!P||P===1||P.rg||m.n<120||S.mort||S.f){NF.delete(m);continue}if(P.dem)continue;const parti=!m.geo.index.array,seul=t-S.ut>2500;if(!parti&&!seul)continue;if(n++>12)break;NF.delete(m);/* encore dans la géométrie : les mêmes tableaux partent, la géométrie est vidée */if(!parti)E.geoVide(m.geo);m.dq=DISQUE.range(P,false);m.P0={rg:1};DISQUE.suit(m)}}
 if(f%40===0){let mo=0;for(const m of DISQUE.pl){if(!m.dq||!m.dq.id||!m.geo.index){DISQUE.pl.delete(m);continue}const S=m.geo.userData.S;if(t-(S&&S.ut||0)>DISQUE.GARDE){E.geoVide(m.geo);DISQUE.pl.delete(m)}else mo+=m.dq.o}DISQUE.mo=mo}};
})();
