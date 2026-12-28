extends Node
## Ce que fait le doigt sur la carte : poser un arret, choisir une ligne, relier deux villes, ouvrir une fiche.
const P := preload("res://pieces.gd")
var jeu: Node3D
var li: Node3D
var pa: Node
var outil := ""
var choix := []            # arrets choisis pour une nouvelle ligne
var modifie := {}          # ligne dont on change les arrets
var ex_a := -1
var ex_g := {}              # la gare de depart touchee, s'il y en a une
var nv := 0                # voies cote a cote choisies pour l'express
var ex_i := {}
var plan := {}
var suivi := -1
var mode := "bus"
var calcul := false         # un trace se calcule
var gare_n := 2
var gare_s := 2
var gare := {"n": 2, "lq": 120, "sous": false, "mod": "", "cul": false}   # la gare que l'on va poser
var gare_p := Vector3.INF
var gare_t := 0            # quarts de tour donnes par le joueur
var gare_c := 1            # quel cote de la rue
## --- tirer le trait d'une ligne : une poignee au milieu de chaque troncon ; on la glisse sur une rue, l'arret s'ajoute la ---
var tire := {}             # {l, i (apres quel arret), e (doigt), p (rue touchee), a (arret voisin)}
var poi := []
var poi_cle := ""
func poignees() -> Array:
	var l: Dictionary = jeu.panneaux.ligne if jeu.panneaux.actuel == "fiche_ligne" else {}
	if outil != "" or l.is_empty() or l.get("mode", "route") != "route" or not l in pa.g.lignes or jeu.dist > 3800.0: return []
	var cle := "%d %d %s" % [int(l.id), li.ver, l.arrets]
	if cle == poi_cle: return poi
	poi_cle = cle; poi = []
	var n: int = l.arrets.size()
	for i in (n if l.boucle else n - 1):
		var a: Dictionary = li.arret(l.arrets[i]); var b: Dictionary = li.arret(l.arrets[(i + 1) % n])
		if a.is_empty() or b.is_empty(): continue
		var c: PackedVector3Array = li.chemin(a, b)
		if c.size() < 2: continue
		var t := 0.0
		for k in c.size() - 1: t += c[k].distance_to(c[k + 1])
		if t < 120.0: continue
		var s := 0.0
		for k in c.size() - 1:
			var d := c[k].distance_to(c[k + 1])
			if s + d >= t * 0.5: poi.append({"i": i, "p": c[k].lerp(c[k + 1], (t * 0.5 - s) / maxf(0.01, d))}); break
			s += d
	return poi
func saisir(e: Vector2) -> bool:
	for q in poignees():
		if jeu.cam.is_position_behind(q.p) or jeu.cam.unproject_position(q.p).distance_to(e) > 24.0: continue
		tire = {"l": jeu.panneaux.ligne, "i": q.i, "e": e, "p": q.p, "a": {}, "ok": false}
		if pa.reglage("vibre", true): Input.vibrate_handheld(12)
		return true
	return false
func tirer(e: Vector2) -> void:
	tire.e = e; tire.ok = false; tire.a = {}
	var p := _sol(e)
	if p == Vector3.INF: return
	for a in pa.g.arrets:
		if not a.has("m") and not a.id in tire.l.arrets and Vector2(a.x - p.x, a.z - p.z).length() < maxf(34.0, jeu.dist * 0.05): tire.a = a; tire.p = Vector3(a.x, a.y, a.z); tire.ok = true; return
	var q: Dictionary = li.re.accrocher(p.x, p.z, maxf(24.0, jeu.dist * 0.05))
	if q.size(): tire.p = q.p; tire.q = q; tire.ok = true
	else: tire.p = p
