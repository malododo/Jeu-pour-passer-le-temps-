# geo.py : le peu de geometrie dont on a besoin (lignes, croisements, polygones)
import numpy as np
class Ligne:
    def __init__(s,P):s.P=np.array(P,'f8');s.d=np.diff(s.P,axis=0);s.l=np.hypot(*s.d.T);s.c=np.r_[0,np.cumsum(s.l)];s.length=s.c[-1]
    def _pr(s,p):
        q=np.array(p)-s.P[:-1];t=np.clip((q*s.d).sum(1)/np.maximum(s.l**2,1e-12),0,1);e=np.hypot(*(q-s.d*t[:,None]).T);i=int(e.argmin());return e[i],s.c[i]+t[i]*s.l[i]
    def distance(s,p):return s._pr(p)[0]
    def project(s,p):return s._pr(p)[1]
    def interpolate(s,u):
        i=int(np.clip(np.searchsorted(s.c,u)-1,0,len(s.l)-1));return tuple(s.P[i]+s.d[i]*(u-s.c[i])/max(s.l[i],1e-9))
    def sens(s,u):i=int(np.clip(np.searchsorted(s.c,u)-1,0,len(s.l)-1));return s.d[i]/max(s.l[i],1e-9)
    def croise(s,o):
        a=s.P[:-1,None];r=s.d[:,None];b=o.P[None,:-1];q=o.d[None];w=b-a;k=r[...,0]*q[...,1]-r[...,1]*q[...,0];k=np.where(np.abs(k)<1e-9,np.nan,k)
        with np.errstate(invalid='ignore'):t=(w[...,0]*q[...,1]-w[...,1]*q[...,0])/k;u=(w[...,0]*r[...,1]-w[...,1]*r[...,0])/k;i,j=np.where((t>=-1e-6)&(t<=1+1e-6)&(u>=-1e-6)&(u<=1+1e-6))
        L=[]
        for x,y in zip(i,j):
            p=s.P[x]+s.d[x]*t[x,y]
            if not any(np.hypot(*(p-m))<.5 for m in L):L.append(p)
        return [tuple(p) for p in L]
def dedans(P,x,z):
    P=np.array(P,'f8');x=np.asarray(x,'f8');z=np.asarray(z,'f8');r=np.zeros(x.shape,bool);j=len(P)-1
    for i in range(len(P)):
        a,b=P[i],P[j]
        with np.errstate(divide='ignore',invalid='ignore'):r^=((a[1]>z)!=(b[1]>z))&(x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])
        j=i
    return r
