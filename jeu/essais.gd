extends Node
## Photos et controles automatiques, faits par GitHub avant chaque envoi.
var jeu: Node3D
var t_att := 0
func attendre() -> void:
	for i in 12: await get_tree().process_frame
	var n = 0
	t_att = Time.get_ticks_msec()
	while (not jeu.monde.charge() or jeu.monde.det_n or jeu.monde.deco_n) and n < 900:
		n += 1
		await get_tree().process_frame
	if n > 120: print("  ATTENTE %d images, %d ms : carte %s, maisons %d, decor %d, tuiles %d, manque %d" % [n, Time.get_ticks_msec() - t_att, jeu.monde.charge(), jeu.monde.det_n, jeu.monde.deco_n, jeu.monde.vis.size(), jeu.monde.manque.size()])
	for i in 4: await get_tree().process_frame

func photo(nom: String) -> void:
	if nom.begins_with("ui-") and jeu.cadre.visible and is_instance_valid(jeu.cadre.boite):
		var r: Rect2 = jeu.cadre.boite.get_global_rect()
		_ecrases(jeu.cadre.boite, r, nom)
		if not jeu.cadre.grand() and r.size.x > 246.0 or r.end.x > jeu.ui.size.x + 1.0 or r.end.y > jeu.ui.size.y + 1.0: print("CADRE DEBORDE ", nom, " ", r, " ecran ", jeu.ui.size)
	await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_jpg("/tmp/photos/%s.jpg" % nom, 0.9)
	print("PHOTO %s : %d triangles de sol et maisons, dessins %d, primitives %d, memoire video %.0f Mo" % [nom, jeu.monde.triangles(), RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME), RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME), RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_VIDEO_MEM_USED) / 1048576.0])

func jour() -> void: jeu.temps.heure = 0.42
func vue(nom: String, x: float, z: float, d: float, l := 0.0) -> void:
	jeu.mode = "carte"
	jeu.cible = Vector3(x, jeu.hauteur(x, z), z)
	jeu.dist = d
	jeu.lacet = l
	jour()
	await attendre()
	await photo(nom)

## combien pese chaque chose dans l'image : on la cache, on recompte
func _peser(lieu: String) -> void:
	jeu.set_process(false)
	var M: Node3D = jeu.monde
	var lire := func() -> int: return RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME)
	for i in 4: await get_tree().process_frame
	await RenderingServer.frame_post_draw
	var t0: int = lire.call()
	var G := {"ombres": [], "decor": [], "immeubles": [], "monuments": [], "sol": [], "maisons de loin": []}
	for q in M.deco_pret:
		if not M.deco_pret[q] is Array: continue
		if q % 8 == 2: for e in M.deco_pret[q][0]: G.decor.append(e[0])
		elif M.deco_pret[q][0].is_valid(): G.decor.append(M.deco_pret[q][0])
	for c in M.detail: for r in M.detail[c]: G.immeubles.append(r)
	for m in M._monuments(jeu.cam.position, 3000.0): if m.i.is_valid(): G.monuments.append(m.i)
	for k in M.vis:
		var d: Dictionary = M.vis[k]
		for g in d.grp: G["maisons de loin"].append(d.grp[g])
		for r in d.inst: if not r in d.grp.values(): G.sol.append(r)
	var o := []
	for k in G:
		if k == "ombres": jeu.soleil.shadow_enabled = false
		for r in G[k]: RenderingServer.instance_set_visible(r, false)
		for i in 3: await get_tree().process_frame
		await RenderingServer.frame_post_draw
		var t: int = lire.call()
		o.append("%s %d" % [k, t0 - t])
		t0 = t
	print("POIDS ", lieu, " : ", ", ".join(o), ", reste ", t0)
	jeu.set_process(true)

## un essai en morceaux : chaque machine n'en fait qu'une partie
var suite := "tout"
func est(n: String) -> bool: return suite == "tout" or suite == n

func _interface() -> void:
	# chaque ecran de l'interface, a la taille du Xiaomi 15
	DisplayServer.window_set_size(Vector2i(2576, 1158))
	jeu.appliquer("taille", 0)
	for i in 6: await get_tree().process_frame
	print("INTERFACE ", jeu.accueil.size)
	if est("doigt") or est("ui"): await _doigts()
	if suite == "doigt": return
	var vues := [["ui-accueil", func(): pass], ["ui-nouvelle", func(): jeu.panneaux.nouvelle()], ["ui-scenarios", func(): jeu.panneaux.scenarios()], ["ui-reglages", func(): jeu.panneaux.reglages()]]
	for q in vues:
		if not est("ui"): break
		q[1].call()
		for i in 5: await get_tree().process_frame
		await photo(q[0])
		jeu.cadre.fermer()
	jeu.commencer({"comp": "plm", "nom": "Compagnie du Sud", "couleur": "#2f8a4a", "mode": "histoire", "diff": 1})
	await attendre()
	if est("ui"): await photo("ui-chapitre")
	jeu.cadre.fermer()
	for i in 5: await get_tree().process_frame
	if est("ui"): await _ecrans()
	if est("ui"): await _transports()
	if est("trains"): await _trains()
	if est("chantier"):
		await _chantier()
		await _dix_arrets()
		await _cables()
	if est("vie"): await _vie()
	if est("poste"): await _poste()
	jeu.regler_taille(0)
	DisplayServer.window_set_size(Vector2i(1200, 540))
	for i in 4: await get_tree().process_frame

func _ecrans() -> void:
	await photo("ui-jeu")
	for k in ["construire", "lignes", "vehicules", "histoire", "missions", "compagnie", "carte", "notifications", "reglages"]:
		jeu.panneaux.ouvrir(k)
		for i in 5: await get_tree().process_frame
		await photo("ui-" + ("reglages2" if k == "reglages" else k))
		jeu.cadre.fermer()
	for q in [1902, 1938, 1972, 1999]:
		g_().mois = (q - 1900) * 12
		jeu.panneaux.ouvrir("garage")
		for i in 5: await get_tree().process_frame
		await photo("ui-garage-%d" % q)
		jeu.cadre.fermer()
	for q in [0, 5]:
		jeu.panneaux.tuto(q)
		for i in 5: await get_tree().process_frame
		await photo("ui-tuto-%d" % q)
		jeu.cadre.fermer()
	jeu.photo_libre()
	for i in 5: await get_tree().process_frame
	await photo("ui-photo-libre")
	jeu.libre.free()
	jeu.libre = null
	jeu.ui.visible = true
	jeu.barre.visible = true
	g_().mois = 0
	jeu.temps.set_process(true)
	# le ciel : matin, soir, nuit, pluie, neige
	for q in [["matin", 0.24, "clair"], ["soir", 0.745, "clair"], ["nuit", 0.0, "clair"], ["pluie", 0.5, "pluie"], ["neige", 0.45, "neige"], ["brouillard", 0.5, "brouillard"]]:
		jeu.temps.heure = q[1]
		g0_()["meteo"] = q[2]
		jeu.voir(14000, 5200, 520.0)
		await attendre()
		for i in 60:
			jeu.temps._process(0.2)
			jeu.temps.heure = q[1]
		await photo("temps-" + q[0])
		if q[0] == "nuit":
			# les phares sur la route, vus de pres
			for e in [["temps-phares", 95.0], ["temps-phares2", 45.0]]:
				jeu.voir(24050, 18620, e[1])
				await attendre()
				for i in 40:
					jeu.temps._process(0.2)
					jeu.temps.heure = 0.0
					await get_tree().process_frame
				await photo(e[0])
	jeu.temps.heure = 0.42
	g0_()["meteo"] = "clair"
	jeu.panneaux.ville = _iv("Paris")
	jeu.panneaux.ouvrir("fiche_ville")
	for i in 5: await get_tree().process_frame
	await photo("ui-ville")
	jeu.cadre.fermer()

## funiculaires et telepheriques a deux epoques
func _cables() -> void:
	var li: Node3D = jeu.li
	g_().argent = 9e6
	for an in [1912, 1960, 1996]:
		g_().mois = (an - 1900) * 12 + 6
		for c in li.cab.L:
			if not li.cab.ouvert(c) or (an != 1912 and c.k == "funi" and c.id != "montmartre"): continue
			jeu.cadre.fermer()
			jeu.cible = Vector3((c.x + c.x2) * 0.5, (c.h + c.h2) * 0.5, (c.z + c.z2) * 0.5)
			jeu.dist = c.L * 0.75 + 60.0
			jeu.lacet = atan2(c.x2 - c.x, c.z2 - c.z) + 1.1
			await attendre()
			jeu.cadre.fermer()
			var pire := 0.0
			for i in c.P.size():
				var s: float = c.L * i / (c.P.size() - 1)
				pire = maxf(pire, li.rail.haut(lerpf(c.x, c.x2, s / c.L), lerpf(c.z, c.z2, s / c.L)) - c.P[i])
			print("CABLE %s %d %s : sol au-dessus de la voie de %.1f m au pire" % [c.id, an, li.cab.nom_voiture(c), pire])
			await photo("cable-%s-%d" % [c.id, an])
			# de tout pres, sur une voiture
			li.cab.T[li.cab.L.find(c)] = c.L * 0.12 + 4.0
			await get_tree().process_frame
			await get_tree().process_frame
			var k0: int = li.cab.L.find(c)
			if li.cab.fixe[k0][2].size():
				jeu.cible = li.cab.derniere[k0] if li.cab.derniere.has(k0) else jeu.cible
				jeu.dist = 34.0
				await attendre()
				await photo("cabpres-%s-%d" % [c.id, an])
	jeu.panneaux.cable = li.cab.L[0]
	jeu.panneaux.ouvrir("fiche_cable")
	for i in 5: await get_tree().process_frame
	await photo("ui-cable")
	jeu.cadre.fermer()
	g_().mois = 0

## un trajet guide de Nice vers Villefranche : fleches sur la route, trait sur la petite carte
func _guide() -> void:
	if jeu.mode != "auto" or jeu.ai == null: print("GUIDE pas d'auto"); return
	var v: Dictionary = jeu.li.villes[_iv("Villefranche-sur-Mer")]
	var t := Time.get_ticks_msec()
	jeu.guider(Vector3(v.x, 0, v.z), "Villefranche-sur-Mer")
	print("GUIDE %d points, %.0f m, %d ms" % [jeu.ai.guide.size(), jeu.ai.g_reste, Time.get_ticks_msec() - t])
	jeu.vue_int = false
	await attendre()
	await photo("guide-dehors")
	jeu.vue_int = true
	await attendre()
	await photo("guide-dedans")
	jeu.panneaux.guide = true
	jeu.panneaux.ouvrir("carte")
	for i in 5: await get_tree().process_frame
	await photo("ui-carte-guide")
	jeu.cadre.fermer()
	jeu.panneaux.guide = false
	jeu.ai.lacher()

## les lecons : la fleche suit chaque geste jusqu'a la premiere ligne
func _lecons() -> void:
	var le: Control = jeu.lecons
	jeu.cadre.fermer()
	var L0: Array = g_().lignes
	g_().lignes = []
	g_().lecon = 1
	jeu.dist = 900.0
	var v: Dictionary = jeu.li.villes[_iv("Paris")]
	jeu.cible = Vector3(v.x, 0, v.z)
	await attendre()
	for i in 12: await get_tree().process_frame
	await photo("lecon-1")
	jeu.panneaux.ouvrir("construire")
	for i in 12: await get_tree().process_frame
	await photo("lecon-2")
	jeu.panneaux.outil_pris("link", 1)
	jeu.outils.mode = "bus"
	for i in 12: await get_tree().process_frame
	await photo("lecon-3")
	jeu.outils.ex_a = _iv("Paris")
	jeu.panneaux.rafraichir()
	for i in 12: await get_tree().process_frame
	await photo("lecon-4")
	jeu.cadre.fermer()
	g_().lignes = L0
	for i in 12: await get_tree().process_frame
	g_().mois = maxi(1, int(g_().mois)); g_().lecon = 3
	for i in 12: await get_tree().process_frame
	await photo("lecon-5")
	print("LECONS etape ", le.n(), " visible ", le.visible)
	g_().lecon = 99

## le plan de reseau vu de tres loin, le chef de ligne et le grand texte
func _plan_chef() -> void:
	var li: Node3D = jeu.li
	var L0: Array = g_().lignes.duplicate(); var ar: float = g_().argent
	var ids := {}
	for n in ["Paris", "Rouen", "Reims", "Lyon", "Marseille", "Nice", "Orléans", "Tours", "Grenoble", "Dijon", "Toulon", "Le Havre", "Avignon"]:
		var i := _iv(n)
		if i < 0: continue
		var q: Dictionary = li.re.accrocher(li.villes[i].x, li.villes[i].z, 200.0)
		if q.size(): ids[n] = int(li.poser_arret(q, true).id)
	for c in [["Le Havre", "Rouen", "Paris"], ["Paris", "Lyon", "Marseille"], ["Paris", "Lyon", "Grenoble"], ["Tours", "Orléans", "Paris", "Reims"], ["Marseille", "Toulon", "Nice"]]:
		var S: Array = c.filter(func(n): return ids.has(n)).map(func(n): return ids[n])
		if S.size() > 1: li.nouvelle_ligne(S)
	jeu.cadre.fermer()
	jeu.cible = Vector3(15500, 0, 9500); jeu.dist = 17000.0; jeu.lacet = 0.0
	await attendre()
	for i in 12: await get_tree().process_frame
	await photo("ui-plan")
	print("PLAN lignes ", jeu.ui.plan.traits_.size(), " villes ", jeu.ui.plan.villes.size(), " visible ", jeu.ui.plan_vu)
	# le chef : une ligne debordee gagne un vehicule, une ligne vide en perd un
	var l: Dictionary = L0[0]
	g_().argent = 9e6
	l.chef = true
	for v in li.vehicules_de(l.id): v.an = li.pa.an()
	for i in l.arrets: li.arret(i).pax = 400.0
	var n0: int = li.vehicules_de(l.id).size()
	li._chef(l)
	var n1: int = li.vehicules_de(l.id).size()
	for i in l.arrets: li.arret(i).pax = 0.0
	for v in li.vehicules_de(l.id): v.q = 0.0; v.gain = -500.0
	l.gain = -900.0; l.chef_q = 0.0; l.chef_m = 0
	li._chef(l)
	print("CHEF vehicules %d puis %d puis %d" % [n0, n1, li.vehicules_de(l.id).size()])
	jeu.panneaux.ligne = l; jeu.panneaux.vue_l = "v"
	jeu.panneaux.ouvrir("fiche_ligne")
	for i in 5: await get_tree().process_frame
	await photo("ui-chef")
	jeu.appliquer("txt", 1.2)
	jeu.panneaux.vue_l = "b"
	jeu.panneaux.ouvrir("fiche_ligne")
	for i in 5: await get_tree().process_frame
	await photo("ui-texte-grand")
	jeu.panneaux.onglet_re = "cf"
	jeu.panneaux.ouvrir("reglages")
	for i in 5: await get_tree().process_frame
	await photo("ui-texte-reglages")
	jeu.panneaux.ouvrir("compagnie")
	for i in 5: await get_tree().process_frame
	await photo("ui-texte-compagnie")
	jeu.appliquer("txt", 1.0)
	jeu.cadre.fermer()
	for x in g_().lignes.duplicate(): if not x in L0: li.supprimer_ligne(x)
	g_().argent = ar

## les vingt histoires de villes : chaque lieu existe, chaque etape se calcule
func _maires() -> void:
	var ma: Node = jeu.li.mai
	var mal := []
	for n in ma.H:
		if jeu.li.his.ville(n).is_empty(): mal.append(n + " absente"); continue
		for k in 5:
			var e: Array = ma.H[n][1][k]
			if e[0] in ["lieu", "deux"]:
				for q in range(0, e[1].size(), 2): if ma._lieu(n, e[1][q]).x < 0.0: mal.append("%s : %s introuvable" % [n, e[1][q]])
			if e[0] in ["vers", "fer"] and jeu.li.his.ville(e[1][0]).is_empty(): mal.append("%s : %s absente" % [n, e[1][0]])
			var a: Array = ma.avance(n, k)
			if a.size() != 2: mal.append("%s etape %d" % [n, k])
	print("MAIRES %d villes, problemes %s" % [ma.H.size(), mal])
	ma.d().et = {"Paris": 1, "Nice": 4}; ma.d().choix = ["Rouen", "Amiens"]; ma.d().fait = ["Reims"]
	jeu.panneaux.ouvrir("villes")
	for i in 5: await get_tree().process_frame
	await photo("ui-villes")
	jeu.panneaux.ville = _iv("Paris")
	jeu.panneaux.ouvrir("fiche_ville")
	for i in 5: await get_tree().process_frame
	await photo("ui-ville-maire")
	ma.d().et = {}; ma.d().choix = []; ma.d().fait = []
	# un voyageur, le bureau d'etudes, l'essai d'un mois et les retards
	var li: Node3D = jeu.li
	var l: Dictionary = li.pub.lignes_ok()[0]
	jeu.panneaux.suivi = li.pro.voyageur(li.arret(l.arrets[0]))
	jeu.panneaux.ouvrir("trajet")
	for i in 5: await get_tree().process_frame
	await photo("ui-trajet")
	jeu.panneaux.evenement(li.pro.etude(2))
	for i in 5: await get_tree().process_frame
	await photo("ui-etudes")
	l.ret_a = {"n": 10.0, "trafic": 640.0, "foule": 310.0, "meteo": 120.0}
	jeu.panneaux.ligne = l
	jeu.panneaux.vue_l = "c"
	jeu.panneaux.ouvrir("fiche_ligne")
	for i in 5: await get_tree().process_frame
	await photo("ui-retards")
	li.pro.essayer(l)
	l.prix = 1.25
	jeu.panneaux.vue_l = "b"
	jeu.panneaux.ouvrir("fiche_ligne")
	for i in 5: await get_tree().process_frame
	await photo("ui-essai-mois")
	li.pro.revenir(l)
	g_().hist = range(13).map(func(i): return [i, 90000 + i * 1400 + (i % 4) * 900])
	li.pro._dresser()
	jeu.panneaux.bilan_an({"an": 1904, "res": 18400.0, "voy": 5210, "voy0": 3880, "villes": 3, "bien": ["Nogent-sur-Marne découvre ta compagnie", "Ligne 1 est ta meilleure ligne : 12 300 €"], "mal": ["140 voyageurs par mois renoncent, faute de place"]})
	for i in 5: await get_tree().process_frame
	await photo("ui-bilan")
	print("ESSAI revenu a %.2f" % l.prix)
	jeu.cadre.fermer()

## les sponsors : les trois affiches sur un bus, les cadres, un contrat tenu, un rate, la lassitude
func _sponsors() -> void:
	var li: Node3D = jeu.li
	var pu: Node3D = li.pub
	for n in ["Auron", "Isola", "Paris", "Nice", "Lyon", "Grenoble", "Chamonix-Mont-Blanc", "Chamonix"]:
		if _iv(n) >= 0: print("ALTITUDE ", n, " ", snappedf(jeu.hauteur(li.villes[_iv(n)].x, li.villes[_iv(n)].z), 0.1))
	var o: Dictionary = pu.d()
	var l: Dictionary = pu.lignes_ok()[0]
	var v: Dictionary = li.vehicules_de(l.id)[0]
	var m0: int = g_().mois; var d0: float = jeu.dist; var c0: Vector3 = jeu.cible; var la: float = jeu.lacet; var h0: float = jeu.temps.heure
	jeu.partie.vitesse = 0
	jeu.temps.heure = 0.42; g_().meteo = "clair"
	var k := 0
	for q in [[0, 0, "omni"], [1, 1, "omnimp"], [3, 2, "bus1"], [5, 0, "tn4"], [6, 1, "chausson"], [4, 2, "pr100"], [2, 1, "saurer"], [7, 0, "tram2"]]:
		v.v = q[2]
		k += 1
		o.contrats = [{"m": q[0], "l": l.id, "f": q[1], "paye": 100.0, "fin": 9999, "rate": 0, "bon": 0, "tot": 0, "pan": 0, "gagne": 0.0}]
		li._cacher(v.id)
		var p: Array = li.position_de(v)
		if p.is_empty(): print("AFFICHE sans bus"); break
		jeu.cible = p[0] + Vector3(0, 1.4, 0)
		jeu.dist = 15.0
		jeu.lacet = PI / 2.0 - atan2(p[1].x, p[1].z) + 0.35
		await attendre()
		await photo("pub-%d" % k)
		var me: Dictionary = pu.mesures.get(String(v.v), {})
		print("AFFICHE ", v.v, " ", pu.FORMES[q[1]], " long %.1f demi-largeur %.2f haut %.2f" % [me.get("lo", 0), me.get("la", 0), me.get("ht", 0)])
	o.contrats = []
	li._cacher(v.id)
	v.v = "omni"
	jeu.dist = d0; jeu.cible = c0; jeu.lacet = la; jeu.temps.heure = h0
	# les cadres
	o.offres = [{"m": 0, "fin": 9999}, {"m": 4, "fin": 9999}]
	o.mois = [4200.0, 4500.0, 3900.0]
	jeu.panneaux.pb = {"m": 4, "l": 0, "f": 1, "a": 2}
	jeu.panneaux.ouvrir("offre_pub")
	for i in 5: await get_tree().process_frame
	await photo("ui-offre-pub")
	pu.signer(4, l, 1, 2)
	jeu.panneaux.ouvrir("sponsors")
	for i in 5: await get_tree().process_frame
	await photo("ui-sponsors")
	jeu.panneaux.onglet_co = "gest"
	jeu.panneaux.ouvrir("compagnie")
	for i in 5: await get_tree().process_frame
	await photo("ui-gestion")
	jeu.cadre.fermer()
	# deux ans de contrat tenu, puis un contrat impossible
	var x0: float = g_().argent
	for i in 25: g_().mois += 1; pu.mois()
	print("SPONSOR tenu : gagne %d, contrats restants %d, fidele %s, cadre %s" % [g_().argent - x0, o.contrats.size(), o.fideles, jeu.panneaux.actuel])
	jeu.cadre.fermer()
	pu.signer(7, l, 0, 1)
	for i in 4: g_().mois += 1; pu.mois()
	print("SPONSOR rate : contrats restants ", o.contrats.size())
	pu._decorer(1, l)
	var a: Dictionary = li.arret(l.arrets[0])
	jeu.cible = Vector3(a.x, a.y + 1.0, a.z); jeu.dist = 22.0; jeu.lacet = atan2(a.dz, -a.dx) + 0.5
	jeu.temps.heure = 0.42
	await attendre()
	await photo("pub-arret")
	jeu.dist = d0; jeu.cible = c0; jeu.lacet = la; jeu.temps.heure = h0
	o.offres = []; g_().mois = m0; g_().argent = 90000.0
	jeu.partie.vitesse = 1

## les dix arrets, poses cote a cote dans une vraie rue
func _dix_arrets() -> void:
	var li: Node3D = jeu.li
	jeu.cadre.fermer()
	var ar: Node3D = li.arr
	var v: Dictionary = li.villes[_iv("Rambouillet")]
	var q: Dictionary = li.re.accrocher(v.x + v.Rs * 1.35, v.z, 900.0)
	var K := ["potelet", "disque", "village", "beton", "tole", "vitre", "kiosque", "double", "quai", "routiere"]
	g_().argent = 9e6
	for k in K:
		var a: Dictionary = li.poser_arret(q)
		a.mod = k
		ar.maj()
		jeu.cible = Vector3(a.x, a.y, a.z)
		jeu.dist = 24.0 if k in ["quai", "routiere", "double"] else 13.0
		jeu.lacet = atan2(a.dz, -a.dx) + 0.5
		g_().meteo = "clair"
		var c0 := Vector3(-a.dz, 0, a.dx)
		jeu.cible = Vector3(a.x, a.y, a.z) + c0 * (li.re.largeur(int(a.e)) + 1.4)
		jeu.temps.heure = 0.42
		await attendre()
		jeu.cadre.fermer()
		await photo("arret-" + k)
		li.supprimer_arret(a)
	g_().niveau = 3; g_().xp = 2600.0
	var a: Dictionary = li.poser_arret(q)
	a.servi = true; a.pax = 80.0; a.perdus = 145.0
	jeu.panneaux.arret = a
	jeu.panneaux.ouvrir("fiche_arret")
	for i in 5: await get_tree().process_frame
	await photo("ui-arret-plein")
	jeu.panneaux.onglet_co = "obj"
	g_().xpd = {"Voyageurs satisfaits": 640.0, "Villes reliées": 480.0, "Lignes à l’heure": 700.0, "Missions réussies": 780.0}
	jeu.panneaux.ouvrir("compagnie")
	for i in 5: await get_tree().process_frame
	await photo("ui-niveau")
	jeu.panneaux.onglet_co = "gest"
	jeu.panneaux.ouvrir("compagnie")
	for i in 5: await get_tree().process_frame
	await photo("ui-gestion")
	jeu.li.ges.d().rouge = 3
	jeu.panneaux.sauvetage()
	for i in 5: await get_tree().process_frame
	await photo("ui-sauvetage")
	jeu.panneaux.faillite()
	for i in 5: await get_tree().process_frame
	await photo("ui-faillite")
	jeu.li.ges.d().rouge = 0
	jeu.panneaux.niveau()
	for i in 5: await get_tree().process_frame
	await photo("ui-niveau-gagne")
	jeu.cadre.fermer()
	g_().niveau = 20

## routes, electrification, gare agrandie, lieux
func _chantier() -> void:
	var li: Node3D = jeu.li
	while not li.re.pret or not li.rail.pret or li.ind.L.is_empty(): await get_tree().process_frame
	g_().argent = 9e7
	g_().niveau = 20
	# des routes entre villages voisins, au hasard
	var ok := 0; var non := {}; var km := 0.0; var pire := 0; var relie := 0; var faits := 0
	seed(7)
	for k in 60:
		# comme un joueur : d'une rue au bord d'une ville a une rue de la ville voisine
		var a: Dictionary = li.villes[randi() % li.villes.size()]
		var V: Array = li.villes.filter(func(v): return v.nom != a.nom and Vector2(v.x - a.x, v.z - a.z).length() < a.Rs + v.Rs + 1400.0)
		if V.is_empty(): continue
		var b: Dictionary = V.pick_random()
		var di := Vector2(b.x - a.x, b.z - a.z).normalized()
		var qa: Dictionary = li.re.accrocher(a.x + di.x * a.Rs * 0.95, a.z + di.y * a.Rs * 0.95, 160.0)
		var qb: Dictionary = li.re.accrocher(b.x - di.x * b.Rs * 0.95, b.z - di.y * b.Rs * 0.95, 160.0)
		if qa.is_empty() or qb.is_empty(): continue
		faits += 1
		var A: Dictionary = li.rou.bout(qa.p.x, qa.p.z)
		var B: Dictionary = li.rou.bout(qb.p.x, qb.p.z)
		var t0 := Time.get_ticks_msec()
		var p: Dictionary = li.rou.plan(A, B)
		pire = maxi(pire, Time.get_ticks_msec() - t0)
		if not p.ok: non[p.pourquoi] = non.get(p.pourquoi, 0) + 1; continue
		ok += 1; km += p.long
		var r: Dictionary = li.rou.construire(p)
		if A.e >= 0 and B.e >= 0:
			var c: PackedVector3Array = li.re.chemin({"e": p.a.e, "s": p.a.s}, {"e": p.b.e, "s": p.b.s})
			if c.size() and li.rou._long(c) < p.long + 60.0: relie += 1
		if ok in [1, 3, 5, 7]:
			var m: Vector3 = li.rou.points(r)[p.pts.size() / 6]
			jeu.cible = m; jeu.dist = 170.0; jeu.lacet = 0.4
			await attendre()
			await photo("route-%d" % ok)
	print("ROUTES %d construites sur %d, %d m, pire calcul %d ms, reliees au reseau %d ; refus %s" % [ok, faits, km, pire, relie, non])
	jeu.cadre.fermer()
	jeu.outils.prendre("road")
	jeu.outils.route_a = li.rou.bout(14000, 5200)
	for i in 5: await get_tree().process_frame
	await photo("ui-route")
	jeu.cadre.fermer()
	# une gare agrandie et une ligne electrique
	g_().mois = 25 * 12
	var e: Dictionary = li.rail.plan_express(_iv("Lyon"), _iv("Vienne"))
	print("CHANTIER train ", e.get("ok"), " ", e.get("pourquoi"))
	if e.get("ok", false):
		var l: Dictionary = li.rail.construire_express(e)
		var G: Dictionary = li.arret(l.arrets[0])
		_couler(2)
		var es4: Dictionary = li.rail.ga.essai(G, 4, 120)
		print("QUATRE VOIES possible ", es4.ok, " ", es4.pourquoi)
		if es4.ok: li.rail.ga.agrandir(G, es4)
		li.agrandir(G)
		for v in li.rail.voies_de(l): li.rail.electrifier(v); li.rail.renforcer(v, 1)
		_couler(6)
		print("ELECTRIQUE ", _bilan(l), " etats ", g_().vehicules.map(func(v): return li.vif.get(v.id, {}).get("msg", "")))
		jeu.cadre.fermer()
		jeu.cible = Vector3(G.x, G.y, G.z); jeu.dist = 170.0; jeu.lacet = 0.3
		await attendre()
		jeu.cadre.fermer()
		await get_tree().process_frame
		await photo("gare-quatre")
		var pv: PackedVector3Array = li.rail.points(li.rail.voies_de(l)[0])
		jeu.cible = pv[pv.size() / 3]; jeu.dist = 60.0
		await attendre()
		jeu.cadre.fermer()
		await get_tree().process_frame
		await photo("voie-electrique")
		# la meme voie, sans train depuis deux ans, puis rouverte
		var vd: Dictionary = li.rail.voies_de(l)[0]
		var ga: Array = g_().vehicules.duplicate()
		g_().vehicules = g_().vehicules.filter(func(q): return int(q.ligne) != int(l.id))
		for i in 24: li.rail.sommeil()
		await attendre()
		jeu.cadre.fermer()
		await get_tree().process_frame
		await photo("voie-rouille")
		var dv: bool = vd.get("dort", false)
		g_().vehicules = ga
		li.rail.sommeil()
		print("VOIE dort %s puis %s, remise en etat %.0f" % [dv, vd.dort, li.rail.prix_reveil(vd)])
		jeu.panneaux.voie = li.rail.voies_de(l)[0]
		jeu.panneaux.ouvrir("fiche_voie")
		for i in 5: await get_tree().process_frame
		await photo("ui-voie")
		jeu.panneaux.arret = G
		jeu.panneaux.ouvrir("fiche_arret")
		for i in 5: await get_tree().process_frame
		await photo("ui-gare")
	# les avions : au parking, au decollage, en vol
	g_().mois = 78 * 12
	for q in [["dc3", 1950, 60.0], ["caravelle", 1965, 900.0], ["a300", 1985, 1500.0], ["concorde", 1980, 2500.0], ["biplan", 1925, 700.0]]:
		g_().mois = (q[1] - 1900) * 12
		li.vol.vider()
		var O: Array = li.vol.ouverts()
		var ap: Dictionary = O.filter(func(a): return a.id == ("roissy" if q[0] == "concorde" else "orly"))[0]
		var au: Dictionary = O.filter(func(a): return a.id != ap.id)[-1]
		var t0 := Time.get_ticks_msec()
		var tra: Dictionary = li.vol.trajet(ap, au, q[0], Vector2.ZERO, Vector2.ZERO)
		var ms := Time.get_ticks_msec() - t0
		var bas := 1e9
		for i in tra.P.size(): if tra.S[i] > tra.s0 + 900.0 and tra.S[i] < tra.s1 - 900.0: bas = minf(bas, tra.Y[i] - li.rail.haut(tra.P[i].x, tra.P[i].y))
		print("AVION %s : %d m, calcul %d ms, au plus bas a %d m du sol" % [q[0], tra.L, ms, bas])
		li.vol.calcul = false
		li.vol._ajouter(q[0], tra, tra.s0 + 90.0)
		var pv: Vector3 = li.vol.en(tra, tra.s0 + 90.0)[0]
		jeu.cible = pv; jeu.dist = 75.0; jeu.lacet = 0.6
		jeu.cadre.fermer()
		jeu.partie.vitesse = 0
		await attendre()
		await photo("avion-" + q[0])
	li.vol.vider()
	g_().mois = 26 * 12
	for m in li.sim.marques:
		if m[0] == "tour_fer":
			jeu.panneaux.lieu = m
			jeu.voir(m[1], m[2], 260.0)
			jeu.panneaux.ouvrir("fiche_lieu")
	await attendre()
	await photo("ui-lieu")
	jeu.panneaux.ville = _iv("Nice")
	jeu.panneaux.ouvrir("fiche_ville")
	for i in 5: await get_tree().process_frame
	jeu.cadre.defil.scroll_vertical = 260
	for i in 3: await get_tree().process_frame
	await photo("ui-a-voir")
	jeu.cadre.fermer()

func _vie() -> void:
	if suite == "vie":
		var pe: Dictionary = jeu.li.plan_express(_iv("Paris"), _iv("Paris"))
		jeu.li.construire_express(pe)
		g_().argent = 5e6
	# deux ans de vie : missions, evenements, trophees
	_couler(24)
	print("RIVAUX ", jeu.li.riv.d().liste.map(func(R): return [R.nom, roundi(R.argent), R.vivant]), " lignes ", jeu.li.riv.d().lignes.map(func(l): return l.nom), " bus ", jeu.li.riv.d().bus.size())
	print("VIE missions ", g_().missions.map(func(m): return [m.e, jeu.li.vie.texte(m), m.id, m.get("duel"), jeu.li.vie.rivale(m).get("id")]), " trophees ", g_().trophees.keys(), " objectifs ", g_().obj, " evenements ", g_().evenements)
	for k in ["fin", "gest", "conc", "obj", "tro"]:
		jeu.panneaux.onglet_co = k
		jeu.panneaux.ouvrir("compagnie")
		for i in 5: await get_tree().process_frame
		await photo("ui-co-" + k)
	jeu.panneaux.ouvrir("missions")
	for i in 5: await get_tree().process_frame
	await photo("ui-missions2")
	jeu.cadre.fermer()
	# les nouveautes du point 12
	while not jeu.li.re.pret or not jeu.li.rail.pret: await get_tree().process_frame
	for q in [[1922, 1, "Nice", "fete-carnaval"], [1975, 1, "Nice", "fete-carnaval2"], [1932, 4, "Monaco", "fete-prix"], [1968, 4, "Monaco", "fete-prix2"]]:
		g_().mois = (q[0] - 1900) * 12 + q[1]
		var o_: Dictionary = jeu.li.villes[_iv(q[2])]
		jeu.li.fet.ranger()
		jeu.voir(o_.x, o_.z, 240.0)
		jeu.partie.vitesse = 0
		for k in 70: await get_tree().process_frame
		print("FETE ", q[3], " ", jeu.li.fet.quoi, " ", jeu.li.fet.bouge.size(), " mobiles, ", jeu.li.fet.fixes.size(), " fixes, boucle ", jeu.li.fet.voie.get("cum", [0])[-1])
		jeu.partie.retenue = false
		jeu.cadre.fermer()
		if jeu.li.fet.bouge.size():
			jeu.li.fet.t = 60.0
			var x_: Vector3 = jeu.li.rail.point_a(jeu.li.fet.voie, fposmod(jeu.li.fet.bouge[1][1] + 60.0 * jeu.li.fet.bouge[1][3], jeu.li.fet.voie.cum[-1]))
			await vue(q[3], x_.x, x_.z, 60.0, 0.5)
	jeu.li.fet.ranger()
	g_().mois = 51 * 12
	for k in ["negresco", "cath_nice", "casino_mc"]:
		var m_: Array = jeu.li.lie.ou[k]
		print("TAMPON ", k, " ", jeu.li.lie.arret(Vector3(m_[1] + 40.0, 0, m_[2])))
	jeu.li.car.famille = "Lieux"
	for k in 8: await get_tree().process_frame
	jeu.cadre.fermer()
	for q in [["carnet", "ui-lieux"], ["defis", "ui-defis"], ["legendes", "ui-legendes"]]:
		if q[0] == "defis": jeu.li.nou.d().etoiles = {"lyon": 3, "repere": 2, "grasse": 1}
		jeu.panneaux.ouvrir(q[0])
		for k in 6: await get_tree().process_frame
		await photo(q[1])
		jeu.cadre.fermer()
	jeu.li.car.famille = "Trains"
	print("DEFIS note auto ", jeu.li.nou.note_auto(3000.0, 190.0, 0), jeu.li.nou.note_auto(3000.0, 260.0, 0), jeu.li.nou.note_auto(3000.0, 600.0, 9), " foule Nice aout ", jeu.li.nou.foule(jeu.li.nou._ville("Nice")))
	# les scenes, avec un vrai doigt
	jeu.scene.forcer = true
	for i in 8:
		jeu.partie.g.mois = (jeu.partie.CHAPITRES[i][0] - 1900) * 12
		jeu.partie.g.erase("scenes")
		var passe := [false]
		print("SCENE ", i, " ", jeu.scene.ouvrir(i, func(): passe[0] = true))
		await attendre()
		for k in 25: await get_tree().process_frame
		if i in [0, 2, 5, 6]: await photo("ui-scene-%d" % i)
		for k in 6: if jeu.scene.visible: await _doigt(Vector2(300, 90))
		print("SCENE ", i, " finie au doigt : ", passe[0])
	jeu.scene.forcer = false
	g_().mois = 0
	jeu.voir(14000, 5200, 1500.0)
	# un siecle d'histoire : chaque chapitre s'ouvre a sa date
	var vus := []
	for i in 12 * 101:
		jeu.partie._mois()
		if jeu.partie.retenue:
			vus.append([jeu.partie.date(), jeu.panneaux.actuel, g_().chapitre])
			var c3: bool = jeu.panneaux.actuel == "chapitre" and g_().chapitre == 3
			if g_().chapitre == 5 and jeu.panneaux.actuel == "chapitre":
				for k in 5: await get_tree().process_frame
				await photo("ui-chapitre6")
			if jeu.panneaux.actuel == "siecle":
				for k in 5: await get_tree().process_frame
				await photo("ui-siecle")
			if jeu.panneaux.actuel == "evenement":
				var ev: Dictionary = jeu.li.chx.en_cours
				if String(ev.id).begins_with("chap"):
					for k in 5: await get_tree().process_frame
					await photo("ui-" + ev.id)
				var cx: int = String(ev.id).unicode_at(String(ev.id).length() - 1) % ev.c.size()
				if not jeu.li.chx.repondre(ev, cx): jeu.li.chx.repondre(ev, ev.c.size() - 1)
			jeu.cadre.fermer()
			if c3:
				jeu.panneaux.sncf()
				for k in 5: await get_tree().process_frame
				await photo("ui-sncf")
				jeu.cadre.fermer()
				jeu.li.his.choisir("region")
	print("CHAPITRES ", g_().get("cha"), " faits ", g_().objectifs)
	print("PAGES ", g_().unes.filter(func(u): return u.k in ["Chapitre", "Chantier", "Affaires"]).map(func(u): return [u.t, u.x]))
	jeu.li.car.numero = 0
	for k in g_().unes.size(): if "page se tourne" in g_().unes[k].t: jeu.li.car.numero = k; break
	jeu.panneaux.ouvrir("gazette")
	for k in 5: await get_tree().process_frame
	await photo("ui-page-chapitre")
	jeu.cadre.fermer()
	jeu.panneaux.ouvrir("histoire")
	for k in 5: await get_tree().process_frame
	await photo("ui-histoire-chapitre")
	jeu.cadre.fermer()
	print("SIECLE ", vus, " argent ", roundi(g_().argent), " sncf ", g_().get("sncf"), " rivales ", jeu.li.riv.d().liste.map(func(R): return R.nom))
	for k in ["fin", "gest", "conc", "tro"]:
		jeu.panneaux.onglet_co = k
		jeu.panneaux.ouvrir("compagnie")
		for i in 5: await get_tree().process_frame
		await photo("ui-1990-" + k)
	jeu.cadre.fermer()
	# la partie se garde et se retrouve
	var g0: Dictionary = jeu.partie.g
	for i in 14: jeu.partie._mois()
	jeu.partie.payer(12345.0, "build")
	var a := [jeu.partie.date(), roundi(g0.argent), g0.nom]
	jeu.accueillir()
	for i in 4: await get_tree().process_frame
	await photo("ui-accueil2")
	jeu.partie.g = {}
	await jeu.continuer()
	var b := [jeu.partie.date(), roundi(jeu.partie.g.argent), jeu.partie.g.nom]
	print("SAUVEGARDE ", "identique" if a == b else "DIFFERENTE", " ", a, " ", b)

