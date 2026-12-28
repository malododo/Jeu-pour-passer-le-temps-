extends Node3D
const Carte := preload("res://carte.gd")
## Les betes des champs : vaches, moutons, chevaux, chevres et taureaux, selon la region. Elles broutent, relevent la tete, font quelques pas.
## Un troupeau n'existe que pres de la camera ; il est toujours au meme endroit, et les vaches rentrent a l'etable l'hiver.
var li: Node3D
var jeu: Node3D
var pa: Node
const Trait := preload("res://gares.gd").Trait
const CASE := 256.0
const LOIN := 900.0
## region -> [[espece, robe, chance], ...]
const PAYS := {
	"nor": [["vache", "normande", 0.7], ["cheval", "gris", 0.15], ["mouton", "blanc", 0.15]],
	"idf": [["mouton", "blanc", 0.4], ["vache", "noire", 0.4], ["cheval", "bai", 0.2]],
	"cha": [["mouton", "blanc", 0.4], ["vache", "noire", 0.6]],
	"cen": [["vache", "charolaise", 0.45], ["vache", "rousse", 0.25], ["mouton", "noir", 0.3]],
	"rho": [["vache", "charolaise", 0.6], ["chevre", "brune", 0.2], ["cheval", "bai", 0.2]],
	"alp": [["vache", "rousse", 0.5], ["mouton", "blanc", 0.3], ["chevre", "brune", 0.2]],
	"pro": [["mouton", "blanc", 0.4], ["chevre", "blanche", 0.25], ["cheval", "blanc", 0.2], ["vache", "taureau", 0.15]],
	"azu": [["mouton", "blanc", 0.5], ["chevre", "blanche", 0.5]]}
var T := {}                # case -> troupeau {mm, i, L}, ou null
var modeles := {}
var mat: ShaderMaterial
var tic := 0
var file := []

static func _c(h: String) -> Color: return Color(Color(h).srgb_to_linear(), 1.0)
class Bete:
	var t := Trait.new()
	var uv := PackedVector2Array(); var uv2 := PackedVector2Array()
	func piece(p: float, ax: float, ay: float) -> void:
		while uv.size() < t.m.P_.size(): uv.append(Vector2(p, ay)); uv2.append(Vector2(ax, 0))
	## les volumes qui se touchent ne forment qu'une seule bete : la lumiere passe de l'un a l'autre sans couture
	func fondre(r := 0.17) -> void:
		var P: PackedVector3Array = t.m.P_; var N: PackedVector3Array = t.m.N; var K: PackedColorArray = t.m.C
		var H := {}
		for i in P.size():
			var c := Vector3i((P[i] / r).floor())
			if not H.has(c): H[c] = PackedInt32Array()
			H[c].append(i)
		var o := N.duplicate()
		for i in P.size():
			var c := Vector3i((P[i] / r).floor()); var s := N[i] * 0.35
			for x in [-1, 0, 1]: for y in [-1, 0, 1]: for z in [-1, 0, 1]:
				for j: int in H.get(c + Vector3i(x, y, z), PackedInt32Array()):
					if uv[j].x != uv[i].x or absf(K[j].r - K[i].r) + absf(K[j].g - K[i].g) > 0.02: continue
					var d := P[i].distance_to(P[j])
					if d < r and N[i].dot(N[j]) > -0.2: s += N[j] * (1.0 - d / r)
			o[i] = s.normalized() if s.length() > 0.01 else N[i]
		t.m.N = o
	func fini() -> ArrayMesh:
		fondre()
		var a := []; a.resize(Mesh.ARRAY_MAX)
		a[Mesh.ARRAY_VERTEX] = t.m.P_; a[Mesh.ARRAY_NORMAL] = t.m.N; a[Mesh.ARRAY_COLOR] = t.m.C; a[Mesh.ARRAY_INDEX] = t.m.I
		a[Mesh.ARRAY_TEX_UV] = uv; a[Mesh.ARRAY_TEX_UV2] = uv2
		var m := ArrayMesh.new()
		m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a)
		return m
