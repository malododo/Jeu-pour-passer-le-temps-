# carnaval de Nice (chars fleuris selon l'epoque, geants) et Grand Prix de Monaco (tribune, bottes de paille, voitures), a valider en image
from elec import *
from bus1 import roue_pneu
from car import *
PAL=['#e2483d','#f4b63f','#f08bb0','#7fb6e0','#f7f0de','#8fbf5a','#9a6cc0']
def fleurs(m,pts,r=.10,seed=1,pal=PAL):
    q=np.random.RandomState(seed)
    for i,(x,y,z) in enumerate(pts):
        c=pal[q.randint(len(pal))];R=r*q.uniform(.8,1.25);m.tour((x,y,z),'y',[(-R*.55,R*.5),(-R*.1,R),(R*.35,R*.8),(R*.6,R*.3)],c,7)
def plateau(m,L,W,y,seed,c='#e2483d'):
    m.boite((0,y,0),(L,.22,W),.08,'#f7f0de',2)
    # jupe a festons et guirlande de fleurs
    for s in(1,-1):
        n_=round(L/.62);e_=L/n_
        for i in range(n_):
            x=-L/2+e_*(i+.5);t=np.linspace(0,np.pi,9);Q=[(x-e_/2,y)]+[(x-e_/2*np.cos(a),y-.34-.22*np.sin(a)) for a in t]+[(x+e_/2,y)];z=s*(W/2-.02);m.plaque(Q,min(z,z+s*.05),max(z,z+s*.05),PAL[(i+(0 if s>0 else 3))%2*1] if 0 else (c if i%2 else '#f4b63f'),.012)
        fleurs(m,[(x,y+.12,s*(W/2-.02)) for x in np.arange(-L/2+.1,L/2,.24)],.13,seed+(s>0))
    for e in(1,-1):
        n_=round(W/.62);e_=W/n_
        for i in range(n_):
            z=-W/2+e_*(i+.5);co=c if i%2 else '#f4b63f';m.boite((e*(L/2-.0),y-.20,z),(.05,.34,e_-.005),.015,co,1);m.tour((e*(L/2-.0),y-.34,z),'x',[(-.024,e_*.47),(-.02,e_/2-.003),(.02,e_/2-.003),(.024,e_*.47)],co,20)
        fleurs(m,[(e*(L/2-.02),y+.12,z) for z in np.arange(-W/2+.1,W/2,.24)],.13,seed+7)
def boule(m,o,r,c,k=20,e=(1,1,1)):
    t=np.linspace(-np.pi/2,np.pi/2,11);P=[];n=k
    for a in t:
        for b in np.linspace(0,2*np.pi,n,endpoint=False):P.append((o[0]+r*e[0]*np.cos(a)*np.cos(b),o[1]+r*e[1]*np.sin(a),o[2]+r*e[2]*np.cos(a)*np.sin(b)))
    I=[]
    for i in range(len(t)-1):
        for j in range(n):h=(j+1)%n;I+=[(i*n+j,(i+1)*n+j,(i+1)*n+h),(i*n+j,(i+1)*n+h,i*n+h)]
    m.add(P,I,c)
