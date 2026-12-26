extends Node
## Le contenu de chaque cadre, dans l'ordre et avec les mots du jeu d'origine.
const P := preload("res://pieces.gd")
var jeu: Node3D
var cadre: Control
var actuel := ""
var onglet_co := "fin"
var onglet_re := "im"
var hab := {}

func _ready() -> void:
	hab = JSON.parse_string(FileAccess.get_file_as_string("res://donnees/habitants.json"))
	cadre.ferme.connect(func():
		actuel = ""
		jeu.partie.retenue = false
		jeu.partie.change.emit())

func ouvert() -> String: return actuel
func petit() -> bool: return actuel != "" and not cadre.grand()

func basculer(k: String) -> void:
	if actuel == k:
		cadre.fermer()
		return
	ouvrir(k)

func ouvrir(k: String) -> void:
	call(k)
	actuel = k
	jeu.partie.change.emit()

func _refaire() -> void:
	if actuel != "": call(actuel)

## --- petits cadres ---
const OUTILS := [["link", "Express", "v_v230", 1], ["rail", "Voie", "t_voie", 2], ["station", "Gare", "g_h2riviera", 2], ["depot", "Dépôt", "d_rail", 1], ["road", "Route", "t_route", 1], ["port", "Port", "t_port", 3], ["metro", "Métro", "t_metro", 1], ["stop", "Arrêt", "t_arret", 1], ["demolish", "Démolir", "t_demolir", 1]]
func construire() -> void:
	var L := []
	for q in OUTILS:
		var f: bool = int(jeu.partie.g.niveau) < q[3]
		L.append(P.tuile(P.vignette(q[2]), q[1], "Niveau %d" % q[3] if f else "", outil.bind(q[0], q[3]), f))
	cadre.montrer("construire", "Construire", "", [P.grille(3, L)])

func outil(k: String, niv: int) -> void:
	if int(jeu.partie.g.niveau) < niv:
		jeu.barre.dire("Débloqué au niveau <b>%d</b> : %s" % [niv, jeu.partie.NIVEAUX[niv - 1][0]], 3.0)
		return
	if jeu.has_method("outil"): jeu.outil(k)

func lignes() -> void:
	cadre.montrer("lignes", "Lignes", "Aucune pour l’instant", [P.note("Le plus simple : la liaison express. Touche deux villes, le jeu fait le reste."), P.ligne(), P.rangee([P.bouton("Nouvelle ligne", Callable(), 1, true), P.bouton("Express", outil.bind("link", 1), 2)])])

func vehicules() -> void:
	cadre.montrer("vehicules", "Véhicules", "Aucun pour l’instant", [P.note("Crée d’abord une ligne : la liaison express la crée avec son véhicule."), P.ligne(), P.bouton("Liaison express", outil.bind("link", 1))])

func _image_chapitre(k: String) -> Texture2D:
	return load("res://images/fond.jpg") if k == "fond" else P.vignette(k)

const CARNETS := [["v_pacific", "Gazette"], ["b_omni", "Voyageurs"], ["v_crampton", "Carnet"], ["m_negresco", "Cartes"], ["t_voie", "Réseau"], ["m_tour_fer", "Film"]]
func histoire() -> void:
	var g: Dictionary = jeu.partie.g
	var L := []
	var t := "Partie libre"
	var d: String = jeu.partie.date()
	var im := P.vignette("l_tour")
	if g.mode == "histoire":
		var c: Array = jeu.partie.CHAPITRES[g.chapitre]
		t = c[1]
		d = "Chapitre %d sur 8, en %d" % [g.chapitre + 1, c[0]]
		im = _image_chapitre(c[2])
		var f: Dictionary = g.objectifs.get(str(g.chapitre), {})
		for i in c[4].size(): L.append(P.coche(f.has(str(i)), c[4][i], "fait" if f.has(str(i)) else P.nb(g.voyageurs) if "voyageurs" in c[4][i] else ""))
	else: L.append(P.note("Pas de chapitre à suivre : la compagnie grandit à ton rythme."))
	L.append(P.ligne())
	var T := []
	for q in CARNETS: T.append(P.tuile(P.vignette(q[0]), q[1], "", func(): pass, false, 34))
	L.append(P.grille(3, T, 6))
	cadre.montrer("histoire", t, d, L, {"im": im, "h": 54})

