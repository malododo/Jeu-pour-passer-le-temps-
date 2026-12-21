/* ---------- Gestion : tableau de bord des lignes, ajout en un geste, alertes du conseiller ---------- */
function lineVehs(l){return(l.bus?G.buses:G.trains).filter(t=>t.line===l.id)}
function lineStat(l){const vs=lineVehs(l);let py=0,ply=0,stuck=0;for(const t of vs){py+=t.py||0;ply+=t.ply||0;if(t.st==='nopath')stuck++}
 const lvl=!vs.length?'empty':stuck?'stuck':(ply||py)<0?'loss':'ok';return{vs,py,ply,stuck,lvl}}
const LSTAT={empty:['⚠','Aucun véhicule','#e0a020'],stuck:['⛔','Véhicule bloqué','#d6452b'],loss:['▼','En déficit','#d6452b'],ok:['▲','Rentable','#2e9e5b']};
function lineBadge(s){const b=LSTAT[s.lvl];return'<span class="lbadge" style="color:'+b[2]+'">'+b[0]+' '+b[1]+'</span>'}
/* achète le même véhicule (ou le même train) que le premier de la ligne */
function cloneVeh(l){const vs=lineVehs(l);if(!vs.length){startComp(l);return}const v=vs[vs.length-1];let r;
 if(l.bus){const id=RVEHI[v.v]&&RVEHI[v.v].y<=year()?v.v:renewModel(v);r=buyBus(l,id,v.liv)}else r=buyTrain(l,v.cons,v.liv);
 if(typeof r==='string')return toast(r,'bad');sfx('build');vib(10);toast(r.name+' ajouté sur '+l.name,'good');UI.ver++;checkObj();save()}

{const _lp=linesPanel;linesPanel=function(){if(UI.lpick||!G.lines.length)return _lp();
 let tp=0,tv=0;const rows=G.lines.map(l=>{const s=lineStat(l);tp+=s.py;tv+=s.vs.length;
  return'<div class="lrow"><button class="item" data-a="lopen" data-v="'+l.id+'">'+lineDot(l)+'<span><strong>'+esc(l.name)+'</strong><small>'+(l.bus?'Bus':'Train')+' · '+l.stops.length+' arrêts · '+s.vs.length+' véh.</small>'+lineBadge(s)+'</span><small class="'+(s.py>=0?'pos':'negv')+'">'+fmtk(s.py)+'</small></button>'+
   '<button class="ob plus" data-a="lplus" data-v="'+l.id+'" aria-label="Ajouter un véhicule">＋</button></div>'}).join('');
 setPanel(head('Lignes')+'<div class="kv"><span>Lignes</span><b>'+G.lines.length+'</b><span>Véhicules</span><b>'+tv+'</b><span>Résultat de l’année</span><b class="'+(tp>=0?'pos':'negv')+'">'+fmt(tp)+'</b></div>'+rows+
  '<div class="acts"><button class="btn" data-a="lnew"'+(RD.stops.size+TK.sts.size<2?' disabled':'')+'>Nouvelle ligne</button><button class="btn alt" data-a="lexp">⚡ Liaison express</button></div>')}}
{const _lp=linePanel;linePanel=function(){_lp();const l=UI.sel&&UI.sel.o;if(!l||!G.lines.includes(l))return;const s=lineStat(l),p=$('panel');
 const box=document.createElement('div');box.className='lstat';box.innerHTML=lineBadge(s)+'<div class="kv"><span>Cette année</span><b class="'+(s.py>=0?'pos':'negv')+'">'+fmt(s.py)+'</b><span>L’an dernier</span><b class="'+(s.ply>=0?'pos':'negv')+'">'+fmt(s.ply)+'</b></div>'+
  (s.vs.length?'<button class="btn" data-a="lplus" data-v="'+l.id+'">＋ Ajouter le même véhicule</button>':'');
 const sub=p.querySelector('p.sub');if(sub&&!p.querySelector('.lstat'))sub.after(box)}}

/* le conseiller : chaque mois, signale ce qui ne va pas, une seule fois par problème */
function advisor(){G.adv=G.adv||{};const A=G.adv,y=year();
 for(const s of RD.stops.values())if(s.name&&s.name.includes('undefined'))s.name=s.name.replace('undefined','Place');
 for(const l of G.lines){const s=lineStat(l),k='e'+l.id;
  if(!s.vs.length){A[k]=(A[k]||0)+1;if(A[k]===3)notify(l.name+' n’a aucun véhicule : ajoute un bus ou un train pour qu’elle rapporte.','bad',anyStop(l.stops[0])||null,'line:'+l.id)}else A[k]=0;
  for(const t of s.vs)if(t.st==='nopath'&&!A['n'+t.id]){A['n'+t.id]=1;notify(t.name+' est bloqué : '+(t.msg||'pas de chemin')+'. Vérifie la ligne '+l.name+'.','bad',anyStop(l.stops[0])||null,'line:'+l.id)}else if(t.st!=='nopath')A['n'+t.id]=0;
  if(G.month%12===1&&s.ply<0&&s.vs.length&&A['d'+l.id]!==y){A['d'+l.id]=y;notify(l.name+' a perdu '+fmt(-s.ply)+' l’an dernier. Essaie moins de véhicules, des arrêts plus fréquentés ou un véhicule plus récent.','bad',anyStop(l.stops[0])||null,'line:'+l.id)}}}
{const _mt=monthTick;monthTick=function(){_mt.apply(this,arguments);try{advisor()}catch(e){console.error(e)}}}

