extends Node3D
const Carte := preload("res://carte.gd")
## Les autoroutes : elles s'ouvrent une a une a partir de 1961, contournent les villes, passent au-dessus des routes et des rivieres.
## Leur trace est calcule une fois pour toutes par l'essai (donnees/autoroutes.json) ; le jeu ne fait que les dessiner et les faire rouler.
var li: Node3D
var jeu: Node3D
var pa: Node
const Rail := preload("res://rail.gd")
const Trait := preload("res://gares.gd").Trait
## nom, villes reliees, annee d'ouverture
const PLAN := [
	["A8", "Fréjus", "Cannes", 1961], ["A8", "Cannes", "Nice", 1965], ["A1", "Paris", "Compiègne", 1965], ["A7", "Lyon", "Montélimar", 1968], ["A7", "Montélimar", "Avignon", 1969], ["A7", "Avignon", "Marseille", 1970],
	["A13", "Paris", "Rouen", 1970], ["A6", "Paris", "Beaune", 1969], ["A9", "Nîmes", "Montpellier", 1968], ["A9", "Avignon", "Nîmes", 1969], ["A11", "Paris", "Chartres", 1972], ["A8", "Aix-en-Provence", "Fréjus", 1973], ["A10", "Paris", "Orléans", 1974],
	["A43", "Lyon", "Chambéry", 1974], ["A48", "Lyon", "Grenoble", 1975], ["A4", "Paris", "Reims", 1976], ["A4", "Reims", "Bar-le-Duc", 1976], ["A13", "Rouen", "Caen", 1977],
	["A36", "Beaune", "Besançon", 1980], ["A8", "Nice", "Menton", 1980], ["A71", "Orléans", "Clermont-Ferrand", 1989], ["A31", "Dijon", "Nancy", 1989], ["A5", "Paris", "Troyes", 1993]]
const DEMI := 10.4         # du milieu au bord : deux voies, la bande d'arret, la glissiere
const VOIES := [2.9, 6.5]  # le milieu de chaque voie
var L := []                # {n, an, p (points), cu, long, o (noeuds), vu}
var pret := false
var feu := []

## les deux grands ponts de l'estuaire de la Seine : [nom, rive nord, rive sud, annee, genre, hauteur au milieu]
const PONTS := [["Pont de Tancarville", Vector2(6520, 3500), Vector2(6480, 4040), 1959, "suspendu", 17.0], ["Pont de Normandie", Vector2(6060, 3270), Vector2(6190, 3890), 1995, "haubans", 19.0]]
var ponts_faits := false
func _grands_ponts() -> void:
	ponts_faits = true
	for q in PONTS:
		var B := []
		for c0: Vector2 in [q[1], q[2]]:
			var c := Carte.glisse(c0.x, c0.y)
			var s: Dictionary = li.re.accrocher(c.x, c.y, 160.0)
			B.append(s.p if s.size() else Vector3(c.x, li.rail.haut(c.x, c.y) + 0.3, c.y))
		var p := PackedVector3Array(); var n := ceili(Vector2(B[0].x - B[1].x, B[0].z - B[1].z).length() / 12.0)
		for i in n + 1:
			var t := float(i) / n; var c: Vector3 = B[0].lerp(B[1], t)
			c.y = lerpf(B[0].y, B[1].y, t) + 0.06 + q[5] * smoothstep(0.0, 0.40, t) * (1.0 - smoothstep(0.60, 1.0, t))
			p.append(c)
		L.append({"n": q[0], "de": "Le Havre", "a": q[0], "an": q[3], "p": p, "cu": Rail._cumul(p), "o": [], "vu": false, "pont": q[4]})
	pret = true
## les pylones et les cables
func _pylones(q: Dictionary) -> void:
	var p: PackedVector3Array = q.p; var n := p.size() - 1
	var t := Trait.new(); var f := Trait.new()
	var be := _c("ded8ca"); var cab := _c("f2efe6") if q.pont == "haubans" else _c("6f7a80")
	var i0 := roundi(n * 0.27); var i1 := roundi(n * 0.73)
	var ha := 58.0 if q.pont == "haubans" else 46.0
	var dir := (p[n] - p[0]); dir.y = 0.0; dir = dir.normalized(); var tr := Vector3(-dir.z, 0, dir.x)
	for i in [i0, i1]:
		var c := p[i]; var g: float = maxf(li.rail.haut(c.x, c.z), -4.0) - 2.0
		if q.pont == "haubans":
			# un grand Y renverse : deux jambes qui se rejoignent, puis une fleche
			for s: float in [-1.0, 1.0]:
				t.tube(Vector3(c.x, g, c.z) + tr * s * 15.0, c + tr * s * (DEMI + 1.9), 1.9, be, 14, 1.6)
				t.tube(c + tr * s * (DEMI + 1.9), Vector3(c.x, c.y + ha * 0.52, c.z) + tr * s * 0.9, 1.6, be, 14, 1.3)
			t.tube(Vector3(c.x, c.y + ha * 0.50, c.z), Vector3(c.x, c.y + ha, c.z), 1.75, be, 16, 1.2)
			t.bloc(Vector3(c.x, c.y + ha + 0.4, c.z), Vector3(2.8, 1.6, 2.8), 0.75, be)
		else:
			for s: float in [-1.0, 1.0]:
				t.tube(Vector3(c.x, g, c.z) + tr * s * (DEMI + 2.6), Vector3(c.x, c.y + ha * 0.55, c.z) + tr * s * (DEMI + 1.7), 2.1, be, 14, 1.7)
				t.bloc(Vector3(c.x, c.y + ha * 0.55 + 0.6, c.z) + tr * s * (DEMI + 1.7), Vector3(4.2, 1.8, 4.2), 0.8, be)
			for y: float in [-3.4, ha * 0.28, ha * 0.50]: t.tube(Vector3(c.x, c.y + y, c.z) - tr * (DEMI + 1.7), Vector3(c.x, c.y + y, c.z) + tr * (DEMI + 1.7), 1.1, be, 12)
	if q.pont == "haubans":
		for i in [i0, i1]:
			var c := p[i]
			for k in range(-14, 15):
				if absi(k) < 2: continue
				var j := clampi(i + k, 1, n - 1)
				for s: float in [-1.0, 1.0]: f.tube(Vector3(c.x, c.y + ha * (0.60 + 0.026 * absi(k)), c.z) + tr * s * 0.5, p[j] + tr * s * (DEMI + 0.2) + Vector3(0, 0.6, 0), 0.10, cab, 5)
	else:
		for s: float in [-1.0, 1.0]:
			var av := Vector3.ZERO
			for i in range(0, n + 1):
				var dy: float
				var h: float = ha * 0.55 + 1.4
				if i <= i0: dy = h * pow(float(i) / i0, 1.2)
				elif i >= i1: dy = h * pow(float(n - i) / (n - i1), 1.2)
				else:
					var x := float(i - i0) / (i1 - i0) * 2.0 - 1.0
					dy = 2.2 + (h - 2.2) * x * x
				var o := p[i] + tr * s * (DEMI + 1.7) + Vector3(0, dy, 0)
				if i: t.tube(av, o, 0.34, cab, 8)
				if dy > 2.0 and i > 1 and i < n - 1: f.tube(o, p[i] + tr * s * (DEMI + 0.4) + Vector3(0, 0.5, 0), 0.07, cab, 5)
				av = o
	for z in [[t, 14000.0], [f, 2600.0]]:
		var am: ArrayMesh = z[0].m.fini(); am.surface_set_material(0, jeu.monde.mat_arbre)
		var m := MeshInstance3D.new(); m.mesh = am; m.visibility_range_end = z[1]; add_child(m); q.o.append(m)

