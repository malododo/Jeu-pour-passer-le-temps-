# croiser.py source sortie : deux rues qui se coupent a la meme hauteur sans carrefour en recoivent un. Tout a la fin, sur la carte agrandie
import numpy as np,sys,json
from collections import defaultdict
S,O=sys.argv[1:3];W,H=json.load(open(O+'/sim.json'))['carte'];nx,nz=int(W/12.5)+1,int(H/12.5)+1;h=np.fromfile(S+'/relief.bin','<i2').reshape(nz,nx)*.04;ro=np.fromfile(S+'/routes.bin','<f4').reshape(-1,8);pt=np.fromfile(S+'/points.bin','<f4').reshape(-1,3).astype(float)
def alt(x,z):
    u=np.clip(x/12.5,0,nx-1.001);v=np.clip(z/12.5,0,nz-1.001);i=u.astype(int);j=v.astype(int);u=u-i;v=v-j;return (h[j,i]*(1-u)+h[j,i+1]*u)*(1-v)+(h[j+1,i]*(1-u)+h[j+1,i+1]*u)*v
Q=[[r.copy(),pt[int(r[0]):int(r[0]+r[1])]] for r in ro];n0=len(Q)
def coupes():
    A=[];R=[]
    for i,(r,q) in enumerate(Q):
        if len(q)>1 and r[5]<1.5 and r[4]<5:A.append(np.c_[q[:-1],q[1:]]);R.append(np.full(len(q)-1,i))
    A=np.vstack(A);R=np.concatenate(R);g=defaultdict(list);C=40.
    for k,a in enumerate(A):
        p,q=a[:2],a[3:5];n=int(max(abs(q-p))/20)+1
        for c in {(int(x//C),int(z//C)) for x,z in(p+(q-p)*t for t in np.linspace(0,1,n+1))}:g[c].append(k)
    ya=np.where(A[:,2]<-900,alt(A[:,0],A[:,1]),A[:,2]);yb=np.where(A[:,5]<-900,alt(A[:,3],A[:,4]),A[:,5]);L={}
    for K in g.values():
        K=np.array(K)
        for i in range(len(K)-1):
            a=A[K[i]];B=K[i+1:];B=B[R[B]!=R[K[i]]]
            if not len(B):continue
            b=A[B];d=a[3:5]-a[:2];e=b[:,3:5]-b[:,:2];den=d[0]*e[:,1]-d[1]*e[:,0];den=np.where(np.abs(den)<1e-6,1e-6,den);w=b[:,:2]-a[:2];t=(w[:,0]*e[:,1]-w[:,1]*e[:,0])/den;u=(w[:,0]*d[1]-w[:,1]*d[0])/den
            for j in np.where((t>0)&(t<1)&(u>0)&(u<1))[0]:
                if abs(ya[K[i]]+(yb[K[i]]-ya[K[i]])*t[j]-ya[B[j]]-(yb[B[j]]-ya[B[j]])*u[j])>2.5:continue
                x=a[:2]+d*t[j];r1,r2=sorted((int(R[K[i]]),int(R[B[j]])))
                if min(np.hypot(*(x-q[e_,:2])) for z in(r1,r2) for q in(Q[z][1],) for e_ in(0,-1))<14:continue
                L.setdefault((r1,r2),x)
    return L
def couper(k,x,z):
    r,q=Q[k];s=q[:-1,:2];d=q[1:,:2]-s;t=np.clip(((x-s)*d).sum(1)/np.maximum((d**2).sum(1),1e-9),0,1);i=int(np.argmin(np.hypot(*(s+d*t[:,None]-x).T)));v=-999. if q[i,2]<-900 and q[i+1,2]<-900 else z;n=np.array([[x[0],x[1],v]]);a=[p for p in q[:i+1] if np.hypot(*(p[:2]-x))>1.];b=[p for p in q[i+1:] if np.hypot(*(p[:2]-x))>1.]
    if not a or not b:return
    Q[k]=[r,np.vstack([a,n])];Q.append([r.copy(),np.vstack([n,b])])
fait=0
for tour in range(6):
    L=coupes();pris=set()
    if not L:break
    for (a,b),x in L.items():
        if a in pris or b in pris:continue
        x=np.round(x*2)/2.;pris|={a,b};z=float(alt(np.array([x[0]]),np.array([x[1]]))[0])+.05;couper(a,x,z);couper(b,x,z);fait+=1
o=0;P=[]
for i,(r,q) in enumerate(Q):r[0]=o;r[1]=len(q);r[7]=i;o+=len(q);P.append(q)
np.array([r for r,_ in Q],'<f4').tofile(S+'/routes.bin');np.vstack(P).astype('<f4').tofile(S+'/points.bin');print('carrefours ajoutes',fait,'rues',n0,'puis',len(Q),'restent',len(coupes()))
