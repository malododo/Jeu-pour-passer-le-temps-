extends Node
## Les huit chapitres de l'histoire (point 11 du plan) : cinq missions, un choix qui a une suite, puis une page de gazette.
const P := preload("res://pieces.gd")
var jeu: Node3D
var li: Node3D
var pa: Node

## annee d'ouverture, titre, image, texte, cinq missions
const CH := [
	[1900, "Les débuts", "l_tour", "L’Exposition universelle ouvre à Paris. Tu as une diligence, un omnibus et une ville : tout reste à inventer.", ["Crée ta première ligne", "Dessers un marché ou le centre d’une ville", "Mets en service un bus à moteur", "Pose ta première voie ferrée", "Emmène 400 voyageurs de l’Exposition, depuis Paris"]],
	[1908, "Le rail", "c_1908", "Le réseau s’étend. La Seine déborde en 1910, puis la guerre gronde au loin : il faudra tenir avec moins de monde.", ["Relie deux villes par le train", "Agrandis une halte : trois voies à quai", "Ravitaille Paris, inondée en 1910", "Garde des lignes ouvertes pendant la guerre", "Offre un an d’entretien soigné à tes machines"]],
	[1920, "Les années folles", "c_1920", "On reconstruit, on danse, on part au soleil. Le Train Bleu file vers la Côte d’Azur, et les congés payés arrivent en 1936.", ["Remets en état : renouvelle trois véhicules", "Fais rouler un tramway électrique", "Mène les vacanciers dans deux villes de bord de mer", "Mets un autorail rapide en service", "Tiens l’été 1936 : 1 500 voyageurs en quatre mois"]],
	[1938, "La SNCF", "l_p241", "Le 1er janvier 1938, les grandes compagnies ne font plus qu’une. Puis viennent la pénurie et les ponts coupés.", ["Choisis ton rôle", "Roule sans carburant : un véhicule électrique", "Garde une ligne ouverte pendant la pénurie", "Protège tes machines : un an d’entretien soigné", "Prépare l’après : mets 500 000 € de côté"]],
	[1945, "Reconstruire", "c_1945", "Des ponts sont détruits, des villes sont à rebâtir. Il faut du ciment, des trains et du courage.", ["Rouvre le pont de Rouen", "Relie Le Havre à une autre ville", "Remplace cinq vieilles machines", "Dessers les nouveaux quartiers : douze villes", "Mets en service ton premier train électrique"]],
	[1960, "La voiture arrive", "c_1960", "Chacun veut sa voiture. De petites lignes ferment, et le pétrole flambe en 1973.", ["Sauve une petite ligne : un village desservi, sans perte", "Ouvre un métro", "Traverse le choc de 1973 sans année à perte", "Bats la voiture : une ligne de plus de 1 km plus rapide", "Modernise une gare : quatre voies à quai"]],
	[1981, "La grande vitesse", "fond", "260 km/h entre Paris et Lyon. Le TGV change la carte de France.", ["Construis une ligne à grande vitesse", "Relie Paris et Lyon par le train", "Adapte deux gares : quatre voies à quai", "Garde trois trains du quotidien", "Tiens l’heure pendant un an sur une ligne de train"]],
	[1990, "Le siècle s’achève", "c_1990", "L’air des villes est gris, le tramway revient, et le monde entier arrive en 1998 pour la Coupe du monde.", ["Ouvre un tramway moderne", "Réduis la pollution : la moitié de tes véhicules à l’électricité", "Réussis la Coupe du monde : 3 000 voyageurs en deux mois", "Relie un aéroport", "Choisis ton dernier grand projet"]]]
## pourquoi chaque transport arrive : affiche avec le niveau
const RAISON := {
	2: "Une diligence met une journée entre deux villes. Le rail, une heure.",
	5: "Les rues sont bouchées par les fiacres. Des rails dans la chaussée, et l’on passe.",
	8: "Des villages n’auront jamais de gare. Un autocar y monte tous les matins.",
	9: "Des ports et des îles attendent. L’eau aussi est une route.",
	12: "Le charbon coûte cher et noircit les gares. Un fil au-dessus des voies suffit.",
	13: "Paris est pleine : il n’y a plus de place dans la rue. Reste le sous-sol.",
	15: "Des côtes trop raides pour un tram : un bus, deux perches, et plus de fumée.",
	18: "La voiture et l’avion prennent tes voyageurs. Il faut aller trois fois plus vite."}
