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
	return {"id": "etude", "cadre": "Bureau d’études", "t": "Quel projet pour %d ?" % (1910 + n * 10), "x": "Trois projets sont prêts, un seul sera construit. Les deux autres sont perdus.", "im": "d_bus", "p": [], "c": [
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
const REGL := ["cad", "nuit", "prix", "creux", "abo", "red", "ete", "boucle"]
func essayer(l: Dictionary) -> void:
	if l.has("essai"): return
	var a := {}
	for k in REGL: a[k] = l.get(k)
	l.essai = {"a": a, "g": float(l.get("gm", 0.0)), "fin": int(pa.g.mois) + 2}
## avant de changer : ce que la ligne gagnerait par mois de plus ou de moins, avec le meme calcul que le jeu. Vide s'il manque un mois de recul
func _demande(l: Dictionary, ete: bool) -> float:
	var s := 0.0
	for i in l.arrets:
		var a: Dictionary = li.arret(i)
		if a.is_empty(): continue
		var m: Dictionary = li.mob.get(int(a.id), {})
		if m.is_empty(): continue
		var x: float = (m.pop / 12.0 + m.tou * 0.012) * 1.45 * li.ech_mois
		for f in li.facteurs(a, m): if f[0] != "Le billet d’été": x *= f[1]
		# l'ete ne dure que quatre mois : on compte la moyenne de l'annee
		if ete: x *= 1.0 + (0.10 + 0.20 * clampf(float(m.tou) / 2500.0, 0.0, 1.0)) / 3.0
		s += x
	return s
func _billet(l: Dictionary) -> float: return float(l.prix) * (0.92 if l.get("abo", false) else 1.0) * (0.93 if l.get("red", false) else 1.0) * (1.0 - 0.10 / 3.0 if l.get("ete", false) else 1.0)
func essai_de(l: Dictionary, k: String, val) -> Dictionary:
	var c: Dictionary = l.get("cpt", {}); var n: float = fmod(float(pa.g.mois) + float(pa.g.frac), 12.0)
	var rec: float = c.get("pax", 0.0); var cout_: float = c.get("staff", 0.0) + c.get("energy", 0.0) + c.get("vmaint", 0.0)
	if n < 1.0 or rec <= 0.0: return {}
	rec /= n; cout_ /= maxf(1.0, floorf(n))
	li.habitants()
	var ry: Dictionary = li.rythme(l); var C := 0.0
	for v in li.vehicules_de(l.id): C += li.cap_de(v)
	C *= pa.DUREE_MOIS / maxf(20.0, ry.att * ry.n * 60.0) * (1.0 if l.boucle else 2.0) * 1.6
	var servis := func(d: float, c_: float) -> float: return d / pow(1.0 + pow(d / maxf(1.0, c_), 3.0), 1.0 / 3.0)
	var K := [1.0, 0.86, 0.72]; var R := [1.0, 0.93, 0.88]
	var garde = l.get(k)
	var S := []; var B := []; var cr := []
	var V := {}
	for i in l.arrets:
		var a: Dictionary = li.arret(i)
		if not a.is_empty(): V[li.ville_en(a.x, a.z)] = true
	for t in 2:
		if t: l[k] = val
		var d: float = _demande(l, l.get("ete", false))
		# un billet cher ou bon marche fait bouger la reputation, donc le monde
		if t and k == "prix":
			var g := func(p: float) -> float: return -12.0 if p > 1.1 else 10.0 if p < 0.9 else 0.0
			var dr: float = g.call(float(val)) - g.call(float(garde)); var q := 0.0
			for v in V:
				var x0: float = li.ges.attrait(v); var r0: float = li.ges.rep(v)
				li.ges.bouger_rep(v, dr); q += li.ges.attrait(v) / maxf(0.01, x0); li.ges.bouger_rep(v, r0 - li.ges.rep(v))
			d *= q / maxf(1.0, V.size())
		cr.append(li.creux(l)); S.append(servis.call(d, C * K[cr[t]])); B.append(_billet(l))
	if garde == null: l.erase(k)
	else: l[k] = garde
	var f: float = S[1] / maxf(0.01, S[0])
	return {"voy": f - 1.0, "net": rec * f * B[1] / maxf(0.01, B[0]) - rec - cout_ * (R[cr[1]] / R[cr[0]] - 1.0)}
## en combien de temps un vehicule de plus se rembourse sur cette ligne, d'apres ses vrais comptes ; [phrase, vrai si cela vaut le coup]
func remboursement(l: Dictionary, prix: float, cap: float, run: float) -> Array:
	var c: Dictionary = l.get("cpt", {}); var n: float = fmod(float(pa.g.mois) + float(pa.g.frac), 12.0)
	var rec: float = c.get("pax", 0.0)
	if n < 1.0 or rec <= 0.0 or prix <= 0.0: return []
	rec /= n
	li.habitants()
	var ry: Dictionary = li.rythme(l); var C := 0.0
	for v in li.vehicules_de(l.id): C += li.cap_de(v)
	if C <= 0.0: return []
	var tours: float = pa.DUREE_MOIS / maxf(20.0, ry.att * ry.n * 60.0) * (1.0 if l.boucle else 2.0) * 1.6
	var servis := func(d: float, c_: float) -> float: return d / pow(1.0 + pow(d / maxf(1.0, c_), 3.0), 1.0 / 3.0)
	var d: float = _demande(l, l.get("ete", false))
	var plus: float = servis.call(d, (C + cap) * tours) / maxf(0.01, servis.call(d, C * tours)) - 1.0
	var df: Dictionary = li.sim.diff[int(pa.g.diff)]
	var net: float = rec * plus - run / 12.0 * float(df.run) * li.ech_mois * li.dep.part(l) * cout()
	var mois_: float = prix / net if net > 0.0 else 9999.0
	if mois_ > 300.0: return ["La ligne a déjà assez de places", false]
	if mois_ < 18.0: return ["Remboursé en %d mois environ" % maxi(1, ceili(mois_)), true]
	return ["Remboursé en %d ans environ" % maxi(2, roundi(mois_ / 12.0)), true]
## une phrase courte sous un reglage : chaque autre choix, et ce qu'il changerait
func phrase(l: Dictionary, k: String, choix: Array, ici) -> String:
	var o := []
	for q in choix:
		if q[0] == ici: continue
		var e := essai_de(l, k, q[0])
		if e.is_empty(): return ""
		var n: float = roundf(e.net / 10.0) * 10.0
		o.append("%s : %s%s" % [q[1], "+ " if n >= 0.0 else "− ", preload("res://pieces.gd").eur(absf(n))])
	return "Par mois, environ. " + "  ".join(o)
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
	if pa.admin(): return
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

## --- le bilan de l'annee : une page de gazette, et un choix pour l'annee qui vient ---
func _dresser() -> Dictionary:
	var g: Dictionary = pa.g
	var o := d()
	var an: int = pa.an() - 1
	var res: float = pa.somme(g.an_avant.plus) - pa.somme(g.an_avant.moins)
	var S: Array = li.vie.servies().keys().map(func(v): return li.villes[v].nom)
	var avant: Dictionary = o.get("photo", {"voy": 0, "villes": [], "v": 0})
	var bien := []; var mal := []
	var neuves := S.filter(func(n): return not n in avant.villes)
	if neuves.size(): bien.append("%s %s ta compagnie" % [", ".join(neuves.slice(0, 3)), "découvrent" if neuves.size() > 1 else "découvre"])
	var A: Array = g.lignes.filter(func(l): return li.vehicules_de(l.id).size() > 0)
	A.sort_custom(func(x, y): return x.gain_avant > y.gain_avant)
	if A.size() and A[0].gain_avant > 0.0: bien.append("%s est ta meilleure ligne : %s" % [A[0].nom, P.eur(A[0].gain_avant)])
	if A.size() > 1 and A[-1].gain_avant < 0.0: mal.append("%s perd de l’argent : %s" % [A[-1].nom, P.eur(A[-1].gain_avant)])
	var et: int = A.filter(func(l): return li.ges.etoiles(l).count(true) == 3).size()
	if et: bien.append("%d ligne%s à trois étoiles" % [et, "s" if et > 1 else ""])
	var pe := 0.0
	for a in g.arrets: pe += a.get("perdus", 0.0)
	if pe > 60.0: mal.append("%s voyageurs par mois renoncent, faute de place" % P.nb(pe))
	if li.ges.d().moral < 40.0: mal.append("Le personnel est mécontent")
	if li.ges.d().pannes > int(o.get("pan", 0)) + 4: mal.append("%d pannes dans l’année" % (li.ges.d().pannes - int(o.get("pan", 0))))
	o.pan = li.ges.d().pannes
	var r := {"an": an, "res": res, "voy": int(g.voyageurs) - int(avant.voy), "voy0": int(avant.v), "villes": S.size(), "bien": bien.slice(0, 3), "mal": mal.slice(0, 2)}
	o.photo = {"voy": int(g.voyageurs), "villes": S, "v": r.voy}
	li.car.une("Bilan", "%d, une année %s pour %s" % [an, "faste" if res > 0.0 else "difficile", pa.nom_c()], "%s voyageurs en un an, et %s. %s" % [P.nb(r.voy), ("un bénéfice de " if res > 0.0 else "une perte de ") + P.eur(absf(res)), (bien[0] + ".") if bien.size() else ""])
	return r
## [nom, prix, consequence, effet]
func budgets() -> Array:
	var p: float = maxf(1000.0, roundf(maxf(0.0, pa.somme(pa.g.an_avant.plus)) * 0.04 / 500.0) * 500.0)
	return [["Les voyageurs", p, "Peinture et bancs neufs : ta réputation monte partout", func(): for v in li.vie.servies(): li.ges.bouger_rep(v, 5.0)],
		["Le personnel", p, "Une prime et une fête : le moral remonte", func(): li.ges.d().moral = minf(100.0, li.ges.d().moral + 14.0)],
		["Garder l’argent", 0.0, "Rien ne change", func(): pass]]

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
	li.rail.sommeil()
	if SAISONS.has(mo % 12) and mo > 12: pa.notifier(SAISONS[mo % 12])
	if mo % 12 == 0:
		noter()
		if mo >= 12: d().bilan = _dresser()
	if mo >= 120 and mo % 120 == 0 and mo / 120 <= ETUDES.size(): d().du = mo / 120
	if pa.admin():        # dans le monde libre, rien ne coupe le jeu
		d().bilan = {}
		d().du = 0
	if d().get("bilan", {}).size() and jeu.mode == "carte" and not jeu.cadre.visible and jeu.outils.outil == "":
		jeu.panneaux.bilan_an(d().bilan)
		d().bilan = {}
	elif int(d().du) > 0 and jeu.mode == "carte" and not jeu.cadre.visible and jeu.outils.outil == "":
		var e := etude(int(d().du) - 1)
		d().du = 0
		li.chx.en_cours = e
		jeu.panneaux.evenement(e)
