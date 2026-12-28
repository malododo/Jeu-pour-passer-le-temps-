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
    a_=5.2;P=[(-a_-.7,.7,3.40,3.62,.8),(-a_,1.02,3.35,4.02,.7),(a_,1.02,3.35,4.02,.7),(a_+.7,.7,3.40,3.62,.8)];loft(m,P,h_(q['ct']),5 if nx else 2);k=7 if nx else 1
    for s in(-1,1):[vitre(m,-a_+.1+i*(2*a_-.2)/k+.05,-a_+.1+(i+1)*(2*a_-.2)/k-.05,3.50,3.88,1.02,VIT,s,.02,.10,nx) for i in range(k)]
a('x4200',1959,13.7,H=3.45,c1='#b23a2c',c2='#efe6cc',ct='#efe6cc',nez=(1.0,1.0,.45),portes=((.16,.95),(.84,.95)),plus=dome,v=(1.85,2.65),toit='')
a('x4630',1963,10.35,c1='#b23a2c',c2='#efe6cc',ct='#efe6cc',bande=(1.06,1.18,'#efe6cc'),nez=(.75,.9,-.30),pb=(2.05,2.85),portes=((.30,1.1),(.70,1.1)))
a('etg',1970,11.15,H=3.60,c1='#e6e8e4',c2='#e6e8e4',ct='#c8402c',bande=(1.20,1.62,'#c8402c'),noir=1,nez=(2.2,1.2,1.35),pb=(2.15,2.85),portes=((.26,.95),(.74,.95)),gp=1,plus=ventil(2))
a('zcol',1957,7.7,H=3.45,W=2.6,c1='#1f4f7a',c2='#efe6cc',ct='#d9d0b8',filet='#e9dfc4',nez=(.6,.8,.15),portes=((.22,1.0),(.78,1.0)),pas=1.35,plus=lambda m,nx,q:panto(m,0,3.47,1.65,nx))
def pousse(m,nx,q):
    H=q['H'];m.tour(1.34,0,[(.17,H-.05),(.17,H+.52),(.24,H+.60),(.24,H+.66),(.15,H+.66)],NOI,16 if nx else 7);galet(m,-1.6,.5,H-.04,H+.22,-.7,.7,h_('#8f979b'),.2,4 if nx else 1);m.tour(-.9,.0,[(.20,H+.18),(.20,H+.40),(.12,H+.48),(0,H+.50)],LAI,14 if nx else 6)
    nx and [m.boite(x,x+.08,.42,.98,*sorted((s*1.16,s*1.20)),sb(FER,.8),0) for x in np.arange(-2.6,2.6,.22) for s in(-1,1)]
a('zpousse',1889,3.05,H=3.35,W=2.40,y0=.95,v=(1.95,2.75),ceint=1.75,c1='#3f6a4a',c2='#e9dfc4',ct='#d9d0b8',cv='#8a5a34',filet=1,portes=((.5,.8),),nez=(.25,.4,0),pb=(1.95,2.75),tripl=1,pas=1.0,imposte=1,bog=(.5,),emp=1.0,r=.42,plus=pousse,toit='')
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
# ---- les voitures de voyageurs
def voiture(m,nx,q):
    X=q['X'];rn.caisse(m,nx,q,-X,X,False,False,0,1);w=q['W']/2;H=q['H'];y0=q['y0'];s_=(.22,.23,.26,0)
    for sx in(-1,1):
        if q.get('souf',1):      # le soufflet et la porte du bout
            m.boite(*sorted((sx*(X-.02),sx*(X+.30))),y0+.10,H-.62,-.72,.72,s_,0);nx and [m.boite(*sorted((sx*(X+d),sx*(X+d+.045))),y0+.06,H-.56,-.78,.78,(.15,.16,.18,0),0) for d in(.04,.14,.24)]
            if nx and sx<0:[mo.boule(m,-X-.03,y0+.35,z,.09,.18,ROUG,8) for z in(-w*.78,w*.78)]
        else:feuille(m,Caisse(-X,X,w,None,None,2),sx,-.40,.40,y0+.10,q['v'][1],SOM,.02,2) if 0 else m.boite(*sorted((sx*(X-.02),sx*(X+.02))),y0+.08,q['v'][1]+.05,-.42,.42,sb(h_(q['c1']) if q['c1']!='L' else (.4,.4,.4,0),.7),0)
        if q.get('tamp',1):galet(m,*sorted((sx*(X-.12),sx*(X+.05))),.82,y0+.10,-1.20,1.20,NOIR,.05,2 if nx else 1);tampons(m,sx*(X+.02),sx,nx)
        if nx and q.get('marche',1):
            for f,lp in q.get('portes',()):
                x=-X+2*X*f
                for s in(1,-1):[m.boite(x-lp*.5,x+lp*.5,y,y+.05,*sorted((s*(w-.34),s*(w-.02))),FER,.02) for y in(.42,.70)];[m.barre((x+d*lp*.5,.42,s*(w-.06)),(x+d*lp*.5,y0+.05,s*(w-.06)),.022,FER,4) for d in(-1,1)]
    if q.get('ess'):
        for x in q['ess']:
            for s in(1,-1):rn.roue(m,x,.5,.5,.80,s,jante=h_(q.get('crr','#a8352a')),etr=1,fin=nx);nx and (m.boite(x-.16,x+.16,.38,.72,*sorted((s*.90,s*1.05)),FER,.04),m.barre((x-.62,.80,s*.98),(x+.62,.80,s*.98),.05,FER,5))
        m.boite(-X+.1,X-.1,y0-.22,y0,-1.05,1.05,NOIR,0)
    q.get('plus') and q['plus'](m,nx,q)
def vo(k,an,X,**q):
    d=dict(X=X,W=2.90,H=3.72,an=an,y0=1.05,v=(2.05,2.92),ceint=1.86,rt=.58,cr=1.5,portes=((.04,.85),(.96,.85)),gir=0,emp=1.25,r=.46,bog=(.14,.86),pas=1.75,toit='vent',ct='#8f979b',cp=None);d.update(q)
    if d['cp'] is None:d['cp']=d['c1']
    if d.get('ess'):d['bog']=()
    R[k]=(voiture,d)
V_=2*[0]
CIN=dict(H=3.45,rt=.38,toit='lant',imposte=1,filet=1,cv='#c9a24a',y0=1.05)
vo('v1',1850,5.45,**{**CIN,**dict(H=3.05,c1='#6b2f28',c2='#8a4a34',ct='#d9d6cc',ess=(-3.3,3.3),portes=((.17,.75),(.5,.75),(.83,.75)),pas=.95,souf=0,toit='vent',v=(1.95,2.62),ceint=1.76)})
vo('vport',1875,4.85,**{**CIN,**dict(H=3.15,c1='#2f5b40',c2='#2f5b40',ct='#8f979b',ess=(-2.9,2.9),portes=((.1,.72),(.3,.72),(.5,.72),(.7,.72),(.9,.72)),pas=.6,souf=0,toit='vent',v=(1.98,2.70),ceint=1.80)})
def imperiale(ouv):
    def p(m,nx,q):
        X=q['X'];H=q['H'];w=q['W']/2;c1=h_(q['c1']);c=Caisse(-X+.35,X-.35,w-.10,None,None,2)
        if ouv:
            c.anneau(m,[(0,H-.05),(0,H+.55)],c1);c.anneau(m,[(.03,H+.55),(.03,H+.62),(-.03,H+.62)],LAI)
            [m.barre((x,H+.55,s*(w-.13)),(x,H+1.95,s*(w-.13)),.035,LAI,6 if nx else 3) for x in np.linspace(-X+.5,X-.5,5) for s in(-1,1)];toit(m,-X+.15,X-.15,w+.05,H+1.95,.22,h_('#e9e2cc'),nx)
            if nx:[m.boite(x-.22,x+.22,H-.02,H+.42,-w+.25,w-.25,h_('#8a5a34'),.04) for x in np.linspace(-X+1.1,X-1.1,6)];rn.gens(m,1,[(x,H-.30,z) for x,z in((-2.4,.5),(-1.1,-.4),(.4,.55),(1.7,-.5),(2.5,.3))])
        else:
            c.anneau(m,[(0,H-.05),(0,H+1.05)],c1);[vitre(m,x-.42,x+.42,H+.32,H+.88,w-.10,VIT,s,.02,.09,nx) for x in np.linspace(-X+1.1,X-1.1,6) for s in(-1,1)];nx and [vitre(m,x-.47,x+.47,H+.27,H+.93,w-.10,LAI,s,.01,.12) for x in np.linspace(-X+1.1,X-1.1,6) for s in(-1,1)];toit(m,-X+.2,X-.2,w+.02,H+1.05,.32,h_('#8f979b'),nx)
        if nx:[[m.barre((sx*(X-.05),.9+i*.34,s*(w-.35)),(sx*(X-.05),.9+i*.34,s*(w+.05)),.022,LAI,5) for i in range(int((H-.3)/.34))] for sx,s in((1,1),(-1,-1))];[m.barre((sx*(X-.05),.8,s*z),(sx*(X-.05),H+.6,s*z),.022,LAI,5) for sx,s in((1,1),(-1,-1)) for z in(w-.35,w+.05)]
    return p
vo('vimp',1880,4.95,**{**CIN,**dict(H=2.80,rt=.12,c1='#3f6a3a',c2='#3f6a3a',ct='#8a5a34',ess=(-3.0,3.0),portes=((.5,.8),),pas=.95,souf=0,toit='',v=(1.72,2.40),ceint=1.55,W=2.7,plus=imperiale(1))})
vo('yimp2',1883,4.75,**{**CIN,**dict(H=2.80,rt=.12,c1='#2f5b46',c2='#2f5b46',ct='#2f5b46',ess=(-2.9,2.9),portes=((.5,.8),),pas=.95,souf=0,toit='',v=(1.72,2.40),ceint=1.55,W=2.7,plus=imperiale(0))})
def balcons(m,nx,q):
    X=q['X'];w=1.35;b=X+1.35;c1=h_(q['c1'])
    for sx in(-1,1):
        m.boite(*sorted((sx*X,sx*b)),.92,1.05,-w,w,h_('#8a5a34'),.03 if nx else 0)
        for z in(-w+.06,w-.06):m.barre((sx*(b-.06),1.0,z),(sx*(b-.06),3.15,z),.035,LAI,6 if nx else 3)
        nx and [m.barre((sx*(b-.06),1.05,z),(sx*(b-.06),1.85,z),.018,FER,4) for z in np.linspace(-w+.06,w-.06,13)];m.barre((sx*(b-.06),1.88,-w+.06),(sx*(b-.06),1.88,w-.06),.03,LAI,6 if nx else 3);tampons(m,sx*(b-.02),sx,nx)
    toit(m,-b-.05,b+.05,1.50,3.12,.34,h_('#d9d6cc'),nx)
