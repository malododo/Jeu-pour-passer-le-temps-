# lieux_villes.py : les vrais lieux de Paris, Marseille et Lyon, dessines un par un avec les memes morceaux ronds que ceux de Nice. Facade vers +z. LIEUX[nom]() rend (maillage, annee, fin)
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from lieux_nice import *
import lieux_nice as ln
PB=h_('#f1e4c6');PC=h_('#e6d5b0');VI=[h_('#4f7fb8'),h_('#b8504a'),h_('#6a9a5a'),h_('#d8a93f')];BRO=h_('#5f8a78');ACI=h_('#4d6b72')
def palais(w,l,h,mur=PB,ne=3,h0=None,toit='mansarde',enc=BLA,tr=3.0,co=ARD,trous=(),f0=1,volet=None):return corps(w,l,h,mur,ne,h0 or h*.4,1.2,None,0,toit,.4,enc,volet,tr,f0=f0,co=co,trous=trous)
def pavillon(m,x,z,w,l,h,mur=PB,H=5.5,co=ARD,ne=3,enc=BLA):
    """pavillon d'angle : plus haut, comble rond tres haut, epis dores"""
    g=corps(w,l,h,mur,ne,h*.4,1.2,None,.3,'plat',.4,enc,None,2.6,f0=.5);ni.comble(g,w/2,l/2,h,H,co,1.5)
    for s in(-1,1):g.barre((s*(w/2-1.7),h+H-.1,0),(s*(w/2-1.7),h+H+1.7,0),.07,ORO,5);mo.boule(g,s*(w/2-1.7),h+H+1.0,0,.2,.4,ORO,7)
    coller(m,g,x,0,z)
def rang(m,x0,x1,n,z,y0,y1,r,co=BLA):
    for x in np.linspace(x0,x1,n):colonne(m,x,z,y0,y1,r,co,10)
def halle(m,x,w,z0,z1,h,f,co=ACI,n=12,pas=6,verr=(3,4,5,6,7,8)):
    """grande verriere de gare : arceaux de fer, verre au milieu, zinc sur les cotes, murs bas"""
    A=np.linspace(0,pi,n+1);a=w/2;L=[(x+a*np.cos(t),h+f*np.sin(t)) for t in A]
    for k in range(n):
        (x0,y0),(x1,y1)=L[k],L[k+1];t=(A[k]+A[k+1])/2;m.quad((x0,y0,z1),(x1,y1,z1),(x1,y1,z0),(x0,y0,z0),VR if k in verr else ZIN,(np.cos(t),np.sin(t),0))
    for z in np.arange(z1,z0-.1,-pas):
        for k in range(n):m.barre((*L[k],z),(*L[k+1],z),.16,co,5)
    for s in(-1,1):m.boite(*sorted((x+s*a,x+s*(a-.4))),-1,h,z0,z1,PC,.05)
    poly(m,L[::-1][::-1],z1+.02,VR);q=M();poly(q,[(-p[0],p[1]) for p in L],0,VR);coller(m,q,0,0,z0-.02,pi) if x==0 else None
    for i in range(1,6):u=x-a+w*i/6;m.barre((u,h,z1+.06),(u,h+f*np.sqrt(max(0,1-((u-x)/a)**2)),z1+.06),.12,co,5)
    m.barre((x-a,h,z1+.06),(x+a,h,z1+.06),.2,co,6)
def fleche(m,x,z,y,r,h,co=ARD,n=8):
    m.tour(x,z,[(r*1.12,y),(r*.95,y+h*.05),(r*.5,y+h*.42),(r*.2,y+h*.78),(.05,y+h)],co,n);m.barre((x,y+h-.1,z),(x,y+h+1.2,z),.06,ORO,5);mo.boule(m,x,y+h+.1,z,.2,.4,ORO,7)
def tourelle(m,x,z,r,y1,H,mur=PB,co=ARD,n=16,fen=3):
    """tour ronde, toit en poivriere un peu galbe"""
    m.tour(x,z,[(r*1.1,-1.2),(r*1.08,.6),(r,1.0),(r,y1-.7),(r*1.16,y1-.35),(r*1.16,y1)],mur,n)
    for e in range(fen):
        for a in(-.9,0,.9):y=2.2+e*(y1-3.4)/fen;F=Face(m,(x+r*np.sin(a),y,z+r*np.cos(a)),(np.cos(a),0,-np.sin(a)),(np.sin(a),0,np.cos(a)));baie(F,0,0,.75,1.7,.37,BLA,VERRE2,0,0,.1)
    m.tour(x,z,[(r*1.3,y1-.05),(r*1.05,y1+H*.12),(r*.52,y1+H*.52),(.06,y1+H)],co,n);m.barre((x,y1+H-.1,z),(x,y1+H+1,z),.05,ORO,5)
def arcade(m,F,x0,x1,n,y,w,h,enc=BLA,co=VERRE,t=1):
    for x in(np.arange(n)+.5)*(x1-x0)/n+x0:baie(F,x,y,w,h,w/2,enc,co,t,1)
def arche_(w,l,h,pw,ph,mur=PB,enc=BLA,bas=True):
    """arc de triomphe : un bloc rond aux coins, un grand passage, corniches, bas-reliefs"""
    m=M();a=w/2;pr=pw/2;e=(w-pw)/2
    for s in(-1,1):
        g=M();ni.murs(g,e/2,l/2,-1.2,ph-pr,.35,mur,(1.2,sombre(enc,.93)));coller(m,g,s*(a-e/2),0,0)
        for q in(-1,1):q_=M();L=arc(-e*.3,e*.3,1.9,ph*.5,e*.3,9);poly(q_,L,0,sombre(mur,.9));cadre(q_,L,.16,-.03,.14,enc);heros(q_,0,2.2,.12,min(2.4,ph*.36),sombre(enc,.92),False);coller(m,q_,s*(a-e/2),0,q*(l/2+.05),0 if q>0 else pi)
    T=np.linspace(0,pi,13);y0=ph-pr
    for q in(-1,1):          # la facade au-dessus du cintre
        z=q*l/2
        for A,B in zip(T[:-1],T[1:]):
            p=[(pr*np.cos(t),y0+pr*np.sin(t),z) for t in(A,B)];u=[(a*(1-2*(t/pi)),h,z) for t in(A,B)];m.quad(p[0],u[0],u[1],p[1],mur,(0,0,q))
        for s in(-1,1):m.quad((s*pr,y0,z),(s*a,y0,z),(s*a,h,z),(s*pr,y0,z),mur,(0,0,q));
        for A,B in zip(T[:-1],T[1:]):m.barre((pr*1.03*np.cos(A),y0+pr*1.03*np.sin(A),z+q*.06),(pr*1.03*np.cos(B),y0+pr*1.03*np.sin(B),z+q*.06),.2,enc,6)
    for A,B in zip(T[:-1],T[1:]):m.quad((pr*np.cos(A),y0+pr*np.sin(A),-l/2),(pr*np.cos(B),y0+pr*np.sin(B),-l/2),(pr*np.cos(B),y0+pr*np.sin(B),l/2),(pr*np.cos(A),y0+pr*np.sin(A),l/2),sombre(enc,.93),(-np.cos((A+B)/2),-np.sin((A+B)/2),0))
    for s in(-1,1):m.quad((s*a,y0-.01,-l/2),(s*a,y0-.01,l/2),(s*a,h,l/2),(s*a,h,-l/2),mur,(s,0,0))
    galet(m,-a-.5,a+.5,h-.1,h+.6,-l/2-.5,l/2+.5,enc,.5);galet(m,-a+.2,a-.2,h+.5,h+h*.15,-l/2+.2,l/2-.2,mur,.4);galet(m,-a-.1,a+.1,h+h*.15-.05,h+h*.15+.4,-l/2-.1,l/2+.1,enc,.4);return m
def temple(w,l,h,nx,nz,mur=PB,enc=BLA,fr=True,co=ZIN):
    """palais a colonnes tout autour, sur un grand socle a marches"""
    m=M();a,b=w/2,l/2
    for i in range(5):galet(m,-a-1.9+i*.38,a+1.9-i*.38,-1 if i==0 else i*.34-.05,(i+1)*.34,-b-1.9+i*.38,b+1.9-i*.38,PC,.8)
    y=1.7;g=corps(w-3.6,l-3.6,h-1.2,mur,2,(h-1.2)*.55,1.3,None,.65,'plat',.3,enc,None,3.4);coller(m,g,0,y-.05,0);rang(m,-a+.5,a-.5,nx,b-.5,y,y+h-1.4,.52,enc);rang(m,-a+.5,a-.5,nx,-b+.5,y,y+h-1.4,.52,enc)
    for x in(-a+.5,a-.5):[colonne(m,x,z,y,y+h-1.4,.52,enc,10) for z in np.linspace(-b+.5,b-.5,nz)[1:-1]]
    galet(m,-a-.2,a+.2,y+h-1.4,y+h-.3,-b-.2,b+.2,enc,.3);galet(m,-a-.6,a+.6,y+h-.32,y+h+.1,-b-.6,b+.6,enc,.4)
    if fr:fronton(m,-a,a,y+h+.1,3.0,-b,b,enc,co)
    else:ni.terrasse(m,a-.2,b-.2,y+h,enc,np.random.default_rng(1));galet(m,-a+4,a-4,y+h,y+h+2.2,-b+3,b-3,mur,.8,4,co)
    return m,y+h
def rose(m,x,y,z,r,enc=BLA):
    disque(m,x,y,z,r,h_('#5b6fae'),enc,20)
    for k in range(8):a=k*pi/4;disque(m,x+r*.58*np.cos(a),y+r*.58*np.sin(a),z+.05,r*.24,VI[k%4],None,8);m.barre((x,y,z+.08),(x+r*np.cos(a+pi/8),y+r*np.sin(a+pi/8),z+.08),r*.05,enc,4)
    disque(m,x,y,z+.07,r*.22,VI[3],enc,10)
