extends RefCounted
const Carte := preload("res://carte.gd")
## Les gares : les 107 batiments, la pose libre le long d'une rue, les quais de toutes longueurs, les verrieres, les gares souterraines.
const P := preload("res://pieces.gd")
const Rail := preload("res://rail.gd")
const LONGUEURS := [120, 160, 200, 280, 400]
const VOIES_Q := [1, 2, 4, 6, 8]
const FOND := 13.0         # profondeur des quais d'une gare souterraine
const COUR := 31.0         # du batiment a la rue
var rail: Node3D
var li: Node3D
var jeu: Node3D
var pa: Node
var L := {}                # modele -> sa fiche
var ordre := []
var places := {}           # chaque batiment, et ou il est pose

func charger() -> void:
	var j: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://donnees/gares.json"))
	for g in j.gares: L[g.id] = g; ordre.append(g.id)
	for k in j.formes: li.sim.formes[k] = j.formes[k]
	# des quais entre chaque paire de voies, un de chaque cote : le meme dessin pour 2, 4, 6 ou 8 voies
	rail.quais[1] = {"n": 1, "v": [0.0], "demi": 0.0, "q": [4.0]}
	for n: int in [2, 4, 6, 8]:
		var v := []; var q := []; var m := n / 2
		for i in m:
			var c := (i - (m - 1) / 2.0) * 13.0
			v.append(c - 2.5); v.append(c + 2.5); q.append(c - 6.5)
		q.append((m - 1) / 2.0 * 13.0 + 6.5)
		rail.quais[n] = {"n": n, "v": v, "demi": v[-1], "q": q}

## ---------------------------------------------------------------- le choix du modele
func ouvert(id: String, an: int) -> bool:
	var g: Dictionary = L[id]
	return an >= int(g.y0) and (int(g.y1) == 0 or an < int(g.y1))
func ville_de(id: String, nom: String) -> bool:
	return String(L[id].v) != "" and nom in String(L[id].v).split("|")
func du_pays(id: String, reg: String) -> bool:
	var r := String(L[id].reg)
	return r.contains(reg) if r != "" and r != "{}" and r != "null" else String(L[id].r) == reg
## du plus evident au moins evident : la vraie gare de la ville, puis celles de la region, puis les autres
func proposer(x: float, z: float, n := 2, famille := "") -> Array:
	var an: int = pa.an()
	var t: Dictionary = li.villes[li.ville_en(x, z, 1e9)]
	var d := Vector2(t.x - x, t.z - z).length()
	var o := []
	for i in ordre.size():
		var id: String = ordre[i]
		if not ouvert(id, an): continue
		if famille != "" and famille_de(id) != famille: continue
		var s := float(i) * 0.01
		if ville_de(id, t.nom) and d < t.Rs * 2.2: s -= 1000.0
		if du_pays(id, t.reg): s -= 60.0
		if String(L[id].v) != "": s += 40.0
		var pn = L[id].pn
		if pn is Array: s += absf(float(pn[0]) - minf(3.0, n)) * 12.0
		# une ligne neuve se batit au gout du jour
		s += clampf((an - float(L[id].y0) - 45.0) * 0.25, 0.0, 24.0)
		o.append([s, id])
	o.sort_custom(func(u, v): return u[0] < v[0])
	return o.map(func(q): return q[1])
func famille_de(id: String) -> String:
	if int(L[id].y0) >= 1945: return "mod"
	if String(L[id].v) != "" and id != "orange" and not id in ["stcharlesm", "briancon", "lisieux"]: return "gra"
	return "pet"
func modele(g: Dictionary) -> String:
	if g.has("mod") and (L.has(g.mod) or g.mod == "bouche"): return g.mod
	if g.get("sous", false): return "bouche"
	var t: Dictionary = li.villes[li.ville_en(g.x, g.z, 1e9)]
	var C := proposer(g.x, g.z, int(g.n))
	if C.is_empty(): return "h2plm"
	# une petite ville n'a pas la gare Saint-Lazare
	if t.rang >= 2: C = C.filter(func(id): return famille_de(id) != "gra" or ville_de(id, t.nom))
	var r := absi(hash([int(g.x), int(g.z)]))
	if C.is_empty(): return "h2plm"
	return C[0] if ville_de(C[0], t.nom) else C[r % mini(4, C.size())]
func large(id: String) -> float: return 6.0 if id == "bouche" else maxf(18.0, absf(float(L[id].b[1])))

## ---------------------------------------------------------------- l'emprise
func bz(g: Dictionary) -> float: return rail.demi(g) + 6.9
## un terminus : les voies butent sur un quai de tete, le batiment est au bout, face a la rue
const TETE := 13.0
func cul(g: Dictionary) -> bool: return g.get("cul", false)
func bf(g: Dictionary) -> float: return rail.lo(g) * 0.5 + 3.0 + TETE if cul(g) else bz(g)
## la meme gare vue de face : la facade d'un terminus est au bout des voies
func avant(g: Dictionary) -> Dictionary:
	if not cul(g): return g
	var f := g.duplicate(); f.ang = float(g.ang) - PI / 2.0; f.avant = true; f.bu = 0.0
	return f
func sol_y(g: Dictionary) -> float: return g.y + FOND if g.get("sous", false) else float(g.y)
func fin_cour(g: Dictionary) -> float: return bf(g) + (12.0 if modele(g) == "bouche" else COUR)
## [u0, u1, v0, v1] des quais, puis de la cour
func rects(g: Dictionary) -> Array:
	var o := []
	var l: float = rail.lo(g) * 0.5 + 4.0
	var w := large(modele(g)) + 4.0; var bu: float = g.get("bu", 0.0)
	if g.get("avant", false): return [[-w, w, bf(g), fin_cour(g)]]
	if cul(g): return [[-l, bf(g) + 1.0, -rail.demi(g) - 9.0, rail.demi(g) + 9.0], [bf(g), fin_cour(g), -w, w]]
	if not g.get("sous", false): o.append([-l, l, -rail.demi(g) - 9.0, bz(g) + 1.0])
	o.append([bu - w, bu + w, bz(g) - (2.0 if g.get("sous", false) else 0.0), fin_cour(g)])
	return o
func lieu(g: Dictionary, u: float, v: float) -> Vector2:
	var d: Vector2 = rail.axe(g)
	return Vector2(g.x + d.x * u - d.y * v, g.z + d.y * u + d.x * v)
func dans(g: Dictionary, x: float, z: float, m := 0.0) -> bool:
	var d: Vector2 = rail.axe(g); var q := Vector2(x - g.x, z - g.z)
	var u := q.dot(d); var v := q.dot(Vector2(-d.y, d.x))
	for r in rects(g): if u > r[0] - m and u < r[1] + m and v > r[2] - m and v < r[3] + m: return true
	return false
func ici(x: float, z: float, m := 0.0) -> Dictionary:
	for g in pa.g.gares: if absf(g.x - x) + absf(g.z - z) < 420.0 and dans(g, x, z, m): return g
	return {}

## les maisons sous l'emprise, et ce qui bloque vraiment : [maisons, raison]
func dessous(g: Dictionary) -> Array:
	var H := {}; var mur := 0; var eau := 0
	# une gare que l'on agrandit ne se gene pas elle-meme
	var vieille: Dictionary = {}
	for o in pa.g.gares: if g.has("id") and int(o.id) == int(g.id): vieille = o
	var y := sol_y(g)
	for r in rects(g):
		var u: float = r[0]
		while u <= r[1]:
			var v: float = r[2]
			while v <= r[3]:
				var p := lieu(g, u, v)
				if p.x < 100.0 or p.y < 100.0 or p.x > Carte.W - 100.0 or p.y > Carte.H - 100.0: return [[], "C’est au bord de la carte"]
				if rail.haut(p.x, p.y) < 0.7: eau += 1
				var M: Array = jeu.monde.maisons_en(p.x, p.y, 1.2)
				if M.size():
					for m in M: if not jeu.monde.est_rase(m.x, m.z): H[m.id] = m
				elif rail.drap(p.x, p.y) & 1 and not jeu.monde.est_rase(p.x, p.y) and (vieille.is_empty() or not dans(vieille, p.x, p.y, 14.0)):
					var pres: Dictionary = jeu.monde.maison_en(p.x, p.y, 7.0)
					if pres.is_empty(): mur += 1
				v += 5.0
			u += 5.0
	for o in pa.g.gares:
		if o.get("id", -1) == g.get("id", -2): continue
		if Vector2(o.x - g.x, o.z - g.z).length() > 460.0: continue
		for r in rects(g):
			for a in [r[0], (r[0] + r[1]) * 0.5, r[1]]:
				for b in [r[2], (r[2] + r[3]) * 0.5, r[3]]:
					var p := lieu(g, a, b)
					if dans(o, p.x, p.y, 3.0): return [[], "%s est déjà là" % o.nom]
	if eau > 2: return [[], "Il y a de l’eau ici"]
	if mur > 3: return [[], "Un monument ou un grand bâtiment est ici"]
	# une voie deja posee ne passe pas sous les quais
	if not g.get("sous", false):
		for u in range(-int(rail.lo(g) / 2.0), int(rail.lo(g) / 2.0) + 1, 10):
			for v in [-rail.demi(g), 0.0, rail.demi(g), rail.demi(g) if cul(g) else bz(g) + 12.0]:
				var p := lieu(g, u, v)
				var q: Array = rail.rail_pres(p.x, p.y, 5.0)
				if q.size() and absf(q[1] - y) < 7.0: return [[], "Une voie ferrée passe déjà ici"]
	return [H.values(), ""]
## les rues que la gare recouvre : { rue : vrai }
func rues(g: Dictionary) -> Dictionary:
	var o := {}
	if not li.re.pret: return o
	for r in rects(g):
		var v: float = r[2] + 1.0
		while v < r[3]:
			for q in li.re.croiser(lieu(g, r[0], v), lieu(g, r[1], v)): o[q[0]] = true
			v += 9.0
		for u in [r[0], (r[0] + r[1]) * 0.5, r[1]]:
			for q in li.re.croiser(lieu(g, u, r[2]), lieu(g, u, r[3])): o[q[0]] = true
	return o

