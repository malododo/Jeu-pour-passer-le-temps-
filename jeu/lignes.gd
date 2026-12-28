extends Node3D
## Arrets, lignes et vehicules sur les routes : memes regles que le jeu d'origine.
const P := preload("res://pieces.gd")
const Reseau := preload("res://reseau.gd")
const COULEURS := ["#e0552b", "#2f7fd1", "#2e9e5b", "#c9a227", "#8e44ad", "#16a2a2", "#d63c78", "#6d7f2a"]
const PRIX_M := {"eau": 45000.0, "metro": 150000.0}
const RAYON := {"route": [55.0, 110.0], "metro": [220.0, 480.0], "eau": [200.0, 450.0], "rail": [300.0, 700.0]}
var eaux := AStarGrid2D.new()
var mms := {}
const TYPES := {"urb": ["Ligne urbaine", 1.0], "peri": ["Ligne périurbaine", 1.1], "car": ["Car interurbain", 1.15]}
## les regles d'origine comptent 30 secondes par mois ; ici un mois dure plus longtemps, a rythme egal
var ech_mois := 2.5
## prix du billet, regle sur trois joueurs automatiques qui jouent un siecle (essais, suite « joueurs »).
## Une partie commencee avant ce reglage garde ses anciens prix.
var tarif_route := 0.26
var tarif_rail := 0.65
func tarif(train: bool) -> float: return (1.0 if int(pa.g.get("eco", 1)) < 2 else tarif_rail if train else tarif_route) * ges.niveau_de_vie()
var jeu: Node3D
var pa: Node
var rail: Node3D
var ind: Node3D
var vie: Node
var riv: Node3D
var his: Node
var cha: Node
var dep: Node3D
var rou: Node3D
var vol: Node3D
var cab: Node3D
var bet: Node3D
var aut: Node3D
var aer: Node3D
var rnd: Node3D
var flu: Node
var ges: Node
var chx: Node
var pub: Node3D
var pro: Node
var mai: Node
var lie: Node
var nou: Node
var fet: Node3D
var fum: MultiMeshInstance3D
var tra: Node3D
var signaux: Node3D
var passages: Node3D
var feu: Node3D
var hrb: Node3D
var chp: Node3D
var car: Node
var re := Reseau.new()
var sim := {}
var fiches := {}
var villes := []
var bat_d: PackedInt32Array
var bat: PackedFloat32Array
var bat_gx := 330
var vif := {}              # vehicule -> trajet en cours, instance
var traces := {}           # ligne -> maillage du trace
var chemins := {}          # "a>b" -> chemin
var mob := {}
var mob_cle := ""
var couv := PackedFloat32Array()
var pop := PackedFloat32Array()
var bulles := []           # argent gagne, affiche au-dessus de l'arret
var stop_mm: MultiMesh
var formes := {}
var f_veh: FileAccess
var ver := 0
var hasard := RandomNumberGenerator.new()

func _ready() -> void:
	tache_mm.transform_format = MultiMesh.TRANSFORM_3D
	tache_mm.mesh = preload("res://trafic.gd").tache(3.0, 5.2)
	var tm := MultiMeshInstance3D.new()
	tm.multimesh = tache_mm
	tm.custom_aabb = AABB(Vector3(-1e5, -1e3, -1e5), Vector3(2e5, 2e3, 2e5))
	tm.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(tm)
	lueur_mm = preload("res://trafic.gd").lueur(self, -1.0)
	sim = JSON.parse_string(FileAccess.get_file_as_string("res://donnees/sim.json"))
	for v in sim.rveh: fiches[v.id] = v
	for v in sim.veh: fiches[v.id] = v
	for q in sim.villes: villes.append({"nom": q[0], "x": q[1], "z": q[2], "rang": int(q[3]), "Rs": q[4], "pop0": q[5], "deb": int(q[6]), "n": int(q[7]), "reg": q[9], "tou": q[10]})
	var b := FileAccess.get_file_as_bytes("res://donnees/batiments.bin")
	bat_gx = b.decode_s32(0)
	var nc := bat_gx * b.decode_s32(4)
	bat_d = b.slice(12, 12 + (nc + 1) * 4).to_int32_array()
	bat = b.slice(12 + (nc + 1) * 4).to_float32_array()
	couv.resize(villes.size())
	pop.resize(villes.size())
	# aucune ville ne commence pleine : elle doit pouvoir grandir
	for i in villes.size(): villes[i].pop0 = minf(villes[i].pop0, _plein(i) * 0.9); pop[i] = villes[i].pop0
	ech_mois = pa.DUREE_MOIS / 30.0
	jeu.monde.rues_fixes = re
	jeu.monde.liberer_terrains(sim.industries)
	WorkerThreadPool.add_task(re.charger, true, "reseau")
	rail = Node3D.new()
	rail.set_script(load("res://rail.gd"))
	rail.jeu = jeu
	rail.li = self
	rail.pa = pa
	for q in sim.quais: rail.quais[int(q.n)] = q
	add_child(rail)
	rail.ga.rail = rail; rail.ga.li = self; rail.ga.jeu = jeu; rail.ga.pa = pa
	rail.ga.charger()
	WorkerThreadPool.add_task(rail.charger, true, "terrain")
	ind = Node3D.new()
	ind.set_script(load("res://industries.gd"))
	ind.jeu = jeu
	ind.li = self
	ind.pa = pa
	add_child(ind)
	pa.nouveau_mois.connect(mois)
	vie = Node.new()
	vie.set_script(load("res://vie.gd"))
	vie.jeu = jeu
	vie.li = self
	vie.pa = pa
	add_child(vie)
	riv = Node3D.new()
	riv.set_script(load("res://rivaux.gd"))
	riv.jeu = jeu
	riv.li = self
	riv.pa = pa
	add_child(riv)
	his = Node.new()
	his.set_script(load("res://histoire.gd"))
	his.jeu = jeu
	his.li = self
	his.pa = pa
	add_child(his)
	cha = Node.new()
	cha.set_script(load("res://chapitres.gd"))
	cha.jeu = jeu
	cha.li = self
	cha.pa = pa
	add_child(cha)
	dep = Node3D.new()
	dep.set_script(load("res://depots.gd"))
	rou = Node3D.new()
	rou.set_script(load("res://routes.gd"))
	car = Node.new()
	car.set_script(load("res://carnets.gd"))
	vol = Node3D.new()
	vol.set_script(load("res://vols.gd"))
	cab = Node3D.new()
	cab.set_script(load("res://cables.gd"))
	bet = Node3D.new()
	bet.set_script(load("res://betes.gd"))
	aut = Node3D.new()
	aut.set_script(load("res://autoroutes.gd"))
	aer = Node3D.new()
	aer.set_script(load("res://aerotrain.gd"))
	rnd = Node3D.new()
	rnd.set_script(load("res://ronds.gd"))
	hrb = Node3D.new()
	hrb.set_script(load("res://herbes.gd"))
	chp = Node3D.new()
	chp.set_script(load("res://champs.gd"))
	feu = Node3D.new()
	feu.set_script(load("res://feux.gd"))
	arr = Arrets.new()
	arr.jeu = jeu
	arr.li = self
	add_child(arr)
	flu = Node.new()
	flu.set_script(load("res://flux.gd"))
	ges = Node.new()
	ges.set_script(load("res://gestion.gd"))
	chx = Node.new()
	chx.set_script(load("res://choix.gd"))
	pub = Node3D.new()
	pub.set_script(load("res://pub.gd"))
	pro = Node.new()
	pro.set_script(load("res://progres.gd"))
	mai = Node.new()
	mai.set_script(load("res://maires.gd"))
	lie = Node.new()
	lie.set_script(load("res://lieux.gd"))
	nou = Node.new()
	nou.set_script(load("res://nouveautes.gd"))
	fum = MultiMeshInstance3D.new()
	fum.set_script(load("res://fumee.gd"))
	fet = Node3D.new()
	fet.set_script(load("res://fetes.gd"))
	signaux = Node3D.new()
	signaux.set_script(load("res://signaux.gd"))
	passages = Node3D.new()
	passages.set_script(load("res://passages.gd"))
	passages.li = self
	passages.jeu = jeu
	passages.rail = rail
	add_child(passages)
	signaux.li = self
	signaux.jeu = jeu
	add_child(signaux)
	tra = Node3D.new()
	tra.set_script(load("res://travaux.gd"))
	for n in [dep, rou, car, vol, cab, bet, aut, aer, rnd, feu, hrb, chp, flu, ges, chx, pub, pro, mai, lie, nou, fet, fum, tra]:
		n.jeu = jeu
		n.li = self
		n.pa = pa
		add_child(n)
	_poteau()

## cases d'eau navigables, de 16 m
var eau_pret := false
var eau_lance := false
## la carte des bateaux pese lourd : elle ne se charge que pour celui qui prend l'outil port ou qui a deja des bateaux
func vouloir_eau() -> bool:
	if not eau_lance: eau_lance = true; WorkerThreadPool.add_task(_eaux, true, "eau")
	return eau_pret
func _eaux() -> void:
	var im := Image.new()
	im.load_png_from_buffer(FileAccess.get_file_as_bytes("res://donnees/eau.bin"))
	im.convert(Image.FORMAT_L8)
	var c := im.get_data()
	eaux.region = Rect2i(0, 0, 3072, 2560)
	eaux.diagonal_mode = AStarGrid2D.DIAGONAL_MODE_ONLY_IF_NO_OBSTACLES
	eaux.default_estimate_heuristic = AStarGrid2D.HEURISTIC_OCTILE
	eaux.default_compute_heuristic = AStarGrid2D.HEURISTIC_OCTILE
	eaux.update()
	for j in 2560:
		for i in 3072:
			var v := c[j * 3072 + i]
			if v == 0: eaux.set_point_solid(Vector2i(i, j))
			elif v < 200: eaux.set_point_weight_scale(Vector2i(i, j), 1.0 + (200 - v) * 0.02)
	eau_pret = true

func _mer(a: Dictionary) -> Vector2i:
	# la case d'eau devant le port
	while not vouloir_eau(): OS.delay_msec(5)
	var b := Vector2i(-1, -1); var bd := 1e9
	for d in range(16, 220, 10):
		for s in range(-60, 61, 20):
			var x: float = a.x + a.dx * d - a.dz * s; var z: float = a.z + a.dz * d + a.dx * s
			var c := Vector2i(int(x / 16.0), int(z / 16.0))
			if c.x < 0 or c.y < 0 or c.x > 3071 or c.y > 2559 or eaux.is_point_solid(c): continue
			if d + absf(s) * 0.5 < bd: bd = d + absf(s) * 0.5; b = c
	return b

func _par_eau(a: Dictionary, b: Dictionary) -> PackedVector3Array:
	var o := PackedVector3Array()
	var A := _mer(a); var B := _mer(b)
	if A.x < 0 or B.x < 0: return o
	while not vouloir_eau(): OS.delay_msec(5)
	var ids := eaux.get_id_path(A, B)
	if ids.size() < 2: return o
	var L := PackedVector2Array()
	for k in range(0, ids.size(), 2): L.append(Vector2(ids[k]) * 16.0 + Vector2(8, 8))
	L.append(Vector2(ids[-1]) * 16.0 + Vector2(8, 8))
	for it in 12:
		var N := L.duplicate()
		for k in range(1, L.size() - 1):
			var q := (L[k - 1] + L[k] + L[k + 1]) / 3.0
			if not eaux.is_point_solid(Vector2i(int(q.x / 16.0), int(q.y / 16.0))): N[k] = q
		L = N
	for q in L: o.append(Vector3(q.x, 0.05, q.y))
	return o

func _sous_terre(a: Dictionary, b: Dictionary) -> PackedVector3Array:
	var o := PackedVector3Array()
	var A := Vector2(a.x, a.z); var B := Vector2(b.x, b.z)
	var n := maxi(2, int(A.distance_to(B) / 25.0))
	for i in n + 1:
		var q := A.lerp(B, float(i) / n)
		o.append(Vector3(q.x, maxf(0.0, rail.haut(q.x, q.y)), q.y))
	return o

