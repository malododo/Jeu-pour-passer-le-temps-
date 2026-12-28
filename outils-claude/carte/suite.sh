A=/tmp/vc/atelier; O=/tmp/loc/nf; rm -rf $O; cp -r /tmp/loc/fe $O; export PYTHONDONTWRITEBYTECODE=1
(time python3 $A/bat/faubourgs.py $O/src $O; python3 $A/bat/pentes.py $O/src trois 2685 3905; python3 $A/bat/sommets.py $O/src $O; python3 $A/bat/recaler.py $O/src $O; python3 $A/bat/croiser.py $O/src $O; python3 $A/controle.py $O/src $O) > /tmp/loc/nf.txt 2>&1; echo FIN >> /tmp/loc/nf.txt
