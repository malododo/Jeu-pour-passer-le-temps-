# lieux_refaits.py source sortie : dix-neuf lieux restes trop simples, redessines dans la meme emprise et le meme sens. A lancer juste apres caler.py, qui reconnait les lieux a leur nom
import sys,os;D=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[D,D+'/..']
from lieux_villes import *
from bateaux_neufs import plan,anneau,dessus,tour_
import json
from cuisson import range_s as range_
EAU=h_('#6fb6cc');PIE_=h_('#d9ccb0');GAZ=h_('#8fae5a');BET=h_('#d6d2c8');VRF=h_('#5f8fae');TER=h_('#8a6242');BRQ=h_('#b5583f');FEU_=[h_('#5f8f3f'),h_('#79a548'),h_('#8fb558')]
def ell(m,x0,x1,w,y0,y1,co,rf=1.,cx=0,cz=0,n=6,toit=None,lf=None):
    A=plan(x0,x1,w,rf,rf,lf,n if FIN[0] else 2);A=A+[cx,cz,0,0];anneau(m,A,[(0,y0),(0,y1)],co);toit is not None and dessus(m,A,y1,toit);return A
def vitres(m,A,y0,y1,pas=2.4,co=VRF,mon=BLA,ep=.09):
    """un bandeau de verre tout autour, et ses montants"""
    anneau(m,A,[(.05,y0),(.05,y1)],co)
    if FIN[0]:[m.barre((x+u*.06,y0,z+v*.06),(x+u*.06,y1,z+v*.06),ep,mon,4) for x,z,u,v in tour_(A,pas)]
def arbres(m,L,s=0,e=.62):
    g=np.random.default_rng(s)
    for x,z in L:mo.arbre_ville(m,x,0.05,z,e*(.85+.3*g.random()),g,int(g.integers(2)),0 if FIN[0] else 1)
def basil_menton():
    m=M();dalle(m,16.5,11.5,.15,PIE_);g=baroque(17,20,19,h_('#f0c57a'),h_('#fbf0d8'),co=h_('#d2714a'));coller(m,g,-5.2,0,-1.6);J_=h_('#efbf72')
    for x,w,h,n in((9.6,3.1,33,3),(-15.0,2.2,20,2)):
        q=M();ni.murs(q,w,w,-1.,h,.5,J_,(1.4,h_('#dba85e')))
        for e in range(n):
            y=h*(.30+.24*e);ni.bandeau(q,w,w,y-1.2,.5,.35,BLA);[baie(F,0,y,w*.62,h*.15,w*.31,BLA,VERRE2,0,0) for F in faces(q,w,w)]
        ni.bandeau(q,w,w,h-.4,.7,.6,BLA);k=8;q.tour(0,0,[(w*.80,h),(w*.80,h+w*1.1),(w*.92,h+w*1.15),(w*.92,h+w*1.35)],h_('#fbf0d8'),20);[baie(Face(q,(w*.80*np.sin(a),h+.2,w*.80*np.cos(a)),(np.cos(a),0,-np.sin(a)),(np.sin(a),0,np.cos(a))),0,0,w*.32,w*.8,w*.16,BLA,VERRE2,0,0) for a in np.arange(6)*pi/3]
        coupole(q,0,0,h+w*1.35,w*.84,w*1.0,h_('#4f9f7c'),20,True,8);coller(m,q,x if w>3 else x+2.2,0,-6.6 if w>3 else -5.)
    for i in range(5):galet(m,-14+i*.4,4-i*.4,-.6,.15+(i+1)*.17,8.4,11.0-i*.4,BLA,.4,2)
    return m
def cnit():
    m=M();dalle(m,37.8,34.8,.1,BET);H=21.4;R_=39.;c=np.array([0,3.0]);V_=np.array([[0,-33.5],[36.5,31.],[-36.5,31.]]);co=h_('#f6f5f0');n=13 if FIN[0] else 5;k=8 if FIN[0] else 3
    for i in range(3):
        A,B=V_[i],V_[(i+1)%3];mi=(A+B)/2-c;mi/=np.hypot(*mi);G=[]
        for t in np.linspace(0,1,n):
            E_=A+(B-A)*t+mi*(-3.2*4*t*(1-t));L=[]
            for s in np.linspace(0,1,k):P=E_*(1-s)+c*s;L.append((P[0],16.2*4*t*(1-t)*(1-s)**1.3+H*(1-(1-s)**2.1),P[1]))
            G.append(L)
        G=np.array(G)
        for sg in(1,-1):N=np.cross(np.gradient(G,axis=0),np.gradient(G,axis=1));l=np.linalg.norm(N,axis=2,keepdims=True);N=N/np.maximum(l,1e-6);N=N*(np.sign(N[...,1:2])+(N[...,1:2]==0))*sg;m.add((G+[0,0 if sg>0 else -.35,0]).reshape(-1,3),N.reshape(-1,3),co if sg>0 else sombre(co,.85),[q for a in range(n-1) for b in range(k-1) for q in((a*k+b,(a+1)*k+b,(a+1)*k+b+1),(a*k+b,(a+1)*k+b+1,a*k+b+1))])
        if FIN[0]:
            [m.barre(G[a,0],G[a+1,0],.42,co,7) for a in range(n-1)];[[m.barre(G[a,b]+[0,.05,0],G[a,b+1]+[0,.05,0],.14,sombre(co,.86),4) for b in range(k-1)] for a in range(2,n-1,2)]
        # la facade de verre sous l'arc
        I=[(A+(B-A)*t-mi*(3.2*4*t*(1-t)+1.4),max(.2,16.2*4*t*(1-t)-.4)) for t in np.linspace(0,1,n)]
        for (p,y0),(q,y1) in zip(I[:-1],I[1:]):m.quad((p[0],0,p[1]),(q[0],0,q[1]),(q[0],y1,q[1]),(p[0],y0,p[1]),VRF,(mi[0],0,mi[1]));FIN[0] and m.barre((q[0]+mi[0]*.1,0,q[1]+mi[1]*.1),(q[0]+mi[0]*.1,y1,q[1]+mi[1]*.1),.12,BLA,4)
        if FIN[0]:
            for y in(4.2,8.4,12.6):S=[p for p,h in I if h>y];len(S)>1 and m.barre((S[0][0]+mi[0]*.1,y,S[0][1]+mi[1]*.1),(S[-1][0]+mi[0]*.1,y,S[-1][1]+mi[1]*.1),.12,BLA,4)
        galet(m,V_[i][0]-1.8,V_[i][0]+1.8,-.6,1.6,V_[i][1]-1.8,V_[i][1]+1.8,BET,1.2)
    return m
def gratte_ciel():
    m=M();B_=h_('#f5f2ea');[galet(m,-24.4,24.4,-.8,.15,-15.8,21.5,PIE_,1.5)]
    def tour(x,z,s,tiers):
        for w,l,y0,y1 in tiers:
            A=ell(m,-w/2*s,w/2*s,l/2,y0,y1,B_,1.0,x,z,3,B_)
            for y in np.arange(y0+1.0,y1-1.6,2.9):vitres(m,A,y,y+1.55,2.1,VRF,B_,.16)
            anneau(m,A,[(-.05,y1-.05),(.22,y1),(.22,y1+.75),(-.12,y1+.8)],B_)
            if FIN[0]:[m.boite(x+sg*w/2*s*.98-.5,x+sg*w/2*s*.98+.5,y,y+.12,z-l*.3,z+l*.3,B_,.04) or m.boite(x+sg*(w/2*s+.42)-.05,x+sg*(w/2*s+.42)+.05,y+.1,y+.9,z-l*.3,z+l*.3,h_('#c9c2b2'),.02) for y in np.arange(y0+2.6,y1-1,2.9) for sg in(-1,1)]
    for x in(-13.5,13.5):tour(x,-6.5,1,((18,16.4,0,21.5),(14,13,21.5,33),(10,9.6,33,42.5),(5.4,5.4,42.5,47)));m.barre((x,47,-6.5),(x,51,-6.5),.16,h_('#8a97a3'),6)
    for x in(-15.5,15.5):tour(x,13.5,1,((15,12,0,14.6),(10,8,14.6,20.4)))
    for x in(-15.5,15.5):F=Face(m,(x,0,19.5),(1,0,0),(0,0,1));[baie(F,u,.2,2.8,2.7,.2,h_('#b8402f'),VR,2,1) for u in(-4.6,0,4.6)]
    [mo.banc(m,x,.15,17,0) for x in(-3,3)] if FIN[0] else 0;arbres(m,[(-3.6,12),(3.6,12),(-3.6,18.6),(3.6,18.6),(0,4)],4,.55);return m
