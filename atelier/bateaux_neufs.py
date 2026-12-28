# bateaux_neufs.py dossier : les trente-cinq bateaux redessines. Coque tendue d'un bout a l'autre, etrave fine, poupe ronde, ponts aux coins ronds, hublots, cheminees, voiles gonflees.
# Le dossier contient neufs.mp4 et sim.json. L'avant regarde vers x+, l'eau est a y = 0. Meme longueur que les bateaux d'avant.
import numpy as np,json,sys,os
D=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[D,D+'/bat']
import pieces;from pieces import FIN;import mobilier as mo
class M(pieces.M):
    """un maillage dont les boites ont aussi un dos"""
    def boite(s,x0,x1,y0,y1,z0,z1,co,r=0.):
        pieces.M.boite(s,x0,x1,y0,y1,z0,z1,co,r);s.quad((x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0),co,(0,0,-1))
from cuisson import range_
from autos_neuves import nappe,dehors,loft,h_,sb,PEINT,NOIR,VIT,VITF,PHA,ORA,CREM,JAU
pi=np.pi;ROF=h_('#a8412f');BLC=(.97,.965,.94,0);BOI=(.62,.42,.26,0);PON=(.80,.64,.43,0);GRP=(.52,.55,.57,0);NOI=(.14,.15,.18,0);BLU=h_('#24406e');VER=h_('#2f5f4a');ROU=(.80,.20,.15,0);FER=(.36,.38,.41,0);LAI=(.86,.68,.30,0);TOI=(.93,.89,.78,0);PRO=h_('#8c4636');COR=(.70,.60,.42,0);BRU=h_('#5a3a28');GRC=(.76,.79,.80,0);BUL=(.99,.97,.92,0)
class Coque:
    """la coque : ecrite comme une largeur selon la place s (0 poupe, 1 etrave) et la hauteur y"""
    def __init__(s,L,B,D,T=1.2,sa=1.2,sr=.5,rake=3.,cul=2.,ent=.32,ar=.20,pb=(1.7,2.7),tab=0.,bul=0.,rp=.5):s.__dict__.update({k:v for k,v in locals().items() if k!='s'})
    def pont(s,u):u=np.asarray(u,'f8');return s.D+s.sa*np.clip((u-.55)/.45,0,1)**2+s.sr*np.clip((.35-u)/.35,0,1)**2
    def bouts(s,v):
        v=np.clip(v,0,1);b=s.L/2-s.rake*(1-v)**1.15
        if s.bul:b=b+s.bul*np.exp(-((v-.10)/.16)**2)
        return -s.L/2+s.cul*(1-v)**1.4,b
    def larg(s,u,y):
        d=s.pont(u);v=np.clip((y+s.T)/(d+s.T),0,1);p=s.pb[0]+(s.pb[1]-s.pb[0])*v;q=np.clip((u-1+s.ent)/s.ent,0,1);w=1-q**p;q=np.clip((s.ar-u)/s.ar,0,1);r=np.clip(1-q**2.3,0,1)**s.rp;r=s.tab+(1-s.tab)*r
        b=np.clip((y+s.T)/max(.5,s.T*.8),0,1);return s.B/2*w*r*(1-(1-b)**2.4)**.6
    def pt(s,u,y):d=s.pont(u);v=(y+s.T)/(d+s.T);a,b=s.bouts(v);return np.array([a+(b-a)*u,y,s.larg(u,y)])
    def u(s,x,y=None):
        u=np.linspace(0,1,201);y_=s.pont(u) if y is None else y+0*u;a,b=s.bouts((y_+s.T)/(s.pont(u)+s.T));return float(np.interp(x,a+(b-a)*u,u))
    def z(s,x,y):return float(s.larg(s.u(x,y),y))
    def h(s,x):return float(s.pont(s.u(x)))
