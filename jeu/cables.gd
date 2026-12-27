extends Node3D
## Funiculaires, cremaillere, telepheriques et remontees : ils roulent des le debut, changent de materiel avec les epoques,
## et leur concession s'achete.
var jeu: Node3D
var li: Node3D
var pa: Node
var L := []
var fixe := []         # par ligne : [epoque, instances de la ligne, instances des voitures, nom de la voiture]
var T := []
var derniere := {}     # ou se trouve une voiture de chaque ligne

func _ready() -> void:
	pa.nouveau_mois.connect(mois)
	L = li.sim.get("cables", [])
	for c in L:
		fixe.append([-1, [], [], ""])
		T.append(randf() * 40.0)

func a_moi(c: Dictionary) -> bool: return pa.g.get("cables", {}).has(c.id)
func ouvert(c: Dictionary) -> bool: return epoque(c) >= 0
func epoque(c: Dictionary) -> int:
	var an: int = pa.an() if pa.en_jeu else 1900
	if int(c.fin) > 0 and an >= int(c.fin): return -1
	var r := -1
	for i in c.D.size(): if an >= int(c.D[i][0]): r = i
	return r
func nom_voiture(c: Dictionary) -> String: return li.sim.cabn.get(c.D[maxi(0, epoque(c))][1], "")

func _ins(f: String, n: int, o: float, b: float) -> RID:
	var i := RenderingServer.instance_create2(li._forme(f, n), get_world_3d().scenario)
	RenderingServer.instance_geometry_set_material_override(i, jeu.monde.mat_modele.get_rid())
	RenderingServer.instance_geometry_set_shader_parameter(i, "teinte", Vector4(1, 1, 1, 1))
	RenderingServer.instance_geometry_set_shader_parameter(i, "fuseau", Vector4(0, 0, 1, 1))
	RenderingServer.instance_geometry_set_visibility_range(i, o, b, 0.0, 0.0, RenderingServer.VISIBILITY_RANGE_FADE_DISABLED)
	return i

func _vider(k: int) -> void:
	for t in [1, 2]:
		for i in fixe[k][t]: RenderingServer.free_rid(i)
		fixe[k][t] = []
	fixe[k][0] = -1
func _exit_tree() -> void: for k in fixe.size(): _vider(k)

func _pas(v: String) -> float: return 34.0 if v in ["oeuf", "cabine8"] else 20.0 if v == "perche" else 16.0
func _monter(k: int, e: int) -> void:
	_vider(k)
	var c: Dictionary = L[k]
	fixe[k][0] = e
	fixe[k][3] = c.D[e][1]
	for q in [[0, 0.0, 900.0], [1, 900.0, 5000.0]]:
		var i := _ins(c.D[e][2], q[0], q[1], q[2])
		RenderingServer.instance_set_transform(i, Transform3D(Basis(), Vector3(c.x, c.h, c.z)))
		fixe[k][1].append(i)
	var n := 1 if c.k == "crem" else 2
	if c.k == "sieg": n = int(c.L / _pas(fixe[k][3])) * 2
	for j in n: fixe[k][2].append(_ins("cabv_" + fixe[k][3], 0 if n < 3 else 1, 0.0, 1600.0))
	var p := PackedVector3Array([Vector3(c.x, 0, c.z), Vector3(c.x2, 0, c.z2)])
	if c.k in ["funi", "crem"]: jeu.monde.degager(p, 8.0)
	else:
		for f: float in [0.0, 1.0]: jeu.monde.degager(PackedVector3Array([p[0].lerp(p[1], f), p[0].lerp(p[1], f)]), 12.0)

func haut(c: Dictionary, s: float) -> float:
	var n: int = c.P.size() - 1
	var f := clampf(s / c.L * n, 0.0, n - 0.001)
	return lerpf(c.P[int(f)], c.P[int(f) + 1], f - int(f))
func _place(c: Dictionary, s: float, v: float, sens: float, dy: float, penche: bool) -> Transform3D:
	var u: Vector2 = Vector2(c.x2 - c.x, c.z2 - c.z) / c.L
	var pe: float = (haut(c, s + 2.2) - haut(c, s - 2.2)) / 4.4 if penche else 0.0
	var x := Vector3(u.x * sens, pe * sens, u.y * sens).normalized()
	var z := Vector3(-x.z, 0, x.x).normalized()
	return Transform3D(Basis(x, z.cross(x), z), Vector3(c.x + u.x * s - u.y * v, haut(c, s) + dy, c.z + u.y * s + u.x * v))

