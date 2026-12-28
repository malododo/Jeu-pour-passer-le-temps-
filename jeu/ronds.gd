extends Node3D
## Les ronds-points : ils remplacent un a un les grands carrefours de campagne, de 1974 a 2005.
## Le choix se fait tout seul, dans un fil : un carrefour de grande route, plat, avec de la place autour et des rues bien ecartees.
var li: Node3D
var jeu: Node3D
var pa: Node
const Rail := preload("res://rail.gd")
const Trait := preload("res://gares.gd").Trait
const Reseau := preload("res://reseau.gd")
const RE := 15.5           # bord du goudron
const RI := 7.2            # bord de l'ilot
var L := []                # {c, an, b (rues : [angle, demi-largeur, hauteur au bord]), o, vu, no}
var tache := -1
var faits := {}            # carrefour de la circulation -> rond-point

static func _c(h: String) -> Color: return Color(Color(h).srgb_to_linear(), 1.0)
func _choisir() -> void:
	var re: RefCounted = li.re
	var aut = li.aut          # garde ici : la partie peut se fermer pendant ce calcul
	var du := {}
	for e in re.ne:
		for f in 2:
			var i: int = re.rues[e * 8 + f]
			if not du.has(i): du[i] = []
			du[i].append([e, f])
	var C := []
	for i in du:
		var B: Array = du[i]
		if B.size() < 3 or B.size() > 5: continue
		var mi := 9; var ok := true
		for b in B:
			mi = mini(mi, re.rang(b[0]))
			if re.longueur(b[0]) < 36.0 or re.rues[b[0] * 8 + 4] & 256: ok = false; break
		if not ok or mi > 3 or mi == 3 and absi(hash([i, 5])) % 3: continue
		var c: Vector3 = re.noeuds[i]
		if c.y < 1.0: continue
		var A := []
		for b in B:
			var p: Dictionary = re.place(b[0], RE + 3.0 if b[1] == 0 else re.longueur(b[0]) - RE - 3.0)
			var r := Vector2(p.p.x - c.x, p.p.z - c.z)
			if r.length() < RE or absf(p.p.y - c.y) > 1.1: ok = false; break
			A.append([r.angle(), re.largeur(b[0]), p.p.y])
		if not ok: continue
		A.sort_custom(func(x, y): return x[0] < y[0])
		for k in A.size(): if fposmod(A[(k + 1) % A.size()][0] - A[k][0], TAU) < 0.66: ok = false
		if ok: C.append([mi * 10 - B.size() + float(absi(hash(i)) % 100) * 0.12, c, A, i])
	C.sort_custom(func(x, y): return x[0] < y[0])
	# pas de rond-point sous une autoroute ni contre elle
	var pa_ := {}
	if aut: for q in aut.L: for w in q.p: pa_[Vector2i(int(w.x / 32.0), int(w.z / 32.0))] = true
	C = C.filter(func(q):
		for i in [-1, 0, 1]: for j in [-1, 0, 1]: if pa_.has(Vector2i(int(q[1].x / 32.0) + i, int(q[1].z / 32.0) + j)): return false
		return true)
	var G := {}
	var o := []
	for q in C:
		var c: Vector3 = q[1]
		var g := Vector2i(int(c.x / 260.0), int(c.z / 260.0)); var ok := true
		for i in [-1, 0, 1]: for j in [-1, 0, 1]:
			for z in G.get(g + Vector2i(i, j), []): if Vector2(z.x - c.x, z.z - c.z).length() < 260.0: ok = false
		if not ok: continue
		for k in 16:
			var u := Vector2.from_angle(k * TAU / 16.0) * (RE + 1.5)
			var h: float = li.rail.haut(c.x + u.x, c.z + u.y)
			if absf(h - c.y) > 1.5 or h < 0.6 or li.rail.drap(c.x + u.x, c.z + u.y) & 1 or jeu.monde.maison_en(c.x + u.x, c.z + u.y, 1.5).size(): ok = false; break
		if not ok or jeu.monde.maison_en(c.x, c.z, 9.0).size(): continue
		if not G.has(g): G[g] = []
		G[g].append(c)
		o.append({"c": c, "an": 1974 + absi(hash([q[3], 7])) % 32, "b": q[2], "o": [], "vu": false, "no": -1, "h": absi(hash([q[3], 3]))})
	call_deferred("_recevoir", o)
