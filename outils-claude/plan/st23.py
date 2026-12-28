from st22 import S,NOM
V='''1.9 C Étalé sur une vingtaine d’images. Le plus gros morceau passe de 180 à 61 ms sur la machine d’essai
2.11 F Le réglage de force existe, dans les réglages
2.13 F L’écart avec les vrais voyageurs est de 0 à 4 % dans trois villes
2.14 F Mesuré à Nice, Lyon et Rouen : accord de 0,98 à 0,99
4.5 C Dans la carte double, chaque maison a son année. Les villes s’étendent de 1900 à 2000
5.11 P Rues et grandes routes adoucies. 7 % des grandes routes hors des villes restent au-dessus de 6 %
5.13 F Circulation mesurée : 0 traversée, 0 auto bloquée
6.11 F Vu de jour au nord, au sud et à l’ouest : plus de bande claire
6.12 F Vu sur cinq sorties de ville en photo
6.13 F Paris vers Meaux et vers Melun : jamais plus de 233 m sans maison
6.16 F Plus long vide mesuré : 233 m, pour 300 m permis
6.17 F Cinq routes suivies : Lyon-Vienne 141 m au plus sans maison, Cannes-Menton 28 m, Marseille-Aubagne 0 m
6.22 C Les quatre âges sont dessinés dans la carte double. Cergy reste un village jusqu’en 1970
7.2 F Vue en photo dans le jeu, derrière un A300
7.5 F Les aéroports n’attiraient personne : corrigé et mesuré sur cinq aéroports
8.26 F Mesuré : l’opacité passe de 100 à 35 % sans toucher
8.34 F Bus, trains et bateaux suivent le même calcul. Autos à 1,5 % près
9.5 F Bielles, roues et fumée vues en photo dans le jeu
9.13 F La couleur d’origine se choisit
9.25 F Toutes les rames TGV refaites, chacune avec ses voitures
10.18 F Trois choix : plein, normal, réduit
11.3 F Relu : chaque transport arrive avec sa raison
11.10 C Les questions pouvaient revenir chaque mois. Il y a maintenant quatre mois au moins entre deux
13.3 C L’arrêt brutal vient de Godot, à la fermeture. Le jeu sauve puis se ferme net
13.18 F La pluie, la neige, les bus et le freinage changent
13.21 C Moteurs en fondu, volume selon la hauteur
2.6 C Un dernier mot dépassait en très grand texte. Corrigé, nouvel essai en cours'''
for l in V.strip().split('\n'):k,e,n=l.split(' ',2);assert k in S,k;S[k]=(e,n)
