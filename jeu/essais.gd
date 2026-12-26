extends Node
## Photos et controles automatiques, faits par GitHub avant chaque envoi.
var jeu: Node3D
func attendre() -> void:
	for i in 12: await get_tree().process_frame
	var n = 0
	while (not jeu.monde.charge() or jeu.monde.det_n) and n < 900:
		n += 1
		await get_tree().process_frame
	for i in 4: await get_tree().process_frame

func photo(nom: String) -> void:
	await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_jpg("/tmp/photos/%s.jpg" % nom, 0.9)
	print("PHOTO %s : %d triangles de sol et maisons, dessins %d, primitives %d, memoire video %.0f Mo" % [nom, jeu.monde.triangles(), RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME), RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME), RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_VIDEO_MEM_USED) / 1048576.0])

func vue(nom: String, x: float, z: float, d: float, l := 0.0) -> void:
	jeu.mode = "carte"
	jeu.cible = Vector3(x, jeu.hauteur(x, z), z)
	jeu.dist = d
	jeu.lacet = l
	await attendre()
	await photo(nom)

func _ready() -> void:
	await get_tree().process_frame
	if DisplayServer.get_name() == "headless":
		await _controles()
		get_tree().quit()
		return
	await vue("01-france", 16400, 11200, 21000)
	await vue("02-region-nice", 24050, 17800, 5200)
	await vue("03-paris", 14000, 5200, 1500)
	await vue("04-nice", 24050, 18620, 900)
	await vue("05-nice-pres", 24050, 18620, 230, 0.6)
	await vue("06-nice-rue", 24050, 18620, 95, 0.6)
	await vue("07-montagne", 25500, 14000, 2600, 0.4)
	await jeu.conduire()
	for i in 40: await get_tree().physics_frame
	await attendre()
	await photo("08-auto")
	jeu.vue_int = true
	for i in 3: await get_tree().process_frame
	await photo("09-interieur")
	jeu.vue_int = false
	print("FIN DES ESSAIS")
	get_tree().quit()

func _controles() -> void:
	await jeu.conduire()
	for i in 40: await get_tree().physics_frame
	await _hitbox()
	await _robot()
	print("FIN DES CONTROLES")

func _hitbox() -> void:
	# un rayon horizontal vers chaque maison du voisinage : il doit s'arreter dessus
	var sp: PhysicsDirectSpaceState3D = jeu.get_world_3d().direct_space_state
	var ok = 0; var rate = 0; var vol = 0; var n = 0
	for k in jeu.monde.vis:
		var d: Dictionary = jeu.monde.vis[k]
		if not d.corps.is_valid(): continue
		var h: PackedFloat32Array = d.h
		for i in range(0, h.size(), 8):
			var c = Vector3(h[i], h[i + 7] + 1.5, h[i + 2])
			var r = sp.intersect_ray(PhysicsRayQueryParameters3D.create(c + Vector3(0, 60, 0), c))
			if r: ok += 1
			else: rate += 1
			# coins : le bas du socle doit etre sous le sol
			var b = Basis(Vector3.UP, h[i + 3])
			for q in [Vector3(0.5, 0, 0.5), Vector3(-0.5, 0, 0.5), Vector3(0.5, 0, -0.5), Vector3(-0.5, 0, -0.5)]:
				var p = Vector3(h[i], 0, h[i + 2]) + b * (q * Vector3(h[i + 4] + 0.8, 0, h[i + 6] + 0.8))
				var bas = h[i + 1] - h[i + 5] / 2
				var s = sp.intersect_ray(PhysicsRayQueryParameters3D.create(Vector3(p.x, h[i + 7] + 0.6, p.z), Vector3(p.x, bas - 8, p.z)))
				n += 1
				if s and s.position.y < bas + 0.05: vol += 1
	print("HITBOX maisons solides %d, traversables %d ; coins controles %d, coins qui flottent %d ; %s" % [ok, rate, n, vol, jeu.monde.hit])

func _robot() -> void:
	jeu.robot = true
	var q: Array = jeu.trafic.depart(jeu.NICE)
	var a: PackedVector3Array = q[2]
	var k: int = q[3]
	var au: VehicleBody3D = jeu.auto
	var bas = 0; var bloque = 0; var vm = 0.0; var par = 0.0; var der = au.global_position; var cote = 1.0; var haut = 0.0
	for pas in 60 * 150:
		await get_tree().physics_frame
		var p = au.global_position
		while k < a.size() - 2 and Vector2(a[k].x - p.x, a[k].z - p.z).length() < 9.0: k += 1
		if k >= a.size() - 3: break
		var di = (a[k + 1] - a[k]).normalized()
		var vise = a[k] + Vector3(-di.z, 0, di.x) * jeu.trafic.voie * cote
		var l = au.global_basis.inverse() * (vise - p)
		au.volant = clampf(-atan2(l.x, l.z) * 2.2, -1, 1)
		var v: float = au.vitesse()
		var vb = 12.0 / (1.0 + absf(au.volant) * 1.2)
		au.gaz = 0.7 if v < vb else 0.0
		au.frein = 0.4 if v > vb + 2 else 0.0
		vm = maxf(vm, v)
		if p.y < a[k].y - 4: bas += 1
		haut = maxf(haut, absf(au.linear_velocity.y))
		if pas > 120 and v < 0.3: bloque += 1
		par += Vector2(p.x - der.x, p.z - der.z).length()
		der = p
	print("ROBOT %.0f m parcourus, vitesse max %.0f km/h, sous le sol %d, bloque %.1f s, chocs %d, secousse max %.1f m/s, trait %d sur %d" % [par, vm * 3.6, bas, bloque / 60.0, au.chocs, haut, k, a.size()])
