extends Node
## Le monde libre : une partie a part ou tout est ouvert. Argent sans fin, tous les vehicules, l'annee que l'on veut, et un bouton Admin.
const P := preload("res://pieces.gd")
const PLACE := 4
const DEPARTS := ["Nice", "Paris", "Lyon", "Marseille", "Dijon", "Strasbourg", "Bordeaux", "Honfleur", "Briançon"]
const METEOS := [["clair", "Soleil"], ["nuages", "Nuages"], ["pluie", "Pluie"], ["orage", "Orage"], ["neige", "Neige"], ["brouillard", "Brouillard"]]
var jeu: Node3D
var onglet := "essai"
var famille := "Vapeur"
var ans := 1900
var depart := "Nice"
var occupe := false

func pa() -> Node: return jeu.partie
func existe() -> bool: return FileAccess.file_exists(pa().DOS + pa().nom_f(PLACE))

## --- depuis l'accueil ---
func ouvrir() -> void:
	var L := []
	if existe():
		L.append(P.rangee([P.large(P.texte("Ton monde libre t’attend.", 14, 1, P.T, true)), P.bouton("Continuer", func(): jeu.cadre.fermer(); jeu.continuer(PLACE))], 10))
		L.append(P.ligne())
	L.append(P.titre("L’année de départ"))
	L.append(P.choix([[1900, "1900"], [1920, "1920"], [1935, "1935"], [1950, "1950"], [1965, "1965"], [1981, "1981"], [2000, "2000"], [2026, "2026"]], ans, func(k): ans = k; ouvrir(), true))
	L.append(P.titre("La ville de départ"))
	var V := []
	for n in DEPARTS:
		if jeu.monde.infos.villes.any(func(v): return v[0] == n): V.append(P.bouton(n, func(): depart = n; ouvrir(), 1 if depart == n else 2, false, 32))
	L.append(P.grille(4 if V.size() in [7, 8] else 5, V, 6))
	L.append(P.note("Argent illimité, tous les véhicules et tous les outils. Tes autres parties ne changent pas."))
	jeu.cadre.montrer("monde_libre", "Monde libre", "", L, {"grand": [600.0, 330.0], "ecart": 8, "pied": P.rangee([P.bouton("Retour", jeu.cadre.fermer, 2), P.bouton("Recommencer un monde" if existe() else "Commencer", nouveau)])})

func nouveau() -> void:
	pa().effacer(PLACE)
	pa().place = PLACE
	jeu.cadre.fermer()
	await jeu.commencer({"comp": "libre", "nom": "Monde libre", "couleur": "#2f6fb5", "mode": "libre", "diff": 0, "admin": true, "niveau": 20, "xp": 80000.0, "mois": (ans - 1900) * 12 + 5, "lecon": 99, "sncf": "libre"})
	aller(depart)

func aller(n: String) -> void:
	for v in jeu.monde.infos.villes: if v[0] == n: jeu.voir(v[1], v[2], clampf(float(v[4]) * 1.2, 420.0, 1200.0))

## --- le bouton Admin, dans le jeu ---
func panneau() -> void:
	if not pa().admin(): return
	var L := []
	match onglet:
		"essai": L = _essai()
		"monde": L = _monde()
		"villes": L = _villes()
	jeu.cadre.montrer("admin" + onglet + (famille if onglet == "essai" else ""), "Admin", pa().date(), L, {"grand": [640.0, 342.0], "onglets": [["essai", "Essayer"], ["monde", "Mon monde"], ["villes", "Aller à"]], "onglet": onglet, "choisir": func(k): onglet = k; panneau()})
	jeu.panneaux.actuel = "admin"

