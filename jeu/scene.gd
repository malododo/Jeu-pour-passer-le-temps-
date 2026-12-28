extends Control
## Les scenes de l'histoire : un personnage parle, on touche pour continuer, « Passer » est toujours la.
const P := preload("res://pieces.gd")
var jeu: Node3D
var suite: Array = []
var n := 0
var fin := Callable()
var forcer := false

## qui parle, selon l'annee : la fille puis la petite-fille de Josephine, le fils de Delmas, un ministre par epoque
static func qui(k: String, an: int) -> Array:
	match k:
		"jo": return ["jo1", "Joséphine", "chef de gare à Mantes"] if an < 1930 else ["jo2", "Jeanne", "chef de gare, fille de Joséphine"] if an < 1962 else ["jo3", "Juliette", "chef de gare, petite-fille de Joséphine"]
		"em": return ["em1", "Émile", "mécanicien"] if an < 1930 else ["em2", "Émile", "chef d’atelier"] if an < 1955 else ["em3", "Lucien", "chef d’atelier, fils d’Émile"]
		"de": return ["de1", "Armand Delmas", "patron rival"] if an < 1938 else ["de2", "Paul Delmas", "patron rival, fils d’Armand"]
	return ["mi1", "Le ministre", "Paris"] if an < 1925 else ["mi2", "Le ministre", "Paris"] if an < 1950 else ["mi3", "Le ministre", "Paris"] if an < 1982 else ["mi4", "Le ministre", "Paris"]
static func visage(k: String, h: String, an: int) -> Texture2D: return load("res://images/visages/%s%s.webp" % [qui(k, an)[0], h])

## [personnage, humeur, texte, ville, distance]
const SCENES := [
	[["jo", "c", "L’Exposition ouvre ce matin ! Tout Paris est dehors, et toi, tu as un omnibus. On commence par une ligne ?", "Paris", 900.0],
	["em", "p", "Moi, c’est Émile. Les roues, les chevaux, bientôt les moteurs : tu les casses, je les répare.", "Paris", 420.0],
	["de", "p", "Armand Delmas. Mes diligences roulent depuis vingt ans. Il y a de la place pour deux… peut-être.", "Paris", 1600.0]],
	[["jo", "p", "Une diligence met la journée pour aller à la ville voisine. Avec des rails, c’est une heure.", "Mantes-la-Jolie", 1800.0],
	["mi", "p", "Le pays a besoin de lignes sûres. Des temps difficiles arrivent, tenez-vous prêt.", "Paris", 2600.0]],
	[["jo", "c", "C’est fini, on respire enfin. Et tout le monde veut voir la mer !", "Nice", 1500.0],
	["em", "p", "Regarde ces machines : elles ont tout donné. Donne-moi du temps, je les remets debout.", "Paris", 700.0],
	["de", "c", "Le luxe, voilà l’avenir ! Des fauteuils, du champagne, la Côte d’Azur. Tu me suis ?", "Cannes", 1200.0]],
	[["mi", "p", "Les grandes compagnies ne feront plus qu’une. À vous de choisir votre place.", "Paris", 2200.0],
	["jo", "p", "Maman disait toujours : une ligne ouverte, c’est un village qui tient. On fera avec peu.", "Mantes-la-Jolie", 900.0]],
	[["jo", "p", "Le pont de Rouen est par terre. Au Havre, il ne reste presque rien. On recommence ?", "Rouen", 1200.0],
	["mi", "p", "Le ciment, les rails, les machines : tout passera par vous. Le pays compte dessus.", "Le Havre", 1500.0],
	["em", "c", "Les 141 R arrivent par bateau ! Avec ça, on tire n’importe quoi.", "Le Havre", 700.0]],
	[["de", "c", "Tu as vu ces files d’autos ? Dans dix ans, plus personne ne prendra ton bus.", "Paris", 800.0],
	["jo", "f", "Ma grand-mère a ouvert cette gare. Ce n’est pas une voiture qui va la fermer.", "Mantes-la-Jolie", 900.0]],
	[["mi", "c", "Deux heures quarante entre Paris et Lyon ! Le monde entier nous regarde.", "Lyon", 2200.0],
	["em", "p", "Une machine pareille ne pardonne rien : une voie droite, propre, et un entretien parfait.", "Paris", 1200.0]],
	[["jo", "p", "On étouffe en ville. Et si on ramenait le tramway, comme en 1910 ?", "Rouen", 1100.0],
	["mi", "c", "En 1998, le monde entier vient jouer au football chez nous. Il faudra les transporter !", "Paris", 1300.0],
	["jo", "c", "Bientôt cent ans… Joséphine serait fière. Quel cadeau vas-tu laisser au pays ?", "Paris", 2600.0]]]
