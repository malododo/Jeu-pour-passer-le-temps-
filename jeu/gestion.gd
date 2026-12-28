extends Node
## Personnel, energie, revisions, pannes, etoiles des lignes et plan de sauvetage.
const P := preload("res://pieces.gd")
var jeu: Node3D
var li: Node3D
var pa: Node
var hz := RandomNumberGenerator.new()

func _ready() -> void: pa.nouveau_mois.connect(mois)
func d() -> Dictionary:
	if not pa.g.has("ges"): pa.g.ges = {"sal": 1, "ent": 1, "moral": 60.0, "greve": 0, "bas": 0, "rouge": 0, "pannes": 0}
	return pa.g.ges

## --- ce que coutent les gens, l'energie et l'atelier ---
const SAL := [0.85, 1.0, 1.18]
const ENT := [0.7, 1.0, 1.4]
## prix du charbon et du petrole, 1 en temps normal ; l'electricite n'en suit que le tiers
const ENERGIE := [[1900, 1.0], [1914, 1.0], [1917, 1.8], [1921, 1.35], [1927, 1.0], [1938, 1.05], [1941, 1.7], [1947, 1.4], [1954, 1.0], [1972, 0.9], [1974, 1.7], [1978, 1.45], [1980, 2.1], [1984, 1.8], [1987, 1.15], [1999, 1.0], [2008, 1.6], [2070, 1.6]]
## les gens gagnent mieux leur vie : le prix du billet suit, comme les salaires et le prix des autobus
const VIE := [[1900, 1.0], [1950, 1.0], [1958, 1.08], [1965, 1.18], [1972, 1.32], [1980, 1.58], [1990, 1.66], [2000, 1.74], [2025, 1.9]]
func niveau_de_vie() -> float:
	var a: float = 1900.0 + pa.g.mois / 12.0
	for i in range(1, VIE.size()):
		if a <= VIE[i][0]: return lerpf(VIE[i - 1][1], VIE[i][1], (a - VIE[i - 1][0]) / float(VIE[i][0] - VIE[i - 1][0]))
	return 1.9
func indice() -> float:
	var a: float = 1900.0 + pa.g.mois / 12.0
	for i in range(1, ENERGIE.size()):
		if a <= ENERGIE[i][0]: return lerpf(ENERGIE[i - 1][1], ENERGIE[i][1], (a - ENERGIE[i - 1][0]) / float(ENERGIE[i][0] - ENERGIE[i - 1][0]))
	return 1.6
func electrique(v: Dictionary) -> bool:
	if v.has("cons"): return li.rail.infos(v.cons).elec
	var f: Dictionary = li.fiches[v.v]
	return f.get("elec", false) or f.get("m", "") == "metro" or jeu.panneaux._famille(f) in ["Trams", "Trolleys"] and int(f.y) >= 1895
func energie(v: Dictionary) -> float:
	var i := indice()
	return 1.0 + (i - 1.0) * 0.33 if electrique(v) else i
func salaires() -> float: return SAL[int(d().sal)]
func atelier() -> float: return ENT[int(d().ent)]
## un personnel content accueille mieux ; mecontent, il traine
func service() -> float: return 0.88 + 0.2 * d().moral / 100.0
func greve() -> bool: return int(d().greve) > 0

