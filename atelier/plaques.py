# plaques.py dossier : efface les noms de modele graves sur les gares ("La Reconstruction"...) et note ou est la plaque : le jeu y ecrit le vrai nom de la gare (jeu/gares.gd)
import json,zlib,numpy as np,sys
from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components as cc
D=sys.argv[1]+'/';J=json.load(open(D+'gares.json'));B=open(D+'gares.mp4','rb').read()
def lire(k):
    o,z,r,n,m=k[:5];d=zlib.decompress(B[o:o+z]);return np.frombuffer(d,'<f4',n*3).reshape(-1,3),np.frombuffer(d,'<u2',n*2,n*12).reshape(-1,2),np.frombuffer(d,'u1',n*4,n*16).reshape(-1,4),np.frombuffer(d,'<u2',m,n*20).reshape(-1,3)
def morceaux(P,I):
    _,j=np.unique(np.round(P*64).astype('i4'),axis=0,return_inverse=True);T=j.ravel()[I];n=T.max()+1;_,l=cc(coo_matrix((np.ones(len(T)*2),(np.r_[T[:,0],T[:,1]],np.r_[T[:,1],T[:,2]])),(n,n)),directed=False);return l[T[:,0]]
E={};bouts={}
for g in J['gares']:
    if g['id'][0]!='h' or g['id'].startswith('havre'):continue
    P,N,C,I=lire(J['formes']['gb_'+g['id']][0]);m=morceaux(P,I);L=[]
    o=np.argsort(m,kind='stable');bo=np.searchsorted(m[o],np.arange(m.max()+2));Q=[]
    for k in range(m.max()+1):
        t=I[o[bo[k]:bo[k+1]]];p=P[t].reshape(-1,3);Q.append((p.min(0),p.max(0),C[t[0,0]][:3],k))
    pl=[q for q in Q if abs(q[1][1]-q[0][1]-.59)<.03 and .09<q[1][2]-q[0][2]<.14 and q[1][0]-q[0][0]>1.4]
    if not pl:
        c=[q for q in Q if np.abs(q[2].astype(int)-[251,246,234]).max()<6 and q[1][2]-q[0][2]<.05 and q[1][0]-q[0][0]<1.2 and q[1][1]-q[0][1]<1.2]
        bouts[g['id']]=[len(c)]+([np.array([q[0] for q in c]).min(0).round(2).tolist(),np.array([q[1] for q in c]).max(0).round(2).tolist()] if c else []);continue
    a,b,c,_=max(pl,key=lambda q:q[1][0]-q[0][0]);E[g['id']]=[round(float(v),3) for v in((a[0]+b[0])/2,(a[1]+b[1])/2,b[2],b[0]-a[0],b[1]-a[1])];g['en']=E[g['id']]
S=b'';n0=0
for f,ks in J['formes'].items():
    for k in ks:
        i=f.split('_',1)[1];z=B[k[0]:k[0]+k[1]]
        if i in E:
            P,N,C,I=lire(k);x,y,zf,w,h=E[i];m=morceaux(P,I);T=P[I];dans=((np.abs(T[...,0]-x)<w/2+.04)&(np.abs(T[...,1]-y)<h/2+.04)&(T[...,2]>zf-.05)&(T[...,2]<zf+.12)).all(1)
            # un morceau n'est efface que s'il est tout entier sur la plaque, et que ce n'est pas la plaque
            tout=np.bincount(m,minlength=m.max()+1);la=np.bincount(m[dans],minlength=m.max()+1);sup=(tout==la)[m];K=I[~sup];n0+=int(sup.sum());u,j=np.unique(K,return_inverse=True)
            r=P[u].tobytes()+N[u].tobytes()+C[u].tobytes()+j.reshape(-1,3).astype('<u2').tobytes();z=zlib.compress(r,9);k[1:5]=[len(z),len(r),len(u),K.size]
        k[0]=len(S);S+=z
open(D+'gares.mp4','wb').write(S);json.dump(J,open(D+'gares.json','w'),ensure_ascii=False,separators=(',',':'));print(len(E),'plaques, triangles de lettres effaces',n0);print('sans plaque :',bouts)
