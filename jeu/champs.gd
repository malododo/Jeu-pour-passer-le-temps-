extends Node3D
const Carte := preload("res://carte.gd")
## Ce qui vit dans les champs : paille, tracteurs, fermes, vignes, tournesols, lavande, vergers, ruches, serres, eoliennes, camping, vieilles pierres.
## Chaque carre de 256 m a toujours les memes scenes ; elles changent avec le mois et l'annee, et laissent la place a ce que le joueur construit.
## Les dessins viennent de atelier/bat/campagne.py, ranges avec les formes du decor.
var li: Node3D
var jeu: Node3D
var pa: Node
const CASE := 256.0
const LOIN := 960.0
## forme -> [rayon qu'il lui faut, demi-largeur dure (0 : on passe), distance ou elle disparait]
const F := {
	"meule": [2.4, 1.6, 700], "gerbes": [1.2, 0.0, 400], "botte_ronde0": [1.2, 0.7, 520], "botte_ronde1": [1.2, 0.7, 520], "botte_ronde2": [1.2, 0.7, 520], "bottes_carrees": [3.6, 1.7, 650],
	"tracteur0": [2.4, 1.0, 600], "tracteur1": [2.4, 1.0, 600], "tracteur2": [2.4, 1.0, 600], "tracteur3": [2.4, 1.0, 600], "remorque0": [2.6, 1.0, 600], "remorque1": [2.6, 1.0, 600],
	"moissonneuse0": [5.0, 1.6, 750], "moissonneuse1": [5.0, 1.6, 750], "moissonneuse2": [5.0, 1.6, 750], "charrette_foin": [3.2, 1.0, 600], "charrue": [2.0, 0.0, 300],
	"hangar0": [10.5, 0.0, 960], "hangar1": [10.5, 0.0, 960], "hangar2": [10.5, 0.0, 960], "silo0": [4.0, 2.2, 960], "silo1": [3.4, 1.8, 960], "abreuvoir": [1.8, 0.8, 350], "cloture": [2.2, 0.0, 300], "barriere": [2.0, 0.0, 350],
	"ruche0": [0.7, 0.0, 260], "ruche1": [0.7, 0.0, 260], "ruche2": [0.7, 0.0, 260], "ruche3": [0.7, 0.0, 260], "ruche4": [0.7, 0.0, 260], "ruche_paille": [0.7, 0.0, 260], "serre": [8.0, 2.0, 960], "panneaux": [4.4, 0.0, 700],
	"eolienne": [5.0, 1.8, 960], "pales": [0.0, 0.0, 960], "pompe": [1.8, 0.9, 700], "roue_pompe": [0.0, 0.0, 700], "epouvantail0": [1.0, 0.0, 320], "epouvantail1": [1.0, 0.0, 320], "epouvantail2": [1.0, 0.0, 320], "mirador": [2.0, 1.0, 600],
	"vigne0": [2.0, 0.0, 620], "vigne1": [2.0, 0.0, 620], "vigne2": [2.0, 0.0, 420], "tournesol0": [1.4, 0.0, 620], "tournesol1": [1.4, 0.0, 620], "mais0": [1.4, 0.0, 620], "mais1": [1.4, 0.0, 620], "lavandin": [2.0, 0.0, 700], "citrouille0": [1.4, 0.0, 300], "citrouille1": [1.4, 0.0, 300],
	"pommier0": [1.8, 0.2, 750], "pommier1": [1.8, 0.2, 750], "pommier2": [1.8, 0.2, 750], "pommier3": [1.8, 0.2, 750],
	"tente0": [2.2, 0.8, 400], "tente1": [2.2, 0.8, 400], "tente2": [2.2, 0.8, 400], "tente3": [2.2, 0.8, 400], "dome0": [1.8, 0.9, 400], "dome1": [1.8, 0.9, 400], "dome2": [1.8, 0.9, 400], "caravane0": [3.2, 1.0, 520], "caravane1": [3.2, 1.0, 520], "caravane2": [3.2, 1.0, 520], "piquenique": [1.2, 0.0, 300], "feucamp": [1.6, 0.0, 300],
	"rochers0": [2.4, 1.3, 650], "rochers1": [2.4, 1.3, 650], "rochers2": [2.4, 1.3, 650], "dolmen": [2.8, 1.7, 650], "menhir0": [1.2, 0.6, 600], "menhir1": [1.2, 0.6, 600], "menhir2": [1.2, 0.6, 500], "calvaire": [1.4, 0.8, 500], "borie": [2.8, 2.0, 700], "pigeonnier0": [3.0, 1.9, 900], "pigeonnier1": [3.0, 1.9, 900],
	"lavoir": [4.2, 0.0, 700], "four": [2.6, 1.5, 600], "cabane0": [3.0, 1.8, 750], "cabane1": [3.0, 1.8, 750], "cabane2": [3.0, 1.8, 750], "mare": [4.2, 0.0, 550], "canards": [1.0, 0.0, 200]}
