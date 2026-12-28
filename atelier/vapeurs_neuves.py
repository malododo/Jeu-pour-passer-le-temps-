# vapeurs_neuves.py : les locomotives a vapeur redessinees, en metres vrais puis ramenees a l'echelle du jeu (.8, .88, .95).
# Chaudiere ronde et cerclee, domes de laiton, roues a rayons, bielles qui bougent, abri, tender charge de charbon. L'avant regarde vers x+.
import numpy as np,sys,os
D=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[D,D+'/bat']
from pieces import FIN,galet;import mobilier as mo
from autos_neuves import loft,h_,sb,PEINT,NOIR,VIT,PHA,ROUG,CHR
from bateaux_neufs import M,LAI,FER,NOI,BLC
from rames_neuves import Caisse,feuille,vitre,ACI
pi=np.pi;ECH=(.80,.88,.95);CHAR=(.13,.135,.15,0);ZR=.75
class T(M):
    """un maillage qui retient aussi comment chaque piece bouge : roue (rayon, 1, x, y) ou bielle (-rayon, poids, bras x, bras y)"""
    def __init__(s):M.__init__(s);s.U=[];s.mv=None
    def add(s,P,N,C,I):
        k=len(P);M.add(s,P,N,C,I);q=s.mv
        if q is None:s.U.append(np.zeros((k,4)))
        elif callable(q):s.U.append(np.array([q(p) for p in np.asarray(P)]))
        else:s.U.append(np.tile(q,(k,1)))
    def fin(s):
        U=np.vstack(s.U).astype(float);P,N,C,I=M.fin(s);r=U[:,0]>0;b=U[:,0]<0;U[r]=np.c_[U[r,0]*ECH[1],np.full(r.sum(),ECH[0]/ECH[1]),U[r,2]*ECH[0],U[r,3]*ECH[1]];U[b]=np.c_[U[b,0]*ECH[1],U[b,1],U[b,2]*ECH[0],U[b,3]*ECH[1]]
        N=N/np.array(ECH);N/=np.maximum(1e-9,np.linalg.norm(N,axis=1))[:,None];return P*np.array(ECH),N,C,I,U
def rx(m,y,z,prof,co,n):
    """un profil [rayon, x] tourne autour d'un axe couche dans le sens de la marche"""
    g=M();g.tour(y,z,prof,co,n);P,N,C,I=g.fin();m.add(P[:,[1,0,2]],N[:,[1,0,2]],C,I)
def rz(m,x,y,s,prof,co,n):
    """le meme autour d'un essieu ; prof : [rayon, z], s : le cote"""
    g=M();g.tour(x,0,prof,co,n);P,N,C,I=g.fin();m.add(np.c_[P[:,0],P[:,2]+y,s*P[:,1]],np.c_[N[:,0],N[:,2],s*N[:,1]],C,I)
def disque(m,x,y,z,r,s,co,n):a=np.arange(n)*2*pi/n;m.add(np.r_[[(x,y,z)],np.c_[x+r*np.cos(a),y+r*np.sin(a),np.full(n,z)]],(0,0,s),co,[[0,i+1,(i+1)%n+1] for i in range(n)])
def roue(m,x,r,s,co,nx,an=None,nr=14,mot=0):
    """une vraie roue de chemin de fer : bandage d'acier, boudin, rayons, contrepoids"""
    m.mv=(r,1,x,r);z=ZR;n=(30 if mot else 22) if nx else 12
    rz(m,x,r,s,[(r*.99-.09,z-.065),(r-.02,z-.065),(r+.028,z-.050),(r+.026,z-.030),(r,z-.018),(r-.012,z+.062),(r-.075,z+.068),(r-.09,z+.02)],ACI,n)
    if not nx:disque(m,x,r,s*(z+.02),r*.93,s,co,n);m.mv=None;return
    g=M();a=np.arange(n+1)*2*pi/n;R=r-.085
    rz(g,x,r,s,[(R-.045,z-.045),(R-.055,z),(R-.045,z+.045),(R+.004,z+.050)],co,n)
    for t in np.arange(nr)*2*pi/nr+.11:c,q=np.cos(t),np.sin(t);g.barre((x+c*r*.16,r+q*r*.16,s*(z+.03)),(x+c*(R-.03),r+q*(R-.03),s*z),.026 if r>.6 else .022,co,5)
    rz(g,x,r,s,[(r*.20,z-.05),(r*.20,z+.05),(r*.15,z+.085),(0,z+.09)],co,14)
    if an is not None:      # le contrepoids, en face de la manivelle
        t=np.linspace(an+pi-.62,an+pi+.62,9);O=np.r_[np.c_[np.cos(t),np.sin(t)]*(R-.02),np.c_[np.cos(t[::-1]),np.sin(t[::-1])]*(R*.66)]+[x,r];k=len(O);g.add(np.c_[O,np.full(k,s*(z+.055))],(0,0,s),co,[q for i in range(8) for q in((i,i+1,k-2-i),(i,k-2-i,k-1-i))])
    P,N,C,I=g.fin();m.add(P,N,C,I);m.mv=None
def lame(m,a,b,h,z,e,co,nx,bouts=1):
    """une bielle : plate, renflee au milieu, tetes rondes"""
    a,b=np.array(a,float),np.array(b,float);d=(b-a)/np.linalg.norm(b-a);n=np.array([-d[1],d[0]]);c=(a+b)/2;Q=np.array([a+n*h*.42,c+n*h*.55,b+n*h*.42,b-n*h*.42,c-n*h*.55,a-n*h*.42]);s=np.sign(z)
    for w,k in((z+s*e,s),(z-s*e,-s)):m.add(np.c_[Q,np.full(6,w)],(0,0,k),co,[[0,1,5],[1,4,5],[1,2,4],[2,3,4]])
    m.add(np.r_[np.c_[Q,np.full(6,z+s*e)],np.c_[Q,np.full(6,z-s*e)]],np.r_[(Q-c)@np.outer(n,n)@np.eye(2)@np.array([[1,0,0],[0,1,0.]]),(Q-c)@np.outer(n,n)@np.array([[1,0,0],[0,1,0.]])],co,[t for i in(0,1,3,4) for t in((i,i+1,i+7),(i,i+7,i+6))])
    if nx and bouts:
        for p in(a,b):rz(m,p[0],p[1],s,[(h*.72,abs(z)-e*1.5),(h*.72,abs(z)+e*1.5),(h*.45,abs(z)+e*2.3),(0,abs(z)+e*2.4)],co,14)
def tampons(m,x,s,nx,y=1.05,co=None):
    n=14 if nx else 6
    for z in(-.87,.87):g=M();g.tour(y,z,[(.13,0),(.13,.10),(.075,.13),(.07,.36),(.22,.38),(.235,.42),(.20,.45),(0,.47)],NOIR,n);P,N,C,I=g.fin();m.add(np.c_[x+s*P[:,1],P[:,0],P[:,2]],np.c_[s*N[:,1],N[:,0],N[:,2]],C,I)
    if nx:m.barre((x,y-.05,0),(x+s*.28,y-.05,0),.05,ACI,6);m.barre((x+s*.26,y-.02,0),(x+s*.30,y-.40,0),.04,ACI,6)
