extends Node3D
const Carte := preload("res://carte.gd")
const P_SON := preload("res://pieces.gd")
const NICE := Vector3(48150, 0, 37220)
var monde: Node3D
var cam: Camera3D
var soleil: DirectionalLight3D
var env: Environment
var ui: Control
var partie: Node
var barre: Control
var poste: Control
var lecons: Control
var cadre: Control
var panneaux: Node
var accueil: Control
var scene: Control
var li: Node3D
var outils: Node
var sons: Node
var temps: Control
var admin: Node
var bus: Node
var bords: Node3D
var jeton_bus := {}
const Cabine := preload("res://cabine.gd")
const P := preload("res://pieces.gd")
var mode := "carte"
var cible := Vector3(32800, 0, 22400)
var dist := 40000.0
var lacet := 0.0
var des: Node3D            # les endroits mal desservis
var incline := 0.0         # angle choisi avec deux doigts, en plus de celui de la distance
var geste := {}            # deux doigts : on incline, ou on zoome et tourne
const Neuf := preload("res://neuf.gd")
const Roues := preload("res://roues.gd")
const PAYS := preload("res://carte.gd")
const RouesAutos := preload("res://roues_autos.gd")
var corps_l := {}
var elan := Vector2.ZERO
var touche := []
var doigts := {}
var auto: VehicleBody3D
var vue_int := false
var hab: Node3D
var ai: Node
var auto_an := 1998
var teinte_auto := Color("f2ecdc")
const PEINTURES := ["#c8553f", "#2f5d8c", "#f2ecdc", "#3f7d5a", "#e2b04a", "#7fa8b4", "#8a3b34", "#d9cbb0", "#4a5a66", "#b7643a"]
var bouge := 0.0
var robot := false
var trafic: Node3D
var cam_p := Vector3.ZERO
var tic := 0
var papier := 0.0
var mer: MeshInstance3D
var ciel_m: ShaderMaterial
var traits_v := true
var attente_n := 0
var traits: MeshInstance3D
var der_cam := Vector3(1e9, 0, 0)
var cout := [0.0, 0.0, 0.0, 0.0]

func _ready() -> void:
	Engine.max_fps = 60
	get_tree().set_auto_accept_quit(false); get_tree().quit_on_go_back = false
	_reglages()
	monde = Node3D.new()
	monde.set_script(load("res://monde.gd"))
	add_child(monde)
	cam = Camera3D.new()
	cam.fov = 50
	cam.near = 0.3
	cam.far = 60000
	add_child(cam)
	traits = MeshInstance3D.new()
	var qm := QuadMesh.new()
	qm.size = Vector2(2, 2)
	traits.mesh = qm
	var tm := ShaderMaterial.new()
	tm.shader = load("res://traits.gdshader")
	tm.render_priority = 100
	traits.material_override = tm
	traits.extra_cull_margin = 16384
	traits.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	traits.position.z = -5
	cam.add_child(traits)
	soleil = DirectionalLight3D.new()
	soleil.rotation_degrees = Vector3(-48, 38, 0)
	soleil.light_color = Color(1.0, 0.90, 0.72)
	soleil.light_energy = 1.35
	soleil.shadow_enabled = true
	soleil.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS
	soleil.directional_shadow_max_distance = 170
	soleil.shadow_normal_bias = 2.2
	soleil.shadow_bias = 0.35
	soleil.shadow_blur = 1.2
	add_child(soleil)
	env = Environment.new()
	env.background_mode = Environment.BG_SKY
	var ciel := Sky.new()
	ciel_m = ShaderMaterial.new()
	var cm := ciel_m
	cm.shader = load("res://ciel.gdshader")
	ciel.sky_material = cm
	ciel.radiance_size = Sky.RADIANCE_SIZE_32
	ciel.process_mode = Sky.PROCESS_MODE_QUALITY
	env.sky = ciel
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color(0.90, 0.86, 0.84)
	env.ambient_light_energy = 0.60
	env.reflected_light_source = Environment.REFLECTION_SOURCE_DISABLED
	env.fog_enabled = true
	env.fog_light_color = Color(0.74, 0.86, 0.95)
	env.fog_density = 0.00002
	env.fog_sky_affect = 0.0
	env.tonemap_mode = Environment.TONE_MAPPER_LINEAR
	var we := WorldEnvironment.new()
	we.environment = env
	add_child(we)
	# la mer continue autour de la France
	mer = MeshInstance3D.new()
	var pl := PlaneMesh.new()
	pl.size = Vector2(300000, 300000)
	mer.mesh = pl
	mer.position = Vector3(32000, -6, 22000)
	var mm := StandardMaterial3D.new()
	# eclairee comme la mer du dedans : aucune ligne entre les deux
	mm.diffuse_mode = BaseMaterial3D.DIFFUSE_LAMBERT_WRAP
	mm.specular_mode = BaseMaterial3D.SPECULAR_DISABLED
	mm.roughness = 1.0
	mm.albedo_color = Color(0.012, 0.13, 0.215).linear_to_srgb()
	mer.material_override = mm
	mer.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(mer)
	trafic = Node3D.new()
	trafic.set_script(load("res://trafic.gd"))
	add_child(trafic)
	var cl := CanvasLayer.new()
	add_child(cl)
	ui = Control.new()
	ui.set_script(load("res://ecran.gd"))
	ui.jeu = self
	ui.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	cl.add_child(ui)
	# l'interface d'origine : partie, barres, cadres, accueil
	partie = Node.new()
	partie.set_script(load("res://partie.gd"))
	add_child(partie)
	partie.charger_reglages()
	temps = Control.new()
	temps.set_script(load("res://temps.gd"))
	temps.jeu = self
	cl.add_child(temps)
	cl.move_child(temps, 0)
	barre = Control.new()
	barre.set_script(load("res://barre.gd"))
	cadre = Control.new()
	cadre.set_script(load("res://cadre.gd"))
	panneaux = Node.new()
	panneaux.set_script(load("res://panneaux.gd"))
	panneaux.jeu = self
	panneaux.cadre = cadre
	barre.jeu = self
	li = Node3D.new()
	li.set_script(load("res://lignes.gd"))
	li.jeu = self
	li.pa = partie
	add_child(li)
	trafic.li = li
	partie.avant_sauver.connect(li.garder)
	bords = Node3D.new()
	bords.set_script(load("res://bords.gd"))
	bords.jeu = self
	add_child(bords)
	bus = Node.new()
	bus.set_script(load("res://bus_libre.gd"))
	bus.jeu = self
	add_child(bus)
	admin = Node.new()
	admin.set_script(load("res://admin.gd"))
	admin.jeu = self
	add_child(admin)
	sons = Node.new()
	sons.set_script(load("res://sons.gd"))
	sons.jeu = self
	add_child(sons)
	P_SON.son = func(): sons.jouer("click")
	partie.sonner = sons.jouer
	partie.niveau_gagne.connect(func():
		# jamais par-dessus un choix en cours
		await get_tree().create_timer(0.6).timeout
		if mode == "carte" and not cadre.visible and not "--photos" in OS.get_cmdline_user_args(): panneaux.niveau())
	outils = Node.new()
	outils.set_script(load("res://outils.gd"))
	outils.jeu = self
	outils.li = li
	outils.pa = partie
	add_child(outils)
	des = Node3D.new()
	des.set_script(load("res://desserte.gd"))
	des.jeu = self
	des.li = li
	add_child(des)
	add_child(panneaux)
	passage = Control.new()
	passage.set_script(load("res://passage.gd"))
	passage.jeu = self
	accueil = Control.new()
	accueil.set_script(load("res://accueil.gd"))
	accueil.jeu = self
	poste = Control.new()
	poste.set_script(load("res://poste.gd"))
	poste.jeu = self
	cl.add_child(poste)
	cl.add_child(barre)
	cl.add_child(accueil)
	cl.add_child(cadre)
	scene = Control.new()
	scene.set_script(load("res://scene.gd"))
	scene.jeu = self
	cl.add_child(scene)
	lecons = Control.new()
	lecons.set_script(load("res://lecons.gd"))
	lecons.jeu = self
	cl.add_child(lecons)
	cl.add_child(passage)      # par-dessus tout
	for k in ["images", "traits", "qual", "taille", "eco", "txt", "imm"]: appliquer(k, partie.reglage(k, {"imm": true, "qual": "flu", "images": 60, "traits": true, "taille": taille, "eco": false, "txt": 1.0}[k]))
	P.au_toucher = func(): if partie.reglage("vibre", true): Input.vibrate_handheld(12)
	regler_traits(true)
	# un doigt compte aussi comme un appui de bouton. Dit ici : une mise a jour ne relit pas les reglages de l'appli
	Input.emulate_mouse_from_touch = true
	accueillir()
	Neuf.montrer(self, false)
	print("PILOTE ", RenderingServer.get_video_adapter_name())
	if "--photos" in OS.get_cmdline_user_args():
		var e := Node.new()
		e.set_script(load("res://essais.gd"))
		e.jeu = self
		add_child(e)

