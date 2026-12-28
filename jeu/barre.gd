extends Control
## Barres du jeu : argent et date a gauche, vitesses, cloche et reglages a droite, menu sur le cote, boutons ronds.
const P := preload("res://pieces.gd")
var jeu: Node3D
var argent: Label
var date: Label
var voyag: Label
var vit := []
var pastille: PanelContainer
var pastille_n: Label
var dock := {}
var dock_b: PanelContainer
var ronds: Control
var aide: PanelContainer
var aide_t: RichTextLabel
var aide_fin := 0.0
var droite: PanelContainer
var rond_niv: Control
var but: PanelContainer
var recul: Button
var recul_t: Label
var but_l := []            # les trois buts : [texte, part faite]
var but_o := false         # deplies ou non
var but_ferme := 0.0
var but_v: VBoxContainer
const IC := {
	"construire": ["Construire", '<path d="M12.5 10.5l2.5-2.5 6 8.5-2.5 2.5z" fill="#e2b04a"/><path d="M4 10.5L10.5 4l6 2.5-4.5 5-2-1-2.5 2.5z" fill="#8fa6a0"/>'],
	"lignes": ["Lignes", '<path d="M5 18C7 6 16 18 19 6"/><circle cx="5" cy="18" r="2.5" fill="#e8703a"/><circle cx="12" cy="12" r="2.2" fill="#fbf7ec"/><circle cx="19" cy="6" r="2.5" fill="#e8703a"/>'],
	"vehicules": ["Véhicules", '<path d="M3 5h8v11H3z" fill="#5d9a78"/><path d="M11 10h8q2 0 2 3v3H11z" fill="#5d9a78"/><path d="M16 10V6h2.5v4M5.5 8h3v3h-3z"/><circle cx="6.5" cy="18.5" r="2" fill="#e2b04a"/><circle cx="12.5" cy="18.5" r="2" fill="#e2b04a"/><circle cx="18" cy="18.5" r="2" fill="#e2b04a"/>'],
	"histoire": ["Histoire", '<path d="M12 6Q7 3 3 5v14q4-2 9 1 5-3 9-1V5q-4-2-9 1z" fill="#8f4a32"/><path d="M12 6v14"/>'],
	"compagnie": ["Compagnie", '<path d="M4 10h16v10H4z" fill="#47708a"/><path d="M2.5 10L12 4l9.5 6z" fill="#e8703a"/><path d="M10 20v-5h4v5"/>']}

func _chip() -> StyleBoxFlat: return P.boite(P.V, 10, P.N, 2, 5, [12, 0, 12, 0])

