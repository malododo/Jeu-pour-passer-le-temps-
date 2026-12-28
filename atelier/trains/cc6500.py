# CC 6500 (1969), 20,19 m, roues de 1,14 m. Le « nez casse » : pare-brise penche vers l'avant. Gris, rouge et orange
from elec import *
G='#c6c4bc';R='#a8302b';OR='#e8762c';TO='#8b9093';NZ='#30353b';IN='#d9dbd8'
LG=9.55
def recul(y):# de combien le bout recule selon la hauteur : la ligne brisee
    return np.interp(y,[.86,1.0,1.25,1.95,2.06,2.98,3.12,3.45,3.62],[.10,.02,0,.78,.84,.22,.20,.62,1.15])
def prof(x):
    t=np.clip((abs(x)/LG-.84)/.16,0,1);tt=t*t*(3-2*t);l=1.48*(1-.13*t**2);h=3.62
    P=[(.86,.955),(.95,.99),(1.25,1.),(1.55,1.),(1.80,1.),(1.95,1.),(2.06,1.),(2.98,1.),(3.12,.97),(3.36,.86),(3.54,.60),(3.62,.2)]
    s=np.sign(x);return np.array([(min(y,h),l*z,x-s*tt*recul(y)) for y,z in P])
def faire():
    m=M();xs=np.r_[-LG+np.r_[0,.04,.12,.28,.5,.8,1.15,1.5],np.linspace(-7.6,7.6,9),(LG-np.r_[0,.04,.12,.28,.5,.8,1.15,1.5])[::-1]]
    def p2(x):
        p=prof(x);e=np.clip((LG-abs(x))/.14,0,1);return p*[1,1-.08*(1-np.sqrt(1-(1-e)**2)),1]
    c=Caisse(m,xs,p2,[NM,G,G,OR,R,R,G,G,TO,TO,TO,TO,N])
    def pl(x):# demi-largeur a une position reelle : on remonte au rang de section
        return prof(x)[:,:2]
    c.prof=pl
    for s in(1,-1):
        # grande baie de ventilation inox au milieu
        c.nappe(s,-5.0,5.0,2.12,2.90,.010,NZ,K=26,r=.10)
        for x in np.linspace(-4.34,4.34,8):
            for y in np.arange(2.22,2.84,.088):m.boite((x,y,s*1.500),(1.04,.034,.03),.010,IN,1)
        c.porte(s,-6.35,.33,1.0,2.95,(2.22,2.76));c.porte(s,6.35,.33,1.0,2.95,(2.22,2.76))
        # vitre laterale de cabine en trapeze, qui suit la ligne brisee
        for q in(1,-1):
            for e,co,d in((.045,NZ,.012),(0,VI,.026)):
                P=[(q*(7.35-e),2.16-e),(q*(8.12+e),2.16-e),(q*(8.62+e),2.88+e),(q*(7.35-e),2.88+e)];G_=[(x,y,s*(1.48*.985+d)) for x,y in P];m.add(G_,[(0,1,2),(0,2,3)],co)
        m.boite((0,.80,s*1.40),(17.0,.10,.10),.03,NM,1)
        for k,x in enumerate((-.62,.62)):m.boite((x,1.40,s*1.487),(1.05,.20,.03),.01,IN,1)
        for x in(-1.35,1.35,0):m.boite((x,.60,s*1.12),(1.15,.42,.55),.09,NM,2)
    for q in(1,-1):
        T=prof(q*LG);X=lambda y,z:np.interp(y,T[:,0],T[:,2])
        # pare-brise penche, en deux glaces, sous une casquette
        for z0,z1 in((-1.14,-.035),(.035,1.14)):
            face(m,q,X,ovale(2.13,2.92,z0-.03,z1+.03,r=.18),NZ,.016);face(m,q,X,ovale(2.18,2.87,z0+.01,z1-.01,r=.18),VI,.030)
        for z in(-.55,.55):m.tige([(X(2.14,0)+q*.055,2.14,z),(X(2.62,0)+q*.055,2.62,z+.14)],.013,N,5)
        m.boite((X(3.05,0)-q*.10,3.045,0),(.34,.05,2.35),.02,NZ,1)
        # calandre noire et phares carres dans le nez
        face(m,q,X,ovale(1.30,1.62,-1.02,1.02,r=.15),NZ,.014)
        for z in(-.80,.80):phare(m,X(1.46,0)+q*.015,1.46,z,q,.13);phare(m,X(1.46,0)+q*.015,1.46,z*.62,q,.075,RO,A,.03)
        m.boite((X(1.46,0)+q*.02,1.46,0),(.04,.17,.62),.015,IN,1)
        for z in(-.62,.62):m.tige([(X(1.75,0)+q*.05,1.74,z-.32),(X(1.75,0)+q*.05,1.74,z+.32)],.018,A,6)
        m.boite((q*(LG-.06),.92,0),(.18,.34,2.55),.07,NM,2);tampons(m,q*(LG-.02),q);m.boite((q*(LG-.08),.66,0),(.12,.24,2.2),.05,NM,1)
        panto(m,q*5.6,3.60,.95,q<0);bogie(m,q*5.35,[-1.61,0,1.61],.57,'#59616a',NM,1)
    m.boite((0,3.66,0),(7.0,.12,1.7),.05,TO,2)
    for x in(-2.6,-.9,.9,2.6):m.boite((x,3.75,0),(1.4,.12,1.2),.05,AF,2)
    m.tige([(4.7,3.80,.60),(-4.7,3.80,.60)],.022,'#b9743c',6)
    for x in(-4.2,-1.4,1.4,4.2):m.tour((x,3.62,.60),'y',[(0,.05),(.05,.08),(.10,.05),(.16,.04)],IS,10)
    return m
if __name__=='__main__':enregistre(faire(),sys.argv[1],20.19)
