# champ.py sim.json sortie : le deplacement de chaque point de la carte quand on l'agrandit. Chaque ville garde sa taille et glisse d'un bloc, la campagne s'etire entre elles.
import numpy as np,json,sys,cv2
K=1.525;C=50;W,H=32000,22000
def champ(V):
    P=np.array([[v[1],v[2]] for v in V],float);R=np.array([v[4] for v in V],float)
    nx,nz=W//C+1,H//C+1;X,Z=np.meshgrid(np.arange(nx)*C,np.arange(nz)*C)
    U=np.zeros((nz,nx,2));fx=np.zeros((nz,nx),bool)
    U[...,0]=X*(K-1);U[...,1]=Z*(K-1);fx[[0,-1]]=True;fx[:,[0,-1]]=True
    # chaque ville glisse selon sa place ; entre deux villes qui se touchent, la frontiere s'ouvre en campagne
    T=np.round(P*(K-1)/100)*100;ra=R*1.02+25;best=np.full((nz,nx),1e9)
    for i in range(len(V)):
        a,b=P[i];r=int(ra[i]/C)+2;s=np.s_[max(0,int(b/C)-r):int(b/C)+r+1,max(0,int(a/C)-r):int(a/C)+r+1]
        d=np.hypot(X[s]-a,Z[s]-b)-ra[i];m=(d<0)&(d<best[s]);best[s]=np.where(m,d,best[s]);u=U[s];u[m]=T[i];fx[s]|=m
    # la campagne : moyenne des voisins, du plus gros grain au plus fin
    pas=[32,16,8,4,2,1];A=None
    for p in pas:
        f=fx[::p,::p] if p>1 else fx;u=U[::p,::p].copy()
        if A is not None:
            a=cv2.resize(A,(u.shape[1],u.shape[0]),interpolation=cv2.INTER_LINEAR);u=np.where(f[...,None],u,a)
        for t in range(1500 if p>1 else 900):
            q=np.pad(u,((1,1),(1,1),(0,0)),'edge');n=(q[:-2,1:-1]+q[2:,1:-1]+q[1:-1,:-2]+q[1:-1,2:])/4;u=np.where(f[...,None],u,n)
        A=u
    return A.astype('f4'),T
def lire(A,x,z):
    u=np.clip(np.asarray(x,float)/C,0,A.shape[1]-1.001);v=np.clip(np.asarray(z,float)/C,0,A.shape[0]-1.001);i=u.astype(int);j=v.astype(int);u=(u-i)[...,None];v=(v-j)[...,None]
    return (A[j,i]*(1-u)+A[j,i+1]*u)*(1-v)+(A[j+1,i]*(1-u)+A[j+1,i+1]*u)*v
