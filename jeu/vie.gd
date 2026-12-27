extends Node
## La vie de la compagnie : missions, evenements, meteo, aides de l'Etat, objectifs, trophees, usure.
const P := preload("res://pieces.gd")
var jeu: Node3D
var li: Node3D
var pa: Node
var r := RandomNumberGenerator.new()

const EV := {
	"expo": ["Exposition universelle", 12], "boom": ["Boom industriel", 18], "greve": ["Grève des cheminots", 3], "crise": ["Crise économique", 12],
	"hiver": ["Hiver rigoureux", 3], "fete": ["Grande fête", 6], "subv": ["Subvention de l’État", 0], "incendie": ["Incendie", 6],
	"bain": ["Mode des bains de mer", 4], "jo": ["Jeux olympiques de Paris", 3], "pelerinage": ["Grand pèlerinage", 2], "record": ["Record de vitesse", 0]}
const OBJ := [
	["Crée ta première ligne de bus", 5000], ["Aie deux lignes ou plus", 5000], ["Mets un omnibus en service", 8000], ["Transporte 300 voyageurs", 10000],
	["Relie deux villes par une ligne de bus", 15000], ["Atteins le niveau 2 pour débloquer le train", 20000], ["Relie deux villes par le train", 40000],
	["Mets un train en service sur une ligne", 60000], ["Transporte 10 000 voyageurs", 120000], ["Dessers une industrie", 150000], ["Pose trois voies ferrées", 150000],
	["Relie six villes à ton réseau", 400000], ["Fais rouler 15 véhicules en même temps", 500000], ["Fais rouler un train électrique", 800000],
	["Atteins 25 M€ de trésorerie nette", 1000000], ["Mets en service un TGV", 2000000]]
const TRO := [
	["bus1", "Premiers pas", "Mettre en service un premier bus", "b_omni"], ["line5", "Réseau naissant", "Ouvrir 5 lignes", "l_arret"], ["line15", "Toile d’araignée", "Ouvrir 15 lignes", "t_metro"],
	["train1", "En voiture !", "Mettre en service un premier train", "v_crampton"], ["train10", "Dix locomotives", "Avoir 10 trains en circulation", "v_pacific"], ["bus25", "Flotte urbaine", "Avoir 25 véhicules routiers", "b_somua"],
	["boat1", "Moussaillon", "Lancer un premier bateau", "t_port"], ["paris", "Monter à Paris", "Desservir Paris", "m_arc"], ["pax10k", "Dix mille voyageurs", "Transporter 10 000 voyageurs", "l_gare"],
	["pax250k", "Marée humaine", "Transporter 250 000 voyageurs", "v_duplex_bleu"], ["frt5k", "Bon pour le fret", "Livrer 5 000 tonnes de marchandises", "i_mine"], ["mil", "Premier million", "Atteindre 1 M€ en caisse", "m_opera"],
	["mil50", "Magnat", "Atteindre 50 M€ en caisse", "m_negresco"], ["nodebt", "Sans dettes", "Rembourser entièrement un prêt", "m_mairie"], ["mis3", "Homme de parole", "Réussir 3 missions", "b_char"],
	["towns10", "Tour de France", "Desservir 10 villes", "m_cathedrale"], ["big", "Métropole", "Faire grandir une ville au-delà de 30 000 habitants", "g_h2artdeco"], ["renew", "Flotte entretenue", "Renouveler 5 véhicules", "d_bus"],
	["y1950", "Un demi-siècle", "Faire vivre la compagnie jusqu’en 1950", "v_cc7107"], ["lvl5", "Empire du rail", "Atteindre le niveau 5", "v_p241"], ["buyr", "Requin de la finance", "Racheter une compagnie concurrente", "g_h3verriere"], ["top1", "Numéro un", "Devenir la compagnie la plus puissante du pays", "m_tour_fer"]]

func prime_obj(i: int) -> float: return OBJ[i][1] * (0.4 if int(pa.g.get("eco", 1)) >= 2 else 1.0)

