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
        from scipy.spatial import cKDTree
        from collections import defaultdict
        s.A=A;ro=np.fromfile(S+'/routes.bin','<f4').reshape(-1,8);pt=np.fromfile(S+'/points.bin','<f4').reshape(-1,3).astype(float);D=lire(A,pt[:,0],pt[:,1]);F=D.copy();cle=lambda i:(round(pt[i,0]*2),round(pt[i,1]*2));N=defaultdict(list);R=[]
        rig=(np.abs(D-np.round(D/100)*100)<.02).all(1);fige=set()
        for r in ro:
            a,m=int(r[0]),int(r[1])
            if m<2:R.append(None);continue
            q=pt[a:a+m,:2];l=np.hypot(*np.diff(q,axis=0).T);L=max(l.sum(),.1);A_,B_=cle(a),cle(a+m-1);R.append((a,m,A_,B_,L,np.r_[0,np.cumsum(l)]/max(l.sum(),1e-6),float(r[2]) if r[5]<.5 else 0.));N[A_].append((B_,L,a));N[B_].append((A_,L,a+m-1))
            if (pt[a:a+m,2]>-900).any():fige|={A_,B_}      # un pont reste sur sa riviere
        d={k:F[v[0][2]].copy() for k,v in N.items()};r0={k:bool(rig[v[0][2]]) for k,v in N.items()};po={k:pt[v[0][2],:2] for k,v in N.items()}
        libre=set()      # un carrefour emporte seul dans la fente alors que tous ses voisins sont restes ensemble : il revient avec eux
        for _ in range(8):
            ch=0
            for k in list(N):
                if r0[k] or k in fige:continue
                v=[(d[b],l) for b,l,_i in N[k] if b!=k]
                if not v:continue
                u=np.array([p for p,_l in v]);m=np.median(u,0);e=np.hypot(*(u-m).T).max();o=np.hypot(*(d[k]-m))
                if e<25 and o>max(22.,2.2*e,.55*min(l for _p,l in v)):d[k]=u.mean(0);libre.add(k);ch+=1
            if not ch:break
        s.libres=len(libre)
        s.redressees=0
        for q in R:
            if q is None:continue
            a,m,x,y,L,t=q[:6];i=slice(a,a+m);pont=(pt[i,2]>-900).any();u=d[x]+(d[y]-d[x])*t[:,None]
            f=F[i];l1=np.hypot(*np.diff(pt[i,:2]+f,axis=0).T).sum();c1=max(np.hypot(*(pt[a+m-1,:2]+f[-1]-pt[a,:2]-f[0])),1.);c0=max(np.hypot(*(pt[a+m-1,:2]-pt[a,:2])),1.)
            if not pont and L<900 and (x in libre or y in libre or l1/c1>1.35*L/c0 and l1-c1>18) and np.hypot(*(d[x]-d[y]))<max(60.,.6*L):D[i]=u;s.redressees+=1
            elif x in libre or y in libre:D[i]=f+(d[x]-f[0])*(1-t[:,None])+(d[y]-f[-1])*t[:,None]
        s.D=D;s.pt=pt;P=[];E=[];Wd=[];D=D-F      # l'ecart de la rue a la carte
        for q in R:
            if q is None:continue
            a,m=q[0],q[1];p=pt[a:a+m,:2];l=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];t=np.arange(0,l[-1]+.01,4.);P.append(np.c_[np.interp(t,l,p[:,0]),np.interp(t,l,p[:,1])]);Wd.append(np.full(len(t),q[6]));E.append(np.c_[np.interp(t,l,D[a:a+m,0]),np.interp(t,l,D[a:a+m,1])])
        s.W=np.concatenate(Wd);s.P=np.vstack(P);s.E=np.vstack(E);s.K=cKDTree(s.P)
    def sur_rue(s,x,z):
        """apres le glissement, ce point est-il sur une chaussee ?"""
        from scipy.spatial import cKDTree
        f=lire(s.A,s.P[:,0],s.P[:,1])+s.E+s.P;d,i=cKDTree(f).query(np.c_[x,z],6,workers=-1);return ((d<s.W[i]-.25)).any(1)
    def suivre(s,x,z,a=34.,b=62.):
        """le deplacement de ce qui borde une rue : celui de la carte, plus l'ecart de sa rue quand elle a ete redressee"""
        q=np.c_[np.asarray(x,float).ravel(),np.asarray(z,float).ravel()];f=lire(s.A,q[:,0],q[:,1])
        if not len(q):return f
        d,i=s.K.query(q,workers=-1);w=np.clip((b-d)/(b-a),0,1);w=(w*w*(3-2*w))[:,None];return f+s.E[i]*w
if __name__=='__main__':
    V=json.load(open(sys.argv[1]))['villes'];A,T=champ(V);A.tofile(sys.argv[2])
    J=np.stack([np.gradient(A[...,0],C,axis=1)+1,np.gradient(A[...,0],C,axis=0),np.gradient(A[...,1],C,axis=1),np.gradient(A[...,1],C,axis=0)+1],-1).reshape(-1,2,2)
    s=np.linalg.svd(J,compute_uv=False);print('etirement mini, maxi',s[:,1].min().round(2),np.percentile(s[:,0],[50,90,99,100]).round(2),'retournes',int((np.linalg.det(J)<=0).sum()))
