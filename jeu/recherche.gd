extends Node2D
## La page d'accueil pendant qu'on cherche une mise a jour : meme image, meme titre, et un cadre qui montre l'avancement.
## Aucun autre script du jeu n'est charge ici : la mise a jour doit pouvoir les remplacer avant.
const ICI := "https://github.com/malododo/Jeu-pour-passer-le-temps-/releases/download/essai-godot/"
const DOS := "user://maj/"
const CREME := Color("fbf7ec")
const VERT := Color("1f3b34")
const ENCRE := Color("14251f")
const GRIS := Color("8a9189")
var titre := "Recherche de mise à jour"
var texte := ""
var part := -1.0
var passer := false
var t := 0.0
var P7: Font
var P6: Font
var P4: Font
var fond: Texture2D
var logo: Texture2D
var bouton := Rect2()
var demo := "--maj-demo" in OS.get_cmdline_user_args()

func _ready() -> void:
	RenderingServer.set_default_clear_color(VERT)
	var c := ConfigFile.new()
	var ta := clampi(int(c.get_value("ecran", "taille", 0)), 0, 2) if c.load("user://reglages.cfg") == OK else 0
	get_tree().root.content_scale_size = Vector2i([560, 500, 450][ta], [386, 345, 310][ta])
	P7 = load("res://polices/mont800.woff")
	P6 = load("res://polices/fira600.woff")
	P4 = load("res://polices/fira400.woff")
	fond = load("res://images/accueil.jpg")
	# toujours la vraie affiche, jamais une capture de la partie avec ses boutons
	if FileAccess.file_exists("user://derniere.jpg"): DirAccess.remove_absolute("user://derniere.jpg")
	logo = load("res://images/logo.webp")
	if demo:
		await _demo()
		return
	var etat := _lire(DOS + "etat.json")
	var ici := int(FileAccess.get_file_as_string("res://numero.txt"))
	if not "--photos" in OS.get_cmdline_user_args():
		var n := int(etat.get("n", 0))
		etat = await _chercher(etat, ici)
		if int(etat.get("n", 0)) > n:
			var f := FileAccess.open(DOS + "essai", FileAccess.WRITE)
			f.store_string("1")
			f.close()
			if ProjectSettings.load_resource_pack(DOS + "code.zip", true): print("MAJ chargee ", etat.n)
	# le cadre reste, plein, pendant que le jeu s'ouvre derriere : jamais de page vide. Le menu prend ensuite sa place
	titre = "Ouverture du jeu"; texte = "Un instant…"; part = 1.0; ouvre = true
	var t0 := t
	while t - t0 < 0.45: await get_tree().process_frame
	get_tree().change_scene_to_file("res://principal.tscn")

var efface := 0.0
var ouvre := false
var total := 0.0           # octets a telecharger en tout, et deja la
var deja := 0.0
var vit := 0.0
var a_dessin := 0.0
static func _mo(o: float) -> String: return ("%.1f Go" % (o / 1e9)).replace(".", ",") if o >= 1e9 else "%d Mo" % maxi(1, roundi(o / 1e6))
func _reste(o: float) -> String:
	if vit < 1e5: return ""
	var s := o / vit
	return ", encore %d min" % ceili(s / 60.0) if s > 70.0 else ", encore %d s" % maxi(1, roundi(s / 5.0) * 5)

func _demo() -> void:
	titre = "Mise à jour en cours"; texte = "1,4 Go sur 3,5 Go, encore 4 min"; part = 0.4
	for k in 20: await get_tree().process_frame
	await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_jpg("user://maj-demo.jpg", 0.92)
	get_tree().quit()

func _lire(c: String) -> Dictionary:
	if not FileAccess.file_exists(c): return {}
	var j = JSON.parse_string(FileAccess.get_file_as_string(c))
	return j if j is Dictionary else {}

