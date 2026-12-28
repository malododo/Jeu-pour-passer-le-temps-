extends Node
const Carte := preload("res://carte.gd")
## Le contenu de chaque cadre, dans l'ordre et avec les mots du jeu d'origine.
const P := preload("res://pieces.gd")
const Raisons := preload("res://raisons.gd")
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
		sup = -1
		if retour_auto:        # la ville est choisie : on revient au choix de la rue
			retour_auto = false
			depart_auto.call_deferred()
		if jeu.outils.outil != "": jeu.outils.lacher()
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
	if actuel != "" and not actuel in ["evenement", "absence", "bilan_an", "niveau", "film"]: call(actuel)

## --- petits cadres ---
const OUTILS := [["rail", "Voie", "t_voie", 2], ["station", "Gare", "g_h2riviera", 2], ["depot", "Dépôt", "d_rail", 1], ["road", "Route", "t_route", 1], ["port", "Port", "t_port", 9], ["metro", "Métro", "t_metro", 13], ["stop", "Arrêt", "t_arret", 1], ["demolish", "Démolir", "t_demolir", 1]]
func construire() -> void:
	var L := []
	for q in OUTILS:
		var f: bool = int(jeu.partie.g.niveau) < q[3]
		L.append(P.tuile(P.vignette(q[2]), q[1], "Niveau %d" % q[3] if f else "", outil_pris.bind(q[0], q[3]), f))
	cadre.montrer("construire", "Construire", "", [P.grille(3, L)])

func outil_pris(k: String, niv: int) -> void:
	if int(jeu.partie.g.niveau) < niv:
		jeu.dire("Débloqué au niveau %d : %s" % [niv, jeu.partie.NIVEAUX[niv - 1][3]], "mal")
		return
	if k in ["stop", "link", "demolish", "rail", "station", "metro", "port", "depot", "road"]: jeu.outils.prendre(k)
	else: jeu.dire("Pas encore refait dans cette version", "mal")

## --- lignes, arrets et vehicules ---
var ligne := {}
var arret := {}
var vehicule := {}
var vue_l := "b"
var sup := -1
func rafraichir() -> void: _refaire()

func _coul(v: float) -> String: return "po" if v > 0.5 else "ne" if v < -0.5 else ""
func _pastille(l: Dictionary) -> PanelContainer:
	var p := PanelContainer.new()
	p.add_theme_stylebox_override("panel", P.boite(Color(l.couleur), 7, P.C, 2))
	p.custom_minimum_size = Vector2(24, 24)
	p.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	var n: String = l.nom.get_slice(" ", 1) if l.nom.begins_with("Ligne ") else l.nom.left(1)
	var t := P.texte(n, 13, 2, Color.WHITE)
	t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	p.add_child(t)
	p.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return p

func _bouts(l: Dictionary) -> String:
	var a: String = jeu.li.arret(l.arrets[0]).get("nom", "?")
	var b: String = jeu.li.arret(l.arrets[-1]).get("nom", "?")
	var va := a.get_slice(" · ", 0); var vb := b.get_slice(" · ", 0)
	return "%s, %s" % [va, vb] if va != vb else "%s : %s, %s" % [va, P.court(a), P.court(b)]

func lignes() -> void:
	var g: Dictionary = jeu.partie.g
	var L := []
	for l in g.lignes:
		var n: int = jeu.li.vehicules_de(l.id).size()
		var t: Array = jeu.li.TYPES[jeu.li.genre(l)]
		var m := P.texte(_signe(l.gain), 12.5, 1, {"po": Color("2c7345"), "ne": P.R}.get(_coul(l.gain), P.T))
		var b := P.nu(func(): ligne = l; ouvrir("fiche_ligne"), P.boite(Color(1, 1, 1, 0), 9), P.boite(Color("efe6cf"), 9))
		b.custom_minimum_size.y = 44
		var r := P.rangee([_pastille(l), P.large(P.colonne([P.texte(_bouts(l) if l.nom.begins_with("Ligne ") else l.nom, 13, 1, P.T, true), P.texte({"rail": "Train, %d gares%s", "metro": "Métro, %d stations%s", "eau": "Bateau, %d ports%s", "route": "Bus, %d arrêts%s"}[l.get("mode", "route")] % [l.arrets.size(), "" if n else ", sans véhicule"], 12, 0, P.S)], 1)), m], 9)
		for c in r.get_children(): c.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		L.append(P.garnir(b, r))
	if L.is_empty(): L.append(P.note("Le plus simple : « Express ». Touche deux villes, le jeu fait le reste."))
	L.append(P.ligne())
	# les deux facons de creer une ligne sont ici, et nulle part ailleurs
	L.append(P.rangee([P.bouton("Express", outil_pris.bind("link", 1)), P.bouton("Arrêt par arrêt", jeu.outils.prendre.bind("ligne"), 2)]))
	L.append(P.bouton("Qui veut aller où ?", func(): jeu.voir(jeu.cible.x, jeu.cible.z, maxf(6500.0, jeu.dist)); ouvrir("deplacements"), 2))
	var n: int = g.lignes.size(); var v: int = g.vehicules.size()
	cadre.montrer("lignes", "Lignes", "%d ligne%s, %d véhicule%s" % [n, "s" if n > 1 else "", v, "s" if v > 1 else ""] if n else "Aucune pour l’instant", L)

func fiche_ligne() -> void:
	var li: Node3D = jeu.li
	var g: Dictionary = jeu.partie.g
	if not ligne in g.lignes:
		ouvrir("lignes")
		return
	var l := ligne
	var vs: Array = li.vehicules_de(l.id)
	var r: Dictionary = li.rythme(l)
	var fer: bool = l.get("mode", "route") == "rail"
	li.habitants()
	if vue_l == "c": vue_l = "b"
	var L := [P.choix([["b", "Bilan"], ["a", "Arrêts"], ["h", "Horaires"], ["v", "Flotte"]], vue_l, func(k): vue_l = k; fiche_ligne(), true)]
	var o := {"devant": _pastille(l)}
	match vue_l:
		"b":
			var q := 0.0; var cap := 0.0
			for v in vs:
				q += v.q
				cap += li.cap_de(v)
			L.append(P.chiffres([[_signe(l.gain), "cette année", _coul(l.gain), func(): return Raisons.gain(l)], ["%d %%" % roundi(100 * q / cap) if cap > 0 else "—", "remplie", "", func(): return Raisons.rempli(li, vs)], [("< 1" if r.att < 1 else str(roundi(r.att))) + " min" if r.n else "—", "d’attente", "", func(): return Raisons.passage(li, l, r)]]))
			var et: Array = li.ges.etoiles(l)
			if vs.size(): L.append(P.rangee([P.pastille(et[0], "Remplie"), P.pastille(et[1], "À l’heure"), P.pastille(et[2], "Satisfaite")], 2))
			L.append(P.avis(P.texte(_conseil(l, vs, r), 12.5, 0, P.T, true)))
			if vs.size() and not fer:
				var to := 0.0
				for ca_ in li.pro.causes(l): to += ca_[1]
				L.append(P.kv([["Retard par trajet", li.pro.duree(to) if to >= 1.0 else "aucun", "ne" if to > 90.0 else "po", func(): return Raisons.retard(li, l)]]))
			if vs.is_empty(): pass
			elif jeu.partie.a(6):
				# chaque choix annonce avant ce qu'il changerait
				var regl := func(nom_: String, k_: String, C_: Array, ici_) -> void:
					L.append(P.op(nom_, P.choix(C_, ici_, func(k): jeu.li.pro.essayer(l); l[k_] = k; fiche_ligne())))
					var ph: String = jeu.li.pro.phrase(l, k_, C_, ici_)
					if ph != "": L.append(P.texte(ph, 11.5, 0, P.S, true))
				regl.call("Billet", "prix", [[0.8, "Bas"], [1.0, "Normal"], [1.25, "Élevé"]], float(l.prix))
				if jeu.partie.a(11): regl.call("Abonnements", "abo", [[false, "Non"], [true, "Oui"]], l.get("abo", false))
				if jeu.partie.a(8): regl.call("Billet réduit", "red", [[false, "Non"], [true, "Oui"]], l.get("red", false))
				if jeu.partie.a(9): regl.call("Billet d’été", "ete", [[false, "Non"], [true, "Oui"]], l.get("ete", false))
			if l.has("essai"):
				var pr: Node = jeu.li.pro
				var fini: bool = int(g.mois) >= int(l.essai.fin)
				L.append(P.avis(P.colonne([P.texte("Changement à l’essai", 13, 1), P.texte("Avant : %s par mois. Le mois passé : %s." % [_signe(l.essai.g), _signe(l.get("gm", 0.0))] if fini else "Compare dans un mois, puis garde ou reviens en arrière.", 12, 0, P.T, true), P.rangee([P.bouton("Revenir", func(): pr.revenir(l); fiche_ligne(), 2), P.bouton("Garder", func(): l.erase("essai"); fiche_ligne())])], 5)))
			o.im = _im(vs[0]) if vs.size() else P.vignette({"rail": "v_v230", "metro": "t_metro", "eau": "b_vap1"}.get(l.get("mode", "route"), "b_omni"))
			o.h = 44
		"a":
			for i in l.arrets.size():
				var a: Dictionary = li.arret(l.arrets[i])
				if a.is_empty(): continue
				var d := Control.new()
				d.custom_minimum_size = Vector2(14, 30)
				d.draw.connect(func():
					d.draw_line(Vector2(7, 15 if i == 0 else -5), Vector2(7, 15 if i == l.arrets.size() - 1 else 38), Color(l.couleur), 4)
					d.draw_circle(Vector2(7, 15), 5.4, P.T, true, -1, true)
					d.draw_circle(Vector2(7, 15), 3.6, P.C, true, -1, true))
				var b := P.nu(func(): jeu.voir(a.x, a.z, minf(jeu.dist, 420.0)), P.boite(Color(1, 1, 1, 0), 9), P.boite(Color("efe6cf"), 9))
				b.custom_minimum_size.y = 34
				var h := P.rangee([d, P.large(P.texte(P.court(a.nom), 12.5, 0, P.T, true)), P.texte("%d attendent" % int(a.pax), 12, 0, P.S)], 9)
				for c in h.get_children(): c.size_flags_vertical = Control.SIZE_SHRINK_CENTER
				L.append(P.garnir(b, h))
			L.append(P.ligne())
			if not fer: L.append(P.op("Parcours", P.choix([[false, "Aller-retour"], [true, "Boucle"]], l.boucle, func(k): li.pro.essayer(l); l.boucle = k; li._tracer(l); li.ver += 1; fiche_ligne())))
			L.append(P.bouton("Modifier les arrêts", func():
				jeu.outils.prendre("ligne")
				jeu.outils.modifie = l
				jeu.outils.choix = l.arrets.duplicate()
				rafraichir(), 2))
			o.ecart = 3
		"h":
			var pr2: Node = jeu.li.pro
			L.append(P.texte("Minutes entre deux départs", 12.5, 0, P.S))
			L.append(P.rangee([P.large(P.choix([[0, "Auto"], [1, "1"], [2, "2"], [4, "4"], [8, "8"]], int(l.get("cad", 0)), func(k): pr2.essayer(l); l.cad = k; fiche_ligne(), true))]))
			L.append(P.op("La nuit", P.choix([[false, "Roule"], [true, "Se repose"]], l.get("nuit", false), func(k): pr2.essayer(l); l.nuit = k; fiche_ligne())))
			if vs.size() >= 2 and jeu.partie.a(6): L.append(P.op("Heures creuses", P.choix([[0, "Plein"], [1, "Normal"], [2, "Réduit"]], li_creux(l), func(k): pr2.essayer(l); l.creux = k; fiche_ligne())))
			var fa: int = ceili(r.att * maxi(1, r.n) / float(l.cad)) if int(l.get("cad", 0)) > 0 else 0
			if fa > int(r.n): L.append(P.texte("Il faut %d véhicules pour tenir ce rythme, tu en as %d." % [fa, r.n], 12.5, 0, P.S, true))
			L.append(P.ligne())
			# le tableau des departs, comme en gare
			for b in ([0] if l.boucle else [0, l.arrets.size() - 1]):
				var a: Dictionary = li.arret(l.arrets[b]) if l.arrets.size() > 1 else {}
				if a.is_empty(): continue
				var D: Array = li.departs_de(l, b)
				L.append(P.titre("Au départ de " + P.court(a.nom)))
				var K := []
				for q in D.slice(0, 3): K.append([q[1].nom, "à l’instant" if q[0] < 2.0 else "dans " + pr2.duree(q[0])])
				if K.is_empty(): K.append(["Prochain départ", "au retour" if vs.size() else "aucun"])
				L.append(P.kv(K))
			# combien de temps d'un arret au suivant
			if vs.size() and l.arrets.size() > 1:
				L.append(P.titre("Temps de trajet"))
				var K2 := []; var s2 := 0.0; var le := 0.0
				for i in range(1, l.arrets.size()):
					var a: Dictionary = li.arret(l.arrets[i - 1]); var c: Dictionary = li.arret(l.arrets[i])
					if a.size() and c.size(): le += Vector2(a.x - c.x, a.z - c.z).length()
				for i in l.arrets.size():
					var a: Dictionary = li.arret(l.arrets[i])
					if a.is_empty(): continue
					if i:
						var z: Dictionary = li.arret(l.arrets[i - 1])
						if z.size(): s2 += Vector2(a.x - z.x, a.z - z.z).length() / maxf(1.0, le) * r.aller * 60.0
					K2.append([P.court(a.nom), "départ" if i == 0 else pr2.duree(s2)])
				L.append(P.kv(K2))
		"v":
			for v in vs: L.append(_rang_vehicule(v))
			if vs.is_empty(): L.append(P.note("Aucun véhicule sur cette ligne."))
			L.append(P.bouton("Acheter un véhicule", func(): boutique_l = l; ouvrir("boutique")))
			L.append(P.ligne())
			if vs.size():
				L.append(P.op("Chef de ligne", P.choix([[false, "Non"], [true, "Oui"]], l.get("chef", false), func(k):
					l.chef = k
					jeu.dire("Le chef s’occupe de tout" if k else "Tu reprends la ligne en main", "bon")
					fiche_ligne())))
				if l.get("chef", false): L.append(P.note("Il ajoute, retire et remplace les véhicules, un par mois au plus, sans vider la caisse."))
				L.append(P.ligne())
			if fer and jeu.partie.an() >= li.rail.ELEC_AN:
				var N: Array = li.rail.voies_de(l).filter(func(q): return not q.elec)
				var px := 0.0
				for q in N: px += li.rail.prix_elec(q)
				if N.size(): L.append(P.bouton("Électrifier la ligne, " + P.eur(px), func():
					for q in N: li.rail.electrifier(q)
					jeu.dire(l.nom + " est électrifiée", "bon")
					fiche_ligne(), 2, g.argent < px))
			L.append(P.titre("Couleur"))
			L.append(P.palette(li.COULEURS + li.mai.d().teintes, l.couleur, func(k): l.couleur = k; li._tracer(l); fiche_ligne(), 24.0))
			if sup == int(l.id):
				L.append(P.note("Supprimer cette ligne ? Ses véhicules seront vendus."))
				L.append(P.rangee([P.bouton("Garder", func(): sup = -1; fiche_ligne(), 2), P.bouton("Supprimer", func(): sup = -1; li.supprimer_ligne(l); ouvrir("lignes"))]))
			else: L.append(P.bouton("Supprimer la ligne", func(): sup = int(l.id); fiche_ligne(), 2))
	var ed := P.nu(func(): demander_texte("Nom de la ligne", l.nom, func(t): l.nom = t; ouvrir("fiche_ligne")), P.boite(Color(1, 1, 1, 0), 9), P.boite(Color(1, 1, 1, 0.12), 9))
	ed.custom_minimum_size = Vector2(34, 44)
	P.garnir(ed, P.icone(P.CRAYON, 14))
	o.boutons = [ed]
	cadre.montrer("ligne%d%s" % [l.id, vue_l], l.nom, _bouts(l), L, o)

## une phrase, la plus utile du moment
func _conseil(l: Dictionary, vs: Array, r: Dictionary) -> String:
	var li: Node3D = jeu.li; var hb := 0.0; var A := 0.0; var att := 0.0
	for i in l.arrets:
		var m: Dictionary = li.mob.get(int(i), {})
		if m.is_empty(): continue
		hb += m.pop; A += m.A
		att += li.arret(i).pax
	A /= maxf(1, l.arrets.size())
	if vs.is_empty(): return "Achète un premier véhicule dans « Flotte » : il partira tout seul."
	if att > 60 * maxi(1, vs.size()): return "%s voyageurs attendent : ajoute un véhicule." % P.nb(att)
	if hb < 300: return "Rapproche les arrêts des quartiers habités : %s habitants à pied seulement." % P.nb(hb)
	if A < 0.3: return "Relie un centre-ville ou une autre ville : la ligne ne mène nulle part d’intéressant."
	if r.att > 45: return "Trop peu de passages : ajoute des véhicules pour attirer plus de monde."
	return "La ligne tourne bien."

func _etat(v: Dictionary) -> String:
	var w: Dictionary = jeu.li.vif.get(v.id, {})
	if w.get("panne", 0.0) > 0.0: return "En panne"
	if w.get("etat", "") == "attend": return w.get("msg", "Attend")
	if w.get("etat", "") == "bloque": return w.get("msg", "Bloqué")
	if w.get("etat", "") == "route": return "Vers " + P.court(String(jeu.li.arret(w.vers).get("nom", "?")))
	return "À l’arrêt"

func _im(v: Dictionary) -> Texture2D: return P.vignette(("v_" if v.has("cons") else "b_") + String(v.v))
func _rang_vehicule(v: Dictionary) -> Control:
	return P.rang(_im(v), v.nom, _etat(v), _signe(v.gain), func(): vehicule = v; ouvrir("fiche_vehicule"), 34)

func vehicules() -> void:
	var g: Dictionary = jeu.partie.g
	var L := []
	for v in g.vehicules: L.append(_rang_vehicule(v))
	if L.is_empty(): L.append(P.note("Choisis ton premier véhicule : il partira tout seul sur sa ligne." if g.lignes.size() else "Crée d’abord une ligne dans « Lignes » : l’express vient avec son véhicule."))
	if g.vehicules.is_empty() and g.lignes.size(): L.append(P.bouton("Acheter un véhicule", func(): boutique_l = g.lignes[0]; ouvrir("boutique")))
	var n: int = g.vehicules.size()
	cadre.montrer("vehicules", "Véhicules", "%d en service" % n if n else "Aucun pour l’instant", L)

