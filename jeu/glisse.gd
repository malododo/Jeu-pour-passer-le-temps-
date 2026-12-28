extends Node3D
## Les pneus qui lachent prise : traces noires sur la route, nuages ronds, crissement. Et la route qu'on sent sous les roues.
var jeu: Node3D
var auto: VehicleBody3D
var traces: MultiMesh
var fumee: MultiMesh
var it := 0
var av := [Vector3.ZERO, Vector3.ZERO, Vector3.ZERO, Vector3.ZERO]
var F := []                # [place, vitesse, age, taille]
var force := 0.0           # de 0, tout tient, a 1, tout glisse
const NT := 420
const NF := 36

func _ready() -> void:
	top_level = true
	traces = MultiMesh.new()
	traces.transform_format = MultiMesh.TRANSFORM_3D
	traces.use_colors = true
	var q := QuadMesh.new()
	q.size = Vector2(1, 1)
	q.orientation = PlaneMesh.FACE_Y
	traces.mesh = q
	traces.instance_count = NT
	traces.visible_instance_count = 0
	fumee = MultiMesh.new()
	fumee.transform_format = MultiMesh.TRANSFORM_3D
	fumee.use_colors = true
	var s := SphereMesh.new()
	s.radius = 0.5; s.height = 1.0; s.radial_segments = 12; s.rings = 7
	fumee.mesh = s
	fumee.instance_count = NF
	fumee.visible_instance_count = 0
	for z in [traces, fumee]:
		var m := StandardMaterial3D.new()
		m.vertex_color_use_as_albedo = true
		m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
		m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED if z == traces else BaseMaterial3D.SHADING_MODE_PER_PIXEL
		if z == traces: m.render_priority = 1
		var i := MultiMeshInstance3D.new()
		i.multimesh = z
		i.material_override = m
		i.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		i.custom_aabb = AABB(Vector3(-1e5, -1e3, -1e5), Vector3(2e5, 2e3, 2e5))
		add_child(i)

func _physics_process(dt: float) -> void:
	if auto == null or not is_instance_valid(auto): return
	var v: float = absf(auto.vitesse())
	var tot := 0.0
	var dur: bool = auto.sol > 0.6
	for i in auto.roues.size():
		var w: VehicleWheel3D = auto.roues[i]
		if not w.is_in_contact(): av[i] = Vector3.ZERO; continue
		var g := 1.0 - w.get_skidinfo()
		# une roue bloquee au freinage glisse aussi
		if auto.frein > 0.85 and v > 6.0: g = maxf(g, 0.55 * smoothstep(6.0, 16.0, v))
		if g < 0.28 or v < 3.0: av[i] = Vector3.ZERO; continue
		tot = maxf(tot, g)
		var p := w.get_contact_point() + w.get_contact_normal() * 0.035
		if av[i] != Vector3.ZERO and dur:
			var d: Vector3 = p - av[i]
			var l := d.length()
			if l > 0.25 and l < 4.0:
				var x := d.cross(w.get_contact_normal()).normalized()
				var b := Basis(x * 0.17, w.get_contact_normal(), d * 1.04)
				traces.set_instance_transform(it % NT, Transform3D(b, av[i] + d * 0.5))
				traces.set_instance_color(it % NT, Color(0.03, 0.03, 0.035, clampf((g - 0.2) * 0.75, 0.08, 0.5)))
				it += 1
				traces.visible_instance_count = mini(it, NT)
				av[i] = p
		else: av[i] = p
		if g > 0.5 and dur and F.size() < NF and randf() < 0.45: F.append([p + Vector3(randf() - 0.5, 0.15, randf() - 0.5) * 0.3, auto.linear_velocity * 0.18 + Vector3(0, 0.7, 0), 0.0, 0.5 + randf() * 0.5])
	force = lerpf(force, clampf((tot - 0.25) * 1.5, 0.0, 1.0), 1.0 - exp(-12.0 * dt))

func _process(dt: float) -> void:
	for q in F:
		q[0] += q[1] * dt; q[1] *= exp(-1.6 * dt); q[2] += dt
	F = F.filter(func(q): return q[2] < 1.1)
	fumee.visible_instance_count = F.size()
	for i in F.size():
		var q: Array = F[i]
		var k: float = q[2] / 1.1
		var r: float = q[3] * (0.45 + 1.5 * k)
		fumee.set_instance_transform(i, Transform3D(Basis.from_scale(Vector3(r, r * 0.85, r)), q[0]))
		fumee.set_instance_color(i, Color(0.95, 0.94, 0.91, 0.42 * (1.0 - k) * (1.0 - k)))
