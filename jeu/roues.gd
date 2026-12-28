extends RefCounted
## Les roues de l'auto conduite : on retire celles d'un bloc avec la carrosserie, et on en met quatre vraies, rondes, qui tournent et braquent.
static var gardes := {}

## la carrosserie sans ses roues
static func carrosserie(monde: Node3D, forme: Array, W: Array) -> RID:
	var s: Dictionary = monde._tirer("vehicules.mp4", forme)
	var nv: int = s.vertex_count
	var P: PackedVector3Array = s.vertex_data.slice(0, nv * 12).to_vector3_array()
	var de := PackedByteArray(); de.resize(nv)
	for i in nv:
		var p := P[i]
		for w in W:
			if p.z > w[3] - 0.04 and p.z < w[4] + 0.04 and Vector2(p.x - w[0], p.y - w[1]).length() < w[2] + 0.02: de[i] = 1; break
	var ix := PackedByteArray()
	var n := 0
	for k in range(0, int(s.index_count), 3):
		var o := k * 2
		if de[s.index_data.decode_u16(o)] and de[s.index_data.decode_u16(o + 2)] and de[s.index_data.decode_u16(o + 4)]: continue
		ix.append_array(s.index_data.slice(o, o + 6))
		n += 3
	s.index_data = ix
	s.index_count = n
	var m := RenderingServer.mesh_create()
	RenderingServer.mesh_add_surface(m, s)
	return m

static func _face(st: SurfaceTool, a: Vector3, b: Vector3, c: Vector3, na: Vector3, nb: Vector3, nc: Vector3, co: Color) -> void:
	st.set_color(co)
	var L := [[a, na], [b, nb], [c, nc]]
	if (b - a).cross(c - a).dot(na + nb + nc) > 0.0: L = [[a, na], [c, nc], [b, nb]]
	for q in L:
		st.set_normal(q[1])
		st.add_vertex(q[0])

## un profil [rayon, z, couleur] qu'on fait tourner autour de l'axe
static func _tourner(st: SurfaceTool, L: Array, n: int) -> void:
	for i in L.size() - 1:
		var p := Vector2(L[i][0], L[i][1]); var q := Vector2(L[i + 1][0], L[i + 1][1])
		var d := (q - p).normalized()
		var no := Vector2(-d.y, d.x)
		for k in n:
			var a := k * TAU / n; var b := (k + 1) * TAU / n
			var u := Vector3(cos(a), sin(a), 0); var v := Vector3(cos(b), sin(b), 0)
			var A := u * p.x + Vector3(0, 0, p.y); var B := v * p.x + Vector3(0, 0, p.y)
			var C := v * q.x + Vector3(0, 0, q.y); var D := u * q.x + Vector3(0, 0, q.y)
			var nu := (u * no.x + Vector3(0, 0, no.y)); var nv := (v * no.x + Vector3(0, 0, no.y))
			_face(st, A, B, C, nu, nv, nv, L[i][2])
			_face(st, A, C, D, nu, nv, nu, L[i][2])

## un rayon arrondi, du moyeu a la jante
static func _rayon(st: SurfaceTool, an: float, r0: float, r1: float, l0: float, l1: float, z: float, h: float, co: Color) -> void:
	var u := Vector3(cos(an), sin(an), 0); var v := Vector3(-sin(an), cos(an), 0)
	var P := []
	for e in [[r0, l0], [r1, l1]]:
		var R := []
		for q in [[-1.0, -h], [-1.0, -h * 0.35], [-0.55, 0.0], [0.55, 0.0], [1.0, -h * 0.35], [1.0, -h]]: R.append(u * e[0] + v * e[1] * q[0] + Vector3(0, 0, z + q[1]))
		P.append(R)
	for i in 5:
		var no: Vector3 = v * (P[0][i + 1] - P[0][i]).dot(Vector3(0, 0, 1)) * -1.0 + Vector3(0, 0, 1) * (P[0][i + 1] - P[0][i]).dot(v)
		no = no.normalized()
		_face(st, P[0][i], P[1][i], P[1][i + 1], no, no, no, co)
		_face(st, P[0][i], P[1][i + 1], P[0][i + 1], no, no, no, co)