## qui apporte la nouvelle
const PORTE := {"panne": ["em", "p"], "pneu": ["em", "p"], "livraison": ["em", "f"], "vol": ["em", "f"], "afflux": ["jo", "c"], "neige": ["jo", "p"], "equipe": ["jo", "p"], "route": ["jo", "p"], "travaux": ["jo", "p"], "accident": ["jo", "f"], "greve": ["jo", "f"], "cheminots": ["mi", "f"], "carburant": ["mi", "p"], "vacances": ["jo", "c"],
	"chap0": ["de", "p"], "chap1": ["jo", "p"], "chap2": ["de", "c"], "chap4": ["mi", "p"], "chap5": ["jo", "f"], "chap6": ["mi", "p"], "chap7": ["mi", "c"]}

func _ready() -> void:
	set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	mouse_filter = MOUSE_FILTER_STOP
	visible = false
	gui_input.connect(func(e): if e is InputEventMouseButton and e.pressed: avancer())

func ouvrir(i: int, apres: Callable) -> bool:
	if "--photos" in OS.get_cmdline_user_args() and not forcer: return false
	if not jeu.partie.g.has("scenes"): jeu.partie.g.scenes = {}
	if jeu.partie.g.scenes.has(str(i)) or i >= SCENES.size(): return false
	jeu.partie.g.scenes[str(i)] = 1
	suite = SCENES[i]
	n = 0
	fin = apres
	visible = true
	jeu.partie.retenue = true
	jeu.barre.visible = false
	jeu.ui.visible = false
	_montrer()
	return true

func avancer() -> void:
	n += 1
	if n < suite.size(): _montrer()
	else: fermer()
func fermer() -> void:
	visible = false
	P.vider(self)
	jeu.barre.visible = true
	jeu.ui.visible = true
	jeu.partie.retenue = false
	if fin.is_valid(): fin.call()

func _montrer() -> void:
	P.vider(self)
	var s: Array = suite[n]
	var an: int = jeu.partie.an()
	var q := qui(s[0], an)
	for v in jeu.li.villes: if v.nom == s[3]: jeu.voir(v.x, v.z, s[4]); break
	var ombre := ColorRect.new()
	ombre.color = Color(0.078, 0.145, 0.122, 0.22)
	ombre.set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	ombre.mouse_filter = MOUSE_FILTER_IGNORE
	add_child(ombre)
	var pas := P.bouton("Passer", fermer, 3, false, 32)
	add_child(pas)
	pas.set_anchors_and_offsets_preset(PRESET_TOP_RIGHT)
	pas.offset_left = -96; pas.offset_right = -20; pas.offset_top = 14; pas.offset_bottom = 46
	var carte := PanelContainer.new()
	carte.add_theme_stylebox_override("panel", P.boite(P.C, 14, P.N, 2, 9, [176, 14, 20, 14]))
	carte.mouse_filter = MOUSE_FILTER_IGNORE
	add_child(carte)
	carte.set_anchors_and_offsets_preset(PRESET_BOTTOM_WIDE)
	var mg := maxf(20.0, (size.x - 730.0) * 0.5)
	carte.offset_left = mg; carte.offset_right = -mg; carte.offset_top = -172; carte.offset_bottom = -26
	var cont := P.bouton("Continuer" if n < suite.size() - 1 else "En route", avancer, 1, false, 32)
	cont.size_flags_horizontal = SIZE_SHRINK_END
	cont.custom_minimum_size.x = 152
	var nom := P.texte(q[1], 17, 2)
	var tx := P.texte("« %s »" % s[2], 15, 0, P.T, true)
	tx.size_flags_vertical = SIZE_EXPAND_FILL
	carte.add_child(P.colonne([P.rangee([nom, P.large(P.texte(q[2], 12, 0, P.S)), P.texte("%d sur %d" % [n + 1, suite.size()], 12, 0, P.S)], 9), tx, cont], 6))
	# le portrait deborde du cadre, comme sur la maquette
	var bord := PanelContainer.new()
	bord.add_theme_stylebox_override("panel", P.boite(P.N, 26, P.N, 0, 6, [3, 3, 3, 3]))
	bord.mouse_filter = MOUSE_FILTER_IGNORE
	bord.add_child(P.photo(visage(s[0], s[1], an), 134, 134, 23.0))
	add_child(bord)
	bord.set_anchors_and_offsets_preset(PRESET_BOTTOM_LEFT)
	bord.offset_left = mg + 18; bord.offset_right = mg + 158; bord.offset_top = -236; bord.offset_bottom = -96
	bord.pivot_offset = Vector2(70, 140)
	bord.scale = Vector2(0.86, 0.86)
	create_tween().tween_property(bord, "scale", Vector2.ONE, 0.28).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
