extends Control
const Carte := preload("res://carte.gd")
const P := preload("res://pieces.gd")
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
const CREME := Color("fbf7ec")
const ENCRE := Color("14251f")
const VERT := Color("1f3b34")
const OR := Color("e2b04a")
const ROUGE := Color("c4431f")
const GAZ := Color("3f8f5b")
const FREIN := Color("a83a2c")
var police: Font
var fine: Font
var aide := 1.0
var conduit := 0.0
var styles := {}
var im := 0
var cause := ""

func _ready() -> void:
	mouse_filter = MOUSE_FILTER_IGNORE
	police = load("res://polices/fira600.woff")
	fine = load("res://polices/fira400.woff")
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
			cause = jeu.monde.pire_nom if jeu.monde.pire_ms > 25.0 else "dessin"
		if im % 30 == 0: jeu.monde.pire_ms = 0.0
		if temps.size() == 60: mini = minf(mini, fps)
	t_aff -= dt
	if t_aff <= 0:
		t_aff = 3.0
		_chaleur()
	im += 1
	if im % 3 == 0 or jeu.mode == "carte": queue_redraw()
	if jeu.auto and jeu.mode == "auto" and not jeu.robot: _conduite()
	_voile(dt)

## transparence des commandes, effacement quand on ne touche plus, et bords qui filent a grande vitesse
var flou: ColorRect
const VERTE := Color("1fa653")
var der_doigt := 0.0
func _voile(dt: float) -> void:
	var on: bool = jeu.mode == "auto" and jeu.auto != null and is_instance_valid(jeu.auto)
	var but := 1.0
	if on:
		but = float(jeu.partie.reglage("voile", 1.0))
		if pouce.size() or regard >= 0 or jeu.cadre.visible: der_doigt = 0.0
		else: der_doigt += dt
		if jeu.partie.reglage("efface", true) and der_doigt > 5.0 and conduit > 3.0: but *= 0.35
	self_modulate.a = move_toward(self_modulate.a, but, dt * (5.0 if but > self_modulate.a else 0.8))
	var v: float = absf(jeu.auto.vitesse()) if on else 0.0
	var f: float = clampf((v - 24.0) / 30.0, 0.0, 1.0) if jeu.partie.reglage("vitef", true) else 0.0
	if flou == null and f > 0.0:
		flou = ColorRect.new()
		var m := ShaderMaterial.new()
		m.shader = load("res://flou.gdshader")
		flou.material = m
		flou.show_behind_parent = true
		flou.mouse_filter = Control.MOUSE_FILTER_IGNORE
		flou.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
		add_child(flou)
	if flou:
		flou.visible = f > 0.02
		if flou.visible: (flou.material as ShaderMaterial).set_shader_parameter("force", f)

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

func _txt(p: Vector2, t: String, n: int, c: Color, centre := false, leger := false) -> void:
	var police := fine if leger else self.police
	if leger: draw_string_outline(police, p - Vector2(police.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, n).x / 2 if centre else 0.0, -n * 0.36), t, HORIZONTAL_ALIGNMENT_LEFT, -1, n, 4, Color(ENCRE, 0.7))
	var l := police.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, n).x
	draw_string(police, p - Vector2(l / 2 if centre else 0.0, -n * 0.36), t, HORIZONTAL_ALIGNMENT_LEFT, -1, n, c)

func _bouton(id: String, r: Rect2, t: String, plein := false) -> void:
	zones[id] = r
	_boite(r, ROUGE if plein else VERT, 10, ENCRE, 2)
	_txt(r.get_center(), t, 15, CREME, true)

func _rond(id: String, c: Vector2, ra := 21.0) -> void:
	zones[id] = Rect2(c - Vector2(ra + 5, ra + 5), Vector2(ra + 5, ra + 5) * 2)
	_boite(Rect2(c - Vector2(ra, ra), Vector2(ra, ra) * 2), Color(VERT, 0.88), ra, ENCRE, 2)

const Icones := preload("res://icones.gd")
func _icone(id: String, c: Vector2, ra: float, nom: String, fond := VERT, k := CREME, bat := false) -> void:
	zones[id] = Rect2(c - Vector2(ra + 6, ra + 6), Vector2(ra + 6, ra + 6) * 2)
	Icones.bouton(self, c, ra, fond, nom, k, bat)

func _draw() -> void:
	zones.clear()
	var L := size.x
	var H := size.y
	# de loin, les plaques des villes passent par-dessus les arrets
	var tard: bool = jeu.dist > 1800.0
	if plan == null:
		plan = load("res://plan.gd").new()
		plan.jeu = jeu
		plan.ui = self
	var sur: bool = plan.actif()
	if sur != plan_vu:
		plan_vu = sur
		for k in jeu.li.traces: jeu.li.traces[k].visible = not sur
	if sur:
		noms.clear()
		plan.dessiner()
	if jeu.mode == "carte" and jeu.partie.reglage("noms", true) and not tard: _villes()
	if jeu.mode == "carte" and jeu.partie.reglage("noms", true) and not tard: _voisins()
	if jeu.mode == "carte" and jeu.partie.en_jeu and not sur: _reseau()
	if jeu.mode == "carte" and jeu.partie.reglage("noms", true) and tard and not sur: _villes()
	if jeu.mode == "carte" and jeu.partie.reglage("noms", true) and tard and not sur: _voisins()
	# « Aide-moi » : un rond qui bat la ou un arret servirait le plus
	if jeu.des and jeu.des.but.has("p") and jeu.mode == "carte" and not jeu.cam.is_position_behind(jeu.des.but.p):
		var e: Vector2 = jeu.cam.unproject_position(jeu.des.but.p)
		var b := fmod(jeu.des.t, 1.4) / 1.4
		draw_arc(e, 16.0 + 26.0 * b, 0, TAU, 48, Color(CREME, 1.0 - b), 5, true)
		draw_circle(e, 15, ENCRE, true, -1, true)
		draw_circle(e, 12, OR, true, -1, true)
		draw_line(e + Vector2(-6, 0), e + Vector2(6, 0), ENCRE, 3, true)
		draw_line(e + Vector2(0, -6), e + Vector2(0, 6), ENCRE, 3, true)
	var compteur: bool = jeu.partie.reglage("compteur", false)
	if compteur:
		_boite(Rect2(L / 2 - 112, 8, 224, 30), VERT, 10, ENCRE, 2)
		_txt(Vector2(L / 2, 23), "%d fps" % roundi(fps) + ("    " + chaleur if chaleur else ""), 15, CREME, true)
	if compteur and jeu.partie.reglage("cpt2", false):
		_boite(Rect2(L / 2 - 105, 41, 210, 16), Color(VERT, 0.75), 8)
		_txt(Vector2(L / 2, 49), "imm %d/%d   mini %s   blocages %d%s" % [jeu.monde.detail_mm.size(), jeu.monde.modeles.size(), str(roundi(mini)) if mini < 900 else "-", gels, " (%s)" % cause if gels else ""], 11, Color(1, 1, 1, 0.95), true, true)
	if jeu.mode == "carte":
		pass
	elif jeu.mode == "attente":
		_boite(Rect2(L / 2 - 120, H / 2 - 24, 240, 48), VERT, 12, ENCRE, 2)
		_txt(Vector2(L / 2, H / 2), "Préparation du quartier…", 16, CREME, true)
	elif jeu.auto and jeu.mode == "auto":
		_auto(L, H)