class Rues:
    """les rues d'abord : entre deux villes qui se touchent la carte s'ouvre d'un coup, et une petite rue prise dans la fente devenait une longue epingle.
    Ici un carrefour de la fente se place entre ses voisins, une rue s'etire regulierement entre ses deux bouts, et ce qui la borde la suit."""
    def __init__(s,A,S):
        # ou est l'eau sur la nouvelle carte ? la ou etait l'eau de l'ancienne
        import os
        from scipy.interpolate import LinearNDInterpolator
        gx,gz=np.meshgrid(np.arange(A.shape[1])*C,np.arange(A.shape[0])*C);inv=LinearNDInterpolator(np.c_[(gx+A[...,0]).ravel(),(gz+A[...,1]).ravel()],np.c_[gx.ravel(),gz.ravel()]);h=np.fromfile(S+'/relief.bin','<i2');h=h.reshape(1761,2561).astype('f4')*.02 if h.size==1761*2561 else None
        def eau(q):
            o=inv(q);o=np.where(np.isfinite(o),o,q/K);u=np.clip(o[:,0]/12.5,0,2559).astype(int);v=np.clip(o[:,1]/12.5,0,1759).astype(int);return h[v,u]<.45
        garde=set()
        for tour in range(4):
            s.calcul(A,S,garde);mal=0
            for q in s.R:
                if q is None:continue
                a,m,x,y,L_,t=q[:6];i=slice(a,a+m)
                if np.abs(s.D[i]-s.F[i]).max()<3 or (s.pt[i,2]>-900).any():continue
                g=s.pt[i,:2]+s.D[i];l=np.r_[0,np.cumsum(np.hypot(*np.diff(g,axis=0).T))];tt=np.arange(0,l[-1]+.1,9.);g=np.c_[np.interp(tt,l,g[:,0]),np.interp(tt,l,g[:,1])]
                if eau(g).any():garde|={x,y,a};mal+=1
            print('rues redressees dans l eau, laissees comme avant',mal)
            if not mal:break
    def calcul(s,A,S,garde):
        from scipy.spatial import cKDTree
        from collections import defaultdict
        s.A=A;ro=np.fromfile(S+'/routes.bin','<f4').reshape(-1,8);pt=np.fromfile(S+'/points.bin','<f4').reshape(-1,3).astype(float);D=lire(A,pt[:,0],pt[:,1]);F=D.copy();cle=lambda i:(round(pt[i,0]*2),round(pt[i,1]*2));N=defaultdict(list);R=[]
        rig=(np.abs(D-np.round(D/100)*100)<.02).all(1);fige=set(k for k in garde if isinstance(k,tuple))
        for r in ro:
            a,m=int(r[0]),int(r[1])
            if m<2:R.append(None);continue
            q=pt[a:a+m,:2];l=np.hypot(*np.diff(q,axis=0).T);L=max(l.sum(),.1);A_,B_=cle(a),cle(a+m-1);R.append((a,m,A_,B_,L,np.r_[0,np.cumsum(l)]/max(l.sum(),1e-6),float(r[2]) if r[5]<.5 else 0.));N[A_].append((B_,L,a));N[B_].append((A_,L,a+m-1))
            if (pt[a:a+m,2]>-900).any():fige|={A_,B_}      # un pont reste sur sa riviere
        d={k:F[v[0][2]].copy() for k,v in N.items()};r0={k:bool(rig[v[0][2]]) for k,v in N.items()};po={k:pt[v[0][2],:2] for k,v in N.items()}
        # les carrefours pris dans la fente : une de leurs rues s'etire beaucoup trop. Chacun suit le bord de ville le plus proche par la route ;
        # seule la rue qui relie vraiment deux villes s'allonge, d'un trait
        import heapq
        libre=set()
        for tour in range(3):
            G=set()
            for k in N:
                if r0[k] or k in fige or k in libre and tour>1:continue
                for b,l,_i in N[k]:
                    o=max(np.hypot(*(po[b]-po[k])),1.);g=np.hypot(*(po[b]+d[b]-po[k]-d[k]))
                    if b!=k and g>2.*o and g-o>25:G.add(k);break
            if not G:break
            H=[];vu={}
            for k in G:
                for b,l,_i in N[k]:
                    if b not in G:heapq.heappush(H,(l,k[0],k[1],b))
            while H:
                l,kx,kz,src=heapq.heappop(H);k=(kx,kz)
                if k in vu:continue
                vu[k]=src
                for b,m_,_i in N[k]:
                    if b in G and b not in vu:heapq.heappush(H,(l+m_,b[0],b[1],src))
            for k,src in vu.items():d[k]=d[src].copy();libre.add(k)
        s.libres=len(libre)
        s.redressees=0
        for q in R:
            if q is None:continue
            a,m,x,y,L,t=q[:6];i=slice(a,a+m);pont=(pt[i,2]>-900).any();u=d[x]+(d[y]-d[x])*t[:,None]
            f=F[i];l1=np.hypot(*np.diff(pt[i,:2]+f,axis=0).T).sum();c1=max(np.hypot(*(pt[a+m-1,:2]+f[-1]-pt[a,:2]-f[0])),1.);c0=max(np.hypot(*(pt[a+m-1,:2]-pt[a,:2])),1.)
            de=l1>1.6*c1*L/c0 and l1-c1>40 and L<900      # elle part tres loin pour revenir : tout droit, avec ou sans pont
            if a in garde:D[i]=f+(d[x]-f[0])*(1-t[:,None])+(d[y]-f[-1])*t[:,None];continue
            if de or not pont and L<900 and (x in libre or y in libre or l1/c1>1.35*L/c0 and l1-c1>18) :D[i]=u;s.redressees+=1
            elif x in libre or y in libre:D[i]=f+(d[x]-f[0])*(1-t[:,None])+(d[y]-f[-1])*t[:,None]
        s.D=D;s.F=F;s.R=R;s.pt=pt;s.ro=ro;P=[];E=[];Wd=[];Do=D;D=D-F;Dp=[]      # l'ecart de la rue a la carte
        for q in R:
            if q is None:continue
            a,m=q[0],q[1];p=pt[a:a+m,:2];l=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];t=np.arange(0,l[-1]+.01,4.);P.append(np.c_[np.interp(t,l,p[:,0]),np.interp(t,l,p[:,1])]);Wd.append(np.full(len(t),q[6]));Dp.append(np.c_[np.interp(t,l,Do[a:a+m,0]),np.interp(t,l,Do[a:a+m,1])]);E.append(np.c_[np.interp(t,l,D[a:a+m,0]),np.interp(t,l,D[a:a+m,1])])
        s.W=np.concatenate(Wd);s.P=np.vstack(P);s.E=np.vstack(E);s.Dp=np.vstack(Dp);s.K=cKDTree(s.P)
    def sur_rue(s,x,z,marge=.35):
        """apres le glissement, ce point est-il sur une chaussee ? La rue est lue a sa vraie place, tous les metres"""
        from scipy.spatial import cKDTree
        if not hasattr(s,'KF'):
            X=[];L=[]
            for r in s.ro:
                a,m=int(r[0]),int(r[1])
                if m<2 or r[5]>1.5:continue
                q=s.pt[a:a+m,:2]+s.D[a:a+m];l=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];t=np.arange(0,l[-1]+.01,1.);X.append(np.c_[np.interp(t,l,q[:,0]),np.interp(t,l,q[:,1])]);L.append(np.full(len(t),r[2]))
            s.KF=cKDTree(np.vstack(X));s.LF=np.concatenate(L)
        d,i=s.KF.query(np.c_[x,z],4,workers=-1);return (d<s.LF[i]+marge).any(1)
    def suivre(s,x,z,a=42.,b=64.):
        """le deplacement de ce qui borde une rue : celui de la carte, plus l'ecart de sa rue quand elle a ete redressee"""
        q=np.c_[np.asarray(x,float).ravel(),np.asarray(z,float).ravel()];f=lire(s.A,q[:,0],q[:,1])
        if not len(q):return f
        d,i=s.K.query(q,workers=-1);w=np.clip((b-d)/(b-a),0,1);w=(w*w*(3-2*w))[:,None];m=(np.hypot(*s.E[i].T)>1.5)[:,None];return np.where(m,f*(1-w)+s.Dp[i]*w,f)
if __name__=='__main__':
    V=json.load(open(sys.argv[1]))['villes'];A,T=champ(V);A.tofile(sys.argv[2])
    J=np.stack([np.gradient(A[...,0],C,axis=1)+1,np.gradient(A[...,0],C,axis=0),np.gradient(A[...,1],C,axis=1),np.gradient(A[...,1],C,axis=0)+1],-1).reshape(-1,2,2)
    s=np.linalg.svd(J,compute_uv=False);print('etirement mini, maxi',s[:,1].min().round(2),np.percentile(s[:,0],[50,90,99,100]).round(2),'retournes',int((np.linalg.det(J)<=0).sum()))
