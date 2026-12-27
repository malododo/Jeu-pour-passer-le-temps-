# Les sons du jeu d'origine, fabriques avec les memes notes. sons.py sortie
import numpy as np,wave,sys
O=sys.argv[1];R=22050;rg=np.random.default_rng(7)
def ton(f,d,t,v,a=0,f2=None,at=.03):
    n=int(d*R);x=np.arange(n)/R;fr=f*((f2/f)**(x/d)) if f2 else np.full(n,float(f));p=np.cumsum(fr)/R
    s={'sine':lambda:np.sin(2*np.pi*p),'triangle':lambda:2*np.abs(2*((p+.25)%1)-1)-1,'square':lambda:sum(np.sin(2*np.pi*p*k)/k for k in(1,3,5,7))*1.27,'sawtooth':lambda:sum(np.sin(2*np.pi*p*k)/k for k in range(1,9))*.64}[t]()
    up=min(at,d*.3);e=np.where(x<up,x/up*v,v*(1e-4/v)**((x-up)/(d-up)));return(a,s*e)
def bruit(n):
    q=0;o=np.empty(n);w=rg.uniform(-1,1,n)
    for i in range(n):q=.96*q+.04*w[i];o[i]=q
    return o*5
def passe(x,f0,f1,typ='bp'):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/R);H=np.exp(-((np.log(np.maximum(f,1)/f0))/f1)**2) if typ=='bp' else 1/np.sqrt(1+(f/f0)**6);return np.fft.irfft(X*H,len(x))
def souffle(d,v,f,a=0):
    n=int(d*R);x=np.arange(n)/R;b=passe(bruit(n),f*1.4,.9)*2.5;e=np.where(x<d*.45,x/(d*.45),1-(x-d*.45)/(d*.55));return(a,b*e*v)
def mix(L,gain=1):
    n=max(int(a*R)+len(s) for a,s in L)+200;o=np.zeros(n)
    for a,s in L:i=int(a*R);o[i:i+len(s)]+=s
    return o
