# Les voitures qui vont avec les trains refaits : Mistral inox (1956), Grand Confort (1970), Corail (1975), voiture-lits Lx (1929)
# Metres reels ; la longueur est celle du jeu divisee par 0,8
from elec import *
NZ='#22262b';BL='#e9e7e0'
def soufflet(m,x,q):m.boite((x+q*.10,2.15,0),(.26,2.35,1.55),.10,NZ,2);m.boite((x+q*.02,1.0,0),(.12,.18,2.5),.04,N,1)
def marche(m,x,s,z=1.33):
    for y in(.86,.60,.36):m.boite((x,y,s*z),(.74,.045,.24),.015,NM,1)
    for p in(-.36,.36):m.tige([(x+p,1.02,s*z),(x+p,.36,s*z)],.022,N,6)
def dessous(m,l,c=N):
    m.boite((0,.80,0),(l,.42,2.05),.12,c,2)
    for x,w in((-3.1,1.5),(-.9,1.9),(1.7,1.4),(3.4,1.0)):
        for s in(1,-1):m.boite((x+s*.25,.66,s*1.12),(w,.50,.34),.09,NM if s>0 else '#50575e',2)
def corps(m,L,P_,coul,bout=.30,pince=.05):
    h=L/2;P_=np.array(P_,float)
    def prof(x):e=np.clip((h-abs(x))/bout,0,1);w=np.sqrt(np.clip(1-(1-e)**2,0,1));return P_*[1,1]*np.c_[np.ones(len(P_)),np.full(len(P_),1-pince*(1-w))]-np.c_[(1-w)*.10*(P_[:,0]>3),np.zeros(len(P_))]
    xs=np.r_[-h,-h+.03,-h+.09,-h+.18,-h+bout,np.linspace(-h+1.2,h-1.2,7),h-bout,h-.18,h-.09,h-.03,h];return Caisse(m,xs,prof,coul),h
def panneau(c,s,x0,x1,y0,y1,d,co,n=12,r=.09):
    # panneau qui epouse le flanc, coins ronds
    G=[];I=[]
    for i in range(n+1):
        y=y0+(y1-y0)*i/n;e=min(y-y0,y1-y);k=r-np.sqrt(max(0,r*r-(r-min(e,r))**2)) if e<r else 0
        G+=[(x0+k,y,s*(c.la(x0,y)+d)),(x1-k,y,s*(c.la(x1,y)+d))]
        if i:a=2*i-2;I+=[(a,a+1,a+3),(a,a+3,a+2)]
    c.m.add(G,I,co)
def aerateurs(m,xs,y,c,w=.62):
    for x in xs:m.boite((x,y,0),(w,.13,.46),.06,c,2)
def porte(c,m,s,x,co,y0=1.06,y1=3.02,l=.40,vit=(2.02,2.76),cad=A):
    panneau(c,s,x-l,x+l,y0,y1,.014,co);c.trait(s,[(x-l,y) for y in np.linspace(y0+.06,y1-.06,5)],.010);c.trait(s,[(x+l,y) for y in np.linspace(y0+.06,y1-.06,5)],.010);c.vitre(s,x-l*.58,x+l*.58,vit[0],vit[1],cadre=cad,e=.03,r=.3)
    c.nappe(s,x+l*.62,x+l*.84,1.72,1.80,.05,A,r=.5)
    for p in(x-l-.10,x+l+.10):z=s*(c.la(p,1.8)+.05);m.tige([(p,1.25,z-s*.04),(p,1.32,z),(p,2.35,z),(p,2.42,z-s*.04)],.018,A,6)
    marche(m,x,s)
def mistral():
    # acier inoxydable cannele : bandes en relief sous les fenetres et sur le toit
    L=25.;m=M();I1='#c6ccd0';I2='#aeb6bb';I3='#d5dadd';c,h=corps(m,L,[(.98,1.33),(1.06,1.39),(1.30,1.41),(1.92,1.425),(2.86,1.42),(3.06,1.40),(3.22,1.33),(3.42,1.13),(3.58,.80),(3.68,.40),(3.70,.10)],[NM,I2,I1,I1,I1,I3,I3,I3,I3,I3,I3,I3])
    for s in(1,-1):
        for y in np.arange(1.16,1.93,.085):m.boite((0,y,s*(c.la(0,y)+.010)),(L-3.6,.040,.036),.012,I3,1)
        for y in(3.00,3.08):m.boite((0,y,s*(c.la(0,y)+.008)),(L-1.2,.030,.030),.010,I2,1)
        for x in np.linspace(-8.4,8.4,8):c.vitre(s,x-.74,x+.74,2.04,2.86,cadre='#8b949a',e=.05,r=.2);c.trait(s,[(x-.70,2.60),(x+.70,2.60)],.011,'#8b949a')
        panneau(c,s,-3.3,3.3,2.945,3.045,.03,'#a5332b',4,.03)
        for x in(-h+1.05,h-1.05):porte(c,m,s,x,I1)
        for x in(-h+1.9,h-1.9):c.nappe(s,x-.20,x+.20,1.98,2.30,.02,'#a5332b',r=.2)
    for a in np.linspace(-.95,.95,7):
        y=np.interp(abs(a),[.10,.40,.80,1.13,1.33],[3.70,3.68,3.58,3.42,3.22]);m.boite((0,y+.004,a),(L-1.4,.03,.05),.010,I2,1)
    aerateurs(m,np.linspace(-9,9,6),3.74,I2);dessous(m,11.5);return m,h,.46