def lanterne(m,x,y,z,s,nx,r=.15,co=NOIR,verre=PHA):
    g=M();n=14 if nx else 6;g.tour(y,z,[(r*.6,-.16),(r,-.12),(r,.08),(r*1.12,.10),(r*1.10,.13)],co,n);g.tour(y,z,[(r,.105),(r*.7,.15),(0,.17)],verre,n);P,N,C,I=g.fin();m.add(np.c_[x+s*P[:,1],P[:,0],P[:,2]],np.c_[s*N[:,1],N[:,0],N[:,2]],C,I)
def liston(m,x0,x1,y0,y1,z,co,nx,e=.03):
    """un filet peint en cadre"""
    if not nx:return
    for s in(-1,1):
        for a,b,c,d in((x0,x1,y0,y0+e),(x0,x1,y1-e,y1),(x0,x0+e,y0,y1),(x1-e,x1,y0,y1)):m.quad((a,c,s*z),(b,c,s*z),(b,d,s*z),(a,d,s*z),co,(0,0,s))
def toit(m,x0,x1,w,y,h,co,nx):
    """un toit en berceau, bords et bouts arrondis"""
    k=13 if nx else 5;A=np.linspace(-pi/2,pi/2,k);X=[(x0,.90,.55),(x0+.05,.97,.82),(x0+.16,1,1),(x1-.16,1,1),(x1-.05,.97,.82),(x1,.90,.55)] if nx else [(x0,1,1),(x1,1,1)]
    P=np.array([[(x,y+h*g*np.cos(a),w*f*np.sin(a)) for a in A] for x,f,g in X]);N=np.array([[(0,np.cos(a)*w,np.sin(a)*h) for a in A] for _ in X]);n=len(X)
    m.add(P.reshape(-1,3),N.reshape(-1,3),co,[t for i in range(n-1) for j in range(k-1) for t in((i*k+j,i*k+j+1,(i+1)*k+j+1),(i*k+j,(i+1)*k+j+1,(i+1)*k+j))])
    for i,s in((0,-1),(n-1,1)):m.add(np.vstack([[(X[i][0],y,0)],P[i]]),(s,0,0),co,[[0,a+1,a+2] for a in range(k-1)])
    for s in(-1,1):m.boite(x0+.05,x1-.05,y-.05,y+.03,*sorted((s*(w-.10),s*w)),sb(co,1.25),0)
def garde(m,x,r,yt,co,cb,nx):
    """le couvre-roue : la grande roue passe au-dessus du tablier sous un capot rond"""
    R=r+.10;h=yt-.02-r
    if R<=h+.03:return
    a0=np.arcsin(np.clip(h/R,-1,1));A=np.linspace(a0,pi-a0,13 if nx else 6);Q=np.c_[x+R*np.cos(A),r+R*np.sin(A)];k=len(A)
    for s in(1,-1):
        z0,z1=s*.45,s*.90;m.add(np.r_[np.c_[Q,np.full(k,z0)],np.c_[Q,np.full(k,z1)]],np.r_[np.c_[np.cos(A),np.sin(A),0*A],np.c_[np.cos(A),np.sin(A),0*A]],co,[t for i in range(k-1) for t in((i,i+1,k+i+1),(i,k+i+1,k+i))]);m.add(np.r_[[(x,yt-.02,z1)],np.c_[Q,np.full(k,z1)]],(0,0,s),co,[[0,i+1,i+2] for i in range(k-1)])
        if nx:[m.barre((*a,z1),(*b,z1),.022,cb,5) for a,b in zip(Q[:-1],Q[1:])]
def charbon(m,x0,x1,w,y,h,nx):
    r=np.random.default_rng(3);n=9 if nx else 4;k=9 if nx else 5;X=np.linspace(x0,x1,n);Z=np.linspace(-1,1,k);G=np.array([[(x+r.uniform(-.05,.05)*(0<i<n-1),y+h*(np.sin(pi*(i+.35)/(n-.3))**.6)*np.sqrt(max(0,1-z*z*.92))+r.uniform(-.04,.05)*(0<i<n-1),z*w) for z in Z] for i,x in enumerate(X)])
    P=G.reshape(-1,3);I=[t for i in range(n-1) for j in range(k-1) for t in((i*k+j,i*k+j+1,(i+1)*k+j+1),(i*k+j,(i+1)*k+j+1,(i+1)*k+j))];m.add(P,(0,1,0),CHAR,I)
    if nx:
        for _ in range(34):t,z=r.uniform(.08,.92),r.uniform(-.75,.75);a=r.uniform(.07,.13);mo.boule(m,x0+(x1-x0)*t,y+h*np.sin(pi*t)**.6*np.sqrt(1-z*z)-a*.7,z*w,a,a*1.7,sb(CHAR,r.uniform(.8,1.5)),5)
