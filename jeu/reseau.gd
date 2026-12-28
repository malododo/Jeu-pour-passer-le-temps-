extends RefCounted
## Le reseau des rues : accrocher un point a la rue la plus proche, trouver le chemin entre deux arrets.
var nn := 0
var ne := 0
var gx := 0
var gz := 0
var noeuds: PackedVector3Array
var rues: PackedInt32Array      # a, b, debut, nombre, rang, (largeur), (longueur), id
var ruesf: PackedFloat32Array
var pts: PackedVector3Array
var vd: PackedInt32Array
var vl: PackedInt32Array
var cd: PackedInt32Array
var cl: PackedInt32Array
var etoile := AStar3D.new()
var arete := {}
var pret := false

## a lancer dans un fil a part
func charger() -> void:
	var b := FileAccess.get_file_as_bytes("res://donnees/reseau.bin")
	nn = b.decode_s32(0); ne = b.decode_s32(4)
	var np := b.decode_s32(8)
	gx = b.decode_s32(12); gz = b.decode_s32(16)
	var p := 20
	noeuds = b.slice(p, p + nn * 12).to_vector3_array(); p += nn * 12
	rues = b.slice(p, p + ne * 32).to_int32_array()
	ruesf = b.slice(p, p + ne * 32).to_float32_array(); p += ne * 32
	pts = b.slice(p, p + np * 12).to_vector3_array(); p += np * 12
	vd = b.slice(p, p + (nn + 1) * 4).to_int32_array(); p += (nn + 1) * 4
	vl = b.slice(p, p + ne * 8).to_int32_array(); p += ne * 8
	var nc := gx * gz
	cd = b.slice(p, p + (nc + 1) * 4).to_int32_array(); p += (nc + 1) * 4
	cl = b.slice(p).to_int32_array()
	frues = rues; fpts = pts; fcd = cd; fcl = cl
	etoile.reserve_space(nn)
	for i in nn: etoile.add_point(i, noeuds[i])
	for i in ne:
		var x := rues[i * 8]; var y := rues[i * 8 + 1]
		if x == y: continue
		etoile.connect_points(x, y)
		var k := mini(x, y) * 65536 + maxi(x, y)
		if not arete.has(k) or ruesf[arete[k] * 8 + 6] > ruesf[i * 8 + 6]: arete[k] = i
	pret = true

func longueur(e: int) -> float: return ruesf[e * 8 + 6]
func largeur(e: int) -> float: return ruesf[e * 8 + 5]
func rang(e: int) -> int: return rues[e * 8 + 4] & 255
func ligne(e: int) -> PackedVector3Array: return pts.slice(rues[e * 8 + 2], rues[e * 8 + 2] + rues[e * 8 + 3])

## peut-on se garer ici ? il faut laisser libre la voie ou roulent les autos (demi-largeur prise : 2,75 m)
func garable(x: float, z: float) -> bool:
	for i in range(maxi(0, int((x - 9.0) / 128.0)), mini(gx - 1, int((x + 9.0) / 128.0)) + 1):
		for j in range(maxi(0, int((z - 9.0) / 128.0)), mini(gz - 1, int((z + 9.0) / 128.0)) + 1):
			for k in range(fcd[j * gx + i], fcd[j * gx + i + 1]):
				var e := fcl[k]
				var d0 := frues[e * 8 + 2]
				for q in range(d0, d0 + frues[e * 8 + 3] - 1):
					var a := fpts[q]; var c := fpts[q + 1]
					if minf(a.x, c.x) > x + 4.0 or maxf(a.x, c.x) < x - 4.0 or minf(a.z, c.z) > z + 4.0 or maxf(a.z, c.z) < z - 4.0: continue
					var dx := c.x - a.x; var dz := c.z - a.z
					var t := clampf(((x - a.x) * dx + (z - a.z) * dz) / maxf(dx * dx + dz * dz, 0.001), 0.0, 1.0)
					if Vector2(a.x + dx * t - x, a.z + dz * t - z).length() < 3.65: return false
	return true
