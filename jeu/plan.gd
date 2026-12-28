extends RefCounted
## Le plan de reseau : de tres loin, la carte de papier devient un plan de metro. Traits droits ou a 45 degres, coudes arrondis,
## un point par ville, et on touche une ville ou une ligne pour ouvrir sa fiche.
const P := preload("res://pieces.gd")
var jeu: Node3D
var ui: Control
var villes := []            # [position a l'ecran, ville du jeu]
var traits_ := []           # [ligne, points]
var cle := ""
var arrets_ville := {}      # arret -> ville, garde d'une image a l'autre
var servies := {}
var Q := []                 # [ligne, etapes]

func actif() -> bool: return jeu.partie.en_jeu and jeu.mode == "carte" and jeu.papier > 0.5 and jeu.partie.reglage("plan", true) and jeu.outils.outil == "" and jeu.panneaux.actuel != "deplacements"

## la ville d'un arret : la plus proche, si l'arret est bien dedans ou a sa porte
func _ville(a: Dictionary) -> int:
	if arrets_ville.has(int(a.id)): return arrets_ville[int(a.id)]
	var k := -1; var bd := 1.6
	var V: Array = jeu.li.villes
	for i in V.size():
		var d: float = Vector2(V[i].x - a.x, V[i].z - a.z).length() / (V[i].Rs + 200.0)
		if d < bd: bd = d; k = i
	arrets_ville[int(a.id)] = k
	return k

func _etapes() -> void:
	var c := str(jeu.li.ver, " ", jeu.partie.g.lignes.map(func(l): return l.arrets.size()))
	if c == cle: return
	cle = c
	Q = []
	servies = {}
	for l in jeu.partie.g.lignes:
		var E := []
		for i in l.arrets:
			var a: Dictionary = jeu.li.arret(i)
			if a.is_empty(): continue
			var k := _ville(a)
			var n := "v%d" % k if k >= 0 else "a%d" % int(a.id)
			if E.size() and E[-1][0] == n: continue
			var v: Dictionary = jeu.li.villes[k] if k >= 0 else a
			E.append([n, Vector3(v.x, 0, v.z)])
			if k >= 0:
				if not servies.has(k): servies[k] = []
				if not l in servies[k]: servies[k].append(l)
		if l.get("boucle", false) and E.size() > 2: E.append(E[0])
		Q.append([l, E])

## d'un point a l'autre : une droite, un biais a 45 degres, une droite
func _octo(a: Vector2, b: Vector2) -> PackedVector2Array:
	var d := b - a
	var x := absf(d.x); var y := absf(d.y); var m := minf(x, y)
	if m < 2.0 or absf(x - y) < 2.0: return PackedVector2Array([a, b])
	var e := absf(x - y) / 2.0
	var s := Vector2(signf(d.x), signf(d.y))
	if x > y: return PackedVector2Array([a, Vector2(a.x + s.x * e, a.y), Vector2(a.x + s.x * (e + m), b.y), b])
	return PackedVector2Array([a, Vector2(a.x, a.y + s.y * e), Vector2(b.x, a.y + s.y * (e + m)), b])
## coudes arrondis
func _rond(p: PackedVector2Array, r: float) -> PackedVector2Array:
	var o := PackedVector2Array([p[0]])
	for i in range(1, p.size() - 1):
		var a := p[i - 1]; var b := p[i]; var c := p[i + 1]
		var q := minf(r, minf(a.distance_to(b), b.distance_to(c)) * 0.48)
		var u := b.move_toward(a, q); var v := b.move_toward(c, q)
		for k in 7: o.append(u.lerp(b, k / 6.0).lerp(b.lerp(v, k / 6.0), k / 6.0))
	o.append(p[p.size() - 1])
	return o

