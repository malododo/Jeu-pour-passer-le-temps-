# boutiques.py : chaque commerce a sa vraie devanture, son nom, son enseigne sculptee et ce qu'il vend en vitrine. Noms inventes, aucune marque.
import numpy as np,cv2,sys,os
sys.path.insert(0,__file__.rsplit('/',1)[0]);from pieces import *;import mobilier as mo
from PIL import Image,ImageDraw,ImageFont
_F=ImageFont.truetype(os.path.dirname(os.path.abspath(__file__))+'/../../jeu/polices/fira700.woff',96);_G={}
def _aire(P):x,y=P.T;return .5*np.sum(x*np.roll(y,-1)-np.roll(x,-1)*y)
def _oreilles(P):
    P=[tuple(p) for p in P];I=list(range(len(P)));T=[];g=0
    c=lambda a,b,d:(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0])
    while len(I)>3 and g<4000:
        ok=False
        for k in range(len(I)):
            a,b,d=I[k-1],I[k],I[(k+1)%len(I)];A,B,D=P[a],P[b],P[d]
            if c(A,B,D)<=1e-9:continue
            if any(q not in(a,b,d) and P[q] not in(A,B,D) and c(A,B,P[q])>=-1e-9 and c(B,D,P[q])>=-1e-9 and c(D,A,P[q])>=-1e-9 for q in I):continue
            T.append((a,b,d));I.pop(k);ok=True;break
        g+=1
        if not ok:I.pop(int(np.argmin([abs(c(P[I[k-1]],P[I[k]],P[I[(k+1)%len(I)]])) for k in range(len(I))])))
    if len(I)==3:T.append(tuple(I))
    return np.array(P),T
def lettre(ch):
    """contour d'une lettre, en triangles ; hauteur de capitale 1"""
    if ch in _G:return _G[ch]
    l=_F.getlength(ch)/67;im=Image.new('L',(140,150));ImageDraw.Draw(im).text((10,10),ch,font=_F,fill=255);a=np.array(im);c,h=cv2.findContours((a>127).astype('u1'),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);O=[]
    if h is not None:
        for i in range(len(c)):
            if h[0][i][3]>=0 or len(c[i])<8:continue
            f=lambda q:cv2.approxPolyDP(q,1.1,True)[:,0].astype('f8');P=f(c[i])
            if len(P)<3:continue
            if _aire(P)<0:P=P[::-1]
            k=h[0][i][2]
            while k>=0:       # un trou : on le relie au bord
                Q=f(c[k])
                if len(Q)>=3:
                    if _aire(Q)>0:Q=Q[::-1]
                    j=int(Q[:,0].argmax());d=((P-Q[j])**2).sum(1)+np.where(P[:,0]<Q[j,0],1e6,0);m=int(d.argmin());P=np.vstack([P[:m+1],np.roll(Q,-j,0),Q[j:j+1],P[m:]])
                k=h[0][k][0]
            V,T=_oreilles(P);O.append((np.c_[(V[:,0]-10)/67,(100-V[:,1])/67-.02],T))
    base=_F.getbbox('H');b=(100-10-base[3]+0)/67;O=[(np.c_[v[:,0],v[:,1]-b],t) for v,t in O];_G[ch]=(O,l);return _G[ch]
def largeur(s,h):return sum(lettre(c)[1] for c in s)*h
def texte(m,s,x,y,z,h,co,maxi=None):
    """texte centre, tourne vers +z"""
    L=largeur(s,h)
    if maxi and L>maxi:h*=maxi/L;L=maxi
    x-=L/2
    for c in s:
        O,l=lettre(c)
        for V,T in O:
            if len(T):m.add(np.c_[x+V[:,0]*h,y+V[:,1]*h,np.full(len(V),z)],(0,0,1),co,[(a,b,d) for a,b,d in T])
        x+=l*h
