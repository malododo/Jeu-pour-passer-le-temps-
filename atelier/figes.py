# figes.py [limite] [sortie] : lit /tmp/di (decor-index.tar et decor-brut-N.mp4 depaquetes)
# vehicules figes du decor : amas de triangles poses sur la chaussee
import numpy as np,zlib,struct,json,sys
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
I=np.fromfile('/tmp/di/deco.idx','<i4').reshape(-1,11);If=np.fromfile('/tmp/di/deco.idx','<f4').reshape(-1,11)
b=open('/home/claude/godot/donnees/tout/reseau.bin','rb').read()
nn,ne,np_,gx,gz=struct.unpack('<5i',b[:20]);p=20+nn*12;R=np.frombuffer(b,'<i4',ne*8,p).reshape(-1,8);Rf=np.frombuffer(b,'<f4',ne*8,p).reshape(-1,8);p+=ne*32;P_=np.frombuffer(b,'<f4',np_*3,p).reshape(-1,3)
A=[];B=[];W=[]
for e in range(ne):
    q=P_[R[e,2]:R[e,2]+R[e,3]];A.append(q[:-1]);B.append(q[1:]);W.append(np.full(len(q)-1,Rf[e,5]))
A=np.concatenate(A);B=np.concatenate(B);W=np.concatenate(W);mx=np.minimum(A,B);Mx=np.maximum(A,B)
D=[open(f'/tmp/di/deco-{k}.mp4','rb').read() for k in range(5)]
lim=int(sys.argv[1]) if len(sys.argv)>1 else 0
n_=0;out=[];S=[];VUS=[];TU=None
for r in I:
    if r[2]>1:continue
    n_+=1
    if lim and n_>lim:break
    d=zlib.decompress(D[r[10]][r[3]:r[3]+r[4]]);nv,ni=r[6],r[7];P=np.frombuffer(d,'<f4',nv*3).reshape(-1,3)+[r[0]*256,0,r[1]*256];C=np.frombuffer(d,'u1',nv*4,nv*16).reshape(-1,4)
    T=np.frombuffer(d,'<u2' if nv<=65536 else '<u4',ni,nv*20).reshape(-1,3).astype(int)
    lo,hi=P.min(0)-8,P.max(0)+8;s=np.where((Mx[:,0]>lo[0])&(mx[:,0]<hi[0])&(Mx[:,2]>lo[2])&(mx[:,2]<hi[2]))[0]
    if not len(s):continue
    a,q,w=A[s],B[s],W[s];dx,dz=q[:,0]-a[:,0],q[:,2]-a[:,2];l=dx*dx+dz*dz+1e-9
    d_=np.full(nv,99.,'f4');yr=np.zeros(nv,'f4')
    for i in range(0,nv,4000):
        X=P[i:i+4000];t=np.clip(((X[:,0,None]-a[:,0])*dx+(X[:,2,None]-a[:,2])*dz)/l,0,1);e=np.hypot(a[:,0]+dx*t-X[:,0,None],a[:,2]+dz*t-X[:,2,None])-w;k=e.argmin(1);z=np.arange(len(X));d_[i:i+4000]=e[z,k];yr[i:i+4000]=a[k,1]+(q[k,1]-a[k,1])*t[z,k]
    h=P[:,1]-yr;ok=(d_<1.2)&(h>-.6)&(h<4.8);tk=np.where(ok[T].all(1))[0]
    if not len(tk):continue
    # amas : sommets a moins de 40 cm, dans la meme case ou une case voisine
    vs=np.unique(T[tk]);g=np.floor(P[vs]/.45).astype('i8');m=np.full(nv,-1);m[vs]=np.arange(len(vs));E=[np.c_[m[T[tk,0]],m[T[tk,1]]],np.c_[m[T[tk,1]],m[T[tk,2]]]]
    key=(g[:,0]-g[:,0].min())*4000003+(g[:,1]+50)*2011+(g[:,2]-g[:,2].min());o=np.argsort(key,kind='stable');ks=key[o];sm=ks[1:]==ks[:-1];E.append(np.c_[o[1:][sm],o[:-1][sm]])
    uk,ui=np.unique(ks,return_index=True)
    for v in((1,0,0),(0,1,0),(0,0,1),(1,0,1),(1,0,-1)):
        kk=uk+v[0]*4000003+v[1]*2011+v[2];j=np.searchsorted(uk,kk);j[j==len(uk)]=0;z=uk[j]==kk;E.append(np.c_[o[ui[z]],o[ui[j[z]]]])
    E=np.concatenate(E);nc,la=connected_components(coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),shape=(len(vs),)*2),False)
    ta=la[m[T[tk,0]]];bad=[];pet=[];gc=[];vus0=VUS if r[2]==1 and TU==(r[0],r[1]) else []
    for c in range(nc):
        u=vs[la==c]
        if len(u)<4:continue
        X=P[u];ex=X.max(0)-X.min(0);L=np.linalg.svd(X[:,[0,2]]-X[:,[0,2]].mean(0),full_matrices=False)[2];pr=(X[:,[0,2]]-X[:,[0,2]].mean(0))@L.T;lg,la_=np.ptp(pr[:,0]),np.ptp(pr[:,1])
        f=(d_[u]<-.05).mean();hm,hM=h[u].min(),h[u].max()
        a_,b_=max(lg,la_),min(lg,la_)
        if a_<1.3 and f>.5 and hm<1.6:pet.append((c,X.mean(0)))      # roues, phares, retroviseurs : partent avec leur vehicule
        # la version de loin d'un vehicule deja reconnu de pres
        if any(np.hypot(X[:,0].mean()-g[0],X[:,2].mean()-g[2])<2.2 for g in vus0) and a_<9 and hm<2.4:bad.append(c);continue
        if len(u)<20:continue
        # la route du reseau passe parfois un peu plus bas que la chaussee dessinee : une caisse peut sembler flotter
        if hm<(.6 if b_<1.2 or f<.7 else 1.3) and hM>.8 and f>(.7 if a_<4 or a_>7.5 else .5) and max(lg,la_)>1.6 and max(lg,la_)<18 and min(lg,la_)>.4 and min(lg,la_)<3.4:
            gc.append(X.mean(0));bad.append(c);S.append((r[0],r[1],r[2],*X.mean(0).round(1),round(float(max(lg,la_)),1),round(float(min(lg,la_)),1),round(float(hM),1),len(u),round(float(d_[u].mean()),1)))
    if r[2]==0:VUS=gc;TU=(r[0],r[1])
    if bad:
        if gc:bad+=[c for c,x in pet if min(np.hypot(x[0]-g[0],x[2]-g[2]) for g in gc)<3.6]
        x=np.sort(tk[np.isin(ta,bad)]);out.append((r[0],r[1],r[2],x,nv))
with open(sys.argv[2] if len(sys.argv)>2 else '/tmp/figes.bin','wb') as f:
    for i,j,n,x,nv in out:
        c=np.where(np.diff(x)>1)[0];de=np.r_[x[0],x[c+1]];fi=np.r_[x[c],x[-1]];f.write(struct.pack('<5i',i,j,n,len(de),nv)+np.c_[de,fi-de+1].astype('<i4').tobytes())
print(n_,'tuiles',len(S),'amas',sum(len(o[3]) for o in out),'triangles')
for s in S[:40]:print(*s)