func fiche_vehicule() -> void:
	var v := vehicule
	if not v in jeu.partie.g.vehicules:
		ouvrir("vehicules")
		return
	var f: Dictionary = jeu.li.fiches[v.v]
	var w: Dictionary = jeu.li.vif.get(v.id, {})
	var age: int = jeu.partie.an() - int(v.an)
	var us := clampf(age / float(jeu.li.vie.duree(v)), 0, 1)
	var chg := []
	for c in v.get("fret", {}): chg.append(["Transporte", "%d t, %s" % [int(v.fret[c].q), jeu.li.sim.cargo[c].n]])
	var L := [P.kv(chg + [["Modèle", f.n + ("" if not v.has("cons") or v.cons.size() < 2 else ", " + _caisses(v.cons) if jeu.li.rail.entier(v.cons[0]) else " et %d voitures" % (v.cons.size() - 1))], ["À bord", "%d sur %d" % [int(v.q), int(jeu.li.cap_de(v))]], ["Vitesse", "%d km/h" % roundi(w.get("sp", 0.0) * 3.6)], ["Cette année", _signe(v.gain), _coul(v.gain)], ["Âge", "%d an%s sur %d" % [age, "s" if age > 1 else "", jeu.li.vie.duree(v)], "ne" if us > 0.9 else "", func(): return Raisons.usure(jeu.li, v)]]), P.jauge("Usure", us, P.VE if us < 0.6 else P.JA if us < 0.9 else P.R)]
	L.append(P.rangee([P.bouton("Lâcher" if jeu.outils.suivi == int(v.id) else "Suivre", func():
		jeu.outils.suivi = -1 if jeu.outils.suivi == int(v.id) else int(v.id)
		if jeu.outils.suivi >= 0: jeu.dist = minf(jeu.dist, 160.0)
		fiche_vehicule(), 3), P.bouton("Sa ligne", func(): ligne = jeu.li.ligne(v.ligne); ouvrir("fiche_ligne"), 2)]))
	if f.get("m", "") in ["", null] or v.has("cons"): L.append(P.bouton("Conduire", func(): jeu.poste.monter(v)))
	var vie: Node = jeu.li.vie
	if vie.age(v) >= vie.duree(v) - 3: L.append(P.bouton("Renouveler, " + P.eur(vie.prix_neuf(v)), func(): if vie.renouveler(v): _au_revoir("fiche_vehicule"), 1, jeu.partie.g.argent < vie.prix_neuf(v)))
	L.append(P.titre("Couleur, la première est d’origine" if f.has("liv") else "Couleur"))
	L.append(P.palette(([f.liv] if f.has("liv") else []) + jeu.partie.COULEURS + jeu.li.mai.d().teintes, v.couleur, func(k): v.couleur = k; jeu.li._cacher(v.id); fiche_vehicule(), 24.0))
	if sup == int(v.id):
		L.append(P.note("Vendre ce véhicule ?"))
		L.append(P.rangee([P.bouton("Garder", func(): sup = -1; fiche_vehicule(), 2), P.bouton("Vendre", func(): sup = -1; jeu.li.vendre(v); _au_revoir("vehicules"))]))
	else: L.append(P.bouton("Vendre", func(): sup = int(v.id); fiche_vehicule(), 2))
	cadre.montrer("vehicule%d" % v.id, v.nom, _etat(v), L, {"im": _im(v), "h": 58})

## la derniere page d'un vehicule
func _au_revoir(suite: String) -> void:
	var A: Array = jeu.partie.g.get("adieux", [])
	if A.is_empty() or A[0].has("lu"): ouvrir(suite); return
	var e: Dictionary = A[0]
	e.lu = true
	var ans: int = maxi(1, int(e.fin) - int(e.an))
	var K := [["En service", "%d an%s, depuis %d" % [ans, "s" if ans > 1 else "", int(e.an)]], ["Voyageurs", P.nb(e.vo)], ["Kilomètres", P.nb(e.km)]]
	if e.me.size() > 2: K.append(["Son plus beau trajet", "%d voyageurs vers %s" % [int(e.me[0]), P.court(e.me[2])]])
	cadre.montrer("adieu", "Adieu, " + String(e.nom), "", [P.photo(P.vignette(("v_" if e.cons else "b_") + String(e.v)), 200, 96), P.kv(K), P.bouton("Merci pour tout", func(): ouvrir(suite))])
	actuel = "adieu"

func fiche_arret() -> void:
	var a := arret
	if not a in jeu.li.tous():
		cadre.fermer()
		return
	jeu.li.habitants()
	var m: Dictionary = jeu.li.mob.get(int(a.id), {})
	var L := [P.kv([["En attente", "%s sur %s places" % [P.nb(a.pax), P.nb(jeu.li.places(a))], "ne" if a.pax > jeu.li.places(a) * 0.9 else "", func(): return Raisons.attente(jeu.li, a)], ["Habitants à pied", P.nb(m.get("pop", 0.0)), "", func(): return Raisons.a_pied(jeu.li, a)], ["Lieux utiles", "%d %%" % roundi(m.get("A", 0.0) * 100), "", func(): return Raisons.trajets(jeu.li, a)]])]
	for l in jeu.partie.g.lignes:
		if a.id in l.arrets: L.append(P.garnir(P.nu(func(): ligne = l; ouvrir("fiche_ligne"), P.boite(Color(1, 1, 1, 0), 9), P.boite(Color("efe6cf"), 9)), P.rangee([_pastille(l), P.large(P.texte(_bouts(l), 12.5, 1, P.T, true))], 9)))
	if L.size() == 1: L.append(P.note("Aucune ligne ne passe ici."))
	var dp: Array = Raisons.departs(jeu.li, a)
	if dp.size():
		var td := P.colonne([P.texte("Prochains départs", 11.5, 1, Color("ccd6cc"))], 4)
		for q in dp: td.add_child(P.rangee([_pastille(q[3]), P.large(P.texte(q[1], 12.5, 1, P.C)), P.texte(q[2], 12.5, 1, Color("ffb49a") if q[4] else P.G if q[0] < 0.1 else P.C)], 8))
		var pt := PanelContainer.new()
		pt.add_theme_stylebox_override("panel", P.boite(Color("16302a"), 10, P.N, 0, 0, [10, 7, 10, 9]))
		pt.mouse_filter = Control.MOUSE_FILTER_IGNORE
		pt.add_child(td)
		L.insert(1, pt)
	for c in a.get("fret", {}): if a.fret[c] >= 1: L.append(P.kv([[jeu.li.sim.cargo[c].n, "%d t" % int(a.fret[c])]]))
	var arg: float = jeu.partie.g.argent
	var li: Node3D = jeu.li
	var np: int = li.niveau_pour(a)
	var pe: float = a.get("perdus", 0.0)
	if li.au_sol(a):
		var i := clampi(int(a.niv), 0, 4)
		L.append(P.kv([["Taille", li.Arrets.NOMS[i]], ["Perdus par mois", P.nb(pe), "ne" if pe >= 1.0 else "po", func(): return ["Ils sont venus, mais l’arrêt était plein." if pe >= 1.0 else "Tout le monde trouve une place.", ["Places à l’arrêt", P.nb(li.places(a))], "Un arrêt plus grand ou un bus de plus les garde."]], ["Quartier", li.Arrets.HUMEUR[li.Arrets.etape(a)], "po" if li.Arrets.etape(a) else "", func(): return Raisons.quartier(li, a)]]))
		if i < 4 and jeu.partie.a(np):
			# une fiche honnete : ce que l'on gagne vraiment
			if pe < 1.0: L.append(P.note("Personne ne renonce ici : agrandir ne servirait à rien pour le moment."))
			else: L.append(P.note("Des voyageurs renoncent, faute de place. %s en garde %s. Il faut aussi assez de bus pour les emmener." % [["Un abri", "Un grand abri", "Une station", "Un pôle d’échanges"][i], P.nb(li.Arrets.PLACES[i + 1])]))
			if pe >= 1.0:
				# en combien de temps l'agrandissement se paie, avec le billet moyen d'ici
				var c: Dictionary = li.sim.cargo.pax
				var g1: float = minf(pe, li.Arrets.PLACES[i + 1] - li.places(a)) * li.tarif(false) * (c.b + c.r * 0.8) * li.sim.diff[int(jeu.partie.g.diff)].rev
				var mo := ceili(li.prix_plus(a) / maxf(0.01, g1))
				L.append(P.kv([["Gagné en plus par mois", P.eur(g1), "po"], ["Remboursé en", "%d mois" % mo if mo < 24 else "%d ans" % roundi(mo / 12.0), "po" if mo < 60 else "ne"]]))
	if li.au_sol(a) and int(a.niv) == 2 and jeu.partie.an() >= 1955:
		# garder le vieux kiosque, ou le remplacer par un abri de son temps
		L.append(P.op("Kiosque de 1900", P.choix([[true, "Le garder"], [false, "Moderniser"]], a.get("garde", "") != "", func(k): a.garde = "kiosque" if k else ""; li.arr.maj(); fiche_arret())))
		L.append(P.note("Gardé en bon état, il attire les promeneurs." if a.get("garde", "") else "Un abri moderne, sans charme particulier."))
	if int(a.niv) < li.niv_max(a) and not jeu.partie.a(np): L.append(P.note("Plus grand au niveau %d." % np))
	elif int(a.niv) < li.niv_max(a): L.append(P.bouton((li.Arrets.NOMS[int(a.niv) + 1] + ", ") if li.au_sol(a) else "Agrandir, " + P.eur(jeu.li.prix_plus(a)), func(): jeu.li.agrandir(a); jeu.dire("Arrêt agrandi" if li.au_sol(a) else "Plus grand : il attire de plus loin", "bon"); fiche_arret(), 1, arg < jeu.li.prix_plus(a)))
	else: L.append(P.note("Il est à sa plus grande taille."))
	if a.has("gare"):
		# plus de voies, ou des quais plus longs : le jeu dit pourquoi quand ce n'est pas possible
		var ga = jeu.li.rail.ga
		L.append(P.kv([["Voies à quai", str(int(a.n))], ["Longueur des quais", "%d m" % int(jeu.li.rail.lo(a))]]))
		var pv: int = ga.plus_de_voies(a); var pl: int = ga.plus_long(a)
		for q in [[pv, "Passer à %d voies" % pv, pv, int(jeu.li.rail.lo(a)), 7 if pv <= 4 else 10], [pl, "Quais de %d m" % pl, int(a.n), pl, 4 if pl <= 160 else 7 if pl <= 200 else 12]]:
			if q[0] <= 0: continue
			if not jeu.partie.a(q[4]): L.append(P.note("%s au niveau %d." % [q[1], q[4]])); continue
			var es: Dictionary = ga.essai(a, q[2], q[3])
			var ma: int = es.get("maisons", []).size()
			L.append(P.bouton(q[1] + (", " + P.eur(es.prix) if es.has("prix") else ""), func(): ga.agrandir(a, es); jeu.dire("La gare s’agrandit", "bon"); fiche_arret(), 2, not es.ok))
			if es.pourquoi: L.append(P.note(es.pourquoi))
			elif ma: L.append(P.note("%d bâtiment%s racheté%s." % [ma, "s" if ma > 1 else "", "s" if ma > 1 else ""]))
	if a.pax >= 1.0 and jeu.partie.g.lignes.any(func(l): return a.id in l.arrets and li.vehicules_de(l.id).size() > 0): L.append(P.bouton("Suivre un voyageur", func(): suivi = li.pro.voyageur(a); ouvrir("trajet"), 2))
	L.append(P.bouton("Démolir la gare" if a.has("gare") else "Enlever l’arrêt", func(): jeu.li.supprimer_arret(a); cadre.fermer(), 2))
	cadre.montrer("arret%d" % a.id, P.court(a.nom), ("%d voies" % int(a.n)) if a.has("gare") else a.nom.get_slice(" · ", 0), L, {"im": P.vignette(_image_arret(a)), "h": 50})

## --- le trajet d'un voyageur, minute par minute ---
var suivi := {}
func trajet() -> void:
	var v := suivi
	if v.is_empty(): cadre.fermer(); return
	var tot := 0.0
	for q in v.T: tot += q[1]
	var L := [P.texte("%s, %s" % [v.n, v.met], 14, 2, P.T, true), P.texte("%s, %s" % [P.court(v.a.nom), P.court(v.b.nom)], 12.5, 0, P.S, true)]
	# une seule barre, aux bouts ronds, coupee selon le temps passe
	var ba := Control.new()
	ba.custom_minimum_size = Vector2(0, 14)
	ba.draw.connect(func():
		var x := 0.0
		for i in v.T.size():
			var l: float = ba.size.x * v.T[i][1] / tot
			var s := P.boite(Color(String(v.T[i][2])), 0)
			if i == 0: s.corner_radius_top_left = 7; s.corner_radius_bottom_left = 7
			if i == v.T.size() - 1: s.corner_radius_top_right = 7; s.corner_radius_bottom_right = 7
			ba.draw_style_box(s, Rect2(x, 0, l, 14))
			x += l)
	L.append(ba)
	var K := []
	for q in v.T: K.append([q[0], "%d min" % maxi(1, roundi(q[1]))])
	L.append(P.kv(K))
	L.append(P.ligne())
	L.append(P.kv([["En tout", "%d min" % roundi(tot)]]))
	L.append(P.avis(P.texte(v.pire, 12.5, 0, P.T, true)))
	L.append(P.rangee([P.bouton("Un autre", func(): suivi = jeu.li.pro.voyageur(v.a); trajet(), 2), P.bouton("Sa ligne", func(): ligne = v.l; ouvrir("fiche_ligne"))]))
	cadre.montrer("trajet", "Suivre un voyageur", "", L)

## --- une ville ---
var ville := -1
func fiche_ville() -> void:
	var li: Node3D = jeu.li
	if ville < 0: cadre.fermer(); return
	var v: Dictionary = li.villes[ville]
	li.habitants()
	var g: Dictionary = jeu.partie.g
	var A: Array = li.tous().filter(func(a): return Vector2(a.x - v.x, a.z - v.z).length() < v.Rs * 1.4 + (260.0 if a.has("gare") else 60.0))
	var LL: Array = g.lignes.filter(func(l): return A.any(func(a): return a.id in l.arrets))
	var h := habitants_de(ville)
	var L := [P.kv([["Habitants", P.nb(h), "", func(): return Raisons.ville(li, ville, h)], ["Arrêts et gares", str(A.size())], ["Lignes", str(LL.size())]]), P.jauge("Desservis à pied", clampf(li.couv[ville], 0, 1), P.VE)]
	if A.size():
		var rp: float = li.ges.rep(ville)
		L.append(P.jauge("Réputation", rp / 100.0, P.VE if rp >= 50.0 else P.R))
		L.append(P.note("La ville t’adore." if rp >= 75.0 else "La ville est contente de toi." if rp >= 58.0 else "La ville attend mieux : moins d’attente, des arrêts assez grands." if rp >= 35.0 else "La ville se plaint. Regarde l’attente, les arrêts pleins et le prix."))
	if li.mai.a(v.nom) and li.mai.etape(v.nom) >= 0: L.append(_histoire_ville(v.nom))
	for l in LL.slice(0, 4): L.append(P.garnir(P.nu(func(): ligne = l; ouvrir("fiche_ligne"), P.boite(Color(1, 1, 1, 0), 9), P.boite(Color("efe6cf"), 9)), P.rangee([_pastille(l), P.large(P.texte(_bouts(l) if l.nom.begins_with("Ligne ") else l.nom, 12.5, 1, P.T, true))], 9)))
	L.append(P.rangee([P.bouton("Ligne ici", func():
		jeu.outils.mode = "bus"
		jeu.outils.prendre("link")
		jeu.outils.ex_a = ville
		jeu.outils.planifier(ville, ville)), P.bouton("Vers une ville", func():
		if jeu.outils.mode == "fret": jeu.outils.mode = "bus"
		jeu.outils.prendre("link")
		jeu.outils.ex_a = ville
		jeu.barre.dire("Touche une <b>autre ville</b> à relier.")
		rafraichir(), 2)]))
	# tous les lieux de la ville : toucher une image y emmene
	var vus := {}
	var M := []
	for m in li.sim.marques:
		var n := nom_lieu(m) if m[7] == v.nom else ""
		if n == "" or int(m[5]) > jeu.partie.an() or vus.has(n): continue
		vus[n] = true
		M.append(P.tuile(image_lieu(m), n, "", func(): lieu = m; jeu.voir(m[1], m[2], 160.0); ouvrir("fiche_lieu"), false, 44))
	for c in li.cab.L:
		if c.t == v.nom and li.cab.ouvert(c): L.append(P.rang(null, c.n, "à toi" if li.cab.a_moi(c) else "concession à vendre", true, func(): cable = c; jeu.voir((c.x + c.x2) * 0.5, (c.z + c.z2) * 0.5, c.L * 1.2 + 90.0); ouvrir("fiche_cable")))
	if M.size():
		L.append(P.ligne())
		L.append(P.titre("À voir (%d)" % M.size()))
		L.append(P.grille(2, M))
	cadre.montrer("ville%d" % ville, v.nom, {0: "Capitale", 1: "Grande ville", 2: "Ville", 3: "Bourg"}.get(v.rang, "Village"), L)

## --- une voie ferree ---
var voie := {}
var voie_s := 0.0          # l'endroit touche, le long de la voie
var port := 0              # portion choisie : 0 autour d'ici, 1 la moitie, 2 toute la voie
## poser une 2e ou une 3e voie, sur une portion ou partout
func _doubler(R: Node, L: Array) -> void:
	var lg: float = voie.long
	var de := 0.0; var a := lg
	if port == 0: de = voie_s - 400.0; a = voie_s + 400.0
	elif port == 1: de = 0.0 if voie_s < lg * 0.5 else lg * 0.5; a = lg * 0.5 if voie_s < lg * 0.5 else lg
	var p: Dictionary = R.plan_doubler(voie, de, a)
	L.append(P.op("Ajouter une voie", P.choix([[0, "Ici, 800 m"], [1, "La moitié"], [2, "Partout"]], port, func(k): port = k; fiche_voie())))
	if not p.get("ok", false): L.append(P.note(p.get("pourquoi", "Pas possible ici"))); return
	var t := "%s voie sur %s m, %s" % ["2e" if int(p.q.n) == 2 else "3e", P.nb(p.long), P.eur(p.prix)]
	if p.maisons.size(): L.append(P.note("%d maison%s à racheter, compris dans le prix." % [p.maisons.size(), "s" if p.maisons.size() > 1 else ""]))
	L.append(P.bouton(t, func():
		var m: Dictionary = jeu.partie.photo_avant()
		R.doubler(voie, p)
		jeu.partie.garder_memo(m)
		jeu.dire("Les trains peuvent se croiser ici", "bon")
		fiche_voie(), 1, jeu.partie.g.argent < p.prix))