func poser_tire() -> void:
	var t := tire; tire = {}
	if not t.ok: jeu.dire("Lâche la poignée sur une rue", "mal"); return
	var m: Dictionary = pa.photo_avant()
	var a: Dictionary = t.a
	if a.is_empty():
		for b in pa.g.arrets: if Vector2(b.x - t.p.x, b.z - t.p.z).length() < 40.0: jeu.dire("Il y a déjà un arrêt ici", "mal"); return
		if pa.g.argent < li.PRIX_ARRET: jeu.dire("Pas assez d’argent", "mal"); return
		a = li.poser_arret(t.q)
	var l: Dictionary = t.l; var L: Array = l.arrets.duplicate()
	L.insert(int(t.i) + 1, a.id)
	var n := L.size()
	if li.chemin(li.arret(L[t.i]), a).size() < 2 or li.chemin(a, li.arret(L[(int(t.i) + 2) % n])).size() < 2:
		jeu.dire("Aucune route jusque-là", "mal")
		if t.a.is_empty(): li.supprimer_arret(a)
		return
	l.arrets = L; a.servi = true
	for v in li.vehicules_de(l.id): li._oter_vif(v.id)
	li._tracer(l); li.ver += 1
	pa.garder_memo(m)
	jeu.dire("%s ajouté à la ligne" % a.nom, "bon")
	jeu.panneaux.rafraichir()

func gare_essai() -> void:
	li.rail.essayer_sans([]); plan_vu = {}
	if gare_p == Vector3.INF: plan = {}; li.rail.apercu({}); jeu.panneaux.rafraichir(); return
	var o := gare.duplicate(); o.tour = gare_t
	if gare_c < 0: o.cote = -1
	plan = li.rail.ga.plan(gare_p.x, gare_p.z, o)
	li.rail.apercu(plan.get("g", {}), plan.get("ok", false))
	jeu.barre.dire("Touche ailleurs pour la déplacer." if plan.has("g") else "")
	jeu.panneaux.rafraichir()
func gare_batir() -> void:
	if not plan.get("ok", false): return
	var m: Dictionary = pa.photo_avant()
	li.rail.apercu({})
	var g: Dictionary = li.rail.poser_gare(plan.g)
	jeu.dire(g.nom, "bon")
	plan = {}; gare_p = Vector3.INF; gare_t = 0; gare_c = 1
	pa.garder_memo(m)
	jeu.barre.dire("Touche une rue pour poser une gare.")
	jeu.panneaux.rafraichir()
var depot_k := "bus"
var route_a := {}

func prendre(k: String) -> void:
	outil = k
	gare_p = Vector3.INF; gare_t = 0; gare_c = 1; passe = []; cote = [0, 0]
	if li.rail and li.rail.pret: li.rail.apercu({})
	choix = []
	modifie = {}
	ex_a = -1; ex_g = {}
	ex_i = {}
	plan = {}
	route_a = {}
	match k:
		"stop": jeu.barre.dire("Touche une rue pour poser un arrêt.")
		"link" when mode == "fret": jeu.barre.dire("Fret express : touche une <b>industrie</b> qui produit (mine, forêt, ferme…).")
		"link": jeu.barre.dire("Ligne à grande vitesse : touche la <b>ville</b> ou la <b>gare</b> de départ." if mode == "tgv" else "Express en train : touche la <b>ville</b> ou la <b>gare</b> de départ." if mode == "rail" else "Liaison express en bus : touche une <b>ville</b>.")
		"station": jeu.barre.dire("Touche une rue pour poser une gare.")
		"metro": jeu.barre.dire("Touche une rue de Paris pour poser une station de métro.")
		"road": jeu.barre.dire("Touche le <b>départ</b> de la route.")
		"depot": jeu.barre.dire("Touche une ville, près d’une rue, pour poser un dépôt.")
		"port": li.vouloir_eau(); jeu.barre.dire("Touche une rive pour poser un port.")
		"rail": jeu.barre.dire("Touche la flèche du côté de <b>départ</b>.")
		"ligne": jeu.barre.dire("Touche les rues ou les arrêts, dans l’ordre.")
		"demolish": jeu.barre.dire("Touche l’arrêt ou le dépôt que tu veux enlever.")
		_: jeu.barre.dire("")
	if k != "": jeu.panneaux.ouvrir("outil")

