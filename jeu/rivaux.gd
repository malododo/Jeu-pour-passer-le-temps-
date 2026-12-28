extends Node3D
## Compagnies rivales : elles ouvrent des lignes, se partagent les voyageurs, font faillite ou se rachetent.
const Reseau := preload("res://reseau.gd")
const DEF := [["Transports Lumière", "#8a4fb5", "urbain"], ["Société des Omnibus", "#c28a1e", "agressif"], ["Autocars Réunis", "#3f7d4f", "prudent"]]
const P := preload("res://pieces.gd")
var jeu: Node3D
var li: Node3D
var pa: Node
var vif := {}
var mm: MultiMesh
var r := RandomNumberGenerator.new()

func _ready() -> void:
	r.randomize()
	pa.nouveau_mois.connect(mois)
	mm = MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	RenderingServer.multimesh_set_mesh(mm.get_rid(), li._forme("arret", 1))
	var i := MultiMeshInstance3D.new()
	i.multimesh = mm
	i.material_override = jeu.monde.mat_arbre
	i.custom_aabb = AABB(Vector3(-1e5, -1e3, -1e5), Vector3(2e5, 2e3, 2e5))
	add_child(i)

func d() -> Dictionary: return pa.g.get("rivaux", {})
func garnir() -> void:
	for id in vif.keys(): _oter(id)
	if not pa.g.has("rivaux"):
		var L := []
		for i in [1, 2, 3][int(pa.g.diff)]:
			L.append({"id": i, "nom": DEF[i][0], "couleur": DEF[i][1], "style": DEF[i][2], "argent": 150000.0 + pa.g.diff * 50000.0, "vivant": true, "suite": 2 + r.randi() % 4, "retour": 0})
		pa.g.rivaux = {"liste": L, "arrets": [], "lignes": [], "bus": []}
	for a in d().arrets: for k in ["id", "own", "e"]: a[k] = int(a[k])
	for l in d().lignes:
		l.id = int(l.id); l.own = int(l.own)
		l.arrets = l.arrets.map(func(x): return int(x))
	for b in d().bus: for k in ["id", "own", "ligne", "k", "an"]: b[k] = int(b[k])
	_arrets()

func arret(id: int) -> Dictionary:
	for a in d().arrets: if a.id == id: return a
	return {}
func ligne(id: int) -> Dictionary:
	for l in d().lignes: if l.id == id: return l
	return {}
func _arrets() -> void:
	var L: Array = d().arrets
	mm.instance_count = L.size()
	for i in L.size():
		var a: Dictionary = L[i]
		var v := Vector3(a.dx, 0, a.dz)
		var c := Vector3(-v.z, 0, v.x)
		mm.set_instance_transform(i, Transform3D(Basis(-v, Vector3.UP, -c), Vector3(a.x, a.y + 0.14, a.z) + c * (li.re.largeur(a.e) + 1.6)))

func _bus(R: Dictionary, l: Dictionary) -> bool:
	var m: String = li.meilleur_bus()
	if R.argent < li.fiches[m].p: return false
	R.argent -= li.fiches[m].p
	d().bus.append({"id": li.nouvel_id(), "own": R.id, "ligne": l.id, "v": m, "k": 1, "gain": 0.0, "avant": 0.0, "an": pa.an(), "q": 0.0})
	return true

const CARACTERE := {"agressif": ["Casse les prix", "Des billets chers te font perdre des voyageurs près d’elle."], "urbain": ["Vise les grandes villes", "Elle s’installe toujours chez les plus grandes."], "prudent": ["Copie tes lignes", "Elle s’installe là où tu gagnes déjà."]}
## la ville du prochain projet, selon le caractere
func _viser(R: Dictionary) -> int:
	var C := []
	var moi: Dictionary = li.vie.servies()
	for i in li.villes.size():
		if li.pop[i] < 600.0: continue
		var n: int = d().lignes.filter(func(l): return l.own == R.id and l.ville == i).size()
		var p: float = li.pop[i] / (1.0 + 3.0 * n)
		if R.style == "prudent" and moi.has(i): p *= 6.0
		if R.style == "urbain": p *= li.pop[i]
		C.append([-p, i])
	if C.is_empty(): return -1
	C.sort()
	return C[r.randi() % mini(4, C.size())][1]
