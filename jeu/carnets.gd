extends Node
const Carte := preload("res://carte.gd")
## Gazette, voyageurs, carnet du cheminot, carte postale, reseau et film : les six carnets de l'histoire.
const P := preload("res://pieces.gd")
var jeu: Node3D
var li: Node3D
var pa: Node
const NOMS := ["Durand", "Lefèvre", "Moreau", "Garnier", "Fabre", "Rossi", "Giraud", "Lambert", "Chevalier", "Barbier", "Aubert", "Colin"]
const METF := ["couturière", "institutrice", "lingère", "infirmière", "fleuriste", "sténodactylo"]
const METH := ["horloger", "maçon", "instituteur", "marchand de vin", "typographe", "menuisier"]
const MOIS := ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"]
const TETES := [[1920, "La Gazette des Chemins de Fer", "1 centime"], [1945, "L’Écho du Rail", "10 centimes"], [1970, "Le Courrier des Voyageurs", "0,30 €"], [9999, "Lignes Magazine", "0,50 €"]]
const IMG := {"Événement": "m_grande_roue", "Époque": "l_tour", "Chapitre": "l_tour", "Ville": "m_mairie", "Inauguration": "l_gare", "Vie des gens": "b_omni", "Naissance": "v_v230"}
var numero := 0
var famille := "Trains"
var fiche := ""
var film_f := {}

func _ready() -> void: pa.nouveau_mois.connect(mois)

func cadre() -> Control: return jeu.panneaux.cadre
func _liste(k: String) -> Array:
	if not pa.g.has(k): pa.g[k] = []
	return pa.g[k]
func _connus() -> Dictionary:
	if not pa.g.has("carnet"): pa.g.carnet = {}
	return pa.g.carnet
func _nom_v(i: int) -> String: return li.villes[i].nom

## --- la gazette ---
func une(genre: String, t: String, x: String, im := "") -> void:
	var L := _liste("unes")
	if L.size() and L[0].t == t: return
	L.push_front({"m": int(pa.g.mois), "k": genre, "t": t, "x": x, "im": im})
	if L.size() > 36: L.resize(36)

func gazette() -> void:
	var L := _liste("unes")
	if L.is_empty(): une("Naissance", pa.nom_c(true) + " ouvre ses portes", "Une nouvelle compagnie promet de relier villes, villages et rivages. Nos lecteurs suivront ses débuts avec intérêt.")
	numero = clampi(numero, 0, L.size() - 1)
	var u: Dictionary = L[numero]
	var y := 1900 + int(u.m) / 12
	var te: Array = TETES.filter(func(q): return y < q[0])[0]
	var im: String = u.im if u.get("im", "") else IMG.get(u.k, "v_v230" if y < 1935 else "v_p241" if y < 1970 else "v_cc7107")
	var g := P.colonne([P.texte(u.t, 18, 2, P.T, true), P.photo(P.vignette(im), 0, 104, 8.0), P.texte(u.x, 13, 0, P.T, true)], 8)
	g.get_child(1).size_flags_horizontal = Control.SIZE_EXPAND_FILL
	var d := P.colonne([], 6)
	var V := _liste("voy")
	if V.size():
		d.add_child(P.titre("Portrait"))
		d.add_child(P.texte(portrait(V[int(u.m) % V.size()]), 12.5, 0, P.T, true))
	if L.size() > numero + 1:
		d.add_child(P.ligne())
		d.add_child(P.titre("En bref"))
		for q in L.slice(numero + 1, numero + 4): d.add_child(P.texte(q.t + ".", 12.5, 0, P.S, true))
	var pied := P.rangee([P.bouton("Plus ancien", func(): numero += 1; gazette(), 2, numero >= L.size() - 1), P.bouton("Plus récent", func(): numero -= 1; gazette(), 2, numero <= 0)])
	cadre().montrer("gazette%d" % numero, te[1], "%s %d, %s" % [MOIS[int(u.m) % 12], y, te[2]], [P.rangee([P.large(g, 1.5), P.large(d)], 18) if d.get_child_count() else g], {"grand": [640.0, 344.0], "pied": pied})