def jardins(v=0):
    g=np.random.default_rng(v*13+5);m=M();galet(m,-12.9,12.9,-.8,.06,-10.9,10.9,GAZ,1.0);C=[h_('#c9553f'),h_('#4f7fb8'),h_('#5f8f5a'),h_('#d8a93f'),h_('#b86a8a'),h_('#f2e8d2')]
    m.boite(-.7,.7,.02,.09,-10.4,10.4,PIE_,0);m.boite(-12.4,12.4,.02,.085,-.6,.6,PIE_,0)
    for i,(x,z) in enumerate((x,z) for x in(-9.2,-3.6,3.6,9.2) for z in(-5.6,5.6)):
        galet(m,x-2.4,x+2.4,-.3,.13,z-4.2,z+4.2,TER,.4,2);cab=(i+v)%2==0;z1=z+(4.0 if z>0 else -4.0)
        if cab:
            q=M();c=C[(i*2+v)%6];ni.murs(q,1.15,1.0,-.3,1.9,.12,c,(.2,sombre(c,.85)));ni.toit2(q,1.15,1.0,1.9,.55,h_('#6f7a80'),.22,0 if FIN[0] else 1);F=faces(q,1.15,1.0)[0];FIN[0] and (porteg(F,-.45,.05,.75,1.6,sombre(c,.7),BLA),baie(F,.55,.75,.6,.6,.05,BLA,VERRE,1,1,.08));coller(m,q,x+(1.0 if g.random()<.5 else -1.0),0.1,z+(2.7 if z>0 else -2.7),0 if z<0 else pi)
        for k in range(5 if cab else 7):
            zz=(z-3.4+k*1.05) if z>0 else (z+3.4-k*1.05);ty=int(g.integers(6))
            m.boite(x-2.1,x+2.1,.10,.20,zz-.32,zz+.32,sombre(TER,.88),.05 if FIN[0] else 0)
            for j in range(8 if FIN[0] else 3):
                xx=x-1.9+j*(.54 if FIN[0] else 1.6);e=.9+.25*g.random()
                if ty==0:mo.boule(m,xx,.18,zz,.24*e,.34*e,h_('#8fc06a'),7)      # salades
                elif ty==1:mo.boule(m,xx,.14,zz,.22*e,.30*e,h_('#6f9f8a'),7);mo.boule(m,xx,.30,zz,.13*e,.20*e,h_('#b8d8b0'),6)      # choux
                elif ty==2:m.barre((xx,.1,zz),(xx,1.5,zz),.025,BOI,4);mo.boule(m,xx,.4,zz,.20,1.0,FEU_[1],6);FIN[0] and [mo.boule(m,xx+.17*np.cos(a),.55+.3*b,zz+.17*np.sin(a),.07,.13,h_('#d8432f'),5) for b,a in enumerate((.4,2.6,4.5))]      # tomates
                elif ty==3:mo.boule(m,xx,.12,zz,.26,.22,FEU_[0],6);j%3==0 and mo.boule(m,xx+.1,.12,zz+.28,.20,.30,h_('#e88a2f'),8)      # courges
                elif ty==4:m.barre((xx,.1,zz),(xx,.62,zz),.02,FEU_[0],3);mo.boule(m,xx,.55,zz,.13,.22,C[(j+k)%6] if (j+k)%6 not in(2,) else C[5],6)      # fleurs
                else:[m.barre((xx,.12,zz),(xx+.10*np.cos(a),.55*e,zz+.10*np.sin(a)),.022,FEU_[2],3) for a in(0,2.1,4.2)]      # poireaux
        if FIN[0] and not cab:m.tour(x+2.0,z1*.93,[(.30,.1),(.34,.4),(.30,.8),(.27,.8),(.27,.72),(0,.72)],h_('#5f86a0'),12)
    if FIN[0]:
        for s in(-1,1):
            [m.boite(x-.05,x+.05,0,.85,s*10.7-.03,s*10.7+.03,BLA,.02) for x in np.arange(-12.5,12.6,.72) if abs(x)>.8];[m.boite(*sorted((q*12.6,q*.8)),y,y+.07,s*10.66-.03,s*10.66+.03,BLA,0) for y in(.3,.62) for q in(-1,1)]
            [m.boite(s*12.6-.03,s*12.6+.03,0,.85,z-.05,z+.05,BLA,.02) for z in np.arange(-10.6,10.7,.72) if abs(z)>.7];[m.boite(s*12.56-.03,s*12.56+.03,y,y+.07,*sorted((q*10.7,q*.7)),BLA,0) for y in(.3,.62) for q in(-1,1)]
        z=(-1)**v*3.;m.barre((0,.0,z),(0,1.7,z),.05,BOI,5);m.barre((-.7,1.25,z),(.7,1.25,z),.045,BOI,5);mo.boule(m,0,1.55,z,.2,.4,h_('#ecd6a8'),9);m.tour(0,z,[(.36,1.86),(.2,1.9),(.17,2.06),(0,2.1)],h_('#d8b45a'),10);m.tour(0,z,[(.30,.7),(.22,1.35),(0,1.4)],C[(v+1)%6],8)
    return m
def gare_bulles():
    m=M();galet(m,-12.8,21.8,-.8,.12,-8.8,8.8,BET,1.4);A=ell(m,-11,9.5,7.2,0,4.2,h_('#efece4'),2.2,0,0,6);vitres(m,A,.7,3.5,1.9);A=ell(m,-11.6,10.4,7.7,4.2,9.6,h_('#f7f5ee'),2.6,0,0,6);vitres(m,A,5.3,8.4,2.2,VRF,BLA,.12);anneau(m,A,[(.0,9.4),(.35,9.6),(.30,10.1),(-1.2,10.7)],h_('#c9553f'));dessus(m,A,10.7,h_('#c9553f'),-1.2);F=Face(m,(-1,0,7.75),(1,0,0),(0,0,1));porteg(F,0,.1,3,3.2,VR,BLA);mot(F,'TÉLÉPHÉRIQUE',0,4.25,.85,h_('#2f5f86'),10,None,.15)
    # le mat, les cables et les bulles
    for z in(-2.2,2.2):m.barre((13.5,-.5,z),(16.0,15.5,z*.75),.55,BET,10 if FIN[0] else 5)
    galet(m,15.0,17.0,15.0,16.2,-3.4,3.4,h_('#8a97a3'),.5);[m.barre((6.5,11.2,s*2.6),(16,16.1,s*2.6),.07,h_('#4a5058'),5) or m.barre((16,16.1,s*2.6),(21.8,27.0,s*2.6),.07,h_('#4a5058'),5) for s in(-1,1)];m.boite(4,8.4,9.8,12.2,-3.6,3.6,h_('#efece4'),.3)
    for s in(-1,1):
        for i in range(5):
            t=i/5+.12*(s>0);x,y=(6.5+t*2*9.5,11.2+t*2*4.9) if t<.5 else (16+(t-.5)*2*5.8,16.1+(t-.5)*2*10.9);c=(h_('#e8f2f4'),h_('#bcdce8'))[i%2];m.barre((x,y,s*2.6),(x,y-1.0,s*2.6),.06,h_('#4a5058'),4);mo.boule(m,x,y-3.2,s*2.6,1.12,2.24,c,16 if FIN[0] else 8);FIN[0] and m.tour(x,s*2.6,[(1.10,y-2.35),(1.17,y-2.2),(1.17,y-1.95),(1.10,y-1.8)],h_('#d8432f'),18)
    arbres(m,[(19.5,6.6),(19.5,-6.6),(-11.4,7.7)],2,.5);drapeau(m,-10,10.4,5);return m
