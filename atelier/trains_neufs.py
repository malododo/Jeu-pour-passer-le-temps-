# trains_neufs.py dossier : tous les trains redessines, vapeurs (vapeurs_neuves.py), electriques, diesels, autorails, TGV. En metres vrais puis ramenes a l'echelle du jeu.
# A lancer apres rames_neuves.py et avant autos_neuves.py. Ajoute les formes a neufs.mp4 : leurs roues et leurs bielles tournent deja. L'avant regarde vers x+, le rail est a y = 0.
import numpy as np,json,sys,os,zlib
D=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[D,D+'/bat']
import rames_neuves as rn,vapeurs_neuves as vn
from pieces import FIN,galet;import mobilier as mo
from cuisson import oct
from mobiles import mobiles
from autos_neuves import loft,h_,sb,PEINT,NOIR,VIT,PHA,ROUG,CHR
from bateaux_neufs import M,LAI,FER,NOI
from rames_neuves import Caisse,feuille,vitre,bogie,panto,ACI,SOM
from vapeurs_neuves import ECH,tampons,lanterne,toit
pi=np.pi
def rame(m,nx,q):
    n=q.get('n',1);T_=2*q['X'];q.setdefault('jeu',.6);PR=q.get('prop',[1]*n);L=(T_-q['jeu']*(n-1));L=[L*p/sum(PR) for p in PR];x=q['X'];d=q.get('nezc');un=q.get('sens')
    for i in range(n):
        x0=x-L[i];av,ar=i==0,i==n-1 and not un;s={**q,**q.get('v%d'%i,{})}
        c=rn.caisse(m,nx,s,x0,x,av,ar,i,n if not un else n)
        if d:      # le bout d'une autre couleur
            y0,y1,co=d;l=q.get('nezl',.35)
            for sx,ok in((1,av),(-1,ar)):
                if ok:
                    xe=x if sx>0 else x0;ca=Caisse(xe-(l+1.0 if sx>0 else 0),xe+(l+1.0 if sx<0 else 0),q['W']/2,q['nez'] if sx>0 else None,q['nez'] if sx<0 else None,(14 if q['nez'][0]>4.5 else 8) if nx else 5 if q['nez'][0]>4.5 else 2,c.yn)
                    ca.anneau(m,[(.016 if nx else .04,y) for y in np.linspace(y0,y1,9 if nx else 6)],h_(co),lambda a:(a[0]-xe)*sx>-l-1.0+.02 and a[2]*sx>-.5)
        x=x0-q['jeu']
    if q.get('tampon',1):tampons(m,q['X']-.10,1,nx,q.get('yt',1.05));un or tampons(m,-q['X']+.10,-1,nx,q.get('yt',1.05))
    if q.get('trav'):
        for sx in((1,) if un else (1,-1)):galet(m,*sorted((sx*(q['X']-.35),sx*(q['X']+.05))),.80,1.25,-1.22,1.22,h_(q['trav']),.12,4 if nx else 1)
    if q.get('soc'):      # le bas du nez, sous la caisse
        for sx in((1,) if un else (1,-1)):xe=sx*q['X'];z=q['W']*(.40 if un else .44);galet(m,*sorted((xe-sx*(3.2 if un else 2.2),xe-sx*(.30 if un else .12))),.24,q.get('y0',1)+.03,-z,z,h_(q['soc']),1.1 if un else .8,6 if nx else 2)
    q.get('plus') and q['plus'](m,nx,q)