static func _disque(st: SurfaceTool, c: Vector3, r: float, co: Color, n := 10) -> void:
	for k in n:
		var a := k * TAU / n; var b := (k + 1) * TAU / n
		_face(st, c, c + Vector3(cos(a), sin(a), 0) * r, c + Vector3(cos(b), sin(b), 0) * r, Vector3(0, 0, 1), Vector3(0, 0, 1), Vector3(0, 0, 1), co)

## une roue de l'epoque : rayons de bois, disque d'acier a trous, puis jante en alliage. Le cote visible regarde +z.
static func roue(r: float, l: float, an: int) -> ArrayMesh:
	var cle := "%.2f %.2f %d" % [r, l, 0 if an < 1932 else 1 if an < 1986 else 2]
	if gardes.has(cle): return gardes[cle]
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var G := Color("24272b", 0.0); var G2 := Color("33373c", 0.0); var S := Color("c9ced2", 0.0); var N := Color("3c4046", 0.0)
	var h := l * 0.5
	var j := r * (0.80 if an < 1932 else 0.64 if an < 1986 else 0.70)      # ou finit le pneu
	var te := r - j
	# le pneu, bien rond
	_tourner(st, [[j, h * 0.55, G2], [j + te * 0.25, h * 0.93, G2], [j + te * 0.55, h, G], [j + te * 0.86, h * 0.80, G], [r, h * 0.42, G], [r, -h * 0.42, G], [j + te * 0.86, -h * 0.80, G], [j + te * 0.55, -h, G2], [j, -h * 0.7, G2], [0.01, -h * 0.7, G2]], 28)
	if an < 1932:
		var B := Color("d8b064", 0.0)
		_tourner(st, [[j * 0.86, h * 0.50, B], [j * 0.90, h * 0.72, B], [j, h * 0.72, B], [j + 0.002, h * 0.5, B]], 28)
		_tourner(st, [[0.0, -h * 0.35, G], [j, -h * 0.35, G]], 28)
		for k in 12: _rayon(st, k * TAU / 12.0, r * 0.12, j * 0.90, r * 0.038, r * 0.030, h * 0.55, r * 0.07, B)
		_tourner(st, [[0.0, h * 1.12, S], [r * 0.09, h * 1.08, S], [r * 0.15, h * 0.85, S], [r * 0.17, h * 0.3, S]], 16)
	elif an < 1986:
		_tourner(st, [[0.0, h * 0.62, S], [j * 0.52, h * 0.62, S], [j * 0.86, h * 0.44, S], [j * 0.90, h * 0.78, S], [j, h * 0.78, S], [j + 0.002, h * 0.5, S]], 28)
		for k in 8:
			var a := k * TAU / 8.0
			_disque(st, Vector3(cos(a), sin(a), 0) * j * 0.69 + Vector3(0, 0, h * 0.62), j * 0.085, N, 8)
		_tourner(st, [[0.0, h * 1.10, Color("e6eaec", 0.0)], [j * 0.20, h * 1.04, Color("e6eaec", 0.0)], [j * 0.36, h * 0.86, S], [j * 0.42, h * 0.60, S]], 20)
	else:
		_tourner(st, [[0.0, -h * 0.1, N], [j * 0.88, -h * 0.1, N], [j * 0.90, h * 0.82, S], [j, h * 0.82, S], [j + 0.002, h * 0.5, S]], 28)
		for k in 5: _rayon(st, k * TAU / 5.0 + PI / 2, j * 0.14, j * 0.93, j * 0.15, j * 0.12, h * 0.74, h * 0.5, S)
		_tourner(st, [[0.0, h * 0.92, N], [j * 0.14, h * 0.90, N], [j * 0.22, h * 0.72, S], [j * 0.24, h * 0.2, S]], 16)
	var m := st.commit()
	gardes[cle] = m
	return m

