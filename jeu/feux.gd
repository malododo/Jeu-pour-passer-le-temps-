extends Node3D
## Les feux de signalisation, aux grands carrefours des villes. Ils arrivent peu a peu, de 1935 dans les grandes villes a 1980 ailleurs.
## Autos, bus de la compagnie et joueur : tout le monde s'arrete au rouge. Un feu grille au volant coute une amende.
const Hab := preload("res://habitacle.gd")
var li: Node3D
var jeu: Node3D
var pa: Node
const FACE := Basis(Vector3(-1, 0, 0), Vector3(0, 1, 0), Vector3(0, 0, -1))
const VERT := 11.0
const ORANGE := 2.4
const ROUGE := 1.4             # tout le monde au rouge : le carrefour se vide
const CYCLE := (VERT + ORANGE + ROUGE) * 2.0
var L := []                    # {c, an, t0, B: [{d (vers le carrefour), p (ligne d'arret), l (demi-chaussee), g (groupe 0 ou 1), m (place du mat)}]}
var pres := []                 # les carrefours proches de l'oeil ou du joueur
var tache := -1
var n := {}
var temps := 0.0
var clic := 0.0
var amendes := 0

static func _c(h: String) -> Color: return Color(Color(h).srgb_to_linear(), 1.0)

func _choisir() -> void:
	var re: RefCounted = li.re
	var du := {}
	for e in re.ne:
		for f in 2:
			var i: int = re.rues[e * 8 + f]
			if not du.has(i): du[i] = []
			du[i].append([e, f])
	var C := []
	for i in du:
		var B: Array = du[i]
		if B.size() < 3 or B.size() > 5: continue
		var c: Vector3 = re.noeuds[i]
		if c.y < 0.8: continue
		var k: int = li.ville_en(c.x, c.z)
		if k < 0: continue
		var v: Dictionary = li.villes[k]
		var loin := Vector2(c.x - v.x, c.z - v.z).length() / maxf(60.0, v.Rs)
		if loin > 0.85 or v.Rs < 190.0: continue
		var larges := 0; var ok := true; var bras := []
		for b in B:
			if re.rues[b[0] * 8 + 4] & 256 or re.longueur(b[0]) < 24.0: ok = false; break
			if re.rang(b[0]) <= 2: larges += 1
			var q: Dictionary = re.place(b[0], 12.0 if b[1] == 0 else re.longueur(b[0]) - 12.0)
			var r := Vector2(q.p.x - c.x, q.p.z - c.z)
			if r.length() < 6.0: ok = false; break
			bras.append([r.angle(), re.largeur(b[0]), b])
		if not ok or larges < 2: continue
		bras.sort_custom(func(x, y): return x[0] < y[0])
		for a in bras.size(): if fposmod(bras[(a + 1) % bras.size()][0] - bras[a][0], TAU) < 0.7: ok = false
		if ok: C.append([loin - larges * 0.12 - minf(v.Rs, 1200.0) / 4000.0, c, bras, i, v.Rs])
	C.sort_custom(func(x, y): return x[0] < y[0])
	var G := {}; var o := []
	for q in C:
		var c: Vector3 = q[1]
		var g := Vector2i(int(c.x / 130.0), int(c.z / 130.0)); var ok := true
		for i in [-1, 0, 1]: for j in [-1, 0, 1]:
			for z in G.get(g + Vector2i(i, j), []): if Vector2(z.x - c.x, z.z - c.z).length() < 125.0: ok = false
		if not ok: continue
		var A: Array = q[2]; var bras := []
		# deux groupes : la rue la plus droite d'un cote, les autres de l'autre
		var m0 := 0; var m1 := 1; var md := 0.0
		for i in A.size(): for j in range(i + 1, A.size()):
			var e := absf(angle_difference(A[i][0], A[j][0]))
			if e > md: md = e; m0 = i; m1 = j
		for i in A.size():
			var rs := 5.0
			for j in A.size():
				if j != i: rs = maxf(rs, minf(13.0, float(A[j][1]) / maxf(0.45, absf(sin(A[i][0] - A[j][0]))) + 1.2))
			var e: int = A[i][2][0]
			if re.longueur(e) < rs + 12.0: ok = false; break
			var z: Dictionary = re.place(e, rs if A[i][2][1] == 0 else re.longueur(e) - rs)
			var d: Vector3 = Vector3(c.x - z.p.x, 0, c.z - z.p.z).normalized()
			var u: Vector3 = z.dir if z.dir.dot(d) > 0.0 else -z.dir
			u = Vector3(u.x, 0, u.z).normalized()
			var l: float = A[i][1]
			var p: Vector3 = z.p + u.cross(Vector3.UP) * maxf(2.4, l - 0.55)
			p.y = maxf(li.rail.haut(p.x, p.z), z.p.y)
			bras.append({"d": u, "p": z.p, "l": l, "g": 0 if i == m0 or i == m1 else 1, "m": p})
		if not ok: continue
		if not G.has(g): G[g] = []
		G[g].append(c)
		var h := absi(hash([q[3], 11]))
		o.append({"c": c, "an": (1935 if q[4] > 700.0 else 1950 if q[4] > 400.0 else 1960) + h % 21, "t0": fmod(h * 0.37, CYCLE), "B": bras})
	call_deferred("_recevoir", o)
