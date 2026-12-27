# civils.py : les lieux de tous les jours, ronds et a la mode de chaque region : mairies, ecoles, eglises, halles, postes, theatres, fontaines...
import numpy as np,sys
sys.path.insert(0,__file__.rsplit('/',1)[0]);from pieces import *;from lieux_nice import *;import nice as ni,mobilier as mo,regions as rg
# region : murs, encadrements, toit (couleur, sorte, pente)
P_={'nor':([h_('#efe3c8'),h_('#c27a60'),h_('#e7dcc6')],[PIERRE,BLA],[(rg.ARD,'plate',.85)]),'cha':([h_('#f0dfba'),h_('#eed3a6'),h_('#f3e8d0')],[PIERRE,BLA],[(rg.PLA,'plate',.75),(rg.ARD,'plate',.8)]),'idf':([h_('#f0e2c2'),h_('#e9d3a8'),h_('#f3e9d6')],[BLA,PIERRE],[(rg.ARD,'plate',.7),(rg.ZIN,'zinc',.4)]),'cen':([h_('#f8f0dc'),h_('#f3e7cb')],[BLA],[(rg.ARD,'plate',.95)]),'rho':([h_('#efcb94'),h_('#f2dcb0'),h_('#e8b98a')],[BLA,CRE],[([ni.TUI,ni.TUI2],'canal',.42)]),'alp':([h_('#f3e9d6'),h_('#e9dcc0'),h_('#f0d9b0')],[GRI,PIERRE],[(rg.LAU,'plate',.6),(rg.ARD,'plate',.7)]),'pro':([h_('#f2cf98'),h_('#ecb888'),h_('#f6e2b8')],[CRE,BLA],[([ni.TUI,ni.TUI3],'canal',.34)]),'azu':([h_('#f3cf94'),h_('#eab08c'),h_('#f7ecd2')],[BLA],[([ni.TUI,ni.TUI3],'canal',.34)])}
class Mode:
    def __init__(s,reg,g):
        s.rng=np.random.default_rng(g*17+sum(map(ord,reg)));s.R=lambda *q:q[s.rng.integers(len(q))];m,e,t=P_[reg];s.mur=s.R(*m);s.enc=s.R(*e);c,s.k,s.pe=t[s.rng.integers(len(t))];s.toit=s.R(*c);s.reg=reg;s.vo=h_(s.R(*rg.VO[reg]));s.midi=reg in('rho','pro','azu')
    def corps(s,w,l,h,ne=2,**k):
        k.setdefault('volet',None);k.setdefault('tr',3.0);ni.COUV['k']=s.k;g=corps(w,l,h,s.mur,ne,k.pop('h0',None),k.pop('lf',1.2),None,k.pop('f',1),'tuile',min(s.pe,k.pop('pe',9)),s.enc,co=s.toit,**k);ni.COUV['k']='canal';return g
def clocheton(m,s,x,y,z,r,h=2.6,co=None):
    for k in range(6):a=k*pi/3;m.tour(x+r*.8*np.sin(a),z+r*.8*np.cos(a),[(r*.13,y),(r*.10,y+h)],s.enc,6)
    m.tour(x,z,[(r*1.05,y-.5),(r*1.1,y-.2),(r*1.05,y+.02),(0,y+.03)],s.enc,12);mo.boule(m,x,y+h*.45,z,r*.38,r*.7,ORO,8);m.tour(x,z,[(r*1.1,y+h),(r*1.15,y+h+.2),(r*.95,y+h+.5),(r*.5,y+h+r*1.0),(r*.12,y+h+r*1.6),(0,y+h+r*2.2)],co or s.toit,14)
def mairie(reg,g):
    s=Mode(reg,g);m=M();w=s.R(24,27,30);h=s.R(9.2,10.2);coller(m,s.corps(w,11.5,h,2,trous=((-4.2,4.2),)),0,0,-1);k=M();a=4.3;ni.murs(k,a,6.4,-1.2,h+1.6,.8,s.mur,(.9,sombre(s.enc,.9)));F=faces(k,a,6.4)[0]
    for x in(-2.7,0,2.7):porteg(F,x,.75 if 0 else .1,1.7,3.3,h_('#3f5f73') if g%2 else BOI,s.enc);baie(F,x,5.2,1.35,3.1,.68,s.enc,VERRE,1,1)
    F.o[1]=4.75;F.pose(balcon(8.2,1.0,s.R('fer','volute'),s.enc));F.o[1]=0;mot(F,'MAIRIE',0,h-.05 if h<9.5 else h-.15,.72,h_('#6b5230'),6.5,s.enc,.14);fronton(k,-4.3,4.3,h+1.9,2.4,-6.4,6.5,s.enc,s.toit);horloge(k,0,h+2.9,6.68,.7);coller(m,k,0,0,.2)
    y=h+4.4;n=s.rng.integers(3)
    if n==0:tourc(m,0,-1.5,3.2,h+.5,y+3.2,s.mur,s.enc,2.6);pyramide(m,0,-1.5,1.7,y+3.3,3.4,s.toit,4,.35)
    elif n==1:m.tour(0,-1.5,[(1.7,h+1),(1.7,y)],s.enc,10);clocheton(m,s,0,y,-1.5,1.5)
    for q in(-1.6,0,1.6):drapeau(m,q,5.6,7.9,2.6)
    perron(m,9,3,6.5)
    for x in(-w/2+3,w/2-3):mo.arbre(m,x,0,8.6,.75,s.rng,0);mo.massif(m,x*.55,.05,8.8,1.1,g%4)
    return m
