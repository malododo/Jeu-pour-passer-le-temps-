/* FACES INVISIBLES (1.20) : pour chaque train, wagon, bus, métro et bateau, la liste des triangles qu'on peut voir, calculée à l'avance
   en regardant le modèle de 90 côtés (outils/visibles.c). Les autres, cachés dans la caisse ou sous une autre pièce, ne sont plus dessinés. */
'use strict';
(()=>{
const L=globalThis.VISIBLES||{};
const somme=I=>{let h=I.length;for(let i=0;i<I.length;i+=7)h=(h*31+I[i])%1000003;return h};
const VU16=globalThis.VU16={hors:[],somme,filtre(k,g){if(!g||!g.i||!g.i.length||window.__SANSVU)return g;E.plein(g);const q=L[k];if(!q||q[0]!==g.i.length/3||q[1]!==somme(g.i)){VU16.hors.push(k);return g}
 const b=atob(q[2]),I=g.i,J=[],T=new Int32Array(g.p.length/3).fill(-1),p=[],n=[],c=[];const s=v=>{let j=T[v];if(j<0){j=T[v]=p.length/3;p.push(g.p[v*3],g.p[v*3+1],g.p[v*3+2]);n.push(g.n[v*3],g.n[v*3+1],g.n[v*3+2]);c.push(g.c[v*4],g.c[v*4+1],g.c[v*4+2],g.c[v*4+3])}return j};
 for(let t=0;t<q[0];t++)if(b.charCodeAt(t>>3)>>(t&7)&1)J.push(s(I[t*3]),s(I[t*3+1]),s(I[t*3+2]));g.p=p;g.n=n;g.c=c;g.i=J;return g}};
{const _g=vehGeo;vehGeo=function(v){return VU16.filtre('t:'+v.id,_g(v))}}
{const _g=busGeo;busGeo=function(v){return VU16.filtre('b:'+v.id,_g(v))}}
{const _g=V11.busGeo;V11.busGeo=function(v){return VU16.filtre('b:'+v.id,_g(v))}}
})();
