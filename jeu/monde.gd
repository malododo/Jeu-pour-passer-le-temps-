extends Node3D
const Carte := preload("res://carte.gd")
## La France, chargee par morceaux en arriere-plan. Rien n'est calcule pendant l'affichage : tout est pret dans le fichier.
const PORTEE := 1.45
## au volant, le sol tres fin s'arrete plus pres : au ras de la rue, on ne voit pas la difference a 200 m
var portee := PORTEE
var tuiles := {}          # cle -> Dictionary
var etat := {}            # cle -> 0 demande, 1 pret
var file_pretes := []
var verrou := Mutex.new()
var fil_n := 0
var mat_sol: ShaderMaterial
var mat_bati: ShaderMaterial
var mat_arbre: ShaderMaterial
var mat_arbre_loin: ShaderMaterial
var peinture: ImageTexture
var mat_modele: ShaderMaterial
var mat_gare: ShaderMaterial
var mat_decor: ShaderMaterial
var mat_maison: ShaderMaterial
var scen: RID
var espace: RID
var vis := {}
var arbres_pres := []
var arbres_loin := []
var detail := {}          # cle de carre -> [instances]
var pres := {}            # carre de 64 m -> debut et nombre dans pa
var pa := PackedFloat32Array()
var monu := {}            # carre de 512 m -> monuments
var monu_vus := []
var monu_corps := []
var modeles := {}
var deco := {}            # tuile -> [tres pres, plus loin] : [debut, taille, taille reelle, points, indices, bas, haut]
var deco_la := {}
var deco_pret := {}
var deco_file := []
var deco_n := 0
var loin_deco := 520.0
var pres_deco := 45.0
var ombre_deco := 150.0
var tab: Array
var infos: Dictionary
var maille_n := 0
var tris := 0
const FMT := 1 | 2 | 8 | 4096 | (1 << 35)
const FMTB := 1 | 2 | 8 | 16 | 4096 | (1 << 35)

func cle(l: int, i: int, j: int) -> int:
	return l * 1000000 + i * 1000 + j

## ou lire les gros fichiers : dans l'appli, ou dans la derniere mise a jour
var gros := {}
func _chemins() -> void:
	var e = JSON.parse_string(FileAccess.get_file_as_string("res://donnees/empreintes.json")) if FileAccess.file_exists("res://donnees/empreintes.json") else {}
	for n in e:
		var c := "user://maj/%s.bin" % str(e.get(n, "-"))
		gros[n] = c if FileAccess.file_exists(c) else "res://donnees/" + n

func _ready() -> void:
	_chemins()
	scen = get_world_3d().scenario
	espace = get_world_3d().space
	var ix := FileAccess.get_file_as_bytes("res://donnees/index.bin")
	for k in range(0, ix.size(), 60):
		tuiles[cle(ix.decode_s32(k), ix.decode_s32(k + 4), ix.decode_s32(k + 8))] = [ix.decode_float(k + 12), ix.decode_float(k + 16), ix.decode_u32(k + 20), ix.decode_u32(k + 24), ix.decode_u32(k + 28)]
	# vue de loin : un petit fichier a part, pour ne pas retelecharger toute la France quand il change
	var il := FileAccess.get_file_as_bytes("res://donnees/loin.bin")
	for k in range(0, il.size(), 60):
		tuiles[cle(il.decode_s32(k), il.decode_s32(k + 4), il.decode_s32(k + 8))] = [il.decode_float(k + 12), il.decode_float(k + 16), il.decode_u32(k + 20), il.decode_u32(k + 24), il.decode_u32(k + 28)]
	# le sol detaille de toutes les villes, range en plusieurs fichiers
	var iv := FileAccess.get_file_as_bytes("res://donnees/villes.bin")
	for k in range(0, iv.size(), 32):
		tuiles[cle(0, iv.decode_s32(k), iv.decode_s32(k + 4))] = [iv.decode_float(k + 8), iv.decode_float(k + 12), iv.decode_u32(k + 16), iv.decode_u32(k + 20), iv.decode_u32(k + 24), "villes-%d.mp4" % iv.decode_s32(k + 28)]
	# les morceaux refaits depuis : un petit fichier qui passe devant les gros (atelier/retouches.py)
	var ir := FileAccess.get_file_as_bytes("res://donnees/retouches.bin")
	for k in range(0, ir.size(), 32):
		tuiles[cle(ir.decode_s32(k), ir.decode_s32(k + 4), ir.decode_s32(k + 8))] = [ir.decode_float(k + 12), ir.decode_float(k + 16), ir.decode_u32(k + 20), ir.decode_u32(k + 24), ir.decode_u32(k + 28), "retouches.mp4"]
	RenderingServer.global_shader_parameter_add("papier", RenderingServer.GLOBAL_VAR_TYPE_FLOAT, 0.0)
	RenderingServer.global_shader_parameter_add("nuit", RenderingServer.GLOBAL_VAR_TYPE_FLOAT, 0.0)
	RenderingServer.global_shader_parameter_add("annee", RenderingServer.GLOBAL_VAR_TYPE_FLOAT, 1900.0)
	infos = JSON.parse_string(FileAccess.get_file_as_string("res://donnees/modeles.json"))
	tab = infos.tab
	# villes refaites a neuf : la ou elles ont bati, l'ancien decor disparait
	if FileAccess.file_exists("res://donnees/occupe.bin"): cases_prises = FileAccess.get_file_as_bytes("res://donnees/occupe.bin").decompress(16384 * 12288 / 8, FileAccess.COMPRESSION_DEFLATE)
	# l'annee d'arrivee des rues, un point tous les 16 m
	var ia := Image.create_empty(4, 4, false, Image.FORMAT_L8)
	if FileAccess.file_exists("res://donnees/arrivees.bin"): ia = Image.create_from_data(4096, 3072, false, Image.FORMAT_L8, FileAccess.get_file_as_bytes("res://donnees/arrivees.bin").decompress(4096 * 3072, FileAccess.COMPRESSION_DEFLATE))
	arrivees = ImageTexture.create_from_image(ia)
	RenderingServer.global_shader_parameter_add("arrivee", RenderingServer.GLOBAL_VAR_TYPE_SAMPLER2D, arrivees)
	mat_sol = _mat("res://sol.gdshader")
	mat_bati = _mat("res://bati.gdshader")
	mat_arbre = _mat("res://arbre.gdshader")
	mat_arbre_loin = _mat("res://arbre_loin.gdshader")
	mat_modele = _mat("res://modele.gdshader")
	mat_gare = _mat("res://gare.gdshader")
	mat_decor = _mat("res://decor.gdshader")
	mat_maison = _mat("res://maison.gdshader")
	for e in 4:
		arbres_pres.append(_arbre(e, true))
		arbres_loin.append(_arbre(e, false))
	if FileAccess.file_exists("res://donnees/objets.idx"): objets_ix = FileAccess.get_file_as_bytes("res://donnees/objets.idx")
	pa = FileAccess.get_file_as_bytes("res://donnees/pres.bin").to_float32_array()
	var px := FileAccess.get_file_as_bytes("res://donnees/pres.idx").to_int32_array()
	for k in range(0, px.size(), 4): pres[Vector2i(px[k], px[k + 1])] = Vector2i(px[k + 2], px[k + 3])
	var dx := FileAccess.get_file_as_bytes("res://donnees/deco.idx")
	for k in range(0, dx.size(), 44):
		var kt := cle(0, dx.decode_s32(k), dx.decode_s32(k + 4))
		if not deco.has(kt): deco[kt] = [null, null, null, null, null]
		deco[kt][dx.decode_s32(k + 8)] = [dx.decode_s32(k + 12), dx.decode_s32(k + 16), dx.decode_s32(k + 20), dx.decode_s32(k + 24), dx.decode_s32(k + 28), dx.decode_float(k + 32), dx.decode_float(k + 36), "deco-%d.mp4" % dx.decode_s32(k + 40)]
	_trouver_garees()
	var fg := FileAccess.get_file_as_bytes("res://donnees/figes.bin")
	var pf := 0
	while pf < fg.size():
		var nf := fg.decode_s32(pf + 12)
		figes[cle(0, fg.decode_s32(pf), fg.decode_s32(pf + 4)) * 2 + fg.decode_s32(pf + 8)] = fg.slice(pf + 16, pf + 20 + nf * 8).to_int32_array()
		pf += 20 + nf * 8
	fg = FileAccess.get_file_as_bytes("res://donnees/autos_objets.bin")
	pf = 0
	while pf < fg.size():
		var nf := fg.decode_s32(pf + 12)
		autos_obj[cle(0, fg.decode_s32(pf), fg.decode_s32(pf + 4))] = fg.slice(pf + 8, pf + 16 + nf * 8).to_int32_array()
		pf += 16 + nf * 8
	var m := FileAccess.get_file_as_bytes("res://donnees/monuments.bin").to_float32_array()
	for k in range(0, m.size(), 17):
		var t := Transform3D(Vector3(m[k + 1], m[k + 2], m[k + 3]), Vector3(m[k + 5], m[k + 6], m[k + 7]), Vector3(m[k + 9], m[k + 10], m[k + 11]), Vector3(m[k + 13], m[k + 14], m[k + 15]))
		var q := {"plein": false, "m": int(m[k]), "t": t, "i": RID(), "c": RID()}
		var cm := Vector2i(floori(t.origin.x / 512.0), floori(t.origin.z / 512.0))
		if not monu.has(cm): monu[cm] = []
		monu[cm].append(q)

func _mat(c: String) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = load(c)
	return m

func _boule(st: SurfaceTool, c: Vector3, r: Vector3, coul: Color, n: int, h: int) -> void:
	var s := SphereMesh.new()
	s.radial_segments = n
	s.rings = h
	s.radius = 1.0
	s.height = 2.0
	_ajoute(st, s.get_mesh_arrays(), Transform3D(Basis.from_scale(r), c), coul)

func _ajoute(st: SurfaceTool, a: Array, t: Transform3D, coul: Color) -> void:
	var v: PackedVector3Array = a[Mesh.ARRAY_VERTEX]
	var no: PackedVector3Array = a[Mesh.ARRAY_NORMAL]
	var ix: PackedInt32Array = a[Mesh.ARRAY_INDEX]
	var nb := t.basis.inverse().transposed()
	for k in ix:
		var q := t * v[k]
		st.set_color(coul.darkened(clampf(0.28 - q.y * 0.035, 0.0, 0.28)).srgb_to_linear())
		st.set_normal((nb * no[k]).normalized())
		st.add_vertex(q)

func _cyl(st: SurfaceTool, y0: float, y1: float, r0: float, r1: float, coul: Color, n: int) -> void:
	var c := CylinderMesh.new()
	c.radial_segments = n
	c.rings = 0
	c.bottom_radius = r0
	c.top_radius = r1
	c.height = y1 - y0
	c.cap_bottom = false
	_ajoute(st, c.get_mesh_arrays(), Transform3D(Basis(), Vector3(0, (y0 + y1) / 2, 0)), coul)

func _arbre(e: int, p: bool) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var tronc := Color("7a5a40")
	var n := 8 if p else 5
	var h := 5 if p else 2
	match e:
		0:
			_cyl(st, -0.4, 3.0, 0.38, 0.26, tronc, 6 if p else 3)
			var v := Color("6fa544")
			if p:
				_boule(st, Vector3(0, 4.7, 0), Vector3(2.1, 1.9, 2.1), v, n, h)
				_boule(st, Vector3(1.2, 3.9, 0.5), Vector3(1.4, 1.2, 1.4), v.darkened(0.06), 7, 4)
				_boule(st, Vector3(-1.1, 4.0, -0.6), Vector3(1.5, 1.25, 1.5), v.lightened(0.05), 7, 4)
			else:
				_boule(st, Vector3(0, 4.4, 0), Vector3(2.4, 2.1, 2.4), v, n, h)
		1:
			_cyl(st, -0.4, 1.6, 0.3, 0.25, tronc, 6 if p else 3)
			var v := Color("4f8246")
			if p:
				for q in [[1.2, 2.1, 3.2], [3.2, 1.65, 2.9], [5.1, 1.15, 2.6]]:
					_cyl(st, q[0], q[0] + q[2], q[1], 0.1, v.lightened((q[0] - 1.2) * 0.02), 9)
			else:
				_cyl(st, 1.0, 7.8, 2.0, 0.1, v, 5)
		2:
			_cyl(st, -0.4, 2.0, 0.34, 0.26, Color("6a5747"), 6 if p else 3)
			var v := Color("5f8a48")
			_boule(st, Vector3(0, 3.1, 0), Vector3(2.3, 1.5, 2.3), v, n, h)
			if p: _boule(st, Vector3(0.9, 3.7, -0.4), Vector3(1.4, 1.1, 1.4), v.lightened(0.06), 7, 4)
		3:
			_cyl(st, -0.4, 1.4, 0.25, 0.2, tronc, 6 if p else 3)
			_boule(st, Vector3(0, 4.6, 0), Vector3(0.95, 3.5, 0.95), Color("57803f"), n, h)
	st.index()
	var m := st.commit()
	m.surface_set_material(0, mat_arbre if p else mat_arbre_loin)
	return m

