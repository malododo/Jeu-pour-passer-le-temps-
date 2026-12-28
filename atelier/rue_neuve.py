# rue_neuve.py : ce qui restait d'ancien dans la rue : voitures a cheval de livraison, deux-roues, engins (execute par rames_neuves.py)
from autos_neuves import rayons,banquette,volant,oeil
RUE={}      # nom -> (longueur dans la rue, dessin)
PEAU=(.96,.78,.62,0);PNE=(.13,.135,.15,0);ALU_=(.78,.80,.82,0);OSI=h_('#c9a86a');SAC=h_('#e8dcc0');KA=h_('#8a7a58')
def pilote(m,nx,x,y,z,av,co,pied=(.16,.30),coif='casque',cc=NOI,inc=.10,bas=(.24,.28,.36,0)):
    """quelqu'un en selle : dos penche, bras jusqu'au guidon (av), pieds sur les cale-pieds"""
    q=9 if nx else 5;e=np.array([x+inc*1.6,y+.50,z]);t=e+[inc*.7,.27,0]
    m.barre((x,y+.05,z),tuple(e),.155,co,q);mo.boule(m,x,y-.08,z,.17,.30,bas,q);mo.boule(m,e[0],e[1]-.12,z,.175,.26,co,q);mo.boule(m,t[0],t[1]-.15,z,.125,.28,PEAU,q)
    if coif=='casque':mo.boule(m,t[0]-.01,t[1]-.09,z,.145,.27,cc,q)
    elif coif=='beret':mo.boule(m,t[0]-.02,t[1]+.04,z,.15,.10,cc,q)
    else:m.tour(t[0],z,[(.17,t[1]+.06),(.18,t[1]+.075),(.13,t[1]+.09),(.12,t[1]+.20),(0,t[1]+.21)],cc,q)
    for s in(-1,1):
        k=(x+.34,y-.02,z+s*.17);p=(x+pied[0],pied[1],z+s*.17);m.barre((x+.02,y+.04,z+s*.10),k,.085,bas,q-2);m.barre(k,p,.065,bas,q-2);mo.boule(m,p[0]+.06,p[1]-.05,p[2],.075,.10,NOI,q-2)
        c=(e[0]+(av[0]-e[0])*.45,(e[1]+av[1])/2-.13,z+s*(.20+av[2])*.5+s*.05);m.barre((e[0],e[1]-.02,z+s*.17),c,.058,co,q-2);m.barre(c,(av[0],av[1],z+s*av[2]),.048,co,q-2);mo.boule(m,av[0],av[1]-.05,z+s*av[2],.055,.10,PEAU,q-2)
def r1(m,nx,x,r,co=ALU_,l=.09,nr=14,z=0.):rayons(m,x,r,z,r,1,co,nr if nx else 6,l,1) if nx else m.add(*(lambda g:(g.tour(0,0,[(0,-l/2),(r,-l/2),(r,l/2),(0,l/2)],PNE,10),(lambda P,N,C,I:(np.c_[P[:,0]+x,P[:,2]+r,P[:,1]+z],np.c_[N[:,0],N[:,2],N[:,1]],C,I))(*g.fin()))[1])(M()))
def guidon(m,nx,x,y,w,co=CHR):
    m.barre((x,y,-w),(x+.06,y,0),.018,co,6 if nx else 3);m.barre((x,y,w),(x+.06,y,0),.018,co,6 if nx else 3);[m.barre((x,y,s*w),(x-.10,y-.01,s*(w+.03)),.026,NOI,6 if nx else 3) for s in(-1,1)]
def phare_(m,nx,x,y,z,r):
    mo.boule(m,x-.05,y-r,z,r,r*2,NOI,10 if nx else 5)
    if nx:g=M();g.tour(0,0,[(r*.95,0),(r*.6,r*.35),(0,r*.45)],PHA,12);P,N,C,I=g.fin();m.add(np.c_[P[:,1]+x-.03,P[:,2]+y,P[:,0]+z],np.c_[N[:,1],N[:,2],N[:,0]],C,I)
def plateau(m,nx,x0,x1,y,w,h,co,cl=3):
    """une caisse de charrette : fond, ridelles a planches, montants"""
    m.boite(x0,x1,y,y+.09,-w,w,co,.03 if nx else 0)
    for s in(-1,1):
        for i in range(cl):a=y+.10+i*h/cl;m.boite(x0,x1,a,a+h/cl-.025,*sorted((s*w,s*(w-.05))),sb(co,1+.08*(i%2)),.02 if nx else 0)
        [m.boite(x-.035,x+.035,y-.04,y+h+.10,*sorted((s*w,s*(w+.045))),sb(co,.75),.012 if nx else 0) for x in np.linspace(x0+.08,x1-.08,3 if nx else 2)]
    for x in(x0,x1-.05):m.boite(x,x+.05,y+.10,y+h+.08,-w+.05,w-.05,co,.02 if nx else 0)
def brancards(m,nx,x0,x1,y0,y1,w=.44,co=BRI):[m.barre((x0,y0,s*w),(x1,y1,s*(w-.02)),.040,co,6 if nx else 3) for s in(-1,1)]
def laitier(m,nx):
    cheval(m,1.55,0,CHE[0],nx,1.);R_=h_('#c23f2c');rr(m,-1.05,.68,.86,.68,R_,nx,14,.08);essieu(m,-1.05,.68,.88,nx);ressorts(m,-1.05,.76,.62,nx);c=h_('#2f6f8a');plateau(m,nx,-2.15,.12,1.0,.74,.34,c)
    m.boite(-2.18,.15,1.40,1.45,-.79,-.72,h_('#f3ead2'),.015 if nx else 0);m.boite(-2.18,.15,1.40,1.45,.72,.79,h_('#f3ead2'),.015 if nx else 0);brancards(m,nx,-.1,2.55,1.04,1.18)
    for i in range(3):      # les bidons de lait
        for z in(-.42,0,.42):x=-1.88+.52*i+(.05 if z else 0);m.tour(x,z,[(.17,1.08),(.20,1.12),(.20,1.46),(.11,1.60),(.11,1.68),(.145,1.70),(.145,1.76),(.05,1.79),(0,1.80)],ALU_,14 if nx else 6);nx and [m.barre((x,1.56,z+s*.13),(x,1.66,z+s*.17),.018,sb(ALU_,.8),5) for s in(-1,1)]
    m.boite(-.42,-.05,1.36,1.46,-.62,.62,BRI,.03 if nx else 0);cocher(m,-.22,1.48,0,nx,h_('#f0ece0'),1);guides(m,.16,1.80,0,[(2.15,1.98,s*.10) for s in(-1,1)],nx)
