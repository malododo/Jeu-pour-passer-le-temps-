extends RefCounted
## Pieces de l'interface verte : memes tailles et memes couleurs que le jeu d'origine.
const V := Color("1f3b34")
const N := Color("14251f")
const C := Color("fbf7ec")
const G := Color("e2b04a")
const R := Color("c4431f")
const T := Color("23302b")
const S := Color("5c655f")
const F := Color("ddd5c1")
const VE := Color("3f8f5b")
const JA := Color("d99a26")
const OR := Color("e8703a")
static var F4: Font
static var F6: Font
static var F7: Font
static var M8: Font
static var ombre_arrondi: Shader
static var icones := {}
static var images := {}
## vibration courte et son au toucher
static var au_toucher := Callable()

static var son := Callable()
static func toucher() -> void:
	if au_toucher.is_valid(): au_toucher.call()
	if son.is_valid(): son.call()
static func preparer() -> void:
	if F4: return
	F4 = load("res://polices/fira400.woff")
	F6 = load("res://polices/fira600.woff")
	F7 = load("res://polices/fira700.woff")
	M8 = load("res://polices/mont800.woff")
	ombre_arrondi = load("res://arrondi.gdshader")

static func boite(bg: Color, ray := 8, bord := Color.TRANSPARENT, ep := 0, ombre := 0, m := [0, 0, 0, 0]) -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = bg
	s.set_corner_radius_all(ray)
	s.corner_detail = 10
	s.anti_aliasing_size = 0.7
	if ep:
		s.border_color = bord
		s.set_border_width_all(ep)
	if ombre:
		s.shadow_color = Color(0.06, 0.1, 0.08, 0.32)
		s.shadow_size = ombre
		s.shadow_offset = Vector2(0, ombre * 0.4)
	s.content_margin_left = m[0]; s.content_margin_top = m[1]; s.content_margin_right = m[2]; s.content_margin_bottom = m[3]
	return s

static var gaucher := false    # la main qui joue, tenue a jour par barre.gd
static func texte(t: String, n := 12.5, gras := 0, c := T, plier := false) -> Label:
	var l := Label.new()
	l.text = t
	l.add_theme_font_override("font", [F4, F6, F7, M8][gras])
	l.add_theme_font_size_override("font_size", roundi(n))
	l.add_theme_color_override("font_color", c)
	l.add_theme_constant_override("line_spacing", 1)
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	if plier:
		l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		l.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		# jamais une lettre par ligne : un texte qui se plie garde au moins la place d'un mot
		l.custom_minimum_size.x = 64
	return l

static func rangee(L: Array, e := 7) -> HBoxContainer:
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", e)
	h.mouse_filter = Control.MOUSE_FILTER_IGNORE
	for c in L: if c: h.add_child(c)
	return h

static func colonne(L: Array, e := 9) -> VBoxContainer:
	var h := VBoxContainer.new()
	h.add_theme_constant_override("separation", e)
	h.mouse_filter = Control.MOUSE_FILTER_IGNORE
	for c in L: if c: h.add_child(c)
	return h

static func large(c: Control, p := 1.0) -> Control:
	c.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	c.size_flags_stretch_ratio = p
	return c

## bouton nu : le style est donne pour chaque etat, le doigt peut faire defiler la liste a travers lui
static func nu(f: Callable, st: StyleBox, sa: StyleBox = null) -> Button:
	var b := Button.new()
	b.focus_mode = Control.FOCUS_NONE
	b.mouse_filter = Control.MOUSE_FILTER_PASS
	for e in ["normal", "hover", "disabled", "focus"]: b.add_theme_stylebox_override(e, st)
	b.add_theme_stylebox_override("pressed", sa if sa else st)
	b.add_theme_stylebox_override("hover_pressed", sa if sa else st)
	if f.is_valid(): b.pressed.connect(func():
		if son.is_valid(): son.call()
		if au_toucher.is_valid(): au_toucher.call()
		f.call())
	return b

static func _police(b: Button, n: float, gras: int, c: Color) -> void:
	b.add_theme_font_override("font", [F4, F6, F7, M8][gras])
	b.add_theme_font_size_override("font_size", roundi(n))
	for e in ["font_color", "font_hover_color", "font_pressed_color", "font_hover_pressed_color", "font_focus_color", "font_disabled_color"]: b.add_theme_color_override(e, c)