## --- six vies suivies d'annee en annee ---
func _creer() -> Dictionary:
	for essai in 40:
		var a: int = randi() % int(li.villes.size()); var b: int = randi() % int(li.villes.size())
		var A: Dictionary = li.villes[a]; var B: Dictionary = li.villes[b]
		var d := Vector2(A.x - B.x, A.z - B.z).length()
		if a == b or d < 900.0 or d > 6500.0 or B.rang >= A.rang and essai < 30: continue
		var f := randf() < 0.5
		return {"n": ("Mme " if f else "M. ") + NOMS.pick_random(), "f": f, "met": (METF if f else METH).pick_random(), "a": a, "b": b, "tou": B.nom in li.his.COTE, "e": 0, "m": int(pa.g.mois)}
	return {}

func portrait(v: Dictionary) -> String:
	var a := _nom_v(int(v.a)); var b := _nom_v(int(v.b))
	var t: String = "%s, %s, %s " % [v.n, v.met, "rêve de partir en vacances de %s à %s." % [a, b] if v.tou else "doit aller chaque semaine %s à %s." % [P.de(a), b]]
	match int(v.e):
		2: return t + "Depuis que ta ligne existe, le trajet se fait sans fatigue."
		1: return t + "Ta ligne s’arrête près de chez %s, mais ne va pas encore jusqu’au bout." % ("elle" if v.f else "lui")
	return t + ("Sans ligne, il faut y aller à pied ou en charrette." if pa.an() < 1950 else "Sans ligne, il faut prendre la voiture.")

func _vie() -> void:
	var V := _liste("voy")
	while V.size() < 6:
		var n := _creer()
		if n.is_empty(): break
		V.append(n)
	for i in V.size():
		var v: Dictionary = V[i]
		var a := _nom_v(int(v.a)); var b := _nom_v(int(v.b))
		var e := 2 if li.his.relie(a, b) else 1 if li.his.sert(a) else 0
		if e == 2 and int(v.e) < 2:
			v.r = int(pa.g.mois)
			pa.notifier("%s, %s, peut enfin aller %s à %s avec toi" % [v.n, v.met, P.de(a), b], "bon")
			une("Vie des gens", v.n + " ne marche plus !", "« Avant, le voyage %s à %s me prenait la journée. Maintenant, je lis mon journal. »" % [P.de(a), b])
		v.e = e
		# apres dix ans heureux, une nouvelle personne entre en scene
		if v.has("r") and int(pa.g.mois) - int(v.r) > 120:
			var n := _creer()
			if n.size(): V[i] = n

const TEINTES := ["e7b76a", "8fb8b4", "d99a7a", "a9b98a", "b7a3c4", "c9a24e"]
const HABITS := ["1f3b34", "7a2f2a", "2f5d8c", "5b4a6e", "4f6b3a", "8a5a2f"]
var tetes := {}
func _visage(i: int, f: bool) -> TextureRect:
	var k := "%d%s" % [i % 6, f]
	if not tetes.has(k):
		var im := Image.new()
		im.load_svg_from_string('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 34 34" width="34" height="34"><circle cx="17" cy="17" r="17" fill="#%s"/><path d="M6.200 30.200q1.800-8.200 10.800-8.200t10.800 8.200A17 17 0 0 1 6.200 30.200z" fill="#%s"/><circle cx="17" cy="14" r="6.200" fill="#f0c9a0"/>%s</svg>' % [TEINTES[i % 6], HABITS[i % 6], '<path d="M9.500 17q-1-11 7.500-11t7.500 11q-2-6-7.500-6t-7.500 6z" fill="#5a3a22"/><circle cx="17" cy="5.500" r="2.800" fill="#5a3a22"/>' if f else '<path d="M10.500 11q0-6 6.500-6t6.500 6z" fill="#33302b"/><path d="M8.500 11.200h17" stroke="#33302b" stroke-width="2" stroke-linecap="round"/>'], 4.0)
		im.generate_mipmaps()
		tetes[k] = ImageTexture.create_from_image(im)
	return P.photo(tetes[k], 38, 38, 19.0)

