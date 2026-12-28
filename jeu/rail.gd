extends Node3D
const Carte := preload("res://carte.gd")
## Gares, voies ferrees et trains. Le trace contourne les maisons, suit le relief, passe en pont ou en tunnel.
const P := preload("res://pieces.gd")
const Reseau := preload("res://reseau.gd")
const TV := 6144
const TH := 5120
const CW := 2048
const CH := 1706
## vitesse dans une courbe : ce nombre fois la racine du rayon. La carte est petite, ses courbes aussi : elles se prennent plus vite qu'en vrai
const DEVERS := [6.4, 8.5, 15.0]
const LONG := 120.0          # longueur des quais
const GORGE := 70.0          # aiguillages entre les quais et la ligne
const VOIES := [["Standard", 120.0, 110.0, 1850], ["Renforcée", 160.0, 170.0, 1920], ["LGV", 300.0, 330.0, 1975]]
const PONT := 700.0
const TUNNEL := 1100.0
const PAS := 12.0
var jeu: Node3D
var li: Node3D
var pa: Node
var terr: PackedByteArray
var grille := AStarGrid2D.new()
var pret := false
var quais := {}
var occ := {}              # "gare:quai" -> train
var sens := {}             # voie -> [sens, nombre de trains]
var objets := {}           # gare ou voie -> noeud
var traverses: MultiMesh
var trav_ou := Vector3(1e9, 0, 0)
var verrou := Mutex.new()

func charger() -> void:
	ouv = load("res://ouvrages.gd").new()
	ouv.rail = self
	var im := Image.new()
	im.load_png_from_buffer(FileAccess.get_file_as_bytes("res://donnees/terrain.bin"))
	im.convert(Image.FORMAT_LA8)
	terr = im.get_data()
	im = Image.new()
	im.load_png_from_buffer(FileAccess.get_file_as_bytes("res://donnees/cout.bin"))
	im.convert(Image.FORMAT_L8)
	var c := im.get_data()
	grille.region = Rect2i(0, 0, CW, CH)
	grille.cell_size = Vector2(1, 1)
	grille.diagonal_mode = AStarGrid2D.DIAGONAL_MODE_ALWAYS
	grille.default_estimate_heuristic = AStarGrid2D.HEURISTIC_OCTILE
	grille.default_compute_heuristic = AStarGrid2D.HEURISTIC_OCTILE
	grille.update()
	for j in CH:
		for i in CW: grille.set_point_weight_scale(Vector2i(i, j), c[j * CW + i] * 0.25 if c[j * CW + i] < 238 else 400.0)
	pret = true

## --- terrain ---
func _h(i: int, j: int) -> float:
	var k := (clampi(j, 0, TH - 1) * TV + clampi(i, 0, TV - 1)) * 2
	return ((terr[k] * 256 + terr[k + 1]) >> 2) * 0.125 - 16.0
func haut(x: float, z: float) -> float:
	var u := x / 8.0; var v := z / 8.0
	var i := floori(u); var j := floori(v)
	u -= i; v -= j
	return lerpf(lerpf(_h(i, j), _h(i + 1, j), u), lerpf(_h(i, j + 1), _h(i + 1, j + 1), u), v)
func drap(x: float, z: float) -> int:
	return terr[(clampi(roundi(z / 8.0), 0, TH - 1) * TV + clampi(roundi(x / 8.0), 0, TV - 1)) * 2 + 1] & 3
func bloquer(x: float, z: float) -> void:
	var k := (clampi(roundi(z / 8.0), 0, TH - 1) * TV + clampi(roundi(x / 8.0), 0, TV - 1)) * 2 + 1
	terr[k] = terr[k] | 1
	grille.set_point_weight_scale(Vector2i(clampi(int(x / 24.0), 0, CW - 1), clampi(int(z / 24.0), 0, CH - 1)), 400.0)
func _occuper(g: Dictionary) -> void:
	# le terrain d'une gare n'est plus libre
	for r in ga.rects(g):
		var u: float = r[0]
		while u <= r[1]:
			var v: float = r[2]
			while v <= r[3]:
				var p: Vector2 = ga.lieu(g, u, v)
				bloquer(p.x, p.y)
				v += 4.0
			u += 4.0
		var v2: float = r[2] + 6.0
		while v2 < r[3] + 8.0:
			var a: Vector2 = ga.lieu(g, r[0], minf(v2, r[3] - 4.0)); var b: Vector2 = ga.lieu(g, r[1], minf(v2, r[3] - 4.0))
			jeu.monde.degager(PackedVector3Array([Vector3(a.x, 0, a.y), Vector3(b.x, 0, b.y)]), 9.0)
			v2 += 13.0

## --- gares ---
var ga := preload("res://gares.gd").new()
func lo(g: Dictionary) -> float: return float(g.get("lq", LONG))
func axe(g: Dictionary) -> Vector2: return Vector2(cos(g.ang), sin(g.ang))
func voie_v(g: Dictionary, k: int) -> float: return quais[int(g.n)].v[k]
func demi(g: Dictionary) -> float: return quais[int(g.n)].demi
## chaque voie qui arrive en gare a sa propre entree, cote a cote : elles ne s'empilent plus en un seul point
const ENTREES := [0.0, 5.2, -5.2, 10.4, -10.4, 15.6, -15.6, 20.8]
func entree(k: int) -> float: return ENTREES[clampi(k, 0, ENTREES.size() - 1)]
func bout(g: Dictionary, cote: int, dist := 0.0, ent := 0) -> Vector3:
	if dist == 0.0: dist = lo(g) / 2.0 + go(g)
	var d := axe(g); var w: float = entree(ent) + float(g.get("ev", 0.0))
	return Vector3(g.x + d.x * cote * dist - d.y * w, g.y, g.z + d.y * cote * dist + d.x * w)
func entrees_prises(g: Dictionary, cote: int) -> Dictionary:
	var o := {}
	# le cote ferme d'un terminus : aucune voie n'y entre
	if cote > 0 and g.get("cul", false):
		for k in ENTREES.size(): o[k] = true
		return o
	if not g.has("id"): return o
	for v in pa.g.voies:
		if int(v.a) == int(g.id) and int(v.ca) == cote: o[int(v.get("ea", 0))] = true
		if int(v.b) == int(g.id) and int(v.cb) == cote: o[int(v.get("eb", 0))] = true
	return o
## --- l'avant-gare ---
## la longueur des aiguillages : plus la gare est large, plus il en faut ; les vieilles gares gardent la leur
func go(g: Dictionary) -> float: return float(g.get("go", GORGE))
const PENTE_A := 0.21      # une voie s'ecarte d'un metre pour cinq : une vraie aiguille, pas un coude
const RAYON_A := 85.0
func go_pour(g: Dictionary) -> float:
	if g.get("sous", false): return GORGE
	var n := int(g.n)
	var d := demi(g) + 5.2 * mini(n - 1, 2) if n > 1 else 0.0
	return snappedf(clampf(d / PENTE_A + PENTE_A * RAYON_A + 26.0, 64.0, 176.0), 1.0)
## l'ecart atteint x metres apres l'aiguille : courbe, biais tout droit, contre-courbe
static func _biais(dv: float, x: float, m: float, ra: float) -> float:
	if x <= 0.0: return 0.0
	var x1 := m * ra
	if dv <= m * m * ra:
		var t := 2.0 * sqrt(dv * ra)
		if x >= t: return dv
		return x * x / (2.0 * ra) if x < t * 0.5 else dv - (t - x) * (t - x) / (2.0 * ra)
	var t := dv / m + x1
	if x >= t: return dv
	if x < x1: return x * x / (2.0 * ra)
	if x > t - x1: return dv - (t - x) * (t - x) / (2.0 * ra)
	return m * m * ra * 0.5 + m * (x - x1)
## ou arrive chaque voie de la ligne, en travers de la gare : une ligne double entre avec ses deux voies
func bouches(g: Dictionary, c: int, sauf := -1) -> Array:
	var o := []
	if not g.has("id"): return o
	for v in pa.g.voies:
		if int(v.id) == sauf: continue
		for z in [["a", "ca", "ea", true], ["b", "cb", "eb", false]]:
			if int(v[z[0]]) != int(g.id) or int(v[z[1]]) != c: continue
			var w: float = entree(int(v.get(z[2], 0))) + float(g.get("ev", 0.0))
			for k in 3:
				var d := decale(v, z[3], k)
				if k == 0 or d != 0.0: o.append(w + d)
	return o
## l'ecart de la voie k a ce bout de la ligne, dans le repere de la gare ; 0 : elle s'est deja rejointe avant
func decale(v: Dictionary, debut: bool, k: int) -> float:
	if k == 0: return 0.0
	for q in v.get("plus", []):
		if k >= int(q.n) or not q.get("ga" if debut else "gb", false): continue
		return ENTRAXE * float(q.c) * (1.0 if k == 1 else -1.0) * float(v.ca if debut else -int(v.cb))
	return 0.0
func pleine(g: Dictionary, cote: int) -> bool: return entrees_prises(g, cote).size() >= mini(ENTREES.size(), int(g.n))
func nom_cote(g: Dictionary, c: int) -> String:
	var d := axe(g) * c
	return ("Est" if d.x > 0.0 else "Ouest") if absf(d.x) > absf(d.y) else ("Sud" if d.y > 0.0 else "Nord")
## le terrain des aiguillages : large comme les quais au depart, etroit comme la ligne a l'arrivee
func eventail(g: Dictionary, c: int) -> Array:
	if g.get("sous", false) or not g.has("id") or c > 0 and g.get("cul", false): return []
	var B := bouches(g, c)
	if B.is_empty(): return []
	var o := []
	for i in 21:
		var q := Vector2(1e9, -1e9)
		for w in B: for k in int(g.n):
			var v := _en_travers(g, k, w, i / 20.0)
			q.x = minf(q.x, v - 4.7); q.y = maxf(q.y, v + 4.7)
		o.append(q)
	return o
func eventail_a(o: Array, t: float) -> Vector2:
	var i := clampi(int(t * 20.0), 0, 19)
	return (o[i] as Vector2).lerp(o[i + 1], clampf(t * 20.0 - i, 0.0, 1.0))
## l'herbe s'ouvre au-dessus des aiguillages : plus jamais de rails enterres devant les quais
func _ouvrir_gare(g: Dictionary) -> void:
	var L := []
	for c: int in [-1, 1]:
		var o := eventail(g, c)
		if o.is_empty(): continue
		var nb := ceili(go(g) / 5.0)
		for i in nb + 1:
			var t := float(i) / nb; var u := (lo(g) / 2.0 + 2.0 + (go(g) - 2.0) * t) * c; var q := eventail_a(o, t)
			var v := q.x + 4.3
			while v < q.y - 4.3 or v == q.x + 4.3:
				var w := minf(v + 4.0, maxf(q.y - 4.3, v + 0.1))
				var m: Vector2 = ga.lieu(g, u, (v + w) * 0.5); var h := haut(m.x, m.y)
				if h > g.y - 0.7 and not (_sur_rue(m.x, m.y) and absf(h - g.y) < 1.6):
					var a: Vector2 = ga.lieu(g, u, v); var b: Vector2 = ga.lieu(g, u, w)
					L.append(Vector4(a.x, a.y, b.x, b.y))
				v += 4.0
	jeu.monde.couper("h%d" % int(g.id), L)
func toutes_gorges(g: Dictionary, cote: int, ent: int) -> Array:
	var o := []
	if g.is_empty(): return o
	for k in int(g.n): o.append_array(Array(_gorge(g, k, cote, ent)))
	return o
## l'entree libre la mieux placee pour aller vers ce point ; -1 si ce cote de la gare est plein
func entree_libre(g: Dictionary, cote: int, vers: Vector2) -> int:
	var pris := entrees_prises(g, cote)
	var d := axe(g)
	var s: float = (vers.x - g.x) * -d.y + (vers.y - g.z) * d.x - float(g.get("ev", 0.0))
	var b := -1; var bd := 1e9
	var B := bouches(g, cote)
	for k in mini(ENTREES.size(), int(g.n)):
		if pris.has(k) or B.any(func(w): return absf(w - entree(k) - float(g.get("ev", 0.0))) < 4.6): continue
		var n := absf(entree(k) - signf(s) * 5.2)
		if pris.is_empty(): n = absf(entree(k))
		if n < bd: bd = n; b = k
	return b

## note d'un emplacement : 1e9 si la place est prise, sinon plus petit = plus plat
func _note(x: float, z: float, a: float, dm: float) -> Array:
	var d := Vector2(cos(a), sin(a)); var c := Vector2(-d.y, d.x)
	var lo := 1e9; var hi := -1e9
	for u in range(-64, 65, 8):
		var v := -dm - 8.0
		while v <= dm + 38.0:
			var px := x + d.x * u + c.x * v; var pz := z + d.y * u + c.y * v
			if px < 100 or pz < 100 or px > Carte.W - 100.0 or pz > Carte.H - 100.0 or drap(px, pz): return [1e9, 0.0]
			var h := haut(px, pz)
			lo = minf(lo, h); hi = maxf(hi, h)
			v += 7.0
	if lo < 0.8 or hi - lo > 9.0: return [1e9, 0.0]
	var n := (hi - lo) * 6.0
	# au moins un cote doit pouvoir sortir
	var libres := 0
	for s: int in [-1, 1]:
		var ok := true
		for u in range(72, 176, 8): if drap(x + d.x * u * s, z + d.y * u * s) & 1: ok = false
		if ok: libres += 1
	if libres == 0: return [1e9, 0.0]
	return [n + (12.0 if libres == 1 else 0.0), hi]

## ni route, ni pont de route au-dessus des quais : la grille du terrain ne voit pas les ponts, on regarde donc les vraies rues
func _sans_route(g: Dictionary) -> bool:
	if not li.re.pret: return true
	var d := axe(g); var c := Vector2(-d.y, d.x); var dm := demi(g)
	for u in range(-66, 67, 11):
		var v := -dm - 6.0
		while v <= dm + 34.0:
			if li.re.accrocher(g.x + d.x * u + c.x * v, g.z + d.y * u + c.y * v, 11.0).size(): return false
			v += 11.0
	return true
func _tri_gares(L: Array) -> Array:
	L.sort_custom(func(u, v): return u[0] < v[0])
	var O := []
	for q in L:
		if _sans_route(q[1]): O.append(q[1])
		if O.size() == 5: break
	return O

func _gare(x: float, z: float, a: float, y: float, n: int) -> Dictionary:
	var g := {"n": n}
	return {"go": go_pour(g), "x": snappedf(x, 0.1), "z": snappedf(z, 0.1), "y": snappedf(y + 0.35, 0.05), "ang": snappedf(a, 0.0001), "n": n, "style": 2 if pa.an() >= 1950 else 1, "pax": 0.0, "servi": false, "niv": 0, "gare": true}

## places possibles au bord de la ville t, quais tournes vers o, de la meilleure a la moins bonne
func chercher_gares(t: Dictionary, o: Dictionary, n: int) -> Array:
	var by := atan2(o.z - t.z, o.x - t.x)
	var L := []
	var dm: float = quais[n].demi
	var loin := Vector2(o.x - t.x, o.z - t.z).length()
	for rf: float in [0.35, 0.5, 0.65, 0.8, 0.95, 1.1, 1.3, 1.5, 1.8, 2.2]:
		if L.size() >= 6 and rf > 1.2: break
		# une grande ville garde son centre : la gare se pose en bordure
		if t.rang <= 1 and rf < 0.75: continue
		for dp: float in [0.0, 0.35, -0.35, 0.7, -0.7, 1.1, -1.1, 1.6, -1.6, 2.3, -2.3, 3.14]:
			var x: float = t.x + cos(by + dp) * t.Rs * rf; var z: float = t.z + sin(by + dp) * t.Rs * rf
			if drap(x, z): continue
			# jamais plus pres de l'autre ville que de la sienne
			var q2 := Vector2(o.x - x, o.z - z).length()
			if q2 < 0.55 * loin or q2 < o.Rs * 0.9: continue
			var best := {}; var bs := 1e8
			for da: float in [0.0, 0.26, -0.26, 0.52, -0.52, 0.8, -0.8, 1.2, -1.2, 1.57]:
				var a: float = atan2(o.z - z, o.x - x) + da
				# la facade regarde la ville
				var vx: float = t.x - x; var vz: float = t.z - z
				if -sin(a) * vx + cos(a) * vz < 0: a += PI
				var q := _note(x, z, a, dm)
				if q[0] > 1e8: continue
				var s: float = q[0] + rf * 55.0 + absf(da) * 14.0 + absf(dp) * 6.0
				if s < bs: bs = s; best = _gare(x, z, a, q[1], n)
			if best.size(): L.append([bs, best])
	var bonnes := _tri_gares(L)
	if bonnes.is_empty() and n > 2: return chercher_gares(t, o, 2)
	if bonnes.is_empty():
		L = []
		# ville serree entre mer et collines : on cherche tout autour, pas a pas
		var rf := 0.7
		while rf < 3.6 and L.size() < 4:
			for k in 36:
				var dp := k * TAU / 36.0
				var x: float = t.x + cos(dp) * t.Rs * rf; var z: float = t.z + sin(dp) * t.Rs * rf
				if drap(x, z): continue
				var q2 := Vector2(o.x - x, o.z - z).length()
				if q2 < 0.3 * loin or q2 < o.Rs * 0.9: continue
				var best := {}; var bs := 1e8
				for h in 24:
					var a := h * TAU / 24.0
					if -sin(a) * (t.x - x) + cos(a) * (t.z - z) < 0: continue
					var q := _note(x, z, a, dm)
					if q[0] < bs: bs = q[0]; best = _gare(x, z, a, q[1], n)
				if best.size() and _sans_route(best): L.append([bs + rf * 55.0, best])
			rf += 0.1
		bonnes = _tri_gares(L)
	if bonnes.is_empty():
		# aucun terrain libre : la gare s'installe le long d'une rue, les maisons sont rachetees
		var C := []
		for rf: float in [0.9, 0.65, 1.15, 0.45]:
			for dp: float in [0.0, 0.6, -0.6, 1.3, -1.3, 2.2, -2.2, 3.1]:
				var q: Dictionary = ga.plan(t.x + cos(by + dp) * t.Rs * rf, t.z + sin(by + dp) * t.Rs * rf, {"n": n})
				if q.has("g"): C.append([q.maisons.size() + absf(dp) * 3.0, q.g])
			if C.size() >= 3: break
		C.sort_custom(func(u, v): return u[0] < v[0])
		bonnes = C.slice(0, 4).map(func(u): return u[1])
	return bonnes

## pres d'une industrie, tournee vers son client
func gares_pres(i: Dictionary, o: Dictionary) -> Array:
	var LL := []
	var by := atan2(o.z - i.z, o.x - i.x)
	for rr: float in [100.0, 125.0, 150.0, 180.0, 210.0]:
		for dp: float in [0.0, 0.4, -0.4, 0.8, -0.8, 1.3, -1.3, 1.8, -1.8, 2.4, -2.4, 3.1]:
			var best := {}; var bs := 1e8
			for da: float in [0.0, 0.3, -0.3, 0.7, -0.7, 1.2, -1.2, 1.57]:
				var x: float = i.x + cos(by + dp) * rr; var z: float = i.z + sin(by + dp) * rr
				var a: float = by + da
				if -sin(a) * (i.x - x) + cos(a) * (i.z - z) < 0: a += PI
				var q := _note(x, z, a, quais[2].demi)
				var s: float = q[0] + rr * 0.1 + absf(da) * 14.0 + absf(dp) * 8.0
				if s < bs: bs = s; best = _gare(x, z, a, q[1], 2)
			if best.size(): LL.append([bs, best])
	return _tri_gares(LL)

## a la main : la meilleure orientation la ou le doigt a touche
func gare_ici(x: float, z: float, n: int) -> Dictionary:
	var t: int = li.ville_en(x, z, 1e9)
	var v: Dictionary = li.villes[t]
	var L := []
	for r: float in [0.0, 14.0, 28.0]:
		for q in (1 if r == 0.0 else 8):
			var px := x + cos(q * PI / 4) * r; var pz := z + sin(q * PI / 4) * r
			for k in 24:
				var a := k * TAU / 24.0
				if -sin(a) * (v.x - px) + cos(a) * (v.z - pz) < 0: continue
				var o := _note(px, pz, a, quais[n].demi)
				if o[0] + r < 1e8: L.append([o[0] + r, _gare(px, pz, a, o[1], n)])
	var B := _tri_gares(L)
	return B[0] if B.size() else {}

func prix_gare(g: Dictionary) -> float: return ga.prix(g) + float(g.get("achats", {}).get("prix", 0.0))

func poser_gare(g: Dictionary) -> Dictionary:
	g.id = li.nouvel_id()
	g.nom = g.get("pour", li._nom(g.x, g.z).get_slice(" · ", 0))
	g.erase("pour")
	var pris := {}
	for a in pa.g.gares: pris[a.nom] = true
	var base: String = "Gare " + P.de(g.nom)
	if g.nom.begins_with("Mine") or g.nom.begins_with("Forêt") or g.nom.begins_with("Scierie") or g.nom.begins_with("Centrale") or g.nom.begins_with("Raffinerie") or g.nom.begins_with("Ferme"): base = "Gare, " + g.nom
	g.nom = base
	var k := 2
	while pris.has(g.nom):
		g.nom = "%s %d" % [base, k]
		k += 1
	g.mod = ga.modele(g)
	if not g.has("go"): g.go = go_pour(g)
	g.an = pa.an()
	pa.payer(prix_gare(g), "build")
	ga.inscrire(g)
	pa.g.gares.append(g)
	rases_maj()
	ga.fermer_rues()
	_occuper(g)
	_dessiner_gare(g)
	chantier(g)
	li.rou.acces(g)
	change += 1
	li.ver += 1
	return g

## --- trace d'une voie ---
func _cote(g: Dictionary, o: Dictionary) -> Array:
	# de preference le cote qui regarde l'arrivee, s'il est libre
	var d := axe(g)
	var s := 1 if d.x * (o.x - g.x) + d.y * (o.z - g.z) > 0 else -1
	var L := []
	for c: int in [s, -s]:
		var ok := true
		if not g.get("sous", false):
			for u in range(int(lo(g) / 2.0) + 20, int(lo(g) / 2.0 + go(g)) + 46, 8): if _dur(g.x + d.x * u * c, g.z + d.y * u * c): ok = false
		if not pleine(g, c): L.append([c, 0.0 if ok else 900.0])
	return L
## ce que vaut un trace : court d'abord, puis peu de tunnels, de ponts et de maisons perdues
func _valeur(p: Dictionary) -> float: return p.long + p.tunnel * 1.5 + p.pont * 0.6 + p.maisons.size() * 25.0
## au mieux, en sortant de ce cote : la distance, et le demi-tour s'il en faut un
func _au_mieux(A: Dictionary, ca: int, B: Dictionary, cb: int) -> float:
	var a := bout(A, ca); var b := bout(B, cb); var d := Vector2(b.x - a.x, b.z - a.z)
	return d.length() + absf((axe(A) * ca).angle_to(d)) * 75.0 + absf((axe(B) * cb).angle_to(-d)) * 75.0

func _pourquoi(p: Dictionary) -> int: return 0 if p.ok else 1

