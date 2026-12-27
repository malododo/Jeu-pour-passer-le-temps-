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
	for g in P:
		g.maison = _place_maison(g)
		g.h = absi(hash([int(g.p.x / 4.0), int(g.p.z / 4.0)]))
		g.reg = rail.ouv.region(g.p.x, g.p.z)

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
	# la barriere roulante de 1900 : un long portillon de bois blanc qui glisse
	f = Hab.Forme.new()
	for y: float in [0.45, 1.25]: f.boite(Vector3(0.5, y, 0), Vector3(1.0, 0.10, 0.08), 0.03, blanc)
	for i in 5: f.boite(Vector3(0.1 + i * 0.2, 0.85, 0), Vector3(0.018, 0.86, 0.06), 0.008, rouge if i % 2 else blanc)
	n.roule = _nuee(f)
	# le treillis qui pend sous le bras
	f = Hab.Forme.new()
	for i in 12: f.boite(Vector3(0.06 + i * 0.08, -0.36, 0), Vector3(0.006, 0.66, 0.035), 0.003, blanc)
	f.boite(Vector3(0.5, -0.68, 0), Vector3(0.96, 0.05, 0.05), 0.02, rouge)
	n.treillis = _nuee(f)
	# un bras a larges bandes
	f = Hab.Forme.new()
	for i in 4: f.boite(Vector3((i + 0.5) / 4.0, 0, 0), Vector3(0.25, 0.20, 0.09), 0.03, rouge if i % 2 else blanc)
	n.bras2 = _nuee(f)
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

## la maisonnette du garde, aux couleurs du pays : trois formes, les murs, le toit et les volets changent
const PAYS := {"nor": ["b9694f", "5b6a7a", "e8e2d2"], "idf": ["d9c08f", "9c5a3f", "5f7f72"], "cha": ["f0dfba", "a9654a", "8a3b34"], "cen": ["efe3cb", "5b6a7a", "6b7f8f"],
	"rho": ["efc98e", "c96a3e", "3f6b4a"], "alp": ["cfc8ba", "7b7a76", "7a4a2c"], "pro": ["f2c98a", "d0703f", "6f8f9a"], "azu": ["f4c39a", "cf5a32", "3f7a5a"]}
func _maison(reg: String, va: int) -> MultiMesh:
	var cle_ := "m%s%d" % [reg, va]
	if n.has(cle_): return n[cle_]
	var q: Array = PAYS.get(reg, PAYS.idf)
	var mur := _c(q[0]); var tuile := _c(q[1]); var vert := _c(q[2]); var bois := _c("7a4a2c"); var vitre := _c("5f93a8"); var beton := _c("d8cfb8"); var clair := _c("f6eedb")
	var f = Hab.Forme.new()
	var W: float = [4.6, 4.2, 4.4][va]; var D_: float = [4.0, 5.6, 4.2][va]; var H: float = [2.9, 2.8, 5.0][va]
	f.boite(Vector3(0, H * 0.5 - 0.1, 0), Vector3(W, H + 0.2, D_), 0.20, mur)
	f.boite(Vector3(0, 0.1, 0), Vector3(W + 0.3, 0.7, D_ + 0.3), 0.18, beton)
	# les coins en pierre claire
	for x: float in [-1.0, 1.0]: for z: float in [-1.0, 1.0]:
		for k in int(H / 0.62): f.boite(Vector3(x * (W * 0.5 - 0.12), 0.72 + k * 0.62, z * (D_ * 0.5 - 0.12)), Vector3(0.44 if k % 2 else 0.32, 0.5, 0.32 if k % 2 else 0.44), 0.07, clair)
	var pe: float = 0.78 if reg in ["nor", "cen", "idf"] else 0.42 if reg in ["pro", "azu", "rho"] else 0.60
	var dem := D_ * 0.5 + 0.35
	for s: float in [-1.0, 1.0]:
		f.boite(Vector3(0, H + tan(pe) * dem * 0.5 - 0.12, s * dem * 0.5), Vector3(W + 0.7, 0.24, dem / cos(pe) + 0.1), 0.11, tuile, Basis(Vector3(1, 0, 0), s * pe))
	var hp := tan(pe) * D_ * 0.5
	for k in 6: f.boite(Vector3(0, H + (k + 0.5) * hp / 6.0 - 0.12, 0), Vector3(W - 0.1, hp / 6.0 + 0.04, D_ * (1.0 - (k + 0.6) / 6.0)), 0.04, mur)
	f.boite(Vector3(W * 0.28, H + hp + 0.25, -D_ * 0.18), Vector3(0.55, 1.5, 0.55), 0.10, clair)
	f.boite(Vector3(W * 0.28, H + hp + 1.02, -D_ * 0.18), Vector3(0.74, 0.2, 0.74), 0.08, tuile)
	# la facade regarde la route : +x
	var x0 := W * 0.5
	f.boite(Vector3(x0, 1.25, D_ * 0.24), Vector3(0.14, 2.05, 1.0), 0.05, bois)
	f.boite(Vector3(x0 + 0.12, 0.2, D_ * 0.24), Vector3(0.8, 0.35, 1.3), 0.1, beton)
	for y: float in ([1.65, 3.95] if va == 2 else [1.65]):
		for z: float in ([-0.22, 0.24] if y > 3.0 else [-0.22]):
			f.boite(Vector3(x0, y, D_ * z), Vector3(0.12, 1.0, 0.95), 0.05, vitre)
			for v: float in [-0.67, 0.67]: f.boite(Vector3(x0 + 0.03, y, D_ * z + v), Vector3(0.12, 1.12, 0.36), 0.04, vert)
			f.boite(Vector3(x0 + 0.1, y - 0.59, D_ * z), Vector3(0.34, 0.22, 1.2), 0.08, bois)
			for k in 5: f.boite(Vector3(x0 + 0.14, y - 0.41, D_ * z - 0.44 + k * 0.22), Vector3(0.2, 0.2, 0.2), 0.09, _c("d5402b") if k % 2 else _c("f0b73a"))
	for z: float in [-1.0, 1.0]: f.boite(Vector3(0, 1.65, z * (D_ * 0.5)), Vector3(0.95, 1.0, 0.12), 0.05, vitre)
	if va == 1:
		# un auvent sur deux poteaux
		f.boite(Vector3(x0 + 0.75, 2.55, D_ * 0.2), Vector3(1.8, 0.16, 2.4), 0.07, tuile, Basis(Vector3(0, 0, 1), -0.22))
		for z: float in [-0.95, 0.95]: f.tube(Vector3(x0 + 1.45, 0.1, D_ * 0.2 + z), Vector3(x0 + 1.45, 2.42, D_ * 0.2 + z), 0.08, 0.08, bois)
	n[cle_] = _nuee(f)
	return n[cle_]

