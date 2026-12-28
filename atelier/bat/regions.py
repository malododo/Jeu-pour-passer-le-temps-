# regions.py : les maisons et immeubles de toute la France, region par region, faits des memes morceaux ronds que Nice.
import numpy as np,sys
sys.path.insert(0,__file__.rsplit('/',1)[0]);from pieces import *;import nice as ni,mobilier as mo
from boutiques import devanture
import boutiques as bq_
MUR=(1,1,1,1);H=lambda s:hexa(s)+(0,);sb=lambda c,k:tuple(min(1,v*k) for v in c[:3])+(0,)
BO1=H('#6b452c');BO2=H('#8a5a38');BO3=H('#4f3527');PI1=H('#ece0c4');PI2=H('#d8cbb0');BRI=H('#bf6e55');MEU=H('#c99b62');GRA=H('#b9b2a6')
ARD=[H('#5b6a7a'),H('#66717c'),H('#4f5e6e')];PLA=[H('#9c5a3f'),H('#a9654a'),H('#8b4d39'),H('#b06f4c')];CHA=[H('#b89a62'),H('#a98b57')];LAU=[H('#8d8a82'),H('#7b7a76'),H('#9a8f7e')];BAR=[H('#8a6a4c'),H('#77593f')];ZIN=[H('#8c98a4'),H('#7f8c9a')]
VO={'nor':['#3f6e8c','#7a2f2c','#5c7f63','#e8e2d2','#4a5a6a'],'cha':['#6b7f8f','#8a3b34','#5f8468','#d9d2c0','#9a6b45'],'idf':['#e9e4d6','#7f97a3','#5f7f72','#9a5a44','#c9c0ae'],'cen':['#e9e4d6','#8fa5ae','#6f8a96','#a8b5a0'],'rho':['#6a8f86','#8a5a3a','#5d7f9a','#a64f3c','#c8b48e'],'alp':['#7a4a2c','#4f7a4f','#a83f32','#3f6a86'],'pro':['#7f9bc0','#8aa06a','#5f9ea0','#b7a3c8','#6f8fae'],'azu':['#3f7050','#5a8f94','#4f6f86']}
# region : (murs possibles et leur part), couverture, pente, debord, couleurs de murs
ST={'nor':dict(m=dict(colombage=.55,brique=.28,pierre=.17),c=[('plate',ARD),('plate',PLA),('chaume',CHA)],p=(.80,1.05),o=.45,luc=.6,mu=['#f7ecd2','#f3e2bf','#f0d3b0','#f6efe0','#ecd9b4','#f4dcc4']),
'cha':dict(m=dict(colombage=.38,crepi=.32,pierre=.30),c=[('plate',PLA),('plate',PLA),('plate',ARD)],p=(.72,.95),o=.40,luc=.45,mu=['#f4e3bd','#efd0a0','#f2e8d4','#e9c39a','#f6d9b8','#dfe3d2']),
'idf':dict(m=dict(crepi=.45,meuliere=.28,pierre=.27),c=[('plate',PLA),('plate',PLA),('plate',ARD),('zinc',ZIN)],p=(.62,.85),o=.35,luc=.5,mu=['#f3e6c8','#efdcb6','#f6efe0','#e8d2ae','#f1d7bc','#e6ddcb']),
'cen':dict(m=dict(tuffeau=.72,colombage=.14,brique=.14),c=[('plate',ARD)],p=(.85,1.05),o=.30,luc=.7,mu=['#f8f0dc','#f4e8cc','#fbf5e6','#efe3c9']),
'rho':dict(m=dict(crepi=.68,galets=.18,pierre=.14),c=[('canal',[ni.TUI,ni.TUI2,ni.TUI3])],p=(.36,.50),o=.55,luc=.1,mu=['#efc98e','#e8b67a','#f3dcae','#e6a07a','#f0d2b4','#d9b48a']),
'alp':dict(m=dict(chalet=.78,pierre=.22),c=[('plate',LAU),('plate',BAR),('plate',ARD)],p=(.42,.56),o=1.05,luc=.0,mu=['#f7efe0','#f3e4c8','#f0ead8']),
'pro':dict(m=dict(crepi=.70,pierre=.30),c=[('canal',[ni.TUI,ni.TUI3,ni.TUI2])],p=(.28,.38),o=.35,luc=.0,mu=['#f2c98a','#ecb27a','#f6e0b4','#e99f7c','#f4d3b2','#f7ecd0','#e6b56a'])}
# la pierre de chaque pays : (joint, pierres, hauteur d'un rang, regularite)
PIE={'alp':(H('#cfc8ba'),[H('#9a9c9c'),H('#adaaa2'),H('#878c92'),H('#bdb6a8'),H('#a39a8c')],.40,.30),'apr':(H('#e6d8bd'),[H('#cdbd9e'),H('#bcae94'),H('#ddcfb2'),H('#c9b08a'),H('#b3a899')],.38,.30),'auv':(H('#b9b2a6'),[H('#5f6166'),H('#737070'),H('#4f5258'),H('#86807a'),H('#6d6a72')],.40,.40),
'pro':(H('#efe0bf'),[H('#e0c592'),H('#d2b27c'),H('#ecd6a8'),H('#c9a870'),H('#e6cda0')],.38,.34),'bou':(H('#efe4cc'),[H('#e3d2ac'),H('#d8c49a'),H('#ecdfc0'),H('#cfba90')],.46,.75),'cha':(H('#f0e6d0'),[H('#e6d8b8'),H('#dac9a4'),H('#efe4ca')],.48,.80),'nor':(H('#d9cfbd'),[H('#7c8088'),H('#969590'),H('#b7b0a4'),H('#666b74'),H('#c66f55')],.30,.20),'rho':(H('#e9d9b9'),[H('#cfb78e'),H('#bfa67c'),H('#ddc9a2')],.38,.35)}
VO['auv']=VO['cen'];VO['apr']=VO['pro'];VO['bou']=VO['cha']
ST['alp']['m']=dict(chalet=.44,moellon=.46,crepi=.10);ST['pro']['m']=dict(crepi=.52,moellon=.40,pierre=.08);ST['rho']['m']=dict(crepi=.62,galets=.14,moellon=.24);ST['cha']['m']=dict(colombage=.38,crepi=.28,moellon=.22,pierre=.12);ST['nor']['m']=dict(colombage=.50,brique=.26,moellon=.24)
ST['auv']=dict(m=dict(moellon=.70,crepi=.30),c=[('plate',LAU),('canal',[ni.TUI2,ni.TUI3]),('plate',ARD)],p=(.55,.75),o=.45,luc=.3,mu=['#efe3cb','#e6d6b8','#f2e9d6','#e2cfae','#eadcc4','#dccbb0'])
ST['apr']=dict(m=dict(moellon=.62,crepi=.38),c=[('canal',[ni.TUI,ni.TUI3,ni.TUI2]),('canal',[ni.TUI2,ni.TUI3]),('plate',LAU)],p=(.32,.44),o=.45,luc=.0,mu=['#eecb98','#e8b98c','#f3dfb8','#e3a67e','#f0d6b0','#e9c79a'])
ST['bou']=dict(m=dict(moellon=.58,colombage=.14,crepi=.28),c=[('plate',PLA),('plate',PLA),('plate',LAU)],p=(.80,1.0),o=.40,luc=.45,mu=ST['cha']['mu'])
# l'Alsace et ses villages colores, Troyes et ses pans de bois, la Picardie de brique
VERNI=[H('#8b4a35'),H('#9c5638'),H('#7d4334')]
VO['als']=['#4f7f8c','#7a3b34','#4f7a52','#e9e2d0','#c2873f'];VO['tro']=['#8fa3a8','#8a4a3c','#6f8a6a','#e6dcc6'];VO['pic']=['#e9e4d6','#4f6f8a','#5f7f63','#7a3a34']
ST['als']=dict(m=dict(colombage=.88,crepi=.12),c=[('plate',VERNI),('plate',PLA)],p=(1.0,1.25),o=.55,luc=.75,mu=['#f0c766','#e79a7c','#8fb8c9','#f4e6c6','#a9c48e','#d9846a'])
ST['tro']=dict(m=dict(colombage=.86,crepi=.14),c=[('plate',PLA),('plate',VERNI)],p=(.90,1.15),o=.50,luc=.6,mu=['#f3e0b8','#efc79c','#e9b0a0','#f6ecd8','#d5dcc0','#e8c37e'])
ST['pic']=dict(m=dict(brique=.80,colombage=.08,crepi=.12),c=[('plate',ARD),('plate',PLA)],p=(.80,1.0),o=.35,luc=.6,mu=['#f4e6cc','#efd9b4','#f6efe0','#e9d0ac','#f1dcc0','#e6ddcb'])
SAV=(H('#8a5f48'),H('#7a5644'),H('#96694c'),H('#857468'));VO['sav']=['#5f8a7a','#7a4a34','#8fa0a8','#4f7f8c'];ST['sav']=dict(m=dict(crepi=.70,moellon=.30),c=[('plate',list(SAV))],p=(.55,.75),o=.60,luc=.35,mu=['#f0c98a','#eab29a','#f5e6c6','#d9d3a8','#e9a583','#c9d6cf']);PIE['sav']=PIE['alp']
PIE['als']=PIE['tro']=PIE['cha'];PIE['pic']=PIE['nor']
def moellons(F,L,y0,y1,rng,pal,ht,reg_,r,xs=(),lf=1.,fin=True):
    """un vrai mur de pierres : des rangs a peu pres droits de pierres aux coins ronds, toutes differentes"""
    g=M();y=y0
    while y<y1-.12:
        h_=min(y1-y,ht*(1+(1-reg_)*(.7*rng.random()-.35)));x=-L/2+r*.75-rng.random()*.3
        while x<L/2-r*.75:
            w=ht*(1.35+(1.5 if reg_>.6 else 1.1)*rng.random());x0,x1=max(-L/2+r*.7,x),min(L/2-r*.7,x+w);j=.035+.03*(1-reg_)*rng.random()
            if x1-x0>.16 and h_>.12:
                a,b=(x1-x0)/2-j,h_/2-j;c=pal[rng.integers(len(pal))];c=sb(c,.94+.12*rng.random());cx,cy=(x0+x1)/2,y+h_/2+(1-reg_)*.03*rng.normal();k=min(a,b)*.42
                q=[(a-k,-b),(a,-b+k),(a,b-k),(a-k,b),(-a+k,b),(-a,b-k),(-a,-b+k),(-a+k,-b)] if fin else [(a,-b),(a,b),(-a,b),(-a,-b)];poly(g,[(cx+u,cy+v) for u,v in q],.012,c)
            x+=w
        y+=h_
    if g.P:F.pose(g)