func _chercher(etat: Dictionary, ici: int) -> Dictionary:
	var v := await _texte(ICI + "version.json?t=%d" % int(Time.get_unix_time_from_system()))
	if v.is_empty() or int(v.n) <= maxi(ici, int(etat.get("n", 0))): return etat
	if int(v.get("apk", 0)) > ici:
		titre = "Nouvelle appli à installer"
		texte = "Essai %d" % int(v.n)
		var fin := t + 6.0
		while t < fin and not passer: await get_tree().process_frame
		return etat
	# les gros fichiers d'abord, le code en dernier : rien n'est change tant que tout n'est pas la
	var emp_ := _lire("res://donnees/empreintes.json")
	var reste := []
	for nom in v.gros:
		if emp_.get(nom, "") != v.gros[nom].sha and not FileAccess.file_exists(DOS + String(v.gros[nom].sha) + ".bin"): reste.append(nom)
	var rang := 0
	# les tailles sont connues d'avance : une seule barre pour tout, et le temps qui reste
	total = float(v.code.get("o", 0))
	for nom in reste: total += float(v.gros[nom].get("o", 0))
	if total <= float(v.code.get("o", 0)) and reste.size(): total = 0.0
	for nom in reste:
		var g: Dictionary = v.gros[nom]
		var emp: String = g.sha
		rang += 1
		if not await _fichier(ICI + String(g.url), DOS + emp + ".tmp", emp, "Téléchargement %d sur %d" % [rang, reste.size() + 1]): return etat
		DirAccess.rename_absolute(DOS + emp + ".tmp", DOS + emp + ".bin")
	if not await _fichier(ICI + String(v.code.url), DOS + "code.tmp", v.code.sha, "Téléchargement %d sur %d" % [reste.size() + 1, reste.size() + 1]): return etat
	titre = "Installation"
	texte = ""
	DirAccess.rename_absolute(DOS + "code.tmp", DOS + "code.zip")
	var f := FileAccess.open(DOS + "etat.json", FileAccess.WRITE)
	f.store_string(JSON.stringify(v))
	f.close()
	return v

func _texte(u: String) -> Dictionary:
	var h := HTTPRequest.new()
	h.timeout = 6.0
	add_child(h)
	var fin := []
	h.request_completed.connect(func(a, b, _c, d): fin.append([a, b, d]))
	if h.request(u) != OK: return {}
	while fin.is_empty() and not passer: await get_tree().process_frame
	h.cancel_request()
	h.queue_free()
	if fin.is_empty() or fin[0][0] != HTTPRequest.RESULT_SUCCESS or fin[0][1] != 200: return {}
	var j = JSON.parse_string(fin[0][2].get_string_from_utf8())
	return j if j is Dictionary else {}

func _fichier(u: String, c: String, sha: String, quoi: String) -> bool:
	var h := HTTPRequest.new()
	h.download_file = c
	h.download_chunk_size = 262144
	add_child(h)
	var fin := []
	h.request_completed.connect(func(a, b, _c, _d): fin.append([a, b]))
	if h.request(u) != OK: return false
	titre = quoi
	var t0 := t; var o0 := 0.0
	while fin.is_empty() and not passer:
		var n := h.get_body_size()
		if total > 0.0:
			var la := float(h.get_downloaded_bytes())
			if t - t0 > 1.0:
				var q := (la - o0) / (t - t0)
				vit = q if vit == 0.0 else lerpf(vit, q, 0.25)
				t0 = t; o0 = la
			titre = "Mise à jour en cours"
			part = (deja + la) / total
			texte = "%s sur %s%s" % [_mo(deja + la), _mo(total), _reste(total - deja - la)]
			await get_tree().process_frame
			continue
		part = float(h.get_downloaded_bytes()) / n if n > 0 else 0.0
		texte = "%d Mo sur %d" % [h.get_downloaded_bytes() / 1000000, maxi(1, n / 1000000)] if n > 0 else ""
		await get_tree().process_frame
	if total > 0.0: deja += h.get_downloaded_bytes()
	else:
		part = -1.0
		texte = ""
	h.cancel_request()
	h.queue_free()
	if fin.is_empty() or fin[0][0] != HTTPRequest.RESULT_SUCCESS or fin[0][1] != 200: return false
	return FileAccess.get_sha256(c) == sha

