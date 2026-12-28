# verif.sh dossier : verifie les scripts du dernier commit
cd $1; S=$(git rev-parse HEAD); git push -qf origin HEAD:godot-verif 2>/dev/null; for i in $(seq 40); do sleep 5; git fetch -q origin godot-verif-r 2>/dev/null; git log -1 --format=%s FETCH_HEAD | grep -q $S && { echo recu; break; }; done; git show FETCH_HEAD:verif.txt | grep -A1 "Parse Error" | sort -u; echo "-- fin $(date +%H:%M)"
