from reportlab.lib.pagesizes import A4
from reportlab.platypus import *
from reportlab.lib.styles import ParagraphStyle as S
from reportlab.lib.colors import HexColor as C
from reportlab.pdfbase import pdfmetrics as pm
from reportlab.pdfbase.ttfonts import TTFont
D='/usr/share/fonts/truetype/dejavu/DejaVuSans'
for n,f in(('N',''),('B','-Bold'),('M','Mono')):pm.registerFont(TTFont(n,D+f+'.ttf'))
pm.registerFontFamily('N',normal='N',bold='B',italic='N',boldItalic='B')
V=C('#1f3a2e');p=S('p',fontName='N',fontSize=9.6,leading=13.6,spaceAfter=5);b=S('b',parent=p,leftIndent=12,bulletIndent=2,spaceAfter=3);h=S('h',fontName='B',fontSize=14.5,leading=19,textColor=V,spaceBefore=11,spaceAfter=5);h2=S('h2',fontName='B',fontSize=11,leading=15,textColor=C('#c8502f'),spaceBefore=7,spaceAfter=3);c=S('c',fontName='N',fontSize=8.5,leading=11.4)
F=[]
def H(t):F.append(Paragraph(t,h))
def H2(t):F.append(Paragraph(t,h2))
def P(t):F.append(Paragraph(t,p))
def L(*a):
    for t in a:F.append(Paragraph(t,b,bulletText='•'))
def T(r,w):
    t=Table([[Paragraph(str(x),c) for x in q] for q in r],colWidths=w,repeatRows=1);t.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),C('#dfe9df')),('GRID',(0,0),(-1,-1),.5,C('#b9c7bb')),('VALIGN',(0,0),(-1,-1),'TOP'),('TOPPADDING',(0,0),(-1,-1),3),('BOTTOMPADDING',(0,0),(-1,-1),4)]));F.append(t);F.append(Spacer(1,6))
