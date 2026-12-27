extends Node
## L'histoire : huit chapitres, les grandes dates, 1938, les scenarios et le defi du jour.
const P := preload("res://pieces.gd")
var jeu: Node3D
var li: Node3D
var pa: Node
var va := {}               # rendez-vous vers lequel on avance vite
const COTE := ["Cannes", "Nice", "Menton", "Antibes", "Monaco", "Beaulieu-sur-Mer", "Villefranche-sur-Mer", "Juan-les-Pins", "Saint-Raphaël"]
const MONT := ["Tende", "Sospel", "Saint-Martin-Vésubie", "Breil-sur-Roya", "Puget-Théniers", "Annot", "Saorge", "Digne-les-Bains", "Lantosque", "Entrevaux"]
## annee, mois, duree, nom, texte, villes, affluence, mauvaise nouvelle
const DATES := [
	[1900, 3, 7, "Exposition universelle", "Paris ouvre son Exposition : deux fois plus de voyageurs dans la capitale.", ["Paris"], 2.0, false],
	[1910, 0, 2, "La grande crue de la Seine", "Paris a les pieds dans l’eau : on y circule très mal pendant deux mois.", ["Paris"], 0.25, true],
	[1922, 11, 6, "Le Train Bleu", "Calais, Paris, Nice : le Train Bleu fait rêver l’Europe. La Côte d’Azur se remplit.", COTE, 1.7, false],
	[1929, 3, 1, "Premier Grand Prix de Monaco", "Les bolides tournent en ville : foule immense.", ["Monaco"], 2.6, false],
	[1936, 5, 4, "Les congés payés", "Pour la première fois, des millions de Français partent à la mer.", ["Deauville", "Trouville", "Étretat", "Cabourg", "Dieppe", "Fécamp", "Cassis", "La Ciotat", "Cannes", "Nice", "Menton", "Antibes", "Monaco", "Saint-Raphaël"], 2.4, false],
	[1944, 5, 12, "Le Havre et Caen détruits", "Les bombardements ont rasé les deux villes. Il faudra tout reconstruire.", ["Le Havre", "Caen"], 0.4, true],
	[1947, 0, 60, "La reconstruction", "Architectes et maçons affluent au Havre et à Caen : le trafic y double.", ["Le Havre", "Caen"], 2.0, false],
	[1959, 6, 6, "Le pont de Tancarville", "Un géant suspendu enjambe la Seine. Le Havre est enfin relié à la rive sud.", ["Le Havre", "Honfleur", "Pont-de-l’Arche"], 1.5, false],
	[1981, 8, 8, "Le TGV en service", "Paris-Lyon à 260 km/h : tout le monde veut monter à bord.", ["Paris", "Lyon"], 1.5, false],
	[1995, 0, 6, "Le pont de Normandie", "Le plus long pont à haubans du monde ouvre à la circulation.", ["Le Havre", "Honfleur", "Deauville"], 1.6, false],
	[1998, 5, 2, "La Coupe du monde en France", "Des supporters venus du monde entier remplissent trains et métros.", ["Saint-Denis", "Paris", "Marseille", "Lyon"], 2.0, false]]
## cle, nom, debut, fin, argent, niveau, texte, liaisons a faire (a, b, par le train), voyageurs, metro
const SCEN := [
	["nice", "Relier Paris à Nice", 1902, 1912, 9e6, 4, "Avant 1912, relie Paris à Nice par le train, même avec des correspondances, et transporte 1 500 voyageurs.", [["Paris", "Nice", true]], 1500, false],
	["tende", "Sauver la ligne de Tende", 1928, 1936, 55e5, 4, "Relie Nice à Tende par le train et transporte 1 500 voyageurs avant 1936, sinon la ligne fermera.", [["Nice", "Tende", true]], 1500, false],
	["bains", "Les bains de mer", 1904, 1912, 15e4, 4, "La bonne société veut voir la mer : relie Paris à Deauville et à Étretat, et transporte 500 voyageurs avant 1912.", [["Paris", "Deauville", false], ["Paris", "Étretat", false]], 500, false],
	["metro", "Le métro de l’Exposition", 1900, 1905, 2.1e6, 3, "Ouvre une ligne de métro à Paris et transporte 1 500 voyageurs avant 1905.", [], 1500, true],
	["vesubie", "Monter au col : la Vésubie", 1909, 1916, 12e4, 3, "Amène un tram ou un bus de Nice jusqu’à Saint-Martin-Vésubie et transporte 600 voyageurs avant 1916.", [["Nice", "Saint-Martin-Vésubie", false]], 600, false]]