var frues: PackedInt32Array
var fpts: PackedVector3Array
var fcd: PackedInt32Array
var fcl: PackedInt32Array

## la rue la plus proche : {e, s, p, dir, d}
func accrocher(x: float, z: float, r: float) -> Dictionary:
	var best := {}
	var bd := r
	var vus := {}
	# routes du joueur
	for e in range(ne, rues.size() / 8):
		var b: Rect2 = boites[e - ne]
		if rues[e * 8 + 4] < 0 or not b.grow(r).has_point(Vector2(x, z)): continue
		var q := _sur(e, x, z)
		if q.d < bd: bd = q.d; best = q
	for i in range(maxi(0, int((x - r) / 128.0)), mini(gx - 1, int((x + r) / 128.0)) + 1):
		for j in range(maxi(0, int((z - r) / 128.0)), mini(gz - 1, int((z + r) / 128.0)) + 1):
			var g := j * gx + i
			for k in range(cd[g], cd[g + 1]):
				var e := cl[k]
				if vus.has(e): continue
				vus[e] = true
				var d0 := rues[e * 8 + 2]
				var s := 0.0
				for q in rues[e * 8 + 3] - 1:
					var a := pts[d0 + q]; var c := pts[d0 + q + 1]
					var dx := c.x - a.x; var dz := c.z - a.z
					var l2 := dx * dx + dz * dz
					var t := clampf(((x - a.x) * dx + (z - a.z) * dz) / l2, 0.0, 1.0) if l2 > 0.0 else 0.0
					var d := Vector2(a.x + dx * t - x, a.z + dz * t - z).length()
					var l := sqrt(l2)
					if d < bd:
						bd = d
						best = {"e": e, "s": s + l * t, "p": a.lerp(c, t), "dir": Vector3(dx, 0, dz) / maxf(l, 0.001), "d": d}
					s += l
	return best

## les rues que coupe ce petit segment : [rue, point sur la rue, sens de la rue, part du segment]
var bacs := {}             # carre de 128 m -> { carre de 16 m -> [rue, premier point] }
func _bac(i: int, j: int) -> Dictionary:
	var c := Vector2i(i, j)
	if bacs.has(c): return bacs[c]
	var o := {}
	if i >= 0 and j >= 0 and i < gx and j < gz:
		for k in range(fcd[j * gx + i], fcd[j * gx + i + 1]):
			var e := fcl[k]
			if rues[e * 8 + 4] < 0: continue
			var d0 := frues[e * 8 + 2]
			for q in range(d0, d0 + frues[e * 8 + 3] - 1):
				var a := fpts[q]; var b := fpts[q + 1]
				for u in range(int(minf(a.x, b.x) / 16.0), int(maxf(a.x, b.x) / 16.0) + 1):
					for v in range(int(minf(a.z, b.z) / 16.0), int(maxf(a.z, b.z) / 16.0) + 1):
						if u >> 3 != i or v >> 3 != j: continue
						var w := Vector2i(u, v)
						if not o.has(w): o[w] = PackedInt32Array()
						o[w].append(e); o[w].append(q)
	bacs[c] = o
	return o
func croiser(a: Vector2, b: Vector2) -> Array:
	var L := []
	var vus := {}
	for u in range(int(minf(a.x, b.x) / 16.0), int(maxf(a.x, b.x) / 16.0) + 1):
		for v in range(int(minf(a.y, b.y) / 16.0), int(maxf(a.y, b.y) / 16.0) + 1):
			var w: PackedInt32Array = _bac(u >> 3, v >> 3).get(Vector2i(u, v), PackedInt32Array())
			for k in range(0, w.size(), 2):
				if vus.has(w[k + 1]): continue
				vus[w[k + 1]] = true
				_coupe(a, b, w[k], fpts[w[k + 1]], fpts[w[k + 1] + 1], L)
	for e in range(ne, rues.size() / 8):
		if rues[e * 8 + 4] < 0 or not boites[e - ne].grow(4.0).has_point(a): continue
		var d0 := rues[e * 8 + 2]
		for q in range(d0, d0 + rues[e * 8 + 3] - 1): _coupe(a, b, e, pts[q], pts[q + 1], L)
	return L
