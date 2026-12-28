# pieces.py : les morceaux dessines une fois, dont sont faits tous les immeubles. x le long de la facade, y vers le haut, z vers la rue.
import numpy as np
TE=1.0     # alpha 1 : la couleur du mur de chaque maison ; 0 : couleur propre
def hexa(h):return tuple(int(h[i:i+2],16)/255 for i in(1,3,5))
FIN=[True]       # False : version legere, vue de plus loin
def contour(a,b,r,n=5,pas=None):
    """rectangle aux coins ronds, vu de dessus : x, z, normale ; pas : points serres aussi le long des cotes droits"""
    r=max(.02,min(r,a*.98,b*.98));A=[]
    for cx,cz,t in((a-r,b-r,0),(-a+r,b-r,1),(-a+r,-b+r,2),(a-r,-b+r,3)):
        for q in np.linspace(0,np.pi/2,n+1):c,s=np.cos(t*np.pi/2+q),np.sin(t*np.pi/2+q);A.append((cx+r*c,cz+r*s,c,s))
    A=np.array(A)
    if pas and FIN[0]:
        o=[]
        for i in range(len(A)):
            p,q=A[i],A[(i+1)%len(A)];k=max(1,int(round(np.hypot(*(q-p)[:2])/pas)));o+=[p+(q-p)*j/k for j in range(k)]
        A=np.array(o);A[:,2:]/=np.hypot(A[:,2],A[:,3])[:,None]
    return A
def balaye(m,a,b,r,prof,co,n=5,fond=None,cx=0,cz=0,A=None):
    """un profil [ecart, hauteur] tourne autour d'un rectangle aux coins ronds ; fond : couleur du dessus plein"""
    if A is None:A=contour(a,b,r,n)
    pr=np.array(prof,'f8');t=np.gradient(pr,axis=0);no=np.c_[t[:,1],-t[:,0]];no/=np.maximum(1e-9,np.linalg.norm(no,axis=1))[:,None];k=len(A);P=[];N=[]
    for (d,y),(nd,ny) in zip(pr,no):P.append(np.c_[A[:,0]+A[:,2]*d+cx,np.full(k,y),A[:,1]+A[:,3]*d+cz]);N.append(np.c_[A[:,2]*nd,np.full(k,ny),A[:,3]*nd])
    m.add(np.vstack(P),np.vstack(N),co,[q for e in range(len(pr)-1) for i in range(k) for q in((e*k+i,e*k+(i+1)%k,(e+1)*k+(i+1)%k),(e*k+i,(e+1)*k+(i+1)%k,(e+1)*k+i))])
    if fond is not None:Q=P[-1];m.add(np.vstack([Q.mean(0)[None],Q]),(0,1,0),fond,[[0,i+1,(i+1)%k+1] for i in range(k)])
def galet(m,x0,x1,y0,y1,z0,z1,co,r=.3,n=4,dessus=None):
    """dalle, marche ou bloc : coins ronds et bord du dessus roule"""
    e=min(.16,(y1-y0)*.4);balaye(m,(x1-x0)/2,(z1-z0)/2,r,[(0,y0),(0,y1-e),(-e*.3,y1-e*.3),(-e,y1)],co,n,dessus or tuple(min(1,c*1.04) for c in co[:3])+(co[3],),(x0+x1)/2,(z0+z1)/2)
