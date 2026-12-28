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

## l'affiche s'ouvre comme un rideau : le menu part a gauche, l'image a droite, la carte est derriere
var doux := not "--photos" in OS.get_cmdline_user_args()
var anim: Tween
func ouvrir_rideau() -> void:
	if not doux or not visible: visible = false; return
	_glisse(0.0, 1.0, 0.46, func(): visible = false; _mettre(0.0))
func fermer_rideau(fin: Callable) -> void:
	visible = true
	if not doux: fin.call(); return
	_mettre(1.0)
	_glisse(1.0, 0.0, 0.40, fin)
func _mettre(k: float) -> void:
	var L := size.x if size.x > 0 else get_viewport_rect().size.x
	gauche.offset_left = -270.0 * k; gauche.offset_right = 252.0 - 270.0 * k
	affiche.offset_left = 252.0 + (L - 252.0) * k; affiche.offset_right = (L - 252.0) * k
func _glisse(a: float, b: float, s: float, fin: Callable) -> void:
	if anim: anim.kill()
	mouse_filter = MOUSE_FILTER_IGNORE if b > a else MOUSE_FILTER_STOP
	anim = create_tween().set_ease(Tween.EASE_IN_OUT).set_trans(Tween.TRANS_CUBIC)
	anim.tween_method(_mettre, a, b, s)
	anim.tween_callback(func(): mouse_filter = MOUSE_FILTER_STOP; fin.call())
## un toucher passe la transition
func _input(e: InputEvent) -> void:
	if anim and anim.is_running() and (e is InputEventScreenTouch or e is InputEventMouseButton) and e.pressed: anim.custom_step(9.0)
## les lignes du menu arrivent l'une apres l'autre, a la place du cadre de mise a jour
func arriver() -> void:
	if not doux: return
	var i := 0
	for c in bas.get_children():
		c.modulate.a = 0.0
		var t := c.create_tween().set_ease(Tween.EASE_OUT)
		t.tween_interval(0.05 + 0.035 * i)
		t.tween_property(c, "modulate:a", 1.0, 0.22)
		i += 1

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
	# quatre lignes au plus : toutes les facons de commencer sont derriere « Nouvelle partie »
	L.append(["Nouvelle partie", jeu.panneaux.quelle_partie])
	if not ap.is_empty(): L.append(["Mes parties", jeu.panneaux.parties])
	L.append(["Réglages", jeu.panneaux.reglages])
	for i in L.size():
		if i: bas.add_child(P.ligne())
		var b := P.nu(L[i][1], P.boite(Color(1, 1, 1, 0), 8), P.boite(Color("efe6cf"), 8))
		b.custom_minimum_size.y = 44
		var tx := P.texte(L[i][0], 15, 1)
		tx.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		P.garnir(b, P.rangee([P.large(tx), P.icone(P.DROITE, 16, P.S)], 6), [14 if i or ap.is_empty() else 14, 0, 12, 0])
		bas.add_child(b)
	# le logo a cote du nom : tout tient, meme en grand texte, et rien n'est coupe en bas
	t.add_theme_font_size_override("font_size", 27)
	t.add_theme_constant_override("line_spacing", -7)
	logo.size_flags_vertical = SIZE_SHRINK_CENTER
	gauche.add_child(P.colonne([P.rangee([logo, t], 10), P.texte("Cent ans de voyages, 1900 à 2000", 13, 0, P.S), vide, bas], 5))