var larges := []
var cote_a := 0; var cote_b := 0      # le cote choisi par le joueur a chaque bout ; 0 : le jeu choisit
func tracer(A: Dictionary, B: Dictionary, type := 0) -> Dictionary:
	var meilleur := {"ok": false, "pourquoi": "Aucun tracé possible entre ces gares"}
	for g in [A, B]:
		if pleine(g, 1) and pleine(g, -1):
			return {"ok": false, "pourquoi": "%s est pleine : ajoute-lui des voies à quai" % g.nom}
	for q in [[A, cote_a], [B, cote_b]]:
		if q[1] != 0 and pleine(q[0], q[1]): return {"ok": false, "pourquoi": "Le côté %s de %s est complet" % [nom_cote(q[0], q[1]).to_lower(), q[0].get("nom", "la gare")]}
	# tous les couples de cotes, le plus logique d'abord ; on s'arrete des qu'aucun autre ne peut faire mieux
	var K := []
	for x in ([[cote_a, 0.0]] if cote_a else _cote(A, B)): for z in ([[cote_b, 0.0]] if cote_b else _cote(B, A)): K.append([_au_mieux(A, x[0], B, z[0]) + x[1] + z[1], x[0], z[0]])
	K.sort_custom(func(x, z): return x[0] < z[0])
	var bv := 1e18
	for k in K:
		if meilleur.ok and bv < k[0] * 1.25: break
		for un in 1:
			var ca: int = k[1]; var cb: int = k[2]
			larges = []
			var p := _tracer(A, ca, B, cb, type)
			# un monument sur le passage : on le contourne de loin, deux fois s'il le faut
			for tour in 2:
				if p.ok or not p.has("murs"): break
				larges.append_array(p.murs)
				p = _tracer(A, ca, B, cb, type)
			larges = []
			if p.ok and _valeur(p) < bv: meilleur = p; bv = _valeur(p)
			elif not meilleur.ok and meilleur.pourquoi.begins_with("Aucun tracé"): meilleur.pourquoi = p.pourquoi
	return meilleur

## sort de la gare tout droit, puis tourne jusqu'a regarder l'arrivee
## un obstacle que l'on ne rachete pas : monument, usine, gare. Une maison, si
## un vrai mur : ni une maison que l'on rachete, ni le bord flou de sa case, ni une maison deja partie
func _dur(x: float, z: float) -> bool: return drap(x, z) & 1 and jeu.monde.maison_en(x, z, 7.5).is_empty() and not jeu.monde.est_rase(x, z)
func _arc(p: Vector2, h: Vector2, b: Vector2, libre := false) -> PackedVector2Array:
	var best := PackedVector2Array()
	for r: float in [170.0, 120.0, 85.0, 60.0]:
		for s: float in [-1.0, 1.0]:
			var c := p; var u := h; var tot := 0.0
			var o := PackedVector2Array()
			var ok := true
			while o.size() < 150:
				if o.size() >= 2 and u.dot((b - c).normalized()) > 0.94: break
				if o.size():
					u = u.rotated(PAS / r * s)
					tot += PAS / r
				if tot > 4.2: ok = false; break
				c += u * PAS
				var n := Vector2(-u.y, u.x) * 5.0
				if not libre and (_dur(c.x, c.y) or _dur(c.x + n.x, c.y + n.y) or _dur(c.x - n.x, c.y - n.y)): ok = false; break
				o.append(c)
			if ok and o.size() < 150 and (best.is_empty() or o.size() < best.size()): best = o
		if best.size(): break
	if best.is_empty() and not libre: return _arc(p, h, b, true)
	return best

## le trace ne traverse pas les deux gares, meme pas encore posees
func _alourdir(g: Dictionary, L: Array) -> void:
	var d := axe(g); var c := Vector2(-d.y, d.x); var dm := demi(g)
	var vu := {}
	var dl := int(lo(g) / 2.0) + 4
	for u in range(-dl - int(go(g)) - 6, dl + int(go(g)) + 7, 8):
		var w := -14.0 if absi(u) > dl else -dm - 14.0
		while w <= (14.0 if absi(u) > dl else dm + 44.0):
			var q := Vector2i(clampi(int((g.x + d.x * u + c.x * w) / 24.0), 0, CW - 1), clampi(int((g.z + d.y * u + c.y * w) / 24.0), 0, CH - 1))
			w += 8.0
			if vu.has(q): continue
			vu[q] = true
			L.append([q, grille.get_point_weight_scale(q)])
			grille.set_point_weight_scale(q, 400.0)

## courbe souple comme une regle d'acier, du plus grossier au plus fin, sans entrer dans une maison
func _assouplir(L: PackedVector2Array, debut: int, tendu := false) -> PackedVector2Array:
	const PS := [96.0, 48.0, 24.0, 12.0]
	for e in range(debut, 4):
		L = _regulier(L, PS[e])
		var pin := 4 if e == 3 else 2
		var n := L.size()
		# une ligne a grande vitesse se tend comme un fil : de longues courbes tres larges
		for it in (160 if tendu and e < 2 else 60):
			var te := 0.5 if e == debut and it < (70 if tendu else 15) else 0.0
			var N := L.duplicate()
			for i in range(pin, n - pin):
				var m := (L[i - 1] + L[i + 1]) * 0.5
				var q := ((L[i - 1] + L[i + 1]) * 4.0 - L[i - 2] - L[i + 2]) / 6.0
				q = L[i] * 0.4 + q.lerp(m, te) * 0.6
				var o := drap(q.x, q.y) & 1
				var k: float = 12.0 / PS[e]
				while k < 1.0 and not o:
					var x := q.lerp(L[i - 1], k); var y := q.lerp(L[i + 1], k)
					o |= (drap(x.x, x.y) | drap(y.x, y.y)) & 1
					k += 12.0 / PS[e]
				if not o or drap(L[i].x, L[i].y) & 1: N[i] = q
			L = N
	return L

## ce point tombe-t-il sur les quais ou le batiment de cette gare ?
func _sur_gare(g: Dictionary, p: Vector2) -> bool:
	var d := axe(g)
	var q := p - Vector2(g.x, g.z)
	var u := q.dot(d); var v := q.dot(Vector2(-d.y, d.x))
	return absf(u) < lo(g) / 2.0 + 2.0 and v > -demi(g) - 8.0 and v < (demi(g) + 8.0 if g.get("sous", false) else demi(g) + 36.0)

func _sur(A: Dictionary, B: Dictionary, L: PackedVector2Array) -> bool:
	for g in [A, B]:
		for i in range(1, L.size() - 1): if _sur_gare(g, L[i]): return true
	return false
func _rayon(L: PackedVector2Array) -> float:
	var r := 1e9
	for i in range(2, L.size() - 2):
		var t := absf((L[i] - L[i - 2]).angle_to(L[i + 2] - L[i]))
		if t > 0.01: r = minf(r, L[i].distance_to(L[i - 2]) / t)
	return r

## le virage le plus serre, sortie de gare comprise : la voie arrive des quais tout droit
func _rayon_gare(L: PackedVector2Array, ha: Vector2, hb: Vector2) -> float:
	var o := PackedVector2Array([L[0] - ha * PAS * 2.0, L[0] - ha * PAS])
	o.append_array(L)
	o.append(L[-1] - hb * PAS); o.append(L[-1] - hb * PAS * 2.0)
	return _rayon(o)
## combien de points tombent sur un monument ou une gare : les maisons, elles, se rachetent
func _durs(L: PackedVector2Array) -> int:
	var n := 0
	for i in range(1, L.size() - 1): if _dur(L[i].x, L[i].y): n += 1
	return n
func _relacher(L: PackedVector2Array, i0: int, i1: int, fois: int) -> PackedVector2Array:
	for it in fois:
		var N := L.duplicate()
		for i in range(i0, i1):
			var q := ((L[i - 1] + L[i + 1]) * 4.0 - L[i - 2] - L[i + 2]) / 6.0
			q = L[i].lerp(q, 0.6)
			if not drap(q.x, q.y) & 1 or drap(L[i].x, L[i].y) & 1: N[i] = q
		L = N
	return L

## la voie sort de la gare tout droit, puis prend sa courbe : jamais d'angle au bout des quais
func _sortie(L: PackedVector2Array, ha: Vector2, hb: Vector2) -> PackedVector2Array:
	var n := L.size()
	if n < 16: return L
	for i in range(1, 3):
		L[i] = L[0] + ha * PAS * i
		L[n - 1 - i] = L[n - 1] + hb * PAS * i
	var k := mini(32, n / 2)
	L = _relacher(L, 3, k, 420)
	return _relacher(L, n - k, n - 3, 420)

## une ligne a grande vitesse rachete les maisons qui la genent : ses courbes s'ouvrent jusqu'a ce qu'un monument l'arrete
func _elargir(L: PackedVector2Array, but := 420.0) -> PackedVector2Array:
	var n := L.size()
	if n < 40: return L
	for tour in 14:
		var pire := but; var k := -1
		for i in range(8, n - 8):
			var t := absf((L[i] - L[i - 4]).angle_to(L[i + 4] - L[i]))
			if t < 0.02: continue
			var r := L[i].distance_to(L[i - 4]) / t
			if r < pire: pire = r; k = i
		if k < 0: break
		# plus la fenetre est longue, plus la courbe s'ouvre
		var de := 26 + tour * 4
		var i0 := maxi(4, k - de); var i1 := mini(n - 4, k + de)
		if i1 - i0 < 12: break
		var N := L.duplicate()
		var a := L[i0]; var b := L[i1]; var ta := (L[i0] - L[i0 - 2]).normalized(); var tb := (L[i1 + 2] - L[i1]).normalized() if i1 + 2 < n else (L[i1] - L[i1 - 2]).normalized()
		var d := a.distance_to(b)
		var bon := true
		for i in range(i0 + 1, i1):
			var u := float(i - i0) / (i1 - i0)
			N[i] = a.bezier_interpolate(a + ta * d * 0.38, b - tb * d * 0.38, b, u)
			if _dur(N[i].x, N[i].y): bon = false; break
		if not bon: continue
		N = _regulier(N)
		if N.size() < 40 or _rayon(N) < _rayon(L) * 0.98: continue
		L = N; n = L.size()
	return L

## un coin reste quand une maison retient la courbe : les points voisins s'ecartent alors pour l'arrondir
func _arrondir(L: PackedVector2Array, mini_r := 90.0) -> PackedVector2Array:
	var n := L.size()
	for tour in 5:
		var pire := mini_r; var k := -1
		for i in range(3, n - 3):
			var t := absf((L[i] - L[i - 2]).angle_to(L[i + 2] - L[i]))
			if t < 0.02: continue
			var r := L[i].distance_to(L[i - 2]) / t
			if r < pire: pire = r; k = i
		if k < 0: break
		var i0 := maxi(2, k - 14); var i1 := mini(n - 2, k + 15)
		L = _relacher(L, i0, i1, 160)
	return L

var etapes := []            # Vector2 : par ou le joueur veut faire passer la voie
func _tracer(A: Dictionary, ca: int, B: Dictionary, cb: int, type: int) -> Dictionary:
	var ea := entree_libre(A, ca, Vector2(B.x, B.z)); var eb := entree_libre(B, cb, Vector2(A.x, A.z))
	if ea < 0 or eb < 0: return {"ok": false, "pourquoi": "Plus d’entrée libre de ce côté de la gare"}
	var a0 := bout(A, ca, 0.0, ea); var b0 := bout(B, cb, 0.0, eb)
	var U := _arc(Vector2(a0.x, a0.z), axe(A) * ca, Vector2(b0.x, b0.z), A.get("sous", false))
	var V := _arc(Vector2(b0.x, b0.z), axe(B) * cb, Vector2(a0.x, a0.z), B.get("sous", false))
	if U.is_empty() or V.is_empty(): return {"ok": false, "pourquoi": "Pas de place pour sortir de la gare"}
	verrou.lock()
	var P0 := []
	# sous une ville, les maisons ne comptent pas : la voie remonte plus loin
	for q in [[A, a0], [B, b0]]:
		if not q[0].get("sous", false): continue
		var ci := Vector2i(int(q[1].x / 24.0), int(q[1].z / 24.0))
		for i in range(-14, 15): for j in range(-14, 15):
			var z := ci + Vector2i(i, j)
			if Vector2(i, j).length() > 14.0 or not grille.is_in_boundsv(z): continue
			P0.append([z, grille.get_point_weight_scale(z)]); grille.set_point_weight_scale(z, 1.6)
	_alourdir(A, P0); _alourdir(B, P0)
	_ranger_rails()
	for c in larges:
		for i in range(-2, 3): for j in range(-2, 3):
			var z := Vector2i(c.x + i, c.y + j)
			if not grille.is_in_boundsv(z): continue
			P0.append([z, grille.get_point_weight_scale(z)]); grille.set_point_weight_scale(z, 400.0)
	# longer une voie deja posee coute cher, la traverser presque rien : le trace part de son cote
	for q in rails_c:
		P0.append([q, grille.get_point_weight_scale(q)])
		grille.set_point_weight_scale(q, minf(400.0, grille.get_point_weight_scale(q) + 7.0))
	# le trace passe par les points que le joueur a touches
	var ids: Array[Vector2i] = []
	var jal := [U[-1]] + etapes + [V[-1]]
	for k in jal.size() - 1:
		var s := grille.get_id_path(Vector2i(int(jal[k].x / 24.0), int(jal[k].y / 24.0)).clamp(Vector2i(3, 3), Vector2i(CW - 4, CH - 4)), Vector2i(int(jal[k + 1].x / 24.0), int(jal[k + 1].y / 24.0)).clamp(Vector2i(3, 3), Vector2i(CW - 4, CH - 4)))
		if s.is_empty(): ids.clear(); break
		ids.append_array(s if k == 0 else s.slice(1))
	P0.reverse()
	for q in P0: grille.set_point_weight_scale(q[0], q[1])
	verrou.unlock()
	if ids.is_empty(): return {"ok": false, "pourquoi": "Aucun passage trouvé entre ces gares"}
	var L := PackedVector2Array([Vector2(a0.x, a0.z)])
	L.append_array(U)
	for k in range(3, ids.size() - 3): L.append(Vector2(ids[k].x * 24.0 + 12.0, ids[k].y * 24.0 + 12.0))
	V.reverse()
	L.append_array(V)
	L.append(Vector2(b0.x, b0.z))
	var ha := axe(A) * ca; var hb := axe(B) * cb
	var brut := L
	L = _assouplir(brut, 0)
	var mur := 0
	for i in range(1, L.size() - 1): mur += drap(L[i].x, L[i].y) & 1
	if mur > 1 or _rayon(L) < 40.0:
		var L2 := _assouplir(brut, 1)
		var mur2 := 0
		for i in range(1, L2.size() - 1): mur2 += drap(L2[i].x, L2[i].y) & 1
		if mur2 < mur or mur2 == mur and _rayon(L2) > _rayon(L): L = L2
	if type == 2:
		var L3 := _assouplir(brut, 0, true)
		var mur3 := 0; var mur0 := 0
		for i in range(1, L3.size() - 1): mur3 += drap(L3[i].x, L3[i].y) & 1
		for i in range(1, L.size() - 1): mur0 += drap(L[i].x, L[i].y) & 1
		if mur3 <= maxi(1, mur0) and _rayon(L3) > _rayon(L) * 0.8 and not _sur(A, B, L3): L = L3
	if L.size() >= 12:
		var L4 := _arrondir(_sortie(L.duplicate(), axe(A) * ca, axe(B) * cb))
		if _durs(L4) <= maxi(1, _durs(L)) and _rayon_gare(L4, ha, hb) > 25.0 and (_sur(A, B, L) or not _sur(A, B, L4)): L = L4
	var L5 := _ecarter(L)
	if _durs(L5) <= maxi(1, _durs(L)) and _rayon_gare(L5, ha, hb) > minf(30.0, _rayon_gare(L, ha, hb)): L = L5
	if type == 2 or _rayon_gare(L, ha, hb) < 45.0:      # un virage serre s'elargit, quel que soit le train
		var L6 := _elargir(L)
		if _durs(L6) <= maxi(1, _durs(L)) and _rayon_gare(L6, ha, hb) > _rayon_gare(L, ha, hb) and not _sur(A, B, L6): L = L6
	var n := L.size()
	if n < 12: return {"ok": false, "pourquoi": "Les deux gares sont trop proches"}
	if _sur(A, B, L): return {"ok": false, "pourquoi": "La voie repasserait par-dessus la gare"}
	# les passages a niveau disparaissent peu a peu : une voie neuve passe au-dessus des rues, toujours en grande vitesse
	pn_cout = 300.0 if type == 2 else 1.5 if pa.an() < 1960 else 22.0 if pa.an() < 1980 else 60.0
	var y := _profil(L, A.y, B.y)
	if y.is_empty(): return {"ok": false, "pourquoi": "Pente trop forte"}
	var o := PackedVector3Array()
	var prix := 0.0; var pont := 0.0; var tun := 0.0; var rm := 1e9
	var tab: Array = VOIES[type]
	for i in n:
		o.append(Vector3(L[i].x, y[i], L[i].y))
		if i == 0: continue
		var l := L[i].distance_to(L[i - 1])
		var e := y[i] - haut(L[i].x, L[i].y)
		prix += l * tab[2]
		if e > 5.0: prix += l * PONT; pont += l
		elif e < -COUVRE: prix += l * TUNNEL; tun += l
		elif e < -1.5: prix += l * TUNNEL * 0.3
	# les maisons ordinaires se rachetent ; un monument ou une gare, jamais
	var ma := maisons_sous(Array(_doux(o)).slice(2, -2))
	if ma[1]: return {"ok": false, "pourquoi": "Un monument ou une gare bloque le passage", "murs": ou_mur.duplicate()}
	# les aiguillages devant les quais : leurs maisons se rachetent aussi, un monument les refuse
	var G := toutes_gorges(A, ca, ea) + toutes_gorges(B, cb, eb)
	if not A.get("sous", false) or not B.get("sous", false):
		G = G.filter(func(q): return not (ga.dans(A, q.x, q.z, 14.0) or ga.dans(B, q.x, q.z, 14.0)))
		var mg := maisons_sous(G)
		if mg[1]: return {"ok": false, "pourquoi": "Un grand bâtiment touche les aiguillages de ce côté de la gare"}
		for z in mg[0]: if not ma[0].any(func(w): return w.id == z.id): ma[0].append(z)
	for z in ma[0]: prix += z.prix
	rm = _rayon_gare(L, ha, hb)
	if rm < 25.0: return {"ok": false, "pourquoi": "Le virage serait trop serré pour un train"}
	return {"ok": true, "pourquoi": "", "pts": o, "prix": roundf(prix / 100.0) * 100.0, "pont": pont, "tunnel": tun, "rayon": rm, "ca": ca, "cb": cb, "ea": ea, "eb": eb, "type": type, "long": n * PAS, "croise": _croisements(o), "maisons": ma[0]}

## --- les voies deja posees : le trace les connait ---
var change := 0            # monte a chaque voie posee, refaite ou retiree
var rails_l := {}          # case de 12 m -> [[x, y, z, dx, dz, voie]]
var rails_c := {}          # case de 24 m du chercheur de chemin
func _ranger_rails() -> void:
	rails_l.clear(); rails_c.clear()
	for v in pa.g.voies:
		var M := [points(v)]
		for q in v.get("plus", []): for k in range(1, int(q.n)): M.append(trait_plus(v, q, k))
		for p: PackedVector3Array in M: for i in p.size() - 1:
			var d := Vector2(p[i + 1].x - p[i].x, p[i + 1].z - p[i].z)
			var l := d.length()
			if l < 0.1: continue
			d /= l
			for q in maxi(1, ceili(l / 4.0)):
				var c := p[i].lerp(p[i + 1], q * 4.0 / l if q * 4.0 < l else 1.0)
				var k := Vector2i(floori(c.x / 12.0), floori(c.z / 12.0))
				if not rails_l.has(k): rails_l[k] = []
				rails_l[k].append([c.x, c.y, c.z, d.x, d.y, int(v.id)])
				rails_c[Vector2i(clampi(int(c.x / 24.0), 0, CW - 1), clampi(int(c.z / 24.0), 0, CH - 1))] = true
## la voie posee la plus proche de ce point : [distance, hauteur, x, z, dx, dz, voie]
func rail_pres(x: float, z: float, r: float) -> Array:
	var b := []; var bd := r
	var m := ceili(r / 12.0); var c := Vector2i(floori(x / 12.0), floori(z / 12.0))
	for i in range(-m, m + 1): for j in range(-m, m + 1):
		for q in rails_l.get(c + Vector2i(i, j), []):
			var e := Vector2(x - q[0], z - q[2]).length()
			if e < bd: bd = e; b = [e, q[1], q[0], q[2], q[3], q[4], q[5]]
	return b
## deux voies qui vont dans le meme sens gardent plus de cinq metres entre elles
func _ecarter(L: PackedVector2Array) -> PackedVector2Array:
	if rails_l.is_empty(): return L
	var n := L.size(); var touche := false
	L = L.duplicate()
	for tour in 4:
		for i in range(4, n - 4):
			# cote a cote en gare, puis assez loin pour que chaque voie ait sa tranchee et son tunnel
			var ec := lerpf(5.6, 8.6, clampf((mini(i, n - 1 - i) - 4) / 12.0, 0.0, 1.0))
			var q := rail_pres(L[i].x, L[i].y, ec - 0.2)
			if q.is_empty(): continue
			var d := (L[i + 1] - L[i - 1]).normalized()
			if absf(d.x * q[5] - d.y * q[4]) > 0.35: continue
			var u := Vector2(-q[5], q[4])
			var s := signf((L[i] - Vector2(q[2], q[3])).dot(u))
			if s == 0.0: s = 1.0
			L[i] = Vector2(q[2], q[3]) + d * (L[i] - Vector2(q[2], q[3])).dot(d) + u * s * ec
			touche = true
		if touche: L = _relacher(L, 4, n - 4, 3)
	return L
## ce que la voie rencontre : au-dessus, au-dessous ou a la meme hauteur
func _croisements(o: PackedVector3Array) -> Dictionary:
	var c := {"dessus": 0, "dessous": 0, "plat": 0}
	var vu := {}
	for i in range(3, o.size() - 3):
		var q := rail_pres(o[i].x, o[i].z, 7.0)
		if q.is_empty(): continue
		var d := Vector2(o[i + 1].x - o[i - 1].x, o[i + 1].z - o[i - 1].z).normalized()
		if absf(d.x * q[5] - d.y * q[4]) < 0.35 or i - int(vu.get(q[6], -99)) < 4: vu[q[6]] = i if vu.has(q[6]) else vu.get(q[6], -99); continue
		vu[q[6]] = i
		var e: float = o[i].y - q[1]
		c["dessus" if e > 4.0 else "dessous" if e < -4.0 else "plat"] += 1
	return c

func _regulier(L: PackedVector2Array, ecart := PAS) -> PackedVector2Array:
	# des points a ecart regulier
	var t := 0.0
	for i in range(1, L.size()): t += L[i].distance_to(L[i - 1])
	var n := maxi(2, roundi(t / ecart))
	var pas := t / n
	var o := PackedVector2Array([L[0]])
	var reste := pas
	for i in range(1, L.size()):
		var a := L[i - 1]
		var l := a.distance_to(L[i])
		var d := 0.0
		while l - d >= reste - 0.0001 and o.size() < n:
			d += reste
			o.append(a.lerp(L[i], d / l))
			reste = pas
		reste -= l - d
	if o.size() == n + 1: o[n] = L[-1]
	else: o.append(L[-1])
	return o

