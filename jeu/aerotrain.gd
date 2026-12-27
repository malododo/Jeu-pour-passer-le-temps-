extends Node3D
const Carte := preload("res://carte.gd")
## Le long rail de beton au nord d'Orleans : un train sur coussin d'air l'essaie de 1969 a 1977. Ensuite, il ne reste que la voie dans les champs.
var li: Node3D
var jeu: Node3D
var pa: Node
const Trait := preload("res://gares.gd").Trait
const Rail := preload("res://rail.gd")
const LONG := 1500.0
const HAUT := 5.2
var A := Vector2.ZERO
var D := Vector2.ZERO
var Y := PackedFloat32Array()
var N := []
var engin: MeshInstance3D
var s := 0.0
var sens := 1.0
var pause := 4.0
var vi := 0.0
static func _c(h: String) -> Color: return Color(Color(h).srgb_to_linear(), 1.0)

func _process(dt: float) -> void:
	if jeu == null or jeu.monde == null or not li.rail.pret or not li.re.pret: return
	var an: int = pa.an() if pa.en_jeu else 1900
	if an < 1969:
		if N.size(): _effacer()
		return
	if N.is_empty(): _batir()
	if engin == null: return
	engin.visible = an < 1977
	if not engin.visible: return
	var go: float = dt * (1.0 if jeu.mode != "carte" else minf(3.0, pa.vitesse))
	if pause > 0.0: pause -= go; vi = 0.0
	else:
		var reste: float = (LONG - 30.0 - s) if sens > 0 else (s - 30.0)
		vi = minf(vi + 9.0 * go, sqrt(maxf(0.0, 2.0 * 12.0 * reste)) + 0.4)
		vi = minf(vi, 92.0)
		s += vi * go * sens
		if reste < 1.0: sens = -sens; pause = 7.0
	var d := Vector3(D.x, 0, D.y) * sens
	var y0 := _haut(s - 8.0); var y1 := _haut(s + 8.0)
	var av := Vector3(D.x, (y1 - y0) / 16.0, D.y).normalized() * sens
	var z := Vector3(-d.z, 0, d.x)
	engin.transform = Transform3D(Basis(av, z.cross(av), z), Vector3(A.x + D.x * s, _haut(s) + 0.12, A.y + D.y * s))
func _haut(x: float) -> float:
	var i := clampf(x / 20.0, 0.0, Y.size() - 1.001)
	return lerpf(Y[int(i)], Y[int(i) + 1], i - int(i))
func _effacer() -> void:
	for n in N: n.queue_free()
	N.clear(); engin = null