func fiche_voie() -> void:
	var R: Node3D = jeu.li.rail
	if not voie in jeu.partie.g.voies: cadre.fermer(); return
	var t := int(voie.type)
	var ar: float = jeu.partie.g.argent
	var r: float = R.rayon_de(voie)
	var L := [P.kv([["Longueur", P.nb(voie.long) + " m"], ["Vitesse limite", "%d km/h" % int(R.VOIES[t][1])], ["Virage le plus serré", "ligne droite" if r > 5000.0 else P.nb(r) + " m"], ["Électrique", "oui" if voie.elec else "non"]])]
	if voie.get("dort", false): L.append(P.note("Aucun train ne passe : la voie rouille et coûte peu. La rouvrir coûtera %s, dès qu’un train y roulera." % P.eur(R.prix_reveil(voie))))
	if not voie.elec and jeu.partie.an() >= R.ELEC_AN and not jeu.partie.a(12): L.append(P.note("Voies électriques au niveau 12."))
	elif not voie.elec and jeu.partie.an() >= R.ELEC_AN: L.append(P.bouton("Électrifier, " + P.eur(R.prix_elec(voie)), func(): R.electrifier(voie); jeu.dire("Voie électrifiée", "bon"); fiche_voie(), 1, ar < R.prix_elec(voie)))
	for i in range(t + 1, R.VOIES.size()):
		if jeu.partie.an() < R.VOIES[i][3]: continue
		if i == 2 and not jeu.partie.a(18): L.append(P.note("Lignes à grande vitesse au niveau 18.")); continue
		L.append(P.bouton("%s, %s" % [R.VOIES[i][0], P.eur(R.prix_type(voie, i))], func(): R.renforcer(voie, i); jeu.dire("Voie renforcée : %d km/h" % int(R.VOIES[i][1]), "bon"); fiche_voie(), 2, ar < R.prix_type(voie, i)))
	if jeu.partie.an() < R.ELEC_AN: L.append(P.note("Les voies électriques arrivent en 1920."))
	_doubler(R, L)
	if sup == int(voie.id):
		L.append(P.note("Démolir cette voie ? Elle ne sera pas remboursée."))
		L.append(P.rangee([P.bouton("Garder", func(): sup = -1; fiche_voie(), 2), P.bouton("Démolir", func(): sup = -1; R.supprimer_voie(voie); cadre.fermer())]))
	else: L.append(P.bouton("Démolir", func(): sup = int(voie.id); fiche_voie(), 2))
	cadre.montrer("voie%d" % int(voie.id), "Voie ferrée", R.VOIES[t][0], L, {"im": P.vignette("t_voie"), "h": 60})

## --- un monument ---
var lieu := []
func nom_lieu(m: Array) -> String:
	var k: String = String(m[0]).get_slice("~", 0)
	while k != "" and not jeu.li.NOMS.has(k): k = k.left(k.rfind("_")) if "_" in k else ""
	return jeu.li.NOMS[k] if k != "" else ""
func image_lieu(m: Array) -> Texture2D:
	var k: String = "m_" + String(m[0]).get_slice("~", 0)
	while not P.a_vignette(k) and k.count("_") > 1: k = k.left(k.rfind("_"))
	return P.vignette(k)
func fiche_lieu() -> void:
	var b := {}; var bd := 1e9
	for a in jeu.li.tous():
		var d := Vector2(a.x - lieu[1], a.z - lieu[2]).length()
		if d < bd: bd = d; b = a
	cadre.montrer("lieu%d" % int(lieu[1]), nom_lieu(lieu), "Monument" + (", %d" % int(lieu[5]) if int(lieu[5]) > 1900 else ""), [P.note("À %s. Un arrêt posé tout près prendra son nom et amènera les visiteurs." % lieu[7]), P.kv([["Arrêt le plus proche", P.nb(bd) + " m" if bd < 3000.0 else "aucun", "po" if bd < 150.0 else "ne"]]), P.bouton("Poser un arrêt", jeu.outils.prendre.bind("stop"))], {"im": image_lieu(lieu), "h": 96})

## --- depots ---
var depot := {}
func fiche_depot() -> void:
	var q: Array = jeu.li.dep.D[depot.k]
	var v: Dictionary = jeu.li.villes[int(depot.ville)]
	var n: int = jeu.partie.g.lignes.filter(func(l): return (l.get("mode", "route") == "rail") == (depot.k == "rail") and l.arrets.any(func(i): var a: Dictionary = jeu.li.arret(i); return a.size() and jeu.li.ville_en(a.x, a.z, 500.0) == int(depot.ville))).size()
	cadre.montrer("depot%d" % int(depot.id), q[0], v.nom, [P.kv([["Entretien", "25 % de moins", "po"], ["Lignes concernées", str(n)]]), P.note("Toutes les lignes de %s qui passent à %s en profitent." % ["train" if depot.k == "rail" else "bus", v.nom]), P.bouton("Démolir", func():
		jeu.li.dep.enlever(depot)
		cadre.fermer()
		jeu.dire("Dépôt démoli", "bon"), 2)], {"im": P.vignette("d_" + depot.k), "h": 66})

## --- deplacements : ce que les habitants attendent ---
func deplacements() -> void:
	var D: Node = jeu.li.flu
	var V: Array = jeu.li.villes
	D.montre = true
	if D.F.is_empty(): D.demander()
	var L := []
	var no := func(f): return "%s, %s" % [V[f.a].nom, V[f.b].nom]
	var A: Array = D.avec().slice(0, 5)
	if A.size():
		L.append(P.titre("Avec toi"))
		for f in A: L.append(P.rang(null, no.call(f), P.nb(f.tot) + " par jour", "%d %%" % roundi(100.0 * f.p / maxf(1.0, f.tot)), Callable()))
		L.append(P.ligne())
	L.append(P.titre("Lignes à ouvrir" if D.F.size() else "Les habitants répondent…"))
	for f in D.sans().slice(0, 7):
		L.append(P.rangee([P.large(P.colonne([P.texte(no.call(f), 13, 1, P.T, true), P.texte(P.nb(f.tot) + " par jour" + (", vacanciers" if f.tou > f.q * 0.5 else ""), 12, 0, P.S)], 1)), _a_droite(P.bouton("Relier", func(): D.relier(f.a, f.b), 2))], 8))
	L.append(P.note("Trait plein vert : tu les transportes. Pointillés : personne ne les emmène encore. En bleu : les vacanciers."))
	if D.voiture() > 0.0: L.append(P.note("%d %% des habitants ont une voiture." % roundi(D.voiture() * 100.0)))
	cadre.montrer("deplacements", "Déplacements", "Qui veut aller où ?", L)

## --- funiculaires et telepheriques ---
var cable := {}
func fiche_cable() -> void:
	var C: Node3D = jeu.li.cab
	var c := cable
	var L := [P.kv([["Longueur", P.nb(c.L) + " m"], ["Montée", P.nb(c.h2 - c.h) + " m"], ["Recette moyenne", P.eur(c.prix * 0.011) + " par mois", "po", func(): return ["Les promeneurs paient leur trajet. La recette suit la taille de la ligne, pas tes réglages."]]])]
	if C.a_moi(c): L.append(P.note("Cette ligne t’appartient : sa recette arrive chaque mois, plus forte " + ("l’hiver." if c.id in ["auron", "valberg", "isola"] else "l’été.")))
	else:
		L.append(P.note("Le concessionnaire vend. La recette sera pour toi chaque mois."))
		L.append(P.bouton("Acheter, " + P.eur(c.prix), func(): if C.acheter(c): jeu.dire("La concession est à toi", "bon"); fiche_cable(), 1, jeu.partie.g.argent < c.prix))
	if int(c.fin) > 0: L.append(P.note("Fermeture prévue en %d." % int(c.fin)))
	cadre.montrer("cable" + c.id, c.n, C.nom_voiture(c), L)

## --- industries ---
var industrie := {}
func fiche_industrie() -> void:
	var i := industrie
	var I: Node3D = jeu.li.ind
	if i.is_empty(): cadre.fermer(); return
	var r: Dictionary = I.regle(i)
	var e: Dictionary = I.etat(i)
	var K := []
	if r.has("prod"): K.append(["Produit", jeu.li.sim.cargo[r["prod"]].n])
	if r.has("acc"): K.append(["Accepte", ", ".join(r["acc"].map(func(c): return jeu.li.sim.cargo[c].n))])
	if r.has("out"): K.append(["Fabrique", jeu.li.sim.cargo[r["out"]].n])
	if r.has("acc"): K.append(["En stock", "%d t" % int(e.stock)])
	K.append(["Ce mois-ci", "%d t" % int(e.der)])
	var servie: bool = jeu.li.tous().any(func(a): return a.servi and Vector2(a.x - i.x, a.z - i.z).length() < 270.0)
	var L := [P.kv(K), P.note("Desservie : sa production augmente avec le temps." if servie else "Pas encore desservie. Il faut une gare à moins de 270 m.")]
	if I.produit(i) != "" and not servie: L.append(P.bouton("Fret express", func():
		if int(jeu.partie.g.niveau) < 4: jeu.dire("Débloqué au niveau 4 : les marchandises", "mal"); return
		jeu.outils.mode = "fret"
		jeu.outils.prendre("link")
		jeu.outils.ex_i = i
		jeu.barre.dire("Touche maintenant le <b>client</b>.")))
	cadre.montrer("ind%d" % i.id, I.nom(i), r.n, L, {"im": P.vignette("i_" + i.type), "h": 58})

## --- boutique ---
var boutique_l := {}
var fam := "Bus"
var fam_e := "Passagers"
const FAM := [["Bus", "Bus"], ["Cars", "Cars"], ["Trams", "Trams"], ["Trolleys", "Trolleys"]]
const CARS := ["diligence", "torpedo", "saurer", "bus2", "chausson", "s45", "dcar", "inter"]
func _famille(v: Dictionary) -> String:
	var i := String(v.id)
	if v.mod in ["tram1", "tram2", "tram3", "tram11"] or i.begins_with("tram") or i in ["translohr", "pcc", "eurotram", "tfs", "balad", "tmars", "mongy"]: return "Trams"
	if i in ["vetra35", "vetra60", "er100", "cristalis"]: return "Trolleys"
	return "Cars" if i in CARS else "Bus"

var voitures := 3
var wag_c := "pax"
var fam_t := "Vapeur"
const FAM_T := [["Vapeur", "Vapeur"], ["Diesel", "Diesel"], ["Électrique", "Électrique"], ["Autorails", "Rames"], ["TGV", "TGV"]]
var taille := {}
func _famille_t(v: Dictionary) -> String:
	if v.id in jeu.li.rail.RAMES: return "TGV"
	if jeu.li.rail.entier(v.id): return "Autorails"
	if v.get("elec", false): return "Électrique"
	if String(v.get("mod", "")).begins_with("steam"): return "Vapeur"
	return "Diesel"

func _caisses(c: Array) -> String:
	var nb: int = c.count(c[0]) if jeu.li.fiches[c[0]].has("seul") else c.count(c[0]) / 2
	var n: int = c.size() / nb
	return ("%d rames de " % nb if nb > 1 else "") + ("%d caisses" % n if n > 1 else "1 caisse")
## --- composer son train, voiture par voiture ---
var compo := []
var compo_f := "loco"
func _vig_v(id: String) -> Texture2D: return P.vignette("x_v_" + id if P.a_vignette("x_v_" + id) else "v_" + id)
func _plein(l: Dictionary) -> String:
	var n: Array = jeu.li.rail.places(l)
	return "%d trains sur %d : la ligne est pleine. Ajoute des quais ou une 2e voie." % [n[0], n[1]]
func composer() -> void:
	var li: Node3D = jeu.li
	var an: int = jeu.partie.an()
	var L := []
	var f: Dictionary = li.rail.infos(compo) if compo.size() else {}
	var courant: bool = li.rail.voies_de(boutique_l).all(func(q): return q.elec)
	# le train, tel qu'il roulera : toucher une voiture l'enleve
	var T := HBoxContainer.new()
	T.add_theme_constant_override("separation", 4)
	for i in compo.size():
		var b := P.nu(func(): compo.remove_at(i); composer(), P.boite(Color("f2ecdc"), 9, P.F, 1), P.boite(Color("fbd9cc"), 9, P.R, 2))
		b.custom_minimum_size = Vector2(76, 50)
		P.garnir(b, P.photo(_vig_v(compo[i]), 70, 44, 7.0), [3, 3, 3, 3])
		T.add_child(b)
	T.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	if compo.is_empty():
		var n0 := P.note("Choisis d’abord une machine, puis ajoute des voitures.")
		n0.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		T.add_child(n0)
	var sc := ScrollContainer.new()
	sc.vertical_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_SHOW_NEVER
	sc.custom_minimum_size.y = 52
	sc.scroll_deadzone = 8
	sc.add_child(T)
	L.append(sc)
	var tete: bool = compo.size() > 0 and li.fiches[compo[0]].k == "loco"
	var place: bool = f.is_empty() or f.long <= li.rail.quai_min(boutique_l) - 6.0
	if compo.size():
		var ch := ", ".join(f.caps.keys().map(func(c): return "%d %s" % [int(f.caps[c]), "places" if c == "pax" else "t, " + String(li.sim.cargo[c].n).to_lower()]))
		L.append(P.chiffres([["%d m" % roundi(f.long), "sur %d m de quai" % int(li.rail.quai_min(boutique_l)), "" if place else "ne"], ["%d km/h" % int(f.vmax), "au plus"], [ch if ch else "aucune place", "à bord", "" if ch else "ne"]]))
		var pq := ""
		if not tete: pq = "Il faut une machine en tête."
		elif not place: pq = "Trop long pour les quais : enlève une voiture."
		elif f.caps.is_empty(): pq = "Ajoute au moins une voiture ou un wagon."
		elif f.elec and not courant: pq = "Cette machine a besoin de voies électriques."
		elif not li.rail.place_pour(boutique_l): pq = _plein(boutique_l)
		if pq: L.append(P.texte(pq, 12.5, 1, P.R, true))
		var cher: bool = f.prix > jeu.partie.g.argent
		L.append(P.rangee([P.bouton("Tout enlever", func(): compo = []; composer(), 2), P.bouton("Acheter, " + P.eur(f.prix), func():
			li.rail.acheter(boutique_l, compo.duplicate())
			jeu.dire("Ton train est en gare", "bon")
			ligne = boutique_l
			vue_l = "v"
			ouvrir("fiche_ligne"), 1, pq != "" or cher)]))
	L.append(P.ligne())
	L.append(P.choix([["loco", "Machines"], ["pax", "Voitures"], ["fret", "Wagons"]], compo_f, func(k): compo_f = k; composer(), true))
	var G := []
	for i in range(li.sim.veh.size() - 1, -1, -1):
		var v: Dictionary = li.sim.veh[i]
		# les rames toutes faites s'achetent entieres, dans la boutique
		if v.has("reg") or not _epoque(v) or li.rail.entier(v.id): continue
		if (compo_f == "loco") != (v.k == "loco"): continue
		if compo_f != "loco" and (v.get("cg", "") == "pax") != (compo_f == "pax"): continue
		if v.k == "loco":
			var nt := 18 if String(v.get("mod", "")).begins_with("tgv") else 10 if v.vmax >= 110 else 2
			if not jeu.partie.a(nt): continue
		var q := ("%d km/h" % int(v.vmax)) if v.k == "loco" else ("%d places" % int(v.get("cap", 0)) if v.get("cg", "") == "pax" else "%d t" % int(v.get("cap", 0))) if v.get("cap", 0) else "décor"
		G.append(P.tuile(_vig_v(v.id), v.n, "%s, %s" % [q, P.eur(v.p)], func():
			if v.k == "loco" and compo.size() and li.fiches[compo[0]].k == "loco": compo[0] = v.id
			elif v.k == "loco": compo.push_front(v.id)
			else: compo.append(v.id)
			composer(), false, 46.0))
	L.append(P.grille(4, G, 7))
	cadre.montrer("composer", "Composer un train", "pour " + boutique_l.nom, L, {"grand": [640.0, 374.0], "pied": P.bouton("Retour aux trains prêts", func(): ouvrir("boutique"), 2)})
	actuel = "composer"

## ce qui se fabrique cette annee ; dans le monde libre, un bouton ouvre aussi les autres epoques
var epoques := false
func _epoque(v: Dictionary) -> bool:
	if not jeu.partie.dispo(v): return false
	return epoques or int(v.y) <= jeu.partie.an() and jeu.partie.an() <= int(v.get("fin", 9999))
