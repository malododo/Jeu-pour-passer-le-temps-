extends Node3D
## Vehicules qui circulent sur les vraies routes, autour de l'endroit regarde.
const NB := 70
const COUL := [Color("f2efe6"), Color("b8bcc0"), Color("2f4a6d"), Color("a8362c"), Color("3d4247"), Color("e8e2d2"), Color("4f7358"), Color("8a9299"), Color("d9a441"), Color("6d8fb0")]
var traits := []
var grille := {}
var v := []
var mm: MultiMesh
var ombres := []
var noeuds := PackedFloat32Array()
var rues_du := []
var croix := []
var rangs := []
var pris := {}            # carrefour -> autos qui y passent
var hasard := RandomNumberGenerator.new()
var tampon := PackedFloat32Array()
var voie := 1.8
var mail: MultiMeshInstance3D

func _ready() -> void:
	hasard.seed = 7
	var b := FileAccess.get_file_as_bytes("res://donnees/trafic.bin")
	var n := b.decode_s32(0)
	var p := 4
	for i in n:
		var m := b.decode_s32(p); var rg := b.decode_s32(p + 4)
		var a := b.slice(p + 8, p + 8 + m * 12).to_vector3_array()
		p += 8 + m * 12
		traits.append(a)
		for k in range(2, m - 2, 8):
			var c := Vector2i(int(a[k].x) >> 9, int(a[k].z) >> 9)
			if not grille.has(c): grille[c] = PackedInt32Array()
			grille[c].append(i * 4096 + k if k < 4096 else i * 4096)
	# carrefours : [centre, etendue] puis, pour chaque rue, [entree, sortie, carrefour]
	var oc := FileAccess.get_file_as_bytes("res://donnees/croix.bin")
	var nn := oc.decode_s32(0)
	noeuds = oc.slice(4, 4 + nn * 16).to_float32_array()
	rues_du.resize(nn)
	for i in nn: rues_du[i] = PackedInt32Array()
	p = 4 + nn * 16
	for i in n:
		var m := oc.decode_s32(p)
		rangs.append(oc.decode_s32(p + 4))
		var a := oc.slice(p + 8, p + 8 + m * 12).to_int32_array()
		p += 8 + m * 12
		croix.append(a)
		for k in range(0, a.size(), 3): rues_du[a[k + 2]].append_array(PackedInt32Array([i, a[k], a[k + 1]]))
	mm = MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_colors = true
	mm.mesh = _jouet()
	mm.instance_count = NB
	var mi := MultiMeshInstance3D.new()
	mi.multimesh = mm
	mi.custom_aabb = AABB(Vector3(-1e5, -1e3, -1e5), Vector3(2e5, 2e3, 2e5))
	add_child(mi)
	mail = mi
	# une ombre douce colle chaque auto a la route, meme quand le soleil est voile
	ombre_m = MultiMesh.new()
	ombre_m.transform_format = MultiMesh.TRANSFORM_3D
	ombre_m.use_colors = true
	ombre_m.mesh = tache(2.5, 5.2)
	ombre_m.instance_count = NB
	var mo := MultiMeshInstance3D.new()
	mo.multimesh = ombre_m
	mo.custom_aabb = mi.custom_aabb
	mo.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(mo)
	lueur_m = lueur(self, 1.0)
	lueur_m.instance_count = NB
	tampon.resize(NB * 16)
	for i in NB: v.append({"t": -1, "s": 0.0, "d": 1, "v": 12.0, "p": Vector3.ZERO, "a": Vector3.FORWARD, "cb": [], "no": -1, "att": 0.0, "suite": [], "voulu": 12.0, "ap": 1.0, "part": false, "c": COUL[i % COUL.size()].srgb_to_linear()})
	for i in 10:
		var c := AnimatableBody3D.new()
		c.sync_to_physics = false
		var f := CollisionShape3D.new()
		var x := BoxShape3D.new()
		x.size = Vector3(1.7, 1.4, 4.0)
		f.shape = x
		f.position.y = 0.75
		c.add_child(f)
		c.position.y = -500
		add_child(c)
		ombres.append(c)

