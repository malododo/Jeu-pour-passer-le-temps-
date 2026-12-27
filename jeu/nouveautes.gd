extends Node
## Les nouveautes du point 12 : defis de conduite, grandes vacances, trains de legende.
const P := preload("res://pieces.gd")
var jeu: Node3D
var li: Node3D
var pa: Node

func _ready() -> void: pa.nouveau_mois.connect(mois)
func d() -> Dictionary:
	if not pa.g.has("nou"): pa.g.nou = {"etoiles": {}, "leg": {}, "renfort": []}
	return pa.g.nou

## ---------- les defis : [cle, nom, consigne, image, "fer" ou "auto", reglages] ----------
const D := [
	["lyon", "Le Paris-Lyon à l’heure", "Arrive à Lyon à l’heure, en train", "v_pacific", "fer", {"vers": "Lyon", "heure": true}],
	["repere", "Au repère, à un mètre", "Arrête un train tout près du repère", "v_x3800", "fer", {"precis": true}],
	["nice", "En douceur jusqu’à Nice", "Arrive à Nice sans bousculer personne", "v_cc7107", "fer", {"vers": "Nice", "doux": true}],
	["pressee", "La Micheline pressée", "Quatre arrêts à l’heure de suite", "v_micheline", "fer", {"serie": 4, "heure": true}],
	["pluie", "Rails mouillés", "Un bel arrêt sous la pluie ou la neige", "v_r141", "fer", {"meteo": true, "precis": true}],
	["nuit", "Le train de nuit", "Un bel arrêt entre 22 h et 5 h", "v_vl", "fer", {"nuit": true, "precis": true}],
	["vapeur", "À toute vapeur", "110 km/h en vapeur, puis un bel arrêt", "v_chap231", "fer", {"vapeur": 110.0, "precis": true}],
	["tgv", "Trois cents à l’heure", "Atteins 260 km/h, puis arrive à l’heure", "v_tgv", "fer", {"vite": 260.0, "heure": true}],
	["grasse", "Un colis pour Grasse", "De Cannes à Grasse, par la montagne", "b_cam2", "auto", {"de": "Cannes", "a": "Grasse"}],
	["corniche", "La corniche de nuit", "De Nice à Monaco, phares allumés", "a_traction", "auto", {"de": "Nice", "a": "Monaco", "nuit": true}],
	["chateau", "Un rendez-vous au château", "De Paris à Versailles, sans rien toucher", "a_ds", "auto", {"de": "Paris", "a": "Versailles"}],
	["falaise", "Le pique-nique aux falaises", "Du Havre à Étretat, avant midi", "a_cv2", "auto", {"de": "Le Havre", "a": "Étretat"}]]
var course := {}          # le defi en voiture qui roule : {i, t, l, chocs}
var serie := 0
var pointe := 0.0
var dur := 0.0
var choisi := 0

func total() -> int:
	var n := 0
	for k in d().etoiles: n += int(d().etoiles[k])
	return n
func _gagner(k: String, n: int, nom: String) -> void:
	var av: int = int(d().etoiles.get(k, 0))
	if n <= av: return
	d().etoiles[k] = n
	var pr := 400.0 * (n - av) * (1.0 + maxf(0.0, pa.an() - 1900.0) * 0.03)
	pr = roundf(pr / 50.0) * 50.0
	pa.gagner(pr, "mis")
	pa.exper(20.0 * (n - av), "Défis de conduite")
	pa._son("win")
	pa.notifier("Défi « %s » : %d étoile%s, prime %s" % [nom, n, "s" if n > 1 else "", P.eur(pr)], "bon")
	jeu.dire("Défi réussi : %d étoile%s" % [n, "s" if n > 1 else ""], "bon")

func _process(dt: float) -> void:
	if not pa.en_jeu: return
	if jeu.mode == "poste" and jeu.poste.fer():
		pointe = maxf(pointe, jeu.poste.vitesse() * 3.6)
		dur = maxf(dur, absf(jeu.poste.acc))
	if course.size():
		if jeu.mode == "attente": return
		if jeu.mode != "auto" or jeu.auto == null: course = {}; return
		course.t += dt
		if course.t > 2.0 and jeu.ai and course.l <= 0.0:
			course.l = jeu.ai.g_reste
			if course.l <= 0.0: course = {}

