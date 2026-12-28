extends RefCounted
## Les ponts, les tunnels et leurs styles : selon l'annee de construction, la region, la hauteur et la longueur, avec plusieurs variantes.
## Un ouvrage garde pour toujours le style de l'annee ou il a ete bati.
var rail: Node3D
var force := []            # pour les photos d'essai : [famille, variante]

static func _c(h: String) -> Color: return Color(Color(h).srgb_to_linear(), 1.0)
## la pierre de chaque pays : [mur, mur 2, encadrement, encadrement 2, dessous]
const PIERRES := {
	"nor": ["b86f56", "ab634c", "efe6d2", "ddd0b4", "8f5744"], "idf": ["d6bf95", "c9b084", "f0e6cf", "dccba6", "a08a64"],
	"cha": ["e2d3ae", "d6c59c", "b9705a", "a8614c", "a8987a"], "cen": ["8a8580", "7c7772", "e6dcc6", "cfc3a8", "625d58"],
	"rho": ["dcc79d", "cfb88c", "f0e4c6", "ddcda6", "a39066"], "alp": ["aeaca6", "9f9d98", "d9d4c8", "c4beb0", "77746e"],
	"pro": ["e4cb98", "d8bc86", "f5e8c8", "e6d3a6", "ab9464"], "azu": ["ecd3a2", "dfc28e", "faf0d8", "ecdab2", "b29a6a"]}
const FERS := ["8f4a36", "4c6d5c", "76838c", "3f5566", "a8763e"]

static func de(v: Dictionary) -> int: return int(v.get("an", 1900))
var reg := {}
func region(x: float, z: float) -> String:
	var c := Vector2i(int(x / 512.0), int(z / 512.0))
	if not reg.has(c): reg[c] = _region(c.x * 512.0 + 256.0, c.y * 512.0 + 256.0)
	return reg[c]
func _region(x: float, z: float) -> String:
	var b := "idf"; var bd := 1e18
	for t in rail.li.villes:
		var d: float = (t.x - x) * (t.x - x) + (t.z - z) * (t.z - z)
		if d < bd: bd = d; b = t.reg
	return "azu" if b == "mon" else b
func pierre(x: float, z: float) -> Array: return PIERRES.get(region(x, z), PIERRES.idf).map(func(h): return _c(h))

## le style d'un pont : {s: famille, var: variante, sp: portee, n: travees, coul...}
func pont(v: Dictionary, p: PackedVector3Array, i0: int, i1: int, l: float, h: float) -> Dictionary:
	var an := de(v)
	var m := p[(i0 + i1) / 2]
	var r := RandomNumberGenerator.new()
	r.seed = hash([int(m.x / 8.0), int(m.z / 8.0), an / 10])
	var t := r.randf()
	var s := "pierre"
	if an < 1925: s = "metal" if l > 40.0 and t < 0.38 else "pierre"
	elif an < 1960: s = "arc" if h > 9.0 and l > 50.0 and t < 0.6 else "metal" if t < 0.35 else "poutre" if t > 0.8 else "pierre"
	elif an < 1985: s = "arc" if h > 14.0 and l > 80.0 and t < 0.3 else "poutre"
	else: s = "haubans" if l > 150.0 and h > 10.0 and t < 0.55 else "poutre"
	var va := r.randi() % 3
	if force.size(): s = force[0]; va = force[1] % 3
	var sp: float = {"pierre": [18.0, 26.0, 13.0][va], "metal": [36.0, 30.0, 48.0][va], "arc": [44.0, 36.0, 54.0][va], "poutre": [32.0, 26.0, 40.0][va], "haubans": 130.0}[s]
	# les hautes vallees : des arches plus larges, jamais des allumettes
	if s == "pierre" and h > 22.0: sp = maxf(sp, 20.0)
	var n := maxi(1, roundi(l / sp))
	return {"s": s, "var": va, "sp": l / n, "n": n, "l": l, "h": h, "p": pierre(m.x, m.z), "fer": _c(FERS[r.randi() % FERS.size()]), "beton": _c(["dcd6c6", "cfcabd", "e6e0d0"][r.randi() % 3]), "an": an}

## une barre : un tube a six pans, bords doux
static func barre(m, a: Vector3, b: Vector3, r: float, k: Color, n := 6) -> void:
	var d := (b - a).normalized()
	var u := d.cross(Vector3.UP if absf(d.y) < 0.95 else Vector3.RIGHT).normalized()
	var w := u.cross(d)
	for i in n:
		var x := TAU * i / n; var y := TAU * (i + 1) / n
		var e := (u * cos(x) + w * sin(x)) * r; var f := (u * cos(y) + w * sin(y)) * r
		m.quad(a + e, a + f, b + f, b + e, k)