## ce que la gazette raconte de chaque mission reussie
const RECIT := [
	["une première ligne", "le marché desservi", "un bus à moteur", "une voie ferrée posée", "les visiteurs de l’Exposition bien menés"],
	["deux villes reliées par le train", "une halte agrandie", "Paris ravitaillée pendant la crue", "des lignes ouvertes toute la guerre", "des machines soignées"],
	["un parc remis en état", "un tramway électrique", "les vacanciers au bord de la mer", "un autorail rapide", "un été 1936 réussi"],
	["un rôle choisi", "des véhicules sans carburant", "une ligne restée ouverte", "des machines protégées", "de quoi préparer l’après"],
	["le pont de Rouen rouvert", "Le Havre relié", "un parc remplacé", "les nouveaux quartiers desservis", "un train électrique"],
	["une petite ligne sauvée", "un métro", "le choc de 1973 traversé", "une ligne plus rapide que la voiture", "une gare modernisée"],
	["une ligne à grande vitesse", "Paris et Lyon reliées", "des gares adaptées", "les trains du quotidien gardés", "un an à l’heure"],
	["un tramway moderne", "un air plus propre", "une Coupe du monde réussie", "un aéroport relié", "un grand projet laissé à la France"]]
const MER := ["Cannes", "Nice", "Menton", "Antibes", "Monaco", "Beaulieu-sur-Mer", "Villefranche-sur-Mer", "Juan-les-Pins", "Saint-Raphaël", "Deauville", "Trouville", "Étretat", "Cabourg", "Dieppe", "Fécamp", "Cassis", "La Ciotat"]
## mois ou le choix du chapitre arrive (le quatrieme a sa propre fenetre)
const QUAND := [24, 121, 48 + 240, -1, 12 + 540, 96 + 720, 24 + 972, 24 + 1080]

func d() -> Dictionary:
	if not pa.g.has("cha"):
		pa.g.cha = {"cpt": {}, "choix": {}, "effets": [], "elan": 1.0}
		# une partie commencee avec les anciens objectifs : le chapitre en cours repart avec ses cinq missions
		var f: Dictionary = pa.g.get("objectifs", {}).get(str(int(pa.g.chapitre)), {})
		if not f.has("fin"): pa.g.objectifs.erase(str(int(pa.g.chapitre)))
	return pa.g.cha
func cpt(k: String) -> float: return float(d().cpt.get(k, 0.0))
func _cpt(k: String, v: float) -> void: d().cpt[k] = v
func _suite(k: String, ok: bool) -> void: _cpt(k, cpt(k) + 1.0 if ok else 0.0)

## --- ce que les choix changent, pour un temps ---
func _effet(k: String, v: Array, f: float, n: int) -> void: d().effets.append({"k": k, "v": v, "f": f, "fin": int(pa.g.mois) + n})
func _vaut(q: Dictionary, v: int) -> bool: return q.v.is_empty() or v >= 0 and li.villes[v].nom in q.v
func recette(v: int, fer: bool) -> float:
	var m := 1.0
	if pa.g.get("mode", "") != "histoire" or not pa.g.has("cha"): return m
	for q in pa.g.cha.effets: if (q.k == "rec" or q.k == "fer" and fer) and _vaut(q, v): m *= q.f
	return m
func affluence(v: int) -> float:
	var m := 1.0
	if pa.g.get("mode", "") != "histoire" or not pa.g.has("cha"): return m
	for q in pa.g.cha.effets: if q.k == "aff" and _vaut(q, v): m *= q.f
	return m
func transporte(de: Dictionary, q: float) -> void:
	if pa.g.get("mode", "") == "histoire" and int(pa.g.chapitre) == 0 and li.ville_en(de.x, de.z) == 0: _cpt("expo", cpt("expo") + q)

## --- les missions ---
func _trains() -> Array: return pa.g.vehicules.filter(func(v): return v.has("cons") and li.ligne(v.ligne).size())
func _elec(v: Dictionary) -> bool: return li.ges.electrique(v)
func _tram(v: Dictionary) -> bool: return not v.has("cons") and jeu.panneaux._famille(li.fiches[v.v]) == "Trams"
func _roule() -> Array: return pa.g.lignes.filter(func(l): return li.vehicules_de(l.id).size() > 0)
func _deux_villes() -> bool:
	return _roule().any(func(l):
		if l.get("mode", "route") != "rail": return false
		var V := {}
		for i in l.arrets: V[li.ville_en(li.arret(i).x, li.arret(i).z, 900.0)] = 1
		V.erase(-1)
		return V.size() >= 2)
