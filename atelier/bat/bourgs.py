# bourgs.py src tout : les petites villes qui n'avaient qu'une rue recoivent un vrai bourg. Des ruelles partent d'une rue et reviennent dans une autre,
# en laissant de quoi batir entre elles. Jamais dans l'eau, ni dans la pente, ni a travers un monument. Avant pentes.py et le remplissage des villes.
import numpy as np,json,sys,cv2
S,T=sys.argv[1:3];ro=np.fromfile(S+'/routes.bin','<f4').reshape(-1,8);pt=np.fromfile(S+'/points.bin','<f4').reshape(-1,3);h=np.fromfile(S+'/relief.bin','<i2').reshape(1761,2561)*.02;V=json.load(open(T+'/sim.json'));IN=V['industries'];AE=[d for d in V.get('aeros',[])];MQ=V.get('marques',[]);V=V['villes']
R=[[r.copy(),pt[int(r[0]):int(r[0]+r[1])].astype('f8')] for r in ro];n0=len(R);BUT=.0158
def alt(P):
    P=np.asarray(P,'f8').reshape(-1,2);u=np.clip(P[:,0]/12.5,0,2559.9);v=np.clip(P[:,1]/12.5,0,1759.9);i=u.astype(int);j=v.astype(int);u=u-i;v=v-j;return (h[j,i]*(1-u)+h[j,i+1]*u)*(1-v)+(h[j+1,i]*(1-u)+h[j+1,i+1]*u)*v
FO=[]
try:
    t=json.load(open(T+'/modeles.json'))['tab'];m=np.fromfile(T+'/monuments.bin','<f4').reshape(-1,17)
    for q in m:
        b=t[int(q[0])][5:];c=[(q[13]+q[1]*u+q[9]*w,q[15]+q[3]*u+q[11]*w) for u,w in((b[0],b[2]),(b[3],b[2]),(b[3],b[5]),(b[0],b[5]))]
        if max(b[3]-b[0],b[5]-b[2])<400:FO.append(np.array(c))
except Exception as e:print('bourgs : monuments non lus',e)
def long_(q):return float(np.hypot(*np.diff(q[:,:2],axis=0).T).sum())
def pas(P,d=4.):
    P=np.asarray(P,'f8');l=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];t=np.linspace(0,l[-1],max(2,int(l[-1]/d)+1));return np.c_[np.interp(t,l,P[:,0]),np.interp(t,l,P[:,1])]
def couper(k,c):
    """coupe la rue k au point c et rend le noeud ; un bout tout proche sert de noeud"""
    r,q=R[k]
    for e in(0,-1):
        if np.hypot(*(q[e,:2]-c))<9:return q[e,:2].copy()
    a=q[:-1,:2];d=q[1:,:2]-a;L=np.maximum((d**2).sum(1),1e-9);t=np.clip(((c-a)*d).sum(1)/L,0,1);p=a+d*t[:,None];i=int(np.argmin(np.hypot(*(p-c).T)));c=np.round(p[i]*2)/2.;z=[*c,-999.]
    g=[x for x in q[:i+1] if np.hypot(*(x[:2]-c))>.6];f=[x for x in q[i+1:] if np.hypot(*(x[:2]-c))>.6]
    if not g or not f:return (q[0] if not g else q[-1])[:2].copy()
    R[k]=[r,np.array(g+[z])];R.append([r.copy(),np.array([z]+f)]);return np.array(c)