## hauteur des rails : programmation dynamique, 160 hauteurs possibles autour du sol
## profil en long ; en montagne, un second essai perce la colline au lieu de suivre sa pente
var pn_cout := 1.5
var autres := {}           # carre de 24 m -> hauteur d'une autoroute deja tracee
func _profil(L: PackedVector2Array, ya: float, yb: float) -> PackedFloat32Array:
	# d'abord une vraie pente de chemin de fer, quatre metres pour cent au plus ; plus raide seulement si la douce heurte une rue, une voie ou un mur
	var hd := [0]
	var doux := PackedFloat32Array()
	if pn_cout < 100.0:
		doux = _profil_sur(L, ya, yb, true, 1, hd)
		if doux.size() and hd[0] == 0: return doux
	var hr := [0]
	var o := _profil_sur(L, ya, yb, false, 2, hr)
	if o.is_empty(): o = _profil_sur(L, ya, yb, true, 2, hr)
	return doux if doux.size() and (o.is_empty() or hd[0] <= hr[0]) else o
## raide : combien de demi-metres la voie peut gagner a chaque pas ; heurts : le nombre d'endroits ou elle gene encore quelque chose
func _profil_sur(L: PackedVector2Array, ya: float, yb: float, percer: bool, raide := 2, heurts := [0]) -> PackedFloat32Array:
	const NB := 160
	const DEMI := 80
	const Q := 0.5
	var n := L.size()
	var murs := PackedByteArray()
	var sol := PackedFloat32Array(); var rue := PackedByteArray(); var c := PackedFloat32Array()
	# une rue deja en l'air sur son pont ne se coupe jamais a plat
	var haute := PackedFloat32Array(); haute.resize(n); haute.fill(-1e9)
	if li.re.pret:
		for i in range(3, n - 4):
			for q in li.re.croiser(L[i], L[i + 1]):
				if li.re.rang(q[0]) == 3 or q[1].y - haut(q[1].x, q[1].z) < 1.7: continue
				haute[i] = q[1].y; haute[i + 1] = q[1].y
	# hauteur de la voie que l'on croise ici, s'il y en a une
	var fer := PackedFloat32Array(); fer.resize(n); fer.fill(-1e9)
	for i in range(3, n - 3):
		var q := rail_pres(L[i].x, L[i].y, 9.0)
		if q.is_empty(): continue
		var u := (L[i + 1] - L[i - 1]).normalized()
		if absf(u.x * q[5] - u.y * q[4]) > 0.3: fer[i] = q[1]
	# une autre autoroute : dessus ou dessous, jamais dedans
	if autres.size():
		for i in range(3, n - 3):
			var ca := Vector2i(int(L[i].x / 24.0), int(L[i].y / 24.0))
			if autres.has(ca): fer[i] = autres[ca]
	for i in n:
		var d := (L[mini(n - 1, i + 1)] - L[maxi(0, i - 1)]).normalized()
		var h := -1e9; var r := 0
		for q in [Vector2.ZERO, Vector2(-d.y, d.x) * 2.6, Vector2(d.y, -d.x) * 2.6, d * 6.0]:
			h = maxf(h, haut(L[i].x + q.x, L[i].y + q.y))
			r |= drap(L[i].x + q.x, L[i].y + q.y) & 2
		sol.append(h); rue.append(r); c.append(h)
		# sous un monument, la voie passe en tunnel : elle ne s'arrete plus devant
		var cd := Vector2(-d.y, d.x) * 4.0
		murs.append(1 if i > 3 and i < n - 4 and (_dur(L[i].x, L[i].y) or _dur(L[i].x + cd.x, L[i].y + cd.y) or _dur(L[i].x - cd.x, L[i].y - cd.y)) else 0)
	# une autoroute ne coupe jamais une route a plat : la grille du terrain en rate, on prend les croisements exacts
	var auto_ := pn_cout > 100.0
	if auto_ and li.re.pret:
		for i in range(1, n - 2):
			if li.re.croiser(L[i], L[i + 1]).size():
				for k in range(maxi(0, i - 1), mini(n, i + 3)): rue[k] = 2
	for it in 40:
		var N := c.duplicate()
		for i in range(1, n - 1): N[i] = (c[i - 1] + c[i] * 2.0 + c[i + 1]) * 0.25
		c = N
	for i in n:
		c[i] = lerpf(ya, c[i], minf(1.0, i / 20.0)) if i < 20 else c[i]
	for i in 20:
		if n - 1 - i >= 0: c[n - 1 - i] = lerpf(yb, c[n - 1 - i], i / 20.0)
	if percer:
		# la bande de recherche monte et descend moins vite que la montagne
		var A := c.duplicate(); var B := c.duplicate()
		A[0] = ya; B[n - 1] = yb
		var mb := 0.62 if raide > 1 else 0.44
		for i in range(1, n): A[i] = clampf(c[i], A[i - 1] - mb, A[i - 1] + mb)
		for i in range(n - 2, -1, -1): B[i] = clampf(c[i], B[i + 1] - mb, B[i + 1] + mb)
		for i in n: c[i] = lerpf(A[i], B[i], float(i) / (n - 1))
	var base := PackedInt32Array()
	for i in n: base.append(roundi(c[i] / Q) - DEMI)
	var g := PackedFloat32Array(); g.resize(NB); g.fill(1e9)
	g[clampi(roundi(ya / Q) - base[0], 0, NB - 1)] = 0.0
	var de := PackedByteArray(); de.resize(n * NB)
	for i in range(1, n):
		var N := PackedFloat32Array(); N.resize(NB); N.fill(1e9)
		var dec := base[i] - base[i - 1]
		var plat := i < 3 or i > n - 4
		var s := sol[i]
		var eau := s < 0.5
		for k in NB:
			var bg := 1e9; var bk := 0
			var p := k + dec
			# meme hauteur, puis pente douce, puis pente forte
			for q: int in ([0] if plat else [0, -1, 1] if raide == 1 else [0, -1, 1, -2, 2]):
				var r: int = p + q
				if r < 0 or r >= NB: continue
				var v := g[r] + (0.0 if q == 0 else 0.12 if absi(q) == 1 else 1.6)
				if v < bg: bg = v; bk = q + 2
			if bg > 1e8: continue
			var e := (base[i] + k) * Q - s
			var co := 0.0
			# une riviere se passe sur un pont ou bien en dessous de son lit, jamais dans l'eau
			if eau: co = 6.0 if (base[i] + k) * Q > 4.4 else 14.0 if e < -9.0 else 400.0
			# un tunnel coute cher : la voie suit le sol, entaille les bosses, et ne perce que la vraie colline
			elif e < -9.0: co = 24.0 if not auto_ else 30.0
			elif e < 0.1:
				if rue[i]: co = pn_cout if auto_ else 60.0
				elif e > -5.0: co = 1.5 - e * 2.6
				else: co = 14.5 + (-5.0 - e) * 4.0
			elif rue[i]: co = pn_cout if e < 0.8 else maxf(40.0, pn_cout) if e < 6.4 else 4.0 + (e - 5.0) * 0.3
			elif e < 5.0: co = e * 0.7
			else: co = 4.0 + (e - 5.0) * 0.3
			# une autre voie : on passe bien au-dessus ou bien en dessous, et a plat seulement s'il n'y a pas d'autre moyen
			if fer[i] > -1e8:
				var f := absf((base[i] + k) * Q - fer[i])
				if f < 7.2: co += 90.0 if f < 0.6 else 400.0
			if murs[i] and e > -8.5 and e < 26.0: co += 260.0
			if haute[i] > -1e8:
				var f := (base[i] + k) * Q - haute[i]
				if f > -6.4 and f < 6.4: co += 500.0
			if plat: co = 0.0
			N[k] = bg + co
			de[i * NB + k] = bk
		g = N
	var k := clampi(roundi(yb / Q) - base[n - 1], 0, NB - 1)
	var ecart := 0
	while ecart < 4 and g[k] > 1e8:
		ecart += 1
		if k + ecart < NB and g[k + ecart] < 1e8: k += ecart
		elif k - ecart >= 0 and g[k - ecart] < 1e8: k -= ecart
	if g[k] > 1e8: return PackedFloat32Array()
	var y := PackedFloat32Array(); y.resize(n)
	for i in range(n - 1, -1, -1):
		y[i] = (base[i] + k) * Q
		if i: k = k + base[i] - base[i - 1] + de[i * NB + k] - 2
	heurts[0] = 0
	for i in range(4, n - 4):
		var e := y[i] - sol[i]
		var f := absf(y[i] - fer[i]); var fh := absf(y[i] - haute[i])
		if (sol[i] < 0.5 and y[i] <= 4.4 and e >= -9.0) or (f < 7.2 and f >= 0.6) or fh < 6.4 or (murs[i] and e > -8.5 and e < 26.0) or (rue[i] and (e > 0.8 and e < 6.4 or e < -1.0 and e > -9.0)): heurts[0] += 1
	y[0] = ya; y[n - 1] = yb
	for it in 5:
		var N := y.duplicate()
		for i in range(2, n - 2): N[i] = (y[i - 1] + y[i] * 2.0 + y[i + 1]) * 0.25
		y = N
	for i in range(2, n - 2):
		var e := y[i] - sol[i]
		if e < 0.22 and e > -2.0: y[i] = sol[i] + 0.22
	for i in 3: y[i] = ya; y[n - 1 - i] = yb
	# suivre le sol ne doit jamais creer de marche : la ou cela monte trop vite, le remblai s'allonge ; pres des gares, on entaille
	var MARCHE := 0.92 if raide > 1 else 0.58
	for i in range(3, n - 3): y[i] = maxf(y[i], y[i - 1] - MARCHE)
	for i in range(n - 4, 2, -1): y[i] = maxf(y[i], y[i + 1] - MARCHE)
	for i in range(3, n - 3): y[i] = minf(y[i], minf(ya + MARCHE * (i - 2), yb + MARCHE * (n - 3 - i)))
	for it in 3:
		var N := y.duplicate()
		for i in range(3, n - 3): N[i] = (y[i - 1] + y[i] * 2.0 + y[i + 1]) * 0.25
		y = N
	_caler(L, y)
	return y

## un passage a niveau est vraiment a niveau : les rails arrivent dans la chaussee, sans bosse ni trou
const ENFONCE := 0.27
func _caler(L: PackedVector2Array, y: PackedFloat32Array) -> void:
	if not li.re.pret: return
	var n := L.size()
	for tour in 3: for i in range(4, n - 5):
		for q in li.re.croiser(L[i], L[i + 1]):
			if li.re.rang(q[0]) == 3: continue
			var h: float = lerpf(y[i], y[i + 1], q[3])
			var but: float = q[1].y - ENFONCE
			if absf(h - but) > 2.4: continue
			var e := but - h
			# on suit la pente de la voie, et l'ecart s'efface en soixante metres de chaque cote
			for k in range(-9, 11):
				var j := i + k
				if j < 3 or j > n - 4: continue
				var f := 1.0 if k == 0 or k == 1 else 1.0 - smoothstep(0.0, 10.0, float(-k if k < 0 else k - 1))
				y[j] += e * f

## ce que coute une voie, ligne par ligne : on sait avant de payer
func devis(v: Dictionary) -> Array:
	var m: Array = v.get("maisons", []); var pm := 0.0
	for z in m: pm += z.prix
	var o := [["Voie de %s km" % String.num(v.long / 1000.0, 1).replace(".", ","), v.prix - pm]]
	if m.size(): o.append(["%d maison%s à racheter" % [m.size(), "s" if m.size() > 1 else ""], pm])
	return o

func poser_voie(p: Dictionary, A: Dictionary, B: Dictionary) -> Dictionary:
	var t := []
	for q in p.pts: t.append_array([snappedf(q.x, 0.05), snappedf(q.y, 0.05), snappedf(q.z, 0.05)])
	var v := {"id": li.nouvel_id(), "a": A.id, "b": B.id, "ca": p.ca, "cb": p.cb, "ea": p.get("ea", 0), "eb": p.get("eb", 0), "type": p.type, "elec": false, "an": pa.an(), "long": snappedf(p.long, 1.0), "pts": t}
	pa.g.voies.append(v)
	if p.get("maisons", []).size(): raser(p.maisons, v.id)
	# la voie telle qu'elle est posee, bouts compris : aucune maison ne reste sur les rails
	var reste: Array = maisons_sous(points(v))[0]
	if reste.size(): raser(reste, v.id)
	change += 1
	pa.payer(p.prix, "build")
	_dessiner_voie(v)
	for g in [A, B]: if g.has("id"): _dessiner_gare(li.arret(g.id))
	li.ver += 1
	return v

func points(v: Dictionary) -> PackedVector3Array:
	var o := PackedVector3Array()
	for i in v.pts.size() / 3: o.append(Vector3(v.pts[i * 3], v.pts[i * 3 + 1], v.pts[i * 3 + 2]))
	return _doux(o)
func _doux(L: PackedVector3Array) -> PackedVector3Array:
	var o := PackedVector3Array()
	var n := L.size()
	for i in n - 1:
		o.append(L[i])
		o.append(L[i].cubic_interpolate(L[i + 1], L[maxi(0, i - 1)], L[mini(n - 1, i + 2)], 0.5))
	o.append(L[n - 1])
	return o

func voie_entre(a: int, b: int) -> Dictionary:
	for v in pa.g.voies: if int(v.a) == a and int(v.b) == b or int(v.a) == b and int(v.b) == a: return v
	return {}

## suite de voies d'une gare a l'autre, par les gares de passage
## genre : -1 peu importe, 0 train ordinaire (il evite les lignes a grande vitesse), 1 TGV (il cherche la sienne).
## strict : seulement les voies de son genre, pour savoir s'il faut en construire
func itineraire(a: int, b: int, genre := -1, strict := false) -> Array:
	# le plus court en metres, pas en nombre de gares
	var D := {a: 0.0}; var vu := {a: []}; var F := [a]; var faits := {}
	while F.size():
		var x: int = F[0]
		for k in F: if D[k] < D[x]: x = k
		F.erase(x); faits[x] = true
		if x == b: return vu[x]
		for v in pa.g.voies:
			var y := -1
			if int(v.a) == x: y = int(v.b)
			elif int(v.b) == x: y = int(v.a)
			if y < 0 or faits.has(y): continue
			var autre: bool = genre >= 0 and (int(v.type) == 2) != (genre == 1)
			if autre and strict: continue
			var d: float = D[x] + float(v.long) * (6.0 if autre else 1.0)
			if not D.has(y) or d < D[y]:
				if not y in F: F.append(y)
				D[y] = d; vu[y] = vu[x] + [[v, int(v.a) == x]]
	return []

## --- liaison express en train ---
## la rame a grande vitesse de l'annee : une motrice a chaque bout ne tient pas toujours a quai, une seule suffit
func rame_tgv() -> Array:
	var b := {}
	for v in li.sim.veh:
		if v.id in ["tgv001", "tgv", "tgva", "tgvr", "tgvdx", "tgv2n2", "tgvm"] and pa.dispo(v) and v.y <= pa.an() and (b.is_empty() or v.y > b.y): b = v
	return composition(b.id if b.size() else "tgv001")
## le train express classique : jamais un TGV. Une machine et ses voitures ou, si elle va aussi vite, une rame TER toute faite
func meilleur_train() -> Array:
	var y: int = pa.an()
	var l := {}; var w := {}; var t := {}
	for v in li.sim.veh:
		if v.has("reg") or v.y > y or v.has("fin") and y > v.fin or v.id in RAMES: continue
		if v.k == "loco" and v.get("elec", false): continue
		if v.has("rames") and v.get("cap", 0) and (t.is_empty() or v.vmax >= t.vmax): t = v
		if v.k == "loco" and not entier(v.id) and v.pw >= 300 and (l.is_empty() or v.vmax > l.vmax or v.vmax == l.vmax and v.y > l.y): l = v
		if v.k == "wag" and v.get("cg", "") == "pax" and v.get("cap", 0) >= 30 and (w.is_empty() or v.vmax * 1000 + v.cap >= w.vmax * 1000 + w.cap): w = v
	if t.size() and (l.is_empty() or w.is_empty() or t.vmax >= minf(l.vmax, w.vmax) and y >= 1997): return composition(t.id)
	return [l.id, w.id, w.id, w.id] if l.size() and w.size() else []

## essaie les emplacements deux a deux : le premier trace sain, sinon le moins mauvais
func _meilleur_couple(U: Array, V: Array, lgv := false) -> Dictionary:
	var r := {"ok": false, "pourquoi": "Aucun tracé possible entre ces gares"}
	var bs := 1e18
	var n := 0
	var t0 := Time.get_ticks_msec()
	for som in U.size() + V.size() - 1:
		for i in U.size():
			var j: int = som - i
			if j < 0 or j >= V.size(): continue
			var a: Dictionary = U[i]; var b: Dictionary = V[j]
			if a.has("id") and b.has("id"):
				var it_ := itineraire(a.id, b.id, 1 if lgv else 0, true)
				if it_.size(): return {"ok": true, "gares": [a, b], "voies": [], "vieux": it_.map(func(q): return q[0])}
			if Vector2(a.x - b.x, a.z - b.z).length() < 650.0:
				r.pourquoi = "Ces deux lieux sont trop proches pour le train"
				continue
			# les voies deja posees d'abord : on ne construit que ce qui manque
			if n < 3:
				var re_ := par_reseau(a, b, lgv)
				if re_.ok: return re_
			n += 1
			if n > (6 if r.ok else 12) or Time.get_ticks_msec() - t0 > (1500 if r.ok else 16000): return r
			var v := tracer(a, b, 2 if lgv else 1 if pa.an() >= 1920 else 0)
			if lgv and v.ok and v.rayon < 38.0: v = {"ok": false, "pourquoi": "Virage trop serré pour un TGV : %d m au lieu de 38. Éloigne la ligne des collines et des maisons" % roundi(v.rayon)}
			if not v.ok:
				if not r.ok: r.pourquoi = v.pourquoi
				continue
			var s: float = v.prix * (1.0 if v.rayon > 90.0 else 1.6 if v.rayon > 55.0 else 4.0)
			if s < bs:
				bs = s
				r = {"ok": true, "gares": [a, b], "voie": v}
			if r.ok and r.voie.rayon > 75.0: return r
	return r

## le trajet qui reprend le plus de voies existantes. Une voie posee compte pour un tiers de sa longueur, une voie neuve pour toute la sienne
func par_reseau(a: Dictionary, b: Dictionary, lgv: bool) -> Dictionary:
	var non := {"ok": false}
	if pa.g.voies.is_empty(): return non
	var N := [a, b]
	for g in pa.g.gares: if not (a.has("id") and int(a.id) == int(g.id)) and not (b.has("id") and int(b.id) == int(g.id)) and voies_au(g): N.append(g)
	var rang := {}
	for k in N.size(): if N[k].has("id"): rang[int(N[k].id)] = k
	var V := {}
	for v in pa.g.voies:
		if not rang.has(int(v.a)) or not rang.has(int(v.b)): continue
		# un TGV ne reprend que des lignes a grande vitesse, les autres trains jamais
		if (int(v.type) == 2) != lgv: continue
		var c := Vector2i(mini(rang[int(v.a)], rang[int(v.b)]), maxi(rang[int(v.a)], rang[int(v.b)]))
		if not V.has(c) or V[c].long > v.long: V[c] = v
	var direct := Vector2(a.x - b.x, a.z - b.z).length()
	var non_ := {}         # troncons neufs deja refuses
	for essai in 3:
		var D := []; var de := []; var fini := []
		for k in N.size(): D.append(1e18); de.append(-1); fini.append(false)
		D[0] = 0.0
		for tour in N.size():
			var x := -1
			for k in N.size(): if not fini[k] and D[k] < 1e17 and (x < 0 or D[k] < D[x]): x = k
			if x < 0 or x == 1: break
			fini[x] = true
			for y in N.size():
				if fini[y]: continue
				var c := Vector2i(mini(x, y), maxi(x, y)); var l := 1e18
				if V.has(c): l = float(V[c].long) * (0.33 if not lgv or V[c].elec else 0.5) + 60.0
				elif not non_.has(c):
					var d := Vector2(N[x].x - N[y].x, N[x].z - N[y].z).length()
					if d >= 650.0: l = d * 1.12 + 250.0
				if D[x] + l < D[y]: D[y] = D[x] + l; de[y] = x
		if D[1] > 1e17: return non
		var C := [1]
		while C[0] != 0: C.push_front(de[C[0]])
		var neufs := []; var vieux := []; var long := 0.0
		for k in C.size() - 1:
			var c := Vector2i(mini(C[k], C[k + 1]), maxi(C[k], C[k + 1]))
			if V.has(c): vieux.append(V[c]); long += float(V[c].long)
			else: neufs.append([c, N[C[k]], N[C[k + 1]]]); long += Vector2(N[C[k]].x - N[C[k + 1]].x, N[C[k]].z - N[C[k + 1]].z).length()
		# rien a reprendre, ou un detour trop grand : le trace direct reste le meilleur
		if vieux.is_empty() or long > direct * 1.7 + 400.0: return non
		var L := []; var bon := true
		for z in neufs:
			var v := tracer(z[1], z[2], 2 if lgv else 1 if pa.an() >= 1920 else 0)
			if not v.ok or v.rayon < (60.0 if lgv else 40.0): non_[z[0]] = true; bon = false; break
			L.append([v, z[1], z[2]])
		if not bon: continue
		var o := {"ok": true, "gares": [a, b], "voies": L, "vieux": vieux}
		return o
	return non
func voies_au(g: Dictionary) -> bool:
	for v in pa.g.voies: if int(v.a) == int(g.id) or int(v.b) == int(g.id): return true
	return false