def confort():
    # flancs qui rentrent vers le haut : la caisse devait pencher dans les courbes
    L=25.5;m=M();G1='#d9d8d2';G2='#8d9296';OR='#e0752c';RG='#b8342a';c,h=corps(m,L,[(.92,1.28),(1.02,1.38),(1.22,1.43),(1.44,1.44),(1.66,1.44),(1.90,1.43),(2.00,1.425),(2.90,1.31),(3.04,1.28),(3.20,1.20),(3.42,.96),(3.56,.62),(3.61,.30),(3.62,.08)],[G2,G2,RG,OR,G1,G1,G2,G1,G1,G1,G1,G1,G1,G1],bout=.34)
    for s in(1,-1):
        c.nappe(s,-h+2.0,h-2.0,2.02,2.90,.012,'#5b6166',K=26,r=.06)
        for x in np.linspace(-9.1,9.1,11):c.vitre(s,x-.74,x+.74,2.10,2.82,cadre=NZ,e=.035,r=.25)
        for x in(-h+1.05,h-1.05):porte(c,m,s,x,OR,1.02,2.98,cad=NZ)
        c.nappe(s,h-3.1,h-2.35,1.70,1.86,.02,'#e9c34a',r=.3)
    for x in np.linspace(-8,8,5):m.boite((x,3.62,0),(1.5,.10,.9),.045,'#c4c4be',2)
    dessous(m,12.5,NM);return m,h,.47
def corail():
    L=26.;m=M();G1='#cfd0cb';G2='#70777d';OR='#e2702d';c,h=corps(m,L,[(.94,1.30),(1.04,1.38),(1.30,1.41),(1.92,1.415),(2.94,1.41),(3.10,1.39),(3.30,1.29),(3.52,1.04),(3.68,.68),(3.75,.32),(3.76,.08)],[G2,G1,G1,G2,G1,G1,G1,G1,G1,G1,G1],bout=.26)
    for s in(1,-1):
        for x in np.linspace(-9.4,9.4,11):c.vitre(s,x-.62,x+.62,2.04,2.84,cadre=NZ,e=.045,r=.38)
        for x in(-h+.98,h-.98):porte(c,m,s,x,OR,1.04,3.04,cad=NZ);panneau(c,s,x+(.40 if x<0 else -.95),x+(.95 if x<0 else -.40),1.05,3.04,.008,OR,r=.02)
        c.nappe(s,-.9,.9,1.52,1.70,.012,OR,r=.2)
    for x in np.linspace(-9,9,5):m.boite((x,3.75,0),(1.1,.09,.8),.04,'#b9bab5',2)
    dessous(m,13.);return m,h,.46
def lits():
    # bleu nuit et filets d'or, toit creme haut
    L=23.;m=M();B1='#1d2f5e';B2='#22386f';TO='#d9d3c0';c,h=corps(m,L,[(1.00,1.36),(1.08,1.42),(1.90,1.43),(2.98,1.42),(3.10,1.42),(3.16,1.44),(3.24,1.42),(3.44,1.20),(3.66,.86),(3.80,.45),(3.84,.10)],[N,B1,B2,B1,L_OR,TO,TO,TO,TO,TO,TO],bout=.16,pince=.03)
    for s in(1,-1):
        for y in(1.18,1.84):c.trait(s,[(x,y) for x in np.linspace(-h+1.75,h-1.75,9)],.014,L_OR)
        for x in(-h+1.75,h-1.75):c.trait(s,[(x,1.18),(x,1.5),(x,1.84)],.014,L_OR)
        for x in np.linspace(-8.0,8.0,10):c.vitre(s,x-.42,x+.42,2.02,2.84,cadre=L_OR,e=.05,r=.18)
        for x in(-h+.95,h-.95):porte(c,m,s,x,B1,1.08,2.98,cad=L_OR)
        z=s*(c.la(0,1.5)+.02);m.tour((0,1.51,z),'z',[(-.03,.20),(.02,.20),(.04,.16)] if s>0 else [(-.04,.16),(-.02,.20),(.03,.20)],L_OR,20);m.tour((0,1.51,z),'z',[(.03,.13),(.05,.12)] if s>0 else [(-.05,.12),(-.03,.13)],'#a5332b',16)
    aerateurs(m,np.linspace(-8.5,8.5,7),3.88,'#b9b39f',.5);dessous(m,9.5);return m,h,.46
L_OR='#d8b04a'
if __name__=='__main__':
    for n,f in dict(mistral=mistral,confort=confort,corail=corail,lits=lits).items():
        if len(sys.argv)>1 and n not in sys.argv[1:]:continue
        m,h,r=f()
        for e in(1,-1):bogie(m,e*(h-3.35),[-1.28,1.28],r,'#59616a',NM,1);soufflet(m,e*h,e);tampons(m,e*(h-.12),e,1.05,.875,NM,.21)
        P,C,I=m.fin();print(n,m.tri(),np.ptp(P,0).round(2));np.savez('/tmp/w-%s.npz'%n,P=P,C=C,I=I)
