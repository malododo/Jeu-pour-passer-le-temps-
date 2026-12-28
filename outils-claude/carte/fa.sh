cd /tmp/loc; A=/tmp/vc/atelier/bat
rm -rf fa; mkdir -p fa; cp -r fe/* fa/; (time python3 $A/faubourgs.py fa/src fa "$@") 2>&1 | cut -c1-1500