static func impot(b: float) -> float: return roundf((0.30 * maxf(0.0, minf(b, 6e6) - 1.5e6) + 0.50 * maxf(0.0, b - 6e6)) / 100.0) * 100.0
func mois() -> void:
	var g: Dictionary = pa.g
	var o := d()
	var but: float = [22.0, 62.0, 90.0][int(o.sal)] - (12.0 if g.argent > 3e6 and int(o.sal) == 1 else 0.0)
	o.moral = move_toward(o.moral, but, 1.6)
	if int(o.greve) > 0:
		o.greve = int(o.greve) - 1
		if int(o.greve) == 0: pa.notifier("La grève est finie. Pense aux salaires.", "bon"); o.moral = maxf(o.moral, 45.0)
	elif o.moral < 30.0 and g.vehicules.size() >= 3:
		o.bas = int(o.bas) + 1
		if int(o.bas) == 3: pa.notifier("Le personnel gronde : les salaires sont trop bas.", "mal")
		if int(o.bas) >= 9 and hz.randf() < 0.25:
			o.greve = 2
			o.bas = 0
			pa.notifier("Grève : les recettes baissent de 40 % pendant deux mois.", "mal")
	else: o.bas = 0
	# les pannes : rares sur un vehicule jeune et bien revise
	for v in g.vehicules:
		if v.has("cons") or not li.vif.has(v.id): continue
		var a: float = maxf(0.0, pa.an() - int(v.an))
		var p: float = (0.004 + 0.0016 * a) * [2.0, 1.0, 0.45][int(o.ent)]
		if hz.randf() < p and li.vif[v.id].get("etat", "") == "route":
			li.vif[v.id].panne = 16.0
			v.pannes = int(v.get("pannes", 0)) + 1
			o.pannes = int(o.pannes) + 1
			pa.payer(roundf(li.fiches[v.v].p * 0.015 / 10.0) * 10.0, "vmaint")
			if int(o.pannes) <= 2: pa.notifier("%s est en panne. Des révisions plus poussées en évitent la moitié." % v.nom, "mal")
	var an0 := int(g.mois) % 12 == 0
	# un tres gros benefice est impose, par tranches : une petite compagnie ne paie rien
	if an0 and pa.an() >= 1917 and not pa.admin():
		var im := impot(pa.somme(g.an_avant.plus) - pa.somme(g.an_avant.moins))
		if im > 0.0:
			pa.payer(im, "tax")
			pa.notifier("Impôts sur le bénéfice de %d : %s. Rien en dessous de 1,5 million." % [pa.an() - 1, P.eur(im)])
	for k in [1914, 1974, 1980]: if an0 and pa.an() == k: pa.notifier({1914: "La guerre fait monter le prix du charbon.", 1974: "Choc pétrolier : le gazole coûte presque deux fois plus cher.", 1980: "Deuxième choc pétrolier : l’électricité devient intéressante."}[k], "mal")
	_reputations()
	# caisse vide : on previent, puis la banque propose un plan
	if g.argent < 0.0:
		o.rouge = int(o.rouge) + 1
		if int(o.rouge) == 1: pa.notifier("La caisse est vide. Tu as douze mois pour redresser la compagnie.", "mal")
		if int(o.rouge) in [3, 6, 9] and jeu.mode == "carte" and not jeu.cadre.visible: jeu.panneaux.ouvrir("sauvetage")
		if int(o.rouge) >= 12 and jeu.mode == "carte": jeu.panneaux.ouvrir("faillite")
	elif int(o.rouge) > 0:
		o.rouge = 0
		pa.notifier("La compagnie est sauvée : la caisse est de nouveau pleine.", "bon")

## la ligne qui perd le plus, celle que la banque veut bien reprendre
func pire_ligne() -> Dictionary:
	var b := {}
	for l in pa.g.lignes: if li.vehicules_de(l.id).size() and (b.is_empty() or l.gain < b.gain): b = l
	return b
func prix_ligne(l: Dictionary) -> float:
	var s := 20000.0
	for v in li.vehicules_de(l.id): s += (li.rail.infos(v.cons).prix if v.has("cons") else li.fiches[v.v].p) * 0.6
	return roundf(s / 1000.0) * 1000.0
func ceder(l: Dictionary) -> void:
	var p := prix_ligne(l)
	li.supprimer_ligne(l)
	pa.gagner(p, "other")

## --- trois etoiles : remplissage, ponctualite, satisfaction ---
func etoiles(l: Dictionary) -> Array:
	var vs: Array = li.vehicules_de(l.id)
	if vs.is_empty(): return [false, false, false]
	var q := 0.0; var cap := 0.0; var gene := false
	for v in vs:
		q += maxf(v.q, v.get("mvt", 0.0)); cap += li.cap_de(v)
		if String(li.vif.get(v.id, {}).get("msg", "")) != "" or li.vif.get(v.id, {}).get("panne", 0.0) > 0.0: gene = true
	var r: Dictionary = li.rythme(l)
	var perd := 0.0; var pop := 0.0
	for i in l.arrets:
		var a: Dictionary = li.arret(i)
		if a.is_empty(): continue
		perd += a.get("perdus", 0.0)
		pop += maxf(1.0, li.places(a))
	return [q / maxf(1.0, cap) > 0.45, r.att < (30.0 if vs[0].has("cons") else 14.0) and not gene, perd < pop * 0.25 and d().moral > 40.0]

