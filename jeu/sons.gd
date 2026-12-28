extends Node
## Sons d'origine : boutons, alertes, ambiance du lieu et vehicules proches.
var jeu: Node3D
var pris := {}
var voix: Array[AudioStreamPlayer] = []
var nappes := {}
var t_a := 0.0
var t_b := 3.0
const VOL := {"click": 0.05, "build": 0.09, "cash": 0.06, "win": 0.08, "event": 0.08, "level": 0.1, "fanfare": 0.09, "cloche": 0.03, "vapeur": 0.05, "tgv": 0.07, "tonnerre": 0.12, "bourdon": 0.05}

func _ready() -> void:
	for i in 6:
		var p := AudioStreamPlayer.new()
		add_child(p)
		voix.append(p)
	for k in ["vent", "mer", "ville", "foule", "pluie", "cigale"]:
		var p := AudioStreamPlayer.new()
		var s: AudioStreamWAV = load("res://sons/n_%s.wav" % k)
		s.loop_mode = AudioStreamWAV.LOOP_FORWARD
		s.loop_end = 22050 * 4
		p.stream = s
		p.volume_linear = 0.0
		add_child(p)
		nappes[k] = p
	_boucle("roule", "n_roule", 22050 * 2)
	_boucle("air", "n_vent", 22050 * 4)

## --- au volant : moteur, pneus et vent ---
var mot := ""
var tour := 0.0
var rap := 1
func _conduite(dt: float) -> void:
	var a = jeu.auto if jeu.mode == "auto" and jeu.auto and is_instance_valid(jeu.auto) else jeu.poste if jeu.mode == "poste" else null
	var on: bool = a != null and jeu.partie.reglage("moteur", true)
	if not on:
		for k in ["roule", "air", "pneu", mot, train]: if k and nappes.has(k): _nappe(k, 0.0)
		return
	if a == jeu.poste and jeu.poste.fer(): _rail(dt); return
	if train and nappes.has(train): _nappe(train, 0.0)
	var y: int = a.fiche.get("y", 1990)
	var k := "m_lourd" if a.fiche.get("lourd", false) else "m_ancien" if y < 1930 else "m_sport" if a.fiche.get("v", 150) > 195 else "m_petit"
	if k != mot:
		mot = k          # l'ancien moteur s'eteint en fondu (_fondre)
		if not k in MOTEURS: MOTEURS.append(k)
		if not nappes.has(k): _boucle(k, k, 22050)
	var v: float = absf(a.vitesse())
	# boite de vitesses : le regime monte, retombe au changement
	var n := 3 if y < 1950 else 4 if y < 1985 else 5
	var r := v / maxf(a.vmax, 1.0) * n
	var main: bool = a == jeu.auto
	if main and a.clac:
		a.clac = false
		if a.rapport > 1: jouer("clac", "moteur", 0.7)
	if main: rap = a.rapport
	elif r > rap and rap < n: rap += 1
	elif r < rap - 1.25 and rap > 1: rap -= 1
	var reg: float = minf(1.0, a.regime()) if main else clampf(v / maxf(a.vmax, 1.0) * n / rap, 0.0, 1.0)
	tour = lerpf(tour, maxf(reg, a.gaz * 0.25 if v < 1.5 else 0.0), 1.0 - exp(-7.0 * dt))
	nappes[k].pitch_scale = 0.75 + tour * 1.55
	var dehors := 1.0 if not jeu.vue_int else 0.7
	_nappe(k, (0.055 + 0.075 * a.gaz + 0.03 * tour) * dehors)
	if main:
		if not nappes.has("pneu"): _boucle("pneu", "n_pneu", 44100)
		var gl: float = jeu.glisse.force if jeu.glisse and is_instance_valid(jeu.glisse) else 0.0
		_nappe("pneu", 0.085 * gl)
		nappes["pneu"].pitch_scale = 0.86 + 0.22 * gl
	_nappe("roule", (0.10 + (0.10 * a.rugueux if main else 0.0)) * clampf(v / 32.0, 0.0, 1.0))
	nappes["roule"].pitch_scale = 0.8 + minf(v / 50.0, 0.6)
	_nappe("air", 0.09 * pow(clampf(v / 45.0, 0.0, 1.0), 2.0))