def ogive(F,x,y,w,h,co=VERRE2,enc=BLA):
    """haute fenetre de vitrail"""
    baie(F,x,y,w,h,w*.7,enc,co,0,0);c0=F.o.copy();F.o=c0+F.u*x+[0,y,0];g=M()
    for i in range(4):
        for s in(-1,1):g.boite(s*w*.24-w*.17,s*w*.24+w*.17,.25+i*h*.19,.25+i*h*.19+h*.14,.03,.06,VI[(i+(s>0))%4],0)
    g.boite(-.05,.05,0,h*.85,.03,.12,enc,0);F.pose(g);F.o=c0
def contrefort(m,x,z,h,co=BLA,s=1):m.boite(*sorted((x,x+s*1.3)),-1,h*.62,z-.35,z+.35,co,.06);m.boite(*sorted((x,x+s*.8)),h*.6,h,z-.3,z+.3,co,.06);m.tour(x+s*.45,z,[(.34,h-.05),(.3,h+.5),(.05,h+1.9)],co,8)
# ------------------------------------------------------------------------------------------------ Paris
def gare_lyon():
    m=M();g=palais(44,11,12.5,PB,3,5.6,'mansarde',BLA,3.4);F=faces(g,22,5.5)[0]
    for x in(-13,-6.5,0,6.5,13):baie(F,x,.3,4.6,7.6,2.3,BLA,VR,3,2,.35)
    coller(m,g);galet(m,-19,17,7.9,8.4,5.4,7.0,BLA,.3);mot(Face(m,(0,0,5.55),(1,0,0),(0,0,1)),'GARE DE LYON',-1,10.2,.95,h_('#2f5f86'),14,BLA,.3)
    x,z=19.5,3.4;m.tour(0,0,[(.01,-1),(.01,-.9)],PB,4);g=M();ni.murs(g,3.1,3.1,-1.2,24,.7,PB,(1.4,BLA))
    for Fk in faces(g,3.1,3.1):
        for y in(3,7,11,15):baie(Fk,0,y,1.3,2.6,.65,BLA,VERRE,1,0)
        disque_=M();disque(disque_,0,0,.05,1.9,BLA,ORO,24);horloge(disque_,0,0,.1,1.7);Fk.o[1]=21.3;Fk.pose(disque_);Fk.o[1]=0
    ni.bandeau(g,3.1,3.1,18.4,.5,.5,BLA);ni.bandeau(g,3.1,3.1,23.7,.6,.7,BLA);ni.comble(g,3.1,3.1,24.2,4.2,ZIN,1.7)
    for a in(-1,1):
        for b in(-1,1):g.tour(a*2.9,b*2.9,[(.5,24.2),(.42,25.2),(.05,26.6)],BLA,8)
    g.tour(0,0,[(1.2,28.3),(1.0,29.6),(1.25,29.8),(.1,31.8)],ZIN,10);g.barre((0,31.7,0),(0,33.4,0),.07,ORO,5);coller(m,g,x,0,z);halle(m,-2,34,-31,-5.6,8.5,7,ACI);return m,1900,0
def gare_nord():
    m=M();w=46
    for x,hh,r in((-15.5,10.5,8),(15.5,10.5,8),(0,15,12)):
        g=M();ni.murs(g,r,4.5,-1.2,hh,.6,PB,(1.2,BLA));F=faces(g,r,4.5)[0];q=r*.52;baie(F,0,4.8,2*q,hh-5.2,min(q,hh*.4),BLA,VR,5,3,.4);[porteg(F,s,.1,2.0,3.4,BOI,BLA) for s in((-3.6,0,3.6) if r>10 else(-2.6,2.6))]
        for s in(-1,1):
            g.boite(s*(r-1.3)-.95,s*(r-1.3)+.95,-1,hh+.3,4.4,5.3,BLA,.14);heros(g,s*(r-1.3),hh+.6,4.6,2.6,sombre(BLA,.95))
        fronton(g,-r,r,hh,r*.34,-4.5,4.6,BLA,ZIN)
        if r>10:heros(g,0,hh+r*.34+.5,3.6,3.2,sombre(BLA,.95));horloge(g,0,hh-.4,4.75,.9)
        coller(m,g,x,0,0 if r<10 else 1.2)
    for s in(-1,1):coller(m,palais(8,9,9.5,PB,2,5,'mansarde'),s*26.5,0,-.5)
    halle(m,0,44,-31,-4,9,8,h_('#5b7f86'),14);mot(Face(m,(0,0,5.75),(1,0,0),(0,0,1)),'GARE DU NORD',0,3.95,.62,h_('#2f5f86'),9,BLA,.2);return m,1864,0
def hdv_paris():
    m=M();coller(m,palais(38,15,12.6,PB,3,5.2,'mansarde',BLA,2.9,ARD,((-5,5),)))
    for x in(-20.5,20.5):pavillon(m,x,.8,8.4,17,14.2)
    for x in(-9.5,9.5):pavillon(m,x,1.2,6.2,14.5,13.6,H=6.2)
    g=corps(12.4,16.6,12.4,PB,2,6,1.5,None,.75,'plat',.3,BLA,None,2.9);g.boite(-3,3,12,16.2,6.4,8.5,PB,.2);horloge(g,0,14.3,8.6,1.35);fronton(g,-3.1,3.1,16.2,1.6,5.6,8.5,BLA,ARD);ni.comble(g,5.6,7,12.4,4.6,ARD,1.4);g.tour(0,0,[(1.6,16.8),(1.5,19.6),(1.9,19.8),(1.9,20.2),(1.1,20.6),(1.0,22.4),(1.3,22.6),(.08,25.4)],BLA,8)
    for k in range(8):a=k*pi/4+pi/8;g.boite(1.5*np.sin(a)-.2,1.5*np.sin(a)+.2,17.2,19.2,1.5*np.cos(a)-.2,1.5*np.cos(a)+.2,VERRE2,0)
    drapeau(g,0,25,0,4);coller(m,g,0,0,.8)
    for x in np.linspace(-18,18,10):
        if abs(abs(x)-9.5)>3 and abs(x)>5.5:heros(m,x,5.1,8.0,1.9,sombre(BLA,.96),False)
    perron(m,11,3,9.1);return m,1882,0
def conciergerie():
    m=M();coller(m,palais(44,11,10.5,PB,3,4.2,'plat',BLA,3.0,f0=.6,trous=((-9,9),)));q=M();ni.toit2(q,22,5.5,10.5,.85,ARD,.4,0,None,PB);coller(m,q)
    for x,h,r in((-6.5,12.5,2.5),(6.5,12.5,2.5),(15.5,11,2.2)):tourelle(m,x,5.2,r,h,7.5)
    g=M();ni.murs(g,2.9,2.9,-1.2,17.5,.55,PB,(1.2,BLA));F=faces(g,2.9,2.9)
    for Fk in(F[0],F[3]):
        [baie(Fk,0,y,1.1,2.3,.55,BLA,VERRE,1,0) for y in(2,9.6,13.2)];q=M();galet(q,-1.4,1.4,0,3.2,-.1,.3,h_('#3f5fa8'),.2);horloge(q,0,1.6,.35,1.1);fronton(q,-1.5,1.5,3.3,.8,-.1,.5,ORO,h_('#3f5fa8'));Fk.o[1]=5.1;Fk.pose(q);Fk.o[1]=0
    ni.bandeau(g,2.9,2.9,17.2,.6,.5,BLA);ni.comble(g,2.9,2.9,17.8,3.4,ARD,1.5);g.tour(0,0,[(1.1,21),(1.0,22.6),(1.3,22.8),(.06,25.6)],ARD,8);coller(m,g,-23,0,3.4);return m,0,0
def ste_chapelle():
    m=M();w,l,h=9.5,22,15.5;g,yf=navire(w,l,h,PB,BLA,.95,ARD,None,1,.1);g=M();ni.murs(g,w/2,l/2,-1.2,h,.6,PB,(1.2,BLA));q=M();yf=ni.toit2(q,l/2,w/2,h,.95,ARD,.45,0,None,PB);coller(g,q,0,0,0,pi/2)
    for s in(-1,1):
        F=faces(g,w/2,l/2)[1 if s>0 else 3]
        for x in(np.arange(5)+.5)*l/5-l/2:ogive(F,x,4.6,2.6,9.6)
        for z in np.linspace(-l/2+.5,l/2-.5,6):contrefort(g,s*w/2,z,h+.4,BLA,s)
    F=faces(g,w/2,l/2)[0];rose(g,0,10.4,l/2+.08,2.5);[ogive(F,x,.5,2.0,4.6,BOI) for x in(-1.5,1.5)]
    for s in(-1,1):g.tour(s*4.3,l/2,[(.95,-1),(.95,h+1.5),(1.1,h+1.7),(.05,h+6)],BLA,8)
    ogive(faces(g,w/2,l/2)[2],0,4.6,2.6,9.6);fleche(g,0,0,yf-1.2,1.15,14,h_('#4f6a7a'));coller(m,g);perron(m,5,3,l/2);return m,0,0
def vendome():
    m=M();dalle(m,6,6);galet(m,-2.6,2.6,-1,1.0,-2.6,2.6,PB,.4);galet(m,-2.1,2.1,.9,5.0,-2.1,2.1,BRO,.35);galet(m,-2.5,2.5,4.9,5.5,-2.5,2.5,BRO,.4);m.tour(0,0,[(1.75,5.4),(1.8,5.8),(1.5,6.1),(1.42,22),(1.75,22.4)],BRO,18)
    for i in range(110):      # la frise de bronze qui monte en tournant
        a,b=i*.72,(i+1)*.72;p=lambda t,k:(1.5*np.sin(t),6.5+k*.139,1.5*np.cos(t));m.barre(p(a,i),p(b,i+1),.1,sombre(BRO,1.18 if i%3 else .8),4)
    galet(m,-2,2,22.3,22.9,-2,2,BRO,.4);m.tour(0,0,[(1.1,22.8),(1.1,24),(.9,24.2),(.4,25)],BRO,12);heros(m,0,25,0,3.4,BRO);return m,0,0
