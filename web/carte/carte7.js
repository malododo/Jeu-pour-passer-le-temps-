/* CARTE DESSINÉE (refonte, phase 3) — nouvelles parties (W.gv >= 7), 32 × 22 km.
   Plus de tirage au hasard des régions : côtes, fleuves, massifs et villes sont tracés d'après la vraie
   géographie (en kilomètres, x vers l'est, z vers le sud), condensée pour tenir sur la carte.
   Ordre de construction : côtes et fleuves d'abord, puis le relief, puis les villes à leurs positions relatives.
   Le bruit ne sert qu'au détail (collines, rochers), jamais à placer une région ou une ville. */
'use strict';
const C7={MW:32000,MD:22000,on:()=>W.gv>=7};
(function(){
const K=1000;
/* ---------- côtes (km). La mer est du côté indiqué. t : falaise | plage | roche ---------- */
// Manche : la mer est au nord-ouest de la ligne
C7.coastN=[[0,5.45,'p'],[1.0,5.3,'p'],[2.0,5.05,'p'],[2.9,4.85,'p'],[3.5,4.68,'p'],[4.3,4.5,'p'],[5.0,4.3,'p'],[5.55,4.1,'p'],[6.0,3.92,'p'],[6.45,3.78,'p'],
 [6.42,3.5,'p'],[6.1,3.3,'p'],[5.8,3.2,'p'],[5.5,3.02,'f'],[5.35,2.65,'f'],[5.28,2.2,'f'],[5.36,1.72,'f'],[5.62,1.38,'f'],[6.05,1.14,'f'],[6.55,.96,'f'],[7.2,.8,'f'],[7.9,.62,'f'],[8.6,.45,'f'],[9.2,.38,'f'],[9.7,.3,'p'],[10.3,.12,'f'],[10.9,0,'f']];
// Méditerranée : la mer est au sud de la ligne
C7.coastS=[[0,17.3,'p'],[1.5,17.75,'p'],[3,18.25,'p'],[4.5,18.7,'p'],[6,19.05,'p'],[7.5,19.35,'p'],[8.6,19.55,'p'],[9.5,19.72,'p'],[10.3,19.85,'p'],[10.75,19.95,'p'],[11.4,19.9,'p'],[11.9,19.8,'r'],[12.35,19.62,'r'],
 [12.65,19.72,'p'],[12.82,19.85,'r'],[13.0,20.08,'f'],[13.25,20.32,'f'],[13.5,20.38,'f'],[13.72,20.3,'f'],[13.9,20.36,'p'],[14.12,20.52,'f'],[14.4,20.48,'p'],[14.7,20.55,'r'],[15.2,20.66,'r'],[15.65,20.82,'p'],
 [15.95,20.72,'p'],[16.25,20.9,'r'],[16.6,21.15,'r'],[16.95,21.28,'p'],[17.4,21.18,'r'],[17.85,21.0,'r'],[18.2,20.8,'p'],[18.45,20.62,'p'],[18.7,20.88,'r'],[19.0,20.55,'p'],[19.4,20.2,'p'],[19.75,20.05,'p'],
 [20.1,19.95,'r'],[20.45,19.82,'r'],[20.85,19.62,'r'],[21.2,19.48,'p'],[21.65,19.42,'p'],[22.05,19.5,'p'],[22.35,19.72,'r'],[22.6,19.82,'r'],[22.72,19.5,'p'],[23.05,19.28,'p'],[23.4,19.12,'p'],[23.8,19.02,'p'],[24.15,18.98,'p'],
 [24.42,19.08,'r'],[24.62,18.9,'p'],[24.8,19.22,'r'],[24.95,19.02,'r'],[25.2,18.95,'r'],[25.55,18.96,'r'],[25.9,18.9,'r'],[26.15,18.84,'p'],[26.35,18.9,'r'],[26.55,18.8,'p'],[26.9,18.92,'r'],[27.15,18.72,'p'],[27.5,18.62,'p'],[28.2,18.58,'p'],[29.5,18.62,'r'],[31,18.7,'r'],[32,18.72,'r']];
/* ---------- fleuves (km) : [x,z,demi-largeur m] ; V = demi-largeur de la vallée (m) ; src = côté source (fondu) ---------- */
C7.rivers=[
 {n:'Seine',id:'seine',V:1100,src:0,pts:[]},           // tracé complété à partir du cadre de Paris
 {n:'Seine',id:'seine_amont',V:900,src:0,pts:[]},
 {n:'Oise',V:600,src:0,pts:[[13.7,0,14],[13.55,1.2,15],[13.4,2.4,16],[13.28,3.3,17],[13.0,3.95,18],[12.6,4.45,18]]},
 {n:'Marne',V:650,src:0,pts:[[21.4,5.5,10],[20.4,5.15,13],[19.4,5.25,15],[18.6,5.1,16],[17.9,4.95,17],[17.0,4.9,18],[16.35,5.15,18],[15.85,5.45,18],[15.5,5.78,18]]},
 {n:'Orne',V:450,src:0,pts:[[3.6,7.6,8],[3.3,6.6,9],[3.0,5.8,10],[2.95,5.2,12],[3.05,4.75,16]]},
 {n:'Vesle',V:350,src:0,pts:[[22.2,3.75,5],[21.2,3.5,6],[20.45,3.55,7],[19.6,3.2,7],[18.9,3.15,6]],fin:1},
 {n:'Saône',V:1000,src:0,pts:[[17.9,9.75,12],[16.95,9.8,18],[16.4,10.95,20],[15.75,11.75,22],[15.1,12.13,24],[14.55,12.16,25],[14.17,12.42,26],[14.16,12.8,26],[14.23,13.12,26],[14.21,13.48,26],[14.27,13.82,27],[14.42,14.08,28]],droit:1},
 {n:'Rhône',V:1300,src:0,pts:[[17.9,11.9,24],[16.6,12.35,28],[15.6,12.5,32],[15.0,12.48,34],[14.76,12.66,36],[14.68,12.95,36],[14.7,13.3,37],[14.67,13.7,38],[14.5,14.02,40],[14.32,14.3,42],[13.95,14.65,44],[13.6,15.05,46],[13.2,15.8,48],[12.75,16.45,50],[12.35,16.85,52],[11.85,17.2,54],[11.45,17.6,54],[11.15,18.05,56],[10.95,18.6,58],[10.85,19.2,62],[10.78,20.05,70]],droit:1},
 {n:'Petit Rhône',V:500,src:0,pts:[[11.05,18.25,26],[10.5,18.7,26],[10.0,19.2,28],[9.6,19.75,30]]},
 {n:'Durance',V:700,src:0,pts:[[24.6,8.6,10],[24.3,9.6,12],[23.4,10.4,14],[22.2,11.2,16],[21.0,12.1,18],[20.0,12.9,20],[18.9,13.6,22],[18.15,14.4,22],[17.4,15.4,24],[16.3,16.2,26],[15.0,16.75,26],[13.8,17.1,26],[12.9,17.25,26],[12.25,17.05,28]]},
 {n:'Ubaye',V:300,src:0,pts:[[24.2,11.2,7],[23.2,11.6,8],[22.3,11.75,9],[21.3,11.95,10],[20.6,12.35,12]]},
 {n:'Bléone',V:300,src:0,pts:[[19.6,12.7,6],[18.9,13.2,7],[18.4,13.55,8],[18.25,14.05,8]]},
 {n:'Var',V:420,src:0,pts:[[21.3,12.4,8],[21.1,13.5,10],[20.75,14.5,12],[20.2,15.25,14],[19.95,15.65,15],[20.4,15.85,16],[21.1,15.85,17],[21.9,16.05,18],[22.7,16.25,20],[23.25,16.45,22],[23.38,17.3,26],[23.4,18.2,30],[23.42,19.15,34]]},
 {n:'Tinée',V:230,src:0,pts:[[24.7,12.2,6],[24.25,13.0,7],[23.85,13.7,7],[23.7,14.6,8],[23.55,15.5,9],[23.33,16.4,10]]},
 {n:'Vésubie',V:230,src:0,pts:[[25.2,13.4,5],[24.85,14.15,6],[24.65,15.0,7],[24.45,15.7,8],[24.0,16.15,8],[23.4,16.6,10]]},
 {n:'Roya',V:260,src:0,pts:[[27.9,13.2,6],[27.75,14.3,8],[27.6,15.3,9],[27.5,16.2,10],[27.9,16.9,11],[28.35,17.7,12],[28.55,18.6,14]]},
 {n:'Paillon',V:200,src:0,pts:[[24.75,16.9,4],[24.55,17.6,5],[24.3,18.3,6],[24.1,19.0,7]]}];
/* ---------- massifs : [x,z,a,b,angle°,hauteur,type] (km, m). type : c colline, p plateau, a arête, r rocheux ---------- */
C7.massifs=[
 // Normandie
 [7.6,1.9,3.2,1.35,-8,42,'p'],[5.2,5.4,1.7,1.0,10,34,'c'],[2.2,7.3,2.6,1.6,0,58,'c'],[7.2,7.6,2.4,1.5,0,64,'c'],[11.4,2.9,1.6,.9,0,28,'p'],[10.0,2.2,1.0,.7,0,34,'c'],[9.0,5.9,1.5,1.0,0,28,'p'],
 // Île-de-France
 [12.2,7.1,1.8,1.3,0,32,'p'],[15.45,8.2,1.1,.75,0,26,'r'],[17.4,6.4,2.0,1.3,0,28,'p'],[13.0,2.5,1.4,.8,0,26,'p'],[16.4,3.2,1.6,1.0,0,30,'p'],
 // Champagne, Argonne, Ardennes
 [20.15,4.05,1.5,.55,-10,72,'c'],[19.95,5.45,.5,1.1,0,52,'c'],[23.2,2.2,2.6,1.6,0,30,'p'],[26.0,4.8,2.6,2.8,0,82,'c'],[29.5,1.8,2.8,2.2,0,125,'c'],[28.5,7.3,3.0,1.8,0,95,'c'],
 // Bourgogne, Morvan, Massif central
 [6.6,11.4,3.0,2.0,0,150,'c'],[15.25,11.0,.55,1.7,20,85,'a'],[18.8,9.4,2.0,1.2,0,92,'p'],[13.0,12.4,.9,1.3,0,92,'c'],[4.8,15.0,4.2,2.4,0,235,'c'],[9.6,13.6,1.8,1.5,0,140,'c'],[11.0,10.3,1.6,1.2,0,70,'p'],[2.0,10.5,2.0,1.6,0,90,'c'],
 [19.2,11.0,1.6,1.1,0,125,'c'],
 // Provence
 [14.0,16.95,1.7,.36,-8,115,'a'],[14.35,15.75,.95,.6,0,330,'a'],[14.1,18.35,.95,.24,0,225,'a'],[11.75,17.55,.75,.22,-5,92,'r'],[15.05,19.3,1.05,.26,-5,205,'a'],[13.15,19.18,.72,.3,0,122,'r'],
 [13.38,20.12,.62,.26,-10,112,'r'],[17.6,20.35,1.45,.7,-15,150,'c'],[20.2,19.45,.72,.5,0,142,'r'],[17.0,15.4,1.35,.85,0,82,'p'],[17.0,17.8,2.0,1.2,0,92,'c'],[15.6,18.2,1.0,.8,0,95,'c'],[12.6,18.6,.8,.5,0,55,'c'],
 // Côte d'Azur : corniches, collines de Grasse et de Vence
 [25.85,18.42,1.3,.4,-5,265,'a'],[24.55,18.82,.35,.25,0,110,'c'],[22.3,18.28,1.5,.42,-8,165,'c'],[21.0,18.85,.8,.5,0,95,'c'],[26.9,17.9,.8,.5,0,320,'a']];
/* les Alpes : masque (zone de montagne) défini par une frontière tracée */
C7.alpEdge=[[18.3,8.3],[18.1,10.5],[18.0,13.0],[18.6,15.0],[19.4,16.6],[20.6,17.6],[22.0,17.5],[23.0,17.2],[24.1,17.8],[25.2,18.2],[26.5,18.1],[28.5,17.6],[32,17.4]];
/* ---------- villes : [nom, rang, x, z, région, options] ---------- */
// rang 0 capitale, 1 grande ville, 2 ville moyenne, 3 bourg ou village. Options : c côte, h perché, s station, v vignoble, m monument majeur
C7.towns=[
 ['Paris',0,14.0,5.2,'idf'],
 ['Rouen',1,8.55,2.72,'nor'],['Le Havre',1,5.78,3.0,'nor','c'],['Reims',1,20.3,3.25,'cha'],['Lyon',1,14.45,13.2,'rho'],['Marseille',1,12.95,19.5,'pro','c'],['Toulon',1,16.0,20.48,'pro','c'],['Nice',1,24.05,18.62,'azu','c'],
 ['Versailles',2,13.0,5.72,'idf'],['Saint-Denis',2,14.2,3.62,'idf'],['Pontoise',2,12.72,3.82,'idf'],['Meaux',2,16.45,4.7,'idf'],['Melun',2,15.2,7.18,'idf'],['Fontainebleau',2,15.55,7.92,'idf'],['Étampes',2,13.45,8.2,'idf'],['Mantes-la-Jolie',2,11.9,4.6,'idf'],
 ['Caen',2,2.72,5.35,'nor'],['Évreux',2,8.95,5.4,'nor'],['Dieppe',2,9.7,.62,'nor','c'],['Lisieux',2,5.35,5.45,'nor'],['Vernon',2,10.85,4.2,'nor'],
 ['Épernay',2,19.6,4.95,'cha','v'],['Châlons-en-Champagne',2,22.95,5.25,'cha'],
 ['Auxerre',2,11.45,9.75,'rho'],['Dijon',2,16.15,10.45,'rho'],['Beaune',2,15.55,11.35,'rho','v'],['Mâcon',2,14.95,12.55,'rho'],['Valence',2,13.85,15.0,'rho'],['Le Puy-en-Velay',2,6.4,14.2,'cen'],
 ['Avignon',2,12.2,16.72,'pro'],['Aix-en-Provence',2,13.35,18.5,'pro'],['Arles',2,11.32,18.02,'pro'],['Salon-de-Provence',2,12.25,18.15,'pro'],['Draguignan',2,18.4,18.35,'pro'],['Sisteron',2,18.35,14.25,'alp'],
 ['Cannes',2,21.6,19.22,'azu','c'],['Antibes',2,22.62,19.32,'azu','c'],['Grasse',2,21.45,18.42,'azu'],['Fréjus',2,19.7,19.78,'azu','c'],['Menton',2,27.3,18.42,'azu','c'],['Monaco',2,26.22,18.66,'mon','c'],
 ['Digne-les-Bains',2,18.62,13.3,'alp'],['Gap',2,21.0,10.85,'alp'],['Briançon',2,24.55,9.55,'alp'],
 // bourgs et villages nommés par le plan
 ['Saint-Germain-en-Laye',3,12.88,4.78,'idf'],['Rambouillet',3,11.95,7.0,'idf'],['Provins',3,17.95,7.15,'idf'],['Barbizon',3,15.0,7.72,'idf'],['Chevreuse',3,12.75,6.42,'idf'],['Auvers-sur-Oise',3,13.45,3.4,'idf'],
 ['Moret-sur-Loing',3,16.05,8.38,'idf'],['Milly-la-Forêt',3,14.45,8.45,'idf'],['Vincennes',3,15.6,5.05,'idf'],['Boulogne-Billancourt',3,12.85,5.35,'idf'],
 ['Fécamp',3,6.52,1.15,'nor','c'],['Étretat',3,5.52,1.82,'nor','c'],['Honfleur',3,5.78,4.12,'nor','c'],['Deauville',3,4.55,4.6,'nor','c'],['Trouville',3,5.08,4.36,'nor','c'],['Bayeux',3,1.05,5.72,'nor'],['Giverny',3,11.18,4.0,'nor'],
 ['Gisors',3,11.15,2.55,'nor'],['Lyons-la-Forêt',3,10.05,2.3,'nor'],['Les Andelys',3,10.05,3.75,'nor'],['Jumièges',3,7.45,3.62,'nor'],['Cabourg',3,3.65,4.85,'nor','c'],['Arromanches',3,1.45,5.45,'nor','c'],
 ['Hautvillers',3,19.95,4.62,'cha','v'],['Aÿ',3,20.25,4.95,'cha','v'],['Verzenay',3,20.85,3.85,'cha','v'],['Sainte-Menehould',3,26.3,4.9,'cha'],
 ['Vézelay',3,9.3,11.0,'rho','h'],['Semur-en-Auxois',3,13.2,10.3,'rho'],['Avallon',3,10.4,10.8,'rho'],['Cluny',3,14.1,12.0,'rho'],['Vienne',3,14.75,14.75,'rho'],['Tournon-sur-Rhône',3,13.42,14.7,'rho'],['Montélimar',3,13.55,15.75,'rho'],['Orange',3,12.95,16.25,'pro'],
 ['Gordes',3,13.5,17.05,'pro','h'],['Roussillon',3,13.85,17.15,'pro','h'],['Cavaillon',3,12.82,17.42,'pro'],['Les Baux-de-Provence',3,11.82,17.62,'pro','h'],['Saint-Rémy-de-Provence',3,12.05,17.42,'pro'],['Cassis',3,13.92,20.16,'pro','c'],['La Ciotat',3,14.5,20.28,'pro','c'],
 ['Les Saintes-Maries-de-la-Mer',3,9.65,19.55,'pro','c'],['Aigues-Mortes',3,8.5,19.2,'pro'],['Manosque',3,16.3,16.45,'pro'],['Moustiers-Sainte-Marie',3,18.45,16.65,'pro','h'],['Saint-Tropez',3,18.42,20.48,'pro','c'],['Hyères',3,16.95,20.95,'pro','c'],
 ['Villefranche-sur-Mer',3,24.65,18.72,'azu','c'],['Beaulieu-sur-Mer',3,25.08,18.74,'azu','c'],['Èze',3,25.5,18.58,'azu','h'],['Vence',3,23.15,17.92,'azu'],['Saint-Paul-de-Vence',3,23.0,18.2,'azu','h'],['Saint-Raphaël',3,20.15,19.62,'azu','c'],['Cagnes-sur-Mer',3,23.0,18.85,'azu','c'],
 ['Peillon',3,24.95,17.82,'alp','h'],['Sainte-Agnès',3,26.85,18.08,'alp','h'],['Coaraze',3,24.9,17.15,'alp','h'],['Lucéram',3,25.55,16.85,'alp','h'],['Utelle',3,24.15,16.55,'alp','h'],['Saorge',3,27.4,15.58,'alp','h'],
 ['Gourdon',3,21.6,17.88,'azu','h'],['Tourrettes-sur-Loup',3,22.5,17.85,'azu','h'],['Saint-Martin-Vésubie',3,25.0,14.05,'alp'],['Sospel',3,26.7,17.05,'alp'],['Breil-sur-Roya',3,27.2,16.3,'alp'],['Tende',3,27.45,14.4,'alp'],
 ['Puget-Théniers',3,20.75,15.55,'alp'],['Entrevaux',3,19.68,15.5,'alp','h'],['Valberg',3,21.7,14.25,'alp','s'],['Auron',3,23.25,13.3,'alp','s'],['Isola 2000',3,24.55,12.95,'alp','s'],['Barcelonnette',3,22.3,11.55,'alp'],
 ['Castellane',3,19.65,16.35,'alp'],['Annot',3,19.1,15.4,'alp'],['Embrun',3,22.9,10.2,'alp'],['Lantosque',3,24.4,15.25,'alp']];
/* villages de densification, par région (noms réels) */
C7.pool={
 idf:['L’Isle-Adam','La Roche-Guyon','Montfort-l’Amaury','Houdan','Dourdan','Chantilly','Coulommiers','Nemours','Magny-en-Vexin','Marly-le-Roi','Poissy','Conflans-Sainte-Honorine','Corbeil','Lagny-sur-Marne','Brie-Comte-Robert','Rozay-en-Brie','Larchant','Bourron-Marlotte','Samois-sur-Seine','Grez-sur-Loing','Méréville','Limours','Neauphle-le-Château','Septeuil','Marines','Luzarches','Écouen','Ermenonville','Dammartin-en-Goële','Crécy-la-Chapelle','Jouarre','La Ferté-sous-Jouarre','Château-Landon','Bray-sur-Seine','Donnemarie-Dontilly','Senlis','Maincy','Blandy-les-Tours','Égreville','Thomery'],
 nor:['Caudebec-en-Caux','Yvetot','Bolbec','Lillebonne','Duclair','Pont-Audemer','Beuzeville','Cormeilles','Beaumont-en-Auge','Pont-l’Évêque','Houlgate','Villers-sur-Mer','Dives-sur-Mer','Ouistreham','Port-en-Bessin','Creully','Falaise','Thury-Harcourt','Clécy','Orbec','Livarot','Vimoutiers','Camembert','Bernay','Le Bec-Hellouin','Brionne','Le Neubourg','Louviers','Pont-de-l’Arche','Elbeuf','Barentin','Varengeville-sur-Mer','Veules-les-Roses','Saint-Valery-en-Caux','Yport','Goderville','Montivilliers','Harfleur','Cany-Barville','Forges-les-Eaux','Neufchâtel-en-Bray','Gournay-en-Bray','Étrépagny','Breteuil','Conches-en-Ouche','Verneuil-sur-Avre','Mortagne-au-Perche','Bellême','L’Aigle','Sées','Gacé'],
 cha:['Verzy','Bouzy','Ambonnay','Cumières','Mareuil-sur-Aÿ','Avize','Cramant','Le Mesnil-sur-Oger','Vertus','Châtillon-sur-Marne','Dormans','Fismes','Ville-en-Tardenois','Rilly-la-Montagne','Sillery','Suippes','Varennes-en-Argonne','Clermont-en-Argonne','Les Islettes','Montmirail','Sézanne','Mourmelon','Vitry-le-François','Rethel','Attigny','Vouziers','Grandpré','Rocroi','Monthermé','Revin','Givet','Bar-le-Duc','Saint-Dizier','Joinville','Montier-en-Der','Brienne-le-Château'],
 rho:['Noyers','Flavigny-sur-Ozerain','Montbard','Châtillon-sur-Seine','Chablis','Tonnerre','Joigny','Nuits-Saint-Georges','Gevrey-Chambertin','Meursault','Pommard','Chagny','Tournus','Charolles','Paray-le-Monial','Saulieu','Arnay-le-Duc','Pouilly-en-Auxois','Châteauneuf-en-Auxois','Commarin','Tain-l’Hermitage','Pierrelatte','Bollène','Pont-Saint-Esprit','Viviers','Bourg-Saint-Andéol','Louhans','Bourg-en-Bresse','Pérouges','Trévoux','Villefranche-sur-Saône','Beaujeu','Langres','Gray','Auxonne','Seurre'],
 cen:['Château-Chinon','Autun','Clamecy','Lormes','Quarré-les-Tombes','Mende','Florac','Anduze','Saint-Jean-du-Gard','Le Vigan','Meyrueis','Langogne','Aubenas','Vals-les-Bains','Privas','Largentière','Les Vans','Villefort','Le Chambon-sur-Lignon','Yssingeaux','Tence','Annonay','Ambert','La Chaise-Dieu','Brioude','Saugues','Marvejols','Bagnols-les-Bains','Decize','Luzy','Bourbon-Lancy','Corbigny'],
 pro:['Bonnieux','Lourmarin','Ménerbes','Lacoste','Oppède','Apt','Pertuis','Forcalquier','Sault','Banon','Simiane-la-Rotonde','Riez','Valensole','Maussane','Fontvieille','Eygalières','L’Isle-sur-la-Sorgue','Fontaine-de-Vaucluse','Carpentras','Vaison-la-Romaine','Séguret','Gigondas','Bédoin','Malaucène','Pernes-les-Fontaines','Venasque','Lambesc','Rognes','Trets','Puyloubier','Vauvenargues','Gardanne','Aubagne','Gémenos','Le Castellet','Bandol','Sanary-sur-Mer','Ollioules','Bormes-les-Mimosas','Le Lavandou','Collobrières','Grimaud','Ramatuelle','Cogolin','La Garde-Freinet','Sainte-Maxime','Brignoles','Saint-Maximin','Barjols','Cotignac','Lorgues','Salernes','Aups','Tourtour','Martigues','Istres','Saint-Chamas','Saint-Gilles','Tarascon','Beaucaire','Châteauneuf-du-Pape','Villeneuve-lès-Avignon','Roquemaure'],
 azu:['Mougins','Valbonne','Biot','Saint-Laurent-du-Var','Villeneuve-Loubet','La Colle-sur-Loup','Saint-Jeannet','Gattières','Carros','Le Broc','Mandelieu','Théoule-sur-Mer','Le Cannet','Vallauris','Cabris','Saint-Cézaire-sur-Siagne','Fayence','Seillans','Callian','Montauroux','Bargemon','Roquebrune-Cap-Martin','Gorbio','Castellar','La Turbie','Cap-d’Ail','Saint-Jean-Cap-Ferrat','Falicon','Aspremont','Tourrette-Levens','Contes','Drap','Peille'],
 alp:['Roquebillière','Belvédère','Venanson','La Bollène-Vésubie','Saint-Sauveur-sur-Tinée','Saint-Étienne-de-Tinée','Isola','Clans','Ilonse','Roure','Beuil','Guillaumes','Péone','Châteauneuf-d’Entraunes','Colmars','Allos','Thorame','Saint-André-les-Alpes','Barrême','Seyne','Guillestre','Mont-Dauphin','Vars','Jausiers','Pra-Loup','Chorges','Tallard','Laragne','Serres','La Brigue','Fontan','Saint-Dalmas-de-Tende','Moulinet','L’Escarène','Berre-les-Alpes','Levens','Duranus','Villars-sur-Var','Touët-sur-Var','Malaussène','Rigaud','Roquestéron','Gréolières','Coursegoules','Andon','Caille','Séranon','Thorenc','Le Monêtier-les-Bains','Serre-Chevalier','Névache','L’Argentière-la-Bessée']};
/* région → ancien code (0 Île-de-France et nord, 1 Alpes, 2 Côte d’Azur, 3 Provence) et style de bâti */
C7.REGOLD={idf:0,nor:0,cha:0,rho:0,cen:0,alp:1,azu:2,mon:2,pro:3};
C7.STYLE={idf:0,nor:2,cha:0,rho:0,cen:1,alp:5,azu:4,mon:4,pro:1};
C7.REGN={idf:'Île-de-France',nor:'Normandie',cha:'Champagne',rho:'Bourgogne et vallée du Rhône',cen:'Morvan et Massif central',alp:'Alpes du Sud',azu:'Côte d’Azur',mon:'Monaco',pro:'Provence'};
const RC=['idf','nor','cha','rho','cen','alp','azu','pro','mon'],RCI={};RC.forEach((k,i)=>RCI[k]=i);C7.RC=RC;

/* ---------- géométrie ---------- */
let sT=0;/* segD renvoie la distance ; sT garde la position le long du segment (pas de tableau créé à chaque appel) */
const segD=(px,pz,ax,az,bx,bz)=>{const dx=bx-ax,dz=bz-az,L=dx*dx+dz*dz;let t=L?((px-ax)*dx+(pz-az)*dz)/L:0;t=t<0?0:t>1?1:t;sT=t;const x=ax+dx*t-px,z=az+dz*t-pz;return Math.sqrt(x*x+z*z)};
function pip(poly,x,z){let ins=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])ins=!ins}return ins}
/* lissage de Chaikin d'une polyligne (en gardant les extrémités) */
function chaikin(P,n){for(let k=0;k<n;k++){const Q=[P[0]];for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1];Q.push(a.map((v,m)=>typeof v==='number'?v*.75+b[m]*.25:v),a.map((v,m)=>typeof v==='number'?v*.25+b[m]*.75:v))}Q.push(P[P.length-1]);P=Q}return P}
C7.coastSz=x=>{const P=C7.cS;if(!P)return 1e9;x=Math.max(P[0][0],Math.min(P[P.length-1][0],x));/* recherche par moitiés sur le maximum courant : même point que le parcours complet */if(C7.cSm0!==P){C7.cSm0=P;const M=C7.cSm=new Float64Array(P.length);let m=-1e9;for(let i=1;i<P.length;i++){if(P[i][0]>m)m=P[i][0];M[i]=m}M[0]=-1e9}const M=C7.cSm;let lo=1,hi=P.length;while(lo<hi){const m=(lo+hi)>>1;if(M[m]>=x)hi=m;else lo=m+1}for(let i=lo;i<P.length;i++)if(P[i][0]>=x){const a=P[i-1],b=P[i],t=(x-a[0])/((b[0]-a[0])||1);return a[1]+(b[1]-a[1])*t}return P[P.length-1][1]};

