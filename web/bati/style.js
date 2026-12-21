/* BIBLE ARTISTIQUE — constantes de style partagées par tous les modèles (phase 2 de la refonte).
   Cartoon réaliste : on simplifie les détails, jamais les proportions ni la silhouette.
   Règles : vraies dimensions (étage 3 m), ouvertures en creux de 20 à 30 cm, saillies franches
   (appuis, corniches, bandeaux de 15 à 40 cm), toits épais qui débordent, couleurs douces et saturées
   sans noir pur ni blanc pur, une palette par région et par époque. */
'use strict';
const STYLE={
 /* proportions réelles, en mètres */
 P:{etage:3.0,rdc:3.6,rdcCommerce:4.2,mansarde:3.2,soubassement:.5,
  fenetre:{l:1.15,h:1.9,allege:.95},fenetreProv:{l:.9,h:1.4,allege:.9},porte:{l:1.2,h:2.4},porteCochere:{l:2.6,h:3.6},
  tableau:.24,appui:{s:.12,h:.1},bandeau:{s:.12,h:.22},corniche:{s:.42,h:.45},
  debord:{tuile:.45,ardoise:.3,canal:.25,chalet:1.2},
  rue:{trottoir:2.5,voie:3.0,bordure:.15},voieFerree:{ecart:1.435,entraxe:4.2},quai:{h:.55}},
 /* niveaux de détail : distance caméra (m) au-delà de laquelle on passe au niveau suivant */
 LOD:[180,600,2400],
 /* lumière : soleil chaud, ombres bleutées, pas de noir */
 lumiere:{soleil:'#fff1d6',ombre:'#53627a',ciel:'#9cc3e6'},
 /* palettes par région : murs, toits, menuiseries, volets, accents */
 R:{
  idf:{n:'Île-de-France',mur:['#e8dcc4','#e2d3b6','#ddcdb0','#eadfca','#d8c7a8'],pierre:'#d9caa9',toitZinc:'#8f9aa3',ardoise:'#5f6873',tuile:'#a2583c',
   menuiserie:['#f0ebe0','#e4ddcf'],volet:['#e9e3d4','#7b8a6e','#5b6f7f'],ferronnerie:'#2e3135',commerce:['#7a2e2e','#2f5a46','#2d4a6b','#6b4a2a','#3d3d45'],meuliere:'#c8a272',brique:'#a8583f'},
  nor:{n:'Normandie',mur:['#efe3c8','#e8d2a6','#dfbe8c','#f2e8d5'],bois:['#4a3424','#5b3a26','#3f2c20','#6a4630'],toit:'#4f5560',tuile:'#6e4232',chaume:'#b59a5e',silex:'#7c7a74',brique:'#b0603f',
   menuiserie:['#f2eee6'],volet:['#5d7b5a','#4d6680','#8a3d32'],commerce:['#2f4a5e','#6b2f2f']},
  cha:{n:'Champagne',mur:['#e9e4d6','#e3dccb'],brique:'#a8553e',toit:'#5a616b',tuile:'#9a5338',menuiserie:['#efeae0'],volet:['#6d7f8c','#8a8c7a'],commerce:['#5b2d3a','#2d4a3e']},
  pro:{n:'Provence',mur:['#e8c48e','#e2b77a','#d99a62','#e6a995','#efe0c2','#dcbf9a'],pierre:'#d6c3a0',tuile:'#b8643f',tuile2:'#c47a50',
   menuiserie:['#efe6d4'],volet:['#8fae8a','#8ea3c4','#a7b8a0','#c9b98a','#7aa0a8'],commerce:['#6a3f2a','#3e5b4a']},
  azu:{n:'Côte d’Azur',mur:['#d77f55','#e7bf6a','#efd29a','#e4a07a','#f0dcc0','#c9704a'],tuile:'#b75f3c',menuiserie:['#f3ecdf'],volet:['#5e8a5a','#6f9a6a','#e8dcc0'],commerce:['#2f5a6b','#7a3a2a'],stuc:'#f1e7d6'},
  alp:{n:'Alpes du Sud',mur:['#a59e92','#b3ab9c','#d8ccb4','#c7b9a0'],pierre:'#9c958a',lauze:'#6e6a64',bois:['#7a5634','#6a4a2c','#8a6440'],tuile:'#a7603f',menuiserie:['#e8e0d0'],volet:['#7a5634','#8a9a7a'],commerce:['#5a3a24']},
  mon:{n:'Monaco',mur:['#efd9b4','#f3e3c8','#e8c99a','#f1dccf'],tuile:'#b8643f',menuiserie:['#f5efe4'],volet:['#6f9a6a','#e6dcc6'],commerce:['#2f4a6b'],stuc:'#f6eee0'}},
 /* époques : nuance de palette et vocabulaire */
 EP:{
  1900:{n:'Belle Époque',orne:1,toits:'pentus',vitre:'#3f5466'},
  1930:{n:'Années 30',orne:.5,toits:'mixtes',vitre:'#435a6b',art:'déco'},
  1960:{n:'Trente Glorieuses',orne:0,toits:'plats',vitre:'#4b6476',beton:['#d9d6ce','#cfcbc0','#e2ded4']},
  1990:{n:'Fin de siècle',orne:0,toits:'mixtes',vitre:'#557286',pastel:['#e7d3c4','#d9e0d2','#e6dcc0']}},
 /* couleurs réservées au moteur : vitres (reflet, éclairées la nuit) et lampes */
 VITRE:'#3f5466',LAMPE:'#fff2b3'
};
/* choix d'une couleur stable dans une liste à partir d'une graine */
function stPick(a,s){return a[Math.abs(Math.floor(s))%a.length]}
/* variation légère de teinte (± quelques %) pour que deux voisins ne soient jamais identiques */
function stVar(hex,s,amt=.05){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const k=1+(((Math.sin(s*12.9898)*43758.5453)%1+1)%1-.5)*2*amt;
 r=Math.min(255,Math.round(r*k));g=Math.min(255,Math.round(g*k));b=Math.min(255,Math.round(b*k));return'#'+((1<<24)|(r<<16)|(g<<8)|b).toString(16).slice(1)}