def coller(m,g,x=0,y=0,z=0,a=0):
    P,N,C,I=g.fin();c,s=np.cos(a),np.sin(a);R=np.array([[c,0,s],[0,1,0],[-s,0,c]]);m.add(P@R.T+[x,y,z],N@R.T,C,I)
def poutre(F,p,q,l,co,d=.07):
    """une piece de bois sur le mur, bords adoucis"""
    p,q=np.array(p,'f8'),np.array(q,'f8');v=q-p;L=np.hypot(*v);v/=L;n=np.array([-v[1],v[0]])*l/2;g=M();a,b,c,e=[(*k,d) for k in(p-n,q-n,q+n,p+n)];g.quad(a,b,c,e,co,(0,0,1))
    for s,(i,j) in((-1,(a,b)),(1,(e,c))):g.quad(i,j,(j[0]+s*n[0]*.12,j[1]+s*n[1]*.12,0),(i[0]+s*n[0]*.12,i[1]+s*n[1]*.12,0),sb(co,.8),(s*n[0]*4/l,s*n[1]*4/l,.6))
    F.pose(g)
def colombage(F,L,y0,y1,xs,lf,rng,co,niv):
    """pans de bois d'un etage : sablieres, poteaux, croix et decharges entre les fenetres"""
    if niv>1:return
    e=.20;poutre(F,(-L/2+.1,y0+.1),(L/2-.1,y0+.1),e*1.1,co,.10);poutre(F,(-L/2+.1,y1-.1),(L/2-.1,y1-.1),e*1.1,co,.09);bo=sorted([-L/2+.16]+[x+s*(lf/2+.14) for x in xs for s in(-1,1)]+[L/2-.16])
    for x in bo:poutre(F,(x,y0+.18),(x,y1-.18),e*.9,co)
    if niv>0:return
    k=int(rng.integers(4))
    for a,b in zip(bo[:-1],bo[1:]):
        if any(a<x<b for x in xs):      # sous et sur la fenetre
            poutre(F,(a,y0+(y1-y0)*.30),(b,y0+(y1-y0)*.30),e*.7,co,.06)
            for i in range(2):t=a+(b-a)*(i+1)/3;poutre(F,(t,y0+.18),(t,y0+(y1-y0)*.29),e*.55,co,.055)
        elif b-a>.55:
            q0,q1=y0+.2,y1-.2
            if k==0:poutre(F,(a,q0),(b,q1),e*.7,co,.06);poutre(F,(a,q1),(b,q0),e*.7,co,.062)
            elif k==1:poutre(F,(a,q0),(b,q1),e*.7,co,.06)
            elif k==2:poutre(F,(a,(q0+q1)/2),((a+b)/2,q1),e*.6,co,.06);poutre(F,((a+b)/2,q1),(b,(q0+q1)/2),e*.6,co,.06);poutre(F,(a,(q0+q1)/2),((a+b)/2,q0),e*.6,co,.06);poutre(F,((a+b)/2,q0),(b,(q0+q1)/2),e*.6,co,.06)
            else:
                for t in np.linspace(a,b,max(3,int((b-a)/.5)+2))[1:-1]:poutre(F,(t,q0),(t,q1),e*.55,co,.06)