## ---------------------------------------------------------------- la pose : le long de la rue touchee
## o : {n, lq, mod, sous, tour (quarts de tour en plus), cote (1 ou -1), libre}
func plan(x: float, z: float, o: Dictionary) -> Dictionary:
	var base := {"n": int(o.get("n", 2)), "lq": int(o.get("lq", 120)), "sous": o.get("sous", false), "mod": o.get("mod", ""), "style": 2 if pa.an() >= 1950 else 1, "pax": 0.0, "servi": false, "niv": 0, "gare": true, "x": x, "z": z, "y": 0.0, "ang": 0.0}
	if base.mod == "": base.erase("mod")
	if not base.sous: base.erase("sous")
	if o.get("cul", false) and not base.has("sous"): base.cul = true
	base.mod = modele(base)
	base.go = rail.go_pour(base)
	var q: Dictionary = li.re.accrocher(x, z, 90.0) if li.re.pret else {}
	var fin := fin_cour(base)
	var meilleur := {}; var bs := 1e18; var non := ""
	var tour: float = float(o.get("tour", 0.0))
	var C := []
	if q.size() and not o.get("libre", false):
		var t := Vector2(q.dir.x, q.dir.z).normalized(); var nn := Vector2(-t.y, t.x)
		var pr := Vector2(q.p.x, q.p.z); var la: float = li.re.largeur(int(q.e)) + 1.6
		var s0 := 1.0 if (Vector2(x, z) - pr).dot(nn) >= 0.0 else -1.0
		if o.has("cote"): s0 *= float(o.cote)
		for s: float in ([s0] if o.has("cote") else [s0, -s0]):
			for gl: float in [0.0, 14.0, -14.0, 28.0, -28.0]:
				for el: float in [0.0, 5.0, 11.0]:
					var c := pr + t * gl + nn * s * (la + fin + el)
					# la facade regarde la rue
					var f := -nn * s
					C.append([c, atan2(f.y, f.x) if cul(base) else atan2(-f.x, f.y), absf(gl) * 0.25 + el * 0.5 + (0.0 if s == s0 else 9.0), q.p.y + 0.1])
	else:
		for k in 24: C.append([Vector2(x, z), k * TAU / 24.0, 0.0, 1e9])
	for c in C:
		var g := base.duplicate()
		g.ang = snappedf(wrapf(c[1] + tour * PI / 12.0, -PI, PI), 0.0001)
		g.x = snappedf(c[0].x, 0.1); g.z = snappedf(c[0].y, 0.1)
		var y: float = c[3]
		var hi := -1e9; var lo := 1e9; var mo := 0.0; var nb := 0
		for r in rects(g):
			for a in 7:
				for b in 4:
					var p := lieu(g, lerpf(r[0], r[1], a / 6.0), lerpf(r[2], r[3], b / 3.0))
					var h: float = rail.haut(p.x, p.y)
					hi = maxf(hi, h); lo = minf(lo, h); mo += h; nb += 1
		if y > 1e8: y = lerpf(mo / nb, hi, 0.35)
		y = maxf(y, 1.4)
		if g.get("sous", false):
			# la voute reste sous le point le plus bas au-dessus des quais : le lit d'une riviere, par exemple
			var d_: Vector2 = rail.axe(g); var ln: float = rail.lo(g) * 0.5 + 60.0
			for a in 13:
				for b: float in [-1.0, 0.0, 1.0]:
					var u := lerpf(-ln, ln, a / 12.0); var v: float = b * (rail.demi(g) + 9.0)
					y = minf(y, rail.haut(g.x + d_.x * u - d_.y * v, g.z + d_.y * u + d_.x * v) + 2.5)
			y = maxf(y, -9.0)
		g.y = snappedf(y + 0.15 - (FOND if g.get("sous", false) else 0.0), 0.05)
		var ec := maxf(hi - y, y - lo)
		if ec > 15.0:
			if non == "": non = "Le terrain est trop en pente ici"
			continue
		var de := dessous(g)
		if de[1] != "": non = de[1]; continue
		var ru := rues(g)
		var gros := 0
		var mienne := false
		for e in ru:
			if e >= li.re.ne: mienne = true
			elif li.re.rang(e) <= 1: gros += 1
		if mienne: non = "Une de tes routes passe ici"; continue
		var s: float = c[2] + de[0].size() * 1.2 + ru.size() * 5.0 + gros * 30.0 + ec * 1.4
		if s < bs:
			bs = s
			meilleur = {"ok": true, "g": g, "maisons": de[0], "rues": ru.keys(), "terre": ec}
	if meilleur.is_empty(): return {"ok": false, "pourquoi": non if non else "Pas de place ici", "x": x, "z": z}
	var m: Dictionary = meilleur
	m.items = [["Gare et quais", prix(m.g)]]
	var ma := 0.0
	for h in m.maisons: ma += h.prix
	if m.maisons.size(): m["items"].append(["%d bâtiment%s racheté%s" % [m.maisons.size(), ("s" if m.maisons.size() > 1 else ""), ("s" if m.maisons.size() > 1 else "")], ma])
	if m.terre > 2.5: m["items"].append(["Terrassement", roundf(m.terre * rail.lo(m.g) * 14.0 / 100.0) * 100.0])
	m.prix = 0.0
	for i in m["items"]: m.prix += i[1]
	m.g.achats = {"maisons": m.maisons, "rues": m.rues, "prix": m.prix - m["items"][0][1]}
	if m.prix > pa.g.argent: m.ok = false; m.pourquoi = "Il manque %s" % P.eur(m.prix - pa.g.argent)
	return m
func prix(g: Dictionary) -> float:
	var id := modele(g)
	var b := 26000.0 if id == "bouche" else 30000.0 + large(id) * 900.0 + (60000.0 if famille_de(id) == "gra" else 0.0)
	var q: float = int(g.n) * (9000.0 + rail.lo(g) * 130.0)
	return roundf((b + q * (3.6 if g.get("sous", false) else 1.0)) / 1000.0) * 1000.0
## enregistre maisons et rues avec la gare : supprimer ou annuler les rend
func inscrire(g: Dictionary) -> void:
	var a: Dictionary = g.get("achats", {})
	g.erase("achats")
	g.rase = a.get("maisons", []).map(func(m): return [snappedf(m.x, 0.01), snappedf(m.z, 0.01), snappedf(m.l, 0.01), snappedf(m.p, 0.01), snappedf(cos(m.a), 0.0001), snappedf(sin(m.a), 0.0001)])
	g.ru = a.get("rues", [])
var fermees := {}          # rue -> son rang d'origine
func fermer_rues() -> void:
	for e in fermees: li.re.rouvrir(e, fermees[e])
	fermees.clear()
	for g in pa.g.gares:
		if g.get("refaire", false): g.ru = rues(g).keys(); g.erase("refaire")
		for e in g.get("ru", []):
			var i := int(e)
			if fermees.has(i) or i >= li.re.rues.size() / 8: continue
			fermees[i] = li.re.rues[i * 8 + 4]
			li.re.couper(i)
	li.ver += 1

## ---------------------------------------------------------------- agrandir : plus de voies, quais plus longs
func plus_de_voies(g: Dictionary) -> int:
	var i := VOIES_Q.find(int(g.n))
	return VOIES_Q[i + 1] if i >= 0 and i < VOIES_Q.size() - 1 else 0
func plus_long(g: Dictionary) -> int:
	for l in LONGUEURS: if l > rail.lo(g) + 1.0: return l
	return 0
## ce que donnerait la gare agrandie, sans rien toucher
func essai(g: Dictionary, n: int, lq: int) -> Dictionary:
	var q := g.duplicate(true)
	var d: Vector2 = rail.axe(g); var c := Vector2(-d.y, d.x)
	if n != int(g.n):
		# les voies neuves se posent derriere, le batiment ne bouge pas
		var e: float = rail.quais[n].demi - rail.demi(g)
		q.n = n; q.ev = float(g.get("ev", 0.0)) + e
		if cul(g): q.ev = float(g.get("ev", 0.0))
		else: q.x = g.x - c.x * e; q.z = g.z - c.y * e
	var cotes := [0, 0]
	for v in pa.g.voies:
		if int(v.a) == int(g.id): cotes[0 if int(v.ca) < 0 else 1] += 1
		if int(v.b) == int(g.id): cotes[0 if int(v.cb) < 0 else 1] += 1
	var dl: float = float(lq) - rail.lo(g)
	if dl > 0.0:
		q.lq = lq
		# du cote sans voie d'abord : les aiguilles d'en face ne bougent pas
		var s := 0.0
		if cotes[0] == 0 and cotes[1] > 0: s = -1.0
		elif cotes[1] == 0 and cotes[0] > 0: s = 1.0
		q.x += d.x * s * dl * 0.5; q.z += d.y * s * dl * 0.5
		q.bu = float(g.get("bu", 0.0)) - s * dl * 0.5
		q.pousse = 0.0 if s != 0.0 else dl * 0.5
		if cul(g):
			# le batiment de tete ne bouge pas : les quais s'allongent vers la ligne
			q.x = g.x - d.x * dl * 0.5; q.z = g.z - d.y * dl * 0.5; q.bu = 0.0; q.pousse = dl if cotes[0] else 0.0
	q.x = snappedf(q.x, 0.1); q.z = snappedf(q.z, 0.1)
	var r := {"ok": false, "g": q, "pourquoi": ""}
	var de := dessous(q)
	if de[1] != "": r.pourquoi = de[1]; return r
	var hi := 0.0
	for u in range(-int(rail.lo(q) / 2.0), int(rail.lo(q) / 2.0) + 1, 12): for v in [-rail.demi(q) - 8.0, 0.0]:
		var p := lieu(q, u, v)
		hi = maxf(hi, absf(rail.haut(p.x, p.y) - sol_y(q)))
	if hi > 16.0 and not q.get("sous", false): r.pourquoi = "Le terrain est trop en pente à côté"; return r
	# plus de voies a quai : l'avant-gare s'allonge, la ligne se raccorde un peu plus loin
	if n != int(g.n) and not q.get("sous", false):
		var ng: float = maxf(rail.go(g), rail.go_pour(q))
		if ng > rail.go(g) + 1.0: q.pousse = float(q.get("pousse", 0.0)) + ng - rail.go(g); q.go = ng
	# une voie qui tourne juste apres les quais ne laisse pas la place
	if q.get("pousse", 0.0) > 0.0:
		r.voies = {}
		for v in pa.g.voies:
			for k in [["a", "ca", "ea"], ["b", "cb", "eb"]]:
				if int(v[k[0]]) != int(g.id): continue
				var w := _raccorder(q, v, k[0] == "a", int(v[k[1]]), int(v.get(k[2], 0)))
				if w.is_empty(): r.pourquoi = "La voie tourne trop près des quais pour les allonger"; return r
				r.voies[int(v.id)] = w
	r.maisons = de[0]; r.rues = rues(q).keys()
	var ma := 0.0
	for h in de[0]: ma += h.prix
	r.prix = maxf(9000.0, prix(q) - prix(g)) + ma
	r.ok = r.prix <= pa.g.argent
	if not r.ok: r.pourquoi = "Il manque %s" % P.eur(r.prix - pa.g.argent)
	return r
