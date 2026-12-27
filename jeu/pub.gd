extends Node3D
## Les sponsors : huit marques inventees, des contrats de un a trois ans, des affiches sur les bus,
## et une ville qui se lasse quand il y en a trop.
const P := preload("res://pieces.gd")
var jeu: Node3D
var li: Node3D
var pa: Node
var hz := RandomNumberGenerator.new()
var mat: ShaderMaterial
var plaques := {}
var mesures := {}
var decors := []

## [nom, debut, fin, ce qu'elle demande, couleur]
const MARQUES := [
	["Savon Bulle d’Azur", 1900, 1950, "Des bus propres, au-dessus de 80 %", "#2f7fb8"],
	["Biscuits Mirelle", 1905, 2000, "Passer devant une école", "#e0a92e"],
	["Limonade Tournesol", 1920, 1970, "Une ligne de plage, payée l’été", "#3d8f4e"],
	["Pneus Rondor", 1910, 2000, "Aucune panne pendant six mois", "#d8432b"],
	["Magasins Belleforge", 1900, 1990, "Desservir un centre-ville", "#5a2f63"],
	["Café Zéphyr", 1930, 2000, "Des bus à l’heure", "#6b3a1c"],
	["Radio Galène", 1935, 1975, "Une grande affiche : flanc ou bus entier", "#1f4a5a"],
	["Skis Altéa", 1950, 2000, "Une ligne de montagne, payée l’hiver", "#7fb0cc"]]
const FORMES := ["Bandeau", "Flanc", "Bus entier"]
const PART := [0.014, 0.022, 0.032]

func _ready() -> void:
	hz.randomize()
	mat = ShaderMaterial.new()
	mat.shader = load("res://pub.gdshader")
	mat.set_shader_parameter("affiche", P.planche_pub())
	pa.nouveau_mois.connect(mois)
func d() -> Dictionary:
	if not pa.g.has("pub"): pa.g.pub = {"offres": [], "contrats": [], "fideles": {}, "pro": int(pa.g.mois) + 5, "mois": [], "vu": 0.0, "decors": [], "total": 0.0}
	return pa.g.pub

## --- ce que veut chaque marque ---
func proprete(l: Dictionary) -> float:
	var V: Array = li.vehicules_de(l.id)
	if V.is_empty(): return 0.0
	var age := 0.0
	for v in V: age += maxf(0.0, pa.an() - int(v.an)) / V.size()
	return clampf([52.0, 74.0, 92.0][int(li.ges.d().ent)] + li.ges.d().moral * 0.16 - age * 0.7, 0.0, 100.0)
func _pres(l: Dictionary, K: Array, r: float) -> bool:
	for i in l.arrets:
		var a: Dictionary = li.arret(i)
		if a.is_empty(): continue
		for m in li.sim.marques: if String(m[0]).get_slice("~", 0) in K and Vector2(m[1] - a.x, m[2] - a.z).length() < r: return true
	return false
func _pannes(l: Dictionary) -> int:
	var n := 0
	for v in li.vehicules_de(l.id): n += int(v.get("pannes", 0))
	return n
## [tenu, pourquoi, saison ou elle paie]
func tenue(m: int, l: Dictionary, forme: int, c := {}) -> Array:
	var mo := int(pa.g.mois) % 12
	match m:
		0:
			var p := proprete(l)
			return [p >= 80.0, "propreté %d %%" % roundi(p), true]
		1: return [_pres(l, ["ecole"], 650.0), "une école sur le trajet", true]
		2: return [_pres(l, ["plage"], 1400.0), "une plage sur le trajet", mo >= 5 and mo <= 8]
		3: return [c.is_empty() or _pannes(l) <= int(c.pan), "aucune panne", true]
		4:
			for i in l.arrets:
				var a: Dictionary = li.arret(i)
				if a.is_empty(): continue
				var v: int = li.ville_en(a.x, a.z)
				if v >= 0 and int(li.villes[v].rang) <= 3 and Vector2(li.villes[v].x - a.x, li.villes[v].z - a.z).length() < 420.0: return [true, "arrêt au centre-ville", true]
			return [false, "arrêt au centre-ville", true]
		5: return [li.ges.etoiles(l)[1], "à l’heure", true]
		6: return [forme >= 1, "grande affiche", true]
		_:
			var h := 0.0
			for i in l.arrets: if not li.arret(i).is_empty(): h = maxf(h, li.arret(i).y)
			return [h > 60.0, "une ligne en montagne", mo in [11, 0, 1, 2]]

func lignes_ok() -> Array: return pa.g.lignes.filter(func(l): return l.get("mode", "route") == "route" and li.vehicules_de(l.id).size() > 0)
func contrat(l) -> Dictionary:
	for c in d().contrats: if int(c.l) == int(l): return c
	return {}