## une pile ronde ou allongee, un peu plus large en bas
static func pile(m, c: Vector3, bas: float, haut: float, f: Vector3, t: Vector3, rf: float, rt0: float, rt1: float, k: Color, k2: Color, eva := 1.22) -> void:
	for q in 14:
		var u := q * TAU / 14.0; var w := (q + 1) * TAU / 14.0
		var P := func(x: float, r: float, y: float) -> Vector3:
			var s := sin(x)
			return Vector3(c.x, y, c.z) + f * cos(x) * rf * r + t * (s * (rt1 if s > 0.0 else rt0) * r)
		m.quad(P.call(u, eva, bas), P.call(w, eva, bas), P.call(w, 0.96, haut), P.call(u, 0.96, haut), k if q % 2 else k2)

## un morceau de pont, de u0 a u1 metres depuis la culee
func dessiner(m, a: Vector3, b: Vector3, ta: Vector3, tb: Vector3, u0: float, u1: float, R: Dictionary) -> void:
	var pa: Array = R.p
	match R.s:
		"pierre": _pierre(m, a, b, ta, tb, u0, u1, R)
		"metal":
			_tablier(m, a, b, ta, tb, -0.95, R.fer, R.fer.darkened(0.25))
			_metal(m, a, b, ta, tb, u0, u1, R)
			_piles(m, a, b, ta, tb, u0, u1, R, pa[0], pa[1], 1.25, 2.7, -1.0)
		"arc":
			_tablier(m, a, b, ta, tb, -0.9, R.beton, R.beton.darkened(0.2))
			_garde(m, a, b, ta, tb, u0, u1, R.beton, _c("5d6a66"))
			_arc(m, a, b, ta, tb, u0, u1, R)
		"poutre":
			_caisson(m, a, b, ta, tb, R, 2.3)
			_garde(m, a, b, ta, tb, u0, u1, R.beton, _c("6b7a80"))
			_piles_beton(m, a, b, ta, tb, u0, u1, R)
		"haubans":
			_caisson(m, a, b, ta, tb, R, 1.5)
			_garde(m, a, b, ta, tb, u0, u1, R.beton, _c("6b7a80"))
			_haubans(m, a, b, ta, tb, u0, u1, R)

func _tablier(m, a: Vector3, b: Vector3, ta: Vector3, tb: Vector3, bas: float, k: Color, k2: Color) -> void:
	m.bande(a, b, ta, tb, [[-2.7, bas], [-2.85, bas + 0.2], [-2.85, 0.0], [-2.7, 0.14], [-2.5, 0.0], [2.5, 0.0], [2.7, 0.14], [2.85, 0.0], [2.85, bas + 0.2], [2.7, bas]], k)
	m.bande(a, b, ta, tb, [[2.7, bas], [-2.7, bas]], k2)
func _caisson(m, a: Vector3, b: Vector3, ta: Vector3, tb: Vector3, R: Dictionary, h: float) -> void:
	var k: Color = R.beton
	m.bande(a, b, ta, tb, [[-1.3, -h], [-1.65, -h + 0.25], [-2.0, -0.75], [-2.95, -0.32], [-3.05, 0.0], [-2.95, 0.34], [-2.7, 0.34], [-2.6, 0.0], [2.6, 0.0], [2.7, 0.34], [2.95, 0.34], [3.05, 0.0], [2.95, -0.32], [2.0, -0.75], [1.65, -h + 0.25], [1.3, -h]], k)
	m.bande(a, b, ta, tb, [[1.3, -h], [-1.3, -h]], k.darkened(0.22))
## un garde-corps leger : un poteau tous les trois metres
func _garde(m, a: Vector3, b: Vector3, ta: Vector3, tb: Vector3, u0: float, u1: float, _k: Color, fer: Color) -> void:
	for s: float in [-1.0, 1.0]:
		var c: Vector3 = a + ta * m.large(2.82 * s, m.ea); var d: Vector3 = b + tb * m.large(2.82 * s, m.eb)
		for y: float in [0.85, 1.25]: barre(m, c + Vector3(0, y, 0), d + Vector3(0, y, 0), 0.05, fer, 4)
		var q := ceilf(u0 / 3.0) * 3.0
		while q < u1:
			var e := c.lerp(d, (q - u0) / maxf(0.01, u1 - u0))
			barre(m, e + Vector3(0, 0.2, 0), e + Vector3(0, 1.28, 0), 0.055, fer, 4)
			q += 3.0