func _ready() -> void:
	var f := "res://donnees/autoroutes.json"
	if not FileAccess.file_exists(f): return
	for q in JSON.parse_string(FileAccess.get_file_as_string(f)):
		var p := PackedVector3Array()
		for i in range(0, q.p.size(), 3): p.append(Vector3(q.p[i], q.p[i + 1], q.p[i + 2]) * 0.1)
		L.append({"n": q.n, "de": q.de, "a": q.a, "an": int(q.an), "p": p, "cu": Rail._cumul(p), "o": [], "vu": false, "suite": q.get("suite", []), "ech": q.get("ech", [0, 0]), "fin": [false, false]})
	pret = L.size() > 0

## --- le calcul, fait une seule fois dans l'essai ---
func bouts(v: Dictionary, vers: Dictionary) -> Vector2:
	var d := Vector2(vers.x - v.x, vers.z - v.z).normalized()
	var R: Node3D = li.rail
	var b: Vector2 = Vector2(v.x, v.z) + d * (v.Rs * 1.15 + 180.0); var bs := 1e9
	for r: float in [1.05, 1.2, 1.4, 1.65]:
		for a: float in [0.0, 0.25, -0.25, 0.5, -0.5, 0.8, -0.8]:
			var c: Vector2 = Vector2(v.x, v.z) + d.rotated(a) * (v.Rs * r + 120.0)
			if c.x < 200.0 or c.y < 200.0 or c.x > Carte.W - 200.0 or c.y > Carte.H - 200.0: continue
			var h: float = R.haut(c.x, c.y)
			if h < 2.0 or R.drap(c.x, c.y): continue
			var pe := 0.0; var mu := 0; var ru := 0
			for k in 8:
				var q := c + Vector2.from_angle(k * TAU / 8.0) * 60.0
				pe = maxf(pe, absf(R.haut(q.x, q.y) - h)); mu += R.drap(q.x, q.y) & 1; ru += R.drap(q.x, q.y) >> 1 & 1
			var s: float = r * 40.0 + absf(a) * 60.0 + pe * 6.0 + mu * 30.0 + ru * 25.0
			# deux autoroutes qui partent de la meme ville : chacune sa porte
			for z in faits:
				for w in [Vector2(z[0].x, z[0].z), Vector2(z[-1].x, z[-1].z)]: if w.distance_to(c) < 260.0: s += 90.0
			if s < bs: bs = s; b = c
	return b
var faits := []            # les traces deja calcules, pendant l'essai
func calculer(i: int) -> Dictionary:
	var q: Array = PLAN[i]; var A := {}; var B := {}
	for v in li.villes:
		if v.nom == q[1]: A = v
		if v.nom == q[2]: B = v
	if A.is_empty() or B.is_empty(): return {"pourquoi": "ville inconnue"}
	var R: Node3D = li.rail
	var a := bouts(A, B); var b := bouts(B, A)
	R.verrou.lock()
	# longer une autoroute deja tracee coute tres cher, la traverser presque rien
	var P0 := {}; R.autres = {}
	for z in faits:
		for w in z:
			var ci := Vector2i(int(w.x / 24.0), int(w.z / 24.0))
			for e in range(-2, 3): for f in range(-2, 3):
				var c := ci + Vector2i(e, f)
				if absi(e) < 2 and absi(f) < 2: R.autres[c] = w.y
				if P0.has(c) or not R.grille.is_in_boundsv(c): continue
				P0[c] = R.grille.get_point_weight_scale(c); R.grille.set_point_weight_scale(c, minf(400.0, P0[c] + 28.0))
	var ids: Array[Vector2i] = R.grille.get_id_path(Vector2i(int(a.x / 24.0), int(a.y / 24.0)), Vector2i(int(b.x / 24.0), int(b.y / 24.0)))
	for c in P0: R.grille.set_point_weight_scale(c, P0[c])
	R.verrou.unlock()
	if ids.size() < 12: return {"pourquoi": "aucun passage"}
	var P := PackedVector2Array([a])
	for k in range(3, ids.size() - 3): P.append(Vector2(ids[k].x * 24.0 + 12.0, ids[k].y * 24.0 + 12.0))
	P.append(b)
	P = R._arrondir(R._assouplir(P, 0, true), 170.0)
	# un crochet serre tout au bout : la voie s'arrete avant
	for bout in 2:
		for k in 40:
			if P.size() < 80 or R._rayon(P.slice(-34)) >= 150.0: break
			P.resize(P.size() - 1)
		P.reverse()
	# les deux bouts partent d'un endroit sans route : il faut une centaine de metres pour passer au-dessus de la premiere
	for bout in 2:
		var ote := 0
		while ote < 70 and P.size() > 90:
			var k := -1
			for j in 11: if li.re.croiser(P[j], P[j + 1]).size(): k = j
			if k < 0: break
			P = P.slice(k + 2); ote += k + 2
		P.reverse()
	a = P[0]; b = P[P.size() - 1]
	var mur := 0
	for x in P: if R.drap(x.x, x.y) & 1: mur += 1
	R.pn_cout = 300.0
	var y: PackedFloat32Array = R._profil(P, R.haut(a.x, a.y) + 0.4, R.haut(b.x, b.y) + 0.4)
	R.autres = {}
	if y.is_empty(): return {"pourquoi": "pente"}
	var W := PackedVector3Array()
	for k in P.size(): W.append(Vector3(P[k].x, y[k], P[k].y))
	faits.append(W)
	var o := []
	for k in P.size(): o.append_array([roundi(P[k].x * 10.0), roundi(y[k] * 10.0), roundi(P[k].y * 10.0)])
	return {"n": q[0], "de": q[1], "a": q[2], "an": q[3], "p": o, "mur": mur, "r": roundi(R._rayon(P))}

