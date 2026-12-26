extends Node3D
## La France, chargee par morceaux en arriere-plan. Rien n'est calcule pendant l'affichage : tout est pret dans le fichier.
const PORTEE := 1.45
var tuiles := {}          # cle -> Dictionary
var etat := {}            # cle -> 0 demande, 1 pret
var file_pretes := []
var verrou := Mutex.new()
var fil_n := 0
var mat_sol: ShaderMaterial
var mat_bati: ShaderMaterial
var mat_arbre: ShaderMaterial
var mat_modele: ShaderMaterial
var scen: RID
var espace: RID
var vis := {}
var arbres_pres := []
var arbres_loin := []
var detail := {}          # cle de carre -> [instances]
var pres := {}            # carre de 64 m -> liste de maisons detaillees
var monu := []
var modeles := {}
var deco := {}            # tuile -> [tres pres, plus loin] : [debut, taille, taille reelle, points, indices, bas, haut]
var deco_vu := {}
var deco_pret := {}
var deco_file := []
var deco_n := 0
var loin_deco := 520.0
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
	for n in ["france.mp4", "loin.mp4", "deco.mp4", "modeles.mp4"]:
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
	RenderingServer.global_shader_parameter_add("papier", RenderingServer.GLOBAL_VAR_TYPE_FLOAT, 0.0)
	infos = JSON.parse_string(FileAccess.get_file_as_string("res://donnees/modeles.json"))
	tab = infos.tab
	mat_sol = _mat("res://sol.gdshader")
	mat_bati = _mat("res://bati.gdshader")
	mat_arbre = _mat("res://arbre.gdshader")
	mat_modele = _mat("res://modele.gdshader")
	for e in 4:
		arbres_pres.append(_arbre(e, true))
		arbres_loin.append(_arbre(e, false))
	var p := FileAccess.get_file_as_bytes("res://donnees/pres.bin").to_float32_array()
	for k in range(0, p.size(), 20):
		var c := Vector2i(floori(p[k + 1] / 64.0), floori(p[k + 2] / 64.0))
		if not pres.has(c): pres[c] = []
		pres[c].append(p.slice(k, k + 20))
	var dx := FileAccess.get_file_as_bytes("res://donnees/deco.idx")
	for k in range(0, dx.size(), 40):
		var kt := cle(0, dx.decode_s32(k), dx.decode_s32(k + 4))
		if not deco.has(kt): deco[kt] = [null, null]
		deco[kt][dx.decode_s32(k + 8)] = [dx.decode_s32(k + 12), dx.decode_s32(k + 16), dx.decode_s32(k + 20), dx.decode_s32(k + 24), dx.decode_s32(k + 28), dx.decode_float(k + 32), dx.decode_float(k + 36)]
	var m := FileAccess.get_file_as_bytes("res://donnees/monuments.bin").to_float32_array()
	for k in range(0, m.size(), 17):
		var t := Transform3D(Vector3(m[k + 1], m[k + 2], m[k + 3]), Vector3(m[k + 5], m[k + 6], m[k + 7]), Vector3(m[k + 9], m[k + 10], m[k + 11]), Vector3(m[k + 13], m[k + 14], m[k + 15]))
		monu.append({"plein": false, "m": int(m[k]), "t": t, "i": RID(), "c": RID()})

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
	m.surface_set_material(0, mat_arbre)
	return m

## --- lecture d'une tuile : dans un fil a part ---
func _lire(k: int) -> void:
	var t: Array = tuiles[k]
	var f := FileAccess.open(gros["loin.mp4" if k >= 3000000 else "france.mp4"], FileAccess.READ)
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
			r.arbres.append(b.slice(p, p + n * 64).to_float32_array() if n else PackedFloat32Array())
			p += n * 64
		r.h = b.slice(p, p + nh * 32).to_float32_array() if nh else PackedFloat32Array()
		p += nh * 32
		r.im = Image.create_from_data(128, 128, false, Image.FORMAT_RGB8, b.slice(p, p + 49152))
		r.im.generate_mipmaps()
		r.tri = ni / 3
	verrou.lock()
	file_pretes.append(r)
	verrou.unlock()

