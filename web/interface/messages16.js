/* MESSAGES (2.20 à 2.23) : ils s'empilent, trois au plus, les autres attendent leur tour ; on a le temps de les lire ; un journal trié ;
   un tableau de bord où une pastille rouge mène au problème. */
'use strict';
const MSG={file:[],vus:[]};
(()=>{
const T=document.getElementById('toasts'),net=U14.net,A=H13.act,nb=n=>Math.round(n).toLocaleString('fr-FR'),maj=s=>s.charAt(0).toUpperCase()+s.slice(1),B=document.body;
/* le temps de lire : 6 secondes au moins, puis 70 millièmes par lettre au-delà de 70 */
const duree=t=>6000+Math.max(0,t.length-70)*70;
const place=()=>B.classList.contains('gr14')?1:3;
const croix='<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
const ote=m=>{if(m.fin)return;m.fin=1;MSG.vus=MSG.vus.filter(x=>x!==m);m.e.classList.add('va');setTimeout(()=>{m.e.remove();suite()},180)};
const montre=m=>{const e=m.e=document.createElement('button');e.className='toast'+(m.k?' '+m.k:'')+(m.imp?' imp':'');e.innerHTML='<span>'+esc(m.t)+'</span>'+(m.imp?croix:'');e.onclick=()=>{ote(m);if(m.imp&&m.n)ouvre(m.n)};T.appendChild(e);m.reste=duree(m.t);MSG.vus.push(m)};
const suite=()=>{while(MSG.file.length&&MSG.vus.length<place()){/* un cadre plein écran ouvert : seules les réponses à tes gestes passent, les nouvelles attendent */const i=B.classList.contains('gr14')?MSG.file.findIndex(m=>!m.n):0;if(i<0)return;montre(MSG.file.splice(i,1)[0])}};
MSG.dit=(t,k,o={})=>{t=maj(net(String(t==null?'':t)));if(!t)return;const v=[...MSG.vus,...MSG.file].find(m=>m.t===t);if(v){v.reste=duree(t);return}/* une réponse à un geste remplace la précédente du même genre : elle ne s'empile pas */if(!o.n){const d=MSG.vus.find(m=>!m.n&&m.k==='bad'&&k==='bad');if(d)ote(d)}MSG.file.push({t,k:k||'',...o});if(MSG.file.length>40)MSG.file.splice(0,MSG.file.length-40);suite()};
/* le temps ne passe que si le joueur regarde */setInterval(()=>{if(document.hidden)return;for(const m of[...MSG.vus])if(!m.imp&&(m.reste-=250)<=0)ote(m);suite()},250);
toast=(t,k)=>MSG.dit(t,k);
showFeed=n=>{if(!playing)return;if(typeof n==='string')return notify(net(n),'info');const u=urgence(n);MSG.dit(n.t,n.kind==='bad'||u?'bad':n.kind==='good'?'good':'',{n,imp:u||n.kind==='bad'})};
/* ---------- journal ---------- */
/* urgence : un problème qu'on peut régler ; elle reste en haut tant qu'il dure */
const ligne=n=>typeof n.act==='string'&&n.act.startsWith('line:')?G.lines.find(l=>l.id===+n.act.slice(5)):null;
const gare=n=>n.at?[...TK.sts.values(),...RD.stops.values()].find(s=>Math.abs(s.x-n.at.x)<2&&Math.abs(s.z-n.at.z)<2):null;
const urgence=n=>{if(n.ok||!(n.kind==='warn'||n.kind==='bad'))return false;const m=n.m==null?G.month:n.m;if(typeof n.act==='string'&&n.act.startsWith('line:')){const l=ligne(n);if(!l)return false;return lineAdvice(l).k==='bad'||/sans véhicule|bloqu/i.test(n.t)&&lineStat(l).lvl!=='ok'}if(/satur/i.test(n.t)){const s=gare(n);return!!s&&stSat(s)>.6}return G.month-m<3};
const genre=n=>n.kind==='mission'||n.kind==='event'||n.act==='journal'?'hi':typeof n.act==='string'&&n.act.startsWith('line:')||/^(Bus|Ligne|Train|Métro|Tram|Bateau)\b|véhicule|arrêt|gare/i.test(n.t)?'li':n.at||/ville|habitant|quartier|subvention/i.test(n.t)?'vi':'hi';
const NG={ur:'Urgences',li:'Lignes',vi:'Villes',hi:'Histoire'};
{const _n=notify;notify=function(t,kind,at,act){const r=_n(net(t),kind,at,act);if(G.feed&&G.feed[0]&&G.feed[0].m==null)G.feed[0].m=G.month;return r}}
const ouvre=n=>{if(n.kind==='mission')return openPanel(U14.missions);if(n.act==='journal'){U14.ferme();return showJournal()}const l=ligne(n);if(l){UI.sel={k:'line',o:l};return openPanel(linePanel)}const s=gare(n);if(s){camGo(s.x,s.z,Math.min(E.cam.dist,600));return select({k:s.bus?'stop':'st',o:s})}if(n.at){U14.ferme();camGo(n.at.x,n.at.z,Math.min(E.cam.dist,900))}};
MSG.ouvre=ouvre;MSG.urgences=()=>(G.feed||[]).filter(urgence);
A.jg16=b=>{UI.jg16=b.dataset.v;UI.jn16=40;UI.haut14=1;openPanel(U14.messages)};A.jp16=()=>{UI.jn16=(UI.jn16||40)+60;openPanel(U14.messages)};
A.msg14=b=>{const n=(G.feed||[])[+b.dataset.v];if(n)ouvre(n)};A.jk16=b=>{const n=(G.feed||[])[+b.dataset.v];if(n)n.ok=1;UI.lastHtml='';openPanel(U14.messages)};
const col=n=>urgence(n)?'#c4431f':n.kind==='good'||n.kind==='mission'?'#3f8f5b':n.kind==='event'?'#e8703a':'#b9b09a';
U14.messages=()=>{/* le journal ouvert : inutile de répéter les nouvelles à côté */MSG.file=MSG.file.filter(m=>!m.n);for(const m of[...MSG.vus])if(m.n)ote(m);const F=G.feed||[],g=UI.jg16||'to';UI.lu14=F[0];const U=F.map((n,i)=>[n,i]).filter(q=>urgence(q[0])),L=F.map((n,i)=>[n,i]).filter(q=>!urgence(q[0])&&(g==='to'||genre(q[0])===g)),N=UI.jn16||40;
 const li=([n,i])=>'<div class="jl16"><button class="pt14" data-h13="msg14" data-v="'+i+'"><i style="background:'+col(n)+'"></i><div><b>'+esc(maj(net(n.t)))+'</b><small>'+n.date+'</small></div></button>'+(urgence(n)?'<button class="b14 k2 p" data-h13="jk16" data-v="'+i+'">Vu</button>':'')+'</div>';
 let c='<div class="sg14 w">'+[['to','Tout'],['li','Lignes'],['vi','Villes'],['hi','Histoire']].map(([k,t])=>'<button data-h13="jg16" data-v="'+k+'" class="'+(k===g?'on':'')+'">'+t+'</button>').join('')+'</div>';
 if(U.length)c+='<div class="ur16"><div class="ti14">À régler</div>'+U.map(li).join('')+'</div>';let an='';for(const q of L.slice(0,N)){const a=String(q[0].date||'').slice(-4);if(a!==an){an=a;c+='<div class="ti14">'+a+'</div>'}c+=li(q)}
 if(L.length>N)c+='<div class="bs14"><button class="b14 k2" data-h13="jp16">Plus anciens</button></div>';if(!L.length&&!U.length)c+='<p class="no14">Les nouvelles de ta compagnie arriveront ici.</p>';
 setPanel(U14.tete('Messages',U.length?U.length+' à régler':F.length?'':'Rien pour l’instant')+'<div class="c14">'+c+'</div>')};
/* le journal suit la partie : 300 messages au plus */
{const _s=ser;ser=function(){const r=_s.apply(this,arguments);r.G.feed=(G.feed||[]).slice(0,300).map(n=>{const o={t:n.t,kind:n.kind,date:n.date,m:n.m};if(n.act)o.act=n.act;if(n.at)o.at={x:Math.round(n.at.x*10)/10,z:Math.round(n.at.z*10)/10};if(n.ok)o.ok=1;return o});return r}}
{const _r=restore;restore=function(s){const r=_r.apply(this,arguments);if(s&&s.G&&Array.isArray(s.G.feed)){G.feed=s.G.feed;UI.lu14=G.feed[0]}return r}}
/* ---------- tableau de bord ---------- */
const probl=()=>{const P={ar:[],li:[],ve:[],vo:[],ga:[]};if(G.money<0)P.ar.push(['Caisse vide : '+fmt(G.money),()=>{UI.ctab='fin';openPanel(menuPanel)}]);
 for(const l of G.lines){const a=lineAdvice(l),s=lineStat(l);if(s.lvl==='stuck'||a.k==='bad')P.li.push([l.name+' : '+(s.lvl==='stuck'?'bloquée':!lineVehs(l).length?'sans véhicule':'saturée'),()=>{UI.sel={k:'line',o:l};openPanel(linePanel)}])}
 for(const t of[...G.trains,...G.buses])if(worn(t))P.ve.push([vehName(t)+' : trop vieux',()=>select({k:'veh',o:t})]);
 for(const s of[...TK.sts.values(),...RD.stops.values()])if(!s.own&&stSat(s)>.8)P.ga.push([s.name+' : saturé'+(s.bus?'':'e'),()=>{camGo(s.x,s.z,500);select({k:s.bus?'stop':'st',o:s})}]);return P};
A.tb16=b=>{const k=b.dataset.v;({ar:()=>{UI.ctab='fin';openPanel(menuPanel)},li:()=>{setTool('lines');openPanel(linesPanel)},ve:()=>openPanel(vehPanel),vo:()=>{UI.ctab='stats';openPanel(menuPanel)},ga:()=>openPanel(U14.gares)})[k]()};
A.tp16=b=>{const P=probl()[b.dataset.v];if(P&&P[0])P[0][1]()};
U14.gares=()=>{const L=[...TK.sts.values(),...RD.stops.values()].filter(s=>!s.own).sort((a,b)=>stSat(b)-stSat(a)).slice(0,60);setPanel(U14.tete('Gares et arrêts',L.length?TK.sts.size+' gare'+(TK.sts.size>1?'s':'')+', '+(RD.stops.size)+' arrêt'+(RD.stops.size>1?'s':''):'Aucun pour l’instant')+'<div class="c14">'+(L.map(s=>'<button class="rg14" data-h13="ga16" data-v="'+s.id+'"><div><b>'+esc(s.name)+'</b><small>'+nb(s.cargo&&s.cargo.pax||0)+' en attente</small></div><em class="'+(stSat(s)>.8?'ne':'')+'">'+Math.round(Math.min(9.99,stSat(s))*100)+' %</em></button>').join('')||'<p class="no14">Pose un arrêt ou une gare depuis Construire.</p>')+'</div>')};
A.ga16=b=>{const s=anyStop(+b.dataset.v);if(s){camGo(s.x,s.z,Math.min(E.cam.dist,600));select({k:s.bus?'stop':'st',o:s})}};
U14.tableau=()=>{const y=G.yr||{},r=(y.inc||0)-(y.cost||0),P=probl(),V=[...G.trains,...G.buses],ns=typeof netStats==='function'?netStats():{pax:0},S=G.lines.map(l=>H13.satis(l).s).filter(v=>v!=null&&isFinite(v)),sa=S.length?S.reduce((a,b)=>a+b,0)/S.length:null,m=G.lines.map(l=>[l,lineVehs(l).reduce((a,t)=>a+(t.py||0),0)]).sort((a,b)=>b[1]-a[1])[0],pl=(n,a)=>nb(n)+' '+a+(n>1?'s':''),sg=v=>(v>0?'+ ':v<0?'− ':'')+fmtk(Math.abs(v));
 const C=[['ar','Argent',fmtk(G.money),sg(r)+' cette année',r<0?'ne':r>0?'po':''],['li','Lignes',nb(G.lines.length),m&&m[1]?'La meilleure : '+esc(m[0].name):'Aucune recette encore',''],['ve','Véhicules',nb(V.length),pl(G.trains.length,'train')+', '+nb(G.buses.length)+' bus',''],['vo','Voyageurs',nb(ns.pax),sa==null?'par mois':'par mois, contents à '+Math.round(sa*100)+' %',''],['ga','Gares et arrêts',nb(TK.sts.size+RD.stops.size),pl(TK.sts.size,'gare')+', '+pl(RD.stops.size,'arrêt'),'']];
 UI.gr14=[640,300];setPanel(U14.tete('Tableau de bord',esc(G.co.name)+', '+MOIS[G.month%12]+' '+year())+'<div class="c14"><div class="tb16">'+C.map(([k,t,v,d,c])=>{const n=P[k].length;return'<div class="tc16 '+k+'"><button class="tm16" data-h13="tb16" data-v="'+k+'"><small>'+t+'</small><b>'+v+'</b><span class="'+c+'">'+d+'</span></button>'+(n?'<button class="tr16" data-h13="tp16" data-v="'+k+'"><i>'+n+'</i><span>'+esc(P[k][0][0])+'</span></button>':'<div class="tk16">Tout va bien</div>')+'</div>'}).join('')+'</div></div>')};
/* un geste sur l'argent, en haut à gauche, ouvre le tableau de bord */
for(const id of['money','date']){const e=document.getElementById(id);if(e){e.style.cursor='pointer';e.setAttribute('role','button');e.setAttribute('aria-label',id==='money'?'Tableau de bord':'Date');e.addEventListener('click',()=>{if(!playing)return;vib(6);const o=UI.panelFn===U14.tableau;U14.ferme();if(!o)openPanel(U14.tableau)})}}
{const _h=hud;let k=-1;hud=function(){_h.apply(this,arguments);if(G.month!==k){k=G.month;const P=probl(),n=Object.values(P).reduce((a,l)=>a+l.length,0);let b=document.getElementById('pb16');if(!b){b=document.createElement('i');b.id='pb16';const m=document.getElementById('money');m.style.position='relative';m.parentNode.insertBefore(b,m.nextSibling)}b.hidden=!n;b.textContent=n>9?'9+':n}}}
})();
