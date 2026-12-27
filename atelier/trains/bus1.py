# Premier groupe de bus (1911-1927) : De Dion-Bouton, Schneider H, Renault KX, Renault PN. Plate-forme arriere ouverte.
# PN : 8,19 m x 2,38 m (Wikipedia). Les trois autres longueurs sont estimees sur le PN et les places.
from elec import *
VERT='#2f5d45';VC='#3f7a5b';CREME='#efe3bd';BOIS='#9a6a3c';BOISF='#6d4727';TOIT='#d9d2bd';LA='#cfa64a';NO='#24282c';CH='#4a4f55';PNEU='#33373b'
B={
 'dedion':dict(L=7.10,W=2.20,H=2.95,yp=.98,cap=1.15,cab=1.20,pf=1.30,R=(.46,.52),empat=3.85,roue='bois',capot='dedion',nv=5,bas='#2f5d45',haut='#efe3bd',cabfer=False),
 'schneider':dict(L=7.60,W=2.25,H=2.98,yp=.94,cap=1.20,cab=1.20,pf=1.40,R=(.48,.52),empat=4.20,roue='fonte',capot='carre',nv=5,bas='#2f5d45',haut='#efe3bd',cabfer=False),
 'kx':dict(L=7.80,W=2.30,H=2.92,yp=.86,cap=1.45,cab=1.10,pf=1.40,R=(.47,.47),empat=4.50,roue='disque',capot='renault',nv=5,bas='#2f6b4c',haut='#f0e6c4',cabfer=False),
 'pn':dict(L=8.19,W=2.38,H=2.80,yp=.70,cap=1.55,cab=1.10,pf=1.45,R=(.46,.46),empat=4.90,roue='disque',capot='renault2',nv=6,bas='#2f6b4c',haut='#f0e6c4',cabfer=True)}
def roue(m,x,z,R,s,t,dbl=False):
    c={'bois':'#c9a35a','fonte':'#4f7a5f','disque':'#4f7a5f'}[t];e=.16
    if dbl:roue_pneu(m,x,z-s*.21,R,s,t)
    roue_pneu(m,x,z,R,s,t)
    if t in('bois','fonte'):
        n=10 if t=='bois' else 7;zz=z+s*.02
        for a in np.linspace(0,2*np.pi,n,endpoint=False):m.tige([(x+.08*np.cos(a),R+.08*np.sin(a),zz),(x+(R-.12)*np.cos(a),R+(R-.12)*np.sin(a),zz)],.032 if t=='bois' else .042,c,5)
        m.tour((x,R,zz),'z',[(-.09,.11),(.09,.11)] ,c,14);q=[(0,.09),(.07,.085),(.09,.04)] if s>0 else [(-.09,.04),(-.07,.085),(0,.09)];m.tour((x,R,zz+s*.09),'z',q,LA if t=='bois' else NM,12)
    else:
        q=[(-.02,R-.12),(.02,R-.15),(-.01,R-.24),(.05,.12),(.09,.10),(.11,.05)];q=q if s>0 else [(-a,b) for a,b in q][::-1];m.tour((x,R,z+s*.06),'z',q,c,20)
        for a in np.linspace(0,2*np.pi,6,endpoint=False):m.tour((x+.17*np.cos(a),R+.17*np.sin(a),z+s*.10),'z',[(-.02,.022),(.02,.022)],A,6)
def roue_pneu(m,x,z,R,s,t):
    h=.075 if t=='disque' else .065;ep=.12 if t!='disque' else .15
    # anneau : pneu rond, jante
    for r0,r1,hh,c in((R-ep,R,h,PNEU),(R-ep-.035,R-ep+.01,h*.9,{'bois':'#c9a35a','fonte':'#4f7a5f','disque':'#4f7a5f'}[t])):
        m.tour((x,R,z),'z',[(-hh,r0),(-hh,r1-.03),(-hh*.6,r1),(hh*.6,r1),(hh,r1-.03),(hh,r0),(-hh,r0)],c,24,(False,False))