## --- la prevision avant l'achat : ce qu'une ligne de bus devrait rapporter en un an ---
func prevoir(p: Dictionary, n := 1) -> Dictionary:
	var S := []
	for s in p.S: S.append(Vector2(s.p.x, s.p.z) if s.has("p") else Vector2(s.x, s.z))
	var f: Dictionary = li.fiches[p.v]
	var k: int = S.size()
	if k < 2: return {}
	var boucle: bool = p.get("a", -1) == p.get("b", -2) and k > 3
	var L := 0.0
	var droit := 0.0          # a vol d'oiseau : c'est lui qui fait le prix du billet
	for i in range(1, k + (1 if boucle else 0)):
		var a_: Dictionary = p.S[i - 1]; var b_: Dictionary = p.S[i % k]; var d_: float = S[i - 1].distance_to(S[i % k])
		droit += d_
		# les vraies rues, avec leurs detours et leurs ponts
		var t_ := 0.0
		if a_.has("e") and b_.has("e") and a_.has("s") and b_.has("s"):
			var c_: PackedVector3Array = li.re.chemin(li._acc(a_), li._acc(b_))
			for q in range(1, c_.size()): t_ += c_[q].distance_to(c_[q - 1])
		L += t_ if t_ > d_ * 0.9 else d_ * 1.25
	droit /= float(k if boucle else k - 1)
	var seg := L / float(k if boucle else k - 1)
	var sp := maxf(3.0, f.vmax / 3.6 * 0.60)
	var tour := (L if boucle else L * 2.0) / sp + 8.0 * k * (1.0 if boucle else 2.0)
	var passages: float = pa.DUREE_MOIS / tour * n * (1.0 if boucle else 2.0)
	# en vrai : la vitesse de la fiche moins la meteo et les heures de pointe, et pour chaque arret la montee, le freinage et l'elan
	var spv := maxf(3.0, f.vmax / 3.6 * 0.88)
	var halte := 6.0 + spv * 0.6 + 5.0
	passages = pa.DUREE_MOIS / ((L if boucle else L * 2.0) / spv + halte * k * (1.0 if boucle else 2.0)) * n * (1.0 if boucle else 2.0)
	# qui habite a pied de chaque arret ; une maison entre deux arrets se partage, comme en jeu
	var H := []; var To := []; var P := {}; var T := {}
	var ry: Array = li.RAYON["route"]
	for i in S.size():
		var s: Vector2 = S[i]
		H.append(0.0)
		for gi in range(int((s.x - ry[1]) / 100.0), int((s.x + ry[1]) / 100.0) + 1):
			for gj in range(int((s.y - ry[1]) / 100.0), int((s.y + ry[1]) / 100.0) + 1):
				var g: int = gj * li.bat_gx + gi
				if g < 0 or g >= li.bat_d.size() - 1: continue
				for b in range(li.bat_d[g], li.bat_d[g + 1]):
					var m: float = li._marche(Vector2(li.bat[b * 6] - s.x, li.bat[b * 6 + 1] - s.y).length(), ry[0], ry[1])
					if m <= 0.0: continue
					if not P.has(b): P[b] = []
					P[b].append([i, m]); T[b] = T.get(b, 0.0) + m
		# les lieux celebres amenent leurs visiteurs
		var t := 0.0
		for m in li.sim.marques:
			if m[4] or absf(m[1] - s.x) > 600.0 or absf(m[2] - s.y) > 600.0 or Vector2(m[1] - s.x, m[2] - s.y).length() > 600.0: continue
			t += 400.0 if String(m[0]).get_slice("~", 0) in ["plage", "port", "cathedrale", "notredame", "tour_fer", "basilique", "chateau", "arenes", "opera", "abbaye"] else 120.0
		To.append(t + li.aeroport(s.x, s.y))
	for b in P:
		var cap: float = li.bat[b * 6 + 2] * li._bati(int(li.bat[b * 6 + 4]), li.bat[b * 6 + 5])
		for q in P[b]: H[q[0]] += cap * minf(1.0, T[b]) * q[1] / T[b]
	var c: Dictionary = li.sim.cargo.pax
	var di: Dictionary = li.sim.diff[int(pa.g.diff)]
	var kmh := droit / 1000.0 / ((seg / spv + spv * 0.6) / 3600.0)
	var billet: float = li.tarif(false) * (c.b + c.r * maxf(0.2, droit / 1000.0)) * (0.65 + 0.35 * minf(1.0, kmh / 60.0)) * di.rev * service()
	# l'attente entre deux passages, en minutes, et le temps a bord
	var att_ := (L * (1.0 if boucle else 2.0) / sp / 60.0 + k * 0.6 * (1.0 if boucle else 2.0)) / n
	var gain := 0.0
	for i in H.size():
		var va := 0.0
		for j in H.size():
			if i == j: continue
			var pas := posmod(j - i, k) if boucle else absi(j - i)
			var pied: float = S[i].distance_to(S[j]) * 1.25 / li.ALLURE_PIED / 60.0
			# trop court ou trop lent : ils y vont a pied
			va += (H[j] * 1.5 + To[j]) * clampf(1.3 - 0.4 * (att_ * 0.5 + seg * pas / sp / 60.0) / maxf(1.0, pied), 0.2, 1.1)
		var A := 1.0 - exp(-va / 1800.0)
		var q_ := maxf(0.15, minf(1.0, 1.3 - att_ / 40.0))
		if H[i] <= 0.0 and To[i] <= 0.0: continue          # personne n'habite la : en jeu non plus, l'arret reste vide
		var vi: int = li.ville_en(S[i].x, S[i].y)
		var vient: float = (H[i] / 12.0 + To[i] * 0.012) * A * (0.3 + 0.7 * q_) * 1.45 * li.ech_mois
		vient *= li.riv.part({"x": S[i].x, "z": S[i].y}) * attrait(vi) * li.pro.attrait()
		gain += minf(vient, minf(float(f.cap), li.Arrets.PLACES[0]) * passages) * billet
	gain *= 1.12          # mesure sur quatre villes : la prevision tombe alors a moins d'un quart du vrai resultat
	var cout: float = f.run / 12.0 * di.run * li.ech_mois * n + 10.0 * li.ech_mois * k
	if "--photos" in OS.get_cmdline_user_args(): print("  PREV L %d seg %d v %.1f tour %d s passages %.2f cap %d habitants %s billet %.1f cout %d" % [L, seg, sp, tour, passages, f.cap, H.map(func(h): return roundi(h)), billet, cout])
	return {"rec": gain * 12.0, "cout": cout * 12.0, "net": (gain - cout) * 12.0}

