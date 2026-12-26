extends Control
## Ecran : pilule de mesures, boutons ronds, commandes de l'auto. Formes arrondies partout.
var jeu: Node3D
var temps := []
var pire := 0.0
var gels := 0
var mini := 999.0
var fps := 0.0
var t_aff := 0.0
var chaleur := ""
var depart := 0
var android
var pouce := {}
var zones := {}
const CREME := Color("fff8ea")
const ENCRE := Color("27364a")
const ROUGE := Color("e0552b")
var police: Font
var styles := {}
var im := 0

func _ready() -> void:
	mouse_filter = MOUSE_FILTER_IGNORE
	police = ThemeDB.fallback_font
	depart = Time.get_ticks_msec()
	if Engine.has_singleton("AndroidRuntime"): android = Engine.get_singleton("AndroidRuntime")

func _process(dt: float) -> void:
	temps.append(dt)
	if temps.size() > 60: temps.pop_front()
	var s := 0.0
	for t in temps: s += t
	fps = temps.size() / maxf(s, 0.001)
	if Time.get_ticks_msec() - depart > 8000 and jeu.mode != "attente":
		if dt > 0.1:
			gels += 1
			pire = maxf(pire, dt)
		if temps.size() == 60: mini = minf(mini, fps)
	t_aff -= dt
	if t_aff <= 0:
		t_aff = 3.0
		_chaleur()
	im += 1
	if im % 3 == 0 or jeu.mode == "carte": queue_redraw()
	if jeu.auto and jeu.mode == "auto" and not jeu.robot: _conduite()

func _chaleur() -> void:
	if not android: return
	var c = android.getApplicationContext()
	if c == null: return
	var fi = JavaClassWrapper.wrap("android.content.IntentFilter")
	var i = fi.IntentFilter("android.intent.action.BATTERY_CHANGED")
	var r = c.registerReceiver(null, i)
	if r:
		var t: int = r.getIntExtra("temperature", -1)
		if t > 0: chaleur = "%.1f °C" % (t / 10.0)

func _boite(r: Rect2, c: Color, ray: float, bord := Color.TRANSPARENT, e := 0) -> void:
	var cl := [c, int(ray), bord, e]
	if styles.has(cl):
		draw_style_box(styles[cl], r)
		return
	var s := StyleBoxFlat.new()
	if styles.size() < 60: styles[cl] = s
	s.bg_color = c
	s.set_corner_radius_all(int(ray))
	s.corner_detail = 12
	s.anti_aliasing = true
	if e:
		s.border_color = bord
		s.set_border_width_all(e)
	s.shadow_color = Color(0.1, 0.15, 0.2, 0.22)
	s.shadow_size = 5
	s.shadow_offset = Vector2(0, 2)
	draw_style_box(s, r)

func _txt(p: Vector2, t: String, n: int, c: Color, centre := false) -> void:
	var l := police.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, n).x
	draw_string(police, p - Vector2(l / 2 if centre else 0.0, -n * 0.36), t, HORIZONTAL_ALIGNMENT_LEFT, -1, n, c)

func _bouton(id: String, r: Rect2, t: String, plein := false) -> void:
	zones[id] = r
	_boite(r, ROUGE if plein else CREME, r.size.y / 2, ENCRE, 0 if plein else 2)
	_txt(r.get_center(), t, 17, CREME if plein else ENCRE, true)

func _draw() -> void:
	zones.clear()
	var L := size.x
	var H := size.y
	if jeu.mode == "carte": _villes()
	_boite(Rect2(L / 2 - 112, 10, 224, 34), CREME, 17, ENCRE, 2)
	_txt(Vector2(L / 2, 27), "%d fps" % roundi(fps) + ("   " + chaleur if chaleur else ""), 17, ENCRE, true)
	_boite(Rect2(L / 2 - 112, 49, 224, 26), Color(ENCRE, 0.78), 13)
	_txt(Vector2(L / 2, 62), "mini %s   blocages %d%s" % [str(roundi(mini)) if mini < 900 else "-", gels, "   (%d ms)" % roundi(pire * 1000) if gels else ""], 13, CREME, true)
	if jeu.mode == "carte":
		_bouton("traits", Rect2(L - 154, 12, 130, 40), "Traits : " + ("oui" if jeu.traits.visible else "non"))
		_bouton("nice", Rect2(L - 214, H - 62, 190, 44), "Conduire à Nice", true)
		_bouton("france", Rect2(24, H - 62, 130, 44), "France")
		_bouton("paris", Rect2(164, H - 62, 100, 44), "Paris")
		_bouton("vnice", Rect2(274, H - 62, 100, 44), "Nice")
	elif jeu.mode == "attente":
		_boite(Rect2(L / 2 - 130, H / 2 - 30, 260, 60), CREME, 30, ENCRE, 2)
		_txt(Vector2(L / 2, H / 2), "Préparation du quartier…", 18, ENCRE, true)
	elif jeu.auto:
		_bouton("carte", Rect2(24, 12, 100, 40), "Carte")
		_bouton("vue", Rect2(134, 12, 90, 40), "Vue")
		_bouton("traits", Rect2(L - 290, 12, 130, 40), "Traits : " + ("oui" if jeu.traits.visible else "non"))
		_bouton("relever", Rect2(L - 150, 12, 126, 40), "Remettre")
		var a = jeu.auto
		var c := Vector2(130, H - 125)
		zones.volant = Rect2(c - Vector2(120, 120), Vector2(240, 240))
		draw_arc(c, 82, 0, TAU, 64, ENCRE, 23, true)
		draw_arc(c, 82, 0, TAU, 64, Color("e9dcc0"), 16, true)
		var ang: float = a.volant * 2.0
		for k in 3:
			var d := Vector2.UP.rotated(ang + PI + (k - 1) * 1.9)
			draw_line(c, c + d * 76, ENCRE, 15, true)
		draw_circle(c, 25, ENCRE, true, -1, true)
		draw_circle(c, 17, ROUGE, true, -1, true)
		_boite(Rect2(L - 112, H - 190, 84, 160), CREME if a.gaz < 0.1 else Color("bfe3a6"), 26, ENCRE, 3)
		_txt(Vector2(L - 70, H - 110), "GAZ", 18, ENCRE, true)
		zones.gaz = Rect2(L - 125, H - 205, 125, 205)
		_boite(Rect2(L - 220, H - 130, 92, 100), CREME if a.frein < 0.1 else Color("f3a58c"), 26, ENCRE, 3)
		_txt(Vector2(L - 174, H - 80), "FREIN", 18, ENCRE, true)
		zones.frein = Rect2(L - 235, H - 150, 110, 150)
		_bouton("marche", Rect2(L - 220, H - 190, 92, 44), "Avant" if a.marche > 0 else "Arrière")
		_boite(Rect2(L / 2 - 62, H - 78, 124, 60), Color(ENCRE, 0.85), 24)
		_txt(Vector2(L / 2, H - 56), str(roundi(absf(a.vitesse()) * 3.6)), 30, CREME, true)
		_txt(Vector2(L / 2, H - 31), "km/h", 12, CREME, true)