vo('vplate',1890,3.70,**{**CIN,**dict(H=3.12,rt=.12,W=2.75,c1='#2f5b46',c2='#2f5b46',ct='#d9d6cc',ess=(-3.0,3.0),portes=(),pas=1.2,souf=0,tamp=0,toit='',v=(1.85,2.72),ceint=1.66,plus=balcons)})
vo('vbois3',1905,8.75,**{**CIN,**dict(c1='#2f5b46',c2='#2f5b46',portes=((.05,.8),(.95,.8)),pas=1.35)})
VS='#2f5b46';BN='#1f3566'
vo('v2',1910,11.0,c1=VS,c2=VS,filet='#d9ab4a',cv='#c9a24a',pas=1.5)
def vigie(m,nx,q):H=q['H'];loft(m,[(-1.2,.62,H-.1,H+.30,.5),(-1.0,.72,H-.1,H+.45,.5),(.6,.72,H-.1,H+.45,.5),(.8,.62,H-.1,H+.30,.5)],h_(q['c1']),4 if nx else 2);[vitre(m,-.9+i*.75,-.3+i*.75,H+.10,H+.34,.72,VIT,s,.02,.06,nx) for i in range(2) for s in(-1,1)]
vo('vfourg',1910,8.5,c1=VS,c2=VS,cv='#c9a24a',filet='#d9ab4a',portes=((.25,1.6),(.75,1.6)),fen=((.45,.50,2.2,2.8,'v'),(.52,.57,2.2,2.8,'v')),plus=vigie)
vo('vresto',1920,11.7,c1=BN,c2=BN,ct='#c9ced0',filet='#d9ab4a',cv='#d9ab4a',bande=(1.20,1.24,'#d9ab4a'),pas=2.1,plus=lambda m,nx,q:nx and [m.tour(x,.4,[(.10,3.6),(.10,3.95),(.15,3.97),(.15,4.05),(0,4.08)],NOI,10) for x in(-9.4,-8.7,-8.0)])
vo('yhall',1923,11.0,c1='#1f5a78',c2='#efe6cc',ct='#8f979b',filet='#d9ab4a',cv='#d9ab4a',v=(1.75,2.95),ceint=1.55,pas=1.9)
vo('yroy',1925,11.4,c1=BN,c2=BN,ct='#e9e6dc',filet='#d9ab4a',cv='#d9ab4a',bande=(1.20,1.26,'#d9ab4a'),pas=2.3,plus=lambda m,nx,q:nx and [m.quad((x,y,s*1.475),(x+.16,y,s*1.475),(x+.16,y+.85,s*1.475),(x,y+.85,s*1.475),h_('#a8323a'),(0,0,s)) for x in np.arange(-9.2,9.2,2.3) for y in(2.06,) for s in(-1,1)])
vo('vpost',1926,10.0,c1='#7a3a2a',c2='#7a3a2a',filet='#e9d9b0',cv='#d9ab4a',portes=((.28,1.5),(.72,1.5)),fen=((.40,.45,2.4,2.9,'v'),(.47,.53,2.4,2.9,'v'),(.55,.60,2.4,2.9,'v'),(.06,.10,2.1,2.9,'v'),(.90,.94,2.1,2.9,'v')),bande=(1.20,1.42,'#e2b23a'))
vo('vpul',1929,11.7,c1=BN,c2='#efe6cc',ct='#d9d6cc',filet='#d9ab4a',cv='#d9ab4a',pas=2.0,bande=(1.18,1.23,'#d9ab4a'))
vo('vobs',1930,11.25,c1='#1d4f8a',c2='#1d4f8a',ct='#c9ced0',filet='#d9ab4a',cv='#d9ab4a',pas=2.0,v=(1.85,2.95),ceint=1.68)
vo('yneige',1937,10.0,c1='#b23a2c',c2='#efe6cc',ct='#efe6cc',filet='#d9ab4a',pas=1.9,plus=lambda m,nx,q:nx and [m.barre((x,1.2,s*1.50),(x+.08,2.9,s*1.50),.035,c_,5) for i,x in enumerate(np.arange(7.0,8.6,.22)) for c_ in[(h_('#d9a33a'),h_('#2a62a8'),h_('#3f8a5c'))[i%3]] for s in(-1,1)])
vo('ycine',1938,11.25,c1='#5a1f33',c2='#5a1f33',ct='#33262c',filet='#d9ab4a',cv='#d9ab4a',fen=((.12,.17,2.1,2.9,'v'),(.20,.25,2.1,2.9,'v'),(.75,.80,2.1,2.9,'v'),(.83,.88,2.1,2.9,'v')),plus=lambda m,nx,q:[(vitre(m,-2.9,2.9,1.62,3.02,1.45,LAI,s,.012,.12,nx),vitre(m,-2.8,2.8,1.72,2.92,1.45,h_('#f4efe0'),s,.03,.10,nx)) for s in(-1,1)])
vo('vdev',1948,12.5,c1=VS,c2=VS,ct='#aeb5b8',filet='#e9e2cc',cv='#c9ced0',pas=1.6)
def croix(m,nx,q):
    for s in(-1,1):
        for x in(-1.2,9.4 if 0 else 4.6):vitre(m,x-.42,x+.42,1.28+.27,1.28+.55,1.45,h_('#2f6fb0'),s,.03,.03,nx);vitre(m,x-.14,x+.14,1.28,1.28+.82,1.45,h_('#2f6fb0'),s,.034,.03,nx)
vo('yhop',1950,11.5,c1='#eeeae0',c2='#eeeae0',ct='#c9ced0',filet='#2f6fb0',cv='#c9ced0',cp='#d9d6cc',pas=2.6,plus=croix)
vo('ypano',1955,12.0,H=3.60,c1='#c9ced0',c2='#e6e8e4',ct='#c9ced0',bande=(1.40,1.56,'#c23a2c'),pas=2.0,plus=dome,toit='')
vo('vsalon',1956,12.5,c1=BN,c2=BN,ct='#c9ced0',filet='#d9ab4a',cv='#d9ab4a',pas=2.6)
vo('ybib',1960,11.0,c1='#2f7a5a',c2='#2f7a5a',ct='#d9d6cc',filet='#efe6cc',cv='#efe6cc',pas=2.4,v=(1.80,2.95),ceint=1.62)
vo('vrio',1964,12.0,c1='#c3c9cb',c2='#c3c9cb',ct='#aeb5b8',bande=(1.40,1.60,'#d9632a'),cp='#d9632a',noir=1,v=(2.0,2.9),portes=((.16,1.3),(.5,1.3),(.84,1.3)),gir=0)
vo('vauto',1965,12.5,c1='#2a4f94',c2='#2a4f94',ct='#c9ced0',filet='#e6e8e4',cv='#c9ced0',pas=1.9)
vo('vgen',1965,11.0,c1=BN,c2=BN,ct='#c9ced0',filet='#e6e8e4',portes=((.12,.9),(.88,.9)),fen=G4(.30,.70,1.9,2.9,5,'g')+((.20,.25,2.1,2.8,'v'),),plus=ventil(3))
vo('vt2',1968,13.2,c1=BN,c2=BN,ct='#c9ced0',filet='#e6e8e4',cv='#c9ced0',pas=2.3)
vo('vb2n',1975,12.0,H=4.32,y0=.62,v=(1.05,1.90),ceint=.92,etage=(2.60,3.40),noir=1,c1='#2a62a8',c2='#e6e8e4',ct='#aeb5b8',bande=(2.10,2.40,'#2a62a8'),rt=.52,portes=((.17,1.4),(.83,1.4)),cp='#d9632a',marche=0,bog=(.09,.91),yp=.72,emp=1.1)
def ronds(m,nx,q):
    for s in(-1,1):[(vn.rz(m,x,2.27,s,[(.62,1.452),(.62,1.478),(.50,1.480)],h_(co),24 if nx else 8),vn.rz(m,x,2.27,s,[(.51,1.476),(0,1.477)],VIT,24 if nx else 8)) for x,co in zip((-6.6,-2.2,2.2,6.6),('#d9632a','#2f8ad0','#5fae4a','#c23a7a'))]
vo('yenf',1978,13.2,c1='#e2b23a',c2='#f4efe0',ct='#e6e8e4',cp='#d9632a',fen=(),bande=(1.20,1.40,'#3f9fd0'),plus=ronds)
vo('vlu',1981,13.2,c1='#4a3f7a',c2='#e9e6ee',ct='#aeb5b8',cv='#4a3f7a',bande=(1.30,1.50,'#8a7ac0'),noir=1,pas=2.2)
vo('yvelo',1995,12.0,c1='#2f8a72',c2='#e6e8e4',ct='#7d868c',noir=1,pas=2.6,bande=(1.30,1.52,'#a8c84a'),plus=lambda m,nx,q:nx and [[(lambda P:[m.barre((P[a][0],P[a][1],s*1.485),(P[b][0],P[b][1],s*1.485),.03,h_('#24403a'),5) for a,b in((0,1),(1,2),(2,3),(1,3),(0,2))])([(x-.42,1.55),(x-.18,1.95),(x+.22,1.95),(x+.42,1.55)]),[vn.rz(m,x+d,1.40+.12,s,[(.20,1.475),(.24,1.49),(.20,1.50)],h_('#24403a'),14) for d in(-.42,.42)]] for x in(-5,5) for s in(-1,1)])
# les remorques des TGV : un bogie entre deux voitures, a l'arriere
def remorque(m,nx,q):
    X=q['X'];rn.caisse(m,nx,q,-X+.22,X-.22,False,False,0,1);bogie(m,-X,.46,nx,1.5);H=q['H'];w=q['W']/2
    for sx in(-1,1):m.boite(*sorted((sx*(X-.24),sx*(X+.02))),q['y0']+.08,H-.42,-w*.84,w*.84,(.20,.21,.24,0),0);nx and m.boite(*sorted((sx*(X-.14),sx*(X-.06))),q['y0']+.02,H-.36,-w*.88,w*.88,(.14,.15,.17,0),0)
def re(k,an,c1,ct,ban,**q):
    d=dict(X=9.5,W=2.85,H=3.42,an=an,y0=.82,v=(1.95,2.68),ceint=1.78,rt=.50,cr=1.5,portes=((.07,.9),),gir=0,bog=(),bas=1,pas=1.9,toit='',c1=c1,c2=c1,ct=ct,bande=ban,noir=1,gp=0,cp=sb_h(c1));d.update(q);R[k]=(remorque,d)
