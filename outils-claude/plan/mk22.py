import json,re
from st23 import *;from collections import Counter,OrderedDict;import html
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
<h1>Grand Départ</h1><p><b>Plan de mise à jour, version 22.</b> 28 décembre 2026, 15 h 50. En ligne : la mise à jour 10.1. La 11 est en fabrication depuis 15 h 36.</p>
<h2>Où on en est</h2><p>Sur les {tot} lignes suivies du plan : <b>{T['F']} sont faites</b>, {T['C']} sont écrites et en essai, {T['P']} sont faites en partie, {T['T']} attendent ton avis. Une ligne ne passe à « fait » qu’après une photo ou une mesure.</p>
<div class="bar">{''.join(f'<b style="width:{100*T[e]/tot}%;background:{CO[e]}"></b>' for e in 'FCPTN')}</div><p>{' '.join(pill(e) for e in 'FCPT')}</p>'''
o+=tb(['Mise à jour','Ce qu’elle contient','Où elle en est'],[
['<b>9</b>','Grande carte de 48,8 km, 210 trains, autoroutes, ronds-points','En ligne'],
['<b>10</b> et <b>10.1</b>','TGV et TER comme les vrais, rames toutes faites, périodes de fabrication, Express de gare à gare, pages de chargement','En ligne depuis cet après-midi'],
['<b>11</b>','Prévisions plus justes, aéroports vivants, questions espacées, bouton retour, impôts, autos garées séparées','En fabrication, attendue vers 17 h 10'],
['<b>12</b>','Carte de 64 km sur 44, villes qui s’étendent de 1900 à 2000, 51 842 maisons différentes, routes plus douces','Écrite, derniers essais en cours']],[16,54,30])
o+='<div class="g">'+''.join(fig('im/'+a,b) for a,b in(('v22-lyon1930.jpg','Lyon en 1930, carte double'),('v22-lyon2000.jpg','Lyon en 2000, au même endroit'),('v22-egui.jpg','Eguisheim, carte double'),('v22-chinon.jpg','Chinon, carte double'),('v22-auto.jpg','Autoroute sur un fleuve, carte double'),('v22-nuit.jpg','La nuit, avec les phares')))+'</div><p>Toutes ces photos viennent du jeu.</p>'
o+='<h2>Tes demandes du 28 décembre</h2>'+tb(['Ta demande','Ce qui est fait','État'],[
['Carte deux fois plus grande, 50 000 maisons différentes','64 km sur 44. 51 842 maisons différentes posées, environ 5,4 Go à la fabrication',pill('C')],
['Villes qui grandissent','Chaque maison a son année. Cergy reste un village jusqu’en 1970',pill('C')],
['TGV : pointe, roues, couleurs, rames alignées','Refaits d’après tes photos de Duplex',pill('F')],
['TER en rames toutes faites, période de fabrication','De 1 à 16 caisses. Les vieux modèles quittent la boutique',pill('F')],
['Express de gare à gare, jusqu’à trois voies','Les 8 lignes TGV essayées sont acceptées, Marseille–Nice comprise',pill('F')],
['TGV sur sa propre voie, vitesses plus souples','91 % du trajet à 280 km/h ou plus sur la dernière ligne mesurée',pill('F')],
['Vraies pages de transition','Page animée, vue à trois époques',pill('F')],
['Cadres plus simples, une seule fonction par endroit','Tous les cadres contrôlés, en texte normal et très grand',pill('F')],
['Volant à sa vraie place dans les cabines','Laissé décalé, comme en vrai',pill('F')],
['Rails qui détruisent les immeubles','Vérifié en photo à Paris, Lyon, Marseille et Nice',pill('F')],
['PDF du plan à jour','Cette version 22',pill('F')]],[34,50,16])
o+='<h2>Trouvé et corrigé cet après-midi</h2>'+ul('Nice et Paris commençaient pleines et ne pouvaient pas grandir.','Les aéroports n’amenaient aucun voyageur.','22 villages ne pouvaient pas avoir de ligne de bus. Il en reste 2, Trigance et Gourdon.','La prévision avant achat se trompait du simple au triple à Paris.','Les questions du jeu pouvaient revenir chaque mois.','Le bouton retour du téléphone fermait le jeu d’un coup.','La fiche d’arrêt montrait un omnibus à chevaux en 2029.','Sur la carte double, cinq routes barraient un fleuve et 34 km de petites routes volaient au-dessus des champs.')
o+='<h2>Ce qu’il reste à faire</h2>'
o+='<h3>D’abord : finir la carte double</h3>'+ul('Revoir en photo les ponts reposés au sol et les fleuves rouverts.','Mesurer la mémoire du jeu avec la grande carte.','La mettre en ligne. <b>Il faudra recommencer une partie.</b>')
o+='<h3>Puis les lignes encore en partie</h3>'+tb(['Sujet','Ce qui manque'],[
['Villes','Nice, Paris, Lyon et Marseille sont tracées de mémoire, pas comparées à de vrais plans. Les petites ruelles sont inventées'],
['Lieux','31 lieux encore à plus de 1,5 km de leur vraie place'],
['Routes','7 bouts de rue au-dessus de 16 %, la pire à 17 %. Quelques départs de pont trop bas'],
['Argent','En difficile, le joueur moyen faisait faillite. Prévision à revérifier. Questions trop rares avec peu de lignes'],
['Conduite','Un camion de 14 m reste coincé 2 fois sur 21 trajets. Trajets de plusieurs heures pas essayés'],
['Trains et bus','Pas six photos réunies pour chaque modèle. Beaucoup de tailles de bus sont estimées. Certains trains dépassent 12 000 triangles'],
['Fluidité','Blocages, chaleur et images par seconde à mesurer sur ton téléphone']],[18,82])
o+='<h2>À essayer par toi</h2>'+tb(['Ligne','Prévu','Ce que j’attends de toi'],[[k,html.escape(json.load(open('titres.json'))[k].split('. ')[0].rstrip('.')),n] for L in G.values() for k,e,n in L if e=='T'],[10,45,45])
o+='<h2>Le compte par étape</h2>'+tb(['Étape','Fait','En essai','En partie','Ton avis'],[[f'<b>{n}. {NM[n-1]}</b>']+[C[n][e] or '' for e in 'FCPT'] for n in G],[48,13,13,13,13])+'<p>L’étape 12, les nouveautés, est suivie à part : 7 sur 9 sont en ligne, 2 en partie.</p>'
o+='<h2>Toutes les lignes, une par une</h2>'
TI=json.load(open('titres.json'))
def tit(k):      # la premiere phrase suffit a reconnaitre la ligne
    x=TI[k];p=re.split(r'(?<=[.!?]) ',x)[0];return p.rstrip('.')
for n,L in G.items():o+=f'<h3>{n}. {NM[n-1]}</h3>'+tb(['Ligne','Ce qui était prévu','État','Où ça en est'],[[k,html.escape(tit(k)),pill(e),'' if t.strip()=='Fait' else html.escape(t)] for k,e,t in L],[8,41,17,34])
open('plan22.html','w').write(o);print(T,tot,list(G))
