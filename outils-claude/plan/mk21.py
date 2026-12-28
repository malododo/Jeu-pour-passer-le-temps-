import json,re
from st22 import *;from collections import Counter,OrderedDict;import html
NM=['Fluidité','Cadres, zones et logo','Villes logiques','Taille des villes','Routes, pentes et ponts','Campagne et bords','Lieux uniques','Conduite','Vrais modèles','Argent et progression','L’aventure','Les nouveautés','La finition']
CO={'F':'#3f7a4c','P':'#c9821f','C':'#3a6f9a','T':'#7a5aa0','N':'#b5483a','O':'#b5483a'}
G=OrderedDict()
for k,v in S.items():G.setdefault(int(k.split('.')[0]),[]).append((k,*v))
C={n:Counter(q[1] for q in L) for n,L in G.items()};T=sum(C.values(),Counter());tot=sum(T.values());TOT=248+0
pill=lambda e:f'<i style="background:{CO[e]}">{NOM[e]}</i>'
def tb(h,L,w):return '<table><colgroup>'+''.join(f'<col style="width:{x}%">' for x in w)+'</colgroup><thead><tr>'+''.join(f'<th>{x}</th>' for x in h)+'</tr></thead>'+''.join('<tr>'+''.join(f'<td>{x}</td>' for x in r)+'</tr>' for r in L)+'</table>'
ul=lambda *a:'<ul>'+''.join(f'<li>{x}</li>' for x in a)+'</ul>'
fig=lambda f,t:f'<figure><img src="{f}"><figcaption>{t}</figcaption></figure>'
o=f'''<meta charset="utf-8"><style>@page{{size:A4;margin:15mm 14mm}}body{{font:11pt/1.42 "Fira Sans";color:#2b2a28;margin:0}}h1{{font:800 27pt "Fira Sans";color:#20486b;margin:0}}h2{{font:700 16pt "Fira Sans";color:#20486b;border-bottom:3px solid #e2a63c;padding-bottom:3px;margin:20px 0 8px;break-after:avoid}}h3{{font:700 12.5pt "Fira Sans";margin:12px 0 3px;break-after:avoid}}p{{margin:4px 0 8px}}table{{width:100%;border-collapse:collapse;margin:6px 0}}th{{background:#20486b;color:#fff;text-align:left;padding:5px 7px;font-size:10pt}}td{{padding:4px 7px;border-bottom:1px solid #e3dccb;vertical-align:top}}tr{{break-inside:avoid}}i{{font-style:normal;font-weight:700;font-size:9.5pt;color:#fff;border-radius:8px;padding:1px 8px;white-space:nowrap}}ul{{margin:4px 0;padding-left:18px}}li{{margin:2px 0}}.bar{{display:flex;height:20px;border-radius:10px;overflow:hidden;margin:8px 0 6px}}.bar b{{display:block}}.g{{display:grid;grid-template-columns:1fr 1fr;gap:8px}}figure{{margin:0;break-inside:avoid}}figure img{{width:100%;border-radius:10px;display:block}}figcaption{{font-size:10pt;color:#5d5a54;margin:2px 0 4px}}</style>
<h1>Grand Départ</h1><p><b>Plan de mise à jour, version 21.</b> 28 décembre 2026, 10 h 50. En ligne : la mise à jour 8. La 9 est en fabrication depuis 10 h 11.</p>
<h2>Où on en est</h2><p>Sur les {tot} lignes suivies du plan : <b>{T['F']} sont faites</b>, {T['C']} sont écrites et en essai, {T['P']} sont faites en partie, {T['T']} attendent ton avis. Une ligne ne passe à « fait » qu’après une photo ou une mesure.</p>
<div class="bar">{''.join(f'<b style="width:{100*T[e]/tot}%;background:{CO[e]}"></b>' for e in 'FCPTN')}</div><p>{' '.join(pill(e) for e in 'FCPT')}</p>'''
o+=tb(['Mise à jour','Ce qu’elle contient','Où elle en est'],[
['<b>8</b>','Gares au choix, ponts, passages à niveau, express qui reprend les voies','En ligne'],
['<b>9</b>','Grande carte de 48,8 km, et l’essentiel des V9, V10, V11 et V12','En fabrication, elle se met en ligne à la fin'],
['<b>9.1</b>','210 trains redessinés, tes 5 retours, voies moins raides','Écrite, essais en cours'],
['<b>10</b>','Carte 2 fois plus grande que l’ancienne, villes qui s’étendent avec les années','Commencée ce matin']],[14,54,32])
o+='<h2>Fait cette nuit, de minuit à 9 h 30</h2><p>C’est le travail de l’autre Claude, retrouvé dans les enregistrements. Tout part dans la mise à jour 9.</p>'
o+='<h3>La carte et la campagne</h3>'+ul('Carte de 48,8 km sur 33,5 km, au lieu de 32 sur 22. Montagnes rondes jusqu’à 940 m, roche et neige.','78 lieux mal placés ramenés à 31. Les parties d’avant suivent la nouvelle carte.','Herbe, blés, fleurs, 85 objets de campagne, 17 espèces d’arbres selon la région.','8 194 maisons au bord des routes : sorties de ville, hameaux et fermes.')
o+='<h3>Les villes</h3>'+ul('128 petites villes ont de vraies ruelles, 40 ont leur monument à elles. Faubourgs autour de 63 grandes villes.','19 lieux redessinés, styles d’Alsace, Troyes, Picardie et Savoie, jardins du Midi.','Pavés et terre claire avant le goudron, trottoirs à dalles, voyageurs derrière les vitres.','52 000 modèles de maisons demandés à la fabrique. Le compte réel n’est pas encore vérifié.')
o+='<h3>Les routes</h3>'+ul('25 autoroutes, 98 ronds-points, feux tricolores avec amende, plein, lavage et boue.','Rues redressées après l’agrandissement, virages adoucis, plus d’arbre ni de maison sur la chaussée.')
o+='<h3>Les véhicules et le jeu</h3>'+ul('184 véhicules redessinés : 81 autos, 28 bus et attelages, 35 bateaux, 40 trams et métros.','Trois buts à suivre, mode gaucher, effet de chaque réglage annoncé avant, temps de remboursement.','Carnet de voyage : 48 lieux dans huit régions.')
o+='<h2>Fait ce matin, depuis 9 h 46</h2>'+ul('Autoroutes, ronds-points et ponts de la V9 regardés en photo : je n’y vois plus de défaut grave.','Conversion d’une partie vérifiée : 12 gares sur 12 dans leur ville, 7 voies sur 8 retracées.','<b>210 trains redessinés</b> : 93 machines, 36 voitures de voyageurs, 81 wagons. Dessinés, pas encore vus dans le jeu.','Animaux des champs lissés, phares la nuit sur l’autoroute : écrits, pas encore vus.','Mise en ligne de la 9 lancée à 10 h 11.')
o+='<div class="g">'+''.join(fig('im/'+a,b) for a,b in(('a9-03.jpg','Autoroute au-dessus d’une route, photo du jeu'),('t9-3.jpg','Rond-point, photo du jeu'),('l12-menton.jpg','Menton, photo du jeu'),('trains-vapeur.jpg','Neuf vapeurs, dessinées hors du jeu')))+'</div>'
o+='<h2>Tes 5 retours de 10 h 19</h2>'+tb(['Ton retour','Ce que j’ai fait','État'],[
['Texte écrit une lettre par ligne','Corrigé à la base : un texte garde toujours la place d’un mot',pill('C')],
['Cabine : voir le paysage, zoomer','Conducteur plus haut, deux doigts pour ouvrir ou serrer la vue',pill('C')],
['On ne voit pas où la gare se pose','Les immeubles s’effacent pendant le choix, contour jaune, ou rouge si c’est impossible',pill('C')],
['Les rails ne détruisent pas les immeubles','Deux faiblesses corrigées. La cause exacte de ta photo n’est pas prouvée, un essai compte les immeubles restés debout dans huit villes',pill('C')],
['Cadres qui débordent','Menus déroulants, fiche de gare épurée, contrôle automatique des cadres',pill('C')]],[30,53,17])
o+='<h2>Ce qu’il reste à faire</h2>'
o+='<h3>D’abord : la 9.1</h3>'+ul('Regarder les trains, la cabine, les gares et les cadres dans le jeu, puis corriger.','Voies moins raides : 11,6 % à la dernière mesure, 4 % visés.','Compter les 52 000 maisons et mesurer le poids du téléchargement.')
o+='<h3>Ensuite : la carte 2 fois plus grande</h3>'+ul('Environ 64 km sur 44, au lieu de 48,8 sur 33,5. Il faudra recommencer une partie.','Refaire le relief, les routes, les autoroutes et la mer à cette taille, puis mesurer la mémoire du téléphone.','Faire grandir les villes au fil des années, dans la place gagnée.')
o+='<h3>Puis les lignes encore en partie</h3>'+tb(['Sujet','Ce qui manque'],[
['Villes','Comparer Nice, Paris, Lyon et Marseille à de vrais plans : elles sont tracées de mémoire. Un vrai plan pour les autres petites villes'],
['Lieux','31 lieux encore à plus de 1,5 km de leur vraie place'],
['Routes','19 routes de plus de 16 %, la pire à 23 %'],
['Bords','Une bande claire à enlever en mer'],
['Argent','Le mode facile rapporte trop à un joueur expert. Trois choix par événement. Compte sur dix ans'],
['Fluidité','Blocages, chaleur et images par seconde à mesurer sur ton téléphone'],
['Trains','La Garratt garde son ancien modèle. 21 autres trains, déjà refaits avant, ne changent pas'],
['Finition','Arrêt brutal quand on ferme le jeu, sons à écouter, longs trajets à filmer']],[18,82])
o+='<h2>À essayer par toi</h2>'+tb(['Ligne','Prévu','Ce que j’attends de toi'],[[k,html.escape(json.load(open('titres.json'))[k].split('. ')[0].rstrip('.')),n] for L in G.values() for k,e,n in L if e=='T'],[10,45,45])
o+='<h2>Le compte par étape</h2>'+tb(['Étape','Fait','En essai','En partie','Ton avis'],[[f'<b>{n}. {NM[n-1]}</b>']+[C[n][e] or '' for e in 'FCPT'] for n in G],[48,13,13,13,13])+'<p>L’étape 12, les nouveautés, est suivie à part : 7 sur 9 sont en ligne, 2 en partie.</p>'
o+='<h2>Toutes les lignes, une par une</h2>'
TI=json.load(open('titres.json'))
def tit(k):      # la premiere phrase suffit a reconnaitre la ligne
    x=TI[k];p=re.split(r'(?<=[.!?]) ',x)[0];return p.rstrip('.')
for n,L in G.items():o+=f'<h3>{n}. {NM[n-1]}</h3>'+tb(['Ligne','Ce qui était prévu','État','Où ça en est'],[[k,html.escape(tit(k)),pill(e),'' if t.strip()=='Fait' else html.escape(t)] for k,e,t in L],[8,41,17,34])
open('plan21.html','w').write(o);print(T,tot,list(G))
