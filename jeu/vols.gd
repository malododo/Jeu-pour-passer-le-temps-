extends Node3D
const Carte := preload("res://carte.gd")
## Les avions, dans le decor : du hangar au hangar. Trois au plus, le trajet entier est calcule d'avance.
## nom, debut, fin, vitesse, reaction
const T := {"biplan": [1909, 1931, 0.62, false], "dewoitine": [1936, 1946, 0.8, false], "hydravion": [1936, 1951, 0.75, false], "dc3": [1946, 1963, 0.8, false], "constel": [1946, 1968, 0.92, false], "caravelle": [1959, 1982, 1.1, true], "a300": [1974, 2099, 1.12, true], "concorde": [1976, 2004, 1.6, true]}
var jeu: Node3D
var li: Node3D
var pa: Node
var L := []
var t := 0.0
var prochain := 4.0
var der_concorde := -1e9
var ombre: ImmediateMesh
var calcul := false

func _pt(a: Dictionary, u: float, v: float) -> Vector2: return Vector2(a.x + u * a.c + v * a.s, a.z - u * a.s + v * a.c)
func ouverts() -> Array: return li.sim.get("aeros", []).filter(func(a): return pa.an() >= a.y0 and not (a.pub and pa.an() >= a.pub))

static func _dense(P_: Array, pas: float) -> PackedVector2Array:
	var o := PackedVector2Array([P_[0]])
	for i in range(1, P_.size()):
		var a: Vector2 = P_[i - 1]; var b: Vector2 = P_[i]
		var n := maxi(1, ceili(a.distance_to(b) / pas))
		for k in range(1, n + 1): o.append(a.lerp(b, float(k) / n))
	return o
static func _arrondi(P_: Array, r := 15.0) -> Array:
	var o := [P_[0]]
	for i in range(1, P_.size() - 1):
		var a: Vector2 = P_[i - 1]; var b: Vector2 = P_[i]; var c: Vector2 = P_[i + 1]
		var d := minf(r, minf(a.distance_to(b), b.distance_to(c)) * 0.48)
		var A := b + (a - b).normalized() * d; var B := b + (c - b).normalized() * d
		for k in 7: o.append(A.bezier_interpolate(A.lerp(b, 0.67), B.lerp(b, 0.67), B, k / 6.0))
	o.append(P_[-1])
	return o
static func _bez(p0: Vector2, d0: Vector2, p1: Vector2, d1: Vector2, k: float) -> PackedVector2Array:
	var n := maxi(12, ceili(p0.distance_to(p1) / 45.0))
	var o := PackedVector2Array()
	for i in n + 1: o.append(p0.bezier_interpolate(p0 + d0 * k, p1 - d1 * k, p1, float(i) / n))
	return o
func _seuil(a: Dictionary, e: float) -> Dictionary:
	return {"dep": _dense(_arrondi([_pt(a, -170, 52), _pt(a, -170, -24), _pt(a, e * 205, -24), _pt(a, e * 205, -62), _pt(a, e * 150, -62)]), 4.0), "arr": _dense(_arrondi([_pt(a, -e * 150, -62), _pt(a, -e * 205, -62), _pt(a, -e * 205, -24), _pt(a, -170, -24), _pt(a, -170, 52)]), 4.0), "axe": Vector2(-e * a.c, e * a.s)}
func _bord() -> Vector2:
	var r := randf(); var m := 3200.0
	return [Vector2(-m, Carte.H * r), Vector2(Carte.W + m, Carte.H * r), Vector2(Carte.W * r, -m), Vector2(Carte.W * r, Carte.H + m)].pick_random()

