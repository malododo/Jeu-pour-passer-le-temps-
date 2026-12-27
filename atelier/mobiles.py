# mobiles.py : trouve les roues (et les bielles des vapeurs) d'un modele, et dit au jeu autour de quoi chaque point tourne
# par point, 4 nombres : roue  -> (rayon, aplatissement, axe x, axe y) ; bielle -> (-rayon de roue, poids, bras x, bras y)
# poids >= 0 : avance entierement, monte selon le poids ; poids < 0 : tout suit le poids
import numpy as np
from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components as cc
VAP={'pacific':dict(RC=.325,an=.55,RM=.975,prin=1,xc=5.55-2.90,yc=.98,zb=.98,zp=1.10,zc=1.13,zm=1.185,zt=1.23,co=4.55-2.90,cy=1.16),
     'r141':dict(RC=.355,an=.9,RM=.825,prin=2,xc=7.55-4.05,yc=.93,zb=.98,zp=1.12,zc=1.16,zm=1.21,zt=1.26,co=6.35-4.05,cy=1.22)}
def mobiles(P,I,k,train):
    M=np.zeros((len(P),4));_,q=np.unique(np.round(P*1000).astype(int),axis=0,return_inverse=True);q=q.reshape(-1);T=q[I]
    n,l=cc(coo_matrix((np.ones(len(T)*2),(np.r_[T[:,0],T[:,1]],np.r_[T[:,1],T[:,2]])),shape=(q.max()+1,)*2),directed=False);l=l[q];o=np.argsort(l,kind='stable');b=np.flatnonzero(np.r_[True,np.diff(l[o])>0,True]);G=[o[x:y] for x,y in zip(b[:-1],b[1:])]
    B=np.array([np.r_[P[g].min(0),P[g].max(0)] for g in G]);d=B[:,3:]-B[:,:3];c=(B[:,3:]+B[:,:3])/2;a0=.8/.88 if train else 1;R=[]
    for i,g in enumerate(G):
        if not(.45<d[i,1]<2.2 and d[i,2]<.62 and B[i,1]<.16 and abs(d[i,0]/d[i,1]/a0-1)<.26 and len(g)>=20):continue
        u=(P[g]-c[i])[:,:2]/(d[i,:2]/2);r=np.hypot(*u.T);w=np.unique(np.round(np.arctan2(u[:,1],u[:,0])[r>.95]*4/np.pi).astype(int)%8)
        if len(w)==8:R.append((d[i,1]/2,i))
    R.sort(reverse=True);W=[]
    for r,i in R:
        if not any(abs(c[i,0]-w[0])<.06 and abs(c[i,1]-w[1])<.12 and w[4]-.12<c[i,2]<w[5]+.12 for w in W):W.append([c[i,0],c[i,1],r,d[i,0]/d[i,1],B[i,2],B[i,5]])
    pris=np.zeros(len(G),bool)
    for w in W:
        for i,g in enumerate(G):
            if pris[i] or B[i,2]<w[4]-.09 or B[i,5]>w[5]+.09 or abs(c[i,0]-w[0])>w[2]:continue
            u=P[g][:,:2]-[w[0],w[1]];u[:,0]/=w[3]
            if np.hypot(*u.T).max()<=w[2]+.012:M[g]=[w[2],w[3],w[0],w[1]];pris[i]=True
    nb=0
    if k in VAP:
        V=VAP[k];sx,sy,sz=.8,.88,.95
        for s in(1,-1):
            ro=sorted([w for w in W if w[2]>.75*V['RM']*sy and s*(w[4]+w[5])>0],key=lambda w:-w[0]);assert len(ro)==(3 if k=='pacific' else 4),(k,s,len(ro))
            an=V['an']+(0 if s>0 else np.pi/2);bx,by=V['RC']*np.cos(an)*sx,V['RC']*np.sin(an)*sy;m=V['prin'];x0=ro[m][0];RR=ro[m][2];xc=x0+V['xc']*sx;yc=V['yc']*sy;Y=ro[m][1]+by
            for i,g in enumerate(G):
                z=s*c[i,2]/sz;x,y=c[i,:2]
                if pris[i] or z<.75:continue
                e=[j for j,w in enumerate(ro) if abs(x-w[0]-bx)<.03 and abs(y-w[1]-by)<.03]
                if e and d[i,0]<.35:w=ro[e[0]];M[g]=[w[2],w[3],w[0],w[1]]
                elif abs(z-V['zb'])<.045 and d[i,0]>1 and abs(y-Y)<.05:M[g]=[-RR,1,bx,by]
                elif abs(z-V['zp'])<.035 and d[i,0]>1.2 and min(Y,yc)-.12<y<max(Y,yc)+.12 and abs(B[i,0]-x0-bx)<.2:p=np.clip((xc-P[g][:,0])/(xc-x0-bx),0,1);M[g]=np.c_[np.full(len(g),-RR),p,np.full(len(g),bx),np.full(len(g),by)]
                elif abs(y-yc)<.12 and abs(z-V['zc'])<.09 and B[i,0]>xc-.25 and B[i,3]<xc+.9 and d[i,1]<.4:M[g]=[-RR,0,bx,by]
                elif abs(z-V['zm'])<.03 and d[i,0]<.4 and abs(x-x0-bx)<.2 and abs(y-Y)<.2:w=ro[m];M[g]=[w[2],w[3],w[0],w[1]]
                elif abs(z-V['zt'])<.03 and d[i,0]>.8 and B[i,0]<x0+bx+.1 and B[i,3]<x0+V['co']*sx+.1:p=np.clip((x0+V['co']*sx-P[g][:,0])/(x0+V['co']*sx-B[i,0]),0,1);M[g]=np.c_[np.full(len(g),-RR),-np.maximum(p,.001),np.full(len(g),bx),np.full(len(g),by)]
                else:continue
                nb+=1;pris[i]=True
    return M,len(W),nb
if __name__=='__main__':
    import sys
    for f in sys.argv[1:]:
        z=np.load(f);P=z['P'].astype(float);P[:,0]-=(P[:,0].min()+P[:,0].max())/2;k={'pac':'pacific','r141':'r141'}.get(f.split('/')[-1][:-4],'');t='/b-' not in f
        if t:P*=[.8,.88,.95]
        M,w,b=mobiles(P,z['I'],k,t);print(f.split('/')[-1],'roues',w,'pieces de bielles',b,'points',int((M[:,0]!=0).sum()))
