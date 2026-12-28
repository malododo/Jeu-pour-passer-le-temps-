# cabines.py sortie : l'interieur des trains, trams et bus, en vrai volume. Repere : avant +z, haut +y, gauche +x, plancher en y=0.
# chaque cabine : un decor fixe, et des pieces qui bougent (volant, aiguilles, manettes, portes, essuie-glaces), avec la place de l'oeil.
import numpy as np,json,sys,zlib
D=__file__.rsplit('/',1)[0];sys.path.insert(0,D+'/bat')
from pieces import M,hexa
from cuisson import range_
def H(h,a=0):return hexa(h)+(a,)
def sb(c,k):return tuple(min(1,max(0,v*k)) for v in c[:3])+(c[3],)
def rx(a):c,s=np.cos(a),np.sin(a);return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def ry(a):c,s=np.cos(a),np.sin(a);return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def rz(a):c,s=np.cos(a),np.sin(a);return np.array([[c,-s,0],[s,c,0],[0,0,1]])
ID=np.eye(3);A_=np.array
CUI=H('#c8874a');LAI=H('#d9ac3a');NOI=H('#23282b');CHR=H('#c9d1d4');CRE=H('#fbf4e0');ROU=H('#c4431f');BOI=H('#8a5a35');VIT=H('#a9cfdc');GOM=H('#33383a');VER=H('#3f8f5b');OR=H('#e2b04a')
class F:
    def __init__(s):s.m=M()
    def boite(s,o,d,r,k,b=ID,n=16,q=9):
        o,h=A_(o,'f8'),A_(d,'f8')/2;r=min(r,*h);u=np.arange(n+1)*2*np.pi/n;v=np.linspace(-np.pi/2,np.pi/2,q);V,U=np.meshgrid(v,u,indexing='ij');Q=np.stack([np.cos(V)*np.cos(U),np.sin(V),np.cos(V)*np.sin(U)],-1).reshape(-1,3)
        i=np.tile(np.arange(n+1)%n,q);sx=np.where(np.abs(Q[:,0])>1e-4,np.sign(Q[:,0]),np.where(i<n/2,1,-1));sy=np.where(np.abs(Q[:,1])>1e-4,np.sign(Q[:,1]),1);sz=np.where(np.abs(Q[:,2])>1e-4,np.sign(Q[:,2]),1)
        P=Q*r+np.c_[sx,sy,sz]*(h-r);T=[t for j in range(q-1) for e in range(n) for t in((j*(n+1)+e,j*(n+1)+e+1,(j+1)*(n+1)+e+1),(j*(n+1)+e,(j+1)*(n+1)+e+1,(j+1)*(n+1)+e))]
        # dessus et dessous, si la boite est large
        s.m.add(P@b.T+o,Q@b.T,k,T)
        for y,ny in((-h[1],-1),(h[1],1)):
            x,z=h[0]-r,h[2]-r
            if x>1e-3 or z>1e-3:s.m.add(A_([(-x,y,-z),(x,y,-z),(x,y,z),(-x,y,z)])@b.T+o,b@A_([0,ny,0]),k,[[0,1,2],[0,2,3]])
    def tube(s,a,b,ra,rb,k,n=12):
        a,b=A_(a,'f8'),A_(b,'f8');d=b-a;d/=np.linalg.norm(d);x=np.cross(d,(0,1,0) if abs(d[1])<.9 else(1,0,0));x/=np.linalg.norm(x);y=np.cross(d,x);u=np.arange(n+1)*2*np.pi/n;E=np.outer(np.cos(u),x)+np.outer(np.sin(u),y);P=[];N=[]
        for o,r,f,e in((a-d*ra,0,0,-1),(a-d*ra*.7,ra*.7,.7,-.7),(a,ra,1,0),(b,rb,1,0),(b+d*rb*.7,rb*.7,.7,.7),(b+d*rb,0,0,1)):P.append(o+E*r);N.append(E*f+d*e)
        s.m.add(np.vstack(P),np.vstack(N),k,[t for q in range(5) for i in range(n) for t in((q*(n+1)+i,(q+1)*(n+1)+i+1,q*(n+1)+i+1),(q*(n+1)+i,(q+1)*(n+1)+i,(q+1)*(n+1)+i+1))])
    def chemin(s,L,r,k,n=10):
        for a,b in zip(L[:-1],L[1:]):s.tube(a,b,r,r,k,n)
    def anneau(s,o,R,r,k,b=ID,n=36,q=10):
        u=np.arange(n+1)*2*np.pi/n;v=np.arange(q+1)*2*np.pi/q;U,V=np.meshgrid(u,v,indexing='ij');N=np.stack([np.cos(U)*np.cos(V),np.sin(U)*np.cos(V),np.sin(V)],-1).reshape(-1,3);C=np.stack([np.cos(U)*R,np.sin(U)*R,0*U],-1).reshape(-1,3)
        s.m.add((C+N*r)@b.T+A_(o),N@b.T,k,[t for i in range(n) for j in range(q) for t in((i*(q+1)+j,(i+1)*(q+1)+j+1,(i+1)*(q+1)+j),(i*(q+1)+j,i*(q+1)+j+1,(i+1)*(q+1)+j+1))])
    def disque(s,o,r,k,b=ID,n=32):
        u=np.arange(n)*2*np.pi/n;s.m.add(np.vstack([[0,0,0],np.c_[np.cos(u)*r,np.sin(u)*r,0*u]])@b.T+A_(o),b@A_([0,0,-1]),k,[[0,i+1,(i+1)%n+1] for i in range(n)])
    def cyl(s,o,r,l,k,b=ID,n=32,bo=.03):      # tambour couche le long de z local, bords ronds
        u=np.arange(n+1)*2*np.pi/n;E=np.c_[np.cos(u),np.sin(u),0*u];P=[];N=[]
        for z,q,f,e in((0,r-bo,.1,-1),(bo*.3,r-bo*.3,.7,-.7),(bo,r,1,0),(l-bo,r,1,0),(l-bo*.3,r-bo*.3,.7,.7),(l,r-bo,.1,1)):P.append(E*q+[0,0,z]);N.append(E*f+[0,0,e])
        s.m.add(np.vstack(P)@b.T+A_(o),np.vstack(N)@b.T,k,[t for q in range(5) for i in range(n) for t in((q*(n+1)+i,(q+1)*(n+1)+i+1,q*(n+1)+i+1),(q*(n+1)+i,(q+1)*(n+1)+i,(q+1)*(n+1)+i+1))]);s.disque(A_(o),r-bo,k,b,n);s.disque(A_(o)+b@A_([0,0,l]),r-bo,k,b@ry(np.pi),n)
    def percee(s,o,b,W,HH,T,k,kj,ep=.07,R=.16):
        """paroi W x HH, centree en o dans le plan local xy, percee de vitres aux coins ronds. T : [x, y, l, h, r]"""
        T=sorted(T);X=[-W/2]+[(T[i][0]+T[i][2]/2+T[i+1][0]-T[i+1][2]/2)/2 for i in range(len(T)-1)]+[W/2]
        def ro(x0,x1,y0,y1,r,n=6):
            o_=[]
            for cx,cy,t in((x1-r,y1-r,0),(x0+r,y1-r,1),(x0+r,y0+r,2),(x1-r,y0+r,3)):
                for q in np.linspace(0,np.pi/2,n+1):c,e=np.cos(t*np.pi/2+q),np.sin(t*np.pi/2+q);o_.append((cx+r*c,cy+r*e,c,e))
            return A_(o_)
        for i,(x,y,l,h,r) in enumerate(T):
            a=ro(X[i],X[i+1],-HH/2,HH/2,.004);c=ro(x-l/2,x+l/2,y-h/2,y+h/2,r);n=len(a);I=[t for j in range(n) for t in((j,(j+1)%n,n+(j+1)%n),(j,n+(j+1)%n,n+j))]
            for z,nz in((-ep/2,-1),(ep/2,1)):s.m.add(np.c_[np.vstack([a[:,:2],c[:,:2]]),np.full(2*n,z)]@b.T+A_(o),b@A_([0,0,nz]),k,I)
            # le joint arrondi autour de la vitre
            P=[];N=[]
            for d,z,u,w in((.035,-ep/2-.004,.2,-1),(.0,-ep/2-.012,-.6,-.8),(-.018,0,-1,0),(0,ep/2+.012,-.6,.8),(.035,ep/2+.004,.2,1)):P.append(np.c_[c[:,0]+c[:,2]*d,c[:,1]+c[:,3]*d,np.full(n,z)]);N.append(np.c_[c[:,2]*u,c[:,3]*u,np.full(n,w)])
            s.m.add(np.vstack(P)@b.T+A_(o),np.vstack(N)@b.T,kj,[t for e in range(4) for j in range(n) for t in((e*n+j,e*n+(j+1)%n,(e+1)*n+(j+1)%n),(e*n+j,(e+1)*n+(j+1)%n,(e+1)*n+j))])
    def cadran(s,o,r,b,fond,trait,bord,n=11):
        s.disque(A_(o)+b@A_([0,0,.004]),r*1.14,bord,b);s.anneau(o,r*1.06,r*.09,bord,b,28,8);s.disque(o,r,fond,b)
        for i in range(n):
            u=np.pi*1.2-np.pi*1.4*i/(n-1);e=A_([np.cos(u),np.sin(u),0]);l=r*(.20 if i%2==0 else .12);x=A_([-e[0],e[1],0]);p,q=x*(r*.90-l),x*r*.90;t=A_([-x[1],x[0],0])*r*.022
            s.m.add(A_([p-t,q-t,q+t,p+t])@b.T+A_(o)+b@A_([0,0,-.003]),b@A_([0,0,-1]),trait,[[0,1,2],[0,2,3]])
    def aiguille(s,r,k):s.boite((-r*.34,0,0),(r*.95,r*.075,.004),.002,k,n=8,q=5);s.disque((0,0,-.004),r*.13,k,n=16)
    def fin(s):P,N,C,I=s.m.fin();return P,N,C,I