## k : 1 rouge, 2 clair, 3 vert
static func bouton(t: String, f: Callable, k := 1, inactif := false, h := 34) -> Button:
	var bg: Color = [R, Color("efe8d6"), V][k - 1]
	var b := nu(f, boite(bg, 8, F, 1 if k == 2 else 0, 0, [11, 0, 11, 0]), boite(bg.darkened(0.1), 8, F, 1 if k == 2 else 0, 0, [11, 0, 11, 0]))
	_police(b, 13, 1, T if k == 2 else C)
	b.text = t
	b.custom_minimum_size.y = h
	b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	b.clip_text = false
	b.disabled = inactif
	if inactif: b.modulate.a = 0.42
	return b

## rangee de choix : une seule case verte
static func choix(Q: Array, cur, f: Callable, plein := false) -> PanelContainer:
	if not plein:
		var l := 0.0
		for q in Q: l += String(q[1]).length() * 7.0 + 18.0
		if l > 132.0: return menu(Q, cur, f)
	var p := PanelContainer.new()
	p.add_theme_stylebox_override("panel", boite(Color("ebe4d2"), 8, F, 0, 0, [3, 3, 3, 3]))
	var h := rangee([], 0)
	for q in Q:
		var on: bool = is_equal_approx(float(q[0]), float(cur)) if typeof(q[0]) in [TYPE_INT, TYPE_FLOAT] and typeof(cur) in [TYPE_INT, TYPE_FLOAT] else str(q[0]) == str(cur)
		var b := nu(f.bind(q[0]), boite(V if on else Color(V, 0), 6, F, 0, 0, [4, 0, 4, 0] if plein and Q.size() > 3 else [9, 0, 9, 0]))
		_police(b, 12.0 if plein and Q.size() > 3 else 12.5, 1, C if on else T)
		b.text = q[1]
		b.custom_minimum_size.y = 26
		b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		h.add_child(b)
	p.add_child(h)
	p.mouse_filter = Control.MOUSE_FILTER_PASS
	p.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	if plein: p.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	return p

static func _meme(a, b) -> bool:
	return is_equal_approx(float(a), float(b)) if typeof(a) in [TYPE_INT, TYPE_FLOAT] and typeof(b) in [TYPE_INT, TYPE_FLOAT] else str(a) == str(b)
## menu deroulant : une seule case montre le choix en cours, on appuie et la liste s'ouvre. Il n'elargit jamais un cadre.
static func menu(Q: Array, cur, f: Callable) -> PanelContainer:
	var p := PanelContainer.new()
	p.add_theme_stylebox_override("panel", boite(Color(V, 0), 8, F, 0, 0, [0, 0, 0, 0]))
	p.mouse_filter = Control.MOUSE_FILTER_PASS
	p.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	var nom := ""; var long := 0.0
	for q in Q:
		if _meme(q[0], cur): nom = String(q[1])
		long = maxf(long, F6.get_string_size(String(q[1]), HORIZONTAL_ALIGNMENT_LEFT, -1, 13).x)
	var b := nu(Callable(), boite(V, 8, F, 0, 0, [11, 0, 8, 0]), boite(V.lightened(0.1), 8, F, 0, 0, [11, 0, 8, 0]))
	b.custom_minimum_size = Vector2(minf(long, 104.0) + 40.0, 32)
	var t := large(texte(nom, 13, 1, C))
	t.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	t.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	garnir(b, rangee([t, icone('<path d="M6 9l6 6 6-6"/>', 14, C, 2.4)], 4), [11, 0, 8, 0])
	b.pressed.connect(func():
		if son.is_valid(): son.call()
		_derouler(b, Q, cur, f))
	p.add_child(b)
	return p
static var liste_ouverte: Control
static func replier() -> void:
	if liste_ouverte and is_instance_valid(liste_ouverte): liste_ouverte.queue_free()
	liste_ouverte = null