func lacher() -> void:
	outil = ""
	gare_p = Vector3.INF
	if li.rail and li.rail.pret: li.rail.apercu({})
	choix = []
	modifie = {}
	plan = {}
	ex_a = -1; ex_g = {}
	jeu.barre.dire("")

func _sol(e: Vector2) -> Vector3:
	# point du sol sous le doigt : on descend le rayon jusqu'a la hauteur de la rue
	var o: Vector3 = jeu.cam.project_ray_origin(e)
	var d: Vector3 = jeu.cam.project_ray_normal(e)
	var y: float = jeu.cible.y
	var p := o
	for i in 4:
		if d.y > -0.01: return Vector3.INF
		p = o + d * ((y - o.y) / d.y)
		var q: Dictionary = li.re.accrocher(p.x, p.z, 80.0) if li.re.pret else {}
		if q.is_empty(): break
		if absf(q.p.y - y) < 0.5: break
		y = q.p.y
	return p

## --- les deux bouts de chaque gare : on part d'un cote, on arrive de l'autre ---
var cote := [0, 0]         # le cote choisi au depart et a l'arrivee ; 0 : le jeu prend le plus logique
func bouts_gare() -> Array:
	var o := []
	if outil != "rail" or li == null or li.rail == null or not li.rail.pret: return o
	var R: Node3D = li.rail; var ecran := Rect2(Vector2.ZERO, jeu.cam.get_viewport().get_visible_rect().size).grow(40.0)
	for g in pa.g.gares:
		var i := choix.find(g.id)
		if jeu.dist > 9000.0 and i < 0: continue
		var p := Vector3(g.x, (R.ga.sol_y(g) if g.get("sous", false) else float(g.y)) + 1.5, g.z)
		if jeu.cam.is_position_behind(p): continue
		var O: Vector2 = jeu.cam.unproject_position(p)
		if not ecran.has_point(O): continue
		for c: int in [-1, 1]:
			if c > 0 and g.get("cul", false): continue
			var b: Vector3 = R.bout(g, c, R.lo(g) / 2.0 + 16.0); b.y = p.y
			if jeu.cam.is_position_behind(b): continue
			var e: Vector2 = jeu.cam.unproject_position(b); var d := e - O
			var dir := d.normalized() if d.length() > 1.0 else Vector2(c, 0)
			if d.length() < 33.0: e = O + dir * 33.0
			var pris := i >= 0 and int(cote[i]) == c
			if i >= 0 and plan.has("voie"): pris = int(plan.voie.ca if i == 0 else plan.voie.cb) == c
			o.append({"g": g, "c": c, "e": e, "dir": dir, "plein": R.pleine(g, c) and not pris, "pris": pris, "i": i})
	return o
func _bout_sous(e: Vector2) -> Dictionary:
	var b := {}; var bd := 24.0
	for q in bouts_gare():
		var d: float = q.e.distance_to(e)
		if d < bd: bd = d; b = q
	return b
func changer_cote(i: int, c: int) -> void:
	cote[i] = c
	if choix.size() == 2: retracer()
	else: jeu.panneaux.rafraichir()
func _prendre_gare(g: Dictionary, c: int) -> void:
	passe = []
	if choix.size() == 2: choix = []
	if choix.is_empty():
		choix = [g.id]; cote = [c, 0]; plan = {}
		jeu.barre.dire("Touche la flèche du côté d’<b>arrivée</b>.")
	elif g.id != choix[0]:
		if li.rail.voie_entre(choix[0], g.id).size(): jeu.dire("Ces gares sont déjà reliées", "mal"); return
		choix = [choix[0], g.id]; cote[1] = c
		retracer(); return
	jeu.panneaux.rafraichir()

