# les trente-cinq bateaux, un par un. m : le maillage, nx : de pres ou de loin
def _gouv(m,x,y,z=0,nx=1):
    """barre a roue"""
    if nx:A=np.arange(13)*pi/6;m.barre((x,y,z),(x,y+.8,z),.05,BOI,5);[m.barre((x,y+.95+.42*np.sin(a),z+.42*np.cos(a)),(x,y+.95+.42*np.sin(b),z+.42*np.cos(b)),.035,BOI,4) for a,b in zip(A[:-1],A[1:])];[m.barre((x,y+.95,z),(x,y+.95+.52*np.sin(a),z+.52*np.cos(a)),.022,LAI,4) for a in A[::2]]
def _saf(m,nx,x,y,h,co=BOI,l=1.5):m.boite(x-l,x-.1,-.4,h,-.06,.06,co,.03 if nx else 0);nx and m.barre((x-.3,h+.05,0),(x+2.1,h+.35,0),.06,BOI,6)
def coche(m,nx):
    c=Coque(28,4.7,1.7,.5,.5,.35,1.2,.9,.26,.22,(2.4,3.2));coque(m,nx,c,PRO,BRU,CREM,hh=.35,haut=TOI,bw=.35,wl=.15);pont(m,nx,-8.6,6.8,1.75,1.4,3.5,TOI,.7,.6,fen=(.95,.80,1.45,.55),toit=PEINT,e=.35,ram=.9,sol=COR)
    gens(m,nx,[(-6+i*2.4+.4*(i%2),3.72,(-1)**i*.8) for i in range(6)]);gens(m,nx,[(9.6,1.6,.4),(-11.2,1.75,-.2)]);mat(m,nx,10.6,1.3,5.2,.11,ver=.8);_saf(m,nx,-13.6,1.2,2.1);nx and [mo.boule(m,8.4+.8*i,1.35,(-1)**i*.6,.35,.5,COR,9) for i in range(3)];nx and lant(m,9.0,1.35,0);drapeau(m,nx,-12.6,2.0,1.8)
def lant(m,x,y,z):m.barre((x,y,z),(x,y+1.3,z),.03,NOI,4);mo.boule(m,x,y+1.25,z,.13,.3,PHA,7)
def halage(m,nx):
    c=Coque(38,5.0,1.9,.6,.55,.4,.7,.5,.16,.14,(3.,3.6));coque(m,nx,c,BRU,NOI,CREM,hh=.40,haut=PEINT,bw=.35,wl=.15)
    for a,b,k,co in((-9.5,-3.2,1,COR),(-2.4,4.6,2,(.62,.54,.42,0)),(5.4,13.2,3,COR)):tas(m,nx,a,b,1.95,1.55,1.05,co,k)
    pont(m,nx,-14.6,-10.4,1.75,1.5,3.35,BLC,.5,.5,fen=(.6,.6,1.3,.55),toit=PEINT,e=.25);nx and m.tour(-13.6,.9,[(.12,3.5),(.12,4.3),(.17,4.35),(0,4.4)],NOI,9);_saf(m,nx,-18.4,1.2,2.4,BRU,1.3);gens(m,nx,[(-16.2,1.75,.3)]);mat(m,nx,15.2,1.6,3.6,.10)
    if nx:m.barre((15.2,5.0,0),(19.0,2.9,0),.03,COR,4);[m.barre((x,1.95,-2.3),(x,1.95,2.3),.07,BOI,5) for x in(-10,-2.8,5.0,13.6)];[mo.boule(m,-12.6+.6*i,3.58,-.9,.22,.34,VER if i%2 else ROU,8) for i in range(4)]
def gabare(m,nx):
    c=Coque(27.6,6.0,1.9,.5,1.1,.8,2.6,1.6,.34,.28,(1.8,2.5));coque(m,nx,c,BRU,NOI,CREM,hh=.40,haut=PEINT,bw=.45)
    mat(m,nx,1.6,1.4,10.6,.17,hau=.93,w=2.75,yb=1.9);vergue(m,nx,1.75,11.0,2.8);vergue(m,nx,1.75,3.9,2.9,.07);voile(m,nx,(2.0,4.0,-2.75),(2.0,4.0,2.75),(1.9,10.9,2.6),(1.9,10.9,-2.6),1.15,PRO,10,1)
    if nx:
        for i in range(12):
            x=-6.5+1.15*(i%6)+(0 if i<6 else .1);z=-.95 if i<6 else .95;A=np.linspace(0,1,7);m.tour(x,z,[(.33+.13*np.sin(pi*t),1.42+1.0*t) for t in A]+[(0,2.42)],BOI,12);[m.tour(x,z,[(r,y),(r,y+.07)],NOI,12) for r,y in((.445,1.68),(.445,2.10))]
        gens(m,nx,[(-11.4,2.2,.1),(6.8,1.55,.9)])
    else:m.boite(-7,0,1.4,2.4,-1.4,1.4,BOI,0)
    _saf(m,nx,-13.2,1.2,3.0,BRU,1.2);panneaux(m,nx,[(5.2,8.6,1.45)],1.3,.4,BOI)
def goelet(m,nx):
    c=Coque(40,7.2,2.3,.9,1.5,.7,4.2,3.2,.42,.30,(1.5,2.2));coque(m,nx,c,VER,PRO,CREM,hh=.45,haut=BLC,bw=.55);hublots(m,nx,c,-12,11,1.35,3.2,.17,VITF,LAI)
    m.barre((18.4,3.6,0),(23.0,4.7,0),.17,BOI,8 if nx else 4)
    for x,h in((6.4,17.0),(-5.6,18.4)):mat(m,nx,x,1.8,h,.20,hau=.80,w=3.35,yb=2.4)
    for x,x2,y2,yc in((6.1,-3.6,3.7,13.2),(-5.9,-19.6,3.9,14.6)):
        m.barre((x,y2-.1,0),(x2,y2+.1,.6),.12,BOI,7 if nx else 3);m.barre((x,yc-1.6,0),(x+(x2-x)*.62,yc+3.0,.8),.10,BOI,7 if nx else 3);voile(m,nx,(x2,y2+.2,.62),(x,y2,.05),(x,yc-1.6,.05),(x+(x2-x)*.62,yc+2.9,.8),.85,TOI,10,1)
    for a,b,t in(((22.7,4.7),(9.5,3.6),(6.8,15.5)),((20.6,4.3),(8.0,3.6),(6.6,12.0))):voile(m,nx,(*a,0),(*b,.5),(t[0],t[1]-.1,0),(t[0]+.15,t[1],0),.7,TOI if a[0]>22 else BUL,8);nx and m.barre((*a,0),(*t,0),.025,NOI,3)
    pont(m,nx,-15.6,-9.8,1.6,1.8,3.0,BOI,.5,.5,fen=(.4,.6,1.2,.5),toit=BLC,e=.15);panneaux(m,nx,[(-3.6,2.6,1.75),(8.4,11.4,1.85)],1.7,.45,VER);_gouv(m,-16.8,2.3,0,nx);gens(m,nx,[(-17.9,2.1,.2),(3.6,1.8,-1.5),(13.0,2.4,.4)]);canot(m,nx,-1.0,2.5,1.5 if nx else 1.5,3.6,BLC,BLC,0);drapeau(m,nx,-19.6,2.9,1.9)
def troism(m,nx):
    c=Coque(72,12.4,4.4,1.2,2.2,1.4,6.6,4.8,.36,.26,(1.6,2.4));coque(m,nx,c,NOI,PRO,CREM,hh=.60,haut=PEINT,bw=.8,el=.24);nx and [m.quad(*[p*[1,1,s] for p in(c.pt(u,2.75)+[0,0,.03],c.pt(v,2.75)+[0,0,.03],c.pt(v,3.55)+[0,0,.03],c.pt(u,3.55)+[0,0,.03])],BLC,(0,0,s)) for u,v in zip(np.linspace(.10,.88,24)[:-1],np.linspace(.10,.88,24)[1:]) for s in(-1,1)];nx and [pave_h(m,c,x,3.15) for x in np.arange(-24,23,3.2)]
    m.barre((32.6,6.0,0),(42.0,9.2,0),.34,BOI,9 if nx else 4)
    for i,(x,h) in enumerate(((21.0,26.),(1.5,28.4),(-18.5,24.))):
        mat(m,nx,x,3.6,h,.34,hau=.62,w=5.7,yb=4.4);n=5
        for j in range(n):
            y0=3.6+h*(.20+.155*j);y1=y0+h*.140;w0=7.3-.95*j;w1=7.3-.95*(j+.92);w0,w1=[min(7.3,q)*(1 if i<2 else .9) for q in(w0,w1)];vergue(m,nx,x+.45,y1+.1,w1+.35,.13);voile(m,nx,(x+.6,y0,-w0),(x+.6,y0,w0),(x+.5,y1,w1),(x+.5,y1,-w1),1.25,TOI if j%2 else BUL,8)
        if nx:[m.barre((x+.1,3.6+h*.62,0),(x-7,4.6,s*5.2),.03,NOI,3) for s in(-1,1)]
    for a,b,t in(((41.4,9.1),(27.5,6.8),(21.8,25.5)),((37.4,7.8),(25.2,6.4),(21.7,20.0))):voile(m,nx,(*a,0),(*b,.8),(t[0],t[1]-.1,0),(t[0]+.2,t[1],0),1.1,BUL,8);nx and m.barre((*a,0),(*t,0),.03,NOI,3)
    m.barre((-19,8.0,0),(-34.5,8.6,1.0),.18,BOI,7 if nx else 3);voile(m,nx,(-34,8.8,1.0),(-19,8.2,.1),(-18.9,16.5,.1),(-29,21.,1.3),1.2,TOI,9,1)
    pont(m,nx,-31.5,-22.5,3.4,3.6,5.6,BLC,1.2,1.0,fen=(.8,.8,1.7,.5),toit=COR,e=.25,ram=.9);pont(m,nx,6.5,14.5,2.4,3.6,5.7,BLC,.6,.6,fen=(.8,.8,1.7,.5),toit=COR,e=.2);panneaux(m,nx,[(-13,-5,3.6),(3.6,5.6,3.6)],2.2,.7,BRU);_gouv(m,-24,5.8,0,nx)
    for s in(-1,1):canot(m,nx,10.5,6.4,s*1.4,6.0,BLC,BLC,0)
    gens(m,nx,[(-25.6,5.85,.2),(-28,5.85,-1.6),(17,3.7,2.),(-9,3.7,3.6),(26,4.3,-1.)]);drapeau(m,nx,-34.4,5.6,3.4,l=2.6)
def pave_h(m,c,x,y):
    for s in(-1,1):z=c.z(x,y);t=(c.z(x+1,y)-c.z(x-1,y))/2;P=np.array([(x+a,y+b,z+t*a+.06) for a,b in((-.42,-.38),(.42,-.38),(.42,.38),(-.42,.38))])*[1,1,s];m.add(P,(0,0,s),NOI,[[0,1,2],[0,2,3]])