func _ready() -> void:
	r.randomize()
	pa.nouveau_mois.connect(mois)

func garnir() -> void:
	for q in [["missions", []], ["evenements", []], ["trophees", {}], ["aides", {}], ["obj", 0], ["reussies", 0], ["renouveles", 0], ["meteo", "clair"], ["tonnes", 0.0]]:
		if not pa.g.has(q[0]): pa.g[q[0]] = q[1]
	for m in pa.g.missions: for k in ["id", "fin", "ville", "a", "b", "ind", "mois", "exp", "k", "duel"]: if m.has(k): m[k] = int(m[k])
	for m in pa.g.missions: for q in m.get("S", []): for k in ["ville", "a", "b"]: if q.has(k): q[k] = int(q[k])
	for e in pa.g.evenements: for k in ["fin", "ville", "ind"]: if e.has(k): e[k] = int(e[k])

func nv(k: int) -> String: return li.villes[k].nom
func ni(k: int) -> String: return li.ind.nom(li.ind.L[k])
func actif(t: String) -> bool: return pa.g.get("evenements", []).any(func(e): return e.t == t)

## --- effets ---
func recette(a: Dictionary, fer: bool) -> float:
	var m: float = li.his.recette()
	var v: int = li.ville_en(a.x, a.z)
	m *= li.cha.recette(v, fer)
	for e in pa.g.get("evenements", []):
		if e.t == "crise": m *= 0.8
		elif e.t == "greve" and fer: m *= 0.6
		elif e.t == "expo" and v == e.get("ville", -2): m *= 1.3
		elif e.t == "bain" and v >= 0 and li.villes[v].reg == "azu": m *= 1.25
		elif e.t == "jo" and v == 0: m *= 1.4
	return m
func affluence(v: int) -> float:
	var m: float = li.his.affluence(v) * li.cha.affluence(v) * temps_qui_pousse(v)
	for e in pa.g.get("evenements", []):
		if e.get("ville", -2) == v: m *= {"expo": 2.0, "fete": 1.5, "pelerinage": 1.8}.get(e.t, 1.0)
		if e.t == "bain" and v >= 0 and li.villes[v].reg == "azu": m *= 1.6
		if e.t == "jo" and v == 0: m *= 2.5
	return m
## la pluie pousse les gens dans les bus, la neige remplit les villes de montagne
var _alt := {}
func temps_qui_pousse(v: int) -> float:
	match String(pa.g.get("meteo", "clair")):
		"pluie", "orage": return 1.12
		"neige":
			if v < 0 or not li.rail.pret: return 1.0
			if not _alt.has(v): _alt[v] = li.rail.haut(li.villes[v].x, li.villes[v].z)
			return 1.5 if _alt[v] > 150.0 else 0.95
	return 1.0
func production(k: int) -> float:
	var m := 1.0
	for e in pa.g.get("evenements", []):
		if e.get("ind", -2) == k: m *= 2.0 if e.t == "boom" else 0.0
	return m
func allure(fer: bool) -> float:
	var t: String = pa.g.get("meteo", "clair")
	var m := 0.8 if actif("hiver") else 1.0
	if t == "neige": m *= 0.9 if fer else 0.85
	elif t in ["pluie", "orage"] and not fer: m *= 0.85
	elif t == "brouillard" and not fer: m *= 0.8
	return m

## --- missions ---
func texte(m: Dictionary) -> String:
	match m.t:
		"etapes": return "%s, étape %d sur %d : %s" % [nv(m.ville), mini(int(m.k) + 1, m.S.size()), m.S.size(), _bas(texte(m.S[mini(int(m.k), m.S.size() - 1)]))]
		"ville": return "Desservir " + nv(m.ville)
		"relier": return "Relier %s et %s%s" % [nv(m.a), nv(m.b), " par le train" if m.fer else ""]
		"livrer": return "Livrer %s t %s %s" % [P.nb(m.n), P.de(li.sim.cargo[m.c].n.to_lower()), li.ind.phrase(li.ind.L[m.ind], true)]
		"voyageurs": return "Transporter %s voyageurs depuis %s" % [P.nb(m.n), nv(m.ville)]
		"contrat": return "Contrat %s : un bus toutes les %d minutes pendant %d ans" % [P.a_(nv(m.ville)), m.att, m.duree / 12]
		"desservir": return "Desservir " + li.ind.phrase(li.ind.L[m.ind])
	return "Construire une gare de 4 voies " + P.a_(nv(m.ville))

