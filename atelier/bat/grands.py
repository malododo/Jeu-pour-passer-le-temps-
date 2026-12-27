# grands.py : les grands batiments des villes : immeubles longs d'apres-guerre, ateliers et entrepots. Coins ronds et couleurs gaies, comme le reste
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from lieux_nice import *
import lieux_nice as ln
TON=[(h_('#f4efe2'),h_('#d9694f'),h_('#f0b64a')),(h_('#eef0ea'),h_('#4f8fb0'),h_('#9cc7d6')),(h_('#f6ead2'),h_('#5f9a72'),h_('#e8c65a')),(h_('#efe4d8'),h_('#b8604a'),h_('#8fa9b5')),(h_('#f7f1e6'),h_('#e08a3f'),h_('#5f86a8')),(h_('#e9e6dc'),h_('#7f6fa0'),h_('#e3a0a8'))]
def barre_(w,h,g,niv=1):
    """un immeuble long de 1960 : loggias de couleur, halls d'entree, cages d'escalier vitrees, toit plat avec ses edicules"""
    rg=np.random.default_rng(g);m=M();mu,c1,c2=TON[g%6];l=11.5;b=l/2;a=w/2;ne=int(round((h-1)/2.85));y0=3.1;he=(h-y0)/(ne-1);nc=max(2,int(round(w/14)));tr=w/nc
    ni.murs(m,a,b,-1.2,h,1.1,mu,(1.0,sombre(mu,.82)));F,D,A_,G=faces(m,a,b);v=g%3
    for c in range(nc):
        x=-a+(c+.5)*tr      # la cage d'escalier et son hall
        m.boite(x-1.15,x+1.15,3.0,h-.6,b-.02,b+.16,c1,.08)
        for e in range(1,ne):F.o[1]=y0+(e-1)*he+.7;F.o[0]=x;q=M();poly(q,arc(-.72,.72,0,he-1.0,0),.19,VERRE);F.pose(q);F.o[:2]=0
        galet(m,x-1.9,x+1.9,2.75,3.05,b,b+1.9,c1,.35);[m.barre((x+s*1.6,0,b+1.6),(x+s*1.6,2.8,b+1.6),.09,GRI,7) for s in(-1,1)];F.o[0]=x;q=M();poly(q,arc(-1.0,1.0,.05,2.5,0),.04,VERRE);cadre(q,arc(-1.0,1.0,.05,2.5,0),.14,0,.1,BLA);F.pose(q);F.o[0]=0
        n=max(1,int(round((tr/2-1.4)/3.1)));p=(tr/2-1.4)/n
        for s in(-1,1):
            for k in range(n):
                u=x+s*(1.3+(k+.5)*p);log=(k%2==0)
                for e in range(ne):
                    y=0 if e==0 else y0+(e-1)*he;F.o[0]=u;F.o[1]=y+.55
                    if e and log:
                        q=M();q.quad((-p*.42,-.3,.03),(p*.42,-.3,.03),(p*.42,he-1.0,.03),(-p*.42,he-1.0,.03),sombre(mu,.72),(0,0,1));poly(q,arc(-p*.36,p*.36,-.2,he-1.0,0),.06,VERRE);co=c1 if v==0 and (e+k)%2 else c2 if v==1 and e%2 else c2 if v==2 and k%4==0 else mu if v else c2
                        q.boite(-p*.46,p*.46,-.5,-.32,0,1.15,mu,.05);q.boite(-p*.46,p*.46,-.35,.55,1.02,1.15,co,.12);[q.boite(*sorted((z*p*.46,z*p*.42)),-.35,.55,0,1.1,co,.03) for z in(-1,1)];F.pose(q)
                    else:F.pose(fenetre(min(1.7,p*.6),1.35 if e else 1.2,None,BLA,0,1,0,niv=1))
                F.o[:2]=0
    na=int(w/3.0)
    for k in range(na):
        for e in range(ne):A_.o[0]=-a+(k+.5)*w/na;A_.o[1]=(0 if e==0 else y0+(e-1)*he)+.75;A_.pose(fenetre(1.5,1.3,None,BLA,0,1,0,niv=1))
    for K in(D,G):       # les pignons : une grande bande de couleur
        q=M();q.boite(-1.5,1.5,1.2,h-1.2,0,.09,c1,.3);[poly(q,arc(-.5,.5,y0+(e-1)*he+.7,1.3,0),.12,VERRE) for e in range(1,ne)];K.o[1]=0;K.pose(q)
    ni.terrasse(m,a-.05,b-.05,h,mu,rg,0,False)
    for c in range(nc):x=-a+(c+.5)*tr;galet(m,x-1.6,x+1.6,h,h+2.3,-1.7,1.5,mu,.5);m.tour(x+2.6,-1,[(.35,h),(.3,h+1.0),(.42,h+1.1),(.42,h+1.35),(0,h+1.5)],GRI,9)
    return m
