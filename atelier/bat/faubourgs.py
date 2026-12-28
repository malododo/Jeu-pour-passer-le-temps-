# faubourgs.py source sortie : apres l'agrandissement (etirer.py). La carte s'est ouverte entre les villes : les longues lignes droites qui partaient en eventail s'en vont,
# puis les grandes villes recoivent de vrais faubourgs, et leurs collines des chemins qui suivent la pente, avec leurs villas.
import numpy as np,json,sys,cv2,zlib
from scipy.spatial import cKDTree as KD
S,O=sys.argv[1:3];SM=json.load(open(O+'/sim.json'));W0,H0=SM['carte'];NX,NZ=int(W0/12.5)+1,int(H0/12.5)+1;ro=np.fromfile(S+'/routes.bin','<f4').reshape(-1,8);pt=np.fromfile(S+'/points.bin','<f4').reshape(-1,3);h=np.fromfile(S+'/relief.bin','<i2').reshape(NZ,NX)*.02;IN=SM['industries'];AE=SM.get('aeros',[]);V=SM['villes'];SEUL=sys.argv[3:]
R=[[r.copy(),pt[int(r[0]):int(r[0]+r[1])].astype('f8')] for r in ro];n0=len(R);p=np.fromfile(O+'/pres.bin','<f4').reshape(-1,20)
def alt(P):
    P=np.asarray(P,'f8').reshape(-1,2);u=np.clip(P[:,0]/12.5,0,NX-1.001);v=np.clip(P[:,1]/12.5,0,NZ-1.001);i=u.astype(int);j=v.astype(int);u=u-i;v=v-j;return (h[j,i]*(1-u)+h[j,i+1]*u)*(1-v)+(h[j+1,i]*(1-u)+h[j+1,i+1]*u)*v
FO=[];t=json.load(open(O+'/modeles.json'))['tab'];m=np.fromfile(O+'/monuments.bin','<f4').reshape(-1,17)
for q in m:
    b=t[int(q[0])][5:]
    if max(b[3]-b[0],b[5]-b[2])<400:FO.append(np.array([(q[13]+q[1]*u+q[9]*w,q[15]+q[3]*u+q[11]*w) for u,w in((b[0],b[2]),(b[3],b[2]),(b[3],b[5]),(b[0],b[5]))]))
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
# --- le decor deja pose (haies, arbres d'alignement, potagers) : une rue neuve ne lui passe jamais dessus
ix=np.frombuffer(open(O+'/deco.idx','rb').read(),'u1').reshape(-1,44);f_=open(O+'/deco-0.mp4','rb').read();DC=[]
for e in ix:
    i=np.frombuffer(e[:32].tobytes(),'<i4')
    if i[2]!=2:continue
    r=zlib.decompress(f_[i[3]:i[3]+i[4]]);o=0
    while o<len(r):n=int(np.frombuffer(r[o+4:o+8],'<i4')[0]);M=np.frombuffer(r[o+8:o+8+64*n],'<f4').reshape(-1,16);o+=8+64*n;DC.append(np.c_[M[:,3]+i[0]*256,M[:,11]+i[1]*256])
DC=np.vstack(DC)
# --- les eventails : entre deux villes, deux grandes routes au plus, bien ecartees l'une de l'autre
VX=np.array([[v[1],v[2],max(v[4],60)] for v in V],float)
def chez(c):d=np.hypot(VX[:,0]-c[0],VX[:,1]-c[1])/VX[:,2];i=int(d.argmin());return i if d[i]<1.45 else -1
G={};OTE=set()
for k,(r,q) in enumerate(R):
    if r[4]==4 or r[5]>.5 or len(q)<2 or (q[:,2]>-900).any() or long_(q)<230:continue
    a,b=chez(q[0]),chez(q[-1])
    if a<0 or b<0 or a==b:continue
    G.setdefault((min(a,b),max(a,b)),[]).append(k)
for (a,b),L in G.items():
    if len(L)<2:continue
    L.sort(key=lambda k:(-round(float(R[k][0][2]),1),long_(R[k][1])));gard=[]
    for k in L:
        s_=pas(R[k][1][:,:2],20.);ok=len(gard)<3
        for g in gard:
            d=KD(g).query(s_)[0]
            if np.median(d)<230 or d.min()<14:ok=False;break
        if ok:gard.append(s_)
        else:OTE.add(k)