static func _bas(t: String) -> String: return t.left(1).to_lower() + t.substr(1)
func _dans(a: Dictionary, v: int) -> bool: return a.size() and Vector2(a.x - li.villes[v].x, a.z - li.villes[v].z).length() < li.villes[v].Rs * 1.6 + 200.0
func couvre(a: int, b: int, fer: bool) -> bool:
	for l in pa.g.lignes:
		if fer and l.get("mode", "route") != "rail": continue
		if li.vehicules_de(l.id).is_empty(): continue
		var A: Array = l.arrets.map(func(i): return li.arret(i))
		if A.any(func(q): return _dans(q, a)) and A.any(func(q): return _dans(q, b)): return true
	return false
func avancee(m: Dictionary) -> float:
	match m.t:
		"etapes": return minf(1.0, (int(m.k) + (avancee(m.S[int(m.k)]) if int(m.k) < m.S.size() else 0.0)) / float(m.S.size()))
		"ville": return 1.0 if servies().has(int(m.ville)) else 0.0
		"livrer", "voyageurs": return minf(1.0, m.fait / m.n)
		"contrat": return minf(1.0, m.get("tenu", 0) / float(m.duree))
		"relier": return 1.0 if couvre(m.a, m.b, m.fer) else 0.0
		"desservir": return 1.0 if li.tous().any(func(a): return a.servi and Vector2(a.x - li.ind.L[m.ind].x, a.z - li.ind.L[m.ind].z).length() < 270.0) else 0.0
	return 1.0 if pa.g.gares.any(func(g): return int(g.n) >= 4 and _dans(g, m.ville)) else 0.0

func transporte(de: Dictionary, q: float) -> void:
	li.cha.transporte(de, q)
	for m in pa.g.missions:
		if m.e != "on": continue
		var x: Dictionary = m.S[int(m.k)] if m.t == "etapes" and int(m.k) < m.S.size() else m
		if x.t == "voyageurs" and _dans(de, x.ville): x.fait += q
func livre(a: Dictionary, c: String, q: float) -> void:
	for m in pa.g.missions:
		if m.e == "on" and m.t == "livrer" and m.c == c and Vector2(a.x - li.ind.L[m.ind].x, a.z - li.ind.L[m.ind].z).length() < 270.0: m.fait += q

