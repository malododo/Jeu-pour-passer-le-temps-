# Turbotrain RTG (1973), rame de cinq voitures, 128,90 m (Wikipedia). Longueur des voitures extremes : 26,2 m, estimee depuis le total
from elec import *
from scipy.interpolate import PchipInterpolator as PI
OR='#e2702d';GC='#d3d2ca';GR='#565c62';TO='#c3c4be';NZ='#22262b';BR='#7d3a24'
def rang(b,h,w,F=((0,.82),(.035,.94),(.10,.99),(.18,1.),(.36,1.),(.40,1.),(.44,1.),(.47,1.),(.72,1.),(.76,.995),(.82,.965),(.91,.80),(.975,.48),(1.,.15))):return np.array([(b+(h-b)*y,w*z) for y,z in F])
COUL=[GR,GC,GC,GC,OR,OR,OR,GR,OR,GC,TO,TO,TO,TO]
def motrice():
    m=M();LM=13.1
    H=PI([0,.05,.18,.45,.9,1.4,2.0,2.8,3.8],[1.55,1.80,2.02,2.28,2.78,3.22,3.50,3.62,3.66]);W=PI([0,.05,.18,.45,.9,1.6,2.8,3.8],[.80,1.0,1.17,1.28,1.36,1.41,1.43,1.435]);B=PI([0,.2,.6,1.5,3.8],[.80,.62,.55,.52,.52])
    def sec(d):e=np.clip(d,0,3.8);return rang(float(B(e)),float(H(e)),float(W(e)))
    def prof(x):
        d=LM-x;p=sec(d);e=np.clip((26.2-d)/.25,0,1);return p*[1,1-.05*(1-e)**2]
    ds=np.r_[0,.02,.06,.12,.22,.36,.55,.8,1.05,1.35,1.7,2.1,2.6,3.2,3.8,np.linspace(5,25,11),25.8,26.05,26.15,26.2];c=Caisse(m,LM-ds[::-1],prof,COUL)
    def dessus(d,w):t=sec(d);z=abs(w)*t[8,1];return (LM-d,np.interp(z,t[::-1,1],t[::-1,0]),np.sign(w)*z)
    def nappe(d0,d1,w0,w1,h_,co,nx=11,nw=13,f=None):
        G=[]
        for i,d in enumerate(np.linspace(d0,d1,nx)):
            for w in np.linspace(w0,w1,nw):p=dessus(d,w*(1 if f is None else f(i/(nx-1))));G.append((p[0]+h_*.8,p[1]+h_*.6,p[2]*(1+h_*.25)))
        m.add(G,[t for i in range(nx-1) for j in range(nw-1) for t in((i*nw+j,i*nw+j+1,(i+1)*nw+j+1),(i*nw+j,(i+1)*nw+j+1,(i+1)*nw+j))],co)
    # large pare-brise bombe en deux glaces
    nappe(.47,1.52,-.90,.90,.026,NZ);nappe(.54,1.43,-.84,-.03,.046,VI);nappe(.54,1.43,.03,.84,.046,VI)
    for s in(1,-1):p=np.array(dessus(.56,s*.45));q=np.array(dessus(1.15,s*.62));m.tige([p+[.06,.05,0],q+[.06,.05,0]],.013,N,5)
    # phares sous le pare-brise, dans un bandeau sombre
    nappe(.13,.36,-.88,.88,.022,NZ,nx=5)
    for s in(1,-1):
        for w,r_,co in((.74,.12,PH),(.50,.12,PH),(.27,.07,RO)):p=dessus(.24,s*w);m.tour((p[0]-.02,p[1]-.02,p[2]),'x',[(-.06,r_+.02),(.07,r_+.02),(.09,r_)],A,16);m.tour((p[0]+.07,p[1]-.02,p[2]),'x',[(-.01,r_-.01),(.04,r_*.5)],co,14)
        c.vitre(s,LM-2.95,LM-2.15,2.12,2.76,r=.3,cadre=NZ);c.porte(s,LM-3.75,.34,.70,2.86,(2.12,2.72))
        # prises d'air des turbines
        for x in(6.9,5.3):
            c.nappe(s,x-.66,x+.66,2.02,2.80,.012,NZ,r=.15)
            for y in np.arange(2.10,2.77,.085):m.boite((x,y,s*(c.la(x,y)+.018)),(1.20,.028,.03),.009,A,1)
        c.nappe(s,-11.4,3.3,1.98,2.70,.010,NZ,K=26,r=.07)
        for x in np.linspace(-10.5,2.4,8):c.vitre(s,x-.80,x+.80,2.03,2.65,r=.22,cadre=NZ,e=.01)
        c.porte(s,-12.15,.36,.70,2.80,(2.05,2.66))
        m.boite((0,.52,s*1.15),(13.5,.34,.42),.12,NM,2)
    m.boite((LM-1.0,.52,0),(1.2,.34,1.9),.14,NM,3);m.tour((LM-.0,1.0,0),'x',[(-.12,.17),(.05,.16),(.08,.10)],NZ,16)
    for s in(1,-1):m.tour((LM-.06,1.02,s*.80),'x',[(-.10,.08),(.10,.075),(.12,.17),(.16,.18),(.19,.15)],NZ,16)
    # turbines : gros capot, entrees d'air et tuyeres rondes sur le toit
    m.boite((6.1,3.70,0),(4.4,.26,1.7),.11,TO,3)
    for x in(4.9,6.1,7.3):m.tour((x,3.82,0),'y',[(0,.46),(.06,.46),(.08,.42)],GR,24);[m.boite((x,3.91,0),(.84,.02,.05) if a else (.05,.02,.84),.008,NZ,1) for a in(0,1)]
    for z in(-.45,.45):m.tour((3.2,3.60,z),'y',[(0,.24),(.30,.24),(.34,.27),(.40,.27),(.40,.20),(.10,.19)],BR,20,(False,True))
    for x in np.linspace(-10.5,1.2,6):m.boite((x,3.66,0),(1.3,.10,1.0),.04,TO,2)
    for q in(9.0,-9.6):bogie(m,q,[-1.3,1.3],.45,'#59616a',NM,1)
    return m