## a partir de cette distance, la forme legere suffit
const PRES := {"vigne": 42.0, "tournesol": 34.0, "mais": 34.0, "lavandin": 38.0}
## scene -> [annee ou elle arrive, annee ou elle disparait, saisons (0 hiver a 3 automne), {region : poids}, poids ailleurs]
const S := {
	"paille": [1900, 2100, [1, 2, 3], {"nor": 0.20, "idf": 0.30, "cha": 0.26, "cen": 0.26, "azu": 0.02, "alp": 0.12}, 0.14],
	"travail": [1900, 2100, [1, 2, 3], {"azu": 0.02, "alp": 0.05}, 0.12],
	"ferme": [1900, 2100, [0, 1, 2, 3], {"azu": 0.02}, 0.11],
	"vigne": [1900, 2100, [0, 1, 2, 3], {"cha": 0.24, "rho": 0.24, "pro": 0.20, "cen": 0.18, "azu": 0.08, "idf": 0.02, "nor": 0.0, "alp": 0.03}, 0.1],
	"tournesol": [1962, 2100, [2], {"pro": 0.16, "rho": 0.16, "cen": 0.18, "idf": 0.08, "cha": 0.08}, 0.0],
	"mais": [1950, 2100, [2, 3], {"rho": 0.14, "cen": 0.12, "idf": 0.10, "nor": 0.08, "cha": 0.10}, 0.02],
	"lavande": [1900, 2100, [1, 2], {"pro": 0.22, "azu": 0.08}, 0.0],
	"verger": [1900, 2100, [0, 1, 2, 3], {"nor": 0.22, "pro": 0.14, "rho": 0.12, "azu": 0.10}, 0.06],
	"ruches": [1900, 2100, [1, 2, 3], {"pro": 0.08, "azu": 0.08, "alp": 0.08}, 0.04],
	"serres": [1965, 2100, [0, 1, 2, 3], {"pro": 0.09, "azu": 0.06, "alp": 0.0}, 0.03],
	"camping": [1936, 2100, [2], {"pro": 0.10, "azu": 0.12, "alp": 0.10}, 0.04],
	"pompe": [1900, 1968, [0, 1, 2, 3], {}, 0.04],
	"vent": [2002, 2100, [0, 1, 2, 3], {"nor": 0.10, "cha": 0.10, "cen": 0.08, "idf": 0.06, "pro": 0.05, "azu": 0.0, "alp": 0.0}, 0.03],
	"solaire": [2012, 2100, [0, 1, 2, 3], {"pro": 0.07, "azu": 0.04, "alp": 0.0}, 0.03],
	"pierres": [1900, 2100, [0, 1, 2, 3], {}, 0.13],
	"mare": [1900, 2100, [0, 1, 2, 3], {"azu": 0.0, "alp": 0.04}, 0.07],
	"mirador": [1920, 2100, [0, 1, 2, 3], {"azu": 0.0}, 0.03],
	"courges": [1900, 2100, [3], {}, 0.06],
	"rochers": [1900, 2100, [0, 1, 2, 3], {"alp": 0.24, "azu": 0.22, "pro": 0.12}, 0.03]}
var T := {}                # carre -> {g: groupes, d: durs, r: ce qui tourne, s: scenes, m: empreinte, corps}
var file := []
var tic := 0
var date := -1
var noms := {}
var semes := {}            # les carres de 4 m semes en rangs : ni ble ni coquelicots au milieu
var a_moi := {}            # les carres de 4 m que nous avons nous-memes degages
var pousse := []           # groupes qui sortent du sol
var part := 1.0
var tour := 0