func moyenne() -> float:
	var M: Array = d().mois
	if M.is_empty(): return 0.0
	var s := 0.0
	for x in M: s += x
	return s / M.size()
## ce que la marque offre par mois ; jamais plus de 9 % des recettes en tout
func offre(m: int, l: Dictionary, forme: int) -> float:
	var n: int = li.vehicules_de(l.id).size()
	var p: float = maxf(60.0, moyenne() * PART[forme] * (0.8 + 0.2 * minf(n, 4)) * (1.15 if d().fideles.has(str(m)) else 1.0))
	if m in [2, 7]: p *= 2.4
	return roundf(p / 10.0) * 10.0
func part_bus() -> float:
	var B := 0; var A := 0
	for l in lignes_ok():
		var n: int = li.vehicules_de(l.id).size()
		B += n
		if contrat(l.id).size(): A += n
	return A / float(maxi(1, B))

func signer(m: int, l: Dictionary, forme: int, ans: int) -> void:
	var o := d()
	o.offres = o.offres.filter(func(q): return int(q.m) != m)
	o.contrats.append({"m": m, "l": int(l.id), "f": forme, "paye": offre(m, l, forme), "fin": int(pa.g.mois) + ans * 12, "rate": 0, "bon": 0, "tot": 0, "pan": _pannes(l), "gagne": 0.0})
	for v in li.vehicules_de(l.id): li._cacher(v.id)
	pa.notifier("%s s’affiche sur la ligne %s." % [MARQUES[m][0], String(l.nom).trim_prefix("Ligne ")], "bon")
func partir(c: Dictionary) -> void:
	d().contrats.erase(c)
	for v in li.vehicules_de(c.l): li._cacher(v.id)

func mois() -> void:
	var o := d()
	var mo := int(pa.g.mois)
	# les recettes du mois passe, publicite mise a part
	var s := 0.0
	for k in pa.g.an.plus: if not k in ["pub", "sub", "event", "other"]: s += pa.g.an.plus[k]
	o.mois.append(maxf(0.0, s - o.vu) if s >= o.vu else s)
	o.vu = 0.0 if mo % 12 == 0 and pa.g.an.plus.is_empty() else s
	if o.mois.size() > 12: o.mois.pop_front()
	var du := 0.0
	for c in o.contrats.duplicate():
		var l: Dictionary = li.ligne(c.l)
		if l.is_empty() or li.vehicules_de(c.l).is_empty(): o.contrats.erase(c); continue
		var t := tenue(int(c.m), l, int(c.f), c)
		var n: String = MARQUES[int(c.m)][0]
		c.tot += 1
		if t[0]:
			c.bon += 1
			c.rate = 0
			if t[2]: du += c.paye; c.gagne += c.paye
		else:
			c.rate += 1
			if int(c.rate) == 1: pa.notifier("%s se plaint, ligne %s : il manque %s." % [n, String(l.nom).trim_prefix("Ligne "), t[1]], "mal")
			if int(c.rate) >= 3 or int(c.m) == 3:
				partir(c)
				pa.notifier("%s quitte la ligne %s." % [n, String(l.nom).trim_prefix("Ligne ")], "mal")
				li.car.une("Publicité", "%s décroche ses affiches" % n, "La marque reprochait à la compagnie %s de ne plus tenir sa promesse sur la ligne %s : %s." % [pa.g.nom, String(l.nom).trim_prefix("Ligne "), t[1]], "pi%d" % int(c.m))
				continue
		if mo >= int(c.fin): _finir(c, l)
	du = minf(du, moyenne() * 0.09) if moyenne() > 0.0 else du
	if du >= 1.0:
		pa.gagner(roundf(du), "pub")
		o.total += du
	# trop d'affiches : les villes traversees se lassent
	var p := part_bus()
	if p > 0.34 and lignes_ok().size() >= 2:
		var T := {}
		for c in o.contrats:
			for i in li.ligne(c.l).get("arrets", []): if not li.arret(i).is_empty(): T[li.ville_en(li.arret(i).x, li.arret(i).z, 500.0)] = 1
		for v in T: li.ges.bouger_rep(v, -(p - 0.34) * 6.0)
		if mo - int(o.get("las", -99)) >= 18:
			o.las = mo
			pa.notifier("%d %% de tes bus portent une affiche : les villes se lassent." % roundi(p * 100.0), "mal")
	# une nouvelle marque ecrit
	o.offres = o.offres.filter(func(q): return int(q.fin) > mo)
	if mo >= int(o.pro) and pa.g.vehicules.size() >= 3 and lignes_ok().size() >= 2:
		var L := range(MARQUES.size()).filter(func(m): return pa.an() >= MARQUES[m][1] and pa.an() < MARQUES[m][2] and o.contrats.all(func(c): return int(c.m) != m) and o.offres.all(func(q): return int(q.m) != m))
		if L.size() and o.offres.size() < 3:
			var m: int = L.pick_random()
			o.offres.append({"m": m, "fin": mo + 14})
			pa.notifier("%s veut s’afficher sur tes bus. Regarde dans Compagnie, Gestion." % MARQUES[m][0], "bon")
		o.pro = mo + hz.randi_range(6, 11)

