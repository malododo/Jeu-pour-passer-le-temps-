# lieux_bourgs.py : le monument propre de quarante petites villes, dessine un par un. poser_villes.py source sortie lieux_bourgs les pose le long d'une rue, au plus pres du centre du bourg
import sys,os;D=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[D,D+'/..']
from lieux_refaits import *
P1=h_('#e4d3ac');P2=h_('#d9c39a');GRE=h_('#c98f78');GRV=h_('#b9705a');GRA=h_('#b8b2a8');BLO=h_('#efe3c6');LAV=h_('#6f6a68');LAU=h_('#8d8478');TUV=[h_('#3f7f5f'),h_('#e2b13f'),h_('#c9553f'),h_('#f2e8cf')];HER=h_('#7fae55');CHA=h_('#6a4630');SOM=(.22,.19,.18,0)
def nz():return 0 if FIN[0] else 1
def romane(w=11,l=26,h=11,mur=P1,toit=ni.TUI,bas=3.6,n=5,abs_=True,portail=1,ros=0,fr=True):
    """eglise romane ou gothique : nef, bas-cotes, chevet rond, portail a voussures"""
    m=M();a=w/2;g,yf=navire(w,l,h,mur,BLA,.62,toit,n=n,lf=1.1);coller(m,g)
    if bas:
        for s in(-1,1):
            x=s*(a+bas/2);m.boite(*sorted((s*a,s*(a+bas))),-1.2,h*.52,-l/2+1.4,l/2-1.6,mur,.35);y0,y1=h*.52,h*.78;m.quad((s*(a+bas+.4),y0-.1,-l/2+1.1),(s*(a+bas+.4),y0-.1,l/2-1.3),(s*a,y1,l/2-1.3),(s*a,y1,-l/2+1.1),toit,(s*.5,.86,0));m.barre((s*(a+bas+.4),y0-.1,-l/2+1.1),(s*(a+bas+.4),y0-.1,l/2-1.3),.17,toit,6)
            for z in(-l/2+1.4,l/2-1.6):m.add([(s*a,y0,z),(s*(a+bas),y0,z),(s*a,y1,z)],(0,0,1 if z>0 else -1),mur,[[0,1,2]])
            F=Face(m,(s*(a+bas),0,0),(0,0,-s),(s,0,0));[baie(F,z,h*.15,.95,h*.24,.47,BLA,VERRE2,0,0) for z in(np.arange(n)+.5)*(l-3)/n-(l-3)/2]
    if abs_:
        r=a*.86;m.tour(0,-l/2,[(r,-1.2),(r,h*.70),(r+.35,h*.72),(r+.35,h*.77)],mur,18 if FIN[0] else 9);m.tour(0,-l/2,[(r+.45,h*.76),(r*.55,h*1.0),(.05,h*1.12)],toit,18 if FIN[0] else 9)
        for b in(-.9,0,.9):F=Face(m,(r*np.sin(b),0,-l/2-r*np.cos(b)),(-np.cos(b),0,-np.sin(b)),(np.sin(b),0,-np.cos(b)));baie(F,0,h*.25,1.0,h*.3,.5,BLA,VERRE2,0,0)
    F=Face(m,(0,0,l/2),(1,0,0),(0,0,1))
    for x in((0,) if portail==1 else (-a*.62,0,a*.62)):
        q=1.0 if x==0 else .62;pw,ph=w*.26*q,h*.44*q
        for i in range(3 if FIN[0] else 1):k=M();cadre(k,arc(-pw/2-i*.34,pw/2+i*.34,0,ph+i*.34,pw/2+i*.34,11),.30,.05+.12*(2-i),.18,(BLA,mur,BLA)[i]);o=F.o.copy();F.o=o+F.u*x;F.pose(k);F.o=o
        porteg(F,x,0,pw,ph,h_('#8a3f30'),BLA)
    if ros:g=M();disque(g,0,h*.80,.12,ros,VERRE2,BLA,20);[g.barre((0,h*.80,.2),(ros*np.cos(t),h*.80+ros*np.sin(t),.2),.07,BLA,4) for t in np.arange(8)*pi/4];coller(m,g,0,0,l/2)
    else:[baie(F,x,h*.62,.95,h*.26,.47,BLA,VERRE2,0,0) for x in(-1.6,0,1.6)]
    croix(m,0,yf-.2,l/2-.4,1.7,ORO);return m,yf
def clocher(m,x,z,w,y1,mur=P1,co=ARD,fl=8.,etages=2,n=4,enc=BLA,y0=-1.2,baies=1):
    H=y1/(etages+1.0)
    for e in range(etages):tourc(m,x,z,w-.5*e*(w>4),y0 if e==0 else y1-(etages-e)*H-.05,y1-(etages-1-e)*H,mur,enc,min(3.4,H*.72),baies)
    w2=w-.5*(etages-1)*(w>4)
    if n==4:pyramide(m,x,z,w2/2,y1,fl,co)
    elif n:fleche(m,x,z,y1,w2*.56,fl,co,n)
    if n:croix(m,x,y1+fl-.2,z,1.8,ORO)
def octo(m,x,z,r,y0,y1,mur,co,fl,etages=2,n=8,enc=BLA):
    """tour a huit pans, baies a chaque etage, grande fleche"""
    m.tour(x,z,[(r,y0),(r,y1),(r*1.10,y1+.1),(r*1.10,y1+.5)],mur,n);A=(np.arange(n)+.5)*2*pi/n if n==8 else np.arange(n)*2*pi/n;ap=r*np.cos(pi/n)
    for e in range(etages):
        H=(y1-y0)/etages;y=y0+e*H+.6;e and m.tour(x,z,[(r*1.02,y-.75),(r*1.07,y-.6),(r*1.02,y-.4)],enc,n)
        for a in A:F=Face(m,(x+ap*np.sin(a),y,z+ap*np.cos(a)),(np.cos(a),0,-np.sin(a)),(np.sin(a),0,np.cos(a)));baie(F,0,0,r*.38,H*.60,r*.19,enc,SOM,0,0)
    if fl:m.tour(x,z,[(r*1.18,y1+.45),(r*.62,y1+fl*.42),(r*.25,y1+fl*.8),(.04,y1+fl)],co,n);croix(m,x,y1+fl-.2,z,1.8,ORO)
def socle(m,a,b,c=PIE_):
    if c==GAZ:return      # sur l'herbe, c'est le vrai pre que l'on voit : pas de carre plus pale
    socle_(m,a,b,c)
def socle_(m,a,b,c):galet(m,-a,a,-2.6,.14,-b,b,c,1.6)
def creneaux(m,F_,L,y,c,e=1.5,h=1.0):
    """merlons ronds le long d'un segment"""
    p,q=map(np.array,(F_,L));l=np.hypot(*(q-p));n=max(1,int(l/e))
    for i in range(n):u=p+(q-p)*(i+.5)/n;m.boite(u[0]-e*.29,u[0]+e*.29,y,y+h,u[1]-e*.29,u[1]+e*.29,c,.12 if FIN[0] else 0)
def rempart(m,p,q,h,c,e=.9,cr=True):
    p,q=map(np.array,(p,q));d=(q-p)/np.hypot(*(q-p));n=np.array([-d[1],d[0]])*e;P=[p+n,q+n,q-n,p-n]
    for i in range(4):
        a,b=P[i],P[(i+1)%4];k=(a+b)/2-(p+q)/2;m.quad((a[0],-2.4,a[1]),(b[0],-2.4,b[1]),(b[0],h,b[1]),(a[0],h,a[1]),c,(k[0],0,k[1]) if np.hypot(*k)>1e-6 else (0,0,1))
    m.quad(*[(u[0],h,u[1]) for u in P],sombre(c,.93),(0,1,0));cr and creneaux(m,p,q,h,c)