var coince := 0.0
func _auto(L: float, H: float) -> void:
	var a = jeu.auto
	# en haut : retour a la carte, vue, remettre sur la route
	_icone("carte", Vector2(38, 27), 20, "carte")
	# « Remettre » n'arrive que si l'auto est coincee ou couchee
	coince = coince + get_process_delta_time() if a.gaz > 0.3 and absf(a.vitesse()) < 0.8 or a.global_basis.y.y < 0.6 else maxf(0.0, coince - get_process_delta_time() * 0.6)
	if coince > 1.6: _icone("relever", Vector2(L - 88, 27), 20, "remettre", ROUGE, CREME, true)
	_rond("vue", Vector2(L - 38, 27), 20)
	draw_arc(Vector2(L - 38, 34), 14, PI * 1.2, PI * 1.8, 16, CREME, 2.2, true)
	draw_arc(Vector2(L - 38, 20), 14, PI * 0.2, PI * 0.8, 16, CREME, 2.2, true)
	draw_circle(Vector2(L - 38, 27), 4, CREME, true, -1, true)
	# les parametres, sous l'oeil
	var rg := Vector2(L - 38, 74)
	_rond("regl", rg, 20)
	for i in 8:
		var dr := Vector2.RIGHT.rotated(i * TAU / 8.0)
		draw_line(rg + dr * 7.0, rg + dr * 11.0, CREME, 4.0, true)
	draw_circle(rg, 8.5, CREME, true, -1, true)
	draw_circle(rg, 3.8, VERT, true, -1, true)
	_mini_carte(Vector2(60, 98), 44.0)
	if jeu.ai and is_instance_valid(jeu.ai) and jeu.ai.guide.size():
		# ou l'on va, et combien il reste
		var tg: String = "%s, %s" % [jeu.ai.g_nom, jeu.poste.loin(jeu.ai.g_reste)] if jeu.ai.g_nom else jeu.poste.loin(jeu.ai.g_reste)
		var lg := police.get_string_size(tg, HORIZONTAL_ALIGNMENT_LEFT, -1, 13).x + 24
		_boite(Rect2(112, 84, lg, 28), VERTE, 14, ENCRE, 2)
		_txt(Vector2(112 + lg * 0.5, 98), tg, 13, Color.WHITE, true)
		# le prochain virage, en grand
		var tv: Array = jeu.ai.g_tour
		if tv.size():
			var tt: String = "%s dans %d m" % ["À gauche" if tv[0] < 0 else "À droite", maxi(10, roundi(tv[1] / 10.0) * 10)] if tv[1] > 14.0 else "À gauche" if tv[0] < 0 else "À droite"
			var lt := police.get_string_size(tt, HORIZONTAL_ALIGNMENT_LEFT, -1, 16).x + 62
			_boite(Rect2(112, 118, lt, 38), VERTE, 19, ENCRE, 2)
			var s: float = signf(tv[0]); var fl := Vector2(134, 137)
			draw_polyline(PackedVector2Array([fl + Vector2(-5 * s, 11), fl + Vector2(-5 * s, -2), fl + Vector2(3 * s, -2)]), Color.WHITE, 5.0, true)
			draw_colored_polygon(PackedVector2Array([fl + Vector2(12 * s, -2), fl + Vector2(2 * s, -11), fl + Vector2(2 * s, 7)]), Color.WHITE)
			_txt(Vector2(112 + 40 + (lt - 54) * 0.5, 137), tt, 16, Color.WHITE, true)
	zones.erase("portes")
	if jeu.bus.en_cours():
		# le bus : le prochain arret, et le grand bouton des portes
		var bu: Node = jeu.bus
		var q_: bool = bu.a_quai() or bu.etat == "quai" and (not bu.portes_o or bu.pris <= 0.0)
		# un rond a cote du frein : il n'est la que lorsqu'il sert, et il bat quand c'est le moment
		if q_ or bu.etat == "quai":
			var g_: bool = jeu.partie.reglage("main", "d") == "g"; var e_: float = float(jeu.partie.reglage("cmd", 1.0))
			_icone("portes", Vector2(264.0 * e_ if g_ else L - 264.0 * e_, H - 72.0 * e_), 32.0 * e_, "fermer" if bu.portes_o else "portes", OR if q_ else VERT, ENCRE if q_ else CREME, q_)
		var ti: String = bu.msg[0] if bu.msg[1] > 0.0 else ("%s, %s, %d à bord" % [preload("res://pieces.gd").court(bu.but.get("nom", "")), jeu.poste.loin(bu.distance()), int(bu.v.q)] if bu.etat == "route" else "À l’arrêt %s" % preload("res://pieces.gd").court(bu.but.get("nom", "")))
		var lb := police.get_string_size(ti, HORIZONTAL_ALIGNMENT_LEFT, -1, 13).x + 26
		var yb := 64.0 if jeu.partie.reglage("compteur", false) else 13.0
		_boite(Rect2(L / 2 - lb / 2, yb, lb, 27), CREME, 13, ENCRE, 2)
		_txt(Vector2(L / 2, yb + 13), ti, 13, ENCRE, true)
	# volant : il vient sous le pouce ; relache, il reprend sa place
	var gau: bool = jeu.partie.reglage("main", "d") == "g"
	var mx := func(x: float) -> float: return L - x if gau else x
	var c := Vector2(mx.call(112.0), H - 104)
	var pris := false
	for k in pouce: if pouce[k].z == "volant": pris = true; if pouce[k].has("c") and jeu.partie.reglage("volant", "pouce") != "fixe": c = pouce[k].c
	c_vol = c if c_vol == Vector2.ZERO or gau != gau_av else c_vol.lerp(c, 0.35)
	c = c_vol
	gau_av = gau
	var ech: float = float(jeu.partie.reglage("cmd", 1.0))
	var pen: bool = jeu.partie.reglage("volant", "pouce") == "incl"
	var bou: bool = jeu.partie.reglage("volant", "pouce") == "boutons" or pen
	zones.erase("volant"); zones.erase("volG"); zones.erase("volD")
	if pen: pass
	elif bou: _fleches(a, gau, ech)
	else: zones.volant = Rect2(L * 0.58 if gau else 0.0, 60, L * 0.42, H - 60)
	var coin := Vector2(L if gau else 0.0, H)          # le coin du volant, et celui des pedales
	var coin2 := Vector2(0.0 if gau else L, H)
	var ra := 70.0
	# assis dans l'auto, le vrai volant est devant toi : a l'ecran il ne reste qu'un cercle leger
	draw_set_transform(c * (1.0 - ech), 0.0, Vector2(ech, ech))
	var leger: bool = jeu.vue_int
	if bou: pass
	elif leger:
		draw_arc(c, ra, 0, TAU, 72, Color(CREME, 0.5 if pris else 0.28), 7, true)
		var pt := c + Vector2.UP.rotated(a.volant * 1.66) * ra
		draw_circle(pt, 13, Color(CREME, 0.9 if pris else 0.5), true, -1, true)
	else:
		draw_circle(c, ra + 6, Color(VERT, 0.25), true, -1, true)
		draw_arc(c, ra, 0, TAU, 72, ENCRE, 15, true)
		draw_arc(c, ra, 0, TAU, 72, CREME, 10, true)
	var g: float = a.volant * 1.66
	if not leger and not bou:
		var ux := Vector2.RIGHT.rotated(g)
		var uy := Vector2.DOWN.rotated(g)
		var br := PackedVector2Array()
		for q in [[-64, -5], [-20, -9], [20, -9], [64, -5], [64, 4], [20, 12], [-20, 12], [-64, 4]]: br.append(c + ux * q[0] + uy * q[1])
		draw_colored_polygon(br, Color("c9d3d6"))
		br.append(br[0])
		draw_polyline(br, ENCRE, 2, true)
		draw_circle(c, 23, ENCRE, true, -1, true)
		draw_circle(c, 20, VERT, true, -1, true)
		draw_line(c - uy * (ra + 5), c - uy * (ra - 5), ROUGE, 7, true)
	draw_set_transform(Vector2.ZERO)
	# klaxon, phares et clignotants, a portee du pouce
	var bat: bool = fmod(Time.get_ticks_msec() / 1000.0, 0.8) < 0.45
	# phares et clignotants se debrouillent seuls ; on ne les montre qu'en conduite realiste
	var tout: bool = jeu.partie.reglage("aide", "normal") == "realiste"
	for q in [["klaxon", 0], ["phares", 1], ["cliD", 2], ["cliG", 3]]:
		if not tout and q[0] != "klaxon": continue
		var p := Vector2(mx.call(218.0 + (48 if q[1] % 2 else 0)), H - 34 - 46 * (q[1] / 2))
		if q[0] == "cliG": p = Vector2(L - 266 if gau else 218.0, H - 80)
		if q[0] == "cliD": p = Vector2(L - 218 if gau else 266.0, H - 80)
		var on: bool = q[0] == "phares" and a.phares or q[0] == "cliG" and a.cligne == 1 and bat or q[0] == "cliD" and a.cligne == -1 and bat
		p = coin + (p - coin) * ech
		draw_set_transform(Vector2.ZERO)
		_rond(q[0], p, 19 * ech)
		draw_set_transform(p * (1.0 - ech), 0.0, Vector2(ech, ech))
		if on: draw_circle(p, 16, OR, true, -1, true)
		var k := ENCRE if on else CREME
		match q[0]:
			"klaxon":
				draw_colored_polygon(PackedVector2Array([p + Vector2(-9, -3), p + Vector2(-3, -3), p + Vector2(5, -8), p + Vector2(5, 8), p + Vector2(-3, 3), p + Vector2(-9, 3)]), k)
				draw_arc(p + Vector2(4, 0), 7, -0.8, 0.8, 8, k, 1.8, true)
			"phares":
				draw_arc(p + Vector2(1, 0), 7, -PI / 2, PI / 2, 14, k, 2.2, true)
				draw_line(p + Vector2(1, -7), p + Vector2(1, 7), k, 2.2, true)
				for y in [-5, 0, 5]: draw_line(p + Vector2(-9, y + 1.5), p + Vector2(-3, y), k, 1.8, true)
			_:
				var s := 1.0 if q[0] == "cliD" else -1.0
				draw_colored_polygon(PackedVector2Array([p + Vector2(10 * s, 0), p + Vector2(0, -8), p + Vector2(0, -3), p + Vector2(-9 * s, -3), p + Vector2(-9 * s, 3), p + Vector2(0, 3), p + Vector2(0, 8)]), k)
	draw_set_transform(Vector2.ZERO)
	# levier D N R
	var lv := Rect2(34.0 if gau else L - 178, H - 226, 144, 42)
	var gr := func(z: Rect2) -> Rect2: return Rect2(coin2 + (z.position - coin2) * ech, z.size * ech)
	lv = gr.call(lv)
	if gau: lv.position.y = maxf(lv.position.y, 152.0)      # jamais sur la petite carte
	_boite(lv, VERT, 21 * ech, ENCRE, 2)
	for i in 3:
		var p := Vector2(lv.position.x + (24 + i * 48) * ech, lv.get_center().y)
		var on: bool = a.marche == [1, 0, -1][i]
		if on: draw_circle(p, 18 * ech, OR, true, -1, true)
		_txt(p, ["D", "N", "R"][i], int(17 * ech), ENCRE if on else CREME, true)
		zones[["mD", "mN", "mR"][i]] = Rect2(p - Vector2(24, 24) * ech, Vector2(48, 48) * ech)
	# boite manuelle : le rapport au milieu, moins et plus de chaque cote, au-dessus du frein
	a.manuelle = jeu.partie.reglage("boite", "auto") == "main" and not a.fiche.get("bus", false)
	if a.manuelle:
		var bv: Rect2 = gr.call(Rect2(222.0 if gau else L - 334, H - 122, 112, 42))
		_boite(bv, VERT, 21 * ech, ENCRE, 2)
		var bc := bv.get_center()
		var re: float = a.regime()
		var haut: bool = re > 0.9 and a.rapport < a.rapports()
		draw_circle(bc, 18 * ech, OR if haut else CREME, true, -1, true)
		_txt(bc, str(a.rapport) if a.marche > 0 else "N" if a.marche == 0 else "R", int(18 * ech), ENCRE, true)
		draw_arc(bc, 18 * ech, -PI / 2, -PI / 2 + TAU * clampf(re, 0.0, 1.0), 28, ROUGE if re > 0.95 else Color("2e9e5b"), 3.5, true)
		_txt(Vector2(bv.position.x + 19 * ech, bc.y), "−", int(22 * ech), CREME, true)
		_txt(Vector2(bv.end.x - 19 * ech, bc.y), "+", int(22 * ech), CREME, true)
		zones["rapM"] = Rect2(bv.position - Vector2(6, 6), Vector2(bv.size.x * 0.5 + 6, bv.size.y + 12))
		zones["rapP"] = Rect2(Vector2(bc.x, bv.position.y - 6), Vector2(bv.size.x * 0.5 + 6, bv.size.y + 12))
	_pedale("frein", gr.call(Rect2(130.0 if gau else L - 212, H - 122, 82, 100)), FREIN, "Frein", a.frein)
	_pedale("gaz", gr.call(Rect2(14.0 if gau else L - 94, H - 164, 80, 142)), GAZ, "Gaz", a.gaz)
	# un vrai vide entre les deux : le doigt ne peut pas se tromper
	zones.gaz = gr.call(Rect2(0.0 if gau else L - 102, H - 176, 102, 176))
	zones.frein = gr.call(Rect2(120.0 if gau else L - 224, H - 134, 104, 134))
	if not leger:
		# compteur rond
		var k := Vector2(L / 2, H - 4)
		draw_circle(k, 70, ENCRE, true, -1, true)
		draw_circle(k, 67, VERT, true, -1, true)
		for i in 21:
			var d := Vector2.LEFT.rotated(PI * i / 20.0)
			draw_line(k + d * 63, k + d * (54.0 if i % 5 == 0 else 58.0), CREME, 2.0 if i % 5 == 0 else 1.2, true)
		var v: float = absf(a.vitesse()) * 3.6
		var ai := Vector2.LEFT.rotated(PI * clampf(v / 200.0, 0, 1))
		draw_line(k + ai * 40, k + ai * 57, Color("f0703a"), 3, true)
		draw_circle(k - Vector2(0, 14), 32, ENCRE, true, -1, true)
		_txt(k - Vector2(0, 26), str(roundi(v)), 24, CREME, true)
		_txt(k - Vector2(0, 8), "km/h", 11, CREME, true, true)
		# compte-tours : un arc autour de la vitesse, rouge quand le moteur est a bout ; le rapport a cote
		var tr_: float = clampf(a.regime() if a.marche > 0 else 0.15 + 0.5 * a.gaz, 0.10, 1.0)
		rg_d = lerpf(rg_d, tr_, 1.0 - exp(-9.0 * get_process_delta_time()))
		draw_arc(k - Vector2(0, 14), 35.5, PI, PI + PI * rg_d, 30, ROUGE if rg_d > 0.92 else Color("e2b04a"), 3.5, true)
		if not a.manuelle:
			var pr := k + Vector2(88 if gau else -88, -23)
			draw_circle(pr, 17, ENCRE, true, -1, true)
			draw_circle(pr, 14.5, VERT, true, -1, true)
			_txt(pr, str(a.rapport) if a.marche > 0 else "N" if a.marche == 0 else "R", 16, CREME, true)
		# reservoir : visible seulement quand il baisse
		if a.plein < 0.3:
			var e := Vector2(L / 2 + (-98 if gau else 98), H - 27)
			var bas_: bool = a.plein < 0.15
			draw_circle(e, 25, ENCRE, true, -1, true)
			draw_circle(e, 22.5, VERT, true, -1, true)
			draw_arc(e + Vector2(0, 5), 17, PI * 1.12, PI * 1.36, 8, ROUGE, 3.0, true)
			draw_arc(e + Vector2(0, 5), 17, PI * 1.36, PI * 1.88, 16, CREME, 3.0, true)
			draw_line(e + Vector2(0, 6), e + Vector2(0, 6) + Vector2.RIGHT.rotated(PI * lerpf(1.12, 1.88, a.plein)) * 15.0, Color("f0703a"), 2.6, true)
			draw_circle(e + Vector2(0, 6), 3, CREME, true, -1, true)
			_txt(e + Vector2(0, 15), "essence", 8, OR if bas_ and bat else CREME, true, true)
			zones["essence"] = Rect2(e - Vector2(27, 27), Vector2(54, 54))
			if not a.reserve and a.plein < 0.22: a.reserve = true; jeu.dire("Réserve : touche la jauge, des flèches te mènent à une station")
			if a.plein > 0.5: a.reserve = false
	else:
		_boite(Rect2(L / 2 - 44, H - 34, 88, 26), Color(VERT, 0.8), 13)
		_txt(Vector2(L / 2, H - 21), "%d km/h" % roundi(absf(a.vitesse()) * 3.6), 14, CREME, true)
	# aide : disparait des que l'auto a roule un peu
	if conduit > 3.0: aide = maxf(0.0, aide - 0.04)
	if aide > 0.0:
		_bulle(Vector2(mx.call(118.0), H - 212), "Penche le téléphone pour tourner" if pen else "Flèches : gauche et droite" if jeu.partie.reglage("volant", "pouce") == "boutons" else "Tourne le volant avec le pouce", aide)
		_bulle(Vector2(250.0 if gau else L - 118, H - 276), "Appuie haut : plus vite", aide)
		_bulle(Vector2(mx.call(L - 300), H - 205), "D avance, R recule", aide)

