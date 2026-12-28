extends Node3D
## Les dix arrets de bus, dessines avec des bords ronds, et leurs cinq tailles.
## Repere : x le long de la rue, +z vers la chaussee, origine sur le trottoir.
const H := preload("res://habitacle.gd")
const NOMS := ["Poteau", "Abri", "Grand abri", "Station", "Pôle d’échanges"]
## voyageurs qui attendent au plus ; au-dela, ils renoncent
const PLACES := [80.0, 200.0, 400.0, 800.0, 2000.0]
const PRIX := [200.0, 1500.0, 6000.0, 20000.0, 80000.0]
const NIVEAU := [1, 3, 3, 15, 19]
const MONTEE := [1.0, 0.85, 0.7, 0.5, 0.5]        # temps passe a quai
var jeu: Node3D
var li: Node3D
var mms := {}

static func modele(niv: int, an: int, rang: int, id: int) -> String:
	match niv:
		0: return "potelet" if an < 1930 else "disque"
		1:
			if an >= 1964: return "vitre"
			if rang >= 3 and an < 1950: return "village"
			if an >= 1950: return "tole"
			return "beton" if an >= 1935 else "village"
		2: return "kiosque" if an < 1980 else "double"
		3: return "quai"
	return "routiere"
static func nom_modele(m: String) -> String: return {"potelet": "Potelet en fonte", "disque": "Poteau à disque", "vitre": "Abri vitré à affiche", "village": "Abri de village", "tole": "Abri en tôle", "beton": "Abri en béton", "kiosque": "Kiosque à omnibus", "double": "Abri double", "quai": "Station à quai haut", "routiere": "Gare routière"}[m]

static func _banc(f: H.Forme, x: float, l: float, z: float, c: Color) -> void:
	f.boite(Vector3(x, 0.46, z), Vector3(l, 0.06, 0.36), 0.025, c)
	f.boite(Vector3(x, 0.72, z - 0.19), Vector3(l, 0.22, 0.05), 0.02, c)
	for s: float in [-1.0, 1.0]: f.boite(Vector3(x + s * (l * 0.5 - 0.14), 0.22, z), Vector3(0.07, 0.44, 0.30), 0.02, H._c("3b4a50"))
## un petit panneau rond d'arret
static func _signe(f: H.Forme, x: float, y: float, z: float, r := 0.24) -> void:
	for s: float in [1.0, -1.0]:
		f.disque(Vector3(x, y, z + 0.022 * s), r, H._c("fbf7ec"), Basis(Vector3.UP, 0.0 if s < 0 else PI))
		f.disque(Vector3(x, y, z + 0.027 * s), r * 0.84, H._c("2f5d8c"), Basis(Vector3.UP, 0.0 if s < 0 else PI))
		# un petit bus blanc : rien a voir avec un sens interdit
		f.boite(Vector3(x, y + r * 0.06, z + 0.030 * s), Vector3(r * 1.02, r * 0.56, 0.008), 0.0035, H._c("fbf7ec"))
		f.boite(Vector3(x, y + r * 0.14, z + 0.034 * s), Vector3(r * 0.82, r * 0.20, 0.008), 0.003, H._c("2f5d8c"))
		for q: float in [-0.3, 0.3]: f.disque(Vector3(x + q * r, y - r * 0.28, z + 0.036 * s), r * 0.12, H._c("fbf7ec"), Basis(Vector3.UP, 0.0 if s < 0 else PI))
	f.boite(Vector3(x, y, z), Vector3(r * 1.3, r * 1.3, 0.036), 0.016, H._c("fbf7ec"))

