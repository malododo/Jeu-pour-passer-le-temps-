extends VehicleBody3D
## L'auto du joueur : vraie physique, vraies hitbox.
var gaz := 0.0
var frein := 0.0
var volant := 0.0
var marche := 1
var chocs := 0
var sol := 1.0             # adherence du moment : 1 sec, moins sous la pluie et la neige
var braque := 0.0
var couche := 0.0
var redresse := 0
var v_avant := Vector3.ZERO
var v_avant_ok := false
var catapultes := 0
var vmax := 185.0 / 3.6

var corps: MeshInstance3D
var force := 4600.0
var ech := 1.0             # poids par rapport a une petite auto de 1 050 kg
var fiche := {}
var aide_v := 0.0          # l'aide a la conduite tient la voie
var aide_f := 0.0          # et freine avant les virages
var tenue := 1.0
var roues := []
var tournent := []         # les roues dessinees
var chemin := 0.0
var plein := 1.0            # reservoir : 1 plein, 0 vide
var bidon := false
var sale := 0.0             # 0 brillante, 1 couverte de boue ; la pluie et les chemins salissent, la station lave
var sale_vu := -1.0
var pluie := 0.0
var reserve := false       # la reserve est deja annoncee
func roues_vues(L: Array) -> void: tournent = L
## bus articule : la remorque suit, elle coupe un peu les virages comme une vraie
var plis := []             # [place du soufflet, longueur jusqu'a l'essieu]
var caps := []             # cap de chaque caisse, dans le monde
func articuler(L: Array, arriere: float) -> void:
	plis = []; caps = []
	var P_ := L.filter(func(x): return x < 0.0)
	P_.sort(); P_.reverse()
	for i in P_.size(): plis.append([P_[i], maxf(2.5, (P_[i] - (P_[i + 1] if i < P_.size() - 1 else arriere)) * 0.72)])
func _plier(d: float) -> void:
	if plis.is_empty() or corps == null: return
	var z := global_basis.z; var h := atan2(z.x, z.z)
	if caps.size() != plis.size():
		caps = []
		for q in plis: caps.append(h)
	var X := Vector4.ZERO; var A := Vector4.ZERO; var n := plis.size()
	for i in n:
		var de: float = h if i == 0 else caps[i - 1]
		caps[i] = wrapf(caps[i] + d / plis[i][1] * sin(de - caps[i]), -PI, PI)
		var r := clampf(wrapf(caps[i] - de, -PI, PI), -0.9, 0.9)
		caps[i] = de + r
		X[n - 1 - i] = plis[i][0]; A[n - 1 - i] = -r
	corps.set_instance_shader_parameter("pli_x", X)
	corps.set_instance_shader_parameter("pli_a", A)
func _tourner_roues(dt: float) -> void:
	chemin += vitesse() * dt
	_plier(vitesse() * dt)
	# un plein fait environ 40 km de la carte : elle est six fois plus petite que la vraie France
	plein = maxf(0.0, plein - absf(vitesse()) * dt / 40000.0 * (0.8 + 0.6 * gaz))
	# sur route seche, il faut trente kilometres pour etre bien sale ; un chemin ou la pluie vont dix fois plus vite
	sale = minf(1.0, sale + absf(vitesse()) * dt / 30000.0 * (1.0 + 9.0 * smoothstep(0.3, 0.9, rugueux) + 7.0 * pluie))
	if corps and absf(sale - sale_vu) > 0.02: sale_vu = sale; corps.set_instance_shader_parameter("crasse", sale)
	if tournent.is_empty() and corps: corps.set_instance_shader_parameter("tour", fmod(chemin, 4000.0))
	for w in tournent:
		var b := Basis(Vector3.UP, braque if w[2] else 0.0) * Basis(Vector3(0, 0, 1), -fposmod(chemin / w[1], TAU))
		# le beau cote de la roue regarde toujours dehors
		w[0].basis = b if w[3] > 0.0 else b * Basis(Vector3.UP, PI)