func _finir(c: Dictionary, l: Dictionary) -> void:
	var m := int(c.m)
	partir(c)
	if c.bon < c.tot * 0.75:
		pa.notifier("Le contrat avec %s est fini." % MARQUES[m][0])
		return
	d().fideles[str(m)] = int(d().fideles.get(str(m), 0)) + 1
	pa.exper(120.0, "Sponsors contents")
	li.car.une("Publicité", "%s remercie %s" % [MARQUES[m][0], pa.g.nom], "Les affiches de la ligne %s ont plu. La marque veut continuer l’aventure." % String(l.nom).trim_prefix("Ligne "), "pi%d" % m)
	var e := {"id": "pub", "cadre": "Sponsor", "t": "%s est contente" % MARQUES[m][0], "x": "Le contrat est fini : %s gagnés. Elle t’offre un cadeau." % P.eur(c.gagne), "im": "pi%d" % m, "p": [], "c": [
		["Sa couleur", 0.0, "Les véhicules de la ligne sont repeints", func(): for v in li.vehicules_de(l.id): v.couleur = MARQUES[m][4]; li._cacher(v.id), "Les voyageurs reconnaissent la ligne de loin"],
		["Un arrêt décoré", 0.0, "Une affiche peinte reste au premier arrêt", func(): _decorer(m, l), "On se donne rendez-vous sous l’affiche"]]}
	if jeu.mode == "carte" and not jeu.cadre.visible and jeu.outils.outil == "":
		li.chx.en_cours = e
		jeu.panneaux.evenement(e)
	else: _decorer(m, l)

func _decorer(m: int, l: Dictionary) -> void:
	d().decors.append({"m": m, "a": l.arrets[0]})
	for i in l.arrets: if not li.arret(i).is_empty(): li.ges.bouger_rep(li.ville_en(li.arret(i).x, li.arret(i).z, 500.0), 2.0)
	poser_decors()

## --- les affiches, dessinees sur les bus ---
func _plaque(m: int, l: float, z: Array, y: float) -> ArrayMesh:
	# un panneau aux coins ronds par cote : z = [cote droit, cote gauche]
	var S := PackedVector3Array(); var N := PackedVector3Array(); var U := PackedVector2Array(); var I := PackedInt32Array()
	var h := l / 4.0; var r := h * 0.22; var ep := 0.05
	var co := []
	for q in 4:
		for k in 7:
			var u := PI / 2.0 * (q + k / 6.0)
			co.append(Vector2([1, -1, -1, 1][q] * (l / 2.0 - r) + cos(u) * r, [1, 1, -1, -1][q] * (h / 2.0 - r) + sin(u) * r))
	var c0 := Vector2(m % 2, m / 2)
	for s in 2:
		var g: float = 1.0 if s == 0 else -1.0
		# face, bord arrondi, dos
		var A := [[0.94, ep, Vector2(0, 1)], [1.0, ep * 0.6, Vector2(0.8, 0.6)], [1.0, -ep * 0.6, Vector2(1, 0)]]
		var b := S.size()
		S.append(Vector3(0, y, z[s] + g * ep)); N.append(Vector3(0, 0, g)); U.append((c0 + Vector2(0.5, 0.5)) / Vector2(2, 4))
		for a in A.size():
			for p: Vector2 in co:
				var w := p if a > 0 else Vector2(p.x - signf(p.x) * 0.02, p.y - signf(p.y) * 0.02)
				S.append(Vector3(w.x * g, y + w.y, z[s] + g * float(A[a][1])))
				var n := p.normalized()
				N.append(Vector3(n.x * g * A[a][2].x, n.y * A[a][2].x, g * A[a][2].y).normalized())
				U.append((c0 + Vector2(clampf(0.5 + w.x / l, 0.004, 0.996), clampf(0.5 - w.y / h, 0.012, 0.988))) / Vector2(2, 4))
		var k: int = co.size()
		for i in k:
			var j: int = (i + 1) % k
			I.append_array(PackedInt32Array([b, b + 1 + j, b + 1 + i]))
			for a in 2: I.append_array(PackedInt32Array([b + 1 + a * k + i, b + 1 + a * k + j, b + 1 + (a + 1) * k + i, b + 1 + a * k + j, b + 1 + (a + 1) * k + j, b + 1 + (a + 1) * k + i]))
	for q in range(0, I.size(), 3):
		var g := (S[I[q + 2]] - S[I[q]]).cross(S[I[q + 1]] - S[I[q]])
		if g.dot(N[I[q]] + N[I[q + 1]] + N[I[q + 2]]) < 0.0: var t := I[q + 1]; I[q + 1] = I[q + 2]; I[q + 2] = t
	var a_ := []; a_.resize(Mesh.ARRAY_MAX)
	a_[Mesh.ARRAY_VERTEX] = S; a_[Mesh.ARRAY_NORMAL] = N; a_[Mesh.ARRAY_TEX_UV] = U; a_[Mesh.ARRAY_INDEX] = I
	var e := ArrayMesh.new()
	e.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a_)
	return e