def bastille():
    m=M();dalle(m,8,8);m.tour(0,0,[(6.2,-1),(6.2,.5),(6.0,.7),(4.6,.8),(4.6,2.4),(4.8,2.6),(4.4,2.9)],PB,28);galet(m,-2.4,2.4,2.8,6.4,-2.4,2.4,BLA,.4);galet(m,-2.8,2.8,6.3,6.9,-2.8,2.8,BLA,.4);m.tour(0,0,[(1.9,6.8),(1.95,7.2),(1.55,7.6),(1.5,13),(1.62,13.1),(1.62,13.5),(1.5,13.6),(1.46,18.6),(1.6,18.7),(1.6,19.1),(1.45,19.2),(1.4,24),(2.1,25.2),(2.2,25.9)],BRO,20)
    m.tour(0,0,[(1.0,25.8),(1.0,27.2),(1.2,27.3),(.5,27.9),(.45,28.4),(0,28.9)],ORO,12);heros(m,0,28.7,0,2.9,ORO,False)
    for s in(-1,1):m.add([(s*.2,30.9,-.1),(s*1.7,32.6,-.5),(s*1.5,31.4,-.4),(s*.5,30.0,-.2)],(0,0,1),ORO,[[0,1,2],[0,2,3]]);m.add([(s*.2,30.9,-.12),(s*1.7,32.6,-.52),(s*1.5,31.4,-.42),(s*.5,30.0,-.22)],(0,0,-1),ORO,[[0,1,2],[0,2,3]])
    return m,1840,0
def st_jacques():
    m=M();dalle(m,6,6,1.0);w=3.6;g=M();ni.murs(g,w,w,-1.2,24,.5,PB,(1.5,BLA))
    for F in faces(g,w,w):
        ogive(F,0,1.2,2.2,5.2,VERRE);[ogive(F,x,y,1.5,5.6,VERRE) for y in(8.4,16.4) for x in(-1.35,1.35)];[baie(F,0,y,.9,1.6,.45,BLA,sombre(PB,.85),0,0) for y in(6.7,14.4)]
    for y in(7.7,15.6,23.6):ni.bandeau(g,w,w,y,.45,.4,BLA)
    for a in(-1,1):
        for b in(-1,1):
            g.tour(a*w,b*w,[(1.0,-1),(1.0,24),(1.2,24.3),(.85,24.6),(.8,26),(.05,29)],BLA,8);[g.tour(a*w,b*w,[(1.12,y),(1.12,y+.4)],PB,8) for y in(7.6,15.5)]
    ni.terrasse(g,w,w,24,BLA,np.random.default_rng(1),0,True);statue(g,-w,26.6,-w,3) ;coller(m,g,0,.9,0);return m,0,0
def porte_denis():
    m=arche_(17,5,14.5,5.6,10.2);[m.add([(s*5.6-.9,3,q*2.72),(s*5.6+.9,3,q*2.72),(s*5.6,12.5,q*2.72)],(0,0,q),BLA,[[0,1,2]]) for s in(-1,1) for q in(-1,1)] ;return m,0,0
def st_sulpice():
    m=M();g,yf=navire(15,30,14,PB,BLA,.45,ARD,None,5,2.0);coller(m,g,0,0,-9)
    for s in(-1,1):coller(m,corps(6,26,7.5,PB,1,None,1.6,3.6,.8,'plat',.3,BLA,None,4.2),s*9.6,0,-9)
    g=M();ni.murs(g,11,2.6,-1.2,14.5,.5,PB,(1.2,BLA));F=faces(g,11,2.6)[0];[porteg(F,x,.6,2.4,4.6,BOI,BLA) for x in(-5,0,5)];[baie(F,x,8.4,2.0,4.6,1.0,BLA,VERRE,1,1) for x in(-5,0,5)];coller(m,g,0,0,5)
    for y0,y1,r in((.6,6.8,.55),(7.7,13.6,.48)):rang(m,-9.6,9.6,8,9.4,y0,y1,r)
    for y in(6.8,13.6):galet(m,-11.2,11.2,y,y+.95,7.4,10.3,BLA,.4)
    for s,H in((-1,27),(1,24.5)):
        g=M();ni.murs(g,2.9,2.9,-1.2,H-7,.5,PB);[baie(Fk,0,H-12.4,2.4,4.4,1.2,BLA,VERRE2,0,2) for Fk in faces(g,2.9,2.9)];ni.bandeau(g,2.9,2.9,H-7,.6,.5,BLA);g.tour(0,0,[(2.5,H-6.6),(2.5,H-1.2),(2.9,H-.9),(2.9,H-.3),(2.4,H)],PB,14);[F_.pose(M_) for F_,M_ in[]]
        for k in range(8):a=k*pi/4;Fk=Face(g,(2.5*np.sin(a),H-6,2.5*np.cos(a)),(np.cos(a),0,-np.sin(a)),(np.sin(a),0,np.cos(a)));baie(Fk,0,0,1.1,4.0,.55,BLA,VERRE2,0,0,.12)
        for a in(-1,1):
            for b in(-1,1):g.tour(a*2.5,b*2.5,[(.5,H-6.5),(.4,H-5.4),(.05,H-4)],BLA,8)
        coller(m,g,s*9.6,0,5.2)
    perron(m,20,3,10.4);return m,1870,0
def st_germain():
    m=M();g,yf=navire(10,28,11.5,PB,PC,.8,h_('#8a5f4c'),None,6,1.5);coller(m,g,0,0,-7)
    for s in(-1,1):g=corps(4.6,24,5.8,PB,1,None,1.3,2.8,.65,'plat',.3,PC,None,3.6);ni.toit4(g,2.3,12,5.8,.5,h_('#8a5f4c'),.4,0);coller(m,g,s*7,0,-8)
    g=M();ni.murs(g,3.4,3.4,-1.2,19,.5,PC,(1.2,PB));[(baie(Fk,x,14.4,1.5,3.6,.75,BLA,VERRE2,0,2),baie(Fk,x,9.6,1.0,2.2,.5,BLA,VERRE2,0,1)) for Fk in faces(g,3.4,3.4) for x in(-1.4,1.4)]
    for y in(8.6,13.4,18.8):ni.bandeau(g,3.4,3.4,y,.4,.35,PB)
    pyramide(g,0,0,3.9,19.2,8.5,ARD,8);croix(g,0,27.5,0,2,ORO);porteg(faces(g,3.4,3.4)[0],0,.3,2.4,4.2,BOI,BLA);coller(m,g,0,0,8.6);mo.arbre(m,9,9,0,.9,np.random.default_rng(3));mo.arbre(m,-9,9,0,1.0,np.random.default_rng(4));return m,0,0
def val_grace():
    a=ln.ni.TUI;ln.ni.TUI=ARD
    try:return baroque(14.5,28,15,PB,BLA,co=ARD,n=5,dome=(0,-7,5.0,15.5)),0,0
    finally:ln.ni.TUI=a
def orsay():
    m=M();g=palais(50,15,12.5,PB,2,8.6,'plat',BLA,4.0,trous=((-26,26),));F=faces(g,25,7.5)[0];arcade(g,F,-17.5,17.5,7,.3,3.7,8.0,BLA,VR,3);arcade(g,F,-17.5,17.5,7,9.3,2.2,2.6,BLA,VERRE,1)
    for i in range(8):x=-17.5+i*5;g.boite(x-.5,x+.5,-1,12.4,7.4,8.1,BLA,.12);heros(g,x,12.9,7.4,2.2,sombre(BLA,.96),False)
    coller(m,g);A=np.linspace(0,pi,13)
    for a,b in zip(A[:-1],A[1:]):m.quad((19*0+18*1,12.4+6.4*np.sin(a),6.6*np.cos(a)),(18,12.4+6.4*np.sin(b),6.6*np.cos(b)),(-18,12.4+6.4*np.sin(b),6.6*np.cos(b)),(-18,12.4+6.4*np.sin(a),6.6*np.cos(a)),VR if .7<(a+b)/2<2.45 else ZIN,(0,np.sin((a+b)/2),np.cos((a+b)/2)))
    for x in np.linspace(-18,18,10):[m.barre((x,12.4+6.45*np.sin(a),6.65*np.cos(a)),(x,12.4+6.45*np.sin(b),6.65*np.cos(b)),.14,ACI,4) for a,b in zip(A[:-1],A[1:])]
    for s in(-1,1):
        g=M();ni.murs(g,4,8.2,-1.2,15.5,.8,PB,(1.2,BLA));F=faces(g,4,8.2)[0];baie(F,0,.4,3.4,6.4,1.7,BLA,VR,2,2);q=M();disque(q,0,0,.1,2.4,BLA,ORO,24);horloge(q,0,0,.16,2.2);F.o[1]=11;F.pose(q);F.o[1]=0;ni.bandeau(g,4,8.2,15.2,.6,.6,BLA);ni.comble(g,4,8.2,15.8,4.8,ARD,1.6);fronton(g,-2.8,2.8,14.4,1.7,7,8.6,BLA,ARD);coller(m,g,s*21.5,0,.4)
    return m,1900,0
def institut():
    m=M();g=M();ni.murs(g,6.5,6.5,-1.2,12.5,.7,PB,(1.2,BLA));F=faces(g,6.5,6.5)[0];porteg(F,0,1,2.6,5,h_('#3f6f86'),BLA);[baie(F,x,1.6,1.6,4,.8,BLA,VERRE,1,1) for x in(-4.2,4.2)]
    rang(g,-5.4,5.4,6,7.6,.6,9.6,.52);galet(g,-6.4,6.4,9.5,10.6,6.2,8.4,BLA,.3);fronton(g,-6.2,6.2,10.6,2.5,5.8,8.4,BLA,ARD);ni.bandeau(g,6.5,6.5,12.2,.5,.5,BLA);g.tour(0,0,[(5.6,12.4),(5.6,17),(6.0,17.3),(6.0,17.8)],PB,24)
    for k in range(12):a=k*pi/6;Fk=Face(g,(5.6*np.sin(a),13.2,5.6*np.cos(a)),(np.cos(a),0,-np.sin(a)),(np.sin(a),0,np.cos(a)));baie(Fk,0,0,1.3,3.2,.65,BLA,VERRE,1,0,.12)
    coupole(g,0,0,17.8,5.6,6.6,ARD,24,True,ORO);coller(m,g)
    for s in(-1,1):       # les deux ailes courbes et leurs pavillons
        for i in range(4):a=.16+.25*i;coller(m,corps(5.2,7,7.6,PB,2,4.2,1.2,None,.3,'terrasse',.3,BLA,None,2.6),s*(9.2+i*4.4),0,-1.5+i*i*.55+i*.35,-s*a)
        pavillon(m,s*27.2,6.4,8,12,10.5,H=4.4)
    perron(m,11,3,8.6);return m,0,0