static func _derouler(b: Control, Q: Array, cur, f: Callable) -> void:
	replier()
	var haut: Control = b
	while haut.get_parent() is Control: haut = haut.get_parent()
	var v := Control.new()
	v.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	v.mouse_filter = Control.MOUSE_FILTER_STOP
	v.z_index = 20
	v.gui_input.connect(func(e): if (e is InputEventMouseButton or e is InputEventScreenTouch) and e.pressed: replier())
	haut.add_child(v)
	liste_ouverte = v
	var col := colonne([], 2)
	col.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	var ici := 0
	for i in Q.size():
		var q: Array = Q[i]; var on := _meme(q[0], cur)
		if on: ici = i
		var x := nu(func(): replier(); f.call(q[0]), boite(V if on else Color(V, 0), 7, F, 0, 0, [11, 0, 11, 0]), boite(V if on else Color("e4dcc6"), 7, F, 0, 0, [11, 0, 11, 0]))
		_police(x, 13.5, 1, C if on else T)
		x.text = q[1]
		x.alignment = HORIZONTAL_ALIGNMENT_LEFT
		x.custom_minimum_size.y = 36
		col.add_child(x)
	var d := ScrollContainer.new()
	d.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	d.vertical_scroll_mode = ScrollContainer.SCROLL_MODE_SHOW_NEVER
	d.scroll_deadzone = 8
	d.add_child(col)
	var pa := PanelContainer.new()
	pa.add_theme_stylebox_override("panel", boite(C, 10, N, 2, 9, [5, 5, 5, 5]))
	pa.add_child(d)
	v.add_child(pa)
	var r: Rect2 = haut.get_global_transform().affine_inverse() * b.get_global_rect()
	var H := haut.size.y
	var w := maxf(r.size.x, minf(190.0, col.get_combined_minimum_size().x + 14.0))
	var h := minf(Q.size() * 38.0 + 12.0, minf(H - 24.0, 240.0))
	d.custom_minimum_size = Vector2(w - 14.0, h - 14.0)
	# sous la case s'il y a la place, sinon au-dessus ; toujours en entier dans l'ecran
	var y := r.end.y + 4.0 if r.end.y + 4.0 + h < H - 8.0 else r.position.y - 4.0 - h
	pa.position = Vector2(clampf(r.end.x - w, 8.0, haut.size.x - w - 8.0), clampf(y, 8.0, H - h - 8.0))
	pa.size = Vector2(w, h)
	d.set_deferred("scroll_vertical", maxi(0, int(ici * 38.0 - h * 0.4)))
	pa.modulate.a = 0.0
	pa.create_tween().tween_property(pa, "modulate:a", 1.0, 0.1)

static func ligne() -> ColorRect:
	var r := ColorRect.new()
	r.color = F
	r.custom_minimum_size.y = 1
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return r

static func op(t: String, c: Control) -> HBoxContainer:
	# une question trop longue passe a la ligne : elle ne pousse jamais la reponse hors du cadre
	var l := texte(t, 13, 0, T, true)
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	l.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	return rangee([l, c], 6)

static func reglage(t: String, d: String, c: Control) -> HBoxContainer:
	return rangee([large(colonne([texte(t, 13.5, 1), texte(d, 12, 0, S, true)], 1)), c], 10)

static func titre(t: String) -> Label:
	return texte(t, 12.5, 2)

static func note(t: String) -> Label:
	return texte(t, 12, 0, S, true)

## un quatrieme element, une fonction : on touche le chiffre et il dit d'ou il vient
static var deplie := {}
static func _raison(boite: VBoxContainer, cle: String, f: Callable) -> void:
	if not deplie.has(cle): return
	var L: Array = f.call()
	var v := colonne([], 4)
	for q in L:
		if q is String: v.add_child(note(q)); continue
		var co: Color = {"po": Color("2c7345"), "ne": R}.get(q[2] if q.size() > 2 else "", T)
		v.add_child(rangee([large(texte(q[0], 12, 0, S, true)), texte(q[1], 12, 1, co)], 8))
	var p := PanelContainer.new()
	p.add_theme_stylebox_override("panel", boite_(Color("efe6cf"), 9, [10, 7, 10, 8]))
	p.add_child(v)
	p.name = "raison"
	p.mouse_filter = Control.MOUSE_FILTER_IGNORE
	boite.add_child(p)
static func boite_(c: Color, r: int, m: Array) -> StyleBoxFlat: return boite(c, r, Color.TRANSPARENT, 0, 0, m)
static func _basculer(boite: VBoxContainer, cle: String, f: Callable) -> void:
	var p := boite.get_node_or_null("raison")
	if p: boite.remove_child(p); p.queue_free()
	if deplie.has(cle): deplie.erase(cle)
	else:
		deplie.clear()
		for n in boite.get_tree().get_nodes_in_group("raisons"):
			var r := n.get_node_or_null("raison")
			if r: n.remove_child(r); r.queue_free()
		deplie[cle] = true
		_raison(boite, cle, f)
