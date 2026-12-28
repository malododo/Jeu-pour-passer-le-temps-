extends RefCounted
## « Quoi de neuf » : une petite fenetre apres chaque mise a jour, une seule fois, et toujours disponible dans les reglages.
const P := preload("res://pieces.gd")
const VERSION := "8"
const L := [
	["cabines", "Des cabines comme en vrai", "Huit postes de conduite de train refaits, du foyer de la vapeur aux écrans du TGV, pupitre au centre."],
	["nice", "Toutes les gares", "Plus de cent bâtiments, posés le long de la rue que tu touches. Les maisons sont rachetées, et rendues si tu annules."],
	["tunnels", "Sous terre et plus longs", "Des gares souterraines avec leur bouche d’entrée, et des quais de 120 à 400 m que tu peux agrandir."],
	["marche", "Ponts et passages à niveau", "Quinze ponts selon l’époque, des barrières de 1900 à aujourd’hui, une 2e ou une 3e voie où tu veux."],
	["boutiques", "Fais passer la voie", "Le tracé est vert ou rouge. Touche la carte pour le faire passer ailleurs, sous un monument s’il le faut."],
	["cabines", "Le train express malin", "Une liaison express reprend les voies déjà posées et ne construit que le bout manquant. Les trains modernes ont une cabine à chaque bout."],
	["lieux", "Funiculaires et horaires", "Montmartre arrive au pied de la basilique. Chaque ligne a ses horaires : cadence, nuit et prochains départs."],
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
