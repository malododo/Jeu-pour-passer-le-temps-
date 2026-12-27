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

func _physics_process(_dt: float) -> void:
	if auto == null or jeu.mode != "auto": return
	tic += 1
	var p := auto.global_position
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
func miroirs(hab: Node3D, ouverte: bool) -> void:
	for q in ([] if ouverte else [[Vector3(0.115, 1.215, 0.30) + Basis(Vector3.UP, -0.40) * Vector3(0, 0, -0.0190), Vector2(0.216, 0.052), Vector2i(288, 70), 30.0, 0.0, -0.40]]) + [[Vector3(0.90, 1.0, 0.62) + Basis(Vector3.UP, 0.42) * Vector3(0, 0, -0.0520), Vector2(0.134, 0.088), Vector2i(144, 94), 36.0, 0.16, 0.42]]:
		var sv := SubViewport.new()
		sv.size = q[2]
		sv.render_target_update_mode = SubViewport.UPDATE_DISABLED
		sv.positional_shadow_atlas_size = 0
		sv.msaa_3d = Viewport.MSAA_DISABLED
		sv.world_3d = jeu.get_world_3d()
		var c := Camera3D.new()
		c.fov = q[3]
		c.keep_aspect = Camera3D.KEEP_HEIGHT if q[2].x < 200 else Camera3D.KEEP_WIDTH
		if q[2].x > 200: c.fov = 52.0
		c.near = 0.3
		c.far = 420.0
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
		retro.append([sv, c, q[0], q[4], m])

func _process(_dt: float) -> void:
	if retro.is_empty() or auto == null: return
	var on: bool = jeu.partie.reglage("retro", true)
	var n := Engine.get_process_frames()
	for i in retro.size():
		var r: Array = retro[i]
		if not is_instance_valid(r[0]): retro.clear(); return
		r[4].visible = on
		if not on or not jeu.vue_int or jeu.mode != "auto" or n % (retro.size() * 2) != i * 2: continue
		var ar: float = -auto.fiche.get("lon", 2.0)
		# la camera regarde vers l'arriere, depuis le coffre ou le cote
		r[1].global_transform = auto.global_transform * Transform3D(Basis(Vector3.UP, r[3]) * Basis(Vector3.RIGHT, -0.05), Vector3(r[2].x * (1.15 if r[3] > 0 else 0.0), 1.15, ar if r[3] == 0.0 else 0.2))
		r[0].render_target_update_mode = SubViewport.UPDATE_ONCE