func _arret_sous(e: Vector2) -> Dictionary:
	var b := {}
	var bd := 34.0
	for a in li.tous():
		var p := Vector3(a.x, (jeu.li.rail.ga.sol_y(a) if a.get("sous", false) else float(a.y)) + 1.5, a.z)
		if jeu.cam.is_position_behind(p): continue
		var d: float = jeu.cam.unproject_position(p).distance_to(e) - (14.0 if a.has("gare") else 0.0)
		if d < bd: bd = d; b = a
	return b

func _vehicule_sous(e: Vector2) -> Dictionary:
	var b := {}
	var bd := 30.0
	for v in pa.g.vehicules:
		var q: Array = li.position_de(v)
		if q.is_empty() or jeu.cam.is_position_behind(q[0]): continue
		var d: float = jeu.cam.unproject_position(q[0]).distance_to(e)
		if d < bd: bd = d; b = v
	return b

## vrai si le toucher a servi
func toucher(e: Vector2) -> bool:
	if not outil in ["stop", "station", "depot", "metro", "port", "demolish"]: return _toucher(e)
	var m: Dictionary = pa.photo_avant()
	var r := _toucher(e)
	pa.garder_memo(m)
	return r
func _toucher(e: Vector2) -> bool:
	if not li.re.pret or not li.rail.pret: return false
	if calcul: return true
	match outil:
		"stop":
			var p := _sol(e)
			if p == Vector3.INF: return true
			var q: Dictionary = li.re.accrocher(p.x, p.z, maxf(24.0, jeu.dist * 0.05))
			if q.is_empty(): jeu.dire("Touche une rue", "mal"); return true
			for a in pa.g.arrets:
				if Vector2(a.x - q.p.x, a.z - q.p.z).length() < 40.0: jeu.dire("Il y a déjà un arrêt ici", "mal"); return true
			if pa.g.argent < li.PRIX_ARRET: jeu.dire("Pas assez d’argent", "mal"); return true
			var a: Dictionary = li.poser_arret(q)
			jeu.dire(a.nom, "bon")
			jeu.panneaux.rafraichir()
			return true
		"station":
			var p := _sol(e)
			if p == Vector3.INF: return true
			gare_p = p; gare_c = 1
			gare_essai()
			return true
		"road":
			var p := _sol(e)
			if p == Vector3.INF: return true
			var q: Dictionary = li.rou.bout(p.x, p.z)
			if route_a.is_empty():
				route_a = q
				jeu.barre.dire("Touche le point d’<b>arrivée</b>.")
				jeu.panneaux.rafraichir()
			elif plan.is_empty() or not plan.get("ok", false):
				var a := route_a
				_calculer(func(): return li.rou.plan(a, q))
			return true
		"depot":
			var p := _sol(e)
			if p == Vector3.INF: return true
			var g: Dictionary = li.dep.ici(p.x, p.z, depot_k)
			if g.has("non"): jeu.dire(g.non, "mal"); return true
			if li.dep.D[depot_k][1] > pa.g.argent: jeu.dire("Pas assez d’argent", "mal"); return true
			if li.dep.liste().size() >= 1 and not pa.a(4): jeu.dire("Le deuxième dépôt arrive au niveau 4", "mal"); return true
			li.dep.poser(g)
			jeu.dire("%s de %s construit : 25 %% d’entretien en moins" % [li.dep.D[depot_k][0], li.villes[g.ville].nom], "bon")
			jeu.sons.jouer("build")
			jeu.panneaux.rafraichir()
			return true
		"metro", "port":
			var p := _sol(e)
			if p == Vector3.INF or outil == "port" and not li.vouloir_eau(): return true
			var m := "eau" if outil == "port" else "metro"
			var q: Dictionary = li.place_speciale(m, p.x, p.z)
			if q.has("non"): jeu.dire(q.non, "mal"); return true
			if pa.g.argent < li.PRIX_M[m]: jeu.dire("Pas assez d’argent", "mal"); return true
			jeu.dire(li.poser_special(m, q).nom, "bon")
			jeu.panneaux.rafraichir()
			return true
		"rail":
			var bo := _bout_sous(e)
			if bo.size():
				if bo.plein: jeu.dire("Ce côté de la gare est complet", "mal"); return true
				if bo.i >= 0: changer_cote(bo.i, bo.c)
				else: _prendre_gare(bo.g, bo.c)
				return true
			var a := _arret_sous(e)
			# le trace est la : toucher la carte le fait passer par cet endroit
			if choix.size() == 2 and not a.has("gare"):
				var p := _sol(e)
				if p == Vector3.INF: return true
				var A: Dictionary = li.arret(choix[0]); var ou := Vector2(p.x, p.z)
				var pr := passe.filter(func(q): return q.distance_to(ou) < maxf(60.0, jeu.dist * 0.08))
				if pr.size(): passe.erase(pr[0])
				elif passe.size() >= 4: jeu.dire("Quatre points au plus", "mal"); return true
				else:
					passe.append(ou)
					passe.sort_custom(func(q, r): return q.distance_to(Vector2(A.x, A.z)) < r.distance_to(Vector2(A.x, A.z)))
				retracer()
				return true
			if not a.has("gare"): jeu.dire("Touche une gare", "mal"); return true
			_prendre_gare(a, 0)
			return true
		"demolish":
			var a := _arret_sous(e)
			if a.size():
				li.supprimer_arret(a)
				jeu.dire("Arrêt enlevé", "bon")
			else:
				var p := _sol(e)
				var d: Dictionary = {} if p == Vector3.INF else li.dep.en(p.x, p.z)
				if d.size():
					li.dep.enlever(d)
					jeu.dire("Dépôt démoli", "bon")
				else:
					var ro: Dictionary = {} if p == Vector3.INF else li.rou.en(p.x, p.z)
					if ro.size(): jeu.dire("Route démolie" if li.rou.enlever(ro) else "Un arrêt se trouve sur cette route : enlève-le d’abord", "bon")
					else: jeu.dire("Touche un arrêt, un dépôt ou une de tes routes", "mal")
			return true
		"ligne":
			var a := _arret_sous(e)
			if a.is_empty():
				# pas d'arret ici : il se pose sur la rue touchee, et la ligne passe par lui
				if choix.size() and _mode(li.arret(choix[0])) != "route": jeu.dire("Touche une gare ou une station déjà posée", "mal"); return true
				var p := _sol(e)
				var q: Dictionary = {} if p == Vector3.INF else li.re.accrocher(p.x, p.z, maxf(24.0, jeu.dist * 0.05))
				if q.is_empty(): jeu.dire("Touche une rue ou un arrêt", "mal"); return true
				for b in pa.g.arrets: if not b.has("m") and Vector2(b.x - q.p.x, b.z - q.p.z).length() < 40.0: a = b; break
				if a.is_empty():
					if pa.g.argent < li.PRIX_ARRET: jeu.dire("Pas assez d’argent", "mal"); return true
					a = li.poser_arret(q)
					jeu.dire(a.nom, "bon")
			if choix.size() and _mode(li.arret(choix[0])) != _mode(a): jeu.dire("Une ligne ne mélange pas bus, trains, métro et bateaux", "mal"); return true
			if a.id in choix: choix.erase(a.id)
			else: choix.append(a.id)
			jeu.panneaux.rafraichir()
			return true
		"link":
			var p := _sol(e)
			if mode == "fret":
				var i: Dictionary = li.ind.en(p.x, p.z)
				if ex_i.is_empty():
					if i.is_empty() or li.ind.produit(i) == "": jeu.dire("Touche une industrie qui produit", "mal"); return true
					ex_i = i
					jeu.barre.dire("Touche maintenant le <b>client</b> : une usine%s qui accepte %s." % [" ou une ville" if li.ind.produit(i) in li.ind.VILLE else "", li.sim.cargo[li.ind.produit(i)].n.to_lower()])
				else:
					var c: String = li.ind.produit(ex_i)
					var B := {}
					if i.size() and i.id != ex_i.id and c in li.ind.regle(i).get("acc", []): B = i
					elif c in li.ind.VILLE and li.ville_en(p.x, p.z) >= 0: B = li.villes[li.ville_en(p.x, p.z)]
					if B.is_empty(): jeu.dire("Ce lieu n’accepte pas " + li.sim.cargo[c].n.to_lower(), "mal"); return true
					var A := ex_i
					_calculer(func(): return li.rail.plan_fret(A, B))
				jeu.panneaux.rafraichir()
				return true
			var t: int = li.ville_en(p.x, p.z)
			for q in jeu.ui.noms:
				if q[0].has_point(e): t = _ville(q[1][0])
			# en train, on peut toucher une gare precise au lieu de la ville
			var ga := {}
			if mode in ["rail", "tgv"]:
				ga = _arret_sous(e)
				if not ga.has("gare"):
					ga = {}
					for o in pa.g.gares: if Vector2(o.x - p.x, o.z - p.z).length() < 90.0: ga = o
				if ga.size() and t < 0: t = maxi(0, li.ville_en(ga.x, ga.z, 1e6))
			if t < 0: jeu.dire("Touche une ville" if mode == "bus" else "Touche une ville ou une gare", "mal"); return true
			if ex_a < 0:
				ex_a = t; ex_g = ga
				if mode in ["rail", "tgv"]: jeu.barre.dire("Départ : <b>%s</b>. Touche maintenant l’arrivée, ville ou gare." % (P.court(String(ga.nom)) if ga.size() else li.villes[t].nom)); jeu.panneaux.rafraichir(); return true
				jeu.barre.dire("Touche une <b>autre ville</b> à relier, ou crée une ligne dans %s." % li.villes[t].nom)
			else: planifier(ex_a, t, ex_g, ga)
			jeu.panneaux.rafraichir()
			return true
	var im := _sol(e)
	if im != Vector3.INF and jeu.dist < 3000.0:
		var i: Dictionary = li.ind.en(im.x, im.z, 75.0)
		if i.size():
			jeu.panneaux.industrie = i
			jeu.panneaux.ouvrir("fiche_industrie")
			return true
	var de: Dictionary = li.dep.en(im.x, im.z) if im != Vector3.INF and jeu.dist < 2000.0 else {}
	if de.size():
		jeu.panneaux.depot = de
		jeu.panneaux.ouvrir("fiche_depot")
		return true
	var ca: Dictionary = li.cab.en(im.x, im.z) if im != Vector3.INF and jeu.dist < 1500.0 else {}
	if ca.size():
		jeu.panneaux.cable = ca
		jeu.panneaux.ouvrir("fiche_cable")
		return true
	var v := _vehicule_sous(e)
	if v.size():
		jeu.panneaux.vehicule = v
		jeu.panneaux.ouvrir("fiche_vehicule")
		return true
	var a := _arret_sous(e)
	if a.size():
		jeu.panneaux.arret = a
		jeu.panneaux.ouvrir("fiche_arret")
		return true
	if im != Vector3.INF and jeu.dist < 1500.0:
		var vo: Dictionary = li.rail.voie_en(im.x, im.z)
		if vo.size():
			jeu.panneaux.voie = vo
			jeu.panneaux.voie_s = li.rail.repere(vo, im.x, im.z)
			jeu.panneaux.ouvrir("fiche_voie")
			return true
	if im != Vector3.INF and jeu.dist < 900.0:
		var b := []; var bd := 42.0
		for m in li.sim.marques:
			if absf(m[1] - im.x) > 42.0 or absf(m[2] - im.z) > 42.0: continue
			var d := Vector2(m[1] - im.x, m[2] - im.z).length()
			if d < bd and jeu.panneaux.nom_lieu(m) != "" and int(m[5]) <= pa.an(): bd = d; b = m
		if b.size():
			jeu.panneaux.lieu = b
			jeu.panneaux.ouvrir("fiche_lieu")
			return true
	return false

