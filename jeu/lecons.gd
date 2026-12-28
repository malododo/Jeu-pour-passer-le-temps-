extends Control
## Huit lecons en jouant : une seule consigne a la fois, une fleche sur ce qu'il faut toucher, et « Passer » toujours visible.
const P := preload("res://pieces.gd")
var jeu: Node3D
var bulle: PanelContainer
var titre: Label
var corps: Label
var passer: Button
var cible := Rect2()
var t0 := 0.0
var vu := 0.0
var c0 := Vector3.ZERO
var d0 := 0.0
var der := -1
var tic := 0

const NOMS := ["Regarder", "Ta première ligne", "Premier départ", "L’argent", "Une ligne pleine", "Un imprévu", "Le rail", "Voir plus loin"]

func _ready() -> void:
	set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	mouse_filter = MOUSE_FILTER_IGNORE
	P.preparer()
	bulle = PanelContainer.new()
	bulle.add_theme_stylebox_override("panel", P.boite(P.C, 14, P.N, 2, 7, [16, 9, 9, 9]))
	bulle.mouse_filter = MOUSE_FILTER_IGNORE
	titre = P.texte("", 12, 1, P.S)
	corps = P.texte("", 14.5, 1, P.T)
	passer = P.bouton("Passer", func(): suivante(), 2, false, 36)
	passer.size_flags_vertical = SIZE_SHRINK_CENTER
	bulle.add_child(P.rangee([P.colonne([titre, corps], 0), passer], 18))
	add_child(bulle)
	visible = false

func g() -> Dictionary: return jeu.partie.g
func n() -> int: return int(g().get("lecon", 99))
func suivante() -> void:
	g().lecon = n() + 1
	if n() >= NOMS.size(): jeu.partie.poser_reglage("lecons", true)
	if n() >= NOMS.size(): jeu.dire("Tu sais tout. Les leçons se revoient dans les réglages.", "bon")

## le bouton du cadre qui porte ce mot
func _bouton(x: Node, mot: String) -> Rect2:
	for c in x.get_children():
		if c is Label and String(c.text).begins_with(mot) and c.is_visible_in_tree():
			var b: Node = c
			while b and not b is Button and b != jeu.cadre: b = b.get_parent()
			if b is Button: return (b as Control).get_global_rect()
		if c is Button and String(c.text).begins_with(mot) and c.is_visible_in_tree(): return c.get_global_rect()
		var r := _bouton(c, mot)
		if r.size.x > 0.0: return r
	return Rect2()
func _dock(k: String) -> Rect2: return jeu.barre.dock[k].get_global_rect() if jeu.barre.dock.has(k) else Rect2()
func _nom(v: String) -> Rect2:
	for q in jeu.ui.noms: if q[1][0] == v or v == "": return q[0].grow(-6)
	return Rect2()

## [consigne, ce qu'il faut toucher, fini ?] ; une consigne vide : on attend le bon moment
func _etape(k: int) -> Array:
	var u: Node = jeu.outils
	var ca: Control = jeu.cadre
	var lignes: Array = g().lignes.filter(func(l): return jeu.li.vehicules_de(l.id).size() > 0)
	match k:
		0: return ["Glisse un doigt pour bouger, écarte deux doigts pour zoomer.", Rect2(), jeu.cible.distance_to(c0) > 250.0 and absf(log(jeu.dist / maxf(1.0, d0))) > 0.12]
		1:
			var fin: bool = lignes.size() > 0
			if u.outil == "link":
				if u.calcul: return ["Le jeu cherche le meilleur trajet…", Rect2(), fin]
				if u.plan.get("ok", false): return ["Tu vois le prix avant. Touche « Tout construire ».", _bouton(ca, "Tout construire"), fin]
				if u.ex_a >= 0: return ["Touche « Ligne dans %s »." % jeu.li.villes[u.ex_a].nom, _bouton(ca, "Ligne dans"), fin]
				return ["Touche le nom d’une ville.", _nom("Paris") if _nom("Paris").size.x > 0 else _nom(""), fin]
			if ca.visible and jeu.panneaux.actuel == "construire": return ["Touche « Express » : le jeu fait la ligne avec toi.", _bouton(ca, "Express"), fin]
			return ["Touche « Construire ».", _dock("construire"), fin]
		2: return ["Ton omnibus prend ses voyageurs. Touche 2× pour aller plus vite.", jeu.barre.vit[2][0].get_global_rect() if jeu.partie.vitesse < 2 else Rect2(), int(g().voyageurs) > 0]
		3:
			if int(g().mois) < 1 and vu == 0.0: return ["", Rect2(), false]
			if ca.visible and jeu.panneaux.actuel == "compagnie": return ["À gauche ce qui rentre, à droite ce qui sort.", _bouton(ca, "Finances"), vu > 5.0]
			return ["Un mois est passé. Touche « Compagnie » pour voir l’argent.", _dock("compagnie"), false]
		4:
			var plein := {}
			for a in g().arrets: if a.servi and a.pax > jeu.li.places(a) * 0.7: plein = a; break
			if plein.is_empty() and vu == 0.0: return ["", Rect2(), int(g().mois) > 18]
			if ca.visible and jeu.panneaux.actuel in ["fiche_arret", "fiche_ligne", "boutique"]: return ["Agrandis l’arrêt, ou ajoute un véhicule à la ligne.", Rect2(), vu > 7.0 or g().vehicules.size() > 1]
			var r := Rect2()
			if plein.size() and not jeu.cam.is_position_behind(Vector3(plein.x, plein.y, plein.z)):
				var e: Vector2 = jeu.cam.unproject_position(Vector3(plein.x, plein.y, plein.z))
				if Rect2(90, 70, size.x - 180, size.y - 150).has_point(e): r = Rect2(e - Vector2(14, 14), Vector2(28, 28))
			return ["Un arrêt déborde. Touche son rond blanc.", r, g().vehicules.size() > 1]
		5:
			if jeu.panneaux.actuel == "evenement" and ca.visible: return ["Chaque réponse dit ce qui va se passer. À toi de choisir.", Rect2(), false]
			return ["", Rect2(), vu > 0.0 or jeu.li.chx.d().vus.size() > 0]
		6:
			if int(g().niveau) < 2: return ["", Rect2(), false]
			var fin: bool = g().gares.size() > 0
			if u.outil == "station": return ["Touche un terrain plat et libre près d’une ville.", Rect2(), fin]
			if ca.visible and jeu.panneaux.actuel == "construire": return ["Touche « Gare ». Il en faut deux pour poser une voie.", _bouton(ca, "Gare"), fin]
			return ["Le train est débloqué. Touche « Construire ».", _dock("construire"), fin]
		7:
			if int(g().mois) < 30 and vu == 0.0: return ["", Rect2(), false]
			if ca.visible and jeu.panneaux.actuel == "histoire": return ["Missions, villes et gazette sont ici. La partie se garde toute seule.", Rect2(), vu > 6.0]
			return ["Touche « Histoire » pour voir plus loin.", _dock("histoire"), false]
	return ["", Rect2(), true]

