# decoroute.py dossier : quels objets du decor sont vraiment sur la chaussee, sur la carte finale
import numpy as np,sys,json,zlib
from scipy.spatial import cKDTree as KD
from collections import Counter
O=sys.argv[1];S=O+'/src';ix=np.frombuffer(open(O+'/deco.idx','rb').read(),'u1').reshape(-1,44);f=open(O+'/deco-0.mp4','rb').read();nm={v:k for k,v in json.load(open(O+'/formes_noms.json')).items()};A=[]
for e in ix:
    i=np.frombuffer(e[:32].tobytes(),'<i4')
    if i[2]!=2:continue
    r=zlib.decompress(f[i[3]:i[3]+i[4]]);o=0
    while o<len(r):
        k,n=np.frombuffer(r[o:o+8],'<i4');M=np.frombuffer(r[o+8:o+8+64*n],'<f4').reshape(-1,16);o+=8+64*n;A.append(np.c_[np.full(n,k),M[:,3]+i[0]*256,M[:,11]+i[1]*256,np.arctan2(-M[:,8],M[:,0]),M[:,7]])
A=np.vstack(A);ro=np.fromfile(S+'/routes.bin','<f4').reshape(-1,8);pt=np.fromfile(S+'/points.bin','<f4').reshape(-1,3).astype(float);X=[];L=[];ID=[]
for j,r in enumerate(ro):
    q=pt[int(r[0]):int(r[0]+r[1])]
    if len(q)<2 or r[5]>.5:continue
    d=np.hypot(*np.diff(q[:,:2],axis=0).T);u=np.r_[0,np.cumsum(d)];t=np.arange(0,u[-1]+.01,1.);X.append(np.c_[np.interp(t,u,q[:,0]),np.interp(t,u,q[:,1])]);L.append(np.full(len(t),r[2]));ID.append(np.full(len(t),j))
X=np.vstack(X);L=np.concatenate(L);ID=np.concatenate(ID);D,K=KD(X).query(A[:,1:3]);b=D<L[K]-.25;print('objets',len(A),'sur la chaussee',int(b.sum()),Counter(nm[int(k)] for k in A[b,0]).most_common(12));j=np.where(b)[0][:400:40];print([(nm[int(A[k,0])],int(A[k,1]),int(A[k,2]),round(float(D[k]),1),int(ID[K[k]])) for k in j])