func _modele(e: String, robe: String) -> ArrayMesh:
	var cle := e + robe
	if modeles.has(cle): return modeles[cle]
	var b := Bete.new(); var t = b.t
	var noir := _c("2b2624"); var rose := _c("d9a196"); var corne := _c("e8dcc0")
	match e:
		"vache":
			var R: Array = {"normande": ["f2ead9", "7a4a2c"], "noire": ["f4f0e8", "2f2b2a"], "charolaise": ["efe3cb", "e6d6b8"], "rousse": ["a9592c", "8f4822"], "taureau": ["332c2b", "26201f"]}[robe]
			var k := _c(R[0]); var ta := _c(R[1])
			t.bloc(Vector3(0, 1.02, 0), Vector3(1.75, 0.84, 0.80), 0.36, k)
			t.bloc(Vector3(-0.55, 1.16, 0), Vector3(0.70, 0.66, 0.84), 0.30, ta if robe in ["normande", "noire"] else k)
			t.bloc(Vector3(0.52, 1.08, 0.22), Vector3(0.62, 0.52, 0.46), 0.22, ta)
			t.bloc(Vector3(0.10, 0.92, -0.30), Vector3(0.52, 0.44, 0.28), 0.13, ta)
			if robe != "taureau": t.bloc(Vector3(-0.42, 0.60, 0), Vector3(0.36, 0.26, 0.34), 0.12, rose)
			b.piece(0, 0, 0)
			t.bloc(Vector3(0.98, 1.26, 0), Vector3(0.55, 0.40, 0.36), 0.17, k)
			t.bloc(Vector3(1.30, 1.32, 0), Vector3(0.46, 0.36, 0.34), 0.15, ta if robe != "charolaise" else k)
			t.bloc(Vector3(1.52, 1.24, 0), Vector3(0.20, 0.24, 0.28), 0.09, rose if robe != "taureau" else noir)
			for s: float in [-1.0, 1.0]:
				t.bloc(Vector3(1.14, 1.44, s * 0.24), Vector3(0.12, 0.10, 0.24), 0.05, ta)
				t.tube(Vector3(1.20, 1.46, s * 0.12), Vector3(1.26, 1.64 if robe != "taureau" else 1.76, s * (0.22 if robe != "taureau" else 0.30)), 0.035, corne, 6, 0.015)
				t.bloc(Vector3(1.40, 1.40, s * 0.15), Vector3(0.06, 0.07, 0.05), 0.02, noir)
			b.piece(1, 0.80, 1.18)
			_pattes(b, 0.62, 0.72, 0.26, 0.085, k, noir)
			t.tube(Vector3(-0.86, 1.30, 0), Vector3(-1.02, 0.66, 0), 0.03, k, 5); t.bloc(Vector3(-1.03, 0.58, 0), Vector3(0.09, 0.20, 0.09), 0.04, ta)
			b.piece(6, -0.86, 1.30)
		"mouton":
			var k := _c("f3ecdc") if robe == "blanc" else _c("5a4a40"); var tt := _c("3a312d") if robe == "noir" else _c("e4d3b8")
			t.bloc(Vector3(0, 0.62, 0), Vector3(1.02, 0.60, 0.62), 0.29, k)
			for q in [[-0.30, 0.80, 0.16], [0.05, 0.84, -0.14], [0.30, 0.78, 0.12], [-0.42, 0.58, -0.10], [0.34, 0.56, -0.18], [-0.05, 0.60, 0.26]]: t.bloc(Vector3(q[0], q[1], q[2]), Vector3(0.40, 0.34, 0.36), 0.16, k)
			b.piece(0, 0, 0)
			t.bloc(Vector3(0.60, 0.82, 0), Vector3(0.34, 0.26, 0.24), 0.11, tt); t.bloc(Vector3(0.50, 0.92, 0), Vector3(0.28, 0.20, 0.28), 0.10, k)
			for s: float in [-1.0, 1.0]: t.bloc(Vector3(0.52, 0.84, s * 0.17), Vector3(0.09, 0.07, 0.16), 0.03, tt); t.bloc(Vector3(0.68, 0.87, s * 0.10), Vector3(0.04, 0.05, 0.04), 0.015, noir)
			b.piece(1, 0.42, 0.74)
			_pattes(b, 0.32, 0.42, 0.18, 0.045, tt, noir)
			t.bloc(Vector3(-0.56, 0.66, 0), Vector3(0.14, 0.22, 0.12), 0.05, k); b.piece(6, -0.50, 0.74)
		"chevre":
			var k := _c("f5f1e6") if robe == "blanche" else _c("9a6238")
			t.bloc(Vector3(0, 0.66, 0), Vector3(0.95, 0.42, 0.40), 0.19, k); b.piece(0, 0, 0)
			t.bloc(Vector3(0.50, 0.90, 0), Vector3(0.22, 0.44, 0.20), 0.09, k, Basis(Vector3(0, 0, 1), -0.5)); t.bloc(Vector3(0.70, 1.06, 0), Vector3(0.32, 0.20, 0.18), 0.08, k)
			t.bloc(Vector3(0.80, 0.90, 0), Vector3(0.06, 0.16, 0.06), 0.025, _c("e8dcc0"))
			for s: float in [-1.0, 1.0]: t.tube(Vector3(0.62, 1.14, s * 0.05), Vector3(0.48, 1.36, s * 0.10), 0.025, _c("8f8468"), 6, 0.010); t.bloc(Vector3(0.62, 1.06, s * 0.13), Vector3(0.08, 0.06, 0.14), 0.025, k); t.bloc(Vector3(0.74, 1.10, s * 0.08), Vector3(0.04, 0.05, 0.04), 0.015, noir)
			b.piece(1, 0.40, 0.76)
			_pattes(b, 0.34, 0.50, 0.13, 0.04, k, noir)
			t.bloc(Vector3(-0.50, 0.84, 0), Vector3(0.12, 0.18, 0.08), 0.035, k); b.piece(6, -0.46, 0.78)
		_:
			var k := _c({"bai": "8a5230", "gris": "b9b4aa", "blanc": "f1ede2"}[robe]); var cr := _c({"bai": "2e211b", "gris": "6d6962", "blanc": "e0d9c8"}[robe])
			# un cheval trapu et rond : gros ventre, croupe et poitrail bombes, encolure epaisse
			t.bloc(Vector3(0, 1.10, 0), Vector3(1.50, 0.82, 0.78), 0.38, k); t.bloc(Vector3(-0.50, 1.20, 0), Vector3(0.78, 0.80, 0.80), 0.38, k); t.bloc(Vector3(0.52, 1.14, 0), Vector3(0.66, 0.80, 0.72), 0.34, k); b.piece(0, 0, 0)
			t.tube(Vector3(0.58, 1.22, 0), Vector3(1.02, 1.80, 0), 0.31, k, 14, 0.19)
			t.bloc(Vector3(1.04, 1.84, 0), Vector3(0.42, 0.40, 0.36), 0.18, k); t.bloc(Vector3(1.30, 1.74, 0), Vector3(0.50, 0.30, 0.28), 0.14, k); t.bloc(Vector3(1.50, 1.69, 0), Vector3(0.22, 0.26, 0.27), 0.11, cr)
			for q in [[0.42, 1.56, 0.20], [0.56, 1.74, 0.21], [0.72, 1.92, 0.20], [0.90, 2.04, 0.17], [1.10, 2.02, 0.12]]: t.bloc(Vector3(q[0], q[1], 0), Vector3(q[2] * 1.7, q[2] * 1.9, q[2] * 1.1), q[2] * 0.55, cr)
			for s: float in [-1.0, 1.0]: t.bloc(Vector3(0.98, 2.09, s * 0.12), Vector3(0.10, 0.20, 0.08), 0.04, k); t.bloc(Vector3(1.20, 1.86, s * 0.155), Vector3(0.07, 0.09, 0.04), 0.02, noir); t.bloc(Vector3(1.56, 1.72, s * 0.09), Vector3(0.05, 0.05, 0.04), 0.02, noir)
			b.piece(1, 0.58, 1.22)
			_pattes(b, 0.52, 0.80, 0.24, 0.105, k, cr)
			t.bloc(Vector3(-0.92, 1.14, 0), Vector3(0.22, 0.46, 0.22), 0.10, cr); t.bloc(Vector3(-0.98, 0.80, 0), Vector3(0.24, 0.52, 0.22), 0.10, cr); b.piece(6, -0.84, 1.36)
	modeles[cle] = b.fini()
	return modeles[cle]
