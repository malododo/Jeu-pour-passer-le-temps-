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

/* ---------- l'affichage ne s'arrête jamais ---------- */
/* petit journal des incidents, gardé sur le téléphone et montré dans Réglages > Image */
const noteJ=q=>{try{const J=JSON.parse(localStorage.getItem('gd-journal')||'[]');const d=J[0];if(d&&d.q===q)d.n++;else J.unshift({q,n:1});J[0].t=Date.now();localStorage.setItem('gd-journal',JSON.stringify(J.slice(0,5)))}catch(e){}};
FLU.journal=()=>{try{return JSON.parse(localStorage.getItem('gd-journal')||'[]')}catch(e){return[]}};
/* une erreur dans une image ne coûte que cette image : la suivante part quand même */
{const _l=loop;let nb=0;loop=function loop(n){try{_l(n)}catch(e){nb++;FLU.err=nb;if(nb<6||nb%300===0){console.error('image perdue',e);noteJ(String(e&&e.message||e).slice(0,90)+' '+((e&&e.stack||'').match(/[\w]+\.js:\d+/)||[''])[0])}requestAnimationFrame(loop)}}}
/* carte graphique coupée par le téléphone : on enregistre, on prévient, et le jeu revient tout seul au même endroit */
const R16='gd-reprise';
const carton=(t,b)=>{let d=document.getElementById('rep16');if(!d){d=document.createElement('div');d.id='rep16';document.body.append(d)}d.innerHTML='<div><b>'+t+'</b><span>'+b+'</span></div>';return d};
let secours=false;
FLU.secours=()=>{if(secours)return;secours=true;noteJ('Image coupée par le téléphone');let R={n:0,t:0};try{R=JSON.parse(sessionStorage.getItem(R16)||'null')||R}catch(e){}
 if(Date.now()-R.t>120000)R.n=0;R.n++;R.t=Date.now();R.jeu=playing;R.cam={tx:E.cam.tx,tz:E.cam.tz,dist:E.cam.dist,yaw:E.cam.yaw,pitch:E.cam.pitch};R.seed=W.seed;try{sessionStorage.setItem(R16,JSON.stringify(R))}catch(e){}
 const va=()=>{if(document.hidden){addEventListener('visibilitychange',va,{once:true});return}
  if(R.n>3){const d=carton('L’image s’est arrêtée','Ta partie est enregistrée.');const k=document.createElement('button');k.textContent='Reprendre';k.onclick=()=>location.reload();d.firstChild.append(k);return}
  carton('Un instant…','L’image revient, ta partie est enregistrée.');setTimeout(()=>location.reload(),700)};va()};
const cvs=document.getElementById('gl');cvs.addEventListener('webglcontextlost',()=>FLU.secours());
setInterval(()=>{try{if(E.r&&!window.__ctxLost&&E.r.getContext().isContextLost()){window.__ctxLost=true;save();FLU.secours()}}catch(e){}},1500);
/* après une coupure : la partie reprend sans repasser par l'accueil */
{let R=null;try{R=JSON.parse(sessionStorage.getItem(R16)||'null')}catch(e){}if(R&&R.jeu){const t0=Date.now(),id=setInterval(()=>{const c=document.getElementById('bCont'),n=document.getElementById('bNew');if(Date.now()-t0>60000)return clearInterval(id);if(!n||n.disabled)return;clearInterval(id);R.jeu=false;try{sessionStorage.setItem(R16,JSON.stringify(R))}catch(e){}if(c&&!c.hidden&&W.seed===R.seed){c.click();if(R.cam&&Object.values(R.cam).every(Number.isFinite))Object.assign(E.cam,R.cam)}},120)}}
})();