def ecole(reg,g):
    s=Mode(reg,g);m=M();w=s.R(26,29,31);coller(m,s.corps(w,8.6,8.6 if g%3 else 5.0,2 if g%3 else 1,h0=4.4 if g%3 else None,lf=1.5,tr=2.75,f=.3),0,0,-3);k=s.corps(8,10,10.2,2,h0=5,lf=1.3,f=.4,trous=((-4,4),));F=faces(k,4,5)[0];porteg(F,0,.3,1.9,3.2,s.vo,s.enc,.5);mot(F,'ÉCOLE',0,4.35,.62,BLA,4.4,s.vo,.14)
    for x in(-2.1,0,2.1):baie(F,x,5.8,1.15,2.3,.35,s.enc,VERRE,1,1)
    coller(m,k,0,0,-2.4);galet(m,-1.05,1.05,10,13.6,-1.4,.7,s.mur,.35);horloge(m,0,12.4,.74,.66);pyramide(m,0,-.35,1.05,13.6,2.3,s.toit,4,.3)
    for q in(-1,1):
        for x in np.arange(2.6,w/2-.2,2.3):
            b=M();mo.grille(b,0,0,0,0,2.25);coller(m,b,q*x,0,8.2)
        mo.pilier(m,q*1.35,0,8.2);mo.arbre(m,q*w*.32,0,4.4,.85,s.rng,0);mo.banc(m,q*4.4,0,3.4,0)
    b=M();b.boite(-3.4,3.4,2.5,2.7,-1.3,1.3,s.toit,.08);[b.barre((x,0,z),(x,2.5,z),.08,BOI,6) for x in(-3.1,0,3.1) for z in(-1.0,1.0)];coller(m,b,-w*.34,0,6.4);perron(m,3,2,2.6);return m
def eglise(reg,g,grand=False):
    s=Mode(reg,g);m=M();w,l,h=(11,21,8.6) if not grand else (13,25,10.5)
    if s.midi and g%2==0:
        b=baroque(w,l+1,h*1.55,s.mur,s.enc,clo=(-w*.36*(1 if g%4 else -1),-l*.36,3.0,h*1.75),co=h_(s.R('#d59b45','#7fae9b','#c9693f')));return b
    ni.COUV['k']=s.k;q,yf=navire(w,l,h,s.mur,s.enc,min(s.pe,.95),s.toit,None,4,1.3);coller(m,q,0,0,-1.5);t=w*.36;H=h+s.R(5.5,7,8.5);zt=l/2-1.2
    for i in(-1,1):      # les bas-cotes
        q=M();q.r=.6;ni.murs(q,1.7,l*.38,-1.2,h*.52,.6,s.mur,(.8,sombre(s.enc,.9)));qq=M();ni.toit2(qq,l*.38,1.7,h*.52,.62,s.toit,.3,0,None,s.mur);coller(q,qq,0,0,0,pi/2);F=faces(q,1.7,l*.38)[1 if i>0 else 3];[baie(F,z,1.3,.9,h*.28,.45,s.enc,h_('#4f7f9a'),0,1) for z in np.linspace(-l*.28,l*.28,4)];coller(m,q,i*(w/2+1.2),0,-2)
    tourc(m,0,zt,w*.48,-1.2,H,s.mur,s.enc,3.4,1);F=Face(m,(0,0,zt+w*.24),(1,0,0),(0,0,1));porteg(F,0,.2,2.0,3.7,BOI,s.enc);disque(m,0,h*.72,zt+w*.24+.05,.95,h_('#4f7f9a'),s.enc);horloge(m,0,H-4.3,zt+w*.24+.06,.75)
    if s.reg in('nor','cen','idf','cha'):m.tour(0,zt,[(w*.30,H+.1),(w*.31,H+.35),(w*.22,H+1.8),(w*.13,H+5),(w*.05,H+8.4),(0,H+9.6)],s.toit,8 if g%2 else 14);croix(m,0,H+9.2,zt,1.6)
    elif s.reg=='alp':mo.boule(m,0,H,zt,w*.27,3.2,h_('#6f7f86'),12);m.tour(0,zt,[(w*.13,H+2.8),(w*.12,H+4.2),(w*.17,H+4.4),(.1,H+7.5)],h_('#6f7f86'),12);croix(m,0,H+7.3,zt,1.5)
    else:pyramide(m,0,zt,w*.24,H+.1,2.6,s.toit,4,.4);croix(m,0,H+2.6,zt,1.5)
    m.tour(0,-l/2-1.2,[(w*.40,-1.2),(w*.40,h*.8),(w*.43,h*.84)],s.mur,18);m.tour(0,-l/2-1.2,[(w*.44,h*.82),(w*.36,h*.98),(w*.2,h*1.12),(0,h*1.18)],s.toit,18);[baie(Face(m,(w*.40*np.sin(a),h*.28,-l/2-1.2+w*.40*np.cos(a)),(np.cos(a),0,-np.sin(a)),(np.sin(a),0,np.cos(a))),0,0,.95,h*.36,.47,s.enc,h_('#4f7f9a'),0,1,.1) for a in(pi,pi-.75,pi+.75)];perron(m,4.4,3,zt+w*.24);ni.COUV['k']='canal';return m