const JOUR := [["Rouen", "Dieppe"], ["Reims", "Épernay"], ["Nice", "Menton"], ["Lyon", "Vienne"], ["Dijon", "Beaune"], ["Paris", "Versailles"], ["Avignon", "Arles"], ["Toulon", "Hyères"], ["Cannes", "Grasse"], ["Caen", "Bayeux"], ["Marseille", "Cassis"], ["Gap", "Embrun"]]

func _ready() -> void: pa.nouveau_mois.connect(mois)

func du_jour() -> Array:
	var t := Time.get_date_dict_from_system()
	var k: int = t.year * 10000 + t.month * 100 + t.day
	var r := RandomNumberGenerator.new()
	r.seed = k
	var q: Array = JOUR[r.randi() % JOUR.size()]
	var y := 1902 + (r.randi() % 8) * 10
	var n := 300 + (r.randi() % 5) * 100
	return ["jour%d" % k, "Défi du jour : %s et %s" % q, y, y + 4, 2e6, 3, "Relie %s à %s et transporte %d voyageurs avant %d. Le même défi pour tout le monde aujourd’hui." % [q[0], q[1], n, y + 4], [[q[0], q[1], false]], n, false]
func scenario() -> Array:
	var s: Array = pa.g.get("scen", [])
	return s

func ville(n: String) -> Dictionary:
	for v in li.villes: if v.nom == n: return v
	return {}
func _pres(a: Dictionary, v: Dictionary) -> bool: return Vector2(a.x - v.x, a.z - v.z).length() < v.Rs * 1.4 + (260.0 if a.has("gare") else 60.0)
func sert(n: String) -> bool:
	var v := ville(n)
	return v.size() and li.tous().any(func(a): return a.servi and _pres(a, v))
func nb_villes() -> int:
	var S: Array = li.tous().filter(func(a): return a.servi)
	return li.villes.filter(func(v): return S.any(func(a): return _pres(a, v))).size()
func zone(L: Array, n: int) -> bool: return L.filter(sert).size() >= n
## avec correspondances : deux arrets voisins, ou deux gares de la meme ville
func relie(a: String, b: String, fer := false) -> bool:
	var A := ville(a); var B := ville(b)
	if A.is_empty() or B.is_empty(): return false
	var L := []
	for l in pa.g.lignes:
		if fer and l.get("mode", "route") != "rail" or li.vehicules_de(l.id).is_empty(): continue
		L.append(l.arrets.map(func(i): return li.arret(i)))
	var vu := L.filter(func(S): return S.any(func(s): return _pres(s, A)))
	var k := 0
	while k < vu.size():
		for S in L:
			if S in vu: continue
			if vu[k].any(func(r): return S.any(func(s): return Vector2(r.x - s.x, r.z - s.z).length() < 300.0 or r.has("gare") and s.has("gare") and li.ville_en(r.x, r.z, 900.0) == li.ville_en(s.x, s.z, 900.0))): vu.append(S)
		k += 1
	return vu.any(func(S): return S.any(func(s): return _pres(s, B)))
func _metro() -> bool: return pa.g.lignes.any(func(l): return l.get("mode", "") == "metro" and li.vehicules_de(l.id).size())

func fait(c: int, i: int) -> bool:
	var g: Dictionary = pa.g
	var T: Array = g.vehicules.filter(func(v): return v.has("cons"))
	match c * 10 + i:
		0: return sert("Paris") and g.lignes.size() > 0
		1: return g.voyageurs >= 400
		2: return _metro() or g.lignes.size() >= 2
		10: return zone(COTE, 2)
		11: return zone(MONT, 1)
		12: return li.villes.any(func(v): return v.nom != "Nice" and Vector2(v.x - ville("Nice").x, v.z - ville("Nice").z).length() < 9000.0 and sert(v.nom) and relie("Nice", v.nom))
		20: return T.any(func(v): return li.rail.infos(v.cons).elec) or g.vehicules.any(func(v): return not v.has("cons") and (String(v.v).contains("tram") or String(li.fiches[v.v].get("mod", "")).contains("tram") or jeu.panneaux._famille(li.fiches[v.v]) == "Trolleys") and li.fiches[v.v].y >= 1900)
		21: return g.vehicules.size() >= 8
		22: return nb_villes() >= 8
		30: return g.get("sncf", "") != ""
		31: return T.size() > 0
		32: return nb_villes() >= 10
		40: return sert("Le Havre")
		41: return sert("Caen")
		42: return g.voyageurs >= 20000
		50: return g.lignes.any(func(l): return li.vehicules_de(l.id).size() and li.rythme(l).len > 2500.0 and li.rythme(l).len / 2.0 / maxf(0.1, li.rythme(l).aller) * 0.06 > 24.0)
		51: return g.vehicules.size() >= 15
		52: return nb_villes() >= 15
		60: return T.any(func(v): return String(li.fiches[v.v].get("mod", "")).begins_with("tgv"))
		61: return relie("Paris", "Lyon", true)
		62: return relie("Paris", "Marseille", true)
		70: return _metro()
		71: return nb_villes() >= 20
		72: return g.voyageurs >= 60000
	return false

