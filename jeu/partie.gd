extends Node
const Carte := preload("res://carte.gd")
## La partie en cours : compagnie, argent, calendrier, niveaux, notifications, sauvegarde.
signal change            # argent, date, notifications : la barre se met a jour
signal nouveau_mois
const P := preload("res://pieces.gd")
const MOIS := ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."]
const DOS := "user://parties/"
## un siecle en 25 heures de jeu a la vitesse 1
const DUREE_MOIS := 75.0
## vingt niveaux : le nom, l'experience demandee, l'emprunt permis, ce que l'on gagne, l'image
const NIVEAUX := [
	["Compagnie d’omnibus", 0, 150000, "Omnibus, puis premiers bus à moteur", "b_omni"],
	["Chemin de fer local", 800, 300000, "La voie ferrée, les gares et les trains", "v_v230"],
	["Compagnie soignée", 2000, 500000, "Abris et kiosques d’arrêt", "l_arret"],
	["Réseau de banlieue", 4000, 800000, "Marchandises et deuxième dépôt", "d_rail"],
	["Compagnie de tramways", 6800, 1200000, "Le tramway", "b_tram1"],
	["Réseau urbain", 9800, 1600000, "Réglage du prix des billets", "l_arret"],
	["Réseau régional", 12800, 2200000, "Gares de ville : quatre voies et agrandissement", "g_h2riviera"],
	["Autocars de France", 17300, 3000000, "Autocars entre les villes", "b_bus1"],
	["Compagnie maritime", 21200, 4000000, "Bateaux et ports", "t_port"],
	["Grande compagnie", 25800, 5000000, "Trains express, plus de 110 km/h", "v_v230"],
	["Réseau fidèle", 31000, 6000000, "Abonnements", "l_arret"],
	["Réseau électrique", 36500, 7500000, "Voies électriques", "t_voie"],
	["Métropolitain", 40800, 9000000, "Le métro", "t_metro"],
	["Réseau relié", 46300, 10500000, "Correspondances garanties", "g_h2riviera"],
	["Réseau moderne", 52000, 12000000, "Trolleybus et stations à quai haut", "l_arret"],
	["Grand réseau", 57000, 13500000, "Directeurs de région", "fond"],
	["Grandes gares", 62500, 15000000, "Grandes gares", "g_h2riviera"],
	["Grande vitesse", 68000, 17000000, "Lignes à grande vitesse et TGV", "fond"],
	["Réseau intégré", 74400, 18500000, "Pôles d’échanges", "l_arret"],
	["Empire du rail", 80000, 20000000, "Dernier grand projet : la France entière", "l_tour"]]
const COULEURS := ["#2f5a3a", "#1f3f66", "#7a2a24", "#2b2b2b", "#c75a1c", "#2f6fb5", "#c58a2a", "#e6702e", "#6f2f6f", "#3f6f6a", "#ece6d6", "#8a1c2b"]
const COMPAGNIES := [
	{"id": "plm", "n": "PLM", "l": "Paris-Lyon-Méditerranée", "c": "#2f5f4a", "v": "Lyon", "a": "Billets vers la Côte d’Azur et la Provence : +15 %", "k": 2},
	{"id": "etat", "n": "État", "l": "Chemins de fer de l’État", "c": "#7a2f2a", "v": "Rouen", "a": "Billets en Normandie : +20 %", "k": 6},
	{"id": "nord", "n": "Nord", "l": "Compagnie du Nord", "c": "#6b3f24", "v": "Saint-Denis", "a": "Billets autour de Paris : +15 %", "k": 3},
	{"id": "est", "n": "Est", "l": "Compagnie de l’Est", "c": "#3a3f46", "v": "Reims", "a": "Billets en Champagne : +20 %, marchandises : +10 %", "k": 7},
	{"id": "midi", "n": "Midi", "l": "Compagnie du Midi", "c": "#8a5a2f", "v": "Aigues-Mortes", "a": "Électricité moins chère : entretien −8 %", "k": 3},
	{"id": "libre", "n": "Libre", "l": "Compagnie du Grand Départ", "c": "#e0552b", "v": "Paris", "a": "20 000 € de plus au départ", "k": 0}]