def coque(m,nx,c,co=PEINT,fond=ROF,raie=BLC,haut=None,hh=.45,wl=.30,bw=.7,pt=PON,lisse=BOI,ram=0,el=.18):
    """la coque habillee : fond, ligne de flottaison, flanc, liston, pavois, pont"""
    n=34 if nx else 13;t=np.linspace(0,1,n);U=.45*t+.55*(.5-.5*np.cos(pi*t));ref=np.array([0,0,1.])
    def bande(f0,f1,k,co):G=[[c.pt(u,f0(u)+(f1(u)-f0(u))*j) for j in np.linspace(0,1,k)] for u in U];nappe(m,dehors(G,ref),co)
    st=wl+min(.30,.12*c.D);bande(lambda u:-c.T,lambda u:wl,4 if nx else 2,fond);bande(lambda u:wl,lambda u:st,2,raie)
    top=(lambda u:c.pont(u)-hh) if haut else c.pont;bande(lambda u:st,top,6 if nx else 3,co)
    if haut:bande(top,c.pont,2,haut)
    if c.tab>0:      # un arriere coupe droit
        Y=np.linspace(-c.T,float(c.pont(0)),8 if nx else 4);G=np.array([[c.pt(0,y)*[1,1,z] for z in(-1,1)] for y in Y]);nappe(m,dehors(G,np.array([-1.,0,0])),co,False)
    P=[c.pt(u,c.pont(u)-bw) for u in U];A=np.array([[p*[1,1,-1],p] for p in P]);nappe(m,dehors(A,np.array([0,1.,0])),pt,False)
    if bw>.05:Q=np.array([[c.pt(u,c.pont(u)-bw)*[1,1,.985],c.pt(u,c.pont(u))*[1,1,.985]] for u in U]);nappe(m,dehors(Q,-ref),sb(co,.86) if co is not PEINT else BLC)
    T=[c.pt(u,c.pont(u)) for u in(U if nx else U[::2])]
    if nx:[m.barre(a*[1,1,s],b*[1,1,s],el*.5,lisse,5) for a,b in zip(T[:-1],T[1:]) for s in(-1,1)]
    if nx and ram:rambarde(m,[p*[1,1,1] for p in T],ram);rambarde(m,[p*[1,1,-1] for p in T],ram)
    if nx:      # l'ancre et son trou
        x=c.L/2*.86-c.rake*.3;y=c.h(x)-hh-.55-.1*c.D;[ (hub(m,c,x,y,.16+.02*c.D,NOI,s),m.barre((x,y-.05,s*(c.z(x,y)+.10)),(x-.1,y-.35-.1*c.D,s*(c.z(x-.1,y-.4-.1*c.D)+.12)),.05+.01*c.D,FER,5)) for s in(-1,1)] if y>st+.4 else 0
def rambarde(m,P,h=1.,co=BLC,pas=2.2):
    P=np.array(P,'f8');l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]
    for q in(1,.5):[m.barre(a+[0,h*q,0],b+[0,h*q,0],.032,co,3) for a,b in zip(P[:-1],P[1:])]
    for t in np.arange(0,l[-1]+.01,pas):p=np.array([np.interp(t,l,P[:,i]) for i in range(3)]);m.barre(p,p+[0,h,0],.032,co,3)
def hub(m,c,x,y,r,co=VITF,s=1,cer=0):
    z=c.z(x,y);t=(c.z(x+.4,y)-c.z(x-.4,y))/.8;f=(c.z(x,y+.2)-c.z(x,y-.2))/.4;N=np.array([-t,-f,1.]);N/=np.linalg.norm(N);a=np.array([1,0,t]);a/=np.linalg.norm(a);b=np.cross(N,a);k=8 if r>.2 else 6;C=np.array([x,y,z])
    for e,q,o in(((.03,1.35,cer),) if cer else())+((.05,1,co),):P=[C+N*e]+[C+N*e+(a*np.cos(g)+b*np.sin(g))*r*q for g in np.arange(k)*2*pi/k];m.add(np.array(P)*[1,1,s],N*[1,1,s],o,[[0,i+1,(i+1)%k+1] for i in range(k)])
def hublots(m,nx,c,x0,x1,y,pas,r=.20,co=VITF,cer=0):
    if nx:[hub(m,c,x,y if not callable(y) else y(x),r,co,s,cer) for x in np.arange(x0,x1,pas) for s in(-1,1)]