func _exit_tree() -> void:          # on ne ferme jamais la partie au milieu du calcul
	if tache >= 0: WorkerThreadPool.wait_for_task_completion(tache); tache = -2
func _recevoir(o: Array) -> void:
	if tache >= 0: WorkerThreadPool.wait_for_task_completion(tache)
	L = o
	tache = -2

## la hauteur du goudron : elle suit les rues qui arrivent, et passe toujours au-dessus de l'herbe
func haut(q: Dictionary, a: float, r: float) -> float:
	var B: Array = q.b; var n := B.size()
	var h: float = q.c.y
	for k in n:
		var a0: float = B[k][0]; var d := fposmod(B[(k + 1) % n][0] - a0, TAU); var t := fposmod(a - a0, TAU)
		if t <= d:
			h = lerpf(B[k][2], B[(k + 1) % n][2], smoothstep(0.0, 1.0, t / maxf(d, 0.01))); break
	h = lerpf(q.c.y, h, clampf(r / (RE + 3.0), 0.0, 1.0))
	return maxf(h, li.rail.haut(q.c.x + cos(a) * r, q.c.z + sin(a) * r)) + 0.07
func ouvert(q: Dictionary) -> bool: return pa.en_jeu and pa.an() >= q.an

var tic := 0
var an_vu := -1
func _process(_d: float) -> void:
	if jeu == null or jeu.monde == null or not li.rail.pret or not li.re.pret: return
	if tache == -1: tache = WorkerThreadPool.add_task(_choisir)
	if tache != -2: return
	tic += 1
	if tic % 12: return
	if an_vu != (pa.an() if pa.en_jeu else 0):
		an_vu = pa.an() if pa.en_jeu else 0
		_ouvrir()
	# ceux qui sont pres de l'oeil sont dessines, un a la fois
	var e: Vector3 = jeu.cam.global_position
	var mieux := {}; var bd := 1500.0
	for q in L:
		var d := e.distance_to(q.c)
		if q.vu and (d > 1900.0 or not q.get("la", false)): _effacer(q)
		elif not q.vu and q.get("la", false) and d < bd: bd = d; mieux = q
	if mieux.size(): _dessiner(mieux)
## la circulation et les bus tournent autour des ronds-points ouverts
func _ouvrir() -> void:
	var change := false
	for q in L:
		var la: bool = ouvert(q)
		if la and _occupe(q): la = false
		if q.get("la", false) != la: q.la = la; change = true
	if not change: return
	var R := {}
	for q in L:
		if not q.get("la", false): continue
		for i in [-1, 0, 1]: for j in [-1, 0, 1]:
			var g := Vector2i(floori(q.c.x / 64.0) + i, floori(q.c.z / 64.0) + j)
			if not R.has(g): R[g] = []
			R[g].append(q)
	Reseau.ronds = R; Reseau.rond_haut = haut
	if jeu.trafic: jeu.trafic.ronds_points(L)
## une gare ou une voie ferree du joueur occupe la place : on garde le carrefour
func _occupe(q: Dictionary) -> bool:
	if li.rail.ga.ici(q.c.x, q.c.z, RE + 4.0).size(): return true
	for v in pa.g.voies:
		var p: PackedVector3Array = li.rail.points(v)
		for i in p.size(): if absf(p[i].x - q.c.x) < RE + 5.0 and absf(p[i].z - q.c.z) < RE + 5.0: return true
	return false