## ga, gb : une gare precise, touchee par le joueur, a la place de la ville
func plan_express(ia: int, ib: int, lgv := false, ga_ := {}, gb_ := {}) -> Dictionary:
	var A: Dictionary = _bout_express(ia, ga_); var B: Dictionary = _bout_express(ib, gb_)
	var p := {"ok": false, "pourquoi": "", "rail": true, "a": ia, "b": ib, "prix": 0.0, "items": [], "noms": [A.nom, B.nom], "lieux": [Vector2(A.x, A.z), Vector2(B.x, B.z)]}
	if ga_.size() and gb_.size() and int(ga_.id) == int(gb_.id) or ga_.is_empty() and gb_.is_empty() and ia == ib:
		p.pourquoi = "Choisis une autre ville ou une autre gare"; return p
	var C := []
	for q in [[A, B, ga_], [B, A, gb_]]:
		var t: Dictionary = q[0]
		if q[2].size(): C.append([q[2]]); continue
		var g := {}; var bd: float = t.Rs * 1.5 + 150.0
		for o in pa.g.gares:
			var d := Vector2(o.x - t.x, o.z - t.z).length()
			if d < bd or int(o.get("ville", -1)) == li.villes.find(t) and g.is_empty(): bd = minf(bd, d); g = o
		C.append([g] if g.size() else chercher_gares(t, q[1], 4 if t.rang <= 1 and pa.g.argent > 1.5e6 else 2))
		if C[-1].is_empty():
			p.pourquoi = "Pas de place pour une gare à " + t.nom
			return p
	var r := _meilleur_couple(C[0], C[1], lgv)
	# une gare enfermee dans la ville : on propose une nouvelle gare a la sortie de la ville, comme en vrai
	if not r.ok and (C[0][0].has("id") or C[1][0].has("id")):
		var N := []
		for q in [[A, B, 0], [B, A, 1]]:
			if q[0].get("rang", 9) == 9: N.append(C[q[2]]); continue
			N.append(C[q[2]] + (chercher_gares(q[0], q[1], 2) if C[q[2]][0].has("id") else []))
		r = _meilleur_couple(N[0], N[1], lgv)
	if not r.ok:
		p.pourquoi = r.pourquoi
		return p
	p.gares = r.gares
	p.lgv = lgv
	for i in 2:
		if not r.gares[i].has("id"):
			r.gares[i].pour = [A.nom, B.nom][i]
			r.gares[i].ville = [ia, ib][i]
			p.items.append(["Gare de " + [A.nom, B.nom][i], prix_gare(r.gares[i])])
			p.prix += prix_gare(r.gares[i])
	if r.has("voie"):
		p.voie = r.voie
		p.items.append_array(devis(r.voie))
		p.prix += r.voie.prix
	if r.has("voies"):
		p.voies = r.voies; p.vieux = r.vieux
		var km := 0.0
		for v in r.vieux: km += float(v.long)
		if km > 0.0: p["items"].append(["Voies déjà posées, %s km" % String.num(km / 1000.0, 1).replace(".", ","), 0.0])
		var tout := {"long": km, "pont": 0.0, "tunnel": 0.0, "rayon": 999.0, "prix": 0.0}
		for z in r.voies:
			p["items"].append_array(devis(z[0])); p.prix += z[0].prix
			tout.long += z[0].long; tout.pont += z[0].pont; tout.tunnel += z[0].tunnel; tout.rayon = minf(tout.rayon, z[0].rayon)
			if lgv:
				var e_ := roundf((z[0].long + lo(z[1]) + lo(z[2])) * ELEC_PRIX / 100.0) * 100.0
				p["items"].append(["Fils électriques", e_]); p.prix += e_
		if lgv:
			var e2 := 0.0
			for v in r.vieux: if not v.elec: e2 += prix_elec(v)
			if e2 > 0.0: p["items"].append(["Fils sur les voies déjà posées", e2]); p.prix += e2
			p.resume = tout
	if lgv and r.has("voie"):
		var el := roundf((r.voie.long + lo(r.gares[0]) + lo(r.gares[1])) * ELEC_PRIX / 100.0) * 100.0
		p["items"].append(["Fils électriques", el]); p.prix += el
	p.cons = rame_tgv() if lgv else meilleur_train()
	if p.cons.is_empty():
		p.pourquoi = "Aucun train disponible"
		return p
	var i := infos(p.cons)
	p.items.append(["%s, %d caisses" % [li.fiches[p.cons[0]].n, p.cons.size()] if entier(p.cons[0]) else "%s et %d voitures" % [li.fiches[p.cons[0]].n, p.cons.size() - 1], i.prix])
	p.prix += i.prix
	p.base = [p.items.duplicate(), p.prix]
	# des trains passent deja sur ce que l'on reprend : une voie de plus est conseillee
	var deja := 0
	for v in p.get("vieux", []): deja = maxi(deja, trains_sur(v))
	p.conseil = clampi(1 + (deja + 1) / 2, 1, 2 if lgv else 3) if deja else 1
	return chiffrer(p, 2 if lgv else int(p.conseil))

## une ville, ou une gare vue comme un petit bourg
func _bout_express(i: int, g: Dictionary) -> Dictionary:
	if g.is_empty(): return li.villes[i]
	return {"nom": P.court(String(g.nom)) if P.court(String(g.nom)).begins_with("Gare") else "Gare de " + P.court(String(g.nom)), "x": float(g.x), "z": float(g.z), "Rs": 200.0, "rang": 9}
func trains_sur(v: Dictionary) -> int:
	var n := 0
	for l in pa.g.lignes: if l.get("mode", "route") == "rail" and v in voies_de(l): n += li.vehicules_de(l.id).size()
	return n
## combien de voies cote a cote sur les trois quarts du trajet au moins ?
func voies_cote(v: Dictionary) -> int:
	for m in [3, 2]:
		var l := 0.0
		for q in v.get("plus", []): if int(q.n) >= m: l += q.b - q.a
		if l > float(v.long) * 0.75: return m
	return 1
## pose des voies de plus entre a et b, morceau par morceau : la ou un seul endroit gene, on coupe en deux et le reste passe
func _morceaux(w: Dictionary, a: float, b: float, n: int, o: Dictionary) -> void:
	for q in w.get("plus", []): if q.a <= a + 30.0 and q.b >= b - 30.0 and int(q.n) >= n: return
	var q := plan_doubler(w, a, b)
	if q.get("ok", false):
		o.prix += q.prix; o.maisons.append_array(q.maisons); o.L.append([a, b])
		w.plus = q.garde + [q.q]
		return
	if b - a < 1500.0: o.non = q.get("pourquoi", "Pas la place"); return
	_morceaux(w, a, (a + b) * 0.5 - 130.0, n, o); _morceaux(w, (a + b) * 0.5 + 130.0, b, n, o)
## ce qu'il faut pour porter cette voie a n voies cote a cote, sans rien poser ; L = les morceaux, a rejouer pour de vrai
func porter_a(v: Dictionary, n: int) -> Dictionary:
	var w := v.duplicate(true); var o := {"prix": 0.0, "maisons": [], "long": 0.0, "non": "", "L": []}
	var t := float(v.long)
	var avant := 0.0
	for q in w.get("plus", []): avant += (q.b - q.a) * (int(q.n) - 1)
	for k in range(2, n + 1):
		if voies_cote(w) < k: _morceaux(w, 24.0, t - 24.0, k, o)
	for q in w.get("plus", []): o.long += (q.b - q.a) * (int(q.n) - 1)
	o.long = maxf(0.0, o.long - avant) / maxf(1.0, n - 1)
	return o
## le prix du plan avec n voies cote a cote, d'un bout a l'autre
func chiffrer(p: Dictionary, n: int) -> Dictionary:
	if not p.has("base"): return p
	p.items = p.base[0].duplicate(); p.prix = p.base[1]; p.nv = n; p.note = ""; p.maisons = []
	if n > 1:
		var L: Array = p.get("vieux", []).duplicate()
		for z in p.get("voies", []) + ([[p.voie, p.gares[0], p.gares[1]]] if p.has("voie") else []):
			var t := []
			for q in z[0].pts: t.append_array([q.x, q.y, q.z])
			L.append({"id": -1, "type": z[0].type, "elec": p.get("lgv", false), "long": z[0].long, "pts": t})
		var px := 0.0; var lg := 0.0; var non := 0
		for v in L:
			var q := porter_a(v, n)
			px += q.prix; lg += q.long; p.maisons.append_array(q.maisons)
			if q.non != "": non += 1
		if px > 0.0: p.items.append(["%s, sur %s km" % ["2e voie" if n == 2 else "2e et 3e voies", String.num(lg / 1000.0, 1).replace(".", ",")], px]); p.prix += px
		if non: p.note = "Une partie du trajet garde moins de voies : la place manque."
	p.ok = p.prix <= pa.g.argent
	p.pourquoi = "" if p.ok else "Il manque %s pour cette liaison" % P.eur(p.prix - pa.g.argent)
	return p

## une industrie et son client : usine ou ville
func plan_fret(i: Dictionary, B: Dictionary) -> Dictionary:
	var c: String = li.ind.produit(i)
	var p := {"ok": false, "pourquoi": "", "rail": true, "fret": c, "prix": 0.0, "items": [], "noms": [li.ind.nom(i), B.get("nom", li.ind.nom(B) if B.has("type") else "")]}
	var y: int = pa.an()
	var lo := {}; var w := {}
	for v in li.sim.veh:
		if v.has("reg") or v.y > y: continue
		if v.has("fin") and y > v.fin or entier(v.id): continue
		# une machine solide mais peu couteuse : le fret paie au poids
		if v.k == "loco" and not v.get("elec", false) and v.pw >= 450 and v.vmax >= 60 and (lo.is_empty() or v.run / minf(100.0, v.vmax) < lo.run / minf(100.0, lo.vmax)): lo = v
		if v.k == "wag" and v.get("cg", "") == c and not String(v.id).begins_with("x"): w = v
	if w.is_empty():
		p.pourquoi = "Aucun wagon pour cette marchandise cette année"
		return p
	p.cons = [lo.id]
	var nw := clampi(int((LONG - 6.0 - lo.len) / (w.len + 0.6)), 4, 12)
	for k in nw: p.cons.append(w.id)
	var C := []
	for q in [[i, B], [B, i]]:
		var e: Dictionary = q[0]
		var g := {}; var bd: float = 240.0 if e.has("type") else e.Rs * 1.5 + 150.0
		for o in pa.g.gares:
			var d := Vector2(o.x - e.x, o.z - e.z).length()
			if d < bd and (e.has("type") or li.ind.villes_de(o)): bd = d; g = o
		var L := [g] if g.size() else gares_pres(e, q[1]) if e.has("type") else chercher_gares(e, q[1], 2).filter(func(o): return li.ind.villes_de(o))
		C.append(L)
		if L.is_empty():
			p.pourquoi = "Pas de place pour une gare près de " + (e.nom if e.has("nom") else li.ind.nom(e))
			return p
	var r := _meilleur_couple(C[0], C[1])
	if not r.ok:
		p.pourquoi = r.pourquoi
		return p
	p.gares = r.gares
	for k in 2:
		if not r.gares[k].has("id"):
			r.gares[k].pour = B.nom if k == 1 and B.has("nom") else li.ind.nom([i, B][k])
			p.items.append(["Gare : " + r.gares[k].pour, prix_gare(r.gares[k])])
			p.prix += prix_gare(r.gares[k])
	if r.has("voies"):
		p.voies = r.voies; p.vieux = r.vieux
		var km := 0.0
		for v in r.vieux: km += float(v.long)
		p.items.append(["Voies déjà posées, %s km" % String.num(km / 1000.0, 1).replace(".", ","), 0.0])
		for z in r.voies: p.items.append_array(devis(z[0])); p.prix += z[0].prix
	if r.has("voie"):
		p.voie = r.voie
		p.items.append_array(devis(r.voie))
		p.prix += r.voie.prix
	var n := infos(p.cons)
	p.items.append(["%s et %d wagons" % [lo.n, nw], n.prix])
	p.prix += n.prix
	p.ok = p.prix <= pa.g.argent
	if not p.ok: p.pourquoi = "Il manque %s pour cette liaison" % P.eur(p.prix - pa.g.argent)
	return p

func construire_express(p: Dictionary) -> Dictionary:
	var ids := []; var T: Array = p.get("vieux", []).duplicate()
	for g in p.gares: ids.append(int(g.id if g.has("id") else poser_gare(g).id))
	for z in p.get("voies", []):
		var nv := poser_voie(z[0], z[1], z[2]); T.append(nv)
		if p.get("lgv", false): electrifier(nv)
	if p.get("lgv", false): for v in p.get("vieux", []): if not v.elec: electrifier(v)
	if p.has("voie"):
		var nv := poser_voie(p.voie, p.gares[0], p.gares[1]); T.append(nv)
		if p.get("lgv", false): electrifier(nv)
	for v in T:
		if int(p.get("nv", 1)) < 2: continue
		for z in porter_a(v, int(p.nv)).L:
			var q := plan_doubler(v, z[0], z[1])
			if q.get("ok", false): doubler(v, q)
	var l: Dictionary = li.nouvelle_ligne(ids, false, "rail")
	if p.get("lgv", false): l.lgv = true; li._tracer(l)
	acheter(l, p.cons)
	return l

## --- trains ---
## les trains a grande vitesse, qui prennent les lignes a grande vitesse
const RAMES := ["tgv", "tgva", "tgvr", "tgvdx", "eurostar", "thalys", "tgvpos", "tgv2n2", "tgvm", "agv", "v150", "tgv001", "tgvpost"]
## une rame toute faite : une tete a chaque bout et ses propres voitures au milieu, jamais des wagons au choix (atelier/fiches_trains.py)
func faite(id: String) -> bool: return li.fiches[id].has("rames")
func entier(id: String) -> bool: return li.fiches[id].has("rames") or li.fiches[id].has("seul")
func pas_de(id: String) -> float: return li.fiches[id].len + (0.3 if li.fiches[id].has("rames") or li.fiches[id].has("mil") else 0.6)
## la tete qui ferme une rame regarde de l'autre cote
func retournee(cons: Array, n: int) -> bool:
	if n == 0 or not faite(cons[n]): return false
	var t := 0
	for i in n: if faite(cons[i]): t += 1
	return t % 2 == 1
## le meme genre de train, mais encore fabrique : rien si aucun ne convient
func actuel(cons: Array) -> Array:
	if cons.all(func(c): return pa.dispo(li.fiches[c]) or li.fiches[c].has("mil")): return cons
	if cons[0] in RAMES: return rame_tgv() if cons[0] != "tgvpost" else []
	if infos(cons).cap > 0.0: return meilleur_train()
	return []
## une composition de la rame, entiere : i = laquelle, nb = combien de rames accrochees
func composition(id: String, i := 0, nb := 1) -> Array:
	var f: Dictionary = li.fiches[id]
	var o := []
	for k in nb:
		o.append(id)
		if f.has("rames"): o.append_array(f.rames[clampi(i, 0, f.rames.size() - 1)]); o.append(id)
	return o
## les compositions qui tiennent a quai : [[nombre de caisses, le train]]
func tailles(id: String, quai: float) -> Array:
	var f: Dictionary = li.fiches[id]
	var o := []
	if f.has("rames"):
		for i in f.rames.size(): o.append(composition(id, i))
		o.append(composition(id, 0, 2))
	else: for k in int(f.get("seul", 1)): o.append(composition(id, 0, k + 1))
	var r := []
	for c in o: if r.is_empty() or infos(c).long <= quai - 6.0 and c.size() > r[-1].size(): r.append(c)
	return r
## un train d'une ancienne partie, ou pose par le jeu, devient la vraie rame la plus proche
func refermer(cons: Array) -> Array:
	if cons.is_empty() or not entier(cons[0]): return cons
	var id: String = cons[0]
	var f: Dictionary = li.fiches[id]
	var t := cons.count(id)
	if f.has("seul"): return composition(id, 0, clampi(t, 1, int(f.seul)))
	var nb := 2 if t >= 4 else 1
	var mil := (cons.size() - t) / nb
	var b := 0
	for i in f.rames.size():
		if absi(f.rames[i].size() - mil) < absi(f.rames[b].size() - mil): b = i
	var o := composition(id, b, nb)
	if o == cons: return o
	while b > 0 and infos(o).long > LONG + 2.0: b -= 1; o = composition(id, b, nb)
	return o if infos(o).long <= LONG + 2.0 or nb == 1 else composition(id, b)
func infos(cons: Array) -> Dictionary:
	var o := {"long": 0.0, "masse": 0.0, "pw": 0.0, "vmax": 999.0, "cap": 0.0, "caps": {}, "prix": 0.0, "run": 0.0, "elec": false}
	for i in cons.size():
		var v: Dictionary = li.fiches[cons[i]]
		o.long += pas_de(v.id) if i < cons.size() - 1 else float(v.len)
		o.masse += v.wt
		# la deuxieme motrice est comprise dans le prix de la rame
		if not retournee(cons, i): o.prix += v.p; o.run += v.run
		o.vmax = minf(o.vmax, v.vmax)
		if v.k == "loco":
			o.pw += v.pw
			if v.get("elec", false): o.elec = true
		if v.get("cap", 0) > 0:
			var c: String = v.get("cg", "pax")
			o.caps[c] = o.caps.get(c, 0.0) + v.cap
			if c == "pax": o.cap += v.cap
	return o

## combien de trains une ligne peut porter sans se bloquer : [ceux qui y roulent, le maximum]
func places(l: Dictionary) -> Array:
	var n := -1
	for i in l.arrets:
		var g: Dictionary = li.arret(i)
		if g.size(): n += int(g.n)
	# un croisement en ligne laisse passer un train de plus
	for v in voies_de(l): for q in v.get("plus", []): n += int(q.n) - 1
	var t := 0
	for v in pa.g.vehicules:
		if not v.has("cons"): continue
		for i in li.ligne(v.ligne).get("arrets", []): if i in l.arrets: t += 1; break
	return [t, maxi(1, n)]
func place_pour(l: Dictionary) -> bool:
	var p := places(l)
	return p[0] < p[1]

func acheter(l: Dictionary, cons: Array) -> Dictionary:
	cons = refermer(cons)
	var n := 1
	for v in pa.g.vehicules: if v.has("cons"): n += 1
	var i := infos(cons)
	var v := {"id": li.nouvel_id(), "nom": "Train %d" % n, "ligne": l.id, "v": cons[0], "cons": cons.duplicate(), "couleur": pa.g.couleur, "k": 1, "cur": l.arrets[0], "gain": 0.0, "gain_avant": 0.0, "an": pa.an(), "q": 0.0, "de": 0, "t0": 0.0, "quai": -1, "inv": false}
	pa.payer(i.prix, "buy")
	pa.g.vehicules.append(v)
	garer(v)
	li.mob_cle = ""
	li.ver += 1
	return v

func quai_libre(g: Dictionary, id: int) -> int:
	for k in int(g.n):
		var c := "%d:%d" % [g.id, k]
		if not occ.has(c) or occ[c] == id: return k
	return -1

## met un train a quai, sur la voie libre de sa gare
func garer(v: Dictionary) -> void:
	v.cons = refermer(v.cons)
	var w := {"etat": "quai", "t": 6.0, "sp": 0.0, "F": 0.0, "inf": infos(v.cons), "voies": []}
	li.vif[v.id] = w
	var g: Dictionary = li.arret(v.cur)
	if g.is_empty(): return
	var k := quai_libre(g, v.id)
	if k < 0:
		# plus de quai : il attend au depot, il ne se pose jamais sur un autre train
		w.etat = "depot"; w.msg = "Attend un quai libre"; w.t = 3.0
		return
	v.quai = k
	occ["%d:%d" % [g.id, k]] = v.id
	var a := _sur_quai(g, k, -1); var b := _sur_quai(g, k, 1)
	w.merge(Reseau.voie(PackedVector3Array([a, b]), 0.0), true)
	w.F = lo(g) / 2.0 + w.inf.long / 2.0

func _sur_quai(g: Dictionary, k: int, cote: int) -> Vector3:
	var d := axe(g); var o := voie_v(g, k)
	return Vector3(g.x - d.y * o + d.x * cote * lo(g) / 2.0, g.y, g.z + d.x * o + d.y * cote * lo(g) / 2.0)

## ou passe la voie du quai k, a la fraction t de l'avant-gare (0 : au quai, 1 : sur la ligne qui entre en w).
## Chaque voie de quai reste droite, puis rejoint le meme biais par sa propre aiguille : une echelle, comme dans une vraie gare.
func _en_travers(g: Dictionary, k: int, w: float, t: float) -> float:
	var v := voie_v(g, k); var dv := absf(v - w)
	if dv < 0.05: return v
	var s := signf(v - w)
	# le meme biais pour toutes les voies de ce cote : la plus lointaine donne l'angle ; un cote part avant l'autre
	var loin := dv; var autre := false
	for j in int(g.n):
		var e := voie_v(g, j) - w
		if e * s > 0.05: loin = maxf(loin, absf(e))
		elif e * s < -0.05: autre = true
	var off := 3.0 if s > 0.0 or not autre else 17.0
	var place := go(g) - off - 4.0
	var m := PENTE_A; var ra := RAYON_A
	if loin / m + m * ra > place:
		var de := place * place - 4.0 * ra * loin
		if de < 0.0: ra = place * place / (4.0 * loin) * 0.97; de = place * place - 4.0 * ra * loin
		m = (place - sqrt(maxf(0.0, de))) / (2.0 * ra)
	return w + s * _biais(dv, go(g) * (1.0 - t) - off, m, ra)
func _gorge(g: Dictionary, k: int, cote: int, ent := 0, dec := 0.0) -> PackedVector3Array:
	var o := PackedVector3Array()
	var d := axe(g); var w0: float = entree(ent) + float(g.get("ev", 0.0)) + dec
	var n := ceili(go(g) / 5.0)
	for i in n + 1:
		var t := float(i) / n
		var u := (lo(g) / 2.0 + go(g) * t) * cote
		var w := _en_travers(g, k, w0, t)
		o.append(Vector3(g.x + d.x * u - d.y * w, g.y, g.z + d.y * u + d.x * w))
	return o

func liberer(v: Dictionary) -> void:
	for c in gorges: gorges[c].erase(int(v.id))
	for c in occ.keys(): if occ[c] == v.id: occ.erase(c)
	var w: Dictionary = li.vif.get(v.id, {})
	for q in w.get("voies", []): _lacher(q)
	w.voies = []
func _lacher(q: Array) -> void:
	if q.size() > 2 and q[2]:
		if gorges.has(q[0]): gorges[q[0]].erase(q[1])
		return
	if not sens.has(q[0]): return
	sens[q[0]][1] -= 1
	if sens[q[0]][1] <= 0: sens.erase(q[0])

## --- un seul train par troncon ---
## une voie se decoupe en troncons : voie simple, un seul sens a la fois ; croisement, chacun sa voie. cle -> [sens, combien]
func _troncons(v: Dictionary, L: float) -> Array:
	if not v.get("plus", []).size(): return [[v.id, 0, 0.0, L, 1]]
	var o := []; var s := 0.0; var n := 0
	for q in v.plus:
		# les aiguilles font partie de la voie simple : on attend avant, jamais dessus
		# une ligne double jusqu'a la gare n'a pas d'aiguille au bout : chacun entre par sa voie
		var qa: float = 0.0 if q.get("ga", false) else q.a + AIGUILLE; var qb: float = L if q.get("gb", false) else q.b - AIGUILLE
		if not q.get("ga", false): o.append(["%d:%d" % [int(v.id), n], 0, s, qa, 1])
		n += 1
		o.append(["%d:%d" % [int(v.id), n], 1, qa, qb, int(q.n)]); n += 1
		s = qb
		if q.get("gb", false): return o
	o.append(["%d:%d" % [int(v.id), n], 0, s, L, 1])
	return o
## le troncon ou entre celui qui part de ce bout-ci
func premier_troncon(v: Dictionary, de_a: bool): return _troncons(v, 1.0)[0 if de_a else -1][0]
var gorges := {}           # "gare:cote" -> { train : [quai, entree] }
func _gorge_libre(c: String, id: int, k: float, e: float) -> bool:
	for t in gorges.get(c, {}):
		var q: Array = gorges[c][t]
		if t != id and (q[0] - k) * (q[1] - e) <= 0.01: return false
	return true
## les troncons dont ce train a besoin d'un coup : jusqu'au prochain endroit ou il peut attendre sans gener
func _groupe(w: Dictionary) -> int:
	for i in range(int(w.isec), w.sec.size()):
		if w.sec[i][1] == 1 or i == w.sec.size() - 2: return i
	return w.sec.size() - 1
