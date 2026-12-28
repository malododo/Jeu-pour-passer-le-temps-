# groupes 5 a 7 (1978-1998) : Saviem SG 220, Renault FR1 (11,995 m), Mercedes O 405, Heuliez GX 77 H, Renault Tracer, Van Hool A300, O 405 N, GX 317, GX 217, Citaro, GX 317 au gaz (reservoirs sur le toit)
from car import *;from bus3 import FB
FC=[(0,.94),(.03,.985),(.08,1.),(.17,1.),(.27,1.),(.33,1.),(.40,1.),(.58,1.),(.84,.985),(.89,.965),(.93,.91),(.965,.77),(.99,.50),(1.,.03)]
def phares(s,y0,y1,z0,z1,forme='rect',c2='#f0a03a'):
    for q in(1,-1):
        if forme=='rect':
            s.dev(1,y0,y1,min(q*z0,q*z1),max(q*z0,q*z1),.018,NO,.2,K=16,an=3);m=(z0*.38+z1*.62);s.dev(1,y0+.025,y1-.025,min(q*(z0+.02),q*m),max(q*(z0+.02),q*m),.032,PH,.25,K=16,an=3);s.dev(1,y0+.025,y1-.025,min(q*(m+.015),q*(z1-.015)),max(q*(m+.015),q*(z1-.015)),.032,c2,.25,K=12,an=2)
        elif forme=='rond':
            n=2 if z1-z0>.30 else 1
            for i in range(n):s.phare(1,(y0+y1)/2,q*(z0+(z1-z0)*(i+.5)/n),(y1-y0)/2-.01)
            s.dev(1,y1+.03,y1+.10,min(q*z0,q*z1),max(q*z0,q*z1),.02,c2,.3,K=12,an=2)
        else:# amande
            s.dev(1,y0,y1,min(q*z0,q*z1),max(q*z0,q*z1),.018,NO,.7,K=22,an=3);[s.phare(1,(y0+y1)/2,q*z,(y1-y0)/2-.035) for z in(z0+(z1-z0)*.32,z0+(z1-z0)*.70)]
def feux(s,y0,y1,z0=.95,z1=1.09):
    h=(y1-y0)/3
    for q in(1,-1):
        for i,c in enumerate((RO,'#f0a03a',RO)):s.dev(-1,y0+i*h+.01,y0+(i+1)*h-.01,min(q*z0,q*z1),max(q*z0,q*z1),.02,c,.25,K=12,an=2)
def ville(L,H,b,c1,c2,portes,axes,W=2.5,pb=(1.05,2.36),fy=(1.02,2.32),rec=.20,rp=.32,une=False,ph=('rect',.62,.82,.58,1.02),grille=(.62,.80,.48),toit=(),giro='#f4c542',jupe=None,bandeau=None,vert=False,nw=6,R=.48,moteur='gauche',pf=0,cadre=NO,yd=None,arc=None):
    co=[CH,c1,c1,c1,c2]+[c2]*9 if jupe is None else [CH,jupe,c1,c1,c2]+[c2]*9
    s=Car(L,W,H,b=b,F=FB if not pf else FC,coul=co,av=dict(rp=rp,ch=.10,p=rp+.10,rec=lambda y:rec*max(0,y-.28)+(.10*max(0,.28-y) if arc else 0)),ar=dict(rp=.22,ch=.09,p=.26,rec=lambda y:.05*y));m=s.m;s.pc=c1;h=L/2;w=W/2;yd=yd or b+.04
    P=sorted(portes);s.baies(-1,reg(-h+.35,h-1.45,nw,.08)+[(h-1.36,h-.62)],*fy,cadre=cadre)
    bo=[-h+.35]+[x for p in P for x in(p[0]-.10,p[1]+.10)]+[h-.6];V=[]
    for a,z in zip(bo[::2],bo[1::2]):
        if z-a>.5:n=max(1,round((z-a)/1.45));V+=reg(a,z,n,.08)
    s.baies(1,V,*fy,cadre=cadre)
    for p in P:s.porte(1,p[0],p[1],yd,fy[1]+.10,(.16,.10),ventaux=2 if p[1]-p[0]>1 else 1)
    s.dev(1,pb[0],pb[1],-w+.13,w-.13,.016,NO,.18)
    if une:s.dev(1,pb[0]+.06,pb[1]-.05,-w+.20,w-.20,.036,VI,.18)
    else:
        for q in(1,-1):s.dev(1,pb[0]+.06,pb[1]-.05,min(.02*q,q*(w-.20)),max(.02*q,q*(w-.20)),.036,VI,.18)
    s.essuie(pb[0]+.07,[(-.62,.18),(.30,.18)] if not une else [(-.75,.45),(.75,-.45)],.55);s.giro(1,pb[1]+.05,min(H-.17,pb[1]+.33),w-.36,t=giro);s.giro(-1,fy[1]+.06,fy[1]+.28,.40,t=giro)
    phares(s,*ph[1:],forme=ph[0])
    if grille:
        s.dev(1,grille[0],grille[1],-grille[2],grille[2],.014,NO,.15);[m.tige([s.pt_(1,y,z,.03) for z in(-grille[2]+.04,0,grille[2]-.04)],.010,A,5) for y in np.linspace(grille[0]+.05,grille[1]-.05,3)]
    s.pare(1,b+.11,NM if jupe is None else jupe);s.pare(-1,b+.11,NM if jupe is None else jupe);s.retro(2.2);s.glace(-1,1.45,fy[1],-w+.27,w-.27,r=.18);feux(s,.78,1.28,w-.30,w-.15)
    s.dev(-1,.64,1.24,-.62,.62,.012,c1,.1);[m.tige([s.pt_(-1,y,z,.02) for z in(-.55,0,.55)],.012,NO,5) for y in np.linspace(.74,1.14,6)]
    for i,x in enumerate(axes):s.essieu(x,R,double=i>0)
    for x,l,z,hh,c in toit:m.boite((x,H+hh/2-.05,0),(l,hh+.06,z),min(.12,hh*.45),c or c2,3)
    if bandeau:
        for y0,y1,c in bandeau:
            for q in(1,-1):
                a=[-h+.32]+[x for p in P for x in(p[0]-.06,p[1]+.06)]+[h-rp-.12] if q>0 else [-h+.32,h-rp-.12]
                for u,v in zip(a[::2],a[1::2]):
                    if v-u>.3:s.c.nappe(q,u,v,y0,y1,.007,c,r=.04,K=18)
    return s
