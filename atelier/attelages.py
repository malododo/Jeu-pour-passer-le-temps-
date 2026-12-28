# attelages.py : les voitures a chevaux et les premiers autobus, avec les outils de rames_neuves.py (execute par lui)
from autos_neuves import rayons,banquette,volant,oeil
from bateaux_neufs import anneau,dessus,rambarde
BRI=h_('#8a5a34');PAI=h_('#e6cf94')
def rr(m,x,y,z,r,co,nx,nr=12,l=.07):
    for s in(-1,1):
        if nx:rayons(m,x,y,s*z,r,s,co,nr,l,1)
        else:roue(m,x,y,r,z+l*.7,s,jante=co,fin=0)
def essieu(m,x,y,z,nx):m.barre((x,y,-z),(x,y,z),.045,NOI,6 if nx else 3)
def ressorts(m,x,y,z,nx):
    if nx:[[m.barre((x-.42+.21*i,y+.10+.10*np.sin(i*pi/4),s*z),(x-.21+.21*i,y+.10+.10*np.sin((i+1)*pi/4),s*z),.030,NOI,5) for i in range(4)] for s in(-1,1)]
def coffre(m,nx,S,co,n=4):loft(m,S,co,n if nx else 1)
def avant_train(m,nx,x,y,z,yc):
    """le train de devant pivote sous la caisse : cercle, montants, sellette"""
    for s in(-1,1):m.barre((x,y+.06,s*z*.62),(x-.10,yc,s*z*.45),.045,NOI,6 if nx else 3);m.barre((x,y+.06,s*z*.62),(x+.30,yc,s*z*.45),.045,NOI,6 if nx else 3)
    m.boite(x-.42,x+.38,yc-.03,yc+.05,-z*.62,z*.62,BRI,.03 if nx else 0);nx and m.tour(x,0,[(z*.42,yc-.10),(z*.46,yc-.07),(z*.42,yc-.03)],NOI,18)
def lampe_(m,x,y,z,nx):
    if nx:m.tour(x,z,[(.03,y-.16),(.085,y-.10),(.095,y+.06),(.05,y+.12),(.03,y+.18),(0,y+.19)],LAI,9);m.tour(x,z,[(.098,y-.06),(.105,y),(.098,y+.05)],PHA,9)
    else:mo.boule(m,x,y-.1,z,.09,.22,LAI,5)
def caisse_ronde(m,nx,x0,x1,w,y0,y1,c1,c2,ct,v,pas,ceint,f=.10,ventre=.16):
    """la caisse d'un omnibus : bas galbe, baies a cadre dore, toit bombe"""
    c=Caisse(x0,x1,w,(.12,.18,0),(.12,.18,0),3 if nx else 1,(1,3));L=ceint
    c.anneau(m,[(-ventre*1.6,y0),(-ventre*.8,y0+.12),(-ventre*.2,y0+(L-y0)*.55),(0,L)] if nx else [(-ventre,y0),(0,L)],c1);c.anneau(m,[(0,L),(0,y1)],c2);c.dessus(m,-ventre*1.6,y0,NOI,-1);nx and c.anneau(m,[(0,L-.035),(.026,L-.025),(.026,L+.025),(0,L+.035)],LAI)
    A=np.linspace(0,pi/2,5 if nx else 2);c.anneau(m,[(.05,y1-.02),(.09,y1+.02),(.05,y1+.06)]+[(-.45*(1-np.cos(t))+.02,y1+.06+.20*np.sin(t)) for t in A],ct);c.dessus(m,-.43,y1+.26,ct);k=max(1,round((x1-x0-.3)/pas));l=(x1-x0-.3)/k
    for s in(-1,1):
        for j in range(k):a=x0+.15+j*l+.06;b=a+l-.12;nx and vitre(m,a-.045,b+.045,v[0]-.045,v[1]+.045,w,LAI,s,.012,.12);vitre(m,a,b,*v,w,VIT,s,.024,.10,nx)
    return c
