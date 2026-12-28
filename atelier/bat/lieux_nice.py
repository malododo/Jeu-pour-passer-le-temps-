# lieux_nice.py : les vrais lieux de Nice, dessines un par un. La facade principale regarde +z. LIEU[nom]() rend (maillage, annee, fin).
import numpy as np,sys
sys.path.insert(0,__file__.rsplit('/',1)[0]);from pieces import *
import nice as ni,mobilier as mo,boutiques as bo
pi=np.pi
def h_(s):return hexa(s)+(0,)
CRE=h_('#f7ecd2');OCR=h_('#efc274');ROS=h_('#e9a48c');ROU=h_('#c9553f');GRI=h_('#aeb4b8');BLA=h_('#f8f5ec');BRI=h_('#c4694a');VER=h_('#4f8f7c');ORO=h_('#e8b84a');ZIN=h_('#8a97a3');ARD=h_('#5d6c7c');BOI=h_('#7a4e30');VR=h_('#8fb7c6')
def sombre(c,k=.8):return tuple(v*k for v in c[:3])+(0,)
def coller(m,g,x=0,y=0,z=0,a=0,e=1):
    P,N,C,I=g if isinstance(g,tuple) else g.fin();c,s=np.cos(a),np.sin(a);R=np.array([[c,0,s],[0,1,0],[-s,0,c]]);m.add(P*e@R.T+[x,y,z],N@R.T,C,I)
def teinte(g,co):
    P,N,C,I=g.fin();C=C.copy();C[C[:,3]>.5]=co;return P,N,C,I
def faces(m,a,b):return Face(m,(0,0,b),(1,0,0),(0,0,1)),Face(m,(a,0,0),(0,0,-1),(1,0,0)),Face(m,(0,0,-b),(-1,0,0),(0,0,-1)),Face(m,(-a,0,0),(0,0,1),(-1,0,0))
def corps(w,l,h,mur,ne=2,h0=None,lf=1.15,hf=None,f=.0,toit='tuile',pe=.35,enc=PIERRE,volet=None,tr=3.2,bas=None,trous=(),soc=None,r=None,co=None,niv=0,f0=None,sans=(),pers=1):
    """un corps de batiment : murs, travees de fenetres sur les quatre faces, corniche, toit. trous : (x0,x1) sans fenetre en facade ; sans : faces nues"""
    g=M();a,b=w/2,l/2;r=r or (.65 if volet else 1.0);h0=h0 or h/ne;he=(h-h0)/max(1,ne-1) if ne>1 else 0;ni.murs(g,a,b,-1.2,h,r,mur,(soc or .8,sombre(enc,.9)) if bas is None else bas)
    for k,F in enumerate(faces(g,a,b)):
        if k in sans:continue
        L=w if k%2==0 else l;n=max(1,int(round(L/tr)));o=F.o.copy()
        for e in range(ne):
            y=0 if e==0 else h0+(e-1)*he;H=h0 if e==0 else he;hh=(hf or .56*H) if e or hf is None else min(hf,.6*H);ff=(f0 if e==0 and f0 is not None else f);ga=FIN[0];FIN[0]=k==0 and niv<1;G=fenetre(lf,hh,volet,enc,ff*lf/2,1,1,persienne=pers,niv=niv if k==0 else max(niv,1));FIN[0]=ga
            for x in(np.arange(n)+.5)*L/n-L/2:
                if k==0 and any(p<x<q for p,q in trous):continue
                F.o=o+F.u*x+np.array([0,y+(H-hh)*.52,0]);F.pose(G)
        F.o=o
    for e in range(1,ne):ni.bandeau(g,a,b,h0+(e-1)*he-.12,.24,.12,enc)
    ni.bandeau(g,a,b,h-.35,.45,.32,enc);y=h+.1
    if toit=='tuile':ni.toit4(g,a,b,y,pe,co or ni.TUI,.5,niv)
    elif toit=='terrasse':ni.terrasse(g,a,b,y,enc,np.random.default_rng(1),niv,True)
    elif toit=='plat':ni.terrasse(g,a,b,y,mur,np.random.default_rng(1),niv,False)
    elif toit=='mansarde':mansarde(g,a,b,y,3.0,co or ARD,enc,tr)
    return g
def mansarde(g,a,b,y,H,co,enc,tr=3.2,luc=True):
    """comble rond, avec ses lucarnes cintrees"""
    ni.comble(g,a,b,y,H,co)
    if luc:
        for F in faces(g,a,b)[::2]:
            n=int(round((2*a-1.6)/tr));o=F.o.copy()
            for x in(np.arange(n)+.5)*(2*a-1.6)/n-a+.8:
                d=M();L=arc(-.66,.66,0,2.1,.66,9)
                for (x0,y0),(x1,y1) in zip(L[1:],L[2:]+L[:1]):d.quad((x0,y0,-.05),(x1,y1,-.05),(x1,y1,-1.4),(x0,y0,-1.4),enc,(x0+x1,(y0+y1)/2-1.2,0))
                poly(d,L,-.05,enc);poly(d,arc(-.42,.42,.25,1.55,.42,7),.0,VERRE);cadre(d,L,.12,-.1,.12,enc);F.o=o+F.u*x+[0,y+.1,0];F.pose(d)
            F.o=o
def colonne(m,x,z,y0,y1,r,co=PIERRE,n=14):
    h=y1-y0;m.tour(x,z,[(r*1.5,y0),(r*1.55,y0+r*.25),(r*1.45,y0+r*.5),(r*1.2,y0+r*.65),(r*1.25,y0+r*.85),(r*1.02,y0+r*1.1),(r*1.03,y0+h*.35),(r*.86,y1-r*1.8),(r*1.02,y1-r*1.65),(r*1.0,y1-r*1.45),(r*1.45,y1-r*.7),(r*1.55,y1-r*.3),(r*1.5,y1)],co,n)
def fronton(m,x0,x1,y,h,z0,z1,co,toit=None,oculus=None):
    """fronton au sommet et aux bouts arrondis, corniche au profil rond, toit bombe derriere"""
    c=(x0+x1)/2;e=.35;W=(x1-x0)/2+e;ep=.17;U=np.linspace(-1,1,17);f=lambda u:(np.sqrt(1+ep*ep)-np.sqrt(u*u+ep*ep))/(np.sqrt(1+ep*ep)-ep);T=[(c+W*u,y+(h+.3)*f(u)) for u in U]
    m.add([(c,y,z1)]+[(q[0],q[1]-.1,z1) for q in T],(0,0,1),sombre(co,.94),[[0,i+1,i+2] for i in range(16)]);m.boite(x0-e-.05,x1+e+.05,y-.34,y+.02,z0,z1+e+.05,co,.14);d=min(.42,.16*h+.12)
    for (a,b),(a2,b2) in zip(T[:-1],T[1:]):
        n=np.array([b-b2,a2-a,0]);n/=np.linalg.norm(n);m.quad((a,b,z1+e*.7),(a2,b2,z1+e*.7),(a2,b2,z0),(a,b,z0),toit or co,n);m.barre((a,b-d*.45,z1+e*.55),(a2,b2-d*.45,z1+e*.55),d*.62,co,7)
    if oculus:disque(m,c,y+h*.40,z1+.04,h*.2,oculus,co)
def disque(m,x,y,z,r,co,bord=None,n=16):
    A=np.arange(n)*2*pi/n;m.add([(x,y,z)]+[(x+r*np.cos(a),y+r*np.sin(a),z) for a in A],(0,0,1),co,[[0,i+1,(i+1)%n+1] for i in range(n)])
    if bord:
        for i in range(n):
            a,b=A[i],A[(i+1)%n];p=lambda q,t,w:(x+q*np.cos(t),y+q*np.sin(t),w);m.quad(p(r,a,z+.12),p(r,b,z+.12),p(r*1.22,b,z+.12),p(r*1.22,a,z+.12),bord,(0,0,1));m.quad(p(r*1.22,a,z-.05),p(r*1.22,b,z-.05),p(r*1.22,b,z+.12),p(r*1.22,a,z+.12),bord,(np.cos(a),np.sin(a),0))
def horloge(m,x,y,z,r):
    disque(m,x,y,z,r,BLA,ORO);m.barre((x,y,z+.06),(x,y+r*.8,z+.06),r*.06,FER,4);m.barre((x,y,z+.06),(x+r*.5,y+r*.28,z+.06),r*.07,FER,4)
    for i in range(12):a=i*pi/6;m.boite(x+r*.86*np.cos(a)-r*.05,x+r*.86*np.cos(a)+r*.05,y+r*.86*np.sin(a)-r*.05,y+r*.86*np.sin(a)+r*.05,z,z+.05,FER,0)
def coupole(m,x,z,y,r,h,co,n=20,lant=True,nerv=None,orc=ORO):
    t=np.linspace(0,pi/2,8);m.tour(x,z,[(r*1.06,y-.15),(r*1.06,y+.1)]+[(r*np.cos(a),y+.1+h*np.sin(a)) for a in t[:-1]]+[(.02,y+.1+h)],co,n)
    if nerv:
        for k in range(8):
            a=k*pi/4;Q=[(x+(r+.05)*np.cos(b)*np.sin(a),y+.12+h*np.sin(b),z+(r+.05)*np.cos(b)*np.cos(a)) for b in np.linspace(0,pi/2*.92,6)]
            for p,q in zip(Q[:-1],Q[1:]):m.barre(p,q,max(.08,r*.035),nerv,4)
    if lant:
        q=r*.2;m.tour(x,z,[(q,y+h*.97),(q,y+h+q*2.4),(q*1.3,y+h+q*2.5),(q*1.1,y+h+q*3),(q*.4,y+h+q*3.8),(0,y+h+q*5.5)],nerv or PIERRE,10);mo.boule(m,x,y+h+q*5,z,q*.35,q*.8,orc,10)
def croix(m,x,y,z,h,co=ORO):m.barre((x,y,z),(x,y+h,z),h*.045,co,4);m.barre((x-h*.28,y+h*.66,z),(x+h*.28,y+h*.66,z),h*.045,co,4)
def bulbe(m,x,z,y,r,co,h=None,bande=None,n=16):
    h=h or r*2.4;P=[(.72*r,0),(.95*r,.12),(1.02*r,.27),(.92*r,.44),(.64*r,.60),(.34*r,.74),(.14*r,.87),(.03*r,1)];m.tour(x,z,[(p,y+q*h) for p,q in P],co,n)
    if bande:
        for k in range(8):
            for (p,q),(p2,q2) in zip(P[:-2],P[1:-1]):a=k*pi/4+q*.9;b=k*pi/4+q2*.9;m.barre((x+p*np.sin(a),y+q*h,z+p*np.cos(a)),(x+p2*np.sin(b),y+q2*h,z+p2*np.cos(b)),r*.06,bande,4)
    croix(m,x,y+h*.97,z,r*1.1)
def tourc(m,x,z,w,y0,y1,co,enc=PIERRE,haut=None,baies=1,r=None):
    """tour carree, avec baies cintrees en haut"""
    g=M();a=w/2;ni.murs(g,a,a,y0,y1,r or w*.17,co,None);ni.bandeau(g,a,a,y1-.3,.4,.28,enc);H=haut or 3.2
    for F in faces(g,a,a):
        o=F.o.copy()
        for x_ in(np.arange(baies)+.5)*w*.8/baies-w*.4:
            q=M();lw=min(1.5,w*.62/baies);L=arc(-lw/2,lw/2,0,H*.72,lw/2,9);poly(q,L,.02,(.26,.24,.26,0));cadre(q,L,.16,0,.12,enc);F.o=o+F.u*x_+[0,y1-H,0];F.pose(q)
        F.o=o
    ni.bandeau(g,a,a,y1-H-.35,.25,.18,enc);coller(m,g,x,0,z)
