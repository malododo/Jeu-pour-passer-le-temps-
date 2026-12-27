extends Node
## Chaque grande ville a un maire et une petite histoire en cinq etapes. Finir une ville en propose deux autres.
const P := preload("res://pieces.gd")
var jeu: Node3D
var li: Node3D
var pa: Node

## une etape : [genre, donnees, ce que dit le maire, cadeau]
## genres : lieu [cle, nom] ; deux [cle, nom, cle, nom] ; gare ; vers [ville] ; fer [ville] ; attente n ; arrets n ; lignes n ; rep n ; pied % ; tram ; propre
## cadeaux : nombre = argent ; ["teinte", couleur, nom] ; ["arret"] un arret decore ; ["plaque"]
const H := {
"Paris": ["Mme Vasseur", [
	["lieu", ["notredame", "Notre-Dame"], "Commence par le cœur de la ville : tout le monde passe devant Notre-Dame.", 8000],
	["deux", ["tour_fer", "la tour Eiffel", "notredame", "Notre-Dame"], "Les visiteurs veulent aller de l’île à la tour sans changer de voiture.", 15000],
	["lignes", 3, "Une seule ligne pour Paris ? Il en faut trois, et vite.", ["teinte", "#3f7d5a", "vert parisien"]],
	["gare", null, "Paris attend sa grande gare. Les provinciaux aussi.", 60000],
	["rep", 75, "Fais aimer ta compagnie, et la ville te remerciera pour toujours.", ["plaque"]]]],
"Nice": ["M. Orsatti", [
	["lieu", ["mairie", "la mairie"], "Un arrêt près de la mairie, et les Niçois sauront que tu existes.", 6000],
	["deux", ["cath_nice", "le Vieux-Nice", "jardin", "le grand jardin"], "Relie la vieille ville aux jardins, les hivernants adorent marcher à l’ombre.", ["teinte", "#2f7fb8", "bleu Riviera"]],
	["attente", 10, "Sur la Promenade, personne n’aime attendre au soleil : dix minutes, pas plus.", 14000],
	["vers", ["Menton"], "Menton et ses citrons sont si près. Il manque juste une ligne.", 25000],
	["pied", 45, "Quand presque tout Nice aura son arrêt, j’en ferai graver un à ton nom.", ["plaque"]]]],
"Lyon": ["Mme Perrachon", [
	["lieu", ["cathedrale", "la cathédrale"], "Pose ton premier arrêt au pied de la colline.", 7000],
	["arrets", 6, "Les ouvriers de la soie habitent partout. Six arrêts, ce n’est pas trop.", 12000],
	["vers", ["Oullins"], "Les ateliers du chemin de fer sont à Oullins. Deux mille personnes y vont chaque matin.", 18000],
	["gare", null, "Entre deux fleuves, il nous faut une gare digne de Lyon.", ["teinte", "#8a1c2b", "rouge des soyeux"]],
	["rep", 72, "Les Lyonnais se plaignent peu, mais ils n’oublient rien. Gagne leur confiance.", ["plaque"]]]],
"Marseille": ["M. Castaldi", [
	["lieu", ["port", "le port"], "Ici, tout commence au port. Ton arrêt aussi.", 7000],
	["deux", ["port", "le port", "poste", "la poste"], "Les lettres d’outre-mer arrivent au port et dorment sur le quai. Relie-moi ça.", 13000],
	["lieu", ["bonne_mere", "la Bonne Mère"], "La colline est raide, les genoux sont vieux. Monte jusqu’à la Bonne Mère.", ["teinte", "#e0a92e", "jaune soleil"]],
	["vers", ["Aubagne"], "Le dimanche, tout le monde file à Aubagne. Emmène-les.", 24000],
	["lignes", 4, "Marseille est grande comme trois villes. Quatre lignes, et on en reparle.", ["plaque"]]]],
"Rouen": ["Mme Delahaye", [
	["lieu", ["gros_horloge", "le Gros-Horloge"], "Mets ton arrêt sous l’horloge : plus d’excuse pour être en retard.", 6000],
	["deux", ["gros_horloge", "le Gros-Horloge", "cath_rouen", "la cathédrale"], "Les deux sont voisins, mais il pleut souvent ici.", 9000],
	["vers", ["Darnétal"], "Les filatures de Darnétal manquent de bras. Les bras manquent de bus.", 16000],
	["attente", 8, "Huit minutes sous un parapluie, c’est mon maximum.", ["teinte", "#5b7f9c", "gris de Seine"]],
	["rep", 70, "Si la ville est contente au printemps, elle t’offrira sa plus belle place.", ["plaque"]]]],
"Le Havre": ["M. Quesnel", [
	["lieu", ["phare", "le phare"], "Les marins débarquent près du phare, les poches pleines et les jambes lourdes.", 6000],
	["lieu", ["marche", "le marché"], "Le poisson n’attend pas. Un arrêt au marché, vite.", 9000],
	["vers", ["Sainte-Adresse"], "Sainte-Adresse a la plus belle vue sur les bateaux. Fais-y monter les familles.", 14000],
	["fer", ["Rouen"], "Le coton part vers Rouen par le train, ou il ne part pas.", 60000],
	["pied", 40, "Couvre la ville, du port jusqu’en haut de la côte.", ["plaque"]]]],
"Reims": ["Mme Colsenet", [
	["lieu", ["cath_reims", "la cathédrale"], "Des rois sont venus ici à cheval. Tes voyageurs viendront en omnibus.", 6000],
	["deux", ["cath_reims", "la cathédrale", "marche", "le marché"], "Le samedi, les paniers sont lourds.", 9000],
	["vers", ["Verzenay"], "En septembre, on vendange à Verzenay. Il faut y conduire les équipes.", ["teinte", "#c58a2a", "or de Champagne"]],
	["propre", 80, "Des bus aussi propres que nos verres, s’il te plaît.", 18000],
	["rep", 72, "On débouchera une bouteille quand la ville sera conquise.", ["plaque"]]]],
"Amiens": ["M. Fouquerel", [
	["lieu", ["cath_amiens", "la cathédrale"], "C’est la plus haute de France. On ne peut pas la rater.", 6000],
	["lieu", ["hortillonnages", "les hortillonnages"], "Nos jardiniers vont aux champs en barque. Laisse-leur un arrêt au bord de l’eau.", 11000],
	["deux", ["beffroi", "le beffroi", "poste", "la poste"], "Du beffroi à la poste, tu tiens toute la vie de la ville.", 13000],
	["arrets", 7, "Le velours, les teintures, les usines : sept arrêts pour les relier.", ["teinte", "#6f2f6f", "violet velours"]],
	["attente", 7, "Sept minutes d’attente au plus, et je fais sonner les cloches.", ["plaque"]]]],
"Orléans": ["Mme Boisseau", [
	["lieu", ["cath_orleans", "la cathédrale"], "Au mois de mai, toute la ville défile. Prépare un arrêt.", 6000],
	["lieu", ["jeanne_arc", "la statue de Jeanne d’Arc"], "Elle est à cheval, tes voyageurs sont à pied. Aide-les.", 9000],
	["gare", null, "La Loire ne porte plus les marchandises. Le train, si.", 40000],
	["vers", ["Chartres"], "Traverse les blés jusqu’à Chartres.", ["teinte", "#d9a441", "blond de Beauce"]],
	["pied", 45, "Aucun quartier oublié : voilà ma promesse. Tiens-la pour moi.", ["plaque"]]]],
"Tours": ["M. Loriot", [
	["lieu", ["basil_martin", "la basilique Saint-Martin"], "Les pèlerins ont usé leurs souliers jusqu’ici. Offre-leur une banquette.", 6000],
	["deux", ["cathedrale", "la cathédrale", "marche", "le marché"], "D’un bout à l’autre de la vieille ville, sans se presser.", 10000],
	["lieu", ["grande_roue", "la grande roue"], "Le dimanche, les enfants veulent voir la Loire de tout là-haut.", 12000],
	["rep", 60, "On dit que l’on parle ici le plus beau français. Fais que l’on parle bien de toi.", ["teinte", "#4f7a4a", "vert de Loire"]],
	["lignes", 3, "Trois lignes en étoile, comme un vrai carrefour.", ["plaque"]]]],
"Grenoble": ["Mme Vuillermoz", [
	["lieu", ["cathedrale", "la cathédrale"], "Entre trois montagnes, il faut bien commencer quelque part.", 6000],
	["arrets", 5, "Les gantières travaillent à domicile. Cinq arrêts pour porter leurs paniers.", 10000],
	["lieu", ["bastille_gre", "la Bastille"], "De là-haut, on voit le mont Blanc. Encore faut-il arriver au pied.", 13000],
	["fer", ["Chambéry"], "La vallée est plate jusqu’à Chambéry. Pose des rails.", 60000],
	["propre", 85, "L’air est pur ici. Tes bus doivent l’être aussi.", ["plaque"]]]],
"Nîmes": ["M. Roumieux", [
	["lieu", ["arenes", "les arènes"], "Vingt mille places depuis deux mille ans, et toujours pas d’arrêt.", 6000],
	["deux", ["arenes", "les arènes", "maison_carree", "la Maison carrée"], "Deux monuments romains, une seule ligne : même César aurait signé.", 11000],
	["lieu", ["tour_magne", "la tour Magne"], "La colline est belle, mais la montée est rude en août.", 12000],
	["vers", ["Arles"], "Arles a aussi ses arènes. Organise un match aller-retour.", ["teinte", "#b5382a", "rouge des arènes"]],
	["attente", 8, "Au soleil, huit minutes en paraissent vingt.", ["plaque"]]]],
"Dijon": ["Mme Jolivet", [
	["lieu", ["mairie", "le palais des ducs"], "Les ducs de Bourgogne avaient des carrosses. Nous aurons des omnibus.", 6000],
	["lieu", ["jardin2", "le square"], "Un arrêt au square, et les nourrices te béniront.", 8000],
	["vers", ["Talant"], "Talant regarde la ville de haut. Rapproche-les.", 13000],
	["gare", null, "Paris, Lyon, Marseille : tout passe par Dijon. Fais que ça s’y arrête.", ["teinte", "#c9a24e", "jaune moutarde"]],
	["rep", 70, "Une ville contente, c’est comme une bonne moutarde : ça monte au nez, mais on en redemande.", ["plaque"]]]],
"Versailles": ["M. de Saint-Fiacre", [
	["lieu", ["versailles", "le château"], "Le Roi-Soleil n’est plus là, mais les visiteurs, si.", 7000],
	["attente", 12, "On n’attend pas devant un château. Douze minutes, pas davantage.", 10000],
	["lieu", ["kiosque", "le kiosque à musique"], "La fanfare joue le jeudi. Amène le public.", 11000],
	["fer", ["Paris"], "Les Parisiens viennent le dimanche. Donne-leur un train.", 60000],
	["propre", 85, "Des voitures brillantes comme la galerie des Glaces.", ["plaque"]]]],
"Toulon": ["Mme Roubaud", [
	["lieu", ["port", "le port"], "Quand la flotte rentre, trois mille marins cherchent un bus.", 6000],
	["lieu", ["marche", "le marché"], "Sur le cours, on vend tout, et on parle encore plus.", 9000],
	["vers", ["La Seyne-sur-Mer"], "Les chantiers navals sont de l’autre côté de la rade.", 16000],
	["arrets", 6, "La ville grimpe vers le Faron. Suis-la, six arrêts.", ["teinte", "#23415f", "bleu marine"]],
	["rep", 70, "La Marine est exigeante. Moi aussi.", ["plaque"]]]],
"Cannes": ["M. Bellugue", [
	["lieu", ["halle", "la halle"], "Avant les palaces, il y a les pêcheurs. Commence chez eux.", 6000],
	["vers", ["Juan-les-Pins"], "Sous les pins, l’été, il y a de la musique. Conduis-y du monde.", 13000],
	["vers", ["Grasse"], "Les fleurs descendent de Grasse, les parfums y remontent.", ["teinte", "#d99a7a", "rose des sables"]],
	["attente", 9, "Nos invités portent des robes longues. Neuf minutes d’attente, c’est déjà beaucoup.", 20000],
	["propre", 88, "Ici, on regarde d’abord les chaussures, puis les voitures.", ["plaque"]]]],
"Menton": ["Mme Carbonel", [
	["lieu", ["basil_menton", "la basilique"], "Elle a deux cents marches. Arrête-toi en bas, par pitié.", 5000],
	["deux", ["halle", "la halle", "jardin2", "le jardin"], "Des citrons au marché, des citronniers au jardin.", 8000],
	["vers", ["Monaco"], "Un petit tour chez le prince, et retour pour le goûter.", 15000],
	["vers", ["Sospel"], "Derrière nos collines, Sospel se sent bien seule.", ["teinte", "#f2c14e", "jaune citron"]],
	["pied", 55, "Toute la ville à deux pas d’un arrêt : c’est mon rêve depuis toujours.", ["plaque"]]]],
"Avignon": ["M. Daladel", [
	["lieu", ["palais_papes", "le palais des Papes"], "Neuf papes ont vécu ici. Aucun n’a pris le bus.", 6000],
	["lieu", ["kiosque", "le kiosque"], "Le soir, on danse près du kiosque. Pas sur le pont.", 8000],
	["vers", ["Cavaillon"], "En juillet, Cavaillon croule sous les melons.", 14000],
	["vers", ["Orange"], "Un théâtre antique et un arc romain : Orange mérite le voyage.", ["teinte", "#c9603a", "ocre de Provence"]],
	["rep", 72, "Fais chanter la ville, et elle te gardera une place au premier rang.", ["plaque"]]]],
"Nancy": ["Mme Didion", [
	["lieu", ["stanislas", "la place Stanislas"], "Un arrêt au bord de la place, pas dessus. Les grilles sont en or.", 6000],
	["deux", ["stanislas", "la place Stanislas", "porte_craffe", "la porte de la Craffe"], "De la ville neuve à la vieille ville en cinq minutes.", 11000],
	["arrets", 6, "Verriers, brasseurs, étudiants : six arrêts pour tout ce monde.", 14000],
	["tram", null, "Nancy veut un tramway dans ses rues.", ["teinte", "#3f6f6a", "vert Art nouveau"]],
	["pied", 45, "Que chacun trouve un arrêt au coin de sa rue.", ["plaque"]]]],
"Annecy": ["M. Favre-Lachenal", [
	["lieu", ["palais_isle", "le palais de l’Isle"], "Les canaux sont jolis, mais on n’y roule pas.", 5000],
	["lieu", ["chateau_fort", "le château"], "Il domine le lac depuis huit siècles. Dépose les visiteurs à sa porte.", 9000],
	["arrets", 5, "Cinq arrêts, du lac jusqu’aux faubourgs.", 11000],
	["fer", ["Chambéry"], "Le train changera tout, tu verras.", 60000],
	["attente", 9, "L’hiver est rude : neuf minutes d’attente au plus.", ["plaque"]]]]}

