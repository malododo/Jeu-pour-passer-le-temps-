from st22 import S,NOM
V='''1.9 C Étalé sur une vingtaine d’images. Le plus gros morceau passe de 180 à 61 ms sur la machine d’essai
2.11 F Le réglage de force existe, dans les réglages
2.13 F L’écart avec les vrais voyageurs est de 0 à 4 % dans trois villes
2.14 F Mesuré à Nice, Lyon et Rouen : accord de 0,98 à 0,99
4.5 C Dans la carte double, chaque maison a son année. Les villes s’étendent de 1900 à 2000
5.11 P Carte double : 1,2 % du trajet des grandes routes de campagne au-dessus de 6 %, la pire rue à 17 %
5.13 F Circulation mesurée : 0 traversée, 0 auto bloquée
6.11 F Vu de jour au nord, au sud et à l’ouest : plus de bande claire
6.12 F Vu sur cinq sorties de ville en photo
6.13 F Paris vers Meaux et vers Melun : jamais plus de 233 m sans maison
6.16 F Plus long vide mesuré : 233 m, pour 300 m permis
6.17 F Cinq routes suivies : Lyon-Vienne 141 m au plus sans maison, Cannes-Menton 28 m, Marseille-Aubagne 0 m
6.22 C Les quatre âges sont dessinés dans la carte double. Cergy reste un village jusqu’en 1970
7.2 F Vue en photo dans le jeu, derrière un A300
7.5 F Les aéroports n’attiraient personne : corrigé et mesuré sur cinq aéroports
8.22 C La tête suit le virage et le freinage, avec un réglage pour couper. Pas encore filmé
8.26 F Mesuré : l’opacité passe de 100 à 35 % sans toucher
8.34 F Bus, trains et bateaux suivent le même calcul. Autos à 1,5 % près
9.5 F Bielles, roues et fumée vues en photo dans le jeu
9.13 F La couleur d’origine se choisit
9.25 F Toutes les rames TGV refaites, chacune avec ses voitures
10.18 F Trois choix : plein, normal, réduit
11.3 F Relu : chaque transport arrive avec sa raison
11.10 P Jamais deux questions à moins de quatre mois. Mais mesuré : 91 en cent ans avec quatre lignes, il en faudrait 200 à 300
13.3 C L’arrêt brutal vient de Godot, à la fermeture. Le jeu sauve puis se ferme net
13.18 F La pluie, la neige, les bus et le freinage changent
13.21 C Moteurs en fondu, volume selon la hauteur
2.6 F Tous les cadres contrôlés, en texte normal et en très grand : plus rien ne dépasse
1.21 F Autos, bus, camions, objets de campagne et 210 trains : vus en photo dans le jeu
3.1 F Voies posées à Paris, Lyon, Marseille et Nice : aucun immeuble sur les rails, vu en photo
3.12 P 31 lieux restent à plus de 1,5 km de leur vraie place, voir 6.25
5.6 P 34 km de ponts inutiles viennent d’être reposés au sol dans la carte double : en essai
5.8 F 25 autoroutes, circulation et phares la nuit vus en photo
5.15 P Au-dessus de l’eau : 4,9 m en moyenne. Quelques départs de pont passent à 1 m d’une rue
6.8 F Montagnes, roche et neige vues en photo dans le jeu
6.21 F Colombages, arcades et brique vus en photo dans le jeu
8.3 C 1 805 cas d’autos l’une dans l’autre comptés sur 15 049. Corrigé, nouvel essai en cours
8.5 P En camion de 14 m et en petite auto, dans sept villes et quatre époques : 19 trajets réussis sur 21
9.17 F Temps de remboursement affiché dans la boutique
9.24 F Vu en photo dans le jeu
10.4 P Buts, missions et chapitres présents. Les questions tombent une fois par an avec quatre lignes, le plan en demande deux ou trois
10.11 C Écart de 14 à 48 % au dernier essai. Recalée depuis, nouvel essai en cours
10.13 C Impôt sur les très gros bénéfices ajouté. Nouvelles parties automatiques en cours
10.14 P En difficile, le joueur moyen finissait en faillite et l’expert passait sous zéro. Corrigé dans la V11, à confirmer
10.26 F Trois buts affichés, vus en photo
10.37 F Mesuré : 3 à 4 % des recettes en mode facile, pour 10 % permis
13.4 F 394 véhicules refaits, vus en photo dans le jeu
13.5 C 100 touchers sur la carte : essai en cours
13.7 F Voies et gares posées dans quatre grandes villes, avec leur prix
13.14 F Eau dessinée, vue en photo'''
for l in V.strip().split('\n'):k,e,n=l.split(' ',2);assert k in S,k;S[k]=(e,n)
