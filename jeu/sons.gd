extends Node
## Sons d'origine : boutons, alertes, ambiance du lieu et vehicules proches.
var jeu: Node3D
var pris := {}
var voix: Array[AudioStreamPlayer] = []
var nappes := {}
var t_a := 0.0
var t_b := 3.0
const VOL := {"click": 0.05, "build": 0.09, "cash": 0.06, "win": 0.08, "event": 0.08, "level": 0.1, "fanfare": 0.09, "cloche": 0.03, "vapeur": 0.05, "tgv": 0.07}

func _ready() -> void:
	for i in 6:
		var p := AudioStreamPlayer.new()
		add_child(p)
		voix.append(p)
	for k in ["vent", "mer", "ville", "foule"]:
		var p := AudioStreamPlayer.new()
		var s: AudioStreamWAV = load("res://sons/n_%s.wav" % k)
		s.loop_mode = AudioStreamWAV.LOOP_FORWARD
		s.loop_end = 22050 * 4
		p.stream = s
		p.volume_linear = 0.0
		add_child(p)
		nappes[k] = p

func jouer(k: String, genre := "son") -> void:
	if not jeu.partie.reglage(genre, true): return
	if not pris.has(k): pris[k] = load("res://sons/%s.wav" % k)
	for p in voix:
		if p.playing: continue
		p.stream = pris[k]
		p.volume_linear = VOL.get(k, 0.025) * 2.5
		p.play()
		return

func _nappe(k: String, v: float) -> void:
	var p: AudioStreamPlayer = nappes[k]
	p.volume_linear = lerpf(p.volume_linear, v * 2.0, 0.35)
	if p.volume_linear < 0.002:
		if p.playing: p.stop()
	elif not p.playing: p.play()

func _process(dt: float) -> void:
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
	if t_b > 0.0 or not jeu.partie.en_jeu: return
	t_b = 2.2 + randf() * 4.0
	var Q := []
	if A > 0.0:
		if camp > 0.25: Q.append_array(["oiseau", "oiseau2", "oiseau"])
		if camp > 0.15 and randf() < 0.35: Q.append("cloche")
		if mer > 0.25: Q.append_array(["mouette", "mouette"])
		if mont > 0.45: Q.append("sonnaille")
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
			if p.is_empty() or Vector2(p[0].x - c.x, p[0].z - c.z).length() > 380.0: continue
			var m: String = li.fiches[v.v].get("mod", "")
			if v.has("cons"): V.append("tgv" if m.begins_with("tgv") else "vapeur" if m.begins_with("steam") else "diesel")
			elif String(v.v).begins_with("tram") or m.begins_with("tram"): V.append("tram")
	if V.size() and (Q.is_empty() or randf() < 0.45): jouer(V.pick_random(), "sveh")
	elif Q.size(): jouer(Q.pick_random(), "amb")