## le debut de la voie est redessine jusqu'au nouveau bout des quais
func _raccorder(g: Dictionary, v: Dictionary, debut: bool, cote: int, ent: int) -> Array:
	var o: Array = v.pts.duplicate(); var n := o.size() / 3
	var T := []
	for i in n: T.append(Vector3(o[i * 3], o[i * 3 + 1], o[i * 3 + 2]))
	if not debut: T.reverse()
	var b: Vector3 = rail.bout(g, cote, 0.0, ent)
	var k := 0
	while k < n - 4 and Vector2(T[k].x - b.x, T[k].z - b.z).length() < float(g.pousse) + 70.0 or k < 6: k += 1
	if k >= n - 4: return []
	var d: Vector2 = rail.axe(g) * cote; var fi: Vector3 = (T[k + 1] - T[k - 1]).normalized()
	var de := Vector2(T[k].x - b.x, T[k].z - b.z)
	if de.dot(d) < 20.0: return []
	var l := de.length()
	var A := []; var m := maxi(4, roundi(l / 12.0))
	for i in m: A.append(b.bezier_interpolate(b + Vector3(d.x, 0, d.y) * l * 0.36, T[k] - fi * l * 0.36, T[k], float(i) / m))
	for i in A.size(): A[i].y = lerpf(b.y, T[k].y, smoothstep(0.12, 1.0, float(i) / m))
	A.append_array(T.slice(k))
	var P2 := PackedVector2Array(A.map(func(p): return Vector2(p.x, p.z)))
	if rail._rayon(P2) < 38.0 and rail._rayon(P2) < rail._rayon(PackedVector2Array(T.map(func(p): return Vector2(p.x, p.z)))) - 1.0: return []
	if not debut: A.reverse()
	var r := []
	for p in A: r.append_array([snappedf(p.x, 0.05), snappedf(p.y, 0.05), snappedf(p.z, 0.05)])
	return r
func agrandir(g: Dictionary, r: Dictionary) -> void:
	pa.payer(r.prix, "build")
	var q: Dictionary = r.g
	for k in ["x", "z", "n", "ev", "bu", "lq", "go"]: if q.has(k): g[k] = q[k]
	var ra: Array = g.get("rase", [])
	for m in r.maisons: ra.append([snappedf(m.x, 0.01), snappedf(m.z, 0.01), snappedf(m.l, 0.01), snappedf(m.p, 0.01), snappedf(cos(m.a), 0.0001), snappedf(sin(m.a), 0.0001)])
	g.rase = ra
	var ru: Array = g.get("ru", [])
	for e in r.rues: if not ru.any(func(i): return int(i) == int(e)): ru.append(e)
	g.ru = ru
	for v in pa.g.voies: if r.get("voies", {}).has(int(v.id)): v.pts = r.voies[int(v.id)]
	rail.refaire_gare(g)

## ---------------------------------------------------------------- le dessin
const FIL := [[1800, "3f5f52", "2f4a40", "c9b183"], [1935, "8f8a7c", "6f6b60", "d8d2c2"], [1975, "8d99a3", "5f6b75", "dfe5e8"]]
static func _c(h: String, a := 1.0) -> Color:
	var k := Color(h)
	return Color(k.r, k.g, k.b, a)
class Trait:
	## un dessin dans le repere de la gare : u le long des quais, v vers la ville
	var m := Rail.Maille.new()
	func bloc(c: Vector3, t: Vector3, r: float, k: Color, b := Basis.IDENTITY) -> void:
		var h := t * 0.5
		r = minf(r, minf(h.x, minf(h.y, h.z)))
		var o := m.P_.size()
		for j in 6:
			var la: float = -PI / 2.0 + PI * [0.0, 0.22, 0.42, 0.58, 0.78, 1.0][j]
			for i in 12:
				var lo: float = TAU * ([0.0, 0.5, 1.0][i % 3] * 0.25 + float(i / 3) * 0.25)
				var n := Vector3(cos(la) * cos(lo), sin(la), cos(la) * sin(lo))
				var q: int = i / 3
				var s := Vector3(1.0 if q == 0 or q == 3 else -1.0, 1.0 if j > 2 else -1.0, 1.0 if q < 2 else -1.0)
				m.P_.append(c + b * (n * r + s * (h - Vector3(r, r, r))))
				m.N.append(b * n); m.C.append(k)
		for j in 5:
			for i in 12:
				var a := o + j * 12 + i; var e := o + j * 12 + (i + 1) % 12
				m.I.append_array(PackedInt32Array([a, a + 12, e + 12, a, e + 12, e]))
		for q in [[0, true], [60, false]]:
			for i in range(1, 11):
				if q[1]: m.I.append_array(PackedInt32Array([o + q[0], o + q[0] + i, o + q[0] + i + 1]))
				else: m.I.append_array(PackedInt32Array([o + q[0], o + q[0] + i + 1, o + q[0] + i]))
	func tube(a: Vector3, b: Vector3, r: float, k: Color, n := 8, r2 := -1.0) -> void:
		if r2 < 0.0: r2 = r
		var d := (b - a).normalized()
		var x := d.cross(Vector3.UP if absf(d.y) < 0.9 else Vector3.RIGHT).normalized(); var y := d.cross(x)
		var o := m.P_.size()
		for i in n:
			var e := x * cos(TAU * i / n) + y * sin(TAU * i / n)
			m.P_.append(a + e * r); m.N.append(e); m.C.append(k)
			m.P_.append(b + e * r2); m.N.append(e); m.C.append(k)
		for i in n:
			var p := o + i * 2; var q := o + ((i + 1) % n) * 2
			m.I.append_array(PackedInt32Array([p, q, q + 1, p, q + 1, p + 1]))
	## une face vue des deux cotes
	func nappe(a: Vector3, b: Vector3, c: Vector3, d: Vector3, k: Color) -> void:
		m.quad(a, b, c, d, k); m.quad(d, c, b, a, k)
	## un ruban plein, profil [v, y] tire le long des quais
	func barre(u0: float, u1: float, prof: Array, k: Color, fin := true) -> void:
		var n := prof.size()
		for i in n:
			var a: Vector2 = prof[i]; var b: Vector2 = prof[(i + 1) % n]
			m.quad(Vector3(u0, a.y, a.x), Vector3(u1, a.y, a.x), Vector3(u1, b.y, b.x), Vector3(u0, b.y, b.x), k)
		if fin:
			var ce := Vector2.ZERO
			for q in prof: ce += q / n
			for i in n:
				var a: Vector2 = prof[i]; var b: Vector2 = prof[(i + 1) % n]
				m.quad(Vector3(u0, ce.y, ce.x), Vector3(u0, a.y, a.x), Vector3(u0, b.y, b.x), Vector3(u0, ce.y, ce.x), k)
				m.quad(Vector3(u1, ce.y, ce.x), Vector3(u1, b.y, b.x), Vector3(u1, a.y, a.x), Vector3(u1, ce.y, ce.x), k)

func _fil(an: int) -> Array:
	var o: Array = FIL[0]
	for f in FIL: if an >= f[0]: o = f
	return o.slice(1)
## l'annee du decor : celle ou la gare a ete batie, rajeunie quand on l'agrandit
func an_de(g: Dictionary) -> int: return int(g.get("an", int(L[modele(g)].y0) if L.has(modele(g)) else pa.an()))
func haut_quai(g: Dictionary) -> float: return 0.62 if an_de(g) < 1970 else 0.86

## rend les noeuds et les formes, a mettre dans objets
func dessiner(g: Dictionary, reve := 0) -> Array:
	var d: Vector2 = rail.axe(g)
	var D := Vector3(d.x, 0, d.y); var S := Vector3(-d.y, 0, d.x)
	var tf := Transform3D(Basis(D, Vector3.UP, S), Vector3(g.x, g.y, g.z))
	var o := []
	var gros := Trait.new(); var fin := Trait.new()
	var T_ := [[gros, 14000.0, tf], [fin, 900.0, tf]]
	if g.get("sous", false): _dessous_terre(g, gros, fin)
	else: _sol(g, gros); _quais(g, gros, fin); _couvert(g, gros, fin)
	var F_ := avant(g); var tv := tf
	if cul(g):
		tv = Transform3D(Basis(-S, Vector3.UP, D), Vector3(g.x, g.y, g.z))
		var g2 := Trait.new(); var f2 := Trait.new()
		_cour(F_, g2, f2, g); T_.append_array([[g2, 14000.0, tv], [f2, 900.0, tv]])
	else: _cour(g, gros, fin, g)
	for q in T_:
		var am: ArrayMesh = q[0].m.fini()
		if am.get_surface_count() == 0: continue
		am.surface_set_material(0, jeu.monde.mat_gare)
		var n := MeshInstance3D.new()
		n.mesh = am; n.transform = q[2]
		n.visibility_range_end = q[1]
		n.set_instance_shader_parameter("dedans", 1.0 if g.get("sous", false) else 0.0)
		n.set_instance_shader_parameter("reve", float(reve))
		rail.add_child(n)
		o.append(n)
	var id := modele(g)
	if id != "bouche":
		var t2 := tv.translated_local(Vector3(F_.get("bu", 0.0), sol_y(g) - g.y, bf(g)))
		for f in ["gb_" + id, "gb2_" + id]:
			if not li.sim.formes.has(f): continue
			for q in ([[0, 0.0, 420.0], [1, 420.0, 0.0]] if f.begins_with("gb_") else [[0, 0.0, 420.0]]):
				var i := RenderingServer.instance_create2(li._forme(f, q[0]), rail.get_world_3d().scenario)
				RenderingServer.instance_geometry_set_material_override(i, jeu.monde.mat_gare.get_rid())
				RenderingServer.instance_geometry_set_shader_parameter(i, "reve", float(reve))
				RenderingServer.instance_geometry_set_visibility_range(i, q[1], q[2], 0.0, 0.0, RenderingServer.VISIBILITY_RANGE_FADE_DISABLED)
				RenderingServer.instance_set_transform(i, t2)
				places[i] = t2
				o.append(i)
	if reve == 0: o.append_array(_noms(g, tf, F_, tv))
	return o

func _coins(r: Array, ra: float, n := 6) -> PackedVector2Array:
	var o := PackedVector2Array()
	for q in 4:
		var c: Vector2 = [Vector2(r[1] - ra, r[3] - ra), Vector2(r[0] + ra, r[3] - ra), Vector2(r[0] + ra, r[2] + ra), Vector2(r[1] - ra, r[2] + ra)][q]
		for k in n + 1: o.append(c + Vector2.from_angle(PI / 2.0 * (q + float(k) / n)) * ra)
	return o
