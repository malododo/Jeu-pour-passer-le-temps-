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

/* ---------- Options en sélecteurs qui défilent : ‹ valeur › au lieu d'une rangée de boutons ---------- */
function spinify(root){for(const seg of root.querySelectorAll('.seg')){if(seg.dataset.sp)continue;seg.dataset.sp=1;
  const bs=[...seg.querySelectorAll('button')];if(bs.length<2)continue;const on=bs.find(b=>b.classList.contains('on'))||bs[0];
  const en=bs.filter(b=>!b.disabled);let txt=on.textContent.trim();
  // « 2 » devient « 2 voies » quand une autre option porte l'unité
  if(/^\d+$/.test(txt)){const u=bs.map(b=>b.textContent.trim().match(/^\d+\s+(.+)$/)).find(Boolean);if(u)txt+=' '+u[1]}
  const sp=document.createElement('div');sp.className='spin';
  const go=d=>{const i=en.indexOf(on);const nx=en[((i<0?0:i)+d+en.length)%en.length];if(nx&&nx!==on){vib(5);nx.click()}};
  const L=document.createElement('button'),V=document.createElement('span'),R=document.createElement('button');L.textContent='‹';R.textContent='›';V.textContent=txt;
  L.setAttribute('aria-label','Précédent');R.setAttribute('aria-label','Suivant');if(en.length<2){L.disabled=R.disabled=true}
  L.onclick=e=>{e.stopPropagation();go(-1)};R.onclick=e=>{e.stopPropagation();go(1)};V.onclick=e=>{e.stopPropagation();go(1)};
  // glisser le doigt sur le sélecteur fait défiler aussi
  let x0=null;sp.addEventListener('pointerdown',e=>{x0=e.clientX});sp.addEventListener('pointerup',e=>{if(x0!=null&&Math.abs(e.clientX-x0)>18){e.stopPropagation();go(e.clientX<x0?1:-1)}x0=null});
  const dots=document.createElement('i');dots.className='spd';dots.innerHTML=en.map(b=>'<b'+(b===on?' class="on"':'')+'></b>').join('');
  V.appendChild(dots);sp.append(L,V,R);seg.style.display='none';seg.after(sp)}
 // les deux boutons de rotation n'en font plus qu'un
 const rots=root.querySelectorAll('.ob[data-o="rot"]');if(rots.length===2&&!rots[0].parentElement.classList.contains('rotg')){const g=document.createElement('div');g.className='rotg';rots[0].before(g);g.append(rots[0],rots[1])}}
{const _o2=opts;opts=function(){_o2.apply(this,arguments);try{const d=$('opts').firstElementChild;if(d)spinify(d)}catch(e){console.error(e)}}}