def chapelle(reg,g):
    s=Mode(reg,g);m=M();ni.COUV['k']=s.k;q,yf=navire(6.6,11,5.2,s.mur,s.enc,min(s.pe,.9),s.toit,None,3,.95);coller(m,q,0,0,-.6);F=Face(m,(0,0,4.95),(1,0,0),(0,0,1));porteg(F,0,.1,1.5,2.7,BOI,s.enc);disque(m,0,4.55,4.99,.62,h_('#4f7f9a'),s.enc)
    galet(m,-1.1,1.1,yf-1.6,yf+2.1,3.9,4.9,s.mur,.3);L=arc(-.6,.6,0,1.45,.6,9);q=M();poly(q,L,.0,h_('#8fb0c0'));cadre(q,L,.16,0,.1,s.enc);coller(m,q,0,yf+.1,4.93);m.tour(0,5.0,[(.12,yf+.95),(.26,yf+.75),(.34,yf+.45),(.36,yf+.38)][::-1],ORO,10);m.barre((-1.3,yf+2.2,4.4),(1.3,yf+2.2,4.4),.16,s.toit,6);croix(m,0,yf+2.2,4.4,1.1);m.tour(0,-6.0,[(2.5,-1),(2.5,4.4),(2.7,4.6)],s.mur,16);m.tour(0,-6.0,[(2.75,4.5),(2.2,5.4),(1.2,6.2),(0,6.6)],s.toit,16);perron(m,2.6,2,4.95);mo.arbre(m,4.9,0,3.2,.8,s.rng,1 if s.midi else 0);ni.COUV['k']='canal';return m
def halle(reg,g):
    s=Mode(reg,g);m=M();w,l=s.R(30,34,36),18.5
    if g%2:            # halle de fer et de verre
        fe=h_(s.R('#3f6f62','#4a6878','#6a7f5a'));q=depot(w,l,6.2,s.mur,BRI if not s.midi else s.enc,'LES HALLES',3,1,ZIN,True);coller(m,q);m.boite(-w/2-.2,w/2+.2,3.55,3.8,l/2,l/2+2.6,fe,.06)
        for x in np.linspace(-w/2+.5,w/2-.5,7):m.barre((x,-.4,l/2+2.3),(x,3.6,l/2+2.3),.09,fe,6)
    else:              # halle ancienne de bois, ouverte de tous cotes
        dalle(m,w/2,l/2,.2);bo_=rg.R if 0 else rg.BO1;ni.COUV['k']=s.k
        for x in np.linspace(-w/2+1.4,w/2-1.4,8):
            for z in(-l/2+1.4,-l/6,l/6,l/2-1.4):
                m.boite(x-.35,x+.35,0,.7,z-.35,z+.35,GRI,.08);m.barre((x,.6,z),(x,4.2,z),.19,bo_,8)
                for q in(-1,1):
                    if abs(x+q*1.2)<w/2-1.2:m.barre((x,3.2,z),(x+q*1.1,4.15,z),.09,bo_,5)
        for z in(-l/2+1.4,-l/6,l/6,l/2-1.4):m.barre((-w/2+.6,4.25,z),(w/2-.6,4.25,z),.17,bo_,6)
        q=M();q.r=1.2;ni.toit4(q,w/2-.6,l/2-.6,4.4,min(.62,s.pe),s.toit,1.0,0);coller(m,q);yf=4.4+min(.62,s.pe)*(l/2-.6);clocheton(m,s,0,yf+.1,0,1.0,1.7)
        for i,x in enumerate(np.linspace(-w/2+5,w/2-5,5)):mo.etal(m,x,.2,l/2-4.2,0,i+g,s.rng);mo.etal(m,x,.2,-l/2+4.2,pi,i+g+2,s.rng)
        ni.COUV['k']='canal'
    return m