B=mo.boule;BO_=(.60,.40,.25,0);CR=(.98,.95,.86,0);NO=(.16,.15,.15,0);OR=(.93,.74,.33,0)
C_={'pain':(.83,.58,.30,0),'rouge':(.80,.24,.20,0),'vert':(.20,.48,.33,0),'bleu':(.18,.38,.58,0),'rose':(.93,.60,.66,0),'jaune':(.95,.78,.34,0),'brun':(.42,.27,.17,0),'blanc':(.97,.95,.90,0),'violet':(.48,.32,.55,0),'gris':(.55,.58,.60,0)}
def enseigne(m,k,x,y,z):
    """grosse enseigne sculptee, accrochee au-dessus de la porte et vue de loin"""
    c=C_;g=M()
    if k=='pain':
        for s in(1,-1):g.barre((-.5,.1*s-.05,.05*s),(.5,.1*s+.25,.05*s),.13,c['pain'],7)
        for u in(-.3,-.1,.1,.3):g.barre((u-.05,.17+u*.3,.14),(u+.05,.05+u*.3,.17),.03,(.95,.80,.55,0),4)
    elif k=='glace':
        g.tour(0,0,[(0,-.65),(.26,.0),(.24,.03),(0,.03)],(.85,.62,.34,0),9);B(g,-.13,-.02,0,.21,.38,c['rose'],9);B(g,.14,-.02,0,.21,.38,(.75,.88,.68,0),9);B(g,0,.22,0,.22,.40,c['blanc'],9);B(g,.05,.58,0,.07,.13,c['rouge'],6)
    elif k=='tasse':g.tour(0,0,[(.34,-.35),(.38,-.30),(.18,-.27),(.26,-.05),(.31,.2),(.27,.2),(.0,.15)],c['blanc'],12);g.tour(0,0,[(0,.17),(.27,.17)],c['brun'],12);[g.barre((.27+.16*np.sin(a),.02+.13*np.cos(a),0),(.27+.16*np.sin(a+.6),.02+.13*np.cos(a+.6),0),.035,c['blanc'],5) for a in np.arange(0,2.9,.6)]
    elif k=='poisson':
        g.tour(0,0,[(0,-.5),(.16,-.3),(.22,0),(.15,.3),(.05,.5)],(.45,.66,.76,0),9);P,N,C,I=g.fin();g=M();g.add(np.c_[P[:,1],P[:,0]*1.2,P[:,2]],np.c_[N[:,1],N[:,0],N[:,2]],C,I[:,[0,2,1]]);g.quad((.42,0,0),(.75,.28,0),(.66,0,0),(.75,-.28,0),(.36,.56,.68,0),(0,0,1));g.quad((.42,0,-.01),(.75,.28,-.01),(.66,0,-.01),(.75,-.28,-.01),(.36,.56,.68,0),(0,0,-1));B(g,-.33,.03,.12,.04,.08,NO,6)
    elif k=='croix':
        for q in((-.42,.42,-.14,.14),(-.14,.14,-.42,.42)):g.boite(*q,-.08,.08,(.25,.68,.38,0),.05);g.quad((q[0],q[2],-.08),(q[1],q[2],-.08),(q[1],q[3],-.08),(q[0],q[3],-.08),(.25,.68,.38,0),(0,0,-1))
    elif k=='ciseaux':
        for s in(1,-1):
            g.barre((-.16*s,-.15,0),(.10*s,.5,0),.045,(.78,.81,.84,0),4);[g.barre((-.2*s+.14*np.cos(a),-.32+.14*np.sin(a),0),(-.2*s+.14*np.cos(a+.8),-.32+.14*np.sin(a+.8),0),.04,c['rouge'],4) for a in np.arange(0,6.2,.8)]
    elif k=='fleur':
        for i in range(6):a=i*np.pi/3;B(g,.25*np.cos(a),.25*np.sin(a)-.1,0,.16,.22,c['rose'],7)
        B(g,0,-.12,.08,.15,.24,c['jaune'],8)
    elif k=='livre':
        for s in(1,-1):g.quad((0,-.3,.06),(.45*s,-.22,-.04),(.45*s,.34,-.04),(0,.26,.06),c['blanc'],(-.2*s,0,1));g.quad((0,-.34,.03),(.5*s,-.26,-.08),(.5*s,.36,-.08),(0,.28,.03),c['bleu'],(.2*s,0,-1));[g.quad((.06*s,y_,.055),(.36*s,y_+.05,-.012),(.36*s,y_+.085,-.012),(.06*s,y_+.035,.055),c['gris'],(0,0,1)) for y_ in(-.15,-.03,.09)]
    elif k=='chapeau':g.tour(0,0,[(.0,-.2),(.52,-.2),(.52,-.14),(.29,-.12),(.30,.32),(.26,.38),(0,.38)],NO,14);g.tour(0,0,[(.305,-.11),(.31,.02)],c['rouge'],14)
    elif k=='chaussure':
        g.boite(-.45,.45,-.35,-.28,-.14,.14,NO,.03);B(g,.24,-.30,0,.22,.26,c['brun'],9);B(g,.0,-.30,0,.22,.34,c['brun'],9);g.tour(-.22,0,[(.20,-.30),(.19,.0),(.17,.35),(.13,.36)],c['brun'],9)
    elif k=='fromage':
        g.add([(-.45,-.25,.2),(.45,-.25,0),(-.45,-.25,-.2)],(0,-1,0),c['jaune'],[[0,1,2]]);g.add([(-.45,.18,.2),(.45,.18,0),(-.45,.18,-.2)],(0,1,0),(.98,.86,.50,0),[[0,1,2]]);
        for A,B_,n in(((-.45,.2),(.45,0),(.2,0,1)),((-.45,-.2),(.45,0),(.2,0,-1)),((-.45,-.2),(-.45,.2),(-1,0,0))):g.quad((A[0],-.25,A[1]),(B_[0],-.25,B_[1]),(B_[0],.18,B_[1]),(A[0],.18,A[1]),c['jaune'],n)
        for u,v in((-.25,.02),(0,-.1),(-.05,.08)):g.tour(u,.17-u*.22,[(0,v-.04),(.05,v)],(.80,.58,.22,0),6)
    elif k=='cle':
        [g.barre((-.3+.17*np.cos(a),.17*np.sin(a),0),(-.3+.17*np.cos(a+.7),.17*np.sin(a+.7),0),.05,OR,5) for a in np.arange(0,6.2,.7)];g.barre((-.13,0,0),(.5,0,0),.05,OR,6);[g.barre((u,0,0),(u,-.18,0),.05,OR,4) for u in(.32,.46)]
    elif k=='photo':g.boite(-.42,.42,-.28,.22,-.14,.14,NO,.07);g.boite(-.16,.16,.2,.34,-.1,.1,NO,.04);g.barre((0,-.03,.1),(0,-.03,.30),.17,c['gris'],12);g.barre((0,-.03,.28),(0,-.03,.32),.12,(.45,.65,.80,0),12)
    elif k=='roue':[g.barre((.36*np.cos(a),.36*np.sin(a),0),(.36*np.cos(a+.45),.36*np.sin(a+.45),0),.10,NO,6) for a in np.arange(0,6.28,.45)];g.barre((0,0,-.05),(0,0,.05),.2,c['gris'],12)
    elif k=='olive':B(g,-.12,-.3,0,.24,.5,(.45,.55,.25,0),9);B(g,.2,-.18,.06,.20,.42,(.36,.24,.34,0),9);g.quad((0,.1,.02),(.35,.35,.02),(.5,.32,.02),(.2,.08,.02),(.30,.50,.28,0),(0,0,1))
    elif k=='socca':g.tour(0,0,[(0,.02),(.45,.02),(.47,-.03),(.40,-.08),(0,-.08)],(.93,.72,.28,0),14);P,N,C,I=g.fin();g=M();g.add(np.c_[P[:,0],P[:,2],P[:,1]],np.c_[N[:,0],N[:,2],N[:,1]],C,I[:,[0,2,1]]);[g.quad((u-.05,v-.04,.03),(u+.05,v-.04,.03),(u+.05,v+.04,.03),(u-.05,v+.04,.03),(.70,.45,.18,0),(0,0,1)) for u,v in((-.2,.1),(.1,.2),(.15,-.15),(-.1,-.2))]
    elif k=='couverts':
        g.barre((-.18,-.5,0),(-.18,.1,0),.04,(.85,.87,.88,0),5);[g.barre((-.18+u,.1,0),(-.18+u,.42,0),.022,(.85,.87,.88,0),4) for u in(-.1,-.033,.033,.1)];g.barre((-.29,.1,0),(-.07,.1,0),.035,(.85,.87,.88,0),4);g.barre((.18,-.5,0),(.18,.05,0),.04,(.85,.87,.88,0),5);g.quad((.14,.05,.01),(.27,.05,.01),(.27,.40,.01),(.14,.48,.01),(.85,.87,.88,0),(0,0,1))
    elif k=='gateau':g.tour(0,0,[(0,.0),(.36,.0),(.36,-.32),(0,-.32)],(.96,.86,.72,0),12);g.tour(0,0,[(.0,.05),(.30,.05),(.38,-.02),(.37,-.10)],c['rose'],12);B(g,0,.03,0,.08,.15,c['rouge'],7)
    elif k=='savon':
        for i,q in enumerate((c['violet'],(.62,.75,.50,0),c['jaune'])):g.boite(-.32+.06*i,.32-.02*i,-.3+i*.2,-.12+i*.2,-.18,.18,q,.05)
    elif k=='viande':B(g,-.1,-.3,0,.30,.5,(.78,.36,.30,0),10);g.barre((.15,.02,0),(.45,.25,0),.06,c['blanc'],6);B(g,.48,.2,0,.09,.16,c['blanc'],6)
    elif k=='fruit':B(g,-.18,-.3,0,.22,.40,(.93,.55,.20,0),9);B(g,.18,-.3,0,.22,.40,c['rouge'],9);B(g,0,.0,0,.22,.42,(.55,.70,.30,0),9)
    elif k=='carotte':g.tour(0,0,[(0,-.5),(.20,.1),(.12,.35),(0,.4)],c['rouge'],8)
    elif k=='lit' or k=='etoile':
        for i in range(5):
            a=np.pi/2+i*2*np.pi/5;r1,r2=.42,.18;q=[(0,0,.09),(r2*np.cos(a-.63),r2*np.sin(a-.63),0),(r1*np.cos(a),r1*np.sin(a),0),(r2*np.cos(a+.63),r2*np.sin(a+.63),0)];g.add(q,(0,0,1),OR,[[0,1,2],[0,2,3]]);g.add([(p[0],p[1],-p[2]-.01) for p in q],(0,0,-1),OR,[[0,1,2],[0,2,3]])
    elif k=='vase':g.tour(0,0,[(0,-.45),(.14,-.45),(.10,-.38),(.28,-.05),(.22,.2),(.10,.32),(.18,.42)],c['bleu'],11);g.tour(0,0,[(.285,-.08),(.275,.04)],c['blanc'],11)
    elif k=='ancre':g.barre((0,-.4,0),(0,.35,0),.05,NO,5);g.barre((-.2,.2,0),(.2,.2,0),.045,NO,5);[g.barre((.34*np.cos(a),-.1+.34*np.sin(a),0),(.34*np.cos(a+.45),-.1+.34*np.sin(a+.45),0),.05,NO,5) for a in np.arange(np.pi+.2,2*np.pi-.3,.45)]
    P,N,C,I=g.fin();m.barre((x,y+.62,z-.62),(x,y+.62,z+.1),.028,FER,5);m.barre((x,y+.45,z),(x,y+.62,z),.02,FER,4);ca,sa=np.cos(-.75),np.sin(-.75);m.add(np.c_[(P[:,0]*ca+P[:,2]*-sa)*1.05+x,P[:,1]*1.05+y,(P[:,0]*sa+P[:,2]*ca)*1.05+z],np.c_[N[:,0]*ca-N[:,2]*sa,N[:,1],N[:,0]*sa+N[:,2]*ca],C,I)
