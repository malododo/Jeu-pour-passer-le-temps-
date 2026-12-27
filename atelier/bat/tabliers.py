# tabliers.py src : une route posee sur un pont ou un talus ne passe jamais sous l'herbe. La chaussee remonte au-dessus du sol, en pente douce, sur toute la France.
import numpy as np,sys
S=sys.argv[1];ro=np.fromfile(S+'/routes.bin','<f4').reshape(-1,8);pt=np.fromfile(S+'/points.bin','<f4').reshape(-1,3);H=np.fromfile(S+'/relief.bin','<i2').reshape(1761,2561)*.02
def sol(x,z):
    u,v=x/12.5,z/12.5;i=np.clip(u.astype(int),0,2559);j=np.clip(v.astype(int),0,1759);u=u-i;v=v-j
    return (H[j,i]*(1-u)+H[j,i+1]*u)*(1-v)+(H[j+1,i]*(1-u)+H[j+1,i+1]*u)*v
def bilan(t):
    n=0;R=0
    for r in ro:
        if r[5]==2:continue
        s=pt[int(r[0]):int(r[0]+r[1])];d=s[:,2]>-900
        if d.any():
            e=(d&(sol(s[:,0].astype('f8'),s[:,1].astype('f8'))>s[:,2]-.02)).sum();n+=e;R+=e>0
    print(t,': points de pont sous le sol',n,'sur',R,'routes')
bilan('avant')
for r in ro:
    if r[5]==2:continue
    a,b=int(r[0]),int(r[0]+r[1]);s=pt[a:b].astype('f8');d=s[:,2]>-900
    if not d.any():continue
    # le sol sous toute la largeur de la chaussee
    t=np.gradient(s[:,:2],axis=0) if len(s)>1 else np.array([[1.,0]]);t/=np.hypot(*t.T)[:,None]+1e-9;w=max(r[2],r[3]);g=np.max([sol(s[:,0]-t[:,1]*w*k,s[:,1]+t[:,0]*w*k) for k in(-1,-.5,0,.5,1)],0)
    y=s[:,2].copy();m=d&(y<g+.12)
    if not m.any():continue
    y[m]=g[m]+.12;L=np.r_[0,np.cumsum(np.hypot(*np.diff(s[:,:2],axis=0).T))]
    for k in range(1,len(y)):        # la bosse s'etale : jamais plus de 12 % de pente ajoutee
        if d[k] and d[k-1]:y[k]=max(y[k],y[k-1]-max(.12*(L[k]-L[k-1]),s[k-1,2]-s[k,2]))
    for k in range(len(y)-2,-1,-1):
        if d[k] and d[k+1]:y[k]=max(y[k],y[k+1]-max(.12*(L[k+1]-L[k]),s[k+1,2]-s[k,2]))
    pt[a:b,2]=y
bilan('apres');pt.astype('<f4').tofile(S+'/points.bin')