## quitter pendant la recherche n'est pas un plantage
func _notification(n: int) -> void:
	if n in [NOTIFICATION_APPLICATION_PAUSED, NOTIFICATION_WM_GO_BACK_REQUEST, NOTIFICATION_WM_CLOSE_REQUEST] and FileAccess.file_exists(DOS + "essai"): DirAccess.remove_absolute(DOS + "essai")

func _input(e: InputEvent) -> void:
	if (e is InputEventScreenTouch or e is InputEventMouseButton) and e.pressed and bouton.has_point(make_input_local(e).position): passer = true

func _process(d: float) -> void:
	t += d
	queue_redraw()

var modulate_c := 1.0
func _al(c: Color) -> Color: return Color(c, c.a * modulate_c)
func _boite(r: Rect2, c: Color, ray: int, bord := Color.TRANSPARENT, ep := 0) -> void:
	var s := StyleBoxFlat.new()
	s.bg_color = _al(c)
	s.set_corner_radius_all(ray)
	s.set_border_width_all(ep)
	s.border_color = _al(bord)
	s.anti_aliasing = true
	draw_style_box(s, r)

func _draw() -> void:
	var z := get_viewport_rect().size
	# l'affiche, a droite, coupee comme sur l'accueil
	var a := Rect2(252, 0, z.x - 252, z.y)
	var ti := fond.get_size()
	var k := maxf(a.size.x / ti.x, a.size.y / ti.y)
	var co := a.size / k
	draw_texture_rect_region(fond, a, Rect2((ti - co) / 2, co))
	draw_rect(Rect2(0, 0, 252, z.y), CREME)
	draw_rect(Rect2(251, 0, 1, z.y), ENCRE)
	# le meme titre qu'a l'accueil : a cote du logo, loin du cadre meme en grand texte
	draw_texture_rect(logo, Rect2(18, 25, 50, 50), false)
	draw_string(P7, Vector2(78, 47), "GRAND", HORIZONTAL_ALIGNMENT_LEFT, -1, 27, VERT)
	draw_string(P7, Vector2(78, 74), "DÉPART", HORIZONTAL_ALIGNMENT_LEFT, -1, 27, VERT)
	draw_string(P4, Vector2(18, 99), "Cent ans de voyages, 1900 à 2000", HORIZONTAL_ALIGNMENT_LEFT, 226, 13, GRIS)
	if efface >= 1.0: return
	draw_set_transform(Vector2(0, 14.0 * efface))
	modulate_c = 1.0 - efface
	# le cadre de la mise a jour
	var r := Rect2(16, z.y - 164, 220, 148) if not ouvre else Rect2(16, z.y - 110, 220, 94)
	_boite(Rect2(r.position + Vector2(0, 3), r.size), Color(ENCRE, 0.18), 16)
	_boite(r, Color.WHITE, 16, ENCRE, 2)
	draw_string(P6, r.position + Vector2(16, 30), titre, HORIZONTAL_ALIGNMENT_LEFT, 190, 14, _al(ENCRE))
	draw_string(P4, r.position + Vector2(16, 50), texte if texte else "Un instant…", HORIZONTAL_ALIGNMENT_LEFT, 190, 12, _al(GRIS))
	var b := Rect2(r.position + Vector2(16, 62), Vector2(188, 12))
	_boite(b, Color("e6dfca"), 6)
	a_dessin = lerpf(a_dessin, maxf(part, 0.0), 0.12)
	if part >= 0.0: _boite(Rect2(b.position, Vector2(maxf(12.0, b.size.x * a_dessin), 12)), Color("e2b04a"), 6)
	else: _boite(Rect2(b.position + Vector2((0.5 - 0.5 * cos(t * 2.6)) * (b.size.x - 46.0), 0), Vector2(46, 12)), Color("e2b04a"), 6)
	if ouvre: return
	bouton = Rect2(r.position + Vector2(16, 92), Vector2(188, 40))
	_boite(bouton, VERT, 12, ENCRE, 2)
	draw_string(P6, bouton.position + Vector2(0, 25), "Jouer sans attendre", HORIZONTAL_ALIGNMENT_CENTER, 188, 14, _al(CREME))