def capots(m,nx,q):
    """locomotive a capots : une cabine et de longs nez plus bas"""
    X=q['X'];w=q.get('W',2.9)/2;c1=h_(q['c1']) if q['c1']!='L' else PEINT;c2=h_(q['c2']) if q['c2']!='L' else PEINT;cb=h_(q.get('cb','#f0e6c8'));yp=q.get('yp',1.38);cf=h_(q.get('cf','#2e3136'))
    galet(m,-X,X,yp-.30,yp,-w,w,cf,.35,5 if nx else 2);nx and [m.barre((-X+.3,yp-.15,s*(w+.012)),(X-.3,yp-.15,s*(w+.012)),.035,cb,4) for s in(-1,1)]
    for x0,x1,h,wc in q['cap']:
        sx=1 if x1>q['cab'][1]-.05 else -1;xe=x1 if sx>0 else x0;xi=x0 if sx>0 else x1;S=[(xe,wc*.80,yp-.02,h-.28,.5),(xe-sx*.07,wc*.93,yp-.02,h-.10,.42),(xe-sx*.22,wc,yp-.02,h-.02,.38),(xe-sx*.45,wc,yp-.02,h,.36),(xi,wc,yp-.02,h,.36)];S=S if sx<0 else S[::-1];loft(m,S,c1,6 if nx else 2);a,b=sorted((xi+sx*.25,xe-sx*.55))
        for s in(-1,1):
            k=max(1,int((b-a)/1.15)) if nx else 1;l=(b-a)/k
            m.quad((a-.1,yp+.16,s*(wc+.006)),(b+.05,yp+.16,s*(wc+.006)),(b+.05,yp+.27,s*(wc+.006)),(a-.1,yp+.27,s*(wc+.006)),cb,(0,0,s))
            for i in range(k):
                u,v=a+i*l+.06,a+(i+1)*l-.06;y0,y1=yp+.42,h-.48
                if y1-y0>.2:vitre(m,u,v,y0,y1,wc,SOM if i%2==0 else sb(c1,.86),s,.012,.06,nx);nx and i%2==0 and [m.barre((u+.05,y,s*(wc+.026)),(v-.05,y,s*(wc+.026)),.020,sb(FER,1.5),4) for y in np.arange(y0+.07,y1-.03,.11)]
        for z in(-wc*.62,wc*.62):lanterne(m,xe-sx*.06,yp+.30,z,sx,nx,.13,CHR)
        if nx:
            [m.tour((a+b)/2+d,0,[(.40,h-.02),(.40,h+.05),(.30,h+.06),(0,h+.05)],SOM,16) for d in((-.9,.9) if b-a>3.2 else (0,))]
            q.get('ech') and m.tour(a+.35 if sx>0 else b-.35,0,[(.13,h-.05),(.13,h+.20),(.09,h+.21),(.09,h+.1)],NOI,10)
    a,b,H=q['cab'];cw=q.get('wc',w-.06);c=Caisse(a,b,cw,(.14,.20,0),(.14,.20,0),4 if nx else 2);c.anneau(m,[(0,yp-.02),(0,H)],c1);c.anneau(m,[(.008,yp+.16),(.008,yp+.27)],cb);v0,v1=H-1.0,H-.24
    c.anneau(m,[(.006,v0-.16),(.006,H-.02)],c2);toit(m,a-.18,b+.18,cw+.10,H,q.get('ht',.30),h_(q.get('ct','#d9d6cc')),nx)
    for s in(-1,1):
        p=(a+b)/2;l=(b-a)/2-.18
        for u,v in(((a+.16,p-.06),(p+.06,b-.16)) if b-a>1.7 else ((a+.16,b-.16),)):nx and vitre(m,u-.05,v+.05,v0-.05,v1+.05,cw,SOM,s,.012,.13);vitre(m,u,v,v0,v1,cw,VIT,s,.024,.10,nx)
        if nx:
            for xx in(-X+.35,X-.35):m.barre((xx,yp,s*(w-.06)),(xx,yp+1.0,s*(w-.06)),.022,cb,5);[m.boite(xx-.22,xx+.22,y,y+.05,*sorted((s*(w-.28),s*w)),cf,.02) for y in(.55,.88)];m.barre((xx-.2,.55,s*(w-.02)),(xx-.2,yp-.2,s*(w-.02)),.022,cf,4);m.barre((xx+.2,.55,s*(w-.02)),(xx+.2,yp-.2,s*(w-.02)),.022,cf,4)
            for u,v in((-X+.35,a-.05),(b+.05,X-.35)):
                if v-u>1.2:m.barre((u,yp+1.0,s*(w-.06)),(v,yp+1.0,s*(w-.06)),.020,cb,5);[m.barre((xx,yp,s*(w-.06)),(xx,yp+1.0,s*(w-.06)),.018,cb,4) for xx in np.linspace(u,v,max(2,int((v-u)/1.3)))[1:-1]]
    for sx in(-1,1):
        for z0,z1 in((-cw*.84,-cw*.08),(cw*.08,cw*.84)):nx and feuille(m,c,sx,z0-.04,z1+.04,v0-.04,v1+.04,SOM,.014,3);feuille(m,c,sx,z0,z1,v0,v1,VIT,.026,3)
        galet(m,*sorted((sx*(X-.12),sx*(X+.04))),.78,1.24,-1.28,1.28,h_(q.get('trav','#c23a2c')),.06,3 if nx else 1);tampons(m,sx*(X+.02),sx,nx)
    r=q.get('r',.52)
    if q.get('ess'):
        for x in q['ess']:
            for s in(1,-1):rn.roue(m,x,r,r,.80,s,jante=ACI,etr=1,fin=nx);nx and m.boite(x-.18,x+.18,r-.18,r+.22,*sorted((s*.90,s*1.05)),cf,.04)
        nx and m.boite(min(q['ess'])-.6,max(q['ess'])+.6,r+.10,yp-.2,-.72,.72,cf,0)
    else:
        for x in q['bog']:
            bogie(m,x,r,nx,q.get('emp',1.25))
            if q.get('trois'):[rn.roue(m,x,r,r,.80,s,jante=ACI,etr=1,fin=nx) for s in(1,-1)]
        m.boite(-1.5,1.5,.48,yp-.28,-1.0,1.0,cf,.06 if nx else 0)
    if q.get('panto'):panto(m,(a+b)/2,H+q.get('ht',.30),5.15-H-q.get('ht',.30),nx)
R={}
def e(k,an,X,**q):      # locomotive a deux cabines
    d=dict(X=X,W=2.95,H=3.78,an=an,y0=1.12,v=(2.25,3.0),ceint=1.95,rt=.48,cr=1.5,portes=(),gir=0,pb=(2.32,3.10),zl=.80,nez=(.55,.80,.12),yf=1.62,emp=1.45,r=.60,bog=(.21,.79),fen=((.095,.13,1.35,3.05,'v'),(.20,.33,2.3,2.95,'g'),(.35,.48,2.3,2.95,'v'),(.52,.65,2.3,2.95,'v'),(.67,.80,2.3,2.95,'g'),(.87,.905,1.35,3.05,'v')),panto=None,hp=5.15,toit='vent',trav='#c23a2c',cv='#d9d6cc',yt=1.05)
    d.update(q);R[k]=(rame,d)