def cabaret():
    m=M();R_=h_('#d8443a');coller(m,corps(17,10,7.6,h_('#f0d2a0'),2,4.4,1.3,None,.6,'terrasse',.3,BLA,None,2.9));F=Face(m,(0,0,5.05),(1,0,0),(0,0,1))
    for i,x in enumerate((-6,-2,2,6)):porteg(F,x,.1,2.2,3.2,R_,ORO)
    galet(m,-8.4,8.4,3.7,4.1,4.9,7.2,R_,.3);mot(F,'CABARET DU MOULIN',0,4.45,.8,ORO,14,R_,.5);[mo.boule(m,x,3.62,7.1,.13,.26,ORO,6) for x in np.linspace(-8,8,17)]
    m.tour(0,-.5,[(3.3,7.6),(3.2,8.2),(2.5,13.4),(2.8,13.6)],R_,14);coupole(m,0,-.5,13.6,2.7,2.4,h_('#8e2f2a'),14,False,ORO);[baie(Face(m,(2.9*np.sin(a),9,-.5+2.9*np.cos(a)),(np.cos(a),0,-np.sin(a)),(np.sin(a),0,np.cos(a))),0,0,1.0,1.7,.5,ORO,VERRE,1,1,.1) for a in(-1.1,0,1.1)]
    for k in range(4):
        a=k*pi/2+.5;c,s=np.cos(a),np.sin(a);z=3.0;P=lambda u,v:(c*u-s*v,14.2+s*u+c*v,z);m.barre(P(0,0),P(7,0),.14,h_('#8e2f2a'),6);[m.barre(P(u,-.9),P(u,.9),.07,R_,4) for u in np.linspace(1.6,6.9,9)];[m.barre(P(1.6,v),P(6.9,v),.07,R_,4) for v in(-.9,.9)];[mo.boule(m,*P(u,.9),.13,.26,ORO,5) for u in np.linspace(1.8,6.8,6)]
    m.barre((0,14.2,1.4),(0,14.2,3.3),.3,ORO,8);return m,1889,0
def bazar():
    m=hotel(36,16,17.5,PB,'GRAND BAZAR',5,BLA,ZIN,3.2,(-16.8,16.8),True,False);F=Face(m,(0,0,8.05),(1,0,0),(0,0,1));[baie(F,x,.3,3.6,3.9,.5,ORO,VR,2,1,.2) for x in(-13.4,-9,-4.9,4.9,9,13.4)];galet(m,-15,15,4.4,4.7,7.9,9.9,ACI,.3);m.tour(0,-1,[(5,17.4),(5,20.4),(5.4,20.6)],PB,20);coupole(m,0,-1,20.6,5.1,5.2,h_('#6f9fb0'),20,True,ORO);return m,1908,0
def bourse_paris():m,h=temple(27,38,11.5,9,13,fr=False);[heros(m,s*12.6,1.7,20.6,2.6,sombre(BLA,.95),False) for s in(-1,1)];return m,0,0
def cirque():
    m=M();r=12.5;mur=h_('#d8604a');m.tour(0,0,[(r,-1.2),(r,1.2)],BLA,20);m.tour(0,0,[(r-.1,1.2),(r-.1,8.2),(r+.3,8.4),(r+.3,9.2)],mur,20);m.tour(0,0,[(r+.7,9.1),(r+.2,9.6),(r*.62,12.4),(3.2,14.2),(3.2,15.6),(3.6,15.8),(1.2,17.4),(.1,18)],h_('#5f7f95'),20);m.tour(0,0,[(r+.06,7.0),(r+.06,7.9)],h_('#f0c860'),20)
    for k in range(20):
        a=k*pi/10;s,c=np.sin(a),np.cos(a);F=Face(m,(r*s,0,r*c),(c,0,-s),(s,0,c));baie(F,0,2.6,1.5,3.4,.75,BLA,VERRE,1,1);b=a+pi/20;m.barre((r*np.sin(b),1,r*np.cos(b)),(r*np.sin(b),8.2,r*np.cos(b)),.3,BLA,8)
    g=corps(9,5,8.4,mur,2,4.6,1.3,None,.6,'plat',.3,BLA,None,2.8,trous=((-3,3),));F=faces(g,4.5,2.5)[0];porteg(F,0,.2,3,3.8,h_('#3f5fa8'),BLA);baie(F,0,5.2,2.6,2.6,1.3,BLA,VERRE,1,1);fronton(g,-4.5,4.5,8.6,2,-2.5,2.6,BLA,h_('#5f7f95'));mot(F,'CIRQUE',0,4.25,.62,ORO,5,h_('#3f5fa8'),.3);coller(m,g,0,0,12.4)
    for s in(-1,1):galet(m,s*6.4-.8,s*6.4+.8,-1,1.6,14,15.6,BLA,.3);heros(m,s*6.4,1.6,14.8,2.6,ORO,False)
    drapeau(m,0,17.6,0,4);return m,1852,0
def vosges():
    m=M()
    for i,x in enumerate((-12.6,0,12.6)):
        g=M();ni.murs(g,6.2,5,-1.2,9.6+(i==1)*1.6,.4,BRI,(1,BLA));F=faces(g,6.2,5);arcade(g,F[0],-5.8,5.8,4,.1,2.1,3.5,BLA,sombre(PB,.45),0)
        for y in(4.5,7.2)+((9.0,) if i==1 else()):[baie(Fk,q,y,1.2,1.9,.1,BLA,VERRE,1,1) for Fk in(F[0],F[2]) for q in(-4.35,-1.45,1.45,4.35)]
        H=9.6+(i==1)*1.6;[g.boite(q-.32,q+.32,4.1,H,4.9,5.12,BLA,.05) for q in(-5.7,-2.9,0,2.9,5.7)];ni.bandeau(g,6.2,5,4.1,.35,.3,BLA);ni.bandeau(g,6.2,5,H-.3,.5,.45,BLA);ni.comble(g,6.2,5,H+.1,5.2,ARD,2.3)
        for q in(-3,0,3):
            d=M();L=arc(-.7,.7,0,2.2,.7,9);poly(d,L,.02,VERRE);cadre(d,L,.25,-.9,.95,BLA);F[0].o=np.array([q,H+.7,4.55]);F[0].pose(d)
        [cheminee_(g,q,H+4.4) for q in(-5,5)];coller(m,g,x,0,0)
    return m,0,0
def cheminee_(g,x,y):galet(g,x-.5,x+.5,y-3,y+1.8,-.8,.8,BRI,.2);[g.tour(x,z,[(.14,y+1.7),(.12,y+2.3)],h_('#c9683f'),7) for z in(-.4,.1,.5)]
def opera_bastille():
    m=M();g=M();A=np.linspace(-pi*.42,pi*.42,18);r=15;V_=h_('#8fb3c2')
    for e in range(6):
        for a,b in zip(A[:-1],A[1:]):p=lambda t,y,k=r:(k*np.sin(t),y,k*np.cos(t)-6);m.quad(p(a,.4+e*2.7),p(b,.4+e*2.7),p(b,2.8+e*2.7),p(a,2.8+e*2.7),V_ if e%2 else h_('#a7c4cf'),(np.sin((a+b)/2),0,np.cos((a+b)/2)));m.barre(p(a,2.95+e*2.7,r+.1),p(b,2.95+e*2.7,r+.1),.2,BLA,6)
    for a in A[::2]:m.barre((15.1*np.sin(a),-1,15.1*np.cos(a)-6),(15.1*np.sin(a),16.8,15.1*np.cos(a)-6),.2,GRI,6)
    m.add([(0,16.7,-6)]+[(r*np.sin(a),16.7,r*np.cos(a)-6) for a in A],(0,1,0),GRI,[[0,i+1,i+2] for i in range(17)]);galet(m,-19,19,-1,13,-22,-4,h_('#e4e6e4'),2);galet(m,-9,9,12.9,21,-19,-7,h_('#d3dadd'),1.8)
    for x in(-16.4,16.4):[m.boite(x-1.6,x+1.6,y,y+1.3,-4.1,-3.85,V_,.05) for y in(1.6,4.6,7.6,10.4)]
    m.boite(-5.5,-4.3,-1,14.5,9.2,10.4,h_('#3f4a52'),.15);m.boite(4.3,5.5,-1,14.5,9.2,10.4,h_('#3f4a52'),.15);m.boite(-5.6,5.6,14.2,15.4,9.1,10.5,h_('#3f4a52'),.15);perron(m,9,6,10);return m,1989,0
def arche():
    m=M();w,l,h,e=27,27,28,5.2;V_=h_('#7f9fb0');B=h_('#f3f4f1')
    for s in(-1,1):
        galet(m,*sorted((s*w/2,s*(w/2-e))),-1,h,-l/2,l/2,B,.8)
        for q in(-1,1):
            g=M();[g.boite(-1.9+i*.98,-1.9+i*.98+.8,1.4+j*1.72,1.4+j*1.72+1.3,0,.1,V_,.04) for i in range(4) for j in range(15)];coller(m,g,s*(w/2-e/2),0,q*(l/2),0 if q>0 else pi)
        g=M();[g.boite(-12.2+i*2.05,-12.2+i*2.05+1.6,1.4+j*1.72,1.4+j*1.72+1.3,0,.1,V_,.04) for i in range(12) for j in range(15)];coller(m,g,s*w/2,0,0,s*pi/2)
    galet(m,-w/2,w/2,h-e,h,-l/2,l/2,B,.8);[m.boite(-7.4+i*1.5,-7.4+i*1.5+1.15,h-e+1.6,h-1.6,q*l/2-(.05),q*l/2+.12,V_,.04) for i in range(10) for q in(1,)];m.quad((-8,h-e-.02,-l/2),(8,h-e-.02,-l/2),(8,h-e-.02,l/2),(-8,h-e-.02,l/2),GRI,(0,-1,0))
    for i in range(5):q=M();L=[(-4+i*.3,7.4+abs(i-2)*.5+i*.4),(4-i*.3,7.0+i*.5)];m.barre((L[0][0],L[0][1],2+i*2.2),(L[1][0],L[1][1],2+i*2.2),.3,BLA,8)
    m.quad((-4,7.6,1.5),(4,7.2,1.5),(3,9.2,11.2),(-3,9.4,11.2),BLA,(0,1,0));m.quad((-4,7.58,1.5),(4,7.18,1.5),(3,9.18,11.2),(-3,9.38,11.2),BLA,(0,-1,0));[m.barre((x,-.5,z),(x*.9,8.2,z),.1,GRI,5) for x in(-3.2,3.2) for z in(3,9)];perron(m,26,8,13.6);return m,1989,0