def sg220():
    R1,W1='#b33a34','#f0ebdd';kw=dict(coul=[CH,R1,R1,R1]+[W1]*10,F=FB)
    a=Car(9.0,2.50,2.95,b=.36,xf=8.25,xb=-.75,av=dict(rp=.30,ch=.10,p=.38,rec=lambda y:.14*max(0,y-.30)),ar=dict(rp=.05,ch=.03,p=.10),**kw);a.pc=R1;fy=(1.10,2.30)
    a.baies(-1,reg(-.55,6.8,5,.10)+[(6.9,7.62)],*fy,cadre=NO);a.baies(1,[(-.50,1.0),(1.1,2.35),(3.75,5.05)],*fy,cadre=NO);a.porte(1,2.45,3.65,.40,2.42,(.18,.10));a.porte(1,6.42,7.66,.40,2.42,(.18,.10))
    a.dev(1,1.14,2.40,-1.12,1.12,.016,NO,.18);[a.dev(1,1.20,2.35,min(.02*q,1.05*q),max(.02*q,1.05*q),.036,VI,.18) for q in(1,-1)];a.essuie(1.21,[(-.62,.18),(.3,.18)],.55);a.giro(1,2.46,2.72,.86);a.dev(1,.62,.92,-1.06,1.06,.014,NO,.1)
    [a.phare(1,.77,q*z,.11) for q in(1,-1) for z in(.68,.93)];[a.m.tige([a.pt_(1,y,z,.03) for z in(-.5,0,.5)],.012,A,5) for y in(.70,.77,.84)];a.pare(1,.47,NM);a.retro(2.2);a.essieu(5.55,.49);a.essieu(.25,.49,double=True)
    b=Car(6.6,2.50,2.95,b=.36,xf=-1.75,xb=-8.35,av=dict(rp=.05,ch=.03,p=.10),ar=dict(rp=.24,ch=.10,p=.28,rec=lambda y:.05*y),**kw);b.pc=R1;b.baies(-1,reg(-8.05,-1.95,4,.10),*fy,cadre=NO);b.baies(1,[(-8.0,-6.6),(-5.05,-3.55),(-3.45,-1.95)],*fy,cadre=NO);b.porte(1,-6.48,-5.24,.40,2.42,(.18,.10))
    b.glace(-1,1.5,2.3,-.98,.98,r=.18);b.pare(-1,.47,NM);feux(b,.78,1.22,.93,1.08);b.essieu(-3.85,.49,double=True);S=[]
    for i,x in enumerate(np.linspace(-1.78,-.72,15)):
        k=.955 if i%2 else .885;p=[(.44,.9),(.56,1.),(2.35,1.),(2.72,.93),(2.86,.70),(2.88,0)];g=lambda y,j:y if j<2 else 1.4+(y-1.4)*(k+.04);S.append([(x,g(y,j),z*1.25*k) for j,(y,z) in enumerate(p)]+[(x,g(y,j),-z*1.25*k) for j,(y,z) in list(enumerate(p))[::-1][1:]])
    m=a.m;m.peau(np.array(S)[:, ::-1],'#4c5157');m.boite((-1.25,.46,0),(1.3,.16,1.6),.05,NM,1);P,C,I=b.m.fin();o=sum(len(x) for x in m.P);m.P.append(P);m.C.append(C);m.I.append(I+o);m.n+=len(P);return a