/* ---------- génération du relief ---------- */
/* lecture des grandes grilles (50 m) : valeur adoucie ou case la plus proche */
C7.lit=()=>{const{CG,CX,CZ}=C7.grid;C7.bil=(A,x,z)=>{const fx=Math.max(0,Math.min(CX-1.001,x/CG)),fz=Math.max(0,Math.min(CZ-1.001,z/CG)),i=fx|0,j=fz|0,u=fx-i,v=fz-j,k=j*CX+i;return A[k]*(1-u)*(1-v)+A[k+1]*u*(1-v)+A[k+CX]*(1-u)*v+A[k+CX+1]*u*v};C7.near=(A,x,z)=>A[Math.min(CZ-1,Math.round(z/CG))*CX+Math.min(CX-1,Math.round(x/CG))]};
C7.gen=function(W2,seed,r){const MW=WD.MW,MD=WD.MD,G=WD.G,NX=WD.NX,NZ=WD.NZ,t0=performance.now();
 const n1=mkNoise(seed+1),n2=mkNoise(seed+2),n3=mkNoise(seed+3),nm=mkNoise(seed+32),nv=mkNoise(seed+33),nh=mkNoise(seed+34);W2.nd=mkNoise(seed+6);W2.nf=mkNoise(seed+4);
 // Paris d'abord : son cadre donne les points d'entrée et de sortie de la Seine
 const P0={x:14000,z:5200,Rs:TIER_RS[0],sang:.25,ang:.25};const pf=parisFrame(Object.assign({},P0,{pf:null})),R=P0.Rs,pe=pf.L2W(-1.5*R,pf.vr(-1.5*R)),pa=pf.L2W(1.5*R,pf.vr(1.5*R));C7.parisEnds=[-1.5*R-30,1.5*R+30];
 const sv=C7.rivers[0],sa=C7.rivers[1];
 const pe0=pf.L2W(-1.5*R+420,pf.vr(-1.5*R+420));sv.pts=[[pe0.x/K,pe0.z/K,30],[pe.x/K,pe.z/K,30],[12.75,4.95,32],[12.55,4.5,34],[12.2,4.32,34],[11.85,4.45,36],[11.4,4.3,36],[10.95,4.05,38],[10.5,3.65,38],[10.05,3.5,40],[9.6,3.8,40],[9.15,3.62,42],[8.85,3.1,42],[8.5,2.95,44],[8.1,3.05,44],[7.75,3.3,46],[7.55,3.55,46],[7.2,3.35,48],[6.85,3.42,55],[6.5,3.6,70],[6.15,3.55,90]];
 sv.pts=sv.pts.filter((p,i)=>i<2||p[0]<pe.x/K-.12);/* la Seine quitte Paris vers l'ouest sans revenir sur ses pas */
 sa.pts=[[19.6,6.9,6],[19.28,7.55,8],[19.2,8.1,9],[18.75,8.45,10],[18.1,8.9,12],[17.55,9.15,14],[17.0,8.85,18],[17.2,8.85,22],[16.15,8.35,24],[15.5,7.75,26],[15.2,7.0,28],[15.35,6.35,28],[pa.x/K,pa.z/K,30]];
 // polylignes en mètres, lissées
 const toM=P=>P.map(p=>[p[0]*K,p[1]*K,p[2]]);C7.cN=chaikin(toM(C7.coastN),3);C7.cS=chaikin(toM(C7.coastS),3);
 const nmd=mkNoise(seed+41);const meander=(P,amp,key)=>{const out=[];for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/260)),nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L;
  for(let k=0;k<n;k++){const t=k/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,ends=Math.min(1,i===0&&k===0?0:1),d=(nmd(x/1500+key,z/1500)-.5)*2*amp*ends;out.push([x+nx*d,z+nz*d,a[2]+(b[2]-a[2])*t])}}out.push(P[P.length-1]);return out};
 C7.rv=C7.rivers.map((rv,i)=>{const P=toM(rv.pts),big=P[P.length-1][2]>=30,amp=rv.id==='seine'||rv.droit?0:big?180:Math.max(60,P[P.length-1][2]*6);return{...rv,P:chaikin(amp?meander(P,amp,i*3.7):P,3)}});
 /* confluents : un affluent qui s'arrête près d'un fleuve le rejoint vraiment */{const AX=C7.rv.map(rv=>rv.P.slice());const pax=[];for(let u=-1.5*R;u<=1.5*R;u+=40){const q=pf.L2W(u,pf.vr(u));pax.push([q.x,q.z,30])}AX.push(pax);C7.rv.forEach((rv,i)=>{if(rv.n==='Seine'||rv.bord)return;const e=rv.P[rv.P.length-1];let b=null,bd=1100;AX.forEach((A,j)=>{if(j===i)return;for(const q of A){const d=Math.hypot(q[0]-e[0],q[1]-e[1]);if(d<bd){bd=d;b=q}}});if(b&&bd>20){const n=Math.ceil(bd/60);for(let k=1;k<=n;k++)rv.P.push([e[0]+(b[0]-e[0])*k/n,e[1]+(b[1]-e[1])*k/n,e[2]])}})}
 const seaN=[...C7.cN.map(p=>[p[0],p[1]]),[MW*0+(-10),-10],[-10,C7.cN[0][1]]],seaS=[...C7.cS.map(p=>[p[0],p[1]]),[MW+10,MD+10],[-10,MD+10]];
 // grille grossière (50 m) : distance à la mer, aux fleuves, relief de base, masque alpin, région
 const CG=50,CX=Math.ceil(MW/CG)+1,CZ=Math.ceil(MD/CG)+1,N=CX*CZ;const SEA=new Float32Array(N),CLF=new Float32Array(N),RVD=new Float32Array(N).fill(1e9),RVH=new Float32Array(N),RVV=new Float32Array(N),RVB=new Float32Array(N),BASE=new Float32Array(N),ALP=new Float32Array(N),REG7=new Uint8Array(N);
 // seaux de segments (1 km) pour accélérer les distances
 const BK=1000,BX=Math.ceil(MW/BK)+1,BZ=Math.ceil(MD/BK)+1,bucket=(R0)=>{const B=Array.from({length:BX*BZ},()=>[]);return{B,add(s,pad){const x0=Math.max(0,Math.floor((Math.min(s[0],s[2])-pad)/BK)),x1=Math.min(BX-1,Math.floor((Math.max(s[0],s[2])+pad)/BK)),z0=Math.max(0,Math.floor((Math.min(s[1],s[3])-pad)/BK)),z1=Math.min(BZ-1,Math.floor((Math.max(s[1],s[3])+pad)/BK));for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++)B[j*BX+i].push(s)},get(x,z){return B[Math.min(BZ-1,Math.floor(z/BK))*BX+Math.min(BX-1,Math.floor(x/BK))]}}};
 const cb=bucket(),rb=bucket();
 for(const P of[C7.cN,C7.cS])for(let i=0;i<P.length-1;i++)cb.add([P[i][0],P[i][1],P[i+1][0],P[i+1][1],P[i][2]==='f'||P[i+1][2]==='f'?1:P[i][2]==='r'||P[i+1][2]==='r'?.5:0],2600);
 for(const rv of C7.rv){const P=rv.P;let L=rv.plein?3000:0;const cum=[L];for(let i=1;i<P.length;i++){L+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);cum.push(L)}rv.L=L;
  for(let i=0;i<P.length-1;i++){const atS=(cum[i]+cum[i+1])/2;rb.add([P[i][0],P[i][1],P[i+1][0],P[i+1][1],P[i][2],P[i+1][2],rv.V,cum[i],cum[i+1],L,rv.src,rv.fin?1:0],rv.V+900)}}
 for(let j=0;j<CZ;j++)for(let i=0;i<CX;i++){const x=i*CG,z=j*CG,k=j*CX+i;
  // mer
  let best=1e9,cl=0;for(const s of cb.get(x,z)){const d=segD(x,z,s[0],s[1],s[2],s[3]);if(d<best){best=d;cl=s[4]}}
  const inSea=(x<11500&&z<6000&&pip(seaN,x,z))||(z>16500&&pip(seaS,x,z));SEA[k]=inSea?-best:best;CLF[k]=cl;
  // fleuves
  for(const s of rb.get(x,z)){const d=segD(x,z,s[0],s[1],s[2],s[3]),t=sT;if(d<RVD[k]){RVD[k]=d;RVH[k]=s[4]+(s[5]-s[4])*t;RVV[k]=s[6];const pos=s[7]+(s[8]-s[7])*t;/* fond du lit : fondu côté source pour que l’eau s’arrête naturellement */
    const fromSrc=s[10]?s[9]-pos:pos;RVB[k]=s[11]&&pos>s[9]-500?-4.5+6.5*sstep(s[9]-500,s[9],pos):-4.5+6.8*(1-sstep(0,700,fromSrc))}}
 }
 // massifs et relief de base
 const MS=C7.massifs.map(m=>{const a=m[4]*Math.PI/180;return{x:m[0]*K,z:m[1]*K,a:m[2]*K,b:m[3]*K,c:Math.cos(a),s:Math.sin(a),h:m[5],t:m[6]}});
 const alpPoly=[...C7.alpEdge.map(p=>[p[0]*K,p[1]*K]),[MW+10,7800],[29500,8600],[27000,8300],[25200,7500],[23300,7900],[21200,8900],[19600,8700]];
 for(let j=0;j<CZ;j++)for(let i=0;i<CX;i++){const x=i*CG,z=j*CG,k=j*CX+i;
  let h=7+9*n1(x/2600,z/2600)+5*n2(x/900,z/900);/* plaines et plateaux bas */
  for(const m of MS){const dx=x-m.x,dz=z-m.z;if(Math.abs(dx)>m.a*1.6+m.b&&Math.abs(dz)>m.a*1.6+m.b)continue;const u=(dx*m.c+dz*m.s)/m.a,v=(-dx*m.s+dz*m.c)/m.b,e=u*u+v*v;if(e>2.6)continue;
   const w=nh(x/700+m.x*.001,z/700)*.35+.65;let f;if(m.t==='p')f=1-sstep(.55,1.25,e);else if(m.t==='a')f=Math.pow(Math.max(0,1-Math.sqrt(e)/1.25),1.3)*(.75+.25*(1-Math.abs(nh(x/260,z/260)*2-1)));else if(m.t==='r')f=Math.pow(Math.max(0,1-Math.sqrt(e)/1.3),1.1)*(.7+.6*nh(x/180,z/180));else f=Math.pow(Math.max(0,1-e/2.4),1.6);
   h=Math.max(h,7+m.h*f*w)}
  BASE[k]=h;
  // masque alpin, adouci sur 1,5 km
  const inA=pip(alpPoly,x+(W2.nd(x/2600+31,z/2600)-.5)*2400,z+(W2.nd(x/2600+57,z/2600)-.5)*2400);ALP[k]=inA?1:0;
  // région (frontières légèrement ondulées)
  const q=(W2.nd(x/3600,z/3600)-.5)*2600+(W2.nd(x/900+4,z/900)-.5)*700,xx=x+q,zz=z+(W2.nd(x/3600+9,z/3600)-.5)*2600+(W2.nd(x/900+13,z/900)-.5)*700;let rg;
  if(inA&&!(zz>C7.coastSz(xx)-1500&&xx>19000))rg='alp';else if(zz>C7.coastSz(xx)-2100&&xx>19300)rg=(xx>25700&&xx<26700&&zz>18100)?'mon':'azu';
  else if(zz>15800&&xx>9400)rg='pro';else if(zz>14600&&xx>11000&&xx<18500)rg='pro';else if(zz<8600){rg=xx<10900?'nor':xx>18400?'cha':'idf'}else rg=xx<9800?'cen':'rho';
  REG7[k]=RCI[rg]}
 // le masque alpin devient progressif (flou sur 1,5 km)
 {const tmp=new Float32Array(N),RAD=30;for(let p=0;p<2;p++){const src=p?tmp:ALP,dst=p?ALP:tmp;for(let j=0;j<CZ;j++)for(let i=0;i<CX;i++){let s=0,n=0;for(let d=-RAD;d<=RAD;d+=3){const ii=p?i:Math.max(0,Math.min(CX-1,i+d)),jj=p?Math.max(0,Math.min(CZ-1,j+d)):j;s+=src[jj*CX+ii];n++}dst[j*CX+i]=s/n}}}
 /* passage progressif entre plage et falaise (sur 300 m environ) : ni cassure du fond marin, ni marches au rivage */for(let q=0;q<2;q++){const t=new Float32Array(N),R=3;for(let j=0;j<CZ;j++){let a=0;for(let i=-R;i<CX;i++){if(i+R<CX)a+=CLF[j*CX+i+R];if(i-R-1>=0)a-=CLF[j*CX+i-R-1];if(i>=0)t[j*CX+i]=a/(Math.min(CX-1,i+R)-Math.max(0,i-R)+1)}}for(let i=0;i<CX;i++){let a=0;for(let j=-R;j<CZ;j++){if(j+R<CZ)a+=t[(j+R)*CX+i];if(j-R-1>=0)a-=t[(j-R-1)*CX+i];if(j>=0)CLF[j*CX+i]=a/(Math.min(CZ-1,j+R)-Math.max(0,j-R)+1)}}}
 C7.grid={CG,CX,CZ,SEA,CLF,RVD,RVH,RVV,RVB,BASE,ALP,REG7};
 C7.lit();const bil=C7.bil,near=C7.near;
 // ---------- grille fine ----------
 const H=new Float32Array(NX*NZ),ridge=v=>1-Math.abs(v*2-1);
 /* colonnes de la grille grossière, calculées une fois */const cI=new Int32Array(NX),cU=new Float64Array(NX),cR=new Int32Array(NX);for(let i=0;i<NX;i++){const f=Math.max(0,Math.min(CX-1.001,i*G/CG));cI[i]=f|0;cU[i]=f-cI[i];cR[i]=Math.min(CX-1,Math.round(i*G/CG))}
 const bk=(A,k,u,v)=>A[k]*(1-u)*(1-v)+A[k+1]*u*(1-v)+A[k+CX]*(1-u)*v+A[k+CX+1]*u*v;
 const q3=new NoiseG(n3,NX,i=>i*G/150),q2=new NoiseG(n2,NX,i=>i*G/48+9),m1=new NoiseG(nm,NX,i=>i*G/1700),m2=new NoiseG(nm,NX,i=>i*G/640+11),m3=new NoiseG(nm,NX,i=>i*G/230+23),qv=new NoiseG(nv,NX,i=>i*G/3400);
 for(let j=0;j<NZ;j++){const z=j*G,fz=Math.max(0,Math.min(CZ-1.001,z/CG)),jz=fz|0,v=fz-jz,rR=Math.min(CZ-1,Math.round(z/CG))*CX;q3.row(z/150);q2.row(z/48);m1.row(z/1700);m2.row(z/640);m3.row(z/230);qv.row(z/3400);for(let i=0;i<NX;i++){const x=i*G,k=j*NX+i,kc=jz*CX+cI[i],u=cU[i];
  let h=bk(BASE,kc,u,v)+2.2*(q3.at(i)-.5)+1.2*(q2.at(i)-.5);
  // Alpes : arêtes et sommets, vallées larges entre les crêtes ; plus doux près de la côte et vers les Préalpes
  const A=bk(ALP,kc,u,v);if(A>.01){const r1=ridge(m1.at(i)),r2=ridge(m2.at(i)),r3=ridge(m3.at(i));const m=Math.pow(r1,1.6)*.62+r2*r2*.28+r3*.1,vy=Math.abs(qv.at(i)-.5),vm=sstep(.012,.075,vy);
   const g2=(cx,cz,r)=>Math.exp(-((x-cx)*(x-cx)+(z-cz)*(z-cz))/(r*r)),high=Math.min(1,g2(25200,13300,3200)+g2(24300,9300,3000)*1.05+g2(23300,11600,2400)*.75+g2(27500,14800,2200)*.6),amp=230+430*high;h=Math.max(h,8)+A*(40+(.3+.7*vm)*amp*Math.pow(m,1.25))}
  // fleuves : lit, berges, plaine alluviale, versants de la vallée (gorges si la vallée est étroite)
  let rd=bk(RVD,kc,u,v);if(rd<2600){let hw=RVH[rR+cR[i]],V=RVV[rR+cR[i]],bed=RVB[rR+cR[i]];
   if(rd<hw+70){/* distance exacte : la grille de 50 m est trop grossière pour un lit étroit */let bd=1e9,bs=null,bt=0;for(const sg of rb.get(x,z)){const d=segD(x,z,sg[0],sg[1],sg[2],sg[3]);if(d<bd){bd=d;bs=sg;bt=sT}}
    if(bs){rd=bd;hw=bs[4]+(bs[5]-bs[4])*bt;V=bs[6];const pos=bs[7]+(bs[8]-bs[7])*bt,fromSrc=bs[10]?bs[9]-pos:pos;bed=bs[11]&&pos>bs[9]-500?-4.5+6.5*sstep(bs[9]-500,bs[9],pos):-4.5+6.8*(1-sstep(0,700,fromSrc))}}
   let tg;
   /* berge en pente régulière sur deux mailles au moins : le bord de l'eau suit le tracé exact au lieu des marches de la grille */const ra=Math.max(hw*.3,hw-13),rb2=hw+12;if(rd<ra)tg=bed;else if(rd<rb2)tg=bed+(Math.max(bed,2.4)-bed+.1)*(rd-ra)/(rb2-ra);else{const fl=2.4+Math.max(0,bed+2),F=Math.min(300,Math.max(60,V*.22));tg=fl+(h-fl)*sstep(hw+12+F,hw+12+F+V,rd)}/* fond de vallée plat : place pour la route, le rail et le village */
   if(tg<h)h=tg}
  // mer : profondeur, plages, falaises (la Côte d'Albâtre et les calanques tombent à pic)
  /* le rivage est une pente continue qui passe par zéro exactement sur le trait de côte : plus de dents de scie */
  const s=bk(SEA,kc,u,v);if(s>=260){H[k]=h;continue}const cl=bk(CLF,kc,u,v),fa=sstep(.45,.85,cl)*(s>0?sstep(7,18,h):1),pt=.07+.16*sstep(.15,.5,cl);
  if(s<0){const d=-s,fond=-(1.6+(nh(x/400,z/400)-.5)*2.4)-Math.min(1,d/(260+640*(1-fa)))*(25+5*fa)-fa*6*sstep(0,40,d);h=Math.min(h,Math.max(fond,-d*pt))}
  else if(s<260){const L=cl>.3?110:260,bh=1.5+.7*sstep(.15,.5,cl)+(cl>.3?nh(x/60,z/60)*1.6*sstep(12,40,s):0),plage=Math.min(s*pt,bh+(h-bh)*sstep(26,L+40,s)),fal=s<15?s*pt:15*pt+Math.max(0,h-15*pt)*sstep(15,z>16500?62:32,s);h=Math.min(h,plage+(fal-plage)*fa)}
  H[k]=h}}
 // ---------- bassins des ports (Vieux-Port de Marseille, port Lympia à Nice, port Hercule à Monaco) ----------
 C7.harbors=[{town:'Marseille',x:12780,z:19560,L:720,W:250,ux:0,uz:1},{town:'Nice',x:24360,z:18880,L:380,W:150,ux:0,uz:1},{town:'Monaco',x:26300,z:18760,L:300,W:210,ux:.3,uz:.95}];
 for(const hb of C7.harbors){const l=Math.hypot(hb.ux,hb.uz);hb.ux/=l;hb.uz/=l;const R=hb.L*.5+hb.W,i0=Math.max(0,Math.floor((hb.x-R)/G)),i1=Math.min(NX-1,Math.ceil((hb.x+R)/G)),j0=Math.max(0,Math.floor((hb.z-R)/G)),j1=Math.min(NZ-1,Math.ceil((hb.z+R)/G));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const dx=i*G-hb.x,dz=j*G-hb.z,u=dx*hb.ux+dz*hb.uz,v=-dx*hb.uz+dz*hb.ux;/* fond arrondi côté terre, ouvert côté mer */const du=Math.max(0,-u-hb.L*.5+hb.W*.5),inside=Math.hypot(du,Math.abs(v))<hb.W*.5&&u<hb.L*.5+300;if(inside){const k=j*NX+i;H[k]=Math.min(H[k],-5.5*(1-sstep(hb.L*.5-20,hb.L*.5+300,u)))}}}
 // ---------- villes : terrain préparé (plateau doux, ou piton pour les villages perchés) ----------
 C7.genH=H;C7.tGen=Math.round(performance.now()-t0);return H};

