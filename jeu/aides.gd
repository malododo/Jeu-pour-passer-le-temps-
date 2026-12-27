extends Node
## Ce qui entoure la conduite : l'adherence selon la meteo et le sol, les trois niveaux d'aide,
## les retroviseurs et le plan des rues voisines pour la petite carte.
const P := preload("res://pieces.gd")
var jeu: Node3D
var auto: VehicleBody3D
var ici := {}              # la rue sous les roues
var adh := 1.0
var tic := 0
var freinee := 0.0
var garde := 0.0

func niveau() -> String: return jeu.partie.reglage("aide", "normal")

## --- le trajet a suivre : trait vert sur la petite carte, fleches posees sur la route ---
var guide := PackedVector3Array()
var g_cum := PackedFloat32Array()
var g_i := 0
var g_nom := ""
var g_but := Vector3.ZERO
var g_reste := 0.0
var fleches: MeshInstance3D
func tracer(p: Vector3, n: String) -> bool:
	var re: RefCounted = jeu.li.re
	var o := auto.global_position
	var a: Dictionary = re.accrocher(o.x, o.z, 120.0)
	var b := {}
	for r: float in [60.0, 200.0, 600.0, 1600.0]:
		b = re.accrocher(p.x, p.z, r)
		if b.size(): break
	if a.is_empty() or b.is_empty(): return false
	var c: PackedVector3Array = re.chemin({"e": a.e, "s": a.s}, {"e": b.e, "s": b.s})
	if c.size() < 2: return false
	guide = c
	g_cum = PackedFloat32Array([0.0])
	for i in range(1, c.size()): g_cum.append(g_cum[i - 1] + c[i].distance_to(c[i - 1]))
	g_i = 0; g_nom = n; g_but = p
	g_reste = g_cum[g_cum.size() - 1]
	_poser_fleches()
	return true
func lacher() -> void:
	guide = PackedVector3Array()
	g_tour = []
	if fleches: fleches.queue_free(); fleches = null
func trait_guide() -> Array:
	if guide.is_empty(): return []
	var o := PackedVector2Array()
	for i in range(maxi(0, g_i - 3), mini(guide.size(), g_i + 90)):
		o.append(Vector2(guide[i].x, guide[i].z))
		if g_cum[i] - g_cum[g_i] > RAY * 1.6: break
	return [[o, 2.6]]
func _suivre(p: Vector3) -> void:
	# ou en est-on ? on ne cherche que devant, et un peu derriere
	var bd := 1e9; var bi := g_i
	for i in range(maxi(0, g_i - 4), mini(guide.size(), g_i + 40)):
		var d := Vector2(guide[i].x - p.x, guide[i].z - p.z).length()
		if d < bd: bd = d; bi = i
	g_i = bi
	g_reste = g_cum[g_cum.size() - 1] - g_cum[g_i]
	if g_reste < 28.0 and bd < 30.0:
		var n := g_nom
		lacher()
		if jeu.bus.en_cours(): return
		jeu.li.nou.arrive()
		jeu.dire("Tu es arrivé" + (" : " + n if n else ""), "bon")
		return
	if bd > 70.0:
		# sorti du trajet : on en cherche un autre
		if not tracer(g_but, g_nom): lacher()
		return
	_virage()
	_poser_fleches()
## le prochain vrai virage : [cote, metres]
var g_tour := []
func _virage() -> void:
	g_tour = []
	var i := g_i + 1
	while i < guide.size() - 1 and g_cum[i] - g_cum[g_i] < 260.0:
		var a := i; var b := i
		while a > 0 and g_cum[i] - g_cum[a] < 12.0: a -= 1
		while b < guide.size() - 1 and g_cum[b] - g_cum[i] < 12.0: b += 1
		var u := Vector2(guide[i].x - guide[a].x, guide[i].z - guide[a].z); var v := Vector2(guide[b].x - guide[i].x, guide[b].z - guide[i].z)
		var t := u.angle_to(v)
		if absf(t) > 0.62 and u.length() > 1.0 and v.length() > 1.0:
			g_tour = [signf(t), g_cum[i] - g_cum[g_i], i]
			return
		i += 1