func g0_() -> Dictionary: return jeu.partie.g
func g_() -> Dictionary: return jeu.partie.g
func _iv(n: String) -> int: return jeu.outils._ville(n)
func _couler(mois: int) -> void:
	# le temps passe vite, sans dessin
	for i in int(mois * jeu.partie.DUREE_MOIS / 0.25):
		for v in jeu.partie.g.vehicules:
			for k in 5:
				if v.has("cons"): jeu.li.rail.avancer(v, 0.05)
				else: jeu.li._avancer(v, 0.05)
		for k in 5: jeu.li.riv.avancer(0.05)
		jeu.partie.g.frac = fmod(i * 0.25 / jeu.partie.DUREE_MOIS, 1.0)
		if i % 15 == 0: jeu.li.affluer(3.75 / jeu.partie.DUREE_MOIS)
		if i and i % int(jeu.partie.DUREE_MOIS / 0.25) == 0: jeu.partie._mois()

func _bilan(l: Dictionary) -> String:
	var g: Dictionary = jeu.partie.g
	var r: Dictionary = jeu.li.rythme(l)
	var att := 0.0
	for i in l.arrets: att += jeu.li.arret(i).pax
	return "%s : %d arrets, %.0f m, passage %.0f min, voyageurs %d, attendent %.0f, bilan %.0f, argent %.0f" % [l.nom, l.arrets.size(), r.len, r.att, g.voyageurs, att, l.gain, g.argent]

func _transports() -> void:
	var g: Dictionary = jeu.partie.g
	var t0 := Time.get_ticks_msec()
	while not jeu.li.re.pret: await get_tree().process_frame
	print("RESEAU pret : %d carrefours, %d rues, attente %d ms" % [jeu.li.re.nn, jeu.li.re.ne, Time.get_ticks_msec() - t0])
	jeu.outils.prendre("link")
	for i in 5: await get_tree().process_frame
	await photo("ui-express1")
	var p := _iv("Paris")
	jeu.outils.ex_a = p
	jeu.outils.planifier(p, p)
	await attendre()
	await photo("ui-express2")
	print("EXPRESS Paris : ", jeu.outils.plan.get("ok"), " ", jeu.outils.plan.get("pourquoi"), " ", jeu.outils.plan.get("neufs"), " arrets, ", jeu.outils.plan.get("cout"))
	if not jeu.outils.plan.get("ok", false): return
	var pa_ := g.argent as float
	jeu.outils.confirmer()
	for i in 5: await get_tree().process_frame
	var l: Dictionary = g.lignes[0]
	print("ARGENT avant %.0f apres %.0f" % [pa_, g.argent])
	await photo("ui-ligne-b")
	for k in 2: jeu.li.acheter(l, jeu.li.meilleur_bus(true))
	_couler(2)
	print("BILAN 2 mois ", _bilan(l))
	for k in ["b", "a", "h", "v"]:
		jeu.panneaux.vue_l = k
		jeu.panneaux.ouvrir("fiche_ligne")
		for i in 5: await get_tree().process_frame
		await photo("ui-ligne-" + k)
	jeu.panneaux.boutique_l = l
	jeu.panneaux.ouvrir("boutique")
	for i in 5: await get_tree().process_frame
	await photo("ui-boutique")
	jeu.panneaux.vehicule = g.vehicules[0]
	jeu.panneaux.ouvrir("fiche_vehicule")
	for i in 5: await get_tree().process_frame
	await photo("ui-vehicule")
	jeu.panneaux.arret = g.arrets[0]
	jeu.panneaux.ouvrir("fiche_arret")
	for i in 5: await get_tree().process_frame
	await photo("ui-arret")
	# « Pourquoi ? » : chaque chiffre deplie, et recalcule
	var PZ = preload("res://pieces.gd")
	for k in ["Voyageurs en attente", "Lieux utiles"]:
		PZ.deplie = {k: true}
		jeu.panneaux.ouvrir("fiche_arret")
		for i in 5: await get_tree().process_frame
		await photo("ui-pourquoi-" + ("attente" if k.begins_with("V") else "trajets"))
	jeu.panneaux.vue_l = "b"
	for k in ["cette année", "d’attente"]:
		PZ.deplie = {k: true}
		jeu.panneaux.ouvrir("fiche_ligne")
		for i in 5: await get_tree().process_frame
		await photo("ui-pourquoi-" + ("gain" if k.begins_with("c") else "passage"))
	PZ.deplie = {}
	# la derniere page d'un vehicule, et la salete a trois ages
	var vx: Dictionary = g.vehicules[0]
	print("VEHICULE ", vx.nom, " voyageurs ", vx.get("vo", 0), " km ", vx.get("km", 0.0), " record ", vx.get("me", []), " sale ", vx.get("sale", 0.0))
	var gx: Dictionary = vx.duplicate(true)
	if int(gx.get("vo", 0)) < 1: gx.vo = 412; gx.km = 386.0; gx.me = [14.0, 2, "Paris · Notre-Dame"]
	jeu.li.adieu(gx)
	jeu.panneaux._au_revoir("fiche_ligne")
	await get_tree().create_timer(1.5).timeout
	for i in 5: await get_tree().process_frame
	await photo("ui-adieu")
	# les modeles refaits : chaque bus et chaque train, dans le jeu, de pres
	await _neufs()
	for l_ in g.lignes: print("COMPTES ligne ", l_.nom, " gain ", roundf(l_.gain), " postes ", l_.get("cpt", {}))
	for a_ in g.arrets.slice(0, 4):
		var tr_: Array = jeu.li.mob[int(a_.id)].get("traj", [])
		print("TRAJETS ", a_.nom, " : ", tr_.slice(0, 4).map(func(t): return "%s %.1f min (a pied %.1f)" % [jeu.li.arret(t[1]).nom, t[2], t[5]]))
	jeu.cadre.fermer()
	# les quartiers contents : trois etapes, sur trois arrets de la ligne
	for i in mini(3, g.arrets.size()): g.arrets[i].vie = [4.0, 10.0, 20.0][i]
	jeu.li.arr.maj()
	jeu.barre.visible = false
	for i in mini(3, g.arrets.size()):
		var ar_: Dictionary = g.arrets[i]
		await vue("quartier-%d" % (i + 1), ar_.x, ar_.z, 26.0, atan2(ar_.dz, -ar_.dx) + 0.5)
	jeu.barre.visible = true
	jeu.panneaux.arret = g.arrets[2]
	jeu.panneaux.ouvrir("fiche_arret")
	for i in 5: await get_tree().process_frame
	await photo("ui-quartier")
	jeu.cadre.fermer()
	# les bus de pres, sur leur rue
	var vi_: float = jeu.partie.vitesse
	jeu.partie.vitesse = 0
	for q in [["bus-1", 45.0, 0.0], ["bus-sale", 30.0, 0.3], ["bus-2", 120.0, 0.6], ["bus-3", 900.0, 0.0]]:
		g.vehicules[0].sale = 1.0 if q[0] == "bus-sale" else 0.0
		for i in 600:
			jeu.li._avancer(g.vehicules[0], 0.05)
			if i > 150 and jeu.li.vif[g.vehicules[0].id].etat == "route": break
		var o: Array = jeu.li.position_de(g.vehicules[0])
		q[2] = PI / 2 - atan2(o[1].x, o[1].z) + q[2]
		print("BUS ", o, " ", jeu.li.vif[g.vehicules[0].id].etat)
		jeu.cible = o[0]
		jeu.dist = q[1]
		jeu.lacet = q[2]
		await attendre()
		await photo(q[0])
	jeu.partie.vitesse = vi_
	jeu.panneaux.ouvrir("lignes")
	for i in 5: await get_tree().process_frame
	await photo("ui-lignes2")
	# les evenements a choix : chacun s'ecrit et se joue sans erreur
	g_().argent = 90000.0
	var vusE := {}
	for mo in range(9, 1200, 7):
		var m0: int = g_().mois
		g_().mois = mo
		jeu.li.chx.d().vus = {}
		for e in jeu.li.chx.possibles():
			if vusE.has(e[1].id): continue
			vusE[e[1].id] = true
			if e[1].id in ["panne", "carburant"]:
				jeu.panneaux.evenement(e[1])
				for i in 5: await get_tree().process_frame
				await photo("ui-evenement-" + e[1].id)
				jeu.cadre.fermer()
			for i in e[1].c.size():
				var a0: float = g_().argent
				if not jeu.li.chx.repondre(e[1], i): print("EVENEMENT ", e[1].id, " trop cher ", i)
				g_().argent = 90000.0
		g_().mois = m0
	print("EVENEMENTS joues ", vusE.keys())
	jeu.li.chx.d().suites = []; jeu.li.chx.d().malus = []
	await _sponsors()
	await _maires()
	await _lecons()
	await _plan_chef()
	jeu.partie.sauver()
	jeu.panneaux.parties()
	for i in 5: await get_tree().process_frame
	await photo("ui-parties")
	jeu.cadre.fermer()
	jeu.panneaux.absence(52.0)
	for i in 5: await get_tree().process_frame
	await photo("ui-absence")
	jeu.cadre.fermer()
	# annuler une construction
	var n0: int = g_().arrets.size(); var ar0: float = g_().argent
	var me: Dictionary = jeu.partie.photo_avant()
	jeu.li.poser_arret(jeu.li.re.accrocher(14300, 5400, 400.0))
	jeu.partie.garder_memo(me)
	for i in 5: await get_tree().process_frame
	await photo("ui-annuler")
	jeu.annuler()
	print("ANNULER arrets %d puis %d, argent %d puis %d" % [n0, g_().arrets.size(), ar0, g_().argent])
	var dv: float = jeu.dist
	jeu.dist = 7000.0
	jeu.panneaux.ouvrir("deplacements")
	for i in 60: await get_tree().process_frame
	await photo("ui-deplacements")
	jeu.dist = dv
	jeu.panneaux.ouvrir("vehicules")
	for i in 5: await get_tree().process_frame
	await photo("ui-vehicules2")
	jeu.cadre.fermer()
	await _carnets()

## depots, gazette, voyageurs, carnet, carte postale et film
func _carnets() -> void:
	var li: Node3D = jeu.li
	g_().argent = 5e6
	var bilan := {}
	for k in ["bus", "rail"]:
		var bon := 0; var pire := 0
		for i in li.villes.size():
			var t0 := Time.get_ticks_msec()
			if not li.dep.ici(li.villes[i].x, li.villes[i].z, k).has("non"): bon += 1
			pire = maxi(pire, Time.get_ticks_msec() - t0)
		bilan[k] = [bon, pire]
	print("DEPOTS villes possibles, pire ms : ", bilan)
	jeu.outils.prendre("depot")
	for i in 5: await get_tree().process_frame
	await photo("ui-depot")
	var n := 0
	for q in [["Paris", "bus", 0], ["Lyon", "bus", 40], ["Nice", "bus", 70], ["Lyon", "rail", 20], ["Paris", "rail", 50], ["Nice", "rail", 90]]:
		var v: Dictionary = li.villes[_iv(q[0])]
		var mo: int = g_().mois
		var d: Dictionary = li.dep.ici(v.x, v.z, q[1])
		if d.has("non"): print("DEPOT ", q, " ", d.non); continue
		g_().mois = q[2] * 12
		li.dep.poser(d)
		g_().mois = mo
		jeu.cadre.fermer()
		jeu.cible = Vector3(d.x, d.y, d.z)
		jeu.dist = 95.0
		jeu.lacet = 0.5 - d.ang
		await attendre()
		await photo("depot-%d" % n)
		n += 1
		if n == 1:
			jeu.panneaux.depot = d
			jeu.panneaux.ouvrir("fiche_depot")
			for i in 5: await get_tree().process_frame
			await photo("ui-fiche-depot")
			jeu.cadre.fermer()
	li.dep.reprendre()
	_couler(14)
	for k in ["gazette", "voyageurs", "carnet"]:
		jeu.panneaux.ouvrir(k)
		for i in 5: await get_tree().process_frame
		await photo("ui-" + k)
	li.car.fiche = "omni"
	jeu.panneaux.ouvrir("carnet")
	for i in 5: await get_tree().process_frame
	await photo("ui-carnet-fiche")
	jeu.cadre.fermer()
	jeu.voir(14000, 5200, 240.0)
	await attendre()
	await li.car.postale()
	for i in 5: await get_tree().process_frame
	await photo("ui-postale")
	jeu.cadre.fermer()
	jeu.panneaux._carnet("Film")
	for i in 20: await get_tree().process_frame
	await photo("ui-film")
	jeu.cadre.fermer()

func _meilleur_fret() -> Array:
	# l'industrie et le client les plus proches
	var b := []; var bd := 1e9
	for i in jeu.li.ind.L:
		for o in jeu.li.ind.L:
			if not jeu.li.ind.regle(i).get("prod", "-") in jeu.li.ind.regle(o).get("acc", []): continue
			var d := Vector2(i.x - o.x, i.z - o.z).length()
			if d < bd and d > 1500.0: bd = d; b = [i, o]
	return b

## composer un train : trois etapes, puis l'achat
func _composer(l: Dictionary) -> void:
	jeu.panneaux.boutique_l = l
	jeu.panneaux.compo = []
	jeu.panneaux.ouvrir("composer")
	for i in 5: await get_tree().process_frame
	await photo("ui-composer-vide")
	jeu.panneaux.compo = ["v230", "vfourg", "v1", "v1", "vresto", "v1"].filter(func(x): return jeu.li.fiches.has(x))
	jeu.panneaux.compo_f = "pax"
	jeu.panneaux.composer()
	for i in 5: await get_tree().process_frame
	await photo("ui-composer")
	jeu.panneaux.compo = ["x3800", "x3800"]
	jeu.panneaux.composer()
	for i in 5: await get_tree().process_frame
	await photo("ui-composer-double")
	jeu.cadre.fermer()

## aux commandes d'un train a vapeur, d'un train moderne et d'un bus : un bon conducteur va jusqu'a l'arret suivant
func _poste() -> void:
	while not jeu.li.rail.pret: await get_tree().process_frame
	var li: Node3D = jeu.li
	var po: Control = jeu.poste
	for q in [["tgv", 85, ["Paris", "Lyon"]], ["vapeur", 0, ["Nice", "Cannes"]], ["moderne", 85, ["Lyon", "Vienne"]], ["omnibus", 0, ["Nice", "Nice"]], ["bus", 72, ["Lyon", "Lyon"]]]:
		jeu.partie.nouvelle({"nom": "Essai", "mode": "libre", "diff": 1})
		g_().argent = 5e7; g_().niveau = 20
		g_().mois = int(q[1]) * 12
		li.reprendre()
		var l: Dictionary
		if q[0] == "tgv":
			# comme au doigt : l'outil, les deux villes, le devis, la construction
			jeu.outils.mode = "tgv"
			jeu.outils.prendre("link")
			for i in 5: await get_tree().process_frame
			await photo("ui-tgv-choix")
			jeu.outils.ex_a = _iv(q[2][0])
			jeu.outils.planifier(_iv(q[2][0]), _iv(q[2][1]))
			for i in 900:
				if jeu.outils.plan.size(): break
				await get_tree().process_frame
			await get_tree().create_timer(1.5).timeout
			for i in 8: await get_tree().process_frame
			await photo("ui-tgv")
			var p: Dictionary = jeu.outils.plan
			print("TGV ", p.get("ok"), " ", p.get("pourquoi", ""), " ", p.get("items", []))
			if not p.get("ok", false): jeu.cadre.fermer(); continue
			l = li.rail.construire_express(p)
			jeu.outils.mode = "bus"
			jeu.outils.prendre("")
			jeu.cadre.fermer()
		elif q[0] in ["vapeur", "moderne"]:
			var p: Dictionary = li.rail.plan_express(_iv(q[2][0]), _iv(q[2][1]))
			if not p.ok: print("POSTE pas de train ", q, p.pourquoi); continue
			l = li.rail.construire_express(p)
			if q[0] == "vapeur": await _composer(l)
		else:
			var p: Dictionary = li.plan_express(_iv(q[2][0]), _iv(q[2][1]))
			if not p.ok: print("POSTE pas de bus ", q, p.get("pourquoi", "")); continue
			l = li.construire_express(p)
		var v: Dictionary = li.vehicules_de(l.id)[0]
		var pas := func(n: int, bon: bool) -> void:
			for i in n:
				var W: Dictionary = po.w()
				if bon and W.get("etat", "") == "route":
					# un conducteur attentif : il suit la limite et freine a temps
					var f_: float = W.sp * W.sp / (2.0 * (0.45 if po.fer() else 0.9))
					po.lev = -2 if po.suiv.size() and (W.sp * W.sp - po.suiv[0] * po.suiv[0]) / 1.5 > po.suiv[1] - 20.0 and W.sp > po.suiv[0] else -2 if po.reste < f_ + (3.0 if po.fer() else 1.5) else -1 if W.sp > po.lim * 0.98 or po.suiv.size() and (W.sp * W.sp - po.suiv[0] * po.suiv[0]) / 1.1 > po.suiv[1] - 40.0 and W.sp > po.suiv[0] else 3 if W.sp < po.lim * 0.9 else 1
					if po.reste < 2.5 and W.sp < 0.6: po.lev = -3
					elif W.sp < 1.2 and po.reste > 2.5: po.lev = 1
				if po.fer(): li.rail.avancer(v, 0.05)
				else: li._avancer(v, 0.05)
		li.arret(l.arrets[0]).pax = 90.0
		po.monter(v)
		jeu.temps.heure = 0.42; g_().meteo = "clair"; jeu.partie.vitesse = 0
		pas.call(10, false)
		await attendre()
		await photo("poste-%s-quai" % q[0])
		po.portes()
		for i in 200:
			pas.call(10, false)
			if po.w().etat == "route": break
		if po.w().etat != "route": print("POSTE %s ne part pas : %s" % [q[0], po.w().get("msg", "")]); po.quitter(); continue
		var n := 0
		while po.reste > po.d0 * 0.55 and n < 30000: pas.call(10, true); n += 10
		po.msg[2] = 0.0
		jeu.temps.heure = 0.42
		await attendre()
		await photo("poste-%s-cabine" % q[0])
		po.dehors = true
		await attendre()
		if q[0] == "vapeur":
			# quelques vraies images, le temps que la fumee monte
			for i in 45:
				pas.call(3, true)
				n += 3
				await get_tree().process_frame
			print("FUMEE ", li.fum.B.size(), " boules")
		await photo("poste-%s-dehors" % q[0])
		print("SON ", q[0], " ", po.famille(), " ", jeu.sons.train, " volume %.3f" % (jeu.sons.nappes[jeu.sons.train].volume_linear if jeu.sons.train in jeu.sons.nappes else 0.0))
		po.dehors = false
		while (po.reste > 14.0 or po.w().sp > 0.05) and n < 60000: pas.call(4, true); n += 4
		var ec: float = po.reste
		var vitm: float = po.d0 / maxf(1.0, po.tps) * 3.6
		var ar0: float = g_().argent
		po.portes()
		await attendre()
		await photo("poste-%s-arrivee" % q[0])
		if q[0] == "tgv":
			po.dehors = true
			await attendre()
			await photo("poste-tgv-arrivee2")
			po.dehors = false
		print("POSTE %s : %d m en %.0f s (prevu %.0f), %.0f km/h de moyenne, arret a %.1f m, notes %s, gagne %d, bonus %s" % [q[0], po.d0, po.tps, po.prevu, vitm, ec, po.notes, g_().argent - ar0, l.get("ponct", -1)])
		po.quitter()
		await attendre()
	await photo("poste-retour")

func _trains() -> void:
	# une liaison en train, comme le joueur la fait
	var g: Dictionary = jeu.partie.g
	while not jeu.li.rail.pret: await get_tree().process_frame
	g.niveau = 20
	g.argent = 9e7
	for q in [["Paris", "Versailles"], ["Nice", "Cannes"], ["Lyon", "Vienne"], ["Grenoble", "Chambéry"]]:
		if _iv(q[0]) < 0 or _iv(q[1]) < 0: print("VILLE absente ", q); continue
		jeu.outils.mode = "rail"
		jeu.outils.prendre("link")
		jeu.outils.ex_a = _iv(q[0])
		var t := Time.get_ticks_msec()
		jeu.outils.planifier(_iv(q[0]), _iv(q[1]))
		while jeu.outils.calcul: await get_tree().process_frame
		var p: Dictionary = jeu.outils.plan
		print("TRAIN %s-%s : %s %s, %d ms" % [q[0], q[1], p.ok, p.pourquoi, Time.get_ticks_msec() - t])
		if not p.ok: continue
		if p.has("voie"): print("  voie %.0f m, ponts %.0f, tunnels %.0f, rayon mini %.0f, prix %.0f" % [p.voie.long, p.voie.pont, p.voie.tunnel, p.voie.rayon, p.prix])
		await attendre()
		await photo("rail-%s-plan" % q[0])
		var gp_: Dictionary = p.gares[0]
		jeu.voir(gp_.x, gp_.z, 210.0)
		for i in 40: await get_tree().process_frame
		jeu.outils.confirmer()
		jeu.cadre.fermer()
		if q[0] == "Nice":
			jeu.barre.visible = false
			print("CHANTIER ouverts ", jeu.li.tra.L.size(), " camera a ", roundi(jeu.cam.global_position.distance_to(Vector3(gp_.x, gp_.y, gp_.z))))
			jeu.li.tra.set_process(false)
			for e in 3:
				for c_ in jeu.li.tra.L: c_.t = [2.4, 6.2, 8.6][e]; jeu.li.tra._poser(c_)
				await vue("chantier-%d" % e, gp_.x, gp_.z, 190.0, -PI / 2.0 - gp_.ang + 0.5)
				print("CHANTIER ", jeu.li.tra.L.map(func(c): return [snappedf(c.t, 0.1), c.n.size()]))
			jeu.li.tra.set_process(true)
			jeu.barre.visible = true
		var G: Dictionary = g.gares[-2]
		var ang: float = G.ang
		await vue("rail-%s-gare" % q[0], G.x, G.z, 210.0, 0.6 - ang)
		await vue("rail-%s-gare2" % q[0], G.x, G.z, 620.0, 0.6 - ang)
		var L: PackedVector3Array = jeu.li.rail.points(g.voies[-1])
		# le plus haut pont, l'entree d'un tunnel, une courbe
		var hp := 0; var he := 0.0; var tu := -1; var pn := -1
		for i in L.size():
			var e: float = L[i].y - jeu.li.rail.haut(L[i].x, L[i].z)
			if e > he: he = e; hp = i
			if e < -3.0 and tu < 0: tu = i
			if jeu.li.rail.drap(L[i].x, L[i].z) & 2 and e < 0.8 and pn < 0 and i > 10: pn = i
		for r in [["pont", hp], ["tunnel", maxi(0, tu - 3)], ["passage", pn], ["milieu", L.size() / 2]]:
			if r[1] <= 0: continue
			var c: Vector3 = L[r[1]]
			await vue("rail-%s-%s" % [q[0], r[0]], c.x, c.z, 150.0, 0.7)
		var tr: Dictionary = g.vehicules[-1]
		for i in 4000:
			jeu.li.rail.avancer(tr, 0.05)
			if jeu.li.vif[tr.id].get("F", 0.0) > 700.0 and jeu.li.vif[tr.id].etat == "route": break
		var pt: Array = jeu.li.position_de(tr)
		if pt.size(): await vue("rail-%s-train" % q[0], pt[0].x, pt[0].z, 110.0, 0.9)
	# metro de Paris, et bateaux entre deux ports
	while not jeu.li.vouloir_eau(): await get_tree().process_frame
	jeu.outils.prendre("metro")
	jeu.voir(14000, 5200, 1500)
	jeu.outils.plan = jeu.li.plan_metro(_iv("Paris"))
	jeu.panneaux.rafraichir()
	await attendre()
	await photo("metro-plan")
	print("METRO ", jeu.outils.plan.ok, " ", jeu.outils.plan.pourquoi, " ", jeu.outils.plan.S.size(), " stations, ", jeu.outils.plan.prix)
	if jeu.outils.plan.ok:
		var lm: Dictionary = jeu.li.construire_metro(jeu.outils.plan)
		jeu.outils.lacher()
		jeu.cadre.fermer()
		_couler(2)
		print("METRO bilan ", _bilan(lm))
		await vue("metro-ligne", 14000, 5200, 1500)
		var am: Dictionary = jeu.li.arret(lm.arrets[2])
		await vue("metro-bouche", am.x, am.z, 45.0, PI / 2 - atan2(am.dx, am.dz))
	var ports := []
	for v in ["Nice", "Cannes", "Marseille", "Le Havre", "Rouen", "Paris"]:
		if _iv(v) < 0: continue
		var V: Dictionary = jeu.li.villes[_iv(v)]
		var fait := false
		for ra in [0.6, 0.8, 1.0, 1.2, 1.5]:
			for k in 24:
				var q: Dictionary = jeu.li.place_speciale("eau", V.x + cos(k * TAU / 24) * V.Rs * ra, V.z + sin(k * TAU / 24) * V.Rs * ra)
				if q.has("non"): continue
				ports.append(jeu.li.poser_special("eau", q))
				fait = true
				break
			if fait: break
		if not fait: print("PORT impossible a ", v)
	print("PORTS ", ports.map(func(a): return a.nom))
	for i in ports.size() - 1:
		var t := Time.get_ticks_msec()
		print("  bateau %s, %s : %d points, %d ms" % [ports[i].nom, ports[i + 1].nom, jeu.li.chemin(ports[i], ports[i + 1]).size(), Time.get_ticks_msec() - t])
	if ports.size() >= 2 and jeu.li.chemin(ports[0], ports[1]).size() > 1:
		var lb: Dictionary = jeu.li.nouvelle_ligne([ports[0].id, ports[1].id], false, "eau")
		var bt: Dictionary = jeu.li.acheter(lb, jeu.li.meilleur("eau"))
		for i in 900: jeu.li._avancer(bt, 0.05)
		await vue("bateau-port", ports[0].x, ports[0].z, 190.0, 0.4)
		var pb: Array = jeu.li.position_de(bt)
		if pb.size(): await vue("bateau-mer", pb[0].x, pb[0].z, 90.0, 0.7)
	jeu.panneaux.boutique_l = g.lignes[-1]
	jeu.panneaux.ouvrir("boutique")
	for i in 5: await get_tree().process_frame
	await photo("ui-boutique-bateau")
	jeu.cadre.fermer()
	jeu.panneaux.boutique_l = g.lignes.filter(func(l): return l.get("mode", "") == "rail")[-1] if g.lignes.any(func(l): return l.get("mode", "") == "rail") else g.lignes[-1]
	jeu.panneaux.ouvrir("boutique")
	for i in 5: await get_tree().process_frame
	await photo("ui-boutique-train")
	jeu.cadre.fermer()
	# les industries, et une ligne de marchandises
	var vu := {}
	for i in jeu.li.ind.L:
		if vu.has(i.type): continue
		vu[i.type] = true
		if vu.size() <= 5: await vue("ind-" + i.type, i.x, i.z, 190.0, 0.5 - i.ry)
	jeu.panneaux.industrie = jeu.li.ind.L[0]
	jeu.panneaux.ouvrir("fiche_industrie")
	for i in 5: await get_tree().process_frame
	await photo("ui-industrie")
	var F := _meilleur_fret()
	if F.size():
		var p: Dictionary = jeu.li.rail.plan_fret(F[0], F[1])
		print("FRET ", p.get("noms"), " ", p.ok, " ", p.pourquoi)
		if p.ok:
			jeu.li.rail.construire_express(p)
			_couler(4)
			print("FRET bilan ", _bilan(g.lignes[-1]), " tonnes ", g.get("tonnes", 0.0))
			await vue("fret-gare", F[0].x, F[0].z, 420.0, 0.4)
	jeu.panneaux.ligne = g.lignes[-1]
	jeu.panneaux.vue_l = "b"
	jeu.panneaux.ouvrir("fiche_ligne")
	for i in 5: await get_tree().process_frame
	await photo("ui-ligne-train")
	for k in ["station", "rail", "demolish", "stop"]:
		jeu.outils.prendre(k)
		for i in 5: await get_tree().process_frame
		await photo("ui-outil-" + k)
	jeu.cadre.fermer()

## toutes les villes : une ligne se construit, et deux villes voisines se relient
func _allure_lgv(p: Dictionary) -> int:
	# vitesse permise en moyenne par les courbes, plafonnee a 300
	if not p.has("voie"): return 0
	var L: PackedVector3Array = p.voie.pts
	var t := 0.0; var l := 0.0
	for i in range(2, L.size() - 2):
		var a := Vector2(L[i].x - L[i - 2].x, L[i].z - L[i - 2].z); var b := Vector2(L[i + 2].x - L[i].x, L[i + 2].z - L[i].z)
		var an := absf(a.angle_to(b))
		var v := minf(300.0, 7.4 * sqrt(a.length() / maxf(an, 0.0001)))
		t += b.length() / v; l += b.length()
	return roundi(l / t)
func _reseau() -> void:
	while jeu.li.ind.L.is_empty(): await get_tree().process_frame
	while not jeu.li.re.pret: await get_tree().process_frame
	var n := 0; var ko := []; var ko2 := []; var tms := 0; var pire := 0
	jeu.partie.g.argent = 1e9
	for i in jeu.li.villes.size():
		var t := Time.get_ticks_msec()
		var p: Dictionary = jeu.li.plan_express(i, i)
		var bv := -1; var bd := 1e9
		for j in jeu.li.villes.size():
			var d := Vector2(jeu.li.villes[i].x - jeu.li.villes[j].x, jeu.li.villes[i].z - jeu.li.villes[j].z).length()
			if j != i and d < bd: bd = d; bv = j
		var q: Dictionary = jeu.li.plan_express(i, bv)
		t = Time.get_ticks_msec() - t
		tms += t; pire = maxi(pire, t)
		if not p.ok: ko.append(jeu.li.villes[i].nom)
		if not q.ok: ko2.append("%s-%s" % [jeu.li.villes[i].nom, jeu.li.villes[bv].nom])
		n += 1
	print("LIGNES %d villes : %d sans ligne %s ; %d sans liaison %s ; %d ms en moyenne, pire %d" % [n, ko.size(), ko.slice(0, 20), ko2.size(), ko2.slice(0, 20), tms / n, pire])
	# le train : chaque ville de rang 0 a 2 vers sa voisine de meme rang
	while not jeu.li.rail.pret: await get_tree().process_frame
	var V := []
	for i in jeu.li.villes.size(): if jeu.li.villes[i].rang <= 2: V.append(i)
	var bon := 0; var tt := 0; var pt := 0; var rk := []; var lon := 0.0; var po := 0.0; var tu := 0.0; var ray := []
	for i in V:
		var bv := -1; var bd := 1e9
		for j in V:
			var d := Vector2(jeu.li.villes[i].x - jeu.li.villes[j].x, jeu.li.villes[i].z - jeu.li.villes[j].z).length()
			if j != i and d < bd and d > 1500.0: bd = d; bv = j
		if bv < 0: continue
		var t := Time.get_ticks_msec()
		var p: Dictionary = jeu.li.rail.plan_express(i, bv)
		t = Time.get_ticks_msec() - t
		tt += t; pt = maxi(pt, t)
		if p.has("voie"):
			bon += 1
			lon += p.voie.long; po += p.voie.pont; tu += p.voie.tunnel; ray.append(int(p.voie.rayon))
			if p.voie.rayon < 60.0:
				var Q: PackedVector3Array = p.voie.pts
				var br := 1e9; var bi := 0
				for qi in range(2, Q.size() - 2):
					var u1 := Vector2(Q[qi].x - Q[qi - 2].x, Q[qi].z - Q[qi - 2].z); var u2 := Vector2(Q[qi + 2].x - Q[qi].x, Q[qi + 2].z - Q[qi].z)
					var an := absf(u1.angle_to(u2))
					if an > 0.01 and u1.length() / an < br: br = u1.length() / an; bi = qi
				var mu := 0
				for dx in range(-3, 4): for dz in range(-3, 4): mu += jeu.li.rail.drap(Q[bi].x + dx * 12.0, Q[bi].z + dz * 12.0) & 1
				print("COIN %s rayon %.0f au point %d sur %d, murs autour %d sur 49, dedans %d" % [jeu.li.villes[i].nom, br, bi, Q.size(), mu, jeu.li.rail.drap(Q[bi].x, Q[bi].z) & 1])
		else: rk.append("%s-%s : %s" % [jeu.li.villes[i].nom, jeu.li.villes[bv].nom, p.pourquoi])
	ray.sort()
	print("RAIL %d liaisons sur %d ; %.0f km, ponts %.1f %%, tunnels %.1f %% ; rayons %s ; %d ms en moyenne, pire %d ; refus %s" % [bon, V.size(), lon / 1000.0, 100.0 * po / maxf(1, lon), 100.0 * tu / maxf(1, lon), ray.slice(0, 12), tt / maxi(1, V.size()), pt, rk.slice(0, 25)])
	# les lignes a grande vitesse : les grandes villes deux a deux
	jeu.partie.g.mois = 1200 - 144
	for q in [["Paris", "Lyon"], ["Lyon", "Valence"], ["Valence", "Marseille"], ["Paris", "Le Mans"], ["Paris", "Reims"], ["Marseille", "Nice"], ["Paris", "Tours"], ["Lyon", "Marseille"]]:
		var t_ := Time.get_ticks_msec()
		var p: Dictionary = jeu.li.rail.plan_express(_iv(q[0]), _iv(q[1]), true)
		print("LGV ", q, " ", p.has("voie"), " ", p.get("pourquoi", ""), " rayon ", int(p.voie.rayon) if p.has("voie") else 0, " vitesse moyenne ", _allure_lgv(p), " long ", int(p.voie.long) if p.has("voie") else 0, " prix ", int(p.get("prix", 0)), " ", Time.get_ticks_msec() - t_, " ms")
	jeu.partie.g.mois = 0
	# trois trains sur une voie simple : personne ne reste bloque
	for q in [["Paris", "Versailles"], ["Nice", "Cannes"]]:
		jeu.partie.nouvelle({"nom": "Essai", "mode": "libre", "diff": 1})
		jeu.partie.g.argent = 5e7
		jeu.li.reprendre()
		var p: Dictionary = jeu.li.rail.plan_express(_iv(q[0]), _iv(q[1]))
		if not p.ok: print("PAS DE TRAIN ", q, p.pourquoi); continue
		var l: Dictionary = jeu.li.rail.construire_express(p)
		while jeu.li.rail.place_pour(l) and jeu.li.vehicules_de(l.id).size() < 3: jeu.li.rail.acheter(l, p.cons)
		var a0: float = jeu.partie.g.argent
		_couler(24)
		print("TRAINS ", q, " ", _bilan(l), " ; deux ans : ", roundi(jeu.partie.g.argent - a0), " ; etats ", jeu.li.vehicules_de(l.id).map(func(v): return [jeu.li.vif[v.id].etat, jeu.li.vif[v.id].get("msg", "")]))
	var F := _meilleur_fret()
	jeu.partie.nouvelle({"nom": "Essai", "mode": "libre", "diff": 1})
	jeu.partie.g.argent = 5e7
	jeu.li.reprendre()
	var pf: Dictionary = jeu.li.rail.plan_fret(F[0], F[1]) if F.size() else {"ok": false, "pourquoi": "aucun client"}
	if F.is_empty(): print("FRET aucun client")
	print("FRET ", pf.get("noms"), " ", pf.ok, " ", pf.pourquoi)
	if pf.ok:
		var l: Dictionary = jeu.li.rail.construire_express(pf)
		var a0: float = jeu.partie.g.argent
		_couler(24)
		print("FRET deux ans ", _bilan(l), " tonnes ", jeu.partie.g.get("tonnes", 0.0), " argent ", roundi(jeu.partie.g.argent - a0))
	# trois bus partis ensemble : au bout de quatre mois, ils sont repartis sur la ligne
	for reg_ in 1:
		jeu.partie.nouvelle({"nom": "Essai", "mode": "libre", "diff": 1})
		jeu.li.reprendre()
		var pp_: Dictionary = jeu.li.plan_express(_iv("Paris"), _iv("Paris"))
		var lp_: Dictionary = jeu.li.construire_express(pp_)
		for i in 2: jeu.li.acheter(lp_, pp_.v)
		var P_ := []
		for m in 6:
			_couler(1)
			var A_: Dictionary = jeu.li.arret(lp_.arrets[2])
			P_.append(preload("res://raisons.gd").departs(jeu.li, A_).map(func(q): return snappedf(q[0], 0.1)))
		print("ESPACEMENT ", P_, " passage prevu ", snappedf(jeu.li.rythme(lp_).att, 0.1))
	# rentable ? deux ans de quelques lignes
	for v in ["Paris", "Nice", "Lyon", "Rambouillet"]:
		jeu.partie.nouvelle({"nom": "Essai", "mode": "libre", "diff": 1})
		jeu.li.reprendre()
		var k := _iv(v)
		var p: Dictionary = jeu.li.plan_express(k, k)
		if not p.ok: continue
		var pr: Dictionary = jeu.li.ges.prevoir(p, 1 if v == "Rambouillet" else 2)
		var l: Dictionary = jeu.li.construire_express(p)
		if v != "Rambouillet": jeu.li.acheter(l, p.v)
		_couler(12)
		# la deuxieme annee, quand la ligne roule pour de bon, arrets payes comme dans la prevision
		_couler(12)
		var ob_: float = (l.gain_avant if l.get("gain_avant", 0.0) != 0.0 else l.gain) - 120.0 * jeu.li.ech_mois * l.arrets.size()
		print("PREVISION %s : %d par an prevus, %d obtenus, ecart %d %%" % [v, pr.net, ob_, roundi(100.0 * (pr.net / maxf(1.0, ob_) - 1.0))])
		print("RENTABLE ", v, " ", _bilan(l))