func boutique_train() -> void:
	var li: Node3D = jeu.li
	var an: int = jeu.partie.an()
	var wag := ""
	var T := []
	# ce que les gares de la ligne ont a transporter
	var C := ["pax"]
	for i in boutique_l.arrets: for c in li.ind.fournit(li.arret(i)): if not c in C: C.append(c)
	if not wag_c in C: wag_c = C[-1]
	for v in li.sim.veh:
		if v.has("reg") or not _epoque(v): continue
		if v.k == "wag" and v.get("cg", "") == wag_c and not String(v.id).begins_with("x") and (wag == "" or v.vmax * 1000 + v.cap >= li.fiches[wag].vmax * 1000 + li.fiches[wag].cap): wag = v.id
		if v.k == "loco" and _famille_t(v) == fam_t: T.append(v)
	T.sort_custom(func(a, b): return a.y > b.y)
	if wag == "": wag_c = "pax"; wag = "v1"
	var L := []
	var plein: bool = not li.rail.place_pour(boutique_l)
	var entieres := fam_t in ["Autorails", "TGV"]
	if C.size() > 1 and not entieres: L.append(P.op("Transport", P.choix(C.map(func(c): return [c, li.sim.cargo[c].n]), wag_c, func(k): wag_c = k; boutique_train())))
	if not entieres: L.append(P.rangee([P.large(P.texte("Compose ton train voiture par voiture", 12.5, 0, P.T, true)), _petit(P.bouton("Composer", func(): ouvrir("composer"), 2))], 10))
	if not entieres: L.append(P.op("Voitures : " + li.fiches[wag].n, P.choix([[1, "1"], [2, "2"], [3, "3"], [4, "4"], [5, "5"]], voitures, func(k): voitures = k; boutique_train())))
	var courant: bool = li.rail.voies_de(boutique_l).all(func(q): return q.elec)
	if not courant and T.any(func(v): return v.get("elec", false)): L.append(P.note(("Certains de ces trains ont" if fam_t == "Autorails" else "Ces trains ont") + " besoin de courant : électrifie d’abord la ligne, depuis sa fiche, onglet Flotte." if an >= li.rail.ELEC_AN else "Les voies électriques arrivent en 1920."))
	if plein: L.append(P.note("Les quais sont pleins : un train de plus bloquerait la ligne. Ajoute une gare ou une ligne."))
	if L.size(): L.append(P.ligne())
	var quai: float = li.rail.quai_min(boutique_l)
	for v in T:
		var cons := [v.id]
		var tl := []; var cons_i := 0
		if entieres:
			tl = li.rail.tailles(v.id, quai)
			cons_i = mini(int(taille.get(v.id, 0)), tl.size() - 1)
			cons = tl[cons_i]
		else: for i in voitures: cons.append(wag)
		var f: Dictionary = li.rail.infos(cons)
		var cher: bool = f.prix > jeu.partie.g.argent
		var b := P.bouton("Acheter", func():
			li.rail.acheter(boutique_l, cons)
			jeu.dire("%s acheté" % v.n, "bon")
			ligne = boutique_l
			vue_l = "v"
			ouvrir("fiche_ligne"), 1, cher or plein or f.elec and not courant, 30)
		var nt := 18 if String(v.get("mod", "")).begins_with("tgv") else 10 if v.vmax >= 110 else 2
		if not jeu.partie.a(nt): b = P.bouton("Niveau %d" % nt, Callable(), 2, true, 30)
		b.size_flags_horizontal = Control.SIZE_SHRINK_END
		b.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		L.append(P.rangee([P.photo(P.vignette("x_v_" + v.id if not entieres and P.a_vignette("x_v_" + v.id) else "v_" + v.id), 92, 60), P.large(P.colonne([P.texte(v.n, 14, 1, P.T, true), P.texte((("%d places" % int(f.cap) if f.cap > 0.0 else "%d t de courrier" % int(f.caps.get("march", 0))) if entieres or wag_c == "pax" else "%d t" % int(f.caps.get(wag_c, 0))) + ", %d km/h, %s" % [int(f.vmax), "%d m" % roundi(f.long) if entieres else "depuis %d" % int(v.y)], 12, 0, P.S, true), P.texte("Fabriqué de %d à %d" % [int(v.y), int(v.fin)] if v.has("fin") else "Fabriqué depuis %d" % int(v.y), 12, 0, P.S, true), P.rangee([P.menu(range(tl.size()).map(func(q): return [q, _caisses(tl[q])]), cons_i, func(q): taille[v.id] = q; boutique_train())]) if tl.size() > 1 else P.texte(_caisses(cons), 12, 0, P.S, true) if entieres else P.texte(_dire(v), 12, 0, P.S, true) if _dire(v) else null] + (_rembourse(boutique_l, float(f.prix), float(f.cap), float(f.run)) if f.cap > 0.0 else []), 1)), P.colonne([P.texte(P.eur(f.prix), 13, 2, P.R if cher else P.T), b], 3)], 12))
		L.append(P.ligne())
	if T.is_empty(): L.append(P.note("Aucun modèle de cette famille ne se fabrique en %d." % an))
	if jeu.partie.admin() and jeu.partie.g.get("tous", true): L.append(P.op("Trains de toutes les époques", P.choix([[false, "Non"], [true, "Oui"]], epoques, func(k): epoques = k; boutique_train())))
	cadre.montrer("boutique_t" + fam_t, "Acheter un train", "pour " + boutique_l.nom, L, {"grand": [620.0, 342.0], "onglets": FAM_T, "onglet": fam_t, "choisir": func(k): fam_t = k; boutique_train()})

## sous chaque modele : le temps qu'il met a payer son prix sur cette ligne ; rien tant que la ligne n'a pas de comptes
func _rembourse(l: Dictionary, prix: float, cap: float, run: float) -> Array:
	var q: Array = jeu.li.pro.remboursement(l, prix, cap, run)
	return [] if q.is_empty() else [P.texte(q[0], 12, 1, P.V if q[1] else P.R, true)]
func boutique() -> void:
	var li: Node3D = jeu.li
	var an: int = jeu.partie.an()
	if not boutique_l in jeu.partie.g.lignes:
		ouvrir("vehicules")
		return
	var mo: String = boutique_l.get("mode", "route")
	if mo == "rail":
		boutique_train()
		return
	var T := []
	for v in li.sim.rveh:
		if v.get("m", "route") != mo or v.has("reg") or not jeu.partie.dispo(v): continue
		if mo == "route" and (v.has("cg") or _famille(v) != fam) or mo == "eau" and v.has("cg") != (fam_e == "Cargos"): continue
		T.append(v)
	T.reverse()
	var L := []
	for v in T:
		var cher: bool = v.p > jeu.partie.g.argent
		var b := P.bouton("Acheter", func():
			li.acheter(boutique_l, v.id)
			jeu.dire("%s acheté" % v.n, "bon")
			ligne = boutique_l
			vue_l = "v"
			ouvrir("fiche_ligne"), 1, cher, 30)
		var nv: int = {"Trams": 5, "Cars": 8, "Trolleys": 15}.get(_famille(v), 1) if mo == "route" else 1
		if not jeu.partie.a(nv): b = P.bouton("Niveau %d" % nv, Callable(), 2, true, 30)
		b.size_flags_horizontal = Control.SIZE_SHRINK_END
		b.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		L.append(P.rangee([P.photo(P.vignette("x_b_" + v.id if P.a_vignette("x_b_" + v.id) else "b_" + v.id), 92, 60), P.large(P.colonne([P.texte(v.n, 14, 1, P.T, true), P.texte("%d places, %d km/h, depuis %d" % [int(v.cap), int(v.vmax), int(v.y)], 12, 0, P.S, true), P.texte(_dire(v), 12, 0, P.S, true) if _dire(v) else null] + _rembourse(boutique_l, float(v.p), float(v.cap), float(v.run)), 1)), P.colonne([P.texte(P.eur(v.p), 13, 2, P.R if cher else P.T), b], 3)], 12))
		L.append(P.ligne())
	if L.is_empty(): L.append(P.note("Aucun modèle de cette famille en %d. Ils arriveront avec les années." % an))
	if mo != "route":
		var o := {"grand": [620.0, 342.0]}
		if mo == "eau": o.merge({"onglets": [["Passagers", "Passagers"], ["Cargos", "Cargos"]], "onglet": fam_e, "choisir": func(k): fam_e = k; boutique()})
		cadre.montrer("boutique" + mo + fam_e, "Acheter une rame" if mo == "metro" else "Acheter un bateau", "pour " + boutique_l.nom, L, o)
		return
	cadre.montrer("boutique" + fam, "Acheter un véhicule", "pour " + boutique_l.nom, L, {"grand": [620.0, 342.0], "onglets": FAM, "onglet": fam, "choisir": func(k): fam = k; boutique()})

## de quel cote de la gare la voie part, et de quel cote elle arrive
func _cotes_voie(u: Node, li: Node3D, L: Array) -> void:
	for i in u.choix.size():
		var g: Dictionary = li.arret(u.choix[i])
		if g.is_empty(): continue
		var t: String = ["Départ côté", "Arrivée côté"][i]
		if g.get("cul", false): L.append(P.kv([[t, li.rail.nom_cote(g, -1)]])); continue
		var c: int = int(u.cote[i])
		if u.plan.has("voie"): c = int(u.plan.voie.ca if i == 0 else u.plan.voie.cb)
		L.append(P.op(t, P.choix([[-1, li.rail.nom_cote(g, -1)], [1, li.rail.nom_cote(g, 1)]], c, func(k): u.changer_cote(i, int(k)))))
## --- poser une gare : ses voies, ses quais, son batiment, puis l'endroit ---
func _outil_gare(u: Node, li: Node3D, g: Dictionary) -> void:
	var ga = li.rail.ga; var o: Dictionary = u.gare; var L := []
	var id: String = o.mod
	if u.plan.has("g"): id = ga.modele(u.plan.g)
	elif id == "": id = "bouche" if o.sous else (ga.proposer(jeu.cible.x, jeu.cible.z, int(o.n)) + ["h2plm"])[0]
	var nom: String = "Bouche d’entrée" if id == "bouche" else ga.L[id].n
	if u.plan.size():
		if u.plan.has("items"):
			L.append(P.kv([["Prix", P.eur(u.plan.prix), "ne" if g_cher(u.plan.prix) else ""]]))
			var de := []
			for q in u.plan["items"].slice(1): de.append(String(q[0]).left(1).to_lower() + String(q[0]).substr(1))
			if u.plan.rues.size(): de.append("%d rue%s coupée%s" % [u.plan.rues.size(), "s" if u.plan.rues.size() > 1 else "", "s" if u.plan.rues.size() > 1 else ""])
			if de.size(): L.append(P.note("Avec " + P.liste(de) + "."))
		if not u.plan.ok: L.append(P.texte(u.plan.pourquoi, 12.5, 1, P.R, true))
		L.append(P.rangee([P.large(P.bouton("Tourner", func(): u.gare_t += 1; u.gare_essai(), 2)), P.large(P.bouton("Autre côté", func(): u.gare_c = -u.gare_c; u.gare_essai(), 2))]))
		L.append(P.bouton("Changer de bâtiment", choisir_gare, 2))
		cadre.montrer("o-gare2", nom, "%d voie%s, quais de %d m" % [int(o.n), "s" if int(o.n) > 1 else "", int(o.lq)], L, {"pied": P.rangee([P.large(P.bouton("Annuler", func(): u.prendre("station"), 2)), P.large(P.bouton("Construire", u.gare_batir, 1, not u.plan.ok))], 5)})
		return
	var V := [[1, "1"], [2, "2"]]
	if jeu.partie.a(7): V.append([4, "4"])
	if jeu.partie.a(10): V.append_array([[6, "6"], [8, "8"]])
	L.append(P.op("Voies", P.menu(V, int(o.n), func(k): o.n = k; outil())))
	var Q := [[120, "120"], [160, "160"]]
	if jeu.partie.a(7): Q.append([200, "200"])
	if jeu.partie.a(12): Q.append_array([[280, "280"], [400, "400"]])
	Q = Q.map(func(q): return [q[0], q[1] + " m"])
	L.append(P.op("Quais", P.menu(Q, int(o.lq), func(k): o.lq = k; outil())))
	L.append(P.op("Où", P.choix([[false, "En surface"], [true, "Sous terre"]], o.sous, func(k): o.sous = k; o.mod = ""; outil())))
	if not o.sous: L.append(P.op("Forme", P.choix([[false, "Passage"], [true, "Terminus"]], o.get("cul", false), func(k): o.cul = k; outil())))
	L.append(P.bouton("Choisir le bâtiment", choisir_gare, 2))
	cadre.montrer("o-gare", "Gare", "Automatique, selon la ville" if o.mod == "" else nom, L, {"im": P.vignette("t_metro" if id == "bouche" else "g_" + id if P.a_vignette("g_" + id) else "g_h2riviera"), "h": 56, "pied": P.bouton("Terminer", cadre.fermer, 2)})
var famille_g := ""
func choisir_gare() -> void:
	var ga = jeu.li.rail.ga; var u: Node = jeu.outils
	var p: Vector3 = u.gare_p if u.gare_p != Vector3.INF else jeu.cible
	var L := []
	var G := []
	if famille_g == "":
		G.append(P.tuile(P.vignette("t_hall") if P.a_vignette("t_hall") else P.vignette("g_h2riviera"), "Automatique", "Selon la ville et l’année", func(): u.gare.mod = ""; _gare_choisie(), false, 62.0, u.gare.mod == ""))
		if u.gare.sous: G.append(P.tuile(P.vignette("t_metro"), "Bouche d’entrée", "Un simple escalier", func(): u.gare.mod = "bouche"; _gare_choisie(), false, 62.0, u.gare.mod == "bouche"))
	for id in ga.proposer(p.x, p.z, int(u.gare.n), famille_g):
		var f: Dictionary = ga.L[id]
		G.append(P.tuile(P.vignette("g_" + id if P.a_vignette("g_" + id) else "g_h2riviera"), f.n, "Style de %d" % int(f.y0), func(): u.gare.mod = id; _gare_choisie(), false, 62.0, u.gare.mod == id))
	L.append(P.grille(4, G, 7))
	cadre.montrer("choix-gare" + famille_g, "Choisir le bâtiment", "%d modèles en %d" % [G.size() - (1 if famille_g == "" else 0), jeu.partie.an()], L, {"grand": [640.0, 374.0], "onglets": [["", "Toutes"], ["pet", "Petites"], ["gra", "Grandes"], ["mod", "Modernes"]], "onglet": famille_g, "choisir": func(k): famille_g = k; choisir_gare(), "pied": P.bouton("Retour", func(): _gare_choisie(), 2)})
func _gare_choisie() -> void:
	jeu.outils.gare_essai()
	outil()

## l'image de la liaison express : le vehicule choisi, sinon un vehicule d'aujourd'hui
func _im_express(p: Dictionary, mode: String) -> String:
	if p.get("cons", []).size() and P.a_vignette("v_" + p.cons[0]): return "v_" + p.cons[0]
	if p.has("v") and P.a_vignette("b_" + p.v): return "b_" + p.v
	var an: int = jeu.partie.an(); var b := ""; var bd := -1
	var li: Node3D = jeu.li
	# le meme train que celui qui sera achete
	var c: Array = li.rail.rame_tgv() if mode == "tgv" else li.rail.meilleur_train() if mode == "rail" else []
	if c.size() and P.a_vignette("v_" + c[0]): return "v_" + c[0]
	for k in li.fiches:
		var f: Dictionary = li.fiches[k]
		var pre := "b_" if mode == "bus" else "v_"
		if f.has("cg") or int(f.y) > an or int(f.y) <= bd or not P.a_vignette(pre + k): continue
		if (f.has("k") or f.has("m") or not str(f.get("mod", "")).begins_with("bus")) if mode == "bus" else f.get("k", "") != "loco" or (mode == "tgv") != ("tgv" in k): continue
		b = pre + k; bd = int(f.y)
	return b if b else "b_omni"