func vider() -> void: for k in T.keys(): _oter(k)
func _oter(k: Vector2i) -> void:
	var t: Dictionary = T[k]
	for g in t.g: RenderingServer.free_rid(g.i); RenderingServer.free_rid(g.mm)
	if t.corps != null: t.corps.queue_free()
	pousse = pousse.filter(func(g): return not g in t.g)
	T.erase(k)
func _exit_tree() -> void: vider()

func saison() -> int: return [0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 3, 0][posmod(int(pa.g.get("mois", 5)), 12)]
func _process(dt: float) -> void:
	if li == null or jeu == null or jeu.monde == null or not li.rail.pret or not li.re.pret or not pa.en_jeu: return
	var c: Vector3 = jeu.cam.global_position
	tic += 1
	if c.y - li.rail.haut(c.x, c.z) > 1000.0 or jeu.papier > 0.5:
		if T.size(): vider()
		return
	if tic % 10 == 0: _choisir(c)
	if tic % 2 == 0 and file.size(): _naitre(file.pop_front())
	for g in pousse.duplicate():
		g.p = minf(1.0, g.p + dt * 1.6)
		RenderingServer.instance_set_transform(g.i, Transform3D(Basis.from_scale(Vector3(1, maxf(0.02, 1.0 - pow(1.0 - g.p, 3.0)), 1)), g.o))
		if g.p >= 1.0: pousse.erase(g)
	for k in T: if T[k].r.size() and T[k].g.any(func(g): return g.vu): _tourner(T[k], dt)

func _choisir(c: Vector3) -> void:
	var ci := Vector2i(floori(c.x / CASE), floori(c.z / CASE)); var n := ceili(LOIN / CASE)
	file.clear()
	for i in range(-n, n + 1): for j in range(-n, n + 1):
		var k := ci + Vector2i(i, j)
		if not T.has(k) and Vector2((k.x + 0.5) * CASE - c.x, (k.y + 0.5) * CASE - c.z).length() < LOIN: file.append(k)
	file.sort_custom(func(a, b): return (a - ci).length_squared() < (b - ci).length_squared())
	for k in T.keys():
		if Vector2((k.x + 0.5) * CASE - c.x, (k.y + 0.5) * CASE - c.z).length() > LOIN + CASE: _oter(k)
	# un carre a la fois est relu : une saison qui passe, une route ou une voie neuve, et la scene change
	if T.size():
		tour = (tour + 1) % T.size()
		var k: Vector2i = T.keys()[tour]
		var e := _scenes(k)
		if e.hash() != T[k].m or _gene(T[k]): _oter(k); _naitre(k)
	for k in T:
		var t: Dictionary = T[k]
		var pc := Vector2((k.x + 0.5) * CASE - c.x, (k.y + 0.5) * CASE - c.z).length()
		for g in t.g:
			var d: float = c.distance_to(g.c)
			var vu: bool = d < g.loin + (30.0 if g.vu else 0.0)
			if vu != g.vu:
				g.vu = vu
				RenderingServer.instance_set_visible(g.i, vu)
				if vu and d > 90.0 and not g in pousse: g.p = 0.0; pousse.append(g)
			if not vu: continue
			var q: int = 0 if d < g.pres + (6.0 if g.q == 0 else 0.0) or not g.l1.is_valid() else 1
			if q != g.q:
				g.q = q
				RenderingServer.multimesh_set_mesh(g.mm, g.l0 if q == 0 else g.l1)
			var om: bool = d < 220.0
			if om != g.om: g.om = om; RenderingServer.instance_geometry_set_cast_shadows_setting(g.i, RenderingServer.SHADOW_CASTING_SETTING_ON if om else RenderingServer.SHADOW_CASTING_SETTING_OFF)
		if pc < 300.0 and t.corps == null and t.d.size(): _durcir(t)
		elif pc > 420.0 and t.corps != null: t.corps.queue_free(); t.corps = null

func _durcir(t: Dictionary) -> void:
	var co := StaticBody3D.new()
	for q in t.d:
		var s := CollisionShape3D.new(); var b := BoxShape3D.new()
		b.size = Vector3(q[1] * 2.0, 3.0, q[1] * 2.0); s.shape = b; s.transform = Transform3D(Basis(Vector3.UP, q[2]), q[0] + Vector3(0, 1.4, 0))
		co.add_child(s)
	add_child(co); t.corps = co