func _ready() -> void:
	await get_tree().process_frame
	for a in OS.get_cmdline_user_args(): if a.begins_with("--suite="): suite = a.substr(8)
	if DisplayServer.get_name() != "headless" and not "--villes" in OS.get_cmdline_user_args(): await _interface()
	else:
		jeu.partie.nouvelle({"nom": "Essai", "mode": "libre"})
		jeu._entrer()
	jeu.partie.vitesse = 0
	jeu.barre.visible = false
	if "--villes" in OS.get_cmdline_user_args():
		if DisplayServer.get_name() == "headless": await _toutes()
		else: await _portraits()
		get_tree().quit()
		return
	if DisplayServer.get_name() == "headless":
		if suite == "fluide":
			await _fluide()
			print("FIN DES ESSAIS")
			get_tree().quit()
			return
		if suite == "joueurs":
			await _joueurs()
			get_tree().quit()
			return
		if suite == "retoursj14":
			await jeu.admin.nouveau()
			for i in 20: await get_tree().process_frame
			await _bilan14(); await _retour14()
			print("FIN DES ESSAIS")
			get_tree().quit()
			return
		if est("lignes"): await _reseau()
		if est("robot"): await _controles()
		get_tree().quit()
		return
	if suite == "nice":
		await _nice()
		print("FIN DES ESSAIS")
		get_tree().quit()
		return
	if suite == "fluide":
		await _fluide()
		print("FIN DES ESSAIS")
		get_tree().quit()
		return
	if suite == "fantomes":
		await _fantomes()
		print("FIN DES ESSAIS")
		get_tree().quit()
		return
	if suite.begins_with("retours") or suite == "boutons":
		# chaque part prepare sa propre partie en monde libre
		if suite != "retours":
			await jeu.admin.nouveau()
			for i in 20: await get_tree().process_frame
			jeu.partie.sauver()
		match suite:
			"retoursg8": await _gares8()
			"retoursf8": await _funis8()
			"retoursc8": await _cabines8()
			"retoursp9": await _ponts9()
			"retoursa9": await _autoroutes9()
			"retourst9": await _ronds9()
			"retoursn9": await _conversion9()
			"retoursz10": await _villes10()
			"retoursu11": await _interface11()
			"retoursr12": await _feux12()
			"retoursl12": await _lieux12()
			"retoursh12": await _bourgs12(); await _herbe12()
			"retoursm12": await _trains12(); await _autos12()
			"retoursb13": await _bilan13()
			"retoursv15": await _bilan15()
			"retoursw15": await _autoroutes15()
			"retoursj14": await _bilan14(); await _retour14()
			"retourse13": await _express13()
			"retoursd12": await _passages12(); await _ecrans12(); await _demolir12()
			"retoursv8":
				await _rails8()
				await _ouvrages8()
				await _ponts8()
			"retours":
				await _libre()
				await _limites()
				await _reserve()
			"retours2":
				await _cabines()
				await _tunnels()
			"boutons":
				await _bou_conduite()
			"retours3":
				await _articules()
				await _epoques()
				await _manuelle()
				await _retours()
		print("FIN DES ESSAIS")
		get_tree().quit()
		return
	if not est("vues"):
		print("FIN DES ESSAIS")
		get_tree().quit()
		return
	await vue("01-france", 16400, 11200, 21000)
	await vue("02-region-nice", 24050, 17800, 5200)
	await vue("03-paris", 14000, 5200, 1500)
	await vue("04-nice", 24050, 18620, 900)
	await vue("04b-aeroport", 23481, 19200, 700)
	await vue("05-nice-pres", 24050, 18620, 230, 0.6)
	await vue("06-nice-rue", 24050, 18620, 95, 0.6)
	await vue("07-montagne", 25500, 14000, 2600, 0.4)
	await vue("20-promenade", 24235, 18800, 190, 0.35)
	await vue("21-quai", 24260, 18830, 110, -0.5)
	jeu.monde.det_n = 0
	jeu.mode = "attente"
	jeu.cam.position = Vector3(23700, 16, 18450)
	jeu.cam.look_at(Vector3(23450, 40, 17800))
	jeu.cam.near = 0.2
	await attendre()
	await photo("07b-colline")
	jeu.cible = jeu.NICE
	await jeu.conduire()
	print("DEPART pret apres %d images, immeubles detailles %d carres" % [jeu.attente_n, jeu.monde.detail.size()])
	# photo tout de suite : c'est ce que le joueur voit en arrivant
	for i in 2: await get_tree().process_frame
	await photo("08-arrivee")
	for i in 40: await get_tree().physics_frame
	await attendre()
	await photo("08-auto")
	await _poids()
	jeu.partie.poser_reglage("main", "g")
	for i in 60: await get_tree().process_frame
	await photo("08-gaucher")
	jeu.partie.poser_reglage("cmd", 1.2)
	jeu.partie.poser_reglage("voile", 0.5)
	for i in 60: await get_tree().process_frame
	await photo("08-grandes")
	jeu.partie.poser_reglage("cmd", 1.0)
	jeu.partie.poser_reglage("voile", 1.0)
	var p0: Transform3D = jeu.auto.global_transform
	for i in 6:
		jeu.auto.relancer(p0.basis.z * 44.0)
		await get_tree().physics_frame
		await get_tree().process_frame
	await photo("08-vitesse")
	jeu.auto.relancer(Vector3.ZERO)
	# trois heures de la journee : la rue vide, puis pleine
	for q in [["nuit", 3.0 / 24.0], ["midi", 0.5], ["pointe", 8.0 / 24.0]]:
		jeu.temps.heure = q[1]
		print("CIRCULATION a ", q[0], " : ", jeu.trafic.densite(), " autos au plus")
	jeu.temps.heure = 0.42
	jeu.auto.global_transform = p0
	jeu.auto.relancer(Vector3.ZERO)
	for i in 20: await get_tree().physics_frame
	jeu.partie.poser_reglage("main", "d")
	for i in 12: await get_tree().process_frame
	# meme taille que l'ecran du Xiaomi 15 : on mesure vraiment ce que le joueur verra
	DisplayServer.window_set_size(Vector2i(2576, 1158))
	for t in 3:
		jeu.regler_taille(t)
		for i in 4: await get_tree().process_frame
		var v: Vector2 = jeu.ui.size
		print("TAILLE %d : fenetre %s, interface %s, volant %.1f %% de la largeur, gaz %.1f %%, pilule %.1f %%" % [t, DisplayServer.window_get_size(), v, 15200.0 / v.x, 6600.0 / v.x, 22400.0 / v.x])
		await photo("tel-%d" % t)
	jeu.regler_taille(0)
	DisplayServer.window_set_size(Vector2i(1200, 540))
	for i in 3: await get_tree().process_frame
	jeu.vue_int = true
	for i in 24: await get_tree().process_frame
	jeu.ui.aide = 0.0
	jeu.auto.allumer(true)
	jeu.auto.cligne = 1
	for i in 12: await get_tree().process_frame
	await photo("09-interieur")
	jeu.auto.allumer(false)
	jeu.auto.cligne = 0
	jeu.panneaux.ouvrir("carte")
	for i in 5: await get_tree().process_frame
	await photo("carte-au-volant")
	jeu.cadre.fermer()
	await _guide()
	jeu.auto.volant = 0.6
	for q in [["droite", -0.9, 0.0], ["gauche", 1.0, 0.0], ["derriere", 3.0, 0.0], ["haut", 0.0, 0.5], ["bas", 0.0, -0.45]]:
		jeu.hab.lacet = q[1]; jeu.hab.tangage = q[2]
		for i in 25: await get_tree().process_frame
		await photo("int-" + q[0])
	jeu.hab.droit()
	for q in ["vis", "trefle", "traction", "cv2", "ds", "r5"]:
		if jeu.li.sim.garage.filter(func(x): return x.id == q).is_empty(): print("GARAGE sans ", q); continue
		g_().auto15 = q
		jeu.vue_int = false
		var po: Vector3 = jeu.auto.global_position; var av: Vector3 = jeu.auto.global_basis.z
		await jeu.conduire(po, av)
		jeu.ui.aide = 0.0
		for i in 40: await get_tree().process_frame
		await photo("auto-%s" % q)
		jeu.vue_int = true
		for i in 24: await get_tree().process_frame
		await photo("autoi-%s" % q)
	g_().auto15 = "p206"
	jeu.vue_int = false
	await attendre()
	await _peser("Nice")
	jeu.vue_int = false
	print("FIN DES ESSAIS")
	get_tree().quit()

func _decor() -> void:
	for q in [["Versailles", 300, 0.6], ["Rambouillet", 220, 0.2], ["Paris", 330, 0.5], ["Lyon", 260, 0.3], ["Marseille", 260, -0.4], ["Strasbourg", 230, 0.5], ["Bordeaux", 230, 0.2], ["Lille", 200, 0.7], ["Nice", 200, 0.5]]:
		for v in jeu.monde.infos.villes:
			if v[0] == q[0]: await vue("d-" + String(q[0]).to_lower(), v[1], v[2], q[1], q[2])
	await vue("20-promenade", 24235, 18800, 190, 0.35)
	# les ponts et les quais, vus au ras de l'eau
	for q in [["lyon", 14216.953125, 3.98112154006958, 13139.998046875, -1.0, 0.0, 61.4208984375], ["paris", 14069.8759765625, 2.9933888912200928, 5199.17822265625, 0.2474840134382248, -0.9688920378684998, 55.76093673706055]]:
		await vue("x", q[1], q[3], 120)
		jeu.mode = "attente"
		jeu.cam.near = 0.3
		var ou := Vector3(q[1], q[2], q[3])
		jeu.cam.position = ou + Vector3(-q[5], 0, q[4]) * (q[6] * 0.62) + Vector3(0, 1.0 - q[2] + 4.0, 0) - Vector3(q[4], 0, q[5]) * 6.0
		jeu.cam.look_at(ou + Vector3(0, -1.0, 0))
		for i in 8: await get_tree().process_frame
		await photo("pont-" + q[0])
	for t in ["louvre", "versailles", "luxpalais", "tour_fer"]:
		var i: int = jeu.monde.infos.noms.find(t)
		for c in jeu.monde.monu:
			for m in jeu.monde.monu[c]:
				if m.m == i + int(jeu.monde.infos.nmod): await vue("dm-" + t, m.t.origin.x, m.t.origin.z, 300, 0.4)
	for n in ["Versailles", "Rambouillet", "Nice", "Strasbourg", "Paris"]:
		for v in jeu.monde.infos.villes:
			if v[0] != n: continue
			jeu.cible = Vector3(v[1], 0, v[2])
			await jeu.conduire()
			for i in 30: await get_tree().physics_frame
			await attendre()
			await photo("da-" + n.to_lower())
			jeu.carte()
	print("FIN DU DECOR")

func _portraits() -> void:
	if "--decor" in OS.get_cmdline_user_args():
		await _decor()
		return
	# les grandes villes vues d'en haut, puis au volant
	var n := 0
	for v in jeu.monde.infos.villes:
		if int(v[3]) > 1: continue
		n += 1
		var nom: String = String(v[0]).to_lower().replace(" ", "-").replace("'", "")
		await vue("v%02d-%s" % [n, nom], v[1], v[2], 520, 0.5)
		print("  couverture %s : %d monuments en vue" % [v[0], jeu.monde.monu_vus.size()])
	# les monuments de Paris qui manquaient
	for t in ["tour_fer", "notredame", "arc", "louvre", "invalides"]:
		var i: int = jeu.monde.infos.noms.find(t)
		if i < 0:
			print("MANQUE ", t)
			continue
		for c in jeu.monde.monu:
			for m in jeu.monde.monu[c]:
				if m.m == i + int(jeu.monde.infos.nmod): await vue("m-" + t, m.t.origin.x, m.t.origin.z, 260, 0.4)
	for v in jeu.monde.infos.villes:
		if not v[0] in ["Paris", "Marseille", "Lille", "Strasbourg", "Bordeaux"]: continue
		jeu.cible = Vector3(v[1], 0, v[2])
		await jeu.conduire()
		for i in 30: await get_tree().physics_frame
		await attendre()
		await photo("a-" + String(v[0]).to_lower())
		jeu.carte()
	print("FIN DES PORTRAITS")

func _toutes() -> void:
	# dans chaque ville : on pose l'auto, elle doit tenir au sol et rouler six secondes
	jeu.robot = true
	var ok := 0; var rates := []; var loin := []; var tot := 0.0; var t0 := Time.get_ticks_msec(); var lent := 0.0
	var part := [0, 1]
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--part="): part = [int(a.substr(7, 1)), int(a.substr(9, 1))]
	var no := -1
	for v in jeu.monde.infos.villes:
		no += 1
		if no % part[1] != part[0]: continue
		var q: Array = jeu.trafic.depart(Vector3(v[1], 0, v[2]))
		if q.is_empty():
			rates.append([v[0], "pas de route"])
			continue
		var ec := Vector2(q[0].x - v[1], q[0].z - v[2]).length()
		if ec > float(v[4]) + 250.0: loin.append([v[0], roundi(ec)])
		var a: PackedVector3Array = q[2]
		var k: int = q[3]
		var t1 := Time.get_ticks_msec()
		await jeu.conduire(q[0], q[1])
		if no % 9 == part[0] or Time.get_ticks_msec() - t1 > 6000: print("  ville %d %s : depart en %d ms, %d images, tuiles %d, en tout %d s" % [no, v[0], Time.get_ticks_msec() - t1, jeu.attente_n, jeu.monde.vis.size(), (Time.get_ticks_msec() - t0) / 1000])
		var au: VehicleBody3D = jeu.auto
		var dep := au.global_position
		var bas := false
		for pas in 270:
			await get_tree().physics_frame
			var p: Vector3 = au.global_position
			while k < a.size() - 3 and Vector2(a[k].x - p.x, a[k].z - p.z).length() < 8.0: k += 1
			if k >= a.size() - 4: break
			var di: Vector3 = (a[k + 1] - a[k]).normalized()
			var l: Vector3 = au.global_basis.inverse() * (a[k] + Vector3(-di.z, 0, di.x) * jeu.trafic.voie - p)
			au.volant = clampf(-atan2(l.x, l.z) * 2.2, -1, 1)
			au.gaz = 0.8 if au.vitesse() < 12.0 else 0.0
			if p.y < a[k].y - 4.0: bas = true
		var m := Vector2(au.global_position.x - dep.x, au.global_position.z - dep.z).length()
		tot += m
		if bas or m < 12.0 or au.global_basis.y.y < 0.5: rates.append([v[0], "sous le sol" if bas else "%d m" % roundi(m), au.global_position.round()])
		else: ok += 1
	print("VILLES %d sur %d roulent, %.0f m, %d s ; ratees %s" % [ok, ok + rates.size(), tot, (Time.get_ticks_msec() - t0) / 1000, rates])
	print("VILLES depart loin du centre : ", loin)
	print("FIN DES VILLES")

func _controles() -> void:
	jeu.cible = jeu.NICE
	await jeu.conduire()
	for i in 40: await get_tree().physics_frame
	await _hitbox()
	await _robot()
	await _violent()
	await _circulation()
	await _vitesses()
	print("FIN DES CONTROLES")

## chaque auto atteint-elle la vitesse de sa fiche ? une piste plate, tres loin de la France
func _vitesses() -> void:
	var sol := StaticBody3D.new()
	var c := CollisionShape3D.new(); var b := BoxShape3D.new()
	b.size = Vector3(400, 2, 12000)
	c.shape = b
	sol.add_child(c)
	jeu.add_child(sol)
	sol.global_position = Vector3(16000, 2999, 11000)
	jeu.mode = "piste"
	var R := []; var pire := 0.0
	var L: Array = jeu.li.sim.garage
	for k in range(0, L.size(), 4):
		var au := VehicleBody3D.new()
		au.set_script(load("res://auto.gd"))
		var fo: Array = jeu.li.sim.formes["a_" + L[k].id][0]
		au.preparer(MeshInstance3D.new(), AABB(Vector3(fo[5], fo[6], fo[7]), Vector3(fo[8] - fo[5], fo[9] - fo[6], fo[10] - fo[7])), L[k])
		jeu.add_child(au)
		au.global_position = Vector3(16000, 3001.0, 5200)
		for i in 60: await get_tree().physics_frame
		au.gaz = 1.0
		var t100 := 0.0; var t50 := 0.0; var m := 0.0
		for i in 60 * 80:
			await get_tree().physics_frame
			var v: float = au.vitesse() * 3.6
			if t50 == 0.0 and v >= 50.0: t50 = i / 60.0
			if t100 == 0.0 and v >= 100.0: t100 = i / 60.0
			m = maxf(m, v)
			if au.global_position.z > 16800: break
		R.append("%s %d sur %d, 0 a 50 en %.1f s, 0 a 100 en %.1f s, droit %.2f" % [L[k].id, m, L[k].v, t50, t100, au.global_basis.y.y])
		pire = maxf(pire, absf(m / L[k].v - 1.0))
		au.free()
	print("VITESSES ecart le plus grand %.1f %% ; %s" % [pire * 100.0, R])
	sol.queue_free()

func _violent() -> void:
	# pleine vitesse et coups de volant : l'auto ne doit pas se retourner
	var pire = 1.0; var tonneaux = 0; var vm = 0.0; var red = 0
	for n in 4:
		jeu.cible = jeu.NICE
		await jeu.conduire()
		var au: VehicleBody3D = jeu.auto
		var bas = false
		for pas in 60 * 25:
			await get_tree().physics_frame
			# relancee a 110 km/h toutes les quatre secondes, puis volant a fond
			if pas % 240 == 60: au.relancer(au.global_basis.z * 30.5)
			au.gaz = 1.0
			au.frein = 1.0 if n > 1 and pas % 240 > 150 else 0.0
			au.volant = (1.0 if (pas / 240 + n) % 2 else -1.0) if pas % 240 > 70 else 0.0
			vm = maxf(vm, au.vitesse())
			var h: float = au.global_basis.y.y
			pire = minf(pire, h)
			if h < 0.35 and not bas: tonneaux += 1
			bas = h < 0.35
		red += au.redresse
	print("VIRAGES VIOLENTS 4 fois 25 s, vitesse max %.0f km/h, tonneaux %d, redressee seule %d, inclinaison max %.0f degres" % [vm * 3.6, tonneaux, red, rad_to_deg(acos(clampf(pire, -1, 1)))])

func _circulation() -> void:
	# trois minutes de circulation : personne ne se traverse, personne ne reste bloque, personne ne saute
	jeu.carte()
	var tr = jeu.trafic
	for lieu in [["Nice", 24050, 18620], ["Paris", 14000, 5200], ["Lyon", 0, 0]]:
		for v in jeu.monde.infos.villes:
			if v[0] == lieu[0]: lieu = v
		var c := Vector3(lieu[1], 0, lieu[2])
		var av := {}; var tou := {}; var der := {}; var saut := 0; var arr := {}; var bloq := 0; var vit := 0.0; var nv := 0; var tour := 0; var ex := []; var arret := 0
		for pas in 60 * 90:
			tr.suivre(c, 60.0, 1.0 / 60.0)
			if pas % 600 == 0: await get_tree().process_frame
			if pas < 300: continue
			for i in tr.NB:
				var q: Dictionary = tr.v[i]
				if q.t < 0:
					der.erase(i)
					arr[i] = 0
					continue
				nv += 1
				vit += q.v
				if q.v < 0.3: arret += 1
				if q.cb.size(): tour += 1
				if der.has(i) and der[i].distance_to(q.p) > 1.2 and der[i].distance_to(q.p) < 60.0 and (tr._vue(q.p, jeu.auto) or tr._vue(der[i], jeu.auto) or not jeu.auto):
					saut += 1
					if saut < 6: print("  saut de %.1f m : %s -> %s, rue %d repere %.1f/%d sens %d, virage %s, avant %s" % [der[i].distance_to(q.p), der[i].round(), q.p.round(), q.t, q.s, tr.traits[q.t].size(), q.d, q.cb.size() > 0, av.get(i)])
				av[i] = [q.t, snappedf(q.s, 0.1), q.d, q.cb.size() > 0, q.suite]
				der[i] = q.p
				arr[i] = arr.get(i, 0) + 1 if q.v < 0.2 else 0
				if arr[i] == 60 * 16: bloq += 1
				if pas % 6: continue
				for j in range(i + 1, tr.NB):
					var o: Dictionary = tr.v[j]
					if o.t < 0: continue
					var d: Vector3 = o.p - q.p
					if absf(d.x) + absf(d.z) > 7.0 or absf(d.y) > 2.0: continue
					# deux rectangles de 3,9 m sur 1,7 m qui se chevauchent
					var dedans := false
					for a in [q, o]:
						var b: Dictionary = o if is_same(a, q) else q
						for x in [-1.8, 0.0, 1.8]:
							for y in [-0.75, 0.75]:
								var e: Vector3 = b.p + b.a * x + Vector3(-b.a.z, 0, b.a.x) * y - a.p
								if absf(e.dot(a.a)) < 1.85 and absf(e.dot(Vector3(-a.a.z, 0, a.a.x))) < 0.78: dedans = true
					if dedans and not tou.has(i * 100 + j):
						tou[i * 100 + j] = true
						if ex.size() < 6: ex.append([q.p.round(), snappedf(q.a.dot(o.a), 0.1), q.cb.size() > 0, o.cb.size() > 0, q.no, o.no])
		print("CIRCULATION %s : %d autos en moyenne, %.1f m/s, a l'arret %.0f %%, qui tournent %.0f %%, traversees %d, sauts %d, bloquees %d ; %s" % [lieu[0], nv / (60 * 85), vit / maxf(1.0, nv), 100.0 * arret / maxf(1.0, nv), 100.0 * tour / maxf(1.0, nv), tou.size(), saut, bloq, ex])

func _hitbox() -> void:
	# un rayon horizontal vers chaque maison du voisinage : il doit s'arreter dessus
	var sp: PhysicsDirectSpaceState3D = jeu.get_world_3d().direct_space_state
	var ok = 0; var rate = 0; var vol = 0; var n = 0
	for k in jeu.monde.vis:
		var d: Dictionary = jeu.monde.vis[k]
		if not d.corps.is_valid(): continue
		var h: PackedFloat32Array = d.h
		for i in range(0, h.size(), 8):
			var c = Vector3(h[i], h[i + 7] + 1.5, h[i + 2])
			var r = sp.intersect_ray(PhysicsRayQueryParameters3D.create(c + Vector3(0, 60, 0), c))
			if r: ok += 1
			else: rate += 1
			# coins : le bas du socle doit etre sous le sol
			var b = Basis(Vector3.UP, h[i + 3])
			for q in [Vector3(0.5, 0, 0.5), Vector3(-0.5, 0, 0.5), Vector3(0.5, 0, -0.5), Vector3(-0.5, 0, -0.5)]:
				var p = Vector3(h[i], 0, h[i + 2]) + b * (q * Vector3(h[i + 4] + 0.8, 0, h[i + 6] + 0.8))
				var bas = h[i + 1] - h[i + 5] / 2
				var s = sp.intersect_ray(PhysicsRayQueryParameters3D.create(Vector3(p.x, h[i + 7] + 0.6, p.z), Vector3(p.x, bas - 8, p.z)))
				n += 1
				if s and s.position.y < bas + 0.05: vol += 1
	print("HITBOX maisons solides %d, traversables %d ; coins controles %d, coins qui flottent %d ; %s" % [ok, rate, n, vol, jeu.monde.hit])

func _robot(ici := Vector3(-1, 0, 0), combien := 7, quoi := "", trajets := [], secondes := 30) -> void:
	# le robot prend toutes les grandes rues autour de Nice, l'une apres l'autre
	if ici.x < 0.0: ici = jeu.NICE
	jeu.robot = true
	var liste = []
	if trajets.size(): liste = trajets.duplicate()
	for a in (jeu.trafic.traits if trajets.is_empty() else []):
		if a.size() < 60: continue
		var m: Vector3 = a[a.size() / 2]
		if Vector2(m.x - ici.x, m.z - ici.z).length() < 1500 and Vector2(a[4].x - ici.x, a[4].z - ici.z).length() < 1800: liste.append(a)
	if quoi != "" and trajets.is_empty() and liste.size() > combien:          # reparties dans toute la ville
		var pas_ := liste.size() / combien; var L_ := []
		for i in combien: L_.append(liste[i * pas_])
		liste = L_
	var secs = []
	var tot = 0.0; var bl = 0; var so = 0; var hors = 0; var rate = []; var sec = 0.0; var ret = 0
	for n in mini(liste.size(), combien):
		var a: PackedVector3Array = liste[n]
		var k = 3
		var di: Vector3 = (a[k + 1] - a[k]).normalized()
		await jeu.conduire(a[k] + Vector3(-di.z, 0, di.x) * jeu.trafic.voie, di)
		var au: VehicleBody3D = jeu.auto
		jeu.cout = [0.0, 0.0, 0.0, 0.0]
		var tw = Time.get_ticks_msec(); var np = 0
		var der = au.global_position; var arret = 0; var coince = false
		for pas in 60 * secondes:
			await get_tree().physics_frame
			np += 1
			var p: Vector3 = au.global_position
			while k < a.size() - 3 and Vector2(a[k].x - p.x, a[k].z - p.z).length() < 8.0: k += 1
			if k >= a.size() - 4: break
			di = (a[k + 1] - a[k]).normalized()
			var vise: Vector3 = a[k] + Vector3(-di.z, 0, di.x) * jeu.trafic.voie
			var l: Vector3 = au.global_basis.inverse() * (vise - p)
			au.volant = clampf(-atan2(l.x, l.z) * 2.2, -1, 1)
			var v: float = au.vitesse()
			var vb = 13.0 / (1.0 + absf(au.volant) * 1.2)
			# il attend derriere les autres voitures
			for o in jeu.trafic.ombres:
				var e: Vector3 = au.global_basis.inverse() * (o.global_position - p)
				if e.z > 0 and e.z < 12 and absf(e.x) < 1.8: vb = 0.0
			au.gaz = 0.8 if v < vb else 0.0
			au.frein = 0.6 if v > vb + 1.5 else 0.0
			if p.y < a[k].y - 4: so += 1
			sec = maxf(sec, absf(au.linear_velocity.y))
			if au.global_basis.y.y < 0.5: ret += 1
			if absf(au.linear_velocity.y) > 8.0 and secs.size() < 5: secs.append([n, pas, p.round(), au.linear_velocity.round()])
			arret = arret + 1 if v < 0.3 and vb > 0 else 0
			if arret > 60 * 4:
				coince = true
				break
			tot += Vector2(p.x - der.x, p.z - der.z).length()
			der = p
		var im = maxf(1.0, jeu.cout[3])
		print("  route %d : %.0f m au total%s ; fin %s repere %d/%d ; par image %.1f ms en tout, carte %.2f, details %.2f, circulation %.2f" % [n, tot, ", COINCE" if coince else "", au.global_position.round(), k, a.size(), (Time.get_ticks_msec() - tw) / float(np), jeu.cout[0] / im / 1000.0, jeu.cout[1] / im / 1000.0, jeu.cout[2] / im / 1000.0])
		if au.catapultes: print("  choc absorbe %d fois sur la route %d, pres de %s" % [au.catapultes, n, der.round()])
		if coince:
			bl += 1
			rate.append([n, roundi(der.x), roundi(der.z), k, a.size()])
			# contre quoi ? les points de contact autour du vehicule, dans son repere (x : cote, z : avant)
			var bo_ := BoxShape3D.new(); bo_.size = Vector3(au.demi.x * 2.0 + 0.6, 2.2, au.demi.y * 2.0 + 0.8)
			var pq_ := PhysicsShapeQueryParameters3D.new(); pq_.shape = bo_; pq_.exclude = [au.get_rid()]
			pq_.transform = au.global_transform.translated_local(Vector3(0, 1.7, 0))
			var C_ := []
			for q in get_viewport().world_3d.direct_space_state.collide_shape(pq_, 12): C_.append((au.global_basis.inverse() * (q - au.global_position)).snappedf(0.1))
			print("  CONTACTS ", C_, " demi ", au.demi, " volant ", snappedf(au.volant, 0.01), " cap voulu ", snappedf(rad_to_deg(atan2(di.x, di.z) - au.global_rotation.y), 1.0), " largeur de voie ", jeu.trafic.voie)
	if secs.size(): print("SECOUSSES ", secs)
	print("PAUSES pour laisser charger le sol : %d" % jeu.pauses)
	print("ROBOT " + quoi + " %d routes, %.0f m parcourus, coince %d fois %s, sous le sol %d, retourne %d, secousse max %.1f m/s" % [mini(liste.size(), combien), tot, bl, rate, so, ret, sec])

## ce que pese chaque famille d'objets dans l'image : on la cache, on mesure la difference
func _prim() -> int:
	jeu.set_process(false)
	for i in 3: await get_tree().process_frame
	return int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME))
func _poids() -> void:
	var mo = jeu.monde
	var tout: int = await _prim()
	var F := {"maisons de pres": [], "batiments": [], "sol": [], "arbres": [], "monuments": []}
	for c in mo.detail: F["maisons de pres"].append_array(mo.detail[c])
	for k in mo.vis:
		var d: Dictionary = mo.vis[k]
		if not d.vu: continue
		F.batiments.append_array(d.grp.values())
		F.sol.append(d.inst[0])
		F.arbres.append_array(d.inst.slice(1 + d.grp.size()))
	for m in mo.monu_vus: if m.i.is_valid(): F.monuments.append(m.i)
	for n in [0, 1, 2, 4, 5]:
		var L := []
		for q in mo.deco_pret:
			if q % 8 != n or not mo.deco_pret[q] is Array or not mo.deco_la.has(q): continue
			if n == 2: for e in mo.deco_pret[q][0]: L.append(e[0])
			elif mo.deco_pret[q][0].is_valid(): L.append(mo.deco_pret[q][0])
		F["decor %d" % n] = L
	print("POIDS tout : ", tout)
	for f in F:
		for i in F[f]: RenderingServer.instance_set_visible(i, false)
		print("POIDS ", f, " : ", tout - await _prim(), " (", F[f].size(), " objets)")
		for i in F[f]: RenderingServer.instance_set_visible(i, true)
	jeu.soleil.shadow_enabled = false
	print("POIDS ombres : ", tout - await _prim())
	jeu.soleil.shadow_enabled = true
	jeu.set_process(true)
	for i in 3: await get_tree().process_frame

var mois_ms := []; var choix_n := 0; var bilans_n := 0; var quoi_n := {}
func _accepter_pub() -> void:
	var pu: Node = jeu.li.pub if "pub" in jeu.li else null
	if pu == null: return
	for q in pu.d().offres.duplicate():
		for l in pu.lignes_ok():
			if pu.contrat(l.id).is_empty(): pu.signer(int(q.m), l, 0, 3); break
## trois joueurs automatiques jouent chacun un siecle : prudent, moyen, expert
func _joueurs() -> void:
	var jo := 1; var di := 1; var ans := 100
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--joueur="): jo = int(a.substr(9))
		if a.begins_with("--diff="): di = int(a.substr(7))
	print("ATTENTE debut")
	var ta := 0
	while jeu.li.ind.L.is_empty() or not jeu.li.re.pret or not jeu.li.rail.pret:
		ta += 1
		if ta % 200 == 0: print("ATTENTE ", ta, " ", jeu.li.ind.L.size(), " ", jeu.li.re.pret, " ", jeu.li.rail.pret)
		await get_tree().process_frame
	print("ATTENTE prets")
	if "--tarifs" in OS.get_cmdline_user_args():
		# reglage : le meme niveau de difficulte, trois prix du billet
		jeu.li.tarif_route = [0.28, 0.36, 0.46][di]
		print("JOUEUR tarif ", jeu.li.tarif_route)
		di = 1; ans = 35
	jeu.partie.nouvelle({"nom": "Essai", "mode": "libre", "diff": di})
	print("ATTENTE nouvelle")
	jeu.li.reprendre()
	jeu.partie.regl["autosave"] = false
	var g: Dictionary = jeu.partie.g
	var li = jeu.li
	var fait := {}; var refus := {}
	var t0 := Time.get_ticks_msec()
	var N: String = ["prudent", "moyen", "expert"][jo]
	print("JOUEUR ", N, " difficulte ", di, " depart ", roundi(g.argent))
	# les villes, de la plus grande a la plus petite
	var V := range(li.villes.size())
	V.sort_custom(func(a, b): return li.pop[a] > li.pop[b])
	for m in ans * 12:
		if m % 6 == 0:
			var neuves := 0
			var cap: int = [1 if g.lignes.size() < 4 else 0, 1, 2][jo]
			if jo == 1 and m % 12: cap = 0
			var essais_ := 0
			for k in V:
				if neuves >= cap or essais_ >= 6: break
				if fait.has(k) or int(refus.get(k, -99)) > m - 60: continue
				essais_ += 1
				var p: Dictionary = li.plan_express(k, k)
				if not p.has("cout"): refus[k] = m; continue
				if p.cout > g.argent * [0.6, 0.55, 0.7][jo]: continue
				var pr: Dictionary = li.ges.prevoir(p, 1)
				if pr.net <= 0.0 or p.cout / pr.net > [9.0, 7.0, 5.0][jo]: refus[k] = m; continue
				var l: Dictionary = li.construire_express(p)
				if l.is_empty(): refus[k] = m; continue
				fait[k] = true; neuves += 1
				if jo > 0 and jeu.partie.a(16): l.chef = true
			# un joueur attentif ajoute un vehicule la ou l'on attend, et renouvelle les vieux
			if jo > 0:
				for l in g.lignes:
					var att := 0.0
					for i in l.arrets: att += li.arret(i).pax
					var vs: Array = li.vehicules_de(l.id)
					if l.get("mode", "route") == "route" and vs.size() < 6 and att > 30.0 * vs.size() and l.gain >= 0.0:
						var mb: String = li.meilleur_bus(false)
						if li.fiches[mb].p < g.argent * 0.35: li.acheter(l, mb)
					for v in vs: if li.vie.age(v) >= li.vie.duree(v) and li.vie.prix_neuf(v) < g.argent * 0.5: li.vie.renouveler(v)
				if g.emprunt > 0.0 and g.argent > g.emprunt * 2.0: g.argent -= g.emprunt; g.emprunt = 0.0
			await get_tree().process_frame
		_couler(1)
		# pourquoi il n'y a pas de question ce mois-ci
		var raison_ := ""
		if int(g.mois) + 1 < int(li.chx.d().pro): raison_ = "pas encore"
		elif g.lignes.is_empty(): raison_ = "aucune ligne"
		elif not li.chx.libre(): raison_ = "trop tot"
		elif jeu.mode != "carte": raison_ = "mode " + jeu.mode
		elif jeu.cadre.visible: raison_ = "cadre " + jeu.panneaux.actuel
		elif jeu.outils.outil != "": raison_ = "outil " + jeu.outils.outil
		var avant_ := choix_n
		var tm := Time.get_ticks_usec()
		jeu.partie._mois()
		tm = Time.get_ticks_usec() - tm; mois_ms.append(tm / 1000.0)
		if jeu.panneaux.actuel == "bilan_an" and jeu.cadre.visible: bilans_n += 1
		if jeu.panneaux.actuel == "sncf" and jeu.cadre.visible: li.his.choisir("region" if jo == 2 else "libre")
		if li.chx.en_cours.size():          # le joueur repond : la premiere reponse qu'il peut payer
			choix_n += 1
			for i in li.chx.en_cours.c.size(): if li.chx.repondre(li.chx.en_cours, i): break
			li.chx.en_cours = {}
		if jeu.cadre.visible: jeu.cadre.fermer()
		jeu.partie.retenue = false
		if choix_n == avant_: quoi_n[raison_] = quoi_n.get(raison_, 0) + 1
		# les sponsors : il accepte ce qu'on lui propose
		if jo > 0 and m % 3 == 0: _accepter_pub()
		if m < 6: print("ATTENTE mois ", m, " ", Time.get_ticks_msec() - t0, " ms")
		if m % 60 == 59 or m == 95:
			var plus := 0.0; var moins := 0.0
			for k in g.an_avant.plus: plus += g.an_avant.plus[k]
			print("  QUESTIONS depuis le debut : ", choix_n, " en ", (m + 1) / 12, " ans ; sinon ", quoi_n)
			print("  PART des sponsors dans les recettes : ", snappedf(100.0 * g.an_avant.plus.get("pub", 0.0) / maxf(1.0, plus), 0.1), " %")
			for k in g.an_avant.moins: moins += g.an_avant.moins[k]
			print("JOUEUR %s d%d %s : argent %d, emprunt %d, lignes %d, vehicules %d, voyageurs %d, niveau %d, an passe + %d - %d %s, %d s" % [N, di, jeu.partie.date(), g.argent, g.emprunt, g.lignes.size(), g.vehicules.size(), g.voyageurs, g.niveau, plus, moins, g.an_avant.plus, (Time.get_ticks_msec() - t0) / 1000])
	mois_ms.sort()
	print("FIN JOUEUR ", N, " ; questions en ", ans, " ans : ", choix_n, ", bilans ", bilans_n, " ; fin de mois mediane ", snappedf(mois_ms[mois_ms.size() / 2], 0.1), " ms, pire ", snappedf(mois_ms[-1], 0.1), " ms")

