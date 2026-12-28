# postes.py : les postes de conduite refaits d'apres de vraies cabines (TGV Sud-Est et POS, X 72500, BB 9004, BB 22200). Execute dans cabines.py.
def arrondi(L,n=5):
    """ligne brisee [r, y, rayon] : chaque coin devient un arc ; rend points et normales (a gauche du sens)"""
    P=[A_(q[:2],'f8') for q in L];O=[P[0]]
    for i in range(1,len(P)-1):
        a,b,c=P[i-1],P[i],P[i+1];u=(a-b)/np.linalg.norm(a-b);w=(c-b)/np.linalg.norm(c-b);r=min(L[i][2],.49*np.linalg.norm(a-b),.49*np.linalg.norm(c-b));p,q=b+u*r,b+w*r
        for t in np.linspace(0,1,n+1):O.append((1-t)**2*p+2*t*(1-t)*b+t*t*q)
    O.append(P[-1]);O=A_(O);D=np.gradient(O,axis=0);d=np.linalg.norm(D,axis=1);D/=np.maximum(d,1e-9)[:,None];return O,np.c_[-D[:,1],D[:,0]]
class Arc:
    """un pupitre qui entoure le conducteur : un profil arrondi balaye le long d'un arc. a = angle, 0 droit devant, + a gauche"""
    def __init__(s,cx,cz,rx_,rz_):s.c=(cx,cz);s.r=(rx_,rz_)
    def p(s,a):return A_([s.c[0]+s.r[0]*np.sin(a),0,s.c[1]+s.r[1]*np.cos(a)])
    def n(s,a):v=A_([np.sin(a)/s.r[0],0,np.cos(a)/s.r[1]]);return v/np.linalg.norm(v)
    def balayer(s,f,L,k,a0,a1,n=44,bouts=True):
        Q,M_=arrondi(L);q=len(Q);P=[];N=[];A=np.linspace(a0,a1,n+1)
        for a in A:
            e=s.n(a);P.append(s.p(a)+np.outer(Q[:,0],e)+np.outer(Q[:,1],[0,1,0]));N.append(np.outer(M_[:,0],e)+np.outer(M_[:,1],[0,1,0]))
        f.m.add(np.vstack(P),np.vstack(N),k,[t for i in range(n) for j in range(q-1) for t in((i*q+j,i*q+j+1,(i+1)*q+j+1),(i*q+j,(i+1)*q+j+1,(i+1)*q+j))])
        if bouts:
            for a,sg in((a0,-1),(a1,1)):
                e=s.n(a);t=A_([e[2],0,-e[0]])*sg;j0=int(np.argmin(Q[:,0]));R=Q[j0:];R=R[:int(np.argmax(R[:,0]))+1];H_=s.p(a)+np.outer(R[:,0],e)+np.outer(R[:,1],[0,1,0]);B_=H_*[1,0,1]+[0,.05,0];m=len(R)
                f.m.add(np.vstack([H_,B_]),t,sb(k,.9),[z for i in range(m-1) for z in((i,i+1,m+i+1),(i,m+i+1,m+i))])
    def face(s,a,h,l=0,y0=.90,r0=0,pente=.46,H=.34):
        """un endroit de la planche inclinee : h de 0 a 1 vers le haut. Rend le point et le repere d'un instrument"""
        e=s.n(a);an=np.arctan2(e[0],e[2]);b=ry(an)@rx(pente);q=s.p(a)+e*r0+A_([0,y0,0])+b@A_([0,h*H,0]);return q+b@A_([0,0,-l]),b
    def table(s,a,r,y=.895):
        e=s.n(a);return s.p(a)+e*r+A_([0,y,0]),ry(np.arctan2(e[0],e[2]))
# ---- petites choses d'un pupitre
ETI=H('#f3ecd6');LED={'r':H('#e0452c'),'v':H('#46b46a'),'j':H('#f0c33c'),'b':H('#4a86d8'),'w':H('#f5f1e4'),'o':H('#ef8a33')}
def eti(f,q,b,l=.05,h=.014,k=None):f.boite(q,(l,h,.004),.002,k or ETI,b,8,5)
def vis(f,q,b):f.disque(q+b@A_([0,0,-.001]),.0045,H('#8d959a'),b,8)
def plaque(f,s,a,h,l,hh,k,r0=0):        # une platine posee sur la planche, avec ses quatre vis
    q,b=s.face(a,h,.004+max(0,l-.36)*.10);f.boite(q+b@A_([0,0,max(0,l-.36)*.05]),(l,hh,.016+max(0,l-.36)*.10),.012,k,b,12,5)
    for x in(-1,1):
        for y in(-1,1):vis(f,q+b@A_([x*(l/2-.012),y*(hh/2-.012),-.0085]),b)
    return q+b@A_([0,0,-.009]),b
def rond(f,q,b,r,k):f.cyl(q,r*1.25,.010,H('#c3cacd'),b@ry(np.pi),16,.003);f.boite(q+b@A_([0,0,-.012]),(r*2,r*2,.018),r*.6,k,b,12,7)
def poussoirs(f,q,b,nx,ny,pas,K,t=.7):
    for i in range(nx):
        for j in range(ny):f.boite(q+b@A_([(i-(nx-1)/2)*pas,(j-(ny-1)/2)*pas,-.005]),(pas*t,pas*t,.012),pas*.16,K[(i*3+j*5)%len(K)] if K else ETI,b,8,5)
def bascules(f,q,b,n,pas,k=None):
    for i in range(n):x=(i-(n-1)/2)*pas;f.boite(q+b@A_([x,0,-.002]),(pas*.72,.036,.008),.005,H('#15181b'),b,8,5);f.boite(q+b@A_([x,.004 if i%3 else -.006,-.010]),(pas*.46,.019,.012),.004,k or H('#dfe3e2'),b@rx(.35 if i%3 else -.35),8,5)
def grille(f,q,b,nx,ny,pas,k=None):
    for i in range(nx):
        for j in range(ny):
            x=(i-(nx-1)/2+(.5 if j%2 else 0))*pas;y=(j-(ny-1)/2)*pas*.87
            if (x/(nx*pas/2))**2+(y/(ny*pas*.87/2))**2<1.05:f.disque(q+b@A_([x,y,-.0006]),pas*.33,k or H('#0d0f11'),b,7)
def ecran(f,q,b,l,h,genre=0,tou=True):
    f.boite(q,(l,h,.030),.014,H('#1a1e22'),b,14,7);z=-.0162;il,ih=(l*.78 if tou else l*.88),h*.80;f.boite(q+b@A_([.0 if not tou else .02*l,0,z]),(il,ih,.004),.002,H('#17485c') if genre!=1 else H('#123226'),b,8,5);o=q+b@A_([0 if not tou else .02*l,0,z-.0045])
    if genre==0:                   # tachymetre dessine
        f.anneau(o+b@A_([il*.14,ih*.02,0]),ih*.36,.0030,LED['w'],b,30,5)
        for i in range(9):u=np.pi*1.2-np.pi*1.4*i/8;e=A_([-np.cos(u),np.sin(u),0]);f.boite(o+b@(A_([il*.14,ih*.02,0])+e*ih*.29),(ih*.075,.0022,.005),.0012,LED['w'],b@rz(np.arctan2(e[1],e[0])),8,5)
        for i in range(3):f.boite(o+b@A_([-il*.33,ih*(.26-.24*i),0]),(il*.20,ih*.15,.005),.0012,(LED['j'],LED['v'],LED['w'])[i],b,8,5)
    elif genre==1:                 # texte vert
        for j in range(6):
            for i in range(4):
                if (i*7+j*3)%5:f.boite(o+b@A_([(1.5-i)*il*.22,(2.5-j)*ih*.145,0]),(il*(.17 if (i+j)%2 else .11),ih*.05,.005),.0012,H('#6fe08a'),b,8,5)
    elif genre==2:                 # barres
        for i in range(5):hh=ih*(.25+.13*((i*3)%5));f.boite(o+b@A_([(2-i)*il*.17,-ih*.38+hh/2,0]),(il*.10,hh,.005),.0012,(LED['w'],LED['v'],LED['j'],LED['o'],LED['b'])[i],b,8,5)
        f.boite(o+b@A_([0,ih*.40,0]),(il*.8,ih*.05,.005),.0012,LED['w'],b,8,5)
    if tou:
        for j in range(6):f.boite(q+b@A_([-l*.44,(2.5-j)*h*.135,-.018]),(l*.07,h*.085,.008),.003,(H('#5a6468'),H('#5a6468'),H('#b8402c'),H('#5a6468'),H('#3d6fb5'),H('#5a6468'))[j],b,8,5)
    for x in(-1,1):f.boite(q+b@A_([x*l*.515,0,-.012]),(.010,h*.55,.022),.005,H('#33393d'),b,8,5)