func _nouvelle() -> Dictionary:
	var lv: int = pa.g.niveau
	var n: int = li.villes.size()
	var t: String = (["relier", "voyageurs", "relier"] if lv < 2 else ["relier", "contrat", "voyageurs", "etapes"] if lv < 4 else ["relier", "livrer", "livrer", "voyageurs", "desservir", "gare", "contrat", "etapes"]).pick_random()
	var m := {"t": t, "e": "offre", "fait": 0.0}
	match t:
		"relier":
			# autour de ce que le joueur connait deja, une fois sur deux
			var a := r.randi() % n
			if pa.g.arrets.size() and r.randf() < 0.6: a = maxi(0, li.ville_en(pa.g.arrets[0].x, pa.g.arrets[0].z, 1e9))
			var C := []
			for k in n:
				var d := Vector2(li.villes[k].x - li.villes[a].x, li.villes[k].z - li.villes[a].z).length()
				if d > 200.0 and d < (3200.0 if lv < 2 else 9000.0): C.append([d, k])
			if C.is_empty(): return {}
			C.sort()
			var q: Array = C.slice(0, 5).pick_random()
			var fer: bool = lv >= 2 and q[0] > 2500.0
			m.merge({"a": a, "b": q[1], "fer": fer, "prime": roundf((60.0 if fer else 15.0) * q[0] / 1000.0) * 1000.0 + 20000.0, "mois": 48 if fer else 30})
		"etapes":
			# une ville pas encore servie, pres du reseau : la rejoindre, la relier, puis la remplir
			var S := servies()
			if S.is_empty(): return {}
			var b: int = S.keys().pick_random()
			var C := []
			for k in n:
				var dd := Vector2(li.villes[k].x - li.villes[b].x, li.villes[k].z - li.villes[b].z).length()
				if not S.has(k) and dd > 200.0 and dd < 5000.0: C.append([dd, k])
			if C.is_empty(): return {}
			C.sort()
			var v: int = C.slice(0, 5).pick_random()[1]
			var q := roundf(li.pop[v] * 0.2 / 50.0) * 50.0 + 150.0
			m.merge({"ville": v, "k": 0, "S": [{"t": "ville", "ville": v}, {"t": "relier", "a": v, "b": b, "fer": false}, {"t": "voyageurs", "ville": v, "n": q, "fait": 0.0}], "prime": 40000.0 + q * 22.0, "mois": 54})
		"contrat":
			# une ville deja servie demande un service regulier
			var C := servies().keys()
			if C.is_empty(): return {}
			var k: int = C.pick_random()
			var at: int = [6, 8, 10, 12].pick_random()
			m.merge({"ville": k, "att": at, "duree": 60, "prime": 30000.0 + li.pop[k] * 2.0 + (14 - at) * 6000.0, "mois": 72})
		"voyageurs":
			var k := r.randi() % n
			var q := roundf(li.pop[k] * (0.25 if lv < 2 else 0.6) / 50.0) * 50.0 + 200.0
			m.merge({"ville": k, "n": q, "prime": q * (18.0 if lv < 2 else 25.0), "mois": 36})
		"livrer":
			var C: Array = li.ind.L.filter(func(i): return li.ind.regle(i).has("acc"))
			if C.is_empty(): return {}
			var i: Dictionary = C.pick_random()
			var q := 400.0 if lv < 4 else 900.0
			m.merge({"c": li.ind.regle(i)["acc"].pick_random(), "ind": i.id, "n": q, "prime": q * 90.0 + 20000.0, "mois": 48})
		"desservir":
			var C: Array = li.ind.L.filter(func(i): return li.ind.regle(i).has("prod") and not li.tous().any(func(a): return a.servi and Vector2(a.x - i.x, a.z - i.z).length() < 270.0))
			if C.is_empty(): return {}
			m.merge({"ind": C.pick_random().id, "prime": 60000.0 + lv * 40000.0, "mois": 36})
		"gare":
			var C := []
			for k in n: if li.villes[k].rang <= 1: C.append(k)
			m.merge({"ville": C.pick_random(), "prime": 150000.0, "mois": 36})
	m.id = li.nouvel_id()
	m.prime = roundf(m.prime * (0.45 if int(pa.g.get("eco", 1)) >= 2 else 1.0) / 1000.0) * 1000.0
	return m

## la ville qui attend quelque chose de la mission, pour qu'elle s'en souvienne
func _qui(m: Dictionary) -> int:
	if m.has("ville"): return int(m.ville)
	if m.has("a"): return int(m.b) if m.has("duel") else int(m.a)
	return li.ville_en(li.ind.L[m.ind].x, li.ind.L[m.ind].z, 1500.0)
func refuser(m: Dictionary, contre := false) -> void:
	pa.g.missions.erase(m)
	var v := _qui(m)
	li.ges.bouger_rep(v, -8.0 if contre else -4.0)
	if v >= 0: jeu.dire("%s s’en souviendra" % nv(v), "mal")
func rivale(m: Dictionary) -> Dictionary:
	if not m.has("duel"): return {}
	for o in pa.g.missions:
		if int(o.id) != int(m.id) and o.e == "offre" and int(o.get("duel", -1)) == int(m.duel): return o
	return {}
