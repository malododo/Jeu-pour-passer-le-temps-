extends Control
## La carte que l'on ouvre au volant : un petit plan centre sur l'auto. Un doigt la deplace, deux doigts l'agrandissent, elle glisse encore un peu quand on lache.
const P := preload("res://pieces.gd")
const MONDE := Vector2(32000.0, 22000.0)
const VERTE := Color("1fa653")
signal choisi
var jeu: Node3D
var vc := Vector2.ZERO        # le point du pays au milieu du cadre
var k := 0.42                 # pixels par metre
var but := Vector3.INF
var but_nom := ""
var doigts := {}
var elan := Vector2.ZERO
var elan_z := 0.0
var der_g := 0
var debut := []
var vers := []                # vol vers un point : [centre, echelle]
var fond: Texture2D
var terre: Control
var dessus: Control
var fait := {}                # ce que montre le dessin garde : centre, echelle, rayon
var pays: ImageTexture
var pays_r := Rect2()

func _ready() -> void:
	clip_contents = true
	mouse_filter = MOUSE_FILTER_STOP
	fond = load("res://images/carte.jpg")
	terre = Control.new()
	terre.mouse_filter = MOUSE_FILTER_IGNORE
	terre.draw.connect(_rues)
	add_child(terre)
	dessus = Control.new()
	dessus.mouse_filter = MOUSE_FILTER_IGNORE
	dessus.set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	dessus.draw.connect(_dessus)
	add_child(dessus)
	if jeu.auto: vc = Vector2(jeu.auto.global_position.x, jeu.auto.global_position.z)

func ecran(p: Vector2) -> Vector2: return (p - vc) * k + size * 0.5
func lieu(e: Vector2) -> Vector2: return (e - size * 0.5) / k + vc
func k_min() -> float: return maxf(size.x / MONDE.x, size.y / MONDE.y)
func zoomer(f: float, e := Vector2(-1, -1)) -> void:
	if e.x < 0.0: e = size * 0.5
	var a := lieu(e)
	k = clampf(k * f, k_min(), 1.6)
	vc += a - lieu(e)
	_borner()
func _borner() -> void:
	var d := size * 0.5 / k
	vc = vc.clamp(d.min(MONDE * 0.5), (MONDE - d).max(MONDE * 0.5))
func moi() -> void: if jeu.auto: vers = [Vector2(jeu.auto.global_position.x, jeu.auto.global_position.z), 0.42]
func aller(p: Vector2, ech := 0.16) -> void: vers = [p, ech]

func _process(dt: float) -> void:
	if size.x < 2.0: return
	if vers.size():
		var t := 1.0 - exp(-5.0 * dt)
		k = exp(lerpf(log(k), log(clampf(vers[1], k_min(), 1.6)), t))
		vc = vc.lerp(vers[0], t)
		_borner()
		if vc.distance_to(vers[0]) * k < 1.0 and absf(log(k / vers[1])) < 0.02 or k <= k_min() * 1.01: vers = []
	elif doigts.is_empty():
		if elan.length() > 4.0:
			vc -= elan * dt / k
			elan *= exp(-3.2 * dt)
			_borner()
		if absf(elan_z) > 0.03:
			zoomer(exp(elan_z * dt))
			elan_z *= exp(-4.5 * dt)
	var r: float = size.length() * 0.5 / k
	if fait.is_empty() or fait.c.distance_to(vc) + r > fait.r or k / fait.k > 1.6 or k / fait.k < 0.62:
		fait = {"c": vc, "k": k, "r": r * 1.7}
		_sol()
		terre.queue_redraw()
	terre.position = ecran(fait.c)
	terre.scale = Vector2(k, k)
	queue_redraw()
	dessus.queue_redraw()

## terre et eau du quartier, assez fin pour suivre les rivieres
func _sol() -> void:
	if k < 0.05 or not jeu.li.rail.pret: pays = null; return
	var n := 72
	var im := Image.create(n, n, false, Image.FORMAT_RGB8)
	var o: Vector2 = fait.c - Vector2(fait.r, fait.r)
	var pas: float = fait.r * 2.0 / n
	for y in n: for x in n:
		var q := o + Vector2(x + 0.5, y + 0.5) * pas
		im.set_pixel(x, y, Color("6fb3c4") if jeu.li.rail.haut(q.x, q.y) < 0.2 else Color("dfe6bd"))
	pays = ImageTexture.create_from_image(im)
	pays_r = Rect2(-Vector2(fait.r, fait.r), Vector2(fait.r, fait.r) * 2.0)