sb_h=lambda h:'#%02x%02x%02x'%tuple(int(int(h[i:i+2],16)*.88) for i in(1,3,5))
re('veuro',1994,'#e9eae4','#24406e',(1.00,1.30,'#24406e'))
re('vthal',1996,'#a3242c','#6d7276',(1.50,1.66,'#c9ced0'))
re('vbar',1996,'#e6e8e4','#5c6a7c',(1.05,1.30,'#c23a2c'),pas=2.6,plus=None)
re('vtpost',1984,'#e2b23a','#c9ced0',(1.10,1.30,'#2a4f94'),noir=0,fen=(),portes=((.30,1.8),(.70,1.8)))
re('v2n2',2011,'#e9ebe8','#5c6166',(1.72,1.98,'#a3246a'),H=4.25,y0=.60,v=(1.02,1.66),ceint=.90,etage=(2.55,3.28))
re('vagv',2012,'#a3242c','#7a1a22',(1.05,1.25,'#8a929a'),X=8.75)
re('vtgvm',2026,'#eef0ec','#eef0ec',(1.72,2.02,'#a3246a'),H=4.25,y0=.60,v=(1.02,1.66),ceint=.90,etage=(2.55,3.28))
# ---- les wagons de marchandises
C=h_;ROU_='#7a3a2a';BO='#a06a3c';GR='#5c6166';NO='#2b2e33'
def tas(m,nx,x0,x1,w,y,h,co,k=3,gros=.10,nb=26):
    """un tas arrondi et ses morceaux"""
    r=np.random.default_rng(k);n=9 if nx else 4;kz=9 if nx else 5;X=np.linspace(x0,x1,n);Z=np.linspace(-1,1,kz);P=np.array([[(x,y+h*max(0,np.sin(pi*(i+.15)/(n-.7)))**.6*np.sqrt(max(0,1-z*z*.96))+(r.uniform(-.03,.04) if 0<i<n-1 else 0),z*w) for z in Z] for i,x in enumerate(X)]);N=np.cross(np.gradient(P,axis=1),np.gradient(P,axis=0));N[N[...,1]<0]*=-1;N/=np.maximum(1e-9,np.linalg.norm(N,axis=2))[...,None]
    m.add(P.reshape(-1,3),N.reshape(-1,3),co,[t for i in range(n-1) for j in range(kz-1) for t in((i*kz+j,i*kz+j+1,(i+1)*kz+j+1),(i*kz+j,(i+1)*kz+j+1,(i+1)*kz+j))])
    if nx:
        for _ in range(nb):t,z=r.uniform(.12,.88),r.uniform(-.7,.7);a=r.uniform(.6,1.2)*gros;mo.boule(m,x0+(x1-x0)*t,y+h*np.sin(pi*t)**.6*np.sqrt(1-z*z)-a*.9,z*w,a,a*1.8,sb(co,r.uniform(.82,1.2)),6)
def fut(m,nx,x,z,r,y0,y1,co,cer=None,n=16,ventre=.06):
    """un tonneau, une cuve ou un bidon debout"""
    h=y1-y0;k=n if nx else 7;m.tour(x,z,[(r*.92,y0),(r*(1+ventre*.7),y0+h*.25),(r*(1+ventre),y0+h*.5),(r*(1+ventre*.7),y0+h*.75),(r*.92,y1-.02),(r*.84,y1),(0,y1)],co,k)
    if cer and nx:[m.tour(x,z,[(r*(1+ventre*g)+.002,y0+h*f-.04),(r*(1+ventre*g)+.022,y0+h*f-.02),(r*(1+ventre*g)+.022,y0+h*f+.02),(r*(1+ventre*g)+.002,y0+h*f+.04)],cer,k) for f,g in((.12,.3),(.35,.85),(.65,.85),(.88,.3))]
def rondin(m,nx,x0,x1,y,z,r,co,bout):vn.rx(m,y,z,[(0,x0),(r,x0),(r,x1),(0,x1)],co,12 if nx else 6);[m.add(np.r_[[(x,y,z)],[(x,y+r*.86*np.cos(a),z+r*.86*np.sin(a)) for a in np.linspace(0,2*pi,11)[:-1]]],(s,0,0),bout,[[0,i+1,(i+1)%10+1] for i in range(10)]) for x,s in((x0-.012,-1),(x1+.012,1)) if nx]
def pile(m,nx,x0,x1,y,r,rangs,co,bout,w=1.2,serre=1):
    for j,n in enumerate(rangs):
        for i in range(n):rondin(m,nx,x0+.10*((i+j)%2),x1-.10*((i*2+j)%3)*.6,y+r+j*r*1.74*serre,(i-(n-1)/2)*2*r,r*.98,sb(co,(.92,1.05,1.)[(i+j)%3]),bout)
def citerne(m,nx,x0,x1,r,y,co,cer=(),dome=1,ech=1,co2=None):
    k=28 if nx else 12;vn.rx(m,y,0,[(0,x0-.02),(r*.5,x0),(r*.85,x0+.10),(r,x0+.30),(r,x1-.30),(r*.85,x1-.10),(r*.5,x1),(0,x1+.02)],co,k)
    for f,c_,l in cer:x=x0+(x1-x0)*f;vn.rx(m,y,0,[(r+.002,x-l),(r+.014,x-l+.01),(r+.014,x+l-.01),(r+.002,x+l)],c_,k)
    nx and [vn.rx(m,y,0,[(r+.002,x-.05),(r+.025,x-.04),(r+.025,x+.04),(r+.002,x+.05)],sb(co,.8) if sum(co[:3])>.6 else C('#4a4e54'),k) for x in(x0+.9,x1-.9)]
    if dome:m.tour((x0+x1)/2,0,[(.42,y+r-.12),(.42,y+r+.16),(.36,y+r+.24),(0,y+r+.27)],sb(co,.92),16 if nx else 7);nx and galet(m,(x0+x1)/2-1.0,(x0+x1)/2+1.0,y+r+.02,y+r+.07,-.62,.62,C(GR),.1,2)
    if nx and ech:
        A=np.linspace(-1.05,1.0,9);xc=(x0+x1)/2+.55;R_=r+.07      # l'echelle suit la rondeur de la cuve
        for s in(-1,1):
            Q=[(y+R_*np.sin(a),s*R_*np.cos(a)) for a in A];[m.barre((xc+d,*a),(xc+d,*b),.022,FER,5) for a,b in zip(Q[:-1],Q[1:]) for d in(-.2,.2)];[m.barre((xc-.2,*a),(xc+.2,*a),.018,FER,4) for a in Q[1:]]
    for x in(x0+.8,x1-.8):galet(m,x-.18,x+.18,1.10,y-r*.55,-r*.8,r*.8,C(NO),.08,2)
def couvert(m,nx,X,c1,ct,H=3.30,porte=1,lat=1,y0=1.10,w=1.38,cb=None,claire=0,ht=.42):
    """une caisse de planches sous un toit rond"""
    x=X-.12;co=C(c1)
    if claire:
        for y in np.arange(y0+.12,H-.15,.30):
            for s in(-1,1):m.boite(-x,x,y,y+.17,*sorted((s*(w-.07),s*w)),co,0)
            for s in(-1,1):m.boite(*sorted((s*(x-.07),s*x)),y,y+.17,-w,w,co,0)
        for f in np.linspace(-x+.06,x-.06,6 if nx else 3):[m.boite(f-.06,f+.06,y0,H,*sorted((s*(w-.02),s*(w+.05))),sb(co,.8),0) for s in(-1,1)]
    else:
        c=Caisse(-x,x,w,None,None,2);c.anneau(m,[(0,y0-.04),(0,H)],co)
        if nx and lat:
            for f in np.linspace(-x+.05,x-.05,max(5,int(2*X/.95))):[m.boite(f-.045,f+.045,y0,H,*sorted((s*(w-.01),s*(w+.045))),sb(co,.78),0) for s in(-1,1)]
            for s in(-1,1):[m.barre((-x,y,s*(w+.012)),(x,y,s*(w+.012)),.016,sb(co,.82),4) for y in np.arange(y0+.35,H-.1,.30)]
    if porte:
        for s in(-1,1):
            vitre(m,-.95,.95,y0+.05,H-.22,w+.05,sb(co,1.12),s,.02,.06,nx)
            if nx:m.barre((-1.0,H-.16,s*(w+.09)),(2.0,H-.16,s*(w+.09)),.03,FER,5);m.barre((-.9,y0+.12,s*(w+.085)),(.9,H-.30,s*(w+.085)),.035,sb(co,.8),4);m.barre((.72,2.0,s*(w+.10)),(.72,2.45,s*(w+.10)),.03,LAI,5)
    if cb:[m.quad((-x,y0+.02,s*(w+.055)),(x,y0+.02,s*(w+.055)),(x,y0+.16,s*(w+.055)),(-x,y0+.16,s*(w+.055)),C(cb),(0,0,s)) for s in(-1,1)]
    toit(m,-X-.02,X+.02,w+.10,H,ht,C(ct),nx)
def bords(m,nx,X,h,co,y=1.10,w=1.38,t=0):
    """un tombereau : quatre bords de planches et leurs montants"""
    x=X-.10;c=C(co)
    for s in(-1,1):m.boite(-x,x,y,y+h,*sorted((s*(w-.09),s*w)),c,.03 if nx else 0);m.boite(*sorted((s*(x-.09),s*x)),y,y+h,-w,w,c,0)
    if nx:
        for s in(-1,1):[m.boite(f-.05,f+.05,y-.05,y+h+.02,*sorted((s*(w-.01),s*(w+.06))),C(NO),0) for f in np.linspace(-x+.3,x-.3,max(3,int(X)))];[m.barre((-x,y+h*q,s*(w+.012)),(x,y+h*q,s*(w+.012)),.014,sb(c,.8),4) for q in(.33,.66)]
    m.boite(-x+.06,x-.06,y+.02,y+h*.55,-w+.05,w-.05,sb(c,.6),0)
def bocks(m,nx,X,n=4,h=1.2,w=1.36,co=NO):[m.boite(x-.05,x+.05,1.0,1.10+h,*sorted((s*(w-.08),s*w)),C(co),.02 if nx else 0) for x in np.linspace(-X+.6,X-.6,n) for s in(-1,1)]
def bete(m,nx,x,z,co,h=1.25,sx=1):
    y=1.14;mo.boule(m,x,y+h*.42,z,.40,h*.55,co,9 if nx else 5);mo.boule(m,x-.42*sx,y+h*.42,z,.36,h*.5,co,8 if nx else 5);mo.boule(m,x+.62*sx,y+h*.72,z,.19,h*.32,co,8 if nx else 5)
    nx and [m.barre((x+d,y,z+e),(x+d,y+h*.5,z+e),.06,sb(co,.85),5) for d in(-.5,.25) for e in(-.17,.17)]
