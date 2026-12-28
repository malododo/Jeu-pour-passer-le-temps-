extends Node3D
## Routes construites par le joueur : elles se collent aux rues, evitent les maisons, et tout le monde peut y rouler.
const P := preload("res://pieces.gd")
const Rail := preload("res://rail.gd")
const PRIX := 60.0
const PONT := 350.0
const LARG := 3.7
var jeu: Node3D
var li: Node3D
var pa: Node
var objets := {}

func liste() -> Array:
	if not pa.g.has("routes"): pa.g.routes = []
	return pa.g.routes

func bout(x: float, z: float) -> Dictionary:
	var q: Dictionary = li.re.accrocher(x, z, 45.0)
	if q.size(): return {"x": q.p.x, "y": q.p.y, "z": q.p.z, "e": q.e, "s": q.s}
	return {"x": x, "y": li.rail.haut(x, z) + 0.2, "z": z, "e": -1, "s": 0.0}

## si les maisons bloquent, la route part de la rue voisine qui a la place, et finit de meme
func plan(a: Dictionary, b: Dictionary) -> Dictionary:
	var r := _plan(a, b)
	if r.has("pts") or a.has("fixe") or r.pourquoi.begins_with("Trop"): return r
	var S := [[], []]
	for k in 2:
		var o: Dictionary = [a, b][k]
		if int(o.e) < 0: S[k].append(o); continue
		var vus := {}
		for ra: float in [0.0, 70.0, 150.0, 260.0, 380.0]:
			for i in (1 if ra == 0.0 else 10):
				var q := bout(o.x + cos(i * TAU / 10.0 + ra) * ra, o.z + sin(i * TAU / 10.0 + ra) * ra)
				if q.e < 0: continue
				var c := Vector2i(int(q.x / 30.0), int(q.z / 30.0))
				if vus.has(c): continue
				vus[c] = true
				S[k].append(q)
	var C := []
	for p in S[0]:
		for q in S[1]:
			var l := Vector2(p.x - q.x, p.z - q.z).length()
			if l < 40.0 or int(p.e) == int(q.e): continue
			C.append([l + 0.35 * (Vector2(p.x - a.x, p.z - a.z).length() + Vector2(q.x - b.x, q.z - b.z).length()), p, q])
	C.sort_custom(func(x, y): return x[0] < y[0])
	var essais := 0
	for c in C.slice(0, 260):
		if _murs(li.rail._regulier(PackedVector2Array([Vector2(c[1].x, c[1].z), Vector2(c[2].x, c[2].z)]), 8.0)) > 0: continue
		essais += 1
		var r2 := _plan(c[1], c[2])
		if r2.has("pts"): return r2
		if essais >= 10: break
	return r

