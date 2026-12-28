extends Node
## Les evenements a choix : ce qui se passe, ou, et deux ou trois reponses avec leurs consequences ecrites.
const P := preload("res://pieces.gd")
var jeu: Node3D
var li: Node3D
var pa: Node
var hz := RandomNumberGenerator.new()
var en_cours := {}

func _ready() -> void:
	hz.randomize()
	pa.nouveau_mois.connect(mois)
func d() -> Dictionary:
	if not pa.g.has("chx"): pa.g.chx = {"pro": int(pa.g.mois) + 9, "vus": {}, "suites": [], "chef": false, "malus": []}
	return pa.g.chx

## --- ce qui pese pendant quelques mois sur une ligne, sur les trains, ou sur tout ---
func peser(k, f: float, n: int) -> void: d().malus.append({"k": k, "f": f, "fin": int(pa.g.mois) + n})
func part(l: Dictionary) -> float:
	var m := 1.0
	for q in d().malus: if q.k is String and q.k == "tout" or q.k is String and q.k == "rail" and l.get("mode", "route") == "rail" or not q.k is String and int(q.k) == int(l.id): m *= q.f
	return m

func _v() -> Dictionary:
	# le vehicule le plus use a le plus de chances d'etre touche
	var L: Array = pa.g.vehicules.filter(func(v): return not v.has("cons"))
	if L.is_empty(): return {}
	var a: Dictionary = L.pick_random(); var b: Dictionary = L.pick_random()
	return a if int(a.an) < int(b.an) else b
func _l(fer := false) -> Dictionary:
	var L: Array = pa.g.lignes.filter(func(l): return li.vehicules_de(l.id).size() > 0 and (l.get("mode", "route") == "rail") == fer)
	return L.pick_random() if L.size() else {}
func _ou(l: Dictionary) -> String: return li.villes[maxi(0, li.ville_en(li.arret(l.arrets[0]).x, li.arret(l.arrets[0]).z, 1e9))].nom
func _prix(v: Dictionary, p: float) -> float: return maxf(50.0, roundf(li.fiches[v.v].p * p / 50.0) * 50.0)
func _moral(n: float) -> void: li.ges.d().moral = clampf(li.ges.d().moral + n, 0.0, 100.0)
func _arret_v(v: Dictionary, s: float) -> void: if li.vif.has(v.id): li.vif[v.id].panne = s