func sol_y(x: float, z: float) -> float:
	var q := PhysicsRayQueryParameters3D.create(Vector3(x, 900, z), Vector3(x, -60, z))
	var r := get_world_3d().direct_space_state.intersect_ray(q)
	return r.position.y if r else 0.0

func regler_traits(v: bool) -> void:
	# la lecture de la profondeur demande un rendu sans lissage multiple
	traits_v = v
	traits.visible = v
	get_viewport().msaa_3d = Viewport.MSAA_DISABLED if v and not qual_b else Viewport.MSAA_2X

## --- passages entre l'accueil et le jeu ---
var passage: Control
var deja := false          # une partie a deja ete ouverte : au demarrage, il n'y a rien derriere l'affiche
func accueillir() -> void:
	if deja: cadre.fermer(); await passage.entrer("Retour à l’accueil", "Ta partie est gardée.")
	if auto: carte()
	if partie.en_jeu:
		partie.g.camera = [cible.x, cible.z, dist, lacet]
		partie.quitter()
	cadre.fermer()
	mode = "accueil"
	barre.visible = false
	ui.visible = false
	accueil.menu()
	# rien a dessiner derriere l'affiche : le telephone reste froid
	var froid := func(): if mode == "accueil": get_viewport().disable_3d = true
	accueil.visible = true
	froid.call()
	if passage.actif: await passage.sortir(false)
	else: accueil.arriver()

func _entrer() -> void:
	mode = "carte"
	deja = true
	accueil.visible = false
	barre.visible = true
	ui.visible = true
	get_viewport().disable_3d = false
	der_cam = Vector3(1e9, 0, 0)
	barre.maj()

## la carte arrive en s'approchant doucement
func _approcher() -> void:
	if not accueil.doux: return
	var d := dist
	dist = d * 1.45
	var t := create_tween().set_ease(Tween.EASE_OUT).set_trans(Tween.TRANS_CUBIC)
	t.tween_property(self, "dist", d, 0.9)
	arrivee_t = t
var arrivee_t: Tween
## entre la carte, le volant et la cabine : la page couvre l'ecran jusqu'a ce que tout soit la
func voiler() -> void:
	passage.couvrir("En voiture !" if mode != "auto" and mode != "poste" else "Retour à la carte")
	passage.sortir()

func commencer(o: Dictionary) -> void:
	cadre.fermer()
	await passage.entrer(o.get("nom", "Nouvelle partie"))
	partie.nouvelle(o)
	li.reprendre()
	_entrer()
	for v in monde.infos.villes: if v[0] == "Paris": voir(v[1], v[2], 650.0)
	lacet = 0.5
	await passage.sortir()
	_approcher()
	if not partie.admin() and not partie.reglage("tuto", false) and not "--photos" in OS.get_cmdline_user_args():
		panneaux.tuto()
		await cadre.ferme
	var essai: bool = "--photos" in OS.get_cmdline_user_args()
	if not partie.reglage("lecons", false) and not essai and not partie.admin():
		partie.g.lecon = 0
		# les lecons ne se proposent que pour la toute premiere partie
		partie.poser_reglage("lecons", true)
	if o.mode == "histoire": panneaux.chapitre(0)
	elif partie.g.get("lecon", 99) > 7 and not partie.admin(): barre.dire("<b>Objectif</b> : crée ta première ligne. Lignes, puis Express.", 8.0)