func notifications() -> void:
	var L := []
	var g: Dictionary = jeu.partie.g
	for i in g.notifs.size():
		var q: Dictionary = g.notifs[i]
		var pc := PanelContainer.new()
		pc.add_theme_stylebox_override("panel", P.boite(Color.WHITE if not q.lu else P.C, 10, P.G if not q.lu else P.F, 2 if not q.lu else 1, 0, [8, 7, 2, 7]))
		var pt := Panel.new()
		pt.add_theme_stylebox_override("panel", P.boite(P.VE if q.g == "bon" else P.R if q.g == "mal" else Color("b9b09a"), 4))
		pt.custom_minimum_size = Vector2(8, 8)
		pt.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		var x := P.nu(func():
			g.notifs.erase(q)
			notifications()
			jeu.partie.change.emit(), P.boite(Color(1, 1, 1, 0), 8), P.boite(Color("efe6cf"), 8))
		x.custom_minimum_size = Vector2(34, 34)
		x.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		P.garnir(x, P.icone(P.CROIX, 13, Color("8f4a32"), 2.4))
		pc.add_child(P.rangee([pt, P.large(P.colonne([P.texte(q.t, 12, 1, P.T, true), P.texte(q.d, 11.5, 0, P.S)], 1)), x], 7))
		L.append(pc)
	if L.is_empty(): L.append(P.note("Les nouvelles de ta compagnie arriveront ici."))
	var ef := P.nu(func():
		g.notifs.clear()
		notifications()
		jeu.partie.change.emit(), P.boite(Color("35574c"), 8, P.N, 0, 0, [9, 0, 9, 0]))
	P._police(ef, 12, 1, P.C)
	ef.text = "Effacer"
	ef.custom_minimum_size.y = 28
	ef.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	cadre.montrer("notifications", "Notifications", "", L, {"large": 224.0, "ecart": 5, "boutons": [ef] if g.notifs.size() else []})
	for q in g.notifs: q.lu = true