def pyramide(m,x,z,a,y,h,co,n=4,o=.3):
    """toit de tour : bombe, a coins ronds (4) ou tout rond"""
    g=M()
    if n==4:g.r=a*.4;ni.toit4(g,a,a,y,h/a,co,o,0,True)
    else:R_=a+o;g.tour(0,0,[(R_-.2,y-.12),(R_+.05,y-.1),(R_+.08,y+.08),(R_*.92,y+h*.16),(R_*.62,y+h*.48),(R_*.32,y+h*.76),(R_*.12,y+h*.93),(0,y+h)],co,18)
    coller(m,g,x,0,z)
def perron(m,w,n,z,h=.17,g=.38,co=PIERRE):
    for i in range(n):k=w/2+(n-1-i)*g*.5;galet(m,-k,k,-1.0,(i+1)*h,z-.9,z+(n-i)*g,co,.35+(n-i)*g*.3,3)
def baie(F,x,y,w,h,f,enc=PIERRE,co=VERRE,meneau=2,trav=2,ep=.16):
    g=M();L=arc(-w/2,w/2,0,h,f,13);poly(g,L,.03,co);cadre(g,L,min(.4,w*.09),0,ep,enc)
    for i in range(1,meneau+1):
        u=-w/2+i*w/(meneau+1);t=h-f+f*np.sqrt(max(0,1-(2*u/w)**2)) if f else h;g.boite(u-.05,u+.05,0,t-.03,.03,.11,enc,0)
    for j in range(1,trav+1):g.boite(-w/2,w/2,j*(h-f*.6)/(trav+.6)-.05,j*(h-f*.6)/(trav+.6)+.05,.03,.10,enc,0)
    o=F.o.copy();F.o=o+F.u*x+[0,y,0];F.pose(g);F.o=o
def porteg(F,x,y,w,h,co=BOI,enc=PIERRE,f=None):
    o=F.o.copy();F.o=o+F.u*x+[0,y,0];F.pose(porte(w,h,co,w/2 if f is None else f,enc));F.o=o
def mot(F,s,x,y,h,co,maxi=None,fond=None,d=.1):
    g=M();l=min(maxi or 99,bo.largeur(s,h))
    if fond:g.boite(-l/2-h*.5,l/2+h*.5,-h*.4,h*1.25,0,d,fond,.05)
    bo.texte(g,s,0,0,d+.02,h,co,maxi);o=F.o.copy();F.o=o+F.u*x+[0,y,0];F.pose(g);F.o=o
def dalle(m,a,b,y=.12,co=h_('#e6dcc6')):galet(m,-a,a,-1.0,y,-b,b,co,1.8,6)
def statue(m,x,y,z,h,co=h_('#5f8f80')):
    k=h/2.0;m.tour(x,z,[(.34*k,y),(.30*k,y+.7*k),(.24*k,y+1.05*k),(.34*k,y+1.35*k),(.30*k,y+1.52*k),(.09*k,y+1.62*k)],co,9);mo.boule(m,x,y+1.60*k,z,.18*k,.38*k,co,8)
    for s in(-1,1):m.barre((x+s*.30*k,y+1.42*k,z),(x+s*.42*k,y+.85*k,z+.12*k),.085*k,co,5)
def heros(m,x,y,z,h,co,cape=True):
    """un homme debout : bottes, manteau, ceinture, bras, chapeau"""
    k=h/2.1
    for s in(-1,1):m.barre((x+s*.13*k,y,z),(x+s*.12*k,y+.95*k,z),.105*k,co,7);m.boite(x+s*.13*k-.1*k,x+s*.13*k+.1*k,y,y+.1*k,z-.12*k,z+.24*k,co,.04*k)
    m.tour(x,z,[(.27*k,y+.78*k),(.22*k,y+1.08*k),(.29*k,y+1.42*k),(.24*k,y+1.56*k),(.09*k,y+1.62*k),(.09*k,y+1.70*k)],co,10);mo.boule(m,x,y+1.64*k,z,.145*k,.32*k,co,9);mo.boule(m,x,y+1.60*k,z+.07*k,.11*k,.17*k,co,10)
    m.tour(x,z,[(.17*k,y+1.84*k),(.18*k,y+1.88*k),(.15*k,y+2.02*k),(0,y+2.05*k)],co,10);m.barre((x-.28*k,y+1.48*k,z),(x-.40*k,y+1.12*k,z+.06*k),.075*k,co,6);m.barre((x-.40*k,y+1.12*k,z+.06*k),(x-.22*k,y+.98*k,z+.26*k),.065*k,co,6);m.barre((x+.28*k,y+1.48*k,z),(x+.42*k,y+1.14*k,z+.04*k),.075*k,co,6);m.barre((x+.42*k,y+1.14*k,z+.04*k),(x+.40*k,y+.85*k,z+.24*k),.065*k,co,6);m.barre((x+.40*k,y+.86*k,z+.24*k),(x+.40*k,y+.02*k,z+.34*k),.03*k,co,4)
    if cape:m.tour(x,z-.03*k,[(.42*k,y+.55*k),(.36*k,y+1.0*k),(.33*k,y+1.45*k),(.16*k,y+1.60*k)],sombre(co,.88),9,pi*.55,pi*1.45);m.tour(x,z-.03*k,[(.40*k,y+.55*k),(.34*k,y+1.0*k),(.31*k,y+1.45*k)],sombre(co,.7),9,pi*.55,pi*1.45)
def navire(w,l,h,mur,enc=PIERRE,pe=.45,tui=None,ft=None,n=4,lf=1.3):
    """nef d'eglise : toit a deux pans dans l'axe z, baies cintrees sur les cotes"""
    g=M();a,b=w/2,l/2;ni.murs(g,a,b,-1.2,h,.9,mur,(.9,sombre(enc,.9)));t=tui or ni.TUI;q=M();yf=ni.toit2(q,b,a,h,pe,t,.45,0,None,mur);coller(g,q,0,0,0,pi/2)
    for s in(-1,1):
        F=faces(g,a,b)[1 if s>0 else 3]
        for x in(np.arange(n)+.5)*l/n-b:baie(F,x,h*.38,lf,h*.42,lf/2,enc,VERRE2,0,1)
        for x in np.linspace(-b+1.15,b-1.15,n+1):g.boite(*sorted((s*a,s*(a+.5))),-1,h*.8,x-.28,x+.28,enc,.05)
    return g,yf
# ================================================================ les lieux
def gare_nice():
    """la grande gare de Nice : brique et pierre, pavillons aux hauts combles d'ardoise, horloge au milieu, marquise, et la halle de fer derriere"""
    import lieux_villes as lv
    BR=h_('#d9966f');m=M();P=lv.palais
    for s in(-1,1):coller(m,P(15,10,9.5,BR,2,4.9,'mansarde',BLA,3.0),s*14.2,0,-.6)
    for s in(-1,1):lv.pavillon(m,s*26,-.2,9.5,12,11.5,BR,6.0,ARD,2,BLA)
    # le grand pavillon du milieu : trois hautes baies, chaines de pierre, comble tres haut
    g=M();ni.murs(g,8.2,6.4,-1.2,14.2,.8,BR,(1.2,BLA));F=faces(g,8.2,6.4)[0]
    for x in(-5,0,5):baie(F,x,5.0,3.5,7.4,1.75,BLA,VR,3,2,.32);porteg(F,x,.1,2.5,3.5,BOI,BLA,.4)
    for x in(-7.5,-2.5,2.5,7.5):
        for i in range(13):e=.62 if i%2 else .46;g.boite(x-e,x+e,.2+i*1.04,1.18+i*1.04,6.3,6.85,BLA,.10)
    galet(g,-8.7,8.7,13.8,14.6,-6.9,7.1,BLA,.3);ni.comble(g,8.2,6.4,14.5,7.0,ARD,1.6)
    for s in(-1,1):g.barre((s*6.2,21.3,0),(s*6.2,23.2,0),.08,ORO,5);mo.boule(g,s*6.2,22.4,0,.24,.48,ORO,7)
    # l'horloge dans son fronton de pierre
    galet(g,-2.6,2.6,14.4,18.2,5.2,7.2,BLA,.5);fronton(g,-2.9,2.9,18.0,1.5,5.0,7.4,BLA,ARD);horloge(g,0,16.3,7.25,1.35)
    for s in(-1,1):g.tour(s*3.6,6.4,[(.55,14.5),(.75,14.8),(.45,15.4),(.62,16.2),(.0,17.3)],BLA,10)
    coller(m,g);mot(Face(m,(0,0,6.95),(1,0,0),(0,0,1)),'GARE DE NICE',0,12.75,.62,h_('#2f5f86'),9.5,BLA,.4)
    # marquise de fer et de verre, tout le long
    for x0,x1 in((-21,-8.6),(-8.6,8.6),(8.6,21)):
        z=6.9 if x0==-8.6 else 4.5;m.quad((x0,4.5,z),(x1,4.5,z),(x1,4.1,z+3.2),(x0,4.1,z+3.2),VR,(0,1,.1));m.quad((x0,4.46,z),(x0,4.06,z+3.2),(x1,4.06,z+3.2),(x1,4.46,z),VR,(0,-1,-.1));m.barre((x0,4.1,z+3.2),(x1,4.1,z+3.2),.11,BLA,6)
        for x in np.linspace(x0,x1,6 if x0==-8.6 else 5):m.barre((x,4.5,z),(x,4.1,z+3.2),.07,BLA,5);m.barre((x,3.0,z-.1),(x,4.2,z+1.9),.06,BLA,5);mo.boule(m,x,3.86,z+3.2,.13,.24,BLA,6)
    lv.halle(m,0,34,-30,-6.2,8.4,7.4,h_('#5b7f86'),14)
    for s in(-1,1):
        F=Face(m,(s*17.05,0,-18),(0,0,-s),(s,0,0))
        for x in(-9.4,-4.7,0,4.7,9.4):
            baie(F,x,1.0,3.1,6.2,1.55,BLA,VERRE,2,2,.25)
            q=x+2.35
            if abs(q)<12:g=M();g.boite(q-.35,q+.35,-.9,8.3,-.05,.30,PIE if 'PIE' in globals() else BLA,.10);F.pose(g)
    return m,1867,0