def bourg(v,rng):
    x0,z0,Rv=v[1],v[2],v[4];c0=np.array([x0,z0]);W=int(2*Rv*1.5)+80;o=c0-W/2;A=np.pi*Rv**2;fait=0
    ob=np.zeros((W,W),'u1');px=lambda P:np.round((np.asarray(P,'f8')-o)*16).astype('i4')      # la ou aucune ruelle ne passe
    for c in FO:
        if np.abs(c.mean(0)-c0).max()<W/2+80:cv2.fillPoly(ob,[px(c)],1,8,4);cv2.polylines(ob,[px(c)],1,1,16,8,4)
    for d in IN+[None]:
        if d:
            q=(d['x'],d['z']) if isinstance(d,dict) else (d[1],d[2])
            if np.abs(np.array(q)-c0).max()<W/2+90:cv2.circle(ob,tuple(int(k) for k in px(q)),88*16,1,-1,8,4)
    X,Z=np.meshgrid(o[0]+np.arange(W)+.5,o[1]+np.arange(W)+.5);H=cv2.remap(h.astype('f4'),(X/12.5).astype('f4'),(Z/12.5).astype('f4'),1);ob[cv2.dilate((H<1.4).astype('u1'),np.ones((25,25)))>0]=1
    for essai in range(60):
        K=[]
        for k in range(len(R)):
            q=R[k][1]
            if len(q)>1 and np.abs(q[:,0]-x0).min()<W/2 and np.abs(q[:,1]-z0).min()<W/2:K.append(k)
        Lg=0;ru=np.zeros((W,W),'u1');P=[]      # P : point, tangente, rue, distance au bout
        for k in K:
            r,q=R[k];cv2.polylines(ru,[px(q[:,:2])],0,1,1,8,4);s=pas(q[:,:2]) if len(q)>1 else q[:,:2];d=np.hypot(*(s-c0).T);Lg+=(d<Rv).sum()*4
            if not(1<=r[4]<=3) or r[5]>.5 or (q[:,2]>-900).any() or len(s)<3:continue
            t=np.gradient(s,axis=0);t/=np.maximum(np.hypot(*t.T),1e-6)[:,None]
            for i in range(0,len(s),3):
                b=min(i,len(s)-1-i)*4
                if d[i]<Rv*.92 and (b>=34 or b<4):P.append((*s[i],*t[i],k,b))
        if Lg>=BUT*A or len(P)<4:break
        P=np.array(P);D=cv2.distanceTransform(1-ru,cv2.DIST_L2,5);best=None
        N=len(P);I=rng.integers(0,N,2600);J=rng.integers(0,N,2600);SG=rng.choice([-1,1],2600);SH=rng.choice([-1,1],2600)
        for a,b,sa,sb_ in zip(I,J,SG,SH):
            p,q=P[a],P[b];e=q[:2]-p[:2];l=np.hypot(*e)
            if not 62<l<235:continue
            na=np.array([-p[3],p[2]])*sa;nb=np.array([-q[3],q[2]])*sb_;ca=na@e/l;cb=-(nb@e)/l
            # trois formes de ruelle, comme dans un vrai bourg : droite entre deux rues qui se font face, en equerre, ou en U derriere la rue
            if ca>.80 and cb>.80:Q_=[p[:2],q[:2]]
            else:
                M_=np.array([na,-nb]).T;dt=M_[0,0]*M_[1,1]-M_[0,1]*M_[1,0]
                if abs(dt)>.5:
                    t=(e[0]*M_[1,1]-e[1]*M_[0,1])/dt;u=(M_[0,0]*e[1]-M_[1,0]*e[0])/dt
                    if not(34<t<170 and 34<u<170):continue
                    Q_=[p[:2],p[:2]+na*t,q[:2]]
                elif na@nb>.86 and 58<l<175:t=44+26*rng.random();Q_=[p[:2],p[:2]+na*t,q[:2]+nb*t,q[:2]]
                else:continue
            Q_=np.array(Q_)
            C=[Q_[0]]      # les angles s'arrondissent
            for g_ in range(1,len(Q_)-1):
                a_,b_,c_=Q_[g_-1:g_+2];u0=(a_-b_)/np.hypot(*(a_-b_));u1=(c_-b_)/np.hypot(*(c_-b_));f=15.;C+=[(1-t)**2*(b_+u0*f)+2*(1-t)*t*b_+t*t*(b_+u1*f) for t in np.linspace(0,1,6)]
            C=pas(np.array(C+[Q_[-1]]),4.)
            i=((C-o)).astype(int)
            if (i<2).any() or (i>=W-2).any() or np.hypot(*(C-c0).T).max()>Rv*1.12 or ob[i[:,1],i[:,0]].any():continue
            u=np.arange(len(C))*4.;u=np.minimum(u,u[-1]-u);m=D[i[:,1],i[:,0]];need=np.minimum(31.,np.maximum(0,u*.80-5))
            if (m<need).any():continue
            y=alt(C);g=np.abs(np.diff(y))/4.
            if len(g)<8 or np.convolve(g,np.ones(4)/4,'valid').max()>.15:continue
            w=pas(C,10.);tt=np.diff(w,axis=0);an=np.abs((np.diff(np.arctan2(tt[:,1],tt[:,0]))+np.pi)%(2*np.pi)-np.pi)
            if len(an) and an.max()>.95:continue
            dc=np.hypot(*(C-c0).T).mean()/Rv;L=len(C)*4;mid=m[len(m)//4:-(len(m)//4) or None].mean();sc=abs(mid-44)/44+dc*1.1+abs(L-140)/260+rng.random()*.25+(0 if ca>.8 and cb>.8 else .10 if len(Q_)==4 else .22)
            if best is None or sc<best[0]:best=(sc,C,int(p[4]),int(q[4]))
        if best is None:break
        _,C,ka,kb=best;a=couper(ka,C[0])
        # la rue d'arrivee a pu etre coupee a l'instant : on la retrouve par sa distance
        def proche(c):
            m,bk=1e9,None
            for k in range(len(R)):
                q=R[k][1]
                if len(q)<2 or np.abs(q[:,0]-c[0]).min()>90 and np.abs(q[:,1]-c[1]).min()>90 or not 1<=R[k][0][4]<=3:continue
                s=q[:-1,:2];d=q[1:,:2]-s;t=np.clip(((c-s)*d).sum(1)/np.maximum((d**2).sum(1),1e-9),0,1);e=np.hypot(*(s+d*t[:,None]-c).T).min()
                if e<m:m,bk=e,k
            return bk
        b=couper(proche(C[-1]),C[-1])
        if np.hypot(*(a-b))<30:continue
        C=pas(C,9.);C[0]=a;C[-1]=b;R.append([np.array([0,0,3.6,5.2,3,0,0,0],'f4'),np.c_[C,np.full(len(C),-999.)]]);fait+=1
    return fait,Lg/A*1000
nb=0;L=[]
for i,v in enumerate(V):
    if v[4]>300:continue
    n,d=bourg(v,np.random.default_rng(i*7+3))
    if n:nb+=1;L.append((v[0],n,round(d,1)))
# --- deux voitures doivent se croiser sans rouler dans l'herbe : jamais moins de 6 m de goudron
el=0
for r,s in R:
    if r[2]<2.99 and r[4]!=4:t=max(0.,float(r[3]-r[2]));r[2]=3.;r[3]=3.+t;el+=1
print('petites routes elargies a 6 m',el)
p=[];q=[];a=0
for i,(r,s) in enumerate(R):r=r.copy();r[0]=a;r[1]=len(s);r[7]=i;a+=len(s);p.append(r);q.append(s)
np.array(p,'<f4').tofile(S+'/routes.bin');np.vstack(q).astype('<f4').tofile(S+'/points.bin');print('bourgs',nb,'villes, ruelles',sum(k[1] for k in L),'rues',n0,'puis',len(R),L[:400])