## --- lecture d'une tuile : dans un fil a part ---
func _lire(k: int) -> void:
	var t: Array = tuiles[k]
	var f := FileAccess.open(gros[t[5] if t.size() > 5 else "loin.mp4" if k >= 3000000 else "france.mp4"], FileAccess.READ)
	f.seek(t[2])
	var b := f.get_buffer(t[3]).decompress(t[4], FileAccess.COMPRESSION_DEFLATE)
	f.close()
	var r := {"k": k, "s": []}
	if b.size() != t[4]:
		r.erreur = true
	else:
		var nv := b.decode_u32(4); var ni := b.decode_u32(8); var ng := b.decode_u32(12); var na := b.decode_u32(16); var nh := b.decode_u32(20)
		var l := k / 1000000
		var tt := float(256 << l)
		var bo := AABB(Vector3(0, t[0] - 3, 0), Vector3(tt, t[1] - t[0] + 6, tt))
		var p := 64
		var li := (ni * 2 + (2 if ni & 1 else 0)) if nv <= 65536 else ni * 4
		r.sol = {"primitive": 3, "format": FMT, "vertex_data": b.slice(p, p + nv * 16), "attribute_data": b.slice(p + nv * 16, p + nv * 20), "vertex_count": nv, "index_data": b.slice(p + nv * 20, p + nv * 20 + (ni * 2 if nv <= 65536 else ni * 4)), "index_count": ni, "aabb": bo}
		p += nv * 20 + li
		var q := p
		p += 128
		for g in ng:
			var bv := b.decode_u32(q + g * 8); var bi := b.decode_u32(q + g * 8 + 4)
			var lb := (bi * 2 + (2 if bi & 1 else 0)) if bv <= 65536 else bi * 4
			if bi:
				r.s.append([g, {"primitive": 3, "format": FMTB, "vertex_data": b.slice(p, p + bv * 16), "attribute_data": b.slice(p + bv * 16, p + bv * 28), "vertex_count": bv, "index_data": b.slice(p + bv * 28, p + bv * 28 + (bi * 2 if bv <= 65536 else bi * 4)), "index_count": bi, "aabb": bo.grow(4)}])
			p += bv * 28 + lb
		r.arbres = []
		for e in 4:
			var n := b.decode_u32(24 + e * 4)
			r.arbres.append(_sans_arbres(b.slice(p, p + n * 64).to_float32_array(), k) if n else PackedFloat32Array())
			p += n * 64
		if l <= 1: r.arl = Arbres.de_loin(r.arbres, (k % 1000) * tt)
		r.h = b.slice(p, p + nh * 32).to_float32_array() if nh else PackedFloat32Array()
		p += nh * 32
		r.im = Image.create_from_data(128, 128, false, Image.FORMAT_RGB8, b.slice(p, p + 49152))
		r.im.generate_mipmaps()
		r.tri = ni / 3
	verrou.lock()
	file_pretes.append(r)
	verrou.unlock()

## la couleur du sol a cet endroit : les talus des routes et des voies s'y fondent
var peint_im: Image = null
func teinte(x: float, z: float) -> Color:
	if peint_im == null: return Color("8fae5d").srgb_to_linear()
	var c := peint_im.get_pixel(clampi(int(x / 16.0), 0, 4095), clampi(int(z / 16.0), 0, 3071)).srgb_to_linear()
	var l := c.r * 0.3 + c.g * 0.55 + c.b * 0.15
	return Color(clampf(lerpf(l, c.r, 1.18) * 1.13, 0, 1), clampf(lerpf(l, c.g, 1.18) * 1.13, 0, 1), clampf(lerpf(l, c.b, 1.18) * 1.13, 0, 1), 1.0)

## --- rien ne pousse sur ce que le joueur construit ---
var degage := {}
func _case(x: float, z: float) -> int: return int(x / 4.0) * 16384 + int(z / 4.0)
func _sans_arbres(a: PackedFloat32Array, k: int) -> PackedFloat32Array:
	if degage.is_empty(): return a
	var tt := float(256 << (k / 1000000))
	var ox := ((k / 1000) % 1000) * tt; var oz := (k % 1000) * tt
	var o := PackedFloat32Array()
	for i in range(0, a.size(), 16):
		if not degage.has(_case(a[i + 3] + ox, a[i + 11] + oz)): o.append_array(a.slice(i, i + 16))
	return o if o.size() < a.size() else a
## libere une bande le long d'un trace, dans les tuiles deja la comme dans celles a venir
func degager(p: PackedVector3Array, r: float) -> void:
	var T := {}
	var neuf := false
	for i in p.size():
		var a := p[i]; var b := p[mini(i + 1, p.size() - 1)]
		for s in range(0, maxi(1, ceili(a.distance_to(b) / 3.5))):
			var c := a.move_toward(b, s * 3.5)
			var u := -r
			while u <= r:
				var w := -r
				while w <= r:
					if u * u + w * w <= r * r + 4.0:
						var q := _case(c.x + u, c.z + w)
						if not degage.has(q): degage[q] = true; neuf = true
					w += 3.5
				u += 3.5
			T[Vector2i(int(c.x / 256.0), int(c.z / 256.0))] = true
	if not neuf: return
	for k in vis:
		var l: int = k / 1000000
		if l > 1 or vis[k].ar == null: continue
		var i: int = (k / 1000) % 1000; var j: int = k % 1000
		if not T.keys().any(func(t): return t.x >> l == i and t.y >> l == j): continue
		var d: Dictionary = vis[k]
		if l == 0 and deco.has(k): continue
		var moins := false
		for e in 4:
			var ap := _sans_arbres(d.ar[e], k)
			if ap.size() < d.ar[e].size(): d.ar[e] = ap; moins = true
		if not moins: continue
		d.ne = Time.get_ticks_msec()
		var loin_: Array = Arbres.de_loin(d.ar, j * float(256 << l))
		for e in 4:
			var ap: PackedFloat32Array = loin_[e]
			if d.mma[e].is_valid():
				var mm: RID = d.mma[e]
				RenderingServer.multimesh_allocate_data(mm, maxi(1, ap.size() / 16), RenderingServer.MULTIMESH_TRANSFORM_3D, true)
				if ap.is_empty(): RenderingServer.multimesh_set_visible_instances(mm, 0)
				else: RenderingServer.multimesh_set_buffer(mm, ap)
	# le decor de ville revient sans ses arbres
	for t in T:
		for n in [2, 4, 5]:
			var q: int = cle(0, t.x, t.y) * 8 + n
			if deco_pret.has(q) and deco_pret[q] is Array: _oter_deco(q)

## les tranchees : chaque morceau de sol connait celles qui le traversent
## --- les maisons rachetees pour une voie : elles disparaissent de pres, de loin et sous les roues ; annuler les rend ---
var rases := {}            # carre de 64 m -> [[x, z, demi-largeur, demi-profondeur, cos, sin]]
var rases_l := []
func est_rase(x: float, z: float) -> bool:
	if rases_l.is_empty(): return false
	for i in [-1, 0, 1]: for j in [-1, 0, 1]:
		for q in rases.get(Vector2i(floori(x / 64.0) + i, floori(z / 64.0) + j), []):
			var u := Vector2(x - q[0], z - q[1])
			if absf(u.x * q[4] - u.y * q[5]) < q[2] and absf(u.x * q[5] + u.y * q[4]) < q[3]: return true
	return false
func raser(L: Array) -> void:
	var avant := rases_l
	if avant == L: return
	rases_l = L
	rases.clear()
	var T := {}
	for q in L + avant: T[Vector2i(floori(q[0] / 64.0), floori(q[1] / 64.0))] = true
	for q in L:
		var c := Vector2i(floori(q[0] / 64.0), floori(q[1] / 64.0))
		if not rases.has(c): rases[c] = []
		rases[c].append(q)
	_parties()
	for c in T:
		if detail.has(c):
			_oter_maisons(c)
			detail.erase(c); detail_plein.erase(c)
			_groupe(c, true)
	for k in vis:
		var d: Dictionary = vis[k]
		if d.corps.is_valid() and T.keys().any(func(c): return Rect2(d.o.origin.x - 64.0, d.o.origin.z - 64.0, (256 << d.l) + 64.0, (256 << d.l) + 64.0).has_point(Vector2(c) * 64.0)): _oter_corps(d)
## chaque maison cuite porte un numero : on enleve la maison entiere, et elle seule, sans jamais couper sa voisine
static func numero(x: float, z: float) -> int: return 1 + (roundi(x * 4.0) * 73 + roundi(z * 4.0) * 179) % 499
var parties := {}          # maison effacee -> Vector4(x, z, rayon au carre, numero)
func _parties() -> void:
	parties.clear()
	var vu := {}
	for q in rases_l:
		var r := ceili(Vector2(q[2], q[3]).length() / 64.0)
		for i in range(-r, r + 1): for j in range(-r, r + 1):
			var c := Vector2i(floori(q[0] / 64.0) + i, floori(q[1] / 64.0) + j)
			if vu.has(c) or not pres.has(c): continue
			vu[c] = true
			var z: Vector2i = pres[c]
			for n in z.y:
				var h := (z.x + n) * 20
				if not est_rase(pa[h + 1], pa[h + 2]): continue
				var ra := Vector2(pa[h + 6], pa[h + 7]).length() * 0.65 + 2.5
				parties[z.x + n] = Vector4(pa[h + 1], pa[h + 2], ra * ra, numero(pa[h + 1], pa[h + 2]))
	_rases_image()
## toutes les maisons rachetees de France tiennent dans une seule image : jamais de liste trop courte, un immeuble ne peut plus rester sur les rails
var rase_im: ImageTexture
func _rases_image() -> void:
	var L := {}; var l := 1
	for q: Vector4 in parties.values():
		var n := int(q.w)
		if not L.has(n): L[n] = []
		L[n].append(q); l = maxi(l, L[n].size())
	if parties.is_empty():
		mat_bati.set_shader_parameter("rase_n", 0)
		return
	var im := Image.create(l, 500, false, Image.FORMAT_RGBAF)
	for n in L: for i in L[n].size(): im.set_pixel(i, n, Color(L[n][i].x, L[n][i].y, L[n][i].z, 1.0))
	rase_im = ImageTexture.create_from_image(im)
	mat_bati.set_shader_parameter("rase_t", rase_im)
	mat_bati.set_shader_parameter("rase_n", l)
## la maison ordinaire posee ici : {id, x, z, l (demi-largeur), p (demi-profondeur), a (angle), prix} ; vide si c'est autre chose
func maison_en(x: float, z: float, marge: float) -> Dictionary:
	var L := maisons_en(x, z, marge, true)
	return L[0] if L.size() else {}
## toutes celles qui touchent ce point : en ville, deux maisons se chevauchent souvent
func maisons_en(x: float, z: float, marge: float, une := false) -> Array:
	var o := []
	for i in [-1, 0, 1]: for j in [-1, 0, 1]:
		var c := Vector2i(floori(x / 64.0) + i, floori(z / 64.0) + j)
		if not pres.has(c): continue
		var q: Vector2i = pres[c]
		for n in q.y:
			var h := (q.x + n) * 20
			if pa[h + 6] < 1.5 and pa[h + 7] < 1.5: continue
			var co := cos(pa[h + 3]); var si := sin(pa[h + 3])
			var u := Vector2(x - pa[h + 1], z - pa[h + 2])
			if absf(u.x * co - u.y * si) > pa[h + 6] * 0.5 + marge or absf(u.x * si + u.y * co) > pa[h + 7] * 0.5 + marge: continue
			var la := int(pa[h + 19]) / 2 <= annee - 1900
			o.append({"id": q.x + n, "x": pa[h + 1], "z": pa[h + 2], "l": pa[h + 6] * 0.5, "p": pa[h + 7] * 0.5, "a": pa[h + 3], "prix": roundf(2500.0 + pa[h + 6] * pa[h + 7] * maxf(3.0, pa[h + 8]) * 9.0) if la else 0.0})
			if une: return o
	return o

## les tranchees : la ou une voie, une autoroute ou un rond-point passe, l'herbe s'ouvre. Chaque carre de sol a son masque,
## une carte des distances au bord : autant de decoupes que l'on veut, et des bords nets
## l'image du sol sous ce point, si la tuile de pres est la (herbes.gd)
func image_en(x: float, z: float) -> Array:
	for l in 2:
		var tt := float(256 << l); var k := cle(l, floori(x / tt), floori(z / tt))
		if vis.has(k) and vis[k].vu and vis[k].get("im") != null: return [vis[k].im, tt]
	return []
## des dalles seulement la ou il y a des maisons : jamais sur la garrigue ni sur un chemin clair
func _bati_en(k: int) -> bool:
	var l := k / 1000000; var n := 4 << l; var a := ((k / 1000) % 1000) * n; var b := (k % 1000) * n; var m := 0
	for i in range(a - 1, a + n + 1): for j in range(b - 1, b + n + 1):
		var q = pres.get(Vector2i(i, j))
		if q != null: m += q.y
		if m > 5: return true
	return false

