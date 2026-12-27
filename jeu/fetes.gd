extends Node3D
## Le carnaval de Nice en fevrier et le Grand Prix de Monaco en mai : ils s'installent, amenent la foule, puis disparaissent sans rien casser.
const P := preload("res://pieces.gd")
const Reseau := preload("res://reseau.gd")
var jeu: Node3D
var li: Node3D
var pa: Node
var quoi := ""            # "carnaval", "prix" ou rien
var bouge := []           # [instance, distance de depart, cote, allure]
var fixes := []
var voie := {}
var t := 0.0
var pluie: CPUParticles3D

func _ready() -> void: pa.nouveau_mois.connect(mois)
func ville(n: String) -> int:
	for i in li.villes.size(): if li.villes[i].nom == n: return i
	return -1
func saison() -> String:
	if not pa.en_jeu: return ""
	var mo := int(pa.g.mois) % 12
	return "carnaval" if mo == 1 else "prix" if mo == 4 and pa.an() >= 1929 and not pa.an() in range(1939, 1948) else ""
func foule(v: int) -> float:
	if v < 0: return 1.0
	match saison():
		"carnaval": return 1.9 if li.villes[v].nom == "Nice" else 1.0
		"prix": return 2.4 if li.villes[v].nom == "Monaco" else 1.0
	return 1.0
func mois() -> void:
	var mo := int(pa.g.mois) % 12
	if mo == 0: pa.notifier("Dans un mois, le carnaval de Nice : prévois des trains", "")
	elif mo == 3 and pa.an() >= 1928: pa.notifier("Dans un mois, le Grand Prix de Monaco : la foule arrive", "")
	if saison() != quoi: ranger()

func _process(dt: float) -> void:
	var s := saison()
	if s == "" or not li.re.pret:
		if quoi != "": ranger()
		return
	var v := ville("Nice" if s == "carnaval" else "Monaco")
	if v < 0: return
	var o: Dictionary = li.villes[v]
	var c: Vector3 = jeu.cam.global_position
	var d := Vector2(c.x - o.x, c.z - o.z).length()
	if quoi == "" and d < 1800.0 and jeu.papier < 0.5: _installer(s, o)
	elif quoi != "" and d > 2600.0: ranger()
	if quoi == "" or voie.is_empty(): return
	t += dt * (1.0 if pa.vitesse > 0 else 0.0)
	var L: float = voie.cum[voie.cum.size() - 1]
	for q in bouge:
		var s_ := fposmod(q[1] + t * q[3], L)
		_poser(q[0], s_, q[2])
	if pluie and bouge.size(): pluie.global_position = li.rail.point_a(voie, fposmod(bouge[1 % bouge.size()][1] + t * bouge[0][3], L)) + Vector3(0, 9, 0)

func _poser(i: RID, s: float, cote: float) -> void:
	var L: float = voie.cum[voie.cum.size() - 1]
	var a: Vector3 = li.rail.point_a(voie, fposmod(s + 2.0, L)); var b: Vector3 = li.rail.point_a(voie, fposmod(s - 2.0, L))
	var av := (a - b)
	if av.length() < 0.1: return
	av = av.normalized()
	var co := av.cross(Vector3.UP).normalized()
	var m := (a + b) * 0.5 + co * cote + Vector3(0, 0.12, 0)
	RenderingServer.instance_set_transform(i, Transform3D(Basis(av, co.cross(av), co), m))
	li._rouler(null, i, m, av)
func _objet(f: String, n: int) -> RID:
	var i := RenderingServer.instance_create2(li._forme(f, n), get_world_3d().scenario)
	RenderingServer.instance_geometry_set_material_override(i, jeu.monde.mat_modele.get_rid())
	RenderingServer.instance_geometry_set_shader_parameter(i, "teinte", Vector4(1, 1, 1, 1))
	RenderingServer.instance_geometry_set_shader_parameter(i, "fuseau", Vector4(0, 0, 1, 1))
	return i

## une boucle dans les rues autour du centre
func _boucle(o: Dictionary, r: float) -> PackedVector3Array:
	var A := []
	for k in 5:
		var q: Dictionary = li.re.accrocher(o.x + cos(k * TAU / 5.0) * r, o.z + sin(k * TAU / 5.0) * r, 160.0)
		if q.size() and not A.any(func(x): return Vector2(x.p.x - q.p.x, x.p.z - q.p.z).length() < 60.0): A.append(q)
	var c := PackedVector3Array()
	if A.size() < 2: return c
	for k in A.size():
		var p: PackedVector3Array = li.re.chemin(A[k], A[(k + 1) % A.size()])
		if p.size() < 2: return PackedVector3Array()
		c.append_array(p.slice(1 if c.size() else 0))
	return c

