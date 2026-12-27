# morceaux communs des locomotives electriques : bogies, pantographes, tampons, vitres collees a la caisse
import numpy as np,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from forme import M
N='#2a2e33';NM='#3a3f45';A='#b3b9bd';AF='#7d848a';VI='#86bdd4';L='#d8b04a';PH='#fff1b8';RO='#d8402f';IS='#8a4b32'
def tampons(m,x,q,y=1.05,z=.875,c=N,r=.235):
    pr=[(0,.16),(.05,.16),(.07,.10),(.22,.09),(.24,.07),(.40,.07),(.42,r-.025),(.45,r),(.52,r),(.55,r-.035)]
    for s in(1,-1):m.tour((x,y,s*z),'x',[(q*a,b) for a,b in pr][::q],c,20)
    m.tige([(x,y-.06,0),(x+q*.22,y-.06,0),(x+q*.30,y-.14,0),(x+q*.26,y-.34,0),(x+q*.16,y-.38,0)],.045,AF,8)
    for s in(1,-1):m.tige([(x,y-.04,s*.34),(x+q*.16,y-.12,s*.34),(x+q*.18,y-.42,s*.34)],.03,N,6)
def bogie(m,c,axes,r,c_roue='#59616a',cadre=NM,style=0,k=24):
    lo=max(axes)-min(axes);demi=lo/2+r+.12
    for d in axes:
        for s in(1,-1):
            m.roue(c+d,s*.75,r,s,c_roue,rayons=0,k=k);m.boite((c+d,r,s*1.08),(.40,.40,.20),.08,AF,2);m.tour((c+d,r,s*1.18),'z',[(-.02,.12),(.03,.10)] if s>0 else [(-.03,.10),(.02,.12)],A,14)
            for e in(-.30,.30):m.tour((c+d+e,r+.06,s*1.10),'y',[(-.10,.075),(-.09,.09),(.20,.09),(.21,.075)],A if style else AF,12)
        m.tour((c+d,r,0),'z',[(-.75,.09),(.75,.09)],AF,8,(False,False))
    for s in(1,-1):
        Q=[(c-demi,r+.42),(c-demi,r+.20),(c-lo/2-.34,r+.22)]
        for i,d in enumerate(sorted(axes)):
            Q+=[(c+d-.30,r+.26),(c+d+.30,r+.26)]
            if i<len(axes)-1:m_=(d+sorted(axes)[i+1])/2;Q+=[(c+m_-.18,r+.02),(c+m_+.18,r+.02)]
        Q+=[(c+lo/2+.34,r+.22),(c+demi,r+.20),(c+demi,r+.42)];m.plaque(Q,s*1.02,s*1.14,cadre,.025)
        for i in range(len(axes)-1):
            x=c+(sorted(axes)[i]+sorted(axes)[i+1])/2;m.boite((x,r-.02,s*1.13),(.46,.10,.10),.03,AF,1);m.boite((x,r+.09,s*1.13),(.34,.07,.10),.025,AF,1)
        for d in axes:m.boite((c+d-r-.10,r-.05,s*.76),(.10,.34,.13),.04,NM,1);m.boite((c+d+r+.10,r-.05,s*.76),(.10,.34,.13),.04,NM,1)
        for e in(-demi+.03,demi-.03):m.tige([(c+e,r+.3,s*1.0),(c+e,.14,s*.80)],.03,N,6)
    m.boite((c,r+.22,0),(lo+.5,.26,1.7),.08,NM,1)
def panto(m,x,y,haut=.95,leve=True,c='#3b4148',q=1):
    # losange a quatre pieds isolants, archet large
    for a in(-.75,.75):
        for s in(1,-1):m.tour((x+a,y,s*.52),'y',[(0,.05),(.03,.09),(.06,.05),(.09,.09),(.12,.05),(.15,.09),(.18,.05)],IS,10)
    for s in(1,-1):m.boite((x,y+.20,s*.52),(1.7,.06,.07),.02,c,1)
    for a in(-.75,.75):m.boite((x+a,y+.20,0),(.07,.06,1.1),.02,c,1)
    h=haut if leve else .16;ym=y+.22+h*.5;yt=y+.22+h
    for s in(1,-1):
        for a in(-1,1):m.tige([(x+a*.62,y+.22,s*.48),(x+a*(1.05 if leve else 1.28),ym,s*.46)],.028,c,6);m.tige([(x+a*(1.05 if leve else 1.28),ym,s*.46),(x+a*.10,yt,s*.40)],.022,c,6)
    for a in(-1,1):m.tige([(x+a*(1.05 if leve else 1.28),ym,-.46),(x+a*(1.05 if leve else 1.28),ym,.46)],.022,c,6)
    m.tige([(x+.62,y+.22,-.48),(x-(1.05 if leve else 1.28),ym,.46)],.012,c,5) if 0 else None
    for a in(-.14,.14):m.tige([(x+a,yt-.10,-.86),(x+a,yt+.04,-.66),(x+a,yt+.07,-.4),(x+a,yt+.07,.4),(x+a,yt+.04,.66),(x+a,yt-.10,.86)],.026,A,6)
    for z in(-.40,.40):m.tige([(x-.16,yt+.02,z),(x+.16,yt+.02,z)],.03,A,6)