## port : sur la rive, face a l'eau. metro : au bord d'une rue, dans une grande ville
func place_speciale(m: String, x: float, z: float) -> Dictionary:
	for a in pa.g.arrets:
		if a.get("m", "route") == m and Vector2(a.x - x, a.z - z).length() < (160.0 if m == "eau" else 260.0): return {"non": "Un autre port est trop proche" if m == "eau" else "Une autre station est trop proche (260 m)"}
	if m == "metro":
		var t := ville_en(x, z)
		if t < 0: return {"non": "Le métro se construit dans une ville"}
		var v: Dictionary = villes[t]
		if not (v.rang == 0 or v.rang <= 1 and (pa.an() >= 1975 or pa.admin())): return {"non": "Métro possible à %s à partir de 1975" % v.nom if v.rang <= 1 else "Il faut une grande ville pour un métro"}
		var q := re.accrocher(x, z, 90.0)
		if q.is_empty(): return {"non": "Place l’entrée au bord d’une rue"}
		var c := Vector3(-q.dir.z, 0, q.dir.x)
		var p: Vector3 = q.p + c * (re.largeur(q.e) + 1.6)
		return {"x": p.x, "y": q.p.y + 0.12, "z": p.z, "dx": q.dir.x, "dz": q.dir.z}
	var h: float = rail.haut(x, z)
	if h < 0.6: return {"non": "Place le port sur la rive, pas dans l’eau"}
	if h > 12.0: return {"non": "Trop haut au-dessus de l’eau"}
	if rail.drap(x, z) & 1: return {"non": "La place est prise"}
	var bd := 1e9; var ba := 0.0
	for k in 32:
		for d in range(15, 95, 5):
			var u := Vector2.from_angle(k * TAU / 32.0) * d
			if rail.haut(x + u.x, z + u.y) < -1.0:
				if d < bd: bd = d; ba = k * TAU / 32.0
				break
	if bd > 1e8: return {"non": "Pas d’eau navigable à proximité"}
	# le quai s'avance vers l'eau jusqu'a laisser la rue et les maisons libres
	for t in range(-16, 72, 4):
		for tour: float in [0.0, 0.2, -0.2, 0.4, -0.4]:
			var u := Vector2.from_angle(ba + tour)
			var o := Vector2(x, z) + Vector2.from_angle(ba) * t
			if _quai_libre(o, u):
				var dos := o - u * 14.0
				var r := {"x": o.x, "y": clampf(rail.haut(dos.x, dos.y), 0.5, 3.0) + 0.1, "z": o.y, "dx": u.x, "dz": u.y}
				if _mer(r).x >= 0: return r
	return {"non": "Pas assez de place entre la rue et l’eau"}

func _quai_libre(o: Vector2, u: Vector2) -> bool:
	var v := Vector2(-u.y, u.x)
	# le dos touche la terre, l'avant est dans l'eau
	var dos := o - u * 14.0; var av := o + u * 34.0
	if rail.haut(dos.x, dos.y) < -0.3 or rail.haut(av.x, av.y) > -0.4: return false
	for a: float in [-16.5, -6.0, 5.0, 15.0, 26.0]:
		for b: float in [-24.0, -12.0, 0.0, 12.0, 24.0]:
			var p := o + u * a + v * b
			if rail.drap(p.x, p.y) & 1 and rail.haut(p.x, p.y) > 0.2: return false
			var q := re.accrocher(p.x, p.y, 16.0)
			if q.size() and q.d < re.largeur(q.e) + 2.0: return false
	return true

func poser_special(m: String, q: Dictionary, gratuit := false) -> Dictionary:
	var a := {"id": nouvel_id(), "nom": "", "e": -1, "s": 0.0, "x": q.x, "y": q.y, "z": q.z, "dx": q.dx, "dz": q.dz, "pax": 0.0, "servi": false, "niv": 0, "m": m}
	a.nom = _nom(q.x, q.z)
	if m == "eau":
		var v: String = a.nom.get_slice(" · ", 0)
		a.nom = "Port " + P.de(v)
		var k := 2
		while pa.g.arrets.any(func(o): return o.nom == a.nom):
			a.nom = "Port %s %d" % [P.de(v), k]
			k += 1
	pa.g.arrets.append(a)
	if not gratuit: pa.payer(PRIX_M[m], "build")
	_maj_arrets()
	ver += 1
	return a

## un arret plus grand garde plus de monde, et les bus y repartent plus vite
const Arrets := preload("res://arrets.gd")
var arr: Node3D
func au_sol(a: Dictionary) -> bool: return not a.has("gare") and not a.has("m")
func places(a: Dictionary) -> float: return Arrets.PLACES[clampi(int(a.niv), 0, 4)] if au_sol(a) else 1500.0 * (int(a.niv) + 1)
func niv_max(a: Dictionary) -> int: return 4 if au_sol(a) else 2
func niveau_pour(a: Dictionary) -> int: return Arrets.NIVEAU[clampi(int(a.niv) + 1, 0, 4)] if au_sol(a) else 17 if int(a.niv) else 7 if a.has("gare") else 9
func prix_plus(a: Dictionary) -> float: return Arrets.PRIX[clampi(int(a.niv) + 1, 0, 4)] if au_sol(a) else 60000.0 * (int(a.niv) + 1)
func agrandir(a: Dictionary) -> void:
	pa.payer(prix_plus(a), "build")
	a.niv = int(a.niv) + 1
	_maj_arrets()
	if a.has("gare"): rail.chantier(a)
	elif not a.has("m"):
		# un petit chantier de trottoir
		var d := Vector3(a.dx, 0, a.dz).normalized()
		var c := Vector3(-d.z, 0, d.x)
		var l: float = [4.0, 5.0, 8.0, 13.0, 19.0][clampi(int(a.niv), 0, 4)]
		tra.ouvrir(Vector3(a.x, a.y + 0.14, a.z) + c * (re.largeur(int(a.e)) + 1.45), d, c, Rect2(-l * 0.5, -1.0, l, 2.4), false, [], 5.0)
	ver += 1

const COUL_M := ["#f2c12e", "#2a6fd6", "#9a5bb5", "#e0762b", "#3aa56a", "#d6457a"]
## une ligne de metro entiere, d'un bout a l'autre de la ville
func plan_metro(t: int) -> Dictionary:
	var v: Dictionary = villes[t]
	var r := {"ok": false, "pourquoi": "", "S": [], "prix": 0.0}
	if not (v.rang == 0 or v.rang <= 1 and (pa.an() >= 1975 or pa.admin())):
		r.pourquoi = "Métro possible dans les grandes villes à partir de 1975"
		return r
	var k := 0
	for l in pa.g.lignes: if l.get("mode", "route") == "metro": k += 1
	var a: float = [0.0, PI / 2, PI / 4, -PI / 4][k % 4] + (0.2 if k >= 4 else 0.0)
	var n := 6 if v.rang == 0 else 5
	var R: float = v.Rs * 0.62
	for i in n:
		var u := -R + 2.0 * R * i / (n - 1)
		for dv in [0.0, 60.0, -60.0, 120.0, -120.0]:
			var x: float = v.x + cos(a) * u - sin(a) * dv; var z: float = v.z + sin(a) * u + cos(a) * dv
			var ex := {}
			for o in pa.g.arrets: if o.get("m", "") == "metro" and Vector2(o.x - x, o.z - z).length() < 200.0: ex = o
			if ex.is_empty():
				ex = place_speciale("metro", x, z)
				if ex.has("non") or r.S.any(func(o): return Vector2(o.x - ex.x, o.z - ex.z).length() < 260.0): continue
			elif ex in r.S: continue
			r.S.append(ex)
			break
	if r.S.size() < 3:
		r.pourquoi = "Pas assez de place pour une ligne de métro ici"
		return r
	r.v = meilleur("metro")
	for s in r.S: if not s.has("id"): r.prix += PRIX_M.metro
	r.prix += fiches[r.v].p
	r.ok = r.prix <= pa.g.argent
	if not r.ok: r.pourquoi = "Il manque " + P.eur(r.prix - pa.g.argent)
	return r

func construire_metro(r: Dictionary) -> Dictionary:
	var ids := []
	for s in r.S: ids.append(int(s.id if s.has("id") else poser_special("metro", s).id))
	var l := nouvelle_ligne(ids, false, "metro")
	acheter(l, r.v)
	return l

## le modele le plus recent d'un mode
func meilleur(m: String) -> String:
	var r := ""; var y := -1.0
	for v in sim.rveh:
		if v.get("m", "route") == m and not v.has("cg") and not v.has("reg") and v.y <= pa.an() and not (v.has("fin") and pa.an() > v.fin) and v.y >= y: r = v.id; y = v.y
	return r

func _poteau() -> void:
	for q in ["port", "metro"]:
		var k := MultiMesh.new()
		k.transform_format = MultiMesh.TRANSFORM_3D
		RenderingServer.multimesh_set_mesh(k.get_rid(), _forme(q, 0))
		var n := MultiMeshInstance3D.new()
		n.multimesh = k
		n.material_override = jeu.monde.mat_arbre
		n.custom_aabb = AABB(Vector3(-1e5, -1e3, -1e5), Vector3(2e5, 2e3, 2e5))
		add_child(n)
		mms["eau" if q == "port" else q] = k
	# l'abribus arrondi du jeu d'origine
	stop_mm = MultiMesh.new()
	stop_mm.transform_format = MultiMesh.TRANSFORM_3D
	RenderingServer.multimesh_set_mesh(stop_mm.get_rid(), _forme("arret", 0))
	var mi := MultiMeshInstance3D.new()
	mi.multimesh = stop_mm
	mi.material_override = jeu.monde.mat_arbre
	mi.custom_aabb = AABB(Vector3(-1e5, -1e3, -1e5), Vector3(2e5, 2e3, 2e5))
	add_child(mi)

## --- acces ---
## des tables pour retrouver tout de suite un arret, une ligne ou ses vehicules : avec cent lignes, chercher un par un freinait le jeu
var tab_a := {}; var tab_l := {}; var tab_v := {}
var sig := [null, null, null, null, -1, -1, -1, -1, -1]
func _tables() -> void:
	var g: Dictionary = pa.g
	if is_same(sig[0], g.arrets) and is_same(sig[1], g.gares) and is_same(sig[2], g.lignes) and is_same(sig[3], g.vehicules) and sig[4] == g.arrets.size() and sig[5] == g.gares.size() and sig[6] == g.lignes.size() and sig[7] == g.vehicules.size() and sig[8] == int(g.suivant): return
	sig = [g.arrets, g.gares, g.lignes, g.vehicules, g.arrets.size(), g.gares.size(), g.lignes.size(), g.vehicules.size(), int(g.suivant)]
	tab_a.clear(); tab_l.clear(); tab_v.clear()
	for a in g.gares: tab_a[int(a.id)] = a
	for a in g.arrets: tab_a[int(a.id)] = a
	for l in g.lignes: tab_l[int(l.id)] = l
	for v in g.vehicules:
		var k := int(v.ligne)
		if not tab_v.has(k): tab_v[k] = []
		tab_v[k].append(v)
func arret(id) -> Dictionary:
	_tables()
	return tab_a.get(int(id), {})
func tous() -> Array: return pa.g.arrets + pa.g.gares
func cap_de(v: Dictionary) -> float: return rail.infos(v.cons).cap if v.has("cons") else fiches[v.v].cap
func ligne(id) -> Dictionary:
	_tables()
	return tab_l.get(int(id), {})
func vehicules_de(id) -> Array:
	_tables()
	return tab_v.get(int(id), []).duplicate()
func nouvel_id() -> int:
	pa.g.suivant = int(pa.g.suivant) + 1
	return pa.g.suivant - 1

func ville_en(x: float, z: float, marge := 220.0) -> int:
	var b := -1; var bd := marge
	for i in villes.size():
		var d: float = Vector2(villes[i].x - x, villes[i].z - z).length() - villes[i].Rs * 1.1
		if d < bd: bd = d; b = i
	return b

