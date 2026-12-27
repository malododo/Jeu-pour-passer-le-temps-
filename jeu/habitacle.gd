extends Node3D
## La place du conducteur, en 3D : tableau, volant qui tourne avec les mains, portes, sieges, plafond et capot.
## Repere de l'auto : avant = +z, haut = +y, gauche = +x. Le conducteur est a gauche.
const Rail := preload("res://rail.gd")
const Cabine := preload("res://cabine.gd")
var lampes := []
func creux() -> Vector4: return Vector4(0.92, -2.4, 1.25, 1.75)
## six interieurs, un par epoque : [premiere annee, garnissage, tableau, volant, sieges, plafond, cuivre ou chrome]
const EPOQUES := [
	[1900, "7a4a2c", "8a5a35", "6b4226", "5a3322", "", "d9ac3a"],
	[1919, "8a6848", "8f5c36", "3a2a20", "6d4a38", "cdbb94", "c9ced2"],
	[1946, "b9c4b4", "5f8f86", "f0e8d2", "a8553f", "e9e2cf", "d3d9e0"],
	[1970, "4a4440", "33302e", "26241f", "a8763f", "cfc7b4", "8b9196"],
	[1990, "5a6470", "39424c", "2b3138", "6d7f95", "d9d6cc", "9aa4ad"]]
var ouverte := false
var jeu: Node3D
var auto: VehicleBody3D
var volant: Node3D
var mains := []
var bras := []
var aig_v: Node3D
var aig_e: Node3D
var essuie := []
var t := 0.0
## regard : le doigt tourne la tete, deux touchers la remettent droite
var lacet := 0.0
var tangage := 0.0
var tete := Vector3.ZERO
var v_avant := 0.0
const OEIL := Vector3(0.36, 1.17, -0.02)

static func _c(h: String) -> Color: return Color(Color(h).srgb_to_linear(), 1.0)

