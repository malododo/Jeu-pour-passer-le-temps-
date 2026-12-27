extends RefCounted
## « Quoi de neuf » : une petite fenetre apres chaque mise a jour, une seule fois, et toujours disponible dans les reglages.
const P := preload("res://pieces.gd")
const VERSION := "7"
const L := [
	["lieux", "De vraies villes", "Pâtés de maisons fermés, cours, jardins, maisons en pierre en montagne. La gare de Nice, et des réverbères de chaque époque."],
	["parcs", "Chaque rue a ses maisons", "Bien plus de modèles différents, avec perrons, treilles, marquises et cadrans solaires."],
	["cabines", "Cabines refaites", "Trains, trams et bus ont un vrai intérieur. Le bus se conduit comme une auto, d’arrêt en arrêt, portes comprises."],
	["tunnels", "Tunnels et bords de carte", "De vraies entrées en pierre. Autour de la carte, le pays continue, avec les pays voisins."],
	["nice", "Le monde libre", "Sur l’accueil : argent illimité, tous les véhicules, l’année de ton choix. Touche Admin pour tout essayer."],
	["marche", "Au volant", "Choisis ta rue de départ, bouge le plan avec les doigts, suis les flèches vertes. Boîte manuelle en option, dans Réglages."],
	["boutiques", "Plus doux et plus simple", "La carte glisse et zoome avec de l’élan. L’histoire d’abord, les leçons ensuite, pour la première partie seulement."],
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