def gare_sud():
    m=M();coller(m,corps(8.6,12,8.2,OCR,2,4.4,1.2,None,1,'tuile',.3,CRE,None,2.8),-10.5,0,-1);coller(m,corps(8.6,12,8.2,OCR,2,4.4,1.2,None,1,'tuile',.3,CRE,None,2.8),10.5,0,-1)
    g=M();ni.murs(g,6.4,7,-1.2,12.6,.8,h_('#f3dcae'),(1.0,sombre(CRE)));F=faces(g,6.4,7)[0];baie(F,0,3.9,8.4,7.2,3.7,CRE,VR,5,3,.3)
    for x in(-3,0,3):porteg(F,x,.1,2.0,3.2,h_('#2f6f86'),CRE,.4)
    for x in(-5.6,5.6):g.boite(x-.7,x+.7,-1,13.4,6.9,7.45,CRE,.1);[g.boite(x-.42,x+.42,y,y+.84,7.4,7.55,h_('#3f8fa8'),.05) for y in(3.2,5.6,8,10.4)];g.tour(x,7.1,[(.55,13.4),(.75,13.7),(.5,14.2),(.62,14.9),(.0,15.8)],CRE,10)
    g.boite(-6.8,6.8,3.45,3.85,6.8,7.9,CRE,.08);fronton(g,-5.3,5.3,12.9,2.5,-7.2,7.3,CRE,ni.TUI);horloge(g,0,13.7,7.45,.72);mot(F,'GARE DU SUD',0,11.72,.55,h_('#2f6f86'),8.5,CRE,.5);coller(m,g);
    # la halle de fer derriere
    A=np.linspace(0,pi,11)
    for k in range(10):a,b=A[k],A[k+1];p=lambda t,z:(6.2*np.cos(t),6.5+4.6*np.sin(t),z);m.quad(p(a,-7),p(b,-7),p(b,-19),p(a,-19),VR if k in(3,4,5,6) else ZIN,(np.cos((a+b)/2),np.sin((a+b)/2),0))
    for z in(-10,-14.5,-19):
        for k in range(10):a,b=A[k],A[k+1];m.barre((6.25*np.cos(a),6.5+4.65*np.sin(a),z),(6.25*np.cos(b),6.5+4.65*np.sin(b),z),.14,h_('#3d6b63'),4)
        for s in(-1,1):m.barre((s*6.2,-.5,z),(s*6.2,6.6,z),.18,h_('#3d6b63'),6)
    return m,1892,0
def russe():
    m=M();dalle(m,12,13,.5);mur=BRI;enc=BLA;g=corps(15,15,10.5,mur,2,5.4,1.3,None,1,'plat',.3,enc,None,3.6,trous=((-3,3),));F=faces(g,7.5,7.5)[0];coller(m,g,0,.4,-1)
    for x in(-5.6,-1.9,1.9,5.6):        # kokochniks : les petits arcs blancs du haut des murs
        for (X,Z,a) in((x,6.6,0),(x,-8.6,pi),(7.6,x-1,pi/2),(-7.6,x-1,-pi/2)):
            q=M();L=arc(-1.6,1.6,0,2.3,1.6,11);poly(q,L,.05,h_('#7fb0bb'));cadre(q,L,.3,0,.3,enc);q.quad((-1.6,0,-.3),(1.6,0,-.3),(1.6,1.5,-.3),(-1.6,1.5,-.3),mur,(0,0,-1));coller(m,q,X,10.9,Z,a)
    def fut(x,z,r,y0,y1,bc,co,bande=None):
        m.tour(x,z,[(r,y0),(r,y1),(r*1.18,y1+.15),(r*1.18,y1+.45),(r*.8,y1+.6)],mur,16)
        for k in range(8):a=k*pi/4;F_=Face(m,(x+r*np.sin(a),y0,z+r*np.cos(a)),(np.cos(a),0,-np.sin(a)),(np.sin(a),0,np.cos(a)));F_.pose(fenetre(r*.36,(y1-y0)*.62,None,enc,r*.18,1,0,niv=1)) if False else baie(F_,0,(y1-y0)*.24,r*.36,(y1-y0)*.6,r*.18,enc,VERRE2,0,0,.1)
        m.tour(x,z,[(r*1.1,y0+.0),(r*1.1,y0+.3)],enc,16);bulbe(m,x,z,y1+.55,bc,co,None,bande)
    fut(0,-1,2.7,10.8,18.2,3.1,h_('#4d9a86'),ORO)
    for x,z in((-4.9,3.9),(4.9,3.9),(-4.9,-5.9),(4.9,-5.9)):fut(x,z,1.35,10.8,15.2,1.65,h_('#3f8f94') if x*z>0 else h_('#57a37c'),ORO)
    for s in(-1,1):       # clochetons d'entree
        m.tour(s*5.3,8.9,[(1.5,-.6),(1.5,8.2),(1.8,8.4),(1.8,8.8)],mur,8);pyramide(m,s*5.3,8.9,1.55,8.8,4.2,h_('#4d9a86'),8);bulbe(m,s*5.3,8.9,12.6,.55,ORO)
        for y in(2.6,5.4):m.tour(s*5.3,8.9,[(1.58,y),(1.58,y+.3)],enc,8)
    p=M();ni.murs(p,3.0,2.0,-1,5.4,.6,mur);P0=faces(p,3,2)[0];porteg(P0,0,.5,2.4,3.6,h_('#7a3b22'),enc);fronton(p,-3,3,5.5,2.3,-2,2,enc,h_('#4d9a86'),ORO);coller(m,p,0,0,8.2);perron(m,6,4,10.2);return m,1912,0
def massena():
    m=M();dalle(m,13,9);g=corps(22,13,10.6,CRE,2,5.6,1.35,None,1,'terrasse',.3,BLA,None,3.1,trous=((-4.6,4.6),));F=faces(g,11,6.5)[0]
    for x in(-3,0,3):baie(F,x,.4,1.7,3.9,.85,BLA,VERRE,1,1);baie(F,x,6.0,1.5,3.4,0,BLA,VERRE,1,1)
    coller(m,g,0,0,-1.4)
    for k in np.linspace(-pi/2,pi/2,8):colonne(m,4.6*np.sin(k),5.0+3.2*np.cos(k),.5,5.4,.34,BLA)
    A=np.linspace(-pi/2,pi/2,17);m.add([(0,5.95,5)]+[(5.1*np.sin(a),5.95,5+3.7*np.cos(a)) for a in A],(0,1,0),CRE,[[0,i+1,i+2] for i in range(16)]);m.tour(0,0,[(1,1)],BLA) if False else None
    for a,b in zip(A[:-1],A[1:]):p=lambda t,r,y:(r*np.sin(t),y,5+(r-1.4)*np.cos(t));n=(np.sin(a),0,np.cos(a));m.quad(p(a,5.1,5.4),p(b,5.1,5.4),p(b,5.1,6.0),p(a,5.1,6.0),BLA,n);m.barre(p(a,4.9,6.95),p(b,4.9,6.95),.10,BLA,4);m.barre(p(a,4.9,6),p(a,4.9,6.95),.09,BLA,5)
    fronton(m,-3.4,3.4,11.6,1.6,1.0,5.2,BLA,None,ORO);perron(m,7,3,7.2)
    for x in(-9,9):mo.palmier(m,x,0,7,.8,np.random.default_rng(3))
    return m,1901,0
def hotel(w,l,h,mur,nom,ne,enc=BLA,co=ZIN,tr=2.9,dome=(),auv=True,bal=True,m0=None,vol=None):
    m=m0 or M();g=corps(w,l,h,mur,ne,4.6,1.25,2.1,0,'mansarde',.3,enc,vol,tr,co=co);F=faces(g,w/2,l/2)[0];he=(h-4.6)/(ne-1);n=int(round(w/tr));o=F.o.copy()
    if bal:
        for e in range(1,ne):
            for i,x in enumerate((np.arange(n)+.5)*w/n-w/2):
                if e==1:continue
                F.o=o+F.u*x+[0,4.6+(e-1)*he+.35,0];F.pose(balcon(w/n*.8,.85,'fer',enc,1))
        F.o=o+[0,4.75,0];F.pose(balcon(w-.6,1.3,'volute',enc,0));F.o=o
    if auv:
        g.boite(-3.4,3.4,3.6,3.85,l/2,l/2+3.0,ZIN,.08);g.quad((-3.4,3.86,l/2),(3.4,3.86,l/2),(3.4,3.86,l/2+3),(-3.4,3.86,l/2+3),VR,(0,1,0))
        for x in(-3.1,3.1):g.barre((x,0,l/2+2.7),(x,3.7,l/2+2.7),.09,FER,6)
    porteg(F,0,.05,2.4,3.0,h_('#6b4630'),enc,0);F.o=o+[0,0,-1.0];[F.pose((lambda q:(q.boite(x-.08,x+.08,h+2.4,h+3.6,-.1,.05,FER,0),q)[1])(M())) for x in np.linspace(-w*.33,w*.33,6)];mot(F,nom,0,h+3.6,1.5,ORO,w*.72,None,.1);F.o=o;coller(m,g)
    for x in dome:
        z=l/2-1.2;m.tour(x,z,[(2.1,-1),(2.1,h+.4),(2.45,h+.6),(2.45,h+1.0),(2.1,h+1.1),(2.1,h+3.0),(2.4,h+3.1)],mur,18);coupole(m,x,z,h+3.1,2.25,2.6,co,18,True,enc)
        for e in range(ne+1):
            for a in(-.7,0,.7):y=.9 if e==0 else 4.6+(e-1)*he+.7;F2=Face(m,(x+2.1*np.sin(a),y,z+2.1*np.cos(a)),(np.cos(a),0,-np.sin(a)),(np.sin(a),0,np.cos(a)));F2.pose(fenetre(.8,1.9 if e<ne else 1.5,None,enc,.4,1,0,niv=1))
    return m
def westend():return hotel(27,13,20.5,CRE,'HÔTEL DE LA PLAGE',6,BLA,ZIN,2.7,(-12.2,12.2)),1842,0
def mediterranee():
    m=M();w,l,h=49,17,19;g=M();ni.murs(g,w/2,l/2,-1.2,h,1.8,BLA,(1.1,sombre(CRE)));F,D,A_,G_=faces(g,w/2,l/2)
    n=9;xs=np.linspace(-17.6,17.6,7)
    for x in xs:                       # les grandes arcades vitrees, sous des colonnes
        baie(F,x,5.6,4.0,9.6,2.0,CRE,h_('#6f9fb4'),2,4,.35);baie(F,x,.3,3.4,4.2,0,CRE,VERRE,2,1)
    for i in range(8):
        x=-20.5+i*5.86;g.boite(x-.62,x+.62,-1,h-1.6,l/2-.1,l/2+.75,BLA,.15);g.boite(x-.8,x+.8,15.6,17.0,l/2-.1,l/2+.95,CRE,.12)
        for d in(-.3,0,.3):g.boite(x+d-.07,x+d+.07,5.6,15.4,l/2+.7,l/2+.82,CRE,.0)
        disque(g,x,16.3,l/2+.97,.42,ORO)
    for s in(-1,1):
        for y in(1.2,5.9,9.4,12.9):
            for q in(-1.0,1.0):baie(F,s*22.6+q*.9,y,1.0,2.2,0,CRE,VERRE,0,1)
        for y in(5.6,9.1,12.6):F.o[0]=s*22.6;F.o[1]=y;F.pose(balcon(3.4,1.0,'plein',BLA));F.o[0]=0;F.o[1]=0
    for K,L in((D,l),(G_,l),(A_,w)):
        for x in np.arange(-L/2+2,L/2-1,3.4):
            for y in(1.4,5.4,9.4,13.4):baie(K,x,y,1.5,2.0,0,CRE,VERRE,1,0,.08)
    g.boite(-w/2-.3,w/2+.3,4.7,5.3,l/2-.1,l/2+1.7,CRE,.12)
    for d,y in((.15,h-1.5),(.35,h-1.1),(.6,h-.6)):ni.bandeau(g,w/2,l/2,y,.35,d,CRE)
    ni.terrasse(g,w/2-.3,l/2-.3,h-.1,BLA,np.random.default_rng(1));galet(g,-14,14,h,h+3.2,-5,4.5,BLA,1.6);mot(Face(g,(0,0,4.5),(1,0,0),(0,0,1)),'PALAIS DE LA MER',0,h+1.0,1.35,h_('#2f6f96'),24);coller(m,g);return m,1929,0
