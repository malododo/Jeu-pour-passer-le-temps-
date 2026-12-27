# en_ligne.py : met les fichiers de la mise a jour en ligne, sans jamais laisser le jeu avec un morceau en moins.
# en_ligne.py dossier : version.json du dossier dit ce qu'il faut. Un fichier deja la n'est jamais touche ; version.json passe en dernier.
import json,os,subprocess,sys,time
D=sys.argv[1];R=os.environ['GITHUB_REPOSITORY'];T='essai-godot';v=json.load(open(D+'/version.json'))
def gh(*a,t=120):return subprocess.run(['gh',*a],capture_output=True,text=True,timeout=t)
ID=json.loads(gh('api',f'repos/{R}/releases/tags/{T}').stdout)['id']
def la():
    o={}
    for p in range(1,9):
        L=json.loads(gh('api',f'repos/{R}/releases/{ID}/assets?per_page=100&page={p}').stdout)
        for q in L:o[q['name']]=(q['id'],q['state'],q['size'])
        if len(L)<100:break
    return o
def envoyer(n,forcer=False):
    p=D+'/'+n;s=os.path.getsize(p)
    for e in range(5):
        L=la()
        if n in L:
            if L[n][1]=='uploaded' and L[n][2]==s and not forcer:print('deja la',n);return
            gh('api','-X','DELETE',f'repos/{R}/releases/assets/{L[n][0]}')
        t=time.time()
        try:r=gh('release','upload',T,p,'-R',R,t=900 if s>1e9 else 240)
        except subprocess.TimeoutExpired:print('trop long, on recommence',n);continue
        L=la()
        if L.get(n,(0,'',0))[1:]==('uploaded',s):print('envoye',n,round(s/1e6,1),'Mo en',round(time.time()-t),'s');return
        print('essai rate',n,r.stderr[-300:])
    sys.exit('impossible d\'envoyer '+n)
besoin=[q['url'] for q in v['gros'].values()]+[v['code']['url']]
for n in besoin:
    if not os.path.exists(D+'/'+n):
        q=la().get(n)
        if not q or q[1]!='uploaded':sys.exit('fichier absent partout : '+n)
        print('deja en ligne',n);continue
    envoyer(n)
for n in sorted(os.listdir(D)):
    if n.endswith('.apk'):
        # GitHub refuse un fichier de plus de 2 Go : l'ancienne appli reste en ligne, elle prend la mise a jour toute seule
        if os.path.getsize(D+'/'+n)>=2147483648:print('APPLI TROP GROSSE, ancienne appli gardee',round(os.path.getsize(D+'/'+n)/1e6),'Mo');continue
        envoyer(n)
L=la();m=[n for n in besoin if L.get(n,(0,''))[1]!='uploaded'];print('manquants',m)
if m:sys.exit(1)
envoyer('version.json',True);print('VERSION',v['n'],'EN LIGNE,',len(besoin),'fichiers')