def main(f,o,c,b=ID,sx=1):        # une main et sa manche
    p=H('#f0c9a0');f.boite(o,(.075,.095,.07),.03,p,b)
    for i in range(4):f.tube(A_(o)+b@A_([-.03+i*.021,.02,.02]),A_(o)+b@A_([-.03+i*.021,-.012,.055]),.0135,.0125,sb(p,.97))
def siege(f,x,z,k,h=.45,l=.46,do=.58):
    f.boite((x,h,z),(l,.13,.44),.055,k);f.boite((x,h+.36,z-.21),(l,do,.12),.055,k,rx(-.12));f.boite((x,h*.5,z),(.12,h,.24),.04,NOI);f.tube((x-l*.42,h+.36+do*.52,z-.25),(x+l*.42,h+.36+do*.52,z-.25),.022,.022,CHR)
def personne(j):
    f=F();rng=np.random.default_rng(j*7+3);pe=[H('#f0c9a0'),H('#e0ae82'),H('#b97f55'),H('#f5d6b4')][j%4];ha=[H('#3f6a8a'),H('#b5533f'),H('#5f8a5a'),H('#7a5a86'),H('#d9a441'),H('#4a4f57')][j%6];ch=[H('#4a2f20'),H('#2b2422'),H('#a8703a'),H('#8f8a84'),H('#6b3a22')][j%5]
    f.boite((0,.27,0),(.36,.50,.25),.11,ha);f.boite((0,-.02,.14),(.34,.15,.42),.07,sb(ha,.55))
    for s in(-1,1):f.tube((s*.19,.42,.0),(s*.17,.16,.20),.055,.045,ha);f.boite((s*.13,.13,.24),(.08,.07,.08),.034,pe)
    f.tube((0,.52,0),(0,.58,.01),.05,.05,pe);f.boite((0,.70,.015),(.215,.245,.225),.10,pe)
    f.boite((0,.765,-.025),(.245,.185,.235),.092,ch)
    if j%3==0:f.boite((0,.84,-.01),(.26,.07,.26),.034,sb(ha,.8));f.boite((0,.815,.0),(.36,.022,.36),.010,sb(ha,.8))
    if j%3==1:f.boite((0,.62,-.10),(.24,.26,.12),.055,ch)
    for s in(-1,1):f.boite((s*.045,.705,.126),(.022,.034,.012),.006,NOI)
    f.boite((0,.665,.128),(.03,.03,.03),.013,sb(pe,.94));return f