def jetee():
    m=M();po=h_('#6e5a48');fe=h_('#4b7a76');mur=h_('#f3e6c6');Y=4.2
    for x in np.arange(-22,23,5.5):
        for z in np.arange(-20,21,5):
            if abs(x)<17 or abs(z)<15:m.barre((x,-6,z),(x,Y-.3,z),.26,po,6)
        for z in(-20,0,20):pass
    for z in np.arange(-20,20,5):
        for x in(-22,22):
            if abs(z)<15:m.barre((x,-1,z),(x,Y-.4,z+5),.10,po,4)
    for x in np.arange(-16.5,16,5.5):m.barre((x,-1,20),(x+5.5,Y-.4,20),.10,po,4);m.barre((x+5.5,-1,20),(x,Y-.4,20),.10,po,4)
    A=np.linspace(0,2*pi,25);R=lambda a:(24*np.sign(np.cos(a))*abs(np.cos(a))**.6,22*np.sign(np.sin(a))*abs(np.sin(a))**.6);Q=[R(a) for a in A]
    m.add([(0,Y,0)]+[(x,Y,z) for x,z in Q[:-1]],(0,1,0),h_('#c99a68'),[[0,i+1,(i+1)%24+1] for i in range(24)])
    for (x,z),(x2,z2) in zip(Q[:-1],Q[1:]):
        n=(x+x2,0,z+z2);m.quad((x,Y-.7,z),(x2,Y-.7,z2),(x2,Y+.05,z2),(x,Y+.05,z),BLA,n);m.barre((x,Y+1.05,z),(x2,Y+1.05,z2),.07,BLA,4);m.barre((x,Y+.5,z),(x2,Y+.5,z2),.04,BLA,3);m.barre((x,Y,z),(x,Y+1.1,z),.08,BLA,5)
    # passerelle vers la Promenade (cote -z)
    m.boite(-3.2,3.2,Y-.6,Y,-44,-20,h_('#c99a68'),.03);m.quad((-3.2,Y+.02,-44),(3.2,Y+.02,-44),(3.2,Y+.02,-20),(-3.2,Y+.02,-20),h_('#c99a68'),(0,1,0))
    for s in(-3.2,3.2):
        m.barre((s,Y+1.05,-44),(s,Y+1.05,-21),.07,BLA,4)
        for z in np.arange(-44,-20,3):m.barre((s,Y,z),(s,Y+1.05,z),.06,BLA,4)
        for z in(-40,-34,-28):m.barre((s*.9,-6,z),(s*.9,Y-.3,z),.26,po,6)
    g=corps(31,27,7.4,mur,1,None,2.4,4.6,1,'plat',.3,BLA,None,4.4,soc=.7);
    for F,L in zip(faces(g,15.5,13.5),(31,27,31,27)):
        for x in np.arange(-L/2,L/2+.1,L/7):
            o=F.o.copy();F.o=o+F.u*x*.985;q=M();q.boite(-.35,.35,-.5,8.4,0,.4,BLA,.08);q.tour(0,.15,[(.4,8.4),(.5,8.7),(.32,9.1),(.0,10.0)],h_('#4fa0a8'),8);F.pose(q);F.o=o
    coller(m,g,0,Y,0);g=M();ni.murs(g,10,9,7,11.5,1.6,mur);ni.bandeau(g,10,9,11.2,.5,.4,BLA)
    for F,L in zip(faces(g,10,9),(20,18,20,18)):
        for x in np.linspace(-L*.38,L*.38,5):baie(F,x,8.4,2.0,2.4,1.0,BLA,VR,1,0)
    ni.terrasse(g,9.8,8.8,11.6,BLA,np.random.default_rng(2));coller(m,g,0,Y,0);m.tour(0,0,[(6.6,Y+11.6),(6.6,Y+14.2),(7.0,Y+14.4),(7.0,Y+14.8)],mur,24)
    for k in range(12):a=k*pi/6;F=Face(m,(6.6*np.sin(a),Y+12,6.6*np.cos(a)),(np.cos(a),0,-np.sin(a)),(np.sin(a),0,np.cos(a)));baie(F,0,0,1.4,2.0,.7,BLA,VR,1,0,.1)
    coupole(m,0,0,Y+14.8,6.5,6.6,h_('#4fa0a8'),24,True,ORO)
    for x in(-13.4,13.4):
        for z in(-11.4,11.4):m.tour(x,z,[(1.9,Y),(1.9,Y+10.8),(2.3,Y+11),(2.3,Y+11.5)],mur,14);[baie(Face(m,(x+1.9*np.sin(a),Y+7.6,z+1.9*np.cos(a)),(np.cos(a),0,-np.sin(a)),(np.sin(a),0,np.cos(a))),0,0,.9,2.4,.45,BLA,VR,0,0,.1) for a in np.arange(8)*pi/4];bulbe_or(m,x,z,Y+11.5,2.2,h_('#4fa0a8'))
    F=Face(m,(0,Y,-13.5),(-1,0,0),(0,0,-1));p=M();ni.murs(p,4.4,1.4,-.5,8.6,.7,mur);q=faces(p,4.4,1.4)[0];baie(q,0,.1,5.0,6.4,2.5,ORO,h_('#6a4632'),1,1,.3);fronton(p,-4.4,4.4,8.8,2.0,-1.4,1.4,BLA,h_('#4fa0a8'));mot(q,'CASINO',0,7.2,.9,h_('#c0432f'),6);coller(m,p,0,Y,-14,pi);return m,1891,1944
def bulbe_or(m,x,z,y,r,co):
    P=[(.8*r,0),(1.0*r,.16),(.98*r,.34),(.74*r,.56),(.38*r,.76),(.12*r,.9),(.03*r,1)];m.tour(x,z,[(p,y+q*r*2) for p,q in P],co,14);m.barre((x,y+r*1.9,z),(x,y+r*2.8,z),.07,ORO,5);mo.boule(m,x,y+r*2.7,z,.22,.42,ORO,10)
def prefecture():
    m=M();mur=h_('#f4d9a4');w,l,h=41,14,14.2;g=corps(w,l,h,mur,2,7.2,1.4,3.6,.0,'terrasse',.3,BLA,None,3.7,f0=1);
    n=11
    for i in range(n+1):
        x=-w/2+.7+i*(w-1.4)/n;colonne(g,x,l/2+.85,.5,6.7,.36,BLA);colonne(g,x,l/2+.85,7.5,13.3,.32,BLA)
    g.boite(-w/2-.2,w/2+.2,6.7,7.4,l/2-.1,l/2+1.4,BLA,.1);g.boite(-w/2-.2,w/2+.2,13.3,14.1,l/2-.1,l/2+1.4,BLA,.1);g.boite(-w/2-.3,w/2+.3,-1,.5,l/2-.2,l/2+1.5,PIERRE,.05)
    for x in np.linspace(-w/2+1,w/2-1,8):g.tour(x,l/2+.7,[(.4,14.9),(.5,15.2),(.28,15.6),(.42,16.1),(0,16.6)],BLA,8)
    F=faces(g,w/2,l/2)[0];porteg(F,0,.5,2.4,4.2,h_('#6b4630'),BLA);coller(m,g,0,0,-.8);drapeau(m,0,15,6);return m,0,0
def drapeau(m,x,y,z,h=4.5):
    m.barre((x,y,z),(x,y+h,z),.06,BLA,5)
    for i,c in enumerate((h_('#2f4f9a'),BLA,h_('#d23b34'))):
        for s in(1,-1):m.quad((x+.06+i*.7,y+h-1.5-.05*i,z+.1*(i%2)),(x+.76+i*.7,y+h-1.5-.05*(i+1),z+.1*((i+1)%2)),(x+.76+i*.7,y+h-.05*(i+1),z+.1*((i+1)%2)),(x+.06+i*.7,y+h-.05*i,z+.1*(i%2)),c,(0,.1,s))
def baroque(w,l,h,mur,enc,cl=None,co=None,n=4,volute=True,clo=None,dome=None):
    """eglise baroque : facade a deux niveaux, pilastres, volutes, fronton, clocher"""
    m=M();g,yf=navire(w*.86,l-1.2,h*.72,mur,enc,.42,None,None,n,1.1);coller(m,g,0,0,-.8);F=Face(m,(0,0,l/2),(1,0,0),(0,0,1));a=w/2;h1=h*.56;z=l/2
    m.boite(-a,a,-1,h1,z-1.0,z,mur,.1);m.quad((a,-1,z-1),(-a,-1,z-1),(-a,h1,z-1),(a,h1,z-1),mur,(0,0,-1));a2=a*.58;m.boite(-a2,a2,h1,h,z-1.0,z,mur,.1);m.quad((a2,h1,z-1),(-a2,h1,z-1),(-a2,h,z-1),(a2,h,z-1),mur,(0,0,-1))
    for x in(-a+.5,-a*.52,a*.52,a-.5):m.boite(x-.33,x+.33,-1,h1-.7,z-.05,z+.22,enc,.06);m.boite(x-.46,x+.46,h1-1.1,h1-.6,z-.05,z+.34,enc,.06)
    for x in(-a2+.4,a2-.4):m.boite(x-.28,x+.28,h1+.4,h-.6,z-.05,z+.2,enc,.06);m.boite(x-.4,x+.4,h-1.0,h-.6,z-.05,z+.32,enc,.06)
    m.boite(-a-.2,a+.2,h1-.6,h1-.05,z-1.1,z+.5,enc,.08);m.boite(-a2-.2,a2+.2,h-.6,h-.1,z-1.1,z+.45,enc,.08);fronton(m,-a2,a2,h,a2*.55,z-1.1,z+.1,enc,None,ORO)
    if volute:
        for s in(-1,1):
            t=np.linspace(0,1,8);Q=[(s*(a2+(a-a2)*u),h1+(h-h1)*.62*(1-u)**2.0) for u in t]
            for (x0,y0),(x1,y1) in zip(Q[:-1],Q[1:]):
                for zz,k in((z-.05,1),(z-.7,-1)):m.quad((x0,h1,zz),(x1,h1,zz),(x1,y1,zz),(x0,y0,zz),mur,(0,0,k))
                m.quad((x0,y0,z+.1),(x1,y1,z+.1),(x1,y1,z-.8),(x0,y0,z-.8),enc,(s*(y0-y1),abs(x1-x0),0));m.barre((x0,y0,z+.02),(x1,y1,z+.02),.12,enc,5)
            disque(m,s*(a-.55),h1+.55,z+.03,.38,enc,enc,12)
    porteg(F,0,.15,min(2.4,w*.2),min(4.2,h1*.5),BOI,enc)
    for x in(-a*.76,a*.76):
        baie(F,x,h1*.30,.95,h1*.38,.48,enc,h_('#7d6a5c'),0,0);statue(m,x,h1*.31,z+.12,h1*.3,BLA)
    baie(F,0,h1+(h-h1)*.2,a2*.75,(h-h1)*.52,a2*.375,enc,VERRE2,1,1);perron(m,w*.5,3,z);croix(m,0,h+a2*.55+.4,z-.4,1.5)
    if clo:
        x,zz,t,H=clo;tourc(m,x,zz,t,-1,H,mur,enc,3.4);tourc(m,x,zz,t*.74,H,H+2.6,mur,enc,2.4);coupole(m,x,zz,H+2.7,t*.42,t*.55,co or h_('#c9893f'),12,False);croix(m,x,H+2.6+t*.55,zz,1.4)
    if dome:x,zz,r,y=dome;m.tour(x,zz,[(r,y-3.2),(r,y),(r*1.1,y+.15)],mur,18);coupole(m,x,zz,y+.1,r,r*.9,co or h_('#c9893f'),18,True,enc)
    return m
