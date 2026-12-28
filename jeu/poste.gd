extends Control
## Aux commandes de tes propres bus, trams et trains : la voie ou la rue guide, toi tu avances, tu freines, tu t'arretes et tu ouvres les portes.
const P := preload("res://pieces.gd")
const CREME := Color("fbf7ec")
const ENCRE := Color("14251f")
const VERT := Color("1f3b34")
const OR := Color("e2b04a")
const ROUGE := Color("c4431f")
const GAZ := Color("3f8f5b")
var jeu: Node3D
var v := {}
var lev := 0            # manette : de -3 (frein fort) a 3 (pleine puissance)
var dehors := false     # vue de derriere
var pret := false
var urg := 0            # freinage subi pendant ce trajet
var urg2 := 0
var acc := 0.0
var lim := 99.0
var suiv := []          # [vitesse, distance]
var reste := 0.0
var d0 := 1.0
var tps := 0.0          # temps du trajet, et temps prevu
var prevu := 0.0
var devant := 0.0
var corne := -1             # le doigt pose sur l'avertisseur
var msg := ["", "", 0.0]
var zones := {}
var tient := -1
var tete := Vector2.ZERO
var doigt := -1
var pince := {}            # deux doigts sur la vue : on ouvre ou on serre l'angle
var ouvert := 0.0          # l'angle choisi par le joueur, garde d'un voyage a l'autre
var av_l := Vector3.ZERO
var vit0 := 1
var pousse := 0.0
var primes := 0.0
var notes := []
# le moteur s'entend comme celui des autos
var gaz: float:
	get: return maxf(0.0, lev / 3.0)
var vmax: float:
	get: return _vmax()
var fiche: Dictionary:
	get: return {"y": 1900 if _vapeur() else 1970, "lourd": true}
func vitesse() -> float: return w().get("sp", 0.0)

func w() -> Dictionary: return jeu.li.vif.get(v.get("id", -1), {})
func fer() -> bool: return v.has("cons")
func f() -> Dictionary: return jeu.li.fiches[v.cons[0] if fer() else v.v]
func actif(x: Dictionary) -> bool: return jeu.mode == "poste" and v.size() > 0 and int(x.id) == int(v.id)
func _vapeur() -> bool: return v.size() and fer() and String(f().get("mod", "")).begins_with("steam")
## la voix de la machine
func famille() -> String:
	if _vapeur(): return "vapeur"
	var x: Dictionary = f()
	var m: String = x.get("mod", "")
	if x.id in ["rtg", "tgv001"]: return "turbine"
	if m.begins_with("tgv"): return "tgv"
	return "elec" if m.begins_with("elec") or x.get("elec", false) else "diesel"
func _vmax() -> float: return maxf(5.0, (w().inf.vmax if fer() and w().has("inf") else float(f().vmax)) / 3.6) if v.size() else 20.0

func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	visible = false

const Cabine := preload("res://cabine.gd")
var cab: Node3D
func _tram(x: Dictionary) -> bool: return not x.has("cons") and jeu.panneaux._famille(jeu.li.fiches[x.v]) == "Trams"
func dedans(x: Dictionary) -> bool: return cab != null and is_instance_valid(cab) and not dehors and actif(x)
func monter(x: Dictionary) -> void:
	var fi: Dictionary = jeu.li.fiches[x.cons[0] if x.has("cons") else x.v]
	var g: String = Cabine.genre_de(fi, x.has("cons"), _tram(x))
	# un bus se conduit comme une auto, dans les rues
	if g.begins_with("bus") and fi.get("m", "") in ["", null]:
		jeu.outils.suivi = -1
		jeu.cadre.fermer()
		jeu.bus.monter(x)
		return
	jeu.cadre.fermer()
	await jeu.passage.entrer("En voiture !", x.nom)
	# on descend d'abord de l'auto ou du bus : rien ne reste dans la rue
	if jeu.auto: jeu.carte()
	if cab and is_instance_valid(cab): cab.queue_free()
	cab = null
	if g:
		cab = Node3D.new()
		cab.set_script(Cabine)
		cab.jeu = jeu
		jeu.add_child(cab)
		cab.preparer(g, Color(x.couleur))
	v = x
	jeu.cadre.fermer()
	jeu.barre.visible = false
	jeu.outils.suivi = -1
	jeu.vol = []
	vit0 = jeu.partie.vitesse
	jeu.partie.vitesse = 1
	jeu.li.conduire(x)
	pince.clear(); ouvert = float(jeu.partie.reglage("ouvert", 0.0))
	lev = 0; dehors = false; pret = false; urg = 0; tete = Vector2.ZERO; av_l = Vector3.ZERO; acc = 0.0; primes = 0.0; notes = []
	jeu.voiler()
	jeu.mode = "poste"
	jeu.vue_int = true
	visible = true
	_rubans(false)
	var W := w()
	if W.get("etat", "") == "route": _partir(W); lev = 1 if W.sp > 1.0 else 0
	else: W.t = minf(W.get("t", 0.0), 3.0)
	dire(v.nom, "Tu as les commandes. Pousse la manette pour avancer, tire-la pour freiner." if W.get("etat", "") == "route" else "Touche le rond doré, puis pousse la manette vers le haut.", 6.0)