def fiacre(m,nx):
    cheval(m,2.05,0,CHE[2],nx,2.);J_=h_('#e2b23a');co=PEINT;rr(m,-1.95,.52,.74,.52,J_,nx,14,.07);rr(m,-.10,.40,.70,.40,J_,nx,12,.07);[essieu(m,x,y,.74,nx) or ressorts(m,x,y+.08,.60,nx) for x,y in((-1.95,.52),(-.10,.40))];avant_train(m,nx,-.10,.40,.68,.86)
    coffre(m,nx,[(-2.45,.50,1.00,2.02,.6),(-2.30,.64,.82,2.22,.45),(-1.70,.70,.66,2.28,.32),(-.95,.68,.70,2.26,.36),(-.72,.56,.92,2.10,.55)],co,6)
    coffre(m,nx,[(-2.42,.52,2.12,2.30,.6),(-1.6,.73,2.20,2.36,.6),(-.75,.56,2.12,2.30,.6)],NOI,4)
    for s in(-1,1):
        nx and vitre(m,-1.86,-1.10,.92,2.08,.692,sb(co,.82) if co!=PEINT else (.16,.18,.20,0),s,.010,.14);nx and vitre(m,-1.80,-1.16,1.42,2.04,.70,LAI,s,.014,.12);vitre(m,-1.76,-1.20,1.46,2.0,.70,VIT,s,.024,.10,nx);nx and m.barre((-1.20,1.28,s*.735),(-1.12,1.28,s*.735),.018,LAI,5);nx and m.boite(-1.75,-1.2,.50,.55,*sorted((s*.62,s*.82)),NOI,.02);lampe_(m,-.66,1.62,s*.62,nx)
    m.boite(-.62,.12,1.42,1.54,-.50,.50,CUI_,.05 if nx else 0);m.boite(-.66,-.56,1.54,1.86,-.48,.48,CUI_,.04 if nx else 0);m.boite(.05,.50,.92,.98,-.46,.46,NOI,.02 if nx else 0);m.quad((.48,.96,-.46),(.48,.96,.46),(.62,1.36,.44),(.62,1.36,-.44),NOI);m.quad((.48,.96,.46),(.48,.96,-.46),(.62,1.36,-.44),(.62,1.36,.44),NOI)
    cocher(m,-.30,1.56,0,nx);brancards(m,nx,.10,3.0,.78,1.18);guides(m,.08,1.90,0,[(2.65,1.98,s*.10) for s in(-1,1)],nx)
def landau(m,nx):
    for z,c,p in((.40,CHE[1],.4),(-.40,CHE[1],2.2)):cheval(m,2.30,z,c,nx,p)
    J_=h_('#c23f2c');co=h_('#24443a');m.barre((-.1,.60,0),(3.1,.90,0),.045,BRI,6 if nx else 3);rr(m,-2.25,.54,.78,.54,J_,nx,14,.07);rr(m,.0,.42,.74,.42,J_,nx,12,.07);[essieu(m,x,y,.78,nx) or ressorts(m,x,y+.08,.62,nx) for x,y in((-2.25,.54),(0,.42))];avant_train(m,nx,0,.42,.72,.88)
    coffre(m,nx,[(-2.78,.46,1.08,1.50,.6),(-2.55,.66,.86,1.56,.4),(-1.95,.74,.62,1.42,.3),(-1.15,.74,.62,1.40,.3),(-.62,.66,.84,1.50,.4),(-.42,.50,1.02,1.46,.6)],co,6);coffre(m,nx,[(-2.52,.58,1.40,1.51,.3),(-.66,.58,1.38,1.49,.3)],CUI_,2)
    for x,d in((-2.62,-1),(-.60,1)):[coffre(m,nx,[(x+d*(.02+.09*i)-.08,.66-.03*i,1.44+.09*i,1.60+.09*i,.8),(x+d*(.02+.09*i)+.08,.66-.03*i,1.44+.09*i,1.60+.09*i,.8)],sb(NOI,1.2+.15*i),3) for i in range(3 if nx else 1)]
    for s in(-1,1):nx and vitre(m,-1.86,-1.24,.70,1.34,.735,sb(co,.84),s,.012,.10);nx and m.boite(-1.8,-1.3,.46,.51,*sorted((s*.64,s*.86)),NOI,.02);nx and m.barre((-2.5,1.22,s*.745),(-.75,1.22,s*.745),.014,LAI,5);lampe_(m,-.36,1.62,s*.62,nx)
    nx and gens(m,nx,[(-2.25,1.02,.30),(-2.25,1.02,-.30)])
    m.boite(-.40,.20,1.50,1.62,-.56,.56,CUI_,.05 if nx else 0);m.boite(-.44,-.34,1.62,1.94,-.54,.54,CUI_,.04 if nx else 0);m.boite(.12,.58,.98,1.04,-.48,.48,NOI,.02 if nx else 0);cocher(m,-.08,1.64,0,nx,NOI);guides(m,.30,1.98,0,[(2.9,1.98,z+s*.10) for z in(-.40,.40) for s in(-1,1)],nx)