func _process(dt: float) -> void:
	if jeu.monde == null or not li.rail.pret: return
	var ca: Vector3 = jeu.cam.global_position
	var go: float = 1.0 if jeu.mode == "auto" else minf(3.0, pa.vitesse) if pa.en_jeu else 1.0
	for k in L.size():
		var c: Dictionary = L[k]
		var loin := Vector2((c.x + c.x2) * 0.5 - ca.x, (c.z + c.z2) * 0.5 - ca.z).length()
		var e := epoque(c) if loin < 5200.0 else -1
		if e != fixe[k][0]:
			if e < 0: _vider(k); continue
			_monter(k, e)
		if e < 0 or loin > 1900.0: continue
		var I: Array = fixe[k][2]
		var vo: String = fixe[k][3]
		if c.k == "sieg":
			var pas := _pas(vo); var n := I.size() / 2
			T[k] = fmod(T[k] + dt * go * (2.4 if vo == "perche" else 3.0), pas * n)
			for j in n:
				var s: float = fmod(T[k] + j * pas, pas * n) / (pas * n) * c.L
				if j == n / 2: derniere[k] = _place(c, s, 1.9, 1.0, 0.0, false).origin
				var bout: bool = s < 2.5 or s > c.L - 2.5
				RenderingServer.instance_set_visible(I[j], not bout)
				RenderingServer.instance_set_visible(I[n + j], not bout)
				RenderingServer.instance_set_transform(I[j], _place(c, s, 1.9, 1.0, -0.1, false))
				RenderingServer.instance_set_transform(I[n + j], _place(c, c.L - s, -1.9, -1.0, -0.1, false))
			continue
		# va-et-vient : arret en gare, depart et arrivee en douceur
		var tele: bool = c.k == "tele"
		var v := 7.0 if tele else 4.0 if c.k == "crem" else 3.2
		var D: float = c.L / v + 8.0
		var m0 := 7.0 if tele else 8.5 if c.k == "crem" else 4.2
		T[k] = fmod(T[k] + dt * go, 2.0 * D)
		var f := clampf(((T[k] if T[k] < D else 2.0 * D - T[k]) - 4.0) / (D - 8.0), 0.0, 1.0)
		var s2: float = m0 + (c.L - 2.0 * m0) * f * f * (3.0 - 2.0 * f)
		derniere[k] = _place(c, s2, 0.0, 1.0, 0.0, false).origin
		if c.k == "crem": RenderingServer.instance_set_transform(I[0], _place(c, s2, 0.0, 1.0, 0.265, true))
		else:
			var ec := 2.6 if tele else 1.75
			RenderingServer.instance_set_transform(I[0], _place(c, s2, ec, 1.0, -0.05 if tele else 0.265, not tele))
			RenderingServer.instance_set_transform(I[1], _place(c, c.L - s2, -ec, 1.0, -0.05 if tele else 0.265, not tele))

## plus de visiteurs l'ete, et l'hiver au ski
func recette(c: Dictionary) -> float:
	var m: int = posmod(int(pa.g.get("mois", 0)), 12)
	var s: float = [1.9, 1.9, 1.5, 0.7, 0.3, 0.4, 0.8, 0.9, 0.4, 0.3, 0.5, 1.8][m] if c.id in ["auron", "valberg", "isola"] else [0.6, 0.6, 0.8, 1.0, 1.2, 1.4, 1.7, 1.7, 1.2, 0.9, 0.7, 0.7][m]
	return roundf(c.prix * 0.011 * s / 10.0) * 10.0
func acheter(c: Dictionary) -> bool:
	if a_moi(c) or pa.g.argent < c.prix or not ouvert(c): return false
	if not pa.g.has("cables"): pa.g.cables = {}
	pa.g.cables[c.id] = 1
	pa.payer(c.prix, "build")
	return true
func mois() -> void:
	for c in L: if a_moi(c) and ouvert(c): pa.gagner(recette(c), "cables")

func en(x: float, z: float) -> Dictionary:
	for c in L:
		if not ouvert(c): continue
		var u: Vector2 = Vector2(c.x2 - c.x, c.z2 - c.z) / c.L
		var p := Vector2(x - c.x, z - c.z)
		var s := p.dot(u)
		if s > -14.0 and s < c.L + 14.0 and absf(p.x * -u.y + p.y * u.x) < 9.0: return c
	return {}
