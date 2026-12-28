extends Control
## La page de chargement : un paysage qui defile, un train de l'epoque qui avance avec le chargement. Elle glisse devant l'ecran,
## attend que tout soit vraiment pret derriere elle, puis s'en va. Rien d'a moitie charge ne se voit jamais.
const P := preload("res://pieces.gd")
const ENCRE := Color("14251f")
const CONSEILS := ["Une gare près du centre attire plus de voyageurs.", "Un train à l’heure rend la ville contente.", "Deux arrêts proches se renforcent.", "Trop d’attente ? Ajoute un véhicule à la ligne.",
	"Un abri garde les voyageurs les jours de pluie.", "Une voie douce fait rouler les trains plus vite.", "Relie d’abord deux villes voisines.", "Un dépôt fait baisser l’entretien des lignes."]
var jeu: Node3D
var actif := false
var titre := ""
var sous := ""
var an := 1985
var k := 0.0               # 0 : hors de l'ecran, 1 : tout couvert, 2 : reparti de l'autre cote
var part := 0.0
var but := 0.0
var t := 0.0
var t0 := 0
var mx := 1
var tiens := false
var ciel: GradientTexture2D
var anim: Tween
var fumee := []

func _ready() -> void:
	set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	mouse_filter = MOUSE_FILTER_STOP
	visible = false
	clip_contents = true      # rien du paysage ne depasse de la page pendant qu'elle glisse
	var g := Gradient.new()
	g.offsets = PackedFloat32Array([0.0, 0.62, 1.0]); g.colors = PackedColorArray([Color("8fbcc4"), Color("f4dcb2"), Color("f0c894")])
	ciel = GradientTexture2D.new(); ciel.gradient = g; ciel.fill_to = Vector2(0, 1); ciel.width = 4; ciel.height = 128

func _pose(ti: String, s: String) -> void:
	actif = true; visible = true; titre = ti; sous = s if s else CONSEILS.pick_random()
	an = jeu.partie.an() if jeu.partie.en_jeu else 1985
	part = 0.0; but = 0.06; mx = 1; fumee = []; t0 = Time.get_ticks_msec(); tiens = jeu.partie.retenue
	jeu.partie.retenue = true
	if anim: anim.kill()

## la page arrive ; on revient quand elle couvre tout l'ecran
func entrer(ti: String, s := "") -> void:
	if not jeu.accueil.doux: return
	if actif: titre = ti; if s: sous = s; return
	_pose(ti, s); k = 0.0
	anim = create_tween().set_ease(Tween.EASE_IN_OUT).set_trans(Tween.TRANS_CUBIC)
	anim.tween_property(self, "k", 1.0, 0.42)
	await anim.finished
	await get_tree().process_frame
## tout de suite, sans glisser : ce qui est derriere ne doit pas se voir
func couvrir(ti: String, s := "") -> void:
	if not jeu.accueil.doux: return
	if actif: return
	_pose(ti, s); k = 1.0
## ce qui reste a charger derriere
func _reste() -> int:
	var m: Node3D = jeu.monde
	return m.manque.size() + m.fil_n + m.file_pretes.size() + int(m.det_n) + int(m.deco_n)
## la page s'en va des que tout est pret. monde : faut-il attendre la carte ?
func sortir(monde := true) -> void:
	if not actif or k > 1.0: return
	var n := 0; var calme := 0; var t1 := Time.get_ticks_msec()
	while monde and calme < 5 and Time.get_ticks_msec() - t1 < 15000:
		await get_tree().process_frame
		n += 1
		var r := _reste(); mx = maxi(mx, r)
		but = maxf(but, 0.1 + 0.85 * (1.0 - r / float(mx)) * clampf(n / 20.0, 0.0, 1.0))
		calme = calme + 1 if r == 0 and jeu.monde.charge() and n > 10 else 0
	but = 1.0
	while part < 0.985 or Time.get_ticks_msec() - t0 < 900: await get_tree().process_frame
	jeu.partie.retenue = tiens
	anim = create_tween().set_ease(Tween.EASE_IN_OUT).set_trans(Tween.TRANS_CUBIC)
	anim.tween_property(self, "k", 2.0, 0.46)
	await anim.finished
	actif = false; visible = false; k = 0.0; position.x = 0.0

func _process(dt: float) -> void:
	if not visible: return
	dt = minf(dt, 0.05)      # une image longue ne fait pas sauter le train
	t += dt
	part = move_toward(part, but, dt * (0.35 + absf(but - part) * 2.2))
	if an < 1935:
		if int(t * 9.0) != int((t - dt) * 9.0): fumee.append([0.0, randf()])
		for f in fumee: f[0] += dt
		fumee = fumee.filter(func(f): return f[0] < 1.6)
	queue_redraw()

