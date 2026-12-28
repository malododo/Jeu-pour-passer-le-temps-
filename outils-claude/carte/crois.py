# crois.py dossier : rues qui se coupent sans carrefour commun, a la meme hauteur ; et rues posees l'une sur l'autre
import numpy as np,sys,json
from collections import defaultdict
O=sys.argv[1];S=O+'/src';W,H=json.load(open(O+'/sim.json'))['carte'];nx,nz=int(W/12.5)+1,int(H/12.5)+1;h=np.fromfile(S+'/relief.bin','<i2').reshape(nz,nx)*.04;ro=np.fromfile(S+'/routes.bin','<f4').reshape(-1,8);pt=np.fromfile(S+'/points.bin','<f4').reshape(-1,3).astype(float);V=json.load(open(O+'/sim.json'))['villes'];VX=np.array([[v[1],v[2],v[4]] for v in V])
def alt(x,z):
    u=np.clip(x/12.5,0,nx-1.001);v=np.clip(z/12.5,0,nz-1.001);i=u.astype(int);j=v.astype(int);u=u-i;v=v-j;return (h[j,i]*(1-u)+h[j,i+1]*u)*(1-v)+(h[j+1,i]*(1-u)+h[j+1,i+1]*u)*v
y=np.where(pt[:,2]<-900,alt(pt[:,0],pt[:,1]),pt[:,2]);A=[];R=[]
for i,r in enumerate(ro):
    a,m=int(r[0]),int(r[1])
    if m>1 and r[5]<1.5 and r[4]<5:A.append(np.arange(a,a+m-1));R.append(np.full(m-1,i))
A=np.concatenate(A);R=np.concatenate(R);P=pt[:,:2];g=defaultdict(list);C=40.
for k,(a) in enumerate(A):
    p,q=P[a],P[a+1];n=int(max(abs(q-p))/20)+1
    for c in {(int(x//C),int(z//C)) for x,z in(p+(q-p)*t for t in np.linspace(0,1,n+1))}:g[c].append(k)
vu=set();L=[]
for c,K in g.items():
    K=np.array(K)
    if len(K)<2:continue
    for ii in range(len(K)):
        a=A[K[ii]];b=A[K[ii+1:]];m=R[K[ii+1:]]!=R[K[ii]];b=b[m];kb=K[ii+1:][m]
        if not len(b):continue
        p,d=P[a],P[a+1]-P[a];q,e=P[b],P[b+1]-P[b];den=d[0]*e[:,1]-d[1]*e[:,0];den=np.where(np.abs(den)<1e-6,1e-6,den);w=q-p;t=(w[:,0]*e[:,1]-w[:,1]*e[:,0])/den;u=(w[:,0]*d[1]-w[:,1]*d[0])/den
        for j in np.where((t>.001)&(t<.999)&(u>.001)&(u<.999))[0]:
            x=p+d*t[j];ya=y[a]+(y[a+1]-y[a])*t[j];yb=y[b[j]]+(y[b[j]+1]-y[b[j]])*u[j];cle=(min(R[K[ii]],R[kb[j]]),max(R[K[ii]],R[kb[j]]),int(x[0]//6),int(x[1]//6))
            if cle in vu:continue
            vu.add(cle);bouts=[P[int(ro[z][0])] for z in cle[:2]]+[P[int(ro[z][0]+ro[z][1])-1] for z in cle[:2]];L.append((abs(ya-yb),min(np.hypot(*(x-b_)) for b_ in bouts),*x,*cle[:2]))
L=np.array(L);print('croisements sans carrefour',len(L),'; memes hauteurs (moins de 3 m)',int((L[:,0]<3).sum()),'; entre 3 et 4.5 m',int(((L[:,0]>=3)&(L[:,0]<4.5)).sum()));m=L[(L[:,0]<4.5)];pr=m[:,1]<14;print('dont tout pres d un carrefour',int(pr.sum()));m=m[~pr];o=np.argsort(-m[:,1])
for q in m[o][:30]:i=int(np.argmin(np.hypot(VX[:,0]-q[2],VX[:,1]-q[3])/VX[:,2]));print(V[i][0],q[2:4].astype(int),'ecart %.1f m'%q[0],'a %.0f m du bout'%q[1],q[4:].astype(int))
np.save('/tmp/loc/crois.npy',m)