const CHAPITRES := preload("res://chapitres.gd").CH
const ANCIENS := [1, 7, 12, 16, 20]
var g := {}
var en_jeu := false
var vitesse := 1
var avant_pause := 1
var der_sauve := -1
var retenue := false       # une fenetre est ouverte : le temps attend

func vide() -> Dictionary:
	return {"carte": Carte.VERSION, "version": 2, "nom": "Compagnie", "comp": "plm", "couleur": "#2f5a3a", "mode": "histoire", "diff": 1, "argent": 120000.0, "emprunt": 0.0, "mois": 0, "frac": 0.0, "xp": 0.0, "niveau": 1, "voyageurs": 0, "chapitre": 0, "objectifs": {}, "an": {"plus": {}, "moins": {}}, "an_avant": {"plus": {}, "moins": {}}, "hist": [], "notifs": [], "lignes": [], "vehicules": [], "arrets": [], "gares": [], "voies": [], "renouveler": false, "camera": [], "suivant": 1}

func nouvelle(o: Dictionary) -> void:
	file_mois = []
	g = vide()
	for k in o: g[k] = o[k]
	g.eco = 2                  # les prix regles apres les parties automatiques
	g.argent = [250000.0, 120000.0, 70000.0][int(g.diff)] + (20000.0 if g.comp == "libre" else 0.0)
	if admin(): g.argent = 999999999.0
	if o.has("scen"):
		var s: Array = o.scen
		g.argent = s[4]
		g.niveau = ANCIENS[clampi(int(s[5]), 1, 5) - 1]
		g.xp = float(NIVEAUX[int(g.niveau) - 1][1])
		g.mois = (int(s[2]) - 1900) * 12
	en_jeu = true
	vitesse = 1
	notifier("Bienvenue dans ton monde libre. Le bouton Admin ouvre tout." if admin() else "Bienvenue chez %s ! Commence par poser des arrêts et une ligne d’omnibus." % g.nom, "bon")
	sauver()
	change.emit()

func an() -> int: return 1900 + int(g.get("mois", 0)) / 12
## le nom de la compagnie dans une phrase : « la Compagnie du Sud », « la compagnie Paris-Lyon »
func nom_c(maj := false) -> String:
	var n: String = g.nom
	var a := n.get_slice(" ", 0).to_lower()
	if not a in ["la", "le", "les"]: n = ("la " if a in ["compagnie", "société", "régie"] else "la compagnie ") + n
	return n.left(1).to_upper() + n.substr(1) if maj else n
func date() -> String: return "%s %d" % [MOIS[int(g.mois) % 12], an()]
func compagnie() -> Dictionary:
	for c in COMPAGNIES: if c.id == g.get("comp", "libre"): return c
	return COMPAGNIES[5]

func regler(v: int) -> void:
	if v > 0: avant_pause = v
	vitesse = v
	change.emit()

var conduit := -1          # le vehicule que tu conduis toi-meme
func _process(dt: float) -> void:
	if en_jeu and admin() and g.get("infini", true): g.argent = 999999999.0; g.emprunt = 0.0
	# le bilan du mois se fait un service par image, au lieu de tout d'un coup
	if file_mois.size():
		var f: Callable = file_mois.pop_front()
		if f.is_valid(): f.call()
		if file_mois.is_empty(): _fin_mois()
	# aux commandes, la date ne bouge pas : tu prends ton temps, la compagnie t'attend
	if not en_jeu or vitesse == 0 or retenue or conduit >= 0: return
	g.frac += dt * vitesse / DUREE_MOIS
	while g.frac >= 1.0:
		g.frac -= 1.0
		if admin() and g.get("fige", false): continue
		_mois(true)

var file_mois := []
func _fin_mois() -> void:
	change.emit()
	if reglage("autosave", true): sauver()