def tranche(f,q,b,k=.6):           # appareil a tranche : une fenetre bombee, une echelle, un index
    f.boite(q,(.048,.118,.022),.007,H('#15181b'),b,10,5);f.boite(q+b@A_([0,0,-.012]),(.030,.098,.006),.003,H('#f1ead6'),b,8,5)
    for i in range(9):f.boite(q+b@A_([.008 if i%2 else .005,(i-4)*.0108,-.0158]),(.008 if i%2 else .014,.0018,.002),.0008,NOI,b,8,5)
    f.boite(q+b@A_([0,(k-.5)*.08,-.017]),(.026,.004,.003),.0014,ROU,b,8,5)
def champignon(f,q,r=.030,k=None,b=ID):f.cyl(q,r*1.35,.012,H('#c3cacd'),b@rx(-np.pi/2),22,.004);f.tube(A_(q)+b@A_([0,.008,0]),A_(q)+b@A_([0,.030,0]),r*.45,r*.45,H('#2a2e31'),12);f.boite(A_(q)+b@A_([0,.040,0]),(r*2,.024,r*2),.011,k or LED['r'],b,18,7)
def levier(f,q,h=.13,k=None,inc=0,soufflet=True):
    q=A_(q)
    if soufflet:
        for i in range(4):f.boite(q+A_([0,.008+i*.013,0]),(.070-i*.012,.016,.070-i*.012),.008,H('#1d2023'),n=14,q=5)
    e=rx(inc)@A_([0,h,0]);f.tube(q,q+e,.0085,.0075,CHR,10);f.boite(q+e,(.036,.055,.036),.016,k or H('#1a1d20'),rx(inc),14,9)
def combine(f,q,b,k=None):         # telephone : combine courbe et son fil torsade
    k=k or H('#22262a');f.boite(q,(.075,.23,.035),.014,sb(k,1.35),b)
    for y in(-.085,.085):f.boite(q+b@A_([0,y,-.040]),(.052,.060,.045),.020,k,b,14,9)
    f.boite(q+b@A_([0,0,-.056]),(.034,.18,.026),.012,k,b,12,7);P=[]
    for i in range(70):t=i/69;u=i*.95;P.append(q+b@A_([.010*np.cos(u),-.11-.17*np.sin(np.pi*t)*1.0,-.03+.010*np.sin(u)-.02*t])+b@A_([-.11*t,.10*t*t,0]))
    f.chemin(P,.0042,k,6)
def boite_doc(f,q,b,l,p,k,cuir):    # le pupitre a documents devant le conducteur
    f.boite(q,(l,.085,p),.026,k,b,18,9);f.boite(q+b@A_([0,.041,.006]),(l*.92,.012,p*.80),.006,cuir,b,14,5)
    for x in(-1,1):f.boite(q+b@A_([x*l*.34,.0,-p/2-.001]),(.034,.026,.010),.005,ETI,b,8,5)
    f.boite(q+b@A_([-.07,.050,.03]),(.15,.006,.21),.003,H('#fdf8ea'),b@ry(.06),10,5)
    for i in range(7):f.boite(q+b@A_([-.07+(.012 if i%2 else 0),.0535,.105-i*.026]),(.112-(.03 if i%3==1 else 0),.004,.007),.0015,H('#5b6670') if i else ROU,b@ry(.06),8,5)
def feuille(f,q,b):f.boite(q,(.16,.22,.010),.004,H('#fdf8ea'),b,10,5)
def sieges(f,x,z,k,h=.52):
    f.tube((x,0,z),(x,h-.06,z),.075,.055,NOI,16);f.boite((x,.02,z),(.44,.05,.44),.022,NOI);f.boite((x,h,z),(.52,.15,.50),.065,k);f.boite((x,h+.42,z-.25),(.50,.66,.14),.065,k,rx(-.10));f.boite((x,h+.84,z-.29),(.28,.17,.11),.05,k,rx(-.10))
    for s in(-1,1):f.boite((x+s*.30,h+.20,z-.05),(.075,.05,.34),.024,NOI)
# ---- la coque d'une cabine moderne : grand pare-brise unique, montants epais, vitre de cote, store
def coque(f,mu,so,pl,W,zf,inc,l,h,yc,cote=True,store=True,nez=None):
    I_=rx(-inc);f.boite((0,-.04,-.4),(W+.1,.10,3.2),.04,so)
    for i in range(9):
        for j in range(9):f.boite((-1.1+i*.275,.012,-1.5+j*.24+(.12 if i%2 else 0)),(.12,.008,.022),.004,sb(so,1.25),ry(.6 if (i+j)%2 else -.6),8,5)
    f.percee((0,yc,zf),I_,W,1.62,[(0,0,l,h,.17)],mu,GOM,.12)
    # montants bombes de chaque cote du pare-brise
    for s in(-1,1):
        a=A_([s*(l/2+.12),yc,zf])+I_@A_([0,-.86,-.05]);c=A_([s*(l/2+.05),yc,zf])+I_@A_([0,.80,-.05]);d=c-a;L_=np.linalg.norm(d);ang=np.arctan2(d[2],d[1]);f.boite((a+c)/2,(.26,L_,.20),.09,mu,rx(ang)@rz(-np.arctan2(d[0],np.hypot(d[1],d[2]))),18,9)
        # la vitre triangulaire, puis la grande vitre de la porte
        T=[(.62,.10,.62,.78,.20),(-.42,.10,.80,.84,.18)] if cote else [(-.30,.10,.86,.84,.18)]
        f.percee((s*W/2,1.68,-.05),ry(np.pi/2),2.75,1.90,[(-q[0],*q[1:]) for q in T] ,mu,GOM,.09);f.boite((s*(W/2-.02),.38,-.05),(.12,.95,2.8),.045,sb(mu,.86));f.boite((s*(W/2-.07),1.14,-.55),(.12,.06,1.3),.028,sb(so,1.1))
        f.tube((s*(W/2-.08),1.40,-1.12),(s*(W/2-.08),2.15,-1.12),.017,.017,CHR)
        f.boite((s*(W/2-.10),1.55,1.25),(.24,1.9,.9),.10,mu,rx(-inc*.35))
    if store:
        t=A_([0,yc,zf])+I_@A_([0,h/2-.02,-.11]);f.tube(t+A_([l/2,0,0]),t-A_([l/2,0,0]),.032,.032,H('#8f999d'),14);f.boite(t+I_@A_([0,-.04,.01]),(l*.95,.09,.010),.005,H('#23272b'),I_,10,5);f.boite(t+I_@A_([0,-.09,.0]),(l*.97,.024,.024),.010,CHR,I_,10,5);f.boite(t+I_@A_([0,-.095,-.02]),(.16,.05,.02),.009,sb(mu,1.2),I_,10,5)
    for i in range(7):a=(i-3)/3;f.boite((a*(W/2-.13),2.56-.16*a*a,-.45),(W/6.6,.05,2.4),.022,pl,rz(-a*.26))
    f.boite((0,2.50,-.35),(.70,.05,.26),.022,H('#fff3cf'));f.boite((0,2.40,.62),(W,.16,.5),.07,pl,rx(.25))