func dessiner() -> void:
	_etapes()
	var c: Camera3D = jeu.cam
	var o: float = smoothstep(0.5, 0.95, jeu.papier)
	traits_ = []
	villes = []
	var paires := {}
	for q in Q:
		var l: Dictionary = q[0]
		var gr: bool = l.get("mode", "route") in ["rail", "metro"]
		for i in range(1, q[1].size()):
			var A: Vector3 = q[1][i - 1][1]; var B: Vector3 = q[1][i][1]
			if c.is_position_behind(A) or c.is_position_behind(B): continue
			var cl := [q[1][i - 1][0], q[1][i][0]]
			var ret: bool = cl[0] > cl[1]
			cl.sort()
			var k: String = cl[0] + cl[1]
			var n: int = paires.get(k, 0)
			paires[k] = n + 1
			var a := c.unproject_position(A); var b := c.unproject_position(B)
			if a.distance_to(b) < 3.0: continue
			# deux lignes sur le meme parcours : cote a cote, jamais l'une sur l'autre
			var de := (1.0 if n % 2 else -1.0) * ceilf(n / 2.0) * 7.0 * (-1.0 if ret else 1.0)
			var w := (b - a).orthogonal().normalized() * de
			var p := _rond(_octo(a + w, b + w), 14.0)
			ui.draw_polyline(p, Color(P.C, o), (7.0 if gr else 4.5) + 3.0, true)
			ui.draw_polyline(p, Color(Color(l.couleur), o), 7.0 if gr else 4.5, true)
			for e in [p[0], p[p.size() - 1]]: ui.draw_circle(e, (7.0 if gr else 4.5) * 0.5, Color(Color(l.couleur), o), true, -1, true)
			traits_.append([l, p])
	# les villes : servies d'abord, puis les grandes
	var V: Array = jeu.li.villes
	var L := range(V.size()).filter(func(i): return servies.has(i) or int(V[i].rang) <= 1)
	L.sort_custom(func(i, j): return servies.has(i) if servies.has(i) != servies.has(j) else V[i].pop0 > V[j].pop0)
	var pris := []
	for i in L:
		var w := Vector3(V[i].x, 0, V[i].z)
		if c.is_position_behind(w): continue
		var e := c.unproject_position(w)
		if not Rect2(-10, 50, ui.size.x + 20, ui.size.y - 60).has_point(e): continue
		var S: Array = servies.get(i, [])
		var r := 4.5 if S.is_empty() else 7.0 if S.size() < 2 else 9.0
		if S.size():
			ui.draw_circle(e, r + 1.8, Color(P.N, o), true, -1, true)
			ui.draw_circle(e, r - 1.2, Color(1, 1, 1, o), true, -1, true)
		else: ui.draw_circle(e, r, Color(Color("b9ae96"), o), true, -1, true)
		villes.append([e, i])
		var f: Font = P.F6 if S.size() else P.F4
		var t := 13 if S.size() else 11
		var la: float = f.get_string_size(V[i].nom, HORIZONTAL_ALIGNMENT_LEFT, -1, t).x
		var lib := false
		for y: float in [e.y - r - 6.0, e.y + r + t + 2.0]:
			var b := Rect2(e.x - la / 2.0 - 3.0, y - t, la + 6.0, t + 4.0)
			if pris.any(func(z): return z.intersects(b)): continue
			pris.append(b)
			var m := Vector2(e.x - la / 2.0, y)
			ui.draw_string_outline(f, m, V[i].nom, HORIZONTAL_ALIGNMENT_LEFT, -1, t, 5, Color(Color("f6efdc"), o))
			ui.draw_string(f, m, V[i].nom, HORIZONTAL_ALIGNMENT_LEFT, -1, t, Color(P.T if S.size() else Color("7a705c"), o))
			lib = true
			break
		# les lignes qui restent en ville : de petites pastilles a cote du point
		if lib or S.size():
			var n := 0
			for l in S:
				if Q.any(func(q): return q[0] == l and q[1].size() > 1): continue
				if n > 5: break
				var z := e + Vector2(r + 8.0 + n * 9.0, 0)
				ui.draw_circle(z, 4.6, Color(P.C, o), true, -1, true)
				ui.draw_circle(z, 3.4, Color(Color(l.couleur), o), true, -1, true)
				n += 1

func toucher(p: Vector2) -> bool:
	var bd := 26.0
	var b = null
	for v in villes:
		var d: float = v[0].distance_to(p)
		if d < bd: bd = d; b = v[1]
	if b != null:
		jeu.panneaux.ville = b
		jeu.panneaux.ouvrir("fiche_ville")
		return true
	bd = 20.0
	for t in traits_:
		for k in t[1].size() - 1:
			var d: float = Geometry2D.get_closest_point_to_segment(p, t[1][k], t[1][k + 1]).distance_to(p)
			if d < bd: bd = d; b = t[0]
	if b == null: return false
	jeu.panneaux.ligne = b
	jeu.panneaux.ouvrir("fiche_ligne")
	return true
