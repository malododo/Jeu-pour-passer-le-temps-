extends RefCounted
## La taille du pays, et le glissement des lieux depuis qu'il a ete agrandi : chaque ville a garde sa taille, la campagne s'est etiree entre elles.
const W := 48800.0
const H := 33550.0
const LX := 49152.0        # le carre de tuiles qui contient le pays
const LZ := 40960.0
const VERSION := 2         # les parties plus anciennes sont converties a l'ouverture
const PAS := 50.0
const NX := 641
const NZ := 441
## les villages qui ont change de nom pour etre a leur vraie place : ancien nom -> nouveau nom, au meme endroit
const RENOMS := {"Aÿ": "Mareuil-sur-Aÿ", "Sainte-Menehould": "Clermont-en-Argonne", "Vézelay": "Saint-Sauveur-en-Puisaye", "Avallon": "Vézelay", "Manosque": "Valensole", "Moustiers-Sainte-Marie": "Trigance", "Peillon": "Berre-les-Alpes", "Ivry-sur-Seine": "Choisy-le-Roi", "Clamart": "Antony", "Nogent-sur-Marne": "Ivry-sur-Seine", "Antony": "Longjumeau", "Champigny-sur-Marne": "Nogent-sur-Marne", "Choisy-le-Roi": "Corbeil", "Longjumeau": "Clamart", "Corbeil": "Champigny-sur-Marne", "Saint-Étienne-de-Tinée": "Molines-en-Queyras", "Meyrueis": "Lamalou-les-Bains", "Bouzy": "Sierck-les-Bains", "Mareuil-sur-Aÿ": "Suippes", "Langogne": "Laguiole", "Brienne-le-Château": "Joinville", "Le Chambon-sur-Lignon": "Yssingeaux", "Vouziers": "Longuyon", "Saint-Dizier": "Riquewihr", "Ambonnay": "Grandpré", "L’Argentière-la-Bessée": "Abriès", "La Chaise-Dieu": "Bort-les-Orgues", "Le Monêtier-les-Bains": "Lanslebourg", "Sillery": "Attigny", "Clermont-en-Argonne": "Sélestat", "Névache": "Val-d’Isère", "Jausiers": "Saint-Étienne-de-Tinée", "Les Vans": "Villefort", "L’Escarène": "Peillon", "Lormes": "Le Blanc", "Venanson": "Ristolas", "Saint-Sauveur-sur-Tinée": "Aiguilles", "Florac": "Rodez", "Berre-les-Alpes": "Piène-Haute", "Vitry-le-François": "Bar-le-Duc", "Vars": "Saint-Véran", "Attigny": "Stenay", "Rethel": "Rocroi", "Bagnols-les-Bains": "Florac", "Grandpré": "Bouzonville", "Fismes": "Saint-Quentin", "Guillestre": "Bessans", "Varennes-en-Argonne": "Boulay", "Givet": "Longwy", "Saint-Jean-du-Gard": "Le Vigan", "Rocroi": "Monthermé", "Ambert": "Bourganeuf", "Brioude": "Mauriac", "Les Islettes": "Phalsbourg", "Avize": "Thann", "Yssingeaux": "Brioude", "Langres": "Eguisheim", "Montier-en-Der": "Saint-Dizier", "Mont-Dauphin": "Névache", "Verzy": "Rethel", "Rilly-la-Montagne": "Hirson", "Verneuil-sur-Avre": "Vendôme", "Mourmelon": "Thionville", "Bar-le-Duc": "Obernai", "Cumières": "Rozoy-sur-Serre", "Le Vigan": "Lodève", "Ville-en-Tardenois": "Guise", "Tence": "Ambert", "Monthermé": "Montmédy", "Quarré-les-Tombes": "Issoudun", "Clamecy": "Chinon", "Breteuil": "Verneuil-sur-Avre", "Anduze": "Saint-Affrique", "Serre-Chevalier": "Bonneval-sur-Arc", "Villefort": "Bagnols-les-Bains", "Valensole": "Moustiers-Sainte-Marie", "Le Mesnil-sur-Oger": "Montier-en-Der", "Corbigny": "Aubusson", "Roure": "Le Boréon", "Mende": "Conques", "Suippes": "Sainte-Menehould", "Joinville": "Gérardmer", "Roquebillière": "Casterino", "Revin": "Vouziers"}
## un nom, seul ou en tete d'un nom d'arret (« Langres · Mairie », « Gare de Langres »), suit son village
static func renomme(t: String) -> String:
	if RENOMS.has(t): return RENOMS[t]
	if t.contains(" · "):
		var q := t.get_slice(" · ", 0)
		if RENOMS.has(q): return RENOMS[q] + t.substr(q.length())
	for p in ["Gare de ", "Gare d’", "Gare du ", "Gare des ", "Dépôt de "]:
		if not t.begins_with(p): continue
		var q := t.substr(p.length()); var fin := ""
		if q.length() > 2 and q[-1].is_valid_int() and q[-2] == " ": fin = q.right(2); q = q.left(-2)
		if RENOMS.has(q): return "Gare de " + RENOMS[q] + fin if p.begins_with("Gare") else p + RENOMS[q] + fin
	return t
## d'ou venait ce point de la grande carte ?
static func d_ou(x: float, z: float) -> Vector2:
	var o := Vector2(x, z) / 1.525
	for i in 40:
		var e := Vector2(x, z) - glisse(o.x, o.y)
		if e.length() < 0.05: break
		o += e * 0.7
	return o
static var champ := PackedFloat32Array()
## de l'ancienne carte (32 km sur 22) a la nouvelle
static func glisse(x: float, z: float) -> Vector2:
	if champ.is_empty(): champ = FileAccess.get_file_as_bytes("res://donnees/champ.bin").to_float32_array()
	if champ.size() < NX * NZ * 2: return Vector2(x * 1.525, z * 1.525)
	var u := clampf(x / PAS, 0.0, NX - 1.001); var v := clampf(z / PAS, 0.0, NZ - 1.001)
	var i := int(u); var j := int(v); u -= i; v -= j
	var o := Vector2(x, z)
	for q in [[0, 0, (1.0 - u) * (1.0 - v)], [1, 0, u * (1.0 - v)], [0, 1, (1.0 - u) * v], [1, 1, u * v]]:
		var k: int = ((j + q[1]) * NX + i + q[0]) * 2
		o += Vector2(champ[k], champ[k + 1]) * float(q[2])
	return o