func _ready() -> void: pa.nouveau_mois.connect(mois)
func d() -> Dictionary:
	if not pa.g.has("maires"): pa.g.maires = {"et": {}, "fait": [], "choix": [], "teintes": []}
	return pa.g.maires
func a(n: String) -> bool: return H.has(n)
func etape(n: String) -> int: return int(d().et.get(n, -1))
func maire(n: String) -> String: return H[n][0]

func _lieu(n: String, k: String) -> Vector2:
	var v: Dictionary = li.his.ville(n)
	var b := Vector2(-1, -1); var bd := 1e9
	for m in li.sim.marques:
		if String(m[0]).get_slice("~", 0) != k: continue
		var q := Vector2(m[1] - v.x, m[2] - v.z).length()
		if q < v.Rs * 1.3 and q < bd: bd = q; b = Vector2(m[1], m[2])
	return b
func _pres(q: Dictionary, p: Vector2, r := 190.0) -> bool: return p.x >= 0.0 and q.size() and Vector2(q.x - p.x, q.z - p.y).length() < r
func _lignes(n: String) -> Array:
	var v: Dictionary = li.his.ville(n)
	return pa.g.lignes.filter(func(l): return li.vehicules_de(l.id).size() > 0 and l.arrets.any(func(i): return not li.arret(i).is_empty() and li.his._pres(li.arret(i), v)))