def geant(m,o,h,habit,ch='#f4b63f',roi=True,peau='#f0c39a',nez='#e2483d'):
    # grosse tete : la tete fait la moitie du corps
    x,y,z=o;r=h*.25;m.tour((x,y,z),'y',[(0,h*.26),(h*.10,h*.27),(h*.30,h*.20),(h*.46,h*.13),(h*.52,h*.06)],habit,22)
    for i in range(3):boule(m,(x+h*(.245-.03*i),y+h*(.12+.10*i),z),h*.022,'#f7f0de',10)
    for s in(1,-1):
        m.tige([(x,y+h*.44,z+s*h*.10),(x+h*.06,y+h*.40,z+s*h*.24),(x+h*.12,y+h*.54,z+s*h*.33)],h*.045,habit,10);boule(m,(x+h*.13,y+h*.58,z+s*h*.345),h*.052,'#f7f0de',12)
    m.tour((x,y+h*.47,z),'y',[(0,h*.17),(h*.03,h*.19),(h*.06,h*.15)],'#f7f0de',18)
    c=(x+h*.01,y+h*.72,z);boule(m,c,r,peau,26,(.94,1.,1.));f=lambda a,b,d=1.0:(c[0]+r*.94*d*np.cos(a)*np.cos(b),c[1]+r*d*np.sin(a),c[2]+r*d*np.cos(a)*np.sin(b))
    for s in(1,-1):
        boule(m,f(.18,s*.38,.94),r*.20,'#fbf7ec',14,(.7,1.15,1));boule(m,f(.16,s*.36,1.06),r*.10,'#23302b',12,(.7,1.1,1));boule(m,f(-.22,s*.62,.93),r*.17,'#ef9a86',12,(.6,.8,1));m.tige([f(.46,s*.20,1.02),f(.55,s*.40,1.02),f(.46,s*.60,1.02)],r*.05,'#6b4226',7);boule(m,f(.0,s*1.55,.98),r*.17,peau,12,(.6,1,.6))
    boule(m,f(-.05,0,1.10),r*.17,nez,14);m.tige([f(-.33+.16*abs(b)**1.6*1.6,b,1.0) for b in np.linspace(-.62,.62,11)],r*.055,'#a5322a',8);m.tige([f(-.18,s_*b,1.04) for s_,b in((-1,.50),(-1,.25),(-1,.05),(1,.05),(1,.25),(1,.50))],r*.075,'#6b4226',8) if roi else None
    if roi:
        b_=c[1]+r*.62;m.tour((c[0],b_,z),'y',[(0,r*.80),(r*.05,r*.84),(r*.42,r*.86),(r*.46,r*.83)],ch,26,(False,False));m.tour((c[0],b_+.01,z),'y',[(0,r*.70),(r*.38,r*.62),(r*.56,r*.30),(r*.60,r*.03)],'#a5322a',20)
        for a in np.linspace(0,2*np.pi,8,endpoint=False):
            p=(c[0]+r*.86*np.cos(a),b_+r*.44,z+r*.86*np.sin(a));m.tour(p,'y',[(0,r*.13),(r*.28,r*.02)],ch,8);boule(m,(p[0],p[1]+r*.31,p[2]),r*.055,'#e2483d',8)
    else:
        m.tour((c[0],c[1]+r*.72,z),'y',[(0,r*1.05),(r*.05,r*1.05),(r*.07,r*.62),(r*.62,r*.56),(r*.68,r*.50)],ch,24);m.tour((c[0],c[1]+r*.80,z),'y',[(0,r*.63),(r*.12,r*.625)],'#e2483d',24,(False,False))
def char1900():
    m=M();plateau(m,4.6,2.1,.98,3)
    for x in(-1.5,1.5):
        for s in(1,-1):roue_pneu(m,x,s*1.0,.46,s,'bois');[m.tige([(x,.46,s*1.02),(x+.36*np.cos(a),.46+.36*np.sin(a),s*1.02)],.026,'#c9a35a',5) for a in np.linspace(0,2*np.pi,9)[:-1]];m.tour((x,.46,s*1.02),'z',[(-.08,.09),(.08,.09)],'#c9a35a',12)
    # arche de fleurs et corbeille geante
    m.tour((-.2,1.08,0),'y',[(0,.45),(.45,.75),(.60,.86),(.66,.84),(.60,.72)],'#c98f4e',22);[m.tour((-.2,1.08+.12*i,0),'y',[(0,.47+.10*i),(.05,.48+.10*i)],'#a87338',22,(False,False)) for i in range(1,5)]
    q=np.random.RandomState(5);fleurs(m,[(-.2+.62*np.sqrt(u)*np.cos(a),1.80+.42*(1-u),.62*np.sqrt(u)*np.sin(a)) for u,a in zip(q.rand(70),q.rand(70)*6.28)],.19,9)
    t=np.linspace(0,np.pi,30);
    for x in(-1.9,1.9):m.tige([(x,1.05+1.55*np.sin(a),.92*np.cos(a)) for a in t],.05,'#5f8f45',7);fleurs(m,[(x+.03*(-1)**i,1.05+1.55*np.sin(a),.92*np.cos(a)) for i,a in enumerate(t)],.13,int(x*10)+30)
    m.tige([(2.3,.86,.25),(3.4,.80,.25)],.04,'#c9a35a',7);m.tige([(2.3,.86,-.25),(3.4,.80,-.25)],.04,'#c9a35a',7);return m
