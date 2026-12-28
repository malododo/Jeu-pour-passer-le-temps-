# autoroutes_plan.py source sortie plan.json : le trace en plan des autoroutes, calcule une fois et range dans donnees/.
# Chaque autoroute est d'un seul tenant d'une ville a l'autre ; elle passe au large des maisons et finit pres d'une grande route.
import numpy as np,json,sys,math
from scipy.spatial import cKDTree as KD
from scipy.ndimage import gaussian_filter,gaussian_filter1d,distance_transform_edt as edt
from skimage.graph import MCP_Geometric
S,O,F=sys.argv[1:4];s=json.load(open(O+'/sim.json'));W,H=s['carte'];nx,nz=int(W/12.5)+1,int(H/12.5)+1
h=np.fromfile(S+'/relief.bin','<i2').reshape(nz,nx)*.02;ro=np.fromfile(S+'/routes.bin','<f4').reshape(-1,8);pt=np.fromfile(S+'/points.bin','<f4').reshape(-1,3).astype(float);p=np.fromfile(O+'/pres.bin','<f4').reshape(-1,20);p=p[p[:,6]>1.5];mn=np.fromfile(O+'/monuments.bin','<f4').reshape(-1,17)
V={v[0]:v for v in s['villes']};C=32.;gx,gz=int(W/C),int(H/C)
CHAINES=[("A8",["Aix-en-Provence","Fréjus","Cannes","Nice","Menton"],[1973,1961,1965,1980]),("A7",["Lyon","Montélimar","Avignon","Marseille"],[1968,1969,1970]),("A1",["Paris","Compiègne"],[1965]),("A13",["Paris","Rouen","Caen"],[1970,1977]),("A6",["Paris","Beaune"],[1969]),("A9",["Avignon","Nîmes","Montpellier"],[1969,1968]),("A11",["Paris","Chartres"],[1972]),("A10",["Paris","Orléans"],[1974]),("A43",["Lyon","Chambéry"],[1974]),("A48",["Lyon","Grenoble"],[1975]),("A4",["Paris","Reims","Bar-le-Duc"],[1976,1976]),("A36",["Beaune","Besançon"],[1980]),("A71",["Orléans","Clermont-Ferrand"],[1989]),("A31",["Dijon","Nancy"],[1989]),("A5",["Paris","Troyes"],[1993])]
def seme(X):
    m=np.zeros((gz,gx),bool);i=np.clip((X[:,0]/C).astype(int),0,gx-1);j=np.clip((X[:,1]/C).astype(int),0,gz-1);m[j,i]=True;return m
def routes(rg):
    o=[]
    for r in ro:
        if r[5]>1.5 or r[4] not in rg or r[1]<2:continue
        q=pt[int(r[0]):int(r[0]+r[1]),:2];l=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];t=np.arange(0,l[-1]+1,10.);o.append(np.c_[np.interp(t,l,q[:,0]),np.interp(t,l,q[:,1])])
    return np.vstack(o)
R1=routes((1,2));R3=routes((3,));KG=KD(R1);KR=KD(np.vstack([R1,R3]));KM=KD(p[:,1:3])
hs=gaussian_filter(h,4);gz_,gx_=np.gradient(hs,12.5);g=np.hypot(gx_,gz_)
jj=np.clip(((np.arange(gz)+.5)*C/12.5).astype(int),0,nz-1);ii=np.clip(((np.arange(gx)+.5)*C/12.5).astype(int),0,nx-1);G=g[jj][:,ii];HH=h[jj][:,ii]
dm=edt(~seme(p[:,1:3]))*C;dr=edt(~seme(np.vstack([R1,R3])))*C
c=1+np.minimum((G/.045)**2,30)+np.where(HH<.8,14,0)+np.where(dm<30,60,np.where(dm<65,16,np.where(dm<100,4,0)))+np.where(dr<20,5,0)
LI=[(q[13],q[15],120) for q in mn]+[(d['x'],d['z'],160) for d in s['industries']]+[(d['x'],d['z'],520) for d in s['aeros']]
X,Z=np.meshgrid((np.arange(gx)+.5)*C,(np.arange(gz)+.5)*C)
for x,z,r in LI:
    a,b=int((x-r)/C),int((z-r)/C);k=int(2*r/C)+2;sl=(slice(max(0,b),b+k),slice(max(0,a),a+k));c[sl]+=np.where(np.hypot(X[sl]-x,Z[sl]-z)<r,60,0)
for v in s['villes']:
    r=max(v[4],60)*.95;a,b=int((v[1]-r)/C),int((v[2]-r)/C);k=int(2*r/C)+2;sl=(slice(max(0,b),b+k),slice(max(0,a),a+k));c[sl]+=np.where(np.hypot(X[sl]-v[1],Z[sl]-v[2])<r,14,0)