## un vrai doigt : on touche l'ecran, on n'appelle jamais la page directement
func _doigt(p: Vector2) -> void:
	var q: Vector2 = get_viewport().get_screen_transform() * p
	for bas in [true, false]:
		var e := InputEventScreenTouch.new()
		e.index = 0; e.position = q; e.pressed = bas
		Input.parse_input_event(e)
		for i in 3: await get_tree().process_frame
func _boutons(n: Node) -> Array:
	var L := []
	for c in n.find_children("*", "Button", true, false):
		if c.is_visible_in_tree() and not c.disabled and Rect2(Vector2.ZERO, get_viewport().get_visible_rect().size).has_point(c.get_global_rect().get_center()): L.append(c)
	return L
func _nom_b(b: Button) -> String:
	if b.text != "": return b.text
	for l in b.find_children("*", "Label", true, false): return l.text
	return "sans texte"
func _croix() -> Vector2:
	# le bouton de fermeture : le plus haut et le plus a droite du cadre
	var m := Vector2.ZERO; var bs := -1e9
	for b in _boutons(jeu.cadre):
		var c: Vector2 = b.get_global_rect().get_center()
		if c.x - c.y * 3.0 > bs: bs = c.x - c.y * 3.0; m = c
	return m
func _doigts() -> void:
	print("DOIGT emulation ", Input.emulate_mouse_from_touch, " ecran ", get_viewport().get_visible_rect().size)
	var ok := 0; var ko := []
	for tour in 2:
		# au retour d'une partie, l'accueil doit encore repondre
		if tour:
			jeu.commencer({"comp": "plm", "nom": "Compagnie du Sud", "couleur": "#2f8a4a", "mode": "libre", "diff": 1})
			await attendre()
			jeu.cadre.fermer()
			await jeu.conduire()
			for i in 30: await get_tree().process_frame
			jeu.accueillir()
			for i in 5: await get_tree().process_frame
		var n: int = _boutons(jeu.accueil).size()
		for i in n:
			var b: Button = _boutons(jeu.accueil)[i]
			var t := _nom_b(b)
			if t == "Continuer": continue
			await _doigt(b.get_global_rect().get_center())
			if jeu.cadre.visible: ok += 1
			else: ko.append("accueil %d : %s" % [tour, t])
			if jeu.cadre.visible:
				await _doigt(_croix())
				if jeu.cadre.visible: ko.append("croix de " + t); jeu.cadre.fermer()
				else: ok += 1
	# une partie se lance avec le doigt
	for b in _boutons(jeu.accueil): if _nom_b(b) == "Nouvelle partie": await _doigt(b.get_global_rect().get_center()); break
	await photo("doigt-nouvelle")
	for b in _boutons(jeu.cadre): if _nom_b(b) in ["Commencer", "Partir", "C’est parti", "Grand départ", "Ouvrir la compagnie", "Créer la compagnie"]: await _doigt(b.get_global_rect().get_center()); break
	print("DOIGT boutons du cadre : ", _boutons(jeu.cadre).map(func(b): return _nom_b(b)))
	print("DOIGT nouvelle partie lancee : ", jeu.mode)
	jeu.cadre.fermer()
	if jeu.mode != "carte": jeu.commencer({"comp": "plm", "nom": "Compagnie du Sud", "couleur": "#2f8a4a", "mode": "libre", "diff": 1})
	await attendre()
	jeu.cadre.fermer()
	for i in 5: await get_tree().process_frame
	var c0: Vector3 = jeu.cible; var d0: float = jeu.dist
	for i in _boutons(jeu.barre).size():
		var L := _boutons(jeu.barre)
		if i >= L.size(): break
		var t := _nom_b(L[i])
		var v0: float = jeu.partie.vitesse; var a0: String = jeu.panneaux.actuel; var vu: bool = jeu.cadre.visible; var m0: String = jeu.mode
		await _doigt(L[i].get_global_rect().get_center())
		var bon: bool = jeu.partie.vitesse != v0 or jeu.panneaux.actuel != a0 or jeu.cadre.visible != vu or jeu.mode != m0
		print("DOIGT barre ", i, " ", t, " : ", "change" if bon else "rien", " ", jeu.panneaux.actuel, " vitesse ", jeu.partie.vitesse, " carte bougee ", c0.distance_to(jeu.cible) > 0.5 or absf(d0 - jeu.dist) > 0.5)
		if jeu.mode != "carte": jeu.carte()
		jeu.cadre.fermer()
		jeu.cible = c0; jeu.dist = d0
		for k in 3: await get_tree().process_frame
	print("DOIGT ", ok, " bons, rates ", ko)
	jeu.accueillir()
	for i in 5: await get_tree().process_frame

func _neufs() -> void:
	var n := 0
	for k in jeu.li.sim.formes: if jeu.li.sim.formes[k][0].size() > 11: n += 1
	print("NEUFS ", n, " modeles ; triangles de pres au plus ", jeu.li.sim.formes.values().filter(func(e): return e[0].size() > 11).map(func(e): return int(e[0][4]) / 3).max())
	jeu.cadre.fermer()
	# un grand pre plat, loin des villes et des routes
	var c := Vector3(13000, 0, 6500)
	var gq := RandomNumberGenerator.new()
	gq.seed = 5
	for e in 4000:
		var x_ := gq.randf_range(9000, 17000); var z_ := gq.randf_range(5000, 11000)
		if jeu.li.ville_en(x_, z_, 700.0) >= 0 or jeu.li.re.accrocher(x_, z_ + 40.0, 130.0).size(): continue
		var bas := 1e9; var haut := -1e9
		for a in 9:
			var h_: float = jeu.hauteur(x_ + (a % 3 - 1) * 30.0, z_ + (a / 3) * 45.0)
			bas = minf(bas, h_); haut = maxf(haut, h_)
		if bas > 2.0 and haut - bas < 1.6: c = Vector3(x_, bas, z_); break
	print("NEUFS pre ", c)
	var L := ["b_dedion", "b_kx", "b_tn4", "b_c23", "b_chausson", "b_s45", "b_pcm", "b_o305g", "b_fr1", "b_citaro"]
	var T := ["v_pacific", "v_r141", "v_bugatti", "v_x3800", "v_cc7107", "v_bb9200", "v_cc6500", "v_rtg", "v_tgv", "v_tgvdx"]
	# les voitures refaites, sur une troisieme rangee
	var W_ := ["v_vinox", "v_vgc", "v_v3", "v_vl", "v_tgva", "v_vta", "v_tgvr", "v_vr", "v_vt", "v_vdd"]
	var ins := []
	for r in 3:
		for i in 10:
			var id: String = [L, T, W_][r][i]
			var x := RenderingServer.instance_create2(jeu.li._forme(id, 0), jeu.get_world_3d().scenario)
			RenderingServer.instance_geometry_set_material_override(x, jeu.monde.mat_modele.get_rid())
			var k := Color("#2f8a4a")
			RenderingServer.instance_geometry_set_shader_parameter(x, "teinte", Vector4(k.r, k.g, k.b, 1))
			RenderingServer.instance_geometry_set_shader_parameter(x, "fuseau", Vector4(0, 0, 1, 1))
			var p := c + Vector3((i % 5) * 9.0 - 18.0, 0, r * 52.0 + (i / 5) * 26.0)
			p.y = jeu.hauteur(p.x, p.z) + 0.6
			RenderingServer.instance_set_transform(x, Transform3D(Basis(Vector3.UP, -PI / 2.0 + 0.5), p))
			ins.append(x)
	jeu.ui.visible = false
	await vue("neufs-bus", c.x, c.z + 13.0, 52.0, 0.0)
	await vue("neufs-trains", c.x, c.z + 65.0, 66.0, 0.0)
	await vue("neufs-voitures", c.x, c.z + 117.0, 62.0, 0.0)
	# les roues et les bielles, de tout pres, a trois moments
	for t_ in 3:
		for x in ins: RenderingServer.instance_geometry_set_shader_parameter(x, "tour", 0.001 + t_ * 0.7)
		await vue("neufs-roues%d" % t_, c.x - 16.0, c.z + 54.0, 15.0, 1.1)
	jeu.ui.visible = true
	for x in ins: RenderingServer.free_rid(x)

## les retours du 27 decembre : zones, aide, deux doigts, fleches, roues, quoi de neuf
func _doigts2(a: Vector2, b: Vector2, va: Vector2, vb: Vector2, n: int) -> void:
	for k in 2:
		var e := InputEventScreenTouch.new()
		e.index = k; e.pressed = true; e.position = [a, b][k]
		jeu._unhandled_input(e)
	for i in n:
		for k in 2:
			var e := InputEventScreenDrag.new()
			e.index = k; e.relative = [va, vb][k]; e.position = [a, b][k] + e.relative * (i + 1)
			jeu._unhandled_input(e)
		await get_tree().process_frame
	for k in 2:
		var e := InputEventScreenTouch.new()
		e.index = k; e.pressed = false
		jeu._unhandled_input(e)
## combien d'objets prennent une place dans la reserve de 4 096 du telephone : avant et apres
func _places(n: String) -> void:
	var m: Node = jeu.monde
	var dec := 0
	for q in m.deco_pret:
		if not m.deco_pret[q] is Array: continue
		if q % 8 == 2: dec += m.deco_pret[q][0].size()
		else: dec += 1
	var ma := 0
	for c in m.detail: ma += m.detail[c].size()
	var mo: int = m.monu_vus.filter(func(x): return x.i.is_valid()).size()
	print("PLACES ", n, " : avant ", dec + ma + mo, " sur 4096 (decor ", dec, ", maisons ", ma, ", lieux ", mo, "), maintenant ", ma)
## les bords de la carte : le pays continue, les panneaux disent ou
func _limites() -> void:
	await jeu.continuer(4)
	var t := Time.get_ticks_msec()
	while not jeu.bords.pret and Time.get_ticks_msec() - t < 90000: await get_tree().process_frame
	print("BORDS prets ", jeu.bords.pret, " en ", Time.get_ticks_msec() - t, " ms, morceaux ", jeu.bords.get_child_count())
	jeu.barre.visible = true
	for q in [["belgique", 18500, 500, 1500, 0.0], ["suisse", 31500, 9900, 1500, -PI / 2.0], ["italie", 31500, 16800, 1300, -PI / 2.0], ["espagne", 500, 18600, 1500, PI / 2.0], ["corse", 24000, 21500, 1800, PI], ["france", 16000, 11000, 21000, 0.0]]:
		jeu.voir(q[1], q[2], q[3]); jeu.lacet = q[4]; jeu.incline = -28.0 if q[3] < 9000 else 0.0
		for i in 110: await get_tree().process_frame
		await photo("bord-" + String(q[0]))
	jeu.lacet = 0.0; jeu.incline = 0.0
	jeu.accueillir()

## une longue promenade : assez de rues pour que la memoire se vide et se remplisse, puis retour au depart. Aucun immeuble ne doit manquer
func _promenade() -> void:
	await jeu.continuer(4)
	var m: Node = jeu.monde
	await jeu.conduire()
	var o: Vector3 = jeu.auto.global_position
	await photo("prom-avant")
	jeu.set_process(false)
	var trous := 0; var tous := 0; var maxi_ := 0
	var pts := []
	for k in 60: pts.append(o + Vector3(sin(k * 0.55) * (60.0 + k * 13.0), 2.0, cos(k * 0.55) * (60.0 + k * 13.0)))
	pts.append(o)
	for p: Vector3 in pts:
		jeu.cam.position = p + Vector3(0, 2.0, 0)
		for i in 45:
			m.suivre(p); m.details(p, 105.0)
			if i % 3 == 0: m.decor(p)
			await get_tree().process_frame
		for c in m.detail_mm:
			for q in m.detail_mm[c]:
				tous += 1
				if not m.modeles.has(q[1]): trous += 1
		maxi_ = maxi(maxi_, m.modeles.size())
	print("PROMENADE immeubles vus ", tous, ", modele perdu ", trous, ", repares ", m.repares, ", modeles en memoire au plus ", maxi_, ", comptes negatifs ", m.tenus.values().filter(func(x): return x < 0).size())
	jeu.set_process(true)
	for i in 30: await get_tree().process_frame
	await photo("prom-apres")
	_places("apres la promenade")
	jeu.carte()
	jeu.accueillir()

func _reserve() -> void:
	await jeu.continuer(4)
	for q in [["Paris", 500.0], ["Paris", 1500.0], ["Lyon", 700.0], ["Marseille", 700.0], ["Nice", 600.0]]:
		for v in jeu.monde.infos.villes: if v[0] == q[0]: jeu.voir(v[1], v[2], q[1])
		for i in 160: await get_tree().process_frame
		_places("carte " + String(q[0]) + " " + str(q[1]))
	jeu.panneaux.depart_auto()
	for i in 8: await get_tree().process_frame
	await photo("ui-depart")
	await jeu.conduire()
	for k in 5:
		for i in 40: await get_tree().process_frame
		_places("volant Nice")
	await photo("libre-volant")
	jeu.panneaux.ouvrir("plan_auto")
	for i in 20: await get_tree().process_frame
	await photo("ui-plan1")
	var pl: Control = jeu.panneaux.plan_a
	pl._toucher(pl.size * Vector2(0.78, 0.25))
	pl.elan_z = -2.6
	for i in 60: await get_tree().process_frame
	print("PLAN but ", pl.but, " ", pl.but_nom, " echelle ", pl.k)
	await photo("ui-plan2")
	var bu: Vector3 = pl.but
	pl.aller(Vector2(16000, 11000), 0.001)
	for i in 90: await get_tree().process_frame
	await photo("ui-plan3")
	jeu.cadre.fermer()
	jeu.guider(bu, "Nice")
	for i in 40: await get_tree().process_frame
	print("GUIDE ", jeu.ai.guide.size(), " points, virage ", jeu.ai.g_tour)
	await photo("libre-guide")
	jeu.ui._action("regl")
	for i in 8: await get_tree().process_frame
	await photo("ui-regl-auto")
	jeu.cadre.fermer()
	jeu.carte()
	jeu.accueillir()

## les entrees de tunnel, vues de la voie, d'en haut et de l'interieur
func _tunnels() -> void:
	await jeu.continuer(4)
	var pa: Node = jeu.partie
	var R: Node = jeu.li.rail
	while not R.pret: await get_tree().process_frame
	jeu.partie.vitesse = 0
	jeu.partie.g.meteo = "clair"
	jeu.temps.heure = 0.42
	var faits := 0
	for q in [["Grenoble", "Chambéry"], ["Nice", "Menton"], ["Digne-les-Bains", "Sisteron"], ["Briançon", "Gap"], ["Nice", "Cannes"], ["Clermont-Ferrand", "Le Puy-en-Velay"], ["Annecy", "Albertville"], ["Sospel", "Breil-sur-Roya"], ["Grenoble", "Gap"]]:
		if faits >= 3: break
		if _iv(q[0]) < 0 or _iv(q[1]) < 0: continue
		var p: Dictionary = R.plan_express(_iv(q[0]), _iv(q[1]), false)
		if not p.get("ok", false) or not p.has("voie") or p.voie.tunnel < 40.0: print("TUNNEL ", q, " aucun, ", p.get("pourquoi", "")); continue
		R.construire_express(p)
		await get_tree().process_frame
		var V: Dictionary = pa.g.voies[-1]
		var L: PackedVector3Array = R.points(V)
		var E: PackedByteArray = R._etats(L)
		var n1 := 0; var n2 := 0
		for e in E: n1 += int(e == 1); n2 += int(e == 2)
		var P := []
		for i in range(3, L.size() - 4): if (E[i] == 2) != (E[i + 1] == 2): P.append(i)
		print("TUNNEL ", q, " : ", n2, " pas en tunnel, ", n1, " en tranchee, ", P.size(), " entrees, coupes ", jeu.monde.coupes.values().map(func(c): return c.size()))
		if P.is_empty(): continue
		faits += 1
		if faits == 1:
			# les signaux au bout des quais, en 1900 puis en 1970
			for y in [1900, 1970]:
				pa.aller_an(y)
				jeu.set_process(false)
				for z in jeu.li.signaux.S.slice(-2):
					var b0: Transform3D = z[0]
					jeu.voir(b0.origin.x, b0.origin.z, 160.0)
					jeu.cam.position = b0 * Vector3(4.5, 3.6, -13.0)
					jeu.cam.look_at(b0 * Vector3(0.6, 3.9, 0))
					jeu.cam.near = 0.1
					for k in 60:
						jeu.monde.suivre(jeu.cam.position)
						await get_tree().process_frame
					await photo("signal-%d" % y)
					print("SIGNAL ", y, " ferme ", jeu.li.signaux.ferme(z))
				jeu.set_process(true)
				await get_tree().process_frame
		var i: int = P[0]
		var av: Vector3 = (L[i + 1] - L[i]).normalized() * (1.0 if E[i + 1] == 2 else -1.0)
		var o: Vector3 = R._seuil(L[i], L[i + 1], E[i] == 2)
		var co := av.cross(Vector3.UP).normalized()
		jeu.voir(o.x, o.z, 160.0)
		for k in 60: await get_tree().process_frame
		jeu.set_process(false)
		jeu.barre.visible = false
		var S := [["voie", o - av * 26.0 + Vector3(0, 3.0, 0), o + Vector3(0, 3.6, 0)], ["haut", o - av * 34.0 + co * 20.0 + Vector3(0, 24, 0), o + Vector3(0, 3, 0)], ["dedans", o + av * 22.0 + Vector3(0, 3.0, 0), o + Vector3(0, 3.0, 0)]]
		for s in S:
			jeu.cam.position = s[1]
			jeu.cam.look_at(s[2])
			jeu.cam.near = 0.1
			for k in 40:
				jeu.monde.suivre(s[1])
				await get_tree().process_frame
			await photo("tun-%s-%s" % [q[0].left(5), s[0]])
		jeu.barre.visible = true
		jeu.set_process(true)
	jeu.accueillir()

## chaque cabine, vue de la place du conducteur
## la boite manuelle : chaque rapport a sa pointe
func _manuelle() -> void:
	await jeu.continuer(4)
	jeu.partie.poser_reglage("boite", "main")
	await jeu.conduire()
	for i in 40: await get_tree().process_frame
	var a = jeu.auto
	print("BOITE rapports ", a.rapports(), " pointes ", range(1, a.rapports() + 1).map(func(r): return roundi(a.pointe(r) * 3.6)))
	var V := []
	for r in 3:
		for i in 200:
			a.gaz = 1.0
			await get_tree().physics_frame
		V.append([a.rapport, roundi(a.vitesse() * 3.6)])
		if r == 1: await photo("boite")
		a.passer(1)
	print("BOITE vitesses atteintes ", V)
	jeu.partie.poser_reglage("boite", "auto")
	jeu.carte()

## les immeubles invisibles au volant : le meme endroit, plusieurs facons de dessiner. L'image dit la verite, pas la memoire
func _image() -> Image:
	for i in 4: await get_tree().process_frame
	await RenderingServer.frame_post_draw
	var im := get_viewport().get_texture().get_image()
	im.resize(300, 135, Image.INTERPOLATE_BILINEAR)
	return im
func _ecart(a: Image, b: Image) -> float:
	var n := 0
	for y in 135: for x in 300:
		var p := a.get_pixel(x, y); var q := b.get_pixel(x, y)
		if absf(p.r - q.r) + absf(p.g - q.g) + absf(p.b - q.b) > 0.45: n += 1
	return n / 405.0
func _examen(nom: String) -> void:
	var m: Node = jeu.monde
	await attendre()
	await photo("fan-%s-a" % nom)
	var A: Image = await _image()
	# combien de maisons proches, et que tiennent-elles vraiment ?
	var o: Vector3 = jeu.auto.global_position
	var n := 0
	for c in m.detail_mm:
		for k in m.detail_mm[c].size():
			var q: Array = m.detail_mm[c][k]
			n += 1
			if n % 23 == 1:
				var bu := RenderingServer.multimesh_get_buffer(q[0])
				var me: RID = RenderingServer.multimesh_get_mesh(q[0])
				print("FANTOME ", nom, " carre ", c, " modele ", q[1], " meme maille ", me == m.modeles[q[1]][0], " surfaces ", RenderingServer.mesh_get_surface_count(me), " boite ", RenderingServer.mesh_get_custom_aabb(me), " porteur ", bu, " visibles ", RenderingServer.multimesh_get_visible_instances(q[0]), " aabb ", RenderingServer.multimesh_get_aabb(q[0]))
	print("FANTOME ", nom, " an ", m.annee, " partie ", jeu.partie.an(), " carres ", m.detail.size(), " maisons ", n, " auto ", o)
	if n < 40: print("ECHEC : %d maisons proches seulement en plein Nice, en %d" % [n, m.annee])
	# les memes maisons, avec la matiere du decor
	for c in m.detail: for i in m.detail[c]: if (i as RID).is_valid(): RenderingServer.instance_geometry_set_material_override(i, m.mat_decor.get_rid())
	var B: Image = await _image()
	await photo("fan-%s-b" % nom)
	# les maisons proches refaites a neuf
	for c in m.detail.keys(): m._oter_maisons(c); m._groupe(c, true)
	m.detail.clear(); m.detail_plein.clear()
	await attendre()
	var C: Image = await _image()
	await photo("fan-%s-c" % nom)
	# le reglage de secours : les maisons lointaines seulement
	m.detaille = false
	for i in 20: await get_tree().process_frame
	var D: Image = await _image()
	await photo("fan-%s-d" % nom)
	m.detaille = true
	print("FANTOME ", nom, " ecart avec la version lointaine : tel quel ", snappedf(_ecart(A, D), 0.1), " %, autre matiere ", snappedf(_ecart(B, D), 0.1), " %, refaites ", snappedf(_ecart(C, D), 0.1), " %")
	jeu.carte()
	for i in 20: await get_tree().process_frame
func _fantomes() -> void:
	await jeu.admin.nouveau()
	jeu.partie.sauver()
	await _limites()
	await jeu.continuer(4)
	# les fleches vertes du trajet, vues par le conducteur : l'auto est posee sur le trajet, dans le bon sens
	jeu.partie.aller_an(1950)
	jeu.partie.g.meteo = "clair"
	jour()
	jeu.vue_int = false
	await jeu.conduire()
	var but: Vector3 = jeu.auto.global_position + Vector3(330, 0, 260)
	var ac: Dictionary = jeu.li.re.accrocher(but.x, but.z, 90.0)
	if ac.size(): but = ac.p
	jeu.ai.tracer(but, "Essai")
	for i in 20: await get_tree().process_frame
	var gu: Array = Array(jeu.ai.guide)
	print("FLECHES ", gu.size(), " points vers ", but)
	if gu.size() < 8: print("ECHEC : pas de trajet")
	else:
		for k in [4, gu.size() / 2]:
			var u: Vector3 = gu[k + 2] - gu[k]
			u.y = 0.0
			jeu.auto.global_transform = Transform3D(Basis.looking_at(-u.normalized()), gu[k] + Vector3(0, 0.7, 0))
			jeu.auto.relancer(Vector3.ZERO)
			for i in 60: await get_tree().process_frame
			await attendre()
			await photo("guide-%d" % k)
		jeu.vue_int = true
		for i in 30: await get_tree().process_frame
		await photo("guide-dedans")
	jeu.vue_int = false
	jeu.carte()
	for i in 10: await get_tree().process_frame
	for q in [["1900", 1900, false], ["1980", 1980, false], ["1900bis", 1900, true]]:
		if q[2]: await jeu.continuer(4)
		jeu.partie.aller_an(q[1])
		jeu.partie.g.meteo = "clair"
		jour()
		jeu.vue_int = false
		var t: Array = jeu.trafic.depart(jeu.NICE)
		await jeu.conduire(t[0], t[1])
		for i in 40: await get_tree().process_frame
		await _examen(q[0])
	for v in ["Grasse", "Grenoble", "Briançon", "Clermont-Ferrand", "Paris", "Nancy"]:
		if _iv(v) < 0: print("FANTOME absente ", v); continue
		jeu.partie.aller_an(1900)
		jeu.admin.aller(v)
		for i in 10: await get_tree().process_frame
		await jeu.conduire()
		await attendre()
		var m: Node = jeu.monde
		var nb := 0; var att := 0
		for c in m.detail:
			nb += m.detail_mm.get(c, []).size()
			for k in m.pres[c].y: if int(m.pa[(m.pres[c].x + k) * 20 + 19]) / 2 <= 0: att += 1
		print("FANTOME ", v, " altitude ", roundi(jeu.auto.global_position.y), " : ", nb, " maisons proches en 1900, ", att, " attendues")
		if nb < 5: print("ECHEC : rue vide a ", v)
		await photo("fan-" + v.left(5))
		jeu.carte()
		for i in 10: await get_tree().process_frame
	print("LAMPES ", jeu.monde.noms_f.size(), " lampe ", jeu.monde.noms_f.get("lampe"), " lampe_80 ", jeu.monde.noms_f.get("lampe_80"), " formes ", jeu.monde.formes_t.size())

## la meme rue en 1920, 1950 et 1980 : les lampadaires suivent, et le vieux kiosque garde ou non
func _epoques() -> void:
	await jeu.continuer(4)
	for y in [1920, 1950, 1980]:
		jeu.partie.aller_an(y)
		jeu.partie.g.meteo = "clair"
		jeu.temps.heure = 0.42
		jeu.vue_int = false
		await jeu.conduire()
		for i in 150: await get_tree().process_frame
		await photo("epoque-%d" % y)
		print("EPOQUE ", y, " lampes ", jeu.monde.lampe_de.values().count(0), " / ", jeu.monde.lampe_de.values().count(1), " / ", jeu.monde.lampe_de.values().count(2))
		jeu.carte()
		for i in 20: await get_tree().process_frame

## l'auto fonce sur les objets les plus proches : elle doit s'arreter dessus ; puis la carte du trajet a trois echelles
func _solide_() -> void:
	jeu.partie.aller_an(2001) if jeu.partie.has_method("aller_an") else null
	jeu.cible = jeu.NICE
	jeu.temps.heure = 0.45
	await jeu.conduire()
	for i in 200: await get_tree().process_frame
	var M: Node = jeu.monde
	print("SOLIDES tuiles ", M.solides.size(), " carres durs ", M.barres.size(), " objets ", M.hit.get("objets", 0), " formes ", M.emp.size(), " soubassements ", M.detail_so.size())
	var p: Vector3 = jeu.auto.global_position
	var T := []
	for q in M.solides: for c in M.solides[q]: for z in M.solides[q][c]:
		var d: float = Vector2(z[0].origin.x - p.x, z[0].origin.z - p.z).length()
		if d < 90.0 and absf(z[0].origin.y - 0.75 - jeu.hauteur(z[0].origin.x, z[0].origin.z)) < 0.5: T.append([d, z])
	T.sort_custom(func(x, y): return x[0] < y[0])
	var arret := 0; var essais_ := 0
	for i in range(0, T.size(), maxi(1, T.size() / 12)):
		if essais_ >= 12: break
		var z: Array = T[i][1]; var o: Vector3 = z[0].origin
		# on part de la rue la plus proche, droit dessus
		var r: Dictionary = jeu.li.re.accrocher(o.x, o.z, 30.0)
		if r.is_empty(): continue
		var u := Vector3(o.x - r.p.x, 0, o.z - r.p.z)
		if u.length() < 3.5: continue
		u = u.normalized()
		var s := o - u * 7.5
		jeu.auto.global_transform = Transform3D(Basis.looking_at(-u), Vector3(s.x, jeu.hauteur(s.x, s.z) + 0.7, s.z))
		jeu.auto.relancer(Vector3.ZERO)
		for k in 20: await get_tree().physics_frame
		var loin := 0.0
		for k in 150:
			jeu.auto.gaz = 1.0; jeu.auto.volant = 0.0
			await get_tree().physics_frame
			loin = maxf(loin, (jeu.auto.global_position - o).dot(u))
		essais_ += 1
		if loin < 1.2: arret += 1
		else: print("SOLIDES traverse ", o.round(), " demi ", z[1], " passe de ", snappedf(loin, 0.1))
		if essais_ == 1: await photo("bou-choc")
	print("SOLIDES arretee ", arret, " fois sur ", essais_)
	jeu.auto.gaz = 0.0
	# la maison la plus en pente du quartier : on regarde dessous
	var pire_ := 0.0; var ou_ := Vector3.ZERO; var dates := 0
	for c in M.pres:
		if Vector2(c.x * 64.0 + 32.0 - jeu.NICE.x, c.y * 64.0 + 32.0 - jeu.NICE.z).length() > 1500.0: continue
		var z: Vector2i = M.pres[c]
		for q in z.y:
			var h := (z.x + q) * 20
			var ne := int(M.pa[h + 19]) / 2
			if ne > 0: dates += 1
			if ne > 101 or M.pa[h + 6] < 4.0 or M.pa[h + 18] < -100.0: continue
			var b := Basis(Vector3.UP, M.pa[h + 3])
			for s in [Vector3(1, 0, 1), Vector3(-1, 0, 1), Vector3(1, 0, -1), Vector3(-1, 0, -1)]:
				var o: Vector3 = Vector3(M.pa[h + 1], M.pa[h + 18], M.pa[h + 2]) + b * (s * Vector3(M.pa[h + 6], 0, M.pa[h + 7]) * 0.5)
				var e: float = o.y - jeu.hauteur(o.x, o.z)
				if e > pire_ and e < 5.0: pire_ = e; ou_ = o + b * s * 9.0
	print("MAISONS datees ", dates, " pire vide ", snappedf(pire_, 0.1), " m")
	if ou_ != Vector3.ZERO:
		await jeu.conduire_a(ou_)
		for i in 160: await get_tree().process_frame
		print("MAISONS soubassements ", M.detail_so.size())
		jeu.auto.global_position = Vector3(ou_.x, jeu.hauteur(ou_.x, ou_.z) + 0.7, ou_.z)
		await photo("bou-pente")
	jeu.panneaux.plan_auto()
	for q in [0.42, 0.10, 0.05]:
		jeu.panneaux.plan_a.k = q
		var t0 := Time.get_ticks_msec(); var pire := 0; var der := t0
		for k in 90:
			await get_tree().process_frame
			pire = maxi(pire, Time.get_ticks_msec() - der); der = Time.get_ticks_msec()
		print("CARTE echelle ", q, " pire image ", pire, " ms, prete ", not jeu.panneaux.plan_a.prep)
		await photo("bou-carte-%d" % roundi(q * 100))
	jeu.cadre.fermer()
	jeu.carte()

## le guidage vu du siege : tout droit, puis juste avant un virage
func _fleches_() -> void:
	jeu.cible = jeu.NICE
	jeu.temps.heure = 0.45
	await jeu.conduire()
	jeu.vue_int = true
	var v: Dictionary = jeu.li.villes[_iv("Villefranche-sur-Mer")]
	jeu.guider(Vector3(v.x, 0, v.z), "Villefranche-sur-Mer")
	var fait := 0
	for i in range(2, jeu.ai.guide.size() - 2, 2):
		var gu: PackedVector3Array = jeu.ai.guide
		if i >= gu.size() - 2 or fait >= 3: break
		var u := gu[i + 1] - gu[i]; u.y = 0.0
		if u.length() < 0.3: continue
		jeu.ai.g_i = i; jeu.ai._virage()
		var t: Array = jeu.ai.g_tour
		if fait == 0 or t.size() and t[1] > 18.0 and t[1] < 34.0:
			u = u.normalized()
			jeu.auto.global_transform = Transform3D(Basis.looking_at(-u), gu[i] + u.cross(Vector3.UP) * 1.75 + Vector3(0, 0.6, 0))
			jeu.auto.relancer(Vector3.ZERO)
			for k in 70: await get_tree().process_frame
			await photo("bou-guide%d" % fait)
			fait += 1
	jeu.carte()

## les boutons a icones : train a quai puis en route, bus a l'arret puis en route, auto
func _bou_conduite() -> void:
	await jeu.continuer(4)
	await _solide_()
	await _fleches_()
	jeu.admin.aller("Nice")
	for i in 30: await get_tree().process_frame
	jeu.partie.g.meteo = "clair"
	jeu.temps.heure = 0.45
	for q in [["tgv", true], ["pacific", true], ["cristalis", false]]:
		await jeu.admin.essayer(q[0], q[1])
		for i in 700: await get_tree().process_frame
		jeu.partie.vitesse = 1
		await photo("bou-%s-quai" % q[0])
		if jeu.mode == "poste":
			var po: Node = jeu.poste
			for i in 400:
				if po.w().get("etat", "") == "route": break
				if i % 40 == 0: po.portes()
				await get_tree().process_frame
			po.lev = 3
			for i in 200: await get_tree().process_frame
			print("BOUTONS ", q[0], " etat ", po.w().get("etat", ""), " ", po.w().get("msg", ""), " ", roundi(po.vitesse() * 3.6), " km/h zones ", po.zones.keys())
			await photo("bou-%s-route" % q[0])
			po.quitter()
		else:
			var r0: Dictionary = jeu.li.re.accrocher(jeu.auto.global_position.x, jeu.auto.global_position.z, 40.0)
			print("BUS pose a ", snappedf(r0.get("d", 99.0), 0.1), " m du milieu de la rue, de travers de ", roundi(rad_to_deg(acos(clampf(absf(r0.dir.dot(jeu.auto.global_basis.z)), 0.0, 1.0)))) if r0.size() else -1, " degres, chocs ", jeu.auto.chocs)
			jeu.bus.portes()
			for i in 260: await get_tree().process_frame
			await photo("bou-%s-ouvert" % q[0])
			jeu.bus.portes()
			var p0: Vector3 = jeu.auto.global_position
			for i in 90: jeu.auto.gaz = 1.0; await get_tree().physics_frame
			print("BUS avance de ", snappedf(p0.distance_to(jeu.auto.global_position), 0.1), " m, BOUTONS ", q[0], " etat ", jeu.bus.etat, " zones ", jeu.ui.zones.keys())
			await photo("bou-%s-route" % q[0])
			jeu.carte()
		for i in 10: await get_tree().process_frame
	jeu.accueillir()