func _recevoir(o: Array) -> void:
	if tache >= 0: WorkerThreadPool.wait_for_task_completion(tache)
	tache = -2
	# un rond-point n'a pas besoin de feux
	L = o.filter(func(q): return not li.rnd.L.any(func(r): return r.c.distance_to(q.c) < 60.0))

## 0 vert, 1 orange, 2 rouge
func couleur(q: Dictionary, g: int) -> int:
	var t := fposmod(temps + q.t0 - g * CYCLE * 0.5, CYCLE)
	return 0 if t < VERT else 1 if t < VERT + ORANGE else 2

## la distance libre jusqu'a la ligne d'arret, pour celui qui arrive devant un feu rouge ; 1e9 si rien ne l'arrete
func libre(p: Vector3, d: Vector3, v := 0.0) -> float:
	var m := 1e9
	for q in pres:
		var r: Vector3 = q.c - p
		if absf(r.x) + absf(r.z) > 95.0 or absf(r.y) > 6.0: continue
		for b in q.B:
			if d.dot(b.d) < 0.7: continue
			var a: Vector3 = b.p - p
			var av: float = a.dot(b.d)
			if av < -0.5 or absf(a.x * b.d.z - a.z * b.d.x) > b.l + 1.0: continue
			var k := couleur(q, b.g)
			# a l'orange, on passe si l'on ne peut plus s'arreter doucement
			if k == 2 or k == 1 and av > v * v / 5.0 + 1.0: m = minf(m, maxf(0.0, av - 1.0))
	return m

func _nuee(f) -> MultiMesh:
	var m: MeshInstance3D = f.fini(jeu.monde.mat_arbre)
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.mesh = m.mesh
	m.free()
	var i := MultiMeshInstance3D.new()
	i.multimesh = mm
	i.material_override = jeu.monde.mat_arbre
	i.custom_aabb = AABB(Vector3(-1e5, -1e3, -1e5), Vector3(2e5, 2e3, 2e5))
	add_child(i)
	return mm
func _lampe(f, co: Color) -> void:
	var mm: MultiMesh = _nuee(f)
	var ma := StandardMaterial3D.new()
	ma.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	ma.albedo_color = co
	get_child(-1).material_override = ma
	get_child(-1).cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	n[["v", "o", "r"][n.size() - 3]] = mm
