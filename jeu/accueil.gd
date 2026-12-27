extends Control
## L'accueil : l'affiche de voyage a droite, le logo, le titre et le menu a gauche.
const P := preload("res://pieces.gd")
var jeu: Node3D
var col: VBoxContainer
var gauche: PanelContainer
var affiche: TextureRect
var bas: VBoxContainer

func _ready() -> void:
	P.preparer()
	set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	mouse_filter = MOUSE_FILTER_STOP
	affiche = TextureRect.new()
	affiche.texture = load("res://images/accueil.jpg")
	affiche.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	affiche.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	affiche.set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	affiche.offset_left = 252
	affiche.clip_contents = true
	affiche.mouse_filter = MOUSE_FILTER_IGNORE
	add_child(affiche)
	gauche = PanelContainer.new()
	var s := P.boite(P.C, 0, P.N, 0, 0, [18, 20, 18, 14])
	s.border_width_right = 1
	s.border_color = P.N
	gauche.add_theme_stylebox_override("panel", s)
	gauche.set_anchors_and_offsets_preset(PRESET_LEFT_WIDE)
	gauche.offset_right = 252
	add_child(gauche)
	menu()

func menu() -> void:
	P.vider(gauche)
	var logo := P.photo(load("res://images/logo.webp"), 50, 50, 12.0)
	logo.size_flags_horizontal = SIZE_SHRINK_BEGIN
	var t := P.texte("GRAND\nDÉPART", 38, 3, P.V)
	t.add_theme_constant_override("line_spacing", -9)
	var vide := Control.new()
	vide.size_flags_vertical = SIZE_EXPAND_FILL
	vide.mouse_filter = MOUSE_FILTER_IGNORE
	bas = P.colonne([], 0)
	var L := []
	var ap: Dictionary = jeu.partie.apercu()
	if not ap.is_empty():
		L.append(["Continuer", jeu.continuer])
		L.append(["Mes parties", jeu.panneaux.parties])
	L.append(["Nouvelle partie", jeu.panneaux.nouvelle])
	L.append(["Monde libre", jeu.admin.ouvrir])
	L.append(["Scénarios et défi du jour", jeu.panneaux.scenarios])
	L.append(["Réglages", jeu.panneaux.reglages])
	for i in L.size():
		if i: bas.add_child(P.ligne())
		var b := P.nu(L[i][1], P.boite(Color(1, 1, 1, 0), 8), P.boite(Color("efe6cf"), 8))
		b.custom_minimum_size.y = 44 if L.size() < 6 else 41
		var tx := P.texte(L[i][0], 15, 1)
		tx.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		P.garnir(b, P.rangee([P.large(tx), P.icone(P.DROITE, 16, P.S)], 6), [14 if i or ap.is_empty() else 14, 0, 12, 0])
		bas.add_child(b)
	if L.size() > 5:
		# six lignes : le logo passe a cote du nom, tout tient sans rien couper
		t.add_theme_font_size_override("font_size", 27)
		t.add_theme_constant_override("line_spacing", -7)
		logo.size_flags_vertical = SIZE_SHRINK_CENTER
		gauche.add_child(P.colonne([P.rangee([logo, t], 10), P.texte("Cent ans de voyages, 1900 à 2000", 13, 0, P.S), vide, bas], 5))
		return
	gauche.add_child(P.colonne([logo, t, P.texte("Cent ans de voyages, 1900 à 2000", 13, 0, P.S), vide, bas], 6))