def fond(f,mu,pu,W,so):
    f.percee((0,1.30,-1.52),ID,W,2.6,[(-.45,.42,.52,.72,.16)],sb(mu,.95),GOM,.08);f.boite((-.45,.66,-1.452),(.86,1.24,.045),.020,sb(pu,1.3));f.percee((-.45,1.72,-1.452),ID,.86,.90,[(0,0,.50,.70,.15)],sb(pu,1.3),GOM,.04);f.tube((-.14,1.0,-1.43),(-.14,1.16,-1.43),.012,.012,CHR)
    f.boite((.55,1.0,-1.40),(.95,1.9,.14),.04,sb(mu,.88))
    for i in range(4):f.boite((.55,.35+i*.42,-1.325),(.80,.36,.02),.009,sb(mu,1.0));f.boite((.86,.35+i*.42,-1.31),(.03,.09,.02),.008,CHR)
    f.tube((1.12,.55,-1.30),(1.12,.92,-1.30),.07,.07,ROU,18);f.tube((1.12,.96,-1.30),(1.12,1.0,-1.30),.028,.028,NOI);f.boite((1.12,.74,-1.226),(.09,.13,.010),.004,CRE)
def lampe_main(f,q,b):             # la grosse lampe du conducteur, accrochee au montant
    f.boite(q,(.14,.17,.11),.024,H('#7a4a30'),b)
    for y,k in((.035,LED['r']),(-.045,H('#fff3cf'))):f.cyl(q+b@A_([.0,y,-.055]),.030,.012,CHR,b@ry(np.pi),18,.004);f.disque(q+b@A_([0,y,-.068]),.024,k,b,16)
    f.chemin([q+b@A_([x,y,0]) for x,y in((-.055,.08),(-.05,.13),(0,.145),(.05,.13),(.055,.08))],.009,H('#4a2d1d'),8)