## un train vient de s'arreter en gare : a : {reste, note, heure, ville}
func arret_fait(a: Dictionary) -> void:
	serie = serie + 1 if a.heure and a.note > 0 else 0
	var h: float = jeu.temps.heure * 24.0
	var f: Dictionary = jeu.poste.f()
	for q in D:
		if q[4] != "fer" or not jeu.poste.fer(): continue
		var c: Dictionary = q[5]
		if a.note < 1 or c.has("vers") and a.ville != c.vers or c.get("heure", false) and not a.heure: continue
		if c.get("meteo", false) and not String(pa.g.get("meteo", "")) in ["pluie", "orage", "neige"]: continue
		if c.get("nuit", false) and h > 5.0 and h < 22.0: continue
		if c.has("serie") and serie < c.serie: continue
		if c.has("vapeur") and not (String(f.get("mod", "")).begins_with("steam") and pointe >= c.vapeur): continue
		if c.has("vite") and pointe < c.vite: continue
		var n: int = 1
		if c.get("precis", false): n = 3 if a.reste <= 1.0 else 2 if a.reste <= 3.0 else 1
		elif c.get("doux", false): n = 3 if dur < 0.6 else 2 if dur < 0.95 else 1
		else: n = a.note
		_gagner(q[0], n, q[1])
	pointe = 0.0
	dur = 0.0

## les trois etoiles d'une course en auto : l'allure moyenne et les chocs
static func note_auto(l: float, t: float, chocs: int) -> int:
	var v := l / maxf(1.0, t) * 3.6
	return clampi((3 if v >= 55.0 else 2 if v >= 40.0 else 1) - (1 if chocs > 3 else 0), 1, 3)
func arrive() -> void:
	if course.is_empty() or course.l <= 0.0: return
	var q: Array = D[course.i]
	var n := note_auto(course.l, course.t, jeu.auto.chocs - course.chocs)
	if q[5].get("nuit", false) and not jeu.auto.phares: n = 1
	course = {}
	_gagner(q[0], n, q[1])
func lancer(i: int) -> void:
	var q: Array = D[i]
	jeu.cadre.fermer()
	if q[4] == "fer":
		var T: Array = pa.g.vehicules.filter(func(v): return v.has("cons"))
		if q[5].has("vers"): T = T.filter(func(v): return _passe(li.ligne(v.ligne), [q[5].vers]))
		if q[5].has("vapeur"): T = T.filter(func(v): return String(li.fiches[v.cons[0]].get("mod", "")).begins_with("steam"))
		if q[5].has("vite"): T = T.filter(func(v): return li.rail.infos(v.cons).vmax >= q[5].vite)
		if T.is_empty(): jeu.dire("Il te faut d’abord un train%s" % (" qui va à " + q[5].vers if q[5].has("vers") else " à vapeur" if q[5].has("vapeur") else " à grande vitesse" if q[5].has("vite") else ""), "mal"); return
		jeu.poste.monter(T[0])
		return
	var A := _ville(q[5].de); var B := _ville(q[5].a)
	if A < 0 or B < 0: return
	if q[5].get("nuit", false): jeu.temps.heure = 0.93
	var a: Dictionary = li.villes[A]; var b: Dictionary = li.villes[B]
	await jeu.conduire_a(Vector3(a.x, 0, a.z))
	while jeu.mode == "attente": await get_tree().process_frame
	if jeu.auto == null: return
	if q[5].get("nuit", false): jeu.auto.allumer(true)
	jeu.guider(Vector3(b.x, 0, b.z), q[5].a)
	course = {"i": i, "t": 0.0, "l": 0.0, "chocs": jeu.auto.chocs}
func _ville(n: String) -> int:
	for i in li.villes.size(): if li.villes[i].nom == n: return i
	return -1
## la ligne passe-t-elle par toutes ces villes ?
func _passe(l: Dictionary, V: Array) -> bool:
	if l.is_empty(): return false
	for n in V:
		var k := _ville(n)
		if k < 0: continue
		var v: Dictionary = li.villes[k]
		if not l.arrets.any(func(i):
			var a: Dictionary = li.arret(i)
			return a.size() and (int(a.get("ville", -1)) == k or Vector2(a.x - v.x, a.z - v.z).length() < v.Rs * 1.6 + 260.0)): return false
	return true

func _etoiles(n: int) -> Control:
	var h := P.rangee([], 2)
	for i in 3:
		var k := P.G if i < n else Color("d8d0ba")
		h.add_child(P.icone('<path fill="#%s" d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z"/>' % k.to_html(false), 15, k, 1.6))
	return h
func defis() -> void:
	var T := []
	for i in D.size():
		var q: Array = D[i]
		var b := P.tuile(P.vignette(q[3]), q[1], q[2], func(): choisi = i; defis(), false, 44, choisi == i)
		var c: Control = b.get_child(b.get_child_count() - 1)
		var r := P.rangee([_etoiles(int(d().etoiles.get(q[0], 0)))], 0)
		r.alignment = BoxContainer.ALIGNMENT_CENTER
		c.add_child(r)
		T.append(b)
	jeu.cadre.montrer("defis", "Défis de conduite", "%d étoile%s sur %d" % [total(), "s" if total() > 1 else "", D.size() * 3], [P.grille(4, T, 8)], {"grand": [690.0, 366.0], "pied": P.rangee([P.large(P.note("Étoiles : à l’heure, en douceur, au bon endroit."), 2.0), P.bouton("Conduire", lancer.bind(choisi))], 12)})
	jeu.panneaux.actuel = "defis"

