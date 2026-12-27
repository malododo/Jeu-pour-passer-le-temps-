extends Node3D
## Les passages a niveau : la ou une voie coupe une rue a la meme hauteur. Un garde-barriere et de longs bras jusqu'en 1970,
## puis des demi-barrieres automatiques avec un feu rouge. Les autos s'arretent, la route reste plate sous leurs roues.
const Hab := preload("res://habitacle.gd")
var li: Node3D
var jeu: Node3D
var rail: Node3D
var P := []                # {p, u (sens de la rue), t (sens des rails), l (demi-chaussee), a, b (etendue sur la rue), v [[voie, repere]], e, bras, ferme, maison}
var cle := ""
var n: Dictionary = {}     # multimeshes
var corps := []
var clic := 0.0

static func _c(h: String) -> Color: return Color(Color(h).srgb_to_linear(), 1.0)

## toutes les rencontres voie-rue d'un trace : [point sur la rue, sens de la rue, sens des rails, demi-largeur, hauteur des rails, repere sur la voie, rue]
func rencontres(p: PackedVector3Array) -> Array:
	var o := []
	var re: RefCounted = li.re
	var s := 0.0
	for i in p.size() - 1:
		var a := p[i]; var b := p[i + 1]
		var l := Vector2(b.x - a.x, b.z - a.z).length()
		for q in re.croiser(Vector2(a.x, a.z), Vector2(b.x, b.z)):
			if re.rang(q[0]) == 3: continue
			var t := Vector3(b.x - a.x, 0, b.z - a.z).normalized()
			o.append([q[1], q[2], t, re.largeur(q[0]) * 0.5, lerpf(a.y, b.y, q[3]), s + l * q[3], q[0]])
		s += l
	return o

func _refaire() -> void:
	P.clear()
	for v in li.pa.g.voies:
		if int(v.type) == 2: continue
		var L: PackedVector3Array = rail.points(v)
		for r in rencontres(L):
			if absf(r[4] - r[0].y) > 2.4: continue
			# plusieurs voies cote a cote : un seul passage, avec ses barrieres dehors
			var g := {}
			for q in P: if q.e == r[6] and q.p.distance_to(r[0]) < 24.0: g = q
			var si := maxf(0.35, absf(r[1].x * r[2].z - r[1].z * r[2].x))
			var d := 3.4 / si
			if g.is_empty():
				g = {"p": r[0], "u": r[1], "t": r[2], "l": maxf(2.6, r[3]), "a": -d, "b": d, "v": [], "e": r[6], "bras": 1.0, "ferme": false, "maison": null, "si": si, "R": []}
				P.append(g)
			else:
				var k: float = (r[0] - g.p).dot(g.u)
				g.a = minf(g.a, k - d); g.b = maxf(g.b, k + d)
			g.v.append([int(v.id), r[5]])
			g.R.append([r[0], r[2]])
	for g in P: g.maison = _place_maison(g)

## la maisonnette du garde : un coin libre et plat pres de la barriere
func _place_maison(g: Dictionary):
	var c := Vector3(-g.u.z, 0, g.u.x)
	for d: float in [g.b + 7.0, g.a - 7.0, g.b + 12.0, g.a - 12.0]:
		for s: float in [1.0, -1.0]:
			var q: Vector3 = g.p + g.u * d + c * s * (g.l + 6.5)
			var ok := true
			var lo := 1e9; var hi := -1e9
			for i in [-3.5, 0.0, 3.5]: for j in [-3.5, 0.0, 3.5]:
				var x: float = q.x + i; var z: float = q.z + j
				if rail.drap(x, z): ok = false
				var h: float = rail.haut(x, z)
				lo = minf(lo, h); hi = maxf(hi, h)
			if not ok or hi - lo > 1.6 or lo < 0.6: continue
			if rail.rail_pres(q.x, q.z, 7.5).size(): continue
			q.y = lo + 0.1
			return Transform3D(Basis(c * -s, Vector3.UP, (c * -s).cross(Vector3.UP)), q)
	return null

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