# commerce : nom ecrit, enseigne, couleur du bois, store ?
T={'boulangerie':(['Boulangerie','Au Bon Pain Doré','Le Fournil'],'pain','brun',1),'pâtisserie':(['Pâtisserie','Douceurs du Sud'],'gateau','rose',1),'café':(['Café du Port','Café de la Place','Grand Café','Café des Arts'],'tasse','vert',1),'restaurant':(['Chez Tante Rose','La Table Niçoise','Le Petit Marin','Au Soleil'],'couverts','rouge',1),'brasserie':(['Brasserie Centrale','La Grande Brasserie'],'couverts','vert',1),'glacier':(['Glacier','Aux Mille Parfums'],'glace','rose',1),'socca':(['Socca','La Reine Socca'],'socca','jaune',1),'pâtes fraîches':(['Pâtes fraîches'],'olive','jaune',1),'poissonnerie':(['Poissonnerie','La Marée'],'poisson','bleu',1),'boucherie':(['Boucherie'],'viande','rouge',1),'fromager':(['Fromager','Crèmerie'],'fromage','jaune',1),'primeur':(['Primeur','Fruits et légumes'],'fruit','vert',1),'épicerie':(['Épicerie','Huiles et olives'],'olive','vert',1),'savonnerie':(['Savonnerie'],'savon','violet',0),'fleuriste':(['Fleurs','Au Mimosa'],'fleur','vert',1),'artisan':(['Poterie','Atelier'],'vase','bleu',0),'antiquaire':(['Antiquités','Brocante'],'vase','brun',0),'articles de marine':(['Marine et pêche'],'ancre','bleu',0),'grand magasin':(['Grand Magasin','Nouveautés'],'etoile','brun',1),'mode':(['Mode de Paris','La Couture'],'chapeau','violet',1),'chaussures':(['Chaussures','Le Bon Pas'],'chaussure','brun',0),'librairie':(['Librairie','Livres'],'livre','bleu',0),'banque':(['Banque'],'etoile','gris',0),'pharmacie':(['Pharmacie'],'croix','vert',0),'bijoutier':(['Bijouterie'],'etoile','bleu',0),'chapelier':(['Chapelier'],'chapeau','brun',0),'garage':(['Garage','Mécanique'],'roue','gris',0),'coiffeur':(['Coiffeur','Salon'],'ciseaux','bleu',0),'quincaillerie':(['Quincaillerie'],'cle','rouge',0),'droguerie':(['Droguerie'],'savon','bleu',0),'tabac':(['Tabac'],'carotte','brun',0),'couturier':(['Couturier'],'ciseaux','violet',0),'tailleur':(['Tailleur'],'ciseaux','brun',0),'photographe':(['Photographe'],'photo','gris',0),'hôtel':(['Hôtel de la Baie','Hôtel des Palmiers','Hôtel Bellevue','Hôtel du Parc'],'etoile','bleu',1),'casino':(['Casino'],'etoile','rouge',1)}
def vitrine(m,k,v0,v1,rng):
    """ce qu'on voit derriere la vitre"""
    c=C_;n=max(2,int((v1-v0)/.42));X=np.linspace(v0+.22,v1-.22,n)
    for et,y in enumerate((.62,1.35)):
        m.boite(v0,v1,y-.05,y,.02,.12,(.72,.56,.40,0),0)
        for i,x in enumerate(X):
            q=(i+et)%3
            if k in('boulangerie',):
                if et:m.barre((x-.02,y,.13),(x+.12,y+.5,.13),.05,c['pain'],5)
                else:B(m,x,y,.14,.14,.20,(.80,.55,.28,0),7)
            elif k in('fleuriste',):B(m,x,y+.14,.14,.14,.26,[c['rose'],c['jaune'],c['rouge']][q],7);m.tour(x,.14,[(.08,y),(.10,y+.16)],(.70,.42,.28,0),6)
            elif k in('librairie',):m.boite(x-.12,x+.02,y,y+.34,.1,.16,[c['rouge'],c['bleu'],c['vert']][q],.01);m.boite(x+.03,x+.13,y,y+.28,.1,.16,[c['jaune'],c['violet'],c['blanc']][q],.01)
            elif k in('poissonnerie',):m.barre((x-.14,y+.07,.14),(x+.12,y+.09,.14),.06,[(.50,.70,.80,0),(.93,.58,.45,0),(.65,.72,.76,0)][q],6)
            elif k in('mode','couturier','tailleur','grand magasin') and et==0:m.tour(x,.14,[(.0,y+.98),(.07,y+.94),(.05,y+.80),(.12,y+.72),(.09,y+.48),(.20,y+.02)],[c['rouge'],c['bleu'],c['blanc']][q],7)
            elif k in('chapelier',):m.tour(x,.14,[(.0,y+.26),(.09,y+.26),(.10,y+.12),(.19,y+.10),(.19,y+.08)],[NO,c['brun'],c['blanc']][q],8)
            elif k in('primeur','épicerie'):B(m,x-.06,y,.14,.09,.15,[(.93,.55,.20,0),c['rouge'],(.55,.70,.30,0)][q],6);B(m,x+.08,y,.15,.08,.14,[c['jaune'],(.55,.70,.30,0),(.5,.3,.5,0)][q],6)
            elif k in('pharmacie','droguerie','savonnerie'):m.tour(x,.14,[(.08,y),(.08,y+.18),(.03,y+.24),(.03,y+.32)],[(.40,.65,.50,0),c['bleu'],c['jaune']][q],6)
            elif k in('glacier','pâtisserie'):B(m,x,y,.14,.12,.18,[c['rose'],c['blanc'],(.70,.86,.68,0)][q],7)
            elif k in('antiquaire','artisan','bijoutier'):m.tour(x,.14,[(.04,y),(.10,y+.14),(.05,y+.26),(.07,y+.30)],[c['bleu'],(.82,.50,.32,0),OR][q],7)
            elif k=='boucherie':
                if et:m.barre((x,y+.72,.14),(x,y+.30,.14),.055,[(.72,.28,.22,0),(.85,.50,.42,0),(.60,.24,.20,0)][q],6);m.barre((x-.13,y+.76,.14),(x+.13,y+.76,.14),.012,FER,3)
                else:B(m,x,y,.14,.14,.18,[(.80,.38,.32,0),(.92,.62,.55,0)][q%2],7)
            elif k=='fromager':m.tour(x,.14,[(0,y+.13),(.11,y+.13),(.14,y+.10),(.14,y+.02),(.12,y)],[c['jaune'],(.98,.93,.80,0),(.88,.62,.30,0)][q],10)
            elif k=='garage':
                if et:m.tour(x,.14,[(.06,y),(.07,y+.02),(.07,y+.22),(.03,y+.27)],[c['rouge'],c['jaune'],c['bleu']][q],7)
                else:[m.barre((x+.13*np.cos(a),y+.16+.13*np.sin(a),.14),(x+.13*np.cos(a+.8),y+.16+.13*np.sin(a+.8),.14),.045,NO,5) for a in np.arange(0,6.2,.8)]
            elif k=='quincaillerie':
                if et:m.barre((x,y+.05,.14),(x,y+.5,.14),.022,BO_,4);m.boite(x-.09,x+.09,y+.44,y+.54,.1,.18,c['gris'],.02)
                else:m.tour(x,.14,[(.09,y),(.13,y+.20),(.14,y+.21),(.12,y+.21),(.08,y+.03)],[c['gris'],c['rouge'],c['bleu']][q],9)
            elif k=='chaussures':
                f_=[c['brun'],NO,c['rouge']][q];m.boite(x-.13,x+.11,y,y+.05,.08,.18,f_,.02);B(m,x+.06,y+.02,.13,.06,.09,f_,6);m.tour(x-.08,.13,[(.05,y+.03),(.05,y+.17 if not et else y+.32),(.03,y+.18 if not et else y+.33)],f_,6)
            elif k=='tabac':m.boite(x-.11,x+.11,y,y+.12,.08,.2,[c['brun'],c['rouge'],OR][q],.02);m.boite(x-.09,x+.09,y+.12,y+.22,.09,.19,[OR,c['blanc'],c['vert']][q],.02)
            elif k=='photographe':m.boite(x-.14,x+.14,y+.03,y+.40,.10,.14,[OR,c['brun'],NO][q],.02);m.quad((x-.10,y+.08,.145),(x+.10,y+.08,.145),(x+.10,y+.35,.145),(x-.10,y+.35,.145),[(.80,.72,.60,0),(.62,.70,.74,0),(.86,.80,.70,0)][q],(0,0,1));B(m,x,y+.17,.15,.04,.09,[(.35,.30,.28,0),(.45,.35,.28,0)][i%2],6)
            elif k=='coiffeur':
                if et:B(m,x,y+.10,.14,.09,.20,(.93,.76,.62,0),7);B(m,x,y+.18,.12,.115,.19,[(.30,.20,.14,0),(.80,.62,.32,0),(.55,.26,.16,0)][q],7);m.tour(x,.14,[(.04,y),(.03,y+.12)],c['blanc'],6)
                else:m.tour(x,.14,[(.05,y),(.05,y+.18),(.02,y+.22),(.02,y+.27)],[c['rose'],c['bleu'],c['violet']][q],7)
            elif k=='banque':
                if et==0:m.quad((x-.2,y,.12),(x+.2,y,.12),(x+.2,y+1.45,.12),(x-.2,y+1.45,.12),[(.62,.24,.22,0),(.54,.20,.19,0)][i%2],(0,0,1))
            elif k=='pâtes fraîches':m.tour(x,.14,[(.06,y),(.14,y+.09),(.12,y+.10)],c['blanc'],8);B(m,x,y+.07,.14,.11,.13,[(.95,.82,.45,0),(.55,.70,.38,0),(.92,.52,.32,0)][q],7)
            elif k=='socca':m.tour(x,.14,[(0,y+.05),(.16,y+.05),(.17,y+.02),(.15,y)],[(.93,.72,.28,0),(.85,.58,.22,0)][i%2],9)
            elif k=='articles de marine':
                if et:[m.barre((x+.12*np.cos(a),y+.16+.12*np.sin(a),.14),(x+.12*np.cos(a+.8),y+.16+.12*np.sin(a+.8),.14),.04,[c['rouge'],CR][j%2],5) for j,a in enumerate(np.arange(0,6.2,.8))]
                else:B(m,x,y,.14,.11,.24,[c['rouge'],OR,c['blanc']][q],7);m.barre((x,y+.22,.14),(x,y+.34,.14),.02,FER,4)
            elif k in('hôtel','casino'):
                if et==0:
                    if q==0:m.tour(x,.14,[(.09,y),(.12,y+.2)],(.70,.42,.28,0),7);B(m,x,y+.18,.14,.17,.4,(.40,.62,.36,0),8)
                    else:m.quad((x-.19,y,.12),(x+.19,y,.12),(x+.12,y+1.45,.12),(x-.12,y+1.45,.12),c['blanc'] if k=='hôtel' else c['rouge'],(0,0,1))
            elif k in('café','restaurant','brasserie') and et:m.barre((x,y+.76,.14),(x,y+.52,.14),.01,FER,3);m.tour(x,.14,[(.03,y+.54),(.11,y+.38),(.09,y+.38)],OR,7)
            elif et==0:m.tour(x,.14,[(.05,y),(.06,y+.22),(.025,y+.30),(.025,y+.38)],[c['vert'],c['rouge'],c['jaune']][q],6)
