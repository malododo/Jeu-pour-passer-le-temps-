extends Node
## Le carnet de voyage : on s'arrete pres d'un lieu celebre, il donne un tampon a la date du jeu. Une region complete donne une couleur.
const P := preload("res://pieces.gd")
var jeu: Node3D
var li: Node3D
var pa: Node
var region := 3
var t_ := 0.0
## [region, couleur, nom de la couleur, [cle du modele, nom, ville]]
const R := [
	["Paris", "#c9a23a", "or de Versailles", [["notredame", "Notre-Dame", "Paris"], ["tour_fer", "La tour Eiffel", "Paris"], ["arc", "L’Arc de triomphe", "Paris"], ["opera", "L’Opéra", "Paris"], ["basilique", "Le Sacré-Cœur", "Paris"], ["versailles", "Le château", "Versailles"]]],
	["Normandie", "#7f97a3", "gris des falaises", [["gros_horloge", "Le Gros-Horloge", "Rouen"], ["cath_rouen", "La cathédrale", "Rouen"], ["falaises", "Les falaises", "Étretat"], ["giverny", "La maison du peintre", "Giverny"], ["eglise_bois", "L’église en bois", "Honfleur"], ["cath_bayeux", "La cathédrale", "Bayeux"]]],
	["Provence", "#c9772f", "ocre de Provence", [["bonne_mere", "La Bonne Mère", "Marseille"], ["fort_stjean", "Le fort Saint-Jean", "Marseille"], ["palais_papes", "Le palais des Papes", "Avignon"], ["rotonde", "La fontaine de la Rotonde", "Aix-en-Provence"], ["citadelle", "La citadelle", "Saint-Tropez"], ["chantier_naval", "Le chantier naval", "La Ciotat"]]],
	["Côte d’Azur", "#2f9fc8", "bleu Riviera", [["negresco", "Le grand hôtel rose", "Nice"], ["bellanda", "La tour Bellanda", "Nice"], ["cath_nice", "Le Vieux-Nice", "Nice"], ["carlton", "Le palace de la Croisette", "Cannes"], ["basil_menton", "La basilique", "Menton"], ["casino_mc", "Le casino", "Monaco"]]],
	["Alsace", "#a8412f", "rouge d’Alsace", [["gv_riquewihr", "La tour du Dolder", "Riquewihr"], ["gv_eguisheim", "Le château rond", "Eguisheim"], ["gv_obernai", "Le puits aux six seaux", "Obernai"], ["gv_selestat", "Sainte-Foy", "Sélestat"], ["gv_thann", "La collégiale", "Thann"], ["gv_phalsbourg", "La porte de France", "Phalsbourg"]]],
	["Bourgogne", "#b98a3a", "moutarde de Dijon", [["gv_vezelay", "La basilique", "Vézelay"], ["gv_cluny", "L’abbaye", "Cluny"], ["gv_semur", "Les quatre tours", "Semur-en-Auxois"], ["gv_chinon", "La forteresse", "Chinon"], ["gv_trinite", "La Trinité", "Vendôme"], ["gv_issoudun", "La tour Blanche", "Issoudun"]]],
	["Auvergne", "#5f5a66", "gris de lave", [["gv_conques", "L’abbatiale", "Conques"], ["gv_rodez", "La cathédrale rose", "Rodez"], ["gv_laguiole", "Le taureau", "Laguiole"], ["gv_ambert", "La mairie ronde", "Ambert"], ["gv_bort", "Les orgues de lave", "Bort-les-Orgues"], ["gv_brioude", "Saint-Julien", "Brioude"]]],
	["Côte fleurie", "#e9d9b0", "crème de Normandie", [["gv_deauville", "Le casino", "Deauville"], ["gv_trouville", "La poissonnerie", "Trouville"], ["gv_cabourg", "Le grand hôtel", "Cabourg"], ["gv_sainte_adresse", "Le pain de sucre", "Sainte-Adresse"], ["gv_camembert", "La ferme du fromage", "Camembert"], ["gv_jumieges", "L’abbaye en ruine", "Jumièges"]]]]
var ou := {}      # cle -> marque

func _ready() -> void:
	for m in li.sim.marques:
		var k: String = String(m[0]).get_slice("~", 0)
		if not ou.has(k): ou[k] = m
func d() -> Dictionary:
	if not pa.g.has("tampons"): pa.g.tampons = {}
	return pa.g.tampons
func total() -> int: return d().size()
func combien(r: int) -> int: return R[r][3].filter(func(q): return d().has(q[0])).size()

func _process(dt: float) -> void:
	t_ += dt
	if t_ < 0.5 or not pa.en_jeu: return
	t_ = 0.0
	var p := Vector3.ZERO
	if jeu.mode == "auto" and jeu.auto and absf(jeu.auto.vitesse()) < 1.2: p = jeu.auto.global_position
	elif jeu.mode == "poste" and jeu.poste.vitesse() < 0.5: p = jeu.cam.global_position
	else: lave = 0.0; return
	arret(p)
	if jeu.mode == "auto": _essence(p)

## la station-service : on s'arrete devant, le reservoir se remplit litre par litre et se paie, puis la carrosserie passe au lavage.
## Avant les stations, ou loin de tout, un bidon depanne.
var verse := 0.0           # litres deja payes pour ce plein
var lave := 0.0
func stations() -> Array: return li.sim.marques.filter(func(m): return String(m[0]).ends_with("station_service") and int(m[5]) <= pa.an())
func station_ici(p: Vector3) -> bool: return stations().any(func(m): return Vector2(m[1] - p.x, m[2] - p.z).length() < 60.0)
func vers_station() -> void:
	var p: Vector3 = jeu.auto.global_position; var b := []; var bd := 1e9
	for m in stations():
		var e := Vector2(m[1] - p.x, m[2] - p.z).length()
		if e < bd: bd = e; b = m
	if b.is_empty(): jeu.dire("Pas encore de station-service en %d : ton bidon dépannera" % pa.an()); return
	jeu.guider(Vector3(b[1], 0, b[2]), "la station-service")
