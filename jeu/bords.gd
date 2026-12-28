extends Node3D
const Carte := preload("res://carte.gd")
## Le pays continue dehors, sur neuf kilometres : les memes champs refletes a partir du bord, des bois, des villages, les Alpes enneigees a l'est.
## Des panneaux disent ce qu'il y a plus loin : la Belgique, la Suisse, l'Italie, l'Espagne, l'Angleterre, la Corse.
const MW := Carte.W
const MD := Carte.H
const D := [0.0, 60.0, 140.0, 240.0, 370.0, 540.0, 760.0, 1040.0, 1400.0, 1850.0, 2400.0, 3100.0, 4000.0, 5200.0, 6800.0, 9000.0]
const PANNEAUX := [["Vers la Belgique", 37000.0, 0.0], ["Vers l’Angleterre", 10400.0, 0.0], ["Vers l’Allemagne", 64000.0, 10400.0], ["Vers la Suisse", 64000.0, 19800.0], ["Vers l’Italie", 64000.0, 33600.0], ["Vers la Bretagne", 0.0, 16400.0], ["Vers l’Atlantique", 0.0, 27000.0], ["Vers l’Espagne", 0.0, 37200.0], ["Vers la Corse", 48000.0, 44000.0]]
var jeu: Node3D
var R: Node
var n1 := FastNoiseLite.new()
var lance := false
var pret := false
var mat: ShaderMaterial

static func _mi(v: float, m: float) -> float:
	v = fposmod(v, 2.0 * m)
	return 2.0 * m - v if v > m else v
func _bruit(x: float, z: float, p: float) -> float: return n1.get_noise_2d(x / p, z / p) * 0.5 + 0.5

func _sec(x: float, z: float) -> bool:
	return R._h(int(clampf(x, 0.0, MW - 9.0) / 8.0), int(clampf(z, 0.0, MD - 9.0) / 8.0)) >= 0.4
## la profondeur de la mer ici : 3 metres au bord de l'eau, 27 a neuf cents metres de la cote
func _fond(x: float, z: float) -> float:
	var r0 := 0.0
	for r: float in [70.0, 160.0, 280.0, 420.0, 580.0, 750.0, 920.0]:
		var m := 1e9
		for k in 12:
			var u := Vector2(cos(k * TAU / 12.0), sin(k * TAU / 12.0))
			if not _sec(x + u.x * r, z + u.y * r): continue
			var a := r0; var b := r
			for q in 4:
				var c := (a + b) * 0.5
				if _sec(x + u.x * c, z + u.y * c): b = c
				else: a = c
			m = minf(m, b)
		if m < 1e8: return -2.0 - m * 0.0272
		r0 = r
	return -27.0

## la hauteur dehors : celle du dedans, refletee ; la mer au bord reste la mer jusqu'a l'horizon
func haut(x: float, z: float) -> float:
	var cx := clampf(x, 0.0, MW); var cz := clampf(z, 0.0, MD)
	var d := Vector2(x - cx, z - cz).length()
	var h: float = R.haut(clampf(_mi(x, MW), 1.0, MW - 1.0), clampf(_mi(z, MD), 1.0, MD - 1.0))
	var s := 0.0
	for q in [[0, 0], [-260, 0], [260, 0], [0, -260], [0, 260], [-600, 0], [600, 0], [0, -600], [0, 600]]:
		if R.haut(clampf(cx + q[0], 1.0, MW - 1.0), clampf(cz + q[1], 1.0, MD - 1.0)) < 0.4: s += 1.0 / 9.0
	# le relief du jeu ne connait pas les fonds : ils descendent avec la distance a la cote, exactement comme dedans
	if h < 0.4: h = _fond(clampf(_mi(x, MW), 1.0, MW - 1.0), clampf(_mi(z, MD), 1.0, MD - 1.0))
	if d < 0.01: return h
	if h < 1.4 and s < 0.12: h = 1.4 + _bruit(x, z, 3.0) * 2.0
	var terre := 1.0 - smoothstep(0.3, 0.75, s)
	var k := smoothstep(0.0, 700.0, d)
	h = h * (1.0 - k) + (terre * (h * 0.75 + 4.0 + _bruit(x, z, 9.0) * 34.0) - (1.0 - terre) * 20.0) * k
	var a := (smoothstep(12999.3, 17200.0, z) * (1.0 - smoothstep(35200.0, 38400.0, z))) if x > MW else 0.0
	if a > 0.05 and terre > 0.2:
		var m := 1.0 - absf(_bruit(x, z, 17.0) * 2.0 - 1.0)
		var m2 := 1.0 - absf(_bruit(x + 900.0, z, 6.2) * 2.0 - 1.0)
		h += a * terre * smoothstep(150.0, 2600.0, d) * (pow(m, 1.3) * 620.0 + m2 * 170.0)
	return h