static func _point() -> Control:
	var l := texte("?", 11, 1, C)
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	var p := PanelContainer.new()
	p.add_theme_stylebox_override("panel", boite(Color("5b7a6c"), 8, Color.TRANSPARENT, 0, 0, [0, 0, 0, 0]))
	p.custom_minimum_size = Vector2(16, 16)
	p.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	p.mouse_filter = Control.MOUSE_FILTER_IGNORE
	p.add_child(l)
	return p
static var gros_t := 1.0          # la taille de texte choisie : un cadre mesure ses lignes avec elle
static func kv(L: Array) -> VBoxContainer:
	var v := colonne([], 5)
	for q in L:
		var co: Color = {"po": Color("2c7345"), "ne": R, "ja": Color("a8690a")}.get(q[2] if q.size() > 2 else "", T)
		# une ligne trop longue passe sur deux lignes : elle n'elargit jamais le cadre
		var lk: float = F4.get_string_size(String(q[0]), HORIZONTAL_ALIGNMENT_LEFT, -1, 12).x
		var lv: float = F6.get_string_size(String(q[1]), HORIZONTAL_ALIGNMENT_LEFT, -1, 12).x
		var serre := (lk + lv) * gros_t > (198.0 if q.size() < 4 else 142.0)
		var va := texte(q[1], 12.5, 1, co, serre)
		if serre:
			va.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
			va.size_flags_stretch_ratio = clampf(lv / maxf(lk, 1.0), 0.6, 1.8)
		var h := rangee([large(texte(q[0], 12.5, 0, S, serre)), va], 8)
		if q.size() < 4: v.add_child(h); continue
		h.add_child(_point())
		var b := colonne([], 5)
		b.add_to_group("raisons")
		var f: Callable = q[3]; var cle: String = q[0]
		var bt := garnir(nu(func(): _basculer(b, cle, f), boite(Color(1, 1, 1, 0), 7), boite(Color("efe6cf"), 7)), h)
		bt.custom_minimum_size.y = 26
		b.add_child(bt)
		_raison(b, cle, f)
		v.add_child(b)
	return v

static func chiffres(L: Array) -> Control:
	var h := rangee([], 6)
	var tout := colonne([h], 6)
	var serre: bool = L.size() > 2 and L.any(func(q): return q.size() > 3)
	tout.add_to_group("raisons")
	for q in L:
		var co: Color = {"po": Color("2c7345"), "ne": R}.get(q[2] if q.size() > 2 else "", T)
		var c := colonne([texte(q[0], 13 if serre else 14, 2, co), texte(q[1], 11.5 if serre else 12, 0, S)], 1)
		var la: float = maxf(c.get_child(0).get_minimum_size().x + (18.0 if q.size() > 3 else 0.0), c.get_child(1).get_minimum_size().x)
		if q.size() < 4: h.add_child(large(c)); continue
		var bas := rangee([], 3)
		var t: Node = c.get_child(0)
		c.remove_child(t); bas.add_child(t); bas.add_child(_point()); c.add_child(bas); c.move_child(bas, 0)
		var f: Callable = q[3]; var cle: String = q[1]
		var bt := garnir(nu(func(): _basculer(tout, cle, f), boite(Color(1, 1, 1, 0), 7), boite(Color("efe6cf"), 7)), c)
		bt.custom_minimum_size.y = 40
		h.add_child(large(bt))
		# chaque chiffre prend la place qu'il lui faut : ils ne se touchent jamais
		bt.size_flags_stretch_ratio = maxf(1.0, la)
		_raison(tout, cle, f)
	return tout

static func image(chemin: String) -> Texture2D:
	if not images.has(chemin): images[chemin] = load(chemin) if ResourceLoader.exists(chemin) else null
	return images[chemin]

## un gros fichier : celui de la derniere mise a jour, ou celui de l'appli
static func gros(nom: String) -> String:
	var e = JSON.parse_string(FileAccess.get_file_as_string("res://donnees/empreintes.json")) if FileAccess.file_exists("res://donnees/empreintes.json") else {}
	var c := "user://maj/%s.bin" % str(e.get(nom, "-"))
	return c if FileAccess.file_exists(c) else "res://donnees/" + nom

