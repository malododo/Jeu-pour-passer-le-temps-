# Autorail X 3800 « Picasso » (1950), 21,85 m, poste de conduite sureleve d'un seul cote
import numpy as np,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from forme import M
R='#b8352c';CR='#f3e6c4';N='#2a2e33';NM='#3a3f45';A='#aab0b5';AF='#7d848a';VI='#86bdd4';TO='#d9c9a2'
LG=10.75
def sec(x):
    t=np.clip((abs(x)/LG-.90)/.10,0,1);la=1.46*(1-.30*t**2.4);haut=3.42-.30*t**2;bas=.62
    P=[(bas,.93),(bas+.06,.985),(bas+.16,1.),(1.72,1.),(1.80,1.),(2.70,1.),(2.82,.985),(3.02,.93),(3.20,.80),(3.34,.56),(3.42,.18)]
    return np.array([(min(y,haut-(10-i)*.035) if i>5 else y,la*z) for i,(y,z) in enumerate(P)])
def largeur(x,y):s=sec(x);return np.interp(y,s[:,0],s[:,1])
def caisse(m):
    xs=np.r_[-LG+np.r_[0,.03,.09,.18,.32,.5,.72,1.0],np.linspace(-9,9,13),LG-np.r_[0,.03,.09,.18,.32,.5,.72,1.0][::-1]]
    def f(x):
        s=sec(x);e=np.clip((LG-abs(x))/.18,0,1);k=1-.10*(1-np.sqrt(1-(1-e)**2)) ;s=s*[1,k];q=np.r_[s,s[::-1]*[1,-1]];return np.c_[np.full(len(q),x),q]
    S=np.array([f(x) for x in xs]);n,k=S.shape[:2];P=S.reshape(-1,3);i,j=np.meshgrid(np.arange(n-1),np.arange(k),indexing='ij');i,j=i.ravel(),j.ravel();h=np.where(j<11,j,21-j)-(j>=11)*0
    zone=np.where(j<10,j,np.where(j==10,10,20-j));zone[j==21]=11
    coul={0:R,1:R,2:R,3:N,4:CR,5:CR,6:CR,7:TO,8:TO,9:TO,10:TO,11:N}
    for z,c in coul.items():
        u=zone==z;a=i[u]*k+j[u];b=i[u]*k+(j[u]+1)%k;d=(i[u]+1)*k+j[u];e=(i[u]+1)*k+(j[u]+1)%k;m.add(P,np.r_[np.c_[a,b,e],np.c_[a,e,d]],c)
    # faces planes des bouts, en bandes de couleur
    for q in(0,n-1):
        s=S[q]
        for a in range(10):
            c=coul[a];p=[s[a],s[a+1],s[21-a-1],s[21-a]];m.add(p,[(0,1,2),(0,2,3)],c)
def nappe(m,s,x0,x1,y0,y1,d,c,K=18,r=.35):
    G=[(x,y,s*(largeur(x,y)+d)) for x,y in [((x0+x1)/2+(x1-x0)/2*np.sign(np.cos(w))*abs(np.cos(w))**r,(y0+y1)/2+(y1-y0)/2*np.sign(np.sin(w))*abs(np.sin(w))**r) for w in np.linspace(0,2*np.pi,K,endpoint=False)]]
    G.append(((x0+x1)/2,(y0+y1)/2,s*(largeur((x0+x1)/2,(y0+y1)/2)+d+.004)));m.add(G,[(z,(z+1)%K,K) for z in range(K)],c)
def vitre(m,s,x0,x1,y0,y1,c=VI):nappe(m,s,x0-.045,x1+.045,y0-.045,y1+.045,.012,A);nappe(m,s,x0,x1,y0,y1,.024,c)
def face(m,q,z0,z1,y0,y1,c=VI,d=.02,r=.3,K=18):
    x=q*(LG+d);G=[(x,(y0+y1)/2+(y1-y0)/2*np.sign(np.sin(w))*abs(np.sin(w))**r,(z0+z1)/2+(z1-z0)/2*np.sign(np.cos(w))*abs(np.cos(w))**r) for w in np.linspace(0,2*np.pi,K,endpoint=False)];G.append((x+q*.004,(y0+y1)/2,(z0+z1)/2));m.add(G,[(z,(z+1)%K,K) for z in range(K)],c)
