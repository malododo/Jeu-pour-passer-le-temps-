extends Node
## Bureau d'etudes, saisons, causes de retard, mois d'essai, trajet d'un voyageur et comparaison avec ta partie d'avant.
const P := preload("res://pieces.gd")
const TEMOINS := "user://temoins.json"
var jeu: Node3D
var li: Node3D
var pa: Node
var hz := RandomNumberGenerator.new()

func _ready() -> void:
	hz.randomize()
	pa.nouveau_mois.connect(mois)
func d() -> Dictionary:
	if not pa.g.has("prog"): pa.g.prog = {"etudes": [], "du": 0, "id": str(int(Time.get_unix_time_from_system())) + str(hz.randi() % 1000)}
	return pa.g.prog

## --- le bureau d'etudes : tous les dix ans, un projet sur trois ; les deux autres sont perdus ---
const ETUDES := [
	["Banquettes rembourrées", "Moteurs mieux réglés", "Atelier bien rangé"],
	["Vitres fermées", "Pneus à air", "Pièces toutes pareilles"],
	["Chauffage à bord", "Boîte à quatre vitesses", "Moteurs plus sobres"],
	["Lampes douces", "Freins à air", "Pièces refaites chez toi"],
	["Sièges moelleux", "Carrosserie légère", "Un seul agent à bord"],
	["Grandes vitres", "Portes rapides", "Machine à tickets"],
	["Plancher silencieux", "Couloirs de bus", "Conduite économe"],
	["Sièges plus larges", "Priorité aux feux", "Moteurs sobres"],
	["Plancher bas", "Radio dans chaque bus", "Atelier informatisé"],
	["Air frais l’été", "Suivi par satellite", "Moteurs propres"],
	["Écrans d’information", "Montée par toutes les portes", "Batteries recyclées"],
	["Silence à bord", "Voies protégées", "Recharge la nuit"],
	["Air filtré", "Départs au bon moment", "Toits solaires"],
	["Bois et liège à bord", "Carrefours intelligents", "Réparation sur place"],
	["Places pour tous", "Trajets sans arrêt inutile", "Énergie partagée"],
	["Jardins à bord", "Voies magnétiques", "Atelier automatique"]]
func nombre(k: int) -> int: return d().etudes.filter(func(q): return int(q[1]) == k).size()
func attrait() -> float: return 1.0 + 0.03 * nombre(0)
func allure() -> float: return 1.0 + 0.03 * nombre(1)
func cout() -> float: return 1.0 - 0.035 * nombre(2)
func etude(n: int) -> Dictionary:
	var E: Array = ETUDES[n]
	return {"id": "etude", "t": "Le bureau d’études, %d" % (1910 + n * 10), "x": "Trois projets sont prêts, un seul sera construit. Les deux autres sont perdus.", "im": "d_bus", "p": [], "c": [
		[E[0], 0.0, "Confort : 3 % de voyageurs en plus, pour toujours", func(): d().etudes.append([n, 0]), "Les voyageurs parlent encore du nouveau confort"],
		[E[1], 0.0, "Vitesse : 3 % plus rapide, pour toujours", func(): d().etudes.append([n, 1]), "Les trajets ont raccourci"],
		[E[2], 0.0, "Économies : 3,5 % de dépenses en moins, pour toujours", func(): d().etudes.append([n, 2]), "Les dépenses ont baissé"]]}

## --- les saisons : on previent un mois avant ---
const SAISONS := {4: "Dans un mois, l’été : les plages et la montagne se remplissent.", 7: "La rentrée approche : les bus du matin seront pleins en septembre.", 10: "L’hiver arrive : la neige ralentit les routes. Pense aux révisions."}
## la foule selon le mois et la ville ; la moyenne d'une annee vaut a peu pres 1
func saison(v: int) -> float:
	if v < 0: return 1.0
	var mo := int(pa.g.mois) % 12
	var V: Dictionary = li.villes[v]
	var n: String = V.nom
	if n in li.his.COTE or V.reg == "azu" and float(V.tou) > 0.0: return 1.35 if mo in [6, 7] else 1.15 if mo in [5, 8] else 0.86
	if n in li.his.MONT: return 1.25 if mo in [6, 7] else (1.35 if pa.an() >= 1945 else 0.8) if mo in [0, 1, 11] else 0.9
	return 1.12 if mo == 8 else 0.88 if mo in [6, 7] else 1.01

## --- les causes de retard, comptees pour de vrai pendant que les bus roulent ---
const CAUSES := {"trafic": ["Circulation", "Une autre rue évite les embouteillages"], "panne": ["Pannes", "Des révisions poussées, ou un véhicule neuf"], "meteo": ["Mauvais temps", "Rien à faire, sauf attendre"], "foule": ["Foule à l’arrêt", "Un arrêt plus grand fait monter plus vite"]}
func retard(l: Dictionary, k: String, s: float) -> void:
	if not l.has("ret"): l.ret = {}
	l.ret[k] = l.ret.get(k, 0.0) + s
## [cause, secondes par trajet], la plus lourde d'abord
func causes(l: Dictionary) -> Array:
	var A: Dictionary = l.get("ret_a", {}); var B: Dictionary = l.get("ret", {})
	var n: float = A.get("n", 0.0) + B.get("n", 0.0)
	if n < 1.0: return []
	var L := []
	for k in CAUSES:
		var s: float = (A.get(k, 0.0) + B.get(k, 0.0)) / n
		if s >= 1.0: L.append([k, s])
	L.sort_custom(func(a, b): return a[1] > b[1])
	return L