var ouvre := false         # une partie est deja en train de s'ouvrir
func continuer(p := 0) -> void:
	if ouvre: return
	if not partie.reprendre(p): return
	var h_: float = (Time.get_unix_time_from_system() - float(partie.g.get("vu", 1e18))) / 3600.0
	var neuve: bool = partie.g.voies.any(func(v): return v.get("refaire", false))
	ouvre = true
	await passage.entrer(partie.g.nom, "%s, %s" % [partie.date(), "ta compagnie t’attend."])
	await _agrandie()
	ouvre = false
	li.reprendre()
	_entrer()
	if neuve: partie.sauver()
	var c: Array = partie.g.camera
	if c.size() == 4:
		voir(c[0], c[1], c[2])
		lacet = c[3]
	await passage.sortir()
	if h_ > 6.0 and h_ < 1e6: panneaux.absence(h_)

## la premiere fois qu'une partie s'ouvre sur la grande carte, ses voies sont retracees : on montre ou l'on en est
func _agrandie() -> void:
	while not li.re.pret or not li.rail.pret: OS.delay_msec(5)
	li.rail.ramener_gares()
	if li.rail.voies_a_refaire().is_empty(): return
	partie.en_jeu = false
	var t := P_SON.texte("", 14, 1, P_SON.V)
	t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	var c := PanelContainer.new()
	c.add_theme_stylebox_override("panel", P_SON.boite(P_SON.C, 14, P_SON.N, 2, 4, [18, 12, 18, 12]))
	c.add_child(P_SON.colonne([t, P_SON.texte("Une seule fois, pour cette partie", 12, 0, P_SON.S)], 3))
	accueil.add_child(c)
	c.set_anchors_and_offsets_preset(Control.PRESET_CENTER)
	c.grow_horizontal = Control.GROW_DIRECTION_BOTH; c.grow_vertical = Control.GROW_DIRECTION_BOTH
	await li.rail.refaire_voies(func(i, n): passage.but = 0.9 * (i + 1.0) / n; passage.sous = "Tes voies s’installent, %d sur %d" % [i + 1, n]; t.text = "La carte a grandi : tes voies s’y installent, %d sur %d" % [i + 1, n])
	c.queue_free()
	partie.en_jeu = true

func voir(x: float, z: float, d: float) -> void:
	vol = []
	cible = Vector3(x, hauteur(x, z), z)
	dist = d

## la derniere construction s'efface, comme si elle n'avait jamais eu lieu
func annuler() -> void:
	partie.annuler()
	outils.lacher()
	cadre.fermer()
	li.garder()
	li.reprendre()
	partie.change.emit()
	dire("Annulé et remboursé", "bon")

## mode photo : plus rien devant le decor, juste deux boutons discrets
var libre: Control
func photo_libre() -> void:
	if libre: return
	var ui_: Array = interface_visible()
	var v_: float = partie.vitesse
	for c in ui_: c.visible = false
	libre = PanelContainer.new()
	libre.add_theme_stylebox_override("panel", P_SON.boite(Color(P_SON.V, 0.86), 14, P_SON.N, 2, 4, [8, 6, 8, 6]))
	var fin := func():
		for c in ui_: c.visible = true
		libre.queue_free()
		libre = null
		barre.maj()
	libre.add_child(P_SON.rangee([P_SON.bouton("Fermer", fin, 2), P_SON.bouton("Prendre la photo", func():
		libre.visible = false
		for k in 2: await get_tree().process_frame
		await RenderingServer.frame_post_draw
		li.car.derniere = get_viewport().get_texture().get_image()
		li.car.derniere.convert(Image.FORMAT_RGB8)
		var h := Time.get_datetime_dict_from_system()
		li.car._garder("Grand Depart %02d-%02d %02dh%02dm%02d.jpg" % [h.day, h.month, h.hour, h.minute, h.second], "Photo rangée")
		if libre: libre.visible = true)], 8))
	cadre.get_parent().add_child(libre)
	libre.set_anchors_and_offsets_preset(Control.PRESET_CENTER_BOTTOM, Control.PRESET_MODE_MINSIZE, 12)
	libre.grow_horizontal = Control.GROW_DIRECTION_BOTH
	libre.grow_vertical = Control.GROW_DIRECTION_BEGIN

## le plan de ton reseau, en image dans la galerie : de la, on le partage comme une photo
func photo_plan() -> void:
	cadre.fermer()
	partie.poser_reglage("plan", true)
	voir(PAYS.W * 0.5, PAYS.H * 0.5, PAYS.W * 0.635)
	for k in 90: await get_tree().process_frame
	var ui_: Array = [barre, cadre].filter(func(c): return c.visible)
	for c in ui_: c.visible = false
	for k in 3: await get_tree().process_frame
	await RenderingServer.frame_post_draw
	li.car.derniere = get_viewport().get_texture().get_image()
	li.car.derniere.convert(Image.FORMAT_RGB8)
	for c in ui_: c.visible = true
	barre.maj()
	var h := Time.get_datetime_dict_from_system()
	li.car._garder("Plan du reseau %02d-%02d %02dh%02dm%02d.jpg" % [h.day, h.month, h.hour, h.minute, h.second], "Plan rangé dans tes photos")

## tout ce qui recouvre la 3D, cache le temps d'une photo
func interface_visible() -> Array: return [ui, barre, cadre].filter(func(c): return c.visible)
func nord() -> void:
	lacet = 0.0
	incline = 0.0
	bouge = 1.0

## petit message en bas de l'ecran
func dire(t: String, genre := "") -> void:
	if genre == "mal": sons.jouer("event")
	barre.message(t, genre)
func annonce(t: String) -> void: dire(t)

func appliquer(k: String, v) -> void:
	match k:
		"images", "eco":
			var n := 30 if partie.reglage("eco", false) else int(partie.reglage("images", 60))
			regler_images(n)
		"traits": regler_traits(v)
		"imm": monde.detaille = bool(v)
		"qual": regler_qualite(String(v))
		"taille": regler_taille(int(v))
		"txt": cadre.gros_texte = float(v)

