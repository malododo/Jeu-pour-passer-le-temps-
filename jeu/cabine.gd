extends Node3D
## L'interieur des trains, des trams et des bus, en vrai volume (atelier/bat/cabines.py).
## Repere : avant +z, haut +y, gauche +x, plancher en y = 0. Meme regard que dans les autos : le doigt tourne la tete.
static var J := {}
static var B := PackedByteArray()
static var mailles := {}
var jeu: Node3D
var genre := ""
var oeil := Vector3.ZERO
var bouge := {}            # nom -> [noeuds, base de depart]
var places := []
var gens := []
var ouverte := false
var auto: Node3D
var lacet := 0.0
var tangage := 0.0
var l_doux := 0.0
var t_doux := 0.0
static var zoom := 0.0      # garde quand on se redresse et d'un vehicule a l'autre
var penche := Vector2.ZERO
var p_doux := Vector2.ZERO
var tete := Vector3.ZERO
var v_avant := 0.0
var portes := 0.0          # 0 fermees, 1 ouvertes
var portes_v := 0.0
var t := 0.0
var teinte := Color.WHITE
## la nuit, les plafonniers eclairent la cabine et la salle, et elles seules
const COUCHE := 1024
var lampes := []
static func lampe(ou: Node3D, p: Vector3, portee: float) -> OmniLight3D:
	var l := OmniLight3D.new()
	l.position = p
	l.omni_range = portee
	l.omni_attenuation = 0.8
	l.light_color = Color(1.0, 0.88, 0.68)
	l.light_cull_mask = COUCHE
	l.shadow_enabled = false
	l.visible = false
	ou.add_child(l)
	return l
static func eclairer(L: Array, nuit: float, e: float) -> void:
	for l in L:
		l.visible = nuit > 0.05
		l.light_energy = nuit * e
## la place que prend le vehicule, ou il ne pleut pas : demi-largeur, arriere, avant, haut
func creux() -> Vector4: return Vector4(1.45, -24.0, oeil.z + (1.9 if genre != "vapeur" else 1.2), 2.7)

## la cabine qui va avec ce vehicule ; vide pour une voiture a chevaux, qui garde le siege du cocher
static func genre_de(f: Dictionary, fer: bool, tram: bool) -> String:
	var m := String(f.get("mod", "")); var y := int(f.get("y", 1900))
	if fer:
		if m.begins_with("steam"): return "vapeur"
		var id := String(f.get("id", ""))
		if m.begins_with("tgv") or id.begins_with("tgv") or id in ["eurostar", "thalys", "agv", "v150"]: return "tgv2" if y >= 1993 else "tgv"
		if y >= 1984: return "regio"
		if f.get("elec", false): return "elec2" if y >= 1965 else "elec"
		return "autorail" if m.begins_with("railcar") and y < 1965 else "diesel"
	if String(f.get("id", "")) in ["omni", "omnimp", "char", "diligence", "tramch"]: return ""
	if tram: return "tram0" if y < 1932 else "tram1" if y < 1985 else "tram2"
	return "bus0" if y < 1934 else "bus1" if y < 1964 else "bus2" if y < 1996 else "bus3"

static func _charger() -> void:
	if J.size(): return
	J = JSON.parse_string(FileAccess.get_file_as_string("res://donnees/cabines.json"))
	B = FileAccess.get_file_as_bytes("res://donnees/cabines.bin")

func _maille(e: Array) -> RID:
	var c := int(e[0])
	if not mailles.has(c):
		var b := B.slice(c, c + int(e[1])).decompress(int(e[2]), FileAccess.COMPRESSION_DEFLATE)
		var nv := int(e[3]); var a := Vector3(e[5], e[6], e[7])
		var me := RenderingServer.mesh_create()
		RenderingServer.mesh_add_surface(me, {"primitive": 3, "format": jeu.monde.FMT, "vertex_data": b.slice(0, nv * 16), "attribute_data": b.slice(nv * 16, nv * 20), "vertex_count": nv, "index_data": b.slice(nv * 20), "index_count": int(e[4]), "aabb": AABB(a, Vector3(e[8], e[9], e[10]) - a)})
		mailles[c] = me
	return mailles[c]

func _objet(e: Array, ou: Node3D) -> MeshInstance3D:
	var m := MeshInstance3D.new()
	ou.add_child(m)
	RenderingServer.instance_set_base(m.get_instance(), _maille(e))
	var a := Vector3(e[5], e[6], e[7])
	m.custom_aabb = AABB(a, Vector3(e[8], e[9], e[10]) - a)
	m.material_override = jeu.monde.mat_modele
	m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	m.layers = 1 | COUCHE
	var k := teinte.srgb_to_linear()
	m.set_instance_shader_parameter("teinte", Vector4(k.r, k.g, k.b, 1))
	m.set_instance_shader_parameter("fuseau", Vector4(0, 0, 1, 1))
	return m

func preparer(g: String, coul: Color) -> void:
	_charger()
	genre = g
	teinte = coul
	var c: Dictionary = J.cabines[g]
	oeil = Vector3(c.oeil[0], c.oeil[1], c.oeil[2])
	for e in c.fixe: _objet(e, self)
	for q in c.pieces:
		var n := Node3D.new()
		var b: Array = q[3]
		n.transform = Transform3D(Basis(Vector3(b[0], b[3], b[6]), Vector3(b[1], b[4], b[7]), Vector3(b[2], b[5], b[8])), Vector3(q[2][0], q[2][1], q[2][2]))
		add_child(n)
		var x := Node3D.new()
		n.add_child(x)
		for e in q[1]: _objet(e, x)
		if not bouge.has(q[0]): bouge[q[0]] = []
		bouge[q[0]].append(x)
	places = c.places.duplicate()
	lampes = [lampe(self, Vector3(0, 2.25, oeil.z - 0.25), 4.2)]
	if places.size(): lampes.append(lampe(self, Vector3(0, 2.2, -4.2), 6.5))
	var h := RandomNumberGenerator.new()
	h.seed = 7
	for i in range(places.size() - 1, 0, -1):
		var j := h.randi() % (i + 1)
		var z = places[i]; places[i] = places[j]; places[j] = z