## le parc change avec les annees : caleches et de Dion en 1900, 2 CV en 1950, 205 en 1990
var li: Node3D
var annee := -1
var parc := []             # [multimesh pres, multimesh loin, tampon pres, tampon loin]
var genre := PackedInt32Array()
var place_ := PackedInt32Array()
const TYPES := 9
func _choisir(an: int) -> void:
	var L := []
	var util_: Array = li.sim.get("garage", []).filter(func(q): return int(q.util) > 0).map(func(q): return q.id)
	for q in li.sim.autos:
		if an < q[1] or an > q[2]: continue
		var w: float = q[4] * minf(1.0, 0.25 + (an - q[1]) * 0.14) * minf(1.0, 0.15 + (q[2] - an) * 0.09)
		if q[5] and q[4] > 0.5: w *= 3.2 if an < 1912 else 0.9 if an < 1925 else 0.2
		if q[0] in util_: w *= 0.35
		if w > 0.02: L.append([w * hasard.randf_range(0.5, 1.5), q[0], w])
	L.sort_custom(func(a, b): return a[0] > b[0])
	# deux utilitaires au plus sur neuf modeles : dans la rue, on croise surtout des autos
	var nu := 0; var L2 := []
	for q in L:
		if q[1] in util_:
			if nu >= 2: continue
			nu += 1
		L2.append(q)
	L = L2.slice(0, TYPES)
	if L.is_empty(): return
	li.jeu.monde.garer(L.map(func(q): return q[1]).filter(func(q): return li.sim.formes["a_" + q][0][8] < 2.65 and li.sim.formes["a_" + q][0][8] > 1.2))
	while parc.size() < L.size():
		var e := []
		for d in 2:
			var m := MultiMesh.new()
			m.transform_format = MultiMesh.TRANSFORM_3D
			m.use_custom_data = true
			m.instance_count = NB
			m.visible_instance_count = 0
			var i := MultiMeshInstance3D.new()
			i.multimesh = m
			i.material_override = li.jeu.monde.mat_modele
			i.custom_aabb = AABB(Vector3(-1e5, -1e3, -1e5), Vector3(2e5, 2e3, 2e5))
			add_child(i)
			e.append(m)
			e.append(i)
		for d in 2:
			var t := PackedFloat32Array(); t.resize(NB * 16)
			e.append(t)
		parc.append(e)
	var tot := 0.0
	for k in L.size():
		RenderingServer.multimesh_set_mesh(parc[k][0].get_rid(), li._forme("a_" + L[k][1], 0))
		RenderingServer.multimesh_set_mesh(parc[k][2].get_rid(), li._forme("a_" + L[k][1], 1))
		tot += L[k][2]
	genre.resize(NB)
	for i in NB:
		var x := hasard.randf() * tot
		var k := 0
		while k < L.size() - 1 and x > L[k][2]:
			x -= L[k][2]
			k += 1
		genre[i] = k
	mail.visible = false

var ombre_m: MultiMesh
static var tache_mat: ShaderMaterial
## un rond sombre aux bords fondus, large de l et long de lo
static func tache(l: float, lo: float) -> Mesh:
	if tache_mat == null:
		tache_mat = ShaderMaterial.new()
		tache_mat.shader = load("res://tache.gdshader")
		tache_mat.render_priority = -1
	var m := PlaneMesh.new()
	m.size = Vector2(l, lo)
	m.center_offset = Vector3(0, 0.07, 0)
	m.material = tache_mat
	return m

## la lumiere des phares, posee devant le vehicule ; sens dit ou est l'avant de la forme
static func lueur(parent: Node3D, sens: float) -> MultiMesh:
	var m := PlaneMesh.new()
	m.size = Vector2(4.4, 11.0)
	m.center_offset = Vector3(0, 0.09, sens * 7.2)
	var ma := ShaderMaterial.new()
	ma.shader = load("res://lueur.gdshader")
	ma.set_shader_parameter("sens", sens)
	m.material = ma
	var mm_ := MultiMesh.new()
	mm_.transform_format = MultiMesh.TRANSFORM_3D
	mm_.use_colors = sens > 0.0
	mm_.mesh = m
	var i := MultiMeshInstance3D.new()
	i.multimesh = mm_
	i.custom_aabb = AABB(Vector3(-1e5, -1e3, -1e5), Vector3(2e5, 2e3, 2e5))
	i.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	parent.add_child(i)
	return mm_
var lueur_m: MultiMesh
func _dessiner_autos(c: Vector3, dist: float) -> void:
	if li == null or not li.sim.has("autos"):
		mm.buffer = tampon
		return
	var pa: Node = li.pa
	var an: int = pa.an() if pa.en_jeu else 1995
	if annee < 0 or absi(an - annee) >= 3:
		annee = an
		_choisir(an)
	if parc.is_empty():
		mm.buffer = tampon
		return
	var o := dist < 140.0
	var oeil: Vector3 = li.jeu.cam.global_position      # la finesse se juge depuis l'oeil, pas depuis le point vise
	var n := PackedInt32Array(); n.resize(parc.size() * 2)
	for i in NB:
		if v[i].t < 0: continue
		var g := genre[i]
		if g >= parc.size(): continue
		var pr := 0 if o and v[i].p.distance_to(oeil) < 70.0 else 1
		var e: Array = parc[g]
		var s := i * 16
		var d := n[g * 2 + pr] * 16
		n[g * 2 + pr] += 1
		var t: PackedFloat32Array = e[4 + pr]
		for w in 3:
			var b := s + w * 4; var a := d + w * 4
			t[a] = tampon[b + 2]; t[a + 1] = tampon[b + 1]; t[a + 2] = -tampon[b]; t[a + 3] = tampon[b + 3]
		t[d + 12] = tampon[s + 12]; t[d + 13] = tampon[s + 13]; t[d + 14] = tampon[s + 14]; t[d + 15] = 1.0
		e[4 + pr] = t
	for g in parc.size():
		for d in 2:
			var m: MultiMesh = parc[g][d * 2]
			if n[g * 2 + d]: m.buffer = parc[g][4 + d]
			m.visible_instance_count = n[g * 2 + d]
			parc[g][d * 2 + 1].cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if o else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF

