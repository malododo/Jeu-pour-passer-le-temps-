extends Node
## Tout premier fichier lance : il charge la derniere mise a jour deja telechargee, puis laisse la place.
const DOS := "user://maj/"

func _ready() -> void:
	RenderingServer.set_default_clear_color(Color("1f3b34"))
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
	if not etat.is_empty() and FileAccess.file_exists(DOS + "code.zip"):
		var f := FileAccess.open(DOS + "essai", FileAccess.WRITE)
		f.store_string("1")
		f.close()
		if ProjectSettings.load_resource_pack(DOS + "code.zip", true): print("MAJ chargee ", etat.n)
		else: _vider()
	get_tree().change_scene_to_file.call_deferred("res://recherche.tscn")

func _lire(c: String) -> Dictionary:
	if not FileAccess.file_exists(c): return {}
	var j = JSON.parse_string(FileAccess.get_file_as_string(c))
	return j if j is Dictionary else {}

## les gros fichiers restent : ils sont controles un par un et evitent de tout retelecharger
func _vider() -> void:
	for f in DirAccess.get_files_at(DOS):
		if not f.ends_with(".bin"): DirAccess.remove_absolute(DOS + f)
