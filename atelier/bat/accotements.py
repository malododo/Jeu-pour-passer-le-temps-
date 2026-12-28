# accotements.py source sim.json : en pleine campagne, une route n'a pas de trottoir. Il reste dans les villes et devant les maisons.
import numpy as np,json,sys
from scipy.spatial import cKDTree
from collections import defaultdict
S,O=sys.argv[1:3];ro=np.fromfile(S+'/routes.bin','<f4').reshape(-1,8);pt=np.fromfile(S+'/points.bin','<f4').reshape(-1,3);V=np.array([[v[1],v[2],max(v[4],60)] for v in json.load(open(O+'/sim.json'))['villes']]);m=np.fromfile(S+'/maisons.bin','<f4').reshape(-1,20);A=cKDTree(m[:,1:3])
G=np.zeros(len(ro),bool);C=np.zeros(len(ro),bool);L=np.zeros(len(ro));N=defaultdict(list)
for i,r in enumerate(ro):
    p=pt[int(r[0]):int(r[0]+r[1]),:2];d=np.hypot(*np.diff(p,axis=0).T);L[i]=d.sum();C[i]=1<=r[4]<=3 and r[3]>r[2]+.1 and r[5]<.5
    if not C[i] or len(p)<2:continue
    for q in(p[0],p[-1]):N[tuple(np.round(q*2).astype(int))].append(i)
    u=np.r_[0,np.cumsum(d)];t=np.arange(0,L[i]+.01,15.);q=np.c_[np.interp(t,u,p[:,0]),np.interp(t,u,p[:,1])];e=(np.hypot(q[:,None,0]-V[None,:,0],q[:,None,1]-V[None,:,1])/V[None,:,2]).min(1);n=np.array([len(k)>0 for k in A.query_ball_point(q,30.)])
    G[i]=(e<.50).mean()>.5 or n.mean()>(.30 if (e<.98).mean()>.5 else .45)      # au coeur des villes, ou bati
# ni trou de trottoir entre deux rues baties, ni bout de trottoir perdu dans les champs
for tour in range(3):
    H=G.copy()
    for i in np.where(C)[0]:
        r=ro[i];p=pt[int(r[0]):int(r[0]+r[1]),:2];v=[[G[j] for j in N[tuple(np.round(q*2).astype(int))] if j!=i] for q in(p[0],p[-1])]
        if not G[i] and L[i]<110 and any(v[0]) and any(v[1]):H[i]=True
        elif G[i] and L[i]<60 and not any(v[0]) and not any(v[1]):H[i]=False
    G=H
k=C&~G;ro[k,3]=ro[k,2];ro.astype('<f4').tofile(S+'/routes.bin');print('trottoirs : rues',int(C.sum()),'km',round(L[C].sum()/1000),'retires',int(k.sum()),'km',round(L[k].sum()/1000))
