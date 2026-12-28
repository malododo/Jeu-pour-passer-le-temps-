# groupes 3 et 4 : Setra S8, Chausson AP 52 et APH, Saviem S45 ; Berliet PCM (11 x 2,50 x 2,97), O 305, O 305 G (17,335 x 2,50), Setra S 215 HD
from car import *
def anneau(s,q,cy,cz,ry,rz,r,c,off=.02,p=.7,n=25):s.m.tige([(s.face(q,cy+ry*np.sign(np.sin(t))*abs(np.sin(t))**p,cz+rz*np.sign(np.cos(t))*abs(np.cos(t))**p)+q*off,cy+ry*np.sign(np.sin(t))*abs(np.sin(t))**p,cz+rz*np.sign(np.cos(t))*abs(np.cos(t))**p) for t in np.linspace(0,2*np.pi,n)],r,c,6)
def setra8():
    BC='#ece4d0';BL='#3b6f9e';s=Car(9.7,2.45,2.80,b=.42,coul=[CH,BL,BL,BL,BL,BC,BC,BC,BC,BC,BC,BC,BC,BC],av=dict(rp=.80,ch=.46,p=1.0,rec=lambda y:.45*max(0,y-.38)),ar=dict(rp=.80,ch=.62,p=1.35,rec=lambda y:.55*max(0,y-.30)));s.pc=BL
    X=reg(-3.55,2.55,7,.10)
    for q in(1,-1):s.baies(q,X,1.42,2.10);s.baies(q,[(2.68,3.62)] if q<0 else [],1.42,2.10);[s.c.vitre(q,a+.06,b-.06,2.28,2.44,cadre=BC,e=.02) for a,b in X]
    s.porte(1,2.92,3.68,.52,2.14,(.86,.09),ventaux=1);s.jonc(1.30);s.jonc(1.20,r=.01);s.jonc(.62)
    for k in(-1,1):s.glace(1,1.46,2.14,min(.04*k,1.0*k),max(.04*k,1.0*k))
    s.essuie(1.50,[(-.6,.2),(.2,.2)]);s.dev(1,.74,.98,-.62,.62,.014,NO,.4)
    for y in(.79,.86,.93):s.m.tige([(s.face(1,y,z)+.03,y,z) for z in np.linspace(-.56,.56,7)],.012,A,5)
    anneau(s,1,.86,0,.14,.66,.02,A)
    for q in(1,-1):s.phare(1,.90,q*.90,.13);s.phare(-1,.95,q*.86,.07,RO);s.phare(-1,.80,q*.86,.05,'#f0a03a')
    s.glace(-1,1.52,2.02,-.72,-.03);s.glace(-1,1.52,2.02,.03,.72)
    for y in np.linspace(.76,1.14,6):s.m.tige([(s.face(-1,y,z)-.01,y,z) for z in np.linspace(-.5,.5,5)],.014,NO,5)
    s.pare(1,.50);s.pare(-1,.50);s.essieu(1.95,.48);s.essieu(-2.35,.48,double=True);s.retro(2.0);return s