const NOMS := {"notredame": "Notre-Dame", "cathedrale": "Cathédrale", "eglise": "Église", "chapelle": "Chapelle", "mairie": "Mairie", "beffroi": "Beffroi", "halle": "Halle", "chateau_eau": "Château d’eau", "moulin": "Moulin", "chateau": "Château", "phare": "Phare", "tour_fer": "Tour Eiffel", "arc": "Étoile", "kiosque": "Kiosque", "fontaine": "Fontaine", "statue": "Statue", "theatre": "Théâtre", "marche": "Marché", "grande_roue": "Grande roue", "arenes": "Arènes", "abbaye": "Abbaye", "ecole": "École", "poste": "Poste", "cinema": "Cinéma", "jardin": "Jardin", "jardin2": "Square", "basilique": "Sacré-Cœur", "opera": "Opéra", "louvre": "Louvre", "pantheon": "Panthéon", "invalides": "Invalides", "concorde": "Concorde", "trocadero": "Trocadéro", "madeleine": "Madeleine", "pompidou": "Beaubourg", "gare": "Gare", "nice_gare_nice": "Gare de Nice", "nice_gare_sud": "Gare du Sud", "nice_russe": "Cathédrale russe", "nice_massena": "Villa Masséna", "nice_westend": "Grand hôtel", "nice_mediterranee": "Palais de la mer", "nice_jetee": "Casino de la Jetée", "nice_prefecture": "Préfecture", "nice_gesu": "Le Gesù", "nice_justice": "Palais de justice", "nice_port_eglise": "Église du Port", "nice_morts": "Monument aux morts", "nice_garibaldi": "Garibaldi", "nice_lycee": "Lycée", "nice_mamac": "Musée d’art", "nice_anglais": "Château de l’Anglais", "nice_cascade": "Cascade du Château", "nice_kiosque": "Kiosque", "nice_misericorde": "Miséricorde", "nice_augustin": "Saint-Augustin", "nice_hopital": "Hôpital", "nice_jeanne": "Sainte-Jeanne-d’Arc", "nice_cinema": "Cinéma", "nice_magasin": "Grand magasin", "nice_pompiers": "Pompiers", "nice_gazometre": "Usine à gaz", "nice_tram": "Dépôt des trams", "nice_entrepot": "Docks du port", "nice_synagogue": "Synagogue", "nice_ecole2": "École du port", "gv_gare_lyon": "Gare de Lyon", "gv_gare_nord": "Gare du Nord", "gv_hdv_paris": "Hôtel de Ville", "gv_conciergerie": "Conciergerie", "gv_ste_chapelle": "Sainte-Chapelle", "gv_vendome": "Colonne Vendôme", "gv_bastille": "Bastille", "gv_st_jacques": "Tour Saint-Jacques", "gv_porte_denis": "Porte Saint-Denis", "gv_st_sulpice": "Saint-Sulpice", "gv_st_germain": "Saint-Germain-des-Prés", "gv_val_grace": "Val-de-Grâce", "gv_orsay": "Gare d’Orsay", "gv_institut": "Institut", "gv_cabaret": "Cabaret du Moulin", "gv_bazar": "Grand Bazar", "gv_bourse_paris": "Bourse", "gv_cirque": "Cirque", "gv_vosges": "Place des Vosges", "gv_opera_bastille": "Opéra Bastille", "gv_arche": "Grande Arche", "gv_bibliotheque": "Bibliothèque", "gv_st_charles": "Gare Saint-Charles", "gv_longchamp": "Palais Longchamp", "gv_reformes": "Les Réformés", "gv_porte_aix": "Porte d’Aix", "gv_charite": "Vieille Charité", "gv_bourse_marseille": "Bourse", "gv_radieuse": "Cité radieuse", "gv_pharo": "Palais du Pharo", "gv_savonnerie": "Savonnerie", "gv_fourviere": "Fourvière", "gv_tour_metal": "Tour de Fourvière", "gv_opera_lyon": "Opéra", "gv_opera_verriere": "Opéra", "gv_hotel_dieu": "Hôtel-Dieu", "gv_brotteaux": "Gare des Brotteaux", "gv_perrache": "Gare de Perrache", "gv_colonnes24": "Palais de justice", "gv_crayon": "Le Crayon", "gv_bourse_lyon": "Palais de la Bourse", "gv_hdv_lyon": "Hôtel de Ville", "gv_antique": "Théâtre antique", "gv_halle_lyon": "Grande Halle", "gv_cavalier": "Place Bellecour", "gv_fontaine_lyon": "Fontaine des Terreaux", "gv_vezelay": "Basilique de Vézelay", "gv_cluny": "Abbaye de Cluny", "gv_semur": "Tours de Semur", "gv_conques": "Abbatiale de Conques", "gv_trinite": "La Trinité", "gv_verneuil": "Tour Grise", "gv_deauville": "Casino de Deauville", "gv_trouville": "La Poissonnerie", "gv_cabourg": "Grand Hôtel", "gv_tournon": "Château de Tournon", "gv_rodez": "Cathédrale de Rodez", "gv_longwy": "Porte des Émaux", "gv_riquewihr": "Tour du Dolder", "gv_selestat": "Sainte-Foy", "gv_eguisheim": "Château d’Eguisheim", "gv_saint_quentin": "Hôtel de Ville", "gv_guise": "Palais social", "gv_obernai": "Puits aux six seaux", "gv_thann": "Collégiale de Thann", "gv_phalsbourg": "Porte de France", "gv_chinon": "Forteresse de Chinon", "gv_moret": "Vieux pont de Moret", "gv_jumieges": "Ruines de Jumièges", "gv_bar_le_duc": "Tour de l’Horloge", "gv_auvers": "Église d’Auvers", "gv_hautvillers": "Abbaye d’Hautvillers", "gv_milly": "Halle de Milly", "gv_lyons": "Halle de Lyons", "gv_barbizon": "Auberge des peintres", "gv_verzenay": "Phare des vignes", "gv_laguiole": "Taureau de Laguiole", "gv_camembert": "Ferme du camembert", "gv_ambert": "Mairie ronde", "gv_bort": "Les Orgues de Bort", "gv_brioude": "Saint-Julien", "gv_chevreuse": "Château de la Madeleine", "gv_issoudun": "Tour Blanche", "gv_marvejols": "Porte de Marvejols", "gv_sierck": "Château de Sierck", "gv_sainte_adresse": "Pain de Sucre"}
func _nom(x: float, z: float) -> String:
	var t: Dictionary = villes[0]; var bd := 1e9
	for o in villes:
		var d := Vector2(o.x - x, o.z - z).length()
		if d < bd: bd = d; t = o
	var suf := ""
	for m in sim.marques:
		# pas de nom d'un monument qui n'existe pas encore
		if m[5] and m[5] > pa.an(): continue
		if absf(m[1] - x) < 90 and absf(m[2] - z) < 90 and NOMS.has(String(m[0]).get_slice("~", 0)):
			suf = NOMS[String(m[0]).get_slice("~", 0)]
			break
	if suf == "":
		if bd < t.Rs * 0.3: suf = "Centre"
		elif bd > t.Rs * 1.2: suf = "Route"
		else:
			var dx: float = x - t.x; var dz: float = z - t.z
			suf = ("Est" if dx > 0 else "Ouest") if absf(dx) > absf(dz) else ("Sud" if dz > 0 else "Nord")
	var base := "%s · %s" % [t.nom, suf]
	var n := base; var k := 2
	var pris := {}
	for a in pa.g.arrets: pris[a.nom] = true
	while pris.has(n):
		n = "%s %d" % [base, k]
		k += 1
	return n

## --- poser ---
const PRIX_ARRET := 200.0
func poser_arret(q: Dictionary, gratuit := false) -> Dictionary:
	var l := re.longueur(q.e)
	var s := clampf(q.s, minf(10.0, l / 2), maxf(l - 10.0, l / 2))
	var c := re.place(q.e, s)
	var a := {"id": nouvel_id(), "nom": _nom(c.p.x, c.p.z), "e": q.e, "s": s, "x": c.p.x, "y": c.p.y, "z": c.p.z, "dx": c.dir.x, "dz": c.dir.z, "pax": 0.0, "servi": false, "niv": 0}
	pa.g.arrets.append(a)
	if not gratuit: pa.payer(PRIX_ARRET, "build")
	_maj_arrets()
	return a

func nouvelle_ligne(ids: Array, boucle := false, mode := "route") -> Dictionary:
	var n := 1
	var pris := {}
	for l in pa.g.lignes: pris[l.nom] = true
	while pris.has("Ligne %d" % n): n += 1
	var no := "Ligne %d" % n
	if mode == "metro":
		n = 1
		while pris.has("Métro %d" % n): n += 1
		no = "Métro %d" % n
	var l := {"id": nouvel_id(), "nom": no, "couleur": COUL_M[(n - 1) % 6] if mode == "metro" else COULEURS[(n - 1) % COULEURS.size()], "arrets": ids, "boucle": boucle, "mode": mode, "prix": 1.0, "gain": 0.0, "gain_avant": 0.0}
	pa.g.lignes.append(l)
	for i in ids: arret(i).servi = true
	mob_cle = ""
	_tracer(l)
	ver += 1
	return l

func acheter(l: Dictionary, modele: String) -> Dictionary:
	var f: Dictionary = fiches[modele]
	var n := 1
	for v in pa.g.vehicules: if not fiches[v.v].get("cg"): n += 1
	var v := {"id": nouvel_id(), "nom": {"metro": "Rame", "eau": "Bateau"}.get(f.get("m", ""), "Bus") + " %d" % n, "ligne": l.id, "v": modele, "couleur": pa.g.couleur, "k": 1, "cur": l.arrets[0], "gain": 0.0, "gain_avant": 0.0, "an": pa.an(), "q": 0.0, "de": 0, "t0": 0.0}
	pa.payer(f.p, "buy")
	pa.g.vehicules.append(v)
	vif[v.id] = {"etat": "quai", "t": 2.0 + hasard.randf() * 4.0, "sp": 0.0, "F": 0.0}
	mob_cle = ""
	ver += 1
	return v

func vendre(v: Dictionary) -> void:
	var f: Dictionary = fiches[v.v]
	if v.has("cons"):
		pa.g.argent += rail.infos(v.cons).prix * maxf(0.15, 0.55 - (pa.an() - v.an) * 0.02)
		rail.liberer(v)
	else: pa.g.argent += f.p * maxf(0.15, 0.5 - (pa.an() - v.an) * 0.03)
	_oter_vif(v.id)
	adieu(v)
	pa.g.vehicules.erase(v)
	mob_cle = ""
	ver += 1
	pa.change.emit()

## l'adieu d'un vehicule : ses kilometres, ses voyageurs, son plus beau trajet
func adieu(v: Dictionary) -> Dictionary:
	if int(v.get("vo", 0)) < 1: return {}
	var e := {"nom": v.nom, "v": v.v, "cons": v.has("cons"), "an": int(v.an), "fin": pa.an(), "km": v.get("km", 0.0), "vo": int(v.vo), "me": v.get("me", []), "couleur": v.couleur}
	if not pa.g.has("adieux"): pa.g.adieux = []
	pa.g.adieux.push_front(e)
	pa.g.adieux = pa.g.adieux.slice(0, 24)
	for k in ["vo", "km", "me"]: v.erase(k)
	pa.notifier("Adieu %s : %s voyageurs et %s km" % [e.nom, P.nb(e.vo), P.nb(e.km)], "")
	return e
## le vehicule se salit en roulant ; un depot de sa ville le rend propre
func _salir() -> void:
	var boue := 0.035 if pa.g.get("meteo", "") in ["pluie", "orage", "neige"] else 0.018
	for v in pa.g.vehicules:
		var max_ := clampf(0.35 + vie.age(v) * 0.045, 0.35, 1.0)
		v.sale = minf(max_, v.get("sale", 0.0) + boue) if dep.part(ligne(v.ligne)) >= 1.0 else maxf(vie.age(v) * 0.012, v.get("sale", 0.0) - 0.3)
func _crasse(v: Dictionary, w: Dictionary, L: Array) -> void:
	var s: float = snappedf(v.get("sale", 0.0), 0.02)
	if w.get("cr", -1.0) == s and w.get("crn", -1) == L[0].get_id(): return
	w.cr = s; w.crn = L[0].get_id()
	for i in L: RenderingServer.instance_geometry_set_shader_parameter(i, "crasse", s)

## les voyageurs se voient derriere les vitres : on cherche une fois par modele la hauteur de ses vitres de cote
var vitres := {}
func _vitre(id: String) -> float:
	if vitres.has(id): return vitres[id]
	var y := []
	var a := RenderingServer.mesh_surface_get_arrays(_forme(id, 1), 0)
	if a.size() > Mesh.ARRAY_COLOR and a[Mesh.ARRAY_COLOR] != null and a[Mesh.ARRAY_NORMAL] != null:
		var V: PackedVector3Array = a[Mesh.ARRAY_VERTEX]; var N: PackedVector3Array = a[Mesh.ARRAY_NORMAL]; var C: PackedColorArray = a[Mesh.ARRAY_COLOR]
		for i in V.size():
			var c := C[i]
			if absf(N[i].z) > 0.7 and c.b > 0.60 and c.b - c.r > 0.15 and c.g - c.r > 0.08 and c.b - c.g < 0.18: y.append(V[i].y)
	y.sort()
	var h := 0.0
	if y.size() >= 8:
		var bas: float = y[y.size() / 8]; var haut_: float = y[y.size() * 7 / 8]
		h = bas + clampf((haut_ - bas) * 0.60, 0.20, 0.44)
	vitres[id] = h
	return h
func _voyageurs(w: Dictionary, L: Array, ids: Array, plein: float) -> void:
	var s := snappedf(clampf(plein, 0.0, 1.0), 0.05)
	if w.get("vy", -1.0) == s and w.get("vyn", -1) == L[0].get_id(): return
	w.vy = s; w.vyn = L[0].get_id()
	for i in L.size():
		var h := _vitre(ids[i]) if s > 0.0 else 0.0
		RenderingServer.instance_geometry_set_shader_parameter(L[i], "voyageurs", Vector4(s * 0.92 if h > 0.0 else 0.0, h, float(i % 17) + float(w.vyn % 11), 0))