# ---------------------------------------------------------------- vapeur
def vapeur():
    f=F();v=H('#2f4a3f');t=H('#3b4442')
    f.boite((0,-.04,-.6),(2.9,.10,3.2),.04,BOI)
    for x in np.arange(-1.3,1.31,.26):f.boite((x,.012,-.6),(.235,.03,3.1),.012,sb(BOI,.92+.12*((int(x*10))%2)))
    # la face de la chaudiere : un grand rond noir borde de laiton
    f.cyl((0,1.42,.62),.92,.5,NOI,bo=.09);f.anneau((0,1.42,.63),.90,.035,LAI)
    for i in range(18):
        u=i*2*np.pi/18;f.boite((.80*np.cos(u),1.42+.80*np.sin(u),.615),(.05,.05,.03),.014,sb(NOI,1.7))
    f.boite((0,.45,.72),(1.45,.95,.45),.10,NOI)
    # la porte du foyer, entrouverte : on voit le feu
    f.disque((0,.92,.600),.30,H('#ffb43c'));f.disque((.02,.90,.597),.20,H('#ffe08a'));f.anneau((0,.92,.60),.31,.045,sb(NOI,1.5))
    for s in(-1,1):f.boite((s*.335,.92,.555),(.33,.60,.05),.024,sb(NOI,1.35),ry(s*.55));f.tube((s*.30,.80,.50),(s*.30,1.04,.50),.018,.018,LAI)
    f.boite((0,.60,.53),(.74,.06,.20),.028,sb(NOI,1.4))
    # tuyaux de cuivre, robinets et niveaux d'eau
    for s in(-1,1):
        f.chemin([(s*.62,2.02,.60),(s*.66,1.72,.55),(s*.66,1.20,.55),(s*.78,.95,.58),(s*.80,.25,.62)],.030,CUI)
        f.tube((s*.40,1.42,.555),(s*.40,1.86,.555),.022,.022,H('#d8f0f2'));f.tube((s*.40,1.42,.553),(s*.40,1.62,.553),.024,.024,H('#5aa7c4'))
        for y in(1.40,1.88):f.boite((s*.40,y,.56),(.085,.06,.08),.024,LAI);f.anneau((s*.50,y,.53),.042,.011,ROU,n=20,q=8);f.tube((s*.42,y,.55),(s*.50,y,.53),.012,.012,LAI)
    f.chemin([(-.95,2.30,.55),(-.30,2.34,.55),(.30,2.34,.55),(.95,2.30,.55)],.034,CUI);f.tube((0,2.34,.55),(0,2.18,.56),.028,.028,LAI)
    # la paroi avant et ses deux lunettes ; les cotes ouverts ; le toit bombe
    f.percee((0,1.62,1.02),ID,2.9,2.05,[(-1.05,.40,.66,.96,.22),(1.05,.40,.66,.96,.22)],v,LAI,.07)
    f.boite((0,.30,1.02),(2.9,.70,.09),.035,v);f.boite((0,-.04,.95),(2.9,.10,.4),.03,BOI)
    for s in(-1,1):
        f.boite((s*1.43,.62,-.05),(.08,1.12,2.1),.035,v);f.boite((s*1.43,1.19,-.05),(.15,.07,2.1),.032,BOI)
        for z in(.98,-1.05):f.boite((s*1.43,1.85,z),(.09,1.45,.12),.035,v)
        f.boite((s*1.40,2.50,-.05),(.10,.14,2.25),.045,v);f.boite((s*1.18,.52,-.92),(.42,.09,.42),.04,BOI);f.tube((s*1.18,.02,-.92),(s*1.18,.48,-.92),.03,.03,NOI)
    for i in range(9):
        a=(i-4)/4;x=a*1.42;y=2.72-.24*a*a;f.boite((x,y,-.05),(.40,.05,2.5),.022,sb(v,1.12),rz(-a*.33))
    # compteurs : pression au milieu, vitesse devant le mecanicien
    f.cadran((0,2.00,.545),.135,rx(0),CRE,NOI,LAI);f.cadran((.86,1.62,.52),.125,rx(-.1)@ry(.25),CRE,NOI,LAI);f.tube((.88,1.50,.60),(.86,1.60,.54),.02,.02,LAI);f.cadran((-.30,2.12,.55),.075,ID,CRE,NOI,LAI)
    # volant de changement de marche et frein
    f.tube((1.12,.02,.50),(1.12,.92,.42),.05,.04,NOI);f.anneau((1.05,.98,.36),.20,.022,ROU,rx(.5),32,10)
    for a in range(5):u=a*2*np.pi/5;q=rx(.5)@A_([np.cos(u)*.2,np.sin(u)*.2,0]);f.tube((1.05,.98,.36),A_([1.05,.98,.36])+q,.014,.012,LAI)
    f.tube((1.33,.02,.18),(1.33,1.05,.18),.035,.03,LAI)
    # devant : la chaudiere, ses cercles, le dome et la cheminee
    f.cyl((0,1.30,1.10),.86,5.4,H('#2b3532'),bo=.12)
    for z in(1.35,2.6,3.9,5.2):f.anneau((0,1.30,z),.865,.022,LAI,n=40,q=6)
    f.boite((0,2.26,2.6),(.56,.56,.62),.26,LAI);f.boite((0,2.24,3.95),(.50,.46,.56),.22,H('#2b3532'));f.tube((0,2.05,5.75),(0,2.72,5.75),.24,.20,NOI,20);f.anneau((0,2.78,5.75),.24,.05,LAI,rx(np.pi/2),28,8)
    for s in(-1,1):f.chemin([(s*.80,1.85,1.1),(s*.80,1.85,6.3)],.022,LAI);f.boite((s*1.18,.62,3.7),(.42,.07,5.2),.03,NOI)
    # derriere : le tender et son charbon
    f.boite((0,.75,-2.75),(2.7,1.4,.12),.05,v);rng=np.random.default_rng(4)
    for i in range(46):x,z=(rng.random(2)-.5)*[2.4,1.7];f.boite((x,1.25+.45*(1-abs(x)/1.3)*rng.random()+.1,-3.6+z),(.30,.24,.28),.085,sb(NOI,.8+.6*rng.random()),ry(rng.random()*3)@rx(rng.random()*2),8,6)
    # pieces mobiles
    g=F();g.tube((0,0,0),(0,-.46,-.03),.022,.018,CHR);g.boite((0,-.50,-.035),(.06,.15,.06),.028,ROU);g.disque((0,0,-.03),.05,LAI)
    b=F();b.tube((0,0,0),(-.26,.02,0),.022,.018,LAI);b.boite((-.30,.02,0),(.06,.055,.055),.026,BOI)
    return f,(.74,1.92,-1.02),[('aig_v',ai(.125),(.86,1.62,.505),rx(-.1)@ry(.25)),('aig_p',ai(.135),(0,2.0,.53),ID),('gaz',g,(.30,2.10,.52),ID),('frein',b,(1.33,1.09,.18),ID)]