## --- la reputation, ville par ville : retards, arrets pleins, prix des billets, promesses ---
func rep(v: int) -> float: return d().get("rep", {}).get(li.villes[v].nom, 50.0) if v >= 0 else 50.0
func bouger_rep(v: int, n: float) -> void:
	if v < 0: return
	if not d().has("rep"): d().rep = {}
	d().rep[li.villes[v].nom] = snappedf(clampf(rep(v) + n, 0.0, 100.0), 0.1)
func _reputations() -> void:
	var T := {}
	for l in pa.g.lignes:
		if li.vehicules_de(l.id).is_empty(): continue
		var r: Dictionary = li.rythme(l)
		var but := 62.0
		but += 14.0 if r.att <= 10.0 else 4.0 if r.att <= 18.0 else -14.0
		but += -12.0 if l.prix > 1.1 else 10.0 if l.prix < 0.9 else 0.0
		for i in l.arrets:
			var a: Dictionary = li.arret(i)
			if a.is_empty(): continue
			var v: int = li.ville_en(a.x, a.z, 500.0)
			if v < 0: continue
			var b := but - minf(24.0, 24.0 * a.get("perdus", 0.0) / maxf(1.0, li.places(a)))
			if not T.has(v): T[v] = [0.0, 0]
			T[v][0] += b; T[v][1] += 1
	for v in T:
		var but: float = T[v][0] / T[v][1]
		var r := rep(v)
		bouger_rep(v, clampf(but - r, -1.5, 1.5))
		# une ville tres contente fait un cadeau, une seule fois
		if r < 75.0 and rep(v) >= 75.0 and not d().get("cadeaux", {}).has(li.villes[v].nom):
			if not d().has("cadeaux"): d().cadeaux = {}
			d().cadeaux[li.villes[v].nom] = 1
			var p := roundf((8000.0 + li.pop[v] * 0.8) / 1000.0) * 1000.0
			pa.gagner(p, "sub")
			pa.exper(80.0, "Villes contentes")
			pa.notifier("%s te remercie : %s pour tes lignes." % [li.villes[v].nom, P.eur(p)], "bon")
func attrait(v: int) -> float: return 0.88 + 0.24 * rep(v) / 100.0

## --- les heures de pointe ---
func pointe() -> bool:
	var h: float = jeu.temps.heure * 24.0
	return h >= 7.0 and h < 9.5 or h >= 16.5 and h < 19.0
## la foule selon l'heure ; la moyenne d'une journee vaut 1
func foule() -> float:
	if jeu.partie.reglage("jour", true) == false: return 1.0
	var h: float = jeu.temps.heure * 24.0
	return 1.9 if pointe() else 0.25 if h < 5.5 or h > 22.0 else 0.98