static var vig_ix := {}
static var vig_f: FileAccess
static func a_vignette(k: String) -> bool:
	if vig_ix.is_empty(): vig_ix = JSON.parse_string(FileAccess.get_file_as_string("res://donnees/vig.json"))
	return vig_ix.has(k)

## les affiches : pub0 a pub7 en entier, pi0 a pi7 le dessin seul
static func planche_pub() -> Texture2D:
	if not images.has("planche"):
		var im: Image = load("res://images/marques.jpg").get_image()
		if im.is_compressed(): im.decompress()
		im.generate_mipmaps()
		images["planche"] = ImageTexture.create_from_image(im)
	return images["planche"]
static func vignette(k: String) -> Texture2D:
	if k.begins_with("pub") or k.begins_with("pi"):
		if not images.has(k):
			var n := int(k.right(1))
			var im: Image = planche_pub().get_image()
			im.clear_mipmaps()
			im = im.get_region(Rect2i((n % 2) * 1024, (n / 2) * 256, 1024, 256) if k.begins_with("pub") else Rect2i((n % 2) * 1024 + 22, (n / 2) * 256 + 24, 286, 208))
			im.generate_mipmaps()
			images[k] = ImageTexture.create_from_image(im)
		return images[k]
	if not a_vignette(k): k = {"m": "m_mairie", "g": "l_gare", "b": "b_bus1", "v": "v_v230", "i": "i_usine", "a": "l_tour"}.get(k.left(1), "l_tour")
	var q := "vig:" + k
	if not images.has(q):
		if vig_f == null: vig_f = FileAccess.open(gros("vig.mp4"), FileAccess.READ)
		vig_f.seek(int(vig_ix[k][0]))
		var im := Image.new()
		im.load_jpg_from_buffer(vig_f.get_buffer(int(vig_ix[k][1])))
		im.generate_mipmaps()
		images[q] = ImageTexture.create_from_image(im)
	return images[q]

## image aux coins arrondis ; ray : un nombre ou [haut gauche, haut droite, bas droite, bas gauche]
static func photo(tex: Texture2D, l: float, h: float, ray = 7.0, gris := false) -> TextureRect:
	var r := TextureRect.new()
	r.texture = tex
	r.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	r.stretch_mode = TextureRect.STRETCH_SCALE
	r.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	r.custom_minimum_size = Vector2(l, h)
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var m := ShaderMaterial.new()
	m.shader = ombre_arrondi
	m.set_shader_parameter("rayons", Vector4(ray[0], ray[1], ray[2], ray[3]) if ray is Array else Vector4(ray, ray, ray, ray))
	m.set_shader_parameter("gris", 1.0 if gris else 0.0)
	if tex: m.set_shader_parameter("ratio", float(tex.get_width()) / tex.get_height())
	r.material = m
	r.resized.connect(func(): m.set_shader_parameter("taille", r.size))
	r.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	return r

## dessin au trait, 24 sur 24
static func icone(p: String, t := 20.0, c := C, ep := 1.7) -> TextureRect:
	var k := "%s|%s|%s|%s" % [p, t, c.to_html(), ep]
	if not icones.has(k):
		var im := Image.new()
		im.load_svg_from_string('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#%s" stroke-width="%s" stroke-linecap="round" stroke-linejoin="round">%s</svg>' % [c.to_html(false), ep, p], t / 24.0 * 4.0)
		im.generate_mipmaps()
		icones[k] = ImageTexture.create_from_image(im)
	var r := TextureRect.new()
	r.texture = icones[k]
	r.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	r.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	r.custom_minimum_size = Vector2(t, t)
	r.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	r.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return r
const CROIX := '<path d="M6 6l12 12M18 6L6 18"/>'
const DROITE := '<path d="M9 6l6 6-6 6"/>'
const CRAYON := '<path d="M4 20h4L19 9l-4-4L4 16z"/>'