def ai(r,k=ROU):g=F();g.aiguille(r,k);return g
# ---------------------------------------------------------------- autorails, locomotives et TGV
def rail(st):
    f=F();P={'autorail':(H('#efe2c2'),H('#8f4a38'),H('#6b4a34'),CRE,NOI),'diesel':(H('#cfd6c6'),H('#4f6a60'),H('#3b4442'),CRE,NOI),'elec':(H('#c9d3cf'),H('#3f5f6b'),H('#2f3a40'),NOI,CRE),'tgv':(H('#d9dcdd'),H('#39424c'),H('#2b3138'),NOI,CRE)}[st];mu,pu,so,fo,tr=P;T=st=='tgv';W=2.75
    f.boite((0,-.04,-.5),(W+.1,.10,3.0),.04,so)
    # face avant : pare-brise
    zf=1.18;inc=rx(-.62 if T else -.10)
    if T:f.percee((0,1.78,zf+.05),inc,W,1.35,[(0,.05,2.25,.98,.30)],mu,GOM,.10)
    else:f.percee((0,1.82,zf),inc,W,1.40,[(-.69,.06,1.18,.94,.20),(.69,.06,1.18,.94,.20)],mu,GOM,.09)
    f.boite((0,.60,zf+(.62 if T else .06)),(W,1.2,.12),.05,mu)
    # le pupitre en arc, avec son plan incline
    for x,a in((-.86,-.30),(0,0),(.86,.30)):
        f.boite((x,.93,.70-abs(x)*.12),(1.02,.12,.62),.055,pu,ry(a));f.boite((x,1.08,.90-abs(x)*.12),(1.0,.30,.10),.045,sb(pu,1.12),ry(a)@rx(.45));f.boite((x,.45,.78-abs(x)*.12),(.98,.90,.40),.06,sb(pu,.82),ry(a))
    if T:f.boite((0,1.03,1.45),(2.5,.10,1.1),.045,sb(pu,.8))
    b=rx(.45);e=.45
    for x,r in((.45,.125),(.16,.090),(-.06,.090)):f.cadran((x,1.115,.835-abs(x)*.05),r,b@ry(0),fo,tr,CHR if st!='autorail' else LAI)
    if T or st=='elec':      # ecrans
        for x in((-.42,-.80) if T else (-.46,)):f.boite((x,1.12,.83),(.36,.25,.05),.03,NOI,b);f.boite((x,1.12,.80),(.31,.20,.01),.004,H('#2f6d74'),b);[f.boite((x-.08+i*.08,1.09+.02*i,.79),(.045,.05+.04*i,.008),.003,[VER,OR,ROU][i],b) for i in range(3)]
    ky=[ROU,OR,VER,CRE,H('#4f86b0')]
    for i in range(8):f.boite((-1.02+i*.092,1.005,.60+(.02 if i%2 else 0)),(.045,.035,.045),.016,ky[i%5])
    for i in range(4):f.boite((.94+i*.07,1.0,.50),(.04,.035,.04),.015,ky[(i+2)%5])
    f.boite((-.62,1.12 if not T else 1.0,.56),(.10,.05,.18),.022,NOI);f.chemin([(-.95,1.0,.45),(-.97,1.2,.50),(-.90,1.30,.56)],.014,NOI);f.boite((-.88,1.31,.57),(.11,.05,.07),.022,NOI)
    # cotes : fenetres, accoudoirs, montants
    for s in(-1,1):
        f.percee((s*W/2,1.62,-.10),ry(np.pi/2),2.45,1.75,[(-.62,.16,.78,.82,.17),(.55,.16,1.02,.82,.17)],mu,GOM,.08);f.boite((s*(W/2-.02),.40,-.10),(.10,.95,2.5),.04,sb(mu,.88));f.boite((s*(W/2-.10),1.32,-.1),(.14,.05,1.9),.022,so)
        f.boite((s*(W/2-.05),1.78,zf-.12),(.16,1.42,.16),.06,mu,rx(-.62 if T else -.10));f.tube((s*(W/2-.09),1.45,-1.22),(s*(W/2-.09),2.1,-1.22),.018,.018,LAI if st=='autorail' else CHR)
    for s in(-1,1):f.boite((s*(W/2-.03),1.30,zf-.03),(.14,2.4,.34),.05,mu);f.boite((s*(W/2-.03),1.05,zf+.35),(.12,1.0,.7),.05,mu) if T else None
    if T:f.boite((0,2.38,.62),(W,.10,.60),.04,mu,rx(.35));f.boite((0,1.10,zf+.42),(W,.10,.55),.04,sb(pu,.8))
    # plafond bombe, plafonnier, pare-soleil
    for i in range(7):a=(i-3)/3;f.boite((a*1.22,2.56-.16*a*a,-.25),(.41,.05,2.8),.022,sb(mu,1.05),rz(-a*.26))
    f.boite((0,2.51,-.2),(.62,.05,.30),.022,H('#fff3cf'))
    for x in(-.62,.62):f.boite((x,2.33 if not T else 2.20,zf-.22 if not T else .72),(.86,.20,.03),.014,sb(so,1.1),rx(.35))
    # fond : cloison, porte et son hublot, siege
    f.percee((0,1.30,-1.42),ID,W,2.6,[(-.45,.42,.52,.72,.16)],sb(mu,.95),GOM,.08);f.boite((-.45,.66,-1.352),(.86,1.24,.045),.020,sb(pu,1.15));f.percee((-.45,1.72,-1.352),ID,.86,.90,[(0,0,.50,.70,.15)],sb(pu,1.15),GOM,.04);f.tube((-.14,1.0,-1.33),(-.14,1.14,-1.33),.016,.016,CHR)
    for s in(-1,1):f.boite((s*(W/2-.02),1.30,-1.37),(.16,2.6,.20),.06,sb(mu,.95))
    # la cloison derriere le siege : hublot sur le train, consignes, patere et casquette, extincteur, lanterne sur sa tablette
    f.boite((.40,1.86,-1.36),(.40,.52,.03),.014,BOI);f.boite((.40,1.86,-1.342),(.34,.46,.012),.005,H('#fbf4e0'))
    f.boite((.40,2.02,-1.334),(.24,.035,.006),.003,ROU);[f.boite((.40-(.02 if i%2 else 0),1.94-i*.055,-1.334),(.26-(.05 if i%2 else 0),.014,.006),.003,H('#4a5a56')) for i in range(6)]
    f.boite((.95,1.98,-1.34),(.46,.05,.05),.022,BOI)
    for x in(.80,.95,1.10):f.tube((x,1.97,-1.32),(x,1.99,-1.25),.012,.016,LAI)
    ve=H('#2f4a63');f.tube((.78,1.80,-1.27),(.78,1.42,-1.27),.085,.125,ve,18);[f.chemin([(.78+q*.05,1.86,-1.27),(.78+q*.135,1.74,-1.26),(.78+q*.165,1.45,-1.25)],.045,sb(ve,.9),12) for q in(-1,1)];f.anneau((.78,1.885,-1.26),.045,.020,sb(ve,1.25),rx(1.2),20,8);[f.boite((.78,1.78-i*.09,-1.27+.095+.010*i),(.026,.026,.016),.007,LAI) for i in range(4)]
    f.cyl((1.10,1.97,-1.27),.105,.075,H('#26384a'),n=24);f.boite((1.10,1.885,-1.20),(.17,.03,.10),.013,NOI);f.disque((1.10,1.975,-1.19),.022,LAI,ry(np.pi),16)
    f.boite((1.02,1.12,-1.27),(.52,.04,.22),.018,BOI);f.tube((1.14,1.15,-1.27),(1.14,1.30,-1.27),.065,.055,LAI);f.tube((1.14,1.20,-1.27),(1.14,1.27,-1.27),.069,.066,H('#fff3cf'));f.anneau((1.14,1.40,-1.27),.05,.008,LAI);f.tube((1.00,1.17,-1.27),(1.00,1.31,-1.27),.036,.036,VER);f.tube((1.00,1.34,-1.27),(1.00,1.37,-1.27),.024,.024,CHR)
    f.tube((.30,.62,-1.28),(.30,.98,-1.28),.075,.075,ROU);f.tube((.30,1.04,-1.28),(.30,1.08,-1.28),.03,.03,NOI);f.boite((.30,1.10,-1.24),(.05,.03,.14),.013,NOI);f.boite((.30,.80,-1.20),(.10,.14,.012),.005,CRE)
    siege(f,.45,-.22,sb(pu,1.2),.52,.54,.70)
    if T:    # le nez
        f.boite((0,.74,3.1),(2.3,.70,3.2),.34,(1,1,1,1),rx(.13));f.boite((0,1.05,2.6),(.9,.12,2.0),.05,(.9,.9,.9,1),rx(.14))
    else:
        f.boite((0,.62,zf+.30),(2.5,.55,.42),.18,(1,1,1,1));
        for s in(-1,1):f.boite((s*1.15,.93,zf+.52),(.24,.20,.12),.06,LAI if st=='autorail' else CHR)
    ps=[('aig_v',ai(.125,H('#e8703a')),(.45,1.127,.812),b),('aig_p',ai(.090,H('#e2b04a')),(.16,1.127,.814),b),('aig_f',ai(.090,ROU),(-.06,1.127,.814),b)]
    for n,x,k in(('gaz',.02,VER),('frein',.94,ROU)):
        g=F();g.tube((0,0,0),(0,.17,0),.018,.016,CHR);g.boite((0,.21,0),(.13,.055,.06),.026,k);g.boite((0,0,0),(.10,.03,.18),.013,NOI);ps.append((n,g,(x,1.0,.50),ID))
    for x in((.10,) if T else (.69,-.69)):ps.append(('essuie',ess(.62),(x+.26,1.27 if not T else 1.36,zf-.02 if not T else .92),inc))
    return f,(.45,1.72 if not T else 1.68,-.30),ps
