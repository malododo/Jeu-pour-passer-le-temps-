# TGV Sud-Est (motrice 22,1 m, 2,81 m de large) et TGV Duplex (motrice 22,15 m, remorque 21,85 m, haut 4,32 m). Rame de 200,19 m, bogies entre les voitures
from elec import *
from scipy.interpolate import PchipInterpolator as PI
def sections(LM,nez,haut,larg,bas=.52,coins=(.30,.42),pas=None):
    # d : distance depuis la pointe
    H=PI(*nez['h']);W=PI(*nez['w']);B=PI(*nez['b']);dm=nez['h'][0][-1]
    def sec(d):
        e=min(d,dm);h=float(H(e))*1.;w=float(W(e));b=float(B(e));f=[(0,.80),(.035,.93),(.10,.985),(.20,1.),(.34,1.),(.42,1.),(.50,1.),(.58,1.),(.66,.99),(.76,.955),(.86,.87),(.94,.70),(.985,.44),(1.,.14)]
        k=np.clip(e/dm,0,1);return np.array([(b+(h-b)*y,w*(z*(k)+(1-k)*np.sqrt(max(0,1-(abs(y-.42)/.62)**2.4)) if y>.42 else w*z)) if not isinstance(z,tuple) else z for y,z in f])[:, :2] if 0 else np.array([(b+(h-b)*y,w*z) for y,z in f])
    return sec
