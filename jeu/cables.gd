extends Node3D
## Funiculaires, cremaillere, telepheriques et remontees : ils roulent des le debut, changent de materiel avec les epoques,
## et leur concession s'achete.
var jeu: Node3D
var li: Node3D
var pa: Node
var L := []
var fixe := []         # par ligne : [epoque, instances de la ligne, instances des voitures, nom de la voiture]
var T := []
var derniere := {}     # ou se trouve une voiture de chaque ligne

func _ready() -> void:
	pa.nouveau_mois.connect(mois)
	L = li.sim.get("cables", [])
	for c in L: if c.k in ["funi", "crem"]: c.vieux = [c.x, c.z, c.x2, c.z2, c.L]
	for c in L:
		fixe.append([-1, [], [], "", []])
		T.append(randf() * 40.0)

func a_moi(c: Dictionary) -> bool: return pa.g.get("cables", {}).has(c.id)
func ouvert(c: Dictionary) -> bool: return epoque(c) >= 0
func epoque(c: Dictionary) -> int:
	var an: int = pa.an() if pa.en_jeu else 1900
	if int(c.fin) > 0 and an >= int(c.fin): return -1
	var r := -1
	for i in c.D.size(): if an >= int(c.D[i][0]): r = i
	return r
func nom_voiture(c: Dictionary) -> String: return li.sim.cabn.get(c.D[maxi(0, epoque(c))][1], "")

func _ins(f: String, n: int, o: float, b: float) -> RID:
	var i := RenderingServer.instance_create2(li._forme(f, n), get_world_3d().scenario)
	RenderingServer.instance_geometry_set_material_override(i, jeu.monde.mat_modele.get_rid())
	RenderingServer.instance_geometry_set_shader_parameter(i, "teinte", Vector4(1, 1, 1, 1))
	RenderingServer.instance_geometry_set_shader_parameter(i, "fuseau", Vector4(0, 0, 1, 1))
	RenderingServer.instance_geometry_set_visibility_range(i, o, b, 0.0, 0.0, RenderingServer.VISIBILITY_RANGE_FADE_DISABLED)
	return i

func _vider(k: int) -> void:
	for t in [1, 2]:
		for i in fixe[k][t]: RenderingServer.free_rid(i)
		fixe[k][t] = []
	for n in fixe[k][4]: n.queue_free()
	fixe[k][4] = []
	fixe[k][0] = -1
func _exit_tree() -> void: for k in fixe.size(): _vider(k)

## ---------------------------------------------------------------- les voies inclinees
## Chaque funiculaire a son couloir a lui : pas de rue qui le coupe, pas de maison dessus, une gare en bas et une en haut.
const Trait := preload("res://gares.gd").Trait
const TRACES := {}         # id -> [x, z, x2, z2], relevé une fois pour toutes par l'essai
const POLICE := ""
const BAS := -4.6          # du cote gauche (muret, massifs)
const HAUT := 7.6          # au cote droit (l'escalier et ses lanternes)
func _sol(c: Dictionary, s: float, v: float) -> float:
	var u: Vector2 = Vector2(c.x2 - c.x, c.z2 - c.z) / c.L
	return li.rail.haut(c.x + u.x * s - u.y * v, c.z + u.y * s + u.x * v)
func maisons(c: Dictionary) -> Dictionary:
	var H := {}; var mur := 0
	var u: Vector2 = Vector2(c.x2 - c.x, c.z2 - c.z) / c.L
	var s := -5.0
	while s <= c.L + 5.0:
		var v := BAS - 1.5
		while v <= HAUT + 1.5:
			var x: float = c.x + u.x * s - u.y * v; var z: float = c.z + u.y * s + u.x * v
			var m: Dictionary = jeu.monde.maison_en(x, z, 1.0)
			if m.size(): H[m.id] = m
			elif li.rail.drap(x, z) & 1 and jeu.monde.maison_en(x, z, 7.0).is_empty(): mur += 1
			v += 3.5
		s += 3.5
	return {"h": H, "mur": mur}