func _coupe(a: Vector2, b: Vector2, e: int, c: Vector3, d: Vector3, L: Array) -> void:
	var r := b - a; var s := Vector2(d.x - c.x, d.z - c.z)
	var k := r.x * s.y - r.y * s.x
	if absf(k) < 1e-6: return
	var ac := Vector2(c.x - a.x, c.z - a.y)
	var t := (ac.x * s.y - ac.y * s.x) / k
	var u := (ac.x * r.y - ac.y * r.x) / k
	if t < 0.0 or t >= 1.0 or u < 0.0 or u >= 1.0: return
	L.append([e, c.lerp(d, u), Vector3(s.x, 0, s.y).normalized(), t])

## --- routes ajoutees en cours de partie ---
var boites: Array[Rect2] = []
var carref := {}            # rue -> carrefours ajoutes dessus : [distance, noeud]
func _sur(e: int, x: float, z: float) -> Dictionary:
	var L := ligne(e)
	var s := 0.0
	var b := {"d": 1e9}
	for q in L.size() - 1:
		var a := L[q]; var c := L[q + 1]
		var u := Vector2(a.x, a.z); var v := Vector2(c.x, c.z)
		var l := u.distance_to(v)
		var t := clampf((Vector2(x, z) - u).dot(v - u) / maxf(l * l, 0.001), 0.0, 1.0)
		var d := u.lerp(v, t).distance_to(Vector2(x, z))
		if d < b.d: b = {"e": e, "s": s + l * t, "p": a.lerp(c, t), "dir": Vector3(v.x - u.x, 0, v.y - u.y) / maxf(l, 0.001), "d": d}
		s += l
	return b
func _noeud(p: Vector3) -> int:
	noeuds.append(p)
	etoile.add_point(noeuds.size() - 1, p)
	return noeuds.size() - 1
## un carrefour sur la rue e, a la distance s : la rue d'origine reste, deux morceaux relient le carrefour a ses bouts
func jonction(e: int, s: float, p: Vector3) -> int:
	if e < 0 or e >= rues.size() / 8: return _noeud(p)
	for k in 2: if noeuds[rues[e * 8 + k]].distance_to(p) < 9.0: return rues[e * 8 + k]
	for i in range(nn, noeuds.size()): if noeuds[i].distance_to(p) < 6.0: return i
	var j := _noeud(p)
	if not carref.has(e): carref[e] = []
	carref[e].append([s, j])
	for f in [false, true]:
		var L := _bout(e, s, f)
		ajouter(j, rues[e * 8 + (1 if f else 0)], L, true)
	return j
func ajouter(a: int, b: int, L: PackedVector3Array, cache := false) -> void:
	var e := rues.size() / 8
	var l := 0.0
	var bo := Rect2(Vector2(L[0].x, L[0].z), Vector2.ZERO)
	for i in range(1, L.size()):
		l += Vector2(L[i].x - L[i - 1].x, L[i].z - L[i - 1].z).length()
		bo = bo.expand(Vector2(L[i].x, L[i].z))
	# les morceaux de rue sont caches : on ne s'accroche qu'a la vraie rue
	rues.append_array(PackedInt32Array([a, b, pts.size(), L.size(), -1 if cache else 2, 0, 0, e]))
	ruesf.append_array(PackedFloat32Array([0, 0, 0, 0, 0, 3.7, l, 0]))
	pts.append_array(L)
	boites.append(bo)
	if a == b: return
	etoile.connect_points(a, b)
	var k := mini(a, b) * 65536 + maxi(a, b)
	if not arete.has(k) or ruesf[arete[k] * 8 + 6] > l: arete[k] = e
