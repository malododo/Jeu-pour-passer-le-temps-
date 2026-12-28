# mobilier.py : tout ce qui rend une rue vivante. Chaque objet est pose sur la hauteur exacte du sol.
import numpy as np,sys
sys.path.insert(0,__file__.rsplit('/',1)[0]);from pieces import *
FE=(.13,.26,.22,0);BO=(.60,.40,.25,0);TR=(.48,.36,.26,0);VE=[(.36,.56,.27,0),(.42,.62,.30,0),(.31,.50,.27,0),(.48,.64,.33,0)]
def boule(m,x,y,z,r,h,co,n=8):
    if r>.55 and n>=7:t=np.linspace(np.pi/2,-np.pi/2,8);m.tour(x,z,[(r*np.cos(a)**.85 if abs(a)<1.57 else 0,y+h*(.5+.5*np.sin(a))) for a in t],co,n+4)
    elif r>.24 and n>=8:t=np.linspace(np.pi/2,-np.pi/2,7);m.tour(x,z,[(r*np.cos(a)**.85 if abs(a)<1.57 else 0,y+h*(.5+.5*np.sin(a))) for a in t],co,max(12,n+2))
    else:m.tour(x,z,[(0,y+h),(r*.62,y+h*.86),(r,y+h*.45),(r*.80,y+h*.12),(0,y)],co,n)
def lisse(L,t=1):
    """arrondit un profil : chaque angle est coupe en deux, les bouts restent"""
    for _ in range(t):L=[L[0]]+[q for a,b in zip(L[:-1],L[1:]) for q in((a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25),(a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75))]+[L[-1]]
    return L
def lampadaire(m,x,y,z,a,niv=0,double=False):
    m.tour(x,z,[(.17,y),(.17,y+.25),(.10,y+.45),(.07,y+1.2),(.055,y+4.0),(0,y+4.1)],FE,7 if niv<1 else 4)
    c,s=np.cos(a),np.sin(a)
    for k in((1,-1) if double else (1,)):
        X,Z=x+c*.55*k,z+s*.55*k;m.barre((x,y+3.75,z),(X,y+4.05,Z),.035,FE,4);m.tour(X,Z,[(.0,y+4.22),(.17,y+4.10),(.15,y+3.72),(.0,y+3.62)],(1,.93,.70,0),7 if niv<1 else 4);m.tour(X,Z,[(0,y+4.36),(.21,y+4.12),(.19,y+4.08)],FE,7 if niv<1 else 4)
def lampe_50(m,double=False):
    """1930-1965 : un mat de fonte clair et un globe laiteux, deux sur les grandes rues"""
    G=(.52,.60,.56,0);LU=(1,.96,.82,0);m.tour(0,0,[(.20,0),(.20,.30),(.13,.42),(.13,1.0),(.09,1.15),(.065,4.6),(0,4.7)],G,10)
    for y in(.42,1.08,4.5):m.tour(0,0,[(.0,y-.05),(.12,y-.03),(.14,y),(.12,y+.03),(0,y+.05)],G,10)
    if double:
        m.barre((-.62,4.55,0),(.62,4.55,0),.04,G,7)
        for s in(-1,1):boule(m,s*.62,4.58,0,.24,.46,LU,10);m.tour(s*.62,0,[(.10,4.52),(.12,4.60),(0,4.66)],G,8)
    else:boule(m,0,4.62,0,.28,.54,LU,11);m.tour(0,0,[(.12,4.58),(.14,4.67),(0,4.74)],G,9)
def lampe_80(m,double=False):
    """depuis 1965 : un grand mat d'acier courbe et une lanterne plate et ronde"""
    A=(.70,.74,.76,0);LU=(1,.90,.66,0);m.tour(0,0,[(.17,0),(.17,.9),(.10,1.0),(.075,5.4),(.05,5.5)],A,10)
    for s in((1,-1) if double else (1,)):
        P=[(s*.0,5.4),(s*.10,5.95),(s*.42,6.35),(s*.95,6.52)]
        for (x0,y0),(x1,y1) in zip(P[:-1],P[1:]):m.barre((x0,y0,0),(x1,y1,0),.055,A,7)
        b=M();b.tour(0,0,[(0,.10),(.16,.09),(.24,.02),(.22,-.04)],A,12);b.tour(0,0,[(.21,-.03),(.15,-.09),(0,-.11)],LU,12);P_,N,C,I=b.fin();m.add(P_*[1.7,1,.8]+[s*1.25,6.50,0],N,C,I)