func _formes() -> void:
	var blanc := _c("fbf4e0"); var rouge := _c("d5402b"); var gris := _c("8d989c"); var noir := _c("23282b"); var beton := _c("d8cfb8")
	var creme := _c("f3e2bd"); var tuile := _c("cf5a32"); var bois := _c("7a4a2c"); var vitre := _c("5f93a8"); var vert := _c("3f6b4a")
	# le bras : un metre de long, on le tire a la bonne taille ; contrepoids a part
	var f = Hab.Forme.new()
	for i in 6: f.tube(Vector3(i / 6.0, 0, 0), Vector3((i + 1) / 6.0, 0, 0), 0.085, 0.085, blanc if i % 2 else rouge)
	n.bras = _nuee(f)
	f = Hab.Forme.new()
	f.boite(Vector3(0, 0.12, 0), Vector3(0.9, 0.5, 0.9), 0.14, beton)
	f.boite(Vector3(0, 0.72, 0), Vector3(0.42, 0.95, 0.42), 0.12, vert)
	f.tube(Vector3(0, 1.05, -0.30), Vector3(0, 1.05, 0.30), 0.13, 0.13, gris)
	n.pied = _nuee(f)
	f = Hab.Forme.new()
	f.boite(Vector3(-0.75, 0, 0), Vector3(0.7, 0.46, 0.34), 0.14, noir)
	f.tube(Vector3(-0.6, 0, 0), Vector3(0.1, 0, 0), 0.10, 0.09, blanc)
	n.poids = _nuee(f)
	# la croix et son feu, apres 1935
	f = Hab.Forme.new()
	f.boite(Vector3(0, 0.12, 0), Vector3(0.5, 0.4, 0.5), 0.12, beton)
	f.tube(Vector3(0, 0.2, 0), Vector3(0, 3.0, 0), 0.07, 0.06, gris)
	for s: float in [-1.0, 1.0]:
		var B := Basis(Vector3(0, 0, 1), s * 0.62)
		f.boite(Vector3(0, 2.75, 0.08 + s * 0.02), Vector3(1.35, 0.21, 0.05), 0.025, rouge, B)
		f.boite(Vector3(0, 2.75, 0.095 + s * 0.02), Vector3(1.16, 0.11, 0.05), 0.02, blanc, B)
	f.boite(Vector3(0, 2.02, 0.06), Vector3(0.52, 0.52, 0.12), 0.12, noir)
	n.croix = _nuee(f)
	f = Hab.Forme.new()
	f.disque(Vector3(0, 2.02, 0.135), 0.17, _c("ff3b28"))
	n.feu = _nuee(f)
	# la maisonnette
	f = Hab.Forme.new()
	f.boite(Vector3(0, 1.35, 0), Vector3(4.6, 3.1, 4.0), 0.22, creme)
	f.boite(Vector3(0, 0.1, 0), Vector3(4.9, 0.7, 4.3), 0.18, beton)
	for s: float in [-1.0, 1.0]:
		f.boite(Vector3(0, 3.42, s * 1.12), Vector3(5.3, 0.24, 2.75), 0.11, tuile, Basis(Vector3(1, 0, 0), s * 0.52))
	for k in 5: f.boite(Vector3(0, 2.95 + k * 0.23, 0), Vector3(4.5, 0.24, 3.4 - k * 0.78), 0.05, creme)
	f.boite(Vector3(1.35, 4.35, -0.7), Vector3(0.55, 1.3, 0.55), 0.10, creme)
	f.boite(Vector3(1.35, 5.02, -0.7), Vector3(0.72, 0.2, 0.72), 0.08, tuile)
	# la facade regarde la route : +x
	f.boite(Vector3(2.30, 1.25, 0.95), Vector3(0.12, 2.0, 0.95), 0.05, bois)
	f.boite(Vector3(2.30, 1.65, -0.85), Vector3(0.10, 1.0, 0.95), 0.05, vitre)
	for z: float in [-1.52, -0.18]: f.boite(Vector3(2.33, 1.65, z), Vector3(0.10, 1.12, 0.36), 0.04, vert)
	f.boite(Vector3(2.40, 1.06, -0.85), Vector3(0.34, 0.22, 1.2), 0.08, bois)
	for k in 5: f.boite(Vector3(2.44, 1.24, -1.3 + k * 0.22), Vector3(0.2, 0.2, 0.2), 0.09, rouge if k % 2 else _c("f0b73a"))
	f.boite(Vector3(2.45, 0.2, 0.95), Vector3(0.8, 0.35, 1.3), 0.1, beton)
	n.maison = _nuee(f)
	# les planches entre les rails : un metre de large, tirees sur la chaussee
	f = Hab.Forme.new()
	for q in [[-1.62, 1.45], [0.0, 1.16], [1.62, 1.45]]: f.boite(Vector3(q[0], -0.10, 0), Vector3(q[1], 0.24, 1.0), 0.03, _c("8b8378"))
	n.planches = _nuee(f)
	for i in 4:
		var b := AnimatableBody3D.new()
		b.sync_to_physics = false
		var s := CollisionShape3D.new()
		s.shape = BoxShape3D.new()
		b.add_child(s)
		b.position = Vector3(0, -900, 0)
		add_child(b)
		corps.append([b, s.shape])

## un train arrive-t-il ? quinze secondes d'avance, et jamais ouvert tant que la queue n'est pas passee
func _arrive(g: Dictionary) -> bool:
	for v in li.pa.g.vehicules:
		if not v.has("cons"): continue
		var w: Dictionary = li.vif.get(v.id, {})
		if w.get("etat", "") != "route" or not w.has("tron"): continue
		for z in w.tron:
			for q in g.v:
				if z[0] != q[0]: continue
				var ou: float = z[2] + q[1] if z[1] else z[3] - q[1]
				if w.F > ou - 70.0 - w.sp * 9.0 and w.F - w.inf.long < ou + 6.0: return true
	return false