func couper(e: int) -> void:
	var a := rues[e * 8]; var b := rues[e * 8 + 1]
	rues[e * 8 + 4] = -1
	if a == b: return
	etoile.disconnect_points(a, b)
	arete.erase(mini(a, b) * 65536 + maxi(a, b))
## la rue qu'une gare recouvrait rouvre quand la gare s'en va
func rouvrir(e: int, rang_: int) -> void:
	if e * 8 + 4 >= rues.size(): return
	var a := rues[e * 8]; var b := rues[e * 8 + 1]
	rues[e * 8 + 4] = rang_
	if a == b or not etoile.has_point(a) or not etoile.has_point(b): return
	etoile.connect_points(a, b)
	var k := mini(a, b) * 65536 + maxi(a, b)
	if not arete.has(k): arete[k] = e
## une nouvelle partie repart des rues d'origine
func oublier() -> void:
	carref.clear()
	if noeuds.size() == nn: return
	for i in range(nn, noeuds.size()): etoile.remove_point(i)
	for k in arete.keys(): if arete[k] >= ne: arete.erase(k)
	noeuds.resize(nn)
	var np: int = rues[(ne - 1) * 8 + 2] + rues[(ne - 1) * 8 + 3]
	rues.resize(ne * 8); ruesf.resize(ne * 8); pts.resize(np)
	boites.clear()

## un point de la rue, a la distance s de son debut
func place(e: int, s: float) -> Dictionary:
	var d0 := rues[e * 8 + 2]
	var n := rues[e * 8 + 3]
	for q in n - 1:
		var a := pts[d0 + q]; var c := pts[d0 + q + 1]
		var l := Vector2(c.x - a.x, c.z - a.z).length()
		if s <= l or q == n - 2:
			var di := Vector3(c.x - a.x, 0, c.z - a.z).normalized()
			return {"e": e, "s": s, "p": a.lerp(c, clampf(s / maxf(l, 0.001), 0, 1)), "dir": di}
		s -= l
	return {}

func _bout(e: int, s: float, fin: bool) -> PackedVector3Array:
	# de l'arret jusqu'a un bout de la rue
	var L := ligne(e)
	var o := PackedVector3Array([place(e, s).p])
	var c := 0.0
	var av := []
	for q in L.size():
		if q: c += Vector2(L[q].x - L[q - 1].x, L[q].z - L[q - 1].z).length()
		if fin and c > s + 0.5: o.append(L[q])
		elif not fin and c < s - 0.5: av.append(L[q])
	if not fin:
		av.reverse()
		o.append_array(PackedVector3Array(av))
	return o

## par ou quitter une rue : ses deux bouts, et les carrefours ajoutes dessus
func _sorties(e: int, s: float) -> Array:
	var o := [[rues[e * 8], s, 0.0], [rues[e * 8 + 1], longueur(e) - s, longueur(e)]]
	for c in carref.get(e, []): if etoile.has_point(c[1]) and etoile.get_point_connections(c[1]).size() > 2: o.append([c[1], absf(c[0] - s), c[0]])
	return o
func _entre(e: int, s: float, t: float) -> PackedVector3Array:
	var L := ligne(e)
	var o := PackedVector3Array()
	var c := 0.0
	for q in L.size():
		if q: c += Vector2(L[q].x - L[q - 1].x, L[q].z - L[q - 1].z).length()
		if c > minf(s, t) + 0.5 and c < maxf(s, t) - 0.5: o.append(L[q])
	if s > t: o.reverse()
	o.insert(0, place(e, s).p)
	o.append(place(e, t).p)
	return o