func _cabines() -> void:
	await jeu.continuer(4)
	jeu.admin.aller("Nice")
	for i in 30: await get_tree().process_frame
	for q in [["pacific", true], ["micheline", true], ["cc7107", true], ["tgv", true], ["tnl1", false], ["tn4h", false], ["cristalis", false]]:
		if not jeu.li.fiches.has(q[0]): print("CABINE absente ", q[0]); continue
		await jeu.admin.essayer(q[0], q[1])
		# le jour au sec, puis la nuit sous la pluie
		var mouille: bool = q[0] in ["micheline", "tn4h"]
		jeu.partie.g.meteo = "pluie" if mouille else "clair"
		jeu.temps.pluie = 0.6 if mouille else 0.0
		jeu.temps.heure = 0.0 if q[0] == "micheline" else 0.45
		for i in 80: await get_tree().process_frame
		var c = jeu.poste.cab if jeu.mode == "poste" else jeu.hab
		print("CABINE ", q[0], " mode ", jeu.mode, " genre ", c.genre if c and is_instance_valid(c) and "genre" in c else "aucun")
		await photo("cab-" + String(q[0]))
		if jeu.mode == "poste":
			jeu.poste.tete = Vector2(2.4, 0.0); jeu.poste.doigt = 9
			for i in 50: await get_tree().process_frame
			await photo("cab-" + String(q[0]) + "-cote")
			jeu.poste.doigt = -1
			jeu.poste.quitter()
		else:
			# le bus : portes, depart, volant, puis l'arret suivant
			jeu.bus.portes()
			for i in 260: await get_tree().process_frame
			await photo("cab-" + String(q[0]) + "-portes")
			jeu.hab.lacet = 2.7
			for i in 40: await get_tree().process_frame
			await photo("cab-" + String(q[0]) + "-salle")
			jeu.hab.lacet = 0.0
			jeu.bus.portes()
			print("BUS etat ", jeu.bus.etat, " vers ", jeu.bus.but.get("nom", ""), " a ", roundi(jeu.bus.distance()), " m, trajet ", jeu.ai.guide.size(), " a bord ", jeu.bus.v.q)
			var p0: Vector3 = jeu.auto.global_position
			jeu.auto.gaz = 1.0
			for i in 90: jeu.auto.gaz = 1.0; await get_tree().physics_frame
			print("BUS avance de ", snappedf(p0.distance_to(jeu.auto.global_position), 0.1), " m, ", roundi(jeu.auto.vitesse() * 3.6), " km/h")
			jeu.vue_int = false
			for i in 40: await get_tree().process_frame
			await photo("cab-" + String(q[0]) + "-dehors")
			# pose a l'arret suivant, arrete : les portes doivent s'ouvrir
			var B: Dictionary = jeu.bus.but
			var r: Dictionary = jeu.li.re.accrocher(B.x, B.z, 40.0)
			jeu.auto.relancer(Vector3.ZERO)
			# on suit les fleches vertes, point par point, comme un vrai trajet
			var gu: Array = Array(jeu.ai.guide)
			for i in gu.size():
				var u: Vector3 = gu[mini(i + 1, gu.size() - 1)] - gu[maxi(i - 1, 0)]
				u.y = 0.0
				if u.length() > 0.1: jeu.auto.global_transform = Transform3D(Basis.looking_at(-u.normalized()), gu[i] + Vector3(0, 0.7, 0))
				jeu.auto.relancer(Vector3.ZERO)
				await get_tree().physics_frame
				await get_tree().physics_frame
			print("BUS suivi ", gu.size(), " points, reste ", roundi(jeu.bus.distance()), " m")
			for i in 60: jeu.auto.gaz = 0.0; jeu.auto.frein = 1.0; await get_tree().physics_frame
			var v0: int = jeu.partie.g.voyageurs
			jeu.bus.portes()
			print("BUS arret ", jeu.bus.etat, " : ", jeu.bus.msg[0], ", voyageurs + ", jeu.partie.g.voyageurs - v0)
			jeu.carte()
		for i in 10: await get_tree().process_frame
	jeu.accueillir()

func _libre() -> void:
	var pa: Node = jeu.partie
	var A: Node = jeu.admin
	jeu.accueillir()
	pa.effacer(4)
	for i in 6: await get_tree().process_frame
	await photo("ui-accueil6")
	jeu.panneaux.quelle_partie()
	for i in 40: await get_tree().process_frame
	await photo("ui-quelle")
	jeu.cadre.fermer()
	for i in 20: await get_tree().process_frame
	A.ans = 1935
	A.ouvrir()
	for i in 6: await get_tree().process_frame
	await photo("ui-libre")
	await A.nouveau()
	for i in 30: await get_tree().process_frame
	await photo("ui-libre-jeu")
	print("LIBRE an ", pa.an(), " argent ", pa.g.argent, " place ", pa.place, " niveau 18 ", pa.a(18))
	for q in [["essai", "Vapeur"], ["essai", "Électrique"], ["essai", "route"], ["essai", "autos"], ["monde", ""], ["villes", ""]]:
		A.onglet = q[0]
		if q[1]: A.famille = q[1]
		jeu.panneaux.ouvrir("admin")
		for i in 6: await get_tree().process_frame
		await photo("ui-admin-" + q[0] + q[1].left(3).replace("É", "E"))
	jeu.cadre.fermer()
	A.changer_an(1981)
	jeu.cadre.fermer()
	print("LIBRE an ", pa.an(), " habitants a Nice ", roundi(jeu.li.pop[A._pres()]))
	for q in [["pacific", true], ["tgv", true], ["micheline", true], ["cristalis", false], ["tnl1", false]]:
		var t := Time.get_ticks_msec()
		await A.essayer(q[0], q[1])
		for i in 90: await get_tree().process_frame
		print("LIBRE essai ", q[0], " mode ", jeu.mode, " en ", Time.get_ticks_msec() - t, " ms ", jeu.poste.v.get("nom", "-"), " ", jeu.poste.v.get("cons", []))
		await photo("libre-" + String(q[0]))
		if q[0] == "tgv" and jeu.mode == "poste":
			var W: Dictionary = jeu.poste.w()
			jeu.poste.portes()
			for i in 200: await get_tree().process_frame
			W = jeu.poste.w()
			if W.get("etat", "") == "route":
				print("PORTIONS ", jeu.poste._portions(W).map(func(z): return [roundi(z[0]), roundi(z[1] * 3.6)]), " trajet ", roundi(W.cum[W.cum.size() - 1]))
				jeu.poste.lev = 3
				for i in 260: await get_tree().process_frame
				await photo("libre-tgv-route")
				jeu.poste.dehors = true
				for i in 40: await get_tree().process_frame
				await photo("libre-tgv-dehors")
				jeu.poste.dehors = false
				jeu.poste.urgence()
				for i in 200: await get_tree().process_frame
				print("URGENCE vitesse ", snappedf(jeu.poste.vitesse(), 0.1), " secours ", jeu.poste.secours)
		if jeu.mode == "poste": jeu.poste.quitter()
		for i in 5: await get_tree().process_frame
	var n: int = pa.g.vehicules.size()
	jeu.accueillir()
	print("LIBRE vehicules ", n, " garde ", FileAccess.file_exists(pa.DOS + pa.nom_f(4)), " derniere partie normale ", pa.recente())
	await jeu.continuer(4)
	for i in 20: await get_tree().process_frame
	print("LIBRE relue ", pa.admin(), " ", pa.an(), " ", pa.g.vehicules.size())
	jeu.accueillir()

## bus et trams articules : tous dans un virage, vus de haut
func _articules() -> void:
	var c := Vector3(24100, 0, 17100)
	var ins := []; var n := 0
	for id in jeu.li.PLIS:
		var x := RenderingServer.instance_create2(jeu.li._forme("b_" + id, 0), jeu.get_world_3d().scenario)
		RenderingServer.instance_geometry_set_material_override(x, jeu.monde.mat_modele.get_rid())
		RenderingServer.instance_geometry_set_shader_parameter(x, "teinte", Vector4(0.05, 0.3, 0.1, 1))
		RenderingServer.instance_geometry_set_shader_parameter(x, "fuseau", Vector4(0, 0, 1, 1))
		var P0: Array = jeu.li.PLIS[id]
		var X := Vector4.ZERO; var A := Vector4.ZERO
		for k in P0.size(): X[k] = P0[k]; A[k] = 0.42 * signf(P0[k]) * (0.7 if P0.size() > 2 else 1.0)
		RenderingServer.instance_geometry_set_shader_parameter(x, "pli_x", X)
		RenderingServer.instance_geometry_set_shader_parameter(x, "pli_a", A)
		var p := c + Vector3((n % 2) * 40.0 - 20.0, 0, (n / 2) * 15.0 - 30.0)
		p.y = jeu.hauteur(p.x, p.z) + 1.2
		RenderingServer.instance_set_transform(x, Transform3D(Basis(), p))
		ins.append(x); n += 1
	jeu.ui.visible = false
	await vue("articules", c.x, c.z, 95.0, 0.0)
	await vue("articules-pres", c.x - 20.0, c.z - 22.0, 30.0, 0.3)
	jeu.ui.visible = true
	for x in ins: RenderingServer.free_rid(x)

func _retours() -> void:
	jeu.barre.visible = true
	jeu.regler_taille(0)
	jeu.cadre.fermer()
	var d := func(x: String) -> void: print("GESTE %s pente %.1f dist %.0f lacet %.2f cible %.0f %.0f" % [x, rad_to_deg(jeu.pente()), jeu.dist, jeu.lacet, jeu.cible.x, jeu.cible.z])
	await vue("angle-0", 24050, 18620, 700.0, 0.4)
	d.call("depart")
	await _doigts2(Vector2(200, 200), Vector2(340, 200), Vector2(0, -8), Vector2(0, -8), 24)
	d.call("incline bas")
	jour(); await attendre(); await photo("angle-1")
	await _doigts2(Vector2(200, 100), Vector2(340, 100), Vector2(0, 8), Vector2(0, 8), 40)
	d.call("incline haut")
	await attendre(); await photo("angle-2")
	await _doigts2(Vector2(200, 200), Vector2(340, 200), Vector2(-4, 0), Vector2(4, 0), 12)
	d.call("zoom")
	await _doigts2(Vector2(200, 200), Vector2(340, 200), Vector2(0, -6), Vector2(0, 6), 12)
	d.call("tourne")
	jeu.nord()
	d.call("nord")
	# les endroits mal desservis, avant et apres trois arrets
	jeu.partie.g.argent = 500000.0
	for q in [["Nice", 24050.0, 18620.0, 1100.0], ["Paris", 14000.0, 5200.0, 2600.0]]:
		jeu.outils.prendre("stop")
		await vue("zones-" + q[0], q[1], q[2], q[3], 0.0)
		for i in 60: await get_tree().process_frame
		await photo("zones-" + q[0])
		for k in 3:
			jeu.des.aider()
			for i in 100: await get_tree().process_frame
			if k == 0: await photo("aide-" + q[0])
			if jeu.des.but.has("p"):
				var s: Dictionary = jeu.li.re.accrocher(jeu.des.but.p.x, jeu.des.but.p.z, 30.0)
				jeu.li.poser_arret(s)
			for i in 60: await get_tree().process_frame
		await vue("zones2-" + q[0], q[1], q[2], q[3] * 0.7, 0.0)
		for i in 60: await get_tree().process_frame
		await photo("zones2-" + q[0])
	jeu.outils.lacher()
	jeu.cadre.fermer()
	# la direction avec deux boutons, et les roues
	jeu.partie.poser_reglage("volant", "boutons")
	for q in ["trefle", "traction", "ds", "r5", "semi"]:
		jeu.partie.g.auto15 = q
		jeu.cible = jeu.NICE
		jour()
		await jeu.conduire()
		jeu.vue_int = false
		for i in 30: await get_tree().physics_frame
		await attendre()
		if q == "trefle":
			for i in 40: await get_tree().process_frame
			await photo("fleches")
		var a = jeu.auto
		jeu.robot = true
		a.gaz = 0.6
		var c0: float = a.chemin
		for i in 60: await get_tree().physics_frame
		a.volant = 1.0
		for i in 14: await get_tree().physics_frame
		a.gaz = 0.0
		print("ROUES %s : %d roues, chemin %.1f m, braquage %.2f" % [q, a.tournent.size(), a.chemin - c0, a.braque])
		# une camera de cote, tout pres
		jeu.set_process(false)
		var b: Basis = a.global_basis
		jeu.cam.position = a.global_position + b.z * 3.6 + b.x * 4.2 * (2.2 if q == "semi" else 1.0) + Vector3(0, 1.5, 0)
		jeu.cam.look_at(a.global_position + Vector3(0, 0.6, 0))
		jeu.ui.visible = false
		for i in 3: await get_tree().process_frame
		await photo("roues-" + q)
		jeu.ui.visible = true
		jeu.set_process(true)
		jeu.robot = false
		jeu.carte()
	jeu.partie.poser_reglage("volant", "pouce")
	jeu.accueillir()
	preload("res://neuf.gd").montrer(jeu, true)
	for i in 6: await get_tree().process_frame
	await photo("ui-neuf")
	jeu.cadre.fermer()
	jeu.panneaux.onglet_re = "cm"
	jeu.panneaux.reglages()
	for i in 6: await get_tree().process_frame
	await photo("ui-direction")

## la ville refaite : de haut, puis a hauteur de passant
func _nice() -> void:
	jeu.partie.g.mois = 34 * 12
	jeu.ui.visible = false
	for q in [["n01-ville", 24060, 18640, 1500.0, 0.0], ["n02-centre", 23900, 18720, 620.0, 0.5], ["n03-vieux", 24130, 18840, 420.0, -0.5], ["n04-port", 24380, 18800, 480.0, 0.4], ["n05-promenade", 23900, 18980, 380.0, 0.3], ["n08-mozart", 23830, 18608, 130.0, 0.4], ["n09-massena", 23990, 18828, 170.0, -0.3], ["n10-jetee", 23958, 19000, 260.0, 2.6], ["n11-chateau", 24212, 18860, 330.0, 0.8]]:
		await vue(q[0], q[1], q[2], q[3], q[4])
		print("NICE %s images/s %d primitives %d memoire %d Mo" % [q[0], Engine.get_frames_per_second(), RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME), int(OS.get_static_memory_usage() / 1048576)])
	# [nom, oeil x, z, hauteur, regard x, z, hauteur]
	for q in [["r1-saleya", 24072, 18922, 3.2, 24110, 18922, 2.6], ["r2-massena", 24012, 18850, 5.0, 23985, 18815, 5.0], ["r4-medecin", 23990, 18740, 3.0, 23985, 18680, 4.5], ["r6-port", 24330, 18712, 5.0, 24364, 18672, 5.0], ["r7-mozart", 23806, 18632, 4.0, 23832, 18606, 1.5], ["r8-albert", 23934, 18958, 4.5, 23958, 18922, 2.0]]:
		await vue("x", q[1], q[2], 60.0, 0.0)
		for i in 60: await get_tree().process_frame
		jeu.set_process(false)
		jeu.cam.position = Vector3(q[1], maxf(0.0, jeu.hauteur(q[1], q[2])) + q[3], q[2])
		jeu.cam.look_at(Vector3(q[4], maxf(0.0, jeu.hauteur(q[4], q[5])) + q[6], q[5]))
		for i in 4: await get_tree().process_frame
		await photo(q[0])
		print("NICE %s primitives %d" % [q[0], RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME)])
		jeu.set_process(true)
	# les grands lieux de Paris, Marseille et Lyon, vus de face, depuis la rue ou un balcon
	jeu.partie.g.mois = 95 * 12
	for q in ["gare_lyon", "hdv_paris", "conciergerie", "ste_chapelle", "bastille", "orsay", "cabaret", "arche", "st_charles", "longchamp", "radieuse", "fourviere", "opera_verriere", "cavalier", "brotteaux"]:
		for m_ in jeu.li.sim.marques:
			if m_[0] != "gv_" + q: continue
			var c := Vector2(m_[1], m_[2]); var f := Vector2(sin(m_[3]), cos(m_[3]))
			var o := c + f * (30.0 if q in ["bastille", "cavalier", "cabaret", "ste_chapelle"] else 46.0) + f.orthogonal() * 5.0
			await vue("x", c.x, c.y, 70.0, 0.0)
			for i in 40: await get_tree().process_frame
			jeu.set_process(false)
			var h: float = maxf(0.0, jeu.hauteur(c.x, c.y))
			jeu.cam.position = Vector3(o.x, maxf(h, jeu.hauteur(o.x, o.y)) + 7.0, o.y)
			jeu.cam.look_at(Vector3(c.x, h + 9.0, c.y))
			for i in 4: await get_tree().process_frame
			await photo("g-" + q)
			print("LIEU %s primitives %d" % [q, RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME)])
			jeu.set_process(true)
	# la meme ville a quatre epoques
	for q in ["Dijon", "Honfleur"]:
		for v in jeu.li.villes:
			if v.nom != q: continue
			for an in [0, 30, 60, 95]:
				jeu.partie.g.mois = an * 12
				await vue("s-%s-%d" % [q, 1900 + an], v.x + v.Rs * 0.6, v.z + v.Rs * 0.4, 520.0 if v.Rs > 300 else 330.0, 0.5)
	jeu.partie.g.mois = 34 * 12
	# les autres regions
	for q in ["Paris", "Lyon", "Marseille"] if "--lieux" in OS.get_cmdline_user_args() else ["Paris", "Rouen", "Dijon", "Tours", "Lyon", "Briançon", "Arles", "Honfleur", "Colmar", "Gordes", "Marseille"]:
		for v in jeu.li.villes:
			if v.nom != q: continue
			await vue("p-" + q, v.x + v.Rs * 0.25, v.z + v.Rs * 0.1, 150.0, 0.5)
			await vue("v-" + q, v.x, v.z, 330.0 if v.Rs > 300 else 230.0, 0.5)
			print("VILLE %s primitives %d" % [q, RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME)])
			# une rue : la plus proche du centre
			var s: Dictionary = jeu.li.re.accrocher(v.x + v.Rs * 0.2, v.z, 120.0)
			if s.is_empty(): continue
			await vue("x", s.p.x, s.p.z, 60.0, 0.0)
			for i in 40: await get_tree().process_frame
			jeu.set_process(false)
			var h0: float = s.p.y
			jeu.cam.position = Vector3(s.p.x, h0 + 5.0, s.p.z)
			jeu.cam.look_at(Vector3(s.p.x + s.dir.x * 20.0, h0 + 5.5, s.p.z + s.dir.z * 20.0))
			for i in 4: await get_tree().process_frame
			await photo("w-" + q)
			jeu.set_process(true)
	jeu.ui.visible = true
	# en voiture, dans la ville
	jeu.cible = Vector3(23986, 0, 18700)
	jour()
	await jeu.conduire()
	for i in 60: await get_tree().physics_frame
	await attendre()
	await photo("n12-auto")
	jeu.carte()

func _cadrer(nom: String, o: Vector3, v: Vector3, n := 45) -> void:
	jeu.voir(v.x, v.z, 160.0)
	jeu.set_process(false)
	jeu.barre.visible = false
	jeu.cadre.fermer()
	jeu.cam.position = o
	jeu.cam.look_at(v)
	jeu.cam.near = 0.1
	if jeu.mer: jeu.mer.position.y = -60.0 if o.y < 6.0 and jeu.hauteur(o.x, o.z) > o.y + 2.0 else -6.0
	for k in n:
		jeu.monde.suivre(o)
		await get_tree().process_frame
	# pres du sol, comme dans le jeu : les vrais immeubles et tout le mobilier des rues
	if o.y - jeu.hauteur(o.x, o.z) < 70.0:
		var calmes := 0
		for k in 260:
			jeu.monde.suivre(o); jeu.monde.details(o, 150.0)
			jeu.monde.loin_deco = 330.0; jeu.monde.pres_deco = 45.0
			jeu.monde.decor(o); jeu.monde.monter(0.1)
			if jeu.partie.vitesse > 0 and nom.contains("rue"): jeu.trafic.suivre(v, 60.0, 1.0 / 30.0)
			calmes = 0 if jeu.monde.det_reste > 0 or jeu.monde.deco_n > 0 or jeu.monde.occupe() else calmes + 1
			await get_tree().process_frame
			if calmes > 3 and k > (90 if o.y - jeu.hauteur(o.x, o.z) < 38.0 else 0): break
	if jeu.partie.vitesse > 0 and nom.contains("rue"):
		for k in 90: jeu.trafic.suivre(v, 60.0, 1.0 / 30.0); await get_tree().process_frame
	await photo(nom)
	jeu.barre.visible = true
	jeu.set_process(true)

## une vraie partie de la V8, sur l'ancienne carte, s'ouvre sur la grande : tout doit suivre
## les noms ecrits sur la carte tombent-ils bien sur leur ville ?
func _noms9() -> void:
	var li: Node3D = jeu.li; var mal := []
	for q in jeu.monde.infos.villes:
		var i := _iv(q[0])
		if i < 0: mal.append(q[0]); continue
		if Vector2(li.villes[i].x - q[1], li.villes[i].z - q[2]).length() > 60.0: mal.append(q[0])
	print("NOMS9 ", jeu.monde.infos.villes.size(), " noms, mal places ou inconnus ", mal.size(), " ", mal.slice(0, 8))
func _conversion9() -> void:
	var f := "res://donnees/partie_v8.json"
	if not FileAccess.file_exists(f): print("ECHEC conversion : pas de partie d'essai"); return
	var j: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(f)); j.erase("carte"); j.vu = int(Time.get_unix_time_from_system())
	var av: Dictionary = j.duplicate(true)
	DirAccess.make_dir_recursive_absolute(jeu.partie.DOS)
	var w := FileAccess.open(jeu.partie.DOS + "partie.json", FileAccess.WRITE); w.store_string(JSON.stringify(j)); w.close()
	var t0 := Time.get_ticks_msec()
	await jeu.continuer(1)
	var li: Node3D = jeu.li; var pa: Node = jeu.partie; var R: Node3D = li.rail
	while not R.pret or not li.re.pret: await get_tree().process_frame
	print("CONVERSION ouverte en ", Time.get_ticks_msec() - t0, " ms, carte ", pa.g.get("carte"), ", gares ", pa.g.gares.size(), " voies ", pa.g.voies.size(), " arrets ", pa.g.arrets.size(), " lignes ", pa.g.lignes.size(), " vehicules ", pa.g.vehicules.size())
	_noms9()
	pa.vitesse = 1
	for i in 60: await get_tree().process_frame
	var pire := 0.0; var mauvais := 0
	for i in pa.g.gares.size():
		var g: Dictionary = pa.g.gares[i]; var a: Dictionary = av.gares[i]
		var de: float = float(g.y) - R.haut(g.x, g.z); var k: int = li.ville_en(g.x, g.z, 1e9)
		print("CONVERSION gare ", a.nom, " -> ", g.nom, " glisse ", roundi(Vector2(g.x - a.x, g.z - a.z).length()), " m, hauteur au sol ", snappedf(de, 0.1), ", ville ", li.villes[k].nom)
	for v in pa.g.voies:
		var P: PackedVector3Array = R.points(v)
		for q in [[v.a, v.ca, v.get("ea", 0), P[0]], [v.b, v.cb, v.get("eb", 0), P[P.size() - 1]]]:
			var g: Dictionary = li.arret(int(q[0])); var b: Vector3 = R.bout(g, int(q[1]), 0.0, int(q[2]))
			var e: float = Vector2(b.x - q[3].x, b.z - q[3].z).length(); pire = maxf(pire, e)
			if e > 1.5: mauvais += 1
		var pe := 0.0; var air := 0.0; var fond := 0.0
		for i in range(1, P.size()):
			var l := Vector2(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z).length()
			pe = maxf(pe, absf(P[i].y - P[i - 1].y) / maxf(1.0, l)); var h: float = P[i].y - R.haut(P[i].x, P[i].z); air = maxf(air, h); fond = minf(fond, h)
		print("CONVERSION voie ", int(v.id), " long ", roundi(v.long), " m, pente ", snappedf(pe * 100.0, 0.1), " %, plus haut ", roundi(air), " m, plus profond ", roundi(fond), " m")
	print("CONVERSION raccords gare-voie : pire ecart ", snappedf(pire, 0.01), " m, mauvais ", mauvais)
	var loin := 0
	for a in pa.g.arrets: if li.re.accrocher(a.x, a.z, 14.0).is_empty(): loin += 1
	print("CONVERSION arrets loin d'une rue : ", loin, " sur ", pa.g.arrets.size())
	var pop0 := 0; for n in pa.g.get("pop", {}): if _iv(n) < 0: pop0 += 1
	print("CONVERSION villes inconnues dans la partie : ", pop0)
	# les trains roulent-ils encore ?
	var d0 := {}
	for v in pa.g.vehicules: d0[v.id] = li.position_de(v)
	pa.vitesse = 4
	for i in 900: await get_tree().process_frame
	var roule := 0; var bloque := []
	for v in pa.g.vehicules:
		var q: Array = li.position_de(v)
		if q.size() and d0[v.id].size() and q[0].distance_to(d0[v.id][0]) > 3.0: roule += 1
		else: bloque.append([v.id, li.vif.get(v.id, {}).get("etat", ""), li.vif.get(v.id, {}).get("msg", "")])
	print("CONVERSION vehicules qui roulent ", roule, " sur ", pa.g.vehicules.size(), " ", bloque.slice(0, 6))
	pa.vitesse = 0
	for i in mini(5, pa.g.gares.size()):
		var g: Dictionary = pa.g.gares[i]
		await _cadrer("n9-gare%d" % i, Vector3(g.x + 90.0, g.y + 110.0, g.z + 150.0), Vector3(g.x, g.y, g.z), 60)
	for i in mini(4, pa.g.voies.size()):
		var P: PackedVector3Array = R.points(pa.g.voies[i]); var c := P[P.size() / 2]
		await _cadrer("n9-voie%d" % i, Vector3(c.x + 120.0, c.y + 70.0, c.z + 120.0), c, 60)

## V10 : les villes au style de leur pays, vues de haut puis de la rue
func _villes10() -> void:
	await jeu.continuer(4)
	var li: Node3D = jeu.li
	while not li.rail.pret or not li.re.pret: await get_tree().process_frame
	jeu.partie.vitesse = 0; jeu.partie.aller_an(1965)
	jeu.partie.g.meteo = "clair"; jeu.temps.pluie = 0.0; jeu.temps.heure = 0.42
	for n in ["Troyes", "Annecy", "Riquewihr", "Amiens", "Val-d’Isère", "Rouen", "Cannes", "Saint-Isidore", "Tinqueux", "Allauch", "Lodève", "Paris"]:
		var k := _iv(n)
		if k < 0: print("VILLES10 inconnue ", n); continue
		var v: Dictionary = li.villes[k]; var h: float = li.rail.haut(v.x, v.z)
		var r: float = minf(v.Rs, 420.0)
		await _cadrer("z10-%s-haut" % n.to_lower().replace("’", "").replace(" ", ""), Vector3(v.x - r * 0.35, h + r * 0.42, v.z + r * 0.95), Vector3(v.x, h, v.z), 60)
		# dans la rue : une chaussee pres du centre, et l'on regarde vers le coeur
		for t in 12:
			var a := t * 1.9
			var q: Dictionary = li.re.accrocher(v.x + cos(a) * r * 0.30, v.z + sin(a) * r * 0.30, 60.0)
			if q.is_empty(): continue
			var q2: Dictionary = li.re.accrocher(q.p.x + (v.x - q.p.x) * 0.45, q.p.z + (v.z - q.p.z) * 0.45, 30.0)
			if q2.is_empty() or q2.p.distance_to(q.p) < 25.0: continue
			await _cadrer("z10-%s-rue" % n.to_lower().replace("’", "").replace(" ", ""), q.p + Vector3(0, 3.4, 0), q2.p + Vector3(0, 4.5, 0), 60)
			break
	# un quartier avant et apres : facades et volets repeints quand il est bien desservi
	for n in ["Lodève", "Rouen"]:
		var v: Dictionary = li.villes[_iv(n)]
		for t in 12:
			var q: Dictionary = li.re.accrocher(v.x + cos(t * 1.9) * 60.0, v.z + sin(t * 1.9) * 60.0, 60.0)
			if q.is_empty(): continue
			var q2: Dictionary = li.re.accrocher(q.p.x + 60.0, q.p.z + 20.0, 40.0)
			if q2.is_empty() or q2.p.distance_to(q.p) < 25.0: continue
			for f in 2:
				jeu.monde.soigner([[q.p.x, q.p.z, 1.0]] if f else [])
				await _cadrer("z10-soin-%s-%d" % [n.to_lower().replace("è", "e"), f], q.p + Vector3(0, 5.0, 0), q2.p + Vector3(0, 6.0, 0), 60)
			break
	jeu.monde.soigner([])
	# la mer et une riviere de pres : l'eau dessinee
	for z in [["cannes", "Cannes"], ["nice", "Nice"]]:
		var v: Dictionary = li.villes[_iv(z[1])]
		var s := Vector2(v.x, v.z)
		while li.rail.haut(s.x, s.y) > -1.5 and s.y < v.z + 2500.0: s.y += 8.0
		await _cadrer("z10-mer-" + z[0], Vector3(s.x - 60.0, 14.0, s.y - 20.0), Vector3(s.x + 60.0, 0.0, s.y + 10.0), 60)
		await _cadrer("z10-mer-%s-haut" % z[0], Vector3(s.x - 120.0, 160.0, s.y + 260.0), Vector3(s.x + 60.0, 0.0, s.y - 40.0), 60)

## V12 : la campagne de tout pres, au bord de six routes
func _herbe12() -> void:
	await jeu.continuer(4)
	var li: Node3D = jeu.li
	while not li.rail.pret or not li.re.pret: await get_tree().process_frame
	jeu.partie.vitesse = 0; jeu.partie.aller_an(1965)
	jeu.partie.g.meteo = "clair"; jeu.temps.pluie = 0.0; jeu.temps.heure = 0.42
	for n in ["Beaune", "Chartres", "Grasse", "Val-d’Isère", "Reims", "Rouen", "Avignon"]:
		var i := _iv(n)
		if i < 0: continue
		var v: Dictionary = li.villes[i]
		for t in 24:
			var a := t * 1.1; var ra: float = v.Rs * 1.5 + 160.0 + 40.0 * (t % 5)
			var q: Dictionary = li.re.accrocher(v.x + cos(a) * ra, v.z + sin(a) * ra, 120.0)
			if q.is_empty(): continue
			var d := Vector3(q.dir.x, 0, q.dir.z).normalized(); var c := d.cross(Vector3.UP); var o: Vector3 = q.p + c * 6.5
			if li.rail.haut(o.x, o.z) < 2.0 or absf(li.rail.haut(o.x, o.z) - q.p.y) > 2.0 or jeu.monde.maison_en(o.x, o.z, 6.0).size(): continue
			o.y = li.rail.haut(o.x, o.z) + 1.7
			var m: String = n.to_lower().replace("’", "").replace("è", "e")
			await _cadrer("h12-%s-bord" % m, o, o + d * 30.0 + c * 10.0 - Vector3(0, 2.4, 0), 50)
			await _cadrer("h12-%s-route" % m, q.p + d.cross(Vector3.UP) * 1.6 + Vector3(0, 2.6, 0), q.p + d * 40.0 + Vector3(0, 0.6, 0), 40)
			print("HERBE12 ", n, " cases ", li.hrb.la.size(), " touffes ", li.hrb.get_children().reduce(func(s, x): return s + x.multimesh.instance_count, 0))
			break

## la campagne : une photo de chaque scene, a son epoque, et le compte de ce qui est pose
func _champs12() -> void:
	var li: Node3D = jeu.li; var ch: Node3D = li.chp
	jeu.partie.vitesse = 0
	for q in [["paille", 1920, 7, "Chartres"], ["paille", 1960, 7, "Reims"], ["paille", 1995, 7, "Chartres"], ["travail", 1935, 9, "Dijon"], ["travail", 1990, 4, "Chartres"], ["ferme", 1925, 5, "Rouen"], ["ferme", 1965, 5, "Dijon"], ["ferme", 1998, 5, "Reims"], ["vigne", 1960, 6, "Beaune"], ["vigne", 1960, 9, "Reims"], ["vigne", 1960, 1, "Avignon"], ["tournesol", 1985, 7, "Avignon"], ["mais", 1985, 8, "Lyon"], ["lavande", 1960, 6, "Digne-les-Bains"], ["verger", 1950, 3, "Rouen"], ["verger", 1950, 9, "Rouen"], ["ruches", 1970, 5, "Avignon"], ["serres", 1990, 5, "Avignon"], ["camping", 1950, 7, "Avignon"], ["camping", 1972, 7, "Annecy"], ["camping", 1999, 7, "Avignon"], ["pompe", 1930, 5, "Orléans"], ["vent", 2015, 5, "Chartres"], ["solaire", 2020, 5, "Avignon"], ["pierres", 1950, 5, "Auxerre"], ["pierres", 1950, 5, "Avignon"], ["mare", 1950, 5, "Dijon"], ["mirador", 1970, 5, "Dijon"], ["courges", 1980, 9, "Orléans"], ["rochers", 1960, 5, "Annecy"]]:
		jeu.partie.g.mois = (q[1] - 1900) * 12 + q[2]
		jeu.partie.g.meteo = "clair"; jeu.temps.pluie = 0.0; jeu.temps.heure = 0.42
		var v: Dictionary = li.villes[_iv(q[3])]; var c := Vector2i(int(v.x / 256.0), int(v.z / 256.0)); var bon := []; var n := 0; var e := 0
		for ra in range(2, 26):
			for i in range(-ra, ra + 1): for j in range(-ra, ra + 1):
				if maxi(absi(i), absi(j)) != ra: continue
				for s in ch._scenes(c + Vector2i(i, j)):
					if s[0] != q[0]: continue
					n += 1
					if bon.size() or not ch.herbe(s[1], s[2]): continue
					var r := RandomNumberGenerator.new(); r.seed = s[3]
					e += 1
					if ch._composer(s, r).size() > (3 if q[0] in ["ferme", "paille", "vigne", "camping"] else 0): bon = s
			if bon.size() or ra % 4 == 0: await get_tree().process_frame
			if bon.size(): break
		print("CHAMPS12 ", q[0], " ", q[1], " pres de ", q[3], " : ", n, " tires, ", e, " essayes, ", "pose en %d %d" % [bon[1], bon[2]] if bon.size() else "aucun")
		if bon.is_empty(): continue
		var p := Vector3(bon[1], li.rail.haut(bon[1], bon[2]), bon[2])
		var gr: bool = q[0] in ["vent"]; var pt: bool = q[0] in ["pierres", "ruches", "mare", "courges", "pompe", "travail", "mirador"]
		var o := p + Vector3(0.62, 0, 0.78) * (120.0 if gr else 15.0 if pt else 36.0); o.y = maxf(li.rail.haut(o.x, o.z), p.y) + (30.0 if gr else 4.5 if pt else 11.0)
		await _cadrer("c12-%s-%d-%d" % [q[0], q[1], q[2]], o, p + Vector3(0, 25.0 if gr else 1.2, 0), 70)
	var g := 0; var ob := 0
	for k in ch.T: g += ch.T[k].g.size(); ob += ch.T[k].p.size()
	print("CHAMPS12 total : ", ch.T.size(), " carres, ", g, " groupes, ", ob, " objets")

## les bourgs : de vraies ruelles et des maisons le long, vus de haut et depuis la rue
func _lieux12() -> void:
	var li: Node3D = jeu.li; jeu.partie.vitesse = 0; jeu.partie.g.meteo = "clair"; jeu.temps.pluie = 0.0; jeu.temps.heure = 0.42
	jeu.partie.aller_an(1992)
	for q in [["giverny", 17564.4, 7026.8, -2.28, 34], ["cnit", 19328.8, 6063.5, 0.0, 46], ["arche", 19238.8, 6126.5, 1.57, 60], ["isle", 31501.3, 13172.7, 0.0, 34], ["rotonde", 19838.3, 27654.1, -2.07, 14], ["horloge", 17227.6, 5030.3, 2.36, 30], ["arenes", 25440.6, 8559.3, -1.57, 44], ["menton", 41769.8, 28151.8, -1.74, 36], ["pneus", 10233.0, 18817.0, 0.0, 44], ["gratteciel", 23969.9, 19773.7, 0.0, 46], ["elephants", 30440.1, 15852.6, -2.09, 17], ["craffe", 41396.8, 8107.7, 0.0, 26]]:
		var x: float = q[1]; var z: float = q[2]; var a: float = q[3]; var r: float = q[4]
		var c := Vector3(x, li.rail.haut(x, z) + r * 0.3, z)
		var d := Vector3(sin(a + 0.45), 0, cos(a + 0.45))
		await _cadrer("l12-%s" % q[0], c + d * r * 1.7 + Vector3(0, r * 0.75, 0), c, 90)
		if q[0] in ["giverny", "isle", "rotonde", "elephants"]: await _cadrer("l12-%s-pres" % q[0], c + d * r * 0.95 + Vector3(0, r * 0.12, 0), c, 90)
	# les monuments des petites villes, retrouves par leur repere sur la carte
	for k in ["vezelay", "conques", "cabourg", "tournon", "riquewihr", "eguisheim", "obernai", "chinon", "moret", "jumieges", "ambert", "bort", "laguiole", "camembert", "lyons", "verzenay"]:
		var vu := false
		for m in li.sim.marques:
			if m[0] != "gv_" + k: continue
			vu = true
			var a: float = m[3]; var d := Vector3(sin(a + 0.4), 0, cos(a + 0.4)); var c := Vector3(m[1], li.rail.haut(m[1], m[2]) + 8.0, m[2])
			await _cadrer("l12-b-%s" % k, c + d * 52.0 + Vector3(0, 17, 0), c, 90)
		if not vu: print("ECHEC lieu absent ", k)
	# les chemins de colline au-dessus de Nice et de Cannes
	for n in ["Nice", "Cannes", "Grasse"]:
		var w: Dictionary = li.villes[_iv(n)]; var e := Vector3(w.x, li.rail.haut(w.x, w.z), w.z)
		await _cadrer("l12-colline-%s" % n.to_lower(), e + Vector3(0, 420, w.Rs * 0.9), e + Vector3(0, 30, -w.Rs * 1.2), 120)
	# le carnet de voyage : huit regions, un tampon sur trois
	for q in [[4, "alsace"], [6, "auvergne"]]:
		var L: Array = li.lie.R[q[0]][3]
		for k in [0, 2]: li.lie.d()[L[k][0]] = int(jeu.partie.g.mois)
		li.lie.region = q[0]; li.car.famille = "Lieux"; li.car.carnet()
		for i in 10: await get_tree().process_frame
		await photo("ui-l12-%s" % q[1])
	for r in li.lie.R: for q in r[3]: if not li.lie.ou.has(q[0]): print("ECHEC carnet sans lieu ", q)
	jeu.cadre.fermer()