def autom(m,nx,x,y,z,co,an=1):
    """une petite auto posee sur le wagon"""
    if an:loft(m,[(x-1.75,.60,y+.32,y+.75,.6),(x-1.5,.74,y+.25,y+.92,.5),(x+1.3,.74,y+.25,y+.88,.5),(x+1.75,.62,y+.30,y+.68,.6)],co,4 if nx else 1);loft(m,[(x-1.2,.52,y+.85,y+.95,.5),(x-.75,.60,y+.85,y+1.38,.45),(x+.35,.60,y+.85,y+1.38,.45),(x+.95,.55,y+.85,y+.92,.5)],VIT,4 if nx else 1);loft(m,[(x-.72,.60,y+1.34,y+1.42,.6),(x+.33,.60,y+1.34,y+1.42,.6)],co,3 if nx else 1)
    else:loft(m,[(x-1.4,.55,y+.45,y+.95,.4),(x+.2,.60,y+.45,y+.95,.4)],co,3 if nx else 1);loft(m,[(x+.2,.42,y+.45,y+.95,.6),(x+1.35,.38,y+.45,y+.88,.6)],co,4 if nx else 1);loft(m,[(x-1.35,.58,y+1.65,y+1.75,.6),(x+.35,.58,y+1.65,y+1.75,.6)],C(NO),3 if nx else 1);nx and [m.barre((x+d,y+.95,s*.52+z),(x+d,y+1.68,s*.52+z),.025,LAI,4) for d in(-1.2,.25) for s in(-1,1)];nx and [mo.boule(m,x+1.4,y+.72,z+e,.10,.2,LAI,7) for e in(-.36,.36)]
    for d in(-1.05,1.05):
        for s in(-1,1):rn.roue(m,x+d,y+.30,.30,z+.62,s,fin=nx and not an)
def plat(m,nx,q):
    """le chassis de tous les wagons, puis ce qu'il porte"""
    X=q['X'];co=C(q.get('pl',NO));m.boite(-X,X,.88,1.10,-1.36,1.36,co,.06 if nx else 0);m.boite(-X+.15,X-.15,.70,.90,-.62,.62,C(NO),0)
    if q['axes']==2:
        e=q.get('emp',X*.58)
        for x in(-e,e):
            for s in(1,-1):rn.roue(m,x,.50,.50,.80,s,jante=C(q.get('crr','#a8352a')),etr=1,fin=nx);nx and (m.boite(x-.15,x+.15,.38,.74,*sorted((s*.90,s*1.05)),FER,.04),m.barre((x-.60,.82,s*.98),(x+.60,.82,s*.98),.045,FER,5))
    else:[bogie(m,s*(X-1.75),.46,nx,.95) for s in(-1,1)]
    for sx in(-1,1):galet(m,*sorted((sx*(X-.10),sx*(X+.03))),.82,1.12,-1.25,1.25,C(q.get('trav',NO)),.05,2 if nx else 1);q['cle']=='wneige' and sx>0 or tampons(m,sx*(X+.0),sx,nx)
    if nx:[(m.boite(sx*(X-.45)-.18,sx*(X-.45)+.18,.55,.60,*sorted((s*1.05,s*1.32)),FER,0),[m.barre((sx*(X-.45)+d,.57,s*1.24),(sx*(X-.45)+d,.92,s*1.24),.022,FER,4) for d in(-.15,.15)]) for sx in(-1,1) for s in(-1,1)]
    q['f'](m,nx,X)
SIM={}
def fr(k,axes,f,**q):R[k]=(plat,dict(axes=axes,f=f,cle=k,**q))
fr('t1',2,lambda m,n,X:(bords(m,n,X,.95,BO),tas(m,n,-X+.25,X-.25,1.24,1.90,.62,C('#1d1f23'))))
fr('g1',2,lambda m,n,X:(pile(m,n,-X+.2,X-.2,1.12,.27,(4,3,2),C('#8a5a34'),C('#e2c08a')),bocks(m,n,X,3,1.35)))
fr('m1',2,lambda m,n,X:couvert(m,n,X,'#8c3328','#5c6166'))
fr('c1',2,lambda m,n,X:(couvert(m,n,X,'#a89a78','#5c6166'),fut(m,n,1.2,0,.20,3.62,3.95,C(NO),None,12,0)))
def colis(m,n,X):
    bords(m,n,X,.42,BO);r=np.random.default_rng(4);x=-X+.5
    while x<X-.6:l=r.uniform(.7,1.1);[(lambda h,co:(m.boite(x,x+l-.08,1.14,1.14+h,z-.55,z+.55,co,.05),n and [m.boite(x+.12,x+.2,1.14,1.15+h,z-.56,z+.56,sb(co,.78),0),m.boite(x+l-.28,x+l-.2,1.14,1.15+h,z-.56,z+.56,sb(co,.78),0)]))(r.uniform(.7,1.4),C(('#b98a54','#8a5a34','#d8b98a','#a86a3c')[r.integers(4)])) for z in(-.62,.62)];x+=l
fr('wcolis',2,colis)
def bennes(m,n,X):
    for x in np.linspace(-X+1.15,X-1.15,4):loft(m,[(x-.98,.72,1.45,2.35,.2),(x+.98,.72,1.45,2.35,.2)],C('#7d868c'),3 if n else 1);tas(m,n,x-.9,x+.9,.66,2.30,.34,C('#1d1f23'),nb=7);[m.barre((x+d,1.28,-.7),(x+d,1.28,.7),.17,FER,9 if n else 5) for d in(-.6,.6)]
fr('xmine',2,bennes)
def charrettes(m,n,X):
    for x,co in((-X*.48,'#a8352a'),(X*.48,'#2f7a5a')):
        m.boite(x-1.0,x+1.0,1.75,1.85,-.75,.75,C(BO),0);[m.boite(x-1.0,x+1.0,1.85,2.30,*sorted((s*.70,s*.76)),C(co),.03 if n else 0) for s in(-1,1)]
        for s in(-1,1):
            if n:from autos_neuves import rayons;rayons(m,x,1.72,.98,.60,s,C(BO),12)
            else:m.barre((x,1.72,s*.9),(x,1.72,s*1.02),.60,C(BO),8)
            m.barre((x+.9,1.8,s*.45),(x+2.0,1.35,s*.40),.05,C(BO),6 if n else 3)
fr('xcharr',2,charrettes,pl=BO)
def paille(m,n,X):
    k=int(2*X/1.35);l=(2*X-.5)/k
    for j in range(4 if n else 1):
        for i in range(k if n else 1):[galet(m,-X+.25+i*l+(.04 if n else 0),-X+.25+(i+1)*l-.04 if n else X-.25,1.12+j*.56,1.12+(j+1)*.56-.03 if n else 3.3,*z,sb(C('#e2bd52'),(.94,1.04,1.)[(i+j)%3]),.14,3 if n else 1) for z in((-1.25,-.02),(.02,1.25))]
    n and [m.barre((x,3.38,-1.3),(x,3.38,1.3),.025,C(BO),4) for x in np.linspace(-X+.9,X-.9,4)]
fr('xpaille',2,paille,pl=BO)
fr('xpave',2,lambda m,n,X:(bords(m,n,X,.38,GR),[galet(m,x,x+.52,1.30+j*.34,1.62+j*.34,z,z+.52,sb(C('#a9a9a4'),(.9,1.05,1.)[(int(x*9)+j)%3]),.10,2 if n else 1) for j in range(3) for x in np.arange(-X+.3+j*.3,X-.75-j*.3,.56 if n else 1.2) for z in np.arange(-1.15+j*.26,.7-j*.2,.56)]))
fr('wbetail',2,lambda m,n,X:(couvert(m,n,X,BO,'#5c6166',claire=1,porte=0),[bete(m,n,x,z,C(co),1.35,s) for x,z,co,s in((-2.6,.35,'#efe6d8',1),(-.6,-.4,'#8a5a34',1),(1.2,.4,'#efe6d8',-1),(2.7,-.3,'#5a3a28',-1))]))
fr('xpot',2,lambda m,n,X:([(fut(m,n,x,z,.40,1.12,2.0,C('#c86f3c'),None,14,.22),m.tour(x,z,[(.30,1.98),(.36,2.10),(.30,2.12)],C('#b85f30'),12 if n else 6),n and [mo.boule(m,x+a,2.05,z+b,.20,.42,C('#4f9a48'),7) for a,b in((-.12,0),(.13,.09),(0,-.12))]) for x in np.linspace(-X+.8,X-.8,5) for z in(-.65,.65)]),pl=BO)
fr('xsel',2,lambda m,n,X:(bords(m,n,X,.80,BO),tas(m,n,-X+.3,0,1.2,1.7,1.15,C('#f4f4f0'),1,.07),tas(m,n,-.1,X-.3,1.2,1.7,1.25,C('#f8f8f4'),2,.07)))
fr('xliege',2,lambda m,n,X:([[pile(m,n,x0,x1,1.12,.30,(4,3,2),C('#b5794a'),C('#d8a878'))] for x0,x1 in((-X+.2,-.05),(.05,X-.2))],bocks(m,n,X,3,1.5)))
fr('k1',2,lambda m,n,X:citerne(m,n,-X+.35,X-.35,1.02,2.22,C('#24262b'),((.75,C('#d9ab4a'),.10),)))
fr('o1',2,lambda m,n,X:(bords(m,n,X,.80,'#6a5648'),tas(m,n,-X+.25,X-.25,1.22,1.78,.60,C('#b04a34'))))
fr('wfoudre',2,lambda m,n,X:[(fut(m,n,x,0,1.02,1.12,3.15,C('#a8703c'),C(NO),24,.08),fut(m,n,x,0,.18,3.12,3.32,LAI,None,10,0)) for x in(-X*.46,X*.46)],pl=BO)
fr('wfrein',2,lambda m,n,X:(couvert(m,n,X-.55,'#8a5238','#5c6166',porte=0),galet(m,-X+.05,-X+1.1,2.9,4.0,-.55,.55,C('#8a5238'),.12,3 if n else 1),toit(m,-X-.05,-X+1.2,.65,3.98,.18,C('#5c6166'),n),[vitre(m,-X+.25,-X+.9,3.25,3.75,.55,VIT,s,.02,.06,n) for s in(-1,1)],m.barre((X-.3,1.1,1.1),(X-.3,2.0,1.1),.03,LAI,5),m.barre((X-.3,2.0,-1.1),(X-.3,2.0,1.1),.03,LAI,5),m.barre((X-.3,1.1,-1.1),(X-.3,2.0,-1.1),.03,LAI,5)))
def chevaux(m,n,X):
    couvert(m,n,X,'#6b3a28','#8f979b',porte=0)
    for x in(-X*.5,X*.5):
        for s in(-1,1):vitre(m,x-.5,x+.5,2.15,2.95,1.42,C('#241a16'),s,.02,.08,n);mo.boule(m,x+.05,2.18,s*1.46,.20,.55,C('#a86a3c' if x<0 else '#d8c8b0'),9 if n else 5);n and (mo.boule(m,x+.05,2.10,s*1.62,.12,.30,C('#8a5230'),7),m.barre((x-.5,2.15,s*1.47),(x+.5,2.15,s*1.47),.03,LAI,5))