## ce que le joueur a construit depuis gene-t-il la scene ?
func _gene(t: Dictionary) -> bool:
	for q in t.p: if li.rail.drap(q.x, q.z) or li.rail.rail_pres(q.x, q.z, 5.0).size() or jeu.monde.degage.has(jeu.monde._case(q.x, q.z)) and not a_moi.has(jeu.monde._case(q.x, q.z)): return true
	return false

func _r(k: Vector2i, n: int) -> RandomNumberGenerator:
	var r := RandomNumberGenerator.new(); r.seed = hash([k.x, k.y, n, 1931]); return r
## les scenes de ce carre a cette date : [nom, x, z, graine]
func _scenes(k: Vector2i) -> Array:
	var r := _r(k, 0); var o := []
	var an: int = pa.an(); var sa := saison(); var reg: String = li.rail.ouv.region((k.x + 0.5) * CASE, (k.y + 0.5) * CASE)
	for i in 3:
		var u := r.randf(); var v := r.randf()
		var x := (k.x + r.randf_range(0.14, 0.86)) * CASE; var z := (k.y + r.randf_range(0.14, 0.86)) * CASE
		if u > [0.80, 0.55, 0.30][i] * lerpf(0.6, 1.0, part): continue
		var t := 0.0; var P := []
		# le tirage ne depend que du lieu : a une autre saison, seules les scenes qui n'existent plus laissent leur place
		for n in S: var p: float = S[n][3].get(reg, S[n][4]); t += p; P.append([n, p])
		v *= t
		for q in P:
			if v < q[1]:
				var s: Array = S[q[0]]
				if an >= s[0] and an < s[1] and sa in s[2]: o.append([q[0], x, z, r.randi() % 100000, _age(q[0], an), sa])
				break
			v -= q[1]
	return o
func _age(n: String, an: int) -> int:
	match n:
		"paille": return 0 if an < 1948 else 1 if an < 1976 else 2
		"travail", "ferme": return 0 if an < 1950 else 1 if an < 1972 else 2
		"camping": return 0 if an < 1955 else 1 if an < 1985 else 2
		"ruches": return 0 if an < 1925 else 1
	return 0

func libre(x: float, z: float, r: float, pente := 0.16) -> bool:
	if x < 80.0 or z < 80.0 or x > Carte.W - 80.0 or z > Carte.H - 80.0: return false
	var ra: Node = li.rail
	var h: float = ra.haut(x, z)
	if h < 1.4 or ra.drap(x, z): return false
	for q in [Vector2(r, 0), Vector2(-r, 0), Vector2(0, r), Vector2(0, -r)]:
		var u: float = ra.haut(x + q.x, z + q.y)
		if u < 1.2 or absf(u - h) > r * pente + 0.08 or ra.drap(x + q.x, z + q.y): return false
		var c: int = jeu.monde._case(x + q.x, z + q.y)
		if jeu.monde.degage.has(c) and not a_moi.has(c): return false
	if ra.rail_pres(x, z, r + 6.0).size() or jeu.monde.maisons_en(x, z, r + 3.0, true).size(): return false
	var q: Dictionary = li.re.accrocher(x, z, r + 9.0)
	return q.is_empty() or q.d > li.re.largeur(q.e) + r + 1.2
func herbe(x: float, z: float) -> bool:
	var k: Color = jeu.monde.teinte(x, z)
	return k.g > k.b * 1.20 and maxf(k.r, k.g) > k.b * 1.35

func _naitre(k: Vector2i) -> void:
	var e := _scenes(k)
	var t := {"g": [], "d": [], "r": [], "p": [], "m": e.hash(), "s": [], "corps": null}
	T[k] = t
	var B := {}            # [forme, paquet] -> transformations
	for s in e:
		if not herbe(s[1], s[2]): continue
		var r := RandomNumberGenerator.new(); r.seed = s[3]
		var O := _composer(s, r)
		if O.is_empty(): continue
		t.s.append([s[0], s[1], s[2]])
		var ra := 0.0
		for q in O:
			var cl := [q[0], q[5] if q.size() > 5 else 0, s[3]]
			if not B.has(cl): B[cl] = []
			B[cl].append(q)
			ra = maxf(ra, Vector2(q[1] - s[1], q[2] - s[2]).length() + F[q[0]][0])
		# les arbres du terrain s'ecartent
		_ecarter(O)
	for cl in B: _groupe(t, cl[0], B[cl])