var adm: Button
func _ready() -> void:
	P.preparer()
	set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	mouse_filter = MOUSE_FILTER_IGNORE
	# a gauche : argent, date, voyageurs
	var g := PanelContainer.new()
	g.add_theme_stylebox_override("panel", _chip())
	g.position = Vector2(8, 8)
	g.custom_minimum_size.y = 36
	g.mouse_filter = MOUSE_FILTER_STOP
	argent = P.texte("", 15, 2, P.C)
	date = P.texte("", 14, 0, Color("dfe5da"))
	voyag = P.texte("0", 14, 0, P.C)
	var sep := ColorRect.new()
	sep.color = Color("51695f")
	sep.custom_minimum_size = Vector2(1, 18)
	sep.size_flags_vertical = SIZE_SHRINK_CENTER
	rond_niv = Control.new()
	rond_niv.custom_minimum_size = Vector2(26, 26)
	rond_niv.mouse_filter = MOUSE_FILTER_STOP
	rond_niv.draw.connect(_dessiner_niv)
	rond_niv.gui_input.connect(func(e): if e is InputEventMouseButton and e.pressed: jeu.panneaux.onglet_co = "obj"; jeu.panneaux.ouvrir("compagnie"))
	var h := P.rangee([rond_niv, argent, date, sep, P.rangee([P.icone('<circle cx="12" cy="8" r="4" fill="#fbf7ec" stroke="none"/><path d="M4.500 20q0-7 7.500-7t7.500 7z" fill="#fbf7ec" stroke="none"/>', 14), voyag], 5)], 10)
	for c in h.get_children(): c.size_flags_vertical = SIZE_SHRINK_CENTER
	g.add_child(h)
	add_child(g)
	# le but le plus proche, en petit dessous
	but = PanelContainer.new()
	but.add_theme_stylebox_override("panel", P.boite(Color(P.V, 0.82), 9, P.N, 1, 3, [9, 0, 9, 0]))
	but.position = Vector2(8, 48)
	but.custom_minimum_size.y = 24
	but.mouse_filter = MOUSE_FILTER_STOP
	# un doigt : les trois buts se deplient ; un autre : l'histoire
	but.gui_input.connect(func(e):
		if not (e is InputEventMouseButton and e.pressed): return
		if but_o or but_l.size() < 2: but_o = false; jeu.panneaux.basculer("histoire")
		else: but_o = true; but_ferme = Time.get_ticks_msec() / 1000.0 + 9.0
		_buts())
	but_v = P.colonne([], 3)
	but_v.alignment = BoxContainer.ALIGNMENT_CENTER
	but_v.mouse_filter = MOUSE_FILTER_IGNORE
	but.add_child(but_v)
	add_child(but)
	# revenir en arriere, trente secondes
	recul = P.nu(func(): jeu.annuler(), P.boite(P.V, 12, P.N, 2, 5), P.boite(Color("2c5147"), 12, P.N, 2, 5))
	recul.set_anchors_and_offsets_preset(PRESET_BOTTOM_LEFT)
	recul.offset_left = 76; recul.offset_right = 196; recul.offset_top = -44; recul.offset_bottom = -10
	recul_t = P.texte("Annuler", 13, 1, P.C)
	P.garnir(recul, P.rangee([P.icone('<path d="M8 5L3.500 9.500 8 14" /><path d="M4 9.500h9a6 6 0 0 1 0 12h-3"/>', 16), recul_t], 7), [11, 0, 11, 0])
	recul.visible = false
	add_child(recul)
	# a droite : 224 de large, comme demande
	droite = PanelContainer.new()
	droite.add_theme_stylebox_override("panel", P.boite(P.V, 10, P.N, 2, 5, [3, 0, 3, 0]))
	droite.set_anchors_and_offsets_preset(PRESET_TOP_RIGHT)
	droite.offset_left = -232; droite.offset_right = -8; droite.offset_top = 8; droite.offset_bottom = 44
	var hd := P.rangee([], 0)
	for v in 5:
		var b := P.nu(jeu.partie.regler.bind(v), P.boite(Color(1, 1, 1, 0), 7))
		b.size_flags_horizontal = SIZE_EXPAND_FILL
		b.custom_minimum_size.y = 32
		var ca := PanelContainer.new()
		ca.custom_minimum_size = Vector2(29, 26)
		var c: Control = P.icone('<path d="M8 6v12M16 6v12"/>', 15, P.C, 2.6) if v == 0 else P.texte("%d×" % v, 14, 1, P.C)
		if v:
			c.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
			c.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		ca.add_child(c)
		var ce := CenterContainer.new()
		ce.add_child(ca)
		ca.mouse_filter = MOUSE_FILTER_IGNORE
		P.garnir(b, ce)
		hd.add_child(b)
		vit.append([ca, c])
	for q in [["cloche", '<path d="M6 17V11a6 6 0 0 1 12 0v6l1.500 1.500h-15z"/><path d="M10 21h4"/>', func(): jeu.panneaux.basculer("notifications")], ["reglages", '<circle cx="12" cy="12" r="3.4"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.200 2.200M16.200 16.200l2.200 2.200M5.600 18.400l2.200-2.200M16.200 7.800l2.200-2.200"/><circle cx="12" cy="12" r="6.200"/>', func(): jeu.panneaux.basculer("reglages")]]:
		var b := P.nu(q[2], P.boite(Color(1, 1, 1, 0), 7), P.boite(Color(1, 1, 1, 0.14), 7))
		b.size_flags_horizontal = SIZE_EXPAND_FILL
		b.custom_minimum_size.y = 32
		var ce := CenterContainer.new()
		ce.add_child(P.icone(q[1], 19))
		P.garnir(b, ce)
		if q[0] == "cloche":
			pastille = PanelContainer.new()
			pastille.add_theme_stylebox_override("panel", P.boite(P.OR, 8, P.V, 0, 0, [4, 0, 4, 0]))
			pastille_n = P.texte("1", 10, 2, Color.WHITE)
			pastille_n.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
			pastille.add_child(pastille_n)
			pastille.position = Vector2(17, 0)
			pastille.custom_minimum_size = Vector2(16, 15)
			pastille.mouse_filter = MOUSE_FILTER_IGNORE
			b.add_child(pastille)
		hd.add_child(b)
	droite.add_child(hd)
	add_child(droite)
	# le monde libre : un bouton Admin sous la pilule
	adm = P.nu(func(): jeu.panneaux.basculer("admin"), P.boite(P.G, 10, P.N, 2, 4), P.boite(P.G.lightened(0.15), 10, P.N, 2, 4))
	adm.set_anchors_and_offsets_preset(PRESET_TOP_RIGHT)
	adm.offset_left = -86; adm.offset_right = -8; adm.offset_top = 50; adm.offset_bottom = 80
	var ta := P.texte("Admin", 13, 1, P.N)
	ta.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	ta.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	P.garnir(adm, ta)
	add_child(adm)
	# menu de cote
	dock_b = PanelContainer.new()
	var ds := P.boite(P.V, 10, P.N, 2, 5, [0, 4, 0, 4])
	dock_b.add_theme_stylebox_override("panel", ds)
	dock_b.anchor_top = 0.5; dock_b.anchor_bottom = 0.5
	dock_b.offset_left = 8; dock_b.offset_right = 66; dock_b.offset_top = -100; dock_b.offset_bottom = 144
	var v := P.colonne([], 0)
	for k in IC:
		var b := P.nu(func(): jeu.panneaux.basculer(k), P.boite(Color(1, 1, 1, 0), 0))
		b.custom_minimum_size = Vector2(54, 47)
		var t := P.texte(IC[k][0], 10, 1, P.C)
		t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		var co := P.colonne([P.icone(IC[k][1], 22), t], 1)
		co.alignment = BoxContainer.ALIGNMENT_CENTER
		P.garnir(b, co)
		v.add_child(b)
		dock[k] = b
	dock_b.add_child(v)
	add_child(dock_b)
	# boutons ronds : nord, carte
	ronds = Control.new()
	ronds.set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	ronds.mouse_filter = MOUSE_FILTER_IGNORE
	add_child(ronds)
	var y := -46.0
	for q in [['<path d="M3.500 6.500l5.500-2 6 2 5.500-2v13l-5.500 2-6-2-5.500 2z"/><path d="M9 4.500v13M15 6.500v13"/>', func(): jeu.panneaux.basculer("carte")], ['<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="2.200" fill="#fbf7ec"/><path d="M4 11h6M14 11h6M12 14.500v6"/>', func(): jeu.panneaux.ouvrir("garage")], ['<path d="M12 3l3.500 9h-7z" fill="#e8703a" stroke="none"/><path d="M12 21l-3.500-9h7z" fill="#fbf7ec" stroke="none"/>', func(): jeu.nord()]]:
		var b := P.nu(q[1], P.boite(P.V, 18, P.N, 2, 5), P.boite(Color("35574c"), 18, P.N, 2, 5))
		b.set_anchors_and_offsets_preset(PRESET_BOTTOM_RIGHT)
		b.offset_left = -44; b.offset_right = -8; b.offset_top = y; b.offset_bottom = y + 36
		var ce := CenterContainer.new()
		ce.add_child(P.icone(q[0], 19))
		P.garnir(b, ce)
		ronds.add_child(b)
		y -= 44
	# phrase d'aide
	aide = PanelContainer.new()
	aide.add_theme_stylebox_override("panel", P.boite(P.V, 10, P.N, 2, 5, [14, 7, 14, 7]))
	aide.mouse_filter = MOUSE_FILTER_IGNORE
	aide_t = RichTextLabel.new()
	aide_t.bbcode_enabled = true
	aide_t.fit_content = true
	aide_t.scroll_active = false
	aide_t.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	aide_t.mouse_filter = MOUSE_FILTER_IGNORE
	aide_t.add_theme_font_override("normal_font", P.F4)
	aide_t.add_theme_font_override("bold_font", P.F6)
	aide_t.add_theme_font_size_override("normal_font_size", 13)
	aide_t.add_theme_font_size_override("bold_font_size", 13)
	aide_t.add_theme_color_override("default_color", P.C)
	aide.add_child(aide_t)
	aide.visible = false
	add_child(aide)
	jeu.partie.change.connect(maj)
	maj()