## chemin d'un arret a l'autre, par les rues ; vide s'il n'y en a pas
func chemin(a: Dictionary, b: Dictionary) -> PackedVector3Array:
	if a.e == b.e:
		var L := ligne(a.e)
		var o := PackedVector3Array([place(a.e, a.s).p])
		var c := 0.0
		var m := []
		for q in L.size():
			if q: c += Vector2(L[q].x - L[q - 1].x, L[q].z - L[q - 1].z).length()
			if c > minf(a.s, b.s) + 0.5 and c < maxf(a.s, b.s) - 0.5: m.append(L[q])
		if a.s > b.s: m.reverse()
		o.append_array(PackedVector3Array(m))
		o.append(place(b.e, b.s).p)
		return o
	var best := 1e18
	var bi: PackedInt64Array
	var SA := _sorties(a.e, a.s); var SB := _sorties(b.e, b.s)
	var bk := [0, 0]
	for k in SA.size() * SB.size():
		var ka := k % SA.size(); var kb := k / SA.size()
		var l: float = SA[ka][1] + SB[kb][1]
		var ids := etoile.get_id_path(SA[ka][0], SB[kb][0])
		if ids.is_empty(): continue
		for q in ids.size() - 1: l += noeuds[ids[q]].distance_to(noeuds[ids[q + 1]])
		# pas de demi-tour sur la rue de depart
		if ka < 2 and ids.size() > 1 and ids[1] == rues[a.e * 8 + 1 - ka]: l += 400.0
		if kb < 2 and ids.size() > 1 and ids[ids.size() - 2] == rues[b.e * 8 + 1 - kb]: l += 400.0
		if l < best:
			best = l; bi = ids; bk = [SA[ka][2], SB[kb][2]]
	if best > 1e17: return PackedVector3Array()
	var o := _entre(a.e, a.s, bk[0])
	for q in bi.size() - 1:
		var e: int = arete[mini(bi[q], bi[q + 1]) * 65536 + maxi(bi[q], bi[q + 1])]
		var L := ligne(e)
		if rues[e * 8] != bi[q]: L.reverse()
		o.append_array(L.slice(1))
	var f := _entre(b.e, b.s, bk[1])
	f.reverse()
	o.append_array(f.slice(1))
	return o

## --- les ronds-points ouverts : [case de 64 m] -> liste, remplie par ronds.gd ---
static var ronds := {}
static var rond_haut: Callable
const ROND_V := 11.4        # rayon ou roulent les autos
## le tour de l'ilot, toujours par la droite : de p (sens d) jusqu'a s (sens e)
static func tour_rond(q: Dictionary, p: Vector3, s: Vector3) -> PackedVector3Array:
	# l'axe de chaque rue, puis un point au milieu de la voie juste au bord de l'anneau : l'auto ne coupe plus par le trottoir
	const VO := 1.75
	var ra := maxf(6.0, Vector2(p.x - q.c.x, p.z - q.c.z).length()); var rb := maxf(6.0, Vector2(s.x - q.c.x, s.z - q.c.z).length())
	var xa := atan2(p.z - q.c.z, p.x - q.c.x) + asin(VO / ra); var xb := atan2(s.z - q.c.z, s.x - q.c.x) - asin(VO / rb)
	var a0 := xa - 0.36; var a1 := xb + 0.27
	var sw := fposmod(a0 - a1, TAU)
	var o := PackedVector3Array()
	if sw > TAU - 0.95:      # premiere sortie toute proche : on coupe par le bord
		var am := a0 + (TAU - sw) * 0.5
		o.append(Vector3(q.c.x + cos(am) * 13.0, rond_haut.call(q, am, 13.0), q.c.z + sin(am) * 13.0))
	else:
		var n := maxi(1, ceili(sw * ROND_V / 2.6))
		for i in n + 1:
			var a := a0 - sw * i / n
			o.append(Vector3(q.c.x + cos(a) * ROND_V, rond_haut.call(q, a, ROND_V), q.c.z + sin(a) * ROND_V))
	# les raccords s'arrondissent
	var rm := 14.4; var am0 := xa - asin(VO / rm); var am1 := xb + asin(VO / rm)
	if ra > rm + 1.0: o.insert(0, Vector3(q.c.x + cos(am0) * rm, rond_haut.call(q, am0, rm), q.c.z + sin(am0) * rm))
	if rb > rm + 1.0: o.append(Vector3(q.c.x + cos(am1) * rm, rond_haut.call(q, am1, rm), q.c.z + sin(am1) * rm))
	o.insert(0, p); o.append(s)
	for k in 2:
		var N := PackedVector3Array([o[0]])
		for i in o.size() - 1: N.append(o[i].lerp(o[i + 1], 0.25)); N.append(o[i].lerp(o[i + 1], 0.75))
		N.append(o[o.size() - 1]); o = N
	return o