func _quais(n: int) -> int: return pa.g.gares.filter(func(q): return int(q.n) >= n).size()
func _village() -> bool:
	return _roule().any(func(l): return maxf(float(l.get("gain", 0.0)), float(l.get("gain_avant", 0.0))) > 0.0 and l.arrets.any(func(i):
		var v: int = li.ville_en(li.arret(i).x, li.arret(i).z)
		return v >= 0 and int(li.villes[v].rang) >= 3))
func _aeroport() -> bool:
	return li.sim.aeros.any(func(a): return li.tous().any(func(s): return s.servi and Vector2(s.x - a.x, s.z - a.z).length() < 700.0))

func fait(c: int, i: int) -> bool:
	var g: Dictionary = pa.g
	var his: Node = li.his
	var T := _trains()
	match c * 10 + i:
		0: return _roule().size() > 0
		1: return li.tous().any(func(a): return a.servi and ("Marché" in String(a.nom) or "Halle" in String(a.nom) or li.villes.any(func(v): return Vector2(a.x - v.x, a.z - v.z).length() < 140.0)))
		2: return g.vehicules.any(func(v): return not v.has("cons") and int(li.fiches[v.v].y) >= 1905 and not li.fiches[v.v].has("m") and not li.fiches[v.v].has("cg") and jeu.panneaux._famille(li.fiches[v.v]) in ["Bus", "Cars"])
		3: return g.voies.size() > 0
		4: return cpt("expo") >= 400.0
		10: return _deux_villes()
		11: return _quais(3) >= 1
		12: return cpt("crue") >= 1.0
		13: return cpt("guerre") >= 40.0
		14, 33: return cpt("soin") >= 12.0
		20: return int(g.renouveles) - int(cpt("ren")) >= 3
		21: return g.vehicules.any(func(v): return _tram(v) and _elec(v))
		22: return his.zone(MER, 2)
		23: return T.any(func(v): return v.cons.any(func(k): return String(li.fiches[k].get("mod", "")).begins_with("railcar") and float(li.fiches[k].vmax) >= 90.0))
		24: return cpt("ete") >= 1500.0
		30: return g.get("sncf", "") != ""
		31: return g.vehicules.any(_elec)
		32: return cpt("penurie") >= 30.0
		34: return float(g.argent) - float(g.emprunt) >= 500000.0
		40: return cpt("pont") >= 1.0
		41: return li.villes.any(func(v): return v.nom != "Le Havre" and Vector2(v.x - his.ville("Le Havre").x, v.z - his.ville("Le Havre").z).length() < 12000.0 and his.sert(v.nom) and his.relie("Le Havre", v.nom))
		42: return int(g.renouveles) - int(cpt("ren")) >= 5
		43: return his.nb_villes() >= 12
		44: return T.any(_elec)
		50: return _village()
		51: return his._metro()
		52: return cpt("choc") >= 1.0
		53: return _roule().any(func(l): return li.rythme(l).len > 2500.0 and li.rythme(l).len / 2.0 / maxf(0.1, li.rythme(l).aller) * 0.06 > 24.0)
		54: return _quais(4) >= 1
		60: return g.voies.any(func(v): return int(v.type) == 2)
		61: return his.relie("Paris", "Lyon", true)
		62: return _quais(4) >= 2
		63: return T.filter(func(v): return not v.cons.any(func(k): return String(li.fiches[k].get("mod", "")).begins_with("tgv"))).size() >= 3
		64: return cpt("heure") >= 12.0
		70: return g.vehicules.any(func(v): return _tram(v) and int(li.fiches[v.v].y) >= 1985)
		71: return g.vehicules.size() >= 4 and g.vehicules.filter(_elec).size() * 2 >= g.vehicules.size()
		72: return cpt("coupe") >= 3000.0
		73: return _aeroport()
		74: return d().choix.has("7")
	return false