## les traits de couleur des lignes servent a la carte : aux commandes, on voit la vraie rue
func _rubans(o: bool) -> void: for t in jeu.li.traces.values(): if is_instance_valid(t): t.visible = o
func quitter() -> void:
	_rubans(true)
	if cab and is_instance_valid(cab): cab.queue_free()
	cab = null
	var q: Array = jeu.li.position_de(v)
	v = {}
	visible = false
	jeu.partie.vitesse = maxi(1, vit0)
	jeu.li.rendre()
	if q.size(): jeu.cible = q[0]
	jeu.dist = 260.0
	jeu.carte()

func dire(a: String, b := "", s := 3.5) -> void: msg = [a, b, s]
static func loin(m: float) -> String: return ("%.1f km" % (m / 1000.0)).replace(".", ",") if m >= 950.0 else "%d m" % (roundi(m / 50.0) * 50 if m > 200.0 else roundi(m / 10.0) * 10 if m > 40.0 else roundi(m))
func rond(x: float) -> int: return maxi(10, floori(x * 3.6 / 5.0 + 0.01) * 5)

func _partir(W: Dictionary) -> void:
	pret = false
	urg = 0
	tps = 0.0
	d0 = maxf(1.0, _fin(W) - W.F)
	# le temps qu'il faudrait a un bon conducteur
	prevu = 0.0
	if fer():
		for i in range(maxi(0, W.i), W.cum.size() - 1):
			if W.cum[i] > W.F - 1.0: prevu += (W.cum[i + 1] - W.cum[i]) / maxf(4.0, minf(minf(_vmax(), W.vl), W.vm[i]))
		prevu = prevu * 1.12 + 2.0 * minf(_vmax(), sqrt(d0 * 0.4)) / 0.8
	else: prevu = d0 / maxf(3.0, minf(_vmax(), 11.5) * 0.62) + 16.0
func _fin(W: Dictionary) -> float: return W.fin if fer() else W.cum[W.cum.size() - 1]

## la marche : appelee a la place de la conduite automatique
func mener(x: Dictionary, W: Dictionary, dt: float) -> void:
	tps += dt
	if W.etat != "route":
		W.sp = 0.0
		acc = 0.0
		W.t = maxf(0.0, W.t - dt)
		if pret and W.t <= 0.0:
			if fer(): jeu.li.rail.depart(x, W)
			else: jeu.li._depart(x, W)
			if W.etat == "route":
				_partir(W)
				dire("C’est parti", "La voie est libre : pousse la manette." if fer() else "La rue est libre : pousse la manette.")
			elif W.get("msg", "") != "": dire("Pas encore", W.msg, 2.0)
		return
	var cum: PackedFloat32Array = W.cum
	var i: int = W.i
	while i < cum.size() - 2 and cum[i + 1] <= W.F: i += 1
	W.i = i
	if fer(): jeu.li.rail.rendre_quai(x, W)
	var fin := _fin(W)
	reste = fin - W.F
	var vm := _vmax()
	lim = vm * (jeu.li.allure_f if fer() else jeu.li.allure_r)
	suiv = []
	if fer():
		var Z := _portions(W)
		var iz := 0
		while iz < Z.size() - 1 and W.F >= Z[iz + 1][0]: iz += 1
		lim = Z[iz][1]
		# annoncee comme en vrai : assez tot pour freiner sans secousse
		if iz < Z.size() - 1:
			var dz: float = Z[iz + 1][0] - W.F
			if Z[iz + 1][1] < lim - 0.5 and dz < maxf(700.0, (W.sp * W.sp - Z[iz + 1][1] * Z[iz + 1][1]) / 0.9 + 500.0): suiv = [Z[iz + 1][1], dz]
	else:
		# en ville, le conducteur leve le pied tout seul dans les virages serres
		for k in range(i, cum.size()):
			var d: float = cum[k] - W.F
			if d > 45.0: break
			if W.tour[k] > 0.45 and W.get("lent", true): lim = minf(lim, maxf(4.5, sqrt(20.25 + 2.8 * maxf(0.0, d))))
	# ce qu'il y a devant : un autre train, ou la circulation
	devant = 0.0
	var arret := fin
	if fer():
		for o in jeu.partie.g.vehicules:
			if o.id == x.id or not o.has("cons") or o.ligne != x.ligne: continue
			var z: Dictionary = jeu.li.vif.get(o.id, {})
			if z.get("etat", "") == "route" and z.vers == W.vers and z.rang < W.rang: arret = minf(arret, z.F - z.inf.long - 40.0)
	elif W.has("gene") and W.gene < 900.0: arret = minf(arret, W.F + maxf(0.0, W.gene - 1.0))
	var da: float = arret - W.F
	if arret < fin - 1.0: devant = maxf(0.1, da)
	var a := 0.0
	if lev > 0 and W.sp < vm:
		if fer(): a = clampf(W.inf.pw / ((W.inf.masse + x.q * 0.08) * maxf(W.sp, 3.0)) * (2.2 if W.get("vite", false) else 1.25), 0.18 if W.get("vite", false) else 0.09, 1.3 if W.get("vite", false) else 1.1) * lev / 3.0
		else: a = 1.25 * lev / 3.0 * (1.0 - 0.6 * W.sp / vm)
	elif lev < 0: a = -[0.35, 0.75, 1.25][-lev - 1] * (1.0 if fer() else 1.9)
	if secours:
		a = -2.4 if fer() else -5.0
		lev = 0
		if W.sp < 0.2: secours = false; dire("Arrêt d’urgence", "Le train est arrêté. Pousse la manette pour repartir." if fer() else "Tu peux repartir.", 3.0)
	a -= 0.012 + 0.00002 * W.sp * W.sp if fer() else 0.10 + 0.0004 * W.sp * W.sp
	urg2 = 0
	var bes: float = W.sp * W.sp / (2.0 * maxf(0.05, da))
	var fort := 1.35 if fer() else 2.6
	if W.sp > 0.3 and bes > fort and a > -bes: a = -minf(8.0, bes); urg2 = 1
	elif fer() and W.sp > lim * 1.18 + 1.5: a = minf(a, -0.9); urg2 = 2
	elif not fer() and W.sp > lim: a = minf(a, -2.8)
	if urg2:
		# derriere une voiture qui freine, ce n'est pas ta faute
		if urg2 == 2 or arret >= fin - 1.0: urg = maxi(urg, 2 if urg2 == 1 else 1)
		lev = mini(lev, 0)
	acc = lerpf(acc, a, minf(1.0, dt * 5.0))
	W.sp = clampf(W.sp + a * dt, 0.0, vm)
	if da <= 0.05: W.sp = 0.0
	W.F = minf(maxf(W.F, arret), W.F + W.sp * dt)

