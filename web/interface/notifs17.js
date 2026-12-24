/* NOTIFICATIONS DANS LA CLOCHE (demande du 24 décembre) : plus aucune bulle au milieu de l'écran.
   Un nombre sur la cloche ; un doigt dessus ouvre un bloc avec tout dedans. La croix efface, et ne fait que ça ; toucher le texte mène au sujet.
   Le même message répété ne prend qu'une ligne, avec son nombre. */
'use strict';
(()=>{
const N=globalThis.NOTIF={ouvert:false},cl=document.getElementById('misB'),pas=document.getElementById('misBd'),net=U14.net,maj=s=>s.charAt(0).toUpperCase()+s.slice(1);
const bloc=document.createElement('section');bloc.id='nb17';bloc.hidden=true;bloc.setAttribute('aria-label','Notifications');document.body.append(bloc);cl.setAttribute('aria-label','Notifications');
const croix='<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/></svg>';
const txt=n=>maj(net(String(n.t))),feed=()=>G.feed||[],vues=()=>feed().filter(n=>!n.off);
const groupes=()=>{const M=new Map();for(const n of vues()){const k=txt(n),g=M.get(k);if(g)g.L.push(n);else M.set(k,{k,n,L:[n]})}return[...M.values()]};
const pasLu=()=>{const S=new Set();for(const n of vues())if(!n.lu)S.add(txt(n));return S.size+(G.missions||[]).filter(m=>m.st==='offre'&&!m.lu17).length};
const pastille=()=>{const n=pasLu();pas.hidden=!n;const s=n>99?'99+':String(n);if(pas.textContent!==s)pas.textContent=s};
const couleur=n=>MSG.urgences().includes(n)||n.kind==='bad'||n.kind==='warn'?'#d9502e':n.kind==='good'||n.kind==='mission'?'#3f9a63':n.kind==='event'?'#e8912e':'#8fa39a';
const peint=()=>{const g=groupes(),y0=bloc.querySelector('.li17'),h=y0?y0.scrollTop:0;bloc.innerHTML='<header><b>Notifications</b>'+(g.length?'<button data-n="tout">Tout effacer</button>':'')+'<button data-n="ferme" class="x17" aria-label="Fermer">'+croix+'</button></header><div class="li17">'+(g.slice(0,60).map((q,i)=>'<div class="no17'+(q.L.some(n=>!n.lu)?' nv':'')+'" data-i="'+i+'"><i style="background:'+couleur(q.n)+'"></i><button class="tx17" data-n="va"><b>'+esc(q.k)+'</b><small>'+esc(q.n.date||'')+(q.L.length>1?' · '+q.L.length+' fois':'')+'</small></button><button class="x17" data-n="ote" aria-label="Effacer">'+croix+'</button></div>').join('')||'<p>Rien à signaler.</p>')+'</div>';const l=bloc.querySelector('.li17');l.scrollTop=h;N.g=g};
const lu=()=>{for(const n of feed())n.lu=1;for(const m of G.missions||[])m.lu17=1;pastille()};
N.ferme=()=>{if(!N.ouvert)return;N.ouvert=false;bloc.classList.remove('la');bloc.hidden=true;cl.classList.remove('on17');lu()};
N.ouvre=()=>{if(!playing)return;U14.ferme();N.ouvert=true;peint();bloc.hidden=false;bloc.offsetWidth;bloc.classList.add('la');cl.classList.add('on17')};
cl.onclick=e=>{e.stopPropagation();vib(6);N.ouvert?N.ferme():N.ouvre()};
bloc.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('[data-n]');if(!b)return;vib(6);const a=b.dataset.n;if(a==='ferme')return N.ferme();if(a==='tout'){for(const n of feed())n.off=1;peint();return pastille()}
 const r=b.closest('.no17'),q=N.g[+r.dataset.i];if(!q)return;if(a==='ote'){for(const n of q.L)n.off=n.ok=1;/* la ligne se replie, les autres remontent : le doigt ne tombe jamais sur la suivante */N.bloque=performance.now()+320;r.style.height=r.offsetHeight+'px';r.offsetWidth;r.classList.add('va17');setTimeout(()=>{if(N.ouvert)peint();pastille()},220);return}
 if(performance.now()<(N.bloque||0))return;N.ferme();MSG.ouvre(q.n)});