func accepter(m: Dictionary) -> void:
	if pa.g.missions.filter(func(x): return x.e == "on").size() >= 3: jeu.dire("Trois missions en cours au maximum", "mal"); return
	var ri := rivale(m)
	if ri.size(): refuser(ri, true)
	m.e = "on"
	m.fin = int(pa.g.mois) + m.mois
	jeu.dire("Mission acceptée", "bon")

func _missions() -> void:
	var g: Dictionary = pa.g
	for m in g.missions:
		if m.e == "on" and m.t == "contrat":
			# tenu mois par mois : trois mois de retard sont pardonnes, le dixieme casse le contrat
			var bon: bool = g.lignes.any(func(l): return l.arrets.any(func(i): return _dans(li.arret(i), m.ville)) and li.rythme(l).att <= m.att)
			if bon: m.tenu = int(m.get("tenu", 0)) + 1
			else: m.rate = int(m.get("rate", 0)) + 1
			if int(m.get("rate", 0)) >= 10:
				m.e = "ko"
				var pe := roundf(m.prime * 0.3 / 1000.0) * 1000.0
				pa.payer(pe, "other")
				li.ges.bouger_rep(m.ville, -18.0)
				pa.notifier("Contrat rompu %s : pénalité de %s" % [P.a_(nv(m.ville)), P.eur(pe)], "mal")
				continue
		if m.e == "on" and m.t == "etapes" and int(m.k) < m.S.size() and avancee(m.S[int(m.k)]) >= 1.0:
			m.k = int(m.k) + 1
			if int(m.k) < m.S.size():
				var pe := roundf(m.prime * 0.15 / 1000.0) * 1000.0
				pa.gagner(pe, "mis")
				pa.notifier("%s : étape %d réussie, + %s. Ensuite : %s" % [nv(m.ville), m.k, P.eur(pe), _bas(texte(m.S[int(m.k)]))], "bon")
		if m.e == "on":
			if avancee(m) >= 1.0:
				m.e = "ok"
				g.reussies = int(g.reussies) + 1
				pa.gagner(m.prime, "mis")
				pa.exper(clampf(100.0 + m.prime / 1000.0, 100.0, 300.0), "Missions réussies")
				if m.has("ville"): li.ges.bouger_rep(m.ville, 10.0)
				pa.notifier("Mission réussie : %s, + %s" % [texte(m), P.eur(m.prime)], "bon")
			elif int(g.mois) >= m.fin:
				m.e = "ko"
				pa.notifier("Mission échouée : " + texte(m), "mal")
		elif m.e == "offre" and int(g.mois) >= m.exp: m.e = "vieux"
	g.missions = g.missions.filter(func(m): return m.e in ["on", "offre"] or m.e in ["ok", "ko"] and int(g.mois) - m.fin < 24)
	var of: int = g.missions.filter(func(m): return m.e == "offre").size()
	if of < 3 and (int(g.mois) % 3 == 0 or of == 0):
		var m := _nouvelle()
		if m.is_empty() or g.missions.any(func(o): return texte(o) == texte(m)): return
		m.exp = int(g.mois) + 12
		m.fin = m.exp
		g.missions.append(m)
		# deux villes veulent la meme ligne : une seule l'aura
		if m.t == "relier" and of < 2 and r.randf() < 0.5:
			var C := []
			for k in li.villes.size():
				var dd := Vector2(li.villes[k].x - li.villes[m.a].x, li.villes[k].z - li.villes[m.a].z).length()
				if k != m.a and k != m.b and dd > 200.0 and dd < 9000.0: C.append([dd, k])
			C.sort()
			if C.size():
				var o: Dictionary = m.duplicate()
				o.id = li.nouvel_id()
				o.b = C.slice(0, 4).pick_random()[1]
				o.prime = roundf(m.prime * r.randf_range(0.8, 1.25) / 1000.0) * 1000.0
				m.duel = m.id; o.duel = m.id
				g.missions.append(o)
				pa.notifier("%s et %s veulent la même ligne : à toi de choisir" % [nv(m.b), nv(o.b)])
				return
		pa.notifier("Nouvelle mission : " + texte(m))