func _plan(a: Dictionary, b: Dictionary) -> Dictionary:
	var R: Node3D = li.rail
	var r := {"ok": false, "pourquoi": "", "a": a, "b": b, "prix": 0.0, "long": 0.0, "pont": 0.0}
	var A := Vector2(a.x, a.z); var B := Vector2(b.x, b.z)
	if A.distance_to(B) < 24.0: r.pourquoi = "Trop court"; return r
	for q in [a, b]: if int(q.e) >= 0 and R.haut(q.x, q.z) < 0.3: r.pourquoi = "Une route ne part pas du milieu d’un pont"; return r
	if A.distance_to(B) > 6000.0: r.pourquoi = "Trop long : fais-la en plusieurs fois"; return r
	# tout droit si rien ne gene, sinon le meilleur detour
	var L := PackedVector2Array([A, B])
	if _murs(R._regulier(L, 8.0)) > 0:
		R.verrou.lock()
		var ids: Array = R.grille.get_id_path(Vector2i(int(A.x / 24.0), int(A.y / 24.0)).clamp(Vector2i(3, 3), Vector2i(R.CW - 4, R.CH - 4)), Vector2i(int(B.x / 24.0), int(B.y / 24.0)).clamp(Vector2i(3, 3), Vector2i(R.CW - 4, R.CH - 4)))
		R.verrou.unlock()
		L = PackedVector2Array([A])
		for k in range(1, ids.size() - 1): L.append(Vector2(ids[k].x * 24.0 + 12.0, ids[k].y * 24.0 + 12.0))
		L.append(B)
		if L.size() > 6:
			# la courbe la plus douce qui evite les maisons
			var brut := L
			for depart in [1, 2, 3]:
				L = R._assouplir(brut, depart)
				if _murs(R._regulier(L, 8.0)) == 0: break
	L = R._regulier(L, 8.0)
	if _murs(L) > 0: L = _ecarter(L)
	if _murs(L) > 0: r.pourquoi = "Des maisons ou un monument bloquent la route"; return r
	# jamais collee contre une route qui existe deja
	var cote := 0
	for i in range(6, L.size() - 6):
		var q: Dictionary = li.re.accrocher(L[i].x, L[i].y, 13.0)
		var t := (L[i + 1] - L[i - 1]).normalized()
		cote = cote + 1 if q.size() and absf(t.dot(Vector2(q.dir.x, q.dir.z))) > 0.8 else 0
		if cote >= 5: r.pourquoi = "Une route passe déjà par là"; return r
	for i in range(2, L.size() - 2):
		for d in li.ind.L:
			if absf(d.x - L[i].x) < 56.0 and absf(d.z - L[i].y) < 56.0: r.pourquoi = "Une industrie bloque la route"; return r
		for g in pa.g.gares:
			var u := (L[i] - Vector2(g.x, g.z)).rotated(-g.ang)
			if absf(u.x) < 68.0 and u.y > -R.demi(g) - 11.0 and u.y < R.demi(g) + 42.0: r.pourquoi = "Une gare bloque la route"; return r
	# hauteur : le sol le plus haut sous la chaussee, puis un profil doux
	var n := L.size()
	var y := PackedFloat32Array(); var eau := PackedByteArray()
	for i in n:
		var t := (L[mini(n - 1, i + 1)] - L[maxi(0, i - 1)]).normalized()
		var c := Vector2(-t.y, t.x) * LARG
		var h: float = maxf(R.haut(L[i].x, L[i].y), maxf(R.haut(L[i].x + c.x, L[i].y + c.y), R.haut(L[i].x - c.x, L[i].y - c.y)))
		eau.append(1 if R.haut(L[i].x, L[i].y) < 0.3 else 0)
		y.append(maxf(h + 0.22, 2.4 if eau[i] else 0.6))
	y[0] = a.y + 0.03 if a.e >= 0 or a.has("fixe") else y[0]
	y[n - 1] = b.y + 0.03 if b.e >= 0 else y[n - 1]
	# jamais plus de 14 % : on remblaie de proche en proche
	for i in range(n - 2, 0, -1): y[i] = maxf(y[i], y[i + 1] - 8.0 * 0.14)
	for i in range(1, n - 1): y[i] = maxf(y[i], y[i - 1] - 8.0 * 0.14)
	for it in 6: for i in range(2, n - 2): y[i] = maxf(y[i], (y[i - 1] + y[i + 1]) * 0.5)
	if absf(y[1] - y[0]) > 8.0 * 0.2 or absf(y[n - 1] - y[n - 2]) > 8.0 * 0.2: r.pourquoi = "Pente trop forte pour une route"; return r
	var o := []
	for i in n:
		o.append_array([snappedf(L[i].x, 0.05), snappedf(y[i], 0.05), snappedf(L[i].y, 0.05)])
		if i == 0: continue
		var l := L[i].distance_to(L[i - 1])
		r.long += l
		if eau[i] or y[i] - R.haut(L[i].x, L[i].y) > 5.0: r.pont += l
	if r.pont > 400.0: r.pourquoi = "Pont routier trop long"; return r
	r.pts = o
	r.prix = roundf(((r.long - r.pont) * PRIX + r.pont * PONT) / 100.0) * 100.0
	r.ok = r.prix <= pa.g.argent
	if not r.ok: r.pourquoi = "Il manque " + P.eur(r.prix - pa.g.argent)
	return r