def lanterne(m,x,y,z):
    m.tour((x,y,z),'y',[(-.13,.05),(-.11,.075),(.06,.085),(.09,.10),(.13,.05),(.17,.03)],LA,12);m.tour((x+.05,y-.02,z),'x',[(0,.07),(.05,.07),(.06,.05)],PH,12)
def aile(m,ax,R,z,s,xq,yq,c,l=.19,n=15):
    # aile bombee : arc de cercle au-dessus de la roue puis longue queue vers le marchepied, bords ronds
    r=R+.10;t=np.radians(np.linspace(8,128,n-4));G=[(ax+r*np.cos(a),R+r*np.sin(a)) for a in t];p=np.array(G[-1]);q=np.array([xq,yq])
    v=np.array([-np.sin(t[-1]),np.cos(t[-1])]);d=np.linalg.norm(q-p)
    G+=[tuple((1-u)**2*p+2*u*(1-u)*(p+v*d*.45)+u*u*q) for u in(.25,.5,.75,1.)];G=np.array(G);T_=np.gradient(G,axis=0);T_/=np.linalg.norm(T_,axis=1)[:,None];N_=np.c_[T_[:,1],-T_[:,0]]
    F_=[(-l,-.035),(-l,.0),(-l*.82,.045),(-l*.4,.068),(0,.075),(l*.4,.068),(l*.82,.045),(l,.0),(l,-.035),(l*.8,.012),(0,.040),(-l*.8,.012)]
    S=np.array([[(g[0]+o[0]*h,g[1]+o[1]*h,z+w_) for w_,h in F_] for g,o in zip(G,N_)]);m.peau(S,c)