## une dalle aux coins ronds ; autour, le talus descend au vrai sol, ou un mur de pierre retient la colline
func _dalle(g: Dictionary, t: Trait, r: Array, y: float, k: Color, mur := true) -> void:
	var RI := _coins(r, 5.0)
	var ce := Vector3((r[0] + r[1]) * 0.5, y, (r[2] + r[3]) * 0.5)
	var P2 := PackedVector2Array()
	# le contour est coupe tous les huit metres : le talus suit le terrain
	for i in RI.size():
		var a := RI[i]; var b := RI[(i + 1) % RI.size()]
		var n := maxi(1, ceili(a.distance_to(b) / 8.0))
		for j in n: P2.append(a.lerp(b, float(j) / n))
	var n := P2.size()
	for i in n:
		var a := P2[i]; var b := P2[(i + 1) % n]
		t.m.quad(ce, Vector3(a.x, y, a.y), Vector3(b.x, y, b.y), ce, k)
	if not mur: return
	# la dalle s'ouvre la ou les voies sortent : pas de mur en travers des rails
	var saute := PackedByteArray(); saute.resize(n)
	if r == rects(g)[0] and not g.get("avant", false):
		for c: int in [-1, 1]:
			var e_: Array = rail.eventail(g, c)
			if e_.is_empty(): continue
			for i in n:
				var a := P2[i]; var b := P2[(i + 1) % n]; var lim: float = rail.lo(g) * 0.5 + 3.8
				if a.x * c > lim and b.x * c > lim: saute[i] = 1
	_bords(g, t, P2, y, ce, saute)
## le tour d'une dalle : talus d'herbe vers le bas, mur de pierre contre la colline
func _bords(g: Dictionary, t: Trait, P2: PackedVector2Array, y: float, ce: Vector3, saute: PackedByteArray) -> void:
	var n := P2.size()
	var herbe: Color = jeu.monde.teinte(g.x, g.z); herbe = herbe.linear_to_srgb(); herbe.a = 1.0
	var pierre := _c("cfc3a6", 0.1); var cha := _c("e6dcc4")
	var E := []
	for i in n:
		var a := P2[i if saute[(i + n - 1) % n] else (i + n - 1) % n]; var b := P2[i if saute[i] else (i + 1) % n]
		var no := Vector2(b.y - a.y, a.x - b.x).normalized()
		if no.dot(P2[i] - Vector2(ce.x, ce.z)) < 0.0: no = -no
		var w := lieu(g, P2[i].x + no.x * 1.0, P2[i].y + no.y * 1.0)
		var h: float = rail.haut(w.x, w.y) - g.y
		var el := clampf((y - h) * 1.35 + 0.6, 0.6, 12.0)
		var w2 := lieu(g, P2[i].x + no.x * el, P2[i].y + no.y * el)
		E.append([h, P2[i] + no * el, rail.haut(w2.x, w2.y) - g.y - 0.15, no])
	for i in n:
		if saute[i]: continue
		var a := P2[i]; var b := P2[(i + 1) % n]; var p: Array = E[i]; var q: Array = E[(i + 1) % n]
		var hm := maxf(p[0], q[0])
		if hm > y + 0.7:
			# la colline est plus haute : mur de soutenement et son chaperon
			var h0 := maxf(p[0], y) + 0.35; var h1 := maxf(q[0], y) + 0.35
			t.m.quad(Vector3(a.x, y - 0.2, a.y), Vector3(a.x, h0, a.y), Vector3(b.x, h1, b.y), Vector3(b.x, y - 0.2, b.y), pierre)
			var o0: Vector2 = a + p[3] * 0.7; var o1: Vector2 = b + q[3] * 0.7
			t.m.quad(Vector3(a.x, h0, a.y), Vector3(o0.x, h0, o0.y), Vector3(o1.x, h1, o1.y), Vector3(b.x, h1, b.y), cha)
			t.m.quad(Vector3(o0.x, h0, o0.y), Vector3(o0.x, h0 - 0.8, o0.y), Vector3(o1.x, h1 - 0.8, o1.y), Vector3(o1.x, h1, o1.y), cha)
		elif hm < y - 5.0:
			# un grand vide : le mur descend tout droit
			var bas := minf(minf(p[2], q[2]), hm) - 1.0
			t.m.quad(Vector3(a.x, bas, a.y), Vector3(a.x, y, a.y), Vector3(b.x, y, b.y), Vector3(b.x, bas, b.y), pierre)
			t.m.quad(Vector3(b.x, bas, b.y), Vector3(b.x, y, b.y), Vector3(a.x, y, a.y), Vector3(a.x, bas, a.y), pierre)
		else: t.nappe(Vector3(a.x, y, a.y), Vector3(p[1].x, minf(y - 0.05, p[2]), p[1].y), Vector3(q[1].x, minf(y - 0.05, q[2]), q[1].y), Vector3(b.x, y, b.y), herbe)

## le terrain des aiguillages, des quais jusqu'a la ligne : a plat, avec ses talus et ses murs
func _aiguillages(g: Dictionary, t: Trait) -> void:
	for c: int in [-1, 1]:
		var e: Array = rail.eventail(g, c)
		if e.is_empty(): continue
		var B := PackedVector2Array(); var H := PackedVector2Array(); var l: float = rail.lo(g) * 0.5 + 3.0
		for i in 21:
			var f := i / 20.0; var q: Vector2 = rail.eventail_a(e, f); var u: float = lerpf(l, rail.lo(g) * 0.5 + rail.go(g) + 0.5, f) * c
			B.append(Vector2(u, q.x)); H.append(Vector2(u, q.y))
		if c < 0: var z := B; B = H; H = z
		var k := _c("a8926f")
		for i in 20: t.m.quad(Vector3(B[i].x, -0.12, B[i].y), Vector3(B[i + 1].x, -0.12, B[i + 1].y), Vector3(H[i + 1].x, -0.12, H[i + 1].y), Vector3(H[i].x, -0.12, H[i].y), k)
		H.reverse(); B.append_array(H)
		var sa := PackedByteArray(); sa.resize(42); sa[20] = 1; sa[41] = 1
		var m := (B[10] + B[31]) * 0.5
		_bords(g, t, B, -0.12, Vector3(m.x, -0.12, m.y), sa)
func _rails(g: Dictionary, t: Trait) -> void:
	var l: float = rail.lo(g) * 0.5; var fe := _c("d3d9e0"); var ba := _c("b29b7c")
	for k in int(g.n):
		var v: float = rail.voie_v(g, k)
		t.barre(-l - 2.0, l + 2.0, [Vector2(v - 2.2, -0.3), Vector2(v - 1.7, 0.02), Vector2(v + 1.7, 0.02), Vector2(v + 2.2, -0.3)], ba)
		for s: float in [-0.74, 0.74]: t.barre(-l, l, [Vector2(v + s - 0.10, 0.10), Vector2(v + s - 0.05, 0.34), Vector2(v + s + 0.05, 0.34), Vector2(v + s + 0.10, 0.10)], fe, false)
func _sol(g: Dictionary, t: Trait) -> void:
	_dalle(g, t, rects(g)[0], -0.10, _c("a8926f"))
	_aiguillages(g, t)
	_rails(g, t)

## largeur utile de chaque quai : [v0, v1]
func _larg(g: Dictionary) -> Array:
	var o := []; var Q: Array = rail.quais[int(g.n)].q
	for i in Q.size():
		var q: float = Q[i]
		o.append([q - 2.45, bz(g) + 0.4 if i == Q.size() - 1 and not g.get("sous", false) and not cul(g) else q + 2.45])
	return o
func _quais(g: Dictionary, t: Trait, f: Trait) -> void:
	var an := an_de(g); var l: float = rail.lo(g) * 0.5; var h := haut_quai(g); var F := _fil(an)
	var dal := _c("cdbf9f" if an < 1935 else "b9b4a8" if an < 1975 else "c6c4bd", 0.7); var nez := _c("e9e0ca"); var fa := _c("b9a985", 0.1) if an < 1935 else _c("b5b0a4")
	var B := _larg(g)
	for i in B.size():
		var a: float = B[i][0]; var b: float = B[i][1]
		var fond: bool = i == B.size() - 1
		var d0: bool = i > 0; var d1: bool = not fond        # cotes qui bordent une voie
		if B.size() == 1: d0 = true
		if int(g.n) > 1 and fond: d0 = true
		if i == 0 and int(g.n) > 1: d0 = false; d1 = true
		# les bouts du quai descendent en pente douce
		for z in ([[-l + 6.0, l + 3.0, h, h], [-l, -l + 6.0, 0.05, h]] if cul(g) else [[-l + 6.0, l - 6.0, h, h], [-l, -l + 6.0, 0.05, h], [l - 6.0, l, h, 0.05]]):
			var y0: float = z[2]; var y1: float = z[3]
			t.m.quad(Vector3(z[0], y0, a), Vector3(z[1], y1, a), Vector3(z[1], y1, b), Vector3(z[0], y0, b), dal)
			for e in [[a, d0, -1.0], [b, d1, 1.0]]:
				if fond and e[2] > 0.0 and not g.get("sous", false) and not cul(g): continue
				var p0 := Vector3(z[0], -0.2, e[0]); var p1 := Vector3(z[1], -0.2, e[0])
				if e[2] < 0.0: t.m.quad(p1, p0, Vector3(z[0], y0, e[0]), Vector3(z[1], y1, e[0]), fa)
				else: t.m.quad(p0, p1, Vector3(z[1], y1, e[0]), Vector3(z[0], y0, e[0]), fa)
				if not e[1]: continue
				# le nez de quai arrondi, puis la bande qu'on ne depasse pas
				if z[2] == z[3]:
					var c: float = e[0] - e[2] * 0.24
					t.barre(z[0], z[1], [Vector2(c - 0.34, h - 0.14), Vector2(c - 0.36, h + 0.01), Vector2(c - 0.28, h + 0.07), Vector2(c + 0.28, h + 0.07), Vector2(c + 0.36, h + 0.01), Vector2(c + 0.34, h - 0.14)], nez)
					if an >= 1955:
						var w: float = e[0] - e[2] * 0.95
						t.m.quad(Vector3(z[0], h + 0.02, w - 0.16), Vector3(z[1], h + 0.02, w - 0.16), Vector3(z[1], h + 0.02, w + 0.16), Vector3(z[0], h + 0.02, w + 0.16), _c("f2d24a") if an >= 1975 else _c("f6f2e6"))
		_meubler(g, f, a, b, i, fond, h, an, F)
	if cul(g):
		# le quai de tete relie tous les quais : on marche de plain-pied jusqu'au batiment
		var va: float = -rail.demi(g) - 8.0; var vb: float = rail.demi(g) + 8.0; var ua := l + 2.4; var ub := bf(g) + 0.5
		t.m.quad(Vector3(ua, h, va), Vector3(ub, h, va), Vector3(ub, h, vb), Vector3(ua, h, vb), dal)
		t.m.quad(Vector3(ua, -0.2, va), Vector3(ua, h, va), Vector3(ua, h, vb), Vector3(ua, -0.2, vb), fa); t.m.quad(Vector3(ua, -0.2, vb), Vector3(ua, h, vb), Vector3(ua, h, va), Vector3(ua, -0.2, va), fa)
		for s: float in [-1.0, 1.0]:
			var v: float = vb if s > 0.0 else va
			t.m.quad(Vector3(ua, -0.2, v), Vector3(ub, -0.2, v), Vector3(ub, h, v), Vector3(ua, h, v), fa); t.m.quad(Vector3(ua, h, v), Vector3(ub, h, v), Vector3(ub, -0.2, v), Vector3(ua, -0.2, v), fa)
		var v := va + 6.0
		while v < vb - 4.0:
			f.bloc(Vector3(ua + 6.5, h + 0.42, v), Vector3(0.7, 0.16, 2.4), 0.07, _c("a87452")); f.bloc(Vector3(ua + 6.5, h + 0.18, v), Vector3(0.5, 0.36, 1.8), 0.08, _c("5f6b6e"))
			v += 9.0
	# les voies sans suite s'arretent sur un heurtoir
	for s in [-1, 1]:
		if g.has("id") and not (s > 0 and cul(g)) and rail.entrees_prises(g, s).size(): continue
		for k in int(g.n):
			var v: float = rail.voie_v(g, k); var u: float = s * (l + 1.0)
			t.bloc(Vector3(u, 0.55, v), Vector3(0.9, 1.1, 2.6), 0.18, _c("8f8a80") if an >= 1935 else _c("7a5236"))
			t.bloc(Vector3(u - s * 0.55, 1.0, v), Vector3(0.22, 0.42, 2.7), 0.09, _c("c4431f"))
			for e in [-0.85, 0.85]: t.bloc(Vector3(u - s * 0.75, 1.0, v + e), Vector3(0.3, 0.42, 0.42), 0.15, _c("3a4044"))
	# une cloture ferme la gare de l'autre cote
	var vf: float = -rail.demi(g) - 8.4 if int(g.n) > 1 else -7.6
	var kf := _c("e9e2cc") if an < 1935 else _c("cfcabb") if an < 1975 else _c("7f9aa0")
	for vg: float in ([vf, -vf] if cul(g) else [vf]):
		var u := -l
		while u < l:
			f.bloc(Vector3(u, 0.55, vg), Vector3(0.18, 1.3, 0.18), 0.06, kf)
			u += 4.0
		for y in [0.45, 0.95]: f.barre(-l, l, [Vector2(vg - 0.04, y - 0.06), Vector2(vg - 0.04, y + 0.06), Vector2(vg + 0.04, y + 0.06), Vector2(vg + 0.04, y - 0.06)], kf)
	# le chateau d'eau et la grue a eau, du temps de la vapeur
	if an < 1955 and not g.get("sous", false):
		var x: float = -l + 9.0
		f.tube(Vector3(x, 0, B[0][0] + 1.0), Vector3(x, 3.6, B[0][0] + 1.0), 0.16, _c("3f5f52"), 10, 0.13)
		f.tube(Vector3(x, 3.5, B[0][0] + 1.0), Vector3(x, 3.6, B[0][0] + 3.6), 0.12, _c("3f5f52"), 8)
		f.tube(Vector3(x, 3.6, B[0][0] + 3.5), Vector3(x, 2.7, B[0][0] + 3.6), 0.13, _c("5a4636"), 8, 0.10)
		f.bloc(Vector3(x, 0.5, B[0][0] + 1.0), Vector3(0.6, 1.0, 0.6), 0.14, _c("3f5f52"))