def bibliotheque():
    m=M();galet(m,-24,24,-1,1.6,-16,16,h_('#b98a5c'),1);V_=h_('#a9c3cc')
    for sx in(-1,1):
        for sz in(-1,1):
            for (x0,x1,z0,z1) in((sx*22,sx*11,sz*14.6,sz*10.8),(sx*22,sx*18.2,sz*14.6,sz*5)):
                x0,x1=sorted((x0,x1));z0,z1=sorted((z0,z1));galet(m,x0,x1,1.5,25,z0,z1,V_,.5)
                for y in np.arange(3.6,25,1.9):balaye(m,(x1-x0)/2,(z1-z0)/2,.5,[(.04,y),(.10,y+.05),(.10,y+.22),(.04,y+.28)],BLA,2,None,(x0+x1)/2,(z0+z1)/2)
    rg=np.random.default_rng(5);[mo.arbre(m,x,z,1.5,.8,rg) for x in(-7,0,7) for z in(-4,4)];perron(m,40,4,16);return m,1995,0
# ------------------------------------------------------------------------------------------------ Marseille
def st_charles():
    m=M();Y=8.4;galet(m,-27,27,-1.5,Y,-34,4,PB,1.6,5,PC)
    for x in np.linspace(-22,22,9):
        if abs(x)>9:q=M();L=arc(-1.7,1.7,1,5.6,1.7,11);poly(q,L,.05,sombre(PB,.72));cadre(q,L,.3,0,.2,BLA);coller(m,q,x,0,4)
    for k in range(3):          # le grand escalier, en trois volees
        z=16.5-k*4.4;y=k*2.8;galet(m,-7.6,7.6,-1.4,y+2.8,z-14+k*4,z-3.1,PB,.4)
        for i in range(8):galet(m,-7,7,y-.5,y+(i+1)*.35,z-3.2-.05,z-i*.39,BLA,.15,2)
        for s in(-1,1):galet(m,*sorted((s*7,s*8.4)),-1.3,y+3.5,z-3.4,z+.3,PB,.3);galet(m,*sorted((s*6.8,s*8.6)),y+3.4,y+3.8,z-3.6,z+.5,BLA,.3);(heros if k%2==0 else statue)(m,s*7.7,y+3.8,z-1.6,2.4,sombre(BLA,.95))
    g=M();ni.murs(g,11,5,-.2,12,.7,PB,(1,BLA));F=faces(g,11,5)[0];arcade(g,F,-9,9,3,.4,4.2,8.6,BLA,VR,3);fronton(g,-11,11,12,3.4,-5,5,BLA,ni.TUI);horloge(g,0,10.9,5.3,1.0);mot(F,'GARE SAINT-CHARLES',0,9.45,.55,h_('#2f5f86'),9,BLA,.35);coller(m,g,0,Y,-8)
    for s in(-1,1):g=corps(13,9,8.4,PB,2,4.6,1.3,None,.6,'tuile',.35,BLA,None,3.1,co=ni.TUI);coller(m,g,s*17.6,Y,-8.4)
    g=M();halle(g,0,30,-21,0,6.5,6.5);coller(m,g,0,Y,-12.8);return m,1848,0
def longchamp():
    m=M();g=M();galet(g,-6.4,6.4,-1.2,3.4,-5,5,PB,.8);ni.murs(g,5.6,4.4,3.2,14,.6,PB,(4.2,BLA));F=faces(g,5.6,4.4)
    for Fk in(F[0],F[2]):q=M();L=arc(-2.5,2.5,3.6,8.4,2.5,13);poly(q,L,.05,h_('#8fc4d6'));cadre(q,L,.4,0,.3,BLA);Fk.pose(q)
    for x in(-4.6,-3.3,3.3,4.6):colonne(g,x,5.0,3.4,12.8,.42,BLA)
    galet(g,-6.2,6.2,12.8,14.2,-5,5.7,BLA,.5);galet(g,-5,5,14.1,16.6,-4,4,PB,.6);galet(g,-5.5,5.5,16.5,17.1,-4.5,4.5,BLA,.6);g.tour(0,0,[(4.4,17),(4.1,18.4),(2.6,20.4),(0,21.4)],sombre(BLA,.96),20);[heros(g,s*4.4,17,3.4,2,sombre(BLA,.95),False) for s in(-1,1)]
    g.boite(-1.6,1.6,3.3,5,3.4,7.2,PC,.3);[heros(g,x,5,6.2,2.1,BLA,False) for x in(-.9,0,.9)];coller(m,g)
    EA=h_('#7cc0d2')         # le chateau d'eau : la cascade et le bassin
    for i,(y,z,r) in enumerate(((2.6,7.4,3),(1.5,10,4.2),(.6,13.6,6))):
        m.tour(0,z-1,[(r+.5,-1),(r+.5,y),(r+.35,y+.25),(r,y+.25),(r-.05,y+.02)],BLA,24);m.add([(0,y+.05,z-1)]+[(r*np.sin(a),y+.05,z-1+r*np.cos(a)) for a in np.linspace(0,2*pi,25)],(0,1,0),EA,[[0,k+1,k+2] for k in range(24)])
        m.quad((-r*.5,y+.1,z-1+r*.86),(r*.5,y+.1,z-1+r*.86),(r*.5,max(.3,y-1),z+r*.9),(-r*.5,max(.3,y-1),z+r*.9),h_('#cfe9f0'),(0,.4,1))
    for s in(-1,1):       # les colonnades courbes et les deux musees
        T=np.linspace(0,1,9);C=[(s*(6.6+17*t),-1.5+9*t*t) for t in T]
        for i,(x,z) in enumerate(C):
            if i:colonne(m,x-.6*s,z+.9,2.4,8.0,.34,BLA,10);colonne(m,x+.3*s,z-1.0,2.4,8.0,.34,BLA,10)
        for (x0,z0),(x1,z1) in zip(C[:-1],C[1:]):
            L=np.hypot(x1-x0,z1-z0);g=M();galet(g,-L/2-.25,L/2+.25,-1.2,2.4,-1.6,1.6,PB,.2);galet(g,-L/2-.25,L/2+.25,7.9,9.0,-1.6,1.6,BLA,.2);[g.barre((x,9,1.3),(x,9.8,1.3),.09,BLA,5) for x in np.linspace(-L/2,L/2,4)];g.barre((-L/2,9.8,1.3),(L/2,9.8,1.3),.12,BLA,5);coller(m,g,(x0+x1)/2,0,(z0+z1)/2,-np.arctan2(z1-z0,x1-x0))
        g=corps(13,17,11.5,PB,2,6,1.4,None,.7,'tuile',.35,BLA,None,3.1,co=h_('#7f9a92'));fronton(g,-3.4,3.4,11.6,1.8,6,8.9,BLA,h_('#7f9a92'));coller(m,g,s*28.5,0,9.5)
    return m,1869,0
def reformes():
    m=M();g,yf=navire(13,30,14.5,PB,BLA,.85,ARD,None,1,.1);F=faces(g,6.5,15)
    for k in(1,3):[ogive(F[k],x,5.6,2.0,7.4) for x in np.arange(-12,12.1,4.8)]
    coller(m,g,0,0,-8)
    for s in(-1,1):
        coller(m,corps(4.6,26,6.6,PB,1,None,1.4,3.6,.7,'plat',.3,BLA,None,4.2),s*8.6,0,-9);[contrefort(m,s*10.8,z,8.4,BLA,s) for z in np.arange(-20,4,4.8)]
        g=M();ni.murs(g,2.7,2.7,-1.2,21,.45,PB,(1.2,BLA));[(ogive(Fk,0,14,1.8,5.6,VERRE2),ogive(Fk,0,7.6,1.3,4,VERRE2)) for Fk in faces(g,2.7,2.7)];[ni.bandeau(g,2.7,2.7,y,.4,.35,BLA) for y in(6.6,12.9,20.7)]
        [g.tour(a*2.5,b*2.5,[(.5,20.8),(.42,22.6),(.05,25)],BLA,8) for a in(-1,1) for b in(-1,1)];fleche(g,0,0,21,2.3,14.5,PC);porteg(faces(g,2.7,2.7)[0],0,.3,1.7,3.6,BOI,BLA);coller(m,g,s*6.6,0,8.4)
    g=M();ni.murs(g,4,2,-1.2,16,.3,PB);F=faces(g,4,2)[0];ogive(F,0,.4,3.4,5.8,BOI);rose(g,0,10.6,2.08,2.4);fronton(g,-4,4,15.6,3.4,-2,2,BLA,ARD);coller(m,g,0,0,8.6);perron(m,16,6,11.2);return m,1886,0