def castel(P,h,r,H,mur,co,toit=True,h2=None):
    """enceinte : tours rondes aux sommets, murs creneles entre elles"""
    m=M()
    for i in range(len(P)):rempart(m,P[i],P[(i+1)%len(P)],h,mur)
    for i,(x,z) in enumerate(P):
        k=h+ (h2[i] if h2 else 2.6)
        if toit and (toit is True or toit[i]):tourelle(m,x,z,r,k,H,mur,co,16 if FIN[0] else 8,2)
        else:m.tour(x,z,[(r*1.12,-2.4),(r,1.0),(r,k-.9),(r*1.16,k-.5),(r*1.16,k)],mur,16 if FIN[0] else 8);m.add([(x,k-.1,z)]+[(x+r*1.1*np.sin(a),k-.1,z+r*1.1*np.cos(a)) for a in np.linspace(0,2*pi,13)],(0,1,0),sombre(mur,.9),[[0,j+1,j+2] for j in range(12)]);[m.boite(x+r*np.sin(a)-.36,x+r*np.sin(a)+.36,k,k+.95,z+r*np.cos(a)-.36,z+r*np.cos(a)+.36,mur,.12 if FIN[0] else 0) for a in np.arange(9)*2*pi/9]
    return m
def tourporte(w,l,h,mur,co,pw=3.4,ph=4.6,haut='pyr',H=7,pans=0,horl=True,enc=BLA):
    """tour-porte de ville : un passage voute, des fenetres, l'horloge, un haut toit"""
    m=M();a,b=w/2,l/2;ni.murs(m,a,b,-2.4,h,.35,mur,(1.0,sombre(mur,.9)));F=faces(m,a,b)
    for k in(0,2):baie(F[k],0,.05,pw,ph,pw/2,enc,SOM,0,0,.4);[baie(F[k],x,y,.95,1.6,.47,enc,VERRE2,1,1) for y in np.arange(ph+1.6,h-4.6,3.) for x in((-w*.24,w*.24) if w>6.5 else (0,))]
    for k in(1,3):[baie(F[k],0,y,.8,1.4,.4,enc,VERRE2,0,0) for y in np.arange(4,h-2,3.4)]
    if pans and FIN[0]:      # pans de bois en haut
        for k in range(4):
            L=(a,b)[k%2];y0,y1=h-pans,h-.4;m_=F[k];q=M();q.boite(-L+.05,L-.05,y0,y1,0,.05,h_('#f3e3c2'),0);[q.boite(x-.11,x+.11,y0,y1,.03,.14,CHA,.03) for x in np.linspace(-L+.2,L-.2,max(3,int(L)))];[q.boite(-L,L,y-.11,y+.11,.03,.15,CHA,.03) for y in(y0,(y0+y1)/2,y1)];[q.barre((s*L*.9,y0,.1),(s*L*.45,y1,.1),.09,CHA,4) for s in(-1,1)];m_.pose(q)
    if horl:
        q=M();horloge(q,0,0,.12,min(1.35,w*.19));F[0].o=F[0].o+np.array([0,h-2.3,0]);F[0].pose(q);F[0].o=F[0].o-np.array([0,h-2.3,0])
    ni.bandeau(m,a,b,h-.35,.5,.4,enc)
    if haut=='pyr':g=M();ni.toit4(g,a,b,h,H/min(a,b)*.92,co,.55,nz(),True);coller(m,g);octo(m,0,0,w*.13,h+H*.72,h+H*.72+1.8,BLA,co,2.6,1) if H>5 else 0
    elif haut=='cren':creneaux(m,(-a,b),(a,b),h+.1,mur);creneaux(m,(-a,-b),(a,-b),h+.1,mur);creneaux(m,(-a,-b),(-a,b),h+.1,mur);creneaux(m,(a,-b),(a,b),h+.1,mur)
    return m
def rocher(m,P,h,c,n0=26,s=3):
    """un piton rocheux aux flancs ronds"""
    g=np.random.default_rng(s);n=n0 if FIN[0] else 12;A=np.arange(n)*2*pi/n;w,l=P;R=1+.07*np.sin(A*3+1)+.05*g.standard_normal(n);K=[(1.0,-2.6),(.97,h*.22),(.90,h*.5),(.86,h*.78),(.78,h)]
    K=[(1.0,-2.6),(.99,0),(.97,h*.22),(.92,h*.45),(.89,h*.62),(.87,h*.8),(.83,h*.93),(.78,h)];G=np.array([[(w*R[i%n]*k*np.cos(A[i%n])*(1+.025*np.sin(5*A[i%n]+y)),y,l*R[i%n]*k*np.sin(A[i%n])*(1+.025*np.sin(5*A[i%n]+y))) for i in range(n+1)] for k,y in K]);u=G[:,np.r_[1:n+1,1]]-G[:,np.r_[n-1,0:n]];N=np.cross(np.gradient(G,axis=0),u);N/=np.maximum(np.linalg.norm(N,axis=2,keepdims=True),1e-9);N*=np.sign((N*(G*[1,0,1])).sum(2,keepdims=True)+1e-9);C_=c;q=n+1
    for e in range(len(K)-1):m.add(G[e:e+2].reshape(-1,3),N[e:e+2].reshape(-1,3),sombre(C_,(1,.97,1,.94,1,.97,1)[e]),[t for i in range(n) for t in((i,i+1,q+i+1),(i,q+i+1,q+i))])
    m.add([(0,h,0)]+[tuple(v) for v in G[-1]],(0,1,0),HER,[[0,i+1,i+2] for i in range(n)])
def vigne(m,x0,x1,z0,z1,n):
    for z in np.linspace(z0,z1,n):
        for x in np.arange(x0,x1,1.1 if FIN[0] else 3.3):m.barre((x,0,z),(x,1.05,z),.04,BOI,4);mo.boule(m,x,.35,z,.42,.85,FEU_[int(x*7+z)%3],6)
# ---------------------------------------------------------------- les 36
def vezelay():
    m=M();socle(m,17,21);g,y=romane(12,30,12.5,P1,ni.TUI,3.8,6,portail=3);coller(m,g,0,0,-1.5);clocher(m,-7.7,12,5.2,21,P1,ni.TUI,2.6,2);tourc(m,7.7,12,5.2,-1.2,13.5,P1,BLA,3);pyramide(m,7.7,12,2.6,13.5,1.8,ni.TUI);return m
def cluny():
    m=M();socle(m,18,17);coller(m,corps(20,9,8.4,P1,2,4.4,1.3,None,.6,'tuile',.6,BLA,None,3.2),6,0,-7);ni.murs(q:=M(),4.6,4.6,-1.2,14,.5,P1,(1,BLA));[(baie(F,0,2.4,2.6,8.6,1.3,BLA,VERRE2,1,2)) for F in faces(q,4.6,4.6)];ni.bandeau(q,4.6,4.6,13.7,.5,.4,BLA);coller(m,q,-7,0,-3);octo(m,-7,-3,4.4,14,26,P1,ARD,11,2);tourelle(m,-2.0,1.6,1.7,17,4.5,P1,ARD,14 if FIN[0] else 8,3)
    for i in range(4):colonne(m,3+i*3.6,4.6,0,[5.2,5.2,3.0,1.6][i],.55,BLA)
    galet(m,2.2,7.4,5.1,5.8,4.0,5.2,BLA,.2);arbres(m,[(13,11),(-13,12)],2,.7);return m