## la carrosserie se pose a la bonne hauteur : le bas des pneus touche la route, sans s'y enfoncer
func _poser_corps(dt: float) -> void:
	var s := 0.0; var n := 0
	for w in roues:
		if w.is_in_contact():
			s += to_local(w.get_contact_point()).y
			n += 1
	if n: corps.position.y = lerpf(corps.position.y, clampf(s / n + 0.01, -0.15, 0.30), 1.0 - exp(-8.0 * dt))
func adherer(k: float) -> void:
	for i in roues.size(): roues[i].wheel_friction_slip = (1.75 if i < 2 else 1.9) * k
var demi := Vector2(0.9, 2.1)      # demi-largeur, demi-longueur
func preparer(c_: MeshInstance3D, ab: AABB, fi := {}) -> void:
	corps = c_
	fiche = fi.duplicate()
	mass = clampf(96.0 * ab.size.x * ab.size.y * ab.size.z, 420.0, 6500.0)
	ech = mass / 1050.0
	# la vitesse de la fiche est celle qu'on atteint vraiment ; l'acceleration vient de la fiche aussi
	vmax = fi.get("v", 170.0) / 3.6 * 1.015
	force = mass * 2.4 * pow(fi.get("ac", 2.6) / 2.6, 0.62)
	linear_damp_mode = RigidBody3D.DAMP_MODE_REPLACE
	linear_damp = 0.0
	center_of_mass_mode = RigidBody3D.CENTER_OF_MASS_MODE_CUSTOM
	center_of_mass = Vector3(0, 0.08, 0.05)
	continuous_cd = true
	contact_monitor = true
	max_contacts_reported = 4
	# tout ce qui se voit est porte par un support a part : il glisse entre deux calculs de la route, l'auto ne tremble plus
	porte = Node3D.new()
	porte.top_level = true
	add_child(porte)
	caisse = Node3D.new()
	porte.add_child(caisse)
	corps.rotation.y = -PI / 2
	caisse.add_child(corps)
	var om := MeshInstance3D.new()
	om.mesh = preload("res://trafic.gd").tache(ab.size.z * 1.45, ab.size.x * 1.25)
	om.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	porte.add_child(om)
	_feux(ab)
	var f := BoxShape3D.new()
	f.size = Vector3(ab.size.z * 0.96, ab.size.y * 0.55, ab.size.x * 0.97)
	var c := CollisionShape3D.new()
	c.shape = f
	c.position = Vector3(0, ab.size.y * 0.55 + 0.05, 0)
	add_child(c)
	for q in [Vector3(1, 0, 1), Vector3(-1, 0, 1), Vector3(1, 0, -1), Vector3(-1, 0, -1)]:
		var w := VehicleWheel3D.new()
		w.position = Vector3(q.x * (ab.size.z * 0.5 - 0.16), 0.52, q.z * ab.size.x * 0.32)
		w.wheel_radius = 0.32
		w.wheel_rest_length = 0.2
		w.suspension_travel = 0.22
		w.suspension_stiffness = 48
		w.damping_compression = 0.45 * 2.0 * sqrt(48.0)
		w.damping_relaxation = 0.6 * 2.0 * sqrt(48.0)
		w.suspension_max_force = 12000 * ech
		w.wheel_friction_slip = 1.75 if q.z > 0 else 1.9
		w.wheel_roll_influence = 0.015
		w.use_as_steering = q.z > 0
		w.use_as_traction = q.z > 0
		add_child(w)
		roues.append(w)
	fiche["lon"] = ab.size.x * 0.5 + 0.1
	_caractere()
	demi = Vector2(ab.size.z * 0.5, ab.size.x * 0.5)

