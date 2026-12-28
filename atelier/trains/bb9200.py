# BB 9200 (1957), 16,20 m, roues de 1,25 m. Version rouge du Capitole (1967)
from elec import *
V='#b5312c';VF='#9b2722';TO='#8f9497';IN='#e6e2d6';GR='#c9ccca'
LG=7.55
def prof(x):
    t=np.clip((abs(x)/LG-.90)/.10,0,1);l=1.48*(1-.16*t**2.2);h=3.62-.10*t**2
    P=[(.88,.96),(.94,.99),(1.04,1.),(1.56,1.),(1.70,1.),(2.94,1.),(3.08,.985),(3.30,.90),(3.48,.70),(3.58,.42),(3.62,.15)]
    s=np.sign(x);o=[]
    for y,z in P:
        a=max(0,(y-1.95)/1.65);b=max(0,(1.95-y)/1.0);o.append((min(y,h),l*z,x-s*t*(.38*a**1.2+.10*b**1.5)))     # ligne brisee discrete au bas du pare-brise
    return np.array(o)
def faire():
    m=M();xs=np.r_[-LG+np.r_[0,.04,.12,.25,.45,.75],np.linspace(-6.4,6.4,9),(LG-np.r_[0,.04,.12,.25,.45,.75])[::-1]]
    def p2(x):
        p=prof(x);e=np.clip((LG-abs(x))/.14,0,1);return p*[1,1-.09*(1-np.sqrt(1-(1-e)**2)),1]
    c=Caisse(m,xs,p2,[NM,V,V,IN,V,V,TO,TO,TO,TO,TO,N]);c.prof=lambda x:prof(x)[:,:2]
    for s in(1,-1):
        # une longue bande de prises d'air et de hublots
        c.nappe(s,-4.35,4.35,2.30,2.86,.010,GR,K=26,r=.12)
        for i,x in enumerate(np.linspace(-3.9,3.9,9)):
            if i%2:c.vitre(s,x-.36,x+.36,2.38,2.78,r=.3,e=.03)
            else:
                for y in np.arange(2.38,2.80,.07):m.boite((x,y,s*1.497),(.74,.026,.03),.008,AF,1)
        for x in(-5.35,5.35):c.porte(s,x,.32,1.0,2.92,(2.2,2.74))
        for x in(-6.42,6.42):c.vitre(s,x-.36,x+.36,2.14,2.76)
        m.boite((0,.82,s*1.40),(13.6,.10,.10),.03,NM,1)
        m.boite((0,1.28,s*1.49),(1.5,.24,.03),.01,L,1);m.boite((0,1.28,s*1.498),(1.42,.17,.03),.01,NM,1)
        for x in(-1.0,1.0):m.boite((x,.62,s*1.1),(1.6,.42,.55),.09,NM,2)
    for q in(1,-1):
        T=prof(q*LG);X=lambda y,z:np.interp(y,T[:,0],T[:,2])
        for z0,z1 in((-1.02,-.05),(.05,1.02)):
            face(m,q,X,ovale(2.06,2.84,z0-.045,z1+.045,r=.25),A,.014);face(m,q,X,ovale(2.11,2.79,z0,z1,r=.25),VI,.026)
        for z in(-.5,.5):m.tige([(X(2.10,0)+q*.05,2.10,z),(X(2.55,0)+q*.05,2.58,z+.10)],.012,N,5)
        for z in(-.80,.80):
            face(m,q,X,ovale(1.02,1.46,z-.20,z+.20,r=.3),IN,.012);phare(m,X(1.33,0)+q*.01,1.33,z,q,.12);phare(m,X(1.10,0)+q*.01,1.11,z,q,.07,RO,A,.03)
        phare(m,X(3.14,0)-q*.02,3.16,0,q,.12)
        face(m,q,X,ovale(1.16,1.36,-.34,.34,r=.2),L,.012);face(m,q,X,ovale(1.19,1.33,-.31,.31,r=.2),NM,.02)
        m.tige([(X(1.92,0)+q*.06,1.90,-.95),(X(1.92,0)+q*.06,1.90,.95)],.018,A,6)
        m.boite((q*(LG-.04),.94,0),(.16,.34,2.5),.07,NM,2);tampons(m,q*(LG-.02),q);m.boite((q*(LG-.05),.68,0),(.12,.22,2.2),.05,NM,1)
        panto(m,q*4.35,3.60,.95,q<0);bogie(m,q*4.6,[-1.6,1.6],.625,'#59616a',NM,1)
    m.boite((0,3.66,0),(5.0,.12,1.6),.05,TO,2)
    for x in(-1.5,0,1.5):m.boite((x,3.75,0),(1.2,.12,1.1),.05,AF,2)
    m.tige([(3.5,3.80,.55),(-3.5,3.80,.55)],.022,'#b9743c',6)
    for x in(-3.0,-1.0,1.0,3.0):m.tour((x,3.62,.55),'y',[(0,.05),(.05,.08),(.10,.05),(.16,.04)],IS,10)
    return m
if __name__=='__main__':enregistre(faire(),sys.argv[1],16.20)
