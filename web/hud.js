/* ---------- Interface B : colonne d'icônes à gauche, deux petites pastilles en haut, options sur une ligne en bas ---------- */
(function(){const $$=id=>document.getElementById(id);
 // pastilles du haut : argent + date à gauche, vitesse + alertes + réglages à droite
 const top=$$('top'),L=document.createElement('div'),R=document.createElement('div');L.id='chipL';R.id='chipR';L.className=R.className='hchip';
 L.append($$('money'),$$('date'));R.append($$('spd'),$$('misB'),$$('setB'));top.append(L,R);
 $$('misB').querySelector('svg').innerHTML='<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20h4"/>';
 // colonne des outils : un bouton retour en tête
 const sub=$$('sub'),bk=document.createElement('button');bk.className='rback';bk.setAttribute('aria-label','Retour');
 bk.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
 bk.onclick=e=>{e.stopPropagation();const b=document.querySelector('#dock button[data-d=build]');if(b)b.click()};const sp=document.createElement('i');sp.className='rsep';sub.prepend(bk,sp);
 for(const b of document.querySelectorAll('#dock button,#sub button[data-t]')){const t=b.textContent.trim();if(t)b.setAttribute('title',t)}})();
/* les notifications deviennent un petit message, plus de cartes empilées */
{const _sf=showFeed;showFeed=function(n){if(!playing)return;toast(n.t,n.kind==='bad'?'bad':n.kind==='good'?'good':'')}}
/* l'icône de l'outil en tête de la ligne d'options */
{const _o=opts;opts=function(){_o.apply(this,arguments);const o=$('opts'),d=o.firstElementChild;if(!d||!o.innerHTML.trim())return;const b=document.querySelector('#sub button[data-t="'+UI.tool+'"] svg');if(b&&!d.querySelector('.oic')){const s=b.cloneNode(true);s.classList.add('oic');d.prepend(s)}}}