## de vraies portions : la vitesse permise reste la meme sur au moins un kilometre et demi en grande vitesse, six cents metres ailleurs
const PALIERS := [30, 40, 60, 80, 100, 120, 140, 160, 200, 220, 270, 300, 320]
func _portions(W: Dictionary) -> Array:
	if W.has("zones") and W.get("zones_de", 0.0) == W.cum[W.cum.size() - 1]: return W.zones
	var cum: PackedFloat32Array = W.cum
	var vm: float = minf(_vmax() * jeu.li.allure_f, W.vl)
	var fin: float = cum[cum.size() - 1]
	const PAS_Z := 50.0
	var n := maxi(1, ceili(fin / PAS_Z))
	var q := PackedFloat32Array(); q.resize(n); q.fill(vm)
	for k in cum.size():
		if W.vm[k] > 200.0: continue
		# toute la longueur du train doit etre passee avant de reprendre de la vitesse
		for j in range(maxi(0, int(cum[k] / PAS_Z)), mini(n, int((cum[k] + W.inf.long) / PAS_Z) + 1)): q[j] = minf(q[j], W.vm[k])
	for j in n:
		var k := q[j] * 3.6 + 1.0; var p := 30.0
		for z in PALIERS: if z <= k: p = z
		q[j] = p if p < vm * 3.6 else floorf(vm * 3.6 / 5.0 + 0.01) * 5.0
	# une pointe trop courte ne s'affiche pas : on garde le palier du bas
	# et un creux trop court s'allonge vers l'avant, au lieu de faire remonter puis redescendre le signal
	for passe in 400:
		var S := []
		for j in n:
			if S.is_empty() or S[-1][1] != q[j]: S.append([j, q[j]])
		if S.size() < 2: break
		var fait := true
		for s in S.size():
			var j1: int = S[s + 1][0] if s < S.size() - 1 else n
			var mini_ := minf(1500.0 if S[s][1] >= 200.0 else 900.0 if S[s][1] >= 120.0 else 600.0, fin * 0.4)
			if (j1 - S[s][0]) * PAS_Z >= mini_: continue
			var g: float = S[s - 1][1] if s > 0 else -1.0; var d: float = S[s + 1][1] if s < S.size() - 1 else -1.0
			var bas := maxf(g if g < S[s][1] else -1.0, d if d < S[s][1] else -1.0)
			if bas > 0.0: for j in range(S[s][0], j1): q[j] = bas
			elif j1 < n: q[j1] = S[s][1]
			else: q[S[s][0] - 1] = S[s][1]
			fait = false
			break
		if fait: break
	# un creux isole se prolonge un peu, pour ne pas remonter puis redescendre aussitot
	var Z := []
	for j in n: if Z.is_empty() or absf(Z[-1][1] - q[j] / 3.6) > 0.1: Z.append([j * PAS_Z, q[j] / 3.6])
	W.zones = Z
	W.zones_de = fin
	return Z
