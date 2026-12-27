# rendu cartoon de controle : r3.py sortie lacet tangage echelle fichier.npz|dossier:forme ...
import numpy as np,json,zlib,cv2,sys
def charge(k):
    if k.endswith('.npz'):
        z=np.load(k);return z['P'],z['C'],z['I']
    D,f=k.rsplit(':',1);s=json.load(open(D+'/sim.json'));F=open(D+'/vehicules.mp4','rb');e=s['formes'][f][0];F.seek(e[0]);d=zlib.decompress(F.read(e[1]));n,m=e[3],e[4]
    return np.frombuffer(d,'<f4',n*3).reshape(-1,3),np.frombuffer(d,'u1',n*4,n*16).reshape(-1,4)[:,:3],np.frombuffer(d,'<u2',m,n*20).reshape(-1,3).astype(int)
def rendu(P,C,I,yaw,pit,W=1500,H=560,marge=.06,ech=None):
    ss=2;W*=ss;H*=ss;c=(P.min(0)+P.max(0))/2
    di=np.array([np.sin(yaw)*np.cos(pit),np.sin(pit),np.cos(yaw)*np.cos(pit)]);r=np.cross([0,1,0],di);r/=np.linalg.norm(r);u=np.cross(di,r)
    q=P-c;x,y,z=q@r,q@u,q@di;f=ech*ss if ech else min(W*(1-marge*2)/np.ptp(x),H*(1-marge*2)/np.ptp(y));X=W/2+(x-(x.max()+x.min())/2)*f;Y=H/2-(y-(y.max()+y.min())/2)*f
    im=np.full((H,W,3),(150,196,143),'f4');zb=np.full((H,W),-1e9,'f4');nb=np.zeros((H,W,3),'f4')
    T=P[I];g=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);g/=np.maximum(1e-9,np.linalg.norm(g,axis=1))[:,None];s=np.sign(g@di);s[s==0]=1;g*=s[:,None]
    L=np.array([.35,.8,.45]);L/=np.linalg.norm(L);sh=.62+.45*np.clip(g@L,0,1)
    for k in range(len(I)):
        a=I[k];ax,ay=X[a],Y[a];x0,x1=int(max(0,np.floor(ax.min()))),int(min(W-1,np.ceil(ax.max())));y0,y1=int(max(0,np.floor(ay.min()))),int(min(H-1,np.ceil(ay.max())))
        d=(ay[1]-ay[2])*(ax[0]-ax[2])+(ax[2]-ax[1])*(ay[0]-ay[2])
        if abs(d)<1e-6 or x1<x0 or y1<y0:continue
        gx,gy=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5);w0=((ay[1]-ay[2])*(gx-ax[2])+(ax[2]-ax[1])*(gy-ay[2]))/d;w1=((ay[2]-ay[0])*(gx-ax[2])+(ax[0]-ax[2])*(gy-ay[2]))/d;w2=1-w0-w1
        m=(w0>=-1e-4)&(w1>=-1e-4)&(w2>=-1e-4);zz=w0*z[a[0]]+w1*z[a[1]]+w2*z[a[2]];B=zb[y0:y1+1,x0:x1+1];m&=zz>B
        if not m.any():continue
        co=(w0[...,None]*C[a[0]]+w1[...,None]*C[a[1]]+w2[...,None]*C[a[2]])*sh[k];B[m]=zz[m];im[y0:y1+1,x0:x1+1][m]=co[m][:,::-1];nb[y0:y1+1,x0:x1+1][m]=g[k]
    e=np.zeros((H,W),bool)
    for ax_ in(0,1):
        dz=np.abs(np.diff(zb,axis=ax_));dn=1-(np.take(nb,range(1,nb.shape[ax_]),ax_)*np.take(nb,range(nb.shape[ax_]-1),ax_)).sum(-1);t=(dz>.16)|((dn>.75)&(dz>.01));e[(slice(None,-1),slice(None)) if ax_==0 else(slice(None),slice(None,-1))]|=t
    e=cv2.dilate(e.astype('u1'),np.ones((2,2)));im[e>0]=(38,34,26)
    return cv2.resize(np.clip(im,0,255).astype('u1'),(W//ss,H//ss),interpolation=cv2.INTER_AREA)
if __name__=='__main__':
    o,ya,pi_,ec=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),float(sys.argv[4]);R=[rendu(*charge(k),ya,pi_,ech=ec or None) for k in sys.argv[5:]];cv2.imwrite(o,np.vstack(R))