func _draw() -> void:
	draw_rect(Rect2(Vector2.ZERO, size), Color("9fc3c9"))
	draw_texture_rect(fond, Rect2(ecran(Vector2.ZERO), MONDE * k), false)

## les rues : dessinees une fois en metres, puis seulement deplacees et agrandies
func _rues() -> void:
	if fait.is_empty(): return
	if pays: terre.draw_texture_rect(pays, pays_r, false)
	var re: RefCounted = jeu.li.re
	if not re.pret or k < 0.02: return
	var c: Vector2 = fait.c; var r: float = fait.r
	var L := []
	var vus := {}
	for i in range(maxi(0, int((c.x - r) / 128.0)), mini(re.gx - 1, int((c.x + r) / 128.0)) + 1):
		for j in range(maxi(0, int((c.y - r) / 128.0)), mini(re.gz - 1, int((c.y + r) / 128.0)) + 1):
			var g: int = j * re.gx + i
			for q in range(re.cd[g], re.cd[g + 1]):
				var e: int = re.cl[q]
				if vus.has(e): continue
				vus[e] = true
				var ra: int = re.rang(e)
				if k < 0.09 and ra in [2, 3] or k < 0.20 and ra == 3: continue
				var o := PackedVector2Array()
				for p in re.ligne(e): o.append(Vector2(p.x, p.z) - c)
				if o.size() > 1: L.append([o, maxf(re.largeur(e) * (2.6 if ra in [1, 5, 6] else 2.0), (4.0 if ra in [1, 5, 6] else 2.6) / k)])
	for e in range(re.ne, re.rues.size() / 8):
		if re.rues[e * 8 + 4] < 0 or not re.boites[e - re.ne].grow(r).has_point(c): continue
		var o := PackedVector2Array()
		for p in re.ligne(e): o.append(Vector2(p.x, p.z) - c)
		if o.size() > 1: L.append([o, maxf(9.0, 3.0 / k)])
	for q in L: terre.draw_polyline(q[0], Color("a39c88"), q[1] + 2.0 / k)
	for q in L: terre.draw_polyline(q[0], Color("fffdf5"), q[1])