## la distance libre devant quelqu'un qui roule vers une barriere fermee ; 1e9 s'il n'y en a pas
var fermes := []
var force = null           # pour les essais
func libre(p: Vector3, d: Vector3) -> float:
	var m := 1e9
	for g in fermes:
		var r: Vector3 = g.p - p
		if absf(r.x) + absf(r.z) > 130.0: continue
		var s := d.dot(g.u)
		if absf(s) < 0.6: continue
		var av := r.dot(g.u) * signf(s)
		if absf(r.x * g.u.z - r.z * g.u.x) > g.l + 2.0: continue
		# l'entree du passage, de ce cote-ci
		var e: float = av + (g.a if s > 0.0 else -g.b) - 3.6
		if e > -1.6: m = minf(m, maxf(e, 0.0))
	return m

func _process(dt: float) -> void:
	if li == null or not li.pa.en_jeu or not rail.pret or not li.re.pret: return
	var c: Vector3 = jeu.cam.global_position
	visible = jeu.papier < 0.5 and c.y < 1600.0
	var k := "%d %d" % [li.pa.g.voies.size(), rail.change]
	if k != cle:
		if n.is_empty(): _formes()
		cle = k
		_refaire()
	if P.is_empty() or n.is_empty(): fermes.clear(); return
	clic -= dt
	var an: int = li.pa.an()
	var pres := P.filter(func(g): return g.p.distance_squared_to(c) < 2.6e6)
	if clic <= 0.0:
		clic = 0.25
		fermes.clear()
		for g in pres:
			g.ferme = _arrive(g) if force == null else force
			if g.ferme: fermes.append(g)
	if not visible: return
	var T := {"bras": [], "pied": [], "poids": [], "croix": [], "feu": [], "maison": [], "planches": []}
	var cl := fmod(Time.get_ticks_msec() * 0.001, 1.0) < 0.5
	var mur := []
	for g in pres:
		g.bras = move_toward(g.bras, 0.0 if g.ferme else 1.0, dt * 0.45)
		var co := Vector3(-g.u.z, 0, g.u.x)
		var leve := smoothstep(0.0, 1.0, g.bras) * 1.42
		for s: float in [1.0, -1.0]:
			# chaque cote : le pied est a droite de celui qui arrive
			var bord: float = g.b if s > 0.0 else g.a
			var dr := co * -s
			var o: Vector3 = g.p + g.u * (bord + s * 1.1) + dr * (g.l + 0.75)
			o.y = maxf(rail.haut(o.x, o.z), g.p.y - 0.25)
			var B := Basis(-dr, Vector3.UP, (-dr).cross(Vector3.UP))
			T.pied.append(Transform3D(B, o))
			var A := Transform3D(B * Basis(Vector3(0, 0, 1), leve), o + Vector3(0, 1.05, 0))
			var lg: float = g.l + 0.55 if an >= 1970 else g.l * 2.0 + 1.1
			T.bras.append(A * Transform3D(Basis.from_scale(Vector3(lg, 1, 1)), Vector3.ZERO))
			T.poids.append(A)
			if an >= 1935:
				var x: Vector3 = o + g.u * s * 1.5 + dr * 0.35
				x.y = maxf(rail.haut(x.x, x.z), g.p.y - 0.25)
				var X := Transform3D(Basis((g.u * s).cross(Vector3.UP) * -1.0, Vector3.UP, g.u * s), x)
				T.croix.append(X)
				if g.ferme and cl: T.feu.append(X)
			if g.bras < 0.5: mur.append([o - dr * lg * 0.5 + Vector3(0, 1.0, 0), B, lg])
		if g.maison != null and an < 1972: T.maison.append(g.maison)
		for r in g.R:
			var t: Vector3 = r[1]
			# les planches suivent les rails, sur toute la largeur de la rue
			var B2 := Basis(Vector3(t.z, 0, -t.x), Vector3.UP, t * ((g.l * 2.0 + 0.9) / g.si))
			T.planches.append(Transform3D(B2, r[0] + Vector3(0, 0.04, 0)))
	for z in T:
		var m: MultiMesh = n[z]
		if m.instance_count < T[z].size(): m.instance_count = T[z].size() + 16
		for i in T[z].size(): m.set_instance_transform(i, T[z][i])
		m.visible_instance_count = T[z].size()
	# les bras baisses arretent aussi l'auto du joueur
	mur.sort_custom(func(x, y): return x[0].distance_squared_to(c) < y[0].distance_squared_to(c))
	for i in corps.size():
		if i < mur.size() and jeu.mode == "auto":
			corps[i][1].size = Vector3(mur[i][2], 0.5, 0.25)
			corps[i][0].global_transform = Transform3D(mur[i][1], mur[i][0])
		else: corps[i][0].position = Vector3(0, -900, 0)