func _formes() -> void:
	var noir := _c("2b3335"); var gris := _c("5d6a6c"); var vert := _c("2f5a4a"); var creme := _c("f3ead2")
	# le mat a sa boite ronde a trois lanternes, et une petite boite a hauteur d'yeux
	var f = Hab.Forme.new()
	f.boite(Vector3(0, 0.10, 0), Vector3(0.42, 0.34, 0.42), 0.12, gris)
	f.tube(Vector3(0, 0.2, 0), Vector3(0, 2.55, 0), 0.075, 0.065, vert)
	f.boite(Vector3(0, 3.02, 0.02), Vector3(0.46, 1.22, 0.32), 0.15, noir)
	f.boite(Vector3(0, 1.50, 0.08), Vector3(0.20, 0.46, 0.16), 0.07, noir)
	for i in 3:
		var y := 3.40 - i * 0.38
		f.boite(Vector3(0, y + 0.155, 0.26), Vector3(0.36, 0.05, 0.24), 0.02, noir)
		f.disque(Vector3(0, y, 0.186), 0.135, _c("4a5254"), FACE)
		f.disque(Vector3(0, 1.64 - i * 0.14, 0.165), 0.045, _c("4a5254"), FACE)
	n.mat = _nuee(f)
	# l'ancien : un poteau raye et une lanterne pendue, jusque dans les annees 60
	f = Hab.Forme.new()
	f.boite(Vector3(0, 0.10, 0), Vector3(0.46, 0.34, 0.46), 0.12, gris)
	for i in 6: f.tube(Vector3(0, 0.2 + i * 0.4, 0), Vector3(0, 0.6 + i * 0.4, 0), 0.085, 0.085, creme if i % 2 else _c("c8452f"))
	f.boite(Vector3(0, 3.02, 0.02), Vector3(0.50, 1.24, 0.36), 0.18, _c("3f6b5a"))
	f.boite(Vector3(0, 3.70, 0.02), Vector3(0.62, 0.12, 0.48), 0.05, _c("3f6b5a"))
	for i in 3:
		var y := 3.40 - i * 0.38
		f.boite(Vector3(0, y + 0.155, 0.28), Vector3(0.36, 0.05, 0.24), 0.02, _c("3f6b5a"))
		f.disque(Vector3(0, y, 0.206), 0.135, _c("4a5254"), FACE)
	n.vieux = _nuee(f)
	# la ligne d'arret et les bandes du passage pieton : un metre de large, tirees sur la chaussee
	f = Hab.Forme.new()
	f.boite(Vector3(0, 0, 0), Vector3(1.0, 0.03, 1.0), 0.01, _c("f4f0e4"))
	n.trait = _nuee(f)
	for i in 3:
		var y := 2.64 + i * 0.38
		f = Hab.Forme.new()
		f.disque(Vector3(0, y, 0.222), 0.125, Color.WHITE, FACE)
		f.disque(Vector3(0, 1.36 + i * 0.14, 0.172), 0.04, Color.WHITE, FACE)
		_lampe(f, [Color("37e07a"), Color("ffb52e"), Color("ff3a28")][i])