## les voies qui se croisent a plat ou se serrent a moins de quatre metres : jamais deux trains en meme temps
var gene := {}             # voie -> [voies]
var gene_v := -1
func _ranger_gene() -> void:
	gene_v = change
	gene.clear()
	_ranger_rails(); rails_v = change
	for k: Vector2i in rails_l:
		for q in rails_l[k]:
			for i in 2: for j in range(-1, 2):
				if i == 0 and j < 0: continue
				for z in rails_l.get(k + Vector2i(i, j), []):
					if z[5] == q[5] or gene.has(q[5]) and z[5] in gene[q[5]]: continue
					if absf(z[1] - q[1]) > 4.6 or Vector2(z[0] - q[0], z[2] - q[2]).length() > 4.0: continue
					for t in [[q[5], z[5]], [z[5], q[5]]]:
						if not gene.has(t[0]): gene[t[0]] = []
						gene[t[0]].append(t[1])
static func _voie_de(cle) -> int: return int(cle) if cle is int or cle is float else int(String(cle).get_slice(":", 0))
func _peut(w: Dictionary, id: int, fin: int) -> bool:
	if gene_v != change: _ranger_gene()
	if gene.size():
		for i in range(int(w.isec), fin + 1):
			if w.sec[i][1] == 2: continue
			var ge: Array = gene.get(_voie_de(w.sec[i][0]), [])
			if ge.size(): for c in sens: if sens[c][1] > 0 and _voie_de(c) in ge: return false
	for i in range(int(w.isec), fin + 1):
		var q: Array = w.sec[i]
		if q[1] == 2:
			if not _gorge_libre(q[0], id, q[5], q[6]): return false
		elif sens.has(q[0]):
			if q[1] == 0 and sens[q[0]][0] != q[4]: return false
			if q[1] == 1 and sens[q[0]][1] >= q[5]: return false
	return true
func _prendre(w: Dictionary, id: int, fin: int) -> void:
	for i in range(int(w.isec), fin + 1):
		var q: Array = w.sec[i]
		if q[1] == 2:
			if not gorges.has(q[0]): gorges[q[0]] = {}
			gorges[q[0]][id] = [q[5], q[6]]
		else:
			if not sens.has(q[0]): sens[q[0]] = [q[4], 0]
			sens[q[0]][1] += 1
		w.voies.append([q[0], id, q[1] == 2, q[3]])
	w.isec = fin + 1
	w.msg = ""
## jusqu'ou le train a le droit d'aller : le feu rouge du prochain troncon
func _feu(w: Dictionary) -> float:
	return w.sec[int(w.isec)][2] - 14.0 if int(w.isec) < w.sec.size() else 1e9

func depart(v: Dictionary, w: Dictionary) -> void:
	if w.etat == "depot":
		garer(v)
		return
	var l: Dictionary = li.ligne(v.ligne)
	if l.is_empty() or l.arrets.size() < 2:
		w.etat = "bloque"; w.msg = "Ligne incomplète"; w.t = 3.0
		return
	if li._tenir(v, w, l): return
	v.k = int(v.k) % l.arrets.size()
	if int(l.arrets[v.k]) == int(v.cur): v.k = (int(v.k) + 1) % l.arrets.size()
	var A: Dictionary = li.arret(v.cur); var B: Dictionary = li.arret(l.arrets[v.k])
	if A.is_empty() or B.is_empty():
		w.etat = "bloque"; w.msg = "Gare supprimée"; w.t = 4.0
		return
	var it := itineraire(A.id, B.id, 1 if l.get("lgv", false) or v.cons[0] in RAMES else 0)
	if it.is_empty():
		w.etat = "bloque"; w.msg = "Pas de voie vers " + B.nom; w.t = 4.0
		return
	if w.inf.elec:
		for q in it:
			if not q[0].elec:
				w.etat = "bloque"; w.msg = "Pas d’itinéraire électrifié vers " + B.nom; w.t = 4.0
				return
	# un train ne fait pas demi-tour sans s'arreter : dans un terminus, ou s'il repart du cote d'ou il vient, il marque l'arret
	for i in it.size() - 1:
		var q0: Array = it[i]; var q1: Array = it[i + 1]
		if int(q0[0].cb if q0[1] else q0[0].ca) != int(q1[0].ca if q1[1] else q1[0].cb): continue
		B = li.arret(q0[0].b if q0[1] else q0[0].a); it = it.slice(0, i + 1)
		break
	var kb := quai_libre(B, v.id)
	if kb < 0:
		w.etat = "attend"; w.msg = "Attend un quai libre"; w.t = 1.5
		return
	# les gares traversees : un quai libre dans chacune, jamais au travers d'un train arrete
	var tr := []
	for i in it.size() - 1:
		var G: Dictionary = li.arret(it[i][0].b if it[i][1] else it[i][0].a)
		var kq := quai_libre(G, v.id)
		if kq < 0:
			w.etat = "attend"; w.msg = "Attend un quai libre à " + G.nom; w.t = 1.5
			return
		tr.append(kq)
	var ka: int = v.quai
	# meme attente que tout a l'heure : on ne refait pas le trajet, on regarde seulement si la voie s'est liberee
	var cl := "%d %d %d %d %s %d" % [A.id, B.id, ka, kb, tr, change]
	if w.get("att_cle", "") == cl and not _peut(w, int(v.id), _groupe(w)):
		w.etat = "attend"; w.msg = "Attend une voie libre"; w.t = 1.5
		return
	w.att_cle = ""
	var pts := PackedVector3Array()
	var S := []                # troncons du trajet
	var demi := false; var cote_f := 1
	var T := []                # voies empruntees : [voie, sens, premier point, dernier point]
	var x: Dictionary = A
	for i in it.size():
		var q: Array = it[i]
		var t: Dictionary = q[0]
		var c1: int = t.ca if q[1] else t.cb
		var c2: int = t.cb if q[1] else t.ca
		var e1: int = t.get("ea", 0) if q[1] else t.get("eb", 0)
		var e2: int = t.get("eb", 0) if q[1] else t.get("ea", 0)
		var y: Dictionary = li.arret(t.b if q[1] else t.a)
		if i == 0:
			pts.append(_sur_quai(A, ka, -c1))
			# le train repart-il a reculons ?
			demi = w.get("cote", c1) != c1
		else: pts.append(_sur_quai(x, tr[i - 1], -c1))
		var kx: int = ka if i == 0 else tr[i - 1]
		var ky: int = kb if i == it.size() - 1 else tr[i]
		# sa voie dans la gare aussi : la ligne double entre et sort par deux voies distinctes
		var kv1 := 0 if q[1] else 1; var kv2 := kv1
		if q[1] and int(v.id) % 2:
			if decale(t, true, 2) != 0.0: kv1 = 2
			if decale(t, false, 2) != 0.0: kv2 = 2
		var d1 := decale(t, q[1], kv1); var d2 := decale(t, not q[1], kv2)
		S.append(["%d:%d" % [int(x.id), c1], 2, pts.size() - 1, 0, true, voie_v(x, kx), entree(e1) + d1])
		pts.append_array(_gorge(x, kx, c1, e1, d1))
		var i0 := pts.size() - 1
		var L := points(t)
		var L0 := L.duplicate()
		var cu := _cumul(L)
		var tl: float = cu[cu.size() - 1]
		var TT := _troncons(t, tl)
		if not q[1]: TT.reverse()
		for z in TT:
			var nt := 1
			if z[1] == 1:
				# chacun sa voie : a gauche comme les vrais trains, la 3e pour ceux qui suivent
				var dq := doublement_a(t, (z[2] + z[3]) * 0.5)
				var kv := 0 if q[1] else 1
				if int(dq.n) > 2 and q[1] and int(v.id) % 2: kv = 2
				z = z.duplicate(); z[0] = "%s:%d" % [z[0], kv]
				if kv: for m in L.size(): L[m] += _cote_de(L0, m) * _deport(dq, kv, cu[m])
				nt = maxi(1, int((z[3] - z[2] - 2.0 * AIGUILLE) / (LONG + ECART + 40.0)))
			var f0: float = z[2] if q[1] else tl - z[3]
			var f1: float = z[3] if q[1] else tl - z[2]
			S.append([z[0], z[1], i0, f0, q[1], nt, f1])
		if not q[1]: L.reverse()
		pts.append_array(L.slice(1, L.size() - 1))
		T.append([int(t.id), q[1], i0, pts.size() - 1])
		S.append(["%d:%d" % [int(y.id), c2], 2, pts.size() - 1, 0, true, voie_v(y, ky), entree(e2) + d2])
		var gg := _gorge(y, ky, c2, e2, d2)
		gg.reverse()
		pts.append_array(gg)
		if i == it.size() - 1:
			pts.append(_sur_quai(y, kb, -c2))
			cote_f = -c2
		x = y
	var av_p := [w.p, w.cum, w.tour]
	w.merge(Reseau.voie(pts, 0.0), true)
	# ou commence et finit chaque voie sur ce trajet : deux trains se comparent sur la voie qu'ils partagent
	var lo := PackedFloat32Array([0.0])
	for i in range(1, pts.size()): lo.append(lo[i - 1] + pts[i].distance_to(pts[i - 1]))
	var ra_: float = w.cum[w.cum.size() - 1] / maxf(1.0, lo[lo.size() - 1])
	# [cle, genre, debut, fin, sens, places ou quai, entree]
	w.sec = S.map(func(z):
		var f: float = lo[z[2]] * ra_
		if z[1] == 2: return [z[0], 2, f, f + go(li.arret(_voie_de(z[0]))) + 6.0, true, z[5], z[6]]
		return [z[0], z[1], f + z[3], f + z[6], z[4], z[5], 0.0])
	w.isec = 0
	var fg := _groupe(w)
	if not _peut(w, int(v.id), fg):
		w.etat = "attend"; w.msg = "Attend une voie libre"; w.t = 1.5
		w.merge({"p": av_p[0], "cum": av_p[1], "tour": av_p[2], "att_cle": cl}, true)
		return
	w.tron = T.map(func(z): return [z[0], z[1], lo[z[2]] * ra_, lo[z[3]] * ra_])
	# vitesse permise dans chaque courbe
	var ty: int = it.map(func(q): return int(q[0].type)).min()
	var cum: PackedFloat32Array = w.cum
	var vm := PackedFloat32Array(); vm.resize(cum.size()); vm.fill(999.0)
	for i in range(1, cum.size() - 1):
		if w.tour[i] > 0.004:
			var ra: float = (cum[i + 1] - cum[i - 1]) * 0.5 / w.tour[i]
			# les courbes d'une ligne rapide sont relevees : on y passe plus vite
			vm[i] = maxf(27.8 if ty == 2 and ra > 38.0 else 5.0, DEVERS[mini(ty, 2)] * sqrt(ra) / 3.6)
	# un point froisse ne freine pas un train : la courbe compte sur trois points
	var vs := vm.duplicate()
	for i in range(1, vm.size() - 1): vs[i] = maxf(vm[i], minf(vm[i - 1], vm[i + 1]))
	w.vm = vs
	w.vite = ty == 2
	w.vl = VOIES[int(it[0][0].type)][1] / 3.6
	w.F = lo(A) / 2.0 + w.inf.long / 2.0
	w.qlo = lo(A)
	w.fin = cum[cum.size() - 1] - lo(B) / 2.0 + w.inf.long / 2.0
	w.i = 0; w.sp = 0.0; w.etat = "route"; w.msg = ""; w.vers = B.id; w.rang = Time.get_ticks_usec()
	# le quai de depart n'est rendu que lorsque la queue en est sortie : plus jamais un train pose sur un autre
	w.rendre = "%d:%d" % [A.id, ka]
	occ["%d:%d" % [B.id, kb]] = v.id
	v.quai = kb
	if demi: v.inv = not v.inv
	w.cote = cote_f
	for i in tr.size():
		var G: Dictionary = li.arret(it[i][0].b if it[i][1] else it[i][0].a)
		occ["%d:%d" % [G.id, tr[i]]] = v.id
	w.passe = tr.size() > 0
	w.voies = []
	_prendre(w, int(v.id), fg)
	if v.q < 1.0:
		var q: float = minf(w.inf.cap, floorf(A.pax))
		if q > 0:
			A.pax -= q
			v.q = q; v.de = A.id; v.t0 = pa.g.mois + pa.g.frac
	li.charger_fret(v, A, l, w.inf.caps)

## la place libre devant ce train, a cause d'un autre, quelle que soit sa ligne ; 1e9 s'il ne gene pas
const ECART := 60.0
func _jeu_devant(w: Dictionary, z: Dictionary) -> float:
	for a in w.tron:
		if w.F - w.inf.long > a[3]: continue
		for b in z.tron:
			if a[0] != b[0] or a[1] != b[1]: continue
			# la queue de l'autre a quitte cette voie : elle est libre
			if z.F - z.inf.long > b[3]: continue
			var moi: float = w.F - a[2]; var lui: float = z.F - b[2]
			if lui < moi or lui == moi and z.rang > w.rang: continue
			return lui - z.inf.long - ECART - moi
	return 1e9

## a quai : tout est rendu, sauf le quai
func arrive(v: Dictionary, w: Dictionary) -> void:
	for q in w.voies: _lacher(q)
	w.voies = []
	if w.get("passe", false):
		var c := "%d:%d" % [int(w.vers), int(v.quai)]
		for k in occ.keys(): if occ[k] == v.id and k != c: occ.erase(k)

## les trains en route rentrent au depot le temps que tu conduises, et chaque gare de ta ligne garde un quai libre
func degager_voie(v: Dictionary) -> void:
	for t in pa.g.vehicules:
		if t.id == v.id or not t.has("cons"): continue
		if li.vif.get(t.id, {}).get("etat", "") == "route": _au_depot(t)
	if not v.has("cons"): return
	for i in li.ligne(v.ligne).get("arrets", []):
		var g: Dictionary = li.arret(i)
		if g.is_empty() or quai_libre(g, v.id) >= 0: continue
		for t in pa.g.vehicules: if t.id != v.id and occ.get("%d:%d" % [int(g.id), int(g.n) - 1], -1) == t.id: _au_depot(t)
func _au_depot(t: Dictionary) -> void:
	li._cacher(t.id)
	liberer(t)
	li.vif[t.id] = {"etat": "depot", "t": 2.0, "sp": 0.0, "F": 0.0, "inf": infos(t.cons), "voies": [], "msg": "Attend un quai libre"}

func rendre_quai(v: Dictionary, w: Dictionary) -> void:
	if w.get("rendre", "") == "" or w.F - w.inf.long <= float(w.get("qlo", LONG)) + 4.0: return
	if int(occ.get(w.rendre, -1)) == int(v.id): occ.erase(w.rendre)
	w.rendre = ""
func avancer(v: Dictionary, dt: float) -> void:
	if not li.vif.has(v.id): garer(v)
	var w: Dictionary = li.vif[v.id]
	if jeu.poste and jeu.poste.actif(v): jeu.poste.mener(v, w, dt); return
	if w.etat != "route":
		w.t -= dt
		if w.t <= 0: depart(v, w)
		return
	var cum: PackedFloat32Array = w.cum
	var i: int = w.i
	while i < cum.size() - 2 and cum[i + 1] <= w.F: i += 1
	w.i = i
	var va: float = minf(minf(w.inf.vmax / 3.6, w.vl) * li.allure_f, sqrt(1.5 * maxf(0.0, w.fin - w.F)) + 0.3)
	var vm: PackedFloat32Array = w.vm
	for k in range(maxi(0, i - 6), cum.size()):
		var d: float = cum[k] - w.F
		if d > 500.0: break
		if d < -w.inf.long: continue
		if vm[k] < 200.0: va = minf(va, sqrt(vm[k] * vm[k] + 1.5 * maxf(0.0, d)))
	# le train de devant, sur la meme voie
	for o in pa.g.vehicules:
		if o.id == v.id or not o.has("cons"): continue
		var z: Dictionary = li.vif.get(o.id, {})
		if z.get("etat", "") != "route" or not z.has("tron"): continue
		var j := _jeu_devant(w, z)
		if j < 1e8: va = minf(va, sqrt(1.5 * maxf(0.0, j)))
	# le feu du troncon suivant : rouge, on s'arrete devant ; libre, on le prend et on continue
	var feu := _feu(w)
	if feu < 1e8:
		if w.F > feu - 420.0:
			var g := _groupe(w)
			if _peut(w, int(v.id), g): _prendre(w, int(v.id), g); feu = _feu(w)
			elif w.sp < 0.5: w.msg = "Attend au feu rouge"
		va = minf(va, sqrt(1.5 * maxf(0.0, feu - w.F)))
	rendre_quai(v, w)
	# la queue est passee : le troncon est rendu aux autres
	while w.voies.size() > 1 and w.voies[0].size() > 3 and w.F - w.inf.long > w.voies[0][3] + 4.0: _lacher(w.voies.pop_front())
	var m: float = w.inf.masse + v.q * 0.08
	# sur sa ligne, un TGV s'elance plus franchement : le pays est petit, il faut avoir le temps de rouler vite
	var ac := clampf(w.inf.pw / (m * maxf(w.sp, 3.0)) * (1.9 if w.get("vite", false) else 1.0), 0.16 if w.get("vite", false) else 0.06, 1.3 if w.get("vite", false) else 1.1)
	w.sp = minf(va, w.sp + ac * dt) if w.sp < va else maxf(va, w.sp - 1.5 * dt)
	w.F += w.sp * dt
	if w.F < w.fin - 0.05: return
	w.F = w.fin
	arrive(v, w)
	li._arrivee(v, w)
	w.t = 10.0 + v.get("mvt", 0.0) * 0.04

func point_a(w: Dictionary, f: float) -> Vector3:
	var p: PackedVector3Array = w.p
	var c: PackedFloat32Array = w.cum
	f = clampf(f, 0.0, c[c.size() - 1])
	var i := clampi(c.bsearch(f) - 1, 0, p.size() - 2)
	return p[i].lerp(p[i + 1], clampf((f - c[i]) / maxf(0.01, c[i + 1] - c[i]), 0, 1))

## --- dessin ---
class Maille:
	var P_ := PackedVector3Array(); var N := PackedVector3Array(); var C := PackedColorArray(); var I := PackedInt32Array()
	func quad(a: Vector3, b: Vector3, c: Vector3, d: Vector3, k: Color) -> void:
		var n := (c - a).cross(b - a)
		if n.length_squared() < 1e-10: n = (d - a).cross(c - a)
		n = n.normalized()
		var o := P_.size()
		P_.append(a); P_.append(b); P_.append(c); P_.append(d)
		for i in 4: N.append(n); C.append(k)
		I.append_array(PackedInt32Array([o, o + 1, o + 2, o, o + 2, o + 3]))
	func fini() -> ArrayMesh:
		var m := ArrayMesh.new()
		if P_.is_empty(): return m
		var t := []; t.resize(Mesh.ARRAY_MAX)
		t[Mesh.ARRAY_VERTEX] = P_; t[Mesh.ARRAY_NORMAL] = N; t[Mesh.ARRAY_COLOR] = C; t[Mesh.ARRAY_INDEX] = I
		m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, t)
		return m
	## une 2e ou une 3e voie elargit tout l'ouvrage : metres de plus a gauche et a droite, au debut et au bout du morceau
	var ea := Vector2.ZERO
	var eb := Vector2.ZERO
	static func large(u: float, e: Vector2) -> float:
		var k := clampf(absf(u), 0.0, 1.0)
		return u - e.x * k if u < 0.0 else u + e.y * k
	## bande le long de la voie : profil [cote, hauteur], du cote gauche au cote droit
	func bande(A: Vector3, B: Vector3, ta: Vector3, tb: Vector3, prof: Array, k: Color) -> void:
		for q in prof.size() - 1:
			var u: Array = prof[q]; var v: Array = prof[q + 1]
			quad(A + ta * large(u[0], ea) + Vector3(0, u[1], 0), B + tb * large(u[0], eb) + Vector3(0, u[1], 0), B + tb * large(v[0], eb) + Vector3(0, v[1], 0), A + ta * large(v[0], ea) + Vector3(0, v[1], 0), k)

static func _c(h: String) -> Color: return Color(Color(h).srgb_to_linear(), 1.0)
const BALLAST := [[-1.75, -0.02], [1.75, -0.02]]
const RAIL_G := [[-0.8, 0.12], [-0.8, 0.34], [-0.68, 0.34], [-0.68, 0.12]]
const RAIL_D := [[0.68, 0.12], [0.68, 0.34], [0.8, 0.34], [0.8, 0.12]]

func _noeud(cle: String, m: ArrayMesh) -> void:
	_effacer(cle)
	if m.get_surface_count() == 0: return
	m.surface_set_material(0, jeu.monde.mat_arbre)
	var i := MeshInstance3D.new()
	i.mesh = m
	i.extra_cull_margin = 4.0
	add_child(i)
	objets[cle] = [i]
func _effacer(cle: String) -> void:
	if cle.begins_with("v"): jeu.monde.couper(cle, [])
	elif cle.begins_with("g"): jeu.monde.aplanir(cle, [])
	if li.tra and objets.has(cle): li.tra.oublier(objets[cle])
	for n in objets.get(cle, []):
		if n is RID: ga.places.erase(n); RenderingServer.free_rid(n)
		else: n.queue_free()
	objets.erase(cle)

func _dessiner_gare(g: Dictionary) -> void:
	var cle := "g%d" % int(g.id)
	_effacer(cle)
	objets[cle] = ga.dessiner(g)
	jeu.monde.aplanir(cle, _emprise(g))
	_ouvrir_gare(g)
	for c: int in [-1, 1]:
		var o := eventail(g, c)
		if o.is_empty(): continue
		for i in 4:
			var q := eventail_a(o, i / 3.0); var u := (lo(g) / 2.0 + go(g) * i / 3.0) * c
			var a: Vector2 = ga.lieu(g, u, q.x); var b: Vector2 = ga.lieu(g, u, q.y)
			jeu.monde.degager(PackedVector3Array([Vector3(a.x, 0, a.y), Vector3(b.x, 0, b.y)]), 13.0)
	if li.tra: li.tra.reprendre(cle, _murs(g))
func _emprise(g: Dictionary) -> Array:
	var d := axe(g)
	return ga.rects(g).map(func(r): return [Vector4(g.x, g.z, d.x, d.y), Vector4(r[0], r[1], r[2], r[3])])
## la gare que l'on s'apprete a poser, en transparence : verte si c'est possible, rouge sinon
func apercu(g: Dictionary, bon := true) -> void:
	_effacer("gplan")
	jeu.monde.aplanir("gplan", [])
	_contour(g, bon)
	if g.is_empty(): return
	objets["gplan"] = ga.dessiner(g, 1 if bon else 2)
## la place exacte de la gare : un trait clair qui se voit a travers les immeubles, et un voile au sol
var contour: MeshInstance3D
func _contour(g: Dictionary, bon: bool) -> void:
	if contour and is_instance_valid(contour): contour.queue_free()
	contour = null
	if g.is_empty(): return
	var c := Color("ffd84a") if bon else Color("e8452c")
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var y: float = maxf(float(g.y), haut(g.x, g.z)) + 1.2
	for r in ga.rects(g):
		var P4 := [ga.lieu(g, r[0], r[2]), ga.lieu(g, r[1], r[2]), ga.lieu(g, r[1], r[3]), ga.lieu(g, r[0], r[3])]
		var m: Vector2 = (P4[0] + P4[2]) * 0.5
		var f := func(p: Vector2, co: Color): st.set_color(co); st.add_vertex(Vector3(p.x, y, p.y))
		for t in [[0, 1, 2], [0, 2, 3]]: for k in t: f.call(P4[k], Color(c, 0.20))
		for k in 4:
			var a: Vector2 = P4[k]; var b: Vector2 = P4[(k + 1) % 4]
			var a2 := a + (a - m).normalized() * 3.2; var b2 := b + (b - m).normalized() * 3.2
			for p in [a, b, b2, a, b2, a2]: f.call(p, Color(c, 0.95))
	contour = MeshInstance3D.new()
	contour.mesh = st.commit()
	var ma := StandardMaterial3D.new()
	ma.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	ma.vertex_color_use_as_albedo = true
	ma.vertex_color_is_srgb = true
	ma.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	ma.cull_mode = BaseMaterial3D.CULL_DISABLED
	ma.no_depth_test = true
	contour.material_override = ma
	contour.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(contour)