PAYS=['azu']      # la region de la maison que l'on dessine (regions.batiment)
# les noms du bord de mer restent au bord de la mer ; chaque pays a les siens
SUD={'Café du Port','La Table Niçoise','Le Petit Marin','Au Soleil','Douceurs du Sud','Au Mimosa','Hôtel de la Baie','Hôtel des Palmiers','Huiles et olives','Au Bon Pain Doré'}
PART={'café':['Café du Commerce','Café de la Gare','Café des Sports','Au Rendez-vous'],'restaurant':['Chez Tante Rose','L’Auberge','Le Relais','Chez Marcel'],'pâtisserie':['Pâtisserie','Aux Délices'],'fleuriste':['Fleurs','La Rose'],'hôtel':['Hôtel des Voyageurs','Hôtel du Commerce','Hôtel de France','Hôtel du Parc'],'épicerie':['Épicerie','Épicerie fine'],'boulangerie':['Boulangerie','Le Fournil','Au Pain de Campagne']}
LIEU={'idf':{'restaurant':['Le Bouillon','Au Pied de Bœuf'],'café':['Café de la Butte','Le Zinc'],'boulangerie':['À la Baguette']},'nor':{'restaurant':['La Pommeraie','Au Bon Cidre'],'épicerie':['Beurre et crème'],'hôtel':['Hôtel des Falaises']},'cha':{'restaurant':['La Coupe d’Or'],'café':['Café des Vignes']},'rho':{'restaurant':['Le Bouchon','La Quenelle'],'café':['Café des Canuts'],'boulangerie':['À la Brioche']},'cen':{'restaurant':['La Potée','Au Volcan'],'hôtel':['Hôtel des Sources']},'alp':{'restaurant':['La Marmite','Au Vieux Chalet'],'hôtel':['Hôtel des Cimes','Hôtel du Glacier'],'café':['Café des Guides']},'pro':{'restaurant':['Au Mistral','La Bouillabaisse'],'café':['Café des Platanes'],'hôtel':['Hôtel des Cigales'],'épicerie':['Huiles et olives'],'fleuriste':['Au Mimosa']},'als':{'restaurant':['À la Cigogne','La Choucroute'],'boulangerie':['Au Bretzel'],'hôtel':['Hôtel de la Cigogne']},'sav':{'restaurant':['La Fondue'],'hôtel':['Hôtel du Lac']},'bou':{'restaurant':['L’Escargot'],'café':['Café des Vendanges']},'pic':{'restaurant':['La Ficelle'],'café':['Café du Beffroi']},'tro':{'restaurant':['L’Andouillette']},'auv':{'restaurant':['L’Aligot'],'hôtel':['Hôtel du Puy']},'apr':{'restaurant':['Au Thym'],'hôtel':['Hôtel de la Source']}}
def noms(k):
    r=PAYS[0]
    if r=='azu':return T[k][0]
    L=[n for n in PART.get(k,T[k][0]) if n not in SUD];return (L+LIEU.get(r,{}).get(k,[])*2) or T[k][0]