func croise(c: Dictionary) -> Array:
	var u: Vector2 = Vector2(c.x2 - c.x, c.z2 - c.z) / c.L
	var o := {}
	for v: float in [BAS, 0.0, HAUT]:
		var a := Vector2(c.x - u.y * v, c.z + u.x * v)
		for q in li.re.croiser(a - u * 5.0, a + u * (c.L + 5.0)): o[q[0]] = true
	return o.keys()
## cherche le meilleur couloir pres de l'ancien trace : il monte, il ne coupe rien, et une rue passe a chaque bout
func tracer(c: Dictionary) -> void:
	if c.has("trace"): return
	c.trace = true
	var V: Array = c.vieux
	if TRACES.has(c.id): _poser(c, TRACES[c.id])
	elif li.re.pret:
		var bs := -1e9; var b := []
		var M := Vector2((V[0] + V[2]) * 0.5, (V[1] + V[3]) * 0.5); var lon: float = V[4]
		var ray := 120.0 if lon < 250.0 else 160.0
		# Montmartre arrive au pied de la basilique, quitte a enjamber une rue sur des arches
		var mont: bool = c.id == "montmartre"
		if mont: ray = 45.0
		var t := {"id": c.id}
		for i in 21: for j in 21:
			var m := M + Vector2(i - 10, j - 10) * ray / 10.0
			for a in 24:
				var d := Vector2(cos(a * TAU / 24.0), sin(a * TAU / 24.0))
				for kl: float in ([0.8, 0.9, 1.0, 1.1] if mont else [0.5, 0.65, 0.8, 1.0]):
					var l := lon * kl
					if l < 62.0: continue
					var p := m - d * l * 0.5; var q := m + d * l * 0.5
					var h0: float = li.rail.haut(p.x, p.y); var h1: float = li.rail.haut(q.x, q.y)
					var pe := (h1 - h0) / l
					if h0 < 1.0 or pe < 0.13 or pe > 0.52: continue
					var s := (h1 - h0) * 2.2 - m.distance_to(M) * 0.12 - absf(l - lon) * 0.05 - (q.distance_to(Vector2(V[2], V[3])) * 1.2 if mont else 0.0)
					if s < bs: continue
					t.x = p.x; t.z = p.y; t.x2 = q.x; t.z2 = q.y; t.L = l
					s -= croise(t).size() * (7.0 if mont else 34.0)
					if s < bs: continue
					# le terrain doit monter regulierement : ni creux ni bosse
					var ec := 0.0
					for k in range(1, 8): ec = maxf(ec, absf(_sol(t, l * k / 8.0, 0.0) - lerpf(h0, h1, k / 8.0)))
					s -= maxf(0.0, ec - 2.0) * 4.0
					for e in [p - d * 9.0, q + d * 9.0]: if li.re.accrocher(e.x, e.y, 26.0).is_empty(): s -= 22.0
					if s < bs: continue
					var ma := maisons(t)
					s -= ma.h.size() * (2.0 if mont else 5.0) + ma.mur * 25.0
					if s > bs: bs = s; b = [snappedf(p.x, 0.1), snappedf(p.y, 0.1), snappedf(q.x, 0.1), snappedf(q.y, 0.1)]
		if b.size(): _poser(c, b)
	# le profil : au-dessus du sol sur toute la largeur, plus haut au-dessus d'une rue, et bien lisse
	c.rues = croise(c)
	var n := int(c.L) + 1
	var R := PackedFloat32Array(); R.resize(n)
	for i in n:
		var s: float = c.L * i / (n - 1.0); var h := -99.0
		for v: float in [-4.5, -2.0, 0.0, 2.0, 4.5]: h = maxf(h, _sol(c, s, v))
		R[i] = h + 0.12
	c.ponts = []
	var u: Vector2 = Vector2(c.x2 - c.x, c.z2 - c.z) / c.L
	for q in li.re.croiser(Vector2(c.x, c.z), Vector2(c.x2, c.z2)):
		var P: PackedVector3Array = li.re.ligne(q[0]); var w: float = li.re.largeur(q[0]) + 2.2
		for i in P.size() - 1:
			var x = Geometry2D.segment_intersects_segment(Vector2(P[i].x, P[i].z), Vector2(P[i + 1].x, P[i + 1].z), Vector2(c.x, c.z), Vector2(c.x2, c.z2))
			if x == null: continue
			var d := Vector2(P[i + 1].x - P[i].x, P[i + 1].z - P[i].z).normalized()
			var s: float = (Vector2(x) - Vector2(c.x, c.z)).dot(u); var e: float = minf(24.0, (w + 3.0 * absf(d.dot(u))) / maxf(0.35, absf(d.cross(u))))
			c.ponts.append([s - e, s + e])
			for k in range(maxi(0, int(s - e)), mini(n, int(s + e) + 2)): R[k] = maxf(R[k], P[i].lerp(P[i + 1], 0.5).y + 5.9)
	var Y := R.duplicate()
	for it in 60:
		var Z := Y.duplicate()
		for i in range(1, n - 1): Z[i] = maxf(R[i], (Y[maxi(0, i - 3)] + Y[i - 1] + Y[i + 1] + Y[mini(n - 1, i + 3)]) * 0.25)
		Y = Z
	c.P = Array(Y)
	c.h = Y[0]; c.h2 = Y[n - 1]
	c.maisons = maisons(c).h.values()
	li.rail.maisons_cables[c.id] = c.maisons.map(func(m): return [snappedf(m.x, 0.01), snappedf(m.z, 0.01), snappedf(m.l, 0.01), snappedf(m.p, 0.01), snappedf(cos(m.a), 0.0001), snappedf(sin(m.a), 0.0001)])
	li.rail.rases_maj()