# deux routes de paires voisines, presque collees sur toute leur longueur : une seule suffit
K_=[k for L in G.values() for k in L if k not in OTE];K_.sort(key=lambda k:(-round(float(R[k][0][2]),1),long_(R[k][1])));P_=[pas(R[k][1][:,:2],20.) for k in K_];C_=np.array([q.mean(0) for q in P_]);vus=[]
for i,k in enumerate(K_):
    for j in vus:
        if np.hypot(*(C_[i]-C_[j]))<700:
            d=KD(P_[j]).query(P_[i])[0]
            if np.median(d)<75:OTE.add(k);break
    else:vus.append(i)
nl=sum(long_(R[k][1]) for k in OTE);VI=[pas(R[k][1][:,:2],6.) for k in OTE];R=[q for k,q in enumerate(R) if k not in OTE]
if VI:      # les maisons qui bordaient ces lignes, loin de toute autre rue, partent avec elles
    B=np.vstack([pas(q[:,:2],6.) for r,q in R if len(q)>1]);e=KD(np.vstack(VI)).query(p[:,1:3])[0];g=KD(B).query(p[:,1:3])[0];ot=(e<34)&(g>30);p=p[~ot];print('eventails : routes retirees',len(OTE),round(nl/1000),'km, maisons',int(ot.sum()))