fr('xchev',2,chevaux)
fr('xocre',2,lambda m,n,X:(bords(m,n,X,.60,BO),[tas(m,n,x-1.25,x+1.25,1.1,1.6,.95,C(co),i,.05,14) for i,(x,co) in enumerate(((-X*.6,'#e2a92e'),(0,'#d9702a'),(X*.6,'#b03428')))]))
def traverses(m,n,X):
    for j in range(5):
        for z in np.linspace(-1.0,1.0,5 if n else 2):m.boite(-X+.35+.1*(j%2),X-.35-.1*(j%2),1.13+j*.28,1.13+j*.28+.22,z-.19 if n else z-.95*(z>0),z+.19 if n else z+.95*(z<0),sb(C('#5a3a2a'),(.9,1.1,1.)[(j+int(z*4))%3]),0)
    bocks(m,n,X,4,1.5)
fr('xtrav',2,traverses)
def bache(m,n,X):
    bords(m,n,X,.55,BO);k=13 if n else 5;A=np.linspace(-pi/2,pi/2,k);L=np.linspace(-X+.12,X-.12,9 if n else 3);P=np.array([[(x,1.62+(1.18+.07*np.cos(i*1.57*2))*np.cos(a)**.7,1.42*np.sin(a)) for a in A] for i,x in enumerate(L)]);N=np.array([[(0,np.cos(a)+.05,np.sin(a)) for a in A] for _ in L]);co=C('#5c7a42');n_=len(L)
    m.add(P.reshape(-1,3),N.reshape(-1,3),co,[t for i in range(n_-1) for j in range(k-1) for t in((i*k+j,i*k+j+1,(i+1)*k+j+1),(i*k+j,(i+1)*k+j+1,(i+1)*k+j))]);[m.add(np.vstack([[(L[i],1.62,0)],P[i]]),(s,0,0),sb(co,.9),[[0,a+1,a+2] for a in range(k-1)]) for i,s in((0,-1),(-1,1))]
    n and [m.barre((x,1.68,s*1.44),(x,1.25,s*1.44),.02,C('#efe6cc'),4) for x in L[1:-1] for s in(-1,1)]
fr('wbache',2,bache)
fr('xvign',2,lambda m,n,X:[(fut(m,n,x,0,1.02,1.12,2.0,C('#a8703c'),C(NO),22,.03),[mo.boule(m,x+.72*np.sqrt(f)*np.cos(f*47),1.86+.28*(1-f),.72*np.sqrt(f)*np.sin(f*47),.20,.36,sb(C('#5a2a6a'),.85+.4*(i%3)/2),7 if n else 4) for i,f in enumerate(np.linspace(.02,1,16 if n else 5))],n and mo.boule(m,x+.3,2.2,.3,.16,.2,C('#4f9a48'),6)) for x in(-X*.62,0,X*.62)],pl=BO)
def rails(m,n,X):
    for j in range(4):
        for z in np.linspace(-1.05,1.05,7 if n else 1):(m.boite(-X+.2,X-.2,1.14+j*.22,1.17+j*.22,z-.13,z+.13,C('#8a6a54'),0),m.boite(-X+.2,X-.2,1.17+j*.22,1.31+j*.22,z-.05,z+.05,C('#a8785c'),0)) if n else m.boite(-X+.2,X-.2,1.14+j*.22,1.32+j*.22,-1.1,1.1,C('#8a6a54'),0)
    bocks(m,n,X,6,1.15,co='#8f979b')
fr('xrail',4,rails)
fr('xtabac',2,lambda m,n,X:(couvert(m,n,X,'#8a5a34','#c9bfa8'),m.boite(-X+.5,-X+1.3,3.5,3.95,-.4,.4,C('#6a4428'),0),m.boite(-X+.3,-X+1.5,3.95,4.05,-.6,.6,C(NO),0)))
def ouvert(m,n,X,ct,co,h=3.25):[m.boite(x-.05,x+.05,1.1,h,*sorted((s*1.26,s*1.36)),C(co),0) for x in np.linspace(-X+.2,X-.2,4) for s in(-1,1)];toit(m,-X-.02,X+.02,1.48,h,.38,C(ct),n)
fr('xlait',2,lambda m,n,X:(ouvert(m,n,X,'#efe6cc','#2f5f8a'),[m.boite(-X+.15,X-.15,1.1,1.55,*sorted((s*1.30,s*1.36)),C('#3f74a8'),0) for s in(-1,1)],[m.tour(x,z,[(.22,1.12),(.24,1.18),(.24,1.62),(.14,1.80),(.14,1.90),(.18,1.92),(.18,1.98),(0,2.0)],C('#c9ced0'),11 if n else 5) for x in np.arange(-X+.55,X-.4,.56 if n else 1.2) for z in(-.95,-.32,.32,.95)]))
fr('xdyn',2,lambda m,n,X:(couvert(m,n,X,'#d9a52e','#2b2e33',cb='#23262b'),m.barre((X-.5,3.6,0),(X-.5,4.25,0),.03,C(NO),6),m.boite(X-1.15,X-.5,3.95,4.25,-.02,.02,C('#c23a2c'),0),[(vn.rz(m,X*.62,2.2,s,[(.34,1.44),(.34,1.46),(0,1.47)],C('#c23a2c'),16 if n else 6)) for s in(-1,1)]))
def poutres(m,n,X):
    for j in range(3):
        for z in(-.85,0,.85):
            y=1.13+j*.46;m.boite(-X+.25,X-.25,y,y+.07,z-.32,z+.32,C('#8f9aa2'),0);m.boite(-X+.25,X-.25,y+.33,y+.40,z-.32,z+.32,C('#9aa5ad'),0);m.boite(-X+.25,X-.25,y+.07,y+.33,z-.06,z+.06,C('#7d8890'),0)
    bocks(m,n,X,3,1.5)
fr('a1',2,poutres,pl=BO)
fr('xolive',2,lambda m,n,X:(bords(m,n,X,.55,'#5f7a42'),[(fut(m,n,x,z,.32,1.4,1.95,C('#a8703c'),None,12,.02),m.barre((x,1.9,z),(x+.05,2.45,z),.06,C('#6a5038'),6 if n else 3),[mo.boule(m,x+a,2.25+b,z+c_,.30,.5,C(co),8 if n else 4) for a,b,c_,co in((0,.18,0,'#7a9a5a'),(-.2,0,.12,'#6a8a4c'),(.2,.02,-.12,'#86a468'))]) for x in np.linspace(-X+.8,X-.8,4) for z in(-.6,.6)]))
fr('xmarb',2,lambda m,n,X:([galet(m,a,b,1.30,h,-1.05,1.05,C('#efece4'),.14,4 if n else 1) for a,b,h in((-X+.35,-.1,2.75),(.25,X-.35,2.35))],[m.boite(x-.08,x+.08,1.1,1.30,-1.2,1.2,C(BO),0) for x in(-X+.8,-.7,.8,X-.8)],n and [m.barre((x,1.15,s*1.30),(x+d,2.3,s*1.08),.02,ACI,4) for x,d in((-X*.55,.3),(X*.5,-.3)) for s in(-1,1)]))
fr('xpot2',4,lambda m,n,X:(pile(m,n,-X+.15,X-.15,1.14,.17,(6,5,4),C('#7a5438'),C('#d8b088')),bocks(m,n,X,4,1.3,co='#8f979b')))
def claie(m,n,X,h,co):
    for y in np.arange(1.2,1.1+h,.24):[m.boite(-X+.12,X-.12,y,y+.13,*sorted((s*1.28,s*1.34)),C(co),0) for s in(-1,1)];[m.boite(*sorted((s*(X-.18),s*(X-.12))),y,y+.13,-1.32,1.32,C(co),0) for s in(-1,1)]
    [m.boite(x-.05,x+.05,1.1,1.2+h,*sorted((s*1.32,s*1.40)),sb(C(co),.8),0) for x in np.linspace(-X+.2,X-.2,5) for s in(-1,1)]
def vrac(m,n,X,y,coul,r=.17,k=5,nb=70):
    g=np.random.default_rng(k);[mo.boule(m,g.uniform(-X+.45,X-.45),y+g.uniform(-.06,.10),g.uniform(-1.05,1.05),r,r*1.8,C(coul[g.integers(len(coul))]),6 if n else 4) for _ in range(nb if n else 14)];m.boite(-X+.2,X-.2,1.12,y+.04,-1.26,1.26,sb(C(coul[0]),.8),0)
fr('xtourbe',2,lambda m,n,X:(claie(m,n,X,1.15,BO),vrac(m,n,X,2.05,('#e2a8b8','#d890a8','#ecc4cc'))))
fr('xglace',2,lambda m,n,X:(couvert(m,n,X,'#dfeef4','#8fc4dc'),[(m.boite(x-.42,x+.42,3.55,3.90,-.42,.42,C('#eef6f8'),.05),galet(m,x-.28,x+.28,3.88,4.08,-.28,.28,C('#a8dcf0'),.08,3 if n else 1)) for x in(-X*.6,0,X*.6)]),crr='#7d868c')
def dames(m,n,X):
    claie(m,n,X,.55,BO)
    for x in np.arange(-X+.62,X-.4,.78):
        for z in(-.85,0,.85):fut(m,n,x,z,.33,1.12,1.55,C('#c8a060'),None,12,.05);m.tour(x,z,[(.34,1.5),(.34,1.75),(.24,1.98),(.08,2.10),(.08,2.28),(0,2.29)],C('#6fc0a0'),13 if n else 6);n and m.tour(x,z,[(.07,2.26),(.07,2.36),(0,2.37)],C(BO),7)