## trois niveaux : le choix du joueur, jamais change tout seul
var omb := 1.0             # portee des ombres et des details
func regler_qualite(q: String) -> void:
	omb = {"flu": 1.0, "equ": 1.35, "beau": 1.8}.get(q, 1.0)
	if li and li.hrb: li.hrb.part = {"flu": 0.30, "equ": 0.65, "beau": 1.0}.get(q, 0.65); li.hrb.refaire(); li.chp.part = li.hrb.part; li.chp.vider()
	RenderingServer.directional_shadow_atlas_set_size({"flu": 2048, "equ": 3072, "beau": 4096}.get(q, 2048), true)
	soleil.shadow_blur = {"flu": 1.2, "equ": 1.4, "beau": 1.7}.get(q, 1.2)
	qual_b = q == "beau"
	regler_traits(traits_v)
var qual_b := false

var taille := 0
## reglages gardes sur le telephone d'une partie a l'autre
func _reglages() -> void:
	var c := ConfigFile.new()
	if not "--photos" in OS.get_cmdline_user_args() and c.load("user://reglages.cfg") == OK:
		taille = clampi(int(c.get_value("ecran", "taille", 0)), 0, 2)
	regler_taille(taille)

func garder() -> void:
	var c := ConfigFile.new()
	c.set_value("ecran", "taille", taille)
	c.set_value("ecran", "rapide", rapide)
	c.set_value("ecran", "traits", traits_v)
	c.save("user://reglages.cfg")

func regler_taille(t: int) -> void:
	taille = t
	get_tree().root.content_scale_size = Vector2i([560, 500, 450][t], [386, 345, 310][t])

var rapide := false
func regler_images(n: int) -> void:
	# 60 images fixes, plus frais ; ou plus vite, si l'ecran l'accepte
	rapide = n > 60
	Engine.max_fps = n
	if Engine.has_singleton("AndroidRuntime"):
		var a = Engine.get_singleton("AndroidRuntime")
		var act = a.getActivity()
		if act:
			var f := float(maxi(60, n))
			act.runOnUiThread(a.createRunnableFromGodotCallable(func(): act.getWindow().getDecorView().setRequestedFrameRate(f)))

## la ville la plus proche de l'endroit regarde
func ville() -> Array:
	var r := []
	var best := 1e18
	for v in monde.infos.villes:
		var d := Vector2(v[1] - cible.x, v[2] - cible.z).length() - float(v[4])
		if d < best:
			best = d
			r = v
	return r

## la camera glisse jusqu'a la ville touchee sur la carte
var vol := []
var elan_z := 0.0
var piste := []            # les derniers endroits du doigt : [quand, ou]
var elan_av := Vector2.ZERO
var deux := false          # ce geste a eu deux doigts : pas de lancee
var elan_l := 0.0
var der_glisse := 0
func aller(v: Array) -> void:
	# a l'autre bout du pays : la page de chargement, plutot qu'un vol au-dessus d'un paysage pas encore la
	if mode == "carte" and accueil.doux and not passage.actif and Vector2(cible.x - v[1], cible.z - v[2]).length() > 9000.0:
		await passage.entrer(str(v[0]))
		voir(v[1], v[2], clampf(float(v[4]) * 1.5, 420.0, 1600.0))
		await passage.sortir()
		return
	vol = [cible, dist, Vector3(v[1], 0, v[2]), clampf(float(v[4]) * 1.5, 420.0, 1600.0), 0.0]
	elan = Vector2.ZERO

func hauteur(x: float, z: float) -> float:
	# le vrai relief des qu'il est charge ; avant, une moyenne grossiere laissait la camera sous les montagnes
	if li and li.rail and li.rail.pret: return maxf(0.0, li.rail.haut(clampf(x, 0, Carte.W), clampf(z, 0, Carte.H)))
	var k = monde.tuiles.get(monde.cle(2, floori(clampf(x, 0, Carte.LX - 1.0) / 1024), floori(clampf(z, 0, Carte.LZ - 1.0) / 1024)))
	return clampf((k[0] + k[1]) * 0.5, 0, 400) if k else 0.0

func pente() -> float:
	var k := clampf(log(dist / 90.0) / log(200.0), 0.0, 1.0)
	return deg_to_rad(clampf(lerpf(38.0, 82.0, k) + incline, lerpf(12.0, 58.0, k), 88.0))

var vie := 0.0
## quitter ou changer d'appli n'est pas un plantage : la mise a jour deja telechargee reste
func _notification(n: int) -> void:
	if n in [NOTIFICATION_APPLICATION_PAUSED, NOTIFICATION_WM_GO_BACK_REQUEST, NOTIFICATION_WM_CLOSE_REQUEST] and FileAccess.file_exists("user://maj/essai"): DirAccess.remove_absolute("user://maj/essai")
	if n == NOTIFICATION_WM_GO_BACK_REQUEST: _retour()
	elif n == NOTIFICATION_WM_CLOSE_REQUEST: _fin()
## le bouton retour du telephone recule d'un pas : il ferme le cadre, lache l'outil, descend du vehicule, revient a l'accueil, puis quitte
func _retour() -> void:
	if passage == null or passage.actif or mode == "attente": return
	if cadre.visible:
		if li.chx.en_cours.is_empty() or panneaux.actuel != "evenement": cadre.fermer()          # une question attend sa reponse
	elif mode == "poste": poste.quitter()
	elif mode == "auto": carte()
	elif mode == "accueil": _fin()
	elif outils.outil != "": outils.lacher(); barre.dire(""); panneaux.rafraichir()
	else: accueillir()
## tout est sauve, puis l'appli s'arrete net : aucun message d'erreur du telephone a la fermeture
func _fin() -> void:
	if partie and partie.en_jeu: partie.sauver()
	if "--photos" in OS.get_cmdline_user_args(): get_tree().quit()
	else: OS.kill(OS.get_process_id())