PAL={'se':('#e0622a','#5b6167','#eeebe2','#4a5056','#4a5056'),'atl':('#dfe2e3','#2c4f8f','#f2f1ec','#c3c9cd','#8b9399'),'res':('#d3d8db','#2c4f8f','#2c4f8f','#aeb6bc','#2c4f8f')}   # flancs, bandeau, filet, toit, bas
def motrice(style):
    m=M();LM=11.05
    if style in PAL:
        OR,GR,BL,TO,BA=PAL[style];NZ='#22262b';haut=3.95
        nez={'h':([0,.10,.35,.8,1.5,2.4,3.4,4.6,6.0],[1.42,1.68,1.95,2.22,2.62,3.16,3.62,3.88,haut]),'w':([0,.10,.35,.8,1.5,2.4,3.6,5,6],[.42,.66,.90,1.08,1.23,1.33,1.39,1.405,1.405]),'b':([0,.3,.9,2,6],[.86,.66,.55,.50,.50])}
        coul=[BA,OR,OR,OR,OR,BL,GR,BL,OR,OR,OR,TO,TO,TO]
    else:
        BC='#d9dde0';BU='#2c4f8f';TO='#aab0b6';NZ='#22262b';GR='#7f868d';haut=4.12
        nez={'h':([0,.06,.25,.7,1.5,2.6,3.8,5.0,6.4],[1.36,1.62,1.92,2.24,2.72,3.32,3.80,4.03,haut]),'w':([0,.06,.25,.7,1.5,2.6,3.8,5,6.4],[.46,.74,1.00,1.19,1.32,1.40,1.44,1.448,1.448]),'b':([0,.3,.9,2,6.4],[.80,.60,.50,.46,.46])}
        coul=[GR,BC,BC,BC,BC,BU,BU,BU,BC,BC,BC,TO,TO,TO]
    sec=sections(LM,nez,haut,1.4)
    ds=np.r_[0,.02,.05,.10,.18,.30,.46,.66,.9,1.2,1.55,1.95,2.4,2.9,3.4,4.0,4.6,5.3,6.2,np.linspace(7.5,21.2,8),21.75,21.95,22.05]
    def prof(x):
        d=LM-x;p=sec(max(0,d));
        if d>21.6:p=p*[1,1-.05*((d-21.6)/.45)**2]
        return p
    c=Caisse(m,LM-ds[::-1],prof,coul)
    # le bandeau descend avec le nez : rien d'autre a faire, les rangs suivent la forme
    def dessus(d,w):
        t=sec(d);z=abs(w)*t[8,1];return (LM-d,np.interp(z,t[::-1,1],t[::-1,0]),np.sign(w)*z)
    def nappe_haut(d0,d1,w0,w1,h_,co,nx=9,nw=9,f=None):
        G=[]
        for i,d in enumerate(np.linspace(d0,d1,nx)):
            for w in np.linspace(w0,w1,nw):
                k=1 if f is None else f(i/(nx-1));p=dessus(d,w*k);t=sec(d);G.append((p[0]+h_*.55,p[1]+h_*.8,p[2]*(1+h_*.25)))
        m.add(G,[t for i in range(nx-1) for j in range(nw-1) for t in((i*nw+j,i*nw+j+1,(i+1)*nw+j+1),(i*nw+j,(i+1)*nw+j+1,(i+1)*nw+j))],co)
    if style in PAL:
        nappe_haut(1.35,3.02,-.80,.80,.026,NZ,nx=13,nw=15,f=lambda t:.92+.08*np.sin(np.pi*min(1,t+.2)))
        nappe_haut(1.48,2.86,-.70,-.03,.046,VI,nx=13,nw=9);nappe_haut(1.48,2.86,.03,.70,.046,VI,nx=13,nw=9)
        # bloc de phares sous le pare-brise
        nappe_haut(.62,1.18,-.62,.62,.026,NZ,nx=7,nw=13);P=[(.88,z) for z in(-.45,-.22,.22,.45)]
        for d,w in P:p=dessus(d,w);m.tour((p[0]-.02,p[1]+.0,p[2]),'x',[(-.05,.085),(.05,.09),(.08,.06)],A,14);m.tour((p[0]+.05,p[1]+.01,p[2]),'x',[(-.01,.07),(.03,.03)],PH if abs(w)>.3 else RO,12)
        for s in(1,-1):
            for x in(LM-3.55,):c.vitre(s,x-.42,x+.34,2.42,2.90,r=.3,cadre=NZ)
            c.porte(s,LM-4.75,.31,.85,2.98,(2.40,2.86))
            for x in np.linspace(-9.4,2.6,8):
                c.nappe(s,x-.60,x+.60,2.98,3.40,.012,NZ,r=.15)
                for y in np.arange(3.04,3.38,.075):m.boite((x,y,s*(c.la(x,y)+.018)),(1.10,.022,.03),.008,AF,1)
            c.nappe(s,-.62,.62,1.20,1.55,.014,BL,r=.12)
        BO=[7.55,-6.45]
    else:
        nappe_haut(1.55,3.55,-.80,.80,.030,NZ,nx=15,nw=17,f=lambda t:.84+.16*np.sin(np.pi*min(1,t+.12)))
        nappe_haut(1.68,3.40,-.72,.72,.052,VI,nx=15,nw=17,f=lambda t:.84+.16*np.sin(np.pi*min(1,t+.12)))
        m.tige([dessus(1.75,.05),dessus(2.25,.12)],.018,N,5);p=dessus(1.8,.02);m.tige([(p[0]+.03,p[1]+.05,p[2]),tuple(np.array(dessus(2.7,.30))+[.03,.06,0])],.014,N,5)
        for s in(1,-1):
            nappe_haut(.40,1.05,s*.44,s*.80,.030,NZ,nx=7,nw=7,f=lambda t:.86+.16*t)
            for d,w,r_,co in((.60,.60,.085,PH),(.84,.70,.075,PH),(.50,.48,.05,RO)):p=dessus(d,s*w);m.tour((p[0]+.01,p[1]+.02,p[2]),'x',[(-.04,r_),(.06,r_),(.085,r_*.5)],co,14)
            c.vitre(s,LM-4.72,LM-4.02,2.52,3.02,r=.3,cadre=NZ);c.porte(s,LM-5.75,.31,.80,3.05,(2.46,2.94))
            for x in(-7.6,-5.2,-2.8,-.4):c.nappe(s,x-.95,x+.95,2.86,3.36,.012,GR,r=.15);[m.boite((x,y,s*(c.la(x,y)+.018)),(1.78,.022,.03),.008,NZ,1) for y in np.arange(2.94,3.34,.08)]
            c.nappe(s,-.62,.62,1.12,1.42,.014,BC if 0 else '#f2f1ec',r=.12)
        BO=[7.45,-6.55]
    # attelage sous le nez, chasse-obstacles
    m.boite((LM-1.25,.48,0),(1.5,.36,1.75),.15,NM,3);m.tour((LM-.02,1.02,0),'x',[(-.10,.16),(.02,.15),(.05,.10)],NZ,16)
    for q in BO:bogie(m,q,[-1.5,1.5],.46,'#59616a',NM,1)
    for s in(1,-1):m.boite((.5,.62,s*1.20),(8.6,.42,.30),.12,NM,2)
    # toit : capot des pantographes, ligne haute tension
    m.boite((-7.6,haut-.03,0),(4.6,.10,1.5),.05,TO,2);panto(m,-7.6,haut-.02,.70 if style=='dx' else .85,True)
    m.boite((-1.2,haut+.0,0),(6.0,.16,1.5),.07,TO,3)
    for x in(-3.2,-1.2,.8):m.boite((x,haut+.09,0),(1.4,.05,1.1),.02,NM,1)
    m.tige([(-10.6,haut+.16,.45),(-5.2,haut+.16,.45)],.022,'#b9743c',6)
    for x in(-10.4,-5.4):m.tour((x,haut-.02,.45),'y',[(0,.05),(.05,.08),(.10,.05),(.18,.04)],IS,10)
    return m,LM