def deuxpanto(f=.30,H=3.78,trois=0,gris=1):
    def p(m,nx,q):
        for s in((-1,1) if f else (0,)):panto(m,s*q['X']*2*f,q['H'],5.15-q['H'] if s<=0 else .42,nx)
        if nx and gris:galet(m,-q['X']*.30,q['X']*.30,q['H']-.05,q['H']+.16,-.75,.75,sb(h_(q['ct']),.86),.15,4);[mo.boule(m,x,q['H'],z,.08,.22,h_('#9c4a34'),7) for x in(-q['X']*.42,q['X']*.42) for z in(-.5,.5)]
        if trois:[rn.roue(m,s*q['X']*2*(.5-q['bog'][0]),q['r'],q['r'],.80,z,jante=ACI,etr=1,fin=nx) for s in(-1,1) for z in(1,-1)]
    return p
def ventil(n=2,trois=0,ech=1):
    def p(m,nx,q):
        if nx:
            galet(m,-q['X']*.52,q['X']*.52,q['H']-.05,q['H']+.10,-.95,.95,sb(h_(q['ct']),.86),.2,4);[m.tour(x,0,[(.60,q['H']+.08),(.60,q['H']+.15),(.46,q['H']+.16),(0,q['H']+.14)],SOM,18) for x in np.linspace(-q['X']*.36,q['X']*.36,n)]
            ech and m.boite(-.25,.25,q['H']+.05,q['H']+.30,-.22,.22,NOI,.05)
        if trois:[rn.roue(m,s*q['X']*2*(.5-q['bog'][0]),q['r'],q['r'],.80,z,jante=ACI,etr=1,fin=nx) for s in(-1,1) for z in(1,-1)]
    return p