## --- grands cadres ---
func _signe(v: float) -> String: return ("+ " if v > 0.5 else "") + P.eur(v)
func compagnie() -> void:
	var pa: Node = jeu.partie
	var g: Dictionary = pa.g
	var niv: Array = pa.NIVEAUX[int(g.niveau) - 1]
	var suiv := "au plus haut niveau"
	if int(g.niveau) < 5:
		var n: Array = pa.NIVEAUX[int(g.niveau)]
		suiv = "%d %% du suivant" % int(clampf((g.xp - niv[1]) / (n[1] - niv[1]), 0, 1) * 100)
	var L := []
	match onglet_co:
		"fin":
			var r: float = pa.somme(g.an.plus) - pa.somme(g.an.moins)
			var r0: float = pa.somme(g.an_avant.plus) - pa.somme(g.an_avant.moins)
			var ou := func(d: Dictionary, noms: Dictionary) -> Control:
				var K := d.keys()
				K.sort_custom(func(a, b): return d[a] > d[b])
				var q := []
				for k in K.slice(0, 4): q.append([noms.get(k, "Divers"), P.eur(d[k])])
				return P.kv(q) if q.size() else P.note("Rien encore cette année.")
			L = [P.chiffres([[P.eur(g.argent), "en caisse"], [_signe(r), "cette année", "po" if r > 0.5 else "ne" if r < -0.5 else ""], [_signe(r0), "en %d" % (pa.an() - 1), "po" if r0 > 0.5 else "ne" if r0 < -0.5 else ""], [P.eur(g.emprunt), "emprunt à 5 %"]]), P.ligne(),
				P.rangee([P.large(P.colonne([P.titre("D’où vient l’argent"), ou.call(g.an.plus, {"pax": "Voyageurs", "fret": "Marchandises", "mis": "Missions"})], 7)), P.large(P.colonne([P.titre("Où part l’argent"), ou.call(g.an.moins, {"staff": "Personnel", "energy": "Énergie", "vmaint": "Entretien, véhicules", "track": "Entretien, voies", "stations": "Gares", "stops": "Arrêts", "loan": "Intérêts", "buy": "Achats", "build": "Constructions"})], 7))], 24), P.ligne(),
				P.op("Remplacer les véhicules usés chaque année", P.choix([[false, "Non"], [true, "Oui"]], g.renouveler, func(v): g.renouveler = v; compagnie())),
				P.rangee([P.bouton("Emprunter", func(): g.emprunt += 50000.0; g.argent += 50000.0; pa.change.emit(); compagnie(), 2, g.emprunt + 50000 > niv[2]), P.bouton("Rembourser", func(): var v := minf(minf(50000.0, g.emprunt), g.argent); g.emprunt -= v; g.argent -= v; pa.change.emit(); compagnie(), 2, g.emprunt <= 0 or g.argent <= 0)]),
				P.op("Couleur", P.palette(pa.COULEURS, g.couleur, func(k): g.couleur = k; compagnie()))]
		"stats":
			var v := []
			for q in jeu.monde.infos.villes:
				if int(q[3]) <= 2: v.append([hab.get(q[0], 0), q[0]])
			v.sort()
			v.reverse()
			var k := []
			for q in v.slice(0, 6): k.append([q[1], P.nb(q[0]) + " habitants"])
			L = [P.rangee([P.large(P.colonne([P.titre("Argent gagné par mois"), _courbe(g.hist)], 7), 1.2), P.large(P.colonne([P.titre("Les plus grandes villes"), P.kv(k)], 7))], 24)]
		_: L = [P.note("Rien encore : cette page se remplira avec les transports.")]
	var ed := P.nu(func(): demander_texte("Nom de ta compagnie", g.nom, func(t): g.nom = t; compagnie()), P.boite(Color(1, 1, 1, 0), 9), P.boite(Color(1, 1, 1, 0.12), 9))
	ed.custom_minimum_size = Vector2(40, 44)
	P.garnir(ed, P.icone(P.CRAYON, 14))
	cadre.montrer("compagnie", g.nom, "Niveau %d, %s, %s" % [g.niveau, String(niv[0]).to_lower(), suiv], L, {"grand": [662.0, 356.0], "onglets": [["fin", "Finances"], ["stats", "Statistiques"], ["conc", "Concurrence"], ["even", "Événements"], ["obj", "Objectifs"], ["tro", "Trophées"]], "onglet": onglet_co, "choisir": func(k): onglet_co = k; compagnie(), "boutons": [ed]})

func _courbe(h: Array) -> Control:
	if h.size() < 2: return P.note("Encore trop tôt : reviens après quelques mois.")
	var L := []
	var mx := 1.0
	var d := h.slice(-13)
	for i in range(1, d.size()):
		L.append(d[i][1] - d[i - 1][1])
		mx = maxf(mx, absf(L[-1]))
	var r := P.rangee([], 6)
	r.custom_minimum_size.y = 84
	for i in L.size():
		var p := Panel.new()
		p.add_theme_stylebox_override("panel", P.boite(P.R if i == L.size() - 1 and L[i] >= 0 else Color("a7b5ad") if L[i] < 0 else Color("d8a58f"), 3))
		p.custom_minimum_size = Vector2(0, maxf(2, 80 * absf(L[i]) / mx))
		p.size_flags_vertical = Control.SIZE_SHRINK_END
		r.add_child(P.large(p))
	return r