def bmouche(m,nx):
    c=Coque(30.4,4.6,1.7,.5,.6,.35,2.0,1.0,.34,.20,(1.7,2.4));coque(m,nx,c,PEINT,PRO,CREM,hh=.35,haut=BLC,bw=.35,ram=.85);hublots(m,nx,c,-9,9,.95,2.0,.15,VITF,LAI)
    pont(m,nx,-7.6,-.9,1.55,1.4,3.5,BLC,.7,.7,fen=(1.05,.95,1.35,.58),toit=None);pont(m,nx,1.2,6.4,1.55,1.4,3.5,BLC,.7,.7,fen=(1.05,.95,1.35,.58),toit=None);A=plan(-11.4,9.2,2.15,1.4,1.0,2.2,6 if nx else 2);anneau(m,A,[(-.05,3.5),(.05,3.5),(.12,3.6),(.0,3.72),(-.5,3.82)] if nx else [(0,3.5),(0,3.7)],BUL);dessus(m,A,3.82 if nx else 3.7,TOI,-.5 if nx else 0)
    if nx:
        for x in np.arange(-10.6,9.2,2.4):[m.barre((x,1.5,s*1.98),(x,3.55,s*1.98),.045,LAI,6) for s in(-1,1)]
        n=15;X=np.linspace(-11.2,8.6,n+1);[m.add([(a,3.52,s*2.17),(b,3.52,s*2.17),(b,3.25,s*2.24),((a+b)/2,3.14,s*2.25),(a,3.25,s*2.24)],(0,0,s),ROU if i%2 else BLC,[[0,1,2],[0,2,3],[0,3,4]]) for i,(a,b) in enumerate(zip(X[:-1],X[1:])) for s in(-1,1)]
        for x in(8.0,9.6,-9.4,-10.8):m.boite(x-.2,x+.2,1.75,1.85,-1.3,1.3,BOI,.03);m.boite(x-.24,x-.18,1.85,2.3,-1.3,1.3,BOI,.02);[m.boite(x-.15,x+.15,1.35,1.75,z-.05,z+.05,NOI,0) for z in(-1,1)]
        gens(m,nx,[(8.0,1.5,-.8),(8.05,1.5,.5),(9.6,1.55,-.1),(-9.4,1.45,.7),(-9.4,1.45,-.6),(-10.8,1.45,.1),(11.4,1.7,.3)])
    chem(m,nx,.1,3.7,2.2,.36,.36,.04,NOI,NOI,((.62,.76,LAI),));timon(m,nx,3.6,3.82,1.0,1.55,BLC,l=1.9) if nx else m.boite(2.6,4.6,3.8,5.4,-1,1,BLC,0);nx and [bouee(m,x,2.35,1.62*s,s) for x in(-4.2,) for s in(-1,1)];drapeau(m,nx,-14.2,1.9,1.9);nx and mat(m,nx,12.6,1.9,2.6,.05)
def _vapeur(m,nx,L,B,D,rake,mur=BLC,**q):c=Coque(L,B,D,1.1,1.6,1.1,rake,2.6,.34,.24,(1.7,2.6));coque(m,nx,c,**q);return c
def charbo(m,nx):
    c=_vapeur(m,nx,51,8.4,3.2,1.6,co=PEINT,fond=PRO,raie=CREM,hh=.5,haut=NOI,bw=.75);hublots(m,nx,c,-20,-8,1.9,1.9,.18,VITF,LAI)
    for a,b,k in((-13.5,-3.4,1),(6.2,17.6,2)):panneaux(m,nx,[(a-.5,b+.5,2.4)],2.75,.9,FER);tas(m,nx,a,b,2.35,3.2,1.5,NOI,k)
    pont(m,nx,-2.4,4.8,2.9,2.4,4.9,BOI,.9,.6,fen=(.9,.8,1.5,.55),toit=BUL,ram=.9);timon(m,nx,2.7,5.1,1.9,2.1,BOI,l=2.6,ail=3.0);chem(m,nx,-.9,5.1,6.6,.75,.72,.05,NOI,NOI,((.60,.76,ROU),(.56,.60,BLC)));pont(m,nx,-21.5,-15.6,2.5,2.4,4.7,BLC,.6,1.6,fen=(.8,.7,1.6,.55),toit=BUL,ram=.9)
    for x in(19.2,-14.6):mat(m,nx,x,2.6,11.4,.20,ver=.72,hau=.78,w=3.4,yb=3.2);nx and [m.barre((x,4.0,0),(x+d,10.4,0),.10,BOI,6) for d in((-7.,) if x>0 else(6.5,))]
    for s in(-1,1):canot(m,nx,-18.6,5.8,s*2.2,4.6,BLC,BLC)
    if nx:[manche(m,x,5.1,s*2.1,.28,1.3) for x in(-1.6,) for s in(-1,1)]
    gens(m,nx,[(20.8,3.2,.8),(-23.4,3.1,.1),(5.6,2.5,-3.0)]);drapeau(m,nx,-24.3,3.9,2.4,l=2)
def cab1(m,nx):
    c=_vapeur(m,nx,45,7.8,3.0,1.8,co=PEINT,fond=PRO,raie=CREM,hh=.5,haut=BLC,bw=.7);hublots(m,nx,c,-19,-7,1.7,1.9,.17,VITF,LAI)
    pont(m,nx,-18.6,-7.2,2.7,2.3,4.6,BLC,.9,1.8,fen=(.85,.75,1.5,.55),toit=BUL,ram=.9);timon(m,nx,-8.9,4.8,1.9,2.1,BOI,l=2.8,ail=2.8);chem(m,nx,-13.2,4.8,6.0,.72,.68,.05,PEINT,NOI,((.62,.70,BLC),));panneaux(m,nx,[(-5.2,2.2,2.3),(6.4,13.2,2.4)],2.5,.9,BRU)
    m.barre((4.3,2.3,0),(4.3,13.4,0),.24,BOI,9 if nx else 4)
    for d in(-1,1):m.barre((4.3+d*.4,3.6,0),(4.3+d*7.2,10.6,0),.14,BOI,7 if nx else 3);nx and [m.barre((4.3+d*7.2,10.6,0),(4.3,13.0,0),.03,NOI,3),m.barre((4.3+d*7.2,10.6,0),(4.3+d*7.2,5.6,0),.03,NOI,3)]
    if nx:m.boite(10.8,12.2,4.7,5.7,-.7,.7,COR,.08);[m.boite(x-.5,x+.5,3.35,4.2,z-.45,z+.45,(BOI,COR)[i%2],.06) for i,(x,z) in enumerate(((-3.6,-1),(-2.2,-.9),(-3.2,.9),(.4,1.1),(-1,.8),(8.4,-1.2)))];[m.barre((4.3,11.5,0),(4.3+d,2.9,s*3.7),.03,NOI,3) for d in(-1,1) for s in(-1,1)]
    for s in(-1,1):canot(m,nx,-15.4,5.8,s*2.2,4.4,BLC,BLC)
    nx and [manche(m,-11.4,4.8,s*1.9,.26,1.2) for s in(-1,1)];gens(m,nx,[(16.4,2.9,.6),(-19.8,2.9,.3),(3.0,2.4,2.8)]);drapeau(m,nx,-21.4,3.7,2.3,l=1.9);mat(m,nx,19.2,3.6,2.6,.06)
def _paquebot(m,nx,c,ET,ch,fe):
    """des ponts empiles : x0, x1, demi-largeur, arrondi avant, arriere, arrondi arriere ; ch : hauteur d'un pont"""
    y=ET[0]
    for i,(a,b,w,lf,rb) in enumerate(ET[1]):pont(m,nx,a,b,w,y,y+ch,BLC,rf=w*.92,rb=rb,lf=lf,fen=fe if i<9 else None,toit=BUL,e=.55,ep=.22,ram=1.0 if nx and i>=len(ET[1])-2 else 0,sol=PON);y+=ch+.22
    return y
def paq1(m,nx):
    c=Coque(72,10.2,4.6,1.2,2.0,1.4,2.2,3.6,.36,.24,(1.6,2.5));coque(m,nx,c,NOI,PRO,CREM,hh=.75,haut=BLC,bw=.8,el=.22);[hublots(m,nx,c,-29,29,y,2.1,.20,(.95,.88,.60,0),0) for y in(1.7,2.9)]
    y=_paquebot(m,nx,c,(3.8,[(-21,17.5,4.6,4.4,2.2),(-17.5,14.5,3.9,3.6,1.8)]),2.35,(1.05,.95,1.55,.55));timon(m,nx,11.8,y,2.9,2.3,BOI,l=3.6,ail=4.7)
    for x in(4.8,-5.6):chem(m,nx,x,y,7.6,1.45,1.15,.13,PEINT,NOI,((.62,.70,BLC),))
    for x in np.arange(-13.5,8.5,5.4):[canot(m,nx,x,y+.8,s*3.5,4.4,BLC,BLC) for s in(-1,1)]
    for x in(24.2,-25.6):mat(m,nx,x,4.0,13.8,.20,TOI if 0 else COR,ver=0,hau=.86,w=4.1,yb=4.8);nx and m.barre((x,5.2,0),(x+(5.5 if x<0 else -5.),10.4,0),.12,COR,6)
    panneaux(m,nx,[(18.8,23.0,3.9),(-30,-26.8,4.2)],1.9,.7,BRU)
    if nx:m.barre((24.2,17.4,0),(-25.6,17.4,0),.03,NOI,3);[manche(m,x,y,s*2.6,.36,1.7) for x in(8.6,-1.0,-11.0) for s in(-1,1)];gens(m,nx,[(-19.4,6.45,1.6),(-19.2,6.45,-1.2),(-18.8,6.45,3.2),(27.6,4.7,.5),(-31.4,4.7,.8),(-14.9,y,.3),(-14.4,y,1.5),(-9.6,y,1.2)])
    drapeau(m,nx,-34.8,5.8,3.2,l=2.5)
def freyc(m,nx):
    c=Coque(38.5,5.1,2.1,.6,.45,.35,.5,.4,.12,.11,(3.4,4.2));coque(m,nx,c,NOI,PRO,CREM,hh=.42,haut=PEINT,bw=.35)
    if nx:      # la cale sous ses panneaux bombes
        G=[[(x,1.75+.55+.42*np.cos(t*pi/2.0*.96) if abs(t)<1 else 1.75,2.05*t) for t in np.linspace(-1,1,11)] for x in(-10.2,14.4)];nappe(m,dehors(np.array([[ (x,2.30+.40*np.cos(t*pi/2),2.02*t) for t in np.linspace(-1,1,11)] for x in np.linspace(-10.2,14.4,3)]),np.array([0,1.,0])),COR,False);[m.quad((-10.2,1.7,s*2.02),(14.4,1.7,s*2.02),(14.4,2.32,s*2.02),(-10.2,2.32,s*2.02),BLC,(0,0,s)) for s in(-1,1)]
        for x in np.arange(-10.1,14.6,1.64):P=[(x,2.33+.40*np.cos(t*pi/2),2.03*t) for t in np.linspace(-1,1,7)];[m.barre(a,b,.06,BRU,4) for a,b in zip(P[:-1],P[1:])]
        for x,s in((-10.2,-1),(14.4,1)):P=[(x,2.30+.40*np.cos(t*pi/2),2.02*t) for t in np.linspace(-1,1,11)];m.add([(x,1.7,2.02),(x,1.7,-2.02)]+P,(s,0,0),BRU,[[0,1,2]]+[[0,i+2,i+3] for i in range(10)])
    else:m.boite(-10.2,14.4,1.7,2.6,-2,2,COR,0)
    pont(m,nx,-15.4,-11.0,1.95,1.75,3.6,BLC,.6,.5,fen=(.65,.75,1.35,.55),toit=PEINT,e=.22);timon(m,nx,-15.9 if 0 else -13.6,3.8,1.25,1.0,BOI,l=2.0);pont(m,nx,15.2,17.2,1.3,1.75,2.7,BLC,.5,.4,toit=PEINT,e=.12)
    if nx:[m.boite(-11.6,-11.2,3.8,4.05,z-.35,z+.35,BOI,.04) or [mo.boule(m,-11.4,4.0,z+d,.14,.28,ROU if (d>0)^(z>0) else JAU,7) for d in(-.2,.2)] for z in(-1.2,1.2)];[m.barre((x,1.8,s*2.2),(x,2.25,s*2.2),.10,FER,7) for x in(17.4,-17.2) for s in(-.7,.7)];m.barre((-16.9,3.0,-1.1),(-16.9,3.0,1.1),.03,NOI,4);[m.boite(-16.95,-16.85,2.35,3.0,z-.2,z+.2,BLC if i%2 else (.55,.70,.86,0),.02) for i,z in enumerate((-.8,-.3,.2,.7))]
    gens(m,nx,[(-16.4,1.85,1.4),(16.2,1.8+1.0,.0) if 0 else (17.6,1.9,-.9)]);drapeau(m,nx,-18.4,2.4,1.7);mat(m,nx,18.2,2.2,2.4,.05)