func _ecarter(O: Array) -> void:
	var P := PackedVector3Array(); var rm := 0.0
	var M: Dictionary = jeu.monde.degage
	for q in O:
		var r: float = F[q[0]][0]
		if r <= 0.0: continue
		var p := Vector3(q[1], 0, q[2]); var n := 0
		for i in range(-ceili(r / 3.5), ceili(r / 3.5) + 1): for j in range(-ceili(r / 3.5), ceili(r / 3.5) + 1):
			var c: int = jeu.monde._case(p.x + i * 3.5, p.z + j * 3.5)
			if not M.has(c): a_moi[c] = true; n += 1
		if n: jeu.monde.degager(PackedVector3Array([p]), r)

func _groupe(t: Dictionary, n: String, L: Array) -> void:
	if noms.is_empty(): noms = JSON.parse_string(FileAccess.get_file_as_string("res://donnees/formes_noms.json"))
	if not noms.has("c_" + n): return
	var id := int(noms["c_" + n])
	var o := Vector3.ZERO
	for q in L: o += Vector3(q[1], 0, q[2]) / L.size()
	var b := PackedFloat32Array(); var y0 := 1e9; var y1 := -1e9; var ra := 0.0
	for q in L:
		var y: float = q[3] if q[3] > -900.0 else li.rail.haut(q[1], q[2])
		y0 = minf(y0, y); y1 = maxf(y1, y); q[3] = y
	o.y = y0
	for q in L:
		var e: float = q[6] if q.size() > 6 else 1.0
		var ba := Basis(Vector3.UP, q[4]).scaled(Vector3.ONE * e)
		if q.size() > 7: ba = Basis(q[7], ba * Vector3.UP, ba * Vector3.BACK)       # un rang suit la pente
		b.append_array([ba.x.x, ba.y.x, ba.z.x, q[1] - o.x, ba.x.y, ba.y.y, ba.z.y, q[3] - o.y, ba.x.z, ba.y.z, ba.z.z, q[2] - o.z, 0.0, 0.0, 0.0, 0.0])
		ra = maxf(ra, Vector2(q[1] - o.x, q[2] - o.z).length())
		if F[n][1] > 0.0: t.d.append([Vector3(q[1], q[3], q[2]), F[n][1], q[4]])
		if F[n][0] > 0.0: t.p.append(Vector3(q[1], q[3], q[2]))
	var R := RenderingServer
	var mm := R.multimesh_create()
	R.multimesh_allocate_data(mm, L.size(), R.MULTIMESH_TRANSFORM_3D, false, true)
	var l0: RID = jeu.monde._forme(id, 0); var l1: RID = jeu.monde._forme(id, 1)
	R.multimesh_set_mesh(mm, l1 if l1.is_valid() else l0); R.multimesh_set_buffer(mm, b)
	var ha := 24.0 if n == "pales" else 48.0 if n == "eolienne" else 12.0
	R.multimesh_set_custom_aabb(mm, AABB(Vector3(-ra - 24.0 if n == "pales" else -ra - 10.0, -ha if n == "pales" else -2.0, -ra - 24.0 if n == "pales" else -ra - 10.0), Vector3(ra * 2.0 + (48.0 if n == "pales" else 20.0), y1 - y0 + ha + (ha if n == "pales" else 2.0), ra * 2.0 + (48.0 if n == "pales" else 20.0))))
	var i := R.instance_create2(mm, get_world_3d().scenario)
	R.instance_set_transform(i, Transform3D(Basis(), o)); R.instance_geometry_set_material_override(i, jeu.monde.mat_decor.get_rid()); R.instance_set_visible(i, false)
	R.instance_geometry_set_cast_shadows_setting(i, R.SHADOW_CASTING_SETTING_OFF)
	var g := {"i": i, "mm": mm, "l0": l0, "l1": l1, "q": 1 if l1.is_valid() else 0, "c": o, "o": o, "loin": float(F[n][2]) * lerpf(0.75, 1.0, part), "pres": PRES.get(n.rstrip("0123456789"), 75.0), "vu": false, "om": false, "p": 1.0, "n": n}
	t.g.append(g)
	if n in ["pales", "roue_pompe"]: for j in L.size(): t.r.append([mm, j, Vector3(L[j][1] - o.x, L[j][3] - o.y, L[j][2] - o.z), L[j][4], L[j][1] * 0.7, 0.9 if n == "pales" else 2.6, g])