def devanture(l,h,k,rng,niv=0):
    m=M();no,en,co,st=T[k];no=noms(k);c=C_[co];fc=tuple(v*.78 for v in c[:3])+(0,);cl=tuple(min(1,v*.55+.42) for v in c[:3])+(0,);a=l/2;nom=no[rng.integers(len(no))];m.boite(-a,a,0,h,-.7,.10,c,.04)
    pw=min(1.15,l*.36);g=rng.random()<.5;x0,x1=-a+.2,a-.2;xd=x1-pw/2 if g else x0+pw/2;v0,v1=(x0,x1-pw-.18) if g else (x0+pw+.18,x1);hv=h-.75;vi=(.46,.62,.68,0)
    m.quad((v0,.5,.104),(v1,.5,.104),(v1,hv,.104),(v0,hv,.104),(.30,.36,.38,0) if niv<1 else vi,(0,0,1));m.quad((xd-pw/2,.10,.115),(xd+pw/2,.10,.115),(xd+pw/2,hv,.115),(xd-pw/2,hv,.115),vi,(0,0,1))
    if niv<1:
        vitrine(m,k,v0,v1,rng);b=.07
        for q in((v0-b,v1+b,.42,.52),(v0-b,v1+b,hv,hv+.09),(v0-b,v0,.42,hv),(v1,v1+b,.42,hv),(xd-pw/2-b,xd-pw/2,.05,hv+.09),(xd+pw/2,xd+pw/2+b,.05,hv+.09)):m.boite(*q,.08,.22,cl,.03)
        m.boite(v0,v1,.10,.38,.10,.15,fc,.03);m.boite(xd-pw/2+.08,xd+pw/2-.08,.15,.75,.10,.15,c,.03);m.tour(xd+(pw/2-.14)*(1 if not g else -1),.17,[(0,1.16),(.045,1.12),(.045,1.04),(0,1.0)],OR,6)
    m.boite(-a-.05,a+.05,h-.58,h-.06,.06,.24,fc,.06);m.boite(-a-.12,a+.12,h-.08,h+.08,0,.32,cl,.05)
    if niv<1:texte(m,nom,0,h-.45,.246,.27,CR,l-.35)
    else:m.quad((-a*.6,h-.42,.245),(a*.6,h-.42,.245),(a*.6,h-.22,.245),(-a*.6,h-.22,.245),CR,(0,0,1))
    if st and rng.random()<.85 and l>1.9:
        A_,B_=[(c,CR),((.80,.22,.18,0),CR),(cl,CR)][rng.integers(3)];n=max(4,int(l/.40));xs=np.linspace(-a,a,n+1);y0,z0,y1,z1=h-.62,.24,h-1.10,1.45
        for i in range(n):
            q=A_ if i%2 else B_
            for s in(1,-1):m.quad((xs[i],y1,z1-.01*(s<0)),(xs[i+1],y1,z1-.01*(s<0)),(xs[i+1],y0,z0),(xs[i],y0,z0),q,(0,.9*s,.45*s))
            if niv<1:xm=(xs[i]+xs[i+1])/2;d=(xs[1]-xs[0])/2;m.add([(xs[i],y1,z1),(xs[i+1],y1,z1),(xm+d*.75,y1-.15,z1),(xm,y1-.20,z1),(xm-d*.75,y1-.15,z1)],(0,0,1),q,[[0,4,3],[0,3,2],[0,2,1]])
    if niv<1:enseigne(m,en,(-a+.3) if g else (a-.3),h+.55,.80)
    # sur le trottoir
    if niv<1 and k in('primeur','fleuriste','épicerie'):
        for i,x in enumerate(np.linspace(v0+.2,v1-.2,max(2,int((v1-v0)/.55)))):
            m.boite(x-.24,x+.24,0,.42,.35,.75,(.70,.50,.32,0),.03);[B(m,x-.12+.12*j,.40,.45+.18*(j%2),.10,.18,[(.93,.55,.20,0),C_['rouge'],(.55,.70,.30,0),C_['rose'],C_['jaune']][(i+j*(k=='fleuriste'))%5],6) for j in range(3)]
    if niv<1 and k in('café','restaurant','brasserie','glacier','socca','boulangerie'):
        x=a-.25 if not g else -a+.25;m.boite(x-.26,x+.26,.05,.95,.55,.62,(.32,.22,.15,0),.03);m.boite(x-.21,x+.21,.14,.88,.60,.635,(.18,.24,.22,0),.0);[m.quad((x-.14,y,.64),(x+.02+.06*(i%3),y,.64),(x+.02+.06*(i%3),y+.035,.64),(x-.14,y+.035,.64),CR,(0,0,1)) for i,y in enumerate((.70,.60,.50,.40,.30))]
    return m.fin()
if __name__=='__main__':
    sys.path.insert(0,'/tmp');import r3;R=[];K=list(T);n=7
    for i in range(0,len(K),n):
        P=[];C=[];I=[];o=0
        for j,k in enumerate(K[i:i+n]):
            p,N,c,t=devanture(3.6,3.5,k,np.random.default_rng(i+j*3+1));P.append(p+[j*4.1,0,0]);C.append(c[:,:3]*255);I.append(t+o);o+=len(p)
        R.append(r3.rendu(np.vstack(P),np.vstack(C),np.vstack(I),.22,.12,1700,330,ech=58));print([len(t) for t in I])
    cv2.imwrite(sys.argv[1],np.vstack(R))