def plan(x0,x1,w,rf=.6,rb=.4,lf=None,n=6):
    """le tour d'un pont vu de dessus, coins ronds ; lf : longueur du nez arrondi"""
    w=float(w);rf=min(rf,w);rb=min(rb,w);lf=lf or rf;A=[]
    for cx,cz,ex,ez,a0 in((x0+rb,w-rb,rb,rb,pi),(x1-lf,w-rf,lf,rf,pi/2),(x1-lf,rf-w,lf,rf,0),(x0+rb,rb-w,rb,rb,-pi/2)):
        for a in np.linspace(a0,a0-pi/2,n+1):u,v=np.cos(a)/ex,np.sin(a)/ez;l=np.hypot(u,v);A.append((cx+ex*np.cos(a),cz+ez*np.sin(a),u/l,v/l))
    return np.array(A)
def anneau(m,A,prof,co):
    """un profil [ecart, y] qui fait le tour"""
    k=len(A);pr=np.array(prof,'f8');t=np.gradient(pr,axis=0);no=np.c_[t[:,1],-t[:,0]];no/=np.maximum(1e-9,np.linalg.norm(no,axis=1))[:,None]
    P=np.vstack([np.c_[A[:,0]+A[:,2]*d,np.full(k,y),A[:,1]+A[:,3]*d] for d,y in pr]);N=np.vstack([np.c_[A[:,2]*a,np.full(k,b),A[:,3]*a] for a,b in no]);m.add(P,N,co,[q for e in range(len(pr)-1) for i in range(k) for q in((e*k+i,e*k+(i+1)%k,(e+1)*k+(i+1)%k),(e*k+i,(e+1)*k+(i+1)%k,(e+1)*k+i))])
def dessus(m,A,y,co,d=0.):Q=np.c_[A[:,0]+A[:,2]*d,np.full(len(A),y),A[:,1]+A[:,3]*d];k=len(A);m.add(np.vstack([Q.mean(0)[None],Q]),(0,1,0),co,[[0,i+1,(i+1)%k+1] for i in range(k)])
def pont(m,nx,x0,x1,w,y0,y1,co=BLC,rf=1.,rb=.5,lf=None,fen=None,ban=None,toit=BUL,e=.30,ep=.20,ram=0,sol=None):
    """un etage : mur, fenetres (hauteur, largeur, pas) ou bandeau de verre, et une dalle au bord rond"""
    A=plan(x0,x1,w,rf,rb,lf,6 if nx else 2);anneau(m,A,[(0,y0),(0,y1)],co);H=y1-y0
    if ban:
        a,b=ban[:2];xm=ban[2] if len(ban)>2 else -1e9;v=[(i,(i+1)%len(A)) for i in range(len(A)) if min(A[i,0],A[(i+1)%len(A),0])>=xm-.01]
        for i,j in v:p,q=A[i],A[j];m.add([(p[0]+p[2]*.03,y0+a*H,p[1]+p[3]*.03),(q[0]+q[2]*.03,y0+a*H,q[1]+q[3]*.03),(q[0]+q[2]*.03,y0+b*H,q[1]+q[3]*.03),(p[0]+p[2]*.03,y0+b*H,p[1]+p[3]*.03)],[(p[2],0,p[3]),(q[2],0,q[3]),(q[2],0,q[3]),(p[2],0,p[3])],VIT,[[0,1,2],[0,2,3]])
        if nx:
            for x,z,u,v_ in tour_(A,ban[3] if len(ban)>3 else 1.6):
                if x>=xm+.05:m.barre((x+u*.03,y0+a*H,z+v_*.03),(x+u*.03,y0+b*H,z+v_*.03),.055,co,4)
    if fen and nx:
        h,l,pas=fen[:3];yc=y0+H*(fen[3] if len(fen)>3 else .56);r=min(h,l)*.32;K=[(l/2-r+r*np.cos(a),h/2-r+r*np.sin(a)) for a in(0,.8,pi/2)];K=K+[(-a,b) for a,b in K[::-1]];K=K+[(a,-b) for a,b in K[::-1]]
        for x,z,u,v in tour_(A,pas):
            C=np.array([x+u*.035,yc,z+v*.035]);T=np.array([-v,0,u]);m.add([C]+[C+T*a+[0,b,0] for a,b in K],(u,0,v),VIT if len(fen)<5 else fen[4],[[0,i+1,(i+1)%len(K)+1] for i in range(len(K))])
    elif fen:h=fen[0]/H;f=fen[3] if len(fen)>3 else .56;pont_b(m,A,y0+H*(f-h/2),y0+H*(f+h/2),VITF)
    if toit:anneau(m,A,[(-.05,y1),(e,y1),(e+ep*.30,y1+ep*.45),(e,y1+ep),(e-.25,y1+ep*1.05)] if nx else [(e,y1),(e,y1+ep)],toit);dessus(m,A,y1+ep*1.05,sol or sb(toit,.96),e-.25 if nx else e)
    if nx and ram:q=[(a[0]+a[2]*e*.8,y1+ep,a[1]+a[3]*e*.8) for a in A];rambarde(m,q+q[:1],ram)
    return A
