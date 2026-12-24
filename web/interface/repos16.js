/* LAISSER LE TÉLÉPHONE SE REPOSER (1.24) : en pause, ou derrière un menu qui couvre l'écran, une image qui ne change pas n'est plus redessinée.
   Elle repart au premier doigt posé, dès que la caméra bouge, dès qu'une chose est construite, ou tant qu'un morceau de carte se charge. */
'use strict';
const REPOS={n:0,saute:0};
(()=>{
let sig='',calme=0,coup=0,dern=0,couv=0,cT=0;
const reveil=()=>{calme=0};REPOS.reveil=reveil;
for(const e of['pointerdown','pointermove','pointerup','wheel','keydown','touchstart','touchmove'])addEventListener(e,reveil,{capture:true,passive:true});
addEventListener('resize',reveil);document.addEventListener('visibilitychange',reveil);
/* un menu ne compte que s'il cache vraiment l'image : 85 % de l'écran au moins */
const plein=()=>{const n=performance.now();if(n-cT<250)return couv;cT=n;couv=0;for(const id of['panel','dlg','tuto']){const p=document.getElementById(id);if(!p||p.hidden)continue;const r=p.getBoundingClientRect();if(Math.max(0,Math.min(innerWidth,r.right)-Math.max(0,r.left))*Math.max(0,Math.min(innerHeight,r.bottom)-Math.max(0,r.top))>innerWidth*innerHeight*.85)couv=1}return couv};
const charge=()=>TK.dirty||TK.treesDirty||TK.townDirty||RD.needMesh||TACHES.L.size>0||(typeof DISQUE!=='undefined'&&DISQUE.occupe&&DISQUE.occupe());
REPOS.dort=dt=>{REPOS.n++;if(!playing)return false;const k=typeof C15!=='undefined'&&C15.K&&C15.K();if(!(G.paused||plein())){calme=0;return false}
 const c=E.cam,f=v=>Math.round(v*50),s=[f(c.tx),f(c.tz),f(c.ty),f(c.dist),f(c.yaw*40),f(c.pitch*40),c.fov,E.W,E.H,G.paused?f(E.snow*20):0,UI.ver,UI.tool,UI.sel?UI.sel.k+(UI.sel.o&&UI.sel.o.id):'',UI.plan?1:0,typeof ZONE!=='undefined'?(ZONE.g?Math.round(ZONE.g.x)+'g':'')+Math.round(ZONE.a*20):0,UI.selSeg?1:0,G.month,SET.quality,SET.daynight,k?[f(k.x||0),f(k.z||0),f(k.rx||0),f(k.ry||0),k.vue,f(k.vol||0)].join():''].join('|');
 if(s!==sig||charge()){sig=s;calme=0}calme+=dt;
 /* une seconde pour finir proprement, puis une image par seconde pendant dix secondes (derniers détails qui arrivent), puis plus rien */
 if(calme<1){dern=calme;return false}if(calme<11&&calme-dern>=1){dern=calme;return false}REPOS.saute++;return true}})();
/* UN RETOUR IMMÉDIAT (1.25) : la dernière image est gardée quand tu quittes le jeu ; index.html l'affiche à l'ouverture, avant tout le reste. */
(()=>{
let t=0;
const garde=()=>{const O=REPOS.O;if(!playing||!O||window.__ctxLost||performance.now()-t<800)return;t=performance.now();try{E.render(O);const g=document.getElementById('gl'),k=Math.min(1,1280/g.width),c=document.createElement('canvas');c.width=g.width*k|0;c.height=g.height*k|0;c.getContext('2d').drawImage(g,0,0,c.width,c.height);const d=c.toDataURL('image/jpeg',.8);if(d.length>8000)localStorage.setItem('gd-image',d)}catch(e){try{localStorage.removeItem('gd-image')}catch(x){}}};
REPOS.garde=garde;document.addEventListener('visibilitychange',()=>{if(document.hidden)garde()});addEventListener('pagehide',garde);
const montre=()=>{let q=null;try{q=localStorage.getItem('gd-image')}catch(e){}const d=document.getElementById('der16');if(d){d.hidden=!q;if(q)d.style.backgroundImage='url('+q+')'}return q};
/* « Continuer » : la même image reste devant jusqu'à ce que la carte soit dessinée dessous, puis s'efface */
document.getElementById('bCont').addEventListener('click',()=>{const q=REPOS.menu?null:montre();if(!q)return;const v=document.createElement('div');v.id='voile16';v.style.backgroundImage='url('+q+')';document.body.append(v);let n=0;const id=setInterval(()=>{n++;if(n>40||playing&&n>4&&TACHES.L.size===0&&DISQUE.att===0){clearInterval(id);v.style.opacity=0;setTimeout(()=>v.remove(),520)}},100)},true);
/* retour à l'accueil depuis le jeu : l'image du moment */
{const _a=H13.act.acc14;if(_a)H13.act.acc14=function(){garde();const r=_a.apply(this,arguments);montre();REPOS.menu=1;return r}}
})();