fr('xverre',2,dames)
def pancarte(m,n,x,y,s,l,h,co,dx=1.44):vitre(m,x-l,x+l,y-h,y+h,dx,co,s,.03,.08,n)
fr('wchamp',2,lambda m,n,X:(couvert(m,n,X,'#24493a','#d9b95a',cb='#d9ab4a'),[(vn.rz(m,X*.6,2.3,s,[(.42,1.45),(.42,1.47),(0,1.48)],C('#d9ab4a'),18 if n else 6),vitre(m,X*.6-.09,X*.6+.09,2.02,2.36,1.47,C('#24493a'),s,.03,.05,n),vitre(m,X*.6-.04,X*.6+.04,2.34,2.58,1.47,C('#24493a'),s,.03,.02,n)) for s in(-1,1)]))
def volailles(m,n,X):
    ouvert(m,n,X,'#4f8a5a',BO);g=np.random.default_rng(3)
    for j in range(4):
        y=1.12+j*.52;m.boite(-X+.2,X-.2,y,y+.05,-1.28,1.28,C(BO),0)
        for x in np.linspace(-X+.6,X-.6,6):
            for s in(-1,1):
                if g.random()<.75:co=C(('#f4f0e6','#f4f0e6','#b8683c')[g.integers(3)]);mo.boule(m,x,y+.05,s*1.02,.17,.30,co,7 if n else 4);n and (mo.boule(m,x+.15,y+.22,s*1.02,.085,.17,co,6),mo.boule(m,x+.16,y+.36,s*1.02,.035,.07,C('#c23a2c'),5))
    n and [m.barre((x,1.12,s*1.30),(x,3.2,s*1.30),.016,C(BO),4) for x in np.linspace(-X+.3,X-.3,20) for s in(-1,1)]
fr('xvol',2,volailles)
fr('ybaigneurs',2,lambda m,n,X:(ouvert(m,n,X,'#2f8ab8','#f4efe0'),[(m.boite(x-.22,x+.22,1.12,1.52,-1.15,1.15,C(BO),.04 if n else 0),m.boite(x-.30,x-.22,1.5,2.05,-1.15,1.15,C(BO),.03 if n else 0)) for x in np.linspace(-X+.9,X-.6,5)],rn.gens(m,n,[(x+.05,1.15,z) for i,x in enumerate(np.linspace(-X+.9,X-.6,5)) for z in((-.7,.1),(.65,),(-.2,.8),(-.7,.5),(.0,))[i]],0)),trav='#2f8ab8')
fr('xbier',2,lambda m,n,X:(couvert(m,n,X,'#efe6cc','#3f7a4a',cb='#3f7a4a'),[(vitre(m,-X*.62-.32,-X*.62+.32,1.75,2.55,1.44,C('#e2a92e'),s,.05,.10,n),[mo.boule(m,-X*.62+a,2.48,s*1.47,.15,.26,C('#fbf8ee'),7 if n else 4) for a in(-.22,0,.22)]) for s in(-1,1)]))
fr('wprim',2,lambda m,n,X:(couvert(m,n,X,BO,'#e6e8e4',claire=1,porte=0),[(m.boite(-X+.3,X-.3,1.15+j*.62,1.20+j*.62,-1.2,1.2,C(BO),0),[mo.boule(m,x,1.18+j*.62,s*1.05,.16,.30,C(('#d9402a','#e2902a','#7ab04a','#e2c83a','#8a3a6a')[(i+j)%5]),6 if n else 4) for i,x in enumerate(np.linspace(-X+.5,X-.5,14 if n else 5)) for s in(-1,1)]) for j in range(3)]))
def grue(m,n,X):
    m.tour(-X*.35,0,[(.95,1.10),(.95,1.28),(.7,1.30)],C(GR),16 if n else 7);galet(m,-X*.35-1.2,-X*.35+1.0,1.30,2.7,-.95,.95,C('#8a5238'),.2,4 if n else 1);toit(m,-X*.35-1.3,-X*.35+1.1,1.05,2.68,.25,C(NO),n);[vitre(m,-X*.35-.1,-X*.35+.75,1.85,2.45,.95,VIT,s,.02,.07,n) for s in(-1,1)];fut(m,n,-X*.35-.8,0,.12,2.8,3.5,C(NO),None,10,0)
    a,b=np.array((-X*.35+.8,1.7)),np.array((X+.2,5.4))
    for z in(-.35,.35):
        for d in(0,.32):m.barre((a[0],a[1]+d,z),(b[0],b[1]+d*.4,z*.5),.045,C('#e2b23a'),5 if n else 3)
    n and [m.barre((*(a+(b-a)*t),z*(1-.5*t)*.35),(*(a+(b-a)*(t+.09)+[0,.28*(1-t*.6)]),z*(1-.5*t)*.35),.025,C('#e2b23a'),4) for t in np.arange(0,.9,.1) for z in(-1,1)];m.barre((b[0],b[1],0),(b[0],1.9,0),.022,FER,4);mo.boule(m,b[0],1.6,0,.16,.32,C('#c23a2c'),8 if n else 5)
fr('wgrue',2,grue)
fr('xcirq',2,lambda m,n,X:(m.boite(-X+.1,X-.1,1.1,1.35,-1.36,1.36,C('#c23a2c'),0),toit(m,-X-.02,X+.02,1.48,3.2,.38,C('#c23a2c'),n),[m.barre((x,1.35,s*1.30),(x,3.2,s*1.30),.028,LAI,5 if n else 3) for x in np.linspace(-X+.15,X-.15,20 if n else 8) for s in(-1,1)],bete(m,n,-X*.45,0,C('#d99a3a'),1.4,1),n and (mo.boule(m,-X*.45+.55,1.95,0,.33,.62,C('#8a4a22'),10),mo.boule(m,-X*.45+.68,2.03,0,.22,.42,C('#d99a3a'),9)),m.boite(-.05,.05,1.35,3.2,-1.3,1.3,C('#c23a2c'),0),bete(m,n,X*.45,0,C('#6a4a34'),1.75,-1)),trav='#c23a2c')
fr('wfleur',2,lambda m,n,X:(couvert(m,n,X,'#f0ead6','#6fae8a',cb='#6fae8a'),[(m.barre((x,1.25,s*1.47),(x,1.7+.2*(i%2),s*1.47),.025,C('#4f9a48'),4),vn.rz(m,x,1.78+.2*(i%2),s,[(.16,1.47),(.14,1.50),(0,1.51)],C(('#d9402a','#e2c83a','#b85aa8','#3f7ad0','#e27aa0')[i%5]),9 if n else 5)) for i,x in enumerate(np.r_[np.linspace(-X+.4,-1.25,5),np.linspace(1.25,X-.4,5)]) for s in(-1,1)]))
fr('xhuit',2,lambda m,n,X:(bords(m,n,X,.35,'#3f7a8a'),[(fut(m,n,x,z,.38,1.3+j*.42,1.68+j*.42,C('#b98a54'),None,12,.05),n and [mo.boule(m,x+a,1.62+j*.42,z+b,.15,.16,C('#aab4b8'),6) for a,b in((-.15,.1),(.15,.08),(0,-.16))]) for j in range(2) for x in np.linspace(-X+.7+j*.4,X-.7-j*.4,6-j) for z in((-.85,0,.85),(-.42,.42))[j]]),crr='#7d868c')
fr('f1',2,lambda m,n,X:(citerne(m,n,-X+1.15,X-.3,.98,2.18,C('#d9892a'),((.75,C('#c23a2c'),.09),)),galet(m,-X+.1,-X+.95,1.1,3.4,-.8,.8,C('#8a5238'),.10,3 if n else 1),toit(m,-X,-X+1.05,.9,3.38,.22,C(GR),n)))
def chasse(m,n,X):
    couvert(m,n,X-1.0,'#8a5238','#c9ced0',porte=0,H=3.1);[vitre(m,x-.4,x+.4,2.1,2.75,1.43,VIT,s,.02,.08,n) for x in(-1.6,.4) for s in(-1,1)];z=1.52
    P=lambda x,y,zz:(x,y,zz);x0,x1=X-1.1,X+.35;co=C('#c23a2c');k=9 if n else 3;G=[[(x0+(x1-x0)*(1-abs(t))**.8*(1-.55*u**1.4),.28+u*2.3,t*z) for t in np.linspace(-1,1,2*k+1)] for u in np.linspace(0,1,k)];rn.nappe(m,rn.dehors(np.array(G),np.array([1.,.2,0])),co,False);m.boite(x0-.1,x0+.05,.3,2.55,-z,z,sb(co,.8),0);[lanterne(m,x0+.1,2.85,s*.9,1,n,.17,LAI) for s in(-1,1)]
fr('wneige',2,chasse,trav='#c23a2c')
fr('xruche',2,lambda m,n,X:[(m.boite(x-.34,x+.34,1.22,1.30,z-.34,z+.34,C(BO),0),[m.boite(x-.30,x+.30,1.30+j*.30,1.58+j*.30,z-.30,z+.30,C(co),.04 if n else 0) for j in range(3)],m.boite(x-.36,x+.36,2.2,2.28,z-.36,z+.36,C('#c9ced0'),0),n and m.boite(x-.12,x+.12,1.34,1.40,z+.29,z+.32,C(NO),0)) for i,x in enumerate(np.linspace(-X+.7,X-.7,5)) for z,co in((-.65,('#e2b23a','#6f9fd0','#8fc06a','#e28a6a','#f0ead6')[i]),(.65,('#8fc06a','#f0ead6','#e2b23a','#6f9fd0','#e28a6a')[i]))],pl='#7aa84a')
fr('wmaree',2,lambda m,n,X:(couvert(m,n,X,'#e6eef0','#2a5a8a',cb='#2a5a8a'),[(vn.rz(m,X*.6,2.3,s,[(.30,1.45),(.30,1.47),(0,1.48)],C('#3f7ab0'),16 if n else 6),m.add([(X*.6-.25,2.3,s*1.465),(X*.6-.58,2.52,s*1.465),(X*.6-.58,2.08,s*1.465)],(0,0,s),C('#3f7ab0'),[[0,1,2]])) for s in(-1,1)]),crr='#7d868c')
fr('xavion',2,lambda m,n,X:(galet(m,-X+.2,.6,1.1,3.0,-1.25,1.25,C('#d8c08a'),.15,3 if n else 1),toit(m,-X+.05,.75,1.38,2.98,.30,C(GR),n),[vitre(m,-1.3,-.4,1.9,2.6,1.25,VIT,s,.02,.08,n) for s in(-1,1)],[fut(m,n,x,z,.30,1.12,1.95,C(co),C(NO),12,0) for x,z,co in((1.3,.6,'#3f8a5c'),(2.0,.6,'#2a62a8'),(1.35,-.5,'#c23a2c'))],[m.barre((X-.9,1.1,z),(X-.4,3.4,z),.035,C(BO),5) for z in(-.25,.25)],n and [m.barre((X-.9+.5*t,1.1+2.3*t,-.25),(X-.9+.5*t,1.1+2.3*t,.25),.025,C(BO),4) for t in np.linspace(.1,.92,7)]),pl=BO)
def tremie(m,n,x0,x1,co,ta,y1=2.75):
    c=C(co);w=1.38
    for s in(-1,1):m.add([(x0,y1,s*w),(x1,y1,s*w),(x1-.5,1.25,s*.55),(x0+.5,1.25,s*.55)],(0,-.45,s),c,[[0,1,2],[0,2,3]]);m.boite(x0,x1,y1-.02,y1+.10,*sorted((s*(w-.05),s*(w+.06))),sb(c,.8),0)
    m.add([(x1,y1,-w),(x1,y1,w),(x1-.5,1.25,.55),(x1-.5,1.25,-.55)],(1,-.3,0),c,[[0,1,2],[0,2,3]]);m.add([(x0,y1,-w),(x0,y1,w),(x0+.5,1.25,.55),(x0+.5,1.25,-.55)],(-1,-.3,0),c,[[0,1,2],[0,2,3]]);[m.boite(*sorted((x-.0,x+.08*g)),y1-.02,y1+.10,-w,w,sb(c,.8),0) for x,g in((x0,-1),(x1,1))]
    n and [m.barre((x,1.2,s*.7),(x,y1,s*(w+.03)),.05,sb(c,.8),5) for x in np.linspace(x0+.55,x1-.55,max(2,int((x1-x0)/1.3))) for s in(-1,1)];ta and tas(m,n,x0+.1,x1-.1,w-.1,y1-.05,.50,ta)