## petite carte ronde : la fleche pointe toujours vers le haut
func _mini_carte(c: Vector2, ra: float) -> void:
	var ai: Node = jeu.ai
	if ai == null or not is_instance_valid(ai): return
	var L: Array = ai.rues()
	if ai.fond == null: return
	zones["mini"] = Rect2(c - Vector2(ra, ra), Vector2(ra, ra) * 2)
	draw_circle(c + Vector2(0, 2), ra + 3, Color(0.1, 0.15, 0.2, 0.25), true, -1, true)
	draw_circle(c, ra + 3, ENCRE, true, -1, true)
	var o := Vector2(jeu.auto.global_position.x, jeu.auto.global_position.z)
	var b: Basis = jeu.auto.global_basis
	var rot := Vector2(b.z.x, b.z.z).angle_to(Vector2.UP)
	var k: float = ra / ai.RAY
	var pg := PackedVector2Array(); var uv := PackedVector2Array(); var co := PackedColorArray()
	for i in 48:
		var d := Vector2.RIGHT.rotated(i * TAU / 48.0) * ra
		pg.append(c + d)
		uv.append(Vector2(0.5, 0.5) + ((d / k).rotated(-rot) + o - ai.fond_o) / ((ai.RAY + 45.0) * 2.0))
		co.append(Color.WHITE)
	draw_polygon(pg, co, uv, ai.fond)
	var r := ra - 1.5
	for t in 3:
		for q in (L if t < 2 else ai.trait_guide()):
			var w: float = maxf(2.2, q[1] * 2.0 * k) + (2.0 if t == 0 else 0.0)
			var coul := Color("8d8674") if t == 0 else CREME if t == 1 else VERTE
			if t == 2: w = maxf(w, 6.0)
			var m := PackedVector2Array()
			var av := Vector2.ZERO; var dedans := false
			for i in q[0].size():
				var p: Vector2 = ((q[0][i] - o) * k).rotated(rot)
				var ok := p.length() < r
				if i > 0 and ok != dedans:
					# le trait s'arrete juste au bord du rond
					var a := av if dedans else p
					var h := p if dedans else av
					for z in 7:
						var x := (a + h) * 0.5
						if x.length() < r: a = x
						else: h = x
					m.append(c + a)
					if dedans:
						if m.size() > 1: draw_polyline(m, coul, w, true)
						m = PackedVector2Array()
				if ok: m.append(c + p)
				av = p; dedans = ok
			if m.size() > 1: draw_polyline(m, coul, w, true)
	for a in jeu.li.tous():
		var p := ((Vector2(a.x, a.z) - o) * k).rotated(rot)
		if p.length() > r - 4.0: continue
		draw_circle(c + p, 3.6, ENCRE, true, -1, true)
		draw_circle(c + p, 2.4, OR, true, -1, true)
	draw_colored_polygon(PackedVector2Array([c + Vector2(0, -10), c + Vector2(8, 8), c + Vector2(0, 4), c + Vector2(-8, 8)]), ENCRE)
	draw_colored_polygon(PackedVector2Array([c + Vector2(0, -7), c + Vector2(5.5, 5.5), c + Vector2(0, 2.4), c + Vector2(-5.5, 5.5)]), ROUGE)

