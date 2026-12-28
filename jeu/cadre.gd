extends Control
## Un cadre : en-tete vert, contenu qui defile, pied. Petit a droite, ou grand au milieu avec des onglets.
const P := preload("res://pieces.gd")
signal ferme
var o := {}
var boite: PanelContainer
var defil: ScrollContainer
var dedans: VBoxContainer
var ident := ""

func _init() -> void:
	set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	mouse_filter = MOUSE_FILTER_IGNORE
	visible = false

func grand() -> bool: return visible and o.has("grand")

## les cadres arrivent et partent en douceur ; un cadre qui se rafraichit ne bouge pas
var doux := not "--photos" in OS.get_cmdline_user_args()
var anim: Tween
## l'ancien contenu s'efface dans son coin, sans jamais prendre un toucher
func _adieu(garder_voile: bool) -> void:
	if not doux or get_child_count() == 0 or get_parent() == null: return
	var g := Control.new()
	g.set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	g.mouse_filter = MOUSE_FILTER_IGNORE
	get_parent().add_child(g)
	get_parent().move_child(g, get_index())
	for c in get_children():
		if garder_voile and c is ColorRect: continue
		if c.is_queued_for_deletion(): continue
		var p: Vector2 = c.position; var s: Vector2 = c.size
		c.reparent(g, false)
		if not c is ColorRect: c.position = p; c.size = s
	g.propagate_call("set", ["mouse_filter", MOUSE_FILTER_IGNORE])
	var t := g.create_tween().set_ease(Tween.EASE_OUT).set_trans(Tween.TRANS_CUBIC)
	t.tween_property(g, "modulate:a", 0.0, 0.15)
	t.tween_callback(g.queue_free)
func _bonjour(change: bool, gr: bool) -> void:
	if not doux or not is_instance_valid(boite): return
	if anim: anim.kill()
	boite.pivot_offset = boite.size * 0.5
	boite.modulate.a = 0.0
	var x := boite.position
	anim = boite.create_tween().set_parallel().set_ease(Tween.EASE_OUT).set_trans(Tween.TRANS_CUBIC)
	anim.tween_property(boite, "modulate:a", 1.0, 0.14)
	if gr and not change:
		boite.scale = Vector2(0.95, 0.95)
		anim.tween_property(boite, "scale", Vector2.ONE, 0.22)
	else:
		# d'un cadre a l'autre, ou le cadre de droite : il glisse de sa place voisine
		boite.position = x + Vector2(22 if gr else 34, 0)
		anim.tween_property(boite, "position", x, 0.22)

func fermer() -> void:
	if not visible: return
	P.replier()
	_adieu(false)
	visible = false
	ident = ""
	P.vider(self)
	ferme.emit()

