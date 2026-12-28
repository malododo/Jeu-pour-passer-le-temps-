extends Node3D
## Depots de bus et de trains : un quart d'entretien en moins pour les lignes qui desservent la ville.
const P := preload("res://pieces.gd")
## nom, prix, niveau, demi-largeur, arriere, avant
const D := {"bus": ["Dépôt de bus", 25000.0, 1, 17.0, -13.0, 17.0], "rail": ["Dépôt de trains", 60000.0, 2, 23.0, -15.0, 19.0]}
const QUAND := {"rail": [1948, 1962, 1986, 9999], "bus": [1922, 1954, 1992, 9999]}
var jeu: Node3D
var li: Node3D
var pa: Node
var objets := {}

func _ready() -> void: pa.nouveau_mois.connect(func(): if int(pa.g.mois) % 12 == 0: reprendre())

func liste() -> Array:
	if not pa.g.has("depots"): pa.g.depots = []
	return pa.g.depots
func de_ville(t: int) -> Array: return liste().filter(func(d): return int(d.ville) == t)

## la remise la plus proche du doigt : au bord d'une rue, sur un terrain plat et libre
func ici(x: float, z: float, k: String) -> Dictionary:
	var q: Array = D[k]
	var t: int = li.ville_en(x, z, 500.0)
	if t < 0: return {"non": "Un dépôt se construit dans une ville"}
	var vu := {}
	for r: float in [0.0, 25.0, 50.0, 80.0, 110.0, 150.0, 190.0, 240.0, 300.0, 370.0, 450.0]:
		for i in (1 if r == 0.0 else 8 + int(r / 40.0) * 2):
			var a := i * TAU / (8.0 + int(r / 40.0) * 2.0)
			var o := Vector2(x + cos(a) * r, z + sin(a) * r)
			var s: Dictionary = li.re.accrocher(o.x, o.y, 60.0)
			if s.is_empty(): continue
			var n := Vector2(s.p.x, s.p.z)
			var cle := Vector2i(n / 12.0)
			if n.distance_to(o) < 1.0: continue
			var v := (n - o).normalized()
			var cl := [cle, roundi(v.angle() * 2.0)]
			if vu.has(cl): continue
			vu[cl] = true
			var g := _essai(n, v, q, s.p.y)
			if g.is_empty(): continue
			if liste().any(func(d): return Vector2(d.x - g.x, d.z - g.z).length() < 70.0): continue
			g.merge({"k": k, "ville": t})
			return g
	return {"non": "Pas de terrain libre près d’ici"}

func _essai(n: Vector2, v: Vector2, q: Array, yr: float) -> Dictionary:
	var c: Vector2 = n - v * (q[5] + 7.5)
	var u := Vector2(v.y, -v.x)
	var lo := 1e9; var hi := -1e9
	for i in range(-4, 5):
		for j in 7:
			var w: float = lerpf(q[4], q[5], j / 6.0)
			var p: Vector2 = c + u * (i / 4.0 * (q[3] + 1.0)) + v * w
			var e: int = li.rail.drap(p.x, p.y)
			if e & 1 or e and w < 6.0: return {}
			if j < 5 and li.re.accrocher(p.x, p.y, 5.0).size(): return {}
			var h: float = li.rail.haut(p.x, p.y)
			lo = minf(lo, h); hi = maxf(hi, h)
	if hi - lo > 3.0 or lo < 0.8 or absf(hi - yr) > 2.5: return {}
	return {"x": snappedf(c.x, 0.1), "z": snappedf(c.y, 0.1), "y": snappedf(maxf(hi, yr) + 0.1, 0.05), "ang": snappedf(v.angle() - PI / 2.0, 0.0001)}

