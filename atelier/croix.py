# Carrefours de la circulation : ou deux rues se touchent, et entre quels points de chaque rue. croix.py trafic.bin sortie
import numpy as np,sys
from collections import defaultdict
b=open(sys.argv[1],'rb').read();n=int(np.frombuffer(b,'<i4',1)[0]);p=4;T=[];RG=[]
for i in range(n):
    m,rg=map(int,np.frombuffer(b,'<i4',2,p));T.append(np.frombuffer(b,'<f4',m*3,p+8).reshape(-1,3).astype('f8'));RG.append(rg);p+=8+m*12
A=np.concatenate(T);I=np.concatenate([np.full(len(t),i) for i,t in enumerate(T)]);K=np.concatenate([np.arange(len(t)) for t in T]);L=np.concatenate([np.full(len(t),len(t)) for t in T])
D=np.concatenate([np.gradient(t[:,[0,2]],axis=0) for t in T]);D/=np.maximum(1e-6,np.hypot(D[:,0],D[:,1]))[:,None]
R=7.0;g=np.floor(A[:,[0,2]]/R).astype(np.int64);H=defaultdict(list)
for q,(x,z) in enumerate(g):H[x*100000+z].append(q)
P=[]
for q in range(len(A)):
    x,z=g[q]
    for a in(-1,0,1):
        for c in(-1,0,1):
            for r in H.get((x+a)*100000+z+c,()):
                if I[r]>I[q] and abs(A[r,1]-A[q,1])<3 and np.hypot(A[r,0]-A[q,0],A[r,2]-A[q,2])<R:
                    bout=min(K[q],L[q]-1-K[q],K[r],L[r]-1-K[r])<=2
                    if bout or abs(D[q]@D[r])<.86:P.append((q,r))
pa=list(range(len(A)))
def f(x):
    while pa[x]!=x:pa[x]=pa[pa[x]];x=pa[x]
    return x
vu=set()
for q,r in P:pa[f(q)]=f(r);vu|={q,r}
# des points voisins d'une meme rue, au meme carrefour
for q in vu:
    for d in(1,2):
        if q+d in vu and I[q+d]==I[q]:pa[f(q)]=f(q+d)
G=defaultdict(list)
for q in vu:G[f(q)].append(q)
C=[[] for _ in T];N=[]
for L_ in G.values():
    L_=np.array(L_)
    if len(set(I[L_]))<2:continue
    k=len(N);c=A[L_].mean(0);et=np.hypot(A[L_,0]-c[0],A[L_,2]-c[2]).max();N.append([*c,et])
    for i in set(I[L_]):
        ks=np.sort(K[L_[I[L_]==i]]);s=np.split(ks,np.flatnonzero(np.diff(ks)>4)+1)
        for w in s:C[i].append((int(w[0]),int(w[-1]),k))
N=np.array(N);print('rues',n,'points',len(A),'carrefours',len(N),'etendue mediane',np.median(N[:,3]),'max',N[:,3].max(),'plus de 25 m',(N[:,3]>25).sum(),'pas moyen',np.mean([np.hypot(*np.diff(t[:,[0,2]],axis=0).T).mean() for t in T]))
o=[np.array([len(N)],'<i4').tobytes(),N.astype('<f4').tobytes()]
for i,c in enumerate(C):c.sort();o.append(np.array([len(c),RG[i]],'<i4').tobytes()+np.array(c,'<i4').tobytes())
open(sys.argv[2],'wb').write(b''.join(o));l=np.array([len(c) for c in C]);print('sans carrefour',(l==0).sum(),'bouts relies',sum(bool(c and c[0][0]<=2)+bool(c and c[-1][1]>=len(T[i])-3) for i,c in enumerate(C)),'sur',2*n)