def ess(l):g=F();g.tube((0,0,0),(-l*.70,l*.05,0),.011,.008,NOI);g.boite((-l*.66,l*.055,.012),(l*.95,.02,.02),.008,NOI,rz(-.05));return g
# ---------------------------------------------------------------- bus : quatre epoques
def bus(ep):
    f=F();mu,pu,so,vo,si,me,fo,tr=[(H('#e6d2a4'),H('#7a4a2c'),H('#6b4a34'),H('#5a3a24'),H('#8f4a38'),LAI,CRE,NOI),(H('#efe6cc'),H('#5f8f86'),H('#5a4a3c'),H('#f0e8d2'),H('#a8553f'),CHR,CRE,NOI),(H('#e2dccb'),H('#4a4f50'),H('#4a4744'),NOI,H('#d9752f'),CHR,NOI,CRE),(H('#e4e7e8'),H('#2f3840'),H('#5c6266'),NOI,H('#2f6fa8'),CHR,NOI,CRE)][ep]
    W=2.42;zf=1.45;hp=2.28;car=(1,1,1,1);ex=.60
    f.boite((0,-.04,-3.2),(W+.05,.10,9.4),.04,so)
    for i in range(9):f.boite((0,.014,.9-i*1.0),(.62,.012,.90),.006,sb(so,1.18))
    # pare-brise
    ic=rx(-[0,.12,.10,.20][ep])
    if ep<2:f.percee((0,1.50,zf),ic,W,1.56,[(-.57,.10,.98,.96,.16 if ep else .10),(.57,.10,.98,.96,.16 if ep else .10)],mu if ep==0 else car,GOM if ep else LAI,.09)
    else:f.percee((0,1.44,zf),ic,W,1.72,[(0,.10,2.14,1.28,.20 if ep==2 else .28)],car,GOM,.09)
    f.boite((0,.36,zf+.03),(W,.80,.12),.05,car);f.boite((0,.55,zf+.16),(W-.1,.22,.18),.08,car)
    if ep==0:       # capot long, radiateur de laiton
        f.boite((0,.72,zf+.75),(1.02,.62,1.3),.18,car);f.boite((0,.74,zf+1.42),(.86,.72,.10),.045,LAI)
        for s in(-1,1):f.boite((s*.72,1.0,zf+.55),(.20,.26,.20),.09,LAI)
    # tableau de bord : large devant le conducteur
    f.boite((0,.86,zf-.22),(W-.12,.22,.42),.09,pu);f.boite((ex,.98,zf-.40),(.86,.24,.34),.10,sb(pu,.88));f.boite((0,.45,zf-.16),(W-.12,.70,.24),.07,sb(pu,.8))
    b=rx(.40)
    for x,r in((ex,.105),(ex-.24,.066),(ex+.24,.066)):f.cadran((x,1.055,zf-.585),r,b,fo,tr,me)
    ky=[ROU,OR,VER,CRE,H('#4f86b0')]
    for i in range(6):f.boite((-.02-i*.085,.995,zf-.40),(.045,.04,.045),.016,ky[i%5])
    if ep==3:f.boite((-.02,1.10,zf-.36),(.34,.24,.04),.03,NOI,rx(.3));f.boite((-.02,1.10,zf-.385),(.29,.19,.01),.004,H('#2f6d74'),rx(.3))
    # caisse a billets, levier, frein a main
    f.boite((-.10,.62,.55),(.34,.62,.34),.07,sb(pu,1.1));f.boite((-.10,.95,.55),(.36,.06,.36),.028,me);f.boite((-.10,.99,.50),(.20,.03,.10),.012,NOI)
    f.tube((.18,.02,.32),(.16,.72,.22),.018,.015,me);f.boite((.16,.75,.22),(.07,.07,.07),.034,NOI);f.tube((1.02,.02,.20),(1.02,.62,.10),.018,.018,me);f.boite((1.02,.66,.09),(.05,.13,.05),.024,ROU)
    # colonne de direction, pedales
    f.tube((ex,.10,zf-.35),(ex,.92,.72),.055,.045,NOI)
    for x in(ex-.16,ex+.02,ex+.18):f.boite((x,.12,zf-.42),(.10,.15,.04),.018,NOI,rx(-.5))
    # la vitre du conducteur, puis les fenetres des voyageurs des deux cotes
    f.percee((W/2,1.48,.56),ry(np.pi/2),1.80,1.60,[(-.06,.12,1.40,.92,.18)],mu,GOM,.08);f.boite((W/2,.34,.62),(.10,.72,1.66),.04,mu)
    zs=[-1.02-i*1.46 for i in range(5)]
    for s in(-1,1):
        Z=zs
        for z in Z:f.percee((s*W/2,1.48,z),ry(np.pi/2),1.46,1.60,[(0,.12,1.20,.86,.20 if ep else .12)],mu,GOM if ep else BOI,.08)
        f.boite((s*W/2,.34,-3.95),(.10,.72,7.4),.04,mu);f.boite((s*(W/2-.05),1.12,-3.95),(.06,.05,7.3),.022,me)
    f.boite((-W/2,1.42,1.36),(.10,1.75,.12),.045,mu);f.boite((-W/2,1.42,-.28),(.10,1.75,.10),.045,mu);f.boite((-W/2,2.20,.54),(.12,.20,1.66),.05,mu)
    f.percee((0,1.42,-7.62),ID,W,1.76,[(0,.16,1.7,.80,.22)],mu,GOM,.09);f.boite((0,.30,-7.62),(W,.66,.12),.05,mu)
    # plafond bombe, bandeaux, lumieres, barres et poignees
    for i in range(7):a=(i-3)/3;f.boite((a*1.05,hp+.13-.15*a*a,-3.1),(.355,.05,9.2),.022,sb(mu,1.04),rz(-a*.28))
    for z in(-.6,-2.6,-4.6,-6.6):f.boite((0,hp+.09,z),(.34,.05,.60 if ep>1 else .24),.022,H('#fff3cf'))
    f.boite((0,2.23,zf-.10),(W-.1,.24,.16),.06,mu);f.boite((ex,2.10,zf-.24),(.90,.20,.025),.011,sb(so,1.2),rx(.35))
    for s in(-1,1):
        f.tube((s*.46,2.10,-.5),(s*.46,2.10,-7.3),.018,.018,me)
        for i,z in enumerate((-.62,-2.4,-4.2,-6.0)):f.tube((s*.40,.02,z),(s*.40,2.20,z),.020,.020,me if ep<3 else OR)
        for z in np.arange(-1.2,-7,-.75):f.tube((s*.46,2.08,z),(s*.46,1.92,z),.008,.008,sb(so,.8));f.anneau((s*.46,1.86,z),.055,.013,CRE,ry(np.pi/2),18,7)
    # cloison derriere le conducteur
    f.boite((ex,.62,-.58),(1.12,1.2,.06),.028,sb(pu,1.1));f.tube((ex-.52,.02,-.58),(ex-.52,2.2,-.58),.022,.022,me);f.tube((ex-.52,1.28,-.58),(ex+.55,1.28,-.58),.018,.018,me)
    siege(f,ex,-.12,sb(si,.9),.50,.52,.66)
    pl=[]
    for i in range(7):
        z=-1.35-i*.86
        for s in(-1,1):
            f.boite((s*.80,.42,z),(.74,.13,.44),.055,si);f.boite((s*.80,.76,z-.22),(.74,.58,.11),.05,si,rx(-.10));f.boite((s*.80,.20,z),(.10,.36,.30),.035,NOI);f.tube((s*.46,1.08,z-.26),(s*1.12,1.08,z-.26),.020,.020,me)
            for k in(.60,1.0):pl.append((round(s*k,2),.49,round(z,2)))
    # retroviseurs dehors et au-dessus de la tete
    for s in(-1,1):f.chemin([(s*W/2,1.95,zf),(s*(W/2+.26),1.98,zf+.12),(s*(W/2+.26),1.86,zf+.12)],.014,NOI);f.boite((s*(W/2+.26),1.62,zf+.12),(.20,.44,.09),.040,NOI,ry(s*.45));f.boite((s*(W/2+.26)-s*.02,1.62,zf+.073),(.165,.39,.012),.005,VIT,ry(s*.45))
    f.boite((.05,2.02,zf-.22),(.42,.14,.05),.024,NOI,rx(.12)@ry(-.22));f.boite((.05,2.02,zf-.25),(.38,.11,.01),.004,VIT,rx(.12)@ry(-.22))
    # volant, portes, essuie-glaces
    R=.255 if ep else .24;v=F();v.anneau((0,0,0),R,.019 if ep>1 else .015,vo);v.boite((0,0,.0),(.13,.13,.06),.03,sb(vo,.9) if ep!=1 else CHR);v.disque((0,0,-.034),.03,me)
    for a in((np.pi/2,np.pi*7/6,-np.pi/6) if ep<2 else (0,np.pi,-np.pi/2)):v.tube((0,0,.015),(np.cos(a)*R*.97,np.sin(a)*R*.97,0),.017,.012,me if ep<2 else vo)
    pi=rx(.92 if ep else .60);ps=[('volant',v,(ex,1.02,.62),pi),('aig_v',ai(.105,H('#e8703a')),(ex,1.066,zf-.607),b),('aig_p',ai(.066,OR),(ex-.24,1.066,zf-.607),b)]
    for i,z in enumerate((1.30,-.22)):       # deux battants qui se replient dehors
        s=-1 if i==0 else 1;g=F();g.percee((0,1.12,s*.375),ry(np.pi/2),.74,2.06,[(0,.30,.52,1.18,.13)],car if ep else mu,GOM if ep else LAI,.05);g.tube((.05,.95,s*.62),(.05,1.35,s*.62),.015,.015,me);ps.append(('porte%d'%i,g,(-W/2,.0,z),ID))
    for x in((.86,-.34) if ep<2 else (1.0,.0)):ps.append(('essuie',ess(.60 if ep<2 else .82),(x,1.02 if ep<2 else .86,zf-.05),ic))
    return f,(ex,1.50,-.02),ps,pl