def faire():
    m=M();caisse(m)
    for s in(1,-1):
        for x in(-8.35,-7.05,-5.75,-4.45,-1.15,.15,1.45,2.75):vitre(m,s,x-.52,x+.52,1.98,2.66)
        vitre(m,s,-9.75,-9.25,2.0,2.66)
        # portes en deux battants, avec marches
        for x in(-2.8,4.35):
            for p in(x-.56,x,x+.56):m.tige([(p,y,s*(largeur(p,y)+.006)) for y in(.70,1.2,1.75,2.3,2.76)],.013,N,5)
            for y in(.70,2.76):m.tige([(p,y,s*(largeur(p,y)+.006)) for p in np.linspace(x-.56,x+.56,4)],.013,N,5)
            for p in(x-.28,x+.28):vitre(m,s,p-.17,p+.17,1.95,2.62)
            m.tige([(x-.09,1.25,s*1.49),(x-.09,1.75,s*1.49)],.018,A,6);m.tige([(x+.09,1.25,s*1.49),(x+.09,1.75,s*1.49)],.018,A,6);m.boite((x,.42,s*1.30),(1.1,.05,.30),.02,NM,1)
        # compartiment moteur : grandes grilles
        for x0,x1 in((5.6,7.2),(7.5,9.1)):
            nappe(m,s,x0,x1,1.02,1.62,.014,NM,r=.25)
            for y in np.arange(1.10,1.60,.085):m.boite(((x0+x1)/2,y,s*(1.46+.02)),(x1-x0-.16,.028,.03),.008,A,1)
        vitre(m,s,8.0,8.6,2.02,2.62) ;vitre(m,s,6.15,6.75,2.02,2.62)
        m.tige([(x,3.0,s*(largeur(x,3.0)+.02)) for x in np.linspace(-10.2,10.2,13)],.02,A,6)
    # moustache : la bande rouge descend en pointe sur les faces
    for q in(1,-1):
        for z0,z1 in((-.98,-.36),(-.28,.28),(.36,.98)):face(m,q,z0-.04,z1+.04,2.0,2.72,A,.012);face(m,q,z0,z1,2.04,2.68)
        P=[(q*(LG+.012),y,z) for y,z in((1.76,-.96),(1.76,.96),(1.28,.10),(1.22,0),(1.28,-.10))];m.add(P,[(0,1,2),(0,2,3),(0,3,4)],CR)
        for s in(1,-1):
            m.tour((q*(LG+.02),1.36,s*.72),'x',[(-.03*q,.145),(.04*q,.15),(.06*q,.13)] if q>0 else [(-.06,.13),(-.04,.15),(.03,.145)],A,18);m.tour((q*(LG+.075),1.36,s*.72),'x',[(-.01,.12),(.02,.07)] if q>0 else [(-.02,.07),(.01,.12)],'#fff1b8',16)
            m.tour((q*(LG+.02),1.06,s*.74),'x',[(-.02,.07),(.03,.06)] if q>0 else [(-.03,.06),(.02,.07)],'#d8402f',12)
            m.tour((0,.86,s*.875),'x',[(q*(LG-.05)+q*v,r) for v,r in ((0,.12),(.05,.12),(.07,.08),(.16,.075),(.18,.16),(.21,.18),(.25,.17),(.27,.14))][::q],N,16)
        m.boite((q*(LG-.02),.66,0),(.16,.22,2.3),.06,NM,2);m.tour((q*(LG+.08),.80,0),'x',[(-.06,.07),(.12,.06)] if q>0 else [(-.12,.06),(.06,.07)],AF,10)
        m.plaque([(q*9.3-.4,.60),(q*9.3+.4,.60),(q*9.3+.3,.30),(q*9.3-.3,.30)],-.9,.9,NM,.03)
        for y in(1.2,):m.boite((q*(LG+.02),y,0),(.03,.13,.9),.01,A,1) if 0 else None
    # calandre du cote moteur
    for y in np.arange(.98,1.24,.07):m.boite((LG+.02,y,0),(.03,.03,.80),.01,A,1)
    # ---- le poste sureleve, a droite, vers le premier tiers
    cx,cz=3.05,.42
    def ki(y,a,b,dx=0):
        t=np.linspace(0,2*np.pi,41)[:-1];return np.c_[cx+dx+a*np.sign(np.cos(t))*abs(np.cos(t))**.42,np.full(40,y),cz+b*np.sign(np.sin(t))*abs(np.sin(t))**.42]
    m.peau([ki(3.02,1.30,.98),ki(3.30,1.26,.96),ki(3.52,1.20,.92),ki(3.56,1.16,.89)],R,(False,False))
    m.peau([ki(3.54,1.17,.90),ki(3.58,1.15,.885),ki(3.98,1.05,.80)],VI,(False,False))
    m.peau([ki(3.955,1.09,.84),ki(4.0,1.13,.88),ki(4.06,1.10,.85),ki(4.12,.92,.70),ki(4.15,.5,.35)],CR,(True,True))
    for u,v in((1,1),(1,-1),(-1,1),(-1,-1),(.33,1),(-.33,1),(.33,-1),(-.33,-1),(1,0),(-1,0)):
        g=.88 if abs(u)==1 and abs(v)==1 else 1;m.tige([(cx+u*1.16*g,3.55,cz+v*.90*g),(cx+u*1.055*g,3.98,cz+v*.81*g)],.028,R,6)
    m.tour((cx+.5,4.12,cz),'y',[(0,.05),(.05,.05),(.07,.09),(.15,.09),(.17,.04)],'#d8b04a',12)
    m.tige([(cx+1.02,3.60,cz-.2),(cx+1.09,3.80,cz+.1)],.012,N,5)
    # echappements, ventilateurs de toit
    for z in(-.35,-.55):m.tour((4.9,3.30,z),'y',[(0,.07),(.42,.07),(.45,.085),(.47,.05)],NM,12)
    for x in(-8.0,-5.4,-2.8,-.2):m.boite((x,3.46,0),(.62,.14,.40),.06,TO,2)
    m.boite((7.2,3.44,0),(2.6,.16,1.3),.07,NM,2)
    for x in(6.6,7.8):m.tour((x,3.50,0),'y',[(0,.44),(.06,.44),(.08,.40)],AF,22);[m.boite((x,3.59,0),(.80,.02,.05) if a else (.05,.02,.80),.008,N,1) for a in(0,1)]
    # dessous : moteur, reservoirs
    m.boite((6.9,.58,0),(3.4,.34,1.7),.12,NM,2);m.boite((-.3,.52,0),(3.2,.30,2.2),.10,NM,2)
    for x in(-2.2,1.9):m.tour((x,.42,.55),'x',[(-.65,.05),(-.61,.20),(.61,.20),(.65,.05)],AF,14)
    # bogies
    for c in(-7.55,7.55):
        for x in(c-1.05,c+1.05):
            for s in(1,-1):m.roue(x,s*.75,.43,s,'#59616a',rayons=0,k=22);m.boite((x,.44,s*1.03),(.32,.30,.16),.06,AF,2)
            m.tour((x,.43,0),'z',[(-.75,.07),(.75,.07)],AF,8,(False,False))
        for s in(1,-1):
            m.plaque([(c-1.4,.60),(c-1.3,.48),(c-.62,.44),(c-.45,.34),(c+.45,.34),(c+.62,.44),(c+1.3,.48),(c+1.4,.60),(c+.7,.70),(c-.7,.70)],s*.93,s*1.02,NM,.02)
            for d in(-.17,.17):m.tour((c+d,.36,s*1.06),'y',[(-.06,.08),(.26,.08)],AF,10)
        m.boite((c,.62,0),(1.2,.22,1.7),.08,NM,1)
    return m
if __name__=='__main__':
    m=faire();P,C,I=m.fin();print('triangles',m.tri(),'long',np.ptp(P[:,0]).round(2),'haut',P[:,1].max().round(2),'large',np.ptp(P[:,2]).round(2));P[:,0]*=21.85/np.ptp(P[:,0]);np.savez(sys.argv[1],P=P,C=C,I=I)