## --- le dessin ---
func _rond(r: Rect2, c: Color, ray: float, bord := 0, tr := true) -> void:
	var s := P.boite(c, int(ray), ENCRE if tr else Color.TRANSPARENT, bord)
	draw_style_box(s, r)
func _colline(y: float, h: float, pas: float, v: float, c: Color, W: float, H: float, gr: float) -> void:
	var p := PackedVector2Array([Vector2(-4, H)])
	for i in 41:
		var x := W * i / 40.0; var u := (x + t * v) / pas + gr
		p.append(Vector2(x, y - h * (0.5 + 0.32 * sin(u) + 0.18 * sin(u * 2.3 + 1.1))))
	p.append(Vector2(W + 4, H))
	draw_colored_polygon(p, c)
	draw_polyline(p.slice(1, 42), Color(ENCRE, 0.55), 1.6, true)
func _draw() -> void:
	var W := size.x; var H := size.y
	# la page glisse de droite a gauche ; un trait net marque son bord
	position.x = (1.0 - k) * (W + 8.0)
	draw_texture_rect(ciel, Rect2(0, 0, W, H), false)
	draw_circle(Vector2(W * 0.76, H * 0.36), 40, Color("fff3cf"), true, -1, true)
	for i in 5:
		var cx := fposmod(W * 0.23 * i + 60.0 * (i % 2) - t * (7.0 + 3.0 * (i % 3)), W + 220.0) - 110.0; var cy := H * (0.12 + 0.085 * (i * 2 % 5))
		for q in [[0.0, 0.0, 92.0, 17.0], [16.0, -11.0, 48.0, 20.0]]: _rond(Rect2(cx + q[0], cy + q[1], q[2], q[3]), Color("fdf6e3"), 9, 0, false)
	_colline(H * 0.62, H * 0.24, 118.0, 9.0, Color("a9c08a"), W, H, 0.4)
	_colline(H * 0.68, H * 0.16, 84.0, 20.0, Color("7fa866"), W, H, 2.0)
	# le village au bord de l'eau
	for i in 26:
		var ix := i + floori(t * 34.0 / 52.0); var x := i * 52.0 - fposmod(t * 34.0, 52.0) - 30.0; var a := (ix * 7919) % 97
		if a % 5 == 0: _arbre(Vector2(x + 20.0, H * 0.715), 11.0 + a % 6); continue
		var h := 20.0 + a % 19; var l := 25.0 + a % 13; var y := H * 0.715 - h
		_rond(Rect2(x, y, l, h + 8.0), [Color("f3e2bd"), Color("eec79a"), Color("f7efd9"), Color("e9b488")][a % 4], 3, 1)
		draw_colored_polygon(PackedVector2Array([Vector2(x - 3, y + 2), Vector2(x + l * 0.5, y - 10), Vector2(x + l + 3, y + 2)]), Color("c8603f") if a % 3 else Color("5f7282"))
		for j in 2: _rond(Rect2(x + 5.0 + j * (l - 16.0), y + 8.0, 5, 7), Color("4f7f8d"), 2, 0, false)
	# l'eau, puis le viaduc
	draw_rect(Rect2(0, H * 0.735, W, H), Color("4f98a0"))
	for i in 14: _rond(Rect2(fposmod(i * 97.0 - t * 40.0, W + 80.0) - 60.0, H * (0.76 + 0.017 * (i % 5)), 34.0 + 9.0 * (i % 3), 2.4), Color(1, 1, 1, 0.35), 1, 0, false)
	var yr := H * 0.665; var pas := 74.0; var dx := fposmod(t * 130.0, pas)
	draw_rect(Rect2(0, yr, W, H - yr), Color("e8bd7c"))
	for i in range(-1, int(W / pas) + 2):
		var x := i * pas - dx + 11.0
		var a := P.boite(Color("4f98a0"), 26, Color("8a6636"), 2); a.corner_radius_bottom_left = 0; a.corner_radius_bottom_right = 0
		draw_style_box(a, Rect2(x, yr + 24.0, pas - 22.0, H))
	draw_rect(Rect2(0, yr + 9.0, W, 5.0), Color("f7dcae")); draw_line(Vector2(0, yr), Vector2(W, yr), ENCRE, 2.0); draw_line(Vector2(0, yr + 15.0), Vector2(W, yr + 15.0), Color("8a6636"), 1.6)
	draw_line(Vector2(0, yr - 3.0), Vector2(W, yr - 3.0), Color("5a5f63"), 3.0)
	for i in range(-1, int(W / 190.0) + 2):      # les poteaux passent devant le ciel
		var x := i * 190.0 - fposmod(t * 130.0, 190.0)
		draw_line(Vector2(x, yr), Vector2(x, yr - 64.0), Color("5b4a38"), 3.0); draw_line(Vector2(x - 10, yr - 58.0), Vector2(x + 10, yr - 58.0), Color("5b4a38"), 2.6)
	_train(Vector2(lerpf(W * 0.30, W * 0.80, part), yr - 4.0 + sin(t * 17.0) * 0.5))
	# le cadre : ou l'on va, ou l'on en est
	var w := minf(380.0, W - 40.0); var r := Rect2((W - w) * 0.5, H - 92.0, w, 74.0)
	draw_style_box(P.boite(P.C, 14, ENCRE, 2, 6), r)
	draw_string(P.F6, r.position + Vector2(18, 25), titre, HORIZONTAL_ALIGNMENT_CENTER, w - 36.0, 16, P.V)
	draw_string(P.F4, r.position + Vector2(14, 43), sous, HORIZONTAL_ALIGNMENT_CENTER, w - 28.0, 12, P.S)
	_rond(Rect2(r.position + Vector2(18, 54), Vector2(w - 36.0, 9)), Color("e6dcc4"), 5, 0, false)
	_rond(Rect2(r.position + Vector2(18, 54), Vector2(maxf(9.0, (w - 36.0) * part), 9)), P.VE, 5, 0, false)
	if not is_equal_approx(k, 1.0):
		for x in [0.0, W - 5.0]: draw_rect(Rect2(x, 0, 5, H), ENCRE)