/* plateau doux sous chaque ville, piton sous un village perché */
C7.plateaux=function(W2,encore){const G=WD.G,NX=WD.NX,NZ=WD.NZ,H0=W2.H0,Hh=W2.Hh,g=C7.grid,HH=encore?(x,z)=>W2.h0At(x,z):C7.H,r=encore?()=>.5:C7.r_;
 for(const t of W2.towns){if(t.tier===0)continue;const R=t.Rs*(t.perche?1:1.05),Rt=R+(t.perche?300:220),i0=Math.max(0,Math.floor((t.x-Rt)/G)),i1=Math.min(NX-1,Math.ceil((t.x+Rt)/G)),j0=Math.max(0,Math.floor((t.z-Rt)/G)),j1=Math.min(NZ-1,Math.ceil((t.z+Rt)/G));
  const hs=[];for(let a=0;a<24;a++)for(const f of[0,.4,.8]){const h=HH(t.x+Math.cos(a*.26)*R*f,t.z+Math.sin(a*.26)*R*f);if(h>1.5)hs.push(h)}hs.sort((a,b)=>a-b);let base=hs.length?hs[(hs.length*.5)|0]:4;base=Math.max(base,3.2);
  if(t.perche){const top=encore?t.y0*.85+Math.max(base,HH(t.x,t.z))*.15:Math.max(base,HH(t.x,t.z))+(t.reg7==='alp'?62:42)+r()*24;t.y0=top;
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*NX+i,d=Math.hypot(i*G-t.x,j*G-t.z);if(H0[k]<-.5)continue;const f=d<R*.85?1:1-sstep(R*.85,Rt,d);const tg=top-(d<R*.85?0:(d-R*.85)*.42);const v=Math.max(H0[k],H0[k]*(1-f)+Math.min(top,tg)*f);H0[k]=v;Hh[k]=v}}
  else{for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*NX+i,d=Math.hypot(i*G-t.x,j*G-t.z),x=i*G,z=j*G;if(H0[k]<1)continue;const rd=C7.bil(g.RVD,x,z);if(rd<C7.near(g.RVH,x,z)+14)continue;
    const f=1-sstep(R*.7,Rt,d),tg=base+(H0[k]-base)*.18;const v=H0[k]*(1-f)+tg*f;H0[k]=v;Hh[k]=v}}}};
