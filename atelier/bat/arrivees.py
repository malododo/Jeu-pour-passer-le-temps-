# arrivees.py source sortie : l'annee ou chaque rue devient une vraie rue. Avant ses maisons, ce n'est qu'un chemin de terre.
# arrivees.bin : un octet tous les 16 m (0 : depuis toujours, sinon annees apres 1900), comprime
import numpy as np,json,sys,cv2,zlib
from scipy.spatial import cKDTree as KD
S,O=sys.argv[1:3];ro=np.fromfile(S+'/routes.bin','<f4').reshape(-1,8);pt=np.fromfile(S+'/points.bin','<f4').reshape(-1,3).astype('f8');p=np.fromfile(O+'/pres.bin','<f4').reshape(-1,20);p=p[p[:,6]>1.5];an=(p[:,19]//2).astype(int);K=KD(p[:,1:3]);W,H=4096,3072
im=np.zeros((H,W),'u1');vieux=[];neuf=[];BR=json.load(open(O+'/bretelles.json')) if __import__('os').path.exists(O+'/bretelles.json') else [];KB=KD(np.vstack([b['l'] for b in BR])) if BR else None;AB=np.concatenate([np.full(len(b['l']),b['an']-1900) for b in BR]) if BR else None
for r in ro:
    q=pt[int(r[0]):int(r[0]+r[1])]
    if len(q)<2 or r[5]>1.5:continue
    if BR and r[4]==2:          # une route d'autoroute ouvre avec elle
        d_,i_=KB.query(q[:,:2])
        if d_.max()<9:neuf.append((q,int(AB[i_[len(i_)//2]])));continue
    if r[4]!=3 or (q[:,2]>-900).any():vieux.append(q);continue          # les grandes routes et les ponts sont la depuis toujours
    l=np.r_[0,np.cumsum(np.hypot(*np.diff(q[:,:2],axis=0).T))];t=np.arange(0,l[-1]+1,14.);s=np.c_[np.interp(t,l,q[:,0]),np.interp(t,l,q[:,1])];v=sorted({j for e in K.query_ball_point(s,34) for j in e})
    if not v:vieux.append(q);continue
    y=np.sort(an[v]);a=int(y[min(len(y)-1,max(1,len(y)//6))])          # quand la premiere poignee de maisons est la
    (neuf if a>3 else vieux).append((q,a) if a>3 else q)
f=lambda q:np.round(q[:,:2]/16*16-8).astype('i4')
for q,a in sorted(neuf,key=lambda e:-e[1]):cv2.polylines(im,[f(q)],0,a,3,8,4)
for q in vieux:cv2.polylines(im,[f(q)],0,0,1,8,4)
open(O+'/arrivees.bin','wb').write(zlib.compress(im.tobytes(),9));print('rues qui arrivent plus tard',len(neuf),'sur',len(neuf)+len(vieux),'; apres 1930',sum(a>30 for _,a in neuf),'apres 1960',sum(a>60 for _,a in neuf),'; poids',round(len(zlib.compress(im.tobytes(),9))/1e6,2),'Mo')
if len(sys.argv)>3:cv2.imwrite(sys.argv[3],im)