func _poser(r: Dictionary) -> void:
	var k: int = r.k
	var l := k / 1000000
	var i := (k / 1000) % 1000
	var j := k % 1000
	var tt := float(256 << l)
	var o := Transform3D(Basis(), Vector3(i * tt, 0, j * tt))
	var d := {"l": l, "o": o, "inst": [], "mail": [], "grp": {}, "h": r.h, "tri": r.tri, "vu": true, "mm": [], "corps": RID(), "sol": r.sol if l == 0 else null, "ar": r.arbres if l == 0 else null}
	var ms: ShaderMaterial = mat_sol.duplicate()
	ms.set_shader_parameter("couleurs", ImageTexture.create_from_image(r.im))
	ms.set_shader_parameter("coin", Vector3(i * tt, j * tt, tt))
	d.ms = ms
	_inst(d, r.sol, ms, o, false)
	for s in r.s:
		var ins := _inst(d, s[1], mat_bati, o, l == 0)
		d.grp[s[0]] = ins
		d.tri += s[1].index_count / 3
	for e in 4:
		var a: PackedFloat32Array = r.arbres[e]
		if a.is_empty() or (l == 0 and deco.has(k)): continue
		var mm := RenderingServer.multimesh_create()
		RenderingServer.multimesh_allocate_data(mm, a.size() / 16, RenderingServer.MULTIMESH_TRANSFORM_3D, true)
		RenderingServer.multimesh_set_mesh(mm, (arbres_pres if l == 0 else arbres_loin)[e].get_rid())
		RenderingServer.multimesh_set_buffer(mm, a)
		RenderingServer.multimesh_set_custom_aabb(mm, r.sol.aabb.grow(8))
		var ins := RenderingServer.instance_create2(mm, scen)
		RenderingServer.instance_set_transform(ins, o)
		if l > 0: RenderingServer.instance_geometry_set_cast_shadows_setting(ins, RenderingServer.SHADOW_CASTING_SETTING_OFF)
		d.inst.append(ins)
		d.mm.append(mm)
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

func suivre(cam: Vector3) -> void:
	voulu.clear(); montre.clear(); manque.clear()
	for i in 4:
		for j in 3:
			_choisir(5, i, j, cam)
	var pret := _prendre()
	for k in vis: _montrer(k, montre.has(k))
	manque.sort_custom(func(a, b): return a[0] < b[0])
	for q in manque:
		if fil_n >= 3: break
		if etat.has(q[1]): continue
		etat[q[1]] = 0
		fil_n += 1
		WorkerThreadPool.add_task(_lire.bind(q[1]), false, "carte")
	if pret == 0 and vis.size() > 150:
		var pire := -1; var pd := 0.0
		for k in vis:
			if voulu.has(k) or k >= 4000000: continue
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
	if l > 0 and tuiles.has(cle(l - 1, i * 2, j * 2)) and tuiles.has(cle(l - 1, i * 2 + 1, j * 2 + 1)) and tuiles.has(cle(l - 1, i * 2, j * 2 + 1)) and tuiles.has(cle(l - 1, i * 2 + 1, j * 2)) and d < PORTEE * float(128 << l):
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
	if modeles.has(i): return true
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

func maille(i: int) -> RID:
	if modeles.has(i): return modeles[i][0]
	var s := _surface(i)
	var me := RenderingServer.mesh_create()
	RenderingServer.mesh_add_surface(me, s)
	modeles[i] = [me, s]
	return me

func _surface(i: int) -> Dictionary:
	var t: Array = tab[i]
	var f := FileAccess.open(gros["modeles.mp4"], FileAccess.READ)
	f.seek(int(t[0]))
	var b := f.get_buffer(int(t[1])).decompress(int(t[2]), FileAccess.COMPRESSION_DEFLATE)
	var nv := int(t[3]); var ni := int(t[4])
	var a := Vector3(t[5], t[6], t[7])
	return {"primitive": 3, "format": FMT, "vertex_data": b.slice(0, nv * 16), "attribute_data": b.slice(nv * 16, nv * 20), "vertex_count": nv, "index_data": b.slice(nv * 20), "index_count": ni, "aabb": AABB(a, Vector3(t[8], t[9], t[10]) - a)}

var det_n := 0
var detail_plein := {}
var det_reste := 0
func details(cam: Vector3, rayon: float) -> void:
	_modeles_prets()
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
			var pl: bool = db < (64.0 if detail_plein.get(c, false) else 54.0)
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
		for i in detail[c]: RenderingServer.free_rid(i)
		detail.erase(c)
		detail_plein.erase(c)
		_groupe(c, true)
	for c in garde: _groupe(c, false)
	for m in monu:
		var o: Vector3 = m.t.origin
		var v := Vector2(o.x - cam.x, o.z - cam.z).length() < maxf(700.0, cam.y * 1.2) and cam.y < 1500
		if v and not m.i.is_valid() and demander(int(infos.leger[m.m])):
			m.plein = false
			m.i = RenderingServer.instance_create2(maille(int(infos.leger[m.m])), scen)
			RenderingServer.instance_set_transform(m.i, m.t)
			RenderingServer.instance_geometry_set_material_override(m.i, mat_modele.get_rid())
		elif v and m.i.is_valid() and m.plein != ((o - cam).length() < (125.0 if m.plein else 105.0)):
			if not demander(m.m if not m.plein else int(infos.leger[m.m])): continue
			m.plein = not m.plein
			RenderingServer.instance_set_base(m.i, maille(m.m if m.plein else int(infos.leger[m.m])))
			RenderingServer.instance_geometry_set_material_override(m.i, mat_modele.get_rid())
		elif not v and m.i.is_valid():
			RenderingServer.free_rid(m.i)
			m.i = RID()
	det_n = 1 if fait or det_reste > 0 else 0