func supprimer_ligne(l: Dictionary) -> void:
	for v in vehicules_de(l.id): vendre(v)
	pa.g.lignes.erase(l)
	_effacer_trace(l.id)
	mob_cle = ""
	ver += 1
	for a in pa.g.arrets:
		a.servi = false
		for o in pa.g.lignes: if a.id in o.arrets: a.servi = true
	for a in pa.g.gares:
		a.servi = false
		for o in pa.g.lignes: if a.id in o.arrets: a.servi = true
	pa.change.emit()

func supprimer_arret(a: Dictionary) -> void:
	for l in pa.g.lignes.duplicate():
		if a.id in l.arrets:
			l.arrets.erase(a.id)
			if l.arrets.size() < 2: supprimer_ligne(l)
			else:
				for v in vehicules_de(l.id):
					if v.has("cons"): rail.liberer(v)
					_oter_vif(v.id)
				_tracer(l)
	if a.has("gare"): rail.supprimer_gare(a)
	else: pa.g.arrets.erase(a)
	_maj_arrets()
	mob_cle = ""
	ver += 1

## le meilleur bus disponible cette annee
func meilleur_bus(tram := false) -> String:
	tram = tram and pa.a(5)
	var r := ""
	# le dernier bus de ville ; les cars, les petits bus et les articules se choisissent a la main
	for tour in 2:
		for v in sim.rveh:
			var n: String = v.n
			if tour == 0 and not tram and (n.begins_with("Car ") or n.begins_with("Petit") or n.begins_with("Minibus") or n.contains("articulé") or n.contains("étages") or n.contains("bi-") or n.begins_with("Navette")): continue
			if v.y <= pa.an() and not v.has("m") and not v.has("cg") and not v.has("reg") and (not v.has("fin") or pa.an() <= v.fin) and (tram or not String(v.id).begins_with("tram")) and v.mod != "tram11": r = v.id
		if r != "": return r
	return r

## --- chemins et traces ---
func chemin(a: Dictionary, b: Dictionary, genre := 0) -> PackedVector3Array:
	if a.has("gare"):
		var o := PackedVector3Array([Vector3(a.x, a.y, a.z)])
		for q in rail.itineraire(a.id, b.id, genre):
			var L: PackedVector3Array = rail.points(q[0])
			if not q[1]: L.reverse()
			o.append_array(L)
		if o.size() < 2: return PackedVector3Array()
		o.append(Vector3(b.x, b.y, b.z))
		return o
	var k := "%d>%d" % [a.id, b.id]
	if a.has("m") and not chemins.has(k): chemins[k] = _sous_terre(a, b) if a.m == "metro" else _par_eau(a, b)
	if not chemins.has(k): chemins[k] = re.chemin({"e": int(a.e), "s": a.s}, {"e": int(b.e), "s": b.s})
	return chemins[k]

func _effacer_trace(id) -> void:
	if traces.has(int(id)):
		traces[int(id)].queue_free()
		traces.erase(int(id))

func _tracer(l: Dictionary) -> void:
	_effacer_trace(l.id)
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var n: int = l.arrets.size()
	var vus := {}
	for i in (n if l.boucle else n - 1):
		var a := arret(l.arrets[i]); var b := arret(l.arrets[(i + 1) % n])
		if a.is_empty() or b.is_empty(): continue
		var c := chemin(a, b, 1 if l.get("lgv", false) else 0)
		for k in c.size() - 1:
			var u := c[k]; var v := c[k + 1]
			var d := Vector3(v.x - u.x, 0, v.z - u.z).normalized()
			var t := Vector3(-d.z, 0, d.x)
			for q in [[u, -1.0], [u, 1.0], [v, 1.0], [u, -1.0], [v, 1.0], [v, -1.0]]:
				st.set_normal(t)
				st.set_uv(Vector2(q[1], 0))
				st.add_vertex(q[0])
	var m := MeshInstance3D.new()
	m.mesh = st.commit()
	if m.mesh == null or m.mesh.get_surface_count() == 0: return
	var mt := ShaderMaterial.new()
	mt.shader = load("res://ligne.gdshader")
	mt.set_shader_parameter("couleur", Color(l.couleur))
	m.material_override = mt
	m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	m.extra_cull_margin = 30.0
	add_child(m)
	traces[int(l.id)] = m

func _maj_arrets() -> void:
	for m in mms:
		var S: Array = pa.g.arrets.filter(func(a): return a.get("m", "") == m)
		mms[m].instance_count = S.size()
		for i in S.size():
			var a: Dictionary = S[i]
			var d := Vector3(a.dx, 0, a.dz)
			mms[m].set_instance_transform(i, Transform3D(Basis(d, Vector3.UP, Vector3(-d.z, 0, d.x)), Vector3(a.x, a.y, a.z)))
	arr.maj()

## une partie vient d'etre chargee ou commencee
func reprendre() -> void:
	partis.clear()
	while not re.pret or not rail.pret: OS.delay_msec(5)
	vie.garnir()
	riv.garnir()
	pub.poser_decors()
	for id in vif.keys(): _oter_vif(id)
	for id in traces.keys(): _effacer_trace(id)
	chemins.clear()
	mob_cle = ""
	# les routes du joueur d'abord : les lignes passent dessus
	jeu.monde.degage.clear()
	re.oublier()
	rou.reprendre()
	for i in villes.size(): pop[i] = pa.g.get("pop", {}).get(villes[i].nom, villes[i].pop0)
	_maj_arrets()
	for l in pa.g.lignes: _tracer(l)
	for v in pa.g.vehicules: if not v.has("cons"): vif[v.id] = {"etat": "quai", "t": 1.0 + hasard.randf() * 6.0, "sp": 0.0, "F": 0.0}
	vol.vider()
	for k in cab.fixe.size(): cab._vider(k)
	bet.vider()
	chp.vider()
	rail.reprendre()
	dep.reprendre()
	for g in pa.g.gares: rou.acces(g)
	jeu.monde.soigner(tous().filter(func(a): return a.get("soin", 0.0) > 0.02).map(func(a): return [a.x, a.z, a.soin]))
	ver += 1

func garder() -> void:
	var p := {}
	for i in villes.size(): if absf(pop[i] - villes[i].pop0) > 1.0: p[villes[i].nom] = snappedf(pop[i], 0.1)
	pa.g.pop = p

## --- le mouvement ---
var reste_a := 0.0
var allure_r := 1.0
var allure_m := 1.0
var allure_f := 1.0
var bouchon := 1.0         # les rues sont pleines le matin et le soir
func _process(dt: float) -> void:
	if not pa.en_jeu: return
	# plus personne aux commandes : la date repart, quelle que soit la facon de quitter
	if pa.conduit >= 0 and jeu.mode != "poste" and not (jeu.bus and jeu.bus.en_cours()): rendre()
	allure_m = vie.allure(false)
	allure_r = allure_m * pro.allure()
	allure_f = vie.allure(true)
	bouchon = 0.78 if ges.pointe() and pa.reglage("jour", true) else 1.0
	if pa.vitesse > 0 and not pa.retenue:
		var t: float = dt * pa.vitesse
		if pa.conduit < 0: reste_a += t / pa.DUREE_MOIS
		if reste_a >= 0.05:
			affluer(reste_a)
			reste_a = 0.0
		var n := ceili(t / 0.05)
		for v in pa.g.vehicules:
			if pa.conduit >= 0 and int(v.id) != pa.conduit:
				# les autres finissent leur trajet, puis attendent que tu aies fini : la voie et la rue sont a toi
				var w: Dictionary = vif.get(v.id, {})
				if v.has("cons") or w.get("etat", "") != "route" or w.F > w.cum[w.cum.size() - 1] - 3.0: continue
			for i in n:
				if v.has("cons"): rail.avancer(v, t / n)
				else: _avancer(v, t / n)
		if pa.conduit < 0: riv.avancer(minf(t, 0.4))
	_dessiner(dt)

## tu prends les commandes : la date s'arrete, les autres trains se garent, un quai t'attend partout
func conduire(v: Dictionary) -> void:
	pa.conduit = int(v.id)
	rail.degager_voie(v)
func rendre() -> void: pa.conduit = -1
## quelques voyageurs t'attendent toujours : conduire rapporte un peu, contre ton temps
func attendre(v: Dictionary, B: Dictionary) -> void:
	if B.has("pax") and pa.conduit == int(v.id): B.pax = maxf(B.pax, roundf(cap_de(v) * hasard.randf_range(0.25, 0.6)))

func creux(l: Dictionary) -> int:
	var c = l.get("creux", 0)
	return (2 if c else 0) if c is bool else clampi(int(c), 0, 2)
var partis := {}             # dernier depart de chaque terminus
## l'horaire de la ligne : heures de service, puis l'ecart voulu entre deux departs d'un terminus ; vrai s'il faut attendre
func tete(l: Dictionary, cur: int) -> bool: return cur == int(l.arrets[0]) or not l.boucle and cur == int(l.arrets[-1])
func service(l: Dictionary) -> bool:
	var h: float = jeu.temps.heure * 24.0
	return h >= 5.0 or not l.get("nuit", false)
func ecart_voulu(l: Dictionary) -> float:
	var c: float = float(l.get("cad", 0.0)) * 60.0
	return c if c > 0.0 else minf(90.0, rythme(l).att * 60.0) * 0.85
func _tenir(v: Dictionary, w: Dictionary, l: Dictionary) -> bool:
	if not tete(l, int(v.cur)) or pa.conduit == int(v.id): return false
	if not service(l):
		w.t = 1.5; w.msg = "Reprend à 5 h"
		return true
	var fer: bool = l.get("mode", "route") == "rail"
	var ou := "%d:%d" % [int(l.id), int(v.cur)]
	var h: float = (pa.g.mois + pa.g.frac) * pa.DUREE_MOIS
	var der: float = h - float(partis.get(ou, -1e9))
	if not w.get("regle", false) and vehicules_de(l.id).size() > (0 if l.get("cad", 0) else 1) and der > -400.0 and (not fer or l.get("cad", 0)):
		var ecart: float = ecart_voulu(l) - der
		if ecart > 0.5:
			w.regle = true
			w.t = ecart
			w.msg = ""
			partis[ou] = h + ecart
			return true
	if not w.get("regle", false): partis[ou] = h
	w.regle = false
	return false
## les prochains departs d'un terminus, en secondes : ce qui attend deja a quai, puis la cadence
func departs_de(l: Dictionary, bout: int) -> Array:
	var o := []; var id: int = int(l.arrets[bout])
	for v in vehicules_de(l.id):
		var w: Dictionary = vif.get(v.id, {})
		if int(v.cur) == id and w.get("etat", "") == "quai": o.append([maxf(0.0, w.get("t", 0.0)), v])
	o.sort_custom(func(a, b): return a[0] < b[0])
	return o
func _depart(v: Dictionary, w: Dictionary) -> void:
	# service reduit : hors des heures de pointe, un vehicule sur deux attend a son arret
	var lc := ligne(v.ligne)
	var cr := creux(lc)
	var rg: int = vehicules_de(v.ligne).find(v) if cr else 0
	if cr and not ges.pointe() and (rg % 2 == 1 if cr == 2 else rg % 3 == 2):
		w.t = 1.5
		w.msg = ""
		return
	if vie.age(v) >= vie.duree(v) and hasard.randf() < 0.04 + 0.01 * (vie.age(v) - vie.duree(v)):
		w.etat = "bloque"; w.msg = "En panne : réparation en cours"; w.t = 22.0
		return
	var l := ligne(v.ligne)
	if l.is_empty() or l.arrets.size() < 2:
		w.etat = "bloque"; w.msg = "Ligne incomplète"; w.t = 3.0
		return
	if _tenir(v, w, l): return
	v.k = int(v.k) % l.arrets.size()
	if int(l.arrets[v.k]) == int(v.cur): v.k = (int(v.k) + 1) % l.arrets.size()
	var A := arret(v.cur); var B := arret(l.arrets[v.k])
	if A.is_empty():
		v.cur = l.arrets[0]
		w.t = 1.0
		return
	var c := chemin(A, B)
	if c.size() < 2:
		w.etat = "bloque"; w.msg = ("Pas de voie d’eau vers " if A.has("m") else "Pas de route vers ") + B.nom; w.t = 4.0
		return
	w.merge(Reseau.voie(c, 0.0 if A.has("m") else 1.7), true)
	w.lent = not A.has("m")
	if v.q < 1.0 and not fiches[v.v].has("cg"):
		var q := minf(fiches[v.v].cap, floorf(A.pax))
		if q > 0:
			A.pax -= q
			v.q = q; v.de = A.id; v.t0 = pa.g.mois + pa.g.frac
	if fiches[v.v].has("cg"): charger_fret(v, A, l, {fiches[v.v].cg: fiches[v.v].cap})
	w.F = 0.0; w.sp = 0.0; w.i = 0; w.etat = "route"; w.msg = ""; w.vers = B.id