## la couleur a ajouter par-dessus la peinture refletee, et sa force (0 a 0,28 : au-dela, c'est de l'eau)
func _couleur(x: float, z: float, h: float, pente: float) -> Color:
	var c := Color("8fae5d").srgb_to_linear()
	var f := 0.0
	# une mer ou une riviere refletee la ou il y a de la terre : de l'herbe
	if h > 0.6: f = 1.0 - smoothstep(0.2, 1.2, R.haut(clampf(_mi(x, MW), 1.0, MW - 1.0), clampf(_mi(z, MD), 1.0, MD - 1.0)))
	if h < 1.2:
		c = c.lerp(Color("e8d8ae").srgb_to_linear(), smoothstep(1.2, 0.2, h))
		f = maxf(f, smoothstep(1.2, 0.2, h))
	# plus haut : alpages, roche, neige, comme les sommets du dedans
	if h > 150.0:
		var k := smoothstep(150.0, 320.0, h) * (0.45 + 0.55 * smoothstep(0.2, 0.6, pente))
		c = c.lerp(Color("a9a08e").srgb_to_linear(), k)
		f = maxf(f, k)
		k = smoothstep(500.0, 630.0, h)
		c = c.lerp(Color("f6f8fb").srgb_to_linear(), k)
		f = maxf(f, k)
	c.a = f * 0.28
	return c

func preparer() -> void:
	if lance or R == null or not R.pret or jeu.monde.peint_im == null: return
	lance = true
	n1.noise_type = FastNoiseLite.TYPE_SIMPLEX_SMOOTH
	n1.frequency = 0.01
	n1.fractal_type = FastNoiseLite.FRACTAL_NONE
	n1.seed = 777
	WorkerThreadPool.add_task(_tout, false, "bords")

static func _suite(a: float, b: float, p: float) -> Array:
	var L := []
	var v := a
	while v < b - 1.0: L.append(v); v += p
	L.append(b)
	return L

func _tout() -> void:
	var zones := []
	for part in [[0, 6, 62.5], [6, 15, 200.0]]:
		var d: Array = D.slice(part[0], part[1] + 1)
		var inv := d.map(func(q): return -q); inv.reverse()
		var v := 0.0
		while v < MW:
			var u := _suite(v, minf(MW, v + 2000.0), part[2])
			zones.append([u, inv])
			zones.append([u, d.map(func(q): return MD + q)])
			v += 2000.0
		v = 0.0
		while v < MD:
			var u := _suite(v, minf(MD, v + 2000.0), part[2])
			zones.append([inv, u])
			zones.append([d.map(func(q): return MW + q), u])
			v += 2000.0
	var ni := D.map(func(q): return -q); ni.reverse()
	for x in [ni, D.map(func(q): return MW + q)]: for z in [ni, D.map(func(q): return MD + q)]: zones.append([x, z])
	for q in zones: _pave(q[0], q[1])
	_bois_et_villages()
	set_deferred("pret", true)