## remplit un bouton avec un contenu libre
static func garnir(b: Button, c: Control, m := [0, 0, 0, 0]) -> Button:
	c.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	c.offset_left = m[0]; c.offset_top = m[1]; c.offset_right = -m[2]; c.offset_bottom = -m[3]
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	b.add_child(c)
	# la hauteur suit le contenu dans les deux sens : un texte plie se replie quand la largeur est connue
	var mini_ := b.custom_minimum_size.y
	var aj := func(): b.custom_minimum_size.y = maxf(mini_, c.get_combined_minimum_size().y + m[1] + m[3])
	aj.call()
	c.minimum_size_changed.connect(aj)
	return b

## carte a image et a titre
static func tuile(tex: Texture2D, t: String, d: String, f: Callable, gris := false, h := 46.0, on := false) -> Button:
	var bg := Color("fbeecb") if on else Color("f2ecdc")
	var b := nu(f, boite(bg, 9, G if on else F, 2 if on else 1), boite(bg.darkened(0.07), 9, G if on else F, 2 if on else 1))
	var i := photo(tex, 0, h, [8.0, 8.0, 0.0, 0.0], gris)
	i.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	var a := texte(t, 12, 1)
	a.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	a.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	# un nom long s'ecrit un peu plus petit au lieu d'etre coupe
	a.resized.connect(func():
		var n := 12.0
		if a.size.x < 24.0: return      # pas encore a sa place
		# plus long encore : deux lignes, jamais de points de suspension
		if F6.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, 21).x * 0.5 > a.size.x - 4.0:
			# coupe et plie a la fois, un texte perd sa hauteur : on ne garde que le pli
			a.text_overrun_behavior = TextServer.OVERRUN_NO_TRIMMING
			a.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; a.max_lines_visible = 2
			a.add_theme_constant_override("line_spacing", -2); a.add_theme_font_size_override("font_size", 11); return
		while n > 9.0 and F6.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, int(n * 2)).x * 0.5 > a.size.x - 4.0: n -= 0.5
		a.add_theme_font_size_override("font_size", int(n)))
	var L := [i, a]
	if d:
		var e := texte(d, 11.5, 0, S, true)
		e.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		L.append(cotes(e))
	garnir(b, colonne(L, 1), [1, 1, 1, 4])
	b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	return b

## un peu d'air a gauche et a droite : aucun mot ne touche le bord
static func cotes(c: Control, n := 7) -> MarginContainer:
	var m := MarginContainer.new()
	for k in ["margin_left", "margin_right"]: m.add_theme_constant_override(k, n)
	m.mouse_filter = Control.MOUSE_FILTER_IGNORE
	m.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	m.add_child(c)
	return m
static func grille(n: int, L: Array, e := 7) -> GridContainer:
	var g := GridContainer.new()
	g.columns = n
	g.add_theme_constant_override("h_separation", e)
	g.add_theme_constant_override("v_separation", e)
	g.mouse_filter = Control.MOUSE_FILTER_IGNORE
	for c in L: g.add_child(large(c))
	return g

## ligne de liste : image, titre, detail, et une fleche ou un chiffre a droite
static func rang(tex: Texture2D, t: String, d: String, droite, f: Callable, h := 40.0, suite := "") -> Control:
	var tt: Control = texte(t, 13, 1, T, true)
	if suite: tt = rangee([texte(t, 13, 1), texte(suite, 12, 0, S)], 7)
	var L := [photo(tex, roundf(h * 1.4), h) if tex else null, large(colonne([tt, texte(d, 12, 0, S, true) if d else null], 1))]
	if droite is String: L.append(texte(droite, 12.5, 1))
	elif droite is Control: L.append(droite)
	elif droite: L.append(icone(DROITE, 16, T))
	var h_ := rangee(L, 9)
	h_.get_child(1 if tex else 0).size_flags_vertical = Control.SIZE_SHRINK_CENTER
	if not f.is_valid(): return h_
	var b := nu(f, boite(Color(1, 1, 1, 0), 9), boite(Color("efe6cf"), 9))
	b.custom_minimum_size.y = 44
	return garnir(b, h_)

static func jauge(n: String, v: float, c = null) -> HBoxContainer:
	v = clampf(v, 0, 1)
	var fo := Panel.new()
	fo.add_theme_stylebox_override("panel", boite(Color("e4dcc8"), 3))
	fo.custom_minimum_size = Vector2(0, 6)
	fo.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	var u := Panel.new()
	u.add_theme_stylebox_override("panel", boite(c if c else VE if v > 0.62 else JA if v > 0.4 else R, 3))
	u.anchor_right = v
	u.anchor_bottom = 1
	fo.add_child(u)
	var a := texte(n, 12.5)
	a.custom_minimum_size.x = 76
	var e := texte("%d %%" % roundi(v * 100), 12, 0, S)
	e.custom_minimum_size.x = 32
	e.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	return rangee([a, large(fo), e], 7)