var elan_auto := []
var pauses := 0
func _process(dt: float) -> void:
	# sous la terre, la mer du dehors ne noie plus les quais
	if mer: mer.position.y = -60.0 if cam.global_position.y < 6.0 and hauteur(cam.global_position.x, cam.global_position.z) > cam.global_position.y + 2.0 else -6.0
	# une seconde d'images sans plantage : la mise a jour est bonne. Avant, partir trop vite la faisait retelecharger
	if vie < 1.0:
		vie += minf(dt, 0.1)
		if vie >= 1.0 and FileAccess.file_exists("user://maj/essai"): 
			DirAccess.remove_absolute("user://maj/essai")
			var gardes: Array = monde.gros.values()
			for f in DirAccess.get_files_at("user://maj/"):
				if f.ends_with(".bin") and not ("user://maj/" + f) in gardes: DirAccess.remove_absolute("user://maj/" + f)
	if mode == "accueil": return
	bouge = maxf(0.0, bouge - dt)
	if not bords.lance and tic % 30 == 0:
		bords.R = li.rail
		bords.preparer()
	if mode == "carte":
		if doigts.is_empty() and vol.is_empty(): bords.freiner(dt)
		if doigts.is_empty() and elan.length() > 3.0:
			# la carte file sur sa lancee, puis ralentit longuement : un grand geste traverse la France
			var c0 := cible
			_glisser(elan * dt)
			elan *= exp(-(1.35 + 260.0 / (elan.length() + 120.0)) * dt)
			if cible.distance_to(c0) < 0.001: elan = Vector2.ZERO
			bouge = 1.0
		# le zoom et la rotation continuent un peu, puis se posent en douceur
		if doigts.size() < 2 and absf(elan_z) + absf(elan_l) > 0.02:
			dist = clampf(dist * exp(elan_z * dt), 70.0, 47000.0)
			lacet += elan_l * dt
			elan_z *= exp(-4.2 * dt)
			elan_l *= exp(-5.0 * dt)
			bouge = 1.0
		if vol.size():
			vol[4] = minf(1.0, vol[4] + dt / 1.1)
			var k := smoothstep(0.0, 1.0, vol[4])
			cible.x = lerpf(vol[0].x, vol[2].x, k)
			cible.z = lerpf(vol[0].z, vol[2].z, k)
			dist = exp(lerpf(log(vol[1]), log(vol[3]), k))
			bouge = 1.0
			if vol[4] >= 1.0: vol = []
		var p := pente()
		var h := hauteur(cible.x, cible.z) if dist < 6000 else 0.0
		cible.y = lerpf(cible.y, h, 1.0 - exp(-3.0 * dt))
		var d := Vector3(sin(lacet) * cos(p), sin(p), cos(lacet) * cos(p))
		cam.position = cible + d * dist
		# en montagne, la camera passe par-dessus la pente, jamais dessous
		if dist < 3000.0:
			var hc := hauteur(cam.position.x, cam.position.z) + 3.0 + dist * 0.06
			if cam.position.y < hc: cam.position.y = hc
		cam.near = clampf(dist * 0.02, 0.5, 200.0)
		cam.look_at(cible, Vector3(-sin(lacet), 0.001, -cos(lacet)) if p > 1.5 else Vector3.UP)
		cam.fov = 45
		env.fog_density = 0.0
		papier = smoothstep(7500.0, 10500.0, dist)
		RenderingServer.global_shader_parameter_set("papier", papier)
		mer.visible = papier < 0.5
		ciel_m.set_shader_parameter("papier", papier)
		traits.visible = traits_v and papier < 0.5
		soleil.directional_shadow_max_distance = clampf(dist * 1.9, 170, 520) * omb
		soleil.shadow_enabled = dist < 330.0 * omb
		if soleil.directional_shadow_mode != DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS: soleil.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS
	elif auto and mode == "auto":
		if papier > 0.0:
			papier = 0.0
			RenderingServer.global_shader_parameter_set("papier", 0.0)
			ciel_m.set_shader_parameter("papier", 0.0)
		traits.visible = traits_v
		_cam_auto(dt)
	elif mode == "poste":
		if papier > 0.0:
			papier = 0.0
			RenderingServer.global_shader_parameter_set("papier", 0.0)
			ciel_m.set_shader_parameter("papier", 0.0)
		traits.visible = traits_v
		env.fog_density = 0.00016
		poste.camera(dt)
	# le choix des morceaux de carte ne se refait que si la camera a vraiment bouge
	var t0 := Time.get_ticks_usec()
	tic += 1
	var cp := cam.global_position
	monde.portee = 1.0 if mode in ["auto", "poste", "attente"] else monde.PORTEE
	if tic % 4 == 0 and (cp.distance_to(der_cam) > maxf(4.0, cp.y * 0.02) or monde.occupe() or tic % 60 == 0):
		der_cam = cp
		monde.suivre(cp)
	# un morceau pret est pose a chaque image : une ville entiere arrive quatre fois plus vite
	elif monde.file_pretes.size(): monde._prendre()
	var t1 := Time.get_ticks_usec()
	if tic % 2 == 0 and mode != "attente": monde.details(cp, 150.0 if mode == "carte" else 105.0)
	monde.noter("immeubles", t1)
	var t9 := Time.get_ticks_usec()
	monde.loin_deco = (520.0 if mode == "carte" else 270.0) * omb
	monde.pres_deco = (45.0 if mode == "carte" else 18.0) * omb
	monde.ombre_deco = (150.0 if mode == "carte" else 40.0) * omb
	cam.far = 60000.0 if mode == "carte" else 7000.0
	if tic % 4 == 1 and mode != "attente": monde.decor(cp)
	monde.monter(dt)
	monde.noter("decor", t9)
	var t2 := Time.get_ticks_usec()
	trafic.suivre(auto.global_position if mode == "auto" and auto else cible, dist if mode == "carte" else 60.0, dt)
	var t3 := Time.get_ticks_usec()
	cout[0] += t1 - t0; cout[1] += t2 - t1; cout[2] += t3 - t2; cout[3] += 1.0