## une rue frole une maison : elle s'ecarte juste ce qu'il faut
func _ecarter(L: PackedVector2Array) -> PackedVector2Array:
	var R: Node3D = li.rail
	for it in 10:
		var bouge := false
		var N := L.duplicate()
		for i in range(2, L.size() - 2):
			var t := (L[i + 1] - L[i - 1]).normalized()
			var c := Vector2(-t.y, t.x)
			var libre := func(p: Vector2) -> bool: return not ((R.drap(p.x, p.y) | R.drap(p.x + c.x * 5.0, p.y + c.y * 5.0) | R.drap(p.x - c.x * 5.0, p.y - c.y * 5.0)) & 1)
			if libre.call(L[i]): continue
			for d: float in [4.0, -4.0, 8.0, -8.0, 12.0, -12.0, 18.0, -18.0, 26.0, -26.0]:
				if libre.call(L[i] + c * d): N[i] = L[i] + c * d; bouge = true; break
		L = N
		# les voisins suivent, pour rester une courbe
		for k in 2:
			N = L.duplicate()
			for i in range(2, L.size() - 2):
				var m := (L[i - 1] + L[i] * 2.0 + L[i + 1]) * 0.25
				if not R.drap(m.x, m.y) & 1: N[i] = m
			L = N
		if not bouge or _murs(L) == 0: break
	return R._regulier(L, 8.0)

## la rue qui mene a une gare posee a l'ecart : gratuite, faite avec la gare
func acces(g: Dictionary) -> void:
	if liste().any(func(r): return int(r.get("gare", -1)) == int(g.id)): return
	var c := Vector2(-sin(g.ang), cos(g.ang))
	var p: Vector2 = Vector2(g.x, g.z) + c * (li.rail.demi(g) + 33.0)
	if g.get("cul", false): c = li.rail.axe(g); p = Vector2(g.x, g.z) + c * (li.rail.ga.bf(g) + 26.0)
	var q: Dictionary = li.re.accrocher(p.x, p.y, 26.0)
	if q.size(): return
	var a := {"x": p.x, "y": g.y + 0.05, "z": p.y, "e": -1, "s": 0.0, "fixe": true}
	var vus := []
	for ra: float in [90.0, 220.0, 450.0, 900.0]:
		for d in 7:
			# d'abord droit devant la gare, puis de plus en plus sur les cotes
			var u := c.rotated([0.0, 0.5, -0.5, 1.0, -1.0, 1.5, -1.5][d])
			var b: Dictionary = li.re.accrocher(p.x + u.x * ra, p.y + u.y * ra, ra * 0.6)
			if b.is_empty() or vus.has(b.e): continue
			vus.append(b.e)
			var pl := plan(a, {"x": b.p.x, "y": b.p.y, "z": b.p.z, "e": b.e, "s": b.s})
			if pl.get("pts", []).is_empty() or pl.long > ra * 3.0 + 120.0: continue
			pl.prix = 0.0
			var r := construire(pl)
			r.gare = g.id
			return
func sans_gare(id: int) -> void:
	for r in liste(): if int(r.get("gare", -1)) == id and not r.get("mort", false): enlever(r)

func _murs(L: PackedVector2Array) -> int:
	# les premiers metres sont dans la rue de depart, entre ses maisons
	var m := 0
	for i in range(2, L.size() - 2):
		var t := (L[i + 1] - L[i - 1]).normalized()
		var c := Vector2(-t.y, t.x) * 4.0
		for q in ([L[i], L[i] + c, L[i] - c] if i > 4 and i < L.size() - 5 else [L[i]]): m += li.rail.drap(q.x, q.y) & 1
	return m

func construire(p: Dictionary) -> Dictionary:
	var r := {"id": li.nouvel_id(), "pts": p.pts, "a": [p.a.e, p.a.s], "b": [p.b.e, p.b.s]}
	liste().append(r)
	if p.prix > 0.0: pa.payer(p.prix, "build")
	_brancher(r)
	_dessiner(r)
	li.ver += 1
	return r

func points(r: Dictionary) -> PackedVector3Array:
	var o := PackedVector3Array()
	for i in range(0, r.pts.size(), 3): o.append(Vector3(r.pts[i], r.pts[i + 1], r.pts[i + 2]))
	return o

## la route entre dans le reseau : bus, tramways et recherche de chemin la connaissent
func _brancher(r: Dictionary) -> void:
	var p := points(r)
	if r.get("refaire", false):
		# les numeros des rues ont change : on retrouve celles que touchent les deux bouts
		for z in [["a", p[0]], ["b", p[p.size() - 1]]]:
			var q: Dictionary = li.re.accrocher(z[1].x, z[1].z, 30.0)
			r[z[0]] = [q.e, q.s] if q.size() else [-1, 0.0]
		r.erase("refaire")
	var a: int = li.re.jonction(int(r.a[0]), float(r.a[1]), p[0])
	var b: int = li.re.jonction(int(r.b[0]), float(r.b[1]), p[p.size() - 1])
	r.e = li.re.rues.size() / 8
	li.re.ajouter(a, b, p)
	if r.get("mort", false): li.re.couper(int(r.e))