def chausson(paris=False):
    if paris:B1,B2='#2f6b4c','#f0e6c4'
    else:B1,B2='#c9512f','#efe6cc'
    F=[(0,.90),(.03,.97),(.10,.995),(.22,1.),(.30,1.),(.345,1.),(.48,1.),(.62,.995),(.80,.97),(.86,.945),(.91,.88),(.955,.74),(.985,.48),(1.,.03)]
    s=Car(9.75,2.48,2.90,b=.40,F=F,coul=[CH,B1,B1,B1,B1,B2,B2,B2,B2,B2,B2,B2,B2,B2],xf=4.75,xb=-5.0,av=dict(rp=.72,ch=.40,p=.90,rec=lambda y:.45*max(0,y-.36)),ar=dict(rp=.72,ch=.48,p=1.0,rec=lambda y:.40*max(0,y-.3)));m=s.m;s.pc=B1
    X=reg(-4.05,2.75,7,.11)
    if paris:
        s.baies(-1,X+[(2.88,3.62)],1.38,2.18);s.baies(1,X[1:3]+X[4:],1.38,2.18);s.porte(1,X[0][0]-.05,X[0][1]+.0,.50,2.24,(.70,.10));s.porte(1,X[3][0]-.10,X[3][1]+.10,.50,2.24,(.70,.10));s.porte(1,3.0,3.72,.50,2.24,(.70,.10),ventaux=1)
        for q in(1,-1):[s.c.vitre(q,a+.1,b-.1,2.32,2.44,cadre=B2,e=.01,c='#d9d2bd') for a,b in X[1:3]]
    else:
        s.baies(-1,X+[(2.88,3.62)],1.38,2.18);s.baies(1,X[1:],1.38,2.18);s.porte(1,X[0][0]+.08,X[0][1]-.05,.50,2.24,(.86,.10),ventaux=1);s.porte(1,3.0,3.72,.50,2.24,(.86,.10),ventaux=1);s.galerie(-4.0,.8);s.echelle(.55,.8)
    s.jonc(1.24);s.jonc(.62)
    for k in(-1,1):s.glace(1,1.44,2.18,min(.035*k,1.02*k),max(.035*k,1.02*k))
    s.essuie(1.48,[(-.6,.2),(.2,.2)]);s.giro(1,2.34,2.54,.62 if paris else .5,t='#efe3bd' if paris else '#f4c542')
    # le nez de cochon : groin bombe, large grille ovale a barres
    cy,cz=.92,0;n=30;t=np.linspace(0,2*np.pi,n,endpoint=False);rr=[(0,.62,.40),(.12,.60,.385),(.24,.55,.35),(.32,.48,.30),(.355,.42,.255)];S=[]
    for d,rz,ry in rr:S.append([((s.face(1,min(cy+ry*np.sin(a),1.36),rz*np.cos(a)) if d==0 else 4.75+d)-(.05 if d==0 else 0),cy+ry*np.sign(np.sin(a))*abs(np.sin(a))**.8,rz*np.sign(np.cos(a))*abs(np.cos(a))**.8) for a in t])
    m.peau(np.array(S)[:, ::-1] if 0 else np.array(S),B1)
    x=4.75+.362;G=[(x,cy+.235*np.sign(np.sin(a))*abs(np.sin(a))**.8,.40*np.sign(np.cos(a))*abs(np.cos(a))**.8) for a in t]+[(x,cy,0)];m.add(G,[(i,(i+1)%n,n) for i in range(n)],NO)
    for y in np.linspace(cy-.17,cy+.17,6):l=.39*np.sqrt(1-((y-cy)/.25)**2);m.tige([(x+.012,y,-l),(x+.02,y,0),(x+.012,y,l)],.013,A,6)
    m.tige([(x+.006,cy+.245*np.sign(np.sin(a))*abs(np.sin(a))**.8,.41*np.sign(np.cos(a))*abs(np.cos(a))**.8) for a in np.linspace(0,2*np.pi,31)],.022,A,6);m.tour((x+.0,cy,0),'x',[(0,.07),(.04,.065),(.055,.03)],A,14) if 0 else None
    for q in(1,-1):s.phare(1,.86,q*.86,.125);s.phare(1,1.08,q*.93,.05,'#f0a03a');s.phare(-1,.95,q*.88,.07,RO);s.phare(-1,.80,q*.88,.05,'#f0a03a')
    s.glace(-1,1.46,2.06,-.80,-.03);s.glace(-1,1.46,2.06,.03,.80);s.pare(-1,.48);s.pare(1,.47,h=.13)
    s.essieu(1.95,.48);s.essieu(-2.55,.48,double=True);s.retro(2.1);return s
