extends RefCounted
## Le chercheur de chemin des voies et des bateaux. Un octet par case au lieu de soixante-douze : la grille de calcul n'existe
## que pendant le calcul, et seulement autour des deux points. Un long trajet se cherche d'abord en grandes cases, puis se precise morceau par morceau.
var w := 0
var h := 0
var c := PackedByteArray()
var table := PackedFloat32Array()      # octet -> poids ; moins que zero : infranchissable
var mis := {}                          # case -> poids pose par une gare, une voie ou un joueur
var diagonale := AStarGrid2D.DIAGONAL_MODE_ALWAYS
const PRES := 900000                   # au-dela, on cherche en deux fois
const GROS := 4

func preparer(w_: int, h_: int, octets: PackedByteArray, t: PackedFloat32Array) -> void:
	w = w_; h = h_; c = octets; table = t
func is_in_boundsv(q: Vector2i) -> bool: return q.x >= 0 and q.y >= 0 and q.x < w and q.y < h
func get_point_weight_scale(q: Vector2i) -> float:
	if mis.has(q): return mis[q]
	return absf(table[c[q.y * w + q.x]]) if is_in_boundsv(q) else 400.0
func set_point_weight_scale(q: Vector2i, v: float) -> void:
	if not is_in_boundsv(q): return
	# rendue a sa valeur d'origine, la case ne prend plus de place
	if is_equal_approx(table[c[q.y * w + q.x]], v): mis.erase(q)
	else: mis[q] = v
func is_point_solid(q: Vector2i) -> bool: return not is_in_boundsv(q) or table[c[q.y * w + q.x]] < 0.0

func _grille(r: Rect2i, pas: int) -> AStarGrid2D:
	var g := AStarGrid2D.new()
	g.region = r
	g.diagonal_mode = diagonale
	g.default_estimate_heuristic = AStarGrid2D.HEURISTIC_OCTILE
	g.default_compute_heuristic = AStarGrid2D.HEURISTIC_OCTILE
	g.update()
	if pas == 1:
		for j in range(r.position.y, r.end.y):
			var l := j * w
			for i in range(r.position.x, r.end.x):
				var v := table[c[l + i]]
				if v < 0.0: g.set_point_solid(Vector2i(i, j))
				elif v != 1.0: g.set_point_weight_scale(Vector2i(i, j), v)
		for q: Vector2i in mis: if r.has_point(q): g.set_point_weight_scale(q, mis[q])
		return g
	for j in range(r.position.y, r.end.y):
		for i in range(r.position.x, r.end.x):
			# neuf points de la grande case : fermee seulement si presque tout est ferme
			var s := 0.0; var bon := 0
			for y in 3: for x in 3:
				var a := mini(w - 1, i * pas + x * pas / 2); var b := mini(h - 1, j * pas + y * pas / 2)
				var v := table[c[b * w + a]]
				if v >= 0.0: bon += 1; s += minf(v, 60.0)
			if bon < 2: g.set_point_solid(Vector2i(i, j))
			else: g.set_point_weight_scale(Vector2i(i, j), maxf(1.0, s / bon) * (1.0 + (9 - bon) * 0.25))
	for q: Vector2i in mis:
		var z := q / pas
		if r.has_point(z) and not g.is_point_solid(z): g.set_point_weight_scale(z, maxf(g.get_point_weight_scale(z), minf(mis[q], 24.0)))
	return g
func _cadre(a: Vector2i, b: Vector2i, marge: int, lim: Vector2i) -> Rect2i:
	var p := Vector2i(mini(a.x, b.x) - marge, mini(a.y, b.y) - marge).clamp(Vector2i.ZERO, lim - Vector2i.ONE)
	var q := Vector2i(maxi(a.x, b.x) + marge + 1, maxi(a.y, b.y) + marge + 1).clamp(Vector2i.ONE, lim)
	return Rect2i(p, q - p)
func _direct(a: Vector2i, b: Vector2i, marge: int) -> Array[Vector2i]: return _grille(_cadre(a, b, marge, Vector2i(w, h)), 1).get_id_path(a, b)
## la case ouverte la plus proche, pour couper un long trajet au bon endroit
func _ouverte(q: Vector2i) -> Vector2i:
	var m := q; var bd := 1e9
	for j in range(-GROS, GROS + 1): for i in range(-GROS, GROS + 1):
		var z := q + Vector2i(i, j)
		if is_point_solid(z): continue
		var d := absf(i) + absf(j) + get_point_weight_scale(z) * 0.5
		if d < bd: bd = d; m = z
	return m

func get_id_path(a: Vector2i, b: Vector2i) -> Array[Vector2i]:
	var vide: Array[Vector2i] = []
	if not is_in_boundsv(a) or not is_in_boundsv(b): return vide
	var marge := clampi(int(Vector2(a - b).length() * 0.35), 90, 420)
	var r := _cadre(a, b, marge, Vector2i(w, h))
	if r.size.x * r.size.y <= PRES:
		var o := _direct(a, b, marge)
		if o.size(): return o
	# en grandes cases, sur tout le pays s'il le faut
	var lim := Vector2i(ceili(w / float(GROS)), ceili(h / float(GROS)))
	var A := a / GROS; var B := b / GROS; var G: Array[Vector2i] = []
	for m in [maxi(60, marge / 2), 100000]:
		var g := _grille(_cadre(A, B, m, lim), GROS)
		g.set_point_solid(A, false); g.set_point_solid(B, false)
		G = g.get_id_path(A, B)
		if G.size(): break
	if G.is_empty(): return vide
	var J: Array[Vector2i] = [a]
	for k in range(50, G.size() - 30, 50): J.append(_ouverte(G[k] * GROS + Vector2i(GROS / 2, GROS / 2)))
	J.append(b)
	var o: Array[Vector2i] = []
	for k in J.size() - 1:
		var s: Array[Vector2i] = []
		for m in [50, 160, 420]:
			s = _direct(J[k], J[k + 1], m)
			if s.size(): break
		if s.is_empty(): return vide
		o.append_array(s if k == 0 else s.slice(1))
	return o