func _bulle(c: Vector2, t: String, o: float) -> void:
	var l := police.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, 13).x + 22
	var x := clampf(c.x - l / 2, 8, size.x - l - 8)
	_boite(Rect2(x, c.y - 14, l, 28), Color(CREME, snappedf(o, 0.1)), 14, Color(ENCRE, snappedf(o, 0.1)), 2)
	_txt(Vector2(x + l / 2, c.y), t, 13, Color(ENCRE, o), true)

func _pedale(_id: String, r: Rect2, c: Color, t: String, f: float) -> void:
	_boite(Rect2(r.position + Vector2(0, 4), r.size), ENCRE, 13)
	r.position.y += f * 5.0
	_boite(r, c.darkened(snappedf(f, 0.25) * 0.22), 13, ENCRE, 2)
	var n := int((r.size.y - 44) / 15)
	for i in n:
		_boite2(Rect2(r.position.x + 11, r.position.y + 11 + i * 15, r.size.x - 22, 6), Color(1, 1, 1, 0.32))
	Icones.dessiner(self, "frein" if t == "Frein" else "gaz", Vector2(r.get_center().x, r.end.y - 18), minf(1.0, r.size.x / 82.0), CREME)

func _boite2(r: Rect2, c: Color) -> void:
	if not styles.has(c):
		var s := StyleBoxFlat.new()
		s.bg_color = c
		s.set_corner_radius_all(3)
		styles[c] = s
	draw_style_box(styles[c], r)

