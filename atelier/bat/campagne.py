# campagne.py : ce que l'on voit dans les champs. Paille, machines, abris, ruches, vignes, tournesols, camping, vieilles pierres. Tout est rond.
# Chaque dessin regarde vers +z, pieds a la hauteur 0. Le jeu les pose lui-meme selon la region, le mois et l'annee (jeu/champs.gd).
import numpy as np,mobilier as mo
from pieces import *
pi=np.pi;rn=lambda k:np.random.default_rng(k)
BO=(.60,.40,.25,0);BOC=(.74,.55,.36,0);BOF=(.42,.29,.20,0);FE=(.30,.32,.34,0);PNEU=(.17,.17,.19,0);PAI=(.93,.78,.40,0);PAF=(.82,.64,.30,0);PAC=(.98,.88,.56,0);PIE=(.80,.76,.68,0);PIF=(.68,.64,.57,0);PIC=(.88,.84,.76,0);TOL=(.72,.76,.78,0);ROU=(.82,.27,.21,0);VER=(.26,.50,.30,0);BLE=(.24,.44,.66,0);JAU=(.96,.77,.26,0);BLC=(.97,.95,.90,0);CRE=(.95,.89,.74,0);VIT=(.50,.68,.76,0);FEU=[(.38,.56,.28,0),(.44,.63,.32,0),(.33,.50,.26,0)];TUI=(.80,.45,.32,0);ARD=(.42,.48,.56,0)
def coller(m,g,x=0,y=0,z=0,a=0):mo.pose(m,g,x,y,z,a)
def couche(m,g,x,y,z,a=0,axe='x'):
    """un objet tourne debout, que l'on couche : son axe devient x ou z"""
    P,N,C,I=g.fin();T=(lambda q:np.c_[q[:,1],-q[:,0],q[:,2]]) if axe=='x' else (lambda q:np.c_[q[:,0],-q[:,2],q[:,1]]);P,N=T(P),T(N);c,s=np.cos(a),np.sin(a);R=np.array([[c,0,s],[0,1,0],[-s,0,c]]);m.add(P@R.T+[x,y,z],N@R.T,C,I)
def roue(m,x,y,z,r,l,co=JAU,n=18):
    """pneu gonfle, jante de couleur et moyeu, axe selon x"""
    g=M();e=l/2;g.tour(0,0,[(r*.60,-e*.86),(r*.86,-e),(r*.97,-e*.62),(r,0),(r*.97,e*.62),(r*.86,e),(r*.60,e*.86)],PNEU,n)
    for s in(-1,1):      # une jante creuse regarde vers l'exterieur, sinon le jeu ne la montre pas
        j=M();j.tour(0,0,[(r*.62,s*e*.80),(r*.52,s*e*.62),(r*.24,s*e*.66),(r*.22,s*e*.92),(0,s*e*.96)],co,n-4);j.N=[q if np.asarray(q)[:,1].mean()*s>0 else -np.asarray(q) for q in j.N];g.add(*j.fin())
    couche(m,g,x,y,z)
def roue_bois(m,x,y,z,r,co=BO,n=14):
    A=np.linspace(0,2*pi,n+1);[m.barre((x,y+r*.94*np.sin(a),z+r*.94*np.cos(a)),(x,y+r*.94*np.sin(b),z+r*.94*np.cos(b)),r*.09,co,6) for a,b in zip(A[:-1],A[1:])];[m.barre((x,y,z),(x,y+r*.92*np.sin(a),z+r*.92*np.cos(a)),r*.05,ROU,5) for a in np.arange(8)*pi/4];g=M();g.tour(0,0,[(0,-.14),(r*.17,-.12),(r*.17,.12),(0,.14)],BOF,9);couche(m,g,x,y,z)
def pan(m,p,q,r,s,co,ep=.10,des=None):
    """un pan de toit epais : dessus, dessous et bords"""
    p,q,r,s=[np.array(v,'f8') for v in(p,q,r,s)];n=np.cross(q-p,s-p);n/=np.linalg.norm(n);n=n if n[1]>0 else -n;L=[p,q,r,s];B=[v-n*ep for v in L];m.quad(*L,co,n);m.quad(*B,des or co,-n);c=sum(L)/4
    for i in range(4):
        a,b=L[i],L[(i+1)%4];d=(a+b)/2-c;d-=n*(d@n);m.quad(a,b,B[(i+1)%4],B[i],des or co,d/np.linalg.norm(d))
# ------------------------------------------------------------------ la paille
def meule(m,k):
    m.tour(0,0,[(0,3.55),(.10,3.50),(.55,3.05),(1.25,2.30),(1.78,1.55),(1.86,1.15),(1.72,.50),(1.62,-.1)],PAI,20)
    for y,r in((.55,1.755),(1.15,1.885),(1.75,1.70)):m.tour(0,0,[(r-.05,y-.07),(r+.035,y),(r-.05,y+.07)],PAF,20)
    m.barre((0,3.3,0),(0,4.05,0),.055,BO,7);m.tour(0,0,[(.34,3.28),(.30,3.42),(.09,3.72),(0,3.74)],PAF,12)
    for i in range(14):a=i*2.4;y=.3+2.2*i/14;r=np.interp(y,[0,.5,1.15,1.55,2.3,3.05],[1.63,1.72,1.86,1.78,1.25,.55]);m.barre((r*np.cos(a),y,r*np.sin(a)),((r+.13)*np.cos(a+.1),y-.22,(r+.13)*np.sin(a+.1)),.035,PAC,4)
def gerbes(m,k):
    for i in range(7):
        a=i*2*pi/6;x,z=(.50*np.cos(a),.50*np.sin(a)) if i<6 else (0,0);g=M();g.tour(0,0,[(.27,0),(.23,.35),(.135,.72),(.20,.98),(.27,1.22),(.17,1.36),(0,1.40)],PAI,10);g.tour(0,0,[(.14,.66),(.175,.72),(.14,.78)],PAF,10)
        P,N,C,I=g.fin();C=C.copy();C[P[:,1]>1.0,:3]=PAC[:3];t=.30 if i<6 else 0;P=P.copy();P[:,0]+=x-P[:,1]*np.cos(a)*t;P[:,2]+=z-P[:,1]*np.sin(a)*t;m.add(P,N,C,I)
def botte_ronde(m,k):
    co,cf,cc=((PAI,PAF,PAC),((.93,.95,.92,0),(.82,.86,.84,0),(.97,.98,.96,0)),((.60,.74,.56,0),(.50,.64,.47,0),(.70,.82,.64,0)))[k%3];g=M();g.tour(0,0,[(0,-.60),(.50,-.62),(.66,-.60),(.745,-.52),(.76,0),(.745,.52),(.66,.60),(.50,.62),(0,.60)],co,22)
    if k==0:
        for r in(.16,.32,.48):[g.tour(0,0,[(r-.03,s*.605),(r,s*.635),(r+.03,s*.605)][::s],cf,18) for s in(-1,1)]
        for y in(-.36,-.12,.12,.36):g.tour(0,0,[(.752,y-.025),(.772,y),(.752,y+.025)],cf,22)
    else:
        for y in(-.40,-.20,0,.20,.40):g.tour(0,0,[(.752,y-.04),(.770,y),(.752,y+.04)],cc,22)
        [g.tour(0,0,[(.12,s*.605),(.10,s*.66),(0,s*.67)][::s],cf,12) for s in(-1,1)]
    couche(m,g,0,.74,0)
def bottes_carrees(m,k):
    g=rn(k+5)
    for y,(nx,nz) in enumerate(((4,3),(3,3),(3,2),(2,1))):
        for i in range(nx):
            for j in range(nz):
                b=M();c=[PAI,PAC,(.90,.73,.36,0)][g.integers(3)];galet(b,-.47,.47,0,.44,-.27,.27,c,.10,3);[b.boite(x-.015,x+.015,0,.445,-.275,.275,PAF,0) for x in(-.22,.22)];coller(m,b,(i-(nx-1)/2)*.98+g.normal()*.03,y*.44,(j-(nz-1)/2)*.58+g.normal()*.02,g.normal()*.04)
    for s in(-1,1):b=M();galet(b,-.47,.47,0,.44,-.27,.27,PAC,.10,3);coller(m,b,s*2.6,0,1.1*s,.5*s)