func _pave(xs: Array, zs: Array) -> void:
	var nx := xs.size(); var nz := zs.size()
	var H := PackedFloat32Array(); H.resize(nx * nz)
	for j in nz: for i in nx:
		var h := haut(xs[i], zs[j])
		H[j * nx + i] = h
	var P := PackedVector3Array(); var N := PackedVector3Array(); var C := PackedColorArray(); var I := PackedInt32Array()
	for j in nz: for i in nx:
		var i0 := maxi(0, i - 1); var i1 := mini(nx - 1, i + 1); var j0 := maxi(0, j - 1); var j1 := mini(nz - 1, j + 1)
		var h := H[j * nx + i]
		var n := Vector3(-(H[j * nx + i1] - H[j * nx + i0]) / maxf(1.0, xs[i1] - xs[i0]), 1.0, -(H[j1 * nx + i] - H[j0 * nx + i]) / maxf(1.0, zs[j1] - zs[j0])).normalized()
		P.append(Vector3(xs[i], h, zs[j]))
		N.append(n)
		C.append(_couleur(xs[i], zs[j], h, 1.0 - n.y))
	for j in nz - 1: for i in nx - 1:
		var p := j * nx + i
		if H[p] < -5.0 and H[p + 1] < -5.0 and H[p + nx] < -5.0 and H[p + nx + 1] < -5.0: continue
		I.append_array(PackedInt32Array([p, p + 1, p + nx, p + 1, p + nx + 1, p + nx]))
	_envoyer(P, N, C, I)
	# l'eau, avec la meme regle que dedans : la couleur suit la profondeur
	I = PackedInt32Array()
	for j in nz - 1: for i in nx - 1:
		var p := j * nx + i
		if minf(minf(H[p], H[p + 1]), minf(H[p + nx], H[p + nx + 1])) < 0.0: I.append_array(PackedInt32Array([p, p + 1, p + nx, p + 1, p + nx + 1, p + nx]))
	for k in P.size():
		P[k].y = 0.0
		N[k] = Vector3.UP
		C[k] = Color(clampf(-H[k] * 9.0 / 255.0, 0.0, 1.0), 0, 0, 0.5)
	_envoyer(P, N, C, I)

func _envoyer(P: PackedVector3Array, N: PackedVector3Array, C: PackedColorArray, I: PackedInt32Array) -> void:
	if I.is_empty(): return
	var a := []; a.resize(Mesh.ARRAY_MAX)
	a[Mesh.ARRAY_VERTEX] = P.duplicate(); a[Mesh.ARRAY_NORMAL] = N.duplicate(); a[Mesh.ARRAY_COLOR] = C.duplicate(); a[Mesh.ARRAY_INDEX] = I
	_poser.call_deferred(a)

func _poser(a: Array) -> void:
	var m := ArrayMesh.new()
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a)
	if mat == null:
		mat = ShaderMaterial.new()
		mat.shader = load("res://sol.gdshader")
		mat.set_shader_parameter("haut", 1.0)
		mat.set_shader_parameter("dehors", 1.0)
		mat.set_shader_parameter("peinture", jeu.monde.peinture)
	m.surface_set_material(0, mat)
	var i := MeshInstance3D.new()
	i.mesh = m
	i.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(i)