static func forme(k: String) -> ArrayMesh:
	var f := H.Forme.new()
	var V := H._c("2f5a4a"); var FE := H._c("3b4a50"); var CR := H._c("f2ead4"); var BO := H._c("8f5c36"); var ZN := H._c("98a4ad"); var VI := H._c("bfe3ee"); var PI_ := H._c("d9c9a6"); var TU := H._c("b9603c"); var OR := H._c("e2b04a")
	match k:
		"potelet":
			f.tube(Vector3(0, 0, 0), Vector3(0, 0.34, 0), 0.15, 0.10, V)
			f.tube(Vector3(0, 0.34, 0), Vector3(0, 2.5, 0), 0.055, 0.045, V)
			for y: float in [0.36, 1.1, 2.46]: f.boite(Vector3(0, y, 0), Vector3(0.17, 0.07, 0.17), 0.03, V)
			_signe(f, 0, 2.14, 0, 0.27)
			f.boite(Vector3(0, 2.58, 0), Vector3(0.13, 0.13, 0.13), 0.06, OR)
			f.boite(Vector3(0, 1.45, 0.06), Vector3(0.34, 0.44, 0.04), 0.018, CR)
		"disque":
			f.tube(Vector3(0, 0, 0), Vector3(0, 2.75, 0), 0.045, 0.040, FE)
			f.boite(Vector3(0, 0.05, 0), Vector3(0.36, 0.10, 0.36), 0.04, PI_)
			_signe(f, 0, 2.45, 0, 0.32)
			f.boite(Vector3(0, 1.95, 0), Vector3(0.50, 0.26, 0.05), 0.02, H._c("2f5d8c"))
			f.boite(Vector3(0, 1.42, 0.05), Vector3(0.38, 0.54, 0.05), 0.02, CR)
		"village":
			f.boite(Vector3(0, 1.05, -0.62), Vector3(3.0, 2.1, 0.20), 0.06, PI_)
			for s: float in [-1.0, 1.0]:
				f.boite(Vector3(s * 1.42, 1.05, -0.06), Vector3(0.20, 2.1, 1.25), 0.06, PI_)
				f.boite(Vector3(s * 1.42, 0.30, -0.06), Vector3(0.26, 0.60, 1.31), 0.08, H._c("b9a988"))
			f.boite(Vector3(0, 2.10, 0.55), Vector3(3.1, 0.18, 0.16), 0.05, BO)
			for s: float in [-1.0, 1.0]: f.boite(Vector3(0, 2.44, -0.05 + s * 0.42), Vector3(3.4, 0.12, 1.02), 0.05, TU, Basis(Vector3.RIGHT, s * 0.52))
			f.boite(Vector3(0, 2.70, -0.05), Vector3(3.44, 0.14, 0.20), 0.06, TU.darkened(0.12))
			_banc(f, 0, 2.2, -0.34, BO)
			_signe(f, 1.42, 1.80, 0.62, 0.20)
		"beton":
			f.boite(Vector3(0, 1.10, -0.60), Vector3(3.0, 2.2, 0.16), 0.07, CR)
			for s: float in [-1.0, 1.0]: f.boite(Vector3(s * 1.45, 1.10, -0.16), Vector3(0.18, 2.2, 1.0), 0.08, CR)
			f.boite(Vector3(0, 2.32, 0.02), Vector3(3.7, 0.24, 1.70), 0.11, CR)
			f.boite(Vector3(0, 2.33, 0.05), Vector3(3.74, 0.08, 1.70), 0.03, H._c("c4431f"))
			f.boite(Vector3(0, 2.52, -0.10), Vector3(1.7, 0.20, 0.9), 0.09, CR)
			_banc(f, 0, 2.2, -0.34, BO)
			_signe(f, 1.45, 2.92, 0.30, 0.26)
			f.tube(Vector3(1.45, 2.40, 0.30), Vector3(1.45, 2.70, 0.30), 0.03, 0.03, FE)
		"tole":
			var c := H._c("5f8f6e")
			f.boite(Vector3(0, 1.12, -0.60), Vector3(2.8, 2.0, 0.08), 0.03, c)
			for s: float in [-1.0, 1.0]:
				f.boite(Vector3(s * 1.36, 1.12, -0.20), Vector3(0.08, 2.0, 0.84), 0.03, c)
				f.tube(Vector3(s * 1.36, 0, 0.42), Vector3(s * 1.36, 2.3, 0.42), 0.035, 0.035, FE)
			for i in 9: f.boite(Vector3(-1.2 + i * 0.30, 1.12, -0.555), Vector3(0.05, 1.86, 0.03), 0.012, c.lightened(0.12))
			f.boite(Vector3(0, 2.26, -0.04), Vector3(3.1, 0.10, 1.44), 0.045, c.darkened(0.12), Basis(Vector3.RIGHT, -0.10))
			_banc(f, 0, 2.0, -0.34, BO)
			_signe(f, 1.36, 2.62, 0.42, 0.24)
			f.tube(Vector3(1.36, 2.2, 0.42), Vector3(1.36, 2.42, 0.42), 0.03, 0.03, FE)
		"vitre":
			for x: float in [-1.75, 0.0, 1.75]: f.tube(Vector3(x, 0, -0.60), Vector3(x, 2.4, -0.60), 0.045, 0.045, FE)
			for x: float in [-0.875, 0.875]: f.boite(Vector3(x, 1.22, -0.60), Vector3(1.62, 1.86, 0.035), 0.015, VI)
			f.boite(Vector3(-1.75, 1.22, -0.16), Vector3(0.035, 1.86, 0.80), 0.015, VI)
			f.boite(Vector3(1.75, 1.20, -0.10), Vector3(0.18, 1.96, 1.16), 0.06, FE)
			for s: float in [-1.0, 1.0]: f.boite(Vector3(1.75 + s * 0.088, 1.24, -0.10), Vector3(0.02, 1.66, 0.98), 0.008, H._c("e8a13a") if s > 0 else H._c("5fa8c4"))
			f.boite(Vector3(1.75 - 0.10, 1.50, -0.10), Vector3(0.02, 0.62, 0.62), 0.008, CR)
			f.boite(Vector3(0, 2.44, -0.04), Vector3(3.9, 0.14, 1.50), 0.065, H._c("e9ecea"))
			f.boite(Vector3(0, 2.44, 0.70), Vector3(3.9, 0.18, 0.06), 0.028, FE)
			_banc(f, -0.6, 1.7, -0.32, OR)
			_signe(f, -1.75, 2.86, 0.30, 0.24)
			f.tube(Vector3(-1.75, 2.45, 0.30), Vector3(-1.75, 2.66, 0.30), 0.03, 0.03, FE)
		"kiosque":
			f.boite(Vector3(0, 0.10, -0.10), Vector3(3.0, 0.20, 1.60), 0.07, PI_)
			f.boite(Vector3(0, 0.62, -0.20), Vector3(2.6, 0.86, 1.20), 0.10, V)
			f.boite(Vector3(0, 1.62, -0.20), Vector3(2.5, 1.16, 1.10), 0.08, VI)
			for x: float in [-1.24, -0.62, 0.0, 0.62, 1.24]:
				for z: float in [-0.76, 0.36]: f.boite(Vector3(x, 1.40, z), Vector3(0.09, 2.30, 0.09), 0.035, V)
			f.boite(Vector3(0, 2.28, -0.20), Vector3(2.9, 0.20, 1.50), 0.08, CR)
			for i in 4: f.boite(Vector3(0, 2.44 + i * 0.13, -0.20), Vector3(2.9 - i * 0.52, 0.18, 1.5 - i * 0.30), 0.08, ZN)
			f.tube(Vector3(0, 2.9, -0.20), Vector3(0, 3.3, -0.20), 0.06, 0.02, ZN)
			f.boite(Vector3(0, 2.62, 0.44), Vector3(0.52, 0.52, 0.12), 0.05, V)
			f.disque(Vector3(0, 2.62, 0.508), 0.21, CR, Basis(Vector3.UP, PI))
			f.boite(Vector3(0.0, 2.69, 0.514), Vector3(0.022, 0.15, 0.008), 0.003, FE)
			f.boite(Vector3(0.05, 2.62, 0.514), Vector3(0.11, 0.022, 0.008), 0.003, FE)
			f.boite(Vector3(0, 1.02, 0.46), Vector3(2.4, 0.07, 0.34), 0.03, BO)
		"double":
			for b: float in [-2.3, 2.3]:
				for s: float in [-1.0, 1.0]:
					f.tube(Vector3(b + s * 1.6, 0, -0.60), Vector3(b + s * 1.6, 2.4, -0.60), 0.045, 0.045, FE)
					f.boite(Vector3(b + s * 1.6, 1.22, -0.20), Vector3(0.035, 1.86, 0.76), 0.015, VI)
				f.boite(Vector3(b, 1.22, -0.60), Vector3(3.1, 1.86, 0.035), 0.015, VI)
				f.boite(Vector3(b, 2.46, -0.04), Vector3(3.9, 0.20, 1.50), 0.09, H._c("c9ced0"))
				f.boite(Vector3(b, 2.50, 0.70), Vector3(3.9, 0.10, 0.08), 0.03, H._c("c4431f"))
				_banc(f, b, 2.2, -0.32, H._c("5fa8c4"))
			f.boite(Vector3(0, 1.45, -0.35), Vector3(0.90, 1.20, 0.10), 0.045, FE)
			f.boite(Vector3(0, 1.45, -0.29), Vector3(0.76, 1.04, 0.02), 0.008, CR)
			for q in [[-0.16, 0.2, "c4431f", 0.5], [0.05, -0.1, "2f6fb5", -0.4], [0.0, 0.05, "2f8a4a", 1.2]]: f.boite(Vector3(q[0], 1.45 + q[1], -0.277), Vector3(0.56, 0.035, 0.008), 0.003, H._c(q[2]), Basis(Vector3.BACK, q[3]))
			f.tube(Vector3(0, 0, -0.35), Vector3(0, 0.9, -0.35), 0.05, 0.05, FE)
			f.tube(Vector3(0.62, 0, 0.0), Vector3(0.62, 0.80, 0.0), 0.19, 0.22, V)
			f.boite(Vector3(0.62, 0.82, 0.0), Vector3(0.46, 0.07, 0.46), 0.03, FE)
			_signe(f, -4.35, 2.55, 0.35, 0.28)
			f.tube(Vector3(-4.35, 0, 0.35), Vector3(-4.35, 2.4, 0.35), 0.04, 0.04, FE)
		"quai":
			f.boite(Vector3(0, 0.14, -0.05), Vector3(11.0, 0.28, 1.9), 0.09, H._c("cfc9ba"))
			f.boite(Vector3(0, 0.285, 0.76), Vector3(10.6, 0.02, 0.16), 0.008, OR)
			for x: float in [-3.4, 0.0, 3.4]: f.boite(Vector3(x, 1.42, -0.62), Vector3(0.12, 2.30, 0.12), 0.05, FE)
			for x: float in [-1.7, 1.7]: f.boite(Vector3(x, 1.46, -0.64), Vector3(3.2, 1.96, 0.035), 0.015, VI)
			f.boite(Vector3(0, 2.66, 0.02), Vector3(8.2, 0.18, 1.70), 0.085, H._c("e9ecea"))
			f.boite(Vector3(0, 2.66, 0.86), Vector3(8.2, 0.22, 0.06), 0.028, H._c("2f8a7a"))
			_banc2(f, -1.8); _banc2(f, 1.8)
			f.boite(Vector3(4.7, 1.55, -0.2), Vector3(0.18, 2.6, 0.70), 0.07, H._c("2f8a7a"))
			f.boite(Vector3(0, 2.36, 0.30), Vector3(1.10, 0.30, 0.10), 0.04, FE)
			f.boite(Vector3(0, 2.36, 0.356), Vector3(0.96, 0.19, 0.01), 0.004, OR)
			_signe(f, 4.7, 3.05, -0.2, 0.28)
		"routiere":
			f.boite(Vector3(0, 0.10, -0.10), Vector3(16.0, 0.20, 2.0), 0.08, H._c("cfc9ba"))
			for i in 6: f.boite(Vector3(-6.8 + i * 2.72, 1.70, -0.75), Vector3(0.20, 3.1, 0.20), 0.08, CR)
			f.boite(Vector3(0, 3.30, 0.10), Vector3(16.6, 0.30, 2.5), 0.14, CR)
			f.boite(Vector3(0, 3.32, 1.33), Vector3(16.6, 0.34, 0.08), 0.035, H._c("c4431f"))
			f.boite(Vector3(-5.4, 1.35, -0.50), Vector3(3.6, 2.4, 0.9), 0.12, H._c("e8d9b4"))
			f.boite(Vector3(-5.4, 1.62, -0.03), Vector3(2.8, 1.0, 0.05), 0.02, VI)
			f.boite(Vector3(-5.4, 1.06, 0.06), Vector3(3.0, 0.08, 0.30), 0.03, BO)
			for x: float in [-1.6, 1.4, 4.4]: _banc2(f, x)
			for i in 4:
				f.boite(Vector3(-2.7 + i * 2.72, 2.82, 0.60), Vector3(0.60, 0.44, 0.08), 0.035, H._c("2f5d8c"))
				f.boite(Vector3(-2.7 + i * 2.72, 2.82, 0.645), Vector3(0.10 + 0.05 * (i % 2), 0.26, 0.01), 0.004, CR)
			f.boite(Vector3(7.2, 1.50, -0.60), Vector3(1.10, 1.50, 0.12), 0.05, FE)
			f.boite(Vector3(7.2, 1.50, -0.53), Vector3(0.94, 1.32, 0.02), 0.008, CR)
			_signe(f, 7.6, 4.0, 0.9, 0.42)
			f.tube(Vector3(7.6, 3.4, 0.9), Vector3(7.6, 3.65, 0.9), 0.05, 0.05, FE)
		"vie1", "vie2", "vie3":
			# le quartier est content : des fleurs, puis un marchand, puis des lampions
			var n := int(k.substr(3))
			for x: float in [-2.3, 2.3] if n > 1 else [-0.8, 0.8]:
				f.boite(Vector3(x, 0.25, -0.45), Vector3(1.15, 0.46, 0.46), 0.09, H._c("b5683c"))
				f.boite(Vector3(x, 0.47, -0.45), Vector3(1.23, 0.08, 0.54), 0.035, H._c("c98452"))
				for i in 7:
					var u := x - 0.46 + 0.153 * i
					f.boite(Vector3(u, 0.60 + 0.05 * (i % 2), -0.45 + 0.09 * (i % 3 - 1)), Vector3(0.21, 0.24, 0.23), 0.10, H._c("5c9a43"))
					f.boite(Vector3(u, 0.75 + 0.06 * (i % 2), -0.42 + 0.09 * (i % 3 - 1)), Vector3(0.17, 0.15, 0.17), 0.072, H._c(["e2483d", "f4b63f", "f08bb0", "fbf7ec"][i % 4]))
			if n > 1:
				# la charrette du marchand de fleurs et son store raye
				f.boite(Vector3(0, 0.72, -0.35), Vector3(1.9, 0.16, 0.85), 0.06, BO)
				for s: float in [-1.0, 1.0]:
					f.disque(Vector3(s * 0.62, 0.34, 0.10), 0.33, H._c("8f5c36"), Basis(Vector3.UP, PI))
					f.disque(Vector3(s * 0.62, 0.34, 0.11), 0.25, H._c("e8d9b4"), Basis(Vector3.UP, PI))
					f.disque(Vector3(s * 0.62, 0.34, 0.12), 0.07, H._c("8f5c36"), Basis(Vector3.UP, PI))
					f.tube(Vector3(s * 0.86, 0.75, -0.62), Vector3(s * 0.86, 2.05, -0.62), 0.035, 0.035, CR)
					f.tube(Vector3(s * 0.86, 0.75, -0.02), Vector3(s * 0.86, 1.90, -0.02), 0.035, 0.035, CR)
				for i in 7: f.boite(Vector3(-0.90 + 0.30 * i, 2.04, -0.30), Vector3(0.31, 0.10, 1.10), 0.04, H._c("c4431f") if i % 2 == 0 else CR, Basis(Vector3.RIGHT, 0.20))
				for i in 6:
					var u := -0.75 + 0.30 * i
					f.tube(Vector3(u, 0.80, -0.35), Vector3(u, 1.04, -0.35), 0.10, 0.13, ZN)
					for q in 3: f.boite(Vector3(u + 0.07 * (q - 1), 1.16 + 0.05 * (q % 2), -0.35 + 0.05 * (q % 2)), Vector3(0.14, 0.15, 0.14), 0.062, H._c(["f08bb0", "f4b63f", "e2483d", "8a6fc0", "fbf7ec", "f28c3a"][(i + q) % 6]))
			if n > 2:
				# une guirlande de lampions entre deux mats
				for s: float in [-1.0, 1.0]:
					f.tube(Vector3(s * 3.4, 0, -0.55), Vector3(s * 3.4, 3.7, -0.55), 0.06, 0.05, V)
					f.boite(Vector3(s * 3.4, 3.76, -0.55), Vector3(0.18, 0.18, 0.18), 0.08, OR)
				for i in 11:
					var u := -3.4 + 0.68 * i
					var y := 2.95 + 0.62 * pow(u / 3.4, 2.0)
					if i:
						var u0 := u - 0.68
						f.tube(Vector3(u0, 2.95 + 0.62 * pow(u0 / 3.4, 2.0), -0.55), Vector3(u, y, -0.55), 0.016, 0.016, FE)
					if i % 10: f.boite(Vector3(u, y - 0.20, -0.55), Vector3(0.27, 0.33, 0.27), 0.12, H._c(["e2483d", "f4b63f", "5fa8c4", "f08bb0", "8fbf5a"][i % 5]))
	var i := f.fini(null)
	var m: ArrayMesh = i.mesh
	i.free()
	return m