MURS={'nor':(BRI,BLA),'idf':(h_('#c98a5f'),BLA),'cha':(BRI,CRE),'cen':(h_('#e8d6b4'),BRI),'rho':(h_('#e6b987'),CRE),'pro':(h_('#ecb98c'),CRE),'azu':(h_('#f0c49a'),BLA),'alp':(h_('#dccbb0'),BRI)}
def usine(reg,w,l,h,g):
    """atelier ou entrepot : 0 nefs rondes, 1 toits en dents de scie vitres, 2 grande halle voutee"""
    t=g%3;m=M();mu,en=MURS.get(reg,MURS['cen']);sud=reg in('pro','azu','rho');a,b=w/2,l/2;rg=np.random.default_rng(g);co=ni.TUI if sud and g%2 else ZIN;bo=[h_('#3f7f74'),h_('#3f6f96'),h_('#a8483a'),h_('#6b7f52')][g%4]
    ni.murs(m,a,b,-1.2,h,.55,mu,(.9,sombre(en,.88)));Fs=faces(m,a,b)
    for k,F in enumerate(Fs):
        L=w if k%2==0 else l;n=max(2,int(round(L/4.6)))
        for i in range(n):
            x=(i+.5)*L/n-L/2
            if k==0 and i%2==(n//2)%2:porteg(F,x,.05,2.7,min(3.7,h*.66),bo,en,.8);continue
            baie(F,x,h*.26,min(2.6,L/n*.62),h*.5,.7,en,VERRE,2,2)
        [m.boite(-.3,.3,0,.01,0,.01,mu,0) for _ in[]]
        for i in range(n+1):
            x=np.clip(i*L/n-L/2,-L/2+.5,L/2-.5);q=M();q.boite(-.26,.26,-1,h-.2,0,.2,en,.06);F.o[0],o0=F.o[0]+F.u[0]*x,F.o.copy();F.o[2]=o0[2]+F.u[2]*x;F.pose(q);F.o[:]=o0
    ni.bandeau(m,a,b,h-.3,.4,.28,en)
    if t==1:
        n=max(3,int(round(w/7)));d=(w-.8)/n
        for i in range(n):
            x0=-a+.4+i*d;x1=x0+d;U=np.linspace(0,1,7);T=[(x0+d*.16+(d*.84)*u,h+.1+2.5*np.cos(u*pi/2)**.8) for u in U]
            m.quad((x0,h+.1,-b+.4),(x0+d*.16,h+2.6,-b+.4),(x0+d*.16,h+2.6,b-.4),(x0,h+.1,b-.4),VR,(-1,.2,0));[m.barre((x0-.03,h+.1,z),(x0+d*.16-.03,h+2.6,z),.08,BLA,5) for z in np.linspace(-b+.5,b-.5,max(3,int(l/3)))]
            for (p,q_),(r,s) in zip(T[:-1],T[1:]):m.quad((p,q_,-b+.4),(r,s,-b+.4),(r,s,b-.4),(p,q_,b-.4),co,(q_-s,r-p,0))
            for z in(-b+.4,b-.4):m.add([(x0,h+.1,z)]+[(p,q_,z) for p,q_ in T],(0,0,np.sign(z)),mu,[[0,j+1,j+2] for j in range(6)])
            m.barre((x0+d*.16,h+2.62,-b+.3),(x0+d*.16,h+2.62,b-.3),.14,en,7)
    else:
        n=1 if t==2 or w<26 else 2 if w<38 else 3;d=w/n
        for i in range(n):
            c=-a+(i+.5)*d;r=d/2+.25;f=min(3.6,d*.2);A=np.linspace(0,pi,13);P_=[(c+r*np.cos(q),h+.05+f*np.sin(q)) for q in A]
            for j,((x0,y0),(x1,y1)) in enumerate(zip(P_[:-1],P_[1:])):m.quad((x0,y0,-b-.3),(x1,y1,-b-.3),(x1,y1,b+.3),(x0,y0,b+.3),VR if j in(5,6) else co,(np.cos((A[j]+A[j+1])/2)*f/r,np.sin((A[j]+A[j+1])/2),0))
            for z in(-b,b):m.add([(c,h,z)]+[(x,y,z) for x,y in P_],(0,0,np.sign(z)),mu,[[0,j+1,j+2] for j in range(12)]);[m.barre((x0,y0,z*1.02),(x1,y1,z*1.02),.17,en,6) for (x0,y0),(x1,y1) in zip(P_[:-1],P_[1:])];disque(m,c,h+f*.42,z+.05,f*.27,VERRE,en,12) if z>0 else None
            for z in np.arange(-b+3,b-2,5):m.barre((c-r*.26,h+f+.12,z),(c+r*.26,h+f+.12,z),.09,BLA,5)
    if g%4<2:      # la haute cheminee ronde
        x,z=a-2.6,-b+2.6;H=h+9+4*rg.random();m.tour(x,z,[(1.25,h-1),(1.2,h+.8),(.72,H-.9),(.95,H-.5),(.95,H),(.62,H),(.62,H-.5)],BRI,14);m.tour(x,z,[(.8,H-2.4),(.79,H-1.9)],BLA,14)
    return m
if __name__=='__main__':
    sys.path.insert(0,'/tmp');import r3,cv2;L=[barre_(42,22.2,0),barre_(54,27.8,1),barre_(48,22.2,2),usine('nor',34,20,7,0),usine('pro',30,22,7,1),usine('idf',40,18,6,2),usine('rho',24,20,9,3),usine('cen',28,24,7,5),barre_(46,27.8,5)];I_=[]
    for g in L:P,N,C,I=g.fin();C=C.copy();C[C[:,3]>.5]=(.96,.9,.78,1);print(len(I));I_.append(r3.rendu(P,C[:,:3]*255,I,.45,.30,620,460,N=N))
    cv2.imwrite(sys.argv[1],np.vstack([np.hstack(I_[i:i+3]) for i in(0,3,6)]))
