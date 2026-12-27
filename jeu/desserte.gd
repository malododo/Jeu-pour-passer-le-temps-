extends Node3D
## Les endroits mal desservis : une seule nappe arrondie par ville, rouge ou personne ne passe, verte tout pres d'un arret.
const PAS := 24.0
var jeu: Node3D
var li: Node3D
var voulu := false          # demande depuis la fiche de la ville
var ville := -1
var cle := ""
var nappe: MeshInstance3D
var calcul := false
var N := 0
var ox := 0.0
var oz := 0.0
var dens := PackedFloat32Array()
var sert := PackedFloat32Array()
var but := {}               # l'endroit montre par « Aide-moi »
var t := 0.0

func _ready() -> void:
	nappe = MeshInstance3D.new()
	nappe.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	var m := ShaderMaterial.new()
	m.shader = load("res://desserte.gdshader")
	m.render_priority = 1
	nappe.material_override = m
	nappe.visible = false
	add_child(nappe)

func palette() -> Array:
	if jeu.partie.reglage("dalt", false): return [Color("d1495b"), Color("e8963c"), Color("f1d774"), Color("2f7fc1")]
	return [Color("d6402b"), Color("ee8a32"), Color("f3cf4a"), Color("3f9a58")]
func teinte(v: float, D: Array) -> Color:
	var x := clampf(v, 0.0, 0.999) * 3.0
	return (D[int(x)] as Color).lerp(D[int(x) + 1], x - floorf(x))

func basculer(v: int) -> void:
	voulu = not voulu or v != ville
	ville = v

func visible_() -> bool: return jeu.mode == "carte" and jeu.partie.en_jeu and jeu.papier < 0.5 and jeu.dist < 6500.0 and (voulu or jeu.outils.outil == "stop")

func _process(dt: float) -> void:
	t += dt
	var on: bool = visible_() and li.re.pret and li.rail.pret
	if on and not calcul:
		var v: int = li.ville_en(jeu.cible.x, jeu.cible.z, 700.0)
		if v < 0: v = ville
		if v >= 0:
			var c := "%d %d %d %s" % [v, li.ver, jeu.partie.g.arrets.size(), jeu.partie.reglage("dalt", false)]
			if c != cle:
				cle = c
				if v != ville or but.has("p") and li.tous().any(func(a): return Vector2(a.x - but.p.x, a.z - but.p.z).length() < 60.0): but = {}
				ville = v
				_calculer(v)
	nappe.visible = on and nappe.mesh != null
	if nappe.visible:
		nappe.material_override.set_shader_parameter("force", {"leg": 0.34, "nor": 0.50, "for": 0.66}.get(jeu.partie.reglage("zone", "nor"), 0.50))
		nappe.position.y = 0.6 + jeu.dist * 0.0012
	if not on: but = {}