static func _banc2(f: H.Forme, x: float) -> void:
	f.boite(Vector3(x, 0.72, -0.34), Vector3(1.9, 0.07, 0.40), 0.03, H._c("8f5c36"))
	for s: float in [-1.0, 1.0]: f.boite(Vector3(x + s * 0.8, 0.46, -0.34), Vector3(0.08, 0.50, 0.32), 0.025, H._c("3b4a50"))

func _mm(k: String) -> MultiMesh:
	if not mms.has(k):
		var m := MultiMesh.new()
		m.transform_format = MultiMesh.TRANSFORM_3D
		m.mesh = forme(k)
		var i := MultiMeshInstance3D.new()
		i.multimesh = m
		i.material_override = jeu.monde.mat_arbre
		i.custom_aabb = AABB(Vector3(-1e5, -1e3, -1e5), Vector3(2e5, 2e3, 2e5))
		i.visibility_range_end = 0.0
		add_child(i)
		mms[k] = m
	return mms[k]

## le quartier autour d'un arret bien desservi s'embellit peu a peu, et revient en arriere s'il est neglige
const ETAPES := [3, 9, 18]
const HUMEUR := ["ordinaire", "fleuri", "animé", "en fête"]
static func etape(a: Dictionary) -> int:
	var n := 0
	for s in ETAPES: if float(a.get("vie", 0.0)) >= s: n += 1
	return n