def gesu():return baroque(12.5,18,15.5,h_('#f3d6a6'),BLA,clo=(-4.6,-6.6,3.2,17),co=h_('#d59b45')),0,0
def misericorde():return baroque(11.5,16,13.5,h_('#f0c08a'),BLA,volute=False,dome=(0,-2,3.4,13.4),co=h_('#7fae9b')),0,0
def augustin():return baroque(11.5,18,13.2,h_('#f6e2b8'),h_('#fbf3e0'),clo=(4.4,-6.8,3.0,16),co=h_('#7fae9b')),0,0
def port_eglise():
    m=M();dalle(m,10,15,.5);g,yf=navire(15.5,24,10.5,CRE,BLA,.4,None,None,5,1.6);coller(m,g,0,.4,-2.2);z=14.4
    for x in np.linspace(-6.9,6.9,6):colonne(m,x,z-1.2,1.05,10.3,.56,BLA,12)
    m.boite(-8.2,8.2,10.3,11.5,z-4.6,z-.4,BLA,.1);fronton(m,-7.9,7.9,11.8,3.1,z-4.8,z-.5,BLA,ni.TUI);statue(m,0,12.1,z-.35,2.2,h_('#e8dcc2'));F=Face(m,(0,0,9.9),(1,0,0),(0,0,1));porteg(F,0,1.05,2.8,5.2,BOI,BLA)
    for x in(-4.6,4.6):porteg(F,x,1.05,1.8,3.8,BOI,BLA)
    perron(m,16,6,z-.8);statue(m,0,15.1,z-1.5,2.4,h_('#e8dcc2'));tourc(m,0,-12.6,4.2,-1,17.5,CRE,BLA,4.2);tourc(m,0,-12.6,3.0,17.5,20.4,CRE,BLA,2.6);coupole(m,0,-12.6,20.5,1.7,1.9,h_('#7fae9b'),14,False);croix(m,0,22.3,-12.6,1.7);return m,1853,0
def justice():
    m=M();dalle(m,14,8.6,.6);w,l,h=26,14.5,14.5;g=corps(w,l,h,CRE,2,7.6,1.5,3.6,0,'terrasse',.3,BLA,None,3.7,trous=((-7.6,7.6),),f0=1);F=faces(g,w/2,l/2)[0]
    for x in(-5,0,5):porteg(F,x,1.9,2.2,4.6,BOI,BLA);baie(F,x,8.4,1.9,3.4,.95,BLA,VERRE,1,1)
    for x in(-7.2,-5.6,-2.4,2.4,5.6,7.2):colonne(g,x,l/2+1.3,1.8,12.9,.55,BLA,12)
    g.boite(-8.4,8.4,-1,1.8,l/2-.1,l/2+2.2,PIERRE,.05);g.quad((-8.4,1.8,l/2),(8.4,1.8,l/2),(8.4,1.8,l/2+2.2),(-8.4,1.8,l/2+2.2),PIERRE,(0,1,0));g.boite(-8.3,8.3,12.9,14.6,l/2-.3,l/2+2.2,BLA,.1);mot(Face(g,(0,0,l/2+2.2),(1,0,0),(0,0,1)),'PALAIS DE JUSTICE',0,13.35,.85,h_('#9a6b2f'),14);fronton(g,-8.1,8.1,14.9,2.6,l/2-3,l/2+2.0,BLA);coller(m,g,0,0,-1.4);p=M()
    for i in range(10):p.boite(-9-(.0),9,-1,1.8-i*.18,0,2.2+i*.40,PIERRE,.03);y=1.8-i*.18;p.quad((-9,y,0),(9,y,0),(9,y,2.2+i*.4),(-9,y,2.2+i*.4),CRE,(0,1,0))
    coller(m,p,0,0,l/2-1.2)
    for s in(-1,1):m.boite(s*9.7-.7,s*9.7+.7,-1,2.2,l/2-1,l/2+4.6,PIERRE,.1);m.quad((s*9.7-.7,2.2,l/2-1),(s*9.7+.7,2.2,l/2-1),(s*9.7+.7,2.2,l/2+4.6),(s*9.7-.7,2.2,l/2+4.6),PIERRE,(0,1,0));mo.lampadaire(m,s*9.7,2.2,l/2+3.6,0,0,True)
    drapeau(m,0,16.8,2);return m,1885,0
def morts():
    m=M();roc=h_('#c9b79a');pi_=h_('#efe4cb');rng=np.random.default_rng(4)
    for i in range(17):x=-15+i*1.9;r=2.4+1.5*rng.random();k=1-abs(x)/26;mo.boule(m,x,-1.5,-4.2-1.2*rng.random(),r,(13+5*rng.random())*k,sombre(roc,.88+.18*rng.random()),10) if abs(x)>6.6 else None
    for i in range(8):mo.boule(m,-13+i*3.7,10*(1-abs(-13+i*3.7)/28),-3.9,1.4,1.8 if abs(-13+i*3.7)>8 else .01,[h_('#6b9a4c'),h_('#7dab58')][i%2],10)
    F=Face(m,(0,0,-1.6),(1,0,0),(0,0,1));g=M();L=arc(-5.2,5.2,0,14.5,5.2,17);galet(m,-7.6,7.6,-1,15.8,-3.9,-1.65,pi_,1.0,5);balaye(m,7.6,1.1,1.0,[(0,15.0),(.22,15.1),(.26,15.45),(.1,15.7),(-.1,15.8)],pi_,5,cz=-2.77);poly(g,L,.05,h_('#8d7f6c'));cadre(g,L,.9,0,1.0,pi_);F.pose(g)
    # la grande urne et les bas-reliefs
    m.boite(-2.4,2.4,0,3.0,-1.5,.8,pi_,.12);m.quad((-2.4,3,-1.5),(2.4,3,-1.5),(2.4,3,.8),(-2.4,3,.8),pi_,(0,1,0));m.tour(0,-.4,[(.9,3),(1.0,3.3),(.55,3.8),(1.5,5.6),(1.75,7.2),(1.3,8.2),(1.45,8.6),(1.1,8.9),(0,9.0)],pi_,16);mo.boule(m,0,8.8,-.4,.6,1.4,ORO,8);mot(Face(m,(0,0,.8),(1,0,0),(0,0,1)),'1914 1918',0,1.2,.8,h_('#8a6a3c'),4)
    for s in(-1,1):
        galet(m,s*6.6-1.1,s*6.6+1.1,-1,4.6,-2.2,-.7,pi_,.35)
        for i in range(3):statue(m,s*6.6-.6+i*.6,.9,-.62,2.6,h_('#d9ccb0'))
    for i in range(6):galet(m,-10+i*.5,10-i*.5,-1,i*.16+.02,-3.6,5-i*.6,CRE,1.6-i*.15)
    return m,1928,0
def garibaldi():
    m=M();dalle(m,3.0,3.0,.25);p=h_('#eee6d6');br=h_('#4f7f70');galet(m,-2.1,2.1,0,.9,-2.1,2.1,p,.35);m.boite(-1.5,1.5,.9,4.8,-1.5,1.5,p,.12);galet(m,-1.8,1.8,4.6,5.1,-1.8,1.8,p,.35);m.quad((1.5,.9,-1.5),(-1.5,.9,-1.5),(-1.5,4.8,-1.5),(1.5,4.8,-1.5),p,(0,0,-1))
    heros(m,0,5.1,0,3.6,br);m.boite(-.55,.55,.9,1.5,1.5,2.2,p,.05);mo.boule(m,0,1.4,1.85,.5,.9,br,9);mo.boule(m,-.35,1.45,2.0,.28,.6,br,8);mo.boule(m,.38,1.45,2.0,.28,.55,br,8);mot(Face(m,(0,0,1.5),(1,0,0),(0,0,1)),'GARIBALDI',0,3.9,.42,ORO,2.6)
    for s in(-1,1):mo.boule(m,s*2.3,.2,1.6,.6,1.0,br,8);mo.boule(m,s*2.3,.9,2.1,.38,.7,br,8)
    for i in range(12):a=i*pi/6;mo.boule(m,2.75*np.cos(a),.2,2.75*np.sin(a),.22,.4,[h_('#e2574a'),h_('#f5d25a')][i%2],6)
    return m,1891,0
def lycee():
    m=M();mur=h_('#f5e4c0');co=ni.TUI2;coller(m,corps(42,11,13.5,mur,3,4.8,1.35,None,1,'tuile',.5,h_('#e8a58a'),None,3.2),0,0,-6)
    for s in(-1,1):coller(m,corps(9,22,13.5,mur,3,4.8,1.35,None,1,'tuile',.6,h_('#e8a58a'),None,3.0),s*16.8,0,1.4)
    tourc(m,0,1.2,6.4,-1,20.5,mur,h_('#e8a58a'),4.6,2);F=Face(m,(0,0,4.4),(1,0,0),(0,0,1));porteg(F,0,.2,2.6,4.4,BOI,h_('#e8a58a'));horloge(m,0,13.3,4.45,1.35)
    for y in np.arange(5.6,11.4,1.2):m.boite(-2.15,2.15,y,y+.35,4.2,4.5,h_('#e8a58a'),.03)
    baie(F,0,6.4,1.8,4,.9,BLA,VERRE,1,1);pyramide(m,0,1.2,3.3,20.7,6.8,h_('#5aa08c'),4,.4);m.barre((0,27.2,1.2),(0,30,1.2),.09,ORO,5);mo.boule(m,0,28.4,1.2,.3,.6,ORO,8)
    for x in(-3.1,3.1):
        for z in(-1.9,4.3):m.tour(x,z,[(.45,20.5),(.45,22),(.6,22.1),(0,24)],h_('#5aa08c'),8)
    # la cour, sa grille et ses platanes
    for x in np.arange(-11.6,11.7,.75):
        if abs(x)>1.8:m.barre((x,0,12.3),(x,2.3,12.3),.045,FER,4)
    for s in(-1,1):m.barre((s*1.8,2.1,12.3),(s*11.7,2.1,12.3),.06,FER,4);m.boite(s*2.1-.4,s*2.1+.4,-1,3,11.9,12.7,mur,.08);mo.boule(m,s*2.1,2.9,12.3,.45,.9,BLA,8);mo.arbre(m,s*7.4,0,8,1.05,np.random.default_rng(5+s))
    return m,1912,0