G4=lambda a,b,y0,y1,n,g='g':tuple((a+(b-a)*i/n+.004,a+(b-a)*(i+1)/n-.004,y0,y1,g) for i in range(n))
PT=((.085,.12,1.35,3.05,'v'),(.88,.915,1.35,3.05,'v'))
VE='#2f6f5a'
e('bb300',1938,6.45,c1='#2f5b46',c2='#2f5b46',ct='#8f979b',filet='#e9dfc4',plus=deuxpanto(),nez=(.40,.7,.05),fen=PT+G4(.20,.80,2.35,2.95,5,'v'))
e('d2d5500',1933,8.85,c1='#2f5b46',c2='#2f5b46',ct='#8f979b',filet='#e9dfc4',plus=deuxpanto(.25),nez=(1.5,.95,.95),pb=(2.55,3.15),bog=(.22,.78),r=.80,emp=1.05,fen=((.13,.165,1.4,3.05,'v'),(.835,.87,1.4,3.05,'v'))+G4(.24,.76,2.35,2.95,6,'v'))
e('d2d9100',1950,8.98,c1=VE,c2=VE,ct='#aab0b2',filet='#e9e2cc',bande=(1.62,1.70,'#e9e2cc'),plus=deuxpanto(.27),nez=(.95,.95,.45),bog=(.22,.78),r=.80,emp=1.05,fen=((.11,.145,1.4,3.05,'v'),(.855,.89,1.4,3.05,'v'))+G4(.24,.76,2.35,2.95,5,'v')+G4(.24,.76,1.35,1.60,5))
e('zligne',1948,11.0,n=2,jeu=.7,c1='#7a3a2a',c2='#7a3a2a',ct='#8f979b',filet='#e9d9b0',nez=(.9,.9,.4),bog=(.24,.76),fen=((.12,.17,1.4,3.05,'v'),)+G4(.30,.92,2.35,2.95,4,'g'),plus=lambda m,nx,q:[panto(m,x,3.78,1.35 if x<0 else .42,nx) for x in(-6,6)])
e('bb9004',1955,8.0,c1='#3d7a8c',c2='#e6ebe8',ct='#c9cfd0',bande=(1.50,1.62,'#c23a2c'),plus=deuxpanto(),nez=(.55,.85,.22),fen=PT+G4(.20,.80,2.40,2.95,6,'g'))
e('bb16500',1958,7.0,c1=VE,c2=VE,ct='#aab0b2',filet='#e9e2cc',plus=deuxpanto(.22),nez=(.45,.75,.12),fen=PT+G4(.20,.80,2.40,2.95,5,'g'))
e('bb25500',1964,7.35,c1=VE,c2=VE,ct='#aab0b2',filet='#e9e2cc',bande=(2.05,2.12,'#e9e2cc'),plus=deuxpanto(.24),nez=(.45,.75,.14),fen=PT+G4(.18,.82,2.40,2.95,6,'g'))
e('cc40100',1964,11.0,c1='#c9ced0',c2='#c9ced0',ct='#aeb5b8',bande=(1.40,1.72,'#c23a2c'),plus=deuxpanto(.28,trois=1),nez=(.85,.75,-.34),pb=(2.38,3.10),yf=1.5,bog=(.21,.79),emp=1.65,fen=((.12,.15,1.4,3.05,'v'),(.85,.88,1.4,3.05,'v'))+G4(.20,.80,2.05,2.10,1,'g')+G4(.20,.80,2.40,2.95,7,'g'))
e('bb22200',1976,8.75,c1='#6d7276',c2='#c9632a',ct='#6d7276',bande=(1.95,2.10,'#f0ead6'),plus=deuxpanto(.30),nez=(.85,.75,-.32),pb=(2.38,3.10),yf=1.5,fen=((.125,.158,1.4,3.05,'v'),(.842,.875,1.4,3.05,'v'))+G4(.20,.80,2.42,2.95,8,'g'))
e('bb26000',1988,8.85,c1='#5c6166',c2='#d8d9d4',ct='#5c6166',bande=(1.60,1.85,'#c8642a'),plus=deuxpanto(.30),nez=(1.15,.95,.62),pb=(2.20,3.15),fen=((.13,.16,1.4,3.0,'v'),(.84,.87,1.4,3.0,'v'))+G4(.22,.78,2.55,3.0,4,'g'))
e('bb36000',1996,9.55,c1='#5c6166',c2='#a8323a',ct='#5c6166',bande=(1.60,1.82,'#d8d9d4'),plus=deuxpanto(.30),nez=(1.25,.95,.70),pb=(2.20,3.15),fen=((.13,.16,1.4,3.0,'v'),(.84,.87,1.4,3.0,'v'))+G4(.22,.78,2.55,3.0,4,'g'))
e('bb27000',2001,9.85,c1='#3f7a5a',c2='#e8ebe6',ct='#5c6166',bande=(1.60,1.82,'#8fc06a'),plus=deuxpanto(.30),nez=(1.0,.95,.42),pb=(2.20,3.15),fen=((.11,.14,1.4,3.0,'v'),(.86,.89,1.4,3.0,'v'))+G4(.20,.42,2.45,3.0,2,'g')+G4(.58,.80,2.45,3.0,2,'g'))
e('zmono',2024,9.4,c1='#2f5a7a',c2='#eef1ee',ct='#4a5258',bande=(1.60,1.82,'#7ec06a'),plus=deuxpanto(.30),nez=(1.3,1.05,.72),pb=(2.05,3.15),fen=((.14,.17,1.4,3.0,'v'),(.83,.86,1.4,3.0,'v'))+G4(.42,.58,2.45,3.0,2,'g'))
e('cc65000',1957,9.9,c1='#2f5b46',c2='#2f5b46',ct='#8f979b',filet='#e9dfc4',bande=(1.55,1.63,'#e9dfc4'),plus=ventil(3,1),nez=(1.7,1.05,.80),pb=(2.50,3.12),bog=(.2,.8),emp=1.7,fen=((.13,.16,1.4,3.05,'v'),(.84,.87,1.4,3.05,'v'))+G4(.22,.78,2.35,2.95,8,'g'))
e('bb67000',1963,8.5,c1='#2a62a8',c2='#2a62a8',ct='#c9cdc8',bande=(1.80,1.98,'#f0ead6'),plus=ventil(2),nez=(.50,.8,.15),fen=PT+G4(.20,.55,2.35,2.95,3,'g')+G4(.60,.80,2.35,2.95,2,'v'))
e('cc72',1967,10.0,c1='#2a62a8',c2='#e8ebe6',ct='#5c6166',bande=(1.86,2.02,'#2a62a8'),plus=ventil(3,1),nez=(.85,.75,-.34),pb=(2.38,3.10),yf=1.5,bog=(.21,.79),emp=1.65,fen=((.115,.147,1.4,3.05,'v'),(.853,.885,1.4,3.05,'v'))+G4(.20,.80,2.40,2.95,7,'g'))
e('bb75000',2006,10.15,c1='#3f7a5a',c2='#e8ebe6',ct='#5c6166',bande=(1.60,1.82,'#8fc06a'),plus=ventil(3),nez=(1.0,.95,.42),pb=(2.20,3.15),fen=((.11,.14,1.4,3.0,'v'),(.86,.89,1.4,3.0,'v'))+G4(.20,.80,2.35,3.0,7,'g'))
e('e4000',2008,11.5,c1='#3a3f46',c2='#c8443a',ct='#3a3f46',bande=(1.60,1.82,'#e8ebe6'),plus=ventil(4,1),nez=(1.1,.95,.50),pb=(2.20,3.15),bog=(.2,.8),emp=1.7,fen=((.11,.14,1.4,3.0,'v'),(.86,.89,1.4,3.0,'v'))+G4(.20,.80,2.35,3.0,8,'g'))
# ---- a capots
def c(k,an,X,**q):R[k]=(capots,dict(X=X,an=an,**q))
c('sel',1900,5.5,c1='#2f5b46',c2='#2f5b46',cab=(-1.9,1.9,3.35),cap=((1.8,5.3,2.55,.95),(-5.3,-1.8,2.55,.95)),panto=1,bog=(-3.1,3.1),emp=1.2,r=.62,ct='#8f979b')
c('zbat',1900,4.8,c1='#1f4f7a',c2='#e9dfc4',cab=(-1.1,1.1,3.30),cap=((1.0,4.6,2.35,1.15),(-4.6,-1.0,2.35,1.15)),bog=(-2.7,2.7),emp=.95,r=.48)
c('zmaurz',1922,6.4,c1='#7a3a2a',c2='#e9d9b0',cab=(-1.7,1.7,3.45),cap=((1.6,6.2,2.65,1.0),(-6.2,-1.6,2.65,1.0)),panto=1,bog=(-3.7,3.7),emp=1.35,r=.65)
c('zcoquil',1925,3.2,c1='#3f6a4a',c2='#e9dfc4',cab=(-3.0,-.9,3.10),cap=((-1.0,3.0,2.30,.90),),ess=(-1.35,1.35),r=.48,ech=1)
c('bb2d',1936,7.0,c1='#2f5b46',c2='#2f5b46',cb='#e2b23a',cab=(-4.1,-2.3,3.50),cap=((-2.4,6.8,2.85,1.05),(-6.8,-4.0,2.55,1.05)),bog=(-4.2,4.2),emp=1.25,ech=1,ct='#8f979b')
c('a1a62000',1946,8.9,c1='#2f5b46',c2='#2f5b46',cb='#e2b23a',cab=(-6.0,-4.0,3.60),cap=((-4.1,8.6,3.0,1.05),(-8.6,-5.9,2.65,1.05)),bog=(-5.4,5.4),emp=1.65,trois=1,ech=1,ct='#8f979b')
c('bb12000',1954,7.6,c1=VE,c2=VE,cab=(-1.75,1.75,3.55),cap=((1.6,7.4,2.70,1.18),(-7.4,-1.6,2.70,1.18)),panto=1,bog=(-4.4,4.4),emp=1.5,r=.62,ct='#aab0b2')
c('cc14100',1954,9.45,c1=VE,c2=VE,cab=(-1.75,1.75,3.55),cap=((1.6,9.2,2.65,1.18),(-9.2,-1.6,2.65,1.18)),panto=1,bog=(-5.6,5.6),emp=1.75,trois=1,r=.55,ct='#aab0b2')
c('y7100',1958,4.45,c1='#d9a33a',c2='#e9dfc4',cb='#2e3136',cab=(-4.1,-1.6,3.30),cap=((-1.7,4.25,2.50,1.0),),ess=(-2.1,2.1),ech=1)
c('bb66000',1960,7.5,c1='#2a62a8',c2='#2a62a8',cab=(-4.6,-2.7,3.50),cap=((-2.8,7.25,2.90,1.08),(-7.25,-4.5,2.60,1.08)),bog=(-4.4,4.4),emp=1.35,ech=1)
c('y8000',1977,5.05,c1='#d9632a',c2='#e8ebe6',cb='#f0ead6',cab=(-.9,1.2,3.35),cap=((1.1,4.85,2.25,1.05),(-4.85,-.8,2.45,1.05)),ess=(-2.5,2.5),ech=1)
# ---- autorails et automotrices
def a(k,an,X,**q):
    d=dict(X=X,W=2.90,H=3.55,an=an,y0=.98,v=(1.95,2.80),ceint=1.72,rt=.50,cr=1.4,portes=((.30,1.0),(.70,1.0)),gir=0,pb=(2.0,2.82),nez=(1.2,1.0,.45),yf=1.35,emp=1.20,r=.45,bog=(.14,.86),pas=1.6,toit='vent',yt=1.0,jeu=.7,hp=5.15,ct='#c9c6ba')
    d.update(q);R[k]=(rame,d)