class Forme:
	var P_ := PackedVector3Array(); var N := PackedVector3Array(); var C := PackedColorArray(); var I := PackedInt32Array()
	## boite aux bords ronds, tournee par b
	func boite(o: Vector3, d: Vector3, r: float, k: Color, b := Basis()) -> void:
		var h := d * 0.5
		r = minf(r, minf(h.x, minf(h.y, h.z)))
		var n := 16; var m := 9; var s := P_.size()
		for j in m:
			var v := -PI / 2.0 + PI * j / (m - 1)
			for i in n + 1:
				# les bords des huitiemes sont doubles : les faces restent plates
				var u := TAU * (i + 0.5 * 0.0) / n
				var q := Vector3(cos(v) * cos(u), sin(v), cos(v) * sin(u))
				var w := Vector3(signf(q.x) if absf(q.x) > 1e-4 else (1.0 if i % n < 8 else -1.0), signf(q.y) if absf(q.y) > 1e-4 else 1.0, signf(q.z) if absf(q.z) > 1e-4 else 1.0)
				P_.append(o + b * (q * r + w * (h - Vector3(r, r, r))))
				N.append((b * q).normalized())
				C.append(k)
		for j in m - 1:
			for i in n:
				var a := s + j * (n + 1) + i
				I.append_array(PackedInt32Array([a, a + 1, a + n + 2, a, a + n + 2, a + n + 1]))
	func anneau(R: float, r: float, k: Color, k2: Color) -> void:
		var s := P_.size(); var n := 40; var m := 10
		for i in n + 1:
			var u := TAU * i / n
			for j in m + 1:
				var v := TAU * j / m
				var q := Vector3(cos(u) * cos(v), sin(u) * cos(v), sin(v))
				P_.append(Vector3(cos(u) * R, sin(u) * R, 0) + q * r)
				N.append(q)
				C.append(k2 if absf(u - PI / 2.0) < 0.09 else k)
		for i in n:
			for j in m:
				var a := s + i * (m + 1) + j
				I.append_array(PackedInt32Array([a, a + m + 2, a + m + 1, a, a + 1, a + m + 2]))
	func tube(a: Vector3, b: Vector3, ra: float, rb: float, k: Color) -> void:
		var d := (b - a).normalized()
		var x := d.cross(Vector3.UP if absf(d.y) < 0.9 else Vector3.RIGHT).normalized(); var y := d.cross(x)
		var s := P_.size(); var n := 12
		# bouts arrondis
		var A := [[a - d * ra, 0.0], [a - d * ra * 0.7, 0.7], [a, 1.0], [b, 1.0], [b + d * rb * 0.7, 0.7], [b + d * rb, 0.0]]
		for q in A.size():
			var r: float = (ra if q < 3 else rb) * A[q][1]
			for i in n + 1:
				var u := TAU * i / n
				var e := x * cos(u) + y * sin(u)
				P_.append(A[q][0] + e * r); N.append((e * A[q][1] + d * (-0.7 if q < 2 else 0.7 if q > 3 else 0.0)).normalized()); C.append(k)
		for q in A.size() - 1:
			for i in n:
				var e := s + q * (n + 1) + i
				I.append_array(PackedInt32Array([e, e + n + 2, e + 1, e, e + n + 1, e + n + 2]))
	func disque(o: Vector3, r: float, k: Color, b := Basis()) -> void:
		var s := P_.size()
		P_.append(o); N.append(b * Vector3(0, 0, -1)); C.append(k)
		for i in 33:
			var u := TAU * i / 32.0
			P_.append(o + b * Vector3(cos(u) * r, sin(u) * r, 0)); N.append(b * Vector3(0, 0, -1)); C.append(k)
		for i in 32: I.append_array(PackedInt32Array([s, s + 1 + i, s + 2 + i]))
	func fini(mat: Material) -> MeshInstance3D:
		var a := []; a.resize(Mesh.ARRAY_MAX)
		# chaque triangle regarde du cote de ses normales
		for q in range(0, I.size(), 3):
			var g := (P_[I[q + 2]] - P_[I[q]]).cross(P_[I[q + 1]] - P_[I[q]])
			if g.dot(N[I[q]] + N[I[q + 1]] + N[I[q + 2]]) < 0.0: var z := I[q + 1]; I[q + 1] = I[q + 2]; I[q + 2] = z
		a[Mesh.ARRAY_VERTEX] = P_; a[Mesh.ARRAY_NORMAL] = N; a[Mesh.ARRAY_COLOR] = C; a[Mesh.ARRAY_INDEX] = I
		var m := ArrayMesh.new()
		m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a)
		m.surface_set_material(0, mat)
		var i := MeshInstance3D.new()
		i.mesh = m
		i.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		i.layers = 1 | Cabine.COUCHE
		return i