def pierres(F,L,y0,y1,n,rng,cos,xs,lf,galet_=False):
    """quelques pierres ou briques rondes qui affleurent : le mur se lit sans etre charge"""
    g=M()
    for _ in range(n):
        x=(rng.random()-.5)*(L-1.0);y=y0+.2+(y1-y0-.4)*rng.random()
        if any(abs(x-u)<lf/2+.75 for u in xs):continue
        c=cos[rng.integers(len(cos))]
        for j in range(int(rng.integers(1,4))):
            w,h_=(.30+.22*rng.random(),.16+.12*rng.random()) if not galet_ else (.26,.18);X=x+j*(w+.09)-.2;Y=y+(.27 if j==2 else 0)-(.6*(w+.09)*0)
            if j==2:X=x+.5*w
            q=contour(w/2,h_/2,h_*.42,2);poly(g,[(X+a,Y+b) for a,b in q[:,:2]],.035,c)
    if g.P:F.pose(g)
def chaine(m,a,b,y0,y1,co,niv,h=.42,pl=.3):
    """chaines d'angle en pierre"""
    if niv>0:return
    r=getattr(m,'r',.4)
    for i,y in enumerate(np.arange(y0,y1-h*.6,h)):
        k=max(.02,pl if i%2 else pl*.45)
        for sx in(-1,1):
            for sz in(1,):
                A=contour(a,b,r,3);n=4;q=A[:n] if sx>0 else A[n:2*n];q=np.vstack([[[a*sx,b-r-k,sx,0]],q,[[a*sx-sx*(r+k),b,0,1]]]) if sx>0 else np.vstack([[[a*sx-sx*(r+k),b,0,1]],q,[[a*sx,b-r-k,sx,0]]])
                P=np.vstack([np.c_[q[:,0]+q[:,2]*.05,np.full(len(q),y+.03),q[:,1]+q[:,3]*.05],np.c_[q[:,0]+q[:,2]*.05,np.full(len(q),y+h-.05),q[:,1]+q[:,3]*.05]]);N=np.c_[q[:,2],np.zeros(len(q)),q[:,3]];l=len(q);m.add(P,np.vstack([N,N]),co,[t for j in range(l-1) for t in((j,j+1,l+j+1),(j,l+j+1,l+j))])
def lucarne(m,x,y,z,l,h,enc,co,niv,prof=1.7,MUR=MUR):
    """lucarne : fenetre dans le toit, petit pignon rond"""
    g=M();L=arc(-l*.72,l*.72,0,h+.62,.62,9);d=L[1:]+L[:1]
    for (x0,y0),(x1,y1) in zip(d[:-1],d[1:]):g.quad((x0,y0,0),(x1,y1,0),(x1,y1,-prof),(x0,y0,-prof),MUR,((x0+x1)/2,(y0+y1)/2-h/2,0))
    poly(g,L,0,MUR);T=[(p*1.14,q+.08) for p,q in arc(-l*.72,l*.72,h*.55,h*.45+.68,.68,11)[2:]]
    for (x0,y0),(x1,y1) in zip(T[:-1],T[1:]):g.quad((x0,y0,.18),(x1,y1,.18),(x1,y1,-prof),(x0,y0,-prof),co,(x0+x1,y0+y1-h*1.3,0));g.quad((x0,y0,.18),(x1,y1,.18),(x1*.94,y1-.11,.18),(x0*.94,y0-.11,.18),sb(co,.8),(0,0,1))
    P,N,C,I=fenetre(l*.78,h*.78,None,enc,.18,1,1,niv=max(niv,0));g.add(P+[0,.22,0],N,C,I);coller(m,g,x,y,z)