## zones de desserte : ce qu'un arret couvre a pied
func _zones(c: Camera3D, u: Node, g: Dictionary) -> void:
	if jeu.papier > 0.5 or jeu.dist > 3200.0: return
	var S := []
	var ou: String = jeu.panneaux.actuel
	if u.outil in ["metro", "station", "port"]: S = jeu.li.tous()
	elif ou == "fiche_ligne" and jeu.panneaux.ligne.size(): S = jeu.panneaux.ligne.arrets.map(func(i): return jeu.li.arret(i))
	elif ou == "fiche_arret": S = [jeu.panneaux.arret]
	var al: float = {"leg": 0.10, "nor": 0.18, "for": 0.30}.get(jeu.partie.reglage("zone", "nor"), 0.18)
	for a in S:
		if a.is_empty(): continue
		var r: float = jeu.li.RAYON["rail" if a.has("gare") else a.get("m", "route")][1] * (1.0 + 0.25 * a.get("niv", 0))
		var p := PackedVector2Array()
		var ok := true
		for i in 36:
			var q := Vector3(a.x + cos(i * TAU / 36) * r, a.y, a.z + sin(i * TAU / 36) * r)
			if c.is_position_behind(q): ok = false; break
			p.append(c.unproject_position(q))
		if not ok: continue
		var co := Color("2f8a4a") if not a.has("gare") else Color("e8703a")
		draw_colored_polygon(p, Color(co, al))
		p.append(p[0])
		draw_polyline(p, Color(co, minf(0.9, al * 3.0)), 2.0, true)

## les deplacements voulus, en arcs au-dessus de la carte
func _flux(c: Camera3D) -> void:
	var D: Node = jeu.li.flu
	var V: Array = jeu.li.villes
	for f in D.sans().slice(0, 46) + D.avec():
		var a: Dictionary = V[f.a]; var b: Dictionary = V[f.b]
		var A := Vector3(a.x, 20, a.z); var B := Vector3(b.x, 20, b.z)
		var h := minf(A.distance_to(B) * 0.16, 900.0)
		var p := PackedVector2Array()
		for i in 33:
			var q := A.lerp(B, i / 32.0) + Vector3(0, sin(i / 32.0 * PI) * h, 0)
			if c.is_position_behind(q): p.clear(); break
			p.append(c.unproject_position(q))
		if p.size() < 33: continue
		var w := 2.4 + minf(4.0, sqrt(f.tot) / 40.0)
		var co := Color("2f9e5b") if f.p > 0.0 else Color("2f8fd6") if f.tou > f.q * 0.5 else Color("f0872e")
		if f.p > 0.0:
			draw_polyline(p, Color(CREME, 0.9), w + 2.5, true)
			draw_polyline(p, co, w, true)
		else:
			for i in range(0, 32, 2): draw_line(p[i], p[i + 1], co, w * 0.8, true)
		for q in [p[0], p[32]]:
			draw_circle(q, w + 1.8, CREME, true, -1, true)
			draw_circle(q, w + 0.3, co, true, -1, true)