func annoncer(R: Dictionary) -> void:
	R.vise = _viser(R)
	if int(R.vise) < 0: return
	var n: String = li.villes[int(R.vise)].nom
	var c: String = {"agressif": "avec des billets à bas prix", "urbain": "avec des bus soignés", "prudent": "sur le même trajet que les autres"}[R.style]
	li.car.une("Concurrence", "%s prépare une ligne %s" % [R.nom, P.a_(n)], "Selon nos informations, la compagnie s’installera le mois prochain, %s. Les habitants compareront." % c, "b_omni" if pa.an() < 1911 else "b_bus1")
	if li.vie.servies().has(int(R.vise)): pa.notifier("%s prépare une ligne %s, %s." % [R.nom, P.a_(n), c], "mal")

func _ouvrir(R: Dictionary) -> Dictionary:
	var C := []
	for i in li.villes.size():
		if li.pop[i] > (900.0 if R.style == "urbain" else 600.0): C.append([-li.pop[i] * (0.3 if d().lignes.any(func(l): return l.own == R.id and l.ville == i) else 1.0), i])
	if C.is_empty(): return {}
	C.sort()
	var i: int = int(R.vise) if int(R.get("vise", -1)) >= 0 else C[r.randi() % mini(6, C.size())][1]
	R.vise = -1
	var A: Dictionary = li.villes[i]
	var S := []
	var nom: String = "Ligne " + A.nom
	var txt: String = "ouvre une ligne de bus à " + A.nom
	var pts := []
	if pa.an() >= 1908 and r.randf() < (0.5 if R.style == "prudent" else 0.3):
		var V := []
		for j in li.villes.size():
			var q := Vector2(li.villes[j].x - A.x, li.villes[j].z - A.z).length()
			if j != i and q < 7000.0: V.append([q, j])
		if V.is_empty(): return {}
		V.sort()
		var B: Dictionary = li.villes[V[r.randi() % mini(3, V.size())][1]]
		pts = [Vector2(A.x, A.z), Vector2(B.x, B.z)]
		nom = "%s, %s" % [A.nom, B.nom]
		txt = "ouvre une ligne d’autocars entre %s et %s" % [A.nom, B.nom]
	else:
		var n := 4 if li.pop[i] > 3000 else 3
		var a0 := r.randf() * TAU
		for k in n: pts.append(Vector2(A.x, A.z) + Vector2.from_angle(a0 + TAU * k / n) * A.Rs * r.randf_range(0.2, 0.6))
	for p in pts:
		var q: Dictionary = li.re.accrocher(p.x, p.y, 120.0)
		if q.is_empty(): continue
		var libre := true
		for a in li.tous() + d().arrets + S: if Vector2(a.x - q.p.x, a.z - q.p.z).length() < 45.0: libre = false
		if libre: S.append({"id": 0, "own": R.id, "e": q.e, "s": q.s, "x": q.p.x, "y": q.p.y, "z": q.p.z, "dx": q.dir.x, "dz": q.dir.z})
	if S.size() < 2: return {}
	for k in S.size() - 1: if li.re.chemin({"e": S[k].e, "s": S[k].s}, {"e": S[k + 1].e, "s": S[k + 1].s}).size() < 2: return {}
	for a in S:
		a.id = li.nouvel_id()
		d().arrets.append(a)
	var l := {"id": li.nouvel_id(), "own": R.id, "nom": nom, "ville": i, "arrets": S.map(func(a): return a.id)}
	d().lignes.append(l)
	_arrets()
	li.ver += 1
	return {"l": l, "t": txt}

func fermer(l: Dictionary) -> void:
	for b in d().bus.filter(func(q): return q.ligne == l.id):
		_oter(b.id)
		d().bus.erase(b)
	d().arrets = d().arrets.filter(func(a): return not a.id in l.arrets)
	d().lignes.erase(l)
	_arrets()
	li.ver += 1

func valeur(R: Dictionary) -> float:
	var v: float = R.argent
	for b in d().bus: if b.own == R.id: v += li.fiches[b.v].p * 0.6
	for a in d().arrets: if a.own == R.id: v += 4000.0
	return roundf(v)
func valeur_joueur() -> float:
	var v: float = pa.g.argent - pa.g.emprunt
	for b in pa.g.vehicules: v += (li.rail.infos(b.cons).prix if b.has("cons") else li.fiches[b.v].p) * 0.6
	for q in pa.g.gares: v += li.rail.prix_gare(q) * 0.5
	return roundf(v)
func prix(R: Dictionary) -> float: return roundf(maxf(200000.0, valeur(R) * 1.3) / 1000.0) * 1000.0