var coupes := {}
var coupes_l := {}         # demi-largeur, quand elle n'est pas celle d'une voie
var coupes_b := {}         # le rectangle de chaque trace
var sales := {}            # les carres dont le masque est a refaire
func couper(cle_: String, L: Array, demi := 4.35) -> void:
	if L.is_empty() and not coupes.has(cle_): return
	var B: Array = [coupes_b[cle_]] if coupes_b.has(cle_) else []
	if L.is_empty():
		coupes.erase(cle_); coupes_l.erase(cle_); coupes_b.erase(cle_)
	else:
		coupes[cle_] = L; coupes_l[cle_] = demi
		var b := Rect2(L[0].x, L[0].y, 0, 0)
		for q: Vector4 in L:
			if q.z < -9e4: b = b.merge(Rect2(q.x - q.w, q.y - q.w, q.w * 2.0, q.w * 2.0))
			else: b = b.expand(Vector2(q.x, q.y)).expand(Vector2(q.z, q.w))
		coupes_b[cle_] = b.grow(demi + 2.0); B.append(coupes_b[cle_])
	for k in vis:
		if k >= 3000000: continue
		var tt := float(256 << (k / 1000000)); var r := Rect2(((k / 1000) % 1000) * tt, (k % 1000) * tt, tt, tt)
		for b: Rect2 in B: if b.intersects(r): sales[k] = true
func _masques() -> void:
	var t0 := Time.get_ticks_usec()
	for k in sales.keys():
		sales.erase(k)
		if vis.has(k): _coupes_de(k, vis[k].ms)
		if Time.get_ticks_usec() - t0 > 4000: return
const MASQUE := 256
func _coupes_de(k: int, ms: ShaderMaterial) -> void:
	var l := k / 1000000
	if l > 2: return
	var tt := float(256 << l); var x0 := ((k / 1000) % 1000) * tt; var z0 := (k % 1000) * tt
	var r := Rect2(x0, z0, tt, tt); var px := tt / MASQUE
	var b := PackedByteArray(); var rien := true
	for c in coupes:
		if not (coupes_b[c] as Rect2).intersects(r): continue
		var w: float = coupes_l[c]
		for q: Vector4 in coupes[c]:
			var rond := q.z < -9e4
			var m: float = (q.w if rond else w) + 2.0 * px + 0.5
			var ax := q.x - x0; var az := q.y - z0
			var bx := ax if rond else q.z - x0; var bz := az if rond else q.w - z0
			var i0 := maxi(0, int((minf(ax, bx) - m) / px)); var i1 := mini(MASQUE - 1, int((maxf(ax, bx) + m) / px))
			var j0 := maxi(0, int((minf(az, bz) - m) / px)); var j1 := mini(MASQUE - 1, int((maxf(az, bz) + m) / px))
			if i1 < i0 or j1 < j0 or maxf(ax, bx) + m < 0.0 or maxf(az, bz) + m < 0.0: continue
			if rien:
				rien = false
				b.resize(MASQUE * MASQUE); b.fill(255)
			var ll := maxf(0.01, Vector2(bx - ax, bz - az).length()); var ux := (bx - ax) / ll; var uz := (bz - az) / ll
			for j in range(j0, j1 + 1):
				var z := (j + 0.5) * px - az
				for i in range(i0, i1 + 1):
					var x := (i + 0.5) * px - ax
					var d: float
					if rond: d = sqrt(x * x + z * z) - q.w
					else:
						var t := x * ux + z * uz
						d = maxf(absf(x * uz - z * ux) - w, maxf(-t, t - ll) - 0.25)
					var v := clampi(int(d * 8.0 + 128.0), 0, 255)
					if v < b[j * MASQUE + i]: b[j * MASQUE + i] = v
	if rien and not ms.has_meta("coupe"): return
	ms.set_meta("coupe", true)
	ms.set_shader_parameter("coupe_o", not rien)
	if not rien: ms.set_shader_parameter("coupe_t", ImageTexture.create_from_image(Image.create_from_data(MASQUE, MASQUE, false, Image.FORMAT_R8, b)))

## l'emprise des gares : [centre x, centre z, cos, sin], [u0, u1, v0, v1]
var plats := {}
func aplanir(cle_: String, L: Array) -> void:
	if L.is_empty() and not plats.has(cle_): return
	if L.is_empty(): plats.erase(cle_)
	else: plats[cle_] = L
	for k in vis: _plats_de(k, vis[k].ms)
func _plats_de(k: int, ms: ShaderMaterial) -> void:
	var l := k / 1000000
	if l > 3: return
	var tt := float(256 << l)
	var r := Rect2(((k / 1000) % 1000) * tt, (k % 1000) * tt, tt, tt)
	var A := []; var B := []
	for c in plats:
		for q in plats[c]:
			var m := Vector2((q[1].x + q[1].y) * 0.5, (q[1].z + q[1].w) * 0.5)
			var ce := Vector2(q[0].x + m.x * q[0].z - m.y * q[0].w, q[0].y + m.x * q[0].w + m.y * q[0].z)
			if A.size() < 10 and r.grow(Vector2(q[1].y - q[1].x, q[1].w - q[1].z).length() * 0.5 + 2.0).has_point(ce): A.append(q[0]); B.append(q[1])
	if A.is_empty() and not ms.has_meta("plat"): return
	ms.set_meta("plat", true)
	var n := A.size()
	for i in 10 - n: A.append(Vector4.ZERO); B.append(Vector4.ZERO)
	ms.set_shader_parameter("plat_a", A)
	ms.set_shader_parameter("plat_b", B)
	ms.set_shader_parameter("plat_n", n)

func _poser(r: Dictionary) -> void:
	var k: int = r.k
	var l := k / 1000000
	var i := (k / 1000) % 1000
	var j := k % 1000
	var tt := float(256 << l)
	var o := Transform3D(Basis(), Vector3(i * tt, 0, j * tt))
	var d := {"ne": Time.get_ticks_msec(), "l": l, "o": o, "inst": [], "mail": [], "grp": {}, "h": r.h, "tri": r.tri, "vu": true, "mm": [], "mma": [RID(), RID(), RID(), RID()], "corps": RID(), "sol": r.sol if l <= 1 else null, "ar": r.arbres if l <= 1 else null}
	var ms: ShaderMaterial = mat_sol.duplicate()
	ms.set_shader_parameter("couleurs", ImageTexture.create_from_image(r.im))
	ms.set_shader_parameter("coin", Vector3(i * tt, j * tt, tt))
	if l >= 3:
		if peinture == null:
			var im := Image.new()
			im.load_jpg_from_buffer(FileAccess.get_file_as_bytes("res://donnees/peinture.jpg.bin"))
			im.generate_mipmaps()
			peinture = ImageTexture.create_from_image(im)
			im.clear_mipmaps()
			im.resize(4096, 3072, Image.INTERPOLATE_BILINEAR)
			im.convert(Image.FORMAT_RGB8)
			peint_im = im
		ms.set_shader_parameter("peinture", peinture)
		ms.set_shader_parameter("haut", 1.0)
	d.ms = ms
	d.im = r.im if l <= 1 else null
	if l <= 1: ms.set_shader_parameter("dalles", 1.0 if _bati_en(k) else 0.0)
	if coupes.size() and k < 3000000: sales[k] = true
	if plats.size(): _plats_de(k, ms)
	_inst(d, r.sol, ms, o, false)
	for s in r.s:
		var ins := _inst(d, s[1], mat_bati, o, l == 0)
		if not d.has("bati"): d.bati = []
		d.bati.append(ins)
		d.grp[s[0]] = ins
		d.tri += s[1].index_count / 3
	for e in 4:
		var a: PackedFloat32Array = r.arl[e] if l <= 1 else r.arbres[e]
		if a.is_empty() or (l == 0 and deco.has(k)): continue
		var mm := RenderingServer.multimesh_create()
		RenderingServer.multimesh_allocate_data(mm, a.size() / 16, RenderingServer.MULTIMESH_TRANSFORM_3D, true)
		RenderingServer.multimesh_set_mesh(mm, _de_loin(e))
		RenderingServer.multimesh_set_buffer(mm, a)
		RenderingServer.multimesh_set_custom_aabb(mm, r.sol.aabb.grow(8))
		var ins := RenderingServer.instance_create2(mm, scen)
		RenderingServer.instance_set_transform(ins, o)
		if l > 0: RenderingServer.instance_geometry_set_cast_shadows_setting(ins, RenderingServer.SHADOW_CASTING_SETTING_OFF)
		d.inst.append(ins)
		d.mm.append(mm); d.mma[e] = mm
	vis[k] = d
	etat[k] = 1

func _inst(d: Dictionary, s: Dictionary, m: Material, o: Transform3D, ombre: bool) -> RID:
	var me := RenderingServer.mesh_create()
	RenderingServer.mesh_add_surface(me, s)
	var ins := RenderingServer.instance_create2(me, scen)
	RenderingServer.instance_set_transform(ins, o)
	RenderingServer.instance_geometry_set_material_override(ins, m.get_rid())
	if not ombre: RenderingServer.instance_geometry_set_cast_shadows_setting(ins, RenderingServer.SHADOW_CASTING_SETTING_OFF)
	d.mail.append(me)
	d.inst.append(ins)
	return ins

func _oter(k: int) -> void:
	var d: Dictionary = vis[k]
	for i in d.inst: RenderingServer.free_rid(i)
	for m in d.mail: RenderingServer.free_rid(m)
	for m in d.mm: RenderingServer.free_rid(m)
	if d.corps.is_valid(): _oter_corps(d)
	vis.erase(k)
	etat.erase(k)

func _montrer(k: int, v: bool) -> void:
	var d: Dictionary = vis[k]
	if d.vu == v: return
	d.vu = v
	for i in d.inst: RenderingServer.instance_set_visible(i, v)
	d.cach = {}

## --- choix des morceaux a montrer ---
var voulu := {}
var montre := {}
var manque := []
## ce qui a pris le plus de temps, pour savoir d'ou vient un blocage
var pire_nom := ""
var pire_ms := 0.0
func noter(nom: String, t0: int) -> void:
	var m := (Time.get_ticks_usec() - t0) / 1000.0
	if m > pire_ms:
		pire_ms = m
		pire_nom = nom

## --- les quartiers bien desservis se refont une beaute ---
var soin_im: Image; var soin_t: ImageTexture
func soigner(L: Array) -> void:      # [x, z, force de 0 a 1]
	var im := Image.create_empty(1024, 768, false, Image.FORMAT_L8)
	for q in L:
		var cx: float = q[0] / 64.0; var cz: float = q[1] / 64.0
		for i in range(maxi(0, int(cx) - 7), mini(1023, int(cx) + 7) + 1): for j in range(maxi(0, int(cz) - 7), mini(767, int(cz) + 7) + 1):
			var f: float = q[2] * (1.0 - smoothstep(2.5, 6.8, Vector2(i + 0.5 - cx, j + 0.5 - cz).length()))
			if f > im.get_pixel(i, j).r: im.set_pixel(i, j, Color(f, f, f))
	soin_im = im
	if soin_t == null: soin_t = ImageTexture.create_from_image(im); mat_maison.set_shader_parameter("soin", soin_t)
	else: soin_t.update(im)

## --- autour de l'oeil, partout en France, chaque arbre de campagne prend sa forme ronde ---
const RONDS := 165.0
const Arbres := preload("res://arbres.gd")
var loin_a := []
## la forme de loin de chaque famille d'arbres
func _de_loin(e: int) -> RID:
	if loin_a.is_empty():
		for f in 4:
			var m: RID = _forme(_nom_f("t_loin%d" % f), 0) if _nom_f("t_loin%d" % f) >= 0 else arbres_loin[f].get_rid()
			RenderingServer.mesh_surface_set_material(m, 0, mat_arbre_loin.get_rid())
			loin_a.append(m)
	return loin_a[e]
func _nom_f(n: String) -> int:
	if noms_f.is_empty(): noms_f = JSON.parse_string(FileAccess.get_file_as_string("res://donnees/formes_noms.json")) if FileAccess.file_exists("res://donnees/formes_noms.json") else {"rien": -1}
	return int(noms_f.get(n, -1))