## --- le cadre de l'outil en main ---
func g_cher(v: float) -> bool: return v > jeu.partie.g.argent
func admin() -> void: jeu.admin.panneau()
func outil() -> void:
	var u: Node = jeu.outils
	var li: Node3D = jeu.li
	var g: Dictionary = jeu.partie.g
	match u.outil:
		"stop":
			cadre.montrer("o-stop", "Arrêt", "", [P.kv([["Prix", P.eur(li.PRIX_ARRET), "ne" if g.argent < li.PRIX_ARRET else ""], ["Arrêts posés", str(g.arrets.size())]]), _legende(), P.bouton("Aide-moi", func(): jeu.des.aider()), P.bouton("Terminer", cadre.fermer, 2)], {"im": P.vignette("l_arret"), "h": 60})
		"metro":
			var L := [P.kv([["Prix d’une station", P.eur(li.PRIX_M.metro), "ne" if g_cher(li.PRIX_M.metro) else ""]]), P.note("Une station attire les habitants jusqu’à 480 m à pied. Pose au moins deux stations, puis crée la ligne.")]
			var t: int = li.ville_en(jeu.cible.x, jeu.cible.z, 900.0)
			if u.plan.has("prix"):
				L = [P.kv([["Stations", str(u.plan.S.size())], ["Rame", li.fiches[u.plan.v].n if u.plan.has("v") else ""], ["Prix", P.eur(u.plan.prix), "ne" if g_cher(u.plan.prix) else ""]])]
				if not u.plan.ok: L.append(P.texte(u.plan.pourquoi, 12.5, 1, P.R, true))
				L.append(P.rangee([P.bouton("Annuler", func(): u.plan = {}; outil(), 2), P.bouton("Tout construire", func():
					ligne = li.construire_metro(u.plan)
					u.lacher()
					ouvrir("fiche_ligne")
					jeu.dire(ligne.nom + " est ouverte", "bon"), 1, not u.plan.ok)]))
			else:
				if t >= 0: L.append(P.bouton("Ligne entière à " + li.villes[t].nom, func(): u.plan = li.plan_metro(t); outil()))
				L.append(P.bouton("Terminer", cadre.fermer, 2))
			cadre.montrer("o-metro", "Métro", "", L, {"im": P.vignette("t_metro"), "h": 60})
		"port": cadre.montrer("o-port", "Port", "", [P.kv([["Prix", P.eur(li.PRIX_M.eau), "ne" if g_cher(li.PRIX_M.eau) else ""]]), P.note("Un port relie les villes au bord de l’eau et dessert les industries à moins de 420 m."), P.bouton("Terminer", cadre.fermer, 2)], {"im": P.vignette("t_port"), "h": 60})
		"station":
			_outil_gare(u, li, g)
		"rail":
			var L := []
			if u.calcul: L.append(P.note("Calcul du tracé…"))
			elif u.plan.has("voie"):
				_cotes_voie(u, li, L)
				for q in u.plan.items: L.append(P.kv([[q[0], P.eur(q[1])]]))
				L.append(P.kv([["Ponts", "%d m" % int(u.plan.voie.pont)], ["Tunnels", "%d m" % int(u.plan.voie.tunnel)]]))
				if not u.plan.ok: L.append(P.texte(u.plan.pourquoi, 12.5, 1, P.R, true))
				if u.passe.size(): L.append(P.bouton("Oublier mes points", func(): u.passe = []; u.retracer(), 2))
				L.append(P.rangee([P.bouton("Annuler", func(): u.prendre("rail"), 2), P.bouton("Construire", u.confirmer, 1, not u.plan.ok)]))
			else:
				if u.plan.size(): L.append(P.texte(u.plan.pourquoi, 12.5, 1, P.R, true))
				_cotes_voie(u, li, L)
				if u.passe.size(): L.append(P.bouton("Oublier mes points", func(): u.passe = []; u.retracer(), 2))
				if u.choix.size() < 2: L.append(P.note("Chaque gare a une flèche de chaque côté : touche celle d’où part la voie, puis celle où elle arrive."))
				if jeu.partie.g.gares.size() < 2: L.append(P.note("Il faut d’abord deux gares."))
				L.append(P.bouton("Terminer", cadre.fermer, 2))
			cadre.montrer("o-rail" + ("2" if u.plan.has("voie") else ""), "Voie ferrée", "Départ : " + li.arret(u.choix[0]).nom if u.choix.size() else "", L, {"im": P.vignette("t_voie"), "h": 60})
		"road":
			var L := []
			if u.calcul: L.append(P.note("Calcul du tracé…"))
			elif u.plan.size():
				var p: Dictionary = u.plan
				if p.long > 0: L.append(P.kv([["Longueur", P.nb(p.long) + " m"]] + ([["Dont pont", P.nb(p.pont) + " m"]] if p.pont > 0 else []) + ([["Prix", P.eur(p.prix), "ne" if g_cher(p.prix) else ""]] if p.prix > 0 else [])))
				if not p.ok: L.append(P.texte(p.pourquoi, 12.5, 1, P.R, true))
				L.append(P.rangee([P.bouton("Annuler", func(): u.prendre("road"), 2), P.bouton("Construire", func():
					li.rou.construire(p)
					jeu.sons.jouer("build")
					jeu.dire("Route ouverte", "bon")
					u.prendre("road"), 1, not p.ok)]))
			else:
				L.append(P.kv([["Prix", "60 € le mètre"]]))
				L.append(P.note("La route se colle aux rues proches et contourne les maisons."))
				L.append(P.bouton("Terminer", cadre.fermer, 2))
			cadre.montrer("o-route" + ("2" if u.plan.size() else ""), "Route", "Départ choisi" if u.route_a.size() else "", L, {"im": P.vignette("t_route"), "h": 60})
		"depot":
			var K := [["bus", "Bus"]] + ([["rail", "Trains"]] if int(g.niveau) >= 2 else [])
			var q: Array = li.dep.D[u.depot_k]
			cadre.montrer("o-depot", "Dépôt", "", [P.op("Pour les", P.choix(K, u.depot_k, func(k): u.depot_k = k; outil())), P.kv([["Prix", P.eur(q[1]), "ne" if g_cher(q[1]) else ""], ["Dépôts posés", str(li.dep.liste().size())]]), P.note("Les lignes qui desservent la ville coûtent 25 % de moins à entretenir."), P.bouton("Terminer", cadre.fermer, 2)], {"im": P.vignette("d_" + u.depot_k), "h": 60})
		"demolish": cadre.montrer("o-dem", "Démolir", "", [P.note("Touche l’arrêt, le dépôt ou la route que tu veux enlever."), P.bouton("Terminer", cadre.fermer, 2)], {"im": P.vignette("t_demolir"), "h": 70})
		"ligne":
			var L := []
			var co: String = u.modifie.couleur if u.modifie.size() else li.COULEURS[g.lignes.size() % li.COULEURS.size()]
			for i in u.choix.size():
				var a: Dictionary = li.arret(u.choix[i])
				var b := P.bouton("Retirer", func(): u.choix.erase(a.id); outil(), 2, false, 28)
				b.size_flags_horizontal = Control.SIZE_SHRINK_END
				L.append(P.rangee([_pastille({"couleur": co, "nom": "Ligne %d" % (i + 1)}), P.large(P.texte(P.court(String(a.nom)), 12.5, 0, P.T, true)), b], 9))
			if L.is_empty(): L.append(P.note("Touche une rue : l’arrêt se pose tout seul, %s. Touche un arrêt ou une gare déjà posés pour les ajouter." % P.eur(li.PRIX_ARRET)))
			L.append(P.rangee([P.bouton("Annuler", cadre.fermer, 2), P.bouton("Valider", u.valider_ligne, 1, u.choix.size() < 2)]))
			cadre.montrer("o-ligne", u.modifie.nom if u.modifie.size() else "Nouvelle ligne", "Touche les arrêts dans l’ordre", L)
		"link":
			var L := []
			if u.plan.size():
				var p: Dictionary = u.plan
				if p.has("items"):
					for q in p["items"]: L.append(P.kv([[q[0], P.eur(q[1])]]))
					if p["items"].size(): L.append(P.kv([["Total", P.eur(p.prix), "ne" if p.prix > g.argent else ""]]))
				if p.get("lgv", false) and (p.has("voie") or p.has("resume")):
					var vo_: Dictionary = p.voie if p.has("voie") else p.resume
					# ce que la grande vitesse change
					var dk: float = (p.lieux[0] - p.lieux[1]).length()
					L.push_front(P.kv([["En ligne droite", "300 km/h"], ["Viaducs", P.nb(vo_.pont) + " m"], ["Virage le plus serré", "%d km/h" % (roundi(minf(300.0, jeu.li.rail.DEVERS[2] * sqrt(vo_.rayon)) / 10.0) * 10)], ["Trajet en train normal", jeu.li.pro.duree(dk * 1.25 / (120.0 / 3.6 * 0.6))], ["Trajet en TGV", jeu.li.pro.duree(vo_.long / (300.0 / 3.6 * 0.6)), "po"]]))
				if p.has("S"):
					L.append(P.kv([["Arrêts", "%d, dont %d nouveaux" % [p.S.size(), p.neufs]], ["Véhicule", li.fiches[p.v].n], ["Prix", P.eur(p.cout), "ne" if p.cout > g.argent else ""]]))
					# la prevision, dite avec sa marge
					var pr: Dictionary = li.ges.prevoir(p)
					if pr.size():
						var net: float = roundf(pr.net / 1000.0) * 1000.0
						L.append(P.kv([["Gain prévu par an", P.eur(net), "po" if net > 0.0 else "ne", func(): return [["Billets", P.eur(pr.rec), "po"], ["Salaires, énergie, arrêts", "− " + P.eur(pr.cout), "ne"], "Une estimation, à un quart près. Elle suit les vraies rues, les rivaux et ta réputation."]], ["Remboursé en", "jamais" if net <= 0.0 else "moins d’un an" if p.cout / net < 1.0 else "%d ans environ" % ceili(p.cout / net), "ne" if net <= 0.0 else ""]]))
				if p.has("base"):
					# combien de voies cote a cote : le prix suit tout de suite
					L.push_front(P.op("Voies", P.choix([[1, "Une seule"], [2, "Deux sens"]] if p.get("lgv", false) else [[1, "1"], [2, "2"], [3, "3"]], int(p.nv), func(k): u.plan = li.rail.chiffrer(p, k).duplicate(); outil())))
					if not p.get("lgv", false) and int(p.conseil) > int(p.nv): L.insert(1, P.note("Des trains passent déjà ici : %d voies conseillées." % int(p.conseil)))
					if p.note != "": L.append(P.note(p.note))
				if not p.ok: L.append(P.texte(p.pourquoi, 12.5, 1, P.R, true))
				cadre.montrer("o-link2", "Liaison express", ", ".join(p.noms) if p.has("noms") else li.villes[u.ex_a].nom if p.get("a", 0) == p.get("b", 1) else "%s, %s" % [li.villes[p.get("a", u.ex_a)].nom, li.villes[p.get("b", u.ex_a)].nom], L, {"pied": P.rangee([P.large(P.bouton("Annuler", func(): u.prendre("link"), 2)), P.large(P.bouton("Tout construire", u.confirmer, 1, not p.ok))], 5), "im": P.vignette(_im_express(p, u.mode)), "h": 66})
			else:
				if u.calcul: L.append(P.note("Calcul du tracé…"))
				if int(g.niveau) >= 2: L.append(P.choix([["bus", "Bus"], ["rail", "Train"]] + ([["fret", "Fret"]] if int(g.niveau) >= 4 else []) + ([["tgv", "TGV"]] if int(g.niveau) >= 18 and jeu.partie.an() >= 1976 else []), u.mode, func(k): u.mode = k; u.prendre("link"), true))
				L.append(P.note("Touche deux villes. Le jeu pose tout et achète le premier véhicule." if u.mode == "bus" else "Touche deux villes ou deux gares. Le jeu reprend tes voies quand il peut." if u.mode == "rail" else "Le TGV a toujours sa propre ligne." if u.mode == "tgv" else "Le jeu pose tout et achète le premier véhicule."))
				if u.ex_a >= 0 and u.mode == "bus": L.append(P.bouton("Ligne dans " + li.villes[u.ex_a].nom, func(): u.planifier(u.ex_a, u.ex_a)))
				L.append(P.bouton("Annuler", cadre.fermer, 2))
				cadre.montrer("o-link", "Liaison express", "Départ : " + (P.court(String(u.ex_g.nom)) if u.ex_g.size() else li.villes[u.ex_a].nom) if u.ex_a >= 0 else "", L, {"im": P.vignette(_im_express({}, u.mode)), "h": 66})
		_: cadre.fermer()

func _image_chapitre(k: String) -> Texture2D:
	return load("res://images/fond.jpg") if k == "fond" else P.vignette(k)

const CARNETS := [["v_pacific", "Gazette"], ["b_omni", "Voyageurs"], ["v_crampton", "Carnet"], ["m_negresco", "Cartes"], ["t_voie", "Plan"], ["m_tour_fer", "Film"], ["b_cam2", "Défis"], ["v_vl", "Légendes"]]
## un bouton au bout d'une rangee : sa largeur a lui, le meme bord droit pour tous
func _a_droite(b: Button) -> Button: b.size_flags_horizontal = Control.SIZE_SHRINK_END; b.size_flags_vertical = Control.SIZE_SHRINK_CENTER; return b
## la phrase d'un vehicule, sauf quand elle ne fait que repeter son nom, son annee et sa vitesse
func _dire(v: Dictionary) -> String:
	var d: String = v.get("desc", "")
	return "" if d.begins_with(v.n + ",") else d
func gazette() -> void: jeu.li.car.gazette()
func voyageurs() -> void: jeu.li.car.voyageurs()
func carnet() -> void: jeu.li.car.carnet()
func _carnet(n: String) -> void:
	var c: Node = jeu.li.car
	match n:
		"Gazette": c.numero = 0; ouvrir("gazette")
		"Voyageurs": ouvrir("voyageurs")
		"Carnet": c.fiche = ""; ouvrir("carnet")
		"Cartes": c.postale()
		"Plan": jeu.photo_plan()
		"Défis": defis()
		"Légendes": legendes()
		"Film":
			c.film()
			actuel = "film"
func film() -> void: pass
func defis() -> void: jeu.li.nou.defis()
func legendes() -> void: jeu.li.nou.legendes()
func postale_vue() -> void: pass
func histoire() -> void:
	var g: Dictionary = jeu.partie.g
	var L := []
	var t := "Partie libre"
	var d: String = jeu.partie.date()
	var im := P.vignette("l_tour")
	if g.mode == "histoire" and g.get("siecle", false):
		t = "Après l’an 2000"
		L.append(P.note("L’histoire est écrite. La partie continue librement jusqu’en 2070."))
		L.append(P.bouton("Revoir le siècle", fin_siecle, 2))
	elif g.mode == "histoire":
		var c: Array = jeu.partie.CHAPITRES[g.chapitre]
		t = c[1]
		d = "Chapitre %d sur 8, en %d" % [g.chapitre + 1, c[0]]
		im = _image_chapitre(c[2])
		var f: Dictionary = g.objectifs.get(str(g.chapitre), {})
		for i in c[4].size():
			var q: Array = jeu.li.cha.compte(g.chapitre, i)
			L.append(P.coche(f.has(str(i)), c[4][i], "fait" if f.has(str(i)) else "%s sur %s" % [P.nb(floorf(q[0])), P.nb(q[1])] if q.size() and q[1] < 1e5 else ""))
			var ac: Array = jeu.li.cha.action(g.chapitre, i)
			if ac.size() and not f.has(str(i)): L.append(P.bouton("%s, %s" % [ac[0], P.eur(ac[1])], func(): jeu.li.cha.agir(); ouvrir("histoire"), 2))
	elif g.mode == "scenario" and g.get("scen", []).size():
		t = g.scen[1]
		L.append(P.texte(g.scen[6], 12.5, 0, P.T, true))
		L.append(P.jauge("Avancée", jeu.li.his.part_faite(g.scen)))
		L.append(P.kv([["Fin", "janvier %d" % int(g.scen[3])]]))
	else: L.append(P.note("Pas de chapitre à suivre : la compagnie grandit à ton rythme."))
	L.append(P.ligne())
	var T := []
	for q in CARNETS: T.append(P.tuile(P.vignette(q[0]), q[1], "", _carnet.bind(q[1]), false, 34))
	L.append(P.grille(3, T, 6))
	L.append(P.ligne())
	var ma: Node = jeu.li.mai
	var of: int = g.missions.filter(func(m): return m.e == "offre").size()
	L.append(P.rangee([P.bouton("Missions" + (" (%d)" % of if of else ""), func(): ouvrir("missions"), 1 if of else 2), P.bouton("Villes" + (" (%d)" % ma.d().choix.size() if ma.d().choix.size() else ""), func(): ouvrir("villes"), 1 if ma.d().choix.size() else 2)]))
	var su: Array = jeu.li.his.suivant()
	if su.size() and g.mode != "scenario": L.append(P.bouton("Avancer jusqu’en %d" % (1900 + int(su[0]) / 12), jeu.li.his.aller, 2))
	cadre.montrer("histoire", t, d, L, {"im": im, "h": 54})

## --- les villes et leurs maires ---
func _histoire_ville(n: String) -> Control:
	var ma: Node = jeu.li.mai
	var k: int = ma.etape(n)
	if k >= 5: return P.avis(P.texte("%s est comblée. Une plaque porte le nom de ta compagnie." % n, 12.5, 0, P.T, true))
	var e: Array = ma.H[n][1][k]
	var v: Array = ma.avance(n, k)
	var L := [P.texte("%s, maire. Étape %d sur 5" % [ma.maire(n), k + 1], 12, 1, P.S, true), P.texte("« %s »" % e[2], 13, 0, P.T, true)]
	L.append(P.coche(v[0] >= 1.0, v[1] if v[0] < 1.0 else "C’est fait, le maire passera à la fin du mois"))
	if v[0] > 0.0 and v[0] < 1.0: L.append(P.jauge("Avancée", v[0]))
	L.append(P.texte("Cadeau : %s" % ma.cadeau(e[3]), 12, 0, Color("2c7345"), true))
	return P.avis(P.colonne(L, 5))
func villes() -> void:
	var ma: Node = jeu.li.mai
	var o: Dictionary = ma.d()
	var L := []
	if o.choix.size():
		L.append(P.titre("Quelle ville t’appelle ?"))
		for n in o.choix:
			var b := P.bouton("Y aller", func(): o.choix = []; ma.commencer(n); var q: Dictionary = jeu.li.his.ville(n); cadre.fermer(); jeu.voir(q.x, q.z, 1400.0))
			b.size_flags_horizontal = Control.SIZE_SHRINK_END
			L.append(P.rangee([P.large(P.colonne([P.texte(n, 14, 2), P.texte("« %s »" % ma.H[n][1][0][2], 12, 0, P.S, true)], 1)), b], 10))
		L.append(P.ligne())
	for n in o.et:
		if int(o.et[n]) >= 5: continue
		L.append(P.texte(n, 16, 2))
		L.append(_histoire_ville(n))
		L.append(P.bouton("Voir la ville", func(): var q: Dictionary = jeu.li.his.ville(n); cadre.fermer(); jeu.voir(q.x, q.z, 1400.0), 2))
	if o.fait.size():
		L.append(P.ligne())
		L.append(P.note("Villes comblées : %s." % ", ".join(o.fait)))
	if L.is_empty(): L.append(P.note("Pose une première ligne dans une grande ville : son maire viendra te voir."))
	var gv := []
	for q in jeu.monde.infos.villes: if int(q[3]) <= 2: gv.append([habitants_nom(q[0]), q[0]])
	gv.sort(); gv.reverse()
	L.append(P.ligne()); L.append(P.titre("Les plus grandes")); L.append(P.kv(gv.slice(0, 6).map(func(q): return [q[1], P.nb(q[0]) + " habitants"])))
	cadre.montrer("villes", "Les villes", "%d comblée%s sur %d" % [o.fait.size(), "s" if o.fait.size() > 1 else "", ma.H.size()], L, {"grand": [520.0, 344.0]})

func missions() -> void:
	var g: Dictionary = jeu.partie.g
	var vie: Node = jeu.li.vie
	var L := []
	var on: Array = g.missions.filter(func(m): return m.e == "on")
	for m in on:
		L.append(P.texte(vie.texte(m), 13, 1, P.T, true))
		L.append(P.texte("%s, reste %d mois" % [P.eur(m.prime), maxi(1, m.fin - int(g.mois))], 12, 0, P.S))
		L.append(P.jauge(P.nb(m.fait) if m.has("n") else "Avancée", vie.avancee(m)))
		L.append(P.ligne())
	for m in g.missions:
		if m.e != "offre": continue
		L.append(P.texte(vie.texte(m), 13, 1, P.T, true))
		var ri: Dictionary = vie.rivale(m)
		if ri.size(): L.append(P.texte("Ou bien %s : une seule des deux." % vie.nv(ri.b), 12, 0, P.S, true))
		var b := P.bouton("Accepter", func(): vie.accepter(m); missions(), 1, on.size() >= 3, 30)
		b.size_flags_horizontal = Control.SIZE_SHRINK_END
		var n := P.bouton("Refuser", func(): vie.refuser(m); missions(), 2, false, 30)
		n.size_flags_horizontal = Control.SIZE_SHRINK_END
		L.append(P.texte("%s, %d mois" % [P.eur(m.prime), m.mois], 12, 0, P.S))
		L.append(P.rangee([P.large(n), P.large(b)]))
		L.append(P.ligne())
	if L.is_empty(): L.append(P.note("De nouvelles missions arrivent régulièrement."))
	else: L.pop_back()
	cadre.montrer("missions", "Missions", "%d en cours sur 3" % on.size(), L)

var tri_n := ""
func notifications() -> void:
	var g: Dictionary = jeu.partie.g
	var L := []
	if g.notifs.size() > 5: L.append(P.choix([["", "Tout"], ["u", "Alertes"], ["l", "Lignes"], ["v", "Villes"]], tri_n, func(k): tri_n = k; notifications(), true))
	# une alerte pas encore lue reste en haut
	var N: Array = g.notifs.filter(func(q): return tri_n == "" or jeu.partie.sujet(q.t, q.g) == tri_n)
	N = N.filter(func(q): return q.g == "mal" and not q.lu) + N.filter(func(q): return q.g != "mal" or q.lu)
	for q in N.slice(0, 60):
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
	if N.is_empty(): L.append(P.note("Les nouvelles de ta compagnie arriveront ici." if g.notifs.is_empty() else "Rien de ce côté."))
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

## service aux heures creuses : 0 tous les bus, 1 deux sur trois, 2 un sur deux (les anciennes parties notaient oui ou non)
func li_creux(l: Dictionary) -> int: return jeu.li.creux(l)
## les couleurs des endroits bien ou mal desservis
func _legende() -> Control:
	var D: Array = jeu.des.palette()
	var L := []
	for q in [[0.0, "Personne n’y passe"], [0.4, "Trop loin d’un arrêt"], [1.0, "Arrêt tout près"]]:
		var r := Panel.new()
		r.custom_minimum_size = Vector2(16, 16)
		r.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		r.add_theme_stylebox_override("panel", P.boite(jeu.des.teinte(q[0], D), 8, P.N, 1))
		L.append(P.rangee([r, P.texte(q[1], 12, 0, P.T)], 8))
	return P.colonne(L, 4)