func _mode(a: Dictionary) -> String: return "rail" if a.has("gare") else a.get("m", "route")
func _ville(n: String) -> int:
	for i in li.villes.size(): if li.villes[i].nom == n: return i
	return -1

func planifier(a: int, b: int, ga := {}, gb := {}) -> void:
	if mode in ["rail", "tgv"]:
		if a == b and ga.is_empty() and gb.is_empty(): jeu.dire("Choisis une autre ville", "mal"); return
		var vite: bool = mode == "tgv"
		_calculer(func(): return li.rail.plan_express(a, b, vite, ga, gb))
		return
	plan = li.plan_express(a, b)
	_montrer_plan(a, b)

var passe := []            # les points par ou doit passer la voie
func retracer() -> void:
	# les deux gares sont retenues avant : un refus vide le choix pendant que le calcul tourne
	if choix.size() < 2: _calcule.call_deferred({"ok": false, "pourquoi": "Choisis les deux gares", "rail": true}); return
	var a: int = choix[0]; var b: int = choix[1]
	_calculer(func(): return _voie_seule(a, b))
func _voie_seule(a: int, b: int) -> Dictionary:
	li.rail.etapes = passe.duplicate(); li.rail.cote_a = int(cote[0]); li.rail.cote_b = int(cote[1])
	var r := _voie_seule2(a, b)
	li.rail.etapes = []; li.rail.cote_a = 0; li.rail.cote_b = 0
	return r
