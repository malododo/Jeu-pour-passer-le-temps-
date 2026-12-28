extends Node3D
## La campagne de tout pres : touffes d'herbe, bles, fleurs des champs et cailloux ronds, dans les quarante-cinq metres autour de l'oeil.
## La couleur vient du sol : chaque pre garde sa teinte. Rien ne pousse sur une rue, une voie, une place ou une maison.
var li: Node3D
var jeu: Node3D
var pa: Node
const CASE := 14.0
const RAYON := 46.0
const PAR_CASE := 230
var formes := []           # herbe, ble, fleurs, cailloux
var mat: ShaderMaterial
var la := {}               # case -> [[multimesh, instance]]
var tache := -1
var voulue := Vector2i.ZERO
var recu = null
var part := 1.0

class Brins:
	var p := PackedVector3Array(); var n := PackedVector3Array(); var c := PackedColorArray(); var ix := PackedInt32Array()
	func brin(b: Vector3, d: Vector3, l: float, h: float, pli: float, k: Color) -> void:
		# un brin plat a pointe ronde, qui se couche un peu
		var s := p.size(); var t := Vector3(-d.z, 0, d.x) * l
		var m := b + Vector3(0, h * 0.55, 0) + d * pli * 0.30; var e := b + Vector3(0, h * 0.90, 0) + d * pli * 0.80; var f := b + Vector3(0, h, 0) + d * pli
		p.append_array([b - t, b + t, m + t * 0.92, m - t * 0.92, e + t * 0.55, e - t * 0.55, f])
		for i in 7: n.append(Vector3.UP); c.append(k * [0.74, 0.74, 0.96, 0.96, 1.12, 1.12, 1.18][i])
		ix.append_array([s, s + 1, s + 2, s, s + 2, s + 3, s + 3, s + 2, s + 4, s + 3, s + 4, s + 5, s + 5, s + 4, s + 6])
	func boule(o: Vector3, r: Vector3, k: Color, a := 6, e := 3) -> void:
		var s := p.size()
		for i in e + 1:
			var ph := PI * (float(i) / e - 0.5)
			for j in a:
				var th := TAU * j / a
				p.append(o + Vector3(cos(ph) * cos(th) * r.x, sin(ph) * r.y, cos(ph) * sin(th) * r.z)); n.append(Vector3.UP); c.append(k * lerpf(0.72, 1.10, float(i) / e))
		for i in e: for j in a:
			var q := s + i * a + j; var w := s + i * a + (j + 1) % a
			ix.append_array([q, w, w + a, q, w + a, q + a])
	func fini() -> ArrayMesh:
		var a := []; a.resize(Mesh.ARRAY_MAX)
		a[Mesh.ARRAY_VERTEX] = p; a[Mesh.ARRAY_NORMAL] = n; a[Mesh.ARRAY_COLOR] = c; a[Mesh.ARRAY_INDEX] = ix
		var m := ArrayMesh.new(); m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a)
		return m

func _ready() -> void:
	mat = ShaderMaterial.new(); mat.shader = load("res://herbe.gdshader")
	mat.set_shader_parameter("loin", RAYON)
	var r := RandomNumberGenerator.new(); r.seed = 11
	var b := Brins.new()
	for i in 17:
		var a := i * 2.4; var d := Vector3(cos(a), 0, sin(a))
		b.brin(d * r.randf_range(0.04, 0.46), d, r.randf_range(0.022, 0.036), r.randf_range(0.14, 0.34), r.randf_range(0.05, 0.18), Color(1, 1, 1))
	formes.append(b.fini())
	b = Brins.new()
	for i in 9:
		var a := i * 2.4 + 0.4; var d := Vector3(cos(a), 0, sin(a)); var o := d * r.randf_range(0.04, 0.42); var h := r.randf_range(0.62, 0.80)
		b.brin(o, d, 0.020, h, 0.09, Color(0.94, 0.90, 0.72))
		b.boule(o + d * 0.09 + Vector3(0, h + 0.09, 0), Vector3(0.042, 0.13, 0.042), Color(1.16, 1.02, 0.72), 5, 3)
	formes.append(b.fini())
	b = Brins.new()
	for i in 4:
		var a := i * 1.7; var d := Vector3(cos(a), 0, sin(a)); var o := d * r.randf_range(0.05, 0.28); var h := r.randf_range(0.24, 0.40)
		b.brin(o, d, 0.014, h, 0.03, Color(0.25, 0.42, 0.14))
		b.boule(o + d * 0.03 + Vector3(0, h + 0.01, 0), Vector3(0.062, 0.030, 0.062), Color(1, 1, 1), 6, 2)
	formes.append(b.fini())
	b = Brins.new()
	b.boule(Vector3(0, 0.05, 0), Vector3(0.24, 0.15, 0.19), Color(1, 1, 1), 9, 5); b.boule(Vector3(0.24, 0.02, 0.10), Vector3(0.11, 0.08, 0.10), Color(0.93, 0.93, 0.93), 7, 4)
	formes.append(b.fini())