def cheval(m,x,z,c='#8a5a35',cr='#4a2f1c'):
    boule(m,(x,1.22,z),.36,c,18,(1.75,1.,.92));m.tige([(x+.45,1.36,z),(x+.72,1.72,z),(x+.86,1.95,z)],.17,c,10);boule(m,(x+1.02,1.92,z),.17,c,14,(1.55,.95,.85));boule(m,(x+1.24,1.86,z),.12,'#e8c9a6',12)
    for s in(1,-1):
        for d in(-.42,.42):m.tige([(x+d,1.05,z+s*.17),(x+d+.03,.55,z+s*.17),(x+d,.12,z+s*.17)],.085,c,8);m.tour((x+d,.0,z+s*.17),'y',[(0,.10),(.12,.095),(.14,.07)],'#2b2622',10)
        m.tour((x+.86,2.06,z+s*.08),'y',[(0,.05),(.14,.01)],c,7);boule(m,(x+1.10,1.99,z+s*.13),.03,'#23302b',8)
    m.tige([(x+.52,1.60,z),(x+.66,1.86,z),(x+.80,2.08,z)],.09,cr,8);m.tige([(x-.60,1.30,z),(x-.78,1.10,z),(x-.80,.70,z)],.075,cr,8);fleurs(m,[(x+.62+.05*np.cos(a),1.55+.22*np.sin(a)-.05,z+.22*np.cos(a)) for a in np.linspace(0,6.28,12)],.08,int(x*7)+3);m.tige([(x+.85,2.12,z),(x+.80,2.42,z)],.035,'#e2483d',6)
def char1930():
    m=M();plateau(m,6.2,2.5,.92,11,'#2f6fb0')
    for x in(-1.9,1.9):
        for s in(1,-1):roue_pneu(m,x,s*1.12,.44,s,'disque');m.tour((x,.44,s*1.14),'z',[(-.05,.30),(.05,.30)],'#f7f0de',16)
    m.tour((-.7,1.02,0),'y',[(0,1.05),(.22,1.05),(.24,.92),(.42,.92),(.44,.80),(.60,.80)],'#a5322a',28);geant(m,(-.7,1.60,0),3.6,'#7a3f9a');m.boite((-2.6,1.9,0),(.18,1.7,1.7),.08,'#f4b63f',3)
    geant(m,(2.1,1.02,0),1.9,'#2f8f8a','#23302b',False);fleurs(m,[(-.7+1.08*np.cos(a),1.10,1.08*np.sin(a)) for a in np.linspace(0,6.28,30)],.13,4);return m