fr('t2',4,lambda m,n,X:tremie(m,n,-X+.3,X-.3,NO,C('#1d1f23'),2.65))
fr('xchaud',4,lambda m,n,X:(citerne(m,n,-X+.6,X-.6,1.18,2.42,C('#7a3a2a'),dome=0,ech=0),[vn.rx(m,2.42,0,[(1.19,x-.10),(1.24,x-.08),(1.24,x+.08),(1.19,x+.10)],C('#5a2a20'),28 if n else 10) for x in np.linspace(-X+1.6,X-1.6,4)],[m.boite(x-.2,x+.2,1.1,1.75,-1.2,1.2,C(BO),0) for x in(-X*.5,X*.5)],fut(m,n,0,0,.3,3.55,3.82,C('#5a2a20'),None,14,0)))
fr('xcit2',2,lambda m,n,X:[(m.tour(x,0,[(1.0,1.14),(1.05,1.2),(1.05,2.75),(.9,3.0),(.4,3.15),(0,3.18)],C('#2b2e33'),24 if n else 9),m.tour(x,0,[(1.055,2.45),(1.075,2.47),(1.075,2.58),(1.055,2.60)],LAI,24 if n else 9),fut(m,n,x,0,.2,3.12,3.32,LAI,None,10,0),n and m.barre((x+.3,1.15,1.10),(x+.3,2.8,1.08),.025,ACI,5)) for x in(-X*.48,X*.48)])
fr('g2',4,lambda m,n,X:([[m.boite(x-X/3+.25,x+X/3-.25,1.15+j*.20,1.15+j*.20+.16,z-.60,z+.60,sb(C('#d8a868'),(.92,1.05,1.)[(j+i)%3]),0) for j in range(7) for z in(-.62,.62)] for i,x in enumerate((-X*.62,0,X*.62))],[m.boite(*sorted((s*(X-.18),s*(X-.06))),1.1,2.75,-1.3,1.3,C('#5a4634'),0) for s in(-1,1)]))
def treillis(m,n,X):
    co=C('#6a747c')
    for s in(-1,1):
        for y in(1.35,3.2):m.boite(-X+.4,X-.4,y,y+.16,*sorted((s*.95,s*1.15)),co,0)
        L=np.linspace(-X+.5,X-.5,13);[m.barre((a,1.42 if i%2 else 3.28,s*1.05),(b,3.28 if i%2 else 1.42,s*1.05),.06,co,5 if n else 3) for i,(a,b) in enumerate(zip(L[:-1],L[1:]))]
    [m.barre((x,3.28,-1.05),(x,3.28,1.05),.05,co,5 if n else 3) for x in np.linspace(-X+.5,X-.5,7)];[m.boite(x-.12,x+.12,1.1,1.36,-1.2,1.2,C(BO),0) for x in(-X*.6,X*.6)]
fr('xpont',4,treillis)
fr('o2',4,lambda m,n,X:[tremie(m,n,a,b,'#8a3f30',C('#b04a34'),2.6) for a,b in((-X+.25,-.1),(.1,X-.25))])
fr('xpresse',4,lambda m,n,X:(couvert(m,n,X,'#2b4560','#7d868c',cb='#d9ab4a'),[(vitre(m,X*.5,X*.5+1.4,1.75,2.75,1.43,C('#f0ead6'),s,.04,.04,n),n and [m.boite(X*.5+.12,X*.5+1.28,y,y+.05,*sorted((s*1.46,s*1.48)),C(NO),0) for y in(2.55,2.35,2.2,2.05,1.9)]) for s in(-1,1)]))
def coque(m,n,X,co,cb=None,H=3.35,trap=2):
    loft(m,[(-X+.35,1.05,1.35,H-.35,.6),(-X+.6,1.30,1.12,H-.05,.55),(-X+1.0,1.38,1.10,H,.5),(X-1.0,1.38,1.10,H,.5),(X-.6,1.30,1.12,H-.05,.55),(X-.35,1.05,1.35,H-.35,.6)],C(co),7 if n else 2);cb and [vitre(m,-X+1.0,X-1.0,2.05,2.35,1.38,C(cb),s,.012,.04,n) for s in(-1,1)];[m.tour(x,0,[(.32,H-.05),(.32,H+.10),(.25,H+.16),(0,H+.17)],C(GR),14 if n else 6) for x in np.linspace(-X*.5,X*.5,trap)]
fr('c2',4,lambda m,n,X:coque(m,n,X,'#c9b88a',None,3.05))
fr('m3',4,lambda m,n,X:(couvert(m,n,X,'#eef0ec','#d9dcd8',cb='#3f8ad0'),n and [m.boite(x-.4,x+.4,3.62,3.80,-.35,.35,C('#c9ced0'),.05) for x in(-X*.6,X*.6)]))
fr('xeaus',2,lambda m,n,X:citerne(m,n,-X+.35,X-.35,1.0,2.2,C('#8fd0e6'),((.72,C('#fbfbf6'),.10),(.28,C('#fbfbf6'),.10))))
fr('k2',4,lambda m,n,X:citerne(m,n,-X+.35,X-.35,1.18,2.38,C('#24262b'),((.80,C('#aeb5b8'),.14),)))
fr('a2',4,lambda m,n,X:[([rn.dehors and None],vn.rz(m,x,1.98,1,[(.26,-.80),(.80,-.80),(.86,-.74),(.86,.74),(.80,.80),(.26,.80),(.26,-.80)],C('#aab4ba'),26 if n else 10),n and [vn.rz(m,x,1.98,s,[(r,.802),(r+.02,.808),(r+.04,.802)],C('#8a949a'),24) for r in(.42,.58,.72) for s in(-1,1)],[m.boite(x+d-.12,x+d+.12,1.1,1.38,-.9,.9,C(BO),0) for d in(-.72,.72)]) for x in np.linspace(-X+1.35,X-1.35,4)])
fr('xposte',4,lambda m,n,X:(couvert(m,n,X,'#2f6a45','#f0ead6',cb='#c23a2c'),[(m.boite(x-.3,x+.3,3.62,3.62+h,-.32,.32,C(co),.05 if n else 0),n and m.boite(x-.05,x+.05,3.62,3.64+h,-.33,.33,C('#fbf8ee'),0)) for x,h,co in zip(np.linspace(-X+.8,X-.8,7),(.45,.6,.4,.55,.65,.42,.5),('#d9402a','#e2b23a','#3f7ad0','#f0ead6','#3f7ad0','#c23a2c','#e2b23a'))]))
def boites(m,n,L,H=2.75):
    for x0,x1,co in L:
        m.boite(x0,x1,1.12,H,-1.25,1.25,C(co),.05 if n else 0)
        if n:
            for x in np.arange(x0+.25,x1-.15,.30):[m.boite(x,x+.13,1.28,H-.16,*sorted((s*1.24,s*1.29)),sb(C(co),.88),0) for s in(-1,1)]
            [m.boite(x-.04,x+.04,1.12,H,*sorted((s*1.22,s*1.30)),sb(C(co),.75),0) for x in(x0+.05,x1-.05) for s in(-1,1)];[m.boite(x0,x1,y-.05,y+.05,*sorted((s*1.22,s*1.30)),sb(C(co),.75),0) for y in(1.18,H-.05) for s in(-1,1)]