func trajet(A: Dictionary, B: Dictionary, k: String, sA: Vector2, sB: Vector2) -> Dictionary:
	var vc: float = 105.0 * T[k][2]
	var P_ := PackedVector2Array()
	var sol0 := 0; var sol1 := 0
	var p0: Vector2; var d0: Vector2; var p1: Vector2; var d1: Vector2
	var but := Vector2(B.x, B.z) if B.size() else sB
	var de := Vector2(A.x, A.z) if A.size() else sA
	if A.size():
		var e := -1.0 if (but.x - A.x) * A.c - (but.y - A.z) * A.s > 0 else 1.0
		var q := _seuil(A, e)
		P_.append_array(q.dep)
		sol0 = P_.size()
		var c := P_[P_.size() - 1]
		for s in range(6, 331, 6): P_.append(c + q.axe * s)
		for s in range(360, 900, 30): P_.append(c + q.axe * s)
		p0 = c + q.axe * 900.0
		d0 = q.axe
	else:
		p0 = de; d0 = (but - de).normalized()
	var fin := PackedVector2Array()
	if B.size():
		var e := 1.0 if (de.x - B.x) * B.c - (de.y - B.z) * B.s > 0 else -1.0
		var q := _seuil(B, e)
		var z: Vector2 = q.arr[0]
		p1 = z - q.axe * 1500.0
		d1 = q.axe
		for s in range(1470, 330, -30): fin.append(z - q.axe * s)
		for s in range(330, 0, -6): fin.append(z - q.axe * s)
		sol1 = q.arr.size()
		fin.append_array(q.arr)
	else:
		p1 = but; d1 = (but - de).normalized()
	P_.append_array(_bez(p0, d0, p1, d1, clampf(p0.distance_to(p1) * 0.36, 500.0, 4200.0)))
	P_.append_array(fin)
	var n := P_.size()
	var S := PackedFloat32Array(); var Y := PackedFloat32Array(); var V := PackedFloat32Array(); var H := PackedFloat32Array()
	S.append(0.0)
	for i in range(1, n): S.append(S[i - 1] + P_[i].distance_to(P_[i - 1]))
	var l := S[n - 1]
	var s0 := S[sol0 - 1] if A.size() else 0.0
	var s1 := S[n - sol1] if B.size() else l
	for i in n: H.append(maxf(0.0, li.rail.haut(clampf(P_[i].x, 0, Carte.W), clampf(P_[i].y, 0, Carte.H))))
	var lev: float = A.h + 0.72 if A.size() else 0.0
	var pos: float = B.h + 0.72 if B.size() else 0.0
	var base := 120.0 if k == "biplan" else 270.0 if T[k][3] else 205.0
	for i in n:
		var m := 0.0
		var j := i
		while j < n and S[j] - S[i] < 900.0: m = maxf(m, H[j]); j += 1
		j = i
		while j >= 0 and S[i] - S[j] < 900.0: m = maxf(m, H[j]); j -= 1
		Y.append(maxf(base, m + 110.0))
	for r in 14:
		var q := Y.duplicate()
		for i in range(2, n - 2): Y[i] = (q[i - 2] + q[i - 1] + q[i] + q[i + 1] + q[i + 2]) / 5.0
	for i in n:
		if A.size(): Y[i] = minf(Y[i], lev + _mont(S[i] - s0 - 250.0))
		if B.size(): Y[i] = minf(Y[i], pos + _mont((s1 - S[i] - 190.0) * 0.72))
		var v := vc
		if A.size():
			var d := S[i] - s0
			v = minf(v, 13.0 if d <= 0 else sqrt(169.0 + d * 14.5))
		if B.size():
			var d := s1 - S[i]
			v = minf(v, 13.0 if d <= 0 else minf(58.0 + maxf(0.0, d - 300.0) * 0.045, sqrt(169.0 + d * 13.0)))
		if A.size() and S[i] < 9.0 or B.size() and l - S[i] < 9.0: v = minf(v, 6.0)
		V.append(v)
	return {"P": P_, "S": S, "Y": Y, "V": V, "L": l, "s0": s0, "s1": s1, "A": A, "B": B, "eau": false}
static func _mont(s: float) -> float: return 0.0 if s <= 0 else s * s * 0.00055 if s < 160 else 14.0 + (s - 160.0) * 0.17