# ---------------------------------------------------------------- tramways
def tram(ep):
    f=F();mu,pu,so,si,me,fo,tr=[(H('#e6cf9c'),H('#7a4a2c'),H('#6b4a34'),BOI,LAI,CRE,NOI),(H('#e9e4d2'),H('#4f6a60'),H('#4a4744'),H('#a8553f'),CHR,CRE,NOI),(H('#e4e7e8'),H('#2f3840'),H('#5c6266'),H('#2f6fa8'),CHR,NOI,CRE)][ep]
    f2,oe,ps,pl=bus([0,1,3][ep]);W=2.42;zf=1.45
    f=F();car=(1,1,1,1)
    f.boite((0,-.04,-3.2),(W+.05,.10,9.4),.04,so)
    if ep<2:f.percee((0,1.62,zf),ID,W,1.36,[(-.80,.06,.68,.92,.13),(0,.06,.80,.92,.13),(.80,.06,.68,.92,.13)],mu if ep==0 else car,LAI if ep==0 else GOM,.09)
    else:f.percee((0,1.52,zf),rx(-.24),W,1.62,[(0,.08,2.14,1.24,.30)],car,GOM,.09)
    f.boite((0,.48,zf+.03),(W,.96,.12),.05,car);f.boite((0,.55,zf+.14),(W-.2,.20,.14),.06,LAI if ep==0 else sb(CHR,.9));f.boite((0,1.02,zf+.18),(.24,.24,.16),.09,me)
    # le combinateur : une colonne de laiton et sa manivelle ; le frein a vis
    ps=[]
    if ep<2:
        f.cyl((.34,.02,.98),.17,1.02,pu,rx(-np.pi/2),28,.05);f.cyl((.34,1.04,.98),.19,.05,me,rx(-np.pi/2),28,.02)
        for i in range(7):u=np.pi*.15+i*.32;f.boite((.34+.145*np.cos(u),1.095,.98+.145*np.sin(u)),(.018,.012,.018),.005,NOI)
        f.tube((-.42,.02,.95),(-.42,1.0,.95),.045,.035,NOI)
        g=F();g.cyl((0,0,0),.045,.06,me,rx(-np.pi/2),20,.015);g.tube((0,.05,0),(0,.06,-.24),.020,.016,me);g.tube((0,.06,-.24),(0,.16,-.24),.022,.026,BOI);ps.append(('gaz',g,(.34,1.10,.98),ID))
        g=F();g.anneau((0,0,0),.20,.018,me,rx(np.pi/2),32,9);[g.tube((0,0,0),(np.cos(a)*.2,0,np.sin(a)*.2),.013,.011,me) for a in(0,2.09,4.19)];g.tube((0,0,-.2),(0,.11,-.2),.020,.024,BOI);ps.append(('frein',g,(-.42,1.05,.95),ID))
        f.boite((0,1.06,1.30),(1.5,.12,.22),.05,pu);b=rx(.35);f.cadran((0,1.24,1.26),.10,b,fo,tr,me);f.cadran((-.26,1.22,1.27),.065,b,fo,tr,me);ps+=[('aig_v',ai(.10),(0,1.248,1.243),b),('aig_p',ai(.065,OR),(-.26,1.228,1.253),b)];oe=(0,1.72,.10)
        f.chemin([(.95,2.2,.9),(.95,1.95,.9)],.008,sb(BOI,1.2));f.boite((.95,1.92,.9),(.05,.07,.05),.022,ROU)
    else:
        for x,a in((-.70,-.30),(0,0),(.70,.30)):f.boite((x,.93,1.02-abs(x)*.12),(.86,.12,.50),.05,pu,ry(a));f.boite((x,.48,1.10-abs(x)*.12),(.84,.86,.34),.06,sb(pu,.85),ry(a))
        b=rx(.45);f.boite((0,1.10,1.12),(.62,.30,.10),.045,sb(pu,1.15),b);f.cadran((0,1.115,1.055),.10,b,fo,tr,me);f.boite((-.40,1.10,1.06),(.30,.22,.04),.028,NOI,b);f.boite((-.40,1.10,1.035),(.25,.17,.01),.004,H('#2f6d74'),b);f.cadran((.30,1.11,1.055),.065,b,fo,tr,me)
        ps+=[('aig_v',ai(.10,H('#e8703a')),(0,1.125,1.034),b),('aig_p',ai(.065,OR),(.30,1.12,1.034),b)]
        for n,x,k in(('gaz',-.52,VER),('frein',.52,ROU)):g=F();g.tube((0,0,0),(0,.15,0),.018,.016,CHR);g.boite((0,.18,0),(.06,.06,.12),.026,k);ps.append((n,g,(x,.99,.86),ID))
        oe=(0,1.55,.0);siege(f,0,-.12,si,.52,.52,.66)
    # la salle : la meme que celle des bus, sans la place du chauffeur
    zs=[.05-i*1.46 for i in range(5)]
    for s in(-1,1):
        for z in zs[1:] if s<0 else zs:f.percee((s*W/2,1.48,z-.72 if s<0 else z-.0),ry(np.pi/2),1.46,1.60,[(0,.12,1.20,.90,.20 if ep else .12)],mu,GOM if ep else BOI,.08)
        f.boite((s*W/2,.34,-3.05),(.10,.76,9.1),.04,mu);f.percee((s*W/2,1.48,-.32),ry(np.pi/2),2.2,1.60,[(-.52,.12,.80,.90,.18),(.52,.12,.80,.90,.18)],mu,GOM if ep else BOI,.08) if s<0 else None;f.boite((s*(W/2-.05),1.12,-3.6),(.06,.05,7.3),.022,me);f.boite((s*W/2,1.48,1.10),(.10,1.62,.66),.045,mu)
        f.tube((s*.46,2.10,-1.0),(s*.46,2.10,-7.3),.018,.018,me)
        for z in(-1.3,-3.1,-4.9,-6.5):f.tube((s*.40,.02,z),(s*.40,2.20,z),.020,.020,me)
        for z in np.arange(-1.6,-7,-.75):f.tube((s*.46,2.08,z),(s*.46,1.92,z),.008,.008,sb(so,.8));f.anneau((s*.46,1.86,z),.055,.013,CRE,ry(np.pi/2),18,7)
    f.percee((0,1.42,-7.62),ID,W,1.76,[(0,.16,1.7,.80,.22)],mu,GOM,.09);f.boite((0,.30,-7.62),(W,.66,.12),.05,mu)
    for i in range(7):a=(i-3)/3;f.boite((a*1.05,2.41-.15*a*a,-3.1),(.355,.05,9.2),.022,sb(mu,1.04),rz(-a*.28))
    for z in(-.6,-2.6,-4.6,-6.6):f.boite((0,2.37,z),(.34,.05,.24 if ep==0 else .6),.022,H('#fff3cf'))
    f.boite((0,2.27,zf-.08),(W-.05,.24,.16),.06,mu);pl=[]
    f.percee((0,1.62,-1.02),ID,W,1.36,[(-.80,.06,.68,.92,.13),(0,.30,.70,.40,.10),(.80,.06,.68,.92,.13)],mu,me,.06) if ep==0 else None
    for i in range(6):
        z=-2.2-i*.86
        for s in(-1,1):
            f.boite((s*.80,.42,z),(.74,.13,.44),.055,si);f.boite((s*.80,.76,z-.22),(.74,.58,.11),.05,si,rx(-.10));f.boite((s*.80,.20,z),(.10,.36,.30),.035,NOI);f.tube((s*.46,1.08,z-.26),(s*1.12,1.08,z-.26),.020,.020,me)
            for k in(.60,1.0):pl.append((round(s*k,2),.49,round(z,2)))
    for x in((.36,) if ep<2 else (.45,)):ps.append(('essuie',ess(.5 if ep<2 else .8),(x,1.24 if ep<2 else 1.0,zf-.06),ID if ep<2 else rx(-.24)))
    return f,oe,ps,pl