e=int(260/C);c[:e]=c[-e:]=2000;c[:,:e]=c[:,-e:]=2000
def alt(P):return h[np.clip((P[:,1]/12.5).round().astype(int),0,nz-1),np.clip((P[:,0]/12.5).round().astype(int),0,nx-1)]
pris=[]          # les noeuds deja poses
def noeud(nom,av,ap):
    v=V[nom];o=np.array([v[1],v[2]]);rs=max(v[4],60);B=[]
    for r in np.arange(1.0,2.6,.12):
        for a in np.arange(0,2*math.pi,math.pi/30):
            q=o+np.array([math.cos(a),math.sin(a)])*(rs*r+140)
            if min(q[0],q[1],W-q[0],H-q[1])<500:continue
            t=q+np.array([[math.cos(x),math.sin(x)] for x in np.arange(0,6.28,.52)])*70;y=alt(np.vstack([t,q]))
            if y.min()<1.4:continue
            dg=KG.query(q)[0];dx=KR.query(q)[0];d_=KM.query(q)[0]
            if dx<45 or d_<75 or dg>900:continue
            dev=sum(np.hypot(*(q-w)) for w in(av,ap) if w is not None)
            B.append((dev+abs(dg-190)*1.2+(y.max()-y.min())*45+(alt(q+(t-q)*2.6).max()-alt(q+(t-q)*2.6).min())*55+(300 if d_<120 else 0)+r*rs*.5+sum(1500 for w in pris if np.hypot(*(w-q))<650),tuple(q)))
    q=np.array(min(B)[1]);pris.append(q);return q
def rayon(P,k=5):
    a,b,d=P[:-2*k],P[k:-k],P[2*k:];A=np.abs((b[:,0]-a[:,0])*(d[:,1]-a[:,1])-(b[:,1]-a[:,1])*(d[:,0]-a[:,0]))/2;return np.hypot(*(b-a).T)*np.hypot(*(d-b).T)*np.hypot(*(d-a).T)/np.maximum(4*A,1e-6)
def pas(P,d=12.):
    l=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];t=np.linspace(0,l[-1],int(l[-1]/d)+1);return np.c_[np.interp(t,l,P[:,0]),np.interp(t,l,P[:,1])]
J=[]
for nom,VI,AN in CHAINES:
    P=[np.array([V[v][1],V[v][2]]) for v in VI];N=[noeud(VI[0],None,P[1])];fin=noeud(VI[-1],P[-2],None);L=[]
    def carte(q):m=MCP_Geometric(c);k,_=m.find_costs([(int(q[1]/C),int(q[0]/C))]);return m,k
    # entre deux villes, le passage au large de la ville se prend la ou le trajet complet coute le moins : jamais d'epingle
    for i in range(1,len(VI)-1):
        v=V[VI[i]];rs=max(v[4],60);_,k0=carte(N[-1]);w=V[VI[i+1]] if i+1<len(VI)-1 else None
        if w is None:_,k1=carte(fin)
        else:
            u=P[i]-P[i+1];u/=np.hypot(*u);q=P[i+1]+u*(max(w[4],60)*1.25+250)+np.array([-u[1],u[0]])*0;_,k1=carte(q)
        D=np.hypot(X-v[1],Z-v[2]);ok=(D>rs*1.05+120)&(D<rs*1.6+900)&(dm>75)&(dr>40)&(dr<650)&(HH>1.4)
        k=np.where(ok,k0+k1+np.abs(D-rs*1.1-250)*.02,1e18);j,i_=np.unravel_index(int(np.argmin(k)),k.shape);N.append(np.array([(i_+.5)*C,(j+.5)*C]));pris.append(N[-1])
    N.append(fin)
    for a,b in zip(N[:-1],N[1:]):
        m,_=carte(a);t=np.array(m.traceback((int(b[1]/C),int(b[0]/C))),float);t=np.c_[t[:,1]+.5,t[:,0]+.5]*C;t[0]=a;t[-1]=b;L.append(t if not L else t[1:])
    P=pas(np.vstack(L));si=9.
    while 1:
        Q=P.copy();n=len(P);E=np.vstack([2*P[0]-P[1:200][::-1],P,2*P[-1]-P[-200:-1][::-1]]);Q=gaussian_filter1d(E,si,axis=0,mode='nearest')[199:199+n];Q=pas(Q);r=rayon(Q).min()
        if r>=230 or si>40:break
        si*=1.18
    # un virage encore serre se detend sur place, sans deplacer le reste
    for it in range(1500):
        r=rayon(Q);b=np.zeros(len(Q));b[5:-5][r<250]=1
        if not b.any():break
        b=np.minimum(gaussian_filter1d(b,12)*4,1)[:,None];b[:3]=b[-3:]=0;Q=pas(Q*(1-b)+gaussian_filter1d(Q,6,axis=0,mode='nearest')*b)
    r=rayon(Q).min()
    K=KD(Q);co=[0]+[int(K.query(q)[1]) for q in N[1:-1]]+[len(Q)-1]
    # on ne longe pas une autoroute deja tracee
    k=seme(Q);d_=edt(~k)*C;c+=np.where(d_<70,40,np.where(d_<170,16,0))
    dh=KM.query(Q)[0];dd=KR.query(Q)[0]
    for i in range(len(VI)-1):
        q=Q[co[i]:co[i+1]+1];J.append({"n":nom,"de":VI[i],"a":VI[i+1],"an":AN[i],"suite":[i>0,i+1<len(VI)-1],"p":np.round(q,1).ravel().tolist()})
    print(nom,VI,'km',round(len(Q)*.012,1),'rayon',round(r),'maisons a moins de 16 m',int(sum(len(z)>0 for z in KM.query_ball_point(Q,16))),'sur l eau',int((alt(Q)<.8).sum()),'longe une rue, points',int((dd<14).sum()),flush=True)
json.dump(J,open(F,'w'),ensure_ascii=False,separators=(',',':'))