class M:
    """un maillage : quadrilateres et triangles, couleur par piece, normales par face ou adoucies"""
    def __init__(s):s.P=[];s.N=[];s.C=[];s.I=[];s.n=0
    def add(s,P,N,C,I):
        P=np.asarray(P,'f4');s.P.append(P);s.N.append(np.broadcast_to(np.asarray(N,'f4'),P.shape).copy());s.C.append(np.broadcast_to(np.asarray(C,'f4'),(len(P),4)).copy());s.I.append(np.asarray(I,int)+s.n);s.n+=len(P)
    def quad(s,a,b,c,d,co,n=None):
        P=np.array([a,b,c,d],'f8')
        if n is None:n=np.cross(P[1]-P[0],P[3]-P[0]);n=n/max(1e-9,np.linalg.norm(n))
        s.add(P,n,co,[[0,1,2],[0,2,3]])
    def boite(s,x0,x1,y0,y1,z0,z1,co,r=.05,faces='xXYz Zy'):
        """boite aux aretes adoucies : le devant et le dessus portent un chanfrein"""
        r0=r;mi,ma=min(x1-x0,y1-y0),max(x1-x0,y1-y0)
        if r>0:r=max(r,min(.16,mi*.2))
        r=min(r,(x1-x0)*.45,(y1-y0)*.45,abs(z1-z0)*.45)
        if not FIN[0]:r=0
        if FIN[0] and r0>0 and mi>.7 and ma>1.6:      # les grandes pieces ont aussi leurs quatre coins ronds
            c=min(max(r0*1.6,mi*.16),.45,mi*.45);q=contour((x1-x0)/2,(y1-y0)/2,c,2);k=len(q);X,Y=(x0+x1)/2,(y0+y1)/2;L=[(0,z0,1,0),(0,z1-r,1,0),(-r*.3,z1-r*.3,.7,.7),(-r,z1,.1,1)];P=[];N=[]
            for d,z,u,v in L:P.append(np.c_[X+q[:,0]+q[:,2]*d,Y+q[:,1]+q[:,3]*d,np.full(k,z)]);N.append(np.c_[q[:,2]*u,q[:,3]*u,np.full(k,v)])
            s.add(np.vstack(P),np.vstack(N),co,[t for e in range(3) for i in range(k) for t in((e*k+i,e*k+(i+1)%k,(e+1)*k+(i+1)%k),(e*k+i,(e+1)*k+(i+1)%k,(e+1)*k+i))]);s.add(P[-1],(0,0,1),co,[[0,i,i+1] for i in range(1,k-1)]);return
        if r<.012:
            q=[(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1),(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0)]
            for f,n in(((0,1,2,3),(0,0,1)),((1,5,6,2),(1,0,0)),((4,0,3,7),(-1,0,0)),((3,2,6,7),(0,1,0)),((4,5,1,0),(0,-1,0))):s.quad(*[q[i] for i in f],co,n)
            return
        # deux contours : le corps, et la face avant un peu plus petite
        a=[(x0,y0),(x1,y0),(x1,y1),(x0,y1)];b=[(x0+r,y0+r),(x1-r,y0+r),(x1-r,y1-r),(x0+r,y1-r)];nn=[(0,-1),(1,0),(0,1),(-1,0)]
        for i in range(4):
            j=(i+1)%4;n=nn[i]
            s.quad((*a[i],z0),(*a[j],z0),(*a[j],z1-r),(*a[i],z1-r),co,(*n,0))
            s.add([(*a[i],z1-r),(*a[j],z1-r),(*b[j],z1),(*b[i],z1)],[(*n,.5),(*n,.5),(n[0]*.4,n[1]*.4,1),(n[0]*.4,n[1]*.4,1)],co,[[0,1,2],[0,2,3]])
        s.quad((*b[0],z1),(*b[1],z1),(*b[2],z1),(*b[3],z1),co,(0,0,1))
    def tour(s,cx,cz,prof,co,n=12,a0=0,a1=2*np.pi):
        """profil [rayon, hauteur] tourne autour d'un axe debout"""
        pr=np.array(prof,'f8');A=np.linspace(a0,a1,n+1);t=np.gradient(pr,axis=0);no=np.c_[t[:,1],-t[:,0]];no/=np.maximum(1e-9,np.linalg.norm(no,axis=1))[:,None]
        if ((pr[1:,0]+pr[:-1,0])**2*np.diff(pr[:,1])).sum()<0:no=-no      # un profil dessine de haut en bas regarde aussi vers l'exterieur
        P=np.array([[(cx+r*np.sin(a),y,cz+r*np.cos(a)) for a in A] for r,y in pr]).reshape(-1,3);N=np.array([[(q[0]*np.sin(a),q[1],q[0]*np.cos(a)) for a in A] for q in no]).reshape(-1,3);m=n+1
        s.add(P,N,co,[t for i in range(len(pr)-1) for k in range(n) for t in((i*m+k,i*m+k+1,(i+1)*m+k+1),(i*m+k,(i+1)*m+k+1,(i+1)*m+k))])
    def barre(s,a,b,r,co,n=4):
        a,b=np.array(a,'f8'),np.array(b,'f8');d=b-a;d/=np.linalg.norm(d);u=np.cross(d,(0,1,0) if abs(d[1])<.9 else(1,0,0));u/=np.linalg.norm(u);v=np.cross(d,u);A=np.arange(n)*2*np.pi/n+np.pi/4;o=np.outer(np.cos(A),u)+np.outer(np.sin(A),v)
        s.add(np.r_[a+o*r,b+o*r],np.r_[o,o],co,[t for k in range(n) for t in((k,(k+1)%n,n+(k+1)%n),(k,n+(k+1)%n,n+k))])
    def fin(s):
        P=np.vstack(s.P);N=np.vstack(s.N);C=np.vstack(s.C);I=np.vstack(s.I);l=np.linalg.norm(N,axis=1);N/=np.maximum(l,1e-6)[:,None]
        g=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);d=(g*N[I].sum(1)).sum(1)<0;I[d]=I[d][:,[0,2,1]];ok=np.linalg.norm(g,axis=1)>1e-7
        return P,N,C,I[ok]
