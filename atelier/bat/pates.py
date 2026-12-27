# pates.py : les vrais pates de maisons. Des immeubles colles tout autour, le long des rues ; au milieu une cour, une aile (2 cours) ou une croix de batiments (4 cours), et un jardin different dans chacune.
# Certains pates entiers sont des jardins publics, a la forme exacte du terrain.
import numpy as np,cv2
K=2                                   # cases d'un demi-metre
def coin(p,q,r):a=q-p;b=r-q;return abs((np.arctan2(b[1],b[0])-np.arctan2(a[1],a[0])+np.pi)%(2*np.pi)-np.pi)
class Ville:
    def __init__(s,x0,z0,R,rng):
        s.W=int((2*R+90)*K);s.ox,s.oz=x0-s.W/2/K,z0-s.W/2/K;s.rng=rng;s.x0,s.z0,s.R=x0,z0,R;s.AJ=[];s.J=[];s.rue=None;s.dur=None;s.nt=0;s.lt=0.;s.lf=0.;s.PO=[];s.vert=np.zeros((s.W,s.W),'u1');s.dalle=np.zeros((s.W,s.W),'u1')
    def px(s,P):return np.round((np.asarray(P,'f8')-[s.ox,s.oz])*16*K-8).astype('i4')
    def rect(s,x,z,a,w,l,m=0):
        c,n=np.cos(a),np.sin(a);u=np.array([c,-n]);v=np.array([n,c]);o=np.array([x,z]);return np.array([o+u*(w/2+m)*i+v*(l/2+m)*j for i,j in((-1,-1),(1,-1),(1,1),(-1,1))])
    def libre(s,P,occ):
        q=s.px(P);a0,b0=q.min(0)//16-1;a1,b1=q.max(0)//16+2
        if a0<0 or b0<0 or a1>=s.W or b1>=s.W:return False
        k=np.zeros((b1-b0,a1-a0),'u1');cv2.fillPoly(k,[q-[a0*16,b0*16]],1,8,4);return not (occ[b0:b1,a0:a1]&k).any()
    def bati(s,occ,x,z,a,w,l,H,cour=0):cv2.fillPoly(occ,[s.px(s.rect(x,z,a,w,l))],1,8,4);s.AJ.append((x,z,a,w,l,H,cour))
    def contour(s,m,b,a,eps=.7):
        """le contour d'une forme, en metres ; m : morceau d'image, (b,a) son coin"""
        c=max(cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0],key=cv2.contourArea);c=cv2.approxPolyDP(c,eps*K,True)[:,0].astype('f8');return (c+[a+.5,b+.5])/K+[s.ox,s.oz]
    def pate(s,m,b,a,occ,H,parc):
        """un pate : m masque (case .5 m) place en (b,a) dans la ville ; occ : tout ce qui est deja pris (rues comprises)"""
        rng=s.rng;S=m.sum()/K/K;C=s.contour(m,b,a);n=len(C)
        if n<3:return
        if parc:s.jardin(m,b,a,C,S,'parc');return
        (_,(l1,l2),_)=cv2.minAreaRect(C.astype('f4'));co=min(l1,l2);dp=float(np.clip(co*.33,6.2,10.6)) if co>17 else float(np.clip(co-1.2,5.4,10.6))
        # les cotes : on coupe le contour aux vrais coins
        A2=np.sum(C[:,0]*np.roll(C[:,1],-1)-np.roll(C[:,0],-1)*C[:,1]);C=C if A2>0 else C[::-1]          # sens fixe : l'interieur est a gauche
        cs=[i for i in range(n) if coin(C[i-1],C[i],C[(i+1)%n])>.42] or [0];CO=[]
        for k in range(len(cs)):
            i,j=cs[k],cs[(k+1)%len(cs)];L=[C[i]];q=i
            while True:
                q=(q+1)%n;L.append(C[q])
                if q==j:break
            CO.append(np.array(L))
        CO.sort(key=lambda L:-np.hypot(*np.diff(L,axis=0).T).sum())
        for L in CO:
            d=np.diff(L,axis=0);l=np.hypot(*d.T);cu=np.r_[0,np.cumsum(l)];T=cu[-1]
            if T<4.8:continue
            def at(u):k=min(len(l)-1,max(0,int(np.searchsorted(cu,u))-1));t=d[k]/max(1e-6,l[k]);return L[k]+t*(u-cu[k])
            def pose(u0,u1,de):
                e0,e1=at(u0),at(u1);w=float(np.hypot(*(e1-e0)))
                if w<3.6:return None
                t=(e1-e0)/w;nn=np.array([-t[1],t[0]]);fl=max(0.,max(float(nn@(at(u0+(u1-u0)*f)-(e0+e1)/2)) for f in(.25,.5,.75)));c=(e0+e1)/2+nn*(.22+fl+de/2)
                # une facade donne toujours sur une rue, jamais sur l'eau ni dans le dos d'un monument
                vu=[(e0+e1)/2-nn*o_+t*k*w*.3 for o_ in(1.4,2.4) for k in(-1,0,1)]
                if sum(s.rue[min(s.W-1,max(0,int((q[1]-s.oz)*K))),min(s.W-1,max(0,int((q[0]-s.ox)*K)))] for q in vu)<4:return None
                return c,float(np.arctan2(-nn[0],-nn[1])),w,de
            u=0.;fin=T
            while u<T-4.4:        # le premier immeuble part du coin, ou juste apres celui de la rue voisine
                q=pose(u,min(T,u+5.2),dp)
                if q and s.libre(s.rect(*q[0],q[1],q[2]-.5,q[3]-.5),occ):break
                u+=.5
            while fin>u+4.4:
                q=pose(max(u,fin-5.2),fin,dp)
                if q and s.libre(s.rect(*q[0],q[1],q[2]-.5,q[3]-.5),occ):break
                fin-=.5
            if fin-u<4.6:continue
            nb=max(1,int(round((fin-u)/(8.6+1.6*rng.random()))));w=np.clip(1+.22*rng.normal(size=nb),.72,1.35);w=np.r_[0,np.cumsum(w/w.sum()*(fin-u))]+u;h0=H(*at((u+fin)/2))
            for i in range(nb):
                for de in(dp,dp*.8,5.4):
                    q=pose(w[i],w[i+1],de)
                    if q is None:break
                    if s.libre(s.rect(*q[0],q[1],q[2]-1.5,q[3]-1.0),occ):s.bati(occ,*q[0],q[1],q[2]+.12,q[3],max(5.8,h0+rng.normal()*1.4));break
        s.fermer(m,b,a,CO,occ,H,dp)
        sub=lambda:m&(1-occ[b:b+m.shape[0],a:a+m.shape[1]])
        I=sub();I=cv2.morphologyEx(I,cv2.MORPH_OPEN,np.ones((5,5),'u1'));nl,lab,st,ce=cv2.connectedComponentsWithStats(I,connectivity=4)
        if nl>1:
            j=1+int(st[1:,4].argmax());Si=st[j,4]/K/K;I=(lab==j).astype('u1');(cx,cz),(p,q),an=cv2.minAreaRect(np.argwhere(I)[:,::-1].astype('f4'));p,q=max(p,q)/K,min(p,q)/K
            if q>23 and Si>560 and rng.random()<.86:
                # la croix, ou une seule aile quand la cour est etroite
                an=np.deg2rad(an if cv2.minAreaRect(np.argwhere(I)[:,::-1].astype('f4'))[1][0]>=cv2.minAreaRect(np.argwhere(I)[:,::-1].astype('f4'))[1][1] else an+90);U=np.array([np.cos(an),np.sin(an)]);V=np.array([-U[1],U[0]]);dt=cv2.distanceTransform(I,cv2.DIST_L2,5);g=np.argwhere(I);o=np.array([(cx+a+.5)/K+s.ox,(cz+b+.5)/K+s.oz])
                if I[min(I.shape[0]-1,max(0,int(cz))),min(I.shape[1]-1,max(0,int(cx)))]==0:j=np.unravel_index(dt.argmax(),dt.shape);o=np.array([(j[1]+a+.5)/K+s.ox,(j[0]+b+.5)/K+s.oz])
                croix=p>29 and q>25 and rng.random()<.72;ep=7.6 if q<34 else 8.8;h=max(5.8,H(*o)*.74);di=[V,-V]+([U,-U] if croix else [])
                if s.libre(s.rect(*o,float(np.arctan2(U[0],U[1])),ep-.4,ep-.4),occ):
                    s.bati(occ,*o,float(np.arctan2(U[0],U[1])),ep,ep,h+(2.4 if croix else 0),2)
                    for D in di:
                        r=ep/2;a_=float(np.arctan2(-D[1],D[0]));a_=a_+(np.pi if rng.random()<.5 else 0)
                        while r<90:
                            w=6.4+3*rng.random();ok=0
                            while w>=2.6:
                                c=o+D*(r+w/2)
                                if s.libre(s.rect(*c,a_,w-1.5,ep-1.0),occ):ok=1;break
                                w-=.5
                            if not ok:break
                            s.bati(occ,*c,a_,w+.1,ep,max(5.4,h+rng.normal()*.8),2);r+=w
        # les cours : chacune son jardin, jamais deux pareils cote a cote
        I=cv2.erode(sub(),cv2.getStructuringElement(2,(3,3)));I=cv2.morphologyEx(I,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(7,7)));nl,lab,st,_=cv2.connectedComponentsWithStats(I,connectivity=4);o=[j for j in range(1,nl) if st[j,4]/K/K>34];t=int(rng.integers(4))
        for k,j in enumerate(sorted(o,key=lambda j:-st[j,4])):
            M=(lab==j).astype('u1');s.jardin(M,b,a,s.contour(M,b,a,.5),st[j,4]/K/K,('pelouse','pavee','potager','francais')[(t+k)%4])
    def trous(s,CO,occ,prof=2.6):
        """les bouts de rue sans facade : on longe le bord du pate, 2,6 m a l'interieur"""
        o=[]
        for L in CO:
            d=np.diff(L,axis=0);l=np.hypot(*d.T);cu=np.r_[0,np.cumsum(l)];T=cu[-1];g=None
            for u in np.arange(.5,T,.5):
                k=min(len(l)-1,max(0,int(np.searchsorted(cu,u))-1));t=d[k]/max(1e-6,l[k]);c=L[k]+t*(u-cu[k]);n=np.array([-t[1],t[0]]);I=lambda q:(min(s.W-1,max(0,int((q[1]-s.oz)*K))),min(s.W-1,max(0,int((q[0]-s.ox)*K))))
                vide=s.rue[I(c-n*1.6)] and not any(occ[I(c+n*e)] for e in(1.4,prof,4.2))
                if vide:g=[u,u] if g is None else [g[0],u]
                if g is not None and (not vide or u>T-.75):o.append((L,cu,l,d,g[0],g[1]));g=None
        return o
    def fermer(s,m,b,a,CO,occ,H,dp):
        """aucun trou dans la facade d'un pate : on comble chaque vide, et un immeuble a pan coupe ferme les angles pointus"""
        dur=s.dur;coins=[(L[0],L) for L in CO]
        def essai(c,a_,w,l,marge=.35):return s.libre(s.rect(*c,a_,max(.6,w-2*marge),max(.6,l-2*marge)),dur)
        for tour in(0,1,2):
            for L,cu,l,d,u0,u1 in s.trous(CO,occ):
                if u1-u0<.9:continue
                def at(u):k=min(len(l)-1,max(0,int(np.searchsorted(cu,u))-1));return L[k]+d[k]/max(1e-6,l[k])*(u-cu[k])
                T=cu[-1];nb=max(1,int(round((u1-u0)/9.5)))
                for i in range(nb):
                    v0,v1=u0+(u1-u0)*i/nb-.9,u0+(u1-u0)*(i+1)/nb+.9
                    if v1-v0<4.6:e=(4.6-v1+v0)/2;v0-=e;v1+=e
                    v0,v1=max(0,v0),min(T,v1);ok=False
                    for r0,r1 in((0,0),(1.5,0),(0,1.5),(3,0),(0,3),(1.5,1.5)):
                        e0,e1=at(v0+r0),at(v1-r1);w=float(np.hypot(*(e1-e0)))
                        if w<2.6:continue
                        t=(e1-e0)/w;n=np.array([-t[1],t[0]]);fl=max(0.,max(float(n@(at(v0+r0+(v1-r1-v0-r0)*f)-(e0+e1)/2)) for f in(.25,.5,.75)))
                        for de in(dp,dp*.75,6.,4.6,3.6):
                            c=(e0+e1)/2+n*(.22+fl+de/2)
                            if essai(c,float(np.arctan2(-n[0],-n[1])),w,de):s.bati(occ,*c,float(np.arctan2(-n[0],-n[1])),w,de,max(5.8,H(*c)+s.rng.normal()));ok=True;break
                        if ok:break
        # les angles : un pan coupe, face au carrefour
        for q,L in coins:
            P_=[M for M in CO if np.hypot(*(M[-1]-q))<.01]
            if not P_:continue
            M=P_[0];t1=(M[-1]-M[-2])/max(1e-6,np.hypot(*(M[-1]-M[-2])));t2=(L[1]-L[0])/max(1e-6,np.hypot(*(L[1]-L[0])));n=np.array([-t1[1]-t2[1],t1[0]+t2[0]]);n/=max(1e-6,np.hypot(*n))
            k=q+n*3.4;j=min(s.W-1,max(0,int((k[1]-s.oz)*K))),min(s.W-1,max(0,int((k[0]-s.ox)*K)))
            if occ[j] or t1[0]*t2[1]-t1[1]*t2[0]<0:continue
            if sum(s.rue[min(s.W-1,max(0,int((v[1]-s.oz)*K))),min(s.W-1,max(0,int((v[0]-s.ox)*K)))] for v in(q-n*2.2,q-t1*2+n*-1.6,q+t2*2-n*1.6))<3:continue      # un angle de rue, pas un bord d'eau
            a_=float(np.arctan2(-n[0],-n[1]));ok=False
            for w in(9.,7.5,6.2,5.,4.):
                for r in np.arange(.5,9,.5):
                    c=q+n*(r+3.2)
                    if essai(c,a_,w,6.4,.3):s.bati(occ,*c,a_,w,6.4,max(5.8,H(*c)+.6));ok=True;break
                if ok:break
        for z in s.trous(CO,occ):s.nt+=1;s.lt+=z[5]-z[4]
        s.lf+=sum(np.hypot(*np.diff(L,axis=0).T).sum() for L in CO)
        # la porte cochere : au milieu d'une facade des plus grands cotes, une pour la cour
        for L in CO[:1 if len(CO)<4 else 2]:
            i=int(np.hypot(*np.diff(L,axis=0).T).argmax());e=(L[i]+L[i+1])/2;t=L[i+1]-L[i];g=np.hypot(*t)
            if g<9:continue
            n=np.array([-t[1],t[0]])/g;be=None
            for q in s.AJ[-400:]:       # la facade la plus proche du milieu
                o=np.array([np.sin(q[2]),np.cos(q[2])]);f=np.array(q[:2])+o*q[4]/2
                if -(o@n)>.97 and q[3]>5.4 and abs((f-e)@n)<1.6 and (be is None or np.hypot(*(f-e))<be[0]):be=(np.hypot(*(f-e)),f+o*.06,q[2])
            if be and be[0]<14:s.PO.append((*[round(float(v),2) for v in be[1]],round(float(be[2]),3)))
    def jardin(s,m,b,a,C,S,genre):
        h,w=m.shape;Z=cv2.copyMakeBorder(m,1,1,1,1,cv2.BORDER_CONSTANT,value=0);dt=cv2.distanceTransform(Z,cv2.DIST_L2,5)[1:-1,1:-1]/K;mx=float(dt.max());j=np.unravel_index(dt.argmax(),dt.shape);ce=np.array([(j[1]+a+.5)/K+s.ox,(j[0]+b+.5)/K+s.oz]);E=[]
        if genre=='francais' and mx<4.2:genre='pelouse'
        if genre=='potager' and mx<3.4:genre='pelouse'
        g=np.zeros_like(m)
        if genre=='parc':
            M=cv2.moments(m);c_=np.array([M['m10']/M['m00'],M['m01']/M['m00']]);
            if dt[int(c_[1]),int(c_[0])]>mx*.62:ce=(c_+[a+.5,b+.5])/K+[s.ox,s.oz]
            g=(dt>.7).astype('u1');L=np.roll(C,-1,0)-C;l=np.hypot(*L.T);o=np.argsort(-l);al=[]
            for i in o:                    # une entree au milieu des plus longs cotes
                q=(C[i]+C[(i+1)%len(C)])/2
                if l[i]<9 or any(np.hypot(*(q-e))<16 for e in E):continue
                E.append(q)
                if len(E)>=(5 if S>3500 else 4 if S>1500 else 3):break
            if not E:E=[C[o[0]]]
            lo=np.zeros_like(m);P=lambda q:tuple(int(v) for v in np.round(((np.asarray(q)-[s.ox,s.oz])*K-[a,b])*16-8))
            for e in E:cv2.line(lo,P(e),P(ce),1,int(2.8*K),8,4)
            rc=min(6.4,mx*.42);cv2.circle(lo,P(ce),int(rc*16*K),1,-1,8,4)
            if mx>9:lo|=((dt>mx*.36)&(dt<mx*.36+2.3)).astype('u1')
            g&=1-lo
        elif genre=='francais':
            r=min(3.6,mx*.45);yy,xx=np.mgrid[0:h,0:w];X=(xx+a+.5)/K+s.ox-ce[0];Y=(yy+b+.5)/K+s.oz-ce[1];(_,_,an)=cv2.minAreaRect(C.astype('f4'));q=np.deg2rad(an);u=X*np.cos(q)+Y*np.sin(q);v=-X*np.sin(q)+Y*np.cos(q);g=((dt>1.7)&(np.abs(u)>.95)&(np.abs(v)>.95)&(np.hypot(X,Y)>r+.6)).astype('u1');E=[ce+[np.cos(q)*mx,np.sin(q)*mx]]
        elif genre in('pelouse','potager'):g=(dt>1.3).astype('u1')
        z=slice(b,b+h),slice(a,a+w);s.vert[z]|=g;s.dalle[z]|=m&(1-g);s.J.append(dict(g=genre,c=[[round(float(v),1) for v in q] for q in C],o=[round(float(v),1) for v in ce],r=round(mx,1),s=round(float(S)),e=[[round(float(v),1) for v in q] for q in E]))