func _avancer(v: Dictionary, dt: float) -> void:
	if not vif.has(v.id): vif[v.id] = {"etat": "quai", "t": 1.0, "sp": 0.0, "F": 0.0}
	var w: Dictionary = vif[v.id]
	if jeu.poste and jeu.poste.actif(v): jeu.poste.mener(v, w, dt); return
	if jeu.bus and jeu.bus.actif(v): jeu.bus.mener(v, w, dt); return
	if w.get("panne", 0.0) > 0.0:
		w.panne -= dt
		w.sp = 0.0
		pro.retard(ligne(v.ligne), "panne", dt)
		return
	if w.etat != "route":
		w.t -= dt
		if w.t <= 0: _depart(v, w)
		return
	var cum: PackedFloat32Array = w.cum
	var fin := cum[cum.size() - 1]
	var va: float = minf(fiches[v.v].vmax / 3.6 * allure_r, sqrt(2.8 * maxf(0.0, fin - w.F)) + 0.2)
	var tour: PackedFloat32Array = w.tour
	var i: int = w.i
	while i < cum.size() - 2 and cum[i + 1] <= w.F: i += 1
	w.i = i
	for k in range(i, cum.size()):
		var d: float = cum[k] - w.F
		if d > 40.0: break
		if tour[k] > 0.45 and w.get("lent", true): va = minf(va, maxf(4.5, sqrt(20.25 + 2.8 * maxf(0.0, d))))
	if w.has("gene") and w.gene < 900.0:
		var vb := minf(va, maxf(0.0, w.gene * 0.8))
		if vb < va - 0.3: w.rt = w.get("rt", 0.0) + dt * (1.0 - vb / maxf(1.0, va))
		va = vb
	if passages.fermes.size() and not fiches[v.v].get("m", "") in ["metro", "eau"]:
		var pos := position_de(v)
		if pos.size():
			var g: float = passages.libre(pos[0], pos[1]) - 3.0
			if g < 60.0: va = minf(va, sqrt(3.0 * maxf(0.0, g)))
	# au feu rouge, le bus attend comme les autos ; en avance rapide il passe, sinon il perdrait des minutes
	if feu.pres.size() and pa.vitesse <= 1 and not fiches[v.v].get("m", "") in ["metro", "eau"]:
		var pos := position_de(v)
		if pos.size():
			var g: float = feu.libre(pos[0], pos[1], w.sp) - 3.0
			if g < 60.0: va = minf(va, sqrt(3.0 * maxf(0.0, g)))
	if bouchon < 1.0 and not fiches[v.v].get("m", "") in ["metro", "eau"] and va > 3.0:
		va *= bouchon
		w.rt = w.get("rt", 0.0) + dt * (1.0 - bouchon)
	if allure_m < 0.99: w.rm = w.get("rm", 0.0) + dt * (1.0 - allure_m)
	w.sp = minf(va, w.sp + 1.1 * dt) if w.sp < va else maxf(va, w.sp - 4.0 * dt)
	w.F += w.sp * dt
	if w.F < fin - 0.05: return
	w.F = fin
	_arrivee(v, w)

func _arrivee(v: Dictionary, w: Dictionary) -> void:
	var l := ligne(v.ligne)
	var B := arret(w.vers)
	v.cur = w.vers
	w.etat = "quai"
	w.sp = 0.0
	if B.is_empty() or l.is_empty(): return
	pro.retard(l, "n", 1.0)
	# un demi-tour en route, dans un terminus : le train change de sens et repart vers le meme arret
	if v.has("cons") and not l.arrets.any(func(i): return int(i) == int(B.id)):
		if w.has("cum") and w.cum.size(): v.km = v.get("km", 0.0) + w.cum[w.cum.size() - 1] / 1000.0
		w.t = 5.0
		return
	if w.has("cum") and w.cum.size(): v.km = v.get("km", 0.0) + w.cum[w.cum.size() - 1] / 1000.0
	if w.get("rt", 0.0) > 0.0: pro.retard(l, "trafic", w.rt); w.rt = 0.0
	if w.get("rm", 0.0) > 0.0: pro.retard(l, "meteo", w.rm); w.rm = 0.0
	if au_sol(B) and B.pax > places(B) * 0.8: pro.retard(l, "foule", 5.0)
	if v.q >= 1.0:
		var A := arret(v.de)
		var dist := Vector2(A.x - B.x, A.z - B.z).length() / 1000.0 if A.size() else 0.3
		var c: Dictionary = sim.cargo.pax
		var secs := maxf(5.0, (pa.g.mois + pa.g.frac - v.t0) * pa.DUREE_MOIS)
		var kmh := dist / (secs / 3600.0)
		var d: Dictionary = sim.diff[int(pa.g.diff)]
		var gain := roundf(tarif(v.has("cons")) * v.q * (c.b + c.r * maxf(0.2, dist)) * (0.65 + 0.35 * minf(1.0, kmh / (90.0 if v.has("cons") else 60.0))) * d.rev * (1.0 if v.has("cons") or l.get("mode", "route") == "eau" else 0.85 if l.get("mode", "route") == "metro" else TYPES[genre(l)][1]) * l.prix * (0.92 if l.get("abo", false) else 1.0) * (0.93 if l.get("red", false) else 1.0) * (0.90 if l.get("ete", false) and int(pa.g.mois) % 12 in [5, 6, 7, 8] else 1.0) * _bonus(B) * vie.recette(B, v.has("cons")) * chx.part(l) * (1.1 if int(l.get("ponct", -1)) >= int(pa.g.mois) else 1.0) * ges.service() * (0.6 if ges.greve() else 1.0))
		pa.g.voyageurs = int(pa.g.voyageurs) + int(v.q)
		v.vo = int(v.get("vo", 0)) + int(v.q)
		if v.q > v.get("me", [0.0, 0])[0]: v.me = [v.q, int(pa.g.mois), B.nom]
		# un voyageur traine a moins de 8 km/h n'est pas content
		pa.exper(v.q * 0.1 * clampf(kmh / 16.0, 0.0, 1.0), "Voyageurs satisfaits")
		if A.size(): vie.transporte(A, v.q)
		flu.transporte(A, B, v.q)
		v.gain += gain
		l.gain += gain
		compter(l, "pax", gain)
		pa.gagner(gain, "pax")
		bulles.append([Vector3(B.x, B.y + 9.0, B.z), "+ " + P.eur(gain), 0.0])
		v.mvt = v.q
		v.q = 0.0
	_livrer_fret(v, B, l)
	w.t = 6.0 * (Arrets.MONTEE[clampi(int(B.niv), 0, 4)] if au_sol(B) else 1.0) + (2.0 if pa.g.get("corr", false) else 0.0)
	if au_sol(B) and B.pax > places(B) * 0.8: w.t += 5.0
	v.k = (int(v.k) + 1) % l.arrets.size()
	if not l.boucle and l.arrets.size() > 2:
		# aller puis retour
		var s: int = v.get("sens", 1)
		var i: int = l.arrets.find(B.id)
		if i == l.arrets.size() - 1: s = -1
		elif i == 0: s = 1
		v.sens = s
		v.k = clampi(i + s, 0, l.arrets.size() - 1)

## marchandises : chaque wagon ne prend que la sienne, et seulement si quelqu'un l'attend plus loin
func charger_fret(v: Dictionary, A: Dictionary, l: Dictionary, caps: Dictionary) -> void:
	if not v.has("fret"): v.fret = {}
	if caps.has("fret"):
		# un cargo ou un camion prend de tout : la marchandise la plus abondante qui a un client
		if v.fret.size(): return
		var b := ""
		for c in A.get("fret", {}):
			if A.fret[c] >= 1.0 and (b == "" or A.fret[c] > A.fret[b]) and l.arrets.any(func(i): return int(i) != int(A.id) and arret(i).size() and ind.accepte(arret(i), c)): b = c
		if b == "": return
		caps = {b: caps.fret}
	for c in caps:
		if c == "pax" or v.fret.has(c): continue
		var q: float = minf(caps[c], floorf(A.get("fret", {}).get(c, 0.0)))
		if q < 1.0: continue
		var ok := false
		for i in l.arrets:
			var o := arret(i)
			if o.size() and int(o.id) != int(A.id) and ind.accepte(o, c): ok = true
		if not ok: continue
		A.fret[c] -= q
		v.fret[c] = {"q": q, "de": A.id, "t0": pa.g.mois + pa.g.frac}

func _livrer_fret(v: Dictionary, B: Dictionary, l: Dictionary) -> void:
	var tot := 0.0
	for c in v.get("fret", {}).keys():
		if not ind.accepte(B, c): continue
		var f: Dictionary = v.fret[c]
		var A := arret(f.de)
		var dist := Vector2(A.x - B.x, A.z - B.z).length() / 1000.0 if A.size() else 0.5
		var secs := maxf(5.0, (pa.g.mois + pa.g.frac - f.t0) * pa.DUREE_MOIS)
		var k: Dictionary = sim.cargo[c]
		tot += f.q * (k.b + maxf(0.3, dist) * k.r) * (0.65 + 0.35 * minf(1.0, dist / (secs / 3600.0) / 90.0)) * sim.diff[int(pa.g.diff)].rev * ges.niveau_de_vie() * (1.1 if pa.g.comp == "est" and pa.an() < 1938 else 1.0)
		pa.g.tonnes = pa.g.get("tonnes", 0.0) + f.q
		ind.livre(B, c, f.q)
		vie.livre(B, c, f.q)
		v.mvt = v.get("mvt", 0.0) + f.q
		v.fret.erase(c)
	if tot <= 0.0: return
	tot = roundf(tot)
	v.gain += tot
	l.gain += tot
	compter(l, "fret", tot)
	pa.gagner(tot, "fret")
	bulles.append([Vector3(B.x, B.y + 13.0, B.z), "+ " + P.eur(tot), 0.0])

const REG := {"plm": [["azu", "mon", "pro", "rho"], 1.15], "etat": [["nor"], 1.2], "nord": [["idf"], 1.15], "est": [["cha"], 1.2]}
func _bonus(a: Dictionary) -> float:
	if pa.an() >= 1938 or not REG.has(pa.g.comp): return 1.0
	var i := ville_en(a.x, a.z)
	return REG[pa.g.comp][1] if i >= 0 and villes[i].reg in REG[pa.g.comp][0] else 1.0

## --- la demande des habitants, batiment par batiment ---
func genre(l: Dictionary) -> String:
	var v := {}
	var S := []
	for i in l.arrets:
		var a := arret(i)
		if a.is_empty(): continue
		S.append(Vector2(a.x, a.z))
		var t := ville_en(a.x, a.z, 900.0)
		if t >= 0: v[t] = true
	if v.size() <= 1: return "urb"
	var e := 0.0
	for a in S: for b in S: e = maxf(e, a.distance_to(b))
	return "peri" if e < 6000.0 else "car"

## longueur, minutes d'attente entre deux passages, nombre de vehicules
func rythme(l: Dictionary) -> Dictionary:
	var n: int = l.arrets.size()
	if n < 2: return {"len": 0.0, "att": 999.0, "n": 0, "aller": 0.0}
	var len := 0.0
	for i in range(1, n):
		var a := arret(l.arrets[i - 1]); var b := arret(l.arrets[i])
		len += Vector2(a.x - b.x, a.z - b.z).length() * 1.25
	if l.boucle:
		var a := arret(l.arrets[n - 1]); var b := arret(l.arrets[0])
		len += Vector2(a.x - b.x, a.z - b.z).length() * 1.25
	else: len *= 2.0
	var vs := vehicules_de(l.id)
	var fer: bool = l.get("mode", "route") == "rail"
	var sp := maxf(3.0, (rail.infos(vs[0].cons).vmax if fer else fiches[vs[0].v].vmax) / 3.6 * 0.6) if vs.size() else 14.0 if fer else 6.0
	var cyc := len / sp / 60.0 + n * 0.6 * (1.0 if l.boucle else 2.0)
	return {"len": len, "att": cyc / vs.size() if vs.size() else 999.0, "n": vs.size(), "aller": len / (1.0 if l.boucle else 2.0) / sp / 60.0}