func _lampe(f: Trait, p: Vector3, an: int, F: Array) -> void:
	var fe := _c(F[1])
	if an < 1935:
		f.tube(p, p + Vector3(0, 3.9, 0), 0.07, fe, 8, 0.05); f.bloc(p + Vector3(0, 0.3, 0), Vector3(0.34, 0.6, 0.34), 0.12, fe)
		f.tube(p + Vector3(-0.62, 3.75, 0), p + Vector3(0.62, 3.75, 0), 0.035, fe, 6)
		for s in [-0.62, 0.62]: f.bloc(p + Vector3(s, 4.02, 0), Vector3(0.36, 0.46, 0.36), 0.13, _c("ffe9b0", 0.9)); f.bloc(p + Vector3(s, 4.32, 0), Vector3(0.46, 0.14, 0.46), 0.06, fe)
	elif an < 1975:
		f.tube(p, p + Vector3(0, 4.6, 0), 0.07, fe, 8, 0.05)
		f.bloc(p + Vector3(0, 4.7, 0), Vector3(1.9, 0.14, 0.34), 0.06, _c("e8e4d8")); f.bloc(p + Vector3(0, 4.6, 0), Vector3(1.7, 0.08, 0.22), 0.03, _c("fff6dc", 0.9))
	else:
		f.tube(p, p + Vector3(0, 5.0, 0), 0.08, _c("8d99a3"), 8)
		f.bloc(p + Vector3(0, 5.05, 0), Vector3(0.5, 0.10, 1.5), 0.05, _c("5f6b75")); f.bloc(p + Vector3(0, 4.98, 0), Vector3(0.36, 0.06, 1.3), 0.02, _c("fdfbf0", 0.9))
func _banc(f: Trait, p: Vector3, an: int, s := 1.0) -> void:
	var b := _c("9a6a3f") if an < 1975 else _c("c98a3f"); var fe := _c("2f3a3a") if an < 1975 else _c("8d99a3")
	for i in 3: f.bloc(p + Vector3(0, 0.48, (i - 1) * 0.17), Vector3(1.9, 0.06, 0.13), 0.025, b)
	for i in 2: f.bloc(p + Vector3(0, 0.72 + i * 0.2, -s * 0.28), Vector3(1.9, 0.13, 0.05), 0.022, b)
	for x in [-0.75, 0.75]: f.bloc(p + Vector3(x, 0.24, 0), Vector3(0.08, 0.48, 0.5), 0.035, fe); f.bloc(p + Vector3(x, 0.72, -s * 0.31), Vector3(0.07, 0.6, 0.06), 0.025, fe)
func _horloge(f: Trait, p: Vector3, an: int, F: Array) -> void:
	f.bloc(p, Vector3(0.24, 0.86, 0.86), 0.12, _c(F[1]))
	for s in [-1.0, 1.0]:
		var c := p + Vector3(s * 0.13, 0, 0)
		for i in 16:
			var a := TAU * i / 16; var b := TAU * (i + 1) / 16
			var u := c + Vector3(0, sin(a) * 0.35, cos(a) * 0.35); var w := c + Vector3(0, sin(b) * 0.35, cos(b) * 0.35)
			if s > 0: f.m.quad(c, w, u, c, _c("fdf8ea", 0.9))
			else: f.m.quad(c, u, w, c, _c("fdf8ea", 0.9))
		f.bloc(c + Vector3(s * 0.02, 0.10, 0), Vector3(0.02, 0.26, 0.045), 0.01, _c("23282b")); f.bloc(c + Vector3(s * 0.02, 0.0, 0.07), Vector3(0.02, 0.045, 0.19), 0.01, _c("23282b"))
## ou se trouve la passerelle ; INF s'il n'y en a pas. Ses escaliers descendent sur onze metres : rien d'autre ne s'y pose
func _place_passerelle(g: Dictionary) -> float:
	var id := modele(g); var lq: float = rail.lo(g); var niv := int(g.get("niv", 0)); var hal = L[id].h if L.has(id) else 0
	if g.get("sous", false) or cul(g) or int(g.n) < 2 or niv < 1 and int(g.n) < 4: return INF
	var grand: bool = hal is Dictionary or niv >= 2
	var lh := minf(lq * 0.82, maxf(70.0, float(hal.L) if hal is Dictionary else 60.0) * lq / 120.0 * 0.85) if grand else 0.0
	return lq * 0.5 - 24.0 if not grand or lh < lq * 0.6 else -lq * 0.5 + 9.0
func _meubler(g: Dictionary, f: Trait, a: float, b: float, i: int, fond: bool, h: float, an: int, F: Array) -> void:
	var l: float = rail.lo(g) * 0.5; var c := (a + b) * 0.5
	if fond: c = a + 3.4
	if i == 0 and int(g.n) > 1: c = a + 1.0
	var r := RandomNumberGenerator.new(); r.seed = hash([int(g.x), int(g.z), i])
	var bu: float = g.get("bu", 0.0); var w := large(modele(g))
	var u := -l + 12.0; var k := 0
	var pa_ := _place_passerelle(g)
	while u < l - 9.0:
		if u > pa_ - 3.0 and u < pa_ + 11.5: u += 6.5; k += 1; continue
		var p := Vector3(u, h, c)
		var devant: bool = fond and absf(u - bu) < w + 1.0 and not g.get("sous", false)
		match k % 4:
			0: if not devant: _lampe(f, p, an, F)
			1: _banc(f, p + Vector3(0, 0, 0.4), an, -1.0 if fond else 1.0)
			2:
				if an < 1945 and r.randf() < 0.5:
					# un chariot a bagages et ses malles
					f.bloc(p + Vector3(0, 0.5, 0), Vector3(1.9, 0.09, 0.95), 0.03, _c("8a5a35"))
					for x in [-0.6, 0.6]: for z in [-0.42, 0.42]: f.bloc(p + Vector3(x, 0.24, z), Vector3(0.44, 0.44, 0.09), 0.04, _c("3a3a38"))
					f.bloc(p + Vector3(-0.4, 0.78, 0), Vector3(0.85, 0.46, 0.6), 0.08, _c("7a4a2c")); f.bloc(p + Vector3(0.45, 0.72, 0.05), Vector3(0.6, 0.34, 0.5), 0.08, _c("b5763f")); f.bloc(p + Vector3(-0.35, 1.13, 0), Vector3(0.6, 0.24, 0.42), 0.08, _c("3f6a5a"))
				elif an >= 1975:
					f.bloc(p + Vector3(0, 0.95, 0), Vector3(1.0, 1.9, 0.75), 0.12, [_c("c4431f"), _c("2f6fa8")][r.randi() % 2]); f.bloc(p + Vector3(0, 1.15, 0.38), Vector3(0.74, 1.1, 0.05), 0.02, _c("9fd0e0", 0.9))
				else: f.bloc(p + Vector3(0, 0.45, 0), Vector3(0.5, 0.9, 0.5), 0.14, _c(F[0]))
			3:
				# un panneau d'affiches ou les horaires
				for x in [-0.75, 0.75]: f.tube(p + Vector3(x, 0, 0), p + Vector3(x, 2.1, 0), 0.05, _c(F[1]), 6)
				f.bloc(p + Vector3(0, 1.45, 0), Vector3(1.7, 1.15, 0.10), 0.05, _c(F[1])); f.bloc(p + Vector3(-0.4, 1.45, 0), Vector3(0.72, 0.98, 0.14), 0.02, [_c("e8a23c"), _c("5f9fb5"), _c("d9624a"), _c("f3ecd6")][r.randi() % 4]); f.bloc(p + Vector3(0.4, 1.45, 0), Vector3(0.72, 0.98, 0.14), 0.02, _c("f8f2e2"))
		u += 6.5; k += 1