def dion(m,nx,q):
    x=q['X'];loft(m,[(x-.10,.80,1.02,1.95,.6),(x+.85,.70,1.02,1.80,.7),(x+1.05,.62,1.05,1.70,.8)],h_(q['c1']),5 if nx else 2);nx and vn.rx(m,1.42,0,[(.34,x+1.03),(.34,x+1.09),(.27,x+1.10),(0,x+1.08)],LAI,16);[lanterne(m,x+.75,1.25,z,1,nx,.15,LAI) for z in(-.92,.92)]
a('dion',1922,4.95,H=3.05,W=2.35,y0=.90,v=(1.72,2.50),ceint=1.55,c1='#2f5b46',c2='#efe6cc',ct='#d9d0b8',cv='#8a5a34',filet=1,portes=((.12,.8),),nez=(.25,.4,0),pb=(1.75,2.5),pas=1.1,imposte=1,bog=(.2,.8),emp=.0001,r=.42,tampon=0,plus=dion,yf=1.2)
def micheline(m,nx,q):
    x=q['X'];loft(m,[(x-.10,.95,.72,1.95,.6),(x+1.5,.78,.72,1.72,.7),(x+1.85,.62,.80,1.50,.8)],h_(q['c1']),6 if nx else 2);nx and [m.boite(x+1.70,x+1.90,.85+i*.10,.90+i*.10,-.5,.5,CHR,0) for i in range(6)];[lanterne(m,x+1.55,1.15,z,1,nx,.16,CHR) for z in(-.78,.78)];loft(m,[(x-3.0,.55,3.0,3.42,.6),(x-2.8,.62,3.0,3.55,.6),(x-1.7,.62,3.0,3.55,.6),(x-1.5,.55,3.0,3.42,.6)],h_(q['c2']),4 if nx else 2);[vitre(m,x-2.75,x-1.75,3.18,3.44,.62,VIT,s,.02,.08,nx) for s in(-1,1)]
