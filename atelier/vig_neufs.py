# petites images des trains et bus refaits : la meme scene que les autres (route ou voie, pins, cypres), dessinee ici. vig_neufs.py donnees/tout donnees/vig
import numpy as np,json,zlib,cv2,sys
D,V=sys.argv[1:3];S=json.load(open(D+'/sim.json'));F=open(D+'/neufs.mp4','rb').read();LIV={v['id']:v.get('liv') for v in S['rveh']};hx=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],float)
def modele(k,q=0):
    e=S['formes'][k][q];d=zlib.decompress(F[e[0]:e[0]+e[1]]);n,m=e[3],e[4];S_=36 if e[11]==2 else 20;P=np.frombuffer(d,'<f4',n*3).reshape(-1,3).astype(float);c=np.frombuffer(d,'u1',n*(S_-16),n*16).reshape(n,-1)[:,:4].astype(float);C=c[:,:3].copy();t=LIV.get(k[2:])
    if k[0]=='b' and t:a=c[:,3:]/255;C=C*(1-a)+C/255*hx(t)*a
    return P,C,np.frombuffer(d,'<u2',m,n*S_).reshape(-1,3).astype(int)
class Sc:
    def __init__(s):s.P=[];s.C=[];s.I=[];s.G=[];s.n=0
    def add(s,P,C,I,sol=0):P=np.asarray(P,float);s.P.append(P);s.C.append(np.broadcast_to(np.asarray(C,float),P.shape));s.I.append(np.asarray(I)+s.n);s.G.append(np.full(len(I),sol));s.n+=len(P)
    def plat(s,x0,x1,z0,z1,y,c):s.add([(x0,y,z0),(x1,y,z0),(x1,y,z1),(x0,y,z1)],hx(c),[(0,1,2),(0,2,3)],1)
    def boite(s,x0,x1,y0,y1,z0,z1,c,sol=0):s.add([(x,y,z) for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)],hx(c),[(0,1,3),(0,3,2),(4,5,7),(4,7,6),(0,1,5),(0,5,4),(2,3,7),(2,7,6),(0,2,6),(0,6,4),(1,3,7),(1,7,5)],sol)
    def cone(s,x,z,L,c,k=9):
        a=np.arange(k)*2*np.pi/k;P=[(x+r*np.cos(t),y,z+r*np.sin(t)) for y,r in L for t in a];I=[]
        for i in range(len(L)-1):
            for j in range(k):q=(j+1)%k;I+=[(i*k+j,i*k+q,i*k+k+q),(i*k+j,i*k+k+q,i*k+k+j)]
        s.add(P,hx(c),I)
def scene(k,rail):
    s=Sc();P,C,I=modele(k)
    s.plat(-90,90,-90,60,0,'#a9b055');y0=.34 if rail else .06
    if rail:
        s.plat(-90,90,-2.3,2.3,.05,'#b89a78')
        for x in np.arange(-45,45,1.05):s.boite(x-.17,x+.17,.05,.16,-1.35,1.35,'#4f3729',1)
        for z in(-.74,.74):s.boite(-90,90,.16,.34,z-.06,z+.06,'#8b8c90',1)
    else:s.plat(-90,90,-5.6,5.6,.03,'#efc98a');s.plat(-90,90,-3.9,3.9,.05,'#6d6d70')
    s.add(P+[0,y0,0],C,I)
    for x,z in((-6.5,-13),(-1.2,-10),(17,-12)):s.cone(x,z,[(0,.42),(3,.34),(7,.3)],'#7a452f')
    for x,z in((8.5,-10.5),):s.cone(x,z,[(0,.1),(1.4,.75),(4,1.1),(7,1.2),(11,.3)],'#23421f')
    return np.concatenate(s.P),np.concatenate(s.C),np.concatenate(s.I),np.concatenate(s.G),np.ptp(P[:,0])