## --- grands cadres ---
func _signe(v: float) -> String: return ("+ " if v > 0.5 else "") + P.eur(v)
func compagnie() -> void:
	var pa: Node = jeu.partie
	var g: Dictionary = pa.g
	var niv: Array = pa.NIVEAUX[int(g.niveau) - 1]
	var suiv := "au plus haut niveau"
	if int(g.niveau) < pa.NIVEAUX.size():
		var n: Array = pa.NIVEAUX[int(g.niveau)]
		suiv = "%d %% du suivant" % int(clampf((g.xp - niv[1]) / (n[1] - niv[1]), 0, 1) * 100)
	var L := []
	if onglet_co in ["stats", "even"]: onglet_co = "fin" if onglet_co == "stats" else "gest"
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
				P.rangee([P.large(P.colonne([P.titre("D’où vient l’argent"), ou.call(g.an.plus, {"pax": "Voyageurs", "fret": "Marchandises", "mis": "Missions", "sub": "Aides de l’État", "event": "Événements", "cables": "Funiculaires", "pub": "Publicité"})], 7)), P.large(P.colonne([P.titre("Où part l’argent"), ou.call(g.an.moins, {"staff": "Personnel", "energy": "Énergie", "vmaint": "Entretien, véhicules", "track": "Entretien, voies", "stations": "Gares", "stops": "Arrêts", "loan": "Intérêts", "tax": "Impôts", "buy": "Achats", "build": "Constructions"})], 7))], 24), P.ligne(),
				P.op("Remplacer les véhicules usés chaque année", P.choix([[false, "Non"], [true, "Oui"]], g.renouveler, func(v): g.renouveler = v; compagnie())),
				P.rangee([P.bouton("Emprunter", func(): g.emprunt += 50000.0; g.argent += 50000.0; pa.change.emit(); compagnie(), 2, g.emprunt + 50000 > niv[2]), P.bouton("Rembourser", func(): var v := minf(minf(50000.0, g.emprunt), g.argent); g.emprunt -= v; g.argent -= v; g.rembourse = g.get("rembourse", false) or g.emprunt <= 0; pa.change.emit(); compagnie(), 2, g.emprunt <= 0 or g.argent <= 0)]),
				P.op("Couleur", P.palette(pa.COULEURS + jeu.li.mai.d().teintes, g.couleur, func(k): g.couleur = k; compagnie()))]
			if g.hist.size() >= 2: L.insert(3, P.colonne([P.titre("Gagné par mois"), _courbe(g.hist)], 7))
			var an_: Dictionary = jeu.li.pro.ancien()
			if an_.size():
				L.append(P.ligne())
				L.append(P.titre("Face à %s, ta partie d’avant, en %d" % [an_.nom, pa.an()]))
				var mo_ := [g.argent, float(g.voyageurs), float(g.lignes.size()), float(jeu.li.vie.servies().size())]
				var R_ := []
				for q in 4:
					var f_: Callable = P.eur if q == 0 else P.nb
					R_.append([f_.call(mo_[q]), "%s, avant %s" % [["En caisse", "Voyageurs", "Lignes", "Villes"][q].to_lower(), f_.call(an_.b[q])], "po" if mo_[q] >= float(an_.b[q]) else "ne"])
				L.append(P.chiffres(R_))
		"gest":
			var ge: Node = jeu.li.ges
			var o: Dictionary = ge.d()
			var ix: float = ge.indice()
			L = [P.op("Salaires", P.choix([[0, "Bas"], [1, "Normal"], [2, "Élevé"]], int(o.sal), func(v): o.sal = v; compagnie())),
				P.jauge("Moral du personnel", o.moral / 100.0, P.VE if o.moral > 45.0 else P.R),
				P.note("En grève : les recettes baissent de 40 %." if ge.greve() else "Le personnel gronde. S’il reste mal payé, il fera grève." if o.moral < 30.0 else "Un personnel content accueille mieux : jusqu’à 8 % de recettes en plus."),
				P.ligne(),
				P.op("Révisions des véhicules", P.choix([[0, "Légères"], [1, "Normales"], [2, "Poussées"]], int(o.ent), func(v): o.ent = v; compagnie())),
				P.note(["Atelier 30 % moins cher, deux fois plus de pannes.", "Le bon équilibre.", "Atelier 40 % plus cher, moitié moins de pannes."][int(o.ent)]),
				P.op("Petits incidents au chef d’atelier", P.choix([[false, "Non"], [true, "Oui"]], jeu.li.chx.d().chef, func(v): jeu.li.chx.d().chef = v; compagnie())),
				P.ligne(),
				P.rangee([P.large(P.colonne([P.texte("Publicité", 13, 1), P.texte(_etat_pub(), 12, 0, P.S, true)], 1)), P.bouton("Les sponsors", func(): ouvrir("sponsors"), 2)], 10),
				P.ligne(),
				P.kv([["Bureau d’études", "%d confort, %d vitesse, %d économies" % [jeu.li.pro.nombre(0), jeu.li.pro.nombre(1), jeu.li.pro.nombre(2)]]]) if jeu.li.pro.d().etudes.size() else P.kv([["Bureau d’études", "premier projet en 1910"]]),
				P.kv([["Charbon et pétrole", "prix normal" if absf(ix - 1.0) < 0.06 else "%+d %%" % roundi((ix - 1.0) * 100.0), "ne" if ix > 1.06 else "po" if ix < 0.94 else ""], ["Électricité", "prix normal" if absf(ix - 1.0) < 0.15 else "%+d %%" % roundi((ix - 1.0) * 33.0)], ["Pannes depuis le début", str(int(o.pannes))]])]
			if pa.a(14): L.insert(7, P.op("Les bus attendent les correspondances", P.choix([[false, "Non"], [true, "Oui"]], g.get("corr", false), func(v): g.corr = v; jeu.li.ver += 1; compagnie())))
			if pa.a(16): L.insert(8, P.op("Directeurs de région", P.choix([["", "Aucun"], ["eco", "Économiser"], ["grand", "Grandir"], ["satis", "Satisfaire"]], g.get("dir_c", "grand") if g.get("directeurs", false) else "", func(v):
				g.directeurs = v != ""
				if v != "": g.dir_c = v
				compagnie())))
			# ce qui se passe en ce moment, tout en haut
			for e in g.evenements: L.push_front(P.avis(P.colonne([P.texte(jeu.li.vie.EV[e.t][0], 13, 1), P.texte(e.x, 12, 0, P.S, true)], 2)))
		"obj":
			var ni := int(g.niveau)
			var ns: Array = pa.NIVEAUX[mini(ni, pa.NIVEAUX.size() - 1)]
			var S := []
			var D: Dictionary = g.get("xpd", {})
			var K := D.keys()
			K.sort_custom(func(a, b): return D[a] > D[b])
			for k in K: S.append([k, P.nb(D[k])])
			L.append(P.rangee([P.photo(P.vignette(ns[4]), 150, 92), P.large(P.colonne([P.texte("Niveau %d" % ni, 21, 2), P.jauge("%s sur %s" % [P.nb(g.xp - niv[1]), P.nb(ns[1] - niv[1])] if ni < 20 else "Tout est débloqué", clampf((g.xp - niv[1]) / maxf(1.0, ns[1] - niv[1]), 0, 1) if ni < 20 else 1.0), P.texte("Au niveau %d : %s" % [ni + 1, String(ns[3])] if ni < 20 else "Tu as tout gagné.", 13, 1, P.T, true)], 7))], 14))
			L.append(P.titre("D’où vient ton expérience"))
			L.append(P.kv(S) if S.size() else P.note("Transporte tes premiers voyageurs."))
			L.append(P.ligne())
			L.append(P.titre("Objectifs"))
			for i in jeu.li.vie.OBJ.size(): L.append(P.coche(i < int(g.obj), jeu.li.vie.OBJ[i][0], P.eur(jeu.li.vie.prime_obj(i))))
		"tro":
			var T := []
			for t in jeu.li.vie.TRO:
				var a: bool = g.trophees.has(t[0])
				T.append(P.tuile(P.vignette(t[3]), t[1], str(1900 + int(g.trophees[t[0]]) / 12) if a else t[2], func(): pass, not a, 54.0))
			L = [P.note("%d trophée%s sur %d" % [g.trophees.size(), "s" if g.trophees.size() > 1 else "", jeu.li.vie.TRO.size()]), P.grille(4, T, 9)]
		_:
			var riv: Node3D = jeu.li.riv
			L.append(P.note("Plus tu as d’arrêts dans une ville, plus ta part de voyageurs grandit."))
			var of: Dictionary = g.get("offre", {})
			var lo: Dictionary = riv.ligne_offre()
			if of.size() and lo.size():
				var no := ""
				for R in riv.d().liste: if R.id == of.r: no = R.nom
				var ba := P.bouton("Accepter", func(): jeu.dire("Affaire conclue" if riv.accepter() else "Pas assez d’argent", "bon"); compagnie(), 1, of.k != "vend" and g.argent < of.p, 32)
				var br := P.bouton("Refuser", func(): g.offre = {}; compagnie(), 2, false, 32)
				for b in [ba, br]: b.size_flags_horizontal = Control.SIZE_SHRINK_END
				L.append(P.avis(P.rangee([P.large(P.colonne([P.texte("%s veut ta ligne %s" % [no, lo.nom] if of.k == "vend" else "%s vend %s" % [no, lo.nom], 13, 1, P.T, true), P.texte(P.eur(of.p), 12, 0, P.S)], 1)), ba, br], 9)))
			var T := [[riv.valeur_joueur(), {"nom": g.nom + " (toi)", "couleur": g.couleur, "id": -1}, g.lignes.size(), g.vehicules.size()]]
			for R in riv.d().get("liste", []): if R.vivant: T.append([riv.valeur(R), R, riv.d().lignes.filter(func(l): return l.own == R.id).size(), riv.d().bus.filter(func(b): return b.own == R.id).size()])
			T.sort_custom(func(x, y): return x[0] > y[0])
			for i in T.size():
				var R: Dictionary = T[i][1]
				var h := [_pastille({"couleur": R.couleur, "nom": "Ligne %d" % (i + 1)}), P.large(P.colonne([P.texte(R.nom, 13, 1, P.T, true), P.texte("Valeur %s, %d ligne%s, %d véhicule%s" % [P.eur(T[i][0]), T[i][2], "s" if T[i][2] > 1 else "", T[i][3], "s" if T[i][3] > 1 else ""] + (". " + riv.CARACTERE[R.style][0] if R.id >= 0 else ""), 12, 0, P.S)], 1))]
				if R.id >= 0:
					var A: Array = riv.d().arrets.filter(func(q): return q.own == R.id)
					for b in [P.bouton("Voir", func(): cadre.fermer(); jeu.voir(A[0].x, A[0].z, 700.0), 2, A.is_empty(), 32), P.bouton("Racheter, " + P.eur(riv.prix(R)), func(): if riv.racheter(R): jeu.dire(R.nom + " est à toi", "bon"); compagnie(), 2, g.argent < riv.prix(R), 32)]:
						b.size_flags_horizontal = Control.SIZE_SHRINK_END
						h.append(b)
				L.append(P.rangee(h, 9))
	var ed := P.nu(func(): demander_texte("Nom de ta compagnie", g.nom, func(t): g.nom = t; compagnie()), P.boite(Color(1, 1, 1, 0), 9), P.boite(Color(1, 1, 1, 0.12), 9))
	ed.custom_minimum_size = Vector2(40, 44)
	P.garnir(ed, P.icone(P.CRAYON, 14))
	cadre.montrer("compagnie", g.nom, "Niveau %d, %s, %s" % [g.niveau, String(niv[0]).to_lower(), suiv], L, {"grand": [662.0, 356.0], "onglets": [["fin", "Finances"], ["gest", "Gestion"], ["conc", "Concurrence"], ["obj", "Niveau"], ["tro", "Trophées"]], "onglet": onglet_co, "choisir": func(k): onglet_co = k; compagnie(), "boutons": [ed]})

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
		"im": L = [re.call("Immeubles détaillés de près", "Mets Non s’ils disparaissent autour de toi", "imm", ON, true), re.call("Qualité de l’image", "Ombres et décor plus loin. Beau chauffe davantage", "qual", [["flu", "Fluide"], ["equ", "Équilibré"], ["beau", "Beau"]], "flu"), re.call("Images par seconde", "60 : plus frais. Plus : selon ton écran, chauffe davantage", "images", [[60, "60"], [90, "90"], [120, "120"]], 60), re.call("Traits du dessin", "Le contour noir autour des formes", "traits", ON, true), re.call("Compteur d’images", "Images par seconde et chaleur, en haut de l’écran", "compteur", ON, false), re.call("Jour et nuit", "La lumière change au fil de la journée", "jour", ON, true), re.call("Durée d’une journée", "En minutes de jeu", "journee", [[4, "4"], [8, "8"], [16, "16"]], 8), re.call("Météo", "Pluie, neige, orages et brouillard à l’écran", "meteo", ON, true), re.call("Zones de desserte", "Force de la couleur sur le sol", "zone", [["leg", "Légère"], ["nor", "Normale"], ["for", "Forte"]], "nor"), re.call("Noms sur la carte", "Villes, arrêts et gares", "noms", ON, true)]
		"cm": L = [re.call("Aide à la conduite", "Facile garde la voie et freine avant les virages. Réaliste n’aide pas", "aide", [["facile", "Facile"], ["normal", "Normal"], ["realiste", "Réaliste"]], "normal"), re.call("Boîte de vitesses", "Manuelle : tu passes les rapports toi-même, trois avant 1950", "boite", [["auto", "Auto"], ["main", "Manuelle"]], "auto"), re.call("Rétroviseurs", "Ils montrent la rue derrière, assis dans l’auto", "retro", ON, true), re.call("Direction", "Volant sous le pouce ou fixe, deux flèches, ou pencher le téléphone", "volant", [["pouce", "Pouce"], ["fixe", "Fixe"], ["boutons", "Flèches"], ["incl", "Pencher"]], "pouce"), re.call("Volant et pédales", "Gaucher : menu et volant à droite, cadres à gauche", "main", [["d", "Droitier"], ["g", "Gaucher"]], "d"), re.call("Taille des commandes", "Volant, pédales et boutons, au volant", "cmd", [[0.85, "Petites"], [1.0, "Normales"], [1.2, "Grandes"]], 1.0), re.call("Transparence", "On voit mieux la route à travers les commandes", "voile", [[1.0, "Aucune"], [0.75, "Légère"], [0.5, "Forte"]], 1.0), re.call("Commandes qui s’effacent", "Quand tu ne touches plus l’écran. Elles reviennent aussitôt", "efface", ON, true), re.call("Effet de vitesse", "Les bords de l’image filent au-dessus de 90 km/h", "vitef", ON, true), re.call("Sensibilité du volant", "Plus vif, il tourne avec un petit geste", "sens", [[0.75, "Doux"], [1.0, "Normal"], [1.35, "Vif"]], 1.0), re.call("Tête du conducteur", "Elle tourne vers les virages, assis dans l’auto", "tete", ON, true), re.call("Vibrations", "Petit retour quand tu touches un bouton", "vibre", ON, true), re.call("Taille de l’interface", "Barres, boutons et cadres", "taille", [[0, "Normale"], [1, "Grande"], [2, "Très grande"]], 0), P.rangee([P.bouton("Revoir la prise en main", func(): tuto(), 2), P.bouton("Revoir les leçons", func(): jeu.partie.g.lecon = 0; cadre.fermer(), 2, not jeu.partie.en_jeu), P.bouton("Mode photo", func(): cadre.fermer(); jeu.photo_libre(), 2, not jeu.partie.en_jeu)])]
		"so": L = [re.call("Sons du jeu", "Boutons, primes et alertes", "son", ON, true), re.call("Ambiance", "Oiseaux, vagues, ville et gares", "amb", ON, true), re.call("Moteur et vent", "Au volant : moteur, pneus et vent", "moteur", ON, true), re.call("Véhicules", "Sifflets, trams et TGV", "sveh", ON, true)]
		"cf": L = [re.call("Couleurs pour daltoniens", "Des lignes faciles à distinguer", "dalt", ON, false), re.call("Taille du texte", "Dans tous les cadres", "txt", [[1.0, "Normale"], [1.1, "Grande"], [1.2, "Très grande"]], 1.0), re.call("Plan de réseau de très loin", "La carte devient un plan de métro", "plan", ON, true), re.call("Économie de batterie", "Trente images par seconde", "eco", ON, false)]
		"pa":
			L = [re.call("Sauvegarde automatique", "Chaque mois de jeu", "autosave", ON, true), re.call("Pause pendant les décisions", "Le temps s’arrête quand une fenêtre importante s’ouvre", "pause", ON, true)]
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
				L.append(P.rangee([P.bouton("Retour à l’accueil", jeu.accueillir, 2), P.bouton("Nouvelle partie", func(): demande("Commencer une nouvelle partie ?", "Ta partie actuelle, %s, est gardée : tu la retrouveras dans Mes parties." % pa.g.nom, "Rester ici", "Nouvelle partie", func(): jeu.accueillir(); nouvelle()))]))
	var M := []
	for i in L.size():
		if i and onglet_re != "pa": M.append(P.ligne())
		M.append(L[i])
	cadre.montrer("reglages", "Réglages", "", M, {"grand": [660.0, 342.0], "onglets": [["im", "Image"], ["cm", "Commandes"], ["so", "Sons"], ["cf", "Confort"], ["pa", "Partie"]], "onglet": onglet_re, "choisir": func(k): onglet_re = k; reglages()})
	actuel = "reglages"

## --- se promener en voiture : une auto de l'epoque ---
func garage() -> void:
	var g: Dictionary = jeu.partie.g
	var an: int = jeu.partie.an() if jeu.partie.en_jeu else 2000
	var G: Array = jeu.li.sim.get("garage", []).filter(func(q): return int(q.y) <= an and int(q.fin) >= an or jeu.partie.en_jeu and jeu.partie.admin())
	G.sort_custom(func(a, b): return a.y > b.y if a.util == b.util else a.util < b.util)
	if G.is_empty(): jeu.dire("Aucune automobile avant 1899", "mal"); return
	var T := []
	for q in G:
		T.append(P.tuile(P.vignette("a_" + q.id), q.n, "%d, %d km/h" % [int(q.y), int(q.v)], func():
			g.auto15 = q.id
			depart_auto(), false, 78.0 if G.size() > 6 else 120.0, g.get("auto15", "") == q.id))
	var n := 5 if G.size() > 6 else 3
	while T.size() < n: T.append(Control.new())
	cadre.montrer("garage", "Se promener en voiture", "Choisis ton auto, puis l’endroit où partir.", [P.grille(n, T, 8)], {"grand": [664.0, 366.0]})

## ou partir : la rue que l'on touche, le centre, ou le dernier endroit
func depart_auto() -> void:
	cadre.fermer()
	if jeu.dist > 1400.0 and jeu.vol.is_empty(): jeu.aller(jeu.ville())
	while jeu.vol.size(): await get_tree().process_frame
	if jeu.mode != "carte": return
	var L := [P.texte("Touche une rue sur la carte : ton auto s’y pose.", 13, 1, P.T, true), P.bouton("Centre de " + jeu.ville()[0], func(): cadre.fermer(); jeu.conduire(), 2)]
	if jeu.dernier.x >= 0.0: L.append(P.bouton("Mon dernier endroit", func(): jeu.conduire_a(jeu.dernier), 2))
	L.append(P.bouton("Une autre ville", func(): ouvrir("carte"); retour_auto = true, 2))
	cadre.montrer("depart_auto", "Où partir ?", "", L)
	actuel = "depart_auto"
	jeu.barre.dire("Glisse la carte, puis touche la <b>rue de départ</b>.")