func _pattes(b: Bete, x: float, y: float, z: float, r: float, k: Color, sab: Color) -> void:
	var p := 2.0
	for sx: float in [1.0, -1.0]:
		for sz: float in [-1.0, 1.0]:
			b.t.tube(Vector3(sx * x, y + 0.10, sz * z), Vector3(sx * x, 0.10, sz * z), r * 1.15, k, 8, r * 0.85)
			b.t.bloc(Vector3(sx * x + 0.015, 0.06, sz * z), Vector3(r * 2.3, 0.13, r * 2.2), 0.045, sab)
			b.piece(p, sx * x, y); p += 1.0

func _process(dt: float) -> void:
	if jeu == null or jeu.monde == null or not li.rail.pret or not li.re.pret: return
	var c: Vector3 = jeu.cam.global_position
	if c.y > 1100.0:
		if T.size() and tic % 30 == 0: vider()
		tic += 1
		return
	tic += 1
	if tic % 12 == 0:
		var v: Vector3 = c if jeu.mode != "carte" else jeu.cible
		var ci := Vector2i(floori(v.x / CASE), floori(v.z / CASE)); var n := ceili(LOIN / CASE)
		file.clear()
		for i in range(-n, n + 1):
			for j in range(-n, n + 1):
				var k := ci + Vector2i(i, j)
				if not T.has(k) and Vector2(i, j).length() * CASE < LOIN: file.append(k)
		for k in T.keys(): if Vector2(k - ci).length() * CASE > LOIN + CASE * 1.5: _oter(k)
		file.sort_custom(func(a, b): return (a - ci).length_squared() < (b - ci).length_squared())
	# deux cases par image au plus : jamais d'a-coup
	for i in 2: if file.size(): _naitre(file.pop_front())
	for k in T:
		if T[k] != null: _vivre(T[k], dt, c)

