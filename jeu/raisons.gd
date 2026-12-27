extends RefCounted
## « Pourquoi ? » : chaque chiffre montre d'ou il vient, avec le calcul du jeu lui-meme.
const P := preload("res://pieces.gd")

static func _pc(f: float) -> Array:
	var d := roundi((f - 1.0) * 100.0)
	return ["%+d %%" % d, "po" if d > 0 else "ne" if d < 0 else ""]
static func _mn(t: float) -> String: return "moins d’1 min" if t < 1.0 else "%d min" % roundi(t)

## qui attend a cet arret
static func attente(li: Node3D, a: Dictionary) -> Array:
	var m: Dictionary = li.mob.get(int(a.id), {})
	if m.is_empty() or m.pop <= 0.0: return ["Personne n’habite assez près de cet arrêt."] if a.servi else ["Aucune ligne ne passe ici : personne n’attend."]
	var base: float = (m.pop / 12.0 + m.tou * 0.012) * 1.45 * li.ech_mois
	var L := [["Voudraient partir chaque mois", P.nb(base)]]
	var q := base
	for f in li.facteurs(a, m):
		q *= f[1]
		if absf(f[1] - 1.0) >= 0.005: L.append([f[0]] + _pc(f[1]))
	L.append(["Arrivent vraiment chaque mois", P.nb(q)])
	return L

## les trajets choisis par les habitants : le plus court en temps, attente comprise
static func trajets(li: Node3D, a: Dictionary) -> Array:
	var T: Array = li.mob.get(int(a.id), {}).get("traj", [])
	if T.is_empty(): return ["Aucune destination : ajoute un arrêt à la ligne."]
	var L := ["Ils prennent le trajet le plus court, attente comprise."]
	for t in T.slice(0, 4):
		var b: Dictionary = li.arret(t[1])
		if b.is_empty(): continue
		L.append([P.court(b.nom) + (", avec un changement" if t[4] else ""), _mn(t[2]), "ne" if t[2] > t[5] else "po"])
	var lents: int = T.filter(func(t): return t[2] > t[5]).size()
	if lents: L.append("%d %s plus vite à pied." % [lents, "trajet se fait" if lents == 1 else "trajets se font"])
	return L

static func a_pied(li: Node3D, a: Dictionary) -> Array:
	var m: Dictionary = li.mob.get(int(a.id), {})
	var L := []
	var K: Array = m.get("v", {}).keys()
	K.sort_custom(func(x, y): return m.v[x] > m.v[y])
	for t in K.slice(0, 3): L.append([li.villes[t].nom, P.nb(m.v[t])])
	if m.get("tou", 0.0) > 0.0: L.append(["Visiteurs d’un monument proche", P.nb(m.tou)])
	var ry: Array = li.RAYON["rail" if a.has("gare") else a.get("m", "route")]
	var k: float = 1.0 + (0.12 if li.au_sol(a) else 0.25) * a.niv
	L.append("Maisons à moins de %d m. Un arrêt plus grand attire de plus loin." % roundi(ry[1] * k))
	return L

## l'argent d'une ligne, poste par poste
const POSTES := {"pax": "Billets", "fret": "Marchandises", "staff": "Salaires", "energy": "Énergie", "vmaint": "Atelier"}
static func gain(l: Dictionary) -> Array:
	var c: Dictionary = l.get("cpt", {})
	if c.is_empty(): return ["Rien encore cette année."]
	var L := []
	var s := 0.0
	for k in POSTES:
		if not c.has(k): continue
		var v: float = c[k] * (1.0 if k in ["pax", "fret"] else -1.0)
		s += v
		L.append([POSTES[k], ("+ " if v > 0 else "") + P.eur(v), "po" if v > 0 else "ne"])
	# une partie commencee avant ces comptes
	if absf(l.gain - s) >= 1.0: L.append(["Plus tôt dans l’année", P.eur(l.gain - s)])
	return L

static func rempli(li: Node3D, vs: Array) -> Array:
	var L := []
	for v in vs.slice(0, 5): L.append([v.nom, "%d sur %d places" % [int(v.q), int(li.cap_de(v))]])
	if vs.size() > 5: L.append("Et %d autres véhicules." % (vs.size() - 5))
	return L if L.size() else ["Aucun véhicule sur la ligne."]

static func passage(li: Node3D, l: Dictionary, r: Dictionary) -> Array:
	if not r.n: return ["Aucun véhicule sur la ligne."]
	return [["Un tour complet", _mn(r.att * r.n)], ["Longueur du tour", "%s km" % P.nb(roundf(r.len / 100.0) / 10.0) if r.len >= 10000.0 else P.nb(r.len) + " m"], ["Véhicules sur la ligne", str(r.n)],
		"Un tour, divisé par le nombre de véhicules. Avec un de plus : %s." % _mn(r.att * r.n / (r.n + 1.0))]

static func ville(li: Node3D, i: int, h: float) -> Array:
	var c: float = li.couv[i]
	var L := [["Desservis à pied", "%d %%" % roundi(clampf(c, 0.0, 1.0) * 100.0)]]
	var an: float = pow(1.0015 + 0.0065 * c if c > 0.02 else 1.001, 12.0) - 1.0
	if li.pop[i] >= li._plein(i) * 0.979: L.append("La ville est pleine : elle ne grandit plus.")
	else: L.append(["Elle grandit chaque année de", "%s %%" % String.num(an * 100.0, 1).replace(".", ","), "po"])
	L.append("Plus tu dessers de maisons, plus la ville grandit vite.")
	return L

static func usure(li: Node3D, v: Dictionary) -> Array:
	var f: float = li._age(v)
	return [["Prévu pour durer", "%d ans" % li.vie.duree(v)], ["Dépenses en plus à cause de l’âge", "%d %%" % roundi((f - 1.0) * 100.0), "ne" if f > 1.0 else "po"]]