func _batir() -> void:
	var v := {}
	for q in li.villes: if q.nom == "Orléans": v = q
	N.append(Node3D.new()); add_child(N[0])
	if v.is_empty(): return
	# la ligne droite la plus degagee au nord de la ville
	var bs := 1e18
	for i in 9: for j in 13: for k in 5:
		var d := Vector2(0, -1).rotated((i - 4) * 0.16)
		var a := Vector2(v.x + (j - 6) * 120.0, v.z - v.Rs * 1.1 - 120.0 - k * 130.0)
		var b := a + d * LONG
		if minf(a.x, b.x) < 200.0 or minf(a.y, b.y) < 200.0 or maxf(a.x, b.x) > Carte.W - 200.0: continue
		var c := 0.0; var hi := -1e9; var lo := 1e9
		for m in 76:
			var p := a + d * m * 20.0
			var h: float = li.rail.haut(p.x, p.y); hi = maxf(hi, h); lo = minf(lo, h)
			if h < 0.8: c += 6.0
			if li.rail.drap(p.x, p.y) & 1: c += 30.0
			if li.rail.drap(p.x, p.y) & 2: c += 3.0
		c += (hi - lo) * 5.0
		if c < bs: bs = c; A = a; D = d
	Y.clear()
	for m in 77: Y.append(li.rail.haut(A.x + D.x * m * 20.0, A.y + D.y * m * 20.0) + HAUT)
	for t in 60:
		var Z := Y.duplicate()
		for m in range(1, 76): Z[m] = maxf((Y[m - 1] + Y[m] * 2.0 + Y[m + 1]) * 0.25, li.rail.haut(A.x + D.x * m * 20.0, A.y + D.y * m * 20.0) + 4.4)
		Y = Z
	var beton := _c("cfc9bb"); var som := _c("aba595")
	var T := Vector3(-D.y, 0, D.x)
	var bande := PackedVector3Array([Vector3(A.x, 0, A.y), Vector3(A.x + D.x * LONG, 0, A.y + D.y * LONG)])
	jeu.monde.degager(bande, 6.0)
	for i0 in range(0, 75, 15):
		var m := Rail.Maille.new()
		for i in range(i0, i0 + 15):
			var a := Vector3(A.x + D.x * i * 20.0, Y[i], A.y + D.y * i * 20.0); var b := Vector3(A.x + D.x * (i + 1) * 20.0, Y[i + 1], A.y + D.y * (i + 1) * 20.0)
			# un T renverse : le tablier plat et la lame verticale au milieu
			m.bande(a, b, T, T, [[-1.7, 0.0], [-0.12, 0.06], [-0.10, 0.92], [0.10, 0.92], [0.12, 0.06], [1.7, 0.0]], beton)
			m.bande(a, b, T, T, [[1.7, 0.0], [1.75, -0.22], [0.7, -0.75], [-0.7, -0.75], [-1.75, -0.22], [-1.7, 0.0]], som)
			var g: float = li.rail.haut(a.x, a.z)
			var r: Dictionary = {} if not li.rail.drap(a.x, a.z) & 2 else li.re.accrocher(a.x, a.z, 9.0)
			if r.is_empty() or r.d > li.re.largeur(r.e) + 1.6:
				for k in 10:
					var u := k * TAU / 10.0; var w := (k + 1) * TAU / 10.0
					var p := Vector3(D.x, 0, D.y) * cos(u) * 0.42 + T * sin(u) * 0.62; var q := Vector3(D.x, 0, D.y) * cos(w) * 0.42 + T * sin(w) * 0.62
					m.quad(Vector3(a.x, g - 1.0, a.z) + q * 1.25, Vector3(a.x, g - 1.0, a.z) + p * 1.25, a + p + Vector3(0, -0.7, 0), a + q + Vector3(0, -0.7, 0), beton)
		var am := m.fini(); am.surface_set_material(0, jeu.monde.mat_arbre)
		var n := MeshInstance3D.new(); n.mesh = am; n.visibility_range_end = 7000.0
		add_child(n); N.append(n)
	# l'engin : long fuseau blanc et rouge, cabine vitree, helice carenee a l'arriere
	var t := Trait.new(); var bl := _c("f2efe6"); var ro := _c("c8352a"); var vi_ := _c("3d5a6b"); var gr := _c("8f989c")
	t.bloc(Vector3(0.4, 1.75, 0), Vector3(20.0, 2.5, 3.0), 1.15, bl); t.bloc(Vector3(9.0, 1.45, 0), Vector3(5.0, 1.8, 2.6), 0.88, bl); t.bloc(Vector3(0.0, 1.30, 0), Vector3(20.4, 0.42, 3.10), 0.20, ro)
	t.bloc(Vector3(9.0, 2.15, 0), Vector3(2.6, 0.95, 2.45), 0.42, vi_)
	for i in 7:
		for z: float in [-1.0, 1.0]: t.bloc(Vector3(5.6 - i * 1.9, 2.15, z * 1.47), Vector3(1.15, 0.72, 0.14), 0.06, vi_)
	for z: float in [-1.0, 1.0]: t.bloc(Vector3(0, 0.55, z * 0.95), Vector3(17.0, 0.9, 0.9), 0.35, gr)
	for i in 18:
		var u := i * TAU / 18.0; var w := (i + 1) * TAU / 18.0
		for q in [[1.55, bl], [1.38, gr]]:
			t.nappe(Vector3(-9.4, 3.4 + sin(u) * q[0], cos(u) * q[0]), Vector3(-11.4, 3.4 + sin(u) * q[0] * 0.94, cos(u) * q[0] * 0.94), Vector3(-11.4, 3.4 + sin(w) * q[0] * 0.94, cos(w) * q[0] * 0.94), Vector3(-9.4, 3.4 + sin(w) * q[0], cos(w) * q[0]), q[1])
	for i in 7: t.bloc(Vector3(-10.3, 3.4 + sin(i * TAU / 7.0) * 0.7, cos(i * TAU / 7.0) * 0.7), Vector3(0.10, 1.25, 0.26), 0.04, _c("3a3f42"), Basis(Vector3.RIGHT, -i * TAU / 7.0 + PI / 2.0))
	t.bloc(Vector3(-10.3, 3.4, 0), Vector3(1.4, 0.55, 0.55), 0.26, ro); t.bloc(Vector3(-9.8, 2.5, 0), Vector3(1.8, 1.0, 0.7), 0.30, bl)
	engin = MeshInstance3D.new(); engin.mesh = t.m.fini(); engin.mesh.surface_set_material(0, jeu.monde.mat_arbre); engin.visibility_range_end = 3500.0
	add_child(engin); N.append(engin)
	s = 40.0
	print("AEROTRAIN de ", A.round(), " vers ", (A + D * LONG).round(), " cout ", snappedf(bs, 0.1))