def porte_aix():return arche_(15,6.5,12.5,5.4,8.8,PB,BLA),1825,0
def charite():
    m=M();W,L=34,40;mu=h_('#eecb98');ro=h_('#e8b98c')
    for (x,z,w,l,a) in((0,L/2-3.5,W,7,0),(0,-L/2+3.5,W,7,pi),(W/2-3.5,0,L-13.6,7,pi/2),(-W/2+3.5,0,L-13.6,7,-pi/2)):
        g=M();ni.murs(g,w/2,l/2,-1.2,10.4,.4,mu,(1,PC));F=faces(g,w/2,l/2);n=int(w/3.3)
        for q in(np.arange(n)+.5)*w/n-w/2:[baie(F[0],q,y,.9,1.4,.45,BLA,VERRE,1,0) for y in(1.6,4.8,8.0) if not(y<3 and a==0 and abs(q)<2.5)];[baie(F[2],q,y,2.1,2.5,1.05,BLA,sombre(ro,.55),0,0) for y in(.2,3.6,7.0)]
        if a==0:porteg(F[0],0,.1,2.6,3.6,BOI,BLA)
        [ni.bandeau(g,w/2,l/2,y,.25,.18,BLA) for y in(3.4,6.8)];ni.toit4(g,w/2,l/2,10.4,.3,ni.TUI,.4,0);coller(m,g,x,0,z,a)
    m.tour(0,-1,[(6,-1.2),(6,7.4),(6.4,7.6),(6.4,8.2),(4.4,9.2),(4.4,11.8),(4.8,12)],ro,24);coupole(m,0,-1,12,4.5,4.6,PC,22,True,BLA);[baie(Face(m,(4.4*np.sin(a),9.7,-1+4.4*np.cos(a)),(np.cos(a),0,-np.sin(a)),(np.sin(a),0,np.cos(a))),0,0,.9,1.7,.45,BLA,VERRE,0,0,.1) for a in np.arange(8)*pi/4]
    g=M();ni.murs(g,4.6,2.6,-1,7.4,.3,ro);rang(g,-3.6,3.6,4,3.4,.5,6.4,.44);fronton(g,-4.6,4.6,7.2,1.9,-2,4.2,BLA,ni.TUI);porteg(faces(g,4.6,2.6)[0],0,.3,2,3.6,BOI,BLA);coller(m,g,0,0,4.6);return m,0,0
def bourse_marseille():
    m=M();g=palais(36,24,14.5,PB,2,6.6,'terrasse',BLA,3.6,trous=((-9.4,9.4),));coller(m,g);g=M();ni.murs(g,9.6,2,-1,15.4,.3,PB);F=faces(g,9.6,2)[0];arcade(g,F,-8.8,8.8,5,.3,2.4,5.2,BLA,VERRE,1);arcade(g,F,-8.8,8.8,5,7.6,1.9,4.8,BLA,VERRE,1);coller(m,g,0,0,11.6);rang(m,-8.8,8.8,6,14.9,6.6,13.6,.62);galet(m,-9.8,9.8,5.7,6.7,13,16,BLA,.4);[galet(m,x-.8,x+.8,-1,5.8,14.1,15.7,PB,.2) for x in np.linspace(-8.8,8.8,6)];galet(m,-9.9,9.9,13.5,15.4,11,16,BLA,.4);galet(m,-7,7,15.3,18,12,15,PB,.5);horloge(m,0,16.7,15.1,1.1);[heros(m,s*3.4,15.4,15.5,2.4,sombre(BLA,.95),False) for s in(-1,1)];perron(m,18,2,16);return m,1860,0
def radieuse():
    m=M();w,l,h=46,11,22;B=h_('#e8e1d0');co=[h_('#d8483f'),h_('#f0c23e'),h_('#3f78b8'),h_('#5aa05a'),h_('#e88a3c'),h_('#f4f1e6')];rg=np.random.default_rng(4);galet(m,-w/2,w/2,3.6,h,-l/2,l/2,B,1.0)
    for x in np.linspace(-19.5,19.5,8):[m.tour(x,z,[(.8,-1),(1.3,3.7)],sombre(B,.93),10) for z in(-2.8,2.8)]
    for q in(-1,1):
        g=M()
        for j in range(8):
            for i in range(17):
                x=-22+i*2.6;y=4.5+j*2.12
                if 6<=i<=6 or j==3 and i%2:g.boite(x+.1,x+2.3,y,y+1.7,-.02,.1,VERRE,.05);continue
                k=co[rg.integers(6)];g.quad((x+.15,y,.03),(x+2.35,y,.03),(x+2.35,y+1.75,.03),(x+.15,y+1.75,.03),sombre(k,.72),(0,0,1));g.boite(x+.1,x+2.4,y-.05,y+.75,.02,.5,B,.06);g.boite(x+.1,x+.26,y,y+1.8,.02,.5,k,0);g.boite(x+2.24,x+2.4,y,y+1.8,.02,.5,k,0);g.boite(x+.5,x+2.0,y+.1,y+1.6,.0,.07,VERRE,.05)
        coller(m,g,0,0,q*l/2,0 if q>0 else pi)
    m.tour(-12,0,[(1.6,h-.1),(1.2,h+2.4),(1.7,h+4.6)],B,14);m.tour(9,0,[(1.6,h-.1),(1.2,h+2.4),(1.7,h+4.6)],B,14);galet(m,-4,4,h-.1,h+2.6,-3.4,3.4,B,1.2);galet(m,13,20,h-.1,h+1.6,-3,3,co[2],1);balaye(m,w/2,l/2,1,[(.0,h-.2),(.08,h),(.08,h+.8),(-.2,h+.9),(-.3,h)],B,4);return m,1952,0
def pharo():
    m=M();coller(m,palais(30,11,10.6,PB,3,4.6,'plat',BLA,2.9));q=M();ni.comble(q,15,5.5,10.6,3.2,ARD,2);coller(m,q)
    for s in(-1,1):pavillon(m,s*18.6,3.6,9,19,11.6,H=4.2)
    g=corps(9.6,13.4,11.4,PB,2,5.4,1.6,None,.8,'plat',.3,BLA,None,3.1);ni.comble(g,4.8,6.7,11.4,4.6,ARD,1.8);fronton(g,-4.6,4.6,11.4,2,4,7,BLA,ARD,ORO);coller(m,g);perron(m,8,5,6.8);return m,1858,0
def savonnerie():
    g=depot(32,20,8.4,h_('#e3a878'),h_('#f3e2c0'),'SAVONNERIE DU PORT',4,2,ni.TUI2,True);m=g[0] if isinstance(g,tuple) else g
    for x,h in((-12,21),(-7.5,17)):m.tour(x,-12.6,[(1.5,-1),(1.5,1.4),(1.25,1.8),(.8,h-1),(1.05,h-.6),(1.05,h),(.7,h),(.7,h-.6)],BRI,16);m.tour(x,-12.6,[(.92,h-2.6),(.92,h-2.1)],BLA,16)
    [m.tour(x,-12.4,[(1.7,-.6),(1.7,4),(1.2,4.8),(0,5.1)],h_('#8fa89a'),16) for x in(0,4.4,8.8)];return m,0,1975
# ------------------------------------------------------------------------------------------------ Lyon
def fourviere():
    m=M();dalle(m,15,22,.6);w,l,h=15,32,15;g=M();ni.murs(g,w/2,l/2,-1.2,h,.7,BLA,(1.4,PC));F=faces(g,w/2,l/2)
    for k in(1,3):[baie(F[k],x,6,2.2,6.2,1.1,PC,VERRE2,1,1) for x in np.arange(-11,11.1,4.4)];[F[k].pose(b_) for b_ in[]]
    for s in(-1,1):[g.boite(*sorted((s*w/2,s*(w/2+.8))),-1,h,z-.4,z+.4,PC,.1) for z in np.arange(-13.2,13.3,4.4)]
    q=M();yf=ni.toit2(q,l/2,w/2,h,.5,h_('#8fa3a8'),.5,0,None,BLA);coller(g,q,0,0,0,pi/2);ni.bandeau(g,w/2,l/2,h-.6,.8,.5,PC);[g.boite(x-.35,x+.35,h+.2,h+1.4,z-.35,z+.35,BLA,.05) for x in(-w/2,w/2) for z in np.arange(-15,15.1,1.6)];coller(m,g,0,.5,-2)
    for sx in(-1,1):
        for sz,z in((1,14),(-1,-18)):
            x=sx*8.2;m.tour(x,z,[(2.5,-1),(2.5,1.4),(2.2,1.7),(2.2,21.5),(2.7,22),(2.7,23),(2.2,23.1)],BLA,8);[m.tour(x,z,[(2.34,y),(2.34,y+.4)],PC,8) for y in(6,11,16)]
            for a in np.arange(8)*pi/4+pi/8:f=Face(m,(x+2.05*np.sin(a),0,z+2.05*np.cos(a)),(np.cos(a),0,-np.sin(a)),(np.sin(a),0,np.cos(a)));[baie(f,0,y,.8,3,.4,PC,VERRE2,0,0,.1) for y in(12.2,17.4)];m.boite(x+2.4*np.sin(a)-.3,x+2.4*np.sin(a)+.3,22.9,24,z+2.4*np.cos(a)-.3,z+2.4*np.cos(a)+.3,BLA,.05)
    g=M();ni.murs(g,6,1.6,-1,15,.3,BLA);f=faces(g,6,1.6)[0];[porteg(f,x,.6,2.2,4.6,BOI,PC) for x in(-3.6,0,3.6)];rang(g,-5.2,5.2,4,3.2,.6,7,.5,PC);galet(g,-6,6,7,8,1,4.2,PC,.3);[baie(f,x,8.6,1.9,4.6,.95,PC,h_('#d8b45a'),0,1) for x in(-3.6,0,3.6)];fronton(g,-6,6,14.6,3.4,-1.6,2.2,PC,h_('#8fa3a8'),ORO);heros(g,0,18.2,.6,2.6,ORO);coller(m,g,0,0,14.6);perron(m,12,6,19);return m,1896,0
def tour_metal():
    m=M();co=h_('#a8543c');h=31;galet(m,-5,5,-1,2.6,-5,5,PB,.6)
    q=lambda y:max(.55,4.0*(1-(y-2)/(h+1))**1.35)
    Y=np.linspace(2.5,h,15)
    for a,b in((1,1),(1,-1),(-1,-1),(-1,1)):
        for y0,y1 in zip(Y[:-1],Y[1:]):m.barre((a*q(y0),y0,b*q(y0)),(a*q(y1),y1,b*q(y1)),.2,co,6)
    for y0,y1 in zip(Y[:-1],Y[1:]):
        a,b=q(y0),q(y1)
        for k in range(4):
            c,s=np.cos(k*pi/2),np.sin(k*pi/2);R_=lambda x,y,z:(c*x+s*z,y,-s*x+c*z);m.barre(R_(-a,y0,a),R_(b,y1,b),.09,co,4);m.barre(R_(a,y0,a),R_(-b,y1,b),.09,co,4);m.barre(R_(-b,y1,b),R_(b,y1,b),.1,co,4)
    galet(m,-1.6,1.6,22,23.2,-1.6,1.6,co,.4);m.tour(0,0,[(1.3,h-.2),(1.3,h+1.6),(1.5,h+1.8),(.7,h+2.8),(.08,h+3.4)],h_('#e8c26a'),12);m.barre((0,h+3,0),(0,h+6.4,0),.07,FER,5);return m,1894,0