def bacv(m,nx):
    m.boite;S=[(-13.8,2.6,.9,1.5,.6),(-11.,3.9,.0,1.5,.35),(-9.,4.1,-.7,1.5,.25),(9.,4.1,-.7,1.5,.25),(11.,3.9,.0,1.5,.35),(13.8,2.6,.9,1.5,.6)];loft(m,S,PEINT,4 if nx else 1);loft(m,[(x*.995,w+.03,max(b,-.72),.28,.3) for x,w,b,h,r in S[1:-1]],PRO,2 if nx else 1);m.boite(-13.4,13.4,1.5,1.58,-2.6,2.6,GRP,0);m.boite(-9.5,9.5,1.5,1.60,-3.9,3.9,GRP,0)
    for s in(-1,1):
        m.boite(-9.6,9.6,1.6,2.5,*sorted((s*3.85,s*4.05)),BLC,.05);m.boite(-13.9,-10.4 if 0 else -13.0,1.3,1.6,*sorted((s*.2,s*2.4)),FER,.05);A=[(s*13.6,1.55,q*1.9) for q in(-1,1)]
        if nx:rambarde(m,[(-9.4,2.5,s*3.95),(9.4,2.5,s*3.95)],.55);[bouee(m,x,2.05,s*4.08,s) for x in(-6.5,6.5)]
        m.barre((s*9.7,1.6,-3.9),(s*9.7,3.4,-3.9),.12,ROU,6) if nx else 0;m.barre((s*9.7,3.2,-3.9),(s*9.7,3.2,2.8),.07,BLC,6)
        nx and [m.barre((s*9.7,3.2,z),(s*9.7,3.2,z+.9),.085,ROU,6) for z in(-3.0,-1.2,.6,2.0)]
        B=M();B.boite(0,2.4,-.05,.10,-2.3,2.3,FER,.04);P,N,C,I=B.fin();a=.42;R=np.array([[np.cos(a),-np.sin(a),0],[np.sin(a),np.cos(a),0],[0,0,1.]]);P=P@R.T;N=N@R.T;m.add(P*[s,1,1]+[s*12.6,1.5,0],N*[s,1,1],C,I)
    pont(m,nx,-2.4,2.4,1.0,1.6,3.9,BLC,.5,.5,fen=(.9,.75,1.3,.55),toit=BUL,e=.2);P,N,C,I=(lambda g:(pont(g,nx,-1.5,1.5,.95,0,1.75,BLC,.45,.45,ban=(.35,.85),toit=PEINT,e=.25),g.fin())[1])(M());m.add(P+[0,4.1,0],N,C,I);chem(m,nx,-1.7,4.1,2.1,.24,.24,.0,NOI,NOI)
    if nx:
        for x,z,c in((-6.4,-2.2,(.30,.42,.62,0)),(-6.2,2.1,CREM),(5.6,2.2,(.70,.26,.20,0)),(6.2,-2.1,(.36,.54,.40,0))):      # quatre autos a bord
            g=M();loft(g,[(-2.,.60,.35,.85,.7),(-1.6,.78,.25,1.0,.5),(.6,.78,.25,1.05,.5),(1.9,.66,.30,.90,.7)],c,3);loft(g,[(-1.7,.55,.95,1.1,.8),(-1.2,.66,.95,1.65,.5),(.2,.66,.95,1.65,.5),(.75,.60,.95,1.1,.8)],VIT,3);loft(g,[(-1.25,.60,1.6,1.72,.8),(.2,.60,1.6,1.72,.8)],c,2)
            for dx in(-1.25,1.2):
                for sg in(-1,1):w=M();w.tour(0,0,[(.34,-.1),(.34,.1),(.16,.12)],NOI,12);w.tour(0,0,[(.17,.12),(0,.13)],BLC,10);p,N,C,I=w.fin();g.add(np.c_[p[:,0]+dx,p[:,2]+.34,sg*(p[:,1]+.70)],np.c_[N[:,0],N[:,2],sg*N[:,1]],C,I)
            p,N,C,I=g.fin();m.add(p+[x,1.6,z],N,C,I)
        gens(m,nx,[(-2.0,1.6,2.0),(1.2,1.6,-2.2),(3.2,1.6,.2),(-9,1.6,.6)])
def transat(m,nx):
    c=Coque(118,15.3,8.2,1.2,2.8,1.8,5.2,7.0,.36,.24,(1.6,2.4));coque(m,nx,c,NOI,ROF,CREM,hh=1.2,haut=BLC,bw=1.0,el=.26);[hublots(m,nx,c,-46,45,y,2.0,.24,(.98,.90,.62,0)) for y in(2.4,4.1,5.8)]
    y=_paquebot(m,nx,c,(7.2,[(-40,31,7.0,7.5,5.),(-36,28,6.6,6.5,4.6),(-31,25,6.0,5.8,4.2),(-25,22.5,5.0,4.6,3.)]),2.45,(1.15,1.15,1.95,.55));timon(m,nx,19.4,y,4.0,2.4,BLC,l=5,ail=6.6)
    for x in(11.0,-1.5,-14.0):chem(m,nx,x,y,9.0,2.9,1.9,.16,PEINT,NOI,((.63,.70,BLC),))
    for x in np.arange(-27,16.5,6.1):[canot(m,nx,x,y-1.7,s*6.3,5.0,BLC,BLC) for s in(-1,1)]
    mat(m,nx,36.5,8.0,17,.26,COR,hau=.86,w=5.0,yb=8.9);mat(m,nx,-37,14.8,10.,.18,COR);panneaux(m,nx,[(39,44,8.0),(32.2,35.2,7.6)],2.6,.8,BRU)
    if nx:m.barre((36.5,24.6,0),(-37,24.6,0),.04,NOI,3);[manche(m,x,y,s*3.4,.45,2.) for x in(15.6,4.6,-7.8) for s in(-1,1)];gens(m,nx,[(-37.5+i*.9%3,9.95,-3+i*1.5) for i in range(5)]+[(-33.0,12.6,-2+i*1.4) for i in range(4)]+[(46,9.0,.6),(-46,8.0,1.4),(-45,8.0,-1.0)])
    A=plan(-39,-35.6 if 0 else -36.4,1,.4,.4);drapeau(m,nx,-56.6,9.6,4.0,l=3.2)
def pinard(m,nx):
    c=Coque(40,5.7,2.0,.6,.5,.4,.9,.7,.16,.14,(2.8,3.4));coque(m,nx,c,PEINT,NOI,CREM,hh=.40,haut=BLC,bw=.35)
    for i,x in enumerate((13.6,8.0,2.4,-3.2)):
        n=18 if nx else 7;A=np.linspace(0,2*pi,n+1);cy,r=2.75,1.45;S=[(-2.62,.80),(-2.45,1.22),(-2.05,1.42),(-1.,1.50),(1.,1.50),(2.05,1.42),(2.45,1.22),(2.62,.80)] if nx else [(-2.6,1.3),(0,1.5),(2.6,1.3)];co=(.52,.18,.24,0) if i%2 else TOI
        G=np.array([[(x+u,cy+v*np.sin(a),v*np.cos(a)) for a in A] for u,v in S]);nappe(m,dehors(G,None) if 0 else (G if np.cross(G[1,0]-G[0,0],G[0,1]-G[0,0])@(G[0,0]-[x,cy,0])>0 else G[::-1]),co,False)
        for s,q in((-1,0),(1,-1)):m.add([(x+S[q][0],cy,0)]+[tuple(p) for p in G[q]],(s,0,0),sb(co,.94),[[0,j+1,j+2] for j in range(n)])
        if nx:[m.barre((x+d,cy+1.52*np.sin(a),1.52*np.cos(a)),(x+d,cy+1.52*np.sin(b),1.52*np.cos(b)),.045,FER,4) for d in(-1.5,0,1.5) for a,b in zip(A[:-1],A[1:])];m.tour(x,0,[(.42,4.2),(.42,4.42),(.34,4.5),(0,4.52)],FER,12);[m.boite(x+d-.2,x+d+.2,1.5,2.0,-1.3,1.3,BRU,.04) for d in(-1.5,1.5)]
    pont(m,nx,-16.6,-8.8,2.2,1.6,3.5,BLC,.8,.7,fen=(.7,.75,1.4,.55),toit=PEINT,e=.22);timon(m,nx,-10.6,3.7,1.5,1.7,BOI,l=2.4);chem(m,nx,-14.4,3.7,1.7,.26,.26,0,NOI,NOI)
    nx and rambarde(m,[(16,4.35 if 0 else 1.65,0),(17.6,1.7,0)],.9);gens(m,nx,[(-17.6,1.8,.3),(16.9,1.8,.8)]);drapeau(m,nx,-19.2,2.2,1.7);mat(m,nx,18.6,2.0,2.2,.05)
