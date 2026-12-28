extends Control
## Jour et nuit, saisons et meteo : lumiere, ciel, pluie, neige, brouillard.
var jeu: Node3D
var noir := false
var nuit := 0.0
var heure := 0.42          # 0 minuit, 0,5 midi
var pluie := 0.0
var neige := 0.0
var brume := 0.0
var gris := 0.0
var eclair := 0.0
var gouttes := []
var ouvert := 1.0          # 1 a ciel ouvert, 0 sous terre ou sous une grande verriere : rien n'y tombe
var _t_abri := 0.0
var _abri := false

func _ready() -> void:
	set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	mouse_filter = MOUSE_FILTER_IGNORE
	for i in 170: gouttes.append([randf(), randf(), randf_range(0.6, 1.4)])

func pleut() -> bool: return jeu.partie.reglage("meteo", true) and jeu.partie.g.get("meteo", "") in ["pluie", "orage"]
## l'oeil est-il a l'abri ? sous le sol (tunnel, gare souterraine) ou sous la halle d'une gare
func a_l_abri() -> bool:
	if jeu.mode == "carte" and jeu.dist > 600.0 or jeu.li == null or jeu.li.rail == null: return false
	var R = jeu.li.rail; var c: Vector3 = jeu.cam.global_position
	if R.terr.size() > 0 and c.y < R.haut(c.x, c.z) - 0.5: return true
	for g in jeu.partie.g.get("gares", []):
		if absf(g.x - c.x) > 260.0 or absf(g.z - c.z) > 260.0: continue
		var h: Vector4 = R.ga.halles.get(int(g.id), Vector4.ZERO)
		if h.x <= 0.0: continue
		var d: Vector2 = R.axe(g); var o := Vector2(c.x - g.x, c.z - g.z)
		var u := o.dot(d); var v := o.dot(Vector2(-d.y, d.x)); var y: float = c.y - g.y
		if absf(u) < h.x and v > h.y and v < h.z and y > -1.0 and y < h.w: return true
	return false
func _process(dt: float) -> void:
	_t_abri -= dt
	if _t_abri <= 0.0: _t_abri = 0.15; _abri = a_l_abri()
	ouvert = move_toward(ouvert, 0.0 if _abri else 1.0, dt * 4.0)
	var pa: Node = jeu.partie
	var on: bool = pa.en_jeu and pa.reglage("meteo", true)
	if pa.en_jeu and pa.vitesse > 0 and not pa.retenue: heure = fmod(heure + dt / (60.0 * float(pa.reglage("journee", 8))), 1.0)
	var t: String = pa.g.get("meteo", "clair") if on else "clair"
	var k := 1.0 - exp(-dt * 0.8)
	pluie = lerpf(pluie, {"pluie": 0.6, "orage": 1.0}.get(t, 0.0), k)
	neige = lerpf(neige, 1.0 if t == "neige" else 0.0, k)
	brume = lerpf(brume, {"brouillard": 1.0, "pluie": 0.35, "orage": 0.5, "neige": 0.45}.get(t, 0.0), k)
	gris = lerpf(gris, {"nuages": 0.3, "pluie": 0.6, "orage": 0.85, "brouillard": 0.45, "neige": 0.4}.get(t, 0.0), k)
	if t == "orage" and randf() < dt * 0.12: eclair = 1.0
	eclair = maxf(0.0, eclair - dt * 4.0)
	var h := heure if pa.en_jeu and pa.reglage("jour", true) else 0.5
	# hauteur du soleil, puis nuit douce : on voit toujours la carte
	var s := sin((h - 0.25) * TAU)
	nuit = smoothstep(0.08, -0.28, s)
	var rose := clampf(1.0 - absf(s - 0.06) / 0.34, 0.0, 1.0) * (1.0 - nuit * 0.7)
	var so: DirectionalLight3D = jeu.soleil
	so.rotation_degrees = Vector3(-lerpf(22.0, 52.0, clampf(absf(s), 0.0, 1.0)), lerpf(75.0, -5.0, h) if s > 0 else 38.0, 0)
	so.light_color = Color(1.0, 0.90, 0.72).lerp(Color(1.0, 0.62, 0.38), rose * 0.75).lerp(Color(0.48, 0.60, 0.95), nuit)
	so.light_energy = (lerpf(1.35, 0.42, nuit) * (1.0 - gris * 0.45)) + eclair * 1.2
	var env: Environment = jeu.env
	env.ambient_light_color = Color(0.90, 0.86, 0.84).lerp(Color(0.95, 0.74, 0.66), rose * 0.5).lerp(Color(0.36, 0.44, 0.70), nuit)
	env.ambient_light_energy = lerpf(0.60, 0.46, nuit) + gris * 0.10 + eclair * 0.5
	jeu.ciel_m.set_shader_parameter("nuit", nuit)
	RenderingServer.global_shader_parameter_set("nuit", nuit)
	# les phares s'allument tout seuls a la tombee de la nuit
	if jeu.mode == "auto" and jeu.auto and (nuit > 0.5) != noir:
		noir = nuit > 0.5
		jeu.auto.allumer(noir)
	jeu.ciel_m.set_shader_parameter("rose", rose)
	jeu.ciel_m.set_shader_parameter("gris", gris)
	env.fog_light_color = Color(0.74, 0.86, 0.95).lerp(Color(0.95, 0.72, 0.58), rose * 0.5).lerp(Color(0.10, 0.15, 0.30), nuit).lerp(Color(0.72, 0.75, 0.78), gris * 0.6 * (1.0 - nuit))
	if brume > 0.02 and jeu.papier < 0.5:
		var d: float = jeu.dist if jeu.mode == "carte" else 60.0
		env.fog_density = maxf(env.fog_density, brume * 0.9 / maxf(700.0, d * 3.2))
	_dehors()
	if pluie > 0.02 or neige > 0.02 or eclair > 0.0:
		for g in gouttes:
			g[1] += dt * g[2] * (0.14 if neige > pluie else 1.7)
			g[0] += dt * (sin(g[1] * 9.0 + g[2] * 7.0) * 0.02 if neige > pluie else -0.12)
			if g[1] > 1.0: g[1] -= 1.0; g[0] = randf()
			if g[0] < 0.0: g[0] += 1.0
		queue_redraw()
		visible = true
	else: visible = false