def banc(m,x,y,z,a):
    c,s=np.cos(a),np.sin(a);b=M();b.boite(-.85,.85,.40,.47,-.22,.22,BO,.02);b.boite(-.85,.85,.62,.92,-.27,-.22,BO,.02)
    for u in(-.65,.65):b.boite(u-.05,u+.05,0,.6,-.25,.2,FE,0)
    pose(m,b,x,y,z,a)
def pose(m,b,x,y,z,a):
    P,N,C,I=b.fin();c,s=np.cos(a),np.sin(a);R=np.array([[c,0,s],[0,1,0],[-s,0,c]]);m.add(P@R.T+[x,y,z],N@R.T,C,I)
def palmier(m,x,y,z,e,rng,niv=0):
    h=(5.2+2.2*rng.random())*e;p=rng.random()*.5-.25;q=6 if niv<1 else 4;xs=[x+p*(t**2) for t in(0,.35,.7,1)]
    A=np.arange(q)*2*np.pi/q;T=[0,.35,.7,1];P=np.vstack([np.c_[xs[i]+.23*e*(1-.32*T[i])*np.cos(A),np.full(q,y+h*T[i]-(.15 if i==0 else 0)),z+.23*e*(1-.32*T[i])*np.sin(A)] for i in range(4)]);m.add(P,np.tile(np.c_[np.cos(A),0*A,np.sin(A)],(4,1)),(.60,.47,.33,0),[t for i in range(3) for k in range(q) for t in((i*q+k,i*q+(k+1)%q,(i+1)*q+(k+1)%q),(i*q+k,(i+1)*q+(k+1)%q,(i+1)*q+k))])
    X=xs[-1];boule(m,X,y+h-.35,z,.38*e,.7*e,(.66,.50,.28,0),6);n=11 if niv<1 else 6
    for k in range(n):
        a=k*2*np.pi/n+rng.random()*.3;c,s=np.cos(a),np.sin(a);L=(2.5+.4*rng.random())*e;u=.3*rng.random();co=[(.30,.54,.27,0),(.36,.60,.30,0),(.27,.48,.26,0)][k%3]
        r=[(0,.0,.10),(.35*L,.55+u,.34),(.72*L,.30+u,.30),(L,-.65+u,.03)]
        for (r0,h0,w0),(r1,h1,w1) in zip(r[:-1],r[1:]):
            A=lambda r_,h_,w_,sg:(X+c*r_-s*w_*e*sg,y+h+h_*e-.12*abs(sg)*w_*2,z+s*r_+c*w_*e*sg)
            for sg in(1,-1):
                for o in(1,-1):m.quad(A(r0,h0,w0,0),A(r1,h1,w1,0),A(r1,h1-.1,w1,sg),A(r0,h0-.1,w0,sg),co,(s*-sg*.3*o,o,c*sg*.3*o))
def arbre(m,x,y,z,e,rng,k=0,niv=0):
    """0 platane rond, 1 cypres, 2 pin parasol, 3 oranger"""
    co=VE[rng.integers(4)];n=8 if niv<1 else 5
    if k==1:m.tour(x,z,[(.0,y+7.2*e),(.42*e,y+5.6*e),(.72*e,y+3.0*e),(.62*e,y+1.1*e),(.15,y+.5)],(.22,.40,.24,0),n);m.barre((x,y-.2,z),(x,y+.8,z),.13,TR,5);return
    h={0:2.7,2:4.6,3:1.5}[k]*e;m.tour(x,z,[(.26*e,y-.2),(.17*e,y+.6*h),(.13*e,y+h+.4)],TR,6 if niv<1 else 4)
    if k==2:boule(m,x,y+h-.2,z,2.7*e,1.7*e,(.33,.52,.28,0),n+2);boule(m,x+.9*e,y+h+.3,z+.5*e,1.6*e,1.5*e,(.39,.58,.31,0),n);return
    r=(1.75 if k==0 else .95)*e;boule(m,x,y+h-.35,z,r,r*1.75,co,n+1)
    if niv<1:
        boule(m,x+r*.55,y+h-.15,z+r*.3,r*.66,r*1.1,tuple(c*1.09 for c in co[:3])+(0,),n);boule(m,x-r*.5,y+h+.05,z-r*.35,r*.62,r*1.15,tuple(c*.93 for c in co[:3])+(0,),n)
        if k==3:
            for i in range(7):a=i*.9;boule(m,x+np.cos(a)*r*.86,y+h+.2+r*.5*np.sin(i*2.1)+r*.4,z+np.sin(a)*r*.86,.10,.2,(.95,.58,.20,0),5)