def beffroi(reg,g):
    s=Mode(reg,g);m=M();coller(m,s.corps(13,12,6.2,1,lf=1.4,f=1,trous=((-2.6,2.6),),pe=.5));H=19 if g%2 else 17;tourc(m,0,1.4,5.6,-1.2,H,s.mur,s.enc,4.4,2);F=Face(m,(0,0,4.2),(1,0,0),(0,0,1));porteg(F,0,.1,1.9,3.6,BOI,s.enc);baie(F,0,6.6,1.5,3.0,.75,s.enc,VERRE,1,1)
    for a,(x,z) in enumerate(((0,4.26),(2.86,1.4),(0,-1.46),(-2.86,1.4))):q=M();horloge(q,0,0,0,1.15);coller(m,q,x,H-6.4,z,a*pi/2)
    for x in(-2.7,2.7):
        for z in(-1.3,4.1):m.tour(x,z,[(.6,H-.4),(.6,H+1.3),(.75,H+1.4),(.55,H+1.9),(.18,H+3.4),(0,H+3.9)],s.toit,10)
    m.tour(0,1.4,[(3.0,H+.2),(2.9,H+.5),(2.2,H+1.8),(1.5,H+3.0),(1.35,H+3.4)],s.toit,12);clocheton(m,s,0,H+3.4,1.4,1.25,2.0);drapeau(m,0,H+7.6,1.4,2.2);perron(m,4,3,4.2);return m
def poste(reg,g):
    s=Mode(reg,g);m=M();k=s.corps(18,11,9.6,2,h0=5,f=1,trous=((-2,2),));F=faces(k,9,5.5)[0];porteg(F,0,.1,2.0,3.5,h_('#2f5f86'),s.enc);baie(F,0,5.8,1.6,2.7,.8,s.enc,VERRE,1,1);mot(F,'POSTE',0,4.35,.66,h_('#f3c642'),5,h_('#2f5f86'),.16);coller(m,k);galet(m,3.0,3.7,.7,2.0,5.5,5.95,h_('#f3c642'),.15);m.boite(3.12,3.58,1.55,1.65,5.9,5.99,FER,0);perron(m,4,2,5.5);fronton(m,-3.4,3.4,9.9,2.3,1.5,5.7,s.enc,s.toit);horloge(m,0,10.85,5.8,.62);drapeau(m,0,12.4,4.6,2.8);return m
def theatre(reg,g):
    s=Mode(reg,g);m=M();k=s.corps(22,19,12,2,h0=6.2,lf=1.4,f=1,trous=((-7.6,7.6),),pe=.5);F=faces(k,11,9.5)[0]
    for x in(-5,-1.7,1.7,5):porteg(F,x,.5,1.9,3.9,h_('#8a3a30'),s.enc);baie(F,x,6.9,1.7,3.7,.85,s.enc,VERRE,1,1)
    for x in(-6.8,-3.35,0,3.35,6.8):colonne(k,x,10.9,.55,6.0,.44,s.enc);colonne(k,x,10.4,6.8,11.8,.36,s.enc)
    k.boite(-7.8,7.8,6.0,6.8,9.3,11.7,s.enc,.12);k.boite(-7.8,7.8,-1,.55,9.3,12.0,PIERRE,.1);k.boite(-7.8,7.8,11.8,12.7,9.0,11.2,s.enc,.12);fronton(k,-7.6,7.6,13,2.8,5,11.0,s.enc,s.toit,ORO);mot(Face(k,(0,0,11.2),(1,0,0),(0,0,1)),'THÉÂTRE',0,11.95,.5,h_('#8a6428'),9);coller(m,k,0,0,-1.5);perron(m,15,3,10.4);statue(m,0,15.9,8.6,2.2,ORO)
    for x in(-9.3,9.3):mo.lampadaire(m,x,0,11,0,0,True);mo.morris(m,x*1.0,0,8.9) if x>0 else None
    return m