## tous les dix-huit mois, une rivale propose de vendre une ligne ou d'en racheter une qui te coute
func proposer() -> void:
	var o: Dictionary = pa.g.get("offre", {})
	if o.size() and int(pa.g.mois) >= int(o.fin): pa.g.offre = {}
	if int(pa.g.mois) % 18 != 7 or pa.an() >= 1938 or pa.g.get("offre", {}).size(): return
	var V: Array = d().liste.filter(func(R): return R.vivant)
	if V.is_empty(): return
	var R: Dictionary = V[(int(pa.g.mois) / 18) % V.size()]
	var P_: Array = pa.g.lignes.filter(func(l): return l.get("mode", "route") == "route" and l.gain + l.gain_avant < 0.0 and li.vehicules_de(l.id).size())
	P_.sort_custom(func(a, b): return a.gain < b.gain)
	if P_.size():
		var l: Dictionary = P_[0]
		pa.g.offre = {"k": "vend", "l": l.id, "r": R.id, "p": 20000.0 + li.vehicules_de(l.id).size() * 12000.0, "fin": int(pa.g.mois) + 12}
		pa.notifier("%s propose de te racheter %s pour %s (Compagnie, Concurrence)" % [R.nom, l.nom, P.eur(pa.g.offre.p)])
		return
	var Q: Array = d().lignes.filter(func(l): return l.own == R.id)
	if Q.is_empty(): return
	var l: Dictionary = Q[int(pa.g.mois) % Q.size()]
	pa.g.offre = {"k": "achete", "l": l.id, "r": R.id, "p": 30000.0 + l.arrets.size() * 9000.0, "fin": int(pa.g.mois) + 12}
	pa.notifier("%s veut vendre %s pour %s (Compagnie, Concurrence)" % [R.nom, l.nom, P.eur(pa.g.offre.p)])
func ligne_offre() -> Dictionary:
	var o: Dictionary = pa.g.get("offre", {})
	if o.is_empty(): return {}
	for l in (pa.g.lignes if o.k == "vend" else d().lignes): if l.id == o.l: return l
	return {}
func accepter() -> bool:
	var o: Dictionary = pa.g.get("offre", {})
	var l := ligne_offre()
	if l.is_empty(): pa.g.offre = {}; return false
	if o.k == "vend":
		li.supprimer_ligne(l)
		pa.gagner(o.p, "event")
	else:
		if pa.g.argent < o.p: return false
		pa.payer(o.p, "buy")
		_reprendre_ligne(l)
		li._maj_arrets()
		_arrets()
	pa.g.offre = {}
	li.ver += 1
	return true
func _reprendre_ligne(l: Dictionary) -> void:
	for a in d().arrets.duplicate():
		if not a.id in l.arrets: continue
		if d().lignes.any(func(q): return q.id != l.id and a.id in q.arrets):
			# un arret partage : le joueur recoit le sien, juste a cote
			var neuf: Dictionary = a.duplicate()
			neuf.id = li.nouvel_id()
			l.arrets = l.arrets.map(func(i): return neuf.id if i == a.id else i)
			a = neuf
		else: d().arrets.erase(a)
		pa.g.arrets.append({"id": a.id, "nom": li._nom(a.x, a.z), "e": a.e, "s": a.s, "x": a.x, "y": a.y, "z": a.z, "dx": a.dx, "dz": a.dz, "pax": 0.0, "servi": true, "niv": 0})
	d().lignes.erase(l)
	var n := {"id": l.id, "nom": l.nom, "couleur": li.COULEURS[pa.g.lignes.size() % li.COULEURS.size()], "arrets": l.arrets, "boucle": false, "mode": "route", "prix": 1.0, "gain": 0.0, "gain_avant": 0.0}
	pa.g.lignes.append(n)
	li._tracer(n)
	for b in d().bus.duplicate():
		if b.ligne != l.id: continue
		_oter(b.id)
		d().bus.erase(b)
		pa.g.vehicules.append({"id": b.id, "nom": "Bus %d" % (pa.g.vehicules.size() + 1), "ligne": b.ligne, "v": b.v, "couleur": pa.g.couleur, "k": 1, "cur": n.arrets[0], "gain": 0.0, "gain_avant": 0.0, "an": b.an, "q": 0.0, "de": 0, "t0": 0.0})

