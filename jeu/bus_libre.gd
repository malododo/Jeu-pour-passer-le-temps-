extends Node
## Conduire un vrai bus comme une auto : volant, pedales et rues libres. Les fleches vertes menent d'arret en arret, les portes s'ouvrent devant l'arret.
const P := preload("res://pieces.gd")
var jeu: Node3D
var v := {}
var etat := ""             # "quai" : a l'arret, portes ouvertes ou non ; "route" : vers le prochain arret
var but := {}              # le prochain arret
var pris := 0.0            # secondes de montee qui restent
var note := 0.0            # confort : les coups de frein se paient
var t0 := 0.0
var prevu := 60.0
var primes := 0.0
var v_av := 0.0
var msg := ["", 0.0]

func li() -> Node3D: return jeu.li
func actif(x: Dictionary) -> bool: return v.size() > 0 and int(x.id) == int(v.id)
func en_cours() -> bool: return v.size() > 0 and jeu.mode in ["auto", "attente"]
func f() -> Dictionary: return li().fiches[v.v]
func w() -> Dictionary: return li().vif.get(v.id, {})
func distance() -> float:
	if but.is_empty() or jeu.auto == null: return 1e9
	return Vector2(but.x - jeu.auto.global_position.x, but.z - jeu.auto.global_position.z).length()
func a_quai() -> bool: return etat == "route" and distance() < 17.0 and absf(jeu.auto.vitesse()) < 0.6

func monter(x: Dictionary) -> void:
	var W: Dictionary = li().vif.get(x.id, {})
	v = x
	if li().vif.has(v.id): li()._cacher(v.id)
	var q: Array = li().position_de(x)
	if q.is_empty(): v = {}; return
	var p: Vector3 = q[0]; var d: Vector3 = q[1]
	li().conduire(x)
	etat = "quai"
	but = li().arret(x.cur)
	if W.get("etat", "") == "route": but = li().arret(W.vers); etat = "route"
	pris = 2.0
	primes = 0.0
	var fi := f()
	jeu.jeton_bus = {"id": "b_" + String(x.v), "y": int(fi.y), "v": maxf(24.0, float(fi.vmax)), "ac": 1.5, "co": x.couleur, "bus": true, "n": fi.n}
	# sur la chaussee, dans le bon sens, a l'endroit meme ou il attend
	var r: Dictionary = li().re.accrocher(p.x, p.z, 40.0)
	if r.size():
		var dr: Vector3 = r.dir if r.dir.dot(d) >= 0.0 else -r.dir
		p = r.p + Vector3(-dr.z, 0, dr.x) * 1.5
		d = dr
	await jeu.conduire(p, d)
	if v.is_empty(): return
	jeu.vue_int = true
	if etat == "route": _guider(li().arret(v.cur), but)
	_dire("Ouvre les portes pour faire monter les voyageurs" if etat == "quai" else "Suis les flèches vertes jusqu’à l’arrêt", 5.0)

func _dire(t: String, s := 3.5) -> void: msg = [t, s]

func _guider(A: Dictionary, B: Dictionary) -> void:
	but = B
	t0 = Time.get_ticks_msec() / 1000.0
	note = 0.0
	if jeu.ai and is_instance_valid(jeu.ai):
		jeu.ai.tracer(Vector3(B.x, B.y, B.z), P.court(B.nom))
		prevu = jeu.ai.g_reste / maxf(3.5, minf(9.0, float(f().vmax) / 3.6 * 0.6)) + 18.0

## le bouton des portes : ouvre a l'arret, ferme quand tout le monde est monte
func portes() -> void:
	if v.is_empty() or jeu.auto == null: return
	var W := w()
	var c = jeu.hab if jeu.hab and is_instance_valid(jeu.hab) and jeu.hab.has_method("asseoir") else null
	if etat == "route":
		if not a_quai():
			_dire("Arrête-toi d’abord" if distance() < 17.0 else "L’arrêt %s est à %s" % [P.court(but.nom), jeu.poste.loin(distance())]); return
		var g0: float = v.gain
		W.vers = int(but.id)
		li()._arrivee(v, W)
		li().attendre(v, but)
		etat = "quai"
		pris = maxf(2.0, minf(5.0, W.get("t", 3.0)))
		W.t = 1e6
		var ok: bool = Time.get_ticks_msec() / 1000.0 - t0 < prevu * 1.4
		var no := 1 + int(note < 1.0) + int(ok)
		var pr: float = [0, 80, 250, 500][no] * (1 if jeu.partie.an() < 1950 else 4)
		jeu.partie.gagner(pr, "mis")
		primes += pr
		jeu.partie.exper(6.0 * no, "Conduite")
		li().lie.arret(Vector3(but.x, 0, but.z))
		jeu.sons.jouer("win" if no > 1 else "cash")
		_dire("%s : %s. Billets %s, prime %s" % [P.court(but.nom), ["", "arrivée un peu brusque", "bon arrêt", "arrêt parfait"][no], P.eur(maxf(0.0, v.gain - g0)), P.eur(pr)], 5.0)
		portes_o = true
	elif not portes_o:
		portes_o = true
		_dire("Les voyageurs montent")
	elif pris > 0.0: _dire("Les voyageurs montent encore")
	else:
		portes_o = false
		W.t = 0.0
		W.etat = "quai"
		W.regle = true
		li()._depart(v, W)
		if W.get("etat", "") != "route":
			_dire(W.get("msg", "") if W.get("msg", "") else "Encore un instant")
			portes_o = true
			pris = 1.0
			return
		etat = "route"
		_guider(li().arret(v.cur), li().arret(W.vers))
		_dire("%d à bord. Direction %s" % [int(v.q), P.court(but.nom)])
var portes_o := false

## la marche du bus n'est plus automatique tant que tu conduis
func mener(_x: Dictionary, W: Dictionary, _dt: float) -> void:
	W.sp = absf(jeu.auto.vitesse()) if jeu.auto else 0.0
	W.F = 0.0

func _physics_process(dt: float) -> void:
	if v.is_empty() or jeu.auto == null or jeu.mode != "auto": return
	# le bus boit aussi : son reservoir et sa boue le suivent, meme quand on rend le volant
	v.plein = jeu.auto.plein; v.sale = jeu.auto.sale
	msg[1] -= dt
	if portes_o:
		pris = maxf(0.0, pris - dt)
		# portes ouvertes : le bus ne roule pas
		jeu.auto.gaz = 0.0
		jeu.auto.frein = 1.0
	var s: float = jeu.auto.vitesse()
	if (s - v_av) / maxf(dt, 0.001) < -7.0: note += dt * 4.0
	v_av = s
	if jeu.hab and is_instance_valid(jeu.hab) and jeu.hab.has_method("asseoir"):
		jeu.hab.portes = 1.0 if portes_o else 0.0
		var cap := maxf(1.0, float(f().cap))
		jeu.hab.asseoir(ceili(v.q / cap * 22.0) if v.q >= 1.0 else 0)

## on rend le volant : le bus reprend sa ligne tout seul
func quitter() -> void:
	if v.is_empty(): return
	var W := w()
	if etat == "route" and W.size():
		W.etat = "quai"
	W.t = 2.0
	W.F = 0.0
	W.erase("p")
	v = {}
	li().rendre()
	portes_o = false
	jeu.jeton_bus = {}