def opera_lyon():
    m=M();g=M();w,l,h=24,32,14.5;ni.murs(g,w/2,l/2,-1.2,h,.6,PB,(1,BLA));F=faces(g,w/2,l/2);N_=h_('#4a4f58')
    for k,L,n in((0,w,7),(2,w,7),(1,l,9),(3,l,9)):arcade(g,F[k],-L/2+.8,L/2-.8,n,.1,2.4,5.6,BLA,sombre(N_,.8),0);arcade(g,F[k],-L/2+.8,L/2-.8,n,7.8,1.7,4.2,BLA,VERRE,1)
    ni.bandeau(g,w/2,l/2,6.6,.5,.4,BLA);ni.bandeau(g,w/2,l/2,h-.5,.7,.6,BLA);ni.terrasse(g,w/2,l/2,h,BLA,np.random.default_rng(1),0,True);[heros(g,x,h+.9,l/2-.1,2.6,sombre(BLA,.95),False) for x in np.linspace(-9.6,9.6,8)];coller(m,g);return m,1831,0
def opera_verriere():
    m,a,b=opera_lyon();A=np.linspace(0,pi,17);h=14.6;r=10.6
    for i,(a0,b0) in enumerate(zip(A[:-1],A[1:])):m.quad((r*np.cos(a0),h+r*np.sin(a0),14),(r*np.cos(b0),h+r*np.sin(b0),14),(r*np.cos(b0),h+r*np.sin(b0),-14),(r*np.cos(a0),h+r*np.sin(a0),-14),h_('#7d97a6') if i%2 else h_('#8ba6b4'),(np.cos((a0+b0)/2),np.sin((a0+b0)/2),0))
    for z in np.linspace(-14,14,11):[m.barre((r*np.cos(a0),h+r*np.sin(a0),z),(r*np.cos(b0),h+r*np.sin(b0),z),.13,h_('#4a4f58'),5) for a0,b0 in zip(A[:-1],A[1:])]
    for q in(-1,1):g=M();poly(g,[(r*np.cos(a),h+r*np.sin(a)) for a in A],0,h_('#6f8896'));coller(m,g,0,0,q*14.02,0 if q>0 else pi)
    return m,1993,0
def hotel_dieu():
    m=M();coller(m,palais(58,10,11.6,PB,3,4.8,'plat',BLA,2.9,trous=((-7,7),)));q=M();ni.toit4(q,29,5,11.7,.32,ni.TUI,.5,0);coller(m,q);g=M();ni.murs(g,6.8,6.8,-1.2,15,.8,PB,(1.2,BLA));F=faces(g,6.8,6.8)[0];porteg(F,0,.4,2.8,5,BOI,BLA);[baie(F,x,1.2,1.5,3.6,.75,BLA,VERRE,1,1) for x in(-4.4,4.4)];[baie(F,x,7.6,1.7,4.4,.85,BLA,VERRE,1,1) for x in(-4.4,0,4.4)];rang(g,-6,6,4,7.3,6.8,13.4,.44);galet(g,-6.6,6.6,6,6.9,6.4,8,BLA,.3);galet(g,-6.8,6.8,13.4,14.6,6,8,BLA,.3);ni.bandeau(g,6.8,6.8,14.6,.6,.5,BLA);[heros(g,x,15.2,6.8,2.2,sombre(BLA,.95),False) for x in(-5,-1.7,1.7,5)];coupole(g,0,0,15.1,6.3,8.4,ARD,4*5,True,BLA);coller(m,g,0,0,1.4)
    for s in(-1,1):pavillon(m,s*26.5,.8,7,12,12.2,H=3.4);[coller(m,corps(8,16,9.4,PB,2,4.6,1.1,None,.3,'tuile',.35,BLA,None,3),x*s,0,-12.4) for x in(10,25)]
    return m,0,0
def brotteaux():
    m=M()
    for s in(-1,1):coller(m,palais(15,11,9.4,PB,2,5,'mansarde',BLA,3.1,ZIN),s*15.5,0,-.6);pavillon(m,s*25,.4,6,13,11,H=4.4,co=ZIN)
    g=M();ni.murs(g,8.6,6.6,-1.2,13.5,.9,PB,(1.2,BLA));F=faces(g,8.6,6.6)[0];baie(F,0,.2,11.5,11.4,5.7,BLA,VR,6,4,.5);[g.boite(x-.75,x+.75,-1,14.8,6.5,7.5,BLA,.15) for x in(-7.3,7.3)];[mo.boule(g,x,14.8,7,.6,1.2,ORO,9) for x in(-7.3,7.3)];ni.comble(g,8.6,6.6,13.5,6.6,ZIN,2.6);fronton(g,-6.2,6.2,13.2,2.2,5,7.2,BLA,ZIN);horloge(g,0,14.2,7.35,.95);mot(F,'GARE DES BROTTEAUX',0,12.35,.6,h_('#2f5f86'),10,BLA,.65);[g.barre((s*5,20,0),(s*5,21.8,0),.08,ORO,5) for s in(-1,1)];coller(m,g);return m,1908,0
def perrache():
    m=M();g=palais(30,10,11,PB,2,6.6,'mansarde',BLA,3.8,trous=((-15,15),));F=faces(g,15,5)[0];arcade(g,F,-14,14,7,.2,2.9,5.8,BLA,VR,2);arcade(g,F,-14,14,7,7.4,1.8,2.8,BLA,VERRE,1);mot(F,'GARE DE PERRACHE',0,6.35,.62,h_('#2f5f86'),12,BLA,.3);q=M();galet(q,-2,2,10.8,14.6,3.6,5.4,PB,.4);horloge(q,0,12.9,5.5,1.2);fronton(q,-2.2,2.2,14.6,1.2,3.4,5.6,BLA,ZIN);coller(m,g);coller(m,q)
    for s in(-1,1):pavillon(m,s*19,.6,8,12,12,H=4)
    halle(m,0,40,-28,-5.2,7.5,7);return m,1857,0
def colonnes24():
    m=M();coller(m,palais(46,18,12.6,PB,2,7,'terrasse',BLA,3.6,trous=((-24,24),)),0,0,-2.4);rang(m,-21.8,21.8,24,9,2.4,12,.55);galet(m,-23.4,23.4,12,13.9,6.4,10.2,BLA,.4);galet(m,-22.6,22.6,13.8,15.3,5.6,9.6,PB,.4);[galet(m,*sorted((s*22.4,s*24)),-1,13.9,6,10.2,PB,.3) for s in(-1,1)]
    for i in range(7):galet(m,-22.4,22.4,-1,2.4-i*.34,6,10.4+i*.42,BLA,.2,2)
    return m,1845,0
def crayon():
    m=M();co=h_('#c9805c');n=20;h=46;m.tour(0,0,[(8.2,-1),(8.2,3),(8.4,3.3),(7.1,3.6)],sombre(co,.85),n*2);m.tour(0,0,[(6.6,3.4),(6.6,h)],h_('#6f5a55'),n*2)
    for k in range(n):a=k*2*pi/n;s,c=np.sin(a),np.cos(a);m.barre((6.65*s,3.4,6.65*c),(6.65*s,h,6.65*c),.42,co,8)
    for y in np.arange(5,h,2.05):m.tour(0,0,[(6.62,y),(6.86,y+.1),(6.86,y+.75),(6.62,y+.85)],co,n*2)
    m.tour(0,0,[(6.6,h-.2),(7.1,h),(7.1,h+1.2),(6.6,h+1.5),(5.4,h+3),(.05,h+11)],h_('#d8925f'),n);m.barre((0,h+10.6,0),(0,h+13.4,0),.09,ORO,5);return m,1977,0
def bourse_lyon():
    m=M();coller(m,palais(30,20,12,PB,3,5,'mansarde',BLA,3));[pavillon(m,s*15,q*8.4,7.4,7.4,13.6,H=5) for s in(-1,1) for q in(-1,1)];g=corps(10,22,12.4,PB,2,6,1.6,None,.8,'plat',.3,BLA,None,3.2);ni.comble(g,5,11,12.4,4.4,ARD,2);horloge(g,0,13.9,11.2,1.2);fronton(g,-3,3,15.4,1.4,9.6,11.4,BLA,ARD);g.boite(-2.4,2.4,12.2,15.6,10,11.05,PB,.2);coller(m,g);perron(m,9,5,11);return m,1860,0
def hdv_lyon():
    m=M();coller(m,palais(30,13,12.4,PB,3,5,'mansarde',BLA,2.9,ARD,((-5,5),)));[pavillon(m,s*17.6,1,8,16,13.4,H=5.6) for s in(-1,1)];g=M();ni.murs(g,5,7.4,-1.2,14.4,.5,PB,(1.2,BLA));F=faces(g,5,7.4)[0];porteg(F,0,.5,2.8,4.8,BOI,BLA);baie(F,0,7,3.4,5,1.7,BLA,VERRE,2,2);[baie(F,s*3.4,y,1.2,2.8,.6,BLA,VERRE,1,1) for s in(-1,1) for y in(1.4,7.2)];q=M();L=arc(-4.4,4.4,14.2,4.6,4.4,15);poly(q,L,7.4,PB);cadre(q,L,.5,6.9,.8,BLA);q.tour(0,0,[(.01,14),(.01,14.1)],PB,4);heros(q,0,14.8,7.6,3,sombre(BLA,.94));coller(g,q);ni.comble(g,5,7,14.4,4,ARD,2);coller(m,g)
    g=M();ni.murs(g,2.5,2.5,0,24,.4,PB);[(baie(Fk,0,19.4,1.8,3.4,.9,BLA,VERRE2,0,1)) for Fk in faces(g,2.5,2.5)];horloge(g,0,16.9,2.6,1.4);ni.bandeau(g,2.5,2.5,23.6,.6,.5,BLA);coupole(g,0,0,24.2,2.5,3.2,ARD,16,True,ORO);coller(m,g,0,0,-4.6);perron(m,8,4,7.6);return m,0,0
