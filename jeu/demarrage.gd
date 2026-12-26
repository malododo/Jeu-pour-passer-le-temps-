extends Control
## Demarrage : cherche une mise a jour, la telecharge, puis lance le jeu avec. Sans internet, le jeu part tel quel.
const ICI := "https://github.com/malododo/Jeu-pour-passer-le-temps-/releases/download/essai-godot/"
const DOS := "user://maj/"
var texte := "Grand Départ"
var part := -1.0
var police: Font

func _ready() -> void:
	set_anchors_preset(Control.PRESET_FULL_RECT)
	get_tree().root.content_scale_size = Vector2i(640, 430)
	police = load("res://polices/fira600.woff")
	DirAccess.make_dir_recursive_absolute(DOS)
	var etat := _lire(DOS + "etat.json")
	# la derniere mise a jour n'a pas tenu dix secondes : on revient a la version installee
	if FileAccess.file_exists(DOS + "essai"):
		print("MAJ abandonnee, retour a la version installee")
		_vider()
		etat = {}
	var ici := int(FileAccess.get_file_as_string("res://numero.txt"))
	if int(etat.get("n", 0)) <= ici and not etat.is_empty():
		_vider()
		etat = {}
	if not "--photos" in OS.get_cmdline_user_args(): etat = await _chercher(etat, ici)
	if not etat.is_empty() and FileAccess.file_exists(DOS + "code.zip"):
		var f := FileAccess.open(DOS + "essai", FileAccess.WRITE)
		f.store_string("1")
		f.close()
		if ProjectSettings.load_resource_pack(DOS + "code.zip", true): print("MAJ chargee ", etat.n)
		else: _vider()
	get_tree().change_scene_to_file("res://principal.tscn")

func _lire(c: String) -> Dictionary:
	if not FileAccess.file_exists(c): return {}
	var j = JSON.parse_string(FileAccess.get_file_as_string(c))
	return j if j is Dictionary else {}

func _vider() -> void:
	for f in DirAccess.get_files_at(DOS): DirAccess.remove_absolute(DOS + f)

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
	for nom in v.gros:
		var g: Dictionary = v.gros[nom]
		var emp: String = g.sha
		if _lire("res://donnees/empreintes.json").get(nom, "") == emp: continue
		if FileAccess.file_exists(DOS + emp + ".bin"): continue
		if not await _fichier(ICI + String(g.url), DOS + emp + ".tmp", emp, "Carte de France"): return etat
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
		queue_redraw()
		await get_tree().process_frame
	part = -1.0
	h.queue_free()
	if fin[0][0] != HTTPRequest.RESULT_SUCCESS or fin[0][1] != 200: return false
	return FileAccess.get_sha256(c) == sha

func _process(_d: float) -> void:
	queue_redraw()

func _draw() -> void:
	draw_rect(Rect2(Vector2.ZERO, size), Color("1f3b34"))
	var c := size / 2
	draw_string(police, Vector2(0, c.y - 24), "Grand Départ", HORIZONTAL_ALIGNMENT_CENTER, size.x, 34, Color("fbf7ec"))
	draw_string(police, Vector2(0, c.y + 14), texte + ("  %d %%" % int(part * 100) if part >= 0 else ""), HORIZONTAL_ALIGNMENT_CENTER, size.x, 15, Color("e2b04a"))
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