## phares et clignotants
var phares := false
var cligne := 0            # 1 a gauche, -1 a droite
var tourne := false
var feux := []
var lampe: SpotLight3D
func _feux(ab: AABB) -> void:
	for q in [[1, 1], [-1, 1], [1, -1], [-1, -1]]:
		var m := MeshInstance3D.new()
		var s := SphereMesh.new()
		s.radius = 0.075; s.height = 0.15; s.radial_segments = 10; s.rings = 5
		m.mesh = s
		var ma := StandardMaterial3D.new()
		ma.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		ma.albedo_color = Color("ff9a2e")
		m.material_override = ma
		m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		m.position = Vector3(q[0] * (ab.size.z * 0.5 - 0.10), 0.68, q[1] * (ab.size.x * 0.5 - 0.02))
		m.visible = false
		caisse.add_child(m)
		feux.append([m, q[0]])
	lampe = SpotLight3D.new()
	lampe.position = Vector3(0, 0.75, ab.size.x * 0.5)
	lampe.rotation = Vector3(-0.10, PI, 0)
	lampe.spot_range = 46.0
	lampe.spot_angle = 34.0
	lampe.spot_attenuation = 0.8
	lampe.light_color = Color("ffe9b8")
	lampe.light_energy = 5.0
	lampe.shadow_enabled = false
	lampe.visible = false
	porte.add_child(lampe)
func allumer(v: bool) -> void:
	phares = v
	lampe.visible = v
## l'ecran affiche 60, 90 ou 120 images par seconde, la route est calculee 60 fois : entre les deux, on place l'auto exactement ou elle est
var porte: Node3D
var caisse: Node3D
var vu := Transform3D.IDENTITY
var t_av := Transform3D.IDENTITY
var t_ap := Transform3D.IDENTITY
var t_ok := false
var acc := Vector2.ZERO        # ce que ressent la caisse : cote, avant
var pen := Vector2.ZERO        # roulis et tangage
var pen_v := Vector2.ZERO
var rugueux := 0.12          # 0 bitume neuf, 1 paves ou herbe
func noter() -> void:
	var g := global_transform
	if not t_ok or g.origin.distance_to(t_ap.origin) > 4.0: t_av = g
	else: t_av = t_ap
	t_ap = g
	t_ok = true
func voir() -> Transform3D:
	if not t_ok or global_position.distance_to(t_ap.origin) > 4.0: noter()
	vu = t_av.interpolate_with(t_ap, clampf(Engine.get_physics_interpolation_fraction(), 0.0, 1.0))
	if porte: porte.global_transform = vu
	return vu
## la caisse penche dans les virages, plonge au freinage et se cabre un peu a l'acceleration, sur de vrais ressorts
func _ressorts(dt: float) -> void:
	dt = minf(dt, 0.05)
	var mou := mol
	var but := Vector2(clampf(acc.x * 0.0085, -0.085, 0.085), clampf(-acc.y * 0.0065, -0.05, 0.05)) * mou
	for k in 2:
		pen_v += ((but - pen) * 95.0 - pen_v * 11.0) * dt * 0.5
		pen += pen_v * dt * 0.5
	# la route se sent : paves, herbe, trottoir ; plus on va vite, plus ca vibre
	var v := absf(vitesse())
	var am := rugueux * smoothstep(1.0, 14.0, v) * 0.016 * minf(1.2, mol)
	var bo := (sin(chemin * 5.1) * 0.5 + sin(chemin * 11.7 + 1.3) * 0.3 + sin(chemin * 2.3) * 0.4) * am
	# a l'arret, un vieux moteur fait trembler la caisse
	if v < 1.0 and fiche.get("y", 1990) < 1960: bo += sin(Time.get_ticks_msec() * 0.06) * 0.0035
	caisse.transform = Transform3D(Basis(Vector3(0, 0, 1), pen.x + bo * 0.35) * Basis(Vector3(1, 0, 0), pen.y + sin(chemin * 7.3) * am * 0.3), Vector3(0, bo, 0))

func _process(dt: float) -> void:
	if lampe == null: return
	voir()
	_ressorts(dt)
	_tourner_roues(dt)
	_poser_corps(dt)
	var bat := fmod(Time.get_ticks_msec() / 1000.0, 0.8) < 0.45
	for f in feux: f[0].visible = cligne == f[1] and bat
	# le clignotant s'arrete tout seul apres le virage
	if cligne:
		if absf(volant) > 0.35 and signf(volant) == -float(cligne): tourne = true
		elif tourne and absf(volant) < 0.08: tourne = false; cligne = 0