func _bloc(st: SurfaceTool, c: Vector3, t: Vector3, r: float, coul: Color) -> void:
	# boite aux coins arrondis
	var s := SphereMesh.new()
	s.radius = 1; s.height = 2; s.radial_segments = 8; s.rings = 3
	var a := s.get_mesh_arrays()
	for k in a[Mesh.ARRAY_INDEX]:
		var n: Vector3 = a[Mesh.ARRAY_VERTEX][k]
		st.set_normal(n)
		st.set_color(coul)
		st.add_vertex(c + n * r + Vector3(signf(roundf(n.x * 50)) * (t.x / 2 - r), signf(roundf(n.y * 50)) * (t.y / 2 - r), signf(roundf(n.z * 50)) * (t.z / 2 - r)))

func _jouet() -> Mesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	_bloc(st, Vector3(0, 0.62, 0), Vector3(1.7, 0.7, 3.9), 0.28, Color(1, 1, 1))
	_bloc(st, Vector3(0, 1.12, -0.2), Vector3(1.42, 0.62, 2.0), 0.26, Color(0.16, 0.22, 0.28))
	_bloc(st, Vector3(0, 1.36, -0.2), Vector3(1.3, 0.16, 1.55), 0.08, Color(1, 1, 1))
	for x in [-0.72, 0.72]:
		for z in [-1.2, 1.2]: _bloc(st, Vector3(x, 0.32, z), Vector3(0.26, 0.64, 0.64), 0.125, Color(0.09, 0.09, 0.1))
	st.index()
	var m := st.commit()
	m.surface_set_material(0, get_parent().monde.mat_arbre)
	return m

func depart(c: Vector3) -> Array:
	# la grande rue la plus proche, cherchee de carre en carre
	var best := 1e9; var r := []
	var g := Vector2i(int(c.x) >> 9, int(c.z) >> 9)
	for an in 12:
		if best < (an - 1) * 512.0: break
		for a in range(-an, an + 1):
			for b in range(-an, an + 1):
				if maxi(absi(a), absi(b)) != an: continue
				for x in grille.get(g + Vector2i(a, b), PackedInt32Array()):
					var t: PackedVector3Array = traits[x >> 12]
					if t.size() < 26: continue      # une petite rue de village suffit pour partir
					var k := clampi(x & 4095, 7, t.size() - 15)
					var d: float = Vector2(t[k].x - c.x, t[k].z - c.z).length()
					if d < best:
						best = d
						r = [t, k]
	if r.is_empty(): return r
	var a: PackedVector3Array = r[0]
	var m: int = r[1]
	for k in range(maxi(7, m - 8), mini(a.size() - 14, m + 9)):
		var d: float = Vector2(a[k].x - c.x, a[k].z - c.z).length()
		if d < best:
			best = d
			m = k
	var di: Vector3 = (a[m + 1] - a[m]).normalized()
	return [a[m] + Vector3(-di.z, 0, di.x) * voie, di, a, m]

## fait de la place autour du joueur avant de le poser
func degager(p: Vector3) -> void:
	for q in v:
		if q.t >= 0 and q.p.distance_to(p) < 45.0: _retirer(v.find(q))
	for o in ombres: o.position = Vector3(0, -500, 0)

## place l'auto sur sa voie, a droite de la chaussee
func _voie(t: int, k: float, d: int, l: float) -> Array:
	var a: PackedVector3Array = traits[t]
	var n := clampi(int(k), 0, a.size() - 2)
	var u := (a[n + 1] - a[n])
	# la direction tourne doucement d'un point au suivant
	var u2 := (a[mini(n + 2, a.size() - 1)] - a[mini(n + 1, a.size() - 2)])
	var f := clampf(k - n, 0.0, 1.0)
	var di := (u.normalized().lerp(u2.normalized() if u2.length() > 0.01 else u.normalized(), f)).normalized() * d
	return [a[n] + u * f + Vector3(-di.z, 0, di.x).normalized() * l, di]

