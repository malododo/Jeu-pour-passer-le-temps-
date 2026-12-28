# decor_rues.py source sortie programme_hauteurs : tout le decor des villes et des villages, refait a neuf et arrondi. Arbres d'alignement, lampadaires, bancs, terrasses, etals,
# jardins, potagers, haies, velos, charrettes, autos garees. Meme format que l'ancien decor : formes repetees (formes.mp4), une liste par tuile de 256 m (deco-0.mp4), solides pour l'auto.
import numpy as np,cv2,json,sys,os,zlib,subprocess
from multiprocessing import get_context
D=__file__.rsplit('/',1)[0];sys.path.insert(0,D);import mobilier as mo
from pieces import *
from cuisson import range_s as range_,leger
from remplir import rect
S,O=sys.argv[1:3];pi=np.pi;K=2
BO=mo.BO;FE=mo.FE;TR=mo.TR;PI2=mo.PI2;TER=(.88,.55,.38,0);ROU=(.80,.27,.22,0);JAU=(.95,.76,.28,0);BLE=(.24,.43,.60,0);BLC=(.97,.95,.90,0);VEF=(.20,.42,.32,0)
FL=[(.90,.28,.32,0),(.97,.80,.32,0),(.95,.58,.68,0),(.98,.96,.92,0),(.62,.42,.72,0)]
def jardiniere(m,k):
    galet(m,-.62,.62,0,.46,-.26,.26,[TER,PI2,VEF][k%3],.16,3);[mo.boule(m,-.42+i*.21,.40,.05*(-1)**i,.17,.30,(.38,.58,.30,0) if i%2 else FL[(i//2+k)%5],7) for i in range(5)]
def pot(m,k):m.tour(0,0,[(.20,0),(.32,.42),(.36,.44),(.36,.52),(.28,.52),(.26,.46)],TER,12);mo.boule(m,0,.42,0,.42,.85,(.36,.56,.28,0),10);[mo.boule(m,.3*np.cos(a),.72+.16*np.sin(a*2),.3*np.sin(a),.09,.17,FL[k%5],6) for a in np.arange(5)*1.256]
def velo(m,k):
    co=[ROU,BLE,VEF,(.25,.26,.28,0)][k%4]
    for z in(-.52,.52):
        A=np.linspace(0,2*pi,13);[m.barre((0,.34+.33*np.sin(a),z+.33*np.cos(a)),(0,.34+.33*np.sin(b),z+.33*np.cos(b)),.035,(.18,.18,.2,0),5) for a,b in zip(A[:-1],A[1:])];[m.barre((0,.34,z),(0,.34+.3*np.sin(a),z+.3*np.cos(a)),.01,(.8,.8,.8,0),3) for a in np.arange(6)*pi/3]
    for a,b in(((0,.34,-.52),(0,.78,-.18)),((0,.78,-.18),(0,.80,.36)),((0,.34,.0),(0,.80,.36)),((0,.34,0),(0,.78,-.18)),((0,.34,-.52),(0,.34,0)),((0,.95,.40),(0,.34,.52))):m.barre(a,b,.035,co,6)
    m.barre((-.24,.98,.36),(.24,.98,.36),.03,FE,6);galet(m,-.09,.09,.84,.93,-.34,-.06,TR,.08,3)
def lettres(m,k):m.boite(-.05,.05,0,.7,-.05,.05,FE,.02);galet(m,-.27,.27,.66,1.42,-.19,.19,JAU,.12,4);m.boite(-.17,.17,1.16,1.22,.18,.2,BLE,0)
def borne(m,k):m.tour(0,0,[(.12,0),(.12,.62),(.15,.66),(.13,.74),(0,.84)],PI2,12);m.tour(0,0,[(.125,.5),(.125,.57)],ROU,12)
def wallace(m,k):
    m.tour(0,0,[(.55,0),(.55,.14),(.38,.2),(.34,.95),(.48,1.0),(.48,1.08),(.2,1.12)],VEF,12);[m.tour(.34*np.cos(a),.34*np.sin(a),[(.07,1.05),(.08,1.5),(.06,1.95)],VEF,7) for a in np.arange(4)*pi/2+.78];m.tour(0,0,[(.50,1.92),(.5,2.02),(.40,2.2),(.18,2.4),(.12,2.55),(0,2.75)],VEF,12)
def corbeille(m,k):m.tour(0,0,[(.20,0),(.27,.7),(.29,.72),(.29,.78),(.22,.78),(.2,.6)],VEF,12)
def tonneaux(m,k):
    for x,z in((-.4,0),(.36,.12)):m.tour(x,z,mo.lisse([(.27,0),(.36,.28),(.385,.45),(.36,.62),(.27,.9)])+[(.24,.87),(0,.87)],(.63,.42,.26,0),18);[m.tour(x,z,[(r,y),(r,y+.06)],FE,18) for r,y in((.345,.2),(.345,.66))]
def caisses(m,k):
    for i,(x,y,z,a) in enumerate(((-.42,0,0,.1),(.40,0,.06,-.15),(-.02,.42,0,.05))):b=M();b.boite(-.36,.36,.0,.38,-.26,.26,(.74,.54,.34,0),.05);[b.boite(-.37,.37,q,q+.05,-.27,.275,(.60,.42,.26,0),0) for q in(.08,.24)];[mo.boule(b,-.22+j*.22,.32,0,.13,.2,[(.86,.30,.24,0),(.95,.62,.22,0),(.55,.72,.34,0)][(i+k)%3],7) for j in range(3)];mo.pose(m,b,x,y,z,a)
def potager(m,k):
    galet(m,-2.1,2.1,-.3,.10,-1.6,1.6,(.52,.38,.27,0),.4,4)
    for j in range(4):
        z=-1.2+j*.8;c=[(.45,.66,.32,0),(.34,.54,.27,0),(.62,.75,.36,0),(.40,.60,.42,0)][(j+k)%4]
        for i in range(7):x=-1.7+i*.57;mo.boule(m,x,.06,z,.2 if j!=1 else .13,.3 if j!=1 else .8,c,5);(mo.boule(m,x+.08,.34,z+.08,.09,.16,(.88,.28,.2,0),4) if j==1 else None)
def linge(m,k):
    for s in(-1,1):m.barre((s*1.7,0,0),(s*1.7,1.95,0),.05,BO,7);m.barre((s*1.7,1.85,-.4),(s*1.7,1.85,.4),.035,BO,6)
    for z in(-.3,.3):m.barre((-1.7,1.86,z),(1.7,1.86,z),.012,BLC,3)
    for i in range(6):
        x=-1.35+i*.5;z=-.3 if i%2 else .3;h=.55+.3*((i*7+k)%3)/2;c=[BLC,ROU,BLE,(.96,.85,.6,0),(.94,.66,.70,0)][(i+k)%5];L=arc(x-.19,x+.19,1.86-h,h,.0,7);[m.add([(a,b,z) for a,b in L],(0,0,s),c,[[0,j,j+1] for j in range(1,len(L)-1)]) for s in(1,-1)]
def puits(m,k):
    m.tour(0,0,[(.82,-.2),(.82,.75),(.90,.8),(.90,.92),(.62,.92),(.62,.4)],PI2,16);[m.barre((s*.74,.8,0),(s*.74,2.1,0),.07,BO,7) for s in(-1,1)];m.barre((-.8,1.72,0),(.8,1.72,0),.09,BO,8)
    for s in(-1,1):m.quad((-1.05,2.72,0),(1.05,2.72,0),(1.05,2.02,s*.85),(-1.05,2.02,s*.85),(.76,.40,.28,0),(0,.7,s*.7));m.quad((-1.05,2.70,0),(1.05,2.70,0),(1.05,2.0,s*.85),(-1.05,2.0,s*.85),(.5,.3,.22,0),(0,-.7,-s*.7))
    m.barre((0,1.7,0),(0,1.15,0),.015,BLC,3);m.tour(0,0,[(.12,.88),(.17,1.16),(.14,1.16)],FE,10)
def bois(m,k):
    for j in range(4):
        for i in range(6-j):x=-.68+i*.27+j*.135;m.barre((x,.13+j*.23,-.42),(x,.13+j*.23,.42),.13,(.62,.44,.30,0),9);[m.add([(x,.13+j*.23,s*.425)]+[(x+.115*np.cos(a),.13+j*.23+.115*np.sin(a),s*.425) for a in np.arange(9)*2*pi/9],(0,0,s),(.88,.74,.52,0),[[0,q+1,(q+1)%9+1] for q in range(9)]) for s in(1,-1)]
def charrette(m,k):
    m.boite(-.75,.75,.72,.84,-1.2,1.0,BO,.05);[m.boite(*sorted((s*.78,s*.70)),.8,1.22,-1.2,1.0,(.70,.50,.32,0),.05) for s in(-1,1)];[m.boite(-.75,.75,.8,1.22,z-.04,z+.04,(.70,.50,.32,0),.04) for z in(-1.18,.98)];[m.barre((s*.5,.72,1.0),(s*.42,.55,2.5),.055,BO,7) for s in(-1,1)]
    for s in(-1,1):A=np.linspace(0,2*pi,17);[m.barre((s*.92,.62+.6*np.sin(a),-.1+.6*np.cos(a)),(s*.92,.62+.6*np.sin(b),-.1+.6*np.cos(b)),.06,BO,6) for a,b in zip(A[:-1],A[1:])];[m.barre((s*.92,.62,-.1),(s*.92,.62+.58*np.sin(a),-.1+.58*np.cos(a)),.035,ROU,5) for a in np.arange(8)*pi/4]
    [mo.boule(m,-.4+.4*(i%3),1.0,-.75+.55*(i//3),.33,.5,(.93,.80,.42,0),8) for i in range(9)]
def niche(m,k):b=.5;galet(m,-.45,.45,0,.62,-.6,.6,(.80,.62,.42,0),.08,2);[m.quad((-.02*s,1.05,-.72),(-.02*s,1.05,.72),(s*.62,.56,.72),(s*.62,.56,-.72),ROU,(s*.6,.8,0)) for s in(-1,1)];m.add([(-.45,.6,.61),(.45,.6,.61),(0,1.03,.61)],(0,0,1),(.80,.62,.42,0),[[0,1,2]]);poly(m,arc(-.2,.2,0,.5,.2,8),.615,(.2,.16,.14,0))
def auto_(m,k):      # la forme garde la place ; le jeu y met une vraie auto de l'annee
    co=[ROU,BLE,JAU,VEF,BLC,(.55,.60,.66,0),(.72,.44,.28,0),(.40,.52,.62,0)][k%8];L=3.7+.05*k;galet(m,-L/2,L/2,.28,.85,-.82,.82,co,.45,4);galet(m,-L*.28,L*.22,.8,1.45,-.70,.70,(.5,.66,.74,0),.4,4,co)
    for x in(-L*.31,L*.31):
        for z in(-.8,.8):A=np.arange(11)*2*pi/11;m.add([(x,.31,z*1.03)]+[(x+.31*np.cos(a),.31+.31*np.sin(a),z*1.03) for a in A],(0,0,np.sign(z)),(.2,.2,.22,0),[[0,q+1,(q+1)%11+1] for q in range(11)])
    m.boite(-.02,.02,0,.01,-.02,.02,co,0)
def conif(m,k):m.barre((0,-.2,0),(0,1.2,0),.17,TR,7);[m.tour(0,0,[(r,y),(r*.93,y+.18),(r*.4,y+h*.62),(0,y+h)],[(.24,.44,.28,0),(.28,.49,.31,0),(.33,.54,.34,0)][i],11) for i,(r,y,h) in enumerate(((1.75,.9,2.7),(1.35,2.4,2.4),(.95,3.9,2.3)))]
def peuplier(m,k):m.barre((0,-.2,0),(0,1.4,0),.15,TR,7);m.tour(0,0,[(0,.7),(.55,1.3),(.92,2.9),(.95,4.4),(.70,6.4),(.34,7.7),(0,8.3)],(.42,.60,.30,0),11)
def fruitier(m,k):
    mo.arbre(m,0,0,0,1.15,np.random.default_rng(k),0)
    for q in range(16):a=q*2.4;s=-.75+1.35*q/15;c=np.sqrt(1-s*s)*1.98;mo.boule(m,c*np.cos(a),4.35+1.72*s,c*np.sin(a),.14,.27,[ROU,(.98,.80,.84,0)][k%2],6)
rn=lambda k:np.random.default_rng(k)
# nom : (dessin, demi-taille du solide ou None, rayon au sol)
F=[('rond0',lambda m:mo.arbre(m,0,0,0,1,rn(1),0),.25,.9),('rond1',lambda m:mo.arbre(m,0,0,0,1,rn(2),0),.25,.9),('rond2',lambda m:mo.arbre(m,0,0,0,1,rn(5),0),.25,.9),('ville0',lambda m:mo.arbre_ville(m,0,0,0,.8,rn(3),0),.3,.9),('ville1',lambda m:mo.arbre_ville(m,0,0,0,.72,rn(7),0),.3,.9),
('pin',lambda m:mo.arbre(m,0,0,0,1,rn(4),2),.25,.9),('cypres',lambda m:mo.arbre(m,0,0,0,1,rn(4),1),.25,.7),('petit',lambda m:mo.arbre_ville(m,0,0,0,1,rn(6),3),.25,.8),('palmier0',lambda m:mo.palmier(m,0,0,0,1,rn(1)),.25,.8),('palmier1',lambda m:mo.palmier(m,0,0,0,1.1,rn(9)),.25,.8),('sapin',lambda m:conif(m,0),.25,.9),('peuplier',lambda m:peuplier(m,0),.25,.7),('fruit0',lambda m:fruitier(m,0),.25,.9),('fruit1',lambda m:fruitier(m,1),.25,.9),
('lampe',lambda m:mo.lampadaire(m,0,0,0,0),None,.3),('lampe2',lambda m:mo.lampadaire(m,0,0,0,0,0,True),None,.3),('banc',lambda m:mo.banc(m,0,0,0,0),None,.8),('morris',lambda m:mo.morris(m,0,0,0),.6,.9),('journaux',lambda m:mo.journaux(m,0,0,0,0),.9,1.5)]
F+=[('cafe%d'%k,(lambda k:lambda m:mo.terrasse_cafe(m,0,0,0,k,rn(k)))(k),None,1.25) for k in range(4)]+[('etal%d'%k,(lambda k:lambda m:mo.etal(m,0,0,0,0,k,rn(k)))(k),None,1.7) for k in range(4)]+[('massif%d'%k,(lambda k:lambda m:mo.massif(m,0,0,0,1.2,k))(k),None,1.2) for k in range(3)]
F+=[('haie%d'%k,(lambda k:lambda m:mo.haie(m,k*1.1,0,0,0))(0) if k==0 else (lambda m:mo.haie(m,0,0,0,0,2.2,1.15)),None,.5) for k in range(2)]
for n,f,k,s,r in(('jardin',jardiniere,3,None,.6),('pot',pot,2,None,.4),('velo',velo,3,None,.7),('lettres',lettres,1,None,.35),('borne',borne,1,None,.2),('wallace',wallace,1,.4,.7),('corbeille',corbeille,1,None,.35),('tonneaux',tonneaux,1,None,.8),('caisses',caisses,2,None,.8),('potager',potager,2,None,2.3),('linge',linge,2,None,1.9),('puits',puits,1,.7,1.1),('bois',bois,1,.6,.9),('charrette',charrette,1,None,1.6),('niche',niche,1,None,.8),('buisson',lambda m,k:(mo.boule(m,0,-.05,0,.85,1.05,(.40,.58,.32,0),11),mo.boule(m,.5,-.05,.3,.6,.8,(.45,.63,.35,0),10)),1,None,.6),('auto',auto_,8,None,1.7)):
    F+=[(n+(str(q) if k>1 else ''),(lambda f,q:lambda m:f(m,q))(f,q),s,r) for q in range(k)]
def _kio(m):import lieux_nice as ln;ln.coller(m,ln.kiosque()[0],0,0,0,0)
def _porche(m):
    g=M();L=arc(-1.45,1.45,0,3.7,1.45,13);poly(g,L,.10,(.36,.22,.15,0));cadre(g,L,.34,-.05,.28,PI2);k=(.27,.16,.11,0)
    for s in(-1,1):
        for y0,y1 in((.25,1.25),(1.4,2.3)):g.boite(*sorted((s*.16,s*1.22)),y0,y1,.09,.17,k,.05)
        g.boite(*sorted((s*1.42,s*1.72)),-.2,.55,-.05,.34,PI2,.06)
    g.boite(-.03,.03,0,3.6,.1,.16,k,0);g.boite(-1.45,1.45,2.42,2.56,.1,.18,k,.03);galet(g,-.22,.22,3.6,4.12,0,.34,PI2,.08,2);P,N,C,I=g.fin();m.add(P,N,C,I)
def _portail(m):
    for s in(-1,1):mo.pilier(m,s*1.5,0,0);[m.barre((s*x,.12,0),(s*x,1.35+.25*(1.3-x),0),.03,FE,5) for x in(.15,.4,.65,.9,1.15)];m.barre((s*.1,.3,0),(s*1.3,.3,0),.035,FE,5);m.barre((s*.1,1.2,0),(s*1.3,1.2,0),.035,FE,5)
def _sta(m):import lieux_nice as ln;ln.dalle(m,1.5,1.5,.2);galet(m,-.8,.8,0,2.3,-.8,.8,PI2,.3);ln.heros(m,0,2.3,0,2.5,(.31,.50,.44,0),True)
def _fon(m):
    import civils as cv;g=cv.C['fontaine']('idf',2);P,N,C,I=g if isinstance(g,tuple) else g.fin();m.add(P,N,C,I)
F+=[('grille',lambda m:mo.grille(m,0,0,0,0),None,.5),('pilier',lambda m:mo.pilier(m,0,0,0),.3,.5),('bassin',lambda m:mo.bassin(m,0,0,0,2.6),1.8,2.9),('kiosque',_kio,2.2,4.4),('statue',_sta,.8,1.6),('fontaine',_fon,1.4,2.6),('manege',lambda m:mo.manege(m,0,0,0,4.0),2.6,4.6),('toboggan',lambda m:mo.toboggan(m,0,0,0,0),None,1.8),('balancoire',lambda m:mo.balancoire(m,0,0,0,0),None,1.8),('porche',_porche,None,1.5),('portail',_portail,None,1.6),('buis',lambda m:(mo.boule(m,0,-.05,0,.55,1.15,(.30,.48,.26,0),12),None)[1],None,.55)]
F+=[('lampe_50',lambda m:mo.lampe_50(m),None,.3),('lampe2_50',lambda m:mo.lampe_50(m,True),None,.3),('lampe_80',lambda m:mo.lampe_80(m),None,.3),('lampe2_80',lambda m:mo.lampe_80(m,True),None,.3)]      # memes places que 'lampe' : le jeu choisit selon l'annee
# ---- les jardins du Midi : piscine, lavande, jarre, tonnelle fleurie, laurier-rose, agave, olivier, citronnier. Ajoutes a la fin : les numeros des autres formes ne bougent pas
MARG=(.95,.89,.77,0);EAUP=(.36,.76,.82,0);EAUF=(.26,.66,.76,0);LAV=(.56,.44,.76,0);BOU=[(.86,.24,.52,0),(.95,.50,.24,0),(.95,.93,.90,0)]
def parasol(m,x,z,co,h=2.3,r=1.5):
    m.barre((x,0,z),(x,h,z),.045,BO,6);n=8;A=np.arange(n)*2*pi/n
    for i in range(n):
        c=co if i%2 else BLC;p=[(x+r*np.cos(q),h-.12,z+r*np.sin(q)) for q in(A[i],A[i]+pi/n,A[i]+2*pi/n)];t=(x,h+.38,z)
        for s in(1,-1):m.add([t]+[(a,b-(.02 if s<0 else 0),c_) for a,b,c_ in p],(np.cos(A[i]+pi/n)*.5,s,np.sin(A[i]+pi/n)*.5),c,[[0,1,2],[0,2,3]])
    mo.boule(m,x,h+.34,z,.08,.16,co,6)
def transat(m,x,z,co):
    m.boite(x-.30,x+.30,.26,.36,z-.55,z+.55,co,.04);m.quad((x-.30,.33,z-.5),(x+.30,.33,z-.5),(x+.30,.86,z-1.0),(x-.30,.86,z-1.0),co,(0,.7,.7));m.quad((x-.30,.31,z-.5),(x+.30,.31,z-.5),(x+.30,.84,z-1.0),(x-.30,.84,z-1.0),BLC,(0,-.7,-.7))
    for a in(-.26,.26):
        for b in(-.45,.45):m.barre((x+a,0,z+b),(x+a,.28,z+b),.03,BO,5)
def piscine(m,k):
    a,b,r=(3.4,1.7,.55) if k==0 else (2.9,1.9,1.75)      # rectangle aux coins ronds, ou haricot presque ovale
    galet(m,-a-.55,a+.55,-.6,.16,-b-.55,b+.55,MARG,r+.4,5);q=contour(a,b,r,6);n=len(q)
    m.add([(0,.175,0)]+[(x,.175,z) for x,z in q[:,:2]],(0,1,0),np.vstack([[EAUF],np.tile(EAUP,(n,1))]),[[0,i+1,(i+1)%n+1] for i in range(n)])
    balaye(m,a,b,r,[(-.02,.10),(.10,.20),(.02,.24),(-.10,.19)],(1.,.97,.90,0),5)
    for i,(x,z,l) in enumerate(((-1.4,.5,.55),(.6,-.6,.7),(1.5,.6,.45),(-.3,.2,.5))):m.quad((x-l,.182,z-.03),(x+l,.182,z-.03),(x+l*.8,.182,z+.04),(x-l*.8,.182,z+.04),(.80,.95,.96,0),(0,1,0))
    for z in(-.22,.22):L=[(a-.35,.05),(a-.30,.72),(a-.02,.92),(a+.26,.72),(a+.30,.16)];[m.barre((x0,y0,z),(x1,y1,z),.03,BLC,6) for (x0,y0),(x1,y1) in zip(L[:-1],L[1:])]
    for j,x in enumerate((-1.7,-.6)):transat(m,x,-b-1.35,[BLE,ROU,JAU][(k+j)%3])
    parasol(m,-2.7,-b-1.2,[ROU,BLE][k%2])
def lavande(m,k):
    for j in range(3):
        for i in range(5):
            x,z=-1.5+i*.75+(.1 if j%2 else 0),-.95+j*.95;mo.boule(m,x,-.02,z,.36,.44,(.52,.62,.42,0),6)
            for q in range(3):t=q*2.094+i;mo.boule(m,x+.19*np.cos(t),.26,z+.19*np.sin(t),.15,.50,LAV if q%2 else (.64,.52,.82,0),4)
            mo.boule(m,x,.32,z,.14,.56,LAV,4)
def jarre(m,k):m.tour(0,0,mo.lisse([(.20,0),(.41,.30),(.48,.60),(.39,.92),(.27,1.04)])+[(.27,1.05),(.33,1.10),(.33,1.17),(.24,1.17),(.20,1.02)],(.86,.58,.38,0),14);mo.boule(m,0,1.06,0,.42,.62,(.55,.66,.46,0),9);[mo.boule(m,.36*np.cos(t),1.28+.12*np.sin(3*t),.36*np.sin(t),.10,.18,BOU[k%3],5) for t in np.arange(6)*1.047]
def tonnelle(m,k):
    for x in(-1.5,1.5):
        for z in(-1.1,1.1):m.tour(x,z,[(.17,-.1),(.17,.12),(.12,.16),(.12,2.2),(.17,2.26),(.17,2.36)],PI2,10)
    for z in(-1.1,1.1):m.barre((-1.85,2.42,z),(1.85,2.42,z),.07,BO,6)
    for i in range(7):x=-1.65+i*.55;m.barre((x,2.52,-1.5),(x,2.52,1.5),.045,BO,6)
    g=rn(k+3)
    for i in range(26):x,z=g.uniform(-1.7,1.7),g.uniform(-1.3,1.3);mo.boule(m,x,2.46,z,.30,.34,(.40,.58,.30,0) if i%3==0 else BOU[k%3],7)
    for i in range(9):y=.25+i*.25;mo.boule(m,-1.5+.13*np.cos(i*2.1),y,1.1+.13*np.sin(i*2.1),.19,.27,(.40,.58,.30,0) if i%2 else BOU[k%3],6)
    galet(m,-.62,.62,.66,.74,-.42,.42,(.80,.62,.42,0),.35,4);m.barre((0,0,0),(0,.68,0),.07,FE,7)
    for s in(-1,1):galet(m,s*1.0-.2,s*1.0+.2,.40,.47,-.2,.2,VEF,.12,3);[m.barre((s*1.0+a,0,b),(s*1.0+a,.42,b),.025,VEF,5) for a in(-.15,.15) for b in(-.15,.15)];m.boite(*sorted((s*1.17,s*1.21)),.47,.92,-.2,.2,VEF,.02)
def laurier(m,k):
    mo.boule(m,0,-.05,0,.85,1.75,(.36,.54,.32,0),11);mo.boule(m,.5,-.05,.25,.6,1.3,(.41,.59,.35,0),10)
    for i in range(18):a=i*2.4;s=-.35+1.2*i/17;c=np.sqrt(max(0,1-s*s));mo.boule(m,.13+.80*c*np.cos(a),.74+.78*s,.06+.76*c*np.sin(a),.14,.24,BOU[k%3] if k<2 else (.96,.62,.72,0),5)
def agave(m,k):
    for i in range(13):
        a=i*2.4;e=.35+.65*(i/12);l=.95-.25*e;x,z=np.cos(a),np.sin(a);y=.25+.75*e*l;n=np.array([-z,0,x])*.11;p=np.array([x*.10,.02,z*.10]);q=np.array([x*l*.55,y*.62,z*l*.55]);t=np.array([x*l*(1.1-.45*e),y,z*l*(1.1-.45*e)])
        b=q+np.array([x*.05,-.07,z*.05]);co=(.50,.66,.58,0) if i%2 else (.55,.70,.60,0);m.add([p-n,p+n,q+n*1.2,t,q-n*1.2],(-x*.5,1,-z*.5),co,[[0,1,2],[0,2,4],[4,2,3]]);m.add([p-n,p+n,q+n*1.2,t,q-n*1.2,b],(x*.5,-1,z*.5),(.42,.58,.50,0),[[0,1,5],[1,2,5],[2,3,5],[3,4,5],[4,0,5]])
def olivier(m,k):
    for a,b,r in(((0,-.2,0),(.10,.75,.05),.22),((.10,.7,.05),(-.35,1.55,.1),.14),((.10,.7,.05),(.48,1.6,-.12),.14)):m.barre(a,b,r,(.60,.52,.42,0),8)
    for i,(x,y,z,r) in enumerate(((-.55,1.35,.15,.85),(.60,1.45,-.15,.90),(.05,1.9,.25,.95),(0,1.5,-.55,.75))):mo.boule(m,x,y,z,r,r*1.25,[(.56,.64,.47,0),(.62,.69,.52,0)][i%2],10)
def citron(m,k):
    m.barre((0,-.2,0),(0,1.0,0),.12,TR,7);mo.boule(m,0,.75,0,1.0,1.75,(.34,.56,.28,0),11)
    for i in range(14):a=i*2.4;s=-.6+1.4*i/13;c=np.sqrt(max(0,1-s*s));mo.boule(m,.93*c*np.cos(a),1.53+.80*s,.93*c*np.sin(a),.12,.23,JAU if k==0 else (.95,.56,.20,0),6)
for n,f,k,s,r in(('piscine',piscine,2,None,4.6),('lavande',lavande,1,None,1.9),('jarre',jarre,2,.35,.5),('tonnelle',tonnelle,3,None,2.1),('laurier',laurier,3,None,.9),('agave',agave,1,None,.9),('olivier',olivier,1,.25,1.0),('citron',citron,2,.2,.9)):
    F+=[(n+(str(q) if k>1 else ''),(lambda f,q:lambda m:f(m,q))(f,q),s,r) for q in range(k)]
import campagne as cg;F+=cg.F      # les champs : le jeu les pose lui-meme (jeu/champs.gd)
import arbres as ab;F+=ab.F      # les arbres de campagne : le jeu les pose lui-meme (jeu/arbres.gd)
# les arbres des villes sont les memes, a la taille des rues
AV={'rond0':('t_feu4',.82),'rond1':('t_feu1',.80),'rond2':('t_feu0',.84),'ville0':('t_feu5',.72),'ville1':('t_feu1',.70),'pin':('t_bas2',1.0),'cypres':('t_fus1',1.0),'sapin':('t_con0',.86),'peuplier':('t_fus0',.95)};AF={q[0]:q[1] for q in ab.F}
F=[(n,(lambda t,e,v:lambda m:ab.pose(AF[t],e,m,(lambda b:mo.fosse(b,0,0,0,.75)) if v else None))(*AV[n],n[:5]=='ville'),*q[1:]) if n in AV else (n,*q) for n,*q in F]
ID={q[0]:i for i,q in enumerate(F)}
def forme(i):
    FIN[0]=True;m=M();F[i][1](m);P,N,C,I=m.fin();C=C.copy();C[:,3]=0;o=[range_(P,N,C,I)]
    q=leger((P,N,C,I)) if i>13 else (P,N,C,I);n_=F[i][0]
    if n_ in AV:       # les arbres refaits, de loin
        b=M();ab.pose(lambda b_:ab.loin(AV[n_][0],b_),AV[n_][1],b);q=b.fin();c=q[2].copy();c[:,3]=0;q=(q[0],q[1],c,q[3])
    elif i<=13:       # les arbres, de loin : les memes boules, moins fines
        b=M();n=F[i][0];r_=rn(1)
        if n[:4] in('rond','frui','vill'):mo.arbre(b,0,0,0,1.15 if n[:4]=='frui' else .8 if n=='ville0' else .72 if n=='ville1' else 1,rn({'rond0':1,'rond1':2,'rond2':5,'ville0':3,'ville1':7,'fruit0':0,'fruit1':1}[n]),0,1)
        elif n=='pin':mo.arbre(b,0,0,0,1,r_,2,1)
        elif n=='cypres':mo.arbre(b,0,0,0,1,r_,1,1)
        elif n=='petit':mo.arbre(b,0,0,0,1,rn(6),3,1)
        elif n[:4]=='palm':mo.palmier(b,0,0,0,1 if n[-1]=='0' else 1.1,rn(1 if n[-1]=='0' else 9),1)
        elif n=='sapin':[b.tour(0,0,[(r,y),(0,y+h)],(.28,.49,.31,0),6) for r,y,h in((1.7,.9,2.8),(1.1,2.9,3.3))]
        else:b.tour(0,0,[(0,.6),(.9,3),(.8,5.6),(0,8.3)],(.42,.60,.30,0),6)
        q=b.fin();c=q[2].copy();c[:,3]=0;q=(q[0],q[1],c,q[3])
    if n_[:2]=='t_':
        b=M()
        if n_[:6]=='t_loin':q=(P,N,C,I)
        else:ab.loin(n_,b);q=b.fin();c=q[2].copy();c[:,3]=0;q=(q[0],q[1],c,q[3])
    if n_[:2]=='c_':
        b=M()
        if cg.loin(n_,b):q=b.fin();c=q[2].copy();c[:,3]=0;q=(q[0],q[1],c,q[3])
    if n_==('lavande'):
        b=M();[mo.boule(b,0,-.02,-.95+j*.95,.01,.01,LAV,3) for j in range(1)]
        for j in range(3):b.quad((-1.9,.05,-1.25+j*.95),(1.9,.05,-1.25+j*.95),(1.9,.70,-.95+j*.95),(-1.9,.70,-.95+j*.95),LAV,(0,.7,-.7));b.quad((-1.9,.70,-.95+j*.95),(1.9,.70,-.95+j*.95),(1.9,.05,-.65+j*.95),(-1.9,.05,-.65+j*.95),(.50,.42,.66,0),(0,.7,.7))
        q=b.fin();c=q[2].copy();c[:,3]=0;q=(q[0],q[1],c,q[3])
    o.append(range_(*q) if len(q[3]) else None);return o
# ---------------------------------------------------------------------------------------------------------------- pose, ville par ville
G={}
def prep():
    J=json.load(open(O+'/modeles.json'));s=json.load(open(O+'/sim.json'));m=np.fromfile(O+'/monuments.bin','<f4').reshape(-1,17);p=np.fromfile(O+'/pres.bin','<f4').reshape(-1,20);E=[]
    for q in m:
        t=J['tab'][int(q[0])][5:]
        if max(t[3]-t[0],t[5]-t[2])<400:E.append([(q[13]+q[1]*u+q[9]*w,q[15]+q[3]*u+q[11]*w) for u,w in((t[0],t[2]),(t[3],t[2]),(t[3],t[5]),(t[0],t[5]))])
    ro=np.fromfile(S+'/routes.bin','<f4').reshape(-1,8);ro[(ro[:,3]<=ro[:,2]+.1)&(ro[:,4]<=3),4]=5;pt=np.fromfile(S+'/points.bin','<f4').reshape(-1,3);b=np.array([[*pt[int(q[0]):int(q[0]+q[1]),:2].min(0),*pt[int(q[0]):int(q[0]+q[1]),:2].max(0)] if q[1]>1 else [1e9]*4 for q in ro]);z=np.fromfile(O+'/refaits.bin','<f4')[1:].reshape(-1,2)
    n_=np.load(S+'/nice_sol.npz');G['nice']=n_['vert']|~n_['urb'];G['nob']=np.fromfile(S+'/nice_objets.bin','<f4').reshape(-1,2)
    jd={}
    G['po']={}
    for j in json.load(open(S+'/jardins.json')):
        if j['g']=='porches':G['po'][j['v']]=j['p'];continue
        jd.setdefault(j['v'],[]).append(j)
    G['jd']=jd
    G.update(V=s['villes'],ind=s['industries'],E=E,p=p,ro=ro,pt=pt,b=b,ZN=z,h=(np.fromfile(S+'/relief.bin','<i2').reshape(1761,2561)*.02).astype('f4'),U=np.fromfile(S+'/urbain.bin','u1').reshape(12288,16384,2),sq=np.fromfile(S+'/parcs.bin','<f4').reshape(-1,3))
SUD=('pro','azu','mon')
def urb(c,X,Z):
    i0,j0=max(0,int(X.min()/2)-2),max(0,int(Z.min()/2)-2);return cv2.remap(np.ascontiguousarray(G['U'][j0:int(Z.max()/2)+3,i0:int(X.max()/2)+3,c]),(X/2-.5-i0).astype('f4'),(Z/2-.5-j0).astype('f4'),1)
def jardin(j,A,reg,g,grand,libre):
    """meuble un jardin ou une cour, a sa vraie forme"""
    C=np.array(j['c']);k=4;lo=C.min(0)-2;w,h=((C.max(0)-lo+2)*k).astype(int);m=np.zeros((h,w),'u1');cv2.fillPoly(m,[np.round((C-lo)*k*16).astype('i4')],1,8,4);dt=cv2.distanceTransform(m,cv2.DIST_L2,5)/k;pr=np.zeros((h,w),'u1');ce=np.array(j['o']);mx=j['r'];S=j['s'];E=np.array(j['e']).reshape(-1,2);gx,gz=np.meshgrid(lo[0]+(np.arange(w)+.5)/k,lo[1]+(np.arange(h)+.5)/k);ve=urb(1,gx,gz)
    def met(n,x,z,a=0,s=1.,mb=.6,ray=None,vert=None):
        i=ID[n];r=F[i][3]*s if ray is None else ray;c,l=int((x-lo[0])*k),int((z-lo[1])*k)
        if not(0<=c<w and 0<=l<h) or dt[l,c]<mb or vert is not None and (ve[l,c]>150)!=vert:return False
        q=int(r*k)+1
        if pr[max(0,l-q):l+q+1,max(0,c-q):c+q+1].any():return False
        cv2.circle(pr,(c,l),max(1,int(r*k*.85)),1,-1);A.append((i,x,z,a,s));return True
    def tour(d,pas,dep=0.):      # des points reguliers sur la ligne qui longe le bord a d metres
        q=(dt>d).astype('u1')
        if q.sum()<20:return
        c=max(cv2.findContours(q,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0],key=cv2.contourArea);c=cv2.approxPolyDP(c,1.6,True)[:,0]
        if len(c)<3:return
        L=np.vstack([c,c[:1]])/k+lo+.5/k;l=np.hypot(*np.diff(L,axis=0).T)
        for i in range(len(l)):       # chaque cote a son compte juste : la grille tourne aux coins
            n=max(1,int(round(l[i]/pas))) if l[i]>pas*.45 else 0
            for u in range(n):t_=(L[i+1]-L[i])/l[i];yield L[i]+t_*l[i]*(u+.5)/n,t_,l[i]/n/pas
    J=lambda*q:q[g.integers(len(q))];cote=lambda p_:float(np.arctan2(*(ce-p_)))
    if j['g']=='parc':
        n='grille' if g.random()<.6 else 'haie0'
        ok=['bassin','statue','fontaine']+(['kiosque']*2 if mx>11 else [])+(['manege'] if mx>13 else []);met(J(*ok),*ce,g.random()*6.28,1.,1.)
        for p_,t_,e in tour(.55,2.25):
            if len(E) and np.hypot(*(E-p_).T).min()<2.3:continue
            i=ID[n];A.append((i,*p_,float(np.arctan2(-t_[1],t_[0])),1.))
        for e in E:
            v=(ce-e)/max(1e-6,np.hypot(*(ce-e)));q=np.array([-v[1],v[0]])
            for s in(-1,1):A.append((ID['pilier'],*(e+v*.7+q*s*1.9),0.,1.))
        ra=mx*.36 if mx>9 else mx*.5
        for p_,t_,e in tour(2.5,6.6):met(J(*grand,'rond0','rond1'),*p_,g.random()*6.28,.8+.25*g.random(),1.6,2.3,True)
        for p_,t_,e in tour(ra-.75,14.):met('banc',*p_,cote(p_),1.,.8,.8)
        for p_,t_,e in tour(ra+2.8,17.):met('lampe',*p_,cote(p_),1.,.8,.4)
        for a in np.arange(8)*pi/4+.39:met('massif%d'%g.integers(3),*(ce+np.array([np.cos(a),np.sin(a)])*min(8.2,mx*.42+1.9)),0,.9,1.,1.1,True)
        jj,ii=np.where((dt>2.4)&(ve>190));o=g.permutation(len(jj))[:int(S/6)];jeu=0
        for q in o:
            x,z=gx[jj[q],ii[q]],gz[jj[q],ii[q]]
            if S>1500 and jeu<2 and met(('toboggan','balancoire')[jeu],x,z,g.random()*6.28,1.,3.):jeu+=1;continue
            met(J(*libre) if g.random()<.55 else 'massif%d'%g.integers(3),x,z,g.random()*6.28,.75+.35*g.random(),2.,2.6)
        return
    jj,ii=np.where(dt>1.);o=g.permutation(len(jj))[:int(S/2.2)+20];an=np.deg2rad(cv2.minAreaRect(C.astype('f4'))[2]);c_,s_=np.cos(an),np.sin(an)
    if j['g']=='francais':
        met('bassin',*ce,an,.62 if mx<6.5 else .9,1.,1.9) if mx>5.2 else met('fontaine' if mx>4.6 else 'massif0',*ce,0,.8 if mx>4.6 else 1.,1.)
        for d in(1.5,):
            for p_,t_,e in tour(1.9,3.1):met('buis',*p_,0,1.,1.2,.7,True)
        for d in np.arange(2.6,mx+8,3.1):
            for sx,sz in((1,1),(1,-1),(-1,1),(-1,-1)):
                for v in((d*sx,1.7*sz),(1.7*sx,d*sz)):met('buis',ce[0]+v[0]*c_-v[1]*s_,ce[1]+v[0]*s_+v[1]*c_,0,.8,1.6,.6,True)
        for q in o[:12]:p_=np.array([gx[jj[q],ii[q]],gz[jj[q],ii[q]]]);met('banc',*p_,cote(p_),1.,1.,1.1,False)
    elif j['g']=='potager':
        for u in np.arange(-30,31,5.2):
            for v in np.arange(-30,31,4.3):met('potager%d'%g.integers(2),ce[0]+u*c_-v*s_,ce[1]+u*s_+v*c_,-an,1.,2.5,2.2)
    ar=0;ma=max(1,int(S/(60 if j['g']=='pelouse' else 150)))
    for q in o:
        x,z=gx[jj[q],ii[q]],gz[jj[q],ii[q]];d=dt[jj[q],ii[q]]
        if ar<ma and d>2.2 and j['g']!='francais':ar+=met(J(*libre,'petit') if j['g']!='pavee' else J('ville0','ville1','petit'),x,z,g.random()*6.28,.72+.35*g.random(),2.1,2.2);continue
        if g.random()>.16:continue
        L={'pelouse':('massif0','massif1','massif2','banc','linge0','linge1','pot0'),'pavee':('velo0','velo1','velo2','pot0','pot1','jardin0','jardin2','banc','caisses0','tonneaux','linge0','bois','wallace'),'potager':('puits','bois','niche','fruit0','fruit1','tonneaux','linge1'),'francais':('pot0','pot1')}[j['g']];met(J(*L),x,z,an+pi/2*g.integers(4),1.,1.1)
def ville(i):
    v=G['V'][i];x0,z0,R=v[1],v[2],min(v[4],1400);reg=v[9];sud=reg in SUD;g=np.random.default_rng(i*77+5);W=int((2*R+90)*K);ox,oz=x0-W/2/K,z0-W/2/K;px=lambda P:np.round((np.asarray(P,'f8')-[ox,oz])*16*K-8).astype('i4');A=[]
    occ=np.zeros((W,W),'u1');rue=np.zeros((W,W),'u1');b=G['b'];L=[];w=W/K
    for k in np.where((b[:,0]<ox+w+10)&(b[:,2]>ox-10)&(b[:,1]<oz+w+10)&(b[:,3]>oz-10))[0]:
        r=G['ro'][k];s=G['pt'][int(r[0]):int(r[0]+r[1])];c=1<=r[4]<=3;cv2.polylines(rue,[px(s[:,:2])],0,1,int(np.ceil(2*(r[3]-(1.45 if c else 0))*K)),8,4)
        if c and r[5]<.5:L.append((r,s[:,:2].astype('f8'),(s[:,2]<-900).mean()>.9))
    m=G['p'];m=m[(np.abs(m[:,1]-x0)<w/2+20)&(np.abs(m[:,2]-z0)<w/2+20)&(m[:,6]>1.5)]
    for a in m:cv2.fillPoly(occ,[px(rect(a[1],a[2],a[3],a[6],a[7]))],1,8,4)
    for a in G['sq'][np.hypot(G['sq'][:,0]-x0,G['sq'][:,1]-z0)<w]:cv2.circle(occ,tuple(int(q) for q in px(a[:2])),int((a[2]+.6)*16*K),1,-1,8,4)
    for c in G['E']:
        if abs(c[0][0]-x0)<w/2+90 and abs(c[0][1]-z0)<w/2+90:cv2.fillPoly(occ,[px(c)],1,8,4)
    for d in G['ind']:
        dx,dz=(d['x'],d['z']) if isinstance(d,dict) else (d[1],d[2])
        if abs(dx-x0)<w/2+80 and abs(dz-z0)<w/2+80:cv2.circle(occ,tuple(int(k) for k in px((dx,dz))),int(74*16*K),1,-1,8,4)
    nic=v[0]=='Nice';ZM=np.zeros((W,W),'u1');cv2.fillPoly(ZM,[px(G['ZN'])],1,8,4)
    if not nic:occ|=ZM
    else:        # Nice a deja ses parcs et son mobilier : on ne remplit que ses places et ses cours vides
        N_=G['nice'];gx=np.clip(((ox+(np.arange(W)+.5)/K-23440)*2).astype(int),0,N_.shape[1]-1);gz=np.clip(((oz+(np.arange(W)+.5)/K-18080)*2).astype(int),0,N_.shape[0]-1);occ|=((N_[np.ix_(gz,gx)]>0)&(ZM>0)).astype('u1')
        for q in G['nob']:cv2.circle(occ,tuple(int(a) for a in px(q)),int(1.5*16*K),1,-1,8,4)
    X,Z=np.meshgrid(ox+(np.arange(W)+.5)/K,oz+(np.arange(W)+.5)/K);hh=cv2.remap(G['h'],(X/12.5).astype('f4'),(Z/12.5).astype('f4'),1);occ[hh<1.1]=1;U=urb(0,X,Z)>127;U|=(ZM>0)&nic;DD=(np.hypot(X-x0,Z-z0)/R).astype('f4');PT_=cv2.blur(np.hypot(cv2.Sobel(hh,5,1,0,ksize=3),cv2.Sobel(hh,5,0,1,ksize=3))/8*K,(9,9));del hh
    for j in G['jd'].get(i,[]):cv2.fillPoly(occ,[px(j['c'])],1,8,4)
    dtB=cv2.distanceTransform(1-occ,cv2.DIST_L2,5)/K;dtR=cv2.distanceTransform(1-rue,cv2.DIST_L2,5)/K;pris=np.zeros((W,W),'u1')
    def met(n,x,z,a=0,s=1.,mb=None,mr=.35,ray=None):
        k=ID[n];r=F[k][3]*s if ray is None else ray;c,l=int((x-ox)*K),int((z-oz)*K)
        if not(8<c<W-8 and 8<l<W-8) or dtB[l,c]<(r*.8 if mb is None else mb) or dtR[l,c]<max(mr,min(r*.7,1.2)):return False
        q=int(r*K)+1
        if pris[max(0,l-q):l+q+1,max(0,c-q):c+q+1].any():return False
        cv2.circle(pris,(c,l),max(1,int(r*K*.8)),1,-1);A.append((k,x,z,a,s));return True
    J=lambda*q:q[g.integers(len(q))]
    grand={'azu':('palmier0','palmier1','ville0'),'mon':('palmier0','palmier1'),'pro':('ville0','ville1','ville0','palmier0')}.get(reg,('ville0','ville1'));libre={'azu':('pin','cypres','rond0','palmier0','petit','rond2'),'mon':('pin','palmier0'),'pro':('cypres','pin','rond1','rond2','petit','cypres'),'alp':('sapin','sapin','rond0','fruit0','sapin'),'nor':('fruit0','fruit1','rond0','rond1'),'cen':('rond0','rond1','peuplier','fruit0'),'rho':('rond0','rond2','peuplier','fruit1','cypres')}.get(reg,('rond0','rond1','rond2','fruit0','peuplier'))
    gv=R>=290
    for q in G['po'].get(i,[]):A.append((ID['porche'],*q,1.))
    for j in G['jd'].get(i,[]):jardin(j,A,reg,g,grand,libre)
    for r,s,ville_ in ([] if nic else L):
        d=np.diff(s,axis=0);l=np.hypot(*d.T);cu=np.r_[0,np.cumsum(l)];T=cu[-1]
        if T<8:continue
        def at(u):k=min(len(l)-1,max(0,int(np.searchsorted(cu,u))-1));t=d[k]/max(1e-6,l[k]);return s[k]+t*(u-cu[k]),t
        large=r[3]>6.4;pas=26. if gv else 34.;sg=1
        for u in np.arange(6,T-3,pas/2):       # lampadaires en quinconce
            c,t=at(u);dd=np.hypot(c[0]-x0,c[1]-z0)/R
            if dd>1.03 or not ville_:continue
            n=np.array([-t[1],t[0]])*sg;q=c+n*(r[3]-.95);met('lampe2' if large and g.random()<.35 else 'lampe',*q,float(np.arctan2(n[1],-n[0])),1.,.3,.12,.3);sg=-sg
        for sg in(1,-1):
            u=4+3*g.random()
            while u<T-3:
                c,t=at(u);dd=np.hypot(c[0]-x0,c[1]-z0)/R;n=np.array([-t[1],t[0]])*sg;a=float(np.arctan2(n[0],n[1]))
                if dd>1.08:u+=20;continue
                I=lambda o:(int((c[1]+n[1]*o-oz)*K),int((c[0]+n[0]*o-ox)*K));b0=I(r[3]+.4)
                esp=dtB[b0] if 0<=b0[0]<W and 0<=b0[1]<W else 0;q=c+n*(r[3]-.38)
                if large and ville_:met(J(*grand),*(c+n*(r[3]-.75)),g.random()*6.28,.9+.2*g.random(),.55,.45,.8);u+=11.5+g.random();continue
                if ville_ and esp>1.7 and g.random()<.55 and dd<.95:met(J('petit',*grand) if esp>2.6 else 'petit',*(c+n*(r[3]+.15)),g.random()*6.28,.85+.25*g.random(),.9,.5,.8);u+=7+3*g.random();continue
                if esp>3.0 and dd>.45 and not gv or esp>3.0 and dd>.7:       # une haie, un muret de verdure devant le jardin
                    hx=J('haie0','haie1');ln=g.integers(9,22);u1=u;po=int(g.integers(2,6))
                    for h_ in range(ln):
                        if u1>T-3:break
                        c,t=at(u1);n=np.array([-t[1],t[0]])*sg;met('portail' if h_%7==po else hx,*(c+n*(r[3]+.45)),float(np.arctan2(-t[1],t[0])),1.,.4,.4,.55);u1+=2.3 if h_%7 not in(po-1,po) else 2.75
                    u=u1+.6;continue
                if ville_ and g.random()<(.62 if dd<.6 else .3):
                    k=g.random();o='jardin%d'%g.integers(3) if k<.30 else 'pot%d'%g.integers(2) if k<.48 else 'velo%d'%g.integers(3) if k<.60 else 'borne' if k<.66 else 'caisses%d'%g.integers(2) if k<.74 else 'banc' if k<.82 else 'corbeille' if k<.88 else 'lettres' if k<.92 else 'tonneaux'
                    met(o,*(c+n*(r[3]-.42)),a+(pi if o=='banc' else pi/2 if o[:4]=='velo' else 0),1.,.18,.5,.4)
                u+=5.5+6*g.random()
        # autos rangees au bord, la ou le trottoir s'elargit
        if ville_:
            for u in np.arange(8,T-5,7.5):
                if g.random()<.72:continue
                c,t=at(u);sg=1 if g.random()<.5 else -1;n=np.array([-t[1],t[0]])*sg;q=c+n*(r[3]+1.25)
                if np.hypot(c[0]-x0,c[1]-z0)/R<1:met('auto%d'%g.integers(8),*q,float(np.arctan2(-t[1],t[0])),1.,1.0,1.2,2.0)
    # le jardin du Midi : la piscine la ou le terrain est plat et assez large, une par maison ; autour, tonnelle, lavande, oliviers et lauriers
    npi=[0]
    def midi(e,lo,pt,x,z,a,dd):
        if e<1.4 or lo>16:return False
        a=pi/2*round(a/(pi/2))+.3*np.sin(x*.01)
        if e>5.2 and pt<.05 and dd>.42 and npi[0]<R/14 and met('piscine%d'%g.integers(2),x,z,a,1.,4.3,4.3,4.6):
            npi[0]+=1
            for n,r_ in(('laurier%d'%g.integers(3),6.2),('palmier0',6.6),('jarre%d'%g.integers(2),5.6),('laurier%d'%g.integers(3),6.4),('agave',5.9)):t=g.random()*6.28;met(n,x+r_*np.cos(t),z+r_*np.sin(t),t,.9+.25*g.random())
            return True
        q=g.random()
        if e>2.9 and q<.10 and pt<.12:return met('tonnelle%d'%g.integers(3),x,z,a,1.,2.2)
        if e>2.2 and q<.26 and pt<.22 and (reg!='azu' or dd>.5):
            ok=met('lavande',x,z,a)
            for t in(1,2):ok and met('lavande',x+3.9*t*np.cos(a),z-3.9*t*np.sin(a),a)
            return ok
        if e>1.9 and q<.50:return met(J('olivier','olivier','citron0','citron1'),x,z,a*3,.85+.4*g.random(),1.7)
        if q<.78:return met('laurier%d'%g.integers(3),x,z,a*5,.7+.5*g.random())
        return met(J('agave','jarre0','jarre1','agave'),x,z,a*7,.85+.4*g.random())
    # --- les espaces libres
    lib=np.minimum(dtB,dtR);jj,ii=np.where((lib>1.3)&(DD<1.0));o=g.permutation(len(jj))[:int(R*R*.075)];nc=ne=0
    for k in o:
        j,c=jj[k],ii[k];e=lib[j,c];x,z=ox+(c+g.random())/K,oz+(j+g.random())/K;dd=DD[j,c];a=g.random()*6.28
        if U[j,c]:       # place ou cour pavee
            if e>3.4 and dd<.6 and nc<R/9 and g.random()<.35:
                nc+=1;kk=g.integers(4)
                for q in range(g.integers(2,6)):met('cafe%d'%kk,x+(q%3)*2.7-2.7,z+(q//3)*2.7,a,1.,1.2)
            elif e>4.2 and dd<.5 and ne<R/60:
                ne+=1;co,si=np.cos(a),np.sin(a)
                for q in range(6):met('etal%d'%g.integers(4),x+co*(q%3-1)*3.5+si*(q//3)*4.4,z-si*(q%3-1)*3.5+co*(q//3)*4.4,a+(pi if q>2 else 0),1.,1.2,.8,1.6)
            elif e>2.3:met(J(*grand) if g.random()<.6 else 'petit',x,z,a,.8+.35*g.random(),1.9,1.,2.6)
            elif g.random()<.35:met(J('pot0','pot1','jardin0','jardin1','jardin2','banc','velo0','velo1','caisses0','tonneaux',*(('wallace','massif0','massif1','linge0','bois','corbeille','banc','banc')[g.integers(8):][:2])),x,z,a)
        else:            # jardin, verger ou pelouse : tout pres des maisons ; au-dela c'est la campagne, avec un arbre de loin en loin
            q=g.random();lo=dtB[j,c]
            if lo>13 and g.random()<(.93 if lo>26 else .72):continue
            if lo>13:q=max(q,.3)
            if sud and g.random()<.62 and midi(e,lo,PT_[j,c],x,z,a,DD[j,c]):continue
            if e>3.0 and q<.10 and not gv:met('potager%d'%g.integers(2),x,z,a,1.,2.2,1.5)
            elif e>2.4 and q<.12:met('linge%d'%g.integers(2),x,z,a)
            elif q<.16:met(J('puits','bois','niche','charrette','tonneaux','banc','pot0'),x,z,a)
            elif q<.24:met('massif%d'%g.integers(3),x,z,a,.8+.5*g.random())
            elif e>2.0 and q<.85:met(J(*libre),x,z,a,.72+.5*g.random(),1.9,1.4,2.5)
    print(v[0],len(A),flush=True) if R>900 else None
    return np.array(A,'f8').reshape(-1,5)
def bordures(PR):
    """les maisons du bord des routes, hors des villes : une cloture, un portail, et la vie autour. PR : ce qui est deja pose"""
    from scipy.spatial import cKDTree as KD
    V=np.array([[v[1],v[2],min(v[4],1400)] for v in G['V']]);p=G['p'];p=p[(p[:,6]>1.5)&(p[:,17]>-.5)];K_=KD(p[:,1:3]);X=[];LG=[]
    for r in G['ro']:
        q=G['pt'][int(r[0]):int(r[0]+r[1]),:2].astype(float)
        if len(q)<2 or r[5]>.5:continue
        d=np.hypot(*np.diff(q,axis=0).T);u=np.r_[0,np.cumsum(d)];t=np.arange(0,u[-1]+.01,2.);X.append(np.c_[np.interp(t,u,q[:,0]),np.interp(t,u,q[:,1])]);LG.append(np.full(len(t),max(r[2],r[3])))
    X=np.vstack(X);LG=np.concatenate(LG);RT=KD(X);mm=np.array([[c[0][0],c[0][1]] for c in G['E']]);ME=KD(mm);R=[];nb=[0,0];h=G['h']
    dv=np.full(len(p),1e9)
    for x,z,r in V:dv=np.minimum(dv,np.hypot(p[:,1]-x,p[:,2]-z)/r)
    PK=KD(PR[:,1:3]) if len(PR) else None
    for i in np.where((dv>1.0)&(p[:,6]<13)&(p[:,7]<13)&(p[:,8]<9.5))[0]:
        _,x,z,a,_,_,w,l=p[i,:8];g=np.random.default_rng(int(x*7)*31+int(z*7));k=int(np.argmin(np.hypot(V[:,0]-x,V[:,1]-z)-V[:,2]));reg=G['V'][k][9];sud=reg in SUD;fa=np.array([np.sin(a),np.cos(a)]);co=np.array([np.cos(a),-np.sin(a)]);c=np.array([x,z]);ferme=w>11.5
        y=lambda q:float(h[min(1760,int(q[1]/12.5+.5)),min(2560,int(q[0]/12.5+.5))])
        def met(n,u,v,an=0.,s=1.,m=.9):      # u : le long de la facade, v : vers la rue
            q=c+co*u+fa*v
            for j in K_.query_ball_point(q,11):
                b=p[j];dx,dz=q[0]-b[1],q[1]-b[2]
                if abs(dx*np.cos(b[3])-dz*np.sin(b[3]))<b[6]/2+m and abs(dx*np.sin(b[3])+dz*np.cos(b[3]))<b[7]/2+m:return False
            d,j=RT.query(q)
            if d<LG[j]+.7+m*.4 or y(q)<1.2 or ME.query(q)[0]<9 or PK is not None and PK.query(q)[0]<1.2:return False
            R.append((ID[n],q[0],q[1],a+an,s,x,z));return True
        J=lambda *q:q[g.integers(len(q))];d,j=RT.query(c+fa*(l/2));av=min(d-LG[j]-1.2,5.5);A_=w/2+2.6+2.6*g.random();ar=l/2+7+5*g.random()
        arb=('olivier','olivier','cypres','pin','citron0') if sud else ('fruit0','fruit1','rond0','rond2','peuplier') if reg!='alp' else ('sapin','fruit0','rond1')
        tard=p[i,19]//2>0;nb[int(tard)]+=1
        for _ in range(2 if tard else 3):met(J(*arb),(g.random()*2-1)*(A_-1.6),-(l/2+3.2+(ar-l/2-4)*g.random()),g.random()*6,.75+.35*g.random(),2.)
        if tard:continue
        if not ferme:
            n,pas=('c_cloture',4.) if g.random()<.34 else ('haie0',2.25) if g.random()<.75 else ('grille',2.25)
            for u in np.arange(-A_+pas/2,A_-pas/2+.01,pas):met(n,u,-ar,0.,1.,.4)
            f0=l/2+av if av>2.2 else l/2-1.
            for s in(-1,1):
                for v in np.arange(-ar+pas/2,f0-pas/2+.01,pas):met(n,s*A_,v,pi/2,1.,.4)
            if av>2.2:
                po=(g.random()-.5)*w*.4
                for u in np.arange(-A_+pas/2,A_-pas/2+.01,pas):
                    if abs(u-po)>pas/2+1.5:met(n,u,f0,0.,1.,.4)
                n[0]!='c' and met('portail',po,f0,0.,.9,.4)
                for s in(-1,1):met('massif%d'%g.integers(3),po+s*2.6,l/2+1.2,0,.7,.5)
        for n,q in((('charrette',.7),('bois',.8),('tonneaux',.6),('niche',.5),('puits',.35),('caisses0',.4)) if ferme else (('potager%d'%g.integers(2),.55),('linge%d'%g.integers(2),.6),('banc',.4),('puits',.22),('bois',.35),('niche',.25),(('jarre0','agave','laurier0')[g.integers(3)] if sud else 'massif1',.7),('pot%d'%g.integers(2),.5))):
            if g.random()<q:
                for _ in range(4):
                    u,v=(g.random()*2-1)*(A_-1.8),-(l/2+2+(ar-l/2-4)*g.random())
                    if all(np.hypot(*(c+co*u+fa*v-np.array(r_[1:3])))>2.4 for r_ in R[-60:]) and met(n,u,v,g.random()*.6-.3+(pi if n=='banc' else 0),1.,1.5):break
    print('jardins au bord des routes',nb[0],', maisons plus tardives avec leurs arbres',nb[1],', objets',len(R));return np.array(R,'f8').reshape(-1,7)
if __name__=='__main__':
    prep();nc=int(os.environ.get('COEURS',os.cpu_count()))
    with get_context('fork').Pool(nc) as P:FO=P.map(forme,range(len(F)));Q=P.map(ville,sorted(range(len(G['V'])),key=lambda i:-G['V'][i][4]),chunksize=1)
    A=np.vstack(Q)
    # deux villes qui se touchent : un seul objet au meme endroit
    k=np.floor(A[:,1:3]/1.6).astype('i8');_,u=np.unique(k[:,0]*1000003+k[:,1],return_index=True);A=A[np.sort(u)]
    # la carte va s'etirer : un jardin glisse d'un bloc avec sa maison, sinon sa haie s'ouvrirait. On cherche d'ou chaque objet doit partir
    import champ as ch;CP=ch.champ(G['V'])[0];RU=ch.Rues(CP,S);Bo=bordures(A);BA=len(A);AN=Bo[:,5:7];BU=Bo[:,1:3]+RU.suivre(AN[:,0],AN[:,1])
    # la hauteur se lit la ou l'objet tombera : l'ecart a la maison, ramene a l'ancienne carte
    e=Bo[:,1:3]-AN;d=e+RU.suivre(Bo[:,1],Bo[:,2])-RU.suivre(AN[:,0],AN[:,1]);l=np.hypot(*e.T);k=np.clip(l/np.maximum(np.hypot(*d.T),1e-6),.25,1.)[:,None];Bo[:,1:3]=AN+e*k;A=np.vstack([A,Bo[:,:5]]);BUT=np.full((len(A),2),np.nan);BUT[BA:]=BU
    if os.path.exists(S+'/nice_lampes.bin'):q=np.fromfile(S+'/nice_lampes.bin','<f4').reshape(-1,3);A=np.vstack([A,np.c_[np.full(len(q),ID['lampe']),q,np.ones(len(q))]])
    tu=np.unique(np.floor(A[:,1:3]/256).astype(int),axis=0);T={tuple(q) for q in tu};ar=np.fromfile(S+'/arbres.bin','<f4').reshape(-1,5)
    # dans ces tuiles, les arbres du terrain se dessinent ici : memes places, plus ronds
    OC=np.unpackbits(np.frombuffer(zlib.decompress(open(O+'/occupe.bin','rb').read()),'u1'),bitorder='little').reshape(6144,8192);ii=np.array([(int(q[0]//256),int(q[1]//256)) in T for q in ar]);ba=ar[ii]
    from scipy.spatial import cKDTree
    d,_=cKDTree(A[:,1:3]).query(ba[:,:2]);p=G['p'];pm=p[p[:,6]>1.5];tr=cKDTree(pm[:,1:3]);bad=np.zeros(len(ba),bool);_,n=tr.query(ba[:,:2],6)
    for c in range(6):q=pm[n[:,c]];dx,dz=ba[:,0]-q[:,1],ba[:,1]-q[:,2];bad|=(np.abs(dx*np.cos(q[:,3])-dz*np.sin(q[:,3]))<q[:,6]/2+1.6)&(np.abs(dx*np.sin(q[:,3])+dz*np.cos(q[:,3]))<q[:,7]/2+1.6)
    zn=cv2.pointPolygonTest;ZN=G['ZN'].astype('f4').reshape(-1,1,2);nz=np.array([(23300<q[0]<24800 and 18000<q[1]<19200 and zn(ZN,(float(q[0]),float(q[1])),False)>0) for q in ba]);bad|=(d<2.6)|(OC[(ba[:,1]//4).astype(int),(ba[:,0]//4).astype(int)]>0)&~nz
    ba=ba[~bad&~nz];es=np.array([{12:ID['buisson'],13:ID['buisson'],8:2,5:2}.get(int(q),-1) for q in ba[:,3]]);R4=json.load(open(D+'/essences.json'));mp={0:[0,1,2],1:[10],2:[2,1],3:[11]}
    kf=np.array([e if e>=0 else mp[R4[int(q[3])]][int(q[4]*97)%len(mp[R4[int(q[3])]])] for e,q in zip(es,ba)]);A=np.vstack([A,np.c_[kf,ba[:,0],ba[:,1],ba[:,4]*40,np.where(kf==ID['buisson'],.8,np.clip(ba[:,2],.5,1.6)*np.where(np.isin(ba[:,3],(5,8)),.75,1.05))]]);nb=len(A)-len(ba)
    A[:,1:3].astype('<f4').tofile('/tmp/dr.bin');subprocess.run([sys.argv[3],S,'/tmp/dr.bin','/tmp/dh.bin'],check=True);H=np.fromfile('/tmp/dh.bin','<f4').reshape(-1,3);rayon=np.array([F[int(q)][3] for q in A[:,0]]);ok=(H[:,1]>.12)&(H[:,0]>.3);BUT=np.vstack([BUT,np.full((len(A)-len(BUT),2),np.nan)])[ok];A,H=A[ok],H[ok];print('objets',len(A),'dont arbres du terrain',int(ok[nb:].sum()),'sur la chaussee, retires',int((~ok).sum()))
    # vus de plus loin, les arbres neufs entrent aussi dans la liste du terrain
    t=np.arange(len(A));at=(A[:,0]<14)&(np.cumsum(ok)[ok]<=ok[:nb].sum());inv={0:0,1:0,2:0,3:0,4:0,5:3,6:2,7:5,8:5,9:5,10:1,11:6,12:0,13:0};q=A[at];np.vstack([ar[~ii],ba,np.c_[q[:,1],q[:,2],q[:,4]*.7,[inv[int(k)] for k in q[:,0]],(q[:,3]*.159)%1]]).astype('<f4').tofile(S+'/arbres.bin')
    B=[];off=0;tab=[]
    for o in FO:
        e=[]
        for c in o:
            if c is None:e.append(0);continue
            e.append([off,len(c[0]),*c[1]]);B.append(c[0]);off+=len(c[0])
        tab.append(e)
    open(O+'/formes.mp4','wb').write(b''.join(B));json.dump(tab,open(O+'/formes.json','w'));json.dump({q[0]:i for i,q in enumerate(F)},open(O+'/formes_noms.json','w'))
    # les objets glissent avec la carte agrandie (etirer.py)
    A[:,1:3]=np.where(np.isfinite(BUT),BUT,A[:,1:3]+RU.suivre(A[:,1],A[:,2]))
    # une haie, une grille ou une cloture : ses deux bouts comptent aussi
    bo=[c[0][1] if c[0] is not None else None for c in FO];lx=np.array([max(abs(b[3]),abs(b[6])) if b and b[7]<2.8 else 0. for b in bo]);lz=np.array([max(abs(b[5]),abs(b[8])) if b and b[7]<2.8 else 0. for b in bo]);fk=A[:,0].astype(int);ca,sa=np.cos(A[:,3])*A[:,4],np.sin(A[:,3])*A[:,4];mal=RU.sur_rue(A[:,1],A[:,2])
    for sg in(-.85,.85):mal|=(lx[fk]>.7)&RU.sur_rue(A[:,1]+ca*lx[fk]*sg,A[:,2]-sa*lx[fk]*sg);mal|=(lz[fk]>.7)&RU.sur_rue(A[:,1]+sa*lz[fk]*sg,A[:,2]+ca*lz[fk]*sg)
    # deux autos garees ne se touchent jamais : la deuxieme s'en va
    from scipy.spatial import cKDTree as KD_
    ga=np.where(np.isin(fk,[ID[n] for n in ID if n.startswith('auto')])&~mal)[0];nd=0
    for u,v in sorted(KD_(A[ga,1:3]).query_pairs(4.6)):
        i,j=ga[u],ga[v]
        if mal[i] or mal[j]:continue
        d=A[j,1:3]-A[i,1:3];lo=abs(d[0]*np.cos(A[i,3])-d[1]*np.sin(A[i,3]));la=abs(d[0]*np.sin(A[i,3])+d[1]*np.cos(A[i,3]));c_=abs(np.cos(A[i,3]-A[j,3]))      # c_ : 1 si elles sont dans le meme sens
        if lo<(4.3 if c_>.7 else 3.4) and la<(1.95 if c_>.7 else 3.4):mal[j]=True;nd+=1
    print('autos garees',len(ga),'dont retirees car l une dans l autre',nd)
    k=~mal;print('objets sur une rue apres glissement, retires',int((~k).sum()));A,H=A[k],H[k]
    co,si=np.cos(A[:,3])*A[:,4],np.sin(A[:,3])*A[:,4];o=np.zeros_like(co);X,Z=A[:,1]%256,A[:,2]%256;M_=np.c_[co,o,si,X,o,A[:,4],o,H[:,0],-si,o,co,Z,o+1,o+1,o+1,o].astype('<f4');M_=np.round(M_*512)/512
    ti,tj=(A[:,1]//256).astype(int),(A[:,2]//256).astype(int);k=np.lexsort((A[:,0],tj,ti));A,H,M_,ti,tj,X,Z=A[k],H[k],M_[k],ti[k],tj[k],X[k],Z[k];cle=ti*1000+tj;_,de=np.unique(cle,return_index=True);fi=np.r_[de[1:],len(A)];f=open(O+'/deco-0.mp4','wb');off=0;ix=[];mx=0
    for a,b in zip(de,fi):
        fo=A[a:b,0].astype(int);u,s0,n=np.unique(fo,return_index=True,return_counts=True);r=b''.join(np.array([g_,c],'<i4').tobytes()+M_[a+s:a+s+c].tobytes() for g_,s,c in zip(u,s0,n));z=zlib.compress(r,9);y0,y1=float(H[a:b,0].min()),float(H[a:b,0].max())+9;f.write(z);ix.append(np.array([ti[a],tj[a],2,off,len(z),len(r),len(u),0],'<i4').tobytes()+np.array([y0,y1],'<f4').tobytes()+np.array([0],'<i4').tobytes());off+=len(z);mx=max(mx,b-a)
        so=[(X[q],H[q,0]+1.4,Z[q],0,2*F[int(A[q,0])][2],2.8,2*F[int(A[q,0])][2]) for q in range(a,b) if F[int(A[q,0])][2]];r=np.array(so,'<f4').tobytes();z=zlib.compress(r,9);f.write(z);ix.append(np.array([ti[a],tj[a],3,off,len(z),len(r),len(so),0],'<i4').tobytes()+np.array([y0,y1],'<f4').tobytes()+np.array([0],'<i4').tobytes());off+=len(z)
    f.close();open(O+'/deco.idx','wb').write(b''.join(ix));print('decor neuf :',len(de),'tuiles',len(F),'formes',round(off/1e6,1),'Mo, au plus',mx,'objets par tuile');print({F[k][0]:int(c) for k,c in zip(*np.unique(A[:,0].astype(int),return_counts=True))})