var ronds := []            # [multimesh, instance] pour chaque espece
var ronds_c := Vector3(1e9, 0, 0)
var ronds_t := -1
var ronds_n := 0
func _arbres_ronds(cam: Vector3) -> void:
	if ronds.is_empty():
		for q in Arbres.E:
			var mm := RenderingServer.multimesh_create()
			var id := _nom_f(q[0])
			RenderingServer.multimesh_set_mesh(mm, _forme(id, 0) if id >= 0 else arbres_pres[q[1]].get_rid())
			var ins := RenderingServer.instance_create2(mm, scen)
			RenderingServer.instance_geometry_set_material_override(ins, mat_decor.get_rid())
			ronds.append([mm, ins])
	if ronds_t != -1:
		if not WorkerThreadPool.is_task_completed(ronds_t): return
		WorkerThreadPool.wait_for_task_completion(ronds_t); ronds_t = -1
		ronds_n = 0
		for e in ronds.size():
			var a: PackedFloat32Array = ronds_b[e]; var n := a.size() / 16; ronds_n += n
			RenderingServer.multimesh_allocate_data(ronds[e][0], maxi(1, n), RenderingServer.MULTIMESH_TRANSFORM_3D, true)
			if n: RenderingServer.multimesh_set_buffer(ronds[e][0], a)
			RenderingServer.instance_set_visible(ronds[e][1], n > 0)
		mat_arbre_loin.set_shader_parameter("oeil", Vector4(ronds_c.x, 0, ronds_c.z, RONDS))
		return
	var k := cle(1, int(cam.x / 512.0), int(cam.z / 512.0))
	var haut_: bool = not tuiles.has(k) or cam.y > float(tuiles[k][1]) + 260.0
	if haut_:
		if ronds_c.x < 1e8:
			ronds_c = Vector3(1e9, 0, 0); ronds_n = 0
			for q in ronds: RenderingServer.instance_set_visible(q[1], false)
			mat_arbre_loin.set_shader_parameter("oeil", Vector4.ZERO)
		return
	# de nouveau quand l'oeil a bouge, ou qu'un morceau vient d'arriver
	var T := []; var s := 0
	for i in range(int((cam.x - RONDS) / 512.0), int((cam.x + RONDS) / 512.0) + 1):
		for j in range(int((cam.z - RONDS) / 512.0), int((cam.z + RONDS) / 512.0) + 1):
			var c := cle(1, i, j)
			if vis.has(c) and vis[c].vu and vis[c].ar != null: T.append([vis[c].ar.duplicate(), i * 512.0, j * 512.0]); s = hash([s, c, vis[c].ne])
			for u in 4:
				# tout pres, les tuiles fines ; en ville, le decor a ses propres arbres
				var f := cle(0, i * 2 + u % 2, j * 2 + u / 2)
				if vis.has(f) and vis[f].vu and vis[f].ar != null and not deco.has(f): T.append([vis[f].ar.duplicate(), (i * 2 + u % 2) * 256.0, (j * 2 + u / 2) * 256.0]); s = hash([s, f, vis[f].ne])
	if ronds_c.distance_to(Vector3(cam.x, 0, cam.z)) < 22.0 and s == ronds_s: return
	ronds_c = Vector3(cam.x, 0, cam.z); ronds_s = s
	ronds_t = WorkerThreadPool.add_task(_ranger_ronds.bind(T, ronds_c), false, "arbres")
var ronds_s := 0
var ronds_b := []
func _ranger_ronds(T: Array, c: Vector3) -> void:
	var o := []
	for q in Arbres.E: o.append(PackedFloat32Array())
	for e in 4:
		for t in T:
			var a: PackedFloat32Array = t[0][e]
			for i in range(0, a.size(), 16):
				var x: float = a[i + 3] + t[1]; var z: float = a[i + 11] + t[2]
				if (x - c.x) * (x - c.x) + (z - c.z) * (z - c.z) >= RONDS * RONDS: continue
				var q := a.slice(i, i + 16); q[3] = x; q[11] = z
				o[Arbres.espece(e, a, i, z)].append_array(q)
	ronds_b = o

func suivre(cam: Vector3) -> void:
	_arbres_ronds(cam)
	voulu.clear(); montre.clear(); manque.clear()
	for i in int(Carte.LX / 8192.0):
		for j in int(Carte.LZ / 8192.0):
			_choisir(5, i, j, cam)
	var pret := _prendre()
	if sales.size(): _masques()
	for k in vis: _montrer(k, montre.has(k))
	manque.sort_custom(func(a, b): return a[0] < b[0])
	for q in manque:
		if fil_n >= 3: break
		if etat.has(q[1]): continue
		etat[q[1]] = 0
		fil_n += 1
		WorkerThreadPool.add_task(_lire.bind(q[1]), false, "carte")
	# on ne range que lorsque tout ce qu'il faut est la : sinon un morceau utile partait et revenait sans fin
	for tour in (3 if manque.is_empty() and pret == 0 else 1 if vis.size() > 300 else 0):
		if vis.size() <= 130: break
		var pire := -1; var pd := 0.0
		for k in vis:
			# un morceau tout juste arrive ne repart jamais aussitot
			if voulu.has(k) or k >= 4000000 or Time.get_ticks_msec() - vis[k].ne < 5000: continue
			var e := _dist(k / 1000000, (k / 1000) % 1000, k % 1000, cam) / float(256 << (k / 1000000))
			if e > pd: pd = e; pire = k
		if pire >= 0: _oter(pire)

func _prendre() -> int:
	verrou.lock()
	var r = file_pretes.pop_front() if file_pretes.size() else null
	verrou.unlock()
	if r == null: return 0
	fil_n -= 1
	if r.has("erreur"):
		push_error("tuile illisible %d" % r.k)
		return 0
	var t0 := Time.get_ticks_usec()
	_poser(r)
	noter("carte", t0)
	return 1

func _dist(l: int, i: int, j: int, c: Vector3) -> float:
	var t := float(256 << l)
	var a: Array = tuiles[cle(l, i, j)]
	var dx := maxf(maxf(i * t - c.x, c.x - (i + 1) * t), 0.0)
	var dz := maxf(maxf(j * t - c.z, c.z - (j + 1) * t), 0.0)
	var dy := maxf(maxf(a[0] - c.y, c.y - a[1]), 0.0)
	return sqrt(dx * dx + dy * dy + dz * dz)

func _pret(k: int) -> bool:
	return etat.get(k, 0) == 1

func _choisir(l: int, i: int, j: int, cam: Vector3) -> void:
	var k := cle(l, i, j)
	var d := _dist(l, i, j, cam)
	voulu[k] = true
	if not _pret(k):
		manque.append([d * 0.2 if l > 3 else d, k])
	if l > 0 and tuiles.has(cle(l - 1, i * 2, j * 2)) and tuiles.has(cle(l - 1, i * 2 + 1, j * 2 + 1)) and tuiles.has(cle(l - 1, i * 2, j * 2 + 1)) and tuiles.has(cle(l - 1, i * 2 + 1, j * 2)) and d < portee * float(128 << l):
		var ok := true
		for q in 4:
			var c := cle(l - 1, i * 2 + (q & 1), j * 2 + (q >> 1))
			if not _pret(c):
				ok = false
				voulu[c] = true
				manque.append([_dist(l - 1, i * 2 + (q & 1), j * 2 + (q >> 1), cam), c])
		if ok:
			for q in 4: _choisir(l - 1, i * 2 + (q & 1), j * 2 + (q >> 1), cam)
			return
	if _pret(k): montre[k] = true

func occupe() -> bool:
	return not manque.is_empty() or fil_n > 0 or file_pretes.size() > 0

func charge() -> bool:
	return manque.is_empty() and fil_n == 0 and file_pretes.is_empty()

func triangles() -> int:
	var n := 0
	for k in vis:
		if vis[k].vu: n += vis[k].tri
	return n

## --- maisons detaillees et monuments autour de la camera ---
var mod_file := []
var mod_dem := {}
func _lire_modele(i: int) -> void:
	var s := _surface(i)
	verrou.lock()
	mod_file.append([i, s])
	verrou.unlock()

## demande un modele sans faire attendre l'image ; vrai s'il est pret
func demander(i: int) -> bool:
	if modeles.has(i):
		mod_t[i] = Time.get_ticks_msec()  # encore attendu : il ne quitte pas la memoire avant d'avoir servi
		return true
	if not mod_dem.has(i) and mod_dem.size() < 6:
		mod_dem[i] = true
		WorkerThreadPool.add_task(_lire_modele.bind(i), false, "modele")
	return false

func _modeles_prets() -> void:
	verrou.lock()
	var l := mod_file.duplicate()
	mod_file.clear()
	verrou.unlock()
	for q in l:
		mod_dem.erase(q[0])
		if modeles.has(q[0]): continue
		var me := RenderingServer.mesh_create()
		RenderingServer.mesh_add_surface(me, q[1])
		modeles[q[0]] = [me, q[1]]
		mod_t[q[0]] = Time.get_ticks_msec()

func maille(i: int) -> RID:
	if modeles.has(i): return modeles[i][0]
	var s := _surface(i)
	var me := RenderingServer.mesh_create()
	RenderingServer.mesh_add_surface(me, s)
	modeles[i] = [me, s]
	return me

func _surface(i: int) -> Dictionary:
	var t: Array = tab[i]
	return _tirer(t[11] if t.size() > 11 and t[11] is String else "modeles.mp4", t)

func _tirer(nom: String, t: Array) -> Dictionary:
	var f := FileAccess.open(gros[nom], FileAccess.READ)
	f.seek(int(t[0]))
	var b := f.get_buffer(int(t[1])).decompress(int(t[2]), FileAccess.COMPRESSION_DEFLATE)
	f.close()
	var nv := int(t[3]); var ni := int(t[4])
	var a := Vector3(t[5], t[6], t[7])
	# de pres, les modeles refaits disent aussi autour de quoi tournent roues et bielles
	var mob: bool = t.size() > 11 and not t[11] is String and int(t[11]) == 2
	var fin := nv * (36 if mob else 20)
	if b.size() & 1:
		# les triangles sont notes en ecarts : on refait la somme
		var n := b.size() - 1; var v := 0
		var ecarts := b[n] == 1
		for k in range(fin, n, 2): v = (v + b.decode_u16(k)) & 65535; b.encode_u16(k, v)
		b.resize(n)
		if ecarts:
			# les sommets aussi : chacun est note par rapport au precedent
			var V := b.slice(0, nv * 12).to_vector3_array(); var p := Vector3.ZERO
			for k in nv: p += V[k]; V[k] = p
			b = V.to_byte_array() + b.slice(nv * 12)
	return {"primitive": 3, "format": FMT | 48 if mob else FMT, "vertex_data": b.slice(0, nv * 16), "attribute_data": b.slice(nv * 16, fin), "vertex_count": nv, "index_data": b.slice(fin), "index_count": ni, "aabb": AABB(a, Vector3(t[8], t[9], t[10]) - a)}

var det_n := 0
var detail_plein := {}
var det_reste := 0
var detaille := true        # reglage du joueur
## --- les villes s'etendent : chaque maison des faubourgs arrive a son annee ---
var annee := 1900
func _annee() -> void:
	var pp: Node = get_parent().get("partie")
	var n: int = pp.an() if pp and pp.g.size() else 1900
	if n == annee: return
	var a0 := mini(n, annee) - 1900; var a1 := maxi(n, annee) - 1900
	annee = n
	RenderingServer.global_shader_parameter_set("annee", float(n))
	for c in detail.keys():
		var z: Vector2i = pres[c]
		for i in z.y:
			var y := int(pa[(z.x + i) * 20 + 19]) / 2
			if y > a0 and y <= a1:
				_oter_maisons(c)
				detail.erase(c)
				detail_plein.erase(c)
				_groupe(c, true)
				break
	for q in lampe_de.keys(): if lampe_de[q] != _epoque_lampe(q / 8) and deco_pret.get(q) is Array: _oter_deco(q)
	for k in vis:
		var d: Dictionary = vis[k]
		if not d.corps.is_valid(): continue
		for q in d.get("dates", []): PhysicsServer3D.body_set_shape_disabled(d.corps, q[0], q[1] > n - 1900)

func details(cam: Vector3, rayon: float) -> void:
	_modeles_prets()
	_annee()
	if not detaille: rayon = -1.0
	det_reste = 0
	var poses := 0
	var c0 := Vector2i(floori(cam.x / 64.0), floori(cam.z / 64.0))
	var n := ceili(rayon / 64.0)
	var garde := {}
	var fait := false
	for a in range(-n, n + 1):
		for b in range(-n, n + 1):
			var c := c0 + Vector2i(a, b)
			if not pres.has(c): continue
			var ce := Vector2(c.x * 64 + 32, c.y * 64 + 32)
			var d := Vector2(ce.x - cam.x, ce.y - cam.z).length() + cam.y * 0.4
			if d > rayon: continue
			var kt := cle(0, floori(c.x / 4.0), floori(c.y / 4.0))
			if not vis.has(kt) or not vis[kt].vu: continue
			# modele complet tout pres, version legere au-dela
			var bx := maxf(absf(ce.x - cam.x) - 32.0, 0.0)
			var bz := maxf(absf(ce.y - cam.z) - 32.0, 0.0)
			var db := sqrt(bx * bx + bz * bz) + cam.y * 0.4
			var pl: bool = db < (50.0 if detail_plein.get(c, false) else 41.0)
			if not detail.has(c) or detail_plein.get(c, false) != pl:
				det_reste += 1
				if poses >= 2:
					if detail.has(c): garde[c] = true
					continue
				if not _faire(c, pl):
					if detail.has(c): garde[c] = true
					continue
				poses += 1
				fait = true
			garde[c] = true
	for c in detail.keys():
		if garde.has(c): continue
		_oter_maisons(c)
		detail.erase(c)
		detail_plein.erase(c)
		_groupe(c, true)
	for c in garde: _groupe(c, false)
	var rm := maxf(700.0, cam.y * 1.2)
	var vus := []
	if cam.y < 1500:
		for m in _monuments(cam, rm):
			vus.append(m)
			var o: Vector3 = m.t.origin
			if not m.i.is_valid():
				var l := int(infos.leger[m.m])
				if not demander(l): continue
				m.plein = false
				m.i = RenderingServer.instance_create2(maille(l), scen)
				_tenir(l, 1)
				RenderingServer.instance_set_transform(m.i, m.t)
				RenderingServer.instance_geometry_set_material_override(m.i, mat_decor.get_rid())
			elif m.plein != ((o - cam).length() < (150.0 if m.plein else 130.0)):
				var nv: int = m.m if not m.plein else int(infos.leger[m.m])
				if not demander(nv): continue
				_tenir(m.m if m.plein else int(infos.leger[m.m]), -1)
				_tenir(nv, 1)
				m.plein = not m.plein
				RenderingServer.instance_set_base(m.i, maille(nv))
				RenderingServer.instance_geometry_set_material_override(m.i, mat_decor.get_rid())
	for m in monu_vus:
		if m.i.is_valid() and Vector2(m.t.origin.x - cam.x, m.t.origin.z - cam.z).length() > rm or cam.y >= 1500 or m.i.is_valid() and not _existe(m):
			if m.i.is_valid():
				RenderingServer.free_rid(m.i)
				_tenir(m.m if m.plein else int(infos.leger[m.m]), -1)
			m.i = RID()
	monu_vus = vus
	_alleger_memoire()
	_veiller()
	det_n = 1 if fait or det_reste > 0 else 0