## ce qui avance peu a peu : [fait, but, mot au pluriel, mot au singulier]
func compte(c: int, i: int) -> Array:
	var g: Dictionary = pa.g
	match c * 10 + i:
		4: return [cpt("expo"), 400.0, "voyageurs", "voyageur"]
		13: return [cpt("guerre"), 40.0, "mois", "mois"]
		14, 33: return [cpt("soin"), 12.0, "mois", "mois"]
		20: return [float(g.renouveles) - cpt("ren"), 3.0, "véhicules", "véhicule"]
		24: return [cpt("ete"), 1500.0, "voyageurs", "voyageur"]
		32: return [cpt("penurie"), 30.0, "mois", "mois"]
		34: return [maxf(0.0, float(g.argent) - float(g.emprunt)), 500000.0, "€", "€"]
		42: return [float(g.renouveles) - cpt("ren"), 5.0, "machines", "machine"]
		43: return [float(li.his.nb_villes()), 12.0, "villes", "ville"]
		64: return [cpt("heure"), 12.0, "mois", "mois"]
		72: return [cpt("coupe"), 3000.0, "voyageurs", "voyageur"]
	return []
## une mission qui se paie : [bouton, prix]
func action(c: int, i: int) -> Array:
	return ["Rouvrir le pont", 150000.0] if c == 4 and i == 0 and cpt("pont") < 1.0 else []
func agir() -> void:
	if float(pa.g.argent) < 150000.0: jeu.dire("Il te manque %s" % P.eur(150000.0 - float(pa.g.argent)), "mal"); return
	pa.payer(150000.0, "build")
	_cpt("pont", 1.0)
	_rep("Rouen", 25.0)
	li.car.une("Chantier", "Le pont de Rouen rouvre", "Les premiers voyageurs ont traversé la Seine ce matin, sous les applaudissements des ouvriers.")
	li.his.juger()

func _rep(n: String, x: float) -> void:
	for k in li.villes.size(): if li.villes[k].nom == n: li.ges.bouger_rep(k, x)
func _pop(n: String, f: float) -> void:
	for k in li.villes.size(): if li.villes[k].nom == n: li.pop[k] *= f

## --- les choix ---
func _villages() -> Array:
	var L := []
	for a in li.tous():
		var v: int = li.ville_en(a.x, a.z)
		if a.servi and v >= 0 and int(li.villes[v].rang) >= 3 and not li.villes[v].nom in L: L.append(li.villes[v].nom)
	return L.slice(0, 3)