func _tourner(t: Dictionary, dt: float) -> void:
	for q in t.r:
		if not q[6].vu: continue
		q[4] = fmod(q[4] + dt * q[5], TAU)
		RenderingServer.multimesh_instance_set_transform(q[0], q[1], Transform3D(Basis(Vector3.UP, q[3]) * Basis(Vector3.BACK, q[4]), q[2]))

## chaque objet : [forme, x, z, hauteur ou -999, angle, paquet, taille, axe du rang]
func _composer(s: Array, r: RandomNumberGenerator) -> Array:
	var x: float = s[1]; var z: float = s[2]; var age: int = s[4]; var sa: int = s[5]
	# la scene s'aligne sur la route voisine
	var a := r.randf() * TAU
	var v: Dictionary = li.re.accrocher(x, z, 90.0)
	if v.size(): a = atan2(v.dir.x, v.dir.z) + (0.0 if r.randf() < 0.5 else PI)
	var u := Vector2(cos(a), -sin(a)); var w := Vector2(sin(a), cos(a))       # a droite, devant
	var O := []
	var met := func(n: String, du: float, dw: float, da := 0.0, e := 1.0, pente := 0.16) -> bool:
		var p := Vector2(x, z) + u * du + w * dw
		if not libre(p.x, p.y, F[n][0] * e, pente): return false
		O.append([n, p.x, p.y, -999.0, a + da, 0, e]); return true
	match s[0]:
		"paille":
			var n := r.randi_range(5, 11)
			if age == 0 and r.randf() < 0.5:
				for i in range(-3, 4): for j in range(-3, 4): if r.randf() < 0.8: met.call("gerbes", i * 7.0 + r.randf_range(-1, 1), j * 7.0 + r.randf_range(-1, 1), r.randf() * TAU, r.randf_range(0.9, 1.1), 0.3)
				met.call("charrette_foin", 30.0, 2.0, r.randf_range(-0.3, 0.3))
			elif age == 0: for i in n: met.call("meule", (i % 4 - 1.5) * 13.0 + r.randf_range(-3, 3), (i / 4 - 1) * 13.0 + r.randf_range(-3, 3), r.randf() * TAU, r.randf_range(0.8, 1.1), 0.25)
			elif age == 1:
				for i in 3: met.call("bottes_carrees", (i - 1) * 16.0 + r.randf_range(-3, 3), r.randf_range(-10, 10), r.randf_range(-0.4, 0.4))
				if met.call("tracteur%d" % (r.randi() % 2), 4.0, 22.0): met.call("remorque0", 4.0, 17.6)
			else:
				var k := "botte_ronde%d" % [0, 0, 0, 1, 2][r.randi() % 5]
				for i in 18: if r.randf() < 0.75: met.call(k, (i % 6 - 2.5) * 13.0 + r.randf_range(-3, 3), (i / 6 - 1) * 17.0 + r.randf_range(-4, 4), r.randf_range(-0.5, 0.5) + (PI * 0.5 if r.randf() < 0.3 else 0.0), 1.0, 0.25)
				if sa == 2 and r.randf() < 0.5: met.call("moissonneuse%d" % (r.randi() % 3), 0.0, 34.0)
		"travail":
			if age == 0: met.call("charrue", 0.0, 0.0); met.call("charrette_foin", 9.0, 3.0, 0.4); met.call("epouvantail%d" % (r.randi() % 3), -9.0, 5.0, r.randf() * TAU, 1.0, 0.4)
			else:
				var k := r.randi() % 2 + (0 if age == 1 else 2)
				if met.call("tracteur%d" % k, 0.0, 0.0): met.call("remorque%d" % (r.randi() % 2), 0.0, -4.5)
				if age == 2 and r.randf() < 0.4: met.call("moissonneuse%d" % (r.randi() % 3), 14.0, 6.0)
				if r.randf() < 0.5: met.call("epouvantail%d" % (r.randi() % 3), -11.0, 8.0, r.randf() * TAU, 1.0, 0.4)
		"ferme":
			if not met.call("hangar%d" % (0 if age == 0 else 1 + r.randi() % 2), 0.0, 0.0, 0.0, 1.0, 0.10): return []
			if age: met.call("silo%d" % (r.randi() % 2), 13.5, -4.0)
			else: met.call("meule", 12.0, -4.0); met.call("four", 13.0, 6.0, -0.6)
			met.call("abreuvoir", -10.0, 9.0, 0.2)
			if age: met.call("tracteur%d" % (r.randi() % 2 + (0 if age == 1 else 2)), 11.0, 12.0, -0.7); met.call("remorque%d" % (r.randi() % 2), 16.0, 8.0, 0.3)
			else: met.call("charrette_foin", 9.0, 14.0, -0.6)
			for i in 9: met.call("cloture" if i != 4 else "barriere", (i - 4) * 4.0, 21.0, 0.0, 1.0, 0.4)
			for i in 5: met.call("cloture", -18.0, 19.0 - i * 4.0, PI * 0.5, 1.0, 0.4); met.call("cloture", 18.0, 19.0 - i * 4.0, PI * 0.5, 1.0, 0.4)
			met.call("cabane%d" % (r.randi() % 3), -14.0, -3.0, 0.3)
		"vigne": _rangs(O, "vigne%d" % [2, 0, 0, 1][sa], x, z, u, w, 12 + r.randi() % 6, 10, 2.7, 4.0, 3, 0.34)
		"tournesol": _rangs(O, "tournesol%d" % (r.randi() % 2), x, z, u, w, 13, 11, 1.75, 2.4, 3, 0.22)
		"mais": _rangs(O, "mais%d" % (r.randi() % 2), x, z, u, w, 13, 12, 1.7, 2.4, 3, 0.22)
		"lavande":
			_rangs(O, "lavandin", x, z, u, w, 15, 10, 1.7, 4.0, 4, 0.3)
			if O.size() and r.randf() < 0.45: met.call("borie", 26.0, 0.0, PI)
		"verger":
			var k := "pommier%d" % [3, 1, 0 if r.randf() < 0.6 else 2, 3][sa]
			if sa == 0: return []
			for i in range(-2, 3): for j in range(-3, 4): met.call(k, i * 6.0, j * 6.0, r.randf() * TAU, r.randf_range(0.9, 1.15), 0.3)
		"ruches":
			for i in 9: met.call("ruche_paille" if age == 0 else "ruche%d" % (r.randi() % 5), (i % 5 - 2) * 1.9, (i / 5) * 3.2, r.randf_range(-0.15, 0.15), 1.0, 0.45)
		"serres":
			for i in 3 + r.randi() % 3: met.call("serre", (i - 1.5) * 6.4, 0.0, 0.0, 1.0, 0.10)
		"camping":
			for i in 7:
				var du := (i % 4 - 1.5) * 9.0 + r.randf_range(-1.5, 1.5); var dw := (i / 4) * 10.0 - 5.0
				var k := "tente%d" % (r.randi() % 4) if age == 0 or r.randf() < 0.35 else "caravane%d" % (r.randi() % 3) if r.randf() < 0.55 else "tente%d" % (r.randi() % 4) if age == 1 else "dome%d" % (r.randi() % 3)
				met.call(k, du, dw, r.randf_range(-0.5, 0.5), 1.0, 0.2)
			met.call("feucamp", 2.0, 14.0, 0.0, 1.0, 0.3); met.call("piquenique", -6.0, 14.0, 0.5, 1.0, 0.3); met.call("piquenique", 9.0, 15.0, 1.3, 1.0, 0.3)
		"pompe":
			if met.call("pompe", 0.0, 0.0): O.append(["roue_pompe", O[0][1] + w.x * 0.62, O[0][2] + w.y * 0.62, li.rail.haut(x, z) + 7.75, a, 0, 1.0]); met.call("abreuvoir", 4.5, 1.0)
		"vent":
			a = 0.6; u = Vector2(cos(a), -sin(a)); w = Vector2(sin(a), cos(a))
			for i in 3:
				if met.call("eolienne", (i - 1) * 74.0, r.randf_range(-6, 6)): var q: Array = O[-1]; O.append(["pales", q[1] + w.x * 2.6, q[2] + w.y * 2.6, li.rail.haut(q[1], q[2]) + 45.4, a, 0, 1.0])
		"solaire":
			a = 0.0; u = Vector2(1, 0); w = Vector2(0, 1)
			for i in range(-2, 3): for j in range(-3, 4): met.call("panneaux", i * 8.8, j * 4.6, 0.0, 1.0, 0.2)
		"pierres":
			match r.randi() % 8:
				0: met.call("dolmen", 0.0, 0.0); met.call("menhir2", 9.0, 3.0, 0.0, 1.0, 0.3)
				1: for i in 7: met.call("menhir%d" % (r.randi() % 3), (i - 3) * 5.0, r.randf_range(-0.6, 0.6), r.randf() * TAU, r.randf_range(0.8, 1.1), 0.4)
				2: met.call("calvaire", 0.0, 0.0, PI * 0.5)
				3: met.call("pigeonnier%d" % (r.randi() % 2), 0.0, 0.0)
				4: met.call("lavoir", 0.0, 0.0, 0.0, 1.0, 0.10)
				5: met.call("four", 0.0, 0.0); met.call("piquenique", 6.0, 2.0, 0.4, 1.0, 0.3)
				6: met.call("cabane%d" % (r.randi() % 3), 0.0, 0.0); met.call("epouvantail%d" % (r.randi() % 3), 8.0, 3.0, 0.3, 1.0, 0.4)
				_: met.call("borie" if li.rail.ouv.region(x, z) in ["pro", "azu"] else "cabane1", 0.0, 0.0)
		"mare":
			if met.call("mare", 0.0, 0.0, 0.0, 1.0, 0.03): O.append(["canards", O[0][1], O[0][2], -999.0, r.randf() * TAU, 0, 1.0]); met.call("rochers0", 7.5, 2.0, 0.0, 0.6, 0.4)
		"mirador":
			if jeu.monde.maisons_en(x, z, 90.0).size(): return []      # un affut de chasse, jamais dans les jardins
			met.call("mirador", 0.0, 0.0, PI)
		"courges":
			for i in 20: met.call("citrouille%d" % (r.randi() % 2), (i % 5 - 2) * 3.4, (i / 5 - 2) * 3.2, r.randf() * TAU, 1.0, 0.35)
			met.call("epouvantail%d" % (r.randi() % 3), 0.0, 8.0, PI, 1.0, 0.4)
		"rochers":
			var k := "rochers%d" % (1 if li.rail.haut(x, z) > 260.0 else 2 if li.rail.ouv.region(x, z) == "azu" else 0)
			for i in 4: met.call(k, r.randf_range(-22, 22), r.randf_range(-22, 22), r.randf() * TAU, r.randf_range(0.5, 1.5), 0.6)
	return O
