# verification rapide de tous les scripts, environ une minute
cd /home/claude/godot; git add -A; git commit -qm "${1:-essai}"; S=$(git rev-parse HEAD); git push -qf origin HEAD:godot-verif 2>/dev/null
for i in $(seq 40); do sleep 6; git fetch -q origin godot-verif-r 2>/dev/null; git log -1 --format=%s FETCH_HEAD | grep -q $S && break; done
git show FETCH_HEAD:verif.txt | grep "Parse Error\|at: GDScript\|Compile" ; echo "-- fin $(date +%H:%M)"
