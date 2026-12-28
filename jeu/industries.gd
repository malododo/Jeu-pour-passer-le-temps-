extends Node3D
const P := preload("res://pieces.gd")
## Les 64 industries d'origine : production, clients, stocks, fumees.
var jeu: Node3D
var li: Node3D
var pa: Node
var L := []                # {id, type, x, y, z, ry, nom}
var sorties := []
const VILLE := ["march", "carburant", "acier"]

func _ready() -> void:
	while not li.rail.pret: await get_tree().process_frame
	for d in li.sim.industries:
		var i := {"id": L.size(), "type": d.type, "x": d.x, "z": d.z, "ry": d.ry, "pres": d.near}
		var h := -1e9
		for u in [-50.0, -25.0, 0.0, 25.0, 50.0]:
			for v in [-50.0, -25.0, 0.0, 25.0, 50.0]:
				h = maxf(h, li.rail.haut(d.x + u, d.z + v))
		# posee sur la butte aplanie : jamais sous l'herbe
		i.y = minf(h, li.rail.haut(d.x, d.z) + 1.5) + 0.35
		L.append(i)
		for u in range(-64, 65, 4):
			for v in range(-52, 53, 4):
				var c := cos(d.ry as float); var s := sin(d.ry as float)
				li.rail.bloquer(d.x + u * c + v * s, d.z - u * s + v * c)
	_poser()
	pa.nouveau_mois.connect(func(): if int(pa.g.mois) % 12 == 0 and pa.an() == 1935: _poser())

func _poser() -> void:
	for r in sorties: RenderingServer.free_rid(r)
	sorties.clear()
	var an: int = pa.an() if pa.en_jeu else 1900
	for i in L:
		var k: String = "i_" + li.sim.ind[i.id][0 if an < 1935 else 1]
		for q in [[0, 0.0, 800.0], [1, 800.0, 9000.0]]:
			var r := RenderingServer.instance_create2(li._forme(k, q[0]), get_world_3d().scenario)
			RenderingServer.instance_geometry_set_material_override(r, jeu.monde.mat_modele.get_rid())
			RenderingServer.instance_geometry_set_shader_parameter(r, "teinte", Vector4(1, 1, 1, 1))
			RenderingServer.instance_geometry_set_shader_parameter(r, "fuseau", Vector4(0, 0, 1, 1))
			RenderingServer.instance_geometry_set_visibility_range(r, q[1], q[2], 0.0, 0.0, RenderingServer.VISIBILITY_RANGE_FADE_DISABLED)
			RenderingServer.instance_set_transform(r, Transform3D(Basis(Vector3.UP, i.ry), Vector3(i.x, i.y, i.z)))
			sorties.append(r)

func regle(i: Dictionary) -> Dictionary: return li.sim.indt[i.type]
func nom(i: Dictionary) -> String:
	var v: String = i.pres
	return regle(i).s + " " + P.de(v)
## dans une phrase : « à la mine de Gardanne », « l’usine d’Argenteuil »
func phrase(i: Dictionary, vers := false) -> String:
	var s: String = String(regle(i).s).to_lower()
	var v: String = P.de(i.pres)
	if s == "puits": return ("au " if vers else "le ") + "puits " + v
	if s.left(1) in ["u", "a"]: return ("à " if vers else "") + "l’" + s + " " + v
	return ("à " if vers else "") + "la " + s + " " + v
func etat(i: Dictionary) -> Dictionary:
	if not pa.g.has("inds"): pa.g.inds = {}
	var k := str(i.id)
	if not pa.g.inds.has(k): pa.g.inds[k] = {"niv": 1.0, "stock": 0.0, "der": 0.0}
	return pa.g.inds[k]
func produit(i: Dictionary) -> String: return regle(i).get("prod", regle(i).get("out", ""))
func en(x: float, z: float, r := 150.0) -> Dictionary:
	var b := {}
	for i in L:
		var d := Vector2(i.x - x, i.z - z).length()
		if d < r: r = d; b = i
	return b
func de(a: Dictionary) -> Array:
	# industries servies par un arret ou une gare
	var r := 420.0 if a.get("m", "") == "eau" else 270.0
	return L.filter(func(i): return Vector2(i.x - a.x, i.z - a.z).length() < r)
func villes_de(a: Dictionary) -> bool: return li.ville_en(a.x, a.z, 240.0) >= 0
func accepte(a: Dictionary, c: String) -> bool:
	if c == "pax": return true
	if c in VILLE and villes_de(a): return true
	for i in de(a): if c in regle(i).get("acc", []): return true
	return false
func fournit(a: Dictionary) -> Array:
	var o := []
	for i in de(a): if produit(i) != "" and not produit(i) in o: o.append(produit(i))
	return o

func livre(a: Dictionary, c: String, q: float) -> void:
	var S := de(a).filter(func(i): return c in regle(i).get("acc", []))
	for i in S:
		var e := etat(i)
		e.stock = minf(3000.0, e.stock + q / S.size())

func mois() -> void:
	var S: Array = li.tous().filter(func(a): return a.servi)
	for i in L:
		var A := S.filter(func(a): return Vector2(i.x - a.x, i.z - a.z).length() < (420.0 if a.get("m", "") == "eau" else 270.0))
		if A.is_empty(): continue
		var r := regle(i); var e := etat(i)
		var q := 0.0
		if r.has("prod"):
			e.niv = minf(4.0, e.niv + 0.012 * li.ech_mois)
			q = r.base * e.niv * li.ech_mois * li.vie.production(i.id)
		elif r.has("out") and e.stock > 0.0:
			q = e.stock * 0.9
			e.stock = 0.0
		e.der = q
		if q <= 0.0: continue
		var c := produit(i)
		for a in A:
			if not a.has("fret"): a.fret = {}
			a.fret[c] = minf(1500.0, a.fret.get(c, 0.0) + q / A.size())
