from st18 import S,NOM
NOM['C']='Écrit, en essai'
V='''1.7 C Masque de découpe allégé, carte des bateaux chargée seulement si besoin. À remesurer
1.25 P La carte annonce son avancement à la première ouverture. Dernière image à l’ouverture : pas faite
2.18 C On tire le trait d’une ligne pour ajouter un arrêt
2.19 C Chaque réglage annonce son effet avant
3.1 F Maisons sous les voies : 0 restante à l’essai du 28 décembre
3.6 P Compte pas refait dans Godot
4.4 P Enceinte et portes faites
4.6 C Les quartiers bien desservis repeignent leurs façades. De nouvelles maisons arrivent avec les années
5.2 C 78 lieux mal placés ramenés à 31
5.5 C Routes trop raides adoucies, à remesurer sur la grande carte
5.7 C Autoroutes : tunnels d’un seul tenant. Un tunnel ressortait encore à la dernière photo
5.8 C Autoroutes à partir de 1955, panneaux et circulation
5.11 C Pente des voies limitée. Un ancien tracé montait à 24,5 %, correction à prouver
5.12 P Ponts de train refaits dans la V8. Murs de pierre aux deux bouts : en essai
5.13 P Les autos traversent les ponts et les tunnels, en ligne avec la V8. Dis-moi si tu en vois une se tromper
5.16 C Huit familles de ponts, Tancarville et Normandie
5.18 C 145 ronds-points, aucun à l’envers. Feux tricolores en ville
5.19 P Bus et trains en ligne avec la V8. Pas recontrôlé sur chaque pont
6.4 C Jardins du Midi : piscines, lavande, tonnelles, oliviers
6.8 C Montagnes rondes jusqu’à 940 m, roche et neige
6.21 C Colombages en Alsace et à Troyes, arcades à Annecy, brique en Picardie
6.25 C 31 lieux encore à plus de 1,5 km, au lieu de 121
7.7 P Maisons et couleurs par région. Pas les rues
9.14 C Voyageurs derrière les vitres
9.17 C Temps de remboursement affiché dans la boutique
9.18 P Garder ou moderniser. Le vieux kiosque n’attire pas encore de touristes
9.22 F Gare de Nice vue en photo dans le jeu
9.25 P À recontrôler pour le Thalys
10.3 P Pause automatique. On ne peut pas encore la couper
10.5 C Prix du billet qui suit le niveau de vie, difficultés réglées. Parties automatiques en cours
10.6 C Même essai que la ligne 10.5
10.14 P Au premier essai, les 3 joueurs automatiques faisaient faillite après 1965. Correction en essai
10.18 P Pas les trois choix prévus
10.26 C Trois buts affichés
10.27 C Volets et façades repeints
13.7 P Vingt constructions pas comptées
13.9 C Mode gaucher partout
13.12 P Roues des modèles refaits
13.14 C Eau dessinée, vue en photo
'''
for l in V.strip().split('\n'):k,e,n=l.split(' ',2);assert k in S,k;S[k]=(e,n)