# ---------------------------------------------------------------- un repere sur une facade : u a droite, y en haut, d vers l'exterieur
class Face:
    def __init__(s,m,o,u,n):s.m=m;s.o=np.array(o,'f8');s.u=np.array(u,'f8');s.n=np.array(n,'f8')
    def p(s,u,y,d):return s.o+s.u*u+s.n*d+np.array([0,y,0])
    def v(s,q):return s.u*q[0]+s.n*q[2]+np.array([0,q[1],0])
    def pose(s,g):
        """pose un petit maillage dessine en (u, y, d)"""
        P,N,C,I=g if isinstance(g,tuple) else g.fin()
        R=np.c_[s.u,[0,1,0],s.n];s.m.add(P@R.T+s.o,N@R.T,C,I)
FER=(.17,.19,.21,0);VERRE=(.33,.47,.56,0);VERRE2=(.25,.37,.46,0);PIERRE=(.93,.88,.78,0);BLANC=(.97,.95,.90,0)
def poly(m,L,z,co):
    """polygone convexe a plat, face vers +z"""
    m.add([(x,y,z) for x,y in L],(0,0,1),co,[[0,i,i+1] for i in range(1,len(L)-1)])
def arc(x0,x1,y0,h,f,n=7):
    """contour d'une baie : rectangle, ou cintre de fleche f"""
    if f<=0:
        r=min(.27*(x1-x0),.2*h,.42);return[(x0,y0),(x1,y0)]+[(x1-r+r*np.cos(a),y0+h-r+r*np.sin(a)) for a in((0,.8,1.571) if FIN[0] else (0,1.571))]+[(x0+r+r*np.cos(a),y0+h-r+r*np.sin(a)) for a in((1.571,2.34,3.1416) if FIN[0] else (1.571,3.1416))]
    cx=(x0+x1)/2;r=(x1-x0)/2;return[(x0,y0),(x1,y0)]+[(cx+r*np.cos(a),y0+h-f+f*np.sin(a)) for a in np.linspace(0,np.pi,n)]
def cadre(m,L,e,z,ep,co):
    """encadrement qui suit le contour d'une baie, sauf en bas"""
    L=np.array(L,'f8')[np.r_[1:len(L),0]];t=np.gradient(L,axis=0);
    d=np.diff(L,axis=0);d/=np.maximum(1e-9,np.linalg.norm(d,axis=1))[:,None];no=np.c_[d[:,1],-d[:,0]];q=np.vstack([no[:1],(no[1:]+no[:-1]),no[-1:]]);q/=np.maximum(.55,(np.linalg.norm(q,axis=1)**2/2))[:,None] if len(q)>2 else 1
    q[0]=no[0];q[-1]=no[-1];E=L+q*e
    for i in range(len(L)-1):
        a,b,c,d_=L[i],L[i+1],E[i+1],E[i]
        m.quad((*a,z+ep),(*b,z+ep),(*c,z+ep),(*d_,z+ep),co,(0,0,1));n=(*no[i],.15)
        if not FIN[0]:continue
        m.quad((*d_,z),(*c,z),(*c,z+ep),(*d_,z+ep),co,n);m.quad((*a,z),(*b,z),(*b,z+ep),(*a,z+ep),co,(-no[i][0],-no[i][1],.15))