static func contourner(P: PackedVector3Array) -> PackedVector3Array:
	if ronds.is_empty(): return P
	var o := PackedVector3Array()
	var i := 0
	while i < P.size():
		var fait := false
		for q in ronds.get(Vector2i(floori(P[i].x / 64.0), floori(P[i].z / 64.0)), []):
			if Vector2(P[i].x - q.c.x, P[i].z - q.c.z).length() > 21.0: continue
			# on passe vraiment par le centre ? et on en ressort ?
			var j := i; var mi := 1e9
			while j < P.size():
				var d := Vector2(P[j].x - q.c.x, P[j].z - q.c.z).length()
				if d > 21.0: break
				if j: mi = minf(mi, Geometry2D.get_closest_point_to_segment(Vector2(q.c.x, q.c.z), Vector2(P[j - 1].x, P[j - 1].z), Vector2(P[j].x, P[j].z)).distance_to(Vector2(q.c.x, q.c.z)))
				j += 1
			if mi > 6.0 or i == 0 or j >= P.size(): continue
			var a := _au_bord(P[i - 1], P[i], q); var b := _au_bord(P[j], P[j - 1], q)
			o.append_array(tour_rond(q, a, b))
			i = j; fait = true; break
		if not fait: o.append(P[i]); i += 1
	return o
static func _au_bord(de: Vector3, vers: Vector3, q: Dictionary) -> Vector3:
	# le point du segment a 21 m du centre
	var a := 0.0; var b := 1.0
	for k in 10:
		var m := (a + b) * 0.5; var p := de.lerp(vers, m)
		if Vector2(p.x - q.c.x, p.z - q.c.z).length() > 21.0: a = m
		else: b = m
	return de.lerp(vers, a)

## decale le chemin sur la voie de droite, et prepare distances et virages
static func voie(c: PackedVector3Array, dec: float) -> Dictionary:
	var P_ := PackedVector3Array()
	for i in c.size():
		if i and c[i].distance_to(c[i - 1]) < 0.4: continue
		P_.append(c[i])
	var o := PackedVector3Array()
	var n := P_.size()
	for i in n:
		var a := P_[maxi(0, i - 1)]; var b := P_[mini(n - 1, i + 1)]
		var d := Vector3(b.x - a.x, 0, b.z - a.z).normalized()
		o.append(P_[i] + Vector3(-d.z, 0, d.x) * dec)
	if dec > 0.0: o = contourner(o); n = o.size()
	var cum := PackedFloat32Array([0.0])
	var tour := PackedFloat32Array([0.0])
	for i in range(1, n):
		cum.append(cum[i - 1] + o[i].distance_to(o[i - 1]))
		var t := 0.0
		if i < n - 1:
			var u := Vector2(o[i].x - o[i - 1].x, o[i].z - o[i - 1].z)
			var v := Vector2(o[i + 1].x - o[i].x, o[i + 1].z - o[i].z)
			t = absf(u.angle_to(v))
		tour.append(t)
	return {"p": o, "cum": cum, "tour": tour}