func dire(t: String, duree := 0.0) -> void:
	aide.visible = t != ""
	if t == "": return
	aide_t.text = "[center]" + t.replace("<b>", "[b][color=#e2b04a]").replace("</b>", "[/color][/b]") + "[/center]"
	var l := minf(minf(560.0, size.x - 180.0 - (240.0 if jeu.panneaux.petit() else 0.0)), P.F4.get_string_size(t.replace("<b>", "").replace("</b>", ""), HORIZONTAL_ALIGNMENT_LEFT, -1, 13).x + 12.0)
	aide_t.custom_minimum_size.x = l
	aide.size = Vector2.ZERO
	aide_fin = Time.get_ticks_msec() / 1000.0 + duree if duree > 0 else 0.0
	_caler.call_deferred()

var mots: VBoxContainer
func message(t: String, genre := "") -> void:
	if mots == null:
		mots = P.colonne([], 5)
		mots.set_anchors_and_offsets_preset(PRESET_BOTTOM_WIDE)
		mots.grow_vertical = GROW_DIRECTION_BEGIN
		mots.alignment = BoxContainer.ALIGNMENT_END
		add_child(mots)
	var g_: bool = gau_vu == true; var la: float = 248.0 if jeu.panneaux.petit() else 8.0
	mots.offset_left = la if g_ else 74.0
	mots.offset_right = -74.0 if g_ else -la
	mots.offset_bottom = -52
	mots.offset_top = -52
	var p := PanelContainer.new()
	var c: Color = {"bon": Color("2c6e46"), "mal": Color("8e2f16")}.get(genre, P.V)
	p.add_theme_stylebox_override("panel", P.boite(c, 10, c.darkened(0.5), 2, 5, [14, 7, 14, 7]))
	p.add_child(P.texte(t, 13, 0, Color.WHITE))
	p.size_flags_horizontal = SIZE_SHRINK_CENTER
	p.mouse_filter = MOUSE_FILTER_IGNORE
	mots.add_child(p)
	while mots.get_child_count() > 3: mots.remove_child(mots.get_child(0))
	var tw := p.create_tween()
	tw.tween_interval(2.4)
	tw.tween_property(p, "modulate:a", 0.0, 0.4)
	tw.tween_callback(p.queue_free)