def arche(m,nx,x,r,w,y0):
    """le creux sombre du passage de roue"""
    A=np.linspace(0,pi,11 if nx else 5)
    for s in(-1,1):m.add([(x,y0,s*(w+.008))]+[(x+r*1.16*np.cos(t),y0+(r*2.12-y0)*np.sin(t),s*(w+.008)) for t in A],(0,0,s),(.14,.15,.17,0),[[0,i+1,i+2] for i in range(len(A)-1)])
def cocher(m,x,y,z,nx,co=NOI,ch=0):
    """assis sur son siege, guides en main"""
    if not nx:m.tour(x,z,[(.2,y),(.18,y+.6),(0,y+.9)],co,5);return
    m.tour(x,z,[(.21,y),(.25,y+.25),(.22,y+.52),(.10,y+.68),(0,y+.70)],co,10);mo.boule(m,x,y+.64,z,.145,.32,(.96,.78,.62,0),10);m.tour(x,z,[(.23,y+.88),(.24,y+.90),(.145,y+.92),(.15,y+1.13),(0,y+1.14)] if ch==0 else [(.27,y+.88),(.28,y+.90),(.15,y+.93),(.13,y+1.02),(0,y+1.04)] if ch<3 else [(.165,y+.86),(.17,y+.92),(.11,y+1.0),(0,y+1.02)],[NOI,TOI,(.62,.44,.28,0),BRU,(.78,.60,.34,0)][ch],12)
    for s in(-1,1):m.barre((x+.05,y+.10,z+s*.12),(x+.42,y+.05,z+s*.13),.085,sb(co,1.5),6);m.barre((x+.42,y+.05,z+s*.13),(x+.44,y-.36,z+s*.13),.07,sb(co,1.5),6);m.barre((x,y+.50,z+s*.23),(x+.34,y+.36,z+s*.10),.065,co,6);mo.boule(m,x+.36,y+.30,z+s*.10,.05,.11,(.96,.78,.62,0),6)
def guides(m,x,y,z,L,nx):nx and [m.barre((x,y,z),(a,b,c),.012,BRU,3) for a,b,c in L]
CHE=((.50,.31,.20,0),(.76,.74,.70,0),(.34,.22,.16,0),(.64,.45,.28,0))
def omni(m,nx):
    for z,c,p in((.42,CHE[0],.4),(-.42,CHE[3],2.1)):cheval(m,2.45,z,c,nx,p)
    m.barre((-.1,.62,0),(3.2,.90,0),.045,BRI,6 if nx else 3);nx and m.barre((1.05,.70,-.72),(1.05,.70,.72),.04,BRI,5)
    caisse_ronde(m,nx,-3.35,-.35,.84,.82,2.42,h_('#b03a2c'),h_('#b03a2c'),TOI,(1.55,2.22),.95,1.42);J_=h_('#e2b23a')
    rr(m,-2.70,.54,.86,.54,J_,nx,14);rr(m,-.20,.41,.80,.41,J_,nx,10);essieu(m,-2.7,.54,.86,nx);essieu(m,-.2,.41,.80,nx);ressorts(m,-2.7,.62,.74,nx);ressorts(m,-.2,.50,.68,nx);avant_train(m,nx,-.2,.41,.80,.90)
    m.boite(-.35,.42,1.62,1.74,-.62,.62,BRI,.05 if nx else 0);m.boite(-.42,-.32,1.74,2.10,-.60,.60,CUI_,.04 if nx else 0);m.boite(.35,.78,.98,1.04,-.55,.55,BRI,.02 if nx else 0);m.quad((.78,1.02,-.55),(.78,1.02,.55),(.92,1.42,.55),(.92,1.42,-.55),BRI,(1,.3,0));m.quad((.77,1.02,-.55),(.77,1.02,.55),(.91,1.42,.55),(.91,1.42,-.55),BRI,(-1,.3,0));cocher(m,.02,1.76,0,nx)
    guides(m,.42,2.08,0,[(3.05,1.98,z+s*.10) for z in(-.42,.42) for s in(-1,1)],nx);[lampe_(m,-.30,1.72,s*.98,nx) for s in(-1,1)];m.boite(-4.02,-3.35,.52,.58,-.42,.42,BRI,.02 if nx else 0);c=[(-3.36,.90,-.36),(-3.36,.90,.36),(-3.36,2.30,.36),(-3.36,2.30,-.36)];m.add(np.array(c)-[.02,0,0],(-1,0,0),sb(h_('#b03a2c'),.8),[[0,1,2],[0,2,3]]);m.add(np.array([(-3.4,1.5,-.24),(-3.4,1.5,.24),(-3.4,2.18,.24),(-3.4,2.18,-.24)]),(-1,0,0),VIT,[[0,1,2],[0,2,3]])
    m.boite(-3.2,-.5,1.30,1.37,-.86,.86,PEINT,0)