func _poser(c: Dictionary, b: Array) -> void:
	c.x = float(b[0]); c.z = float(b[1]); c.x2 = float(b[2]); c.z2 = float(b[3])
	c.L = Vector2(c.x2 - c.x, c.z2 - c.z).length()

static func _k(h: String, a := 1.0) -> Color:
	var k := Color(h)
	return Color(k.r, k.g, k.b, a)
func _sous_pont(c: Dictionary, s: float) -> bool: return c.ponts.any(func(q): return s > q[0] and s < q[1])
## la voie, ses murs, l'escalier, les lanternes, les massifs et les deux gares ; u = le long, v = de cote
var enseignes := []
func _voie(c: Dictionary, an: int) -> Array:
	enseignes.clear()
	var t := Trait.new(); var f := Trait.new()
	var crem: bool = c.k == "crem"
	var moderne := an >= 1980
	var h0: float = c.P[0]
	var y := func(s: float) -> float: return haut(c, clampf(s, 0.0, c.L)) - h0
	var V := [0.0] if crem else [-1.75, 1.75]
	var g := BAS + (1.6 if crem else 0.0); var d := 2.6 if crem else 3.9
	var bal := _k("b9b6ac", 0.7) if moderne else _k("9a8f7d"); var mur := _k("d8c9a6", 0.1); var cha := _k("e8dfc9")
	var tra := _k("8d8f8e") if moderne else _k("6e523a"); var fer := _k("8b9096"); var fo := _k("2f4a40") if an < 1955 else _k("4c5a63")
	var pas := 2.0; var n := int(c.L / pas)
	for i in n:
		var a := c.L * i / n as float; var b := c.L * (i + 1) / n as float
		var ya: float = y.call(a); var yb: float = y.call(b); var pt := _sous_pont(c, (a + b) * 0.5)
		t.m.quad(Vector3(a, ya, g), Vector3(b, yb, g), Vector3(b, yb, d), Vector3(a, ya, d), bal)
		for s in [[g, -1.0], [HAUT, 1.0]]:
			var v: float = s[0]
			var ba: float = ya - 0.9 if pt else minf(ya, _sol(c, a, v) - h0) - 1.2
			var bb: float = yb - 0.9 if pt else minf(yb, _sol(c, b, v) - h0) - 1.2
			if s[1] < 0: t.m.quad(Vector3(b, yb, v), Vector3(a, ya, v), Vector3(a, ba, v), Vector3(b, bb, v), mur)
			else: t.m.quad(Vector3(a, ya, v), Vector3(b, yb, v), Vector3(b, bb, v), Vector3(a, ba, v), mur)
			# le muret arrondi
			var di := Vector3(b - a, yb - ya, 0); var bz := Basis(Vector3(0, 0, 1), atan2(yb - ya, b - a))
			t.bloc(Vector3((a + b) * 0.5, (ya + yb) * 0.5 + 0.22, v), Vector3(di.length() + 0.08, 0.62, 0.42), 0.17, cha, bz)
		if pt: t.nappe(Vector3(a, ya - 0.9, g), Vector3(b, yb - 0.9, g), Vector3(b, yb - 0.9, HAUT), Vector3(a, ya - 0.9, HAUT), mur)
	# les culees de part et d'autre d'une rue
	for q in c.ponts:
		for s: float in [q[0], q[1]]:
			if s < 1.0 or s > c.L - 1.0: continue
			var bas := minf(_sol(c, s, g), _sol(c, s, HAUT)) - h0 - 1.2
			var h: float = y.call(s) - 0.7
			t.bloc(Vector3(s, (bas + h) * 0.5, (g + HAUT) * 0.5), Vector3(1.3, h - bas, HAUT - g + 0.7), 0.3, _k("e3d6b8", 0.1))
	# rails, traverses, cable et galets (ou la cremaillere)
	for v: float in V:
		for i in n:
			var a := c.L * i / n as float; var b := c.L * (i + 1) / n as float
			var ya: float = y.call(a); var yb: float = y.call(b); var bz := Basis(Vector3(0, 0, 1), atan2(yb - ya, b - a)); var lo := Vector2(b - a, yb - ya).length() + 0.05
			for r: float in [-0.56, 0.56]: t.bloc(Vector3((a + b) * 0.5, (ya + yb) * 0.5 + 0.20, v + r), Vector3(lo, 0.17, 0.12), 0.04, fer, bz)
			if crem: t.bloc(Vector3((a + b) * 0.5, (ya + yb) * 0.5 + 0.19, v), Vector3(lo, 0.2, 0.16), 0.04, _k("5d6165"), bz)
			else: f.tube(Vector3(a, ya + 0.17, v), Vector3(b, yb + 0.17, v), 0.035, _k("3a3d40"), 5)
			for k in 2:
				var s := lerpf(a, b, 0.25 + k * 0.5)
				f.bloc(Vector3(s, y.call(s) + 0.05, v), Vector3(0.24, 0.16, 1.75), 0.06, tra, bz)
			if not crem and i % 4 == 0: f.bloc(Vector3(a, ya + 0.13, v), Vector3(0.26, 0.16, 0.32), 0.07, _k("d9a441"), bz)
	# l'escalier, avec un palier de temps en temps
	var e0 := d + 0.35; var e1 := HAUT - 0.35
	var np := int(c.L / 0.62)
	var mch := _k("e6dcc4")
	for i in np:
		var a := c.L * i / np as float; var b := c.L * (i + 1) / np as float
		var ya: float = y.call(a); var yb: float = y.call(b)
		t.m.quad(Vector3(a, yb + 0.05, e0), Vector3(b, yb + 0.05, e0), Vector3(b, yb + 0.05, e1), Vector3(a, yb + 0.05, e1), mch if i % 2 else _k("dccfb2"))
		t.m.quad(Vector3(a, yb + 0.05, e1), Vector3(a, ya - 0.05, e1), Vector3(a, ya - 0.05, e0), Vector3(a, yb + 0.05, e0), _k("b9aa88"))
	for i in n: # la bordure entre la voie et les marches
		var a := c.L * i / n as float; var b := c.L * (i + 1) / n as float
		var ya: float = y.call(a); var yb: float = y.call(b)
		t.bloc(Vector3((a + b) * 0.5, (ya + yb) * 0.5 + 0.12, d + 0.1), Vector3(Vector2(b - a, yb - ya).length() + 0.06, 0.5, 0.34), 0.14, cha, Basis(Vector3(0, 0, 1), atan2(yb - ya, b - a)))
	var s := 9.0; var j := 0
	var mi := (e0 + e1) * 0.5
	while s < c.L - 7.0:
		var yy: float = y.call(s)
		f.tube(Vector3(s, yy, mi), Vector3(s, yy + 3.5, mi), 0.10, fo, 8, 0.06)
		f.bloc(Vector3(s, yy + 0.25, mi), Vector3(0.4, 0.5, 0.4), 0.15, fo)
		if an < 1980:
			f.bloc(Vector3(s, yy + 3.8, mi), Vector3(0.44, 0.6, 0.44), 0.2, _k("ffe2a0", 0.9)); f.bloc(Vector3(s, yy + 4.16, mi), Vector3(0.56, 0.18, 0.56), 0.08, fo)
		else: f.bloc(Vector3(s, yy + 3.7, mi), Vector3(0.6, 0.6, 0.6), 0.29, _k("fff2cf", 0.9))
		var z := minf(s + 9.0, c.L - 6.0)
		f.tube(Vector3(s, yy + 1.0, mi), Vector3(z, y.call(z) + 1.0, mi), 0.05, fo, 6)
		for k in 3: f.tube(Vector3(lerpf(s, z, k / 3.0), y.call(lerpf(s, z, k / 3.0)), mi), Vector3(lerpf(s, z, k / 3.0), lerpf(yy, y.call(z), k / 3.0) + 1.0, mi), 0.04, fo, 6)
		s += 9.0; j += 1
	# massifs ronds au pied du mur de gauche
	s = 12.0
	while s < c.L - 12.0:
		if not _sous_pont(c, s) and not _sous_pont(c, s + 3.0) and not _sous_pont(c, s - 3.0):
			var ys := _sol(c, s, g - 1.6) - h0
			var r := 1.5 + 0.5 * sin(s * 1.7)
			f.bloc(Vector3(s, ys + r * 0.38, g - 1.7), Vector3(r * 1.5, r * 1.1, r * 1.2), r * 0.5, [_k("6fa04a"), _k("7fb052"), _k("5f9148")][int(s) % 3])
			for k in 4: f.bloc(Vector3(s + cos(k * 1.9) * r * 0.5, ys + r * 0.82, g - 1.7 + sin(k * 1.9) * r * 0.35), Vector3(0.3, 0.26, 0.3), 0.13, [_k("d9624a"), _k("f0c33c"), _k("f5f1e4")][int(s + k) % 3])
		s += 4.5
	for b in [0, 1]: _gare(c, t, f, an, b, g, d, y)
	var u: Vector2 = Vector2(c.x2 - c.x, c.z2 - c.z) / c.L
	var tf := Transform3D(Basis(Vector3(u.x, 0, u.y), Vector3.UP, Vector3(-u.y, 0, u.x)), Vector3(c.x, h0, c.z))
	var o := []
	for q in [[t, 5200.0], [f, 700.0]]:
		var am: ArrayMesh = q[0].m.fini()
		am.surface_set_material(0, jeu.monde.mat_gare)
		var i := MeshInstance3D.new()
		i.mesh = am; i.transform = tf; i.visibility_range_end = q[1]
		i.set_instance_shader_parameter("dedans", 0.0)
		add_child(i); o.append(i)
	for q in enseignes:
		var l := Label3D.new()
		l.text = "FUNICULAIRE" if not crem else "CRÉMAILLÈRE"
		l.font = load("res://polices/%s" % POLICE) if ResourceLoader.exists("res://polices/%s" % POLICE) else preload("res://pieces.gd").F7
		l.font_size = 64; l.pixel_size = 0.0085; l.outline_size = 0
		l.modulate = _k("1f3b34"); l.double_sided = false; l.shaded = false
		l.visibility_range_end = 260.0
		l.transform = tf * Transform3D(Basis(Vector3.UP, PI / 2.0 * q[1]), q[0])
		add_child(l); o.append(l)
	return o