func preparer(an: int, teinte: Color) -> void:
	var ep := 0
	for i in EPOQUES.size(): if an >= EPOQUES[i][0]: ep = i
	var E: Array = EPOQUES[ep]
	var mat: Material = jeu.monde.mat_arbre
	var gar := _c(E[1]); var tab := _c(E[2]); var vol := _c(E[3]); var sie := _c(E[4]); var met := _c(E[6])
	var car := Color(teinte.srgb_to_linear(), 1.0); var noir := _c("1c1f21"); var creme := _c("fbf7ec")
	ouverte = ep == 0
	lampes = [Cabine.lampe(self, Vector3(0.30, 1.32, 0.10), 1.7)]
	var f := Forme.new()
	# tableau de bord, plus haut devant le conducteur
	f.boite(Vector3(0, 0.80, 0.74), Vector3(1.44, 0.30, 0.44), 0.09, tab)
	f.boite(Vector3(0, 0.925, 0.86), Vector3(1.42, 0.10, 0.44), 0.05, tab.lightened(0.08))
	f.boite(Vector3(0.36, 0.955, 0.66), Vector3(0.46, 0.19, 0.20), 0.08, tab.darkened(0.12))
	f.boite(Vector3(0, 0.60, 0.60), Vector3(0.24, 0.36, 0.50), 0.06, tab.darkened(0.08))
	# aerateurs, autoradio et boutons, boite a gants
	if ep >= 2:
		f.boite(Vector3(0, 0.845, 0.525), Vector3(0.24, 0.075, 0.03), 0.014, noir)
		f.boite(Vector3(0, 0.852, 0.508), Vector3(0.13, 0.034, 0.02), 0.01, _c("8fd6c0") if ep == 4 else _c("e8d9a8"))
		for s: float in [-0.095, 0.095]: f.tube(Vector3(s, 0.845, 0.512), Vector3(s, 0.845, 0.488), 0.018, 0.016, met)
		for i in 3: f.boite(Vector3(-0.07 + i * 0.07, 0.765, 0.52), Vector3(0.045, 0.03, 0.03), 0.012, _c(["d8593a", "e2b04a", "7fa58a"][i]))
	if ep >= 3: for x: float in [-0.62, 0.62]: f.boite(Vector3(x, 0.87, 0.52), Vector3(0.12, 0.07, 0.03), 0.02, noir)
	f.boite(Vector3(-0.42, 0.79, 0.515), Vector3(0.40, 0.15, 0.03), 0.02, tab.lightened(0.05))
	f.boite(Vector3(-0.42, 0.835, 0.498), Vector3(0.07, 0.02, 0.02), 0.008, met)
	# levier de vitesses et frein a main
	f.tube(Vector3(0.02, 0.50, 0.22), Vector3(0.03, 0.70, 0.17), 0.014, 0.012, met)
	f.tube(Vector3(0.03, 0.715, 0.17), Vector3(0.03, 0.735, 0.17), 0.032, 0.032, noir)
	f.boite(Vector3(0, 0.42, -0.10), Vector3(0.20, 0.18, 1.0), 0.06, gar.darkened(0.15))
	f.tube(Vector3(0, 0.53, -0.28), Vector3(0, 0.60, -0.06), 0.02, 0.022, noir)
	# colonne et commodos
	f.tube(Vector3(0.36, 0.84, 0.66), Vector3(0.36, 0.90, 0.46), 0.05, 0.045, noir)
	for s: float in [-1.0, 1.0]: f.tube(Vector3(0.36 + s * 0.05, 0.895, 0.50), Vector3(0.36 + s * 0.20, 0.915, 0.49), 0.011, 0.014, noir)
	# plancher et tablier
	f.boite(Vector3(0, 0.25, -0.2), Vector3(1.5, 0.06, 2.3), 0.02, _c("3b3733"))
	f.boite(Vector3(0, 0.50, 0.96), Vector3(1.46, 0.60, 0.08), 0.03, noir)
	# portes : appui, accoudoir, poignee, manivelle
	for s: float in [-1.0, 1.0]:
		f.boite(Vector3(s * 0.76, 0.66 if not ouverte else 0.60, -0.10), Vector3(0.09, 0.62 if not ouverte else 0.42, 2.1), 0.045, gar)
		f.boite(Vector3(s * 0.745, 0.945 if not ouverte else 0.80, -0.10), Vector3(0.10, 0.055, 2.1), 0.026, car)
		f.boite(Vector3(s * 0.70, 0.72, 0.02), Vector3(0.09, 0.05, 0.44), 0.025, gar.darkened(0.2))
		f.boite(Vector3(s * 0.708, 0.83, 0.30), Vector3(0.03, 0.03, 0.12), 0.014, met)
		if ep < 4: f.tube(Vector3(s * 0.70, 0.60, 0.30), Vector3(s * 0.67, 0.60, 0.30), 0.02, 0.02, met); f.tube(Vector3(s * 0.67, 0.60, 0.30), Vector3(s * 0.67, 0.68, 0.33), 0.010, 0.010, met)
		if ouverte: continue
		# montants du pare-brise, milieu et arriere
		f.tube(Vector3(s * 0.73, 0.93, 0.98), Vector3(s * 0.57, 1.40, 0.36), 0.042, 0.042, car)
		f.boite(Vector3(s * 0.67, 1.17, -0.42), Vector3(0.07, 0.50, 0.11), 0.032, _c(E[5]), Basis(Vector3.BACK, s * 0.26))
		f.tube(Vector3(s * 0.72, 0.93, -1.42), Vector3(s * 0.56, 1.38, -1.02), 0.062, 0.055, car)
		# longeron du toit et poignee de maintien
		f.tube(Vector3(s * 0.575, 1.40, 0.36), Vector3(s * 0.565, 1.405, -1.05), 0.045, 0.045, _c(E[5]))
		f.tube(Vector3(s * 0.55, 1.33, -0.12), Vector3(s * 0.55, 1.33, 0.04), 0.012, 0.012, gar)
	# retroviseurs exterieurs
	for s: float in [-1.0, 1.0]:
		# tournes vers le conducteur, la glace bien au milieu de sa coque
		var bm := Basis(Vector3.UP, s * 0.42)
		var om := Vector3(s * 0.90, 1.0, 0.62)
		f.boite(om, Vector3(0.196, 0.150, 0.09), 0.032, car if ep > 1 else met, bm)
		f.boite(om + bm * Vector3(0, 0, -0.045), Vector3(0.150, 0.104, 0.008), 0.004, noir, bm)
		f.boite(om + bm * Vector3(0, 0, -0.047), Vector3(0.138, 0.092, 0.008), 0.004, _c("a9cfdc"), bm)
	if not ouverte:
		f.boite(Vector3(0, 1.435, -0.34), Vector3(1.18, 0.05, 1.46), 0.024, _c(E[5]))
		f.tube(Vector3(-0.57, 1.405, 0.37), Vector3(0.57, 1.405, 0.37), 0.04, 0.04, car)
		for s: float in [-1.0, 1.0]: f.boite(Vector3(s * 0.30, 1.385, 0.28), Vector3(0.42, 0.03, 0.16), 0.014, _c(E[5]).darkened(0.08), Basis(Vector3.RIGHT, 0.35))
		# retroviseur du milieu
		var bc := Basis(Vector3.UP, -0.40)
		var oc := Vector3(0.165, 1.215, 0.30)
		f.tube(Vector3(0.15, 1.39, 0.34), oc + Vector3(0, 0.02, 0.01), 0.012, 0.012, noir)
		f.boite(oc, Vector3(0.25, 0.080, 0.036), 0.016, noir, bc)
		# lunette arriere
		f.boite(Vector3(0, 0.90, -1.42), Vector3(1.40, 0.08, 0.42), 0.035, gar.darkened(0.1))
		f.tube(Vector3(-0.56, 1.385, -1.05), Vector3(0.56, 1.385, -1.05), 0.045, 0.045, car)
	# sieges avant et banquette
	for s: float in [-1.0, 1.0]:
		f.boite(Vector3(s * 0.36, 0.46, -0.32), Vector3(0.50, 0.17, 0.52), 0.08, sie)
		f.boite(Vector3(s * 0.36, 0.76, -0.62), Vector3(0.48, 0.62, 0.17), 0.08, sie, Basis(Vector3.RIGHT, -0.20))
		if ep >= 3: f.boite(Vector3(s * 0.36, 1.15, -0.70), Vector3(0.26, 0.15, 0.10), 0.05, sie.darkened(0.12), Basis(Vector3.RIGHT, -0.20))
		for q: float in [-0.13, 0.0, 0.13]: f.boite(Vector3(s * 0.36 + q, 0.76, -0.530), Vector3(0.012, 0.50, 0.012), 0.006, sie.darkened(0.25), Basis(Vector3.RIGHT, -0.20))
	f.boite(Vector3(0, 0.46, -1.05), Vector3(1.26, 0.18, 0.48), 0.08, sie)
	f.boite(Vector3(0, 0.74, -1.30), Vector3(1.26, 0.54, 0.17), 0.08, sie, Basis(Vector3.RIGHT, -0.22))
	# capot devant, bombe, avec une nervure
	f.boite(Vector3(0, 0.80, 1.44), Vector3(1.40, 0.20, 1.02), 0.09, car, Basis(Vector3.RIGHT, 0.055))
	f.boite(Vector3(0, 0.90, 1.42), Vector3(0.50, 0.05, 0.92), 0.024, car.lightened(0.06), Basis(Vector3.RIGHT, 0.055))
	f.boite(Vector3(0, 0.90, 1.00), Vector3(1.36, 0.05, 0.12), 0.024, noir)
	for s: float in [-1.0, 1.0]: f.boite(Vector3(s * 0.70, 0.76, 1.40), Vector3(0.16, 0.22, 1.0), 0.08, car)
	# compteurs
	var ba := Basis(Vector3.RIGHT, 0.22)
	for q in [[0.44, 0.066], [0.285, 0.052]]:
		f.disque(Vector3(q[0], 0.975, 0.553), q[1] + 0.010, met, ba)
		f.disque(Vector3(q[0], 0.975, 0.549), q[1], noir if ep >= 3 else creme, ba)
		for i in 11:
			var u := PI * 1.2 - PI * 1.4 * i / 10.0
			var e := Vector3(cos(u), sin(u), 0)
			f.boite(Vector3(q[0], 0.975, 0.5465) + ba * (e * q[1] * 0.82), Vector3(q[1] * 0.17, 0.0036, 0.001), 0.0004, creme if ep >= 3 else noir, ba * Basis(Vector3.BACK, u))
	add_child(f.fini(mat))
	# aiguilles
	for q in [[0.44, 0.066, "e8703a"], [0.285, 0.052, "e2b04a"]]:
		var g := Forme.new()
		g.boite(Vector3(q[1] * 0.36, 0, 0), Vector3(q[1] * 0.92, 0.006, 0.002), 0.001, _c(q[2]))
		g.disque(Vector3(0, 0, -0.002), 0.009, _c(q[2]))
		var p := Node3D.new()
		p.transform = Transform3D(ba, Vector3(q[0], 0.975, 0.543))
		var m := g.fini(mat)
		p.add_child(m)
		add_child(p)
		if aig_v == null: aig_v = m
		else: aig_e = m
	# volant penche
	volant = Node3D.new()
	var pied := Node3D.new()
	pied.transform = Transform3D(Basis(Vector3.RIGHT, 0.42), Vector3(0.36, 0.915, 0.43))
	add_child(pied)
	pied.add_child(volant)
	var w := Forme.new()
	var R := 0.215 if ep == 0 else 0.20 if ep < 3 else 0.185
	w.anneau(R, 0.012 if ep in [1, 2] else 0.017, vol, met if ep < 3 else _c("e8703a"))
	for a: float in ([0.0, PI, -PI / 2.0] if ep >= 3 else [PI / 2.0, PI * 7.0 / 6.0, -PI / 6.0]): w.tube(Vector3(0, 0, 0.012), Vector3(cos(a) * R * 0.97, sin(a) * R * 0.97, 0), 0.016, 0.011, met if ep < 3 else vol)
	w.boite(Vector3(0, 0, 0.0), Vector3(0.115, 0.085, 0.045) if ep >= 3 else Vector3(0.07, 0.07, 0.04), 0.022, vol.lightened(0.04))
	w.disque(Vector3(0, 0, -0.024), 0.017, met)
	volant.add_child(w.fini(mat))
	# mains et manches
	for s: float in [1.0, -1.0]:
		var h := Forme.new()
		var peau := _c("f0c9a0")
		h.boite(Vector3.ZERO, Vector3(0.062, 0.085, 0.060), 0.026, peau)
		for i in 4: h.tube(Vector3(-s * 0.012, 0.030 - i * 0.020, -0.018), Vector3(-s * 0.012, 0.030 - i * 0.020, 0.030), 0.0125, 0.0115, peau.darkened(0.03 * (i % 2)))
		h.tube(Vector3(-s * 0.026, 0.028, -0.016), Vector3(-s * 0.040, 0.052, 0.004), 0.013, 0.011, peau)
		var m := h.fini(mat)
		add_child(m)
		mains.append([m, s, R])
		var b := Forme.new()
		b.tube(Vector3(0, 0, 0), Vector3(0, 0, 1), 0.040, 0.062, _c("2f5d8c"))
		b.tube(Vector3(0, 0, -0.012), Vector3(0, 0, 0.03), 0.034, 0.043, creme)
		var n := b.fini(mat)
		add_child(n)
		bras.append(n)
	# essuie-glaces
	if not ouverte:
		for x: float in [0.42, -0.24]:
			var g := Forme.new()
			g.tube(Vector3.ZERO, Vector3(-0.30, 0, 0), 0.007, 0.005, noir)
			g.boite(Vector3(-0.27, 0.012, 0), Vector3(0.42, 0.010, 0.012), 0.004, noir)
			var p := Node3D.new()
			p.transform = Transform3D(Basis(Vector3.RIGHT, -0.93), Vector3(x, 0.945, 0.985))
			var m := g.fini(mat)
			p.add_child(m)
			add_child(p)
			essuie.append(m)