func en(x: float, z: float) -> Dictionary:
	for r in liste(): if not r.get("mort", false) and li.re._sur(int(r.e), x, z).d < 7.0: return r
	return {}
func enlever(r: Dictionary) -> bool:
	for a in pa.g.arrets: if int(a.e) == int(r.e): return false
	r.mort = true
	li.re.couper(int(r.e))
	_effacer(int(r.id))
	for l in pa.g.lignes: if l.get("mode", "route") == "route": li._tracer(l)
	li.ver += 1
	return true

## les bouts : la route s'evase en arc de cercle dans la rue qu'elle rejoint, et finit en rond si elle ne rejoint rien
## rend [points, demi-largeur par point, 1 la ou il ne faut pas de bordure]
const EVASE := 6.5
func _bouts(r: Dictionary, p: PackedVector3Array) -> Array:
	var n := p.size()
	var cum := PackedFloat32Array([0.0])
	for i in range(1, n): cum.append(cum[i - 1] + p[i].distance_to(p[i - 1]))
	var L := cum[n - 1]
	var fin := [int(r.a[0]), int(r.b[0])]
	var lh := [li.re.largeur(fin[0]) if fin[0] >= 0 else 0.0, li.re.largeur(fin[1]) if fin[1] >= 0 else 0.0]
	var S := PackedFloat32Array()
	var s := 0.0
	while s < L - 0.3:
		S.append(s)
		var bd := minf(s, L - s)
		s += 0.6 if bd < 13.0 and L > 30.0 else 8.0 if L - s > 21.5 else maxf(0.6, minf(8.0, L - s - 12.9))
	S.append(L)
	var o := PackedVector3Array(); var w := PackedFloat32Array(); var nu := PackedByteArray()
	var k := 0
	for q in S:
		while k < n - 2 and cum[k + 1] < q: k += 1
		o.append(p[k].lerp(p[k + 1], clampf((q - cum[k]) / maxf(0.01, cum[k + 1] - cum[k]), 0.0, 1.0)))
		var la := LARG; var sans := 0
		for z in 2:
			var e: float = q if z == 0 else L - q
			if fin[z] < 0:
				if e < LARG: la = minf(la, sqrt(maxf(0.02, LARG * LARG - (LARG - e) * (LARG - e))))
			elif L > 30.0:
				# l'evasement s'arrete au bord du trottoir ; dessus, la route passe droit, sans bordure
				var t: float = e - lh[z] - (2.0 if li.re.rang(fin[z]) >= 5 else 0.0)
				if t < 0.0: sans = 1
				if e < lh[z]: pass
				elif t < EVASE: t = maxf(t, 0.0); la = maxf(la, LARG + EVASE * (1.0 - sqrt(1.0 - pow((EVASE - t) / EVASE, 2.0))))
		w.append(la)
		nu.append(sans)
	return [o, w, nu]