CUI_=(.36,.22,.16,0)
def char(m,nx):
    cheval(m,1.90,0,CHE[3],nx,1.);R_=h_('#a8683a')
    rr(m,-1.20,.70,.93,.70,R_,nx,14,.09);essieu(m,-1.2,.70,.95,nx);[m.barre((-2.5,.98,s*.62),(2.30,1.06,s*.46),.055,BRI,7 if nx else 3) for s in(-1,1)];m.boite(-2.75,.30,1.0,1.10,-.78,.78,BRI,.03 if nx else 0)
    for s in(-1,1):
        for y in(1.30,1.52):m.boite(-2.8,.35,y,y+.12,*sorted((s*.80,s*.85)),BRI,.02 if nx else 0)
        [m.boite(x-.04,x+.04,1.05,1.68,*sorted((s*.85,s*.89)),sb(BRI,.8),0) for x in(-2.7,-1.7,-.7,.25)]
    n=9 if nx else 4;co=(.93,.89,.78,0);X=np.linspace(-2.72,.22,9 if nx else 3);G=np.array([[(x,1.60+1.12*np.sin(t)**.8*(1+.025*np.cos((x+2.7)*4.2)),.84*np.cos(t)) for t in np.linspace(0,pi,2*n-1)] for x in X])      # la bache tendue sur ses arceaux
    nappe(m,dehors(G,np.array([0,1.,0])),co,False);nx and [[m.barre(G[i,j]+[0,.012,0],G[i,j+1]+[0,.012,0],.028,sb(co,.80),4) for j in range(2*n-2)] for i in(0,2,4,6,8)]
    for x,s in((X[0],-1),(X[-1],1)):P=G[0 if s<0 else -1]*[0,1,.93]+[x-s*.03,0,0];m.add(np.vstack([[[x-s*.03,1.6,0]],P]),(s,0,0),(.30,.24,.19,0),[[0,i+1,i+2] for i in range(len(P)-1)])
    m.boite(.32,.62,1.18,1.28,-.66,.66,BRI,.03 if nx else 0);cocher(m,.44,1.30,.05,nx,h_('#4f6a8a'),2);guides(m,.80,1.62,.05,[(2.50,1.98,s*.10) for s in(-1,1)],nx)
    if nx:[mo.boule(m,.02-.42*i,1.12,(-1)**i*.36,.26,.46,(COR_,PAI)[i%2],9) for i in range(2)];m.tour(-2.86,.62,[(.10,.62),(.12,.66),(.12,.92),(0,.92)],GRC,10);m.barre((-2.82,.95,.62),(-2.82,1.1,.62),.015,NOI,4)
    m.boite(-2.6,.2,1.12,1.18,-.875,.875,PEINT,0)