## --- aux commandes d'un train : chaque famille a sa voix ---
var train := ""
var chemin := 0.0           # metres depuis le dernier coup d'echappement
var joint := 0.0            # metres depuis le dernier joint de rail
var coups: AudioStreamPlayer
var tacs: AudioStreamPlayer
func _coup(f: String) -> AudioStreamPlayer:
	var p := AudioStreamPlayer.new()
	p.stream = load("res://sons/%s.wav" % f)
	p.max_polyphony = 4
	add_child(p)
	return p
func _rail(dt: float) -> void:
	var po: Control = jeu.poste
	if mot and nappes.has(mot): _nappe(mot, 0.0)
	var k: String = {"vapeur": "t_galop", "tgv": "t_tgv", "turbine": "t_turbine", "elec": "t_elec"}.get(po.famille(), "t_diesel")
	if k != train:
		train = k
		if not k in MOTEURS: MOTEURS.append(k)
		if not nappes.has(k): _boucle(k, k, 22050)
	if coups == null: coups = _coup("t_pouf"); tacs = _coup("t_joint")
	var v: float = absf(po.vitesse())
	var x: float = v / maxf(po.vmax, 1.0)
	var fort := 1.0 if po.dehors else 0.75
	var g: float = po.gaz
	match train:
		"t_galop":
			# quatre coups par tour de roue ; trop vite pour les compter, ils deviennent un galop
			var rythme := v / 1.55
			chemin += v * dt
			if chemin > 1.55:
				chemin = fmod(chemin, 1.55)
				if rythme < 8.0:
					coups.pitch_scale = randf_range(0.94, 1.06)
					coups.volume_linear = (0.10 + 0.24 * g) * fort
					coups.play()
			_nappe(train, (0.05 + 0.10 * g) * fort if rythme >= 8.0 else 0.0)
			nappes[train].pitch_scale = clampf(rythme / 9.0, 0.85, 1.7)
		"t_diesel":
			tour = lerpf(tour, 0.25 * x + 0.75 * g, 1.0 - exp(-1.6 * dt))
			nappes[train].pitch_scale = 0.72 + 0.75 * tour
			_nappe(train, (0.06 + 0.08 * tour) * fort)
		"t_turbine":
			tour = lerpf(tour, 0.35 * x + 0.65 * g, 1.0 - exp(-0.9 * dt))
			nappes[train].pitch_scale = 0.60 + 0.62 * tour
			_nappe(train, (0.045 + 0.07 * tour) * fort)
		"t_tgv":
			nappes[train].pitch_scale = 0.55 + 0.75 * x
			_nappe(train, (0.012 + 0.11 * x) * fort)
		_:
			nappes[train].pitch_scale = 0.60 + 1.15 * x
			_nappe(train, (0.02 + 0.05 * x + 0.05 * g) * fort)
	# la voie en longs rails soudes ne claque plus
	joint += v * dt
	if joint > 18.0:
		joint = fmod(joint, 18.0)
		if v > 1.0 and po.famille() != "tgv" and jeu.partie.an() < 1975:
			tacs.pitch_scale = clampf(0.85 + v / 90.0, 0.85, 1.25)
			tacs.volume_linear = 0.10 + 0.10 * x
			tacs.play()
	_nappe("roule", 0.09 * clampf(v / 32.0, 0.0, 1.0))
	nappes["roule"].pitch_scale = 0.75 + minf(v / 70.0, 0.6)
	_nappe("air", 0.09 * pow(clampf(v / 60.0, 0.0, 1.0), 2.0))

func _boucle(nom: String, f: String, n: int) -> void:
	var p := AudioStreamPlayer.new()
	var s: AudioStreamWAV = load("res://sons/%s.wav" % f)
	s.loop_mode = AudioStreamWAV.LOOP_FORWARD
	s.loop_end = n
	p.stream = s
	p.volume_linear = 0.0
	add_child(p)
	nappes[nom] = p