## tout ce qui peut arriver maintenant : [poids, evenement]
func possibles() -> Array:
	var g: Dictionary = pa.g
	var ge: Dictionary = li.ges.d()
	var E := []
	var an: int = pa.an(); var mo := int(g.mois) % 12
	var v := _v(); var l := _l(); var t := _l(true)
	if v.size():
		var lv: Dictionary = li.ligne(v.ligne)
		if lv.size():
			var ou := "%s est arrêté %s, sur la ligne %s." % [v.nom, P.a_(_ou(lv)), String(lv.nom).trim_prefix("Ligne ")]
			var age: float = maxf(0.0, an - int(v.an))
			E.append([(0.5 + age * 0.12) * [2.0, 1.0, 0.4][int(ge.ent)], {"id": "panne", "t": "Panne sur la ligne %s" % String(lv.nom).trim_prefix("Ligne "), "x": ou + " Que fait l’atelier ?", "im": "b_" + String(v.v), "p": [v, lv], "petit": true, "c": [
				["Réparer vite", _prix(v, 0.04), "Il repart tout de suite", func(): pass, "La réparation a tenu"],
				["Réparer moins cher", _prix(v, 0.015), "La panne peut revenir", func(): _arret_v(v, 25.0); if hz.randf() < 0.45: peser(lv.id, 0.85, 4), "La réparation à bas prix a coûté du retard"],
				["Le remplacer", li.vie.prix_neuf(v), "Un véhicule neuf prend la ligne", func(): pa.g.argent += li.vie.prix_neuf(v); li.vie.renouveler(v), "Le véhicule neuf roule sans souci"]]}])
			E.append([0.7, {"id": "vol", "t": "Vandalisme au dépôt", "x": "%s a été abîmé cette nuit : vitres cassées et sièges arrachés." % v.nom, "im": "d_bus", "p": [v], "petit": true, "c": [
				["Réparer", _prix(v, 0.02), "Tout est remis en état", func(): pass, "Le dépôt est calme depuis"],
				["Gardien de nuit", 2400.0, "Plus de vol pendant un an", func(): d().vus["vol"] = int(pa.g.mois) + 12, "Le gardien a fait fuir deux rôdeurs"],
				["Laisser", 0.0, "Le personnel perd confiance", func(): _moral(-9.0), "Les voyageurs se plaignent des sièges"]]}])
			E.append([0.7, {"id": "pneu", "t": "Pneu crevé" if an >= 1912 else "Roue cassée", "x": ou + " Les voyageurs descendent en attendant.", "im": "b_" + String(v.v), "p": [v], "petit": true, "c": [
				["Roue de secours", 0.0, "Gratuit, mais le bus attend", func(): _arret_v(v, 45.0), "Le conducteur a changé la roue seul"],
				["Dépanneuse", 180.0, "Il repart aussitôt", func(): pass, "La dépanneuse est venue en dix minutes"]]}])
	if l.size():
		var nl := String(l.nom).trim_prefix("Ligne "); var ou := _ou(l)
		E.append([0.8, {"id": "route", "t": "Route abîmée " + P.a_(ou), "x": "La chaussée s’est effondrée sur le trajet de la ligne %s." % nl, "im": "t_route", "p": [l], "c": [
			["Attendre", 0.0, "Un quart de recettes en moins, 3 mois", func(): peser(l.id, 0.75, 3), "La route a rouvert après trois mois"],
			["Faire un détour", 900.0, "Un dixième en moins, 3 mois", func(): peser(l.id, 0.9, 3), "Le détour a gardé presque tout le monde"],
			["Payer une part", 6000.0, "Réparée tout de suite", func(): _moral(3.0), "La mairie se souvient de ton aide"]]}])
		E.append([0.7, {"id": "travaux", "t": "Travaux en ville " + P.a_(ou), "x": "La mairie refait la rue où s’arrête la ligne %s." % nl, "im": "l_arret", "p": [l], "c": [
			["Déplacer l’arrêt", 1500.0, "La ligne garde ses voyageurs", func(): pass, "L’arrêt provisoire a bien marché"],
			["Suspendre l’arrêt", 0.0, "Un cinquième en moins, 3 mois", func(): peser(l.id, 0.8, 3), "Les riverains ont marché plus loin"]]}])
		if mo >= 5 and mo <= 8: E.append([1.0, {"id": "afflux", "t": "La foule de l’été", "x": "Les vacanciers se pressent sur la ligne %s, %s." % [nl, P.a_(ou)], "im": "l_arret", "p": [l], "c": [
			["Envoyer des renforts", 3500.0, "Un tiers de recettes en plus, 2 mois", func(): peser(l.id, 1.35, 2), "Les renforts ont été remboursés"],
			["Tarif d’été", 0.0, "Un peu plus de recettes, 2 mois", func(): peser(l.id, 1.12, 2), "Le tarif d’été a plu"],
			["Ne rien faire", 0.0, "Des voyageurs restent à quai", func(): _moral(-3.0), "On a parlé des bus bondés tout l’été"]]}])
		E.append([0.45, {"id": "accident", "t": "Accident sur la ligne " + nl, "x": "Un accrochage %s. Deux voyageurs sont légèrement blessés." % P.a_(ou), "im": "l_arret", "p": [l], "c": [
			["Aider les blessés", 4000.0, "Tout le monde s’en souviendra", func(): _moral(8.0), "Une lettre de remerciement est arrivée"],
			["Ouvrir une enquête", 1500.0, "On comprend ce qui s’est passé", func(): _moral(2.0), "L’enquête a fait changer un carrefour"],
			["Se défendre", 0.0, "Le personnel et la ville t’en veulent", func(): _moral(-10.0); peser(l.id, 0.9, 4), "Le procès a duré, la ligne en a souffert"]]}])
	if g.vehicules.size() >= 3 and ge.moral < 52.0: E.append([1.6 if ge.moral < 35.0 else 0.6, {"id": "greve", "t": "Les conducteurs menacent de s’arrêter", "x": "Ils demandent de meilleures journées. Le moral est à %d %%." % int(ge.moral), "im": "b_omni", "p": [], "c": [
		["Négocier", 700.0 * g.vehicules.size(), "Une prime, et le moral remonte", func(): _moral(18.0), "L’accord a tenu"],
		["Service minimum", 0.0, "Un cinquième en moins, 2 mois", func(): peser("tout", 0.8, 2); _moral(-6.0), "L’équipe n’a pas digéré le service minimum"],
		["Attendre", 0.0, "Deux mois de grève", func(): ge.greve = 2, "La grève a coûté cher"]]}])
	if t.size(): E.append([0.6, {"id": "cheminots", "t": "Grève des cheminots", "x": "Les gares s’arrêtent dans tout le pays.", "im": "l_gare", "p": [], "c": [
		["Négocier", 12000.0, "Tes trains roulent", func(): pass, "Tes trains ont roulé pendant la grève"],
		["Augmenter", 0.0, "Salaires élevés dès ce mois-ci", func(): ge.sal = 2, "Tes cheminots sont les mieux payés"],
		["Attendre", 0.0, "Moitié moins de recettes des trains, 2 mois", func(): peser("rail", 0.5, 2), "Les trains ont repris au bout de deux mois"]]}])
	if li.ges.indice() > 1.3 and g.vehicules.size() >= 2: E.append([1.8, {"id": "carburant", "t": "Le carburant flambe", "x": "Il coûte %d %% de plus qu’en temps normal." % roundi((li.ges.indice() - 1.0) * 100.0), "im": "t_route", "p": [], "c": [
		["Monter les billets", 0.0, "Un peu plus de recettes, l’équipe entend les plaintes", func(): peser("tout", 1.1, 8); _moral(-5.0), "Les voyageurs ont fini par accepter"],
		["Absorber", 0.0, "Rien ne change pour les voyageurs", func(): _moral(4.0), "Ta compagnie a gardé ses prix"],
		["Rouler moins", 0.0, "Un dixième de recettes en moins, mais 4 000 € d’économie", func(): peser("tout", 0.9, 5); pa.gagner(4000.0, "event"), "Les horaires réduits ont tenu"]]}])
	if mo in [11, 0, 1] and l.size(): E.append([1.0, {"id": "neige", "t": "Tempête de neige", "x": "Les routes sont blanches. Faut-il rouler ?", "im": "m_chateau_fort", "p": [], "c": [
		["Ralentir", 0.0, "Un dixième en moins ce mois-ci", func(): peser("tout", 0.9, 1), "Aucun accident pendant la tempête"],
		["Suspendre", 0.0, "Un tiers en moins, l’équipe apprécie", func(): peser("tout", 0.67, 1); _moral(6.0), "L’équipe a apprécié ta prudence"],
		["Tout maintenir", 0.0, "Trois bus risquent la panne", func(): for i in 3: _arret_v(_v(), 30.0), "Rouler sous la neige a abîmé les bus"]]}])
	if g.vehicules.size() >= 5: E.append([0.6, {"id": "equipe", "t": "Il manque des conducteurs", "x": "%d véhicules, et pas assez de monde pour les conduire tous." % g.vehicules.size(), "im": "b_omni", "p": [], "c": [
		["Former", 400.0 * g.vehicules.size(), "Long, mais durable", func(): _moral(7.0), "Les nouveaux conducteurs sont fiers"],
		["Mieux payer", 0.0, "Salaires élevés dès ce mois-ci", func(): ge.sal = 2, "Les candidats se sont bousculés"],
		["Réduire le service", 0.0, "Un sixième en moins, 3 mois", func(): peser("tout", 0.84, 3), "Le service réduit a déçu"]]}])
	var neuf: Array = g.vehicules.filter(func(x): return not x.has("cons") and int(x.an) == an)
	if neuf.size():
		var x: Dictionary = neuf[-1]
		E.append([0.5, {"id": "livraison", "t": "Pièces en retard", "x": "Le constructeur de %s livre les pièces avec un mois de retard." % x.nom, "im": "b_" + String(x.v), "p": [x], "c": [
			["Attendre", 0.0, "Il s’arrête un peu, le constructeur te rembourse 8 %", func(): _arret_v(x, 40.0); pa.gagner(_prix(x, 0.08), "other"), "Le constructeur a tenu parole"],
			["Louer un bus", 700.0, "La ligne ne change pas", func(): pass, "Le bus loué est reparti"]]}])
	return E.filter(func(e): return int(g.mois) - int(d().vus.get(e[1].id, -99)) >= 12)