COR_=(.70,.60,.42,0)
def diligence(m,nx):
    J_=h_('#c23f2c');for_=((.44,3.15,CHE[2],0.),(-.44,3.15,CHE[2],2.),(.44,1.05,CHE[0],1.),(-.44,1.05,CHE[0],3.))
    for z,x,c,p in for_:cheval(m,x-.25,z,c,nx,p)
    m.barre((-1.5,.66,0),(3.8,.86,0),.045,BRI,6 if nx else 3);co=h_('#d8a62e')
    coffre(m,nx,[(-3.95,.60,1.05,2.15,.55),(-3.80,.74,.92,2.36,.40),(-3.0,.80,.84,2.42,.30),(-2.2,.80,.84,2.42,.30),(-1.55,.76,.92,2.38,.38),(-1.38,.62,1.05,2.2,.55)],co,5);nx and [m.barre((-3.85,y,s*.795),(-1.5,y,s*.785),.025,LAI,5) for y in(1.42,2.30) for s in(-1,1)]
    for s in(-1,1):
        for a,b in((-3.72,-3.10),(-2.98,-2.32),(-2.20,-1.62)):nx and vitre(m,a-.04,b+.04,1.50,2.22,.795,LAI,s,.012,.14);vitre(m,a,b,1.54,2.18,.795,VIT,s,.024,.12,nx)
        nx and vitre(m,-2.99,-2.31,.98,1.40,.795,sb(co,.86),s,.02,.06);vitre(m,-3.68,-1.64,1.44,1.48,.80,PEINT,s,.028,.01,0);nx and m.boite(-2.9,-2.4,.60,.66,*sorted((s*.72,s*.92)),BRI,.02)
    rr(m,-3.59,.60,.88,.60,J_,nx,14);rr(m,-1.49,.44,.82,.44,J_,nx,10);[essieu(m,x,y,.86,nx) or ressorts(m,x,y+.08,.72,nx) for x,y in((-3.59,.60),(-1.49,.44))];avant_train(m,nx,-1.35,.44,.82,.92)
    m.boite(-1.40,-.75,1.66,1.76,-.62,.62,CUI_,.05 if nx else 0);m.boite(-1.46,-1.36,1.76,2.40,-.60,.60,CUI_,.05 if nx else 0);cocher(m,-1.02,1.78,-.22,nx,h_('#4a3f6a'));cocher(m,-1.05,1.78,.32,nx,h_('#4f6a52'),2);m.boite(-1.3,-.35,.98,1.04,-.55,.55,BRI,0);guides(m,-.66,2.10,-.22,[(x-.25+.6,1.98,z+s*.1) for z,x,_,_ in for_ for s in(-1,1)],nx)
    if nx:rambarde(m,[(-3.8,2.42,.62),(-1.6,2.42,.62),(-1.6,2.42,-.62),(-3.8,2.42,-.62),(-3.8,2.42,.62)],.22,LAI,.7);g=np.random.default_rng(4);[galet(m,-3.6+.68*i-.27,-3.6+.68*i+.27,2.44,2.44+.26+.18*g.random(),z-.24,z+.24,[CUI_,(.62,.40,.24,0),(.40,.46,.36,0),(.72,.56,.34,0)][(i+j)%4],.07,3) for i in range(3) for j,z in enumerate((-.3,.3))]
    else:m.boite(-3.6,-1.8,2.42,2.8,-.5,.5,(.62,.40,.24,0),0)
    [lampe_(m,-1.42,1.95,s*.86,nx) for s in(-1,1)]