func _essence(p: Vector3) -> void:
	var a: Node = jeu.auto
	var bus: bool = jeu.bus.en_cours()
	if a.plein < 0.995 or a.sale > 0.12 or lave > 0.0:
		if station_ici(p):
			var an: int = pa.an()
			if a.plein < 0.995:
				# un plein entier : quatre euros en 1925, trente en 1995 ; un bus boit trois fois plus
				var pa_: float = minf(0.16, 1.0 - a.plein)
				a.plein += pa_
				verse += pa_ * (4.0 if an < 1950 else 12.0 if an < 1970 else 30.0) * (3.0 if bus else 1.0)
				if a.plein >= 0.995:
					a.plein = 1.0
					pa.payer(roundf(verse), "event"); pa._son("cash")
					jeu.dire("Le plein est fait : %s" % P.eur(roundf(verse)), "bon")
					verse = 0.0
				return
			if a.sale > 0.12 and lave <= 0.0:
				lave = 4.0; jeu.dire("Lavage en cours, reste devant la station")
			elif lave > 0.0:
				lave -= 1.0; a.sale = maxf(0.0, a.sale - 0.3)
				if lave <= 0.0:
					a.sale = 0.0
					var pr: float = (2.0 if an < 1950 else 4.0 if an < 1970 else 8.0) * (3.0 if bus else 1.0)
					pa.payer(pr, "event"); pa._son("cash")
					jeu.dire("Tout propre : %s" % P.eur(pr), "bon")
			return
	lave = 0.0
	if a.plein < 0.05:
		a.plein = 0.35
		jeu.dire("Tu verses ton bidon de secours", "bon")
## on est arrete ici : y a-t-il un lieu tout pres ?
func arret(p: Vector3) -> String:
	for r in R.size():
		for q in R[r][3]:
			if d().has(q[0]) or not ou.has(q[0]): continue
			var m: Array = ou[q[0]]
			if int(m[5]) > pa.an() or Vector2(m[1] - p.x, m[2] - p.z).length() > 130.0: continue
			d()[q[0]] = int(pa.g.mois)
			pa.exper(25.0, "Carnet de voyage")
			pa._son("level")
			jeu.dire("Tampon : %s, %s" % [q[1], q[2]], "bon")
			pa.notifier("Carnet de voyage : %s, %s (%d sur 6)" % [q[1], q[2], combien(r)], "bon")
			if combien(r) == 6:
				li.mai.d().teintes.append(R[r][1])
				pa.notifier("%s est complète : la couleur « %s » est à toi" % [R[r][0], R[r][2]], "bon")
			return q[0]
	return ""

## la page du carnet
func page() -> Array:
	var L := [P.choix(range(R.size()).map(func(i): return [i, R[i][0]]), region, func(k): region = k; li.car.carnet(), true)]
	var T := []
	for q in R[region][3]:
		var ok := d().has(q[0])
		var ans: int = int(ou[q[0]][5]) if ou.has(q[0]) else 0
		var tu := P.tuile(P.vignette("m_" + q[0]), q[1] if ok else "?", q[2] if ok else "Pas encore construit" if ans > pa.an() else "Arrête-toi tout près", func(): _aller(q[0]), not ok, 60)
		if ok: tu.add_child(_tampon(q[2], int(d()[q[0]])))
		T.append(tu)
	L.append(P.grille(3, T, 8))
	L.append(P.rangee([P.large(P.jauge("", combien(region) / 6.0, P.VE)), P.texte("Région complète : la couleur « %s »" % R[region][2], 12, 0, P.S)], 10))
	return L
func _aller(k: String) -> void:
	if not ou.has(k): return
	jeu.cadre.fermer()
	jeu.voir(ou[k][1], ou[k][2], 320.0)
func _tampon(v: String, mo: int) -> Control:
	var c := Control.new()
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.set_anchors_and_offsets_preset(Control.PRESET_TOP_RIGHT)
	c.offset_left = -58; c.offset_right = -6; c.offset_top = 6; c.offset_bottom = 58
	c.draw.connect(func():
		var o := Vector2(26, 26); var k := Color("c4371c")
		c.draw_set_transform(o, -0.2)
		c.draw_circle(Vector2.ZERO, 25, Color(P.C, 0.88), true, -1, true)
		c.draw_arc(Vector2.ZERO, 24, 0, TAU, 48, k, 2.0, true)
		c.draw_arc(Vector2.ZERO, 20.5, 0, TAU, 48, k, 1.0, true)
		var t := v.to_upper()
		var n := 8 if t.length() < 8 else 6
		if t.length() > 12: t = t.left(11) + "."
		c.draw_string(P.F7, Vector2(-20, -5), t, HORIZONTAL_ALIGNMENT_CENTER, 40, n, k)
		c.draw_string(P.F7, Vector2(-20, 4), li.car.MOIS[mo % 12].left(4).to_upper(), HORIZONTAL_ALIGNMENT_CENTER, 40, 8, k)
		c.draw_string(P.F7, Vector2(-20, 13), str(1900 + mo / 12), HORIZONTAL_ALIGNMENT_CENTER, 40, 8, k))
	return c