/* toucher la carte ou un autre bouton referme le bloc */document.addEventListener('pointerdown',e=>{if(N.ouvert&&!bloc.contains(e.target)&&!cl.contains(e.target))N.ferme()},true);
for(const t of['pointerdown','touchstart','wheel'])bloc.addEventListener(t,e=>e.stopPropagation(),{passive:true});
MSG.arrive=n=>{if(N.ouvert)peint();pastille();cl.classList.remove('so17');cl.offsetWidth;cl.classList.add('so17')};
{const _h=hud;hud=function(){_h.apply(this,arguments);pastille();if(N.ouvert&&(UI.panelFn||!playing))N.ferme()}}
/* lu et effacé suivent la partie */{const _s=ser;ser=function(){const r=_s.apply(this,arguments);const F=(G.feed||[]).slice(0,300);(r.G.feed||[]).forEach((o,i)=>{const n=F[i];if(n&&n.off)o.off=1;if(n&&n.lu)o.lu=1});return r}}
{const _r=restore;restore=function(s){const r=_r.apply(this,arguments);if(s&&s.G&&Array.isArray(s.G.feed)&&!s.G.feed.some(n=>n.lu||n.off))for(const n of G.feed||[])n.lu=1;return r}}
const st=document.createElement('style');st.textContent=`
#gd#gd#gd #nb17{position:fixed!important;z-index:20!important;right:calc(var(--sr) + 10px)!important;top:calc(var(--st) + 54px)!important;width:min(340px,calc(100vw - 90px))!important;max-height:calc(100vh - var(--st) - var(--sb) - 66px)!important;display:flex!important;flex-direction:column!important;box-sizing:border-box!important;background:#fbf7ec!important;color:#1c2a21!important;border:2px solid #14251f!important;border-radius:18px!important;box-shadow:0 8px 26px rgba(10,20,16,.4)!important;overflow:hidden!important;transform-origin:88% 0!important;transform:scale(.6)!important;opacity:0!important;transition:transform .18s cubic-bezier(.3,1.5,.6,1),opacity .12s!important}
#gd#gd#gd #nb17.la{transform:none!important;opacity:1!important}#gd#gd#gd #nb17[hidden],#gd#gd#gd body:not(.play) #nb17,#gd#gd#gd body.cond15 #nb17,#gd#gd#gd body.photo #nb17{display:none!important}
#gd#gd#gd #nb17 header{display:flex!important;align-items:center!important;gap:6px!important;padding:6px 6px 6px 14px!important;background:#1f3b34!important;color:#fbf7ec!important}#gd#gd#gd #nb17 header>b{flex:1!important;font:700 calc(15px*var(--tx,1)) 'Fira Sans',sans-serif!important}
#gd#gd#gd #nb17 header button{height:36px!important;padding:0 11px!important;border:0!important;border-radius:11px!important;background:rgba(255,255,255,.13)!important;color:inherit!important;font:600 calc(12.5px*var(--tx,1)) 'Fira Sans',sans-serif!important}
#gd#gd#gd #nb17 .li17{flex:1 1 auto!important;min-height:0!important;overflow-y:auto!important;overscroll-behavior:contain!important;padding:6px!important;touch-action:pan-y!important}
#gd#gd#gd #nb17 .no17{display:flex!important;align-items:center!important;gap:9px!important;padding:0 0 0 10px!important;margin:0 0 5px!important;border-radius:13px!important;background:#f0e9d6!important;overflow:hidden!important;transition:height .2s,margin .2s,opacity .15s,transform .2s!important}#gd#gd#gd #nb17 .no17.nv{background:#fff!important;box-shadow:inset 0 0 0 1.5px #e2b04a!important}
#gd#gd#gd #nb17 .no17.va17{height:0!important;margin:0!important;opacity:0!important;transform:translateX(40px)!important}
#gd#gd#gd #nb17 .no17>i{flex:none!important;width:11px!important;height:11px!important;border-radius:50%!important}
#gd#gd#gd #nb17 .tx17{flex:1 1 0!important;min-width:0!important;padding:8px 0!important;border:0!important;background:none!important;text-align:left!important;color:inherit!important}#gd#gd#gd #nb17 .tx17 b{display:block!important;font:600 calc(13px*var(--tx,1))/1.3 'Fira Sans',sans-serif!important}#gd#gd#gd #nb17 .tx17 small{display:block!important;font:400 calc(12px*var(--tx,1))/1.35 'Fira Sans',sans-serif!important;color:#6b6552!important}
#gd#gd#gd #nb17 .x17{flex:none!important;width:44px!important;height:44px!important;padding:0!important;display:grid!important;place-items:center!important;border:0!important;color:#7a4a3a!important;background:none!important}#gd#gd#gd #nb17 header .x17{width:38px!important;height:36px!important;color:#fbf7ec!important;background:rgba(255,255,255,.13)!important}
#gd#gd#gd #nb17 p{margin:0!important;padding:16px!important;text-align:center!important;font:400 calc(13px*var(--tx,1)) 'Fira Sans',sans-serif!important}
#gd#gd#gd #chipR #misBd.badge{top:-3px!important;right:-3px!important;min-width:18px!important;width:auto!important;height:18px!important;padding:0 4px!important;box-sizing:border-box!important;border-radius:9px!important;display:grid!important;place-items:center!important;background:#d9502e!important;color:#fff!important;font:700 11px/1 'Fira Sans',sans-serif!important}#gd#gd#gd #chipR #misBd.badge[hidden]{display:none!important}
#gd#gd#gd #misB.on17{background:#e2b04a!important;color:#1c2a21!important;border-radius:10px!important}#gd#gd#gd #misB.so17 svg{animation:so17 .5s ease-out!important;transform-origin:50% 10%!important}@keyframes so17{20%{transform:rotate(16deg)}45%{transform:rotate(-13deg)}70%{transform:rotate(7deg)}}
#gd#gd#gd #toasts{pointer-events:none!important}#gd#gd#gd .toast{pointer-events:none!important}`;document.head.append(st);
})();