PROF=lambda y=.90,H_=.34,p=.46,cas=.55:[(-.10,.0,0),(-.16,.60,.05),(-.40,y-.115,.03),(-.445,y-.07,.03),(-.43,y,.045),(0,y,.035),(np.sin(p)*H_,y+np.cos(p)*H_,.03),(np.sin(p)*H_-.055,y+np.cos(p)*H_+.022,.014),(np.sin(p)*H_-.02,y+np.cos(p)*H_+.055,.03),(cas,y+np.cos(p)*H_+.075,.02),(cas+.02,.3,0)]
# ---------------------------------------------------------------- TGV
def tgv(gen):
    """gen 0 : les premiers TGV, cerclo autour du pupitre a documents ; 1 : Duplex, POS et suivants, manette et ecrans"""
    f=F();mu,pu,so,ta=[(H('#4b6a86'),H('#33393f'),H('#3b3f43'),H('#a8323a')),(H('#3f5c86'),H('#2f353b'),H('#3a3e43'),H('#b8343c'))][gen];W=2.72;pl=sb(H('#c9d2d6'),1.0)
    coque(f,mu,so,pl,W,1.24,.88,2.16,1.34,1.86);fond(f,mu,pu,W,so)
    A=Arc(0,-.38,1.02,1.12);A.balayer(f,PROF(cas=.42),pu,-1.62,1.62,60);f.boite((0,1.262,1.36),(2.6,.05,.9),.022,sb(pu,.85));f.boite((0,1.10,1.80),(W,.75,.10),.04,sb(mu,.8))
    # liseres et assombrissement entre les platines
    pk=sb(pu,1.28);gk=H('#454c53')
    # -- a gauche : haut-parleur, voyants, puis les manometres de frein
    q,b=plaque(f,A,1.28,.50,.26,.27,pk);grille(f,q,b,9,9,.018)
    q,b=plaque(f,A,.98,.50,.17,.27,pk);poussoirs(f,q+b@A_([0,.07,0]),b,3,2,.040,[LED['o'],H('#4a5157'),LED['v'],H('#4a5157'),LED['r']]);bascules(f,q+b@A_([0,-.01,0]),b,4,.034);rond(f,q+b@A_([-.04,-.085,0]),b,.013,LED['o']);rond(f,q+b@A_([.04,-.085,0]),b,.013,LED['w']);eti(f,q+b@A_([0,-.05,-.001]),b,.10)
    q,b=plaque(f,A,.66,.50,.30,.28,gk);cl=H('#e9f3f4')
    f.cadran(q+b@A_([0,.058,-.012]),.060,b,NOI,cl,CHR);f.cadran(q+b@A_([.072,-.066,-.012]),.052,b,NOI,cl,CHR);f.cadran(q+b@A_([-.072,-.066,-.012]),.052,b,NOI,cl,CHR)
    fr=q+b@A_([-.072,-.066,-.017]);pr=q+b@A_([0,.058,-.017]);bb=b;f.aiguille;g=F();g.aiguille(.052,LED['o']);P_=g.fin()
    f.m.add(P_[0]@(b@rz(2.4)).T+q+b@A_([.072,-.066,-.017]),P_[1]@(b@rz(2.4)).T,P_[2],P_[3])
    # -- devant : la vitesse au milieu, le signal de cabine et son chiffre
    if gen==0:
        q,b=plaque(f,A,.0,.52,.62,.29,pk);v=q+b@A_([-.15,.0,-.014]);f.cadran(v,.108,b,NOI,cl,CHR);ve=.108
        f.boite(q+b@A_([.14,.045,-.010]),(.27,.115,.030),.012,H('#15181b'),b);[f.boite(q+b@A_([.205-.066*i,.045,-.026]),(.056,.078,.006),.003,[LED['v'],LED['v'],LED['v']][i],b,8,5) for i in range(3)]
        for i,(l_,h_) in enumerate(((.018,.05),(.030,.05),(.030,.05))):f.boite(q+b@A_([.205-.066*i,.045,-.0295]),(l_,h_,.002),.001,H('#123226'),b,8,5)
        f.boite(q+b@A_([.14,-.075,-.008]),(.27,.075,.018),.008,H('#1a1e22'),b)
        for i in range(8):f.boite(q+b@A_([.245-.030*i,-.075,-.018]),(.018,.050,.006),.003,H('#3a4147'),b,8,5)
    else:
        q,b=plaque(f,A,.18,.52,.30,.29,pk);ecran(f,q+b@A_([0,.01,-.012]),b,.27,.23,0)
        q,b=plaque(f,A,-.15,.52,.30,.29,pk);v=q+b@A_([0,.012,-.014]);f.cadran(v,.112,b,NOI,cl,CHR);ve=.112;bascules(f,q+b@A_([0,-.125,0]),b,5,.030)
    vb=b
    # -- a droite : voyants, tranches, interrupteurs, radio
    q,b=plaque(f,A,-.50,.50,.26,.28,gk)
    f.boite(q+b@A_([0,.070,-.004]),(.22,.105,.014),.006,H('#15181b'),b)
    for i in range(6):
        for j in range(3):f.boite(q+b@A_([(2.5-i)*.034,.070+(1-j)*.031,-.013]),(.029,.025,.006),.003,(LED['r'],LED['v'],LED['w'],H('#6a2a24'),LED['j'],H('#2f5a40'),LED['b'],H('#6b6a5c'))[(i*5+j*3)%8],b,8,5)
    if gen==0:[tranche(f,q+b@A_([.066-.066*i,-.062,-.006]),b,(.62,.35,.7)[i]) for i in range(3)]
    else:bascules(f,q+b@A_([0,-.035,0]),b,6,.034);bascules(f,q+b@A_([.03,-.090,0]),b,4,.034);rond(f,q+b@A_([-.085,-.090,0]),b,.018,H('#dfe3e2'))
    q,b=plaque(f,A,-.84,.50,.30,.29,pk);ecran(f,q+b@A_([0,.055,-.010]),b,.25,.150,1,False);poussoirs(f,q+b@A_([0,-.075,-.004]),b,9,4,.026,[ETI,ETI,LED['r'],ETI,LED['j'],ETI,LED['v']])
    q,b=plaque(f,A,-1.18,.50,.20,.28,pk);grille(f,q+b@A_([0,-.05,0]),b,8,8,.018);rond(f,q+b@A_([-.045,.09,0]),b,.015,LED['w']);rond(f,q+b@A_([.045,.09,0]),b,.015,LED['r'])
    q,b=A.face(-1.44,.45,.02);combine(f,q,b)
    # -- la table : arret d'urgence, leviers, boutons, plaque de la rame
    champignon(f,A.table(1.02,-.20)[0],.034);levier(f,A.table(.80,-.17)[0],.12,inc=.10);q,b=A.table(.60,-.20);f.boite(q,(.09,.014,.17),.006,H('#1a1e22'),b);f.tube(q,q+A_([0,.10,.03]),.010,.008,CHR);f.boite(q+A_([0,.115,.034]),(.028,.04,.028),.012,NOI)
    champignon(f,A.table(-.66,-.16)[0],.024);champignon(f,A.table(-.70,-.30)[0],.022,LED['j']);levier(f,A.table(-.92,-.19)[0],.13,inc=.08);champignon(f,A.table(-1.12,-.24)[0],.034)
    for a,k in((1.22,LED['v']),(1.32,ETI),(-.52,ETI),(-1.30,LED['b'])):q,b=A.table(a,-.30);f.cyl(q,.020,.016,CHR,rx(-np.pi/2),16,.005);f.boite(q+A_([0,.02,0]),(.028,.012,.028),.005,k,n=12,q=5);f.boite(q+b@A_([0,.001,-.045]),(.05,.004,.018),.002,ETI,b,8,5)
    f.boite((W/2-.075,1.32,.78),(.012,.13,.27),.006,H('#e9e2cc'));[f.boite((W/2-.084,1.355-i*.036,.78),(.004,.014,.20-.05*i),.002,(ROU,NOI,NOI)[i],ID,8,5) for i in range(3)]
    for s in(-1,1):f.cyl((s*1.17,1.46,1.18),.055,.05,H('#1c1f22'),ry(np.pi-s*.5),20,.015);f.anneau((s*1.155,1.46,1.135),.040,.009,H('#4a5157'),ry(-s*.5),20,6)
    # -- le pupitre a documents, et l'anneau de traction autour (cerclo) ou la manette sur le cote
    z=.36;f.boite((0,.80,z-.02),(.40,.24,.32),.05,sb(pu,.8));b=rx(-.16);boite_doc(f,A_([0,.965,z]),b,.46,.36,sb(pu,1.15),H('#7a4a34') if gen==0 else H('#454c53'));ps=[]
    if gen==0:
        g=F();n_=64;U=np.linspace(0,2*np.pi,n_+1);R_=[(.315*np.sign(np.cos(u))*abs(np.cos(u))**.75,0,.235*np.sign(np.sin(u))*abs(np.sin(u))**.75) for u in U];g.chemin(R_,.0155,H('#1c1f22'),12);g.chemin([(x*.9,-.045,zz*.9) for x,_,zz in R_],.0085,CHR,8)
        for u in(.0,np.pi/2,np.pi,-np.pi/2):x,zz=.31*np.cos(u),.23*np.sin(u);g.tube((x*.9,-.045,zz*.9),(x,0,zz),.008,.008,CHR,8)
        ps.append(('gaz',g,(0,.955,z),b))
    else:
        f.cyl((-.235,.90,z+.02),.075,.075,H('#1c1f22'),ry(-np.pi/2),26,.015);[f.boite(A_([-.316,.90,z+.02])+rx(i*.42-1.0)@A_([0,.058,0]),(.004,.016,.006),.002,LED['j'],rx(i*.42-1.0),8,5) for i in range(6)]
        g=F();g.tube((0,0,0),(0,.165,0),.012,.010,H('#2a2e31'));g.boite((0,.185,0),(.060,.042,.042),.018,H('#15181b'));ps.append(('gaz',g,(-.292,.90,z+.02),ID))
    g=F();[g.boite((0,.006+i*.013,0),(.076-i*.012,.016,.076-i*.012),.008,H('#1d2023'),n=14,q=5) for i in range(4)];g.tube((0,0,0),(0,.145,0),.010,.008,CHR);g.boite((0,.165,0),(.040,.062,.040),.018,ROU);ps.append(('frein',g,tuple(A.table(-.36,-.20)[0]),ID))
    sieges(f,0,-.62,ta);f.boite((0,.10,.40),(.46,.05,.30),.02,H('#8d959a'),rx(-.35));[f.boite((x,.18,.46),(.11,.03,.18),.012,H('#1d2023'),rx(-.5)) for x in(-.10,.10)]
    lampe_main(f,A_([-1.17,1.66,.62]),ry(-1.15))
    ps=[('aig_v',ai(ve,LED['o']),tuple(v+vb@A_([0,0,-.006])),vb),('aig_p',ai(.060,LED['o']),tuple(pr),bb),('aig_f',ai(.052,LED['o']),tuple(fr),bb)]+ps
    I_=rx(-.88);ps.append(('essuie',ess(.92),tuple(A_([-.30,1.86,1.24])+I_@A_([0,-.62,.05])),I_));return f,(0,1.63,-.42),ps