func voyageurs() -> void:
	_vie()
	var V := _liste("voy")
	var L := []
	for i in V.size():
		var v: Dictionary = V[i]
		var a := _nom_v(int(v.a)); var b := _nom_v(int(v.b))
		var ok := int(v.e) == 2
		var r := [_visage(i, v.f), P.large(P.colonne([P.texte("%s, %s" % [v.n, v.met], 12.5, 1, P.T, true), P.texte("De %s à %s, avec toi" % [a, b] if ok else "De %s à %s, %s" % [a, b, "à pied" if pa.an() < 1950 else "en voiture"], 12, 0, Color("2c7345") if ok else P.S, true)], 1))]
		L.append(P.rangee(r, 9))
		if ok: L.append(P.bouton("Suivre " + v.n, suivre.bind(v), 2, false, 30))
		if i < V.size() - 1: L.append(P.ligne())
	if L.is_empty(): L.append(P.note("Ils arrivent bientôt."))
	cadre().montrer("voyageurs", "Voyageurs", "Six vies que tes lignes changent", L)

func suivre(v: Dictionary) -> void:
	var A: Dictionary = li.villes[int(v.a)]
	for l in pa.g.lignes:
		if not l.arrets.any(func(i): return Vector2(li.arret(i).x - A.x, li.arret(i).z - A.z).length() < A.Rs * 1.4 + 260.0): continue
		var q: Array = li.vehicules_de(l.id)
		if q.is_empty(): continue
		cadre().fermer()
		jeu.outils.suivi = int(q[0].id)
		jeu.dist = minf(jeu.dist, 160.0)
		jeu.dire("%s est à bord : %s" % [v.n, l.nom], "bon")
		return
	jeu.dire("Aucun véhicule en route pour l’instant", "mal")

## --- le carnet du cheminot ---
func _fam(v: Dictionary) -> String:
	var k: String = v.get("k", ""); var m: String = v.get("m", "")
	return "Trains" if k == "loco" else "Voitures" if k == "wag" else "Métro" if m == "metro" else "Bateaux" if m == "eau" else "" if m != "" else "Route"
func _noter() -> void:
	var C := _connus()
	for v in pa.g.vehicules:
		for id in v.get("cons", [v.v]):
			if not C.has(id): C[id] = maxi(1, int(pa.g.mois))
var tous := []
func _tous() -> Array:
	if tous.is_empty():
		for v in li.sim.veh + li.sim.rveh:
			var f := _fam(v)
			if f == "" or v.has("mil") or String(v.id).begins_with("x") and v.get("k", "") == "wag": continue
			tous.append({"id": v.id, "k": ("v_" if v.has("k") else "b_") + String(v.id), "n": v.n, "y": int(v.y), "f": f, "v": v})
		tous.sort_custom(func(a, b): return a.y < b.y)
	return tous

const FAMS := ["Trains", "Voitures", "Route", "Métro", "Bateaux"]
func carnet() -> void:
	_noter()
	var C := _connus()
	var A := _tous()
	if fiche != "":
		_fiche(A.filter(func(q): return q.id == fiche)[0])
		return
	var T := []
	if famille == "Lieux":
		var on_ := []
		for f in FAMS: on_.append([f, "%s %d/%d" % [f, A.filter(func(q): return q.f == f and C.has(q.id)).size(), A.filter(func(q): return q.f == f).size()]])
		on_.append(["Lieux", "Lieux %d/%d" % [li.lie.total(), li.lie.R.size() * 6]])
		cadre().montrer("carnetLieux%d" % li.lie.region, "Carnet de voyage", "%s, %d lieu%s sur 6" % [li.lie.R[li.lie.region][0], li.lie.combien(li.lie.region), "x" if li.lie.combien(li.lie.region) > 1 else ""], li.lie.page(), {"grand": [660.0, 346.0], "onglets": on_, "onglet": famille, "choisir": func(k): famille = k; carnet()})
		return
	for q in A:
		if q.f != famille: continue
		var vu: bool = C.has(q.id)
		var n: String = q.n
		T.append(P.tuile(P.vignette(q.k), n if vu or q.y <= pa.an() else "Inconnu", str(q.y), func(): fiche = q.id; carnet(), not vu, 54))
	var on := []
	for f in FAMS: on.append([f, "%s %d/%d" % [f, A.filter(func(q): return q.f == f and C.has(q.id)).size(), A.filter(func(q): return q.f == f).size()]])
	on.append(["Lieux", "Lieux %d/%d" % [li.lie.total(), li.lie.R.size() * 6]])
	var nc: int = A.filter(func(q): return C.has(q.id)).size()
	cadre().montrer("carnet" + famille, "Carnet du cheminot", "%d découverte%s sur %d" % [nc, "s" if nc > 1 else "", A.size()], [P.grille(4, T, 9)], {"grand": [660.0, 346.0], "onglets": on, "onglet": famille, "choisir": func(k): famille = k; carnet()})

