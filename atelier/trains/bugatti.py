# Autorail Bugatti (1933), 23 m, quatre bogies jumeles a 4 essieux, cabine au milieu du toit
import numpy as np,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from forme import M
R='#8f2130';CR='#f1e4c3';N='#2a2e33';NM='#3a3f45';A='#aab0b5';AF='#7d848a';VI='#86bdd4';CU='#d8b04a';VF='#24313a'
LG=11.5
def coque(m):
    # section : 44 points, en partant du bas a droite ; la couleur change a mi-hauteur
    xs=np.r_[np.linspace(-1,-.72,13),np.linspace(-.70,.70,11),np.linspace(.72,1,13)]*LG
    def sec(x):
        t=np.clip((abs(x)/LG-.70)/.30,0,1);la=1.44*(1-t**2.6*.80);haut=3.18-1.52*t**1.75;bas=.62+.26*t**3
        pts=[]
        for y,z in((0,.86),(.05,.97),(.16,1.),(.40,1.),(.52,1.),(.60,.995),(.78,.955),(.88,.86),(.95,.68),(.985,.42),(1.,.14)):
            pts.append((bas+(haut-bas)*y,la*z))
        p=np.array(pts);q=np.r_[p,p[::-1]*[1,-1]];return np.c_[np.full(len(q),x),q]
    S=np.array([sec(x) for x in xs]);n,k=S.shape[:2]
    i,j=np.meshgrid(np.arange(n-1),np.arange(k),indexing='ij');i,j=i.ravel(),j.ravel()
    bande=np.array([0,0,0,1,2,2,2,2,2,2,3,2,2,2,2,2,2,1,0,0,0,4])  # rouge bas, filet, creme, toit
    for c,b in((R,(0,)),(CU,(1,)),(CR,(2,3)),(N,(4,))):
        u=np.isin(bande[j],b);a=i[u]*k+j[u];d=(i[u]+1)*k+j[u];b_=i[u]*k+(j[u]+1)%k;e=(i[u]+1)*k+(j[u]+1)%k;P=S.reshape(-1,3)
        if c==CU:# filet mince dans le haut de la bande rouge
            f=lambda q0,q1,w:P[q0]+(P[q1]-P[q0])*w
            s=np.where(j[u]<11,1,-1);lo=np.where(s[:,None]>0,P[a],P[b_]);hi=np.where(s[:,None]>0,P[b_],P[a]);lo2=np.where(s[:,None]>0,P[d],P[e]);hi2=np.where(s[:,None]>0,P[e],P[d])
            for w0,w1,cc in((0,.35,R),(.35,.62,CU),(.62,1,CR)):
                q=np.concatenate([lo+(hi-lo)*w0,lo+(hi-lo)*w1,lo2+(hi2-lo2)*w1,lo2+(hi2-lo2)*w0]);t=len(lo);z=np.arange(t);m.add(q,np.r_[np.c_[z,z+t,z+2*t],np.c_[z,z+2*t,z+3*t]],cc)
        else:m.add(P,np.r_[np.c_[a,b_,e],np.c_[a,e,d]],c)
    for q in(0,n-1):
        c=S[q].mean(0);m.add(np.r_[S[q],c[None]],[(z,(z+1)%k,k) for z in range(k)],R)
    return sec
def largeur(sec,x,y):
    s=sec(x)[:11];return np.interp(y,s[:,1],s[:,2])
def vitre(m,sec,x0,x1,y0,y1,c=VI,cadre=A,e=.03,n=4):
    # vitre qui epouse la caisse, avec un cadre fin et des coins ronds
    for s in(1,-1):
        def nappe(a,b,u,v,d,col,r):
            G=[];K=16
            for w in np.linspace(0,2*np.pi,K,endpoint=False):
                cx=np.sign(np.cos(w))*abs(np.cos(w))**.35;sy=np.sign(np.sin(w))*abs(np.sin(w))**.35;x=(a+b)/2+(b-a)/2*cx;y=(u+v)/2+(v-u)/2*sy;G.append((x,y,s*(largeur(sec,x,y)+d)))
            xm,ym=(a+b)/2,(u+v)/2;G.append((xm,ym,s*(largeur(sec,xm,ym)+d+.004)));m.add(G,[(z,(z+1)%K,K) for z in range(K)],col)
        nappe(x0-e,x1+e,y0-e,y1+e,.012,cadre,0);nappe(x0,x1,y0,y1,.022,c,0)