func montrer(id: String, titre: String, sous: String, L: Array, opt := {}) -> void:
	var garde := defil.scroll_vertical if visible and ident == id and is_instance_valid(defil) else 0
	P.preparer()
	var neuf := not visible or ident != id
	var change: bool = visible and ident != id and o.has("grand") and opt.has("grand")
	if neuf and visible: _adieu(change)
	P.vider(self)
	ident = id
	o = opt
	visible = true
	var gr: bool = o.has("grand")
	mouse_filter = MOUSE_FILTER_STOP if gr else MOUSE_FILTER_IGNORE
	if gr:
		var v := ColorRect.new()
		v.color = Color(0.078, 0.145, 0.122, 0.42)
		v.set_anchors_and_offsets_preset(PRESET_FULL_RECT)
		v.gui_input.connect(func(e): if e is InputEventMouseButton and e.pressed and not o.get("fixe", false): fermer())
		add_child(v)
	boite = PanelContainer.new()
	var st := P.boite(P.C, 13 if gr else 12, P.N, 2, 9, [2, 2, 2, 2])
	boite.add_theme_stylebox_override("panel", st)
	boite.mouse_filter = MOUSE_FILTER_STOP
	boite.clip_contents = false
	add_child(boite)
	# en-tete
	var tete := PanelContainer.new()
	var ts := P.boite(P.V, 0, P.N, 0, 0, [15 if gr else 11, 0, 0, 0])
	ts.corner_radius_top_left = 11 if gr else 10
	ts.corner_radius_top_right = ts.corner_radius_top_left
	tete.add_theme_stylebox_override("panel", ts)
	tete.custom_minimum_size.y = 44
	var nom: Control
	if gr:
		nom = P.rangee([P.texte(titre, 16, 2, P.C), P.texte(sous, 12.5, 0, Color("ccd6cc")) if sous else null], 10)
		for c in nom.get_children(): c.size_flags_vertical = SIZE_SHRINK_CENTER
	else:
		var tl := P.texte(titre, 14, 2, P.C)
		tl.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
		var ts_: Label = P.texte(sous, 11.5, 0, Color("ccd6cc")) if sous else null
		# un nom trop long se coupe : il n'elargit jamais le cadre
		if ts_: ts_.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
		nom = P.colonne([tl, ts_], 0)
		nom.alignment = BoxContainer.ALIGNMENT_CENTER
	P.large(nom)
	var h := P.rangee([o.get("devant"), nom], 8)
	for b in o.get("boutons", []): h.add_child(b)
	if not o.get("fixe", false):
		var x := P.nu(fermer, P.boite(Color(1, 1, 1, 0), 9), P.boite(Color(1, 1, 1, 0.12), 9))
		x.custom_minimum_size = Vector2(44, 44)
		P.garnir(x, P.icone(P.CROIX, 15))
		h.add_child(x)
	tete.add_child(h)
	# contenu
	defil = ScrollContainer.new()
	defil.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	defil.vertical_scroll_mode = ScrollContainer.SCROLL_MODE_SHOW_NEVER
	defil.scroll_deadzone = 8
	defil.size_flags_vertical = SIZE_EXPAND_FILL
	defil.size_flags_horizontal = SIZE_EXPAND_FILL
	var mg := MarginContainer.new()
	mg.size_flags_horizontal = SIZE_EXPAND_FILL
	mg.mouse_filter = MOUSE_FILTER_PASS
	var bord := 16 if gr else 11
	mg.add_theme_constant_override("margin_left", bord)
	mg.add_theme_constant_override("margin_right", bord)
	mg.add_theme_constant_override("margin_top", 13 if gr else 10)
	mg.add_theme_constant_override("margin_bottom", 13 if gr else 11)
	dedans = P.colonne(L, o.get("ecart", 9))
	mg.add_child(dedans)
	var tout: Control = mg
	if o.has("im"):
		var im := P.photo(o.im, 0, o.get("h", 74), 0.0)
		im.size_flags_horizontal = SIZE_EXPAND_FILL
		tout = P.colonne([im, mg], 0)
		tout.size_flags_horizontal = SIZE_EXPAND_FILL
	defil.add_child(tout)
	var corps: Control = defil
	if o.has("onglets"):
		var on := PanelContainer.new()
		var os := P.boite(Color("f0e9d7"), 0, P.F, 0, 0, [0, 8, 0, 8])
		os.corner_radius_bottom_left = 11
		os.border_width_right = 1
		os.border_color = P.F
		on.add_theme_stylebox_override("panel", os)
		on.custom_minimum_size.x = 124
		var col := P.colonne([], 0)
		for q in o.onglets:
			var ac: bool = q[0] == o.onglet
			var bs := P.boite(P.C if ac else Color(P.C, 0), 0, P.R, 0, 0, [13, 0, 0, 0])
			if ac:
				bs.border_width_left = 3
				bs.border_color = P.R
			var b := P.nu(o.choisir.bind(q[0]), bs)
			P._police(b, 13, 1, P.T if ac else P.S)
			b.text = q[1]
			b.alignment = HORIZONTAL_ALIGNMENT_LEFT
			b.custom_minimum_size.y = 44
			col.add_child(b)
		on.add_child(col)
		corps = P.rangee([on, defil], 0)
		corps.size_flags_vertical = SIZE_EXPAND_FILL
	var v2 := P.colonne([tete, corps], 0)
	if o.has("pied"):
		var pi := PanelContainer.new()
		var ps := P.boite(P.C, 0, P.F, 0, 0, [bord, 8, bord, 10])
		ps.border_width_top = 1
		ps.border_color = P.F
		ps.corner_radius_bottom_left = 11
		ps.corner_radius_bottom_right = 11
		pi.add_theme_stylebox_override("panel", ps)
		pi.add_child(o.pied)
		v2.add_child(pi)
	boite.add_child(v2)
	if gros_texte > 1.0:
		# le cadre ne s'elargit jamais : on prend le plus grand texte qui tient dedans
		var lm: float = (o.grand[0] if gr else o.get("large", 240.0)) - 4.0
		var base := {}
		for f: float in [gros_texte, 1.0 + (gros_texte - 1.0) * 0.7, 1.0 + (gros_texte - 1.0) * 0.4, 1.0]:
			_grossir(v2, f, base)
			# ce qui defile ne pousse pas le cadre : on mesure aussi son contenu, sinon un mot sortait a droite
			var dm := 0.0
			if not gr and is_instance_valid(defil): for c in defil.get_children(): if c is Control and not c is ScrollBar: dm = maxf(dm, c.get_combined_minimum_size().x)
			if v2.get_combined_minimum_size().x <= lm and dm <= lm: break
	_placer()
	if not tout.minimum_size_changed.is_connected(_placer): tout.minimum_size_changed.connect(_placer)
	if garde: _remonter.call_deferred(garde)
	if neuf: _bonjour(change, gr)

