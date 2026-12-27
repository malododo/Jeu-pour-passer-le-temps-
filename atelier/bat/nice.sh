#!/bin/bash
# nice.sh source tout sortie : dessine le plan de Nice, fabrique ses immeubles et refait tout ce qui en depend (rues, relief, couts des voies)
set -eo pipefail; export PYTHONDONTWRITEBYTECODE=1
A=$(cd $(dirname $0)/..; pwd); S=$1; T=$2; O=$3; mkdir -p $O/src /tmp/lot; cp $S/*.bin $O/src/
G="gcc -O3 -march=${MARCH:-x86-64-v3} -ffast-math -fopenmp -w"
$G -o /tmp/hauteurs $A/hauteurs.c -lz -lm; $G -o /tmp/reseau $A/reseau.c -lz -lm; $G -o /tmp/terrain $A/terrain.c -lz -lm
python3 $A/bat/plan_nice.py $S $O/src
python3 $A/bat/tabliers.py $O/src
python3 $A/bat/pentes.py $O/src
python3 $A/bat/poser_nice.py $O/src $T $O
python3 $A/bat/poser_villes.py $O/src $O
python3 $A/bat/france.py $O/src $O
$G -o /tmp/hauteurs2 $A/hauteurs.c -lz -lm; python3 $A/bat/decor_rues.py $O/src $O /tmp/hauteurs2
/tmp/reseau $O/src $O/reseau.bin
/tmp/terrain $O/src $O/src/maisons.bin $O/monuments.bin /tmp/t.raw; python3 $A/terrain.py /tmp/t.raw $O
ls -la $O $O/src