# ---------------------------------------------------------------- autorails et automotrices modernes (X 72500)
def regio():
    f=F();mu,pu,so,ta=H('#ccd1d3'),H('#30353b'),H('#4a5055'),H('#2f5f8f');W=2.70;pl=H('#dfe3e4');cl=H('#e9f3f4')
    coque(f,mu,so,pl,W,1.22,.62,2.26,1.36,1.92);fond(f,mu,H('#8d979c'),W,so);A=Arc(0,-.38,1.02,1.10);A.balayer(f,PROF(cas=.42),pu,-1.62,1.62,60);f.boite((0,1.262,1.32),(2.6,.05,.8),.022,sb(pu,.9));f.boite((0,1.05,1.68),(W,.75,.10),.04,sb(mu,.85))
    pk=sb(pu,1.28);gk=H('#454c53')
    q,b=plaque(f,A,1.20,.52,.36,.30,pk);ecran(f,q+b@A_([0,.02,-.010]),b,.32,.22,2);bascules(f,q+b@A_([0,-.125,0]),b,4,.034)
    q,b=plaque(f,A,.76,.50,.30,.29,gk);bb=b;pr=q+b@A_([.068,.040,-.012]);fr=q+b@A_([-.068,.040,-.012]);f.cadran(pr,.056,b,NOI,cl,CHR);f.cadran(fr,.056,b,NOI,cl,CHR);poussoirs(f,q+b@A_([0,.120,0]),b,7,1,.030,[LED['r'],ETI,LED['b'],ETI]);[rond(f,q+b@A_([.08-.08*i,-.060,0]),b,.014,k) for i,k in enumerate((LED['j'],LED['j'],LED['b']))];bascules(f,q+b@A_([0,-.115,0]),b,3,.075)
    q,b=plaque(f,A,.0,.52,.66,.29,pk);v=q+b@A_([.19,.010,-.014]);f.cadran(v,.106,b,NOI,cl,CHR);vb=b
    f.boite(q+b@A_([-.10,.050,-.010]),(.27,.090,.030),.014,H('#15181b'),b)
    for i in range(3):
        o=q+b@A_([-.045-.055*i,.050,-.0285])
        for y in(-.026,0,.026):f.boite(o+b@A_([0,y,0]),(.030,.007,.006),.002,LED['r'],b,8,5) if y or i<2 else None
        for x in(-1,1):f.boite(o+b@A_([x*.016,0,0]),(.007,.050,.006),.002,LED['r'],b,8,5)
    f.boite(q+b@A_([-.10,-.060,-.006]),(.27,.075,.014),.006,H('#15181b'),b);rond(f,q+b@A_([-.285,.05,-.010]),b,.016,ETI);rond(f,q+b@A_([-.285,-.05,-.010]),b,.016,ETI)
    q,b=plaque(f,A,-.72,.50,.32,.29,gk);ecran(f,q+b@A_([.075,.070,-.006]),b,.13,.115,1,False)
    for i in range(2):
        for j in range(2):rond(f,q+b@A_([-.045-.07*i,.100-.06*j,0]),b,.014,(LED['v'],LED['r'])[j])
    bascules(f,q+b@A_([.02,-.030,0]),b,6,.032);bascules(f,q+b@A_([.02,-.085,0]),b,6,.032);rond(f,q+b@A_([-.125,-.055,0]),b,.022,H('#c9ced1'))
    q,b=plaque(f,A,-1.16,.50,.34,.30,pk);ecran(f,q+b@A_([0,.055,-.010]),b,.28,.160,1,False);poussoirs(f,q+b@A_([0,-.080,-.004]),b,10,4,.026,[ETI,LED['j'],ETI,ETI,LED['v'],ETI])
    q,b=A.face(-1.48,.45,.02);combine(f,q,b)
    levier(f,A.table(1.12,-.20)[0],.12,inc=.08);champignon(f,A.table(.84,-.20)[0],.040);q,b=A.table(.60,-.19);f.boite(q,(.10,.014,.13),.006,H('#1a1e22'),b);f.tube(q,q+A_([0,.09,.02]),.008,.007,CHR)
    champignon(f,A.table(-.72,-.24)[0],.022,LED['j'])
    for a,k in((1.32,LED['v']),(-1.12,ETI),(-1.26,ETI)):q,b=A.table(a,-.28);f.cyl(q,.020,.016,CHR,rx(-np.pi/2),16,.005);f.boite(q+A_([0,.02,0]),(.028,.012,.028),.005,k,n=12,q=5)
    z=.36;f.boite((0,.55,z+.06),(.46,.74,.30),.05,H('#d9a83c'))
    for i in range(8):
        for j in range(4):f.boite((-.175+i*.05,.66-j*.055,z-.093),(.030,.022,.008),.004,NOI)
    b=rx(-.20);boite_doc(f,A_([0,.965,z]),b,.48,.36,sb(pu,1.1),H('#3a4148'));o=A_([0,.965,z]);f.boite(o+b@A_([.02,.056,.0]),(.30,.014,.21),.007,H('#17191c'),b);f.boite(o+b@A_([.02,.0645,.0]),(.26,.005,.175),.002,H('#2c6f8f'),b);[f.boite(o+b@A_([.02+(.05-.05*i),.069,.045-.03*i]),(.10,.004,.012),.0015,(LED['w'],LED['v'],LED['j'])[i],b,8,5) for i in range(3)]
    f.cyl((-.245,.90,z+.05),.070,.060,H('#1c1f22'),ry(-np.pi/2),26,.015)
    g=F();g.tube((0,0,0),(0,.160,0),.013,.011,H('#2a2e31'));g.boite((0,.185,0),(.050,.062,.050),.023,H('#15181b'));ps=[('gaz',g,(-.292,.90,z+.05),ID)]
    g=F();[g.boite((0,.006+i*.013,0),(.076-i*.012,.016,.076-i*.012),.008,H('#1d2023'),n=14,q=5) for i in range(4)];g.tube((0,0,0),(0,.145,0),.010,.008,CHR);g.boite((0,.165,0),(.040,.062,.040),.018,ROU);ps.append(('frein',g,tuple(A.table(-.98,-.20)[0]),ID))
    sieges(f,0,-.62,ta);[f.boite((x,.16,.30),(.12,.03,.20),.012,H('#1d2023'),rx(-.45)) for x in(-.11,.11)];lampe_main(f,A_([-1.17,1.66,.62]),ry(-1.15));f.boite((1.225,1.50,.62),(.012,.17,.15),.006,ETI);[f.boite((1.214,1.545-i*.04,.62),(.006,.016,.10),.002,(NOI,ROU,ROU)[i],ID,8,5) for i in range(3)]
    I_=rx(-.62);ps=[('aig_v',ai(.106,LED['o']),tuple(v+vb@A_([0,0,-.006])),vb),('aig_p',ai(.056,LED['j']),tuple(pr+bb@A_([0,0,-.006])),bb),('aig_f',ai(.056,LED['o']),tuple(fr+bb@A_([0,0,-.006])),bb)]+ps+[('essuie',ess(.95),tuple(A_([-.30,1.92,1.22])+I_@A_([0,-.62,.05])),I_)]
    return f,(0,1.63,-.42),ps
# ---- la coque d'une locomotive : deux pare-brise presque droits, le conducteur a gauche
def coque_loco(f,mu,so,pl,cad,W,zf,inc,T,perf=None):
    I_=rx(-inc);f.boite((0,-.04,-.4),(W+.1,.10,3.2),.04,so);f.percee((0,1.84,zf),I_,W,1.50,T,mu,cad,.10);f.boite((0,.60,zf+.10),(W,1.24,.12),.05,sb(mu,.9))
    for s in(-1,1):
        f.percee((s*W/2,1.68,-.10),ry(np.pi/2),2.75,1.90,[(-.55,.10,.72,.80,.15),(.42,.10,.86,.84,.16)],mu,cad,.09);f.boite((s*(W/2-.02),.38,-.10),(.12,.95,2.8),.045,sb(mu,.88));f.boite((s*(W/2-.07),1.14,-.45),(.12,.06,1.4),.028,so);f.boite((s*(W/2-.04),1.50,zf-.10),(.18,2.1,.26),.08,mu,I_);f.tube((s*(W/2-.08),1.40,-1.18),(s*(W/2-.08),2.15,-1.18),.017,.017,CHR)
    f.boite((0,1.86,zf-.09),(.20,1.35,.14),.06,mu,I_)
    for i in range(7):a=(i-3)/3;f.boite((a*(W/2-.13),2.56-.16*a*a,-.30),(W/6.6,.05,2.6),.022,pl,rz(-a*.26))
    f.boite((0,2.50,-.35),(.40,.05,.26),.022,H('#fff3cf'));f.boite((0,2.44,zf-.12),(W,.20,.24),.08,pl)
    for s in(-1,1):f.boite((s*.66,2.24,zf-.20),(.86,.17,.022),.010,sb(so,1.15),rx(.30))