## quel genre de barriere, selon l'annee et l'endroit : 0 roulante, 1 bras fin a treillis, 2 bras raye, 3 bras a larges bandes, 4 demi-barriere moderne
func genre(g: Dictionary, an: int) -> int:
	var d: int = g.h % 9
	if an >= 1968 + d: return 4
	if an < 1912 + d: return 0 if g.h % 5 < 3 else 1
	if an < 1946 + d: return 1 if g.h % 5 < 3 else 2
	return 2 if g.h % 2 else 3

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
	var T := {"bras": [], "pied": [], "poids": [], "croix": [], "feu": [], "planches": [], "roule": [], "treillis": [], "bras2": []}
	var cl := fmod(Time.get_ticks_msec() * 0.001, 1.0) < 0.5
	var mur := []
	for g in pres:
		g.bras = move_toward(g.bras, 0.0 if g.ferme else 1.0, dt * 0.45)
		var co := Vector3(-g.u.z, 0, g.u.x)
		var ge := genre(g, an)
		var leve := smoothstep(0.0, 1.0, g.bras) * 1.42
		for s: float in [1.0, -1.0]:
			# chaque cote : le pied est a droite de celui qui arrive
			var bord: float = g.b if s > 0.0 else g.a
			var dr := co * -s
			var o: Vector3 = g.p + g.u * (bord + s * 1.1) + dr * (g.l + 0.75)
			o.y = maxf(rail.haut(o.x, o.z), g.p.y - 0.25)
			var B := Basis(-dr, Vector3.UP, (-dr).cross(Vector3.UP))
			if ge == 0:
				# le portillon glisse de cote le long des rails
				var lr: float = g.l * 2.0 + 1.0
				var gl := (1.0 - smoothstep(0.0, 1.0, 1.0 - g.bras)) * (lr + 0.4)
				T.roule.append(Transform3D(B, o + dr * gl) * Transform3D(Basis.from_scale(Vector3(lr, 1, 1)), Vector3.ZERO))
				if g.bras < 0.5: mur.append([o - dr * lr * 0.5 + Vector3(0, 1.0, 0), B, lr])
				continue
			T.pied.append(Transform3D(B, o))
			var A := Transform3D(B * Basis(Vector3(0, 0, 1), leve), o + Vector3(0, 1.05, 0))
			var lg: float = g.l + 0.55 if ge == 4 else g.l * 2.0 + 1.1
			var E := A * Transform3D(Basis.from_scale(Vector3(lg, 1, 1)), Vector3.ZERO)
			(T.bras if ge < 3 else T.bras2).append(E)
			if ge == 1: T.treillis.append(E)
			T.poids.append(A)
			if an >= 1935:
				var x: Vector3 = o + g.u * s * 1.5 + dr * 0.35
				x.y = maxf(rail.haut(x.x, x.z), g.p.y - 0.25)
				var X := Transform3D(Basis((g.u * s).cross(Vector3.UP) * -1.0, Vector3.UP, g.u * s), x)
				T.croix.append(X)
				if g.ferme and cl: T.feu.append(X)
			if g.bras < 0.5: mur.append([o - dr * lg * 0.5 + Vector3(0, 1.0, 0), B, lg])
		# apres l'automatique, la maisonnette reste : quelqu'un y habite
		if g.maison != null:
			var cm := "m%s%d" % [g.reg, g.h % 3]
			_maison(g.reg, g.h % 3)
			if not T.has(cm): T[cm] = []
			T[cm].append(g.maison)
		for r in g.R:
			var t: Vector3 = r[1]
			# les planches suivent les rails, sur toute la largeur de la rue
			var B2 := Basis(Vector3(t.z, 0, -t.x), Vector3.UP, t * ((g.l * 2.0 + 0.9) / g.si))
			T.planches.append(Transform3D(B2, r[0] + Vector3(0, 0.04, 0)))
	for z in n: if not T.has(z): n[z].visible_instance_count = 0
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