## --- le dessin ---
## les bouts ou l'autoroute se resserre en route ordinaire : la fin du trace, ou un troncon voisin pas encore ouvert
func _fins(q: Dictionary) -> Array:
	if q.get("suite", []).size() < 2: return [false, false]
	var i := L.find(q)
	return [not q.suite[0] or not ouverte(L[i - 1]), not q.suite[1] or not ouverte(L[i + 1])]
const BOUT := 0.445        # la largeur d'une grande route, en part de celle de l'autoroute
func _lar(q: Dictionary, i: int) -> float:
	var f := 1.0; var n: int = q.p.size() - 1
	if q.fin[0]: f = minf(f, lerpf(BOUT, 1.0, smoothstep(0.0, 10.0, float(i))))
	if q.fin[1]: f = minf(f, lerpf(BOUT, 1.0, smoothstep(0.0, 10.0, float(n - i))))
	return f
func ouverte(q: Dictionary) -> bool: return pa.en_jeu and pa.an() >= q.an
var tic := 0
func _process(dt: float) -> void:
	if jeu == null or jeu.monde == null or not li.rail.pret or not li.re.pret: return
	if not ponts_faits: _grands_ponts()
	tic += 1
	if tic % 40 == 0:
		for q in L:
			if ouverte(q) == q.vu and not (q.vu and q.has("fin") and q.fin != _fins(q)): continue
			if q.vu: _effacer(q)
			else: _dessiner(q); break
	_rouler(dt)
func _effacer(q: Dictionary) -> void:
	for n in q.o: n.queue_free()
	q.o = []; q.vu = false; q.erase("brs")
	for k in ["", "b", "r"]: jeu.monde.couper("a" + q.de + q.a + k, [])
	li.rail.maisons_cables.erase("a" + q.de + q.a); li.rail.rases_maj()

func _dessiner(q: Dictionary) -> void:
	q.vu = true
	q.fin = _fins(q) if q.has("suite") else [false, false]
	var p: PackedVector3Array = q.p
	var H := PackedFloat32Array()
	# la hauteur au-dessus du sol, au milieu ; et la ou le terrain est le plus haut sur toute la largeur
	var Hb := PackedFloat32Array()
	for i in p.size():
		var x := p[i]; var t := _cote(p, i); var h0: float = x.y - li.rail.haut(x.x, x.z); H.append(h0)
		for u: float in [-DEMI, -DEMI * 0.5, DEMI * 0.5, DEMI]: h0 = minf(h0, x.y - li.rail.haut(x.x + t.x * u, x.z + t.z * u))
		Hb.append(h0)
	# un tunnel est d'un seul tenant : pas de petite fenetre a ciel ouvert au milieu, pas de tunnel de trente metres
	var U := PackedByteArray(); U.resize(p.size())
	for i in p.size(): U[i] = 1 if H[i] < -7.5 else 0
	for passe in [[0, 14], [1, 4]]:
		var i := 0
		while i < p.size():
			var j := i
			while j < p.size() and U[j] == U[i]: j += 1
			if U[i] == passe[0] and i > 0 and j < p.size() and j - i <= passe[1]:
				var ok := true
				if passe[0] == 0:
					# la chaussee plonge un peu, en douceur, pour que la voute reste sous l'herbe
					var am := 0.0
					for k in range(i, j): am = maxf(am, H[k] + 7.7)
					ok = am < 3.2
					if ok:
						for k in range(maxi(0, i - 9), mini(p.size(), j + 9)):
							var f := 1.0 if k >= i and k < j else 0.5 + 0.5 * cos(PI * float(i - k if k < i else k - j + 1) / 10.0)
							p[k].y -= am * f; H[k] -= am * f; Hb[k] -= am * f
				if ok: for k in range(i, j): U[k] = 1 - passe[0]
			i = j
	q.U = U; q.p = p
	# les maisons du couloir, puis la terre et les arbres
	var M := {}; var C := []; var C2 := []
	for i in p.size():
		var c: Vector3 = _cote(p, i)
		if H[i] > -7.0 and H[i] < 22.0:
			for u: float in [-DEMI, 0.0, DEMI]:
				var m: Dictionary = jeu.monde.maison_en(p[i].x + c.x * u, p[i].z + c.z * u, 7.0)
				if m.size(): M[m.id] = m
		if i and minf(Hb[i], Hb[i - 1]) < 0.6 and not (U[i] and U[i - 1]):
			(C if _lar(q, i) > 0.97 and _lar(q, i - 1) > 0.97 else C2).append(Vector4(p[i - 1].x, p[i - 1].z, p[i].x, p[i].z))
	var cle: String = "a" + q.de + q.a
	jeu.monde.couper(cle, C, DEMI + 0.55)
	jeu.monde.couper(cle + "b", C2, DEMI * BOUT + 0.2)
	var R_ := []
	for b in 2: if int(q.get("ech", [0, 0])[b]) != 0: _bretelle(q, b, float(q.ech[b]), R_, M)
	jeu.monde.couper(cle + "r", R_, 2.9)
	for b in 2: if q.fin[b] and q.get("suite", [false, false])[b]: _barriere(q, b)
	li.rail.maisons_cables[cle] = M.values().map(func(m): return [snappedf(m.x, 0.01), snappedf(m.z, 0.01), snappedf(m.l, 0.01), snappedf(m.p, 0.01), snappedf(cos(m.a), 0.0001), snappedf(sin(m.a), 0.0001)])
	li.rail.rases_maj()
	var bande := PackedVector3Array()
	for i in p.size():
		if H[i] > -7.0 and H[i] < 9.0: bande.append(p[i]); continue
		if bande.size() > 1: jeu.monde.degager(bande, DEMI + 3.0)
		bande = PackedVector3Array()
	if bande.size() > 1: jeu.monde.degager(bande, DEMI + 3.0)
	jeu.monde.refaire_corps(p)
	if q.has("pont"): _pylones(q)
	for i0 in range(0, p.size() - 1, 30): _morceau(q, H, i0, mini(p.size() - 1, i0 + 30))
