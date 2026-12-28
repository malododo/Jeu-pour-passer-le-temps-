extends Node3D
## Les signaux au bout des quais : semaphore a bras rouge jusqu'en 1960, puis feux lumineux. Ils disent vrai :
## bras leve et feu vert quand le train peut partir, bras a l'horizontale et feu rouge quand la voie est prise.
const Hab := preload("res://habitacle.gd")
var li: Node3D
var jeu: Node3D
var mats: MultiMesh
var bras: MultiMesh
var feux: MultiMesh
var verts: MultiMesh
var rouges: MultiMesh
var S := []                # [base, voie, depart de a ?, bras (0 ferme, 1 ouvert)]
var cle := ""
var t := 0.0

static func _c(h: String) -> Color: return Color(Color(h).srgb_to_linear(), 1.0)
func _nuee(f) -> MultiMesh:
	var n: MeshInstance3D = f.fini(jeu.monde.mat_arbre)
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.mesh = n.mesh
	n.free()
	var i := MultiMeshInstance3D.new()
	i.multimesh = mm
	i.material_override = jeu.monde.mat_arbre
	i.custom_aabb = AABB(Vector3(-1e5, -1e3, -1e5), Vector3(2e5, 2e3, 2e5))
	add_child(i)
	return mm

func _formes() -> void:
	var gris := _c("8d989c"); var noir := _c("23282b"); var blanc := _c("fbf4e0"); var rouge := _c("d5402b"); var beton := _c("d8cfb8")
	# repere : x a gauche de la voie, le mecanicien regarde vers +z
	var f = Hab.Forme.new()
	f.boite(Vector3(0, 0.15, 0), Vector3(0.8, 0.5, 0.8), 0.12, beton)
	f.tube(Vector3(0, 0.3, 0), Vector3(0, 6.9, 0), 0.13, 0.09, blanc)
	for i in 3: f.tube(Vector3(0, 1.0 + i * 2.0, 0), Vector3(0, 1.9 + i * 2.0, 0), 0.142 - i * 0.012, 0.136 - i * 0.012, rouge)
	f.boite(Vector3(0, 7.1, 0), Vector3(0.26, 0.30, 0.26), 0.10, noir)
	# l'echelle et la petite passerelle
	for s: float in [-0.17, 0.17]: f.tube(Vector3(s, 0.4, 0.45), Vector3(s, 5.4, 0.22), 0.022, 0.022, gris)
	for i in 12: f.tube(Vector3(-0.17, 0.7 + i * 0.38, 0.44 - i * 0.018), Vector3(0.17, 0.7 + i * 0.38, 0.44 - i * 0.018), 0.017, 0.017, gris)
	f.boite(Vector3(0, 5.4, 0.18), Vector3(0.62, 0.06, 0.50), 0.03, gris)
	# la lanterne
	f.boite(Vector3(-0.24, 6.15, 0.10), Vector3(0.26, 0.36, 0.26), 0.09, noir)
	mats = _nuee(f)
	f = Hab.Forme.new()
	# le bras, a gauche du mat, rouge borde de blanc
	f.boite(Vector3(0.95, 0, 0), Vector3(1.75, 0.34, 0.07), 0.035, blanc)
	f.boite(Vector3(0.98, 0, -0.012), Vector3(1.52, 0.20, 0.07), 0.035, rouge)
	f.boite(Vector3(-0.16, 0, 0), Vector3(0.42, 0.42, 0.08), 0.04, noir)
	bras = _nuee(f)
	f = Hab.Forme.new()
	f.boite(Vector3(0, 0.15, 0), Vector3(0.8, 0.5, 0.8), 0.12, beton)
	f.tube(Vector3(0, 0.3, 0), Vector3(0, 4.4, 0), 0.10, 0.09, gris)
	f.boite(Vector3(0, 5.1, 0), Vector3(0.86, 1.75, 0.10), 0.05, blanc)
	f.boite(Vector3(0, 5.1, -0.03), Vector3(0.74, 1.62, 0.12), 0.06, noir)
	for y: float in [4.62, 5.1, 5.58]: f.tube(Vector3(0, y + 0.17, -0.08), Vector3(0, y + 0.17, -0.32), 0.05, 0.04, noir)
	for s: float in [-0.17, 0.17]: f.tube(Vector3(s, 0.4, 0.30), Vector3(s, 4.6, 0.20), 0.022, 0.022, gris)
	for i in 10: f.tube(Vector3(-0.17, 0.7 + i * 0.40, 0.29), Vector3(0.17, 0.7 + i * 0.40, 0.29), 0.017, 0.017, gris)
	feux = _nuee(f)
	for q in [["verts", "35e07a"], ["rouges", "ff3b28"]]:
		var s := SphereMesh.new()
		s.radius = 0.15; s.height = 0.30; s.radial_segments = 14; s.rings = 7
		var m := StandardMaterial3D.new()
		m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		m.albedo_color = Color(q[1])
		s.material = m
		var mm := MultiMesh.new()
		mm.transform_format = MultiMesh.TRANSFORM_3D
		mm.mesh = s
		var i := MultiMeshInstance3D.new()
		i.multimesh = mm
		i.custom_aabb = AABB(Vector3(-1e5, -1e3, -1e5), Vector3(2e5, 2e3, 2e5))
		i.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		add_child(i)
		set(q[0], mm)