## autant de voyageurs assis que de voyageurs a bord, jusqu'a remplir les sieges
func asseoir(n: int) -> void:
	n = clampi(n, 0, mini(places.size(), 22))
	while gens.size() < n:
		var o := Node3D.new()
		var p: Array = places[gens.size()]
		o.position = Vector3(p[0], p[1], p[2])
		add_child(o)
		for e in J.gens[gens.size() % J.gens.size()]: _objet(e, o)
		gens.append(o)
	for i in gens.size(): gens[i].visible = i < n

func _tourne(n: String, axe: String, v: float) -> void:
	for x in bouge.get(n, []): x.rotation[axe] = v
func aiguille(n: String, v: float) -> void: _tourne(n, "z", PI * 0.8 + PI * 1.4 * clampf(v, 0.0, 1.0))
func manettes(lev: int) -> void:
	var g := maxi(0, lev) / 3.0; var f := maxi(0, -lev) / 3.0
	match genre:
		"vapeur":
			_tourne("gaz", "z", g * 1.1)
			_tourne("frein", "y", -f * 1.2)
		"tgv", "elec2", "diesel", "elec", "autorail":
			# un cerclo ou un volant : il tourne a plat ; le robinet de frein aussi sur les locomotives
			_tourne("gaz", "y", -g * (1.5 if genre in ["elec", "autorail"] else 0.7))
			if genre == "tgv": _tourne("frein", "x", -0.35 + f * 0.8)
			else: _tourne("frein", "y", f * 1.3)
		"tram0", "tram1":
			_tourne("gaz", "y", -g * 2.4)
			_tourne("frein", "y", f * 3.0)
		_:
			_tourne("gaz", "x", -0.35 + g * 0.8)
			_tourne("frein", "x", -0.35 + f * 0.8)

func regarder(d: Vector2) -> void:
	lacet = clampf(lacet + d.x * 0.005, -3.0, 3.0)
	tangage = clampf(tangage + d.y * 0.004, -0.75, 0.7)
func droit() -> void: lacet = 0.0; tangage = 0.0; penche = Vector2.ZERO
func zoomer(d: float) -> void: zoom = clampf(zoom + d, -20.0, 30.0)
func pencher(d: Vector2) -> void: penche = Vector2(clampf(penche.x - d.x * 0.0016, -0.20, 0.20), clampf(penche.y + d.y * 0.0012, -0.10, 0.12))

## v en m/s, vm la vitesse la plus haute, vo le volant de -1 a 1
func vivre(dt: float, v: float, vm: float, vo := 0.0, gaz := 0.0) -> void:
	t += dt
	eclairer(lampes, jeu.temps.nuit, 0.85)
	aiguille("aig_v", absf(v) / maxf(8.0, vm * 1.15))
	aiguille("aig_p", 0.55 + 0.05 * sin(t * 0.7) + gaz * 0.25)
	aiguille("aig_f", 0.25)
	_tourne("volant", "z", clampf(vo, -1.0, 1.0) * 3.4)
	var pluie: bool = jeu.temps.has_method("pleut") and jeu.temps.pleut()
	for x in bouge.get("essuie", []): x.rotation.z = -(0.5 - 0.5 * cos(t * 4.0)) * 1.75 if pluie else lerpf(x.rotation.z, 0.0, minf(1.0, dt * 4.0))
	portes_v = move_toward(portes_v, portes, dt * 1.4)
	var o := smoothstep(0.0, 1.0, portes_v) * 1.48
	_tourne("porte0", "y", o)
	_tourne("porte1", "y", -o)
	var ac := clampf((v - v_avant) / maxf(dt, 0.001), -6.0, 4.0)
	v_avant = v
	var bo: bool = jeu.partie.reglage("tete", true)
	tete = tete.lerp(Vector3(-vo * 0.03, sin(t * 8.0) * 0.002 * minf(1.0, absf(v) / 12.0), -ac * 0.008) if bo else Vector3.ZERO, 1.0 - exp(-5.0 * dt))
	l_doux = lerp_angle(l_doux, lacet - (vo * 0.22 * minf(1.0, absf(v) / 6.0) if bo and absf(lacet) < 0.3 else 0.0), 1.0 - exp(-9.0 * dt))
	t_doux = lerpf(t_doux, tangage, 1.0 - exp(-10.0 * dt))
	p_doux = p_doux.lerp(penche, 1.0 - exp(-8.0 * dt))

## appelee par la vue des autos : ici, un bus que l'on conduit
func avancer(dt: float) -> void:
	vivre(dt, auto.vitesse(), auto.vmax, auto.volant, auto.gaz)

## plus : le conducteur se redresse, il voit moins le pupitre et bien plus le paysage
func camera(plus := 0.0) -> Transform3D:
	return global_transform * Transform3D(Basis(Vector3.UP, PI + l_doux) * Basis(Vector3.RIGHT, (-0.16 if genre == "vapeur" else -0.10) + minf(plus, 0.2) * 0.25 + t_doux), oeil + tete + Vector3(p_doux.x, p_doux.y + plus, absf(p_doux.x) * 0.25))