func _arbre(p: Vector2, r: float) -> void:
	draw_line(p, p - Vector2(0, r), Color("6b4a30"), 3.0)
	draw_circle(p - Vector2(0, r * 1.6), r, Color("4f7f46"), true, -1, true); draw_arc(p - Vector2(0, r * 1.6), r, 0, TAU, 24, Color(ENCRE, 0.6), 1.4, true)
func _roues(p: Vector2, L: Array, r: float, c := Color("3a4146")) -> void:
	for x in L:
		var o := p + Vector2(x, -r)
		draw_circle(o, r, ENCRE, true, -1, true); draw_circle(o, r * 0.72, c, true, -1, true); draw_circle(o, r * 0.24, Color("e8dcc0"), true, -1, true)
		for j in 3: draw_line(o - Vector2.from_angle(-t * 14.0 + j * PI / 3.0) * r * 0.68, o + Vector2.from_angle(-t * 14.0 + j * PI / 3.0) * r * 0.68, Color("e8dcc0", 0.75), 1.1, true)
## p : le nez du train, sur le rail
func _train(p: Vector2) -> void:
	if an < 1935: _vapeur(p)
	elif an < 1981: _loco(p)
	else: _tgv(p)
func _voiture(p: Vector2, l: float, h: float, bas: Color, haut: Color, toit: Color) -> void:
	_rond(Rect2(p.x - l, p.y - h - 7.0, l, h), haut, 5, 2)
	var s := P.boite(bas, 4); s.corner_radius_top_left = 0; s.corner_radius_top_right = 0
	draw_style_box(s, Rect2(p.x - l + 2.0, p.y - h * 0.42 - 7.0, l - 4.0, h * 0.42 - 2.0))
	_rond(Rect2(p.x - l + 1.0, p.y - h - 10.0, l - 2.0, 7.0), toit, 4, 2)
	var n := int(l / 14.0)
	for i in n: _rond(Rect2(p.x - l + 7.0 + i * (l - 10.0) / n, p.y - h - 0.5, 8.0, 9.0), Color("8fd0da"), 2, 1)
	_roues(p, [-l + 13.0, -l + 25.0, -25.0, -13.0], 5.0)