func _groupe(c: Vector2i, v: bool) -> void:
	var kt := cle(0, floori(c.x / 4.0), floori(c.y / 4.0))
	if not vis.has(kt): return
	var d: Dictionary = vis[kt]
	var g := posmod(c.y, 4) * 4 + posmod(c.x, 4)
	if d.grp.has(g) and d.vu: RenderingServer.instance_geometry_set_cast_shadows_setting(d.grp[g], RenderingServer.SHADOW_CASTING_SETTING_ON if v else RenderingServer.SHADOW_CASTING_SETTING_SHADOWS_ONLY)

func _faire(c: Vector2i, plein: bool) -> bool:
	# un modele nouveau par image au plus : pas d'a-coup
	var tous := true
	for h in pres[c]:
		if not demander(int(h[0]) if plein else int(infos.leger[int(h[0])])): tous = false
	if not tous: return false
	var L := []
	for h in pres[c]:
		var t: Array = tab[int(h[0])]
		var ins := RenderingServer.instance_create2(maille(int(h[0]) if plein else int(infos.leger[int(h[0])])), scen)
		var b := Basis(Vector3.UP, h[3]) * Basis.from_scale(Vector3(h[4], 1, h[5]))
		RenderingServer.instance_set_transform(ins, Transform3D(b, Vector3(h[1], h[18], h[2])))
		RenderingServer.instance_geometry_set_material_override(ins, mat_modele.get_rid())
		RenderingServer.instance_geometry_set_cast_shadows_setting(ins, RenderingServer.SHADOW_CASTING_SETTING_OFF)
		RenderingServer.instance_geometry_set_shader_parameter(ins, "teinte", Vector4(h[11], h[12], h[13], 1))
		RenderingServer.instance_geometry_set_shader_parameter(ins, "fuseau", Vector4(h[9] / h[4], h[10] / h[4], h[6] / h[4] * 0.5, h[7] / h[5]))
		L.append(ins)
	if detail.has(c):
		for i in detail[c]: RenderingServer.free_rid(i)
	detail[c] = L
	detail_plein[c] = plein
	return true

## --- decor du jeu : cours, parcs, clotures, mobilier, arbres d'origine ---
func _lire_deco(k: int, n: int) -> void:
	var t: Array = deco[k][n]
	var f := FileAccess.open(gros["deco.mp4"], FileAccess.READ)
	f.seek(t[0])
	var b := f.get_buffer(t[1]).decompress(t[2], FileAccess.COMPRESSION_DEFLATE)
	f.close()
	var nv: int = t[3]
	var ni: int = t[4]
	var s := {"primitive": 3, "format": FMT, "vertex_data": b.slice(0, nv * 16), "attribute_data": b.slice(nv * 16, nv * 20), "vertex_count": nv, "index_data": b.slice(nv * 20, nv * 20 + (ni * 2 if nv <= 65536 else ni * 4)), "index_count": ni, "aabb": AABB(Vector3(-60, t[5] - 1, -60), Vector3(376, t[6] - t[5] + 2, 376))}
	verrou.lock()
	deco_file.append([k, n, s])
	verrou.unlock()