def fr1():
    BC='#eceae3';B1='#28527a';B2='#d99a3a';F=[(0,.92),(.03,.98),(.08,1.),(.17,1.),(.28,1.),(.32,1.),(.355,1.),(.58,1.),(.84,.985),(.89,.965),(.93,.91),(.965,.77),(.99,.50),(1.,.03)]
    s=Car(11.995,2.50,3.40,b=.34,F=F,coul=[CH,BC,BC,BC,B1,B2]+[BC]*8,av=dict(rp=.36,ch=.14,p=.46,rec=lambda y:.95*max(0,y-.30)**1.15),ar=dict(rp=.30,ch=.14,p=.38,rec=lambda y:.12*y));m=s.m;s.pc=BC
    X=reg(-5.45,3.85,6,.03);s.dev;[s.c.nappe(q,-5.55,3.95 if q<0 else 3.95,1.58,2.86,.008,NO,r=.05,K=22) for q in(1,-1)];s.baies(-1,X+[(3.98,4.72)],1.64,2.80,cadre=NO,e=.01,r=.12);s.baies(1,X[:2]+X[3:],1.64,2.80,cadre=NO,e=.01,r=.12);s.porte(1,4.02,4.90,.42,2.72,(1.0,.12),ventaux=1);s.porte(1,X[2][0]+.3,X[2][1]-.35,.42,2.84,(1.0,.12),ventaux=1)
    s.dev(1,1.28,2.92,-1.12,1.12,.016,NO,.18);s.dev(1,1.35,2.86,-1.05,1.05,.038,VI,.18);s.essuie(1.36,[(-.8,.5),(.8,-.5)],.6);phares(s,.74,.96,.54,1.04);s.dev(1,.76,.94,-.48,.48,.014,NO,.15);[m.tige([s.pt_(1,y,z,.03) for z in(-.44,0,.44)],.010,A,5) for y in(.81,.85,.89)]
    s.pare(1,.50,'#cfcdc6',h=.20);s.pare(-1,.50,'#cfcdc6',h=.20);feux(s,.80,1.24,.90,1.08);s.glace(-1,1.75,2.72,-.95,.95,r=.18);s.essieu(3.02-.2,.51);s.essieu(-3.15,.51,double=True);s.retro(2.3)
    for x in(-1.6,-.6,.4,1.4):s.c.trait(-1,[(x,y) for y in(.42,.75,1.08)],.007)
    m.boite((-.8,3.40,0),(2.8,.20,1.6),.09,BC,3);m.boite((2.6,3.38,0),(.8,.08,.8),.03,BC,2);return s
def tracer():
    BC='#f0ece0';V='#3f7d5a';J='#e0b040';F=[(0,.92),(.03,.98),(.08,1.),(.17,1.),(.30,1.),(.35,1.),(.40,1.),(.58,1.),(.84,.985),(.89,.965),(.93,.91),(.965,.77),(.99,.50),(1.,.03)]
    s=Car(12.0,2.50,3.10,b=.38,F=F,coul=[CH,V,V,V,J]+[BC]*9,av=dict(rp=.32,ch=.12,p=.42,rec=lambda y:.52*max(0,y-.32)),ar=dict(rp=.30,ch=.14,p=.38,rec=lambda y:.10*y));m=s.m;s.pc=V
    X=reg(-5.5,3.85,7,.08);s.baies(-1,X+[(3.95,4.95)],1.46,2.52,cadre=NO);s.baies(1,X[:3]+X[4:],1.46,2.52,cadre=NO);s.porte(1,4.12,5.02,.46,2.56,(.90,.10),ventaux=1);s.porte(1,X[3][0]+.02,X[3][1]-.02,.46,2.56,(.90,.10),ventaux=2)
    s.dev(1,1.24,2.60,-1.12,1.12,.016,NO,.18);s.dev(1,1.31,2.54,-1.05,1.05,.038,VI,.18);s.essuie(1.32,[(-.8,.5),(.8,-.5)],.55);s.giro(1,2.66,2.90,.62);phares(s,.80,1.0,.60,1.04);s.dev(1,.80,1.0,-.54,.54,.014,NO,.15);[m.tige([s.pt_(1,y,z,.03) for z in(-.5,0,.5)],.010,A,5) for y in(.85,.90,.95)]
    s.pare(1,.54,'#565c62');s.pare(-1,.54,'#565c62');feux(s,.84,1.24,.92,1.08);s.glace(-1,1.55,2.46,-.95,.95,r=.18);s.essieu(2.92,.50);s.essieu(-2.95,.50,double=True);s.retro(2.2);m.boite((-1.0,3.10,0),(1.8,.16,1.3),.07,BC,3);return s
