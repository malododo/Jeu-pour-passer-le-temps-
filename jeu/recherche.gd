extends Node2D
## Cherche une mise a jour, la telecharge, puis lance le jeu avec. Sans internet, le jeu part tel quel.
const ICI := "https://github.com/malododo/Jeu-pour-passer-le-temps-/releases/download/essai-godot/"
const DOS := "user://maj/"
var texte := "Grand Départ"
var part := -1.0
var police: Font

func _ready() -> void:
	RenderingServer.set_default_clear_color(Color("1f3b34"))
	get_tree().root.content_scale_size = Vector2i(560, 386)
	police = load("res://polices/fira600.woff")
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
	get_tree().change_scene_to_file("res://principal.tscn")

func _lire(c: String) -> Dictionary:
	if not FileAccess.file_exists(c): return {}
	var j = JSON.parse_string(FileAccess.get_file_as_string(c))
	return j if j is Dictionary else {}

func _chercher(etat: Dictionary, ici: int) -> Dictionary:
	texte = "Recherche de mise à jour…"
	var v := await _texte(ICI + "version.json?t=%d" % int(Time.get_unix_time_from_system()))
	if v.is_empty() or int(v.n) <= maxi(ici, int(etat.get("n", 0))): return etat
	if int(v.get("apk", 0)) > ici:
		texte = "Une nouvelle appli est à installer (essai %d)" % int(v.n)
		queue_redraw()
		await get_tree().create_timer(3.0).timeout
		return etat
	# les gros fichiers d'abord, le code en dernier : rien n'est change tant que tout n'est pas la
	var reste := []
	for nom in v.gros:
		if _lire("res://donnees/empreintes.json").get(nom, "") != v.gros[nom].sha and not FileAccess.file_exists(DOS + String(v.gros[nom].sha) + ".bin"): reste.append(nom)
	var rang := 0
	for nom in v.gros:
		var g: Dictionary = v.gros[nom]
		var emp: String = g.sha
		if _lire("res://donnees/empreintes.json").get(nom, "") == emp: continue
		if FileAccess.file_exists(DOS + emp + ".bin"): continue
		rang += 1
		if not await _fichier(ICI + String(g.url), DOS + emp + ".tmp", emp, "Téléchargement %d sur %d" % [rang, reste.size()]): return etat
		DirAccess.rename_absolute(DOS + emp + ".tmp", DOS + emp + ".bin")
	if not await _fichier(ICI + String(v.code.url), DOS + "code.tmp", v.code.sha, "Mise à jour %d" % int(v.n)): return etat
	DirAccess.rename_absolute(DOS + "code.tmp", DOS + "code.zip")
	var f := FileAccess.open(DOS + "etat.json", FileAccess.WRITE)
	f.store_string(JSON.stringify(v))
	f.close()
	return v

func _texte(u: String) -> Dictionary:
	var h := HTTPRequest.new()
	h.timeout = 6.0
	add_child(h)
	if h.request(u) != OK: return {}
	var r: Array = await h.request_completed
	h.queue_free()
	if r[0] != HTTPRequest.RESULT_SUCCESS or r[1] != 200: return {}
	var j = JSON.parse_string(r[3].get_string_from_utf8())
	return j if j is Dictionary else {}

func _fichier(u: String, c: String, sha: String, quoi: String) -> bool:
	var h := HTTPRequest.new()
	h.download_file = c
	h.download_chunk_size = 262144
	add_child(h)
	var fin := []
	h.request_completed.connect(func(a, b, _c, _d): fin.append([a, b]))
	if h.request(u) != OK: return false
	texte = quoi
	while fin.is_empty():
		var t := h.get_body_size()
		part = float(h.get_downloaded_bytes()) / t if t > 0 else 0.0
		if t > 5000000: texte = "%s : %d Mo sur %d" % [quoi, h.get_downloaded_bytes() / 1000000, t / 1000000]
		queue_redraw()
		await get_tree().process_frame
	part = -1.0
	h.queue_free()
	if fin[0][0] != HTTPRequest.RESULT_SUCCESS or fin[0][1] != 200: return false
	return FileAccess.get_sha256(c) == sha

func _process(_d: float) -> void:
	queue_redraw()

func _draw() -> void:
	# toujours la taille reelle de l'ecran
	var size := get_viewport_rect().size
	draw_rect(Rect2(-position, size), Color("1f3b34"))
	var c := size / 2
	draw_string(police, Vector2(0, c.y - 24), "Grand Départ", HORIZONTAL_ALIGNMENT_CENTER, size.x, 34, Color("fbf7ec"))
	draw_string(police, Vector2(0, c.y + 14), texte, HORIZONTAL_ALIGNMENT_CENTER, size.x, 15, Color("e2b04a"))
	if part >= 0:
		var r := Rect2(c.x - 130, c.y + 34, 260, 12)
		var s := StyleBoxFlat.new()
		s.set_corner_radius_all(6)
		s.bg_color = Color("14251f")
		draw_style_box(s, r)
		var s2 := StyleBoxFlat.new()
		s2.set_corner_radius_all(6)
		s2.bg_color = Color("e2b04a")
		draw_style_box(s2, Rect2(r.position, Vector2(maxf(12, r.size.x * part), 12)))