def fenetre(l,h,volet=None,cadre_=PIERRE,f=0,ap=1,croise=1,ouvert=1,persienne=1,garde=None,jard=None,niv=0):
    """une fenetre complete, centree en u=0, posee en y=0. volet : couleur ; ap : appui ; garde : fer forge ; jard : bac a fleurs"""
    m=M();a=l/2;L=arc(-a,a,0,h,f)
    poly(m,L,.02,VERRE if niv<1 else VERRE2);cadre(m,L,.13,.0,.07,cadre_)
    if croise and niv<1:
        B=(.95,.93,.87,0);m.boite(-.035,.035,.02,h-.02,.02,.055,B,0)
        m.boite(-a+.02,a-.02,h*.66-.03,h*.66+.03,.02,.05,B,0)
    if ap:m.boite(-a-.2,a+.2,-.13,0,0,.17,cadre_,.04)
    if volet:
        w=l*.5
        for s in(-1,1):
            x0,x1=(s*(a+.05),s*(a+.05+w)) if ouvert else (0,s*a);x0,x1=min(x0,x1),max(x0,x1)
            m.boite(x0,x1,.03,h-.03,.02 if ouvert else .04,.09 if ouvert else .10,volet,.07)
            if persienne and niv<1:
                k=tuple(c*.72 for c in volet[:3])+(0,)
                for y0,y1 in((.10*h,.46*h),(.54*h,.92*h)):
                    for y in np.linspace(y0,y1,4)[:-1]:m.quad((x0+.07,y,.10),(x1-.07,y,.10),(x1-.07,y+.05*h,.10),(x0+.07,y+.05*h,.10),k,(0,0,1))
    if garde:
        for y in(.12,h*.42):m.barre((-a-.05,y,.16),(a+.05,y,.16),.025,garde)
        if niv<1:
            for x in np.linspace(-a,a,max(4,int(l/.24))):m.barre((x,.12,.16),(x,h*.42,.16),.014,garde,3)
    if jard:
        m.boite(-a*.9,a*.9,-.02,.2,.14,.36,(.62,.33,.20,0),.03)
        for i,x in enumerate(np.linspace(-a*.7,a*.7,4)):m.tour(x,.25,[(.0,.42),(.10,.36),(.13,.26),(.08,.17)],((.86,.23,.26,0),(.96,.55,.62,0),(.35,.55,.25,0),(.95,.80,.30,0))[(i+jard)%4],6)
    return m.fin()