func vider() -> void: for k in T.keys(): _oter(k)
func _oter(k: Vector2i) -> void:
	if T[k] != null: T[k].i.queue_free()
	T.erase(k)
func _exit_tree() -> void: modeles.clear()

func bon(x: float, z: float) -> bool:
	if x < 60.0 or z < 60.0 or x > Carte.W - 60.0 or z > Carte.H - 60.0 or li.rail.drap(x, z): return false
	var h: float = li.rail.haut(x, z)
	if h < 1.6 or absf(li.rail.haut(x + 5.0, z) - h) > 1.9 or absf(li.rail.haut(x, z + 5.0) - h) > 1.9: return false
	var k: Color = jeu.monde.teinte(x, z)
	return k.g > k.b * 1.25 and k.g > k.r * 0.96
func _naitre(k: Vector2i) -> void:
	T[k] = null
	var r := RandomNumberGenerator.new(); r.seed = hash([k.x, k.y, 1917])
	if r.randf() > 0.40: return
	var ce := Vector2((k.x + r.randf_range(0.25, 0.75)) * CASE, (k.y + r.randf_range(0.25, 0.75)) * CASE)
	if not bon(ce.x, ce.y): return
	var L: Array = PAYS.get(li.rail.ouv.region(ce.x, ce.y), PAYS.idf); var d := r.randf(); var q: Array = L[0]
	for e in L:
		if d < e[2]: q = e; break
		d -= e[2]
	var mois: int = posmod(int(li.pa.g.get("mois", 5)), 12) if li.pa.en_jeu else 5
	if q[0] == "vache" and q[1] != "taureau" and mois in [11, 0, 1]: return
	var n: int = r.randi_range(4, 9) if q[0] in ["vache", "cheval"] else r.randi_range(9, 22)
	if q[0] == "cheval": n = mini(n, 5)
	var B := []
	for i in n * 3:
		if B.size() >= n: break
		var ra: float = r.randf_range(2.0, 34.0 if q[0] != "mouton" else 20.0); var a := r.randf() * TAU
		var x := ce.x + cos(a) * ra; var z := ce.y + sin(a) * ra
		if not bon(x, z) or li.re.accrocher(x, z, 9.0).size() or li.rail.rail_pres(x, z, 8.0).size(): continue
		if B.any(func(o): return Vector2(o.x - x, o.z - z).length() < (2.6 if q[0] in ["vache", "cheval"] else 1.3)): continue
		B.append({"x": x, "z": z, "a": r.randf() * TAU, "t": r.randf() * 9.0, "e": r.randi() % 3, "h": r.randf(), "k": r.randf_range(0.90, 1.08) * (0.62 if i % 5 == 4 else 1.0), "b": r.randf(), "p": 0.0, "m": 0.0})
	if B.size() < 3: return
	if mat == null: mat = ShaderMaterial.new(); mat.shader = load("res://bete.gdshader")
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D; mm.use_custom_data = true
	mm.mesh = _modele(q[0], q[1]); mm.instance_count = B.size()
	var i := MultiMeshInstance3D.new()
	i.multimesh = mm; i.material_override = mat; i.visibility_range_end = 800.0
	i.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	add_child(i)
	T[k] = {"i": i, "mm": mm, "L": B, "c": Vector3(ce.x, li.rail.haut(ce.x, ce.y), ce.y), "v": 0.5 if q[0] in ["vache", "mouton"] else 0.8, "f": 0}
	for j in B.size(): _poser(T[k], j)
