# eaux.py source sortie : apres les pentes. Une route ne barre jamais un fleuve : sa digue devient un pont. Les bouts de riviere qui depassent d'un confluent sont combles.
import numpy as np,json,sys
from scipy import ndimage as ni
from scipy.spatial import cKDTree as KD
S,O=sys.argv[1:3];W0,H0=json.load(open(O+'/sim.json'))['carte'];NX,NZ=int(W0/12.5)+1,int(H0/12.5)+1
ro=np.fromfile(S+'/routes.bin','<f4').reshape(-1,8);pt=np.fromfile(S+'/points.bin','<f4').reshape(-1,3);RB=np.fromfile(S+'/relief.bin','<i2').reshape(NZ,NX);h=RB*.02;p=np.fromfile(O+'/pres.bin','<f4').reshape(-1,20)
# --- les bouts qui depassent, releves sur la carte dessinee a la main (en cases de 12,5 m : bout, puis confluent)
for (a,b),(c,d),r in(((2726,1402),(2737,1422),6),((2556,926),(2527,941),4)):
    j,i=np.mgrid[min(b,d)-14:max(b,d)+15,min(a,c)-14:max(a,c)+15];t=np.clip(((i-a)*(c-a)+(j-b)*(d-b))/((c-a)**2+(d-b)**2),-.4,.86);q=np.hypot(i-a-(c-a)*t,j-b-(d-b)*t);m=(q<r)&(h[j,i]<1.4);bord=h[j,i][(q>=r)&(q<r+4)&(h[j,i]>1.2)];h[j[m],i[m]]=max(1.6,float(np.median(bord)) if len(bord) else 1.8);print('bout de riviere comble',a,b,int(m.sum()),'cases')
# --- les digues
w=h<.4;y,x=np.ogrid[-4:5,-4:5];D=(x*x+y*y)<=16;ba=ni.binary_closing(np.pad(w,8,mode='edge'),D)[8:-8,8:-8]&~w;L,n=ni.label(ba,np.ones((3,3)));bo=ni.find_objects(L);pose=np.zeros(len(pt),bool)
for r in ro:
    a,m=int(r[0]),int(r[1])
    if r[5]<1.5:pose[a:a+m]=pt[a:a+m,2]<-900
ip=np.where(pose)[0];KR=KD(pt[ip,:2]);KM=KD(p[p[:,6]>1.5][:,1:3]);dig=0;pts=np.zeros(len(pt),bool);cases=0
for k,s in enumerate(bo):
    z0,z1,x0,x1=max(0,s[0].start-22),min(NZ,s[0].stop+22),max(0,s[1].start-22),min(NX,s[1].stop+22);c=L[z0:z1,x0:x1]==k+1;A=int(c.sum())
    if A<3 or A>220:continue
    l,_=ni.label(w[z0:z1,x0:x1]);v=np.unique(l[ni.binary_dilation(c,iterations=2)]);v=[e for e in v if e and (l==e).sum()>90]
    if len(v)<2:continue
    J,I=np.where(c);P=np.c_[(I+x0)*12.5,(J+z0)*12.5];d,_=KR.query(P)
    if (d<16).mean()<.5 or KM.query(P)[0].min()<9:continue          # pas de route dessus, ou une maison : c'est un quai, une ile, un mole
    g=ni.binary_dilation(c,iterations=1)&~w[z0:z1,x0:x1];h[z0:z1,x0:x1][g]=np.minimum(h[z0:z1,x0:x1][g],-3.);cases+=int(g.sum());dig+=1
    for e in KR.query_ball_point(P,15):pts[ip[e]]=True
# la chaussee au-dessus de l'eau devient un tablier, qui redescend en pente douce sur les berges
def alt(P):
    u=np.clip(P[:,0]/12.5,0,NX-1.001);v=np.clip(P[:,1]/12.5,0,NZ-1.001);i=u.astype(int);j=v.astype(int);u=u-i;v=v-j;return (h[j,i]*(1-u)+h[j,i+1]*u)*(1-v)+(h[j+1,i]*(1-u)+h[j+1,i+1]*u)*v
nr=0
for r in ro:
    a,m=int(r[0]),int(r[1])
    if m<2 or not pts[a:a+m].any():continue
    s=pt[a:a+m].astype('f8');y=alt(s);t=pts[a:a+m];l=np.r_[0,np.cumsum(np.hypot(*np.diff(s[:,:2],axis=0).T))];T=l[t];e=np.abs(l[:,None]-T[None]).min(1);v=3.4-np.maximum(0,e-4)*.07;b=(v>np.maximum(y,0)+.12)|t;f=(s[:,2]<-900)&b
    s[f,2]=np.maximum(v[f],y[f]+.12)
    g=(s[:,2]>-900)&b;s[g,2]=np.maximum(s[g,2],v[g]);pt[a:a+m]=s;nr+=1
print('digues ouvertes',dig,'cases',cases,'routes devenues ponts',nr)
np.clip(np.round(h*50),-32768,32767).astype('<i2').tofile(S+'/relief.bin');pt.astype('<f4').tofile(S+'/points.bin')