func _villes() -> void:
	var c: Camera3D = jeu.cam
	var pris := []
	var n := 0
	var tmax := 0 if jeu.dist > 15000 else 1 if jeu.dist > 6500 else 2 if jeu.dist > 2500 else 3
	for q in jeu.monde.infos.villes:
		var ti := int(q[3])
		if ti > maxi(1, tmax) or n > 34 or jeu.dist < 500: continue
		var p := Vector3(q[1], 20 + jeu.dist * 0.012, q[2])
		if c.is_position_behind(p): continue
		var e := c.unproject_position(p)
		if not Rect2(0, 80, size.x, size.y - 150).has_point(e): continue
		var t := 17 if ti == 0 else 15 if ti == 1 else 13
		var l := police.get_string_size(q[0], HORIZONTAL_ALIGNMENT_LEFT, -1, t).x + 18
		var r := Rect2(e - Vector2(l / 2, t * 0.8), Vector2(l, t * 1.6))
		var gene := false
		for o in pris:
			if o.intersects(r): gene = true; break
		if gene: continue
		pris.append(r.grow(3))
		n += 1
		_boite(r, CREME, r.size.y / 2)
		_txt(e, q[0], t, ENCRE, true)

func _conduite() -> void:
	var a = jeu.auto
	var g := 0.0; var f := 0.0; var vo := 0.0; var tenu := false
	for k in pouce:
		var q: Dictionary = pouce[k]
		if q.z == "gaz": g = 1.0
		elif q.z == "frein": f = 1.0
		elif q.z == "volant":
			tenu = true
			vo = clampf((q.p.x - q.o.x) / 85.0, -1.0, 1.0)
	if Input.is_key_pressed(KEY_UP): g = 1.0
	if Input.is_key_pressed(KEY_DOWN): f = 1.0
	a.gaz = move_toward(a.gaz, g, get_process_delta_time() * 3.0)
	a.frein = f
	a.volant = lerpf(a.volant, signf(vo) * pow(absf(vo), 1.3), 1.0 - exp((-14.0 if tenu else -9.0) * get_process_delta_time()))

func _input(e: InputEvent) -> void:
	if e is InputEventScreenTouch:
		if e.pressed:
			for id in ["nice", "france", "paris", "vnice", "carte", "vue", "relever", "marche", "traits"]:
				if zones.has(id) and zones[id].has_point(e.position):
					_action(id)
					get_viewport().set_input_as_handled()
					return
			for id in ["gaz", "frein", "volant"]:
				if zones.has(id) and zones[id].has_point(e.position):
					pouce[e.index] = {"z": id, "o": e.position, "p": e.position}
					get_viewport().set_input_as_handled()
					return
		else: pouce.erase(e.index)
	elif e is InputEventScreenDrag and pouce.has(e.index):
		pouce[e.index].p = e.position

func _action(id: String) -> void:
	match id:
		"nice": jeu.conduire()
		"france": jeu.cible = Vector3(16400, 0, 11200); jeu.dist = 21000; jeu.lacet = 0
		"paris": jeu.cible = Vector3(14000, 0, 5200); jeu.dist = 1500; jeu.lacet = 0
		"vnice": jeu.cible = jeu.NICE; jeu.dist = 900; jeu.lacet = 0
		"carte": jeu.carte()
		"traits": jeu.traits.visible = not jeu.traits.visible
		"vue": jeu.vue_int = not jeu.vue_int
		"marche":
			if absf(jeu.auto.vitesse()) < 2.0: jeu.auto.marche = -jeu.auto.marche
		"relever":
			var q: Array = jeu.trafic.depart(jeu.auto.global_position)
			jeu.trafic.degager(q[0])
			var a = jeu.auto
			a.linear_velocity = Vector3.ZERO
			a.angular_velocity = Vector3.ZERO
			a.global_transform = Transform3D(Basis(Vector3.UP, atan2(q[1].x, q[1].z)), q[0] + Vector3(0, 0.6, 0))