func _voie_seule2(a: int, b: int) -> Dictionary:
	var A: Dictionary = li.arret(a); var B: Dictionary = li.arret(b)
	var v: Dictionary = li.rail.tracer(A, B, 1 if pa.an() >= 1920 else 0)
	if not v.ok: return {"ok": false, "pourquoi": v.pourquoi, "rail": true}
	var ok: bool = v.prix <= pa.g.argent
	return {"ok": ok, "pourquoi": "" if ok else "Il manque %s" % P.eur(v.prix - pa.g.argent), "rail": true, "seule": true, "voie": v, "gares": [A, B], "items": li.rail.devis(v), "prix": v.prix}

## le calcul se fait a cote : la carte reste fluide
func _calculer(f: Callable) -> void:
	calcul = true
	li.rail.essayer_sans([]); plan_vu = {}
	jeu.barre.dire("Calcul du tracé…")
	jeu.panneaux.rafraichir()
	WorkerThreadPool.add_task(func():
		var r = f.call()
		_calcule.call_deferred(r if r is Dictionary else {"ok": false, "pourquoi": "Aucun tracé trouvé"}))

## les maisons du plan en cours : effacees pendant l'essai, rendues des qu'on change d'avis
var plan_vu := {}
func _apercevoir() -> void:
	if is_same(plan, plan_vu) or calcul or li == null or li.rail == null or not li.rail.pret: return
	plan_vu = plan
	var M := []
	M.append_array(plan.get("maisons", []))
	if plan.has("voie"): M.append_array(plan.voie.get("maisons", []))
	for z in plan.get("voies", []): M.append_array(z[0].get("maisons", []))
	for g in plan.get("gares", []): if g is Dictionary and not g.has("id"): M.append_array(g.get("achats", {}).get("maisons", []))
	li.rail.essayer_sans(M.filter(func(m): return m is Dictionary and m.has("l")))