# --- les collines autour des grandes villes : des chemins qui montent en suivant la pente, ou viennent se poser les villas
def collines(v,rng,but,PO=1000.,plat=False):
    x0,z0,Rv=v[1],v[2],v[4];c0=np.array([x0,z0]);W=int(2*(Rv+PO));o=c0-W/2;ob=np.zeros((W//2,W//2),'u1');oh=np.zeros_like(ob);px=lambda P:np.round((np.asarray(P,'f8')-o)/2*16).astype('i4')
    for c in FO:
        if np.abs(c.mean(0)-c0).max()<W/2+80:cv2.fillPoly(ob,[px(c)],1,8,4);cv2.polylines(ob,[px(c)],1,1,9,8,4)
    for d in IN+[None]:
        if d and np.abs(np.array([d['x'],d['z']])-c0).max()<W/2+90:cv2.circle(ob,tuple(int(k) for k in px((d['x'],d['z']))),50*16,1,-1,8,4)
    for d in AE:      # jamais sur une piste
        d=(d['x'],d['z']) if isinstance(d,dict) else (d[1],d[2])
        if np.abs(np.array(d)-c0).max()<W/2+480:cv2.circle(ob,tuple(int(k) for k in px(d)),470*8,1,-1,8,4)
    for w_ in V:      # pas dans une autre ville
        if w_ is not v:cv2.circle(ob,tuple(int(k) for k in px((w_[1],w_[2]))),int(w_[4]*.55*16),1,-1,8,4)
    for x_,z_ in DC[(np.abs(DC[:,0]-x0)<W/2)&(np.abs(DC[:,1]-z0)<W/2)]:cv2.circle(ob,tuple(int(k) for k in px((x_,z_))),36,1,-1,8,4)
    for a_ in p[(np.abs(p[:,1]-x0)<W/2)&(np.abs(p[:,2]-z0)<W/2)&(p[:,6]>1.5)]:cv2.circle(oh,tuple(int(k) for k in px(a_[1:3])),int((max(a_[6],a_[7])/2+5.5)*8),1,-1,8,4)
    X,Z=np.meshgrid(o[0]+np.arange(W//2)*2+1.,o[1]+np.arange(W//2)*2+1.);H=cv2.remap(h.astype('f4'),(X/12.5).astype('f4'),(Z/12.5).astype('f4'),1);H=cv2.GaussianBlur(H,(0,0),5);ob[cv2.dilate((H<1.6).astype('u1'),np.ones((13,13)))>0]=1
    gx=cv2.Sobel(H,5,1,0,ksize=3)/16.;gz=cv2.Sobel(H,5,0,1,ksize=3)/16.;PE=np.hypot(gx,gz);ob[PE>(.70 if v[0]=='Nice' else .52)]=1;ru=np.zeros_like(ob);K=[k for k in range(len(R)) if len(R[k][1])>1 and np.abs(R[k][1][:,0]-x0).min()<W/2 and np.abs(R[k][1][:,1]-z0).min()<W/2]
    for k in K:cv2.polylines(ru,[px(R[k][1][:,:2])],0,1,1,8,4)
    DE=[];nR0=len(R)
    for k in K:
        r,q=R[k]
        if not 1<=r[4]<=7 or r[4]==4 or r[5]>.5 or (q[:,2]>-900).any():continue
        s=pas(q[:,:2]);t=np.gradient(s,axis=0) if len(s)>1 else None
        if t is None:continue
        t/=np.maximum(np.hypot(*t.T),1e-6)[:,None];d=np.hypot(*(s-c0).T)
        for i in range(0,len(s),5):
            if Rv*(.86 if plat else .72)<d[i]<Rv+PO*.8 and (min(i,len(s)-1-i)*4>=36):DE.append((*s[i],*t[i]))
    NEW=[];AN=np.radians(np.arange(-24,25,6.));tot=0.;fait=0;rate=0
    lit=lambda A_,P:A_[np.clip(((P[...,1]-o[1])/2).astype(int),0,W//2-1),np.clip(((P[...,0]-o[0])/2).astype(int),0,W//2-1)]
    while tot<but and rate<5 and len(DE):
        D=cv2.distanceTransform(1-ru,cv2.DIST_L2,5)*2;best=None;DA=np.array(DE)
        for e in range(64 if plat else 700 if v[0]=='Nice' else 170):
            q=DA[int(rng.integers(len(DA)))];c=q[:2].copy();sg=1 if rng.random()<.5 else -1;t=np.array([-q[3],q[2]])*sg;P=[c.copy()];bia=(.45+.5*rng.random())*rng.choice([-1,1]) if rng.random()<(.8 if v[0]=='Nice' else .4) else 0.;cap=float(np.arctan2(t[1],t[0]))+bia;pas_=.72-.36*abs(bia);mont=150+rng.random()*420;Lm=(170+rng.random()*330) if plat else 260+rng.random()*620;L_=0.;ys=float(lit(H,c));y=ys;tour=0.;fin=None;cible=(.11 if v[0]=='Nice' else .085)*(1 if rng.random()<.8 else -1);cible=0. if plat else cible;lac=mont*.55 if rng.random()<.45 else 1e9
            while L_<Lm:
                A_=cap+AN*(0 if L_<22 else 1);N=c+10*np.c_[np.cos(A_),np.sin(A_)];hN=lit(H,N);g=(hN-y)/10;dN=lit(D,N);need=min(30. if v[0]=='Nice' else 44.,max(0.,L_*pas_-3));b=(lit(ob,N)>0)|((lit(oh,N)>0) if L_>(37 if plat else 24) else False)|(np.abs(g)>(.14 if v[0]=='Nice' else .125))|(dN<need)|(np.abs(N-c0).max(1)>W/2-14)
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
            for k in K+list(range(nR0,len(R))):      # les rues d'ici et celles que l'on vient d'ajouter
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
        C=pas(C,9.);NEW.append((C.copy(),plat,x0,z0,Rv,PO));R.append([np.array([0,0,3.2,4.6 if plat else 3.2,3,0,0,0],'f4'),np.c_[C,np.full(len(C),-999.)]]);cv2.polylines(ru,[px(C)],0,1,1,8,4);fait+=1;tot+=L_;t=np.gradient(C,axis=0);t/=np.maximum(np.hypot(*t.T),1e-6)[:,None];DE+=[(*C[i],*t[i]) for i in range(5,len(C)-5,5)]
    NV.extend(NEW);return fait,round(tot/1000,1)
NV=[];CO=[]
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
    if v[4]<150 or any(c[0]==v[0] for c in CO) and v[0] not in('Marseille','Rouen','Lyon','Nice'):continue
    PO=900. if v[4]>1000 else 680. if v[4]>600 else 480. if v[4]>330 else 300.;      # la carte double laisse la place : les villes s'etendent loin, annee apres annee
    n=collines(v,np.random.default_rng(i*17+5),2*np.pi*(v[4]+PO*.4)*PO/115.*(.62 if v[4]>600 else .48 if v[4]>330 else .40),PO,True);FB.append((v[0],*n))
print('faubourgs',len(FB),'villes',FB)

# --- les maisons des rues neuves : on reprend celles des alentours, de la meme region, posees au bord, face a la rue
rng=np.random.default_rng(1966);KH=KD(p[:,1:3]);occ={};NM=[]
def pris(x,z,r):
    for i in range(int((x-24)//32),int((x+24)//32)+1):
        for j in range(int((z-24)//32),int((z+24)//32)+1):
            for a,b,c in occ.get((i,j),()):
                if (a-x)**2+(b-z)**2<(c+r)**2:return True
    return False
def note(x,z,r):occ.setdefault((int(x//32),int(z//32)),[]).append((x,z,r))
for a in p[p[:,6]>1.5]:note(a[1],a[2],np.hypot(a[6],a[7])*.42)
for c in FO:x,z=c.mean(0);note(x,z,min(20.,np.hypot(*(c-c.mean(0)).T).max()*.9))
AX=np.vstack([np.c_[pas(q[:,:2],5.),np.full(len(pas(q[:,:2],5.)),r[2])] for r,q in R if len(q)>1]);KR=KD(AX[:,:2]);CH={}
for C,plat,x0,z0,Rv,PO in NV:
    if (x0,z0) not in CH:
        d=np.hypot(p[:,1]-x0,p[:,2]-z0);k=np.where((d>Rv*.72)&(d<Rv+1500)&(p[:,6]>7)&(p[:,6]<12.6)&(p[:,7]>6)&(p[:,8]<6.4)&(p[:,17]>-.5))[0];CH[x0,z0]=k if len(k)>8 else np.where((p[:,6]>7)&(p[:,6]<12.6)&(p[:,8]<6.4)&(p[:,17]>-.5)&(d<6000))[0]
    k=CH[x0,z0]
    if not len(k):continue
    l=np.hypot(*np.diff(C,axis=0).T);cu=np.r_[0,np.cumsum(l)]
    for sg in(1,-1):
        u=13+8*rng.random()
        while u<cu[-1]-8:
            i=min(len(l)-1,int(np.searchsorted(cu,u))-1);t_=(C[i+1]-C[i])/max(l[i],1e-6);c=C[i]+t_*(u-cu[i]);n=np.array([-t_[1],t_[0]])*sg;b=p[int(rng.choice(k))].copy();w,le=float(b[6]),float(b[7]);ok=False
            if rng.random()<(.92 if plat else .80):
                for re in((3.4+4*rng.random()) if plat else (3+9*rng.random()),2.6):
                    q=c+n*((4.6 if plat else 3.2)+re+le/2);a=float(np.arctan2(-n[0],-n[1]));r_=np.hypot(w,le)*.42;y=alt([q,q+n*le/2,q-n*le/2,q+t_*w/2,q-t_*w/2])
                    d,g=KR.query(q,k=6)
                    if y.min()<1.6 or np.ptp(y)>3.0 or (d-AX[g,2]-1.2-np.hypot(w,le)/2*.86).min()<0 or pris(*q,r_):continue
                    ok=True;break
            if ok:
                # plus la maison est loin du centre, plus elle arrive tard : pavillons d'avant-guerre pres des boulevards, lotissements des annees 80 au bout
                b[1],b[2],b[3]=q[0],q[1],a;e_=min(1.,max(0.,(np.hypot(q[0]-x0,q[1]-z0)-Rv*.86)/(PO*.95)));an_=int(np.clip(6+88*e_**.85+rng.normal(0,7),2,116));b[19]=an_*2+(int(b[19])&1);NM.append(b);note(*q,r_)
            u+=(w+3+6*rng.random()) if plat else (w+7+12*rng.random())
if NM:p=np.vstack([p,np.array(NM,'<f4')])
print('maisons des faubourgs et des collines',len(NM),'; dont arrivees apres 1900+',{y:int(sum(n[19]//2>y for n in NM)) for y in(0,20,40,60,80,100)})
c=(p[:,1:3]//64).astype(int);o=np.lexsort((c[:,1],c[:,0]));p=p[o];c=c[o];p.astype('<f4').tofile(O+'/pres.bin');a,b,n=np.unique(c,axis=0,return_index=True,return_counts=True);np.c_[a,b,n].astype('<i4').tofile(O+'/pres.idx')
# --- un pont ne se plie pas d'un coup sec au milieu : ses deux moities se separaient
np_=0
for r,s in R:
    if len(s)<4 or not (s[:,2]>-900).any():continue
    i=6
    while i<len(s)-6:
        i+=1
        if i>=len(s)-6 or s[i-6:i+7,2].min()<-900:continue
        u,w=s[i-2,:2]-s[i-6,:2],s[i+6,:2]-s[i+2,:2]
        if abs(np.degrees(np.arctan2(u[0]*w[1]-u[1]*w[0],u@w)))<50:continue
        np_+=1;i0,i1=max(0,i-14),min(len(s)-1,i+18)
        while s[i0,2]<-900:i0+=1
        while s[i1,2]<-900:i1-=1
        for _ in range(140):s[i0+1:i1]=(s[i0:i1-1]+2*s[i0+1:i1]+s[i0+2:i1+1])/4
        i=i1
print('ponts plies, arrondis',np_)
P=[];q=[];a=0
for i,(r,s) in enumerate(R):r=r.copy();r[0]=a;r[1]=len(s);r[7]=i;a+=len(s);P.append(r);q.append(s)
np.array(P,'<f4').tofile(S+'/routes.bin');np.vstack(q).astype('<f4').tofile(S+'/points.bin');print('rues',n0,'puis',len(R))