## une petite gare a chaque bout : la voiture entre dessous, les voyageurs attendent sur les marches du quai
func _gare(c: Dictionary, t, f, an: int, haute: int, g: float, d: float, y: Callable) -> void:
	var s0: float = c.L - 9.4 if haute else -0.4; var s1: float = c.L + 0.4 if haute else 9.4
	var bout: float = c.L + 1.2 if haute else -1.2; var se := 1.0 if haute else -1.0
	var hb: float = y.call(c.L if haute else 0.0)
	var toit: float = maxf(y.call(s0), y.call(s1)) + 4.9
	var mi := (g + d) * 0.5; var la := d - g
	var fe := _k("2f5f4e") if an < 1935 else _k("8a4b32") if an < 1955 else _k("5b6b78") if an < 1980 else _k("e8ecee")
	var mu := _k("ecd9ae", 0.3) if an < 1980 else _k("eef0ee", 0.3)
	# le parvis devant la gare, au niveau de la rue
	var bas: float = minf(_sol(c, bout + se * 5.0, g), _sol(c, bout + se * 5.0, HAUT)) - c.P[0] - 0.8
	t.bloc(Vector3(bout + se * 1.8, (hb + bas) * 0.5, (g + HAUT) * 0.5), Vector3(6.6, hb - bas + 0.1, HAUT - g + 0.6), 0.3, _k("dccfb2", 0.7))
	# facade : deux piliers, un linteau en arc, le fronton
	for v: float in [g + 0.45, d - 0.35]: t.bloc(Vector3(bout, hb + 2.2, v), Vector3(1.0, 4.6, 1.1), 0.28, mu); t.bloc(Vector3(bout, hb + 0.4, v), Vector3(1.24, 0.9, 1.34), 0.3, _k("c9b88f", 0.1))
	var hf := toit - hb
	for k in 7:
		var a := PI * k / 6.0
		t.bloc(Vector3(bout, hb + 4.0 + sin(a) * 0.7, mi - cos(a) * (la * 0.5 - 0.7)), Vector3(0.9, 1.3, la / 6.0 + 0.5), 0.26, mu)
	t.bloc(Vector3(bout, hb + maxf(5.4, hf * 0.5 + 2.7), mi), Vector3(0.96, maxf(1.6, hf - 4.3), la + 0.5), 0.3, mu)
	t.bloc(Vector3(bout + se * 0.52, hb + 5.5, mi), Vector3(0.14, 0.95, la * 0.72), 0.06, fe if an < 1980 else _k("2f6fa8"))
	f.bloc(Vector3(bout + se * 0.62, hb + 5.5, mi), Vector3(0.08, 0.5, la * 0.6), 0.03, _k("f7efd8"))
	enseignes.append([Vector3(bout + se * 0.68, hb + 5.5, mi), se])
	# le portillon au milieu
	f.bloc(Vector3(bout, hb + 0.8, mi), Vector3(0.3, 1.3, 0.5), 0.12, fe)
	# les poteaux et le toit
	for q: float in [s0 + 0.8, (s0 + s1) * 0.5, s1 - 0.8]:
		for v: float in [g + 0.35, d - 0.25]:
			f.tube(Vector3(q, y.call(q), v), Vector3(q, toit, v), 0.13, fe, 10, 0.10)
			f.bloc(Vector3(q, toit - 0.35, v), Vector3(0.5, 0.3, 0.5), 0.13, fe)
	var L2: float = absf(bout - (s0 if haute else s1)) + 1.6; var cx: float = (bout + (s0 if haute else s1)) * 0.5
	if an < 1980:
		# deux pans arrondis, tuile ou ardoise
		var tu := _k("c4643f", 0.4) if c.id != "montmartre" else _k("6f7f8c", 0.5)
		for k in 8:
			var a0 := PI * k / 8.0; var a1 := PI * (k + 1) / 8.0; var r := la * 0.5 + 0.9
			var A := Vector2(mi - cos(a0) * r, toit + sin(a0) * 1.7); var B := Vector2(mi - cos(a1) * r, toit + sin(a1) * 1.7)
			t.nappe(Vector3(cx - L2 * 0.5, A.y, A.x), Vector3(cx + L2 * 0.5, A.y, A.x), Vector3(cx + L2 * 0.5, B.y, B.x), Vector3(cx - L2 * 0.5, B.y, B.x), tu)
			for x in [cx - L2 * 0.5, cx + L2 * 0.5]: t.nappe(Vector3(x, toit, mi), Vector3(x, A.y, A.x), Vector3(x, B.y, B.x), Vector3(x, toit, mi), mu)
		for v: float in [mi - la * 0.5 - 0.9, mi + la * 0.5 + 0.9]: t.bloc(Vector3(cx, toit, v), Vector3(L2 + 0.2, 0.34, 0.34), 0.15, fe)
	else:
		# une coque de verre
		for k in 10:
			var a0 := PI * k / 10.0; var a1 := PI * (k + 1) / 10.0; var r := la * 0.5 + 0.7
			var A := Vector2(mi - cos(a0) * r, toit - 0.4 + sin(a0) * 2.2); var B := Vector2(mi - cos(a1) * r, toit - 0.4 + sin(a1) * 2.2)
			t.nappe(Vector3(cx - L2 * 0.5, A.y, A.x), Vector3(cx + L2 * 0.5, A.y, A.x), Vector3(cx + L2 * 0.5, B.y, B.x), Vector3(cx - L2 * 0.5, B.y, B.x), _k("a9d4e2", 0.95))
			for k2 in 5:
				var x := cx + L2 * (k2 / 4.0 - 0.5)
				f.tube(Vector3(x, A.y, A.x), Vector3(x, B.y, B.x), 0.09, fe, 6)
		for v: float in [mi - la * 0.5 - 0.7, mi + la * 0.5 + 0.7]: t.bloc(Vector3(cx, toit - 0.4, v), Vector3(L2 + 0.2, 0.3, 0.3), 0.13, fe)