class Caisse:
    # sections le long de x ; prof(x) -> tableau (11,2) : y, demi-largeur, du bas vers le haut ; zones de couleur par rang
    def __init__(s,m,xs,prof,coul):
        s.m,s.prof=m,prof;S=[]
        for x in xs:
            p=prof(x);p=np.c_[p,np.full(len(p),x)] if p.shape[1]==2 else p
            S.append(np.r_[p[:,[2,0,1]],p[::-1][:,[2,0,1]]*[1,1,-1]])
        S=np.array(S);n,k=S.shape[:2];r=k//2;P=S.reshape(-1,3);i,j=np.meshgrid(np.arange(n-1),np.arange(k),indexing='ij');i,j=i.ravel(),j.ravel();z=np.where(j<r-1,j,np.where(j==r-1,r-1,2*r-2-j));z[j==k-1]=r
        for g in range(r+1):
            u=z==g;a=i[u]*k+j[u];b=i[u]*k+(j[u]+1)%k;d=(i[u]+1)*k+j[u];e=(i[u]+1)*k+(j[u]+1)%k;c=coul[g] if g<len(coul) else N;m.add(P,np.r_[np.c_[a,b,e],np.c_[a,e,d]],c)
        for q in(0,n-1):
            t=S[q]
            for a in range(r-1):m.add([t[a],t[a+1],t[k-2-a],t[k-1-a]],[(0,1,2),(0,2,3)],coul[a])
    def la(s,x,y):p=s.prof(x);return np.interp(y,p[:,0],p[:,1])
    def nappe(s,c_,x0,x1,y0,y1,d,c,K=18,r=.35):
        G=[(x,y,c_*(s.la(x,y)+d)) for x,y in [((x0+x1)/2+(x1-x0)/2*np.sign(np.cos(w))*abs(np.cos(w))**r,(y0+y1)/2+(y1-y0)/2*np.sign(np.sin(w))*abs(np.sin(w))**r) for w in np.linspace(0,2*np.pi,K,endpoint=False)]];x,y=(x0+x1)/2,(y0+y1)/2;G.append((x,y,c_*(s.la(x,y)+d+.004)));s.m.add(G,[(z,(z+1)%K,K) for z in range(K)],c)
    def vitre(s,c_,x0,x1,y0,y1,c=VI,cadre=A,e=.04,r=.35):s.nappe(c_,x0-e,x1+e,y0-e,y1+e,.012,cadre,r=r);s.nappe(c_,x0,x1,y0,y1,.024,c,r=r)
    def trait(s,c_,L_,r=.012,c=N):s.m.tige([(x,y,c_*(s.la(x,y)+.006)) for x,y in L_],r,c,5)
    def porte(s,c_,x,l=.34,y0=.95,y1=2.95,v=(2.1,2.7)):
        for p in(x-l,x+l):s.trait(c_,[(p,y) for y in np.linspace(y0,y1,7)])
        for y in(y0,y1):s.trait(c_,[(x-l,y),(x,y),(x+l,y)])
        if v:s.vitre(c_,x-l*.6,x+l*.6,v[0],v[1],e=.025)
        for p in(x-l-.09,x+l+.09):z=c_*(s.la(p,1.6)+.05);s.m.tige([(p,1.15,z),(p,2.35,z)],.017,A,6)
        for p in(x-l*.7,x+l*.7):s.m.tige([(p,.90,c_*1.36),(p,.42,c_*1.36)],.02,N,6)
        for y in(.72,.42):s.m.boite((x,y,c_*1.36),(l*1.7,.045,.22),.015,NM,1)
def face(m,q,X,P,c,d=.0):# polygone sur une face : X(y,z) donne x ; P liste (y,z)
    G=[(X(y,z)+q*d,y,z) for y,z in P];y,z=np.mean(P,0);G.append((X(y,z)+q*(d+.003),y,z));K=len(P);m.add(G,[(a,(a+1)%K,K) for a in range(K)],c)
def ovale(y0,y1,z0,z1,K=18,r=.35):return [((y0+y1)/2+(y1-y0)/2*np.sign(np.sin(w))*abs(np.sin(w))**r,(z0+z1)/2+(z1-z0)/2*np.sign(np.cos(w))*abs(np.cos(w))**r) for w in np.linspace(0,2*np.pi,K,endpoint=False)]
def phare(m,x,y,z,q,r=.13,c=PH,cadre=A,e=.05):
    m.tour((x,y,z),'x',([(-.03*q,r+.015),(e*q*.8,r+.02),(e*q,r)] )[::q],cadre,18);m.tour((x+q*e,y,z),'x',[(-.01*q,r-.01),(.02*q,r*.55)][::q],c,16)
def enregistre(m,f,L_):
    P,C,I=m.fin();print('triangles',m.tri(),'long',np.ptp(P[:,0]).round(2),'haut',P[:,1].max().round(2),'large',np.ptp(P[:,2]).round(2));P[:,0]*=L_/np.ptp(P[:,0]);np.savez(f,P=P,C=C,I=I)