def remorque(style,L=21.8,arriere=True):
    m=M();h=L/2
    if style in PAL:
        OR,GR,BL,TO,BA=PAL[style];haut=3.42;w=1.452;coul=[BA,OR,OR,OR,OR,BL,GR,GR,BL,OR,OR,TO,TO,TO];F=[(0,.80),(.035,.93),(.10,.985),(.20,1.),(.34,1.),(.44,1.),(.47,1.),(.62,1.),(.80,1.),(.83,1.),(.88,.95),(.94,.78),(.985,.46),(1.,.14)]
    else:
        BC='#d9dde0';BU='#2c4f8f';TO='#aab0b6';GR='#7f868d';haut=4.32;w=1.448;coul=[GR,BC,BC,BC,BC,BU,BU,BU,BC,BC,BC,TO,TO,TO];F=[(0,.80),(.03,.93),(.08,.985),(.14,1.),(.36,1.),(.42,1.),(.46,1.),(.50,1.),(.56,1.),(.80,1.),(.87,.95),(.94,.78),(.985,.46),(1.,.14)]
    b=.50 if style in PAL else .30
    def prof(x):
        p=np.array([(b+(haut-b)*y,w*z) for y,z in F]);e=np.clip((h-abs(x))/.25,0,1);return p*[1,1-.05*(1-e)**2]
    c=Caisse(m,np.r_[-h,-h+.05,-h+.12,-h+.25,np.linspace(-h+1,h-1,9),h-.25,h-.12,h-.05,h],prof,coul)
    for s in(1,-1):
        X=np.linspace(-h+2.6,h-1.6,10)
        if style in PAL:
            c.nappe(s,-h+1.95,h-.95,1.93,2.62,.010,'#22262b',K=26,r=.08)
            for x in X:c.vitre(s,x-.78,x+.78,1.98,2.57,r=.22,cadre='#22262b',e=.01)
            c.porte(s,-h+1.1,.36,.60,2.75,(1.98,2.55))
        else:
            c.nappe(s,-h+3.3,h-3.3,.98,1.52,.010,'#22262b',K=26,r=.08);c.nappe(s,-h+.7,h-.7,2.86,3.44,.010,'#22262b',K=26,r=.08)
            for x in np.linspace(-h+4.2,h-4.2,7):c.vitre(s,x-.80,x+.80,1.02,1.48,r=.22,cadre='#22262b',e=.01)
            for x in np.linspace(-h+1.7,h-1.7,9):c.vitre(s,x-.86,x+.86,2.91,3.39,r=.22,cadre='#22262b',e=.01)
            c.porte(s,-h+2.6,.40,.42,2.45,(1.35,2.05))
        m.boite((0,.44 if style in PAL else .30,s*1.2),(L-6.5,.36 if style in PAL else .20,.34),.09,NM,2)
    # soufflet et bogie partage
    m.boite((h+.18,(haut+b)/2,0),(.42,haut-b-.35,2.3),.12,'#22262b',2);bogie(m,h+.18,[-1.5,1.5],.46,'#59616a',NM,1);m.boite((h+.18,.62,0),(3.6,.3,1.6),.1,NM,1)
    bogie(m,-h+3.0 if arriere else -h-.2,[-1.5,1.5],.46,'#59616a',NM,1) if arriere else None
    for x in np.linspace(-h+3,h-3,4):m.boite((x,haut-.02,0),(1.6,.09,1.1),.04,TO,2)
    return m
def rame(style):
    a,LM=motrice(style);L=21.8 if style in PAL else 21.845;b=remorque(style,L);P,C,I=a.fin();n=len(P);p,q,i=b.fin();h=L/2
    # la remorque suit la motrice, retournee : son bogie d'extremite est sous la motrice cote attelage
    x0=P[P[:,1]>1.2][:,0].min();p=p*[-1,1,-1];p[:,0]+=x0-.35-h
    print('motrice',a.tri(),'tri, long',np.ptp(P[:,0]).round(2),'large',(2*np.abs(P[:,2]).max()).round(2),'remorque',b.tri());return np.r_[P,p],np.r_[C,q],np.r_[I,i+n],(P,C,I)
if __name__=='__main__':
    P,C,I,(p,c,i)=rame(sys.argv[2]);np.savez(sys.argv[1],P=P,C=C,I=I);np.savez(sys.argv[1].replace('.npz','-m.npz'),P=p,C=c,I=i)