def foin(m,nx):
    cheval(m,2.55,0,CHE[3],nx,.6);rr(m,-2.45,.62,.94,.62,BRI,nx,14,.09);rr(m,.05,.46,.88,.46,BRI,nx,12,.09);[essieu(m,x,y,.94,nx) for x,y in((-2.45,.62),(.05,.46))];avant_train(m,nx,.05,.46,.86,.86);m.boite(-3.35,.55,.92,1.02,-.80,.80,BRI,.03 if nx else 0)
    for s in(-1,1):[m.barre((x,1.0,s*.80),(x+e,1.72,s*1.04),.034,sb(BRI,.85),5 if nx else 3) for x,e in((-3.2,-.18),(-2.2,-.05),(-1.0,.05),(.35,.18))];[m.barre((-3.3,1.0+.30*i,s*(.82+.10*i)),(.45,1.0+.30*i,s*(.82+.10*i)),.030,BRI,5 if nx else 3) for i in(1,2)]
    X=[-3.55,-3.35,-2.7,-1.9,-1.1,-.3,.45,.68];H=[1.9,2.45,2.72,2.86,2.80,2.88,2.52,1.95];Wd=[.55,.92,1.10,1.14,1.12,1.15,.98,.60];coffre(m,nx,[(x,w,1.04,h,.85) for x,h,w in zip(X,H,Wd)],PAI,7)
    if nx:
        g=np.random.default_rng(5)
        for _ in range(150):      # des brins qui depassent, couches dans le tas
            u=g.random()*6.4;x=-3.2+u*.55;a=g.uniform(-.1,1.0)*pi/2;s=g.choice([-1,1]);hz=np.interp(x,X,H);w=np.interp(x,X,Wd);p=np.array([x,1.05+(hz-1.05)*(.5+.5*np.sin(a)),s*w*np.cos(a)**.6*1.0]);d=np.array([g.uniform(-.16,.16),g.uniform(-.14,.03),s*.05]);m.barre(tuple(p-d*.3),tuple(p+d),.013,sb(PAI,g.uniform(.72,1.10)),3)
        m.barre((-3.3,2.94,0),(.40,2.94,0),.045,BRI,6);[m.barre((x,2.90,0),(x,1.3,s*1.16),.012,OSI,3) for x in(-2.6,-.4) for s in(-1,1)]
    brancards(m,nx,.35,3.5,.92,1.16);cocher(m,.92,1.10,0,nx,h_('#4f7aa0'),2);m.boite(.55,1.05,1.02,1.12,-.40,.40,BRI,.03 if nx else 0);guides(m,1.28,1.46,0,[(3.15,1.98,s*.10) for s in(-1,1)],nx)
def moulin_v(m,nx):
    cheval(m,2.05,0,CHE[1],nx,1.4);R_=h_('#4f7a5a');rr(m,-1.25,.72,.90,.72,R_,nx,14,.09);essieu(m,-1.25,.72,.92,nx);plateau(m,nx,-2.55,.15,1.05,.78,.30,h_('#4f7a5a'));brancards(m,nx,-.1,3.0,1.10,1.18);g=np.random.default_rng(3)
    for k,(n_,y) in enumerate(((4,1.14),(3,1.47),(2,1.80))):      # les sacs de farine
        for i in range(n_):
            for z in((-.38,.38) if k<2 else (0,)):x=-2.18+.60*i+.30*k;S=[(x-.30,.08,y+.08,y+.22,.8),(x-.22,.30,y+.01,y+.33,.8),(x+.02,.34,y,y+.36,.8),(x+.22,.29,y+.01,y+.33,.8),(x+.29,.10,y+.09,y+.24,.8)];q=M();loft(q,S,sb(SAC,g.uniform(.92,1.05)),4 if nx else 1);nx and q.tour(x+.33,0,[(.03,y+.10),(.08,y+.16),(.03,y+.22)],SAC,6);P,N,C,I=q.fin();m.add(P+[0,0,z],N,C,I)
    m.boite(-.20,.12,1.42,1.52,-.60,.60,BRI,.03 if nx else 0);cocher(m,.0,1.54,0,nx,h_('#f4efe2'),2);guides(m,.40,1.86,0,[(2.65,1.98,s*.10) for s in(-1,1)],nx)
def corbillard(m,nx):
    c=(.10,.11,.125,0);_museau(m,nx,1.35,2.75,.46,.62,1.22,c,CHR,.66);loft(m,[(-2.95,.74,.62,1.05,.6),(-2.75,.88,.52,1.12,.4),(1.2,.90,.50,1.14,.3),(1.42,.82,.54,1.14,.4)],c,5 if nx else 1)
    loft(m,[(-2.80,.70,2.12,2.24,.6),(-2.6,.86,2.12,2.36,.6),(.95,.86,2.12,2.36,.6),(1.12,.72,2.10,2.22,.6)],c,5 if nx else 1)
    for s in(-1,1):
        for x in(-2.62,-1.55,-.48,.20,.98):m.barre((x,1.10,s*.80),(x-(0 if x<.9 else .12),2.16,s*.78),.050,c,9 if nx else 4);nx and [m.tour(x,s*.80,[(.075,y),(.085,y+.03),(.05,y+.07)],CHR,9) for y in(1.10,2.04)]
        vitre(m,-2.52,-1.65,1.16,2.08,.775,VIT,s,.0,.10,nx);vitre(m,-1.45,-.58,1.16,2.08,.775,VIT,s,.0,.10,nx);vitre(m,.28,.88,1.30,2.04,.79,VIT,s,.0,.12,nx)
        nx and [m.barre((a,2.10-.05*k,s*.80),(b,2.10-.05*k-.06*np.sin(1.5),s*.80),.012,ALU_,4) for a,b in((-2.5,-2.1),(-2.1,-1.68),(-1.44,-1.0),(-1.0,-.6)) for k in(0,)];nx and m.barre((-2.7,1.00,s*.905),(1.3,1.00,s*.905),.014,CHR,5)
    m.quad((1.16,1.14,-.74),(1.16,1.14,.74),(.98,2.12,.72),(.98,2.12,-.72),VIT,(1,.2,0));m.quad((1.15,1.14,.74),(1.15,1.14,-.74),(.97,2.12,-.72),(.97,2.12,.72),VIT,(-1,0,0));loft(m,[(-2.40,.30,1.16,1.52,.5),(-1.9,.36,1.16,1.58,.5),(-.72,.28,1.16,1.50,.5)],h_('#6b4228'),4 if nx else 1);nx and [mo.boule(m,-2.2+.24*i,1.56,(-1)**i*.12,.11,.14,[h_('#f4efe2'),h_('#c86a86'),h_('#8a5aa0')][i%3],7) for i in range(7)]
    cocher(m,.52,1.02,.36,nx,NOI,1);[roue(m,x,.40,.40,.88,s,jante=CHR,fin=nx) for x in(-1.95,2.05) for s in(-1,1)];_gardeboue(m,nx,2.05,.40,.80,.30,c);_gardeboue(m,nx,-1.95,.40,.92,.10,c);nx and m.barre((2.86,.48,-.72),(2.86,.48,.72),.05,CHR,8);nx and m.barre((-3.02,.50,-.72),(-3.02,.50,.72),.05,CHR,8);nx and [mo.boule(m,-2.97,.86,s*.66,.06,.12,ROUG,8) for s in(-1,1)]