func _process(dt: float) -> void:
	if li == null or jeu == null or jeu.monde == null or not pa.en_jeu or not li.rail.pret or not li.re.pret or li.rnd == null: return
	if tache == -1 and li.rnd.tache == -2: tache = WorkerThreadPool.add_task(_choisir)
	if tache != -2: return
	if pa.vitesse > 0 or jeu.mode == "auto": temps += dt
	var c: Vector3 = jeu.cam.global_position
	visible = jeu.papier < 0.5 and c.y < 900.0
	clic -= dt
	if clic <= 0.0:
		clic = 0.5
		var an: int = pa.an()
		pres = L.filter(func(q): return q.an <= an and Vector2(q.c.x - c.x, q.c.z - c.z).length() < 700.0) if visible else []
	if not visible and n.is_empty(): return
	if n.is_empty(): _formes()
	var T := {"mat": [], "vieux": [], "trait": [], "v": [], "o": [], "r": []}
	for q in pres:
		var proche: bool = Vector2(q.c.x - c.x, q.c.z - c.z).length() < 420.0
		for b in q.B:
			var B := Basis(b.d.cross(Vector3.UP) * -1.0, Vector3.UP, -b.d)
			B.x = Vector3.UP.cross(B.z)
			var X := Transform3D(B, b.m)
			(T.vieux if pa.an() < 1965 else T.mat).append(X)
			T[["v", "o", "r"][couleur(q, b.g)]].append(X)
			if not proche: continue
			# la moitie droite de la rue porte la ligne, les bandes vont d'un trottoir a l'autre
			var dr: Vector3 = b.d.cross(Vector3.UP); var ch: float = maxf(2.2, b.l - 1.35)
			var y := Vector3(0, 0.055, 0)
			T["trait"].append(Transform3D(Basis(dr * ch, Vector3.UP, b.d * 0.34), b.p - b.d * 0.45 + dr * ch * 0.5 + y))
			if pa.an() >= 1950:
				var nb := int(ch * 2.0 / 1.0)
				for i in nb: T["trait"].append(Transform3D(Basis(dr * 0.5, Vector3.UP, b.d * 2.3), b.p + b.d * 1.95 + dr * ((i + 0.5) * ch * 2.0 / nb - ch) + y))
	for z in T:
		var m: MultiMesh = n[z]
		if m.instance_count < T[z].size(): m.instance_count = T[z].size() + 24
		for i in T[z].size(): m.set_instance_transform(i, T[z][i])
		m.visible_instance_count = T[z].size()

## --- le joueur au volant : passer la ligne au rouge coute une amende ---
var arrive := {}               # le feu que l'on a devant soi : {q, b, av}
var repit := 0.0
func _physics_process(dt: float) -> void:
	repit = maxf(0.0, repit - dt)
	if jeu == null or jeu.mode != "auto" or not is_instance_valid(jeu.auto) or jeu.auto == null: arrive = {}; return
	var p: Vector3 = jeu.auto.global_position; var d: Vector3 = jeu.auto.global_basis.z
	var s: float = jeu.auto.vitesse()
	if arrive.size():
		var av: float = (arrive.b.p - p).dot(arrive.b.d)
		if av < -0.6:
			var grille: bool = couleur(arrive.q, arrive.b.g) == 2 and arrive.av >= -0.6 and s > 1.5 and repit <= 0.0
			arrive = {}
			if grille: _amende()
			return
		arrive.av = av
		if av > 40.0 or d.dot(arrive.b.d) < 0.3 or absf((arrive.b.p - p).dot(arrive.b.d.cross(Vector3.UP))) > arrive.b.l + 2.0: arrive = {}
		return
	for q in pres:
		var r: Vector3 = q.c - p
		if absf(r.x) + absf(r.z) > 60.0 or absf(r.y) > 6.0: continue
		for b in q.B:
			var a: Vector3 = b.p - p; var av := a.dot(b.d)
			if d.dot(b.d) > 0.6 and av > 0.0 and av < 35.0 and absf(a.dot(b.d.cross(Vector3.UP))) < b.l + 1.0: arrive = {"q": q, "b": b, "av": av}; return
func _amende() -> void:
	repit = 6.0; amendes += 1
	# le prix suit l'epoque ; en bus, c'est la compagnie qui paie et les voyageurs n'aiment pas
	var an: int = pa.an()
	var prix: float = 20.0 if an < 1950 else 45.0 if an < 1970 else 90.0
	pa.payer(prix, "event")
	var bus: bool = jeu.bus != null and jeu.bus.en_cours()
	jeu.dire("Feu rouge grillé : %d € d’amende" % int(prix), "mal")
	pa.notifier("Feu rouge grillé%s : %d € d’amende" % [" avec un bus" if bus else "", int(prix)], "mal")