a('micheline',1932,6.5,H=3.05,W=2.35,y0=.62,v=(1.62,2.40),ceint=1.40,c1='#b23a2c',c2='#efe6cc',ct='#efe6cc',filet='#e9dfc4',portes=((.5,.9),),nez=(.6,.8,.12),pb=(1.65,2.4),pas=1.25,bog=(.16,.84),pneu=1,r=.42,tampon=0,plus=micheline,yf=1.05)
a('vh',1933,11.9,H=3.35,y0=.80,c1='#b23a2c',c2='#efe6cc',ct='#b23a2c',filet='#e9dfc4',nez=(1.6,1.15,.75),v=(1.80,2.60),ceint=1.58,pb=(1.85,2.62),portes=((.18,.95),(.82,.95)))
a('zchasse',1934,7.2,H=2.95,W=2.55,y0=.80,c1='#3f6a4a',c2='#efe6cc',ct='#d8b26a',filet=1,nez=(1.3,1.0,.6),v=(1.55,2.35),ceint=1.40,pb=(1.6,2.35),portes=((.5,.9),),pas=1.3)
a('pignes',1935,7.95,H=3.20,W=2.55,y0=.85,c1='#d8a83a',c2='#efe6cc',ct='#d9d0b8',filet='#2f5b46',nez=(.9,.95,.35),v=(1.72,2.50),ceint=1.52,pb=(1.75,2.55),portes=((.5,1.0),),pas=1.35)
a('abj',1935,12.4,H=3.35,y0=.80,c1='#b23a2c',c2='#efe6cc',ct='#efe6cc',bande=(1.08,1.20,'#efe6cc'),nez=(1.8,1.2,.95),v=(1.80,2.60),ceint=1.58,pb=(1.85,2.60),portes=((.2,.95),(.8,.95)))
a('zfuseau',1937,12.9,H=3.30,y0=.70,c1='#2b5d92',c2='#e3e7e4',ct='#2b5d92',bande=(1.05,1.18,'#e3e7e4'),nez=(3.0,1.3,1.9),v=(1.75,2.50),ceint=1.52,pb=(1.95,2.55),portes=((.22,.95),(.78,.95)),tampon=0)
a('a80d',1937,7.15,H=3.05,W=2.45,y0=.78,c1='#b23a2c',c2='#efe6cc',ct='#efe6cc',filet='#e9dfc4',nez=(1.0,.95,.45),v=(1.60,2.35),ceint=1.42,pb=(1.65,2.38),portes=((.5,1.0),),pas=1.35)
a('zverne',1938,5.3,H=2.95,W=2.6,y0=.75,c1='#7a3a2a',c2='#e9d9b0',ct='#7a3a2a',filet=1,nez=(1.4,1.05,.8),v=(1.6,2.3),ceint=1.4,pb=(1.65,2.35),portes=((.5,.8),),pneu=1,bog=(.22,.78),emp=.95)
a('x2400',1951,13.7,c1='#b23a2c',c2='#efe6cc',ct='#efe6cc',nez=(.9,1.0,.30),portes=((.25,1.0),(.75,1.0)),filet='#e9dfc4')
a('rgp',1954,12.85,c1='#b23a2c',c2='#efe6cc',ct='#c9c6ba',bande=(2.90,3.02,'#b23a2c'),nez=(.9,1.0,.42),portes=((.10,.9),(.62,.9)))
a('z5100',1954,12.65,H=3.70,c1='#c3c9cb',c2='#c3c9cb',ct='#b3babc',bande=(1.62,1.74,'#2f5b46'),nerv=1,nez=(.6,.8,.15),portes=((.18,1.3),(.5,1.3),(.82,1.3)),plus=lambda m,nx,q:(panto(m,-5,3.72,1.40,nx),[m.barre((-q['X']+1.0,y,s*(q['W']/2+.012)),(q['X']-1.0,y,s*(q['W']/2+.012)),.018,h_('#e6eaea'),4) for y in(1.12,1.24,1.36,1.48,3.0,3.1) for s in(1,-1) if nx]))
def dome(m,nx,q):
    a_=5.2;P=[(-a_-.7,.7,3.40,3.62,.8),(-a_,1.02,3.35,4.02,.7),(a_,1.02,3.35,4.02,.7),(a_+.7,.7,3.40,3.62,.8)];loft(m,P,h_('#efe6cc'),5 if nx else 2);k=7 if nx else 1
    for s in(-1,1):[vitre(m,-a_+.1+i*(2*a_-.2)/k+.05,-a_+.1+(i+1)*(2*a_-.2)/k-.05,3.50,3.88,1.02,VIT,s,.02,.10,nx) for i in range(k)]