## --- evenements ---
func _evenements() -> void:
	var g: Dictionary = pa.g
	var mo := int(g.mois)
	for e in g.evenements: if mo >= e.fin: pa.notifier("Fin : " + EV[e.t][0])
	g.evenements = g.evenements.filter(func(e): return mo < e.fin)
	var moi := mo % 12
	# la meteo change chaque mois
	var q := r.randf(); var hiver := moi in [11, 0, 1]; var ete := moi in [5, 6, 7]
	var t := "clair"
	if q < 0.3: t = "nuages"
	elif q < 0.48: t = "neige" if hiver and q < 0.4 else "pluie"
	elif q < 0.53: t = "orage" if ete else "pluie"
	elif q < 0.6 and not ete: t = "brouillard"
	if actif("hiver"): t = "neige" if q < 0.6 else "nuages"
	g.meteo = g.get("meteo_fixe", t) if pa.admin() else t
	if mo < 6 or g.evenements.size() >= 2 or r.randf() > 0.07: return
	var trains: int = g.vehicules.filter(func(v): return v.has("cons")).size()
	var C := EV.keys().filter(func(k): return (k != "hiver" or moi in [11, 0]) and (k != "bain" or moi in [5, 6]) and (k != "jo" or pa.an() in [1924]) and (k != "record" or trains >= 3) and (k != "greve" or trains > 0))
	var k: String = C.pick_random()
	var e := {"t": k, "fin": mo + EV[k][1]}
	var tx := ""
	match k:
		"expo":
			var V := range(li.villes.size()).filter(func(i): return li.villes[i].rang <= 1)
			e.ville = V.pick_random()
			tx = "Exposition universelle à %s : voyageurs ×2 et recettes +30 %% pendant un an." % nv(e.ville)
		"fete", "pelerinage":
			e.ville = r.randi() % li.villes.size()
			tx = ("Grande fête à %s : 50 %% de voyageurs en plus." if k == "fete" else "Grand pèlerinage vers %s : 80 %% de voyageurs en plus.") % nv(e.ville)
		"boom", "incendie":
			var I: Array = li.ind.L.filter(func(i): return li.ind.regle(i).has("prod") and (k == "incendie" or li.ind.etat(i).der > 0))
			if I.is_empty(): return
			e.ind = I.pick_random().id
			tx = ("Boom %s : production doublée pendant 18 mois." if k == "boom" else "Incendie %s : production arrêtée pendant 6 mois.") % li.ind.phrase(li.ind.L[e.ind], true)
		"greve": tx = "Grève des cheminots : recettes des trains −40 % pendant 3 mois."
		"crise": tx = "Crise économique : toutes les recettes −20 % pendant un an."
		"hiver": tx = "Hiver rigoureux : la neige ralentit tous les véhicules de 20 % pendant 3 mois."
		"bain": tx = "La mode est aux bains de mer : la Côte d’Azur attire 60 % de voyageurs en plus cet été."
		"jo": tx = "Les Jeux olympiques se tiennent à Paris : voyageurs ×2,5 vers la capitale."
		"subv", "record":
			var s := roundf(((30000.0 + int(g.niveau) ** 2 * 2500.0) if k == "subv" else 50000.0 + g.niveau * 15000.0) / 1000.0) * 1000.0
			if int(g.get("eco", 1)) >= 2: s = roundf(s * 0.4 / 1000.0) * 1000.0
			pa.gagner(s, "event")
			tx = ("Subvention de l’État pour les transports : + %s." if k == "subv" else "Un de tes trains bat un record de vitesse ! Prime de %s.") % P.eur(s)
	e.x = tx
	if e.fin > mo: g.evenements.append(e)
	pa.notifier(tx, "mal" if k in ["crise", "greve", "incendie", "hiver"] else "bon")