def omnimp(m,nx):
    for z,c,p in((.70,CHE[0],.3),(0,CHE[1],1.7),(-.70,CHE[3],3.)):cheval(m,2.85,z,c,nx,p)
    m.barre((0,.62,0),(3.6,.88,0),.045,BRI,6 if nx else 3);nx and m.barre((1.45,.72,-.95),(1.45,.72,.95),.045,BRI,5);c1=h_('#8a2f2a')
    caisse_ronde(m,nx,-3.6,-.25,.92,.80,2.30,c1,h_('#e9dcb8'),BRI,(1.46,2.12),.82,1.34);y=2.58;J_=h_('#e2b23a');rr(m,-2.90,.58,.95,.58,J_,nx,14);rr(m,-.10,.44,.88,.44,J_,nx,10);[essieu(m,x,yy,.92,nx) or ressorts(m,x,yy+.08,.80,nx) for x,yy in((-2.9,.58),(-.1,.44))];avant_train(m,nx,-.1,.44,.88,.92);m.boite(-3.5,-.35,1.18,1.26,-.945,.945,PEINT,0)
    [m.boite(-3.65,-.2,y,y+.55,*sorted((s*.98,s*1.02)),c1,.02 if nx else 0) for s in(-1,1)]
    if nx:
        m.boite(-3.5,-.35,y+.02,y+.40,-.18,.18,BRI,.03);m.boite(-3.5,-.35,y+.40,y+.80,-.04,.04,BRI,.02);[(cocher(m,-3.25+.52*i,y+.42,0+s*.34,nx,[(.24,.34,.54,0),(.30,.46,.36,0),(.72,.26,.22,0),(.86,.74,.48,0),(.44,.30,.42,0)][(i*2+(s>0))%5]) if 0 else None) for i in range(6) for s in(-1,1)];gens(m,nx,[(-3.25+.52*i,y-.34,s*.42) for i in range(6) for s in(-1,1)])
        [rambarde(m,[(-3.65,y+.55,s*1.0),(-.2,y+.55,s*1.0)],.22,LAI,.8) for s in(-1,1)];P=[(-3.95+.05*i,.62+.27*i) for i in range(8)];[m.boite(-4.1,-3.85,.75+.26*i,.79+.26*i,-.25+.10*i-.18,-.25+.10*i+.18,BRI,0) for i in range(8)]
    else:m.boite(-3.4,-.5,y,y+1.2,-.5,.5,(.35,.32,.36,0),0)
    m.boite(-4.22,-3.6,.50,.58,-.62,.62,BRI,.02 if nx else 0);m.boite(-.25,.55,2.02,2.12,-.62,.62,CUI_,.05 if nx else 0);cocher(m,.10,2.14,0,nx);m.boite(.40,.80,1.45,1.50,-.5,.5,BRI,0);guides(m,.50,2.46,0,[(3.45,1.98,z+s*.1) for z in(-.7,0,.7) for s in(-1,1)],nx);[lampe_(m,-.2,1.75,s*1.05,nx) for s in(-1,1)]
def _museau(m,nx,x0,x1,w,y0,y1,co,cal=LAI,ph=.62):
    """un capot, sa calandre et ses phares ronds"""
    loft(m,[(x0,w,y0,y1+.02,.35),((x0+x1)/2,w*.96,y0,y1-.01,.40),(x1,w*.86,y0+.02,y1-.07,.45)],co,4 if nx else 1);loft(m,[(x1-.01,w*.88,y0-.02,y1-.03,.4),(x1+.08,w*.86,y0,y1-.04,.45)],cal,4 if nx else 1);loft(m,[(x1+.07,w*.70,y0+.08,y1-.13,.35),(x1+.095,w*.68,y0+.10,y1-.15,.4)],NOI,3 if nx else 1);nx and [m.barre((x1+.10,y0+.12,z),(x1+.10,y1-.17,z),.012,cal,4) for z in np.linspace(-w*.55,w*.55,7)]
    nx and [m.barre((x0+.12+.09*i,y0+.28,s*w*.985),(x0+.12+.09*i,y1-.22,s*w*.985),.012,sb(co,.6) if co!=PEINT else NOI,4) for i in range(6) for s in(-1,1)];[oeil(m,x1+.02,y0+.42,s*ph,.15 if nx else .14,PHA,cal,.10) for s in(-1,1)]
def _gardeboue(m,nx,x,r,z,w,co):
    from autos_neuves import aile
    for s in(-1,1):aile(m,x,r,r*1.18,s*z,w,co,.15,pi-.10,11 if nx else 5)