def _moto(m,nx,z=0.,qui=1):
    q=8 if nx else 4;c=PEINT;r1(m,nx,-.66,.325,CHR,.10,16,z);r1(m,nx,.70,.325,CHR,.09,16,z);g=M()
    g.barre((-.66,.325,0),(-.20,.50,0),.030,NOI,q);g.barre((-.20,.34,0),(.30,.34,0),.035,NOI,q);g.barre((.30,.34,0),(.46,.88,0),.032,NOI,q);g.barre((-.20,.50,0),(-.12,.76,0),.030,NOI,q);[g.barre((.70,.325,s*.075),(.45,.96,s*.06),.026,CHR,q) for s in(-1,1)]
    loft(g,[(-.10,.05,.70,.80,.8),(.05,.13,.66,.90,.8),(.30,.145,.68,.95,.8),(.46,.07,.78,.92,.8)],c,4 if nx else 1);nx and [loft(g,[(.0,.004,.76,.83,.5),(.36,.004,.78,.86,.5)],LAI,1) if 0 else None];mo.boule(g,.14,.92,0,.045,.05,CHR,q)
    loft(g,[(.0,.13,.28,.54,.5),(.26,.13,.28,.54,.5)],ALU_,3 if nx else 1);[g.tour(.16,0,[(.10,.50+.05*i),(.115,.515+.05*i),(.10,.53+.05*i)],sb(ALU_,.85),12 if nx else 5) for i in range(4 if nx else 1)];nx and g.barre((.16,.66,.06),(.34,.30,.16),.028,CHR,q);g.barre((.30,.27,.17),(-.80,.24,.17),.042,CHR,q)
    from autos_neuves import aile;aile(g,-.66,.325,.37,0,.16,c,.35,pi+.15,9 if nx else 4);aile(g,.70,.325,.37,0,.14,c,.25,pi*.85,9 if nx else 4);loft(g,[(-.44,.10,.74,.82,.8),(-.30,.16,.75,.85,.8),(-.12,.09,.77,.84,.8)],CUI_,3 if nx else 1);guidon(g,nx,.40,1.02,.31);phare_(g,nx,.60,.88,0,.095);mo.boule(g,-1.00,.52,0,.045,.08,ROUG,6);[g.barre((.10,.30,s*.12),(.10,.30,s*.27),.022,NOI,q) for s in(-1,1)]
    qui and pilote(g,nx,-.28,.92,0,(.31,1.03,.32),h_('#5a4030'),(.36,.36),'casque',h_('#8a2f2a'),.05);P,N,C,I=g.fin();m.add(P+[0,0,z],N,C,I)
def moto(m,nx):_moto(m,nx)
def sidecar(m,nx):
    _moto(m,nx);c=PEINT;loft(m,[(-.78,.10,.46,.70,.8),(-.62,.26,.34,.86,.7),(-.10,.30,.28,.82,.6),(.36,.25,.30,.70,.7),(.72,.12,.36,.56,.8),(.86,.03,.42,.50,.8)] ,c,6 if nx else 2);k=len(m.P);j=k-3
    for q in range(j,k):m.P[q]=np.asarray(m.P[q],float)+[0,0,.82]
    m.tour(-.12,.82,[(.24,.80),(.25,.84),(.20,.85)],CUI_,16 if nx else 6);r1(m,nx,-.20,.30,CHR,.09,14,1.22);from_=((-.20,.30,0),(-.2,.30,1.18)),((.3,.42,0),(.3,.42,.70));[m.barre(a,b,.028,NOI,6 if nx else 3) for a,b in from_]
    from autos_neuves import aile;aile(m,-.20,.30,.345,1.22,.15,c,.2,pi-.2,9 if nx else 4);nx and gens(m,nx,[(-.22,.30,.82)],0);m.quad((.10,.78,.62),(.10,.78,1.02),(-.0,1.02,1.0),(-.0,1.02,.64),VIT);m.quad((.10,.78,1.02),(.10,.78,.62),(0,1.02,.64),(0,1.02,1.0),VIT)