func _bourgs12() -> void:
	var li: Node3D = jeu.li; jeu.partie.vitesse = 0; jeu.partie.g.meteo = "clair"; jeu.temps.pluie = 0.0; jeu.temps.heure = 0.42
	jeu.partie.aller_an(1985)
	for n in ["Vendôme", "Boulay", "Rambouillet", "Honfleur"]:
		if _iv(n) < 0: continue
		var v: Dictionary = li.villes[_iv(n)]; var h: float = li.rail.haut(v.x, v.z); var c := Vector3(v.x, h, v.z); var nom: String = n.to_lower().replace("ô", "o")
		await _cadrer("b12-%s-haut" % nom, c + Vector3(v.Rs * 0.9, v.Rs * 0.85, v.Rs * 1.1), c, 90)
		jeu.partie.vitesse = 1
		var e: Dictionary = li.re.accrocher(v.x + v.Rs * 0.35, v.z + v.Rs * 0.2, 150.0)
		if e.size():
			var d := Vector3(e.dir.x, 0, e.dir.z).normalized()
			await _cadrer("b12-%s-rue" % nom, e.p + d.cross(Vector3.UP) * 1.5 + Vector3(0, 2.4, 0), e.p + d * 22.0 + Vector3(0, 1.4, 0), 90)
		jeu.partie.vitesse = 0
## les autos redessinees, garees en rang dans un pre plat, puis dans la circulation de quatre epoques
## les cadres de tes captures, avec un controle : rien ne deborde, aucun mot ecrase, menus ouverts en entier
func _ecrases(n: Node, r: Rect2, nom: String) -> void:
	for c in n.get_children():
		if c is ScrollContainer and c.horizontal_scroll_mode != ScrollContainer.SCROLL_MODE_DISABLED: continue
		if c is Control and c.is_visible_in_tree():
			var q: Rect2 = c.get_global_rect()
			if c is Label and c.autowrap_mode != TextServer.AUTOWRAP_OFF and c.get_line_count() > 3 and c.text.length() < c.get_line_count() * 4: print("ECHEC texte ecrase ", nom, " : ", c.text.left(30))
			if q.size.x > 1.0 and (q.end.x > r.end.x + 1.0 or q.position.x < r.position.x - 1.0): print("ECHEC deborde ", nom, " : ", c.get_class(), " ", c.text.left(24) if c is Label or c is Button else "", " ", q, " cadre ", r)
		_ecrases(c, r, nom)
func _voir_cadre(nom: String) -> void:
	for i in 8: await get_tree().process_frame
	await photo("ui-" + nom)
## la page de chargement, a trois epoques et a trois moments : on l'arrete ou l'on veut pour la regarder
func _passages12() -> void:
	var p: Control = jeu.passage
	for q in [[1912, "PLM"], [1958, "Compagnie du Sud"], [1998, "Marseille"]]:
		p._pose(q[1], ""); p.an = q[0]; p.k = 1.0; p.but = 0.55
		for i in 90: await get_tree().process_frame
		await photo("d12-passage-%d" % q[0])
		if q[0] == 1998:
			for z in [[0.35, "entre"], [1.6, "sort"]]:
				p.k = z[0]
				for i in 3: await get_tree().process_frame
				await photo("d12-passage-" + z[1])
		p.actif = false; p.visible = false; jeu.partie.retenue = false
	# un vrai chargement de bout en bout : la page doit couvrir l'ecran tant que la carte n'est pas la
	jeu.accueil.doux = true
	var v: Dictionary = jeu.li.villes[_iv("Paris")]
	await p.entrer("Paris"); jeu.voir(v.x, v.z, 600.0)
	var t1 := Time.get_ticks_msec(); await p.sortir()
	print("PASSAGE12 ouvert apres ", Time.get_ticks_msec() - t1, " ms, reste a charger ", p._reste(), ", visible ", p.visible, ", temps retenu ", jeu.partie.retenue)
	await photo("d12-passage-apres")
	jeu.accueil.doux = false
## l'express de gare a gare, les voies reprises, les voies cote a cote, et le TGV sur sa ligne a lui
func _express13() -> void:
	var li: Node3D = jeu.li; var pa: Node = jeu.partie; var R: Node3D = li.rail; var u: Node = jeu.outils
	while not R.pret or not li.re.pret: await get_tree().process_frame
	pa.vitesse = 0; pa.g.niveau = 20; pa.g.argent = 9e8; pa.aller_an(1995); jeu.temps.heure = 0.42
	var faire := func(titre: String, a: String, b: String, lgv: bool, ga: Dictionary, gb: Dictionary, n: int) -> Dictionary:
		var t0 := Time.get_ticks_msec()
		var p: Dictionary = R.plan_express(_iv(a), _iv(b), lgv, ga, gb)
		if p.get("ok", false): p = R.chiffrer(p, n)
		print("EXPRESS13 ", titre, " ok ", p.get("ok"), " ", p.get("pourquoi", ""), " en ", Time.get_ticks_msec() - t0, " ms, conseil ", p.get("conseil"), ", voies neuves ", p.get("voies", []).size() + int(p.has("voie")), ", reprises ", p.get("vieux", []).size(), ", ", p.get("items", []).map(func(q): return "%s %d" % [q[0], q[1]]), " note ", p.get("note", ""))
		return p
	var p1: Dictionary = faire.call("ville a ville", "Nice", "Cannes", false, {}, {}, 1)
	if not p1.get("ok", false): return
	var l1: Dictionary = R.construire_express(p1)
	var G := {}
	for i in l1.arrets: G[i] = li.arret(i)
	var g1: Dictionary = li.arret(l1.arrets[0]); var g2: Dictionary = li.arret(l1.arrets[1])
	# de la gare de Cannes vers une autre ville, puis de gare a gare en reprenant la voie
	var p2: Dictionary = faire.call("gare a ville", "Cannes", "Marseille", false, g2, {}, 2)
	var l2 := {}
	if p2.get("ok", false): l2 = R.construire_express(p2); print("EXPRESS13 depart de la gare touchee ", int(l2.arrets[0]) == int(g2.id), ", voies cote a cote ", R.voies_de(l2).map(func(v): return R.voies_cote(v)))
	if l2.size():
		var p3: Dictionary = faire.call("gare a gare, tout existe", "Nice", "Marseille", false, g1, li.arret(l2.arrets[1]), 3)
		if p3.get("ok", false):
			var l3: Dictionary = R.construire_express(p3)
			print("EXPRESS13 trois voies ", R.voies_de(l3).map(func(v): return R.voies_cote(v)), ", voies en tout ", pa.g.voies.size())
	var p4: Dictionary = faire.call("TGV, deux sens", "Nice", "Marseille", true, g1, {}, 2)
	if p4.get("ok", false):
		var l4: Dictionary = R.construire_express(p4)
		var V: Array = R.voies_de(l4)
		print("EXPRESS13 le TGV roule sur ", V.map(func(v): return [int(v.type), R.voies_cote(v), v.elec]))
		if l2.size(): print("EXPRESS13 les autres trains evitent la ligne TGV : ", R.voies_de(l2).all(func(v): return int(v.type) != 2))
		# la vitesse permise le long de la ligne, sans les gares : la part du trajet au-dessus de chaque allure
		for v_ in V:
			var Z: PackedVector3Array = R.points(v_); var cl := [0, 0, 0, 0]; var nn := 0
			for i in range(6, Z.size() - 6):
				var t_ := absf(Vector2(Z[i].x - Z[i - 2].x, Z[i].z - Z[i - 2].z).angle_to(Vector2(Z[i + 2].x - Z[i].x, Z[i + 2].z - Z[i].z)))
				var kmh := minf(300.0, 15.0 * sqrt(Vector2(Z[i + 2].x - Z[i - 2].x, Z[i + 2].z - Z[i - 2].z).length() * 0.5 / maxf(t_, 0.004)))
				nn += 1
				for q in 4: if kmh >= [100, 150, 200, 280][q]: cl[q] += 1
			print("EXPRESS13 vitesse LGV : ", roundi(v_.long), " m, rayon ", roundi(R.rayon_de(v_)), " m ; part du trajet a 100, 150, 200, 280 km/h : ", cl.map(func(x): return "%d %%" % (100 * x / maxi(1, nn))))
		var P: PackedVector3Array = R.points(V[0]); var m: Vector3 = P[P.size() / 2]
		await vue("e13-tgv", m.x, m.z, 160.0, 0.5)
	var v1: Dictionary = R.voies_de(l1)[0]; var Q: PackedVector3Array = R.points(v1); var o: Vector3 = Q[Q.size() / 2]
	await vue("e13-trois", o.x, o.z, 130.0, 0.5)
	# les trains partent-ils ?
	pa.vitesse = 3
	for k in 900: await get_tree().process_frame
	print("EXPRESS13 trains ", pa.g.vehicules.map(func(v): return [v.nom, li.vif.get(v.id, {}).get("etat", "?"), li.vif.get(v.id, {}).get("msg", "")]))
	pa.vitesse = 0
	# le cadre, comme le joueur le voit
	for q in [["rail", false], ["tgv", true]]:
		u.mode = q[0]; u.prendre("link"); u.ex_a = _iv("Lyon")
		await _voir_cadre("e13-depart-" + q[0])
		u.planifier(_iv("Lyon"), _iv("Valence") if _iv("Valence") >= 0 else _iv("Vienne"))
		if u.calcul: await u.calcule
		for i in 30: await get_tree().process_frame
		await _voir_cadre("e13-plan-" + q[0])
	u.lacher(); jeu.cadre.fermer()
	for y in [1905, 1935, 1965, 1985, 1995, 2005, 2015, 2030]: pa.aller_an(y); print("RAMES10 ", y, " express ", R.meilleur_train(), " tgv ", R.rame_tgv())
	pa.aller_an(2015)
	jeu.panneaux.boutique_l = l1
	for f in ["Autorails", "TGV", "Vapeur"]:
		if f == "Vapeur": pa.aller_an(1920)
		jeu.panneaux.fam_t = f; jeu.panneaux.ouvrir("boutique"); await _voir_cadre("e13-boutique-" + f)
	jeu.cadre.fermer()
	for i in range(pa.g.vehicules.size() - 1, -1, -1): li.vendre(pa.g.vehicules[i])
	for k in 10: await get_tree().process_frame
	pa.aller_an(2026)
	for id in ["tgvdx", "tgv2n2", "tgvm", "tgva", "agc", "regiolis", "regio2n", "ter2nng", "x73500"]:
		var t: Dictionary = R.acheter(l1, R.composition(id))
		for k in 25: await get_tree().process_frame
		var tw: Dictionary = li.vif.get(t.id, {})
		if tw.is_empty(): print("RAMES10 pas de train ", id); continue
		var ta: Vector3 = R.point_a(tw, tw.F - 9.0)
		print("RAMES10 ", id, " ", t.cons, " long ", roundi(tw.inf.long), " m, ", roundi(tw.inf.cap), " places")
		await vue("e13-rame-" + id, ta.x, ta.z, 34.0, 0.45)
		li.vendre(t)
		for k in 5: await get_tree().process_frame
## ce que le plan demandait de mesurer et qui ne l'avait jamais ete
func _bilan13() -> void:
	var li: Node3D = jeu.li; var pa: Node = jeu.partie; var g: Dictionary = pa.g
	while not li.rail.pret or not li.re.pret: await get_tree().process_frame
	pa.vitesse = 0; g.niveau = 20; g.argent = 9e9; pa.aller_an(1995); jeu.temps.heure = 0.45
	# 2.13, 2.14 : la nappe de couleur dit-elle la meme chose que les voyageurs ?
	for ville in ["Nice", "Lyon", "Rouen"]:
		var iv := _iv(ville); var V: Dictionary = li.villes[iv]; var A := []; var B := []
		jeu.cible = Vector3(V.x, 0, V.z); jeu.dist = 1500.0
		await jeu.des._calculer(iv)
		for k in 14:
			var an_ := k * 2.399; var r: float = V.Rs * 0.95 * sqrt((k + 0.5) / 14.0)
			var q: Dictionary = li.re.sur_route(V.x + cos(an_) * r, V.z + sin(an_) * r) if li.re.has_method("sur_route") else {}
			if q.is_empty(): q = {"x": V.x + cos(an_) * r, "z": V.z + sin(an_) * r}
			var a := {"x": q.x, "z": q.z, "niv": 0, "id": -1}
			var s_ := 0.0; var D: Node3D = jeu.des
			for j in D.N: for i in D.N:
				var d := Vector2(D.ox + i * D.PAS - a.x, D.oz + j * D.PAS - a.z).length()
				if d < 160.0: s_ += D.dens[j * D.N + i] * li._marche(d, li.RAYON.route[0], li.RAYON.route[1])
			var h := 0.0
			for gj in range(int((a.z - 130.0) / 100.0), int((a.z + 130.0) / 100.0) + 1):
				for gi in range(int((a.x - 130.0) / 100.0), int((a.x + 130.0) / 100.0) + 1):
					var c: int = gj * li.bat_gx + gi
					if c < 0 or c >= li.bat_d.size() - 1: continue
					for b in range(li.bat_d[c], li.bat_d[c + 1]): h += li.bat[b * 6 + 2] * li._bati(iv, li.bat[b * 6 + 5]) * li._marche(Vector2(li.bat[b * 6] - a.x, li.bat[b * 6 + 1] - a.z).length(), li.RAYON.route[0], li.RAYON.route[1])
			A.append(s_); B.append(h)
		var ma := 0.0; var mb := 0.0
		for k in A.size(): ma += A[k] / A.size(); mb += B[k] / A.size()
		var ab := 0.0; var aa := 0.0; var bb := 0.0
		for k in A.size(): ab += (A[k] - ma) * (B[k] - mb); aa += pow(A[k] - ma, 2); bb += pow(B[k] - mb, 2)
		print("BILAN13 nappe et voyageurs, ", ville, " : accord ", snappedf(ab / maxf(1e-6, sqrt(aa * bb)), 0.001), ", ecart moyen ", roundi(absf(ma / maxf(mb, 1.0) - 1.0) * 100.0), " %")
	# 1.9 : le changement de mois avec soixante villes servies
	var n := 0; var tk := range(li.villes.size())
	tk.sort_custom(func(a, b): return li.pop[a] > li.pop[b])
	for k in tk:
		if n >= 60: break
		var p: Dictionary = li.plan_express(k, k)
		if p.get("ok", false): li.construire_express(p); n += 1
		if n % 5 == 0: await get_tree().process_frame
	for k in 60: await get_tree().process_frame
	var T := []; var av := []
	pa.vitesse = 1
	for m in 4:
		for k in 20:
			var u := Time.get_ticks_usec(); await get_tree().process_frame; av.append((Time.get_ticks_usec() - u) / 1000.0)
		pa._mois(true)
		var pire_ := 0.0; var qui := ""; var c_nom_ := ""
		while pa.file_mois.size():
			var c_: Callable = pa.file_mois.pop_front(); var t0 := Time.get_ticks_usec(); c_.call(); var d_ := (Time.get_ticks_usec() - t0) / 1000.0
			if d_ > pire_: pire_ = d_; c_nom_ = String(c_.get_method()); qui = String(c_.get_object().get_script().resource_path).get_file()
			if pa.file_mois.is_empty(): pa._fin_mois()
			await get_tree().process_frame
		T.append(pire_); print("BILAN13 mois, service le plus lourd : ", qui, " ", c_nom_, " ", snappedf(pire_, 0.1), " ms")
		if jeu.cadre.visible: jeu.cadre.fermer()
		pa.retenue = false
		for k in 12: await get_tree().process_frame
	av.sort(); T.sort()
	print("BILAN13 fin de mois, ", n, " lignes de bus, ", g.arrets.size(), " arrets : ", T.map(func(x): return snappedf(x, 0.1)), " ms, une image ordinaire ici ", snappedf(av[av.size() / 2], 0.1), " ms")
	pa.vitesse = 0
	# 7.5 : l'aeroport attire
	for ae in li.vol.ouverts() if li.get("vol") else []:
		var ou_: Dictionary = li.re.accrocher(ae.x, ae.z, 600.0)
		if ou_.is_empty(): print("BILAN13 aeroport ", ae.get("id", "?"), " : aucune rue a moins de 600 m"); continue
		var a: Dictionary = li.poser_arret(ou_, true)
		var iv: int = li.ville_en(ae.x, ae.z, 4000.0)
		var b := {}
		for q in g.arrets: if q.id != a.id and (b.is_empty() or Vector2(q.x - a.x, q.z - a.z).length() < Vector2(b.x - a.x, b.z - a.z).length()): b = q
		if b.size():
			li.nouvelle_ligne([a.id, b.id]); li.acheter(g.lignes[-1], li.meilleur_bus(false))
		li.habitants()
		print("BILAN13 aeroport ", ae.get("id", "?"), " : touristes par an a l'arret ", roundi(li.mob.get(int(a.id), {}).get("tou", 0.0)), ", habitants ", roundi(li.mob.get(int(a.id), {}).get("pop", 0.0)))
	# 6.22 : la ville a ses quatre ages
	for q in [["Nice", 900.0], ["Lyon", 1100.0], ["Paris", 1500.0], ["Marseille", 1100.0]]:
		var V: Dictionary = li.villes[_iv(q[0])]
		for y in [1900, 1930, 1960, 2000]:
			pa.aller_an(y); await jour()
			await vue("b13-%s-%d" % [q[0].to_lower(), y], V.x, V.z, q[1], 0.7)
	# 7.2 : la trainee blanche des avions a reaction
	pa.aller_an(1985); jeu.cible = Vector3(li.villes[_iv("Nice")].x, 0, li.villes[_iv("Nice")].z)
	pa.vitesse = 1
	for k in 40:
		if li.vol.L.any(func(v): return li.vol.T[v.k][3]): break
		li.vol.lancer({}); await get_tree().process_frame
	for v in li.vol.L:
		if not li.vol.T[v.k][3]: continue
		# la ou il vole le plus haut
		var hs := -1e9
		for k in 60:
			var hq: float = li.vol.en(v.q, v.q.L * k / 60.0)[0].y
			if hq > hs: hs = hq; v.s = v.q.L * k / 60.0
		jeu.cible = li.vol.en(v.q, v.s)[0]; jeu.cible.y = 0.0
		for k in 30: await get_tree().process_frame
		var o: Vector3 = v.i.global_position if v.i is Node3D else Vector3.ZERO
		jeu.mode = "attente"; jeu.cam.near = 0.5
		for k in 12:          # la camera suit l'avion jusqu'a la photo
			await get_tree().process_frame
			o = v.i.global_position
			jeu.cam.position = o + Vector3(60, 22, 80); jeu.cam.look_at(o)
		pa.vitesse = 0
		await photo("b13-trainee"); print("BILAN13 avion ", v.k, " a ", roundi(o.y), " m"); break
	pa.vitesse = 0; jeu.carte()
	# 6.12, 6.13, 6.17 : les sorties de ville et les couloirs habites, vus d'en haut le long de la route
	pa.aller_an(1995)
	for q in [["Paris", "Mantes-la-Jolie"], ["Lyon", "Vienne"], ["Marseille", "Aubagne"], ["Cannes", "Menton"], ["Paris", "Meaux"], ["Paris", "Melun"]]:
		if _iv(q[0]) < 0 or _iv(q[1]) < 0: print("BILAN13 ville absente ", q); continue
		var A: Dictionary = li.villes[_iv(q[0])]; var B: Dictionary = li.villes[_iv(q[1])]
		var qa: Dictionary = li.re.accrocher(A.x, A.z, 400.0); var qb: Dictionary = li.re.accrocher(B.x, B.z, 400.0)
		if qa.is_empty() or qb.is_empty(): print("BILAN13 pas de rue au centre ", q); continue
		var pt: PackedVector3Array = li.re.chemin(qa, qb)
		var vide := 0.0; var pire := 0.0; var tot := 0.0
		for k in range(1, pt.size()):
			var l := pt[k].distance_to(pt[k - 1]); tot += l
			if jeu.monde.maisons_en(pt[k].x, pt[k].z, 90.0).size(): vide = 0.0
			else: vide += l; pire = maxf(pire, vide)
		print("BILAN13 couloir ", q, " : ", roundi(tot), " m, plus long bout sans maison ", roundi(pire), " m")
		if pt.size() > 4: await vue("b13-couloir-%s-%s" % [q[0].to_lower(), q[1].to_lower().left(6)], pt[pt.size() / 2].x, pt[pt.size() / 2].z, 700.0, 0.5)
	await jour()
	for q in [["sud", 0.55, 0.985], ["nord", 0.2, 0.01], ["ouest", 0.01, 0.5]]:
		await vue("b13-bord-" + q[0], preload("res://carte.gd").W * q[1], preload("res://carte.gd").H * q[2], 2200.0, 0.6)
	# 8.26 et 8.22 : boutons qui s'effacent, tete qui tourne
	jeu.cible = jeu.NICE
	await jeu.conduire()
	var E: Node = jeu.ui
	if E:
		E.der_doigt = 6.0; E.conduit = 10.0
		var a0: float = E.self_modulate.a
		for k in 90: E.der_doigt = 6.0; E._voile(1.0 / 60.0); await get_tree().process_frame
		print("BILAN13 boutons : opacite ", snappedf(a0, 0.01), " puis ", snappedf(E.self_modulate.a, 0.01), " sans toucher")
	jeu.carte()
	# 13.21 : le son faiblit avec la distance, sans se couper
	var vs := []
	for d_ in [100.0, 600.0, 1200.0, 2000.0, 3000.0]:
		jeu.cible = jeu.NICE; jeu.dist = d_; pa.vitesse = 0
		for k in 150: await get_tree().process_frame
		vs.append(snappedf(jeu.sons.nappes["ville"].volume_linear, 0.001))
	print("BILAN13 bruit de la ville a 100, 600, 1200, 2000, 3000 m : ", vs)
	# 13.13 : Paris vers Nice en volant bas ; ce qui manque encore sous la camera a chaque image
	var P0: Dictionary = li.villes[_iv("Paris")]; var N0: Dictionary = li.villes[_iv("Nice")]
	var trous := 0; var nb := 0; var lent := 0.0
	for k in 480:
		var u := k / 479.0
		jeu.cible = Vector3(lerpf(P0.x, N0.x, u), 0, lerpf(P0.z, N0.z, u)); jeu.dist = 900.0
		var t1 := Time.get_ticks_usec(); await get_tree().process_frame; lent = maxf(lent, (Time.get_ticks_usec() - t1) / 1000.0)
		nb += 1
		if not jeu.monde.charge(): trous += 1
		if k % 96 == 48: await photo("b13-vol-%d" % (k / 96))
	print("BILAN13 vol Paris Nice : ", trous, " images sur ", nb, " ou il manque un bout de carte, la plus lente ", roundi(lent), " ms sur cette machine sans carte graphique")
## suite du bilan : autos garees, cent touchers, robot en camion et dans huit villes
## les voies partent du bon cote, les terminus, le terrain creuse devant les quais
func _poser15(ville: String, n: int, lq: int, cul: bool, ou: float, mod := "") -> Dictionary:
	var t: Dictionary = jeu.li.villes[_iv(ville)]; var ga = jeu.li.rail.ga; var pa: Node = jeu.partie
	for r: float in [ou, ou + 0.12, ou + 0.25, ou - 0.12, ou + 0.4]:
		for k in 10:
			var a := 0.7 + k * TAU / 10.0
			var p: Dictionary = ga.plan(t.x + cos(a) * t.Rs * r, t.z + sin(a) * t.Rs * r, {"n": n, "lq": lq, "sous": false, "mod": mod, "cul": cul})
			if not p.get("ok", false) or p.terre > 6.0: continue
			jeu.li.rail.poser_gare(p.g)
			for tr in range(jeu.li.tra.L.size() - 1, -1, -1): jeu.li.tra._finir(jeu.li.tra.L[tr])
			return pa.g.gares[-1]
	print("BILAN15 pas de place pour la gare de ", ville)
	return {}
func _bilan15() -> void:
	var li: Node3D = jeu.li; var R: Node3D = li.rail; var u: Node = jeu.outils; var ga = R.ga; var pa: Node = jeu.partie
	while not R.pret or not li.re.pret: await get_tree().process_frame
	pa.vitesse = 0; pa.g.niveau = 20; pa.g.argent = 9e9; pa.aller_an(2001); jeu.temps.heure = 0.45
	var G := {}
	for q in [["Cannes", 2, false], ["Antibes", 2, false], ["Nice", 4, true], ["Menton", 2, false], ["Grasse", 2, false], ["Fréjus", 2, false], ["Marseille", 6, true], ["Aubagne", 2, false], ["Aix-en-Provence", 2, false], ["Avignon", 4, false], ["Arles", 2, false], ["Lyon", 4, false], ["Vienne", 2, false], ["Grenoble", 2, false], ["Paris", 8, true], ["Versailles", 2, false], ["Rouen", 4, false], ["Dieppe", 2, true]]:
		if _iv(q[0]) < 0: print("BILAN15 inconnue ", q[0]); continue
		var g := _poser15(q[0], q[1], 200 if q[1] >= 4 else 160, q[2], 0.8 if q[1] < 6 else 0.6)
		if g.size(): G[q[0]] = g
		await get_tree().process_frame
	print("BILAN15 gares ", G.size())
	# le trajet choisi par le jeu : detour, tunnel, cotes, duree du calcul
	var P := []
	for q in [["Cannes", "Antibes"], ["Antibes", "Nice"], ["Nice", "Menton"], ["Cannes", "Grasse"], ["Fréjus", "Cannes"], ["Marseille", "Aubagne"], ["Marseille", "Aix-en-Provence"], ["Avignon", "Arles"], ["Lyon", "Vienne"], ["Lyon", "Grenoble"], ["Paris", "Versailles"], ["Rouen", "Dieppe"]]:
		if not G.has(q[0]) or not G.has(q[1]): continue
		var A: Dictionary = G[q[0]]; var B: Dictionary = G[q[1]]
		var t0 := Time.get_ticks_msec()
		var p: Dictionary = R.tracer(A, B, 1)
		var t1 := Time.get_ticks_msec() - t0
		if not p.ok: print("BILAN15 ", q, " REFUS ", p.pourquoi, " ", t1, " ms"); continue
		var dr := Vector2(A.x - B.x, A.z - B.z).length()
		var loin := 0
		for z in [[A, p.ca, B], [B, p.cb, A]]: if (R.axe(z[0]) * z[1]).dot(Vector2(z[2].x - z[0].x, z[2].z - z[0].z).normalized()) < -0.25: loin += 1
		print("BILAN15 ", q, " ok, ", roundi(p.long), " m pour ", roundi(dr), " a vol d'oiseau, detour ", snappedf(p.long / dr, 0.01), ", tunnel ", roundi(p.tunnel), " pont ", roundi(p.pont), " maisons ", p.maisons.size(), " rayon ", roundi(p.rayon), ", sorties a l'envers ", loin, ", ", t1, " ms")
		P.append([q, A, B, p])
		if q[0] == "Cannes" and q[1] == "Antibes":
			# comme le joueur : la fleche d'un cote, la fleche de l'autre
			u.prendre("rail"); jeu.voir((A.x + B.x) * 0.5, (A.z + B.z) * 0.5, dr * 1.25)
			for k in 40: await get_tree().process_frame
			await photo("v15-fleches")
			u._prendre_gare(A, p.ca); await get_tree().process_frame
			await photo("v15-depart")
			u._prendre_gare(B, p.cb); await u.calcule
			for k in 8: await get_tree().process_frame
			await photo("v15-trace")
			u.changer_cote(1, -int(p.cb)); await u.calcule
			for k in 8: await get_tree().process_frame
			print("BILAN15 autre cote : ", u.plan.get("ok"), " ", u.plan.get("pourquoi", ""), " ", u.plan.get("voie", {}).get("long", 0), " cb ", u.plan.get("voie", {}).get("cb", 0), " voulu ", -int(p.cb))
			await photo("v15-autre")
			u.lacher(); jeu.cadre.fermer()
		R.poser_voie(p, A, B)
		await get_tree().process_frame
	# les rails devant les quais : combien passent sous l'herbe ?
	var enfouis := 0; var points_ := 0
	for v in pa.g.voies:
		for q in [[li.arret(v.a), v.ca, v.ea], [li.arret(v.b), v.cb, v.eb]]:
			for p in R.toutes_gorges(q[0], q[1], q[2]):
				points_ += 1
				if R.haut(p.x, p.z) > p.y + 0.3 and not jeu.monde.coupes.has("h%d" % int(q[0].id)): enfouis += 1
	print("BILAN15 points d'aiguillage ", points_, " sous l'herbe sans ouverture ", enfouis)
	var LX := []
	for q in P.slice(0, 9):
		for z in [[q[1], q[3].ca, q[0][0]], [q[2], q[3].cb, q[0][1]]]:
			if z[2] in LX: continue
			LX.append(z[2])
			var g: Dictionary = z[0]; var d: Vector2 = R.axe(g) * z[1]; var D := Vector3(d.x, 0, d.y); var S := Vector3(-d.y, 0, d.x)
			var O: Vector3 = Vector3(g.x, g.y, g.z) + D * (float(R.lo(g)) * 0.5 + 35.0)
			await _cadrer("v15-sortie-%s" % z[2].left(5).to_lower().replace("é", "e"), O + D * 95.0 + S * 40.0 + Vector3(0, 70, 0), O - D * 10.0, 60)
	for nom in ["Nice", "Marseille", "Paris", "Dieppe"]:
		if not G.has(nom): continue
		var g: Dictionary = G[nom]; var d: Vector2 = R.axe(g); var D := Vector3(d.x, 0, d.y); var S := Vector3(-d.y, 0, d.x); var O := Vector3(g.x, g.y, g.z); var l: float = R.lo(g) * 0.5
		await _cadrer("v15-term-%s-haut" % nom.to_lower(), O - D * 40.0 + S * 150.0 + Vector3(0, 130, 0), O + D * 25.0, 60)
		await _cadrer("v15-term-%s-face" % nom.to_lower(), O + D * (ga.fin_cour(g) + 34.0) + S * 22.0 + Vector3(0, 16, 0), O + D * ga.bf(g) + Vector3(0, 7, 0), 45)
		await _cadrer("v15-term-%s-quai" % nom.to_lower(), O - D * (l - 60.0) + S * 3.0 + Vector3(0, 5.5, 0), O + D * l + Vector3(0, 2.0, 0), 45)
	# une ligne double entre en gare avec ses deux voies
	for q in P.slice(0, 5):
		var v: Dictionary = R.voie_entre(q[1].id, q[2].id)
		if v.is_empty(): continue
		var o: Dictionary = R.porter_a(v, 2)
		for z in o.L:
			var d_: Dictionary = R.plan_doubler(v, z[0], z[1])
			if d_.get("ok", false): R.doubler(v, d_)
		print("BILAN15 double ", q[0], " ", v.get("plus", []), " ", o.non)
	for k in 30: await get_tree().process_frame
	for nom in ["Antibes", "Nice", "Cannes", "Marseille", "Lyon"]:
		if not G.has(nom): continue
		var g: Dictionary = G[nom]; var c := -1 if g.get("cul", false) or R.entrees_prises(g, -1).size() else 1
		var d: Vector2 = R.axe(g) * c; var D := Vector3(d.x, 0, d.y); var S := Vector3(-d.y, 0, d.x); var O: Vector3 = Vector3(g.x, g.y, g.z) + D * (float(R.lo(g)) * 0.5)
		await _cadrer("v15-gril-%s" % nom.to_lower(), O + D * float(R.go(g)) * 0.5 + S * 12.0 + Vector3(0, 40.0 + float(R.go(g)) * 0.7, 0), O + D * float(R.go(g)) * 0.52, 60)
		await _cadrer("v15-gril-%s-bas" % nom.to_lower(), O + D * (float(R.go(g)) + 25.0) + Vector3(0, 9.0, 0) + S * 4.0, O + D * 10.0, 45)
	# un train va a un terminus et en repart
	if pa.g.voies.size():
		var ids := []
		for n in ["Antibes", "Nice", "Menton"]: if G.has(n): ids.append(G[n].id)
		if ids.size() == 3 and R.itineraire(ids[0], ids[2]).size() == 2:
			var l: Dictionary = li.nouvelle_ligne([ids[0], ids[2]], false, "rail")
			var v: Dictionary = R.acheter(l, R.meilleur_train())
			pa.vitesse = 4
			var vu := {}
			for k in 9000:
				await get_tree().process_frame
				var c := int(v.get("cur", -1))
				if not vu.has(c): vu[c] = k; print("BILAN15 train a ", li.arret(c).get("nom", c), " image ", k, " k ", v.k, " ", li.vif.get(v.id, {}).get("msg", ""))
				if vu.size() == 3 and c == int(ids[0]) and k > vu[int(ids[2])] : print("BILAN15 train revenu ", k); break
			print("BILAN15 train passe par ", vu.size(), " gares sur 3, etat ", li.vif.get(v.id, {}).get("etat", ""), " ", li.vif.get(v.id, {}).get("msg", ""))
	print("BILAN15 fini")
## les bouts, les bretelles et les tunnels de chaque autoroute
func _autoroutes15() -> void:
	var li: Node3D = jeu.li; var A: Node3D = li.aut; var pa: Node = jeu.partie
	while not li.rail.pret or not li.re.pret: await get_tree().process_frame
	pa.vitesse = 0; pa.g.niveau = 20; pa.aller_an(1996); jeu.temps.heure = 0.45
	for i in 1600:
		await get_tree().process_frame
		if A.L.all(func(q): return q.vu): break
	print("AUTOROUTES15 dessinees ", A.L.filter(func(q): return q.vu).size(), " sur ", A.L.size())
	var k := 0
	for q in A.L:
		if not q.has("suite") or q.suite.size() < 2: continue
		var p: PackedVector3Array = q.p; var n := p.size() - 1
		var tu := 0; for i in n: tu += int(q.U[i])
		print("AUTOROUTES15 ", q.n, " ", q.de, " - ", q.a, " ", n * 12, " m, tunnel ", tu * 12, " fins ", q.fin, " bretelles ", q.ech)
		for b in 2:
			if q.suite[b] and b == 1: continue
			var i := 0 if b == 0 else n; var st := 1 if b == 0 else -1
			var o := p[i]; var d := (p[i + st * 4] - o); d.y = 0.0; d = d.normalized(); var t := Vector3(-d.z, 0, d.x)
			var bas := maxf(o.y, li.rail.haut(o.x, o.z))
			if q.suite[b]: await _cadrer("w15-ech-%s-%s" % [q.n.to_lower(), String(q.de).left(4).to_lower().replace("é", "e")], Vector3(o.x, bas + 95.0, o.z) + t * 120.0 * float(q.ech[b] if q.ech[b] else 1), o, 55)
			else: await _cadrer("w15-fin-%s-%s" % [q.n.to_lower(), String(q.de if b == 0 else q.a).left(4).to_lower().replace("é", "e")], Vector3(o.x, bas + 70.0, o.z) - d * 95.0 + t * 40.0, o + d * 25.0, 55)
	# un robot conduit : de la route a l'autoroute, sur les ponts, dans les tunnels et par les bretelles
	var TR := []
	for q in A.L:
		if not q.has("suite") or q.suite.size() < 2 or TR.size() >= 9: continue
		var p: PackedVector3Array = q.p; var n := p.size() - 1
		var fait := func(i0: int, i1: int, avant: PackedVector3Array) -> PackedVector3Array:
			var t := avant.duplicate()
			for i in range(i0, i1):
				var la: float = A._lar(q, i); var lb: float = A._lar(q, i + 1)
				for z in 2:
					var f := z * 0.5; var c: Vector3 = A._cote(p, i).lerp(A._cote(p, i + 1), f)
					t.append(p[i].lerp(p[i + 1], f) + c * (6.5 * (lerpf(la, lb, f) - 0.445) / 0.555))
			return t
		if q.fin[0]:
			var d := (p[0] - p[3]).normalized(); var av := PackedVector3Array()
			for i in range(6, 0, -1): var x := p[0] + d * i * 6.0; x.y = li.rail.haut(x.x, x.z); av.append(x)
			TR.append(fait.call(0, mini(n, 130), av))
		# le plus haut pont et le plus long tunnel
		var h_ := 0; var mh := 0.0; var tu_ := -1
		for i in range(60, n - 70):
			var e: float = p[i].y - li.rail.haut(p[i].x, p[i].z)
			if e > mh: mh = e; h_ = i
			if q.U[i] and not q.U[i - 1] and tu_ < 0: tu_ = i
		if mh > 9.0 and TR.size() < 9: TR.append(fait.call(h_ - 35, mini(n, h_ + 50), PackedVector3Array()))
		if tu_ > 0 and TR.size() < 9: TR.append(fait.call(tu_ - 25, mini(n, tu_ + 60), PackedVector3Array()))
	await _robot(Vector3.ZERO, TR.size(), "autoroutes", TR, 75)
	await jeu.carte()
	pa.aller_an(1963)
	for i in 1200:
		await get_tree().process_frame
		if A.L.all(func(q): return q.vu == A.ouverte(q)): break
	for q in A.L:
		if q.n != "A8" or q.de != "Fréjus": continue
		var p: PackedVector3Array = q.p; var o := p[p.size() - 1]; var d := (p[p.size() - 5] - o).normalized(); var t := Vector3(-d.z, 0, d.x)
		await _cadrer("w15-attente-1963", Vector3(o.x, o.y + 45.0, o.z) - d * 50.0 + t * 45.0, o + d * 20.0, 50)
	print("AUTOROUTES15 fini")