var rg_d := 0.1
var gau_av := false
var c_vol := Vector2.ZERO
var rame := P.boite(CREME, 6, ENCRE, 2)
func _reseau() -> void:
	# arrets et argent gagne, par-dessus la carte
	var c: Camera3D = jeu.cam
	var u: Node = jeu.outils
	var g: Dictionary = jeu.partie.g
	var tous: bool = u.outil in ["ligne", "demolish", "stop"]
	_zones(c, u, g)
	if jeu.panneaux.actuel == "deplacements": _flux(c)
	if jeu.papier < 0.5 and (jeu.dist < 2600.0 or tous and jeu.dist < 6000.0):
		var noms := []
		for a in jeu.li.tous():
			var loin := Vector2(a.x - c.global_position.x, a.z - c.global_position.z).length()
			if jeu.temps._abri and loin > 300.0 or not tous and jeu.dist < 330.0 and loin > 1500.0: continue
			var p := Vector3(a.x, (jeu.li.rail.ga.sol_y(a) if a.get("sous", false) else float(a.y)) + 1.5, a.z)
			if c.is_position_behind(p): continue
			var e := c.unproject_position(p)
			if not Rect2(-20, -20, size.x + 40, size.y + 40).has_point(e): continue
			var i: int = u.choix.find(a.id)
			var r := 9.0 if i >= 0 else 6.5 if tous or jeu.dist < 700.0 else 4.5
			draw_circle(e, r + 2.0, ENCRE, true, -1, true)
			draw_circle(e, r, OR if i >= 0 else CREME, true, -1, true)
			if i >= 0: _txt(e, str(i + 1), 11, ENCRE, true)
			elif jeu.dist < 330.0: noms.append([c.global_position.distance_squared_to(p), e, P.court(String(a.nom))])
		# le nom le plus proche d'abord ; un nom qui en toucherait un autre ne s'ecrit pas
		noms.sort_custom(func(m, n): return m[0] < n[0])
		var pris: Array[Rect2] = []
		for m in noms:
			var large: float = 7.0 * String(m[2]).length() + 10.0
			var r := Rect2(m[1].x - large * 0.5, m[1].y - 26.0, large, 36.0)
			var libre := true
			for q in pris:
				if q.intersects(r): libre = false; break
			if not libre: continue
			pris.append(r)
			_txt(m[1] + Vector2(0, -16), m[2], 11, CREME, true, true)
		# les poignees de la ligne ouverte
		for q in u.poignees():
			if u.tire.size() and int(u.tire.i) == int(q.i) or c.is_position_behind(q.p): continue
			var e := c.unproject_position(q.p)
			draw_circle(e, 12.0, ENCRE, true, -1, true)
			draw_circle(e, 10.0, CREME, true, -1, true)
			draw_line(e + Vector2(-5, 0), e + Vector2(5, 0), VERT, 3.0, true); draw_line(e + Vector2(0, -5), e + Vector2(0, 5), VERT, 3.0, true)
		if u.tire.size():
			var l: Dictionary = u.tire.l; var co := Color(l.couleur) if u.tire.ok else ROUGE
			var e: Vector2 = c.unproject_position(u.tire.p) if u.tire.ok else u.tire.e
			for k in [int(u.tire.i), (int(u.tire.i) + 1) % l.arrets.size()]:
				var a: Dictionary = jeu.li.arret(l.arrets[k])
				if a.is_empty() or c.is_position_behind(Vector3(a.x, a.y, a.z)): continue
				var b := c.unproject_position(Vector3(a.x, a.y, a.z))
				draw_line(b, e, ENCRE, 8.0, true); draw_line(b, e, co, 5.0, true)
			draw_circle(e, 17.0, ENCRE, true, -1, true); draw_circle(e, 14.5, co, true, -1, true); draw_circle(e, 6.0, CREME, true, -1, true)
		if u.plan.has("S"):
			for s in u.plan.S:
				var p: Vector3 = s.p if s.has("p") else Vector3(s.x, s.y, s.z)
				if c.is_position_behind(p): continue
				var e := c.unproject_position(p)
				draw_circle(e, 8.0, ENCRE, true, -1, true)
				draw_circle(e, 6.0, GAZ, true, -1, true)
	if (u.plan.has("voie") or u.plan.has("voies")) and jeu.papier < 0.5:
		# vert si l'on peut construire, rouge sinon, bleu pour les voies deja posees que l'on reprend
		var T := []
		for v in u.plan.get("vieux", []): T.append([jeu.li.rail.points(v), Color("4c9fe0")])
		if u.plan.has("voie"): T.append([u.plan.voie.pts, GAZ if u.plan.ok else ROUGE])
		for z in u.plan.get("voies", []): T.append([z[0].pts, GAZ if u.plan.ok else ROUGE])
		for z in T:
			var t := PackedVector2Array()
			for p: Vector3 in z[0] + PackedVector3Array([Vector3.INF]):
				if p != Vector3.INF and not c.is_position_behind(p): t.append(c.unproject_position(p + Vector3(0, 2, 0))); continue
				if t.size() > 1:
					draw_polyline(t, ENCRE, 8.0, true)
					draw_polyline(t, z[1], 5.0, true)
				t.clear()
	if u.outil == "rail" and jeu.papier < 0.5:
		# une fleche a chaque bout de gare : or quand elle est choisie, grise quand ce cote est complet
		for q in u.bouts_gare():
			var e: Vector2 = q.e; var d: Vector2 = q.dir; var n := Vector2(-d.y, d.x)
			draw_circle(e, 14.0, ENCRE, true, -1, true)
			draw_circle(e, 11.8, OR if q.pris else Color("8f978f") if q.plein else CREME, true, -1, true)
			var fl := PackedVector2Array([e - d * 5.0, e + d * 5.2])
			draw_polyline(fl, ENCRE, 2.8, true); draw_polyline(PackedVector2Array([e + d * 0.8 + n * 4.6, e + d * 5.6, e + d * 0.8 - n * 4.6]), ENCRE, 2.8, true)
	if u.outil == "rail":
		for q: Vector2 in u.passe:
			var p := Vector3(q.x, jeu.hauteur(q.x, q.y) + 2.0, q.y)
			if c.is_position_behind(p): continue
			var e := c.unproject_position(p)
			draw_circle(e, 13.0, ENCRE, true, -1, true)
			draw_circle(e, 10.5, CREME, true, -1, true)
			draw_circle(e, 4.5, OR, true, -1, true)
	if u.plan.has("gares"):
		for s in u.plan.gares:
			var p := Vector3(s.x, s.y, s.z)
			if c.is_position_behind(p): continue
			var e := c.unproject_position(p)
			draw_circle(e, 9.0, ENCRE, true, -1, true)
			draw_circle(e, 7.0, OR, true, -1, true)
	# les rames roulent sous la ville : on les voit en surimpression
	if jeu.papier < 0.5 and jeu.dist < 5000.0:
		for v in g.vehicules:
			if jeu.li.fiches[v.v].get("m", "") != "metro": continue
			var q: Array = jeu.li.position_de(v)
			if q.is_empty() or c.is_position_behind(q[0]): continue
			var e := c.unproject_position(q[0])
			draw_style_box(rame, Rect2(e - Vector2(9, 6), Vector2(18, 12)))
			draw_circle(e, 3.4, Color(jeu.li.ligne(v.ligne).get("couleur", "#2f5a3e")), true, -1, true)
	for b in jeu.li.bulles:
		if c.is_position_behind(b[0]) or jeu.dist > 2600.0: continue
		var e := c.unproject_position(b[0]) - Vector2(0, b[2] * 22.0)
		var o := clampf(2.2 - b[2], 0, 1)
		draw_string_outline(police, e - Vector2(police.get_string_size(b[1], HORIZONTAL_ALIGNMENT_LEFT, -1, 14).x / 2, 0), b[1], HORIZONTAL_ALIGNMENT_LEFT, -1, 14, 5, Color(ENCRE, o * 0.8))
		draw_string(police, e - Vector2(police.get_string_size(b[1], HORIZONTAL_ALIGNMENT_LEFT, -1, 14).x / 2, 0), b[1], HORIZONTAL_ALIGNMENT_LEFT, -1, 14, Color(Color("ffe27a"), o))

func _villes() -> void:
	var c: Camera3D = jeu.cam
	var pris := []
	noms.clear()
	var ronds := []
	if jeu.partie.en_jeu and jeu.papier < 0.5 and jeu.dist < 5000.0:
		for a in jeu.li.tous():
			var w := Vector3(a.x, jeu.li.rail.ga.sol_y(a) if a.get("sous", false) else float(a.y), a.z)
			if not c.is_position_behind(w): ronds.append(c.unproject_position(w))
	var n := 0
	var tmax := 0 if jeu.dist > 15000 else 1 if jeu.dist > 6500 else 2 if jeu.dist > 2500 else 3
	for q in jeu.monde.infos.villes:
		var ti := int(q[3])
		if ti > (2 if jeu.papier < 0.5 and jeu.dist < 6500 else maxi(1, tmax)) or n > 30 or jeu.dist < 500: continue
		var p := Vector3(q[1], 20 + jeu.dist * 0.012, q[2])
		if c.is_position_behind(p): continue
		var e := c.unproject_position(p)
		if not Rect2(0, 60, size.x, size.y - 120).has_point(e): continue
		var t := 15 if ti == 0 else 13 if ti == 1 else 11
		var ln := police.get_string_size(q[0], HORIZONTAL_ALIGNMENT_LEFT, -1, t).x
		var h_: String = "%s hab." % P.nb(jeu.panneaux.habitants_nom(q[0])) if jeu.papier < 0.5 and jeu.dist < 1800.0 else ""
		var l := ln + 18 + (fine.get_string_size(h_, HORIZONTAL_ALIGNMENT_LEFT, -1, t - 1).x + 6 if h_ else 0.0)
		var r := Rect2(e - Vector2(l / 2, t * 0.8), Vector2(l, t * 1.6))
		# un nom ne couvre jamais un arret : il monte juste au-dessus
		if jeu.papier < 0.5 and jeu.dist < 5000.0 and jeu.partie.en_jeu:
			for tour in 4:
				var haut_ := 0.0
				for s: Vector2 in ronds: if r.grow(9).has_point(s): haut_ = maxf(haut_, r.end.y - s.y + 11.0)
				if haut_ <= 0.0: break
				r.position.y -= haut_; e.y -= haut_
			if r.position.y < 56.0: continue
		var gene := false
		for o in pris:
			if o.intersects(r): gene = true; break
		if gene: continue
		pris.append(r.grow(3))
		noms.append([r.grow(10), q])
		n += 1
		if jeu.papier > 0.5:
			# carte de papier : un point et le nom, comme dans le jeu
			draw_circle(e + Vector2(0, 11), 4.5, Color("b3a78e"), true, -1, true)
			var pp := e - Vector2(police.get_string_size(q[0], HORIZONTAL_ALIGNMENT_LEFT, -1, 12).x / 2, -4)
			draw_string_outline(police, pp, q[0], HORIZONTAL_ALIGNMENT_LEFT, -1, 12, 5, Color("f2ebd5"))
			draw_string(police, pp, q[0], HORIZONTAL_ALIGNMENT_LEFT, -1, 12, Color("6b5a49"))
		else:
			_boite(r, Color("1f4f8c"), 5, CREME, 2)
			if h_ == "": _txt(e, q[0], t, CREME, true)
			else:
				_txt(Vector2(r.position.x + 9, e.y), q[0], t, CREME)
				draw_string(fine, Vector2(r.position.x + 15 + ln, e.y + (t - 1) * 0.36), h_, HORIZONTAL_ALIGNMENT_LEFT, -1, t - 1, CREME)