## une bretelle : de la route qui attend a cote de l'autoroute jusqu'a sa bande de droite, en courbe douce
func _bretelle(q: Dictionary, b: int, s: float, R_: Array, M: Dictionary) -> void:
	var p: PackedVector3Array = q.p; var n := p.size() - 1
	if n < 24: return
	var i0 := 0 if b == 0 else n; var st := 1 if b == 0 else -1; var i1 := i0 + st * 11
	var c0 := _cote(p, i0) * s; var c1 := _cote(p, i1) * s
	var av0 := (p[i0 + st] - p[i0]).normalized(); var av1 := (p[i1 + st] - p[i1 - st]).normalized()
	var E := p[i0] + c0 * (DEMI + 17.0); var F := p[i1] + c1 * (DEMI - 2.4)
	var P := PackedVector3Array()
	for i in 25:
		var t := i / 24.0
		var x := E.bezier_interpolate(E - c0 * 6.0 + av0 * 24.0, F - av1 * 62.0, F, t)
		x.y = lerpf(li.rail.haut(x.x, x.z) + 0.14, p[i0 + st * int(11.0 * t)].y + 0.09, smoothstep(0.35, 0.9, t))
		P.append(x)
	var m := Rail.Maille.new(); var noir := _c("4a4d57"); var blanc := _c("f7f4ea"); var dur := PackedVector3Array()
	if not q.has("brs"): q.brs = []
	q.brs.append(P)
	for i in 24:
		var a := P[i]; var z := P[i + 1]; var ta := _cote(P, i); var tz := _cote(P, i + 1)
		m.bande(a, z, ta, tz, [[-3.1, 0.0], [3.1, 0.0]], noir)
		_face(dur, a - ta * 3.1, z - tz * 3.1, z + tz * 3.1, a + ta * 3.1)
		for u: float in [-2.8, 2.66]: m.bande(a, z, ta, tz, [[u, 0.03], [u + 0.14, 0.03]], blanc)
		var k: Color = li.rail._champ(a, ta).lerp(Color("7d9a4c").srgb_to_linear(), 0.62)
		for v: float in [-1.0, 1.0]:
			var g0: float = minf(li.rail.haut(a.x + ta.x * v * 6.0, a.z + ta.z * v * 6.0) - a.y, 0.0) - 0.3; var g1: float = minf(li.rail.haut(z.x + tz.x * v * 6.0, z.z + tz.z * v * 6.0) - z.y, 0.0) - 0.3
			var o0 := a + ta * v * (3.1 + 1.4 * -g0) + Vector3(0, g0, 0); var o1 := z + tz * v * (3.1 + 1.4 * -g1) + Vector3(0, g1, 0)
			_face(dur, a + ta * v * 3.1, z + tz * v * 3.1, o1, o0)
			if v < 0: m.quad(o0, o1, z + tz * v * 3.1, a + ta * v * 3.1, k)
			else: m.quad(a + ta * v * 3.1, z + tz * v * 3.1, o1, o0, k)
		if maxf(li.rail.haut(a.x, a.z) - a.y, li.rail.haut(z.x, z.z) - z.y) > -0.12: R_.append(Vector4(a.x, a.z, z.x, z.z))
		var h: Dictionary = jeu.monde.maison_en(a.x, a.z, 5.0)
		if h.size(): M[h.id] = h
	# la petite place ronde ou la route et les deux bretelles se rejoignent
	for i in 20:
		var a := i * TAU / 20.0; var z := (i + 1) * TAU / 20.0; var c := E + Vector3(0, li.rail.haut(E.x, E.z) + 0.13 - E.y, 0)
		var x := c + Vector3(cos(a), 0, sin(a)) * 6.4; var y := c + Vector3(cos(z), 0, sin(z)) * 6.4
		m.quad(c, x, y, c, noir); m.quad(c, y, x, c, noir); dur.append_array(PackedVector3Array([c, x, y]))
	_dur(q, dur)
	jeu.monde.degager(P, 5.0)
	var am: ArrayMesh = m.fini(); am.surface_set_material(0, jeu.monde.mat_arbre)
	var no := MeshInstance3D.new(); no.mesh = am; no.visibility_range_end = 9000.0; no.extra_cull_margin = 4.0
	add_child(no); q.o.append(no)
## le troncon suivant n'est pas encore ouvert : des barrieres rouges et blanches
func _barriere(q: Dictionary, b: int) -> void:
	var p: PackedVector3Array = q.p; var i := 1 if b == 0 else p.size() - 2
	var t := _cote(p, i); var tr := Trait.new(); var ba := Basis(t, Vector3.UP, t.cross(Vector3.UP))
	for k in 8: tr.bloc(p[i] + t * (k - 3.5) * 1.25 + Vector3(0, 1.0, 0), Vector3(1.27, 0.36, 0.16), 0.06, _c("c4431f") if k % 2 else _c("fbf4e0"), ba)
	for u: float in [-4.0, 0.0, 4.0]: tr.bloc(p[i] + t * u + Vector3(0, 0.5, 0), Vector3(0.24, 1.1, 0.24), 0.08, _c("8d99a3"), ba)
	var am: ArrayMesh = tr.m.fini(); am.surface_set_material(0, jeu.monde.mat_arbre)
	var n := MeshInstance3D.new(); n.mesh = am; n.visibility_range_end = 1500.0; add_child(n); q.o.append(n)