func _bilan14() -> void:
	var li: Node3D = jeu.li; var pa: Node = jeu.partie; var g: Dictionary = pa.g; var mo: Node3D = jeu.monde
	while not li.rail.pret or not li.re.pret: await get_tree().process_frame
	pa.vitesse = 0; g.niveau = 20; g.argent = 9e9; pa.aller_an(1995); jeu.temps.heure = 0.45
	# 8.3 : aucune auto garee dans une autre, aucune sur la voie
	var tot := 0; var otees := 0; var paires := 0; var exemples := []
	for k in mo.deco:
		var t = mo.deco[k][2]
		if t == null: continue
		var f := FileAccess.open(mo.gros[t[7]], FileAccess.READ)
		f.seek(t[0])
		var b := f.get_buffer(t[1]).decompress(t[2], FileAccess.COMPRESSION_DEFLATE)
		var p := 0; var A := []
		for q in t[3]:
			var n := b.decode_s32(p + 4)
			if mo.GAREES.has(b.decode_s32(p)):
				var fl: PackedFloat32Array = mo._garees(b.slice(p + 8, p + 8 + n * 64).to_float32_array(), k)
				otees += n - fl.size() / 16; tot += n
				for i in range(0, fl.size(), 16): A.append([Vector2(fl[i + 3], fl[i + 11]), Vector2(fl[i], fl[i + 8]).normalized()])
			p += 8 + n * 64
		for i in A.size(): for j in i:
			var d: Vector2 = A[i][0] - A[j][0]
			if absf(d.dot(A[j][1])) < 3.7 and absf(d.cross(A[j][1])) < 1.55:
				paires += 1
				if exemples.size() < 5: exemples.append([((k / 1000) % 1000) * 256 + roundi(A[i][0].x), (k % 1000) * 256 + roundi(A[i][0].y)])
	print("BILAN14 autos garees : ", tot, ", retirees car sur la voie ", otees, ", l'une dans l'autre ", paires, " ", exemples)
	# 13.5 : cent touchers sur la carte, chacun un peu a cote de l'arret vise
	for v in ["Nice", "Lyon", "Rouen", "Paris"]:
		var p: Dictionary = li.plan_express(_iv(v), _iv(v))
		if p.get("ok", false): li.construire_express(p)
	jeu.carte()
	for i in 30: await get_tree().process_frame
	var bons := 0; var autre := {}; var nb := 0
	for i in 100:
		var a: Dictionary = g.arrets[i % g.arrets.size()]
		jeu.cible = Vector3(a.x, a.y, a.z); jeu.dist = [220.0, 420.0, 800.0][i % 3]
		for k in 8: await get_tree().process_frame
		var e: Vector2 = jeu.cam.unproject_position(Vector3(a.x, float(a.y) + 1.5, a.z)) + Vector2.from_angle(i * 2.4) * (4.0 + i % 9)
		jeu.panneaux.arret = {}; jeu.panneaux.actuel = ""
		# le meme chemin que le doigt : au-dela de 0,4 s, un toucher devient un appui long, et la machine d'essai est lente
		jeu.outils.toucher(e)
		await get_tree().process_frame
		nb += 1
		if jeu.panneaux.actuel == "fiche_arret" and jeu.panneaux.arret.get("id", -1) == a.id: bons += 1
		else: autre[jeu.panneaux.actuel] = autre.get(jeu.panneaux.actuel, 0) + 1
		jeu.cadre.fermer()
	print("BILAN14 touchers : ", bons, " bons sur ", nb, " ; sinon ", autre)
	# 8.5 : le robot, en camion puis en petite auto, dans huit villes et quatre epoques
	var gros := ""; var lg := 0.0
	for q in li.sim.garage:
		var fo: Array = li.sim.formes["a_" + q.id][0]
		if fo[8] - fo[5] > lg: lg = fo[8] - fo[5]; gros = q.id
	print("BILAN14 plus long vehicule du garage : ", gros, " ", snappedf(lg, 0.1), " m")
	var k_ := 0
	for v in ["Paris", "Lyon", "Marseille", "Nice", "Rouen", "Reims", "Grenoble", "Bordeaux"]:
		if _iv(v) < 0: continue
		pa.aller_an([2000, 1960, 1930, 1900][k_ % 4]); g["auto15"] = gros if k_ % 2 == 0 else "p206"
		await _robot(Vector3(li.villes[_iv(v)].x, 0, li.villes[_iv(v)].z), 3, "%s %d %s" % [v, pa.an(), g.auto15])
		k_ += 1
	# 8.6 : le robot voyageur va d'une ville a l'autre par les vraies routes, ponts compris (5.19)
	pa.aller_an(1995); g["auto15"] = "p206"
	for q in [["Lyon", "Vienne"], ["Cannes", "Antibes"], ["Rouen", "Elbeuf"], ["Paris", "Saint-Denis"]]:
		if _iv(q[0]) < 0 or _iv(q[1]) < 0: print("BILAN14 ville absente ", q); continue
		var A: Dictionary = li.villes[_iv(q[0])]; var B: Dictionary = li.villes[_iv(q[1])]
		var qa: Dictionary = li.re.accrocher(A.x, A.z, 400.0); var qb: Dictionary = li.re.accrocher(B.x, B.z, 400.0)
		if qa.is_empty() or qb.is_empty(): continue
		var pt: PackedVector3Array = li.re.chemin(qa, qb)
		if pt.size() < 20: print("BILAN14 pas de chemin ", q); continue
		var L_ := 0.0
		for k in range(1, pt.size()): L_ += pt[k].distance_to(pt[k - 1])
		await _robot(Vector3(A.x, 0, A.z), 1, "voyage %s-%s, %d m a faire" % [q[0], q[1], L_], [pt], 420)
	jeu.robot = false; jeu.carte()

## le bouton retour du telephone : un pas en arriere a la fois
func _retour14() -> void:
	jeu.panneaux.ouvrir("lignes")
	for i in 20: await get_tree().process_frame
	var a: bool = jeu.cadre.visible; jeu._retour()
	for i in 20: await get_tree().process_frame
	print("RETOUR cadre ouvert ", a, " puis ", jeu.cadre.visible)
	jeu.outils.prendre("stop") if jeu.outils.has_method("prendre") else jeu.outils.set("outil", "stop")
	jeu.cadre.fermer(); jeu._retour(); print("RETOUR outil lache ", jeu.outils.outil == "")
	jeu.cible = jeu.NICE; await jeu.conduire(); jeu._retour(); print("RETOUR au volant puis ", jeu.mode)
	jeu._retour()
	for i in 200: await get_tree().process_frame
	print("RETOUR carte puis ", jeu.mode)

func _ecrans12() -> void:
	var li: Node3D = jeu.li; var pa: Node = jeu.partie
	while not li.rail.pret or not li.re.pret: await get_tree().process_frame
	pa.vitesse = 0; pa.g.niveau = 20; pa.g.argent = 9e8; pa.aller_an(2029)
	jeu.temps.heure = 0.42; pa.g.meteo = "clair"
	var v: Dictionary = li.villes[_iv("Nice")]
	jeu.voir(v.x, v.z, 420.0); await attendre()
	jeu.outils.prendre("station"); await _voir_cadre("d12-gare")
	# le menu des quais, ouvert
	var M: Array = jeu.cadre.boite.find_children("*", "Button", true, false).filter(func(b): return b.get_child_count() and b.custom_minimum_size.y == 32.0)
	print("ECRANS12 menus deroulants dans la fiche gare : ", M.size())
	if M.size() > 1: M[1].pressed.emit(); await _voir_cadre("d12-gare-menu"); preload("res://pieces.gd").replier()
	var deja: int = jeu.monde.parties.size()
	jeu.outils.gare.lq = 200; jeu.outils.gare_p = Vector3(v.x, jeu.hauteur(v.x, v.z), v.z); jeu.outils.gare_essai()
	for i in 20: await get_tree().process_frame
	print("ECRANS12 gare ok ", jeu.outils.plan.get("ok"), " ", jeu.outils.plan.get("pourquoi", ""), " maisons ", jeu.outils.plan.get("maisons", []).size())
	await _voir_cadre("d12-gare-pose")
	var prises: Array = jeu.outils.plan.get("maisons", []).map(func(m): return m.id)
	jeu.outils.prendre(""); jeu.cadre.fermer()
	for i in 6: await get_tree().process_frame
	await photo("d12-gare-rendue")
	var perdues: int = prises.filter(func(m): return jeu.monde.parties.has(m)).size()
	print("ECRANS12 maisons du plan rendues : ", prises.size() - perdues, " sur ", prises.size())
	if perdues: print("ECHEC maisons pas rendues ", perdues)
	# une ligne de train et une de bus, puis tous les cadres, onglet par onglet, en texte normal et en grand texte
	for q in [["Nice", "Cannes", true], ["Lyon", "Lyon", false]]:
		var p: Dictionary = li.rail.plan_express(_iv(q[0]), _iv(q[1]), false) if q[2] else li.plan_express(_iv(q[0]), _iv(q[1]))
		if p.get("ok", false):
			if q[2]: li.rail.construire_express(p)
			else: li.construire_express(p)
		else: print("ECRANS12 pas de ligne ", q, " ", p.get("pourquoi", ""))
	var N: Node = jeu.panneaux; var vus := 0
	if pa.g.lignes.size():
		N.ligne = pa.g.lignes[0]; N.boutique_l = pa.g.lignes[0]
		N.vehicule = pa.g.vehicules[0] if pa.g.vehicules.size() else {}
	if pa.g.arrets.size(): N.arret = pa.g.arrets[0]
	for gt in [1.0, 1.3]:
		jeu.cadre.gros_texte = gt
		for k in ["construire", "lignes", "fiche_ligne", "vehicules", "fiche_vehicule", "fiche_arret", "boutique_train", "composer", "histoire", "compagnie", "reglages", "notifications", "nouvelle", "villes", "gazette", "voyageurs", "carnet", "defis", "legendes", "missions", "garage", "sponsors", "scenarios", "deplacements"]:
			if not N.has_method(k) or k == "composer" and pa.g.lignes.is_empty(): continue
			N.ouvrir(k)
			for i in 5: await get_tree().process_frame
			if not jeu.cadre.visible: continue
			var on: Array = jeu.cadre.o.get("onglets", []).duplicate()
			if on.is_empty(): on = [[""]]
			for q in on:
				if q[0] is String and q[0] != "" or on.size() > 1: jeu.cadre.o.choisir.call(q[0])
				for i in 5: await get_tree().process_frame
				if not jeu.cadre.visible: break
				vus += 1
				var nom := "d12-%s-%s%s" % [k, str(q[0]).to_lower().replace(" ", ""), "-grand" if gt > 1.0 else ""]
				if gt > 1.0: _ecrases(jeu.cadre.boite, jeu.cadre.boite.get_global_rect(), nom)
				else: await photo("ui-" + nom)
			jeu.cadre.fermer()
	jeu.cadre.gros_texte = 1.0
	print("ECRANS12 cadres controles ", vus)
## une gare en pleine ville et une voie qui en sort, dans huit villes : aucune maison sur les rails, vue du calcul et vue de l'oeil
func _demolir12() -> void:
	var li: Node3D = jeu.li; var pa: Node = jeu.partie; var R: Node3D = li.rail; var mo: Node3D = jeu.monde
	var tot := 0; var debout := 0; var nv := 0
	for vi in ["Nice", "Paris", "Lyon", "Marseille", "Toulouse", "Bordeaux", "Lille", "Strasbourg"]:
		if _iv(vi) < 0: continue
		var v: Dictionary = li.villes[_iv(vi)]; var G := []
		for t in 60:
			if G.size() == 2: break
			var an := t * 2.4; var ra: float = (v.Rs * 0.15 + t * 14.0) if G.is_empty() else (v.Rs * 0.9 + t * 25.0)
			var x: float = v.x + cos(an) * ra; var z: float = v.z + sin(an) * ra
			var p: Dictionary = R.ga.plan(x, z, {"n": 2, "lq": 120})
			if not p.get("ok", false) or G.is_empty() and p.maisons.size() < 8: continue
			G.append(R.poser_gare(p.g))
		if G.size() < 2: print("DEMOLIR12 ", vi, " : pas deux gares"); continue
		var tr: Dictionary = R.tracer(G[0], G[1], 1)
		if not tr.ok: print("DEMOLIR12 ", vi, " trace refuse : ", tr.pourquoi); continue
		var w: Dictionary = R.poser_voie(tr, G[0], G[1]); nv += 1
		for i in 4: await get_tree().process_frame
		var P: PackedVector3Array = R.points(w); var mal := []; var n := 0
		for i in P.size() - 1:
			for s in 3:
				var q := P[i].lerp(P[i + 1], s / 3.0); var h: float = R.haut(q.x, q.z)
				if h - q.y > R.COUVRE or q.y - h > 24.0: continue
				for m in mo.maisons_en(q.x, q.z, 2.2):
					n += 1
					if not mo.parties.has(m.id) and not mal.any(func(a): return a.id == m.id): mal.append(m)
		tot += n; debout += mal.size()
		print("DEMOLIR12 ", vi, " voie ", roundi(w.long), " m, rachetees ", w.get("rase", []).size(), ", encore debout ", mal.size(), ", image ", mo.mat_bati.get_shader_parameter("rase_n"))
		var b: Vector3 = P[mini(P.size() - 1, 14)]
		await vue("d12-rails-%s" % vi.to_lower(), b.x, b.z, 300.0, 0.4)
	print("DEMOLIR12 total ", nv, " voies, passages au-dessus d'une maison ", tot, ", maisons debout ", debout)
	if debout: print("ECHEC maisons sur les rails ", debout)
	# la cabine, trois ouvertures
## tous les trains refaits, dix par photo, sur l'herbe rase, puis six portraits de pres
func _trains12() -> void:
	var li: Node3D = jeu.li; var R := RenderingServer
	jeu.partie.vitesse = 0; jeu.partie.g.meteo = "clair"; jeu.temps.pluie = 0.0; jeu.temps.heure = 0.42
	var v: Dictionary = li.villes[_iv("Chartres")]; var o := Vector3.ZERO
	for t in 600:
		var a := t * 2.4; var ra: float = v.Rs * 1.3 + t * 5.0; var x: float = v.x + cos(a) * ra; var z: float = v.z + sin(a) * ra
		if li.chp.libre(x, z, 34.0, 0.03): o = Vector3(x, li.rail.haut(x, z), z); break
	if o == Vector3.ZERO: print("TRAINS12 pas de pre plat"); return
	jeu.monde.degager(PackedVector3Array([o]), 34.0)
	var V: Array = li.sim.veh.filter(func(q): return q.k == "loco" and li.sim.formes.has("v_" + String(q.id)))
	print("TRAINS12 ", V.size(), " machines")
	for page in ceili(V.size() / 10.0):
		var ins := []
		for i in 10:
			if page * 10 + i >= V.size(): break
			var id := "v_" + String(V[page * 10 + i].id)
			var q := R.instance_create2(li._forme(id, 0), get_viewport().find_world_3d().scenario)
			var x := o.x + (i % 2) * 27.0 - 13.5; var z := o.z + (i / 2 - 2) * 7.5
			R.instance_set_transform(q, Transform3D(Basis(Vector3.UP, -0.35), Vector3(x, li.rail.haut(x, z) + 0.05, z)))
			R.instance_geometry_set_material_override(q, jeu.monde.mat_modele.get_rid())
			R.instance_geometry_set_shader_parameter(q, "teinte", Vector4(0.31, 0.47, 0.72, 1)); R.instance_geometry_set_shader_parameter(q, "tour", 7.3); ins.append(q)
		await _cadrer("m12-trains-%d" % page, o + Vector3(0, 15.0, 36.0), o + Vector3(0, 0, 1.0), 40)
		if page in [0, 2, 5, 7]: await _cadrer("m12-pres-%d" % page, o + Vector3(-1.0, 4.2, 28.0), o + Vector3(-9.0, 1.4, 15.0), 30)
		for q in ins: R.free_rid(q)

func _autos12() -> void:
	var li: Node3D = jeu.li; var R := RenderingServer
	jeu.partie.vitesse = 0; jeu.partie.g.meteo = "clair"; jeu.temps.pluie = 0.0; jeu.temps.heure = 0.42
	var v: Dictionary = li.villes[_iv("Chartres")]; var o := Vector3.ZERO
	for t in 400:
		var a := t * 2.4; var ra: float = v.Rs * 1.3 + t * 5.0; var x: float = v.x + cos(a) * ra; var z: float = v.z + sin(a) * ra
		if li.chp.libre(x, z, 26.0, 0.03): o = Vector3(x, li.rail.haut(x, z), z); break
	if o == Vector3.ZERO: print("AUTOS12 pas de pre plat"); return
	jeu.monde.degager(PackedVector3Array([o]), 26.0)
	var T := [Color("c8493c"), Color("4f79b8"), Color("e6dcc4"), Color("6f9a6a"), Color("e0a63c"), Color("8a9098")]
	var ins := []; var G: Array = li.sim.garage
	for i in G.size():
		var q := R.instance_create2(li._forme("a_" + G[i].id, 0), get_viewport().find_world_3d().scenario)
		var x := o.x + (i % 9 - 4) * 4.4; var z := o.z + (i / 9 - 4) * 6.4
		R.instance_set_transform(q, Transform3D(Basis(Vector3.UP, -0.9), Vector3(x, li.rail.haut(x, z) + 0.05, z)))
		R.instance_geometry_set_material_override(q, jeu.monde.mat_modele.get_rid() if "mat_modele" in jeu.monde else jeu.monde.mat_decor.get_rid())
		R.instance_geometry_set_shader_parameter(q, "teinte", T[i % 6]); ins.append(q)
	for k in 3: await _cadrer("d12-autos-%d" % k, o + Vector3(0, 7.5, (k - 1) * 19.0 + 21.0), o + Vector3(0, 0, (k - 1) * 19.0), 40)
	for q in ins: R.free_rid(q)
	# les bus refaits : trois tours de roue, pour voir si elles tournent rond et a leur place
	ins = []
	var B := ["bus2", "bus3", "somua", "plr", "sg2", "pr100", "cruisair", "u55", "ap52", "gx107", "r312", "agora", "inter", "ebus", "navette", "vetra35", "vetra60", "er100", "epcmr", "dcar"]
	for i in B.size():
		var q := R.instance_create2(li._forme("b_" + String(B[i]), 0), get_viewport().find_world_3d().scenario)
		var x := o.x + (i % 4) * 7.0 - 10.5; var z := o.z + (i / 4 - 2) * 13.0
		R.instance_set_transform(q, Transform3D(Basis(Vector3.UP, -0.9), Vector3(x, li.rail.haut(x, z) + 0.05, z)))
		R.instance_geometry_set_material_override(q, jeu.monde.mat_modele.get_rid())
		R.instance_geometry_set_shader_parameter(q, "teinte", Vector4(T[i % 6].r, T[i % 6].g, T[i % 6].b, 1)); R.instance_geometry_set_shader_parameter(q, "tour", 7.3); ins.append(q)
	for k in 2: await _cadrer("d12-bus-%d" % k, o + Vector3(0, 10.0, (k * 2 - 1) * 15.0 + 27.0), o + Vector3(0, 0, (k * 2 - 1) * 15.0), 40)
	for q in ins: R.free_rid(q)
	# les trams et les metros refaits, en rangs dans le meme pre
	ins = []
	var RM := ["tramch", "tram1", "tnl1", "balad", "mekarski", "tramvap", "tmars", "tram2", "mongy", "pcc", "tfs", "eurotram", "tram3", "translohr", "crem", "val", "met1", "mbois", "nordsud", "ma51", "mp55", "met2", "met3", "mf88", "mpl85", "mp73", "zsceaux", "ms61", "mi79", "mi2n", "mi09", "mp14", "rerng", "gpe"]
	for i in RM.size():
		var q := R.instance_create2(li._forme("b_" + String(RM[i]), 0), get_viewport().find_world_3d().scenario)
		var x := o.x + (float(i % 5) * 15.0 - 30.0 if i < 10 else float(i % 2) * 34.0 - 17.0 if i < 16 else -4.0); var z := o.z + (float(i / 5) * 9.0 - 14.0 if i < 10 else 8.0 + float((i - 10) / 2) * 6.0 if i < 16 else 26.0 - float(i - 16) * 5.0)
		R.instance_set_transform(q, Transform3D(Basis(Vector3.UP, -0.5 if i < 10 else -0.15), Vector3(x, li.rail.haut(x, z) + 0.05, z)))
		R.instance_geometry_set_material_override(q, jeu.monde.mat_modele.get_rid())
		R.instance_geometry_set_shader_parameter(q, "teinte", Vector4(T[i % 6].r, T[i % 6].g, T[i % 6].b, 1)); R.instance_geometry_set_shader_parameter(q, "tour", 5.1); R.instance_set_visible(q, i < 16); ins.append(q)
	await _cadrer("d12-trams-0", o + Vector3(6, 7, 30), o + Vector3(0, 0, -6), 40)
	await _cadrer("d12-trams-1", o + Vector3(-26, 4, 4), o + Vector3(-12, 1, -10), 30)
	for i in ins.size(): R.instance_set_visible(ins[i], i >= 16)
	await _cadrer("d12-metros-0", o + Vector3(34, 16, 44), o + Vector3(4, 0, 0), 40)
	for q in ins: R.free_rid(q)
	# les bateaux refaits, au large de Nice : ils flottent a la bonne hauteur, ni enfonces ni en l'air
	ins = []
	while not li.vouloir_eau(): await get_tree().process_frame
	var BT := ["gabare", "vedette", "coche", "bmouche", "batobus", "hydro", "goelet", "bacv", "lepere", "freyc", "halage", "pinard", "hov1", "charbo", "cab1", "bmverre", "bananier", "ngv", "liberty", "troism", "paq1", "ferry1", "minera", "petrolier", "roulier", "ferry2", "methan", "transat", "portec", "croisi", "vap1", "trans1", "cab2", "automo", "pousse"]
	var ni: Dictionary = li.villes[_iv("Nice")]; var la := Vector3.ZERO
	for t in 900:      # une grande place d'eau libre
		var a := t * 2.4; var ra := 300.0 + t * 6.0; var c := Vector2(ni.x + cos(a) * ra, ni.z + sin(a) * ra); var bon := true
		for i in range(-6, 7):
			for j in range(-6, 7):
				var ce := Vector2i(int((c.x + i * 32.0) / 16.0), int((c.y + j * 32.0) / 16.0))
				if ce.x < 0 or ce.y < 0 or ce.x >= li.eaux.w or ce.y >= li.eaux.h or li.eaux.is_point_solid(ce): bon = false; break
			if not bon: break
		if bon: la = Vector3(c.x, 0.0, c.y); break
	print("BATEAUX12 au large ", la)
	var z0 := 0.0
	for i in BT.size():
		if not li.sim.formes.has("b_" + String(BT[i])): print("ECHEC bateau absent ", BT[i]); continue
		var q := R.instance_create2(li._forme("b_" + String(BT[i]), 0), get_viewport().find_world_3d().scenario)
		var gros := i >= 16; var x := la.x + ((i % 5) * 46.0 - 92.0 if not gros else ((i - 16) % 2) * 150.0 - 75.0); z0 = la.z + (float(i / 5) * 26.0 - 40.0 if not gros else float((i - 16) / 2) * 32.0 - 130.0)
		R.instance_set_transform(q, Transform3D(Basis(Vector3.UP, -0.35), Vector3(x, 0.05, z0)))
		R.instance_geometry_set_material_override(q, jeu.monde.mat_modele.get_rid())
		R.instance_geometry_set_shader_parameter(q, "teinte", Vector4(T[i % 6].r, T[i % 6].g, T[i % 6].b, 1)); R.instance_set_visible(q, not gros); ins.append(q)
	if la != Vector3.ZERO:
		await _cadrer("d12-bateaux-0", la + Vector3(20, 24, 62), la + Vector3(0, 0, -14), 60)
		await _cadrer("d12-bateaux-1", la + Vector3(-70, 7, 34), la + Vector3(-10, 3, -10), 40)
		for i in ins.size(): R.instance_set_visible(ins[i], i >= 16)
		await _cadrer("d12-bateaux-2", la + Vector3(60, 70, 210), la + Vector3(0, 0, 30), 60)
		await _cadrer("d12-bateaux-3", la + Vector3(-160, 16, 190), la + Vector3(20, 8, 60), 40)
	for q in ins: R.free_rid(q)
	for an in [1912, 1936, 1964, 1986, 2012]:
		jeu.partie.aller_an(an); jeu.partie.vitesse = 1; jeu.partie.g.meteo = "clair"; jeu.temps.pluie = 0.0; jeu.temps.heure = 0.42
		var p: Dictionary = li.villes[_iv("Lyon")]; var e: Dictionary = li.re.accrocher(p.x + 60.0, p.z + 40.0, 200.0)
		if e.is_empty(): continue
		var d := Vector3(e.dir.x, 0, e.dir.z).normalized()
		await _cadrer("d12-rue-%d" % an, e.p + d.cross(Vector3.UP) * 2.6 + Vector3(0, 2.2, 0), e.p + d * 20.0 + Vector3(0, 0.8, 0), 260)
		var nv := 0; var nt := 0
		for q in jeu.trafic.v:
			if q.t < 0: continue
			nt += 1
			if (q.p - e.p).dot(d) > 0.0 and (q.p - e.p).length() < 170.0 and absf((q.p - e.p).cross(Vector3.UP).dot(d)) < 9.0: nv += 1
		print("TRAFIC12 ", an, " autos ", nt, " dans la rue regardee ", nv)
		if an < 1940:      # et une route de campagne de la meme epoque
			var be: Dictionary = li.villes[_iv("Beaune")]; var ca: Dictionary = li.re.accrocher(be.x + be.Rs * 1.9, be.z + be.Rs * 0.4, 500.0)
			if ca.size():
				var dc := Vector3(ca.dir.x, 0, ca.dir.z).normalized()
				await _cadrer("d12-rue-campagne-%d" % an, ca.p + dc.cross(Vector3.UP) * 1.4 + Vector3(0, 2.0, 0), ca.p + dc * 22.0 + Vector3(0, 0.9, 0), 90)

## Vie sur la route : les feux, qui s'arrete, et l'amende
func _feux12() -> void:
	await jeu.continuer(4)
	var li: Node3D = jeu.li; var F: Node3D = li.feu
	while not li.rail.pret or not li.re.pret or F.tache != -2: await get_tree().process_frame
	jeu.partie.vitesse = 1; jeu.partie.aller_an(1985)
	jeu.partie.g.meteo = "clair"; jeu.temps.pluie = 0.0; jeu.temps.heure = 0.42
	var pv := {}
	for q in F.L:
		var k: String = li.villes[li.ville_en(q.c.x, q.c.z)].nom
		pv[k] = pv.get(k, 0) + 1
	print("FEUX12 ", F.L.size(), " carrefours ", pv)
	for n in ["Paris", "Nice", "Lyon"]:
		var v: Dictionary = li.villes[_iv(n)]; var q := {}; var bd := 1e9
		for z in F.L:
			var d := Vector2(z.c.x - v.x, z.c.z - v.z).length()
			if d < bd: bd = d; q = z
		if q.is_empty(): continue
		var b: Dictionary = q.B[0]; var h := Vector3(0, 1, 0)
		await _cadrer("r12-%s-haut" % n.to_lower(), q.c - b.d * 34.0 + h * 26.0, q.c, 200)
		var gri := 0; var pas := 0; var att := 0; var av := {}
		for f in 1500:
			await get_tree().process_frame
			for i in jeu.trafic.v.size():
				var o: Dictionary = jeu.trafic.v[i]
				if o.t < 0: av.erase(i); continue
				for w in q.B:
					if o.a.dot(w.d) < 0.7: continue
					var e: float = (w.p - o.p).dot(w.d)
					if absf((w.p - o.p).dot(w.d.cross(Vector3.UP))) > w.l + 1.0 or absf(e) > 25.0: continue
					if av.has(i) and av[i] > 0.0 and e <= 0.0:
						pas += 1
						if F.couleur(q, w.g) == 2: gri += 1
					if e > 0.0 and e < 14.0 and o.v < 0.3 and F.couleur(q, w.g) == 2: att += 1
					av[i] = e
		print("FEUX12 ", n, " passages ", pas, " au rouge ", gri, " images d'attente ", att)
		await _cadrer("r12-%s-rue" % n.to_lower(), b.p - b.d * 13.0 + h * 2.2 + b.d.cross(Vector3.UP) * 1.2, b.p + b.d * 6.0 + h * 2.4, 60)
		if n != "Nice": continue
		# au volant, au rouge
		while F.couleur(q, b.g) != 2: await get_tree().process_frame
		await jeu.conduire(b.p - b.d * 16.0 + b.d.cross(Vector3.UP) * 1.6, b.d)
		for i in 20: await get_tree().process_frame
		await photo("r12-volant")
		while F.couleur(q, b.g) != 2: await get_tree().process_frame
		var a0: float = jeu.partie.g.argent
		for i in 400:
			if jeu.auto == null: break
			jeu.auto.gaz = 1.0
			jeu.auto.frein = 0.0
			F.temps = 0.0 - q.t0 + b.g * F.CYCLE * 0.5 + F.VERT + F.ORANGE + 1.0
			await get_tree().process_frame
			if F.amendes: break
		print("FEUX12 amendes ", F.amendes, " argent ", jeu.partie.g.argent - a0)
		for i in 8: await get_tree().process_frame
		await photo("r12-amende")
		jeu.carte()

## V11 : trois buts, prevision avant un reglage, main gauche
func _interface11() -> void:
	jeu.nouvelle({"nom": "Essai", "mode": "histoire", "diff": 1}) if jeu.has_method("nouvelle") else jeu.continuer(4)
	var li: Node3D = jeu.li; var pa: Node = jeu.partie
	while not li.rail.pret or not li.re.pret: await get_tree().process_frame
	pa.g.argent = 5.0e6; pa.g.niveau = 14; pa.g.mode = "histoire"
	var p: Dictionary = li.plan_express(_iv("Nice"), _iv("Nice"))
	var l: Dictionary = {}
	if p.get("ok", false): l = li.construire_express(p)
	else: print("INTERFACE11 plan ", p.get("pourquoi", ""))
	pa.g.missions = pa.g.get("missions", [])
	for i in 60: await get_tree().process_frame
	jeu.panneaux.fermer() if jeu.panneaux.has_method("fermer") else jeu.cadre.fermer()
	jeu.barre.maj()
	print("INTERFACE11 buts ", li.his.buts())
	for i in 30: await get_tree().process_frame
	await photo("ui-u11-buts")
	jeu.barre.but_o = true; jeu.barre.but_ferme = 1e9; jeu.barre._buts()
	for i in 6: await get_tree().process_frame
	await photo("ui-u11-buts-ouverts")
	jeu.barre.but_o = false; jeu.barre._buts()
	if l.size():
		pa.g.frac = 0.5; pa.g.mois = int(pa.g.mois) / 12 * 12 + 4
		l.cpt = {"pax": 9000.0, "staff": 2100.0, "energy": 1400.0, "vmaint": 900.0}
		li.ver += 1; li.habitants()
		for q in [["prix", 0.8], ["prix", 1.25], ["creux", 1], ["creux", 2], ["abo", true], ["red", true], ["ete", true]]: print("INTERFACE11 prevision ", q, " ", li.pro.essai_de(l, q[0], q[1]))
		print("INTERFACE11 reglages intacts ", l.prix, " ", l.get("creux"), " ", l.get("abo"))
		jeu.panneaux.ligne = l; jeu.panneaux.vue_l = "b"; jeu.panneaux.ouvrir("fiche_ligne")
		for i in 8: await get_tree().process_frame
		await photo("ui-u11-prevision")
		jeu.panneaux.boutique_l = l; jeu.panneaux.ouvrir("boutique")
		for i in 8: await get_tree().process_frame
		await photo("ui-u11-boutique")
		jeu.panneaux.ouvrir("fiche_ligne")
	pa.poser_reglage("main", "g"); jeu.barre.maj()
	if l.size(): jeu.panneaux.fiche_ligne()
	for i in 8: await get_tree().process_frame
	await photo("ui-u11-gaucher-cadre")
	jeu.cadre.fermer(); jeu.panneaux.actuel = ""; jeu.barre.maj()
	for i in 8: await get_tree().process_frame
	await photo("ui-u11-gaucher")
	pa.poser_reglage("main", "d"); jeu.barre.maj()

## V8 : une entree par voie, croisements, passages a niveau, trains qui ne se touchent pas
## les ronds-points : combien, ou, et les autos en font-elles bien le tour ?
func _ronds9() -> void:
	await jeu.continuer(4)
	var li: Node3D = jeu.li; var A: Node3D = li.rnd
	while not li.rail.pret or not li.re.pret: await get_tree().process_frame
	jeu.partie.vitesse = 1; jeu.partie.g.meteo = "clair"; jeu.temps.pluie = 0.0; jeu.temps.heure = 0.42
	jeu.partie.aller_an(2006)
	for i in 3000:
		await get_tree().process_frame
		if A.tache == -2 and A.an_vu >= 2005: break
	var ou: Array = A.L.filter(func(q): return q.get("la", false))
	var parreg := {}
	for q in ou:
		var r: String = li.rail.ouv.region(q.c.x, q.c.z); parreg[r] = parreg.get(r, 0) + 1
	print("RONDS prevus ", A.L.size(), " ouverts ", ou.size(), " avec circulation ", jeu.trafic.tours.size(), " regions ", parreg)
	var par_an := {}
	for q in A.L: par_an[q.an] = par_an.get(q.an, 0) + 1
	print("RONDS par an ", par_an)
	ou.sort_custom(func(x, y): return (1 if x.no >= 0 else 0) * 10 + x.b.size() > (1 if y.no >= 0 else 0) * 10 + y.b.size())
	var vus := {}; var n := 0
	for q in ou:
		var g: String = str(li.rail.ouv.region(q.c.x, q.c.z) in ["azu", "pro"]) + str(q.h % 4)
		if vus.has(g) or q.no < 0: continue
		vus[g] = true
		jeu.temps.heure = 0.42
		var c: Vector3 = q.c; var a: float = q.b[0][0] + 0.5
		await _cadrer("t9-%d" % n, c + Vector3(cos(a) * 30.0, 17.0, sin(a) * 30.0), c + Vector3(0, 0.5, 0), 90)
		# les autos : aucune sur l'ilot, et toutes dans le bon sens
		await photo("t9-%d-route" % n)
		var ilot := 0; var tour := 0; var envers := 0
		for i in 700:
			await get_tree().process_frame
			for o in jeu.trafic.v:
				if o.t < 0: continue
				var u := Vector2(o.p.x - c.x, o.p.z - c.z)
				if u.length() < A.RI: ilot += 1
				elif u.length() < A.RE - 1.0 and o.cb.size() > 6 and o.cb[5] > 0.25 and o.cb[5] < 0.75:
					tour += 1
					if u.x * o.a.z - u.y * o.a.x > 0.5 * u.length(): envers += 1
		print("ROND %d %s %s : sur l'ilot %d, sur l'anneau %d, a l'envers %d" % [n, li.rail.ouv.region(c.x, c.z), q.an, ilot, tour, envers])
		await _cadrer("t9-%d-haut" % n, c + Vector3(3.0, 62.0, 22.0), c, 20)
		var d := Vector3(cos(q.b[0][0]), 0, sin(q.b[0][0])); var co := Vector3(-d.z, 0, d.x)
		await _cadrer("t9-%d-arrivee" % n, c + d * 44.0 - co * 1.8 + Vector3(0, q.b[0][2] - c.y + 1.7, 0), c + Vector3(0, 1.4, 0), 20)
		n += 1
		if n >= 6: break
	# un bus passe-t-il bien autour ?
	var Re := preload("res://reseau.gd"); var bons := 0; var faux := 0; var essais := 0
	for q in ou:
		if essais >= 60: break
		var p0 := Vector3(q.c.x + cos(q.b[0][0]) * 60.0, 0, q.c.z + sin(q.b[0][0]) * 60.0); var p1 := Vector3(q.c.x + cos(q.b[1][0]) * 60.0, 0, q.c.z + sin(q.b[1][0]) * 60.0)
		var e0: Dictionary = li.re.accrocher(p0.x, p0.z, 30.0); var e1: Dictionary = li.re.accrocher(p1.x, p1.z, 30.0)
		if e0.is_empty() or e1.is_empty(): continue
		var ch: PackedVector3Array = li.re.chemin(e0, e1)
		if ch.size() < 2: continue
		essais += 1
		var w: Dictionary = Re.voie(ch, 1.7); var mi := 1e9
		for x in w.p: mi = minf(mi, Vector2(x.x - q.c.x, x.z - q.c.z).length())
		if mi > A.RI + 1.4: bons += 1
		else: faux += 1
	print("RONDS bus : ", bons, " bons sur ", essais, ", faux ", faux)

