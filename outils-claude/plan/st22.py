from st21 import S,NOM
V='''3.1 C Ta capture de ce matin montre encore des immeubles sur les rails. Corrigé, nouvel essai en cours dans huit villes
1.21 C Fait pour les autos, bus, camions, objets de campagne, et maintenant 210 trains et wagons. Trains à revoir dans le jeu
5.6 P Fait. Une vingtaine de ponts revus en photo, pas les 30 routes
5.7 F Autoroutes : 24 vues regardées en photo ce matin, aucune ne coupe plus une route à plat
5.8 F 25 autoroutes tracées, avec circulation. Phares la nuit : écrit, pas encore vu
5.11 P Partie convertie : pire pente 11,6 % à la dernière mesure. Nouveau calcul qui vise 4 % : écrit, pas essayé
5.12 F Ponts et viaducs revus en photo ce matin
5.16 F Huit familles de ponts, revues en photo ce matin
5.18 F Six ronds-points filmés de près : 0 auto à contresens, 60 bus sur 60 bien passés
8.18 C Vue de cabine plus haute, et zoom à deux doigts gardé en mémoire : écrit ce matin
9.1 P Les six vues par train ne sont pas toutes faites
9.5 C Bielles, roues et fumée refaites sur 26 vapeurs. À voir en jeu
9.24 C Contrôlé dans l’atelier pour les trains neufs, pas encore dans le jeu
13.4 C 394 véhicules refaits : 81 autos, 28 bus et attelages, 35 bateaux, 40 trams et métros, 210 trains et wagons. Trains à revoir dans le jeu
2.6 C Contrôle automatique d’une trentaine de cadres, en texte normal et en grand : essai en cours
13.7 P Pas comptées. Un essai pose maintenant des gares et des voies dans huit grandes villes
4.5 P L’année change les immeubles et les réverbères. Les villes ne s’étendent pas encore : c’est le but de la carte 2 fois plus grande'''
for l in V.strip().split('\n'):k,e,n=l.split(' ',2);assert k in S,k;S[k]=(e,n)