def mamac():
    m=M();gr=h_('#d5d6d3');ac=h_('#6d7a86');dalle(m,22,20,.6)
    for x in(-13.5,13.5):
        for z in(-11.5,11.5):
            ni.murs(m,1,1,0,1,.1,gr) if False else None;g=M();ni.murs(g,7.4,7.4,-1,24,2.0,gr);[ni.bandeau(g,7.4,7.4,y,.10,.03,sombre(gr,.86)) for y in np.arange(3,24,3)];ni.terrasse(g,7.4,7.4,24,gr,np.random.default_rng(1))
            F=faces(g,7.4,7.4)
            for k in(0,2):baie(F[k],-4.4*np.sign(x)*(1 if k==0 else -1),1,1.8,17.5,0,ac,h_('#5f8ba0'),0,12,.12)
            coller(m,g,x,.5,z)
    for s in(-1,1):          # les passerelles de verre arquees entre les tours
        for lvl in(6.5,12.5,18.5):
            m.boite(-6.4,6.4,lvl,lvl+4.0,s*11.5-3,s*11.5+3,h_('#7fb0c2'),.1);m.quad((6.4,lvl,s*11.5-3),(-6.4,lvl,s*11.5-3),(-6.4,lvl+4,s*11.5-3),(6.4,lvl+4,s*11.5-3),h_('#7fb0c2'),(0,0,-1));m.boite(-6.6,6.6,lvl-.35,lvl,s*11.5-3.2,s*11.5+3.2,ac,.05)
            for x in np.linspace(-6,6,7):
                for zz in(-3.05,3.05):m.boite(x-.06,x+.06,lvl,lvl+4,s*11.5+zz-.06,s*11.5+zz+.06,BLA,0)
        A=np.linspace(-pi/2,pi/2,11)
        for a,b in zip(A[:-1],A[1:]):m.barre((6.5*np.sin(a),1+5*np.cos(a),s*14.6),(6.5*np.sin(b),1+5*np.cos(b),s*14.6),.28,ac,6)
        for z in np.linspace(-3.6,3.6,4):pass
        m.boite(s*13.5-2.4,s*13.5+2.4,14,14.6,-4.3,4.3,ac,.05);m.boite(s*13.5-2.2,s*13.5+2.2,14.6,18,-4.2,4.2,h_('#7fb0c2'),.1);m.quad((s*13.5-2.4,18.01,-4.3),(s*13.5+2.4,18.01,-4.3),(s*13.5+2.4,18.01,4.3),(s*13.5-2.4,18.01,4.3),ac,(0,1,0))
    m.barre((0,.6,3),(0,1.2,3),1.4,h_('#e5523f'),10);
    for i in range(7):a=i*.9;p=[(0,1.2+i*.9,3)];mo.boule(m,1.0*np.cos(a),1.0+i*.8,3+1.0*np.sin(a),.9,1.3,[h_('#e5523f'),h_('#f5c842'),h_('#3f8fc0'),h_('#58a868')][i%4],9)
    [mot(Face(m,(x,.5,18.9),(1,0,0),(0,0,1)),s,0,20.6,1.9,h_('#d2452f'),6.2) for x,s in((-13.5,'MUSÉE'),(13.5,"D'ART"))];return m,1990,0
def anglais():
    m=M();ro=h_('#e98f86');bl=h_('#fbeee6');coller(m,corps(17,10,9.6,ro,2,4.9,1.1,None,1,'plat',.3,bl,None,2.8),0,0,0)
    def cren(x,z,r,y,n=8):
        m.tour(x,z,[(r*1.0,y-.5),(r*1.22,y),(r*1.22,y+.6)],bl,16)
        for k in range(n):a=k*2*pi/n;m.boite(x+r*1.1*np.sin(a)-.2,x+r*1.1*np.sin(a)+.2,y+.5,y+1.2,z+r*1.1*np.cos(a)-.2,z+r*1.1*np.cos(a)+.2,bl,.05)
    for x,z,r,h in((-8.4,4.4,1.9,12.4),(8.4,4.4,1.9,12.4),(-8.4,-4.4,1.6,10.8),(8.4,-4.4,1.6,10.8)):
        m.tour(x,z,[(r,-1),(r,h)],ro,16);cren(x,z,r,h);[baie(Face(m,(x+r*np.sin(a),y,z+r*np.cos(a)),(np.cos(a),0,-np.sin(a)),(np.sin(a),0,np.cos(a))),0,0,.7,1.8,.35,bl,VERRE,0,0,.1) for a in(-.6,.6,2.5) for y in(1.6,5.6,9 if h>12 else 5.6)]
        if h>12:bulbe_or(m,x,z,h+.6,1.7,bl)
    m.tour(0,-.5,[(3.6,9.5),(3.6,14.5),(4.1,14.8),(4.1,15.3)],ro,20);[baie(Face(m,(3.6*np.sin(a),10.8,-.5+3.6*np.cos(a)),(np.cos(a),0,-np.sin(a)),(np.sin(a),0,np.cos(a))),0,0,1.2,2.8,.6,bl,VERRE,1,1,.1) for a in np.arange(8)*pi/4];cren(0,-.5,3.6,15.0,14);bulbe_or(m,0,-.5,15.5,3.2,bl)
    F=Face(m,(0,0,5),(1,0,0),(0,0,1));p=M();ni.murs(p,2.6,1,-1,10.8,.6,bl);q=faces(p,2.6,1)[0];baie(q,0,.1,3.4,7.8,1.7,ro,h_('#6a4632'),1,2,.3);coller(m,p,0,0,5.2)
    for x in np.arange(-9,9.1,1.5):
        if abs(x)>2:m.boite(x-.3,x+.3,9.9,10.9,4.7,5.1,bl,.05)
    return m,1857,0
def cascade():
    m=M();rng=np.random.default_rng(8);roc=h_('#c2ae8e');eau=h_('#a9dcec');ec=h_('#eefaff')
    for i in range(26):
        x=-7+14*rng.random();k=1-(abs(x)/9)**2;z=-5.5+3.2*rng.random()*k;h=(8.5*k+2)*(.7+.3*rng.random());z=-6.2 if abs(x)<4.4 else z;h=8.2 if abs(x)<4.4 else h;mo.boule(m,x,-1,z,1.7+.9*rng.random(),h,sombre(roc,.84+.26*rng.random()),10)
    for i in range(9):x=-6.5+i*1.6;mo.boule(m,x,8.0*(1-(abs(x)/9)**2)-.2,-4.2,1.2,1.6,[h_('#6b9a4c'),h_('#7dab58'),h_('#5b8a44')][i%3],10)
    mo.arbre(m,-5.6,3.6,-4.6,.9,rng,2);mo.arbre(m,5.8,3.2,-4.8,.8,rng,1)
    X=np.linspace(-2.6,2.6,9)                    # la nappe d'eau en rideaux
    for i in range(8):
        for (y0,z0,y1,z1) in((8.6,-3.4,8.3,-2.3),(8.3,-2.3,4.6,-1.7),(4.6,-1.7,4.4,-1.0),(4.4,-1.0,.5,-.6)):m.quad((X[i],y1,z1+.12*(i%2)),(X[i+1],y1,z1+.12*((i+1)%2)),(X[i+1],y0,z0+.12*((i+1)%2)),(X[i],y0,z0+.12*(i%2)),ec if i%2 else eau,(0,.35,1))
    A=np.linspace(0,2*pi,21)[:-1];P=[(5.4*np.cos(a),.35,2.2+3.2*np.sin(a)) for a in A];m.add([(0,.35,2.2)]+P,(0,1,0),h_('#6fb8cc'),[[0,i+1,(i+1)%20+1] for i in range(20)])
    for i,p in enumerate(P):q=P[(i+1)%20];m.barre((p[0],.35,p[2]),(q[0],.35,q[2]),.32,h_('#e6dac0'),6)
    for i in range(11):mo.boule(m,-2.6+i*.52,.2,.1+.25*(i%2),.42,.8,ec,10)
    return m,1885,0
def kiosque():
    m=M();fe=h_('#2f6b5c');m.tour(0,0,[(4.3,-1),(4.3,1.1),(4.45,1.15),(4.45,1.3),(0,1.3)],h_('#efe4cb'),8);A=np.arange(8)*pi/4
    for k,a in enumerate(A):
        b=A[(k+1)%8];p=(3.9*np.sin(a),3.9*np.cos(a));q=(3.9*np.sin(b),3.9*np.cos(b));m.tour(*p,[(.16,1.3),(.10,1.6),(.08,4.4),(.18,4.7)],fe,7)
        for s in(1,-1):
            pass
        for i in range(5):t,u=i/5,(i+1)/5;f=lambda v:4.7-.0-.55*(1-(2*v-1)**2)*0+.35*(1-(2*v-1)**2);m.barre((p[0]+(q[0]-p[0])*t,f(t)-.45,p[1]+(q[1]-p[1])*t),(p[0]+(q[0]-p[0])*u,f(u)-.45,p[1]+(q[1]-p[1])*u),.05,fe,4)
        m.barre((p[0],4.75,p[1]),(q[0],4.75,q[1]),.10,fe,4)
        if k:
            m.barre((p[0],2.2,p[1]),(q[0],2.2,q[1]),.05,fe,4)
            for t in np.linspace(.12,.88,7):x,z=p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t;m.barre((x,1.3,z),(x,2.2,z),.025,fe,3)
    m.tour(0,0,[(4.7,4.75),(4.6,5.0),(3.3,5.6),(1.7,6.2),(1.1,6.8),(1.15,7.3),(.9,7.8),(.3,8.2),(.05,9.0)],h_('#4f9a86'),8);[m.barre((4.65*np.sin(a),5.0,4.65*np.cos(a)),(1.15*np.sin(a),6.8,1.15*np.cos(a)),.08,ORO,4) for a in A];mo.boule(m,0,8.7,0,.22,.45,ORO,10);m.tour(0,0,[(4.0,4.72),(0,5.4)],h_('#f4ead2'),8)
    for i in range(5):m.boite(-.9,.9,-1,1.3-i*.26,3.9+i*.34,4.3+i*.34,PIERRE,.03);y=1.3-i*.26;m.quad((-.9,y,3.9+i*.34),(.9,y,3.9+i*.34),(.9,y,4.3+i*.34),(-.9,y,4.3+i*.34),PIERRE,(0,1,0))
    return m,1868,0
