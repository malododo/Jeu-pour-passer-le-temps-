# virages.py : plus un coude dans les rues et les routes. Chaque angle de plus de 5 degres devient un petit arc, et deux rues qui se suivent se raccordent dans le meme sens.
# points : x, z, hauteur imposee (ou moins de -900 : le sol). Les bouts de rue ne bougent jamais : les carrefours restent en place.
import numpy as np
from collections import defaultdict
def cap(v):return v/np.maximum(1e-9,np.hypot(*v))
def tourne(q):d=np.diff(q[:,:2],axis=0);a=np.arctan2(d[:,1],d[:,0]);return np.abs((np.diff(a)+np.pi)%(2*np.pi)-np.pi)
def nette(q):      # deux points au meme endroit cassent la direction
    k=np.r_[True,np.hypot(*np.diff(q[:,:2],axis=0).T)>.35];k[-1]=True
    if len(k)>2 and not np.hypot(*(q[-1,:2]-q[:-1][k[:-1]][-1,:2]))>.35:k[np.where(k[:-1])[0][-1]]=False if k[:-1].sum()>1 else True
    return q[k]
def h_(a,b,t):return -999. if a<-900 or b<-900 else a+(b-a)*t
def adoucir(ro,pt,seuil=.087):
    L=[nette(pt[int(r[0]):int(r[0]+r[1])].astype('f8')) for r in ro];N=defaultdict(list)
    for i,q in enumerate(L):
        if len(q)>1:
            for e in(0,1):p=q[-e];N[(round(p[0]*2),round(p[1]*2))].append((i,e))
    nr=0
    for S in N.values():      # deux rues bout a bout : le meme cap au point commun
        if len(S)!=2 or S[0][0]==S[1][0] or abs(ro[S[0][0]][2]-ro[S[1][0]][2])>.4 or ro[S[0][0]][4]!=ro[S[1][0]][4]:continue
        D=[]
        for i,e in S:q=L[i] if e==0 else L[i][::-1];D.append(cap(q[1,:2]-q[0,:2]))
        a=np.arccos(np.clip(-(D[0]@D[1]),-1,1))
        if a<seuil or a>1.35:continue
        t=cap(D[0]-D[1])
        for (i,e),s in zip(S,(1,-1)):
            q=L[i] if e==0 else L[i][::-1];l=np.hypot(*(q[1,:2]-q[0,:2]));d=min(7.,l*.5)
            if l<2 or (q[0,2]<-900)!=(q[1,2]<-900):continue
            p0,p2=q[0,:2],q[0,:2]+(q[1,:2]-q[0,:2])*d/l;c=p0+t*s*d*.5;W=[]
            for u in(.33,.67,1.):W.append([*((1-u)**2*p0+2*u*(1-u)*c+u*u*p2),h_(q[0,2],q[1,2],u*d/l)])
            q=np.vstack([q[:1],W,q[1:]]);L[i]=q if e==0 else q[::-1]
        nr+=1
    R=[];k=0;ro=ro.copy();na=0
    for i,q in enumerate(L):
        if len(q)>2 and (tourne(q)>seuil).any():
            for passe in(0,1):
                if len(q)<3:break
                T=tourne(q);l=np.hypot(*np.diff(q[:,:2],axis=0).T);o=[q[0]]
                for j in range(1,len(q)-1):
                    a=T[j-1]
                    if a<=seuil or a>2.6 or len({q[m,2]<-900 for m in(j-1,j,j+1)})>1:o.append(q[j]);continue
                    na+=passe==0;t=min(.46*l[j-1],.46*l[j],9.*np.tan(a/2)+1.2);A=q[j]+(q[j-1]-q[j])*(t/l[j-1]);B=q[j]+(q[j+1]-q[j])*(t/l[j]);n=int(np.clip(np.ceil(a/.12),2,6))
                    for u in np.arange(n+1)/n:p=(1-u)**2*A+2*u*(1-u)*q[j]+u*u*B;p[2]=-999. if q[j,2]<-900 else p[2];o.append(p)
                o.append(q[-1]);q=nette(np.array(o))
                # les restes de coude entre points trop serres : on tend le fil, jamais de plus d'un metre
                o0=q[:,:2].copy()
                for _ in range(10):
                    if len(q)<3:break
                    T=tourne(q);m=np.where((T>.13)&(np.ptp(np.c_[q[:-2,2]<-900,q[1:-1,2]<-900,q[2:,2]<-900].astype(int),axis=1)==0))[0]+1
                    if not len(m):break
                    w=(q[m-1,:2]+q[m+1,:2])/2;e=q[m,:2]+(w-q[m,:2])*.55;d=e-o0[m];n=np.hypot(*d.T);e=o0[m]+d*np.minimum(1,1./np.maximum(n,1e-9))[:,None];q[m,:2]=e
        ro[i][0]=k;ro[i][1]=len(q);k+=len(q);R.append(q)
    print('virages adoucis',na,'raccords',nr,'points',len(pt),'puis',k);return ro,np.vstack(R)