func _caler() -> void:
	aide.size = Vector2.ZERO
	var z := 66.0
	var d := size.x - (248.0 if jeu.panneaux.petit() else 0.0)
	# jamais par-dessus le bouton « Annuler »
	if gau_vu == true: z = size.x - d; d = size.x - 66.0
	aide.position = Vector2((z + d - aide.size.x) / 2.0, size.y - aide.size.y - 10 - (recul.size.y + 8.0 if recul.visible else 0.0))
	if mots: mots.offset_bottom = -52.0 - (recul.size.y + 8.0 if recul.visible else 0.0)

func _process(_dt: float) -> void:
	var re: int = jeu.partie.memo_reste()
	if recul.visible != (re > 0): recul.visible = re > 0; _caler.call_deferred()
	if re > 0: recul_t.text = "Annuler, %d s" % re
	if but_o and Time.get_ticks_msec() / 1000.0 > but_ferme: but_o = false; _buts()
	if aide.visible and aide_fin > 0 and Time.get_ticks_msec() / 1000.0 > aide_fin: aide.visible = false

## le niveau dans un rond, et l'anneau qui se remplit
func _dessiner_niv() -> void:
	var g: Dictionary = jeu.partie.g
	var N: Array = jeu.partie.NIVEAUX
	var i := clampi(int(g.get("niveau", 1)), 1, N.size())
	var f := 1.0 if i == N.size() else clampf((g.get("xp", 0.0) - N[i - 1][1]) / float(N[i][1] - N[i - 1][1]), 0.0, 1.0)
	var c := Vector2(13, 13)
	rond_niv.draw_arc(c, 11, 0, TAU, 40, Color("51695f"), 3.0, true)
	if f > 0.01: rond_niv.draw_arc(c, 11, -PI / 2, -PI / 2 + TAU * f, 40, P.G, 3.0, true)
	var t := str(i)
	rond_niv.draw_string(P.F7, c + Vector2(-P.F7.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, 12).x / 2, 4.3), t, HORIZONTAL_ALIGNMENT_LEFT, -1, 12, P.C)

## les trois buts : replies, trois petits anneaux et le plus proche en toutes lettres ; deplies, une ligne chacun
func _anneau_but(f: float) -> Control:
	var c := Control.new()
	c.custom_minimum_size = Vector2(15, 15); c.size_flags_vertical = SIZE_SHRINK_CENTER; c.mouse_filter = MOUSE_FILTER_IGNORE
	c.draw.connect(func():
		c.draw_arc(Vector2(7.5, 7.5), 5.5, 0, TAU, 28, Color("51695f"), 2.6, true)
		if f > 0.02: c.draw_arc(Vector2(7.5, 7.5), 5.5, -PI / 2, -PI / 2 + TAU * f, 28, P.G, 2.6, true))
	return c