def souche(m,x,y,z,h,k,rng):
    co={'brique':BRI,'pierre':PI1}[k];galet(m,x-.42,x+.42,y-1.6,y+h,z-.32,z+.32,co,.14,2);balaye(m,.42,.32,.14,[(0,y+h-.32),(.09,y+h-.26),(.09,y+h-.14),(0,y+h-.08)],PI1,2,cx=x,cz=z)
    for d in(-.18,.18):m.tour(x+d,z,[(.12,y+h),(.13,y+h+.1),(.10,y+h+.34),(.07,y+h+.36)],H('#c9694a'),7)
def grimpant(F,x0,y1,rng,co):
    g=M()
    for i in range(16):t=rng.random();x=x0+(rng.random()-.5)*(.5+1.5*t);y=.3+t*(y1-.3);g.tour(x,.02,[(.0,y-.22),(.24,y-.1),(.28,y+.06),(.14,y+.22),(0,y+.26)],[H('#5f8f45'),H('#6fa04f'),H('#548040')][i%3],6)
    for i in range(9):t=rng.random();x=x0+(rng.random()-.5)*(.5+1.5*t);y=.4+t*(y1-.4);g.tour(x,.22,[(0,y-.09),(.10,y),(0,y+.1)],co,5)
    F.pose(g)
def balcon_bois(F,L,y,p,co,niv,fleurs):
    g=M();g.boite(-L/2,L/2,-.16,0,0,p,sb(co,.85),.05);g.quad((-L/2,.01,0),(L/2,.01,0),(L/2,.01,p),(-L/2,.01,p),co,(0,1,0));g.boite(-L/2,L/2,.86,.98,p-.12,p+.02,co,.04);g.boite(-L/2,L/2,.10,.18,p-.09,p-.02,co,0)
    for x in(-L/2+.05,L/2-.05):g.boite(x-.06,x+.06,0,.98,p-.12,p,co,0);g.boite(min(x-.03,x+.03),x+.03,.80,.9,0,p,co,0)
    if niv<1:
        for x in np.arange(-L/2+.25,L/2-.1,.27):g.boite(x-.07,x+.07,.18,.86,p-.08,p-.04,sb(co,1.12),0)
        for x in np.arange(-L/2+.6,L/2-.2,2.4):g.barre((x,-.05,p*.9),(x,-.7,.05),.07,co,4)
        if fleurs:
            for i,x in enumerate(np.arange(-L/2+.35,L/2-.3,.38)):g.tour(x,p+.10,[(0,.70),(.16,.78),(.19,.92),(.08,1.08),(0,1.1)],[H('#d63f3a'),H('#e8606a'),H('#5f9a48'),H('#f2a0ac')][i%4],6)
    else:g.quad((-L/2,.18,p-.06),(L/2,.18,p-.06),(L/2,.86,p-.06),(-L/2,.86,p-.06),sb(co,1.05),(0,0,1))
    o=F.o.copy();F.o=o+[0,y,0];F.pose(g);F.o=o
TOIT=ni.TOIT
VU=[0]       # un cote se voit de la rue : il a toujours ses fenetres
def ornements(av,xp,w,h,he,ne,xs,tr,reg,rng,enc,tc,bois,com,mat,nb):
    """ce qui rend chaque maison unique : perron, auvent, marquise, treille, cadran solaire, lanterne, frise, banc"""
    R=lambda *q:q[rng.integers(len(q))];sud=reg in('pro','apr','azu','rho');g=M();FER=H('#2f4a44')
    if rng.random()<.45:        # perron aux marches arrondies
        for i in range(R(1,2,2)):g.boite(xp-.85+i*.14,xp+.85-i*.14,-.05,.10+i*.09,.02,.62-i*.26,sb(enc if enc is not BO2 else PI2,.96),.05)
    k=rng.random()
    if not com and k<.26:       # petit auvent couvert comme le toit
        y=min(he-.05,2.95)
        for i in range(5):g.barre((xp-.95,y+.34-i*.085,.10+i*.17),(xp+.95,y+.34-i*.085,.10+i*.17),.085,tc if i%2 else sb(tc,1.08),6)
        for s in(-1,1):g.barre((xp+s*.78,y-.62,.05),(xp+s*.78,y-.02,.62),.055,bois,6)
    elif not com and k<.40 and not sud:   # marquise en verre et fer
        y=min(he-.02,2.95);poly(g,[(xp-.95,y),(xp+.95,y),(xp+.95,y+.05),(xp-.95,y+.05)],.05,FER)
        for i in range(5):x=xp-.9+i*.45;g.barre((x,y+.32,.04),(x,y,.85),.03,FER,5)
        for q in((.04,.32),(.45,.17),(.85,.0)):g.barre((xp-.95,y+q[1],q[0]),(xp+.95,y+q[1],q[0]),.035,FER,5)
        for s in(-1,1):g.barre((xp+s*.9,y-.4,.04),(xp+s*.9,y,.75),.03,FER,5)
        for i in range(4):
            x=xp-.9+i*.45;g.quad((x+.03,y+.30,.06),(x+.42,y+.30,.06),(x+.42,y,.83),(x+.03,y,.83),H('#a9d3d6'),(0,.9,.4))
    elif not com and sud and k<.58:       # treille : poutres rondes et feuilles
        y=min(he-.1,2.75);X0,X1=max(-w/2+.3,xp-2.0),min(w/2-.3,xp+2.0)
        for x in(X0,X1):g.barre((x,0,1.7),(x,y,1.7),.07,bois,6)
        g.barre((X0-.15,y,1.7),(X1+.15,y,1.7),.07,bois,6)
        for x in np.arange(X0,X1+.01,.55):g.barre((x,y+.08,.05),(x,y+.08,1.9),.045,sb(bois,1.1),5)
        for _ in range(int((X1-X0)*5)):mo.boule(g,X0+(X1-X0)*rng.random(),y+.16+.1*rng.random(),.2+1.6*rng.random(),.26,.17,R(H('#6fa04f'),H('#86ad58'),H('#5c8f45')),6)
    if rng.random()<.30:        # lanterne pres de la porte
        x=xp+R(-1,1)*.95;y=2.15;g.barre((x,y+.3,.03),(x,y+.36,.32),.025,FER,5);g.tour(x,.32,[(.05,y-.16),(.10,y-.10),(.13,y+.16)],H('#ffe6a0'),8);g.tour(x,.32,[(.17,y+.16),(.04,y+.30)],FER,8)
    if ne>1 and nb>1 and mat in('crepi','moellon','pierre') and reg in('pro','apr','alp','azu','rho','auv') and rng.random()<.22:
        i=rng.integers(nb-1);x=(xs[i]+xs[i+1])/2;y=(ne-1)*he+he*.45;q=min(.62,tr/2-.72)     # cadran solaire
        if q>.28:
            v=np.linspace(0,2*np.pi,20,endpoint=False);poly(g,[(x+q*np.cos(z),y+q*1.15*np.sin(z)) for z in v],.05,R(H('#e2a03f'),H('#c9694a'),H('#6f93b5')));poly(g,[(x+q*.84*np.cos(z),y+q*.97*np.sin(z)) for z in v],.07,H('#fbf1d8'))
            for z in np.linspace(np.pi*1.08,np.pi*1.92,7):g.barre((x,y+q*.25,.08),(x+q*.7*np.cos(z),y+q*.25+q*.85*np.sin(z),.08),.015,H('#6a5140'),4)
            g.barre((x,y+q*.25,.08),(x,y-q*.12,.30),.02,FER,5)
    if mat=='crepi' and rng.random()<.24:   # frise peinte sous le toit
        c=R(H('#b5664a'),H('#5f8a8c'),H('#d9a441'),H('#7f9a5a'));y=h-.42
        for x in np.arange(-w/2+.75,w/2-.7,.42):poly(g,[(x,y-.11),(x+.13,y),(x,y+.11),(x-.13,y)],.03,c)
    if not com and rng.random()<.22 and nb>2:     # banc contre le mur
        i=int(rng.integers(nb));x=xs[i]
        if abs(x-xp)>1.6:
            g.boite(x-.75,x+.75,.42,.52,.16,.56,bois,.05)
            for s in(-1,1):g.boite(x+s*.55-.07,x+s*.55+.07,0,.44,.2,.52,sb(PI2,.9),.03)
    if g.P:av.pose(g)