def char1990():
    m=M();plateau(m,7.4,2.7,.82,21,'#9a6cc0')
    for x in(-2.4,2.4):
        for s in(1,-1):roue_pneu(m,x,s*1.2,.40,s,'disque');m.tour((x,.40,s*1.22),'z',[(-.05,.27),(.05,.27)],'#c9ccc6',16)
    # soleil geant qui sourit et palmier, guirlandes de lampions
    c=(-1.2,3.05,0)
    for i,a in enumerate(np.linspace(0,2*np.pi,14,endpoint=False)):p=np.array([0,np.sin(a),np.cos(a)]);m.tige([tuple(np.array(c)+p*1.45),tuple(np.array(c)+p*(2.05 if i%2 else 1.85))],.20,'#f08a2e' if i%2 else '#f4c542',9)
    boule(m,c,1.55,'#f4c542',30,(.62,1,1))
    for s in(1,-1):boule(m,(c[0]+.88,c[1]+.34,s*.52),.26,'#fbf7ec',14,(.5,1.2,1));boule(m,(c[0]+1.0,c[1]+.30,s*.48),.13,'#23302b',12,(.5,1.1,1));boule(m,(c[0]+.80,c[1]-.22,s*.88),.24,'#f08a2e',12,(.4,.8,1))
    m.tige([(c[0]+.90-.12*abs(b)**2,c[1]-.52+.36*abs(b)**1.7,b*.75) for b in np.linspace(-1,1,13)],.085,'#a5322a',8);m.tour((-1.2,.95,0),'y',[(0,1.0),(.35,.85),(.75,.6)],'#2f6fb0',24)
    m.tige([(2.5,.95,0),(2.62,1.8,.05),(2.58,2.7,0),(2.7,3.3,0)],.13,'#a87338',9)
    for a in np.linspace(0,2*np.pi,9,endpoint=False):m.tige([(2.7,3.3,0),(2.7+.55*np.cos(a),3.62,.55*np.sin(a)),(2.7+1.05*np.cos(a),3.42,1.05*np.sin(a)),(2.7+1.35*np.cos(a),2.95,1.35*np.sin(a))],.085,'#5f9a45',7)
    for s in(1,-1):
        t=np.linspace(0,1,13);L=[(-.75+3.4*u,3.75-1.0*np.sin(np.pi*u)-.45*u,s*1.42*(1-u*.94)) for u in t];m.tige(L,.02,'#23302b',5);[boule(m,(x,y-.14,z),.13,PAL[i%len(PAL)],10) for i,(x,y,z) in enumerate(L[1:-1])]
    return m
def tribune():
    m=M()
    for i in range(5):m.boite((-.45*i,.35+.42*i,0),(.9,.12,7.6),.04,'#c98f4e',1);[m.boite((-.45*i-.3,(.35+.42*i)/2,z),(.10,.35+.42*i,.10),.02,'#8f5c36',1) for z in(-3.6,-1.2,1.2,3.6)]
    q=np.random.RandomState(2)
    for i in range(5):
        for j in range(11):
            if q.rand()<.16:continue
            z=-3.4+j*.68+q.uniform(-.08,.08);x=-.45*i-.05;y=.41+.42*i;c=PAL[q.randint(7)];m.tour((x,y,z),'y',[(0,.20),(.28,.21),(.50,.14),(.54,.05)],c,10);boule(m,(x,y+.72,z),.15,'#f0c39a',10);m.tour((x,y+.80,z),'y',[(0,.20),(.03,.20),(.04,.13),(.13,.11)],'#f7f0de' if q.rand()<.6 else '#23302b',10)
    for z in(-3.8,3.8):m.tige([(-2.3,0,z),(-2.3,4.3,z)],.07,'#f7f0de',8);m.tige([(.4,0,z),(.4,3.4,z)],.07,'#f7f0de',8)
    n=12
    for i in range(n):
        z=-3.9+i*.65;m.add([(-2.5,4.35,z),(.7,3.42,z),(.7,3.42,z+.65),(-2.5,4.35,z+.65),(-2.5,4.27,z),(.7,3.34,z),(.7,3.34,z+.65),(-2.5,4.27,z+.65),(.78,3.10,z+.325)],[(0,3,2),(0,2,1),(4,5,6),(4,6,7),(1,2,8),(5,8,6),(1,8,5),(2,6,8)],'#e2483d' if i%2 else '#f7f0de')
    return m
def paille(m,x,z,a=0):
    for i in range(3):
        for j in range(3-i):m.boite((x+(j-(2-i)/2)*.92,.24+i*.46,z),(.88,.44,.50),.12,'#e3bd5b' if (i+j)%2 else '#d9ae48',3);[m.boite((x+(j-(2-i)/2)*.92+e,.24+i*.46,z),(.04,.455,.515),.01,'#a87338',1) for e in(-.22,.22)]