## le prochain carrefour devant l'auto : [points a parcourir avant d'y entrer, point de sortie, carrefour]
func _devant(q: Dictionary) -> Array:
	var c: PackedInt32Array = croix[q.t]
	if q.d > 0:
		for k in range(0, c.size(), 3):
			if c[k + 1] > q.s: return [c[k] - q.s, c[k + 1], c[k + 2]]
	else:
		for k in range(c.size() - 3, -1, -3):
			if c[k] < q.s: return [q.s - c[k + 1], c[k], c[k + 2]]
	return []

## ou aller au carrefour : tout droit, ou une autre rue
func _choix(q: Dictionary, no: int, so: int) -> Array:
	var L := []
	var r: PackedInt32Array = rues_du[no]
	var a: PackedVector3Array = traits[q.t]
	for k in range(0, r.size(), 3):
		for d in [1, -1]:
			var k0: int = r[k + 2] + 2 if d > 0 else r[k + 1] - 2
			if k0 < 3 or k0 > traits[r[k]].size() - 4: continue
			# jamais de demi-tour au milieu d'un carrefour
			var v := _voie(r[k], k0, d, 0.0)
			if v[1].dot(q.a) < -0.75: continue
			var droit: bool = r[k] == q.t and d == q.d
			L.append([r[k], k0, d, 3.0 if droit else 1.0])
	if L.is_empty(): return []
	var tot := 0.0
	for e in L: tot += e[3]
	var x := hasard.randf() * tot
	for e in L:
		x -= e[3]
		if x <= 0.0: return e
	return L[-1]

## les ronds-points : l'entree et la sortie du carrefour s'ecartent, et chaque auto fait le tour de l'ilot
var tours := {}            # carrefour -> rond-point ouvert
var croix0 := []
var rues0 := []
var cases_no := {}
func ronds_points(L: Array) -> void:
	if croix0.is_empty(): croix0 = croix.duplicate(); rues0 = rues_du.duplicate()
	croix = croix0.duplicate(); rues_du = rues0.duplicate()
	tours.clear()
	for i in v.size(): _retirer(i)
	for q in L:
		if not q.get("la", false): continue
		if q.no == -1:
			q.no = -2; var bd := 14.0
			if cases_no.is_empty():      # quinze mille carrefours : on ne cherche que dans la case d'a cote
				for i in noeuds.size() / 4:
					var ca := Vector2i(int(noeuds[i * 4]) >> 5, int(noeuds[i * 4 + 2]) >> 5)
					if not cases_no.has(ca): cases_no[ca] = PackedInt32Array()
					cases_no[ca].append(i)
			var pr_ := []
			for a in [-1, 0, 1]: for b in [-1, 0, 1]: pr_.append_array(cases_no.get(Vector2i((int(q.c.x) >> 5) + a, (int(q.c.z) >> 5) + b), PackedInt32Array()))
			for i in pr_:
				var d := Vector2(noeuds[i * 4] - q.c.x, noeuds[i * 4 + 2] - q.c.z).length()
				if d < bd: bd = d; q.no = i
		if q.no < 0: continue
		var r: PackedInt32Array = rues_du[q.no].duplicate()
		for k in range(0, r.size(), 3):
			var a: PackedVector3Array = traits[r[k]]; var c: PackedInt32Array = croix[r[k]].duplicate()
			var e: int = r[k + 1]; var s: int = r[k + 2]
			var e2 := e; var s2 := s
			while e2 > 1 and Vector2(a[e2].x - q.c.x, a[e2].z - q.c.z).length() < 20.0: e2 -= 1
			while s2 < a.size() - 2 and Vector2(a[s2].x - q.c.x, a[s2].z - q.c.z).length() < 20.0: s2 += 1
			for z in range(0, c.size(), 3):
				if c[z] == e and c[z + 1] == s and c[z + 2] == q.no:
					# jamais par-dessus le carrefour voisin
					if z >= 3: e2 = maxi(e2, mini(e, c[z - 2] + 1))
					if z + 3 < c.size(): s2 = mini(s2, maxi(s, c[z + 3] - 1))
					c[z] = e2; c[z + 1] = s2
			croix[r[k]] = c; r[k + 1] = e2; r[k + 2] = s2
		rues_du[q.no] = r
		tours[q.no] = q
func _tour(q: Dictionary, p1: Vector3, no: int) -> Array:
	var P := preload("res://reseau.gd").tour_rond(tours[no], q.p, p1)
	var cu := PackedFloat32Array([0.0])
	for i in range(1, P.size()): cu.append(cu[i - 1] + P[i].distance_to(P[i - 1]))
	return [q.p, q.a, p1, p1, maxf(1.0, cu[cu.size() - 1]), 0.0, P, cu]