def pont_b(m,A,a,b,co):
    for i in range(len(A)):p,q=A[i],A[(i+1)%len(A)];m.add([(p[0]+p[2]*.03,a,p[1]+p[3]*.03),(q[0]+q[2]*.03,a,q[1]+q[3]*.03),(q[0]+q[2]*.03,b,q[1]+q[3]*.03),(p[0]+p[2]*.03,b,p[1]+p[3]*.03)],[(p[2],0,p[3]),(q[2],0,q[3]),(q[2],0,q[3]),(p[2],0,p[3])],co,[[0,1,2],[0,2,3]])
def tour_(A,pas):
    """des points reguliers le long du tour, chaque cote droit rempli pour lui-meme"""
    k=len(A);L=[]
    for i in range(k):
        p,q=A[i],A[(i+1)%k];l=np.hypot(*(q[:2]-p[:2]));n=int(l/pas) if l>pas*1.2 else 0
        for j in range(n):t=(j+.5)/n;L.append((*(p[:2]+(q[:2]-p[:2])*t),*((p[2:]+q[2:])/max(1e-6,np.linalg.norm(p[2:]+q[2:])))))
    # les coins : un point tous les pas aussi
    for z in(1,-1):
        c=[a for a in A if a[3]*z>.02 and a[2]>.02 or (a[2]>.98 and z>0)];c=[a for a in c];d=0
        for a,b in zip(c[:-1],c[1:]):
            l=np.hypot(*(b[:2]-a[:2]));d+=l
            if d>=pas*.95 and l<=pas*1.2:L.append(tuple(b));d=0
    return L
def tube(m,S,co,n=16,bout=None):
    """des ovales empiles : x, y, demi-longueur, demi-largeur"""
    A=np.arange(n+1)*2*pi/n;G=np.array([[(x+a*np.cos(t),y,b*np.sin(t)) for t in A] for x,y,a,b in S]);k=n+1
    N=np.array([[(np.cos(t)/max(a,.01),0,np.sin(t)/max(b,.01)) for t in A] for x,y,a,b in S]).reshape(-1,3);N/=np.linalg.norm(N,axis=1)[:,None]
    m.add(G.reshape(-1,3),N,co,[t for i in range(len(S)-1) for j in range(n) for t in((i*k+j,i*k+j+1,(i+1)*k+j+1),(i*k+j,(i+1)*k+j+1,(i+1)*k+j))])
    if bout:x,y,a,b=S[-1];m.add([(x,y,0)]+[(x+a*np.cos(t),y,b*np.sin(t)) for t in A],(0,1,0),bout,[[0,j+1,j+2] for j in range(n)])