func _pas(v: String) -> float: return 34.0 if v in ["oeuf", "cabine8"] else 20.0 if v == "perche" else 16.0
func _monter(k: int, e: int) -> void:
	_vider(k)
	var c: Dictionary = L[k]
	fixe[k][0] = e
	fixe[k][3] = c.D[e][1]
	if c.has("vieux"):
		tracer(c)
		fixe[k][4] = _voie(c, int(c.D[e][0]))
	else: for q in [[0, 0.0, 900.0], [1, 900.0, 5000.0]]:
		var i := _ins(c.D[e][2], q[0], q[1], q[2])
		RenderingServer.instance_set_transform(i, Transform3D(Basis(), Vector3(c.x, c.h, c.z)))
		fixe[k][1].append(i)
	var n := 1 if c.k == "crem" else 2
	if c.k == "sieg": n = int(c.L / _pas(fixe[k][3])) * 2
	for j in n: fixe[k][2].append(_ins("cabv_" + fixe[k][3], 0 if n < 3 else 1, 0.0, 1600.0))
	var p := PackedVector3Array([Vector3(c.x, 0, c.z), Vector3(c.x2, 0, c.z2)])
	if c.has("vieux"): jeu.monde.degager(p, 9.0)
	else:
		for f: float in [0.0, 1.0]: jeu.monde.degager(PackedVector3Array([p[0].lerp(p[1], f), p[0].lerp(p[1], f)]), 12.0)

