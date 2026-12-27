# remplir.py : comble les villes : facades manquantes le long des rues, batiments dans les cours, squares ronds. Rend les ajouts et la carte de ce qui est occupe.
import numpy as np,cv2,json
from scipy.spatial import cKDTree
G={}
def prepare(S,O,p,V):
    ro=np.fromfile(S+'/routes.bin','<f4').reshape(-1,8);pt=np.fromfile(S+'/points.bin','<f4').reshape(-1,3);h=np.fromfile(S+'/relief.bin','<i2').reshape(1761,2561)*.02
    J=json.load(open(O+'/modeles.json'));m=np.fromfile(O+'/monuments.bin','<f4').reshape(-1,17);F=[]
    for q in m:
        t=J['tab'][int(q[0])][5:];c=[(q[13]+q[1]*u+q[9]*w,q[15]+q[3]*u+q[11]*w) for u,w in((t[0],t[2]),(t[3],t[2]),(t[3],t[5]),(t[0],t[5]))]
        if max(t[3]-t[0],t[5]-t[2])<400:F.append(c)
    b=np.array([[*pt[int(q[0]):int(q[0]+q[1]),:2].min(0),*pt[int(q[0]):int(q[0]+q[1]),:2].max(0)] if q[1]>1 else [1e9]*4 for q in ro]);I=[(d['x'],d['z']) if isinstance(d,dict) else (d[1],d[2]) for d in []]
    JR={'jardin':45,'jardin2':28,'jardins':30,'louvre':75,'invalides':75,'tour_fer':95,'versailles':150,'trocadero':75,'peyrou':45,'stanislas':10,'hortillonnages':70,'lac':80,'cimetiere':24,'chateau':50,'chateau_royal':80,'citejardin':60,'stade':45,'choeur_beauvais':20}
    G['jar']=[(JR[q[0].split('~')[0]],q[1],q[2]) for q in json.load(open(O+'/sim.json'))['marques'] if q[0].split('~')[0] in JR]
    import os
    G['plc']=np.fromfile(S+'/places.bin','<f4').reshape(-1,5) if os.path.exists(S+'/places.bin') else []
    G.update(ro=ro,pt=pt,h=h.astype('f4'),F=np.array(F),b=b,p=p,V=V,A=cKDTree(p[:,1:3]),ind=json.load(open(O+'/sim.json'))['industries'])
def rect(x,z,a,w,l,m=0):
    c,s=np.cos(a),np.sin(a);u=np.array([c,-s]);v=np.array([s,c]);o=np.array([x,z]);return np.array([o+u*(w/2+m)*i+v*(l/2+m)*j for i,j in((-1,-1),(1,-1),(1,1),(-1,1))])