# ---------------------------------------------------------------- locomotives des annees 1965 a 1995 (BB 22200, CC 6500, BB 67000)
def loco70(g_):
    f=F();mu,pu,so,ta=[(H('#e2dac4'),H('#3d322d'),H('#54504a'),H('#6a4a52')),(H('#c3d0c8'),H('#39474d'),H('#4b5350'),H('#8a4a35'))][g_];W=2.76;x0=.52;cl=H('#e9f3f4');pl=H('#ece6d6')
    coque_loco(f,mu,so,pl,GOM,W,1.28,.16,[(-.68,.06,1.14,.92,.16),(.68,.06,1.14,.92,.16)])
    # tole perforee des parois
    for s in(-1,1):
        for i in range(9):
            for j in range(4):f.disque((s*(W/2-.062),.62+j*.09,-1.0+i*.10+(.05 if j%2 else 0)),.013,sb(mu,.62),ry(s*np.pi/2),8)
    fond(f,mu,pu,W,so);A=Arc(x0,-.30,.86,1.02);A.balayer(f,PROF(cas=.40),pu,-1.40,1.24,50);f.boite((0,1.262,1.18),(2.66,.05,.5),.022,sb(pu,.9));pk=sb(pu,1.30);gk=H('#8b959b')
    f.boite((1.31,.70,.20),(.12,.50,.50),.05,sb(pu,1.1))
    # le bureau de l'aide, a droite
    f.boite((-.90,.60,.92),(.86,1.10,.62),.07,sb(pu,.95));f.boite((-.90,1.165,.90),(.90,.05,.66),.022,sb(pu,1.2));feuille(f,A_([-.82,1.198,.78]),ry(.25)@rx(-np.pi/2));f.tube((-1.12,1.19,.98),(-1.12,1.36,.98),.045,.040,H('#b5533f'),16);f.boite((-.62,.80,.60),(.03,.10,.02),.008,CHR)
    q,b=plaque(f,A,.86,.50,.24,.28,pk);poussoirs(f,q+b@A_([0,.09,0]),b,4,1,.048,[LED['j'],ETI,LED['r'],ETI]);bascules(f,q+b@A_([0,.02,0]),b,5,.038);rond(f,q+b@A_([.055,-.075,0]),b,.024,LED['j']);rond(f,q+b@A_([-.055,-.075,0]),b,.024,H('#23282b'))
    q,b=plaque(f,A,.46,.50,.36,.28,pk);bb=b;f.boite(q+b@A_([.02,.085,-.004]),(.26,.055,.014),.006,H('#15181b'),b);poussoirs(f,q+b@A_([.02,.085,-.006]),b,6,1,.036,[H('#4a5157'),LED['r'],LED['v'],H('#4a5157')]);D_=[q+b@A_([x,-.040,-.012]) for x in(.118,0,-.118)]
    for o in D_:f.cadran(o,.053,b,NOI,cl,CHR);f.disque(o+b@A_([0,0,-.0035]),.022,H('#7cc4dc'),b,18)
    q,b=plaque(f,A,.06,.52,.24,.28,pk);f.boite(q+b@A_([0,.060,-.006]),(.20,.085,.020),.010,H('#15181b'),b);f.boite(q+b@A_([0,.060,-.018]),(.17,.030,.006),.003,H('#f1ead6'),b);[f.boite(q+b@A_([.075-.0168*i,.060,-.0225]),(.003,.020,.004),.001,NOI,b,8,5) for i in range(10)];f.boite(q+b@A_([.02,.074,-.024]),(.008,.024,.006),.003,LED['r'],b);rond(f,q+b@A_([.06,-.05,0]),b,.018,LED['o']);rond(f,q+b@A_([-.02,-.05,0]),b,.018,LED['w']);bascules(f,q+b@A_([0,-.105,0]),b,4,.040)
    q,b=plaque(f,A,-.32,.52,.25,.29,pk);v=q+b@A_([0,.015,-.014]);vb=b;f.cadran(v,.106,b,NOI,cl,CHR)
    q,b=plaque(f,A,-.68,.50,.22,.29,pk);[tranche(f,q+b@A_([.062-.062*i,.066-.132*j,-.006]),b,(.62,.35,.7,.5,.8,.42)[i+3*j]) for i in range(3) for j in range(2)];eti(f,q+b@A_([0,0,-.002]),b,.18,.010,LED['j'])
    q,b=plaque(f,A,-1.04,.50,.24,.31,gk);f.boite(q+b@A_([0,.115,-.004]),(.18,.045,.012),.005,H('#15181b'),b);poussoirs(f,q+b@A_([0,.030,0]),b,6,4,.026,[ETI,ETI,ETI,H('#3a4147')]);poussoirs(f,q+b@A_([-.02,-.085,0]),b,4,2,.034,[LED['j'],LED['r'],LED['j']]);rond(f,q+b@A_([.085,-.085,0]),b,.020,LED['r'])
    q,b=A.face(-1.29,.48,.02);combine(f,q,b)
    champignon(f,A.table(.96,-.22)[0],.034);levier(f,A.table(.70,-.17)[0],.12,inc=.08);champignon(f,A.table(-.52,-.20)[0],.022,LED['j'])
    for a,k in((-.66,LED['r']),(-.78,ETI),(1.06,LED['v'])):q,b=A.table(a,-.32);f.cyl(q,.020,.016,CHR,rx(-np.pi/2),16,.005);f.boite(q+A_([0,.02,0]),(.028,.012,.028),.005,k,n=12,q=5)
    q,b=A.table(-1.02,-.20);f.boite(q,(.19,.016,.20),.007,H('#23262a'),b);f.boite(q+A_([0,.012,0]),(.13,.010,.13),.005,H('#5c6469'),b)
    z=.36;f.boite((x0,.80,z),(.36,.22,.30),.05,sb(pu,.8));b=rx(-.16);boite_doc(f,A_([x0,.965,z]),b,.42,.34,sb(pu,1.15),sb(pu,1.5));g=F();U=np.linspace(0,2*np.pi,57);R_=[(.300*np.cos(u),0,.235*np.sin(u)) for u in U]
    g.chemin(R_,.0165,H('#1c1f22'),12);g.chemin([(x*.9,-.05,zz*.9) for x,_,zz in R_],.0095,CHR,8);[g.tube((.27*np.cos(u),-.05,.21*np.sin(u)),(.30*np.cos(u),0,.235*np.sin(u)),.009,.009,CHR,8) for u in(0,np.pi/2,np.pi,-np.pi/2)];ps=[('gaz',g,(x0,.950,z),b)]
    g=F();g.tube((0,0,0),(0,.05,0),.022,.020,CHR);g.tube((0,.05,0),(0,.075,-.135),.013,.011,CHR);g.boite((0,.080,-.160),(.044,.044,.060),.020,H('#5a3322'));ps.append(('frein',g,tuple(A.table(-1.02,-.20)[0]+[0,.015,0]),ID))
    sieges(f,x0,-.60,ta);sieges(f,-.80,-.60,ta);[f.boite((x0+x,.16,.34),(.12,.03,.20),.012,H('#1d2023'),rx(-.45)) for x in(-.11,.11)]
    f.boite((0,.62,1.62),(2.5,.55,.42),.18,(1,1,1,1));I_=rx(-.16)
    ps=[('aig_v',ai(.106,LED['o']),tuple(v+vb@A_([0,0,-.006])),vb),('aig_p',ai(.053,LED['w']),tuple(D_[0]+bb@A_([0,0,-.007])),bb),('aig_f',ai(.053,LED['w']),tuple(D_[2]+bb@A_([0,0,-.007])),bb)]+ps
    for x in(.68,-.68):ps.append(('essuie',ess(.72),(x+.28,1.40,1.42),I_))
    return f,(x0,1.66,-.40),ps