func haut(c: Dictionary, s: float) -> float:
	var n: int = c.P.size() - 1
	var f := clampf(s / c.L * n, 0.0, n - 0.001)
	return lerpf(c.P[int(f)], c.P[int(f) + 1], f - int(f))
func _place(c: Dictionary, s: float, v: float, sens: float, dy: float, penche: bool) -> Transform3D:
	var u: Vector2 = Vector2(c.x2 - c.x, c.z2 - c.z) / c.L
	var pe: float = (haut(c, s + 2.2) - haut(c, s - 2.2)) / 4.4 if penche else 0.0
	var x := Vector3(u.x * sens, pe * sens, u.y * sens).normalized()
	var z := Vector3(-x.z, 0, x.x).normalized()
	return Transform3D(Basis(x, z.cross(x), z), Vector3(c.x + u.x * s - u.y * v, haut(c, s) + dy, c.z + u.y * s + u.x * v))

func _process(dt: float) -> void:
	if jeu.monde == null or not li.rail.pret: return
	var ca: Vector3 = jeu.cam.global_position
	var go: float = 1.0 if jeu.mode == "auto" else minf(3.0, pa.vitesse) if pa.en_jeu else 1.0
	for k in L.size():
		var c: Dictionary = L[k]
		var loin := Vector2((c.x + c.x2) * 0.5 - ca.x, (c.z + c.z2) * 0.5 - ca.z).length()
		var e := epoque(c) if loin < 5200.0 else -1
		if e != fixe[k][0]:
			if e < 0: _vider(k); continue
			_monter(k, e)
		if e < 0 or loin > 1900.0: continue
		var I: Array = fixe[k][2]
		var vo: String = fixe[k][3]
		if c.k == "sieg":
			var pas := _pas(vo); var n := I.size() / 2
			T[k] = fmod(T[k] + dt * go * (2.4 if vo == "perche" else 3.0), pas * n)
			for j in n:
				var s: float = fmod(T[k] + j * pas, pas * n) / (pas * n) * c.L
				if j == n / 2: derniere[k] = _place(c, s, 1.9, 1.0, 0.0, false).origin
				var bout: bool = s < 2.5 or s > c.L - 2.5
				RenderingServer.instance_set_visible(I[j], not bout)
				RenderingServer.instance_set_visible(I[n + j], not bout)
				RenderingServer.instance_set_transform(I[j], _place(c, s, 1.9, 1.0, -0.1, false))
				RenderingServer.instance_set_transform(I[n + j], _place(c, c.L - s, -1.9, -1.0, -0.1, false))
			continue
		# va-et-vient : arret en gare, depart et arrivee en douceur
		var tele: bool = c.k == "tele"
		var v := 7.0 if tele else 4.0 if c.k == "crem" else 3.2
		var D: float = c.L / v + 8.0
		var m0 := 7.0 if tele else 8.5 if c.k == "crem" else 5.0
		T[k] = fmod(T[k] + dt * go, 2.0 * D)
		var f := clampf(((T[k] if T[k] < D else 2.0 * D - T[k]) - 4.0) / (D - 8.0), 0.0, 1.0)
		var s2: float = m0 + (c.L - 2.0 * m0) * f * f * (3.0 - 2.0 * f)
		derniere[k] = _place(c, s2, 0.0, 1.0, 0.0, false).origin
		if c.k == "crem": RenderingServer.instance_set_transform(I[0], _place(c, s2, 0.0, 1.0, 0.265, true))
		else:
			var ec := 2.6 if tele else 1.75
			RenderingServer.instance_set_transform(I[0], _place(c, s2, ec, 1.0, -0.05 if tele else 0.265, not tele))
			RenderingServer.instance_set_transform(I[1], _place(c, c.L - s2, -ec, 1.0, -0.05 if tele else 0.265, not tele))