m=lambda t:'<font name="M" size="8.3">%s</font>'%t
F.append(Paragraph('Grand Départ : passation',S('t',fontName='B',fontSize=23,leading=29,textColor=V)))
P('Écrit le 28 décembre 2026 à 0 h 10, pour le Claude qui reprend. Tout le travail est sur GitHub, dépôt '+m('malododo/Jeu-pour-passer-le-temps-')+'. Rien d’important ne reste seulement dans mon espace.')
H('1. À faire en premier')
L('<b>Contrôler la mise en ligne de la 7.1.</b> Elle se fabriquait encore à 0 h 09 (fabrication 52185345036, branche '+m('godot')+'). Quand elle est finie : '+m('python3 passation/ctl.py')+' doit donner la version suivant la 52, sans aucun fichier « MANQUE ». Alors seulement, prévenir l’utilisateur. Il l’attend.',
'<b>Finir la V8.</b> Le dernier code est sur '+m('godot-v8')+' (28c1a05a), avec la 7.1 dedans. Son essai final est le n° 167, lancé vers 0 h 09. Regarder les photos, puis fusionner dans '+m('godot')+'.',
'<b>Lire l’essai 165</b> : premier essai de la grande carte en 3D.')
H('2. Le projet')
P('Jeu mobile 3D cartoon de transports, France de 1900 à 2000 et après. Godot 4.5.1, rendu Mobile, Android (téléphone de l’utilisateur : Xiaomi 15). Godot n’est pas installé dans l’espace de travail : tout se vérifie et se fabrique avec GitHub Actions. L’ancien jeu three.js est sur '+m('main')+' : <b>ne pas y toucher</b>.')
H2('Les branches')
T([['Branche','Contenu','État'],
['godot','Ce qui part en ligne à chaque envoi','V7 en ligne, 7.1 en fabrication'],
['godot-lot3','7.1','Essai 159 bon, photos vues'],
['godot-v8','V8 : gares, trains, ponts, funiculaires, express','Écrite, essai final à regarder'],
['godot-v9','V9 : autoroutes, ronds-points, bêtes, ponts, pentes (contient la V8, pas ses tout derniers ajouts)','Écrite en grande partie'],
['godot-carte','Carte agrandie (partie de la V9)','Vérifiée en calcul, jamais vue en 3D'],
['godot-v10','V10 : voyageurs derrière les vitres','Écrit, pas essayé'],
['godot-passation','Ce PDF, mes outils, le plan (dossier passation)','']],[88,265,150])
P('Ordre de fusion : lot3, puis v8, puis v9, puis carte et v10.')
H2('Comment travailler')
L('<b>Vérifier les scripts</b> : '+m('passation/verif8.sh "message"')+' enregistre tout, envoie sur '+m('godot-verif')+' et affiche les erreurs. Seule la ligne « fin » = zéro erreur. Les chemins '+m('/tmp/v8')+', '+m('/tmp/v9')+', '+m('/tmp/vc')+' sont des copies de travail git à recréer avec '+m('git worktree')+'.',
'<b>Essayer</b> : envoyer sur '+m('godot-essai')+' avec un mot dans le dernier message. SEULB = 7.1, SEULX = V8, SEULY = V9 et carte, SEULR = retours, SEULF = fluidité. Sans mot, tout tourne : très long. Compter 15 à 25 minutes, plus si la carte est refabriquée.',
'<b>Lire les résultats</b> : branches '+m('godot-ph-(suite)')+'. Le fichier '+m('numero.txt')+' dit de quel essai ils viennent. '+m('pl.py')+' assemble les photos en planche.',
'<b>Mettre en ligne</b> : fusionner dans '+m('godot')+' et envoyer, puis contrôler avec '+m('ctl.py')+'.',
'<b>Piège courant</b> : pas de '+m(':=')+' sur une valeur sans type, écrire '+m('var x: float = …')+'. « SORTIE 134 » à la fermeture est un défaut connu, sans gravité pour les photos.')
H('3. Où en est chaque version')
H2('7.1 (essai bon)')
L('Boutons à icônes, petit rétroviseur, flèches sur la route seulement, élan de la carte, motrice à l’arrière des TGV, carte « Où aller ? » nette.','Objets solides : 12 arrêts sur 12. Socle sous les maisons en pente. Bus posé au milieu de sa rue.','<b>Pas prouvé</b> : la stabilité du signal en cabine (ligne PORTIONS, essai SEULR) et la sensation de l’élan au doigt.')
H2('V8')
L('<b>Vu bon</b> : 107 gares, gares en pleine ville (Paris 73 maisons rachetées, Lyon 71, Nice 23), gares souterraines, funiculaires, cabines, horaires, aucun choc entre trains sur 467 km.','<b>Corrigé et vu</b> : une maison démolie disparaît en entier, plus de bouts de murs ni de toits.',
'<b>Écrit, à prouver</b> : toutes les maisons qui touchent une voie partent, même emmêlées (ligne « maisons encore debout », doit être 0) ; liaisons express qui reprennent les voies existantes (lignes REPRISE8) ; cabine à chaque bout (MOTRICES8) ; tunnels des gares souterraines murés et plus profonds sous les rivières.','<b>Petits défauts restants</b> : bandes grises ou vertes plates près des passages à niveau et des viaducs.')
H2('V9')
L('<b>Vu bon</b> : autoroutes et leurs autos, Tancarville, Normandie, Aérotrain, vaches et moutons, ponts routiers. Ronds-points : 31, aucune auto sur l’îlot ni à l’envers, 31 trajets de bus bons sur 31.',
'<b>Écrit, à voir en photo</b> : entrées de tunnel et tranchées d’autoroute, chevaux plus ronds, anciens trottoirs effacés sous les ronds-points, ponts suspendus au-dessus de l’eau seulement.',
'<b>Routes trop raides</b> (plus de 18 %) : 28 avant, 12 après, la pire à 39 %. Sur la grande carte : 11, la pire à 36 %.',
'<b>À faire</b> : récupérer '+m('autoroutes.json')+' dans les photos de l’essai '+m('retoursa9')+' <b>fait sur la grande carte</b>, le ranger dans '+m('donnees/')+' et le copier dans '+m('jeu/donnees')+' par les deux fabrications. Sans lui, aucune autoroute dans le jeu.','<b>À faire</b> : villes mal placées (121 lieux sur 260 à plus de 1,5 km), sommets des Alpes trop plats.')
H2('Grande carte (demande du 27 décembre, 23 h 43)')
P('L’utilisateur veut plus de champs et de vide. La carte passe de 32 × 22 km à 40 × 27,5 km. Les villes gardent leur taille et glissent d’un bloc, la campagne s’étire. Routes : 2 772 puis 3 235 km. Arbres : 308 512 puis 426 354.')
L(m('atelier/bat/champ.py')+' calcule le déplacement, '+m('atelier/bat/etirer.py')+' l’applique à toutes les données, '+m('jeu/carte.gd')+' donne la taille et la fonction '+m('glisse()')+'.','Les parties en cours sont converties à l’ouverture ('+m('agrandir')+' dans '+m('partie.gd')+') : <b>jamais essayé</b>, à prouver avant toute mise en ligne.','<b>À faire</b> : copier '+m('nice/champ.bin')+' dans '+m('jeu/donnees')+' par les deux fabrications. J’ai oublié cette ligne. Sans elle, le jeu utilise une simple mise à l’échelle, fausse pour les villes.','À contrôler : essais qui utilisent d’anciennes coordonnées, poids du jeu, fluidité, bords de carte.')
H('4. Le reste du plan')
L('<b>V10</b> : 30 villes nouvelles dessinées (4 planches faites), colombages à Troyes, arcades à Annecy, jardins de la Côte d’Azur, vraies banlieues, quartiers de Paris, voyageurs derrière les vitres, volets repeints.',
'<b>V11</b> : réglage de l’argent, trois buts à la fois, prévision à chaque changement, mode gaucher partout, eau plus belle.',
'<b>Ensuite, « Vie sur la route »</b> (idées de l’utilisateur, pour plus tard) : feux de signalisation avec amende, stations-service, véhicules sales et lavage.',
'<b>Puis</b> relecture complète du plan PDF. Le plan actuel est la v18 ; la v19 est à faire à la sortie de la V8 avec '+m('plan/idees_a_ajouter.md')+'. La liste de tout ce qui reste, point par point, est dans '+m('plan/st18.py')+' (« P » = en partie, « N » = pas fait, « T » = à voir sur son téléphone).')
H('5. Règles de l’utilisateur')
L('<b>Ne jamais rester à attendre un essai.</b> Travailler sur la suite, corriger quand le résultat arrive. Il s’est mis en colère deux fois pour ça.','Des nouvelles toutes les 10 minutes environ, avec des photos. Réponses courtes, en français, sans code : il est sur téléphone.','Regarder chaque image de près avant de l’envoyer. Ne jamais dire « terminé » ou « corrigé » sans preuve en photo. Annoncer le chiffre réel quand un objectif n’est pas atteint.','Corriger à la racine, pour tous les cas, pas seulement celui qu’il montre. Gros lots, pas de petits essais.','Bords arrondis et style cartoon partout. Suivre le plan à la lettre.','Interface épurée : cadres jamais plus larges que 246, notifications dans la cloche, icônes plutôt que des mots.')
H2('Limites fixées')
L('Téléchargements seulement depuis Kenney, OpenGameArt ou Poly Haven. Pas d’OpenStreetMap : cartes dessinées à la main.','Pas de logos de marques réelles, noms de commerces inventés.','Ne jamais demander ni saisir de clé Sketchfab : c’est lui qui la met dans les secrets GitHub. Ne rien ajouter aux secrets.','Jeu limité à 15 Go. Pas de jeu en ligne, pas d’avions gérés. Réglage à 60 images ou plus. Pas de baisse de qualité automatique.','Ne jamais publier un fichier non lu, ni '+m('lib/')+' ou '+m('modeles/')+'. Ne supprimer aucun dossier de travail. N’arrêter que ses propres programmes.')
H2('Ce que je lui ai promis')
L('La 7.1 dès que la mise en ligne est contrôlée, puis la V8 dans la nuit si l’essai est bon.','La grande carte dans la V9, avec sa partie en cours qui suit, et les vrais chiffres de poids et de fluidité.')
H('6. Message à coller dans le nouveau chat')
P('« Reprends le jeu Grand Départ. Lis ce PDF en entier. Le dépôt est malododo/Jeu-pour-passer-le-temps-, mes outils sont dans la branche godot-passation. Commence par la partie 1. »')
def pied(k,d):k.setFont('N',8);k.setFillColor(C('#7a857d'));k.drawRightString(A4[0]-45,26,'Grand Départ, passation · page %d'%d.page)
SimpleDocTemplate('/tmp/pass/passation/Grand Depart - passation.pdf',pagesize=A4,leftMargin=45,rightMargin=45,topMargin=42,bottomMargin=46,title='Grand Départ : passation').build(F,onFirstPage=pied,onLaterPages=pied)