## les piles sous chaque jonction de travees
func _aux_piles(a: Vector3, b: Vector3, ta: Vector3, tb: Vector3, u0: float, u1: float, R: Dictionary, f: Callable) -> void:
	for k in range(1, int(R.n)):
		var u: float = k * R.sp
		if u < u0 or u >= u1: continue
		var q := (u - u0) / maxf(0.01, u1 - u0)
		f.call(a.lerp(b, q), ta.lerp(tb, q).normalized(), q)
func _sol(c: Vector3) -> float: return minf(rail.haut(c.x, c.z), c.y - 3.0) - 1.5
func _piles(m, a: Vector3, b: Vector3, ta: Vector3, tb: Vector3, u0: float, u1: float, R: Dictionary, k: Color, k2: Color, rf: float, rt: float, haut: float) -> void:
	var f := (b - a).normalized(); f.y = 0
	_aux_piles(a, b, ta, tb, u0, u1, R, func(c: Vector3, t: Vector3, q: float):
		if rail.drap(c.x, c.z) & 2 and c.y - rail.haut(c.x, c.z) < 9.0: return
		var e: Vector2 = m.ea.lerp(m.eb, q)
		pile(m, c, _sol(c), c.y + haut - 0.35, f, t, rf, rt + e.x, rt + e.y, k, k2)
		# un chapeau de pierre claire
		pile(m, c, c.y + haut - 0.4, c.y + haut, f, t, rf * 1.2, rt * 1.08 + e.x, rt * 1.08 + e.y, R.p[2], R.p[3], 1.0))

func _pierre(m, a: Vector3, b: Vector3, ta: Vector3, tb: Vector3, u0: float, u1: float, R: Dictionary) -> void:
	var p: Array = R.p
	m.bande(a, b, ta, tb, [[-2.7, -1.5], [-2.7, -0.35]], p[0])
	m.bande(a, b, ta, tb, [[2.7, -0.35], [2.7, -1.5]], p[0])
	# corniche claire et parapet arrondi
	m.bande(a, b, ta, tb, [[-2.7, -0.35], [-2.95, -0.2], [-2.95, 0.0], [-2.8, 0.1], [-2.8, 0.72], [-2.72, 0.86], [-2.58, 0.86], [-2.5, 0.72], [-2.5, 0.0]], p[2])
	m.bande(a, b, ta, tb, [[2.5, 0.0], [2.5, 0.72], [2.58, 0.86], [2.72, 0.86], [2.8, 0.72], [2.8, 0.1], [2.95, 0.0], [2.95, -0.2], [2.7, -0.35]], p[2])
	m.bande(a, b, ta, tb, [[-2.5, 0.0], [2.5, 0.0]], p[3])
	if R.h < 4.2:
		m.bande(a, b, ta, tb, [[2.7, -1.5], [-2.7, -1.5]], p[4])
		return
	var sp: float = R.sp
	var mont := minf(R.h * (0.62 if R["var"] != 1 else 0.45), sp * (0.42 if R["var"] != 1 else 0.24))
	var ar := func(u: float) -> float:
		var t := clampf(absf(fposmod(u, sp) / sp - 0.5) * 2.0, 0.0, 1.0) * 1.10
		return -2.1 - mont * (1.0 - sqrt(maxf(0.0, 1.0 - minf(1.0, t) ** 2)))
	# entre les pieds de l'arche, le mur descend dans la pile
	var N := 4
	for q in N:
		var u := float(q) / N; var w := float(q + 1) / N
		var y0: float = ar.call(lerpf(u0, u1, u) + 0.001); var y1: float = ar.call(lerpf(u0, u1, w) - 0.001)
		var A := a.lerp(b, u); var B := a.lerp(b, w); var tA := ta.lerp(tb, u); var tB := ta.lerp(tb, w)
		var eA: Vector2 = m.ea.lerp(m.eb, u); var eB: Vector2 = m.ea.lerp(m.eb, w)
		for s: float in [-1.0, 1.0]:
			var c: Vector3 = A + tA * m.large(2.62 * s, eA); var d: Vector3 = B + tB * m.large(2.62 * s, eB)
			var c2: Vector3 = A + tA * m.large(2.80 * s, eA); var d2: Vector3 = B + tB * m.large(2.80 * s, eB)
			var h := Vector3(0, -1.45, 0)
			var v0 := Vector3(0, y0, 0); var v1 := Vector3(0, y1, 0); var ep := Vector3(0, 0.62, 0)
			if s < 0:
				m.quad(c + v0, d + v1, d + h, c + h, p[0])
				m.quad(c2 + v0, d2 + v1, d2 + v1 + ep, c2 + v0 + ep, p[2] if (q + int(u0)) % 2 else p[3])
				m.quad(c2 + v0 + ep, d2 + v1 + ep, d + v1 + ep, c + v0 + ep, p[3])
			else:
				m.quad(c + h, d + h, d + v1, c + v0, p[0])
				m.quad(c2 + v0 + ep, d2 + v1 + ep, d2 + v1, c2 + v0, p[2] if (q + int(u0)) % 2 else p[3])
				m.quad(c + v0 + ep, d + v1 + ep, d2 + v1 + ep, c2 + v0 + ep, p[3])
		m.quad(A + tA * m.large(2.8, eA) + Vector3(0, y0, 0), B + tB * m.large(2.8, eB) + Vector3(0, y1, 0), B + tB * m.large(-2.8, eB) + Vector3(0, y1, 0), A + tA * m.large(-2.8, eA) + Vector3(0, y0, 0), p[4])
	_piles(m, a, b, ta, tb, u0, u1, R, p[0], p[1], 1.05 + sp * 0.032, 2.6, -2.1 - mont + 1.15)
	if R["var"] == 2:
		# des contreforts montent jusqu'a la corniche
		var f := (b - a).normalized(); f.y = 0
		_aux_piles(a, b, ta, tb, u0, u1, R, func(c: Vector3, t: Vector3, q: float):
			var e: Vector2 = m.ea.lerp(m.eb, q)
			pile(m, c, c.y - 2.1 - mont, c.y - 0.3, f, t, 0.7, 2.95 + e.x, 2.95 + e.y, p[2], p[3], 1.0))

