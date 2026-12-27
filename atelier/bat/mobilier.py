# mobilier.py : tout ce qui rend une rue vivante. Chaque objet est pose sur la hauteur exacte du sol.
import numpy as np,sys
sys.path.insert(0,__file__.rsplit('/',1)[0]);from pieces import *
FE=(.13,.26,.22,0);BO=(.60,.40,.25,0);TR=(.48,.36,.26,0);VE=[(.36,.56,.27,0),(.42,.62,.30,0),(.31,.50,.27,0),(.48,.64,.33,0)]
def boule(m,x,y,z,r,h,co,n=8):m.tour(x,z,[(0,y+h),(r*.62,y+h*.86),(r,y+h*.45),(r*.80,y+h*.12),(0,y)],co,n)
def lampadaire(m,x,y,z,a,niv=0,double=False):
    m.tour(x,z,[(.17,y),(.17,y+.25),(.10,y+.45),(.07,y+1.2),(.055,y+4.0),(0,y+4.1)],FE,7 if niv<1 else 4)
    c,s=np.cos(a),np.sin(a)
    for k in((1,-1) if double else (1,)):
        X,Z=x+c*.55*k,z+s*.55*k;m.barre((x,y+3.75,z),(X,y+4.05,Z),.035,FE,4);m.tour(X,Z,[(.0,y+4.22),(.17,y+4.10),(.15,y+3.72),(.0,y+3.62)],(1,.93,.70,0),7 if niv<1 else 4);m.tour(X,Z,[(0,y+4.36),(.21,y+4.12),(.19,y+4.08)],FE,7 if niv<1 else 4)
def banc(m,x,y,z,a):
    c,s=np.cos(a),np.sin(a);b=M();b.boite(-.85,.85,.40,.47,-.22,.22,BO,.02);b.boite(-.85,.85,.62,.92,-.27,-.22,BO,.02)
    for u in(-.65,.65):b.boite(u-.05,u+.05,0,.6,-.25,.2,FE,0)
    pose(m,b,x,y,z,a)
def pose(m,b,x,y,z,a):
    P,N,C,I=b.fin();c,s=np.cos(a),np.sin(a);R=np.array([[c,0,s],[0,1,0],[-s,0,c]]);m.add(P@R.T+[x,y,z],N@R.T,C,I)
def palmier(m,x,y,z,e,rng,niv=0):
    h=(5.2+2.2*rng.random())*e;p=rng.random()*.5-.25;q=6 if niv<1 else 4;xs=[x+p*(t**2) for t in(0,.35,.7,1)]
    for i in range(3):m.barre((xs[i],y+h*[0,.35,.7][i],z),(xs[i+1],y+h*[.35,.7,1][i],z),.20*e*[1.15,1,.85][i],(.60,.47,.33,0),q)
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
