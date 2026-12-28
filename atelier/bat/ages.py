# ages.py source sortie : apres les faubourgs. Les villes nouvelles restent un village jusqu'a leur date, et les maisons des faubourgs ont des habitants.
import numpy as np,json,sys,struct
from scipy.spatial import cKDTree as KD
S,O=sys.argv[1:3];s=json.load(open(O+'/sim.json'));V=s['villes'];p=np.fromfile(O+'/pres.bin','<f4').reshape(-1,20);y=(p[:,19]//2).astype(int);b1=p[:,19].astype(int)&1;mais=p[:,6]>1.5
VX=np.array([[v[1],v[2],max(v[4],60)] for v in V],float);T=KD(VX[:,:2]);rng=np.random.default_rng(1970)
d,k=T.query(p[:,1:3],k=6);q=d/VX[k,2];j=q.argmin(1);vi=k[np.arange(len(p)),j];rr=q[np.arange(len(p)),j]          # la ville de chaque maison, et sa distance au centre en rayons
NEUVES={'Cergy':70,'Évry':68,'Marne-la-Vallée':72,'Créteil':56,'Sarcelles':55,'Vitrolles':68}
VIL={}
for i,v in enumerate(V):
    if v[0] not in NEUVES:continue
    t=NEUVES[v[0]];m=(vi==i)&(rr<2.4);petite=(p[:,8]<=(11. if v[0]!='Cergy' else 10.));village=m&petite&(rr<=.40);loin=m&~village;y[village]=0;tard=t+np.clip((rr-.3)*13,0,24)+rng.normal(0,2.5,len(p));a=int(m.sum())
    y[loin]=np.maximum(y[loin],np.clip(tard[loin],t,99).astype(int));VIL[i]=np.where(village)[0]      # aucun immeuble au village
    print(v[0],'maisons',a,', village en 1900',int((m&(y<1)).sum()),', en 1965',int((m&(y<=65)).sum()),', en 2000',int((m&(y<=100)).sum()))
p[:,19]=y*2+b1;p.astype('<f4').tofile(O+'/pres.bin')
# --- les habitants
b=open(O+'/batiments.bin','rb').read();gx,gz,n=struct.unpack('<3i',b[:12]);f=np.frombuffer(b,'<f4',-1,12+(gx*gz+1)*4).reshape(-1,6).copy()
dm=KD(f[:,:2]).query(p[:,1:3])[0];neuf=mais&(dm>7)&(rr<2.6)&(p[:,17]>-.5);N=[]
for i,v in enumerate(V):
    m=np.where(neuf&(vi==i))[0]
    if not len(m):continue
    f_=f[f[:,4]==i];c=float(np.median(f_[:,2])) if len(f_) else 1.5;m=m[np.argsort(y[m]+rr[m],kind='stable')]
    # un pavillon loge moins de monde qu'un immeuble du centre
    N.append(np.c_[p[m,1],p[m,2],np.clip(c*np.clip(p[m,6]*p[m,7]*np.maximum(3,p[m,8])/900.,.45,1.),.3,40.),np.zeros(len(m)),np.full(len(m),i),v[7]+np.arange(len(m))]);v[7]+=len(m)
if N:
    N=np.vstack(N);a=f[:,2].sum();f=np.vstack([f,N.astype('f4')]);c=((f[:,1]//100)*gx+f[:,0]//100).astype(int);o=np.argsort(c,kind='stable')
    open(O+'/batiments.bin','wb').write(struct.pack('<3i',gx,gz,len(f))+np.r_[0,np.cumsum(np.bincount(c,minlength=gx*gz))].astype('<i4').tobytes()+f[o].astype('<f4').tobytes());print('maisons habitees',n,'puis',len(f),'; habitants possibles',round(a),'puis',round(f[:,2].sum()))
# au depart une ville nouvelle ne compte que son village ; aucune ville ne commence pleine
for i,v in enumerate(V):
    c=float(f[f[:,4]==i,2].sum());v[5]=min(v[5],c*.8)
    if i in VIL:v[5]=max(20.,min(v[5],c*max(20,len(VIL[i]))/max(1,int((f[:,4]==i).sum()))))
json.dump(s,open(O+'/sim.json','w'),ensure_ascii=False,separators=(',',':'))
for w in('Paris','Lyon','Nice','Reims','Cergy','Provins'):
    i=[v[0] for v in V].index(w) if w in [v[0] for v in V] else -1
    if i>=0:print('  ',w,'habitants au depart',V[i][5],'au plus',round(float(f[f[:,4]==i,2].sum())))
