import re,sys
from st18 import *
s=open('plan.html').read()
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]);s=s.replace(a,b)
def cut(a,b,x):
    global s
    i=s.index(a);j=s.index(b,i);s=s[:i]+x+s[j:]
from collections import Counter
TOT={1:25,2:27,3:17,4:6,5:19,6:25,7:9,8:38,9:28,10:38,11:22,13:21}
C={n:Counter(v[0] for k,v in S.items() if k.split('.')[0]==str(n)) for n in range(1,14)}
def pill(e,t=None):return f'<i class="et {e}">{t or NOM[e]}</i>'
def tb(h,L,w,k=''):
    return f'<table class="fx {k}"><colgroup>'+''.join(f'<col style="width:{x}%">' for x in w)+'</colgroup><thead><tr>'+''.join(f'<th>{x}</th>' for x in h)+'</tr></thead>'+''.join('<tr>'+''.join(f'<td>{x}</td>' for x in r)+'</tr>' for r in L)+'</table>'
def ul(*a):return '<ul>'+''.join(f'<li>{x}</li>' for x in a)+'</ul>'
def sec(t,w,*a):return f'<section class="s"><h2>{t}</h2>'+(f'<p class="w">{w}</p>' if w else '')+''.join(a)+'</section>'
s=s.replace('</style>','''.et{font-style:normal;font-weight:700;font-size:9.3pt;border-radius:8px;padding:1px 8px;white-space:nowrap;display:inline-block;color:#fff}.e1 .et{font-size:8.2pt;padding:1px 6px}.et.F{background:#3f7a4c}.et.P{background:#c9821f}.et.C{background:#3a6f9a}.et.O{background:#b5342a}.et.T{background:#6a5a9a}.et.N{background:#7b827d}.t4{table-layout:fixed;font-size:10.3pt}.t4 td:nth-child(2){width:auto}.t4 td{padding:5px 6px}.t4 small{display:block;font-size:9.6pt;line-height:1.3;margin-top:2px}.ban{background:#ece7d8;border-left:7px solid #7b827d;border-radius:8px;padding:8px 14px;margin:0 0 10px;font-size:11.2pt}.ph4{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:8px 0}.ph4 figure{margin:0}.ph4 img{width:100%;border-radius:8px;display:block}.ph4 figcaption{font-size:9.8pt;color:#5c655f;margin-top:3px}</style>''',1)
R('version 13</p><p>Mis à jour le 24 décembre 2026</p>','version 18</p><p>Mis à jour le 27 décembre 2026, 20 h 40</p>')
tf=sum(c['F'] for c in C.values());tp=sum(c['P'] for c in C.values());to=sum(c['O'] for c in C.values());tt=sum(c['T'] for c in C.values());tc=sum(c['C'] for c in C.values());tn=sum(c['N'] for c in C.values());tot=sum(TOT.values())
cut('<p class="w">Un jeu à <b>70 images','<h3>Les 13 étapes, dans l’ordre</h3>',f'<p class="w">Cette version dit où j’en suis dans le jeu refait avec Godot. Sur les {tot} lignes numérotées : <b>{tf} sont faites</b>, {tp} sont faites en partie, {tt} attendent ton essai et {tn} n’{'est' if tn<2 else 'ont'} pas {'commencée' if tn<2 else 'été commencées'}. « Fait » compte aussi ce qui est dans la V7, pas encore en ligne. Les neuf nouveautés de l’étape 12 n’ont pas de numéro, elles sont à part.</p>')
NM=['Fluidité','Cadres, zones et logo','Villes logiques','Taille des villes','Routes, pentes et ponts','Campagne et bords','Lieux uniques','Conduite','Vrais modèles','Argent et progression','L’aventure','Les nouveautés','La finition']
AV=['Chaleur à voir chez toi','Presque fini, suite en V11','Contrôles à refaire','Villes figées à l’écran, V10','Le gros morceau : V8 et V9','V9 et V10','Quartiers : V10','Presque fini','Animations : V8','Argent à régler : V11','Presque fini','En ligne','En cours']
L=[]
for i,n in enumerate(NM,1):
    c=C[i];L.append([f'<b>{i}. {n}</b>',AV[i-1],c['F'] or '',c['P'] or '',c['T'] or '',c['N'] or '']) if i!=12 else L.append([f'<b>{i}. {n}</b>',AV[i-1],'7 sur 9','2 sur 9','',''])