/* ---------- placement des villes ---------- */
C7.place=function(W2,r){C7.r_=r;const MW=WD.MW,MD=WD.MD,G=WD.G,NX=WD.NX,NZ=WD.NZ,H0=W2.H0,Hh=W2.Hh,g=C7.grid;W2.towns=[];
 const mk=(name,tier,x,z,rg,opt='')=>{const hb=REALPOP[name];/* le rang suit les habitants */if(tier===3&&hb>=12000&&!/h/.test(opt))tier=2;const alea=r(),Rs=tier===0?TIER_RS[0]:TAILLE.ray(hb||1500*(.6+alea*.9),/h/.test(opt));
  const t={name,tier,Rs,x,z,ang:r()*Math.PI/2,ti:W2.towns.length,pop:Math.round(TIER_POP[tier]*(tier===0?1:.8+r()*.4)),slots:[],blocked:new Set(),style:name==='Paris'?3:C7.STYLE[rg],seed:(r()*1e6)|0,parks:[],cum:[],reg:C7.REGOLD[rg],reg7:rg};
  if(/c/.test(opt))t.coast=1;if(/h/.test(opt))t.perche=1;if(/s/.test(opt)){t.station=1;t.tou=1}if(/v/.test(opt))t.vigne=1;if(rg==='azu'||rg==='mon')t.tou=1;W2.towns.push(t);return t};
 // 1) villes de la liste, aux positions dessinées ; une ville trop près d'un fleuve est poussée sur sa rive
 for(const[n,tier,x,z,rg,opt]of C7.towns){let X=x*K,Z=z*K;if(typeof BANL!=='undefined'){const q=BANL.recule(n,X,Z,W2.towns);if(q){X=q[0];Z=q[1]}}const Rs=tier?TAILLE.ray(REALPOP[n]||1500,/h/.test(opt||'')):TIER_RS[0];/* aucune ville de banlieue ne déborde sur Paris */if(tier>0){const P0=W2.towns[0],dx=X-P0.x,dz=Z-P0.z,d=Math.hypot(dx,dz)||1,m=P0.Rs*1.0+Rs*1.08+80;if(d<m){X=P0.x+dx/d*m;Z=P0.z+dz/d*m}}
  if(tier>0){for(let it=0;it<30;it++){const rd=C7.bil(g.RVD,X,Z),hw=C7.near(g.RVH,X,Z);const need=hw+Math.min(Rs*.35,90)+25;if(rd>=need)break;const e=40,gx=C7.bil(g.RVD,X+e,Z)-C7.bil(g.RVD,X-e,Z),gz=C7.bil(g.RVD,X,Z+e)-C7.bil(g.RVD,X,Z-e),L=Math.hypot(gx,gz)||1;X+=gx/L*30;Z+=gz/L*30}
   // une ville côtière ne doit pas être dans l'eau : on recule vers la terre
   for(let it=0;it<40;it++){const s=C7.bil(g.SEA,X,Z);if(s>(/c/.test(opt||'')?Math.min(Rs*.5,160):Rs*.8))break;const e=40,gx=C7.bil(g.SEA,X+e,Z)-C7.bil(g.SEA,X-e,Z),gz=C7.bil(g.SEA,X,Z+e)-C7.bil(g.SEA,X,Z-e),L=Math.hypot(gx,gz)||1;X+=gx/L*30;Z+=gz/L*30}}
  mk(n,tier,X,Z,rg,opt||'')}
 if(typeof BANL!=='undefined')BANL.poser(W2,mk);
 const P=W2.towns[0];P.sang=.25;P.sangFix=.25;P.seineEnds=C7.parisEnds;P.ang=.25;
 // 2) densification : un village tous les 1,5 à 2 km environ, avec un nom réel de la région
 const used=new Set(W2.towns.map(t=>t.name)),pools={};for(const k in C7.pool){pools[k]=C7.pool[k].filter(n=>!used.has(n));for(let i=pools[k].length-1;i>0;i--){const j=(r()*(i+1))|0;[pools[k][i],pools[k][j]]=[pools[k][j],pools[k][i]]}}
 const gap=t=>t.tier===0?3400:t.tier===1?2300:t.tier===2?1600:1250;
 for(let k=0;k<60000;k++){const x=600+r()*(MW-1200),z=600+r()*(MD-1200);if(C7.bil(g.SEA,x,z)<320)continue;if(C7.bil(g.RVD,x,z)<C7.near(g.RVH,x,z)+160)continue;
  const rg=C7.RC[C7.near(g.REG7,x,z)],pool=pools[rg==='mon'?'azu':rg];if(!pool||!pool.length)continue;
  if(W2.towns.some(t=>Math.hypot(t.x-x,t.z-z)<gap(t)))continue;
  const h=C7.H(x,z);if(h<2.5||h>520)continue;let sl=0;for(let a=0;a<8;a++){const xx=x+Math.cos(a*.785)*120,zz=z+Math.sin(a*.785)*120;sl=Math.max(sl,Math.abs(C7.H(xx,zz)-h))}if(sl>(rg==='alp'?45:22))continue;
  mk(pool.pop(),3,x,z,rg,'')}
 if(typeof VRAIES17!=='undefined'){const V={};for(const[n,,x,z]of C7.towns)V[n]=[x*K,z*K];for(const t of W2.towns)if(t.ban)used.add(t.name);VRAIES17.nomme(W2.towns.filter(t=>!used.has(t.name)),V);for(const t of W2.towns)if(!used.has(t.name)&&!t.perche)t.Rs=TAILLE.ray(TAILLE.hab(t))}
 /* villages du littoral : tirage à part, le reste de la carte ne change pas */
 if(typeof RIV12!=='undefined'){const r0=r;r=rng((W2.seed||7)^90817);for(const[n,x,z]of RIV12.villes){if(W2.towns.some(t=>Math.hypot(t.x-x*K,t.z-z*K)<240))continue;const a=W2.towns.find(t=>t.name===n);if(a){const p=pools.azu.length?pools.azu.pop():null;if(p)a.name=p;else continue}else if(pools.azu.includes(n))pools.azu.splice(pools.azu.indexOf(n),1);mk(n,3,x*K,z*K,C7.RC[C7.near(g.REG7,x*K,z*K)]==='alp'?'alp':'azu','c')}r=r0}
 /* deux villes voisines ne se chevauchent pas : la plus grande des deux se resserre d'abord */
 {const V=W2.towns.slice(1).sort((a,b)=>b.Rs-a.Rs),bon=(t,x,z)=>{if(x<t.Rs+80||z<t.Rs+80||x>MW-t.Rs-80||z>MD-t.Rs-80)return false;const rd=C7.bil(g.RVD,x,z),hw=C7.near(g.RVH,x,z);if(rd<hw+Math.min(t.Rs*.35,90)+25||C7.bil(g.SEA,x,z)<t.Rs*.8)return false;const h=C7.H(x,z);let sl=0;for(let a=0;a<8;a++)sl=Math.max(sl,Math.abs(C7.H(x+Math.cos(a*.785)*t.Rs*.7,z+Math.sin(a*.785)*t.Rs*.7)-h));return sl<Math.max(40,t.Rs*.13)},P=W2.towns[0];
  /* la petite ville recule tant que la place le permet ; sinon elle se resserre, puis la grande */
  for(let it=0;it<10;it++)for(let i=0;i<V.length;i++)for(let j=i+1;j<V.length;j++){const a=V[i],b=V[j],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)||1,s=(a.Rs+b.Rs)*1.04;if(d>=s)continue;/* une ville vraie ne bouge jamais à cause d'une banlieue */if(!!(a.ban&&!a.fort)!==!!(b.ban&&!b.fort)){const n=a.ban&&!a.fort?a:b,o=n===a?b:a,q=Math.max(165,d/1.02-o.Rs);if(q<n.Rs)n.Rs=q;continue}if(it<7&&!b.coast&&!b.perche&&!b.station&&!b.ban){const a0=Math.atan2(dz,dx);let ok=false;for(const da of[0,.35,-.35,.7,-.7,1.05,-1.05]){const x=a.x+Math.cos(a0+da)*(s+8),z=a.z+Math.sin(a0+da)*(s+8);if(Math.hypot(x-b.x,z-b.z)>950||Math.hypot(x-P.x,z-P.z)<P.Rs+b.Rs*1.08+80||!bon(b,x,z))continue;if(V.some(o=>o!==b&&o!==a&&o.Rs>b.Rs&&Math.hypot(o.x-x,o.z-z)<(o.Rs+b.Rs)*1.02))continue;b.x=x;b.z=z;ok=true;break}if(ok)continue}
   if(it<3)continue;/* une commune de banlieue se serre toujours avant une vraie ville */if(a.ban&&!a.fort&&(!b.ban||b.fort||a.Rs>300)){const q=Math.max(170,d/1.02-b.Rs);if(q<a.Rs)a.Rs=q;if(d>=(a.Rs+b.Rs)*1.01)continue}else if(b.ban&&!b.fort&&(!a.ban||a.fort)){const q=Math.max(170,d/1.02-a.Rs);if(q<b.Rs)b.Rs=q;if(d>=(a.Rs+b.Rs)*1.01)continue}const m=TAILLE.ray(TAILLE.hab(b),b.perche)*.68,q=Math.max(m,d/1.04-a.Rs);b.Rs=Math.min(b.Rs,q);if(d<(a.Rs+b.Rs)*1.04)a.Rs=Math.max(a.Rs*.9,d/1.04-b.Rs)}}
 // 3) terrain des villes : plateau doux autour du centre, piton pour les villages perchés
 C7.plateaux(W2);
 /* autour d'un port, la ville descend en amphithéâtre jusqu'aux quais : jamais de falaise au bord du bassin */
 for(const h of C7.harbors||[]){const R=430,i0=Math.max(0,Math.floor((h.x-R-h.L/2)/G)),i1=Math.min(NX-1,Math.ceil((h.x+R+h.L/2)/G)),j0=Math.max(0,Math.floor((h.z-R-h.L/2)/G)),j1=Math.min(NZ-1,Math.ceil((h.z+R+h.L/2)/G));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*NX+i;if(H0[k]<2.6)continue;const rx=i*G-h.x,rz=j*G-h.z,u=Math.abs(rx*h.ux+rz*h.uz)-h.L/2,v=Math.abs(-rx*h.uz+rz*h.ux)-h.W/2,d=Math.hypot(Math.max(0,u),Math.max(0,v));const lim=2.6+Math.max(0,Math.min(d,170)-34)*.13+Math.max(0,d-170)*.3;if(H0[k]>lim){H0[k]=lim;Hh[k]=lim}}}
};
/* hauteur pendant la génération (avant que W.H0 existe) */
C7.H=(x,z)=>{const H=C7.genH||W.H0,G=WD.G;x=Math.max(0,Math.min(WD.MW-.01,x))/G;z=Math.max(0,Math.min(WD.MD-.01,z))/G;const i=x|0,j=z|0,u=x-i,v=z-j,N=WD.NX;return H[j*N+i]*(1-u)*(1-v)+H[j*N+i+1]*u*(1-v)+H[(j+1)*N+i]*(1-u)*v+H[(j+1)*N+i+1]*u*v};
/* région fine d'un point (codes C7.RC) */
/* hauteur permise près de la mer : pente douce sur 13 m, puis versant ; bassins des ports et Rocher de Monaco exclus */
C7.rive=(x,z,h)=>{const g=C7.grid;if(!g||h<=0)return h;const s=C7.bil(g.SEA,x,z);if(s<=0||s>=24)return h;for(const b of C7.harbors||[])if(Math.hypot(b.x-x,b.z-z)<b.L*.5+b.W+260)return h;return Math.min(h,s*.4+Math.max(0,s-13)*2.6)};
C7.region=(x,z)=>{if(!C7.grid)return'idf';return C7.RC[C7.near(C7.grid.REG7,x,z)]};
})();