var glisse: Node3D
var cam_cap := 0.0
var cam_h := 0.0
var cam_r := 0.0
func _cam_auto(dt: float) -> void:
	var v: float = auto.vitesse()
	var ici: Transform3D = auto.voir()
	var b := ici.basis
	soleil.shadow_enabled = true
	# au volant : une seule carte d'ombres, serree autour de l'auto. Le reste du decor n'est plus dessine trois fois.
	soleil.directional_shadow_max_distance = 95.0 * omb
	if soleil.directional_shadow_mode != DirectionalLight3D.SHADOW_ORTHOGONAL: soleil.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL
	cam.near = 0.12
	env.fog_density = 0.00022
	cam.fov = lerpf(cam.fov, 58.0 + clampf(v / 45.0, 0.0, 1.0) * 14.0 - (hab.zoom if vue_int and hab and is_instance_valid(hab) else 0.0), 1.0 - exp((-9.0 if vue_int else -3.0) * dt))
	if vue_int:
		if hab == null or not is_instance_valid(hab):
			hab = Node3D.new()
			var gb: String = Cabine.genre_de(li.fiches[bus.v.v], false, false) if bus.en_cours() else ""
			hab.set_script(load("res://cabine.gd" if gb else "res://habitacle.gd"))
			hab.jeu = self
			hab.auto = auto
			auto.porte.add_child(hab)
			if gb:
				hab.position = Vector3(0, 0.62, auto.fiche.lon - 1.62)
				hab.preparer(gb, teinte_auto)
			else:
				hab.preparer(auto_an, teinte_auto)
				ai.miroirs(hab, hab.ouverte)
		hab.visible = true
		auto.corps.visible = false
		hab.avancer(dt)
		cam.near = 0.05
		cam.global_transform = hab.camera()
		cam_p = Vector3.ZERO
		return
	auto.corps.visible = true
	if hab and is_instance_valid(hab): hab.visible = false
	var av := b.z
	av.y = 0
	av = av.normalized()
	var lo: float = maxf(0.0, auto.fiche.get("lon", 2.0) - 2.6)
	# la camera est attachee a l'auto : elle recule un peu quand tu accelere, se rapproche au freinage et tourne avec un leger retard
	if cam_p == Vector3.ZERO: cam_cap = atan2(av.x, av.z); cam_h = ici.origin.y; cam_r = 0.0
	cam_cap = lerp_angle(cam_cap, atan2(av.x, av.z), 1.0 - exp(-(4.2 + absf(v) * 0.06) * dt))
	cam_h = lerpf(cam_h, ici.origin.y, 1.0 - exp(-9.0 * dt))
	cam_r = lerpf(cam_r, clampf(auto.acc.y * 0.10, -0.7, 0.8), 1.0 - exp(-2.6 * dt))
	var ax := Vector3(sin(cam_cap), 0, cos(cam_cap))
	cam_p = Vector3(ici.origin.x, cam_h, ici.origin.z) - ax * (5.7 + clampf(absf(v) * 0.022, 0.0, 1.0) + cam_r + lo * 1.5) + Vector3(0, 2.45 + lo * 0.55, 0)
	var de := ici.origin + Vector3(0, 1.4, 0)
	var q := PhysicsRayQueryParameters3D.create(de, cam_p)
	q.exclude = [auto.get_rid()]
	var r := get_world_3d().direct_space_state.intersect_ray(q)
	cam.position = r.position + (de - cam_p).normalized() * 0.3 if r else cam_p
	# on regarde dans le virage avant d'y etre
	cam.look_at(Vector3(ici.origin.x, cam_h + 1.2, ici.origin.z) + av * (3.0 + absf(v) * 0.09))