func _dans_rue(p: Vector3) -> bool:
	var q: Dictionary = li.re.accrocher(p.x, p.z, 14.0)
	return q.size() > 0 and q.d < li.re.largeur(int(q.e)) + 0.9
func quartiers() -> void:
	var chg := false; var dit := false
	var vus := {}          # les arrets ou passe au moins un vehicule, comptes une fois pour toutes
	for l in li.pa.g.lignes: if li.vehicules_de(l.id).size(): for i in l.arrets: vus[int(i)] = true
	for a in li.pa.g.arrets:
		if a.has("m"): continue
		var e0 := etape(a)
		var bien: bool = a.servi and vus.has(int(a.id)) and a.get("perdus", 0.0) < 0.12 * li.places(a)
		a.vie = clampf(float(a.get("vie", 0.0)) + (1.0 if bien else -1.0), 0.0, 24.0)
		var e1 := etape(a)
		if e1 == e0: continue
		chg = true
		if e1 > e0 and not dit:
			dit = true
			li.pa.exper(15.0, "Quartiers contents")
			li.pa.notifier("%s : %s" % [preload("res://pieces.gd").court(a.nom), ["", "les habitants fleurissent le trottoir", "un marchand de fleurs s’installe", "des lampions pour toute la rue"][e1]], "bon")
	if chg: maj()