def gare_horloge():
    m=M();galet(m,-19.8,19.8,-.8,.12,-12.8,12.8,PIE_,1.2);[coller(m,palais(12.4,15,8.4,PB,2,4.8,'mansarde',BLA,3.1,ZIN),s*13.2,0,-2.4) for s in(-1,1)];g=M();ni.murs(g,7.2,8.6,-1,12.4,1.,PB,(1.2,BLA));F=faces(g,7.2,8.6)[0];baie(F,0,.3,11.2,10.9,5.6,BLA,VR,6,4,.5);[g.boite(x-.8,x+.8,-1,14.0,8.0,9.3,BLA,.2) for x in(-6.9,6.9)]
    A=np.linspace(0,pi,17 if FIN[0] else 9)      # le grand fronton rond et son horloge
    for z0,z1,r,c in((-8.4,8.6,7.0,ZIN),(8.2,9.2,7.4,BLA)):g.add([(r*np.cos(a),12.2+r*.98*np.sin(a),z) for a in A for z in(z0,z1)],[(np.cos(a),np.sin(a),0) for a in A for _ in(0,1)],c,[t for i in range(len(A)-1) for t in((2*i,2*i+1,2*i+3),(2*i,2*i+3,2*i+2))])
    for z,s in((9.2,1),(-8.4,-1)):g.add([(0,12.2,z)]+[(7.4*np.cos(a),12.2+7.25*np.sin(a),z) for a in A],(0,0,s),PB,[[0,i+1,i+2] for i in range(len(A)-1)])
    horloge(g,0,16.15,9.25,2.25);cadre(g,[(7.3*np.cos(a),12.2+7.15*np.sin(a)) for a in A],.5,9.25,.35,BLA);[g.barre((s*6.9,14,8.7),(s*6.9,17.2,8.7),.5,BLA,8) or mo.boule(g,s*6.9,17.1,8.7,.75,1.4,ORO,10) for s in(-1,1)];mot(F,'GARE CENTRALE',0,12.72,.62,h_('#2f5f86'),10,None,.95);coller(m,g,0,0,-.6)
    for x in(-12,12):
        if FIN[0]:mo.lampadaire(m,x,.1,10.6,0)
    arbres(m,[(-17.6,10.2),(17.6,10.2)],3,.5);m.barre((0,18.6,0),(0,21,0),.10,ORO,5);return m
