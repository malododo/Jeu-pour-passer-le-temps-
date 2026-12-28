extends RefCounted
## Les arbres de campagne : dix-sept especes dessinees par atelier/bat/arbres.py. L'espece depend du lieu : le Midi, la montagne, ou le reste du pays.
const Carte := preload("res://carte.gd")
## forme de pres, famille de la forme de loin, teinte et taille de cette forme de loin
const E := [
	["t_feu0", 0, Vector3(0.95, 0.91, 0.85), 1.15, 0.99],
	["t_feu1", 0, Vector3(1.10, 1.07, 1.04), 0.85, 1.05],
	["t_feu2", 0, Vector3(1.00, 1.00, 1.00), 1.00, 1.05],
	["t_feu3", 0, Vector3(1.40, 1.21, 1.26), 0.62, 1.03],
	["t_feu4", 0, Vector3(1.30, 1.14, 1.00), 1.10, 0.98],
	["t_feu5", 0, Vector3(1.12, 1.03, 1.15), 1.05, 1.05],
	["t_con0", 1, Vector3(1.00, 1.00, 1.00), 1.00, 1.00],
	["t_con1", 1, Vector3(0.86, 0.88, 0.93), 0.80, 1.04],
	["t_con2", 0, Vector3(0.77, 0.86, 1.22), 0.85, 1.08],
	["t_con3", 1, Vector3(2.24, 1.51, 1.15), 0.75, 1.00],
	["t_bas0", 2, Vector3(1.79, 1.42, 1.88), 0.90, 0.89],
	["t_bas1", 2, Vector3(1.00, 1.00, 1.00), 1.10, 1.07],
	["t_bas2", 2, Vector3(1.07, 1.16, 1.13), 1.25, 1.32],
	["t_bas3", 2, Vector3(1.21, 1.16, 1.04), 0.70, 0.79],
	["t_fus0", 3, Vector3(1.00, 1.00, 1.00), 1.00, 1.00],
	["t_fus1", 3, Vector3(0.47, 0.61, 0.86), 0.70, 0.90],
	["t_fus2", 3, Vector3(1.16, 1.07, 1.18), 1.15, 0.93],
]
## famille -> [[espece, part]...] : pays, Midi, montagne
const PART := [
	[[[0, 0.28], [1, 0.18], [2, 0.22], [3, 0.14], [4, 0.12], [5, 0.06]], [[0, 0.34], [5, 0.30], [1, 0.12], [4, 0.10], [11, 0.14]], [[2, 0.40], [3, 0.30], [4, 0.20], [0, 0.10]]],
	[[[6, 0.45], [7, 0.30], [8, 0.25]], [[8, 0.80], [6, 0.20]], [[7, 0.42], [6, 0.30], [9, 0.28]]],
	[[[11, 0.62], [13, 0.38]], [[10, 0.42], [12, 0.28], [11, 0.18], [13, 0.12]], [[11, 0.70], [13, 0.30]]],
	[[[14, 0.70], [16, 0.30]], [[15, 0.72], [14, 0.28]], [[14, 0.50], [16, 0.50]]]]
## l'espece d'un arbre : son tirage vient de sa teinte, la meme a toutes les distances
static func espece(f: int, a: PackedFloat32Array, i: int, z: float) -> int:
	var h := a[i + 7]
	var L: Array = PART[f][2 if h > 430.0 else 1 if z > Carte.H * 0.655 else 0]
	var u := fposmod(a[i + 12] * 977.13 + a[i + 13] * 613.7, 1.0)
	for q in L:
		if u < q[1]: return q[0]
		u -= q[1]
	return L[0][0]
## les quatre listes d'une tuile, vues de loin : chaque arbre a la carrure et la couleur de son espece
static func de_loin(A: Array, oz: float) -> Array:
	var o := [PackedFloat32Array(), PackedFloat32Array(), PackedFloat32Array(), PackedFloat32Array()]
	for f in 4:
		var a: PackedFloat32Array = A[f]
		for i in range(0, a.size(), 16):
			var q: Array = E[espece(f, a, i, a[i + 11] + oz)]
			var b := a.slice(i, i + 16)
			b[0] *= q[3]; b[2] *= q[3]; b[8] *= q[3]; b[10] *= q[3]; b[5] *= q[4]
			b[12] *= q[2].x; b[13] *= q[2].y; b[14] *= q[2].z
			o[q[1]].append_array(b)
	return o