## boite manuelle, en option : trois, quatre ou cinq rapports selon l'epoque
var manuelle := false
var rapport := 1
## boite automatique : elle monte les rapports plus tard quand tu appuies fort, et coupe un instant les gaz en changeant
var coupe := 0.0
var clac := false
func _boite_auto(dt: float) -> void:
	coupe = maxf(0.0, coupe - dt)
	if manuelle or marche <= 0: return
	var re := absf(vitesse()) / pointe(rapport)
	if coupe > 0.0: return
	if re > 0.62 + 0.34 * gaz and rapport < rapports(): rapport += 1
	elif rapport > 1 and absf(vitesse()) < pointe(rapport - 1) * (0.50 + 0.30 * gaz): rapport -= 1
	else: return
	coupe = 0.42 if fiche.get("y", 1990) < 1950 else 0.28 if fiche.get("y", 1990) < 1985 else 0.18
	clac = true
## le caractere de chaque auto : roues motrices, souplesse, tenue
const ARRIERE := ["cv4", "dauphine", "a110", "floride", "caravelle", "cox", "r8", "bagheera", "mustang"]
const AVANT := ["traction", "cv2", "ds", "dsbreak", "ami6", "dyna", "estafette", "r4", "r5", "cx", "gs"]
const MOLLES := ["cv2", "ami6", "ds", "dsbreak", "cx", "gs", "r4", "dyna"]
var arriere := false
var mol := 1.0
func _caractere() -> void:
	var y: int = fiche.get("y", 1990); var id: String = fiche.get("id", "")
	arriere = id in ARRIERE or not id in AVANT and (y < 1965 or fiche.get("lourd", 0) or fiche.get("bus", false))
	mol = 1.75 if id in MOLLES else 1.3 if y < 1950 else 1.0 if y < 1988 else 0.75
	if fiche.get("v", 150) > 195: mol *= 0.6
	for i in roues.size():
		var w: VehicleWheel3D = roues[i]
		w.use_as_traction = (i >= 2) == arriere
		var k := clampf(48.0 / mol, 26.0, 78.0)
		w.suspension_stiffness = k
		w.damping_compression = 0.42 * 2.0 * sqrt(k)
		w.damping_relaxation = 0.58 * 2.0 * sqrt(k)
		w.suspension_travel = 0.22 * minf(1.35, maxf(0.9, mol))
func rapports() -> int:
	var y := int(fiche.get("y", 1990))
	return 3 if y < 1950 else 4 if y < 1985 else 5
## la vitesse la plus haute de ce rapport
func pointe(r: int) -> float: return vmax * pow(float(r) / rapports(), 0.85) * (1.0 if r == rapports() else 0.94)
func regime() -> float: return clampf(absf(vitesse()) / pointe(rapport), 0.0, 1.15)
func passer(d: int) -> bool:
	var r := clampi(rapport + d, 1, rapports())
	# trop vite pour ce rapport : il ne rentre pas, le moteur est protege
	if r == rapport or (d < 0 and absf(vitesse()) > pointe(r) * 1.08): return false
	rapport = r
	return true

func vitesse() -> float:
	return linear_velocity.dot(global_basis.z)