## l'hydravion vient du large, se pose, fait demi-tour sur l'eau et repart
func trajet_eau(a: Dictionary) -> Dictionary:
	var ex := Vector2(a.eau[0], a.eau[1]); var an: float = a.eau[2]; var R: float = a.eau[3]
	var u := Vector2(cos(an), sin(an)); var v := Vector2(-u.y, u.x)
	var loin := Vector2(clampf(ex.x, 6000, Carte.W - 6000) - 2500, Carte.H + 3000); var loin2 := Vector2(ex.x + 2500, Carte.H + 3000)
	var sg := -1.0 if (loin - ex).dot(u) > 0 else 1.0
	var p := func(s: float, w: float) -> Vector2: return ex + u * s * sg + v * w
	var d := u * sg
	var P_ := _bez(loin, (ex - loin).normalized(), p.call(-R - 900.0, -14.0), d, 2200.0)
	var s := -R - 870.0
	while s < R - 40.0: P_.append(p.call(s, -14.0)); s += 10.0
	var i0 := P_.size()
	for k in 17:
		var b := -PI / 2.0 + k / 16.0 * PI
		P_.append(p.call(R - 40.0 + cos(b) * 14.0, sin(b) * 14.0))
	var i1 := P_.size()
	s = R - 50.0
	while s > -R - 900.0: P_.append(p.call(s, 14.0)); s -= 10.0
	P_.append_array(_bez(p.call(-R - 930.0, 14.0), -d, loin2, (loin2 - ex).normalized(), 2200.0))
	var S := PackedFloat32Array([0.0]); var Y := PackedFloat32Array(); var V := PackedFloat32Array()
	for i in range(1, P_.size()): S.append(S[i - 1] + P_[i].distance_to(P_[i - 1]))
	var a0 := S[i0] - R * 1.3; var a1 := S[i1] + R * 1.2
	for i in P_.size():
		var q := a0 - S[i] if S[i] < S[i0] else S[i] - a1
		Y.append(0.1 + minf(210.0, 0.0 if q <= 0 else q * q * 0.0008 if q < 120 else 11.5 + (q - 120.0) * 0.17))
		V.append(minf(80.0, sqrt(64.0 + (S[i0] - S[i]) * 13.0)) if S[i] < S[i0] else minf(80.0, sqrt(64.0 + (S[i] - S[i1]) * 13.0)) if S[i] > S[i1] else 8.0)
	return {"P": P_, "S": S, "Y": Y, "V": V, "L": S[-1], "s0": 0.0, "s1": S[-1], "A": {}, "B": {}, "eau": true}

func en(q: Dictionary, s: float) -> Array:
	s = clampf(s, 0.0, q.L)
	var b: int = clampi((q.S as PackedFloat32Array).bsearch(s), 1, q.S.size() - 1)
	var a := b - 1
	var f: float = (s - q.S[a]) / maxf(0.001, q.S[b] - q.S[a])
	var p: Vector2 = q.P[a].lerp(q.P[b], f)
	return [Vector3(p.x, lerpf(q.Y[a], q.Y[b], f), p.y), lerpf(q.V[a], q.V[b], f)]

func _libre(a: Dictionary, arr: bool) -> bool:
	for v in L:
		if v.q.A.get("id", "") == a.id and v.s < v.q.s0 + 1800.0 or v.q.B.get("id", "") == a.id and (arr or v.q.L - v.s < 5200.0): return false
	return true

func lancer(o := {}) -> bool:
	var y: int = pa.an()
	var O := ouverts()
	if O.is_empty() or calcul: return false
	var c := Vector2(jeu.cible.x, jeu.cible.z)
	O.sort_custom(func(a, b): return Vector2(a.x, a.z).distance_to(c) < Vector2(b.x, b.z).distance_to(c))
	var pr: Dictionary = O[0]
	var pres := Vector2(pr.x, pr.z).distance_to(c) < 5500.0
	if y >= 1936 and y < 1951 and randf() < 0.35 and not L.any(func(v): return v.k == "hydravion"):
		for a in O:
			if a.eau is Array:
				_ajouter("hydravion", trajet_eau(a), 0.0)
				return true
	var autre := func(x: Dictionary) -> Dictionary:
		var M := O.filter(func(a): return a.id != x.id)
		return M.pick_random() if M.size() and randf() < 0.75 else {}
	var A := {}; var B := {}
	if o.has("A") or o.has("B"): A = o.get("A", {}); B = o.get("B", {})
	elif pres:
		if randf() < 0.5: A = pr; B = autre.call(pr)
		else: B = pr; A = autre.call(pr)
	else:
		A = O.pick_random()
		B = autre.call(A)
	if A.size() and not _libre(A, false) or B.size() and not _libre(B, true): return false
	var C := []
	for k in T:
		if k == "hydravion" or y < T[k][0] or y >= T[k][1]: continue
		var ids := [A.get("id", ""), B.get("id", "")]
		if k == "concorde":
			if t - der_concorde > 480.0 and "roissy" in ids: C.append_array([k, k, k])
			continue
		if k == "a300" and ids.any(func(i): return i in ["bourget", "bron"]): continue
		C.append(k)
	if C.is_empty(): return false
	var k: String = o.get("k", C.pick_random())
	var de := _bord(); var vers := _bord()
	calcul = true
	WorkerThreadPool.add_task(func():
		var q := trajet(A, B, k, de, vers)
		var s := 0.0
		if not (pres and A.get("id", "") == pr.id):
			# il arrive de loin : on le prend en route, hors de vue
			var m := 0; var md := 1e9
			for i in range(0, q.P.size(), 4):
				var d: float = q.P[i].distance_to(c)
				if d < md: md = d; m = i
			while m > 0 and q.P[m].distance_to(c) < 3600.0: m -= 1
			s = q.S[m]
		_ajouter.call_deferred(k, q, o.get("s", s)))
	return true

