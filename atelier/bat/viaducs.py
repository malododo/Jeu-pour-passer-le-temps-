# viaducs.py source sortie : avant les pentes. Une petite route de montagne ne vole pas pendant un kilometre au-dessus des champs :
# elle se repose sur le sol, que pentes.py adoucit ensuite. Restent les vrais ponts : sur l'eau, sur une autre rue, ou par-dessus un vallon profond et court.
import numpy as np,json,sys
from scipy.spatial import cKDTree as KD
S,O=sys.argv[1:3];W0,H0=json.load(open(O+'/sim.json'))['carte'];NX,NZ=int(W0/12.5)+1,int(H0/12.5)+1
ro=np.fromfile(S+'/routes.bin','<f4').reshape(-1,8);pt=np.fromfile(S+'/points.bin','<f4').reshape(-1,3);h=np.fromfile(S+'/relief.bin','<i2').reshape(NZ,NX)*.02
def alt(P):
    P=np.asarray(P,'f8');u=np.clip(P[:,0]/12.5,0,NX-1.001);v=np.clip(P[:,1]/12.5,0,NZ-1.001);i=u.astype(int);j=v.astype(int);u=u-i;v=v-j;return (h[j,i]*(1-u)+h[j,i+1]*u)*(1-v)+(h[j+1,i]*(1-u)+h[j+1,i+1]*u)*v
de=np.zeros(len(pt),int)-1
for k,r in enumerate(ro):de[int(r[0]):int(r[0]+r[1])]=k
sol=np.where((pt[:,2]<-900)&(de>=0))[0];K=KD(pt[sol,:2]);n=0;L0=0.;L1=0.;gard=0
for k,r in enumerate(ro):
    a,m=int(r[0]),int(r[1])
    if m<4 or r[5]>1.5:continue
    q=pt[a:a+m].astype('f8');d=q[:,2]>-900
    if not d.any():continue
    y=alt(q);H=q[:,2]-y;l=np.r_[0,np.cumsum(np.hypot(*np.diff(q[:,:2],axis=0).T))];g=np.zeros(m,bool);P=np.stack([alt(q+[dx,dz,0]) for dx,dz in((0,0),(9,0),(-9,0),(0,9),(0,-9))]).min(0)
    eau=d&(P<.9)
    if eau.any():T=l[eau];g|=np.abs(l[:,None]-T[None]).min(1)<45          # le pont sur l'eau et ses deux rampes
    c=[i for i in np.where(d)[0] if H[i]>3. and any(de[sol[j]]!=k and np.abs(l[i]-np.array([l[0],l[-1]])).min()>20 for j in K.query_ball_point(q[i,:2],7))]
    if c:T=l[c];g|=np.abs(l[:,None]-T[None]).min(1)<55          # il enjambe une autre rue
    e=np.flatnonzero(np.diff(np.r_[0,(d&(H>7)).astype(int),0])).reshape(-1,2)
    for u,v in e:          # un vrai vallon
        lg=l[v-1]-l[u];dr=np.hypot(*(q[v-1,:2]-q[u,:2]))
        if 25<lg<330 and lg<1.12*max(dr,1):g|=np.abs(l-(l[u]+l[v-1])/2)<lg/2+25
    ote=d&~g
    if not ote.any():continue
    s=np.r_[np.diff(l),0];L0+=s[d].sum();L1+=s[ote].sum();pt[a:a+m,2][ote]=-999.;n+=1
pt.astype('<f4').tofile(S+'/points.bin');print('viaducs inutiles reposes au sol : routes',n,', km',round(L1/1000,1),'sur',round(L0/1000,1))