func _vers(q: Array) -> void: jouer(q[0], "sveh", q[1])
func jouer(k: String, genre := "son", fort := 1.0) -> void:
	if not jeu.partie.reglage(genre, true): return
	if not pris.has(k): pris[k] = load("res://sons/%s.wav" % k)
	for p in voix:
		if p.playing: continue
		p.stream = pris[k]
		p.volume_linear = VOL.get(k, 0.025) * 2.5 * fort
		p.play()
		return

## l'avertisseur : il sonne tant que le doigt appuie, et au moins le temps d'un vrai coup
const AVERTISSEURS := {"h_tgv": [12127, 34177], "h_loco": [6615, 28665], "h_autorail": [6615, 28665], "h_vapeur": [12127, 34177], "h_bus": [3969, 26019], "h_auto": [2646, 24696], "h_tram": [2205, 24255], "h_poire": [0, 0], "h_gong": [0, 0]}
var corne: AudioStreamPlayer
var corne_t := 0.0
var corne_on := false
func avertir(k: String) -> void:
	if not jeu.partie.reglage("moteur", true): return
	if corne == null:
		corne = AudioStreamPlayer.new()
		add_child(corne)
	if not pris.has(k):
		var s: AudioStreamWAV = load("res://sons/%s.wav" % k)
		var b: Array = AVERTISSEURS[k]
		if b[1] > 0:
			s.loop_mode = AudioStreamWAV.LOOP_FORWARD
			s.loop_begin = b[0]; s.loop_end = b[1]
		pris[k] = s
	corne.stream = pris[k]
	corne.volume_linear = 0.42 if k in ["h_tgv", "h_loco", "h_autorail", "h_vapeur"] else 0.30
	corne.play()
	corne_on = true
	corne_t = 0.0
func taire() -> void: corne_on = false
func _corne(dt: float) -> void:
	if corne == null or not corne.playing: return
	corne_t += dt
	if AVERTISSEURS.has("h_poire") and corne.stream.loop_mode == AudioStreamWAV.LOOP_DISABLED: return
	# relache trop vite, il finit quand meme son coup
	if not corne_on and corne_t > 0.55:
		corne.volume_linear = move_toward(corne.volume_linear, 0.0, dt * 4.0)
		if corne.volume_linear <= 0.005: corne.stop()
	elif corne_t > 6.0: corne_on = false

func _nappe(k: String, v: float) -> void:
	var p: AudioStreamPlayer = nappes[k]
	p.volume_linear = lerpf(p.volume_linear, v * 2.0, 0.35)
	if p.volume_linear < 0.002:
		if p.playing: p.stop()
	elif not p.playing: p.play()

## rien ne se coupe net : un moteur qui n'est plus le tien baisse jusqu'au silence
var MOTEURS := []
func _fondre() -> void:
	for k in MOTEURS: if k != mot and k != train and nappes.has(k) and nappes[k].playing: _nappe(k, 0.0)