## les bois et les villages, avec les memes arbres et les memes maisons que dedans
func _bois_et_villages() -> void:
	var r := RandomNumberGenerator.new()
	r.seed = 5150
	var A := {}; var M := {}
	var modeles := []
	for k in range(0, jeu.monde.pa.size() / 20, 997):
		var h: int = k * 20
		if jeu.monde.pa[h + 8] < 9.0 and jeu.monde.pa[h + 6] > 6.0 and modeles.size() < 14: modeles.append(int(jeu.monde.infos.leger[int(jeu.monde.pa[h])]))
	for cote in 4:
		var L := MW if cote < 2 else MD
		var f := func(v: float, d: float) -> Vector2: return [Vector2(v, -d), Vector2(v, MD + d), Vector2(-d, v), Vector2(MW + d, v)][cote]
		var v := 0.0
		while v < L:
			var cle := Vector2i(cote, int(v / 4000.0))
			for k in 5:
				var q: Vector2 = f.call(v + r.randf() * 4000.0, 260.0 + pow(r.randf(), 1.4) * 2600.0)
				var h := haut(q.x, q.y)
				if h < 2.5 or h > 260.0: continue
				var plat := true
				for z in [Vector2(60, 0), Vector2(-60, 0), Vector2(0, 60), Vector2(0, -60)]: if absf(haut(q.x + z.x, q.y + z.y) - h) > 14.0: plat = false
				if not plat or modeles.is_empty(): continue
				# le village se serre autour de sa place : des maisons en cercles, tournees vers le centre
				for i in 9 + r.randi() % 9:
					var a := i * 2.4; var ray := 20.0 + 7.0 * sqrt(float(i)) * 1.9
					var p := q + Vector2(cos(a), sin(a)) * ray
					var mo: int = modeles[r.randi() % modeles.size()]
					if not M.has(mo): M[mo] = []
					M[mo].append(Transform3D(Basis(Vector3.UP, atan2(-cos(a), -sin(a))), Vector3(p.x, haut(p.x, p.y) - 0.2, p.y)))
			for k in 30:
				var q: Vector2 = f.call(v + r.randf() * 4000.0, 30.0 + pow(r.randf(), 1.7) * 1500.0)
				for i in 5 + r.randi() % 10:
					var p := q + Vector2(r.randf() - 0.5, r.randf() - 0.5) * 95.0
					if p.x > -4.0 and p.x < MW + 4.0 and p.y > -4.0 and p.y < MD + 4.0: continue
					var h := haut(p.x, p.y)
					if h < 2.0 or h > 330.0: continue
					var e := 3 if h > 110.0 else r.randi() % 2
					if not A.has([cle, e]): A[[cle, e]] = []
					var t := 0.85 + r.randf() * 0.5
					A[[cle, e]].append(Transform3D(Basis(Vector3.UP, r.randf() * TAU).scaled(Vector3(t, t, t)), Vector3(p.x, h - 0.2, p.y)))
			v += 4000.0
	_planter.call_deferred(A, M)

func _planter(A: Dictionary, M: Dictionary) -> void:
	for k in A: _nuee(jeu.monde.arbres_loin[k[1]], A[k], jeu.monde.mat_arbre, true)
	for k in M:
		# les maisons arrivent quand leur modele est lu, sans figer l'image
		while not jeu.monde.demander(k): await get_tree().process_frame
		jeu.monde._tenir(k, 1)
		_nuee(jeu.monde.maille(k), M[k], jeu.monde.mat_decor, false)

func _nuee(mesh, T: Array, mat: Material, arbre: bool) -> void:
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_colors = arbre
	mm.use_custom_data = not arbre
	mm.instance_count = T.size()
	var bo := AABB(T[0].origin, Vector3.ZERO)
	for i in T.size():
		mm.set_instance_transform(i, T[i])
		if arbre: mm.set_instance_color(i, Color.WHITE.darkened((i % 5) * 0.03))
		else: mm.set_instance_custom_data(i, Color(["f3e2bd", "efd2a4", "f6ead2", "e9c79a"][i % 4], 1.0))
		bo = bo.expand(T[i].origin)
	if mesh is RID: RenderingServer.multimesh_set_mesh(mm.get_rid(), mesh)
	else: mm.mesh = mesh
	var i := MultiMeshInstance3D.new()
	i.multimesh = mm
	i.material_override = mat
	i.custom_aabb = bo.grow(20.0)
	i.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	i.visibility_range_end = 6500.0
	add_child(i)

## la vue ralentit avant la limite : on ne bute jamais dans un mur
func freiner(dt: float) -> void:
	var m := minf(500.0, 150.0 + jeu.dist * 0.2)
	var x := clampf(jeu.cible.x, m, MW - m); var z := clampf(jeu.cible.z, m, MD - m)
	var k := minf(1.0, dt * 6.0)
	jeu.cible.x += (x - jeu.cible.x) * k
	jeu.cible.z += (z - jeu.cible.z) * k