def maison(reg,w,l,h,gr,niv=0,com='',mode=None,coin=False):
    """une maison ou un immeuble de la region ; h : hauteur de l'egout. rend le maillage ; TOIT garde la couverture pour la vue de loin"""
    FIN[0]=niv<1;rng=np.random.default_rng(gr);R=lambda *q:q[rng.integers(len(q))];S=ST[reg];k=list(S['m']);pr=np.array([S['m'][q] for q in k]);mat=mode or k[int(np.searchsorted(np.cumsum(pr)/pr.sum(),rng.random()))]
    ck,cs=S['c'][rng.integers(len(S['c']))]
    if ck=='chaume' and (h>6.4 or com or rng.random()<.35):ck,cs='plate',ARD
    if h>10 and reg in('idf','nor','cha','cen') and rng.random()<(1 if reg=='idf' else .6):ck,cs='zinc',ZIN
    tc=R(*cs);ni.COUV['k']=ck;pe=S['p'][0]+(S['p'][1]-S['p'][0])*rng.random();o=S['o'];b0=l/2
    if h>11:pe*=.72
    if ck=='zinc':pe=min(pe,.42)
    vo=H(R(*VO[reg]));m=M();a,b=w/2,l/2;ne=max(1,int(round(h/3.05)));he=h/ne;enc={'brique':PI1,'tuffeau':H('#fffaf0'),'pierre':PI1,'meuliere':BRI,'galets':BRI,'moellon':PI1 if reg not in('auv','nor') else BRI if reg=='nor' else PI2}.get(mat,R(PI1,BLANC,PI2) if mat!='colombage' and mat!='chalet' else BO2)
    bois=R(BO1,BO3,BO2) if reg!='nor' else R(BO3,BO1,H('#5a3a34'),H('#6f4c3a'))
    lf=R(.95,1.05,1.12);hf=min(he*.56,1.75);tr=R(2.35,2.55,2.75);nb=max(1,int(round(w/tr)));tr=w/nb;xs=(np.arange(nb)+.5)*tr-a;av=Face(m,(0,0,b),(1,0,0),(0,0,1));ar=Face(m,(0,0,-b),(-1,0,0),(0,0,-1));cd=Face(m,(a,0,0),(0,0,-1),(1,0,0));cg=Face(m,(-a,0,0),(0,0,1),(-1,0,0))
    r=.42 if mat in('colombage','chalet') else .5;sc=he*1.0 if mat=='colombage' and ne>1 and rng.random()<.55 else .7
    soc={'colombage':GRA if reg=='nor' else PI2,'chalet':H('#b7aa98'),'brique':sb(BRI,.86),'meuliere':sb(MEU,.86)}.get(mat,sb(PI2,.92));mu0={'brique':sb(BRI,R(.94,1.04,1.14)),'meuliere':sb(MEU,R(.98,1.08))}.get(mat,MUR)
    if mat=='moellon':mu0=PIE.get(reg,PIE['pro'])[0];soc=sb(PIE.get(reg,PIE['pro'])[1][0],.95)
    ni.murs(m,a,b,-.8,h,r,mu0,(he if mat=='chalet' and ne>1 else sc,soc))
    TOIT['mu']=bois[:3] if mat=='chalet' and ne>1 else mu0[:3] if mu0 is not MUR else None
    pignon=mat=='chalet' or (mat in('brique','colombage') and w<8.5 and rng.random()<.45 and h<12.5 and not com)
    # --- matiere des murs
    xf=lambda e:xs
    if mat=='colombage':
        for F,L,X in((av,w,xs),(ar,w,[]))+(((cd,l,[]),(cg,l,[])) if niv<1 else ()):
            for e in range(1 if sc>1 else 0,ne):colombage(F,L-2*r*.55,e*he+(.72 if e==0 else .0),(e+1)*he,list(X),lf,rng,bois,niv+(0 if F is av else 1))
    elif niv<1 and mat in('brique','pierre','meuliere','galets'):
        pal={'brique':[H('#a85a44'),H('#d08468'),H('#a35540')],'pierre':[H('#d9c9a4'),H('#e8dcc0'),H('#c9b892'),H('#f1e6cc')],'meuliere':[H('#b8854c'),H('#d8ae74'),H('#a87440'),H('#e0bd88')],'galets':[H('#c9c2b4'),H('#a9a498'),H('#d9d0be')]}[mat]
        for F,L in((av,w),(cd,l),(cg,l)):
            for e in range(ne):pierres(F,L,e*he+(.7 if e==0 else 0),(e+1)*he,int(L*(1.5 if mat!='brique' else 1.1)),rng,pal,list(xs) if F is av else list((np.arange(max(1,int(l/3.6)))+.5)*l/max(1,int(l/3.6))-b),lf,mat=='galets')
    if niv<1 and (mat=='moellon' or mat=='chalet'):
        jo,pal,ht,rl=PIE.get(reg,PIE['pro']);y1=(he-.12 if mat=='chalet' and ne>1 else h-.05)
        for F,L in((av,w),(cd,l),(cg,l),(ar,w)):moellons(F,L,.02,y1,rng,pal,ht,rl,r,fin=F is av)
    if mat in('brique','tuffeau','pierre','meuliere') and niv<1:chaine(m,a,b,.7,h-.3,PI1 if mat!='meuliere' else BRI,niv,.42,tr/2-lf*1.0-.06-r)
    if mat in('brique','tuffeau','meuliere') or (mat=='crepi' and rng.random()<.5):
        for e in range(1,ne):ni.bandeau(m,a,b,e*he-.09,.18,.07,PI1 if mat!='meuliere' else BRI)
    if mat=='chalet' and ne>1:        # le haut en planches
        ni.balaye(m,a+.10,b+.10,r,[(-.1,he-.1),(0,he-.02),(0,h),(-.1,h+.02)],bois,3)
        if niv<1:
            for F,L in((av,w),(cd,l),(cg,l),(ar,w)):
                for y in np.arange(he+.32,h-.1,.34):poutre(F,(-L/2+r*.5,y),(L/2-r*.5,y),.05,sb(bois,.72),.125)
    dec=.12 if mat=='chalet' else 0
    # --- rez-de-chaussee
    ip=int(rng.integers(nb));f0=R(0,0,.3,.45) if mat!='chalet' else 0;pc=R(BO2,H('#3f6a5a'),H('#3f5f80'),H('#8a3a30'),H('#6b7f58'));faits=False;i=0
    while i<nb:
        x=xs[i];o_=av.o.copy()
        if i==ip:av.o=o_+av.u*x;av.pose(porte(1.1 if h<9 else 1.25,2.25 if he<3.2 else 2.5,pc,f0,enc,niv))
        elif com and he>2.7:
            j=i
            while j+1<nb and j+1!=ip and j-i<1:j+=1
            X=(xs[i]+xs[j])/2;L_=(j-i+1)*tr-.4;av.o=o_+av.u*X
            if L_>1.6:av.pose(devanture(L_,min(3.3,he-.12),com if not faits else ni.AUTOUR[rng.integers(len(ni.AUTOUR))],rng,niv));faits=True;i=j
        elif mat=='chalet' and nb>2 and i==(ip+2)%nb and rng.random()<.6:        # porte de grange
            av.o=o_+av.u*x;g=M();lw=min(2.4,tr*.86);L=arc(-lw/2,lw/2,0,2.4,.5,7);poly(g,L,.04,bois);cadre(g,L,.16,0,.10,sb(bois,.8));g.boite(-.04,.04,0,2.3,.04,.1,sb(bois,.7),0);av.pose(g)
        else:av.o=o_+av.u*x+[0,.92,0];av.pose(fenetre(lf,min(hf,1.4),vo,enc,f0 if mat!='colombage' else 0,1,1,1 if rng.random()<.9 else 0,1,None,int(rng.integers(1,9)) if niv<1 and rng.random()<.35 else None,niv))
        av.o=o_;i+=1
    # --- etages
    gf={}
    for e in range(1,ne):
        y=e*he;hh=hf*(.82 if e==ne-1 and ne>2 else 1);yf=y+(he-hh)*.50
        for i,x in enumerate(xs):
            ouv=rng.random()<.88;ja=int(rng.integers(1,9)) if niv<1 and rng.random()<(.32 if reg in('alp','cha') else .14) else None;bf=mat!='chalet' and ne>2 and e<ne-1 and rng.random()<(.16 if reg in('rho','pro') else .07);cle=(ouv,ja,e==ne-1,bf);o_=av.o.copy()
            if mat=='chalet':av.o=o_+av.u*x+av.n*dec+[0,y+(.05 if e==1 else .62),0];q=(e==1);kc=('c',q,ouv);gf.setdefault(kc,fenetre(lf,2.0 if q else 1.25,vo,sb(bois,1.35),0,0 if q else 1,1,ouv,1,None,None,niv));av.pose(gf[kc]);av.o=o_;continue
            if cle not in gf:gf[cle]=fenetre(lf,hh+(yf-y-.14 if bf else 0),vo,enc,.12 if mat in('tuffeau','brique','meuliere') and e==1 else 0,0 if bf else 1,1,ouv,1,None,None if bf else ja,niv)
            av.o=o_+av.u*x+[0,y+.14 if bf else yf,0];av.pose(gf[cle])
            if bf:av.o=o_+av.u*x+[0,y+.12,0];av.pose(balcon(min(tr*.92,lf+1.0),.7,R('fer','volute'),enc,niv))
            av.o=o_
        if mat=='chalet':o_=av.o.copy();av.o=o_+av.n*dec;balcon_bois(av,w-.3,y+.02,1.05,sb(bois,1.12),niv,e==1 or rng.random()<.5);av.o=o_
    # --- dos et cotes
    g2=fenetre(lf*.85,min(hf,1.35)*.92,vo if niv<1 else None,enc,0,1,0,1,0,None,None,1);lb=max(1,int(w/3.3));ls=max(1,int(l/3.6))
    for e in range(ne):
        for x in(np.arange(lb)+.5)*w/lb-a:o_=ar.o.copy();ar.o=o_+ar.u*x+ar.n*(dec if e else 0)+[0,e*he+.95,0];ar.pose(g2);ar.o=o_
        for F in(cd,cg):
            if h<11 or coin or VU[0] or rng.random()<.5:
                for z in(np.arange(ls)+.5)*l/ls-b:o_=F.o.copy();F.o=o_+F.u*z+F.n*(dec if e else 0)+[0,e*he+.95,0];F.pose(g2);F.o=o_
    # --- toit
    if pignon:           # faitage vers la rue
        q=M();q.r=r;yf=ni.toit2(q,b+(.1 if mat=='chalet' else 0),a,h,pe,tc,o,niv,None,bois if mat=='chalet' else mu0)
        coller(m,q,0,0,0,np.pi/2);dd=(o*.9 if mat=='chalet' else .28)
        TOIT.update(k=1,pe=pe,c=tc[:3],zz=1);Y=lambda x:h+(yf-h)*ni.BOMBE(1-abs(x)/a)
        if mat=='colombage' and niv<1:
            for x in np.arange(-a+.9,a-.6,1.05):poutre(av,(x,h+.05),(x,max(h+.3,Y(x)-.35)),.16,bois)
            poutre(av,(-a*.55,h+(yf-h)*.52),(a*.55,h+(yf-h)*.52),.18,bois,.08)
        if mat=='chalet' and niv<1:
            for y in np.arange(h+.3,yf-.6,.34):
                x=a*(1-np.interp(y,Y(np.linspace(a,0,20)),np.linspace(0,1,20)));poutre(av,(-x+.25,y),(x-.25,y),.05,sb(bois,.72),.125)
        if a>2.6:o_=av.o.copy();av.o=o_+av.n*dec+[0,h+.22,0];av.pose(fenetre(.85,min(1.15,(yf-h)*.5),vo if mat=='chalet' or rng.random()<.4 else None,enc if mat!='chalet' else sb(bois,1.35),.42 if mat!='colombage' else 0,1,1,niv=niv));av.o=o_
        # l'avancee du toit, portee par des consoles
        if mat=='chalet':
            q=M();q.r=r;x_=np.linspace(-1,1,13);P=[(a*1.0*u*(1+o/a),h-pe*o*.6+.10+(yf-h+pe*o*.6-.10)*ni.BOMBE(1-abs(u))) for u in x_]
            for (x0,y0),(x1,y1) in zip(P[:-1],P[1:]):
                n=(y0-y1,x1-x0,0);m.quad((x0,y0+.02,b),(x1,y1+.02,b),(x1,y1+.02,b+dd),(x0,y0+.02,b+dd),tc,n);m.quad((x0,y0-.12,b),(x1,y1-.12,b),(x1,y1-.12,b+dd),(x0,y0-.12,b+dd),bois,(-n[0],-n[1],0));m.barre((x0,y0-.05,b+dd),(x1,y1-.05,b+dd),.13,sb(bois,1.15),5)
            if niv<1:
                for x in(-a+.3,a-.3,0):y=Y(x)-.25;m.barre((x,y-.9,b+.1),(x,y,b+dd*.85),.09,bois,5)
        zc=(rng.random()-.5)*b;xc=a*.45*R(-1,1);souche(m,xc,Y(xc)-.1,zc,1.0,'pierre' if reg!='nor' else 'brique',rng) if niv<2 else None
    else:
        cr=rng.random()<(.35 if h<8 else .55) and not coin and False;TOIT.update(k=1,pe=pe,c=tc[:3],zz=0);yf=ni.toit2(m,a,b,h,pe,tc,o,niv,None,mu0) if not coin else ni.toit4(m,a,b,h,pe,tc,o,niv);TOIT['k']=2 if coin else 1
        if ck!='canal' and niv<2 and rng.random()<S['luc'] and pe>.55 and nb>1:
            for x in xs[(1 if nb>3 else 0)::2 if nb>2 else 1]:z=b*.80;y0=h-pe*o*.6+(yf-h+pe*o*.6)*ni.BOMBE((b+o-z)/(b+o));lucarne(m,x,y0-.35,z,1.15,1.05,enc,tc,niv,b*.62,mu0)
        for q in range(R(1,2)):zc=(rng.random()-.5)*b*.8;souche(m,(a-.75)*R(-1,1)*(1 if q==0 else .3),h+(yf-h)*ni.BOMBE(1-abs(zc)/b)-.2,zc,1.1,'brique' if reg in('nor','idf','cha') else 'pierre',rng)
        if ck=='chaume' and niv<1:       # iris du faitage
            for i,x in enumerate(np.arange(-a+.5,a-.3,.42)):m.tour(x,0,[(.12,yf),(.16,yf+.12),(.05,yf+.3),(0,yf+.36)],[H('#6f9a4a'),H('#7f6fb8'),H('#86ad58')][i%3],5)
    # --- la vie autour
    if niv<1:
        if h<9.5 and not com and rng.random()<.42:
            x=xs[ip]+R(-1,1)*tr*.5
            if abs(x)<a-.5:grimpant(av,x,min(h-.4,2.4+1.6*rng.random()),rng,R(H('#e2607a'),H('#f5e9d6'),H('#8f6fc0'),H('#e8a03f')))
        if not com:
            for s in(-1,1):
                if rng.random()<.5:x=xs[ip]+s*.95;m.tour(x,b+.32,[(.17,0),(.22,.36),(.16,.36)],H('#c4694a'),8);mo.boule(m,x,.3,b+.32,.26,.5,H('#6fa04f'),7);[mo.boule(m,x+.16*np.cos(q),.52,b+.32+.16*np.sin(q),.08,.15,H('#e2607a'),5) for q in(0,2.1,4.2)]
        ornements(av,xs[ip],w,h,he,ne,xs,tr,reg,np.random.default_rng(gr+77),enc,tc,bois,com,mat,nb)
        if reg=='alp' and rng.random()<.5:
            x0=-a+.25;g=M();[g.barre((x0+.15+i*.26,.14+j*.25,b+.05),(x0+.15+i*.26,.14+j*.25,b+.5),.12,[H('#b98a58'),H('#a5774a'),H('#c99c6a')][(i+j)%3],6) for i in range(5) for j in range(4) if abs(x0+.15+i*.26-xs[ip])>.9];m.P+=g.P;m.N+=g.N;m.C+=g.C;m.I+=[q+m.n for q in g.I];m.n+=g.n
    ni.COUV['k']='canal';return m.fin()