func choix(c: int) -> Dictionary:
	var e := {"id": "chap%d" % c, "p": [], "cadre": "Ton choix", "court": "Ton choix de %d" % (1900 + maxi(0, QUAND[c]) / 12)}
	match c:
		0: e.merge({"t": "Emprunter, ou t’associer ?", "x": "Il faut de l’argent pour grandir. La banque prête. Armand Delmas, patron d’une compagnie rivale, propose de s’associer.", "im": "m_mairie", "c": [
			["La banque", 0.0, "40 000 € tout de suite, à rembourser", func(): pa.g.argent += 40000.0; pa.g.emprunt += 40000.0, "La banque te fait confiance"],
			["Armand Delmas", 0.0, "70 000 € tout de suite. Il réclamera sa part en 1912", func(): pa.gagner(70000.0, "event"); _cpt("delmas", 1.0), "Delmas suit tes comptes de près"]]})
		1: e.merge({"t": "Paris a les pieds dans l’eau", "x": "La Seine a envahi les rues. Des familles entières attendent sur les toits.", "im": "m_notredame", "c": [
			["Aider gratuitement", 15000.0, "Paris s’en souviendra dix ans", func(): _rep("Paris", 30.0); _effet("aff", ["Paris"], 1.2, 120), "Paris n’oublie pas tes omnibus dans l’eau"],
			["Protéger mes lignes", 0.0, "Tes véhicules restent au sec, Paris t’en veut", func(): _rep("Paris", -25.0); _effet("aff", ["Paris"], 0.92, 60), "Paris se souvient que tu n’es pas venu"]]})
		2: e.merge({"t": "Luxe, ou billets pour tous ?", "x": "On se bouscule pour voyager. À qui veux-tu parler ?", "im": "m_negresco", "c": [
			["Le luxe", 0.0, "Dix ans de trains mieux payés, mais moins de monde", func(): _effet("fer", [], 1.25, 120); _effet("aff", [], 0.92, 120), "Tes voitures de luxe font parler d’elles"],
			["Des billets pour tous", 0.0, "Dix ans de foule, un peu moins chers", func(): _effet("aff", [], 1.18, 120); _effet("rec", [], 0.96, 120), "On te remercie dans les faubourgs"]]})
		4:
			var f := func(n: String): _pop(n, 1.15); _rep(n, 25.0); _effet("aff", [n], 1.4, 96); for o in ["Le Havre", "Caen", "Rouen"]: if o != n: _rep(o, -10.0)
			e.merge({"t": "Quelle ville d’abord ?", "x": "Trois villes sont à terre, et il n’y a de rails que pour une. Les deux autres attendront.", "im": "c_1945", "c": [
				["Le Havre", 0.0, "Huit ans d’élan pour son port", f.bind("Le Havre"), "Le Havre reconstruit autour de ta gare"],
				["Caen", 0.0, "Huit ans d’élan pour ses usines", f.bind("Caen"), "Caen a rouvert ses écoles"],
				["Rouen", 0.0, "Huit ans d’élan pour ses quais", f.bind("Rouen"), "Rouen a relevé ses quais"]]})
		5:
			var V := _villages()
			var n := ", ".join(V) if V.size() else "Trois villages"
			var r := func(x: float): for o in V: _rep(o, x)
			e.merge({"t": "Fermer la petite ligne ?", "x": "%s : la petite ligne ne se remplit plus. Ses habitants t’attendent sur le quai." % n, "im": "l_gare", "c": [
				["Fermer", 0.0, "120 000 € d’économies, les villages t’en veulent", func(): pa.gagner(120000.0, "event"); r.call(-30.0); _effet("aff", V if V.size() else ["—"], 0.7, 240), "Les volets du café de la gare sont fermés"],
				["Un car à la place", 40000.0, "Moins de confort, mais un service", func(): r.call(-5.0), "Le car passe matin et soir"],
				["Me battre", 120000.0, "Les villages revivent, l’État aide", func(): r.call(30.0); _effet("aff", V if V.size() else ["—"], 1.4, 240); pa.gagner(40000.0, "sub"), "On vient de loin prendre ta petite ligne"]]})
		6:
			var f := func(n: String): _pop(n, 1.1); _rep(n, 25.0); _effet("aff", [n], 1.35, 240); for o in ["Dijon", "Saint-Étienne", "Grenoble"]: if o != n: _pop(o, 0.95); _rep(o, -8.0)
			e.merge({"t": "Par où passera le TGV ?", "x": "Trois villes veulent leur gare. Les oubliées déclineront un peu.", "im": "c_1990", "c": [
				["Dijon", 0.0, "Vingt ans d’élan pour la Bourgogne", f.bind("Dijon"), "Dijon est devenue une ville de passage"],
				["Saint-Étienne", 0.0, "Vingt ans d’élan pour les mineurs", f.bind("Saint-Étienne"), "Saint-Étienne attire de nouvelles usines"],
				["Grenoble", 0.0, "Vingt ans d’élan pour les Alpes", f.bind("Grenoble"), "Grenoble remplit tes trains de skieurs"]]})
		7: e.merge({"t": "Que laisser à la France ?", "x": "Un dernier grand projet portera le nom de ta compagnie.", "im": "l_tour", "c": [
			["Des tramways partout", 0.0, "Les villes respirent : plus de monde en ville", func(): _effet("aff", [], 1.15, 960), "Les rues ont retrouvé leurs rails"],
			["Des trains de nuit", 0.0, "Toute la France reliée : trains mieux payés", func(): _effet("fer", [], 1.2, 960), "On s’endort à Paris, on se réveille à la mer"],
			["Des gares fleuries", 0.0, "Des gares où l’on reste : meilleures recettes", func(): _effet("rec", [], 1.08, 960), "On vient dans tes gares même sans billet"]]})
	if not e.has("c"): return {}
	# la reponse est notee, et la gazette la raconte
	for k in e.c.size():
		var f: Callable = e.c[k][3]
		e.c[k][3] = func():
			f.call()
			d().choix[str(c)] = k
			li.car.une("Chapitre", String(e.t).trim_suffix(" ?"), "%s : c’est la décision de la compagnie. %s." % [e.c[k][0], e.c[k][4]])
			li.his.juger()
	return e

