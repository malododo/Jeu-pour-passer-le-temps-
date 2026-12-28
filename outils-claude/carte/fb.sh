cd /tmp/loc; rm -rf sf; cp -r so sf; python3 /tmp/vc/atelier/bat/tabliers.py sf >/dev/null; (time timeout 1500 python3 /tmp/vc/atelier/bat/bourgs.py sf /tmp/vc/donnees/tout Paris Reims Marseille) 2>&1 | grep "faub\|coll\|real\|rror" 
python3 zs.py sf zf.jpg $(python3 -c "
import json
V={v[0]:v for v in json.load(open('/tmp/vc/donnees/tout/sim.json'))['villes']}
print(' '.join(f'{V[n][1]},{V[n][2]},{V[n][4]+480}' for n in ['Paris','Reims','Marseille']))")