func _effacer(q: Dictionary) -> void:
	for n in q.o: n.queue_free()
	q.o = []; q.vu = false
	jeu.monde.couper("r%d_%d" % [int(q.c.x), int(q.c.z)], [])

func _pt(q: Dictionary, a: float, r: float, dy := 0.0) -> Vector3: return Vector3(q.c.x + cos(a) * r, haut(q, a, r) + dy, q.c.z + sin(a) * r)
func _anneau(m, q: Dictionary, r0: float, y0: float, r1: float, y1: float, k: Color, n := 48) -> void:
	for i in n:
		var a := i * TAU / n; var b := (i + 1) * TAU / n
		m.quad(_pt(q, a, r1, y1), _pt(q, b, r1, y1), _pt(q, b, r0, y0), _pt(q, a, r0, y0), k)
func _dessiner(q: Dictionary) -> void:
	q.vu = true
	var c: Vector3 = q.c
	jeu.monde.degager(PackedVector3Array([c, c + Vector3(0.5, 0, 0)]), RE + 2.0)
	# l'ancien croisement s'efface sous le goudron neuf
	jeu.monde.couper("r%d_%d" % [int(c.x), int(c.z)], [Vector4(c.x, c.z, -1e5, RE + 0.25)])
	var t := Trait.new(); var m = t.m; var f := Trait.new()
	var gou := _c("4c4f59"); var bor := _c("e6dfcf"); var blanc := _c("f7f4ea"); var pave := _c("b98a72"); var herbe: Color = li.rail._champ(c, Vector3(0, 0, 1)).lerp(_c("7fb24e"), 0.55)
	# le goudron, puis un accotement qui descend dans l'herbe
	_anneau(m, q, RI, 0.0, RE, 0.0, gou)
	for i in 48:
		var a := i * TAU / 48; var b := (i + 1) * TAU / 48
		var P := [_pt(q, a, RE), _pt(q, b, RE), _pt(q, b, RE + 2.1), _pt(q, a, RE + 2.1)]
		P[2].y -= 0.35; P[3].y -= 0.35
		m.quad(P[3], P[2], P[1], P[0], bor.lerp(herbe, 0.55))
	# le trait du bord, en pointilles
	for i in 40:
		if i % 2: continue
		var a := i * TAU / 40; var b := a + TAU / 62.0
		f.m.quad(_pt(q, a, RE - 0.38, 0.03), _pt(q, b, RE - 0.38, 0.03), _pt(q, b, RE - 0.55, 0.03), _pt(q, a, RE - 0.55, 0.03), blanc)
	# la couronne pavee, la bordure ronde, puis la butte d'herbe
	_anneau(m, q, RI - 1.3, 0.10, RI, 0.02, pave)
	for z in [[RI - 1.3, 0.10, RI - 1.36, 0.30], [RI - 1.36, 0.30, RI - 1.52, 0.38], [RI - 1.52, 0.38, RI - 1.70, 0.34]]: _anneau(m, q, z[2], z[3], z[0], z[1], bor)
	var r0 := RI - 1.7
	for k in 6:
		var u := float(k) / 6.0; var w := float(k + 1) / 6.0
		_anneau(m, q, r0 * u, 0.32 + 0.95 * (1.0 - u * u), r0 * w, 0.32 + 0.95 * (1.0 - w * w), herbe, 32)
	_milieu(t, q, Vector3(c.x, haut(q, 0.0, 0.0) + 1.25, c.z))
	# a chaque entree : la ligne « cedez le passage », le triangle ; sur l'ilot, le rond bleu
	for b in q.b:
		var a: float = b[0]; var d := Vector3(cos(a), 0, sin(a)); var co := Vector3(-d.z, 0, d.x)
		# en entrant on roule a droite : le cote droit, vu de l'exterieur, est -co
		for k in 5:
			var u: float = -0.5 - k * b[1] / 5.0 * 0.98
			var P := _pt(q, a, RE + 0.6, 0.10) + co * u
			f.m.quad(P, P + co * -0.38, P + co * -0.38 + d * 0.5, P + d * 0.5, blanc)
		var s: Vector3 = c + d * (RE + 3.4) - co * (b[1] + 1.5); s.y = li.rail.haut(s.x, s.z)
		_triangle(f, s, d, co)
		var s2: Vector3 = _pt(q, a, RI - 2.0, 0.45)
		_rond_bleu(f, s2, d, co)
	for z in [[t, 2200.0], [f, 420.0]]:
		var am: ArrayMesh = z[0].m.fini(); am.surface_set_material(0, jeu.monde.mat_arbre)
		var n := MeshInstance3D.new(); n.mesh = am; n.visibility_range_end = z[1]; add_child(n); q.o.append(n)
	# le sol dur : on roule sur l'anneau, on bute sur l'ilot
	var F := PackedVector3Array()
	for i in 48:
		var a := i * TAU / 48; var b := (i + 1) * TAU / 48
		for z in [[RI, 0.02, RE, 0.0], [RE, 0.0, RE + 2.1, -0.35], [RI - 1.3, 0.10, RI, 0.02]]:
			var A := _pt(q, a, z[0], z[1]); var B := _pt(q, b, z[0], z[1]); var C := _pt(q, b, z[2], z[3]); var D := _pt(q, a, z[2], z[3])
			F.append_array(PackedVector3Array([A, B, C, A, C, D]))
	var co_ := StaticBody3D.new(); var s := CollisionShape3D.new(); var g := ConcavePolygonShape3D.new()
	g.backface_collision = true; g.set_faces(F); s.shape = g; co_.add_child(s)
	var s3 := CollisionShape3D.new(); var cy := CylinderShape3D.new(); cy.radius = RI - 1.6; cy.height = 2.4; s3.shape = cy; s3.position = c + Vector3(0, 0.3, 0); co_.add_child(s3)
	add_child(co_); q.o.append(co_)