# ---------------------------------------------------------------- locomotives et autorails des annees 1925 a 1965 (BB 9004)
def loco50(g_):
    """0 : locomotive electrique verte ; 1 : autorail, bois et creme"""
    f=F();mu,pu,pn,so,ta,cad=[(H('#cfd3b4'),H('#6fa584'),H('#b4bfcb'),H('#4d4a44'),H('#7a4a35'),H('#5d8f72')),(H('#f0e3c4'),H('#a5633c'),H('#e6d3a8'),H('#6b4a34'),H('#a03c32'),H('#7a4a2c'))][g_];W=2.76;x0=.50;pl=H('#efe8d2')
    coque_loco(f,mu,so,pl,cad,W,1.24,.08,[(-.68,.06,1.10,.88,.14),(.68,.06,1.10,.88,.14)]);fond(f,mu,pu,W,so)
    for s in(-1,1):       # rivets
        for i in range(12):f.boite((s*(W/2-.062),.80,-1.3+i*.21),(.014,.022,.022),.007,sb(mu,.9),ID,8,5);f.boite((-1.25+i*.228,1.24,1.20),(.022,.022,.014),.007,sb(mu,.9),ID,8,5)
    # le meuble : caisson peint, dessus noir borde de laiton, planche inclinee
    f.boite((x0-.02,.46,.66),(1.56,.88,.60),.06,pu)
    for x in(.98,.30,-.12):f.boite((x,.48,.352),(.34 if x>.9 else .56 if x>0 else .30,.62,.02),.010,sb(pu,1.08))
    f.boite((x0-.02,.915,.60),(1.60,.045,.72),.020,NOI if g_==0 else H('#5a3521'));f.chemin([(x0-.80,.925,.255),(x0+.76,.925,.255)],.016,LAI,10)
    b=rx(.62);o=A_([x0-.02,1.075,.985]);f.boite(o+A_([0,-.02,.05]),(1.58,.40,.14),.05,pn,b);f.boite((x0-.02,1.275,1.17),(1.60,.06,.18),.028,sb(mu,.9))
    P_=lambda x,y,l=0:(o+A_([0,-.02,.05])+b@A_([x,y,-.071-l]))
    cl=H('#23282b');f.cadran(P_(.44,.0,.006),.115,b,CRE if g_ else NOI,cl if g_ else CRE,LAI if g_ else CHR);v=P_(.44,.0,.012)
    pr=P_(.66,.075,.006);fr=P_(.66,-.075,.006);f.cadran(pr,.060,b,NOI,CRE,CHR);f.cadran(fr,.060,b,NOI,CRE,CHR)
    for i in range(3):tranche(f,P_(.24-.085*i,.02,.004),b@rz(.0),(.6,.4,.75)[i]);eti(f,P_(.24-.085*i,.115,.0),b,.05,.018,H('#b0623f'))
    # deux rangees d'interrupteurs a boule et leur plaque gravee
    f.boite(P_(-.24,.0,.001),(.42,.29,.012),.012,sb(pn,1.08),b);f.boite(P_(-.24,.0,.008),(.34,.045,.008),.003,NOI,b);[f.boite(P_(-.09-.043*i,.0,.013),(.030,.006,.005),.0015,ETI,b,8,5) for i in range(8)]
    for i in range(6):
        for s in(-1,1):q=P_(-.115-.050*i,s*.085,.008);f.boite(q,(.020,.036,.008),.004,NOI,b,8,5);e=b@rx(.5 if (i+s)%3 else -.5)@A_([0,0,-.032]);f.tube(q,q+e,.0055,.0045,CHR,8);f.boite(q+e,(.017,.017,.017),.008,CHR,b,10,7)
    for x in(-.43,-.05):
        for y in(-.13,.13):vis(f,P_(x,y,.0075),b)
    for i,k in enumerate((LED['w'],H('#2b2f33'),LED['r'],H('#2b2f33'))):rond(f,P_(-.56,.125-.083*i,.002),b,.020,k);eti(f,P_(-.64,.125-.083*i,.0),b,.045,.016,H('#b0623f'))
    # le grand manometre sur son bras, le porte-horaire articule
    f.chemin([(1.20,1.10,1.06),(1.16,1.34,.98),(1.08,1.40,.86)],.022,pu,12);bg=ry(.45)@rx(.10);f.cyl((1.06,1.40,.86),.115,.06,pu,bg,28,.02);f.cadran(A_([1.06,1.40,.86])+bg@A_([0,0,-.022]),.098,bg,CRE,NOI,CHR);P=F();P.aiguille(.098,ROU);p=P.fin();R=bg@rz(2.2);f.m.add(p[0]@R.T+A_([1.06,1.40,.86])+bg@A_([0,0,-.030]),p[1]@R.T,p[2],p[3])
    f.cyl((-.48,1.26,1.06),.060,.07,CHR,rx(-np.pi/2),22,.015);f.tube((-.48,1.33,1.06),(-.46,1.42,1.00),.014,.014,CHR);bg=ry(-.35)@rx(.28);f.boite((-.46,1.56,.98),(.21,.29,.022),.010,CHR,bg);f.boite(A_([-.46,1.56,.98])+bg@A_([0,0,-.013]),(.18,.26,.006),.003,H('#fdf8ea'),bg);[f.boite(A_([-.46,1.56,.98])+bg@A_([.0,.10-.030*i,-.018]),(.14-(.04 if i%3==1 else 0),.009,.005),.0015,ROU if i==0 else H('#5b6670'),bg,8,5) for i in range(7)]
    # sur la table : manettes de laiton, bouchons, lampe
    for x,z,r in((.02,.42,.052),(-.16,.56,.036),(.14,.62,.036)):f.cyl((x,.935,z),r,.016,LAI,rx(-np.pi/2),24,.006);f.disque((x,.9525,z),r*.45,sb(LAI,.7),rx(np.pi/2),16)
    f.tube((-.08,.94,.38),(-.08,.965,.38),.024,.022,LAI);f.tube((-.08,.968,.38),(.05,.985,.30),.011,.010,LAI);f.boite((.06,.987,.294),(.03,.03,.04),.013,LAI)
    f.boite((1.02,.94,.42),(.17,.012,.12),.005,H('#fdf8ea'),ry(.2))
    # a gauche : le robinet de frein, ses tuyaux et ses brides
    for x,z,k in((1.21,.42,pu),(1.21,.16,pu)):
        f.tube((x,.02,z),(x,.98 if z>.3 else .80,z),.055,.048,k,18)
        for y in(.30,.62,.90 if z>.3 else .74):f.cyl((x,y,z),.080,.035,sb(k,1.12),rx(-np.pi/2),22,.012);[f.boite((x+.062*np.cos(u),y+.040,z+.062*np.sin(u)),(.018,.012,.018),.005,CHR,ID,8,5) for u in np.arange(6)*np.pi/3]
    f.boite((1.21,1.02,.42),(.12,.10,.12),.045,LAI);f.chemin([(1.21,.70,.42),(1.12,.72,.55),(1.12,1.0,.80)],.016,CUI,10);f.chemin([(1.25,.80,.16),(1.30,.98,.40),(1.30,1.05,1.0),(1.30,2.25,1.03)],.014,CUI,10);f.chemin([(-1.24,.05,1.0),(-1.24,1.2,1.02),(-1.24,2.2,1.05)],.026,pu,12);f.chemin([(-1.16,.05,1.0),(-1.16,1.1,1.02)],.018,CUI,10)
    f.boite((-.92,.42,.85),(.72,.80,.50),.05,sb(pu,.96));f.boite((-.92,.83,.84),(.76,.04,.54),.018,NOI if g_==0 else H('#5a3521'));f.boite((-.92,.46,.597),(.52,.46,.02),.010,sb(pu,1.08))
    for i in range(9):
        for j in range(5):f.disque((-1.10+i*.045,.36+j*.05,.585),.013,sb(pu,.55),ID,8)
    # le volant : un gros anneau peint a trois branches (cran de marche), le frein
    g=F();R_=.205;kv=H('#c3cad0') if g_==0 else H('#8a4a2c');g.anneau((0,.10,0),R_,.021,kv,rx(np.pi/2),44,12);g.cyl((0,.0,0),.115,.045,H('#1f2225'),rx(-np.pi/2),30,.015);g.cyl((0,.045,0),.045,.05,CHR if g_==0 else LAI,rx(-np.pi/2),22,.015)
    for a in(np.pi/2,np.pi*7/6,-np.pi/6):g.tube((0,.080,0),(R_*np.cos(a),.10,R_*np.sin(a)),.018,.014,kv);g.boite((R_*np.cos(a),.130,R_*np.sin(a)),(.022,.035,.022),.010,kv)
    ps=[('gaz',g,(x0+.10,.940,.52),ID)];g=F();g.tube((0,0,0),(0,.045,0),.026,.024,LAI);g.tube((0,.045,0),(-.03,.060,-.20),.014,.012,LAI);g.boite((-.035,.066,-.225),(.042,.042,.075),.020,H('#1d2023') if g_==0 else BOI);ps.append(('frein',g,(1.21,1.065,.42),ID))
    sieges(f,x0,-.60,ta);f.boite((0,.62,1.60),(2.5,.55,.42),.18,(1,1,1,1));lampe_main(f,A_([-1.22,1.10,.30]),ry(-1.3))
    ps=[('aig_v',ai(.115,ROU if g_ else LED['o']),tuple(v),b),('aig_p',ai(.060,LED['w']),tuple(pr+b@A_([0,0,-.006])),b),('aig_f',ai(.060,LED['w']),tuple(fr+b@A_([0,0,-.006])),b)]+ps
    for x in(.68,-.68):ps.append(('essuie',ess(.70),(x+.28,1.44,1.30),rx(-.08)))
    return f,(x0,1.64,-.42),ps