cut('<h3>Les 13 étapes, dans l’ordre</h3>','<h3>Comment ça arrive sur ton téléphone</h3>','<h3>Les 13 étapes, dans l’ordre</h3>'+tb(['Étape','État',pill('F'),pill('P'),pill('T','À vérifier'),pill('N')],L,[25,27,9,12,12,15],'e1'))
cut('<div class="liv"><b>La fluidité (étape 1)','<section class="s"><h2>Tes réponses','<div class="liv">En ligne aujourd’hui : la mise à jour 6. La V7 est dans ses contrôles, je te préviens dès qu’elle est installable. La V8 est commencée.</div>'+
sec('Ce qui arrive, version par version','Tout ce qui reste du plan, avec tes demandes d’aujourd’hui. Si un point te tient à cœur, je le remonte.',
'<h3>V7 : villes, cabines et monde libre</h3><p>Écrite. En contrôle, pas encore en ligne.</p>'+ul('Villes en pâtés de maisons, cours, jardins, pierre selon la région. Gare de Nice, réverbères de chaque époque.','Cabines de train, tram et bus refaites. Bus conduit d’arrêt en arrêt, avec ses portes.','Tunnels avec de vraies entrées, signaux en gare, pays voisins autour de la carte.','Monde libre et bouton Admin. Plan qui bouge au doigt, flèches vertes, boîte manuelle.','Immeubles invisibles au volant réparés.')+
'<h3>V8 : les trains et les ponts</h3><p>Commencée.</p>'+tb(['Ce que tu as demandé','Ce que je fais','État'],[
['Des rails qui se posent bien','Une entrée par voie en gare, de vrais aiguillages, croisements propres, pont ou tunnel quand deux voies se croisent. Tracé vert ou rouge, avec la raison',pill('P','Écrit en partie')],
['Des trains qui ne se rentrent pas dedans','Un seul train par morceau de voie, feux rouges, freinage. Un nombre de trains limité, expliqué par exemple « 3 sur 4 »',pill('P','Écrit en partie')],
['De vrais passages à niveau','Barrières et autos arrêtées. À partir des années 1960, pont ou passage dessous. Jamais de passage à niveau sur une ligne TGV',pill('N')],
['Des ponts sans bug, où vont les autos','Les trajets des autos traversent les ponts et les tunnels. Chaque pont contrôlé : trous, marches, autos qui flottent',pill('P','Écrit en partie')],
['Ajouter une 2e ou 3e voie','Sur la portion de ton choix, avec ponts et tunnels élargis. Deux voies passent dans un seul tunnel',pill('N')],
['Des maisons qui laissent passer les rails','Le nombre et le prix sont annoncés avant. Elles reviennent si tu annules. Les monuments sont contournés',pill('N')],
['Conduire sans gêne','La date s’arrête, la voie se dégage, et tu gagnes un peu d’argent contre ton temps',pill('N')],
['Des horaires','Premier et dernier départ, un train toutes les tant de minutes, tableau des départs, retards',pill('N')],
['Ce qui restait du plan','Portes, pantographes et bogies qui bougent, voiture du Thalys',pill('N')],
],[27,55,18],'sm'))+
sec('Ce qui arrive ensuite','',
'<h3>V9 : la carte et les routes</h3>'+ul('Carte agrandie de 10 %, avec plus de choses dedans.','121 lieux sur 260 remis à leur vraie place.','Huit familles de ponts, grands ponts de Tancarville et de Normandie.','Autoroutes à partir de 1955, ronds-points après 1970.','Routes trop raides adoucies, Alpes plus hautes.','Animaux dans les champs, piste de l’Aérotrain.')+
'<h3>V10 : les villes</h3>'+ul('Les 30 villes nouvelles dessinées une par une. Quatre planches sont faites.','Colombages à Troyes, arcades à Annecy, jardins de la Côte d’Azur.','Vraies banlieues autour de Nice, Marseille et Reims.','Quartiers de Paris avec leurs propres rues.','Voyageurs derrière les vitres des bus, portes qui s’ouvrent, volets repeints dans les quartiers bien desservis.')+
'<h3>V11 : le jeu et le confort</h3>'+ul('L’argent, réglé avec les parties automatiques.','Trois buts affichés, prévision avant de changer une ligne.','Tirer le trait d’une ligne pour la modifier.','Mode gaucher partout, eau plus belle, dernière image à l’ouverture.')+
'<h3>Après la V11</h3><p>Je reprends tout ce plan ligne par ligne, avec tes messages et l’ancienne appli. Ce qui manque ou n’est pas au niveau part dans une V12. Le nouveau jeu remplace l’ancien seulement quand il fait tout ce que l’ancien faisait.</p>')+
sec('Tout ce qui a été fait depuis le début','',
tb(['Quand','Ce qui a été fait'],[
['<b>22 au 24 décembre</b><br>L’ancien jeu','Refonte v6, nouvelle interface façon affiche de voyage, nom « Grand Départ », conduite des trains et des autos. Il s’est arrêté à la version 110.'],
['<b>26 décembre</b><br>Le choix de Godot','Le jeu chauffait, se bloquait et avait des trous dans les routes. Tu as choisi de tout refaire avec un autre moteur, Godot.'],
['<b>Nuit du 26 au 27</b><br>Le jeu complet','Toute la France, bus, trams, métro, trains, bateaux, missions, chapitres, rivaux, dépôts, 20 niveaux, garage, volant.'],
['<b>27 décembre</b><br>Mise à jour 4','10 trains et 27 bus refaits, personnages, défis, carnaval, Grand Prix, lignes TGV, fumée, bielles, sons.'],
['<b>27 décembre</b><br>Mise à jour 5','Flèches à la place du volant, zones du rouge au vert, « Aide-moi », vue qui s’incline, quartiers contents, phares la nuit, grue de chantier.'],
['<b>27 décembre</b><br>Mise à jour 6, en ligne','Toute la France redessinée, 75 vrais lieux à Paris, Lyon, Marseille et Nice, nouveau décor de rue, trois qualités d’image, conduite en penchant le téléphone, jauge d’essence.'],
['<b>27 décembre, soir</b><br>V7','Dans ses contrôles.'],
['<b>27 décembre, soir</b><br>V8','Commencée : rails, sécurité des trains, trajets des autos sur les ponts.'],
],[27,73],'sm'))+
sec('Les images de la V7 : trains et tunnels','Photos prises dans le jeu. Le petit nombre en haut est la vitesse de mon ordinateur sans carte graphique, pas celle de ton téléphone.','<div class="ph4">'+''.join(f'<figure><img src="g18_{f}.jpg"><figcaption>{t}</figcaption></figure>' for f,t in [('a1','La cabine de la Pacific'),('a2','La cabine du TGV'),('a3','Dans le bus parisien'),('a6','Un signal de 1900'),('a4','Un tunnel près de Briançon'),('a5','Un tunnel près de Nice, sous la pluie')])+'</div>')+
sec('Les images de la V7 : villes et cadres','','<div class="ph4">'+''.join(f'<figure><img src="g18_{f}.jpg"><figcaption>{t}</figcaption></figure>' for f,t in [('b1','Nancy'),('b2','Grenoble'),('b3','Briançon'),('b5','Nice, réverbère de 1950'),('b6','Le plan pour se faire guider'),('b9','Les flèches vertes et le rétroviseur'),('b7','Le monde libre'),('b8','Le bouton Admin : aller à une ville')])+'</div>')+
sec('Ce qui ne va pas encore','',
tb(['Mesure','Maintenant','But'],[
['<b>Bande claire en mer, vers la Corse</b>','Vue en photo ce soir. Correction écrite, à revoir en photo','Aucune bande'],
['<b>Gare de Nice</b>','Refaite dans la V7, pas encore vue de près dans le jeu','Vue et sans défaut'],
['<b>Arrêt brutal</b>','Arrive quand on ferme le jeu, dans mes essais','Zéro'],
['<b>Routes beaucoup trop raides</b>','25 endroits à plus de 40 %','Zéro'],
['<b>Lieux au bon endroit</b>','121 sur 260 à plus de 1,5 km, mesure du 24 décembre','Tous'],
['<b>L’argent en 1908, sans presque rien faire</b>','1,6 million à la dernière mesure, en Normal','Autour de 100 000 €'],
['<b>Prévision avant l’achat</b>','Lyon rapportait 64 % de plus que prévu','20 % d’écart au plus'],
['<b>Triangles, en voiture à Nice</b>','1,15 million, avant les villes refaites. À remesurer','Moins de 1 million'],
['<b>Villes et bâtiments</b>','Dessinés de mémoire','Comparés à de vrais plans et photos'],
['<b>Fluidité et chaleur</b>','Pas mesurables d’ici','70 images par seconde sur ton Xiaomi'],
],[34,38,28],'sm')+
'<h3>Ce que toi seul peux vérifier</h3>'+ul('La fluidité et la chaleur, avec le compteur dans les réglages.','Les sons de trains, et la conduite en penchant le téléphone.','Le logo, qui demande de réinstaller l’appli une fois.')))
# vieilles pages
cut('<section class="s"><h2>Ce qu’il reste à faire dans l’étape 1</h2>','<section class="s"><h2>Régler les problèmes à la racine</h2>','')
R('<h2>Ce qui a été fait le 23 décembre</h2>','<h2>Ce qui avait été fait le 23 décembre</h2>')
R('<th>Aujourd’hui</th><th>Objectif</th>','<th>Version 88</th><th>Objectif</th>',s.count('<th>Aujourd’hui</th><th>Objectif</th>')) if '<th>Aujourd’hui</th><th>Objectif</th>' in s else None
# colonne d'état
def tab(m):
    t=m.group(0);rows=re.findall(r'<tr><td>(\d+\.\d+)</td>',t)
    if not rows or not all(r in S for r in rows):return t
    t=t.replace('<table class="t">','<table class="t t4"><colgroup><col style="width:7%"><col style="width:41%"><col style="width:22%"><col style="width:30%"></colgroup>',1).replace('</tr></thead>','<th>Où j’en suis</th></tr></thead>',1)
    def rr(q):
        e,n=S[q.group(1)];n2='' if n in('Fait','Pas commencé') else '<small>'+re.sub(r'^Fait(\. | en )',lambda z:'' if z.group(0)=='Fait. ' else 'En ',n)+'</small>'
        return q.group(0)[:-5]+f'<td>{pill(e)}{n2}</td></tr>'
    return re.sub(r'<tr><td>(\d+\.\d+)</td>(?:(?!</tr>).)*</tr>',rr,t,flags=re.S)