signal calcule
func _calcule(r: Dictionary) -> void:
	calcul = false
	if not outil in ["link", "rail", "road"]: return
	plan = r
	if outil != "road" and r.has("a"): _montrer_plan(r.a, r.b)
	else:
		jeu.barre.dire("Touche la carte pour faire passer la voie ailleurs." if outil == "rail" else "Vérifie le tracé puis touche <b>Construire</b>." if r.ok else "")
		# un refus garde les deux gares : on change de cote sans tout recommencer
		if not r.ok and not r.has("voie") and passe.is_empty() and outil != "rail": choix = []
		jeu.panneaux.rafraichir()
	calcule.emit()

func _montrer_plan(a: int, b: int) -> void:
	# la raison du refus est deja dans le cadre : on ne la dit pas deux fois
	jeu.barre.dire("Vérifie la liaison puis touche <b>Tout construire</b>." if plan.ok else "")
	jeu.panneaux.rafraichir()
	if plan.has("S") or plan.has("gares"):
		var A: Dictionary = li.villes[a]; var B: Dictionary = li.villes[b]
		if plan.has("lieux"): A = {"x": plan.lieux[0].x, "z": plan.lieux[0].y, "Rs": 260.0}; B = {"x": plan.lieux[1].x, "z": plan.lieux[1].y}
		jeu.voir((A.x + B.x) / 2.0, (A.z + B.z) / 2.0, clampf(Vector2(A.x - B.x, A.z - B.z).length() * 1.5, maxf(420.0, A.Rs * 1.6), 9000.0))