func _triangle(t, p: Vector3, d: Vector3, co: Vector3) -> void:
	t.tube(p - Vector3(0, 0.5, 0), p + Vector3(0, 2.1, 0), 0.05, _c("a7aeb2"), 8)
	var o := p + Vector3(0, 2.35, 0)
	for z in [[0.52, 0.05, "d63a2f"], [0.33, 0.075, "fbfaf4"]]:
		var P := []
		for i in 3:
			var a := -PI / 2.0 + i * TAU / 3.0
			# des coins ronds
			for j in 5:
				var b := a + (j - 2) * 0.26
				P.append(o + (co * cos(a) + Vector3.UP * sin(a)) * z[0] * 0.80 + (co * cos(b * 1.0 + (j - 2) * 0.26) + Vector3.UP * sin(b * 1.0 + (j - 2) * 0.26)) * z[0] * 0.22 + d * z[1])
		var ce: Vector3 = o + d * z[1]
		for i in P.size(): t.nappe(ce, P[i], P[(i + 1) % P.size()], ce, _c(z[2]))
func _rond_bleu(t, p: Vector3, d: Vector3, co: Vector3) -> void:
	t.tube(p, p + Vector3(0, 0.9, 0), 0.05, _c("a7aeb2"), 8)
	var o := p + Vector3(0, 1.3, 0)
	for z in [[0.56, 0.04, "fbfaf4"], [0.50, 0.06, "1f62b4"]]:
		for i in 20:
			var a := i * TAU / 20; var b := (i + 1) * TAU / 20; var ce: Vector3 = o + d * z[1]
			t.nappe(ce, ce + (co * cos(a) + Vector3.UP * sin(a)) * z[0], ce + (co * cos(b) + Vector3.UP * sin(b)) * z[0], ce, _c(z[2]))
	# la fleche blanche vers la droite de celui qui arrive
	var e := o + d * 0.08; var w := _c("fbfaf4")
	t.nappe(e + co * 0.30 + Vector3(0, 0.07, 0), e - co * 0.08 + Vector3(0, 0.07, 0), e - co * 0.08 - Vector3(0, 0.07, 0), e + co * 0.30 - Vector3(0, 0.07, 0), w)
	t.nappe(e - co * 0.04 + Vector3(0, 0.22, 0), e - co * 0.36, e - co * 0.36, e - co * 0.04 - Vector3(0, 0.22, 0), w)

