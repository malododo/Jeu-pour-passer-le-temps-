extends RefCounted
## « Quoi de neuf » : une petite fenetre apres chaque mise a jour, une seule fois, et toujours disponible dans les reglages.
const P := preload("res://pieces.gd")
const VERSION := "12.1"
const L := [
	["carte12", "Une France deux fois plus grande", "64 km sur 44. Les villes s’étendent d’année en année : Cergy reste un village jusqu’en 1970. Plus de 50 000 maisons différentes, des routes plus douces, de vrais ponts. Il faut commencer une nouvelle partie."],
	["villes11", "Un jeu plus juste", "Le gain annoncé avant un achat suit les vraies rues, les compagnies rivales et ta réputation. Les aéroports amènent des voyageurs, Nice et Paris peuvent grandir, et chaque village peut avoir sa ligne. Le bouton retour du téléphone recule d’un pas, et deux questions ne se suivent plus."],
	["rames10", "TGV et TER comme les vrais", "Nez, hauteurs et couleurs refaits. Les rames s’achètent toutes faites, de 1 à 16 caisses selon le modèle. Les vieux trains quittent la boutique avec les années, les tiens continuent de rouler."],
	["express10", "Express de gare à gare", "Touche deux gares ou deux villes. Le jeu reprend tes voies et en ajoute à côté, jusqu’à trois. Le TGV a sa propre ligne, à une ou deux voies, et prend ses virages bien plus vite."],
	["trains9", "210 trains redessinés", "93 machines, 36 voitures et 81 wagons : vapeurs aux bielles qui bougent, autorails, TGV, wagons chargés pour de vrai. Les nouvelles voies montent plus doucement."],
	["carte9", "Une France bien plus grande", "Plus du double de surface : 48,8 km sur 33,5 km. De vraies montagnes, des champs entre les villes. Ta partie suit, gares et voies comprises."],
	["autos9", "184 véhicules redessinés", "81 autos, 28 bus et attelages, 35 bateaux, 40 trams et métros : lisses, ronds, avec portes, voiles et passagers. Les roues tournent enfin."],
	["lieux9", "59 nouveaux monuments", "Quarante petites villes ont le leur : Vézelay, Conques, Chinon, la mairie ronde d’Ambert. Le carnet de voyage passe à 48 lieux dans huit régions."],
	["champs9", "La campagne vit", "Tracteurs, vignes, tournesols, camping, au fil des saisons. Dix-sept espèces d’arbres, chacune dans sa région."],
	["ponts9", "Autoroutes et ronds-points", "Les autoroutes ouvrent à partir de 1955, les ronds-points à partir de 1974. Virages de route adoucis partout."],
	["feux9", "Feux tricolores", "Tout le monde s’arrête au rouge. Griller un feu coûte 90 €. Le plein se paie, l’auto se salit et se lave."],
	["rues9", "Des villes plus vraies", "Faubourgs, ruelles, villas sur les collines, autos dans toutes les rues. Pavés et terre claire avant le goudron. Plus de 50 000 maisons différentes."],
	["cadres10", "Des cadres plus simples", "Une fonction, un seul endroit. Menus déroulants, moins de texte, moins de vide. Et une vraie page de chargement animée."],
	["zones", "Trois buts et mode gaucher", "Trois buts à suivre, l’effet de chaque réglage annoncé avant, le temps pour rembourser un achat."],
]

static func montrer(jeu: Node3D, force: bool) -> void:
	if not force:
		if "--photos" in OS.get_cmdline_user_args() or jeu.partie.reglage("neuf_vu", "") == VERSION: return
	var C := []
	for q in L:
		var im: Texture2D = load("res://images/neuf/%s.jpg" % q[0]) if ResourceLoader.exists("res://images/neuf/%s.jpg" % q[0]) else null
		var tx := P.large(P.colonne([P.texte(q[1], 14.5, 1), P.texte(q[2], 12.5, 0, P.S, true)], 3))
		C.append(P.rangee([P.photo(im, 128, 72, 10.0), tx] if im else [tx], 12))
	var fin := func():
		jeu.partie.poser_reglage("neuf_vu", VERSION)
		jeu.cadre.fermer()
	jeu.cadre.montrer("neuf", "Quoi de neuf", "Mise à jour " + VERSION, C, {"grand": [470.0, 330.0], "pied": P.rangee([P.bouton("C’est parti", fin)])})