func _fiche(q: Dictionary) -> void:
	var C := _connus()
	var ok := C.has(q.id)
	var v: Dictionary = q.v
	var K := [["Année", str(q.y)]]
	if v.get("vmax", 0): K.append(["Vitesse", "%d km/h" % int(v.vmax)])
	if v.get("pw", 0): K.append(["Puissance", P.nb(v.pw) + " kW"])
	if v.get("cap", 0): K.append(["Places" if v.get("cg", "pax") == "pax" else "Charge", str(int(v.cap)) + ("" if v.get("cg", "pax") == "pax" else " t")])
	K.append(["Découverte", "%s %d" % [MOIS[int(C[q.id]) % 12].to_lower(), 1900 + int(C[q.id]) / 12] if ok else "pas encore"])
	var im := P.photo(P.vignette("x_" + q.k if P.a_vignette("x_" + q.k) else q.k), 0, 190, 10.0, not ok)
	var t: String = q.n if ok or q.y <= pa.an() else "Inconnu"
	cadre().montrer("fiche_c", t, q.f, [P.rangee([P.large(im, 1.3), P.large(P.colonne([P.kv(K), P.note(v.get("desc", "") if ok else "Mets-le en service pour lire sa fiche.")], 10))], 16), P.bouton("Retour au carnet", func(): fiche = ""; carnet(), 2)], {"grand": [580.0, 316.0]})

## --- la carte postale : une vraie photo du jeu, aux couleurs de l'epoque ---
var derniere: Image
func postale() -> void:
	jeu.panneaux.cadre.fermer()
	var ui: Array = jeu.interface_visible()
	for c in ui: c.visible = false
	for k in 3: await get_tree().process_frame
	await RenderingServer.frame_post_draw
	var im := jeu.get_viewport().get_texture().get_image()
	for c in ui: c.visible = true
	im.convert(Image.FORMAT_RGB8)
	var w := im.get_width(); var h := im.get_height()
	var lh := int(w * 0.5555)
	if lh > h:
		var lw := int(h / 0.5555)
		im = im.get_region(Rect2i((w - lw) / 2, 0, lw, h))
	else: im = im.get_region(Rect2i(0, (h - lh) / 2, w, lh))
	im.resize(1080, 600, Image.INTERPOLATE_CUBIC)
	var y: int = pa.an()
	_teinter(im, y)
	var t := {}
	var bd := 1e18
	for v in li.villes:
		var d := Vector2(v.x - jeu.cible.x, v.z - jeu.cible.z).length()
		if d < bd: bd = d; t = v
	# la carte est composee puis photographiee a part
	var sv := SubViewport.new()
	sv.size = Vector2i(1200, 800)
	sv.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	add_child(sv)
	var fo := ColorRect.new()
	fo.color = Color("efe3c6") if y < 1955 else Color("fffdf6")
	fo.size = Vector2(1200, 800)
	sv.add_child(fo)
	var ph := P.photo(ImageTexture.create_from_image(im), 1080, 600, 26.0 if y < 1955 else 14.0)
	ph.position = Vector2(60, 56)
	ph.size = Vector2(1080, 600)
	ph.material.set_shader_parameter("taille", Vector2(1080, 600))
	sv.add_child(ph)
	for q in [["Souvenir " + P.de(t.nom), 58, 3 if y < 1980 else 2, Color("4a3418") if y < 1955 else Color("c8372d"), 662], ["%s, %d" % [pa.g.nom, y], 26, 0, Color("6b5a3c"), 740]]:
		var l := P.texte(q[0], q[1], q[2], q[3])
		l.position = Vector2(0, q[4])
		l.size = Vector2(1200, 60)
		l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		sv.add_child(l)
	for k in 3: await get_tree().process_frame
	await RenderingServer.frame_post_draw
	derniere = sv.get_texture().get_image()
	sv.queue_free()
	derniere.convert(Image.FORMAT_RGB8)
	var nom := "Souvenir %s %d.jpg" % [String(t.nom).replace("’", " "), y]
	var vue := P.photo(ImageTexture.create_from_image(derniere), 375, 250, 10.0)
	vue.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	cadre().montrer("postale", "Carte postale", t.nom, [vue, P.rangee([P.bouton("Fermer", cadre().fermer, 2), P.bouton("Enregistrer", _garder.bind(nom))])], {"grand": [430.0, 366.0], "ecart": 8})
	jeu.panneaux.actuel = "postale_vue"