## certains lieux n'ouvrent qu'une annee, d'autres disparaissent
func _existe(m: Dictionary) -> bool:
	if not infos.has("ans"): return true
	var a = infos.ans.get(str(m.m))
	if a == null: return true
	var pa: Node = get_parent().get("partie")
	var n: int = pa.an() if pa and pa.g.size() else 1900
	return n >= int(a[0]) and (int(a[1]) == 0 or n < int(a[1]))
func _monuments(c: Vector3, ra: float) -> Array:
	var L := []
	for a in range(floori((c.x - ra) / 512.0), floori((c.x + ra) / 512.0) + 1):
		for b in range(floori((c.z - ra) / 512.0), floori((c.z + ra) / 512.0) + 1):
			for m in monu.get(Vector2i(a, b), []):
				if Vector2(m.t.origin.x - c.x, m.t.origin.z - c.z).length() < ra and _existe(m): L.append(m)
	return L

## un modele qui ne sert plus depuis longtemps quitte la memoire
var tenus := {}
var mod_t := {}
func _tenir(i: int, d: int) -> void:
	tenus[i] = tenus.get(i, 0) + d
	mod_t[i] = Time.get_ticks_msec()

func _alleger_memoire() -> void:
	if modeles.size() < 620: return
	var pire := -1; var pt := Time.get_ticks_msec() - 8000
	for i in modeles:
		if tenus.get(i, 0) <= 0 and mod_t.has(i) and mod_t[i] < pt:
			pt = mod_t[i]; pire = i
	if pire >= 0:
		RenderingServer.free_rid(modeles[pire][0])
		modeles.erase(pire)

## a chaque tour, un carre est controle : chaque maison dessinee doit encore avoir son modele
var veille := 0
var repares := 0
func _veiller() -> void:
	if detail_mm.is_empty(): return
	veille = (veille + 1) % detail_mm.size()
	var c: Vector2i = detail_mm.keys()[veille]
	for q in detail_mm[c]:
		if modeles.has(q[1]): continue
		repares += 1
		_oter_maisons(c)
		detail.erase(c)
		detail_plein.erase(c)
		_groupe(c, true)
		return

func _groupe(c: Vector2i, v: bool) -> void:
	var kt := cle(0, floori(c.x / 4.0), floori(c.y / 4.0))
	if not vis.has(kt): return
	var d: Dictionary = vis[kt]
	var g := posmod(c.y, 4) * 4 + posmod(c.x, 4)
	if d.grp.has(g): RenderingServer.instance_geometry_set_cast_shadows_setting(d.grp[g], RenderingServer.SHADOW_CASTING_SETTING_ON if v else RenderingServer.SHADOW_CASTING_SETTING_SHADOWS_ONLY)

func _faire(c: Vector2i, plein: bool) -> bool:
	# un modele nouveau par image au plus : pas d'a-coup
	var tous := true
	var z: Vector2i = pres[c]
	for n in z.y:
		if int(pa[(z.x + n) * 20 + 19]) / 2 > annee - 1900 or est_rase(pa[(z.x + n) * 20 + 1], pa[(z.x + n) * 20 + 2]): continue
		var mo := int(pa[(z.x + n) * 20])
		if not demander(mo if plein else int(infos.leger[mo])): tous = false
	if not tous: return false
	var L := []
	var X := []
	for n in z.y:
		var h := (z.x + n) * 20
		if int(pa[h + 19]) / 2 > annee - 1900 or est_rase(pa[h + 1], pa[h + 2]):
			L.append(RID())
			continue
		var mo := int(pa[h])
		if not plein: mo = int(infos.leger[mo])
		var mm := RenderingServer.multimesh_create()
		RenderingServer.multimesh_allocate_data(mm, 1, RenderingServer.MULTIMESH_TRANSFORM_3D, false, true)
		RenderingServer.multimesh_set_mesh(mm, maille(mo))
		RenderingServer.multimesh_instance_set_transform(mm, 0, Transform3D.IDENTITY)
		RenderingServer.multimesh_instance_set_custom_data(mm, 0, Color(pa[h + 9] / pa[h + 4], pa[h + 10] / pa[h + 4], roundf(pa[h + 6] / pa[h + 4] * 50.0) * 4096.0 + minf(4095.0, roundf(pa[h + 7] / pa[h + 5] * 100.0)), roundf(clampf(pa[h + 11], 0.0, 1.0) * 255.0) * 65536.0 + roundf(clampf(pa[h + 12], 0.0, 1.0) * 255.0) * 256.0 + roundf(clampf(pa[h + 13], 0.0, 1.0) * 255.0)))
		var ins := RenderingServer.instance_create2(mm, scen)
		_tenir(mo, 1)
		var b := Basis(Vector3.UP, pa[h + 3]) * Basis.from_scale(Vector3(pa[h + 4], 1, pa[h + 5]))
		RenderingServer.instance_set_transform(ins, Transform3D(b, Vector3(pa[h + 1], pa[h + 18], pa[h + 2])))
		RenderingServer.instance_geometry_set_material_override(ins, mat_maison.get_rid())
		RenderingServer.instance_geometry_set_cast_shadows_setting(ins, RenderingServer.SHADOW_CASTING_SETTING_OFF)
		X.append([mm, mo])
		L.append(ins)
	if detail.has(c): _oter_maisons(c)
	detail[c] = L
	detail_mm[c] = X
	_socles(c, z)
	detail_plein[c] = plein
	return true

var detail_mm := {}        # cle de carre -> [porteur, modele] de chaque maison dessinee de pres
## une maison sur une pente laissait voir le vide sous elle : chacune recoit son soubassement de pierre, jusque sous la terre
var socle_m := RID()
var detail_so := {}        # cle de carre -> [instance, porteur]
func _oter_socles(c: Vector2i) -> void:
	for i in detail_so.get(c, []): RenderingServer.free_rid(i)
	detail_so.erase(c)
func _socles(c: Vector2i, z: Vector2i) -> void:
	_oter_socles(c)
	var B := PackedFloat32Array(); var n := 0
	for q in z.y:
		var h := (z.x + q) * 20
		var ne := int(pa[h + 19]) / 2
		if ne > annee - 1900 or pa[h + 18] < -100.0 or pa[h + 6] < 1.5 and pa[h + 7] < 1.5 or est_rase(pa[h + 1], pa[h + 2]): continue
		const BAS := 6.0
		var b := Basis(Vector3.UP, pa[h + 3]) * Basis.from_scale(Vector3(pa[h + 6] + 0.16, BAS + 0.14, pa[h + 7] + 0.16))
		var o := Vector3(pa[h + 1], pa[h + 18] - BAS * 0.5 + 0.07, pa[h + 2])
		B.append_array(PackedFloat32Array([b.x.x, b.y.x, b.z.x, o.x, b.x.y, b.y.y, b.z.y, o.y, b.x.z, b.y.z, b.z.z, o.z]))
		n += 1
	if n == 0: return
	if not socle_m.is_valid():
		var V := PackedVector3Array(); var N := PackedVector3Array(); var K := PackedColorArray()
		for a in 4:
			var u := Vector3(cos(a * PI / 2.0), 0, sin(a * PI / 2.0)).round(); var w := Vector3(-u.z, 0, u.x)
			var A := u * 0.5 - w * 0.5; var D := u * 0.5 + w * 0.5; var up := Vector3(0, 0.5, 0)
			for p in [A - up, D + up, D - up, A - up, A + up, D + up]: V.append(p); N.append(u); K.append(Color8(188, 178, 160))
		for p in [Vector3(-0.5, 0.5, -0.5), Vector3(0.5, 0.5, -0.5), Vector3(0.5, 0.5, 0.5), Vector3(-0.5, 0.5, -0.5), Vector3(0.5, 0.5, 0.5), Vector3(-0.5, 0.5, 0.5)]: V.append(p); N.append(Vector3.UP); K.append(Color8(188, 178, 160))
		var a := []; a.resize(Mesh.ARRAY_MAX)
		a[Mesh.ARRAY_VERTEX] = V; a[Mesh.ARRAY_NORMAL] = N; a[Mesh.ARRAY_COLOR] = K
		socle_m = RenderingServer.mesh_create()
		RenderingServer.mesh_add_surface_from_arrays(socle_m, RenderingServer.PRIMITIVE_TRIANGLES, a)
	var mm := RenderingServer.multimesh_create()
	RenderingServer.multimesh_allocate_data(mm, n, RenderingServer.MULTIMESH_TRANSFORM_3D)
	RenderingServer.multimesh_set_mesh(mm, socle_m)
	RenderingServer.multimesh_set_buffer(mm, B)
	var ins := RenderingServer.instance_create2(mm, scen)
	RenderingServer.instance_geometry_set_material_override(ins, mat_decor.get_rid())
	RenderingServer.instance_geometry_set_cast_shadows_setting(ins, RenderingServer.SHADOW_CASTING_SETTING_OFF)
	detail_so[c] = [ins, mm]
func _oter_maisons(c: Vector2i) -> void:
	_oter_socles(c)
	for i in detail[c]: if (i as RID).is_valid(): RenderingServer.free_rid(i)
	# chacun rend exactement le modele qu'il tenait
	for q in detail_mm.get(c, []):
		RenderingServer.free_rid(q[0])
		_tenir(q[1], -1)
	detail_mm.erase(c)

## --- decor du jeu : cours, parcs, clotures, mobilier, arbres d'origine ---
func _lire_deco(k: int, n: int) -> void:
	var t: Array = deco[k][mini(n, 4)]
	var f := FileAccess.open(gros[t[7]], FileAccess.READ)
	f.seek(t[0])
	var b := f.get_buffer(t[1]).decompress(t[2], FileAccess.COMPRESSION_DEFLATE)
	f.close()
	var nv: int = t[3]
	var ni: int = t[4]
	var bo := AABB(Vector3(-60, t[5] - 1, -60), Vector3(376, t[6] - t[5] + 2, 376))
	var s = null
	var te := _pres_terrain(k)
	var pr := _tuile_prise(k)
	var tx := ((k / 1000) % 1000) * 256.0; var tz := (k % 1000) * 256.0
	if n >= 4:
		# autos et bus du decor faits de petits objets : pas avant 1955 (liste calculee par atelier/autos_objets.py)
		var ao = autos_obj.get(k) if avant55 else null
		if ao != null and ao[0] == b.size() / 20:
			var o := PackedByteArray()
			var der := 0
			for q in range(2, ao.size(), 2):
				o.append_array(b.slice(der * 20, ao[q] * 20))
				der = ao[q] + ao[q + 1]
			o.append_array(b.slice(der * 20))
			b = o
		if te.size() or pr:
			var o := PackedByteArray()
			for p in range(0, b.size(), 20): if not _hors(te, pr, b.decode_float(p + 4) + tx, b.decode_float(p + 12) + tz): o.append_array(b.slice(p, p + 20))
			b = o
		if degage.size():
			var o := PackedByteArray()
			var ox := ((k / 1000) % 1000) * 256.0; var oz := (k % 1000) * 256.0
			for p in range(0, b.size(), 20): if not degage.has(_case(b.decode_float(p + 4) + ox, b.decode_float(p + 12) + oz)): o.append_array(b.slice(p, p + 20))
			b = o
		if n == 4: _solides_de(k, n, b)
		s = _assembler(b, n == 5)
	elif n < 2:
		s = {"primitive": 3, "format": FMT, "vertex_data": b.slice(0, nv * 16), "attribute_data": b.slice(nv * 16, nv * 20), "vertex_count": nv, "index_data": b.slice(nv * 20, nv * 20 + (ni * 2 if nv <= 65536 else ni * 4)), "index_count": ni, "aabb": bo}
		# les vehicules figes de l'ancien jeu : retires de la chaussee (liste calculee par atelier/figes.py)
		var fi = figes.get(k * 2 + n)
		if fi != null and fi[0] == nv:      # le decor a-t-il change depuis le calcul ?
			var ib: PackedByteArray = s.index_data
			var g := 6 if nv <= 65536 else 12
			var o := PackedByteArray()
			var der := 0
			for q in range(1, fi.size(), 2):
				o.append_array(ib.slice(der * g, fi[q] * g))
				der = fi[q] + fi[q + 1]
			o.append_array(ib.slice(der * g, ni / 3 * g))
			if o.is_empty(): o = ib.slice(0, g)
			s.index_data = o
			s.index_count = o.size() / (g / 3)
			ni = s.index_count
		if te.size() or pr:
			var ib: PackedByteArray = s.index_data
			var o := PackedByteArray()
			var g := 2 if nv <= 65536 else 4
			for p in range(0, ni * g, 3 * g):
				var hors := true
				var i0 := ib.decode_u16(p) if g == 2 else ib.decode_u32(p)
				var i1 := ib.decode_u16(p + g) if g == 2 else ib.decode_u32(p + g)
				var i2 := ib.decode_u16(p + 2 * g) if g == 2 else ib.decode_u32(p + 2 * g)
				hors = not _hors(te, pr, (b.decode_float(i0 * 12) + b.decode_float(i1 * 12) + b.decode_float(i2 * 12)) / 3.0 + tx, (b.decode_float(i0 * 12 + 8) + b.decode_float(i1 * 12 + 8) + b.decode_float(i2 * 12 + 8)) / 3.0 + tz)
				if hors: o.append_array(ib.slice(p, p + 3 * g))
			if o.is_empty(): o = ib.slice(0, 3 * g)
			s.index_data = o
			s.index_count = o.size() / g
	else:
		# pieces repetees : [forme, nombre, places et teintes]
		s = [bo.grow(16)]
		var p := 0
		for g in nv:
			var c := b.decode_s32(p + 4)
			var fl := b.slice(p + 8, p + 8 + c * 64).to_float32_array()
			if degage.size():
				fl = _sans_arbres(fl, k)
				c = fl.size() / 16
			if te.size() or pr:
				var o := PackedFloat32Array()
				for i in range(0, fl.size(), 16): if not _hors(te, pr, fl[i + 3] + tx, fl[i + 11] + tz): o.append_array(fl.slice(i, i + 16))
				fl = o
				c = fl.size() / 16
			if GAREES.has(b.decode_s32(p)):
				# les rues sont lues au demarrage dans un autre fil
				var att := 0
				while att < 300 and (rues_fixes == null or not rues_fixes.pret): OS.delay_msec(20); att += 1
				fl = _garees(fl, k)
				c = fl.size() / 16
			if c: s.append([b.decode_s32(p), c, fl])
			c = b.decode_s32(p + 4)
			p += 8 + c * 64
		_solides_de(k, n, s)
	verrou.lock()
	deco_file.append([k, n, s])
	verrou.unlock()