func regarder(d: Vector2) -> void:
	lacet = clampf(lacet + d.x * 0.005, -3.0, 3.0)
	tangage = clampf(tangage + d.y * 0.004, -0.75, 0.7)
func droit() -> void: lacet = 0.0; tangage = 0.0; zoom = 0.0; penche = Vector2.ZERO
## deux doigts : zoomer jusqu'a la plaque du feu rouge, se pencher vers la vitre ou au-dessus du capot
var zoom := 0.0
var penche := Vector2.ZERO
var p_doux := Vector2.ZERO
func zoomer(d: float) -> void: zoom = clampf(zoom + d, -6.0, 30.0)
func pencher(d: Vector2) -> void: penche = Vector2(clampf(penche.x - d.x * 0.0016, -0.20, 0.20), clampf(penche.y + d.y * 0.0012, -0.10, 0.12))

var l_doux := 0.0
var t_doux := 0.0
func avancer(dt: float) -> void:
	t += dt
	var v: float = auto.vitesse()
	# le volant fait un tour et quart d'une butee a l'autre
	var a: float = clampf(auto.volant, -1, 1) * 2.1
	volant.rotation.z = a
	for q in mains:
		# la main suit la jante, puis glisse pour ne jamais croiser les bras
		var g := clampf(a, -1.35, 1.35)
		var u: float = (0.32 if q[1] > 0 else PI - 0.32) + g
		var p: Transform3D = (volant.get_parent() as Node3D).transform
		var o := p * Vector3(cos(u) * q[2], sin(u) * q[2], -0.004)
		q[0].transform = Transform3D(p.basis * Basis(Vector3.BACK, u if q[1] > 0 else u - PI), o)
		var e := Vector3(0.36 + q[1] * 0.27, 0.74, 0.02)
		var i := mains.find(q)
		var d := e - o
		var z := d.normalized(); var x := Vector3.UP.cross(z).normalized()
		bras[i].transform = Transform3D(Basis(x, z.cross(x), z * d.length()), o + z * 0.035)
	aig_v.rotation.z = -PI * 0.2 + PI * 1.4 * clampf(absf(v) * 3.6 / 200.0, 0.0, 1.0)
	aig_e.rotation.z = -PI * 0.2 + PI * 1.4 * clampf(0.12 + auto.gaz * 0.45 + fmod(absf(v) * 3.6, 38.0) / 38.0 * 0.35, 0.0, 1.0)
	Cabine.eclairer(lampes, jeu.temps.nuit, 0.6)
	var pluie: bool = jeu.temps.has_method("pleut") and jeu.temps.pleut()
	for m in essuie: m.rotation.z = (-0.5 + 0.5 * cos(t * 4.2)) * 1.9 if pluie else lerpf(m.rotation.z, 0.0, minf(1.0, dt * 4.0))
	# la tete tourne vers le virage, avance au freinage et bouge un peu sur la route
	var tourne: bool = jeu.partie.reglage("tete", true)
	var ac := clampf((v - v_avant) / maxf(dt, 0.001), -12.0, 8.0)
	v_avant = v
	var vise := Vector3(-auto.volant * 0.03, sin(t * 9.0) * 0.0022 * minf(1.0, absf(v) / 12.0), -ac * 0.006) if tourne else Vector3.ZERO
	tete = tete.lerp(vise, 1.0 - exp(-5.0 * dt))
	l_doux = lerp_angle(l_doux, lacet - (auto.volant * 0.22 * minf(1.0, absf(v) / 6.0) if tourne and absf(lacet) < 0.3 else 0.0), 1.0 - exp(-9.0 * dt))
	t_doux = lerpf(t_doux, tangage, 1.0 - exp(-10.0 * dt))
	p_doux = p_doux.lerp(penche, 1.0 - exp(-8.0 * dt))

func camera() -> Transform3D:
	return auto.global_transform * Transform3D(Basis(Vector3.UP, PI + l_doux) * Basis(Vector3.RIGHT, -0.07 + t_doux), OEIL + tete + Vector3(p_doux.x, p_doux.y, absf(p_doux.x) * 0.25))
