/* FLUIDITÉ, réglages : trois qualités fixes, choisies par le joueur et jamais changées toutes seules ; compteur d'images ;
   habitants et petit décor animé en option. */
'use strict';
const FLU={t:[],c:null,m:0,n:0};
(function(){
/* petits modèles vivants, coupés par défaut */
const vie=()=>!!SET.vie;FLU.vie=vie;
{const _p=pedMats;pedMats=function(dt){if(!vie()){if(MOD.ped&&MOD.ped.ic){E.inst(MOD.ped,1);E.flush(MOD.ped)}return}return _p.apply(this,arguments)};pedMats.dirty=true}
/* compteur : moyenne sur une seconde, image la plus lente, blocages de plus de 50 ms depuis l'ouverture */
const boite=()=>{let b=document.getElementById('cpt16');if(!b){b=document.createElement('div');b.id='cpt16';document.body.append(b)}return b};
let av=0,d=[],bl=0,mn=999,t0=0;
FLU.raz=()=>{bl=0;mn=999;d=[];av=0;t0=performance.now()};
const tour=n=>{if(SET.cpt){if(av){const e=n-av;if(e<1500){d.push(e);if(e>50&&n-t0>4000)bl++}}av=n;let s=0;for(const x of d)s+=x;if(s>=1000){const f=Math.round(d.length*1000/s),mx=Math.round(Math.max(...d));if(n-t0>4000)mn=Math.min(mn,f);const b=boite();b.hidden=false;b.innerHTML='<b>'+f+'</b> images/s, minimum '+(mn<999?mn:'…')+'<br>plus lente '+mx+' ms, blocages '+bl;d=[]}}else{av=0;const b=document.getElementById('cpt16');if(b)b.hidden=true}requestAnimationFrame(tour)};
requestAnimationFrame(tour);
/* mise à jour d'un cadre ouvert : on ne remplace que ce qui a changé (texte, attributs), sans tout refaire */
const memes=(a,b)=>a.nodeType===b.nodeType&&a.nodeName===b.nodeName&&(a.id||'')===(b.id||'');
const fondre=(a,b)=>{if(a.nodeType===3){if(a.data!==b.data)a.data=b.data;return}if(a.nodeType!==1)return;for(const x of[...a.attributes])if(!b.hasAttribute(x.name))a.removeAttribute(x.name);for(const x of b.attributes)if(a.getAttribute(x.name)!==x.value)a.setAttribute(x.name,x.value);if(a.nodeName==='INPUT'){if(document.activeElement!==a&&a.value!==b.value)a.value=b.value;return}enfants(a,b)};
const enfants=(a,b)=>{const A=[...a.childNodes],B=[...b.childNodes];for(let i=0;i<B.length;i++){const x=A[i],y=B[i];if(!x)a.append(y);else if(memes(x,y))fondre(x,y);else x.replaceWith(y)}for(let i=B.length;i<A.length;i++)A[i].remove()};
FLU.fondre=(P,h)=>{const t=document.createElement('template');t.innerHTML=h;enfants(P,t.content)};
})();