func compter(l: Dictionary, k: String, v: float) -> void:
	if not l.has("cpt"): l.cpt = {}
	l.cpt[k] = l.cpt.get(k, 0.0) + v
func _marche(d: float, r0: float, r1: float) -> float: return 1.0 if d <= r0 else 0.0 if d >= r1 else 1.0 - (d - r0) / (r1 - r0)

func habitants() -> void:
	var cle := str(ver)
	if cle == mob_cle: return
	mob_cle = cle
	mob.clear()
	changes.clear()
	var parts := {}
	var tot := {}
	for a in tous():
		mob[int(a.id)] = {"pop": 0.0, "cen": 0.0, "tou": 0.0, "v": {}, "q": 0.0, "A": 0.0, "dest": 0}
		if not a.servi: continue
		var k: float = 1.0 + (0.12 if au_sol(a) else 0.25) * a.niv
		var ry_: Array = RAYON["rail" if a.has("gare") else a.get("m", "route")]
		var r0: float = ry_[0] * k
		var r1: float = ry_[1] * k
		for gi in range(int((a.x - r1) / 100.0), int((a.x + r1) / 100.0) + 1):
			for gj in range(int((a.z - r1) / 100.0), int((a.z + r1) / 100.0) + 1):
				var g := gj * bat_gx + gi
				if g < 0 or g >= bat_d.size() - 1: continue
				for b in range(bat_d[g], bat_d[g + 1]):
					var f := _marche(Vector2(bat[b * 6] - a.x, bat[b * 6 + 1] - a.z).length(), r0, r1)
					if f > 0.0:
						if not parts.has(b): parts[b] = []
						parts[b].append([int(a.id), f])
						tot[b] = tot.get(b, 0.0) + f
	var cv := {}
	for b in parts:
		var t := int(bat[b * 6 + 4])
		# les batiments pas encore construits ne comptent pas
		var cap := bat[b * 6 + 2] * _bati(t, bat[b * 6 + 5])
		if cap <= 0.0: continue
		var F := minf(1.0, tot[b])
		cv[t] = cv.get(t, 0.0) + cap * F
		for q in parts[b]:
			var p: float = cap * F * q[1] / tot[b]
			var m: Dictionary = mob[q[0]]
			m.pop += p
			m.cen += p * bat[b * 6 + 3]
			m.v[t] = m.v.get(t, 0.0) + p
	couv.fill(0.0)
	for t in cv: couv[t] = cv[t] / maxf(1.0, pop[t])
	for m in sim.marques:
		if m[4]: continue
		for a in tous():
			if absf(a.x - m[1]) < 600 and absf(a.z - m[2]) < 600 and Vector2(a.x - m[1], a.z - m[2]).length() < 600: mob[int(a.id)].tou += 400.0 if String(m[0]).get_slice("~", 0) in ["plage", "port", "cathedrale", "notredame", "tour_fer", "basilique", "chateau", "arenes", "opera", "abbaye"] else 120.0
	# un aeroport amene ses voyageurs, comme une plage ou une gare : de plus en plus, a mesure que l'on prend l'avion
	for a in tous(): mob[int(a.id)].tou += aeroport(a.x, a.z)
	var ry := {}
	for l in pa.g.lignes: ry[l.id] = rythme(l)
	for a in tous():
		var m: Dictionary = mob[int(a.id)]
		var manque := 1.0
		# le trajet le plus court en temps, attente comprise : [minutes, ligne, deuxieme ligne]
		var vus := {}
		for l in pa.g.lignes:
			if not a.id in l.arrets: continue
			var R: Dictionary = ry[l.id]
			manque *= 1.0 - maxf(0.15, minf(1.0, 1.3 - R.att / 40.0))
			for i in l.arrets: _mieux(vus, int(i), R.att * 0.5 + _roule(l, R, a, arret(i)), l.id, 0)
			for o in pa.g.lignes:
				if o.id == l.id: continue
				var x := _change(l, o)
				if x.is_empty(): continue
				var av: float = R.att * 0.5 + _roule(l, R, a, x[0]) + 3.0 + ry[o.id].att * (0.25 if pa.g.get("corr", false) else 0.5)
				for i in o.arrets: _mieux(vus, int(i), av + _roule(o, ry[o.id], x[1], arret(i)), l.id, o.id)
		vus.erase(int(a.id))
		m.q = 1.0 - manque
		var s := 0.0
		m.traj = []
		for i in vus:
			if not mob.has(i): continue
			var d: Dictionary = mob[i]
			var ailleurs := false
			for t in d.v: if not m.v.has(t): ailleurs = true
			var b := arret(i)
			# sinon, a pied puis en auto : si c'est plus rapide que nous, beaucoup font sans nous
			var pied := Vector2(a.x - b.x, a.z - b.z).length() * 1.25 / ALLURE_PIED / 60.0
			var f := clampf(1.3 - 0.4 * vus[i][0] / maxf(1.0, pied), 0.2, 1.1)
			if vus[i][2]: f *= 0.85
			var g: float = (d.pop * (1.0 + 1.2 * (d.cen / d.pop if d.pop > 0 else 0.0)) + d.tou) * f * (1.35 if ailleurs else 1.0)
			s += g
			m.traj.append([g, i, vus[i][0], vus[i][1], vus[i][2], pied])
		m.traj.sort_custom(func(x, y): return x[0] > y[0])
		m.A = 1.0 - exp(-s / 1800.0)
		m.dest = vus.size()

func aeroport(x: float, z: float) -> float:
	if vol == null: return 0.0
	var t := 0.0
	for o in vol.ouverts():
		if absf(o.x - x) > 900.0 or absf(o.z - z) > 900.0: continue
		var d := Vector2(o.x - x, o.z - z).length()
		t += remap(clampf(pa.an(), 1920, 2000), 1920, 2000, 250.0, 2400.0) * clampf(1.25 - d / 900.0, 0.0, 1.0)
	return t
const ALLURE_PIED := 1.3
func _mieux(vus: Dictionary, i: int, t: float, l: int, o: int) -> void:
	if not vus.has(i) or t < vus[i][0]: vus[i] = [t, l, o]
## minutes a bord entre deux arrets d'une ligne
func _roule(l: Dictionary, R: Dictionary, a: Dictionary, b: Dictionary) -> float:
	if a.is_empty() or b.is_empty() or a.id == b.id: return 0.0
	var i: int = l.arrets.find(a.id); var j: int = l.arrets.find(b.id)
	var n: int = l.arrets.size()
	if i < 0 or j < 0: return 0.0
	var pas := absi(j - i)
	if l.boucle: pas = posmod(j - i, n)
	return R.aller * pas / maxf(1.0, n - (0.0 if l.boucle else 1.0))
## ou l'on change : [arret de la premiere ligne, arret de la seconde]
func _change(a: Dictionary, b: Dictionary) -> Array:
	var k := "%d-%d" % [int(a.id), int(b.id)]
	if not changes.has(k):
		var r := []; var best := 250.0
		for i in a.arrets:
			var x := arret(i)
			for j in b.arrets:
				var y := arret(j)
				if x.is_empty() or y.is_empty(): continue
				var d := Vector2(x.x - y.x, x.z - y.z).length()
				if d < best: best = d; r = [x, y]
		changes[k] = r
	return changes[k]
var changes := {}

func _bati(t: int, rang: float) -> float:
	# les villes grandissent : les premiers batiments d'abord
	var v: Dictionary = villes[t]
	return 1.0 if rang < v.n * clampf(pop[t] / maxf(1.0, _plein(t)), 0.0, 1.0) else 0.0

var pleins := {}
func _plein(t: int) -> float:
	if pleins.is_empty():
		for b in bat.size() / 6: pleins[int(bat[b * 6 + 4])] = pleins.get(int(bat[b * 6 + 4]), 0.0) + bat[b * 6 + 2]
	return pleins.get(t, 1.0)

func _croise(a: Dictionary, b: Dictionary) -> bool:
	for i in a.arrets:
		var x := arret(i)
		for j in b.arrets:
			var y := arret(j)
			if Vector2(x.x - y.x, x.z - y.z).length() < 250.0: return true
	return false

## un arret de bus desservi devant la gare : 20 % de voyageurs en plus
func pole(g: Dictionary) -> float:
	for a in pa.g.arrets: if a.servi and Vector2(a.x - g.x, a.z - g.z).length() < 150.0: return 1.2
	return 1.0

## des abonnes passent par cet arret : ils prennent la ligne plus souvent
func abonne(a: Dictionary) -> bool:
	for l in pa.g.lignes: if l.get("abo", false) and a.id in l.arrets: return true
	return false

## les enfants, les anciens et les familles nombreuses paient moins : ils viennent plus
func reduit(a: Dictionary) -> bool:
	for l in pa.g.lignes: if l.get("red", false) and a.id in l.arrets: return true
	return false
## le billet d'ete, de juin a septembre : il plait surtout la ou l'on vient en visite
func billet_ete(a: Dictionary, m: Dictionary) -> float:
	if not int(pa.g.mois) % 12 in [5, 6, 7, 8]: return 1.0
	for l in pa.g.lignes: if l.get("ete", false) and a.id in l.arrets: return 1.10 + 0.20 * clampf(float(m.tou) / 2500.0, 0.0, 1.0)
	return 1.0

## un kiosque de 1900 garde en bon etat attire les promeneurs, surtout dans les villes que l'on visite
func kiosque_ancien(a: Dictionary, v: int) -> float:
	if a.has("gare") or a.get("garde", "") == "" or pa.an() < 1955: return 1.0
	return 1.12 if v >= 0 and float(villes[v].tou) > 0.0 else 1.06
## tout ce qui remplit ou vide un arret : le meme calcul sert au jeu et au « Pourquoi ? »
func facteurs(a: Dictionary, m: Dictionary) -> Array:
	var v := ville_en(a.x, a.z)
	var h: float = vie.temps_qui_pousse(v)
	return [
		["Les lieux où ils peuvent aller", m.A], ["La fréquence des passages", 0.3 + 0.7 * m.q],
		["L’heure de la journée", ges.foule()], ["La saison", pro.saison(v)], ["Le temps qu’il fait", h],
		["Les fêtes et les événements", vie.affluence(v) / h], ["Ta réputation ici", ges.attrait(v)],
		["Un arrêt de bus devant la gare", pole(a)] if a.has("gare") else ["Les compagnies rivales", riv.part(a)],
		["Les études de confort", pro.attrait()], ["Les abonnements", 1.15 if abonne(a) else 1.0], ["Le billet réduit", 1.12 if reduit(a) else 1.0], ["Le billet d’été", billet_ete(a, m)], ["Ta renommée", 1.1 if pa.a(20) else 1.0],
		["Le vieux kiosque, que l’on vient voir", kiosque_ancien(a, v)], ["Les vacances", nou.foule(v)], ["Carnaval ou Grand Prix", fet.foule(v)], ["Un train de légende", nou.elan(a)]]

## les voyageurs arrivent au fil du mois, pas tous le premier jour
func affluer(part: float) -> void:
	habitants()
	for a in tous():
		if not a.servi: continue
		var m: Dictionary = mob.get(int(a.id), {})
		if m.is_empty() or m.pop <= 0.0 and m.tou <= 0.0: continue
		var plus: float = (m.pop / 12.0 + m.tou * 0.012) * 1.45 * ech_mois * part
		for f in facteurs(a, m): plus *= f[1]
		var pl := places(a)
		# arret plein : ils renoncent, et on les compte
		if a.pax + plus > pl: a.perd = a.get("perd", 0.0) + a.pax + plus - pl
		a.pax = minf(pl, a.pax + plus)

## une ligne avec au moins un vehicule passe-t-elle ici ?
func cou(a: Dictionary) -> bool: return pa.g.lignes.any(func(l): return a.id in l.arrets and vehicules_de(l.id).size() > 0)
## les quartiers ou l'on attend peu et ou personne ne renonce repeignent leurs volets, un peu plus chaque mois
func soigner() -> void:
	var L := []
	for a in tous():
		if not a.servi: a.erase("soin"); continue
		var but: float = clampf(1.15 - a.get("perdus", 0.0) / maxf(1.0, places(a)), 0.0, 1.0) * clampf(mob.get(int(a.id), {}).get("q", 0.0) * 1.25, 0.0, 1.0)
		a.soin = snappedf(move_toward(float(a.get("soin", 0.0)), but, 0.05), 0.01)
		if a.soin > 0.02: L.append([a.x, a.z, a.soin])
	jeu.monde.soigner(L)
## le mois des lignes, en quatre morceaux : le jeu en fait un par image (partie.gd), pour ne jamais bloquer
func mois() -> void: for f in mois_en(): f.call()
func mois_en() -> Array: return [habitants, _mois_soin, _mois_quartiers, _mois_comptes]
func _mois_soin() -> void:
	_salir()
	soigner()