def antique():
    m=M();A=np.linspace(-pi/2,pi/2,25);co=[PC,sombre(PC,.93)]
    for i in range(11):
        r0,r1=5.5+i*1.25,5.5+(i+1)*1.25;y=.5+i*.62;c=co[i%2]
        for a,b in zip(A[:-1],A[1:]):
            p=lambda t,r,y:(r*np.sin(t),y,-r*np.cos(t));m.quad(p(a,r0,y),p(b,r0,y),p(b,r1,y),p(a,r1,y),c,(0,1,0));m.quad(p(a,r0,y-.62 if i else -1),p(b,r0,y-.62 if i else -1),p(b,r0,y),p(a,r0,y),sombre(c,.85),(-np.sin((a+b)/2),0,np.cos((a+b)/2)));m.barre(p(a,r0,y-.06),p(b,r0,y-.06),.09,c,5)
    r=5.5+11*1.25;m.tour(0,0,[(r,-1),(r,7.4),(r-.3,7.7),(r-.9,7.7),(r-1,6.7)],PB,24,pi/2,3*pi/2)
    m.add([(0,.06,0)]+[(5.5*np.sin(a),.06,-5.5*np.cos(a)) for a in A],(0,1,0),h_('#e9c9a4'),[[0,k+1,k+2] for k in range(24)]);galet(m,-13,13,-1,1.0,2.4,7,PC,.4)
    for i,x in enumerate(np.linspace(-11.5,11.5,8)):colonne(m,x,6,1,[6.2,6.2,2.8,4.6,6.2,6.2,3.6,1.9][i],.42,BLA)
    galet(m,-12.2,-7.6,6.1,6.9,5.4,6.6,BLA,.2);galet(m,.9,5.6,6.1,6.9,5.4,6.6,BLA,.2);return m,1933,0
def halle_lyon():
    m=M();w,l,h=46,34,9;co=h_('#7f97a0')
    for z in(-l/2,l/2):
        g=M();n=5;poly(g,[(-w/2,-1),(w/2,-1),(w/2,h),(w/2-6,h+3.2),(8,h+8.4),(-8,h+8.4),(-w/2+6,h+3.2),(-w/2,h)],0,PB);F=Face(g,(0,0,0),(1,0,0),(0,0,1));arcade(g,F,-w/2+1.5,w/2-1.5,7,.1,4.6,7.4,BLA,VR,3);poly(g,[(-14,h+.6),(14,h+.6),(8,h+7),(-8,h+7)],.1,VR);[g.barre((x,h+.6,.14),(x*.6,h+7,.14),.12,co,5) for x in(-13,-8.6,-4.3,0,4.3,8.6,13)];[g.barre(a,b,.32,BLA,8) for a,b in zip([(-w/2,h,0),(-w/2+6,h+3.2,0),(-8,h+8.4,0),(8,h+8.4,0),(w/2-6,h+3.2,0)],[(-w/2+6,h+3.2,0),(-8,h+8.4,0),(8,h+8.4,0),(w/2-6,h+3.2,0),(w/2,h,0)])];coller(m,g,0,0,z,0 if z>0 else pi)
    P_=[(-w/2-.5,h-.2),(-w/2+6,h+3.2),(-8,h+8.4),(8,h+8.4),(w/2-6,h+3.2),(w/2+.5,h-.2)]
    for i,((x0,y0),(x1,y1)) in enumerate(zip(P_[:-1],P_[1:])):
        N_=np.array([-(y1-y0),x1-x0,0]);N_/=np.linalg.norm(N_)
        for j in range(6):z0,z1=-l/2+j*l/6,-l/2+(j+1)*l/6;m.quad((x0,y0,z0),(x1,y1,z0),(x1,y1,z1),(x0,y0,z1),VR if i in(1,3) and j%2 else ZIN,N_);m.barre((x0,y0,z1),(x1,y1,z1),.14,co,5)
    for s in(-1,1):
        m.boite(*sorted((s*w/2,s*(w/2-.5))),-1,h,-l/2,l/2,PB,.1);f=Face(m,(s*w/2,0,0),(0,0,-s),(s,0,0));arcade(m,f,-l/2+1,l/2-1,6,1,3.2,6.4,BLA,VR,2);pavillon(m,s*(w/2+4.4),l/2-4,7.4,9,8,H=3,co=ZIN,ne=2)
    return m,1908,0
def cavalier():
    m=M();dalle(m,9,9,.4);galet(m,-2.4,2.4,-1,1.4,-3.6,3.6,BLA,.5);galet(m,-1.7,1.7,1.3,4.8,-2.9,2.9,PB,.4);galet(m,-2.1,2.1,4.7,5.2,-3.3,3.3,BLA,.5);co=BRO;y=5.2
    for x,z,d in((-.5,-1.5,0),(.5,-1.5,.2),(-.5,1.5,0),(.5,1.5,.7)):m.barre((x,y+.05+d*.6,z+d*.5),(x,y+1.0+d*.3,z+d*.7),.13,co,7);m.barre((x,y+1.0+d*.3,z+d*.7),(x*.9,y+2.1,z),.2,co,7);m.tour(x,z+d*.5,[(.2,y+d*.6),(.16,y+.22+d*.6)],co,8)
    for t in np.linspace(-1,1,9):mo.boule(m,0,y+1.75,t*1.6,.72-.16*t*t,1.3-.2*t*t,co,10)
    for t in np.linspace(0,1,6):mo.boule(m,0,y+2.2+t*1.3,1.7+t*.75,.46-.14*t,.85-.25*t,co,8)
    for t in np.linspace(0,1,4):mo.boule(m,0,y+3.55-t*.35,2.5+t*.7,.26-.05*t,.5-.1*t,co,8)
    [m.tour(s*.16,2.35,[(.09,y+4.1),(.0,y+4.5)],co,6) for s in(-1,1)];[m.barre((0,y+2.5-i*.35,-2.05-i*.13),(0,y+2.15-i*.35,-2.2-i*.13),.17-.02*i,co,6) for i in range(4)]
    g=M();heros(g,0,0,0,2.9,co);coller(m,g,0,y+1.6,-.1)
    for s in(-1,1):galet(m,s*4.4-1.2,s*4.4+1.2,-1,1.2,-1.6,1.6,BLA,.4);statue(m,s*4.4,1.2,0,2,BRO)
    return m,1825,0
def fontaine_lyon():
    m=M();dalle(m,8,8,.4);m.tour(0,0,[(6,-1),(6,.7),(5.8,.95),(5.4,.95),(5.35,.55)],BLA,28);m.add([(0,.6,0)]+[(5.4*np.sin(a),.6,5.4*np.cos(a)) for a in np.linspace(0,2*pi,29)],(0,1,0),h_('#7cc0d2'),[[0,k+1,k+2] for k in range(28)]);galet(m,-1.8,1.8,.3,3.0,-2.6,1.2,BLA,.6);galet(m,-1.4,1.4,2.9,4.0,-2.4,.4,BLA,.5);heros(m,0,4,-1,2.8,h_('#6f8f86'))
    B_=h_('#6f8f86')
    for x,a in((-3.3,-.5),(-1.15,-.15),(1.15,.15),(3.3,.5)):      # quatre chevaux cabres, qui jaillissent du bassin
        g=M();[mo.boule(g,0,.75+t*1.15,-.55+t*1.0,.62-.12*t,1.25-.2*t,B_,10) for t in np.linspace(0,1,6)];[mo.boule(g,0,1.95+t*1.15,.5+t*.55,.42-.14*t,.85-.2*t,B_,9) for t in np.linspace(0,1,6)];[mo.boule(g,0,3.15-t*.35,1.1+t*.62,.25-.07*t,.48-.12*t,B_,8) for t in np.linspace(0,1,5)]
        for s in(-1,1):g.barre((s*.28,1.9,.6),(s*.32,2.15,1.45),.17,B_,7);g.barre((s*.32,2.15,1.45),(s*.32,1.55,1.75),.12,B_,7);g.tour(s*.32,1.78,[(.17,1.4),(.12,1.62)],B_,7);g.tour(s*.12,.98,[(.08,3.42),(0,3.72)],B_,5)
        coller(m,g,x,.35,1.9-abs(x)*.25,a)
    return m,1892,0
VILLES={'Paris':'gare_lyon gare_nord hdv_paris conciergerie ste_chapelle vendome bastille st_jacques porte_denis st_sulpice st_germain val_grace orsay institut cabaret bazar bourse_paris cirque vosges opera_bastille arche bibliotheque'.split(),
'Marseille':'st_charles longchamp reformes porte_aix charite bourse_marseille radieuse pharo savonnerie'.split(),
'Lyon':'fourviere tour_metal opera_lyon opera_verriere hotel_dieu brotteaux perrache colonnes24 crayon bourse_lyon hdv_lyon antique halle_lyon cavalier fontaine_lyon'.split()}
LIEUX={k:globals()[k] for v in VILLES.values() for k in v}
if __name__=='__main__':
    sys.path.insert(0,'/tmp');import r3,cv2;K=sys.argv[3:] or list(LIEUX);R=[];L=[];n=int(sys.argv[2])
    if K[0] in VILLES:K=VILLES[K[0]]
    for k in K:
        try:g,a,b=LIEUX[k]();P,N,C,I=g.fin() if not isinstance(g,tuple) else g
        except Exception as e:print('ERREUR',k,repr(e),sys.exc_info()[2].tb_next and sys.exc_info()[2].tb_next.tb_lineno);continue
        C=C.copy();C[C[:,3]>.5]=(.96,.90,.78,1);i=r3.rendu(P,C[:,:3]*255,I,.45,.30,int(1800/n),int(1290/n)+40,N=N);cv2.putText(i,f'{k} {len(I)} h{P[:,1].max():.0f} {np.ptp(P[:,0]):.0f}x{np.ptp(P[:,2]):.0f}',(8,20),0,.5,(0,0,0),1,16);L.append(i)
        if len(L)==n:R.append(np.hstack(L));L=[]
    if L:L+=[np.full_like(L[0],200)]*(n-len(L));R.append(np.hstack(L))
    cv2.imwrite(sys.argv[1],np.vstack(R))