func _garder(nom: String, quoi := "Carte postale rangée") -> void:
	for d in [OS.get_system_dir(OS.SYSTEM_DIR_PICTURES), OS.get_system_dir(OS.SYSTEM_DIR_DOWNLOADS)]:
		if d == "": continue
		DirAccess.make_dir_recursive_absolute(d + "/Grand Départ")
		if derniere.save_jpg(d + "/Grand Départ/" + nom, 0.92) == OK:
			jeu.dire(quoi + " dans tes images", "bon")
			return
	derniere.save_jpg("user://" + nom, 0.92)
	jeu.dire("Fais une capture d’écran : le téléphone refuse l’enregistrement", "mal")

func _teinter(im: Image, y: int) -> void:
	if y >= 1980: return
	var D := im.get_data()
	var s := 0.95 if y < 1930 else 0.45 if y < 1955 else 0.0
	for i in range(0, D.size(), 3):
		var r := float(D[i]); var v := float(D[i + 1]); var b := float(D[i + 2])
		var g := r * 0.3 + v * 0.59 + b * 0.11
		if s > 0.0:
			D[i] = int(clampf(lerpf(r, g * 1.08 + 18.0, s), 0, 255)); D[i + 1] = int(clampf(lerpf(v, g * 0.94 + 8.0, s), 0, 255)); D[i + 2] = int(clampf(lerpf(b, g * 0.72, s), 0, 255))
		else:
			D[i] = int(clampf(g + (r - g) * 1.35, 0, 255)); D[i + 1] = int(clampf(g + (v - g) * 1.35, 0, 255)); D[i + 2] = int(clampf(g + (b - g) * 1.35, 0, 255))
	im.set_data(im.get_width(), im.get_height(), false, Image.FORMAT_RGB8, D)

## --- le reseau vu de haut ---
func reseau() -> void:
	cadre().fermer()
	jeu.voir(jeu.cible.x, jeu.cible.z, maxf(jeu.dist, 9000.0))

## --- le siecle en film ---
func _cliche() -> void:
	var F := _liste("film")
	var y: int = pa.an()
	if F.size() and int(F[-1].y) == y: F.pop_back()
	var L := []
	for l in pa.g.lignes:
		var q := []
		for i in l.arrets:
			var s: Dictionary = li.arret(i)
			if s.is_empty(): continue
			var a := roundi(s.x / 20.0); var b := roundi(s.z / 20.0)
			if q.is_empty() or absi(q[-2] - a) + absi(q[-1] - b) > 8: q.append_array([a, b])
		if q.size() > 3: L.append([l.couleur, l.get("mode", "route") == "rail", q])
	F.append({"y": y, "l": L, "v": pa.g.vehicules.size(), "x": pa.g.voyageurs})
	if F.size() > 172: F.pop_front()