func _metal(m, a: Vector3, b: Vector3, ta: Vector3, tb: Vector3, u0: float, u1: float, R: Dictionary) -> void:
	var k: Color = R.fer; var k2 := k.lightened(0.12)
	var pas := 3.0
	var sp: float = R.sp
	# hauteur de la poutre le long de la travee : droite, dessous, ou en arc
	var H := func(u: float) -> Vector2:
		var f := fposmod(u, sp) / sp
		if R["var"] == 0: return Vector2(-0.7, 2.3)
		if R["var"] == 1: return Vector2(-3.4 if R.h > 6.0 else -0.7, -0.7 if R.h > 6.0 else 1.6)
		return Vector2(-0.7, 1.1 + 5.4 * sin(PI * f))
	var P := func(u: float, s: float, y: float) -> Vector3:
		var q := (u - u0) / maxf(0.01, u1 - u0)
		var e: Vector2 = m.ea.lerp(m.eb, q)
		return a.lerp(b, q) + ta.lerp(tb, q) * m.large((3.05 if R["var"] != 1 or R.h <= 6.0 else 2.3) * s, e) + Vector3(0, y, 0)
	var L := [u0]
	var x := ceilf(u0 / pas) * pas
	if x <= u0 + 0.01: x += pas
	while x < u1 - 0.01: L.append(x); x += pas
	L.append(u1)
	for i in L.size() - 1:
		var p: float = L[i]; var q: float = L[i + 1]
		var g: Vector2 = H.call(p + 0.001); var h: Vector2 = H.call(q - 0.001)
		for s: float in [-1.0, 1.0]:
			barre(m, P.call(p, s, g.x), P.call(q, s, h.x), 0.20, k)
			barre(m, P.call(p, s, g.y), P.call(q, s, h.y), 0.22, k2)
			# croix et montants, cales sur les panneaux de trois metres
			var c0 := floorf(p / pas + 0.001) * pas
			var f0 := (p - c0) / pas; var f1 := (q - c0) / pas
			var g0: Vector2 = H.call(maxf(0.0, c0) + 0.001); var g1: Vector2 = H.call(minf(R.l, c0 + pas) - 0.001)
			barre(m, P.call(p, s, lerpf(g0.x, g1.y, f0)), P.call(q, s, lerpf(g0.x, g1.y, f1)), 0.10, k, 4)
			barre(m, P.call(p, s, lerpf(g0.y, g1.x, f0)), P.call(q, s, lerpf(g0.y, g1.x, f1)), 0.10, k, 4)
			if absf(p - c0) < 0.02: barre(m, P.call(p, s, g.x), P.call(p, s, g.y), 0.13, k2, 4)
		if R["var"] == 2 and absf(p - floorf(p / 6.0 + 0.001) * 6.0) < 0.02 and g.y > 5.6: barre(m, P.call(p, -1.0, g.y), P.call(p, 1.0, g.y), 0.13, k, 4)
	if R["var"] == 1 and R.h > 6.0: _garde(m, a, b, ta, tb, u0, u1, k, k2)