## les passages de roue : la carrosserie s'ouvre autour de chaque roue, avec un creux sombre derriere
static var matieres := {}
static func ouvrir(corps: MeshInstance3D, cle: String, W: Array, an: int, mat: ShaderMaterial) -> void:
	if an < 1932: return
	var A := []
	for w in W:
		var ext: float = maxf(absf(w[3]), absf(w[4]))
		var l := clampf(w[4] - w[3], 0.18, 0.60)
		A.append(Vector4(w[0], w[1], w[2] * 1.11, maxf(0.12, ext - l - 0.24) * (1.0 if w[3] + w[4] > 0.0 else -1.0)))
	if not matieres.has(cle):
		var s := Shader.new()
		var t := "uniform vec4 passages[12];\nuniform int nb = 0;\nvoid fragment() {\n	for (int i = 0; i < nb; i++) {\n		vec4 p = passages[i];\n		if (lieu.z * sign(p.w) > abs(p.w) && length(lieu.xy - p.xy) < p.z) discard;\n	}\n"
		s.code = mat.shader.code.replace("void fragment() {\n", t)
		var m := ShaderMaterial.new()
		m.shader = s
		var L := PackedVector4Array(A)
		L.resize(12)
		m.set_shader_parameter("passages", L)
		m.set_shader_parameter("nb", mini(12, A.size()))
		matieres[cle] = m
	corps.material_override = matieres[cle]
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var N := Color("1d2023", 0.0)
	for k in A.size():
		var p: Vector4 = A[k]
		var z0 := p.w
		var z1: float = (maxf(absf(W[k][3]), absf(W[k][4])) - 0.05) * signf(p.w)
		for i in 24:
			var a := i * TAU / 24.0; var b := (i + 1) * TAU / 24.0
			var u := Vector3(cos(a), sin(a), 0); var v := Vector3(cos(b), sin(b), 0)
			var c := Vector3(p.x, p.y, 0)
			var A0 := c + u * p.z + Vector3(0, 0, z0); var B0 := c + v * p.z + Vector3(0, 0, z0)
			var A1 := c + u * p.z + Vector3(0, 0, z1); var B1 := c + v * p.z + Vector3(0, 0, z1)
			# seulement la moitie haute : en bas, la roue touche la route
			if sin((a + b) * 0.5) > -0.45:
				_face(st, A0, B0, B1, -u, -v, -v, N)
				_face(st, A0, B1, A1, -u, -v, -u, N)
			var no := Vector3(0, 0, signf(p.w))
			if sin((a + b) * 0.5) > -0.45: _face(st, c + Vector3(0, 0, z0), A0, B0, no, no, no, N)
	var m := MeshInstance3D.new()
	m.mesh = st.commit()
	m.material_override = mat
	m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	corps.add_child(m)

## quatre roues posees sur la carrosserie ; rend [noeud, rayon, braque ?, cote]
static func monter(corps: MeshInstance3D, W: Array, an: int, mat: Material) -> Array:
	var O := []
	var av := -1e9
	for w in W: av = maxf(av, w[0])
	for w in W:
		var cote := 1.0 if w[3] + w[4] > 0.0 else -1.0
		var l := clampf(w[4] - w[3], 0.13 if an < 1932 else 0.18, 0.60)
		var m := MeshInstance3D.new()
		m.mesh = roue(w[2], l, an)
		m.material_override = mat
		# le flanc de la roue reste au meme endroit qu'avant
		var ext: float = maxf(absf(w[3]), absf(w[4]))
		m.position = Vector3(w[0], w[1], cote * (ext - l * 0.5))
		corps.add_child(m)
		O.append([m, float(w[2]), w[0] > av - 0.2, cote])
	return O