a('x4200',1959,13.7,H=3.45,c1='#b23a2c',c2='#efe6cc',ct='#efe6cc',nez=(1.0,1.0,.45),portes=((.16,.95),(.84,.95)),plus=dome,v=(1.85,2.65),toit='')
a('x4630',1963,10.35,c1='#b23a2c',c2='#efe6cc',ct='#efe6cc',bande=(1.06,1.18,'#efe6cc'),nez=(.75,.9,-.30),pb=(2.05,2.85),portes=((.30,1.1),(.70,1.1)))
a('etg',1970,11.15,H=3.60,c1='#e6e8e4',c2='#e6e8e4',ct='#c8402c',bande=(1.20,1.62,'#c8402c'),noir=1,nez=(2.2,1.2,1.35),pb=(2.15,2.85),portes=((.26,.95),(.74,.95)),gp=1,plus=ventil(2))
a('zcol',1957,7.7,H=3.45,W=2.6,c1='#1f4f7a',c2='#efe6cc',ct='#d9d0b8',filet='#e9dfc4',nez=(.6,.8,.15),portes=((.22,1.0),(.78,1.0)),pas=1.35,plus=lambda m,nx,q:panto(m,0,3.47,1.65,nx))
UN=lambda i:lambda m,nx,q:panto(m,i*q['X'],q['H']+.02,5.15-q['H'],nx)
a('z2',1980,14.95,n=2,H=3.75,c1='#2a62a8',c2='#e8ebe6',ct='#aeb5b8',bande=(1.72,1.95,'#c23a2c'),noir=1,v=(2.02,2.85),nez=(1.0,.95,.45),portes=((.3,1.3),(.7,1.3)),plus=UN(.5),gir=1)
a('x2200',1985,11.05,c1='#2a62a8',c2='#e8ebe6',ct='#aeb5b8',bande=(1.62,1.82,'#c8642a'),noir=1,nez=(.8,.9,.25),portes=((.28,1.2),(.72,1.2)),plus=ventil(2),gir=1)
N2=dict(H=4.32,y0=.72,v=(1.10,1.95),ceint=.98,etage=(2.62,3.42),noir=1,pb=(2.30,3.35),rt=.52,gp=1,gir=1,portes=((.30,1.5),(.70,1.5)),yf=1.45)
a('z5600',1983,17.95,**{**N2,**dict(n=2,c1='#2f5a9c',c2='#f1f2ee',ct='#aeb5b8',bande=(2.12,2.45,'#c43c30'),nez=(.85,.95,.35),plus=UN(.5))})
a('ter2n',1998,15.95,**{**N2,**dict(n=2,c1='#2a62a8',c2='#e8ebe6',ct='#7d868c',bande=(2.12,2.45,'#8fb8d8'),nez=(1.5,1.1,.95),plus=UN(.5),soc='#2a62a8',tampon=0)})
a('ter2nng',2004,16.95,**{**N2,**dict(n=2,c1='#6a7a88',c2='#eef0ec',ct='#6a7a88',bande=(2.12,2.45,'#d9632a'),nez=(1.8,1.15,1.15),plus=UN(.5),soc='#6a7a88',tampon=0)})
a('regio2n',2013,17.95,**{**N2,**dict(n=3,prop=(1.15,.8,1.15),c1='#2f8a72',c2='#eef0ec',ct='#5c6166',bande=(2.12,2.45,'#a8c84a'),nez=(2.0,1.2,1.35),plus=UN(.5),soc='#2f8a72',tampon=0,portes=((.5,1.7),))})
MO=dict(H=3.75,y0=.62,v=(1.45,2.60),ceint=1.28,noir=1,gp=1,pb=(1.95,3.0),rt=.55,gir=1,tampon=0,yf=1.25,yg=3.08,pas=1.9)
a('x72500',1997,15.95,**{**MO,**dict(n=2,c1='#2a62a8',c2='#e8ebe6',ct='#5c6166',bande=(1.0,1.2,'#e8ebe6'),nez=(1.6,1.15,1.0),portes=((.32,1.4),(.72,1.4)),soc='#2a62a8')})
a('x73500',1999,13.95,**{**MO,**dict(c1='#2a6fb3',c2='#e8ebe6',ct='#2a6fb3',bande=(1.0,1.16,'#e8ebe6'),nez=(1.3,1.1,.75),portes=((.5,1.6),),nezc=(.75,3.0,'#2a6fb3'),soc='#2a6fb3')})
a('agc',2005,16.95,**{**MO,**dict(n=2,c1='#eef0ec',c2='#eef0ec',ct='#8a929a',bande=(.95,1.22,'#2a62a8'),nez=(2.0,1.2,1.35),portes=((.34,1.5),(.72,1.5)),plus=UN(.4),soc='#d9632a',nezc=(.72,1.25,'#d9632a'))})
a('dualis',2011,13.95,**{**MO,**dict(n=3,H=3.55,W=2.65,y0=.42,v=(1.20,2.45),ceint=1.05,yg=2.85,c1='#c23a2c',c2='#eef0ec',ct='#8a929a',nez=(1.8,1.1,1.15),pb=(1.45,2.75),portes=((.5,1.5),),plus=UN(0.),soc='#c23a2c')})
a('regiolis',2014,16.95,**{**MO,**dict(n=3,c1='#3f8fd0',c2='#eef0ec',ct='#5c6166',bande=(.95,1.15,'#a8c84a'),nez=(2.2,1.2,1.5),portes=((.5,1.6),),plus=UN(.35),soc='#2f5a94',nezc=(.72,3.05,'#2f5a94'))})
# ---- les TGV : une motrice, un seul nez
def t(k,an,c1,c2,ct,ban,**q):
    d=dict(X=10.95,W=2.85,H=3.90,an=an,y0=.82,v=(2.35,2.9),ceint=2.05,rt=.60,cr=1.5,gir=0,sens=1,tampon=0,portes=(),nez=(5.4,1.30,4.1),pb=(2.45,3.42),zl=.62,yn=(1.15,3.9),yf=1.62,zf=.60,emp=1.5,r=.46,bog=(.16,.80),toit='',c1=c1,c2=c2,ct=ct,bande=ban,soc=c1,hp=5.15,fen=G4(.18,.52,2.65,3.15,5,'g')+((.60,.64,1.35,3.05,'v'),),plus=lambda m,nx,q:(panto(m,-q['X']*.45,q['H']+.02,1.22,nx),nx and galet(m,-q['X']*.25,q['X']*.12,q['H']-.05,q['H']+.14,-.8,.8,sb(h_(q['ct']),.86),.2,4)))
    d.update(q);R[k]=(rame,d)