def fontaine(reg,g):
    s=Mode(reg,g);m=M();p=PI=mo.PI2;k=g%4
    if k==0:mo.bassin(m,0,.1,0,3.0)
    elif k==1:dalle(m,3.2,3.2,.12);mo.bassin(m,0,.12,0,2.4);statue(m,0,2.3,0,1.7,h_('#e8dcc2'))
    elif k==2:       # fontaine moussue ou a mascarons : une borne carree et quatre jets
        dalle(m,3.3,3.3,.12);m.tour(0,0,[(2.9,-.3),(2.9,.62),(2.75,.7),(2.55,.68),(2.5,.45)],p,8);disque_=np.arange(16)*pi/8;m.add([(0,.5,0)]+[(2.5*np.cos(a),.5,2.5*np.sin(a)) for a in disque_],(0,1,0),mo.EAU,[[0,i+1,(i+1)%16+1] for i in range(16)]);galet(m,-.7,.7,.3,2.7,-.7,.7,p,.25);galet(m,-.95,.95,2.6,3.0,-.95,.95,p,.3);mo.boule(m,0,2.9,0,.8,1.2,h_('#6b9a4c') if s.midi else p,10)
        for i in range(4):a=i*pi/2;q=[(.7,1.6),(1.05,1.62),(1.4,1.1),(1.5,.5)];[m.barre((x0*np.sin(a),y0,x0*np.cos(a)),(x1*np.sin(a),y1,x1*np.cos(a)),.06,(.88,.96,.98,0),5) for (x0,y0),(x1,y1) in zip(q[:-1],q[1:])]
    else:            # lavoir-abreuvoir et son toit
        dalle(m,3.4,2.6,.12);galet(m,-2.4,2.4,0,.75,-1.0,1.0,p,.3);m.quad((-2.1,.77,-.7),(2.1,.77,-.7),(2.1,.77,.7),(-2.1,.77,.7),mo.EAU,(0,1,0));galet(m,-.4,.4,0,2.1,-1.5,-.9,p,.18);mo.boule(m,0,2.0,-1.2,.35,.6,p,8);m.barre((0,1.5,-.9),(0,1.4,-.2),.05,FER,5);m.barre((0,1.4,-.2),(0,.8,-.05),.05,(.88,.96,.98,0),5)
    for i in range(4):a=i*pi/2+pi/4;mo.massif(m,3.0*np.cos(a),.1,3.0*np.sin(a),.55,i+g) if k!=3 else None
    return m
def station_service(reg,g):
    s=Mode(reg,g);m=M();c=h_(s.R('#c5483a','#2f6f96','#3f7f5f','#e0a33a'));dalle(m,14,10,.10,h_('#cfc8ba'));k=M();ni.murs(k,6.5,3.6,-1,4.2,1.4,BLA,(.8,c));ni.bandeau(k,6.5,3.6,3.5,.5,.12,c);ni.terrasse(k,6.5,3.6,4.2,BLA,s.rng);F=faces(k,6.5,3.6)[0];baie(F,-3,.9,3.6,2.2,0,c,VERRE,2,0);porteg(F,.2,.05,1.2,2.5,c,BLA,0);L=arc(-1.4,1.4,0,2.9,.5,9);q=M();poly(q,L,.03,sombre(BLA,.86));cadre(q,L,.16,0,.12,c);[q.boite(-1.3,1.3,y,y+.05,.03,.08,c,0) for y in(.7,1.4,2.1)];coller(m,q,3.6,0,-1.35) if 0 else None;F.o[0]=3.6;F.pose(q);F.o[0]=0;mot(F,'GARAGE',-.4,3.45,.6,BLA,6,c,.16);coller(m,k,0,0,-5)
    galet(m,-6.5,6.5,4.0,4.55,-1.2,6.4,BLA,1.6);balaye(m,6.5,3.8,1.6,[(.02,4.1),(.08,4.2),(.08,4.42),(.02,4.5)],c,5,cx=0,cz=2.6)
    for x in(-4.2,4.2):m.tour(x,2.6,[(.45,-.2),(.45,.2),(.26,.5),(.24,3.4),(.7,4.05)],BLA,12)
    galet(m,-3.2,3.2,0,.28,2.0,3.2,PIERRE,.5)
    for x in(-1.6,0,1.6):galet(m,x-.35,x+.35,.2,1.95,2.3,2.9,c,.16);m.tour(x,2.6,[(.12,1.9),(.36,2.1),(.40,2.4),(.28,2.68),(0,2.75)],BLA,12);disque(m,x,1.5,2.92,.2,BLA);m.barre((x+.38,1.6,2.6),(x+.55,.8,2.7),.035,FER,4)
    m.barre((-11,0,7),(-11,5.6,7),.13,c,8);disque(m,-11,6.4,7.12,.95,c,BLA,16);disque(m,-11,6.4,6.99,.95,c,None,16);mot(Face(m,(-11,0,7.14),(1,0,0),(0,0,1)),'ESSENCE',0,6.24,.3,BLA,1.7)
    for i in range(3):m.tour(9.5+i*.9,-5.5+.3*i,[(.4,.05),(.45,.25),(.45,.8),(.4,1.0),(0,1.02)],[c,h_('#5f7f6a'),h_('#4a6878')][i],10)
    return m