func _arc(m, a: Vector3, b: Vector3, ta: Vector3, tb: Vector3, u0: float, u1: float, R: Dictionary) -> void:
	var k: Color = R.beton; var k2 := k.darkened(0.12)
	var sp: float = R.sp
	var fl := minf(R.h * 0.72, sp * [0.42, 0.34, 0.38][R["var"]])
	var Y := func(u: float) -> float:
		var f := fposmod(u, sp) / sp * 2.0 - 1.0
		return -1.5 - fl * f * f
	var N := 3
	for i in N:
		var u := float(i) / N; var w := float(i + 1) / N
		var x0 := lerpf(u0, u1, u) + 0.001; var x1 := lerpf(u0, u1, w) - 0.001
		var y0: float = Y.call(x0); var y1: float = Y.call(x1)
		var A := a.lerp(b, u) + Vector3(0, y0, 0); var B := a.lerp(b, w) + Vector3(0, y1, 0)
		var tA := ta.lerp(tb, u); var tB := ta.lerp(tb, w)
		var x: Vector2 = m.ea; var y: Vector2 = m.eb
		m.ea = x.lerp(y, u); m.eb = x.lerp(y, w)
		var e := 0.55 + 0.35 * absf(fposmod(x0, sp) / sp * 2.0 - 1.0)
		m.bande(A, B, tA, tB, [[-2.0, -e], [-2.15, -e + 0.18], [-2.15, e - 0.18], [-2.0, e], [2.0, e], [2.15, e - 0.18], [2.15, -e + 0.18], [2.0, -e], [-2.0, -e]], k)
		m.ea = x; m.eb = y
	# les poteaux entre l'arc et le tablier
	var pas: float = sp / roundf(sp / [5.0, 4.0, 6.5][R["var"]])
	var q := ceilf(u0 / pas) * pas
	while q < u1:
		var f := (q - u0) / maxf(0.01, u1 - u0)
		var c := a.lerp(b, f); var t := ta.lerp(tb, f); var e: Vector2 = m.ea.lerp(m.eb, f)
		var y: float = Y.call(q)
		if y < -2.6:
			for s: float in [-1.0, 1.0]: barre(m, c + t * m.large(1.75 * s, e) + Vector3(0, y, 0), c + t * m.large(1.75 * s, e) + Vector3(0, -0.85, 0), 0.30, k2, 8)
		q += pas
	var f := (b - a).normalized(); f.y = 0
	_aux_piles(a, b, ta, tb, u0, u1, R, func(c: Vector3, t: Vector3, g: float):
		var e: Vector2 = m.ea.lerp(m.eb, g)
		if rail.drap(c.x, c.z) & 2 and c.y - rail.haut(c.x, c.z) < 9.0: return
		pile(m, c, _sol(c), c.y - 1.5 - fl + 0.6, f, t, 1.6, 2.6 + e.x, 2.6 + e.y, k2, k))

func _piles_beton(m, a: Vector3, b: Vector3, ta: Vector3, tb: Vector3, u0: float, u1: float, R: Dictionary) -> void:
	var k: Color = R.beton; var k2 := k.darkened(0.06)
	var f := (b - a).normalized(); f.y = 0
	_aux_piles(a, b, ta, tb, u0, u1, R, func(c: Vector3, t: Vector3, q: float):
		if rail.drap(c.x, c.z) & 2 and c.y - rail.haut(c.x, c.z) < 9.0: return
		var e: Vector2 = m.ea.lerp(m.eb, q)
		_pile_beton(m, c, t, f, e, int(R["var"]), k, k2))