def s45():
    BC='#efe9da';OR='#d9772f';F=[(0,.92),(.03,.98),(.10,1.),(.22,1.),(.30,1.),(.355,1.),(.48,1.),(.62,.995),(.80,.975),(.86,.955),(.91,.90),(.955,.76),(.985,.50),(1.,.03)]
    s=Car(9.45,2.50,2.98,b=.46,F=F,coul=[CH,OR,OR,OR,OR,BC,BC,BC,BC,BC,BC,BC,BC,BC],av=dict(rp=.38,ch=.16,p=.45,rec=lambda y:.30*max(0,y-.38)),ar=dict(rp=.38,ch=.18,p=.45,rec=lambda y:.14*max(0,y-.3)));m=s.m;s.pc=OR
    X=reg(-4.25,3.05,6,.12);s.baies(-1,X+[(3.18,4.02)],1.50,2.36);s.baies(1,X[1:],1.50,2.36);s.porte(1,X[0][0]+.12,X[0][1]-.16,.58,2.42,(.84,.12),ventaux=1);s.porte(1,3.24,4.02,.58,2.42,(.84,.12),ventaux=1)
    s.jonc(1.36);s.jonc(.74);s.glace(1,1.52,2.36,-1.06,-.03);s.glace(1,1.52,2.36,.03,1.06);s.essuie(1.56,[(-.6,.2),(.2,.2)]);s.giro(1,2.50,2.70,.55)
    s.dev(1,.80,1.20,-.62,.62,.014,NO,.2)
    for y in np.linspace(.87,1.13,4):m.tige([(s.face(1,y,z)+.025,y,z) for z in(-.58,0,.58)],.014,A,5)
    for q in(1,-1):
        s.phare(1,.98,q*.86,.125);s.phare(1,1.22,q*.95,.05,'#f0a03a');s.phare(-1,1.05,q*.95,.07,RO);s.phare(-1,.88,q*.95,.055,'#f0a03a');s.phare(-1,2.62,q*.62,.06,'#f0a03a');s.phare(1,2.60,q*.92,.06,'#f0a03a')
    # panneau transport d'enfants (ecolier, sans texte)
    s.dev(-1,.74,1.18,-.72,-.28,.02,'#f4c542',.12);s.dev(-1,.79,1.13,-.67,-.33,.03,NO,.12);m.tour((s.face(-1,1.02,-.56)-.04,1.03,-.56),'x',[(-.01,.035),(.01,.035)],'#f4c542',10);m.tour((s.face(-1,1.0,-.43)-.04,1.00,-.43),'x',[(-.01,.03),(.01,.03)],'#f4c542',10);s.dev(-1,.83,.98,-.61,-.51,.04,'#f4c542',.4,K=10,an=2);s.dev(-1,.83,.96,-.475,-.385,.04,'#f4c542',.4,K=10,an=2)
    s.glace(-1,1.56,2.30,-.92,-.03);s.glace(-1,1.56,2.30,.03,.92);s.pare(1,.56,'#d9d5c8');s.pare(-1,.56,'#d9d5c8');s.essieu(2.42,.49);s.essieu(-2.15,.49,double=True);s.retro(2.2);s.galerie(-3.4,.6,bag=False);return s
FB=[(0,.95),(.03,.99),(.10,1.),(.20,1.),(.27,1.),(.33,1.),(.48,1.),(.62,1.),(.80,.99),(.86,.975),(.91,.93),(.955,.80),(.985,.53),(1.,.03)]
def pcm():
    V='#3b7d5c';CR='#efe8d2';s=Car(11.0,2.50,2.97,b=.34,F=FB,coul=[CH,V,V,V,V,CR,CR,CR,CR,CR,CR,CR,CR,CR],av=dict(rp=.34,ch=.10,p=.42,rec=lambda y:.16*max(0,.30-y)+.10*max(0,y-.33)),ar=dict(rp=.24,ch=.10,p=.28,rec=lambda y:.05*y));m=s.m;s.pc=A
    # fenetres hautes, portes avant et milieu
    s.baies(-1,reg(-5.05,4.05,6,.10)+[(4.12,4.92)],1.06,2.40,cadre=NO);s.baies(1,[(-5.0,-3.55),(-3.45,-2.0),(-1.9,-.45),(1.10,2.05),(2.15,3.55)],1.06,2.40,cadre=NO);s.porte(1,-.32,.98,.38,2.46,(.30,.10),ventaux=2);s.porte(1,3.72,4.95,.38,2.46,(.30,.10),ventaux=2)
    # pare-brise creux "cylindro-cyclique" en deux parties, bandeau de destination
    s.dev(1,1.12,2.44,-1.12,1.12,.014,NO,.18);s.dev(1,1.18,2.38,-1.06,-.02,.030,VI,.18);s.dev(1,1.18,2.38,.02,1.06,.030,VI,.18);s.essuie(1.20,[(-.62,.15),(.35,.15)],.6);s.giro(1,2.50,2.76,.80,t='#efe3bd');s.jonc(1.00,r=.012)
    s.dev(1,.62,.82,-.42,.42,.012,NO,.2)
    for q in(1,-1):
        for z in(.68,.92):s.phare(1,.72,q*z,.10)
        s.phare(1,.93,q*1.02,.045,'#f0a03a');s.phare(-1,.86,q*1.02,.07,RO);s.phare(-1,1.03,q*1.02,.055,'#f0a03a')
        s.bande(-4.9,-3.4,.58,.82,NO) if q<0 else None
    s.glace(-1,1.40,2.38,-.98,.98,r=.18);s.giro(-1,2.46,2.68,.42,t='#efe3bd');s.pare(1,.46,NM);s.pare(-1,.46,NM);s.essieu(2.86,.50);s.essieu(-2.72,.50,double=True);s.retro(2.2);m.boite((-3.4,2.98,0),(1.4,.10,1.1),.04,CR,2);return s