## le decor d'origine montrait deja les usines et les fermes : rien d'autre ne reste sur leur terrain, sinon on voit double
var autos_obj := {}       # tuile -> [objets en tout, plages, premier, nombre, ...]
var avant55 := false
var figes := {}           # tuile et finesse -> [premier triangle, nombre, ...]
var terrains := []          # [x, z, cos, sin] de chaque industrie
## une case de 4 m deja prise par la ville refaite : l'ancien decor n'y revient pas
var cases_prises := PackedByteArray()
func _pris(x: float, z: float) -> bool:
	var i := int(z / 4.0) * 16384 + int(x / 4.0)
	return i >= 0 and i >> 3 < cases_prises.size() and (cases_prises[i >> 3] >> (i & 7)) & 1 == 1
## la tuile de 256 m touche-t-elle une ville refaite ?
func _tuile_prise(k: int) -> bool:
	if cases_prises.is_empty(): return false
	var o := (k % 1000) * 64 * 1280 + ((k / 1000) % 1000) * 8
	for j in 64:
		if cases_prises.decode_u64(o + j * 1280) != 0: return true
	return false
func liberer_terrains(L: Array) -> void:
	for d in L: terrains.append([float(d.x), float(d.z), cos(float(d.ry)), sin(float(d.ry))])
	for c in monu: monu[c] = monu[c].filter(func(m): return not _dedans(terrains, m.t.origin.x, m.t.origin.z, 8.0))
func _pres_terrain(k: int) -> Array:
	var x := ((k / 1000) % 1000) * 256.0 + 128.0; var z := (k % 1000) * 256.0 + 128.0
	return terrains.filter(func(t): return absf(t[0] - x) < 215.0 and absf(t[1] - z) < 215.0)
func _hors(T: Array, pr: bool, x: float, z: float) -> bool: return pr and _pris(x, z) or T.size() > 0 and _dedans(T, x, z)
func _dedans(T: Array, x: float, z: float, m := 1.5) -> bool:
	for t in T:
		var dx: float = x - t[0]; var dz: float = z - t[1]
		if absf(dx * t[2] - dz * t[3]) < 55.0 + m and absf(dx * t[3] + dz * t[2]) < 47.0 + m: return true
	return false

## les autos garees du decor : jamais dans la voie ou roule la circulation, toujours de leur epoque, et solides
var parkings := []         # rangees de voitures modernes : jamais avant 1955
var GAREES := {}           # forme -> rang ; reconnues a leur nom, car les numeros changent a chaque fabrication du decor
var arrivees: ImageTexture
func _trouver_garees() -> void:
	formes_t = JSON.parse_string(FileAccess.get_file_as_string("res://donnees/formes.json"))
	# par leur nom : a la taille seule, les terrasses de cafe, les kiosques et les etals de marche devenaient des autos
	var N: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://donnees/formes_noms.json"))
	for n in N:
		if String(n).begins_with("auto") and String(n).trim_prefix("auto").is_valid_int(): GAREES[int(N[n])] = GAREES.size()
		elif String(n).begins_with("parking"): parkings.append(int(N[n]))
var rues_fixes = null       # les rues d'origine, lisibles depuis les fils
var garage := []            # modeles de l'annee
func _garees(fl: PackedFloat32Array, k: int) -> PackedFloat32Array:
	if rues_fixes == null or not rues_fixes.pret: return PackedFloat32Array()
	var o := PackedFloat32Array()
	var ox := ((k / 1000) % 1000) * 256.0; var oz := (k % 1000) * 256.0
	for i in range(0, fl.size(), 16):
		if rues_fixes.garable(fl[i + 3] + ox, fl[i + 11] + oz): o.append_array(fl.slice(i, i + 16))
	return o
func _garee(i: int, d: int) -> RID:
	var li: Node = get_parent().li
	if garage.is_empty() or li == null: return _forme(i, d)
	return li._forme("a_" + garage[GAREES[i] % garage.size()], d)
## l'annee a change : les autos garees aussi
func garer(L: Array) -> void:
	if L == garage: return
	garage = L
	for q in deco_pret.keys(): if q % 8 == 2 and deco_pret[q] is Array: _oter_deco(q)

var formes_t := []
var formes_m := {}
func _forme(i: int, d: int) -> RID:
	var q := i * 2 + d
	if formes_m.has(q): return formes_m[q]
	if formes_t.is_empty(): formes_t = JSON.parse_string(FileAccess.get_file_as_string("res://donnees/formes.json"))
	var r := RID()
	if formes_t[i][d] is Array:
		r = RenderingServer.mesh_create()
		RenderingServer.mesh_add_surface(r, _tirer("formes.mp4", formes_t[i][d]))
	formes_m[q] = r
	return r

## les petits objets d'une tuile, poses un par un a partir de leurs formes : fait dans un fil a part
var objets_ix := PackedByteArray()
var objets_f := {}
var verrou_o := Mutex.new()
func _objet(i: int) -> Array:
	verrou_o.lock()
	var r = objets_f.get(i)
	verrou_o.unlock()
	if r != null: return r
	var p := i * 20
	if objets_ix.decode_u32(p + 8) == 0: return [[], []]
	var f := FileAccess.open(gros["objets.mp4"], FileAccess.READ)
	f.seek(objets_ix.decode_u32(p))
	var b := f.get_buffer(objets_ix.decode_u32(p + 4)).decompress(objets_ix.decode_u32(p + 8), FileAccess.COMPRESSION_DEFLATE)
	f.close()
	r = []
	var o := 0
	for d in 2:
		var n := objets_ix.decode_u32(p + 12 + d * 4)
		r.append([b.slice(o, o + n * 12).to_vector3_array(), b.slice(o + n * 12, o + n * 24).to_vector3_array(), b.slice(o + n * 24, o + n * 40).to_color_array()] if n else [])
		o += n * 40
	# lettres et dessins d'enseigne : poses a plat, ils entraient dans le panneau et une lettre sur dix disparaissait
	for q in r:
		if q.is_empty() or q[0].size() > 90: continue
		var bo := AABB(q[0][0], Vector3.ZERO)
		for x in q[0]: bo = bo.expand(x)
		if minf(bo.size.x, bo.size.z) > 0.02 or bo.size.length() > 1.5 or absf(q[1][0].y) > 0.5: continue
		var pt: PackedVector3Array = q[0]
		for i_ in pt.size(): pt[i_] += q[1][i_] * 0.035
		q[0] = pt
	verrou_o.lock()
	if objets_f.size() > 12000: objets_f.clear()
	objets_f[i] = r
	verrou_o.unlock()
	return r

func _assembler(b: PackedByteArray, pres_: bool) -> RID:
	var v := PackedVector3Array()
	var no := PackedVector3Array()
	var c := PackedColorArray()
	var der := -1
	var fo := []
	for p in range(0, b.size(), 20):
		var t := b.decode_s32(p)
		if t != der:
			der = t
			fo = _objet(t)[0 if pres_ else 1]
		if fo.is_empty(): continue
		var ba := Basis(Vector3.UP, -b.decode_float(p + 16))
		v.append_array(Transform3D(ba, Vector3(b.decode_float(p + 4), b.decode_float(p + 8), b.decode_float(p + 12))) * (fo[0] as PackedVector3Array))
		no.append_array(Transform3D(ba, Vector3.ZERO) * (fo[1] as PackedVector3Array))
		c.append_array(fo[2])
	if v.is_empty(): return RID()
	var a := []
	a.resize(Mesh.ARRAY_MAX)
	a[Mesh.ARRAY_VERTEX] = v
	a[Mesh.ARRAY_NORMAL] = no
	a[Mesh.ARRAY_COLOR] = c
	var me := RenderingServer.mesh_create()
	RenderingServer.mesh_add_surface_from_arrays(me, RenderingServer.PRIMITIVE_TRIANGLES, a)
	return me

func _instance_deco(k: int, base: RID) -> RID:
	var ins := RenderingServer.instance_create2(base, scen)
	RenderingServer.instance_set_transform(ins, Transform3D(Basis(), Vector3(((k / 1000) % 1000) * 256.0, 0, (k % 1000) * 256.0)))
	RenderingServer.instance_geometry_set_material_override(ins, mat_decor.get_rid())
	RenderingServer.instance_set_visible(ins, false)
	return ins

func _poser_deco(r: Array) -> void:
	var q: int = r[0] * 8 + r[1]
	if r[1] >= 4:
		deco_pret[q] = [_instance_deco(r[0], r[2]), r[2]] if (r[2] as RID).is_valid() else [RID(), RID()]
		return
	if r[1] < 2:
		var me := RenderingServer.mesh_create()
		RenderingServer.mesh_add_surface(me, r[2])
		deco_pret[q] = [_instance_deco(r[0], me), me]
		return
	var L := []
	lampe_de[q] = _epoque_lampe(r[0])
	for g in range(1, r[2].size()):
		var e: Array = r[2][g]
		e[0] = _lampe(int(e[0]), r[0])
		if e[0] in parkings and avant55: continue
		var mm := RenderingServer.multimesh_create()
		RenderingServer.multimesh_allocate_data(mm, e[1], RenderingServer.MULTIMESH_TRANSFORM_3D, false, true)
		var pr := _garee(e[0], 0) if GAREES.has(e[0]) else _forme(e[0], 0)
		var lo := _garee(e[0], 1) if GAREES.has(e[0]) else _forme(e[0], 1)
		RenderingServer.multimesh_set_mesh(mm, lo if lo.is_valid() else pr)
		RenderingServer.multimesh_set_buffer(mm, e[2])
		RenderingServer.multimesh_set_custom_aabb(mm, r[2][0])
		L.append([_instance_deco(r[0], mm), mm, pr, lo])
	deco_pret[q] = [L, -1]

