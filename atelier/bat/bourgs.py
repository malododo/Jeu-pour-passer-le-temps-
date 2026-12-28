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
# --- les collines autour des grandes villes : des chemins qui montent en suivant la pente, ou viennent se poser les villas
def collines(v,rng,but,PO=1000.,plat=False):
    x0,z0,Rv=v[1],v[2],v[4];c0=np.array([x0,z0]);W=int(2*(Rv+PO));o=c0-W/2;ob=np.zeros((W//2,W//2),'u1');px=lambda P:np.round((np.asarray(P,'f8')-o)/2*16).astype('i4')
    for c in FO:
        if np.abs(c.mean(0)-c0).max()<W/2+80:cv2.fillPoly(ob,[px(c)],1,8,4);cv2.polylines(ob,[px(c)],1,1,9,8,4)
    for d in IN+[None]:
        if d and np.abs(np.array([d['x'],d['z']])-c0).max()<W/2+90:cv2.circle(ob,tuple(int(k) for k in px((d['x'],d['z']))),50*16,1,-1,8,4)
    for d in AE:      # jamais sur une piste
        d=(d['x'],d['z']) if isinstance(d,dict) else (d[1],d[2])
        if np.abs(np.array(d)-c0).max()<W/2+480:cv2.circle(ob,tuple(int(k) for k in px(d)),470*8,1,-1,8,4)
    for w_ in V:      # pas dans une autre ville
        if w_ is not v:cv2.circle(ob,tuple(int(k) for k in px((w_[1],w_[2]))),int(w_[4]*.55*16),1,-1,8,4)
    X,Z=np.meshgrid(o[0]+np.arange(W//2)*2+1.,o[1]+np.arange(W//2)*2+1.);H=cv2.remap(h.astype('f4'),(X/12.5).astype('f4'),(Z/12.5).astype('f4'),1);H=cv2.GaussianBlur(H,(0,0),5);ob[cv2.dilate((H<1.6).astype('u1'),np.ones((13,13)))>0]=1
    gx=cv2.Sobel(H,5,1,0,ksize=3)/16.;gz=cv2.Sobel(H,5,0,1,ksize=3)/16.;PE=np.hypot(gx,gz);ob[PE>(.70 if v[0]=='Nice' else .52)]=1;ru=np.zeros_like(ob);K=[k for k in range(len(R)) if len(R[k][1])>1 and np.abs(R[k][1][:,0]-x0).min()<W/2 and np.abs(R[k][1][:,1]-z0).min()<W/2]
    for k in K:cv2.polylines(ru,[px(R[k][1][:,:2])],0,1,1,8,4)
    DE=[]
    for k in K:
        r,q=R[k]
        if not 1<=r[4]<=7 or r[4]==4 or r[5]>.5 or (q[:,2]>-900).any():continue
        s=pas(q[:,:2]);t=np.gradient(s,axis=0) if len(s)>1 else None
        if t is None:continue
        t/=np.maximum(np.hypot(*t.T),1e-6)[:,None];d=np.hypot(*(s-c0).T)
        for i in range(0,len(s),5):
            if Rv*(.86 if plat else .72)<d[i]<Rv+PO*.8 and (min(i,len(s)-1-i)*4>=36):DE.append((*s[i],*t[i]))
    AN=np.radians(np.arange(-24,25,6.));tot=0.;fait=0;rate=0
    lit=lambda A_,P:A_[np.clip(((P[...,1]-o[1])/2).astype(int),0,W//2-1),np.clip(((P[...,0]-o[0])/2).astype(int),0,W//2-1)]
    while tot<but and rate<5 and len(DE):
        D=cv2.distanceTransform(1-ru,cv2.DIST_L2,5)*2;best=None;DA=np.array(DE)
        for e in range(700 if v[0]=='Nice' else 170):
            q=DA[int(rng.integers(len(DA)))];c=q[:2].copy();sg=1 if rng.random()<.5 else -1;t=np.array([-q[3],q[2]])*sg;P=[c.copy()];bia=(.45+.5*rng.random())*rng.choice([-1,1]) if rng.random()<(.8 if v[0]=='Nice' else .4) else 0.;cap=float(np.arctan2(t[1],t[0]))+bia;pas_=.72-.36*abs(bia);mont=150+rng.random()*420;Lm=(170+rng.random()*330) if plat else 260+rng.random()*620;L_=0.;ys=float(lit(H,c));y=ys;tour=0.;fin=None;cible=(.11 if v[0]=='Nice' else .085)*(1 if rng.random()<.8 else -1);cible=0. if plat else cible;lac=mont*.55 if rng.random()<.45 else 1e9
            while L_<Lm:
                A_=cap+AN*(0 if L_<22 else 1);N=c+10*np.c_[np.cos(A_),np.sin(A_)];hN=lit(H,N);g=(hN-y)/10;dN=lit(D,N);need=min(30. if v[0]=='Nice' else 44.,max(0.,L_*pas_-3));b=(lit(ob,N)>0)|(np.abs(g)>(.14 if v[0]=='Nice' else .125))|(dN<need)|(np.abs(N-c0).max(1)>W/2-14)
                if L_>140:      # une autre rue tout pres : on s'y raccorde
                    if (dN<62).any() and lit(D,c)<70:
                        u=np.linspace(0,2*np.pi,25)[:-1];rd=float(lit(D,c));Q=c+(rd+1)*np.c_[np.cos(u),np.sin(u)];k=int(lit(D,Q).argmin());al=(u[k]-cap+np.pi)%(2*np.pi)-np.pi
                        if abs(al)<1.0 and lit(D,Q[k])<4 and abs(float(lit(H,Q[k]))-y)/rd<.12 and not lit(ob,c+(Q[k]-c)*np.linspace(.1,.9,9)[:,None]).any():fin=Q[k];break
                if b.all():break
                k=cible if L_<mont else 0.;w_=np.abs(g-k)*9+np.abs(AN)*.5+np.where(dN<70,(70-dN)/90,0)+lit(PE,N)*.6+b*99;j=int(w_.argmin());cap=float(A_[j]);c=N[j];y=float(hN[j]);P.append(c.copy());L_+=10
            if L_<(150 if fin is not None else 210):continue
            P=np.array(P+([fin] if fin is not None else []));mo_=float(np.ptp(lit(H,P)));pn=lit(PE,P).mean();sc=(1.3 if fin is not None else 0)+(min(L_,460)/460-3.2*max(0.,np.hypot(*(P-c0).T).mean()-Rv)/PO if plat else min(L_,700)/520+min(mo_,45)/38+min(pn,.3)*3-np.hypot(*(P.mean(0)-c0))/Rv*.30)+rng.random()*.2
            if len(P)>5 and (best is None or sc>best[0]):best=(sc,P,fin is not None,L_)
        if best is None:rate+=1;continue
        _,C,joint,L_=best
        for _ in range(3):C[1:-1]=(C[:-2]+2*C[1:-1]+C[2:])/4
        def proche(c):
            m,bk=1e9,None
            for k in range(len(R)):
                q=R[k][1]
                if len(q)<2 or np.abs(q[:,0]-c[0]).min()>120 and np.abs(q[:,1]-c[1]).min()>120 or not 1<=R[k][0][4]<=7:continue
                s_=q[:-1,:2];d=q[1:,:2]-s_;t=np.clip(((c-s_)*d).sum(1)/np.maximum((d**2).sum(1),1e-9),0,1);e=np.hypot(*(s_+d*t[:,None]-c).T).min()
                if e<m:m,bk=e,k
            return m,bk
        m,k=proche(C[0])
        if m>6 or (R[k][1][:,2]>-900).any():rate+=1;continue
        C[0]=couper(k,C[0])
        if joint:
            m,k=proche(C[-1])
            if m<9 and not (R[k][1][:,2]>-900).any():C[-1]=couper(k,C[-1])
        C=pas(C,9.);R.append([np.array([0,0,3.2,4.4,3,0,0,0],'f4'),np.c_[C,np.full(len(C),-999.)]]);cv2.polylines(ru,[px(C)],0,1,1,8,4);fait+=1;tot+=L_;t=np.gradient(C,axis=0);t/=np.maximum(np.hypot(*t.T),1e-6)[:,None];DE+=[(*C[i],*t[i]) for i in range(5,len(C)-5,5)]
    return fait,round(tot/1000,1)
CO=[];SEUL=sys.argv[3:]
for i,v in enumerate(V):
    if SEUL and v[0] not in SEUL:continue
    if v[4]<300 or v[0]=='Paris':continue
    c=v[1]+(np.arange(-14,15))*(v[4]+900)/14;d=v[2]+(np.arange(-14,15))*(v[4]+900)/14;X_,Z_=np.meshgrid(c,d);y=alt(np.c_[X_.ravel(),Z_.ravel()]).reshape(29,29);r_=np.hypot(X_-v[1],Z_-v[2]);z_=(r_>v[4]*.8)&(r_<v[4]+900)&(y>12)&(y<150)      # y a-t-il des collines ?
    k=z_.mean()
    if k<.12:continue
    but=min(9000,k*13000)*(1.5 if v[0]=='Nice' else 1) if v[9] in('azu','pro','alp') or v[0] in('Lyon','Grenoble','Rouen','Saint-Étienne','Le Havre','Besançon') else 0
    if but:n=collines(v,np.random.default_rng(i*13+1),but);CO.append((v[0],*n))
print('collines',len(CO),'villes',CO)
# --- les faubourgs des grandes villes de plaine : au-dela du dernier boulevard, des rues de pavillons, jamais de l'herbe nue
FB=[]
for i,v in enumerate(V):
    if SEUL and v[0] not in SEUL:continue
    if v[4]<330 or any(c[0]==v[0] for c in CO) and v[0] not in('Marseille','Rouen','Lyon','Nice'):continue
    PO=420. if v[4]>600 else 300.;n=collines(v,np.random.default_rng(i*17+5),2*np.pi*(v[4]+PO*.4)*PO/115.*.62,PO,True);FB.append((v[0],*n))
print('faubourgs',len(FB),'villes',FB)
# --- deux voitures doivent se croiser sans rouler dans l'herbe : jamais moins de 6 m de goudron
el=0
for r,s in R:
    if r[2]<2.99 and r[4]!=4:t=max(0.,float(r[3]-r[2]));r[2]=3.;r[3]=3.+t;el+=1
print('petites routes elargies a 6 m',el)
p=[];q=[];a=0
for i,(r,s) in enumerate(R):r=r.copy();r[0]=a;r[1]=len(s);r[7]=i;a+=len(s);p.append(r);q.append(s)
np.array(p,'<f4').tofile(S+'/routes.bin');np.vstack(q).astype('<f4').tofile(S+'/points.bin');print('bourgs',nb,'villes, ruelles',sum(k[1] for k in L),'rues',n0,'puis',len(R),L[:400])