const ON := [[false, "Non"], [true, "Oui"]]
func reglages() -> void:
	actuel = "reglages"
	var pa: Node = jeu.partie
	var re := func(t: String, d: String, k: String, Q: Array, def) -> Control:
		return P.reglage(t, d, P.choix(Q, pa.reglage(k, def), func(v): pa.poser_reglage(k, v); jeu.appliquer(k, v); reglages()))
	var L := []
	match onglet_re:
		"im": L = [re.call("Images par seconde", "60 : plus frais. Plus : selon ton écran, chauffe davantage", "images", [[60, "60"], [90, "90"], [120, "120"]], 60), re.call("Traits du dessin", "Le contour noir autour des formes", "traits", ON, true), re.call("Compteur", "Images par seconde, chaleur et blocages, affichés à l’écran", "cpt", ON, true), re.call("Zones de desserte", "Force de la couleur sur le sol", "zone", [["leg", "Légère"], ["nor", "Normale"], ["for", "Forte"]], "nor"), re.call("Noms sur la carte", "Villes, arrêts et gares", "noms", ON, true)]
		"cm": L = [re.call("Vibrations", "Petit retour quand tu touches un bouton", "vibre", ON, true), re.call("Taille de l’interface", "Barres, boutons et cadres", "taille", [[0, "Normale"], [1, "Grande"], [2, "Très grande"]], 0)]
		"so": L = [re.call("Sons du jeu", "Boutons, primes et alertes", "son", ON, true), re.call("Ambiance", "Oiseaux, vagues, ville et gares", "amb", ON, true), re.call("Véhicules", "Sifflets, trams et TGV", "sveh", ON, true)]
		"cf": L = [re.call("Couleurs pour daltoniens", "Des lignes faciles à distinguer", "dalt", ON, false), re.call("Économie de batterie", "Trente images par seconde", "eco", ON, false)]
		"pa":
			L = [re.call("Sauvegarde automatique", "Chaque mois de jeu", "autosave", ON, true)]
			if pa.en_jeu:
				var q := "pas encore"
				if pa.der_sauve >= 0:
					var m := int((Time.get_ticks_msec() - pa.der_sauve) / 60000.0)
					q = "à l’instant" if m < 1 else "il y a %d min" % m
				var b := P.bouton("Sauvegarder", func(): pa.sauver(); reglages(), 2, false, 28)
				b.size_flags_horizontal = Control.SIZE_SHRINK_END
				b.size_flags_vertical = Control.SIZE_SHRINK_CENTER
				L.append(P.ligne())
				L.append(P.reglage("Dernière sauvegarde", q, b))
				L.append(P.ligne())
				L.append(P.rangee([P.bouton("Retour à l’accueil", jeu.accueillir, 2), P.bouton("Nouvelle partie", func(): demande("Commencer une nouvelle partie ?", "Ta partie actuelle, %s, sera remplacée. Tu ne pourras pas la retrouver." % pa.g.nom, "Garder ma partie", "Recommencer", func(): jeu.accueillir(); nouvelle()))]))
	var M := []
	for i in L.size():
		if i and onglet_re != "pa": M.append(P.ligne())
		M.append(L[i])
	cadre.montrer("reglages", "Réglages", "", M, {"grand": [660.0, 342.0], "onglets": [["im", "Image"], ["cm", "Commandes"], ["so", "Sons"], ["cf", "Confort"], ["pa", "Partie"]], "onglet": onglet_re, "choisir": func(k): onglet_re = k; reglages()})
	actuel = "reglages"

func carte() -> void:
	var ha := minf(374.0, cadre.size.y - 28.0) - 44.0 - 30.0
	var lz := roundf(ha * 32000.0 / 22000.0)
	var im := P.photo(load("res://images/carte.jpg"), lz, ha, 9.0)
	im.size_flags_vertical = Control.SIZE_SHRINK_BEGIN
	im.mouse_filter = Control.MOUSE_FILTER_STOP
	var des := Control.new()
	des.set_anchors_preset(Control.PRESET_FULL_RECT)
	des.mouse_filter = Control.MOUSE_FILTER_IGNORE
	im.add_child(des)
	des.draw.connect(_dessiner_carte.bind(des, lz, ha))
	im.gui_input.connect(func(e):
		if e is InputEventMouseButton and e.pressed and e.button_index == MOUSE_BUTTON_LEFT:
			jeu.voir(e.position.x / lz * 32000.0, e.position.y / ha * 22000.0, 900.0)
			cadre.fermer())
	var v := []
	for q in jeu.monde.infos.villes:
		if int(q[3]) < 3: v.append([hab.get(q[0], 0), q])
	v.sort_custom(func(a, b): return a[0] > b[0])
	var col := P.colonne([], 9)
	for q in v.slice(0, 14): col.add_child(P.rang(null, q[1][0], P.nb(q[0]) + " habitants", true, func():
		jeu.aller(q[1])
		cadre.fermer()))
	col.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	var sc := ScrollContainer.new()
	sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	sc.vertical_scroll_mode = ScrollContainer.SCROLL_MODE_SHOW_NEVER
	sc.custom_minimum_size.y = ha
	sc.scroll_deadzone = 8
	sc.add_child(col)
	cadre.montrer("carte", "Carte de France", "Touche un endroit pour t’y rendre", [P.rangee([im, P.large(sc)], 14)], {"grand": [664.0, 374.0]})