static func _cote(p: PackedVector3Array, i: int) -> Vector3:
	var d := p[mini(p.size() - 1, i + 1)] - p[maxi(0, i - 1)]; d.y = 0.0; d = d.normalized()
	return Vector3(-d.z, 0, d.x)
static func _c(h: String) -> Color: return Color(Color(h).srgb_to_linear(), 1.0)

## l'autoroute porte pour de vrai : chaussee, glissieres et terre-plein, ponts et tunnels compris
func _dur(q: Dictionary, F: PackedVector3Array) -> void:
	if F.is_empty(): return
	var co := StaticBody3D.new(); var sh := CollisionShape3D.new(); var g := ConcavePolygonShape3D.new()
	g.backface_collision = true; g.set_faces(F); sh.shape = g; co.add_child(sh); add_child(co); q.o.append(co)
static func _face(F: PackedVector3Array, a: Vector3, b: Vector3, c: Vector3, d: Vector3) -> void: F.append_array(PackedVector3Array([a, b, c, a, c, d]))
## la glissiere s'ouvre la ou une bretelle entre ou sort
func _ouvert(q: Dictionary, i: int, s: float) -> bool:
	if not q.has("ech"): return false
	var n: int = q.p.size() - 1
	return int(q.ech[0]) == int(s) and i >= 5 and i <= 13 or int(q.ech[1]) == int(s) and n - i >= 6 and n - i <= 14