## plus de visiteurs l'ete, et l'hiver au ski
func recette(c: Dictionary) -> float:
	var m: int = posmod(int(pa.g.get("mois", 0)), 12)
	var s: float = [1.9, 1.9, 1.5, 0.7, 0.3, 0.4, 0.8, 0.9, 0.4, 0.3, 0.5, 1.8][m] if c.id in ["auron", "valberg", "isola"] else [0.6, 0.6, 0.8, 1.0, 1.2, 1.4, 1.7, 1.7, 1.2, 0.9, 0.7, 0.7][m]
	return roundf(c.prix * 0.011 * s / 10.0) * 10.0
func acheter(c: Dictionary) -> bool:
	if a_moi(c) or pa.g.argent < c.prix or not ouvert(c): return false
	if not pa.g.has("cables"): pa.g.cables = {}
	pa.g.cables[c.id] = 1
	pa.payer(c.prix, "build")
	return true
func mois() -> void:
	for c in L: if a_moi(c) and ouvert(c): pa.gagner(recette(c), "cables")

func en(x: float, z: float) -> Dictionary:
	for c in L:
		if not ouvert(c): continue
		var u: Vector2 = Vector2(c.x2 - c.x, c.z2 - c.z) / c.L
		var p := Vector2(x - c.x, z - c.z)
		var s := p.dot(u)
		if s > -14.0 and s < c.L + 14.0 and absf(p.x * -u.y + p.y * u.x) < 9.0: return c
	return {}