def brillie(m,nx):
    c1,c2=h_('#2f5f45'),h_('#efe4c8');q=dict(X=0,W=2.4,H=2.52,an=1906,c1='#2f5f45',c2='#efe4c8',ct='#8a5a34',cv='#c9a24a',v=(1.45,2.20),ceint=1.32,filet=1,pas=.92,imposte=1,y0=.62,toit='rien',bog=(),rt=.12,cr=.6,ligne=1.10,nez=(.15,.2,0),gir=0,tripl=1,portes=(),jeu=.1,yf=.98)
    m.boite(-3.9,3.5,.50,.62,-.48,.48,NOI,.03 if nx else 0);P=M();q_={**q};x0,x1=-3.0,3.0
    c=Caisse(x0,x1,1.16,(.15,.25,0),(.12,.2,0),4 if nx else 1,(1,3));c.anneau(m,[(-.10,.62),(0,.85),(0,1.32)],c1);c.anneau(m,[(0,1.32),(0,2.42)],c2);c.anneau(m,[(.012,1.12),(.012,1.20)],PEINT);nx and c.anneau(m,[(0,1.29),(.024,1.30),(.024,1.34),(0,1.35)],LAI)
    for s in(-1,1):
        for j in range(6):a=-2.85+j*.93+.05;nx and vitre(m,a-.04,a+.87,1.41,2.24,1.16,LAI,s,.012,.12);vitre(m,a,a+.83,1.45,2.20,1.16,VIT,s,.024,.10,nx)
    [feuille(m,c,1,a,b,1.50,2.22,VIT,.03,3) for a,b in((-.95,-.06),(.06,.95))];A=plan(-3.95,3.35,1.24,.4,.4,None,4 if nx else 1);anneau(m,A,[(-.05,2.40),(.03,2.43),(.03,2.50),(-.1,2.56)],BRI);dessus(m,A,2.56,BOI,-.1);y=2.56
    _plateforme(m,nx,-3.0,-3.98,1.10,.64,c1);[m.barre((-3.86,1.6,s*.9),(-3.86,2.42,s*.9),.035,LAI,6 if nx else 3) for s in(-1,1)];_museau(m,nx,3.0,3.98,.46,.72,1.42,c1,LAI,.66)
    [(rr(m,x,.52,1.14,.52,h_('#b8402f'),nx,12,.13),arche(m,nx,x,.52,1.10,.62)) for x in(-2.07,2.5)];[essieu(m,x,.52,.95,nx) for x in(-2.07,2.5)];[_gardeboue(m,nx,x,.52,1.20,.26,NOI) for x in(-2.07,2.5)];[m.boite(-3.85,3.2,y+.02,y+.50,*sorted((s*1.17,s*1.21)),c1,.02 if nx else 0) for s in(-1,1)]
    if nx:
        for x in np.arange(-3.2,3.0,.86):m.boite(x-.18,x+.18,y+.38,y+.46,-.98,.98,BOI,.03);m.boite(x-.22,x-.16,y+.46,y+.86,-.98,.98,BOI,.02)
        gens(m,nx,[(-3.2+.86*(i%7),y,(-.72,.62,-.1,.75,-.6,.2,.7,.4,-.5,.68,-.66,-.2)[i]) for i in range(11)]);q=[(a[0],y+.5,a[1]) for a in plan(-3.85,3.2,1.19,.3,.3,None,3)];rambarde(m,q+q[:1],.42,LAI,.9);[m.boite(-3.98+.05*i,-3.70+.05*i,.95+.27*i,.99+.27*i,.45,1.0,BRU,0) for i in range(6)];gens(m,nx,[(-3.55,.66,-.45)])
    else:m.boite(-3.2,2.8,y,y+1.1,-.7,.7,(.36,.33,.36,0),0)
def bus1(m,nx):
    c1,c2=h_('#2f6a48'),h_('#f1e8cf');m.boite(-3.9,3.5,.50,.62,-.48,.48,NOI,.03 if nx else 0);c=Caisse(-2.75,2.75,1.18,(.18,.3,0),(.12,.2,0),4 if nx else 1,(1,3));c.anneau(m,[(-.08,.62),(0,.82),(0,1.30)],c1);c.anneau(m,[(0,1.30),(0,2.42)],c2);c.anneau(m,[(.012,1.10),(.012,1.18)],PEINT);nx and c.anneau(m,[(0,1.27),(.024,1.28),(.024,1.32),(0,1.33)],LAI)
    for s in(-1,1):
        for j in range(5):a=-2.62+j*1.05+.05;nx and vitre(m,a-.04,a+.99,1.41,2.24,1.18,BRI,s,.012,.12);vitre(m,a,a+.95,1.45,2.20,1.18,VIT,s,.024,.10,nx)
    [feuille(m,c,1,a,b,1.48,2.24,VIT,.03,3) for a,b in((-.98,-.05),(.05,.98))];A=plan(-4.0,3.05,1.27,.45,.45,None,5 if nx else 1);anneau(m,A,[(-.05,2.40),(.03,2.44),(.0,2.54),(-.35,2.70)] if nx else [(0,2.4),(0,2.62)],TOI);dessus(m,A,2.70 if nx else 2.62,TOI,-.35 if nx else 0)
    _plateforme(m,nx,-2.75,-4.0,1.12,.66,c1);[m.barre((-3.88,1.6,s*.92),(-3.88,2.42,s*.92),.035,LAI,6 if nx else 3) for s in(-1,1)];_museau(m,nx,2.75,3.95,.48,.74,1.46,c1,LAI,.68);feuille(m,c,1,-.62,.62,2.27,2.42 if 0 else 2.40,SOM,.04,3);nx and feuille(m,c,1,-.5,.5,2.30,2.37,LUM,.05,3)
    [(rr(m,x,.52,1.16,.52,h_('#c9a24a'),nx,12,.14),arche(m,nx,x,.52,1.12,.62)) for x in(-1.9,2.55)];[essieu(m,x,.52,.95,nx) for x in(-1.9,2.55)];[_gardeboue(m,nx,x,.52,1.22,.26,NOI) for x in(-1.9,2.55)];gens(m,nx,[(-3.45,.68,.4),(-3.3,.68,-.5)]);[lampe_(m,2.70,1.62,s*1.28,nx) for s in(-1,1)]
