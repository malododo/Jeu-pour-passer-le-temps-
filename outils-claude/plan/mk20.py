from st21 import *;from var20 import *;from collections import Counter,OrderedDict;import html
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
<h1>Grand Départ</h1><p><b>Plan de mise à jour, version 20.</b> 28 décembre 2026, 9 h 34. En ligne : la mise à jour 8.</p>
<h2>Où j’en suis</h2><p>Sur les {tot} lignes suivies du plan : <b>{T['F']} sont faites</b>, {T['C']} sont écrites et en essai pour les prochaines mises à jour, {T['P']} sont faites en partie, {T['T']} attendent ton avis{', '+str(T['N'])+' ne sont pas commencées' if T['N'] else ''}. Une ligne ne passe à « fait » qu’après une photo ou une mesure.</p>
<div class="bar">{''.join(f'<b style="width:{100*T[e]/tot}%;background:{CO[e]}"></b>' for e in 'FCPTN')}</div><p>{' '.join(pill(e) for e in 'FCPT')}</p>'''
o+=tb(['Étape','Fait','En essai','En partie','Ton avis'],[[f'<b>{n}. {NM[n-1]}</b>']+[C[n][e] or '' for e in 'FCPT'] for n in G],[48,13,13,13,13])+'<p>L’étape 12, les nouveautés, est suivie à part : 7 sur 9 sont en ligne, 2 en partie.</p>'
o+='<h2>Les mises à jour</h2>'
o+='<h3>V8 : les trains et les ponts. En ligne</h3>'+ul('Plus de cent gares, posées le long de la rue que tu touches. Gares souterraines, quais de 120 à 400 m.','Quinze ponts selon l’époque, passages à niveau, deuxième et troisième voie.','Tracé vert ou rouge, avec un point de passage au choix.','Train express qui reprend les voies déjà posées. Une cabine à chaque bout des trains modernes.','Horaires de chaque ligne. Funiculaire de Montmartre jusqu’à la basilique.')
o+='<h3>V9 : la grande carte. '+ETAT+'</h3>'+ul('Carte de 48,8 km sur 33,5 km : d’abord 1,5 fois plus grande, puis encore 1,5 fois à ta demande.','Tes parties suivent : gares, voies et trains glissent avec la carte. Sur la partie d’essai, 12 gares sur 12 restent dans leur ville.','Montagnes rondes avec neige, autoroutes, 90 ronds-points, ponts de Tancarville et de Normandie.','Cette mise à jour contient aussi l’essentiel des V10, V11 et V12 : la carte ne change qu’une fois.')
o+='<h3>V10 : les villes</h3>'+ul('128 petites villes ont de vraies ruelles. Quarante ont leur monument à elles.','63 grandes villes ont des faubourgs. Chemins et villas sur les collines du Midi et des Alpes.','Alsace, Troyes, Picardie, Annecy, jardins du Midi, façades repeintes, voyageurs derrière les vitres.','<b>Reste :</b> comparer les villes à de vrais plans. Elles sont tracées de mémoire.')
o+='<h3>V11 : le jeu et le confort</h3>'+ul('Trois buts, mode gaucher, eau dessinée, effet annoncé avant chaque réglage, temps de remboursement.','Carnet de voyage : 48 lieux dans huit régions.','<b>Reste :</b> le mode facile rapporte encore trop à un joueur expert.')
o+='<h3>V12 : ta demande de 1 h 11</h3>'+tb(['Ce que tu as demandé','Ce qui est fait','État'],[
['Carte 1,5 fois plus grande','Fait dans la V9',pill('F')],
['50 000 maisons différentes',MAIS,pill(EM)],
['Plus de détails','Herbe, blés, fleurs, dalles, 17 espèces d’arbres. Pavés et terre claire avant le goudron',pill('C')],
['De nouveaux modèles pour tout','184 véhicules, 85 objets de campagne, 59 monuments nouveaux ou refaits, 183 petites images de lieux',pill('C')],
['Moins de bugs sur les routes','19 routes trop raides sur 40 641, 0 maison et 0 arbre sur la chaussée, autos dans toutes les rues',pill('C')],
['Moins de bugs sur les autoroutes','Tunnels, bords et talus refaits. Elles coupaient encore 53 routes à plat : corrigé dans le code, pas encore vu en photo',pill('P')],
['Moins de bugs sur les rails','Pire écart entre gare et voie : 0,03 m sur une ancienne partie. Pentes jusqu’à 9,6 % sur les voies converties : encore trop raide, un essai n’a pas suffi',pill('P')],
['Modèles plus réalistes','Autos, bus, bateaux, trams et métros refaits. Trains gardés tels quels',pill('P')],
['Vie sur la route','Feux et amende, plein payé, lavage, boue',pill('C')]],[27,56,17])
o+='<h2>Images</h2><div class="g">'+''.join(fig(*q) for q in IM)+'</div>'
o+='<h2>À essayer par toi</h2>'+tb(['Ligne','Quoi'],[[k,n] for L in G.values() for k,e,n in L if e=='T'],[12,88])
o+='<h2>Toutes les lignes, une par une</h2>'
for n,L in G.items():o+=f'<h3>{n}. {NM[n-1]}</h3>'+tb(['Ligne','État','Détail'],[[k,pill(e),html.escape(t)] for k,e,t in L],[9,22,69])
open('plan20.html','w').write(o);print(T,tot,C.get(12))