fr('xcont0',2,lambda m,n,X:boites(m,n,[(-X+.15,-X/3-.05,'#3f74a8'),(-X/3+.05,X/3-.05,'#d97a3a'),(X/3+.05,X-.15,'#5f9a48')],2.95),pl=BO)
fr('m2',4,lambda m,n,X:couvert(m,n,X,ROU_,'#8f979b'))
fr('f2',4,lambda m,n,X:[citerne(m,n,a,b,1.08,2.28,C('#e2922a'),ech=i,dome=1) for i,(a,b) in enumerate(((-X+.3,-.05),(.05,X-.3)))])
fr('wpoche',4,lambda m,n,X:(vn.rx(m,2.05,0,[(0,-X+1.4),(.55,-X+1.45),(.62,-X+2.2),(1.15,-X*.35),(1.15,X*.35),(.62,X-2.2),(.55,X-1.45),(0,X-1.4)],C('#6a4a3a'),26 if n else 10),[vn.rx(m,2.05,0,[(1.16,x-.08),(1.21,x-.06),(1.21,x+.06),(1.16,x+.08)],C('#4a342a'),26 if n else 10) for x in(-X*.3,X*.3)],m.tour(0,0,[(.42,3.1),(.42,3.38),(.32,3.40),(.28,3.30)],C('#4a342a'),18 if n else 7),m.tour(0,0,[(.31,3.34),(0,3.35)],C('#ffb02e'),14),[m.boite(*sorted((s*(X-1.6),s*(X-1.35))),1.1,2.7,-.95,.95,C(NO),0) for s in(-1,1)],[galet(m,*sorted((s*(X-1.2),s*(X-.2))),1.1,1.75,-1.1,1.1,C('#a8622e'),.12,3 if n else 1) for s in(-1,1)]))
fr('xbascul',2,lambda m,n,X:(tremie(m,n,-X+.4,X-.4,'#b0402c',C('#b04a34'),2.55),[m.barre((x,1.15,s*1.1),(x+.3,2.1,s*1.22),.07,ACI,7 if n else 3) for x in(-X*.4,X*.35) for s in(-1,1)]))
fr('xauto1',4,lambda m,n,X:(autom(m,n,-X*.48,1.10,0,C('#a8352a'),0),autom(m,n,X*.48,1.10,0,C('#2a4f94'),0),bocks(m,n,X,3,.5)),pl=BO)
fr('xbois3',4,lambda m,n,X:(pile(m,n,-X+.15,X-.15,1.14,.46,(3,2),C('#7a5034'),C('#e2c08a')),bocks(m,n,X,4,1.9,co='#8f979b')))
fr('wsurb',4,lambda m,n,X:(galet(m,-1.7,1.7,1.25,3.0,-1.05,1.05,C('#8f9aa2'),.18,4 if n else 1),n and [m.boite(x,x+.10,1.45,2.8,*sorted((s*1.04,s*1.34)),C('#7d8890'),.02) for x in np.arange(-1.5,1.45,.22) for s in(-1,1)],[(m.tour(x,0,[(.17,2.95),(.17,3.05),(.10,3.6),(.05,3.7),(0,3.72)],C('#a8522e'),12 if n else 5),n and [m.tour(x,0,[(.13-.02*j,3.1+j*.13),(.20-.02*j,3.14+j*.13),(.12-.02*j,3.18+j*.13)],C('#c8683c'),12) for j in range(4)]) for x in(-.9,0,.9)],[m.boite(a,b,1.1,1.28,-1.25,1.25,C(BO),0) for a,b in((-X+.3,-2.2),(2.2,X-.3))]))
def silos(m,n,X,co,ba):
    for x in(-X*.62,0,X*.62):
        r=min(.98,X*.29);m.tour(x,0,[(.18,1.15),(.30,1.30),(r,2.05),(r,3.10),(r*.8,3.35),(r*.35,3.45),(0,3.46)],C(co),22 if n else 9);ba and m.tour(x,0,[(r+.004,2.55),(r+.018,2.57),(r+.018,2.75),(r+.004,2.77)],C(ba),22 if n else 9);m.tour(x,0,[(.22,3.42),(.22,3.52),(0,3.54)],C(NO),10 if n else 5)
        n and [m.barre((x+a,1.1,b),(x+a*1.0,2.15,b),.045,FER,5) for a in(-r*.75,r*.75) for b in(-.62,.62)]
    n and (m.boite(-X+.5,X-.5,3.38,3.43,-.62,-.24,C(GR),0),[m.barre((x,3.40,-.60),(x,3.95,-.60),.02,FER,4) for x in np.linspace(-X+.6,X-.6,6)],m.barre((-X+.6,3.95,-.60),(X-.6,3.95,-.60),.02,FER,4),[m.barre((x,3.0,-.55),(x,3.40,-.45),.03,FER,4) for x in(-X*.62,0,X*.62)])
fr('wchaux',2,lambda m,n,X:silos(m,n,X,'#8a5238',None))
fr('xballast',4,lambda m,n,X:tremie(m,n,-X+.3,X-.3,'#d9a52e',C('#b4b2ac'),2.70))
def porteautos(m,n,X,coul,co):
    c=C(co);m.boite(-X+.1,X-.1,2.55,2.66,-1.28,1.28,c,0);[m.boite(x-.07,x+.07,1.1,3.35,*sorted((s*1.26,s*1.38)),c,0) for x in np.linspace(-X+.3,X-.3,5) for s in(-1,1)];[m.barre((-X+.3,y,s*1.32),(X-.3,y,s*1.32),.03,c,4) for y in(3.3,2.0) for s in(-1,1)]
    k=int(2*X/4.1);[autom(m,n,x,y,0,C(coul[(i*2+j*3)%len(coul)])) for i,x in enumerate(np.linspace(-X+2.15,X-2.15,k)) for j,y in enumerate((1.10,2.66))]
AU=('#c23a2c','#f0ead6','#3f74b8','#e2b23a','#4f9a6a','#8fc4dc')
fr('vtaa',4,lambda m,n,X:porteautos(m,n,X,AU,'#2a4f94'))
fr('m5',4,lambda m,n,X:porteautos(m,n,X,AU[2:]+AU[:2],'#8f979b'))
fr('xgaz',4,lambda m,n,X:citerne(m,n,-X+.35,X-.35,1.28,2.50,C('#f4f4f0'),((.5,C('#d9702a'),.22),),dome=0))
fr('xsilo',4,lambda m,n,X:silos(m,n,X,'#e6e8e4','#d9702a'))
fr('xpapier',4,lambda m,n,X:(ouvert(m,n,X,'#8f979b','#5a4634'),[m.boite(*sorted((s*(X-.15),s*(X-.05))),1.1,3.25,-1.34,1.34,C('#5a4634'),0) for s in(-1,1)],[(m.tour(x,z,[(.50,1.12),(.50,2.40),(.47,2.45),(0,2.455)],C('#f4f2ec'),18 if n else 7),m.tour(x,z,[(.505,1.65),(.515,1.67),(.515,1.90),(.505,1.92)],C('#8fc4dc'),18 if n else 7),n and m.tour(x,z,[(.13,2.46),(0,2.462)],C(BO),10)) for x in np.linspace(-X+.95,X-.95,5) for z in(-.62,.62)]))
fr('m4',4,lambda m,n,X:boites(m,n,[(-X+.15,-X*.32,'#c8502a'),(-X*.30,X-.15,'#2a62a8')],3.55))
fr('xsucre',4,lambda m,n,X:coque(m,n,X,'#f4f2ea','#6fb0d8',3.40,3))
fr('wtole',4,lambda m,n,X:[loft(m,[(a,w_*.93,1.10,h-.08,.6),(a+.10,w_,1.10,h,.6),(b-.10,w_,1.10,h,.6),(b,w_*.93,1.10,h-.08,.6)],C(co),7 if n else 2) for a,b,w_,h,co in((-X+.15,-X*.34,1.30,3.10,'#c9ced0'),(X*.34,X-.15,1.30,3.10,'#c9ced0'),(-X*.38,X*.38,1.38,3.22,'#8a5a3c'))])
fr('xfroid2',4,lambda m,n,X:(couvert(m,n,X,'#dfe3e4','#c9ced0',lat=0,cb='#3f8ad0',H=3.40,ht=.30),[(vitre(m,-X*.66-.5,-X*.66+.5,2.0,2.8,1.40,C('#8fc4dc'),s,.02,.10,n)) for s in(-1,1)]))
fr('xcaisse',4,lambda m,n,X:(boites(m,n,[(-X+.15,-.08,'#eef0ec'),(.08,X-.15,'#eef0ec')],3.45),[vitre(m,x-1.1,x+1.1,2.05,2.65,1.31,C(co),s,.02,.28,n) for x,co in((-X*.5,'#3f8ad0'),(X*.5,'#4f9a6a')) for s in(-1,1)]))
fr('xbob2',4,lambda m,n,X:[loft(m,[(a,1.24,1.10,2.9,.7),(a+.1,1.36,1.10,3.05,.7),(b-.1,1.36,1.10,3.05,.7),(b,1.24,1.10,2.9,.7)],C(co),7 if n else 2) for a,b,co in((-X+.15,-X*.35,'#5c7a94'),(-X*.33,X*.33,'#6f8ea8'),(X*.35,X-.15,'#5c7a94'))])
exec(compile(open(D+'/modernes.py').read(),'modernes.py','exec'))
from fiches_trains import fiches
LONG={x['id']:x.get('len',8.) for x in json.load(open(D+'/../donnees/tout/sim.json'))['veh']}
SEULS={k for k,(f,_) in R.items() if f in(remorque,moderne,tete_v,mil_v,deuxcab)}      # celles-ci gardent leur milieu : le bogie depasse derriere
def dessiner(k,fin=1):
    """points, normales, couleurs, triangles, mouvement, cheminee"""
    if k in vn.V:P,N,C,I,U=vn.dessiner(k,fin);return P,N,C,I,U,vn.V[k]['_c']
    FIN[0]=bool(fin);m=M();f,q=R[k];q=dict(q);f is plat and q.update(X=LONG[k]/.8/2-.08);f(m,bool(fin),q);P,N,C,I=m.fin();P=P*np.array(ECH);P[:,0]-=0 if k in SEULS else (P[:,0].min()+P[:,0].max())/2;N=N/np.array(ECH);N/=np.maximum(1e-9,np.linalg.norm(N,axis=1))[:,None];return P.astype('f4'),N,C,I,mobiles(P.astype(float),I,'',True)[0],None
def ecrire(P,N,C,I,U):
    """le format du jeu, points soudes, avec le mouvement de chaque point"""
    q=np.c_[np.round(P*256),np.round(N*60),np.round(C*255),np.round(U*512)].astype('i4');_,i,r=np.unique(q,axis=0,return_index=True,return_inverse=True);r=r.reshape(-1);o=np.argsort(i);inv=np.empty(len(o),int);inv[o]=np.arange(len(o));i=i[o];I=inv[r[I]];I=I[(I[:,0]!=I[:,1])&(I[:,1]!=I[:,2])&(I[:,0]!=I[:,2])];P,N,C,U=np.round(P[i]*256)/256,N[i],C[i],U[i];assert len(P)<65536,len(P)
    g=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);d=(g*N[I].sum(1)).sum(1)>0;I[d]=I[d][:,[0,2,1]]
    cu=np.c_[np.round(np.clip(C,0,1)*255).astype('u1'),np.frombuffer(U.astype('<f4').tobytes(),'u1').reshape(len(P),16)].tobytes()
    b=P.astype('<f4').tobytes()+oct(N).tobytes()+cu+I.astype('<u2').tobytes();return zlib.compress(b,9),[len(b),len(P),int(I.size),*[float(v) for v in P.min(0)],*[float(v) for v in P.max(0)],2]
TOUS=[*vn.V,*R]
def tout_faire():
    O=sys.argv[1];J=fiches(json.load(open(O+'/sim.json')),R);F=open(O+'/neufs.mp4','ab');F.seek(0,2);to=0;tr=[];pt=[]
    for k in TOUS:
        if 'v_'+k not in J['formes']:print('train inconnu',k);continue
        T_=[]
        for fin in(1,0):
            P,N,C,I,U,ch=dessiner(k,fin);z,e_=ecrire(P,N,C,I,U);T_.append([F.tell(),len(z),*e_]);F.write(z);to+=len(z);tr.append(len(I));fin and (U[:,0]>0).sum()==0 and print('sans roue',k)
            if fin and ch and 'v_'+k in J['chem']:J['chem']['v_'+k]=ch
        J['formes']['v_'+k]=T_
    F.close();json.dump(J,open(O+'/sim.json','w'),ensure_ascii=False,separators=(',',':'));print('sans dessin',[v['id'] for v in J['veh'] if J['formes']['v_'+v['id']][0][1]==0]);print('trains redessines',len(tr)//2,'triangles',int(np.mean(tr[::2])),'au plus',max(tr[::2]),'de loin',int(np.mean(tr[1::2])),'Mo',round(to/1e6,2))
if __name__=='__main__':tout_faire()