def balcon(l,p=.95,style='fer',co=PIERRE,niv=0,rond=.0):
    """dalle sur consoles et garde-corps ; centre en 0, plancher en y=0"""
    m=M();a=l/2;m.boite(-a,a,-.17,0,0,p,co,.05)
    if niv<1:
        for x in(np.linspace(-a+.25,a-.25,max(2,int(l/2.3)+1))):
            m.add([(x-.09,-.17,0),(x+.09,-.17,0),(x+.09,-.17,p*.75),(x-.09,-.17,p*.75),(x-.09,-.55,0),(x+.09,-.55,0)],[(0,-1,1)]*6,co,[[2,3,4],[2,4,5],[0,3,4],[1,2,5]])
    h=.95;P=[(-a+.06,.0),(-a+.06,p-.07),(a-.06,p-.07),(a-.06,.0)]
    if style=='plein' or style=='bande':
        for (x0,z0),(x1,z1) in zip(P[:-1],P[1:]):
            if x0==x1:m.boite(x0-.05,x0+.05,0,h,min(z0,z1),max(z0,z1),co,0)
            else:m.boite(x0,x1,0,h if style=='plein' else .55,z0-.05,z0+.05,co,.03)
        if style=='bande':m.barre((P[1][0],h,P[1][1]),(P[2][0],h,P[2][1]),.03,FER)
    else:
        for y in((.10,h)):
            for (x0,z0),(x1,z1) in zip(P[:-1],P[1:]):m.barre((x0,y,z0),(x1,y,z1),.03 if y>.5 else .02,FER)
        if niv<1:
            for x in np.linspace(P[1][0],P[2][0],max(3,int(l/.38))):m.barre((x,.1,p-.07),(x,h,p-.07),.014,FER,3)
            if style=='volute':
                for x in np.linspace(P[1][0]+.3,P[2][0]-.3,max(1,int(l/.9))):
                    for k in range(6):
                        t0,t1=k*np.pi/3,(k+1)*np.pi/3;m.barre((x+.16*np.cos(t0),.5+.16*np.sin(t0),p-.05),(x+.16*np.cos(t1),.5+.16*np.sin(t1),p-.05),.018,FER,3)
        else:m.quad((P[1][0],.1,p-.07),(P[2][0],.1,p-.07),(P[2][0],h*.95,p-.07),(P[1][0],h*.95,p-.07),(.30,.32,.33,0),(0,0,1))
    return m.fin()
def porte(l,h,co,f=0,cadre_=PIERRE,niv=0):
    m=M();a=l/2;L=arc(-a,a,0,h,f);poly(m,L,.03,co);cadre(m,L,.2,0,.12,cadre_)
    if niv<1:
        k=tuple(c*.70 for c in co[:3])+(0,)
        for s in(-1,1):
            x0,x1=sorted((s*.06,s*(a-.10)))
            for y0,y1 in((.15,.38*h),(.44*h,(h-f)*.92)):m.quad((x0,y0,.045),(x1,y0,.045),(x1,y1,.045),(x0,y1,.045),k,(0,0,1))
        m.tour(.0,.08,[(0,1.12),(.05,1.08),(.05,1.02),(0,.98)],(.85,.68,.30,0),6)
    m.boite(-a-.2,a+.2,0,.13,0,.38,PIERRE,.04);return m.fin()