var retour_auto := false

## au volant : un petit plan que l'on bouge et que l'on agrandit
var plan_a: Control
func plan_auto() -> void:
	plan_a = Control.new()
	plan_a.set_script(preload("res://plan_auto.gd"))
	plan_a.jeu = jeu
	plan_a.custom_minimum_size = Vector2(364, 218)
	var va := P.bouton("Me guider", func(): cadre.fermer(); jeu.guider(plan_a.but, plan_a.but_nom), 1, true)
	var po := P.bouton("M’y poser", func(): cadre.fermer(); jeu.conduire_a(plan_a.but), 2, true)
	plan_a.choisi.connect(func():
		va.disabled = false; po.disabled = false
		va.modulate.a = 1.0; po.modulate.a = 1.0)
	var pa_: Control = plan_a
	var c := P.colonne([P.rangee([P.large(P.bouton("+", func(): pa_.elan_z = 2.6, 2)), P.large(P.bouton("−", func(): pa_.elan_z = -2.6, 2))], 6),
		P.bouton("Où je suis", func(): pa_.moi(), 2), P.bouton("Toute la France", func(): pa_.aller(Vector2(Carte.W, Carte.H) * 0.5, 0.001), 2), P.bouton("Villes et lieux", func(): ouvrir("carte"), 2)], 7)
	if jeu.ai and jeu.ai.guide.size(): c.add_child(P.bouton("Arrêter le guidage", func(): jeu.ai.lacher(); cadre.fermer(), 2))
	c.custom_minimum_size.x = 138
	cadre.montrer("plan_auto", "Où aller ?", "Touche une rue", [P.rangee([plan_a, c], 10)], {"grand": [548.0, 346.0], "pied": P.rangee([P.large(va), P.large(po)], 10)})
	actuel = "plan_auto"

func carte() -> void:
	# au volant, toucher un point t'y depose sur la route la plus proche
	var volant: bool = jeu.mode == "auto"
	var ha := minf(374.0, cadre.size.y - 28.0) - 44.0 - 30.0
	var lz := roundf(ha * Carte.W / Carte.H)
	var im := P.photo(load("res://images/carte.jpg"), lz, ha, 9.0)
	im.size_flags_vertical = Control.SIZE_SHRINK_BEGIN
	im.mouse_filter = Control.MOUSE_FILTER_STOP
	var des := Control.new()
	des.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	des.mouse_filter = Control.MOUSE_FILTER_IGNORE
	im.add_child(des)
	des.draw.connect(_dessiner_carte.bind(des, lz, ha))
	im.gui_input.connect(func(e):
		if e is InputEventMouseButton and e.pressed and e.button_index == MOUSE_BUTTON_LEFT:
			var x: float = e.position.x / lz * Carte.W
			var z: float = e.position.y / ha * Carte.H
			cadre.fermer()
			if volant: _partir_vers(Vector3(x, 0, z), "")
			else: jeu.voir(x, z, 900.0))
	var v := []
	for q in jeu.monde.infos.villes:
		if int(q[3]) < 3: v.append([habitants_nom(q[0]), q])
	v.sort_custom(func(a, b): return a[0] > b[0])
	var col := P.colonne([], 9)
	if volant:
		# d'un seul geste : ta gare, ton dernier endroit, un lieu celebre
		col.add_child(P.choix([[false, "M’y poser"], [true, "Me guider"]], guide, func(k): guide = k; carte(), true))
		for q in _raccourcis(): col.add_child(P.rang(null, q[0], q[1], true, func(): cadre.fermer(); _partir_vers(q[2], q[1])))
		col.add_child(P.ligne())
	for q in v.slice(0, 14): col.add_child(P.rang(null, q[1][0], P.nb(q[0]) + " habitants", true, func():
		cadre.fermer()
		if volant: _partir_vers(Vector3(q[1][1], 0, q[1][2]), q[1][0])
		else: jeu.aller(q[1])))
	col.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	var sc := ScrollContainer.new()
	sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	sc.vertical_scroll_mode = ScrollContainer.SCROLL_MODE_SHOW_NEVER
	sc.custom_minimum_size.y = ha
	sc.scroll_deadzone = 8
	sc.add_child(col)
	cadre.montrer("carte", "Carte de France", ("Tu es près de %s. Touche un endroit pour %s." % [jeu.ville()[0], "suivre le trajet" if guide else "y conduire"]) if volant else "Touche un endroit pour t’y rendre", [P.rangee([im, P.large(sc)], 14)], {"grand": [664.0, 374.0]})

var guide := false
const CELEBRES := {"tour_fer": "La tour Eiffel", "notredame": "Notre-Dame", "negresco": "Le Negresco", "versailles": "Le château de Versailles", "palais_papes": "Le palais des Papes", "arenes": "Les arènes", "falaises": "Les falaises d’Étretat", "bonne_mere": "La Bonne Mère", "casino_mc": "Le casino de Monaco", "stanislas": "La place Stanislas", "cath_reims": "La cathédrale de Reims", "phare": "Un phare"}
func _raccourcis() -> Array:
	var L := []
	var o: Vector3 = jeu.auto.global_position
	if jeu.dernier.x >= 0.0 and jeu.dernier.distance_to(o) > 150.0: L.append(["Ton dernier endroit", _pres_de(jeu.dernier), jeu.dernier])
	var b := {}; var bd := 1e9
	for g in jeu.partie.g.get("gares", []):
		var d := Vector2(g.x - o.x, g.z - o.z).length()
		if d < bd and d > 150.0: bd = d; b = g
	if b.size(): L.append(["Ta gare la plus proche", P.court(b.nom), Vector3(b.x, 0, b.z)])
	var c := []; bd = 1e9
	for m in jeu.li.sim.marques:
		var k := String(m[0]).get_slice("~", 0)
		if not CELEBRES.has(k): continue
		var d := Vector2(m[1] - o.x, m[2] - o.z).length()
		if d < bd and d > 260.0: bd = d; c = [CELEBRES[k], String(m[7]), Vector3(m[1], 0, m[2])]
	if c.size(): L.append(c)
	return L
func _pres_de(p: Vector3) -> String:
	var i: int = jeu.li.ville_en(p.x, p.z, 1e9)
	return "Près de " + String(jeu.li.villes[i].nom) if i >= 0 else ""
func _partir_vers(p: Vector3, n: String) -> void:
	if guide: jeu.guider(p, n if n else _pres_de(p).trim_prefix("Près de "))
	else: jeu.conduire_a(p)

func _dessiner_carte(c: Control, w: float, h: float) -> void:
	var k := w / Carte.W
	var pris := []
	var V: Array = jeu.monde.infos.villes.duplicate()
	V.sort_custom(func(a, b): return a[3] < b[3])
	for q in V:
		var p := Vector2(q[1] * k, q[2] * k)
		var t := int(q[3])
		c.draw_circle(p, [4.6, 3.8, 2.4, 1.6][t], P.T, true, -1, true)
		c.draw_circle(p, [3.0, 2.3, 1.3, 0.8][t], P.C, true, -1, true)
		if t < 2: pris.append(Rect2(p - Vector2(5, 5), Vector2(10, 10)))
	# les noms par-dessus tous les points : au-dessus, a droite, a gauche ou dessous, jamais l'un sur l'autre
	for q in V:
		var p := Vector2(q[1] * k, q[2] * k)
		var t := int(q[3])
		if t > 2: break
		var n := [12, 11, 10, 9][t] as int
		var l := P.F6.get_string_size(q[0], HORIZONTAL_ALIGNMENT_LEFT, -1, n).x
		var r := Rect2()
		var gene := true
		for d in [Vector2(-l / 2, -6 - n), Vector2(7, -n * 0.5), Vector2(-l - 7, -n * 0.5), Vector2(-l / 2, 6)]:
			r = Rect2(p + d, Vector2(l, n))
			r.position.x = clampf(r.position.x, 3, w - l - 3)
			gene = r.position.y < 2 or r.end.y > h - 2
			if not gene: for o in pris: if o.intersects(r.grow(1)): gene = true; break
			if not gene: break
		if gene: continue
		pris.append(r.grow(2))
		c.draw_string_outline(P.F6, Vector2(r.position.x, r.end.y - 2), q[0], HORIZONTAL_ALIGNMENT_LEFT, -1, n, 4, Color("f2ebd5"))
		c.draw_string(P.F6, Vector2(r.position.x, r.end.y - 2), q[0], HORIZONTAL_ALIGNMENT_LEFT, -1, n, P.T)
	var oo: Vector3 = jeu.auto.global_position if jeu.mode == "auto" and jeu.auto else jeu.cible
	var ou := Vector2(oo.x * k, oo.z * k)
	c.draw_arc(ou, 9, 0, TAU, 32, P.R, 2.4, true)

## --- depart d'une partie ---
var choix := {"comp": "plm", "mode": "histoire", "diff": 1, "nom": "Paris-Lyon-Méditerranée", "k": 2}
func _defis() -> void:
	cadre.fermer()
	await jeu.continuer()
	jeu.li.nou.defis()
## toutes les facons de commencer, au meme endroit
func quelle_partie() -> void:
	var T := []
	for q in [["boutiques", "Ma compagnie", "De 1900 à 2000, avec ou sans histoire", nouvelle], ["nice", "Monde libre", "Argent illimité, l’année de ton choix", jeu.admin.ouvrir], ["tunnels", "Scénarios", "Une mission courte, et le défi du jour", scenarios], ["marche", "Défis", "Douze trajets à réussir, en train ou en auto", _defis]]:
		# les defis se jouent avec tes trains et tes villes
		if q[0] == "marche" and jeu.partie.apercu().is_empty(): continue
		var b := P.nu(q[3], P.boite(Color("f2ecdc"), 14, P.F, 1), P.boite(Color("fbeecb"), 14, P.G, 2))
		var t := P.texte(q[1], 15, 1)
		var d := P.texte(q[2], 12, 0, P.S, true)
		d.custom_minimum_size.y = 34
		P.garnir(b, P.colonne([P.photo(load("res://images/neuf/%s.jpg" % q[0]), 0, 104, [13.0, 13.0, 4.0, 4.0]), t, d], 6), [4, 4, 4, 8])
		b.custom_minimum_size.y = 186
		T.append(b)
	cadre.montrer("quelle", "Nouvelle partie", "Comment veux-tu jouer ?", [P.grille(T.size(), T, 9)], {"grand": [640.0 if T.size() > 3 else 560.0, 266.0]})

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
		P.rangee([P.large(P.colonne([P.titre("Mode de jeu"), P.choix([["histoire", "Histoire"], ["libre", "Sans histoire"], ["detente", "Détente"]], choix.mode, func(v): choix.mode = v; nouvelle(), true), P.titre("Nom de ta compagnie"), nom], 6)), P.large(P.colonne([P.titre("Difficulté"), P.choix([[0, "Facile"], [1, "Normal"], [2, "Difficile"]], choix.diff, func(v): choix.diff = v; nouvelle(), true), P.titre("Couleur"), P.palette(TEINTES, TEINTES[choix.k], func(k): choix.k = TEINTES.find(k); nouvelle(), 25.0)], 6))], 24),
		P.rangee([P.bouton("Retour", cadre.fermer, 2), P.bouton("Commencer", func():
			var n: String = choix.nom.strip_edges()
			var pl: int = place_v if place_v else jeu.partie.place_libre()
			if pl == 0:
				# les trois places sont prises : on ne remplace jamais une partie sans le dire
				parties()
				jeu.dire("Efface d’abord une partie : les trois places sont prises", "mal")
				return
			place_v = 0
			jeu.partie.place = pl
			cadre.fermer()
			jeu.commencer({"comp": choix.comp, "nom": n if n else co.l, "couleur": TEINTES[choix.k], "mode": choix.mode, "diff": choix.diff}))])]
	cadre.montrer("nouvelle", "Ma compagnie", "", L, {"grand": [560.0, 352.0], "ecart": 8})

func scenarios() -> void:
	var his: Node = jeu.li.his
	var L := []
	var im := {"nice": "v_pacific", "tende": "v_v230", "bains": "l_paq1", "metro": "b_met1", "vesubie": "b_tram"}
	for q in his.SCEN + [his.du_jour()]: L.append(P.rang(P.vignette(im.get(q[0], "l_tour")), q[1], q[6], true, func():
		if jeu.partie.place_libre() == 0: parties(); jeu.dire("Efface d’abord une partie : les trois places sont prises", "mal"); return
		jeu.partie.place = jeu.partie.place_libre()
		jeu.commencer({"comp": "libre", "nom": "Compagnie du Grand Départ", "couleur": "#e0552b", "mode": "scenario", "diff": 1, "scen": q}), 44, "%d à %d" % [q[2], q[3]]))
	cadre.montrer("scenarios", "Scénarios et défi du jour", "", L, {"grand": [560.0, 396.0], "ecart": 12})

## --- prise en main : six images, une seule fois ---
const LECONS := [["m_negresco", "Déplacer la carte", "Glisse un doigt. Si tu lâches d’un coup sec, la carte continue sur sa lancée."], ["l_tour", "Zoomer et tourner", "Écarte deux doigts pour zoomer, fais-les tourner pour pivoter. Une double tape zoome sur l’endroit touché."], ["m_chateau_fort", "Incliner la vue", "Glisse deux doigts ensemble vers le haut ou vers le bas. La boussole remet le nord en haut."], ["b_omni", "Ta première ligne", "Construire, puis Liaison express. Touche deux villes : le jeu trace la route, pose les arrêts et met un omnibus en service."], ["g_h2riviera", "Tout savoir", "Touche une ville, une gare, une usine ou un véhicule pour ouvrir sa fiche. L’histoire et ta compagnie sont à gauche."], ["a_panhard", "Prendre le volant", "Le bouton rond avec un volant ouvre le garage. Choisis une auto de l’époque et promène-toi où tu veux."]]
func tuto(i := 0) -> void:
	var q: Array = LECONS[i]
	var fin := func():
		jeu.partie.poser_reglage("tuto", true)
		cadre.fermer()
	var po := HBoxContainer.new()
	po.add_theme_constant_override("separation", 6)
	for k in LECONS.size():
		var d := Panel.new()
		d.custom_minimum_size = Vector2(20 if k == i else 8, 8)
		d.add_theme_stylebox_override("panel", P.boite(P.R if k == i else Color("d8cdb4"), 4))
		po.add_child(d)
	var t := P.colonne([P.texte("Prise en main, %d sur %d" % [i + 1, LECONS.size()], 12.5, 0, P.S), P.texte(q[1], 21, 2, P.T, true), P.texte(q[2], 14, 0, P.T, true), po], 10)
	t.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	cadre.montrer("tuto", "Bienvenue", "", [P.rangee([P.photo(P.vignette(q[0]), 270, 190, 10.0), P.large(t)], 18), P.rangee([P.bouton("Passer", fin, 2), P.bouton("Suivant" if i < LECONS.size() - 1 else "C’est parti", func(): if i < LECONS.size() - 1: tuto(i + 1) else: fin.call())])], {"grand": [640.0, 306.0], "fixe": true})

## un evenement : rien ne disparait tout seul, on repond ou on verra plus tard
func evenement(e: Dictionary) -> void:
	# quelqu'un apporte la nouvelle
	var Sc := preload("res://scene.gd")
	var po: Array = Sc.PORTE.get(String(e.id), [])
	var im: Control = P.photo(Sc.visage(po[0], po[1], jeu.partie.an()), 82, 82, 16.0) if po.size() else P.photo(P.vignette(e.im), 118, 74)
	var L := [P.rangee([im, P.large(P.colonne([P.texte(e.t, 17, 2, P.T, true), P.texte(e.x, 13, 0, P.T, true)], 3))], 13)]
	var C := []
	for i in e.c.size():
		var c: Array = e.c[i]
		var cher: bool = c[1] > jeu.partie.g.argent and c[1] > 0.0
		var b := P.nu(func():
			if jeu.li.chx.repondre(e, i): cadre.fermer(), P.boite(Color("f2ecdc"), 10, P.F, 1), P.boite(Color("efe0bd"), 10, P.G, 2))
		b.disabled = cher
		var q := P.colonne([P.texte(c[0], 13.5, 2, P.T, true)] + ([] if c[1] <= 0.0 and e.has("court") else [P.texte("Gratuit" if c[1] <= 0.0 else P.eur(c[1]), 14, 1, P.R if cher else Color("2c7345") if c[1] <= 0.0 else P.T)]) + [P.texte(c[2], 12, 0, P.S, true)], 3)
		P.garnir(b, q, [11, 9, 11, 9])
		b.custom_minimum_size.y = 104
		b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		b.size_flags_stretch_ratio = 1.0
		C.append(b)
	L.append(P.rangee(C, 9))
	cadre.montrer("evenement", e.get("cadre", "Événement"), ("%s, %s" % [Sc.qui(po[0], jeu.partie.an())[1], Sc.qui(po[0], jeu.partie.an())[2]]) if po.size() else "", L, {"grand": [600.0, 236.0 if e.has("court") and e.c.all(func(q): return q[1] <= 0.0) else 268.0]})
	actuel = "evenement"
	jeu.partie.retenue = jeu.partie.reglage("pause", true)

func _petit(b: Button) -> Button:
	b.size_flags_horizontal = Control.SIZE_SHRINK_END
	b.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	return b
## les habitants d'une ville aujourd'hui : le meme nombre partout dans le jeu
func habitants_de(i: int) -> float:
	var v: Dictionary = jeu.li.villes[i]
	return hab.get(v.nom, jeu.li.pop[i]) * jeu.li.pop[i] / maxf(1.0, v.pop0)

var rangs := {}
func habitants_nom(n: String) -> float:
	if not jeu.partie.en_jeu or jeu.li == null or jeu.li.pop.is_empty(): return hab.get(n, 0)
	if rangs.is_empty(): for i in jeu.li.villes.size(): rangs[jeu.li.villes[i].nom] = i
	return habitants_de(rangs[n]) if rangs.has(n) else float(hab.get(n, 0))

## --- les sponsors ---
var pb := {}
func _etat_pub() -> String:
	var o: Dictionary = jeu.li.pub.d()
	var n: int = o.contrats.size(); var k: int = o.offres.size()
	return ("%d contrat%s" % [n, "s" if n > 1 else ""] if n else "Aucun contrat") + (", %d proposition%s" % [k, "s" if k > 1 else ""] if k else "")