func _dessiner(r: Dictionary) -> void:
	if r.get("mort", false): return
	_effacer(int(r.id))
	var R: Node3D = li.rail
	var Z := _bouts(r, points(r))
	var p: PackedVector3Array = Z[0]
	var lg: PackedFloat32Array = Z[1]
	var nu: PackedByteArray = Z[2]
	var m := Rail.Maille.new()
	var gou := Rail._c("545761"); var bord := Rail._c("d8cdb4"); var pierre := Rail._c("d6c8ac"); var blanc := Rail._c("faf8f0")
	var n := p.size()
	var fa := PackedVector3Array()
	var C := []; var pont := []; var tiret := 0
	for i in n:
		var t := p[mini(n - 1, i + 1)] - p[maxi(0, i - 1)]
		C.append(Vector3(-t.z, 0, t.x).normalized())
		pont.append(R.haut(p[i].x, p[i].z) < 0.3 or p[i].y - R.haut(p[i].x, p[i].z) > 5.0)
	for i in n - 1:
		var a := p[i]; var b := p[i + 1]; var u: Vector3 = C[i]; var v: Vector3 = C[i + 1]
		var la := lg[i]; var lb := lg[i + 1]
		var herbe: Color = jeu.monde.teinte((a.x + b.x) * 0.5, (a.z + b.z) * 0.5)
		m.quad(a - u * la, b - v * lb, b + v * lb, a + u * la, gou)
		fa.append_array(PackedVector3Array([a - u * la, b - v * lb, b + v * lb, a - u * la, b + v * lb, a + u * la]))
		if a.distance_to(b) > 3.0: tiret += 1
		if a.distance_to(b) > 3.0 and tiret % 2 == 1:
			var h := Vector3(0, 0.03, 0)
			var c := a.lerp(b, 0.55)
			m.quad(a - u * 0.09 + h, c - u * 0.09 + h, c + u * 0.09 + h, a + u * 0.09 + h, blanc)
		for s: float in [-1.0, 1.0]:
			if nu[i] and nu[i + 1]: continue
			var a0 := a + u * la * s; var b0 := b + v * lb * s
			var a1 := a + u * (la + 0.35) * s + Vector3(0, 0.06, 0); var b1 := b + v * (lb + 0.35) * s + Vector3(0, 0.06, 0)
			if pont[i] and pont[i + 1]:
				# pont : parapet arrondi et tablier de pierre
				var up := Vector3(0, 0.85, 0)
				var a2 := a1 + u * 0.3 * s; var b2 := b1 + v * 0.3 * s
				var bas := Vector3(0, -1.3, 0)
				if s > 0:
					m.quad(a0, b0, b0 + up, a0 + up, pierre); m.quad(a0 + up, b0 + up, b2 + up * 0.9, a2 + up * 0.9, pierre); m.quad(a2 + up * 0.9, b2 + up * 0.9, b2 + bas, a2 + bas, pierre)
				else:
					m.quad(b0, a0, a0 + up, b0 + up, pierre); m.quad(b0 + up, a0 + up, a2 + up * 0.9, b2 + up * 0.9, pierre); m.quad(b2 + up * 0.9, a2 + up * 0.9, a2 + bas, b2 + bas, pierre)
				continue
			# accotement clair, puis talus qui descend dans le sol
			var ha: float = minf(R.haut(a1.x + u.x * 2.0 * s, a1.z + u.z * 2.0 * s), a.y) - 0.6; var hb: float = minf(R.haut(b1.x + v.x * 2.0 * s, b1.z + v.z * 2.0 * s), b.y) - 0.6
			var a3 := a1 + u * maxf(0.8, (a.y - ha) * 1.2) * s; a3.y = ha
			var b3 := b1 + v * maxf(0.8, (b.y - hb) * 1.2) * s; b3.y = hb
			if s > 0:
				m.quad(a0, b0, b1, a1, bord); m.quad(a1, b1, b3, a3, herbe)
				fa.append_array(PackedVector3Array([a0, b0, b3, a0, b3, a3]))
			else:
				m.quad(b0, a0, a1, b1, bord); m.quad(b1, a1, a3, b3, herbe)
				fa.append_array(PackedVector3Array([b0, a0, a3, b0, a3, b3]))
	var am := m.fini()
	am.surface_set_material(0, jeu.monde.mat_arbre)
	var i_ := MeshInstance3D.new()
	i_.mesh = am
	add_child(i_)
	# l'auto roule dessus
	var co := StaticBody3D.new()
	var sh := CollisionShape3D.new()
	var f := ConcavePolygonShape3D.new()
	f.backface_collision = true
	f.set_faces(fa)
	sh.shape = f
	co.add_child(sh)
	add_child(co)
	objets[int(r.id)] = [i_, co]
	jeu.monde.degager(p, 6.5)

func _effacer(id: int) -> void:
	for n in objets.get(id, []): n.queue_free()
	objets.erase(id)
func reprendre() -> void:
	for k in objets.keys(): _effacer(k)
	var base: int = li.re.rues.size() / 8
	for r in liste():
		_brancher(r)
		_dessiner(r)
	# la carte a gagne des rues depuis la derniere fois : chaque arret retrouve la sienne
	if int(pa.g.get("rues", 40704)) != base:
		for a in pa.g.arrets:
			if a.has("m") or a.has("gare"): continue
			var q: Dictionary = li.re.accrocher(a.x, a.z, 25.0 if int(pa.g.rues) >= 0 else 90.0)
			if q.size(): a.e = q.e; a.s = q.s
	pa.g.rues = base

func _long(c: PackedVector3Array) -> float:
	var l := 0.0
	for i in range(1, c.size()): l += c[i].distance_to(c[i - 1])
	return l