func _poser_fleches() -> void:
	if fleches == null:
		fleches = MeshInstance3D.new()
		var m := StandardMaterial3D.new()
		m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		m.vertex_color_use_as_albedo = true
		m.vertex_color_is_srgb = true
		m.cull_mode = BaseMaterial3D.CULL_DISABLED
		m.no_depth_test = false
		m.render_priority = 1
		fleches.material_override = m
		fleches.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		fleches.top_level = true
		jeu.add_child(fleches)
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var n := 0
	var pas := 13.0
	var s: float = ceilf((g_cum[g_i] + 10.0) / pas) * pas
	var i := g_i
	while n < 11 and s < g_cum[g_cum.size() - 1] - 3.0:
		while i < guide.size() - 2 and g_cum[i + 1] < s: i += 1
		var t := (s - g_cum[i]) / maxf(0.01, g_cum[i + 1] - g_cum[i])
		var d := (guide[i + 1] - guide[i]).normalized()
		var c := d.cross(Vector3.UP).normalized()
		var o := guide[i].lerp(guide[i + 1], t) + c * 1.75
		# relevee vers le conducteur, et plus grande au loin : elle se lit a la meme taille partout
		var l: float = s - g_cum[g_i]
		var g: float = 1.0 + clampf((l - 12.0) / 70.0, 0.0, 1.0) * 0.75
		var av := (d * 0.80 + Vector3.UP * 0.60).normalized()
		_chevron(st, o + Vector3(0, 0.16 + 0.62 * g, 0), av, c, g)
		s += pas
		n += 1
	# au virage, un grand panneau de fleches en travers, tourne vers toi
	if g_tour.size() > 2 and g_tour[1] < 150.0:
		var k: int = g_tour[2]
		var a := maxi(0, k - 1)
		while a > 0 and g_cum[k] - g_cum[a] < 10.0: a -= 1
		var d := guide[k] - guide[a]; d.y = 0.0; d = d.normalized()
		var c: Vector3 = d.cross(Vector3.UP).normalized() * float(g_tour[0])
		for q in 3: _chevron(st, guide[k] + d * 4.5 + c * (q * 1.9 - 1.9) + Vector3(0, 2.0, 0), c, Vector3.UP, 0.95)
		n += 1
	fleches.mesh = st.commit() if n else null
## un chevron epais aux bouts ronds : bord sombre, lisere blanc, coeur vert vif ; av = ou il pointe, co = son travers
func _chevron(st: SurfaceTool, o: Vector3, av: Vector3, co: Vector3, g: float) -> void:
	var no := co.cross(av).normalized()
	var oeil: Vector3 = jeu.cam.global_position - o
	if no.dot(oeil) < 0.0: no = -no
	for z in [[0.62, Color("12352a"), 0.0], [0.52, Color.WHITE, 0.025], [0.36, Color("12c95a"), 0.05]]:
		var ray: float = z[0] * g
		var h: Vector3 = no * z[2]
		var A := o - av * 0.62 * g - co * 1.15 * g + h; var B := o + av * 0.62 * g + h; var C := o - av * 0.62 * g + co * 1.15 * g + h
		st.set_color(z[1])
		for q in [[A, B], [B, C]]:
			var u: Vector3 = (q[1] - q[0]).normalized()
			var w: Vector3 = no.cross(u).normalized() * ray
			for x in [q[0] - w, q[1] - w, q[1] + w, q[0] - w, q[1] + w, q[0] + w]: st.add_vertex(x)
		for b in [A, B, C]:
			for k in 12: st.add_vertex(b); st.add_vertex(b + (av * cos(k * TAU / 12.0) + co * sin(k * TAU / 12.0)) * ray); st.add_vertex(b + (av * cos((k + 1) * TAU / 12.0) + co * sin((k + 1) * TAU / 12.0)) * ray)
func _exit_tree() -> void: if fleches and is_instance_valid(fleches): fleches.queue_free()

