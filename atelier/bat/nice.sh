#!/bin/bash
# nice.sh source tout sortie : dessine le plan de Nice, fabrique ses immeubles et refait tout ce qui en depend (rues, relief, couts des voies)
set -eo pipefail; export PYTHONDONTWRITEBYTECODE=1
A=$(cd $(dirname $0)/..; pwd); S=$1; T=$2; O=$3; mkdir -p $O/src /tmp/lot; cp $S/*.bin $O/src/
V="-DMX_=32000 -DMZ_=22000 -DLX=32768 -DLZ=24576 -DUR_=.02f"   # la carte d'avant l'agrandissement
G="gcc -O3 -march=${MARCH:-x86-64-v3} -ffast-math -fopenmp -w"
$G $V -o /tmp/hauteurs $A/hauteurs.c -lz -lm ; $G -o /tmp/reseau $A/reseau.c -lz -lm; $G -o /tmp/terrain $A/terrain.c -lz -lm
python3 $A/bat/plan_nice.py $S $O/src
python3 $A/bat/tabliers.py $O/src
python3 $A/bat/bourgs.py $O/src $T
python3 $A/bat/pentes.py $O/src
python3 $A/bat/poser_nice.py $O/src $T $O
python3 $A/bat/poser_villes.py $O/src $O
python3 $A/bat/poser_villes.py $O/src $O lieux_bourgs
python3 $A/bat/france.py $O/src $O
python3 $A/bat/caler.py $O/src $O
python3 $A/bat/lieux_refaits.py $O/src $O
python3 $A/bat/accotements.py $O/src $O
$G $V -o /tmp/hauteurs2 $A/hauteurs.c -lz -lm; python3 $A/bat/decor_rues.py $O/src $O /tmp/hauteurs2
python3 $A/bat/etirer.py $O/src $O $T/../modeles/couleur.bin
[ -z "$COPIE" ] || cp -r $O $COPIE      # pour les essais : la carte juste apres l agrandissement
python3 $A/bat/faubourgs.py $O/src $O
python3 $A/bat/ages.py $O/src $O
python3 $A/bat/bouts.py $O/src $O
python3 $A/bat/viaducs.py $O/src $O
python3 $A/bat/autoroutes.py $O/src $O routes $A/bat/autoroutes_plan.json
python3 $A/bat/pentes.py $O/src trois 3521 5121
python3 $A/bat/sommets.py $O/src $O
python3 $A/bat/eaux.py $O/src $O
python3 $A/bat/recaler.py $O/src $O
python3 $A/bat/croiser.py $O/src $O
python3 $A/bat/autoroutes.py $O/src $O profil
python3 $A/bat/arrivees.py $O/src $O
/tmp/reseau $O/src $O/reseau.bin
/tmp/terrain $O/src $O/src/maisons.bin $O/monuments.bin /tmp/t.raw; python3 $A/terrain.py /tmp/t.raw $O
python3 $A/controle.py $O/src $O || echo "CONTROLE en panne"
ls -la $O $O/src