def parasol(m,x,y,z,k,r=1.35,niv=0):
    A,B=STO[k%6];m.barre((x,y,z),(x,y+2.25,z),.035,(.93,.91,.86,0),4);n=8
    for i in range(n):
        a,b=i*2*np.pi/n,(i+1)*2*np.pi/n;P=[(x,y+2.45,z),(x+r*np.cos(a),y+1.98,z+r*np.sin(a)),(x+r*np.cos(b),y+1.98,z+r*np.sin(b))];q=np.array([np.cos((a+b)/2)*.35,1,np.sin((a+b)/2)*.35]);m.add(P,q,A if i%2 else B,[[0,1,2]]);m.add([(p[0],p[1]-.02,p[2]) for p in P],-q,A if i%2 else B,[[0,1,2]])
def terrasse_cafe(m,x,y,z,k,rng):
    parasol(m,x,y,z,k);m.tour(x,z,[(0,y+.74),(.42,y+.74),(.42,y+.69),(.04,y+.69),(.04,y),(.2,y)],(.95,.94,.90,0),10)
    for a in(.4,2.5,4.6):
        b=M();b.boite(-.2,.2,.42,.47,-.2,.2,(.80,.60,.35,0),.02);b.boite(-.2,.2,.47,.9,-.22,-.18,(.80,.60,.35,0),.02);
        for u,v in((-.17,-.17),(.17,-.17),(-.17,.17),(.17,.17)):b.barre((u,0,v),(u,.42,v),.018,FE,3)
        pose(m,b,x+.78*np.sin(a),y,z+.78*np.cos(a),a+np.pi)
def etal(m,x,y,z,a,k,rng):
    """un etal du marche aux fleurs"""
    A,B=STO[k%6];b=M();n=6;X=np.linspace(-1.5,1.5,n+1)
    for i in range(n):
        q=A if i%2 else B
        for o in(1,-1):b.quad((X[i],2.15,1.1),(X[i+1],2.15,1.1),(X[i+1],2.65,-.9),(X[i],2.65,-.9),q,(0,o,.25*o))
        b.quad((X[i],1.93,1.1),(X[i+1],1.93,1.1),(X[i+1],2.15,1.1),(X[i],2.15,1.1),q,(0,0,1))
    for u,v,h in((-1.45,1.05,2.15),(1.45,1.05,2.15),(-1.45,-.85,2.6),(1.45,-.85,2.6)):b.barre((u,0,v),(u,h,v),.04,(.95,.93,.88,0),4)
    b.boite(-1.4,1.4,0,.75,-.5,.6,(.66,.46,.30,0),.04);b.quad((-1.4,.76,.6),(1.4,.76,.6),(1.4,.76,-.5),(-1.4,.76,-.5),(.40,.56,.32,0),(0,1,0))
    F=[(.90,.28,.32,0),(.97,.80,.32,0),(.95,.58,.68,0),(.98,.96,.92,0),(.62,.42,.72,0),(.95,.55,.25,0)]
    for i in range(6):
        for j in range(2):boule(b,-1.17+i*.47,.76,.32-j*.5,.19,.30,F[(i+k+j*2)%6],6)
    pose(m,b,x,y,z,a)
def barque(m,x,z,a,k,rng):
    """pointu nicois amarre"""
    c=[(.18,.42,.62,0),(.80,.26,.22,0),(.24,.55,.42,0),(.95,.93,.88,0),(.93,.70,.28,0)][k%5];b=M();U=np.linspace(-1,1,9);W=[1.05*(1-abs(u)**2.4) for u in U];H=[.62+.28*u*u for u in U];L=2.9
    for i in range(8):
        for s in(1,-1):
            p=lambda j,w,h:(U[j]*L,h,s*W[j]*w)
            b.quad(p(i,.55,-.25),p(i+1,.55,-.25),p(i+1,1,H[i+1]),p(i,1,H[i]),c,(U[i]*.5,.1,s));b.quad(p(i,1,H[i]-.16),p(i+1,1,H[i+1]-.16),p(i+1,1.03,H[i+1]),p(i,1.03,H[i]),(.97,.95,.90,0),(0,.1,s));b.quad(p(i,0,.30),p(i+1,0,.30),p(i+1,.97,.42),p(i,.97,.42),(.72,.52,.34,0),(0,1,0));b.quad(p(i,.94,.35),p(i+1,.94,.35),p(i+1,1,H[i+1]),p(i,1,H[i]),(.85,.70,.52,0),(0,0,-s))
    b.boite(-.9,.5,.42,1.25,-.45,.45,(.95,.93,.88,0),.08);b.quad((-1.0,1.27,.55),(.6,1.27,.55),(.6,1.27,-.55),(-1.0,1.27,-.55),c,(0,1,0));b.boite(-1.0,.6,1.2,1.27,-.55,.55,c,.02);b.barre((1.1,.4,0),(1.0,3.3,0),.045,BO,5)
    pose(m,b,x,.0,z,a)