def vapeur(m,nx,q):
    n=30 if nx else 12;Lr=q['L'];E=.47;x1=Lr/2-E;x0=-Lr/2+E;Lt=q.get('Lt',0);xl=x0+Lt+(.35 if Lt else 0);c1=h_(q['c1']) if q['c1']!='L' else PEINT;cb=h_(q.get('cb','#d9ab4a'));cr=h_(q.get('cr','#a8352a'));cn=h_(q.get('cn','#24262b'));cf=h_(q.get('cf','#2b2d32'));cc=h_(q['cc']) if q.get('cc') else c1
    rb,yb,Dm=q['rb'],q['yb'],q['D'];R=Dm/2;a,b,c=q['ess'];ra,rc=q.get('da',.9)/2,q.get('dc',1.1)/2;lc=q.get('lc',2.0);bk=q.get('bk',0);yt=q.get('yt',1.35);xc0=xl+bk;xc1=xc0+lc;xf=x1-q.get('pf',.75);sb_=q.get('fumee',1.7)
    # ---- les essieux
    A=[x1-q.get('av',1.0)-i*q.get('ea',1.95) for i in range(a)];X=A[-1]-(ra+R+.34) if a else x1-q.get('av0',2.1);fin=xl+(.75+rc if c else max(R+.15,q.get('ar',1.0)));cl=c*2*rc+(c-1)*.25*(c>0)
    dern=fin+(cl-rc*2+rc+R+.30 if c else 0);sp=(X-dern)/max(1,b-1);sp=min(max(sp,Dm+.07),q.get('sp',Dm+.42));Dv=[X-i*sp for i in range(b)]
    if q.get('dmot'):Dv=[xl+q['dmot']]
    if q.get('mal'):Dv=[x-(q['mal'] if i>=b//2 else 0) for i,x in enumerate(Dv)]
    C_=[Dv[-1]-(R+rc+.30)-i*(2*rc+.25) for i in range(c)]
    pr=q.get('prin',1 if b>=3 else 0);cy=q.get('xcyl',(A[0]+A[1])/2 if a>1 else (A[0]-ra-.55 if a and X-0>0 and A[0]-X>1.7 else x1-1.0) if a else x1-1.05);RC=min(.33,R*.46)
    if q.get('dmot'):cy=Dv[0]+3.0;C_=[]
    if Dv[pr]>cy-2.0 and pr+1<b:pr+=1
    for s in(1,-1):
        an=.55+(0 if s>0 else pi/2)
        for x in A:roue(m,x,ra,s,cr,nx,nr=10)
        for x in C_:roue(m,x,rc,s,cr,nx,nr=10)
        for x in Dv:roue(m,x,R,s,cr,nx,an,16 if R>.8 else 12,1)
    if nx:
        for x,r in[(x,ra) for x in A]+[(x,R) for x in Dv]+[(x,rc) for x in C_]:m.mv=(r,1,x,r);m.barre((x,r,-ZR),(x,r,ZR),.08,FER,7);m.mv=None
    for s in(1,-1):
        an=.55+(0 if s>0 else pi/2);bx,by=RC*np.cos(an),RC*np.sin(an);zc=1.16
        def bielles(Dv,pr,cy,rcy=q.get('rcy',.30)):
            yc=R;m.mv=(-R,1,bx,by)
            for i in range(len(Dv)-1):lame(m,(Dv[i]+bx,R+by),(Dv[i+1]+bx,R+by),.13,s*.93,.03,ACI,nx)
            xk=cy-.95;xp=Dv[pr]
            if nx:
                for x in Dv:m.mv=(R,1,x,R);rz(m,x+bx,R+by,s,[(.07,.80),(.07,1.05),(0,1.06)],ACI,8)
            m.mv=lambda p:(-R,float(np.clip((xk-p[0])/max(.3,xk-xp-bx),0,1)),bx,by);lame(m,(xk,yc),(xp+bx,R+by),.17,s*1.06,.035,ACI,nx)
            m.mv=(-R,0,bx,by);m.boite(xk-.14,xk+.14,yc-.15,yc+.17,1.02 if s>0 else -1.18,1.18 if s>0 else -1.02,ACI,.03 if nx else 0);m.barre((xk,yc,s*1.10),(cy-.35,yc,s*1.10),.035,ACI,7 if nx else 3);m.mv=None
            # le cylindre, son enveloppe et ses glissieres
            z_=s*1.12;rx(m,yc,z_,[(0,cy-.52),(rcy*.75,cy-.50),(rcy,cy-.42),(rcy,cy+.42),(rcy*.75,cy+.50),(0,cy+.52)],c1 if q.get('cylc') else cn,16 if nx else 8)
            if nx:[rx(m,yc,z_,[(rcy,x-.03),(rcy+.02,x-.02),(rcy+.02,x+.02),(rcy,x+.03)],cb,16) for x in(cy-.38,cy+.38)];rx(m,yc+rcy+.13,s*1.08,[(0,cy-.50),(.15,cy-.46),(.15,cy+.46),(0,cy+.50)],cn,12);m.barre((cy,yc+rcy+.15,s*1.05),(cy+.05,yb-rb*.35,s*rb*.82),.09,cn,8)
            for d in(-.20,.20):m.barre((cy-.48,yc+d,s*1.10),(xk-.75,yc+d,s*1.10),.03,FER,5 if nx else 3)
            if nx:m.boite(xk-.85,xk-.72,yc-.35,yt-.1,*sorted((s*.95,s*1.2)),cf,.03);m.barre((xk-.78,yc+.42,s*1.2),(xp+bx+.1,R+by+.05,s*1.2),.025,ACI,5) if 0 else 0
        if q.get('mal'):k=b//2;bielles(Dv[:k],min(1,k-1),cy,.36);bielles(Dv[k:],k-1,Dv[k]+1.55+R*.2)
        elif q.get('garratt'):pass
        else:bielles(Dv,pr,cy)
    # ---- le chassis, le tablier et l'avant
    for s in(1,-1):m.boite(xl+.1,x1-.1,.72,yt-.12,*sorted((s*.52,s*.60)),cf,0)
    ct=h_(q['ct']) if q.get('ct') else cf
    c_t=Caisse(xc1-.1,x1,1.36,(.35,.45,0),None,5 if nx else 2);c_t.anneau(m,[(-.03,yt-.13),(0,yt-.12),(0,yt-.01),(-.03,yt)],ct);c_t.dessus(m,-.03,yt,sb(ct,1.15));c_t.dessus(m,-.03,yt-.13,NOIR,-1)
    if nx:c_t.anneau(m,[(.008,yt-.09),(.008,yt-.05)],cb)
    tr=h_(q.get('trav','#c23a2c'));galet(m,x1-.10,x1+.06,.80,1.30,-1.30,1.30,tr,.06,3 if nx else 1);tampons(m,x1+.04,1,nx)
    for z in(-.80,.80):lanterne(m,x1-.05,yt+.20,z,1,nx,.14,LAI if q['an']<1920 else cn)
    if nx:
        for s in(-1,1):
            for y in(.55,.95):m.boite(x1-.55,x1-.25,y,y+.05,*sorted((s*1.02,s*1.30)),cf,.02)
            m.barre((x1-.40,.55,s*1.05),(x1-.40,yt,s*1.05),.025,cf,5)
    [garde(m,x,R,yt,c1,cb,nx) for x in Dv]
    if c and 2*rc>yt-.08:[garde(m,x,rc,yt,c1,cb,nx) for x in C_]
    # ---- la chaudiere
    xb0=xc1-.05;xb1=xf-sb_
    if not q.get('car'):
        rx(m,yb,0,[(rb*1.0,xb0),(rb,xb1)],c1,n);rx(m,yb,0,[(rb+.025,xb1-.02),(rb+.03,xb1),(rb+.03,xf-.10),(rb+.0,xf-.02),(rb-.05,xf)],cn,n)
        rx(m,yb,0,[(rb-.02,xf-.01),(rb-.05,xf+.02),(rb*.80,xf+.05),(rb*.76,xf+.10),(rb*.55,xf+.17),(rb*.25,xf+.21),(0,xf+.22)],cn,n)
        if nx:
            rx(m,yb,0,[(.16,xf+.19),(.15,xf+.25),(.05,xf+.28),(0,xf+.29)],LAI if q['an']<1925 else ACI,12);[m.barre((xf+.10,yb+d,-rb*.72),(xf+.17,yb+d,rb*.05),.025,cn,5) for d in(-.22,.22)]
            [m.barre((xf+.22+.05,yb,0),(xf+.27,yb+.26*np.sin(t),.26*np.cos(t)),.018,ACI,4) for t in(.7,2.4)]
            for t in np.arange(12)*2*pi/12:mo.boule(m,xf+.06,yb+rb*.87*np.sin(t)-.03,rb*.87*np.cos(t),.03,.06,sb(cn,1.6),5)
        k=max(2,int(round((xb1-xb0)/1.5)));[rx(m,yb,0,[(rb+.002,x-.045),(rb+.016,x-.035),(rb+.016,x+.035),(rb+.002,x+.045)],cb,n) for x in np.linspace(xb0+.35,xb1-.04,k+1 if nx else 2)]
        # le foyer, carre et rond
        if q.get('foy',1):lf=min(2.4,(xb1-xb0)*.35);loft(m,[(xb0,rb*.93,yt+.0,yb+rb*1.0,.85),(xb0+lf-.08,rb*.93,yt,yb+rb*1.0,.85),(xb0+lf,rb*.88,yt,yb+rb*.97,.85)],c1,5 if nx else 2)
        ch=q['ch'];rc_=q.get('rc',.24);xch=xf-sb_*.52;cc_=[(rc_+.17,yb+rb-.10),(rc_+.05,yb+rb+.06),(rc_,yb+rb+.16),(rc_*.96,ch-.24)]
        # la cheminee : fut, couronne evasee
        m.tour(xch,0,cc_,cn,20 if nx else 9)
        if q.get('kor',1):m.tour(xch,0,[(rc_*.97,ch-.25),(rc_*1.05,ch-.20),(rc_*1.36,ch-.07),(rc_*1.36,ch-.02),(rc_*1.22,ch),(rc_*.85,ch-.01),(rc_*.8,ch-.2)],LAI if q['an']<1925 else cn,20 if nx else 9)
        else:m.tour(xch,0,[(rc_*.96,ch-.25),(rc_*1.12,ch-.08),(rc_*1.12,ch-.02),(rc_*.9,ch),(rc_*.8,ch-.2)],cn,20 if nx else 9)
        m.tour(xch,0,[(rc_*.85,ch-.03),(0,ch-.04)],(.05,.05,.06,0),12)
        q['_chem']=(xch,ch)
        # domes, sablieres, soupapes, sifflet
        do=q.get('dom',[(.55,.34,.62,1)]);hh=yb+rb
        for f,r,h,l in do:
            x=xb0+(xb1-xb0)*f;co=LAI if l==1 else c1 if l==0 else cn;h=min(h,3.98/1.0-hh) if hh+h>4.15 else h
            if l==3:loft(m,[(x-.85,.05,hh-.15,hh+h*.6,.8),(x-.65,r,hh-.15,hh+h,.8),(x+.65,r,hh-.15,hh+h,.8),(x+.85,.05,hh-.15,hh+h*.6,.8)],c1,4 if nx else 2);continue
            m.tour(x,0,[(r+.12,hh-.13),(r+.03,hh-.02),(r,hh+.10),(r,hh+h*.55),(r*.93,hh+h*.76),(r*.70,hh+h*.92),(r*.35,hh+h*.99),(0,hh+h)],co,20 if nx else 9)
            if nx and l!=1:m.tour(x,0,[(r+.01,hh+h*.18),(r+.018,hh+h*.22),(r+.01,hh+h*.26)],cb,20)
        if nx:
            for z in(-.16,.16):m.tour(xb0+.55,z,[(.075,hh-.05),(.075,hh+.20),(.10,hh+.22),(.05,hh+.30),(0,hh+.32)],LAI,10)
            m.tour(xb0+.22,-.32,[(.04,hh-.1),(.04,hh+.22),(.07,hh+.24),(.07,hh+.40),(0,hh+.44)],LAI,9)
        # mains courantes, tuyaux, pompe a air
        for s in(1,-1):
            y=yb+rb*.42;z=s*(np.sqrt(rb*rb-(rb*.42)**2)+.10);m.barre((xb0+.1,y,z),(xf-.15,y,z),.022,ACI if q['an']>1910 else LAI,6 if nx else 3)
            if nx:
                [m.barre((x,y,z-s*.12),(x,y,z),.03,ACI,5) for x in np.linspace(xb0+.4,xf-.4,5)]
                m.barre((xb0+.1,yb-rb*.30,s*(rb+.03)),(xb1,yb-rb*.30,s*(rb+.03)),.035,cn if q['an']>1910 else sb(LAI,.9),6)
        if nx and q['an']>1885:
            xp=xb0+(xb1-xb0)*.72;g=M();z=rb+.20;g.tour(xp,z,[(.0,yt+.05),(.15,yt+.07),(.15,yt+.40),(.08,yt+.44),(.08,yt+.52),(.15,yt+.56),(.15,yt+.90),(0,yt+.95)],cn,12);m.add(*g.fin())
        if q.get('ecr'):      # les pare-fumee
            t=q['ecr'];xa,xz=(xf-1.45,xf+.42) if t==1 else (xf-1.55,xf+.10)
            for s in(1,-1):
                y0,y1=(yt+.02,yb+rb*.62) if t==1 else (yb+.05,yb+rb*.98);P=[(xa,y0),(xz-.10,y0),(xz,y0+.18),(xz-.18,y1-.10),(xz-.38,y1),(xa+.14,y1),(xa,y1-.14)];k=len(P);z=s*1.38 if t==1 else s*(rb+.34)
                for e,d in((.02,1),(-.02,-1)):m.add([(*p,z+s*e-s*.10*max(0,(p[1]-y0)/(y1-y0))**2) for p in P],(0,0,s*d),c1 if q.get('ecrc') else cn,[[0,i,i+1] for i in range(1,k-1)])
                if nx:[m.barre((x,y1-.35,z),(x,y1-.35,s*rb*.75),.02,FER,4) for x in(xa+.3,xz-.6)];m.barre((xa+.1,y0+(y1-y0)*.55,z+s*.05),(xz-.25,y0+(y1-y0)*.55,z+s*.05),.018,ACI,5)
        if q.get('lat'):      # les caisses a eau
            f,h=q['lat'];xa=xc1-.02;xz=xc1+(xf-xc1)*f
            for s in(1,-1):loft(m,[(xa,.30,yt+.01,h,.35),(xz-.12,.30,yt+.01,h,.35),(xz,.24,yt+.05,h-.06,.5)],cc,4 if nx else 2);m.P[-1][:,2]+=0
            # decaler chaque caisse sur son cote
            i=-6
            for j,s in zip(range(3),(1,1,1)):m.P[i+j][:,2]+=1.07
            for j in range(3):m.P[-3+j][:,2]-=1.07
            liston(m,xa+.12,xz-.22,yt+.14,h-.14,1.378,cb,nx)
            if nx:[m.tour(xz-.45,s*1.07,[(.17,h-.02),(.17,h+.06),(.12,h+.10),(0,h+.11)],cn,12) for s in(1,-1)]
    else:      # une robe lisse, d'un bout a l'autre
        H=q['ch'];w=1.36;t=q.get('nezl',2.4);S=[]
        for u in(0,.04,.12,.28,.5,.75,1.):
            e=np.sqrt(1-(1-u)**2);S.append((x1-.02-t*u,w*(.30+.70*e),yt-.45*e-.05,yt+.35+(H-yt-.35)*(.30+.70*e),.80))
        S=S[::-1];S=[(xc1+.05,w,yt-.50,H,.80)]+S;loft(m,S,c1,6 if nx else 2)
        ban=h_(q.get('bande','#e9e2cc'))
        for s in(1,-1):
            for y,h in((yt+.42,.10),(yt+.60,.05)):
                Q=[(xc1+.05,w)]+[(x,W_) for x,W_,*_ in S[1:]];P=[(x,yy,s*(z+.012)) for x,z in Q[:-1] for yy in(y,y+h)];m.add(P,(0,0,s),ban,[t for i in range(len(P)//2-1) for t in((2*i,2*i+1,2*i+3),(2*i,2*i+3,2*i+2))])
        rx(m,yb,0,[(rb*.62,x1-.62),(rb*.60,x1-.34),(rb*.4,x1-.20),(0,x1-.14)],cn,n);q['_chem']=(xf-sb_*.52-.3,H+.05)
        X_=q['_chem'][0];loft(m,[(X_-1.0,.10,H-.2,H+.02,.8),(X_-.5,.30,H-.2,H+.10,.8),(X_+.35,.30,H-.2,H+.10,.8),(X_+.8,.12,H-.3,H-.02,.8)],cn,4 if nx else 2)
        lanterne(m,x1-.20,yb+rb*.35,0,1,nx,.20,ACI)
        if nx:[m.boite(xc1+.9+i*.42,xc1+1.2+i*.42,yt+.95,yt+1.02,*sorted((s*1.33,s*1.375)),cn,0) for s in(1,-1) for i in range(int((xf-sb_-xc1-1)/.42))]
        m.boite(xf-.2,xf+.1,ch0-.1,ch0,-.1,.1,cn,0) if (ch0:=0) else 0
    # ---- l'abri
    hc=q.get('hc',3.35);w=1.42;ca=Caisse(xc0,xc1,w,(.12,.16,0),(.12,.16,0),4 if nx else 2)
    ca.anneau(m,[(0,yt-.25),(0,hc)],cc);ca.dessus(m,-.05,yt-.24,NOIR,-1)
    toit(m,xc0-q.get('deb',.25),xc1+.15,w+.07,hc,q.get('ht',.42),h_(q.get('ctt','#2a2c31')),nx)
    v0,v1=hc-.95,hc-.22;k=q.get('fc',2 if lc>1.9 else 1);l=(lc-.35)/k
    for s in(1,-1):
        for i in range(k):
            a_,b_=xc0+.17+i*l+.05,xc0+.17+(i+1)*l-.05
            if nx:vitre(m,a_-.05,b_+.05,v0-.05,v1+.05,w,cb if q['an']<1925 else ACI,s,.010,.14)
            vitre(m,a_,b_,v0,v1,w,VIT,s,.022,.11,nx)
        if nx:
            m.barre((xc0-.02,yt+.1,s*(w+.03)),(xc0-.02,hc-.5,s*(w+.03)),.022,LAI if q['an']<1925 else ACI,6)
            for y in(.45,.80,1.10):m.boite(xc0+.05,xc0+.45,y,y+.05,*sorted((s*1.10,s*1.38)),cf,.02)
            m.barre((xc0+.08,.45,s*1.30),(xc0+.08,yt-.1,s*1.30),.022,cf,5);m.barre((xc0+.42,.45,s*1.30),(xc0+.42,yt-.1,s*1.30),.022,cf,5)
            p=(xc0+xc1)/2;vitre(m,p-.36,p+.36,yt+.40,yt+.62,w,LAI,s,.012,.05);vitre(m,p-.32,p+.32,yt+.44,yt+.58,w,h_('#a8352a'),s,.020,.04)
    liston(m,xc0+.14,xc1-.14,yt-.12,v0-.14,w+.012,cb,nx)
    for z in(-1,1):
        if hc-.2>yb+.2:feuille(m,ca,1,*sorted((z*.72,z*1.18)),max(v0,yb+.1),v1,VIT,.02,3)
    feuille(m,ca,-1,-.95,.95,yt+.35 if Lt else v0,v1,NOI if Lt else VIT,.02,5)
    if bk:      # la soute derriere l'abri
        cs=Caisse(xl,xc0+.05,w-.04,None,(.18,.25,0),4 if nx else 2);y=hc-1.05;cs.anneau(m,[(0,yt-.25),(0,y)],cc);cs.anneau(m,[(0,y),(.03,y+.02),(.03,y+.06),(-.02,y+.08)],cb);cs.dessus(m,-.05,y,NOIR);cs.dessus(m,-.05,yt-.24,NOIR,-1);charbon(m,xl+.12,xc0,1.0,y,.40,nx);liston(m,xl+.24,xc0-.06,yt-.10,y-.12,w-.028,cb,nx)
    if not Lt:galet(m,xl-.06,xl+.10,.80,1.30,-1.30,1.30,tr,.06,3 if nx else 1);tampons(m,xl-.04,-1,nx);[lanterne(m,xl+.05,yt+.25,z,-1,nx,.13,cn,ROUG) for z in(-.95,.95)]
    # ---- le tender
    if Lt:
        xa,xz=x0,x0+Lt-.08;ht=q.get('hte',2.85);te=q.get('te',3);rt=q.get('rt',.5);ctd=c1 if not q.get('ctd') else h_(q['ctd'])
        cd=Caisse(xa+.10,xz,1.40,(.22,.28,0),(.22,.28,0),5 if nx else 2);cd.anneau(m,[(0,1.28),(0,ht-.10),(.05,ht-.04),(.05,ht),(0,ht+.03),(-.06,ht)] if nx else [(0,1.28),(0,ht)],ctd);cd.dessus(m,-.06,ht-.02,cn);cd.dessus(m,0,1.29,NOIR,-1)
        m.boite(xa,xz+.05,1.02,1.28,-1.28,1.28,cf,.05 if nx else 0);charbon(m,xa+(xz-xa)*.36,xz-.15,1.16,ht-.03,.52,nx)
        [liston(m,xa+.40,xz-.32,1.28+d,ht-.10-d,1.412,cb,nx,.03-.012*(d>.2)) for d in((.12,.22) if q['an']<1935 else (.16,))]
        if te>=4:P=[xa+.28+rt+f*(xz-xa-.56-2*rt) for f in((0,.27,.73,1) if te==4 else np.linspace(0,1,te))]
        else:P=[xa+.35+rt+f*(xz-xa-.7-2*rt) for f in np.linspace(0,1,te)]
        for x in P:
            for s in(1,-1):
                roue(m,x,rt,s,cr if not q.get('crt') else h_(q['crt']),nx,nr=10)
                if nx:m.boite(x-.13,x+.13,rt-.14,rt+.16,*sorted((s*.86,s*1.02)),cf,.03);m.barre((x-.42,rt+.36,s*.95),(x+.42,rt+.36,s*.95),.045,FER,5);m.barre((x-.28,rt+.28,s*.95),(x+.28,rt+.28,s*.95),.045,FER,5)
        for s in(1,-1):m.boite(P[0]-rt*.6,P[-1]+rt*.6,rt+.22,rt+.56,*sorted((s*.88,s*.96)),cf,0)
        galet(m,xa-.06,xa+.10,.80,1.30,-1.30,1.30,tr,.06,3 if nx else 1);tampons(m,xa-.04,-1,nx);[lanterne(m,xa+.05,1.62,z,-1,nx,.13,cn,ROUG) for z in(-.95,.95)]
        if nx:
            m.tour(xa+.9,0,[(.32,ht-.02),(.32,ht+.10),(.24,ht+.15),(0,ht+.16)],cn,16);[m.barre((xa+.02,1.3,z),(xa+.02,ht+.25,z),.022,FER,5) for z in(.55,.95)];[m.barre((xa+.02,y,.55),(xa+.02,y,.95),.018,FER,4) for y in np.arange(1.5,ht+.1,.28)]
            for s in(1,-1):p=(xa+xz)/2;m.barre((xz-.02,1.4,s*1.42),(xz-.02,ht-.1,s*1.42),.022,LAI if q['an']<1925 else ACI,6);m.boite(xz-.42,xz-.02,.72,.77,*sorted((s*1.1,s*1.36)),cf,.02)
        m.boite(xz-.02,xl+.12,1.18,1.30,-1.1,1.1,cf,0)
def garratt(m,nx,q):
    """une chaudiere portee par deux trains moteurs : l'eau devant, l'abri au milieu, le charbon et l'eau derriere"""
    n=30 if nx else 12;c1=h_('#2b5a44');cb=h_('#d9ab4a');cr=h_('#a8352a');cn=h_('#26282d');cf=h_('#2a2d33');R=.74;ra=.44;RC=.30;yt=1.72;E=.47;x1=q['L']/2-E;tr=h_('#c23a2c')
    for d in(1,-1):      # les deux trains moteurs, dos a dos
        X=[4.15+i*1.62 for i in range(4)];A=[X[-1]+1.95];B_=[X[0]-1.35];cy=A[0]+.10;f=lambda x:d*x
        for s in(1,-1):
            an=.55+(0 if s>0 else pi/2)+(0 if d>0 else .9);bx,by=RC*np.cos(an),RC*np.sin(an)
            for x in A+B_:roue(m,f(x),ra,s,cr,nx,nr=10)
            for x in X:roue(m,f(x),R,s,cr,nx,an,13,1)
            m.mv=(-R,1,bx,by)
            for i in range(3):a_,b_=sorted((f(X[i]),f(X[i+1])));lame(m,(a_+bx,R+by),(b_+bx,R+by),.13,s*.93,.03,ACI,nx)
            xk=cy-1.10;xp=f(X[2]);K=f(xk)
            m.mv=lambda p,K=K,xp=xp,bx=bx,by=by:(-R,float(np.clip((K-p[0])/(K-xp-bx),0,1)),bx,by)
            P,Q=((K,R),(xp+bx,R+by));P,Q=(P,Q) if P[0]>Q[0] else (Q,P);lame(m,P,Q,.17,s*1.06,.035,ACI,nx)
            m.mv=(-R,0,bx,by);m.boite(K-.14,K+.14,R-.15,R+.17,1.02 if s>0 else -1.18,1.18 if s>0 else -1.02,ACI,.03 if nx else 0);m.barre((K,R,s*1.10),(f(cy-.35),R,s*1.10),.035,ACI,7 if nx else 3);m.mv=None
            rx(m,R+.10,s*1.14,[(0,f(cy)-.52),(.24,f(cy)-.50),(.32,f(cy)-.42),(.32,f(cy)+.42),(.24,f(cy)+.50),(0,f(cy)+.52)],cn,16 if nx else 8)
            if nx:[rx(m,R+.10,s*1.14,[(.32,f(cy)+u-.03),(.34,f(cy)+u-.02),(.34,f(cy)+u+.02),(.32,f(cy)+u+.03)],cb,16) for u in(-.38,.38)];rx(m,R+.60,s*1.10,[(0,f(cy)-.50),(.15,f(cy)-.46),(.15,f(cy)+.46),(0,f(cy)+.50)],cn,12)
            [m.barre((f(cy-.48),R+u,s*1.10),(f(xk-.75),R+u,s*1.10),.03,FER,5 if nx else 3) for u in(-.20,.20)]
        if nx:
            for x,r in[(x,ra) for x in A+B_]+[(x,R) for x in X]:m.mv=(r,1,f(x),r);m.barre((f(x),r,-ZR),(f(x),r,ZR),.08,FER,7);m.mv=None
        a_,b_=sorted((f(2.2),f(x1-.05)))
        for s in(1,-1):m.boite(a_,b_,.86,yt-.12,*sorted((s*.52,s*.60)),cf,0)
        c=Caisse(a_,b_,1.34,(.35,.45,0) if d>0 else None,None if d>0 else (.35,.45,0),5 if nx else 2);c.anneau(m,[(-.03,yt-.13),(0,yt-.12),(0,yt-.01),(-.03,yt)],cf);c.dessus(m,-.03,yt,sb(cf,1.15));c.dessus(m,-.03,yt-.13,NOIR,-1)
        if nx:c.anneau(m,[(.008,yt-.09),(.008,yt-.05)],cb)
        # la caisse a eau, bombee ; derriere, le charbon par-dessus
        u0,u1=sorted((f(4.35 if d>0 else 3.55),f(x1-.50)));ht=3.25 if d>0 else 2.80;c=Caisse(u0,u1,1.32,(.55,.55,.10),(.55,.55,.10),6 if nx else 2);c.anneau(m,[(0,yt),(0,ht-.22),(-.05,ht-.08),(-.20,ht)] if nx else [(0,yt),(0,ht)],c1);c.dessus(m,-.20 if nx else 0,ht,sb(c1,1.05))
        for y in(yt+.16,ht-.34):nx and c.anneau(m,[(.002,y-.03),(.014,y-.02),(.014,y+.02),(.002,y+.03)],cb)
        if d>0:nx and [m.tour(x,0,[(.30,ht-.02),(.30,ht+.10),(.22,ht+.15),(0,ht+.16)],cn,16) for x in(6.2,9.2)]
        else:c=Caisse(u0+.55,u1-.30,1.16,(.2,.25,0),(.2,.25,0),4 if nx else 1);c.anneau(m,[(0,ht-.05),(0,ht+.42),(.04,ht+.46),(.04,ht+.52),(-.03,ht+.52)],c1);charbon(m,u0+.65,u1-.40,1.10,ht+.40,.50,nx)
        galet(m,*sorted((f(x1-.10),f(x1+.06))),.80,1.30,-1.30,1.30,tr,.06,3 if nx else 1);tampons(m,f(x1+.04),d,nx);[lanterne(m,f(x1-.05),yt+.20,z,d,nx,.14,cn,PHA if d>0 else ROUG) for z in(-.80,.80)]
        if nx:
            for s in(-1,1):
                [m.boite(*sorted((f(x1-.55),f(x1-.25))),y,y+.05,*sorted((s*1.02,s*1.30)),cf,.02) for y in(.55,.95)];m.barre((f(x1-.40),.55,s*1.05),(f(x1-.40),yt,s*1.05),.025,cf,5)
                m.barre((f(4.6 if d>0 else 3.9),yt+.95,s*1.37),(f(x1-1.2),yt+.95,s*1.37),.020,ACI,5)
        mo.boule(m,f(2.72),yt-.28,0,.42,.34,cf,14 if nx else 6)      # le pivot
    # le berceau, la chaudiere et l'abri
    for s in(1,-1):m.boite(-3.1,3.6,yt+.02,yt+.34,*sorted((s*.62,s*.74)),cf,.03 if nx else 0)
    rb,yb=.98,2.86;x0,xf=-1.25,3.95
    rx(m,yb,0,[(rb,x0),(rb,xf-1.1)],c1,n);rx(m,yb,0,[(rb+.025,xf-1.12),(rb+.03,xf-1.1),(rb+.03,xf-.10),(rb,xf-.02),(rb*.80,xf+.05),(rb*.55,xf+.12),(rb*.25,xf+.16),(0,xf+.17)],cn,n)
    [rx(m,yb,0,[(rb+.002,x-.045),(rb+.016,x-.035),(rb+.016,x+.035),(rb+.002,x+.045)],cb,n) for x in np.linspace(x0+.35,xf-1.15,4 if nx else 2)];loft(m,[(x0,rb*.93,yt+.30,yb+rb,.85),(x0+1.7,rb*.93,yt+.30,yb+rb,.85),(x0+1.78,rb*.88,yt+.32,yb+rb*.97,.85)],c1,5 if nx else 2)
    ch=4.25;xc=xf-.55;m.tour(xc,0,[(.42,yb+rb-.10),(.33,yb+rb+.06),(.29,yb+rb+.14),(.30,ch-.05),(.33,ch),(.24,ch),(.22,ch-.15)],cn,20 if nx else 9);m.tour(xc,0,[(.24,ch-.04),(0,ch-.05)],(.05,.05,.06,0),12);q['_chem']=(xc,ch)
    for x in(.75,1.95):m.tour(x,0,[(.46,yb+rb-.13),(.37,yb+rb-.02),(.34,yb+rb+.10),(.30,yb+rb+.24),(.16,yb+rb+.33),(0,yb+rb+.35)],c1,20 if nx else 9)
    if nx:
        for s in(1,-1):m.barre((x0+.1,yb+.42,s*1.0),(xf-.15,yb+.42,s*1.0),.022,ACI,6);[m.barre((x,yb+.42,s*.88),(x,yb+.42,s*1.0),.03,ACI,5) for x in np.linspace(x0+.4,xf-.4,5)];m.barre((x0+.1,yb-.32,s*(rb+.03)),(xf-1.1,yb-.32,s*(rb+.03)),.035,cn,6)
    hc=3.72;w=1.42;a_,b_=-3.10,-1.10;c=Caisse(a_,b_,w,(.12,.16,0),(.12,.16,0),4 if nx else 2);c.anneau(m,[(0,yt-.10),(0,hc)],c1);c.dessus(m,-.05,yt-.09,NOIR,-1);toit(m,a_-.25,b_+.15,w+.07,hc,.42,h_('#2a2c31'),nx)
    for s in(1,-1):
        for i in(0,1):u=a_+.22+i*.86;nx and vitre(m,u-.05,u+.75,hc-1.0,hc-.17,w,ACI,s,.010,.14);vitre(m,u,u+.70,hc-.95,hc-.22,w,VIT,s,.022,.11,nx)
        if nx:p=(a_+b_)/2;vitre(m,p-.36,p+.36,yt+.40,yt+.62,w,LAI,s,.012,.05);vitre(m,p-.32,p+.32,yt+.44,yt+.58,w,h_('#a8352a'),s,.020,.04);m.barre((a_-.02,yt+.1,s*(w+.03)),(a_-.02,hc-.5,s*(w+.03)),.022,ACI,6)
    liston(m,a_+.14,b_-.14,yt+.06,hc-1.14,w+.012,cb,nx);[feuille(m,c,k,*sorted((z*.72,z*1.18)),yb+.1,hc-.22,VIT,.02,3) for z in(-1,1) for k in(1,-1)]
V={}
def v(k,L,ess,D,rb,yb,ch,an,**q):V[k]=dict(L=L,ess=ess,D=D,rb=rb,yb=yb,ch=ch,an=an,**q)
VERT='#2f5b40';VSNCF='#24493a';NR='#26282d'
v('crampton',14.4,(2,1,0),2.10,.62,1.72,3.90,1850,Lt=4.9,te=3,c1='#2e6b45',cr='#a8352a',da=1.22,ea=1.75,av=.85,lc=1.5,hc=3.05,ht=.25,yt=1.18,fumee=1.0,dom=[(.62,.30,.55,1)],rc=.20,cylc=1,dmot=1.75,hte=2.35,rt=.55,pf=.45,fc=1)
v('bourb',15.6,(0,3,0),1.30,.70,1.95,3.95,1855,Lt=5.6,te=3,c1='#2b2f36',cb='#d9ab4a',lc=1.4,hc=3.10,ht=.28,yt=1.28,fumee=1.1,dom=[(.60,.36,.70,1)],rc=.22,av0=2.45,sp=1.85,hte=2.45,rt=.60,fc=1)
v('ta030',11.6,(0,3,0),1.45,.72,2.05,4.05,1880,c1='#7a3b2c',cb='#e2c06a',lc=1.7,bk=1.1,hc=3.30,yt=1.38,fumee=1.2,dom=[(.55,.34,.62,1)],lat=(.62,2.45),av0=2.3,ar=1.3)
v('for120',15.6,(1,2,0),2.0,.70,2.15,4.10,1880,Lt=5.7,te=3,c1='#2f5b40',lc=1.5,hc=3.35,yt=1.45,da=1.25,fumee=1.1,dom=[(.50,.36,.70,1)],av=1.35,sp=2.35,ar=1.3,rt=.60,fc=1)
v('v220',17.1,(2,2,0),2.10,.74,2.25,4.05,1885,Lt=6.2,te=3,c1='#6b4a2c',cb='#e2c06a',cr='#6b4a2c',lc=1.6,hc=3.45,yt=1.42,da=1.0,fumee=1.3,dom=[(.48,.36,.66,1)],sp=2.65,ar=1.25,rt=.60,fc=1)
v('t020',6.9,(0,2,0),.95,.52,1.62,3.05,1885,c1='L',lc=1.5,bk=.0,hc=2.90,ht=.28,yt=1.12,fumee=.8,dom=[(.55,.24,.42,1)],rc=.15,lat=(.62,1.85),av0=1.75,ar=1.0,rcy=.22,fc=1,pf=.4)
v('t222',13.2,(2,2,1),1.65,.72,2.15,4.05,1889,c1='#3a5f7c',cb='#e2c06a',cr='#3a5f7c',lc=1.8,bk=1.4,hc=3.40,yt=1.40,da=.90,dc=.95,fumee=1.2,dom=[(.52,.34,.64,1)],lat=(.60,2.40),sp=2.05,ea=1.7)
v('t030',9.3,(0,3,0),1.10,.62,1.85,3.55,1890,c1='#7a2f2a',cb='#e2c06a',lc=1.6,bk=.7,hc=3.10,ht=.30,yt=1.22,fumee=1.0,dom=[(.55,.29,.52,1)],rc=.18,lat=(.66,2.15),av0=2.0,ar=1.15,rcy=.26,fc=1)
v('mallet',11.3,(0,4,0),1.10,.68,1.95,3.45,1893,c1='#2f5b40',lc=1.7,bk=.9,hc=3.12,ht=.30,yt=1.30,fumee=1.2,dom=[(.42,.31,.50,1),(.78,.22,.36,2)],rc=.19,lat=(.55,2.20),av0=2.35,mal=1.15,sp=1.25,ar=.8,rcy=.24,fc=1)
v('v230',18.6,(2,3,0),1.75,.76,2.45,4.10,1897,Lt=6.9,te=3,c1='#5c2f2a',cb='#e2c06a',cr='#5c2f2a',lc=1.8,hc=3.55,yt=1.62,fumee=1.6,dom=[(.46,.36,.52,1)],sp=2.10,ar=1.25,rt=.60,da=.92)
v('cv230',19.2,(2,3,0),1.65,.78,2.50,4.10,1898,Lt=7.1,te=3,c1='#23262b',cb='#c23a2c',lc=1.8,hc=3.55,yt=1.60,fumee=1.6,dom=[(.44,.38,.48,2),(.70,.24,.32,2)],sp=2.05,ar=1.25,rt=.60,da=.92)
v('atl221',20.0,(2,2,1),2.04,.78,2.55,4.15,1901,Lt=7.0,te=3,c1='#6b4a2c',cb='#e2c06a',cr='#6b4a2c',lc=1.8,hc=3.60,yt=1.72,da=.96,dc=1.42,fumee=1.7,dom=[(.47,.37,.48,1)],sp=2.55,rt=.62)
v('t131',14.7,(1,3,1),1.55,.78,2.40,4.05,1908,c1=NR,cb='#c23a2c',lc=1.9,bk=1.5,hc=3.50,yt=1.50,da=.90,dc=.90,fumee=1.4,dom=[(.52,.34,.50,2)],lat=(.60,2.60),sp=1.75,av=1.1)
v('mikado',22.9,(1,4,1),1.65,.86,2.75,4.15,1912,Lt=7.8,te=4,c1='#2b332f',cb='#a8b0b2',lc=2.0,hc=3.70,yt=1.72,da=.92,dc=1.2,fumee=1.9,dom=[(.44,.38,.42,0),(.72,.28,.32,0)],kor=0,rc=.27,rt=.50,cr='#2b332f',crt='#2b332f',av=1.15)
v('c140',19.0,(1,4,0),1.45,.82,2.55,4.10,1913,Lt=6.9,te=3,c1='#23262b',cb='#8f979b',lc=1.9,hc=3.55,yt=1.55,da=.86,fumee=1.7,dom=[(.46,.36,.48,2),(.74,.27,.36,2)],sp=1.60,ar=1.15,rt=.60,cr='#8c2f28',av=1.1)
v('mistral1',21.6,(2,3,1),2.0,.90,2.85,4.18,1922,Lt=7.6,te=4,c1='#1d4f8a',cb='#f0ead6',cr='#1d4f8a',crt='#1d4f8a',lc=2.0,hc=3.75,yt=1.86,da=.96,dc=1.26,fumee=2.0,dom=[(.48,.38,.40,0),(.74,.26,.28,0)],kor=0,rc=.29,ecr=1,rt=.50,sp=2.10)
v('chap231',25.0,(2,3,1),1.95,.92,2.85,4.18,1929,Lt=9.0,te=4,c1='#24493a',cb='#d9ab4a',cr='#24493a',crt='#24493a',lc=2.1,hc=3.75,yt=1.86,da=.96,dc=1.26,fumee=2.2,dom=[(.50,.40,.38,3)],kor=0,rc=.30,ecr=1,rt=.52,sp=2.15)
v('t141',17.5,(1,4,1),1.55,.86,2.65,4.10,1932,c1='#23262b',cb='#c23a2c',lc=2.0,bk=1.8,hc=3.62,yt=1.58,da=.90,dc=.90,fumee=1.7,dom=[(.50,.36,.40,2),(.76,.24,.28,2)],lat=(.55,2.75),kor=0,rc=.27,sp=1.72,av=1.1)
v('zdecapod',25.6,(1,5,0),1.50,.96,2.85,4.18,1933,Lt=8.0,te=4,c1='#23262b',cb='#8f979b',lc=2.1,hc=3.75,yt=1.70,da=.88,fumee=2.1,dom=[(.42,.40,.36,2),(.68,.30,.28,2)],kor=0,rc=.31,ecr=1,rt=.50,sp=1.68,ar=1.3,av=1.1)
v('mistralc',20.4,(2,2,1),2.0,.80,2.55,3.62,1935,Lt=7.0,te=3,c1='#2b5d92',cb='#f0ead6',cr='#2b5d92',car=1,bande='#f0ead6',lc=1.9,hc=3.45,ht=.30,yt=1.70,da=.96,dc=1.3,fumee=1.7,nezl=2.6,sp=2.5,rt=.60,ctt='#2b5d92')
v('zcaren',21.2,(2,3,0),1.80,.80,2.50,3.60,1936,Lt=7.4,te=3,c1='#7a3a2a',cb='#e9d9b0',cr='#7a3a2a',car=1,bande='#e9d9b0',lc=1.9,hc=3.42,ht=.30,yt=1.62,fumee=1.7,nezl=2.3,sp=2.1,rt=.60,ctt='#7a3a2a')
v('a150',25.2,(1,5,0),1.55,.92,2.80,4.18,1940,Lt=8.1,te=4,c1='#23262b',cb='#8f979b',lc=2.1,hc=3.72,yt=1.68,da=.88,fumee=2.1,dom=[(.48,.40,.38,3)],kor=0,rc=.30,ecr=2,rt=.50,sp=1.72,ar=1.3,cr='#8c2f28',av=1.1)
v('s232',26.2,(2,3,2),2.0,.90,2.80,3.78,1940,Lt=9.0,te=5,c1='#24493a',cb='#c9ced0',cr='#24493a',crt='#24493a',car=1,bande='#c9ced0',lc=2.0,hc=3.55,ht=.32,yt=1.82,da=.96,dc=1.05,fumee=2.0,nezl=2.7,sp=2.12,rt=.50,ctt='#24493a')
v('p240',25.6,(2,4,0),1.85,.94,2.88,4.18,1940,Lt=8.8,te=4,c1='#24493a',cb='#d9ab4a',cr='#24493a',crt='#24493a',lc=2.1,hc=3.75,yt=1.84,da=.96,fumee=2.2,dom=[(.48,.40,.36,3)],kor=0,rc=.31,ecr=1,ecrc=1,rt=.52,sp=1.98,ar=1.4)
v('a242',29.3,(2,4,2),1.95,.98,2.92,4.20,1946,Lt=9.6,te=5,c1='#24493a',cb='#d9ab4a',cr='#24493a',crt='#24493a',lc=2.2,hc=3.80,yt=1.88,da=.96,dc=1.05,fumee=2.4,dom=[(.50,.42,.32,3)],kor=0,rc=.33,ecr=1,ecrc=1,rt=.50,sp=2.05)
v('p241',27.6,(2,4,1),2.0,.96,2.92,4.20,1948,Lt=9.0,te=4,c1='#24493a',cb='#c23a2c',cr='#24493a',crt='#24493a',lc=2.2,hc=3.80,yt=1.88,da=.96,dc=1.3,fumee=2.3,dom=[(.50,.42,.32,3)],kor=0,rc=.32,ecr=1,rt=.52,sp=2.10)
v('u232',27.0,(2,3,2),2.0,.94,2.88,4.18,1949,Lt=9.2,te=5,c1='#3d6f9c',cb='#d9ab4a',cr='#3d6f9c',crt='#3d6f9c',lc=2.2,hc=3.75,yt=1.86,da=.96,dc=1.05,fumee=2.2,dom=[(.50,.41,.34,3)],kor=0,rc=.31,ecr=1,ecrc=1,rt=.50,sp=2.12)
v('montenvers',8.9,(0,2,1),.90,.56,1.80,3.45,1908,c1='#8c2f28',cb='#e2c06a',lc=1.6,bk=.6,hc=3.05,ht=.30,yt=1.18,dc=.70,fumee=.9,dom=[(.55,.27,.44,1)],rc=.16,lat=(.60,2.05),av0=1.95,sp=1.5,rcy=.24,fc=1)
V['zgarratt']=dict(L=29.,an=1937,garratt=1)
def dessiner(k,fin=1):
    FIN[0]=bool(fin);m=T();q=dict(V[k]);(garratt if q.get('garratt') else vapeur)(m,bool(fin),q);P,N,C,I,U=m.fin();d=(P[:,0].min()+P[:,0].max())/2;P=P-[d,0,0];U[U[:,0]>0,2]-=d;V[k]['_c']=[round(q['_chem'][0]*ECH[0]-d,2),round(q['_chem'][1]*ECH[1],2)];return P.astype('f4'),N,C,I,U