func _installer(s: String, o: Dictionary) -> void:
	quoi = s
	t = 0.0
	var p := _boucle(o, 150.0 if s == "carnaval" else 190.0)
	if p.size() < 4: voie = {}; return
	voie = Reseau.voie(p, 0.0)
	voie.i = 0
	var L: float = voie.cum[voie.cum.size() - 1]
	var an: int = pa.an()
	if s == "carnaval":
		# les chars changent avec l'epoque : caleche fleurie, roi geant, puis chars mecaniques
		var F := ["x_char1", "x_geants", "x_char1", "x_geants"] if an < 1925 else ["x_char2", "x_geants", "x_char1", "x_geants", "x_char2"] if an < 1960 else ["x_char3", "x_geants", "x_char2", "x_geants", "x_char3", "x_char1"]
		for k in F.size(): bouge.append([_objet(F[k], 0), L - k * 15.0, 0.0, 1.3])
		pluie = CPUParticles3D.new()
		pluie.amount = 160
		pluie.lifetime = 5.0
		pluie.emission_shape = CPUParticles3D.EMISSION_SHAPE_BOX
		pluie.emission_box_extents = Vector3(26, 2, 9)
		pluie.gravity = Vector3(0, -1.6, 0)
		pluie.initial_velocity_max = 0.8
		pluie.spread = 180.0
		pluie.angular_velocity_max = 260.0
		var m := QuadMesh.new()
		m.size = Vector2(0.28, 0.28)
		var mt := StandardMaterial3D.new()
		mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		mt.vertex_color_use_as_albedo = true
		mt.cull_mode = BaseMaterial3D.CULL_DISABLED
		m.material = mt
		pluie.mesh = m
		var g := Gradient.new()
		g.interpolation_mode = Gradient.GRADIENT_INTERPOLATE_CONSTANT
		g.offsets = PackedFloat32Array([0.0, 0.2, 0.4, 0.6, 0.8])
		g.colors = PackedColorArray([Color("e2483d"), Color("f4b63f"), Color("f08bb0"), Color("7fb6e0"), Color("8fbf5a")])
		pluie.color_initial_ramp = g
		add_child(pluie)
	else:
		var F := ["x_gp1a", "x_gp1b"] if an < 1958 else ["x_gp2a", "x_gp2b"]
		for k in 8: bouge.append([_objet(F[k % 2], 0), L - k * 13.0, 1.1 if k % 2 else -1.1, 24.0 - k * 0.12])
		# tribune pres du depart, bottes de paille au bord des virages
		for k in 2:
			var i := _objet("x_tribune", 0)
			_poser(i, 14.0 + k * 10.0, 0.0)
			var a: Vector3 = li.rail.point_a(voie, 14.0 + k * 10.0); var b: Vector3 = li.rail.point_a(voie, 12.0 + k * 10.0)
			var av := (a - b).normalized(); var co := av.cross(Vector3.UP).normalized()
			RenderingServer.instance_set_transform(i, Transform3D(Basis(co, Vector3.UP, -av), a + co * -8.4))
			fixes.append(i)
		var n := 0
		for k in voie.tour.size():
			if voie.tour[k] < 0.35 or n >= 12: continue
			var i := _objet("x_paille", 1)
			_poser(i, voie.cum[k], 5.6 if k % 2 else -5.6)
			fixes.append(i)
			n += 1
func ranger() -> void:
	for i in bouge.map(func(q): return q[0]) + fixes:
		li.tours.erase(i)
		RenderingServer.free_rid(i)
	bouge = []; fixes = []; voie = {}; quoi = ""
	if pluie: pluie.queue_free(); pluie = null
func _exit_tree() -> void: ranger()
## les rues sont fermees pendant la fete
func ferme(c: Vector3) -> bool:
	if quoi == "" or voie.is_empty(): return false
	var o: Dictionary = li.villes[ville("Nice" if quoi == "carnaval" else "Monaco")]
	return Vector2(c.x - o.x, c.z - o.z).length() < 260.0
