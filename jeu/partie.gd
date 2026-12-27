extends Node
## La partie en cours : compagnie, argent, calendrier, niveaux, notifications, sauvegarde.
signal change            # argent, date, notifications : la barre se met a jour
signal nouveau_mois
const P := preload("res://pieces.gd")
const MOIS := ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."]
const DOS := "user://parties/"
## un siecle en 25 heures de jeu a la vitesse 1
const DUREE_MOIS := 75.0
const NIVEAUX := [["Compagnie d’omnibus", 0, 150000], ["Chemin de fer local", 80000, 1000000], ["Réseau régional", 600000, 3000000], ["Grande compagnie", 2500000, 8000000], ["Empire du rail", 10000000, 20000000]]
const COULEURS := ["#2f5a3a", "#1f3f66", "#7a2a24", "#2b2b2b", "#c75a1c", "#2f6fb5", "#c58a2a", "#e6702e", "#6f2f6f", "#3f6f6a", "#ece6d6", "#8a1c2b"]
const COMPAGNIES := [
	{"id": "plm", "n": "PLM", "l": "Paris-Lyon-Méditerranée", "c": "#2f5f4a", "v": "Lyon", "a": "Billets vers la Côte d’Azur et la Provence : +15 %", "k": 2},
	{"id": "etat", "n": "État", "l": "Chemins de fer de l’État", "c": "#7a2f2a", "v": "Rouen", "a": "Billets en Normandie : +20 %", "k": 6},
	{"id": "nord", "n": "Nord", "l": "Compagnie du Nord", "c": "#6b3f24", "v": "Saint-Denis", "a": "Billets autour de Paris : +15 %", "k": 3},
	{"id": "est", "n": "Est", "l": "Compagnie de l’Est", "c": "#3a3f46", "v": "Reims", "a": "Billets en Champagne : +20 %, marchandises : +10 %", "k": 7},
	{"id": "midi", "n": "Midi", "l": "Compagnie du Midi", "c": "#8a5a2f", "v": "Aigues-Mortes", "a": "Électricité moins chère : entretien −8 %", "k": 3},
	{"id": "libre", "n": "Libre", "l": "Compagnie du Grand Départ", "c": "#e0552b", "v": "Paris", "a": "20 000 € de plus au départ", "k": 0}]
const CHAPITRES := [
	[1900, "L’Exposition universelle", "l_tour", "Paris attend cinquante millions de visiteurs. Des omnibus à chevaux, des tramways, et bientôt un chemin de fer sous les rues : tout reste à inventer.", ["Ouvre une ligne dans Paris", "Transporte 400 voyageurs", "Ouvre une station de métro, ou une deuxième ligne"]],
	[1908, "Montagne et Riviera", "c_1908", "Le Train des Pignes grimpe vers Digne, la ligne de Tende perce les Alpes, et la bonne société découvre l’hiver au soleil.", ["Dessers deux villes de la Côte d’Azur", "Dessers un village de montagne", "Relie Nice à une autre ville"]],
	[1920, "L’électrification", "c_1920", "La houille blanche descend des montagnes. Moins de fumée, moins de charbon à payer, et des trains plus rapides.", ["Fais rouler un tram ou un train électrique", "Aie 8 véhicules en service", "Dessers 8 villes"]],
	[1938, "La création de la SNCF", "l_p241", "Le 1er janvier 1938, les grandes compagnies ne font plus qu’une. Tes rivales disparaissent ; à toi de choisir ta place.", ["Choisis ton rôle dans la SNCF", "Fais rouler un train", "Dessers 10 villes"]],
	[1945, "La reconstruction", "c_1945", "Le Havre et Caen sont à terre. Il faut du ciment, des ponts, des trains : la France se relève sur des rails.", ["Dessers Le Havre", "Dessers Caen", "Transporte 20 000 voyageurs en tout"]],
	[1960, "Les autoroutes et la voiture", "c_1960", "Chacun veut sa voiture. Une ligne trop lente se videra ; une ligne rapide gardera ses voyageurs.", ["Aie une ligne de plus de 1 km plus rapide que la voiture", "Aie 15 véhicules en service", "Dessers 15 villes"]],
	[1981, "Le TGV", "fond", "260 km/h entre Paris et Lyon. Le train redevient une aventure, et la Méditerranée se rapproche.", ["Mets un TGV en service", "Relie Paris et Lyon par le train", "Relie Paris et Marseille par le train"]],
	[1990, "Vers l’an 2000", "c_1990", "RER, tramways modernes, pont de Normandie : la ville reprend goût aux transports en commun.", ["Aie une ligne de métro ou de RER", "Dessers 20 villes", "Transporte 60 000 voyageurs en tout"]]]