func _ajouter(k: String, q: Dictionary, s: float) -> void:
	calcul = false
	var i := MeshInstance3D.new()
	i.custom_aabb = AABB(Vector3(-40, -10, -40), Vector3(80, 40, 80))
	i.material_override = jeu.monde.mat_modele
	i.set_instance_shader_parameter("teinte", Vector4(1, 1, 1, 1))
	i.set_instance_shader_parameter("fuseau", Vector4(0, 0, 1, 1))
	add_child(i)
	var om := MeshInstance3D.new()
	om.mesh = _silhouette(k)
	add_child(om)
	var tr: MeshInstance3D = null
	if T[k][3]:
		tr = MeshInstance3D.new()
		tr.mesh = ImmediateMesh.new()
		tr.material_override = _voile(Color(1, 1, 1, 1))
		tr.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		add_child(tr)
	L.append({"k": k, "q": q, "s": s, "i": i, "o": om, "tr": tr, "f": -1})
	if k == "concorde": der_concorde = t

func _voile(c: Color) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.vertex_color_use_as_albedo = true
	m.albedo_color = c
	m.cull_mode = BaseMaterial3D.CULL_DISABLED
	return m
## ombre au sol, en croix arrondie
const OMB := {"biplan": [4.0, 0.7, 5.6, 2.2], "dewoitine": [11.0, 1.5, 14.6, 4.0], "hydravion": [13.0, 1.7, 18.4, 4.0], "dc3": [10.0, 1.3, 14.4, 3.2], "constel": [17.0, 1.8, 18.5, 4.2], "caravelle": [16.0, 1.6, 17.4, 4.4], "a300": [26.0, 2.8, 22.6, 7.0], "concorde": [31.0, 1.4, 12.4, 20.0]}
func _silhouette(k: String) -> ArrayMesh:
	var q: Array = OMB[k]
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	st.set_color(Color(0.05, 0.09, 0.14, 0.34))
	for e in [[0.0, q[0], q[1]], [-1.0, q[3] * 0.5, q[2]], [-q[0] * 0.88, q[3] * 0.3, q[2] * 0.36]]:
		for n in 18:
			var a := n * TAU / 18.0; var b := (n + 1) * TAU / 18.0
			st.add_vertex(Vector3(e[0], 0, 0))
			st.add_vertex(Vector3(e[0] + cos(a) * e[1], 0, sin(a) * e[2]))
			st.add_vertex(Vector3(e[0] + cos(b) * e[1], 0, sin(b) * e[2]))
	var m := st.commit()
	m.surface_set_material(0, _voile(Color(1, 1, 1, 1)))
	return m

func _process(dt: float) -> void:
	if not pa.en_jeu or li == null or not li.rail.pret or pa.an() < 1918: return
	if pa.vitesse > 0 or jeu.mode == "auto":
		dt = minf(dt, 0.1)
		t += dt
		for v in L: v.s += en(v.q, v.s)[1] * dt
		if L.size() < 3 and t >= prochain: prochain = t + (randf_range(14.0, 36.0) if lancer() else 3.0)
	var ou: Vector3 = jeu.auto.global_position if jeu.mode == "auto" and jeu.auto else jeu.cible
	for v in L.duplicate():
		if v.s >= v.q.L - 0.5:
			for n in [v.i, v.o, v.tr]: if n: n.queue_free()
			L.erase(v)
			continue
		_placer(v, ou)