## les maisons de la gare ou de la voie que l'on essaie s'effacent deja, pour de faux : on voit ou elle se pose
var maisons_plan := []
func essayer_sans(M: Array) -> void:
	if M.is_empty() and maisons_plan.is_empty(): return
	maisons_plan = M.map(func(m): return [m.x, m.z, m.l, m.p, cos(m.a), sin(m.a)])
	rases_maj()
## quais plus longs ou voies en plus : tout ce qui touche la gare se redessine
func refaire_gare(g: Dictionary) -> void:
	rases_maj(); ga.fermer_rues()
	_occuper(g)
	_dessiner_gare(g)
	chantier(g)
	change += 1
	for v in pa.g.voies: if int(v.a) == int(g.id) or int(v.b) == int(g.id): _dessiner_voie(v)
	for k in occ.keys(): if str(k).begins_with("%d:" % int(g.id)): occ.erase(k)
	for v in pa.g.vehicules: if v.has("cons") and li.vif.get(v.id, {}).get("etat", "") != "route" and int(v.get("cur", -1)) == int(g.id): garer(v)
	trav_ou = Vector3(1e9, 0, 0)
	li.ver += 1

## palissade et grue autour du batiment, qui monte par etages
func chantier(g: Dictionary) -> void:
	var d := axe(g)
	var D := Vector3(d.x, 0, d.y); var S := Vector3(-d.y, 0, d.x)
	var O := Vector3(g.x, ga.sol_y(g), g.z)
	var r: Array = ga.rects(g)[-1]
	li.tra.ouvrir(O, D, S, Rect2(r[0], r[2], r[1] - r[0], r[3] - r[2]), true, _murs(g), 11.0, "g%d" % g.id)
func _murs(g: Dictionary) -> Array:
	return objets.get("g%d" % g.id, []).filter(func(q): return q is RID).map(func(q): return [q, ga.places.get(q, Transform3D())])

func _dessiner_voie(v: Dictionary) -> void:
	var cle := "v%d" % v.id
	_effacer(cle)
	tr_an = int(v.get("an", 1900))
	tr_id = int(v.id)
	if rails_v != change: _ranger_rails(); rails_v = change
	var A: Dictionary = li.arret(v.a); var B: Dictionary = li.arret(v.b)
	if A.is_empty() or B.is_empty(): return
	var tout := []
	for q in [[A, v.ca, v.get("ea", 0), true], [B, v.cb, v.get("eb", 0), false]]:
		for j in 3:
			var de := decale(v, q[3], j)
			if j and de == 0.0: continue
			for k in int(q[0].n): tout.append([_gorge(q[0], k, q[1], q[2], de), true])
	tout.append([points(v), false])
	var cotes := []
	for q in v.get("plus", []): for k in range(1, int(q.n)): cotes.append(trait_plus(v, q, k))
	var L := []
	for t in tout:
		var p: PackedVector3Array = t[0]
		var et := PackedByteArray(); var ru := []
		if not t[1]:
			et = _etats(p)
			# au sortir d'une gare a l'air libre, un tunnel commence par son entree
			if not A.get("sous", false): et[0] = mini(1, et[0])
			if not B.get("sous", false): et[et.size() - 1] = mini(1, et[et.size() - 1])
			_ouvrir_terre(cle, p, et, v)
			ru = _travees(v, p, et)
		# morceaux de 40 points : le telephone ne dessine que ce qu'il voit
		var i := 0
		while i < p.size() - 1:
			var j := mini(p.size() - 1, i + 40)
			var m := Maille.new()
			_ruban(m, p, i, j, t[1], v, et, ru)
			var am := m.fini()
			if am.get_surface_count():
				am.surface_set_material(0, jeu.monde.mat_arbre)
				var n := MeshInstance3D.new()
				n.mesh = am
				n.visibility_range_end = 14000.0
				add_child(n)
				L.append(n)
			i = j
	objets[cle] = L
	# ni arbre ni banc sur les rails ; au-dessus d'un tunnel ou sous un grand pont, tout reste
	for z in cotes: tout.append([z, false])
	for t in tout:
		var bande := PackedVector3Array()
		for p in t[0]:
			var h := haut(p.x, p.z)
			if h > p.y + COUVRE or p.y > h + 9.0:
				if bande.size() > 1: jeu.monde.degager(bande, 4.5)
				bande = PackedVector3Array()
			else: bande.append(p)
		if bande.size() > 1: jeu.monde.degager(bande, 4.5)
	trav_ou = Vector3(1e9, 0, 0)

## l'endroit exact ou la colline est assez haute pour l'arche
func _seuil(a: Vector3, b: Vector3, a_dessous: bool) -> Vector3:
	var ca := haut(a.x, a.z) - a.y; var cb := haut(b.x, b.z) - b.y
	if a_dessous: return b.lerp(a, clampf((COUVRE - cb) / maxf(0.1, ca - cb), 0.0, 1.0) if ca > cb else 1.0)
	return a.lerp(b, clampf((COUVRE - ca) / maxf(0.1, cb - ca), 0.0, 1.0) if cb > ca else 1.0)

## sommes-nous vraiment sur la chaussee ? la grille du terrain est trop large pour le dire
func _sur_rue(x: float, z: float) -> bool:
	if not drap(x, z) & 2 and not drap(x + 5.0, z) & 2 and not drap(x - 5.0, z) & 2 and not drap(x, z + 5.0) & 2 and not drap(x, z - 5.0) & 2: return false
	if not li.re.pret: return true
	var q: Dictionary = li.re.accrocher(x, z, 9.0)
	return q.size() > 0 and li.re.rang(q.e) != 3 and q.d < li.re.largeur(q.e) * 0.5 + 0.9
## la coupe est large de neuf metres : aucun de ses bords ne doit mordre sur la chaussee
func _bord_rue(m: Vector3, t: Vector3) -> bool:
	return _sur_rue(m.x, m.z) or _sur_rue(m.x + t.x * 4.4, m.z + t.z * 4.4) or _sur_rue(m.x - t.x * 4.4, m.z - t.z * 4.4)
## la terre s'ouvre au-dessus de la tranchee : l'herbe ne passe plus jamais devant les rails
func _ouvrir_terre(cle: String, p: PackedVector3Array, et: PackedByteArray, v := {}) -> void:
	var L := []
	var plus: Array = v.get("plus", [])
	var cu := _cumul(p) if plus.size() else PackedFloat32Array()
	# des bouts de deux metres : la coupe s'arrete exactement au bord de la chaussee et a l'arche du tunnel
	var suite := []            # points a la file, pour chaque voie
	var vider := func() -> void:
		if suite.size() > 1: L.append_array(_cordes(suite))
		suite.clear()
	var lignes := [[0.0, null]]
	for q in plus: for k in range(1, int(q.n)): lignes.append([float(k), q])
	for li_ in lignes:
		for i in p.size() - 1:
			var x: int = maxi(et[i], et[i + 1]); var y: int = mini(et[i], et[i + 1])
			var a := p[i]; var b := p[i + 1]
			if y == 2: vider.call(); continue
			if li_[1] != null:
				var u := _deport(li_[1], int(li_[0]), cu[i]); var w := _deport(li_[1], int(li_[0]), cu[i + 1])
				if maxf(absf(u), absf(w)) < 0.6: vider.call(); continue
				a += _cote_de(p, i) * u; b += _cote_de(p, i + 1) * w
			if x == 2:
				# jusqu'a l'arche, pas plus loin ; un peu sous le mur : plus de lisere d'herbe devant la pierre
				var o := _seuil(a, b, et[i] == 2)
				var av := (b - a).normalized() * 0.6
				if et[i] == 2: a = o - av
				else: b = o + av
				if a.distance_to(b) < 0.3: vider.call(); continue
			var n := maxi(1, ceili(a.distance_to(b) / 2.0))
			for k in n:
				var c := a.lerp(b, float(k) / n); var d := a.lerp(b, float(k + 1) / n); var m := (c + d) * 0.5
				# seulement la ou l'herbe recouvrirait le ballast
				if (x == 0 and maxf(haut(m.x, m.z), maxf(haut(c.x, c.z), haut(d.x, d.z))) - m.y < -0.10) or _bord_rue(m, _cote_de(p, i)): vider.call(); continue
				if suite.is_empty(): suite.append(c)
				suite.append(d)
		vider.call()
	jeu.monde.couper(cle, L)
## une file de points devient quelques longs traits, a quinze centimetres pres
func _cordes(P: Array) -> Array:
	var o := []; var i := 0
	while i < P.size() - 1:
		var j := i + 1
		while j + 1 < P.size() and Vector2(P[i].x - P[j + 1].x, P[i].z - P[j + 1].z).length() < 70.0:
			var a := Vector2(P[i].x, P[i].z); var b := Vector2(P[j + 1].x, P[j + 1].z)
			var ok := true
			for k in range(i + 1, j + 1):
				var q := Vector2(P[k].x, P[k].z)
				if Geometry2D.get_closest_point_to_segment(q, a, b).distance_to(q) > 0.16: ok = false; break
			if not ok: break
			j += 1
		o.append(Vector4(P[i].x, P[i].z, P[j].x, P[j].z))
		i = j
	return o

var tr_an := 1900
var tr_id := -1
var rails_v := -1
var ouv = null             # les styles de ponts et de tunnels
## les ponts de cette voie : pour chaque morceau, l'ouvrage dont il fait partie et sa place dedans, ou rien
func _travees(v: Dictionary, p: PackedVector3Array, et: PackedByteArray) -> Array:
	var n := p.size()
	var o := []; o.resize(n - 1)
	var H := PackedFloat32Array(); var K := PackedByteArray()
	for q in p: H.append(q.y - haut(q.x, q.z)); K.append(drap(q.x, q.z) & 2)
	var B := PackedByteArray(); B.resize(n - 1)
	for i in n - 1:
		if maxi(et[i], et[i + 1]) > 0: continue
		var e := maxf(H[i], H[i + 1])
		B[i] = 1 if e > 5.2 or K[i] and e > 1.4 or p[i].y - H[i] < 0.4 or p[i + 1].y - H[i + 1] < 0.4 else 0
	# deux ponts separes par douze metres de talus n'en font qu'un
	for i in range(1, n - 3):
		if B[i] == 0 and B[i - 1] and (B[i + 1] or B[i + 2]) and maxi(et[i], et[i + 1]) == 0: B[i] = 1
	var i := 0
	while i < n - 1:
		if B[i] == 0: i += 1; continue
		var j := i; var l := 0.0; var h := 0.0
		while j < n - 1 and B[j]:
			l += p[j].distance_to(p[j + 1]); h = maxf(h, maxf(H[j], H[j + 1])); j += 1
		var R: Dictionary = ouv.pont(v, p, i, j, l, h)
		var u := 0.0
		for k in range(i, j):
			var d := p[k].distance_to(p[k + 1])
			o[k] = [R, u, u + d]
			u += d
		i = j
	return o

func _ruban(m: Maille, p: PackedVector3Array, i0: int, i1: int, plat: bool, v: Dictionary, et := PackedByteArray(), ru := []) -> void:
	# une voie sans train depuis deux ans : rails rouilles, herbe dans le ballast
	var do_: bool = v.get("dort", false)
	var gravier := _c("98a268" if do_ else "b29b7c"); var fer := _c("a5623c" if do_ else "d3d9e0"); var pierre := _c("c9bfa8"); var ombre := _c("a89c86"); var noir := _c("17191b"); var bois := _c("a87452")
	var n := p.size()
	var cum := 0.0
	for i in range(1, i0 + 1): cum += p[i].distance_to(p[i - 1])
	var hs := PackedFloat32Array(); var rs := PackedByteArray()
	var plus: Array = [] if plat else v.get("plus", [])
	var cu := _cumul(p) if plus.size() else PackedFloat32Array()
	for i in n:
		if i < i0 - 1 or i > i1 + 1: hs.append(0.0); rs.append(0)
		else: hs.append(p[i].y - haut(p[i].x, p[i].z)); rs.append(drap(p[i].x, p[i].z) & 2)
	for i in range(i0, i1):
		var a := p[i]; var b := p[i + 1]
		var ta := _cote_de(p, i); var tb := _cote_de(p, i + 1)
		var l := a.distance_to(b)
		if plus.size(): m.ea = _ecart(v, cu[i]); m.eb = _ecart(v, cu[i + 1])
		var e0 := hs[i]; var e1 := hs[i + 1]
		var e := maxf(e0, e1)
		if not plat and maxi(et[i], et[i + 1]) > 0:
			var av := (b - a).normalized()
			var sombre := 1.0
			if maxi(et[i], et[i + 1]) == 2:
				# sous la terre : combien de metres jusqu'au jour ?
				var jour := 1e9
				for k in range(1, 8):
					if i - k < 0 or et[i - k] != 2: jour = minf(jour, (k - 0.5) * 12.0)
					if i + k >= n or et[i + k] != 2: jour = minf(jour, (k - 0.5) * 12.0)
				sombre = clampf(1.0 - minf(jour, 90.0) / 60.0, 0.2, 1.0)
				if et[i] == 2 and et[i + 1] == 2: _voute(m, a, b, ta, tb, minf(jour, 90.0), i)
				else:
					# l'arche se pose la ou la terre la recouvre ; avant elle, la tranchee
					var o := _seuil(a, b, et[i] == 2)
					var to := ta.lerp(tb, clampf(a.distance_to(o) / maxf(0.01, l), 0.0, 1.0)).normalized()
					if et[i] == 2:
						if a.distance_to(o) > 0.3: _voute(m, a, o, ta, to, 3.0, i)
						if o.distance_to(b) > 0.3: _tranchee(m, o, b, to, tb)
						_entree(m, o, to, -av, (m.ea + m.eb) * 0.5, ouv.tunnel(v, o))
					else:
						if a.distance_to(o) > 0.3: _tranchee(m, a, o, ta, to)
						if o.distance_to(b) > 0.3: _voute(m, o, b, to, tb, 3.0, i)
						_entree(m, o, to, av, (m.ea + m.eb) * 0.5, ouv.tunnel(v, o))
			else: _tranchee(m, a, b, ta, tb)
			var g2 := gravier * sombre; g2.a = 1.0
			var f2 := fer * maxf(0.35, sombre); f2.a = 1.0
			m.bande(a, b, ta, tb, [[-2.6, -0.62], [-1.75, -0.02], [1.75, -0.02], [2.6, -0.62]], g2)
			_rails(m, a, b, ta, tb, f2, noir, v, plus, cu, i)
			cum += l
			continue
		if not plat: _fond(m, a, b, ta, tb, e0, e1)
		if ru.size() and ru[i] != null:
			ouv.dessiner(m, a, b, ta, tb, ru[i][1], ru[i][2], ru[i][0])
			m.bande(a, b, ta, tb, [[-1.7, 0.05], [1.7, 0.05]], gravier)
			# la culee : tant que le tablier touche l'herbe, le talus ferme les cotes
			if minf(e0, e1) < 2.0 and not plat:
				var nb := maxi(1, ceili(l / 2.0))
				for q in nb:
					var f0 := float(q) / nb; var f1 := float(q + 1) / nb
					var ec := lerpf(e0, e1, f0); var ed := lerpf(e0, e1, f1)
					# le remblai s'arrete sous le pont : un mur le ferme
					if ec < 2.2 and ed >= 2.2: _culee(m, a.lerp(b, f1), ta.lerp(tb, f1), ed, m.ea.lerp(m.eb, f1), pierre)
					elif ec >= 2.2 and ed < 2.2: _culee(m, a.lerp(b, f0), ta.lerp(tb, f0), ec, m.ea.lerp(m.eb, f0), pierre)
					if ec < 2.2: _talus(m, a.lerp(b, f0), a.lerp(b, f1), ta.lerp(tb, f0), ta.lerp(tb, f1), lerpf(e0, e1, f0), lerpf(e0, e1, f1), m.ea.lerp(m.eb, f0), m.ea.lerp(m.eb, f1), rs[i] > 0)
		else:
			m.bande(a, b, ta, tb, [[-2.6, -0.62], [-1.75, -0.02]], gravier)
			m.bande(a, b, ta, tb, BALLAST, gravier)
			m.bande(a, b, ta, tb, [[1.75, -0.02], [2.6, -0.62]], gravier)
			if not plat and ru.size():
				if i > 0 and ru[i - 1] != null and e0 >= 2.0: _culee(m, a, ta, e0, m.ea, pierre)
				if i + 1 < ru.size() and ru[i + 1] != null and e1 >= 2.0: _culee(m, b, tb, e1, m.eb, pierre)
			# sur une rue : pas de talus, le passage a niveau pose ses planches (passages.gd)
			if not plat:
				# pres d'une rue, le talus se pose par bouts de deux metres et s'arrete exactement a son bord
				var pres: bool = e < 0.9 and (rs[i] or rs[i + 1] or drap((a.x + b.x) * 0.5, (a.z + b.z) * 0.5) & 2 or _bord_rue((a + b) * 0.5, ta))
				var nb := maxi(1, ceili(l / 2.0)) if pres else 1
				for q in nb:
					var f0 := float(q) / nb; var f1 := float(q + 1) / nb
					_talus(m, a.lerp(b, f0), a.lerp(b, f1), ta.lerp(tb, f0), ta.lerp(tb, f1), lerpf(e0, e1, f0), lerpf(e0, e1, f1), m.ea.lerp(m.eb, f0), m.ea.lerp(m.eb, f1), pres)
		_rails(m, a, b, ta, tb, fer, noir, v, plus, cu, i)
		cum += l

func _champ(p: Vector3, t: Vector3) -> Color:
	# la moyenne du champ, loin de la route et de son ombre grise
	var u := Vector3(-t.z, 0, t.x); var s := Color(0, 0, 0); var n := 0.0
	for d: float in [24.0, 36.0, 50.0]:
		for e: float in [-14.0, 0.0, 14.0]:
			var c := p + t * d + u * e
			if drap(c.x, c.z) & 3: continue
			var k: Color = jeu.monde.teinte(c.x, c.z)
			if k.s < 0.30: continue
			s += k; n += 1.0
	return Color(s.r / n, s.g / n, s.b / n) if n > 0.0 else _c("8fae5d")
## sous l'herbe ouverte il y a toujours de la terre : jamais la mer au fond d'un trou
func _fond(m: Maille, a: Vector3, b: Vector3, ta: Vector3, tb: Vector3, e0: float, e1: float) -> void:
	if minf(e0, e1) > 0.5: return
	var n := maxi(1, ceili(a.distance_to(b) / 3.0)) if maxf(e0, e1) > 0.5 else 1
	var k := _c("9c8259")
	for q in n:
		var f0 := float(q) / n; var f1 := float(q + 1) / n
		if maxf(lerpf(e0, e1, f0), lerpf(e0, e1, f1)) > 0.8: continue
		m.bande(a.lerp(b, f0), a.lerp(b, f1), ta.lerp(tb, f0), ta.lerp(tb, f1), [[-4.8, -1.0], [4.8, -1.0]], k)
func _talus(m: Maille, a: Vector3, b: Vector3, ta: Vector3, tb: Vector3, e0: float, e1: float, ea: Vector2, eb: Vector2, pres: bool) -> void:
	for s: float in [-1.0, 1.0]:
		var ua := m.large(2.6 * s, ea); var ub := m.large(2.6 * s, eb)
		if pres:
			var q := (a + b) * 0.5; var u := (ta + tb) * 0.5
			if _sur_rue(q.x, q.z) or _sur_rue(q.x + u.x * (ua + 1.8 * s), q.z + u.z * (ua + 1.8 * s)): continue
		# la couleur du champ d'a cote, jamais celle de la route ; fondue d'un bout a l'autre
		var k0 := _champ(a, ta * s); var k1 := _champ(b, tb * s)
		var A := a + ta * ua + Vector3(0, -0.62, 0); var B := b + tb * ub + Vector3(0, -0.62, 0)
		var c: Vector3; var d: Vector3
		# le talus descend jusqu'au vrai sol, de chaque cote
		var za := _haut_cote(a, ta, ua + 2.1 * s); var zb := _haut_cote(b, tb, ub + 2.1 * s)
		if za > a.y - 0.12 or zb > b.y - 0.12:
			# un creux dans l'herbe : la pente remonte jusqu'au vrai sol
			c = a + ta * (ua + 2.1 * s); d = b + tb * (ub + 2.1 * s)
			c.y = za + 0.05; d.y = zb + 0.05
		else:
			var ga := maxf(0.4, maxf(e0, a.y - _haut_cote(a, ta, ua + 3.0 * s))) + 1.6; var gb := maxf(0.4, maxf(e1, b.y - _haut_cote(b, tb, ub + 3.0 * s))) + 1.6
			c = a + ta * (ua + ga * 1.25 * s) + Vector3(0, -ga, 0); d = b + tb * (ub + gb * 1.25 * s) + Vector3(0, -gb, 0)
		if s < 0: m.quad(c, d, B, A, k0)
		else: m.quad(A, B, d, c, k0)
		var o := m.C.size()
		m.C[o - 3] = k1; m.C[o - 2] = k1

## le bout d'un remblai contre un pont : un mur de pierre, de la voie jusqu'au pied des deux talus
func _culee(m: Maille, o: Vector3, t: Vector3, e: float, ec: Vector2, k: Color) -> void:
	var P := []
	for s: float in [-1.0, 1.0]:
		var u := m.large(2.6 * s, ec); var g := maxf(0.4, maxf(e, o.y - _haut_cote(o, t, u + 3.0 * s))) + 1.6
		P.append([o + t * u + Vector3(0, -0.62, 0), o + t * (u + g * 1.25 * s) + Vector3(0, -g, 0)])
	m.quad(P[0][0], P[1][0], P[1][1], P[0][1], k); m.quad(P[0][1], P[1][1], P[1][0], P[0][0], k)
func _rails(m: Maille, a: Vector3, b: Vector3, ta: Vector3, tb: Vector3, fer: Color, noir: Color, v: Dictionary, plus: Array, cu: PackedFloat32Array, i: int) -> void:
	var x := m.ea; var y := m.eb
	m.ea = Vector2.ZERO; m.eb = Vector2.ZERO
	var D := [[0.0, 0.0]]
	for q in plus:
		for k in range(1, int(q.n)):
			var u := _deport(q, k, cu[i]); var w := _deport(q, k, cu[i + 1])
			if u != 0.0 or w != 0.0: D.append([u, w])
	for q in D:
		var c: Vector3 = a + ta * q[0]; var d: Vector3 = b + tb * q[1]
		m.bande(c, d, ta, tb, RAIL_G, fer)
		m.bande(c, d, ta, tb, RAIL_D, fer)
		if v.elec: m.bande(c, d, ta, tb, [[-0.05, 6.25], [0.05, 6.25]], noir)
	m.ea = x; m.eb = y