func _dessus() -> void:
	var d := dessus
	# le trajet : vert, epais, borde de blanc
	var ai: Node = jeu.ai
	if ai and is_instance_valid(ai) and ai.guide.size() > 1:
		var o := PackedVector2Array()
		var der := Vector2(1e9, 1e9)
		for i in range(maxi(0, ai.g_i), ai.guide.size()):
			var p := ecran(Vector2(ai.guide[i].x, ai.guide[i].z))
			if p.distance_to(der) < 3.0 and i < ai.guide.size() - 1: continue
			der = p
			o.append(p)
		if o.size() > 1:
			d.draw_polyline(o, Color.WHITE, 9.0, true)
			d.draw_polyline(o, VERTE, 5.5, true)
	# les villes
	var pris := []
	for q in jeu.monde.infos.villes:
		var t := int(q[3])
		if t > (0 if k < 0.02 else 1 if k < 0.035 else 2 if k < 0.07 else 3): continue
		var p := ecran(Vector2(q[1], q[2]))
		if not Rect2(Vector2(-40, -10), size + Vector2(80, 20)).has_point(p): continue
		var n: int = [14, 13, 12, 11][t]
		var l := P.F6.get_string_size(q[0], HORIZONTAL_ALIGNMENT_LEFT, -1, n).x
		var r := Rect2(p - Vector2(l * 0.5, n * 0.5), Vector2(l, n))
		if pris.any(func(z): return z.intersects(r.grow(3))): continue
		pris.append(r)
		d.draw_string_outline(P.F6, Vector2(r.position.x, r.end.y - 1), q[0], HORIZONTAL_ALIGNMENT_LEFT, -1, n, 5, Color("fbf7ec"))
		d.draw_string(P.F6, Vector2(r.position.x, r.end.y - 1), q[0], HORIZONTAL_ALIGNMENT_LEFT, -1, n, P.T)
	if k > 0.05:
		for a in jeu.li.tous():
			var p := ecran(Vector2(a.x, a.z))
			if not Rect2(Vector2.ZERO, size).has_point(p): continue
			d.draw_circle(p, 5.0, P.N, true, -1, true)
			d.draw_circle(p, 3.4, P.G, true, -1, true)
	# l'auto, dans son vrai sens
	if jeu.auto:
		var p := ecran(Vector2(jeu.auto.global_position.x, jeu.auto.global_position.z))
		var f := Vector2(jeu.auto.global_basis.z.x, jeu.auto.global_basis.z.z).normalized()
		var s := f.orthogonal()
		d.draw_circle(p, 13.0, Color(P.V, 0.25), true, -1, true)
		for q in [[1.35, P.N], [1.0, P.R]]: d.draw_colored_polygon(PackedVector2Array([p + f * 9.0 * q[0], p - f * 7.0 * q[0] + s * 7.0 * q[0], p - f * 3.0, p - f * 7.0 * q[0] - s * 7.0 * q[0]]), q[1])
	# l'endroit choisi : une epingle ronde
	if but != Vector3.INF:
		var p := ecran(Vector2(but.x, but.z))
		d.draw_colored_polygon(PackedVector2Array([p, p + Vector2(-9, -15), p + Vector2(9, -15)]), P.N)
		d.draw_circle(p - Vector2(0, 21), 13.0, P.N, true, -1, true)
		d.draw_colored_polygon(PackedVector2Array([p - Vector2(0, 4), p + Vector2(-6.5, -15), p + Vector2(6.5, -15)]), VERTE)
		d.draw_circle(p - Vector2(0, 21), 11.0, VERTE, true, -1, true)
		d.draw_circle(p - Vector2(0, 21), 4.5, Color.WHITE, true, -1, true)

func _toucher(e: Vector2) -> void:
	var p := lieu(e)
	var q := {}
	for r: float in [maxf(30.0, 24.0 / k), 400.0, 1600.0]:
		q = jeu.li.re.accrocher(p.x, p.y, r)
		if q.size(): break
	if q.is_empty(): jeu.dire("Aucune route par ici", "mal"); return
	but = q.p
	var i: int = jeu.li.ville_en(but.x, but.z, 1e9)
	but_nom = String(jeu.li.villes[i].nom) if i >= 0 else ""
	choisi.emit()

func _gui_input(e: InputEvent) -> void:
	if e is InputEventScreenTouch:
		accept_event()
		if e.pressed:
			if doigts.is_empty(): debut = [e.position, Time.get_ticks_msec()]
			else: debut = []
			doigts[e.index] = e.position
			elan = Vector2.ZERO; elan_z = 0.0; vers = []
		else:
			doigts.erase(e.index)
			if Time.get_ticks_msec() - der_g > 90: elan = Vector2.ZERO; elan_z = 0.0
			if debut.size() and e.position.distance_to(debut[0]) < 10.0 and Time.get_ticks_msec() - debut[1] < 450: _toucher(e.position)
			debut = []
	elif e is InputEventScreenDrag and doigts.has(e.index):
		accept_event()
		var dt := maxf(0.004, (Time.get_ticks_msec() - der_g) / 1000.0)
		der_g = Time.get_ticks_msec()
		if doigts.size() == 1:
			vc -= e.relative / k
			elan = e.velocity.limit_length(2600.0)
			_borner()
		else:
			var o := Vector2.ZERO
			for i in doigts: if i != e.index: o = doigts[i]
			var a: float = (doigts[e.index] - o).length(); var b: float = (e.position - o).length()
			if a > 10.0 and b > 10.0:
				zoomer(b / a, (e.position + o) * 0.5)
				elan_z = clampf(lerpf(elan_z, log(b / a) / dt, 0.35), -5.0, 5.0)
			vc -= e.relative * 0.5 / k
			elan = Vector2.ZERO
			_borner()
		doigts[e.index] = e.position