## le but le plus proche, avec ce qu'il manque : [texte, part faite]
func but_proche() -> Array:
	var g: Dictionary = pa.g
	var B := []
	if g.mode == "histoire" and int(g.chapitre) < pa.CHAPITRES.size():
		var f: Dictionary = g.objectifs.get(str(g.chapitre), {})
		for i in 3:
			if f.has(str(i)): continue
			var c: int = int(g.chapitre) * 10 + i
			var q: Array = {1: [g.voyageurs, 400, "voyageurs"], 42: [g.voyageurs, 20000, "voyageurs"], 72: [g.voyageurs, 60000, "voyageurs"], 21: [g.vehicules.size(), 8, "véhicules"], 51: [g.vehicules.size(), 15, "véhicules"], 22: [nb_villes(), 8, "villes à desservir"], 32: [nb_villes(), 10, "villes à desservir"], 52: [nb_villes(), 15, "villes à desservir"], 71: [nb_villes(), 20, "villes à desservir"], 2: [g.lignes.size(), 2, "lignes"]}.get(c, [])
			if q.size(): B.append(["Encore %s %s" % [preload("res://pieces.gd").nb(maxf(1.0, q[1] - q[0])), q[2] if q[1] - q[0] > 1 else {"voyageurs": "voyageur", "véhicules": "véhicule", "villes à desservir": "ville à desservir", "lignes": "ligne"}.get(q[2], q[2])], q[0] / float(q[1])])
			else: B.append([pa.CHAPITRES[g.chapitre][4][i], 0.0])
	for m in g.get("missions", []):
		if m.e != "on": continue
		var a: float = li.vie.avancee(m)
		if m.has("n"): B.append(["Encore %s %s" % [preload("res://pieces.gd").nb(maxf(1.0, m.n - m.fait)), "voyageurs" if m.t == "voyageurs" else "t à livrer"], a])
		elif a > 0.0: B.append([li.vie.texte(m), a])
	if int(g.niveau) < pa.NIVEAUX.size():
		var n: Array = pa.NIVEAUX[int(g.niveau)]; var o: Array = pa.NIVEAUX[int(g.niveau) - 1]
		B.append(["Niveau %d : %s" % [int(g.niveau) + 1, n[3]], clampf((g.xp - o[1]) / float(n[1] - o[1]), 0.0, 1.0)])
	if B.is_empty(): return []
	B.sort_custom(func(a, b): return a[1] > b[1])
	return B[0]

func chapitre_de(an: int) -> int:
	var i := 0
	for k in pa.CHAPITRES.size(): if an >= pa.CHAPITRES[k][0]: i = k
	return i

func juger() -> void:
	var i: int = pa.g.chapitre
	var f: Dictionary = pa.g.objectifs.get(str(i), {})
	var c: Array = pa.CHAPITRES[i]
	for k in 3:
		if f.has(str(k)) or not fait(i, k): continue
		f[str(k)] = pa.g.mois
		var p := roundf(15.0 + i * 45.0) * 1000.0
		pa.gagner(p, "mis")
		pa.notifier("%s : objectif atteint, + %s" % [c[4][k], P.eur(p)], "bon")
	if f.has("0") and f.has("1") and f.has("2") and not f.has("fin"):
		f.fin = pa.g.mois
		var p := 60000.0 + i * 140000.0
		pa.gagner(p, "mis")
		pa.exper(1000.0, "Chapitres terminés")
		pa.notifier("Chapitre réussi : %s ! Prime de %s" % [c[1], P.eur(p)], "bon")
		jeu.sons.jouer("fanfare")
	pa.g.objectifs[str(i)] = f