/* ---------- branchements dans le monde existant ---------- */
{const _gen=W.gen;W.gen=function(seed){if(!C7.on())return _gen.call(this,seed);
 const t00=performance.now();this.seed=seed;this.HO=null;SLOT.vide();const r=rng(seed);
 const H=C7.gen(this,seed,r);this.H0=H;this.Hh=Float32Array.from(H);C7.genH=null;
 const nf=this.nf;this.forestN=(x,z)=>.62*nf(x/420,z/420)+.38*nf(x/110+20,z/110);this.riverZ=null;
 REG.coast=C7.coastSz;REG.alp=(x,z)=>C7.grid?C7.bil(C7.grid.ALP,x,z):0;REG.box={x0:18000,x1:WD.MW,z0:8000,z1:18600};REG.lake=null;
 const T=[performance.now()],tk=()=>T.push(performance.now());tk();this.marks=[];this.placeTowns(r);if(typeof RELIEF17!=='undefined'){RELIEF17(this);C7.plateaux(this,1);RELIEF17(this,1);if(typeof N17!=='undefined')N17.buttes(this)}tk();this.placeInds(r);tk();RD.gen(r);tk();for(const t of this.towns)makeSlots(t);if(typeof EPUR12!=='undefined')try{EPUR12.fait()}catch(e){console.error('épure',e)}tk();this.placeMarks(r);tk();if(typeof R7!=='undefined'){R7.check();if(typeof ORDRE17!=='undefined')try{ORDRE17.fait()}catch(e){console.error('ordre',e)}R7.imprint();if(typeof PONT!=='undefined')PONT.analyse(true);if(typeof QUAI!=='undefined'){QUAI.find();QUAI.creuser();QUAI.dirty=true}if(typeof PONT!=='undefined'&&PONT.recaler)PONT.recaler();if(typeof RES17!=='undefined'&&RES17.ouverts)try{RES17.ouvrages();RES17.ouverts()}catch(e){console.error('ponts ouverts',e)}if(typeof BANL!=='undefined')try{BANL.debut()}catch(e){console.error('ponts ouverts',e)}RD.genRonds();RD.mkGrid();try{blockFootprints(this);if(typeof ORDRE17!=='undefined')ORDRE17.sec()}catch(e){console.error(e)}}tk();if(typeof HAM17!=="undefined")try{HAM17.gen()}catch(e){console.error("hameaux",e)}this.placeTrees(r);tk();
 this.genT=T.map((v,i)=>i?Math.round(v-T[i-1]):Math.round(v-t00))}}
{const _pt=W.placeTowns;W.placeTowns=function(r){if(!C7.on())return _pt.call(this,r);C7.place(this,r);{const g=C7.grid,H=this.H0,q=Math.round(g.CG/WD.G);for(let j=0;j<g.CZ-1;j++)for(let i=0;i<g.CX-1;i++){const k=j*g.CX+i,a=g.SEA[k],b=g.SEA[k+1],c=g.SEA[k+g.CX],d=g.SEA[k+g.CX+1];if(Math.min(a,b,c,d)>24||Math.max(a,b,c,d)<0)continue;for(let v=0;v<q;v++)for(let u=0;u<q;u++){const I=i*q+u,J=j*q+v;if(I>=WD.NX||J>=WD.NZ)continue;const n=J*WD.NX+I;H[n]=C7.rive(I*WD.G,J*WD.G,H[n])}}}this.Hh.set(this.H0);if(this.towns[0]&&this.towns[0].tier===0)carveSeine(this.towns[0])}}
{const _ra=regionAt;regionAt=function(x,z){if(!C7.on())return _ra(x,z);return C7.REGOLD[C7.region(x,z)]}}
{const _es=W.edgeSea;W.edgeSea=function(x,z){if(!C7.on())return _es.call(this,x,z);return C7.grid?C7.bil(C7.grid.SEA,x,z)<0:false}}
/* populations vers 1900 des villes de la nouvelle carte, et stations de ski des Alpes du Sud */
Object.assign(REALPOP,{'Lyon':459000,'Marseille':491000,'Toulon':101000,'Nice':105000,'Saint-Denis':61000,'Caen':44000,'Lisieux':16000,'Dieppe':23000,'Mantes-la-Jolie':8000,'Fontainebleau':14000,'Auxerre':18000,'Dijon':71000,'Beaune':13000,'Mâcon':19000,'Valence':26000,'Le Puy-en-Velay':21000,
 'Draguignan':9000,'Sisteron':3500,'Digne-les-Bains':7000,'Gap':10000,'Briançon':7000,'Monaco':15000,'Fréjus':4000,'Châlons-en-Champagne':27000,'Épernay':20000,'Vincennes':30000,'Boulogne-Billancourt':43000,'Saint-Germain-en-Laye':17000,'Rambouillet':6000,'Provins':8000,'Hautvillers':800,'Aÿ':6000,
 'Verzenay':1500,'Sainte-Menehould':5000,'Vézelay':800,'Semur-en-Auxois':4000,'Avallon':6000,'Cluny':4000,'Vienne':24000,'Tournon-sur-Rhône':5000,'Montélimar':13000,'Orange':10000,'Roussillon':1200,'Les Baux-de-Provence':400,'Saint-Rémy-de-Provence':6000,'Cassis':2000,'La Ciotat':12000,
 'Les Saintes-Maries-de-la-Mer':900,'Aigues-Mortes':4000,'Manosque':5000,'Moustiers-Sainte-Marie':700,'Hyères':17000,'Saint-Paul-de-Vence':1000,'Cagnes-sur-Mer':3500,'Peillon':600,'Sainte-Agnès':400,'Coaraze':500,'Lucéram':1000,'Utelle':1500,'Saorge':1500,'Gourdon':300,'Tourrettes-sur-Loup':1400,
 'Saint-Martin-Vésubie':1800,'Sospel':3500,'Breil-sur-Roya':2500,'Tende':2000,'Puget-Théniers':1300,'Entrevaux':1000,'Valberg':150,'Auron':120,'Isola 2000':60,'Barcelonnette':2500,'Castellane':1700,'Annot':1000,'Embrun':4000,'Lantosque':1200,'Jumièges':1500,'Cabourg':1500,'Arromanches':400,
 'Les Andelys':6000,'Bayeux':8000,'Honfleur':9000,'Deauville':3000,'Trouville':6000,'Étretat':2000,'Fécamp':16000,'Giverny':300,'Gisors':4500,'Lyons-la-Forêt':1300,'Saint-Raphaël':5000,'Saint-Tropez':3500});
Object.assign(SKI_TOWNS,{'Valberg':[1936,2],'Auron':[1937,3],'Isola 2000':[1971,3],'Barcelonnette':[1961,2]});
