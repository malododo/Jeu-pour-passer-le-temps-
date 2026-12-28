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
if __name__=='__main__':
    V=json.load(open(sys.argv[1]))['villes'];A,T=champ(V);A.tofile(sys.argv[2])
    J=np.stack([np.gradient(A[...,0],C,axis=1)+1,np.gradient(A[...,0],C,axis=0),np.gradient(A[...,1],C,axis=1),np.gradient(A[...,1],C,axis=0)+1],-1).reshape(-1,2,2)
    s=np.linalg.svd(J,compute_uv=False);print('etirement mini, maxi',s[:,1].min().round(2),np.percentile(s[:,0],[50,90,99,100]).round(2),'retournes',int((np.linalg.det(J)<=0).sum()))