def semur():
    m=castel([(-13,7),(13,7),(14,-8),(-14,-8)],8,4.0,7.5,GRE,LAU,True,[7,3,6,4]);[m.barre((-13+3.95*np.sin(a),y0,7+3.95*np.cos(a)),(-13+3.95*np.sin(a+.07*(-1)**i),y0+1.6,7+3.95*np.cos(a+.07*(-1)**i)),.10,SOM,4) for i,(a,y0) in enumerate((.25,2+1.6*k) for k in range(6))];coller(m,corps(13,8,7.6,P1,2,4,1.2,None,.4,'tuile',.8,BLA,None,3,co=LAU),0,0,-2);porteg(Face(m,(0,0,7.95),(1,0,0),(0,0,1)),0,0,3,4.4,BOI,BLA);return m
def conques():
    m=M();socle(m,15,18);g,y=romane(11,23,14,h_('#e0b98a'),LAU,3.6,5);coller(m,g,0,0,-1.5);[clocher(m,s*5.2,8.6,4.6,19.5,h_('#e0b98a'),LAU,5.4,2) for s in(-1,1)];octo(m,0,-6,3.0,16.0,24.5,h_('#d8a878'),LAU,6.5,2);return m
def trinite():
    m=M();socle(m,16,19);g,y=romane(11,26,14,BLO,ARD,3.8,6,ros=0);coller(m,g,3,0,-1.5);F=Face(m,(3,0,11.6),(1,0,0),(0,0,1));baie(F,0,6.6,5.6,6.4,2.8,BLA,VERRE2,4,1,.4)      # la grande verriere flamboyante
    for i in range(5):t=(i-2)*1.05;m.barre((3+t,9.4,11.8),(3+t*.5,12.6-abs(t)*.5,11.8),.10,BLA,5)
    [m.tour(3+s*4.9,11.2,[(.8,-1),(.7,13.6),(.9,13.9),(.45,15.4),(.05,18.2)],BLA,8) for s in(-1,1)];clocher(m,-10,8,6.4,20,BLO,None,0,2,0);octo(m,-10,8,2.9,20,27,BLO,h_('#e2d4b2'),13,1);return m
def verneuil():
    m=M();socle(m,10,10,GAZ);m.tour(0,0,[(6.4,-2.4),(6.0,1),(5.9,22),(6.6,22.6),(6.6,23.4)],h_('#a99a86'),24 if FIN[0] else 10);[m.boite(6.2*np.sin(a)-.45,6.2*np.sin(a)+.45,23.4,24.7,6.2*np.cos(a)-.45,6.2*np.cos(a)+.45,h_('#a99a86'),.12) for a in np.arange(14)*2*pi/14];m.tour(0,0,[(6.3,23.3),(4.9,23.4),(3.0,26.6),(.05,28.6)],ARD,20)
    for y,b in((9,0),(15,.9),(15,-.9),(19,0)):F=Face(m,(5.95*np.sin(b),y,5.95*np.cos(b)),(np.cos(b),0,-np.sin(b)),(np.sin(b),0,np.cos(b)));baie(F,0,0,1.0,2.4,.5,BLA,VERRE2,1,1)
    m.boite(-1.7,1.7,-1,4.6,5.2,7.4,h_('#a99a86'),.3);porteg(Face(m,(0,0,7.42),(1,0,0),(0,0,1)),0,0,1.8,3.2,BOI,BLA);[mo.massif(m,x,.14,8.6,.7,i) for i,x in enumerate((-6,-4,4,6))] if FIN[0] else 0;return m
def deauville():
    m=M();socle(m,20,14);B_=h_('#faf5e6');g=palais(24,12,9.6,B_,2,5.4,'mansarde',BLA,3.2,ARD,trous=((-6,6),));coller(m,g,0,0,-4);[pavillon(m,s*14.6,-3.6,7.4,13,11,B_,4.8) for s in(-1,1)];g=M();ni.murs(g,6,7,-1.2,12.4,.8,B_,(1.2,BLA));F=faces(g,6,7)[0];arcade(g,F,-5.6,5.6,3,.2,2.9,6.0,BLA,VR,2);[baie(F,x,7.6,1.7,3.2,.85,BLA,VERRE,1,1) for x in(-3.7,0,3.7)];ni.comble(g,6,7,12.4,4.6,ARD,2);mot(F,'CASINO',0,6.7,.8,h_('#2f5f86'),8,None,.2);coller(m,g,0,0,-3);perron(m,9,4,4.6)
    for i in range(7):mo.parasol(m,-15+i*5,.14,11.2,i,1.5,nz())
    drapeau(m,0,17,-3);return m
