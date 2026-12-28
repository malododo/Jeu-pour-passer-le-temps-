#!/bin/bash
# renvoie photos et journaux sur une branche a part : renvoi.sh branche numero sha jeton depot
B=godot-photos; case "$1" in godot-lot2) B=godot-photos2;; godot-lot3) B=godot-photos3;; esac
rm -rf /tmp/ph; cp -r /tmp/photos /tmp/ph && cd /tmp/ph && git init -q -b $B
git config user.name ci && git config user.email ci@users.noreply.github.com
echo "$2 $3" > numero.txt
git add -A && git commit -qm "photos essai $2" && git push -qf https://x-access-token:$4@github.com/$5 $B