## --- aides, objectifs, trophees, usure ---
func servies() -> Dictionary:
	# ville -> desservie par le train
	var o := {}
	for a in li.tous():
		if not a.servi: continue
		var v: int = li.ville_en(a.x, a.z)
		if v >= 0: o[v] = o.get(v, false) or a.has("gare")
	return o

func _aides() -> void:
	var g: Dictionary = pa.g
	var tot := 0.0
	var S := servies()
	for v in S:
		tot += li.pop[v] * (1.4 if S[v] else 0.6) * (1.25 if int(g.diff) == 2 else 1.0)
		if S[v] and not g.aides.has(nv(v)):
			g.aides[nv(v)] = 1
			var p := roundf(50000.0 * (2.0 if li.villes[v].rang == 0 else 1.5 if li.villes[v].rang == 1 else 1.0))
			pa.gagner(p, "sub")
			pa.notifier("L’État verse %s pour le raccordement de %s au chemin de fer" % [P.eur(p), nv(v)], "bon")
	tot = tot / 12.0 * (1.0 + maxf(0.0, pa.an() - 1900.0) * 0.02) * li.ech_mois
	if int(g.get("eco", 1)) >= 2:
		# l'aide lance la compagnie, puis se fait petite : jamais plus d'une part des billets, selon le service rendu
		var m := int(g.mois) % 12
		var an_: float = maxf(g.an_avant.plus.get("pax", 0.0), g.an.plus.get("pax", 0.0) * 12.0 / maxf(1.0, m))
		var part := lerpf(0.45, 0.13, clampf(g.hist.size() / 60.0, 0.0, 1.0))
		var note := 0.0
		for v in S: note += li.ges.rep(v) / maxf(1.0, S.size())
		tot = minf(tot * 0.5, maxf(400.0 * li.ech_mois if g.hist.size() < 36 and S.size() else 0.0, an_ / 12.0 * part)) * (0.6 + 0.8 * note / 100.0)
	tot = roundf(tot)
	if tot > 0.0: pa.gagner(tot, "sub")

func _fait(i: int) -> bool:
	var g: Dictionary = pa.g
	var T: Array = g.vehicules.filter(func(v): return v.has("cons"))
	match i:
		0: return g.arrets.size() >= 2 and g.lignes.size() > 0
		1: return g.lignes.size() >= 2
		2: return g.vehicules.size() > T.size()
		3: return g.voyageurs >= 300
		4: return g.lignes.any(func(l): return l.get("mode", "route") == "route" and li.genre(l) != "urb")
		5: return g.niveau >= 2
		6: return g.gares.size() >= 2 and g.voies.size() > 0
		7: return T.size() > 0
		8: return g.voyageurs >= 10000
		9: return li.ind.L.any(func(q): return li.ind.etat(q).der > 0.0)
		10: return g.voies.size() >= 3
		11: return servies().size() >= 6
		12: return g.vehicules.size() >= 15
		13: return T.any(func(v): return li.rail.infos(v.cons).elec)
		14: return g.argent - g.emprunt >= 25e6
		15: return T.any(func(v): return String(li.fiches[v.v].get("mod", "")).begins_with("tgv"))
	return false

func _gagne(k: String) -> bool:
	var g: Dictionary = pa.g
	var nt: int = g.vehicules.filter(func(v): return v.has("cons")).size()
	match k:
		"bus1": return g.vehicules.size() > nt
		"line5": return g.lignes.size() >= 5
		"line15": return g.lignes.size() >= 15
		"train1": return nt >= 1
		"train10": return nt >= 10
		"bus25": return g.vehicules.size() - nt >= 25
		"boat1": return g.vehicules.any(func(v): return li.fiches[v.v].get("m", "") == "eau")
		"paris": return servies().has(0)
		"pax10k": return g.voyageurs >= 10000
		"pax250k": return g.voyageurs >= 250000
		"frt5k": return g.tonnes >= 5000
		"mil": return g.argent >= 1e6
		"mil50": return g.argent >= 5e7
		"nodebt": return g.get("rembourse", false)
		"mis3": return g.reussies >= 3
		"towns10": return servies().size() >= 10
		"big": return Array(li.pop).any(func(p): return p >= 30000.0)
		"renew": return g.renouveles >= 5
		"y1950": return pa.an() >= 1950
		"buyr": return g.get("rachats", 0) >= 1
		"top1": return int(g.mois) > 24 and li.riv.d().get("liste", []).filter(func(R): return R.vivant).all(func(R): return li.riv.valeur_joueur() > li.riv.valeur(R) * 1.5)
		"lvl5": return g.niveau >= 5
	return false