def ecrit(k,o,crete=.8):
    o=o/max(1e-9,np.abs(o).max())*crete
    with wave.open(O+'/'+k+'.wav','wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(R);w.writeframes((o*32767).astype('<i2').tobytes())
T='triangle';Q='square';S='sine';W='sawtooth'
B={'click':[ton(880,.06,T,.05,at=.015)],'build':[ton(180,.12,Q,.05,0,90),ton(120,.15,Q,.04,.08,70)],'cash':[ton(1320,.08,T,.04),ton(1760,.12,T,.04,.06)],
'win':[ton(f,.22,T,.06,i*.1) for i,f in enumerate((523,659,784,1046))],'event':[ton(440,.2,S,.06),ton(554,.3,S,.05,.15)],'level':[ton(f,.28,T,.07,i*.09) for i,f in enumerate((392,523,659,784,1046,1318))],
'fanfare':[q for f,a in((392,0),(523,.18),(659,.36),(784,.54),(659,.78),(784,.92),(1046,1.1)) for q in(ton(f,.26,Q,.018,a),ton(f/2,.26,T,.04,a))]+[souffle(.09,.04,180,i*.18) for i in range(8)],
'oiseau':[ton(2700,.07,S,.018,i*.11,2700*(1.2+.07*i)) for i in range(4)],'oiseau2':[ton(3300,.07,S,.018,i*.13,3300*(1.4-.08*i)) for i in range(3)],'cloche':[q for i in range(3) for q in(ton(520,1.6,S,.022,i*.9,518),ton(1307,.9,S,.009,i*.9))],
'mouette':[ton(1500,.22,T,.013,i*.28,900) for i in range(3)],'sabots':[ton(420 if i&1 else 520,.045,Q,.012,i*.16,180) for i in range(8)],'klaxon':[ton(349,.22,W,.009),ton(440,.22,W,.008)],'trompe':[ton(300,.28,Q,.01,0,240)],
'sirene':[ton(435 if i&1 else 580,.42,Q,.007,i*.45) for i in range(4)],'sonnaille':[ton(900+130*((i*7)%4),.25,T,.01,i*.23) for i in range(5)],'annonce':[ton(f,.45,S,.02,i*.26) for i,f in enumerate((659,784,988))],
'vapeur':[ton(740,.8,W,.014,0,700),ton(932,.8,W,.012,0,880),souffle(.9,.05,900)],'tram':[ton(1500,.7,W,.004,0,1900),ton(880,.12,T,.02,.1),ton(880,.12,T,.02,.3)],'diesel':[ton(311,.6,W,.012),ton(370,.6,W,.01)],'tgv':[souffle(1.8,.09,700)]}
for k,L in B.items():ecrit(k,mix(L))
for k,f,q,t in(('n_vent',420,.8,'bp'),('n_mer',620,1,'bas'),('n_ville',240,1,'bas'),('n_foule',760,.45,'bp')):
    n=R*4;m=R//2;x=passe(bruit(n+m),f,q,t);r=np.linspace(0,1,m);x[:m]=x[:m]*np.sqrt(r)+x[n:n+m]*np.sqrt(1-r);ecrit(k,x[:n],.6)

# moteurs : une seconde qui boucle, faite d'explosions regulieres ; le jeu change la hauteur avec le regime
def moteur(k,cyl,grave,mord,souf,irr):
    x=np.arange(R)/R;o=np.zeros(R)
    for i in range(cyl):
        t0=(i+rg.uniform(-irr,irr))/cyl;am=1-.25*((i%4)==1)-.12*((i%2)==1);u=(x-t0)%1
        o+=am*np.exp(-u*cyl*1.6)*(np.sin(2*np.pi*grave*u)+mord*np.sin(2*np.pi*grave*2.03*u+.6)+mord*.5*np.sin(2*np.pi*grave*3.9*u))*np.minimum(1,u*900)
    b=passe(bruit(R*2),900,.7)[:R];m=R//8;r=np.linspace(0,1,m);b2=passe(bruit(R*2),900,.7);b=b2[:R].copy();b[:m]=b2[:m]*r+b2[R:R+m]*(1-r)
    o=o/np.abs(o).max()+souf*b/np.abs(b).max();o=np.fft.irfft(np.fft.rfft(o)/np.sqrt(1+(np.fft.rfftfreq(R,1/R)/1500)**4),R);ecrit(k,o-o.mean(),.7)
moteur('m_ancien',11,92,.35,.10,.10);moteur('m_petit',26,104,.5,.10,.03);moteur('m_sport',40,120,.8,.08,.02);moteur('m_lourd',17,62,.7,.18,.05)
n=R*2;m=R//2;x=passe(bruit(n+m),300,.8);r=np.linspace(0,1,m);x[:m]=x[:m]*np.sqrt(r)+x[n:n+m]*np.sqrt(1-r);ecrit('n_roule',x[:n],.6)

# pluie, cigales, tonnerre et gros bourdon de cathedrale
n=R*4;m=R//2
def noue(x):r=np.linspace(0,1,m);x=x.copy();x[:m]=x[:m]*np.sqrt(r)+x[n:n+m]*np.sqrt(1-r);return x[:n]
g=passe(rg.normal(0,1,n+m),3200,.8);go=np.zeros(n+m)
for i in rg.integers(0,n+m-400,900):go[i:i+400]+=rg.uniform(.3,1)*np.exp(-np.arange(400)/60)*np.sin(np.arange(400)*rg.uniform(.35,.8))
ecrit('n_pluie',noue(g/np.abs(g).max()+.35*go/np.abs(go).max()),.5)
x=np.arange(n+m)/R;b=passe(rg.normal(0,1,n+m),4600,.10);tr=.5+.5*np.sign(np.sin(2*np.pi*88*x))*np.minimum(1,np.abs(np.sin(2*np.pi*88*x))*3);le=.55+.45*np.sin(2*np.pi*.5*x)**2;ecrit('n_cigale',noue(b/np.abs(b).max()*tr*le),.5)
k=int(R*3.2);x=np.arange(k)/R;b=passe(bruit(k),90,.8);e=np.minimum(1,x*14)*np.exp(-x*1.1)*(1+.6*np.sin(2*np.pi*2.3*x+1)*np.exp(-x));ecrit('tonnerre',b*e,.8)
k=int(R*3.6);x=np.arange(k)/R;o=sum(a*np.sin(2*np.pi*f*x)*np.exp(-x*d) for f,a,d in((110,1,.7),(220,.7,.9),(262,.55,1.1),(330,.4,1.3),(440,.35,1.8),(587,.2,2.6),(880,.12,3.6)))*np.minimum(1,x*300);ecrit('bourdon',o+np.r_[np.zeros(R*3//2),o[:k-R*3//2]]*.8,.7)