## jamais deux questions coup sur coup : quatre mois au moins entre deux fenetres, d'ou qu'elles viennent
func libre() -> bool: return int(pa.g.mois) - int(d().get("der", -99)) >= 4
func montrer(e: Dictionary) -> void:
	en_cours = e
	d()["der"] = int(pa.g.mois)
	d().pro = maxi(int(d().pro), int(pa.g.mois) + 4)
	jeu.panneaux.evenement(e)

func tirer() -> Dictionary:
	var E := possibles()
	var s := 0.0
	for e in E: s += e[0]
	var r := hz.randf() * s
	for e in E:
		r -= e[0]
		if r <= 0.0: return e[1]
	return {}

func mois() -> void:
	if pa.admin(): return
	var o := d()
	var mo := int(pa.g.mois)
	o.malus = o.malus.filter(func(q): return int(q.fin) > mo)
	for s in o.suites.duplicate():
		if int(s.m) <= mo:
			pa.notifier(s.t, "")
			o.suites.erase(s)
	if mo < int(o.pro) or pa.g.lignes.is_empty(): return
	if not libre() or jeu.mode != "carte" or jeu.cadre.visible or jeu.outils.outil != "": return
	var e := tirer()
	if e.is_empty(): o.pro = mo + 2; return
	o.pro = mo + hz.randi_range(4, 6)
	if o.chef and e.get("petit", false):
		repondre(e, 0)
		pa.notifier("%s : le chef d’atelier s’en est occupé." % e.t, "bon")
		return
	montrer(e)

func repondre(e: Dictionary, i: int) -> bool:
	var c: Array = e.c[i]
	if c[1] > pa.g.argent and c[1] > 0.0: return false
	d().vus[e.id] = int(pa.g.mois)
	if c[1] > 0.0: pa.payer(c[1], "vmaint" if e.get("petit", false) else "event")
	(c[3] as Callable).call()
	d().suites.append({"m": int(pa.g.mois) + 6, "t": "%s, six mois après : %s." % [e.get("court", e.t), String(c[4]).left(1).to_lower() + String(c[4]).substr(1)]})
	pa.exper(40.0, "Événements bien gérés")
	en_cours = {}
	return true