t('tgv001',1972,'#c8502a','#c8502a','#c8502a',(1.72,1.98,'#6d6a66'),nez=(5.0,1.25,3.6),pb=(2.50,3.35),plus=lambda m,nx,q:ventil(2)(m,nx,q))
t('eurostar',1994,'#e9eae4','#e9eae4','#24406e',(1.00,1.30,'#24406e'),nezc=(.86,2.35,'#e2b23a'),nezl=4.6,nez=(5.8,1.30,4.4))
t('thalys',1996,'#a3242c','#a3242c','#6d7276',(1.95,2.20,'#c9ced0'))
t('tgvpos',2006,'#c9ced0','#c9ced0','#5c6a7c',(1.35,1.75,'#2b4a8a'))
t('v150',2007,'#23262b','#23262b','#23262b',(1.50,1.90,'#c9ced0'))
t('tgv2n2',2011,'#e9ebe8','#e9ebe8','#5c6166',(1.10,1.50,'#a3246a'))
t('agv',2012,'#a3242c','#a3242c','#7a1a22',(1.05,1.25,'#8a929a'),X=9.45,nez=(5.0,1.30,3.9),fen=G4(.10,.50,2.05,2.85,5,'v')+((.56,.60,1.35,3.05,'v'),))
t('tgvm',2026,'#eef0ec','#eef0ec','#eef0ec',(1.00,1.40,'#a3246a'),X=9.45,nez=(6.0,1.32,4.8),pb=(2.55,3.45),fen=((.30,.34,1.35,3.05,'v'),))
def dessiner(k,fin=1):
    """points, normales, couleurs, triangles, mouvement, cheminee"""
    if k in vn.V:P,N,C,I,U=vn.dessiner(k,fin);return P,N,C,I,U,vn.V[k]['_c']
    FIN[0]=bool(fin);m=M();f,q=R[k];f(m,bool(fin),dict(q));P,N,C,I=m.fin();P=P*np.array(ECH);P[:,0]-=(P[:,0].min()+P[:,0].max())/2;N=N/np.array(ECH);N/=np.maximum(1e-9,np.linalg.norm(N,axis=1))[:,None];return P.astype('f4'),N,C,I,mobiles(P.astype(float),I,'',True)[0],None
def ecrire(P,N,C,I,U):
    """le format du jeu, points soudes, avec le mouvement de chaque point"""
    q=np.c_[np.round(P*256),np.round(N*60),np.round(C*255),np.round(U*512)].astype('i4');_,i,r=np.unique(q,axis=0,return_index=True,return_inverse=True);r=r.reshape(-1);o=np.argsort(i);inv=np.empty(len(o),int);inv[o]=np.arange(len(o));i=i[o];I=inv[r[I]];I=I[(I[:,0]!=I[:,1])&(I[:,1]!=I[:,2])&(I[:,0]!=I[:,2])];P,N,C,U=np.round(P[i]*256)/256,N[i],C[i],U[i];assert len(P)<65536,len(P)
    g=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);d=(g*N[I].sum(1)).sum(1)>0;I[d]=I[d][:,[0,2,1]]
    cu=np.c_[np.round(np.clip(C,0,1)*255).astype('u1'),np.frombuffer(U.astype('<f4').tobytes(),'u1').reshape(len(P),16)].tobytes()
    b=P.astype('<f4').tobytes()+oct(N).tobytes()+cu+I.astype('<u2').tobytes();return zlib.compress(b,9),[len(b),len(P),int(I.size),*[float(v) for v in P.min(0)],*[float(v) for v in P.max(0)],2]
TOUS=[*vn.V,*R]
if __name__=='__main__':
    O=sys.argv[1];J=json.load(open(O+'/sim.json'));F=open(O+'/neufs.mp4','ab');F.seek(0,2);to=0;tr=[];pt=[]
    for k in TOUS:
        if 'v_'+k not in J['formes']:print('train inconnu',k);continue
        T_=[]
        for fin in(1,0):
            P,N,C,I,U,ch=dessiner(k,fin);z,e_=ecrire(P,N,C,I,U);T_.append([F.tell(),len(z),*e_]);F.write(z);to+=len(z);tr.append(len(I));fin and (U[:,0]>0).sum()==0 and print('sans roue',k)
            if fin and ch and 'v_'+k in J['chem']:J['chem']['v_'+k]=ch
        J['formes']['v_'+k]=T_
    F.close();json.dump(J,open(O+'/sim.json','w'),ensure_ascii=False,separators=(',',':'));print('trains redessines',len(tr)//2,'triangles',int(np.mean(tr[::2])),'au plus',max(tr[::2]),'de loin',int(np.mean(tr[1::2])),'Mo',round(to/1e6,2))