func _courbe(p0: Vector3, d0: Vector3, p1: Vector3, d1: Vector3) -> Array:
	var l := p0.distance_to(p1)
	var e := maxf(l * 0.42, 2.2 if d0.dot(d1) > -0.5 else 5.0)
	return [p0, p0 + d0 * e, p1 - d1 * e, p1, maxf(1.0, l * (1.0 + 0.28 * (1.0 - d0.dot(d1)) * 0.5)), 0.0]

func _liberer(i: int) -> void:
	var q: Dictionary = v[i]
	if q.no >= 0 and pris.has(q.no):
		pris[q.no].erase(i)
		if pris[q.no].is_empty(): pris.erase(q.no)
	q.no = -1

func _retirer(i: int) -> void:
	_liberer(i)
	v[i].t = -1
	v[i].cb = []
	v[i].suite = []

## au volant, une auto n'apparait et ne disparait jamais sous les yeux du joueur
func _vue(p: Vector3, jo) -> bool:
	if jo == null: return false
	var cam := get_viewport().get_camera_3d()
	return cam != null and p.distance_to(cam.global_position) < 175.0 and cam.is_position_in_frustum(p)

## une place dans la rue que l'on regarde : sinon les autos se perdent dans tout le quartier et la rue reste vide
func _devant_soi(jo) -> int:
	var cam := get_viewport().get_camera_3d()
	if cam == null: return -1
	var f := -cam.global_basis.z; f.y = 0.0
	if f.length() < 0.35: return -1
	f = f.normalized()
	var b := cam.global_position + f * (hasard.randf_range(176.0, 250.0) if jo else hasard.randf_range(12.0, 165.0)) + Vector3(-f.z, 0, f.x) * hasard.randf_range(-22.0, 22.0)
	var best := 900.0; var r := -1
	for e in grille.get(Vector2i(int(b.x) >> 9, int(b.z) >> 9), PackedInt32Array()):
		var p: Vector3 = traits[e >> 12][e & 4095]
		var d := (p.x - b.x) * (p.x - b.x) + (p.z - b.z) * (p.z - b.z)
		if d < best: best = d; r = e
	return r

func _placer(i: int, c: Vector3, ray: float, ech: float, jo) -> void:
	var g := Vector2i(int(c.x + hasard.randf_range(-ray, ray)) >> 9, int(c.z + hasard.randf_range(-ray, ray)) >> 9)
	var x := _devant_soi(jo) if ech < 1.3 and hasard.randf() < 0.6 else -1
	if x < 0:
		if not grille.has(g): return
		var L: PackedInt32Array = grille[g]
		x = L[hasard.randi() % L.size()]
		if rangs[x >> 12] >= 3 and hasard.randf() < 0.45: return      # plus de monde sur les grandes rues
	var q: Dictionary = v[i]
	var t := x >> 12
	var s := float(clampi((x & 4095) + hasard.randi_range(-4, 4), 3, maxi(3, traits[t].size() - 5)))
	var cr: PackedInt32Array = croix[t]
	for k in range(0, cr.size(), 3):
		if s > cr[k] - 1.8 and s < cr[k + 1] + 1.8: return      # a dix metres d'un carrefour : dans un quartier serre, il n'y a pas plus de place
	var d := 1 if hasard.randf() < 0.5 else -1
	var pl := _voie(t, s, d, voie * minf(ech, 2.0))
	if li and li.rail.ga.ici(pl[0].x, pl[0].z, 10.0).size(): return
	for o in v:
		if o.t >= 0 and o.p.distance_to(pl[0]) < 14.0 * ech: return
	if jo and (pl[0].distance_to(jo.global_position) < 60.0 or _vue(pl[0], jo)): return
	q.t = t; q.s = s; q.d = d; q.p = pl[0]; q.a = pl[1]
	q.voulu = hasard.randf_range(9, 14)
	q.v = q.voulu * 0.7
	q.cb = []; q.suite = []; q.no = -1; q.att = 0.0
	q.ap = 0.02; q.part = false

func densite() -> int:
	var je = get_parent()
	if force_nb >= 0: return force_nb
	if je.li.fet and je.li.fet.ferme(je.cible if je.mode == "carte" else je.cam.global_position): return 0
	if not je.partie.en_jeu or not je.partie.reglage("jour", true): return NB
	var h: float = je.temps.heure * 24.0
	# peu d'autos avant 1920, beaucoup apres 1970
	var y: float = je.partie.an(); var nb := NB * (0.40 if y < 1920.0 else 0.40 + (y - 1920.0) * 0.012 if y < 1970.0 else 1.0)
	return roundi(nb) if je.li.ges.pointe() or je.li.nou.nationale() else roundi(nb * 0.3) if h < 5.5 or h > 22.0 else roundi(nb * 0.7)
var force_nb := -1

