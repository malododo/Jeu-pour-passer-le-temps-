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

F.append(Paragraph('Grand Départ : toutes les versions',S('t',fontName='B',fontSize=22,leading=29,textColor=V)))
P('De la première à la dernière : ce qui est fait et ce qu’il reste. État au 28 décembre 2026, 0 h 20.')
T([['Version','État'],['1 à 6','En ligne, remplacées depuis par la V7'],['V7','<b>En ligne</b>'],['7.1','Essai bon, mise en ligne en cours, pas encore contrôlée'],['V8 : trains et ponts','Écrite, essai final en cours'],['V9 : carte et routes','Écrite en grande partie, pas en ligne'],['V10 : villes','Commencée'],['V11 : jeu et confort','Un seul point fait'],['Vie sur la route','Tes idées pour plus tard'],['V12 : version finale','Relecture de tout le plan']],[170,333])
H('Déjà fait')
H2('Avant la mise à jour 4')
L('L’ancien jeu, jusqu’à la version 110, puis le choix de tout refaire avec Godot.','Toute la France, bus, trams, métro, trains, bateaux, missions, chapitres, rivaux, dépôts, 20 niveaux, garage, volant.')
H2('Mise à jour 4')
L('10 trains et 27 bus refaits, personnages, défis, carnaval, Grand Prix, lignes TGV, fumée, bielles, sons.')
H2('Mise à jour 5')
L('Flèches à la place du volant, zones du rouge au vert, « Aide-moi », vue qui s’incline, quartiers contents, phares la nuit, grue de chantier.')
H2('Mise à jour 6')
L('France redessinée, 75 vrais lieux à Paris, Lyon, Marseille et Nice, nouveau décor de rue, trois qualités d’image, conduite en penchant le téléphone, jauge d’essence.')
H2('V7')
L('Villes en pâtés de maisons, cours, jardins, pierre selon la région.','Cabines refaites, bus conduit d’arrêt en arrêt, tunnels, pays voisins.','Monde libre, bouton Admin, flèches vertes, boîte manuelle.')
H2('7.1')
L('Conduite sans secousse, icônes à la place des mots, petit rétroviseur, flèches sur la route.','Objets solides, socles sous les maisons, carte « Où aller ? » nette, élan de la carte.','Motrice à l’arrière des TGV, bus articulés, klaxon, freinage d’urgence, accueil plus simple.','<b>Reste</b> : contrôler la mise en ligne, vérifier la stabilité du signal en cabine.')
H('V8 : les trains et les ponts')
L('<b>Fait et vu</b> : 107 gares, en pleine ville ou souterraines, quais agrandissables, maisons rachetées et effacées en entier.','<b>Fait et vu</b> : passages à niveau, ponts et tunnels selon l’époque, 2e et 3e voie, trains qui ne se touchent plus, funiculaires, cabines, horaires.','<b>Écrit, à prouver</b> : express qui reprennent les voies déjà posées, cabine à chaque bout des automotrices, aucune maison laissée sur une voie, tunnels fermés dans les gares souterraines.','<b>Reste</b> : bandes plates grises ou vertes près des voies, voiture du Thalys à vérifier, puis mise en ligne et nouveau PDF du plan.')
H('V9 : la carte et les routes')
L('<b>Fait et vu</b> : autoroutes, ponts de Tancarville et de Normandie, ponts routiers, 31 ronds-points, vaches et moutons, Aérotrain.','<b>Écrit, à voir</b> : entrées de tunnel d’autoroute, chevaux plus ronds, tirer le trait d’une ligne de bus pour ajouter un arrêt (prévu au départ pour la V11).','<b>Routes trop raides</b> : 28 avant, 12 maintenant. Il en reste à corriger.','<b>Grande carte</b> : calculée, 40 km sur 27,5 au lieu de 32 sur 22. Pas encore vue en 3D. Ta partie en cours doit suivre, pas encore essayé.','<b>Reste</b> : 121 lieux sur 260 mal placés, Alpes plus hautes, ranger les autoroutes dans la grande carte, contrôler le poids et la fluidité.')
H('V10 : les villes')
L('<b>Écrit, pas essayé</b> : voyageurs derrière les vitres.','<b>Reste</b> : les 30 villes nouvelles (4 planches faites), colombages à Troyes, arcades à Annecy, jardins de la Côte d’Azur.','<b>Reste</b> : vraies banlieues de Nice, Marseille et Reims, quartiers de Paris avec leurs rues, volets repeints.')
H('V11 : le jeu et le confort')
L('<b>Reste</b> : réglage de l’argent avec les parties automatiques, trois buts affichés, prévision avant de changer une ligne.','<b>Reste</b> : mode gaucher partout (déjà dans l’auto et les trains), eau plus belle, dernière image à l’ouverture.')
H('Vie sur la route : tes idées pour plus tard')
L('Vrais feux de signalisation, avec une amende si on les grille.','Stations-service où l’on amène son véhicule.','Véhicules qui se salissent et qu’il faut laver.')
H('V12 : la version finale')
L('Relire tout le plan ligne par ligne, avec tes messages et l’ancien jeu.','Faire ce qui manque ou n’est pas au niveau.','Remplacer l’ancien jeu, seulement quand le nouveau fait tout ce que l’ancien faisait.')
P('Le détail point par point est dans « Grand Depart - Plan detaille - version 18.pdf ». Il date du 27 décembre au soir : pour l’état des versions, c’est ce PDF-ci qui compte.')
def pied(k,d):k.setFont('N',8);k.setFillColor(C('#7a857d'));k.drawRightString(A4[0]-45,26,'Grand Départ, versions · page %d'%d.page)
SimpleDocTemplate('/tmp/pass/passation/Grand Depart - toutes les versions.pdf',pagesize=A4,leftMargin=45,rightMargin=45,topMargin=42,bottomMargin=46,title='Grand Départ : toutes les versions').build(F,onFirstPage=pied,onLaterPages=pied)