func _placer(v: Dictionary, ou: Vector3) -> void:
	var r := en(v.q, v.s)
	var p: Vector3 = r[0]
	var vu: bool = Vector2(p.x - ou.x, p.z - ou.z).length() < 9000.0 and jeu.dist < 5200.0
	v.i.visible = vu
	v.o.visible = false
	if v.tr: v.tr.visible = false
	if not vu: return
	var w := 26.0 if r[1] > 45.0 else 7.0
	var a: Vector3 = en(v.q, v.s - w)[0]; var b: Vector3 = en(v.q, v.s + w)[0]
	var f := b - a
	if f.length() < 0.5: f = Vector3(v.q.A.get("c", 1.0), 0, 0)
	var A2: Vector3 = en(v.q, v.s - 130.0)[0]; var B2: Vector3 = en(v.q, v.s + 130.0)[0]
	var dh := wrapf(atan2(B2.z - p.z, B2.x - p.x) - atan2(p.z - A2.z, p.x - A2.x), -PI, PI)
	var sol: float = 0.0 if v.q.eau else (v.q.A.get("h", 0.0) if v.q.A.size() and v.s < v.q.L / 2.0 else v.q.B.get("h", 0.0))
	var alt := p.y - sol - 0.7
	var air := p.y > 2.0 if v.q.eau else alt > 1.5
	var bank := clampf(dh * 1.6 * minf(1.0, alt / 60.0), -0.6, 0.6) if air else 0.0
	var cab := 0.055 * maxf(0.0, 1.0 - alt / 70.0) if air else 0.0
	if not air and v.k in ["dc3", "biplan"]: cab = (0.19 if v.k == "dc3" else 0.17) * clampf(1.35 - r[1] / 40.0, 0.0, 1.0)
	f.y += Vector2(f.x, f.z).length() * tan(cab)
	f = f.normalized()
	var s := Vector3(-f.z, 0, f.x).normalized()
	var u := s.cross(f).normalized()
	var ba := Basis(f, u, s).rotated(f, bank)
	# train rentre en vol
	var forme := 1 if v.k in ["biplan", "dewoitine", "hydravion"] or alt < 45.0 else 2
	if v.f != forme:
		v.f = forme
		RenderingServer.instance_set_base(v.i.get_instance(), li._forme(("avion_" if forme == 1 else "avionv_") + v.k, 0))
	v.i.transform = Transform3D(ba, p - Vector3(0, cab * 2.5 if cab > 0.1 else 0.0, 0))
	if air and alt > 4.0:
		var k := minf(p.y, 300.0)
		var x := p.x + k * 0.42; var z := p.z + k * 0.3
		v.o.visible = true
		var fh := Vector3(f.x, 0, f.z).normalized()
		v.o.transform = Transform3D(Basis(fh, Vector3.UP, Vector3(-fh.z, 0, fh.x)), Vector3(x, maxf(li.rail.haut(x, z), 0.0) + 1.2, z))
		v.o.transparency = 1.0 - clampf(alt / 14.0, 0.0, 1.0)
	if v.tr and p.y > 150.0:
		var im: ImmediateMesh = v.tr.mesh
		im.clear_surfaces()
		v.tr.visible = true
		im.surface_begin(Mesh.PRIMITIVE_TRIANGLES)
		var ec := 2.4 if v.k == "caravelle" else 5.0 if v.k == "concorde" else 7.0
		for cote: float in [-1.0, 1.0]:
			for i in 16:
				var h: float = v.s - 32.0 - i * 46.0
				if h < 60.0: break
				var g: Vector3 = en(v.q, h)[0]; var e: Vector3 = en(v.q, h - 46.0)[0]
				if g.y < 130.0: break
				var d := (g - e).normalized(); var n := Vector3(-d.z, 0, d.x)
				var r0 := 0.7 + i * 0.2; var r1 := r0 + 0.2
				var c0 := Color(1, 1, 1, 0.55 * (1.0 - i / 16.0)); var c1 := Color(1, 1, 1, 0.55 * (1.0 - (i + 1) / 16.0))
				g += n * ec * cote + Vector3(0, 2.6, 0); e += n * ec * cote + Vector3(0, 2.6, 0)
				for m: Vector3 in [n, Vector3.UP]:
					im.surface_set_color(c0); im.surface_add_vertex(g - m * r0)
					im.surface_set_color(c1); im.surface_add_vertex(e - m * r1)
					im.surface_set_color(c1); im.surface_add_vertex(e + m * r1)
					im.surface_set_color(c0); im.surface_add_vertex(g - m * r0)
					im.surface_set_color(c1); im.surface_add_vertex(e + m * r1)
					im.surface_set_color(c0); im.surface_add_vertex(g + m * r0)
		im.surface_end()

func vider() -> void:
	for v in L: for n in [v.i, v.o, v.tr]: if n: n.queue_free()
	L.clear()