# ------------------------------------------------------------------ les machines
def tracteur(m,k):
    co,ja=((ROU,CRE),(VER,JAU),(BLE,BLC),((.90,.52,.20,0),CRE))[k%4];anc=k<2
    for s in(-1,1):roue(m,s*.78,.74,-.72,.74,.40,ja);roue(m,s*.62,.40,1.08,.40,.24,ja,14)
    galet(m,-.30,.30,.52,.86,-1.0,1.35,FE,.12,3);galet(m,-.36,.36,.80,1.36,.0,1.52,co,.20,5);m.boite(-.27,.27,.86,1.26,1.50,1.555,(.24,.26,.28,0),.06);[m.boite(x-.012,x+.012,.90,1.22,1.55,1.575,ja,0) for x in(-.16,-.05,.05,.16)]
    [mo.boule(m,s*.42,1.06,1.42,.12,.20,BLC,9) for s in(-1,1)];m.barre((.17,1.3,.62),(.17,2.0,.62),.045,FE,8);m.tour(.17,.62,[(.05,1.98),(.075,2.02),(.05,2.10)],FE,8)
    for s in(-1,1):       # les ailes rondes au-dessus des grandes roues
        A=np.linspace(.35,pi-.25,8)
        for a,b in zip(A[:-1],A[1:]):
            q=lambda t,r,x:(x,.74+r*np.sin(t),-.72+r*np.cos(t));x0,x1=sorted((s*.52,s*1.02))
            for r,e in((.88,1),(.83,-1)):m.quad(q(a,r,x0),q(a,r,x1),q(b,r,x1),q(b,r,x0),co,(0,e*np.sin((a+b)/2),e*np.cos((a+b)/2)))
            for x,e in((x0,-1),(x1,1)):m.quad(q(a,.83,x),q(a,.88,x),q(b,.88,x),q(b,.83,x),co,(e,0,0))
    if anc:
        galet(m,-.24,.24,1.10,1.20,-.86,-.42,BOF,.14,4);galet(m,-.24,.24,1.18,1.50,-.92,-.82,BOF,.10,3);m.barre((0,.8,-.64),(0,1.12,-.64),.05,FE,7);m.barre((0,1.30,.05),(0,1.52,-.22),.03,FE,6);g=M();g.tour(0,0,[(.19,-.02),(.215,0),(.19,.02),(.17,0),(.19,-.02)],PNEU,14);P,N,C,I=g.fin();m.add(P@np.array([[1,0,0],[0,.77,.64],[0,-.64,.77]]).T*1.+[0,1.53,-.24],N@np.array([[1,0,0],[0,.77,.64],[0,-.64,.77]]).T,C,I)
    else:
        galet(m,-.52,.52,.80,1.36,-1.06,.06,co,.16,4)
        for x in(-.50,.50):
            for z in(-1.02,.02):m.barre((x,1.3,z),(x*.94,2.16,z*.94-.02),.045,co,7)
        galet(m,-.60,.60,2.12,2.30,-1.12,.14,BLC,.18,5);m.boite(-.44,.44,1.40,2.10,-.02,.02,VIT,.05);b=M();b.boite(-.44,.44,1.40,2.10,-.02,.02,VIT,.05);coller(m,b,0,0,-1.02,pi)
        for s in(-1,1):b=M();b.boite(-.45,.45,1.40,2.10,-.02,.02,VIT,.05);coller(m,b,s*.49,0,-.50,s*pi/2)
        mo.boule(m,.40,2.28,-.9,.07,.14,(.98,.62,.20,0),8)