def scooter(m,nx):
    c=PEINT;q=8 if nx else 4;r1(m,nx,-.52,.21,CREM,.11,10);r1(m,nx,.58,.21,CREM,.11,10);loft(m,[(-.80,.10,.30,.50,.8),(-.68,.22,.22,.66,.75),(-.44,.25,.20,.72,.7),(-.20,.17,.22,.66,.7),(-.10,.12,.22,.56,.7)],c,6 if nx else 2);loft(m,[(-.16,.19,.20,.27,.4),(.30,.20,.20,.27,.4)],c,3 if nx else 1);nx and [m.boite(x-.03,x+.03,.27,.283,-.17,.17,NOI,0) for x in(-.04,.06,.16)]
    n=7 if nx else 2;Y=np.linspace(.24,.92,n);G=np.array([[(.30+.10*(y-.24)+.10*np.cos(a)-.10,y,(.24-.05*(y-.24))*np.sin(a)) for a in np.linspace(-1.25,1.25,9)] for y in Y]);nappe(m,dehors(G,np.array([1.,0,0])),c,False);nappe(m,dehors(G-[.03,0,0],np.array([-1.,0,0])),CREM,False)
    m.barre((.40,.90,0),(.56,.24,0),.035,c,q);from autos_neuves import aile;aile(m,.58,.21,.27,0,.20,c,.0,pi*.95,9 if nx else 4);loft(m,[(.30,.10,.90,.98,.8),(.42,.13,.88,1.04,.8),(.50,.07,.92,1.02,.8)],c,3 if nx else 1);guidon(m,nx,.36,1.0,.30,CHR);phare_(m,nx,.53,.97,0,.075)
    loft(m,[(-.66,.12,.72,.80,.8),(-.48,.16,.72,.83,.8),(-.24,.09,.71,.79,.8)],CUI_,3 if nx else 1);mo.boule(m,-.83,.44,0,.045,.08,ROUG,6);nx and [m.boite(-.60,-.35,.34+.05*i,.36+.05*i,.236,.262,sb(CREM,.8),0) for i in range(3)];pilote(m,nx,-.40,.90,0,(.27,1.01,.30),h_('#4f7aa0'),(.46,.36),'casque',CREM,.02)
def solex(m,nx):
    q=7 if nx else 3;c=(.12,.13,.145,0);r1(m,nx,-.56,.32,ALU_,.05,18);r1(m,nx,.56,.32,ALU_,.05,18);L=[((-.20,.28,0),(.38,.60,0),.030),((-.20,.28,0),(-.30,.72,0),.022),((.36,.56,0),(.42,.92,0),.024),((-.56,.32,.03),(-.20,.28,.03),.015),((-.56,.32,-.03),(-.27,.62,-.03),.013)]
    [m.barre(a,b,r,c,q) for a,b,r in L];[m.barre((.56,.32,s*.04),(.41,.76,s*.03),.016,c,q) for s in(-1,1)];loft(m,[(.36,.10,.70,.84,.8),(.48,.13,.67,.92,.8),(.66,.12,.68,.88,.8),(.74,.05,.72,.82,.8)],c,4 if nx else 1);mo.boule(m,.50,.90,0,.10,.10,c,q);phare_(m,nx,.76,.80,0,.05)
    from autos_neuves import aile;aile(m,-.56,.32,.345,0,.07,c,.5,pi+.2,9 if nx else 4);aile(m,.56,.32,.345,0,.07,c,-.1,pi*.55,7 if nx else 3);loft(m,[(-.42,.10,.80,.86,.8),(-.30,.12,.80,.89,.8),(-.14,.05,.80,.85,.8)],CUI_,3 if nx else 1);guidon(m,nx,.26,1.0,.27,CHR);m.barre((.42,.92,0),(.30,1.0,0),.018,CHR,q);nx and m.boite(-.92,-.42,.66,.69,-.10,.10,CHR,.01);mo.boule(m,-.93,.44,0,.035,.06,ROUG,6)
    pilote(m,nx,-.30,1.0,0,(.17,1.01,.27),h_('#3f4a5a'),(.22,.30),'beret',NOI,.03,(.45,.42,.36,0))
def triporteur(m,nx):
    q=7 if nx else 3;c=PEINT;r1(m,nx,-.84,.33,ALU_,.06,16);[r1(m,nx,.66,.33,ALU_,.06,16,s*.52) for s in(-1,1)];m.barre((.66,.33,-.52),(.66,.33,.52),.025,NOI,q);m.barre((-.84,.33,0),(-.42,.32,0),.022,c,q);m.barre((-.42,.32,0),(.28,.60,0),.030,c,q);m.barre((-.42,.32,0),(-.52,.86,0),.024,c,q)
    loft(m,[(.22,.38,.46,.98,.25),(.30,.44,.42,1.02,.2),(1.10,.44,.42,1.02,.2),(1.20,.38,.46,.98,.25)],c,4 if nx else 1);loft(m,[(.24,.40,1.0,1.06,.3),(.34,.47,1.0,1.10,.3),(1.08,.47,1.0,1.10,.3),(1.18,.40,1.0,1.06,.3)],h_('#f3ead2'),3 if nx else 1)
    if nx:[vitre(m,.36,1.04,.54,.90,.44,CREM,s,.012,.08) for s in(-1,1)];[mo.boule(m,.46+.17*i,1.09,(-1)**i*.16,.10,.17,[h_('#c8603f'),PAI,h_('#7a9a4a')][i%3],8) for i in range(4)];m.barre((.16,1.02,-.36),(.16,1.02,.36),.022,CHR,6);[m.barre((.16,1.02,s*.30),(.26,.92,s*.30),.018,CHR,5) for s in(-1,1)]
    from autos_neuves import aile;aile(m,-.84,.33,.36,0,.08,c,.4,pi+.1,9 if nx else 4);loft(m,[(-.66,.10,.88,.94,.8),(-.54,.13,.88,.97,.8),(-.36,.05,.88,.93,.8)],CUI_,3 if nx else 1);pilote(m,nx,-.54,1.08,0,(.14,1.05,.30),h_('#f4efe2'),(.16,.34),'casquette',h_('#4f7aa0'),.06)