## [avancee de 0 a 1, ce qui manque]
func avance(n: String, k: int) -> Array:
	var e: Array = H[n][1][k]
	var v: Dictionary = li.his.ville(n)
	if v.is_empty(): return [0.0, ""]
	var x = e[1]
	match e[0]:
		"lieu":
			var p := _lieu(n, x[0])
			var ok: bool = _lignes(n).any(func(l): return l.arrets.any(func(i): return _pres(li.arret(i), p)))
			var pose: bool = li.tous().any(func(q): return _pres(q, p))
			return [1.0 if ok else 0.5 if pose else 0.0, "Fais-y passer une ligne" if pose else "Pose un arrêt près de %s" % x[1]]
		"deux":
			var p := _lieu(n, x[0]); var q := _lieu(n, x[2])
			for l in _lignes(n): if l.arrets.any(func(i): return _pres(li.arret(i), p)) and l.arrets.any(func(i): return _pres(li.arret(i), q)): return [1.0, ""]
			var u: float = 0.35 if li.tous().any(func(s): return _pres(s, p)) else 0.0
			return [u + (0.35 if li.tous().any(func(s): return _pres(s, q)) else 0.0), "Une même ligne entre %s et %s" % [x[1], x[3]]]
		"gare": return [1.0 if _lignes(n).any(func(l): return l.get("mode", "route") == "rail") else 0.5 if li.tous().any(func(q): return q.has("gare") and li.his._pres(q, v)) else 0.0, "Une gare où passe un train"]
		"vers": return [1.0 if li.his.relie(n, x[0]) else 0.5 if li.his.sert(x[0]) else 0.0, "Une ligne jusqu’%s" % P.a_(x[0])]
		"fer": return [1.0 if li.his.relie(n, x[0], true) else 0.5 if li.his.sert(x[0]) else 0.0, "Un train jusqu’%s" % P.a_(x[0])]
		"attente":
			var b := 999.0
			for l in _lignes(n): b = minf(b, li.rythme(l).att)
			return [clampf(float(x) / maxf(0.1, b), 0.0, 1.0), "Une ligne avec %d minutes d’attente au plus" % x]
		"arrets":
			var c: int = li.tous().filter(func(q): return q.servi and li.his._pres(q, v)).size()
			return [minf(1.0, c / float(x)), "%d arrêts desservis sur %d" % [mini(c, x), x]]
		"lignes":
			var c: int = _lignes(n).size()
			return [minf(1.0, c / float(x)), "%d ligne%s sur %d" % [mini(c, x), "s" if c > 1 else "", x]]
		"rep":
			var r: float = li.ges.rep(li.villes.find(v))
			return [minf(1.0, r / float(x)), "Réputation %d %%, il faut %d %%" % [roundi(r), x]]
		"pied":
			var c: float = li.couv[li.villes.find(v)] * 100.0
			return [minf(1.0, c / float(x)), "%d %% de la ville à deux pas d’un arrêt, il faut %d %%" % [roundi(c), x]]
		"propre":
			var c := 0.0
			for l in _lignes(n): if l.get("mode", "route") == "route": c = maxf(c, li.pub.proprete(l))
			return [minf(1.0, c / float(x)), "Propreté %d %%, il faut %d %%. Les révisions et le moral comptent." % [roundi(c), x]]
		"tram": return [1.0 if _lignes(n).any(func(l): return li.vehicules_de(l.id).any(func(w): return not w.has("cons") and jeu.panneaux._famille(li.fiches[w.v]) == "Trams")) else 0.0, "Un tramway en service dans la ville"]
	return [0.0, ""]