func racheter(R: Dictionary) -> bool:
	var p := prix(R)
	if pa.g.argent < p: return false
	pa.payer(p, "buy")
	for a in d().arrets.duplicate():
		if a.own != R.id: continue
		d().arrets.erase(a)
		pa.g.arrets.append({"id": a.id, "nom": li._nom(a.x, a.z), "e": a.e, "s": a.s, "x": a.x, "y": a.y, "z": a.z, "dx": a.dx, "dz": a.dz, "pax": 0.0, "servi": true, "niv": 0})
	for l in d().lignes.duplicate():
		if l.own != R.id: continue
		d().lignes.erase(l)
		var n := {"id": l.id, "nom": l.nom, "couleur": li.COULEURS[pa.g.lignes.size() % li.COULEURS.size()], "arrets": l.arrets, "boucle": false, "mode": "route", "prix": 1.0, "gain": 0.0, "gain_avant": 0.0}
		pa.g.lignes.append(n)
		li._tracer(n)
	for b in d().bus.duplicate():
		if b.own != R.id: continue
		_oter(b.id)
		d().bus.erase(b)
		pa.g.vehicules.append({"id": b.id, "nom": "Bus %d" % (pa.g.vehicules.size() + 1), "ligne": b.ligne, "v": b.v, "couleur": pa.g.couleur, "k": 1, "cur": li.ligne(b.ligne).arrets[0], "gain": 0.0, "gain_avant": 0.0, "an": b.an, "q": 0.0, "de": 0, "t0": 0.0})
	R.vivant = false
	R.retour = int(pa.g.mois) + 48
	pa.g.rachats = pa.g.get("rachats", 0) + 1
	li._maj_arrets()
	_arrets()
	li.ver += 1
	return true

## part du joueur la ou une rivale a aussi un arret
func part(a: Dictionary) -> float:
	var n := 0.0
	for o in d().get("arrets", []):
		if absf(o.x - a.x) < 160.0 and absf(o.z - a.z) < 160.0: n += styl.get(o.own, 0.6) * a.get("cher", 1.0)
	return 1.0 / (1.0 + n)
var styl := {}
## une rivale qui casse les prix mord surtout sur les billets chers
func _peser() -> void:
	styl.clear()
	for R in d().liste: styl[R.id] = 0.8 if R.style == "agressif" else 0.55
	for a in pa.g.arrets: a.erase("cher")
	for l in pa.g.lignes: if absf(float(l.prix) - 1.0) > 0.05: for i in l.arrets: if not li.arret(i).is_empty(): li.arret(i).cher = 1.5 if l.prix > 1.0 else 0.6

## 1938 : les compagnies de chemin de fer disparaissent, les autocars prives restent
func nationaliser() -> void:
	for l in d().lignes.duplicate(): fermer(l)
	d().liste = [
		{"id": 11, "nom": "Autocars des Provinces", "couleur": "#c28a1e", "style": "agressif", "argent": 350000.0, "vivant": true, "suite": 3, "retour": 0},
		{"id": 12, "nom": "Cars Azur et Montagne", "couleur": "#2f7fb8", "style": "prudent", "argent": 350000.0, "vivant": true, "suite": 4, "retour": 0}]

func mois() -> void:
	if d().is_empty(): return
	var g: Dictionary = pa.g
	var mo := int(g.mois)
	_peser()
	proposer()
	for R in d().liste:
		if not R.vivant:
			if R.retour and mo >= R.retour:
				R.merge({"vivant": true, "argent": 250000.0, "suite": 2, "retour": 0, "nom": String(R.nom).trim_suffix(" II") + " II"}, true)
				pa.notifier("Une concurrente apparaît : " + R.nom)
			continue
		for b in d().bus:
			if b.own != R.id: continue
			var c: float = li.fiches[b.v].run / 12.0 * 0.9 * li.ech_mois
			R.argent -= c
			b.gain -= c
		R.suite -= 1
		if int(R.suite) == 1 and R.argent > li.fiches[li.meilleur_bus()].p * 2.0 + 20000.0: annoncer(R)
		if R.suite <= 0:
			R.suite = (3 if R.style == "agressif" else 4 if R.style == "urbain" else 6) + r.randi() % 4
			var L: Array = d().lignes.filter(func(l): return l.own == R.id)
			var p: float = li.fiches[li.meilleur_bus()].p
			if L.size() and int(R.get("vise", -1)) < 0 and r.randf() < 0.45: _bus(R, L.pick_random())
			elif R.argent > p * 2.0 + 20000.0 and L.size() < 14:
				var o := _ouvrir(R)
				if o.size():
					for k in 1 + int(R.argent > p * 5.0): _bus(R, o.l)
					if li.vie.servies().has(o.l.ville) or r.randf() < 0.35: pa.notifier("%s %s." % [R.nom, o.t])
		if mo % 12 == 6:
			for l in d().lignes.duplicate():
				var B: Array = d().bus.filter(func(b): return b.ligne == l.id)
				if l.own == R.id and B.size() and B.all(func(b): return b.avant < -800.0) and r.randf() < 0.5: fermer(l)
		if R.argent < -60000.0:
			R.vivant = false
			R.retour = mo + 36
			for l in d().lignes.duplicate(): if l.own == R.id: fermer(l)
			pa.notifier(R.nom + " fait faillite ! Ses voyageurs sont à prendre.", "bon")
	if mo % 12 == 0:
		for b in d().bus:
			b.avant = b.gain
			b.gain = 0.0