func _process(dt: float) -> void:
	var on: bool = jeu.partie.en_jeu and jeu.mode == "carte" and n() < NOMS.size() and not jeu.scene.visible and not jeu.panneaux.actuel in ["chapitre", "niveau"]
	if not on:
		visible = false
		jeu.barre.aide.modulate.a = 1.0
		return
	var k := n()
	if k != der:
		der = k
		vu = 0.0
		c0 = jeu.cible
		d0 = jeu.dist
	tic += 1
	if tic % 4: queue_redraw(); return
	var e := _etape(k)
	if e[2]: suivante(); return
	# un grand cadre qui n'est pas celui de la lecon : on se tait
	var chut: bool = jeu.cadre.grand() and not jeu.panneaux.actuel in ["compagnie", "evenement", "boutique"]
	visible = e[0] != "" and not chut
	jeu.barre.aide.modulate.a = 0.0 if visible else 1.0      # une seule consigne a la fois
	if not visible: return
	var dedans: bool = jeu.cadre.visible and k in [3, 4, 5, 7] and jeu.panneaux.actuel in ["compagnie", "evenement", "histoire", "fiche_arret", "fiche_ligne"]
	vu += dt * 4.0 if dedans else 0.0
	titre.text = "Leçon %d sur %d : %s" % [k + 1, NOMS.size(), NOMS[k].left(1).to_lower() + NOMS[k].substr(1)]
	if corps.text != e[0]: corps.text = e[0]; bulle.reset_size()
	cible = e[1]
	var l := bulle.size
	# jamais sur le cadre ouvert : la bulle se centre dans la place qui reste
	var dr: float = jeu.cadre.boite.global_position.x - 8.0 if jeu.cadre.visible and is_instance_valid(jeu.cadre.boite) else size.x - 12.0
	bulle.position = Vector2(maxf(86.0, minf((size.x - l.x) * 0.5, dr - l.x)), size.y - l.y - 12.0)
	queue_redraw()

func _draw() -> void:
	if not visible or cible.size.x <= 0.0: return
	var s := 0.5 + 0.5 * sin(Time.get_ticks_msec() * 0.006)
	var r := cible.grow(4.0 + s * 3.0)
	draw_style_box(P.boite(Color(0, 0, 0, 0), 14, Color("e0552b"), 3), r)
	# la fleche vient du cote ou il y a de la place
	var c := cible.get_center()
	var cote := Vector2.LEFT if c.x < size.x * 0.4 else Vector2.RIGHT
	if cible.size.x > 200.0: cote = Vector2.DOWN if c.y > size.y * 0.5 else Vector2.UP
	var b := c - cote * (cible.size.x * 0.5 if absf(cote.x) > 0 else cible.size.y * 0.5) - cote * (12.0 + s * 9.0)
	var q := b - cote * 40.0
	var n_ := cote.orthogonal()
	for z in [[Color("14251f"), 5.0], [Color("e0552b"), 0.0]]:
		var w: float = z[1]
		draw_line(q, b - cote * 14.0, z[0], 11.0 + w, true)
		draw_circle(q, 5.5 + w * 0.5, z[0], true, -1, true)
		var T := PackedVector2Array([b, b - cote * 20.0 + n_ * 15.0, b - cote * 20.0 - n_ * 15.0])
		draw_colored_polygon(T, z[0])
		for i in 3:
			draw_line(T[i], T[(i + 1) % 3], z[0], 6.0 + w, true)
			draw_circle(T[i], 3.0 + w * 0.5, z[0], true, -1, true)