func cadeau(c) -> String:
	if c is int or c is float: return P.eur(c)
	return {"teinte": "la couleur « %s »" % c[2] if c.size() > 2 else "", "arret": "un arrêt décoré", "plaque": "une plaque à ton nom et 30 000 €"}[c[0]]

func commencer(n: String) -> void:
	if not H.has(n) or d().et.has(n): return
	d().et[n] = 0
	d().choix = d().choix.filter(func(q): return q != n)
	pa.notifier("%s, maire %s, veut te rencontrer. Touche le nom de la ville." % [maire(n), P.de(n)], "bon")

func mois() -> void:
	var o := d()
	var en: int = o.et.keys().filter(func(n): return int(o.et[n]) < 5).size()
	# la premiere ville que tu dessers ouvre son histoire
	if en == 0 and o.choix.is_empty():
		for n in H: if not o.et.has(n) and li.his.sert(n): commencer(n); break
	li.habitants()
	for n in o.et.keys():
		var k := int(o.et[n])
		if k >= 5 or avance(n, k)[0] < 1.0: continue
		var c = H[n][1][k][3]
		o.et[n] = k + 1
		pa.exper(90.0 + 30.0 * k, "Histoires de villes")
		li.ges.bouger_rep(li.villes.find(li.his.ville(n)), 4.0)
		if c is int or c is float: pa.gagner(float(c), "mis")
		elif c[0] == "teinte": o.teintes.append(c[1])
		elif c[0] == "plaque": pa.gagner(30000.0, "mis")
		if k < 4: pa.notifier("%s : « Merci ! » Tu gagnes %s. La suite t’attend %s." % [maire(n), cadeau(c), P.a_(n)], "bon")
		else:
			o.fait.append(n)
			li.car.une("Ville", "%s inaugure une plaque" % n, "%s a remercié %s devant une foule joyeuse. La ville est desservie de bout en bout." % [maire(n), pa.nom_c()])
			var L := H.keys().filter(func(q): return not o.et.has(q))
			var v: Dictionary = li.his.ville(n)
			L.sort_custom(func(x, y): return Vector2(li.his.ville(x).x - v.x, li.his.ville(x).z - v.z).length() < Vector2(li.his.ville(y).x - v.x, li.his.ville(y).z - v.z).length())
			o.choix = L.slice(0, 2)
			pa.notifier("%s est comblée ! Deux villes t’appellent : choisis dans Histoire." % n, "bon")
			jeu.sons.jouer("fanfare")
