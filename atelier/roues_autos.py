# roues_autos.py : centre, rayon et largeur des roues de chaque auto conduite -> jeu/roues.json (le jeu detache les roues et les fait tourner)
import json,zlib,sys,collections,numpy as np
sys.path.insert(0,__file__.rsplit('/',1)[0]);import mobiles
D=sys.argv[1];J=json.load(open(D+'/sim.json'));f=open(D+'/vehicules.mp4','rb').read();O={};nb=collections.Counter();mal=[]
for g in J['garage']:
    k='a_'+g['id'];e=J['formes'][k][0];d=zlib.decompress(f[e[0]:e[0]+e[1]]);n,m=e[3],e[4]
    P=np.frombuffer(d,'<f4',n*3).reshape(-1,3).astype(float);I=np.frombuffer(d,'<u2',m,n*20).reshape(-1,3).astype(int)
    # les roues d'auto sont rondes : meme recherche que pour les bus
    W=[];q=np.unique(np.round(P*1000).astype(int),axis=0,return_inverse=True)[1].reshape(-1);T=q[I]
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components as cc
    _,l=cc(coo_matrix((np.ones(len(T)*2),(np.r_[T[:,0],T[:,1]],np.r_[T[:,1],T[:,2]])),shape=(q.max()+1,)*2),directed=False);l=l[q]
    for c in np.unique(l):
        p=P[l==c];a,b=p.min(0),p.max(0);s=b-a
        if .42<s[1]<1.5 and s[2]<.5 and a[1]<.1 and abs(s[0]/s[1]-1)<.12 and len(p)>=16:W.append([*((a+b)/2)[:2],max(s[0],s[1])/2,a[2],b[2]])
    W.sort(key=lambda w:-w[2]);V=[]
    for w in W:
        if not any(abs(w[0]-v[0])<.1 and abs((w[3]+w[4])-(v[3]+v[4]))/2<.3 for v in V):V.append(w)
    for v in V:
        s=1 if v[3]+v[4]>0 else -1
        for w in W:
            if abs(w[0]-v[0])<.1 and (w[3]+w[4])*s>0 and w[2]>.6*v[2]:v[3]=min(v[3],w[3]);v[4]=max(v[4],w[4])
    nb[len(V)]+=1
    if len(V)!=4:mal.append((k,len(V)))
    O[k]=[[round(float(x),3) for x in v] for v in V]
print(nb,mal);open('jeu/roues_autos.gd','w').write('extends RefCounted\n## Ecrit par atelier/roues_autos.py : pour chaque auto du garage, x, y, rayon et largeur de chaque roue\nconst R := '+json.dumps(O,separators=(',',':'))+'\n');print(O['a_vis'],O.get('a_ds'))