func _pile_beton(m, c: Vector3, t: Vector3, f: Vector3, e: Vector2, va: int, k: Color, k2: Color) -> void:
	var bas := _sol(c); var h := c.y - 2.3
	if va == 0: pile(m, c, bas, h, f, t, 0.75, 1.35 + e.x, 1.35 + e.y, k, k2, 1.05)
	elif va == 1:
		for s: float in [-1.0, 1.0]: barre(m, Vector3(c.x, bas, c.z) + t * m.large(1.3 * s, e), Vector3(c.x, h, c.z) + t * m.large(1.3 * s, e), 0.55, k, 12)
		barre(m, Vector3(c.x, h - 0.1, c.z) + t * m.large(-1.9, e), Vector3(c.x, h - 0.1, c.z) + t * m.large(1.9, e), 0.5, k2, 10)
	else:
		# la pile s'ouvre en Y vers le tablier
		var y := maxf(bas + 1.0, h - 4.2)
		pile(m, c, bas, y, f, t, 0.7, 1.0, 1.0, k, k2, 1.25)
		for s: float in [-1.0, 1.0]: barre(m, Vector3(c.x, y - 0.5, c.z) + t * 0.35 * s, Vector3(c.x, h + 0.2, c.z) + t * m.large(1.7 * s, e), 0.52, k, 10)

func _haubans(m, a: Vector3, b: Vector3, ta: Vector3, tb: Vector3, u0: float, u1: float, R: Dictionary) -> void:
	var k: Color = R.beton.lightened(0.2); var bl := _c("f2f0e8")
	var f := (b - a).normalized(); f.y = 0
	var n := int(R.n) + 1
	var H := clampf(R.sp * 0.24, 16.0, 34.0)
	for j in n:
		var u: float = (j + 0.5) * R.l / n
		var dem: float = R.l / n * 0.46
		# le pylone
		if u >= u0 and u < u1:
			var q := (u - u0) / maxf(0.01, u1 - u0)
			var c := a.lerp(b, q); var t := ta.lerp(tb, q); var e: Vector2 = m.ea.lerp(m.eb, q)
			var bas := _sol(c)
			for s: float in [-1.0, 1.0]:
				var p: Vector3 = t * m.large(3.7 * s, e)
				barre(m, Vector3(c.x, bas, c.z) + p * 1.25, c + p, 0.85, k, 12)
				if R["var"] == 2: barre(m, c + p, c + Vector3(0, H, 0) + p, 0.62, k, 12)
				else: barre(m, c + p, c + Vector3(0, H, 0) + p * 0.10, 0.62, k, 12)
			barre(m, c + t * m.large(-3.9, e) + Vector3(0, -1.6, 0), c + t * m.large(3.9, e) + Vector3(0, -1.6, 0), 0.6, k, 10)
			if R["var"] == 2: barre(m, c + t * m.large(-3.7, e) + Vector3(0, H * 0.8, 0), c + t * m.large(3.7, e) + Vector3(0, H * 0.8, 0), 0.45, k, 10)
		# les cables : chacun part du point du tablier qui est dans ce morceau
		if u1 < u - dem or u0 > u + dem: continue
		var pas := 9.0
		var x := ceilf((u0 - u) / pas) * pas + u
		while x < u1:
			var d := absf(x - u)
			if d > 6.0 and d < dem:
				var q := (x - u0) / maxf(0.01, u1 - u0)
				var c := a.lerp(b, q); var t := ta.lerp(tb, q); var e: Vector2 = m.ea.lerp(m.eb, q)
				# vers le haut du pylone, dans l'axe de la voie
				var o := c + f * (u - x) + Vector3(0, H * ((0.55 + 0.43 * d / dem) if R["var"] == 1 else 0.96), 0)
				for s: float in [-1.0, 1.0]: barre(m, c + t * m.large(2.9 * s, e) + Vector3(0, 0.3, 0), o + t * (m.large(3.7 * s, e) if R["var"] == 2 else 0.3 * s), 0.07, bl, 4)
			x += pas

## --- les entrees de tunnel ---
## 0 mur droit a corniche, 1 fronton rond, 2 deux tours, 3 beton lisse, 4 grand tube moderne
func tunnel(v: Dictionary, a: Vector3) -> Dictionary:
	var an := de(v)
	var r := RandomNumberGenerator.new()
	r.seed = hash([int(a.x / 16.0), int(a.z / 16.0)])
	var va := r.randi() % 3
	if an >= 1970 or int(v.get("type", 0)) == 2: va = 4 if r.randf() < 0.65 or int(v.get("type", 0)) == 2 else 3
	elif an >= 1932: va = 3 if r.randf() < 0.55 else 0
	if force.size(): va = force[1]
	return {"var": va, "p": pierre(a.x, a.z), "beton": _c(["d8d2c4", "cbc6b9", "e2dccd"][r.randi() % 3])}