STO=[((.80,.22,.18,0),(.98,.95,.88,0)),((.16,.36,.55,0),(.98,.95,.88,0)),((.20,.46,.30,0),(.98,.95,.88,0)),((.93,.68,.25,0),(.98,.95,.88,0)),((.55,.20,.32,0),(.96,.86,.80,0)),((.88,.45,.25,0),(.98,.95,.88,0))]
def boutique(l,h,k,rng,niv=0):
    """devanture de bois peint : soubassement, vitrine, porte, bandeau avec son enseigne, store raye"""
    m=M();a=l/2;c=[(.13,.29,.25,0),(.50,.14,.14,0),(.13,.24,.38,0),(.35,.23,.15,0),(.18,.18,.20,0),(.62,.42,.16,0),(.30,.42,.32,0),(.72,.58,.44,0)][k%8];cl=tuple(min(1,x*1.35) for x in c[:3])+(0,)
    m.boite(-a,a,0,h,0,.10,c,.03);pt=rng.random()<.5;x0,x1=-a+.18,a-.18;pw=min(1.15,l*.34);xd=(x1-pw/2) if pt else (x0+pw/2);v0,v1=(x0,x1-pw-.15) if pt else (x0+pw+.15,x1);hv=h-.62
    m.quad((v0,.55,.115),(v1,.55,.115),(v1,hv,.115),(v0,hv,.115),(.42,.58,.63,0),(0,0,1));m.quad((xd-pw/2,.10,.115),(xd+pw/2,.10,.115),(xd+pw/2,hv,.115),(xd-pw/2,hv,.115),(.34,.49,.55,0),(0,0,1))
    if niv<1:
        for x in np.linspace(v0,v1,max(2,int((v1-v0)/1.3)+1)):m.boite(x-.05,x+.05,.5,hv+.03,.10,.17,cl,0)
        m.boite(v0-.05,v1+.05,.47,.57,.10,.20,cl,.02);m.boite(v0,v1,.10,.42,.10,.14,cl,.02);m.boite(xd-.04,xd+.04,.1,hv,.10,.15,cl,0)
        # ce qu'on vend : des formes rondes et gaies derriere la vitre
        for x in np.linspace(v0+.25,v1-.25,max(2,int((v1-v0)/.55))):
            q=[(.90,.72,.38,0),(.85,.38,.30,0),(.55,.70,.45,0),(.95,.90,.80,0),(.45,.55,.75,0)][rng.integers(5)];r=.09+.06*rng.random();m.tour(x,.10,[(0,.60+r*2.4),(r*.7,.60+r*2.0),(r,.60+r),(r*.8,.58)],q,6,-1.5,1.5)
    m.boite(-a-.04,a+.04,h-.5,h-.02,.08,.22,cl,.05);e=.55*a;m.quad((-e,h-.38,.225),(e,h-.38,.225),(e,h-.15,.225),(-e,h-.15,.225),(.96,.90,.74,0),(0,0,1))
    m.boite(-a-.10,a+.10,h-.02,h+.10,0,.30,c,.04)
    s=rng.random()
    if s<.62 and l>2:
        A,B=STO[rng.integers(6)];n=max(4,int(l/.42));xs=np.linspace(-a+.05,a-.05,n+1);y0,z0,y1,z1=h-.45,.24,h-1.0,1.35
        for i in range(n):
            q=A if i%2 else B;m.quad((xs[i],y1,z1),(xs[i+1],y1,z1),(xs[i+1],y0,z0),(xs[i],y0,z0),q,(0,.85,.5));m.quad((xs[i],y1,z1-.01),(xs[i+1],y1,z1-.01),(xs[i+1],y0-.02,z0),(xs[i],y0-.02,z0),q,(0,-.85,-.5))
            if niv<1:
                xm=(xs[i]+xs[i+1])/2;d=(xs[1]-xs[0])/2;m.add([(xs[i],y1,z1),(xs[i+1],y1,z1),(xm+d*.7,y1-.17,z1),(xm,y1-.22,z1),(xm-d*.7,y1-.17,z1)],(0,0,1),q,[[0,4,3],[0,3,2],[0,2,1]])
    return m.fin()
def tuiles(m,a,b,c,d,co,niv=0,pas=.42,ep=.07):
    """un pan de toit a rouleaux de tuiles rondes : a-b a l'egout (gauche, droite), c-d au faitage (droite, gauche)"""
    a,b,c,d=[np.array(x,'f8') for x in(a,b,c,d)];l=np.linalg.norm(b-a);n=max(1,int(l/pas)) if niv<1 else 1
    no=np.cross(b-a,d-a);nn=np.linalg.norm(no);
    if nn<1e-9:no=np.cross(b-a,c-a);nn=np.linalg.norm(no)
    no/=nn
    if no[1]<0:no=-no
    if niv>=1:m.quad(a,b,c,d,co,no);return
    # les rangs descendent toujours tout droit vers l'egout, et s'arretent sur l'aretier
    u=(b-a)/l;dl=float((d-a)@u);dr=float((b-c)@u);mon=(d-a)-u*dl;t=np.linspace(0,1,n*3+1);s_=t*l;f=np.minimum(np.ones(len(t)),np.minimum(s_/dl if dl>.01 else 1,(l-s_)/dr if dr>.01 else 1));f=np.clip(f,0,1)
    E=a+(b-a)*t[:,None];F=E+mon*f[:,None];k=len(t);h=np.tile([0,1,1],n+1)[:k]*ep;s=np.tile([-.55,-.3,.3],n+1)[:k];N=no+u*s[:,None];P=np.r_[E+no*h[:,None],F+no*h[:,None]]
    v=np.array([1+.05*np.sin(i*2.7) for i in range(k)])
    C=np.array(co)*np.c_[v,v,v,np.ones(k)];m.add(P,np.r_[N,N],np.r_[C,C*[1.05,1.05,1.05,1]],[q for i in range(k-1) for q in((i,i+1,k+i+1),(i,k+i+1,k+i))])
