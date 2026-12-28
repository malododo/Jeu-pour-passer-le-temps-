# retouches.py donnees depot : quand peu de morceaux de carte ont change, garde les gros fichiers deja en ligne et range les morceaux neufs dans retouches.mp4
import numpy as np,json,subprocess,sys,os,zipfile,shutil
D,U=sys.argv[1],'https://github.com/%s/releases/download/essai-godot/'%sys.argv[2];T='/tmp/ancien';os.makedirs(T,exist_ok=True)
R=T+'/r';open(D+'/retouches.bin','wb').close()
def prends(u,o):return subprocess.run(['curl','-sfL','--retry','3',U+u,'-o',o]).returncode==0
def fin(t):print('RETOUCHES',t);sys.exit(0)
if not prends('version.json',T+'/v.json'):fin('pas de version en ligne')
v=json.load(open(T+'/v.json'))
if not prends(v['code']['url'],T+'/c.zip'):fin('code absent')
z=zipfile.ZipFile(T+'/c.zip')
S=[('index.bin','france.mp4'),('villes.bin',None),('loin.bin','loin.mp4')]
neuf=[];garde=[];tot=0;base=0
for ix,gf in S:
    a=np.frombuffer(z.read('donnees/'+ix),'<i4');b=np.fromfile(D+'/'+ix,'<i4');w=8 if gf is None else 15;a=a.reshape(-1,w);b=b.reshape(-1,w)
    cl=(lambda r:(0,int(r[0]),int(r[1]))) if gf is None else (lambda r:tuple(int(q) for q in r[:3]));nom=(lambda r:'villes-%d.mp4'%r[7]) if gf is None else (lambda r:gf);k=2 if gf is None else 3
    # une tuile nouvelle entre dans les retouches ; une tuile disparue reste dans l'ancien fichier, sans gener
    if len({cl(r) for r in a}^{cl(r) for r in b})>.2*len(b):fin('tuiles differentes dans '+ix)
    noms=sorted({nom(r) for r in a});h=json.load(open(D+'/empreintes.json')) if os.path.exists(D+'/empreintes.json') else {}
    if any(n not in v['gros'] for n in noms):fin('fichiers differents')
    FA={}
    for n in noms:
        if not prends(v['gros'][n]['url'],T+'/'+n):fin('absent '+n)
        FA[n]=open(T+'/'+n,'rb').read()
    FB={n:open(D+'/'+n,'rb').read() for n in sorted({nom(r) for r in b})}
    if all(FA[n]==FB.get(n) for n in noms):continue
    A={cl(r):r for r in a};c=0
    for r in b:
        o=A.get(cl(r));x=FB[nom(r)][int(np.uint32(r[k+2])):][:int(r[k+3])] if 0 else FB[nom(r)][int(np.uint32(r[k+2])):int(np.uint32(r[k+2]))+int(r[k+3])];y=None if o is None else FA[nom(o)][int(np.uint32(o[k+2])):int(np.uint32(o[k+2]))+int(o[k+3])]
        if x!=y:neuf.append((cl(r),r[k:k+2].tobytes(),x,int(r[k+4])));c+=1;tot+=len(x)
    garde.append((ix,noms));base+=sum(len(q) for q in FB.values());print(ix,c,'tuiles neuves sur',len(b))
if not neuf:fin('rien de neuf' if not garde else 'memes tuiles, ordre different')
print('RETOUCHES %d tuiles, %.1f Mo au lieu de %.1f Mo'%(len(neuf),tot/1e6,base/1e6))
if tot>.45*base:fin('trop : fichiers neufs gardes')
for ix,noms in garde:
    open(D+'/'+ix,'wb').write(z.read('donnees/'+ix))
    for n in noms:shutil.copy(T+'/'+n,D+'/'+n)
o=0
with open(D+'/retouches.mp4','wb') as F,open(D+'/retouches.bin','wb') as G:
    for (l,i,j),yy,x,raw in neuf:F.write(x);G.write(np.array([l,i,j],'<i4').tobytes()+yy+np.array([o,len(x),raw],'<u4').tobytes());o+=len(x)
fin('faites')
