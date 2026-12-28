extends MultiMeshInstance3D
## La fumee des locomotives a vapeur : des boules rondes de dessin anime, qui montent, gonflent puis se degonflent.
## Une seule maille pour tout le jeu, 260 boules au plus.
var jeu: Node3D
var li: Node3D
var pa: Node
const MAXI := 260
var B := []                 # [place, elan, age, vie, taille, gris]
var der := {}               # derniere bouffee de chaque locomotive : [chemin fait, attente]

func _ready() -> void:
	var s := SphereMesh.new()
	s.radius = 0.5
	s.height = 1.0
	s.radial_segments = 10
	s.rings = 5
	var m := ShaderMaterial.new()
	m.shader = load("res://fumee.gdshader")
	s.material = m
	multimesh = MultiMesh.new()
	multimesh.transform_format = MultiMesh.TRANSFORM_3D
	multimesh.use_colors = true
	multimesh.mesh = s
	multimesh.instance_count = MAXI
	multimesh.visible_instance_count = 0
	custom_aabb = AABB(Vector3(-1e5, -1e3, -1e5), Vector3(2e5, 2e3, 2e5))
	cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF

## appelee a chaque image pour une vapeur dessinee ; pas = metres avances depuis la derniere fois
func souffler(ins: RID, id: String, tr: Transform3D, pas: float, dt: float) -> void:
	var c: Vector3 = jeu.cam.global_position
	if c.distance_to(tr.origin) > 1100.0: der.erase(ins); return
	var q: Array = li.sim.chem[id]
	var d: Array = der.get(ins, [0.0, 0.0])
	var v := absf(pas) / maxf(dt, 0.004)
	d[0] += absf(pas)
	d[1] += dt
	der[ins] = d
	var roule := v > 0.4
	if roule and d[0] < maxf(1.5, v * 0.13): return
	if not roule and d[1] < 1.1: return
	d[0] = 0.0
	d[1] = 0.0
	if B.size() >= MAXI: B.pop_front()
	var p: Vector3 = tr * Vector3(q[0], q[1] + 0.15, 0)
	# au demarrage la machine force : la fumee est plus sombre et monte plus haut
	var effort := clampf(1.0 - v / 14.0, 0.0, 1.0) if roule else 0.0
	var av: Vector3 = tr.basis.x.normalized() * signf(pas) * v
	B.append([p, av * 0.22 + Vector3(randf_range(-0.25, 0.25), 2.3 + effort * 1.6 if roule else 1.1, randf_range(-0.25, 0.25)), 0.0, randf_range(1.9, 2.8), randf_range(1.5, 2.1) if roule else 0.8, lerpf(0.95, 0.62, effort)])

func oublier(ins: RID) -> void: der.erase(ins)

func _process(dt: float) -> void:
	if B.is_empty():
		if multimesh.visible_instance_count: multimesh.visible_instance_count = 0
		return
	var c: Vector3 = jeu.cam.global_position
	var n := 0
	var L := []
	for b in B:
		b[2] += dt
		if b[2] >= b[3]: continue
		L.append(b)
		b[1] = b[1] * (1.0 - 0.9 * dt) + Vector3(0.5, 0, 0.15) * dt
		b[0] += b[1] * dt
		var t: float = b[2] / b[3]
		var r: float = b[4] * (0.35 + 1.15 * sqrt(t)) * (1.0 - smoothstep(0.62, 1.0, t))
		# jamais une boule contre l'oeil du conducteur
		if c.distance_to(b[0]) < 3.0 + r: r = 0.0
		multimesh.set_instance_transform(n, Transform3D(Basis.from_scale(Vector3.ONE * maxf(r, 0.001)), b[0]))
		multimesh.set_instance_color(n, Color(b[5], b[5], b[5] * 0.985 + 0.01))
		n += 1
	B = L
	multimesh.visible_instance_count = n

## un nuage de poussiere de chantier, bas et couleur de sable
func nuage(p: Vector3) -> void:
	if B.size() >= MAXI: return
	p.y = jeu.hauteur(p.x, p.z) + 0.6
	B.append([p, Vector3(randf_range(-0.5, 0.5), 0.9, randf_range(-0.5, 0.5)), 0.0, 1.8, randf_range(1.2, 2.2), 0.86])