def torpedo(m,nx):
    c1=PEINT;loft(m,[(-4.0,.78,.72,1.42,.6),(-3.7,.95,.58,1.50,.4),(-1.0,1.0,.55,1.48,.3),(1.7,.98,.55,1.44,.3),(2.05,.80,.58,1.40,.4)],c1,5 if nx else 1);loft(m,[(-3.55,.84,1.42,1.505,.2),(1.65,.84,1.40,1.47,.2)],CUI_,2);_museau(m,nx,2.02,3.62,.50,.66,1.36,c1,CHR if 0 else LAI,.70)
    for i,x in enumerate(np.arange(-3.05,1.4,.92)):
        loft(m,[(x-.30,.80,1.44,1.62,.5),(x+.26,.80,1.44,1.62,.5)],CUI_,3 if nx else 1);loft(m,[(x-.42,.80,1.50,2.02,.4),(x-.27,.80,1.50,2.02,.4)],CUI_,3 if nx else 1)
        if nx:
            for j,z in enumerate((-.5,.04,.55)):
                if (i*3+j)%4!=2:cocher(m,x,1.62,z,nx,[(.86,.82,.72,0),(.34,.48,.62,0),(.72,.34,.28,0),(.44,.56,.40,0),(.60,.46,.62,0)][(i*2+j*3)%5],1+(i*3+j*2)%4)
    for s in(-1,1):
        nx and [vitre(m,x-.36,x+.36,.72,1.34,.985,sb(CREM,.0) if 0 else (.93,.88,.76,0),s,.02,.06) for x in(-2.55,-1.63,-.71,.21,1.13)];m.boite(-1.6,1.9,.40,.46,*sorted((s*.92,s*1.16)),BRI,.02 if nx else 0)
    m.barre((1.95,1.40,-.78),(1.80,2.10,-.74),.022,LAI,6);m.barre((1.95,1.40,.78),(1.80,2.10,.74),.022,LAI,6);m.barre((1.80,2.10,-.74),(1.80,2.10,.74),.022,LAI,6);m.quad((1.95,1.42,-.76),(1.95,1.42,.76),(1.81,2.08,.73),(1.81,2.08,-.73),VIT,(1,.2,0));m.quad((1.94,1.42,-.76),(1.94,1.42,.76),(1.80,2.08,.73),(1.80,2.08,-.73),VIT,(-1,-.2,0));nx and volant(m,1.55,1.66,.42,.20,1.0)
    loft(m,[(-4.15,.70,1.45,1.70,.8),(-3.75,.88,1.42,1.86,.8),(-3.45,.80,1.48,1.78,.8)],(.86,.80,.64,0),4 if nx else 1);[(rr(m,x,.46,1.02,.46,LAI,nx,12,.13),x<0 and arche(m,nx,x,.46,.975,.60)) for x in(-2.3,2.6)];_gardeboue(m,nx,2.6,.46,1.04,.28,NOI);_gardeboue(m,nx,-2.3,.46,1.10,.22,NOI);[essieu(m,x,.46,.9,nx) for x in(-2.3,2.6)];m.barre((3.72,.52,-.8),(3.72,.52,.8),.05,LAI,6)