func _physics_process(_dt: float) -> void:
	if auto == null or jeu.mode != "auto": return
	tic += 1
	var p := auto.global_position
	if tic % 12 == 0 and guide.size(): _suivre(p)
	if tic % 5 == 0 and jeu.li.re.pret: ici = jeu.li.re.accrocher(p.x, p.z, 16.0)
	if tic % 20 == 0: _sol()
	garde = 0.0; freinee = 0.0
	var ni := niveau()
	auto.tenue = 0.35 if ni == "realiste" else 1.0
	if jeu.robot or ni == "realiste" or ici.is_empty():
		auto.aide_v = 0.0; auto.aide_f = 0.0
		return
	var v: float = auto.vitesse()
	if v > 2.0 and auto.marche == 1:
		var f := auto.global_basis.z; f.y = 0; f = f.normalized()
		var d: Vector3 = ici.dir
		var sens := 1.0
		if d.dot(f) < 0: d = -d; sens = -1.0
		var dr := Vector3(-d.z, 0, d.x)
		var th := asin(clampf(f.dot(dr), -1, 1))      # l'auto vise trop a droite : positif
		if absf(th) < 0.5:
			var w: float = clampf(jeu.li.re.largeur(ici.e), 2.4, 7.0)
			var ec: float = (p - ici.p).dot(dr) - w * 0.5
			var k := 1.0 if ni == "facile" else 0.3
			# le pouce commande toujours : l'aide s'efface des que l'on tourne vraiment
			k *= 1.0 - smoothstep(0.12, 0.5, absf(auto.volant))
			garde = clampf(-ec * 0.10 - th * 1.5, -0.55, 0.55) * k
		if ni == "facile":
			# le virage qui vient : assez lent pour le prendre sans sortir
			var L: float = 8.0 + v * 1.5
			var a := _devant(sens, L * 0.35); var b := _devant(sens, L)
			if a != Vector3.ZERO and b != Vector3.ZERO:
				var an := absf(Vector2(d.x, d.z).angle_to(Vector2(b.x - a.x, b.z - a.z)))
				if an > 0.12 and an < 2.2:
					var sur := sqrt(5.2 * adh * L / an)
					if v > sur + 1.0: freinee = clampf((v - sur) / 7.0, 0.0, 0.75)
	auto.aide_v = lerpf(auto.aide_v, garde, 0.15)
	auto.aide_f = lerpf(auto.aide_f, freinee, 0.2)

## le point de la rue a L metres devant
func _devant(sens: float, L: float) -> Vector3:
	var pts: PackedVector3Array = jeu.li.re.ligne(ici.e)
	var s: float = float(ici.s) + sens * L
	if s < 0: return pts[0]
	for i in range(1, pts.size()):
		var l := Vector2(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z).length()
		if s <= l: return pts[i - 1].lerp(pts[i], s / maxf(l, 0.01))
		s -= l
	return pts[pts.size() - 1]

func _sol() -> void:
	var t: Node = jeu.temps
	var an: int = int(auto.fiche.get("y", 1990))
	adh = lerpf(1.0, 0.76, clampf(t.pluie, 0, 1)) * lerpf(1.0, 0.52, clampf(t.neige, 0, 1))
	# herbe, sable et terre accrochent moins que la rue
	if jeu.li.re.pret and (ici.is_empty() or ici.d > jeu.li.re.largeur(ici.e) + 2.5): adh *= 0.78
	var dans: bool = jeu.li.re.pret and not ici.is_empty() and ici.d <= jeu.li.re.largeur(ici.e) + 0.4
	auto.rugueux = lerpf(auto.rugueux, (0.62 if jeu.li.pa.an() < 1922 and jeu.li.pa.en_jeu else 0.12) if dans else 0.9, 0.12)
	# des pneus minces d'autrefois aux larges pneus des sportives
	adh *= 0.80 if an < 1925 else 0.9 if an < 1950 else 1.0
	if float(auto.fiche.get("v", 150)) > 195.0: adh *= 1.08
	auto.adherer(adh)

## --- petite carte : les rues a moins de 190 m, refaites quand on a avance ---
const RAY := 190.0
var plan := []
var plan_o := Vector2(1e9, 0)
var fond: ImageTexture
var fond_o := Vector2.ZERO
func rues() -> Array:
	var p := Vector2(auto.global_position.x, auto.global_position.z)
	if p.distance_to(plan_o) < 40.0: return plan
	plan_o = p
	plan = []
	var re: RefCounted = jeu.li.re
	if not re.pret: return plan
	var vus := {}
	var r := RAY + 45.0
	for i in range(maxi(0, int((p.x - r) / 128.0)), mini(re.gx - 1, int((p.x + r) / 128.0)) + 1):
		for j in range(maxi(0, int((p.y - r) / 128.0)), mini(re.gz - 1, int((p.y + r) / 128.0)) + 1):
			var g: int = j * re.gx + i
			for k in range(re.cd[g], re.cd[g + 1]): vus[re.cl[k]] = true
	for e in range(re.ne, re.rues.size() / 8): if re.rues[e * 8 + 4] >= 0 and re.boites[e - re.ne].grow(r).has_point(p): vus[e] = true
	for e in vus:
		var o := PackedVector2Array()
		for q in re.ligne(e): o.append(Vector2(q.x, q.z))
		plan.append([o, re.largeur(e)])
	# terre et eau, en petit : 40 carres de cote
	var im := Image.create(40, 40, false, Image.FORMAT_RGB8)
	fond_o = p
	for y in 40: for x in 40:
		var q := p + (Vector2(x, y) - Vector2(19.5, 19.5)) * (r * 2.0 / 40.0)
		im.set_pixel(x, y, Color("6fb3c4") if jeu.li.rail.haut(q.x, q.y) < 0.2 else Color("dfe6bd"))
	if fond == null: fond = ImageTexture.create_from_image(im)
	else: fond.update(im)
	return plan