def transat(m,x,y,z,a,k):
    A=STO[k%6][0];b=M();b.boite(-.3,.3,.24,.32,-.5,.75,A,.03);
    for o in(1,-1):b.quad((-.3,.3,-.5),(.3,.3,-.5),(.3,.85,-.95),(-.3,.85,-.95),A,(0,.6*o,.7*o))
    for u in(-.26,.26):b.barre((u,0,-.4),(u,.28,-.4),.03,(.97,.95,.9,0),3);b.barre((u,0,.6),(u,.28,.6),.03,(.97,.95,.9,0),3)
    pose(m,b,x,y,z,a)
def massif(m,x,y,z,r,k):
    m.tour(x,z,[(0,y+.12),(r*.9,y+.12),(r,y+.0)],(.42,.60,.32,0),12);F=[(.90,.28,.32,0),(.97,.80,.32,0),(.95,.58,.68,0),(.98,.96,.92,0)]
    for i in range(9):a=i*2.4;q=r*.8*np.sqrt((i+.5)/9);boule(m,x+q*np.cos(a),y+.1,z+q*np.sin(a),.17,.26,F[(i//3+k)%4],5)
# ---------------------------------------------------------------- les parcs et les places
PI2=(.93,.88,.78,0);EAU=(.42,.70,.80,0)
def haie(m,x,y,z,a,l=2.2,h=.85):
    b=M();co=VE[int(abs(x*3+z*7))%4];n=4
    balaye(b,l/2+.12,.42,.4,[(-.06,-.2),(0,h*.3),(.02,h*.62),(-.06,h*.86),(-.2,h)],co,3,tuple(c*1.08 for c in co[:3])+(0,))
    pose(m,b,x,y,z,a)
def grille(m,x,y,z,a,l=2.2):
    b=M();galet(b,-l/2-.05,l/2+.05,-.3,.35,-.17,.17,PI2,.12,2)
    for v in(.55,1.35):b.barre((-l/2,v,0),(l/2,v,0),.03,FE,4)
    for u in np.linspace(-l/2+.12,l/2-.12,8):b.barre((u,.35,0),(u,1.55,0),.022,FE,3)
    pose(m,b,x,y,z,a)
def pilier(m,x,y,z):
    m.boite(x-.28,x+.28,y-.3,y+1.9,z-.28,z+.28,PI2,.05);m.quad((x-.28,y-.3,z-.28),(x+.28,y-.3,z-.28),(x+.28,y+1.9,z-.28),(x-.28,y+1.9,z-.28),PI2,(0,0,-1));boule(m,x,y+1.85,z,.3,.6,PI2,8)
def bassin(m,x,y,z,r):
    n=20;A=np.linspace(0,2*np.pi,n+1);m.tour(x,z,[(r+.35,y-.3),(r+.35,y+.42),(r+.05,y+.46),(r,y+.30)],PI2,n);m.add([(x,y+.32,z)]+[(x+(r+.02)*np.cos(a),y+.32,z+(r+.02)*np.sin(a)) for a in A[:-1]],(0,1,0),EAU,[[0,i+1,(i+1)%n+1] for i in range(n)])
    m.tour(x,z,[(.42,y+.2),(.26,y+.55),(.20,y+1.2),(r*.42,y+1.5),(r*.44,y+1.62),(.2,y+1.55),(.14,y+2.1),(r*.2,y+2.3),(.0,y+2.35)],PI2,12);B=(.88,.96,.98,0)
    for k in range(8):
        a=k*np.pi/4;q=[(r*.42,1.6),(r*.56,1.72),(r*.68,1.2),(r*.72,.36)]
        for (r0,h0),(r1,h1) in zip(q[:-1],q[1:]):m.barre((x+r0*np.cos(a),y+h0,z+r0*np.sin(a)),(x+r1*np.cos(a),y+h1,z+r1*np.sin(a)),.05,B,4)
    m.barre((x,y+2.3,z),(x,y+3.0,z),.07,B,5);boule(m,x,y+2.9,z,.14,.24,B,6)
def toboggan(m,x,y,z,a):
    b=M();R_=(.84,.28,.24,0);J=(.96,.78,.30,0);b.quad((-.32,1.75,.4),(.32,1.75,.4),(.32,.35,2.9),(-.32,.35,2.9),J,(0,.9,.5));b.quad((-.32,1.71,.4),(.32,1.71,.4),(.32,.31,2.9),(-.32,.31,2.9),J,(0,-.9,-.5))
    for s in(-.36,.36):b.barre((s,1.95,.3),(s,.5,2.95),.07,R_,5);b.barre((s,0,-.5),(s,2.5,.25),.06,(.25,.45,.62,0),5);b.barre((s,0,2.7),(s,.45,2.8),.05,R_,4)
    b.boite(-.4,.4,1.70,1.78,-.05,.5,R_,.02)
    for i in range(6):b.barre((-.36,.3+i*.26,-.44+i*.085),(.36,.3+i*.26,-.44+i*.085),.035,J,4)
    pose(m,b,x,y,z,a)
def balancoire(m,x,y,z,a):
    b=M();B_=(.22,.46,.60,0);b.barre((-1.7,2.4,0),(1.7,2.4,0),.07,B_,6)
    for s in(-1.7,1.7):
        for v in(-.8,.8):b.barre((s,0,v),(s,2.4,0),.06,B_,5)
    for u,p in((-.8,.35),(.7,-.25)):
        for d in(-.22,.22):b.barre((u+d,2.4,0),(u+d,.55,p),.015,FE,3)
        b.boite(u-.26,u+.26,.5,.57,p-.14,p+.14,(.84,.30,.25,0),.02)
    pose(m,b,x,y,z,a)
def manege(m,x,y,z,r=4.2):
    """un manege de chevaux de bois"""
    n=16;m.tour(x,z,[(r,y-.2),(r,y+.35),(0,y+.36)],(.80,.60,.38,0),n);m.tour(x,z,[(.8,y+.35),(.8,y+3.4)],(.96,.86,.62,0),10);A=np.linspace(0,2*np.pi,n+1);c=[(.82,.26,.24,0),(.98,.94,.84,0)]
    for i in range(n):
        a,b=A[i],A[i+1];p=lambda q,t,h:(x+q*np.cos(t),y+h,z+q*np.sin(t));u=(np.cos((a+b)/2),.9,np.sin((a+b)/2))
        for s in(1,-1):m.add([p(r+.35,a,3.5),p(r+.35,b,3.5),p(0,0,5.4)],tuple(s*v for v in u),c[i%2],[[0,1,2]])
        m.quad(p(r+.35,a,3.0),p(r+.35,b,3.0),p(r+.35,b,3.5),p(r+.35,a,3.5),(.93,.74,.33,0) if i%2 else c[0],(u[0],0,u[2]));boule(m,*p(r+.4,a,2.9),.09,.18,(1,.93,.70,0),5)
    boule(m,x,y+5.3,z,.22,.5,(.93,.74,.33,0),8)
    for i in range(8):
        a=i*np.pi/4+.2;h=.95+.25*(i%2);X,Z=x+r*.72*np.cos(a),z+r*.72*np.sin(a);m.barre((X,y+.35,Z),(X,y+3.5,Z),.035,(.93,.74,.33,0),5);b=M();q=[(.97,.95,.90,0),(.70,.46,.30,0),(.30,.26,.24,0),(.92,.78,.55,0)][i%4]
        b.tour(0,0,[(0,.42),(.20,.34),(.22,.0),(.18,-.34),(0,-.42)],q,7);P,N,C,I=b.fin();b=M();b.add(P[:,[1,0,2]]*[1.15,1,1],N[:,[1,0,2]],C,I);b.barre((.40,.05,0),(.62,.48,0),.12,q,6);b.barre((.60,.48,0),(.85,.38,0),.09,q,6);b.boite(-.18,.16,.12,.24,-.2,.2,c[0],.04)
        for u in(-.32,.32):
            for v in(-.1,.1):b.barre((u,-.1,v),(u*1.25,-.55,v),.045,q,4)
        b.barre((-.45,.08,0),(-.66,-.22,0),.06,(.45,.30,.20,0),4);pose(m,b,X,y+h,Z,-a-np.pi/2)
def morris(m,x,y,z):
    """colonne a affiches"""
    m.tour(x,z,[(.72,y-.1),(.72,y+.25),(.60,y+.35),(.60,y+2.75),(.85,y+2.85),(.85,y+3.0),(.62,y+3.3),(.28,y+3.7),(.10,y+3.9),(0,y+4.3)],FE,14)
    for i in range(6):
        a=i*np.pi/3;u=np.array([np.cos(a),0,-np.sin(a)]);n=np.array([np.sin(a),0,np.cos(a)]);o=np.array([x,y,z])+n*.615;c=[(.90,.40,.28,0),(.96,.84,.50,0),(.35,.58,.66,0),(.95,.90,.80,0),(.55,.68,.42,0),(.85,.62,.70,0)][i]
        q=lambda s,h:tuple(o+u*s+np.array([0,h,0]));m.quad(q(-.27,.6),q(.27,.6),q(.27,2.5),q(-.27,2.5),c,n);o=o+n*.01;m.quad(q(-.16,1.5),q(.16,1.5),q(.16,2.1),q(-.16,2.1),(.98,.95,.86,0) if i%2 else (.22,.26,.32,0),n);m.quad(q(-.2,.8),q(.2,.8),q(.2,.92),q(-.2,.92),(.22,.26,.32,0),n)
def journaux(m,x,y,z,a):
    """kiosque a journaux"""
    b=M();galet(b,-1.1,1.1,0,2.5,-.8,.6,FE,.25);b.quad((-.9,1.0,.61),(.9,1.0,.61),(.9,2.2,.61),(-.9,2.2,.61),(.92,.80,.55,0),(0,0,1));b.boite(-1.15,1.15,.75,.95,.4,1.1,(.60,.42,.28,0),.03)
    for i in range(6):b.boite(-.95+i*.33,-.68+i*.33,.95,1.02,.68,1.05,[(.95,.93,.86,0),(.85,.45,.35,0),(.55,.70,.76,0),(.94,.80,.46,0)][i%4],0);b.quad((-.85+i*.3,1.3,.62),(-.62+i*.3,1.3,.62),(-.62+i*.3,1.7,.62),(-.85+i*.3,1.7,.62),[(.95,.93,.86,0),(.80,.35,.30,0),(.45,.62,.70,0)][i%3],(0,0,1))
    X=np.linspace(-1.2,1.2,7)
    for i in range(6):
        for s in(1,-1):b.quad((X[i],2.15,1.35),(X[i+1],2.15,1.35),(X[i+1],2.5,.6),(X[i],2.5,.6),(.80,.24,.20,0) if i%2 else (.98,.95,.86,0),(0,s*.9,s*.4))
    q=[(-1.3,.8),(1.3,.8),(1.3,-1.0),(-1.3,-1.0)]
    for i in range(4):j=(i+1)%4;b.add([(q[i][0],2.5,q[i][1]),(q[j][0],2.5,q[j][1]),(0,3.5,-.1)],[(0,.8,1),(1,.8,0),(0,.8,-1),(-1,.8,0)][i],(.32,.52,.46,0),[[0,1,2]])
    b.barre((0,3.4,-.1),(0,3.9,-.1),.05,(.93,.74,.33,0),5);pose(m,b,x,y,z,a)
def fosse(m,x,y,z,r=.8):
    """le pied d'un arbre de ville : un rond de terre borde de pierre"""
    m.tour(x,z,[(r+.16,y-.25),(r+.16,y+.10),(r,y+.12),(r,y+.06),(0,y+.07)],(.66,.52,.38,0),10);m.tour(x,z,[(r+.17,y-.25),(r+.17,y+.115),(r-.01,y+.125)],PI2,10)
def arbre_ville(m,x,y,z,e,rng,k=0,niv=0):
    if niv<1:fosse(m,x,y,z,.75)
    arbre(m,x,y,z,e,rng,k,niv)
if __name__=='__main__':
    sys.path.insert(0,'/tmp');import r3,cv2;r=np.random.default_rng(2);L=[]
    for f,a in((haie,(.3,)),(grille,(.3,)),(bassin,(2.6,)),(toboggan,(.3,)),(balancoire,(.3,)),(manege,()),(morris,()),(journaux,(.2,))):
        m=M();f(m,0,0,0,*a);P,N,C,I=m.fin();i=r3.rendu(P,C[:,:3]*255,I,.4,.3,480,400,N=N);cv2.putText(i,f'{f.__name__} {len(I)}',(6,18),0,.5,(0,0,0),1);L.append(i)
    cv2.imwrite(sys.argv[1],np.vstack([np.hstack(L[:4]),np.hstack(L[4:])]))