func _mois(doux := false) -> void:
	# le mois d'avant finit d'abord, s'il en reste
	while file_mois.size():
		var f: Callable = file_mois.pop_front()
		if f.is_valid(): f.call()
	g.mois = int(g.mois) + 1
	if g.emprunt > 0: payer(g.emprunt * 0.05 / 12.0, "loan")
	g.hist.append([g.mois, roundi(g.argent)])
	if g.hist.size() > 240: g.hist = g.hist.slice(-240)
	if int(g.mois) % 12 == 0:
		g.an_avant = g.an
		g.an = {"plus": {}, "moins": {}}
	if doux:
		file_mois = []
		for c in nouveau_mois.get_connections():
			var o_: Object = c.callable.get_object()
			if o_ and o_.has_method("mois_en"): file_mois.append_array(o_.mois_en())
			else: file_mois.append(c.callable)
		return
	nouveau_mois.emit()
	_fin_mois()

var sonner := Callable()
func _son(k: String) -> void: if sonner.is_valid(): sonner.call(k)
func payer(v: float, quoi := "build") -> void:
	if quoi == "build": _son("build")
	elif quoi == "buy": _son("cash")
	g.argent -= v
	g.an.moins[quoi] = g.an.moins.get(quoi, 0.0) + v
	change.emit()

func gagner(v: float, quoi := "other") -> void:
	g.argent += v
	g.an.plus[quoi] = g.an.plus.get(quoi, 0.0) + v
	if quoi == "mis": _son("win")
	change.emit()

## l'experience vient du bon travail, jamais de l'argent
signal niveau_gagne
func exper(n: float, d: String) -> void:
	if n <= 0.0: return
	g.xp += n
	if not g.has("xpd"): g.xpd = {}
	g.xpd[d] = g.xpd.get(d, 0.0) + n
	var avant := int(g.niveau)
	while int(g.niveau) < NIVEAUX.size() and g.xp >= NIVEAUX[int(g.niveau)][1]:
		g.niveau = int(g.niveau) + 1
		_son("level")
		notifier("Niveau %d : %s" % [g.niveau, NIVEAUX[int(g.niveau) - 1][3]], "bon")
	if int(g.niveau) > avant:
		change.emit()
		niveau_gagne.emit()
func a(n: int) -> bool: return int(g.get("niveau", 1)) >= n or admin()
## le monde libre : tout est ouvert, dans une partie a part
func admin() -> bool: return g.get("admin", false)
func dispo(v: Dictionary) -> bool:
	if admin() and g.get("tous", true): return true
	return v.y <= an() and not (v.has("fin") and an() > v.fin)
func aller_an(y: int) -> void:
	y = clampi(y, 1900, 2070)
	g.mois = (y - 1900) * 12 + int(g.mois) % 12
	g.frac = 0.0
	g.an = {"plus": {}, "moins": {}}
	g.an_avant = {"plus": {}, "moins": {}}
	g.hist = []
	nouveau_mois.emit()
	change.emit()

func somme(d: Dictionary) -> float:
	var s := 0.0
	for k in d: s += d[k]
	return s

## de quoi parle une nouvelle : une ligne, une ville, ou une urgence a regler
func sujet(t: String, genre: String) -> String:
	if genre == "mal": return "u"
	var m := t.to_lower()
	for k in ["ligne", "véhicule", "bus", "train", "tram", "gare", "arrêt", "dépôt", "voie", "chef", "directeur", "omnibus", "métro", "bateau"]: if k in m: return "l"
	return "v"
func notifier(t: String, genre := "") -> void:
	g.notifs.push_front({"s": sujet(t, genre), "t": t, "d": date(), "g": genre, "lu": false})
	if g.notifs.size() > 200: g.notifs.resize(200)
	change.emit()

func non_lues() -> int:
	var n := 0
	for q in g.get("notifs", []): if not q.lu: n += 1
	return n

## --- sauvegarde : le fichier d'avant reste tant que le nouveau n'est pas ecrit en entier ---
signal avant_sauver
func sauver() -> bool:
	if not en_jeu: return false
	avant_sauver.emit()
	g.vu = int(Time.get_unix_time_from_system())
	DirAccess.make_dir_recursive_absolute(DOS)
	var f := FileAccess.open(DOS + "partie.tmp", FileAccess.WRITE)
	if f == null: return false
	f.store_string(JSON.stringify(g))
	f.close()
	if FileAccess.file_exists(DOS + nom_f()): DirAccess.rename_absolute(DOS + nom_f(), DOS + nom_f(0, true))
	DirAccess.rename_absolute(DOS + "partie.tmp", DOS + nom_f())
	der_sauve = Time.get_ticks_msec()
	return true