func _essai() -> Array:
	var li: Node3D = jeu.li
	var L := [P.choix([["Vapeur", "Vapeur"], ["Diesel", "Diesel"], ["Électrique", "Électrique"], ["Autorails", "Autorails"], ["route", "Bus, trams"], ["autos", "Autos"]], famille, func(k): famille = k; panneau(), true)]
	var T := []
	if famille == "autos":
		var G: Array = li.sim.get("garage", []).duplicate()
		G.sort_custom(func(a, b): return int(a.y) < int(b.y))
		for q in G: T.append(P.tuile(P.vignette("a_" + q.id), q.n, "%d, %d km/h" % [int(q.y), int(q.v)], func():
			pa().g.auto15 = q.id
			jeu.panneaux.depart_auto(), false, 46.0))
	elif famille == "route":
		for v in li.sim.rveh:
			if v.get("m", "route") != "route" or v.has("cg"): continue
			T.append(P.tuile(P.vignette("x_b_" + v.id if P.a_vignette("x_b_" + v.id) else "b_" + v.id), v.n, "%d, %d km/h" % [int(v.y), int(v.vmax)], essayer.bind(v.id, false), false, 46.0))
	else:
		for v in li.sim.veh:
			if v.k != "loco" or jeu.panneaux._famille_t(v) != famille: continue
			T.append(P.tuile(jeu.panneaux._vig_v(v.id), v.n, "%d, %d km/h" % [int(v.y), int(v.vmax)], essayer.bind(v.id, true), false, 46.0))
	L.append(P.note("Touche un véhicule : tu es tout de suite aux commandes." if famille != "autos" else "Touche une auto : puis la rue où tu veux partir."))
	L.append(P.grille(4, T, 7))
	return L

func _monde() -> Array:
	var g: Dictionary = pa().g
	var an: int = pa().an()
	var L := [P.titre("L’année")]
	L.append(P.choix([[1900, "1900"], [1920, "1920"], [1935, "1935"], [1950, "1950"], [1965, "1965"], [1981, "1981"], [2000, "2000"], [2026, "2026"], [2050, "2050"]], an, func(k): changer_an(k), true))
	L.append(P.rangee([P.bouton("10 ans plus tôt", changer_an.bind(maxi(1900, an - 10)), 2, an <= 1900, 32), P.bouton("1 an plus tôt", changer_an.bind(an - 1), 2, an <= 1900, 32), P.bouton("1 an plus tard", changer_an.bind(an + 1), 2, an >= 2070, 32), P.bouton("10 ans plus tard", changer_an.bind(mini(2070, an + 10)), 2, an >= 2070, 32)], 6))
	L.append(P.reglage("Rester dans cette année", "Les mois ne passent plus", P.choix([[false, "Non"], [true, "Oui"]], g.get("fige", false), func(k): g.fige = k; panneau())))
	L.append(P.titre("Le temps qu’il fait"))
	L.append(P.choix(METEOS, g.get("meteo", "clair"), func(k): g.meteo = k; g.meteo_fixe = k; panneau(), true))
	L.append(P.titre("L’heure"))
	var h: float = jeu.temps.heure * 24.0
	var pres := 12
	for q in [6, 9, 12, 16, 20, 23]: if absf(q - h) < absf(pres - h): pres = q
	L.append(P.choix([[6, "Aube"], [9, "Matin"], [12, "Midi"], [16, "Après-midi"], [20, "Soir"], [23, "Nuit"]], pres, func(k): jeu.temps.heure = k / 24.0; panneau(), true))
	L.append(P.titre("L’argent et les outils"))
	L.append(P.reglage("Argent illimité", "Sinon, tu gardes ce que tu as en caisse", P.choix([[false, "Non"], [true, "Oui"]], g.get("infini", true), _argent)))
	L.append(P.reglage("Tous les véhicules", "Sinon, seulement ceux de l’année", P.choix([[false, "Non"], [true, "Oui"]], g.get("tous", true), func(k): g.tous = k; panneau())))
	return L

func _argent(k: bool) -> void:
	pa().g.infini = k
	if not k: pa().g.argent = 5000000.0
	pa().change.emit()
	panneau()

func _villes() -> Array:
	var V: Array = jeu.li.villes.duplicate()
	V.sort_custom(func(a, b): return a.rang < b.rang if a.rang != b.rang else a.nom.naturalnocasecmp_to(b.nom) < 0)
	var T := []
	for v in V:
		var b := P.bouton(v.nom, func(): jeu.cadre.fermer(); aller(v.nom), 2, false, 32)
		b.clip_text = true
		b.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
		b.custom_minimum_size.x = 0
		T.append(b)
	return [P.grille(3, T, 6)]

