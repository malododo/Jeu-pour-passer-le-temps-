extends Node3D
## Les travaux se voient : une palissade rayee, une grue qui tourne, puis le batiment sort de terre et tout se range.
const H := preload("res://habitacle.gd")
var jeu: Node3D
var li: Node3D
var pa: Node
var L := []                  # chantiers en cours
var m_pal: ArrayMesh; var m_mat: ArrayMesh; var m_bras: ArrayMesh

static func _maille(f: H.Forme) -> ArrayMesh:
	var i := f.fini(null)
	var m: ArrayMesh = i.mesh
	i.free()
	return m
func _formes() -> void:
	if m_pal: return
	var RO := H._c("c4431f"); var CR := H._c("f2ead4"); var BO := H._c("8f5c36"); var JA := H._c("f2b53c"); var GR := H._c("3b4a50")
	# un panneau de palissade de trois metres, planches aux bouts ronds
	var f := H.Forme.new()
	for i in 6: f.boite(Vector3(-1.25 + 0.5 * i, 0.80, 0), Vector3(0.44, 1.60, 0.09), 0.04, RO if i % 2 == 0 else CR)
	for y: float in [0.42, 1.22]: f.boite(Vector3(0, y, -0.09), Vector3(3.0, 0.13, 0.08), 0.035, BO)
	for x: float in [-1.42, 1.42]: f.tube(Vector3(x, 0, -0.10), Vector3(x, 1.72, -0.10), 0.07, 0.07, BO)
	m_pal = _maille(f)
	# le mat de la grue, dix-huit metres, sur son socle
	f = H.Forme.new()
	f.boite(Vector3(0, 0.35, 0), Vector3(3.2, 0.7, 3.2), 0.18, H._c("cfc9ba"))
	for x: float in [-0.6, 0.6]:
		for z: float in [-0.6, 0.6]: f.tube(Vector3(x, 0.6, z), Vector3(x, 18.0, z), 0.11, 0.11, JA)
	for k in 9:
		var y := 1.4 + k * 1.95
		var s := 1.0 if k % 2 else -1.0
		for z: float in [-0.6, 0.6]: f.tube(Vector3(-0.6 * s, y, z), Vector3(0.6 * s, y + 1.75, z), 0.06, 0.06, JA)
		for x: float in [-0.6, 0.6]: f.tube(Vector3(x, y, 0.6 * s), Vector3(x, y + 1.75, -0.6 * s), 0.06, 0.06, JA)
	m_mat = _maille(f)
	# la fleche, son contrepoids, la cabine et le crochet
	f = H.Forme.new()
	f.boite(Vector3(0, 0.2, 0), Vector3(1.9, 0.5, 1.9), 0.15, GR)
	f.boite(Vector3(0.2, 1.1, 1.0), Vector3(1.5, 1.4, 1.3), 0.25, CR)
	f.boite(Vector3(0.95, 1.2, 1.0), Vector3(0.12, 0.8, 1.0), 0.05, H._c("bfe3ee"))
	for z: float in [-0.45, 0.45]: f.tube(Vector3(-6.0, 0.8, z), Vector3(17.0, 0.8, z), 0.11, 0.09, JA)
	f.tube(Vector3(-1.0, 2.1, 0), Vector3(16.6, 1.5, 0), 0.10, 0.08, JA)
	for k in 9:
		for z: float in [-0.45, 0.45]: f.tube(Vector3(0.2 + k * 1.85, 0.8, z), Vector3(1.1 + k * 1.85, 2.02 - 0.06 * k, 0), 0.05, 0.05, JA)
	f.boite(Vector3(-5.4, 0.3, 0), Vector3(1.9, 1.7, 1.5), 0.25, H._c("98a4ad"))
	f.tube(Vector3(0, 0.6, 0), Vector3(0, 4.2, 0), 0.14, 0.10, JA)
	f.tube(Vector3(0, 4.1, 0), Vector3(12.0, 1.6, 0), 0.04, 0.04, GR)
	f.tube(Vector3(0, 4.1, 0), Vector3(-5.2, 1.0, 0), 0.04, 0.04, GR)
	f.boite(Vector3(11.0, 0.55, 0), Vector3(0.9, 0.35, 1.0), 0.12, GR)
	f.tube(Vector3(11.0, 0.5, 0), Vector3(11.0, -7.5, 0), 0.035, 0.035, GR)
	f.boite(Vector3(11.0, -8.2, 0), Vector3(2.2, 1.0, 1.4), 0.18, BO)
	m_bras = _maille(f)

func _objet(m: Mesh, t: Transform3D) -> MeshInstance3D:
	var i := MeshInstance3D.new()
	i.mesh = m
	i.material_override = jeu.monde.mat_arbre
	i.transform = t
	i.visibility_range_end = 1600.0
	add_child(i)
	return i