func _court_but(t: String, n: int) -> String: return t if t.length() <= n else t.left(n - 1).strip_edges() + "…"
func _buts() -> void:
	for c in but_v.get_children(): but_v.remove_child(c); c.queue_free()
	if but_o:
		for q in but_l:
			var t := P.texte(String(q[0]), 12, 0, P.C, true); t.custom_minimum_size.x = 200
			var l := P.rangee([_anneau_but(q[1]), t], 8); l.mouse_filter = MOUSE_FILTER_IGNORE
			but_v.add_child(l)
	else:
		var l := P.rangee(but_l.map(func(q): return _anneau_but(q[1])), 3); l.mouse_filter = MOUSE_FILTER_IGNORE
		var t := P.texte(_court_but(String(but_l[0][0]), 36), 11.5, 0, P.C); t.size_flags_vertical = SIZE_SHRINK_CENTER
		l.add_child(t); but_v.add_child(l)
	but.add_theme_stylebox_override("panel", P.boite(Color(P.V, 0.94 if but_o else 0.82), 9, P.N, 1, 3, [9, 6, 9, 7] if but_o else [8, 0, 9, 0]))
	but.z_index = 5 if but_o else 0
	but.reset_size()

## la main qui joue : le menu passe a droite, les cadres et les boutons ronds a gauche
var gau_vu = null
func miroir() -> void:
	var g: bool = jeu.partie.reglage("main", "d") == "g"
	if gau_vu == g: return
	gau_vu = g; P.gaucher = g
	dock_b.anchor_left = 1.0 if g else 0.0; dock_b.anchor_right = dock_b.anchor_left
	dock_b.offset_left = -66.0 if g else 8.0; dock_b.offset_right = -8.0 if g else 66.0
	for b in ronds.get_children():
		b.anchor_left = 0.0 if g else 1.0; b.anchor_right = b.anchor_left
		b.offset_left = 8.0 if g else -44.0; b.offset_right = 44.0 if g else -8.0
	recul.anchor_left = 1.0 if g else 0.0; recul.anchor_right = recul.anchor_left
	recul.offset_left = -196.0 if g else 76.0; recul.offset_right = -76.0 if g else 196.0
	_caler.call_deferred()

func maj() -> void:
	if not jeu.partie.en_jeu: return
	var g: Dictionary = jeu.partie.g
	argent.text = "Illimité" if jeu.partie.admin() and g.get("infini", true) else P.eur(g.argent)
	adm.visible = jeu.partie.admin()
	argent.add_theme_color_override("font_color", Color("ffb49c") if g.argent < 0 else P.C)
	date.text = jeu.partie.date()
	voyag.text = P.nb(g.voyageurs)
	rond_niv.queue_redraw()
	var bu: Array = jeu.li.his.buts() if jeu.li and jeu.li.his else []
	but.visible = bu.size() > 0 and jeu.panneaux.ouvert() == ""
	if not but.visible: but_o = false
	elif str(bu) != str(but_l) or but_v.get_child_count() == 0: but_l = bu; _buts()
	miroir()
	for i in vit.size():
		var on: bool = jeu.partie.vitesse == i
		vit[i][0].add_theme_stylebox_override("panel", P.boite(P.G if on else Color(P.G, 0), 7))
		if i: vit[i][1].add_theme_color_override("font_color", P.N if on else P.C)
		else: vit[i][1].modulate = P.N if on else Color.WHITE
	var n: int = jeu.partie.non_lues()
	pastille.visible = n > 0
	pastille_n.text = str(mini(n, 99))
	var a: String = jeu.panneaux.ouvert()
	for k in dock:
		var s := P.boite(Color("35574c") if a == k else Color(1, 1, 1, 0), 0)
		if a == k:
			s.border_width_left = 3
			s.border_color = P.G
		for e in ["normal", "hover", "pressed", "hover_pressed"]: dock[k].add_theme_stylebox_override(e, s)
	# des qu'un cadre est ouvert, les boutons ronds laissent la place
	ronds.visible = a == ""
	adm.visible = adm.visible and a == ""