var secours := false
func urgence() -> void:
	if vitesse() < 0.3: return
	secours = true
	lev = 0
	if jeu.partie.reglage("vibre", true): Input.vibrate_handheld(60)
	jeu.sons.jouer("clac", "moteur", 1.6)
func avertisseur() -> String:
	var y := int(f().get("y", 1900))
	if fer(): return "h_vapeur" if _vapeur() else "h_tgv" if jeu.li.rail.RAMES.has(String(f().get("id", ""))) else "h_autorail" if String(f().get("mod", "")).begins_with("railcar") else "h_loco"
	if jeu.panneaux._famille(f()) == "Trams": return "h_gong" if y < 1950 else "h_tram"
	return "h_poire" if y < 1925 else "h_bus"

func portee() -> float: return 15.0 if fer() else 7.0
func portes() -> void:
	var W := w()
	if W.is_empty(): return
	if W.etat != "route":
		pret = true
		if W.t > 0.5: dire("Les voyageurs montent", "Départ dans un instant.", 2.0)
		return
	if W.sp > 0.1: dire("Arrête-toi d’abord", "Les portes s’ouvrent seulement à l’arrêt."); return
	if reste > portee(): dire("Encore " + loin(reste), "Avance jusqu’au quai." if fer() else "Avance jusqu’à l’arrêt."); return
	var l: Dictionary = jeu.li.ligne(v.ligne)
	var g0: float = v.gain
	var B: Dictionary = jeu.li.arret(W.vers)
	if fer():
		jeu.li.rail.arrive(v, W)
	var garde: float = W.F
	jeu.li._arrivee(v, W)
	jeu.li.attendre(v, B)
	W.F = garde
	W.t = 3.0
	var pas := portee() / 15.0
	var note := 0 if urg else 3 if reste < 2.0 * pas else 2 if reste < 6.0 * pas else 1
	var heure: bool = tps <= prevu * 1.3
	var pr: float = [0, 100, 250, 500][note] * (1 if jeu.partie.an() < 1950 else 4)
	if not heure: pr = roundf(pr * 0.4)
	if pr > 0.0: jeu.partie.gagner(pr, "mis"); primes += pr
	notes.append(note)
	var iv: int = B.get("ville", -1) if int(B.get("ville", -1)) >= 0 else jeu.li.ville_en(B.x, B.z, 900.0)
	jeu.li.nou.arret_fait({"reste": reste, "note": note, "heure": heure, "ville": jeu.li.villes[iv].nom if iv >= 0 else ""})
	jeu.li.lie.arret(Vector3(B.x, 0, B.z))
	pret = false
	lev = 0
	var x: String = ["Arrivée brusque", "Bon arrêt", "Bel arrêt", "Arrêt parfait"][note] + (", à l’heure" if heure and note else "")
	if note >= 1 and heure:
		# ta conduite compte : la ligne garde un bonus de ponctualite pendant un mois
		l.ponct = int(jeu.partie.g.mois) + 1
		jeu.partie.exper(6.0 * note, "Conduite")
	jeu.sons.jouer("win" if note > 1 else "cash")
	dire("%s : %s" % [P.court(B.get("nom", "")), x.left(1).to_lower() + x.substr(1)], ("Billets %s. " % P.eur(v.gain - g0) if v.gain > g0 else "") + ("Prime %s. " % P.eur(pr) if pr > 0.0 else "") + ("La ligne gagne 10 % de plus ce mois-ci." if note >= 1 and heure else "Touche « Partir » pour continuer."), 5.5)
	urg = 0