## o : milieu ; D, S : axes ; r : rectangle du chantier dans ce repere ; ins : [[instance, place finale]...]
func ouvrir(o: Vector3, D: Vector3, S: Vector3, r: Rect2, grue: bool, ins: Array, duree := 11.0, cle := "") -> void:
	if jeu.cam.global_position.distance_to(o) > 2600.0: return
	_formes()
	while L.size() >= 3: _finir(L[0])
	var c := {"t": 0.0, "d": duree, "ins": ins, "o": o, "n": [], "bras": null, "a0": randf() * TAU, "pous": 0.0, "r": r, "D": D, "S": S, "cle": cle}
	# la palissade fait le tour, avec une entree cote ville
	for q in [[r.position, Vector2(r.end.x, r.position.y)], [Vector2(r.end.x, r.position.y), r.end], [r.end, Vector2(r.position.x, r.end.y)], [Vector2(r.position.x, r.end.y), r.position]]:
		var a: Vector2 = q[0]; var b: Vector2 = q[1]
		var n := maxi(1, floori(a.distance_to(b) / 3.05))
		for i in n:
			if q[0] == r.end and n > 4 and absi(i - n / 2) < 1: continue
			var u: Vector2 = a.lerp(b, (i + 0.5) / n)
			var p := o + D * u.x + S * u.y
			p.y = jeu.hauteur(p.x, p.z) if absf(jeu.hauteur(p.x, p.z) - o.y) < 2.5 else o.y
			var x: Vector3 = (D * (b - a).x + S * (b - a).y).normalized()
			var e := a.distance_to(b) / n / 3.05
			c.n.append([_objet(m_pal, Transform3D()), Transform3D(Basis(x * e, Vector3.UP, x.cross(Vector3.UP)), p)])
	if grue:
		var g := o + D * (r.position.x + 7.0) + S * (r.end.y - 7.0)
		c.n.append([_objet(m_mat, Transform3D()), Transform3D(Basis(), g)])
		c.bras = [_objet(m_bras, Transform3D()), g + Vector3(0, 18.0, 0)]
	L.append(c)
	_poser(c)

func _poser(c: Dictionary) -> void:
	var t: float = c.t
	# tout arrive en grandissant, et repart de meme
	var k := smoothstep(0.0, 0.7, t) * (1.0 - smoothstep(c.d - 0.9, c.d, t))
	for q in c.n:
		var m: Transform3D = q[1]
		q[0].transform = Transform3D(m.basis.scaled_local(Vector3(1.0, maxf(k, 0.01), 1.0)), m.origin)
	if c.bras:
		c.bras[0].visible = k > 0.98
		c.bras[0].transform = Transform3D(Basis(Vector3.UP, c.a0 + sin(t * 0.55) * 1.5), c.bras[1])
	# le batiment monte par etages, avec un petit rebond a la fin
	var h := clampf((t - 1.2) / (c.d - 3.2), 0.0, 1.0)
	h = lerpf(floorf(h * 6.0) / 6.0 + smoothstep(0.55, 1.0, fmod(h * 6.0, 1.0)) / 6.0, 1.0, 1.0 if h >= 1.0 else 0.0)
	if h >= 1.0: h += 0.05 * sin((t - c.d + 2.0) * 9.0) * exp(-(t - c.d + 2.0) * 3.0)
	for q in c.ins:
		var m: Transform3D = q[1]
		RenderingServer.instance_set_transform(q[0], Transform3D(m.basis.scaled_local(Vector3(1.0, maxf(h, 0.01), 1.0)), m.origin))

func _finir(c: Dictionary) -> void:
	c.t = c.d
	for q in c.ins: RenderingServer.instance_set_transform(q[0], q[1])
	for q in c.n: q[0].queue_free()
	if c.bras: c.bras[0].queue_free()
	L.erase(c)
## la gare change ou disparait pendant ses travaux : on ne touche plus a ses morceaux
func oublier(rids: Array) -> void:
	for c in L.duplicate():
		if c.ins.any(func(q): return q[0] in rids):
			c.ins = []
## elle est redessinee : les travaux continuent sur les nouveaux morceaux
func reprendre(cle: String, ins: Array) -> void:
	for c in L: if c.cle == cle: c.ins = ins; _poser(c)

func _process(dt: float) -> void:
	# une image lente (la voie se calcule) ne doit pas faire sauter le chantier
	dt = minf(dt, 0.1)
	for c in L.duplicate():
		c.t += dt
		c.pous -= dt
		if c.pous < 0.0 and c.t < c.d - 1.5:
			# un peu de poussiere
			c.pous = 0.55
			var r: Rect2 = c.r
			li.fum.nuage(c.o + c.D * randf_range(r.position.x, r.end.x) * 0.8 + c.S * lerpf(r.position.y, r.end.y, randf()))
		if c.t >= c.d: _finir(c)
		else: _poser(c)