func _process(_d: float) -> void:
	if li == null or jeu == null or jeu.monde == null or not li.rail.pret or not li.re.pret or not pa.en_jeu: return
	var e: Vector3 = jeu.cam.global_position
	var bas: bool = part > 0.01 and jeu.papier < 0.5 and e.y - li.rail.haut(e.x, e.z) < 38.0
	visible = bas
	if tache >= 0:
		if not WorkerThreadPool.is_task_completed(tache): return
		WorkerThreadPool.wait_for_task_completion(tache); tache = -1
		_poser(recu); recu = null
	if not bas:
		if la.size() and not visible: _vider()
		return
	var c := Vector2i(floori(e.x / CASE), floori(e.z / CASE)); var n := ceili(RAYON / CASE)
	for k in la.keys(): if absi(k.x - c.x) > n + 1 or absi(k.y - c.y) > n + 1: _oter(k)
	var bd := 1e9; var mieux := Vector2i(-1, -1)
	for i in range(-n, n + 1): for j in range(-n, n + 1):
		var k := c + Vector2i(i, j)
		if la.has(k): continue
		var d := Vector2((k.x + 0.5) * CASE - e.x, (k.y + 0.5) * CASE - e.z).length()
		if d < bd and d < RAYON + CASE * 0.5: bd = d; mieux = k
	if mieux.x < 0: return
	# le sol de cette case doit etre charge : c'est lui qui donne la couleur
	var im: Array = jeu.monde.image_en((mieux.x + 0.5) * CASE, (mieux.y + 0.5) * CASE)
	if im.is_empty(): return
	voulue = mieux
	# ce que les voies, les autoroutes et les ronds-points ont degage : releve ici, le fil ne touche pas a la liste
	var nu := {}; var M: Node3D = jeu.monde
	for i in 5: for j in 5:
		var q: int = M._case(mieux.x * CASE + i * 3.5, mieux.y * CASE + j * 3.5)
		if li.chp.semes.has(q) or M.degage.has(q) and not li.chp.a_moi.has(q): nu[q] = true
	tache = WorkerThreadPool.add_task(_semer.bind(mieux, im, nu))

func _oter(k: Vector2i) -> void:
	for q in la[k]: q.queue_free()
	la.erase(k)
func _vider() -> void: for k in la.keys(): _oter(k)
func refaire() -> void: _vider()