## --- la vue ---
func _pos(d: float) -> Vector3: return jeu.li.rail.point_a(w(), d)
## derriere le pare-brise ; sur une voiture a chevaux, le siege du cocher est derriere l'attelage
func _attelage() -> bool: return not fer() and String(f().get("id", "")) in ["omni", "omnimp", "char", "diligence", "tramch"]
func _nez(lg: float) -> float: return lg * 0.10 if _attelage() else lg * 0.5 - 0.35
func camera(dt: float) -> void:
	var W := w()
	var cam: Camera3D = jeu.cam
	if W.is_empty(): quitter(); return
	if doigt < 0: tete = tete.lerp(Vector2.ZERO, 1.0 - exp(-2.2 * dt))
	var lg: float = jeu.li.fiches[v.cons[0]].len if fer() else f().get("len", 9.0)
	var tot: float = W.inf.long if fer() and W.has("inf") else lg
	var p: Vector3; var av: Vector3
	if W.has("p"):
		var F: float = W.F
		if fer():
			var a := _pos(F); var b := _pos(maxf(0.0, F - minf(lg, maxf(F, 1.0))))
			av = (a - b).normalized() if a.distance_to(b) > 0.5 else av_l
			p = _pos(F - (lg * 0.36 if _vapeur() else 0.4)) + Vector3(0, 0.34, 0)
		else:
			var q: Array = jeu.li.position_de(v)
			av = W.get("av", q[1]) if q.size() else av_l
			p = q[0] + av * _nez(lg)
	else:
		var q: Array = jeu.li.position_de(v)
		if q.is_empty(): return
		av = q[1]
		p = q[0] + av * (_nez(lg) if not fer() else 0.0)
	if av_l == Vector3.ZERO: av_l = av
	av_l = av_l.lerp(av, 1.0 - exp(-8.0 * dt)).normalized()
	var cote := av_l.cross(Vector3.UP).normalized()
	cam.near = 0.1
	jeu.soleil.shadow_enabled = true
	jeu.soleil.directional_shadow_max_distance = 110
	cam.fov = lerpf(cam.fov, clampf((66.0 if not dehors else 60.0) + clampf(vitesse() / 60.0, 0.0, 1.0) * 6.0 + ouvert, 34.0, 100.0), 1.0 - exp((-12.0 if pince.size() > 1 else -4.0) * dt))
	if cab and is_instance_valid(cab): cab.visible = not dehors
	if not dehors and cab and is_instance_valid(cab):
		# dans la cabine : le plancher suit la voie, l'oeil est a la place du conducteur
		var ha: float = 1.52 if fer() else 0.62
		var pl := p
		if W.has("p") and fer(): pl = _pos(maxf(0.0, W.F - (lg * 0.60 if _vapeur() else 1.55))) + Vector3(0, 0.34, 0)
		elif not fer(): pl = p - av_l * 1.25
		var gx := Vector3.UP.cross(av_l).normalized()
		cab.global_transform = Transform3D(Basis(gx, av_l.cross(gx), av_l), pl + Vector3(0, ha, 0))
		cab.lacet = tete.x
		cab.tangage = tete.y * 1.4
		cab.manettes(lev)
		cab.portes = 0.0 if W.get("etat", "") == "route" else 1.0
		cab.asseoir(ceili(v.q / maxf(1.0, float(f().get("cap", 40))) * 22.0) if not fer() and v.q >= 1.0 else 0)
		cab.vivre(dt, vitesse(), _vmax(), 0.0, gaz)
		cam.near = 0.05
		cam.global_transform = cab.camera(0.20 if fer() else 0.08)
	elif not dehors:
		# place du conducteur : dans l'abri pour la vapeur, au bout avant pour les autres
		var h: float = 3.95 if _vapeur() else 2.75 if fer() else 3.1 if _attelage() else 2.05
		cam.position = p + Vector3(0, h, 0) - cote * (0.0 if _vapeur() or not fer() else 0.45)
		var r := av_l.rotated(Vector3.UP, tete.x)
		cam.look_at(cam.position + r * 20.0 + Vector3(0, -1.5 + tete.y * 16.0, 0))
	elif fer() and W.has("p") and jeu.hauteur(p.x, p.z) - p.y > 5.0:
		# sous la montagne : on roule juste devant le train, dans le tunnel
		var dv: Vector3 = _pos(minf(W.F + 17.0, W.cum[W.cum.size() - 1] - 1.0))
		cam.position = dv + Vector3(0, 3.0, 0) + cote * 0.9
		cam.look_at(p + Vector3(0, 2.0, 0))
	else:
		var m := p - av_l * minf(tot, 40.0) * 0.4 + Vector3(0, 2.2, 0)
		# un train se regarde de cote ; en ville on reste dans l'axe de la rue, loin des facades
		var D := minf(tot, 34.0) * 0.55 + (13.0 if fer() else 8.0)
		var r := (-av_l).rotated(Vector3.UP, (0.42 if fer() else 0.0) + tete.x)
		var o := m + r * D + Vector3(0, D * (0.34 + tete.y), 0)
		o.y = maxf(o.y, jeu.hauteur(o.x, o.z) + 2.0)
		cam.position = o
		cam.look_at(m)
	jeu.cible = p

func _process(dt: float) -> void:
	if jeu.mode != "poste": return
	if not v in jeu.partie.g.vehicules: quitter(); return
	msg[2] -= dt
	if Input.is_action_just_pressed("ui_up"): lev = mini(3, lev + 1)
	if Input.is_action_just_pressed("ui_down"): lev = maxi(-3, lev - 1)
	queue_redraw()

func _toucher(p: Vector2, i: int) -> void:
	for k in ["quitter", "vue", "siffler", "urgence", "portes"]:
		if zones.has(k) and zones[k].has_point(p):
			P.toucher()
			match k:
				"quitter": quitter()
				"vue": dehors = not dehors; tete = Vector2.ZERO; jeu.vue_int = not dehors
				"siffler":
					if f().y < 1906 and not fer(): jeu.sons.jouer("sabots", "son", 2.0)
					else: jeu.sons.avertir(avertisseur()); corne = i
				"urgence": urgence()
				"portes": portes()
			return
	if zones.has("levier") and zones.levier.grow(18).has_point(p): tient = i; _lever(p)
	else:
		pince[i] = p
		doigt = i if pince.size() == 1 else -1