def batiment(reg,w,l,h,gr,niv=0,com='',coin=False):
    """le bon batiment selon la region et la taille"""
    bq_.PAYS[0]={'mon':'azu'}.get(reg,reg);rng=np.random.default_rng(gr+5);k=rng.random();reg={'mon':'azu'}.get(reg,reg);r0=reg;reg={'auv':'cen','apr':'pro','bou':'cha'}.get(reg,reg);VU[0]=int(coin);co4=int(coin)==7 and k<.45;ni.OPT.clear();TOIT['zz']=0;TOIT['mu']=None
    if reg=='sav' and com and 7<h<11 and k<.8:ni.OPT.update(tuiles=SAV,arcades=True);q=ni.batir('turin',w,l,h,gr,niv,False,coin,com);ni.OPT.clear();return q
    if h<11 and reg!='azu':return maison(r0,w,l,h,gr,niv,com,None,co4)
    if reg=='azu':
        st=('villa' if w>9.5 and h<8 and not com else 'cour' if h<8 and not com else 'vieux' if w<8.5 else 'turin' if k<.35 else 'belle' if k<.7 else 'deco' if k<.88 else 'moderne');return ni.batir(st,w,l,h,gr,niv,False,coin,com)
    if reg in('als','tro') and w<=17 and (h<19 or k<.5):return maison(r0,w,l,h,gr,niv,com,'colombage' if k<.88 else None,co4)      # les pans de bois montent jusqu'en haut
    if reg=='pic' and w<=17 and k<.72:return maison(r0,w,l,h,gr,niv,com,'brique',co4)
    if reg=='sav' and w<=17 and k<.85:ni.OPT.update(tuiles=SAV,arcades=True);q=ni.batir('turin',w,l,h,gr,niv,False,coin,com);ni.OPT.clear();return q      # les arcades d'Annecy
    reg={'als':'cha','tro':'cha','pic':'nor','sav':'rho'}.get(reg,reg)
    pa=reg=='idf'   # Paris et ses environs : pierre blonde et zinc, presque partout
    if h>19 and k<(.06 if pa else .22 if reg not in('rho','pro') else .4) or w>17:return ni.batir('moderne',w,l,h,gr,niv,False,coin,com)
    if reg in('idf','cha','cen','nor','alp') and w>(6.8 if pa else 7.7) and k<(.95 if pa else .8):        # immeubles de pierre, comble de zinc ou d'ardoise, garde-corps
        ni.OPT.update(comble=True,nu=reg=='idf' or k<.3);q=ni.batir('belle',w,l,h,gr,niv,False,coin,com);ni.OPT.clear();return q
    if reg in('rho','pro') and w>8.5 and k<.7:return ni.batir('turin' if k<.35 else 'belle',w,l,h,gr,niv,False,coin,com)
    if k>(.97 if pa else .93):return ni.batir('deco',w,l,h,gr,niv,False,coin,com)
    return maison(r0,w,l,h,gr,niv,com,{'nor':['brique','colombage','pierre','moellon'][gr%4],'cha':'pierre','bou':'moellon','auv':'moellon','apr':'crepi','idf':'crepi','cen':'tuffeau','alp':'moellon'}.get(r0,'crepi') if k>.4 else None,co4)