## ---------------------------------------------------------------- marquises, verrieres et passerelle
func _marquise(t: Trait, f: Trait, u0: float, u1: float, v0: float, v1: float, h: float, an: int, F: Array, appui := false) -> void:
	var c := (v0 + v1) * 0.5; var fe := _c(F[0]); var l := (v1 - v0) * 0.5; var y := h + 3.9
	var n := maxi(1, roundi((u1 - u0) / 8.0))
	for i in n + 1:
		var u := lerpf(u0 + 1.0, u1 - 1.0, float(i) / n)
		if an < 1935:
			# la colonne de fonte et ses deux consoles en volute
			f.bloc(Vector3(u, h + 0.35, c), Vector3(0.42, 0.7, 0.42), 0.12, fe); t.tube(Vector3(u, h, c), Vector3(u, y - 0.2, c), 0.10, fe, 8, 0.075); f.bloc(Vector3(u, y - 0.75, c), Vector3(0.30, 0.22, 0.30), 0.09, _c("d9ac3a"))
			for s: float in [-1.0, 1.0]:
				var q := []
				for j in 6: var a := PI * 0.5 * j / 5.0; q.append(Vector3(u, y - 0.95 + 0.85 * sin(a), c + s * (0.10 + (l - 0.5) * 0.72 * (1.0 - cos(a)))))
				for j in 5: f.tube(q[j], q[j + 1], 0.045, fe, 6)
		elif an < 1975: t.bloc(Vector3(u, (h + y) * 0.5, c), Vector3(0.42, y - h, 0.34), 0.14, _c("d8d2c2")); t.bloc(Vector3(u, y - 0.25, c), Vector3(0.44, 0.34, l * 1.3), 0.15, _c("d8d2c2"))
		else:
			t.tube(Vector3(u, h, c), Vector3(u, h + 2.4, c), 0.12, fe, 10)
			for s: float in [-1.0, 1.0]: t.tube(Vector3(u, h + 2.3, c), Vector3(u, y + 0.1, c + s * l * 0.62), 0.08, fe, 8)
	if an < 1935:
		# deux pentes : du zinc, une bande vitree, et la dentelle de bois au bord
		for s: float in [-1.0, 1.0]:
			var A := [Vector2(c, y + 0.75), Vector2(c + s * l * 0.42, y + 0.46), Vector2(c + s * l * 0.80, y + 0.20), Vector2(c + s * l, y + 0.06)]
			for j in 3:
				var k: Color = _c("8fa3a5", 0.5) if j != 1 else _c("a9d0d8", 0.95)
				t.nappe(Vector3(u0, A[j].y, A[j].x), Vector3(u1, A[j].y, A[j].x), Vector3(u1, A[j + 1].y, A[j + 1].x), Vector3(u0, A[j + 1].y, A[j + 1].x), k)
			t.barre(u0, u1, [Vector2(c + s * l - 0.05, y - 0.02), Vector2(c + s * l - 0.05, y + 0.12), Vector2(c + s * l + 0.05, y + 0.12), Vector2(c + s * l + 0.05, y - 0.02)], fe)
			var u := u0 + 0.35
			while u < u1: f.bloc(Vector3(u, y - 0.12, c + s * l), Vector3(0.52, 0.34, 0.05), 0.16, _c("efe6cf")); u += 0.70
		t.barre(u0, u1, [Vector2(c - 0.10, y + 0.72), Vector2(c - 0.06, y + 0.88), Vector2(c + 0.06, y + 0.88), Vector2(c + 0.10, y + 0.72)], fe)
	elif an < 1975:
		t.barre(u0, u1, [Vector2(c - l, y + 0.22), Vector2(c - l, y + 0.34), Vector2(c - l * 0.9, y + 0.42), Vector2(c, y + 0.20), Vector2(c + l * 0.9, y + 0.42), Vector2(c + l, y + 0.34), Vector2(c + l, y + 0.22), Vector2(c, y - 0.06)], _c("e6e0d0"))
	else:
		# une aile d'acier et de verre
		var q := []
		for j in 9: var w := lerpf(-1.0, 1.0, j / 8.0); q.append(Vector2(c + w * l, y + 0.15 + 0.55 * w * w))
		for j in 8: t.nappe(Vector3(u0, q[j].y, q[j].x), Vector3(u1, q[j].y, q[j].x), Vector3(u1, q[j + 1].y, q[j + 1].x), Vector3(u0, q[j + 1].y, q[j + 1].x), _c("dfe5e8", 0.8) if j in [0, 3, 4, 7] else _c("a9d4e2", 0.95))
		for e in [0, 8]: t.barre(u0, u1, [Vector2(q[e].x - 0.06, q[e].y - 0.10), Vector2(q[e].x - 0.06, q[e].y + 0.08), Vector2(q[e].x + 0.06, q[e].y + 0.08), Vector2(q[e].x + 0.06, q[e].y - 0.10)], fe)
	_horloge(f, Vector3((u0 + u1) * 0.5 + 3.0, y - 0.75, c), an, F)
	if appui: pass
func _verriere(g: Dictionary, t: Trait, f: Trait, an: int, F: Array, l: float, hh: float, du := 0.0) -> void:
	# la grande halle : des arcs de fer, du verre, et deux pignons en eventail. Une nef pour deux ou quatre voies
	var fe := _c(F[0]); var v0: float = -rail.demi(g) - 7.4; var v1 := bz(g) + 0.2
	var nef := maxi(1, roundi((v1 - v0) / 32.0)); var w := (v1 - v0) / nef
	var n := maxi(3, roundi(l / 7.5)); var bas := 4.4 + haut_quai(g)
	var arc := func(e: int, a: float) -> Vector2: return Vector2(v0 + w * (e + 0.5) - cos(a) * w * 0.5, bas + sin(a) * hh)
	for e in nef:
		for i in n + 1:
			var u := du + lerpf(-l * 0.5, l * 0.5, float(i) / n)
			for j in 14:
				var p: Vector2 = arc.call(e, PI * j / 14.0); var q: Vector2 = arc.call(e, PI * (j + 1) / 14.0)
				var p2 := Vector2(lerpf(p.x, v0 + w * (e + 0.5), 0.055), p.y - 0.75); var q2 := Vector2(lerpf(q.x, v0 + w * (e + 0.5), 0.055), q.y - 0.75)
				t.tube(Vector3(u, p.y, p.x), Vector3(u, q.y, q.x), 0.13, fe, 6)
				f.tube(Vector3(u, p2.y, p2.x), Vector3(u, q2.y, q2.x), 0.07, fe, 5); f.tube(Vector3(u, p.y, p.x), Vector3(u, q2.y, q2.x), 0.05, fe, 5)
			for s in [0, 1]:
				if s == 1 and e < nef - 1: continue
				var x: float = v0 + w * (e + s)
				t.tube(Vector3(u, 0.0, x), Vector3(u, bas + 0.1, x), 0.20, fe, 10, 0.16); f.bloc(Vector3(u, 0.5, x), Vector3(0.6, 1.0, 0.6), 0.16, fe); f.bloc(Vector3(u, bas - 0.2, x), Vector3(0.5, 0.3, 0.5), 0.12, _c("d9ac3a") if an < 1935 else fe)
		for i in n:
			var u := du + lerpf(-l * 0.5, l * 0.5, float(i) / n); var b := du + lerpf(-l * 0.5, l * 0.5, float(i + 1) / n)
			for j in 14:
				var p: Vector2 = arc.call(e, PI * j / 14.0); var q: Vector2 = arc.call(e, PI * (j + 1) / 14.0)
				var ve: bool = j in [2, 3, 4, 5, 8, 9, 10, 11]
				t.nappe(Vector3(u, p.y + 0.06, p.x), Vector3(b, p.y + 0.06, p.x), Vector3(b, q.y + 0.06, q.x), Vector3(u, q.y + 0.06, q.x), _c("a9d0d8", 0.95) if ve else _c("8c9c9e", 0.5))
		# le lanterneau tout en haut
		var hc := bas + hh; var x := v0 + w * (e + 0.5)
		t.barre(du - l * 0.5 + 2.0, du + l * 0.5 - 2.0, [Vector2(x - 1.7, hc - 0.05), Vector2(x - 1.7, hc + 0.65), Vector2(x, hc + 1.25), Vector2(x + 1.7, hc + 0.65), Vector2(x + 1.7, hc - 0.05)], _c("8c9c9e", 0.5))
		# les pignons : un eventail de vitres au-dessus des trains
		for s: float in [-1.0, 1.0]:
			var u := du + s * l * 0.5; var ce := Vector2(x, bas + 1.2)
			for j in 14:
				var p: Vector2 = arc.call(e, PI * j / 14.0); var q: Vector2 = arc.call(e, PI * (j + 1) / 14.0)
				var p2 := Vector2(lerpf(ce.x, p.x, 0.42), maxf(bas + 0.3, lerpf(ce.y, p.y, 0.42))); var q2 := Vector2(lerpf(ce.x, q.x, 0.42), maxf(bas + 0.3, lerpf(ce.y, q.y, 0.42)))
				t.nappe(Vector3(u, p.y, p.x), Vector3(u, q.y, q.x), Vector3(u, q2.y, q2.x), Vector3(u, p2.y, p2.x), _c("a9d0d8", 0.95))
				t.tube(Vector3(u, p.y, p.x), Vector3(u, p2.y, p2.x), 0.07, fe, 5); t.tube(Vector3(u, p2.y, p2.x), Vector3(u, q2.y, q2.x), 0.09, fe, 5)
			t.tube(Vector3(u, bas + 0.15, x - w * 0.5), Vector3(u, bas + 0.15, x + w * 0.5), 0.12, fe, 6)