def faire():
    m=M();sec=coque(m)
    # fenetres des salons
    X=[-7.3,-6.0,-4.7,-3.4,3.4,4.7,6.0,7.3]
    for x in X:vitre(m,sec,x-.52,x+.52,1.98,2.66)
    for x in(-1.05,1.05):vitre(m,sec,x-.30,x+.30,2.05,2.60)
    # portes
    for x in(-2.25,2.25):
        for s in(1,-1):
            for p in(x-.42,x+.42):m.tige([(p,y,s*(largeur(sec,p,y)+.006)) for y in np.linspace(.74,2.76,10)],.013,N,5)
            for y in(.74,2.76):m.tige([(p,y,s*(largeur(sec,p,y)+.006)) for p in(x-.42,x+.42)],.013,N,5)
            m.tige([(x+.30,1.25,s*1.47),(x+.30,1.62,s*1.47)],.018,CU,6)
            m.boite((x,.52,s*1.28),(.80,.05,.30),.02,NM,1)
        vitre(m,sec,x-.26,x+.26,2.02,2.62)
    # capots inclines des bouts : grille, phares, feux
    for q in(1,-1):
        def top(x):return sec(q*x)[10,1]
        for i,x in enumerate(np.linspace(9.05,10.35,7)):
            y=top(x);la=largeur(sec,q*x,y-.08)*.78;m.tige([(q*x,y+.012,-la),(q*x,y+.035,-la*.5),(q*x,y+.04,0),(q*x,y+.035,la*.5),(q*x,y+.012,la)],.022,VF,5)
        # vitres avant des petits salons, dans la pente
        def surf(x,w):# point du dessus : x le long, w en travers de -1 a 1
            t=sec(q*x);h=t[:11];z=abs(w)*largeur(sec,q*x,h[8,1]);return (q*x,np.interp(z,h[::-1,2],h[::-1,1]),np.sign(w)*z)
        for s in(1,-1):
            for ex,co,dy in((.035,A,.012),(0,VI,.028)):
                G=[];nx,nw=5,6
                for u in np.linspace(8.15-ex,8.92+ex,nx):
                    for w in np.linspace(.07-ex*.6,.80+ex*.6,nw):p=surf(u,s*w);G.append((p[0],p[1]+dy,p[2]*(1+dy*.4)))
                m.add(G,[t for i in range(nx-1) for j in range(nw-1) for t in((i*nw+j,i*nw+j+1,(i+1)*nw+j+1),(i*nw+j,(i+1)*nw+j+1,(i+1)*nw+j))],co)
        for s in(1,-1):
            z=s*.24;x=11.38
            m.tour((q*(x+.02),1.32,z),'x',[(-.05*q,.12),(.06*q,.13),(.09*q,.115)] if q>0 else [(-.09,.115),(-.06,.13),(.05,.12)],A,16);m.tour((q*(x+.11),1.32,z),'x',[(-.01,.10),(.02,.06)] if q>0 else [(-.02,.06),(.01,.10)],'#fff1b8',14)
        # pare-chocs et attelage cache
        m.boite((q*11.42,.86,0),(.20,.24,.80),.09,A,3);m.tour((q*11.52,.86,0),'x',[(-.02,.09),(.10*1,.09),(.12,.05)] if q>0 else [(-.12,.05),(-.10,.09),(.02,.09)],N,12)
    # cabine de conduite : kiosque vitre au milieu du toit
    m.boite((0,3.30,0),(2.35,.42,1.75),.18,CR,3)
    def ki(y,a,b):
        t=np.linspace(0,2*np.pi,37)[:-1];return np.c_[a*np.sign(np.cos(t))*abs(np.cos(t))**.45,np.full(36,y),b*np.sign(np.sin(t))*abs(np.sin(t))**.45]
    m.peau([ki(3.42,1.12,.82),ki(3.50,1.10,.80),ki(3.90,.98,.70)],VI,(False,False));m.peau([ki(3.40,1.15,.85),ki(3.50,1.12,.82),ki(3.505,1.05,.75)],R,(False,False))
    m.peau([ki(3.88,1.02,.74),ki(3.93,1.06,.78),ki(4.00,1.02,.74),ki(4.06,.80,.55),ki(4.08,.3,.2)],R,(True,True))
    for a,b in((1,1),(1,-1),(-1,1),(-1,-1),(0,1),(0,-1),(1,0),(-1,0)):
        n=lambda x,z:(x*np.sign(a)*(.86 if a and b else 1),z*np.sign(b)*(.86 if a and b else 1));p,q=n(1.11,.81),n(.99,.71);m.tige([(p[0],3.46,p[1]),(q[0],3.92,q[1])],.03,CR,6)
    m.tour((.55,4.05,0),'y',[(0,.05),(.05,.05),(.07,.09),(.17,.09),(.19,.04)],CU,12)
    # gouttiere, echappements, aerations
    for s in(1,-1):
        L=[(x,sec(x)[7,1]+.02,s*(sec(x)[7,2]+.02)) for x in np.linspace(-8.0,8.0,17)];m.tige(L,.022,A,6)
    for x in(-2.0,-1.62,1.62,2.0):m.tour((x,3.14,.35),'y',[(0,.07),(.30,.07),(.33,.085),(.35,.05)],NM,12,(False,True))
    for x in(-6.6,-4.6,4.6,6.6):m.boite((x,3.20,0),(.7,.14,.42),.06,CR,2)
    # bas de caisse, reservoirs
    m.boite((0,.62,0),(12.2,.34,2.2),.12,NM,2)
    for x in(-1.6,0,1.6):m.tour((x,.42,0),'x',[(-.70,.05),(-.66,.22),(.66,.22),(.70,.05)],AF,14)
    # bogies a quatre essieux
    for c in(-7.55,7.55):
        for s in(1,-1):
            m.boite((c,.60,s*.98),(4.55,.24,.14),.09,NM,2)
            for i in range(4):
                x=c+(-1.5+i)*1.12;m.roue(x,s*.75,.355,s,'#59616a',rayons=0,k=20);m.boite((x,.37,s*1.02),(.26,.26,.16),.06,AF,2)
                if i<3:m.boite((x+.56,.44,s*1.02),(.62,.05,.10),.02,A,1);m.boite((x+.56,.50,s*1.02),(.44,.05,.10),.02,A,1)
        for i in range(4):m.tour((c+(-1.5+i)*1.12,.355,0),'z',[(-.75,.06),(.75,.06)],AF,8,(False,False))
        m.boite((c,.58,0),(2.6,.22,1.7),.08,NM,1)
    return m
if __name__=='__main__':
    m=faire();P,C,I=m.fin();print('triangles',m.tri(),'long',np.ptp(P[:,0]).round(2),'haut',P[:,1].max().round(2),'large',np.ptp(P[:,2]).round(2));np.savez(sys.argv[1],P=P,C=C,I=I)