def modele(nom):
    b=B[nom];m=M();L,W,H,yp=b['L'],b['W'],b['H'],b['yp'];w=W/2;xf=L/2;xb=-L/2;x1=xf-b['cap'];x2=x1-b['cab'];x3=xb+b['pf'];bas,haut=b['bas'],b['haut'];RF,RR=b['R'];ax=xf-(.62 if b['capot'] in('dedion','carre') else .75);ar=ax-b['empat'];yc=yp-.12;yt=H-.30
    # chassis
    for s in(1,-1):m.boite(((xf+xb)/2-.05,yp-.20,s*.42),(L-.35,.16,.10),.03,CH,1)
    for x in(ax,ar):
        R=RF if x==ax else RR;m.tour((x,R,0),'z',[(-w+.25,.06),(w-.25,.06)],CH,10)
        for s in(1,-1):
            m.tige([(x-.62,yp-.20,s*.52),(x-.3,R+.10,s*.52),(x,R+.07,s*.52),(x+.3,R+.10,s*.52),(x+.62,yp-.20,s*.52)],.045,NM,6);roue(m,x,s*(w-.16),R,s,b['roue'],x==ar)
    m.tour((ar,RR,0),'z',[(-.22,.10),(-.16,.24),(.16,.24),(.22,.10)],CH,14)
    # salon : bas vert, ceinture, fenetres, haut creme
    prof=lambda x:np.array([(yc,w-.10),(yc+.05,w-.03),(yp+.12,w-.01),(yp+.62,w),(yp+.80,w),(yp+.84,w+.012),(yp+.90,w+.012),(yp+.93,w-.01),(yt-.22,w-.02),(yt-.04,w-.02),(yt,w-.05)])
    c=Caisse(m,np.linspace(x3,x2,5),prof,[CH,bas,bas,bas,LA,haut,LA,haut,haut,haut,haut])
    n=b['nv'];p=(x2-x3-.16)/n
    for s in(1,-1):
        for i in range(n):
            x=x3+.08+p*(i+.5);c.vitre(s,x-p/2+.09,x+p/2-.09,yp+.99,yt-.29,r=.22,cadre=BOIS,e=.035);c.nappe(s,x-p/2+.07,x+p/2-.07,yp+.20,yp+.70,.010,VC if nom in('kx','pn') else '#376a50',r=.18,K=14)
            if i%2==0:c.nappe(s,x-p/2+.12,x+p/2-.12,yt-.20,yt-.07,.012,TOIT,r=.2,K=12)
        # plaque de ligne sur le cote
        m.boite(((x2+x3)/2,yt+.10,s*(w+.055)),(2.1,.22,.07),.03,NO,2);m.boite(((x2+x3)/2,yt+.10,s*(w+.088)),(1.98,.13,.02),.008,CREME,1)
    # toit bombe d'un seul tenant, auvent du conducteur compris
    xa=x1+.10 if not b['cabfer'] else x1+.02
    def pt(x):
        e=np.clip(min(xa-x,x-xb)/.22,0,1);k=.5+.5*np.sqrt(1-(1-e)**2);h=H-yt
        return np.array([(yt-.02,(w+.02)*(1-.12*(1-k))),(yt+.03,(w+.05)*(1-.12*(1-k))),(yt+.08,(w+.045)*(1-.12*(1-k))),(yt+.03+.40*h*k,w*.93*(1-.12*(1-k))),(yt+.03+.66*h*k,w*.80*(1-.10*(1-k))),(yt+.85*h*k+.01,w*.60),(yt+.96*h*k,w*.34),(yt+h*k,.02)])
    Caisse(m,np.r_[xb,xb+.04,xb+.10,xb+.22,np.linspace(xb+.7,xa-.7,6),xa-.22,xa-.10,xa-.04,xa],pt,[haut,haut]+[TOIT]*6)
    for x in np.linspace(x3+.5,x2-.4,4):m.tour((x,H-.03,0),'y',[(0,.14),(.05,.16),(.09,.11),(.10,.04)],TOIT,14)
    # plate-forme : plancher, garde-corps en tole, montants, chaine, marche
    m.boite(((xb+x3)/2,yp-.08,0),(b['pf'],.10,W-.10),.03,BOIS,1)
    for s in(1,-1):
        m.boite(((xb+x3)/2+(.30 if s<0 else 0),yp+.42,s*(w-.05)),(b['pf']-(.66 if s<0 else .06),.92,.05),.02,bas,1);m.tige([(xb+.05,yp+.92,s*(w-.05)),(x3-.02 if s>0 else x3-.02,yp+.92,s*(w-.05))],.025,BOIS,7) if s>0 else m.tige([(xb+.66,yp+.92,s*(w-.05)),(x3-.02,yp+.92,s*(w-.05))],.025,BOIS,7)
        for x in((xb+.06,x3-.45) if s>0 else (xb+.06,xb+.66)):m.tige([(x,yp-.05,s*(w-.05)),(x,yt+.02,s*(w-.05))],.026,LA,8)
    m.boite((xb+.05,yp+.42,.16),(.05,.92,W-.44),.02,bas,1);m.tige([(xb+.05,yp+.92,-w+.38),(xb+.05,yp+.92,w-.05)],.025,BOIS,7);m.boite((xb+.02,yp+.52,.16),(.03,.34,1.1),.01,CREME,1)
    t=np.linspace(0,1,7);m.tige([(xb+.06+.60*q,yp+.80-.22*np.sin(np.pi*q),-w+.05) for q in t],.014,A,5)
    m.boite((xb+.36,yp-.36,-w+.12),(.56,.05,.30),.02,BOIS,1);[m.tige([(xb+.36+q,yp-.1,-w+.10),(xb+.36+q,yp-.36,-w+.10)],.015,NM,5) for q in(-.24,.24)]
    # cloison arriere : porte vitree
    for z,l in((-.62,.30),(.0,.24),(.62,.30)):m.boite((x3-.015,yp+1.28 if z else yp+1.12,z),(.03,.62 if z else .95,l*2),.03,BOIS,1);m.boite((x3-.03,yp+1.28 if z else yp+1.20,z),(.03,.52 if z else .66,l*2-.10),.02,VI,1)
    # poste de conduite
    m.boite(((x1+x2)/2,yp-.06,0),(b['cab'],.10,W-.12),.03,BOIS,1)
    for s in(1,-1):
        m.boite(((x1+x2)/2-.12,yp+.24,s*(w-.05)),(b['cab']-.34,.62,.05),.02,bas,1);m.tige([(x1+.02,yp,s*(w-.08)),(x1+.02,yt+.02,s*(w-.08))],.028,BOIS if not b['cabfer'] else bas,8)
        # vitres avant du salon
        m.boite((x2+.015,yp+1.28,s*.62),(.03,.62,.86),.03,BOIS,1);m.boite((x2+.03,yp+1.28,s*.62),(.03,.52,.74),.02,VI,1)
    m.boite((x2+.34,yp+.36,-.05),(.46,.14,1.5),.05,BOISF,2);m.boite((x2+.12,yp+.66,-.05),(.12,.56,1.5),.05,BOISF,2)
    m.tige([(x1+.10,yp+.30,.34),(x1-.30,yp+.80,.34)],.022,NM,6);a=np.array([-.62,.78,0]);
    u=np.array([.78,.62,0]);G=[np.array([x1-.30,yp+.80,.34])+.21*(np.cos(t)*u+np.sin(t)*np.array([0,0,1])) for t in np.linspace(0,2*np.pi,17)];m.tige(G,.018,NO,6)
    for t in(0,2.1,4.2):m.tige([(x1-.30,yp+.80,.34),tuple(np.array([x1-.30,yp+.80,.34])+.21*(np.cos(t)*u+np.sin(t)*np.array([0,0,1])))],.012,NM,5)
    # tablier et pare-brise
    m.boite((x1+.03,yp+.36,0),(.06,.92,W-.24),.025,bas,1)
    m.boite((x1+.03,(yp+.86+yt)/2,0),(.04,yt-yp-.84,W-.20),.015,BOIS,1);[m.boite((x1+.035,(yp+.88+yt)/2,s*(w-.10)/2),(.05,yt-yp-.96,w-.22),.018,VI,1) for s in(1,-1)]
    # girouette sur l'auvent
    m.boite((xa-.10,H+.06,0),(.12,.30,1.45),.05,bas,2);m.boite((xa-.035,H+.06,0),(.02,.20,1.30),.01,CREME,1)
    # capot
    k=b['capot'];lc=xf-x1-.10;y0=yp-.24
    if k=='dedion':
        def pc(x):e=(xf-.10-x)/lc;ww=.40+.10*e;t=yp+.52+.08*e;return np.array([(y0,ww),(yp+.18,ww),(yp+.36,ww*.97),(t-.06,ww*.78),(t,ww*.42),(t+.02,.02)])
        Caisse(m,np.linspace(x1+.05,xf-.12,4),pc,[bas]*6);rad=(.47,yp+.60)
    elif k=='carre':
        def pc(x):e=(xf-.10-x)/lc;ww=.44+.08*e;t=yp+.60+.06*e;return np.array([(y0,ww),(yp+.30,ww),(t-.12,ww),(t-.03,ww*.86),(t,ww*.55),(t+.01,.02)])
        Caisse(m,np.linspace(x1+.05,xf-.12,4),pc,[bas]*6);rad=(.52,yp+.68)
    if k in('dedion','carre'):
        q,h=rad;m.boite((xf-.08,(y0+h)/2,0),(.14,h-y0,q*2),.10 if k=='dedion' else .06,LA if k=='dedion' else A,3);m.boite((xf-.02,(y0+h)/2-.03,0),(.05,h-y0-.20,q*2-.16),.05,NO,2)
        if k=='dedion':
            t=np.linspace(0,np.pi,13);m.plaque([(0,0)],0,0,LA) if 0 else m.tour((xf-.08,h-.20,0),'x',[(-.07,.34),(-.04,.37),(.04,.37),(.07,.34)],LA,24)
        for z in np.linspace(-q+.16,q-.16,9):m.boite((xf+.008,(y0+h)/2-.03,z),(.02,h-y0-.28,.022),.006,AF,1)
        m.tour((xf-.08,h-.02,0),'y',[(0,.07),(.05,.075),(.08,.05),(.11,.02)],LA if k=='dedion' else A,12)
        for s in(1,-1):
            for x in np.linspace(x1+.22,xf-.36,5):m.boite((x,yp+.12,s*(pc(x)[1,1]+.008)),(.035,.30,.02),.008,NO,1)
    else:
        # nez Renault en pelle a charbon, radiateur derriere le capot
        def pc(x):
            e=np.clip((xf-.02-x)/lc,0,1);f=e**.62;ww=.24+.28*f;t=yp+.02+.66*f;return np.array([(y0-.02,ww*.96),(y0+.10,ww),(y0+(t-y0)*.55,ww*.99),(y0+(t-y0)*.80,ww*.86),(t-.03,ww*.55),(t,.03)])
        Caisse(m,xf-.02-lc*np.array([1,.8,.6,.4,.26,.15,.07,.02,0]),pc,[bas]*6)
        for s in(1,-1):
            m.boite((x1+.20,yp+.24,s*.60),(.26,.78,.10),.04,LA if k=='renault' else A,2);m.boite((x1+.34,yp+.24,s*.60),(.02,.66,.07),.008,NO,1)
            for x in np.linspace(x1+.48,xf-.45,6):m.boite((x,yp+.06,s*(pc(x)[1,1]+.006)),(.035,.26,.02),.008,NO,1)
        m.boite((x1+.22,yp+.66,0),(.28,.10,1.24),.045,LA if k=='renault' else A,2);m.tour((xf-.03,yp-.02,0),'x',[(0,.09),(.03,.09),(.05,.06)],LA if k=='renault' else A,14)
    # ailes, marchepieds, phares, pare-chocs
    for s in(1,-1):
        z=s*(w-.17);aile(m,ax,RF,z,s,ax-.80,yp-.31,NO if k in('dedion','carre') else bas)
        m.boite(((ax-.78+x2)/2,yp-.36,s*(w-.20)),(abs(ax-.78-x2)+.1,.05,.30),.02,BOIS,1)
        (lanterne(m,x1+.12,yp+.95,s*(w+.06)),m.tige([(x1+.03,yp+.80,s*(w-.08)),(x1+.12,yp+.80,s*(w+.06)),(x1+.12,yp+.86,s*(w+.06))],.018,NM,6)) if k in('dedion','carre') else None
        zz=.62 if k in('dedion','carre') else .56;xx=xf-.10 if k in('dedion','carre') else xf-.30;yy=yp+.18
        m.tige([(xx-.02,yp-.20,s*.46),(xx-.02,yp-.12,s*zz),(xx-.02,yy-.12,s*zz)],.022,NM,6);m.tour((xx,yy,s*zz),'x',[(-.16,.05),(-.10,.11),(.0,.15),(.03,.155),(.04,.13)],LA if k in('dedion','carre') else A,16);m.tour((xx+.03,yy,s*zz),'x',[(0,.13),(.035,.07)],PH,14)
    m.boite((xf+.02,yp-.24,0),(.06,.10,1.5),.03,CH,1) if k!='dedion' else m.tige([(xf-.02,yp-.24,-.6),(xf-.02,yp-.24,.6)],.03,CH,7)
    m.tige([(xf+.06,yp-.33,0),(xf+.12,yp-.34,0)],.03,NM,6);m.boite((xb+.02,yp-.02,-.3),(.03,.14,.34),.01,NO,1);m.tour((xb-.0,yp+.12,.75),'x',[(-.03,.05),(.0,.06)],RO,10)
    return m,b
if __name__=='__main__':
    m,b=modele(sys.argv[2]);P,C,I=m.fin();print(sys.argv[2],m.tri(),np.ptp(P,0).round(2));np.savez(sys.argv[1],P=P,C=C,I=I)