func _dessiner_carte(c: Control, w: float, h: float) -> void:
	var k := w / 32000.0
	var pris := []
	var V: Array = jeu.monde.infos.villes.duplicate()
	V.sort_custom(func(a, b): return a[3] < b[3])
	for q in V:
		var p := Vector2(q[1] * k, q[2] * k)
		var t := int(q[3])
		c.draw_circle(p, [4.6, 3.8, 2.4, 1.6][t], P.T, true, -1, true)
		c.draw_circle(p, [3.0, 2.3, 1.3, 0.8][t], P.C, true, -1, true)
		if t > 2: continue
		var n := [12, 11, 9, 9][t] as int
		var l := P.F6.get_string_size(q[0], HORIZONTAL_ALIGNMENT_LEFT, -1, n).x
		var r := Rect2(p.x - l / 2, p.y - 6 - n, l, n)
		r.position.x = clampf(r.position.x, 3, w - l - 3)
		var gene := false
		for o in pris: if o.intersects(r): gene = true; break
		if gene or r.position.y < 2: continue
		pris.append(r.grow(1))
		c.draw_string_outline(P.F6, Vector2(r.position.x, r.end.y - 2), q[0], HORIZONTAL_ALIGNMENT_LEFT, -1, n, 4, Color("f2ebd5"))
		c.draw_string(P.F6, Vector2(r.position.x, r.end.y - 2), q[0], HORIZONTAL_ALIGNMENT_LEFT, -1, n, P.T)
	var ou := Vector2(jeu.cible.x * k, jeu.cible.z * k)
	c.draw_arc(ou, 9, 0, TAU, 32, P.R, 2.4, true)

## --- depart d'une partie ---
var choix := {"comp": "plm", "mode": "histoire", "diff": 1, "nom": "Paris-Lyon-Méditerranée", "k": 2}
const TEINTES := ["#e0552b", "#2f6fb5", "#2f8a4a", "#c9a227", "#7a2a50", "#16a2a2", "#8a1c2b", "#2b2b2b"]
func nouvelle() -> void:
	var cs := []
	var co := {}
	for c in jeu.partie.COMPAGNIES:
		var on: bool = c.id == choix.comp
		if on: co = c
		var b := P.nu(func():
			choix.comp = c.id
			choix.nom = c.l
			choix.k = c.k
			nouvelle(), P.boite(Color("fbeecb") if on else Color("f2ecdc"), 9, P.G if on else P.F, 2 if on else 1))
		var p := Panel.new()
		p.add_theme_stylebox_override("panel", P.boite(Color(c.c), 4))
		p.custom_minimum_size = Vector2(26, 15)
		p.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
		var t := P.texte(c.n, 12, 1)
		t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		P.garnir(b, P.colonne([p, t], 2), [2, 9, 2, 3])
		b.custom_minimum_size.y = 46
		cs.append(b)
	var nom := _champ(choix.nom)
	nom.text_changed.connect(func(t): choix.nom = t)
	var L := [P.titre("Ta compagnie en 1900"), P.grille(6, cs, 5), P.note("%s. %s." % [co.l, co.a]),
		P.rangee([P.large(P.colonne([P.titre("Mode de jeu"), P.choix([["histoire", "Histoire"], ["libre", "Libre"], ["detente", "Détente"]], choix.mode, func(v): choix.mode = v; nouvelle(), true), P.titre("Nom de ta compagnie"), nom], 6)), P.large(P.colonne([P.titre("Difficulté"), P.choix([[0, "Facile"], [1, "Normal"], [2, "Difficile"]], choix.diff, func(v): choix.diff = v; nouvelle(), true), P.titre("Couleur"), P.palette(TEINTES, TEINTES[choix.k], func(k): choix.k = TEINTES.find(k); nouvelle(), 25.0)], 6))], 24),
		P.rangee([P.bouton("Retour", cadre.fermer, 2), P.bouton("Commencer", func():
			var n: String = choix.nom.strip_edges()
			cadre.fermer()
			jeu.commencer({"comp": choix.comp, "nom": n if n else co.l, "couleur": TEINTES[choix.k], "mode": choix.mode, "diff": choix.diff}))])]
	cadre.montrer("nouvelle", "Nouvelle partie", "", L, {"grand": [560.0, 352.0], "ecart": 8})