## trois parties separees, chacune avec sa copie de secours
var place := 1
func nom_f(p := 0, avant := false) -> String: return "partie%s%s.json" % ["" if (p if p else place) == 1 else str(p if p else place), ".avant" if avant else ""]
func parties() -> Array:
	var L := []
	for p in [1, 2, 3]: L.append(_lire(p))
	return L
## une partie de la carte moyenne ne peut pas suivre sur la carte double : on le dit, on ne l'ouvre pas de travers
func perimee(j: Dictionary) -> bool: return int(j.get("carte", 1)) == 2
## la derniere partie jouee
func recente() -> int:
	var b := 0; var bt := -1
	for p in [1, 2, 3]:
		if not FileAccess.file_exists(DOS + nom_f(p)) or perimee(_lire(p)): continue
		var t := FileAccess.get_modified_time(DOS + nom_f(p))
		if int(t) > bt: bt = int(t); b = p
	return b
func place_libre() -> int:
	for p in [1, 2, 3]: if not FileAccess.file_exists(DOS + nom_f(p)): return p
	return 0
func effacer(p: int) -> void:
	for a in [false, true]: if FileAccess.file_exists(DOS + nom_f(p, a)): DirAccess.remove_absolute(DOS + nom_f(p, a))

func _lire(p := 0) -> Dictionary:
	for n in [nom_f(p), nom_f(p, true)]:
		if not FileAccess.file_exists(DOS + n): continue
		var j = JSON.parse_string(FileAccess.get_file_as_string(DOS + n))
		if j is Dictionary and j.has("argent") and j.has("mois"): return j
	return {}

func apercu() -> Dictionary:
	var p := recente()
	return _lire(p) if p else {}

func reprendre(p := 0) -> bool:
	place = p if p else maxi(1, recente())
	var j := _lire(place)
	if j.is_empty() or perimee(j): return false
	file_mois = []
	g = vide()
	for k in j: g[k] = j[k]
	# une partie d'avant les vingt niveaux garde tout ce qu'elle avait debloque
	if int(j.get("version", 1)) < 2:
		g.version = 2
		g.niveau = ANCIENS[clampi(int(g.niveau), 1, 5) - 1]
		g.xp = float(NIVEAUX[int(g.niveau) - 1][1])
	for k in ["mois", "niveau", "voyageurs", "chapitre", "diff", "suivant"]: g[k] = int(g[k])
	# les nombres relus dans le fichier redeviennent des numeros
	for k in ["gares", "voies"]: if not g.has(k): g[k] = []
	for a in g.arrets: for k in ["id", "e", "niv"]: a[k] = int(a[k])
	for a in g.gares: for k in ["id", "n", "niv", "style"]: a[k] = int(a[k])
	for a in g.voies: for k in ["id", "a", "b", "ca", "cb", "type"]: a[k] = int(a[k])
	for l in g.lignes:
		l.id = int(l.id)
		l.arrets = l.arrets.map(func(x): return int(x))
	for v in g.vehicules: for k in ["id", "ligne", "k", "cur", "de", "an"]: v[k] = int(v[k])
	if int(j.get("carte", 1)) < Carte.VERSION: agrandir(g)
	en_jeu = true
	vitesse = 1
	change.emit()
	return true

## la carte a grandi : gares, arrets, voies et routes glissent avec leur ville, les voies s'allongent entre elles
func agrandir(o: Dictionary) -> void:
	for q in o.get("gares", []): q.avant = [q.x, q.z]      # chaque gare suivra sa ville (rail.gd, ramener_gares)
	_glisser(o)
	_renommer(o)
	for v in o.get("voies", []):
		var l := 0.0; var p: Array = v.pts
		for i in range(3, p.size() - 2, 3): l += Vector2(p[i] - p[i - 3], p[i + 2] - p[i - 1]).length()
		v.long = snappedf(l, 1.0)
		v.refaire = true      # retracee pour de bon a l'ouverture (rail.gd, refaire_voies)
	for r in o.get("routes", []): r.refaire = true
	for q in o.get("gares", []): q.refaire = true
	var c: Array = o.get("camera", [])
	if c.size() > 1: var n := Carte.glisse(c[0], c[1]); c[0] = n.x; c[1] = n.y
	o.rues = -1        # chaque arret retrouve sa rue a l'ouverture
	o.carte = Carte.VERSION