## --- rien ne se traverse : arbres, bancs, puits, lampadaires, murets... chaque forme donne son empreinte a hauteur de pare-chocs ---
var emp := {}              # forme -> [[centre x, centre z, demi x, demi z], ...]
var verrou_e := Mutex.new()
var solides := {}          # tuile de decor * 8 + sorte -> { carre de 32 m : [[lieu, demi-tailles], ...] }
var barres := {}           # carre de 32 m -> [corps, formes...]
const MAILLE_E := 0.35
static func _empreinte(V: PackedVector3Array, ix: PackedInt32Array) -> Array:
	# ou la forme coupe deux plans, a 45 et 95 centimetres du sol
	var C := {}
	var n := ix.size() if ix.size() else V.size()
	for k in range(0, n - 2, 3):
		var a := V[ix[k]] if ix.size() else V[k]; var b := V[ix[k + 1]] if ix.size() else V[k + 1]; var c := V[ix[k + 2]] if ix.size() else V[k + 2]
		for y: float in [0.45, 0.95]:
			var P := []
			for e in [[a, b], [b, c], [c, a]]:
				if (e[0].y - y) * (e[1].y - y) < 0.0: P.append((e[0] as Vector3).lerp(e[1], (y - e[0].y) / (e[1].y - e[0].y)))
			if P.size() < 2: continue
			var m := maxi(1, ceili(P[0].distance_to(P[1]) / MAILLE_E))
			if m > 90: continue
			for i in m + 1:
				var p: Vector3 = P[0].lerp(P[1], float(i) / m)
				C[Vector2i(floori(p.x / MAILLE_E), floori(p.z / MAILLE_E))] = true
	# des cases aux rectangles : par lignes, puis on empile celles qui se ressemblent
	var L := {}
	for q: Vector2i in C:
		if not L.has(q.y): L[q.y] = []
		L[q.y].append(q.x)
	var o := []; var ouverts := {}
	var Y := L.keys(); Y.sort()
	for y: int in Y:
		var X: Array = L[y]; X.sort()
		var ici := {}
		var d: int = X[0]; var f: int = X[0]
		for i in range(1, X.size() + 1):
			if i < X.size() and X[i] <= f + 2: f = X[i]; continue
			var cl := Vector2i(d, f)
			if ouverts.has(cl) and ouverts[cl][3] == y - 1: ouverts[cl][3] = y; ici[cl] = ouverts[cl]
			else:
				var z := [d, f, y, y]
				o.append(z); ici[cl] = z
			if i < X.size(): d = X[i]; f = X[i]
		ouverts = ici
	# trop de morceaux : la boite d'ensemble suffit, sauf pour un portique que l'on traverse
	if o.size() > 28: o = o.slice(0, 28)
	return o.map(func(z): return [(z[0] + z[1] + 1) * 0.5 * MAILLE_E, (z[2] + z[3] + 1) * 0.5 * MAILLE_E, (z[1] - z[0] + 1) * 0.5 * MAILLE_E, (z[3] - z[2] + 1) * 0.5 * MAILLE_E])
func _emp(cle_: int, lire: Callable) -> Array:
	verrou_e.lock()
	var r = emp.get(cle_)
	verrou_e.unlock()
	if r != null: return r
	r = lire.call()
	verrou_e.lock()
	emp[cle_] = r
	verrou_e.unlock()
	return r
func _ranger_solide(D: Dictionary, t: Transform3D, E: Array) -> void:
	if E.is_empty(): return
	if rues_fixes != null and rues_fixes.pret and not rues_fixes.garable(t.origin.x, t.origin.z): return
	var ech := t.basis.get_scale()
	var b := t.basis.orthonormalized()
	var q := Vector2i(floori(t.origin.x / 32.0), floori(t.origin.z / 32.0))
	if not D.has(q): D[q] = []
	for e in E: D[q].append([Transform3D(b, t.origin + b * Vector3(e[0] * ech.x, 0.75, e[1] * ech.z)), Vector3(e[2] * ech.x, 0.75, e[3] * ech.z)])
## dans le fil qui lit le decor
func _solides_de(k: int, n: int, s) -> void:
	var D := {}
	var ox := ((k / 1000) % 1000) * 256.0; var oz := (k % 1000) * 256.0
	if n == 2:
		for g in range(1, s.size()):
			var i: int = s[g][0]
			if GAREES.has(i) or i in parkings: continue
			var E := _emp(i, func():
				var z = formes_t[i][1] if formes_t[i][1] is Array else formes_t[i][0]
				if not z is Array or z[9] < 0.6 or z[8] - z[5] > 40.0 or z[10] - z[7] > 40.0: return []
				var su := _tirer("formes.mp4", z)
				return _empreinte(_faces(su, su.vertex_count), PackedInt32Array()))
			var fl: PackedFloat32Array = s[g][2]
			for q in range(0, fl.size(), 16):
				_ranger_solide(D, Transform3D(Basis(Vector3(fl[q], fl[q + 4], fl[q + 8]), Vector3(fl[q + 1], fl[q + 5], fl[q + 9]), Vector3(fl[q + 2], fl[q + 6], fl[q + 10])), Vector3(fl[q + 3] + ox, fl[q + 7], fl[q + 11] + oz)), E)
	else:
		for p in range(0, s.size(), 20):
			var i: int = s.decode_s32(p)
			var E := _emp(1000000 + i, func():
				var fo: Array = _objet(i)[1]
				if fo.is_empty(): fo = _objet(i)[0]
				return _empreinte(fo[0], PackedInt32Array()) if fo.size() else [])
			_ranger_solide(D, Transform3D(Basis(Vector3.UP, -s.decode_float(p + 16)), Vector3(s.decode_float(p + 4) + ox, s.decode_float(p + 8), s.decode_float(p + 12) + oz)), E)
	_solides_prets.call_deferred(k * 8 + n, D)
func _solides_prets(q: int, D: Dictionary) -> void:
	solides[q] = D
	for c in D: _oter_barre(c)
func _oter_barre(c: Vector2i) -> void:
	for i in barres.get(c, []): PhysicsServer3D.free_rid(i)
	barres.erase(c)
## autour de l'auto, les objets deviennent durs ; plus loin, ils ne coutent rien
## on repose un vehicule : tout redevient mou, puis durcit autour de sa nouvelle place
func mollir() -> void:
	for c in barres.keys(): _oter_barre(c)
## boite : [place du vehicule, demi-largeur, demi-longueur]. Un objet deja dans sa caisse reste mou, sinon il le jetterait contre un mur
func durcir(p: Vector3, boite := []) -> void:
	var ce := Vector2i(floori(p.x / 32.0), floori(p.z / 32.0))
	for c in barres.keys(): if absi(c.x - ce.x) > 3 or absi(c.y - ce.y) > 3: _oter_barre(c)
	for r in 3:
		for i in range(-r, r + 1):
			for j in range(-r, r + 1):
				var c := ce + Vector2i(i, j)
				if barres.has(c): continue
				var k := cle(0, floori(c.x / 8.0), floori(c.y / 8.0))
				if not deco.has(k): continue
				var L := []
				for n in [2, 4]: L.append_array(solides.get(k * 8 + n, {}).get(c, []))
				if L.is_empty(): continue
				var b := PhysicsServer3D.body_create()
				PhysicsServer3D.body_set_mode(b, PhysicsServer3D.BODY_MODE_STATIC)
				var o := [b]
				for z in L:
					if boite.size():
						var u: Vector3 = (boite[0] as Transform3D).affine_inverse() * (z[0] as Transform3D).origin; var ra := maxf(z[1].x, z[1].z)
						if absf(u.x) < boite[1] + ra + 0.15 and absf(u.z) < boite[2] + ra + 0.15: continue
					var f := PhysicsServer3D.box_shape_create()
					PhysicsServer3D.shape_set_data(f, z[1])
					PhysicsServer3D.body_add_shape(b, f, z[0])
					o.append(f)
				PhysicsServer3D.body_set_param(b, PhysicsServer3D.BODY_PARAM_FRICTION, 0.4)
				PhysicsServer3D.body_set_space(b, espace)
				barres[c] = o
				hit.objets = hit.get("objets", 0) + L.size()
				return
## les lampadaires suivent leur epoque : lanterne a gaz, globe laiteux, mat d'acier. Chaque rue change a son tour, sur une dizaine d'annees
var noms_f := {}
var lampe_de := {}         # tuile de decor -> epoque de ses lampadaires
func _epoque_lampe(k: int) -> int:
	var d := posmod(k * 7919, 11) - 5
	return 0 if annee < 1932 + d else 1 if annee < 1966 + d else 2
func _lampe(i: int, k: int) -> int:
	if noms_f.is_empty(): noms_f = JSON.parse_string(FileAccess.get_file_as_string("res://donnees/formes_noms.json")) if FileAccess.file_exists("res://donnees/formes_noms.json") else {"rien": -1}
	var e := _epoque_lampe(k)
	# les piscines arrivent avec les annees 60 ; avant, le jardin a son bassin
	if e < 2 and (int(noms_f.get("piscine0", -1)) == i or int(noms_f.get("piscine1", -1)) == i): return int(noms_f.get("bassin", i))
	if e == 0: return i
	for n in ["lampe", "lampe2"]:
		if int(noms_f.get(n, -1)) == i: return int(noms_f.get(n + ["", "_50", "_80"][e], i))
	return i

func _oter_deco(q: int) -> void:
	if solides.has(q):
		for c in solides[q]: _oter_barre(c)
		solides.erase(q)
	lampe_de.erase(q)
	deco_la.erase(q)
	monte.erase(q)
	var a = deco_pret[q]
	if q % 8 == 2:
		for e in a[0]:
			RenderingServer.free_rid(e[0])
			RenderingServer.free_rid(e[1])
	elif a[0].is_valid():
		RenderingServer.free_rid(a[0])
		RenderingServer.free_rid(a[1])
	deco_pret.erase(q)

var monte := {}
func _hausser(q: int, t: float) -> void:
	var k: int = q / 8
	var o := Transform3D(Basis(), Vector3(((k / 1000) % 1000) * 256.0, -11.0 * pow(1.0 - t, 3.0), (k % 1000) * 256.0))
	var a: Array = deco_pret[q]
	if q % 8 == 2: for e in a[0]: RenderingServer.instance_set_transform(e[0], o)
	else: RenderingServer.instance_set_transform(a[0], o)
func monter(dt: float) -> void:
	for q in monte.keys():
		monte[q] = minf(1.0, monte[q] + dt * 1.8)
		_hausser(q, monte[q])
		if monte[q] >= 1.0: monte.erase(q)

func decor(cam: Vector3) -> void:
	var pp: Node = get_parent().partie
	var av55: bool = pp != null and pp.en_jeu and pp.an() < 1955
	if av55 != avant55:
		avant55 = av55
		for q in deco_pret.keys(): if q % 8 in [2, 4, 5] and deco_pret[q] is Array: _oter_deco(q)
	verrou.lock()
	var r = deco_file.pop_front() if deco_file.size() else null
	verrou.unlock()
	if r != null:
		deco_n -= 1
		_poser_deco(r)
	var proches := {}
	var ci := floori(cam.x / 256.0)
	var cj := floori(cam.z / 256.0)
	var ra := ceili(loin_deco / 256.0)
	for a in range(ci - ra, ci + ra + 1):
		for b in range(cj - ra, cj + ra + 1):
			var k := cle(0, a, b)
			if deco.has(k) and tuiles.has(k): proches[k] = true
	for q in deco_pret.keys():
		var k: int = q / 8
		if proches.has(k) or not deco_pret[q] is Array: continue
		if _dist(0, (k / 1000) % 1000, k % 1000, cam) > 900.0: _oter_deco(q)
		else: _voir_deco(q, false, false, 1000.0)
	for k in proches:
		var d := _dist(0, (k / 1000) % 1000, k % 1000, cam)
		var vu: bool = vis.has(k) and vis[k].vu
		for n in [0, 1, 2, 4, 5]:
			var q: int = k * 8 + n
			var veut: bool = deco[k][mini(n, 4)] != null and vu and (d < pres_deco if n == 0 or n == 5 else d < loin_deco)
			if deco_pret.has(q):
				# de loin la version legere ; de pres la version complete, l'autre ne fait plus que l'ombre
				if deco_pret[q] is Array: _voir_deco(q, veut, d < pres_deco and (n == 2 or deco_pret.get(k * 8 + (5 if n == 4 else 0)) is Array), d)
			elif veut and deco_n < 2:
				deco_n += 1
				deco_pret[q] = 0
				WorkerThreadPool.add_task(_lire_deco.bind(k, n), false, "decor")

func _voir_deco(q: int, veut: bool, pres_ok: bool, d: float) -> void:
	var a: Array = deco_pret[q]
	var n := q % 8
	if n != 2 and not a[0].is_valid(): return
	# rien n'apparait d'un coup : le decor lointain sort doucement du sol
	if veut and not deco_la.has(q):
		deco_la[q] = true
		if d > 60.0 and n in [1, 2, 4]: monte[q] = 0.0; _hausser(q, 0.0)
	elif not veut and deco_la.has(q):
		deco_la.erase(q)
		if monte.has(q): monte.erase(q); _hausser(q, 1.0)
	if n == 2:
		var et := (2 if pres_ok else 1 if d < ombre_deco else 0) if veut else -1
		if a[1] == et: return
		a[1] = et
		for e in a[0]:
			var m: RID = e[2] if pres_ok or not e[3].is_valid() and d < 90.0 else e[3]
			RenderingServer.instance_set_visible(e[0], veut and m.is_valid())
			if m.is_valid(): RenderingServer.multimesh_set_mesh(e[1], m)
			RenderingServer.instance_geometry_set_cast_shadows_setting(e[0], RenderingServer.SHADOW_CASTING_SETTING_ON if et > 0 else RenderingServer.SHADOW_CASTING_SETTING_OFF)
		return
	RenderingServer.instance_set_visible(a[0], veut)
	var om := RenderingServer.SHADOW_CASTING_SETTING_OFF
	if n == 1 or n == 4: om = RenderingServer.SHADOW_CASTING_SETTING_SHADOWS_ONLY if pres_ok else RenderingServer.SHADOW_CASTING_SETTING_ON if d < ombre_deco else RenderingServer.SHADOW_CASTING_SETTING_OFF
	RenderingServer.instance_geometry_set_cast_shadows_setting(a[0], om)

## y a-t-il de l'eau sous ce point ? (couleur du niveau le plus fin charge, sinon relief)
func eau(x: float, z: float) -> bool:
	var t = tuiles.get(cle(0, floori(x / 256.0), floori(z / 256.0)))
	return t != null and t[0] < -0.5