func _passerelle(g: Dictionary, t: Trait, f: Trait, u: float, an: int, F: Array) -> void:
	var fe := _c(F[0]); var h := haut_quai(g); var y := 7.1; var Q: Array = rail.quais[int(g.n)].q
	var v0: float = Q[0] - 1.6 if Q.size() > 1 else -5.0; var v1: float = Q[-1] + 1.6
	t.bloc(Vector3(u, y, (v0 + v1) * 0.5), Vector3(2.8, 0.26, v1 - v0), 0.10, _c("c9bda6") if an < 1935 else _c("cfcabd"))
	for s: float in [-1.3, 1.3]:
		for yy in [0.25, 1.25]: t.tube(Vector3(u + s, y + yy, v0), Vector3(u + s, y + yy, v1), 0.07, fe, 6)
		var n := roundi((v1 - v0) / 1.9)
		for i in n:
			var a := lerpf(v0, v1, float(i) / n); var b := lerpf(v0, v1, float(i + 1) / n)
			if an < 1975: f.tube(Vector3(u + s, y + 0.25, a), Vector3(u + s, y + 1.25, b), 0.045, fe, 5); f.tube(Vector3(u + s, y + 1.25, a), Vector3(u + s, y + 0.25, b), 0.045, fe, 5)
			else: t.nappe(Vector3(u + s, y + 0.25, a), Vector3(u + s, y + 1.25, a), Vector3(u + s, y + 1.25, b), Vector3(u + s, y + 0.25, b), _c("a9d4e2", 0.95))
	for i in Q.size():
		var c: float = Q[i]
		for s: float in [-0.9, 0.9]: t.tube(Vector3(u, h, c + s), Vector3(u, y, c + s), 0.14, fe, 8)
		var n := 13; var pas := 0.62
		for j in n: t.bloc(Vector3(u + 1.6 + pas * j, lerpf(y, h, (j + 1.0) / (n + 1)), c), Vector3(pas + 0.06, 0.14, 1.9), 0.05, _c("c9bda6"))
		for s: float in [-1.0, 1.0]:
			t.tube(Vector3(u + 1.3, y - 0.2, c + s), Vector3(u + 1.6 + pas * n, h + 0.05, c + s), 0.10, fe, 6); t.tube(Vector3(u + 1.3, y + 1.1, c + s), Vector3(u + 1.6 + pas * n, h + 1.15, c + s), 0.06, fe, 6)
			for j in range(0, n + 1, 3): var w := float(j) / n; f.tube(Vector3(u + 1.4 + pas * j, lerpf(y, h, w), c + s), Vector3(u + 1.4 + pas * j, lerpf(y + 1.1, h + 1.15, w), c + s), 0.045, fe, 5)
## les halles posees : demi-longueur, bord de devant, bord du fond, hauteur (la pluie n'y tombe pas)
var halles := {}
func _couvert(g: Dictionary, t: Trait, f: Trait) -> void:
	var an := an_de(g); var F := _fil(an); var id := modele(g); var lq: float = rail.lo(g); var niv := int(g.get("niv", 0)); var h := haut_quai(g)
	var B := _larg(g); var bu: float = g.get("bu", 0.0); var w := large(id)
	var hal = L[id].h if L.has(id) else 0
	var grand: bool = hal is Dictionary and int(g.n) >= 2 or niv >= 2 and int(g.n) >= 2
	var lh := 0.0
	if grand:
		lh = minf(lq * 0.82, maxf(70.0, float(hal.L) if hal is Dictionary else 60.0) * lq / 120.0 * 0.85)
		var fc := F.duplicate()
		if hal is Dictionary: fc[1] = String(hal.c).trim_prefix("#")
		var hh: float = (float(hal.h) * 0.62 if hal is Dictionary else 5.2) + int(g.n) * 0.25
		# dans un terminus, la halle va jusqu'au batiment de tete
		var du: float = bf(g) - 1.0 - lh * 0.5 if cul(g) else 0.0
		_verriere(g, t, f, an, fc, lh, hh, du)
		if g.has("id"): halles[int(g.id)] = Vector4(lh * 0.5, -rail.demi(g) - 7.4, bz(g) + 0.2, 4.4 + h + hh)
	elif g.has("id"): halles.erase(int(g.id))
	# des marquises sur chaque quai, plus longues dans une gare agrandie
	var part: float = [0.34, 0.55, 0.7][clampi(niv, 0, 2)]
	for i in B.size():
		var fond := i == B.size() - 1 and not cul(g)
		var c0: float = B[i][0] + 0.5; var c1: float = B[i][1] - 0.5
		if fond: c1 = c0 + 4.6
		if i == 0 and int(g.n) > 1 and int(g.n) <= 2 and niv == 0:
			# petit quai d'en face : un simple abri
			_marquise(t, f, bu - 6.0, bu + 6.0, B[i][0] - 0.2, B[i][1] - 0.9, h, an, F); continue
		var l := lq * part
		if grand:
			# au bout de la halle, le quai reste couvert
			var a := lh * 0.5 + 2.0; var b := minf(lq * 0.5 - 8.0, a + 26.0 + niv * 12.0)
			if cul(g): b = bf(g) - 3.0 - lh; a = maxf(-lq * 0.5 + 8.0, b - 26.0 - niv * 12.0)
			if b - a > 10.0: _marquise(t, f, a, b, c0, c1, h, an, F)
		elif cul(g): _marquise(t, f, lq * 0.5 - l, lq * 0.5, c0, c1, h, an, F)
		else: _marquise(t, f, clampf(bu - l * 0.5, -lq * 0.5 + 8.0, lq * 0.5 - 8.0 - l), clampf(bu - l * 0.5, -lq * 0.5 + 8.0, lq * 0.5 - 8.0 - l) + l, c0, c1, h, an, F)
	var pu := _place_passerelle(g)
	if pu < INF: _passerelle(g, t, f, pu, an, F)

func _cour(g: Dictionary, t: Trait, f: Trait, tout: Dictionary) -> void:
	var r: Array = rects(g)[-1]; var y: float = sol_y(g) - g.y; var an := an_de(g)
	_dalle(g, t, r, y - 0.06, _c("dccfae", 0.7))
	if modele(g) == "bouche": _bouche(g, t, f, y, an)
	else:
		# le trottoir, les plates-bandes et les arbres de la place, de chaque cote de l'entree
		for s: float in [-1.0, 1.0]:
			var u: float = (r[0] + r[1]) * 0.5 + s * (r[1] - r[0]) * 0.5
			for k in 2:
				var c := Vector3(u - s * 5.0, y, r[3] - 5.5 - k * 9.0)
				t.bloc(c + Vector3(0, 0.12, 0), Vector3(5.4, 0.36, 2.6), 0.14, _c("d9cdb4")); t.bloc(c + Vector3(0, 0.34, 0), Vector3(4.8, 0.5, 2.0), 0.24, _c("7fb052"))
				for j in 5: f.bloc(c + Vector3((j - 2) * 0.9, 0.64, 0.3 * (j % 2) - 0.1), Vector3(0.34, 0.26, 0.34), 0.13, [_c("d9624a"), _c("f0c33c"), _c("f5f1e4")][j % 3])
	# les rues coupees se terminent par une barriere
	for e in g.get("ru", []):
		if int(e) >= li.re.rues.size() / 8: continue
		var LI: PackedVector3Array = li.re.ligne(int(e))
		for i in LI.size() - 1:
			var a := LI[i]; var b := LI[i + 1]
			var da := dans(tout, a.x, a.z, 1.5); var db := dans(tout, b.x, b.z, 1.5)
			if da == db: continue
			var p := a; var q := b
			for it in 8:
				var m := (p + q) * 0.5
				if dans(tout, m.x, m.z, 1.5) == da: p = m
				else: q = m
			var d: Vector2 = rail.axe(g); var ax := Vector2(p.x - g.x, p.z - g.z)
			var c := Vector3(ax.dot(d), p.y - g.y, ax.dot(Vector2(-d.y, d.x)))
			var di := Vector2(b.x - a.x, b.z - a.z).normalized(); var tr := Vector3(di.dot(Vector2(-d.y, d.x)), 0, -di.dot(d))
			var ba := Basis(tr, Vector3.UP, tr.cross(Vector3.UP))
			for k in 6: t.bloc(c + tr * (k - 2.5) * 1.15 + Vector3(0, 0.95, 0), Vector3(1.17, 0.34, 0.16), 0.06, _c("c4431f") if k % 2 else _c("fbf4e0"), ba)
			for s in [-2.6, 0.0, 2.6]: t.bloc(c + tr * s + Vector3(0, 0.45, 0), Vector3(0.22, 1.1, 0.22), 0.08, _c("5b4632"), ba)
## l'entree d'une gare souterraine : grille et lanternes de fonte, marquise de beton, ou verriere d'aujourd'hui
func _bouche(g: Dictionary, t: Trait, f: Trait, y: float, an: int) -> void:
	var F := _fil(an); var fe := _c(F[0]); var v := bz(g) + 5.0; var bu: float = g.get("bu", 0.0)
	# les marches s'enfoncent dans le noir
	for i in 12: t.bloc(Vector3(bu - 3.0 + i * 0.52, y - 0.1 - i * 0.30, v), Vector3(0.56, 0.22, 3.4), 0.06, _c("c9bda6"))
	t.m.quad(Vector3(bu + 3.2, y - 3.6, v - 1.75), Vector3(bu + 3.2, y + 0.05, v - 1.75), Vector3(bu + 3.2, y + 0.05, v + 1.75), Vector3(bu + 3.2, y - 3.6, v + 1.75), _c("23282b"))
	for s: float in [-1.0, 1.0]:
		var z := v + s * 1.85
		t.bloc(Vector3(bu + 0.2, y + 0.25, z), Vector3(7.2, 0.6, 0.34), 0.13, _c("d9cdb4", 0.1))
		if an < 1935:
			for i in 9: f.bloc(Vector3(bu - 3.1 + i * 0.82, y + 0.95, z), Vector3(0.62, 0.72, 0.07), 0.30, fe); 
			t.tube(Vector3(bu - 3.4, y + 1.35, z), Vector3(bu + 3.7, y + 1.35, z), 0.07, fe, 8)
			t.tube(Vector3(bu - 3.4, y, z), Vector3(bu - 3.4, y + 3.6, z), 0.11, fe, 8, 0.07); f.bloc(Vector3(bu - 3.4, y + 3.75, z), Vector3(0.42, 0.55, 0.42), 0.19, _c("ffb45a", 0.9))
		else: t.nappe(Vector3(bu - 3.3, y + 0.5, z), Vector3(bu - 3.3, y + 1.4, z), Vector3(bu + 3.7, y + 1.4, z), Vector3(bu + 3.7, y + 0.5, z), _c("a9d4e2", 0.95)); t.tube(Vector3(bu - 3.3, y + 1.42, z), Vector3(bu + 3.7, y + 1.42, z), 0.06, fe, 8)
	if an < 1935: t.bloc(Vector3(bu - 3.4, y + 3.2, v), Vector3(0.12, 0.62, 3.3), 0.05, _c("3f6a5a")); t.bloc(Vector3(bu - 3.47, y + 3.2, v), Vector3(0.06, 0.42, 3.0), 0.02, _c("f3ecd6"))
	elif an < 1975:
		for x in [-3.0, 3.2]: for s in [-1.7, 1.7]: t.bloc(Vector3(bu + x, y + 1.6, v + s), Vector3(0.3, 3.2, 0.3), 0.10, _c("d8d2c2"))
		t.bloc(Vector3(bu, y + 3.3, v), Vector3(8.4, 0.36, 5.0), 0.16, _c("e6e0d0")); t.bloc(Vector3(bu - 4.2, y + 3.3, v), Vector3(0.10, 0.5, 4.2), 0.04, _c("2f5f8f"))
	else:
		# une bulle de verre
		for i in 10:
			var a := PI * i / 10.0; var b := PI * (i + 1) / 10.0
			t.nappe(Vector3(bu - 3.6, y + 0.4 + sin(a) * 3.2, v - cos(a) * 2.5), Vector3(bu + 4.0, y + 0.4 + sin(a) * 3.2, v - cos(a) * 2.5), Vector3(bu + 4.0, y + 0.4 + sin(b) * 3.2, v - cos(b) * 2.5), Vector3(bu - 3.6, y + 0.4 + sin(b) * 3.2, v - cos(b) * 2.5), _c("a9d4e2", 0.95))
			for x in [-3.6, 0.2, 4.0]: t.tube(Vector3(bu + x, y + 0.4 + sin(a) * 3.2, v - cos(a) * 2.5), Vector3(bu + x, y + 0.4 + sin(b) * 3.2, v - cos(b) * 2.5), 0.08, fe, 6)