## les autoroutes : le trace, ecrit dans le journal pour etre range dans donnees/autoroutes.json, puis des photos
func _autoroutes9() -> void:
	await jeu.continuer(4)
	var li: Node3D = jeu.li; var A: Node3D = li.aut
	while not li.rail.pret or not li.re.pret: await get_tree().process_frame
	jeu.partie.vitesse = 0; jeu.partie.g.meteo = "clair"; jeu.temps.pluie = 0.0; jeu.temps.heure = 0.42
	jeu.partie.aller_an(1996)
	# l'Aerotrain d'Orleans
	jeu.partie.aller_an(1972); jeu.partie.vitesse = 1
	for i in 10: await get_tree().process_frame
	li.aer.s = 700.0; li.aer.pause = 0.0
	var ae: Vector3 = Vector3(li.aer.A.x + li.aer.D.x * 760.0, li.aer._haut(760.0), li.aer.A.y + li.aer.D.y * 760.0)
	li.aer.pause = 1e9
	await _cadrer("a9-aero", ae + Vector3(-li.aer.D.y, 0, li.aer.D.x) * 26.0 + Vector3(0, 6.0, 0), Vector3(li.aer.A.x + li.aer.D.x * 700.0, li.aer._haut(700.0) + 1.5, li.aer.A.y + li.aer.D.y * 700.0), 60)
	await _cadrer("a9-aero-loin", ae + Vector3(-li.aer.D.y, 0, li.aer.D.x) * 170.0 + Vector3(0, 60.0, 0), ae, 40)
	jeu.partie.vitesse = 0
	jeu.partie.aller_an(1996)
	var J := []
	for i in A.PLAN.size():
		var t0 := Time.get_ticks_msec()
		var q: Dictionary = A.calculer(i)
		print("AUTOROUTE ", A.PLAN[i], " ", q.get("pourquoi", "points %d murs %d rayon %d" % [q.p.size() / 3 if q.has("p") else 0, q.get("mur", 0), q.get("r", 0)]), " en ", Time.get_ticks_msec() - t0, " ms")
		if q.has("p"): J.append(q)
		await get_tree().process_frame
	var f := FileAccess.open("/tmp/photos/autoroutes.json", FileAccess.WRITE); f.store_string(JSON.stringify(J)); f.close()
	A.L = A.L.filter(func(z): return z.has("pont"))
	for q in J:
		var p := PackedVector3Array()
		for i in range(0, q.p.size(), 3): p.append(Vector3(q.p[i], q.p[i + 1], q.p[i + 2]) * 0.1)
		A.L.append({"n": q.n, "de": q.de, "a": q.a, "an": int(q.an), "p": p, "cu": A.Rail._cumul(p), "o": [], "vu": false})
	A.pret = true
	for i in 1200:
		await get_tree().process_frame
		if A.L.all(func(q): return q.vu): break
	jeu.partie.vitesse = 1
	var n := 0
	for k in [0, 3, 7, 10, 14, 17]:
		if k >= A.L.size(): continue
		var p: PackedVector3Array = A.L[k].p
		var hi := 0; var lo := 0
		for i in range(6, p.size() - 6):
			if p[i].y - li.rail.haut(p[i].x, p[i].z) > p[hi].y - li.rail.haut(p[hi].x, p[hi].z): hi = i
			if p[i].y - li.rail.haut(p[i].x, p[i].z) < p[lo].y - li.rail.haut(p[lo].x, p[lo].z): lo = i
		for z in [p.size() / 3, clampi(hi, 6, p.size() - 7), clampi(lo, 6, p.size() - 7)]:
			var d := (p[z + 1] - p[z - 1]).normalized(); var c := Vector3(-d.z, 0, d.x)
			var o: Vector3 = p[z] + c * 34.0 - d * 42.0
			o.y = maxf(p[z].y + 16.0, li.rail.haut(o.x, o.z) + 6.0)
			await _cadrer("a9-%02d" % n, o, p[z] + d * 12.0, 50); n += 1
	for q in A.L:
		if not q.has("pont"): continue
		var m: Vector3 = q.p[q.p.size() / 2]; var d: Vector3 = (q.p[-1] - q.p[0]).normalized(); var c := Vector3(-d.z, 0, d.x)
		await _cadrer("a9-" + q.pont, m + c * 330.0 - d * 190.0 + Vector3(0, 60.0, 0), m + Vector3(0, 6.0, 0), 60)
		await _cadrer("a9-" + q.pont + "-pres", m + c * 3.0 - d * 60.0 + Vector3(0, 5.0, 0), m + d * 60.0 + Vector3(0, 9.0, 0), 40)
	print("AUTOROUTES ", A.L.size(), " autos ", A.autos.size())

## les ponts des routes de la V9 : les plus longs, les plus hauts, puis au hasard
func _ponts9() -> void:
	await jeu.continuer(4)
	var li: Node3D = jeu.li
	while not li.rail.pret or not li.re.pret: await get_tree().process_frame
	jeu.partie.vitesse = 0; jeu.partie.g.meteo = "clair"; jeu.temps.pluie = 0.0; jeu.temps.heure = 0.42
	var L := []
	for e in li.re.ne:
		var p: PackedVector3Array = li.re.ligne(e)
		var d := -1; var lg := 0.0; var h := 0.0
		for i in p.size():
			var v: float = p[i].y - maxf(0.0, li.rail.haut(p[i].x, p[i].z))
			if v > 1.6:
				if d < 0: d = i; lg = 0.0; h = 0.0
				else: lg += p[i].distance_to(p[i - 1])
				h = maxf(h, v)
			if d >= 0 and (v <= 1.6 or i == p.size() - 1):
				if lg > 8.0: L.append([lg, h, p[(d + i) / 2], (p[i] - p[d]).normalized(), p[d], p[i]])
				d = -1
	# les betes : un troupeau par espece rencontree autour de dix villes
	var vus := {}
	for nom in ["Caen", "Rouen", "Dijon", "Besançon", "Grenoble", "Arles", "Orléans", "Chartres", "Digne-les-Bains", "Reims", "Annecy", "Avignon"]:
		var iv := _iv(nom)
		if iv < 0: continue
		var v: Dictionary = li.villes[iv]
		jeu.voir(v.x + v.Rs * 1.6 + 300.0, v.z + 260.0, 160.0)
		for i in 90: await get_tree().process_frame
		for k in li.bet.T:
			var h = li.bet.T[k]
			if h == null: continue
			var cle: String = "%s" % li.bet.modeles.find_key(h.mm.mesh)
			if vus.has(cle): continue
			vus[cle] = h.L.size()
			var b: Dictionary = h.L[0]
			var o := Vector3(b.x, li.rail.haut(b.x, b.z), b.z)
			await _cadrer("b9-" + cle, o + Vector3(7.0, 3.2, 6.0), o + Vector3(0, 0.8, 0), 60)
	print("BETES9 ", vus)
	print("PONTS9 ", L.size(), " ponts, longs de ", L.map(func(q): return q[0]).min(), " a ", L.map(func(q): return q[0]).max())
	L.sort_custom(func(a, b): return a[0] > b[0])
	var choix := []
	for i in [0, 1, 2, 3, 5, 8, 12]: choix.append(L[mini(i, L.size() - 1)])
	for i in 17: choix.append(L[(i * 37 + 11) % L.size()])
	for i in choix.size():
		var q: Array = choix[i]
		var u: Vector3 = Vector3(q[3].x, 0, q[3].z).normalized(); var w := Vector3(-u.z, 0, u.x)
		var o: Vector3 = q[2] + w * (q[0] * 0.55 + 12.0) - u * q[0] * 0.35
		o.y = maxf(q[2].y + 3.0 + q[0] * 0.08, li.rail.haut(o.x, o.z) + 3.0)
		print("PONTS9 ", i, " long ", roundi(q[0]), " haut ", snappedf(q[1], 0.1), " en ", q[2].round(), " vu de ", o)
		await _cadrer("p9-%02d" % i, o, q[2] - Vector3(0, q[1] * 0.4, 0), 40)

## les huit cabines de train, de face puis la tete tournee
func _cabines8() -> void:
	await jeu.continuer(4)
	jeu.admin.aller("Nice")
	for i in 30: await get_tree().process_frame
	for q in ["pacific", "micheline", "x3800", "bb9200", "cc72", "bb22200", "x72500", "tgv", "tgvdx"]:
		if not jeu.li.fiches.has(q): print("CABINE absente ", q); continue
		await jeu.admin.essayer(q, true)
		jeu.partie.g.meteo = "clair"; jeu.temps.pluie = 0.0; jeu.temps.heure = 0.45
		for i in 90: await get_tree().process_frame
		jeu.temps.heure = 0.45
		if jeu.mode != "poste": print("CABINE ", q, " mode ", jeu.mode); continue
		print("CABINE ", q, " genre ", jeu.poste.cab.genre if jeu.poste.cab and is_instance_valid(jeu.poste.cab) else "aucun")
		await photo("c8-%s" % q)
		if q in ["bb22200", "tgvdx"]:
			for z in [-22.0, 22.0]:
				jeu.poste.ouvert = z
				for i in 40: await get_tree().process_frame
				await photo("c8-%s-ouvert%d" % [q, int(z)])
			jeu.poste.ouvert = 0.0
		jeu.poste.tete = Vector2(0.0, -0.35); jeu.poste.doigt = 9
		for i in 20: await get_tree().process_frame
		await photo("c8-%s-pupitre" % q)
		jeu.poste.doigt = -1
		jeu.poste.quitter()
		for i in 10: await get_tree().process_frame

## les funiculaires de la V8 : leur couloir, puis des photos a trois epoques
func _funis8() -> void:
	await jeu.continuer(4)
	var pa: Node = jeu.partie; var li: Node3D = jeu.li
	while not li.rail.pret or not li.re.pret: await get_tree().process_frame
	pa.vitesse = 0; pa.g.meteo = "clair"; jeu.temps.heure = 0.42
	for an in [1912, 1960, 2001]:
		pa.aller_an(an)
		pa.g.meteo = "clair"; jeu.temps.pluie = 0.0
		for c in li.cab.L:
			if not c.has("vieux") or not li.cab.ouvert(c) or (an != 1912 and c.id != "montmartre"): continue
			var t0 := Time.get_ticks_msec()
			li.cab.tracer(c)
			var dt := Time.get_ticks_msec() - t0
			jeu.voir((c.x + c.x2) * 0.5, (c.z + c.z2) * 0.5, 120.0)
			for i in 40: await get_tree().process_frame
			var u: Vector2 = Vector2(c.x2 - c.x, c.z2 - c.z) / c.L; var D := Vector3(u.x, 0, u.y); var S := Vector3(-u.y, 0, u.x)
			print("FUNI8 ", c.id, " ", an, " trace ", [c.x, c.z, c.x2, c.z2], " L ", snappedf(c.L, 0.1), " monte ", snappedf(c.h2 - c.h, 0.1), " rues ", c.rues.size(), " ponts ", c.ponts.size(), " maisons ", c.maisons.size(), " en ", dt, " ms")
			var A := Vector3(c.x, c.h, c.z); var B := Vector3(c.x2, c.h2, c.z2); var M := (A + B) * 0.5
			await _cadrer("f8-%s-%d-haut" % [c.id, an], M + S * c.L * 0.75 - D * c.L * 0.35 + Vector3(0, c.L * 0.6 + 12.0, 0), M, 90)
			await _cadrer("f8-%s-%d-bas" % [c.id, an], A - D * 11.0 + S * 9.0 + Vector3(0, 6.0, 0), A + D * 14.0 + Vector3(0, 4.0, 0), 40)
			await _cadrer("f8-%s-%d-voie" % [c.id, an], A.lerp(B, 0.30) + S * 7.0 + Vector3(0, 8.0, 0), A.lerp(B, 0.62) + Vector3(0, 1.0, 0), 40)
			await _cadrer("f8-%s-%d-autre" % [c.id, an], M - S * c.L * 0.7 + D * c.L * 0.3 + Vector3(0, c.L * 0.6 + 12.0, 0), M, 60)

## les gares de la V8 : le catalogue, la pose dans une ville serree, les quais longs, sous la terre, les agrandissements
func _gares8() -> void:
	await jeu.continuer(4)
	var pa: Node = jeu.partie; var R: Node = jeu.li.rail; var ga = R.ga; var u: Node = jeu.outils
	while not R.pret or not jeu.li.re.pret: await get_tree().process_frame
	pa.vitesse = 0; pa.g.meteo = "clair"; jeu.temps.heure = 0.42
	# tous les batiments, quinze par photo
	var c := Vector3(24100, 0, 17100)
	var k := 0
	while k < ga.ordre.size():
		var ins := []
		for i in 15:
			if k + i >= ga.ordre.size(): break
			var id: String = ga.ordre[k + i]
			for f in ["gb_" + id, "gb2_" + id]:
				if not jeu.li.sim.formes.has(f): continue
				var x := RenderingServer.instance_create2(jeu.li._forme(f, 0), jeu.get_world_3d().scenario)
				RenderingServer.instance_geometry_set_material_override(x, jeu.monde.mat_gare.get_rid())
				RenderingServer.instance_set_transform(x, Transform3D(Basis(), c + Vector3((i % 5) * 92.0 - 184.0, jeu.hauteur(c.x, c.z) + 14.0, (i / 5) * 62.0 - 80.0)))
				ins.append(x)
		jeu.ui.visible = false
		await _cadrer("g8-cat%d" % (k / 15), c + Vector3(0, jeu.hauteur(c.x, c.z) + 170.0, 235.0), c + Vector3(0, jeu.hauteur(c.x, c.z) + 14.0, -10.0), 12)
		jeu.ui.visible = true
		for x in ins: RenderingServer.free_rid(x)
		k += 15
	for q in [["nice", 1905, "Nice", -0.55, 2, 120, false, ""], ["paris", 1910, "Paris", 0.30, 6, 200, false, "stlazare"], ["lyon", 2005, "Lyon", 0.4, 4, 280, false, "partdieu"], ["village", 1935, "Grasse", 0.5, 1, 120, false, ""], ["metro", 2005, "Nice", 0.3, 2, 160, true, ""], ["metro1900", 1912, "Paris", 0.5, 4, 120, true, "bouche"], ["dijon", 1955, "Dijon", 0.7, 2, 120, false, "h2recons"]]:
		pa.aller_an(q[1])
		jeu.cadre.fermer()
		var t: Dictionary = jeu.li.villes[_iv(q[2])]
		pa.g.argent = 9.0e7
		u.prendre("station")
		u.gare = {"n": q[4], "lq": q[5], "sous": q[6], "mod": q[7]}
		u.gare_p = Vector3(t.x + t.Rs * q[3] * 0.8, 0, t.z - t.Rs * q[3] * 0.6)
		var t0 := Time.get_ticks_msec()
		u.gare_essai()
		var pl: Dictionary = u.plan
		print("GARES8 ", q[0], " ok ", pl.get("ok", false), " ", pl.get("pourquoi", ""), " maisons ", pl.get("maisons", []).size(), " rues ", pl.get("rues", []).size(), " terre ", snappedf(pl.get("terre", 0.0), 0.1), " prix ", pl.get("prix", 0), " modele ", ga.modele(pl.g) if pl.has("g") else "", " en ", Time.get_ticks_msec() - t0, " ms")
		if not pl.has("g"): continue
		if q[0] in ["nice", "metro"]:
			await vue("ui-g8-%s-plan" % q[0], pl.g.x, pl.g.z, 260.0, 0.3)
			if q[0] == "nice":
				jeu.panneaux.choisir_gare()
				for i in 6: await get_tree().process_frame
				await photo("ui-g8-choix")
				jeu.panneaux._gare_choisie()
		u.gare_batir()
		var g: Dictionary = pa.g.gares[-1]
		for tr in range(jeu.li.tra.L.size() - 1, -1, -1): jeu.li.tra._finir(jeu.li.tra.L[tr])
		u.lacher(); jeu.cadre.fermer()
		var d: Vector2 = R.axe(g); var D := Vector3(d.x, 0, d.y); var S := Vector3(-d.y, 0, d.x); var O := Vector3(g.x, g.y, g.z)
		var ys: float = ga.sol_y(g)
		await _cadrer("g8-%s-haut" % q[0], O + S * 125.0 + D * 70.0 + Vector3(0, 115.0 + ys - g.y, 0), O + S * 8.0 + Vector3(0, ys - g.y, 0), 90)
		await _cadrer("g8-%s-face" % q[0], O + S * (ga.fin_cour(g) + 14.0) + D * 16.0 + Vector3(0, 7.0 + ys - g.y, 0), O + S * ga.bz(g) + Vector3(0, 5.0 + ys - g.y, 0), 40)
		var qv: float = R.quais[int(g.n)].q[0]
		await _cadrer("g8-%s-quai" % q[0], O + S * (qv + 0.6) - D * (R.lo(g) * 0.5 - (13.0 if q[0] == "paris" else 16.0)) + Vector3(0, 2.6, 0), O + S * (qv + 5.0) + D * 20.0 + Vector3(0, 2.4, 0), 40)
		if q[0] in ["nice", "paris"]:
			for z in [[ga.plus_de_voies(g), int(R.lo(g))], [int(g.n), ga.plus_long(g)]]:
				if z[0] == 0 or z[1] == 0: continue
				var es: Dictionary = ga.essai(g, z[0], z[1])
				print("GARES8 agrandir ", z, " ok ", es.ok, " ", es.pourquoi, " prix ", es.get("prix", 0))
				if es.ok: ga.agrandir(g, es)
			for tr in range(jeu.li.tra.L.size() - 1, -1, -1): jeu.li.tra._finir(jeu.li.tra.L[tr])
			O = Vector3(g.x, g.y, g.z)
			await _cadrer("g8-%s-grand" % q[0], O + S * 150.0 + D * 90.0 + Vector3(0, 140.0, 0), O + S * 4.0, 90)
			jeu.panneaux.ouvrir_arret(g) if jeu.panneaux.has_method("ouvrir_arret") else null
	# une ligne qui sort d'une gare souterraine, et Nice - Lyon en liaison express
	pa.aller_an(2000)
	var t1 := Time.get_ticks_msec()
	var p: Dictionary = R.plan_express(_iv("Nice"), _iv("Lyon"), true)
	print("GARES8 express Nice Lyon ok ", p.get("ok", false), " ", p.get("pourquoi", ""), " prix ", p.get("prix", 0), " en ", Time.get_ticks_msec() - t1, " ms")
	var ss := {}
	for g in pa.g.gares: if g.get("sous", false) and jeu.li.villes[jeu.li.ville_en(g.x, g.z, 1e9)].nom == "Nice": ss = g
	if ss.size():
		var ca: Dictionary = jeu.li.villes[_iv("Cannes")]
		var C: Array = R.chercher_gares(ca, jeu.li.villes[_iv("Nice")], 2)
		if C.size():
			R.poser_gare(C[0])
			var v: Dictionary = R.tracer(ss, pa.g.gares[-1], 1)
			print("GARES8 voie sous terre ok ", v.ok, " ", v.get("pourquoi", ""), " tunnel ", v.get("tunnel", 0), " rayon ", v.get("rayon", 0))
			if v.ok:
				R.poser_voie(v, ss, pa.g.gares[-1])
				var d: Vector2 = R.axe(ss); var D := Vector3(d.x, 0, d.y); var O := Vector3(ss.x, ss.y, ss.z)
				await _cadrer("g8-sous-voie", O - D * 40.0 + Vector3(0, 3.0, 0), O + D * 60.0 + Vector3(0, 1.0, 0), 40)

func _rails8() -> void:
	await jeu.continuer(4)
	var pa: Node = jeu.partie
	var R: Node = jeu.li.rail
	while not R.pret or not jeu.li.re.pret: await get_tree().process_frame
	pa.vitesse = 0
	pa.g.meteo = "clair"
	jeu.temps.heure = 0.42
	pa.aller_an(1935)
	var fait := []
	for q in [["Nice", "Cannes"], ["Nice", "Menton"], ["Nice", "Grasse"], ["Cannes", "Grasse"], ["Dijon", "Beaune"], ["Dijon", "Besançon"], ["Lyon", "Vienne"], ["Lyon", "Villefranche-sur-Saône"], ["Orléans", "Chartres"], ["Orléans", "Blois"]]:
		if _iv(q[0]) < 0 or _iv(q[1]) < 0: print("RAILS8 inconnu ", q); continue
		var t0 := Time.get_ticks_msec()
		var p: Dictionary = R.plan_express(_iv(q[0]), _iv(q[1]), false)
		if not p.get("ok", false) or not (p.has("voie") or p.has("voies")): print("RAILS8 ", q, " refuse : ", p.get("pourquoi", "")); continue
		R.construire_express(p)
		await get_tree().process_frame
		var V: Dictionary = pa.g.voies[-1]
		fait.append(q)
		print("RAILS8 ", q, " entrees ", V.get("ea", -1), " ", V.get("eb", -1), " croise ", p.get("voie", {}).get("croise", {}), " en ", Time.get_ticks_msec() - t0, " ms")
	# une ligne express reprend les voies deja posees et ne construit que le bout manquant
	for q in [["Menton", "Cannes"], ["Menton", "Grasse"], ["Beaune", "Besançon"], ["Dijon", "Auxerre"], ["Cannes", "Fréjus"], ["Menton", "Fréjus"], ["Nice", "Fréjus"]]:
		if _iv(q[0]) < 0 or _iv(q[1]) < 0: continue
		var nv: int = pa.g.voies.size(); var t0 := Time.get_ticks_msec()
		var p: Dictionary = R.plan_express(_iv(q[0]), _iv(q[1]), false)
		var neuf := 0.0; var vieux := 0.0
		for z in p.get("voies", []): neuf += z[0].long
		if p.has("voie"): neuf += p.voie.long
		for v in p.get("vieux", []): vieux += float(v.long)
		print("REPRISE8 ", q, " ok ", p.get("ok", false), " ", p.get("pourquoi", ""), " neuf ", roundi(neuf), " m, repris ", roundi(vieux), " m, voies en plus ", p.get("voies", []).size() + int(p.has("voie")), " en ", Time.get_ticks_msec() - t0, " ms")
		if p.get("ok", false) and q[0] == "Menton":
			var l: Dictionary = R.construire_express(p)
			var tr: Dictionary = jeu.li.vehicules_de(l.id)[0]
			print("REPRISE8 construite, voies ", nv, " puis ", pa.g.voies.size(), " trajet ", R.itineraire(l.arrets[0], l.arrets[-1]).size(), " troncons, train ", tr.cons)
	for id in ["tgv", "tgva", "tgvdx", "tgv2n2", "agc", "regiolis", "bb22200"]: print("MOTRICES8 ", id, " ", R.refermer([id, "vdd" if id.begins_with("tgv") else "v3", "vdd" if id.begins_with("tgv") else "v3"]))
	for i in 3: await get_tree().process_frame
	# un trace que l'on fait passer ailleurs, d'un doigt
	var Z: Array = pa.g.gares.filter(func(q): return not q.get("sous", false))
	for i in range(1, Z.size()):
		var d := Vector2(Z[0].x - Z[i].x, Z[0].z - Z[i].z).length()
		if d < 900.0 or d > 9000.0 or R.voie_entre(Z[0].id, Z[i].id).size(): continue
		pa.g.argent = 9.0e7
		jeu.outils.prendre("rail")
		jeu.outils.choix = [Z[0].id, Z[i].id]
		jeu.outils.retracer(); await jeu.outils.calcule
		jeu.voir((Z[0].x + Z[i].x) * 0.5, (Z[0].z + Z[i].z) * 0.5, d * 1.1)
		for k in 40: await get_tree().process_frame
		if not jeu.outils.plan.ok:
			print("TRACE refuse ", Z[i].nom, " ", jeu.outils.plan.pourquoi)
			jeu.outils.lacher(); jeu.cadre.fermer()
			if i < Z.size() - 1: continue
			break
		print("TRACE direct ok ", jeu.outils.plan.ok, " ", jeu.outils.plan.pourquoi, " ", jeu.outils.plan.get("prix", 0))
		await photo("ui-v8-trace1")
		var u := Vector2(Z[i].x - Z[0].x, Z[i].z - Z[0].z)
		jeu.outils.passe = [Vector2(Z[0].x, Z[0].z) + u * 0.5 + Vector2(-u.y, u.x) * 0.22]
		jeu.outils.retracer(); await jeu.outils.calcule
		for k in 6: await get_tree().process_frame
		print("TRACE par un point ok ", jeu.outils.plan.ok, " ", jeu.outils.plan.pourquoi, " ", jeu.outils.plan.get("prix", 0))
		await photo("ui-v8-trace2")
		jeu.outils.lacher(); jeu.cadre.fermer()
		break
	# l'onglet des horaires
	if pa.g.lignes.size():
		jeu.panneaux.ligne = pa.g.lignes[0]; jeu.panneaux.vue_l = "h"
		jeu.panneaux.ouvrir("fiche_ligne")
		for i in 6: await get_tree().process_frame
		await photo("ui-v8-horaires")
		pa.g.lignes[0].cad = 2; pa.g.lignes[0].nuit = true
		jeu.panneaux.fiche_ligne()
		for i in 6: await get_tree().process_frame
		await photo("ui-v8-horaires2")
		pa.g.lignes[0].erase("cad"); pa.g.lignes[0].erase("nuit")
		jeu.panneaux.vue_l = "b"; jeu.cadre.fermer()
	# deux voies ne se recouvrent jamais : meme sens, moins de trois metres, meme hauteur
	var mal := 0; var ou := Vector3.ZERO
	var pts: Array = pa.g.voies.map(func(v): return R.points(v))
	for i in pts.size(): for j in range(i + 1, pts.size()):
		var g := {}
		for q in pts[j]:
			var c := Vector2i(int(q.x / 12.0), int(q.z / 12.0))
			if not g.has(c): g[c] = []
			g[c].append(q)
		for k in pts[i].size() - 1:
			var a: Vector3 = pts[i][k]
			for u in [-1, 0, 1]: for w in [-1, 0, 1]:
				for b in g.get(Vector2i(int(a.x / 12.0) + u, int(a.z / 12.0) + w), []):
					if Vector2(a.x - b.x, a.z - b.z).length() < 3.0 and absf(a.y - b.y) < 4.0: mal += 1; ou = a
	var sous := 0
	for v in pa.g.voies:
		var M: Array = R.maisons_sous(R.points(v))[0]
		sous += M.size()
		for m in M: print("RAILS8 debout voie ", v.id, " type ", v.type, " maison ", m)
	print("RAILS8 maisons encore debout sur les voies ", sous, ", effacees ", jeu.monde.parties.size())
	print("RAILS8 recouvrements ", mal, " vers ", ou.round())
	if mal > 6: print("ECHEC voies empilees ", mal)
	var X: Node = jeu.li.passages
	for i in 5: await get_tree().process_frame
	var hh := []
	for g in X.P: for r in g.v:
		var v: Dictionary = pa.g.voies.filter(func(z): return int(z.id) == r[0])[0]
		hh.append(snappedf(R.point_a({"p": R.points(v), "cum": _cumul(R.points(v))}, r[1]).y - g.p.y, 0.01))
	print("RAILS8 passages ", X.P.size(), " ecarts de hauteur ", hh)
	# cette partie, avec ses gares, ses voies et ses trains, sert ensuite a prouver qu'elle suit sur la carte agrandie
	var fj := FileAccess.open("/tmp/photos/partie_v8.json", FileAccess.WRITE); fj.store_string(JSON.stringify(pa.g)); fj.close()
	# les entrees de la gare de Nice
	for g in pa.g.gares.slice(0, 2):
		var d: Vector2 = R.axe(g)
		for c in [1, -1]:
			if R.entrees_prises(g, c).is_empty(): continue
			var b: Vector3 = R.bout(g, c, 110.0)
			await _cadrer("v8-gare-%d-%d" % [int(g.id), c], b + Vector3(d.x * c * 70.0, 34.0, d.y * c * 70.0), b)
	# les passages : ouvert en 1935, puis ferme en 1935, 1950 et 1980
	var S: Array = X.P.duplicate()
	S.sort_custom(func(a, b): return a.l > b.l)
	var no := 0
	for g in S.slice(0, 3):
		no += 1
		for y in [1935, 1980]:
			pa.aller_an(y)
			for f in ([false, true] if y == 1935 else [true]):
				g.bras = 0.0 if f else 1.0
				X.force = f
				var o: Vector3 = g.p + g.u * 24.0 + Vector3(-g.u.z, 0, g.u.x) * 5.0 + Vector3(0, 5.0, 0)
				await _cadrer("v8-pn%d-%d-%s" % [no, y, "ferme" if f else "ouvert"], o, g.p + Vector3(0, 0.8, 0))
			if y == 1935: await _cadrer("v8-pn%d-haut" % no, g.p + g.u * 26.0 + g.t * 22.0 + Vector3(0, 26, 0), g.p)
	X.force = null

static func _cumul(p: PackedVector3Array) -> PackedFloat32Array:
	var c := PackedFloat32Array([0.0])
	for i in range(1, p.size()): c.append(c[i - 1] + p[i].distance_to(p[i - 1]))
	return c

## V8 : les autos passent sur les ponts
func _ponts8() -> void:
	var T: Node = jeu.trafic
	for q in [["paris", Vector3(13782, 4.1, 4960), Vector3(13771, 1, 5005)], ["nice", Vector3(23850, 8.2, 18986), Vector3(24006, 9, 18966)], ["ligne", Vector3(21004, 3.8, 8616), Vector3(20888, 1, 8639)], ["mont", Vector3(24324, 49.5, 15954), Vector3(24336, 29, 15786)]]:
		var c: Vector3 = q[1]; var d: Vector3 = q[2] - q[1]; d.y = 0; d = d.normalized()
		jeu.voir(c.x, c.z, 150.0)
		jeu.set_process(false)
		jeu.barre.visible = false
		var vus := {}; var ecart := 0.0; var n := 0
		var o := c - d * 60.0 + Vector3(-d.z, 0, d.x) * 22.0 + Vector3(0, 16, 0)
		jeu.cam.position = o; jeu.cam.look_at(c); jeu.cam.near = 0.1
		var photo_ := false
		for k in 900:
			if k % 4 == 0: jeu.monde.suivre(o)
			T.suivre(c, 120.0, 1.0 / 20.0)
			var ici := 0
			for i in T.v.size():
				var a: Dictionary = T.v[i]
				if a.t < 0: continue
				if Vector2(a.p.x - c.x, a.p.z - c.z).length() < 22.0:
					ici += 1
					vus[i] = true
			if ici >= 2 and k > 200 and not photo_:
				photo_ = true
				jeu.cadre.fermer()
				for z in 3: await get_tree().process_frame
				await photo("v8-pont-%s" % q[0])
			if k % 12 == 0: await get_tree().process_frame
		if not photo_: await photo("v8-pont-%s-vide" % q[0])
		print("PONTS8 ", q[0], " autos passees au milieu : ", vus.size())
		jeu.barre.visible = true
		jeu.set_process(true)
		await get_tree().process_frame

## V8 : chaque famille de ponts et chaque entree de tunnel, au meme endroit
func _ouvrages8() -> void:
	var pa: Node = jeu.partie
	var R: Node = jeu.li.rail
	for q in [["Grenoble", "Chambéry"], ["Briançon", "Gap"], ["Digne-les-Bains", "Sisteron"]]:
		if _iv(q[0]) < 0 or _iv(q[1]) < 0: continue
		var p: Dictionary = R.plan_express(_iv(q[0]), _iv(q[1]), false)
		if p.get("ok", false) and p.has("voie"): R.construire_express(p)
	var B := []; var U := []
	for v in pa.g.voies:
		var p: PackedVector3Array = R.points(v)
		var et: PackedByteArray = R._etats(p)
		var T: Array = R._travees(v, p, et)
		var vu := {}
		for i in T.size():
			if T[i] == null: continue
			var d: Dictionary = T[i][0]
			if not vu.has(d): vu[d] = i; B.append([minf(d.l, 260.0) * minf(d.h, 22.0), v, i, d])
		for i in range(3, p.size() - 4): if et[i] != 2 and et[i + 1] == 2: U.append([v, i])
	B.sort_custom(func(a, b): return a[0] > b[0])
	print("OUVRAGES ponts ", B.size(), " tunnels ", U.size(), " styles ", B.map(func(b): return "%s%d" % [b[3].s, b[3]["var"]]))
	if B.size():
		var b: Array = B[0]
		var p: PackedVector3Array = R.points(b[1])
		var k: int = b[2]; var l := 0.0
		while k < p.size() - 2 and l < minf(b[3].l * 0.5, 90.0): l += p[k].distance_to(p[k + 1]); k += 1
		var c: Vector3 = p[k]; var d: Vector3 = (p[k + 1] - p[k - 1]).normalized()
		var co := Vector3(-d.z, 0, d.x)
		for s in ["pierre", "metal", "arc", "poutre", "haubans"]:
			for va in 3:
				R.ouv.force = [s, va]
				R._dessiner_voie(b[1])
				await _cadrer("v8-ouv-%s-%d" % [s, va], c + co * 62.0 + d * 38.0 + Vector3(0, 9.0, 0), c + Vector3(0, -4.0, 0), 16)
	for q in U.slice(0, 1):
		var p: PackedVector3Array = R.points(q[0]); var i: int = q[1]
		var et: PackedByteArray = R._etats(p)
		var o: Vector3 = R._seuil(p[i], p[i + 1], false)
		var av := (p[i + 1] - p[i]).normalized()
		for va in 5:
			R.ouv.force = ["pierre", va]
			R._dessiner_voie(q[0])
			await _cadrer("v8-tun-%d" % va, o - av * 30.0 + Vector3(0, 6.0, 0), o + Vector3(0, 4.0, 0), 16)
	R.ouv.force = []
	# une deuxieme voie, sur huit cents metres
	for v in pa.g.voies.slice(0, 3):
		var p: Dictionary = R.plan_doubler(v, 200.0, 1000.0)
		print("DOUBLE ", v.id, " ", p.get("ok", false), " ", p.get("pourquoi", ""), " ", p.get("prix", 0), " maisons ", p.get("maisons", []).size())
		if not p.get("ok", false): continue
		R.doubler(v, p)
		var c: Vector3 = R.points(v)[mini(60, R.points(v).size() - 3)]; var e: Vector3 = R.points(v)[mini(64, R.points(v).size() - 2)]
		var d := (e - c).normalized()
		await _cadrer("v8-double-%d" % int(v.id), c - d * 40.0 + Vector3(0, 16, 0), c + d * 20.0, 30)
	# des trains sur ces voies : jamais deux au meme endroit
	var l0: Dictionary = pa.g.lignes[0]
	while R.place_pour(l0) and jeu.li.vehicules_de(l0.id).size() < 6:
		var t0: Array = jeu.li.vehicules_de(l0.id)
		if t0.is_empty(): break
		R.acheter(l0, t0[0].cons.duplicate())
	print("TRAINS8 places ", R.places(l0))
	var pres := 0; var arr := 0; var pire := 1e9
	for k in 9000:
		for v in pa.g.vehicules: if v.has("cons"): R.avancer(v, 0.25)
		if k % 8: continue
		var Q := []
		for v in pa.g.vehicules:
			if not v.has("cons") or jeu.li.vif[v.id].get("etat", "") == "depot": continue
			var w: Dictionary = jeu.li.vif[v.id]
			for f in range(0, int(w.inf.long), 12): Q.append([v.id, R.point_a(w, w.F - f)])
		for i in Q.size(): for j in range(i + 1, Q.size()):
			if Q[i][0] == Q[j][0]: continue
			var d: float = Q[i][1].distance_to(Q[j][1])
			pire = minf(pire, d)
			if d < 3.2:
				pres += 1
				if pres < 6:
					for z in [Q[i][0], Q[j][0]]:
						var w: Dictionary = jeu.li.vif[z]
						print("  TOUCHE ", z, " etat ", w.etat, " F ", roundi(w.F), " long ", roundi(w.inf.long), " fin ", roundi(w.get("fin", 0.0)), " sec ", w.get("sec", []).map(func(s): return [s[0], s[1], roundi(s[2]), roundi(s[3])]), " pris ", w.get("isec", 0), " voies ", w.voies.map(func(s): return s[0]), " quai ", pa.g.vehicules.filter(func(v): return v.id == z)[0].get("quai", -1))
	for v in pa.g.vehicules: if v.has("cons"): arr += int(v.get("km", 0.0) * 10.0)
	print("TRAINS8 touches ", pres, " plus pres ", snappedf(pire, 0.1), " m, chemin fait ", arr / 10.0, " km, etats ", pa.g.vehicules.filter(func(v): return v.has("cons")).map(func(v): return jeu.li.vif[v.id].etat + " " + jeu.li.vif[v.id].get("msg", "")))
	if pres > 0: print("ECHEC deux trains au meme endroit ", pres)
## l'auto avance-t-elle d'autant a chaque image ? la route est calculee 60 fois par seconde, l'ecran en montre 83
func _fluide() -> void:
	jeu.cible = jeu.NICE
	await jeu.conduire()
	var a: Node = jeu.auto
	jeu.ui.set_process(false)
	for etape in [["tout droit", 0.0], ["virage", 0.35], ["virage serre", -1.0]]:
		a.gaz = 1.0; a.volant = 0.0
		for i in 160: await get_tree().process_frame
		a.volant = etape[1]
		for i in 25: await get_tree().process_frame
		var A := []; var B := []; var C := []; var roule := 0.0; var lat := 0.0
		var p0: Vector3 = a.global_position; var q0: Vector3 = a.vu.origin; var c0: Vector3 = jeu.cam.position
		for i in 60:
			await get_tree().process_frame
			A.append(p0.distance_to(a.global_position)); B.append(q0.distance_to(a.vu.origin)); C.append((jeu.cam.position - a.vu.origin).length())
			p0 = a.global_position; q0 = a.vu.origin
			roule = maxf(roule, absf(a.pen.x)); lat = maxf(lat, absf(a.acc.x))
		var e := func(L: Array) -> float:
			var s := 0.0
			for i in range(1, L.size()): s += absf(L[i] - L[i - 1])
			return s / (L.size() - 1) * 1000.0
		print("FLUIDE ", etape[0], " a ", roundi(a.vitesse() * 3.6), " km/h : tremblement avant ", snappedf(e.call(A), 0.1), " mm, maintenant ", snappedf(e.call(B), 0.1), " mm, camera ", snappedf(e.call(C), 0.1), " mm, roulis ", snappedf(rad_to_deg(roule), 0.1), " degres, cote ", snappedf(lat, 0.1), " m/s2, redresse ", a.redresse)
		a.volant = 0.0; a.gaz = 0.0; a.frein = 1.0
		for i in 160: await get_tree().process_frame
		a.frein = 0.0
		jeu.trafic.degager(a.global_position)
	jeu.carte()