def _gros(m,nx,x,r,z,l,jante,cr=16):
    """un gros pneu de tracteur, avec ses crampons en chevron"""
    for s in(-1,1):
        g=M();g.tour(0,0,[(r*.60,-l/2),(r*.90,-l/2),(r*.985,-l*.36),(r*.985,l*.36),(r*.90,l/2),(r*.60,l/2),(r*.55,l*.30),(r*.18,l*.22),(r*.16,l*.42),(0,l*.44)],PNE,26 if nx else 10);P,N,C,I=g.fin();P=np.asarray(P,float);C=np.array(C,float);h=np.hypot(P[:,0],P[:,2]);C[(h<r*.62)]=(*jante[:3],jante[3])
        m.add(np.c_[P[:,0]+x,P[:,2]+r,s*P[:,1]+s*z],np.c_[N[:,0],N[:,2],s*N[:,1]],C,I)
        if nx:
            for i in range(cr):
                a=i*2*pi/cr
                for d in(-1,1):b=a+(.5*pi/cr if d>0 else 0);u=lambda t:(x+(r-.005)*np.cos(t),r+(r-.005)*np.sin(t));m.barre((*u(b),s*z),(*u(b-.22),s*z+d*l*.44),r*.036,PNE,4)
            [mo.boule(m,x+r*.36*np.cos(t),r+r*.36*np.sin(t)-.02,s*(z+l*.24),.026,.045,CHR,5) for t in np.arange(6)*pi/3]
def tracteur(m,nx):
    c=PEINT;J_=h_('#e2b23a');_gros(m,nx,-.62,.72,.70,.30,J_);[roue(m,1.02,.36,.36,.62,s,jante=J_,fin=nx) for s in(-1,1)];m.barre((1.02,.38,-.6),(1.02,.38,.6),.05,NOI,6 if nx else 3);loft(m,[(-.95,.30,.52,.98,.4),(-.30,.30,.50,1.02,.4),(.20,.24,.50,.98,.4)],sb(GRC,.9),3 if nx else 1);m.barre((-.62,.72,-.62),(-.62,.72,.62),.11,NOI,9 if nx else 4)
    loft(m,[(.05,.27,.62,1.16,.45),(.60,.28,.62,1.17,.45),(1.15,.26,.62,1.13,.45),(1.24,.20,.66,1.06,.5)],c,5 if nx else 1);loft(m,[(1.23,.21,.66,1.05,.4),(1.28,.19,.70,1.02,.4)],NOI,3 if nx else 1);nx and [m.barre((1.285,.72,z),(1.285,1.0,z),.012,CHR,4) for z in(-.12,-.06,0,.06,.12)];nx and [m.boite(.25+.13*i,.32+.13*i,.74,.98,*sorted((s*.272,s*.284)),NOI,.01) for i in range(5) for s in(-1,1)]
    m.tour(.72,0,[(.045,1.12),(.045,1.30),(.075,1.34),(.075,1.56),(.045,1.60),(.045,1.78),(0,1.78)],NOI,10 if nx else 5);[phare_(m,nx,1.16,1.10,s*.34,.08) for s in(-1,1)]
    from autos_neuves import aile;[aile(m,-.62,.72,.80,s*.68,.36,c,.35,pi*.86,11 if nx else 5) for s in(-1,1)];m.barre((-.02,1.10,0),(-.20,1.30,0),.022,NOI,5);volant(m,-.20,1.30,0,.19,1.0);loft(m,[(-.82,.20,1.02,1.12,.7),(-.55,.23,1.0,1.10,.7)],NOI,3 if nx else 1);cocher(m,-.66,1.12,0,nx,h_('#4f7aa0'),2);m.boite(-1.10,-.92,.42,.52,-.12,.12,NOI,.02 if nx else 0)
def tracteurm(m,nx):
    c=PEINT;J_=CREM;_gros(m,nx,-.82,.92,.92,.44,J_,18);_gros(m,nx,1.28,.62,.88,.34,J_,14);m.barre((-.82,.92,-.8),(-.82,.92,.8),.15,NOI,9 if nx else 4);m.barre((1.28,.62,-.8),(1.28,.62,.8),.11,NOI,9 if nx else 4);loft(m,[(-1.3,.36,.62,1.25,.3),(1.6,.30,.60,1.15,.3)],GRC,3 if nx else 1)
    loft(m,[(.25,.44,1.0,1.76,.45),(1.0,.43,.98,1.72,.45),(1.70,.38,.96,1.56,.45),(1.92,.30,1.0,1.42,.5)],c,6 if nx else 1);loft(m,[(1.90,.29,1.02,1.40,.4),(1.95,.27,1.05,1.36,.4)],NOI,3 if nx else 1);[vitre(m,.45,1.6,1.14,1.36,.435,NOI,s,.004,.06,nx) for s in(-1,1)]
    if nx:P,N,C,I=(lambda g:(oeil(g,1.95,1.32,.17,.06,PHA,CHR),oeil(g,1.95,1.32,-.17,.06,PHA,CHR),g.fin())[2])(M());m.add(P,N,C,I)
    k=Caisse(-1.12,.30,.70,(.18,.22,.10),(.12,.2,.06),5 if nx else 1,(1.4,2.6));k.anneau(m,[(-.05,1.10),(0,1.20),(0,1.52)],c);k.anneau(m,[(0,1.52),(0,2.55)],VIT);k.anneau(m,[(.05,2.52),(.09,2.56),(.09,2.64),(.0,2.74),(-.2,2.79)] if nx else [(.05,2.52),(0,2.76)],c);k.dessus(m,-.2 if nx else 0,2.79 if nx else 2.76,c)
    for x in(-1.06,-.42,.20):[m.barre((x,1.46,s*.715),(x-(.08 if x>0 else -.04),2.54,s*.70),.036,c,7 if nx else 3) for s in(-1,1)]
    from autos_neuves import aile;[aile(m,-.82,.92,1.02,s*.92,.50,c,.30,pi*.84,12 if nx else 5) for s in(-1,1)];[aile(m,1.28,.62,.70,s*.88,.36,NOI,.45,pi*.80,10 if nx else 4) for s in(-1,1)]
    m.barre((.36,1.5,.52),(.36,2.46,.52),.05,CHR,9 if nx else 4);cocher(m,-.55,1.42,0,nx,h_('#4f7a5a'),2);nx and m.tour(-.95,.45,[(.07,2.78),(.07,2.90),(.04,2.93),(0,2.935)],ORA,9);nx and [m.barre((.10,2.2,s*.72),(.16,2.2,s*.98),.018,NOI,5) or m.boite(.12,.18,1.96,2.30,*sorted((s*.92,s*1.08)),NOI,.03) for s in(-1,1)]
