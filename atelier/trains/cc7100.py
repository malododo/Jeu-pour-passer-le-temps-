# CC 7100 (1952). Wikipedia : 18,92 m, roues de 1,25 m. Deux tons de vert, bandes d'inox
from elec import *
V='#3f7d6e';VF='#2f5f56';TO='#8f9a98';IN='#d5d9d8'
LG=8.90
def prof(x):
    t=np.clip((abs(x)/LG-.86)/.14,0,1);l=1.48*(1-.33*t**2.3);h=3.62-.14*t**2
    P=[(.86,.955),(.92,.99),(1.02,1.),(1.62,1.),(1.70,1.),(1.78,1.),(1.86,1.),(2.92,1.),(3.10,.965),(3.34,.86),(3.52,.62),(3.62,.22)]
    s=np.sign(x);o=[]
    for y,z in P:
        f=max(0,(y-1.80)/1.7);o.append((min(y,h),l*z,x-s*t*(.42*f**1.5)))     # pare-brise legerement incline
    return np.array(o)
def faire():
    m=M();xs=np.r_[-LG+np.r_[0,.05,.14,.28,.5,.8,1.15],np.linspace(-7.4,7.4,9),(LG-np.r_[0,.05,.14,.28,.5,.8,1.15])[::-1]]
    def p2(x):
        p=prof(x);e=np.clip((LG-abs(x))/.16,0,1);k=1-.12*(1-np.sqrt(1-(1-e)**2));return p*[1,k,1]
    c=Caisse(m,xs,p2,[NM,VF,VF,IN,VF,IN,V,V,TO,TO,TO,TO,N]);c.prof=lambda x:prof(x)[:,:2]
    for s in(1,-1):
        # cinq baies hautes a persiennes, au-dessus des bandes
        for x in(-4.4,-2.2,0,2.2,4.4):
            c.vitre(s,x-.62,x+.62,2.34,2.82,r=.25)
        for x in(-3.3,-1.1,1.1,3.3):
            c.nappe(s,x-.34,x+.34,2.14,2.86,.012,VF,r=.2)
            for y in np.arange(2.20,2.84,.075):m.boite((x,y,s*1.50),(.60,.025,.03),.008,IN,1)
        for x in(-6.55,6.55):c.porte(s,x,.33)
        for x in(-7.55,7.55):c.vitre(s,x-.36,x+.36,2.16,2.78)
        m.boite((0,.80,s*1.40),(16.2,.10,.10),.03,NM,1)
        m.boite((0,1.32,s*1.49),(1.5,.26,.03),.01,L,1);m.boite((0,1.32,s*1.498),(1.42,.18,.03),.01,'#c5352b',1)
        for x in(-1.7,1.7,0):m.boite((x,.66,s*1.15),(1.2,.34,.5),.08,NM,2)
    for q in(1,-1):
        X=lambda y,z:np.interp(y,prof(q*LG)[:,0],prof(q*LG)[:,2])
        for z0,z1 in((-.84,-.05),(.05,.84)):
            face(m,q,X,ovale(2.10,2.88,z0-.045,z1+.045),A,.014);face(m,q,X,ovale(2.15,2.83,z0,z1),VI,.026)
        for a in(.05,):
            for z in(-.45,.45):m.tige([(X(2.12,0)+q*.05,2.12,z),(X(2.6,0)+q*.05,2.62,z+.12)],.012,N,5)
        # moustache claire et feux
        face(m,q,X,[(1.66,-.98),(1.74,-.98),(1.74,.98),(1.66,.98)],IN,.012) if 0 else None
        for z in(-.70,.70):phare(m,X(1.36,0),1.36,z,q,.14);phare(m,X(1.12,0),1.12,z,q,.07,RO,A,.03)
        phare(m,X(3.12,0)-q*.02,3.14,0,q,.13)
        face(m,q,X,ovale(1.26,1.46,-.36,.36,r=.2),L,.012);face(m,q,X,ovale(1.29,1.43,-.33,.33,r=.2),'#c5352b',.02)
        m.boite((q*(LG+.02),.92,0),(.16,.36,2.5),.07,'#c5352b',2);tampons(m,q*(LG+.05),q)
        m.boite((q*(LG-.02),.68,0),(.12,.20,2.2),.05,NM,1)
        m.tige([(X(1.9,0)+q*.06,1.92,-.8),(X(1.9,0)+q*.06,1.92,.8)],.018,A,6)
        panto(m,q*5.55,3.60,.95,q<0)
        bogie(m,q*4.55,[-2.0,0,2.0] if 0 else [-1.80,.0,1.80],.625,'#59616a',NM,1)
    m.boite((0,3.66,0),(6.2,.12,1.7),.05,TO,2)
    for x in(-2.2,0,2.2):m.boite((x,3.76,0),(1.5,.12,1.2),.05,AF,2)
    m.tige([(4.6,3.80,.55),(-4.6,3.80,.55)],.022,'#b9743c',6)
    for x in(-4.2,-1.4,1.4,4.2):m.tour((x,3.62,.55),'y',[(0,.05),(.05,.08),(.10,.05),(.16,.04)],IS,10)
    return m
if __name__=='__main__':enregistre(faire(),sys.argv[1],18.92)
