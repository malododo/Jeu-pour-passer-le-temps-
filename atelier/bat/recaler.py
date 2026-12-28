# recaler.py source sortie : apres l'agrandissement (etirer.py, sommets.py). Les maisons que la carte a poussees sur une rue ou dans l'eau s'en vont.
import numpy as np,json,sys
from scipy.spatial import cKDTree as KD
S,O=sys.argv[1:3];W,H=json.load(open(O+'/sim.json'))['carte'];nx,nz=int(W/12.5)+1,int(H/12.5)+1;h=np.fromfile(S+'/relief.bin','<i2').reshape(nz,nx)*.04;ro=np.fromfile(S+'/routes.bin','<f4').reshape(-1,8);pt=np.fromfile(S+'/points.bin','<f4').reshape(-1,3).astype(float);p=np.fromfile(O+'/pres.bin','<f4').reshape(-1,20)
def alt(x,z):
    u=np.clip(x/12.5,0,nx-1.001);v=np.clip(z/12.5,0,nz-1.001);i=u.astype(int);j=v.astype(int);u=u-i;v=v-j;return (h[j,i]*(1-u)+h[j,i+1]*u)*(1-v)+(h[j+1,i]*(1-u)+h[j+1,i+1]*u)*v
X=[];L=[]
for r in ro:
    q=pt[int(r[0]):int(r[0]+r[1])]
    if len(q)<2 or r[5]>.5:continue
    d=np.hypot(*np.diff(q[:,:2],axis=0).T);u=np.r_[0,np.cumsum(d)];t=np.arange(0,u[-1]+.01,1.5);ok=np.interp(t,u,(q[:,2]<-900).astype(float))>.99;X.append(np.c_[np.interp(t,u,q[:,0]),np.interp(t,u,q[:,1])][ok]);L.append(np.full(ok.sum(),r[2]))
X=np.vstack(X);L=np.concatenate(L);A=KD(X);LM=L.max();i_=np.where((p[:,6]>1.5)&(p[:,17]>-.5))[0];D,_=A.query(p[i_,1:3]);ote=list(i_[alt(p[i_,1].astype(float),p[i_,2].astype(float))<.5]);eau=len(ote)
for k in i_[D<np.hypot(p[i_,6],p[i_,7])/2+LM]:
    x,z,a,w,l=p[k,1],p[k,2],p[k,3],p[k,6],p[k,7];n=A.query_ball_point((x,z),np.hypot(w,l)/2+LM)
    if not n:continue
    dx,dz=X[n,0]-x,X[n,1]-z;c,s=np.cos(a),np.sin(a);e=np.hypot(np.maximum(np.abs(dx*c-dz*s)-w/2,0),np.maximum(np.abs(dx*s+dz*c)-l/2,0))
    if (L[n]-e).max()>.3:ote.append(k)
ote=np.unique(ote).astype(int);p=np.delete(p,ote,0);c=(p[:,1:3]//64).astype(int);a,b,k=np.unique(c,axis=0,return_index=True,return_counts=True);assert (np.diff(b)!=0).all() and k.sum()==len(p)
o=np.lexsort((c[:,1],c[:,0]));p=p[o];c=c[o];a,b,k=np.unique(c,axis=0,return_index=True,return_counts=True);p.tofile(O+'/pres.bin');np.c_[a,b,k].astype('<i4').tofile(O+'/pres.idx');p[(p[:,6]>1.5)&(p[:,17]>-.5)].tofile(S+'/maisons.bin')
print('apres agrandissement : maisons retirees',len(ote),'dont dans l eau',eau)
a=np.fromfile(S+'/arbres.bin','<f4').reshape(-1,5);D,K=A.query(a[:,:2].astype(float),k=4);g=((L[K]+.7-D).max(1)<0)&(alt(a[:,0].astype(float),a[:,1].astype(float))>.5);a[g].tofile(S+'/arbres.bin');print('arbres sur une rue ou dans l eau, retires',int((~g).sum()))