func conduire(p := Vector3(-1, 0, 0), dir := Vector3.ZERO) -> void:
	vol = []
	cadre.fermer()
	await passage.entrer("En voiture !")
	barre.visible = false
	if p.x < 0:
		var v := ville()
		var q: Array = trafic.depart(Vector3(v[1], 0, v[2]))
		p = q[0]; dir = q[1]
	mode = "attente"
	cible = p
	cam.position = p + Vector3(0, 60, 40)
	cam.look_at(p)
	ui.queue_redraw()
	var chr := func(n_: String, t_: int) -> void:
		var ms := Time.get_ticks_msec() - t_
		if ms > 700: print("  LENT ", n_, " ", ms, " ms, memoire ", OS.get_static_memory_usage() / 1000000, " Mo, ", monde.pire_nom, " ", int(monde.pire_ms)); monde.pire_ms = 0.0
	while true:
		var t0 := Time.get_ticks_msec()
		var ok_: bool = monde.charge() and monde.collisions(p, 0.0)
		chr.call("collisions", t0)
		if ok_: break
		t0 = Time.get_ticks_msec()
		# un seul point de vue : avant, la camera revenait sans cesse a l'ancienne auto et les deux endroits se volaient leurs morceaux
		monde.portee = 1.0
		monde.suivre(cam.global_position)
		chr.call("suivre", t0)
		t0 = Time.get_ticks_msec()
		await get_tree().process_frame
		chr.call("image", t0)
	# les vrais immeubles et le decor d'abord, le volant ensuite
	var n := 0
	var o := p + Vector3(0, 2.5, 0) - dir * 6.0
	var calmes := 0
	while calmes < 3 and n < 900:
		n += 1
		var t0 := Time.get_ticks_msec()
		monde.details(o, 150.0)
		chr.call("details", t0)
		monde.loin_deco = 330.0
		t0 = Time.get_ticks_msec()
		monde.decor(o)
		chr.call("decor", t0)
		t0 = Time.get_ticks_msec()
		calmes = 0 if monde.det_reste > 0 or monde.deco_n > 0 or monde.occupe() else calmes + 1
		await get_tree().process_frame
		chr.call("image 2", t0)
	attente_n = n
	var t1 := Time.get_ticks_msec()
	await get_tree().physics_frame
	await get_tree().physics_frame
	chr.call("physique", t1)
	trafic.degager(p)
	hab = null
	if auto: auto.free()
	auto = VehicleBody3D.new()
	auto.set_script(load("res://auto.gd"))
	# l'auto choisie au garage, a sa couleur
	var q := {}
	for a in li.sim.get("garage", []): if a.id == partie.g.get("auto15", "p206"): q = a
	var bus_: bool = jeton_bus.size() > 0
	if bus_: q = jeton_bus
	var ida: String = q.id if bus_ else "a_" + String(q.get("id", "p206"))
	var fo: Array = li.sim.formes[ida][0]
	var co := MeshInstance3D.new()
	add_child(co)
	remove_child(co)
	co.material_override = monde.mat_modele
	var RW: Array = RouesAutos.R.get(ida, [])
	if not corps_l.has(ida): corps_l[ida] = Roues.carrosserie(monde, fo, RW) if RW.size() else li._forme(ida, 0)
	RenderingServer.instance_set_base(co.get_instance(), corps_l[ida])
	var ab := AABB(Vector3(fo[5], fo[6], fo[7]), Vector3(fo[8] - fo[5], fo[9] - fo[6], fo[10] - fo[7]))
	co.custom_aabb = ab
	teinte_auto = Color(q.get("co", "#ffffff"))
	if teinte_auto == Color.WHITE: teinte_auto = Color(PEINTURES[(String(q.get("id", "")).hash() + int(partie.g.get("peinture", 0))) % PEINTURES.size()])
	var te := teinte_auto.srgb_to_linear() if String(q.get("co", "#ffffff")) == "#ffffff" else Color.WHITE
	if bus_: te = teinte_auto        # comme sur la carte
	co.set_instance_shader_parameter("teinte", Vector4(te.r, te.g, te.b, 1))
	co.set_instance_shader_parameter("fuseau", Vector4(0, 0, 1, 1))
	auto.preparer(co, ab, q)
	if bus_ and li.PLIS.has(ida.trim_prefix("b_")): auto.articuler(li.PLIS[ida.trim_prefix("b_")], fo[5])
	# le reservoir et la boue se retrouvent d'une fois sur l'autre
	if bus_: auto.plein = float(bus.v.get("plein", 1.0)); auto.sale = float(bus.v.get("sale", 0.0))
	else: auto.plein = float(partie.g.get("auto_plein", 1.0)); auto.sale = float(partie.g.get("auto_sale", 0.0))
	auto_an = int(q.get("y", 1998))
	auto.roues_vues(Roues.monter(co, RW, auto_an, monde.mat_modele))
	Roues.ouvrir(co, ida, RW, auto_an, monde.mat_modele)
	monde.mollir()
	if ab.size.x > 6.0:
		var li_: Array = _place_libre(p, dir, ab)
		p = li_[0]; dir = li_[1]
	auto.position = Vector3(p.x, p.y + 0.5, p.z)
	auto.rotation.y = atan2(dir.x, dir.z)
	auto.body_entered.connect(func(_b): auto.chocs += 1)
	add_child(auto)
	if ai and is_instance_valid(ai): ai.free()
	ai = Node.new()
	ai.set_script(load("res://aides.gd"))
	ai.jeu = self
	ai.auto = auto
	auto.add_child(ai)
	glisse = Node3D.new()
	glisse.set_script(load("res://glisse.gd"))
	glisse.jeu = self
	glisse.auto = auto
	auto.add_child(glisse)
	cam_p = Vector3.ZERO
	voiler()
	mode = "auto"
	barre.visible = false

## un bus est long : dans une rue etroite, on le pose un peu plus loin s'il touche une facade
func _place_libre(p: Vector3, dir: Vector3, ab: AABB) -> Array:
	var r: Dictionary = li.re.accrocher(p.x, p.z, 12.0)
	if r.is_empty(): return [p, dir]
	var q := PhysicsShapeQueryParameters3D.new()
	var b := BoxShape3D.new(); b.size = Vector3(ab.size.z + 0.1, ab.size.y * 0.5, ab.size.x + 0.4); q.shape = b
	var es := get_world_3d().direct_space_state
	var bon := [p, dir]; var moins := 99
	for s: float in [0.0, 3.0, -3.0, 6.0, -6.0, 10.0, -10.0, 15.0, -15.0, 21.0, -21.0, 28.0, -28.0, 36.0, -36.0]:
		var x: float = r.s + s
		if x < 0.0 or x > li.re.longueur(r.e): continue
		var z: Dictionary = li.re.place(r.e, x)
		var d: Vector3 = z.dir if z.dir.dot(dir) >= 0.0 else -z.dir
		for c: float in [1.5, 0.6]:
			var o: Vector3 = z.p + Vector3(-d.z, 0, d.x) * c
			q.transform = Transform3D(Basis(Vector3.UP, atan2(d.x, d.z)), o + Vector3(0, ab.size.y * 0.72, 0))
			var n := es.intersect_shape(q, 8).size()
			if n == 0: return [o, d]
			if n < moins: moins = n; bon = [o, d]
	return bon

## un trajet a suivre jusqu'a l'endroit choisi, sur la petite carte et sur la route
var dernier := Vector3(-1, 0, 0)
func guider(p: Vector3, n: String) -> void:
	if auto == null or ai == null: return
	if ai.tracer(p, n): dire("Suis les flèches jusqu’à " + n if n else "Suis les flèches")
	else: dire("Aucune route ne va jusque-là", "mal")

## partir de n'importe quel point du pays : la rue la plus proche, dans le bon sens
## l'endroit touche devient le point de depart de l'auto
func _depart_ici(e: Vector2) -> bool:
	if panneaux.actuel != "depart_auto": return false
	var p: Vector3 = outils._sol(e)
	if p != Vector3.INF: conduire_a(p)
	return true
func conduire_a(p: Vector3) -> void:
	if auto: dernier = auto.global_position
	var q: Array = trafic.depart(p)
	if q.is_empty(): dire("Aucune route par ici", "mal"); return
	conduire(q[0], q[1])

func carte() -> void:
	if mode in ["auto", "poste"]: voiler()
	barre.visible = partie.en_jeu
	barre.maj.call_deferred()
	if auto:
		cible = auto.global_position
		dernier = cible
		if not bus.en_cours(): partie.g.auto_plein = snappedf(auto.plein, 0.01); partie.g.auto_sale = snappedf(auto.sale, 0.01)
		bus.quitter()
		dist = 420
		auto.queue_free()
		auto = null
	mode = "carte"

