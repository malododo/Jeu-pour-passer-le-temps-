import json,subprocess
U='https://github.com/malododo/Jeu-pour-passer-le-temps-/releases/download/essai-godot/'
v=json.loads(subprocess.run(['curl','-sL',U+'version.json'],capture_output=True,text=True).stdout);T={}
for k,q in [('code',v['code'])]+list(v['gros'].items()):
    r=subprocess.run(['curl','-sL','-r','0-0','-D','-','-o','/dev/null',U+q['url']],capture_output=True,text=True).stdout.lower()
    c=[l for l in r.splitlines() if l.startswith('content-range')];T[k]=(q['sha'],int(c[-1].split('/')[-1])/1e6 if c else None)
print('version',v['n'],'apk',v['apk']);json.dump(T,open('/tmp/v%d.json'%v['n'],'w'))
for k,(s,m) in T.items():print(k,s[:8],'MANQUE' if m is None else round(m,1))
print('total',round(sum(m or 0 for _,m in T.values()),1))