def ville(i):
    """comble la ville i"""
    v=G['V'][i];x0,z0,R=v[1],v[2],min(v[4]*1.05,1420)      # un dixieme de surface en plus a remplir tout autour
    rng=np.random.default_rng(i*31+7);W=int(2*R)+80;ox,oz=x0-W/2,z0-W/2;px=lambda P:np.round((np.asarray(P,'f8')-[ox,oz])*16).astype('i4')
    occ=np.zeros((W,W),'u1');b=G['b'];q=np.where((b[:,0]<ox+W)&(b[:,2]>ox)&(b[:,1]<oz+W)&(b[:,3]>oz))[0];L=[]
    for k in q:
        r=G['ro'][k];s=G['pt'][int(r[0]):int(r[0]+r[1])];cv2.polylines(occ,[px(s[:,:2])],0,1,int(np.ceil(2*r[3]+.6)),8,4)
        if 1<=r[4]<=3 and r[5]<.5 and (s[:,2]<-900).mean()>.9:L.append((r,s[:,:2].astype('f8')))
    p=G['p'];m=p[(np.abs(p[:,1]-x0)<W/2+15)&(np.abs(p[:,2]-z0)<W/2+15)]
    for a in m:cv2.fillPoly(occ,[px(rect(a[1],a[2],a[3],a[6],a[7],.2))],1,8,4)
    for c in G['F']:
        if abs(c[0][0]-x0)<W/2+90 and abs(c[0][1]-z0)<W/2+90:cv2.fillPoly(occ,[px(c)],1,8,4)
    for d in G['ind']:
        dx,dz=(d['x'],d['z']) if isinstance(d,dict) else (d[1],d[2])
        if abs(dx-x0)<W/2+80 and abs(dz-z0)<W/2+80:cv2.circle(occ,tuple(int(k) for k in px((dx,dz))),74*16,1,-1,8,4)
    X,Z=np.meshgrid(ox+np.arange(W)+.5,oz+np.arange(W)+.5);hh=cv2.remap(G['h'],(X/12.5).astype('f4'),(Z/12.5).astype('f4'),1);gx,gz=np.gradient(cv2.blur(hh,(9,9)));occ[(hh<1.0)|(np.hypot(gx,gz)>.30)]=1;D=np.hypot(X-x0,Z-z0)/R
    if len(m)<8:return [],[],None
    bat=np.zeros_like(occ);[cv2.fillPoly(bat,[px(rect(a[1],a[2],a[3],a[6],a[7]))],1,8,4) for a in m];dens=cv2.blur(bat.astype('f4'),(91,91))
    for c in G['plc']:
        if abs(c[0]-x0)<W/2+60 and abs(c[1]-z0)<W/2+60:cv2.fillPoly(occ,[px(rect(*c))],1,8,4)      # les places devant les grands lieux restent libres
    # --- squares : au milieu des plus grands vides, dans la ville
    PA=[];free=((occ==0)&(D<.86)&(dens>.045)).astype('u1');nmax=1+int(R/(120 if R>300 else 190))
    for _ in range(nmax*3):
        if len(PA)>=nmax:break
        dt=cv2.distanceTransform(free,cv2.DIST_L2,5);sc=np.minimum(dt,24)*(1.25-.5*D);j=np.unravel_index(sc.argmax(),sc.shape);r=dt[j]
        if r<13.6:break
        rr=max(k for k in(12,14,16,20) if k<=r-1.4);c=(X[j],Z[j]);dk=hh[max(0,j[0]-rr):j[0]+rr,max(0,j[1]-rr):j[1]+rr]
        cv2.circle(free,(j[1],j[0]),int(rr+(26 if R>500 else 18)),0,-1)
        if np.ptp(dk)>2.6:continue
        cv2.circle(occ,(j[1],j[0]),rr+1,1,-1);PA.append((c[0],c[1],rr))
    AJ=[]
    def libre(P):
        q=px(P);a0,b0=q.min(0)//16-1;a1,b1=q.max(0)//16+2
        if a0<0 or b0<0 or a1>=W or b1>=W:return False
        k=np.zeros((b1-b0,a1-a0),'u1');cv2.fillPoly(k,[q-[a0*16,b0*16]],1,8,4);return not (occ[b0:b1,a0:a1]&k).any()
    def haut(x,z):
        d,k=G['A'].query((x,z),6);k=k[d<70];return float(np.median(G['p'][k,8])) if len(k) else 5.7
    # --- le long des rues
    for r,s in L:
        d=np.diff(s,axis=0);l=np.hypot(*d.T);cu=np.r_[0,np.cumsum(l)];T=cu[-1]
        if T<9:continue
        def at(u):k=min(len(l)-1,max(0,int(np.searchsorted(cu,u))-1));t=d[k]/max(1e-6,l[k]);return s[k]+t*(u-cu[k]),t
        for sg in(1,-1):
            u=2.
            while u<T-5:
                c,t=at(u);dd=np.hypot(c[0]-x0,c[1]-z0)/R
                if dd>1:u+=12;continue
                pr=(1. if dd<.55 else 1.-1.1*(dd-.55)) if R>300 else (.8 if dd<.4 else .42)
                if rng.random()>pr:u+=6+6*rng.random();continue
                w=[5.6,6.5,7.3,8.1,8.8,9.5,10.2,11][int(rng.integers(8))];f=False
                for w_ in(w,w*.75 if w>7.4 else 5.4):
                    if u+w_>T-1.5:continue
                    e0,_=at(u);e1,_=at(u+w_);ta=(e1-e0)/max(1e-6,np.hypot(*(e1-e0)));n=np.array([-ta[1],ta[0]])*sg;mi,_=at(u+w_/2);fl=max(0,float(n@(mi-(e0+e1)/2)));rc=.15 if dd<.62 or R<300 else 1.5+2*rng.random();le=9.4 if w_>6 else 8.6;c=(e0+e1)/2+n*(r[3]+rc+fl+le/2);a=float(np.arctan2(-n[0],-n[1]));P=rect(c[0],c[1],a,w_,le,-.35)
                    if libre(P):f=True;break
                if not f:u+=1.6;continue
                cv2.fillPoly(occ,[px(rect(c[0],c[1],a,w_,le,.05))],1,8,4);H=haut(*c);H*=1.2 if dd<.4 and R>300 else 1;AJ.append((c[0],c[1],a,w_,le,H,0));u+=w_+(0 if rng.random()<.9 else 2.5)
    # --- dans les cours
    if R>260:
        dt=cv2.distanceTransform((occ==0).astype('u1'),cv2.DIST_L2,5);jj,ii=np.where((dt>5.2)&(dt<24)&(D<.72)&(dens>.13));o=rng.permutation(len(jj))[:int(R*R*.012)]
        for k in o:
            x,z=X[jj[k],ii[k]],Z[jj[k],ii[k]]
            if occ[jj[k],ii[k]]:continue
            _,g=G['A'].query((x,z));a=float(G['p'][g,3])+(np.pi if rng.random()<.5 else 0);w,l=5.6+3.4*rng.random(),6.6+2.2*rng.random();P=rect(x,z,a,w,l,1.4)
            if not libre(P):continue
            cv2.fillPoly(occ,[px(rect(x,z,a,w,l))],1,8,4);AJ.append((x,z,a,w,l,3.4 if rng.random()<.5 else 5.8,1))
    # --- le sol pave : toute la ville batie d'une grande ville, sauf ses jardins
    U=None
    if R>=290:
        rue=np.zeros_like(occ)
        for r,s in L:cv2.polylines(rue,[px(s)],0,1,int(np.ceil(2*r[3])),8,4)
        for q in AJ:cv2.fillPoly(bat,[px(rect(q[0],q[1],q[2],q[3],q[4]))],1,8,4)
        e=cv2.getStructuringElement(2,(61,61));k=cv2.morphologyEx(((bat>0)|(rue>0)).astype('u1'),cv2.MORPH_CLOSE,e);k=cv2.morphologyEx(k,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(41,41)));k[(hh<1.0)|(D>.80)]=0
        for n,jx,jz in G['jar']:
            if abs(jx-x0)<W/2+80 and abs(jz-z0)<W/2+80:cv2.circle(k,tuple(int(c) for c in px((jx,jz))),int(n*16),0,-1,8,4)
        k=cv2.GaussianBlur(k*255,(0,0),4);a0,b0=int(np.ceil(ox/8)),int(np.ceil(oz/8));n=int((W-9)//8);j=np.clip(np.round((np.arange(n)+a0)*8+4-ox).astype(int),0,W-1);i=np.clip(np.round((np.arange(n)+b0)*8+4-oz).astype(int),0,W-1);pe=cv2.GaussianBlur(((D<.98)&(hh>.5)).astype('u1')*255,(0,0),6);U=(a0,b0,k[np.ix_(i,j)],pe[np.ix_(i,j)])
    return AJ,PA,U