func _physics_process(_d: float) -> void:
	if mode == "auto" and auto:
		monde.collisions(auto.global_position, 0.0)
		monde.durcir(auto.global_position, [auto.global_transform, auto.demi.x, auto.demi.y])
		# le sol n'est pas encore charge devant : l'auto attend une fraction de seconde au lieu de tomber
		var tient: bool = monde.porte(auto.global_position) and monde.porte(auto.global_position + auto.linear_velocity * 0.25)
		if auto.freeze == tient:
			if not tient: elan_auto = [auto.linear_velocity, auto.angular_velocity]
			auto.freeze = not tient
			if tient and elan_auto.size():
				auto.linear_velocity = elan_auto[0]
				auto.angular_velocity = elan_auto[1]
			if not tient: pauses += 1

func _glisser(d: Vector2) -> void:
	var e := dist * 2.0 * tan(deg_to_rad(cam.fov) / 2.0) / get_viewport().get_visible_rect().size.y
	var a := Vector2(d.x, d.y / maxf(0.5, sin(pente()))).rotated(-lacet) * e
	cible.x = clampf(cible.x - a.x, 0, Carte.W)
	cible.z = clampf(cible.z - a.y, 0, Carte.H)

func _unhandled_input(e: InputEvent) -> void:
	if mode != "carte": return
	if e is InputEventScreenTouch:
		if e.pressed and doigts.is_empty() and outils.saisir(e.position):
			touche = []; elan = Vector2.ZERO
			return
		if outils.tire.size():
			if not e.pressed: outils.poser_tire()
			return
		if e.pressed:
			doigts[e.index] = e.position
			# un nouveau geste dans le meme sens s'ajoute a la lancee d'avant
			elan_av = elan if doigts.size() == 1 else Vector2.ZERO
			piste = [[Time.get_ticks_msec(), e.position]]
			elan = Vector2.ZERO
			elan_z = 0.0
			elan_l = 0.0
			vol = []
			geste = {}
			touche = [e.position, Time.get_ticks_msec()] if doigts.size() == 1 else []
		else:
			doigts.erase(e.index)
			# le doigt s'est arrete avant de se lever : rien ne glisse
			var tard: bool = Time.get_ticks_msec() - der_glisse > 90
			if tard: elan_z = 0.0; elan_l = 0.0
			# la vitesse du doigt, mesuree sur ses cent dernieres millisecondes : celle du systeme retombe a zero au moment ou il se leve
			elan = Vector2.ZERO
			if doigts.is_empty() and not tard and absf(elan_z) < 0.4 and not deux:
				piste = piste.filter(func(q): return Time.get_ticks_msec() - q[0] < 130)
				if piste.size() > 1 and piste[-1][0] > piste[0][0]:
					elan = (piste[-1][1] - piste[0][1]) / (piste[-1][0] - piste[0][0]) * 1000.0
					if elan.length() < 60.0: elan = Vector2.ZERO
					elif elan_av.length() > 100.0 and elan.normalized().dot(elan_av.normalized()) > 0.7: elan += elan.normalized() * elan_av.length() * 0.75
					elan = elan.limit_length(9000.0)
			if doigts.is_empty(): deux = false
			geste = {}
			if touche.size() and e.position.distance_to(touche[0]) < 12.0 and Time.get_ticks_msec() - touche[1] < 400 and not _depart_ici(e.position) and not outils.toucher(e.position): ui.toucher(e.position)
			touche = []
		bouge = 2.0
	elif e is InputEventScreenDrag and outils.tire.size():
		outils.tirer(e.position)
		bouge = 2.0
	elif e is InputEventScreenDrag and doigts.has(e.index):
		bouge = 2.0
		var dt_ := maxf(0.004, (Time.get_ticks_msec() - der_glisse) / 1000.0)
		der_glisse = Time.get_ticks_msec()
		if doigts.size() == 1:
			_glisser(e.relative)
			piste.append([Time.get_ticks_msec(), e.position])
			if piste.size() > 24: piste.pop_front()
		elif doigts.size() == 2:
			var o: Vector2 = Vector2.ZERO
			for k in doigts: if k != e.index: o = doigts[k]
			var a: Vector2 = doigts[e.index] - o
			var b: Vector2 = e.position - o
			# les deux doigts montent ou descendent ensemble : la vue s'incline
			geste[e.index] = geste.get(e.index, Vector2.ZERO) + e.relative
			geste.ec = geste.get("ec", 0.0) + b.length() - a.length()
			geste.an = geste.get("an", 0.0) + a.angle_to(b)
			var K := doigts.keys()
			if not geste.has("quoi") and geste.has(K[0]) and geste.has(K[1]):
				var g0: Vector2 = geste[K[0]]; var g1: Vector2 = geste[K[1]]
				if absf(geste.ec) > 26.0 or absf(geste.an) > 0.16: geste.quoi = "zoom"
				elif g0.y * g1.y > 0.0 and minf(absf(g0.y), absf(g1.y)) > 9.0 and absf(g0.y + g1.y) > absf(g0.x + g1.x) * 1.4: geste.quoi = "incline"
			if geste.get("quoi", "") == "incline":
				var bas_ := pente()
				incline = clampf(incline + e.relative.y * 0.14, -70.0, 50.0)
				# arrive au bout, l'angle ne continue pas a s'accumuler
				if is_equal_approx(bas_, pente()): incline -= e.relative.y * 0.14
				doigts[e.index] = e.position
				return
			if a.length() > 10 and b.length() > 10:
				dist = clampf(dist * a.length() / b.length(), 70.0, 47000.0)
				lacet += a.angle_to(b)
				elan_z = clampf(lerpf(elan_z, log(a.length() / b.length()) / dt_, 0.35), -5.0, 5.0)
				elan_l = clampf(lerpf(elan_l, a.angle_to(b) / dt_, 0.3), -3.0, 3.0)
			deux = true
			_glisser(e.relative * 0.5)
			elan = Vector2.ZERO
		doigts[e.index] = e.position
	elif e is InputEventMouseButton and e.pressed:
		if e.button_index == MOUSE_BUTTON_WHEEL_UP: dist = maxf(70, dist * 0.9)
		if e.button_index == MOUSE_BUTTON_WHEEL_DOWN: dist = minf(24000, dist * 1.1)

func _exit_tree() -> void: P_SON.fermer()