## ---------- les trains de legende ----------
## [cle, nom, annee, villes, consigne, image, ce qu'il faut]
const L := [
	["bleu", "Le Train Bleu", 1922, ["Paris", "Nice"], "Voitures-lits, de Paris à Nice", "v_vl"],
	["mistral", "Le Mistral", 1950, ["Paris", "Lyon", "Marseille"], "Voitures inox, rapide et à l’heure", "v_vinox"],
	["deauville", "L’autorail de Deauville", 1933, ["Paris", "Deauville"], "Un autorail à plus de 110 km/h", "v_bugatti"],
	["orange", "Le TGV orange", 1981, ["Paris", "Lyon"], "Un TGV sur une ligne à grande vitesse", "v_tgv"]]
func _bon_train(k: String, v: Dictionary) -> bool:
	if not v.has("cons"): return false
	var f: Dictionary = li.fiches[v.cons[0]]
	match k:
		"bleu": return v.cons.has("vl") or v.cons.has("vt2")
		"mistral": return v.cons.has("vinox") or v.cons.has("vdev")
		"deauville": return f.get("cap", 0) > 0 and f.vmax >= 110
	return String(f.get("mod", "")) == "tgv"
## [ligne, train] qui fait vivre cette legende, ou rien
func vit(q: Array) -> Array:
	if pa.an() < q[2]: return []
	for l in pa.g.lignes:
		if l.get("mode", "route") != "rail" or not _passe(l, q[3]): continue
		for v in li.vehicules_de(l.id): if _bon_train(q[0], v): return [l, v]
	return []
func medaille(k: String) -> bool: return int(d().leg.get(k, 0)) >= 12
## une medaille amene du monde sur sa ligne
func elan(a: Dictionary) -> float:
	if not pa.g.has("nou"): return 1.0
	for q in L:
		if medaille(q[0]) and (int(a.get("ville", -1)) >= 0 and li.villes[int(a.ville)].nom in q[3]): return 1.2
	return 1.0
func legendes() -> void:
	var T := []
	var sel := []
	for q in L:
		var n: int = int(d().leg.get(q[0], 0))
		var x := vit(q)
		var et: String = "Médaille gagnée" if n >= 12 else "Plus tard" if pa.an() < q[2] else "%d mois sur 12" % n if x.size() else "À lancer"
		var b := P.tuile(P.vignette(q[5]), q[1], "%d, %s" % [q[2], ", ".join(q[3])], func():
			if x.size(): jeu.panneaux.ligne = x[0]; jeu.panneaux.ouvrir("fiche_ligne")
			else: jeu.dire(q[4], ""), pa.an() < q[2], 62, x.size() > 0 and n < 12)
		var c: Control = b.get_child(b.get_child_count() - 1)
		for t in [[q[4], 11.0, 0, P.S], [et, 12.5, 1, P.VE if n >= 12 or x.size() else P.S]]:
			var e := P.texte(t[0], t[1], t[2], t[3], true)
			e.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
			c.add_child(P.cotes(e))
		T.append(b)
		if x.size() and sel.is_empty(): sel = [q, x]
	var pied := [P.large(P.note("Un an sans retard donne la médaille et beaucoup de voyageurs."))]
	if sel.size(): pied.append(P.bouton("Conduire " + String(sel[0][1]).left(1).to_lower() + String(sel[0][1]).substr(1), func(): jeu.cadre.fermer(); jeu.poste.monter(sel[1][1])))
	jeu.cadre.montrer("legendes", "Les trains de légende", str(pa.an()), [P.grille(4, T, 8)], {"grand": [690.0, 300.0], "pied": P.rangee(pied, 12)})
	jeu.panneaux.actuel = "legendes"