def o305(art=False):
    W1,O='#f1eee4','#d9672b';L=11.1;s=Car(L,2.50,2.95,b=.34,F=FB,coul=[CH,O,O,O,W1,W1,W1,W1,W1,W1,W1,W1,W1,W1],av=dict(rp=.30,ch=.09,p=.38,rec=lambda y:.22*max(0,y-.30)),ar=dict(rp=.22,ch=.09,p=.26,rec=lambda y:.06*y)) if not art else Car(9.45,2.50,2.95,b=.34,F=FB,coul=[CH,O,O,O,W1,W1,W1,W1,W1,W1,W1,W1,W1,W1],xf=8.667,xb=-.75,av=dict(rp=.30,ch=.09,p=.38,rec=lambda y:.22*max(0,y-.30)),ar=dict(rp=.05,ch=.03,p=.10))
    m=s.m;s.pc=O;o=s.xf-5.55
    def avant(s,o):
        s.dev(1,1.10,2.40,-1.10,1.10,.012,NO,.2);s.dev(1,1.16,2.34,-1.04,-.02,.030,VI,.2);s.dev(1,1.16,2.34,.02,1.04,.030,VI,.2);s.essuie(1.18,[(-.62,.15),(.35,.15)],.6);s.giro(1,2.47,2.74,.92)
        s.dev(1,.60,.84,-.50,.50,.012,NO,.15);[s.m.tige([(s.face(1,y,z)+.02,y,z) for z in(-.46,0,.46)],.010,A,5) for y in(.66,.72,.78)]
        for q in(1,-1):s.dev(1,.62,.82,min(q*.60,q*.98),max(q*.60,q*.98),.02,A,.2,K=14,an=2);s.dev(1,.645,.795,min(q*.625,q*.86),max(q*.625,q*.86),.032,PH,.2,K=14,an=2);s.dev(1,.645,.795,min(q*.88,q*.96),max(q*.88,q*.96),.032,'#f0a03a',.2,K=10,an=2)
        s.pare(1,.44,NM);s.retro(2.2)
    def arriere(s):
        s.glace(-1,1.55,2.32,-.98,.98,r=.18);s.pare(-1,.44,NM);s.dev(-1,.62,1.30,-.80,.80,.010,O,.1);[s.m.tige([(s.face(-1,y,z)-.02,y,z) for z in(-.72,0,.72)],.012,NO,5) for y in np.linspace(.74,1.18,7)]
        for q in(1,-1):s.dev(-1,.80,1.30,min(q*.92,q*1.08),max(q*.92,q*1.08),.02,RO,.15,K=12,an=2)
        s.giro(-1,2.44,2.68,.42)
    if not art:
        s.baies(-1,reg(-5.2,4.05,6,.09)+[(4.14,4.98)],1.06,2.32,cadre=NO);s.baies(1,[(-5.15,-3.65),(-3.56,-2.05),(-1.96,-.45),(1.05,2.05),(2.14,3.55)],1.06,2.32,cadre=NO);s.porte(1,-.34,.94,.38,2.42,(.18,.10));s.porte(1,3.72,4.98,.38,2.42,(.18,.10));avant(s,0);arriere(s);s.essieu(2.75,.50);s.essieu(-2.85,.50,double=True);s.jonc(.99,r=.012)
        for x in(-2.4,1.4):m.boite((x,2.96,0),(.9,.10,.8),.04,W1,2)
        return s
    a=s;a.baies(-1,reg(-.55,7.17,5,.09)+[(7.26,8.10)],1.06,2.32,cadre=NO);a.baies(1,[(-.50,.95),(1.04,2.10),(3.50,5.0),(5.09,6.68)],1.06,2.32,cadre=NO);a.porte(1,2.22,3.40,.38,2.42,(.18,.10));a.porte(1,6.84,8.10,.38,2.42,(.18,.10));avant(a,o);a.essieu(5.87,.50);a.essieu(.27,.50,double=True);a.jonc(.99,r=.012)
    b=Car(6.9,2.50,2.95,b=.34,F=FB,coul=[CH,O,O,O,W1,W1,W1,W1,W1,W1,W1,W1,W1,W1],xf=-1.75,xb=-8.668,av=dict(rp=.05,ch=.03,p=.10),ar=dict(rp=.22,ch=.09,p=.26,rec=lambda y:.06*y));b.pc=O
    b.baies(-1,reg(-8.40,-1.95,4,.09),1.06,2.32,cadre=NO);b.baies(1,[(-8.35,-6.95),(-5.62,-3.30)],1.06,2.32,cadre=NO);b.porte(1,-6.82,-5.74+.02,.38,2.42,(.18,.10));b.porte(1,-3.18,-2.0,.38,2.42,(.18,.10));arriere(b);b.essieu(-4.45,.50,double=True);b.jonc(.99,r=.012,tour=False)
    # soufflet a plis
    S=[]
    for i,x in enumerate(np.linspace(-1.78,-.72,17)):
        k=.955 if i%2 else .885;p=np.array([(.42,.9),(.55,1.),(2.35,1.),(2.72,.93),(2.86,.70),(2.88,0)]);S.append([(x,y if j<2 else 1.4+(y-1.4)*(k+.04),z*1.25*k) for j,(y,z) in enumerate(p)]+[(x,y if j<2 else 1.4+(y-1.4)*(k+.04),-z*1.25*k) for j,(y,z) in list(enumerate(p))[::-1][1:]])
    m.peau(np.array(S)[:, ::-1],'#4c5157');m.boite((-1.25,.44,0),(1.3,.16,1.6),.05,NM,1)
    n=m;P,C,I=b.m.fin();n.P.append(P);n.C.append(C);n.I.append(I+sum(len(x) for x in n.P[:-1]));n.n+=len(P);return s