def marche(reg,g):
    s=Mode(reg,g);m=M();dalle(m,14,12,.12,h_('#d9d0bd'));k=0
    for z in(-7.5,-2.6,2.6,7.5):
        for x in np.arange(-11,11.1,4.4):
            if abs(x)<.1 and abs(z)<3:continue
            mo.etal(m,x,.12,z,0 if z>0 else pi,k+g,s.rng);k+=1
    mo.bassin(m,0,.12,0,1.5)
    for x in(-13,13):
        for z in(-10,10):mo.arbre(m,x,.1,z,.7,s.rng,0)
    return m
def hdv(reg,g):
    s=Mode(reg,g);m=M();ni.COUV['k']='canal';k=corps(34,15,12.6,s.mur,2,6.4,1.5,None,1,'mansarde',.4,s.enc,None,3.4,trous=((-6,6),),co=s.toit if not s.midi else ARD);F=faces(k,17,7.5)[0]
    for x in(-4,0,4):porteg(F,x,.5,2.0,4.2,BOI,s.enc);baie(F,x,7.0,1.8,4.0,.9,s.enc,VERRE,1,1)
    for x in(-5.9,-2,2,5.9):colonne(k,x,8.6,.5,6.2,.45,s.enc)
    k.boite(-6.8,6.8,6.2,6.9,7.3,9.6,s.enc,.12);k.boite(-6.8,6.8,-1,.5,7.3,9.7,PIERRE,.1);fronton(k,-6.5,6.5,13,2.6,4,7.7,s.enc,s.toit);mot(Face(k,(0,0,9.6),(1,0,0),(0,0,1)),'HÔTEL DE VILLE',0,6.36,.42,h_('#6b5230'),7)
    for x in(-15,15):tourc(k,x,5.2,5.0,-1,14.6,s.mur,s.enc,3.6,2);pyramide(k,x,5.2,2.5,14.7,5.2,s.toit if not s.midi else ARD,4,.4)
    tourc(k,0,-1,4.6,13,21,s.mur,s.enc,3.2,2);horloge(k,0,16.1,1.36,1.0);clocheton(k,s,0,21.2,-1,2.0,2.4);coller(m,k,0,0,-1.5);perron(m,13,4,8.2);[drapeau(m,q,7.0,8.0,3) for q in(-2,0,2)];return m
def moulin(reg,g):
    s=Mode(reg,g);m=M();m.tour(0,0,[(3.6,-1.2),(3.5,.6),(3.1,4.5),(2.7,8.6),(2.85,8.8)],BLA if g%2 else s.mur,18);m.tour(0,0,[(3.0,8.7),(3.05,9.0),(2.2,10.6),(1.0,11.9),(0,12.3)],rg.BO1,16);F=Face(m,(0,0,3.62),(1,0,0),(0,0,1));porteg(F,0,0,1.2,2.3,s.vo,s.enc);[baie(Face(m,(3.0*np.sin(a),5.2,3.0*np.cos(a)),(np.cos(a),0,-np.sin(a)),(np.sin(a),0,np.cos(a))),0,0,.7,1.1,.35,s.enc,VERRE,0,0,.1) for a in(0,pi/2,-pi/2,pi)];z=3.5;m.barre((0,9.6,1),(0,9.6,z+.4),.22,rg.BO1,8);mo.boule(m,0,9.3,z+.3,.35,.6,rg.BO2,8)
    for k in range(4):
        a=k*pi/2+.4;u=np.array([np.cos(a),np.sin(a)]);v=np.array([-u[1],u[0]]);p=lambda d,e,zz=z:(u[0]*d+v[0]*e,9.6+u[1]*d+v[1]*e,zz);m.barre(p(.2,0),p(6.6,0),.11,rg.BO1,5)
        for o in(1,-1):m.quad(p(1.4,.12,z+.03*o),p(6.4,.12,z+.03*o),p(6.4,1.35,z+.03*o),p(1.4,1.35,z+.03*o),h_('#f3ead6'),(0,0,o))
        for d in np.arange(1.4,6.5,.8):m.barre(p(d,.1,z+.06),p(d,1.4,z+.06),.035,rg.BO1,3)
        m.barre(p(1.4,1.35),p(6.4,1.35),.05,rg.BO1,4)
    return m
