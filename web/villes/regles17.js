/* UNE RÈGLE DE JEU PAR VILLE (plan 13, 7.9) — elle change le nombre de vrais voyageurs selon le mois et l'époque, et le maire l'explique dans la fiche.
   ville | mois touchés (1 à 12, * : toute l'année) | travailleurs × | touristes × | années | ce que dit le maire. Plusieurs lignes par ville possibles. */
'use strict';
const REGLE17=(t=>{const o={};for(const l of t.trim().split('\n')){const[n,m,w,u,y,d]=l.split('|').map(x=>x.trim()),[a,b]=y.split('-').map(Number);(o[n]=o[n]||[]).push({m:m==='*'?null:new Set(m.split(',').map(x=>+x-1)),w:+w,t:+u,a:a||1900,b:b||3000,d})}return o})(`
Paris|*|1.15|1|1900-|Ici, tout le monde se déplace, tous les jours. Un métro vaut dix lignes de bus.
Paris|8|.75|1.2|1936-|En août, les Parisiens partent en vacances : les lignes se vident, les visiteurs arrivent.
Rouen|*|1.1|1|1900-|Matin et soir, la rive gauche travaille et la rive droite habite. Relie-les par les ponts.
Le Havre|5,6,7,8,9|1|1.7|1900-1965|Les paquebots partent surtout à la belle saison : chacun amène une foule.
Le Havre|*|1.12|1|1950-|La ville neuve et le port emploient beaucoup de monde.
Reims|9|1.9|1.3|1900-|En septembre, les vendanges doublent les voyageurs.
Lyon|*|1.12|1|1900-|Deux fleuves, deux collines : qui traverse vite remplit ses bus.
Lyon|12|1|2.2|1900-|En décembre, les lumières attirent toute la région.
Marseille|*|1.05|1.15|1900-1965|Les bateaux déversent la foule d’un coup : le port et la gare se partagent les voyageurs.
Marseille|7,8|1|1.4|1936-|L’été, on descend aux calanques.
Toulon|*|1.25|.9|1900-|L’arsenal remplit les lignes toute l’année, matin et soir.
Nice|1,2,3,12|1|4.2|1900-1931|Nos visiteurs viennent l’hiver, pour la douceur.
Nice|6,7,8|1|.35|1900-1931|L’été, il fait trop chaud pour nos hivernants : la ville se repose.
Nice|2|1|2|1931-|En février, le Carnaval remplit la Promenade.
Nice|7,8|1|1.25|1931-|L’été est devenu notre grande saison.
Pontoise|*|1.2|1|1900-|Le matin, la moitié de la ville prend le train pour Paris.
Meaux|3,4,5,9,10,11|1.2|1|1900-|Les grands marchés remplissent les arrêts au printemps et à l’automne.
Melun|*|1.12|1|1900-|Trois ponts seulement : une ligne qui traverse la Seine est toujours pleine.
Fontainebleau|4,5,6,7,8,9,10|1|1.9|1900-|Aux beaux jours, le château et la forêt attirent plus que nos bureaux.
Étampes|8|1.5|1|1900-|En août, la moisson occupe tout le pays.
Mantes-la-Jolie|*|1.25|1|1960-|La ville a triplé : les nouveaux quartiers attendent leurs bus.
Mantes-la-Jolie|*|1.1|1|1900-1960|Une petite ville bien placée : commence simple, tout marche ici.
Caen|10,11,12,1,2,3|1.2|1|1950-|D’octobre à mars, les étudiants remplissent les bus.
Caen|6|1|2|1950-|En juin, on vient pour les plages du Débarquement.
Évreux|*|1.12|1|1900-|Une ville de garnison : les permissionnaires prennent le train.
Dieppe|5,6,7,8,9|1|1.9|1900-1994|Le bateau d’Angleterre est plein à la belle saison.
Lisieux|7,8,9,10|1|2.4|1930-|De juillet à octobre, les pèlerins remplissent la gare.
Vernon|4,5,6,7|1|2.2|1980-|Au printemps, tout le monde vient voir les jardins de Giverny.
Vernon|*|1.08|1|1900-1980|La Seine et le chemin de fer font vivre la ville.
Épernay|9,11,12|1.5|1.3|1900-|Vendanges en septembre, expéditions avant Noël : nos deux coups de feu.
Châlons-en-Champagne|*|1.15|1.15|1900-|Un carrefour : beaucoup de voyageurs changent ici.
Auxerre|6,7,8|1|1.8|1936-|L’été, la rivière amène les promeneurs.
Dijon|*|1.1|1.3|1900-|Le grand carrefour de l’Est : les correspondances font la ville.
Beaune|11|1.2|3|1900-|En novembre, la vente des vins remplit tout.
Mâcon|7,8|1|2|1936-|Depuis les congés payés, le Sud commence ici : juillet et août débordent.
Valence|6,7,8|1.35|1|1900-|L’été, la cueillette des fruits demande des bras.
Le Puy-en-Velay|4,5,6|1|2|1900-|Au printemps, les pèlerins partent pour Compostelle.
Avignon|7|1|3.2|1947-|En juillet, le festival remplit la ville. Prévois des bus de plus.
Aix-en-Provence|7,8|.65|1.4|1900-|L’été, les étudiants s’en vont et les curistes arrivent.
Aix-en-Provence|9,10,11,12,1,2,3,4,5|1.15|1|1900-|Pendant l’année, les étudiants remplissent les lignes.
Arles|4,9|1|2.6|1900-|À Pâques et en septembre, les férias remplissent les trains.
Salon-de-Provence|10,11,12|1.3|1|1900-1960|L’huile et le savon travaillent surtout à l’automne.
Draguignan|7,8|1|1.6|1936-|L’été, on traverse la ville pour aller à la mer.
Sisteron|7,8|1|1.9|1936-|Tout ce qui monte aux Alpes passe par ici.
Cannes|5|1.2|3.4|1946-|En mai, le festival fait déborder tous les arrêts.
Cannes|1,2,3,12|1|2.4|1900-1931|L’hiver, les grandes familles viennent au soleil.
Antibes|7,8|1|1.6|1931-|Les yachts et la plage : tout se joue l’été.
Grasse|5,8|1.5|1.3|1900-|En mai la rose, en août le jasmin : les cueilleurs arrivent.
Fréjus|7,8|1|1.9|1950-|En août, la plage double la ville.
Menton|2|1|3.2|1934-|En février, la fête du Citron remplit la ville.
Menton|1,2,3,12|1|2.4|1900-1931|L’hiver, les Anglais viennent se soigner au soleil.
Monaco|5|1|2.8|1929-|En mai, le Grand Prix ferme des rues et remplit les trains.
Monaco|*|1.3|1|1950-|Des milliers de personnes viennent y travailler chaque matin.
Digne-les-Bains|4,5,6,7,8,9,10|1|1.8|1900-|D’avril à octobre, les curistes font vivre la ville.
Gap|1,2,3,12|1|2.4|1960-|L’hiver est notre grande saison depuis que l’on skie.
Briançon|1,2,3,12|1.2|3|1934-|La moitié de l’argent se gagne en quatre mois de neige.
Saint-Germain-en-Laye|*|1.15|1|1900-|La première ligne de voyageurs de Paris venait déjà ici.
Saint-Germain-en-Laye|4,5,6,7,8,9|1|1.5|1900-|Aux beaux jours, Paris se promène sur la terrasse.
Fécamp|10,11|1.4|1|1900-1975|En automne, les terre-neuvas rentrent de pêche.
Vienne|*|1.15|1|1900-1970|Les usines de drap tournent en trois équipes.
Montélimar|7,8|1|2.2|1936-|En été, la moitié de la France s’arrête acheter du nougat.
La Ciotat|*|1.3|1|1900-1988|Le chantier naval emploie la moitié de la ville.
La Ciotat|7,8|1|1.7|1988-|Le chantier a fermé : c’est la plage qui nous fait vivre.
Hyères|1,2,3,12|1|2.2|1900-1931|L’hiver, on vient pour nos palmiers.
Hyères|7,8|1|1.5|1931-|L’été, les îles remplissent les bateaux.
Amiens|*|1.12|1|1900-1970|Le velours fait travailler tout Saint-Leu.
Beauvais|*|1.1|1|1900-|Les ateliers et le marché font venir les villages voisins.
Compiègne|9,10,11|1|1.9|1900-|À l’automne, les chasses et les courses remplissent les trains.
Orléans|5|1.1|2.4|1900-|En mai, les fêtes de Jeanne d’Arc remplissent la ville.
Chartres|5,6|1|2.2|1900-|Au printemps, les pèlerins arrivent à pied et repartent en train.
Chartres|8|1.4|1|1900-|En août, la moisson de la Beauce.
Le Mans|6|1.1|3.6|1923-|En juin, les 24 Heures : la plus grosse foule de l’année.
Tours|6,7,8,9|1|1.7|1900-|L’été, les châteaux de la Loire amènent les visiteurs.
Bourges|*|1.15|1|1900-1990|L’arsenal d’abord : du monde toute l’année.
Bourges|4|1|2.8|1977-|En avril, le festival de printemps remplit la gare.
Nevers|2,3,4,5|1|1.7|1933-|Les pèlerins viennent surtout à la fin de l’hiver.
Troyes|*|1.18|1|1900-1980|Les usines de bonneterie remplissent les bus, même à midi.
Troyes|*|1|1.5|1980-|Les magasins d’usine attirent du monde de partout.
Nancy|*|1.12|1|1900-|La mine, l’acier, puis l’université : on se déplace beaucoup.
Nancy|12|1|2|1900-|En décembre, la Saint-Nicolas remplit la place.
Besançon|*|1.15|1|1900-1975|L’horlogerie fait travailler toute la vallée.
Grenoble|2|1|4|1968-1969|Les Jeux ! Toute la planète arrive ce mois-ci.
Grenoble|1,2,3,12|1|1.7|1950-|L’hiver, on descend du train et on monte aux pistes.
Chambéry|1,2,3,12|1|2.3|1936-|L’hiver, les skieurs changent ici pour les stations.
Annecy|7,8|1|1.8|1900-|L’été, tout le monde vient au bord du lac.
Annecy|1,2,3|1|1.5|1936-|Et l’hiver, la neige prend le relais.
Saint-Étienne|*|1.25|1|1900-1973|Le charbon remplit les lignes.
Saint-Étienne|*|.88|1|1973-|Les puits ferment : il faut d’autres trajets, vers Lyon par exemple.
Clermont-Ferrand|*|1.25|1|1900-|L’usine de pneus fait trois heures de pointe par jour.
Nîmes|5,6,9|1|2.4|1952-|Les férias demandent des trains jusque dans la nuit.
Montpellier|*|1.25|1|1962-|La ville a doublé : elle attend ses nouvelles lignes.
Montpellier|7,8|.75|1.4|1962-|L’été, les étudiants partent et les plages se remplissent.
Versailles|4,5,6,7,8,9|1|1.6|1900-|Aux beaux jours, le château attire la foule.
Versailles|*|1.12|1|1900-|En semaine, on part travailler à Paris.
Deauville|7,8|1|3|1900-|Vide l’hiver, pleine l’été : ajoute des trains en juillet.
Trouville|7,8|1|2.6|1900-|L’été, les planches débordent.
Colmar|12|1|2.6|1950-|En décembre, les marchés de Noël remplissent les rues.
`);
REGLE17.pour=(n,mo=G.month)=>{const L=REGLE17[n],y=1900+mo/12,m=Math.floor(mo)%12;let w=1,t=1,cur=null,suiv=null;if(!Array.isArray(L))return null;for(const r of L){if(y<r.a||y>=r.b)continue;if(r.m&&!r.m.has(m)){if(!suiv)suiv=r;continue}w*=r.w;t*=r.t;if(!cur||r.m)cur=r}return{w,t,r:cur||suiv,actif:!!cur}};
{const _p=paxDemand;paxDemand=function(t,k){const D=_p(t,k),q=W.gv>=7&&REGLE17.pour(t.name);if(!q)return D;const o={w:D.w*q.w,tou:D.tou*q.t};t.dem={w:Math.round(o.w),tou:Math.round(o.tou)};return o}}
/* le mot du maire, dans la fiche de la ville : la raison, et l'effet de ce mois-ci en vrais voyageurs */
REGLE17.maire=t=>{const q=REGLE17.pour(t.name);if(!q||!q.r)return'';const pc=v=>(v>1?'+\u00a0':'−\u00a0')+Math.abs(Math.round((v-1)*100))+'\u00a0%',E=[];if(Math.abs(q.w-1)>.02)E.push(pc(q.w)+' de travailleurs');if(Math.abs(q.t-1)>.02)E.push(pc(q.t)+' de touristes');return'<div class="av14 maire17"><b>Le mot du maire</b><br>'+q.r.d+(E.length?'<br><small>Ce mois-ci : '+E.join(', ')+'</small>':'')+'</div>'};
