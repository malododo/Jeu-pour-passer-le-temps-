extends RefCounted
## « Quoi de neuf » : une petite fenetre apres chaque mise a jour, une seule fois, et toujours disponible dans les reglages.
const P := preload("res://pieces.gd")
const VERSION := "6"
const L := [
	["nice", "Nice refaite à neuf", "Vraie ville pavée, colline du château, port, Promenade et casino sur l’eau : plus de 2 000 immeubles différents."],
	["boutiques", "Des rues vivantes", "36 sortes de boutiques avec leur vitrine et leur enseigne, et des terrasses devant les cafés."],
	["lieux", "Toute la France redessinée", "Maisons à la mode de chaque région, mairies, écoles, églises, halles et moulins, tout en rondeurs."],
	["parcs", "Des squares partout", "Bassins, manèges, jeux d’enfants et massifs de fleurs dans les villes."],
	["marche", "Des villes mieux remplies", "42 000 bâtiments de plus comblent les rues et les cours."],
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