def bolide(m,x,z,c,num='',mod=0):
    if mod==0:# annees 30 : fuseau, roues a rayons
        P=[(-2.0,.03),(-1.8,.20),(-1.2,.40),(-.4,.46),(.4,.44),(1.2,.38),(1.75,.30),(1.86,.24)];m.tour((x,.62,z),'x',P,c,20);m.boite((x+1.84,.62,z),(.06,.42,.34),.08,A,2);m.tour((x-.35,.98,z),'y',[(0,.30),(.05,.32),(.10,.27)],'#23302b',16)
        boule(m,(x-.40,1.28,z),.17,'#f0c39a',12);boule(m,(x-.42,1.34,z),.175,'#f7f0de',12,(1,.8,1));m.tour((x-.40,.98,z),'y',[(0,.19),(.16,.16)],'#2f6fb0',12)
        for dx in(-1.15,1.15):
            m.tige([(x+dx,.36,z-.72),(x+dx,.36,z+.72)],.035,AF,6)
            for s in(1,-1):roue_pneu(m,x+dx,z+s*.74,.36,s,'bois');[m.tige([(x+dx,.36,z+s*.74),(x+dx+.28*np.cos(a),.36+.28*np.sin(a),z+s*.74)],.012,A,4) for a in np.linspace(0,6.28,11)[:-1]]
        for s in(1,):m.tige([(x+.9,.55,z+s*.40),(x+.3,.50,z+s*.52),(x-1.7,.50,z+s*.50)],.05,AF,8)
    else:# annees 80 : monoplace a ailerons
        m.boite((x+.2,.36,z),(3.0,.26,.70),.12,c,3);m.boite((x-.45,.40,z),(1.6,.34,1.5),.12,c,3);m.tour((x+2.35,.32,z),'x',[(-.9,.22),(-.3,.15),(.1,.05)],c,14);m.boite((x+2.25,.22,z),(.42,.06,1.7),.02,'#f7f0de',1);m.boite((x-1.85,.95,z),(.45,.06,1.5),.02,'#f7f0de',1)
        for s in(1,-1):m.boite((x-1.85,.80,z+s*.75),(.50,.42,.05),.02,c,1)
        m.boite((x-.95,.80,z),(.9,.50,.50),.18,c,3);m.tour((x+.05,.56,z),'y',[(0,.30),(.04,.27)],'#23302b',14);boule(m,(x-.05,.86,z),.19,'#f4c542',14);m.boite((x+.10,.88,z),(.12,.09,.26),.03,'#23302b',1)
        for dx,R,l in((1.55,.32,.16),(-1.45,.35,.20)):
            for s in(1,-1):q=[(-l,R*.7),(-l,R-.03),(-l*.7,R),(l*.7,R),(l,R-.03),(l,R*.7)];m.tour((x+dx,R,z+s*.82),'z',q,PNEU,20);m.tour((x+dx,R,z+s*(.82+l)),'z',[(-.04,R*.68),(.01,R*.5)] if s>0 else [(-.01,R*.5),(.04,R*.68)],A,16);m.tige([(x+dx,R,z),(x+dx,R,z+s*.7)],.03,AF,6)
def pose(L,f):
    P=[];C=[];I=[];n=0
    for m in L:
        p,c,i=m.fin();P.append(p);C.append(c);I.append(i+n);n+=len(p)
    P,C,I=map(np.concatenate,(P,C,I));print(f,len(I),np.ptp(P,0).round(1));np.savez('/tmp/b-%s.npz'%f,P=P,C=C,I=I)
if __name__=='__main__':
    a=char1900();cheval(a,3.0,.42);cheval(a,3.0,-.42,'#e9e2d2','#b9ab8c');pose([a],'char1');pose([char1930()],'char2');pose([char1990()],'char3')
    g=M();geant(g,(0,0,0),2.6,'#e2483d','#23302b',False);geant(g,(0,0,2.3),2.4,'#8fbf5a','#f4b63f',True,'#f0c39a','#f08bb0');geant(g,(0,0,-2.2),2.5,'#f4b63f','#2f6fb0',False);pose([g],'geants')
    pose([tribune()],'tribune');b=M();paille(b,0,0);paille(b,3.0,0);pose([b],'paille')
    v=M();bolide(v,0,0,'#2f6fb0');bolide(v,-2.9,2.0,'#b3302a');pose([v],'gp1');v=M();bolide(v,0,0,'#c4382c',mod=1);bolide(v,-3.2,2.3,'#2f5fa8',mod=1);pose([v],'gp2')