def remorque(m,k):
    co=[(.74,.50,.30,0),(.86,.34,.26,0)][k%2]
    for s in(-1,1):roue(m,s*.86,.42,-.55,.42,.26,CRE,14)
    galet(m,-1.05,1.05,.62,.76,-1.75,1.35,FE,.10,3);m.barre((0,.62,1.3),(0,.50,2.5),.06,FE,7);m.barre((-.6,.64,1.3),(0,.52,2.3),.045,FE,6);m.barre((.6,.64,1.3),(0,.52,2.3),.045,FE,6)
    for s in(-1,1):b=M();b.boite(-1.5,1.5,.76,1.30,-.04,.04,co,.05);[b.boite(x-.04,x+.04,.74,1.34,.04,.08,FE,0) for x in(-1.2,-.4,.4,1.2)];coller(m,b,s*1.02,0,-.2,s*pi/2);b=M();b.boite(-1.02,1.02,.76,1.30,-.04,.04,co,.05);coller(m,b,0,0,-.2+s*1.5,0 if s>0 else pi)
    if k==0:[mo.boule(m,-.66+.44*(i%4),1.02+.12*((i*5)%3),-1.45+.62*(i//4),.42,.62,[PAI,PAC,PAF][i%3],9) for i in range(20)]
    else:galet(m,-.98,.98,.76,1.16,-1.62,1.22,(.90,.79,.50,0),.2,3);[mo.boule(m,-.72+.29*(i%6),1.12+.10*((i*7)%3),-1.5+.33*(i//6),.17,.30,[(.93,.84,.56,0),(.88,.76,.46,0)][i%2],7) for i in range(54)]
def moissonneuse(m,k):
    co,ja=((ROU,JAU),(JAU,ROU),(VER,JAU))[k%3]
    for s in(-1,1):roue(m,s*1.25,.86,.9,.86,.52,ja,20);roue(m,s*.95,.46,-2.0,.46,.30,ja,14)
    galet(m,-1.05,1.05,.95,2.75,-2.9,.75,co,.40,6);galet(m,-.90,.90,2.70,3.15,-2.0,-.2,ja,.35,5);galet(m,-.80,.80,1.35,1.55,.6,2.0,FE,.15,3)
    galet(m,-.78,.78,1.55,2.05,.70,2.0,co,.20,4);galet(m,-.76,.76,2.0,3.02,.74,1.96,VIT,.24,5);galet(m,-.90,.90,3.0,3.20,.60,2.12,BLC,.28,5);[m.barre((x,2.0,z),(x,3.05,z),.05,co,7) for x in(-.74,.74) for z in(.80,1.92)]
    m.boite(-1.0,1.0,1.55,1.85,-2.92,-2.90,BLC,0);b=M();b.boite(-1.45,1.45,1.3,1.62,.0,.03,BLC,.04);[coller(m,b,s*1.055,.35,-1.2,s*pi/2) for s in(-1,1)]
    galet(m,-2.45,2.45,.30,1.02,2.75,3.35,co,.20,4);galet(m,-2.5,2.5,.12,.24,3.2,4.35,FE,.10,3);[galet(m,*sorted((s*2.40,s*2.58)),.10,.95,2.8,4.6,co,.08,3) for s in(-1,1)];m.barre((0,1.1,1.6),(0,.65,2.9),.26,FE,9)
    c,r=np.array([1.02,3.95]),.62;A=np.arange(6)*pi/3+.3;[m.barre((-2.3,c[0]+r*np.sin(a),c[1]+r*np.cos(a)),(2.3,c[0]+r*np.sin(a),c[1]+r*np.cos(a)),.05,JAU,6) for a in A];[m.barre((x,c[0],c[1]),(x,c[0]+r*np.sin(a),c[1]+r*np.cos(a)),.035,JAU,5) for x in(-2.2,0,2.2) for a in A];m.barre((-2.42,c[0],c[1]),(2.42,c[0],c[1]),.05,FE,7)
    m.barre((1.02,2.6,-.6),(1.35,3.35,-2.6),.13,co,9);m.barre((-.45,2.6,-2.35),(-.45,3.45,-2.35),.07,FE,8)
def charrette_foin(m,k):
    m.boite(-.72,.72,.92,1.04,-1.9,1.5,BO,.05);[m.barre((s*.50,.95,1.4),(s*.42,.72,3.1),.055,BO,7) for s in(-1,1)]
    for s in(-1,1):roue_bois(m,s*.98,.80,-.15,.80);[m.barre((s*.74,1.0,z),(s*1.02,1.95,z),.045,BO,6) for z in(-1.8,-.7,.4,1.4)];[m.barre((s*(.80+.17*i),1.2+.3*i,-1.85),(s*(.80+.17*i),1.2+.3*i,1.45),.04,BOC,6) for i in range(2)]
    m.barre((-.98,.80,-.15),(.98,.80,-.15),.07,BOF,8);g=rn(k)
    for i in range(24):mo.boule(m,-.62+.41*(i%4)+g.normal()*.05,1.15+.45*(i//12)+.1*g.random(),-1.55+.62*((i//4)%3)*1.55+g.normal()*.1,.52,.85,[PAI,PAC,PAF][i%3],10)
    mo.boule(m,0,2.0,-.2,1.0,.95,PAI,12);m.barre((.6,2.2,.2),(1.05,3.1,.5),.03,BO,6)
def charrue(m,k):
    m.barre((0,.62,1.3),(0,.78,-1.0),.07,ROU,8);[m.barre((0,.70,-.6),(s*.42,1.05,-1.7),.04,BO,7) for s in(-1,1)];roue_bois(m,.22,.34,1.0,.34,FE,12)
    for z in(-.5,.15):m.barre((0,.7,z),(.05,.12,z-.15),.05,FE,7);m.add([(.02,.02,z+.35),(.12,.50,z-.10),(.42,.46,z-.45),(.34,.04,z-.35)],(.8,.3,.4),TOL,[[0,1,2],[0,2,3]]);m.add([(.02,.02,z+.35),(.12,.50,z-.10),(.42,.46,z-.45),(.34,.04,z-.35)],(-.8,-.3,-.4),FE,[[0,1,2],[0,2,3]])
# ------------------------------------------------------------------ les abris et le betail
def hangar(m,k):
    a,b,h=5.5,8.0,4.2;co=[(.62,.38,.28,0),TOL,(.44,.56,.46,0)][k%3]
    for z in np.linspace(-b,b,5):
        for s in(-1,1):m.barre((s*a,-.4,z),(s*a,h,z),.14,BO if k==0 else FE,8);m.barre((s*a,h-1.2,z),(s*(a-1.4),h+.25,z),.09,BO if k==0 else FE,6)
        m.barre((-a,h,z),(a,h,z),.10,BO if k==0 else FE,6)
    for s in(-1,1):
        L=[(a+.6,h-.05),(a*.62,h+1.05),(a*.28,h+1.72),(0,h+1.92)] if k else [(a+.6,h-.05),(a*.5,h+1.15),(0,h+2.2)]
        for (x0,y0),(x1,y1) in zip(L[:-1],L[1:]):pan(m,(s*x0,y0,-b-.5),(s*x0,y0,b+.5),(s*x1,y1+.01,b+.5),(s*x1,y1+.01,-b-.5),co,.10,tuple(c*.72 for c in co[:3])+(0,))
    for z in(-b,):       # le fond ferme en planches
        g=M();P=[(-a,-.3),(a,-.3),(a,h),(0,h+1.8),(-a,h)];g.add([(x,y,-.06) for x,y in P],(0,0,-1),BOC,[[0,1,2],[0,2,3],[0,3,4]]);g.add([(x,y,.06) for x,y in P],(0,0,1),BOC,[[0,1,2],[0,2,3],[0,3,4]]);[g.boite(x-.03,x+.03,-.3,h,.06,.09,BO,0) for x in np.arange(-a+.6,a,.9)];coller(m,g,0,0,z,0)
    g=rn(k+2)
    for i in range(3):
        for j in range(4):
            for y in range(3 if j<2 else 2):
                b_=M()
                if k:g_=M();g_.tour(0,0,[(0,-.60),(.60,-.60),(.75,-.50),(.75,.50),(.60,.60),(0,.60)],[PAI,PAC][(i+j)%2],12);couche(b_,g_,0,.74,0)
                else:galet(b_,-.85,.85,0,.9,-.6,.6,[PAI,PAC][(i+j+y)%2],.16,3)
                coller(m,b_,-3.6+i*1.75,y*(1.35 if k else .9),-b+1.3+j*1.6,pi/2 if k else 0) if y<2 or k==0 else None
def silo(m,k):
    r,h=(1.7,7.2) if k==0 else (1.35,5.2)
    for x,q in((-r*1.08,1.),(r*1.08,.86)):
        H=h*q;m.tour(x,0,[(r+.12,-.4),(r+.12,.22),(r,.28),(r,H),(r+.08,H+.03),(r+.04,H+.14),(r*.55,H+.85),(.22,H+1.22),(.22,H+1.40),(0,H+1.46)],TOL if k==0 else CRE,22)
        for y in np.arange(.9,H,.62):m.tour(x,0,[(r,y-.05),(r+.035,y),(r,y+.05)],(.82,.85,.86,0) if k==0 else BLC,22)
        [m.barre((x+s*.22,.2,r+.10),(x+s*.22,H+.3,r+.10),.03,FE,5) for s in(-1,1)];[m.barre((x-.22,y,r+.10),(x+.22,y,r+.10),.02,FE,4) for y in np.arange(.5,H,.45)]
    m.barre((-r*1.08,h+1.35,0),(r*1.08,h*.86+1.35,0),.12,FE,8)
def abreuvoir(m,k):
    galet(m,-1.25,1.25,0,.62,-.48,.48,PIE,.22,5);m.add([(-1.05,.632,-.32),(1.05,.632,-.32),(1.05,.632,.32),(-1.05,.632,.32)],(0,1,0),(.36,.66,.74,0),[[0,1,2],[0,2,3]]);balaye(m,1.10,.34,.14,[(0,.60),(.06,.67),(.13,.62)],PIC,4);m.tour(-1.45,0,[(.20,0),(.16,.2),(.11,.3),(.11,1.1),(.17,1.16),(.12,1.28),(0,1.36)],VER,12);m.barre((-1.45,.98,0),(-1.08,.92,0),.045,VER,7);m.barre((-1.45,1.12,-.10),(-1.45,1.02,-.62),.03,FE,6)
def cloture(m,k):
    for x in(-2,0,2):m.barre((x,-.3,0),(x,1.12,0),.075,BO,7);m.tour(x,0,[(.075,1.10),(.05,1.16),(0,1.18)],BOC,7)
    for y in(.42,.86):m.barre((-2.05,y,.05),(2.05,y,.05),.05,BOC,6)
def barriere(m,k):
    for s in(-1,1):m.tour(s*1.75,0,[(.13,-.3),(.13,1.3),(.16,1.34),(.10,1.46),(0,1.50)],BO,10)
    for y in(.25,.55,.85,1.12):m.barre((-1.62,y,0),(1.62,y,0),.045,BLC,6)
    m.barre((-1.6,.25,.05),(1.6,1.12,.05),.04,BLC,6);[m.barre((x,.2,0),(x,1.16,0),.045,BLC,6) for x in(-1.6,1.6)]
def ruche(m,k):
    co=[(.60,.78,.82,0),JAU,BLC,(.70,.80,.52,0),(.93,.66,.52,0)][k%5];[m.barre((x,0,z),(x,.28,z),.04,BO,5) for x in(-.2,.2) for z in(-.2,.2)];galet(m,-.29,.29,.25,.62,-.27,.27,co,.07,3);galet(m,-.28,.28,.62,.86,-.26,.26,tuple(min(1,c*1.05) for c in co[:3])+(0,),.07,3);galet(m,-.34,.34,.85,.96,-.32,.32,TOL,.08,3);m.boite(-.14,.14,.29,.34,.265,.28,BOF,0);m.boite(-.20,.20,.24,.27,.26,.38,BOC,.0)
    [mo.boule(m,.3*np.cos(i*2.1),.5+.2*i,.42+.12*np.sin(i*1.7),.022,.04,(.35,.26,.12,0),4) for i in range(4)]
def ruche_paille(m,k):
    m.tour(0,0,[(.30,.30),(.33,.40),(.33,.56),(.27,.74),(.15,.88),(0,.93)],PAI,14);[m.tour(0,0,[(r-.02,y-.035),(r+.02,y),(r-.02,y+.035)],PAF,14) for y,r in((.42,.33),(.52,.335),(.62,.315),(.72,.28),(.81,.215))];galet(m,-.38,.38,.22,.31,-.38,.38,BO,.08,3);[m.barre((x,0,z),(x,.24,z),.045,BO,5) for x in(-.26,.26) for z in(-.26,.26)];poly(m,arc(-.07,.07,.32,.06,.07,7),.338,(.2,.14,.08,0))
def serre(m,k):
    a,b=2.3,7.5;V=(.86,.93,.92,0);A=np.linspace(0,pi,11);Y=lambda t:(a*np.cos(t)*(1+.05*np.sin(t)),2.45*np.sin(t)**.85)
    for u,v in zip(A[:-1],A[1:]):
        (x0,y0),(x1,y1)=Y(u),Y(v);n=lambda t:(np.cos(t),np.sin(t),0);m.add([(x0,y0,-b),(x1,y1,-b),(x1,y1,b),(x0,y0,b)],[n(u),n(v),n(v),n(u)],V,[[0,1,2],[0,2,3]])
    for z in np.linspace(-b,b,7):[m.barre((*Y(u),z),(*Y(v),z),.05,TOL,5) for u,v in zip(A[:-1],A[1:])]
    for z,s in((-b,-1),(b,1)):L=[Y(t) for t in A];m.add([(0,0,z)]+[(x,y,z) for x,y in L],(0,0,s),(.80,.89,.88,0),[[0,i+1,i+2] for i in range(len(L)-1)]);[m.boite(-.75,.75,0,1.95,z,z+.03,(.92,.96,.95,0),.05) if s>0 else None];m.barre((0,0,z+s*.05),(0,2.0,z+s*.05),.03,TOL,5)
    for i in range(12):mo.boule(m,-1.1+2.2*(i%2),.0,b+.5+.1*(i//6),.01,.01,V,3) if False else None
def panneaux(m,k):
    for i in range(4):x=-3.15+i*2.1;b=M();b.boite(-1.0,1.0,-.62,.62,-.03,.04,(.16,.26,.46,0),.03);[b.boite(u-.012,u+.012,-.60,.60,.04,.05,(.66,.74,.84,0),0) for u in(-.66,-.33,0,.33,.66)];[b.boite(-.98,.98,v-.012,v+.012,.04,.05,(.66,.74,.84,0),0) for v in(-.3,0,.3)];P,N,C,I=b.fin();t=.95;R=np.array([[1,0,0],[0,np.cos(t),-np.sin(t)],[0,np.sin(t),np.cos(t)]]);R=np.array([[1,0,0],[0,np.cos(t),np.sin(t)],[0,-np.sin(t),np.cos(t)]]);m.add(P@R.T+[x,1.25,0],N@R.T,C,I)
    [m.barre((x,-.3,-.05),(x,1.2,-.05),.07,TOL,7) for x in(-3.1,-1.05,1.05,3.1)];m.barre((-4.1,1.16,-.05),(4.1,1.16,-.05),.05,TOL,6)
def eolienne(m,k):
    m.tour(0,0,[(3.0,-1.2),(3.0,.35),(2.2,.45),(1.75,.5),(1.62,3),(1.25,22),(.92,44),(.90,44.4)],BLC,22);m.tour(0,0,[(1.60,2.9),(1.66,3.0),(1.60,3.9)],(.55,.72,.52,0),22);g=M();g.tour(0,0,[(0,-3.6),(.9,-3.4),(1.35,-2.4),(1.45,0),(1.32,1.6),(1.1,2.2),(0,2.3)],BLC,16);couche(m,g,0,45.4,0,0,'z');mo.boule(m,0,46.7,-2.2,.22,.45,ROU,8)
def pales(m,k):       # tourne autour de z, au centre
    g=M();g.tour(0,0,[(1.15,0),(1.12,.8),(.75,1.7),(0,2.1)],BLC,16);couche(m,g,0,0,0,0,'z')
    for i in range(3):
        a=i*2*pi/3;c,s=np.cos(a),np.sin(a);S=[(0,.34,.34,0),(2.0,.42,.34,.0),(4.2,1.02,.24,.10),(11,.78,.16,.20),(18,.46,.09,.32),(21.4,.24,.05,.40),(22,.02,.02,.42)];n=8;P=[];N=[]
        for r,w,e,d in S:
            for q in range(n):t=q*2*pi/n;u,v=w*np.cos(t)+(.25*w if 2<r else 0),e*np.sin(t)+.55+d*.0;P.append((c*u-s*r,s*u+c*r,v));N.append((c*np.cos(t)*e,s*np.cos(t)*e,np.sin(t)*w))
        P=np.array(P);co=np.tile(BLC,(len(P),1));co[-3*n:-2*n,:3]=co[-2*n:,:3]=ROU[:3];m.add(P,N,co,[t for i_ in range(len(S)-1) for q in range(n) for t in((i_*n+q,i_*n+(q+1)%n,(i_+1)*n+(q+1)%n),(i_*n+q,(i_+1)*n+(q+1)%n,(i_+1)*n+q))])
def pompe(m,k):
    for x,z in((-1,-1),(1,-1),(1,1),(-1,1)):m.barre((x*.95,-.3,z*.95),(x*.16,7.6,z*.16),.055,FE,6)
    for y in(1.3,2.9,4.5,6.1):
        e=.95-.79*(y+.3)/7.9;Q=[(-e,-e),(e,-e),(e,e),(-e,e)]
        for i in range(4):
            p,q=Q[i],Q[(i+1)%4];m.barre((p[0],y,p[1]),(q[0],y,q[1]),.03,FE,5)
            if y<6:e2=.95-.79*(y+1.9)/7.9;m.barre((p[0],y,p[1]),(q[0]*e2/e,y+1.6,q[1]*e2/e),.018,FE,4)
    galet(m,-.16,.16,7.5,7.95,-.5,.45,ROU,.1,3);m.barre((0,7.75,-.4),(0,7.75,-1.6),.04,FE,6);m.boite(-.02,.02,7.35,8.15,-2.3,-1.5,ROU,.02);b=M();b.boite(-.42,.42,7.38,8.12,-.02,.02,ROU,.05);coller(m,b,0,0,-1.95,pi/2);b=M();b.boite(-.42,.42,7.38,8.12,-.02,.02,ROU,.05);coller(m,b,0,0,-1.95,-pi/2);m.barre((0,0,0),(0,7.5,0),.035,TOL,6);m.tour(0,0,[(.9,-.2),(.9,.5),(1.0,.55),(1.0,.68),(.8,.68),(.8,.4)],PIE,18);m.tour(0,0,[(.82,.55),(0,.56)],(.36,.66,.74,0),18)
def roue_pompe(m,k):
    for i in range(16):
        a=i*2*pi/16;c,s=np.cos(a),np.sin(a);t=np.array([-s,c,0]);r=np.array([c,s,0]);z=np.array([0,0,1.]);P=[r*.42-t*.05+z*.05,r*1.45-t*.17+z*.10,r*1.45+t*.15-z*.10,r*.42+t*.05-z*.05];[m.add(P,(0,0,e),TOL if i%2 else (.84,.86,.86,0),[[0,1,2],[0,2,3]]) for e in(1,-1)]
    A=np.linspace(0,2*pi,17);[m.barre((r*np.cos(a),r*np.sin(a),0),(r*np.cos(b),r*np.sin(b),0),.025,FE,5) for r in(.55,1.30) for a,b in zip(A[:-1],A[1:])];g=M();g.tour(0,0,[(.16,-.2),(.16,.12),(.08,.22),(0,.24)],ROU,10);couche(m,g,0,0,0,0,'z')
def epouvantail(m,k):
    co=[(BLE,ROU),((.62,.44,.30,0),VER),(ROU,BLE)][k%3];m.barre((0,-.3,0),(0,1.9,0),.05,BO,7);m.barre((-.82,1.38,0),(.82,1.38,0),.04,BO,6);galet(m,-.27,.27,.82,1.48,-.15,.15,co[0],.12,4);[m.barre((s*.2,1.38,0),(s*.66,1.36,0),.10,co[0],8) for s in(-1,1)];m.tour(0,0,[(.20,.80),(.30,.36),(.26,.34)],co[1],12)
    for s in(-1,1):[m.barre((s*.66,1.37,0),(s*.92,1.37+.10*np.cos(q),.10*np.sin(q)),.018,PAC,4) for q in np.arange(5)*1.256]
    mo.boule(m,0,1.50,0,.19,.38,(.93,.80,.58,0),12);m.tour(0,0,[(.40,1.78),(.38,1.83),(.18,1.86),(.16,2.06),(.06,2.12),(0,2.12)],PAF,14);m.tour(0,0,[(.185,1.86),(.195,1.90),(.18,1.94)],co[1],14);[mo.boule(m,s*.07,1.70,.165,.028,.05,(.16,.13,.12,0),6) for s in(-1,1)];mo.boule(m,0,1.63,.18,.032,.05,(.93,.52,.22,0),6);m.tour(0,0,[(.17,1.47),(.21,1.51),(.16,1.56)],co[1],12)
def mirador(m,k):
    h=3.0
    for x in(-1,1):
        for z in(-1,1):m.barre((x*1.05,-.3,z*1.05),(x*.78,h,z*.78),.09,BO,7)
    for s in(-1,1):m.barre((s*1.0,.4,-1.0),(s*.82,h-.2,.82),.05,BOF,5);m.barre((-1.0,.4,s*1.0),(.82,h-.2,s*.82),.05,BOF,5)
    galet(m,-1.05,1.05,h,h+.14,-1.05,1.05,BO,.12,3)
    for a in range(4):b=M();b.boite(-.95,.95,h+.14,h+1.0,.90,.98,BOC,.04);[b.boite(x-.02,x+.02,h+.16,h+.98,.975,.99,BO,0) for x in(-.6,-.2,.2,.6)];coller(m,b,0,0,0,a*pi/2)
    [m.barre((x*.88,h+.9,z*.88),(x*.88,h+1.95,z*.88),.06,BO,6) for x in(-1,1) for z in(-1,1)];[pan(m,(-1.25,h+1.85,s*1.25),(1.25,h+1.85,s*1.25),(1.25,h+2.5,0),(-1.25,h+2.5,0),(.44,.52,.36,0),.08,BOF) for s in(-1,1)];[m.barre((x,-.1,1.75),(x,h+.2,1.05),.045,BO,6) for x in(-.28,.28)];[m.barre((-.28,y,1.75-.70*y/3.1),(.28,y,1.75-.70*y/3.1),.035,BO,5) for y in np.arange(.35,3.1,.36)]
# ------------------------------------------------------------------ les cultures
def vigne(m,k):       # quatre metres de rang ; 0 verte, 1 rouge d'automne, 2 nue d'hiver
    g=rn(k+3);V=[[(.44,.62,.28,0),(.50,.69,.33,0),(.38,.55,.25,0)],[(.86,.50,.20,0),(.80,.33,.20,0),(.90,.66,.26,0)],[]][k]
    for x in(-2,):m.barre((x,-.3,0),(x,1.45,0),.055,BO,6)
    for y in(.75,1.2):m.barre((-2,y,0),(2,y,0),.012,FE,3)
    for i in range(4):
        x=-1.5+i*1.0;L=[(x,-.1,0),(x+.07,.35,.03),(x-.05,.70,0)];[m.barre(p,q,.055,BOF,6) for p,q in zip(L[:-1],L[1:])];[m.barre((x-.05,.70,0),(x+s*.45,.82,0),.032,BOF,5) for s in(-1,1)]
        if V:
            for j in range(5):mo.boule(m,x-.42+.21*j,.66+.22*(j%2)+.06*g.random(),(-1)**j*.07,.27,.52+.14*g.random(),V[(i+j)%3],6)
            if k==0 or i%2:[mo.boule(m,x-.2+.4*s+e*.05,.50+.07*q,(-1)**s*.27,.06-.008*(2-q),.11,(.36,.20,.42,0),4) for s in(i%2,) for q in range(3) for e in((-1,1) if q else (0,))]
        else:[m.barre((x-.4+.27*j,.80,0),(x-.4+.27*j+.05,1.25+.1*g.random(),.03),.016,BOF,4) for j in range(4)]
def tournesol(m,k):
    g=rn(k+9)
    for i in range(6):
        x,z=-1.0+.8*(i%3)+g.normal()*.06+.2,-.42+.84*(i//3)+g.normal()*.06;h=1.35+.30*g.random();m.barre((x,-.1,z),(x+.03,h,z+.05),.030,(.42,.60,.28,0),5)
        for j in range(4):
            a=j*2.0+i;y=.45+.22*j;c,s=np.cos(a),np.sin(a);l=.34;n=np.array([-s,0,c])*.13;p=np.array([x,y,z]);q=p+[c*l*.55,.07,s*l*.55];t=p+[c*l,-.06,s*l];[m.add([p,q-n,t,q+n],(0,e,0),FEU[(i+j)%3],[[0,1,2],[0,2,3]]) for e in(1,-1)]
        c=M();c.tour(0,0,[(.155,0),(.13,.05),(0,.075)],(.42,.26,.14,0),12);c.tour(0,0,[(.10,-.07),(.17,-.01),(.155,0)],(.40,.58,.26,0),12)
        for j in range(12):a=j*pi/6;co=JAU if j%2 else (.99,.84,.34,0);u=np.array([np.cos(a),0,np.sin(a)]);v=np.array([-np.sin(a),0,np.cos(a)])*.055;[c.add([u*.13,u*.22-v,u*.315+[0,.03,0],u*.22+v],(0,e,0),co,[[0,1,2],[0,2,3]]) for e in(1,-1)]
        P,N,C,I=c.fin();t=1.05+.12*g.normal();R=np.array([[1,0,0],[0,np.cos(t),-np.sin(t)],[0,np.sin(t),np.cos(t)]]);m.add(P@R.T+[x+.03,h+.02,z+.09],N@R.T,C,I)
def mais(m,k):
    g=rn(k+4)
    for i in range(6):
        x,z=-1.0+.8*(i%3)+.2+g.normal()*.05,-.4+.8*(i//3);h=1.85+.25*g.random();m.barre((x,-.1,z),(x,h,z),.032,(.52,.68,.32,0),5)
        for j in range(6):
            a=j*2.4+i;y=.35+.24*j;c,s=np.cos(a),np.sin(a);n=np.array([-s,0,c])*.055;p=np.array([x,y,z]);q=p+[c*.28,.30,s*.28];t=p+[c*.62,.10,s*.62];[m.add([p-n,q-n,t,q+n,p+n],(-c*.4*e,e,-s*.4*e),[(.46,.65,.30,0),(.52,.70,.34,0)][j%2],[[0,1,4],[4,1,3],[3,1,2]]) for e in(1,-1)]
        mo.boule(m,x+.07,.95,z+.04,.065,.30,JAU,7);[m.barre((x,h,z),(x+.12*np.cos(q),h+.22,z+.12*np.sin(q)),.012,(.90,.78,.46,0),3) for q in np.arange(4)*1.57]
def lavandin(m,k):
    for i in range(6):
        x=-1.65+i*.66;mo.boule(m,x,-.06,0,.40,.40,(.50,.61,.40,0),8);mo.boule(m,x,.22,0,.34,.27,(.54,.42,.74,0) if i%2 else (.58,.46,.78,0),8)
        for q in range(7):t=q*2.4+i;r=.09+.16*(q%3)/2;m.barre((x+r*.5*np.cos(t),.25,r*.5*np.sin(t)),(x+r*1.5*np.cos(t),.60,r*1.5*np.sin(t)),.035,(.56,.44,.76,0) if q%2 else (.64,.52,.84,0),5);mo.boule(m,x+r*1.5*np.cos(t),.50,r*1.5*np.sin(t),.065,.24,(.50,.38,.72,0) if q%2 else (.62,.49,.82,0),5)
def citrouille(m,k):
    g=rn(k)
    for i in range(5):
        x,z=(i%3-1)*.75+g.normal()*.1,(i//3-.5)*.8+g.normal()*.1;r=.22+.12*g.random();[mo.boule(m,x+r*.42*np.cos(a),0,z+r*.42*np.sin(a),r*.66,r*1.35,[(.94,.55,.18,0),(.90,.48,.16,0)][j%2],7) for j,a in enumerate(np.arange(6)*pi/3)];m.barre((x,r*1.25,z),(x+.05,r*1.7,z),.03,(.44,.52,.26,0),5)
        for j in range(3):a=i+j*2.1;p=np.array([x+.45*np.cos(a),.22,z+.45*np.sin(a)]);m.add([p]+[p+[.17*np.cos(q),-.05,.17*np.sin(q)] for q in np.arange(7)*2*pi/7],(0,1,0),FEU[j%3],[[0,q+1,(q+1)%7+1] for q in range(7)])
def pommier(m,k):
    co=[(ROU,FEU),((.98,.78,.84,0),[(.97,.88,.90,0),(.96,.80,.86,0),(.99,.93,.94,0)]),((.95,.62,.22,0),FEU),(ROU,[(.80,.56,.24,0),(.86,.66,.30,0),(.72,.46,.22,0)])][k%4];m.barre((0,-.2,0),(.04,1.0,0),.13,BO,8);[m.barre((.04,.9,0),(.55*np.cos(a),1.6,.55*np.sin(a)),.07,BO,6) for a in(0.3,2.4,4.5)]
    for x,y,z,r in((0,1.55,0,1.05),(.70,1.40,.25,.72),(-.62,1.45,.35,.74),(-.1,1.40,-.70,.74)):mo.boule(m,x,y,z,r,r*1.45,co[1][int(abs(x*10))%3],11)
    B=((0,1.55,0,1.05,1.52),(.70,1.40,.25,.72,1.04),(-.62,1.45,.35,.74,1.07),(-.1,1.40,-.70,.74,1.07))      # les fruits touchent les boules
    for i in range(22):
        x,y,z,r,h=B[(i*3)%4 if i%3 else 0];a=i*2.4+.4;v=-.35+1.05*((i*7)%22)/22;c=np.sqrt(1-v*v)**.85;p=np.array([x+r*c*np.cos(a),y+h*(.5+.5*v),z+r*c*np.sin(a)])
        if any(np.hypot(p[0]-X,p[2]-Z)<R*.93 and Y<p[1]<Y+H*.86 for X,Y,Z,R,H in B if (X,Z)!=(x,z)):continue
        mo.boule(m,p[0],p[1]-.08,p[2],.085,.16,co[0],6)
# ------------------------------------------------------------------ les vacances
def tente(m,k):
    co=[(.93,.56,.24,0),(.36,.58,.52,0),(.88,.80,.56,0),BLE][k%4];cf=tuple(c*.82 for c in co[:3])+(0,);a,b,h=1.05,1.45,1.45
    for s in(-1,1):       # la toile bombe un peu
        L=[(a+.12,.04),(a*.72,.42),(a*.36,.88),(.03,h)]
        for (x0,y0),(x1,y1) in zip(L[:-1],L[1:]):pan(m,(s*x0,y0,-b),(s*x0,y0,b),(s*x1,y1,b),(s*x1,y1,-b),co,.03,cf)
        [m.barre((s*a*.7,.44,z),(s*(a+.9),.0,z*1.05),.012,BLC,3) for z in(-b,b)]
    m.add([(-a,.04,-b+.05),(a,.04,-b+.05),(0,h,-b+.05)],(0,0,-1),cf,[[0,1,2]]);[m.add([(s*a,.04,b-.05),(s*.18,.04,b-.05),(0,h,b-.05)],(0,0,e),cf,[[0,1,2]]) for s in(-1,1) for e in(1,-1)];m.add([(-.5,.04,b-.35),(.5,.04,b-.35),(0,h,b-.35)],(0,0,1),(.28,.24,.22,0),[[0,1,2]]);m.barre((0,0,b),(0,h+.1,b),.03,BO,6);m.barre((0,0,-b),(0,h+.1,-b),.03,BO,6);[m.barre((0,h,s*b),(0,0,s*(b+1.1)),.012,BLC,3) for s in(-1,1)]
def dome(m,k):
    co=[ROU,(.40,.66,.72,0),(.62,.76,.40,0)][k%3];mo.boule(m,0,-.55,0,1.35,1.9,co,18);[m.barre((1.36*np.cos(a)*np.cos(t),-.55+.95+.965*np.sin(t),1.36*np.cos(a+0)*0+1.36*np.sin(a)*np.cos(t)),(1.36*np.cos(a)*np.cos(t+.2),.40+.965*np.sin(t+.2),1.36*np.sin(a)*np.cos(t+.2)),.03,BLC,5) for a in(.78,2.35,3.92,5.5) for t in np.arange(-.35,1.5,.19)];galet(m,-.5,.5,0,.62,1.05,1.45,BLC,.2,4);poly(m,arc(-.33,.33,0,.28,.28,8),1.46,(.30,.28,.30,0))
def caravane(m,k):
    ba=[(.55,.76,.74,0),(.95,.66,.50,0),JAU][k%3];roue(m,-.88,.32,-.1,.32,.18,BLC,14);roue(m,.88,.32,-.1,.32,.18,BLC,14)
    P=[(-1.95,.42),(1.75,.42),(1.95,.62),(1.98,1.35),(1.70,2.05),(1.15,2.28),(-1.2,2.28),(-1.75,2.10),(-2.02,1.45),(-2.05,.62)];n=len(P)
    for s in(-1,1):Q=[(s*.95,y,z) for z,y in P];m.add([(s*.95,1.3,0)]+Q,(s,0,0),BLC,[[0,i+1,(i+1)%n+1] for i in range(n)]);b=M();b.boite(-1.9,1.9,.72,.98,0,.02,ba,.02);b.boite(-1.35,-.35,1.30,1.86,.0,.04,VIT,.06);b.boite(.30,1.20,1.30,1.86,.0,.04,VIT,.06);coller(m,b,s*.95,0,0,s*pi/2)
    c=np.array([0,1.35])
    for i in range(n):
        (z0,y0),(z1,y1)=P[i],P[(i+1)%n];N0,N1=np.array([y0-1.35,z0*.55]),np.array([y1-1.35,z1*.55]);m.add([(-.95,y0,z0),(.95,y0,z0),(.95,y1,z1),(-.95,y1,z1)],[(0,N0[0],N0[1])]*2+[(0,N1[0],N1[1])]*2,BLC,[[0,1,2],[0,2,3]])
    b=M();b.boite(-.62,.62,1.30,1.85,0,.05,VIT,.08);coller(m,b,0,0,1.86,0);m.barre((0,.42,1.8),(0,.42,2.9),.045,FE,6);m.barre((0,0,2.75),(0,.5,2.75),.04,FE,6);galet(m,.95,1.0,.45,2.05,-.30,.28,(.92,.90,.84,0),.02,2)
    for i in range(8):z=-1.6+.4*i;m.quad((.97,2.12,z),(.97,2.12,z+.4),(2.6,1.86,z+.4),(2.6,1.86,z),ba if i%2 else BLC,(0,1,0));m.quad((.97,2.10,z),(.97,2.10,z+.4),(2.6,1.84,z+.4),(2.6,1.84,z),ba if i%2 else BLC,(0,-1,0))
    [m.barre((2.55,0,z),(2.55,1.86,z),.025,TOL,5) for z in(-1.6,1.6)]
def piquenique(m,k):
    galet(m,-.85,.85,.70,.78,-.38,.38,BOC,.08,3);[galet(m,-.85,.85,.42,.49,*sorted((s*.62,s*.86)),BOC,.06,3) for s in(-1,1)];[m.barre((x,0,s*.72),(x,.72,s*.15),.05,BO,6) for x in(-.6,.6) for s in(-1,1)];[m.barre((x,.42,-.75),(x,.42,.75),.04,BO,5) for x in(-.6,.6)];mo.boule(m,-.3,.77,0,.13,.14,(.94,.86,.70,0),9);m.tour(.25,.1,[(.055,.78),(.055,.98),(.02,1.04),(.02,1.12),(0,1.12)],(.26,.44,.28,0),8);mo.boule(m,.05,.77,-.15,.09,.16,ROU,8)
def feucamp(m,k):
    [mo.boule(m,.42*np.cos(a),-.03,.42*np.sin(a),.13,.18,PIF,7) for a in np.arange(9)*.698];[m.barre((.33*np.cos(a),.04,.33*np.sin(a)),(-.05*np.cos(a),.42,-.05*np.sin(a)),.05,BO,6) for a in np.arange(5)*1.256];m.tour(0,0,[(.18,.10),(.21,.24),(.12,.44),(0,.68)],(.98,.62,.20,0),9);m.tour(.02,.02,[(.10,.2),(.11,.3),(0,.52)],(1.,.86,.40,0),8);[m.add(np.c_[P[:,0]+s*1.15,P[:,2]+.17,P[:,1]],np.c_[N[:,0],N[:,2],N[:,1]],C,I) for g_ in(M(),) for _ in(g_.tour(0,0,[(0,-.5),(.15,-.5),(.17,-.47),(.17,.47),(.15,.5),(0,.5)],BO,10),) for P,N,C,I in(g_.fin(),) for s in(-1,1)]
# ------------------------------------------------------------------ les vieilles pierres
def rocher(m,x,z,r,h,g,co=PIE,y=-.2):
    A=np.arange(12)*2*pi/12;f=1+.13*np.sin(A*2+g.random()*6)+.09*np.sin(A*3+g.random()*6);T=[(1.0,0),(1.05,.30),(.96,.62),(.70,.88),(.34,.985),(0,1)];P=[];N=[]
    for i,(q,v) in enumerate(T):
        for a,k_ in zip(A,f):P.append((x+r*q*k_*np.cos(a),y+h*v*(1+.06*np.sin(a*2+x)),z+r*q*k_*np.sin(a)*.86));N.append((np.cos(a)*(1-v)**.6,v*1.2,np.sin(a)*(1-v)**.6))
    m.add(P,N,co,[t for i in range(5) for q in range(12) for t in((i*12+q,i*12+(q+1)%12,(i+1)*12+(q+1)%12),(i*12+q,(i+1)*12+(q+1)%12,(i+1)*12+q))])
def rochers(m,k):
    g=rn(k+20);co=[(PIE,PIF,PIC),((.62,.64,.66,0),(.54,.56,.59,0),(.72,.73,.74,0)),((.86,.70,.54,0),(.78,.60,.46,0),(.92,.78,.62,0))][k%3];rocher(m,0,0,1.5,1.7,g,co[0]);rocher(m,1.5,.6,.9,.95,g,co[1]);rocher(m,-1.3,.8,.7,.7,g,co[2]);rocher(m,.6,-1.3,.55,.5,g,co[2]);[mo.boule(m,1.7*np.cos(a),-.05,1.6*np.sin(a),.30,.36,FEU[i%3],7) for i,a in enumerate((.9,2.6,4.4,5.6))]
def dolmen(m,k):
    g=rn(k+2)
    for x,z,a in((-1.35,-.6,0),(1.35,-.5,0),(-1.25,1.0,0),(1.3,1.1,0),(0,-1.4,1)):b=M();galet(b,-.26,.26,-.3,1.65,-.62,.62,[PIE,PIF][g.integers(2)],.22,5);coller(m,b,x,0,z,a*pi/2+g.normal()*.12)
    b=M();galet(b,-2.1,2.1,1.55,2.12,-1.9,1.95,PIC,.95,7);galet(b,-1.4,1.3,2.0,2.24,-1.2,1.3,PIE,.7,6);coller(m,b,0,0,0,.12);[mo.boule(m,x,2.18,z,.35,.10,(.56,.66,.40,0),8) for x,z in((-.6,.4),(.8,-.5))]
def menhir(m,k):
    h=[3.4,2.6,1.9][k%3];m.tour(0,0,[(.62,-.3),(.74,.5),(.70,h*.45),(.52,h*.78),(.28,h*.95),(0,h)],[PIE,PIF,PIC][k%3],11);mo.boule(m,.3,h*.3,.55,.22,.4,(.60,.66,.44,0),7);[mo.boule(m,.8*np.cos(a),-.06,.8*np.sin(a),.2,.3,FEU[i%3],6) for i,a in enumerate((.4,2.2,4.1))]
def calvaire(m,k):
    galet(m,-1.0,1.0,-.2,.24,-1.0,1.0,PIF,.2,4);galet(m,-.68,.68,.22,.46,-.68,.68,PIE,.16,4);galet(m,-.38,.38,.44,1.25,-.38,.38,PIC,.10,4);galet(m,-.46,.46,1.22,1.36,-.46,.46,PIE,.10,4);m.tour(0,0,[(.17,1.34),(.14,1.5),(.12,2.7),(.12,3.4)],PIC,10);m.barre((-.55,2.85,0),(.55,2.85,0),.11,PIC,10);[mo.boule(m,x,y,0,.15,.28,PIC,9) for x,y in((-.58,2.71),(.58,2.71),(0,3.32))];g=M();g.tour(0,0,[(.26,-.05),(.32,0),(.26,.05),(.20,0),(.26,-.05)],PIE,18);couche(m,g,0,2.85,0,0,'z');[mo.boule(m,-.5+.25*i,.40,.80,.14,.26,[(.90,.30,.34,0),(.97,.82,.34,0),(.96,.94,.90,0)][i%3],6) for i in range(5)]
def borie(m,k):
    g=rn(5);L=[(2.15,-.3),(2.10,.6),(2.0,1.3),(1.72,1.9),(1.30,2.5),(.82,2.95),(.42,3.2),(0,3.3)];m.tour(0,0,L,(.72,.64,.50,0),24)
    for y in np.arange(.02,3.1,.17):
        r=float(np.interp(y,[q[1] for q in L],[q[0] for q in L]));n=max(5,int(r*2*pi/.62));o=g.random()*6
        for i in range(n):
            a=o+i*2*pi/n
            if y<1.75 and abs((a-pi/2+pi)%(2*pi)-pi)<.33:continue
            b=M();w=min(.27,pi*r/n*.93);b.boite(-w,w,0,.145,-.12,.06,[(.86,.78,.63,0),(.80,.71,.56,0),(.91,.84,.70,0),(.76,.69,.57,0)][g.integers(4)],.03);coller(m,b,r*np.cos(a),y,r*np.sin(a),pi/2-a)
    b=M();b.boite(-.42,.42,-.5,1.55,0,.24,(.20,.16,.14,0),.02);b.boite(-.62,.62,1.55,1.78,-.1,.32,PIC,.05);coller(m,b,0,0,2.0)
def pigeonnier(m,k):
    r,h=1.9,5.4;m.tour(0,0,[(r+.15,-.3),(r+.10,.4),(r,.5),(r,h),(r+.14,h+.05),(r+.14,h+.2)],[CRE,PIC][k%2],22);co=[TUI,ARD][k%2]
    m.tour(0,0,[(r+.42,h+.10),(r+.40,h+.22),(r*.72,h+1.3),(r*.34,h+2.5),(0,h+3.1)],co,22);m.tour(0,0,[(r+.0,h+.05),(r+.42,h+.10)],BOF,22);m.tour(0,0,[(r,h*.62),(r+.10,h*.64),(r+.10,h*.67),(r,h*.69)],PIE,22);m.barre((0,h+3.0,0),(0,h+3.7,0),.03,FE,5);mo.boule(m,0,h+3.35,0,.12,.22,JAU,8)
    for a in np.arange(3)*2*pi/3:
        b=M();b.boite(-.55,.55,h*.76,h*.92,0,.10,(.26,.20,.17,0),.04);[b.boite(x-.03,x+.03,h*.76,h*.92,.08,.13,BO,0) for x in(-.27,0,.27)];b.boite(-.68,.68,h*.72,h*.76,0,.32,BO,.03);[mo.boule(b,x,h*.76,.24,.09,.17,(.93,.93,.92,0),7) for x in(-.35,.3)];coller(m,b,(r-.02)*np.sin(a),0,(r-.02)*np.cos(a),a)
    b=M();poly(b,arc(-.48,.48,-.5,2.1,.35,8),.21,(.36,.24,.16,0));cadre(b,arc(-.48,.48,-.5,2.1,.35,8),.18,.10,.18,PIE);coller(m,b,0,0,r-.02)
def lavoir(m,k):
    a,b=3.2,2.2;galet(m,-a,a,-.4,.18,-b,b,PIE,.3,4);galet(m,-a+.7,a-.7,.1,.52,-b+.7,b-.7,PIF,.2,4);m.add([(-a+.95,.53,-b+.95),(a-.95,.53,-b+.95),(a-.95,.53,b-.95),(-a+.95,.53,b-.95)],(0,1,0),(.36,.66,.74,0),[[0,1,2],[0,2,3]]);balaye(m,a-.92,b-.92,.15,[(0,.50),(.05,.60),(.26,.58),(.30,.48)],PIC,4)
    for x in(-a+.3,0,a-.3):
        for s in(-1,1):m.barre((x,.15,s*(b-.3)),(x,2.5,s*(b-.3)),.10,BO,8);[m.barre((x,1.9,s*(b-.3)),(x+q*.6,2.5,s*(b-.3)),.06,BO,6) for q in(-1,1) if abs(x+q*.6)<a]
    [m.barre((-a,2.5,s*(b-.3)),(a,2.5,s*(b-.3)),.11,BO,7) for s in(-1,1)];[pan(m,(-a-.4,2.42,s*(b+.35)),(a+.4,2.42,s*(b+.35)),(a+.4,3.85,0),(-a-.4,3.85,0),TUI,.12,BOF) for s in(-1,1)]
    for i in range(9):y=2.62+.0*i;[m.quad((-a-.4+.82*i,2.46+.0,s*(b+.33)),(-a-.4+.82*i+.12,2.46,s*(b+.33)),(-a-.4+.82*i+.12,3.88,0),(-a-.4+.82*i,3.88,0),(.70,.38,.27,0),(0,.8,s*.6)) for s in(-1,1)]
def four(m,k):
    galet(m,-1.6,1.6,-.3,1.1,-1.5,1.5,PIE,.25,4);mo.boule(m,0,.35,-.1,1.55,1.9,PIC,16);galet(m,-.8,.8,1.05,2.0,.7,1.62,PIC,.2,4);poly(m,arc(-.42,.42,1.12,.25,.38,8),1.632,(.18,.13,.11,0));cadre(m,arc(-.42,.42,1.12,.25,.38,8),.16,1.56,.12,(.74,.42,.32,0));galet(m,-.3,.3,1.9,3.1,.6,1.1,(.74,.42,.32,0),.08,3);galet(m,-.38,.38,3.05,3.2,.52,1.18,PIE,.08,3);[m.barre((-1.3+.26*i,.13+.22*j,1.62),(-1.3+.26*i,.13+.22*j,2.1),.11,[BOC,BO][(i+j)%2],8) for i in range(4) for j in range(3)]
def cabane(m,k):
    a,b,h=1.7,2.0,2.0;co=[BOC,PIC,(.62,.72,.62,0)][k%3]
    for s,w,d in((0,a,b),(1,b,a),(2,a,b),(3,b,a)):g=M();g.boite(-w,w,-.9,h+.25*0+.0,-.1,0,co,.05);[g.boite(-w+.1,w-.1,y,y+.03,0,.02,tuple(c*.8 for c in co[:3])+(0,),0) for y in np.arange(.2,h,.26)] if k!=1 else None;coller(m,g,d*np.sin(s*pi/2),0,d*np.cos(s*pi/2),s*pi/2)
    for s in(-1,1):m.add([(-a,h,s*b),(a,h,s*b),(0,h+1.15,s*b)],(0,0,s),co,[[0,1,2]]);pan(m,(s*(a+.35),h-.2,-b-.35),(s*(a+.35),h-.2,b+.35),(0,h+1.25,b+.35),(0,h+1.25,-b-.35),[ARD,TUI,(.52,.44,.36,0)][k%3],.11,BOF)
    g=M();g.boite(-.42,.42,0,1.7,0,.07,(.36,.52,.48,0),.05);coller(m,g,-.5,0,b);g=M();g.boite(-.32,.32,.95,1.5,0,.05,VIT,.05);cadre(g,[(-.36,.9),(.36,.9),(.36,1.55),(-.36,1.55)],.09,0,.08,BLC);coller(m,g,.85,0,b);galet(m,.7,1.15,h+.2,h+1.55,-.9,-.45,PIE,.08,3)
def mare(m,k):
    A=np.arange(18)*2*pi/18;f=1+.12*np.sin(A*2+1)+.08*np.sin(3*A);q=[(3.2*r*np.cos(a),2.4*r*np.sin(a)) for a,r in zip(A,f)]
    for u,v,c0 in((1.12,.02,(.62,.54,.36,0)),(1.0,.06,(.34,.62,.66,0)),(.72,.065,(.28,.56,.64,0))):m.add([(0,v,0)]+[(x*u,v,z*u) for x,z in q],(0,1,0),c0,[[0,i+1,(i+1)%18+1] for i in range(18)])
    g=rn(k+1)
    for i in range(26):
        a=1.0+i*.19+g.normal()*.1;x,z=3.1*np.cos(a),2.3*np.sin(a);h=.8+.6*g.random();m.barre((x,-.05,z),(x+.06*g.normal(),h,z),.022,(.48,.62,.34,0),4);(m.barre((x,h-.1,z),(x,h+.16,z),.045,(.48,.32,.20,0),6) if i%3==0 else None)
    for i in range(5):a=3.6+i*.5;x,z=1.8*np.cos(a),1.3*np.sin(a);m.add([(x,.085,z)]+[(x+.26*np.cos(t),.085,z+.26*np.sin(t)) for t in np.arange(9)*.66],(0,1,0),(.42,.64,.34,0),[[0,j+1,j+2] for j in range(8)]);(mo.boule(m,x,.08,z,.10,.14,(.98,.80,.86,0),7) if i%2 else None)
    [mo.boule(m,3.3*np.cos(a),-.08,2.5*np.sin(a),.28,.34,PIE,7) for a in(.1,.45,5.7,6.0)]
def canards(m,k):
    for i,(x,z,a,c) in enumerate(((0,0,.3,BLC),(.55,-.4,1.2,(.52,.40,.30,0)),(-.5,-.5,-.6,(.60,.48,.36,0)))):g=M();g.tour(0,0,[(0,-.24),(.10,-.20),(.155,-.05),(.15,.08),(.08,.20),(0,.26)],c,10);b=M();couche(b,g,0,.17,0,0,'z');b.barre((0,.22,.16),(0,.38,.22),.055,c if i!=1 else VER,7);mo.boule(b,0,.35,.23,.075,.14,c if i!=1 else (.18,.42,.30,0),8);galet(b,-.035,.035,.39,.42,.29,.40,(.95,.62,.20,0),.03,3);coller(m,b,x,.04,z,a)
# nom, dessin, variantes, demi-taille du solide
L=[('meule',meule,1,1.6),('gerbes',gerbes,1,.6),('botte_ronde',botte_ronde,3,.7),('bottes_carrees',bottes_carrees,1,1.7),('tracteur',tracteur,4,1.0),('remorque',remorque,2,1.0),('moissonneuse',moissonneuse,3,1.4),('charrette_foin',charrette_foin,1,1.0),('charrue',charrue,1,None),('hangar',hangar,3,None),('silo',silo,2,2.0),('abreuvoir',abreuvoir,1,.7),('cloture',cloture,1,None),('barriere',barriere,1,None),('ruche',ruche,5,None),('ruche_paille',ruche_paille,1,None),('serre',serre,1,2.0),('panneaux',panneaux,1,None),('eolienne',eolienne,1,1.8),('pales',pales,1,None),('pompe',pompe,1,.9),('roue_pompe',roue_pompe,1,None),('epouvantail',epouvantail,3,None),('mirador',mirador,1,1.0),('vigne',vigne,3,None),('tournesol',tournesol,2,None),('mais',mais,2,None),('lavandin',lavandin,1,None),('citrouille',citrouille,2,None),('pommier',pommier,4,.2),('tente',tente,4,.9),('dome',dome,3,1.0),('caravane',caravane,3,1.0),('piquenique',piquenique,1,None),('feucamp',feucamp,1,None),('rochers',rochers,3,1.3),('dolmen',dolmen,1,1.6),('menhir',menhir,3,.6),('calvaire',calvaire,1,.8),('borie',borie,1,1.9),('pigeonnier',pigeonnier,2,1.8),('lavoir',lavoir,1,None),('four',four,1,1.5),('cabane',cabane,3,1.7),('mare',mare,1,None),('canards',canards,1,None)]
F=[('c_'+n+(str(q) if k>1 else ''),(lambda f,q:lambda m:f(m,q))(f,q),s,1.) for n,f,k,s in L for q in range(k)]

# de loin : les rangs deviennent un petit boudin de la meme couleur
def loin(n,m):
    if n[:7]=='c_vigne' and n[-1]!='2':
        co=[((.44,.62,.28,0),(.38,.55,.25,0)),((.86,.50,.20,0),(.80,.33,.20,0))][int(n[-1])];[mo.boule(m,-1.5+i,.62,0,.60,.80,co[i%2],5) for i in range(4)];m.barre((-2,0,0),(-2,1.45,0),.06,BO,4);[m.barre((-1.5+i,0,0),(-1.5+i,.7,0),.06,BOF,3) for i in range(4)];return True
    if n=='c_vigne2':[m.barre((-1.5+i,0,0),(-1.5+i,.8,0),.06,BOF,4) for i in range(4)];m.barre((-2,.78,0),(2,.78,0),.035,BOF,4);return True
    if n=='c_lavandin':[(mo.boule(m,x,-.06,0,.46,.42,(.50,.61,.40,0),5),mo.boule(m,x,.20,0,.42,.44,(.54,.42,.74,0) if i%2 else (.60,.48,.80,0),6)) for i,x in enumerate(np.linspace(-1.65,1.65,6))];return True
    if n[:11]=='c_tournesol':
        g=rn(int(n[-1])+9);[mo.boule(m,-.8+.8*j,.0,-.42+.84*q,.50,1.12,FEU[(j+q)%3],6) for j in range(3) for q in range(2)]      # de loin, une masse de feuilles et de grosses fleurs, pas des tiges
        for i in range(6):
            x,z=-1.0+.8*(i%3)+g.normal()*.06+.2,-.42+.84*(i//3)+g.normal()*.06;h=1.35+.30*g.random();boule_=[m.add([(x-.3,.75,z),(x,.6,z+e*.05),(x+.3,.75,z),(x,.95,z)],(0,.4,e),FEU[0],[[0,1,2],[0,2,3]]) for e in(1,-1)]
            for r,co,d in((.38,JAU,.0),(.17,(.42,.26,.14,0),.02)):
                for e in(1,-1):
                    if e<0 and d:continue
                    A=np.arange(7)*2*pi/7;m.add([(x+r*np.cos(t),h+r*np.sin(t)*.88,z+.12+d-r*np.sin(t)*.47) for t in A],(0,.47*e,.88*e),co if e>0 else (.93,.74,.26,0),[[0,q,q+1] for q in range(1,6)])
        return True
    if n[:6]=='c_mais':
        g=rn(int(n[-1])+4)
        for i in range(6):
            x,z=-1.0+.8*(i%3)+.2+g.normal()*.05,-.4+.8*(i//3);h=1.85+.25*g.random();m.barre((x,0,z),(x,h,z),.04,(.52,.68,.32,0),3);m.barre((x,h,z),(x,h+.2,z),.05,(.90,.78,.46,0),3)
            for j in range(4):
                a=j*1.6+i;y=.45+.34*j;c,s=np.cos(a),np.sin(a);v=np.array([-s,0,c])*.09;p=np.array([x,y,z]);q=p+[c*.28,.28,s*.28];t=p+[c*.6,.08,s*.6];[m.add([p,q-v,t,q+v],(-c*.4*e,e,-s*.4*e),[(.46,.65,.30,0),(.52,.70,.34,0)][j%2],[[0,1,2],[0,2,3]]) for e in(1,-1)]
        return True
    if n[:10]=='c_barriere' or n=='c_cloture':
        [m.barre((x,0,0),(x,1.1,0),.08,BO,4) for x in((-1.75,1.75) if n=='c_barriere' else (-2,2))];[m.barre((-2,y,0),(2,y,0),.05,BLC if n=='c_barriere' else BOC,4) for y in(.42,.86)];return True
LA_=(.56,.44,.76,0)
