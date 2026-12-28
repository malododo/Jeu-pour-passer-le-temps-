from st20 import S,NOM
V='''3.9 F Moulins dans un creux : 0 sur 73. Vérifié aussi après l’agrandissement
4.4 P Enceintes et portes faites. Sept petites villes ont leur tour-porte ou leur château
5.5 F Routes de plus de 16 % : 19 sur 40 641, la pire à 23 %. Avant : 44
5.7 F Autoroutes : revues en photo, plus de tunnel qui ressort
5.18 F 98 ronds-points ouverts dans l’essai, 0 auto à contresens sur 6 surveillés, 60 bus sur 60 bien passés
5.16 F Huit familles de ponts, revues en photo
6.12 P Sorties de ville bâties. Chemins et villas sur les collines de Nice, Cannes et Grasse : en essai
6.24 P Quarante petites villes ont leur monument, dessiné un par un : en essai. Les autres gardent un plan automatique
6.23 P 128 petites villes ont reçu de vraies ruelles, vues en photo à Honfleur, Boulay, Vendôme et Rambouillet. Tracés inventés, pas de vrais plans
11.21 F Textes de l’histoire relus, dates vérifiées
13.4 P 184 véhicules refaits : 81 autos, 28 bus et attelages, 35 bateaux, 40 trams et métros. Les trains gardent leurs modèles
13.12 F Seules les roues tournent, vérifié sur les véhicules refaits
9.24 P Contrôlé pour les 184 modèles refaits, pas pour les trains
8.5 P Petite auto, toutes les villes : 108 sur 108. Tremblement au volant : 1 à 2 mm. Pas en camion ni sur chaque rue'''
for l in V.strip().split('\n'):k,e,n=l.split(' ',2);assert k in S,k;S[k]=(e,n)