func _lever(p: Vector2) -> void:
	var r: Rect2 = zones.levier
	var n := 3 - roundi(clampf((p.y - r.position.y - 14.0) / (r.size.y - 28.0), 0.0, 1.0) * 6.0)
	if n != lev:
		lev = n
		if jeu.partie.reglage("vibre", true): Input.vibrate_handheld(8)

func _input(e: InputEvent) -> void:
	if jeu.mode != "poste" or jeu.cadre.visible: return
	if e is InputEventScreenTouch:
		if e.pressed: _toucher(e.position, e.index)
		else:
			if e.index == tient: tient = -1
			if e.index == corne: corne = -1; jeu.sons.taire()
			if e.index == doigt: doigt = -1
			if pince.has(e.index):
				if pince.size() > 1: jeu.partie.poser_reglage("ouvert", snappedf(ouvert, 0.5))
				pince.erase(e.index)
		get_viewport().set_input_as_handled()
	elif e is InputEventScreenDrag:
		if pince.has(e.index) and pince.size() > 1:
			var o := Vector2.ZERO
			for k in pince: if k != e.index: o = pince[k]
			ouvert = clampf(ouvert - ((e.position - o).length() - (pince[e.index] - o).length()) * 0.09, -26.0, 24.0)
		if pince.has(e.index): pince[e.index] = e.position
		if e.index == tient: _lever(e.position)
		elif e.index == doigt: tete = Vector2(clampf(tete.x + e.relative.x * 0.005, -2.6, 2.6), clampf(tete.y - e.relative.y * 0.003, -0.35, 0.5))
		get_viewport().set_input_as_handled()

## --- l'ecran ---
func _b(r: Rect2, c: Color, ray: float, bord := Color.TRANSPARENT, e := 0) -> void: draw_style_box(P.boite(c, int(ray), bord, e), r)
func _t(p: Vector2, t: String, n: float, c: Color, gras := 1, centre := true) -> void:
	var po: Font = [P.F4, P.F6, P.F7, P.M8][gras]
	var l := po.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, roundi(n))
	draw_string(po, Vector2(p.x - (l.x * 0.5 if centre else 0.0), p.y + n * 0.36), t, HORIZONTAL_ALIGNMENT_LEFT, -1, roundi(n), c)
func _cadran(c: Vector2, r: float, val: float, mx: float, pas: float, t: String, borne := -1.0) -> void:
	var vap := _vapeur()
	var fo := Color("fbf4e0") if vap or f().get("y", 1900) < 1950 else Color("17231f")
	var tx := ENCRE if vap or f().get("y", 1900) < 1950 else CREME
	draw_circle(c, r, ENCRE, true, -1, true)
	draw_circle(c, r - 2, Color("d9a63f") if vap else Color("b9c2bd"), true, -1, true)
	draw_circle(c, r - 6, fo, true, -1, true)
	var n := roundi(mx / pas)
	for i in n * 2 + 1:
		var a := deg_to_rad(-225.0 + 270.0 * i / (n * 2.0))
		var d := Vector2(cos(a), sin(a))
		draw_line(c + d * (r - 9), c + d * (r - (13 if i % 2 else 17)), tx, 1.2 if i % 2 else 2.0, true)
		if i % 2 == 0 and (n < 9 or i % 4 == 0): _t(c + d * (r - 25), str(roundi(i / 2.0 * pas)), 10, tx)
	if borne > 0.0:
		var a := deg_to_rad(-225.0 + 270.0 * clampf(borne / mx, 0, 1))
		draw_line(c + Vector2(cos(a), sin(a)) * (r - 7), c + Vector2(cos(a), sin(a)) * (r - 19), ROUGE, 4.0, true)
	var a := deg_to_rad(-225.0 + 270.0 * clampf(val / mx, 0, 1))
	var d := Vector2(cos(a), sin(a))
	draw_line(c - d * 7, c + d * (r - 21), ROUGE, 3.2, true)
	draw_circle(c, 5, tx, true, -1, true)
	_t(c + Vector2(0, r * 0.52), t, 10, tx)