func sponsors() -> void:
	var pu: Node = jeu.li.pub
	var o: Dictionary = pu.d()
	var L := []
	for c in o.contrats:
		var l: Dictionary = jeu.li.ligne(c.l)
		if l.is_empty(): continue
		var t: Array = pu.tenue(int(c.m), l, int(c.f), c)
		L.append(P.rangee([P.photo(P.vignette("pub%d" % int(c.m)), 168, 42, 8.0), P.large(P.colonne([P.texte("%s, %s" % [l.nom, String(pu.FORMES[int(c.f)]).to_lower()], 13, 1), P.texte("%s par mois, encore %d mois" % [P.eur(c.paye), maxi(0, int(c.fin) - int(jeu.partie.g.mois))], 12, 0, P.S)], 1)), P.texte(t[1] if t[0] else "Il manque : " + t[1], 12, 1, Color("2c7345") if t[0] else P.R)], 12))
	if o.contrats.size():
		L.append(P.jauge("Bus avec affiche", pu.part_bus(), P.R if pu.part_bus() > 0.34 else P.VE))
		L.append(P.note("Au-delà d’un bus sur trois, les villes se lassent." if pu.part_bus() <= 0.34 else "Trop d’affiches : ta réputation baisse dans les villes traversées."))
	if o.offres.size():
		if L.size(): L.append(P.ligne())
		L.append(P.titre("Propositions"))
		for q in o.offres:
			var m := int(q.m)
			L.append(P.rangee([P.photo(P.vignette("pub%d" % m), 168, 42, 8.0), P.large(P.colonne([P.texte(pu.MARQUES[m][0], 13, 1), P.texte(pu.MARQUES[m][3], 12, 0, P.S, true)], 1)), _petit(P.bouton("Voir l’offre", func(): pb = {"m": m, "l": 0, "f": 1 if m == 6 else 0, "a": 2}; ouvrir("offre_pub")))], 12))
	if L.is_empty(): L.append(P.note("Aucune marque pour l’instant. Avec deux lignes et trois bus, elles commencent à t’écrire."))
	cadre.montrer("sponsors", "Les sponsors", "%s reçus en tout" % P.eur(o.total), L, {"grand": [600.0, 330.0], "pied": P.bouton("Retour", func(): onglet_co = "gest"; ouvrir("compagnie"), 2)})
func offre_pub() -> void:
	var pu: Node = jeu.li.pub
	var Q: Array = pu.lignes_ok().filter(func(l): return pu.contrat(l.id).is_empty())
	var m: int = pb.m
	var L := [P.rangee([P.photo(P.vignette("pub%d" % m), 224, 56, 10.0), P.large(P.colonne([P.texte(pu.MARQUES[m][0], 16, 2), P.texte("Elle demande : %s." % (String(pu.MARQUES[m][3]).left(1).to_lower() + String(pu.MARQUES[m][3]).substr(1)), 12.5, 0, P.T, true)], 3))], 14)]
	if Q.is_empty():
		L.append(P.note("Toutes tes lignes de bus ont déjà une affiche."))
		cadre.montrer("offre_pub", "Proposition", "", L, {"grand": [600.0, 330.0], "pied": P.bouton("Retour", func(): ouvrir("sponsors"), 2)})
		return
	pb.l = posmod(int(pb.l), Q.size())
	var l: Dictionary = Q[pb.l]
	var t: Array = pu.tenue(m, l, pb.f)
	L.append(P.op("Ligne", P.rangee([P.bouton("‹", func(): pb.l -= 1; offre_pub(), 2, Q.size() < 2), P.texte(l.nom, 13.5, 1), P.bouton("›", func(): pb.l += 1; offre_pub(), 2, Q.size() < 2)], 10)))
	L.append(P.op("Affiche", P.choix([[0, "Bandeau"], [1, "Flanc"], [2, "Bus entier"]], pb.f, func(v): pb.f = v; offre_pub())))
	L.append(P.op("Durée", P.choix([[1, "1 an"], [2, "2 ans"], [3, "3 ans"]], pb.a, func(v): pb.a = v; offre_pub())))
	L.append(P.coche(t[0], "Condition sur cette ligne", t[1]))
	var pi := P.rangee([P.large(P.colonne([P.texte(P.eur(pu.offre(m, l, pb.f)) + " par mois", 16, 2), P.texte(["Tant que la condition est tenue", "Seulement l’été", "Seulement l’hiver"][1 if m == 2 else 2 if m == 7 else 0], 12, 0, P.S)], 0)), P.bouton("Retour", func(): ouvrir("sponsors"), 2), P.bouton("Signer", func(): pu.signer(m, l, pb.f, pb.a); ouvrir("sponsors"), 1, not t[0])], 12)
	cadre.montrer("offre_pub", "Proposition", "", L, {"grand": [600.0, 330.0], "pied": pi})

## --- le bilan de l'annee ---
func bilan_an(b: Dictionary) -> void:
	var g: Dictionary = jeu.partie.g
	var L := [P.chiffres([[_signe(b.res), "résultat de l’année", _coul(b.res)], [P.nb(b.voy), "voyageurs" + (", %s avant" % P.nb(b.voy0) if b.voy0 > 0 else "")], [str(int(b.villes)), "villes desservies" if b.villes > 1 else "ville desservie"]])]
	var R := []
	for q in b.bien: R.append(P.coche(true, q))
	for q in b.mal: R.append(P.rangee([P.texte("!", 15, 2, P.R), P.texte(q, 12.5, 0, P.T, true)], 12))
	if R.is_empty(): R.append(P.note("Une année tranquille."))
	L.append(P.rangee([P.large(P.colonne(R, 6), 1.25), P.large(P.colonne([P.titre("Argent, mois par mois"), _courbe(g.hist)], 5))], 18))
	L.append(P.titre("Où mettre l’argent cette année ?"))
	var C := []
	for q in jeu.li.pro.budgets():
		var cher: bool = q[1] > g.argent and q[1] > 0.0
		var x := P.nu(func():
			if q[1] > 0.0: jeu.partie.payer(q[1], "event")
			(q[3] as Callable).call()
			cadre.fermer(), P.boite(Color("f2ecdc"), 10, P.F, 1), P.boite(Color("efe0bd"), 10, P.G, 2))
		x.disabled = cher
		P.garnir(x, P.colonne([P.rangee([P.large(P.texte(q[0], 13, 2, P.T, true)), P.texte(P.eur(q[1]) if q[1] > 0.0 else "Gratuit", 12.5, 1, P.R if cher else P.T if q[1] > 0.0 else Color("2c7345"))], 6), P.texte(q[2], 12, 0, P.S, true)], 2), [10, 7, 10, 7])
		x.custom_minimum_size.y = 66
		x.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		x.size_flags_stretch_ratio = 1.0
		C.append(x)
	L.append(P.rangee(C, 9))
	cadre.montrer("bilan_an", "Bilan de %d" % int(b.an), g.nom, L, {"grand": [640.0, 344.0]})
	actuel = "bilan_an"
	jeu.partie.retenue = jeu.partie.reglage("pause", true)

## on rouvre le jeu apres plusieurs heures : ou en etais-tu ?
func absence(h: float) -> void:
	var g: Dictionary = jeu.partie.g
	var L := [P.texte("Bon retour", 21, 2), P.texte("%s, %s. Tu étais parti %s." % [g.nom, jeu.partie.date(), "%d jours" % roundi(h / 24.0) if h >= 36.0 else "depuis hier" if h >= 18.0 else "%d heures" % roundi(h)], 14, 0, P.T, true)]
	L.append(P.chiffres([[P.eur(g.argent), "en caisse"], [str(g.lignes.size()), "lignes" if g.lignes.size() > 1 else "ligne"], [P.nb(g.voyageurs), "voyageurs"]]))
	var b: Array = jeu.li.his.but_proche()
	if b.size(): L.append(P.jauge("Ton but : " + String(b[0]), b[1]))
	for m in g.missions.filter(func(m): return m.e == "on").slice(0, 2): L.append(P.note("Mission : %s, reste %d mois." % [jeu.li.vie.texte(m), maxi(1, int(m.fin) - int(g.mois))]))
	L.append(P.bouton("Reprendre", cadre.fermer))
	cadre.montrer("absence", "Pendant ton absence", "", L, {"grand": [500.0, 232.0 + 26.0 * mini(2, g.missions.filter(func(m): return m.e == "on").size())]})
	actuel = "absence"
	jeu.partie.retenue = jeu.partie.reglage("pause", true)

## les trois parties gardees
func parties() -> void:
	var pa: Node = jeu.partie
	var L := []
	var Q: Array = pa.parties()
	for i in 3:
		var j: Dictionary = Q[i]
		if i: L.append(P.ligne())
		if j.is_empty():
			L.append(P.rangee([P.large(P.colonne([P.texte("Partie %d" % (i + 1), 14, 1, P.S), P.texte("Libre", 12, 0, P.S)], 1)), P.bouton("Commencer", func(): place_v = i + 1; nouvelle(), 2, false, 34)], 10))
			continue
		var an := 1900 + int(j.mois) / 12
		var b := P.bouton("Continuer", func(): cadre.fermer(); jeu.continuer(i + 1), 1, false, 34)
		var e := P.bouton("Effacer", func(): demande("Effacer cette partie ?", "%s, %d. Tu ne pourras pas la retrouver." % [j.nom, an], "La garder", "Effacer", func(): pa.effacer(i + 1); jeu.accueil.menu(); parties()), 2, false, 34)
		var vieux: bool = pa.perimee(j); b.visible = not vieux
		for x in [b, e]: x.size_flags_horizontal = Control.SIZE_SHRINK_END; x.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		var c := Panel.new()
		c.add_theme_stylebox_override("panel", P.boite(Color(j.get("couleur", "#2f5a3a")), 8))
		c.custom_minimum_size = Vector2(30, 30)
		c.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		L.append(P.rangee([c, P.large(P.colonne([P.texte(j.nom, 14, 1, P.T, true), P.texte("%d, sur l’ancienne carte" % an if vieux else "%d, niveau %d, %s, %s voyageurs" % [an, int(j.get("niveau", 1)), P.eur(j.argent), P.nb(j.get("voyageurs", 0))], 12, 0, P.S, true)], 1)), b, e], 10))
	cadre.montrer("parties", "Mes parties", "", L, {"grand": [600.0, 262.0]})
	actuel = "parties"
var place_v := 0

## la caisse est vide : la banque propose
func sauvetage() -> void:
	var ge: Node = jeu.li.ges
	var g: Dictionary = jeu.partie.g
	var l: Dictionary = ge.pire_ligne()
	var L := [P.texte("La caisse est vide depuis %d mois." % int(ge.d().rouge), 21, 2, P.T, true), P.texte("La banque te laisse douze mois. Choisis comment t’en sortir.", 14, 0, P.T, true)]
	L.append(P.rangee([P.large(P.colonne([P.texte("Emprunter cher", 14, 1), P.texte("100 000 € tout de suite, 125 000 € à rendre.", 12.5, 0, P.S, true)], 1)), P.bouton("Emprunter", func(): g.emprunt += 125000.0; g.argent += 100000.0; jeu.partie.change.emit(); cadre.fermer())], 12))
	if l.size(): L.append(P.rangee([P.large(P.colonne([P.texte("Céder une ligne", 14, 1), P.texte("%s, reprise %s." % [_bouts(l), P.eur(ge.prix_ligne(l))], 12.5, 0, P.S, true)], 1)), P.bouton("Céder", func(): ge.ceder(l); cadre.fermer(), 2)], 12))
	L.append(P.rangee([P.large(P.colonne([P.texte("Se débrouiller", 14, 1), P.texte("Vends des véhicules ou monte les billets.", 12.5, 0, P.S, true)], 1)), P.bouton("Fermer", cadre.fermer, 2)], 12))
	cadre.montrer("sauvetage", "Plan de sauvetage", "", L, {"grand": [540.0, 344.0]})
	actuel = "sauvetage"
func faillite() -> void:
	var g: Dictionary = jeu.partie.g
	cadre.montrer("faillite", "Faillite", "", [P.texte("Douze mois sans argent", 21, 2), P.texte("%s ferme ses portes en %s. Tu avais transporté %s voyageurs." % [g.nom, jeu.partie.date(), P.nb(g.voyageurs)], 14, 0, P.T, true), P.texte("L’État peut reprendre la compagnie une seule fois : il efface la dette et te laisse 60 000 €.", 14, 0, P.T, true) if not g.ges.get("repris", false) else P.note("L’État t’a déjà aidé une fois."), P.rangee([P.bouton("Nouvelle partie", func(): cadre.fermer(); jeu.accueillir(); nouvelle(), 2), P.bouton("Accepter l’aide de l’État", func(): g.ges.repris = true; g.ges.rouge = 0; g.argent = 60000.0; g.emprunt = 0.0; jeu.partie.change.emit(); cadre.fermer(), 1, g.ges.get("repris", false))])], {"grand": [500.0, 270.0], "fixe": true})
	actuel = "faillite"

## l'image d'un arret : le vehicule qui y passe, jamais un omnibus a chevaux en l'an 2000 ; une gare montre son propre batiment
func _image_arret(a: Dictionary) -> String:
	if a.has("gare"):
		var k: String = jeu.li.rail.ga.modele(a)
		if P.a_vignette("g_" + k): return "g_" + k
		return "g_h2riviera"
	for l in jeu.partie.g.lignes:
		if not a.id in l.arrets: continue
		for v in jeu.li.vehicules_de(l.id): if P.a_vignette("b_" + String(v.v)): return "b_" + String(v.v)
	var b: String = jeu.li.meilleur_bus(false)
	return "l_arret" if jeu.partie.an() < 1935 or not P.a_vignette("b_" + b) else "b_" + b

## un niveau gagne : une seule chose nouvelle, montree en image
func niveau() -> void:
	var i := int(jeu.partie.g.niveau)
	var n: Array = jeu.partie.NIVEAUX[i - 1]
	var ch := P.colonne([P.texte("Niveau %d" % i, 12.5, 0, P.S), P.texte(n[0], 21, 2, P.T, true), P.texte("Tu gagnes : %s." % (String(n[3]).left(1).to_lower() + String(n[3]).substr(1)), 14, 0, P.T, true)] + ([P.texte(jeu.li.cha.RAISON[i], 12.5, 0, P.S, true)] if jeu.li.cha.RAISON.has(i) else []) + [P.bouton("Continuer", cadre.fermer)], 9)
	ch.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	cadre.montrer("niveau", "Niveau gagné", "", [P.rangee([P.photo(P.vignette(n[4]), 230, 170, 10.0), P.large(ch)], 18)], {"grand": [560.0, 246.0]})
	actuel = "niveau"

## l'an 2000 : le siecle en huit images, avec ce que le joueur a fait de chaque chapitre
func fin_siecle() -> void:
	var g: Dictionary = jeu.partie.g
	var T := []
	for i in 8:
		var c: Array = jeu.partie.CHAPITRES[i]
		var f: Dictionary = g.objectifs.get(str(i), {})
		var n: int = range(5).filter(func(k): return f.has(str(k))).size()
		T.append(P.tuile(_image_chapitre(c[2]), c[1], "%d sur 5" % n, func(): pass, n == 0, 42))
	var L := [P.chiffres([[P.nb(g.voyageurs), "voyageurs", P.T], [str(jeu.li.his.nb_villes()), "villes desservies" if jeu.li.his.nb_villes() > 1 else "ville desservie", P.T], [str(g.lignes.size()), "lignes" if g.lignes.size() > 1 else "ligne", P.T], [P.eur(g.argent), "en caisse", P.T]]), P.grille(4, T, 7)]
	var pj: String = jeu.li.cha.projet()
	if pj: L.append(P.texte(pj, 13, 0, P.T, true))
	L.append(P.rangee([P.large(P.bouton("Voir le film du siècle", func(): cadre.fermer(); jeu.li.car.film(); actuel = "film", 2)), P.large(P.bouton("Continuer jusqu’en 2070", cadre.fermer))], 9))
	cadre.montrer("siecle", "Un siècle de voyages", g.nom, L, {"grand": [640.0, 398.0]})
	actuel = "siecle"
	jeu.partie.retenue = jeu.partie.reglage("pause", true)
	jeu.partie.change.emit()

func fin_scenario(ok: bool, s: Array) -> void:
	var L := [P.texte("Scénario réussi" if ok else "Le temps est écoulé", 21, 2), P.texte("%s, en %s." % [s[1], jeu.partie.date()], 14, 0, P.T, true), P.kv([["Voyageurs", P.nb(jeu.partie.g.voyageurs)], ["En caisse", P.eur(jeu.partie.g.argent)]]), P.rangee([P.bouton("Retour à l’accueil", func(): cadre.fermer(); jeu.accueillir(), 2), P.bouton("Continuer ma partie", cadre.fermer)])]
	cadre.montrer("fin", s[1], "", L, {"grand": [470.0, 300.0]})
	jeu.partie.retenue = jeu.partie.reglage("pause", true)

func sncf() -> void:
	var f := func(k: String): cadre.fermer(); jeu.li.his.choisir(k)
	var L := [P.texte("1er janvier 1938", 12.5, 0, P.S), P.texte("Quelle sera ta place ?", 21, 2), P.texte("Les compagnies sont réunies. Les autocars privés, eux, restent tes concurrents.", 14, 0, P.T, true), P.ligne(),
		P.texte("Directeur de région : 400 000 € pour moderniser, et des recettes en hausse de 8 % grâce au réseau national.", 13, 0, P.T, true), P.bouton("Entrer à la SNCF", f.bind("region")), P.ligne(),
		P.texte("Rester indépendant : l’État te verse 900 000 € de dédommagement, sans autre aide.", 13, 0, P.T, true), P.bouton("Garder ma compagnie", f.bind("libre"), 3)]
	cadre.montrer("sncf", "La création de la SNCF", "", L, {"grand": [520.0, 340.0], "ecart": 7})
	actuel = "sncf"
	jeu.partie.retenue = jeu.partie.reglage("pause", true)
	jeu.partie.change.emit()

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
	jeu.partie.retenue = jeu.partie.reglage("pause", true)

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
	if jeu.scene.ouvrir(i, chapitre.bind(i)): return
	var c: Array = jeu.partie.CHAPITRES[i]
	var L := [P.texte(c[3], 14, 0, P.T, true)]
	for t in c[4]: L.append(P.coche(false, t))
	L.append(P.bouton("En route", func():
		cadre.fermer()
		if i == 3 and jeu.partie.g.get("sncf", "") == "": sncf()))
	cadre.montrer("chapitre", c[1], "Chapitre %d sur 8, en %d" % [i + 1, c[0]], L, {"grand": [500.0, 402.0], "im": _image_chapitre(c[2]), "h": 70, "ecart": 6})
	actuel = "chapitre"
	jeu.partie.retenue = jeu.partie.reglage("pause", true)
	jeu.partie.change.emit()