def rouleau(m,nx):
    c=h_('#3f6a4a');cb=h_('#d9ab4a');ac=(.62,.64,.66,0);n=26 if nx else 10
    def cyl(x,r,z0,z1,co,co2):g=M();g.tour(0,0,[(0,z0),(r*.86,z0),(r*.88,z0+.03),(r-.02,z0),(r,z0+.03),(r,z1-.03),(r-.02,z1),(r*.88,z1-.03),(r*.86,z1),(0,z1)],co,n);P,N,C,I=g.fin();P=np.asarray(P,float);C=np.array(C,float);C[np.hypot(P[:,0],P[:,2])<r*.87]=co2;m.add(np.c_[P[:,0]+x,P[:,2]+r,P[:,1]],np.c_[N[:,0],N[:,2],N[:,1]],C,I)
    cyl(1.55,.58,-.62,-.02,ac,(*h_('#a8352a')[:3],0));cyl(1.55,.58,.02,.62,ac,(*h_('#a8352a')[:3],0));[cyl(-1.05,.82,*sorted((s*.70,s*1.10)),ac,(*h_('#a8352a')[:3],0)) for s in(-1,1)];nx and [m.barre((x+r*.2*np.cos(a),r+r*.2*np.sin(a),z),(x+r*.84*np.cos(a),r+r*.84*np.sin(a),z),.03,h_('#d9ab4a'),4) for x,r,z in((-1.05,.82,1.105),(-1.05,.82,-1.105)) for a in np.arange(8)*pi/4]
    m.barre((-1.05,.82,-1.0),(-1.05,.82,1.0),.08,NOI,8 if nx else 4);import vapeurs_neuves as vn
    vn.rx(m,1.36,0,[(.46,-.55),(.46,1.05),(.49,1.06),(.49,1.55),(.40,1.62),(.22,1.68),(0,1.69)],c,n);nx and [vn.rx(m,1.36,0,[(.462,x-.03),(.474,x-.02),(.474,x+.02),(.462,x+.03)],cb,n) for x in(-.2,.4,1.0)];loft(m,[(-1.55,.42,.70,1.55,.4),(-.5,.44,.70,1.86,.5)],c,3 if nx else 1)
    m.tour(1.32,0,[(.16,1.80),(.12,1.90),(.11,2.38),(.12,2.42),(.17,2.48),(.17,2.54),(.10,2.56),(.09,2.4)],NOI,14 if nx else 6);m.tour(.45,0,[(.17,1.80),(.15,1.86),(.15,1.98),(.09,2.06),(0,2.08)],LAI,12 if nx else 6);[m.barre((1.55,.58,s*.68),(1.55,1.25,s*.68),.05,NOI,6 if nx else 3) for s in(-1,1)];m.barre((1.55,1.25,-.70),(1.55,1.25,.70),.06,NOI,6 if nx else 3);m.tour(1.55,0,[(.10,1.0),(.12,1.24),(.10,1.30),(0,1.31)],NOI,10 if nx else 5)
    f=M();a=-.4;R_=.42;P=[];[P.append((-.35+R_*np.cos(t),1.98+R_*np.sin(t))) for t in np.linspace(0,2*pi,19 if nx else 9)];[m.barre((*p,.58),(*q,.58),.045,cb,6 if nx else 3) for p,q in zip(P[:-1],P[1:])];[m.barre((-.35,1.98,.58),(*p,.58),.025,h_('#a8352a'),4) for p in P[:-1:3]];m.barre((-.35,1.98,.40),(-.35,1.98,.66),.05,CHR,7 if nx else 4)
    m.boite(-2.25,-.75,.86,.94,-.62,.62,BRI,.02 if nx else 0);m.boite(-2.28,-2.05,.94,1.45,-.55,.55,c,.04 if nx else 0);[m.barre((x,.94 if x<-1 else 1.6,s*.62),(x,2.62,s*.62),.030,NOI,6 if nx else 3) for x in(-2.15,.75) for s in(-1,1)];loft(m,[(-2.45,.72,2.58,2.70,.5),(-.7,.76,2.62,2.80,.5),(1.05,.72,2.58,2.70,.5)],CREM,4 if nx else 1);cocher(m,-1.55,1.22,0,nx,h_('#4f7aa0'),2);m.boite(-1.75,-1.35,1.10,1.20,-.30,.30,BRI,.03 if nx else 0);volant(m,-1.05,1.72,0,.22,1.0)
