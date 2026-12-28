# bord.py : les maisons du bord des routes, hors des villes : villas en sortie de ville, hameaux, fermes et maisons seules. Rend des lignes comme remplir.ville (x, z, angle, largeur, profondeur, hauteur, -1)
import numpy as np,cv2,json
P_=2.      # la carte de ce qui est pris : une case tous les 2 m
def bord(S,O,p,V,F,aj):
    ro=np.fromfile(S+'/routes.bin','<f4').reshape(-1,8);pt=np.fromfile(S+'/points.bin','<f4').reshape(-1,3);h=np.fromfile(S+'/relief.bin','<i2').reshape(1761,2561).astype('f4')*.02
    W,H=16000,11000;occ=np.zeros((H,W),'u1');px=lambda P:np.round((np.asarray(P,'f8')/P_-.5)*16).astype('i4')
    def rect(x,z,a,w,l,m=0):c,s=np.cos(a),np.sin(a);u=np.array([c,-s]);v=np.array([s,c]);return np.array([np.array([x,z])+u*(w/2+m)*i+v*(l/2+m)*j for i,j in((-1,-1),(1,-1),(1,1),(-1,1))])
    for r in ro:cv2.polylines(occ,[px(pt[int(r[0]):int(r[0]+r[1]),:2])],0,1,max(1,int(np.ceil((2*r[3]+1.6)/P_))),8,4)
    for a in p[p[:,6]>1.5]:cv2.fillPoly(occ,[px(rect(a[1],a[2],a[3],a[6],a[7],2.5))],1,8,4)
    for a in aj:cv2.fillPoly(occ,[px(rect(a[0],a[1],a[2],a[3],a[4],2.5))],1,8,4)
    for c in F:cv2.fillPoly(occ,[px(c)],1,8,4)
    J=json.load(open(O+'/sim.json'))
    for d in J['industries']+J.get('aeros',[]):
        if isinstance(d,dict):cv2.circle(occ,tuple(int(k) for k in px((d['x'],d['z']))),int((95 if d in J['industries'] else 420)/P_*16),1,-1,8,4)
    X=np.array([[v[1],v[2],v[4]] for v in V],'f8');G=np.array([v[4]>330 for v in V]);azu=np.array([v[9]=='azu' for v in V])
    ha=lambda x,z:float(cv2.remap(h,np.float32([[x/12.5]]),np.float32([[z/12.5]]),1)[0,0])
    rng=np.random.default_rng(1961);L=[];nb=dict(villa=0,hameau=0,seule=0)
    def bon(c,a,w,l):
        q=px(rect(c[0],c[1],a,w,l,1.2));a0,b0=q.min(0)//16-1;a1,b1=q.max(0)//16+2
        if a0<8 or b0<8 or a1>=W-8 or b1>=H-8:return False
        k=np.zeros((b1-b0,a1-a0),'u1');cv2.fillPoly(k,[q-[a0*16,b0*16]],1,8,4)
        if (occ[b0:b1,a0:a1]&k).any():return False
        e=[ha(*u) for u in rect(c[0],c[1],a,w,l)];return min(e)>1.6 and max(e)-min(e)<2.6
    pos={'villa':0,'hameau':1,'seule':2};ORD=rng.permutation(len(ro))
    for i in ORD:
        r=ro[i];s=pt[int(r[0]):int(r[0]+r[1])]
        if not(2<=r[4]<=7) or r[4]==4 or r[5]>=.5 or len(s)<2 or (s[:,2]>-900).mean()>.05:continue
        s=s[:,:2].astype('f8');d=np.diff(s,axis=0);l=np.hypot(*d.T);k=l>.05;s=np.r_[s[:1],s[1:][k]];d,l=d[k],l[k]
        if not len(l):continue
        cu=np.r_[0,np.cumsum(l)];T=cu[-1]
        if T<14:continue
        def at(u):k=min(len(l)-1,max(0,int(np.searchsorted(cu,u))-1));t=d[k]/l[k];return s[k]+t*(u-cu[k]),t
        # le grain des hameaux : le meme lieu, quelle que soit la route qui y passe
        def genre(c):
            e=np.hypot(X[:,0]-c[0],X[:,1]-c[1]);n=(e/np.maximum(X[:,2],60)).min()
            if n<1.02:return None,0
            j=int(np.argmin(e-X[:,2]));g=float(e[j]-X[j,2]);por=(1000 if azu[j] else 620) if G[j] else 260
            a=(.62 if G[j] else .34)*max(0.,1-g/por)
            cx,cz=int(c[0]//640),int(c[1]//640);m=0.
            for u in(-1,0,1):
                for v in(-1,0,1):
                    w=((cx+u)*73856093^(cz+v)*19349663)&0xffffff;q=np.random.default_rng(w)
                    if q.random()<.66:
                        o=((cx+u+q.random())*640,(cz+v+q.random())*640);m=max(m,.85*(1-np.hypot(c[0]-o[0],c[1]-o[1])/(55+75*q.random())))
            return('villa',a) if a>max(m,.03) else ('hameau',m) if m>.05 else ('seule',.030)
        for sg in(1,-1):
            u=6.+6*rng.random()
            while u<T-6:
                c,t=at(u);g,pr=genre(c)
                if g is None:u+=24;continue
                if rng.random()>pr:u+=11+5*rng.random();continue
                w=float(rng.choice([7.3,8.1,8.8,9.5,10.2,11,12]));le=float(9.4+rng.random()*1.2);n=np.array([-t[1],t[0]])*sg;ok=False
                for re in((2.2 if g=='hameau' else 5)+rng.random()*(3 if g=='hameau' else 9),4.,1.6):
                    q=c+n*(r[3]+re+le/2);a=float(np.arctan2(-n[0],-n[1]))
                    if bon(q,a,w,le):ok=True;break
                if not ok:u+=5;continue
                hh=3.4 if rng.random()<(.42 if g!='villa' else .30) else 5.8 if rng.random()<.93 else 8.9
                cv2.fillPoly(occ,[px(rect(q[0],q[1],a,w,le,2.2))],1,8,4);L.append((q[0],q[1],a,w,le,hh,-1.));nb[g]+=1
                # une ferme : une grange basse, a cote ou d'equerre
                if g!='villa' and rng.random()<.45:
                    b=q+t*(w/2+7.5+3*rng.random())*rng.choice([-1,1])+n*(4*rng.random());a2=a+(np.pi/2 if rng.random()<.6 else 0)
                    if bon(b,a2,12.,9.4):cv2.fillPoly(occ,[px(rect(b[0],b[1],a2,12.,9.4,2.2))],1,8,4);L.append((b[0],b[1],a2,12.,9.4,3.4,-1.))
                u+=w+(3+9*rng.random() if g!='hameau' else 1.5+5*rng.random())
    print('maisons au bord des routes',len(L),nb);return L