func duree(v: Dictionary) -> int: return 25 if v.has("cons") else 15
func age(v: Dictionary) -> int: return pa.an() - int(v.an)
func prix_neuf(v: Dictionary) -> float:
	if v.has("cons"): return roundf(li.rail.infos(v.cons).prix * 0.55 / 100.0) * 100.0
	var n: Dictionary = li.fiches[modele_neuf(v)]
	return maxf(roundf(n.p * 0.25 / 100.0) * 100.0, roundf((n.p - li.fiches[v.v].p * maxf(0.15, 0.5 - age(v) * 0.03)) / 100.0) * 100.0)
func modele_neuf(v: Dictionary) -> String:
	if li.fiches[v.v].has("cg"): return v.v
	if li.fiches[v.v].has("m"): return li.meilleur(li.fiches[v.v].m)
	return li.meilleur_bus(String(li.fiches[v.v].get("mod", "")).begins_with("tram"))
func renouveler(v: Dictionary) -> bool:
	var p := prix_neuf(v)
	if pa.g.argent < p: return false
	pa.payer(p, "buy")
	li.adieu(v)
	v.sale = 0.0
	if not v.has("cons"):
		v.v = modele_neuf(v)
		li._cacher(v.id)
	v.an = pa.an()
	pa.g.renouveles = int(pa.g.renouveles) + 1
	li.ver += 1
	return true

func mois() -> void:
	garnir()
	var g: Dictionary = pa.g
	_missions()
	_evenements()
	_aides()
	# une ville reliee, une ligne a l'heure
	if not g.has("xpv"): g.xpv = {}
	for v in servies():
		if not g.xpv.has(nv(v)):
			g.xpv[nv(v)] = 1
			pa.exper(60.0, "Villes reliées")
	var nl := 0
	for l in g.lignes:
		if nl >= 10: break
		if li.vehicules_de(l.id).is_empty() or li.rythme(l).att > 20.0: continue
		if li.vehicules_de(l.id).any(func(w): return String(li.vif.get(w.id, {}).get("msg", "")) != ""): continue
		nl += 1
	pa.exper(nl * 5.0, "Lignes à l’heure")
	while int(g.obj) < OBJ.size() and _fait(g.obj):
		pa.gagner(prime_obj(g.obj), "mis")
		pa.notifier("Objectif atteint : %s, + %s" % [OBJ[g.obj][0], P.eur(prime_obj(g.obj))], "bon")
		g.obj = int(g.obj) + 1
	for t in TRO:
		if not g.trophees.has(t[0]) and _gagne(t[0]):
			g.trophees[t[0]] = int(g.mois)
			pa.notifier("Trophée : %s. %s." % [t[1], t[2]], "bon")
			pa._son("win")
	if int(g.mois) % 12 == 0:
		var us: Array = g.vehicules.filter(func(v): return age(v) >= duree(v))
		if g.renouveler:
			var n := 0
			for v in us.duplicate():
				if g.argent > prix_neuf(v) * 3.0 and renouveler(v):
					n += 1
					us.erase(v)
			if n: pa.notifier("%d véhicule%s renouvelé%s" % [n, "s" if n > 1 else "", "s" if n > 1 else ""], "bon")
		if us.size(): pa.notifier("%d véhicule%s : entretien plus cher et pannes. Renouvelle-les depuis leur fiche." % [us.size(), "s sont usés" if us.size() > 1 else " est usé"], "mal")