static func coche(ok: bool, t: String, d := "") -> HBoxContainer:
	var i := icone('<circle cx="12" cy="12" r="10" fill="#3f8f5b" stroke="none"/><path d="M7 12.4l3.4 3.4L17 9" stroke="#fff" stroke-width="2.4"/>' if ok else '<circle cx="12" cy="12" r="10" stroke="#8b9089" stroke-width="1.8"/>', 17)
	return rangee([i, texte(t, 12.5, 0, T, true), texte(d, 12, 1, Color("2c7345") if ok else S) if d else null], 8)

## une etoile de ligne : le rond au-dessus, le mot en dessous, jamais coupe
static func pastille(ok: bool, t: String) -> Control:
	var i := icone('<circle cx="12" cy="12" r="10" fill="#3f8f5b" stroke="none"/><path d="M7 12.4l3.4 3.4L17 9" stroke="#fff" stroke-width="2.4"/>' if ok else '<circle cx="12" cy="12" r="10" stroke="#8b9089" stroke-width="1.8"/>', 17)
	i.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	var l := texte(t, 11.5, 1 if ok else 0, Color("2c7345") if ok else S)
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	return large(colonne([i, l], 2))

static func palette(L: Array, cur: String, f: Callable, t := 26.0) -> HFlowContainer:
	var h := HFlowContainer.new()
	# des rangees pleines : 6 et 6 plutot que 7 et 5
	h.custom_minimum_size.x = (L.size() if L.size() <= 7 else ceili(L.size() / 2.0) if L.size() <= 14 else 7) * (t + 6.0) - 5.0
	h.add_theme_constant_override("h_separation", 6)
	h.add_theme_constant_override("v_separation", 6)
	for k in L:
		var on: bool = Color(k).to_html(false) == Color(cur).to_html(false)
		var b := nu(f.bind(k), boite(Color(k), 7, G if on else C, 3 if on else 2))
		b.custom_minimum_size = Vector2(t, t)
		h.add_child(b)
	return h

static func avis(c: Control) -> PanelContainer:
	var p := PanelContainer.new()
	p.add_theme_stylebox_override("panel", boite(Color("fbeecb"), 8, F, 0, 0, [10, 8, 10, 8]))
	p.add_child(c)
	return p

static func vider(n: Node) -> void:
	for c in n.get_children():
		n.remove_child(c)
		c.queue_free()

## 120 000
static func nb(n) -> String:
	var s := str(absi(roundi(n)))
	var o := ""
	while s.length() > 3:
		o = " " + s.right(3) + o
		s = s.left(-3)
	return ("− " if n < -0.5 else "") + s + o

static func eur(n) -> String:
	return nb(n) + " €"

## nom court d'un arret : sans la ville devant
static func court(n: String) -> String: return n.get_slice(" · ", 1) if n.contains(" · ") else n

## avant de quitter : rien ne doit rester en memoire apres la fermeture du moteur
static func fermer() -> void:
	son = Callable()
	au_toucher = Callable()
	icones.clear()
	images.clear()
	vig_ix.clear()
	vig_f = null
	F4 = null; F6 = null; F7 = null; M8 = null
	ombre_arrondi = null

const VOY := ["A", "E", "I", "O", "U", "É", "È", "Î", "Ï", "Œ", "Â", "Ô", "H", "Y"]
## « de » accorde : du Havre, des Andelys, d'Antibes, de Nice
static func de(n: String) -> String:
	if n.begins_with("Le "): return "du " + n.substr(3)
	if n.begins_with("Les "): return "des " + n.substr(4)
	return ("d’" if n.left(1) in VOY else "de ") + n
## « a, b et c »
static func liste(L: Array) -> String: return L[0] if L.size() == 1 else ", ".join(L.slice(0, -1)) + " et " + L[-1]
static func a_(n: String) -> String:
	if n.begins_with("Le "): return "au " + n.substr(3)
	if n.begins_with("Les "): return "aux " + n.substr(4)
	return "à " + n
