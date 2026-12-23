/* ATELIER : les immeubles détaillés sont fabriqués à côté, par deux ouvriers (Web Workers), pendant que le jeu continue.
   Avant, chacun bloquait l'image 50 à 900 millièmes de seconde en arrivant dans une rue. */
'use strict';
function batGeo(id,wi,v,lv,ep,an){const ty=TYPO.T[id],w=ty[4][wi],p=ty[6](v,w,((wi*7+v*3)%10)/10);p.seed=wi*11+v*5+1;if(an){p.an=an;p.mitoyen=1;if(!p.roof||p.roof.t==='gable')p.roof={...(p.roof||{}),t:'hip',lucarnes:0,pente:Math.min(.75,(p.roof&&p.roof.pente)||.6)};p.tour=0}if(ep)EPO.regler(p,ep,v,ty);let g;KIT.lite=lv;
 try{g=GEN7.bldg(p)}catch(e){KIT.lite=0;console.error('typologie',id,e);g=GEN7.bldg({w,d:9,F:[3,3],roof:{t:'gable'}})}KIT.lite=0;return{g,w:p.w,d:p.d}}
const ATELIER={W:[],q:[],cb:new Map(),n:0,pret:false};
if(typeof document!=='undefined'&&typeof Worker!=='undefined')(function(){
 const L=['moteur/engine.js','bati/style.js','bati/kit.js','bati/rond7.js','bati/gen7.js','bati/epoques7.js','bati/typo7.js','bati/atelier16.js','moteur/tri16.js'];
 const tete="self.window=self;self.document={createElement(){return{getContext(){return null},style:{}}},getElementById(){return null},body:{classList:{contains(){return false},add(){},toggle(){}}},addEventListener(){}};self.SET={style:'dessin',quality:'auto'};self.Worker=undefined;\n";
 const pied="\nonmessage=e=>{const d=e.data;let r={k:d.k};try{const o=batGeo(...d.a),P=triPack(o.g);r.w=o.w;r.d=o.d;r.L=[P,...triNiveaux(...P,d.H)]}catch(x){r.err=String(x)}const t=[];if(r.L)for(const l of r.L)if(l&&l!==-1)for(const a of l)t.push(a.buffer);postMessage(r,t)}";
 Promise.all(L.map(u=>fetch(u).then(r=>{if(!r.ok)throw u;return r.text()}))).then(S=>{const u=URL.createObjectURL(new Blob([tete,S.map(s=>s.replace(/^\s*'use strict';/m,'')).join('\n;\n'),pied],{type:'text/javascript'}));
  for(let i=0;i<2;i++){const w=new Worker(u);w.libre=true;w.onmessage=e=>{w.libre=true;const d=e.data,c=ATELIER.cb.get(d.k);ATELIER.cb.delete(d.k);if(c)c(d.err?null:d);suite()};w.onerror=e=>{console.error('atelier',e.message);ATELIER.W=ATELIER.W.filter(x=>x!==w);if(!ATELIER.W.length){ATELIER.pret=false;for(const c of ATELIER.cb.values())c(null);ATELIER.cb.clear();ATELIER.q.length=0}};ATELIER.W.push(w)}ATELIER.pret=true}).catch(e=>console.error('atelier indisponible',e));
 const suite=()=>{for(const w of ATELIER.W)if(w.libre&&ATELIER.q.length){const d=ATELIER.q.shift();w.libre=false;w.postMessage(d)}};
 ATELIER.demande=(k,a,cb)=>{if(ATELIER.cb.has(k))return;ATELIER.cb.set(k,cb);ATELIER.q.push({k,a,H:TRI.H});suite()};
})();