## ---------- les grandes vacances ----------
const PLAGE := ["Nice", "Cannes", "Menton", "Antibes", "Marseille", "Toulon", "Deauville", "Le Havre", "Dieppe", "Étretat", "Saint-Raphaël", "Monaco"]
const NEIGE := ["Grenoble", "Chambéry", "Annecy", "Briançon", "Gap", "Isola 2000", "Auron", "Valberg", "Barcelonnette"]
func _vacances(hiver: bool) -> void:
	var V: Array = NEIGE if hiver else PLAGE
	var LL: Array = pa.g.lignes.filter(func(l): return li.vehicules_de(l.id).size() and V.any(func(n): return _passe(l, [n])))
	if LL.is_empty() or jeu.mode != "carte" or jeu.cadre.visible or jeu.outils.outil != "" or li.chx.en_cours.size(): return
	var l: Dictionary = LL[0]
	var plus := 0.0
	for x in LL:
		var g: float = x.arrets.reduce(func(s, i): return s + li.arret(i).get("pax", 0.0), 0.0)
		if g >= plus: plus = g; l = x
	var fer: bool = l.get("mode", "route") == "rail"
	var v: Dictionary = li.vehicules_de(l.id)[0]
	var pr: float = li.rail.infos(v.cons).prix if fer else li.fiches[v.v].p
	pr = roundf(pr / 100.0) * 100.0
	var lo := roundf(pr * 0.12 / 50.0) * 50.0
	var ou: String = V.filter(func(n): return _passe(l, [n]))[0]
	var e := {"id": "vacances", "cadre": "Les grandes vacances" if not hiver else "Les vacances de neige", "t": "Dans un mois, la foule part vers %s." % ("la mer" if not hiver else "la montagne"), "x": "D’après tes lignes, %s verra deux fois plus de voyageurs vers %s." % [String(l.nom), ou], "im": "v_x3800", "p": [l], "c": [
		["Ajouter un %s" % ("train" if fer else "bus"), pr, "Il restera sur la ligne", func(): pa.g.argent += pr; if fer: li.rail.acheter(l, v.cons.duplicate()) else: li.acheter(l, v.v), "Le renfort a servi tout l’été" if not hiver else "Le renfort a servi tout l’hiver"],
		["Louer pour la saison", lo, "Rendu dans trois mois", func(): li.chx.peser(l.id, 1.35, 4), "Les véhicules loués sont repartis"],
		["Ne rien changer", 0.0, "Du monde restera à quai", func(): pass, "Des vacanciers sont restés à quai"]]}
	li.chx.en_cours = e
	jeu.panneaux.evenement(e)
## la foule des vacances : la mer l'ete a partir de 1936, la neige l'hiver a partir de 1950
func foule(v: int) -> float:
	if v < 0: return 1.0
	var mo := int(pa.g.mois) % 12; var an: int = pa.an(); var n: String = li.villes[v].nom
	if an >= 1936 and mo in [6, 7] and n in PLAGE: return 1.6
	if an >= 1950 and mo in [11, 0, 1] and n in NEIGE: return 1.5
	if mo == 8: return 1.2      # la rentree : ecole et travail reprennent partout
	return 1.0
## la Nationale 7 deborde l'ete, a partir des annees 1950
func nationale() -> bool: return pa.en_jeu and pa.an() >= 1950 and int(pa.g.mois) % 12 in [6, 7]

## un futur modele ne se montre jamais : la gazette dit seulement que quelque chose se prepare
const RUMEURS := {"route": ["Un atelier garde ses portes closes", "Des mécaniciens travaillent jour et nuit sur un nouveau véhicule de route. Personne n’a le droit d’entrer."],
	"tram": ["Des essais de nuit sur les rails", "Des riverains ont entendu passer un tramway inconnu, bien après le dernier service."],
	"metro": ["Du bruit sous la ville", "Des ouvriers parlent d’une rame encore bâchée au fond d’un tunnel."],
	"eau": ["Une coque sous une bâche", "Au chantier naval, un nouveau bateau attend sa mise à l’eau."]}
func _rumeur() -> void:
	var y: int = pa.an() + 1
	for f in li.fiches.values():
		if int(f.y) != y or f.has("cg"): continue
		var g: String = "tram" if String(f.id).begins_with("tram") else String(f.get("m", "route"))
		var r: Array = RUMEURS.get(g, RUMEURS.route)
		li.car.une("Rumeur", r[0], r[1])
		print("RUMEUR ", pa.an(), " ", g)
		return

func mois() -> void:
	var mo := int(pa.g.mois) % 12
	if mo == 5 and pa.an() >= 1936: _vacances(false)
	elif mo == 10 and pa.an() >= 1950: _vacances(true)
	elif mo == 7: pa.notifier("Dans un mois, la rentrée : plus de voyageurs partout", "")
	if mo == 2: _rumeur()
	for q in L:
		if medaille(q[0]): continue
		var x := vit(q)
		if x.is_empty(): continue
		var bon: bool = li.ges.etoiles(x[0])[1]
		d().leg[q[0]] = int(d().leg.get(q[0], 0)) + 1 if bon else 0
		if medaille(q[0]):
			pa.gagner(60000.0, "mis")
			pa.exper(150.0, "Trains de légende")
			pa.notifier("%s : un an sans retard, la médaille est à toi" % q[1], "bon")
			li.car.une("Légende", "%s entre dans la légende" % q[1], "Un an sans un seul retard entre %s. Les voyageurs réservent des semaines à l’avance." % P.liste(q[3]))