func _physics_process(dt: float) -> void:
	var v := vitesse()
	noter()
	# ce que ressent la caisse
	var va := global_basis.inverse() * (linear_velocity - v_avant) / maxf(dt, 0.001) if v_avant_ok else Vector3.ZERO
	acc = acc.lerp(Vector2(clampf(va.x, -14.0, 14.0), clampf(va.z, -14.0, 14.0)), 1.0 - exp(-9.0 * dt))
	# les roues braquent autant que les pneus peuvent tenir : a grande vitesse, un coup de volant ne jette plus l'auto de cote
	var emp: float = maxf(1.8, fiche.get("lon", 2.0) * 1.28)
	var lim := minf(deg_to_rad(44.0 if fiche.get("bus", false) else 34.0), atan(emp * 11.5 * sol / maxf(4.0, v * v)) + 0.045)
	braque = move_toward(braque, -clampf(volant + aide_v, -1.0, 1.0) * lim, dt * lerpf(1.7, 0.55, clampf(absf(v) / 32.0, 0.0, 1.0)))
	steering = braque
	var pente := 1.0 - pow(clampf(absf(v) / vmax, 0.0, 1.0), 2.0)
	engine_force = gaz * (1.0 - minf(1.0, aide_f * 3.0)) * marche * force * pente / (1.0 + absf(v) * 0.035)
	var tire := 1.0
	_boite_auto(dt)
	if marche > 0 and not manuelle:
		# le premier rapport tire fort, le dernier a peine
		engine_force *= (1.0 + 0.16 * (rapports() - rapport)) * (0.12 if coupe > 0.0 else 1.0)
	if manuelle and marche > 0:
		var re := regime()
		# au bout du rapport le moteur ne pousse plus ; trop haut trop tot, il peine
		tire = lerpf(0.22 if rapport > 1 else 1.0, 1.0, clampf(re / 0.38, 0.0, 1.0)) * (1.0 + 0.10 * (rapports() - rapport)) * (1.0 - smoothstep(0.95, 1.04, re))
		engine_force *= tire
	# en cote, le moteur force un peu plus : aucune auto ne reste plantee dans une montee
	var mon := global_basis.z.y * marche
	if mon > 0.0 and pente > 0.05: engine_force += gaz * marche * mass * 9.8 * mon * 0.85 * minf(1.0, tire)
	if marche < 0 and v < -7.0: engine_force = 0.0
	# pied leve : l'auto ralentit doucement toute seule
	if gaz < 0.05 and absf(v) > 0.4: apply_central_force(-global_basis.z * signf(v) * mass * (0.30 + absf(v) * 0.010 + (0.95 * minf(1.0, regime()) if marche > 0 else 0.2)))
	# l'auto se tient : elle resiste au basculement et se redresse seule
	var haut := global_basis.y
	var axe := haut.cross(Vector3.UP)
	if haut.y < 0.97:
		var roulis := angular_velocity - haut * angular_velocity.dot(haut)
		apply_torque((axe * 17000.0 - roulis * 2600.0) * ech * tenue)
	if haut.y < 0.35: couche += dt
	else: couche = 0.0
	if couche > 1.2:
		couche = 0.0
		redresse += 1
		var av := global_basis.z
		av.y = 0
		if av.length() < 0.1: av = Vector3.FORWARD
		linear_velocity = Vector3.ZERO
		angular_velocity = Vector3.ZERO
		global_transform = Transform3D(Basis(Vector3.UP, atan2(av.x, av.z)), global_position + Vector3(0, 0.9, 0))
	# un choc freine l'auto, il ne la catapulte jamais
	var saut := (linear_velocity - v_avant).length()
	if saut > 9.0 and linear_velocity.length() > v_avant.length() + 3.0 and v_avant_ok:
		linear_velocity = v_avant * 0.35
		angular_velocity *= 0.2
		catapultes += 1
	v_avant = linear_velocity
	v_avant_ok = true
	# jamais projetee en l'air, quoi qu'elle touche
	if linear_velocity.y > 6.0: linear_velocity.y = 6.0
	if angular_velocity.length() > 3.5: angular_velocity = angular_velocity.normalized() * 3.5
	# les freins d'une auto de 1900 ne sont pas ceux d'une auto de 1990
	var fr: float = 0.55 if fiche.get("y", 1990) < 1925 else 0.8 if fiche.get("y", 1990) < 1955 else 1.0
	# route mouillee ou enneigee : il faut freiner plus tot
	brake = (maxf(frein * sol, aide_f) * 42.0) * ech * fr + (0.6 if gaz < 0.05 else 0.0)

## vitesse donnee de l'exterieur (depart, remise en place) : ce n'est pas un choc
func relancer(v: Vector3) -> void:
	linear_velocity = v
	v_avant = v
	t_ok = false