def chem(m,nx,x,y,h,a,b,inc=.12,co=PEINT,tete=NOI,bandes=(),z=0):
    """une cheminee : fut penche vers l'arriere, tete noire, bandes, tuyau de sirene"""
    g=M();f=lambda t,k=1.:(x-inc*h*t,y+h*t,a*k,b*k);n=20 if nx else 8;tube(g,[f(0),f(.76)],co,n);tube(g,[f(.76,1.01),f(.985,1.01)],tete,n);tube(g,[f(.985,1.05),f(1.0,1.05)],tete,n,(.08,.08,.09,0));[tube(g,[f(t0,1.02),f(t1,1.02)],c_,n) for t0,t1,c_ in(bandes if nx else())]
    if nx:g.barre((x+a*1.08,y,0),(x+a*1.08-inc*h*.8,y+h*.82,0),.05+.03*a,LAI,6);[g.barre((x+a*q,y,s*b*.9),(x+(a+1.4)*q,y-.02+0,s*(b+1.1)),.03,FER,3) for q in(-1,1) for s in(-1,1)] if 0 else 0
    P,N,C,I=g.fin();m.add(P+[0,0,z],N,C,I)
def mat(m,nx,x,y,h,r=.14,co=BOI,ver=0,hau=0,w=0,yb=None,fl=0):
    m.barre((x,y,0),(x,y+h,0),r,co,8 if nx else 4)
    if nx:mo.boule(m,x,y+h-.1,0,r*1.5,r*3,LAI,8)
    if ver and nx:m.barre((x,y+h*ver,-1.1-r*4),(x,y+h*ver,1.1+r*4),r*.55,co,6)
    if hau and nx:[m.barre((x+d,yb if yb is not None else y,s*w),(x,y+h*hau,0),.028,NOI,3) for s in(-1,1) for d in(-1.1,0,1.1)]
def feu(m,x,y,z,co):mo.boule(m,x,y,z,.10,.2,co,7)
def drapeau(m,nx,x,y,h=2.,inc=-.35,l=1.5):
    m.barre((x,y,0),(x+inc*h,y+h,0),.05,BOI,5)
    if not nx:return
    X=x+inc*h
    for i,c in enumerate((BLU,BLC,ROU)):
        a,b=-l/3*i,-l/3*(i+1);P=[(X+a,y+h-.05-.03*i,.10*np.sin(i*1.7)),(X+b,y+h-.08-.03*i,.10*np.sin((i+1)*1.7)),(X+b,y+h-.08-.03*i-l*.62,.10*np.sin((i+1)*1.7)),(X+a,y+h-.05-.03*i-l*.62,.10*np.sin(i*1.7))];[m.add(np.array(P)+[0,0,.008*s],(0,0,s),c,[[0,1,2],[0,2,3]]) for s in(-1,1)]
def canot(m,nx,x,y,z,l=6.,co=BLC,toi=ORA,bos=1):
    """un canot de sauvetage, bache comprise, sous ses bossoirs"""
    s=np.sign(z);q=l/2;g=M()
    if not nx:loft(m,[(x-q,.25,y+.25,y+.75,.6),(x-q*.5,.95,y,y+1.25,.6),(x+q*.5,.95,y,y+1.25,.6),(x+q,.25,y+.25,y+.75,.6)],toi,1);P=m.P[-3:];[p.__setitem__((slice(None),2),p[:,2]+z) for p in P];return
    loft(g,[(-q,.12,.42,.74,.8),(-q*.80,.62,.16,.80,.8),(-q*.35,.95,0,.80,.8),(q*.35,.95,0,.80,.8),(q*.78,.62,.14,.80,.8),(q,.10,.46,.76,.8)],co,3);loft(g,[(-q*.95,.18,.60,.82,.9),(-q*.6,.78,.62,1.18,.9),(0,.90,.62,1.36,.9),(q*.6,.78,.62,1.18,.9),(q*.93,.18,.62,.84,.9)],toi,3)
    if bos:[(g.barre((d,-1.0,-s*1.2),(d,1.7,-s*.9),.08,GRC,5),g.barre((d,1.7,-s*.9),(d,2.0,0),.08,GRC,5),g.barre((d,2.0,0),(d,1.0,0),.025,NOI,3)) for d in(-q*.62,q*.62)]
    P,N,C,I=g.fin();m.add(P+[x,y,z],N,C,I)