def hopital():
    m=M();mur=h_('#f6e3b4');c=dict(enc=BLA,volet=ni.VOL[3],tr=3.1,pers=0);coller(m,corps(40,9.5,12.6,mur,3,4.6,1.1,None,.4,'tuile',.35,**c),0,0,-7)
    for x in(-16.2,16.2):coller(m,corps(8.5,21,12.6,mur,3,4.6,1.1,None,.4,'tuile',.4,**c),x,0,1.6)
    g=corps(12.5,11.5,14.6,h_('#fdf0cf'),3,5.2,1.2,None,1,'plat',.3,BLA,None,3.2,trous=((-6,6),));F=faces(g,6.25,5.75)[0]
    for x in(-3.6,0,3.6):porteg(F,x,.9,1.9,3.7,h_('#3f7f8a'),BLA);baie(F,x,6.3,1.4,2.8,.7,BLA,VERRE,1,1);baie(F,x,10.4,1.3,2.2,0,BLA,VERRE,1,1)
    for x in(-5.3,-1.8,1.8,5.3):colonne(g,x,7.4,.9,5.2,.4,BLA)
    g.boite(-6.3,6.3,5.2,5.9,5.6,8.1,BLA,.08);g.boite(-6.3,6.3,-1,.9,5.6,8.2,PIERRE,.05);g.quad((-6.3,.9,5.6),(6.3,.9,5.6),(6.3,.9,8.2),(-6.3,.9,8.2),PIERRE,(0,1,0));fronton(g,-6.2,6.2,14.9,2.2,-5.6,5.9,BLA,ni.TUI);mot(F,'HÔPITAL',0,13.3,.75,h_('#2f7f8a'),8,BLA,.12);coller(m,g,0,0,-3)
    m.tour(0,-3,[(1.6,16.5),(1.6,18.6),(1.9,18.8)],BLA,8);coupole(m,0,-3,18.8,1.7,1.7,h_('#7fae9b'),12,False);m.boite(-.2,.2,20.8,22.6,-3.2,-2.8,h_('#d23b34'),.05);m.boite(-.7,.7,21.5,21.95,-3.2,-2.8,h_('#d23b34'),.05);perron(m,11,5,5.2)
    for x in(-8.6,8.6):mo.palmier(m,x,0,7,.95,np.random.default_rng(int(x)+20));mo.massif(m,x,.05,3,1.6,int(x)&1)
    return m,1857,0
def jeanne():
    m=M();b=h_('#fbfaf4');om=h_('#e4e6e4')
    def oeuf(x,z,y,rx,rz,h,co=b,n=20):
        t=np.linspace(0,pi/2,9);A=np.linspace(0,2*pi,n+1);P=[];N=[]
        for a in t:
            for q in A:P.append((x+rx*np.cos(a)*np.sin(q),y+h*np.sin(a),z+rz*np.cos(a)*np.cos(q)));N.append((np.cos(a)*np.sin(q)/rx*8,np.sin(a)/h*8,np.cos(a)*np.cos(q)/rz*8))
        k=n+1;m.add(P,N,co,[v for i in range(8) for j in range(n) for v in((i*k+j,i*k+j+1,(i+1)*k+j+1),(i*k+j,(i+1)*k+j+1,(i+1)*k+j))])
    dalle(m,12.6,14.5,.4);g=corps(20,24,6.6,b,1,None,.8,3.6,1,'plat',.3,b,None,2.4,trous=((-6,6),));coller(m,g,0,.2,-1.5)
    oeuf(0,2.6,6.6,7.2,6.8,11.5);oeuf(0,-6.4,6.6,6.6,6.2,9.6)
    for s in(-1,1):oeuf(s*6.6,-2,6.6,3.6,5.2,6.2)
    for z,r,h in((2.6,7.2,11.5),(-6.4,6.6,9.6)):
        for k in range(10):
            a=k*pi/5+.3;e=.30;F=Face(m,(r*np.cos(e)*np.sin(a)*1.0,6.6+h*np.sin(e),z+r*np.cos(e)*.96*np.cos(a)),(np.cos(a),0,-np.sin(a)),(np.sin(a),0,np.cos(a)));baie(F,0,-.6,.85,2.6,.42,om,h_('#6f9fb4'),0,0,.35)
    # l'entree et la fleche
    p=M();L=arc(-4.2,4.2,0,8.6,4.2,15);p.boite(-4.9,4.9,-1,6,-1.2,0,b,.2);poly(p,L,.05,om);cadre(p,L,.7,-.6,.9,b);q=Face(p,(0,0,.05),(1,0,0),(0,0,1));porteg(q,0,.4,2.4,4.2,h_('#8a5a34'),b);disque(p,0,6.4,.12,1.0,h_('#6f9fb4'),b);coller(m,p,0,0,10.8);perron(m,9,4,10.8)
    x,z=-8.6,9.4
    for i,(r,y0,y1) in enumerate(((2.3,-1,12),(1.8,12,21),(1.3,21,29),(.8,29,35))):
        m.tour(x,z,[(r,y0),(r*.96,y1-.6),(r*1.12,y1-.4),(r*1.12,y1)],b,12)
        for k in range(6):a=k*pi/3;baie(Face(m,(x+r*np.sin(a),y0,z+r*np.cos(a)),(np.cos(a),0,-np.sin(a)),(np.sin(a),0,np.cos(a))),0,(y1-y0)*.35,r*.36,(y1-y0)*.5,r*.18,om,h_('#7d97a6'),0,0,.06)
    m.tour(x,z,[(.8,35),(.0,40)],b,10);croix(m,x,39.5,z,2);return m,1934,0
def cinema():
    m=M();cr=h_('#f6e7c8');bl=h_('#2f6f96');ro=h_('#c0432f');w,l,h=21,24,14;g=M();ni.murs(g,w/2,l/2,-1,h,3.0,cr,(1,bl));F,D,A_,G_=faces(g,w/2,l/2)
    for K in(D,G_):
        for x in np.arange(-8,9,5.3):baie(K,x,8.6,2.2,2.2,0,BLA,VERRE,1,0,.1)
        for y in(3.5,7,11):K.o[1]=y;q=M();q.boite(-8.7,8.7,0,.3,-.05,.12,bl,.03);K.pose(q);K.o[1]=0
    for i in range(7):
        x=-4.8+i*1.6;t=h+1.6-abs(i-3)*.75;g.boite(x-.62,x+.62,4.6,t,l/2-.3,l/2+.55-.08*abs(i-3),cr if i%2 else BLA,.15);g.boite(x-.18,x+.18,5.4,t-1,l/2+.5-.08*abs(i-3),l/2+.62-.08*abs(i-3),h_('#e8a53f'),.04)
    for s in(-1,1):
        for y in(6,9.4):F.o[:]=(s*7.6,y,l/2);q=M();disque(q,0,1.2,.05,1.05,VERRE,bl);F.pose(q)
    F.o[:]=(0,0,l/2);g.boite(-8.6,8.6,3.5,4.5,l/2-.2,l/2+3.0,ro,.25);g.boite(-8.4,8.4,3.4,3.55,l/2,l/2+2.8,h_('#ffe9a8'),.02);mot(Face(g,(0,0,l/2+3.0),(1,0,0),(0,0,1)),'CINÉMA',0,3.68,.62,h_('#ffe9a8'),8)
    for i in range(23):mo.boule(g,-8.4+i*.763,4.42,l/2+2.9,.12,.24,h_('#fff0b8'),5)
    for x in(-4.2,-1.4,1.4,4.2):porteg(F,x,0,1.9,2.7,h_('#7a2f28'),ORO,0)
    for x in(-7.6,7.6):       # les affiches
        F.o[0]=x;q=M();q.boite(-1.0,1.0,.8,3.1,0,.12,ORO,.05);q.quad((-.85,.95,.13),(.85,.95,.13),(.85,2.95,.13),(-.85,2.95,.13),h_('#2d4a6e') if x<0 else h_('#d9693f'),(0,0,1));disque(q,0,2.1,.15,.5,h_('#f5c842'),None);q.quad((-.6,1.1,.15),(.6,1.1,.15),(.6,1.3,.15),(-.6,1.3,.15),BLA,(0,0,1));F.pose(q)
    F.o[0]=0;g.boite(9.0,9.5,5,16.6,l/2-.4,l/2+2.4,ro,.15)
    for s,X in((1,9.53),(-1,8.97)):
        f=Face(g,(X,0,l/2+1.1),(0,0,-s),(s,0,0))
        for i,c in enumerate('PALACE'):o=f.o.copy();q=M();bo.texte(q,c,0,0,.03,1.45,h_('#ffe9a8'));f.o=o+[0,14.6-i*1.75,0];f.pose(q);f.o=o
    ni.terrasse(g,w/2-.2,l/2-.2,h,cr,np.random.default_rng(1));coller(m,g);return m,1930,0
def magasin():
    m=M();cr=h_('#f8ecd0');ve=h_('#3f7a68');w,l,h=38,24,19.5;g=M();ni.murs(g,w/2,l/2,-1,h,2.0,cr,(1,ve));fs=faces(g,w/2,l/2)
    for K,L in zip(fs,(w,l,w,l)):
        n=int(round(L/5.2))
        for x in(np.arange(n)+.5)*(L-3)/n-(L-3)/2:
            bw=(L-3)/n-1.0;baie(K,x,.5,bw,3.4,0,ve,h_('#5c7f8c'),2,0,.2);baie(K,x,5.2,bw,8.2,1.6,cr,h_('#7fa9b8'),2,3,.3);baie(K,x,14.4,bw*.8,2.9,0,cr,VERRE,2,0,.2)
            q=M();A,B=(h_('#b8433a'),h_('#fbf3df'));X=np.linspace(-bw/2-.2,bw/2+.2,9)
            for i in range(8):
                for s in(1,-1):q.quad((X[i],3.2,1.7),(X[i+1],3.2,1.7),(X[i+1],4.3,.1),(X[i],4.3,.1),A if i%2 else B,(0,.9*s,.5*s))
                q.quad((X[i],2.95,1.7),(X[i+1],2.95,1.7),(X[i+1],3.2,1.7),(X[i],3.2,1.7),A if i%2 else B,(0,0,1))
            o=K.o.copy();K.o=o+K.u*x;K.pose(q)
            for i,u in enumerate(np.linspace(-bw/2+.7,bw/2-.7,4)):q=M();q.tour(u,.04,[(.28,.75),(.20,1.2),(.12,1.6),(.22,1.95),(.06,2.15)],[A,h_('#2f6f96'),B,h_('#e8a53f')][i],7,-1.5,1.5);mo.boule(q,u,2.1,.06,.12,.28,h_('#f0cda8'),6);K.pose(q)
            K.o=o
    ni.bandeau(g,w/2,l/2,4.5,.4,.3,ve);ni.bandeau(g,w/2,l/2,13.7,.35,.25,cr);ni.bandeau(g,w/2,l/2,h-.4,.6,.55,cr);mansarde(g,w/2-.3,l/2-.3,h+.2,3.2,ARD,cr,4.6)
    for x in(-w/2+2,w/2-2):
        for z in(l/2-2,):g.tour(x,z,[(2.9,-1),(2.9,h+3.4),(3.3,h+3.6),(3.3,h+4.1)],cr,20);coupole(g,x,z,h+4.1,3.0,4.2,h_('#4f8f8a'),20,True,ORO);[baie(Face(g,(x+2.9*np.sin(a),y,z+2.9*np.cos(a)),(np.cos(a),0,-np.sin(a)),(np.sin(a),0,np.cos(a))),0,0,1.1,3.0,.55,cr,VERRE,0,1,.12) for a in(-.75,0,.75) for y in(.8,5.6,9.6,14.4,h+.2)]
    q=M();L=arc(-4,4,0,4.6,4,15);q.boite(-4.8,4.8,-.5,2,-.8,.1,cr,.1);poly(q,L,.0,h_('#7fa9b8'));cadre(q,L,.7,-.6,.9,cr);horloge(q,0,2.2,.1,1.3);coller(g,q,0,h+.2,l/2-.1);mot(Face(g,(0,0,l/2+.3),(1,0,0),(0,0,1)),'AUX DAMES DE NICE',0,h-1.6,1.15,h_('#a8752a'),17,cr,.2);drapeau(g,0,h+4.6,l/2-.6,4);coller(m,g);return m,1916,0