## dans une cabine, la pluie tombe dehors : de vraies gouttes derriere les vitres
var averse: MultiMeshInstance3D
func _cabine() -> Node3D:
	if jeu.mode == "poste":
		var c = jeu.poste.cab
		return c if c != null and is_instance_valid(c) and c.visible else null
	if jeu.mode == "auto" and jeu.hab != null and is_instance_valid(jeu.hab) and jeu.hab.visible and jeu.vue_int: return jeu.hab
	return null
func _dehors() -> bool:
	var c := _cabine()
	var f := maxf(pluie, neige) * ouvert
	if c == null or f < 0.02:
		if averse: averse.visible = false
		return c != null
	if averse == null:
		averse = MultiMeshInstance3D.new()
		var mm := MultiMesh.new()
		mm.transform_format = MultiMesh.TRANSFORM_3D
		var q := QuadMesh.new()
		mm.mesh = q
		mm.instance_count = 620
		for i in 620: mm.set_instance_transform(i, Transform3D())
		averse.multimesh = mm
		var m := ShaderMaterial.new()
		m.shader = load("res://averse.gdshader")
		averse.material_override = m
		averse.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		averse.custom_aabb = AABB(Vector3(-1e6, -1e4, -1e6), Vector3(2e6, 2e4, 2e6))
		averse.layers = 512
		jeu.add_child(averse)
	averse.visible = true
	averse.multimesh.visible_instance_count = int(620 * clampf(f, 0.0, 1.0))
	var mt: ShaderMaterial = averse.material_override
	mt.set_shader_parameter("oeil", jeu.cam.global_position)
	mt.set_shader_parameter("vers", c.global_transform.affine_inverse())
	mt.set_shader_parameter("creux", c.creux())
	mt.set_shader_parameter("neige", 1.0 if neige > pluie else 0.0)
	mt.set_shader_parameter("teinte", Color(1, 1, 1, 0.9) if neige > pluie else Color(0.80, 0.88, 0.96, 0.5))
	return true

func _draw() -> void:
	if jeu.vue_int or jeu.mode == "poste": if _cabine() != null: return
	if jeu.papier > 0.5 or jeu.mode == "carte" and jeu.dist > 5000.0: return
	var bl := neige > pluie
	var n := int(gouttes.size() * maxf(pluie, neige) * ouvert)
	for i in n:
		var g: Array = gouttes[i]
		var p := Vector2(g[0] * size.x, g[1] * size.y)
		if bl: draw_circle(p, 1.3 * g[2] + 0.4, Color(1, 1, 1, 0.85), true, -1, true)
		else: draw_line(p, p + Vector2(-2.6, 13.0) * g[2], Color(0.80, 0.88, 0.96, 0.42), 1.3, true)