func _proposer() -> void:
	var c := int(pa.g.chapitre)
	if QUAND[c] < 0 or int(pa.g.mois) < QUAND[c] or d().choix.has(str(c)) or pa.g.lignes.is_empty(): return
	if jeu.mode != "carte" or jeu.cadre.visible or jeu.outils.outil != "": return
	var e := choix(c)
	li.chx.en_cours = e
	jeu.panneaux.evenement(e)

## --- le fil des mois ---
func mois() -> void:
	var g: Dictionary = pa.g
	if g.get("mode", "") != "histoire": return
	var o := d()
	var m := int(g.mois)
	o.effets = o.effets.filter(func(q): return int(q.fin) > m)
	var y := 1900 + m / 12; var k := m % 12
	var ouvert := _roule().size() > 0
	_suite("soin", int(li.ges.d().ent) == 2 and g.vehicules.size() > 0)
	if y == 1910 and li.his.sert("Paris"): _cpt("crue", 1.0)
	if m >= 175 and m <= 226 and ouvert: _cpt("guerre", cpt("guerre") + 1.0)
	if m >= 486 and m <= 536 and ouvert: _cpt("penurie", cpt("penurie") + 1.0)
	if y == 1936 and k == 5: _cpt("ete0", float(g.voyageurs))
	if y == 1936 and k >= 6 and k <= 9 and o.cpt.has("ete0"): _cpt("ete", float(g.voyageurs) - cpt("ete0"))
	if y == 1998 and k == 5: _cpt("coupe0", float(g.voyageurs))
	if y == 1998 and k in [6, 7] and o.cpt.has("coupe0"): _cpt("coupe", float(g.voyageurs) - cpt("coupe0"))
	if k == 0 and y in [1974, 1975]:
		var bon: bool = pa.somme(g.an_avant.plus) - pa.somme(g.an_avant.moins) >= 0.0
		if y == 1974: _cpt("choc0", 1.0 if bon else 0.0)
		elif bon and cpt("choc0") >= 1.0: _cpt("choc", 1.0)
	_suite("heure", _roule().any(func(l): return l.get("mode", "route") == "rail" and li.rythme(l).att <= 20.0 and not li.vehicules_de(l.id).any(func(w): return String(li.vif.get(w.id, {}).get("msg", "")) != "")))
	if cpt("delmas") == 1.0 and m >= 144:
		_cpt("delmas", 2.0)
		var p := roundf(clampf(float(g.argent) * 0.2, 30000.0, 400000.0) / 1000.0) * 1000.0
		pa.payer(p, "other")
		pa.notifier("Armand Delmas réclame sa part : %s" % P.eur(p), "mal")
		li.car.une("Affaires", "Delmas présente la note", "L’associé de 1902 a repris sa part : %s. Les deux patrons se sont serré la main, sans sourire." % P.eur(p))
	_proposer()

const PROJETS := ["des tramways dans toutes les villes", "des trains de nuit d’un bout à l’autre du pays", "des gares fleuries où l’on aime rester"]
func projet() -> String: return "Ton dernier grand projet : %s." % PROJETS[int(d().choix["7"])] if pa.g.get("mode", "") == "histoire" and d().choix.has("7") else ""

## le chapitre change : une page de gazette raconte ce que le joueur a fait
func tourner(de: int, vers: int) -> void:
	var o := d()
	var f: Dictionary = pa.g.objectifs.get(str(de), {})
	var F := []
	for i in 5: if f.has(str(i)): F.append(RECIT[de][i])
	var n := F.size()
	o.elan = 1.0 if n >= 3 else 0.7
	var x := "On retiendra %s" % (P.liste(F) if n else "surtout des projets restés sur le papier")
	x += ". " + ("Toutes les missions sont accomplies : la compagnie entre dans la légende." if n == 5 else "%d mission%s sur 5." % [n, "s" if n > 1 else ""] if n >= 3 or de == vers else "%s : les primes du prochain chapitre baissent d’un tiers." % ("%d mission%s sur 5" % [n, "s" if n > 1 else ""] if n else "Aucune mission accomplie"))
	li.car.une("Chapitre", "%s : la page se tourne" % CH[de][1], x, "" if CH[de][2] == "fond" else CH[de][2])
	_cpt("ren", float(pa.g.renouveles))
	_cpt("soin", 0.0)
	_cpt("heure", 0.0)