func _oter(id: int) -> void:
	if vif.has(id) and vif[id].has("i"): RenderingServer.free_rid(vif[id].i)
	vif.erase(id)

func avancer(dt: float) -> void:
	for b in d().get("bus", []):
		if not vif.has(b.id): vif[b.id] = {"t": r.randf() * 8.0, "F": 0.0, "n": 0}
		var w: Dictionary = vif[b.id]
		if w.t > 0.0:
			w.t -= dt
			if w.t > 0.0: continue
			var l := ligne(b.ligne)
			if l.is_empty(): continue
			var i: int = w.n
			var j: int = i + 1 if i < l.arrets.size() - 1 else 0
			var A := arret(l.arrets[i]); var B := arret(l.arrets[j])
			if A.is_empty() or B.is_empty(): continue
			var c: PackedVector3Array = li.chemin(A, B)
			if c.size() < 2: w.n = j; w.t = 5.0; continue
			w.merge(Reseau.voie(c, 1.7), true)
			w.F = 0.0; w.k = 0; w.sp = 0.0; w.j = j
			w.dist = Vector2(A.x - B.x, A.z - B.z).length() / 1000.0
		var cum: PackedFloat32Array = w.cum
		var fin := cum[cum.size() - 1]
		var k: int = w.k
		while k < cum.size() - 2 and cum[k + 1] <= w.F: k += 1
		w.k = k
		var va: float = minf(li.fiches[b.v].vmax / 3.6 * li.allure_r, sqrt(2.8 * maxf(0.0, fin - w.F)) + 0.2)
		if w.tour[mini(k + 1, cum.size() - 1)] > 0.45 and cum[mini(k + 1, cum.size() - 1)] - w.F < 14.0: va = minf(va, 4.5)
		w.sp = minf(va, w.sp + 1.1 * dt) if w.sp < va else maxf(va, w.sp - 4.0 * dt)
		w.F += w.sp * dt
		if w.F >= fin - 0.05:
			w.F = fin
			w.n = w.j
			w.t = 6.0
			# recette moyenne : un tiers des places
			var pr: float = li.fiches[b.v].cap * r.randf_range(0.15, 0.5) * (28.0 + 200.0 * maxf(0.2, w.dist)) * 0.72
			b.gain += pr
			for R in d().liste: if R.id == b.own: R.argent += pr

func dessiner(c: Vector3, h: float, vu: bool, dt: float) -> void:
	var ech := clampf(h / 420.0, 1.0, 7.0)
	for b in d().get("bus", []):
		var w: Dictionary = vif.get(b.id, {})
		if not w.has("p"): continue
		var p: PackedVector3Array = w.p; var cum: PackedFloat32Array = w.cum
		var k: int = clampi(w.k, 0, p.size() - 2)
		var u := p[k + 1] - p[k]
		var x := p[k] + u * clampf((w.F - cum[k]) / maxf(0.01, cum[k + 1] - cum[k]), 0, 1)
		if not vu or c.distance_to(x) > maxf(1300.0, h * 2.0):
			if w.has("i"): RenderingServer.free_rid(w.i); w.erase("i")
			continue
		if not w.has("i"):
			w.i = RenderingServer.instance_create2(li._forme("b_" + String(b.v), 1), get_world_3d().scenario)
			RenderingServer.instance_geometry_set_material_override(w.i, jeu.monde.mat_modele.get_rid())
			var co := Color("#888888")
			for R in d().liste: if R.id == b.own: co = Color(R.couleur)
			RenderingServer.instance_geometry_set_shader_parameter(w.i, "teinte", Vector4(co.r, co.g, co.b, 1))
			RenderingServer.instance_geometry_set_shader_parameter(w.i, "fuseau", Vector4(0, 0, 1, 1))
		var av := u.normalized()
		w.av = av if not w.has("av") or w.av.dot(av) < -0.5 else w.av.lerp(av, minf(1.0, dt * 7.0 * maxf(1.0, pa.vitesse))).normalized()
		var s: Vector3 = w.av.cross(Vector3.UP).normalized()
		RenderingServer.instance_set_transform(w.i, Transform3D(Basis(w.av * ech, s.cross(w.av) * ech, s * ech), x))