## au bord de la carte, un panneau dit ce qu'il y a plus loin
func _voisins() -> void:
	var c: Camera3D = jeu.cam
	if jeu.dist < 160.0: return
	for q in jeu.bords.PANNEAUX:
		var ou := Vector3(q[1], 0.0, q[2])
		if jeu.papier < 0.5 and Vector2(ou.x - jeu.cible.x, ou.z - jeu.cible.z).length() > 1500.0 + jeu.dist * 1.6: continue
		# le panneau se tient un peu dehors
		var d := Vector3(-1.0 if q[1] <= 0.0 else 1.0 if q[1] >= Carte.W else 0.0, 0.0, -1.0 if q[2] <= 0.0 else 1.0 if q[2] >= Carte.H else 0.0)
		ou += d * (260.0 if jeu.papier < 0.5 else 700.0)
		ou.y = maxf(3.0, jeu.bords.haut(ou.x, ou.z) if jeu.bords.lance else 3.0) + 24.0 + jeu.dist * 0.012
		if c.is_position_behind(ou): continue
		var e := c.unproject_position(ou)
		if not Rect2(-60, 40, size.x + 120, size.y - 50).has_point(e): continue
		var n: String = q[0]
		var l := police.get_string_size(n, HORIZONTAL_ALIGNMENT_LEFT, -1, 13).x
		e.x = clampf(e.x, l * 0.5 + 84.0, size.x - l * 0.5 - 30.0)
		e.y = clampf(e.y, 70.0, size.y - 40.0)
		var r := Rect2(e - Vector2(l * 0.5 + 12, 13), Vector2(l + 44, 26))
		_boite(r, Color("1f7a4d"), 9, CREME, 2)
		_txt(Vector2(r.position.x + 12, e.y), n, 13, CREME)
		# la fleche pointe dehors, dans le vrai sens
		var f := (c.unproject_position(ou + d * maxf(40.0, jeu.dist * 0.05)) - c.unproject_position(ou)).normalized()
		if f.length() < 0.5: f = Vector2.RIGHT
		var o := Vector2(r.end.x - 15, e.y); var s := f.orthogonal()
		draw_line(o - f * 6.0, o + f * 2.0, CREME, 3.0, true)
		draw_colored_polygon(PackedVector2Array([o + f * 8.0, o + f * 0.5 + s * 5.0, o + f * 0.5 - s * 5.0]), CREME)

## « au Havre », « aux Sables », « à Lyon »
func _a(n: String) -> String:
	if n.begins_with("Le "): return "au " + n.substr(3)
	if n.begins_with("Les "): return "aux " + n.substr(4)
	return "à " + n

var plan: RefCounted = null
var plan_vu := false
var noms := []
func toucher(p: Vector2) -> void:
	if plan_vu and plan.toucher(p): return
	for q in noms:
		if q[0].has_point(p):
			jeu.aller(q[1])
			if jeu.partie.en_jeu:
				jeu.panneaux.ville = jeu.outils._ville(q[1][0])
				jeu.panneaux.ouvrir("fiche_ville")
			return

## deux gros boutons a la place du volant
func _fleches(a: Node, gau: bool, ech: float) -> void:
	var coin := Vector2(size.x if gau else 0.0, size.y)
	for k in 2:
		var p := Vector2((size.x - 146.0 if gau else 56.0) + 90.0 * k, size.y - 58.0)
		p = coin + (p - coin) * ech
		var id: String = ["volG", "volD"][k]
		var t := Vector2(82, 84) * ech
		var r := Rect2(p - t * 0.5, t)
		zones[id] = r.grow(8)
		var on := false
		for q in pouce.values(): if q.z == id: on = true
		if on: r = r.grow(-2)
		_boite(r, OR if on else VERT, int(24 * ech), ENCRE, 3)
		var s := (-1.0 if k == 0 else 1.0) * ech
		var co := ENCRE if on else CREME
		draw_polyline(PackedVector2Array([p + Vector2(-7 * s, -17 * ech), p + Vector2(9 * s, 0), p + Vector2(-7 * s, 17 * ech)]), co, 8 * ech, true)
		for e in [Vector2(-7 * s, -17 * ech), Vector2(9 * s, 0), Vector2(-7 * s, 17 * ech)]: draw_circle(p + e, 4 * ech, co, true, -1, true)