s=re.sub(r'<table class="t">.*?</table>',tab,s,flags=re.S)
nb=len(re.findall('Où j’en suis</th>',s));vus=set(re.findall(r'<tr><td>(\d+\.\d+)</td>',s))
assert set(S)<=vus,set(S)-vus
m=re.search(r'<section class="s"><h2><span>12</span>.*?</h2>',s)
s=s[:m.end()]+'<div class="ban">Les neuf nouveautés sont en ligne. Sept sont faites en entier.</div>'+tb(['Nouveauté','État','Ce qui manque'],[[f'<b>{a}</b>',pill(e),x] for a,e,x in [('Carnet de voyage','F','4 régions de 6 lieux. D’autres régions viendront'),('Défis de conduite','F','12 défis'),('Premiers pas guidés','F','Fondus dans les leçons'),('Grandes vacances','F',''),('Trois sauvegardes','F',''),('Trains de légende','F','4 trains'),('Carnaval de Nice','F',''),('Grand Prix de Monaco','P','Le défi du tour du circuit reste à faire'),('Lignes TGV','P','Voie, trains et signal en cabine. Reste la clôture, les dates historiques et les gares hors des villes')]],[30,18,52],'sm')+s[m.end():]
m=re.search(r'<h3[^>]*>Les 30 villes nouvelles.*?</h3>',s);s=s[:m.end()]+f'<div class="ban" style="border-color:#3a6f9a">{pill("P")} Les 30 villes sont en ligne, mais tracées de mémoire. Je dois encore les comparer à de vrais plans et photos.</div>'+s[m.end():]
open('plan18.html','w').write(s);print(nb,tf,tp,tt,tc,to,tn,tot)