func affluence(v: int) -> float:
	var m := 1.0
	var n: String = li.villes[v].nom if v >= 0 else ""
	for e in DATES:
		var d: int = (e[0] - 1900) * 12 + e[1]
		if int(pa.g.mois) >= d and int(pa.g.mois) < d + e[2] and n in e[5]: m *= e[6]
	return m
func recette() -> float: return 1.08 if pa.g.get("sncf", "") == "region" else 1.0

func suivant() -> Array:
	var L := []
	for e in DATES: L.append([(e[0] - 1900) * 12 + e[1], e[3]])
	for c in pa.CHAPITRES.slice(1): L.append([(c[0] - 1900) * 12, c[1]])
	L = L.filter(func(q): return q[0] > int(pa.g.mois))
	L.sort()
	return L[0] if L.size() else []
func aller() -> void:
	var n := suivant()
	if n.is_empty(): return
	va = {"m": n[0], "n": n[1], "d": int(pa.g.mois), "p": pa.g.voyageurs, "a": pa.g.argent}
	jeu.cadre.fermer()
	pa.vitesse = 40
	pa.change.emit()
	jeu.dire("En route vers : " + n[1], "bon")

func _process(_dt: float) -> void:
	if va.is_empty(): return
	# le joueur reprend la main sur le temps : on s'arrete
	if pa.vitesse != 40: va = {}; return
	if int(pa.g.mois) >= va.m:
		var n: int = int(pa.g.mois) - va.d
		pa.vitesse = 1
		pa.change.emit()
		pa.notifier("En %s : %s voyageurs, %s" % ["%d ans" % roundi(n / 12.0) if n >= 24 else "%d mois" % n, P.nb(pa.g.voyageurs - va.p), P.eur(pa.g.argent - va.a)])
		va = {}

func choisir(v: String) -> void:
	pa.g.sncf = v
	var p := 400000.0 if v == "region" else 900000.0
	pa.gagner(p, "sub")
	pa.notifier("Te voilà directeur de région à la SNCF : + 400 000 €" if v == "region" else "Tu restes indépendant : + 900 000 € de dédommagement", "bon")
	juger()

func mois() -> void:
	var g: Dictionary = pa.g
	var m := int(g.mois)
	for e in DATES:
		if m != (e[0] - 1900) * 12 + e[1]: continue
		pa.notifier("%s : %s" % [e[3], e[4]], "mal" if e[7] else "bon")
		li.car.une("Époque", e[3], e[4])
		if e[0] == 1944:
			for n in e[5]:
				for i in li.villes.size(): if li.villes[i].nom == n: li.pop[i] *= 0.55
	if g.mode == "histoire":
		var c := chapitre_de(pa.an())
		if c != int(g.chapitre):
			g.chapitre = c
			li.car.une("Chapitre", pa.CHAPITRES[c][1], pa.CHAPITRES[c][3], "" if pa.CHAPITRES[c][2] == "fond" else pa.CHAPITRES[c][2])
			if va.size(): pa.vitesse = 1
			jeu.panneaux.chapitre(c)
		juger()
	if pa.an() >= 1938 and g.get("sncf", "") == "" and g.mode != "scenario":
		if m == 38 * 12: li.riv.nationaliser()
		if g.mode != "histoire": jeu.panneaux.sncf()
	if g.mode == "detente" and g.argent < 50000.0: g.argent = 50000.0
	_scenario()

func part_faite(s: Array) -> float:
	var n: float = s[7].size() + float(s[9])
	var p := 0.0
	for q in s[7]: if relie(q[0], q[1], q[2]): p += 1.0
	if s[9] and _metro(): p += 1.0
	return (p / maxf(1.0, n) + minf(1.0, pa.g.voyageurs / float(s[8]))) / 2.0

func _scenario() -> void:
	var s := scenario()
	if s.is_empty() or pa.g.get("scen_fini", "") != "": return
	if part_faite(s) >= 0.999:
		pa.g.scen_fini = "gagne"
		pa.notifier("Scénario réussi : %s !" % s[1], "bon")
		jeu.sons.jouer("fanfare")
		jeu.panneaux.fin_scenario(true, s)
	elif pa.an() >= int(s[3]):
		pa.g.scen_fini = "perdu"
		pa.notifier("Le temps est écoulé : " + s[1], "mal")
		jeu.panneaux.fin_scenario(false, s)
