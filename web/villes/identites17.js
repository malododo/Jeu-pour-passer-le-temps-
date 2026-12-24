/* 3.13 — LA CARTE D'IDENTITÉ DE CHAQUE VILLE : écrite avant de dessiner. Une ligne par ville :
   silhouette | quartiers (3 à 5) | lieux qu'on ne voit que là | matière et couleur | règle de jeu */
'use strict';
const IDENT17=(t=>{const o={};for(const l of t.trim().split('\n')){const[n,s,q,u,m,r]=l.split('|').map(x=>x.trim());o[n]={s,q:q.split(',').map(x=>x.trim()),u:u.split(',').map(x=>x.trim()),m,r}}return o})(`
Paris|La tour Eiffel, le Sacré-Cœur sur sa butte et la Seine en arc|Île de la Cité, Marais, Montmartre, Quartier latin, Champs-Élysées|Tour Eiffel, Notre-Dame, Opéra Garnier, Arc de Triomphe|Pierre blonde, toits de zinc gris-bleu|Le métro remplit les rues : sans lui, les bus du centre se bloquent
Rouen|Trois flèches gothiques au-dessus de la Seine|Vieux Rouen, Rive gauche, Saint-Sever, Côte Sainte-Catherine|Gros-Horloge, aître Saint-Maclou, port fluvial|Colombages colorés, ardoise|Le port donne du fret toute l'année
Le Havre|Le port, les bassins et les falaises de Sainte-Adresse|Saint-François, Perret, Graville, Les Docks|Bassin du Commerce, église Saint-Joseph, paquebots|Brique avant-guerre, puis béton clair de 1950|Chaque départ de paquebot fait venir un train complet
Reims|La cathédrale seule au milieu de la plaine|Centre, Saint-Remi, Clairmarais, Chemin-Vert|Cathédrale du sacre, basilique Saint-Remi, caves de champagne|Pierre blanche, immeubles Art déco après 1920|Les vendanges doublent les voyageurs en septembre
Lyon|Fourvière en haut, deux fleuves en bas|Presqu'île, Vieux Lyon, Croix-Rousse, Part-Dieu, Guillotière|Basilique de Fourvière, place Bellecour, parc de la Tête d'Or|Façades ocre et rose, tuiles rondes|Les funiculaires sont le seul moyen rapide de monter
Marseille|Notre-Dame-de-la-Garde au-dessus du Vieux-Port|Panier, Canebière, Joliette, Corniche, Prado|Vieux-Port, palais Longchamp, château d'If|Pierre dorée, volets bleus et verts|Le port et la gare s'échangent leurs voyageurs
Toulon|La rade et le mont Faron|Basse ville, Haute ville, Mourillon, Arsenal|Arsenal, opéra, téléphérique du Faron|Enduits jaunes et roses, tuiles|L'arsenal remplit les bus matin et soir
Nice|La courbe de la baie et la colline du Château|Vieux-Nice, Masséna, Cimiez, Port, Magnan|Promenade des Anglais, Negresco, cathédrale russe|Rouge sarde, ocre, volets verts|L'hiver jusqu'en 1930, puis l'été : la saison change de sens
Pontoise|L'église Saint-Maclou sur son éperon, au-dessus de l'Oise|Ville haute, Bords d'Oise, Hermitage|Cathédrale Saint-Maclou, remparts|Pierre grise, tuiles brunes|Les matins remplissent les trains vers Paris
Meaux|La cathédrale à une seule tour finie|Cité épiscopale, Marché, Beauval|Cathédrale, vieux chapitre, moulins sur la Marne|Pierre blanche, tuiles plates|Le marché du samedi double les arrêts du centre
Melun|L'île au milieu de la Seine|Saint-Étienne, Saint-Aspais, Almont|Collégiale Notre-Dame, île Saint-Étienne|Pierre claire, ardoise|Trois ponts seulement : ils sont vite saturés
Fontainebleau|Le château au bord de la forêt|Centre, Avon, Palais|Château, étang aux Carpes, forêt|Grès, ardoise et brique|Le dimanche rapporte plus que la semaine
Étampes|La tour Guinette sur sa butte|Saint-Gilles, Notre-Dame, Saint-Martin|Tour Guinette, tour penchée de Saint-Martin|Pierre meulière et tuiles|Une étape sur la route des blés : du grain en août
Mantes-la-Jolie|La collégiale au bord de la Seine|Centre, Limay, Val Fourré|Collégiale, vieux pont coupé|Pierre blanche, puis grands ensembles|La ville triple après 1960 : garde de la place
Caen|Le château et deux abbayes face à face|Château, Vaucelles, Bourg-l'Abbé, Port|Abbaye aux Hommes, abbaye aux Dames, canal|Pierre de Caen, presque blanche|Le canal amène le minerai jusqu'à l'usine
Évreux|La cathédrale et le beffroi au creux de la vallée|Centre, Saint-Taurin, Navarre|Tour de l'Horloge, cathédrale|Brique, silex et ardoise|Une ville de garnison : trains de permission le vendredi
Dieppe|Le château sur la falaise blanche|Pollet, Front de mer, Port|Château, marché aux poissons, ferry|Brique jaune, ardoise|Le bateau d'Angleterre part à heure fixe
Lisieux|La grande basilique blanche sur la colline|Centre, Basilique, Saint-Jacques|Basilique Sainte-Thérèse après 1930|Colombages, puis brique|Les pèlerinages remplissent la gare après 1930
Vernon|Le vieux moulin posé sur le pont coupé|Centre, Vernonnet, Bizy|Vieux moulin, château de Bizy|Colombages et craie|La porte de Giverny : des visiteurs au printemps
Épernay|L'avenue de Champagne, droite et bordée de maisons de maître|Centre, Avenue de Champagne, Ateliers|Maisons de champagne, tour de Castellane|Brique et pierre blanche|Le vin voyage en fret, surtout avant Noël
Châlons-en-Champagne|Des canaux et trois églises|Centre, Jard, Saint-Jean|Notre-Dame-en-Vaux, cirque, promenade du Jard|Craie, brique et colombages|Un carrefour : beaucoup de voyageurs changent ici
Auxerre|Trois églises alignées au-dessus de l'Yonne|Marine, Horloge, Saint-Germain|Tour de l'Horloge, abbaye Saint-Germain|Pierre blonde, tuiles brunes|La rivière amène les touristes l'été
Dijon|La tour des Ducs et les toits de couleur|Palais, Gare, Montchapet, Toison d'Or|Palais des Ducs, église Notre-Dame et sa chouette|Pierre claire, tuiles vernissées|Le grand carrefour des trains de nuit
Beaune|Un rond de remparts au milieu des vignes|Hospices, Remparts, Saint-Nicolas|Hospices aux toits vernissés, vente des vins|Pierre dorée, tuiles jaunes, vertes et rouges|La vente des vins remplit la ville en novembre
Mâcon|Le long pont Saint-Laurent sur la Saône|Quais, Saint-Clément, Flacé|Pont Saint-Laurent, maison de Bois|Façades pastel, tuiles rondes|La porte du Sud : plus de vacanciers après 1936
Valence|Le Champ de Mars et le Rhône, face à Crussol|Centre, Bourg, Fontbarlettes|Kiosque Peynet, maison des Têtes|Enduits clairs, tuiles rondes|Les fruits partent en train de nuit l'été
Le Puy-en-Velay|Deux rochers dressés, une chapelle et une statue au sommet|Ville haute, Ville basse, Aiguilhe|Saint-Michel d'Aiguilhe, Vierge rouge, cathédrale rayée|Lave noire et tuiles rouges|Le départ de Compostelle : pèlerins au printemps
Avignon|Les remparts, le palais et le pont qui s'arrête au milieu|Palais, Teinturiers, Saint-Ruf|Palais des Papes, pont Saint-Bénezet, remparts|Pierre dorée|Le festival remplit tout en juillet après 1947
Aix-en-Provence|Le cours Mirabeau et ses platanes|Mazarin, Vieil Aix, Encagnane|Fontaine de la Rotonde, cours Mirabeau, thermes|Pierre ocre, volets gris|Les étudiants vident la ville l'été
Arles|Les arènes au milieu des toits|Hauture, Cavalerie, Trinquetaille|Arènes, théâtre antique, Alyscamps|Pierre claire, tuiles rondes|Les ferias remplissent les trains à Pâques
Salon-de-Provence|Le château de l'Empéri sur son rocher|Centre, Canourgues, Bel-Air|Château de l'Empéri, fontaine moussue|Pierre dorée|Le savon et l'huile partent en fret
Draguignan|La tour de l'Horloge sur sa butte|Vieille ville, Allées d'Azémar, Salles|Tour de l'Horloge, pierre de la Fée|Enduits roses et ocre|Le petit train des Pignes, puis les bus
Sisteron|La citadelle qui ferme la vallée|Vieille ville, Baume, Gare|Citadelle, rocher de la Baume|Pierre grise, tuiles rondes|Un seul passage : tout le trafic des Alpes passe ici
Cannes|Le Suquet, la Croisette et les îles|Suquet, Croisette, Bocca, Californie|Croisette, palais des festivals, vieux port|Façades crème, stores rayés|Le festival fait sauter les arrêts en mai après 1946
Antibes|Le fort Carré et les remparts sur la mer|Vieil Antibes, Port Vauban, Cap|Fort Carré, château Grimaldi, marché|Pierre dorée, volets bleus|Les yachts et la plage : tout se joue l'été
Grasse|Une ville en escalier au-dessus de la mer|Vieille ville, Parfumeries, Saint-Jacques|Parfumeries, cathédrale, funiculaire|Ocre et jaune|Les fleurs partent en train au mois de mai
Fréjus|Les arènes romaines et l'aqueduc|Centre, Fréjus-Plage, Villeneuve|Arènes, aqueduc, cité épiscopale|Grès rouge et enduits roses|La plage double la ville en août après 1950
Menton|Une vieille ville jaune posée en triangle sur la mer|Vieille ville, Garavan, Carnolès|Basilique Saint-Michel, jardins, frontière|Jaune, orange et rose|La fête du Citron remplit février
Monaco|Le Rocher d'un côté, le casino de l'autre|Rocher, Port Hercule, Monte-Carlo, Fontvieille|Palais princier, casino, musée océanographique|Crème et rose, puis tours|Le Grand Prix ferme des rues en mai après 1929
Digne-les-Bains|Une petite ville serrée au pied des crêtes|Vieille ville, Boulevard Gassendi, Thermes|Notre-Dame-du-Bourg, thermes, gare des Pignes|Pierre grise et lavande|Les curistes viennent d'avril à octobre
Gap|Une ville ronde dans un grand bassin de montagne|Centre, Charance, Fontreyne|Château de Charance, cathédrale rayée|Pierre grise et rose|L'hiver est la grande saison après 1960
Briançon|Les forts de Vauban en étages|Cité Vauban, Sainte-Catherine, Forville|Cité Vauban, pont d'Asfeld, forts|Pierre, toits de tôle et volets peints|La neige ferme des routes : prévois le train
Saint-Germain-en-Laye|Le château et la terrasse au-dessus de la Seine|Château, Pontel, Bel-Air|Château, grande terrasse, forêt|Pierre et brique, ardoise|La première ligne de voyageurs de Paris a été tracée vers elle
Fécamp|Le palais Bénédictine et le port entre deux falaises|Port, Abbaye, Côte de la Vierge|Palais Bénédictine, abbatiale, terre-neuvas|Silex, brique et ardoise|Le retour de pêche remplit le fret en automne
Vienne|Un temple romain au centre et le théâtre à flanc de colline|Centre, Saint-Martin, Estressin|Temple d'Auguste, théâtre antique, pyramide|Pierre grise, tuiles rondes|Les usines de drap travaillent en trois équipes
Montélimar|Le château des Adhémar au-dessus de la plaine|Centre, Gare, Nocaze|Château des Adhémar, nougateries|Enduits jaunes, tuiles|La pause du nougat : les voitures s'arrêtent en août
La Ciotat|Les grandes grues du chantier naval et le Bec de l'Aigle|Vieux port, Plages, Chantiers|Chantier naval, cinéma Eden, calanque de Figuerolles|Ocre rouge et blanc|Le chantier emploie une grande partie de la ville jusqu'à la fin des années 1980
Hyères|Une vieille ville en pente et des palmiers partout|Vieille ville, Godillot, Giens|Castel Sainte-Claire, villa Noailles, salins|Ocre et blanc, palmiers|L'hiver d'abord, les îles ensuite
Amiens|La plus grande cathédrale et les canaux de Saint-Leu|Saint-Leu, Henriville, Saint-Maurice, Gare|Cathédrale, hortillonnages, tour Perret|Brique rouge et pierre|Le velours part en fret, les légumes par barque
Beauvais|Un chœur immense, sans nef|Centre, Argentine, Voisinlieu|Chœur de la cathédrale, manufacture de tapisserie|Brique, craie et colombages|L'aéroport n'arrive qu'après 1990
Compiègne|Le palais au bord de la forêt|Centre, Palais, Margny|Palais impérial, hôtel de ville, clairière|Pierre blanche, ardoise|Les chasses et les courses remplissent les week-ends
Orléans|La cathédrale aux tours couronnées, face à la Loire|Bourgogne, Carmes, Bannier, La Source|Cathédrale Sainte-Croix, statue de Jeanne d'Arc, pont George-V|Tuffeau et ardoise|Les fêtes de Jeanne d'Arc remplissent mai
Chartres|Deux flèches différentes au-dessus des blés|Ville haute, Bords de l'Eure, Épars|Cathédrale, lavoirs de l'Eure, maison de l'escalier|Calcaire doré, tuiles brunes|Pèlerins au printemps, grain en août
Le Mans|La cité perchée derrière ses murs romains|Cité Plantagenêt, République, Pontlieue|Muraille romaine, cathédrale, circuit|Colombages, tuffeau et brique rose|Les 24 Heures remplissent tout en juin après 1923
Tours|Deux tours et la longue rue Nationale vers la Loire|Vieux Tours, Nationale, Prébendes, Saint-Pierre-des-Corps|Gare de Laloux, cathédrale, tour Charlemagne|Tuffeau blanc, ardoise|Deux gares : la navette est la clé
Bourges|La cathédrale à cinq portails|Centre, Marais, Gare|Cathédrale, palais Jacques-Cœur, marais|Pierre blonde, colombages|L'arsenal d'abord, le festival de printemps ensuite
Nevers|Le palais ducal en terrasse sur la Loire|Centre, Faïenciers, Gare|Palais ducal, porte du Croux, faïenceries|Pierre dorée, ardoise|Les pèlerins et la faïence, puis le circuit de Magny-Cours
Troyes|Un centre en forme de bouchon de champagne|Bouchon, Cité, Chartreux|Ruelle des Chats, cathédrale, bonneteries|Colombages de toutes les couleurs|Les usines de bonneterie remplissent les bus à midi
Nancy|La place dorée entre ville vieille et ville neuve|Ville vieille, Ville neuve, Saurupt, Gare|Place Stanislas, porte de la Craffe, villas Art nouveau|Pierre claire, fer forgé doré|La mine et l'acier font du fret lourd
Besançon|Une boucle du Doubs fermée par la citadelle|Boucle, Battant, Bregille, Planoise|Citadelle, porte Noire, saline de bains|Pierre bleu-gris et tuiles brunes|Les montres voyagent vite et rapportent
Grenoble|La Bastille au-dessus de la ville, au bout de chaque rue une montagne|Notre-Dame, Hoche, Île Verte, Villeneuve|Fort de la Bastille, téléphérique, tour Perret|Enduits ocre, puis béton|Les Jeux de 1968 demandent des lignes neuves
Chambéry|Le château et la fontaine aux éléphants|Centre, Mérande, Bissy|Fontaine des Éléphants, château des ducs|Enduits sardes, ardoise|La porte des stations : skieurs le samedi
Annecy|Le château au-dessus des canaux et du lac|Vieille ville, Pâquier, Tresum|Palais de l'Isle, pont des Amours, lac|Enduits pastel, arcades|Le lac l'été, la neige l'hiver : deux saisons
Saint-Étienne|Les deux terrils noirs et le chevalement|Centre, Couriot, Bellevue, Tardy|Puits Couriot, Manufacture d'armes, stade|Pierre sombre et brique|Le charbon paie tout jusqu'en 1973, puis il faut changer
Clermont-Ferrand|Une cathédrale noire et le puy de Dôme derrière|Plateau central, Montferrand, Jaude, Cataroux|Cathédrale de lave, place de Jaude, usine de pneus|Lave noire, tuiles rouges|L'usine fait trois heures de pointe par jour
Nîmes|Les arènes et la tour Magne|Écusson, Arènes, Gambetta, Costières|Arènes, Maison carrée, jardins de la Fontaine|Calcaire blond|Les ferias demandent des trains jusque dans la nuit
Montpellier|La promenade du Peyrou et l'aqueduc|Écusson, Comédie, Antigone, Polygone|Place de la Comédie, Peyrou, Antigone|Pierre dorée|La ville double après 1962 : garde de la place
`);