func suivre(c: Vector3, dist: float, dt: float) -> void:
	visible = dist < 4200
	if not visible: return
	dt = minf(dt, 0.05)
	var ray := clampf(dist * 1.3, 240.0 if get_parent().auto else 185.0, 4600.0)
	var ech := clampf(dist / 420.0, 1.0, 6.5)
	var jo: VehicleBody3D = get_parent().auto
	mail.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if dist < 140 else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	var pres := []
	var essais := 0
	# beaucoup d'autos aux heures de pointe, presque rien la nuit
	var nb := densite()
	# les autos rangees par rue et par sens : chacune connait celle qui la precede
	var files := {}
	for i in NB:
		var q: Dictionary = v[i]
		if q.t >= 0 and Vector2(q.p.x - c.x, q.p.z - c.z).length() > ray * 1.25: _retirer(i)
		# une rue coupee par une gare : l'auto s'efface avant la barriere
		if q.t >= 0 and not q.part and li and Engine.get_process_frames() % 6 == i % 6 and li.rail.ga.ici(q.p.x + q.a.x * 7.0, q.p.z + q.a.z * 7.0, 2.0).size(): q.part = true
		# elles arrivent et repartent en douceur, jamais d'un coup
		if q.t >= 0 and i >= nb and not q.part and hasard.randf() < dt * 0.5 and not _vue(q.p, jo): q.part = true
		if q.t >= 0:
			q.ap = minf(1.0, q.ap + dt * 2.5) if not q.part else q.ap - dt * 2.5
			if q.ap <= 0.0: _retirer(i)
		if q.t < 0 and essais < 6 and i < nb:
			essais += 1
			_placer(i, c, ray, ech, jo)
		if q.t < 0: continue
		var cl: int = q.t * 2 + (1 if q.d > 0 else 0)
		if not files.has(cl): files[cl] = []
		files[cl].append([q.s * q.d, i])
	for cl in files: files[cl].sort()
	for i in NB:
		var q: Dictionary = v[i]
		var k := i * 16
		if q.t < 0:
			for e in 12: tampon[k + e] = 0.0
			continue
		var a: PackedVector3Array = traits[q.t]
		var pas := maxf(0.5, (a[clampi(int(q.s) + 1, 1, a.size() - 1)] - a[clampi(int(q.s), 0, a.size() - 2)]).length())
		# place libre devant, en metres, et vitesse de ce qui est devant
		var libre := 999.0
		var vd := 0.0
		if q.cb.is_empty():
			var L: Array = files.get(q.t * 2 + (1 if q.d > 0 else 0), [])
			for e in L:
				if e[0] > q.s * q.d + 0.001 or (e[0] >= q.s * q.d and e[1] > i):
					var o: Dictionary = v[e[1]]
					if e[1] == i or not o.cb.is_empty(): continue
					var g: float = (e[0] - q.s * q.d) * pas - 4.6 * ech
					if g < libre:
						libre = g
						vd = o.v
					break
		# celles qui tournent, celles d'en face dans un virage, et le joueur : on regarde droit devant
		for o in v:
			if o.t < 0 or is_same(o, q) or (o.t == q.t and o.d == q.d and o.cb.is_empty() and q.cb.is_empty()): continue
			var r: Vector3 = o.p - q.p
			if absf(r.x) + absf(r.z) > 26.0 * ech: continue
			var av: float = r.dot(q.a)
			if av > 0.5 and absf(r.cross(Vector3.UP).dot(q.a)) < 1.75 * ech and o.a.dot(q.a) > -0.6:
				var g := av - 4.4 * ech
				if g < libre:
					libre = g
					vd = maxf(0.0, o.v * o.a.dot(q.a))
		if jo:
			var r: Vector3 = jo.global_position - q.p
			var l := r.length()
			if l < 60.0: pres.append([l, i])
			var av: float = r.dot(q.a)
			var co := absf(r.cross(Vector3.UP).dot(q.a))
			if av > 0.0 and av < 45.0 and co < 2.3:
				var g := av - 5.6
				if g < libre:
					libre = g
					vd = maxf(0.0, jo.linear_velocity.dot(q.a))
			# nez a nez ou cote a cote : elle s'arrete avant de toucher
			if l < 8.0 and av > -1.0 and co < 2.5: libre = 0.0
		# barriere baissee : on attend devant
		if li != null and li.passages != null and li.passages.fermes.size():
			var g: float = li.passages.libre(q.p, q.a)
			if g < libre:
				libre = g
				vd = 0.0
		# feu rouge : on attend derriere la ligne, sans retenir le carrefour
		var rouge := false
		if li != null and li.feu != null and li.feu.pres.size() and q.cb.is_empty():
			var g: float = li.feu.libre(q.p, q.a, q.v) - 2.2
			# le carrefour etait promis, mais le feu a change avant la ligne : on rend la place si l'on peut encore s'arreter
			if q.no >= 0:
				if g < 60.0 and g > q.v * q.v / 7.0 - 0.6: _liberer(i)
				else: g = 1e9
			if g < 60.0: rouge = true
			if g < libre:
				libre = maxf(0.0, g)
				vd = 0.0
		var vm: float = q.voulu
		# carrefour : une seule rue passe a la fois, les autres attendent a l'entree
		if q.cb.is_empty() and ech < 2.0:
			var f := _devant(q)
			if f.size():
				var no: int = f[2]
				var am: float = f[0] * pas - 3.5
				if q.no != no and am < maxf(8.0, q.v * q.v / 5.0 + 5.0):
					if q.no >= 0: _liberer(i)
					var ok := not rouge
					var occ: Array = pris.get(no, [])
					for j in occ:
						if v[j].t != q.t or not v[j].cb.is_empty() or v[j].suite.size() == 4 or q.suite.size(): ok = false
					# la rue la plus grande passe d'abord
					if ok and am > 3.0 and q.att < 8.0:
						for j in NB:
							if j == i or v[j].t < 0 or v[j].t == q.t or v[j].no == no: continue
							if rangs[v[j].t] < rangs[q.t] and v[j].v > 3.0 and Vector2(v[j].p.x - noeuds[no * 4], v[j].p.z - noeuds[no * 4 + 2]).length() < 24.0: ok = false
					if jo and Vector2(jo.global_position.x - noeuds[no * 4], jo.global_position.z - noeuds[no * 4 + 2]).length() < noeuds[no * 4 + 3] + 5.0: ok = false
					if q.suite.is_empty():
						q.suite = _choix(q, no, f[1])
						if q.suite.is_empty(): q.suite = [-1]
						if q.suite.size() == 4 and q.suite[0] == q.t and q.suite[2] == q.d and not tours.has(no): q.suite = [-2]
						if occ.size() and q.suite != [-2]: ok = false
					# un rond-point n'est jamais plein : on entre des qu'il n'y a personne juste devant l'entree
					if tours.has(no) and q.suite.size() == 4 and not rouge:
						var en: Vector3 = q.p + q.a * maxf(0.0, am + 3.5); ok = true
						for j in occ:
							if v[j].t >= 0 and v[j].cb.size() and v[j].p.distance_to(en) < 12.0 and (v[j].t != q.t or v[j].v < 1.0): ok = false; break
						if jo and jo.global_position.distance_to(en) < 12.0: ok = false
					if ok:
						if not pris.has(no): pris[no] = []
						pris[no].append(i)
						q.no = no
						q.att = 0.0
					elif am < libre:
						libre = maxf(0.0, am)
						vd = 0.0
						q.att += dt
				if q.no == no and q.suite.size() == 4:
					# il ralentit puis tourne en suivant une vraie courbe
					vm = minf(vm, 5.5 + maxf(0.0, am) * 0.35)
					if f[0] <= 1.0:
						var de := _voie(q.suite[0], q.suite[1], q.suite[2], voie)
						q.cb = _tour(q, de[0], no) if tours.has(no) else _courbe(q.p, q.a, de[0], de[1])
			elif q.no >= 0: _liberer(i)
			# sortie du carrefour
			if q.no >= 0 and Vector2(q.p.x - noeuds[q.no * 4], q.p.z - noeuds[q.no * 4 + 2]).length() > noeuds[q.no * 4 + 3] + 9.0 and (f.is_empty() or f[2] != q.no):
				_liberer(i)
				q.suite = []
		# il ralentit dans les virages
		if q.cb.is_empty():
			var n1 := clampi(int(q.s) + q.d * 3, 1, a.size() - 2)
			var u1: Vector3 = (a[n1 + 1] - a[n1]).normalized() * q.d
			vm = minf(vm, 4.0 + 10.0 * clampf(u1.dot(q.a), 0.0, 1.0))
		else: vm = minf(vm, 8.0 if q.cb.size() > 6 else 6.0)
		# acceleration et freinage progressifs, distance selon la vitesse
		var vou: float = 2.2 * ech + q.v * 1.1 + maxf(0.0, q.v * (q.v - vd) / 6.5)
		var acc: float = 2.6 * (1.0 - pow(q.v / maxf(vm, 0.5), 4.0) - pow(vou / maxf(libre, 0.4), 2.0))
		q.v = clampf(q.v + clampf(acc, -9.0, 2.6) * dt, 0.0, 16.0)
		if libre < 0.6 * ech: q.v = 0.0
		if q.att > 14.0 or (q.v < 0.05 and libre > 8.0): q.att += dt
		if q.att > 20.0 and (jo == null or q.p.distance_to(jo.global_position) > 70.0 and not _vue(q.p, jo)):
			_retirer(i)
			continue
		if q.cb.size():
			q.cb[5] += q.v * dt / q.cb[4]
			var f: float = minf(1.0, q.cb[5])
			if q.cb.size() > 6:
				var cu: PackedFloat32Array = q.cb[7]; var P: PackedVector3Array = q.cb[6]
				var n := clampi(cu.bsearch(f * q.cb[4]) - 1, 0, P.size() - 2)
				q.p = P[n].lerp(P[n + 1], clampf((f * q.cb[4] - cu[n]) / maxf(0.01, cu[n + 1] - cu[n]), 0.0, 1.0))
				var ta: Vector3 = P[n + 1] - P[n]
				if ta.length() > 0.01: q.a = q.a.lerp(ta.normalized(), minf(1.0, dt * 9.0)).normalized()
			else:
				q.p = q.cb[0].bezier_interpolate(q.cb[1], q.cb[2], q.cb[3], f)
				var ta: Vector3 = q.cb[0].bezier_derivative(q.cb[1], q.cb[2], q.cb[3], minf(f, 0.98))
				if ta.length() > 0.01: q.a = ta.normalized()
			if f >= 1.0:
				if q.suite.size() == 4:
					q.t = q.suite[0]; q.s = float(q.suite[1]); q.d = q.suite[2]
				q.cb = []
				q.suite = []
		else:
			q.s += q.d * q.v * dt / pas
			if q.s <= 1.2 or q.s >= a.size() - 2.2:
				# bout de rue : un vrai demi-tour, pas un saut
				q.s = clampf(q.s, 1.2, a.size() - 2.2)
				var de := _voie(q.t, q.s, -q.d, voie)
				if ech >= 2.0:
					q.d = -q.d
				else:
					_liberer(i)
					q.cb = _courbe(q.p, q.a, de[0], de[1])
					q.suite = [q.t, q.s, -q.d, 0.0]
			else:
				var de := _voie(q.t, q.s, q.d, voie * minf(ech, 2.0))
				q.p = de[0]
				q.a = de[1]
		var cote: Vector3 = Vector3(-q.a.z, 0, q.a.x).normalized()
		var up: Vector3 = cote.cross(q.a)
		if up.y < 0: up = -up
		var tl: float = ech * (1.0 - pow(1.0 - clampf(q.ap, 0.02, 1.0), 3.0))
		var gx: Vector3 = up.cross(q.a) * tl
		var gy := up * tl
		var gz: Vector3 = q.a * tl
		tampon[k] = gx.x; tampon[k + 1] = gy.x; tampon[k + 2] = gz.x; tampon[k + 3] = q.p.x
		tampon[k + 4] = gx.y; tampon[k + 5] = gy.y; tampon[k + 6] = gz.y; tampon[k + 7] = q.p.y
		tampon[k + 8] = gx.z; tampon[k + 9] = gy.z; tampon[k + 10] = gz.z; tampon[k + 11] = q.p.z
		tampon[k + 12] = q.c.r; tampon[k + 13] = q.c.g; tampon[k + 14] = q.c.b; tampon[k + 15] = 1.0
	ombre_m.buffer = tampon
	# de jour, rien n'est dessine
	var noir: bool = li != null and li.jeu.temps != null and li.jeu.temps.nuit > 0.15
	lueur_m.visible_instance_count = -1 if noir else 0
	if noir: lueur_m.buffer = tampon
	_dessiner_autos(c, dist)
	if jo:
		pres.sort_custom(func(x, y): return x[0] < y[0])
		for i in 10:
			if i < pres.size():
				var q: Dictionary = v[pres[i][1]]
				# une auto qui traverserait le joueur disparait au lieu de le bousculer
				var rl: Vector3 = jo.global_position - q.p
				if absf(rl.dot(q.a)) < 3.4 and absf(rl.cross(Vector3.UP).dot(q.a)) < 1.35:
					_retirer(pres[i][1])
					ombres[i].position = Vector3(0, -500, 0)
					continue
				# coince contre toi depuis plus de deux secondes, alors que tu veux avancer : elle s'efface en douceur au lieu de te bloquer
				var colle: bool = absf(rl.dot(q.a)) < 2.7 + jo.demi.y and absf(rl.cross(Vector3.UP).dot(q.a)) < 1.25 + jo.demi.x and absf(jo.vitesse()) < 0.6 and jo.gaz > 0.15
				if not colle: q.erase("colle")
				elif not q.has("colle"): q.colle = Time.get_ticks_msec()
				elif q.get("part", false) or Time.get_ticks_msec() - int(q.colle) > (2200 if not li.jeu.robot else 300):
					q.part = true
					ombres[i].position = Vector3(0, -500, 0)
					continue
				ombres[i].global_transform = Transform3D(Basis.looking_at(-q.a, Vector3.UP), q.p)
			else: ombres[i].position = Vector3(0, -500, 0)