func maj() -> void:
	var L := {}
	var an: int = li.pa.an()
	for a in li.pa.g.arrets:
		if a.has("m"): continue
		var v: int = li.ville_en(a.x, a.z, 500.0)
		# un vieux kiosque garde en bon etat reste la : le joueur choisit
		var k: String = a.get("garde", "") if a.get("garde", "") else modele(int(a.niv), an, int(li.villes[v].rang) if v >= 0 else 4, int(a.id))
		var d := Vector3(a.dx, 0, a.dz)
		var c := Vector3(-d.z, 0, d.x)
		if not L.has(k): L[k] = []
		var ici: Vector3 = Vector3(a.x, a.y + 0.14, a.z) + c * (li.re.largeur(int(a.e)) + 1.45)
		L[k].append(Transform3D(Basis(-d, Vector3.UP, -c), ici))
		var et := etape(a)
		if et:
			# juste derriere l'arret, sur le meme trottoir
			var kv := "vie%d" % et
			if not L.has(kv): L[kv] = []
			var rec: float = [2.6, 3.2, 3.2, 7.0, 10.0][clampi(int(a.niv), 0, 4)] + [0.0, 1.6, 3.1, 3.7][et]
			var pos: Vector3 = ici - d * rec
			if _dans_rue(pos): pos = ici + d * rec
			if _dans_rue(pos): continue
			pos.y = jeu.hauteur(pos.x, pos.z) if absf(jeu.hauteur(pos.x, pos.z) - ici.y) < 1.2 else ici.y
			L[kv].append(Transform3D(Basis(-d, Vector3.UP, -c), pos))
	for k in mms: if not L.has(k): mms[k].instance_count = 0
	for k in L:
		var m := _mm(k)
		m.instance_count = L[k].size()
		for i in L[k].size(): m.set_instance_transform(i, L[k][i])