def giverny():
    m=M();galet(m,-29.8,29.8,-.8,.1,-21.8,21.8,GAZ,2.);q=corps(30,8.4,6.4,h_('#eab0a4'),2,3.2,1.2,None,.0,'tuile',.55,BLA,h_('#3f8a5a'),2.7,co=h_('#7a6a62'));coller(m,q,-4,0,-14);[m.tour(x,-14,[(.45,8.0),(.45,10.2),(.6,10.25),(.6,10.4),(0,10.4)],BRQ,8) for x in(-14,-3,7)]
    F=Face(m,(-4,0,-9.75),(1,0,0),(0,0,1));porteg(F,0,.1,1.5,2.6,h_('#3f8a5a'),BLA);m.boite(-6.5,-1.5,.05,.4,-9.8,-8,PIE_,.1);rosier=[h_('#e8708a'),h_('#f6c5cf'),h_('#d8435a'),h_('#f7f0e2'),h_('#e8b84a'),h_('#8a6ac0'),h_('#5f7fd0')];g=np.random.default_rng(8)
    m.boite(-5,-3,.08,.14,-8,20,PIE_,0)
    for k in range(6):      # les arceaux verts et leurs roses, sur l'allee
        z=-5.6+k*3.1;A=np.linspace(0,pi,9 if FIN[0] else 5);P=[(-4+1.7*np.cos(a),2.0+1.5*np.sin(a),z) for a in A];P=[(-2.3,0,z)]+P+[(-5.7,0,z)];[m.barre(a,b,.06,h_('#3f8a5a'),5) for a,b in zip(P[:-1],P[1:])];[mo.boule(m,p[0],p[1]-.18,z+.1*(-1)**i,.30,.42,rosier[(i+k)%3] if i%2 else FEU_[1],7) for i,p in enumerate(P[1:-1])]
    for s in range(2):      # les massifs, chacun sa couleur
        for k in range(5):
            x0,x1=((-26,-7.5),(-.5,9))[s];z=-6+k*3.4;galet(m,x0,x1,-.2,.22,z-1.05,z+1.05,TER,.5,2);n=int((x1-x0)/(.85 if FIN[0] else 2.6))
            for i in range(n):
                for w in(-.55,.05,.6):x=x0+.4+(i+.5*(w>0))*(x1-x0-.8)/n;h=.45+.5*g.random();mo.boule(m,x,.15,z+w,.30,h,FEU_[(i+k)%3],5);mo.boule(m,x+.1,.15+h*.75,z+w,.19,.30,rosier[(k*2+s+int(g.integers(2)))%7],6)
    # l'etang, les nympheas et le pont japonais
    A=np.linspace(0,2*pi,33 if FIN[0] else 13);ex=lambda a,r:(20.4+r*8.6*np.cos(a)*(1+.10*np.sin(3*a)),9.2+r*10.6*np.sin(a)*(1+.08*np.cos(2*a)));m.add([(20.4,.16,9.2)]+[(ex(a,1)[0],.16,ex(a,1)[1]) for a in A],(0,1,0),EAU,[[0,i+1,i+2] for i in range(len(A)-1)]);FIN[0] and [m.barre((ex(a,1.02)[0],.14,ex(a,1.02)[1]),(ex(b,1.02)[0],.14,ex(b,1.02)[1]),.22,PIE_,5) for a,b in zip(A[:-1],A[1:])]
    for i in range(26 if FIN[0] else 8):
        a,r=g.random()*6.28,g.random()**.5*.82;x,z=ex(a,r);m.tour(x,z,[(.55,.17),(.52,.21),(0,.22)],FEU_[i%3],9);i%3==0 and mo.boule(m,x,.2,z,.17,.26,rosier[(i//3)%4],7)
    B=np.linspace(-1,1,13 if FIN[0] else 5);V=h_('#4f9a72');y=lambda t:.35+1.9*(1-t*t)
    for a,b in zip(B[:-1],B[1:]):m.quad((20.4+a*7.6,y(a),7.9),(20.4+b*7.6,y(b),7.9),(20.4+b*7.6,y(b),10.1),(20.4+a*7.6,y(a),10.1),h_('#a88a5f'),(0,1,0));m.quad((20.4+a*7.6,y(a)-.12,7.9),(20.4+b*7.6,y(b)-.12,7.9),(20.4+b*7.6,y(b)-.12,10.1),(20.4+a*7.6,y(a)-.12,10.1),sombre(V,.7),(0,-1,0));[m.barre((20.4+a*7.6,y(a)+h,z),(20.4+b*7.6,y(b)+h,z),.08,V,5) for z in(7.9,10.1) for h in(.0,.5,.95)]
    [m.barre((20.4+t*7.6,y(t)-.1,z),(20.4+t*7.6,y(t)+1.05,z),.07,V,5) for t in B for z in(7.9,10.1)];arbres(m,[(-27,-18),(-24,18),(16,-17),(25,-15),(11.6,18),(27.6,-3),(-27.4,3)],9,.72);return m
def palais_isle():
    m=M();m.boite(-35.4,35.4,-.55,.02,-12.2,12.2,EAU,0);pi_=h_('#c9bfa8');[galet(m,-35.4,35.4,-.55,.75,*sorted((s*12.2,s*11.2)),pi_,.1,2) for s in(-1,1)]
    A=plan(-24,17,5.6,5.4,1.0,15.5,8 if FIN[0] else 3);A=A*[-1,1,-1,1]+[-3,0,0,0];A=A[::-1];anneau(m,A,[(.9,-.5),(.7,.4),(.35,.7),(0,.9),(0,9.2)],pi_);F0=[]      # la proue de pierre fend le canal
    for x,z,u,v in(tour_(A[::-1],3.6) if FIN[0] else []):
        F=Face(m,(x,0,z),(v,0,-u),(u,0,v));baie(F,0,5.6,1.0,1.9,.0,BLA,VERRE2,1,1);F0.append(x)
        if len(F0)%2:baie(F,0,1.9,.7,1.4,.35,BLA,VERRE2,0,0)
    n=len(A);T_=h_('#a8553f');mi=np.array([[-13,13.0,0],[14,13.0,0]])
    for i in range(n):
        p,q=A[i],A[(i+1)%n];a=(p[0]+p[2]*.5,9.1,p[1]+p[3]*.5);b=(q[0]+q[2]*.5,9.1,q[1]+q[3]*.5);f=lambda t:(float(np.clip(t[0],-12,13.4)),13.2,0.);c,d=f(b),f(a);N=np.cross(np.subtract(b,a),np.subtract(d,a));l=np.linalg.norm(N);N=N/max(l,1e-6);N=N*(1 if N[1]>=0 else -1);m.quad(a,b,c,d,T_,N)
    g=M();ni.murs(g,3.1,3.1,-.4,15.4,.4,pi_,(1,sombre(pi_,.9)));[(baie(F,0,11.2,1.1,2.2,.55,BLA,VERRE2,1,1),baie(F,0,6.6,.9,1.6,.0,BLA,VERRE2,1,1)) for F in faces(g,3.1,3.1)];ni.toit4(g,3.1,3.1,15.4,.95,T_,.5,0 if FIN[0] else 1);coller(m,g,12.6,0,0);m.barre((12.6,18,0),(12.6,18.0+.0,0.01),.01,ORO,3)
    for x in(-6,22):      # deux ponts de pierre
        B=np.linspace(-1,1,9 if FIN[0] else 5);y=lambda t:.8+1.1*(1-t*t)
        for s in((-1,1) if x>20 else (1,)):
            z0,z1=(5.2,12) if s>0 else (-12,-5.2);z0,z1=(z0,z1) if x<20 else ((0,12) if s>0 else (-12,0));P=np.linspace(z0,z1,7);h=[.9+1.0*np.sin(pi*(k/6)) for k in range(7)]
            for k in range(6):m.quad((x-1.4,h[k],P[k]),(x+1.4,h[k],P[k]),(x+1.4,h[k+1],P[k+1]),(x-1.4,h[k+1],P[k+1]),pi_,(0,1,0));[m.boite(*sorted((x+q*1.4,x+q*1.7)),min(h[k],h[k+1])-.5,max(h[k],h[k+1])+.75,P[k],P[k+1],pi_,0) for q in(-1,1)]
    if FIN[0]:rng=np.random.default_rng(3);[mo.massif(m,x,.75,s*11.7,.55,k) for k,x in enumerate((-30,-20,-10,2,12,28)) for s in(-1,1)];mo.barque(m,-31,-4,.3,1,rng);mo.barque(m,29,5,.1,2,rng)
    return m
def arenes_picasso():
    m=M();galet(m,-33.8,33.8,-.8,.12,-16.8,16.8,BET,1.5);C_=h_('#e2c3a0');R_=14.4
    for s in(-1,1):
        x,cy=s*17.6,15.6;n=48 if FIN[0] else 18;A=np.linspace(0,2*pi,n+1);g=M();T=6.4
        g.add([(R_*np.cos(a),cy+R_*np.sin(a),z) for a in A for z in(-T,T)],[(np.cos(a),np.sin(a),0) for a in A for _ in(0,1)],sombre(C_,.94),[t for i in range(n) for t in((2*i,2*i+1,2*i+3),(2*i,2*i+3,2*i+2))])
        for q in(-1,1):
            g.add([(0,cy,q*T)]+[(R_*np.cos(a),cy+R_*np.sin(a),q*T) for a in A],(0,0,q),C_,[[0,i+1,i+2] for i in range(n)])
            for r_,w,c in((R_,.55,BLA),(R_*.70,.28,sombre(C_,.86)),(R_*.38,.28,sombre(C_,.86)),(2.4,.45,BLA)):FIN[0] and [g.barre((r_*np.cos(a),cy+r_*np.sin(a),q*(T+.05)),(r_*np.cos(b),cy+r_*np.sin(b),q*(T+.05)),w,c,5) for a,b in zip(A[:-1],A[1:])]
            for r_,k,e in((R_*.86,30,.72),(R_*.54,18,.80),(R_*.25,9,.80)):      # les fenetres rangees en couronnes
                for i in range(k if FIN[0] else k//2):
                    a=(i+.5)*2*pi/(k if FIN[0] else k//2);c_,s_=r_*np.cos(a),cy+r_*np.sin(a);K=8;L=[(c_,s_,q*(T+.10))]+[(c_+e*np.cos(b),s_+e*np.sin(b),q*(T+.10)) for b in np.arange(K)*2*pi/K];FIN[0] and g.add([(p[0]+(p[0]-c_)*.28,p[1]+(p[1]-s_)*.28,q*(T+.06)) for p in L],(0,0,q),BLA,[[0,j+1,(j+1)%K+1] for j in range(K)]);g.add(L,(0,0,q),VRF,[[0,j+1,(j+1)%K+1] for j in range(K)])
            [g.barre((2.6*np.cos(a),cy+2.6*np.sin(a),q*(T+.05)),(R_*.98*np.cos(a),cy+R_*.98*np.sin(a),q*(T+.05)),.16,sombre(C_,.86),4) for a in np.arange(12)*pi/6] if FIN[0] else 0
        if FIN[0]:[g.boite(-R_*.0-.0+R_*np.cos(a)-.9,R_*np.cos(a)+.9,cy+R_*np.sin(a)-.1,cy+R_*np.sin(a)+.9,-T*.8,T*.8,VRF,.15) for a in np.arange(1,12)*pi/12]
        coller(m,g,x,0,0);coller(m,corps(9,16,4.6,C_,1,4.6,1.4,3.0,.6,'plat',.3,BLA,None,2.6),x,0,0)
    arbres(m,[(0,-9),(0,9),(-3,0),(3.4,2)],7,.7);[mo.banc(m,x,.1,14,0) for x in(-8,8)] if FIN[0] else 0;return m
def rotonde():
    m=M();P_=h_('#e9e0cc');W=h_('#cfe8f0');n=32 if FIN[0] else 14
    def vasque(r,y,h):m.tour(0,0,[(r*.55,y-h*.9),(r*.92,y-h*.35),(r,y),(r*.97,y+.18),(r*.90,y+.18),(r*.88,y+.02)],P_,n);m.add([(0,y+.05,0)]+[(r*.89*np.cos(a),y+.05,r*.89*np.sin(a)) for a in np.linspace(0,2*pi,n+1)],(0,1,0),EAU,[[0,i+1,i+2] for i in range(n)])
    m.tour(0,0,[(9.8,-.9),(9.8,.35),(9.5,.75),(9.0,.75),(8.9,.30)],P_,n);m.add([(0,.45,0)]+[(9*np.cos(a),.45,9*np.sin(a)) for a in np.linspace(0,2*pi,n+1)],(0,1,0),EAU,[[0,i+1,i+2] for i in range(n)]);m.tour(0,0,[(2.4,.2),(2.0,1.2),(1.5,1.8),(1.6,2.0)],P_,18);vasque(4.4,2.6,1.4);m.tour(0,0,[(1.1,2.5),(.9,3.6),(1.0,3.8)],P_,14);vasque(2.4,4.3,1.0);m.tour(0,0,[(.9,4.2),(.8,5.0),(1.1,5.2),(0,5.25)],P_,12)
    for a in(0,2.09,4.19):statue(m,.55*np.cos(a),5.2,.55*np.sin(a),2.4,BLA)
    for i in range(12 if FIN[0] else 0):      # les lions, les dauphins et leurs jets
        a=i*pi/6;c,s=np.cos(a),np.sin(a)
        if i%3==0:
            g=M();galet(g,-.75,.75,-.1,.35,-1.3,1.3,P_,.3);[mo.boule(g,0,.3+t*.35,-.7+t*1.0,.52-.04*t,.95+.15*t,BLA,10) for t in np.linspace(0,1,4)];g.tour(0,.55,[(.0,.7),(.55,1.0),(.66,1.45),(.52,1.9),(0,2.1)],sombre(BLA,.88),12);mo.boule(g,0,1.12,.95,.40,.80,BLA,11);mo.boule(g,0,1.12,1.25,.22,.36,BLA,9);[mo.boule(g,q*.3,1.82,.75,.13,.24,BLA,7) for q in(-1,1)];[g.barre((q*.33,.42,.4),(q*.36,.42,1.25),.15,BLA,8) for q in(-1,1)];[mo.boule(g,q*.15,1.5,1.27,.05,.1,(.15,.15,.15,0),5) for q in(-1,1)];g.barre((.3,.5,-1.0),(.75,.55,-.6),.08,BLA,6);coller(m,g,7.0*c,.35,7.0*s,np.arctan2(c,s))
        L=[(8.4*(1-t)+4.2*t,.6+2.6*4*t*(1-t)*.8+t*1.9) for t in np.linspace(0,1,7)];[m.barre((p[0]*c,p[1],p[0]*s),(q[0]*c,q[1],q[0]*s),.07,W,4) for p,q in zip(L[:-1],L[1:])];L=[(2.3+1.5*t,4.4-1.7*t*t) for t in np.linspace(0,1,5)];[m.barre((p[0]*c,p[1],p[0]*s),(q[0]*c,q[1],q[0]*s),.05,W,4) for p,q in zip(L[:-1],L[1:])]
    return m
def grandearche():
    m=M();B_=h_('#f7f6f2');W=30.;H=50.;L=28.;ep=8.6;y0=1.5;[galet(m,-32.8+i*.7,32.8-i*.7,-2.9 if i==0 else -.4+i*.4-.1,-.4+(i+1)*.4,-29.8+i*.35,29.8-i*.35,BET,1.2,2) for i in range(5)]
    for s in(-1,1):m.boite(*sorted((s*W,s*(W-ep+2.6))),y0,H,-L,L,B_,.8);m.boite(*sorted((s*(W-ep+2.8),s*(W-ep))),y0,H-ep+2,-L+5,L-5,B_,0)
    m.boite(-W,W,H-ep+2.6,H,-L,L,B_,.8);m.boite(-W+3,W-3,H-ep,H-ep+2.8,-L+5,L-5,B_,0);m.boite(-W+4,W-4,H-.1,H+.12,-L+4,L-4,h_('#d9dcd8'),0);[m.boite(x-4,x+4,H,H+.5,z-4,z+4,VR,.3) for x in(-12,0,12) for z in(-12,0,12)];m.boite(-W,W,y0-.6,y0+1.2,-L,L,B_,.5)
    for q in(-1,1):      # le chanfrein blanc du cadre, puis les fenetres
        a,b,c,d=W-ep,W-ep+3.0,y0+1.2,H-ep;z,zz=q*L*1.001,q*(L-5.)
        for s in(-1,1):m.quad((s*(W-ep),c,zz),(s*(W-ep),d,zz),(s*(W-ep+2.6),d+2.6,z),(s*(W-ep+2.6),c-1,z),h_('#dfe6ea'),(-s*.8,0,q*.6))
        m.quad((-(W-ep),d,zz),(W-ep,d,zz),(W-ep+2.6,d+2.6,z),(-(W-ep+2.6),d+2.6,z),h_('#cfd8dc'),(0,-.8,q*.6))
    for s in(-1,1):
        for x,nx_ in((s*(W+.03),s),(s*(W-ep-.03),-s)):
            for y in np.arange(4.4,H-(2 if nx_==s else ep+1.5),2.9 if FIN[0] else 5.8):zl=L-1.6 if nx_==s else L-5.4;m.quad((x,y,-zl),(x,y,zl),(x,y+(1.7 if FIN[0] else 3.6),zl),(x,y+(1.7 if FIN[0] else 3.6),-zl),VRF,(nx_,0,0))
            FIN[0] and [m.boite(x-.08,x+.08,3.6,H-(1.6 if nx_==s else ep+1),z-.16,z+.16,B_,0) for z in np.arange(-L+4.4,L-3,4.6)]
    # le nuage de toile et les ascenseurs de verre
    N=11 if FIN[0] else 5;G=np.array([[(-13+26*u,9.2+2.0*np.sin(u*7)*np.cos(v*5)+1.4*np.cos(u*3+v*4),-15+34*v) for v in np.linspace(0,1,N)] for u in np.linspace(0,1,N)]);n_=np.cross(np.gradient(G,axis=1),np.gradient(G,axis=0));n_/=np.linalg.norm(n_,axis=2,keepdims=True)
    for q in(1,-1):m.add((G+[0,.03*q,0]).reshape(-1,3),(n_*q).reshape(-1,3),h_('#f1f4f4'),[t for a in range(N-1) for b in range(N-1) for t in((a*N+b,(a+1)*N+b,(a+1)*N+b+1),(a*N+b,(a+1)*N+b+1,a*N+b+1))])
    FIN[0] and [m.barre(G[a,b],(np.sign(G[a,b,0]+.01)*(W-ep),24,G[a,b,2]),.05,h_('#8a97a3'),4) for a in(0,N//2,N-1) for b in(0,N//2,N-1)];[m.barre((x,y0,8),(x,H-ep,8),.16,h_('#8a97a3'),6) for x in(14,18)];[m.boite(14,18,y-1.4,y+1.4,7,9.4,VR,.3) for y in(16,30)];return m
def fontaine_elephants():
    m=M();P_=h_('#ddd0b4');B_=h_('#5f6f66');n=28 if FIN[0] else 12;m.tour(0,0,[(8.9,-.8),(8.9,.12),(8.7,.2),(0,.2)],P_,n);m.tour(0,0,[(6.6,0),(6.6,.8),(6.3,1.0),(5.9,1.0),(5.8,.5)],P_,n);m.add([(0,.6,0)]+[(5.9*np.cos(a),.6,5.9*np.sin(a)) for a in np.linspace(0,2*pi,n+1)],(0,1,0),EAU,[[0,i+1,i+2] for i in range(n)]);galet(m,-2.4,2.4,0,3.2,-2.4,2.4,P_,.5);galet(m,-2.7,2.7,3.1,3.6,-2.7,2.7,BLA,.5);galet(m,-1.5,1.5,3.5,5.6,-1.5,1.5,P_,.35)
    for k in range(4):      # quatre elephants sortent du socle
        g=M();mo.boule(g,0,1.0,0,1.25,2.4,B_,14);mo.boule(g,0,1.9,1.2,.95,1.7,B_,13);[mo.boule(g,s*1.0,1.75,.75,.62,1.5,sombre(B_,.9),10) for s in(-1,1)]
        T=[(0,2.5,2.0),(0,1.9,2.55),(0,1.35,2.72),(0,.95,2.95),(0,.85,3.25)];[g.barre(a,b,.32-.045*i,B_,9) for i,(a,b) in enumerate(zip(T[:-1],T[1:]))];[g.barre((s*.42,1.95,1.8),(s*.55,1.45,2.75),.13,BLA,7) or g.barre((s*.55,1.45,2.75),(s*.50,1.75,3.15),.085,BLA,6) for s in(-1,1)];[g.barre((s*.6,0.2,.9),(s*.6,1.4,.7),.42,B_,9) for s in(-1,1)];[mo.boule(g,s*.55,2.75,1.75,.09,.18,(.1,.1,.1,0),6) for s in(-1,1)]
        if FIN[0]:L=[(3.25+1.6*t,.95+.4*t-1.0*t*t*1.0) for t in np.linspace(0,1,5)];[g.barre((0,a[1],a[0]),(0,b[1],b[0]),.06,h_('#cfe8f0'),4) for a,b in zip(L[:-1],L[1:])]
        coller(m,g,1.7*np.sin(k*pi/2),.7,1.7*np.cos(k*pi/2),k*pi/2)
    m.tour(0,0,[(1.2,5.5),(1.05,5.9),(.95,6.4),(.88,14.2),(1.0,14.4),(1.5,15.0),(1.5,15.3)],P_,20);galet(m,-1.2,1.2,15.2,15.9,-1.2,1.2,P_,.2);[m.tour(0,0,[(.96,y),(1.06,y+.12),(.96,y+.24)],BLA,20) for y in(7.6,10.4,13.2)] if FIN[0] else 0;heros(m,0,15.9,0,4.0,B_);return m
def porte_craffe():
    m=M();P_=h_('#ddcba4');galet(m,-15.8,15.8,-.8,.15,-9.8,9.8,PIE_,1.);[tourelle(m,s*8.6,0,5.0,15.4,9.4,P_,ARD,22 if FIN[0] else 9,3) for s in(-1,1)]
    for s in(-1,1):FIN[0] and [m.boite(s*8.6+5.35*np.sin(a)-.34,s*8.6+5.35*np.sin(a)+.34,13.0,14.7,5.35*np.cos(a)-.34,5.35*np.cos(a)+.34,sombre(P_,.88),.12) for a in np.arange(16)*pi/8]
    g=M();ni.murs(g,4.4,3.8,-1,12.4,.3,P_,(1.,sombre(P_,.9)));F=faces(g,4.4,3.8)
    for k in(0,2):baie(F[k],0,.05,4.0,6.2,2.0,BLA,(.16,.13,.12,0),0,0,.4);galet;baie(F[k],-2.6,8.0,.9,1.7,.45,BLA,VERRE2,0,0);baie(F[k],2.6,8.0,.9,1.7,.45,BLA,VERRE2,0,0)
    q=M();croix(q,0,7.4,0,3.4,h_('#e8b84a'));[q.barre((s*.95,8.6,.05),(s*.95,8.6,.06),.4,ORO,4) for s in(-1,1)] if 0 else 0;coller(m,q,0,0,4.1);ni.toit4(g,4.4,3.8,12.4,.62,ARD,.4,0 if FIN[0] else 1);g.tour(0,0,[(1.3,14.0),(1.3,17.4),(1.6,17.6)],P_,12);[baie(Face(g,(1.3*np.sin(a),14.6,1.3*np.cos(a)),(np.cos(a),0,-np.sin(a)),(np.sin(a),0,np.cos(a))),0,0,.7,1.9,.35,BLA,VERRE2,0,0) for a in np.arange(6)*pi/3];fleche(g,0,0,17.5,1.5,8.2,ARD,12);coller(m,g)
    if FIN[0]:[mo.boule(m,-1.6+i*.46,.0,4.9+.0*i,.01,.01,ORO,3) for i in range(1)];[mo.lampadaire(m,s*3.6,.15,7.2,0) for s in(-1,1)]
    return m
def usine_pneus():
    m=M();galet(m,-35.8,35.8,-.8,.1,-21.8,21.8,BET,1.);coller(m,corps(66,11,9.2,BRQ,2,5.2,2.6,3.4,.7,'plat',.3,BLA,None,4.4),0,0,14.8);F=Face(m,(0,0,20.35),(1,0,0),(0,0,1));porteg(F,0,.1,4.4,4.2,h_('#2f5f86'),BLA);mot(F,'MANUFACTURE DE PNEUS',0,7.75,1.1,BLA,24,h_('#2f5f86'),.2)
    # les pistes d'essai : trois rubans qui montent et redescendent
    n=25 if FIN[0] else 9;y=lambda t:2.0+23.5*np.sin(pi*np.clip(t*1.04-.02,0,1))**1.7
    for k,z in enumerate((-15.5,-7.5,.5)):
        T=np.linspace(0,1,n);X=lambda t:-31+62*t
        for a,b in zip(T[:-1],T[1:]):
            for q in(1,-1):m.quad((X(a),y(a)+(0 if q>0 else -.9),z-2.6),(X(b),y(b)+(0 if q>0 else -.9),z-2.6),(X(b),y(b)+(0 if q>0 else -.9),z+2.6),(X(a),y(a)+(0 if q>0 else -.9),z+2.6),h_('#5a5f66') if q>0 else BET,(0,q,0))
            for s in(-1,1):m.quad((X(a),y(a)-.9,z+s*2.6),(X(b),y(b)-.9,z+s*2.6),(X(b),y(b)+.8,z+s*2.6),(X(a),y(a)+.8,z+s*2.6),BET,(0,0,s));m.quad((X(a),y(a),z+s*2.45),(X(b),y(b),z+s*2.45),(X(b),y(b)+.8,z+s*2.45),(X(a),y(a)+.8,z+s*2.45),BET,(0,0,-s));FIN[0] and m.barre((X(a),y(a)+.8,z+s*2.52),(X(b),y(b)+.8,z+s*2.52),.16,BLA,5)
        for t in np.linspace(.12,.88,8 if FIN[0] else 4):[m.barre((X(t),-.5,z+s*1.7),(X(t),y(t)-.9,z+s*1.7),.42,sombre(BET,.93),8 if FIN[0] else 4) for s in(-1,1)]
    m.tour(32.5,8,[(1.7,-.5),(1.5,2),(1.05,25.5),(1.35,26.0),(1.35,27.2),(1.0,27.4),(1.0,27.0)],BRQ,18);[m.tour(32.5,8,[(1.33-.01*yy,yy),(1.42-.01*yy,yy+.3),(1.32-.01*yy,yy+.6)],BLA,18) for yy in(8,16)] if FIN[0] else 0
    if FIN[0]:
        for i in range(7):      # les piles de pneus dans la cour
            x=-30+i*2.1
            for j in range(2+i%3):A=np.linspace(0,2*pi,13);[m.barre((x+.72*np.cos(a),.42+j*.58,7.2+.72*np.sin(a)),(x+.72*np.cos(b),.42+j*.58,7.2+.72*np.sin(b)),.29,(.16,.17,.19,0),7) for a,b in zip(A[:-1],A[1:])]
    return m
def minguettes():
    m=M();galet(m,-35.4,35.,-.6,.12,-14.4,19.3,GAZ,2.);C=[h_('#c9553f'),h_('#d8a93f')]
    for k,(x,z) in enumerate(((-18,-3),(17.5,-3))):
        w,l,h=20,13.4,40.6;B_=h_('#f1ece0');A=ell(m,-w/2,w/2,l/2,-.6,h,B_,.8,x,z,3,BET)
        for e in range(14):
            y=1.0+e*2.82
            for s in(-1,1):
                F=Face(m,(x,0,z+s*l/2),(s,0,0),(0,0,s));L=(-8.2,-5.2,5.2,8.2)
                [baie(F,u,y,1.5,1.45,.0,BLA,VERRE,0,1,.1) if FIN[0] else F.pose((np.array([(u-.7,y,.06),(u+.7,y,.06),(u+.7,y+1.4,.06),(u-.7,y+1.4,.06)]),np.tile((0,0,1.),(4,1)),np.tile(VERRE,(4,1)),np.array([[0,1,2],[0,2,3]]))) for u in L]
                m.boite(x-3.6,x+3.6,y-.5,y-.3,*sorted((z+s*l/2,z+s*(l/2+1.5))),B_,.04 if FIN[0] else 0);m.boite(x-3.6,x+3.6,y-.3,y+.62,*sorted((z+s*(l/2+1.36),z+s*(l/2+1.5))),C[(k+e//3)%2] if e%3 else BLA,.03 if FIN[0] else 0);m.quad((x-3.3,y-.3,z+s*(l/2+.04)),(x+3.3,y-.3,z+s*(l/2+.04)),(x+3.3,y+1.9,z+s*(l/2+.04)),(x-3.3,y+1.9,z+s*(l/2+.04)),VERRE2,(0,0,s))
            if FIN[0]:
                for s in(-1,1):F=Face(m,(x+s*w/2,0,z),(0,0,-s),(s,0,0));[baie(F,u,y,1.4,1.4,.0,BLA,VERRE,0,1,.1) for u in(-3.6,0,3.6)]
        anneau(m,A,[(-.05,h-.1),(.25,h),(.25,h+.9),(-.1,h+.95)],B_);m.boite(x-4,x+4,h,h+2.6,z-3,z+3,B_,.3);F=Face(m,(x,0,z+l/2),(1,0,0),(0,0,1));porteg(F,0,.05,2.6,2.4,C[k],BLA);m.boite(x-2.6,x+2.6,2.7,2.95,z+l/2,z+l/2+2.6,C[k],.08)
    m.boite(-1.4,1.4,.1,.17,-14,19,PIE_,0);arbres(m,[(-31,12),(-24,15),(-8,13),(7,14),(24,13),(31,9),(0,-9.6),(-32,-10),(32,-10)],6,.72)
    if FIN[0]:mo.toboggan(m,-5,.12,3,.4);mo.balancoire(m,6,.12,2,0);[mo.banc(m,x,.12,9,0) for x in(-4,3)]
    return m
def tour_verre(v=0):
    m=M();galet(m,-12.8,12.8,-.8,.12,-12.8,12.8,BET,1.2);C=[(h_('#4f86a8'),BLA),(h_('#5f9f9a'),h_('#d8dee0')),(h_('#6f7fa8'),h_('#efe6d2')),(h_('#7a8f6a'),BLA)][v%4];g_=[(9.0,9.0,2.6),(10.2,7.2,6.4),(8.6,8.6,8.4),(9.4,8.4,1.2)][v%4];h=63 if v%4!=2 else 60;A=plan(-g_[0],g_[0],g_[1],g_[2],g_[2],None,7 if FIN[0] else 2);A=np.array(A);y=5.2
    B=plan(-g_[0]-1.6,g_[0]+1.6,g_[1]+1.6,min(g_[2]+1,g_[1]),min(g_[2]+1,g_[1]),None,6 if FIN[0] else 2);anneau(m,B,[(0,0),(0,4.6),(.3,4.7),(.3,5.2),(-.2,5.3)],C[1]);dessus(m,B,5.3,GAZ,-.2);vitres(m,B,.5,3.9,2.0,VRF,C[1],.12);k=0
    while y<h:
        f=1-(.0 if v%4 in(0,2) else .10*(y>h*.62)+.10*(y>h*.82));Q=A*[f,f,1,1];n=3.3;anneau(m,Q,[(0,y),(0,y+n-.55)],C[0] if k%7 else sombre(C[0],.85));anneau(m,Q,[(0,y+n-.55),(.16,y+n-.5),(.16,y+n-.06),(0,y+n)],C[1])
        if FIN[0]:[m.barre((x+u*.05,y,z+w*.05),(x+u*.05,y+n-.5,z+w*.05),.07,C[1],3) for x,z,u,w in tour_(Q,2.3)]
        y+=n;k+=1
        if f<1 and FIN[0] and abs(y-n-h*.62)<n or abs(y-n-h*.82)<n:dessus(m,A*[1-.10*(y>h*.7),1-.10*(y>h*.7),1,1],y-n+.02,GAZ if v%4 else C[1])
    dessus(m,Q,y,BET);anneau(m,Q,[(-.05,y),(.2,y+.05),(.2,y+1.0),(-.15,y+1.05)],C[1]);m.tour(0,0,[(2.6,y),(2.6,y+2.0),(2.2,y+2.3),(0,y+2.3)],C[1],16);m.barre((0,y+2,0),(0,y+5.,0),.12,h_('#c9553f'),6);arbres(m,[(-11.4,11.2),(11.4,11.2),(-11.4,-11.2),(11.4,-11.2)],v+1,.45);F=Face(m,(0,0,g_[1]+1.65),(1,0,0),(0,0,1));porteg(F,0,.1,3.2,3.2,VR,C[1]);return m
def entrepots(v=0):
    m=M();galet(m,-36.8,36.8,-.9,.08,-23.8,23.8,BET,1.);C=[(BRQ,h_('#d8a93f'),h_('#7a8f9a')),(h_('#d9b98a'),h_('#b5583f'),h_('#6f8f86')),(h_('#8a9aa6'),h_('#c9c0aa'),h_('#a8553f'))][v%3];T_=[ZIN,h_('#7f8a94'),h_('#a86a4f')][v%3];g=np.random.default_rng(v+2);n=13 if FIN[0] else 6;A=np.linspace(0,pi,n)
    for k in range(3):
        x,w,h=-24+k*24,10.6,5.4;c=C[k];L=[(w*np.cos(a),h+4.4*np.sin(a)) for a in A]
        for s in(-1,1):m.boite(*sorted((x+s*w,x+s*(w-.4))),-.9,h+.1,-19,8,c,.05);FIN[0] and [m.boite(*sorted((x+s*(w+.35),x+s*w)),-.9,h-.2,z-.45,z+.45,sombre(c,.88),.08) for z in np.arange(-17.5,8,5.1)]
        m.add([(x+p[0]*1.03,p[1]+.05,z) for p in L for z in(-19.6,8.6)],[(np.cos(a),np.sin(a),0) for a in A for _ in(0,1)],T_,[t for i in range(n-1) for t in((2*i,2*i+1,2*i+3),(2*i,2*i+3,2*i+2))])
        if FIN[0]:[[m.barre((x+a[0]*1.035,a[1]+.06,z),(x+b[0]*1.035,b[1]+.06,z),.07,sombre(T_,.85),4) for a,b in zip(L[:-1],L[1:])] for z in np.arange(-19.4,8.7,4.0)];[m.boite(x-1.4,x+1.4,h+4.4,h+5.0,z-1.8,z+1.8,VR,.2) for z in(-13,-5.5,2)]
        for z,s in((8.02,1),(-19.02,-1)):m.add([(x,h,z),(x+w,-.9,z)]+[(x+p[0],p[1],z) for p in L]+[(x-w,-.9,z)],(0,0,s),c,[[0,i+1,i+2] for i in range(n+1)]+[[0,n+2,1]])
        F=Face(m,(x,0,8.05),(1,0,0),(0,0,1));B=arc(-3.4,3.4,.05,5.4,1.6,9);q=M();poly(q,B,.05,sombre(C[(k+1)%3],.8));cadre(q,B,.5,.06,.2,BLA);[q.barre((u,.1,.12),(u,5.0,.12),.09,sombre(C[(k+1)%3],.62),4) for u in(-1.7,0,1.7)];coller(m,q,x,0,8.05);[baie(F,u,1.2,2.0,2.6,1.0,BLA,VERRE,2,2) for u in(-7.2,7.2)];D_=M();disque(D_,0,7.9,.08,1.0,VERRE,BLA);coller(m,D_,x,0,8.03)
        for i in range(5 if FIN[0] else 2):      # caisses, tonneaux, palettes
            u,z=x-9+4.2*i+g.random(),11.5+5*g.random();o=int(g.integers(3))
            if o==0:m.boite(u-.9,u+.9,.1,1.5,z-.8,z+.8,BOI,.1);m.boite(u-.6,u+.6,1.5,2.5,z-.6,z+.6,h_('#c9a368'),.08)
            elif o==1:[m.tour(u+q_*.9,z,[(.36,.08),(.42,.5),(.36,1.0),(0,1.0)],[h_('#4f7fb8'),h_('#c9553f'),h_('#5f8f5a')][(i+k)%3],10) for q_ in(-1,0,1)]
            else:[m.boite(u-.9,u+.9,.1+j*.5,.5+j*.5,z-.7,z+.7,h_('#d8b45a'),.06) for j in range(3)]
    if FIN[0]:
        for x in(-12,12):mo.lampadaire(m,x,.08,14,0)
    arbres(m,[(-34.8,20),(34.8,20)],v,.6);return m
def tour_magne():
    m=M();P_=h_('#ddc79c');galet(m,-10.8,10.8,-.8,.1,-10.8,10.8,GAZ,2.);n=8
    def oct_(r0,r1,y0,y1,c):
        A=(np.arange(n+1)+.5)*2*pi/n
        for a,b in zip(A[:-1],A[1:]):mi=(a+b)/2;m.quad((r0*np.sin(a),y0,r0*np.cos(a)),(r0*np.sin(b),y0,r0*np.cos(b)),(r1*np.sin(b),y1,r1*np.cos(b)),(r1*np.sin(a),y1,r1*np.cos(a)),c,(np.sin(mi),.1,np.cos(mi)));FIN[0] and m.barre((r0*np.sin(a),y0,r0*np.cos(a)),(r1*np.sin(a),y1,r1*np.cos(a)),.22,sombre(c,.94),6)
    oct_(9.2,8.6,-.6,8.0,P_);oct_(8.9,8.9,7.9,8.8,sombre(P_,.9));m.add([(0,8.8,0)]+[(8.9*np.sin(a),8.8,8.9*np.cos(a)) for a in(np.arange(n+1)+.5)*2*pi/n],(0,1,0),sombre(P_,.9),[[0,i+1,i+2] for i in range(n)]);oct_(6.6,6.3,8.7,17.4,P_);oct_(6.6,6.6,17.3,18.0,sombre(P_,.9))
    for k in range(n):
        a=k*2*pi/n;F=Face(m,(6.12*np.sin(a),8.8,6.12*np.cos(a)),(np.cos(a),0,-np.sin(a)),(np.sin(a),0,np.cos(a)));baie(F,0,1.4,2.2,5.6,1.1,sombre(P_,.86),sombre(P_,.62),0,0,.3);F=Face(m,(8.25*np.sin(a),0,8.25*np.cos(a)),(np.cos(a),0,-np.sin(a)),(np.sin(a),0,np.cos(a)));k%2==0 and baie(F,0,1.0 if k else .1,2.0,4.4,1.0,sombre(P_,.86),(.24,.19,.15,0) if k==0 else sombre(P_,.62),0,0,.3)
        [colonne(m,6.0*np.sin(a+d),6.0*np.cos(a+d),9.0,17.2,.34,P_,8) for d in(.39,)] if FIN[0] else 0
    g=np.random.default_rng(5);h=[25.0,24.0,21.4,19.6,18.8,20.6,23.2,24.6];A=(np.arange(n+1)+.5)*2*pi/n      # le haut est en ruine
    for k in range(n):
        a,b=A[k],A[k+1];y0,y1=h[k],h[(k+1)%n];mi=(a+b)/2
        for s,r in((1,5.6),(-1,4.7)):m.quad((r*np.sin(a),17.9,r*np.cos(a)),(r*np.sin(b),17.9,r*np.cos(b)),(r*np.sin(b),y1,r*np.cos(b)),(r*np.sin(a),y0,r*np.cos(a)),P_ if s>0 else sombre(P_,.8),(s*np.sin(mi),0,s*np.cos(mi)))
        m.quad((5.6*np.sin(a),y0,5.6*np.cos(a)),(5.6*np.sin(b),y1,5.6*np.cos(b)),(4.7*np.sin(b),y1,4.7*np.cos(b)),(4.7*np.sin(a),y0,4.7*np.cos(a)),sombre(P_,1.05) if 0 else P_,(0,1,0))
    m.add([(0,18.05,0)]+[(6.5*np.sin(a),18.05,6.5*np.cos(a)) for a in A],(0,1,0),sombre(P_,.88),[[0,i+1,i+2] for i in range(n)])
    for x,z,e in((-9,8.6,1.),(9,8.6,.85),(-9.2,-8.4,.9),(8.8,-8.8,1.05)):m.barre((x,0,z),(x,1.,z),.16,BOI,6);m.tour(x,z,[(.2,.7),(.95*e,1.8),(1.0*e,3.2),(.6*e,5.6),(0,7.6*e)],h_('#3f6a42'),11)
    return m
def musee_tap():
    m=M();galet(m,-18.8,18.8,-.8,.12,-12.8,12.8,PIE_,1.2);A=ell(m,-14.6,14.6,8.6,0,5.0,h_('#efe8d8'),.8,0,-1.4,3);vitres(m,A,.5,4.5,2.3,VRF,h_('#8a5a3f'),.13);R_=h_('#9a5a3c')
    B=plan(-17.4,17.4,11.4,1.2,1.2,None,5 if FIN[0] else 2);B=B+[0,-.6,0,0];anneau(m,B,[(-1.2,5.0),(-.1,5.1),(0,5.3),(0,5.9),(-.3,6.1)],R_);dessus(m,B,6.1,sombre(R_,.88),-.3);[m.boite(x-2.2,x+2.2,6.05,6.6,-4.2,1.6,VR,.2) for x in(-10,-3.4,3.4,10)]
    for x in np.linspace(-15.6,15.6,9 if FIN[0] else 5):
        for z in(9.2,-10.4):m.barre((x,0,z),(x,5.1,z),.20,BLA,9 if FIN[0] else 4)
    F=Face(m,(0,0,7.25),(1,0,0),(0,0,1));porteg(F,0,.1,3.2,3.2,VR,h_('#8a5a3f'));mot(F,'MUSÉE DE LA TAPISSERIE',0,4.45,.5,BLA,12,R_,.25);g=np.random.default_rng(2)
    if FIN[0]:
        q=M();[q.boite(-6+i*1.0,-5.1+i*1.0,1.2,3.6,.0,.06,[h_('#c9553f'),h_('#4f7fb8'),h_('#d8a93f'),h_('#5f8f5a'),h_('#8a6ac0')][int(g.integers(5))],.02) for i in range(4)];coller(m,q,-3.6,0,7.5);coller(m,q,9.4,0,7.5);[mo.massif(m,x,.1,11.2,.8,i) for i,x in enumerate((-13,-7,7,13))]
    arbres(m,[(-16.8,11.2),(16.8,11.2)],5,.5);return m
REF={k:([globals()[k]],None) for k in 'basil_menton cnit gratte_ciel gare_bulles gare_horloge giverny palais_isle arenes_picasso rotonde grandearche fontaine_elephants porte_craffe usine_pneus minguettes tour_magne musee_tap'.split()}
V_=lambda f,n:[(lambda i:lambda:f(i))(i) for i in range(n)]
REF.update(jardins=(V_(jardins,6),6),tour_verre=(V_(tour_verre,4),4),entrepots=(V_(entrepots,3),3))
def cuit_(a):
    k,i=a;o=[]
    for f in(True,False):FIN[0]=f;P,N,C,I=REF[k][0][i]().fin();C=C.copy();C[:,3]=0;o.append(range_(P,N,C,I))
    FIN[0]=True;return a,o
if __name__=='__main__':
    S,O=sys.argv[1:3];from multiprocessing import get_context
    with get_context('fork').Pool(int(os.environ.get('COEURS',os.cpu_count()))) as p_:R=p_.map(cuit_,[(k,i) for k in REF for i in range(len(REF[k][0]))],chunksize=1)
    J=json.load(open(O+'/modeles.json'));t=J['tab'];leg=J['leger'];mn=np.fromfile(O+'/monuments.bin','<f4').reshape(-1,17);F=open(O+'/immeubles.mp4','ab');off=F.tell();ID={};tr=[]
    for a,o in R:
        i=ID[a]=len(t)
        for z,q in o:F.write(z);t.append([off,len(z),*q,'immeubles.mp4']);off+=len(z);tr.append(q[2]//3)
        leg.extend([0]*(len(t)-len(leg)));leg[i]=i+1
    F.close();n=0;AN=J.setdefault('ans',{})
    for q in mn:
        k=int(q[0])-J['nmod'];nom=J['noms'][k].split('~')[0] if 0<=k<len(J['noms']) else ''
        if nom not in REF:continue
        v=0 if REF[nom][1] is None else hash((round(float(q[13])),round(float(q[15]))))%REF[nom][1];i=ID[nom,v]
        if str(int(q[0])) in AN:AN[str(i)]=AN[str(int(q[0]))]
        q[0]=i;n+=1
    mn.astype('<f4').tofile(O+'/monuments.bin');json.dump(J,open(O+'/modeles.json','w'),ensure_ascii=False,separators=(',',':'));print('lieux redessines',len(REF),'poses',n,'triangles',int(np.mean(tr[::2])),'au plus',max(tr[::2]),'de loin',int(np.mean(tr[1::2])),'Mo',round(sum(len(z) for _,o in R for z,_ in o)/1e6,2))
