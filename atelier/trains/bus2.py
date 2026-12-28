# groupe 2 : TN4 et TN4H (bus1.py), Citroen 23 en car (1935), Renault R4190 (1949). Longueurs estimees (TN6 : 9,50 x 2,41 x 2,97 m)
from car import *;import bus1
def citroen():
    BL='#2f5f8a';CR='#efe6cc';s=Car(4.75,2.12,2.55,b=.58,coul=[CH,BL,BL,BL,BL,CR,CR,CR,CR,CR,CR,CR,CR,CR],xf=1.45,xb=-3.30,av=dict(rp=.22,ch=.16,p=.30,rec=lambda y:.55*max(0,y-.42)),ar=dict(rp=.55,ch=.35,p=.75,rec=lambda y:.10*y));m=s.m;s.pc=BL
    X=reg(-2.62,.98,4,.12)
    for q in(1,-1):
        s.baies(q,X if q<0 else X[:-1],1.47,2.13)
    s.porte(1,X[-1][0]+.05,X[-1][1],.72,2.16,(.70,.08),ventaux=1);s.jonc(1.36,x0=-2.6,tour=False)
    s.glace(-1,1.52,2.10,-.62,-.06);s.glace(-1,1.52,2.10,.06,.62);s.glace(1,1.52,2.12,-.86,-.04);s.glace(1,1.52,2.12,.04,.86)
    # capot Citroen : calandre bombee inclinee, capot long
    def pc(x):e=np.clip((3.02-x)/1.65,0,1);f=np.sqrt(1-(1-min(1,e*3.2))**2);t=1.14+.20*e;ww=(.30+.10*f)+.17*e;return np.c_[[(.58,ww),(.80,ww),(t-.24,ww*.99),(t-.10,ww*.88),(t-.02,ww*.60),(t+.005,.02)],[x-.02*0+0*e]*6]-np.array([[0,0,k*.16*(1-min(1,e*3))] for k in(0,.2,.55,.8,1,1)])
    Caisse(m,3.02-1.65*np.r_[0,.01,.03,.07,.13,.22,.32,.6,1][::-1],pc,[BL]*6)
    for z in np.linspace(-.24,.24,7):m.tige([(3.05,.66,z),(3.04,.86,z),(2.99,1.02,z),(2.95,1.08-.25*z*z,z*.95)],.014,A,5)
    G=[(3.035,.62,-.32),(3.03,.86,-.33),(2.96,1.06,-.27),(2.90,1.13,0),(2.96,1.06,.27),(3.03,.86,.33),(3.035,.62,.32)];m.tige(G,.03,A,7)
    for q in(1,-1):
        aile(m,2.35,.40,q*.84,q,1.35,.52,'#23486a',l=.21);m.boite((.95,.50,q*.86),(1.0,.05,.36),.02,CH,1)
        for x in np.linspace(1.70,2.45,6):m.boite((x,.90,q*(pc(x)[1,1]+.008)),(.03,.22,.02),.008,NO,1)
        m.tour((2.86,.98,q*.58),'x',[(-.20,.04),(-.13,.11),(0,.15),(.03,.155),(.04,.13)],A,18);m.tour((2.89,.98,q*.58),'x',[(0,.13),(.035,.07)],PH,14);m.tige([(2.82,.74,q*.42),(2.82,.84,q*.58)],.025,A,6)
        aile(m,-1.85,.40,q*.93,q,-2.65,.50,'#23486a',l=.13)
        m.tour((s.face(-1,.95,.75)-.01,.95,q*.75),'x',[(-.05,.04),(-.03,.06),(.02,.06)],RO,10)
    m.tige([(3.08,.50,-.80),(3.16,.50,-.5),(3.18,.50,.5),(3.08,.50,.80)],.045,A,8);m.boite((0,.52,0),(5.6,.14,.80),.04,CH,1)
    s.essieu(2.35,.40,arche=False,cj='#e8dfc4');s.essieu(-1.85,.40,double=True,cj='#e8dfc4',arche=False);s.galerie(-2.5,.55);s.echelle(.55,.85);s.giro(1,2.24,2.40,.42);return s
def r4190():
    RG='#b8402f';CR='#efe6cc';s=Car(9.6,2.48,2.95,b=.48,coul=[CH,RG,RG,RG,RG,CR,CR,CR,CR,CR,CR,CR,CR,CR],av=dict(rp=.62,ch=.34,p=.75,rec=lambda y:.42*max(0,y-.40)),ar=dict(rp=.62,ch=.34,p=.80,rec=lambda y:.22*max(0,y-.3)));m=s.m;s.pc=RG
    X=reg(-3.95,3.05,7,.11)
    for q in(1,-1):s.baies(q,X if q<0 else X[1:],1.58,2.32);s.baies(q,[(3.20,3.86)] if q<0 else [],1.58,2.32)
    s.porte(1,3.16,3.94,.62,2.36,(.80,.10),ventaux=1);s.porte(1,X[0][0]+.05,X[0][1]-.05,.62,2.36,(.80,.10),ventaux=1);s.jonc(1.44);s.jonc(.80,r=.018)
    s.glace(1,1.62,2.34,-.98,-.03);s.glace(1,1.62,2.34,.03,.98);s.essuie(1.66,[(-.55,.18),(.25,.18)]);s.glace(-1,1.66,2.24,-.90,-.04);s.glace(-1,1.66,2.24,.04,.90)
    # calandre ovale a barres
    s.dev(1,.72,1.22,-.52,.52,.014,NO,.45)
    for y in np.linspace(.80,1.14,5):l=.50*np.sqrt(1-((y-.97)/.27)**2);m.tige([(s.face(1,y,z)+.03,y,z) for z in np.linspace(-l,l,5)],.017,A,6)
    m.tige([(s.face(1,.97+.26*np.sin(t),.54*np.cos(t))+.025,.97+.26*np.sign(np.sin(t))*abs(np.sin(t))**.6,.54*np.sign(np.cos(t))*abs(np.cos(t))**.6) for t in np.linspace(0,2*np.pi,25)],.024,A,6)
    for q in(1,-1):s.phare(1,.98,q*.82,.135);s.phare(1,.70,q*.80,.075,'#f0a03a');s.phare(-1,.88,q*.92,.07,RO);s.phare(-1,1.06,q*.92,.05,'#f0a03a')
    s.pare(1,.52,A);s.pare(-1,.54,A);s.essieu(2.38,.48);s.essieu(-2.20,.48,double=True);s.retro(2.2);s.galerie(-3.7,1.2);s.echelle(.62,.85);s.giro(1,2.50,2.68,.55);return s
if __name__=='__main__':
    for n in('tn4','tn4h'):m,b=bus1.modele(n);P,C,I=m.fin();print(n,m.tri(),np.ptp(P,0).round(2));np.savez('/tmp/b-%s.npz'%n,P=P,C=C,I=I)
    citroen().fin('/tmp/b-c23.npz','c23');r4190().fin('/tmp/b-r4190.npz','r4190')