func _vapeur(p: Vector2) -> void:
	for f in fumee:
		var q: Vector2 = p + Vector2(-18.0 - f[0] * 92.0, -52.0 - f[0] * 26.0 - f[1] * 7.0)
		draw_circle(q, 5.0 + f[0] * 13.0, Color(1.0, 0.99, 0.95, 0.85 * (1.0 - f[0] / 1.6)), true, -1, true)
	for i in 4: _voiture(p + Vector2(-136.0 - i * 84.0, 0), 80.0, 26.0, Color("8a3b34"), Color("f0dfb6"), Color("4a5157"))
	_rond(Rect2(p.x - 132.0, p.y - 27.0, 40.0, 20.0), Color("2f5d46"), 4, 2); _rond(Rect2(p.x - 128.0, p.y - 31.0, 32.0, 7.0), Color("23282b"), 3, 0, false)
	_rond(Rect2(p.x - 68.0, p.y - 34.0, 62.0, 21.0), Color("2f5d46"), 9, 2); _rond(Rect2(p.x - 90.0, p.y - 41.0, 25.0, 31.0), Color("2f5d46"), 4, 2)
	_rond(Rect2(p.x - 93.0, p.y - 45.0, 31.0, 6.0), Color("23282b"), 3, 2); _rond(Rect2(p.x - 85.0, p.y - 36.0, 13.0, 11.0), Color("8fd0da"), 2, 1)
	_rond(Rect2(p.x - 23.0, p.y - 51.0, 10.0, 19.0), Color("23282b"), 2, 1); _rond(Rect2(p.x - 26.0, p.y - 54.0, 16.0, 6.0), Color("e2b04a"), 3, 1); _rond(Rect2(p.x - 46.0, p.y - 41.0, 13.0, 9.0), Color("e2b04a"), 5, 1)
	for x in [-58.0, -40.0, -22.0]: draw_line(p + Vector2(x, -33), p + Vector2(x, -14), Color("e2b04a"), 1.4)
	_rond(Rect2(p.x - 92.0, p.y - 15.0, 90.0, 5.0), Color("b8432f"), 2, 1); _roues(p, [-124.0, -101.0], 6.0); _roues(p, [-74.0, -55.0, -36.0], 9.0, Color("b8432f")); _roues(p, [-13.0], 5.0, Color("b8432f"))
	var a := -t * 14.0; draw_line(p + Vector2(-74, -9) + Vector2.from_angle(a) * 5.0, p + Vector2(-36, -9) + Vector2.from_angle(a) * 5.0, Color("dfe3e6"), 2.4, true)
	draw_circle(p + Vector2(-4, -27), 3.4, Color("fff0b8"), true, -1, true)
func _loco(p: Vector2) -> void:
	for i in 4: _voiture(p + Vector2(-98.0 - i * 90.0, 0), 86.0, 28.0, Color("2f5a78"), Color("eee6d2"), Color("8b959b"))
	_rond(Rect2(p.x - 94.0, p.y - 37.0, 94.0, 29.0), Color("2f7d74"), 8, 2); draw_rect(Rect2(p.x - 92.0, p.y - 20.0, 90.0, 4.0), Color("f3ead2"))
	_rond(Rect2(p.x - 90.0, p.y - 41.0, 86.0, 6.0), Color("8b959b"), 3, 2)
	for x in [-14.0, -90.0]: _rond(Rect2(p.x + x, p.y - 33.0, 10.0, 10.0), Color("8fd0da"), 3, 1)
	for i in 4: _rond(Rect2(p.x - 72.0 + i * 14.0, p.y - 32.0, 9.0, 7.0), Color("1f544e"), 3, 0, false)
	draw_polyline(PackedVector2Array([p + Vector2(-70, -41), p + Vector2(-80, -52), p + Vector2(-68, -62)]), ENCRE, 2.0, true); draw_line(p + Vector2(-76, -62), p + Vector2(-60, -62), ENCRE, 2.4)
	_roues(p, [-80.0, -66.0, -28.0, -14.0], 6.0); draw_circle(p + Vector2(-3, -14), 3.0, Color("fff0b8"), true, -1, true)
func _tgv(p: Vector2) -> void:
	for i in 5: _voiture(p + Vector2(-124.0 - i * 78.0, 0), 76.0, 27.0, Color("3c5fa8"), Color("dfe4ea"), Color("8b959b"))
	var c := PackedVector2Array([p + Vector2(-121, -7), p + Vector2(-121, -36)])
	for i in 13: var u := i / 12.0; c.append(p + Vector2(-62.0 + 62.0 * sin(u * PI * 0.5), -36.0 + 25.0 * (1.0 - cos(u * PI * 0.5))))
	c.append(p + Vector2(-3, -7))
	draw_colored_polygon(c, Color("dfe4ea"))
	draw_colored_polygon(PackedVector2Array([p + Vector2(-120, -7), p + Vector2(-120, -19), p + Vector2(-8, -19), p + Vector2(0, -11), p + Vector2(-3, -7)]), Color("3c5fa8"))
	var q := c.duplicate(); q.append(c[0]); draw_polyline(q, ENCRE, 2.0, true)
	draw_colored_polygon(PackedVector2Array([p + Vector2(-40, -33), p + Vector2(-27, -30), p + Vector2(-15, -22), p + Vector2(-34, -23)]), Color("2b4a5a"))
	for i in 3: _rond(Rect2(p.x - 104.0 + i * 16.0, p.y - 31.0, 10.0, 7.0), Color("2b4a5a"), 3, 0, false)
	draw_polyline(PackedVector2Array([p + Vector2(-96, -36), p + Vector2(-106, -47), p + Vector2(-94, -58)]), ENCRE, 2.0, true); draw_line(p + Vector2(-102, -58), p + Vector2(-86, -58), ENCRE, 2.4)
	_roues(p, [-108.0, -95.0, -45.0, -32.0], 5.0); draw_circle(p + Vector2(-6, -13), 2.6, Color("fff0b8"), true, -1, true)