def pelle(m,nx):
    J_=h_('#e2a92e');n=9 if nx else 3
    for s in(-1,1):      # les chenilles
        z0,z1=sorted((s*.72,s*1.24));A=[(-1.15+.40*np.cos(t),.42+.40*np.sin(t)) for t in np.linspace(pi/2,3*pi/2,n)]+[(1.15+.40*np.cos(t),.42+.40*np.sin(t)) for t in np.linspace(-pi/2,pi/2,n)];k=len(A);cx=[(a[0],a[1]) for a in A];No=[(np.cos(t),np.sin(t)) for t in np.linspace(pi/2,3*pi/2,n)]+[(np.cos(t),np.sin(t)) for t in np.linspace(-pi/2,pi/2,n)]
        m.add([(*p,z) for p in cx for z in(z0,z1)],[(*q,0) for q in No for z in(0,1)],PNE,[t for i in range(k) for t in((2*i,(2*i+2)%(2*k),2*i+1),(2*i+1,(2*i+2)%(2*k),(2*i+3)%(2*k)))])
        for z,d in((z0,-1),(z1,1)):m.add([(0,.42,z)]+[(*p,z) for p in cx],(0,0,d),(.24,.25,.27,0),[[0,i+1,(i+1)%k+1] for i in range(k)])
        if nx:
            for x in np.arange(-1.15,1.16,.21):[m.boite(x-.05,x+.05,y,y+.05,z0-.02,z1+.02,sb(PNE,1.5),.01) for y in(-.01,.80)]
            [mo.boule(m,x,.42-r,s*1.235,r,r*2,sb(J_,.75) if abs(x)>1 else (.4,.42,.45,0),10) for x,r in((-1.15,.26),(1.15,.26),(-.6,.15),(0,.15),(.6,.15))]
    m.tour(0,0,[(.72,.62),(.72,.92),(.55,.96)],NOI,20 if nx else 8);m.boite(-.95,.95,.45,.66,-.80,.80,NOI,.05 if nx else 0)
    loft(m,[(-1.62,.92,1.0,1.72,.4),(-1.45,1.08,.94,1.92,.3),(-.55,1.10,.94,1.92,.25),(-.35,1.06,.94,1.62,.3),(1.05,1.04,.94,1.30,.3)],J_,5 if nx else 1);nx and [m.boite(-1.35+.13*i,-1.28+.13*i,1.25,1.70,*sorted((s*1.07,s*1.095)),NOI,.01) for i in range(5) for s in(-1,1)];m.tour(-1.05,-.6,[(.07,1.88),(.07,2.20),(.05,2.24),(0,2.24)],NOI,9 if nx else 4)
    g=M();k=Caisse(-.30,1.08,.42,(.14,.16,.10),(.10,.12,0),4 if nx else 1,(1.4,2.7));k.anneau(g,[(0,1.28),(0,1.58)],J_);k.anneau(g,[(0,1.58),(0,2.66)],VIT);k.anneau(g,[(.04,2.62),(.05,2.70),(-.05,2.80)] if nx else [(.04,2.62),(0,2.78)],J_);k.dessus(g,-.05 if nx else 0,2.80 if nx else 2.78,J_);[g.barre((x,1.55,s*.43),(x-(.08 if x>.5 else 0),2.64,s*.42),.034,J_,6 if nx else 3) for x in(-.24,1.0) for s in(-1,1)];cocher(g,.30,1.36,0,nx,h_('#d9702e'),2);P,N,C,I=g.fin();m.add(P+[0,0,.60],N,C,I)
    def bras(a,b,l0,l1,w,co):
        a,b=np.array(a,float),np.array(b,float);d=(b-a);L=np.hypot(*d);d/=L;no=np.array([-d[1],d[0]]);g=M();loft(g,[(0,w,-l0*.6,l0*.6,.3),(L*.12,w,-l0,l0,.3),(L*.88,w,-l1,l1,.3),(L,w,-l1*.7,l1*.7,.3)],co,3 if nx else 1);P,N,C,I=g.fin();P=np.asarray(P,float);N=np.asarray(N,float)
        m.add(np.c_[a[0]+P[:,0]*d[0]+P[:,1]*no[0],a[1]+P[:,0]*d[1]+P[:,1]*no[1],P[:,2]-.18],np.c_[N[:,0]*d[0]+N[:,1]*no[0],N[:,0]*d[1]+N[:,1]*no[1],N[:,2]],C,I)
    bras((.75,1.35),(1.95,2.95),.20,.24,.16,J_);bras((1.90,2.92),(3.15,2.62),.23,.17,.15,J_);bras((3.05,3.00),(3.40,1.35),.20,.12,.13,J_)
    for a,b in(((1.15,1.15),(1.72,2.35)),((2.10,3.18),(3.02,2.98)),((3.28,2.75),(3.52,1.62))):[m.barre((*a,z-.18),((a[0]+b[0])/2,(a[1]+b[1])/2,z-.18),.065,sb(J_,.8),7 if nx else 3) or m.barre(((a[0]+b[0])/2,(a[1]+b[1])/2,z-.18),(*b,z-.18),.040,CHR,7 if nx else 3) for z in((-.24,.24) if a[0]<2 else (0,))]
    G=np.array([[(3.42+.42*np.cos(t)-.10,1.12+.42*np.sin(t),z) for t in np.linspace(pi*.62,pi*1.95,10 if nx else 5)] for z in(-.60,.24)]);gd=(.30,.32,.35,0);nappe(m,dehors(G,np.array([-.3,-1.,0])),gd,False);G2=G-[0,0,0];nappe(m,dehors(G2*[1,1,1]+[.0,.012,0],np.array([.3,1.,0])),sb(gd,.7),False)
    for z,d in((-.60,-1),(.24,1)):P=G[0 if d<0 else 1];m.add([(3.36,1.14,z)]+list(map(tuple,P)),(0,0,d),gd,[[0,i+1,i+2] for i in range(len(P)-1)]);m.add([(3.36,1.14,z-d*.01)]+[(p[0],p[1],p[2]-d*.01) for p in P],(0,0,-d),sb(gd,.7),[[0,i+1,i+2] for i in range(len(P)-1)])
    nx and [m.barre((3.72,1.06,z),(3.84,1.14,z),.035,ACI,5) for z in(-.52,-.34,-.18,-.02,.16)]
for k_,l_ in dict(laitier=4.55,fiacre=5.12,landau=5.40,foin=6.22,moulin_v=5.19,corbillard=5.82,moto=2.10,sidecar=2.12,scooter=1.75,solex=1.80,triporteur=2.50,tracteur=2.98,tracteurm=3.89,rouleau=4.28,pelle=6.0).items():RUE[k_]=(l_,globals()[k_])
def dessiner_rue(k,fin=1):
    """a la longueur prevue dans la rue, centre, pose sur la chaussee"""
    FIN[0]=bool(fin);m=M();L_,f=RUE[k];f(m,bool(fin));P,N,C,I=m.fin();P=np.asarray(P,float);a,b=P[:,0].min(),P[:,0].max();e=L_/(b-a);P=(P-[(a+b)/2,0,0])*e;P[:,1]-=min(0,P[:,1].min());return P.astype('f4'),N,C,I
