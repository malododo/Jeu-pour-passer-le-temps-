extends RefCounted
## « Quoi de neuf » : une petite fenetre apres chaque mise a jour, une seule fois, et toujours disponible dans les reglages.
const P := preload("res://pieces.gd")
const VERSION := "6"
const L := [
	["lieux", "Toute la France redessinée", "Des milliers d’immeubles et de maisons à la mode de chaque région, tout en rondeurs. Les grandes villes ont un vrai centre."],
	["nice", "Paris, Lyon, Marseille et Nice", "75 vrais lieux dessinés un par un : gares, palais, opéras, Fourvière, la Bastille, la Promenade."],
	["boutiques", "Un décor de rue tout neuf", "Arbres, lampadaires, terrasses, étals, jardins, potagers et vélos. Le jeu prend aussi moins de place."],
	["parcs", "Chaque chose à son époque", "Les grands immeubles n’arrivent qu’après 1954. Des squares avec bassins et jeux d’enfants partout."],
	["marche", "De nouveaux réglages", "Trois qualités d’image, conduite en penchant le téléphone, jauge d’essence, billets réduit et d’été, nouvelles triées."],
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