func changer_an(y: int) -> void:
	pa().aller_an(y)
	# les villes ont la taille de cette annee
	var li: Node3D = jeu.li
	for t in li.villes.size(): li.pop[t] = minf(li._plein(t) * 0.98, li.villes[t].pop0 * pow(1.0015, int(pa().g.mois)))
	jeu.dire("Nous sommes en %d" % y, "bon")
	panneau()

## --- essayer un vehicule : la ligne se construit toute seule, puis on est aux commandes ---
func _wagon(loco: Dictionary) -> String:
	var i: String = loco.id
	var d := {"tgv": "vt", "tgva": "vta", "tgvdx": "vdd", "tgv001": "v3", "tgvr": "vr"}
	if d.has(i) and jeu.li.fiches.has(d[i]): return d[i]
	var r := "v1"; var y := 0.0
	for v in jeu.li.sim.veh:
		if v.k != "wag" or v.get("cg", "") != "pax" or String(v.id).begins_with("y") or String(v.id).begins_with("x") or v.get("cap", 0) < 30 or v.y > loco.y: continue
		if v.y >= y: r = v.id; y = v.y
	return r

func essayer(id: String, fer: bool) -> void:
	if occupe: return
	occupe = true
	jeu.cadre.fermer()
	jeu.barre.dire("Ton véhicule arrive…", 6.0)
	var v := await _preparer(id, fer)
	occupe = false
	if v.is_empty(): jeu.dire("Impossible de poser une ligne ici : essaie depuis une autre ville", "mal"); return
	jeu.poste.monter(v)

func _preparer(id: String, fer: bool) -> Dictionary:
	var li: Node3D = jeu.li
	var g: Dictionary = pa().g
	var cle := "essai_fer" if fer else "essai_bus"
	var l := {}
	for q in g.lignes: if int(q.id) == int(g.get(cle, -1)): l = q
	var ici: int = _pres()
	if l.is_empty():
		var p := {}
		if fer:
			var A: Dictionary = li.villes[ici]
			var R := range(li.villes.size()).filter(func(i): return i != ici and li.villes[i].rang <= 2)
			var de := Vector2(A.x, A.z)
			R.sort_custom(func(a, b): return absf(Vector2(li.villes[a].x, li.villes[a].z).distance_to(de) - 2600.0) < absf(Vector2(li.villes[b].x, li.villes[b].z).distance_to(de) - 2600.0))
			for b in R.slice(0, 6):
				var fin := []
				WorkerThreadPool.add_task(func(): var r: Dictionary = li.rail.plan_express(ici, b); fin.append.call_deferred(r))
				while fin.is_empty(): await get_tree().process_frame
				p = fin[0]
				if p.get("ok", false): break
			if not p.get("ok", false): return {}
			l = li.rail.construire_express(p)
		else:
			p = li.plan_express(ici, ici)
			if not p.get("ok", false): return {}
			l = li.construire_express(p)
		g[cle] = int(l.id)
		await get_tree().process_frame
	# le vehicule d'avant laisse sa place
	for v in li.vehicules_de(l.id).duplicate(): li.vendre(v)
	await get_tree().process_frame
	var f: Dictionary = li.fiches[id]
	var v := {}
	if fer:
		if f.get("elec", false): for q in li.rail.voies_de(l): if not q.elec: li.rail.electrifier(q)
		var cons := [id]
		if not f.get("cap", 0): for i in 4: cons.append(_wagon(f))
		while cons.size() > 1 and li.rail.infos(cons).long > li.rail.LONG - 6.0: cons.pop_back()
		li.rail.acheter(l, cons)
	else: li.acheter(l, id)
	var L: Array = li.vehicules_de(l.id)
	if L.is_empty(): return {}
	v = L[-1]
	for i in 240:
		if li.vif.has(v.id): break
		await get_tree().process_frame
	return v if li.vif.has(v.id) else {}

func _pres() -> int:
	var b := 0; var bd := 1e18
	for i in jeu.li.villes.size():
		var v: Dictionary = jeu.li.villes[i]
		var d := Vector2(v.x - jeu.cible.x, v.z - jeu.cible.z).length()
		if v.rang <= 2 and d < bd: bd = d; b = i
	return b