func _poser(t: Dictionary, j: int) -> void:
	var b: Dictionary = t.L[j]
	var y: float = li.rail.haut(b.x, b.z)
	t.mm.set_instance_transform(j, Transform3D(Basis(Vector3.UP, b.a).scaled(Vector3.ONE * b.k), Vector3(b.x, y, b.z)))
	t.mm.set_instance_custom_data(j, Color(b.b, b.p, b.m, b.h))
## 0 et 1 : brouter, tete en bas ; 2 : regarder ; 3 : marcher un peu
func _vivre(t: Dictionary, dt: float, c: Vector3) -> void:
	var d: float = c.distance_to(t.c)
	if d > 260.0: return
	t.f += 1
	for j in t.L.size():
		var b: Dictionary = t.L[j]
		b.t -= dt
		if b.t <= 0.0:
			b.e = (b.e + 1 + (j + t.f) % 3) % 4
			b.t = 2.6 if b.e == 3 else 4.0 + b.h * 7.0
			if b.e == 3: b.v = b.a + (b.h - 0.5) * 2.4
		var bas: float = 1.0 if b.e < 2 else 0.0
		var but := absf(b.b - bas) > 0.01
		b.b = move_toward(b.b, bas, dt * 0.9)
		if b.e == 3:
			b.a = lerp_angle(b.a, b.v, dt * 1.4)
			var x: float = b.x + cos(b.a) * t.v * dt; var z: float = b.z - sin(b.a) * t.v * dt
			if bon(x, z) and Vector2(x - t.c.x, z - t.c.z).length() < 44.0: b.x = x; b.z = z; b.p = fmod(b.p + dt * 6.0, TAU); b.m = move_toward(b.m, 0.42, dt * 2.0)
			else: b.v = atan2(-(t.c.z - z), t.c.x - x)
		elif b.m > 0.0: b.m = move_toward(b.m, 0.0, dt * 2.0)
		elif not but: continue
		_poser(t, j)