## des rangs bien droits qui epousent la pente ; nr rangs de ns segments, par paquets de quelques rangs
func _rangs(O: Array, n: String, x: float, z: float, u: Vector2, w: Vector2, nr: int, ns: int, er: float, es: float, paq: int, pente: float) -> void:
	var ra: Node = li.rail
	# le champ entier doit tenir : neuf points de controle
	for i in [-1, 0, 1]: for j in [-1, 0, 1]:
		var p: Vector2 = Vector2(x, z) + u * (i * ns * es * 0.46) + w * (j * nr * er * 0.46)
		if not libre(p.x, p.y, 5.0, pente) or not herbe(p.x, p.y): return
	var a := atan2(-u.y, u.x)
	for j in nr: for i in ns:
		var p := Vector2(x, z) + u * ((i - ns * 0.5 + 0.5) * es) + w * ((j - nr * 0.5 + 0.5) * er)
		if ra.drap(p.x, p.y) or i % 4 == 0 and not libre(p.x, p.y, 2.0, pente * 1.5): continue
		var h0: float = ra.haut(p.x - u.x * es * 0.5, p.y - u.y * es * 0.5); var h1: float = ra.haut(p.x + u.x * es * 0.5, p.y + u.y * es * 0.5)
		if minf(h0, h1) < 1.3: continue
		O.append([n, p.x, p.y, (h0 + h1) * 0.5, a, (j / paq) * 10 + i / 5, 1.0, Vector3(u.x, (h1 - h0) / es, u.y)])
		if not n.begins_with("vigne"): semes[jeu.monde._case(p.x, p.y)] = true