## les quais sous la rue : voute de faience, piliers, lampes, et le tunnel noir a chaque bout
func _dessous_terre(g: Dictionary, t: Trait, f: Trait) -> void:
	_rails(g, t); _quais(g, t, f)
	var an: int = int(g.get("an", pa.an())); var l: float = rail.lo(g) * 0.5; var w: float = rail.demi(g) + 9.2; var F := _fil(an)
	var mu := _c("f4f0e2", 0.2) if an < 1935 else _c("e6dcc4", 0.2) if an < 1975 else _c("dfe5e8", 0.3); var ba: Color = [_c("3f7a68"), _c("c98a3f"), _c("2f6fa8"), _c("a8553f")][absi(hash([int(g.x), int(g.z)])) % 4]
	t.nappe(Vector3(-l - 72.0, -0.32, -w), Vector3(l + 72.0, -0.32, -w), Vector3(l + 72.0, -0.32, w), Vector3(-l - 72.0, -0.32, w), _c("6f675a"))
	var hm := 3.6; var hv := 3.4 + int(g.n) * 0.35
	var pr := [Vector2(-w, -0.4), Vector2(-w, 1.3), Vector2(-w, 1.9), Vector2(-w, hm)]
	for i in range(1, 28): var a := PI * i / 28.0; pr.append(Vector2(-cos(a) * w, hm + sin(a) * hv))
	pr.append_array([Vector2(w, hm), Vector2(w, 1.9), Vector2(w, 1.3), Vector2(w, -0.4)])
	for z in [[-l, l, 1.0], [-l - 72.0, -l, 0.16], [l, l + 72.0, 0.16]]:
		var n := maxi(1, roundi((z[1] - z[0]) / 12.0))
		for q in n:
			var u0 := lerpf(z[0], z[1], float(q) / n); var u1 := lerpf(z[0], z[1], float(q + 1) / n)
			for i in pr.size() - 1:
				var a: Vector2 = pr[i]; var b: Vector2 = pr[i + 1]
				var k := ba if i in [1, pr.size() - 3] else mu
				if z[2] < 1.0: k = _c("23262a")
				t.m.quad(Vector3(u0, a.y, a.x), Vector3(u0, b.y, b.x), Vector3(u1, b.y, b.x), Vector3(u1, a.y, a.x), k)
			if z[2] == 1.0:
				# un arc et des lampes tous les douze metres
				for i in pr.size() - 1: t.tube(Vector3(u0, pr[i].y - 0.05, pr[i].x), Vector3(u0, pr[i + 1].y - 0.05, pr[i + 1].x), 0.16, ba, 6)
				for v in rail.quais[int(g.n)].q:
					var y: float = minf(hm + hv - 0.7, hm + sqrt(maxf(0.0, 1.0 - v * v / (w * w))) * hv - 0.6)
					f.tube(Vector3((u0 + u1) * 0.5, y, v), Vector3((u0 + u1) * 0.5, y + 1.0, v), 0.03, _c(F[1]), 5); t.bloc(Vector3((u0 + u1) * 0.5, y, v), Vector3(3.2, 0.16, 0.34), 0.07, _c("fff4d6", 0.9))
				# les affiches encadrees de faience
				for s: float in [-1.0, 1.0]:
					var c := Vector3((u0 + u1) * 0.5, 2.55, s * (w - 0.12))
					t.bloc(c, Vector3(4.4, 2.0, 0.14), 0.06, ba); t.bloc(c - Vector3(0, 0, s * 0.06), Vector3(3.9, 1.55, 0.12), 0.04, [_c("e8a23c"), _c("5f9fb5"), _c("d9624a"), _c("f3ecd6"), _c("7fae78")][(q * 2 + (1 if s > 0 else 0)) % 5])
	for v in rail.quais[int(g.n)].q:
		if absf(v) > rail.demi(g) + 3.0: continue
		var u := -l + 8.0
		while u < l - 6.0: t.bloc(Vector3(u, (hm + hv) * 0.5, v), Vector3(0.9, hm + hv, 0.9), 0.32, mu); t.bloc(Vector3(u, 1.6, v), Vector3(0.98, 0.5, 0.98), 0.32, ba); u += 12.0
	# tant qu'aucune voie n'arrive de ce cote, le tunnel est mure
	for s: int in [-1, 1]:
		var x := s * (l + 70.0)
		if g.has("id") and rail.entrees_prises(g, s).size(): _arches(g, t, s, x, w, hm + hv + 0.3); continue
		t.nappe(Vector3(x, -0.4, -w), Vector3(x, hm + hv + 0.3, -w), Vector3(x, hm + hv + 0.3, w), Vector3(x, -0.4, w), _c("23262a"))
	# l'escalier qui monte vers la ville
	var h := haut_quai(g); var q0: float = rail.quais[int(g.n)].q[-1]
	for i in 14: t.bloc(Vector3(6.0 + i * 0.6, h + 0.1 + i * 0.34, q0 + 1.4), Vector3(0.64, 0.24, 2.0), 0.07, _c("c9bda6"))

## le bout de la salle : un mur sombre, ouvert d'une arche ronde autour de chaque voie qui part
func _arches(g: Dictionary, t: Trait, s: int, x: float, w: float, ht: float) -> void:
	var T_ := []
	for v in pa.g.voies:
		for b in [["a", "ca", "ea"], ["b", "cb", "eb"]]:
			if int(v[b[0]]) != int(g.id) or int(v[b[1]]) != s: continue
			var c: float = rail.entree(int(v.get(b[2], 0))) + float(g.get("ev", 0.0)); var z := 0.0
			if v.get("plus", []).size():
				var cu: PackedFloat32Array = rail._cumul(rail.points(v)); var e: Vector2 = rail._ecart(v, 0.0 if b[0] == "a" else cu[-1]); z = maxf(absf(e.x), absf(e.y))
			T_.append([c, 3.4 + z])
	var haut_ := func(v: float) -> float:
		var h := -0.4
		for q in T_:
			var d: float = absf(v - float(q[0])) - (float(q[1]) - 3.4)
			if d < 3.4: h = maxf(h, 3.2 + sqrt(maxf(0.0, 3.4 * 3.4 - maxf(d, 0.0) * maxf(d, 0.0))))
		return h
	var n := ceili(w * 2.0 / 0.2)
	for i in n:
		var a := lerpf(-w, w, float(i) / n); var b := lerpf(-w, w, float(i + 1) / n)
		var ya: float = haut_.call(a); var yb: float = haut_.call(b)
		if (ya < 0.0) != (yb < 0.0): ya = minf(ya, yb); yb = ya
		t.nappe(Vector3(x, ya, a), Vector3(x, ht, a), Vector3(x, ht, b), Vector3(x, yb, b), _c("2b2e33"))

## la plaque du batiment porte le nom de la gare, jamais celui du modele
func _enseigne(g: Dictionary, tf: Transform3D, nom: String) -> Array:
	var id := modele(g)
	if not L.has(id) or not L[id].has("en"): return []
	var q: Array = L[id].en; var e := Label3D.new()
	e.text = nom; e.font = P.F7; e.font_size = 96; e.outline_size = 0; e.modulate = Color("fdf8ea")
	var l: float = P.F7.get_string_size(nom, HORIZONTAL_ALIGNMENT_LEFT, -1, 96).x
	e.pixel_size = minf(0.0052, (float(q[3]) - 0.24) / maxf(1.0, l))
	e.double_sided = false; e.shaded = false; e.visibility_range_end = 260.0
	e.transform = tf * Transform3D(Basis(), Vector3(float(g.get("bu", 0.0)) + q[0], sol_y(g) - g.y + q[1], bf(g) + q[2] + 0.02))
	rail.add_child(e)
	return [e]

## le nom de la ville sur ses grandes plaques bleues
var police: Font
func _noms(g: Dictionary, tf: Transform3D, F_: Dictionary, tv: Transform3D) -> Array:
	var o := []
	if not g.has("nom"): return o
	var nom := String(g.nom)
	for q in ["Gare de ", "Gare d’", "Gare du ", "Gare des ", "Gare, "]: nom = nom.trim_prefix(q)
	nom = nom.to_upper()
	o.append_array(_enseigne(F_, tv, nom))
	var l: float = rail.lo(g) * 0.5; var B := _larg(g); var h := haut_quai(g)
	var P_ := []
	for i in B.size():
		var v: float = B[i][0] + 1.0 if i == 0 else (B[i][0] + 2.4)
		if g.get("sous", false): v = B[i][0] + 2.45
		for u in [-l + 22.0, l - 19.0]: P_.append([Vector3(u, h + 2.35, v), 0.0])
	for q in P_:
		var n := Node3D.new(); n.transform = tf * Transform3D(Basis(Vector3.UP, q[1]), q[0])
		var t := Trait.new(); var w := 1.3 + nom.length() * 0.34
		for s in [-w * 0.42, w * 0.42]: t.tube(Vector3(s, -2.35, 0), Vector3(s, 0.4, 0), 0.05, _c("8d99a3"), 6)
		t.bloc(Vector3.ZERO, Vector3(w, 0.72, 0.10), 0.05, _c("f5f1e4")); t.bloc(Vector3.ZERO, Vector3(w - 0.12, 0.60, 0.13), 0.04, _c("1f4a86"))
		var am := t.m.fini(); am.surface_set_material(0, jeu.monde.mat_gare)
		var m := MeshInstance3D.new(); m.mesh = am; m.visibility_range_end = 420.0
		m.set_instance_shader_parameter("dedans", 1.0 if g.get("sous", false) else 0.0)
		n.add_child(m)
		for s in [0, 1]:
			var e := Label3D.new()
			e.text = nom; e.font = P.F7; e.font_size = 96; e.pixel_size = 0.0050; e.modulate = Color("fdf8ea"); e.outline_size = 0
			e.position = Vector3(0, 0.0, 0.075 if s == 0 else -0.075); e.rotation.y = 0.0 if s == 0 else PI
			e.double_sided = false; e.shaded = false; e.visibility_range_end = 260.0
			n.add_child(e)
		rail.add_child(n)
		o.append(n)
	return o