## --- retroviseurs : une petite image de l'arriere, refaite une fois sur trois ---
var retro := []
const RETRO := Vector3(0.0, 1.338, 0.36)      # contre le haut du pare-brise : la route reste degagee
const RETRO_A := -0.52
func miroirs(hab: Node3D, ouverte: bool) -> void:
	for q in ([] if ouverte else [[RETRO + Basis(Vector3.UP, RETRO_A) * Vector3(0, 0, -0.0165), Vector2(0.158, 0.041), Vector2i(288, 74), 30.0, 0.0, RETRO_A]]) + [[Vector3(0.90, 1.0, 0.62) + Basis(Vector3.UP, 0.42) * Vector3(0, 0, -0.0520), Vector2(0.134, 0.088), Vector2i(144, 94), 36.0, 0.16, 0.42]]:
		var sv := SubViewport.new()
		sv.size = q[2]
		sv.render_target_update_mode = SubViewport.UPDATE_DISABLED
		sv.positional_shadow_atlas_size = 0
		sv.msaa_3d = Viewport.MSAA_DISABLED
		sv.mesh_lod_threshold = 5.0
		sv.world_3d = jeu.get_world_3d()
		var c := Camera3D.new()
		c.fov = q[3]
		c.keep_aspect = Camera3D.KEEP_HEIGHT if q[2].x < 200 else Camera3D.KEEP_WIDTH
		if q[2].x > 200: c.fov = 52.0
		c.near = 0.3
		c.far = 260.0
		c.cull_mask = 1
		sv.add_child(c)
		hab.add_child(sv)
		var m := MeshInstance3D.new()
		var mesh := QuadMesh.new()
		mesh.size = q[1]
		m.mesh = mesh
		var ma := StandardMaterial3D.new()
		ma.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		ma.albedo_texture = sv.get_texture()
		# comme dans un vrai miroir : la gauche reste a gauche
		ma.uv1_scale = Vector3(-1, 1, 1)
		ma.uv1_offset = Vector3(1, 0, 0)
		ma.cull_mode = BaseMaterial3D.CULL_DISABLED
		m.material_override = ma
		m.position = q[0]
		m.rotation.y = PI + q[5]
		m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		m.layers = 2
		hab.add_child(m)
		m.visible = false
		retro.append([sv, c, q[0], q[4], m, 0])

func _process(_dt: float) -> void:
	if retro.is_empty() or auto == null: return
	var on: bool = jeu.partie.reglage("retro", true)
	var n := Engine.get_process_frames()
	for i in retro.size():
		var r: Array = retro[i]
		if not is_instance_valid(r[0]): retro.clear(); return
		# une glace sombre tant que sa premiere image n'est pas faite, jamais une memoire brouillee
		r[4].visible = on and r[5] > 1
		if not on or not jeu.vue_int or jeu.mode != "auto" or n % (retro.size() * 3) != i * 3: continue
		var ar: float = -auto.fiche.get("lon", 2.0)
		# la camera regarde vers l'arriere, depuis le coffre ou le cote
		r[1].global_transform = auto.vu * Transform3D(Basis(Vector3.UP, r[3]) * Basis(Vector3.RIGHT, -0.05), Vector3(r[2].x * (1.15 if r[3] > 0 else 0.0), 1.15, ar if r[3] == 0.0 else 0.2))
		r[5] += 1
		r[0].render_target_update_mode = SubViewport.UPDATE_ONCE