exec(compile(open(D+'/postes.py').read(),'postes.py','exec'))
TOUT={'vapeur':vapeur2,'autorail':lambda:loco50(1),'diesel':lambda:loco70(1),'elec':lambda:loco50(0),'elec2':lambda:loco70(0),'regio':regio,'tgv':lambda:tgv(0),'tgv2':lambda:tgv(1),**{'bus%d'%i:(lambda i=i:bus(i)) for i in range(4)},**{'tram%d'%i:(lambda i=i:tram(i)) for i in range(3)}}
if __name__=='__main__':
    O=sys.argv[1];B=open(O+'/cabines.bin','wb');off=0;J={'cabines':{},'gens':[]}
    def ecrire(f):
        global off
        # un modele ne depasse pas 65 535 points : on coupe en deux si besoin
        P,N,C,I=f.fin();o=[];M_=60000;parts=[I]
        while any(len(np.unique(q))>M_ for q in parts):parts=[z for q in parts for z in np.array_split(q,2)]
        for q in parts:
            u,r=np.unique(q,return_inverse=True);z,e=range_(P[u],N[u],C[u],r.reshape(-1,3));B.write(z);o.append([off,len(z),*[round(v,4) if isinstance(v,float) else v for v in e]]);off+=len(z)
        return o
    seul=sys.argv[2:] or list(TOUT)
    for n in seul:
        f,oe,ps,*pl=TOUT[n]();J['cabines'][n]={'fixe':ecrire(f),'oeil':oe,'places':pl[0] if pl else [],'pieces':[[q,ecrire(g),[round(float(v),4) for v in o],[round(float(v),5) for v in np.asarray(b).ravel()]] for q,g,o,b in ps]};print(n,sum(e[4] for e in J['cabines'][n]['fixe'])//3,'triangles',len(ps),'pieces')
    J['gens']=[ecrire(personne(i)) for i in range(12)];json.dump(J,open(O+'/cabines.json','w'),separators=(',',':'));print('Mo',off/1e6)