def pompiers():
    m=M();ro=h_('#c5483a');cr=h_('#f6e4bd');g=corps(21,13,9.6,cr,2,5.6,1.25,None,.4,'tuile',.35,ro,None,3.4,trous=((-9.6,9.6),));F=faces(g,10.5,6.5)[0]
    for x in(-6.6,-2.2,2.2,6.6):
        q=M();L=arc(-1.75,1.75,0,4.5,1.0,11);poly(q,L,.03,ro);cadre(q,L,.3,0,.22,BLA)
        for u in(-1.2,-.4,.4,1.2):q.boite(u-.32,u+.32,.3,2.2,.03,.09,sombre(ro,.8),.02);q.boite(u-.3,u+.3,2.5,3.5,.03,.08,VERRE,.02)
        q.boite(-.04,.04,0,4.4,.03,.12,sombre(ro,.6),0);F.o[0]=x;F.pose(q);F.o[0]=0;baie(F,x-.9,6.5,1.1,2.0,.2,ro,VERRE,1,1);baie(F,x+.9,6.5,1.1,2.0,.2,ro,VERRE,1,1)
    mot(F,'SAPEURS POMPIERS',0,5.05,.55,BLA,12,ro,.3);coller(m,g,-3,0,-1.5);tourc(m,11,-2,4.4,-1,19,cr,ro,4.0,2);pyramide(m,11,-2,2.3,19.1,2.6,ni.TUI,4,.5)
    for y in(3,6.5,10):baie(Face(m,(11,0,.2),(1,0,0),(0,0,1)),0,y,1.1,2.0,.3,ro,VERRE,1,1)
    drapeau(m,-3,12,2,3.6);mo.boule(m,8.3,4.9,.6,.5,.9,ORO,8);return m,1905,0
def gazometre():
    m=M();fe=h_('#5a6b72');cu=h_('#8fa3a8');m.tour(0,0,[(11,-1),(11,1.6),(11.3,1.7),(11.3,2.0),(10.2,2.0)],BRI,28);m.tour(0,0,[(9.9,1.5),(9.9,7.6),(10.1,7.7),(10.1,8.0),(9.3,8.0),(9.3,12.6),(9.0,13.0),(5,14.2),(0,14.8)],cu,28)
    for y in(4.5,10.4):m.tour(0,0,[(10.0 if y<8 else 9.4,y),(10.0 if y<8 else 9.4,y+.25)],sombre(cu),28)
    A=np.arange(12)*pi/6
    for k,a in enumerate(A):
        p=lambda t,y:(10.9*np.sin(t),y,10.9*np.cos(t));m.barre(p(a,1.8),p(a,16.6),.24,fe,6);mo.boule(m,*p(a,16.4),.42,.8,fe,10);b=A[(k+1)%12]
        for y in(6.6,11.5,16.3):m.barre(p(a,y),p(b,y),.13,fe,4)
        m.barre(p(a,1.8),p(b,6.6),.07,fe,3);m.barre(p(b,6.6),p(a,11.5),.07,fe,3);m.barre(p(a,11.5),p(b,16.3),.07,fe,3)
    return m,1880,1965
def depot(w,l,h,mur,enc,nom,n,portes,co=ZIN,verr=True):
    """halle a pignons cote a cote, grandes portes"""
    m=M();t=w/n
    for i in range(n):
        x=-w/2+t*(i+.5);g=M();a,b=t/2,l/2;ni.murs(g,a,b,-1,h,.45,mur,(1,sombre(enc)));q=M();yf=ni.toit2(q,b,a,h,.56,co,.25,0 if not verr else 1,None,mur);coller(g,q,0,0,0,pi/2)
        if verr:
            Y=lambda x:h-.56*.25*.6+.10+(yf-h+.56*.25*.6-.10)*ni.BOMBE(1-abs(x)/(a+.25))+.09
            for s in(-1,1):
                for x0,x1 in((.26,.44),(.44,.62)):g.quad((s*a*x1,Y(a*x1),b-1),(s*a*x1,Y(a*x1),-b+1),(s*a*x0,Y(a*x0),-b+1),(s*a*x0,Y(a*x0),b-1),VR,(s*.6,1,0))
        F=faces(g,a,b)[0]
        for s in range(portes):
            u=(s-(portes-1)/2)*t*.46;q=M();pw=t*.38 if portes>1 else t*.62;L=arc(-pw/2,pw/2,0,h*.82,pw*.3,11);poly(q,L,.03,h_('#3f6f68'));cadre(q,L,.28,0,.2,enc)
            for v in np.linspace(-pw*.4,pw*.4,5):q.boite(v-.04,v+.04,.1,h*.58,.03,.09,h_('#2f554f'),0)
            q.boite(-pw/2,pw/2,h*.58,h*.62,.03,.12,h_('#2f554f'),0);q.boite(-pw*.42,pw*.42,h*.42,h*.56,.03,.07,VERRE,0);F.o[0]=u;F.pose(q);F.o[0]=0
        q=M();disque(q,0,0,.05,t*.07,VERRE,enc);F.o[1]=h+(yf-h)*.55;F.pose(q);F.o[1]=0
        for k,L_ in((1,l),(3,l)):
            if (k==1 and i==n-1) or (k==3 and i==0):
                for z in np.arange(-l/2+2,l/2-1,3.4):baie(faces(g,a,b)[k],z,h*.3,1.8,h*.42,.4,enc,VERRE,2,2,.12)
        coller(m,g,x)
    if nom:mot(Face(m,(0,0,l/2),(1,0,0),(0,0,1)),nom,0,h-.35,.62,BLA,w/n*.86,h_('#2f554f'),.3)
    return m
def tram():
    m=depot(28,18,6.8,h_('#eed09a'),BRI,'TRAMWAYS DE NICE',3,2)
    for x in(-9.3,0,9.3):
        for d in(-2.15,2.15):
            for r in(-.55,.55):m.boite(x+d+r-.05,x+d+r+.05,-.1,.08,9,13,h_('#8d959b'),0)
    return m,1900,0
def entrepot():return depot(38,13,8.6,h_('#e9b98a'),h_('#f3e2c0'),'DOCKS DU PORT',5,1,ni.TUI2,False),1880,0
def synagogue():
    m=M();mur=h_('#f3dfb6');ro=h_('#cf7f5e');g,yf=navire(12.5,16.5,10,mur,BLA,.4,None,None,4,1.2);coller(m,g,0,0,-.6);z=8.4;F=Face(m,(0,0,z),(1,0,0),(0,0,1));m.boite(-3.9,3.9,-1,14.4,z-1.6,z,mur,.12);m.quad((3.9,-1,z-1.6),(-3.9,-1,z-1.6),(-3.9,14.4,z-1.6),(3.9,14.4,z-1.6),mur,(0,0,-1))
    for y in np.arange(1.4,10,1.5):
        for s in(-1,1):m.boite(*sorted((s*3.95,s*6.3)),y,y+.45,z-1.2,z-.42,ro,.03)
    for s in(-1,1):m.boite(*sorted((s*3.9,s*6.4)),-1,10.4,z-1.6,z-.5,mur,.1);m.tour(s*3.9,z-.3,[(.7,-1),(.7,15.4),(.95,15.6),(.95,16)],BLA,12);coupole(m,s*3.9,z-.3,16,.85,1.1,h_('#6aa39a'),12,False);baie(F,s*5.2,3,1.2,4.2,.6,ro,VERRE2,0,1)
    m.boite(-4.3,4.3,14.1,14.8,z-1.8,z+.3,BLA,.1);disque(m,0,9.7,z+.05,1.9,h_('#5f9fb8'),ro,20)
    for s in(0,pi):          # l'etoile dans la rosace
        Q=[(1.7*np.sin(s+k*2*pi/3),9.7+1.7*np.cos(s+k*2*pi/3),z+.12) for k in range(3)]
        for i in range(3):m.barre(Q[i],Q[(i+1)%3],.10,ORO,4)
    q=M();L=arc(-1.7,1.7,0,5.6,1.7,13);poly(q,L,.04,ro);cadre(q,L,.45,0,.35,BLA);F.pose(q);porteg(Face(m,(0,0,z+.05),(1,0,0),(0,0,1)),0,.2,1.9,3.6,BOI,BLA);perron(m,5,3,z);L=arc(-3.9,3.9,14.7,2.2,2.2,13);poly(m,L,z-.1,mur);cadre(m,L,.35,z-.7,.8,BLA);return m,1885,0
def ecole2():
    m=M();mur=h_('#f3d7a0');br=h_('#c96d4d');coller(m,corps(31,9,8.8,mur,2,4.5,1.5,None,.3,'tuile',.4,br,None,2.7),0,0,-3.2);g=corps(8.5,10.6,10.6,mur,2,5.0,1.4,None,.4,'tuile',.55,br,None,2.6,trous=((-4,4),));F=faces(g,4.25,5.3)[0]
    porteg(F,0,.4,2.0,3.4,h_('#3f6f86'),br);baie(F,-2.2,5.8,1.2,2.3,.3,br,VERRE,1,1);baie(F,2.2,5.8,1.2,2.3,.3,br,VERRE,1,1);baie(F,0,5.8,1.2,2.3,.3,br,VERRE,1,1);mot(F,'ÉCOLE',0,4.5,.6,BLA,4,h_('#3f6f86'),.12);coller(m,g,0,0,-2.4);m.boite(-1.1,1.1,11,14.4,-1.2,.8,mur,.1);horloge(m,0,13.0,.83,.72);pyramide(m,0,-.2,1.1,14.4,2.4,ni.TUI,4,.3)
    for s in(-1,1):m.barre((s*2.0,1.4,7.6),(s*15.5,1.4,7.6),.05,FER,4);[m.barre((x,0,7.6),(x,1.6,7.6),.04,FER,4) for x in np.arange(2.2,15.6,.8)*s];m.boite(s*2-.3,s*2+.3,-1,2.2,7.3,7.9,mur,.05);mo.arbre(m,s*9,0,4.6,.85,np.random.default_rng(9+s))
    perron(m,3,2,2.9);return m,1890,0
LIEU={k:globals()[k] for k in 'gare_nice gare_sud russe massena westend mediterranee jetee prefecture gesu justice port_eglise morts garibaldi lycee mamac anglais cascade kiosque misericorde augustin hopital jeanne cinema magasin pompiers gazometre tram entrepot synagogue ecole2'.split()}
if __name__=='__main__':
    sys.path.insert(0,'/tmp');import r3,cv2;K=sys.argv[3:] or list(LIEU);R=[];L=[];n=int(sys.argv[2])
    for k in K:
        g,a,b=LIEU[k]();P,N,C,I=g.fin() if not isinstance(g,tuple) else g;C=C.copy();C[C[:,3]>.5]=(.96,.90,.78,1);i=r3.rendu(P,C[:,:3]*255,I,.45,.30,int(1800/n),int(1290/n)+40,N=N);cv2.putText(i,f'{k} {len(I)} h{P[:,1].max():.0f} {np.ptp(P[:,0]):.0f}x{np.ptp(P[:,2]):.0f}',(8,20),0,.5,(0,0,0),1,16);print(k,len(I),flush=True);L.append(i)
        if len(L)==n:R.append(np.hstack(L));L=[]
    if L:L+=[np.full_like(L[0],200)]*(n-len(L));R.append(np.hstack(L))
    cv2.imwrite(sys.argv[1],np.vstack(R))
