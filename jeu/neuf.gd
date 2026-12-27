extends RefCounted
## « Quoi de neuf » : une petite fenetre apres chaque mise a jour, une seule fois, et toujours disponible dans les reglages.
const P := preload("res://pieces.gd")
const VERSION := "7.1"
const L := [
	["marche", "Une conduite sans secousse", "L’image suit l’auto en douceur. La direction tient mieux, et l’écran est plus léger."],
	["cabines", "Trains plus vrais", "Le signal en cabine change par grandes portions. Le klaxon s’entend, et un bouton rouge arrête tout en urgence."],
	["boutiques", "Bus et TGV", "Les bus articulés se plient dans les virages. Les voitures du TGV se touchent, avec une motrice à chaque bout."],
	["nice", "Un accueil plus simple", "Le monde libre est rangé dans Nouvelle partie. La carte garde son élan quand tu la lances."],
	["lieux", "La mise à jour 7", "De vraies villes, chaque rue avec ses maisons, les tunnels en pierre et les pays voisins autour de la carte."],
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