## un signal a chaque bout de chaque voie, a droite du train qui part, juste apres les quais
func _poser() -> void:
	S = []
	for v in li.pa.g.voies:
		var p: PackedVector3Array = li.rail.points(v)
		if p.size() < 6: continue
		for a in [true, false]:
			var L := p.duplicate()
			if not a: L.reverse()
			var i := 0; var c := 0.0
			while i < L.size() - 2 and c < 16.0: c += L[i].distance_to(L[i + 1]); i += 1
			var d := L[i + 1] - L[i]
			d.y = 0.0
			d = d.normalized()
			# ni sur un pont, ni dans une tranchee
			var o := L[i] + Vector3(-d.z, 0, d.x) * 3.3
			var h: float = li.rail.haut(o.x, o.z)
			if absf(h - o.y) > 1.6: continue
			o.y = h - 0.1
			S.append([Transform3D(Basis(Vector3(d.z, 0, -d.x), Vector3.UP, d), o), v, a, 1.0])

## la voie est-elle prise pour qui veut partir d'ici ?
func ferme(q: Array) -> bool:
	var R: Node = li.rail
	var id = R.premier_troncon(q[1], q[2])
	if not R.sens.has(id): return false
	if R.sens[id][0] != q[2]: return true
	# un train vient de partir : le signal se referme derriere lui
	for w in li.vif.values():
		if not w.has("p") or not w.has("inf") or w.get("etat", "") != "route": continue
		var x: Vector3 = q[0].affine_inverse() * R.point_a(w, w.F)
		if absf(x.x) < 60.0 and x.z > 6.0 and x.z < 420.0: return true
	return false

func _process(dt: float) -> void:
	if li == null or not li.pa.en_jeu or not li.rail.pret: return
	t -= dt
	var c: Vector3 = jeu.cam.global_position
	visible = jeu.papier < 0.5 and c.y < 1500.0
	if not visible or li.pa.g.voies.is_empty(): return
	if mats == null: _formes()
	var k := "%d %s" % [li.pa.g.voies.size(), li.pa.g.voies[-1].id]
	if k != cle:
		cle = k
		_poser()
	var vieux: bool = li.pa.an() < 1960
	var pres := S.filter(func(q): return q[0].origin.distance_squared_to(c) < 1.96e6)
	var A := []; var V := []; var R := []
	for q in pres:
		q[3] = move_toward(q[3], 0.0 if ferme(q) else 1.0, dt * 1.3)
		if vieux:
			# leve a 45 degres : voie libre
			A.append(q[0] * Transform3D(Basis(Vector3(0, 0, 1), smoothstep(0.0, 1.0, q[3]) * 0.8), Vector3(0, 6.55, -0.14)))
			(V if q[3] > 0.5 else R).append(q[0] * Transform3D(Basis(), Vector3(-0.24, 6.15, -0.02)))
		elif q[3] > 0.5: V.append(q[0] * Transform3D(Basis(), Vector3(0, 4.62, -0.10)))
		else: R.append(q[0] * Transform3D(Basis(), Vector3(0, 5.58, -0.10)))
	var B := pres.map(func(q): return q[0])
	for z in [[mats, B if vieux else []], [feux, [] if vieux else B], [bras, A], [verts, V], [rouges, R]]:
		var m: MultiMesh = z[0]
		if m.instance_count < z[1].size(): m.instance_count = z[1].size() + 16
		for i in z[1].size(): m.set_instance_transform(i, z[1][i])
		m.visible_instance_count = z[1].size()