def gens(m,nx,L,ch=1):
    """des passagers : manteau, tete, chapeau ; L : (x, y, z)"""
    if not nx:return
    K=[(.24,.34,.54,0),(.72,.26,.22,0),(.30,.46,.36,0),(.86,.74,.48,0),(.44,.30,.42,0),(.26,.27,.31,0)]
    for i,(x,y,z) in enumerate(L):
        c=K[(i*5+2)%6];m.tour(x,z,[(.24,y),(.27,y+.5),(.23,y+.95),(.10,y+1.18),(0,y+1.2)],c,8);mo.boule(m,x,y+1.14,z,.155,.34,(.96,.78,.62,0),8)
        if not ch:m.tour(x-.02,z,[(.165,y+1.32),(.17,y+1.40),(.11,y+1.50),(0,y+1.52)],[BRU,(.85,.68,.36,0),NOI,(.55,.33,.18,0)][(i*3)%4],8)
        if ch:m.tour(x,z,[(.24,y+1.40),(.25,y+1.42),(.15,y+1.44),(.14,y+1.56),(0,y+1.60)],[NOI,TOI,BRU][i%3],8)
def voile(m,nx,a,b,c,d,creux,co=TOI,n=8,lai=0):
    """une voile gonflee entre quatre coins (bas, bas, haut, haut)"""
    a,b,c,d=[np.array(q,'f8') for q in(a,b,c,d)];n=n if nx else 3;no=np.cross(b-a,d-a);no/=max(1e-6,np.linalg.norm(no));T=np.linspace(0,1,n)
    G=np.array([[(a+(b-a)*u)*(1-v)+(d+(c-d)*u)*v+no*creux*np.sin(pi*u)**.8*np.sin(pi*min(1,v*.92+.05))**.7 for v in T] for u in T])
    for s in(1,-1):nappe(m,dehors(G,no*s)+no*s*.012,co if s>0 else sb(co,.93),False)
    if nx and lai:[m.barre(G[int(u*(n-1)),j]+no*.02,G[int(u*(n-1)),j+1]+no*.02,.02,sb(co,.82),3) for u in(.33,.66) for j in range(n-1)]
def vergue(m,nx,x,y,w,r=.10):m.barre((x,y,-w),(x,y,w),r,BRU,7 if nx else 3)
def panneaux(m,nx,L,w,h,co=BRU,yp=None,bach=1):
    """des ecoutilles : hiloire et couvercle bombe"""
    for x0,x1,y in L:
        if nx:mo.M if 0 else 0;b=plan(x0,x1,w,.35,.35,None,3);anneau(m,b,[(0,y),(0,y+h*.7),(-.12,y+h*.95),(-.5,y+h*1.05)],co);dessus(m,b,y+h*1.05,sb(co,1.08),-.5);[m.barre((x,y+h*1.05,-w+.3),(x,y+h*1.05,w-.3),.06,sb(co,.8),4) for x in np.arange(x0+1,x1-.5,1.5)]
        else:m.boite(x0,x1,y,y+h,-w,w,co,0)
def mats_ch(m,nx,x,y,h,bras=8.,co=TOI,dirs=(1,-1)):
    """un mat de charge et ses bigues"""
    m.barre((x,y,0),(x,y+h,0),.30,co,9 if nx else 4);m.barre((x,y+h*.80,-1.8),(x,y+h*.80,1.8),.16,co,6 if nx else 3)
    for d in dirs:
        for s in(-1,1):
            m.barre((x+d*.4,y+1.2,s*1.0),(x+d*bras,y+h*.72,s*1.6),.14,co,7 if nx else 3)
            if nx:m.barre((x+d*bras,y+h*.72,s*1.6),(x,y+h*.95,0),.03,NOI,3);m.barre((x+d*bras,y+h*.72,s*1.6),(x+d*bras,y+h*.30,s*1.6),.025,NOI,3);mo.boule(m,x+d*bras,y+h*.28,s*1.6,.16,.32,JAU,7)
def manche(m,x,y,z,r=.35,h=1.2,co=BLC):
    """une manche a air, gueule rouge vers l'avant"""
    m.tour(x,z,[(r*.62,y),(r*.62,y+h*.7),(r*.9,y+h*.85)],co,10);mo.boule(m,x,y+h*.62,z,r*1.05,r*2.0,co,11);P,N,C,I=(lambda g:(g.tour(0,0,[(r*.92,0),(r*.80,.02),(0,.03)],ROU,10),g.fin())[1])(M());m.add(np.c_[P[:,1]+x+r*.72,P[:,0]+y+h*.62+r,P[:,2]+z],np.tile((1.,0,0),(len(P),1)),C,I)