var g := {}
var en_jeu := false
var vitesse := 1
var avant_pause := 1
var der_sauve := -1
var retenue := false       # une fenetre est ouverte : le temps attend

func vide() -> Dictionary:
	return {"version": 1, "nom": "Compagnie", "comp": "plm", "couleur": "#2f5a3a", "mode": "histoire", "diff": 1, "argent": 120000.0, "emprunt": 0.0, "mois": 0, "frac": 0.0, "xp": 0.0, "niveau": 1, "voyageurs": 0, "chapitre": 0, "objectifs": {}, "an": {"plus": {}, "moins": {}}, "an_avant": {"plus": {}, "moins": {}}, "hist": [], "notifs": [], "lignes": [], "vehicules": [], "arrets": [], "gares": [], "voies": [], "renouveler": false, "camera": [], "suivant": 1}

func nouvelle(o: Dictionary) -> void:
	g = vide()
	for k in o: g[k] = o[k]
	g.argent = [250000.0, 120000.0, 70000.0][int(g.diff)] + (20000.0 if g.comp == "libre" else 0.0)
	if o.has("scen"):
		var s: Array = o.scen
		g.argent = s[4]
		g.niveau = s[5]
		g.xp = NIVEAUX[int(s[5]) - 1][1]
		g.mois = (int(s[2]) - 1900) * 12
	en_jeu = true
	vitesse = 1
	notifier("Bienvenue chez %s ! Commence par poser des arrêts et une ligne d’omnibus." % g.nom, "bon")
	sauver()
	change.emit()

func an() -> int: return 1900 + int(g.get("mois", 0)) / 12
func date() -> String: return "%s %d" % [MOIS[int(g.mois) % 12], an()]
func compagnie() -> Dictionary:
	for c in COMPAGNIES: if c.id == g.get("comp", "libre"): return c
	return COMPAGNIES[5]

func regler(v: int) -> void:
	if v > 0: avant_pause = v
	vitesse = v
	change.emit()

func _process(dt: float) -> void:
	if not en_jeu or vitesse == 0 or retenue: return
	g.frac += dt * vitesse / DUREE_MOIS
	while g.frac >= 1.0:
		g.frac -= 1.0
		_mois()

func _mois() -> void:
	g.mois = int(g.mois) + 1
	if g.emprunt > 0: payer(g.emprunt * 0.05 / 12.0, "loan")
	g.hist.append([g.mois, roundi(g.argent)])
	if g.hist.size() > 240: g.hist = g.hist.slice(-240)
	if int(g.mois) % 12 == 0:
		g.an_avant = g.an
		g.an = {"plus": {}, "moins": {}}
	nouveau_mois.emit()
	change.emit()
	if reglage("autosave", true): sauver()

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
	g.xp += v
	if quoi == "mis": _son("win")
	while int(g.niveau) < NIVEAUX.size() and g.xp >= NIVEAUX[int(g.niveau)][1]:
		g.niveau = int(g.niveau) + 1
		_son("level")
		notifier("Niveau %d : %s" % [g.niveau, NIVEAUX[int(g.niveau) - 1][0]], "bon")
	change.emit()

func somme(d: Dictionary) -> float:
	var s := 0.0
	for k in d: s += d[k]
	return s

func notifier(t: String, genre := "") -> void:
	g.notifs.push_front({"t": t, "d": date(), "g": genre, "lu": false})
	if g.notifs.size() > 60: g.notifs.resize(60)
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
	DirAccess.make_dir_recursive_absolute(DOS)
	var f := FileAccess.open(DOS + "partie.tmp", FileAccess.WRITE)
	if f == null: return false
	f.store_string(JSON.stringify(g))
	f.close()
	if FileAccess.file_exists(DOS + "partie.json"): DirAccess.rename_absolute(DOS + "partie.json", DOS + "partie.avant.json")
	DirAccess.rename_absolute(DOS + "partie.tmp", DOS + "partie.json")
	der_sauve = Time.get_ticks_msec()
	return true

func _lire() -> Dictionary:
	for n in ["partie.json", "partie.avant.json"]:
		if not FileAccess.file_exists(DOS + n): continue
		var j = JSON.parse_string(FileAccess.get_file_as_string(DOS + n))
		if j is Dictionary and j.has("argent") and j.has("mois"): return j
	return {}

func apercu() -> Dictionary: return _lire()

func reprendre() -> bool:
	var j := _lire()
	if j.is_empty(): return false
	g = vide()
	for k in j: g[k] = j[k]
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
	en_jeu = true
	vitesse = 1
	change.emit()
	return true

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
	if n == NOTIFICATION_APPLICATION_PAUSED or n == NOTIFICATION_WM_CLOSE_REQUEST: sauver()