func _mois_quartiers() -> void:
	for a in pa.g.arrets:
		a.perdus = lerpf(a.get("perdus", 0.0), a.get("perd", 0.0), 0.5)
		a.perd = 0.0
	arr.quartiers()
	if int(pa.g.mois) % 12 == 0: arr.maj()
func _mois_comptes() -> void:
	ind.mois()
	for t in villes.size():
		var c := couv[t]
		pop[t] = minf(_plein(t) * 0.98, pop[t] * (1.0015 + 0.0065 * c) + 2.0) if c > 0.02 else minf(_plein(t) * 0.98, pop[t] * 1.001)
	if pa.g.get("directeurs", false): _directeur()
	for l in pa.g.lignes.duplicate(): if l.get("chef", false): _chef(l)
	var c := 0.0
	var d: Dictionary = sim.diff[int(pa.g.diff)]
	var remise := {}
	var ce := 0.0; var cs := 0.0; var cm := 0.0
	for v in pa.g.vehicules:
		var r: float = [1.0, 0.93, 0.88][creux(ligne(v.ligne))] * (rail.infos(v.cons).run if v.has("cons") else fiches[v.v].run) / 12.0 * d.run * _age(v) * ech_mois
		var l := ligne(v.ligne)
		if not remise.has(v.ligne): remise[v.ligne] = dep.part(l)
		r *= remise[v.ligne] * pro.cout()
		# salaires 45, energie 33, atelier 22 : chacun bouge pour ses propres raisons
		var e: float = r * 0.33 * ges.energie(v); var s: float = r * 0.45 * ges.salaires(); var m: float = r * 0.22 * ges.atelier()
		ce += e; cs += s; cm += m
		r = e + s + m
		c += r
		v.gain -= r
		if l.size():
			l.gain -= r
			compter(l, "staff", s); compter(l, "energy", e); compter(l, "vmaint", m)
	if c > 0:
		pa.payer(cs, "staff"); pa.payer(ce, "energy"); pa.payer(cm, "vmaint")
	if pa.g.arrets.size(): pa.payer(pa.g.arrets.size() * 10.0 * ech_mois, "stops")
	rail.entretien()
	if int(pa.g.mois) % 12 == 0:
		for o in pa.g.vehicules + pa.g.lignes:
			o.gain_avant = o.gain
			o.gain = 0.0
			o.erase("cpt")
		for v in sim.rveh:
			if int(v.y) == pa.an() and not v.has("m") and not v.has("cg") and not v.has("reg"): pa.notifier("Nouveau véhicule : " + v.n, "bon")
		var F := []; var N := []
		for v in sim.veh:
			if v.k != "loco" or v.has("reg"): continue
			if int(v.y) == pa.an(): N.append(v.n)
			if int(v.get("fin", 0)) == pa.an(): F.append(v.n)
		if N.size() and pa.g.voies.size(): pa.notifier("Nouveau train : " + P.liste(N), "bon")
		if F.size() and pa.g.voies.size(): pa.notifier("Dernière année pour acheter : " + P.liste(F), "info")

## le chef de ligne : il renouvelle, ajoute ou retire un vehicule, un geste par mois au plus, et garde toujours une reserve
func _chef(l: Dictionary) -> void:
	var vs := vehicules_de(l.id)
	if vs.is_empty(): return
	var nom := String(l.nom).trim_prefix("Ligne ")
	for v in vs:
		if vie.age(v) >= vie.duree(v) and pa.g.argent > vie.prix_neuf(v) * 2.0 and vie.renouveler(v):
			pa.notifier("Le chef de la ligne %s remplace %s" % [nom, v.nom], "bon")
			return
	var att := 0.0; var pl := 0.0; var q := 0.0; var cap := 0.0
	for i in l.arrets:
		var a := arret(i)
		if a.size(): att += a.pax; pl += places(a)
	for v in vs: q += v.q; cap += cap_de(v)
	l.chef_q = lerpf(l.get("chef_q", 0.5), q / maxf(1.0, cap), 0.3)      # le remplissage se juge sur plusieurs mois
	if int(pa.g.mois) < int(l.get("chef_m", 0)): return
	var fer: bool = l.get("mode", "route") == "rail"
	if att / maxf(1.0, pl) > 0.6 and vs.size() < l.arrets.size() * 2 and (not fer or rail.place_pour(l)):
		var v: Dictionary = vs[-1]
		var id: String = "" if fer else vie.modele_neuf(v)
		var cons: Array = rail.actuel(v.cons) if fer else []
		if fer and cons.is_empty(): return
		var prix: float = rail.infos(cons).prix if fer else fiches[id].p if id != "" else 1e12
		if pa.g.argent < prix * 2.5: return
		if fer: rail.acheter(l, cons)
		else: acheter(l, id)
		l.chef_m = int(pa.g.mois) + 2
		pa.notifier("Le chef de la ligne %s ajoute un véhicule" % nom, "bon")
	elif vs.size() > 1 and l.chef_q < 0.1 and l.gain < 0.0 and att / maxf(1.0, pl) < 0.15:
		vs.sort_custom(func(a, b): return a.gain < b.gain)
		vendre(vs[0])
		l.chef_m = int(pa.g.mois) + 6
		pa.notifier("Le chef de la ligne %s retire un véhicule vide" % nom, "bon")

## les directeurs de region suivent ta consigne : economiser, grandir ou satisfaire ; un geste par mois pour quinze lignes
func _directeur() -> void:
	var c: String = pa.g.get("dir_c", "grand")
	var L := []
	for l in pa.g.lignes:
		var vs := vehicules_de(l.id)
		if vs.is_empty() or l.get("mode", "route") != "route" or l.get("chef", false): continue
		var att := 0.0; var pl := 0.0
		for i in l.arrets:
			var a := arret(i)
			if a.size(): att += a.pax; pl += places(a)
		var x := att / maxf(1.0, pl)
		if c == "eco":
			if l.gain < 0.0 and vs.size() > 1 and x < 0.3: L.append([-l.gain, l])
		elif vs.size() >= l.arrets.size(): continue
		elif c == "satis":
			if x > 0.4: L.append([x, l])
		elif l.gain > 0.0 and x > 0.7: L.append([l.gain / vs.size(), l])
	L.sort_custom(func(a, b): return a[0] > b[0])
	for q in L.slice(0, 1 + int(pa.g.lignes.size() / 15.0)):
		var l: Dictionary = q[1]
		var nom := String(l.nom).trim_prefix("Ligne ")
		var vs := vehicules_de(l.id)
		if c == "eco":
			vs.sort_custom(func(a, b): return a.gain < b.gain)
			vendre(vs[0])
			pa.notifier("Ton directeur retire un véhicule vide : ligne %s" % nom, "bon")
			continue
		if pa.g.argent < fiches[vs[0].v].p * (4.0 if c == "grand" else 3.0): return
		acheter(l, vs[0].v)
		pa.notifier("Ton directeur ajoute un véhicule : ligne %s" % nom, "bon")

func _age(v: Dictionary) -> float: return minf(1.55, 1.0 + maxf(0.0, (pa.an() - v.an) - vie.duree(v)) * 0.05)

func servie(nom: String) -> bool:
	for i in villes.size():
		if villes[i].nom != nom: continue
		for a in tous():
			if a.servi and Vector2(a.x - villes[i].x, a.z - villes[i].z).length() < villes[i].Rs + 90.0: return true
	return false

## --- liaison express : une ville, ou deux villes ---
func _arrets_pour(t: Dictionary, cibles: Array, pris: Array) -> Array:
	var o := []
	# dans un village, les arrets sont plus proches et plus pres du bout des rues
	var ec := 115.0 if t.Rs > 260.0 else 80.0
	for c in cibles:
		var ex := {}
		var bd := 150.0
		for a in pa.g.arrets:
			var d := Vector2(a.x - c.x, a.z - c.y).length()
			if d < bd and not a in pris: bd = d; ex = a
		if ex.size():
			o.append(ex); pris.append(ex)
			continue
		for r in [45.0, 90.0, 140.0]:
			var q := re.accrocher(c.x, c.y, r)
			if q.is_empty(): continue
			var loin := true
			for a in pris + pa.g.arrets:
				var p: Vector3 = a.p if a.has("p") else Vector3(a.x, 0, a.z)
				if Vector2(p.x - q.p.x, p.z - q.p.z).length() < ec: loin = false
			if loin and Vector2(q.p.x - t.x, q.p.z - t.z).length() < maxf(t.Rs * 1.25, 160.0):
				o.append(q); pris.append(q)
				break
	return o

func plan_express(ia: int, ib: int) -> Dictionary:
	var A: Dictionary = villes[ia]; var B: Dictionary = villes[ib]
	var S := []; var bons := []; var na := 0          # na : arrets poses dans la premiere ville
	# un premier essai ordinaire ; dans un village serre ou coupe par une riviere, on cherche plus large, puis plus pres
	for ech in [1.0, 1.7, 0.55, 2.6]:
		var pr := []
		S = []
		if ia == ib:
			var n := 8 if A.rang <= 1 else 5 if A.rang == 2 else 3
			var rr: float = maxf(minf(A.Rs * 0.45, n * 200.0 / TAU), 75.0) * float(ech)
			var C := [Vector2(A.x, A.z)]
			for k in n: C.append(Vector2(A.x + cos(TAU * k / n) * rr, A.z + sin(TAU * k / n) * rr))
			S = _arrets_pour(A, C, pr)
		else:
			var u := Vector2(B.x - A.x, B.z - A.z).normalized()
			for T in [A, B]:
				var n := 5 if T.rang <= 1 else 3 if T.rang == 2 else 2
				var et: float = minf(T.Rs * 0.9, (n - 1) * 210.0) * minf(ech, 1.0)
				var C := []
				for i in n: C.append(Vector2(T.x, T.z) + u * (-et / 2 + et * i / (n - 1)))
				S.append_array(_arrets_pour(T, C, pr))
				if T.nom == A.nom: na = S.size()
		# un arret sans route vers les autres ne sert a rien ; si le premier est a l'ecart, on part du suivant
		for dep_ in S.size() - 1:
			if ia != ib and dep_ >= na: break
			var L_ := [S[dep_]]; var der := dep_
			for i in range(dep_ + 1, S.size()): if re.chemin(_acc(L_[-1]), _acc(S[i])).size() >= 2: L_.append(S[i]); der = i
			if ia != ib and der < na: continue          # la ligne doit arriver dans l'autre ville
			if L_.size() > bons.size(): bons = L_
			if bons.size() * 2 > S.size(): break
		if bons.size() >= 2: break
	if S.size() < 2 and bons.size() < 2: return {"ok": false, "pourquoi": "Pas assez de rues pour poser des arrêts ici"}
	if bons.size() < 2: return {"ok": false, "pourquoi": "Aucune route entre ces deux villes"}
	var v := meilleur_bus(ia == ib and A.rang <= 1)
	var neufs := 0
	for s in bons: if not s.has("id"): neufs += 1
	var cout: float = neufs * PRIX_ARRET + fiches[v].p
	return {"ok": cout <= pa.g.argent, "pourquoi": "" if cout <= pa.g.argent else "Il manque %s pour cette liaison" % P.eur(cout - pa.g.argent), "S": bons, "neufs": neufs, "v": v, "cout": cout, "a": ia, "b": ib}

func _acc(s: Dictionary) -> Dictionary: return {"e": int(s.e), "s": s.s}

func construire_express(p: Dictionary) -> Dictionary:
	var ids := []
	for s in p.S: ids.append(s.id if s.has("id") else poser_arret(s).id)
	var l := nouvelle_ligne(ids, p.a == p.b and ids.size() > 3)
	acheter(l, p.v)
	return l

## --- dessin des vehicules ---
func _forme(id: String, d: int) -> RID:
	var k := id + str(d)
	if not formes.has(k):
		# les modeles refaits a la main ont trois finesses et leur propre fichier
		var e: Array = sim.formes[id][mini(d, sim.formes[id].size() - 1)]
		var s: Dictionary = jeu.monde._tirer("gares.mp4" if id.begins_with("gb") else "neufs.mp4" if e.size() > 11 else "vehicules.mp4", e)
		var m := RenderingServer.mesh_create()
		RenderingServer.mesh_add_surface(m, s)
		formes[k] = m
	return formes[k]

func _cacher(id) -> void:
	var w: Dictionary = vif.get(id, {})
	if w.has("ins"):
		tours.erase(w.ins)
		RenderingServer.free_rid(w.ins)
		w.erase("ins")
	for r in w.get("wagons", []):
		tours.erase(r[0])
		fum.oublier(r[0])
		RenderingServer.free_rid(r[0])
	for r in w.get("pub", []): RenderingServer.free_rid(r)
	w.erase("pub")
	w.erase("wagons")