def bouee(m,x,y,z,s):
    A=np.arange(13)*pi/6;[m.barre((x+.30*np.cos(a),y+.30*np.sin(a),z+s*.05),(x+.30*np.cos(b),y+.30*np.sin(b),z+s*.05),.07,ROU if i%3 else BLC,5) for i,(a,b) in enumerate(zip(A[:-1],A[1:]))]
def tas(m,nx,x0,x1,w,y,h,co,k=0):
    """un tas arrondi : charbon, grain, sable"""
    n=14 if nx else 5;g=np.random.default_rng(k);X=np.linspace(0,1,n);Z=np.linspace(-1,1,9 if nx else 4);G=np.array([[(x0+(x1-x0)*u,y+h*(np.sin(pi*u)**.45)*np.sqrt(max(0,1-abs(v)**2.4))*(1+(.10*g.normal() if 0<u<1 and abs(v)<1 and nx else 0)),w*v) for v in Z] for u in X]);nappe(m,dehors(G,np.array([0,1.,0])),co,False)
def timon(m,nx,x,y,w,h,co=BLC,fen=(.75,1.1),toit=BUL,l=3.4,ram=0,ail=0):
    """une timonerie : vitres tout autour de l'avant, toit bombe"""
    A=pont(m,nx,x-l/2,x+l/2,w,y,y+h,co,rf=min(1.2,w*.8),rb=.35,lf=l*.32,ban=(.42,.86,x-l*.2,1.0),toit=toit,e=.28)
    if ail:[m.boite(x-l*.1,x+l*.35,y-.05,y+.10,*sorted((s*w,s*ail)),toit,.04) or (nx and m.boite(x-l*.1,x+l*.35,y+.1,y+1.0,*sorted((s*(ail-.10),s*ail)),co,.04)) for s in(-1,1)]
    if nx:feu(m,x+l*.15,y+h*.55,w+.12,(.25,.80,.45,0));feu(m,x+l*.15,y+h*.55,-w-.12,(.92,.25,.2,0))
    return A
def radar(m,nx,x,y,h=4.,co=BLC):
    m.barre((x,y,0),(x,y+h,0),.16,co,7 if nx else 4)
    if nx:[m.barre((x+d,y,s*.6),(x,y+h*.75,0),.07,co,5) for d,s in((-.9,-1),(-.9,1))];m.boite(x-.1,x+.1,y+h*.72,y+h*.80,-1.3,1.3,GRC,.03);m.barre((x,y+h*.55,-1.6),(x,y+h*.55,1.6),.05,co,4);mo.boule(m,x-.9,y+h*.35,0,.55,1.1,BLC,12)
exec(open(D+'/bateaux_liste.py').read())
def dessiner(k,fin=1):
    FIN[0]=bool(fin);m=M();BAT[k](m,bool(fin));P,N,C,I=m.fin();return P.astype('f4'),N,C,I
if __name__=='__main__':
    O=sys.argv[1];J=json.load(open(O+'/sim.json'));F=open(O+'/vehicules.mp4','ab');F.seek(0,2);to=0;tr=[]
    for k in BAT:
        if 'b_'+k not in J['formes']:print('bateau inconnu',k);continue
        T=[]
        for fin in(1,0):P,N,C,I=dessiner(k,fin);z,e=range_(P,N,C,I);T.append([F.tell(),len(z),*e]);F.write(z);to+=len(z);tr.append(len(I))
        J['formes']['b_'+k]=T
    F.close();json.dump(J,open(O+'/sim.json','w'),ensure_ascii=False,separators=(',',':'));print('bateaux redessines',len(BAT),'triangles',int(np.mean(tr[::2])),'au plus',max(tr[::2]),'de loin',int(np.mean(tr[1::2])),'Mo',round(to/1e6,2))