## la taille du texte choisie dans les reglages : le cadre garde sa largeur, le texte se coupe ou passe a la ligne
var gros_texte := 1.0:
	set(v): gros_texte = v; P.gros_t = v
func _grossir(n: Node, f: float, base: Dictionary) -> void:
	if n is Label or n is Button:
		if not base.has(n): base[n] = n.get_theme_font_size("font_size")
		n.add_theme_font_size_override("font_size", roundi(base[n] * f))
	for c in n.get_children(): _grossir(c, f, base)

func _remonter(v: int) -> void:
	await get_tree().process_frame
	if is_instance_valid(defil): defil.scroll_vertical = v

func _placer() -> void:
	if not visible or not is_instance_valid(boite): return
	var L := size.x if size.x > 0 else get_viewport_rect().size.x
	var H := size.y if size.y > 0 else get_viewport_rect().size.y
	if o.has("grand"):
		var w := minf(o.grand[0], L - 24)
		var h := minf(o.grand[1], H - 28)
		defil.custom_minimum_size = Vector2.ZERO
		# peu de choses a dire : le cadre se fait petit au lieu de montrer du vide. Avec des onglets il garde sa taille, sinon il sauterait de l'un a l'autre
		if not o.has("onglets"):
			var ph: float = o.pied.get_parent().get_combined_minimum_size().y if o.has("pied") and is_instance_valid(o.pied) and o.pied.get_parent() else 0.0
			h = minf(h, maxf(132.0, 48.0 + ph + defil.get_child(0).get_combined_minimum_size().y))
		boite.position = Vector2((L - w) / 2, clampf((H - h) / 2 - 10, 8, H - h - 8))
		boite.size = Vector2(w, h)
	else:
		var w: float = o.get("large", 240.0)
		var haut: float = o.get("haut", 52.0)
		var lib := H - haut - 8.0 - 48.0 - (52.0 if o.has("pied") else 0.0)
		defil.custom_minimum_size = Vector2(0, minf(defil.get_child(0).get_combined_minimum_size().y, lib))
		boite.size = Vector2(w, 0)
		# joueur gaucher : le cadre s'ouvre a gauche, le menu est a droite
		boite.position = Vector2(8.0 if get_parent() != null and P.gaucher else L - w - 8, haut)

func _notification(n: int) -> void:
	if n == NOTIFICATION_RESIZED: _placer()