## la carrosserie : milieu, longueur, et par etage de 10 cm la demi-largeur
func _mesurer(v: String) -> Dictionary:
	if mesures.has(v): return mesures[v]
	var A := RenderingServer.mesh_surface_get_arrays(li._forme("b_" + v, 0), 0)
	var S: PackedVector3Array = A[Mesh.ARRAY_VERTEX]
	var ym := 0.0
	for p in S: ym = maxf(ym, p.y)
	var x0 := 1e9; var x1 := -1e9
	for p in S: if p.y > ym * 0.72: x0 = minf(x0, p.x); x1 = maxf(x1, p.x)
	var mi := (x0 + x1) / 2.0; var lo := x1 - x0
	var la := 0.0
	for p in S: if absf(p.x - mi) < lo * 0.3 and p.y > ym * 0.4: la = maxf(la, absf(p.z))
	var ht := 0.0
	for p in S: if absf(p.x - mi) < lo * 0.3 and absf(p.z) > la * 0.78: ht = maxf(ht, p.y)
	mesures[v] = {"mi": mi, "lo": lo, "la": la, "ht": ht, "S": S}
	return mesures[v]
func affiche(m: int, v: String, forme: int) -> Array:
	var k := "%d %s %d" % [m, v, forme]
	if plaques.has(k): return plaques[k]
	var q := _mesurer(v)
	var L := []
	if forme != 1:
		var l: float = clampf(q.lo * 0.62, 1.4, 3.4)
		L.append(_plaque(m, l, [q.la * 0.86, -q.la * 0.86], q.ht + l / 8.0 - 0.06))
	if forme != 0:
		var l: float = clampf(q.lo * 0.55, 1.4, minf(q.ht * 1.4, 4.2))
		var y: float = q.ht * 0.36; var h := l / 4.0
		var z := 0.0
		for p: Vector3 in q.S: if absf(p.x - q.mi) < l * 0.5 and absf(p.y - y) < h * 0.6: z = maxf(z, absf(p.z))
		z = maxf(z, q.la) + 0.03
		L.append(_plaque(m, l, [z, -z], y))
	plaques[k] = [L, q.mi]
	return plaques[k]

func poser(v: Dictionary, w: Dictionary, t: Transform3D) -> void:
	if not w.has("pub"):
		w.pub = []
		var c := contrat(v.ligne)
		if c.is_empty() or v.has("cons"): return
		var a := affiche(int(c.m), String(v.v), int(c.f))
		w.pub_x = a[1]
		for e: ArrayMesh in a[0]:
			var i := RenderingServer.instance_create2(e.get_rid(), get_world_3d().scenario)
			RenderingServer.instance_geometry_set_material_override(i, mat.get_rid())
			w.pub.append(i)
		if int(c.f) == 2:
			var k := Color(MARQUES[int(c.m)][4])
			RenderingServer.instance_geometry_set_shader_parameter(w.ins, "teinte", Vector4(k.r, k.g, k.b, 1))
	for i in w.pub: RenderingServer.instance_set_transform(i, t * Transform3D(Basis(), Vector3(w.pub_x, 0, 0)))

func poser_decors() -> void:
	for n in decors: n.queue_free()
	decors.clear()
	for q in d().decors:
		var a: Dictionary = li.arret(q.a)
		if a.is_empty(): continue
		var i := MeshInstance3D.new()
		i.mesh = _plaque(int(q.m), 3.2, [0.06, -0.06], 1.75)
		i.material_override = mat
		var f := preload("res://habitacle.gd").Forme.new()
		for s: float in [-1.15, 1.15]: f.boite(Vector3(s, 0.85, 0), Vector3(0.13, 1.9, 0.13), 0.05, Color(0.09, 0.16, 0.13))
		var p := f.fini(jeu.monde.mat_arbre)
		i.add_child(p)
		var u := Vector3(a.dx, 0, a.dz)
		var c := Vector3(-u.z, 0, u.x)
		add_child(i)
		i.global_transform = Transform3D(Basis(-u, Vector3.UP, -c), Vector3(a.x, a.y + 0.14, a.z) + c * (li.re.largeur(int(a.e)) + 1.9) + u * 6.0)
		i.visibility_range_end = 900.0
		decors.append(i)