def voiture():
    m=M();h=12.65;prof=lambda x:rang(.52,3.66,1.435)*[1,1-.05*(1-np.clip((h-abs(x))/.25,0,1))**2];c=Caisse(m,np.r_[-h,-h+.05,-h+.15,-h+.25,np.linspace(-h+1,h-1,9),h-.25,h-.15,h-.05,h],prof,COUL)
    for s in(1,-1):
        c.nappe(s,-h+1.5,h-1.5,1.98,2.70,.010,NZ,K=26,r=.07)
        for x in np.linspace(-h+2.5,h-2.5,12):c.vitre(s,x-.80,x+.80,2.03,2.65,r=.22,cadre=NZ,e=.01)
        for x in(-h+.85,h-.85):c.porte(s,x,.36,.70,2.80,(2.05,2.66))
        m.boite((0,.52,s*1.15),(13.5,.34,.42),.12,NM,2)
    for e in(1,-1):m.boite((e*(h+.10),2.1,0),(.30,2.7,1.9),.1,NZ,2);bogie(m,e*9.0,[-1.3,1.3],.45,'#59616a',NM,1)
    for x in np.linspace(-9.5,9.5,7):m.boite((x,3.66,0),(1.3,.10,1.0),.04,TO,2)
    return m
if __name__=='__main__':
    a,b=motrice(),voiture();P,C,I=a.fin();p,q,i=b.fin();print('motrice',a.tri(),np.ptp(P[:,0]).round(2),'voiture',b.tri());np.savez(sys.argv[1].replace('.npz','-m.npz'),P=P,C=C,I=I);p=p+[-13.1-.45-12.65,0,0];np.savez(sys.argv[1],P=np.r_[P,p],C=np.r_[C,q],I=np.r_[I,i+len(P)])
