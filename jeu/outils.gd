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
var plan := {}
var suivi := -1

func prendre(k: String) -> void:
	outil = k
	choix = []
	modifie = {}
	ex_a = -1
	plan = {}
	match k:
		"stop": jeu.barre.dire("Touche une rue pour poser un arrêt.")
		"link": jeu.barre.dire("Liaison express en bus : touche une <b>ville</b>.")
		"ligne": jeu.barre.dire("Touche les arrêts dans l’ordre.")
		"demolish": jeu.barre.dire("Touche l’arrêt que tu veux enlever.")
		_: jeu.barre.dire("")
	if k != "": jeu.panneaux.ouvrir("outil")

func lacher() -> void:
	outil = ""
	choix = []
	modifie = {}
	plan = {}
	ex_a = -1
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

func _arret_sous(e: Vector2) -> Dictionary:
	var b := {}
	var bd := 34.0
	for a in pa.g.arrets:
		var p := Vector3(a.x, a.y + 1.5, a.z)
		if jeu.cam.is_position_behind(p): continue
		var d: float = jeu.cam.unproject_position(p).distance_to(e)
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
	if not li.re.pret: return false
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
		"demolish":
			var a := _arret_sous(e)
			if a.size():
				li.supprimer_arret(a)
				jeu.dire("Arrêt enlevé", "bon")
			else: jeu.dire("Touche un arrêt", "mal")
			return true
		"ligne":
			var a := _arret_sous(e)
			if a.is_empty(): jeu.dire("Touche un arrêt", "mal"); return true
			if a.id in choix: choix.erase(a.id)
			else: choix.append(a.id)
			jeu.panneaux.rafraichir()
			return true
		"link":
			var p := _sol(e)
			var t: int = li.ville_en(p.x, p.z)
			for q in jeu.ui.noms:
				if q[0].has_point(e): t = _ville(q[1][0])
			if t < 0: jeu.dire("Touche une ville", "mal"); return true
			if ex_a < 0:
				ex_a = t
				jeu.barre.dire("Touche une <b>autre ville</b> à relier, ou crée une ligne dans %s." % li.villes[t].nom)
			else: planifier(ex_a, t)
			jeu.panneaux.rafraichir()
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
	return false

func _ville(n: String) -> int:
	for i in li.villes.size(): if li.villes[i].nom == n: return i
	return -1

func planifier(a: int, b: int) -> void:
	plan = li.plan_express(a, b)
	jeu.barre.dire("Vérifie la liaison puis touche <b>Tout construire</b>." if plan.ok else plan.pourquoi)
	jeu.panneaux.rafraichir()
	if plan.has("S"):
		var A: Dictionary = li.villes[a]; var B: Dictionary = li.villes[b]
		jeu.voir((A.x + B.x) / 2.0, (A.z + B.z) / 2.0, clampf(Vector2(A.x - B.x, A.z - B.z).length() * 1.5, maxf(420.0, A.Rs * 1.6), 9000.0))

func confirmer() -> void:
	if not plan.get("ok", false): return
	var l: Dictionary = li.construire_express(plan)
	var n: int = plan.neufs
	lacher()
	jeu.panneaux.ligne = l
	jeu.panneaux.ouvrir("fiche_ligne")
	jeu.dire("%s est ouverte" % l.nom, "bon")
	pa.notifier("%s est ouverte : %d arrêts, premier véhicule en route." % [l.nom, l.arrets.size()], "bon")

func valider_ligne() -> void:
	if choix.size() < 2: return
	for i in choix.size() - 1:
		if li.chemin(li.arret(choix[i]), li.arret(choix[i + 1])).size() < 2:
			jeu.dire("Pas de route entre ces arrêts", "mal")
			return
	var l: Dictionary
	if modifie.size():
		l = modifie
		l.arrets = choix.duplicate()
		for i in choix: li.arret(i).servi = true
		for v in li.vehicules_de(l.id): li._oter_vif(v.id)
		li._tracer(l)
		li.ver += 1
	else: l = li.nouvelle_ligne(choix.duplicate())
	lacher()
	jeu.panneaux.ligne = l
	jeu.panneaux.ouvrir("fiche_ligne")

func _process(_dt: float) -> void:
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