B={
 'o405':lambda:ville(11.6,3.0,.34,'#e6e2d6','#f3f1ea',[(-.35,.95),(4.30,5.32)],(3.05,-2.75),une=True,pb=(1.04,2.40),ph=('rect',.62,.80,.60,1.03),grille=(.62,.80,.52),bandeau=[(.60,.94,'#2f6fb0')],giro='#f4c542',rec=.16,toit=[(-2.2,1.0,1.0,.10,None)]),
 'gx77':lambda:ville(9.2,2.85,.34,'#e0a83a','#f3efe2',[(-1.0,.2),(3.10,4.16)],(2.15,-2.35),W=2.30,nw=4,pb=(1.08,2.30),fy=(1.06,2.24),ph=('rond',.62,.82,.58,.78),grille=None,rec=.30,rp=.36,R=.44,une=True),
 'a300':lambda:ville(11.98,2.90,.26,'#6b3f8f','#f1eef4',[(-3.95,-2.85),(-.55,.75),(4.40,5.50)],(3.25,-1.95),pb=(.86,2.32),fy=(1.10,2.26),une=True,ph=('rond',.52,.70,.62,1.04),grille=None,rec=.30,rp=.42,R=.47,pf=1,toit=[(-3.4,3.0,1.7,.20,None)]),
 'o405n':lambda:ville(11.8,2.92,.26,'#eceae2','#f3f1ea',[(-.35,.95),(4.40,5.42)],(3.15,-2.75),pb=(.90,2.38),fy=(1.10,2.30),une=True,ph=('rect',.54,.72,.60,1.03),grille=(.54,.72,.52),bandeau=[(.50,.86,'#c23b3b')],rec=.16,R=.47,pf=1,toit=[(-3.6,2.0,1.5,.16,None)]),
 'gx317':lambda:ville(11.99,2.95,.26,'#2f8f8a','#f0f2ef',[(-.35,.95),(4.35,5.48)],(3.20,-2.85),pb=(.84,2.36),fy=(1.10,2.28),une=True,ph=('amande',.52,.74,.56,1.04),grille=None,rec=.42,rp=.46,R=.47,pf=1,toit=[(-3.2,2.2,1.6,.18,None)]),
 'gx217':lambda:ville(11.99,2.98,.26,'#d9622f','#f3f0ea',[(-4.05,-2.95+.1),(-.35,.95),(4.35,5.48)],(3.20,-1.85),pb=(.84,2.36),fy=(1.10,2.28),une=True,ph=('amande',.52,.74,.56,1.04),grille=(.46,.52,.40) and None,rec=.42,rp=.46,R=.47,pf=1,bandeau=[(.80,.90,'#f4c542')],toit=[(2.0,1.6,1.4,.14,None)]),
 'citaro':lambda:ville(11.95,3.01,.26,'#d5d9dc','#eef0f1',[(-4.05,-2.85),(-.55,.75),(4.40,5.55)],(3.30,-1.95),pb=(.78,2.44),fy=(1.10,2.32),une=True,ph=('amande',.48,.72,.54,1.08),grille=(.50,.62,.30),rec=.34,rp=.52,R=.47,pf=1,bandeau=[(.40,.80,'#2f6fb0')],toit=[(-3.6,2.4,1.7,.20,None),(2.6,1.8,1.6,.16,None)]),
 'gx317g':lambda:gaz(),'sg220':sg220,'fr1':fr1,'tracer':tracer}
def gaz():
    s=ville(11.99,2.95,.26,'#4f9a4a','#f1f3ec',[(-1.05,.25),(4.35,5.48)],(3.20,-2.85),pb=(.84,2.36),fy=(1.10,2.28),une=True,ph=('amande',.52,.74,.56,1.04),grille=None,rec=.42,rp=.46,R=.47,pf=1);m=s.m
    # sept bouteilles couchees sous un carter a ouies
    for i in range(7):
        z=(i-3)*.285;q=[(-1.55,.03),(-1.50,.09),(-1.38,.125),(1.38,.125),(1.50,.09),(1.55,.03)];m.tour((1.5,3.06-.012*abs(i-3),z),'x',q,'#dfe3df',14)
    for x in(.35,1.5,2.65):m.boite((x,3.02,0),(.10,.34,2.16),.03,'#7d848a',2)
    for z in(-1.09,1.09):m.boite((1.5,3.02,z),(3.4,.22,.07),.03,'#4f9a4a',2)
    m.boite((-3.4,2.98,0),(2.0,.18,1.5),.07,'#f1f3ec',3);return s
if __name__=='__main__':
    for n,f in B.items():
        if len(sys.argv)<2 or n in sys.argv[1:]:f().fin('/tmp/b-%s.npz'%n,n)