func _process(dt: float) -> void:
	_conduite(dt)
	_fondre()
	_corne(dt)
	t_a += dt
	t_b -= dt
	if t_a < 0.25: return
	t_a = 0.0
	var A: float = 1.0 if jeu.partie.en_jeu and jeu.partie.reglage("amb", true) else 0.0
	var c: Vector3 = jeu.cible if jeu.mode == "carte" else jeu.cam.position
	var d: float = jeu.dist if jeu.mode == "carte" else 60.0
	var pr := maxf(0.0, 1.0 - d / 2600.0)
	var li: Node3D = jeu.li
	var bd := 1e9; var t := {}
	for v in li.villes:
		var q: float = Vector2(v.x - c.x, v.z - c.z).length() / v.Rs
		if q < bd: bd = q; t = v
	var ville := maxf(0.0, 1.15 - bd) * pr * (1.0 if t.rang <= 1 else 0.7 if t.rang == 2 else 0.35)
	var mer := 0.0; var mont := 0.0
	if li.rail.pret and pr > 0.0:
		var n := 0
		for i in 8:
			if li.rail.haut(c.x + cos(i * PI / 4) * 200.0, c.z + sin(i * PI / 4) * 200.0) < 0.3: n += 1
		mer = n / 8.0 * pr
		mont = clampf((li.rail.haut(c.x, c.z) - 120.0) / 260.0, 0, 1)
	var camp := maxf(0.0, 1.0 - ville * 1.6 - mer) * pr
	var gare := false
	if d < 700.0:
		for g in jeu.partie.g.get("gares", []): if Vector2(g.x - c.x, g.z - c.z).length() < 260.0: gare = true
	var an: int = jeu.partie.an() if jeu.partie.en_jeu else 1900
	_nappe("vent", (0.05 * mont + 0.03 * minf(1.0, d / 5000.0)) * A)
	_nappe("mer", 0.16 * minf(1.0, mer * 2.0) * A)
	_nappe("ville", 0.09 * ville * (0.6 if an < 1930 else 1.0) * A)
	_nappe("foule", ((0.028 if gare else 0.0) + 0.014 * ville) * A)
	# la pluie s'entend, et les cigales chantent l'ete en Provence
	var me: String = jeu.partie.g.get("meteo", "clair") if jeu.partie.en_jeu and jeu.partie.reglage("meteo", true) else "clair"
	_nappe("pluie", (0.10 if me == "orage" else 0.07 if me == "pluie" else 0.0) * maxf(0.35, pr) * lerpf(0.25, 1.0, jeu.temps.ouvert) * A)
	var mo: int = int(jeu.partie.g.get("mois", 0)) % 12
	var sud: bool = String(t.get("reg", "")) in ["pro", "azu"]
	_nappe("cigale", 0.035 * camp * (1.0 - mont) * A if sud and mo in [5, 6, 7, 8] and me in ["clair", "nuages"] else 0.0)
	if t_b > 0.0 or not jeu.partie.en_jeu: return
	t_b = 2.2 + randf() * 4.0
	var Q := []
	if A > 0.0:
		if camp > 0.25: Q.append_array(["oiseau", "oiseau2", "oiseau"])
		if camp > 0.15 and randf() < 0.35: Q.append("cloche")
		if mer > 0.25: Q.append_array(["mouette", "mouette"])
		if mont > 0.45: Q.append("sonnaille")
		if me == "orage": Q.append_array(["tonnerre", "tonnerre"])
		if bd < 0.5 and pr > 0.5 and String(t.nom) in ["Le Puy-en-Velay", "Reims", "Chartres", "Rouen", "Paris", "Lyon"]: Q.append("bourdon")
		if gare: Q.append("annonce")
		if ville > 0.25:
			Q.append_array(["sabots", "sabots", "trompe"] if an < 1925 else ["klaxon", "klaxon"])
			if an >= 1955 and randf() < 0.3: Q.append("sirene")
	var V := []
	if jeu.partie.reglage("sveh", true) and d < 900.0:
		for v in jeu.partie.g.vehicules:
			var w: Dictionary = li.vif.get(v.id, {})
			if w.get("sp", 0.0) < 2.0: continue
			var p: Array = li.position_de(v)
			if p.is_empty(): continue
			var ec: float = Vector2(p[0].x - c.x, p[0].z - c.z).length()
			if ec > 380.0: continue
			var fo := pow(1.0 - ec / 420.0, 1.5) * clampf(1.15 - d / 900.0, 0.25, 1.0)
			var m: String = li.fiches[v.v].get("mod", "")
			if v.has("cons"): V.append(["tgv" if m.begins_with("tgv") else "vapeur" if m.begins_with("steam") else "diesel", fo])
			elif String(v.v).begins_with("tram") or m.begins_with("tram"): V.append(["tram", fo])
	if V.size() and (Q.is_empty() or randf() < 0.45): _vers(V.pick_random())
	elif Q.size(): jouer(Q.pick_random(), "amb", clampf(pr * 1.15, 0.2, 1.0))          # de haut, on entend moins