def _cargo(m,nx,L,B,D,co,haut=BLC,rake=4.,bw=.9,bul=0,**q):c=Coque(L,B,D,1.2,2.2,1.4,rake,4.2,.30,.22,(1.7,2.7),bul=bul);coque(m,nx,c,co,ROF,CREM,hh=.6,haut=haut,bw=bw,el=.2,**q);return c
def bananier(m,nx):
    c=_cargo(m,nx,62,9.6,4.0,BLC,PEINT);hublots(m,nx,c,-26,25,2.2,2.4,.2)
    A=(-9.5,8.2);pont(m,nx,-9.5,8.2,4.2,3.2,5.7,BLC,3.6,1.6,4.0,fen=(.95,.9,1.6,.55),toit=BUL,ram=1.);pont(m,nx,-7.6,6.4,3.5,5.95,8.2,BLC,3.0,1.2,3.4,fen=(.95,.9,1.6,.55),toit=BUL,ram=1.);timon(m,nx,3.6,8.45,2.7,2.2,BLC,l=3.4,ail=4.3);chem(m,nx,-3.2,8.45,5.4,1.35,1.05,.13,(.92,.76,.30,0),PEINT,((.52,.62,BLC),(.30,.52,PEINT)))
    panneaux(m,nx,[(-24,-17.4,3.2),(-16.0,-11.0,3.1),(10.6,15.4,3.2),(17.0,22.6,3.4)],2.5,.8,FER)
    for x in(-16.7,16.2):mats_ch(m,nx,x,3.2,9.6,6.4,BUL)
    if nx:
        g=np.random.default_rng(3);[mo.boule(m,18.4+.55*(i%5)+.1*g.normal(),4.1+.30*(i//10),-1.2+.6*((i//5)%2)+.8*(i%3)*.6,.34,.55,((.93,.80,.28,0),(.60,.72,.30,0))[i%2],8) for i in range(18)];[canot(m,nx,-5.6,6.9,s*3.6,5.0) for s in(-1,1)];[manche(m,x,8.45,s*2.4,.34,1.5) for x in(-.2,-5.8) for s in(-1,1)];gens(m,nx,[(24.4,3.6,1.),(-26,3.5,.4),(-10.6,3.3,2.8)])
    else:[canot(m,nx,-5.6,6.9,s*3.6,5.0) for s in(-1,1)]
    drapeau(m,nx,-30,5.2,2.8,l=2.2)
def liberty(m,nx):
    c=_cargo(m,nx,70,10.8,4.0,GRP,PEINT,2.8);pont(m,nx,-8.6,5.6,4.6,3.1,5.5,GRC,2.0,1.6,fen=(.85,.8,1.7,.55),toit=BUL);pont(m,nx,-7.4,4.6,3.9,5.72,8.0,GRC,1.8,1.4,fen=(.85,.8,1.7,.55),toit=BUL,ram=1.);timon(m,nx,2.4,8.25,2.8,2.2,GRC,l=3.4,ail=4.7);chem(m,nx,-3.8,8.25,4.8,1.05,1.0,.02,PEINT,NOI,((.60,.70,BLC),));hublots(m,nx,c,-30,-20,2.4,2.,.2)
    panneaux(m,nx,[(8.2,14.6,3.1),(17.2,22.4,3.3),(24.6,28,3.6),(-16.4,-10.6,3.1),(-25,-19,3.3)],2.8,.8,FER);pont(m,nx,-32.0,-28.0,2.6,3.6,5.7,GRC,1.,1.6,toit=BUL)
    for x in(15.9,23.5,-17.7):mats_ch(m,nx,x,3.2,9.8,6.6 if x!=23.5 else 5,GRC,(1,-1) if x!=23.5 else (1,))
    for x in(-5.8,):[canot(m,nx,x,6.7,s*4.0,5.6,GRC,TOI) for s in(-1,1)]
    if nx:[m.boite(x-1.2,x+1.2,4.0,5.6,z-1,z+1,((.42,.46,.34,0),BOI)[i%2],.1) for i,(x,z) in enumerate(((10,-1.3),(10.2,1.3),(13,-1.2),(13,1.3),(-13.2,-1.2),(-13.4,1.2)))];[manche(m,x,8.25,s*2.6,.34,1.6) for x in(-.6,-6.2) for s in(-1,1)];gens(m,nx,[(29.4,4.6,.8),(-26.6,3.6,2.),(6.8,3.2,3.2)])
    drapeau(m,nx,-34,5.3,2.8,l=2.2)
def _verriere(m,nx,x0,x1,w,y0,y1,lf=3.,co=BLC,pas=1.5,ct=None):
    """une grande verriere bombee, arceaux et toit clair"""
    n=11 if nx else 5;T=np.linspace(0,1,n)
    def q(x,t):
        a=np.clip((x1-x)/lf,0,1);b=np.clip((x-x0)/1.2,0,1);k=(1-(1-a)**2.2)**.5*(1-(1-b)**2.2)**.5;k=max(k,.04);ang=t*pi/2;return x,y0+(y1-y0)*(np.sin(ang)**.72)*max(.10,k**.8),w*(np.cos(ang)**.50 if t<.999 else 0)*(.35+.65*k)
    X=np.r_[x0,x0+np.array([.1,.35,.7,1.2]),np.arange(x0+1.2+pas,x1-lf,pas),x1-lf+lf*np.array([0,.25,.5,.7,.85,.95,1])];X=X if nx else X[::2] if len(X)%2 else np.r_[X[::2],X[-1]]
    for t0,t1,c_ in((0,.60,VIT),(.60,1.,ct or co)):TT=np.linspace(t0,t1,(6 if nx else 3) if t0==0 else (5 if nx else 2));nappe(m,dehors(np.array([[q(x,t) for t in TT] for x in X]),np.array([0,.6,1.])),c_)
    if nx:
        for x in np.arange(x0+1.2,x1-lf*.35,pas):P=[q(x,t) for t in np.linspace(0,.62,6)];[m.barre((a[0],a[1]+.01,s*(a[2]+.02)),(b[0],b[1]+.01,s*(b[2]+.02)),.045,co,4) for a,b in zip(P[:-1],P[1:]) for s in(-1,1)]
        P=[q(x,.60) for x in X];[m.barre((a[0],a[1]+.02,s*a[2]),(b[0],b[1]+.02,s*b[2]),.07,co,5) for a,b in zip(P[:-1],P[1:]) for s in(-1,1)]
def bmverre(m,nx):
    c=Coque(45.2,8.0,1.6,.6,.7,.3,3.2,1.2,.30,.12,(1.7,2.4),rp=.35);coque(m,nx,c,BLC,PRO,PEINT,hh=.30,haut=PEINT,bw=.25,wl=.2);_verriere(m,nx,-17.6,15.6,3.45,1.35,4.0,6.5,BLC,1.65,BUL)
    timon(m,nx,17.6,1.4,1.05,1.75,BLC,l=2.1,toit=PEINT)
    if nx:[m.boite(x-.2,x+.2,1.4,1.95,z-.25,z+.25,(ROU,BLU)[j%2],.06) for j,x in enumerate(np.arange(-15.6,8,1.65)) for z in(-2.4,-1.5,1.5,2.4)];gens(m,nx,[(-19.0,1.45,-1.6),(-19.4,1.45,.4),(-18.8,1.45,1.8),(-20.4,1.45,1.0)],0);rambarde(m,[(-17.8,1.5,3.5),(-20.8,1.55,3.0),(-22,1.6,1.4),(-22,1.6,-1.4),(-20.8,1.55,-3.0),(-17.8,1.5,-3.5)],.9);[m.tour(x,s*3.66,[(.06,1.4),(.10,1.6),(.16,1.75),(0,1.78)],PHA,8) for x in np.arange(-16,8,4) for s in(-1,1)]
    drapeau(m,nx,-21.6,1.7,1.9)
def vedette(m,nx):
    c=Coque(19.8,4.8,2.0,.5,1.0,.2,2.8,.8,.42,.10,(1.5,2.2),tab=.80);coque(m,nx,c,PEINT,PRO,CREM,hh=.35,haut=BLC,bw=.45);hublots(m,nx,c,3.4,6.8,1.25,1.3,.16,VITF,LAI)
    pont(m,nx,-7.0,4.2,1.85,1.6,3.55,BLC,1.2,.5,1.8,fen=(.85,.95,1.25,.58),toit=BUL,e=.18,ram=.85,sol=PON);timon(m,nx,2.4,3.75 if 0 else 3.76,1.25,1.65 if 0 else 1.55,BLC,l=2.2,toit=PEINT) if nx else m.boite(1.3,3.5,3.7,5.2,-1.2,1.2,BLC,0)
    if nx:
        for x in(-5.4,-3.8,-2.2,-.6):[(m.boite(x-.22,x+.22,4.12,4.22,*sorted((s*.35,s*1.5)),BOI,.04),m.boite(x-.24,x-.17,4.22,4.68,*sorted((s*.35,s*1.5)),BOI,.03)) for s in(-1,1)]
        gens(m,nx,[(-5.4,3.8,.8),(-3.8,3.8,-.7),(-3.8,3.8,1.1),(-2.2,3.8,.7),(-.6,3.8,-1.0),(-.6,3.8,.8),(-8.2,1.65,.6),(-8.2,1.65,-.8)],0);rambarde(m,[c.pt(u,2.05)*[1,0,s*.9]+[0,float(c.pont(u)),0] for s in(1,) for u in np.linspace(.70,.985,7)],.75);rambarde(m,[c.pt(u,2.05)*[1,0,-.9]+[0,float(c.pont(u)),0] for u in np.linspace(.70,.985,7)],.75);[bouee(m,-2.6,2.9,s*1.9,s) for s in(-1,1)] if 0 else 0;[mo.boule(m,x,.75,s*(c.z(x,1.2)+.14),.17,.55,BLC,8) for x in(-5.5,-1.5,2.5) for s in(-1,1)]
    m.barre((1.4,5.2,0),(1.1,6.9,0),.05,BLC,5);drapeau(m,nx,-9.2,2.1,1.9)
def _chateau(m,nx,x0,x1,w,y0,n,ch=2.45,ail=0,lf=2.6):
    """le chateau arriere : etages de cabines puis la passerelle"""
    y=y0
    for i in range(n):q=.35*i;pont(m,nx,x0+q*2,x1-q*.5,w-q,y,y+ch,BLC,1.4,1.2,1.4,fen=(.95,.95,1.9,.55),toit=BUL,e=.35,ram=1. if i==n-1 else 0);y+=ch+.21
    timon(m,nx,x1-n*.18-lf*.8,y,w-.35*n-.6,2.3,BLC,l=lf*1.7,ail=ail or w+.6);radar(m,nx,x1-n*.18-lf*1.1,y+2.5,3.6);return y
def petrolier(m,nx):
    c=_cargo(m,nx,97,15.4,4.2,NOI,PEINT,4.,.12,2.);nx and rambarde(m,[c.pt(u,float(c.pont(u))) for u in np.linspace(.22,.99,26)],1.);nx and rambarde(m,[c.pt(u,float(c.pont(u)))*[1,1,-1] for u in np.linspace(.22,.99,26)],1.)
    y=_chateau(m,nx,-42.5,-30.5,6.4,4.2,3);chem(m,nx,-39.5,y-.1,4.6,1.9,1.5,.10,PEINT,NOI,((.60,.68,BLC),))
    P=(-1.1,-.4,.4,1.1)
    for z,co in zip(P,(ROU,GRC,LAI,GRC)):m.barre((-29.6,5.1,z),(33,5.1,z),.17,co,8 if nx else 3)
    if nx:
        for x in np.arange(-27,33,5.6):m.boite(x-.12,x+.12,4.1,5.0,-1.5,1.5,FER,.03);[(m.tour(x+1.4,s*4.4,[(.75,4.1),(.75,4.55),(.60,4.72),(0,4.78)],BRU,14),m.barre((x+1.4,5.1,s*1.1),(x+1.4,5.1,s*6.4),.11,GRC,6),m.barre((x+1.4,5.1,s*6.4),(x+1.4,4.2,s*6.4),.11,GRC,6),m.tour(x+2.9,s*2.6,[(.20,4.1),(.20,5.7),(.32,5.8),(.30,6.05),(0,6.15)],ROU,8)) for s in(-1,1)]
        [m.boite(x-.9,x+.9,4.2,4.9,-2.6,2.6,FER,.08) for x in(2.0,)];pont(m,nx,34,38.5,3.0,4.3,6.0,BLC,.8,.8,toit=BUL,e=.1);gens(m,nx,[(10.8,4.2,-3.2),(-20.6,4.2,3.6),(40.4,5.,.8)],0)
    m.barre((-1,4.2,0),(-1,12.4,0),.34,JAU,10 if nx else 4);[m.barre((-1,11.8,0),(-1+3.0,13.4 if 0 else 11.0,s*6.4),.20,JAU,7 if nx else 3) for s in(-1,1)];[canot(m,nx,-36.6,7.8,s*7.0,5.6) for s in(-1,1)];mat(m,nx,42.5,5.8,5.2,.16,BLC);drapeau(m,nx,-46.6,5.8,3.2,l=2.5)
def ferry1(m,nx):
    c=Coque(78,13.2,6.6,1.2,1.8,.3,5.2,2.2,.36,.10,(1.6,2.4),tab=.84);coque(m,nx,c,BLC,PRO,PEINT,hh=1.1,haut=PEINT,bw=.6,wl=.4);hublots(m,nx,c,-30,24,3.6,2.6,.28,VITF,BLC)
    y=6.1
    for a,b,w,l in((-33,27.5,6.1,6.0),(-29,24.5,5.6,5.4)):pont(m,nx,a,b,w,y,y+2.5,BLC,w*.9,1.6,l,fen=(1.15,1.5,2.1,.56),toit=BUL,e=.35,ram=1.,sol=(.42,.60,.50,0));y+=2.72
    timon(m,nx,19.4,y,3.6,2.35,BLC,l=4.6,ail=6.2);chem(m,nx,-6.0,y,6.4,2.6,1.6,.20,PEINT,NOI,((.54,.70,BLC),));radar(m,nx,17.2,y+2.6,3.8)
    for x in(-18.5,-11.,2.,9.5):[canot(m,nx,x,y+.9,s*4.9,6.0) for s in(-1,1)]
    m.boite(-38.75,-38.45,1.0,5.6,-4.2,4.2,FER,.06)
    if nx:[m.boite(-38.95,-38.7,1.2,5.4,z-.12,z+.12,GRC,.02) for z in np.linspace(-3.6,3.6,7)];gens(m,nx,[(-30.6+1.3*(i%3),8.85,-4+1.3*i) for i in range(7)]+[(-26+1.5*(i%4),y,-2+.9*i) for i in range(5)],0);[(m.boite(-24+x,-23.6+x,y+.35,y+.45,z-1,z+1,BOI,.03),m.boite(-24.1+x,-24+x,y+.45,y+.9,z-1,z+1,BOI,.02)) for x in(0,1.6,3.2) for z in(-2.4,2.4)]
    drapeau(m,nx,-37.2,7.0,3.2,l=2.6)
def hydro(m,nx):
    Y=1.9;g=M();c=Coque(26.6,4.8,1.6,1.0,.8,.1,4.6,1.4,.46,.10,(1.4,2.1),tab=.78);coque(g,nx,c,PEINT,PRO,BLC,hh=.35,haut=BLC,bw=.12,wl=.1);n=10 if nx else 4
    S=[(-9.6,1.75,1.4,3.1,.7),(-8.6,1.95,1.4,3.5,.6),(3.2,1.95,1.4,3.5,.6),(4.6,1.85,1.4,3.35,.7),(7.6,1.25,1.5,2.45,.8),(9.2,.5,1.6,1.95,.9)];loft(g,S,BLC,4 if nx else 1)
    for s in(-1,1):
        A=[(-8.2,1.97),(3.4,1.97)];g.quad((-8.2,2.25,s*1.975),(3.4,2.25,s*1.975),(3.4,3.0,s*1.965),(-8.2,3.0,s*1.965),VIT,(0,0,s));nx and [g.barre((x,2.2,s*1.985),(x,3.02,s*1.975),.05,BLC,4) for x in np.arange(-8.2,3.5,1.45)]
    pont(g,nx,2.4,5.6,1.35,3.2,4.7,BLC,1.1,.4,1.5,ban=(.30,.85,3.0,.9),toit=PEINT,e=.15);g.barre((2.6,4.7,0),(2.1,6.2,0),.07,BLC,6);nx and (g.boite(2.2,2.35,5.5,5.65,-.8,.8,GRC,.03),drapeau(g,nx,-12.2,1.7,1.6));P,N,C,I=g.fin();m.add(P+[0,Y,0],N,C,I)
    for x,w in((6.0,3.5),(-7.6,3.0)):      # les ailes sous l'eau
        for s in(-1,1):m.barre((x,2.9,s*1.7),(x-.5,-.1,s*w),.16,GRC,7 if nx else 3);m.barre((x-.5,-.1,s*w),(x-.6,-.6,0),.20,GRC,7 if nx else 3);m.barre((x,2.0,s*.4),(x-.5,-.5,s*.7),.12,GRC,6 if nx else 3)
    m.barre((-9.6,2.0,0),(-11.4,-.5,0),.10,FER,6)
def hov1(m,nx):
    A=plan(-20.4,20.4,9.0,8.0,3.6,8.5,8 if nx else 3);anneau(m,A,[(-1.0,-.15),(-.35,-.05),(.0,.6),(-.05,1.3),(-.45,1.75),(-1.1,1.86)] if nx else [(-.6,-.1),(0,.7),(-.4,1.75),(-1.1,1.8)],NOI)
    if nx:
        for x,z,u,v in tour_(A,1.15):P=[(x+u*d,y,z+v*d) for d,y in((-.55,-.1),(.08,.35),(.12,.95),(-.2,1.6))];[m.barre(a,b,.14,(.20,.21,.24,0),5) for a,b in zip(P[:-1],P[1:])]
    B=plan(-19.6,19.6,8.4,7.6,3.2,8.,8 if nx else 3);anneau(m,B,[(0,1.7),(.12,1.9),(.10,2.2),(-.3,2.45)] if nx else [(0,1.7),(0,2.4)],PEINT);dessus(m,B,2.45 if nx else 2.4,BUL,-.3 if nx else 0)
    pont(m,nx,-14.6,15.6,6.6,2.4,4.7,BLC,5.6,1.4,7.,ban=(.34,.84,-13.5,1.6),toit=BUL,e=.18);m.boite(-12,9,3.0 if 0 else 2.75,2.95,*(-6.68,6.68),PEINT,0) if 0 else 0;timon(m,nx,8.6,4.9,2.3,2.0,BLC,l=4.0,toit=PEINT)
    for x,s in((7.0,1),(7.0,-1),(-10.6,1),(-10.6,-1)):      # quatre pylones, quatre grandes helices
        z=s*4.6;g=M();loft(g,[(x-1.1,.12,4.8,8.6,.6),(x-.3,.42,4.8,8.9,.6),(x+.7,.10,4.8,8.6,.6)],PEINT,3 if nx else 1);P,N,C,I=g.fin();m.add(P+[0,0,z],N,C,I);g=M();loft(g,[(x-1.4,.10,8.75,9.15,.9),(x-.8,.42,8.5,9.4,.9),(x+1.0,.48,8.45,9.45,.9),(x+1.7,.12,8.8,9.1,.9)],BLC,4 if nx else 1);P,N,C,I=g.fin();m.add(P+[0,0,z],N,C,I)
        for a in np.arange(4)*pi/2+.5:u=np.array([0,np.sin(a),np.cos(a)]);v=np.array([0,np.cos(a),-np.sin(a)]);o=np.array([x+1.55,8.95,z]);[m.add([o+u*.2-v*.12,o+u*.2+v*.12,o+u*1.6+v*.24+[.06,0,0],o+u*2.55+v*.14,o+u*2.6-v*.08,o+u*1.6-v*.20-[.06,0,0]],(e,0,0),NOI,[[0,1,2],[0,2,5],[5,2,3],[5,3,4]]) for e in(1,-1)];nx and [m.add([o+u*2.25+v*.17+[.01*e,0,0],o+u*2.55+v*.14+[.01*e,0,0],o+u*2.6-v*.08+[.01*e,0,0],o+u*2.25-v*.12+[.01*e,0,0]],(e,0,0),JAU,[[0,1,2],[0,2,3]]) for e in(1,-1)]
    for s in(-1,1):g=M();loft(g,[(-18.8,.10,2.5,9.8,.4),(-17.8,.28,2.5,10.4,.5),(-15.6,.12,2.5,9.6,.4)],BLC,3 if nx else 1);loft(g,[(-18.7,.13,8.2,10.0,.4),(-17.8,.31,8.2,10.5,.5),(-15.8,.15,8.2,9.8,.4)],PEINT,3 if nx else 1);P,N,C,I=g.fin();m.add(P+[0,0,s*3.4],N,C,I)
    nx and gens(m,nx,[(-15.8,2.5,1.),(-16.2,2.5,-.8)],0);radar(m,nx,7.0,7.1,3.0)
def minera(m,nx):
    c=_cargo(m,nx,99,15.4,4.6,PEINT,BLC,4.,.12,2.);[rambarde(m,[c.pt(u,float(c.pont(u)))*[1,1,s] for u in np.linspace(.20,.99,24)],1.) for s in(-1,1)] if nx else 0
    y=_chateau(m,nx,-43.5,-31.5,6.4,4.6,3);chem(m,nx,-40.4,y-.1,4.4,1.8,1.5,.10,PEINT,NOI,((.60,.68,BLC),));X=[(-28.6+i*9.4,-21.2+i*9.4,4.6) for i in range(7)];panneaux(m,nx,X,5.0,1.3,BRU)
    if nx:tas(m,nx,X[2][0]+.6,X[2][1]-.6,4.2,5.7,1.5,(.62,.36,.24,0),5)
    for i in(0,2,4):      # les grues de bord
        x=-20.0+i*9.4;m.tour(x,0,[(.9,4.6),(.75,9.4),(1.05,9.7),(1.05,10.6),(.6,11.0),(0,11.1)],JAU,16 if nx else 6);nx and m.boite(x+.4,x+1.5,9.6,11.2,.4,1.5,BLC,.12);[m.barre((x+.8,10.0,s*.5),(x+8.6,12.6,s*.15),.16,JAU,6 if nx else 3) for s in(-1,1)];nx and [m.barre((x,11.0,0),(x+8.6,12.6,0),.04,NOI,3),m.barre((x+8.6,12.6,0),(x+8.6,7.6,0),.04,NOI,3),m.boite(x+8.1,x+9.1,6.8,7.7,-.5,.5,FER,.15)]
    [canot(m,nx,-37.6,8.2,s*7.0,5.6) for s in(-1,1)];mat(m,nx,43,6.2,5.4,.16,BLC);gens(m,nx,[(-20,4.6,6.4),(41,5.6,1.)],0);drapeau(m,nx,-47.6,6.2,3.2,l=2.5)
def methan(m,nx):
    c=_cargo(m,nx,117,18.4,5.4,PEINT,BLC,5.,.12,2.4);y=_chateau(m,nx,-53,-40.5,7.6,5.4,4);chem(m,nx,-49.6,y-.1,4.2,2.0,1.6,.10,PEINT,NOI,((.58,.68,BLC),))
    for x in(-27.6,-9.2,9.2,27.2):      # quatre spheres posees dans leur jupe
        r=8.0 if x<27 else 7.6;n=30 if nx else 10;k=15 if nx else 5;m.tour(x,0,[(r+.15,5.0),(r+.15,6.6),(r+.05,6.9)],GRC,n);A=np.linspace(0,pi/2,k);m.tour(x,0,[(r*np.cos(a),6.7+r*np.sin(a)) for a in A],BUL,n)
        if nx:m.tour(x,0,[(1.5,14.35 if r>7.9 else 13.95),(1.5,15.0),(1.2,15.15),(0,15.2)],GRC,16);m.tour(x,0,[(r*np.cos(.28)+.06,6.7+r*np.sin(.28)-.2),(r*np.cos(.28)+.10,6.7+r*np.sin(.28)),(r*np.cos(.28)+.02,6.7+r*np.sin(.28)+.2)],PEINT,n)
    if nx:rambarde(m,[(-40,15.2,0),(36,15.2,0)],1.);[m.barre((-40,15.1,z),(35,15.1,z),.14,co,6) for z,co in((-.7,GRC),(.7,LAI))];[m.barre((x,5.4,0),(x,15.0,0),.22,GRC,7) for x in(-18.4,0,18.2,36.4)];[rambarde(m,[c.pt(u,float(c.pont(u)))*[1,1,s] for u in np.linspace(.16,.99,26)],1.,pas=3.) for s in(-1,1)]
    [canot(m,nx,-46.6,9.4,s*8.2,6.) for s in(-1,1)];mat(m,nx,50,7.2,6.,.18,BLC);gens(m,nx,[(44,6.,1.4),(-38.6,5.5,4.)],0);drapeau(m,nx,-56.4,7.2,3.6,l=2.8)
def portec(m,nx):
    c=_cargo(m,nx,125,18.8,5.6,PEINT,BLC,6.,.12,2.6);y=_chateau(m,nx,-51.5,-41.,8.0,5.6,4,ail=9.3);chem(m,nx,-49.0,y-.1,3.8,1.9,1.9,.06,PEINT,NOI,((.54,.66,BLC),))
    K=[(.78,.24,.18,0),(.20,.38,.62,0),(.86,.52,.18,0),(.26,.50,.38,0),(.90,.88,.82,0),(.46,.48,.52,0),(.88,.72,.28,0),(.48,.26,.24,0)];g=np.random.default_rng(12);w=2.44;h=2.55;l=6.1
    def boite_(x,yy,z,co,bout):
        m.boite(x,x+l,yy,yy+h-.05,z-w/2+.03,z+w/2-.03,co,0)
        if nx and abs(z)>w*2.8:s=np.sign(z);[m.quad((x+d,yy+.18,z+s*(w/2-.02)),(x+d+.18,yy+.18,z+s*(w/2-.02)),(x+d+.18,yy+h-.25,z+s*(w/2-.02)),(x+d,yy+h-.25,z+s*(w/2-.02)),sb(co,.80),(0,0,s)) for d in np.arange(.35,l-.3,.62)]
        if nx and bout:[m.quad((x+l+.02,yy+.12,z+d),(x+l+.02,yy+.12,z+d+.07),(x+l+.02,yy+h-.2,z+d+.07),(x+l+.02,yy+h-.2,z+d),sb(co,.75),(1,0,0)) for d in(-.6,-.04,.5)]
    X=[-38.4+i*6.55 for i in range(13)]+[-59.4 if 0 else -58.6]
    for i,x in enumerate(X):
        n=5 if x<-50 else 7 if x<30 else 5 if x<37 else 3;t=2 if x<-50 else 4 if x<34 else 3 if x<44 else 2;H=[max(1,t-int(g.integers(0,3)==0)-int(g.integers(0,7)==0)) for _ in range(n)]
        if nx:m.boite(x-.1,x+l+.1,5.3,6.5,-n*w/2-.1,n*w/2+.1,FER,.05)
        for j in range(n):
            if not nx:continue
            for q in range(H[j]):
                if 0<j<n-1 and q<H[j]-1 and i not in(0,12) and g.random()<.999 and min(H[j-1],H[j+1])>q:continue      # cache au milieu du tas
                boite_(x,6.5+q*h,(j-(n-1)/2)*w,K[int(g.integers(8))],i in(6,12) or x>33)
        if not nx:[m.boite(x,x+l,5.4 if q==0 else 5.4+q*t*h/2,5.4+(q+1)*t*h/2,-n*w/2,n*w/2,K[(i*3+q*2)%8],0) for q in(0,1)]
    if nx:[rambarde(m,[c.pt(u,float(c.pont(u)))*[1,1,s] for u in np.linspace(.03,.99,28)],1.,pas=3.2) for s in(-1,1)]
    [canot(m,nx,-46.6,9.8,s*8.6,6.) for s in(-1,1)];mat(m,nx,54.6,7.4,6.6,.18,BLC);gens(m,nx,[(51.5,6.9,1.2)],0);drapeau(m,nx,-61.2,7.2,3.6,l=2.8)
def roulier(m,nx):
    c=Coque(98,15.8,6.4,1.2,1.4,.2,4.2,2.4,.28,.08,(1.7,2.5),tab=.92);coque(m,nx,c,PEINT,ROF,BLC,hh=.7,haut=BLC,bw=.05,wl=.5);Y0,Y1=6.3,14.4;S=[]
    for x,k,h in((-48.2,.95,.96),(-47.4,.99,1.),(24,.99,1.),(33,.93,1.),(39.5,.76,.985),(43.5,.52,.95),(45.6,.26,.90)):S.append((x,7.85*k,Y0-.5,Y0+(Y1-Y0)*h,.16))
    loft(m,S,BLC,4 if nx else 1);[m.quad((-46.8,8.0,s*7.80),(24,8.0,s*7.80),(24,8.7,s*7.80),(-46.8,8.7,s*7.80),PEINT,(0,0,s)) for s in(-1,1)]
    if nx:[[ (lambda P:m.add(P,(0,0,s),FER,[[0,1,2],[0,2,3],[0,3,4],[0,4,5]]))([(x+a,y+b,s*7.81) for a,b in((-.7,-.28),(.7,-.28),(.8,0),(.7,.28),(-.7,.28),(-.8,0))]) for x in np.arange(-43,23,5.2) for s in(-1,1)] for y in(10.4,12.6)];[m.tour(x,z,[(.55,14.3),(.55,15.0),(.8,15.1),(.8,15.35),(0,15.45)],GRC,12) for x in np.arange(-34,30,8) for z in(-5,5)];[m.barre((-46,Y1-.02,s*7.0),(26,Y1-.02,s*7.0),.10,GRC,5) for s in(-1,1)]
    pont(m,nx,32.6,41.6,6.2,13.6,15.2,BLC,3.6,.8,3.,toit=None);timon(m,nx,37.0,14.4 if 0 else 15.0,6.6,2.4,BLC,l=7.0,ail=8.2);chem(m,nx,-37,14.3,3.0,2.2,1.6,.08,PEINT,NOI,((.45,.62,BLC),));radar(m,nx,35.2,17.5,3.6)
    P=M();P.boite(0,9.6,-.15,.15,-3.4,3.4,FER,.05);nx and [P.boite(x,x+.2,.15,.22,-3.2,3.2,GRC,0) for x in np.arange(.8,9.4,.8)];p,N,C,I=P.fin();a=2.0;R=np.array([[np.cos(a),-np.sin(a),0],[np.sin(a),np.cos(a),0],[0,0,1.]]);m.add(p@R.T+[-48.5 if 0 else -46.6 if 0 else -48.3,1.6 if 0 else 4.6,0],N@R.T,C,I);m.boite(-48.75,-48.4,3.4,12.2,-3.9,3.9,FER,.05)
    [canot(m,nx,-30.5,13.0,s*8.5,6.) for s in(-1,1)];drapeau(m,nx,-46.4,14.2,2.8,l=2.4)
def batobus(m,nx):
    c=Coque(24.4,5.2,1.35,.5,.5,.1,2.4,.6,.40,.12,(1.6,2.3),tab=.72);coque(m,nx,c,PEINT,NOI,BLC,hh=.28,haut=BLC,bw=.15,wl=.18);_verriere(m,nx,-9.2,8.6,2.25,1.15,3.25,5.4,BLC,1.35,BUL)
    if nx:[(m.boite(x-.2,x+.2,1.2,1.65,z-.24,z+.24,(ORA,BLU)[j%2],.06),m.boite(x-.24,x-.16,1.65,2.15,z-.24,z+.24,(ORA,BLU)[j%2],.05)) for j,x in enumerate(np.arange(-8,3,1.35)) for z in(-1.5,-.9,.9,1.5)];rambarde(m,[(-9.4,1.25,2.1),(-11.6,1.25,1.8),(-11.6,1.25,-1.8),(-9.4,1.25,-2.1)],.85);gens(m,nx,[(-10.2,1.2,.9),(-10.5,1.2,-.8)],0);rambarde(m,[c.pt(u,1.2)*[1,0,.85]+[0,float(c.pont(u))-.02,0] for u in(.86,.92,.97)],.6);rambarde(m,[c.pt(u,1.2)*[1,0,-.85]+[0,float(c.pont(u))-.02,0] for u in(.86,.92,.97)],.6);[mo.boule(m,x,.35,s*(c.z(x,.8)+.12),.15,.5,BLC,8) for x in(-6,-1,4) for s in(-1,1)]
    drapeau(m,nx,-11.6,1.3,1.5)
def croisi(m,nx):
    c=Coque(133,17.6,8.6,1.2,2.2,.8,9.0,4.8,.34,.18,(1.5,2.2),bul=2.);coque(m,nx,c,BLC,ROF,PEINT,hh=.9,haut=PEINT,bw=.9,wl=.6);[hublots(m,nx,c,-52,42,y,2.6,.34,VITF,0) for y in(3.4,5.6)]
    y=7.7;E=[(-55,39,8.3,8.4,5.),(-53,37,8.2,8.,5.),(-50,34.5,8.1,7.4,4.4),(-46.5,32,8.0,7.,4.),(-42,29.5,7.6,6.4,3.6)]
    for i,(a,b,w,lf,rb) in enumerate(E):
        A=pont(m,nx,a,b,w,y,y+2.5,BLC,w*.9,rb,lf,ban=(.30,.86,-1e9,2.4) if i else (.30,.80,-1e9,3.2),toit=BUL,e=.75 if 0<i<4 else .3,ep=.20,ram=0)
        if nx and 0<i<4:      # les balcons : garde-corps de verre et separations
            for s in(-1,1):m.quad((a+rb+1,y+.02,s*(w+.68)),(b-lf-1,y+.02,s*(w+.68)),(b-lf-1,y+.95,s*(w+.68)),(a+rb+1,y+.95,s*(w+.68)),(.62,.82,.90,0),(0,0,s));[m.boite(x-.06,x+.06,y,y+2.5,*sorted((s*w,s*(w+.62))),BLC,0) for x in np.arange(a+rb+1.2,b-lf-1,2.9)]
        y+=2.72
    timon(m,nx,24.6,y,7.0,2.5,BLC,l=5.4,ail=9.2);pont(m,nx,-31,6,5.2,y,y+2.5,BLC,2.4,2.4,3.,ban=(.25,.88,-1e9,2.2),toit=BUL,e=.4,ram=1.,sol=(.42,.62,.60,0));y2=y+2.72
    A=plan(-21,-9,2.6,2.4,2.4,None,6 if nx else 2);anneau(m,A,[(.4,y2),(.4,y2+.4),(0,y2+.4)],TOI);dessus(m,A,y2+.30,(.30,.72,.80,0));chem(m,nx,-37.6,y,8.6,3.6,2.2,.24,PEINT,BLU,((.40,.56,BLC),));m.barre
    if nx:
        P=[(-2.0+3.2*np.cos(t*4.4)*(1-.0*t),y2+5.8-5.2*t,3.0*np.sin(t*4.4)) for t in np.linspace(0,1,16)];[m.barre(a,b,.40,JAU,9) for a,b in zip(P[:-1],P[1:])];m.barre((1.2,y2,0),(1.2,y2+5.8,0),.16,BLC,7);[m.boite(x-.8,x+.8,y2+.25,y2+.38,z-.3,z+.3,BLC if i%2 else (.36,.62,.78,0),.05) for i,x in enumerate(np.arange(-28,-6,1.4)) for z in(-4.2,4.2)];[(m.barre((x,y2,z),(x,y2+2.1,z),.04,BLC,4),m.tour(x,z,[(1.0,y2+1.9),(.5,y2+2.25),(0,y2+2.4)],ORA if i%2 else BLC,10)) for i,(x,z) in enumerate(((-26,3.4),(-22,-3.4),(-8,3.4),(-6.4,-3.4)))];gens(m,nx,[(-24+2.1*i,y2,(-1)**i*3.5) for i in range(8)]+[(-52,10.5,-2+2*i) for i in range(3)],0)
    for x in np.arange(-34,24,8.2):[canot(m,nx,x,8.5,s*9.0,7.2,BLC,ORA,0) for s in(-1,1)]
    radar(m,nx,20.6,y+2.7,4.8);[mo.boule(m,14.5,y+2.2 if 0 else y+.2,z,1.3 if nx else 1.2,2.6,BLC,14 if nx else 6) for z in(-3.,3.)];drapeau(m,nx,-64.4,9.0,3.8,l=3.)
def ferry2(m,nx):
    c=Coque(114,17.8,9.0,1.2,1.8,.2,7.6,3.0,.34,.08,(1.6,2.3),tab=.90,bul=1.8);coque(m,nx,c,PEINT,ROF,BLC,hh=1.8,haut=BLC,bw=.6,wl=.6);hublots(m,nx,c,-44,34,5.0,3.,.34,BLC,0)
    y=8.4
    for i,(a,b,w,l) in enumerate(((-50,38,8.4,8.2),(-47,35.5,8.1,7.4),(-42,33,7.7,6.8))):pont(m,nx,a,b,w,y,y+2.6,BLC,w*.9,2.4,l,ban=(.32,.80,-1e9,2.6) if i==1 else None,fen=(1.15,1.6,2.5,.56) if i!=1 else None,toit=BUL,e=.4,ram=1. if i==2 else 0,sol=(.36,.56,.52,0));y+=2.82
    timon(m,nx,26.4,y,6.6,2.5,BLC,l=5.4,ail=9.0);chem(m,nx,-27,y,7.0,3.4,2.4,.18,PEINT,NOI,((.36,.58,BLC),));radar(m,nx,23.4,y+2.7,4.4)
    for x in np.arange(-15,16,7.6):[canot(m,nx,x,y+.6,s*7.0,6.6) for s in(-1,1)]
    m.boite(-56.95,-56.6,1.2,7.6,-6.2,6.2,FER,.06)
    if nx:[m.boite(-57.12,-56.9,1.4,7.4,z-.14,z+.14,GRC,.02) for z in np.linspace(-5.4,5.4,9)];pont(m,nx,-10,8,3.4,y,y+2.4,BLC,1.2,1.2,fen=(1.1,1.4,2.2,.55),toit=BUL,e=.3);gens(m,nx,[(-39+2.0*(i%6),y,-5+1.1*i) for i in range(9)],0);[m.boite(-40+x,-39.6+x,y+.35,y+.5,z-1.2,z+1.2,BLU,.03) for x in(0,2,4,6) for z in(-4,0,4)]
    drapeau(m,nx,-55.4,9.4,3.6,l=3.)
def ngv(m,nx):
    c=Coque(64,4.4,4.0,1.1,.8,0,9.6,1.0,.46,.05,(1.4,1.9),tab=.92)
    for s in(-1,1):g=M();coque(g,nx,c,PEINT,NOI,BLC,hh=.5,haut=BLC,bw=.0,wl=.5);P,N,C,I=g.fin();m.add(P+[0,0,s*5.3],N,C,I)
    S=[(-31.4,7.2,3.6,8.6,.30),(-30,7.45,3.4,9.2,.28),(4,7.45,3.4,9.6,.28),(14,7.2,3.4,9.2,.34),(22,6.2,3.5,7.6,.50),(28,4.2,3.7,5.8,.80),(31.5,1.4,4.1,4.9,.9)];loft(m,S,BLC,5 if nx else 1);X=np.array([q[0] for q in S])
    def z(x,y):
        w,b,h,r=[np.interp(x,X,[q[i] for q in S]) for i in(1,2,3,4)];e=min(w,(h-b)/2)*r;d=max(0,y-(h-e));return w-e+np.sqrt(max(0,e*e-d*d))
    for a,b,y0,y1,co in((-28,20,6.6,7.9,VIT),(-29.5,24,4.6,5.3,PEINT)):
        for s in(-1,1):Q=np.linspace(a,b,26 if nx else 14);G=np.array([[(x,y,s*(z(x,y*1. if x<16 or y1<6 else y-(x-16)*.12)+.03)) if 0 else (x,y-(max(0,x-12)*.11 if y1>6 else 0),s*(z(x,y-(max(0,x-12)*.11 if y1>6 else 0))+.03)) for y in(y0,y1)] for x in Q]);nappe(m,dehors(G,np.array([0,0,1.*s])),co,False)
        if nx and co==VIT:[m.barre((x,y0-(max(0,x-12)*.11),s*(z(x,y0)+.04)),(x,y1-(max(0,x-12)*.11),s*(z(x,y1-(max(0,x-12)*.11))+.04)),.05,BLC,4) for x in np.arange(a+2,b,2.4) for s in(-1,1)]
    pont(m,nx,2,13.5,4.2,9.2,11.4,BLC,3.6,.8,5.,ban=(.34,.84,4.,1.3),toit=PEINT,e=.25)
    for s in(-1,1):g=M();loft(g,[(-26,.4,8.8,11.0,.5),(-24.4,.9,8.8,12.2,.5),(-20,.7,8.8,11.6,.5),(-18.6,.3,8.8,10.2,.5)],PEINT,4 if nx else 1);P,N,C,I=g.fin();m.add(P+[0,0,s*5.0],N,C,I)
    radar(m,nx,5.5,11.6,3.);nx and [m.boite(x-.8,x+.8,9.6,10.3,z_-.5,z_+.5,GRC,.12) for x in(-14,-8) for z_ in(-3,0,3)];nx and rambarde(m,[(-30,9.3,6.),(-30,9.3,-6.)],1.);drapeau(m,nx,-30.4,9.0,2.6,l=2.2)
def vap1(m,nx):
    c=Coque(36.6,6.4,2.2,1.1,1.1,.6,2.6,1.6,.36,.24,(1.7,2.4));coque(m,nx,c,BLC,PRO,PEINT,hh=.40,haut=PEINT,bw=.45,ram=.9);hublots(m,nx,c,-13,13,1.25,2.3,.18,VITF,LAI)
    pont(m,nx,-12.4,-3.4,2.3,1.75,4.0,BLC,.8,1.2,fen=(1.0,.95,1.5,.56),toit=BUL,e=.3,ram=.9,sol=PON);pont(m,nx,3.4,11.2,2.2,1.75,4.0,BLC,1.4,.7,1.8,fen=(1.0,.95,1.5,.56),toit=BUL,e=.3,ram=.9,sol=PON);m.boite(-3.6,3.6,4.02,4.20,-2.5,2.5,BUL,.05);m.boite(-3.4,3.4,1.75,4.02,-1.9,1.9,BLC,0)
    chem(m,nx,-.6,4.2,7.0,.62,.62,.03,PEINT,NOI,((.60,.66,LAI),(.70,.76,LAI)));timon(m,nx,5.0,4.25,1.4,1.75,BOI,l=2.2)
    for s in(-1,1):      # les roues a aubes sous leur tambour en soleil
        r=2.75;y0=1.3;g=M();n=22 if nx else 9;A=np.linspace(0,pi,n);zi,ze=2.9,5.0;P=[(r*np.cos(a),y0+r*np.sin(a)) for a in A]
        g.add([(x,y,z) for x,y in P for z in(zi,ze)],[(np.cos(a),np.sin(a),0) for a in A for z in(0,1)],PEINT,[t for i in range(n-1) for t in((2*i,2*i+1,2*i+3),(2*i,2*i+3,2*i+2))]);g.add([(0,y0,ze)]+[(x,y,ze) for x,y in P],(0,0,1),BLC,[[0,i+1,i+2] for i in range(n-1)]);g.add([(0,y0,zi)]+[(x,y,zi) for x,y in P],(0,0,-1),BLC,[[0,i+1,i+2] for i in range(n-1)])
        if nx:
            for a in np.linspace(.18,pi-.18,9):g.barre((.85*np.cos(a),y0+.85*np.sin(a),ze+.04),(2.45*np.cos(a),y0+2.45*np.sin(a),ze+.04),.10,PEINT,5)
            B=np.linspace(0,pi,14);[g.barre((q*np.cos(a),y0+q*np.sin(a),ze+.03),(q*np.cos(b),y0+q*np.sin(b),ze+.03),w,co,6) for q,w,co in((2.68,.12,LAI),(.72,.10,LAI)) for a,b in zip(B[:-1],B[1:])]
        for a in np.arange(12 if nx else 6)*2*pi/(12 if nx else 6):
            g.boite(-.05,.05,-2.45,-1.75,-.95,.95,ROU,0) if 0 else 0;u=np.array([np.cos(a),np.sin(a)]);v=np.array([-u[1],u[0]])*.05;q=[(*(np.array([0,y0-.15])+u*e+v*f),z) for e in(1.75,2.5) for f in(-1,1) for z in(zi+.15,ze-.15)]
            for w_ in((0,1,5,4),(2,3,7,6),(4,5,7,6)):p=[q[j] for j in w_];nn=np.cross(np.subtract(p[1],p[0]),np.subtract(p[2],p[0]));[g.add(np.array(p)+nn/max(1e-6,np.linalg.norm(nn))*.01*e,nn*e,ROU,[[0,1,2],[0,2,3]]) for e in(1,-1)]
        g.boite(-3.6,3.6,1.55,1.75,2.6,5.15,PON,.04);P_,N_,C_,I_=g.fin();m.add(P_*[1,1,s],N_*[1,1,s],C_,I_)
    gens(m,nx,[(-9.5+1.7*i,4.25,(-1)**i*1.1) for i in range(4)]+[(9.6,4.25,.6),(-15,2.0,.7),(14.0,2.4,-.5)]);mat(m,nx,13.2,2.0,7.4,.12,hau=.8,w=2.2,yb=2.6);mat(m,nx,-14.2,1.9,6.2,.11);drapeau(m,nx,-17.4,2.8,2.3,l=1.9);[canot(m,nx,-6.6,5.0,s*2.1,3.8,BLC,BLC) for s in(-1,1)]
def trans1(m,nx):
    c=Coque(57,8.5,3.7,1.2,1.6,1.0,2.0,2.8,.40,.26,(1.5,2.3));coque(m,nx,c,NOI,PRO,CREM,hh=.6,haut=BLC,bw=.75);hublots(m,nx,c,-23,22,2.0,1.9,.19,(.95,.88,.60,0))
    pont(m,nx,-17,14.5,3.7,3.0,5.3,BLC,3.2,1.8,3.8,fen=(1.0,.95,1.6,.56),toit=BUL,e=.4,ram=1.,sol=PON);pont(m,nx,-10,9.5,2.6,5.5,7.5,BLC,2.0,1.,2.4,fen=(.9,.85,1.7,.56),toit=BUL,e=.3,sol=PON);timon(m,nx,8.0,7.75,2.0,2.0,BOI,l=2.8,ail=3.7)
    for x in(2.6,-5.2):chem(m,nx,x,7.6,6.4,.95,.85,.10,(.90,.72,.36,0),NOI,((.60,.70,PEINT),))
    for x in(-13.4,-7.4,4.6):[canot(m,nx,x,6.2,s*3.2,4.6,BLC,BLC) for s in(-1,1)]
    for x,h in((19.5,11.6),(-20.4,10.8)):mat(m,nx,x,3.2,h,.18,COR,hau=.86,w=3.3,yb=4.);
    if nx:m.barre((19.5,14.7,0),(-20.4,13.9,0),.03,NOI,3);[manche(m,x,7.6,s*1.9,.32,1.5) for x in(5.6,-1.4,-8.8) for s in(-1,1)];[bouee(m,x,5.0 if 0 else 6.0,s*3.95,s) for x in(-2,10) for s in(-1,1)]
    panneaux(m,nx,[(16.0,18.6,3.1)],1.6,.6,BRU);gens(m,nx,[(-15.6,5.55,.8),(-14.8,5.55,-1.4),(12.4,5.55,.9),(12.2,5.55,-1.),(-19,3.2,1.2),(-23.4,3.5,-.5),(23,4.1,.3)]);drapeau(m,nx,-27.4,4.7,2.9,l=2.3)
def lepere(m,nx):
    c=Coque(27,5.4,2.0,.6,1.0,.3,2.2,1.2,.38,.18,(1.6,2.3));coque(m,nx,c,BLC,BLU,PEINT,hh=.45,haut=PEINT,bw=.40,ram=.85);hublots(m,nx,c,-7,7,1.05,1.9,.16,VITF,LAI)
    pont(m,nx,2.0,8.2,1.8,1.6,3.5,BLC,1.2,.5,1.7,fen=(.85,.9,1.35,.56),toit=PEINT,e=.2);timon(m,nx,5.6,3.7,1.25,1.6,BOI,l=2.1);A=plan(-10.6,2.0,2.35,.6,1.2,None,6 if nx else 2);y=3.75;anneau(m,A,[(0,y-.22),(.05,y-.2),(.05,y),(-.35,y+.14)] if nx else [(0,y-.1),(0,y+.1)],PEINT);dessus(m,A,y+.14 if nx else y+.1,TOI,-.35 if nx else 0)
    if nx:
        for x in np.arange(-10,2,2.35):[m.barre((x,1.6,s*2.2),(x,3.7,s*2.2),.05,BLC,6) for s in(-1,1)]
        for x in np.arange(-9.2,1.2,1.7):[(m.boite(x-.2,x+.2,1.95,2.05,*sorted((s*.35,s*1.7)),BOI,.03),m.boite(x-.24,x-.17,2.05,2.5,*sorted((s*.35,s*1.7)),BOI,.02)) for s in(-1,1)]
        gens(m,nx,[(-9.2,1.65,1.),(-7.5,1.65,-1.1),(-5.8,1.65,.6),(-4.1,1.65,-.7),(-2.4,1.65,1.2),(-.7,1.65,-1.),(10.4,2.0,.2)]);[mo.boule(m,x,.75,s*(c.z(x,1.2)+.14),.17,.55,(.92,.86,.70,0),8) for x in(-7,-2,3) for s in(-1,1)]
    mat(m,nx,9.6,1.9,3.9,.09);drapeau(m,nx,-12.4,2.2,2.)
def cab2(m,nx):
    c=_cargo(m,nx,66,10.6,3.9,PEINT,BLC,3.6,.7);y=_chateau(m,nx,-29.5,-18.5,4.6,3.3,2);chem(m,nx,-26.6,y-.1,4.0,1.3,1.1,.08,PEINT,NOI,((.58,.68,BLC),));panneaux(m,nx,[(-15.4,-3.0,3.2),(5.2,18.6,3.4)],3.6,1.0,VER)
    for x in(1.1,-16.9 if 0 else 20.9):
        m.tour(x,0,[(.8,3.2),(.65,8.2),(.95,8.5),(.95,9.4),(.5,9.8),(0,9.9)],JAU,14 if nx else 6);d=-1
        [m.barre((x+d*.7,8.8,s*.45),(x+d*8.4,11.0,s*.12),.14,JAU,6 if nx else 3) for s in(-1,1)]
        if nx:m.barre((x,9.8,0),(x+d*8.4,11.0,0),.035,NOI,3);m.barre((x+d*8.4,11.0,0),(x+d*8.4,6.8,0),.03,NOI,3);m.boite(x+d*8.4-.4,x+d*8.4+.4,6.1,6.8,-.4,.4,FER,.1);m.boite(x-1.2,x-.3,8.4,9.8,.35,1.3,BLC,.1)
    [canot(m,nx,-23.5,6.5,s*4.9,5.) for s in(-1,1)];mat(m,nx,27.5,5.0,4.6,.13,BLC);gens(m,nx,[(24,4.4,1.),(-31,3.7,.6),(2.8,3.2,3.)],0);drapeau(m,nx,-31.8,4.9,2.7,l=2.1)
def automo(m,nx):
    c=Coque(73.4,8.7,2.5,.7,.9,.5,1.8,1.4,.12,.09,(2.6,3.2));coque(m,nx,c,NOI,ROF,CREM,hh=.5,haut=PEINT,bw=.3)
    for i in range(6):x=-21.6+i*8.6;m.boite(x-.1,x+8.5,2.1,3.0,-3.6,3.6,BLC,0);panneaux(m,nx,[(x+.05,x+8.3,2.95)],3.75,.55,((.62,.70,.74,0),(.70,.76,.78,0))[i%2])
    pont(m,nx,-33.4,-24.0,3.5,2.2,4.5,BLC,1.0,1.2,fen=(.95,1.2,1.8,.56),toit=PEINT,e=.3,ram=.9);timon(m,nx,-26.0,4.75,2.2,2.2,BLC,l=3.2);chem(m,nx,-31.0,4.7,2.2,.5,.5,0,NOI,NOI,((.4,.55,PEINT),));radar(m,nx,-27.4,7.1,2.2)
    if nx:loft(m,[(-35.6+1.0,.70,2.55,3.0,.7),(-34.2+1,.80,2.5,3.2,.6),(-32.8+1,.70,2.55,3.0,.7)],ROU,3) if 0 else 0;[m.barre((x,2.3,s*3.6),(x,2.9,s*3.6),.14,FER,8) for x in(31.8,-34.4) for s in(-.6,.6)];gens(m,nx,[(33.0,2.8,.7),(-34.6,2.4,-1.4)],0)
    canot(m,nx,-31.6,5.2,2.3,3.4,BLC,BLU);mat(m,nx,34.4,3.0,3.2,.08,BLC);drapeau(m,nx,-36.0,3.0,2.2,l=1.8)
def pousse(m,nx):
    for x0,x1,q in((-33.5,11.5,0),(12.3,57.3,1)):      # deux barges, l'une de charbon, l'autre de sable
        S=[(x0,4.6,.0,2.7,.15),(x0+1,4.8,-.85,2.7,.12),(x1-7 if q else x1-1,4.8,-.85,2.7,.12),(x1,4.6 if q==0 else 4.3,.0 if q==0 else 1.5,2.7,.15)];loft(m,S,((.42,.22,.18,0),PEINT)[q],3 if nx else 1);loft(m,[(a*1.0,w+.04,2.35,2.6,.3) for a,w,_,_,_ in S],BLC,1)
        m.boite(x0+2.5,x1-(8 if q else 2.5),2.6,3.7,-4.05,4.05,FER,.05);tas(m,nx,x0+2.7,x1-(8.2 if q else 2.7),3.9,3.5,1.6,(NOI,COR)[q],q+4)
        if nx:[m.boite(x,x+.18,2.6,3.72,-4.15,4.15,sb(FER,.85),0) for x in np.arange(x0+4,x1-9 if q else x1-3,3.4)];[m.barre((x,2.7,s*4.3),(x,3.2,s*4.3),.13,JAU,7) for x in(x0+1.2,x1-1.4) for s in(-1,1)]
    S=[(-57.0,3.9,.2,2.5,.5),(-55.5,4.6,-.8,2.6,.25),(-36.4,4.6,-.8,2.6,.2),(-34.3,4.4,.0,2.6,.2)];loft(m,S,PEINT,4 if nx else 1);loft(m,[(a,w+.03,2.15,2.45,.3) for a,w,_,_,_ in S[1:]],BLC,1);pont(m,nx,-53.5,-39.4,3.7,2.6,5.0,BLC,1.0,1.0,fen=(.95,1.1,1.9,.56),toit=PEINT,e=.3,ram=.95);pont(m,nx,-47.6,-40.6,2.9,5.25,7.5,BLC,.8,.8,fen=(.95,1.1,1.8,.56),toit=PEINT,e=.25);timon(m,nx,-43.0,7.75,2.5,2.4,BLC,l=4.0,ail=0);radar(m,nx,-44.6,10.3,2.6)
    for s in(-1,1):P,N,C,I=(lambda g:(chem(g,nx,-50.6,5.2,3.2,.6,.55,.05,NOI,NOI,((.5,.68,PEINT),)),g.fin())[1])(M());m.add(P+[0,0,s*2.0],N,C,I);m.boite(-34.4,-33.8,.4,4.4,*sorted((s*2.0,s*2.9)),NOI,.1)
    gens(m,nx,[(-37.2,2.65,1.),(-55.2,2.65,-1.2),(55,2.75,2.)],0);drapeau(m,nx,-56.2,2.6,2.4,l=2.)
BAT=dict(coche=coche,halage=halage,gabare=gabare,troism=troism,goelet=goelet,bmouche=bmouche,charbo=charbo,cab1=cab1,paq1=paq1,freyc=freyc,bacv=bacv,transat=transat,pinard=pinard,bananier=bananier,liberty=liberty,bmverre=bmverre,vedette=vedette,petrolier=petrolier,ferry1=ferry1,hydro=hydro,hov1=hov1,minera=minera,methan=methan,portec=portec,roulier=roulier,batobus=batobus,croisi=croisi,ferry2=ferry2,ngv=ngv,vap1=vap1,trans1=trans1,lepere=lepere,cab2=cab2,automo=automo,pousse=pousse)