def saurer(m,nx):
    c1,c2=h_('#b8402f'),h_('#f3ead2');c=Caisse(-5.1,3.0,1.20,(.35,.55,.08),(.75,.9,.18),7 if nx else 2,(1.3,2.9));c.anneau(m,[(-.10,.46),(0,.62),(0,1.36)],c1);c.anneau(m,[(0,1.36),(0,2.42)],c2);c.anneau(m,[(.012,1.24),(.012,1.33)],PEINT);nx and c.anneau(m,[(0,1.355),(.024,1.365),(.024,1.40),(0,1.41)],CHR);A=np.linspace(0,pi/2,6 if nx else 2);c.anneau(m,[(-.48*(1-np.cos(t)),2.42+.36*np.sin(t)) for t in A],c1);c.dessus(m,-.48,2.78,c1);c.dessus(m,-.1,.46,NOI,-1)
    for s in(-1,1):
        for j in range(5 if s>0 else 6):a=-4.15+j*1.13+.05;nx and vitre(m,a-.04,a+1.07,1.50,2.36,1.20,CHR,s,.012,.16);vitre(m,a,a+1.03,1.54,2.32,1.20,VIT,s,.024,.14,nx)
    porte(m,c,1.62,2.52,.62,2.44,nx,dict(cp='#a8372a'),1)
    [feuille(m,c,1,a,b,1.52,2.32,VIT,.03,4) for a,b in((-.98,-.05),(.05,.98))];[feuille(m,c,-1,a,b,1.60,2.25,VIT,.03,3) for a,b in((-.62,-.05),(.05,.62))];_museau(m,nx,2.9,4.62,.52,.66,1.46,c1,CHR,.76);m.barre((4.92,.55,-.95),(4.92,.55,.95),.07,CHR,8 if nx else 4);[m.barre((4.5,.56,s*.5),(4.92,.55,s*.5),.04,CHR,5) for s in(-1,1)]
    for x in(-3.26,3.45):
        [roue(m,x,.50,.50,1.14,s,jante=CREM,fin=nx) for s in(-1,1)];arche(m,nx,x,.50,1.20,.5) if x<0 else 0
    _gardeboue(m,nx,3.45,.50,1.02,.34,c1);_gardeboue(m,nx,-3.26,.50,1.16,.12,c1)
    if nx:
        [m.barre((-3.9,3.0,s*.82),(1.2,3.0,s*.82),.022,CHR,6) for s in(-1,1)];[m.barre((x,2.92,-.82),(x,2.92,.82),.018,CHR,5) for x in np.linspace(-3.9,1.2,7)];[m.barre((x,2.72,s*.82),(x,3.0,s*.82),.018,CHR,5) for x in np.linspace(-3.9,1.2,5) for s in(-1,1)];g=np.random.default_rng(9);[galet(m,-3.6+.8*i-.3,-3.6+.8*i+.3,2.93,3.12+.16*g.random(),z-.28,z+.28,[CUI_,(.72,.50,.30,0),(.28,.44,.52,0),(.44,.50,.36,0),(.78,.64,.40,0)][(i*2+j)%5],.07,3) for i in range(5) for j,z in enumerate((-.4,.38)) if (i+j)%4];feuille(m,c,1,-.55,.55,2.40,2.54,SOM,.04,3);[m.barre((4.05,1.30,s*.95),(4.05,1.0,s*.98),.02,CHR,4) for s in(-1,1)] if 0 else 0;m.barre((3.0,1.75,-1.22),(3.25,1.85,-1.42),.02,CHR,4);galet(m,3.18,3.26,1.72,2.02,-1.52,-1.36,SOM,.04,2)
R.update(omni=omni,char=char,diligence=diligence,omnimp=omnimp,brillie=brillie,bus1=bus1,torpedo=torpedo,saurer=saurer)
SANS_RAIL=('omni','char','diligence','omnimp','brillie','bus1','torpedo','saurer')