def chateau_eau(reg,g):
    m=M();c=h_('#e9e4d8');m.tour(0,0,[(3.4,-1.2),(3.0,1),(2.3,8),(2.2,20),(2.6,23),(5.2,26.4),(6.2,28.2),(6.4,31.5),(6.0,32.8),(4.0,33.9),(0,34.4)],c,24);m.tour(0,0,[(6.3,28.3),(6.5,28.5),(6.5,28.9),(6.3,29.1)],h_('#5f94ae'),24);m.tour(0,0,[(6.3,31.0),(6.5,31.2),(6.5,31.5),(6.3,31.6)],h_('#5f94ae'),24);F=Face(m,(0,0,3.22),(1,0,0),(0,0,1));porteg(F,0,0,1.3,2.5,h_('#5f94ae'),c)
    for y in(6,11,16):[baie(Face(m,(2.35*np.sin(a),y,2.35*np.cos(a)),(np.cos(a),0,-np.sin(a)),(np.sin(a),0,np.cos(a))),0,0,.6,1.5,.3,c,VERRE,0,0,.1) for a in(0,pi/2,pi,-pi/2)]
    return m
def cathedrale(reg,g):
    """deux tours, rosace, grande nef a bas-cotes, arcs-boutants et chevet rond"""
    s=Mode(reg,g);m=M();ni.COUV['k']=s.k;mu=h_(s.R('#ece0c6','#e4d6b8','#efe6d2')) if s.reg!='alp' else h_('#d9d2c4');W,L_,H=15,44,17;q,yf=navire(W*.62,L_,H,mu,s.enc,min(s.pe,.95),s.toit,None,8,1.7);coller(m,q,0,0,-3);X=W*.31
    for i in(-1,1):
        q=M();q.r=.6;ni.murs(q,2.6,L_*.44,-1.2,7.2,.6,mu,(1,sombre(mu,.88)));qq=M();ni.toit2(qq,L_*.44,2.6,7.2,.62,s.toit,.3,0,None,mu);coller(q,qq,0,0,0,pi/2);F=faces(q,2.6,L_*.44)[1 if i>0 else 3];Z=(np.arange(8)+.5)*L_/8*.88-L_*.44;[baie(F,z,1.8,1.4,4.0,.7,s.enc,h_('#4f7f9a'),1,1) for z in Z];coller(m,q,i*(X+2.4),0,-3)
        for z in np.linspace(-L_*.42,L_*.40,8):
            z=z-3;x=i*(X+5.6);galet(m,x-.45,x+.45,-1,10.2,z-.5,z+.5,mu,.25);m.tour(x,z,[(.5,10.1),(.45,10.5),(.12,12.2),(0,12.6)],s.enc,8);A=np.linspace(0,pi/2,6);p=[(i*(X+5.4-5.3*(1-np.cos(a))),9.6+3.6*np.sin(a)) for a in A];[m.barre((a[0],a[1],z),(b[0],b[1],z),.26,s.enc,5) for a,b in zip(p[:-1],p[1:])]
    zf=L_/2-2.2;HT=26 if g%2 else 23
    for i in(-1,1):
        x=i*W*.40;tourc(m,x,zf,6.0,-1.2,HT,mu,s.enc,6.0,2)
        for y in(8.5,14.6):ni.balaye(m,3,3,1.0,[(0,y),(.22,y+.1),(.22,y+.4),(0,y+.5)],s.enc,4,cx=x,cz=zf)
        porteg(Face(m,(x,0,zf+3),(1,0,0),(0,0,1)),0,.4,2.2,4.8,BOI,s.enc);baie(Face(m,(x,0,zf+3),(1,0,0),(0,0,1)),0,9.4,1.8,4.2,.9,s.enc,h_('#4f7f9a'),1,1)
        if s.reg in('cen','cha','nor') and g%3:m.tour(x,zf,[(3.2,HT+.2),(3.0,HT+.6),(1.9,HT+4.5),(.8,HT+9.5),(0,HT+13)],s.toit,8);croix(m,x,HT+12.6,zf,1.8)
        else:[m.tour(x+a*2.6,zf+b*2.6,[(.55,HT+.1),(.5,HT+1.2),(.15,HT+3.0),(0,HT+3.4)],s.enc,8) for a in(-1,1) for b in(-1,1)]
    galet(m,-W*.24,W*.24,-1.2,17.4,zf-1.5,zf+2.4,mu,.4);F=Face(m,(0,0,zf+2.4),(1,0,0),(0,0,1));porteg(F,0,.4,3.0,6.0,BOI,s.enc);q=M();disque(q,0,0,0,2.4,h_('#4f7f9a'),s.enc,24);[q.barre((0,0,.08),(2.35*np.cos(a),2.35*np.sin(a),.08),.09,s.enc,4) for a in np.arange(12)*pi/6];disque(q,0,0,.12,.6,ORO,s.enc,12);coller(m,q,0,11.6,zf+2.46);galet(m,-W*.26,W*.26,17.2,17.9,zf-1.7,zf+2.7,s.enc,.4);[m.tour(x,zf+2,[(.35,17.8),(.3,18.6),(0,20)],s.enc,8) for x in np.linspace(-3,3,4)]
    m.tour(0,-6,[(1.5,yf-1.6),(1.4,yf+.4),(1.0,yf+3),(.45,yf+8),(0,yf+13)],s.toit,8);croix(m,0,yf+12.6,-6,1.8);zz=-L_/2-3;m.tour(0,zz,[(X,-1.2),(X,H-.4),(X+.25,H-.1)],mu,20);m.tour(0,zz,[(X+.35,H-.2),(X*.8,H+2.4),(X*.4,H+4.0),(0,H+4.6)],s.toit,20);m.tour(0,zz,[(X+4.2,-1.2),(X+4.2,6.6),(X+4.4,6.8)],mu,22);m.tour(0,zz,[(X+4.5,6.7),(X+2,8.6),(X-.1,9.2)],s.toit,22)
    for a in np.linspace(pi*.55,pi*1.45,7):baie(Face(m,((X+4.2)*np.sin(a),1.8,zz+(X+4.2)*np.cos(a)),(np.cos(a),0,-np.sin(a)),(np.sin(a),0,np.cos(a))),0,0,1.3,3.6,.65,s.enc,h_('#4f7f9a'),1,1,.12);baie(Face(m,(X*np.sin(a),10.2,zz+X*np.cos(a)),(np.cos(a),0,-np.sin(a)),(np.sin(a),0,np.cos(a))),0,0,1.0,4.6,.5,s.enc,h_('#4f7f9a'),0,1,.12)
    perron(m,W*1.05,5,zf+3);ni.COUV['k']='canal';return m