const Icones := preload("res://icones.gd")
func _draw() -> void:
	zones.clear()
	if jeu.mode != "poste" or v.is_empty(): return
	var L := size.x; var H := size.y
	# gaucher : la manette passe a gauche, les boutons ronds a droite
	var gau: bool = jeu.partie.reglage("main", "d") == "g"
	var W := w()
	var route: bool = W.get("etat", "") == "route"
	var kmh := vitesse() * 3.6
	# le tableau de bord : une seule planche aux bouts ronds
	var c3: bool = cab != null and is_instance_valid(cab) and not dehors
	if not dehors and not c3:
		var bo := Color("5b3a22") if _vapeur() else Color("2c3b40") if f().get("y", 1900) >= 1950 else Color("6b4a2f")
		_b(Rect2(-20, H - 62, L + 40, 100), ENCRE, 40)
		_b(Rect2(-20, H - 58, L + 40, 100), bo, 38)
		draw_line(Vector2(20, H - 50), Vector2(L - 20, H - 50), Color(1, 1, 1, 0.10), 4.0, true)
	var mx := ceilf((_vmax() * 3.6 + 5.0) / 20.0) * 20.0 if _vmax() > 12.0 else 40.0
	if c3:
		_b(Rect2(L * 0.5 - 52, H - 36, 104, 28), Color(VERT, 0.85), 14)
		_t(Vector2(L * 0.5, H - 22), "%d km/h" % roundi(kmh), 15, CREME)
	else: _cadran(Vector2(L * 0.5, H - 64), 58, kmh, mx, 40.0 if mx > 200.0 else 20.0 if mx > 60.0 else 10.0, "km/h", rond(lim) if route and fer() else -1.0)
	pousse = lerpf(pousse, (-lev * 1.7 if lev < 0 else 0.0 if route else 3.5), 0.2)
	if fer() and not c3:
		_cadran(Vector2(L * 0.5 - 104, H - 46), 41, pousse, 6.0, 2.0, "frein")
		_cadran(Vector2(L * 0.5 + 104, H - 46), 41, 12.5 - maxi(0, lev) * 0.8 if _vapeur() else 1.2 + maxi(0, lev) * 3.8, 16.0, 4.0, "bar" if _vapeur() else "A ×100")
	# prochain arret
	var l: Dictionary = jeu.li.ligne(v.ligne)
	var B: Dictionary = jeu.li.arret(W.vers) if route else jeu.li.arret(l.arrets[int(v.k) % l.arrets.size()]) if l.size() else {}
	var y0 := 62.0 if jeu.partie.reglage("compteur", false) else 8.0
	_b(Rect2(L * 0.5 - 122, y0, 244, 52), VERT, 14, ENCRE, 2)
	_t(Vector2(L * 0.5, y0 + 14), P.court(B.get("nom", "Aucun arrêt")).left(30), 14, CREME, 2)
	var so: String = ("À l’arrêt : ouvre les portes" if reste <= portee() and kmh < 0.4 else loin(reste)) if route else ("Les voyageurs montent" if W.get("t", 0.0) > 0.5 else W.msg if W.get("msg", "") != "" and pret else "Prêt à partir")
	_t(Vector2(L * 0.5, y0 + 30), so + (", %d à bord" % int(v.q) if v.q >= 1.0 else ""), 12, Color("ccd6cc"), 0)
	_b(Rect2(L * 0.5 - 106, y0 + 40, 212, 5), Color(0, 0, 0, 0.35), 2)
	if route: _b(Rect2(L * 0.5 - 106, y0 + 40, maxf(5.0, 212.0 * clampf(1.0 - reste / d0, 0.0, 1.0)), 5), OR, 2)
	# a tres grande vitesse, plus de panneau au bord de la voie : le signal s'affiche en cabine
	var cabine: bool = route and fer() and W.get("vl", 0.0) * 3.6 > 220.0 and _vmax() * 3.6 > 200.0
	if cabine:
		var z := Rect2(L * 0.5 + 132, y0 - 3, 146, 60)
		_b(z, ENCRE, 12, Color("3c5049"), 2)
		var trop: bool = kmh > rond(lim) + 5
		_t(z.position + Vector2(14, 13), "Signal en cabine", 10.5, Color("ccd6cc"), 0, false)
		_t(z.position + Vector2(14, 30), str(rond(lim)), 20, ROUGE if trop else Color("5fd07f"), 2, false)
		_t(z.position + Vector2(14, 47), "puis %d dans %s" % [rond(suiv[0]), loin(suiv[1])] if suiv.size() else "voie libre", 10.5, CREME, 0, false)
	# limite de vitesse, comme sur un vrai panneau
	if route and fer() and not cabine:
		var c := Vector2(L * 0.5 + 154, y0 + 26)
		var trop: bool = kmh > rond(lim) + 5
		draw_circle(c, 25, ENCRE, true, -1, true)
		draw_circle(c, 23, ROUGE if trop else CREME, true, -1, true)
		draw_arc(c, 19, 0, TAU, 40, ROUGE if not trop else CREME, 4, true)
		_t(c, str(rond(lim)), 16, ENCRE if not trop else CREME, 2)
	# conseil du moment
	var co := ""; var mal := false
	if route:
		if urg2 == 1: co = "Freinage d’urgence"; mal = true
		elif urg2 == 2: co = "Trop vite : freinage automatique"; mal = true
		elif fer() and kmh > rond(lim) + 5: co = "Trop vite, ralentis"; mal = true
		elif devant > 0.0 and devant < (900.0 if fer() else 30.0) and vitesse() > 0.5: co = ("Train devant à " if fer() else "Véhicule devant à ") + loin(devant)
		elif reste < vitesse() * vitesse() / (2.0 * (0.6 if fer() else 1.4)) + (60.0 if fer() else 18.0) and reste > portee() and vitesse() > 2.0: co = "Freine pour la gare" if fer() else "Freine pour l’arrêt"
		elif not cabine and suiv.size() and suiv[1] < vitesse() * 22.0 + 80.0: co = "%d km/h dans %s" % [rond(suiv[0]), loin(suiv[1])]
	if co:
		var la := P.F6.get_string_size(co, HORIZONTAL_ALIGNMENT_LEFT, -1, 14).x + 32
		_b(Rect2(L * 0.5 - la * 0.5, y0 + 60, la, 30), ROUGE if mal else CREME, 15, ENCRE, 2)
		_t(Vector2(L * 0.5, y0 + 75), co, 14, CREME if mal else ENCRE)
	if msg[2] > 0.0 and msg[0] != "":
		var la := maxf(P.F7.get_string_size(msg[0], HORIZONTAL_ALIGNMENT_LEFT, -1, 16).x, P.F4.get_string_size(msg[1], HORIZONTAL_ALIGNMENT_LEFT, -1, 13).x) + 40
		var y := maxf(H * 0.36, y0 + 98)
		_b(Rect2(L * 0.5 - la * 0.5, y, la, 54 if msg[1] else 34), CREME, 14, ENCRE, 2)
		_t(Vector2(L * 0.5, y + 18), msg[0], 16, ENCRE, 2)
		if msg[1]: _t(Vector2(L * 0.5, y + 38), msg[1], 13, Color("56605b"), 0)
	# boutons ronds, memes places que dans l'auto
	zones.quitter = Rect2(12, 2, 52, 52)
	Icones.bouton(self, Vector2(38, 28), 21, VERT, "carte", CREME)
	var cv := Vector2(L - 38, 28)
	zones.vue = Rect2(cv - Vector2(24, 24), Vector2(48, 48))
	draw_circle(cv, 21, ENCRE, true, -1, true); draw_circle(cv, 19, VERT, true, -1, true)
	draw_arc(cv + Vector2(0, 7), 14, PI * 1.2, PI * 1.8, 16, CREME, 2.2, true)
	draw_arc(cv - Vector2(0, 7), 14, PI * 0.2, PI * 0.8, 16, CREME, 2.2, true)
	draw_circle(cv, 4, CREME, true, -1, true)
	var cs := Vector2(L - 134 if gau else 134, H - 44)
	zones.siffler = Rect2(cs - Vector2(32, 32), Vector2(64, 64))
	Icones.bouton(self, cs, 25, VERT, ("sifflet" if _vapeur() else "klaxon") if fer() else "klaxon" if f().y >= 1906 else "cloche", CREME)
	# le coup de poing rouge : tout le monde s'accroche
	if route and kmh > 1.0:
		var cu := Vector2(180 if gau else L - 180, H - 46)
		zones.urgence = Rect2(cu - Vector2(32, 32), Vector2(64, 64))
		draw_circle(cu, 28, ENCRE, true, -1, true); draw_circle(cu, 25.5, Color("e2b04a"), true, -1, true)
		draw_circle(cu + Vector2(0, 1.5), 20, Color("7d1c10"), true, -1, true); draw_circle(cu - Vector2(0, 1.0 if not secours else -1.0), 19, ROUGE, true, -1, true)
		draw_arc(cu - Vector2(0, 2), 13, PI * 1.15, PI * 1.6, 12, Color(1, 1, 1, 0.45), 3.0, true)
		Icones.dessiner(self, "urgence", cu, 1.0, CREME)
	var cp := Vector2(L - 58 if gau else 58, H - 56)
	zones.portes = Rect2(cp - Vector2(42, 42), Vector2(84, 84))
	var ok: bool = (W.get("t", 0.0) <= 0.5 and not pret) if not route else reste <= portee() and kmh < 0.4
	# en pleine voie, ce bouton ne sert a rien : il n'arrive qu'a l'approche de l'arret
	if route and reste > (400.0 if fer() else 90.0): zones.erase("portes")
	else:
		Icones.bouton(self, cp, 36, OR if ok else VERT, "portes" if route else "partir", ENCRE if ok else CREME, ok)
	# la manette : on la glisse, elle reste ou on la laisse
	var r := Rect2(28 if gau else L - 78, H - 262, 50, 232)
	zones.levier = r
	_b(r.grow(5), ENCRE, 30)
	_b(r.grow(3), VERT, 28)
	var mi := r.position.y + 14.0 + (r.size.y - 28.0) * 0.5
	var pa_ := (r.size.y - 28.0) / 6.0
	for i in 7:
		var y := r.position.y + 14.0 + pa_ * i
		draw_line(Vector2(r.position.x + 12, y), Vector2(r.end.x - 12, y), GAZ if i < 3 else ROUGE if i > 3 else CREME, 5.0 if i != 3 else 3.0, true)
	var yl := mi - lev * pa_
	_b(Rect2(r.position.x - 10, yl - 16, r.size.x + 20, 32), ENCRE, 16)
	_b(Rect2(r.position.x - 8, yl - 14, r.size.x + 16, 28), GAZ if lev > 0 else ROUGE if lev < 0 else CREME, 14)
	_t(Vector2(r.get_center().x, yl), str(absi(lev)) if lev else "N", 15, CREME if lev else ENCRE, 2)
