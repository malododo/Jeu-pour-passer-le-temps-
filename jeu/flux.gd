extends Node
## Qui veut aller ou : travail, etudes et marche, vacances. Ce que tu transportes deja, et les lignes a ouvrir.
var jeu: Node3D
var li: Node3D
var pa: Node
var F := []          # {a, b, q, tou, p, tot}
var cle := ""
var calcul := false
var mois_ := {}
var montre := false

func _ready() -> void: pa.nouveau_mois.connect(mois)
func od() -> Dictionary:
	if not pa.g.has("od"): pa.g.od = {}
	return pa.g.od
static func _k(a: int, b: int) -> String: return "%d-%d" % [mini(a, b), maxi(a, b)]

func transporte(A: Dictionary, B: Dictionary, q: float) -> void:
	if A.is_empty(): return
	var a: int = li.ville_en(A.x, A.z, 500.0); var b: int = li.ville_en(B.x, B.z, 500.0)
	if a >= 0 and b >= 0 and a != b: mois_[_k(a, b)] = mois_.get(_k(a, b), 0.0) + q
func mois() -> void:
	var o := od()
	# moyenne glissante sur un an
	for k in o.keys() + mois_.keys():
		if not mois_.has(k) and not o.has(k): continue
		var v: float = o.get(k, 0.0) * 0.92 + mois_.get(k, 0.0) * 0.08
		mois_.erase(k)
		if v > 0.02: o[k] = snappedf(v, 0.001)
		else: o.erase(k)
	mois_ = {}
	if montre: demander()

func demander() -> void:
	if calcul: return
	calcul = true
	var V := []
	var hab: Dictionary = jeu.panneaux.hab
	var att := {}
	for m in li.sim.marques: if jeu.panneaux.nom_lieu(m) != "": att[m[7]] = minf(1.0, att.get(m[7], 0.0) + 0.11)
	for i in li.villes.size():
		var v: Dictionary = li.villes[i]
		V.append([v.x, v.z, float(hab.get(v.nom, li.pop[i])) * li.pop[i] / maxf(1.0, v.pop0), int(v.rang), att.get(v.nom, 0.0), li.pop[i]])
	WorkerThreadPool.add_task(_calcul.bind(V, pa.an(), int(pa.g.mois) % 12, od().duplicate()))

static func _mieux(L: Array, n: int) -> Array:
	L.sort_custom(func(a, b): return a[1] > b[1])
	return L.slice(0, n)
func _calcul(V: Array, an: int, mo: int, o: Dictionary) -> void:
	var M := {}
	var crois := 1.0 + (an - 1900) * 0.012
	var ete := mo >= 5 and mo <= 8
	for i in V.size():
		var t: Array = V[i]
		var A := []; var B := []; var C := []
		for j in V.size():
			if i == j: continue
			var u: Array = V[j]
			var d := Vector2(u[0] - t[0], u[1] - t[1]).length()
			if d < 16000.0:
				if u[3] <= 1: A.append([j, pow(u[2], 0.75) / pow(d + 900.0, 1.5)])
				if u[3] <= 2 and u[3] <= t[3] and d < 6500.0: B.append([j, pow(u[2], 0.4) / pow(d + 500.0, 1.8)])
			if u[4] > 0.12: C.append([j, u[4] * u[4] / pow(d + 4000.0, 0.8)])
		for q in [[_mieux(A, 3), t[2] * (0.004 if t[3] == 0 else 0.02) * crois, 0], [_mieux(B, 2), 0.0 if t[3] == 0 else t[2] * 0.014 * crois, 0], [_mieux(C, 3), t[2] * 0.004 * crois * (1.8 if an >= 1936 else 1.0) * (1.4 if ete else 0.8), 1]]:
			var s := 0.0
			for x in q[0]: s += x[1]
			for x in q[0]:
				var n: float = q[1] * x[1] / maxf(s, 1e-12)
				if n < 4.0: continue
				var k := _k(i, x[0])
				if not M.has(k): M[k] = {"a": mini(i, x[0]), "b": maxi(i, x[0]), "q": 0.0, "tou": 0.0}
				M[k].q += n
				if q[2]: M[k].tou += n
	for k in o: if not M.has(k) and o[k] > 0.5: M[k] = {"a": int(k.get_slice("-", 0)), "b": int(k.get_slice("-", 1)), "q": 0.0, "tou": 0.0}
	var R := M.values()
	for f in R:
		var a: Array = V[f.a]; var b: Array = V[f.b]
		# voyageurs par jour, dans la meme unite que les habitants affiches
		f.p = o.get(_k(f.a, f.b), 0.0) * (a[2] + b[2]) / maxf(1.0, a[5] + b[5]) * 0.4
		f.tot = maxf(f.q, f.p)
	R.sort_custom(func(x, y): return x.tot > y.tot)
	_fini.call_deferred(R)
func _fini(R: Array) -> void:
	F = R
	calcul = false
	if montre and jeu.panneaux.actuel == "deplacements": jeu.panneaux.deplacements()
	jeu.ui.queue_redraw()

func avec() -> Array: return F.filter(func(f): return f.p > 0.0)
func sans() -> Array: return F.filter(func(f): return f.p <= 0.0)
func voiture() -> float: return 0.0 if pa.an() < 1950 else minf(0.72, (pa.an() - 1950) * 0.021)
func relier(a: int, b: int) -> void:
	var A: Dictionary = li.villes[a]; var B: Dictionary = li.villes[b]
	jeu.outils.mode = "rail" if int(pa.g.niveau) >= 2 and Vector2(A.x - B.x, A.z - B.z).length() > 2500.0 else "bus"
	jeu.outils.prendre("link")
	jeu.outils.ex_a = a
	jeu.voir((A.x + B.x) * 0.5, (A.z + B.z) * 0.5, clampf(Vector2(A.x - B.x, A.z - B.z).length() * 1.1, 500.0, 9000.0))
	jeu.outils.planifier(a, b)