def hopital_(reg,g):return hopital()[0]
C={'mairie':mairie,'ecole':ecole,'eglise':eglise,'chapelle':chapelle,'halle':halle,'beffroi':beffroi,'poste':poste,'theatre':theatre,'fontaine':fontaine,'station_service':station_service,'marche':marche,'hdv_simple':hdv,'moulin':moulin,'chateau_eau':chateau_eau,'cathedrale':cathedrale,'kiosque':lambda r,g:kiosque()[0],'cinema':lambda r,g:cinema()[0],'statue':lambda r,g:statue_(r,g)}
def statue_(reg,g):
    m=M();dalle(m,2.4,2.4,.2);p=[h_('#eee6d6'),h_('#dcd0b8')][g%2];galet(m,-1.4,1.4,0,.7,-1.4,1.4,p,.4);galet(m,-1.0,1.0,.6,3.2,-1.0,1.0,p,.35);galet(m,-1.2,1.2,3.1,3.5,-1.2,1.2,p,.35);b=[h_('#4f7f70'),h_('#e8dfca'),h_('#6b5a40')][g%3];(heros if g%2 else statue)(m,0,3.5,0,2.9,b);[mo.massif(m,1.9*np.cos(i*pi/2+pi/4),.15,1.9*np.sin(i*pi/2+pi/4),.45,i+g) for i in range(4)];return m
if __name__=='__main__':
    sys.path.insert(0,'/tmp');import r3,cv2;L=[];K=sys.argv[2:] or list(C);RG=list(P_)
    for i,k in enumerate(K):
        k,_,q=k.partition(':');reg=q or RG[(i*3+1)%8];P,N,c,I=C[k](reg,i+2).fin();c=c.copy();c[c[:,3]>.5]=(.96,.9,.78,1);im=r3.rendu(P,c[:,:3]*255,I,.5,.32,600,470,N=N);cv2.putText(im,f'{k} {reg} {len(I)} {np.ptp(P[:,0]):.0f}x{np.ptp(P[:,2]):.0f}',(8,18),0,.5,(0,0,0),1,16);L.append(im)
    while len(L)%3:L.append(L[0]*0+200)
    cv2.imwrite(sys.argv[1],np.vstack([np.hstack(L[i:i+3]) for i in range(0,len(L),3)]),[1,90])