if __name__=='__main__':
    sys.path.insert(0,'/tmp');import r3,cv2;from PIL import Image,ImageDraw,ImageFont
    f=ImageFont.truetype(__file__.rsplit('/',3)[0]+'/jeu/polices/fira700.woff',20);NO={'nor':'Normandie','cha':'Champagne et Bourgogne','idf':'Île-de-France','cen':'Val de Loire','rho':'Vallée du Rhône','alp':'Alpes','pro':'Provence','auv':'Auvergne','apr':'Arrière-pays','bou':'Bourgogne','als':'Alsace','tro':'Troyes','pic':'Picardie','sav':'Savoie'};G=[]
    for reg in(sys.argv[2:] or list(NO)):
        L=[]
        for i,(w,l,h,c) in enumerate(((8.6,8.6,5.7,''),(9.6,9,6.0,''),(8.0,9,8.9,'boulangerie'),(11,10,10.2,'café'),(12.5,11,17,'librairie'))):
            P,N,C,I=batiment(reg,w,l,h,i*7+len(reg)+ord(reg[0]),0,c);n1=len(batiment(reg,w,l,h,i*7+len(reg)+ord(reg[0]),1,c)[3]);t=np.array(hexa(ST[reg]['mu'][i%len(ST[reg]['mu'])]));im=r3.rendu(P,C[:,:3]*np.where(C[:,3:]>.5,t,1)*255,I,.5,.22,420,420,N=N);cv2.putText(im,f'{len(I)}/{n1}',(6,14),0,.4,(0,0,0),1);L.append(im)
        q=np.vstack([np.hstack(L),np.full((36,2100,3),(110,150,100),'u1')]);p=Image.fromarray(q[:,:,::-1]);ImageDraw.Draw(p).text((1050,437),NO[reg],font=f,fill=(255,250,235),anchor='mm');G.append(np.array(p)[:,:,::-1])
    cv2.imwrite(sys.argv[1],np.vstack(G),[1,90])