func confirmer() -> void:
	var m: Dictionary = pa.photo_avant()
	_confirmer()
	pa.garder_memo(m)
func _confirmer() -> void:
	if not plan.get("ok", false): return
	if plan.has("seule"):
		li.rail.poser_voie(plan.voie, plan.gares[0], plan.gares[1])
		choix = []; passe = []; cote = [0, 0]
		plan = {}
		jeu.dire("La voie est posée", "bon")
		jeu.barre.dire("Touche la flèche du côté de <b>départ</b>.")
		jeu.panneaux.rafraichir()
		return
	var l: Dictionary = li.rail.construire_express(plan) if plan.has("rail") else li.construire_express(plan)
	lacher()
	jeu.panneaux.ligne = l
	jeu.panneaux.ouvrir("fiche_ligne")
	jeu.dire("%s est ouverte" % l.nom, "bon")
	pa.notifier("%s est ouverte : %d arrêts, premier véhicule en route." % [l.nom, l.arrets.size()], "bon")

func valider_ligne() -> void:
	var m: Dictionary = pa.photo_avant()
	_valider_ligne()
	pa.garder_memo(m)
func _valider_ligne() -> void:
	if choix.size() < 2: return
	for i in choix.size() - 1:
		if li.chemin(li.arret(choix[i]), li.arret(choix[i + 1])).size() < 2:
			jeu.dire("Pas de voie entre ces gares" if li.arret(choix[i]).has("gare") else "Pas de route entre ces arrêts", "mal")
			return
	var l: Dictionary
	if modifie.size():
		l = modifie
		l.arrets = choix.duplicate()
		for i in choix: li.arret(i).servi = true
		for v in li.vehicules_de(l.id): li._oter_vif(v.id)
		li._tracer(l)
		li.ver += 1
	else: l = li.nouvelle_ligne(choix.duplicate(), false, _mode(li.arret(choix[0])))
	lacher()
	jeu.panneaux.ligne = l
	jeu.panneaux.ouvrir("fiche_ligne")

func _process(_dt: float) -> void:
	_apercevoir()
	# la camera suit un vehicule
	if suivi < 0 or jeu.mode != "carte": return
	if jeu.doigts.size(): suivi = -1; return
	for v in pa.g.vehicules:
		if int(v.id) != suivi: continue
		var q: Array = li.position_de(v)
		if q.size():
			jeu.cible.x = q[0].x
			jeu.cible.z = q[0].z
			jeu.bouge = 1.0
		return
	suivi = -1