/* ---------- Nouveautés : affichées une fois après une mise à jour ---------- */
const NEWS_V=28;
function showNews(){const d=$('dlg');const old=G.gv&&G.gv<4;
 d.innerHTML='<div class="news"><h2>Quoi de neuf ?</h2><ul>'+
  '<li><b>Ⓜ Le métro</b> : à Paris dès 1900 (puis dans les grandes villes dès 1975), des stations souterraines avec leurs bouches de métro et des noms réels (Châtelet, Bastille, Opéra…). Chaque station dessert 400 m alentour ; des rames de 500 voyageurs.</li>'+
  '<li><b>🏙 De vrais quartiers</b> : centre ancien avec vitrines, rues commerçantes, zone d’activités avec ses rues, cités de grands ensembles (dès 1958) sur pelouses arborées, pavillons. Stations-service, centres commerciaux et jardins publics reliés aux rues.</li>'+
  '<li><b>🏰 Chaque ville a ses monuments</b> : flèches de Chartres, flèche de fonte de Rouen, cathédrales de Reims, Amiens, Laon, Beauvais, Palais des Papes, Gros-Horloge, Negresco, Carlton, Bastille de Grenoble, Palais de l’Isle, Saint-Joseph du Havre, châteaux royaux, forts de Vauban, maison de Monet… Églises savoyardes à bulbe, campaniles provençaux et baroque niçois dans les villages.</li>'+
  '<li><b>⛰ Montagnes habitées</b> : sommets enneigés, roche sur les pentes, forêts de sapins, hameaux de chalets, granges d’alpage, télésièges et pistes autour des stations de ski ; le relief continue au-delà du bord de la carte.</li>'+
  '<li><b>👥 Vraies populations</b> (Paris 2,7 millions en 1900, Nice 105 000…), <b>arrêts aux vrais noms</b> (Châtelet, Bastille, Masséna, Rue Victor-Hugo…), <b>types de lignes</b> (urbaine, TER, grandes lignes, touristique) avec leur tarif, correspondances, et panneau de ville qui montre les quartiers sans arrêt.</li>'+
  '<li><b>🗺 Une carte 2,25 fois plus grande</b> (nouvelle partie) : l’Île-de-France, la <b>Côte d’Azur</b> (Nice, Cannes, Menton, Saint-Tropez : plages, criques rocheuses, promenades bordées de palmiers, villas), les <b>Alpes</b> (Grenoble, Chamonix, Annecy : vallées, roche, neiges éternelles, chalets savoyards, tunnels et viaducs) et la <b>Provence</b> (Avignon, Aix, Arles : lavande, vignes, oliviers). Forêts denses par essence, avec clairières.</li>'+
  '<li><b>🚶 Voyageurs réalistes</b> : un arrêt de bus ne dessert qu’environ 100 m à pied autour de lui (il en faut beaucoup en ville), une gare un peu plus. Plus il y a de destinations utiles sur le réseau (correspondances comprises) et de passages, plus les gens prennent tes lignes. Une ville ne grandit que si ses habitants sont vraiment desservis.</li>'+
  '<li><b>❓ Pourquoi ce résultat</b> dans chaque ligne : habitants à pied, destinations, un passage toutes les X min, temps de trajet et conseils.</li>'+
  '<li><b>💶 Comptes détaillés</b> (menu de la compagnie) : salaires, énergie, entretien des véhicules, des voies, des gares, achats, constructions, et si les billets paient les frais.</li>'+
  '<li><b>🗣 Demandes des habitants</b> : quartiers mal desservis, usagers qui réclament plus de passages, offices du tourisme qui veulent un train direct.</li>'+
  '<li><b>🐛 Bus bloqués corrigés</b> : une gare ne coupe plus une route principale ni une rue où passe un bus.</li>'+
  '<li><b>📊 Gérer ses lignes</b> : remplissage et destinations des voyageurs, conseils pour ajouter ou retirer des véhicules, gares et arrêts agrandissables, alertes de saturation, carte de desserte en couleurs quand on pose un arrêt ou une gare, lignes en aller-retour (ou en boucle).</li>'+
  '<li><b>🚆 Trains réversibles</b> : les trains modernes ont une motrice à chaque bout.</li>'+
  '<li><b>🛣 Routes refaites</b> : le sol ne perce plus la chaussée, ponts au niveau des quais, carrefours arrondis, ponts vers l’île de la Cité, allées vers les monuments, arrêts jamais dans un carrefour.</li>'+
  '<li><b>⛲ Places, marchés et rues piétonnes</b> : places pavées aux carrefours du centre avec marché, terrasses de café, fontaines animées et statues ; rues piétonnes fleuries (dès 1975), parkings (dès 1955), aires de jeux, basket et tennis.</li>'+
  '<li><b>🧹 Villes plus propres</b> : plus aucun bâtiment sur une rue ou un monument, cathédrales dégagées sur leur parvis, routes sans encoches dans les virages avec accotements et lignes de rive, jardins sans fleurs perdues dans les champs, et moins de mémoire utilisée.</li>'+
  '<li><b>🛠 Grande refonte</b> : fin des falaises dans Paris et au bout des rivières, carrefours entièrement redessinés (trottoirs raccordés, bordures, passages piétons), plus aucun arbre sur la route, Notre-Dame posée sur l’île.</li>'+
  '<li><b>🌳 Villes vivantes</b> : parcs aménagés (allées, fontaine, fleurs, kiosque, bassin), feux tricolores, panneaux stop, bancs, colonnes Morris, voitures garées, piétons, péniches et voiliers, vols d’oiseaux, stations-service et centres commerciaux.</li>'+
  '<li><b>🏘 Des villes qui ont chacune leur caractère</b> : couleurs de toits et d’enduits propres à chaque ville, zones d’usines et d’entrepôts, faubourgs de Paris, squares, cimetières, stades, jardins ouvriers, ports de pêche et plages (dès 1920) sur la côte.</li>'+
  '<li><b>🚉 Gares terminus</b> (cul-de-sac) : option « Terminus » dans l’outil Gare ; les grandes gares de Paris le sont d’office. Les trains y font demi-tour.</li>'+
  '<li><b>Règles réalistes</b> : une gare donne toujours sur une rue (le parvis se tourne vers elle, la route d’accès est construite) ; en ville et au village, aucune rue ne traverse les rails (passages à niveau seulement en campagne).</li>'+
  '<li><b>🚦 Signalisation</b> : sémaphores puis feux lumineux dès 1950, panneaux de vitesse.</li>'+
  '<li><b>🏛 Subventions de l’État</b> chaque mois pour les villes desservies, prime au raccordement, 25 % du prix des voies remboursé ; voyageurs = travailleurs + touristes (monuments, côte l’été, Paris).</li>'+
  '<li><b>Plus fluide</b> : construire une voie ou une ligne ne gèle plus le jeu.</li>'+
  '<li><b>🔁 Pôles d’échanges</b> : un arrêt de bus près du parvis d’une gare desservie = +20 % de voyageurs et de recettes.</li>'+
  '<li><b>🚏 Arrêts selon l’époque</b> : poteau et banc, abri en bois, puis abribus vitré.</li>'+
  '<li><b>Lignes</b> : tire le bout « T » d’une ligne pour la prolonger ou la raccourcir.</li>'+
  '<li><b>⚡ Express</b> (bus, train et fret) : touche deux villes, ou une industrie et son client. Le jeu pose les arrêts ou les gares, la route ou la voie, crée la ligne et achète le véhicule.</li>'+
  '<li><b>↶ Annuler</b> : ta dernière construction est remboursée pendant 20 secondes.</li>'+
  '<li><b>Lignes</b> : bilan de chaque ligne, bouton ＋ pour ajouter le même véhicule, et un conseiller qui te prévient.</li>'+
  '<li><b>Dépôts</b> de bus et de trains : −25 % d’entretien. <b>Tramways</b> dès 1890.</li>'+
  '<li><b>Un vrai Paris</b> avec la Seine, l’île de la Cité, l’Étoile et la tour Eiffel.</li>'+
  '<li>Jeu bien plus fluide, nouveau sol, ponts en pierre, voyageurs aux arrêts.</li></ul>'+
  (old?'<p class="sub">Ta partie garde sa carte. Lance une <b>nouvelle partie</b> pour découvrir le nouveau Paris.</p>':'')+
  '<div class="acts"><button class="btn" id="newsOk">C’est parti</button></div></div>';
 d.hidden=false;$('newsOk').onclick=()=>{d.hidden=true;d.innerHTML=''};SET.seenV=NEWS_V;saveSet()}
{const _st=start;start=function(){const r=_st.apply(this,arguments);try{if(SET.seenV!==NEWS_V&&SET.tuto)setTimeout(showNews,900)}catch(e){}return r}}