func decor(cam: Vector3) -> void:
	verrou.lock()
	var r = deco_file.pop_front() if deco_file.size() else null
	verrou.unlock()
	if r != null:
		deco_n -= 1
		var me := RenderingServer.mesh_create()
		RenderingServer.mesh_add_surface(me, r[2])
		var ins := RenderingServer.instance_create2(me, scen)
		RenderingServer.instance_set_transform(ins, Transform3D(Basis(), Vector3(((r[0] / 1000) % 1000) * 256.0, 0, (r[0] % 1000) * 256.0)))
		RenderingServer.instance_geometry_set_material_override(ins, mat_modele.get_rid())
		RenderingServer.instance_geometry_set_cast_shadows_setting(ins, RenderingServer.SHADOW_CASTING_SETTING_ON if r[1] == 1 else RenderingServer.SHADOW_CASTING_SETTING_OFF)
		RenderingServer.instance_set_visible(ins, false)
		deco_pret[r[0] * 2 + r[1]] = [ins, me]
	for k in deco:
		var i: int = (k / 1000) % 1000
		var j: int = k % 1000
		var d := _dist(0, i, j, cam)
		var vu: bool = vis.has(k) and vis[k].vu
		for n in 2:
			var q: int = k * 2 + n
			var veut: bool = deco[k][n] != null and vu and (d < 45.0 if n == 0 else d < loin_deco)
			if deco_pret.has(q):
				if deco_pret[q] is Array:
					# de loin la version legere ; de pres la version complete, l'autre ne fait plus que l'ombre
					var pres_ok: bool = d < 45.0 and deco_pret.get(k * 2) is Array
					RenderingServer.instance_set_visible(deco_pret[q][0], veut)
					if n == 1: RenderingServer.instance_geometry_set_cast_shadows_setting(deco_pret[q][0], RenderingServer.SHADOW_CASTING_SETTING_SHADOWS_ONLY if pres_ok else RenderingServer.SHADOW_CASTING_SETTING_ON if d < 150.0 else RenderingServer.SHADOW_CASTING_SETTING_OFF)
					if d > 900.0:
						RenderingServer.free_rid(deco_pret[q][0])
						RenderingServer.free_rid(deco_pret[q][1])
						deco_pret.erase(q)
			elif veut and deco_n < 2:
				deco_n += 1
				deco_pret[q] = 0
				WorkerThreadPool.add_task(_lire_deco.bind(k, n), false, "decor")

## --- hitbox : sol, maisons, arbres, monuments, autour du joueur ---
var formes := {}
var hit := {"maisons": 0, "arbres": 0, "monuments": 0}
func collisions(p: Vector3, r: float) -> bool:
	var tout := true
	for a in range(-1, 2):
		for b in range(-1, 2):
			var k := cle(0, floori(p.x / 256.0) + a, floori(p.z / 256.0) + b)
			if not tuiles.has(k): continue
			var o := Vector2(clampf(p.x, (floori(p.x / 256.0) + a) * 256.0, (floori(p.x / 256.0) + a + 1) * 256.0) - p.x, clampf(p.z, (floori(p.z / 256.0) + b) * 256.0, (floori(p.z / 256.0) + b + 1) * 256.0) - p.z).length()
			if not vis.has(k):
				if o < 80.0 + r: tout = false
				continue
			if not vis[k].corps.is_valid():
				_corps(vis[k])
				return false
	for m in monu:
		var o: Vector3 = m.t.origin
		if not m.c.is_valid() and Vector2(o.x - p.x, o.z - p.z).length() < 220:
			maille(m.m)
			var s: Dictionary = modeles[m.m][1]
			var fa := _faces(s, s.vertex_count)
			m.c = PhysicsServer3D.body_create()
			PhysicsServer3D.body_set_mode(m.c, PhysicsServer3D.BODY_MODE_STATIC)
			var fo := PhysicsServer3D.concave_polygon_shape_create()
			PhysicsServer3D.shape_set_data(fo, {"faces": fa, "backface_collision": true})
			PhysicsServer3D.body_add_shape(m.c, fo)
			PhysicsServer3D.body_set_state(m.c, PhysicsServer3D.BODY_STATE_TRANSFORM, m.t)
			PhysicsServer3D.body_set_space(m.c, espace)
			hit.monuments += 1
			return false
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

func _corps(d: Dictionary) -> void:
	var c := PhysicsServer3D.body_create()
	PhysicsServer3D.body_set_mode(c, PhysicsServer3D.BODY_MODE_STATIC)
	var fo := PhysicsServer3D.concave_polygon_shape_create()
	PhysicsServer3D.shape_set_data(fo, {"faces": _faces(d.sol, d.sol.vertex_count), "backface_collision": true})
	PhysicsServer3D.body_add_shape(c, fo)
	d.fo = [fo]
	var o: Vector3 = d.o.origin
	var h: PackedFloat32Array = d.h
	for k in range(0, h.size(), 8):
		var b := PhysicsServer3D.box_shape_create()
		PhysicsServer3D.shape_set_data(b, Vector3(h[k + 4], h[k + 5], h[k + 6]) * 0.5)
		PhysicsServer3D.body_add_shape(c, b, Transform3D(Basis(Vector3.UP, h[k + 3]), Vector3(h[k], h[k + 1], h[k + 2]) - o))
		d.fo.append(b)
		hit.maisons += 1
	var cy := PhysicsServer3D.cylinder_shape_create()
	PhysicsServer3D.shape_set_data(cy, {"radius": 0.4, "height": 5.0})
	d.fo.append(cy)
	for e in 4:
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