def s215():
    BC='#f0ece0';BO='#a33a3a';GR='#d99a3a';F=[(0,.92),(.03,.98),(.08,1.),(.17,1.),(.30,1.),(.36,1.),(.42,1.),(.58,1.),(.84,.985),(.89,.965),(.93,.91),(.965,.77),(.99,.50),(1.,.03)]
    s=Car(12.0,2.50,3.30,b=.36,F=F,coul=[CH,BC,BC,BC,BO,GR,BC,BC,BC,BC,BC,BC,BC,BC],av=dict(rp=.42,ch=.16,p=.50,rec=lambda y:.62*max(0,y-.34)),ar=dict(rp=.34,ch=.18,p=.42,rec=lambda y:.16*max(0,y-.3)));m=s.m;s.pc=BC
    X=reg(-5.35,4.05,6,.07);s.baies(-1,X+[(4.14,4.98)],1.62,2.72,cadre=NO,);s.baies(1,X[:3]+X[4:],1.62,2.72,cadre=NO);s.porte(1,4.18,5.05,.44,2.74,(1.00,.12),ventaux=1);s.porte(1,X[3][0]+.25,X[3][1]-.35,.44,2.74,(1.00,.12),ventaux=1)
    s.dev(1,1.36,2.78,-1.10,1.10,.012,NO,.2);s.dev(1,1.43,2.72,-1.03,-.02,.030,VI,.2);s.dev(1,1.43,2.72,.02,1.03,.030,VI,.2);s.essuie(1.45,[(-.65,.2),(.3,.2)],.62)
    s.dev(1,.72,1.00,-.62,.62,.012,NO,.15);[m.tige([(s.face(1,y,z)+.02,y,z) for z in(-.58,0,.58)],.010,A,5) for y in(.79,.86,.93)]
    for q in(1,-1):
        s.dev(1,.72,1.00,min(q*.68,q*1.04),max(q*.68,q*1.04),.02,A,.2,K=14,an=2);s.phare(1,.86,q*.80,.09);s.phare(1,.86,q*.965,.055,'#f0a03a');s.dev(-1,.86,1.16,min(q*.72,q*1.06),max(q*.72,q*1.06),.02,RO,.2,K=14,an=2);s.bande(-1.8,1.9,.50,1.02,'#dcd7c8',.006) if 0 else None
        for x in(-1.0,.0,1.0) if q<0 else():s.c.trait(q,[(x,y) for y in(.48,.75,1.02)],.007)
    s.glace(-1,1.70,2.62,-.98,.98,r=.2);s.pare(1,.52,'#d5cfbe',h=.20);s.pare(-1,.52,'#d5cfbe',h=.20);s.essieu(2.95,.52);s.essieu(-2.95,.52,double=True);s.retro(2.25);m.boite((-.6,3.28,0),(2.6,.14,1.5),.06,BC,2);m.boite((3.0,3.28,0),(.8,.08,.8),.03,BC,2)
    [m.tige([(s.face(-1,y,z)-.015,y,z) for z in(-.55,0,.55)],.012,NO,5) for y in np.linspace(.70,1.16,7)];return s
if __name__=='__main__':
    for n,f in(('s8',setra8),('ap52',chausson),('aph',lambda:chausson(True)),('s45',s45),('pcm',pcm),('o305',o305),('o305g',lambda:o305(True)),('s215',s215)):
        if len(sys.argv)<2 or n in sys.argv[1:]:f().fin('/tmp/b-%s.npz'%n,n)