def dessin(k,rail,W,H,lg,ss=3,hc=1.75):
    P,C,I,G,L=scene(k,rail);yaw,pit=.50,.36;W*=ss;H*=ss;di=np.array([np.sin(yaw)*np.cos(pit),np.sin(pit),np.cos(yaw)*np.cos(pit)]);r=np.cross([0,1,0],di);r/=np.linalg.norm(r);u=np.cross(di,r);f=lg*W/(L*np.cos(yaw)+2.6);c=np.array([0,hc,0])
    pr=lambda q:(W/2+((q-c)@r)*f,H*.52-((q-c)@u)*f,(q-c)@di)
    im=np.zeros((H,W,3),'f4');zb=np.full((H,W),-1e9,'f4');nb=np.zeros((H,W,3),'f4');gd=np.zeros((H,W),bool);LU=np.array([-.45,.8,.42]);LU/=np.linalg.norm(LU)
    def passe(X,Y,Z,I,fn):
        for t,a in enumerate(I):
            ax,ay=X[a],Y[a];x0,x1,y0,y1=int(max(0,np.floor(ax.min()))),int(min(W-1,np.ceil(ax.max()))),int(max(0,np.floor(ay.min()))),int(min(H-1,np.ceil(ay.max())));d=(ay[1]-ay[2])*(ax[0]-ax[2])+(ax[2]-ax[1])*(ay[0]-ay[2])
            if abs(d)<1e-6 or x1<x0 or y1<y0:continue
            gx,gy=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5);w0=((ay[1]-ay[2])*(gx-ax[2])+(ax[2]-ax[1])*(gy-ay[2]))/d;w1=((ay[2]-ay[0])*(gx-ax[2])+(ax[0]-ax[2])*(gy-ay[2]))/d;w2=1-w0-w1;fn(t,a,(slice(y0,y1+1),slice(x0,x1+1)),(w0>=-1e-4)&(w1>=-1e-4)&(w2>=-1e-4),w0,w1,w2)
    X,Y,Z=pr(P);T=P[I];g=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);g/=np.maximum(1e-9,np.linalg.norm(g,axis=1))[:,None];g*=np.where(g@di<0,-1,1)[:,None];sh=np.clip(g@LU,0,1)
    def une(t,a,b,m,w0,w1,w2):
        zz=w0*Z[a[0]]+w1*Z[a[1]]+w2*Z[a[2]];m=m&(zz>zb[b])
        if m.any():zb[b][m]=zz[m];im[b][m]=((w0[...,None]*C[a[0]]+w1[...,None]*C[a[1]]+w2[...,None]*C[a[2]])*(np.array([.60,.62,.70])+np.array([.50,.47,.36])*sh[t]))[m];nb[b][m]=g[t];gd[b]=np.where(m,G[t]==1,gd[b])
    passe(X,Y,Z,I,une);om=np.zeros((H,W),bool);Q=P-LU*(np.maximum(P[:,1]-.05,0)/LU[1])[:,None];X2,Y2,_=pr(Q)
    def deux(t,a,b,m,*w):om[b]|=m
    passe(X2,Y2,None,I[G==0],deux);im[om&gd]*=np.array([.60,.64,.72]);e=np.zeros((H,W),bool)
    for q in(0,1):
        dz=np.abs(np.diff(zb,axis=q));dn=1-(np.take(nb,range(1,nb.shape[q]),q)*np.take(nb,range(nb.shape[q]-1),q)).sum(-1);t=((dz>.28)|((dn>.75)&(dz>.012)));t&=~(np.take(gd,range(1,gd.shape[q]),q)&np.take(gd,range(gd.shape[q]-1),q));e[(slice(None,-1),slice(None)) if q==0 else(slice(None),slice(None,-1))]|=t
    im[e]*=.35;return cv2.resize(np.clip(im,0,255).astype('u1')[:,:,::-1],(W//ss,H//ss),interpolation=cv2.INTER_AREA)
if __name__=='__main__':
    K=sys.argv[3:] or [k for k,e in S['formes'].items() if len(e[0])>11]
    for k in K:
        r=k[0]=='v';cv2.imwrite(f'{V}/{k}.jpg',dessin(k,r,288,192,.86),[1,88]);cv2.imwrite(f'{V}/x_{k}.jpg',dessin(k,r,480,128,.42),[1,88])
    print(len(K),'images')