func _calculer(v: int) -> void:
	calcul = true
	var o: Dictionary = li.villes[v]
	var r: float = o.Rs * 1.25 + 120.0
	N = clampi(int(r * 2.0 / PAS) + 1, 12, 150)
	ox = o.x - N * PAS * 0.5; oz = o.z - N * PAS * 0.5
	var D := PackedFloat32Array(); D.resize(N * N)
	# ou habitent les gens
	var gx: int = li.bat_gx
	for gj in range(maxi(0, int(oz / 100.0)), int((oz + N * PAS) / 100.0) + 1):
		for gi in range(maxi(0, int(ox / 100.0)), mini(gx - 1, int((ox + N * PAS) / 100.0)) + 1):
			var g := gj * gx + gi
			if g < 0 or g >= li.bat_d.size() - 1: continue
			for b in range(li.bat_d[g], li.bat_d[g + 1]):
				if int(li.bat[b * 6 + 4]) != v: continue
				var i := int((li.bat[b * 6] - ox) / PAS); var j := int((li.bat[b * 6 + 1] - oz) / PAS)
				if i < 0 or j < 0 or i >= N or j >= N: continue
				D[j * N + i] += li.bat[b * 6 + 2] * li._bati(v, li.bat[b * 6 + 5])
	dens = D
	await get_tree().process_frame
	# un bord doux et rond autour de toute la ville
	var F := PackedFloat32Array(); F.resize(N * N)
	for k in N * N: F[k] = 1.0 if D[k] > 0.0 else 0.0
	for tour in 5:
		var G := F.duplicate()
		for j in range(1, N - 1):
			for i in range(1, N - 1):
				var k := j * N + i
				G[k] = (F[k] * 2.0 + F[k - 1] + F[k + 1] + F[k - N] + F[k + N]) / 6.0
		F = G
		if tour % 2: await get_tree().process_frame
	# ce que chaque arret couvre a pied
	var S := PackedFloat32Array(); S.resize(N * N)
	for a in li.tous():
		var q: Array = li.RAYON["rail" if a.has("gare") else a.get("m", "route")]
		var k_: float = 1.0 + 0.12 * a.get("niv", 0)
		var r0: float = q[0] * k_; var r1: float = q[1] * k_ * 1.35
		if a.x + r1 < ox or a.z + r1 < oz or a.x - r1 > ox + N * PAS or a.z - r1 > oz + N * PAS: continue
		for j in range(maxi(0, int((a.z - r1 - oz) / PAS)), mini(N - 1, int((a.z + r1 - oz) / PAS) + 1) + 1):
			for i in range(maxi(0, int((a.x - r1 - ox) / PAS)), mini(N - 1, int((a.x + r1 - ox) / PAS) + 1) + 1):
				var d := Vector2(ox + i * PAS - a.x, oz + j * PAS - a.z).length()
				var f: float = 1.0 - smoothstep(r0 * 0.6, r1, d)
				if f > S[j * N + i]: S[j * N + i] = f
	sert = S
	await get_tree().process_frame
	var pal := palette()
	var P := PackedVector3Array(); P.resize(N * N)
	var C := PackedColorArray(); C.resize(N * N)
	for j in N:
		for i in N:
			var k := j * N + i
			var x := ox + i * PAS; var z := oz + j * PAS
			P[k] = Vector3(x, maxf(li.rail.haut(x, z), 0.0) if F[k] > 0.02 else 0.0, z)
			var c := teinte(S[k], pal)
			c.a = smoothstep(0.10, 0.45, F[k])
			C[k] = c
		if j % 24 == 23: await get_tree().process_frame
	var I := PackedInt32Array()
	for j in N - 1:
		for i in N - 1:
			var k := j * N + i
			if F[k] < 0.02 and F[k + 1] < 0.02 and F[k + N] < 0.02 and F[k + N + 1] < 0.02: continue
			I.append_array([k, k + 1, k + N, k + 1, k + N + 1, k + N])
	if I.size():
		var A := []
		A.resize(Mesh.ARRAY_MAX)
		A[Mesh.ARRAY_VERTEX] = P
		A[Mesh.ARRAY_COLOR] = C
		A[Mesh.ARRAY_INDEX] = I
		var m := ArrayMesh.new()
		m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, A)
		nappe.mesh = m
	calcul = false

## l'endroit ou un arret servirait le plus de monde : on y va, et un rond le montre
func aider() -> void:
	if calcul or dens.is_empty() or ville < 0:
		jeu.dire("Approche-toi d’une ville")
		return
	var L := []
	for j in range(4, N - 4, 2):
		for i in range(4, N - 4, 2):
			var s := 0.0
			for b in range(-3, 4):
				for a in range(-3, 4):
					if a * a + b * b > 12: continue
					var k := (j + b) * N + i + a
					s += dens[k] * (1.0 - sert[k])
			if s > 0.0: L.append([s, ox + (i + 0.5) * PAS, oz + (j + 0.5) * PAS])
	L.sort_custom(func(a, b): return a[0] > b[0])
	for q in L.slice(0, 40):
		var s: Dictionary = li.re.accrocher(q[1], q[2], 60.0)
		if s.is_empty(): continue
		if li.tous().any(func(a): return Vector2(a.x - s.p.x, a.z - s.p.z).length() < 60.0): continue
		but = {"p": s.p, "n": q[0]}
		jeu.vol = [Vector3(jeu.cible.x, 0, jeu.cible.z), jeu.dist, Vector3(s.p.x, 0, s.p.z), 420.0, 0.0]
		jeu.dire("Un arrêt ici servirait environ %s habitants" % preload("res://pieces.gd").nb(roundf(q[0] / 10.0) * 10.0), "bon")
		print("AIDE ", li.villes[ville].nom, " ", int(q[0]), " habitants en ", s.p)
		return
	jeu.dire("Cette ville est bien desservie", "bon")