var regard := -1
var regard2 := -1
var doigts := {}
var der_touche := 0
func _conduite() -> void:
	var a = jeu.auto
	var g := 0.0; var f := 0.0; var vo := 0.0; var tenu := false
	if jeu.cadre.visible: f = 1.0
	for k in pouce:
		var q: Dictionary = pouce[k]
		# plus on appuie haut, plus ca pousse
		if q.z == "gaz": g = clampf(1.0 - (q.p.y - zones.gaz.position.y - 30.0) / (zones.gaz.size.y * 0.72) * 0.65, 0.35, 1.0) if zones.has("gaz") else 1.0
		elif q.z == "frein": f = clampf(1.0 - (q.p.y - zones.frein.position.y - 22.0) / (zones.frein.size.y * 0.7) * 0.6, 0.4, 1.0) if zones.has("frein") else 1.0
		elif q.z == "volG": vo -= 1.0
		elif q.z == "volD": vo += 1.0
		elif q.z == "volant":
			tenu = true
			if jeu.partie.reglage("volant", "pouce") == "fixe": vo = clampf((q.p.x - q.o.x) / 72.0, -1.0, 1.0)
			else:
				# l'angle du pouce autour du centre du volant, sans saut quand il passe en bas
				var d: Vector2 = q.p - q.c
				if d.length() > 14.0:
					var an: float = Vector2.UP.angle_to(d) - float(q.a0)
					q.ang = q.get("ang", 0.0) + wrapf(an - q.get("ang", 0.0), -PI, PI)
				vo = clampf(q.get("ang", 0.0) / deg_to_rad(95.0 / float(jeu.partie.reglage("sens", 1.0))), -1.0, 1.0)
				q.ang = clampf(q.get("ang", 0.0), -2.4, 2.4)
	if Input.is_key_pressed(KEY_UP): g = 1.0
	if Input.is_key_pressed(KEY_DOWN): f = 1.0
	if absf(a.vitesse()) > 1.0: conduit += get_process_delta_time()
	a.gaz = move_toward(a.gaz, g, get_process_delta_time() * 3.0)
	a.frein = f
	a.sol = {"pluie": 0.72, "orage": 0.65, "neige": 0.55}.get(jeu.partie.g.get("meteo", "clair"), 1.0) if jeu.partie.en_jeu and jeu.partie.reglage("meteo", true) else 1.0
	if jeu.partie.reglage("volant", "pouce") == "incl":
		# le telephone penche comme un volant : 25 degres suffisent pour braquer a fond
		var ac := Input.get_accelerometer()
		if ac.length() > 2.0:
			var an := asin(clampf(ac.x / ac.length(), -1.0, 1.0))
			an = signf(an) * maxf(0.0, absf(an) - 0.03)
			vo = clampf(an / deg_to_rad(25.0 / float(jeu.partie.reglage("sens", 1.0))), -1.0, 1.0)
		a.volant = lerpf(a.volant, vo, 1.0 - exp(-10.0 * get_process_delta_time()))
	elif jeu.partie.reglage("volant", "pouce") == "boutons":
		# une pression courte corrige un peu, une pression longue braque a fond
		a.volant = move_toward(a.volant, vo, get_process_delta_time() * (2.4 if vo else 4.5))
	else: a.volant = lerpf(a.volant, signf(vo) * pow(absf(vo), 1.3), 1.0 - exp((-14.0 if tenu else -9.0) * get_process_delta_time()))

func _input(e: InputEvent) -> void:
	# hors de l'auto, ses commandes n'existent plus : elles prenaient les touchers de l'accueil et du menu
	if jeu.mode != "auto":
		pouce.clear()
		return
	# un cadre est ouvert : les commandes de l'auto ne repondent plus dessous
	if jeu.mode == "auto" and jeu.cadre.visible:
		pouce.clear()
		return
	if e is InputEventScreenTouch:
		if e.pressed:
			for id in ["portes", "essence", "mini", "carte", "vue", "regl", "relever", "traits", "mD", "mN", "mR", "rapM", "rapP", "klaxon", "phares", "cliG", "cliD"]:
				if zones.has(id) and zones[id].has_point(e.position):
					_action(id)
					get_viewport().set_input_as_handled()
					return
			for id in ["gaz", "frein", "volG", "volD", "volant"]:
				if zones.has(id) and zones[id].has_point(e.position):
					pouce[e.index] = {"z": id, "o": e.position, "p": e.position}
					if id == "volant":
						# le pouce prend la jante la ou il se pose
						var gau: bool = jeu.partie.reglage("main", "d") == "g"
						var c := Vector2(size.x - 112 if gau else 112.0, size.y - 104)
						var d: Vector2 = e.position - c
						if d.length() < 34.0 or d.length() > 104.0:
							c = (e.position + Vector2(0, 70)).clamp(Vector2(size.x * 0.58 + 30 if gau else 80.0, 130), Vector2(size.x - 80 if gau else size.x * 0.42 - 30, size.y - 80))
							d = e.position - c
						pouce[e.index].merge({"c": c, "a0": Vector2.UP.angle_to(d)})
					get_viewport().set_input_as_handled()
					return
			if jeu.mode == "auto" and jeu.vue_int and jeu.hab and regard >= 0 and regard2 < 0 and e.position.y > 50:
				regard2 = e.index
				doigts[e.index] = e.position
				return
			if jeu.mode == "auto" and jeu.vue_int and jeu.hab and regard < 0 and e.position.y > 50:
				doigts[e.index] = e.position
				regard = e.index
				var ms := Time.get_ticks_msec()
				if ms - der_touche < 320: jeu.hab.droit()
				der_touche = ms
		else:
			pouce.erase(e.index)
			doigts.erase(e.index)
			jeu.sons.taire()
			if regard == e.index: regard = regard2; regard2 = -1
			elif regard2 == e.index: regard2 = -1
	elif e is InputEventScreenDrag and pouce.has(e.index):
		pouce[e.index].p = e.position
		# le pouce glisse d'une fleche a l'autre sans se lever
		if pouce[e.index].z in ["volG", "volD"]:
			for id in ["volG", "volD"]: if zones.has(id) and zones[id].has_point(e.position): pouce[e.index].z = id
	elif e is InputEventScreenDrag and regard2 >= 0 and e.index in [regard, regard2] and jeu.hab and is_instance_valid(jeu.hab):
		var av: float = (doigts.get(regard, e.position) as Vector2).distance_to(doigts.get(regard2, e.position))
		doigts[e.index] = e.position
		var ap: float = (doigts.get(regard, e.position) as Vector2).distance_to(doigts.get(regard2, e.position))
		jeu.hab.zoomer((ap - av) * 0.09)
		jeu.hab.pencher(e.relative * 0.5)
	elif e is InputEventScreenDrag and e.index == regard and jeu.hab and is_instance_valid(jeu.hab):
		jeu.hab.regarder(e.relative)

func _action(id: String) -> void:
	match id:
		"carte": jeu.carte()
		"traits":
			jeu.partie.poser_reglage("traits", not jeu.traits_v)
			jeu.regler_traits(not jeu.traits_v)
		"portes": jeu.bus.portes()
		"essence": jeu.li.lie.vers_station()
		"vue": jeu.vue_int = not jeu.vue_int
		"mini": jeu.panneaux.ouvrir("plan_auto")
		"regl":
			jeu.panneaux.onglet_re = "cm"
			jeu.panneaux.ouvrir("reglages")
		"klaxon":
			var yk: int = jeu.auto.fiche.get("y", 1990) if jeu.auto else 1990
			jeu.sons.avertir("h_poire" if yk < 1925 else "h_bus" if jeu.bus.en_cours() else "h_auto")
		"phares": jeu.auto.allumer(not jeu.auto.phares)
		"cliG": jeu.auto.cligne = 0 if jeu.auto.cligne == 1 else 1
		"cliD": jeu.auto.cligne = 0 if jeu.auto.cligne == -1 else -1
		"mD": if jeu.auto.vitesse() > -2.0: jeu.auto.marche = 1
		"mN": jeu.auto.marche = 0
		"rapM": if not jeu.auto.passer(-1) and jeu.auto.rapport > 1: jeu.dire("Trop vite pour rétrograder", "mal")
		"rapP": jeu.auto.passer(1)
		"mR": if jeu.auto.vitesse() < 2.0: jeu.auto.marche = -1
		"relever":
			var q: Array = jeu.trafic.depart(jeu.auto.global_position)
			jeu.trafic.degager(q[0])
			var a = jeu.auto
			a.linear_velocity = Vector3.ZERO
			a.angular_velocity = Vector3.ZERO
			a.global_transform = Transform3D(Basis(Vector3.UP, atan2(q[1].x, q[1].z)), q[0] + Vector3(0, 0.6, 0))
			jeu.monde.mollir()