## le sol sous le joueur est-il solide ?
func porte(p: Vector3) -> bool:
	var k := cle(0, floori(p.x / 256.0), floori(p.z / 256.0))
	if not tuiles.has(k): k = cle(1, floori(p.x / 512.0), floori(p.z / 512.0))
	return not tuiles.has(k) or (vis.has(k) and vis[k].corps.is_valid())

## --- hitbox : sol, maisons, arbres, monuments, autour du joueur ---
var formes := {}
var hit := {"maisons": 0, "arbres": 0, "monuments": 0}
func collisions(p: Vector3, r: float) -> bool:
	if mod_file.size(): _modeles_prets()
	var tout := true
	var faits := {}
	for a in range(-1, 2):
		for b in range(-1, 2):
			var ti := floori(p.x / 256.0) + a
			var tj := floori(p.z / 256.0) + b
			var k := cle(0, ti, tj)
			var t := 256.0
			# hors des villes, le sol visible est celui du niveau 1 : la hitbox aussi
			if not tuiles.has(k):
				ti = floori(ti / 2.0); tj = floori(tj / 2.0)
				k = cle(1, ti, tj)
				t = 512.0
				if not tuiles.has(k): continue
			if faits.has(k): continue
			faits[k] = true
			var o := Vector2(clampf(p.x, ti * t, (ti + 1) * t) - p.x, clampf(p.z, tj * t, (tj + 1) * t) - p.z).length()
			if not vis.has(k):
				if o < 80.0 + r: tout = false
				continue
			if not vis[k].corps.is_valid():
				_corps(vis[k])
				return false
	for m in _monuments(p, 220.0):
		if m.c.is_valid(): continue
		# la forme se lit dans un fil a part ; la version legere suffit pour se cogner
		var l := int(infos.leger[m.m])
		if not demander(l):
			tout = false
			continue
		var s: Dictionary = modeles[l][1]
		m.c = PhysicsServer3D.body_create()
		PhysicsServer3D.body_set_mode(m.c, PhysicsServer3D.BODY_MODE_STATIC)
		m.f = PhysicsServer3D.concave_polygon_shape_create()
		PhysicsServer3D.shape_set_data(m.f, {"faces": _faces(s, s.vertex_count), "backface_collision": true})
		PhysicsServer3D.body_add_shape(m.c, m.f)
		PhysicsServer3D.body_set_state(m.c, PhysicsServer3D.BODY_STATE_TRANSFORM, m.t)
		PhysicsServer3D.body_set_space(m.c, espace)
		monu_corps.append(m)
		hit.monuments += 1
		return false
	for m in monu_corps:
		if Vector2(m.t.origin.x - p.x, m.t.origin.z - p.z).length() > 420.0 or not _existe(m):
			PhysicsServer3D.free_rid(m.c)
			PhysicsServer3D.free_rid(m.f)
			m.c = RID()
			monu_corps.erase(m)
			break
	return tout

func _faces(s: Dictionary, nv: int) -> PackedVector3Array:
	var v: PackedVector3Array = s.vertex_data.slice(0, nv * 12).to_vector3_array()
	var ib: PackedByteArray = s.index_data
	var n: int = s.index_count
	var f := PackedVector3Array()
	f.resize(n)
	if nv <= 65536:
		for k in n: f[k] = v[ib.decode_u16(k * 2)]
	else:
		for k in n: f[k] = v[ib.decode_u32(k * 4)]
	return f

## le sol dur s'ouvre comme le sol visible sous une autoroute : dans une tranchee, on roule sur la chaussee, pas sur l'herbe d'avant
func _trouer(f: PackedVector3Array, d: Dictionary) -> PackedVector3Array:
	var o: Vector3 = d.o.origin; var t := float(256 << int(d.l)); var S := []
	for c in coupes:
		if not String(c).begins_with("a") or not (coupes_b[c] as Rect2).intersects(Rect2(o.x, o.z, t, t)): continue
		var w: float = coupes_l[c]
		for q: Vector4 in coupes[c]:
			var a := Vector2(q.x - o.x, q.y - o.z); var b := Vector2(q.z - o.x, q.w - o.z)
			if maxf(a.x, b.x) < -w or maxf(a.y, b.y) < -w or minf(a.x, b.x) > t + w or minf(a.y, b.y) > t + w: continue
			S.append([a, b, w, Rect2(a, Vector2.ZERO).expand(b).grow(w)])
	if S.is_empty(): return f
	var r := PackedVector3Array()
	for i in range(0, f.size(), 3):
		var A := f[i]; var B := f[i + 1]; var C := f[i + 2]
		var bo := Rect2(A.x, A.z, 0, 0).expand(Vector2(B.x, B.z)).expand(Vector2(C.x, C.z)); var K := []
		for q in S: if (q[3] as Rect2).intersects(bo, true): K.append(q)
		if K.is_empty(): r.append(A); r.append(B); r.append(C)
		else: _decouper(A, B, C, K, r, 0)
	return r
func _decouper(A: Vector3, B: Vector3, C: Vector3, K: Array, r: PackedVector3Array, n: int) -> void:
	var m := Vector2(A.x + B.x + C.x, A.z + B.z + C.z) / 3.0
	var ray := maxf(Vector2(A.x, A.z).distance_to(m), maxf(Vector2(B.x, B.z).distance_to(m), Vector2(C.x, C.z).distance_to(m)))
	var pres := 1e9
	for q in K: pres = minf(pres, Geometry2D.get_closest_point_to_segment(m, q[0], q[1]).distance_to(m) - float(q[2]))
	if pres > ray: r.append(A); r.append(B); r.append(C); return
	if pres < -ray: return
	if ray < 2.2 or n > 6:
		if pres > -0.4: r.append(A); r.append(B); r.append(C)
		return
	# le plus long cote se coupe en deux
	var a := A.distance_squared_to(B); var b := B.distance_squared_to(C); var c := C.distance_squared_to(A)
	if a >= b and a >= c: var M := (A + B) * 0.5; _decouper(A, M, C, K, r, n + 1); _decouper(M, B, C, K, r, n + 1)
	elif b >= c: var M := (B + C) * 0.5; _decouper(A, B, M, K, r, n + 1); _decouper(A, M, C, K, r, n + 1)
	else: var M := (C + A) * 0.5; _decouper(A, B, M, K, r, n + 1); _decouper(M, B, C, K, r, n + 1)
## une autoroute vient d'ouvrir ou de fermer : le sol dur alentour se refait
func refaire_corps(p: PackedVector3Array) -> void:
	for k in vis:
		var d: Dictionary = vis[k]
		if not d.corps.is_valid(): continue
		var z := Rect2(d.o.origin.x, d.o.origin.z, 256 << int(d.l), 256 << int(d.l)).grow(20.0)
		for i in range(0, p.size(), 3):
			if z.has_point(Vector2(p[i].x, p[i].z)): _oter_corps(d); break
func _corps(d: Dictionary) -> void:
	var c := PhysicsServer3D.body_create()
	PhysicsServer3D.body_set_mode(c, PhysicsServer3D.BODY_MODE_STATIC)
	var fo := PhysicsServer3D.concave_polygon_shape_create()
	PhysicsServer3D.shape_set_data(fo, {"faces": _trouer(_faces(d.sol, d.sol.vertex_count), d), "backface_collision": true})
	PhysicsServer3D.body_add_shape(c, fo)
	d.fo = [fo]
	d.dates = []
	var o: Vector3 = d.o.origin
	var h: PackedFloat32Array = d.h
	for k in range(0, h.size(), 8):
		if est_rase(h[k], h[k + 2]): continue
		var b := PhysicsServer3D.box_shape_create()
		PhysicsServer3D.shape_set_data(b, Vector3(h[k + 4], h[k + 5], h[k + 6]) * 0.5)
		PhysicsServer3D.body_add_shape(c, b, Transform3D(Basis(Vector3.UP, h[k + 3]), Vector3(h[k], h[k + 1], h[k + 2]) - o))
		d.fo.append(b)
		if h[k + 7] > 0.5:
			d.dates.append([PhysicsServer3D.body_get_shape_count(c) - 1, int(h[k + 7])])
			if int(h[k + 7]) > annee - 1900: PhysicsServer3D.body_set_shape_disabled(c, PhysicsServer3D.body_get_shape_count(c) - 1, true)
		hit.maisons += 1
	var cy := PhysicsServer3D.cylinder_shape_create()
	PhysicsServer3D.shape_set_data(cy, {"radius": 0.4, "height": 5.0})
	d.fo.append(cy)
	# les arbres et les murets de quai du decor d'origine
	var kd := cle(d.l, int(o.x / 256.0), int(o.z / 256.0))
	var solides = deco[kd][3] if d.l == 0 and deco.has(kd) else null
	if solides != null:
		var f := FileAccess.open(gros[solides[7]], FileAccess.READ)
		f.seek(solides[0])
		var bo := f.get_buffer(solides[1]).decompress(solides[2], FileAccess.COMPRESSION_DEFLATE).to_float32_array()
		for k in range(0, bo.size(), 7):
			var b := PhysicsServer3D.box_shape_create()
			PhysicsServer3D.shape_set_data(b, Vector3(bo[k + 4], bo[k + 5], bo[k + 6]) * 0.5)
			PhysicsServer3D.body_add_shape(c, b, Transform3D(Basis(Vector3.UP, bo[k + 3]), Vector3(bo[k], bo[k + 1], bo[k + 2])))
			d.fo.append(b)
			hit.arbres += 1
	# les autos garees arretent aussi
	var ga = deco[kd][2] if d.l == 0 and deco.has(kd) else null
	if ga != null:
		var f := FileAccess.open(gros[ga[7]], FileAccess.READ)
		f.seek(ga[0])
		var b := f.get_buffer(ga[1]).decompress(ga[2], FileAccess.COMPRESSION_DEFLATE)
		var p := 0
		for g in ga[3]:
			var n := b.decode_s32(p + 4)
			if GAREES.has(b.decode_s32(p)):
				var fl := _garees(b.slice(p + 8, p + 8 + n * 64).to_float32_array(), kd)
				for k in range(0, fl.size(), 16):
					var bx := PhysicsServer3D.box_shape_create()
					PhysicsServer3D.shape_set_data(bx, Vector3(1.95, 0.7, 0.88))
					PhysicsServer3D.body_add_shape(c, bx, Transform3D(Basis(Vector3(fl[k], fl[k + 4], fl[k + 8]).normalized(), Vector3(fl[k + 1], fl[k + 5], fl[k + 9]).normalized(), Vector3(fl[k + 2], fl[k + 6], fl[k + 10]).normalized()), Vector3(fl[k + 3], fl[k + 7] + 0.75, fl[k + 11])))
					d.fo.append(bx)
					hit.autos = hit.get("autos", 0) + 1
			p += 8 + n * 64
	for e in (4 if solides == null else 0):
		var a: PackedFloat32Array = d.ar[e]
		for k in range(0, a.size(), 16):
			PhysicsServer3D.body_add_shape(c, cy, Transform3D(Basis(), Vector3(a[k + 3], a[k + 7] + 2.0, a[k + 11])))
			hit.arbres += 1
	PhysicsServer3D.body_set_state(c, PhysicsServer3D.BODY_STATE_TRANSFORM, d.o)
	PhysicsServer3D.body_set_param(c, PhysicsServer3D.BODY_PARAM_FRICTION, 0.6)
	PhysicsServer3D.body_set_space(c, espace)
	d.corps = c

func _oter_corps(d: Dictionary) -> void:
	PhysicsServer3D.free_rid(d.corps)
	for f in d.fo: PhysicsServer3D.free_rid(f)
	d.corps = RID()

func auto_mesh(i: int) -> MeshInstance3D:
	maille(i)
	var s: Dictionary = modeles[i][1]
	var a := []
	a.resize(Mesh.ARRAY_MAX)
	var m := MeshInstance3D.new()
	var am := ArrayMesh.new()
	var nv: int = s.vertex_count
	a[Mesh.ARRAY_VERTEX] = s.vertex_data.slice(0, nv * 12).to_vector3_array()
	var no := PackedVector3Array(); no.resize(nv)
	var co := PackedColorArray(); co.resize(nv)
	for k in nv:
		var x: float = s.vertex_data.decode_u16(nv * 12 + k * 4) / 32767.5 - 1.0
		var y: float = s.vertex_data.decode_u16(nv * 12 + k * 4 + 2) / 32767.5 - 1.0
		var z := 1.0 - absf(x) - absf(y)
		if z < 0.0:
			var q := x
			x = (1.0 - absf(y)) * (1.0 if x >= 0 else -1.0)
			y = (1.0 - absf(q)) * (1.0 if y >= 0 else -1.0)
		no[k] = Vector3(x, y, z).normalized()
		var e := k * 4
		co[k] = Color8(s.attribute_data[e], s.attribute_data[e + 1], s.attribute_data[e + 2], s.attribute_data[e + 3])
	a[Mesh.ARRAY_NORMAL] = no
	a[Mesh.ARRAY_COLOR] = co
	var ix := PackedInt32Array(); ix.resize(s.index_count)
	for k in ix.size(): ix[k] = s.index_data.decode_u16(k * 2)
	a[Mesh.ARRAY_INDEX] = ix
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a)
	am.surface_set_material(0, mat_modele)
	m.mesh = am
	return m