func _semer(k: Vector2i, qi: Array, nu: Dictionary) -> void:
	var r := RandomNumberGenerator.new(); r.seed = hash(k)
	var x0 := k.x * CASE; var z0 := k.y * CASE; var cx := x0 + CASE * 0.5; var cz := z0 + CASE * 0.5
	var T := [PackedFloat32Array(), PackedFloat32Array(), PackedFloat32Array(), PackedFloat32Array()]
	var rue: bool = li.re.accrocher(cx, cz, CASE * 0.72 + 9.0).size() > 0
	var mai: bool = jeu.monde.maisons_en(cx, cz, CASE * 0.75).size() > 0
	var rail_: bool = li.rail.rail_pres(cx, cz, CASE * 0.72 + 5.0).size() > 0
	var im: Image = qi[0]; var tt: float = qi[1]
	# des nappes : par endroits l'herbe est haute et serree, ailleurs rase
	var fl := r.randf(); var teinte_f: Color = [Color(0.80, 0.06, 0.04), Color(0.92, 0.90, 0.84), Color(0.88, 0.66, 0.08), Color(0.34, 0.24, 0.66)][r.randi() % 4]
	for i in int(PAR_CASE * part):
		var x := x0 + r.randf() * CASE; var z := z0 + r.randf() * CASE
		var h: float = li.rail.haut(x, z)
		if h < 0.9 or li.rail.drap(x, z) & 1 or nu.has(jeu.monde._case(x, z)): continue
		if rue:
			var q: Dictionary = li.re.accrocher(x, z, 9.0)
			if q.size() and q.d < li.re.largeur(q.e) + (2.4 if li.re.rang(q.e) <= 3 else 0.7): continue
		if mai and jeu.monde.maison_en(x, z, 0.5).size(): continue
		if rail_ and li.rail.rail_pres(x, z, 5.5).size(): continue
		var g := im.get_pixel(clampi(int(fposmod(x, tt) / tt * 127.0 + 0.5), 0, 127), clampi(int(fposmod(z, tt) / tt * 127.0 + 0.5), 0, 127))
		var ge := 0; var s := r.randf_range(0.75, 1.35)
		var vert: bool = g.g > g.r * 1.01 and g.g > g.b * 1.18
		var or_: bool = not vert and minf(g.r, g.g) - g.b > 0.30
		if or_: ge = 1
		elif vert:
			if fl < 0.28 and r.randf() < 0.22: ge = 2
			elif r.randf() < 0.012: ge = 3
		elif g.r > g.g * 1.12 and g.r - g.b > 0.10 and r.randf() < 0.05: ge = 3
		elif absf(g.r - g.g) < 0.05 and g.r - g.b < 0.20 and h > 260.0 and r.randf() < 0.25: ge = 3
		else: continue
		# la teinte du sol, reglee comme dans sol.gdshader
		var c := g.srgb_to_linear(); var l0 := c.r * 0.3 + c.g * 0.55 + c.b * 0.15
		var t := Color(clampf(lerpf(l0, c.r, 1.18) * 1.16, 0, 1), clampf(lerpf(l0, c.g, 1.18) * 1.16, 0, 1), clampf(lerpf(l0, c.b, 1.18) * 1.16, 0, 1)) * r.randf_range(0.90, 1.14)
		# une herbe en nappes : serree ici, rase un peu plus loin
		if ge == 0 and sin(x * 0.21 + 1.7 * sin(z * 0.13)) * sin(z * 0.19 + 1.3 * sin(x * 0.11)) < r.randf_range(-0.9, 0.35): continue
		if ge == 1: t = Color(0.62, 0.42, 0.12) * r.randf_range(0.92, 1.12)
		if ge == 2: t = teinte_f
		if ge == 3: t = Color(0.42, 0.39, 0.33) * r.randf_range(0.8, 1.2); s *= r.randf_range(0.6, 1.7)
		var a := r.randf() * TAU; var co := cos(a) * s; var si := sin(a) * s
		T[ge].append_array([co, 0, si, x - cx, 0, s * r.randf_range(0.85, 1.2), 0, h - 0.04, -si, 0, co, z - cz, t.r, t.g, t.b, 1.0])
	recu = [k, T]

func _poser(q: Array) -> void:
	var k: Vector2i = q[0]; var o := []
	for ge in 4:
		var b: PackedFloat32Array = q[1][ge]
		if b.is_empty(): continue
		var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.use_colors = true; mm.mesh = formes[ge]
		mm.instance_count = b.size() / 16; mm.buffer = b
		var i := MultiMeshInstance3D.new(); i.multimesh = mm; i.material_override = mat
		i.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; i.position = Vector3((k.x + 0.5) * CASE, 0, (k.y + 0.5) * CASE)
		add_child(i); o.append(i)
	if la.has(k): _oter(k)
	la[k] = o
func _exit_tree() -> void:
	if tache >= 0: WorkerThreadPool.wait_for_task_completion(tache)