func _morceau(q: Dictionary, H: PackedFloat32Array, i0: int, i1: int) -> void:
	var F := PackedVector3Array()
	var p: PackedVector3Array = q.p; var cu: PackedFloat32Array = q.cu
	var m := Rail.Maille.new(); var f := Rail.Maille.new()
	var noir := _c("4a4d57"); var bande := _c("585b64"); var blanc := _c("f7f4ea"); var beton := _c("cfc8b8"); var fer := _c("aeb6bb"); var mur := _c("c2b69c"); var ombre := _c("2a2b30")
	for i in range(i0, i1):
		var a := p[i]; var b := p[i + 1]; var fa_ := _lar(q, i) if q.has("fin") else 1.0; var fb_ := _lar(q, i + 1) if q.has("fin") else 1.0; var ta := _cote(p, i) * fa_; var tb := _cote(p, i + 1) * fb_; var e := maxf(H[i], H[i + 1]); var bas := minf(H[i], H[i + 1])
		_face(F, a - ta * DEMI, b - tb * DEMI, b + tb * DEMI + Vector3(0, 0.05, 0), a + ta * DEMI + Vector3(0, 0.05, 0))
		var up := Vector3(0, 0.9, 0)
		if minf(fa_, fb_) > 0.5:
			for u: float in [-DEMI, DEMI]: if not _ouvert(q, i, signf(u)): _face(F, a + ta * (u - signf(u) * 0.2), b + tb * (u - signf(u) * 0.2), b + tb * (u - signf(u) * 0.2) + up * 1.4, a + ta * (u - signf(u) * 0.2) + up * 1.4)
		if minf(fa_, fb_) > 0.6:
			for u: float in [-0.5, 0.5]: _face(F, a + ta * u, b + tb * u, b + tb * u * 0.4 + up, a + ta * u * 0.4 + up)
		m.bande(a, b, ta, tb, [[-DEMI, 0.0], [-8.5, 0.05]], bande); m.bande(a, b, ta, tb, [[-8.5, 0.05], [-1.0, 0.08]], noir); m.bande(a, b, ta, tb, [[1.0, 0.08], [8.5, 0.05]], noir); m.bande(a, b, ta, tb, [[8.5, 0.05], [DEMI, 0.0]], bande)
		# le terre-plein du milieu, en beton arrondi
		m.bande(a, b, ta, tb, [[-1.0, 0.08], [-0.42, 0.14], [-0.30, 0.72], [-0.14, 0.86], [0.14, 0.86], [0.30, 0.72], [0.42, 0.14], [1.0, 0.08]], beton)
		# les traits : continus au bord, pointilles entre les voies
		for u: float in [-8.4, -1.15, 1.02, 8.27]: f.bande(a, b, ta, tb, [[u, 0.12], [u + 0.13, 0.12]], blanc)
		if i % 2 == 0 and minf(fa_, fb_) > 0.72:
			for u: float in [-4.77, 4.64]: f.bande(a, a.lerp(b, 0.42), ta, ta.lerp(tb, 0.42), [[u, 0.13], [u + 0.13, 0.13]], blanc)
		if q.U[i] and q.U[i + 1]: _tunnel(m, a, b, ta, tb, i, p, q.U); continue
		if e > 5.0 or li.rail.haut(a.x, a.z) < 0.8:
			# un viaduc : caisson aux bords ronds, parapet, piles rondes
			m.bande(a, b, ta, tb, [[-DEMI, 0.0], [-DEMI - 0.15, 0.85], [-DEMI - 0.45, 0.85], [-DEMI - 0.60, 0.0], [-DEMI - 0.45, -0.75], [-DEMI + 1.6, -1.05]], beton)
			m.bande(a, b, ta, tb, [[-DEMI + 1.6, -1.05], [-4.6, -2.3], [4.6, -2.3], [DEMI - 1.6, -1.05]], _c("b9b1a0"))
			m.bande(a, b, ta, tb, [[DEMI - 1.6, -1.05], [DEMI + 0.45, -0.75], [DEMI + 0.60, 0.0], [DEMI + 0.45, 0.85], [DEMI + 0.15, 0.85], [DEMI, 0.0]], beton)
			if i % 3 == 1 and not (q.has("pont") and i > p.size() * 0.27 and i < p.size() * 0.73):
				for u: float in [-4.2, 4.2]:
					var c := a + ta * u; var s: float = maxf(li.rail.haut(c.x, c.z), -3.0) - 1.0
					if c.y - 2.2 - s > 1.0 and not _sur_route(c): _pile(m, Vector3(c.x, s, c.z), c.y - 2.0, 1.15, beton)
			continue
		# la culee : la ou le viaduc rejoint le talus, un mur de pierre ferme le remblai
		for z in [[i - 1, a, ta], [i + 1, b, tb]]:
			var k0: int = z[0]
			if k0 < 0 or k0 >= p.size() - 1 or q.U[k0] and q.U[k0 + 1]: continue
			if maxf(H[k0], H[k0 + 1]) <= 5.0 and li.rail.haut(p[k0].x, p[k0].z) >= 0.8: continue
			var o: Vector3 = z[1]; var t: Vector3 = z[2]; var L_ := []
			for s: float in [-1.0, 1.0]:
				var g: float = li.rail.haut(o.x + t.x * s * 14.5, o.z + t.z * s * 14.5)
				var f0: Vector3 = o + t * s * (DEMI + 1.4 * maxf(0.0, o.y - g) + 2.0); f0.y = minf(g, o.y) - 1.0
				L_.append([o + t * s * DEMI, f0])
			var bl: Vector3 = o - t * DEMI; var br: Vector3 = o + t * DEMI
			bl.y = L_[0][1].y; br.y = L_[1][1].y
			for T_ in [[L_[0][0], L_[1][0], br, bl], [L_[0][0], bl, L_[0][1], L_[0][0]], [L_[1][0], L_[1][1], br, L_[1][0]]]:
				m.quad(T_[0], T_[1], T_[2], T_[3], mur); m.quad(T_[3], T_[2], T_[1], T_[0], mur)
		# au sol : talus ou tranchee, et glissieres
		for s: float in [-1.0, 1.0]:
			if not _ouvert(q, i, s) and minf(fa_, fb_) > 0.5: f.bande(a, b, ta, tb, [[s * (DEMI - 0.35), 0.55], [s * (DEMI - 0.27), 0.70], [s * (DEMI - 0.35), 0.85]] if s > 0 else [[s * (DEMI - 0.35), 0.85], [s * (DEMI - 0.27), 0.70], [s * (DEMI - 0.35), 0.55]], fer)
			var k: Color = li.rail._champ(a, ta * s).lerp(Color("7d9a4c").srgb_to_linear(), 0.62)      # un talus est en herbe, meme au milieu des bles
			var za: float = li.rail.haut(a.x + ta.x * s * 14.5, a.z + ta.z * s * 14.5); var zb: float = li.rail.haut(b.x + tb.x * s * 14.5, b.z + tb.z * s * 14.5)
			var A := a + ta * s * DEMI; var B := b + tb * s * DEMI
			var c := a + ta * s * 14.5; var d := b + tb * s * 14.5
			c.y = za + 0.05; d.y = zb + 0.05
			# une tranchee : un mur de pierre droit, avec son couronnement rond, jusqu'au niveau de l'herbe
			if maxf(za - a.y, zb - b.y) > 0.7:
				var ha: float = maxf(za, a.y + 0.4) + 0.35; var hb: float = maxf(zb, b.y + 0.4) + 0.35
				var P := []
				for z in [[0.0, 0.0], [0.45, 1.0], [0.40, 1.03], [0.62, 1.06], [0.95, 1.03], [1.3, 0.90]]: P.append(z)
				for j in P.size() - 1:
					var q0: Vector3 = a + ta * s * (DEMI + P[j][0]); var q1: Vector3 = b + tb * s * (DEMI + P[j][0]); var q2: Vector3 = b + tb * s * (DEMI + P[j + 1][0]); var q3: Vector3 = a + ta * s * (DEMI + P[j + 1][0])
					q0.y = lerpf(a.y, ha, P[j][1]) if P[j][1] <= 1.0 else ha + (P[j][1] - 1.0) * 4.0; q1.y = lerpf(b.y, hb, P[j][1]) if P[j][1] <= 1.0 else hb + (P[j][1] - 1.0) * 4.0
					q3.y = lerpf(a.y, ha, P[j + 1][1]) if P[j + 1][1] <= 1.0 else ha + (P[j + 1][1] - 1.0) * 4.0; q2.y = lerpf(b.y, hb, P[j + 1][1]) if P[j + 1][1] <= 1.0 else hb + (P[j + 1][1] - 1.0) * 4.0
					if s < 0: m.quad(q3, q2, q1, q0, mur if j == 0 else beton)
					else: m.quad(q0, q1, q2, q3, mur if j == 0 else beton)
				if i % 3 == 0 and not _ouvert(q, i, s) and minf(fa_, fb_) > 0.5: _pile(f, a + ta * s * (DEMI - 0.30) - Vector3(0, 0.2, 0), a.y + 0.80, 0.07, fer)
				continue
			if za < a.y - 1.0: c = a + ta * s * (DEMI + 1.4 * (a.y - za) + 2.0); c.y = za - 1.0
			if zb < b.y - 1.0: d = b + tb * s * (DEMI + 1.4 * (b.y - zb) + 2.0); d.y = zb - 1.0
			if s < 0: m.quad(c, d, B, A, k)
			else: m.quad(A, B, d, c, k)
			if i % 3 == 0 and not _ouvert(q, i, s) and minf(fa_, fb_) > 0.5: _pile(f, a + ta * s * (DEMI - 0.30) - Vector3(0, 0.2, 0), a.y + 0.80, 0.07, fer)
	_dur(q, F)
	for z in [[m, 9000.0], [f, 1100.0]]:
		var am: ArrayMesh = z[0].fini()
		if am.get_surface_count() == 0: continue
		am.surface_set_material(0, jeu.monde.mat_arbre)
		var n := MeshInstance3D.new()
		n.mesh = am; n.visibility_range_end = z[1]; n.extra_cull_margin = 4.0
		add_child(n); q.o.append(n)
	# un panneau bleu de temps en temps
	if (i0 / 30) % 3 == 1 and not q.has("pont"): _panneau(q, p[mini(i0 + 4, p.size() - 2)], _cote(p, mini(i0 + 4, p.size() - 2)))
func _sur_route(c: Vector3) -> bool:
	var r: Dictionary = li.re.accrocher(c.x, c.z, 9.0)
	return r.size() > 0 and r.d < li.re.largeur(r.e) + 2.2