static func duree(s: float) -> String: return "%d s" % roundi(s) if s < 60.0 else "%d min" % roundi(s / 60.0) if s >= 600.0 or fmod(roundf(s), 60.0) < 1.0 else "%d min %02d" % [int(roundf(s)) / 60, int(roundf(s)) % 60]

## --- un mois d'essai : on change une ligne, on compare, on garde ou on revient ---
const REGL := ["prix", "creux", "abo", "boucle"]
func essayer(l: Dictionary) -> void:
	if l.has("essai"): return
	var a := {}
	for k in REGL: a[k] = l.get(k)
	l.essai = {"a": a, "g": float(l.get("gm", 0.0)), "fin": int(pa.g.mois) + 2}
func revenir(l: Dictionary) -> void:
	for k in REGL:
		if l.essai.a[k] == null: l.erase(k)
		else: l[k] = l.essai.a[k]
	l.erase("essai")
	li._tracer(l)
	li.ver += 1

## --- suivre un voyageur : son trajet, minute par minute ---
func voyageur(a: Dictionary) -> Dictionary:
	var Q: Array = pa.g.lignes.filter(func(l): return a.id in l.arrets and li.vehicules_de(l.id).size() > 0)
	if Q.is_empty(): return {}
	var l: Dictionary = Q.pick_random()
	var D := []
	for i in l.arrets: if int(i) != int(a.id) and not li.arret(i).is_empty(): D.append(li.arret(i))
	if D.is_empty(): return {}
	var b: Dictionary = D.pick_random()
	var r: Dictionary = li.rythme(l)
	var i0: int = l.arrets.find(a.id); var i1: int = l.arrets.find(b.id)
	var f := hz.randf() < 0.5
	var tr: float = float(r.aller) * absi(i1 - i0) / maxf(1.0, l.arrets.size() - 1.0)
	var plein: bool = float(a.pax) > li.places(a) * 0.9
	var T := [["Marche", hz.randf_range(1.0, 3.5), "a7b5ad"], ["Attente", r.att * 0.5 * (1.6 if plein else 1.0), "d9a441"], ["En route", maxf(1.0, tr), "3f8f5b"]]
	var ret := 0.0
	for q in causes(l): ret += q[1] / 60.0
	if ret >= 0.2: T.append(["Retard", ret, "c4431f"])
	T.append(["Marche", hz.randf_range(1.0, 3.5), "a7b5ad"])
	var pire: String = "Il attend trop longtemps : ajoute un véhicule." if T[1][1] > maxf(6.0, tr) else "L’arrêt déborde : il laisse partir un bus plein." if plein else "Le retard lui coûte plus que la marche." if ret > 2.0 else "Son trajet se passe bien."
	if f: pire = pire.replace("Il attend", "Elle attend").replace(": il laisse", ": elle laisse")
	return {"n": ("Mme " if f else "M. ") + li.car.NOMS.pick_random(), "met": (li.car.METF if f else li.car.METH).pick_random(), "f": f, "l": l, "a": a, "b": b, "T": T, "pire": pire}

## --- battre ton ancien toi ---
func _temoins() -> Dictionary:
	var j = JSON.parse_string(FileAccess.get_file_as_string(TEMOINS)) if FileAccess.file_exists(TEMOINS) else {}
	return j if j is Dictionary else {}
func noter() -> void:
	var T := _temoins()
	var k: String = d().id
	if not T.has(k): T[k] = {"nom": pa.g.nom, "b": {}}
	T[k].nom = pa.g.nom
	T[k].t = int(Time.get_unix_time_from_system())
	T[k].b[str(pa.an())] = [roundi(pa.g.argent), int(pa.g.voyageurs), pa.g.lignes.size(), li.vie.servies().size()]
	while T.size() > 6:
		var v := ""
		for q in T: if v == "" or T[q].t < T[v].t: v = q
		T.erase(v)
	var f := FileAccess.open(TEMOINS, FileAccess.WRITE)
	if f: f.store_string(JSON.stringify(T))
## la partie d'avant a la meme date : {nom, b:[argent, voyageurs, lignes, villes]}
func ancien() -> Dictionary:
	var T := _temoins()
	var m := ""
	for q in T: if q != d().id and T[q].b.has(str(pa.an())) and (m == "" or T[q].t > T[m].t): m = q
	return {"nom": T[m].nom, "b": T[m].b[str(pa.an())]} if m else {}

func mois() -> void:
	var g: Dictionary = pa.g
	var mo := int(g.mois)
	for l in g.lignes:
		# le gain du mois passe, ligne par ligne
		l.gm = l.gain - float(l.get("g0", 0.0))
		l.g0 = 0.0 if mo % 12 == 0 else l.gain
		l.ret_a = l.get("ret", {})
		l.ret = {}
		if l.has("essai") and mo == int(l.essai.fin):
			var e: float = l.gm - l.essai.g
			pa.notifier("%s, essai fini : %s%s par mois. Garde ou reviens en arrière dans sa fiche." % [l.nom, "+" if e >= 0.0 else "− ", P.eur(absf(e))], "bon" if e >= 0.0 else "mal")
	if SAISONS.has(mo % 12) and mo > 12: pa.notifier(SAISONS[mo % 12])
	if mo % 12 == 0: noter()
	if mo >= 120 and mo % 120 == 0 and mo / 120 <= ETUDES.size(): d().du = mo / 120
	if int(d().du) > 0 and jeu.mode == "carte" and not jeu.cadre.visible and jeu.outils.outil == "":
		var e := etude(int(d().du) - 1)
		d().du = 0
		li.chx.en_cours = e
		jeu.panneaux.evenement(e)
