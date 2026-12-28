# cuisson.py : un maillage au format du jeu (points soudes, normales pliees, compresse)
import numpy as np,zlib
def oct(n):
    n=n.astype('f8');n/=np.maximum(1e-6,np.abs(n).sum(1))[:,None];a=n[:,0].copy();b=n[:,1].copy();m=n[:,2]<0;a[m]=(1-np.abs(n[m,1]))*np.where(n[m,0]>=0,1,-1);b[m]=(1-np.abs(n[m,0]))*np.where(n[m,1]>=0,1,-1);return np.stack([np.round((a*.5+.5)*65535),np.round((b*.5+.5)*65535)],1).astype('<u2')
def souder(P,N,C,I):
    """points identiques reunis, positions au 1/256 m"""
    q=np.c_[np.round(P*256),np.round(N*60),np.round(C*255)].astype('i4');u,i,r=np.unique(q,axis=0,return_index=True,return_inverse=True);r=r.reshape(-1);o=np.argsort(i);inv=np.empty(len(o),int);inv[o]=np.arange(len(o));i=i[o];I=inv[r[I]];I=I[(I[:,0]!=I[:,1])&(I[:,1]!=I[:,2])&(I[:,0]!=I[:,2])];return np.round(P[i]*256)/256,N[i],C[i],I
def range_(P,N,C,I,serre=False):
    P,N,C,I=souder(P,N,C,I);assert len(P)<65536,len(P)
    # le jeu veut le sens horaire
    g=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);d=(g*N[I].sum(1)).sum(1)>0;I[d]=I[d][:,[0,2,1]]
    # serre : les triangles sont notes en ecarts, bien plus legers a telecharger ; un octet de plus le signale (taille impaire)
    J=np.diff(I.astype('i8').ravel(),prepend=0).astype('<u2').tobytes()+b'\1' if serre else I.astype('<u2').tobytes()
    # serre : les sommets aussi sont notes en ecarts, au 1/256 de metre : moitie moins lourd (dernier octet a 1)
    P=np.round(P*256)/256 if serre else P;PP=np.diff(P,axis=0,prepend=np.zeros((1,3))) if serre else P
    r=PP.astype('<f4').tobytes()+oct(N).tobytes()+np.round(np.clip(C,0,1)*255).astype('u1').tobytes()+J;return zlib.compress(r,9),[len(r),len(P),int(I.size),*[float(v) for v in P.min(0)],*[float(v) for v in P.max(0)]]
def range_s(P,N,C,I):return range_(P,N,C,I,True)
def leger(g):
    """vu de loin : on enleve les petites pieces (ferronneries, moulures, lattes)"""
    P,N,C,I=g;pa=np.arange(len(P))
    while True:
        m=pa[I].min(1);q=pa.copy();np.minimum.at(q,I.ravel(),np.repeat(m,3));q=q[q]
        if (q==pa).all():break
        pa=q
    lo=np.full((len(P),3),1e9);hi=np.full((len(P),3),-1e9);np.minimum.at(lo,pa,P);np.maximum.at(hi,pa,P);d=np.sort(np.clip(hi-lo,0,None),1);ok=((d[:,2]>.95)&(d[:,1]>.16))[pa];I=I[ok[I[:,0]]];u,inv=np.unique(I,return_inverse=True);return P[u],N[u],C[u],inv.reshape(-1,3)