## la population, la reputation, les missions et les arrets suivent les villages qui ont change de nom
func _renommer(o) -> void:
	if o is Array:
		for i in o.size():
			if o[i] is String: o[i] = Carte.renomme(o[i])
			elif o[i] is Array or o[i] is Dictionary: _renommer(o[i])
		return
	var K := {}
	for k in o:
		if o[k] is String: o[k] = Carte.renomme(o[k])
		elif o[k] is Array or o[k] is Dictionary: _renommer(o[k])
		if k is String and Carte.RENOMS.has(k): K[k] = o[k]
	# d'abord tout retirer, puis tout remettre : un nom peut prendre la place d'un autre
	for k in K: o.erase(k)
	for k in K: o[Carte.RENOMS[k]] = K[k]
func _glisser(o) -> void:
	if o is Array:
		for q in o: if q is Array or q is Dictionary: _glisser(q)
		return
	for k in o:
		var q = o[k]
		if k in ["pts", "p"] and q is Array and q.size() >= 3 and q.size() % 3 == 0 and (q[0] is float or q[0] is int):
			for i in range(0, q.size(), 3):
				var n := Carte.glisse(q[i], q[i + 2]); q[i] = snappedf(n.x, 0.05); q[i + 2] = snappedf(n.y, 0.05)
		elif k == "rase" and q is Array:
			for r in q: var n := Carte.glisse(r[0], r[1]); r[0] = snappedf(n.x, 0.01); r[1] = snappedf(n.y, 0.01)
		elif q is Array or q is Dictionary: _glisser(q)
	if o.has("x") and o.has("z") and (o.x is float or o.x is int):
		var n := Carte.glisse(o.x, o.z); o.x = snappedf(n.x, 0.01); o.z = snappedf(n.y, 0.01)

func quitter() -> void:
	sauver()
	en_jeu = false

## --- reglages gardes d'une partie a l'autre ---
var regl := {}
func charger_reglages() -> void:
	var j = JSON.parse_string(FileAccess.get_file_as_string("user://reglages.json")) if FileAccess.file_exists("user://reglages.json") else null
	if j is Dictionary: regl = j
func reglage(k: String, d): return regl.get(k, d)
func poser_reglage(k: String, v) -> void:
	regl[k] = v
	var f := FileAccess.open("user://reglages.json", FileAccess.WRITE)
	if f: f.store_string(JSON.stringify(regl))

func _notification(n: int) -> void:
	# l'appli passe en arriere-plan : on garde la partie
	if n == NOTIFICATION_APPLICATION_PAUSED or n == NOTIFICATION_WM_CLOSE_REQUEST:
		sauver()

## --- revenir en arriere : la derniere construction s'annule pendant trente secondes, remboursee en entier ---
const CLES := ["lignes", "vehicules", "arrets", "gares", "voies", "routes", "depots", "cables"]
var memo := {}
var memo_t := -1e9
func photo_avant() -> Dictionary:
	var m := {"argent": g.argent}
	for k in CLES: if g.has(k): m[k] = g[k].duplicate(true)
	return m
func garder_memo(m: Dictionary) -> void:
	for k in CLES:
		if m.get(k, []).size() != g.get(k, []).size():
			m.cout = m.argent - g.argent
			memo = m
			memo_t = Time.get_ticks_msec()
			change.emit()
			return
func memo_reste() -> int: return 0 if memo.is_empty() else maxi(0, 30 - int((Time.get_ticks_msec() - memo_t) / 1000.0))
func annuler() -> void:
	if memo_reste() == 0: return
	for k in CLES:
		if memo.has(k): g[k] = memo[k]
		else: g.erase(k)
	g.argent += memo.cout
	memo = {}
	change.emit()