static func _pile(m, bas: Vector3, y1: float, r: float, k: Color) -> void:
	var n := 14 if r > 0.5 else 6
	for i in n:
		var a := i * TAU / n; var b := (i + 1) * TAU / n
		var u := Vector3(cos(a), 0, sin(a)); var w := Vector3(cos(b), 0, sin(b))
		m.quad(bas + w * r * 1.12, bas + u * r * 1.12, Vector3(bas.x, y1, bas.z) + u * r, Vector3(bas.x, y1, bas.z) + w * r, k)
func _tunnel(m, a: Vector3, b: Vector3, ta: Vector3, tb: Vector3, i: int, p: PackedVector3Array, U: PackedByteArray) -> void:
	var k := _c("8f897c"); var P := []
	for j in 13:
		var t := PI * j / 12.0
		P.append([cos(t) * (DEMI + 0.4), sin(t) * 6.6 + 0.3])
	m.bande(a, b, ta, tb, P, k)
	m.bande(a, b, ta, tb, [[-6.0, 5.55], [-5.4, 5.6]], _c("ffe9b0")); m.bande(a, b, ta, tb, [[5.4, 5.6], [6.0, 5.55]], _c("ffe9b0"))
	# les entrees : un front de beton en arc
	for z in [[i - 1, a, ta, -1.0], [i + 2, b, tb, 1.0]]:
		if z[0] < 0 or z[0] >= p.size() or U[z[0]]: continue
		var c: Vector3 = z[1]; var t: Vector3 = z[2]; var av: Vector3 = Vector3(t.z, 0, -t.x) * z[3]
		# le mur du fond monte jusqu'a l'herbe, coins arrondis ; l'arc de l'entree est souligne d'une couronne
		var ht: float = maxf(9.0, maxf(li.rail.haut(c.x, c.z), maxf(li.rail.haut(c.x + t.x * 10.0, c.z + t.z * 10.0), li.rail.haut(c.x - t.x * 10.0, c.z - t.z * 10.0))) - c.y + 1.0)
		for j in 12:
			var u: Array = P[j]; var w: Array = P[j + 1]
			var B2 := []
			for g in [j, j + 1]:
				var a_: float = PI * g / 12.0
				B2.append([clampf(cos(a_) * 1.7, -1.0, 1.0) * (DEMI + 1.6), minf(1.0, sin(a_) * 1.5) * ht * (1.0 - 0.06 * absf(cos(a_)))])
			var A: Vector3 = c + t * u[0] + Vector3(0, u[1], 0); var B: Vector3 = c + t * w[0] + Vector3(0, w[1], 0)
			var C: Vector3 = c + t * B2[1][0] + Vector3(0, B2[1][1], 0); var D: Vector3 = c + t * B2[0][0] + Vector3(0, B2[0][1], 0)
			m.quad(A, B, C, D, _c("c2b69c")); m.quad(D, C, B, A, _c("c2b69c"))
			var o := av * 0.35
			var C2: Vector3 = c + t * w[0] * 1.13 + Vector3(0, w[1] * 1.13 + 0.1, 0) + o; var D2: Vector3 = c + t * u[0] * 1.13 + Vector3(0, u[1] * 1.13 + 0.1, 0) + o
			for y in [[A + o, B + o, C2, D2], [A, B, B + o, A + o], [D2, C2, C2 - o, D2 - o]]: m.quad(y[0], y[1], y[2], y[3], _c("e6dcc4")); m.quad(y[3], y[2], y[1], y[0], _c("e6dcc4"))
func _panneau(q: Dictionary, o: Vector3, t: Vector3) -> void:
	var tr := Trait.new()
	var d := Vector3(t.z, 0, -t.x)
	for s: float in [-1.0, 1.0]: tr.tube(Vector3(0, -1.5, s * 1.5), Vector3(0, 4.6, s * 1.5), 0.09, _c("9aa3a8"), 8)
	tr.bloc(Vector3(0, 3.7, 0), Vector3(0.14, 1.9, 4.2), 0.06, _c("1d5fae")); tr.bloc(Vector3(-0.02, 3.7, 0), Vector3(0.12, 2.0, 4.3), 0.06, _c("f4f4f0"))
	var tf := Transform3D(Basis(d, Vector3.UP, t), o + t * (DEMI + 2.6))
	var n := MeshInstance3D.new(); n.mesh = tr.m.fini(); n.mesh.surface_set_material(0, jeu.monde.mat_arbre); n.transform = tf; n.visibility_range_end = 900.0
	add_child(n); q.o.append(n)
	for z in [[q.n, 4.2, 150, "d9342b"], [String(q.a), 3.3, 90, ""]]:
		var l := Label3D.new()
		l.text = z[0]; l.font = preload("res://pieces.gd").F7; l.font_size = z[2]; l.pixel_size = 0.0052; l.outline_size = 0; l.modulate = Color("fbfaf4"); l.double_sided = false; l.shaded = false; l.visibility_range_end = 420.0
		l.transform = tf * Transform3D(Basis(Vector3.UP, PI / 2.0), Vector3(0.10, z[1], 0))
		add_child(l); q.o.append(l)