func poser(g: Dictionary) -> Dictionary:
	g.id = li.nouvel_id()
	liste().append(g)
	pa.payer(D[g.k][1], "build")
	_occuper(g)
	_dessiner(g)
	var ax := Vector3(cos(g.ang), 0, sin(g.ang)); var s := Vector3(-ax.z, 0, ax.x)
	var q: Array = D[g.k]
	li.tra.ouvrir(Vector3(g.x, g.y, g.z), ax, s, Rect2(-q[3], q[4], q[3] * 2.0, q[5] - q[4]), true, objets[int(g.id)].map(func(i): return [i, Transform3D(Basis(ax, Vector3.UP, s), Vector3(g.x, g.y - 0.2, g.z))]))
	return g
func enlever(g: Dictionary) -> void:
	_effacer(int(g.id))
	liste().erase(g)

func _occuper(g: Dictionary) -> void:
	var q: Array = D[g.k]
	var u := Vector2(cos(g.ang), sin(g.ang)); var v := Vector2(-u.y, u.x)
	for i in range(-int(q[3]), int(q[3]) + 1, 4):
		for j in range(int(q[4]), int(q[5]) + 1, 4): li.rail.bloquer(g.x + u.x * i + v.x * j, g.z + u.y * i + v.y * j)
	for j: float in [q[4] + 6.0, q[5] - 7.0]: jeu.monde.degager(PackedVector3Array([Vector3(g.x - u.x * q[3] + v.x * j, 0, g.z - u.y * q[3] + v.y * j), Vector3(g.x + u.x * q[3] + v.x * j, 0, g.z + u.y * q[3] + v.y * j)]), 9.0)

func _effacer(id: int) -> void:
	if li and li.tra and objets.has(id): li.tra.oublier(objets[id])
	for i in objets.get(id, []): RenderingServer.free_rid(i)
	objets.erase(id)
func _dessiner(g: Dictionary) -> void:
	_effacer(int(g.id))
	var n := 1
	for a: int in QUAND[g.k]:
		if pa.an() < a: break
		n += 1
	var f := "depot_%s%d" % [g.k, n]
	var L := []
	var ax := Vector3(cos(g.ang), 0, sin(g.ang)); var s := Vector3(-ax.z, 0, ax.x)
	for q in [[0, 0.0, 600.0], [1, 600.0, 6000.0]]:
		var i := RenderingServer.instance_create2(li._forme(f, q[0]), get_world_3d().scenario)
		RenderingServer.instance_geometry_set_material_override(i, jeu.monde.mat_modele.get_rid())
		RenderingServer.instance_geometry_set_shader_parameter(i, "teinte", Vector4(1, 1, 1, 1))
		RenderingServer.instance_geometry_set_shader_parameter(i, "fuseau", Vector4(0, 0, 1, 1))
		RenderingServer.instance_geometry_set_visibility_range(i, q[1], q[2], 0.0, 0.0, RenderingServer.VISIBILITY_RANGE_FADE_DISABLED)
		RenderingServer.instance_set_transform(i, Transform3D(Basis(ax, Vector3.UP, s), Vector3(g.x, g.y - 0.2, g.z)))
		L.append(i)
	objets[int(g.id)] = L

func reprendre() -> void:
	for k in objets.keys(): _effacer(k)
	for g in liste():
		_occuper(g)
		_dessiner(g)
func _exit_tree() -> void: for k in objets.keys(): _effacer(k)

func en(x: float, z: float) -> Dictionary:
	for g in liste(): if Vector2(g.x - x, g.z - z).length() < D[g.k][3] * 1.1: return g
	return {}

## part de l'entretien que paie une ligne : 0,75 si un depot de sa famille est dans une de ses villes
func part(l: Dictionary) -> float:
	if l.is_empty() or liste().is_empty(): return 1.0
	var m: String = l.get("mode", "route")
	if m != "route" and m != "rail": return 1.0
	var k := "rail" if m == "rail" else "bus"
	for i in l.arrets:
		var a: Dictionary = li.arret(i)
		if a.size() and liste().any(func(d): return d.k == k and int(d.ville) == li.ville_en(a.x, a.z, 500.0)): return 0.75
	return 1.0