## --- 2e et 3e voie, sur toute la longueur ou sur une portion ---
## v.plus = [{a, b : debut et fin en metres, n : nombre de voies, c : cote de la 2e, 1 a droite, -1 a gauche}]
const ENTRAXE := 5.2
const AIGUILLE := 48.0
static func _cumul(p: PackedVector3Array) -> PackedFloat32Array:
	var c := PackedFloat32Array([0.0])
	for i in range(1, p.size()): c.append(c[i - 1] + p[i].distance_to(p[i - 1]))
	return c
static func _rampe(q: Dictionary, s: float) -> float: return (1.0 if q.get("ga", false) and s < q.b - AIGUILLE else smoothstep(q.a, q.a + AIGUILLE, s)) * (1.0 if q.get("gb", false) and s > q.a + AIGUILLE else 1.0 - smoothstep(q.b - AIGUILLE, q.b, s))
## de combien la voie k (1 ou 2) s'ecarte de la premiere, a droite en positif
static func _deport(q: Dictionary, k: int, s: float) -> float: return ENTRAXE * _rampe(q, s) * q.c * (1.0 if k == 1 else -1.0)
static func _ecart(v: Dictionary, s: float) -> Vector2:
	var e := Vector2.ZERO
	for q in v.get("plus", []):
		var r := ENTRAXE * _rampe(q, s)
		if r <= 0.0: continue
		if q.c > 0 or int(q.n) > 2: e.y = maxf(e.y, r)
		if q.c < 0 or int(q.n) > 2: e.x = maxf(e.x, r)
	return e
## le trait de la voie k d'un doublement
func trait_plus(v: Dictionary, q: Dictionary, k: int) -> PackedVector3Array:
	var p := points(v); var cu := _cumul(p)
	var o := PackedVector3Array()
	for i in p.size(): if cu[i] > q.a - 1.0 and cu[i] < q.b + 1.0: o.append(p[i] + _cote_de(p, i) * _deport(q, k, cu[i]))
	return o
func doublement_a(v: Dictionary, s: float) -> Dictionary:
	for q in v.get("plus", []): if s >= q.a and s <= q.b: return q
	return {}
## le repere d'un point le long de la voie
func repere(v: Dictionary, x: float, z: float) -> float:
	var p := points(v); var cu := _cumul(p); var b := 0.0; var bd := 1e9
	for i in p.size():
		var d := Vector2(p[i].x - x, p[i].z - z).length()
		if d < bd: bd = d; b = cu[i]
	return b
## prepare une 2e ou une 3e voie entre deux reperes : prix, maisons a racheter, ou la raison du refus
func plan_doubler(v: Dictionary, a: float, b: float) -> Dictionary:
	var p := points(v); var cu := _cumul(p); var L: float = cu[cu.size() - 1]
	if L < 380.0: return {"ok": false, "pourquoi": "Cette voie est trop courte"}
	a = clampf(a, 24.0, L - 340.0); b = clampf(b, a + 320.0, L - 24.0)
	# un doublement voisin s'allonge, au lieu d'en poser un second a cote
	var n := 2; var garde := []; var c0 := 0
	for q in v.get("plus", []):
		if q.b < a - 60.0 or q.a > b + 60.0: garde.append(q); continue
		if a >= q.a - 30.0 and b <= q.b + 30.0:
			if int(q.n) >= 3: return {"ok": false, "pourquoi": "Il y a déjà trois voies ici"}
			n = 3; a = q.a; b = q.b
		else: a = minf(a, q.a); b = maxf(b, q.b); n = maxi(n, int(q.n))
		c0 = int(q.c)
	var m := {}
	for c: int in ([c0] if c0 != 0 else [1, -1]):
		var q := {"a": a, "b": b, "n": n, "c": c}
		# la seconde voie va jusqu'a la gare, si aucune autre ligne n'entre a cet endroit
		if v.has("ca") and v.has("a"):
			for z in [[true, a < 60.0, "ga", "a", "ca", "ea"], [false, b > L - 60.0, "gb", "b", "cb", "eb"]]:
				var G: Dictionary = li.arret(v[z[3]])
				if not z[1] or G.is_empty() or G.get("sous", false): continue
				var e := v.duplicate(); var e_ := q.duplicate(); e_[z[2]] = true; e.plus = [e_]
				var w: float = entree(int(v.get(z[5], 0))) + float(G.get("ev", 0.0)); var libre := true; var Bo := bouches(G, int(v[z[4]]), int(v.id))
				for k in range(1, n): if Bo.any(func(x): return absf(x - w - decale(e, z[0], k)) < 4.6): libre = false
				if not libre: continue
				q[z[2]] = true
				if z[0]: q.a = 0.0
				else: q.b = L
		var maisons := {}; var non := ""; var prix := 0.0
		var tab: Array = VOIES[int(v.type)]
		for k in range(1, n):
			for i in p.size():
				if cu[i] < q.a or cu[i] > q.b: continue
				var o := p[i] + _cote_de(p, i) * _deport(q, k, cu[i])
				if drap(o.x, o.z) & 1 and absf(o.y - haut(o.x, o.z)) < 6.0:
					var G: Array = jeu.monde.maisons_en(o.x, o.z, 3.4)
					if G.is_empty(): non = "Un monument ou une gare gêne ici"
					for g in G: maisons[g.id] = g
				if i == 0: continue
				var l := cu[i] - cu[i - 1]; var e := o.y - haut(o.x, o.z)
				prix += l * tab[2] * 0.75
				if e > 5.0: prix += l * PONT * 0.6
				elif e < -3.0: prix += l * TUNNEL * 0.6
		# ce qui est deja pose ne se paie pas deux fois
		for z in v.get("plus", []): if z.b >= a and z.a <= b: prix *= clampf(1.0 - (z.b - z.a) * (int(z.n) - 1) / ((b - a) * (n - 1)), 0.15, 1.0)
		for z in maisons.values(): prix += z.prix
		if v.elec: prix += (b - a) * ELEC_PRIX * (n - 1)
		var r := {"ok": non == "", "pourquoi": non, "q": q, "garde": garde, "prix": roundf(prix / 100.0) * 100.0, "maisons": maisons.values(), "long": b - a}
		if m.is_empty() or r.ok and (not m.ok or r.prix < m.prix): m = r
	return m
func doubler(v: Dictionary, p: Dictionary) -> void:
	pa.payer(p.prix, "build")
	v.plus = p.garde + [p.q]
	v.plus.sort_custom(func(x, y): return x.a < y.a)
	raser(p.maisons, int(v.id))
	for w in pa.g.voies:
		var reste: Array = maisons_sous(points(w))[0] if int(w.id) == int(v.id) else []
		if reste.size(): raser(reste, int(w.id))
	change += 1
	for i in [v.a, v.b]: if li.arret(i).size(): _dessiner_gare(li.arret(i))
	_dessiner_voie(v)
	_ranger_tout()
## les trains en route sur un trajet qui vient de changer reprennent depuis leur gare
func _ranger_tout() -> void:
	for t in pa.g.vehicules:
		if t.has("cons") and li.vif.get(t.id, {}).get("etat", "") == "route":
			li._cacher(t.id)
			liberer(t)
			garer(t)
	li.ver += 1

func _cote_de(p: PackedVector3Array, i: int) -> Vector3:
	var d := p[mini(p.size() - 1, i + 1)] - p[maxi(0, i - 1)]
	d.y = 0
	d = d.normalized()
	return Vector3(-d.z, 0, d.x)

## ce que devient la voie quand la colline monte : 0 a l'air libre, 1 en tranchee entre deux murs de pierre, 2 en tunnel
const COUVRE := 7.4        # il faut cette hauteur de terre au-dessus des rails pour percer un tunnel
func _etats(p: PackedVector3Array) -> Array:
	var n := p.size()
	var E := PackedByteArray(); E.resize(n)
	for i in n:
		var c := haut(p[i].x, p[i].z) - p[i].y
		E[i] = 0 if c < 0.7 else 2 if c > COUVRE or c > 4.2 and drap(p[i].x, p[i].z) & 2 or c + p[i].y < 0.5 else 1
	# ni tunnel de deux pas, ni jour de trois pas au milieu d'un tunnel
	for tour in [[2, 1, 3], [1, 2, 4]]:
		var i := 0
		while i < n:
			var j := i
			while j < n and E[j] == E[i]: j += 1
			var v: int = E[i]
			if v == tour[0] and j - i < tour[2] and i > 0 and j < n and (tour[0] == 2 or E[i - 1] == 2 and E[j] == 2):
				for k in range(i, j): E[k] = tour[1]
			i = j
	return E

func _pan(m: Maille, a: Vector3, b: Vector3, ta: Vector3, tb: Vector3, x0: float, ya0: float, yb0: float, x1: float, ya1: float, yb1: float, k: Color) -> void:
	m.quad(a + ta * m.large(x0, m.ea) + Vector3(0, ya0, 0), b + tb * m.large(x0, m.eb) + Vector3(0, yb0, 0), b + tb * m.large(x1, m.eb) + Vector3(0, yb1, 0), a + ta * m.large(x1, m.ea) + Vector3(0, ya1, 0), k)

func _voisine(a: Vector3, t: Vector3, s: float) -> bool:
	var c := a + t * 8.0 * s
	var q := rail_pres(c.x, c.z, 3.4)
	return q.size() > 0 and int(q[6]) != tr_id and absf(q[1] - a.y) < 2.5
func _haut_cote(a: Vector3, t: Vector3, u: float) -> float: return haut(a.x + t.x * u, a.z + t.z * u)
## la tranchee : un mur de pierre de chaque cote, plus haut que l'herbe, avec un chaperon arrondi
func _tranchee(m: Maille, a: Vector3, b: Vector3, ta: Vector3, tb: Vector3) -> void:
	var PI5: Array = ouv.pierre(a.x, a.z)
	var p1: Color = PI5[0]; var p2: Color = PI5[1]; var cha: Color = PI5[2]; var sol := _c("a8977b")
	if tr_an >= 1955: p1 = _c("d3cdbf"); p2 = p1.darkened(0.025); cha = p1.lightened(0.12)
	m.bande(a, b, ta, tb, [[-4.3, -0.60], [-2.55, -0.62]], sol)
	m.bande(a, b, ta, tb, [[2.55, -0.62], [4.3, -0.60]], sol)
	for s: float in [-1.0, 1.0]:
		# une autre voie juste a cote, a la meme hauteur : une seule grande tranchee, sans mur au milieu
		if _voisine(a, ta, s) and _voisine(b, tb, s):
			_pan(m, a, b, ta, tb, 4.3 * s if s > 0.0 else -5.4, -0.60, -0.60, 5.4 if s > 0.0 else -4.3, -0.60, -0.60, sol)
			continue
		var ha := maxf(0.5, _haut_cote(a, ta, m.large(4.7 * s, m.ea)) - a.y + 0.45)
		var hb := maxf(0.5, _haut_cote(b, tb, m.large(4.7 * s, m.eb)) - b.y + 0.45)
		# des rangs de pierre de deux tons
		var y := -0.7; var q := 0
		while y < maxf(ha, hb) - 0.01:
			var z := y + 0.95
			var a0 := minf(y, ha); var a1 := minf(z, ha); var b0 := minf(y, hb); var b1 := minf(z, hb)
			if s < 0: _pan(m, a, b, ta, tb, -4.2, a1, b1, -4.2, a0, b0, p1 if q % 2 else p2)
			else: _pan(m, a, b, ta, tb, 4.2, a0, b0, 4.2, a1, b1, p1 if q % 2 else p2)
			y = z; q += 1
		for z in [[4.05, 0.0, 4.10, 0.22], [4.10, 0.22, 4.30, 0.34], [4.30, 0.34, 4.80, 0.34], [4.80, 0.34, 5.00, 0.22], [5.00, 0.22, 5.05, -1.4]]:
			if s > 0: _pan(m, a, b, ta, tb, z[0], ha + z[1], hb + z[1], z[2], ha + z[3], hb + z[3], cha)
			else: _pan(m, a, b, ta, tb, -z[2], ha + z[3], hb + z[3], -z[0], ha + z[1], hb + z[1], cha)

const VR := 3.4            # rayon de la voute
const VY := 3.2            # hauteur ou elle commence
## la galerie, vue de l'interieur : claire pres de l'entree, sombre au milieu, une lampe de temps en temps
func _voute(m: Maille, a: Vector3, b: Vector3, ta: Vector3, tb: Vector3, jour: float, rang: int) -> void:
	var f := clampf(0.62 - jour / 70.0, 0.14, 0.62)
	var c := _c("c9bda2") * f; var c2 := _c("b5a78c") * f
	c.a = 1.0; c2.a = 1.0
	var prof := [[VR, -0.7], [VR, 1.2], [VR, VY]]
	for q in range(1, 10): prof.append([VR * cos(q * PI / 10), VY + VR * sin(q * PI / 10)])
	prof.append_array([[-VR, VY], [-VR, 1.2], [-VR, -0.7]])
	for q in prof.size() - 1: m.bande(a, b, ta, tb, [prof[q], prof[q + 1]], c if q % 2 else c2)
	var so := _c("8d8069") * f; so.a = 1.0
	m.bande(a, b, ta, tb, [[-VR, -0.6], [VR, -0.6]], so)
	if rang % 2 == 0:
		var o := a.lerp(b, 0.5); var d := (b - a).normalized()
		for s: float in [-1.0, 1.0]:
			var w := o + ta * m.large((VR - 0.06) * s, (m.ea + m.eb) * 0.5) + Vector3(0, 2.9, 0)
			var e := d * 0.32 * s; var h := Vector3(0, 0.16, 0)
			m.quad(w + e - h, w - e - h, w - e + h, w + e + h, Color(1.0, 0.82, 0.45, 1.0))
			m.quad(w - e - h, w + e - h, w + e + h, w - e + h, Color(1.0, 0.82, 0.45, 1.0))

## l'entree : un grand mur de pierre, une arche a claveaux avec sa clef, deux piliers et une corniche arrondie. d entre dans la colline
func _entree(m: Maille, a: Vector3, _t: Vector3, d: Vector3, large_ := Vector2.ZERO, R := {}) -> void:
	d.y = 0
	d = d.normalized()
	var t := Vector3(-d.z, 0, d.x)          # la droite de celui qui entre
	var h := Vector3.UP
	# vu de celui qui entre : a droite, le cote droit de la voie, ou son cote gauche s'il la remonte
	var la := large_ if t.dot(_t) > 0.0 else Vector2(large_.y, large_.x)
	var va: int = R.get("var", 0)
	var P5: Array = R.get("p", [_c("dccfb2"), _c("c9ba9a"), _c("efe5cd"), _c("d8c9a8")])
	var p1: Color = P5[0]; var p2: Color = P5[1]; var cl: Color = P5[2]; var cl2: Color = P5[3]
	if va >= 3:
		# beton : une seule teinte, a peine deux tons
		p1 = R.beton; p2 = p1.darkened(0.03); cl = p1.lightened(0.10); cl2 = p1.darkened(0.10)
	if va == 4:
		_bouche(m, a, t, d, la, p1, cl2)
		return
	var o := a - d * 0.5
	var L := 6.4; var EP := 1.7
	var ht := 8.9
	for x: float in [-6.4, -4.2, 0.0, 4.2, 6.4]: ht = maxf(ht, _haut_cote(a + d, t, m.large(x, la)) - a.y + 0.8)
	var V := func(x: float, y: float, z: float) -> Vector3: return o + t * Maille.large(x, la) + Vector3(0, y, 0) + d * z
	# chaque face dit de quel cote elle regarde : plus aucune ne peut etre posee a l'envers
	var Q := func(e: Vector3, f: Vector3, g: Vector3, i: Vector3, k: Color, vers: Vector3) -> void:
		if (g - e).cross(f - e).dot(vers) >= 0.0: m.quad(e, f, g, i, k)
		else: m.quad(e, i, g, f, k)
	var mur := func(x0: float, y0: float, x1: float, y1: float, z: float, k: Color, vers: Vector3) -> void: Q.call(V.call(x0, y0, z), V.call(x1, y0, z), V.call(x1, y1, z), V.call(x0, y1, z), k, vers)
	# les deux cotes de l'arche, devant et derriere, en rangs de pierre
	for c in [[0.0, -d], [EP, d]]:
		var y := -0.8; var q := 0
		while y < VY - 0.01:
			var z := minf(VY, y + 1.0)
			var k := p1 if q % 2 else p2
			mur.call(-L, y, -VR, z, c[0], k, c[1])
			mur.call(VR, y, L, z, c[0], k, c[1])
			y = z; q += 1
		mur.call(-L, VY, -VR, ht, c[0], p1, c[1])
		mur.call(VR, VY, L, ht, c[0], p1, c[1])
	var N := 14
	for i in N:
		var u := PI - i * PI / N; var w := PI - (i + 1) * PI / N
		var ra := t * cos((u + w) * 0.5) + h * sin((u + w) * 0.5)
		var x0 := VR * cos(u); var x1 := VR * cos(w); var y0 := VY + VR * sin(u); var y1 := VY + VR * sin(w)
		for c in [[0.0, -d], [EP, d]]: Q.call(V.call(x0, y0, c[0]), V.call(x1, y1, c[0]), V.call(x1, ht, c[0]), V.call(x0, ht, c[0]), p1 if i % 4 < 2 else p2, c[1])
		# claveaux en saillie, l'un clair, l'autre plus chaud ; la clef depasse
		var clef: bool = va < 3 and i in [N / 2 - 1, N / 2]
		var r1 := VR + (1.05 if clef else 0.75); var s := -0.34 if clef else -0.22
		var X0 := r1 * cos(u); var X1 := r1 * cos(w); var Y0 := VY + r1 * sin(u); var Y1 := VY + r1 * sin(w)
		Q.call(V.call(x0, y0, s), V.call(x1, y1, s), V.call(X1, Y1, s), V.call(X0, Y0, s), cl if i % 2 == 0 or clef else cl2, -d)
		Q.call(V.call(X0, Y0, s), V.call(X1, Y1, s), V.call(X1, Y1, 0.05), V.call(X0, Y0, 0.05), cl2, ra)
		# le dessous de l'arche, jusqu'a la galerie
		Q.call(V.call(x0, y0, s), V.call(x1, y1, s), V.call(x1, y1, EP), V.call(x0, y0, EP), cl2, -ra)
		if clef:
			var g := i == N / 2 - 1
			var e0: float = X0 if g else X1; var f0: float = Y0 if g else Y1; var e1: float = x0 if g else x1; var f1: float = y0 if g else y1
			Q.call(V.call(e0, f0, s), V.call(e0, f0, 0.0), V.call(e1, f1, 0.0), V.call(e1, f1, s), cl2, -t if g else t)
	for s: float in [-1.0, 1.0]:
		# les jambages de l'arche
		for i in 4: mur.call(minf(VR * s, (VR + 0.75) * s), -0.8 + i, maxf(VR * s, (VR + 0.75) * s), 0.2 + i, -0.22, cl if i % 2 else cl2, -d)
		Q.call(V.call(VR * s, -0.8, -0.22), V.call(VR * s, -0.8, EP), V.call(VR * s, VY, EP), V.call(VR * s, VY, -0.22), cl2, -t * s)
		Q.call(V.call((VR + 0.75) * s, -0.8, -0.22), V.call((VR + 0.75) * s, -0.8, 0.0), V.call((VR + 0.75) * s, VY, 0.0), V.call((VR + 0.75) * s, VY, -0.22), cl2, t * s)
		# les bouts du mur
		Q.call(V.call(L * s, -2.0, 0.0), V.call(L * s, -2.0, EP), V.call(L * s, ht, EP), V.call(L * s, ht, 0.0), p2, t * s)
	# corniche arrondie sur toute la largeur, puis le dessus
	var co := [[0.05, -0.55], [-0.28, -0.42], [-0.42, -0.15], [-0.42, 0.10], [-0.28, 0.34], [0.05, 0.42], [EP, 0.42], [EP, -0.55]]
	for i in co.size() - 1:
		var z0: float = co[i][0]; var y0: float = co[i][1]; var z1: float = co[i + 1][0]; var y1: float = co[i + 1][1]
		Q.call(V.call(-L - 0.3, ht + y0, z0), V.call(L + 0.3, ht + y0, z0), V.call(L + 0.3, ht + y1, z1), V.call(-L - 0.3, ht + y1, z1), cl, d * -(y1 - y0) + h * (z1 - z0))

	var ou := func(x: float, y: float, z: float) -> Vector3: return o + t * Maille.large(x, la) + Vector3(0, y, 0) + d * z
	if va == 1:
		# un fronton rond, avec son oeil au milieu
		var n := 16
		for i in n:
			var u := PI - i * PI / n; var w := PI - (i + 1) * PI / n
			var y0 := ht + 0.42
			for z in [[-0.05, -d], [EP - 0.3, d]]: Q.call(ou.call(4.1 * cos(u), y0, z[0]), ou.call(4.1 * cos(w), y0, z[0]), ou.call(4.1 * cos(w), y0 + 2.5 * sin(w), z[0]), ou.call(4.1 * cos(u), y0 + 2.5 * sin(u), z[0]), p1, z[1])
			Q.call(ou.call(4.1 * cos(u), y0 + 2.5 * sin(u), -0.3), ou.call(4.1 * cos(w), y0 + 2.5 * sin(w), -0.3), ou.call(4.1 * cos(w), y0 + 2.5 * sin(w), EP - 0.2), ou.call(4.1 * cos(u), y0 + 2.5 * sin(u), EP - 0.2), cl, t * cos(u) + h * sin(u))
			Q.call(ou.call(4.1 * cos(u), y0 + 2.5 * sin(u), -0.3), ou.call(4.1 * cos(w), y0 + 2.5 * sin(w), -0.3), ou.call(3.6 * cos(w), y0 + 2.05 * sin(w), -0.3), ou.call(3.6 * cos(u), y0 + 2.05 * sin(u), -0.3), cl, -d)
			var c := Vector2(0.75, 0.75)
			Q.call(ou.call(0.0, y0 + 1.0, -0.12), ou.call(c.x * cos(u * 2.0), y0 + 1.0 + c.y * sin(u * 2.0), -0.12), ou.call(c.x * cos(w * 2.0), y0 + 1.0 + c.y * sin(w * 2.0), -0.12), ou.call(0.0, y0 + 1.0, -0.12), _c("3b4247"), -d)
	elif va == 2:
		# deux tours rondes, coiffees d'un dome
		for s: float in [-1.0, 1.0]:
			var c: Vector3 = ou.call(L * s, 0.0, 0.5)
			ouv.pile(m, c, c.y - 2.0, c.y + ht + 1.3, d, t, 1.35, 1.35, 1.35, p1, p2, 1.08)
			ouv.pile(m, c, c.y + ht + 1.0, c.y + ht + 1.5, d, t, 1.62, 1.62, 1.62, cl, cl2, 1.0)
			for i in 4:
				var u := i * PI / 8.0; var w := (i + 1) * PI / 8.0
				for q in 14:
					var x := q * TAU / 14.0; var y := (q + 1) * TAU / 14.0
					var S := func(f: float, g: float) -> Vector3: return c + Vector3(0, ht + 1.5 + 1.35 * sin(g), 0) + (d * cos(f) + t * sin(f)) * 1.45 * cos(g)
					Q.call(S.call(x, u), S.call(y, u), S.call(y, w), S.call(x, w), _c("5b6a7a"), (d * cos(x) + t * sin(x)) + h)