## --- la circulation : des autos de l'annee, a 110 sur la voie de droite, 130 a gauche ---
var autos := []            # [instance, modele]
var t_ := 0.0
func _rouler(dt: float) -> void:
	var c: Vector3 = jeu.cam.global_position
	if pa.vitesse > 0 or jeu.mode != "carte": t_ += dt * (1.0 if jeu.mode != "carte" else minf(3.0, pa.vitesse))
	var n := 0
	if c.y < 900.0 and jeu.monde.garage.size():
		for q in L:
			if not q.vu or n >= 70: continue
			var p: PackedVector3Array = q.p; var cu: PackedFloat32Array = q.cu; var tot: float = cu[cu.size() - 1]
			# la portion proche de la camera
			var k := -1; var bd := 640.0
			for i in range(0, p.size(), 4):
				var d := Vector2(p[i].x - c.x, p[i].z - c.z).length()
				if d < bd: bd = d; k = i
			if k < 0: continue
			for v in 4:
				var se := 1.0 if v < 2 else -1.0; var vi: float = 30.0 if v % 2 else 36.0; var pas: float = 74.0 if v % 2 else 118.0
				var s0: float = cu[k] if se > 0 else tot - cu[k]
				var j0 := ceili((s0 - 560.0 - t_ * vi) / pas); var j1 := floori((s0 + 560.0 - t_ * vi) / pas)
				for j in range(j0, j1 + 1):
					if n >= 70: break
					var h := absi(hash([q.n, v, j]))
					if h % 5 == 0: continue
					var s: float = j * pas + t_ * vi + (h % 40)
					if s < 6.0 or s > tot - 6.0: continue
					var x: float = s if se > 0 else tot - s
					var i := clampi(cu.bsearch(x) - 1, 0, p.size() - 2)
					var f := (x - cu[i]) / maxf(0.01, cu[i + 1] - cu[i])
					var co := _cote(p, i).lerp(_cote(p, i + 1), f).normalized() * se
					var la: float = lerpf(_lar(q, i), _lar(q, i + 1), f) if q.has("fin") else 1.0
					if la < 0.62 and v % 2 == 0: continue          # la voie de gauche se rabat avant la fin
					var o := p[i].lerp(p[i + 1], f) + co * (VOIES[1] if v % 2 else VOIES[0]) * (la if v % 2 == 0 else maxf(0.36, (la - 0.445) / 0.555 * 0.64 + 0.36)) + Vector3(0, 0.09, 0)
					var av := (p[i + 1] - p[i]).normalized() * se
					_auto(n, h, o, av, co); n += 1
	for i in range(n, autos.size()): RenderingServer.instance_set_visible(autos[i][0], false)
	# la nuit, les phares eclairent la chaussee et les feux rouges se voient de loin
	var noir: bool = jeu.temps != null and jeu.temps.nuit > 0.15
	if noir and phares == null:
		phares = Trafic.lueur(self, 1.0); phares.instance_count = 70
		feux = MultiMesh.new(); feux.transform_format = MultiMesh.TRANSFORM_3D; feux.use_colors = true; feux.mesh = _lampe(); feux.instance_count = 280
		var fi := MultiMeshInstance3D.new(); fi.multimesh = feux; fi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		fi.custom_aabb = AABB(Vector3(-1e5, -1e3, -1e5), Vector3(2e5, 2e3, 2e5)); add_child(fi)
	if phares:
		phares.visible_instance_count = n if noir else 0; feux.visible_instance_count = n * 4 if noir else 0
		if noir:
			for i in n:
				var w: Transform3D = places[i]; var av := w.basis.x; var co := w.basis.z
				phares.set_instance_transform(i, Transform3D(Basis(Vector3.UP.cross(av).normalized(), Vector3.UP, av), w.origin)); phares.set_instance_color(i, Color(1, 0.95, 0.78))
				var dl: float = li.sim.formes[autos[i][1]][0][8] if li.sim.formes.has(autos[i][1]) else 2.0
				for k in 4:
					var av_ := k < 2; var s := 1.0 if k % 2 else -1.0
					feux.set_instance_transform(i * 4 + k, Transform3D(Basis(), w.origin + av * (dl if av_ else -dl) + co * s * 0.55 + Vector3(0, 0.62, 0)))
					feux.set_instance_color(i * 4 + k, Color(1.0, 0.95, 0.75) if av_ else Color(1.0, 0.12, 0.08))
var phares: MultiMesh
var feux: MultiMesh
var places := []
const Trafic := preload("res://trafic.gd")
func _lampe() -> Mesh:
	var s := SphereMesh.new(); s.radius = 0.13; s.height = 0.26; s.radial_segments = 8; s.rings = 4
	var ma := StandardMaterial3D.new(); ma.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; ma.vertex_color_use_as_albedo = true
	s.material = ma
	return s
const SANS := ["glacier", "frites", "salade", "fpt", "echelle", "balayeuse", "ordures", "toupie", "expo", "benne", "hepicier", "police", "ambul", "depan", "vis", "panhard", "fordt", "course"]
const CAMIONS := ["semi", "magnum", "grumier", "demenag", "citerne_l", "berlinee", "berliet", "postale", "j7", "estafette", "typeh", "latil", "u23"]
var parc := []
var garage_vu := -1
func _auto(n: int, h: int, o: Vector3, av: Vector3, co: Vector3) -> void:
	# surtout des autos, quelques camions ; ni marchand de glaces, ni pompiers, ni salade sur l'autoroute
	if garage_vu != jeu.monde.garage.size() * 10000 + pa.an():
		garage_vu = jeu.monde.garage.size() * 10000 + pa.an(); parc = []
		for z in jeu.monde.garage:
			if z in SANS: continue
			for r in (1 if z in CAMIONS else 3): parc.append(z)
		if parc.is_empty(): parc = jeu.monde.garage
	var m: String = "a_" + String(parc[(h / 7) % parc.size()])
	if n >= autos.size():
		var i := RenderingServer.instance_create2(li._forme(m, 0), get_world_3d().scenario)
		RenderingServer.instance_geometry_set_material_override(i, jeu.monde.mat_modele.get_rid())
		RenderingServer.instance_geometry_set_shader_parameter(i, "fuseau", Vector4(0, 0, 1, 1))
		autos.append([i, m, -1])
	var a: Array = autos[n]
	if a[1] != m: a[1] = m; RenderingServer.instance_set_base(a[0], li._forme(m, 0))
	if a[2] != h:
		a[2] = h
		var t: Color = Color([0xd9342bff, 0xf3f0e6ff, 0x2f6fa8ff, 0x3c4a52ff, 0xe2b04aff, 0x5f8f5aff, 0xb9c2bdff][h % 7])
		RenderingServer.instance_geometry_set_shader_parameter(a[0], "teinte", Vector4(t.r, t.g, t.b, 1.0))
	RenderingServer.instance_set_visible(a[0], true)
	var w := Transform3D(Basis(av, co.cross(av).normalized(), co), o)
	RenderingServer.instance_set_transform(a[0], w)
	if places.size() <= n: places.resize(n + 1)
	places[n] = w
func _exit_tree() -> void: for a in autos: RenderingServer.free_rid(a[0])
