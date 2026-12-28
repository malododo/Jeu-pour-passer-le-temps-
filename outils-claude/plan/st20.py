from st19 import S,NOM
V='''1.21 P Fait pour les modèles refaits : autos, bus, camions, objets de campagne. Pas pour les anciens trains
1.25 F La carte annonce son avancement à la première ouverture. L’affiche du jeu remplace la dernière image, c’est voulu
3.3 F Maisons sur la chaussée : 120 trouvées, 0 après correction, sur 235 000
3.4 F 509 bouts de rue en impasse sur 31 940 carrefours
3.6 F Même mesure que la ligne 3.3
3.9 F Moulins dans un creux : 14 remontés sur leur colline, 0 restant sur 73
3.10 F Arbres sur la chaussée : 0 sur 307 000. Compté à chaque fabrication
3.14 F Fréjus, Arles et Nîmes ont chacune ses arènes : trois villes différentes, pas un doublon
4.1 F De 24 maisons à Gourdon à 15 600 à Paris, compté ville par ville
5.11 F Ancienne partie convertie : pire pente 10,4 %, au lieu de 24,5 %
6.12 P Maisons, jardins et fermes le long de toutes les sorties de ville : en essai. Les collines de Nice restent peu bâties, un premier tracé de routes n’était pas bon, je l’ai jeté
6.16 P Reims : faubourgs denses et sorties de ville bâties, en essai
9.11 P 47 bus et trolleys, dont 20 redessinés cette nuit. Dimensions souvent estimées
9.18 F Garder ou moderniser. Le vieux kiosque attire des visiteurs
10.3 F Pause automatique, avec un réglage pour la couper
10.14 P Difficulté 2 : plus de faillite, le joueur prudent a 944 000 € en 2000. Le joueur expert gagne encore trop en facile
13.4 P Les 81 autos et camions sont refaits, et 47 bus. Les anciens trains et bateaux restent, leur style tient bien
13.12 C Les roues de 286 anciens trains, trams et bus tournent aussi. À voir en jeu'''
for l in V.strip().split('\n'):k,e,n=l.split(' ',2);assert k in S,k;S[k]=(e,n)