## ce qu'il y a au milieu depend de la region
func _boule(t, p: Vector3, r: float, k: Color, e := 1.0) -> void: t.bloc(p, Vector3(r * 2.0, r * 2.0 * e, r * 2.0), r * minf(1.0, e), k)
func _milieu(t, q: Dictionary, o: Vector3) -> void:
	var h: int = q.h
	var re_: String = li.rail.ouv.region(q.c.x, q.c.z) if li.rail.ouv else "idf"
	# une couronne de fleurs
	var FL := ["e8483f", "f5c33b", "f2f0ea", "e57fb0", "8a6fd1"]
	var n := 16 + h % 7
	for i in n:
		var a := i * TAU / n; var r := 3.9
		var p := Vector3(q.c.x + cos(a) * r, o.y - 0.42, q.c.z + sin(a) * r)
		_boule(t, p, 0.42, _c("5d9a45"), 0.8)
		for j in 3: _boule(t, p + Vector3(cos(a + j * 2.1) * 0.22, 0.30, sin(a + j * 2.1) * 0.22), 0.15, _c(FL[(i + h) % 2 * 2 + (h / 3) % 2]))
	match re_ in ["azu", "pro"]:
		true:
			if h % 2:
				# un olivier au tronc tordu
				t.tube(o - Vector3(0, 0.3, 0), o + Vector3(0.25, 1.3, 0.1), 0.42, _c("8d7a62"), 12, 0.28); t.tube(o + Vector3(0.25, 1.3, 0.1), o + Vector3(-0.5, 2.4, 0.2), 0.24, _c("8d7a62"), 10, 0.15); t.tube(o + Vector3(0.25, 1.3, 0.1), o + Vector3(0.9, 2.3, -0.3), 0.22, _c("8d7a62"), 10, 0.14)
				for z in [[-0.7, 2.9, 0.2, 1.15], [1.0, 2.8, -0.3, 1.1], [0.1, 3.5, -0.1, 1.2], [0.2, 2.8, 0.9, 0.9]]: _boule(t, o + Vector3(z[0], z[1], z[2]), z[3], _c("93a67a"), 0.82)
			else:
				# des amphores et de la lavande
				for i in 3:
					var a := i * TAU / 3.0; var p := o + Vector3(cos(a), 0, sin(a)) * 1.1
					t.tube(p - Vector3(0, 0.2, 0), p + Vector3(0, 0.7, 0), 0.30, _c("c97a4c"), 14, 0.52); t.tube(p + Vector3(0, 0.7, 0), p + Vector3(0, 1.25, 0), 0.52, _c("c97a4c"), 14, 0.22); t.tube(p + Vector3(0, 1.25, 0), p + Vector3(0, 1.55, 0), 0.22, _c("d98a5a"), 14, 0.34); _boule(t, p + Vector3(0, 1.62, 0), 0.40, _c("8f78c9"), 0.7)
				_boule(t, o + Vector3(0, 0.2, 0), 0.7, _c("8f78c9"), 0.8)
		_:
			match h % 4:
				0:
					# une fontaine a deux vasques
					t.tube(o - Vector3(0, 0.3, 0), o + Vector3(0, 0.35, 0), 1.9, _c("d9cfb8"), 24, 2.05); t.tube(o + Vector3(0, 0.36, 0), o + Vector3(0, 0.37, 0), 0.01, _c("7fc4dd"), 24, 1.8)
					t.tube(o, o + Vector3(0, 1.5, 0), 0.34, _c("d9cfb8"), 14, 0.22); t.tube(o + Vector3(0, 1.35, 0), o + Vector3(0, 1.6, 0), 0.3, _c("d9cfb8"), 20, 1.0); t.tube(o + Vector3(0, 1.61, 0), o + Vector3(0, 1.62, 0), 0.01, _c("7fc4dd"), 20, 0.88)
					for i in 8:
						var a := i * TAU / 8.0; var d := Vector3(cos(a), 0, sin(a)); var av := o + Vector3(0, 2.2, 0)
						for k in range(1, 6):
							var u := k / 5.0; var b := o + d * u * 1.5 + Vector3(0, 2.2 + 0.5 * u - 2.3 * u * u, 0)
							t.tube(av, b, 0.05, _c("c9ecf5"), 6); av = b
				1:
					# de gros rochers et trois cypres ronds
					for z in [[-0.8, 0.0, 0.5, 0.95], [0.6, 0.1, 0.8, 0.75], [0.4, 0.0, -0.8, 0.85]]: t.bloc(o + Vector3(z[0], z[1], z[2]), Vector3(z[3] * 2.0, z[3] * 1.5, z[3] * 1.7), z[3] * 0.6, _c("a9a69c"), Basis(Vector3.UP, z[0]))
					for i in 3:
						var a := i * TAU / 3.0 + 0.6; var p := o + Vector3(cos(a), 0, sin(a)) * 2.0
						t.tube(p - Vector3(0, 0.6, 0), p + Vector3(0, 0.2, 0), 0.13, _c("7c5f45"), 8); _boule(t, p + Vector3(0, 0.9, 0), 0.75, _c("4f8a4a"), 1.0); _boule(t, p + Vector3(0, 1.75, 0), 0.52, _c("5a9853"), 1.0)
				2:
					# une vieille charrette fleurie
					var b := _c("a8743f")
					t.bloc(o + Vector3(0, 0.95, 0), Vector3(2.6, 0.55, 1.3), 0.14, b); _boule(t, o + Vector3(-0.7, 1.3, 0), 0.5, _c("e8483f"), 0.7); _boule(t, o + Vector3(0, 1.35, 0.1), 0.55, _c("f5c33b"), 0.7); _boule(t, o + Vector3(0.75, 1.3, -0.1), 0.5, _c("e57fb0"), 0.7)
					for s: float in [-1.0, 1.0]:
						var ce := o + Vector3(0, 0.62, s * 0.82)
						for i in 18:
							var a0 := i * TAU / 18.0; var a1 := (i + 1) * TAU / 18.0
							t.tube(ce + Vector3(cos(a0), sin(a0), 0) * 0.78, ce + Vector3(cos(a1), sin(a1), 0) * 0.78, 0.075, _c("6e4a2c"), 8)
						for i in 4: t.tube(ce - Vector3(cos(i * PI / 4.0), sin(i * PI / 4.0), 0) * 0.75, ce + Vector3(cos(i * PI / 4.0), sin(i * PI / 4.0), 0) * 0.75, 0.05, _c("8a6038"), 6)
						t.tube(o + Vector3(1.2, 0.85, s * 0.45), o + Vector3(2.9, 0.25, s * 0.45), 0.07, b, 8)
				3:
					# un bel arbre rond et son banc de fleurs
					t.tube(o - Vector3(0, 0.4, 0), o + Vector3(0, 2.2, 0), 0.34, _c("7c5f45"), 12, 0.24)
					for z in [[0.0, 3.6, 0.0, 1.7], [1.0, 3.0, 0.3, 1.1], [-0.9, 3.1, 0.5, 1.15], [0.1, 2.9, -1.0, 1.05]]: _boule(t, o + Vector3(z[0], z[1], z[2]), z[3], _c("6fae4c") if z[3] < 1.5 else _c("7cbb55"), 0.88)