## la grande bouche moderne : un tube de beton coupe en biais, sans aucun mur
func _bouche(m: Maille, a: Vector3, t: Vector3, d: Vector3, la: Vector2, k: Color, k2: Color) -> void:
	var N := 20; var EPA := 0.55
	var A := func(r: float, i: int) -> Vector3:
		# du pied droit au pied gauche, en passant par le haut
		var u := PI * i / N
		var x := r * cos(u); var y := VY + r * sin(u)
		if i == 0 or i == N: y = -0.8
		return t * Maille.large(x, la) + Vector3(0, y, 0)
	var Z := func(i: int) -> float: return -8.5 * (1.0 - sin(PI * i / N)) - 0.6
	var q := func(e: Vector3, f: Vector3, g: Vector3, i: Vector3, c: Color, vers: Vector3) -> void:
		if (g - e).cross(f - e).dot(vers) >= 0.0: m.quad(e, f, g, i, c)
		else: m.quad(e, i, g, f, c)
	for i in N:
		var u: float = PI * (i + 0.5) / N
		var ra := t * cos(u) + Vector3.UP * sin(u)
		var i0: Vector3 = a + A.call(VR, i); var i1: Vector3 = a + A.call(VR, i + 1)
		var e0: Vector3 = a + A.call(VR + EPA, i); var e1: Vector3 = a + A.call(VR + EPA, i + 1)
		var z0: Vector3 = d * Z.call(i); var z1: Vector3 = d * Z.call(i + 1); var f := d * 3.0
		q.call(e0 + z0, e1 + z1, e1 + f, e0 + f, k, ra)
		q.call(i0 + z0, i1 + z1, i1 + d * 0.1, i0 + d * 0.1, k2, -ra)
		q.call(i0 + z0, i1 + z1, e1 + z1, e0 + z0, k.lightened(0.12), -d + Vector3.UP * 0.6)

## traverses : seulement autour du regard
func traverser(c: Vector3, dist: float) -> void:
	if traverses == null:
		traverses = MultiMesh.new()
		traverses.transform_format = MultiMesh.TRANSFORM_3D
		RenderingServer.multimesh_set_mesh(traverses.get_rid(), li._forme("traverse", 1))
		var i := MultiMeshInstance3D.new()
		i.material_override = jeu.monde.mat_arbre
		i.multimesh = traverses
		i.custom_aabb = AABB(Vector3(-1e5, -1e3, -1e5), Vector3(2e5, 2e3, 2e5))
		i.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		add_child(i)
	if dist > 420.0:
		traverses.visible_instance_count = 0
		trav_ou = Vector3(1e9, 0, 0)
		return
	if trav_ou.distance_to(c) < 60.0: return
	trav_ou = c
	var T := []
	var R := []
	for v in pa.g.voies:
		var A: Dictionary = li.arret(v.a); var B: Dictionary = li.arret(v.b)
		R.append(points(v))
		for q in v.get("plus", []): for k in range(1, int(q.n)): R.append(trait_plus(v, q, k))
		for q in [[A, v.ca, v.get("ea", 0), true], [B, v.cb, v.get("eb", 0), false]]:
			if Vector2(q[0].x - c.x, q[0].z - c.z).length() > 760.0: continue
			for j in 3:
				var de := decale(v, q[3], j)
				if j == 0 or de != 0.0: for k in int(q[0].n): R.append(_gorge(q[0], k, q[1], q[2], de))
	for g in pa.g.gares: for k in int(g.n): R.append(PackedVector3Array([_sur_quai(g, k, -1), _sur_quai(g, k, 1)]))
	for p in R:
		var reste := 0.4
		for i in p.size() - 1:
			var a: Vector3 = p[i]; var b: Vector3 = p[i + 1]
			var l := a.distance_to(b)
			if a.distance_to(c) > 260.0 + l: reste = 0.4; continue
			var d := (b - a) / l
			var s := Vector3(-d.z, 0, d.x).normalized()
			while reste < l:
				var q := a + d * reste
				if q.distance_to(c) < 260.0: T.append(Transform3D(Basis(d, s.cross(d), s), q + Vector3(0, 0.12, 0)))
				reste += 0.9
			reste -= l
	_poteaux(c)
	if traverses.instance_count < T.size(): traverses.instance_count = T.size() + 400
	for i in T.size(): traverses.set_instance_transform(i, T[i])
	traverses.visible_instance_count = T.size()

var pot: MultiMesh
func _poteaux(c: Vector3) -> void:
	if pot == null:
		pot = MultiMesh.new()
		pot.transform_format = MultiMesh.TRANSFORM_3D
		RenderingServer.multimesh_set_mesh(pot.get_rid(), li._forme("poteau", 1))
		var i := MultiMeshInstance3D.new()
		i.material_override = jeu.monde.mat_arbre
		i.multimesh = pot
		i.custom_aabb = AABB(Vector3(-1e5, -1e3, -1e5), Vector3(2e5, 2e3, 2e5))
		add_child(i)
	var T := []
	for v in pa.g.voies:
		if not v.elec: continue
		var p := points(v)
		var reste := 6.0
		for i in p.size() - 1:
			var a: Vector3 = p[i]; var b: Vector3 = p[i + 1]
			var l := a.distance_to(b)
			var d := (b - a) / maxf(l, 0.01)
			var s := Vector3(-d.z, 0, d.x).normalized()
			while reste < l:
				var q := a + d * reste
				# pas de poteau dans un tunnel
				if q.distance_to(c) < 420.0 and haut(q.x, q.z) < q.y + 2.5: T.append(Transform3D(Basis(Vector3(d.x, 0, d.z).normalized(), Vector3.UP, s), q - s * 0.0 + s * 3.2))
				reste += 34.0
			reste -= l
	if pot.instance_count < T.size(): pot.instance_count = T.size() + 60
	for i in T.size(): pot.set_instance_transform(i, T[i])
	pot.visible_instance_count = T.size()

## une partie d'avant l'agrandissement : chaque voie est retracee entre ses deux gares, sur le vrai terrain, l'une apres l'autre.
## etirer l'ancien trace le faisait onduler et manquer les quais
var refaites := [0, 0]
## la carte s'est etiree : une gare posee au bord de sa ville y revient, au meme endroit de cette ville, au lieu de rester dans les champs
func ramener_gares() -> void:
	var L: Array = pa.g.gares.filter(func(g): return g.has("avant"))
	if L.is_empty(): return
	var C := []      # ou etait le centre de chaque ville
	for v in li.villes: C.append(Carte.d_ou(v.x, v.z))
	var aller := []
	for g in L:
		var a := Vector2(g.avant[0], g.avant[1]); g.erase("avant")
		var t := int(g.get("ville", -1))
		if t < 0 or t >= C.size():
			t = -1; var bd := 2.6
			for i in C.size():
				var d: float = a.distance_to(C[i]) / maxf(60.0, li.villes[i].Rs)
				if String(g.nom).contains(li.villes[i].nom): d *= 0.5
				if d < bd: bd = d; t = i
		if t < 0 or String(g.nom).begins_with("Gare, "): continue
		var v: Dictionary = li.villes[t]
		if a.distance_to(C[t]) > maxf(60.0, v.Rs) * 2.8: continue
		var c: Vector2 = Vector2(v.x, v.z) + a - C[t]
		if c.distance_to(Vector2(g.x, g.z)) > 40.0: aller.append([g, c])
	# celles qui restent prennent leur place, puis chacune des autres cherche la sienne
	for g in pa.g.gares: if not aller.any(func(q): return q[0] == g): _occuper(g)
	for q in aller:
		var g: Dictionary = q[0]; var c: Vector2 = q[1]; var x0: float = g.x; var z0: float = g.z; var mieux := {}
		if g.get("sous", false): mieux = _gare(c.x, c.y, g.ang, float(g.y) - 0.35, int(g.n))
		else:
			for r: float in [0.0, 25.0, 50.0, 80.0, 120.0, 170.0, 230.0, 300.0, 380.0, 470.0, 560.0]:
				var bs := 1e8
				for k in (1 if r == 0.0 else 12):
					var p := c + Vector2(cos(k * TAU / 12.0), sin(k * TAU / 12.0)) * r
					for da: float in [0.0, 0.2, -0.2, 0.45, -0.45, 0.8, -0.8, 1.2, -1.2, 1.57]:
						var n := _note(p.x, p.y, float(g.ang) + da, demi(g))
						if n[0] + absf(da) * 14.0 >= bs: continue
						var e := _gare(p.x, p.y, float(g.ang) + da, n[1], int(g.n))
						if _sans_route(e): bs = n[0] + absf(da) * 14.0; mieux = e
				if mieux.size(): break
		if mieux.size():
			for k in ["x", "z", "y", "ang"]: g[k] = mieux[k]
			g.rase = []; g.ru = []; g.refaire = true
			# sa rue d'acces sera refaite a sa nouvelle place
			for r in pa.g.get("routes", []).duplicate(): if int(r.get("gare", -1)) == int(g.id): pa.g.routes.erase(r)
		print("GARE RAMENEE ", g.nom, " de ", roundi(Vector2(g.x - x0, g.z - z0).length()), " m, a ", roundi(c.distance_to(Vector2(g.x, g.z))), " m de sa place" if mieux.size() else " m : pas de terrain, elle reste")
		_occuper(g)
	change += 1
func voies_a_refaire() -> Array: return pa.g.voies.filter(func(v): return v.get("refaire", false))
func refaire_voies(dire_: Callable) -> void:
	var V := voies_a_refaire()
	refaites = [0, V.size()]
	if V.is_empty(): return
	var ordre: Array = pa.g.voies.duplicate()
	for g in pa.g.gares:
		_occuper(g)
		# toutes ses voies vont se redessiner : la gare prend une vraie avant-gare
		if not g.has("go") and ordre.all(func(v): return v in V or int(v.a) != int(g.id) and int(v.b) != int(g.id)): g.go = go_pour(g)
	pa.g.voies = ordre.filter(func(v): return not v in V)
	change += 1
	var et0 := etapes; etapes = []
	# les plus courtes d'abord : elles prennent les bonnes entrees des gares, les longues ont toute la place pour s'ecarter
	V.sort_custom(func(a, b): return a.long < b.long)
	var rate := 0
	for v in V:
		dire_.call(refaites[0], V.size())
		var A: Dictionary = li.arret(int(v.a)); var B: Dictionary = li.arret(int(v.b))
		if A.is_empty() or B.is_empty(): v.erase("refaire"); pa.g.voies.append(v); refaites[0] += 1; continue
		var R := [{}]; var motifs := []
		var id := WorkerThreadPool.add_task(func():
			for c in [[1, 1], [1, -1], [-1, 1], [-1, -1]]:
				var p := _tracer(A, int(v.ca) * c[0], B, int(v.cb) * c[1], int(v.type))
				if p.ok: R[0] = p; return
				motifs.append(p.get("pourquoi", p.get("raison", "?"))))
		while not WorkerThreadPool.is_task_completed(id): await get_tree().process_frame
		WorkerThreadPool.wait_for_task_completion(id)
		if R[0].is_empty():
			# aucun trace neuf : l'ancien reste, adouci, avec un profil refait pour le terrain
			rate += 1
			var P := points(v); var L := PackedVector2Array()
			var a0 := bout(A, int(v.ca), 0.0, int(v.get("ea", 0))); var b0 := bout(B, int(v.cb), 0.0, int(v.get("eb", 0)))
			for i in P.size(): L.append(Vector2(P[i].x, P[i].z))
			var n := L.size()
			# une gare revenue dans sa ville entraine sa voie sur une longueur en rapport
			var ec := maxf(Vector2(a0.x - P[0].x, a0.z - P[0].z).length(), Vector2(b0.x - P[n - 1].x, b0.z - P[n - 1].z).length())
			var m := mini(maxi(15, int(ec / 4.0)), n / 2)
			for i in m:
				var f := 1.0 - smoothstep(0.0, 1.0, float(i) / m)
				L[i] += (Vector2(a0.x, a0.z) - Vector2(P[0].x, P[0].z)) * f; L[n - 1 - i] += (Vector2(b0.x, b0.z) - Vector2(P[n - 1].x, P[n - 1].z)) * f
			for k in 6: for i in range(2, n - 2): L[i] = L[i] * 0.5 + (L[i - 1] + L[i + 1]) * 0.25
			# des points a ecart regulier : la pente se compte par pas
			L = _regulier(L, 11.0); n = L.size()
			var y := _profil(L, A.y, B.y)
			var t := []; var lo := 0.0
			for i in n:
				t.append_array([snappedf(L[i].x, 0.05), snappedf(y[i] if y.size() == n else haut(L[i].x, L[i].y) + 0.3, 0.05), snappedf(L[i].y, 0.05)])
				if i: lo += L[i].distance_to(L[i - 1])
			v.pts = t; v.long = snappedf(lo, 1.0)
			print("VOIE GARDEE ", v.id, " ", A.get("nom", ""), " - ", B.get("nom", ""), " : ", motifs)
		else:
			var p: Dictionary = R[0]; var t := []
			for q in p.pts: t.append_array([snappedf(q.x, 0.05), snappedf(q.y, 0.05), snappedf(q.z, 0.05)])
			# les doubles voies gardent leur place, en proportion
			var k: float = float(p.long) / maxf(1.0, float(v.long))
			for q in v.get("plus", []): q.a *= k; q.b *= k
			v.pts = t; v.ca = p.ca; v.cb = p.cb; v.ea = p.get("ea", 0); v.eb = p.get("eb", 0); v.long = snappedf(p.long, 1.0)
		v.erase("rase"); v.erase("refaire")
		pa.g.voies.append(v); change += 1; refaites[0] += 1
	etapes = et0
	pa.g.voies = ordre
	change += 1
	print("VOIES retracees ", V.size() - rate, " sur ", V.size(), ", gardees ", rate)
func reprendre() -> void:
	for k in objets.keys(): _effacer(k)
	occ.clear(); sens.clear(); gorges.clear()
	trav_ou = Vector3(1e9, 0, 0)
	ga.fermer_rues()
	for g in pa.g.gares: _occuper(g); _dessiner_gare(g)
	_demeler()
	rases_maj()
	# une maison a cheval sur une voie posee avant s'en va aussi, sans frais
	for v in pa.g.voies:
		var M: Array = maisons_sous(points(v))[0]
		if M.size(): raser(M, int(v.id))
	change += 1
	for v in pa.g.voies: _dessiner_voie(v)
	for v in pa.g.vehicules: if v.has("cons"): garer(v)

## les parties d'avant : les voies empilees au bout d'une gare prennent chacune leur entree, en douceur sur 170 metres
func _demeler() -> void:
	var pris := {}
	for v in pa.g.voies:
		for q in [["a", "ca", "ea"], ["b", "cb", "eb"]]:
			var c := "%d:%d" % [int(v[q[0]]), int(v[q[1]])]
			if not pris.has(c): pris[c] = {}
			var k := int(v.get(q[2], 0))
			if not pris[c].has(k):
				pris[c][k] = true; v[q[2]] = k
				continue
			var g: Dictionary = li.arret(v[q[0]])
			if g.is_empty(): continue
			while pris[c].has(k): k += 1
			pris[c][k] = true
			var de := entree(int(v.get(q[2], 0)))
			v[q[2]] = k
			var d := axe(g); var n: int = v.pts.size() / 3
			var m := mini(15, n / 2)
			for i in m:
				var f := (entree(k) - de) * (1.0 - smoothstep(0.0, 1.0, float(i) / m))
				var j := i if q[0] == "a" else n - 1 - i
				v.pts[j * 3] += -d.y * f
				v.pts[j * 3 + 2] += d.x * f

## --- les maisons ordinaires laissent passer les rails, contre un rachat ---
func maison_en(x: float, z: float) -> Dictionary: return jeu.monde.maison_en(x, z, 3.4)
## toutes les maisons sous une bande de rails ; [liste, vrai si un monument ou une gare gene]
var ou_mur := []        # les cases de l'obstacle rencontre, pour que l'essai suivant passe au large
func maisons_sous(L: Array) -> Array:
	var o := {}; var mur := 0; ou_mur = []
	for i in L.size():
		# un point tous les trois metres : aucun coin de mur ne passe entre deux
		for s in (2 if i < L.size() - 1 else 1):
			var q: Vector3 = L[i] if s == 0 else (L[i] + L[i + 1]) * 0.5
			var h := haut(q.x, q.z)
			# dans un tunnel ou tres haut au-dessus des toits, rien a racheter
			if h - q.y > COUVRE or q.y - h > 24.0: continue
			var M: Array = jeu.monde.maisons_en(q.x, q.z, 3.6)
			if M.is_empty() and s == 0 and drap(q.x, q.z) & 1 and _dur(q.x, q.z): mur += 1; ou_mur.append(Vector2i(int(q.x / 24.0), int(q.z / 24.0)))
			for m in M: if not jeu.monde.est_rase(m.x, m.z): o[m.id] = m
	return [o.values(), mur > 1]
func raser(L: Array, voie: int) -> void:
	for v in pa.g.voies:
		if int(v.id) != voie: continue
		var r: Array = v.get("rase", [])
		for m in L: r.append([snappedf(m.x, 0.01), snappedf(m.z, 0.01), snappedf(m.l, 0.01), snappedf(m.p, 0.01), snappedf(cos(m.a), 0.0001), snappedf(sin(m.a), 0.0001)])
		if r.size(): v.rase = r
	rases_maj()
var maisons_cables := {}   # les maisons du couloir de chaque funiculaire
func rases_maj() -> void:
	var L := []
	for c in maisons_cables: L.append_array(maisons_cables[c])
	L.append_array(maisons_plan)
	for v in pa.g.voies: L.append_array(v.get("rase", []))
	for g in pa.g.gares: L.append_array(g.get("rase", []))
	jeu.monde.raser(L)

## --- agrandir, electrifier, renforcer ---
const ELEC_AN := 1920
const ELEC_PRIX := 95.0
func prix_elec(v: Dictionary) -> float:
	var l: float = v.long
	for i in [v.a, v.b]:
		var g: Dictionary = li.arret(i)
		if g.size(): l += lo(g) * 0.5 * g.n
	return roundf(l * ELEC_PRIX / 100.0) * 100.0
func electrifier(v: Dictionary) -> void:
	pa.payer(prix_elec(v), "build")
	v.elec = true
	_dessiner_voie(v)
	for g in [li.arret(v.a), li.arret(v.b)]: if g.size(): _dessiner_gare(g)
func voies_de(l: Dictionary) -> Array:
	var L := []
	for i in l.arrets.size() - 1:
		for q in itineraire(l.arrets[i], l.arrets[i + 1], 1 if l.get("lgv", false) else 0): if not q[0] in L: L.append(q[0])
	return L
## une ligne fermee laisse une trace : la voie s'endort apres deux ans, et se rouvre pour bien moins cher qu'une neuve
func prix_reveil(v: Dictionary) -> float: return roundf(v.long * float(VOIES[int(v.type)][2]) * 0.15 / 100.0) * 100.0
func sommeil() -> void:
	var U := {}
	for l in pa.g.lignes:
		if l.get("mode", "route") == "rail" and li.vehicules_de(l.id).size(): for v in voies_de(l): U[int(v.id)] = true
	for v in pa.g.voies:
		if U.has(int(v.id)):
			v.vide = 0
			if v.get("dort", false):
				var p := prix_reveil(v)
				v.dort = false
				pa.payer(p, "track")
				pa.notifier("La voie de %s à %s revit : %s de remise en état." % [li.villes[li.ville_en(li.arret(v.a).x, li.arret(v.a).z, 1e9)].nom, li.villes[li.ville_en(li.arret(v.b).x, li.arret(v.b).z, 1e9)].nom, P.eur(p)], "bon")
				_dessiner_voie(v)
		elif not v.get("dort", false):
			v.vide = int(v.get("vide", 0)) + 1
			if int(v.vide) >= 24:
				v.dort = true
				pa.notifier("Aucun train depuis deux ans : la voie de %s rouille. La rouvrir coûtera %s." % [li.villes[li.ville_en(li.arret(v.a).x, li.arret(v.a).z, 1e9)].nom, P.eur(prix_reveil(v))], "mal")
				_dessiner_voie(v)
func prix_type(v: Dictionary, t: int) -> float: return roundf(v.long * (VOIES[t][2] - VOIES[int(v.type)][2]) / 100.0) * 100.0
func renforcer(v: Dictionary, t: int) -> void:
	pa.payer(prix_type(v, t), "build")
	v.type = t
	_dessiner_voie(v)
## la voie sous le doigt
func voie_en(x: float, z: float) -> Dictionary:
	var b := {}; var bd := 9.0
	for v in pa.g.voies:
		var p := points(v)
		for i in range(0, p.size() - 1):
			var a: Vector3 = p[i]; var c: Vector3 = p[i + 1]
			if absf(a.x - x) + absf(a.z - z) > 90.0: continue
			var q := Geometry2D.get_closest_point_to_segment(Vector2(x, z), Vector2(a.x, a.z), Vector2(c.x, c.z))
			var d := q.distance_to(Vector2(x, z))
			if d < bd: bd = d; b = v
	return b
func rayon_de(v: Dictionary) -> float:
	var L := PackedVector2Array()
	for p in points(v): L.append(Vector2(p.x, p.z))
	return _rayon(L)

## la longueur du quai le plus court de la ligne
func quai_min(l: Dictionary) -> float:
	var m := 1e9
	for i in l.get("arrets", []):
		var g: Dictionary = li.arret(i)
		if g.has("gare"): m = minf(m, lo(g))
	return m if m < 1e8 else LONG

func supprimer_gare(g: Dictionary) -> void:
	for v in pa.g.voies.duplicate(): if v.a == g.id or v.b == g.id: supprimer_voie(v)
	_effacer("g%d" % g.id)
	jeu.monde.aplanir("g%d" % g.id, []); jeu.monde.couper("h%d" % g.id, [])
	pa.g.gares.erase(g)
	rases_maj(); ga.fermer_rues()
	li.rou.sans_gare(int(g.id))
func supprimer_voie(v: Dictionary) -> void:
	_effacer("v%d" % v.id)
	pa.g.voies.erase(v)
	jeu.monde.couper("v%d" % v.id, [])
	rases_maj()
	change += 1
	for i in [v.a, v.b]:
		var g: Dictionary = li.arret(i)
		if g.size(): _dessiner_gare(g)
	trav_ou = Vector3(1e9, 0, 0)
	for t in pa.g.vehicules:
		if t.has("cons") and li.vif.get(t.id, {}).get("etat", "") == "route":
			li._cacher(t.id)
			liberer(t)
			garer(t)

func entretien() -> void:
	# voies, gares, par mois
	var l := 0.0; var c := 0.0
	for v in pa.g.voies: l += v.long * (0.15 if v.get("dort", false) else 1.0) * (1.6 if v.elec else 1.0) * (1.0 + 0.5 * v.type)
	for g in pa.g.gares: c += prix_gare(g) * 0.012 / 12.0
	if l > 0: pa.payer(l * 3.2 / 12.0 * li.ech_mois, "track")
	if c > 0: pa.payer(c * li.ech_mois, "stations")