const SCENARIOS := [["v_pacific", "Relier Paris à Nice", "1902 à 1912", "Relie Paris à Nice par le train, même avec des correspondances, et transporte 1 500 voyageurs."], ["v_v230", "Sauver la ligne de Tende", "1928 à 1936", "Relie Nice à Tende par le train et transporte 1 500 voyageurs, sinon la ligne fermera."], ["l_paq1", "Les bains de mer", "1904 à 1912", "La bonne société veut voir la mer : relie Paris à Deauville et à Étretat, et transporte 500 voyageurs."], ["b_met1", "Le métro de l’Exposition", "1900 à 1905", "Ouvre une ligne de métro à Paris et transporte 1 500 voyageurs."], ["b_tram", "Monter au col : la Vésubie", "1909 à 1916", "Amène un tram ou un bus de Nice jusqu’à Saint-Martin-Vésubie et transporte 600 voyageurs."]]
func scenarios() -> void:
	var L := []
	for q in SCENARIOS: L.append(P.rang(P.vignette(q[0]), q[1], q[3], true, func(): jeu.annonce("Les scénarios arriveront avec les trains et les lignes."), 44, q[2]))
	cadre.montrer("scenarios", "Scénarios et défi du jour", "", L, {"grand": [560.0, 396.0], "ecart": 12})

func _champ(t: String) -> LineEdit:
	var e := LineEdit.new()
	e.text = t
	e.max_length = 32
	e.add_theme_font_override("font", P.F4)
	e.add_theme_font_size_override("font_size", 13)
	e.add_theme_color_override("font_color", P.T)
	e.add_theme_color_override("caret_color", P.T)
	for s in ["normal", "focus"]: e.add_theme_stylebox_override(s, P.boite(Color.WHITE, 8, P.G if s == "focus" else Color("b9b09a"), 1, 0, [11, 0, 11, 0]))
	e.custom_minimum_size.y = 32
	return e

## --- petites fenetres au milieu ---
func demande(t: String, d: String, a: String, b: String, f: Callable) -> void:
	cadre.montrer("demande", t, "", [P.texte(d, 13.5, 0, P.T, true), P.rangee([P.bouton(a, cadre.fermer, 2), P.bouton(b, func(): cadre.fermer(); f.call())])], {"grand": [430.0, 158.0]})
	actuel = "demande"
	jeu.partie.retenue = true

func demander_texte(t: String, v: String, f: Callable) -> void:
	var e := _champ(v)
	var ok := func():
		var s := e.text.strip_edges()
		cadre.fermer()
		if s: f.call(s)
	e.text_submitted.connect(func(_s): ok.call())
	cadre.montrer("texte", t, "", [e, P.rangee([P.bouton("Annuler", cadre.fermer, 2), P.bouton("Valider", ok)])], {"grand": [380.0, 150.0]})
	actuel = "texte"
	e.grab_focus.call_deferred()

func chapitre(i: int) -> void:
	var c: Array = jeu.partie.CHAPITRES[i]
	var L := [P.texte("Chapitre %d sur 8, en %d" % [i + 1, c[0]], 12.5, 0, P.S), P.texte(c[1], 21, 2), P.texte(c[3], 14, 0, P.T, true)]
	for t in c[4]: L.append(P.coche(false, t))
	L.append(P.bouton("En route", cadre.fermer))
	cadre.montrer("chapitre", c[1], "", L, {"grand": [470.0, 372.0], "im": _image_chapitre(c[2]), "h": 76, "ecart": 7})
	actuel = "chapitre"
	jeu.partie.retenue = true
	jeu.partie.change.emit()