def trouville():
    m=M();socle(m,19,11);c=h_('#f0e2c2')
    for i,(x,w,h) in enumerate(((-12,9,7),(0,13,9.5),(12,9,7))):      # la poissonnerie a pans de bois
        g=M();ni.murs(g,w/2,5,-1.2,h,.2,c,(1.0,BRQ));ni.toit2(g,w/2,5,h,1.05,h_('#a8553f'),.8,nz(),None,c)
        for k in(0,2):
            F=faces(g,w/2,5)[k];q=M();[q.boite(u-.13,u+.13,.9,h-.1,.0,.16,CHA,.04) for u in np.linspace(-w/2+.2,w/2-.2,int(w*.8))] if FIN[0] else 0;[q.boite(-w/2,w/2,y-.13,y+.13,.0,.18,CHA,.04) for y in(1.1,h*.55,h-.2)];F.pose(q);n=int(w//3.2);[baie(F,u,1.3,2.0,2.4,1.0,BLA,SOM if k==0 else VERRE,0,0,.24) for u in(np.arange(n)+.5)*w/n-w/2];[baie(F,u,h*.62,1.2,1.5,.1,BLA,VERRE,1,1,.24) for u in(np.arange(n)+.5)*w/n-w/2]
        coller(m,g,x,0,-2)
    tourc(m,0,-2,3,9,16.4,c,BLA,2.2);pyramide(m,0,-2,1.5,16.4,5,h_('#a8553f'));mot(Face(m,(0,0,3.2),(1,0,0),(0,0,1)),'POISSONNERIE',0,4.1,.75,BLA,11,h_('#2f5f86'),.15);r=np.random.default_rng(4);[mo.etal(m,x,.14,6.2,0,i,r) for i,x in enumerate((-13,-7,7,13))] if FIN[0] else 0;return m
def cabourg():
    m=M();socle(m,24,13);B_=h_('#fbf4e2');coller(m,palais(42,11,17,B_,4,5.2,'mansarde',BLA,2.7,ARD,trous=((-6,6),)),0,0,-4);[pavillon(m,s*19.4,-3.2,8,12.6,18.6,B_,6.2,ARD,4) for s in(-1,1)];g=M();ni.murs(g,6,6.6,-1.2,20,.8,B_,(1.2,BLA));F=faces(g,6,6.6)[0];arcade(g,F,-5.6,5.6,3,.2,2.9,4.8,BLA,VR,2);[baie(F,x,y,1.6,2.8,.8,BLA,VERRE,1,1) for x in(-3.7,0,3.7) for y in(6.4,10.8,15.2)];fronton(g,-5.8,5.8,20,2.8,-6,6.6,BLA,ARD,VERRE);mot(F,'GRAND HÔTEL',0,5.35,.8,h_('#b8402f'),10,None,.2);coller(m,g,0,0,-3)
    galet(m,-21,21,-1,.6,2.6,9.4,BLA,.4);[m.barre((x,.6,9.0),(x,1.5,9.0),.10,BLA,6) for x in np.arange(-20.6,20.8,1.0 if FIN[0] else 4)];m.barre((-20.6,1.55,9),(20.6,1.55,9),.13,BLA,6);[mo.parasol(m,x,.6,6.3,i,1.4,nz()) for i,x in enumerate(np.arange(-18,19,4.5))];return m
def tournon():
    m=M();rocher(m,(19,13),7.5,GRA,s=5);g=castel([(-11,4),(9,5),(10,-6),(-10,-6)],6,2.4,4.2,P2,ni.TUI,[1,0,1,1],[3,2,4.5,3]);coller(g,corps(15,8,10,P2,3,4,1.2,None,.2,'tuile',.45,BLA,None,2.9),0,0,-1.5);coller(m,g,0,7.4,0);return m
def rodez():
    m=M();socle(m,15,20);R_=h_('#c9836a');g,y=romane(12,28,15,R_,ARD,4,6,ros=2.1);coller(m,g,0,0,-1.5);[tourc(m,s*8.4,9.6,5.6,-1.2,17,R_,R_,3) for s in(-1,1)];x,z=9.4,-8;tourc(m,x,z,8.4,-1.2,20,R_,R_,4.6);octo(m,x,z,3.7,20,31,R_,None,0,2,8,h_('#dfa58c'));[m.tour(x+sx*3.3,z+sz*3.3,[(.8,20),(.75,26),(.95,26.3),(.5,28),(.04,30.4)],R_,8) for sx in(-1,1) for sz in(-1,1)];coupole(m,x,z,31.4,2.6,2.0,R_,16,True);statue(m,x,35,z,2.6,BLA);return m
def longwy():
    m=M();socle(m,17,10);P_=h_('#e3c98f');g=arche_(14,8,12,4.4,7.6,P_,BLA);coller(m,g);[rempart(m,(s*7.6,0),(s*16,-3),7.4,P_,2.2,False) for s in(-1,1)];[galet(m,*sorted((s*7.2,s*16.4)),7.3,8.0,-5.4,2.4,BLA,.4) for s in(-1,1)];[colonne(m,x,4.6,0,9.6,.5,BLA) for x in(-5.8,-3.6,3.6,5.8)]
    for i in range(9):x=-15+i*3.75;m.tour(x,7.6,[(.5,.1),(.75,.7),(.55,1.2),(.62,1.3),(.48,1.2)],h_('#3f8fae') if i%2 else h_('#2f6f9a'),12);mo.boule(m,x,1.15,7.6,.62,.8,[h_('#e8708a'),h_('#e8b84a'),h_('#f6f0e0')][i%3],8)      # les pots en email bleu
    return m
def riquewihr():
    m=tourporte(8.4,7,21,h_('#d8b08a'),h_('#a8553f'),3.4,4.8,'pyr',6.5,12.5);socle(m,14,8);[coller(m,q:=maison_bois(7.4,8,8.4,c,s),x,0,-.4) for x,c,s in((-8.4,h_('#e8c46a'),1),(8.4,h_('#8fb0c0'),2))];return m
def maison_bois(w,l,h,mur,s=0,toit=None):
    g=M();ni.murs(g,w/2,l/2,-1.2,h,.15,mur,(1.0,h_('#c9a98a')));t=toit or h_('#a8553f');q=M();ni.toit2(q,l/2,w/2,h,1.25,t,.5,nz(),None,mur);coller(g,q,0,0,0,pi/2);n=max(2,int(w//2.6))
    for k in(0,2):
        F=faces(g,w/2,l/2)[k];q=M()
        if FIN[0]:[q.boite(u-.11,u+.11,3.0,h,0,.14,CHA,.03) for u in np.linspace(-w/2+.15,w/2-.15,n*2+1)];[q.barre((s_*w*.46,3.1,.08),(s_*w*.30,h*.62,.08),.08,CHA,4) for s_ in(-1,1)];[q.barre((s_*w*.36,h+.2,.08),(0,h+w*.48,.08),.09,CHA,4) for s_ in(-1,1)];q.boite(-.1,.1,h,h+w*.5,.0,.12,CHA,0)
        [q.boite(-w/2,w/2,y-.12,y+.12,0,.17,CHA,.03) for y in(3.0,3.0+(h-3)*.5,h-.05)];F.pose(q)
        for u in(np.arange(n)+.5)*w/n-w/2:
            for y in(3.5,3.5+(h-3)*.5):baie(F,u,y,1.0,1.4,.0,BLA,VERRE,1,1,.2);FIN[0] and k==0 and mo.massif(F.m if hasattr(F,'m') else g,u,y-.25,l/2+.35,.36,int(u*3+y)%5)
        baie(F,w*.24,.3,w*.3,2.2,.5,BLA,VERRE,2,0,.12);porteg(F,-w*.24,0,1.2,2.4,CHA,BLA)
    return g
def selestat():
    m=M();socle(m,14,17);g,y=romane(11,22,13,GRE,h_('#a8553f'),3.4,5);coller(m,g,0,0,-1.5);[clocher(m,s*5.4,7.8,4.8,20,GRE,h_('#b8644a'),9,2,8) for s in(-1,1)];octo(m,0,-6,3.4,15,23,GRE,GRV,9,1);return m
def eguisheim():
    m=M();socle(m,17,15);n=8;P=[(9.6*np.sin(a),9.6*np.cos(a)-1) for a in(np.arange(n)+.5)*2*pi/n];[rempart(m,P[i],P[(i+1)%n],6.4,GRE,.8) for i in range(n)];g,y=romane(6,10,7.6,GRV,h_('#4f8f6a'),0,3);coller(m,g,0,0,-1);octo(m,0,-2,2.0,9.6,12.8,GRV,h_('#4f8f6a'),4.6,1);porteg(Face(m,(0,0,8.72),(1,0,0),(0,0,1)),0,0,2.6,4,BOI,BLA);[coller(m,maison_bois(6.4,7,6.6,c,i),x,0,3) for i,(x,c) in enumerate(((-13.4,h_('#e07a5f')),(13.4,h_('#e8c46a'))))];mo.bassin(m,0,.14,12.2,2.0);return m
def saint_quentin():
    m=M();socle(m,16,15);P_=h_('#ecdcb8');g=M();ni.murs(g,13,7,-1.2,12.5,.5,P_,(1,BLA));F=faces(g,13,7);arcade(g,F[0],-12.4,12.4,7,.1,2.5,4.6,BLA,SOM,0);[baie(F[0],x,6.2,2.2,4.4,1.1,BLA,VERRE2,2,2) for x in np.linspace(-10.6,10.6,7)];[baie(F[k],x,6.4,1.6,3.6,.8,BLA,VERRE2,1,1) for k in(1,2,3) for x in(-4,0,4)]
    for x in(-8.6,0,8.6):q=M();yf=ni.toit2(q,7,4.2,12.4,1.5,ARD,.35,nz(),None,P_);coller(g,q,x,0,0,pi/2);q=M();disque(q,0,14.9,.14,1.0,VERRE2,BLA,18);coller(g,q,x,0,7.0);croix(g,x,yf-.2,6.6,1.4,ORO)
    coller(m,g,0,0,-3);octo(m,0,-3,1.9,18,23.5,BLA,ARD,5,1);horloge(m,0,16.9,4.35,.01);return m
def guise():
    m=M();socle(m,22,14);B_=h_('#c4694a');[coller(m,corps(13,16,13,B_,4,3.6,1.2,None,.6,'tuile',.4,BLA,None,2.9,co=ARD),x,0,z) for x,z in((-14.5,-1),(14.5,-1))];coller(m,corps(17,12,14.5,B_,4,4.2,1.3,None,.7,'tuile',.45,BLA,None,2.8,co=ARD,trous=((-2,2),)),0,0,-3);g=M();ni.murs(g,2.6,1.2,-1,18.4,.3,B_,(1,BLA));horloge(g,0,16.4,1.3,1.3);porteg(faces(g,2.6,1.2)[0],0,0,2.4,4,BOI,BLA);ni.toit4(g,2.6,1.2,18.4,1.2,ARD,.4,nz(),True);coller(m,g,0,0,3.4);mot(Face(m,(0,0,4.7),(1,0,0),(0,0,1)),'PALAIS SOCIAL',0,5.2,.62,BLA,5,h_('#2f5f86'),.1);statue(m,0,1.6,9.4,3,BRO);galet(m,-1.3,1.3,0,1.7,8.2,10.6,BLA,.3);arbres(m,[(-7,9),(7,9),(-18,11),(18,11)],4,.7);return m
def obernai():
    m=M();socle(m,13,12);clocher(m,-6,-4,6.6,25,GRE,ARD,12,3,8);[m.tour(-6+sx*2.9,-4+sz*2.9,[(.7,24.6),(.7,27),(.05,30.6)],ARD,8) for sx in(-1,1) for sz in(-1,1)];horloge(m,-6,16.6,-.62,1.3);coller(m,maison_bois(9,9,8.6,h_('#e8c46a')),4.6,0,-4)
    P_=GRE;m.tour(5,6,[(2.6,-.6),(2.6,.5),(2.3,.6)],P_,18);m.tour(5,6,[(1.5,.5),(1.5,1.5),(1.7,1.7),(1.3,1.7),(1.3,.9)],P_,16);[colonne(m,5+1.6*np.sin(a),6+1.6*np.cos(a),.6,4.4,.22,P_,8) for a in(0,2.09,4.19)];octo(m,5,6,1.9,4.4,5.4,P_,GRV,4.4,1);[m.tour(5+1.1*np.sin(a),6+1.1*np.cos(a),[(.18,2.4),(.24,2.9)],BOI,8) or m.barre((5+1.1*np.sin(a),2.9,6+1.1*np.cos(a)),(5+1.1*np.sin(a),4.5,6+1.1*np.cos(a)),.03,(.3,.3,.3,0),4) for a in np.arange(6)*pi/3];return m      # le puits aux six seaux
def thann():
    m=M();socle(m,12,18);P_=h_('#dcae84');g,y=romane(10,24,14,P_,h_('#a8553f'),3.2,6,ros=1.9);coller(m,g,0,0,-1.5);clocher(m,-7.0,-3,6,21,P_,None,0,2,0);octo(m,-7.0,-3,2.6,21,29,P_,h_('#e6c39a'),17,1)
    return m
def phalsbourg():
    m=M();socle(m,15,9);P_=GRE;g=arche_(11,7,10,3.6,6.2,P_,h_('#e9cdb8'));coller(m,g);ni.toit4(q:=M(),5.2,3.4,11.4,1.0,h_('#a8553f'),.5,nz());coller(m,q);[rempart(m,(s*6,0),(s*14.4,0),6.6,P_,2.4,False) for s in(-1,1)];[galet(m,*sorted((s*5.8,s*14.6)),6.5,7.1,-2.8,2.8,h_('#e9cdb8'),.3) for s in(-1,1)];[(m.tour(s*10,3.6,[(.32,1.0),(.27,2.6)],(.25,.27,.3,0),10),m.boite(s*10-.6,s*10+.6,.1,1.0,3,5,BOI,.1)) for s in(-1,1)];mot(Face(m,(0,0,3.75),(1,0,0),(0,0,1)),'PORTE DE FRANCE',0,8.4,.62,h_('#5a3a30'),8,None,.1);return m
def chinon():
    m=M();rocher(m,(24,14),6.5,h_('#e6d8b4'),30,7);g=castel([(-15,5),(0,7.4),(14,5),(14,-6),(-14,-6)],5.6,2.5,4.4,BLO,ARD,[1,0,1,0,1],[3,2.4,5,2.4,4]);coller(g,corps(12,6.6,7.4,BLO,2,3.8,1.2,None,.2,'mansarde',.6,BLA,None,2.9,co=ARD),4,0,-2.4);q=tourporte(3.6,5,15,BLO,ARD,1.6,3,'pyr',3.6);coller(g,q,-7,0,-1);coller(m,g,0,6.4,0);return m
def moret():
    m=M();socle(m,20,9);g=tourporte(8,7.4,15.5,P2,ni.TUI,3.4,4.8,'pyr',7,0);[m.boite for _ in()];[g.boite(sx*3.7-.5,sx*3.7+.5,-1,9,3.4,4.8,P2,.3) for sx in(-1,1)];coller(m,g,-13,0,-1);X=np.linspace(-9,19,29 if FIN[0] else 11);y=lambda x:.6+2.4*np.sin(pi*(x+9)/28)      # le vieux pont et son moulin
    m.boite(-8.6,19.4,-.4,.16,-8.6,8.6,EAU,.05)
    for a,b in zip(X[:-1],X[1:]):m.quad((a,y(a),-2),(b,y(b),-2),(b,y(b),2),(a,y(a),2),PIE_,(0,1,0));[(m.quad((a,-.2,s*2),(b,-.2,s*2),(b,y(b)+.8,s*2),(a,y(a)+.8,s*2),P2,(0,0,s)),m.quad((a,y(a),s*1.7),(b,y(b),s*1.7),(b,y(b)+.8,s*1.7),(a,y(a)+.8,s*1.7),P2,(0,0,-s)),m.barre((a,y(a)+.8,s*1.85),(b,y(b)+.8,s*1.85),.2,BLA,5)) for s in(-1,1)]
    for x in(-3.4,1,5,9,13.4):[baie(Face(m,(x,.05,s*2.02),(s,0,0),(0,0,s)),0,0,2.9,min(2.2,y(x)-.35),min(1.45,y(x)-.36),BLA,SOM,0,0,.12) for s in(-1,1)]
    coller(m,maison_bois(5.4,6,6,h_('#efe0bc'),0,ni.TUI),14,.3,-5.4);return m
def jumieges():
    m=M();socle(m,14,19,GAZ);P_=h_('#f0e8d2')
    for s in(-1,1):tourc(m,s*5,13,5.4,-1.2,16,P_,P_,3);octo(m,s*5,13,2.5,16,27,P_,None,0,3,8,P_)
    F=M();ni.murs(F,2.6,2,-1.2,12.5,.2,P_);porteg(faces(F,2.6,2)[0],0,0,2.2,4.4,SOM,P_);[baie(faces(F,2.6,2)[0],x,7,1.0,2.4,.5,P_,SOM,0,0) for x in(-1.3,0,1.3)];coller(m,F,0,0,13)
    for s in(-1,1):      # la nef sans toit, les murs en dents
        for i in range(7):z=8.6-i*3.4;h=[13.5,13.8,13.2,12.4,11.0,9.0,5.4][i];m.boite(s*5-.55,s*5+.55,-1.2,h,z-1.75,z+1.75,P_,.25);f=[Face(m,(s*5+q*.57,0,z),(0,0,-q),(q,0,0)) for q in(-1,1)];[(baie(k,0,.1,1.9,min(4.6,h-2),.95,P_,SOM,0,0),h>10 and baie(k,0,6.6,1.6,3.2,.8,P_,h_('#a9cfe4'),0,0)) for k in f]
    m.boite(-4.6,4.6,-1.2,9,-15.4,-14.3,P_,.3);baie(Face(m,(0,0,-14.28),(1,0,0),(0,0,1)),0,.1,5.4,8.2,2.7,P_,h_('#a9cfe4'),0,0);g=np.random.default_rng(3);[mo.boule(m,-9+18*g.random(),.0,-16+20*g.random(),.5,.6,P_,6) for _ in range(9)];arbres(m,[(-11,-8),(11,-4),(10,-14)],1,.9);return m
def bar_le_duc():
    m=M();socle(m,11,9);m.tour(0,0,[(4.6,-2.4),(4.2,.5),(4.1,15.4),(4.8,16.0),(4.8,16.8)],P1,22 if FIN[0] else 9);horloge(m,0,12.4,4.25,1.7);F=Face(m,(0,0,4.18),(1,0,0),(0,0,1));porteg(F,0,0,1.8,3.2,BOI,BLA);[baie(Face(m,(4.15*np.sin(b),y,4.15*np.cos(b)),(np.cos(b),0,-np.sin(b)),(np.sin(b),0,np.cos(b))),0,0,1.0,1.9,.5,BLA,VERRE2,1,1) for y,b in((6,0),(6,1.5),(6,-1.5),(11,1.5),(11,-1.5))];m.tour(0,0,[(5.1,16.7),(3.6,19.4),(2.1,20.4)],ARD,22);octo(m,0,0,1.8,20.2,23,BLA,ARD,5,1);[rempart(m,(s*4,-1),(s*10.6,-3),5.4,P1,.9) for s in(-1,1)];return m
def auvers():
    m=M();socle(m,13,16,GAZ);g,y=romane(9,20,10.5,P1,h_('#c9704f'),3.4,4,ros=1.4);coller(m,g,0,0,-1);tourc(m,0,-4,6,9,17.5,P1,BLA,3.2,2);q=M();ni.toit2(q,3,3,17.5,1.35,h_('#7a86a8'),.4,nz(),None,P1);coller(m,q,0,0,-4);m.boite(-11,11,.12,.2,11,13,h_('#e3cf9f'),.05)
    for i in range(26 if FIN[0] else 8):x=-11+i*22/(26 if FIN[0] else 8);mo.boule(m,x,.1,14.4+.4*np.sin(i*2.1),.42,.7,[h_('#e8b84a'),HER,h_('#d8d34a')][i%3],6)
    q=M();[q.barre(a,b,.07,BOI,5) for a,b in(((-.7,0,.3),(0,2.3,0)),((.7,0,.3),(0,2.3,0)),((0,0,-.8),(0,2.3,0)))];q.boite(-.65,.65,1.0,2.0,.12,.2,h_('#6f9fd0'),.02);coller(m,q,8.4,.1,11.4,2.6);return m      # le chevalet du peintre
def hautvillers():
    m=M();socle(m,20,14,GAZ);g,y=romane(8,17,8.6,BLO,LAU,0,4);coller(m,g,-9,0,-3);clocher(m,-9,-3,4,14,BLO,ARD,7,1,8,BLA,8);coller(m,corps(17,8,7,BLO,2,3.6,1.2,None,.2,'mansarde',.6,BLA,None,2.9,co=ARD),6.6,0,-6);vigne(m,-3,18,3,11.4,7 if FIN[0] else 4);[m.tour(x,z,[(.5,.1),(.62,.6),(.5,1.1),(0,1.1)],BOI,10) for x,z in((-4,-.4),(-2.6,-.4),(-3.3,.7))];return m
def halle_bois(w,l,n,co,chapeau=True):
    m=M();h=3.4;[m.boite(x-.2,x+.2,.1,h,z-.2,z+.2,CHA,.06) for x in np.linspace(-w/2,w/2,n) for z in np.linspace(-l/2,l/2,4)];ni.toit4(m,w/2,l/2,h,1.55,co,1.0,nz());[m.boite(-w/2-.2,w/2+.2,h-.35,h,z-.18,z+.18,CHA,.05) for z in np.linspace(-l/2,l/2,4)];[m.boite(x-.18,x+.18,h-.35,h,-l/2-.2,l/2+.2,CHA,.05) for x in(-w/2,w/2)]
    if FIN[0]:[m.barre((x,2.2,s*l/2),(x+q*.95,h-.2,s*l/2),.09,CHA,4) for x in np.linspace(-w/2,w/2,n) for s in(-1,1) for q in(-1,1) if abs(x+q*.95)<w/2]
    if chapeau:H=h+1.55*l/2;octo(m,0,0,1.0,H-1.2,H+.8,h_('#e6d8b4'),co,2.6,1)
    return m
def milly():
    m=M();socle(m,20,11);coller(m,halle_bois(32,14,9,ni.TUI));r=np.random.default_rng(6);[mo.etal(m,x,.14,3.8,0,i,r) for i,x in enumerate(np.arange(-13,14,5.2))] if FIN[0] else 0;return m
def lyons():
    m=M();socle(m,21,15);coller(m,halle_bois(18,10,6,h_('#a8654a')),0,0,4);[coller(m,maison_bois(7.6,8,7.4,c,i,h_('#8a5a48')),x,0,-9) for i,(x,c) in enumerate(((-13,h_('#f0dcb0')),(-4.6,h_('#e6b08a')),(3.8,h_('#f3ead0')),(12.2,h_('#d8c08a'))))];r=np.random.default_rng(2);[mo.etal(m,x,.14,4,0,i,r) for i,x in enumerate((-5.6,0,5.6))] if FIN[0] else 0;return m
def barbizon():
    m=M();socle(m,15,12,GAZ);g=corps(17,8.4,6.4,h_('#efe2c4'),2,3.3,1.2,None,.0,'tuile',.95,BLA,h_('#5f8f7a'),2.9,co=ni.TUI,trous=((-1.2,1.2),));F=faces(g,8.5,4.2)[0];porteg(F,0,0,1.5,2.7,h_('#5f8f7a'),BLA);mot(F,'AUBERGE DES PEINTRES',0,3.1,.55,BLA,11,h_('#7a4e30'),.12);coller(m,g,0,0,-4)
    for i,x in enumerate((-7,-2.4,3,7.6)):q=M();[q.barre(a,b,.06,BOI,5) for a,b in(((-.6,0,.3),(0,2.1,0)),((.6,0,.3),(0,2.1,0)),((0,0,-.7),(0,2.1,0)))];q.boite(-.62,.62,.95,1.85,.1,.18,[h_('#8fc06a'),h_('#6f9fd0'),h_('#e8b84a'),h_('#e08a6a')][i],.02);q.boite(-.62,.62,.95,1.3,.17,.2,[h_('#c9a368'),h_('#5f8f5a'),h_('#8a5a40'),h_('#5f7fb0')][i],0);coller(m,q,x,.14,5.4,(-1)**i*.4)
    [mo.massif(m,x,.14,1.0,.7,i) for i,x in enumerate((-7,-4.4,4.4,7))];arbres(m,[(-12.6,6),(12.6,7),(-12.6,-8),(12.8,-7)],5,.95);return m
def verzenay():
    m=M();socle(m,17,16,TER);B_=h_('#f4efe2');m.tour(0,-3,[(3.4,-2),(3.0,.6),(2.3,17),(2.9,17.5),(2.9,18.2)],B_,20 if FIN[0] else 9);m.tour(0,-3,[(1.6,18.1),(1.6,20.6)],VR,14);m.tour(0,-3,[(2.0,20.5),(1.6,21.6),(.05,23)],h_('#b8402f'),14);A=np.linspace(0,2*pi,17);[m.barre((2.8*np.cos(a),18.2,-3+2.8*np.sin(a)),(2.8*np.cos(a),19.2,-3+2.8*np.sin(a)),.05,BLA,4) for a in A[:-1]];[m.barre((2.8*np.cos(a),19.2,-3+2.8*np.sin(a)),(2.8*np.cos(b),19.2,-3+2.8*np.sin(b)),.07,BLA,4) for a,b in zip(A[:-1],A[1:])]
    [baie(Face(m,((3.0-.041*y)*np.sin(b),y,-3+(3.0-.041*y)*np.cos(b)),(np.cos(b),0,-np.sin(b)),(np.sin(b),0,np.cos(b))),0,0,.9,1.5,.45,BLA,VERRE2,0,0) for y,b in((5,0),(9,1),(9,-1),(13,0))];coller(m,corps(9,6,4,B_,1,4,1.2,2,.4,'tuile',.6,BLA,None,2.6,co=h_('#b8644a')),-6.6,0,-7);porteg(Face(m,(0,0,.02),(1,0,0),(0,0,1)),0,0,1.4,2.5,h_('#b8402f'),BLA);vigne(m,-15.6,-3.4,1.5,14.6,8 if FIN[0] else 4);vigne(m,4,15.8,-13,14.6,14 if FIN[0] else 6);return m      # le phare au milieu des vignes
def laguiole():
    m=M();socle(m,9,8);P_=GRA;galet(m,-4,4,-.5,.8,-2.6,2.6,P_,.5);galet(m,-3.4,3.4,.7,2.4,-2.1,2.1,P_,.35);y=2.4;B_=h_('#6a5238');n=12 if FIN[0] else 7      # le taureau de bronze
    for t in np.linspace(-1,1,17):f=1/(1+np.exp(-9*(t-.2)));mo.boule(m,t*1.9,y+1.0-.08*t,0,.98-.12*abs(t)+.18*f,1.75+.35*f,B_,n)
    mo.boule(m,2.9,y+1.5,0,.62,1.25,B_,n);mo.boule(m,3.45,y+1.25,0,.42,.8,B_,n);[(m.barre((3.05,y+2.45,s*.35),(3.35,y+2.65,s*1.0),.11,BLA,6),m.barre((3.35,y+2.65,s*1.0),(3.75,y+3.05,s*1.05),.07,BLA,6),mo.boule(m,2.85,y+2.1,s*.68,.18,.3,B_,6)) for s in(-1,1)]
    [(m.barre((x,y+1.5,z),(x+.1,y+.75,z),.32,B_,8),m.barre((x+.1,y+.75,z),(x,y+.05,z),.17,B_,8)) for x in(-1.6,1.9) for z in(-.55,.55)];m.barre((-2.7,y+2.3,0),(-3.05,y+1.0,0),.08,B_,5);mo.boule(m,-3.05,y+.65,0,.16,.45,B_,6);[mo.massif(m,x,.14,z,.7,i) for i,(x,z) in enumerate(((-6.6,5),(6.6,5),(-6.6,-5),(6.6,-5)))];[mo.banc(m,x,.14,6.2,0) for x in(-3,3)];return m
def camembert():
    m=M();socle(m,17,13,GAZ);coller(m,maison_bois(9,8,6.6,h_('#f3ead0'),0,h_('#9a7a50')),-9,0,-5);coller(m,maison_bois(11,8,6,h_('#f0dcb0'),1,h_('#9a7a50')),3,0,-6)      # la ferme et le fromage geant
    for i,(r,y0,y1,c) in enumerate(((3.6,.1,.5,BOI),(3.2,.5,2.2,h_('#f7f2e2')))):m.tour(5.6,6,[(r,y0),(r+.1,(y0+y1)/2),(r,y1),(r-.25,y1+.08),(0,y1+.08)],c,28 if FIN[0] else 12,.55 if i else 0,2*pi)
    if FIN[0]:[m.quad((5.6,.5,6),(5.6+3.2*np.sin(a),.5,6+3.2*np.cos(a)),(5.6+3.2*np.sin(a),2.2,6+3.2*np.cos(a)),(5.6,2.2,6),h_('#f0d98a'),(s*np.cos(a),0,-s*np.sin(a))) for a,s in((.55,-1),(0,1))]
    V_=h_('#f6f1e4')
    for x,z,a in((-10,5,.4),(-5,8,2.2),(-12,9,1.2)):
        g=M();[mo.boule(g,0,.75,t*.62,.46,.85,V_ if i%2 else h_('#8a5a3a'),9) for i,t in enumerate(np.linspace(-1,1,6))];mo.boule(g,0,1.25,1.05,.27,.5,V_,8);mo.boule(g,0,1.15,1.32,.18,.28,h_('#e0a898'),7);[g.barre((s*.24,.9,q),(s*.24,.02,q),.09,V_,6) for s in(-1,1) for q in(-.5,.55)];[g.barre((s*.15,1.65,1.0),(s*.34,1.85,1.05),.04,BLA,4) for s in(-1,1)];coller(m,g,x,.1,z,a)
    arbres(m,[(-14.5,1),(14,-9),(13.6,9.6)],8,.95);return m
def ambert():
    m=M();socle(m,14,14);P_=h_('#efe2c4');n=32 if FIN[0] else 12;m.tour(0,0,[(9.6,-1.2),(9.6,9.2),(10.3,9.6),(10.3,10.2)],P_,n);m.tour(0,0,[(10.5,10.1),(7.2,13.0),(3.0,14.2)],ni.TUI,n);m.tour(0,0,[(3.0,14.0),(3.0,15.6)],VR,18);m.tour(0,0,[(3.4,15.5),(1.6,16.8),(.05,17.4)],ARD,18);K=18      # la mairie toute ronde
    for i in range(K):
        a=i*2*pi/K;f=lambda r,b:Face(m,(r*np.sin(b),0,r*np.cos(b)),(np.cos(b),0,-np.sin(b)),(np.sin(b),0,np.cos(b)));F=f(9.62,a)
        if i:baie(F,0,.2,2.0,4.4,1.0,BLA,VERRE if i%3 else SOM,1,1)
        else:porteg(F,0,0,2.2,4.4,BOI,BLA)
        baie(F,0,6.0,1.3,2.3,.3,BLA,VERRE,1,1);b=a+pi/K;colonne(m,9.9*np.sin(b),9.9*np.cos(b),0,5.2,.3,BLA,8)
    m.tour(0,0,[(9.62,5.1),(10.2,5.25),(10.2,5.6),(9.62,5.75)],BLA,n);horloge(m,0,12.4,8.2,.01);mot(Face(m,(0,0,10.45),(1,0,0),(0,0,1)),'MAIRIE',0,9.55,.55,h_('#2f5f86'),5,None,.02);[mo.lampadaire(m,x,.14,12,0) for x in(-7,7)] if FIN[0] else 0;return m
def bort():
    m=M();g=np.random.default_rng(4);socle(m,18,10,GAZ)      # les orgues : un mur de colonnes de lave
    for i in range(44 if FIN[0] else 16):
        k=44 if FIN[0] else 16;x=-15.4+i*30.8/(k-1);h=13+3.5*np.sin((x+15.4)/.7*.21)+1.6*g.random();r=.62*(44/k)
        for q in range(2):m.tour(x+q*.3,-2-q*1.7-1.5*np.cos(x*.12),[(r*1.1,-2.4),(r,1),(r*.97,h+q*1.4-.5),(r*.8,h+q*1.4),(0,h+q*1.4+.05)],(LAV,h_('#7d7672'),h_('#625d5c'))[int(g.integers(3))],6)
    for i in range(16):x=-15+i*2;mo.boule(m,x,13+3.5*np.sin((x+15.4)/.7*.21)+1.2,-4.4,1.1,1.3,FEU_[i%3],7)
    [mo.boule(m,-15+30*g.random(),-.2,2+5*g.random(),.4+.5*g.random(),.9,LAV,7) for _ in range(16)];arbres(m,[(-14,6.6),(13,7),(6,5.4)],3,.8);return m
def brioude():
    m=M();socle(m,14,19);R_=h_('#c98a6a');g,y=romane(11,27,12.6,R_,ni.TUI,3.8,6);coller(m,g,0,0,-1);clocher(m,0,10.4,6.4,22,R_,ARD,8,2,8);porteg(Face(m,(0,0,13.62),(1,0,0),(0,0,1)),0,0,2.4,4.2,h_('#8a3f30'),BLA);octo(m,0,-7,3.4,14.2,21,h_('#b8765a'),ni.TUI,4.2,2)
    if FIN[0]:[m.tour(0,-14.5,[(4.80,y_),(4.80,y_+.42)],(BLA,h_('#4f4a4c'),h_('#d8a93f'))[i%3],18,pi/2,3*pi/2) for i,y_ in enumerate(np.arange(5.6,8.4,.45))]      # le chevet de pierres de couleur
    return m
def chevreuse():
    m=M();rocher(m,(19,14),6,h_('#c9b88f'),26,9);g=castel([(-10,5),(9,6),(11,-5),(-9,-7)],4.6,2.1,4.2,P2,ARD,[1,1,0,1],[3,3,2,3]);q=M();ni.murs(q,4.2,3.2,-1,12.4,.3,P2);[baie(F,0,7,1.2,2.4,.6,BLA,VERRE2,1,1) for F in faces(q,4.2,3.2)];ni.toit4(q,4.2,3.2,12.4,2.0,h_('#a8553f'),.4,nz(),True);coller(g,q,-1,0,-1);coller(m,g,0,5.9,0);return m
def issoudun():
    m=M();rocher(m,(12,11),5,GAZ,24,2);B_=h_('#f2ead4');m.tour(0,0,[(6,3),(5.4,6),(5.2,25),(5.9,25.6),(5.9,26.4)],B_,24 if FIN[0] else 10);[m.boite(5.5*np.sin(a)-.42,5.5*np.sin(a)+.42,26.4,27.6,5.5*np.cos(a)-.42,5.5*np.cos(a)+.42,B_,.12) for a in np.arange(13)*2*pi/13];m.add([(0,26,0)]+[(5.6*np.sin(a),26,5.6*np.cos(a)) for a in np.linspace(0,2*pi,17)],(0,1,0),sombre(B_,.9),[[0,i+1,i+2] for i in range(16)])
    [baie(Face(m,(5.3*np.sin(b),y,5.3*np.cos(b)),(np.cos(b),0,-np.sin(b)),(np.sin(b),0,np.cos(b))),0,0,1.1,2.6,.55,BLA,VERRE2,1,1) for y,b in((11,0),(17,0),(17,1.3),(17,-1.3),(21,.6),(21,-.6))];porteg(Face(m,(0,4.9,5.55),(1,0,0),(0,0,1)),0,0,1.7,3.1,BOI,BLA);drapeau(m,0,26,0,4);return m
def marvejols():
    m=tourporte(6,6.4,12.4,GRA,ARD,3.0,4.6,'pyr',3.6);socle(m,11,8)
    for s in(-1,1):tourelle(m,s*5.6,1.6,3.0,12,6.4,GRA,ARD,18 if FIN[0] else 9,2)
    return m
def sierck():
    m=M();rocher(m,(20,14),7.5,h_('#b99a80'),28,12);g=castel([(-12,5),(1,7),(12,4),(10,-7),(-11,-6)],6,3.0,4.6,GRE,ARD,[0,0,1,0,1],[2.4,1.6,4,2,3.4]);coller(g,corps(9,6,5.6,GRE,1,5.6,1.2,2.4,.4,'tuile',.7,BLA,None,2.6,co=ARD),0,0,-2.6);drapeau(g,-12,8.4,5,4);coller(m,g,0,7.4,0);return m
def sainte_adresse():
    m=M();socle(m,16,12,GAZ)      # les villas au balcon sur la mer et le pain de sucre
    m.tour(-9.6,3,[(3.4,-1),(3.2,1),(2.9,4),(2.2,7.4),(1.2,9.8),(0,10.8)],BLA,24 if FIN[0] else 10);croix(m,-9.6,10.6,3,1.2,ORO);g=corps(11,9,9,h_('#f3e4c4'),3,3.6,1.3,None,.3,'mansarde',.8,BLA,h_('#4f8fae'),2.8,co=ARD);coller(m,g,3.4,0,-3);tourelle(m,9.4,1.2,2.3,11,5.4,h_('#f3e4c4'),ARD,16 if FIN[0] else 8,3);[m.boite(-1.6,8.4,y,y+.2,1.4,3.0,BLA,.06) for y in(3.6,6.4)];[m.barre((x,y,2.9),(x,y+.9,2.9),.05,BLA,4) for y in(3.7,6.5) for x in np.arange(-1.5,8.5,.6 if FIN[0] else 2.5)];[m.barre((-1.6,y,2.9),(8.4,y,2.9),.08,BLA,5) for y in(4.6,7.4)];[mo.parasol(m,x,.14,7.4,i,1.4,nz()) for i,x in enumerate((-3,1.4,5.8))];arbres(m,[(13.4,8),(-13.6,-8)],2,.8);return m
QUI=dict(vezelay='Vézelay',cluny='Cluny',semur='Semur-en-Auxois',conques='Conques',trinite='Vendôme',verneuil='Verneuil-sur-Avre',deauville='Deauville',trouville='Trouville',cabourg='Cabourg',tournon='Tournon-sur-Rhône',rodez='Rodez',longwy='Longwy',riquewihr='Riquewihr',selestat='Sélestat',eguisheim='Eguisheim',saint_quentin='Saint-Quentin',guise='Guise',obernai='Obernai',thann='Thann',phalsbourg='Phalsbourg',chinon='Chinon',moret='Moret-sur-Loing',jumieges='Jumièges',bar_le_duc='Bar-le-Duc',auvers='Auvers-sur-Oise',hautvillers='Hautvillers',milly='Milly-la-Forêt',lyons='Lyons-la-Forêt',barbizon='Barbizon',verzenay='Verzenay',laguiole='Laguiole',camembert='Camembert',ambert='Ambert',bort='Bort-les-Orgues',brioude='Brioude',chevreuse='Chevreuse',issoudun='Issoudun',marvejols='Marvejols',sierck='Sierck-les-Bains',sainte_adresse='Sainte-Adresse')
REF={k:([globals()[k]],None) for k in QUI}
LIEUX={k:(lambda f:lambda:(f(),0,0))(globals()[k]) for k in QUI};OU={k:(0,0) for k in QUI};VILLES={}
for k,v in QUI.items():VILLES.setdefault(v,[]).append(k)