# ---------------------------------------------------------------- vapeur : ce qui manquait a l'abri (141 R, Pacific)
def volant_r(f,q,b,r,k=None,n=14):      # petit volant festonne d'un robinet
    k=k or H('#c0302a');f.anneau(q,r,r*.13,k,b,30,8);f.boite(q,(r*.42,r*.42,r*.30),r*.13,k,b,10,7)
    for i in range(n):u=i*2*np.pi/n;f.boite(q+b@A_([r*1.08*np.cos(u),r*1.08*np.sin(u),0]),(r*.24,r*.24,r*.24),r*.10,k,b,8,5)
    for i in range(4):u=i*np.pi/2+.4;f.tube(q,q+b@A_([r*np.cos(u),r*np.sin(u),0]),r*.085,r*.085,k,8)
def vapeur2():
    f,oe,ps=vapeur();a=ID;R=[(-.62,1.18,.45,.075),(-.80,1.02,.46,.085),(-.60,.92,.44,.070),(-.86,1.30,.47,.062),(.60,1.06,.45,.062),(.74,.82,.47,.055),(-.98,1.12,.46,.080),(-.98,.78,.46,.075)]
    for x,y,z,r in R:
        q=A_([x,y,z]);b=ry(-x*.25);volant_r(f,q,b,r);f.tube(q,q+b@A_([0,0,.13]),.012,.016,LAI,10);f.boite(q+b@A_([0,0,.13]),(.055,.065,.05),.020,LAI,b,12,7)
    # volants du plafond, au bout de leurs longues tiges
    for x,z,r in((-.62,-.20,.075),(-.38,.02,.085),(-.10,.05,.070),(.16,-.02,.080),(.95,.05,.060)):q=A_([x,2.44,z]);volant_r(f,q,rx(.35),r);f.tube(q,(x*.9,2.30,.60),.011,.011,sb(NOI,1.3),8)
    # batterie de manometres du mecanicien
    f.boite((.98,1.60,.60),(.62,.60,.05),.05,sb(NOI,1.25),ry(.18))
    for x,y,r,t_ in((1.12,1.78,.072,2.0),(1.20,1.60,.062,2.7),(1.02,1.46,.060,3.3),(1.20,1.42,.055,2.2)):
        b=ry(.18);q=A_([x,y,.545-(x-.98)*.17]);f.cadran(q,r,b,CRE,NOI,LAI);g=F();g.aiguille(r,ROU);p=g.fin();M_=b@rz(t_);f.m.add(p[0]@M_.T+q+b@A_([0,0,-.008]),p[1]@M_.T,p[2],p[3]);f.chemin([q+A_([0,-r-.005,.01]),q+A_([0,-r-.06,.02]),A_([x*.96,1.12,.58]),A_([x*.96,.60,.60])],.009,CUI,8)
    for x,y,r,t_ in((-.86,1.66,.085,2.4),(-.68,1.80,.060,3.0)):
        b=ry(-.15);q=A_([x,y,.545]);f.cadran(q,r,b,CRE,NOI,LAI);g=F();g.aiguille(r,ROU);p=g.fin();M_=b@rz(t_);f.m.add(p[0]@M_.T+q+b@A_([0,0,-.008]),p[1]@M_.T,p[2],p[3]);f.chemin([q+A_([0,-r-.005,.01]),q+A_([.03,-r-.10,.02]),A_([x+.06,1.20,.57])],.010,CUI,8)
    # boulons de la boite a feu, plaque de laiton, tablette et burette
    for i in range(9):
        for y in(1.22,1.98):f.boite((-.56+i*.14,y,.612),(.032,.032,.026),.012,sb(NOI,1.6),ID,10,7)
    f.boite((0,1.60,.606),(.26,.11,.014),.006,LAI);[f.boite((0,1.63-i*.028,.597),(.19-.05*(i%2),.010,.005),.002,NOI,ID,8,5) for i in range(3)]
    f.boite((-.02,1.30,.50),(.92,.030,.18),.013,sb(NOI,1.5));f.tube((.24,1.315,.50),(.24,1.39,.50),.040,.034,LAI,16);f.chemin([(.27,1.37,.50),(.34,1.42,.48),(.40,1.40,.47)],.007,LAI,8);f.tube((-.26,1.315,.50),(-.26,1.42,.50),.030,.030,H('#4f7f9a'),14)
    # pelle contre la soute, chiffon, lanterne
    f.tube((-1.02,.25,-1.0),(-.90,1.25,-1.15),.018,.016,BOI);f.boite((-1.04,.14,-.96),(.26,.30,.04),.018,CHR,rx(-.2));f.boite((-1.40,1.24,.30),(.10,.05,.16),.022,H('#b5533f'))
    q=A_([1.30,2.02,.70]);f.tube(q,q+A_([0,.15,0]),.055,.045,LAI,18);f.tube(q+A_([0,.03,0]),q+A_([0,.11,0]),.058,.055,H('#fff3cf'),18);f.anneau(q+A_([0,.20,0]),.040,.007,LAI)
    return f,oe,ps