func film() -> void:
	_cliche()
	var F := _liste("film")
	film_f = {"t": 0.0, "pause": false, "F": F, "dur": clampf(F.size() * 0.5, 4.0, 40.0), "s": pa.vitesse}
	pa.vitesse = 0
	var ha := minf(374.0, cadre().size.y - 28.0) - 44.0 - 30.0 - 44.0
	var lz := roundf(ha * Carte.W / Carte.H)
	var im := P.photo(load("res://images/carte.jpg"), lz, ha, 9.0)
	var des := Control.new()
	des.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	des.mouse_filter = Control.MOUSE_FILTER_IGNORE
	im.add_child(des)
	des.draw.connect(_dessiner_film.bind(des, lz))
	var an := P.texte("1900", 34, 3); var vo := P.texte("", 13, 0, P.S); var ve := P.texte("", 13, 0, P.S); var da := P.texte("", 13, 1, P.R, true)
	da.custom_minimum_size.y = 40
	var bt := P.bouton("Pause", func(): pass, 2)
	bt.pressed.connect(func():
		if film_f.t >= 1.0: film_f.t = 0.0; film_f.pause = false
		else: film_f.pause = not film_f.pause
		bt.text = "Reprendre" if film_f.pause else "Pause")
	film_f.merge({"des": des, "an": an, "vo": vo, "ve": ve, "da": da, "bt": bt})
	cadre().montrer("film", "Ton siècle en film", pa.g.nom, [P.rangee([im, P.large(P.colonne([an, vo, ve, da, bt], 6))], 16)], {"grand": [664.0, 332.0]})
	cadre().ferme.connect(func():
		if film_f.size(): pa.vitesse = film_f.s
		film_f = {}, CONNECT_ONE_SHOT)

func _process(dt: float) -> void:
	if film_f.is_empty() or not film_f.has("des") or not is_instance_valid(film_f.des): return
	if not film_f.pause and film_f.t < 1.0:
		film_f.t = minf(1.0, film_f.t + minf(dt, 0.1) / film_f.dur)
		if film_f.t >= 1.0: film_f.bt.text = "Revoir"
	var F: Array = film_f.F
	var u: float = film_f.t * maxf(0.0, F.size() - 1.0)
	var i := int(u)
	var A: Dictionary = F[i]; var B: Dictionary = F[mini(i + 1, F.size() - 1)]
	var y := roundi(lerpf(A.y, B.y, u - i))
	film_f.an.text = str(y)
	film_f.vo.text = P.nb(lerpf(A.x, B.x, u - i)) + " voyageurs"
	film_f.ve.text = "%d véhicule%s" % [int(A.v), "s" if int(A.v) > 1 else ""]
	var d := ""
	for e in li.his.DATES: if int(e[0]) <= y and y - int(e[0]) < 4: d = "%d : %s" % [e[0], e[3]]
	film_f.da.text = d
	film_f.des.queue_redraw()

func _dessiner_film(c: Control, w: float) -> void:
	if film_f.is_empty(): return
	var F: Array = film_f.F
	var A: Dictionary = F[int(film_f.t * maxf(0.0, F.size() - 1.0))]
	var k := w / Carte.W
	for v in li.villes:
		if v.rang <= 1: c.draw_circle(Vector2(v.x, v.z) * k, 3.4 if v.rang == 0 else 2.4, P.T, true, -1, true)
	for l in A.l:
		var p := PackedVector2Array()
		for j in range(0, l[2].size(), 2): p.append(Vector2(l[2][j], l[2][j + 1]) * 20.0 * k)
		c.draw_polyline(p, P.C, 5.0 if l[1] else 3.8, true)
		c.draw_polyline(p, Color(l[0]), 3.0 if l[1] else 2.0, true)
		for q in p: c.draw_circle(q, 2.2, Color(l[0]), true, -1, true)

func mois() -> void:
	_noter()
	if int(pa.g.mois) % 3 == 0 and pa.g.lignes.size(): _vie()
	for s in pa.g.gares:
		if s.has("fete") : continue
		s.fete = 1
		une("Inauguration", "La gare de %s inaugurée en grande pompe" % s.get("nom", "la ville").trim_prefix("Gare de "), "Le ruban est coupé, la fanfare joue, le premier train siffle. Avec %d voies, la gare change le visage du quartier." % int(s.n))
	if int(pa.g.mois) % 12: return
	_cliche()
	var y: int = pa.an()
	var N: Array = _tous().filter(func(q): return q.y == y and q.f != "Voitures")
	if N.size(): une("Nouveauté", "%s : la nouveauté de %d" % [N[0].n, y], "Ateliers et dépôts en parlent depuis des mois. " + N[0].v.get("desc", "Les amateurs se pressent pour la voir."), N[0].k)
	else: une("Bilan", "%s : %s voyageurs depuis ses débuts" % [pa.g.nom, P.nb(pa.g.voyageurs)], "%d lignes et %d véhicules sillonnent le pays." % [pa.g.lignes.size(), pa.g.vehicules.size()])