func _oter_vif(id) -> void:
	_cacher(id)
	vif.erase(id)

func position_de(v: Dictionary) -> Array:
	var w: Dictionary = vif.get(v.id, {})
	if v.has("cons"):
		if not w.has("p"): return []
		var x: Vector3 = rail.point_a(w, w.F); var y: Vector3 = rail.point_a(w, w.F - 12.0)
		return [x, (x - y).normalized()]
	if not w.has("p"):
		var a := arret(v.cur)
		if a.is_empty(): return []
		var d := Vector3(a.dx, 0, a.dz)
		return [Vector3(a.x, a.y, a.z) + Vector3(-d.z, 0, d.x) * 1.7, d]
	var p: PackedVector3Array = w.p
	var c: PackedFloat32Array = w.cum
	var i: int = clampi(w.get("i", 0), 0, p.size() - 2)
	while i < c.size() - 2 and c[i + 1] <= w.F: i += 1
	var f := clampf((w.F - c[i]) / maxf(0.01, c[i + 1] - c[i]), 0, 1)
	var u := (p[i + 1] - p[i])
	var u2 := p[mini(i + 2, p.size() - 1)] - p[mini(i + 1, p.size() - 2)]
	return [p[i] + u * f, u.normalized().lerp(u2.normalized(), f * f).normalized()]

## les articules : ou sont leurs soufflets, du plus loin au plus pres du milieu ; et leurs deux bouts
const PLIS := {"bus4": [-2.0], "sg220": [-1.2], "o305g": [-1.2], "cristalis": [-2.2], "citelis": [-2.2], "bhns": [-5.2, 3.0], "tfs": [2.9, -2.9], "eurotram": [11.9, -11.9, 5.7, -5.7], "tram3": [7.9, -7.9, 2.1, -2.1], "translohr": [4.4, -4.4]}
## chaque caisse suit la rue pour elle-meme : rend l'avant du troncon du milieu et pose les angles
func _plier(ins: RID, id: String, w: Dictionary, av: Vector3, ech: float) -> Vector3:
	var P0: Array = PLIS[id]
	var e: Array = sim.formes["b_" + id][0]
	var bords: Array = P0.duplicate(); bords.append(float(e[5])); bords.append(float(e[8])); bords.sort()
	var cap := func(a: float, b: float) -> Vector3:
		var d: Vector3 = rail.point_a(w, w.F + b * ech) - rail.point_a(w, w.F + a * ech); d.y = 0.0
		return d.normalized() if d.length() > 0.5 else av
	var D := {}
	var mil := av
	for i in bords.size() - 1:
		var d: Vector3 = cap.call(bords[i], bords[i + 1])
		D[i] = d
		if bords[i] <= 0.0 and bords[i + 1] > 0.0: mil = d
	var X := Vector4.ZERO; var A := Vector4.ZERO
	for k in P0.size():
		var i := bords.find(P0[k])
		# du cote du milieu, puis du cote du bout
		var de: Vector3 = D[i] if P0[k] < 0.0 else D[i - 1]; var vers: Vector3 = D[i - 1] if P0[k] < 0.0 else D[i]
		var co := de.cross(Vector3.UP)
		X[k] = P0[k]; A[k] = clampf(atan2(vers.dot(co), vers.dot(de)), -0.85, 0.85)
	RenderingServer.instance_geometry_set_shader_parameter(ins, "pli_x", X)
	RenderingServer.instance_geometry_set_shader_parameter(ins, "pli_a", A)
	return Vector3(mil.x, av.y, mil.z).normalized()

var taches := []
var tache_mm := MultiMesh.new()
var lueur_mm: MultiMesh
func _dessiner(dt: float) -> void:
	dt_vue = dt
	var c: Vector3 = jeu.cam.global_position
	var h: float = jeu.dist if jeu.mode == "carte" else 60.0
	var ech := clampf(h / 420.0, 1.0, 7.0)
	var vu: bool = jeu.papier < 0.5 and h < 7000.0
	visible = vu
	# au volant et aux commandes, seules les fleches vertes restent au sol
	var au_sol_vu: bool = not jeu.mode in ["auto", "poste"]
	for m in traces.values(): if m.visible != au_sol_vu: m.visible = au_sol_vu
	riv.dessiner(c, h, vu, dt)
	rail.traverser(c if jeu.mode != "carte" else jeu.cible, h if vu else 1e9)
	taches.clear()
	for v in pa.g.vehicules:
		if not vif.has(v.id): continue
		var w: Dictionary = vif[v.id]
		if v.has("cons"):
			_dessiner_train(v, w, c, h, vu)
			continue
		if fiches[v.v].get("m", "") == "metro": continue
		if jeu.bus and jeu.bus.actif(v): _cacher(v.id); continue
		var q := position_de(v)
		if q.is_empty(): continue
		var d := c.distance_to(q[0])
		var on := vu and d < maxf(1500.0, h * 2.2)
		if not on:
			if w.has("ins"): _cacher(v.id)
			continue
		var niv := 0 if d < (70.0 if sim.formes["b_" + String(v.v)].size() > 2 else 130.0) * ech else 1 if d < 420.0 * ech else 2
		var id := "b_" + String(v.v)
		if not w.has("ins"):
			w.ins = RenderingServer.instance_create2(_forme(id, niv), get_world_3d().scenario)
			w.niv = niv
			RenderingServer.instance_geometry_set_material_override(w.ins, jeu.monde.mat_modele.get_rid())
			var k := Color(v.couleur)
			RenderingServer.instance_geometry_set_shader_parameter(w.ins, "teinte", Vector4(k.r, k.g, k.b, 1))
			RenderingServer.instance_geometry_set_shader_parameter(w.ins, "fuseau", Vector4(0, 0, 1, 1))
		elif w.niv != niv:
			w.niv = niv
			RenderingServer.instance_set_base(w.ins, _forme(id, niv))
			RenderingServer.instance_geometry_set_material_override(w.ins, jeu.monde.mat_modele.get_rid())
		var av: Vector3 = q[1]
		w.av = av if not w.has("av") or w.av.dot(av) < -0.5 else w.av.lerp(av, minf(1.0, dt * 7.0 * maxf(1.0, pa.vitesse))).normalized()
		if PLIS.has(String(v.v)) and w.has("p") and w.niv < 2: w.av = _plier(w.ins, String(v.v), w, w.av, ech)
		var co: Vector3 = w.av.cross(Vector3.UP).normalized()
		var up := co.cross(w.av)
		var tr := Transform3D(Basis(w.av * ech, up * ech, co * ech), q[0])
		RenderingServer.instance_set_transform(w.ins, tr)
		# depuis la cabine, le vehicule vu de dehors s'efface
		if jeu.poste: RenderingServer.instance_set_visible(w.ins, not jeu.poste.dedans(v))
		if w.niv == 0: _rouler(w, w.ins, q[0], w.av)
		var lb: float = maxf(3.0, fiches[v.v].get("len", 8.0)) if fiches[v.v].get("m", "") != "eau" else 0.0
		if lb > 0.0: taches.append(Transform3D(Basis(co * ech, up * ech, -w.av * ech * lb / 5.2), q[0]))
		pub.poser(v, w, tr)
		_crasse(v, w, [w.ins])
		if w.niv < 2 and not fiches[v.v].has("cg"): _voyageurs(w, [w.ins], ["b_" + String(v.v)], v.q / maxf(1.0, fiches[v.v].cap))
	if tache_mm.instance_count < taches.size(): tache_mm.instance_count = taches.size() + 16
	tache_mm.visible_instance_count = taches.size()
	for i in taches.size(): tache_mm.set_instance_transform(i, taches[i])
	var nuit: bool = jeu.temps != null and jeu.temps.nuit > 0.15
	if nuit and lueur_mm.instance_count != tache_mm.instance_count: lueur_mm.instance_count = tache_mm.instance_count
	lueur_mm.visible_instance_count = taches.size() if nuit else 0
	if nuit: for i in taches.size(): lueur_mm.set_instance_transform(i, taches[i])
	for b in bulles.duplicate():
		b[2] += dt
		if b[2] > 2.2: bulles.erase(b)

## les roues tournent de ce que le vehicule a vraiment avance, et repartent en arriere s'il recule
var tours := {}
var fumeurs := {}
var dt_vue := 0.016
func _rouler(_w, ins: RID, p: Vector3, av: Vector3) -> float:
	var t: Array = tours.get(ins, [p, 0.001])
	var d: float = (p - t[0]).dot(av)
	if absf(d) < 40.0: t[1] = fmod(t[1] + d, 4000.0)
	t[0] = p
	tours[ins] = t
	if d != 0.0: RenderingServer.instance_geometry_set_shader_parameter(ins, "tour", t[1])
	return d if absf(d) < 40.0 else 0.0
func _dessiner_train(v: Dictionary, w: Dictionary, c: Vector3, h: float, vu: bool) -> void:
	if not w.has("p") or not vu or c.distance_to(rail.point_a(w, w.F)) > maxf(2500.0, h * 2.4):
		_cacher(v.id)
		return
	var ech := clampf(h / 900.0, 1.0, 5.0)
	if not w.has("wagons"):
		w.wagons = []
		for id in v.cons:
			var i := RenderingServer.instance_create2(_forme("v_" + String(id), 1), get_world_3d().scenario)
			RenderingServer.instance_geometry_set_material_override(i, jeu.monde.mat_modele.get_rid())
			var f: Dictionary = fiches[id]
			var k := Color(v.couleur) if f.k == "loco" or f.get("cg", "") == "pax" else Color(f.get("col", "#8a8f93"))
			RenderingServer.instance_geometry_set_shader_parameter(i, "teinte", Vector4(k.r, k.g, k.b, 1))
			RenderingServer.instance_geometry_set_shader_parameter(i, "fuseau", Vector4(0, 0, 1, 1))
			w.wagons.append([i, 1])
	_crasse(v, w, w.wagons.map(func(x): return x[0]))
	if v.get("q", 0.0) > 0.0 or w.get("vy", 0.0) > 0.0:
		var pl := 0.0
		for id in v.cons: if fiches[id].get("cg", "") == "pax" or fiches[id].k != "loco": pl += float(fiches[id].get("cap", 0.0))
		if pl > 0.0 and c.distance_to(rail.point_a(w, w.F)) < 600.0: _voyageurs(w, w.wagons.map(func(x): return x[0]), v.cons.map(func(x): return "v_" + String(x)), v.q / pl if v.cons.any(func(x): return fiches[x].get("cg", "pax") == "pax") else 0.0)
	if fumeurs.is_empty(): for k_ in sim.chem: fumeurs[String(k_).substr(2)] = true
	# a l'arret, un petit souffle ; en pause, rien ne bouge
	var fume: bool = pa.vitesse > 0 or jeu.mode == "poste"
	var o := 0.0
	var L: float = w.inf.long
	for n in v.cons.size():
		var id_: String = v.cons[n]
		var lg: float = fiches[id_].len
		var fa: float = w.F - o; var fb := fa - lg
		if v.inv:
			fa = w.F - L + o
			fb = fa + lg
		var A: Vector3 = rail.point_a(w, fa); var B: Vector3 = rail.point_a(w, fb)
		var av := (A - B).normalized()
		# la motrice de queue regarde de l'autre cote
		if n and rail.retournee(v.cons, n): av = -av
		var co := av.cross(Vector3.UP).normalized()
		var m := (A + B) * 0.5 + Vector3(0, 0.34, 0)
		var r: Array = w.wagons[n]
		var niv := 0 if c.distance_to(m) < (85.0 if sim.formes["v_" + String(v.cons[n])].size() > 2 else 150.0) else 1 if c.distance_to(m) < 520.0 * ech else 2
		if niv != r[1]:
			r[1] = niv
			RenderingServer.instance_set_base(r[0], _forme("v_" + String(v.cons[n]), niv))
			RenderingServer.instance_geometry_set_material_override(r[0], jeu.monde.mat_modele.get_rid())
		RenderingServer.instance_set_transform(r[0], Transform3D(Basis(av, co.cross(av) * ech, co * ech), m))
		if jeu.poste: RenderingServer.instance_set_visible(r[0], not (n == (v.cons.size() - 1 if v.inv else 0) and jeu.poste.dedans(v)))
		var pas := _rouler(r, r[0], m, av)
		if fume and v.cons[n] in fumeurs: fum.souffler(r[0], "v_" + String(v.cons[n]), Transform3D(Basis(av, co.cross(av) * ech, co * ech), m), pas, dt_vue)
		o += rail.pas_de(id_)
