# autos_neuves.py dossier : les autos du garage redessinees, carrosserie lisse et ronde, vitres, calandres, phares et pare-chocs de chaque modele.
# Le dossier contient vehicules.mp4 et sim.json : les nouvelles formes s'ajoutent au premier, le second les designe. Les roues gardent leur place.
import numpy as np,json,sys,re,os
D=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,D+'/bat')
from pieces import M,FIN,arc,galet,balaye;import mobilier as mo
from cuisson import range_
from scipy.interpolate import PchipInterpolator as PC
pi=np.pi;ARC=1.12;PEINT=(1.,1.,1.,1);NOIR=(.12,.13,.15,0);PNEU=(.13,.135,.15,0);CHR=(.83,.86,.88,0);JANTE=(.80,.83,.85,0);VIT=(.498,.753,.894,0);VITF=(.36,.55,.70,0);PHA=(1.,.95,.72,0);ROUG=(.80,.16,.13,0);ORA=(.97,.58,.16,0);GRI=(.55,.58,.61,0);CREM=(.95,.92,.83,0);PLQ=(.96,.95,.90,0);JAU=(.96,.80,.30,0);FOND=(.17,.18,.20,0);BLA_=(1.,.99,.90,0)
h_=lambda s:tuple(int(s[i:i+2],16)/255 for i in(1,3,5))+(0,)
sb=lambda c,k:tuple(min(1,v*k) for v in c[:3])+(c[3],)
class Corps:
    """la carrosserie : pour chaque x, une section en travers. bas et haut du flanc, ligne de caisse, toit, largeurs"""
    def __init__(s,q):
        s.q=q;L=q['L'];a,b=-L/2,L/2;s.a,s.b=a,b;H=q['H'];s.R=q['R']
        f=lambda P:PC([p[0] for p in P],[p[1] for p in P],extrapolate=True)
        s.yb=f(q['capot']);s.yr=f(q['toit']);s.x0,s.x1=q['toit'][0][0],q['toit'][-1][0]      # x0 bas de lunette, x1 bas de pare-brise
        s.pl=f(q['plan']) if q.get('plan') else None;s.w=q['W']/2;s.y0=q.get('bas',.24);s.rn,s.rt=q.get('nez',.42),q.get('cul',.34)
    def bout(s,x):
        """arrondi vu de dessus et de cote : 1 au milieu, plus petit au nez et a l'arriere"""
        d=np.minimum(1,(s.b-x)/s.rn);e=np.minimum(1,(x-s.a)/s.rt);k=lambda u:np.sqrt(np.clip(1-(1-np.clip(u,0,1))**2,0,1));return k(d)*k(e)
    def bas(s,x):
        y=s.y0+(1-s.bout(x))*.10
        for c,cy,r in s.R:
            R=r*ARC;d=np.abs(x-c)
            if d<R and not(s.q.get('cache') and c<0):y=max(y,cy+np.sqrt(R*R-d*d))
        return y
    def aile(s,x):      # le dos de l'aile passe toujours au-dessus de la roue, meme quand le capot plonge
        y=0
        for c,cy,r in s.R:
            R=r*ARC+.075;d=abs(x-c)
            if d<R*1.5:y=max(y,cy+R*np.cos(min(1,d/(R*1.5))*pi/2)**.55)
        return y
    def larg(s,x):
        if s.pl is not None:return float(s.pl(np.clip(x,s.a,s.b)))*(.90+.10*s.bout(x))
        return s.w*(.80+.20*s.bout(x))*(1-.035*((x-(s.a+s.b)/2)/(s.b-s.a)*2)**2)
    def haut(s,x):
        y=float(s.yb(np.clip(x,s.a,s.b)));m=s.y0+.52*(y-s.y0);return m+(y-m)*(.70+.30*s.bout(x))
    def flanc(s,x,n=9):      # du bas de caisse au milieu du capot : (z, y)
        y0,y1,w=s.bas(x),s.haut(x),s.larg(x);h=y1-y0;r=min(s.q.get('ep',.15),(y1-s.y0)*.42);cr=s.q.get('bomb',.05)*s.bout(x)
        yc=y1;y1=y1 if s.pl is not None else max(y1,s.aile(x))
        P=[]
        for t in(0,.5,1):y=y0+t*max(.0,(y1-r-y0));u=(y-s.y0)/max(.1,y1-r-s.y0);P.append((w*(.945+.055*np.sin(pi*np.clip(u,0,1)**.8)),y))
        w1=P[-1][0]
        if y0>y1-r:P=[(w1,y1-r)]*3
        nb=len(P)
        for a in(.35,.75,1.15,pi/2):P.append((w1-r+r*np.cos(a),y1-r+r*np.sin(a)))
        
        if y0>y1-r:      # l'arc de roue mord dans l'arrondi de l'aile : le bord suit la peau
            t=np.arcsin(np.clip((y0-(y1-r))/r,0,.999));b_=(w1-r+r*np.cos(t),y0);P=[p if p[1]>y0 else b_ for p in P]
        P+=[((w1-r)*.62,yc+(y1-yc)*.30+cr*.6),(0,yc+cr)]
        return np.array(P)
    def lg(s,x):q=s.q;return min(s.larg(x)-.035,s.flanc(x)[:,0].max()-.03,s.w*q.get('vb',.93)),s.w*q.get('vh',.74)      # demi-largeur de l'habitacle en bas et en haut
    def serre(s,x):      # l'habitacle : (z, y) du bas de vitre au milieu du toit
        yb=s.haut(x)-.03;y=max(float(s.yr(x)),yb+.004);h=y-yb;wb,wh=s.lg(x);H=s.q['H']-s.haut((s.x0+s.x1)/2);w=wb+(wh-wb)*min(1,h/H);r=min(s.q.get('rt',.13),h*.48);cr=.05*min(1,h/.3);dw=(wb-w)/max(h,1e-3)
        Q=s.flanc(x);k=int(np.argmax(Q[:,0]));ys=min(yb,float(np.interp(wb,Q[:k-1 if k else None:-1,0],Q[:k-1 if k else None:-1,1]))-.02);P=[(wb,ys),(wb-dw*(h-r)*.5,yb+(h-r)*.5),(wb-dw*(h-r),y-r)];z0=P[-1][0]
        for a in(.4,.8,1.2,pi/2):P.append((z0-r+r*np.cos(a),y-r+r*np.sin(a)))
        P+=[((z0-r)*.5,y+cr*.75),(0,y+cr)];return np.array(P)
def nappe(m,G,co,sym=True):
    """grille de points G[i][j] cousue en peau lisse, avec son reflet de l'autre cote"""
    G=np.asarray(G,'f8');a,b=G.shape[:2];du=np.gradient(G,axis=0) if a>1 else G*0;dv=np.gradient(G,axis=1);n=np.cross(du,dv);l=np.linalg.norm(n,axis=2,keepdims=True)
    for _ in range(3):      # un point sans direction prend celle de son voisin
        z=l[...,0]<1e-7
        if not z.any():break
        n[z]=(np.roll(n,1,1)+np.roll(n,-1,1)+np.roll(n,1,0)+np.roll(n,-1,0))[z];l=np.linalg.norm(n,axis=2,keepdims=True)
    n=n/np.maximum(l,1e-9);c=G.reshape(-1,3).mean(0);I=[t for i in range(a-1) for j in range(b-1) for t in((i*b+j,(i+1)*b+j,(i+1)*b+j+1),(i*b+j,(i+1)*b+j+1,i*b+j+1))]
    C=np.asarray(co,'f8');C=np.tile(C,(a*b,1)) if C.ndim==1 else C.reshape(-1,4)
    for s in((1,-1) if sym else (1,)):m.add(G.reshape(-1,3)*[1,1,s],n.reshape(-1,3)*[1,1,s],C,I)
def dehors(G,ref):      # la grille regarde dehors
    G=np.asarray(G,'f8');n=np.cross(np.gradient(G,axis=0),np.gradient(G,axis=1));return G if (n*ref).sum()>0 else G[::-1]
def stations(K,n=30):
    X=set(np.linspace(K.a,K.b,n).round(4));
    for t in(.02,.06,.13,.24,.4,.6,.8):X.add(round(K.b-K.rn*t,4));X.add(round(K.a+K.rt*t,4))
    for c,cy,r in K.R:
        for u in np.linspace(0,pi,10):X.add(round(c+r*ARC*np.cos(u),4))
        X.add(round(c+r*ARC+.012,4));X.add(round(c-r*ARC-.012,4))
    X=sorted(X);o=[X[0]]
    for x in X[1:]:
        if x-o[-1]>.012:o.append(x)
    o[-1]=X[-1];return o
def panneau(m,K,f,xs,lo,hi,co,e=.008,n=3,no=(0,0,1)):
    """un morceau de peau pose juste au-dessus de la carrosserie ; lo et hi : bornes entre 0 et 1 selon x"""
    G=[]
    for x in xs:a,b=lo(x),hi(x);G.append([f(x,a+(b-a)*t) for t in np.linspace(0,1,n)])
    G=dehors(G,np.array(no));d=np.cross(np.gradient(G,axis=0),np.gradient(G,axis=1));d/=np.maximum(1e-9,np.linalg.norm(d,axis=2,keepdims=True));return G+d*e
def poly_(P,t):      # point a la fraction t de la longueur d'une ligne brisee
    P=np.asarray(P);l=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];t*=l[-1];return np.array([np.interp(t,l,P[:,0]),np.interp(t,l,P[:,1])])
def face_(g,prof,co,n):
    """une piece tournee qui regarde toujours vers l'exterieur, meme creuse"""
    j=M();j.tour(0,0,prof,co,n);j.N=[q if np.asarray(q)[:,1].mean()>0 else -np.asarray(q) for q in j.N];P,N,C,I=j.fin();g.add(P,N,C,I)
def roue(m,x,y,r,z,s,ench=False,jante=JANTE,etr=False,fin=1):
    """s : le cote ; pneu gonfle, jante bombee, moyeu"""
    l=.20 if not etr else .13;g=M()
    if fin:q=M();q.tour(0,0,[(r*.87,-l/2),(0,-l/2-.004)],(.20,.21,.23,0),12);q.N=[v if np.asarray(v)[:,1].mean()<0 else -np.asarray(v) for v in q.N];g.add(*q.fin());g.tour(0,0,[(r*.86,-l/2),(r*.985,-l*.32),(r,0),(r*.985,l*.32),(r*.89,l/2),(r*.64,l/2)],PNEU,18);face_(g,[(r*.66,l/2+.002),(r*.52,l/2-.026),(r*.22,l/2-.012),(r*.18,l/2+.012),(0,l/2+.022)],jante,14)
    else:g.tour(0,0,[(r*.97,-l/2),(r,l*.4),(r*.62,l/2)],PNEU,9);face_(g,[(r*.64,l/2),(0,l/2+.01)],jante,9)
    for i in range(5 if fin else 0):a=i*2*pi/5;b=M();b.boite(-r*.05,r*.05,r*.27,r*.50,0,.02,sb(jante,.62),.0);P,N,C,I=b.fin();c,s_=np.cos(a),np.sin(a);u,v=P[:,0]*c-P[:,1]*s_,P[:,0]*s_+P[:,1]*c;g.add(np.c_[u,P[:,2]*0+l/2-.012,v],np.tile((0,1,0),(len(P),1)),C,I)
    P,N,C,I=g.fin();z0=z-l/2;m.add(np.c_[P[:,0]+x,P[:,2]+y,s*(P[:,1]+z0)],np.c_[N[:,0],N[:,2],s*N[:,1]],C,I)
def oeil(m,x,y,z,r,co=PHA,cer=CHR,p=.05,inc=0.):
    if not FIN[0]:return pave(m,x,y-r*.9,y+r*.9,z-r*.9,z+r*.9,co,.05)
    if r<.04:return mo.boule(m,x+.01,y-r,z,r,r*2,co,6)
    """un phare rond tourne vers l'avant (x) ou l'arriere (inc = pi)"""
    s=1 if inc==0 else -1;g=M();g.tour(0,0,[(r*1.16,-.05),(r*1.18,p*.35),(r*1.02,p*.62)],cer,16);g.tour(0,0,[(r*1.02,p*.55),(r*.80,p*.95),(r*.45,p*1.25),(0,p*1.38)],co,16);P,N,C,I=g.fin();m.add(np.c_[s*P[:,1]+x,P[:,2]+y,P[:,0]+z],np.c_[s*N[:,1],N[:,2],N[:,0]],C,I)
def pave(m,x,y0,y1,z0,z1,co,e=.03,s=1,r=.03):
    """une plaque aux coins ronds, face a l'avant (s=1) ou a l'arriere"""
    b=M();b.boite(z0,z1,y0,y1,-.06,e,co,r);P,N,C,I=b.fin();m.add(np.c_[x+s*P[:,2],P[:,1],P[:,0]],np.c_[s*N[:,2],N[:,1],N[:,0]],C,I)
def suit(K,z,y,s):      # le x de la peau a l'avant (s=1) ou a l'arriere, a cette largeur et cette hauteur
    if not hasattr(K,'tab'):
        K.tab={}
        for e in(1,-1):
            X=(K.b if e>0 else K.a)-e*np.r_[np.linspace(0,.12,14),np.linspace(.135,1.5,80)];Q=[K.flanc(x) for x in X];K.tab[e]=(X,[P[:,0].max() for P in Q],[(P[::-1,0],P[::-1,1]) for P in Q])
    X,W,Q=K.tab[s]
    for i,x in enumerate(X):
        if W[i]>=abs(z):
            h=np.interp(abs(z),*Q[i])
            if h>=y:
                if i and W[i-1]>=abs(z):h0=np.interp(abs(z),*Q[i-1]);return float(X[i-1]+(x-X[i-1])*np.clip((y-h0)/max(1e-6,h-h0),0,1))
                return float(x)
    return float(X[-1])
def verre(m,K,z0,z1,y0,y1,co,s=1,e=.016,nz=5,ny=4):
    """un feu qui epouse la carrosserie, aux coins ronds, avec sa tranche"""
    if not FIN[0]:nz,ny=2,2
    G=[]
    for v in np.linspace(0,1,ny):
        k=1-.07*(abs(v-.5)*2)**3;L=[]
        for u in np.linspace(-1,1,nz):z=(z0+z1)/2+u*(z1-z0)/2*k;y=y0+(y1-y0)*(v-(.0 if abs(u)<.99 else .05*(v-.5)));L.append((suit(K,z,y,s)+s*e,y,z))
        G.append(L)
    G=np.array(G);nappe(m,dehors(G,(s,.3,0)),co,False)
    B=np.vstack([G[0],G[1:,-1],G[-1][::-1][1:],G[:0:-1,0][1:],G[:1,0]]);c=G.reshape(-1,3).mean(0)
    for a,b in zip(B[:-1],B[1:]):n=(a+b)/2-c;n[0]=0;m.quad(a,b,b-[s*.05,0,0],a-[s*.05,0,0],sb(co,.8),n/max(1e-6,np.linalg.norm(n)))
def s_base(K,x):return K.haut(x)-.03
def moderne(q,m=None):
    m=m or M();K=Corps(q);sep=K.pl is not None;RO=K.R;K.R=[] if sep else K.R;pe=q['pe'];to=q.get('toitc') or pe;nx=q.get('fin',1)
    X=stations(K,30 if nx else 12) if nx else sorted({*np.linspace(K.a,K.b,6).round(3),*[round(K.b-K.rn*t,3) for t in(.1,.4)],*[round(K.a+K.rt*t,3) for t in(.1,.4)],*[round(c+r*ARC*np.cos(u),3) for c,_,r in K.R for u in np.linspace(0,pi,4)]})
    G=[[(x,y,z) for z,y in K.flanc(x)] for x in X];G=np.array(G);G=G if nx else G[:,[0,2,4,6,8]];nappe(m,dehors(G,(0,.6,1)),pe)
    for x,s in((K.b,1),(K.a,-1)):      # le nez et l'arriere
        P=K.flanc(x);P=np.vstack([P,P[::-1][1:]*[-1,1]]);c=(0,P[:,1].mean());m.add([(x+s*.03,c[1],0)]+[(x,y,z) for z,y in P],[(s,0,0)]+[(s*.9,.25*np.sign(y-c[1]),.35*np.sign(z)) for z,y in P],pe,[[0,i+1,i+2] for i in range(len(P)-1)]+[[0,len(P),1]])
    # dessous et passages de roue
    b0=K.y0+.03;m.quad((K.a+.25,b0,-K.w*.86),(K.b-.25,b0,-K.w*.86),(K.b-.25,b0,K.w*.86),(K.a+.25,b0,K.w*.86),FOND,(0,-1,0))
    for c,cy,r in K.R:
        if q.get('cache') and c<0:continue
        R=r*ARC;A=np.linspace(0,pi,10 if nx else 5);w=K.w
        for s in(1,-1):
            zi=s*(w-.42);m.add([(c+R*np.cos(a),cy+R*np.sin(a),z) for a in A for z in(s*(K.flanc(c+R*np.cos(a))[0][0]-.004),zi)],[(-np.cos(a),-np.sin(a),0) for a in A for _ in(0,1)],FOND,[t for i in range(len(A)-1) for t in((2*i,2*i+1,2*i+3),(2*i,2*i+3,2*i+2))]);m.add([(c,cy,zi)]+[(c+R*np.cos(a),cy+R*np.sin(a),zi) for a in A],(0,0,s),FOND,[[0,i+1,i+2] for i in range(len(A)-1)])
            if nx and not q.get('cache') or nx and c>0:      # le bord de l'aile, un petit bourrelet
                for a0,a1 in zip(A[:-1],A[1:]):
                    p=lambda a,u,v:(c+(R+u)*np.cos(a),cy+(R+u)*np.sin(a),s*(K.flanc(c+R*np.cos(a))[0][0]+v-.004))
                    m.quad(p(a0,0,0),p(a1,0,0),p(a1,.02,.022),p(a0,.02,.022),pe,(-np.cos(a0)*.3,-np.sin(a0)*.3,s));m.quad(p(a0,.02,.022),p(a1,.02,.022),p(a1,.05,-.004),p(a0,.05,-.004),pe,(np.cos(a0)*.4,np.sin(a0)*.4,s*.9))
    if q.get('sieges'):
        capote(m,K,q,nx)
        (vieux(m,K,q,nx,RO) if sep else face(m,K,q,nx))
        for c,cy,r in RO:
            for s in(1,-1):roue(m,c,cy,r,q['W']/2-.035 if sep else K.larg(c)-.005,s,jante=q.get('jante',JANTE),etr=q.get('etroit',False),fin=nx)
        return m
    # l'habitacle et ses vitres
    Y=np.array(sorted({*np.linspace(K.x0,K.x1,16 if nx else 3).round(4),*[round(p[0],4) for p in q['toit']]}));T=np.array([[(x,y,z) for z,y in K.serre(x)] for x in Y]);T=T if nx else T[:,[0,2,4,6,8]];nappe(m,dehors(T,(0,.6,1)),to)
    H=q['H'];xr,xf=q['toit'][q.get('ir',1)][0],q['toit'][-2][0];mg=.055
    def cote(x,t):P=K.serre(x);a=np.array((P[0][0],s_base(K,x)));z,y=a+(P[2]-a)*(.10+.86*t);return x,y,z
    dv=q.get('vf',(K.x0,K.x1));mont=q.get('mont',[0.]);bx=[dv[0]+(.10 if q.get('lat',1) else 0)]+list(mont)+[dv[1]-.10]
    def fen(xa,xb,co=VIT):
        r=.07;xs=np.unique(np.r_[xa+r*(1-np.cos(np.linspace(0,pi/2,4))),np.linspace(xa+r,xb-r,5 if nx else 3),xb-r*(1-np.cos(np.linspace(0,pi/2,4)))])
        def bord(x):d=min(x-xa,xb-x);return 0 if d>=r else r-np.sqrt(max(0,r*r-(r-d)**2))
        def lim(x,haut):P=K.serre(x);h=max(.02,(P[2]-P[0])[1]);e=min(.46,bord(x)/h);return 1-e if haut else e
        xs=[x for x in xs if K.serre(x)[2,1]-K.serre(x)[0,1]>.05]
        if len(xs)>1:[nappe(m,panneau(m,K,cote,xs,lambda x:lim(x,0),lambda x:lim(x,1),co,.010,3),co)]
    xg=lambda x,p:x
    for i in range(len(bx)-1):fen(bx[i]+(.035 if i else 0),bx[i+1]-(.035 if i<len(bx)-2 else 0),VIT)
    def dessus(x,t):P=K.serre(x);z=P[6][0]*1.0;y=np.interp(abs(t),[0,.5,1],[P[8][1],P[7][1],P[6][1]]);return x,y,z*t
    for (xa,xb),av in(((xf+min(.03,.2*(K.x1-xf)),K.x1-min(.045,.25*(K.x1-xf))),1),((K.x0+.045,xr-.03),0)):
        if abs(xb-xa)<(.02 if av else .07):
            # lunette droite : une vitre collee a l'arriere
            x=K.x0;P=K.serre(xr);yb=K.haut(x);pave(m,x+.0,yb+.06,P[3][1]-.03,-P[3][0]+.10,P[3][0]-.10,VIT,.012,1 if av else -1,.06);continue
        xs=np.linspace(xa,xb,6 if nx else 3);G=[[dessus(x,t) for t in np.linspace(-.93,.93,7 if nx else 3)] for x in xs];G=dehors(G,(0,1,0));n=np.cross(np.gradient(G,axis=0),np.gradient(G,axis=1));n/=np.maximum(1e-9,np.linalg.norm(n,axis=2,keepdims=True));nappe(m,G+n*.012,VIT if av or not q.get('volet') else NOIR,False)
        if av and nx and q['an']>1920:      # essuie-glaces
            for z in(-.28,.18):a,b=np.array(dessus(K.x1-.06,0)),np.array(dessus(xf+.30*(K.x1-xf),0));lz=abs(dessus(xf+.3*(K.x1-xf),.80)[2]);a[2],b[2]=z*min(1,lz/.55),min(z+.30,lz) if z>0 else min(z+.30,lz-.35);m.barre(a+[.02,.035,0],b+[.02,.040,0],.011,NOIR,4)
    if nx:
        # portes, poignees, bas de caisse et retroviseurs
        cr,cf=RO[0],RO[-1]
        for i,x in enumerate(q.get('portes',[bx[1],bx[-1]-.02])):
            x=x if q.get('camion') else float(np.clip(x,cr[0]+cr[2]*ARC+.05,cf[0]-cf[2]*ARC-.06))
            for s in(1,-1):
                P=[p for p in K.flanc(x)[:5]];[m.barre((x,a[1],s*(a[0]+.002)),(x,b[1],s*(b[0]+.002)),.0075,sb(NOIR,1.1),4) for a,b in zip(P[:-1],P[1:]) if np.hypot(a[0]-b[0],a[1]-b[1])>.01]
        for x in q.get('poig',[bx[i]+.16 for i in range(1,len(bx)-1)]):
            for s in(1,-1):y=K.haut(x)-.17;b=M();b.boite(-.075,.075,-.018,.018,-.01,.03,q.get('chr',CHR),.01);P,N,C,I=b.fin();m.add(P*[1,1,s]+[x,y,s*(K.larg(x)*.995)],N*[1,1,s],C,I)
        if q.get('bag'):
            for s in(1,-1):
                xs=[x for x in np.linspace(K.a+.22,K.b-.22,20) if K.bas(x)<q['bag']-.05]
                for a,b in zip(xs[:-1],xs[1:]):
                    if b-a<.45:m.barre((a,q['bag'],s*(K.larg(a)*1.0)),(b,q['bag'],s*(K.larg(b)*1.0)),.018,q.get('bagc',CHR),5)
        for s in(1,-1) if q['an']>1945 else ():
            x=K.x1-.20;P=K.serre(x);z=P[0][0];y=P[0][1]+.07;m.barre((x,y-.03,s*z),(x,y+.02,s*(z+.11)),.018,q.get('chr',CHR),5);b=M();r=q.get('retror',.075);b.tour(0,0,[(0,-.035),(r*.9,-.03),(r,.0),(r*.8,.05),(0,.075)],pe if q.get('chr',CHR)!=CHR else CHR,12);P_,N,C,I=b.fin();m.add(np.c_[P_[:,1],P_[:,2]*.75,P_[:,0]*1.15]+[x,y+.05,s*(z+.15)],np.c_[N[:,1],N[:,2],N[:,0]],C,I)
        if not q.get('camion'):m.barre((K.a+.06,K.y0+.02,K.w*.45),(K.a-.05,K.y0+.01,K.w*.45),.028,GRI,7)
    (vieux(m,K,q,nx,RO) if sep else face(m,K,q,nx))
    for c,cy,r in RO:
        for s in(1,-1):roue(m,c,cy,r,q['W']/2-.035 if sep else K.larg(c)-(.075 if q.get('cache') and c<0 else .005),s,jante=q.get('jante',JANTE),etr=q.get('etroit',False),fin=nx)
    return m
def face(m,K,q,nx):
    """phares, calandre, feux, pare-chocs, plaques"""
    pe=q['pe'];pc=q.get('pc','c');co={'c':CHR,'n':(.24,.25,.27,0),'p':pe,'g':(.42,.44,.47,0)}[pc];yh=lambda s:K.haut(K.b-.20 if s>0 else K.a+.18)
    for s in((1,) if q.get('camion') else (1,-1)):      # pare-chocs : une barre ronde qui epouse le nez
        y=q.get('yp',.40);ep=q.get('epc',.055 if pc=='c' else .085);xe=K.b if s>0 else K.a;ld=.34 if q['an']>1970 else .20;D_=[];zz=K.larg(xe)
        for z in np.linspace(0,zz*.86,3 if nx else 2):D_.append((xe+s*(.045-.03*(z/zz)**2),z,1.,0.))
        for d in ((.0,.05,.12,.22,ld) if nx else (.02,ld)):x=xe-s*d;u=min(1,d/.10);D_.append((x+s*.02*(1-u),K.larg(x)+.018*u+.004,1-u*.98,u))
        D_=[(x,-z,a,-b) for x,z,a,b in D_[:0:-1]]+D_
        G=[[(x+s*ep*.62*np.cos(t)*a,y+ep*np.sin(t),z+ep*.5*np.cos(t)*b) for t in np.linspace(-1.75,1.75,6 if nx else 3)] for x,z,a,b in D_];G=dehors(G,(s,0,0));nappe(m,G,co,False)
        if nx:pave(m,(K.b if s>0 else K.a)+s*(.045+ep*.62),y-.045 if pc!='c' else y-.12,y+.045 if pc!='c' else y-.03,-.23,.23,PLQ if q['an']>1992 or s>0 and q['an']<1965 else JAU if s<0 and q['an']>1950 else PLQ,.018,s,.01)
    y=q.get('yf',.66);z=q.get('zf',K.w*.70);t=q.get('ph','r');r=q.get('rf',.10)
    for s in(1,-1):
        x=suit(K,z,y,1)
        if t=='r':oeil(m,x-.02,y,s*z,r)
        elif t=='R':oeil(m,x+.02,y+.03,s*z,r,p=.09)
        elif t=='d':oeil(m,x-.02,y,s*z,r*.85);oeil(m,suit(K,z*.68,y,1)-.02,y,s*z*.68,r*.85)
        elif t=='v':verre(m,K,*sorted((s*(z-.17),s*(z+.12))),y-.085,y+.085,PHA,1,.018,6);nx and verre(m,K,*sorted((s*(z-.06),s*(z+.05))),y-.05,y+.05,BLA_,1,.026,3,3)
        else:
            w=q.get('lf',.17);verre(m,K,*sorted((s*(z-w),s*(z+w*.55))),y-r*.75,y+r*.75,PHA,1,.02,6)
            if nx and z+w*.62<K.larg(K.b)*.93:verre(m,K,*sorted((s*(z+w*.58),s*min(z+w*.92,K.larg(K.b)*.98))),y-r*.70,y+r*.70,ORA,1,.022,3,3)
        if t in 'rR' and nx and q['an']>1950:oeil(m,suit(K,z,y-.17,1)-.02,y-.17,s*z,.032,ORA,p=.02)
        if q.get('camion'):continue
        # feux arriere
        f=q.get('ar','v');ya=q.get('ya',y+.02);za=q.get('za',K.w*.76);xa=suit(K,za,ya,-1);l,hh={'v':(.085,.26),'h':(.21,.13),'p':(.075,.10),'b':(.09,.46),'V':(.12,.34)}[f];verre(m,K,*sorted((s*(za-l/2),s*(za+l/2))),ya-hh/2,min(ya+hh/2,K.haut(K.a+.10)+(.5 if f=='b' else .0)) if f!='b' else ya+hh/2,ROUG,-1,.022,4)
        if nx and f!='p':verre(m,K,*(sorted((s*(za-l/2),s*(za+l/2))) if f!='h' else sorted((s*(za-l*.95),s*(za-l*.55)))),ya-hh/2-(.0 if f=='h' else .075),ya-hh/2+(hh if f=='h' else -.01),ORA,-1,.020,3,3)
    g=q.get('gr','n');yg=q.get('yg',y);x=K.b
    if g=='b':      # barres horizontales, cadre chrome
        w=q.get('lg',.42);h=q.get('hg',.10);pave(m,x-.01,yg-h,yg+h,-w,w,CHR,.030,1,.05);pave(m,x,yg-h*.80,yg+h*.80,-w*.95,w*.95,(.20,.21,.24,0),.028,1,.04);nx and [m.barre((x+.032,yy,-w*.93),(x+.032,yy,w*.93),.010,CHR,5) for yy in yg+np.linspace(-.55,.55,q.get('nb',4))*h]
    elif g=='n':w=q.get('lg',.50);h=q.get('hg',.07);pave(m,x-.01,yg-h,yg+h,-w,w,(.16,.17,.19,0),.030,1,.04);nx and [m.barre((x+.024,yy,-w*.95),(x+.024,yy,w*.95),.009,(.36,.38,.41,0),4) for yy in yg+np.array((-.4,.4))*h]
    elif g=='o':      # ovale
        A=np.arange(19)*2*pi/18;w,h=q.get('lg',.34),q.get('hg',.13);[m.barre((x+.03,yg+h*np.sin(a),w*np.cos(a)),(x+.03,yg+h*np.sin(b),w*np.cos(b)),.018,CHR,6) for a,b in zip(A[:-1],A[1:])];m.add([(x+.028,yg,0)]+[(x+.028,yg+h*np.sin(a),w*np.cos(a)) for a in A],(1,0,0),(.20,.21,.24,0),[[0,i+1,i+2] for i in range(18)]);nx and [m.barre((x+.036,yg+h*v,-w*np.sqrt(1-v*v)*.95),(x+.036,yg+h*v,w*np.sqrt(1-v*v)*.95),.009,CHR,4) for v in(-.55,0,.55)]
    elif g=='m':[m.barre((K.b-.10,K.y0+.42+.0*z,z),(K.b+.02,K.y0+.40,z),.02,CHR,6) for z in(-.24,.24)];pave(m,x,yg-.03,yg+.03,-.27,.27,CHR,.03,1,.02)      # deux moustaches
    if nx and g!='x':e=.028;oeil(m,x+.026,yg if g in 'bno' else yg+.05,0,.032,CHR,p=.012) if q.get('embl',1) else None
    if q.get('fin2') and nx:      # ailerons d'epoque
        for s in(1,-1):m.barre((K.a+.10,K.haut(K.a+.25)+.05,s*K.w*.86),(K.a+.95,K.haut(K.a+.95)-.01,s*K.w*.90),.035,pe,8)
def aile_(m,L,zi,zo,co,nx,cr=.075):
    """une aile a part : une bande bombee le long d'un chemin [x, y], peinte dessus, sombre dessous"""
    L=np.array(L,'f8');U=np.clip(np.minimum(np.arange(len(L)),np.arange(len(L))[::-1])/2.5,.12,1);t=np.gradient(L,axis=0);t/=np.maximum(1e-9,np.hypot(*t.T))[:,None];n=np.c_[-t[:,1],t[:,0]];n*=np.sign(n[len(L)//2,1])or 1;V=np.linspace(0,1,7 if nx else 4)
    for s in(1,-1):
        for e,c in((0,co),(-.02,FOND)):
            G=[[(p[0]+q[0]*h,p[1]+q[1]*h,s*(zi+(zo-zi)*v)) for v in V for h in[u*cr*np.sqrt(max(0,1-(2*v-1)**4))-.05*(v>.99)+e]] for p,q,u in zip(L,n,U)];G=np.array(G);k=len(L)//2;nappe(m,dehors(G,(n[:,None,0:1]*np.array([1.,0,0])+n[:,None,1:2]*np.array([0,1.,0]))*(1 if e==0 else -1)),c,False)
def vieux(m,K,q,nx,RO):
    """ailes separees, marchepieds, calandre droite, phares sur pied"""
    pe=q.get('ailes') or q['pe'];W=q['W']/2;(cr,yr,rr),(cf,yf,rf)=RO[0],RO[-1];zo=W+.01;zi=W-q.get('la',.30);ym=q.get('ymp',.36);k=1.20;N=9 if nx else 5;pl=q.get('plate',0)
    A=np.linspace(q.get('av',.35),pi*.80,N);F=[(cf+rf*k*np.cos(a),yf+rf*k*np.sin(a)) for a in A];xe=cf-rf*k-.16;F+=[(xe+.05,yf+rf*.35),(xe-.10,ym+.03),(xe-.22,ym)]
    B=np.linspace(pi*.20,pi-q.get('ar_',.30),N);G=[(cr+rr*k*np.cos(a),yr+rr*k*np.sin(a)) for a in B];xg=cr+rr*k+.14;G=[(xg+.12,ym),(xg+.02,ym+.05),(xg-.05,yr+rr*.4)]+G
    aile_(m,F,zi,zo,pe,nx);aile_(m,G,zi,zo,pe,nx)
    for s in(1,-1):
        b=M();a0,a1=xg+.02,xe-.10
        if a1>a0:b.boite(a0,a1,ym-.035,ym+.02,-.02,.28,NOIR,.02);P,N_,C,I=b.fin();m.add(P*[1,1,s]+[0,0,s*(zi-.0)],N_*[1,1,s],C,I)
    x=K.b;g=q.get('cal',(.17,.40,.86));w,y0,y1=g;h=q.get('calc',CHR)      # calandre : ecusson debout
    L=arc(-w,w,y0,(y1-y0)*.86,(y1-y0)*.14,9);
    P=np.array(L);e=.05;m.add([(x+e,(y0+y1)/2,0)]+[(x+e,b_,a_) for a_,b_ in L],(1,0,0),(.24,.25,.28,0),[[0,i+1,(i+1)%len(L)+1] for i in range(len(L))])
    for i in range(len(L)):
        a_,b_=L[i],L[(i+1)%len(L)]
        if np.hypot(a_[0]-b_[0],a_[1]-b_[1])>.004:m.barre((x+e,a_[1],a_[0]),(x+e,b_[1],b_[0]),.026,h,6 if nx else 4);m.quad((x+e,a_[1],a_[0]),(x+e,b_[1],b_[0]),(x-.10,b_[1],b_[0]),(x-.10,a_[1],a_[0]),q['pe'],(0,(a_[1]+b_[1])/2-(y0+y1)/2,(a_[0]+b_[0])/2))
    if nx:
        for z in np.linspace(-.8,.8,q.get('nbc',7))*w:m.barre((x+e+.008,y0+.02,z),(x+e+.008,y1-.10*(1-0)*(z/w)**2-.05,z),.008,h,4)
        mo.boule(m,x+.02,y1+.01,0,.045,.09,h,8)
    zp=q.get('zp',.46);yp=q.get('yp_',.78);xp=x-q.get('xp',.16);rp=q.get('rp',.125)
    for s in(1,-1):
        o=M();o.tour(0,0,[(0,-.17),(rp*.55,-.14),(rp*.95,-.03),(rp*1.06,.03),(rp*.98,.05)],q.get('phc',CHR),14 if nx else 7);o.tour(0,0,[(rp*.96,.045),(rp*.6,.075),(0,.088)],PHA,14 if nx else 7);P,N_,C,I=o.fin();m.add(np.c_[P[:,1]+xp+.12,P[:,2]+yp,P[:,0]+s*zp],np.c_[N_[:,1],N_[:,2],N_[:,0]],C,I)
        if nx:m.barre((xp,yp-.05,s*zp),(xp-.02,yp-.26,s*(zp-.04)),.022,CHR,6);mo.boule(m,K.a-.02,.62,s*(zi+.12),.045,.09,ROUG,7);m.barre((K.a+.06,.60,s*(zi+.10)),(K.a-.02,.66,s*(zi+.12)),.02,CHR,5)
    if q.get('choc',1):
        for s,xx in((1,max(x+.10,cf+rf*1.0+.06)),(-1,min(K.a-.10,cr-rr*1.0-.06))):
            Z=np.linspace(-1,1,9 if nx else 4)*W*.92;P=[(xx-s*.16*abs(z/W)**3,.42,z) for z in Z];[m.barre(a_,b_,.042,CHR,7 if nx else 4) for a_,b_ in zip(P[:-1],P[1:])];[m.barre((xx,.42,z),(xx-s*.30,.44,z),.02,FOND,5) for z in(-.35,.35)] if nx else None
            nx and pave(m,xx+s*.03,.27,.37,-.23,.23,NOIR,.02,s,.01)
    if q.get('roue_s') and nx:      # la roue de secours, contre la malle ou sur l'aile
        rs=rr*.86
        if q['roue_s']=='ar':g_=M();roue(g_,0,0,rs,.10,1,jante=q.get('jante',JANTE));P,N_,C,I=g_.fin();y_=.86;m.add(np.c_[K.a-.02-P[:,2],P[:,1]+y_,P[:,0]],np.c_[-N_[:,2],N_[:,1],N_[:,0]],C,I)
        else:[roue(m,cf-rf*1.55,.74,rs,zi+.17,s,jante=q.get('jante',JANTE)) for s in(1,-1)]
def capote(m,K,q,nx):
    """une auto ouverte : pare-brise debout, sieges, volant, capote repliee"""
    cu=q.get('cuir',(.55,.30,.20,0));xb=q['pb'];w=K.larg(xb)*.86;y=K.haut(xb)
    for z in(-w,w):m.barre((xb,y-.05,z),(xb-.10,y+.40,z*.96),.022,CHR,6)
    for a_,b_ in((0,.0),(.10,.40)):m.barre((xb-a_,y+b_,-w),(xb-a_,y+b_,w),.02,CHR,6)
    for e in(1,-1):m.quad((xb,y+.02,-w),(xb,y+.02,w),(xb-.095,y+.38,w*.96),(xb-.095,y+.38,-w*.96),VIT,(e,.25*e,0))
    for xs in q['sieges']:
        ys=K.haut(xs);l=K.larg(xs)*.78;galet(m,xs-.26,xs+.24,ys-.10,ys+.06,-l,l,cu,.08,3)
        b=M();galet(b,-.09,.09,-.06,.44,-l,l,cu,.08,3);P,N,C,I=b.fin();c,s=np.cos(.18),np.sin(.18);m.add(np.c_[P[:,0]*c-P[:,1]*s+xs-.27,P[:,0]*s+P[:,1]*c+ys,P[:,2]],np.c_[N[:,0]*c-N[:,1]*s,N[:,0]*s+N[:,1]*c,N[:,2]],C,I)
    if nx:A=np.linspace(0,2*pi,13);xv=q['sieges'][0]+.42;yv=K.haut(xv)+.16;[m.barre((xv+.16*.5*np.sin(a),yv+.17*.86*np.sin(a),.30+.17*np.cos(a)),(xv+.08*np.sin(b),yv+.146*np.sin(b),.30+.17*np.cos(b)),.016,NOIR,5) for a,b in zip(A[:-1],A[1:])];m.barre((xv,yv,.30),(xv+.30,yv-.24,.30),.018,NOIR,5)
    if q.get('capt',1):
        xc=K.a+.24;yy=K.haut(xc);g=M();[mo.boule(g,-.0+.10*i,yy-.02+.05*(i%2),0,.10,.20,q.get('toile',(.36,.32,.28,0)),7) for i in range(0)];galet(m,xc-.20,xc+.16,yy-.04,yy+.20,-K.larg(xc)*.90,K.larg(xc)*.90,q.get('toile',(.36,.32,.28,0)),.14,4)
# ---------------------------------------------------------------- les modeles : x en fraction de la longueur (-.5 arriere, .5 avant), y en metres
MOD={}
def auto(k,capot,toit,**q):MOD[k]=dict(capot=capot,toit=toit,**q)
# 1948-1965 : des rondeurs partout
auto('p203',[(-.5,.62),(-.40,.80),(-.27,.92),(.0,.95),(.16,.94),(.34,.88),(.5,.74)],[(-.34,.86),(-.20,1.38),(-.04,1.52),(.09,1.44),(.17,.94)],nez=.62,cul=.95,ph='R',rf=.115,zf=.64,yf=.70,gr='b',lg=.40,hg=.13,yg=.58,mont=[-.02],ar='p',ya=.62,ep=.20,bomb=.09,jante=CREM)
auto('r4cv',[(-.5,.66),(-.40,.82),(-.26,.90),(0,.90),(.18,.88),(.36,.80),(.5,.60)],[(-.40,.80),(-.20,1.32),(0,1.46),(.13,1.38),(.22,.88)],nez=.75,cul=.85,ph='r',rf=.105,zf=.52,yf=.66,gr='m',mont=[-.02],ar='p',ya=.66,ep=.20,bomb=.10,jante=CREM,bag=.52)
auto('dyna',[(-.5,.62),(-.36,.80),(-.2,.88),(.1,.88),(.3,.82),(.5,.62)],[(-.34,.80),(-.20,1.30),(-.02,1.44),(.10,1.36),(.20,.86)],nez=.85,cul=.9,ph='r',rf=.10,zf=.66,yf=.62,gr='o',lg=.20,hg=.09,yg=.50,mont=[-.02],ar='p',ya=.64,ep=.20,bomb=.08)
auto('aronde',[(-.5,.76),(-.34,.86),(-.2,.90),(.1,.92),(.3,.88),(.5,.74)],[(-.32,.86),(-.20,1.34),(-.03,1.47),(.09,1.40),(.17,.92)],nez=.45,cul=.45,ph='R',rf=.10,zf=.66,yf=.68,gr='b',lg=.46,hg=.10,yg=.56,mont=[-.02],ar='p',ya=.70,ep=.17,bomb=.07,bag=.62)
auto('fregate',[(-.5,.70),(-.36,.84),(-.2,.92),(.1,.93),(.3,.90),(.5,.74)],[(-.33,.86),(-.19,1.38),(-.02,1.52),(.09,1.44),(.18,.93)],nez=.60,cul=.85,ph='r',rf=.105,zf=.70,yf=.68,gr='b',lg=.44,hg=.12,yg=.56,mont=[-.02],ar='p',ya=.66,ep=.19,bomb=.08)
auto('p403',[(-.5,.78),(-.34,.88),(-.2,.92),(.1,.94),(.3,.90),(.5,.78)],[(-.31,.90),(-.20,1.38),(-.03,1.51),(.09,1.43),(.17,.94)],nez=.42,cul=.45,ph='r',rf=.11,zf=.70,yf=.72,gr='b',lg=.42,hg=.13,yg=.60,nb=5,mont=[-.02],ar='p',ya=.72,ep=.16,bomb=.07,jante=CREM)
auto('dauphine',[(-.5,.66),(-.36,.82),(-.2,.88),(.1,.88),(.3,.80),(.5,.58)],[(-.36,.80),(-.20,1.30),(0,1.44),(.12,1.36),(.21,.87)],nez=.80,cul=.75,ph='r',rf=.10,zf=.60,yf=.66,gr='x',mont=[-.01],ar='p',ya=.66,ep=.20,bomb=.10,jante=CREM)
auto('ds',[(-.5,.58),(-.36,.74),(-.2,.86),(.05,.88),(.22,.82),(.38,.68),(.5,.44)],[(-.36,.72),(-.18,1.30),(-.02,1.46),(.08,1.40),(.18,.85)],nez=1.05,cul=1.0,ph='r',rf=.095,zf=.74,yf=.60,gr='x',mont=[-.03],ar='p',ya=.70,za=.62,ep=.18,bomb=.08,cache=1,toitc=CREM,yp=.36,vb=.88)
auto('dsbreak',[(-.5,.72),(-.36,.84),(-.2,.88),(.05,.88),(.22,.82),(.38,.68),(.5,.44)],[(-.485,.80),(-.45,1.46),(-.05,1.56),(.08,1.44),(.18,.85)],nez=1.05,cul=.35,ph='r',rf=.095,zf=.74,yf=.60,gr='x',mont=[-.26,-.04],ar='p',ya=.70,ep=.17,bomb=.08,cache=1,toitc=CREM,yp=.36,vb=.88,galerie=1)
auto('ami6',[(-.5,.76),(-.3,.86),(-.1,.92),(.1,.92),(.3,.82),(.5,.68)],[(-.255,.88),(-.24,1.36),(-.02,1.48),(.09,1.40),(.17,.90)],nez=.40,cul=.40,ph='q',rf=.10,zf=.60,yf=.70,lf=.14,gr='n',lg=.30,yg=.62,mont=[-.02],ar='p',ya=.70,ep=.15,bomb=.05,bag=.60)
auto('p404',[(-.5,.80),(-.44,.86),(-.3,.88),(0,.90),(.2,.88),(.42,.82),(.5,.76)],[(-.28,.87),(-.19,1.36),(-.02,1.47),(.08,1.41),(.18,.89)],nez=.28,cul=.26,ph='r',rf=.11,zf=.72,yf=.68,gr='b',lg=.44,hg=.11,yg=.64,nb=5,mont=[-.04],ar='v',ya=.72,ep=.10,bomb=.04,fin2=1,jante=CHR)
auto('r4',[(-.5,.82),(-.3,.88),(0,.90),(.2,.88),(.42,.80),(.5,.72)],[(-.475,.84),(-.40,1.44),(-.10,1.53),(.09,1.46),(.17,.89)],nez=.30,cul=.28,ph='r',rf=.095,zf=.58,yf=.66,gr='o',lg=.58,hg=.13,yg=.66,mont=[-.22,.0],ar='v',ya=.70,ep=.13,pc='c',epc=.035)
auto('simca1000',[(-.5,.80),(-.3,.86),(0,.86),(.2,.84),(.42,.80),(.5,.74)],[(-.27,.84),(-.22,1.30),(-.04,1.39),(.09,1.33),(.17,.85)],nez=.24,cul=.22,ph='r',rf=.10,zf=.62,yf=.66,gr='x',mont=[-.05],ar='p',ya=.70,ep=.10,bomb=.03)
auto('floride',[(-.5,.70),(-.36,.80),(-.1,.84),(.1,.84),(.3,.78),(.5,.62)],[(-.26,.78),(-.15,1.15),(-.04,1.24),(.06,1.19),(.15,.83)],nez=.7,cul=.7,ph='r',rf=.10,zf=.62,yf=.62,gr='x',mont=[],ar='h',ya=.66,ep=.16,bomb=.06,bag=.48,poig=[-.10],portes=[-.16,.13])
auto('a110',[(-.5,.60),(-.36,.74),(-.18,.78),(.1,.76),(.28,.66),(.42,.56),(.5,.44)],[(-.36,.72),(-.14,1.04),(-.02,1.13),(.06,1.08),(.17,.74)],nez=.75,cul=.55,ph='R',rf=.10,zf=.56,yf=.52,gr='x',mont=[],ar='p',ya=.62,ep=.20,bomb=.07,pc='c',epc=.03,poig=[-.06],portes=[-.14,.12],bas=.20,antib=1)
auto('r16',[(-.5,.78),(-.36,.86),(-.1,.90),(.1,.90),(.3,.86),(.5,.74)],[(-.43,.86),(-.27,1.36),(-.04,1.47),(.08,1.40),(.17,.90)],nez=.30,cul=.30,ph='q',rf=.10,zf=.66,yf=.68,gr='b',lg=.42,hg=.07,yg=.68,mont=[-.22,-.02],ar='v',ya=.70,ep=.11,bomb=.04)
auto('p504',[(-.5,.82),(-.40,.88),(-.26,.90),(0,.90),(.2,.88),(.40,.80),(.5,.72)],[(-.28,.89),(-.18,1.36),(-.02,1.47),(.08,1.41),(.18,.88)],nez=.34,cul=.26,ph='q',rf=.11,zf=.66,yf=.66,lf=.18,gr='b',lg=.38,hg=.09,yg=.66,nb=3,mont=[-.04],ar='v',ya=.76,ep=.12,bomb=.05,jante=CHR)
auto('r12',[(-.5,.78),(-.40,.84),(-.26,.88),(0,.88),(.2,.86),(.42,.76),(.5,.68)],[(-.32,.86),(-.17,1.33),(-.02,1.43),(.08,1.37),(.18,.87)],nez=.26,cul=.24,ph='q',rf=.10,zf=.66,yf=.62,gr='n',lg=.44,yg=.62,mont=[-.04],ar='h',ya=.70,ep=.10,bomb=.03)
auto('gs',[(-.5,.74),(-.3,.86),(0,.88),(.2,.84),(.40,.70),(.5,.56)],[(-.46,.78),(-.22,1.27),(-.02,1.37),(.08,1.31),(.19,.84)],nez=.45,cul=.30,ph='q',rf=.10,zf=.66,yf=.60,gr='n',lg=.40,hg=.05,yg=.58,mont=[-.20,-.03],ar='h',ya=.66,ep=.13,bomb=.05,cache=0)
auto('sm',[(-.5,.74),(-.34,.80),(-.1,.80),(.1,.78),(.32,.66),(.5,.50)],[(-.44,.78),(-.14,1.24),(.0,1.33),(.08,1.27),(.19,.76)],nez=.42,cul=.40,ph='v',zf=.62,yf=.52,gr='x',mont=[-.20],ar='h',ya=.64,ep=.14,bomb=.05,yp=.32,bas=.20,cache=1,poig=[-.03],portes=[-.10,.14])
auto('cx',[(-.5,.74),(-.36,.82),(-.1,.84),(.1,.82),(.30,.72),(.5,.52)],[(-.43,.80),(-.18,1.28),(-.02,1.39),(.08,1.32),(.20,.80)],nez=.60,cul=.55,ph='q',rf=.10,lf=.20,zf=.62,yf=.56,gr='n',lg=.30,hg=.04,yg=.54,mont=[-.03],ar='h',ya=.66,ep=.16,bomb=.06,cache=1,yp=.34,pc='g')
auto('bagheera',[(-.5,.74),(-.3,.78),(0,.76),(.2,.72),(.38,.60),(.5,.46)],[(-.47,.76),(-.12,1.12),(.0,1.19),(.07,1.13),(.20,.71)],nez=.40,cul=.24,ph='q',rf=.07,zf=.60,yf=.54,gr='x',mont=[-.16],ar='h',ya=.62,ep=.12,bomb=.03,pc='n',yp=.34,bas=.20,poig=[-.02],portes=[-.08,.15],jante=GRI)
auto('p104',[(-.5,.78),(-.3,.86),(0,.86),(.2,.84),(.40,.76),(.5,.68)],[(-.47,.82),(-.36,1.35),(-.06,1.43),(.09,1.36),(.19,.85)],nez=.28,cul=.24,ph='q',rf=.10,zf=.60,yf=.62,gr='n',lg=.36,yg=.62,mont=[-.02],ar='v',ya=.66,ep=.12,bomb=.04,pc='n')
auto('r5',[(-.5,.76),(-.3,.84),(0,.84),(.2,.82),(.40,.74),(.5,.64)],[(-.475,.80),(-.36,1.32),(-.08,1.41),(.08,1.34),(.19,.83)],nez=.30,cul=.22,ph='q',rf=.095,zf=.58,yf=.60,lf=.13,gr='n',lg=.34,hg=.05,yg=.60,mont=[-.10],ar='V',ya=.68,ep=.13,bomb=.05,pc='g',epc=.11,poig=[-.03],portes=[-.09,.15])
auto('bx',[(-.5,.80),(-.3,.84),(0,.84),(.2,.80),(.40,.68),(.5,.56)],[(-.45,.82),(-.28,1.30),(-.04,1.39),(.08,1.33),(.20,.79)],nez=.26,cul=.20,ph='q',rf=.08,zf=.62,yf=.56,lf=.20,gr='n',lg=.34,hg=.05,yg=.55,mont=[-.24,-.03],ar='h',ya=.70,ep=.08,bomb=.02,pc='p',cache=0,yp=.36)
auto('p205',[(-.5,.78),(-.3,.84),(0,.84),(.2,.81),(.40,.70),(.5,.60)],[(-.465,.82),(-.36,1.31),(-.06,1.40),(.08,1.33),(.20,.81)],nez=.32,cul=.24,ph='q',rf=.085,zf=.60,yf=.58,lf=.18,gr='n',lg=.36,hg=.06,yg=.57,mont=[-.10],ar='h',ya=.68,ep=.13,bomb=.05,pc='n',bag=.44,bagc=(.24,.25,.27,0),poig=[-.03],portes=[-.09,.16])
auto('espace',[(-.5,.90),(-.2,.96),(.1,.94),(.28,.84),(.42,.68),(.5,.56)],[(-.485,.94),(-.42,1.60),(-.10,1.70),(.06,1.62),(.29,.83)],nez=.42,cul=.22,ph='q',rf=.08,lf=.20,zf=.66,yf=.58,gr='n',lg=.36,hg=.04,yg=.57,mont=[-.26,-.04],ar='b',ya=.86,ep=.12,bomb=.03,pc='n',rt=.15)
auto('twingo',[(-.5,.80),(-.3,.88),(0,.88),(.18,.84),(.36,.70),(.5,.52)],[(-.47,.86),(-.38,1.40),(-.06,1.50),(.08,1.42),(.27,.77)],nez=.60,cul=.42,ph='R',rf=.115,zf=.56,yf=.60,gr='m2',mont=[-.10],ar='V',ya=.74,ep=.20,bomb=.08,pc='n',epc=.10,yp=.38,poig=[-.03],portes=[-.10,.18],chr=(.24,.25,.27,0),embl=0)
auto('clio',[(-.5,.80),(-.3,.86),(0,.86),(.2,.82),(.38,.70),(.5,.56)],[(-.47,.84),(-.36,1.33),(-.06,1.42),(.08,1.35),(.22,.80)],nez=.46,cul=.34,ph='q',rf=.09,zf=.60,yf=.58,lf=.17,gr='n',lg=.32,hg=.04,yg=.57,mont=[-.24,-.04],ar='V',ya=.72,ep=.17,bomb=.06,pc='p',chr=(.24,.25,.27,0))
auto('xantia',[(-.5,.82),(-.3,.86),(0,.85),(.2,.80),(.40,.66),(.5,.54)],[(-.42,.84),(-.22,1.31),(-.02,1.39),(.08,1.33),(.22,.78)],nez=.42,cul=.28,ph='q',rf=.075,zf=.64,yf=.56,lf=.22,gr='n',lg=.26,hg=.05,yg=.56,mont=[-.24,-.04],ar='h',ya=.74,ep=.13,bomb=.04,pc='p',chr=(.24,.25,.27,0))
auto('p406',[(-.5,.82),(-.40,.88),(-.26,.90),(0,.89),(.2,.84),(.40,.70),(.5,.58)],[(-.34,.88),(-.17,1.34),(-.02,1.42),(.07,1.36),(.21,.82)],nez=.50,cul=.36,ph='q',rf=.08,zf=.66,yf=.60,lf=.24,gr='n',lg=.30,hg=.06,yg=.60,mont=[-.05],ar='h',ya=.76,ep=.17,bomb=.06,pc='p',taxi=1,chr=(.24,.25,.27,0),H=1.43)
auto('scenic',[(-.5,.88),(-.3,.94),(0,.92),(.2,.86),(.38,.74),(.5,.60)],[(-.47,.92),(-.36,1.50),(-.06,1.61),(.08,1.52),(.27,.82)],nez=.62,cul=.48,ph='q',rf=.095,zf=.64,yf=.64,lf=.19,gr='n',lg=.30,hg=.05,yg=.62,mont=[-.24,-.03],ar='V',ya=.86,ep=.20,bomb=.07,pc='p',rt=.18,chr=(.24,.25,.27,0))
auto('kangoo',[(-.5,.96),(-.2,1.00),(.05,.98),(.22,.92),(.38,.80),(.5,.62)],[(-.485,1.00),(-.46,1.72),(-.10,1.81),(.08,1.72),(.24,.89)],nez=.55,cul=.26,ph='q',rf=.12,zf=.62,yf=.68,lf=.16,gr='n',lg=.30,hg=.05,yg=.60,mont=[-.24,-.02],ar='b',ya=.98,ep=.18,bomb=.07,pc='n',rt=.16,chr=(.24,.25,.27,0))
auto('smart',[(-.5,.84),(-.2,.92),(.05,.90),(.25,.84),(.40,.72),(.5,.58)],[(-.475,.90),(-.36,1.45),(-.06,1.54),(.10,1.46),(.31,.80)],nez=.40,cul=.34,ph='R',rf=.09,zf=.56,yf=.64,gr='n',lg=.28,hg=.04,yg=.52,mont=[],ar='p',ya=.78,ep=.18,bomb=.07,pc='p',rt=.17,poig=[-.10],portes=[-.18,.22],coque=1,chr=(.24,.25,.27,0),embl=0)
auto('p206',[(-.5,.82),(-.3,.88),(0,.87),(.2,.82),(.36,.70),(.5,.52)],[(-.46,.86),(-.33,1.35),(-.06,1.44),(.08,1.37),(.25,.78)],nez=.62,cul=.44,ph='v',zf=.60,yf=.64,gr='n',lg=.26,hg=.045,yg=.50,mont=[-.22,-.04],ar='V',ya=.74,ep=.19,bomb=.08,pc='p',chr=(.24,.25,.27,0))
auto('suv',[(-.5,.98),(-.3,1.02),(0,1.00),(.2,.98),(.38,.90),(.5,.76)],[(-.465,1.00),(-.38,1.62),(-.06,1.74),(.08,1.65),(.22,.97)],nez=.45,cul=.30,ph='q',rf=.08,zf=.68,yf=.80,lf=.24,gr='b',lg=.32,hg=.11,yg=.76,nb=2,mont=[-.24,-.04],ar='V',ya=.98,ep=.17,bomb=.06,pc='g',epc=.12,yp=.46,bas=.34,rt=.16,barres=1,arche=1,chr=(.24,.25,.27,0))
auto('zoe',[(-.5,.88),(-.3,.94),(0,.92),(.2,.86),(.36,.74),(.5,.54)],[(-.46,.92),(-.33,1.46),(-.06,1.56),(.08,1.47),(.27,.81)],nez=.72,cul=.46,ph='v',zf=.64,yf=.70,gr='x',mont=[-.24,-.04],ar='h',ya=.86,ep=.20,bomb=.08,pc='p',rt=.17,chr=(.24,.25,.27,0),vert=1)
auto('berlinee',[(-.5,.86),(-.40,.90),(-.2,.90),(.05,.86),(.24,.80),(.40,.68),(.5,.56)],[(-.42,.89),(-.14,1.35),(.0,1.44),(.07,1.39),(.25,.79)],nez=.70,cul=.45,ph='v',zf=.70,yf=.66,gr='x',mont=[-.22,-.03],ar='h',ya=.80,ep=.18,bomb=.06,pc='p',rt=.16,toitc=(.16,.17,.19,0),chr=(.24,.25,.27,0),bas=.22)
# avant 1948 : ailes a part, marchepieds, calandre debout. plan : demi-largeur de la caisse le long de l'auto
P1=[(-.5,.54),(-.3,.66),(.05,.68),(.17,.56),(.30,.40),(.5,.27)]
CAB=[(-.5,.60),(-.36,.70),(.05,.72),(.12,.62),(.17,.44),(.5,.36)]
auto('p201',[(-.5,.84),(-.3,.94),(0,.98),(.14,1.0),(.3,.97),(.42,.94)],[(-.46,.90),(-.40,1.58),(-.05,1.70),(.10,1.60),(.14,.98)],plan=P1,nez=.10,cul=.30,L_=.92,mont=[-.10],jante=h_('#d8b45a'),cal=(.20,.46,.98),yp_=.86,zp=.44,bas=.40,ep=.10,bomb=.07,roue_s='ar',vb=1.2,vh=.64,portes=[-.11,.08],poig=[-.05])
auto('rosalie',[(-.5,.80),(-.3,.92),(0,.98),(.14,1.0),(.3,.96),(.44,.92)],[(-.44,.90),(-.36,1.52),(-.05,1.66),(.09,1.57),(.14,.98)],plan=P1,nez=.10,cul=.40,L_=.93,mont=[-.10],cal=(.21,.44,.96),yp_=.84,zp=.46,bas=.38,ep=.11,bomb=.08,vb=1.2,vh=.66,portes=[-.11,.08],poig=[-.05],jante=CREM)
auto('traction',[(-.5,.74),(-.34,.88),(0,.94),(.12,.95),(.3,.92),(.42,.88)],[(-.42,.84),(-.30,1.40),(-.06,1.52),(.07,1.44),(.12,.94)],plan=[(-.5,.60),(-.3,.74),(.03,.76),(.14,.62),(.28,.46),(.5,.32)],nez=.10,cul=.50,L_=.90,mont=[-.11],cal=(.24,.38,.92),yp_=.78,zp=.50,rp=.13,bas=.30,ep=.13,bomb=.08,vb=1.2,vh=.68,la=.34,portes=[-.12,.06],poig=[-.06],jante=CREM)
auto('tracab',[(-.5,.78),(-.34,.88),(0,.92),(.12,.94),(.3,.92),(.42,.88)],[(-.4,.8),(0,1.4),(.1,.9)],plan=[(-.5,.60),(-.3,.74),(.03,.76),(.14,.62),(.28,.46),(.5,.32)],nez=.10,cul=.50,L_=.90,cal=(.24,.38,.92),yp_=.78,zp=.50,rp=.13,bas=.30,ep=.13,bomb=.05,la=.34,pb=.09*4.5,sieges=[-.50],cuir=(.90,.80,.62,0),toile=(.88,.82,.70,0),jante=CREM)
auto('p402',[(-.5,.66),(-.34,.86),(0,.94),(.12,.95),(.3,.88),(.44,.72)],[(-.42,.80),(-.26,1.46),(-.05,1.61),(.07,1.52),(.13,.94)],plan=[(-.5,.56),(-.3,.74),(.03,.78),(.14,.68),(.30,.52),(.5,.34)],nez=.55,cul=1.0,L_=.94,mont=[-.10],cal=(.20,.40,.74),yp_=.62,zp=.16,xp=.02,rp=.09,bas=.30,ep=.18,bomb=.10,vb=1.2,vh=.68,la=.38,portes=[-.11,.07],poig=[-.05])
auto('juva',[(-.5,.70),(-.34,.84),(0,.92),(.12,.93),(.3,.88),(.45,.78)],[(-.44,.80),(-.28,1.38),(-.05,1.50),(.08,1.42),(.14,.92)],plan=[(-.5,.54),(-.3,.68),(.03,.70),(.14,.60),(.30,.46),(.5,.32)],nez=.30,cul=.70,L_=.95,mont=[-.08],cal=(.18,.44,.80),yp_=.72,zp=.50,rp=.105,xp=.22,bas=.32,ep=.15,bomb=.09,vb=1.2,vh=.62,la=.32,portes=[-.09,.08],poig=[-.03])
auto('cv2',[(-.5,.74),(-.36,.86),(0,.90),(.13,.92),(.3,.86),(.48,.66)],[(-.47,.80),(-.32,1.42),(-.06,1.58),(.08,1.48),(.15,.91)],plan=[(-.5,.52),(-.3,.64),(.05,.66),(.16,.58),(.32,.44),(.5,.30)],nez=.55,cul=.55,L_=.97,mont=[-.24,-.05],cal=(.17,.46,.72),calc=(.72,.74,.76,0),yp_=.80,zp=.44,rp=.105,xp=.30,bas=.34,ep=.13,bomb=.10,vb=1.2,vh=.62,la=.28,ar_=1.05,portes=[-.06,.09],poig=[-.19,-.02],jante=CREM,phc=(.72,.74,.76,0),nbc=5)
auto('taxiag',[(-.5,.90),(-.3,1.02),(-.02,1.04),(.12,1.02),(.17,.98),(.30,.92),(.42,.84)],[(-.45,1.0),(-.43,1.86),(-.20,1.98),(-.06,1.96),(-.02,1.02)],plan=CAB,nez=.55,cul=.12,L_=.92,mont=[-.24],cal=(.16,.52,.70),yp_=.86,zp=.42,rp=.11,bas=.50,ep=.09,bomb=.06,vb=1.2,vh=.72,rt=.08,ymp=.44,etroit=True,jante=h_('#c8433a'),choc=0,ailes=NOIR,portes=[-.24],poig=[-.10],calc=h_('#d2a94e'),phc=h_('#d2a94e'),toitc=(.18,.18,.20,0),av=.5,retro2=0)
auto('fordt',[(-.5,.92),(-.3,1.02),(0,1.04),(.12,1.04),(.17,.98),(.42,.92)],[(-.45,1.0),(-.42,1.88),(-.10,2.0),(.08,1.96),(.11,1.03)],plan=CAB,nez=.06,cul=.14,L_=.90,mont=[-.10],cal=(.20,.52,1.02),yp_=.92,zp=.42,rp=.115,bas=.54,ep=.08,bomb=.05,vb=1.2,vh=.68,rt=.09,ymp=.46,etroit=True,jante=h_('#c9a368'),choc=0,ailes=NOIR,portes=[-.11,.06],poig=[-.05],calc=h_('#d2a94e'),phc=h_('#d2a94e'),toitc=(.18,.18,.20,0),av=.5,retro2=0)
auto('limou',[(-.5,.94),(-.3,1.08),(0,1.10),(.10,1.10),(.16,1.02),(.42,.96)],[(-.45,1.06),(-.43,2.16),(-.20,2.29),(.04,2.26),(.09,1.10)],plan=[(-.5,.66),(-.36,.78),(.03,.80),(.10,.70),(.16,.48),(.5,.38)],nez=.06,cul=.12,L_=.91,mont=[-.26,-.07],cal=(.22,.54,1.06),yp_=.96,zp=.50,rp=.135,bas=.54,ep=.09,bomb=.06,vb=1.2,vh=.80,rt=.10,ymp=.46,etroit=True,jante=h_('#d8b45a'),choc=0,ailes=NOIR,portes=[-.27,-.08],poig=[-.22,-.02],calc=h_('#d2a94e'),phc=h_('#d2a94e'),toitc=(.18,.18,.20,0),roue_s='av',av=.5,retro2=0)
auto('ctypea',[(-.5,.80),(-.4,.92),(-.05,.96),(.10,.98),(.2,.94),(.42,.88)],[(-.4,.8),(0,1.4),(.1,.9)],plan=[(-.5,.42),(-.36,.62),(0,.66),(.14,.52),(.30,.38),(.5,.28)],nez=.08,cul=.35,L_=.92,cal=(.20,.46,.94),yp_=.84,zp=.44,bas=.44,ep=.09,bomb=.02,pb=.08*4,sieges=[-.10,-1.05],ymp=.40,jante=h_('#e2c878'),choc=0,ailes=NOIR,etroit=True,roue_s='av')
auto('trefle',[(-.5,.60),(-.4,.80),(-.1,.90),(.08,.92),(.2,.88),(.42,.82)],[(-.4,.8),(0,1.4),(.1,.9)],plan=[(-.5,.14),(-.38,.36),(-.12,.56),(.06,.54),(.22,.38),(.5,.26)],nez=.08,cul=.55,L_=.92,cal=(.18,.44,.88),yp_=.80,zp=.42,rp=.11,bas=.42,ep=.10,bomb=.02,pb=.08*3.3,sieges=[-.16],capt=0,ymp=.38,jante=h_('#c8433a'),choc=0,ailes=NOIR,etroit=True)
auto('delahaye',[(-.5,.50),(-.38,.76),(-.1,.88),(.08,.90),(.25,.86),(.45,.70)],[(-.4,.8),(0,1.4),(.1,.9)],plan=[(-.5,.40),(-.3,.68),(0,.74),(.14,.62),(.30,.44),(.5,.26)],nez=.45,cul=1.2,L_=.94,cal=(.16,.36,.72),yp_=.60,zp=.60,rp=.12,xp=.40,bas=.28,ep=.17,bomb=.06,la=.42,pb=.06*5,sieges=[-.50],cuir=(.86,.72,.52,0),toile=(.86,.80,.68,0),ar_=.05)
# ---------------------------------------------------------------- fourgons et camions
BOI=(.70,.50,.32,0);BOF=(.52,.36,.23,0);BEI=(.80,.72,.56,0);PAI=(.90,.76,.44,0);TER_=(.62,.47,.33,0);GRF=(.34,.36,.39,0);BLU=(.20,.42,.74,0);ALU=(.78,.81,.83,0);ROF=(.72,.20,.16,0)
def tole(m,L,z0,z1,co,nx):      # une tole pliee : profil [x, y] tire en largeur
    G=np.array([[(x,y,z) for z in(z0,z1)] for x,y in L]);nappe(m,G,co,False);nappe(m,G[::-1]-[0,.02,0],co,False)
def caisson(m,x0,x1,y0,y1,w,co,r=.16,nx=1,toit=None):
    """une caisse aux aretes rondes : coupe arrondie dans les deux sens"""
    A=np.linspace(0,pi/2,4 if nx else 2);C=[(w,y0)]+[(w-r+r*np.cos(a),y1-r+r*np.sin(a)) for a in A]+[(0,y1+.04)];X=[(x0,.93),(x0+.03,.975),(x0+.10,1.),((x0+x1)/2,1.),(x1-.10,1.),(x1-.03,.975),(x1,.93)] if nx else [(x0,1),(x1,1)]
    G=np.array([[(x,y0+(y-y0)*(1-(1-k)*.5),z*(1-(1-k)*.6)) for z,y in C] for x,k in X]);n=len(C)
    if toit is not None:cc=np.array([[co if j<2 else toit for j in range(n)] for _ in X]);nappe(m,dehors(G,(0,.6,1)),cc)
    else:nappe(m,dehors(G,(0,.6,1)),co)
    for i,s in((0,-1),(-1,1)):P=G[i];P=np.vstack([P,P[::-1][1:]*[1,1,-1]]);m.add([P.mean(0)]+list(P),(s,0,0),co,[[0,j+1,j+2] for j in range(len(P)-1)]+[[0,len(P),1]])
def bande(m,x0,x1,y0,y1,w,co,e=.012,nx=1,r=.03):
    for s in(1,-1):b=M();b.boite(x0,x1,y0,y1,-.02,e,co,r if nx else 0);P,N,C,I=b.fin();m.add(P*[s,1,1] if 0 else np.c_[P[:,0],P[:,1],s*(P[:,2]+w)],np.c_[N[:,0],N[:,1],s*N[:,2]],C,I)
def gyro(m,x,y,z,co=BLU,nx=1):m.tour(x,z,[(.085,y),(.085,y+.03),(.07,y+.05),(.075,y+.13),(.04,y+.18),(0,y+.19)],co,12 if nx else 5)
def fond_ch(m,x0,x1,R,nx):
    for s in(1,-1):m.boite(x0,x1,.72,.92,*sorted((s*.34,s*.48)),FOND,0);[m.barre((c,y,s*.2),(c,y,s*.9),.06,FOND,6) for c,y,_ in R]
def garde(m,R,w,co,nx):      # garde-boue au-dessus des roues arriere
    for c,y,r in R:
        A=np.linspace(.35,pi-.35,7 if nx else 4);G=np.array([[(c+r*1.14*np.cos(a),y+r*1.14*np.sin(a),z) for z in(w-.36,w)] for a in A]);nappe(m,dehors(G,(0,1,0)),co);nappe(m,dehors(G,(0,1,0))[::-1]*1.,FOND)
CAM={}
def camion(k,cab,arr,**q):CAM[k]=dict(cab=cab,arr=arr,**q)
# cabine : longueur, haut de caisse, toit, et le nez (0 : cabine avancee)
def cabine(m,q,R,xa,xb,W,H,an,pe,nx):
    """xa..xb : la cabine. Vieux nez long, ou cabine avancee"""
    L=xb-xa;nz=q.get('nezl',0.);yc=q.get('yc',1.28);X0=(xa+xb)/2;F=R[-1];x1=.5*L-nz-.05;cq=dict(L=L,W=W,H=H,an=an,R=[(F[0]-X0,F[1],F[2])],pe=pe,camion=1,bas=q.get('bas',.52),fin=nx,mont=[],lat=1,nez=q.get('nez',.20),cul=.08,ep=.13,bomb=.05,vb=.95,vh=q.get('vh',.82),rt=.16,yp=q.get('yp',.60),pc=q.get('pc','c' if an<1970 else 'n'),epc=q.get('epc',.09),ph=q.get('ph','r'),rf=q.get('rf',.12),yf=q.get('yf',.92 if nz else .88),zf=W*.36,gr=q.get('gr','b'),lg=W*q.get('lgr',.22),hg=q.get('hg',.17),yg=q.get('yg',.98 if nz else .92),nb=5,toitc=q.get('toitc'),jante=q.get('jante',CREM),retror=.10,embl=1,ar='p')
    if nz:cq['capot']=[(-.5*L,yc),(x1-.05,yc),(x1+.12,yc-.02),(.5*L-.35,yc-.10),(.5*L,yc-.20)] if nz>.6 else [(-.5*L,yc),(x1-.05,yc),(.5*L,yc-.16)];cq['toit']=[(-.49*L,yc-.02),(-.485*L,H-.07),(x1-.30,H-.06),(x1,yc)]
    else:cq['capot']=[(-.5*L,yc),(.5*L,yc-.04)];cq['toit']=[(-.49*L,yc-.02),(-.485*L,H-.07),(x1-q.get('inc',.30),H-.06),(x1+.01,yc-.02)]
    p=cq['toit'][0][0]+.10*L;cq['portes']=[p,min(x1-.10,F[0]-X0+F[2]*1.0)] if not nz else [p,x1-.02];cq['poig']=[p+.16]
    b=moderne(cq);P,N,C,I=b.fin();m.add(P+[X0,0,0],N,C,I)
def dess_cam(k,g,W_,f,fin=1):
    q=CAM[k];FIN[0]=bool(fin);m=M();nx=fin;L=f[8]-f[5];H=q.get('H',f[9]);Ro=sorted((w[0],w[1],w[2]) for w in W_ if w[4]>0);W=2*max(w[4] for w in W_)+.02;an=g['y'];pe=PEINT if g['co']=='#ffffff' and not q.get('co') else h_(q.get('co') or g['co']);xb=q.get('xb',f[8]-.08);xa=xb-q['cab'].get('L',1.75);cabine(m,q['cab'],Ro,xa,xb,q['cab'].get('W',W-.10),q['cab'].get('H',2.3),an,pe,nx);x0=q.get('x0',f[5]+.04)
    q['arr'](m,x0,xa-q.get('ec',.10),W/2,Ro[:-1],pe,nx,H)
    if q.get('ch',1):fond_ch(m,x0+.15,xa+.4,Ro[:-1],nx)
    for c,y,r in Ro[:-1]:
        for s in(1,-1):roue(m,c,y,r,W/2+(.028 if not q.get('ch',1) and k!='balayeuse' else -.02),s,jante=q['cab'].get('jante',CREM),fin=nx)
    for s in(1,-1):pave(m,x0+.02,.78,.92,*sorted((s*(W/2-.36),s*(W/2-.10))),ROUG,.03,-1,.02);nx and pave(m,x0+.02,.78,.92,*sorted((s*(W/2-.46),s*(W/2-.37))),ORA,.03,-1,.02)
    if nx:pave(m,x0+.02,.62,.74,-.26,.26,JAU if an<2007 else PLQ,.03,-1,.01)
    if q['cab'].get('gyro'):[gyro(m,xa+.55,q['cab'].get('H',2.3)-.01,z,q['cab']['gyro'],nx) for z in((-.5,.5) if q['cab']['gyro']==BLU else (.0,))]
    P,N,C,I=m.fin();return P.astype('f4'),N,C,I
def ridelle(m,x0,x1,w,R,pe,nx,H,co=BOI,h=.52,fond=1.06):
    m.boite(x0,x1,fond-.10,fond,-w,w,BOF,.02)
    for s in(1,-1):bande(m,x0,x1,fond,fond+h,w-.03,co,.02,nx);nx and [bande(m,x,x+.06,fond-.08,fond+h+.03,w-.02,GRF,.03,nx,.0) for x in np.linspace(x0+.12,x1-.18,5)];nx and [bande(m,x0+.02,x1-.02,y,y+.015,w-.02,BOF,.03,nx,0) for y in(fond+h*.33,fond+h*.66)]
    for x,s in((x0,-1),(x1,1)):pave(m,x,fond,fond+h,-w+.02,w-.02,co,.03,s,.02);pave(m,x-s*.05,fond,fond+h,-w+.02,w-.02,co,.03,-s,.02)
    garde(m,R,w,FOND,nx)
def a_sacs(m,x0,x1,w,R,pe,nx,H):
    ridelle(m,x0,x1,w,R,pe,nx,H);g=np.random.default_rng(3);n=0
    for i,x in enumerate(np.arange(x0+.4,x1-.3,.62)):
        for j,z in enumerate(np.linspace(-w+.38,w-.38,3)):mo.boule(m,x+g.normal()*.03,1.04+.0,z,.36,.62+.12*g.random(),[BEI,PAI,sb(BEI,.92)][(i+j)%3],9 if nx else 5)
def a_caisses(m,x0,x1,w,R,pe,nx,H):
    ridelle(m,x0,x1,w,R,pe,nx,H)
    for i,x in enumerate(np.arange(x0+.2,x1-.7,.82)):
        for z in(-.48,.48):
            m.boite(x,x+.74,1.06,1.62,z-.42,z+.42,BOI if i%2 else PAI,.03)
            m.boite(x+.02,x+.72,1.60,1.64,z-.40,z+.40,BOF,0)
def a_bache(m,x0,x1,w,R,pe,nx,H,co=(.72,.68,.52,0)):
    ridelle(m,x0,x1,w,R,pe,nx,H,pe,.36);X=np.linspace(x0+.02,x1-.02,13 if nx else 4);A=np.linspace(0,pi/2,7 if nx else 4);h=min(H-.05,2.5)-1.36
    G=np.array([[(x,1.36+h*np.sin(a)**.75*(1-.035*(i%3>0)),(w-.05)*np.cos(a)**.5*(1-.02*(i%3>0))) for a in A] for i,x in enumerate(X)]);nappe(m,dehors(G,(0,.6,1)),co)
    for i,s in((0,-1),(-1,1)):P=G[i];P=np.vstack([P,P[::-1][1:]*[1,1,-1]]);m.add([P.mean(0)]+list(P),(s,0,0),sb(co,.85),[[0,j+1,j+2] for j in range(len(P)-1)]+[[0,len(P),1]])
def a_benne(m,x0,x1,w,R,pe,nx,H):
    co=pe;L=[(x0-.02,1.95),(x0+.35,1.02),(x1,1.02),(x1,2.12)]
    for s in(1,-1):
        P=[(x0-.02,1.95),(x0+.35,1.02),(x1,1.02),(x1,2.12),(x0+.3,2.02)];[m.add([(x,y,s*(w-.02 if y>1.5 else w-.18)-(e<0)*s*.07) for x,y in P],(0,-.1*e,s*e),co if e>0 else sb(co,.75),[[0,1,2],[0,2,3],[0,3,4]]) for e in(1,-1)]
        if nx:[m.barre((x,1.02,s*(w-.16)),(x,2.03,s*(w-.0)),.05,sb(co,.92),6) for x in np.linspace(x0+.42,x1-.10,5)]
        m.barre((x0+.28,2.03,s*(w-.02)),(x1,2.13,s*(w-.02)),.06,co,8)
    m.quad((x1,1.02,-w+.18),(x1,1.02,w-.18),(x1,2.12,w-.02),(x1,2.12,-w+.02),co,(1,0,0));m.quad((x1-.07,1.02,-w+.18),(x1-.07,1.02,w-.18),(x1-.07,2.12,w-.02),(x1-.07,2.12,-w+.02),sb(co,.75),(-1,0,0));m.quad((x0+.35,1.02,-w+.18),(x0+.35,1.02,w-.18),(x0-.02,1.95,w-.02),(x0-.02,1.95,-w+.02),co,(-1,-.4,0));m.quad((x0+.4,1.04,-w+.18),(x0+.4,1.04,w-.18),(x0+.04,1.95,w-.02),(x0+.04,1.95,-w+.02),sb(co,.75),(1,.4,0))
    g=np.random.default_rng(2);[mo.boule(m,x,1.5+.12*g.random(),z,.52,.80,[TER_,sb(TER_,1.1),sb(TER_,.9)][(i+j)%3],10 if nx else 5) for i,x in enumerate(np.linspace(x0+.75,x1-.5,5)) for j,z in enumerate((-.55,.0,.55))]
    garde(m,R,w,FOND,nx)
def a_toupie(m,x0,x1,w,R,pe,nx,H):
    g=M();l=x1-x0-.35;prof=[(0,0),(.42,0),(.80,.35),(1.10,l*.32),(1.14,l*.45),(1.02,l*.62),(.62,l*.90),(.52,l),(.40,l),(0,l-.1)];n=20 if nx else 9
    for i in range(4):      # des quartiers blancs et rouges
        for q_ in(0,1):a0=(i+q_*.5)*pi/2;g.tour(0,0,prof,CREM if q_ else ROF,n//4 if n>=16 else 2,a0,a0+pi/4)
    P,N,C,I=g.fin();t=.24;c,s=np.cos(t),np.sin(t);T=lambda P:np.c_[-(P[:,1]*c-P[:,0]*s),P[:,1]*s+P[:,0]*c,P[:,2]];P,N=T(P),T(N);m.add(P+[x1-.10,1.72,0],N,C,I)
    m.boite(x1-.30,x1-.06,.92,2.0,-.55,.55,GRF,.05);[m.barre((x0+.35,.9,s*.75),(x0+.45,2.05,s*.42),.07,GRF,7) for s in(1,-1)];tole(m,[(x0-.05,2.55),(x0+.30,2.85),(x0+.72,3.05)],-.36,.36,GRF,nx);tole(m,[(x0+.05,2.2),(x0-.18,1.6),(x0-.25,1.15)],-.20,.20,GRF,nx);garde(m,R,w,FOND,nx)
def a_citerne(m,x0,x1,w,R,pe,nx,H,co=ALU,ban=None):
    g=M();l=x1-x0-.05;g.tour(0,0,[(0,-.10),(.62,-.03),(.93,.10),(1.,.24),(1.,l-.24),(.93,l-.10),(.62,l+.03),(0,l+.10)],co,24 if nx else 9);nx and [g.tour(0,0,[(1.,y-.05),(1.025,y),(1.,y+.05)],sb(co,.88),24) for y in np.linspace(.5,l-.5,4)];P,N,C,I=g.fin();ry=.72;m.add(np.c_[P[:,1]+x0+.02,P[:,0]*ry+1.66,P[:,2]*(w-.10)],np.c_[N[:,1],N[:,0]/ry,N[:,2]],C,I)
    for x in np.linspace(x0+.7,x1-.7,2):m.tour(x,0,[(.24,2.30),(.24,2.46),(.20,2.50),(0,2.50)],GRF,12)
    for s in(1,-1):m.boite(x0+.05,x1-.05,.88,1.10,*sorted((s*.52,s*(w-.05))),GRF,.04);bande(m,x0+.6,x1-.6,1.52,1.80,w-.105,ban or BLU,.012,nx,.08)
    if nx:[m.barre((x0-.05,y,-.2),(x0-.05,y,.2),.02,GRF,5) for y in np.arange(1.0,2.3,.26)];[m.barre((x0-.05,.9,z),(x0-.05,2.4,z),.025,GRF,5) for z in(-.2,.2)]
    garde(m,R,w,FOND,nx)
def a_ordures(m,x0,x1,w,R,pe,nx,H):
    caisson(m,x0+.75,x1,1.0,H-.10,w-.02,pe,.26,nx);caisson(m,x0+.02,x0+.98,.86,H-.28,w-.02,sb(pe,.90),.30,nx)
    if nx:[bande(m,x-.045,x+.045,1.02,H-.42,w-.03,sb(pe,.92),.05,nx,.02) for x in np.linspace(x0+1.15,x1-.25,5)]
    pave(m,x0+.0,1.02,1.75,-w+.25,w-.25,(.16,.17,.18,0),.02,-1,.08);[m.barre((x0-.06,.60,s*(w-.25)),(x0+.12,1.0,s*(w-.25)),.04,GRF,6) for s in(1,-1)];m.boite(x0-.16,x0+.10,.52,.57,-w+.1,w-.1,GRF,.0);nx and [bande(m,x0+.10+.18*i,x0+.20+.18*i,1.0,1.12,w-.02,ORA if i%2 else CREM,.014,nx,0) for i in range(4)];garde(m,R,w,FOND,nx)
def a_fourgon(m,x0,x1,w,R,pe,nx,H,ban=CREM,cap=0):
    caisson(m,x0,x1,.92,H-.06,w,pe,.16,nx);bande(m,x0+.10,x1-.10,1.55,1.86,w,ban,.012,nx,.04)
    if cap:caisson(m,x1-.10,x1+cap,2.32,H-.08,w-.02,pe,.18,nx)
    if nx:pave(m,x0,1.05,H-.30,-w+.18,-.02,sb(pe,.94),.02,-1,.05);pave(m,x0,1.05,H-.30,.02,w-.18,sb(pe,.94),.02,-1,.05);[m.barre((x0-.05,1.2,z),(x0-.05,H-.5,z),.018,CHR,5) for z in(-.10,.10)]
    garde(m,R,w-.02,FOND,nx)
def a_fpt(m,x0,x1,w,R,pe,nx,H):
    y1=H-.30;caisson(m,x0,x1,.82,y1,w,pe,.14,nx);n=3;l=(x1-x0-.3)/n
    for i in range(n):
        a=x0+.12+i*(l+.02);bande(m,a+.05,a+l-.05,1.10 if not any(abs(a+l/2-c)<.7 for c,_,_ in R) else 1.22,y1-.24,w,ALU,.012,nx,.04)
        if nx:[bande(m,a+.07,a+l-.07,y,y+.012,w,sb(ALU,.72),.018,nx,0) for y in np.arange(1.26,y1-.28,.11)]
    bande(m,x0+.06,x1-.06,.96,1.06,w,CREM,.014,nx,.02);garde(m,R,w-.02,FOND,nx)
    for z in(-.62,.10):      # les echelles sur le toit
        [m.barre((x0+.1,y1+.16,z+e),(x1+1.0,y1+.16,z+e),.035,BOI if z<0 else ALU,6) for e in(0,.42)];nx and [m.barre((x,y1+.16,z),(x,y1+.16,z+.42),.022,BOI if z<0 else ALU,5) for x in np.arange(x0+.3,x1+.9,.34)]
    nx and m.tour(x0+.02,0,[(0,.0)]*2,ROF,6) if False else None
def a_echelle(m,x0,x1,w,R,pe,nx,H):
    caisson(m,x0,x1,.92,1.42,w,pe,.10,nx);bande(m,x0+.1,x1-.1,1.06,1.18,w,CREM,.014,nx,.02);xt=x0+1.7;m.tour(xt,0,[(.72,1.42),(.72,1.58),(.52,1.64),(.46,2.0),(0,2.02)],GRF,18 if nx else 8);galet(m,xt-.45,xt+.55,1.95,2.35,-.62,.62,pe,.12,3)
    a=.13;L_=7.4;f=lambda u,v,z:(xt-.5+u*np.cos(a)-v*np.sin(a),2.42+u*np.sin(a)+v*np.cos(a),z)
    for j,(w_,h,u0,u1) in enumerate(((.46,.34,0,5.6),(.36,.28,1.2,L_))):
        for s in(1,-1):
            m.barre(f(u0,.05+.05*j,s*w_),f(u1,.05+.05*j,s*w_),.045,ALU,6);m.barre(f(u0,h+.05*j,s*w_),f(u1,h+.05*j,s*w_),.035,ALU,6)
            if nx:U=np.linspace(u0,u1,14);[m.barre(f(U[i],(.05 if i%2 else h)+.05*j,s*w_),f(U[i+1],(h if i%2 else .05)+.05*j,s*w_),.018,ALU,4) for i in range(13)]
        nx and [m.barre(f(u,.05+.05*j,-w_),f(u,.05+.05*j,w_),.022,ALU,5) for u in np.arange(u0+.2,u1,.36)]
    c=f(L_+.35,0,0);galet(m,c[0]-.38,c[0]+.38,c[1]-.15,c[1]+.75,-.52,.52,CREM,.12,3);galet(m,c[0]-.33,c[0]+.33,c[1]+.70,c[1]+.765,-.46,.46,GRF,.10,3);garde(m,R,w-.02,FOND,nx)
def a_depan(m,x0,x1,w,R,pe,nx,H):
    caisson(m,x0,x1,.90,1.28,w,pe,.10,nx);nx and [bande(m,x0+.1+.30*i,x0+.25+.30*i,1.0,1.14,w,NOIR if i%2 else CREM,.014,nx,.0) for i in range(int((x1-x0-.3)/.30))]
    for s in(1,-1):m.barre((x1-.25,1.25,s*.75),(x0+.55,H-.25,s*.22),.075,ROF,8);m.barre((x0+.35,1.25,s*.80),(x0+.55,H-.25,s*.22),.06,ROF,8);nx and m.barre((x1-1.0,1.9,s*.50),(x0+.42,1.8,s*.56),.045,ROF,6)
    m.barre((x0+.55,H-.25,-.30),(x0+.55,H-.25,.30),.09,GRF,9);m.barre((x0+.50,H-.3,0),(x0+.05,1.55,0),.018,NOIR,4);m.tour(x0+.05,0,[(0,1.30),(.07,1.36),(.08,1.46),(.04,1.56),(0,1.57)],GRF,9);g=M();g.tour(0,0,[(.20,-.4),(.20,.4),(0,.41)],GRF,14);P,N,C,I=g.fin();m.add(np.c_[P[:,0]+x1-.7,P[:,2]+1.48,P[:,1]],np.c_[N[:,0],N[:,2],N[:,1]],C,I);garde(m,R,w-.02,FOND,nx)
def a_balai(m,x0,x1,w,R,pe,nx,H):
    caisson(m,x0,x1,.62,H-.12,.98,CREM,.30,nx);bande(m,x0+.12,x1-.08,.78,1.10,.985,h_('#5fa04f'),.014,nx,.05)
    for s in(1,-1):m.tour((x0+x1)/2+.35,s*1.02,[(.42,.05),(.40,.16),(.22,.26),(.07,.30),(.07,.60),(0,.62)],h_('#d9a23c'),16 if nx else 7);m.barre(((x0+x1)/2+.35,.55,s*1.02),((x0+x1)/2+.2,.85,s*.7),.045,GRF,6)
    pave(m,x0,1.0,1.7,-.6,.6,sb(CREM,.88),.02,-1,.08)
def a_grumes(m,x0,x1,w,R,pe,nx,H):
    for s in(1,-1):[m.barre((x,.95,s*(w-.10)),(x,H-.45,s*(w-.02)),.06,ROF,7) for x in(x0+1.0,x1-1.2,(x0+x1)/2)]
    [m.boite(x-.12,x+.12,.90,1.06,-w+.06,w-.06,ROF,.02) for x in(x0+1.0,x1-1.2,(x0+x1)/2)];g=np.random.default_rng(4);r=.29
    for j in range(4):
        for i in range(4-j):
            z=(i-(3-j)/2)*.60;y=1.36+j*.52;a,b=x0+.05+g.random()*.4,x1-.15-g.random()*.4;m.barre((a,y,z),(b,y,z),r,[BOF,sb(BOF,1.12),sb(BOF,.9)][(i+j)%3],12 if nx else 6)
            for x,s in((a,-1),(b,1)):
                for rr,cc in((r*.97,PAI),(r*.5,sb(PAI,.86))) if nx else ((r*.97,PAI),):A=np.arange(12)*pi/6;m.add([(x+s*(.004 if rr>r*.6 else .010),y,z)]+[(x+s*(.004 if rr>r*.6 else .010),y+rr*np.sin(t),z+rr*np.cos(t)) for t in A],(s,0,0),cc,[[0,q+1,(q+1)%12+1] for q in range(12)])
    garde(m,R,w,FOND,nx)
def a_semi(m,x0,x1,w,R,pe,nx,H,co=(.55,.60,.48,0)):
    caisson(m,x0,x1-.0,1.10,H-.05,w,co,.22,nx);bande(m,x0+.05,x1-.05,1.02,1.16,w,GRF,.02,nx,.0)
    if nx:[bande(m,x-.025,x+.025,1.14,1.28,w,CREM,.018,nx,0) for x in np.arange(x0+.4,x1-.2,.55)];[bande(m,x-.012,x+.012,1.30,H-.30,w,sb(co,.90),.008,nx,0) for x in np.arange(x0+1.1,x1-.6,1.35)];[m.barre((x1-2.2,.25,s*.62),(x1-2.2,1.05,s*.62),.06,GRF,7) for s in(1,-1)]
    garde(m,R,w-.02,FOND,nx)
def a_frigo(m,x0,x1,w,R,pe,nx,H):
    a_semi(m,x0,x1,w,R,pe,nx,H,CREM);bande(m,x0+1.2,x1-1.2,1.95,2.55,w,pe,.014,nx,.08);bande(m,x0+1.5,x1-1.5,2.08,2.18,w,CREM,.02,nx,.04);m.boite(x1-.02,x1+.22,2.3,H-.25,-.8,.8,GRF,.06)
def a_bouteille(m,x0,x1,w,R,pe,nx,H):
    caisson(m,x0,x1,.86,1.40,w,pe,.14,nx);g=M();l=x1-x0-.35;V=h_('#3c8a4c');T=[(0,0),(.40,.02),(.50,.10),(.50,l*.55),(.42,l*.68),(.18,l*.80),(.15,l*.97),(0,l*.97)];g.tour(0,0,T,V,18 if nx else 8);g.tour(0,0,[(.505,l*.14),(.51,l*.16),(.51,l*.46),(.505,l*.48)],CREM,18 if nx else 8);g.tour(0,0,[(.17,l*.90),(.18,l*.92),(.18,l),(0,l+.02)],h_('#d2a94e'),14 if nx else 6);P,N,C,I=g.fin();m.add(np.c_[P[:,1]+x0+.12,P[:,0]+1.95,P[:,2]],np.c_[N[:,1],N[:,0],N[:,2]],C,I);[m.boite(x-.10,x+.10,1.38,1.62,-.45,.45,BOF,.03) for x in(x0+.5,x0+l*.5)];garde(m,R,w-.02,FOND,nx)
camion('berliet',dict(L=2.35,H=2.25,nezl=1.05,yc=1.30,vh=.84,rf=.13,jante=h_('#8c7a4a'),pc='c',lgr=.18,hg=.20,yg=.95),a_caisses,co='#5d6a3c')
camion('latil',dict(L=2.45,H=2.25,nezl=1.10,yc=1.30,vh=.84,rf=.13,lgr=.18,hg=.20,yg=.95),a_bache)
camion('u23',dict(L=2.55,H=2.05,nezl=1.15,yc=1.24,vh=.80,rf=.13,lgr=.18,hg=.20,yg=.90,nez=.35),a_sacs,co='#3f6a4a')
camion('fpt',dict(L=2.9,H=2.45,nezl=.55,yc=1.38,vh=.86,gyro=BLU,rf=.13),a_fpt)
camion('echelle',dict(L=2.5,H=2.4,nezl=.75,yc=1.38,vh=.86,gyro=BLU,rf=.13),a_echelle)
camion('benne',dict(L=1.95,H=2.45,nezl=.35,yc=1.40,vh=.86,rf=.13),a_benne,co='#e08a34')
camion('toupie',dict(L=1.85,H=2.45,yc=1.40,vh=.88,rf=.13),a_toupie,co='#d6dadd')
camion('citerne_l',dict(L=2.1,H=2.4,nezl=.45,yc=1.36,vh=.86,rf=.13),a_citerne,co='#3f8a80')
camion('ordures',dict(L=1.85,H=2.45,yc=1.40,vh=.88,gyro=ORA,rf=.13),a_ordures,co='#4f9a4a')
camion('depan',dict(L=2.5,H=2.2,nezl=1.0,yc=1.30,vh=.84,gyro=ORA,rf=.13),a_depan,H=3.0)
camion('balayeuse',dict(L=1.45,H=2.15,yc=1.25,vh=.90,W=1.75,gyro=ORA,rf=.09,lgr=.18,hg=.08,yg=.80,yf=.78,bas=.40,yp=.50,epc=.06),a_balai,co='#fff7ef',ch=0)
camion('semi',dict(L=2.45,H=2.5,nezl=.80,yc=1.42,vh=.86,rf=.13),a_semi,co='#ded4be',ec=.55)
camion('magnum',dict(L=2.0,H=3.25,yc=1.75,vh=.92,ph='q',rf=.11,yf=.92,lgr=.30,hg=.22,yg=1.22,inc=.18,pc='p',epc=.16),a_frigo,co='#8a2f4a',ec=.60)
camion('grumier',dict(L=2.5,H=2.4,nezl=.85,yc=1.38,vh=.86,rf=.13),a_grumes,co='#3f6a44',ec=.30)
camion('demenag',dict(L=2.0,H=2.35,yc=1.38,vh=.88,rf=.13,nezl=.30),lambda *a:a_fourgon(*a,cap=.95))
camion('expo',dict(L=2.3,H=2.3,nezl=.70,yc=1.34,vh=.86,rf=.13),a_bouteille,H=2.6)
camion('salade',dict(L=2.5,H=2.25,nezl=1.05,yc=1.30,vh=.84,rf=.13,lgr=.18,hg=.20,yg=.95),lambda m,x0,x1,w,R,pe,nx,H:(caisson(m,x0,x1+.2,.80,H-.08,w-.02,pe,.18,nx),[[bande(m,x,x+.035,1.55,1.95,w-.02,CREM,.014,nx,0) for x in(x_+np.arange(4)*.075)] for x_ in np.linspace(x0+.4,x1-.6,4)] if nx else None,garde(m,R,w,pe,nx)))
def van(ban=None,vit=0,cote=1,nerv=0,extra=None,co2=None):
    def f(m,x0,x1,w,R,pe,nx,H):
        c=co2 or pe;y1=H;caisson(m,x0,x1+.16,.40,y1,w,c,.20,nx)
        for cx,cy,r in R:      # le passage de roue, creuse d'un arc sombre et borde
            A=np.linspace(0,pi,10 if nx else 5)
            for s in(1,-1):
                m.add([(cx,cy,s*(w+.012))]+[(cx+r*1.12*np.cos(t),cy+r*1.12*np.sin(t),s*(w+.012)) for t in A],(0,0,s),FOND,[[0,i+1,i+2] for i in range(len(A)-1)]);m.quad((cx-r*1.12,.38,s*(w+.012)),(cx+r*1.12,.38,s*(w+.012)),(cx+r*1.12,cy,s*(w+.012)),(cx-r*1.12,cy,s*(w+.012)),FOND,(0,0,s));nx and [m.barre((cx+r*1.14*np.cos(a_),cy+r*1.14*np.sin(a_),s*(w+.01)),(cx+r*1.14*np.cos(b_),cy+r*1.14*np.sin(b_),s*(w+.01)),.025,c,5) for a_,b_ in zip(A[:-1],A[1:])]
        if ban:bande(m,x0+.10,x1+.06,1.02,1.20,w,ban,.014,nx,.03)
        l=(x1-x0-.25)
        for i in range(vit):a_=x0+.16+i*l/vit;bande(m,a_+.05,a_+l/vit-.05,1.32,1.32+min(.52,y1-1.62),w-.012,VIT,.02,nx,.07)
        if nerv and nx:[bande(m,x0+.08,x1+.05,y,y+.035,w,sb(c,.90) if c!=PEINT else (.86,.86,.86,1),.022,nx,.0) for y in np.arange(.62,y1-.35,.13)]
        if nx:pave(m,x0,.62,y1-.32,-w+.16,-.02,sb(c,.94),.018,-1,.05);pave(m,x0,.62,y1-.32,.02,w-.16,sb(c,.94),.018,-1,.05);pave(m,x0-.015,1.32,y1-.42,-w+.28,-.12,VIT,.02,-1,.05);pave(m,x0-.015,1.32,y1-.42,.12,w-.28,VIT,.02,-1,.05)
        m.boite(x0-.10,x0+.05,.42,.54,-w+.06,w-.06,CHR,.03)
        if extra:extra(m,x0,x1,w,pe,nx,H)
    return f
def comptoir(co1,co2,den):
    def f(m,x0,x1,w,pe,nx,H):
        a,b=x0+.35,x1-.15
        for s in(1,):
            bande(m,a,b,1.20,H-.38,w,den,.02,nx,.04);m.boite(a-.08,b+.08,1.12,1.20,w-.02,w+.42,CREM,.03);n=max(4,int((b-a)/.30));X=np.linspace(a-.10,b+.10,n+1)
            for i in range(n):c=co1 if i%2 else co2;y0,y1=H-.30,H-.62;[m.quad((X[i],y0+e,w+.0),(X[i+1],y0+e,w+.0),(X[i+1],y1+e,w+.72),(X[i],y1+e,w+.72),c,(0,1 if e==0 else -1,.4 if e==0 else -.4)) for e in(0,-.02)];m.quad((X[i],y1,w+.72),(X[i+1],y1,w+.72),(X[i+1],y1-.14,w+.73),(X[i],y1-.14,w+.73),c,(0,0,1))
            if nx:[mo.boule(m,a+.14+.20*i,1.19,w+.10+.13*(i%2),.085,.16,[ROUG,(.95,.62,.22,0),(.55,.72,.34,0),JAU][i%4],7) for i in range(int((b-a-.2)/.20))]
    return f
def cornet(m,x0,x1,w,pe,nx,H):
    comptoir((.96,.70,.80,0),CREM,(.42,.28,.30,0))(m,x0,x1,w,pe,nx,H-.0);x=(x0+x1)/2;y=H;n=16 if nx else 7;m.tour(x,0,[(.05,y),(.30,y+.95),(.34,y+1.0)],h_('#d9a25c'),n);nx and [m.tour(x,0,[(.05+.25*t,y+.95*t-.02),(.075+.25*t,y+.95*t),(.05+.25*t,y+.95*t+.02)],h_('#c08a48'),n) for t in(.3,.5,.7,.9)];[mo.boule(m,x+dx,y+dy,dz,r,r*1.8,c,n) for dx,dy,dz,r,c in((0,.92,0,.40,(.97,.80,.86,0)),(.02,1.25,0,.30,CREM))];mo.boule(m,x,y+1.72,0,.09,.17,ROUG,8)
def barquette(m,x0,x1,w,pe,nx,H):
    comptoir(ROF,CREM,(.40,.26,.20,0))(m,x0,x1,w,pe,nx,H);x=(x0+x1)/2-.2;y=H;g=np.random.default_rng(1);galet(m,x-.30,x+.30,y-.02,y+.55,-.22,.22,ROF,.06,2);galet(m,x-.315,x+.315,y+.20,y+.32,-.235,.235,CREM,.06,2)
    for i in range(16 if nx else 7):a,b=g.uniform(-.22,.22),g.uniform(-.14,.14);m.barre((x+a,y+.35,b),(x+a*1.35,y+.78+.30*g.random(),b*1.3),.045,h_('#f0c04c'),4)
CV=dict(L=1.50,vh=.88,yc=1.22,rf=.10,bas=.36,yp=.46,epc=.05,yf=.76,lgr=.18,hg=.08,yg=.74,inc=.34,nez=.24)
camion('typeh',dict(CV,H=2.16,nezl=.42,yc=1.18,lgr=.17,hg=.17,yg=.76,L=1.65),van(nerv=1),H=2.18,ch=0,ec=0)
camion('hepicier',dict(CV,H=2.16,nezl=.42,yc=1.18,lgr=.17,hg=.17,yg=.76,L=1.65),van(extra=comptoir(ROUG,CREM,(.40,.28,.20,0))),H=2.30,ch=0,ec=0)
camion('estafette',dict(CV,H=1.95,yc=1.14),van(CREM,2),H=1.98,ch=0,ec=0)
camion('j7',dict(CV,H=2.10,gyro=BLU),van(CREM,1),H=2.12,ch=0,ec=0)
camion('postale',dict(CV,H=1.72,nezl=.55,yc=1.02,L=1.95,yf=.66,yg=.64,ph='q',lgr=.15,hg=.06,gr='n',W=1.56),van(h_('#2f4f8a')),H=1.80,ch=0,ec=0)
camion('ambul',dict(CV,H=2.10,nezl=.35,L=1.75,ph='q',gr='n',gyro=BLU),van(h_('#e0702c'),0,extra=lambda m,x0,x1,w,pe,nx,H:[bande(m,x1-.45+a,x1-.45+b,H-.62+c,H-.62+d,w,BLU,.02,nx,.0) for a,b,c,d in((-.05,.05,-.17,.17),(-.17,.17,-.05,.05))]),H=2.36,ch=0,ec=0)
camion('police',dict(CV,H=2.05,gyro=BLU),van(CREM,3),H=2.08,ch=0,ec=0)
camion('glacier',dict(CV,H=2.10),van(extra=cornet),H=2.24,ch=0,ec=0)
camion('frites',dict(CV,H=2.25,yc=1.26),van(extra=barquette),H=2.50,ch=0,ec=0)
def prendre(k,J,g,W):
    e=J['formes']['a_'+k][0];q=dict(MOD[k]);L=(e[8]-e[5]-.07)*q.pop('L_',1.);R=sorted((w[0],w[1],w[2]) for w in W if w[4]>0);w=2*max(w_[4] for w_ in W)+.03
    q.update(L=L,W=min(w,q.pop('W_',9)),an=g['y'],R=R,pe=PEINT if g['co']=='#ffffff' else h_(g['co']))
    q.setdefault('H',e[9]);f=q['toit'][len(q['toit'])//2][1];d=q['H']-.05-f if q.get('H_',1) else 0
    dx=(e[5]+e[8])/2;q['R']=[(c-dx,y,r) for c,y,r in R];q['dx']=dx
    X=lambda P:[(p[0]*L,p[1]) for p in P];q['capot']=X(q['capot']);t=X(q['toit']);q['toit']=[t[0]]+[(x,y+d*(y-t[0][1])/(f-t[0][1])) for x,y in t[1:-1]]+[t[-1]]
    if 'plan' in q:q['plan']=X(q['plan'])
    for n in('mont','portes','poig'):
        if n in q:q[n]=[v*L for v in q[n]]
    if q.get('gr')=='m2':q['gr']='x'
    return q
def dessiner(q,fin=1):
    q=dict(q,fin=fin);FIN[0]=bool(fin);m=moderne(q);K=Corps(q);H=q['H']
    if fin:
        if q.get('taxi'):pave(m,0,H+.01,H+.17,-.20,.20,PLQ,.09,1,.04);pave(m,0,H+.01,H+.17,-.20,.20,PLQ,.09,-1,.04);pave(m,.085,H+.05,H+.12,-.14,.14,ROUG,.012,1,.0)
        if q.get('galerie') or q.get('barres'):
            x0,x1=q['toit'][1][0]+.10,q['toit'][-2][0]-.10
            for s in(1,-1):
                z=s*(K.serre((x0+x1)/2)[4][0]-.03);y=lambda x:float(K.yr(x))+.045;xs=np.linspace(x0,x1,6);[m.barre((a,y(a),z),(b,y(b),z),.020,CHR if q.get('galerie') else GRI,6) for a,b in zip(xs[:-1],xs[1:])]
                [m.barre((x,y(x)-.09,z),(x,y(x),z),.016,CHR,5) for x in(x0,x1)]
            if q.get('galerie'):[m.barre((x,float(K.yr(x))+.05,-K.serre(x)[4][0]),(x,float(K.yr(x))+.05,K.serre(x)[4][0]),.014,CHR,5) for x in np.linspace(x0+.1,x1-.1,5)]
        if q.get('antib'):[oeil(m,suit(K,z,.46,1)+.02,.44,z,.075,(1.,.86,.40,0),p=.06) for z in(-.24,.24)]
        if q.get('vert'):pave(m,suit(K,0,.60,1),.55,.67,-.09,.09,(.36,.66,.86,0),.04,1,.03)
    P,N,C,I=m.fin();P=P+[q['dx'],0,0];return P.astype('f4'),N,C,I

# ---------------------------------------------------------------- les bus, trolleys et cars qui restaient : une caisse arrondie, de grandes vitres, des portes a deux battants
SOMB=(.17,.19,.22,0);LUM=(1.,.80,.30,0)
BUS={}
def bus(k,x0,x1,H,W,R,P,**q):BUS[k]=dict(x0=x0,x1=x1,H=H,W=W,R=R,P=P,**q)
def dess_bus(k,fin=1):
    q=BUS[k];FIN[0]=bool(fin);nx=fin;m=M();x0,x1=q['x0']+.10,q['x1']-.10;a=(x1-x0)/2;cx=(x0+x1)/2;w=q['W']/2-.20;H=q['H'];rp=q.get('rp',.45);n=6 if nx else 2;c1,c2,ct=h_(q['c1']),h_(q['c2']),h_(q.get('ct',q['c2']));cb=h_(q.get('cb',q['c1']));y0=.36;yb=q.get('yb',1.30);v0,v1=q.get('v',(1.36,H-.62));rt=q.get('rt',.30);et=q.get('et')
    mur=lambda p,co,**z:balaye(m,a,w,rp,p,co,n,z.get('d'),cx,0)
    mur([(-.05,y0),(0,y0+.07),(0,yb)],c1);mur([(0,yb),(0,H-rt)],c2)
    A=np.linspace(0,pi/2,5 if nx else 2);mur([(-rt*1.15*(1-np.cos(t)),H-rt+rt*np.sin(t)) for t in A],ct,d=ct);e_=rp*.32;m.quad((x0+e_,y0+.02,-w+e_),(x1-e_,y0+.02,-w+e_),(x1-e_,y0+.02,w-e_),(x0+e_,y0+.02,w-e_),FOND,(0,-1,0))
    mur([(.0,yb-.05),(.014,yb-.04),(.014,yb+.03),(0,yb+.04)],cb)
    mur([(.0,yb-.20),(.010,yb-.19),(.010,yb-.08),(0,yb-.07)],(1,1,1,1))      # la bande a la couleur de la ligne
    cv=SOMB if q.get('noir') else c2      # entourage des vitres, sombre sur les bus modernes
    def vitrage(v0,v1,P):
        if q.get('noir'):mur([(0,v0-.05),(.008,v0-.04),(.008,v1+.04),(0,v1+.05)],SOMB)
        mur([(.012,v0),(.012,v1)],VIT)
        for s in(1,-1):
            pas=q.get('pas',1.25);X=[x0+rp*.8]+list(np.arange(x0+rp*.8+pas,x1-rp-.2,pas))+[x1-rp*.8]
            for x in X:
                if s>0 and any(p0-.10<x<p1+.10 for p0,p1 in P):continue
                b=M();b.boite(-.045,.045,v0-.02,v1+.02,-.02,.020,cv,.012 if nx else 0);Pp,N,C,I=b.fin();m.add(np.c_[Pp[:,0]+x,Pp[:,1],s*(Pp[:,2]+w)],np.c_[N[:,0],N[:,1],s*N[:,2]],C,I)
        for sx in(-1,1):
            for s in(1,-1):
                if not(q.get('noir') and sx>0):d=rp*(1-.7071)-.012;m.barre((cx+sx*(a-d),v0-.02,s*(w-d)),(cx+sx*(a-d),v1+.02,s*(w-d)),.055,cv,7 if nx else 4)
    PO=q['P'];vitrage(v0,v1,PO);et and vitrage(et[0],et[1],[])
    for p0,p1 in PO:      # les portes
        b=M();y1=v1+.02;l=(p1-p0)/2;b.boite(p0,p1,y0+.03,y1,-.02,.026,SOMB,.03 if nx else 0)
        for i in(0,1):b.boite(p0+i*l+.05,p0+(i+1)*l-.03,y0+.16,y1-.07,-.02,.040,VIT,.03 if nx else 0)
        if nx:[b.barre((p0+l+e,1.0,.06),(p0+l+e,1.55,.06),.014,CHR,5) for e in(-.05,.05)]
        P,N,C,I=b.fin();m.add(P+[0,0,w],N,C,I)
    # la face avant : pare-brise, girouette, essuie-glaces, phares
    z=w-rp*.55;yv=q.get('yv',v0-.10)
    pave(m,x1-.01,yv,v1+.03,-z,z,VIT,.030,1,.08)
    if q.get('montant',q['an']<1965):m.barre((x1+.03,yv+.02,0),(x1+.03,v1,0),.028,c2,6)
    if nx:
        for s in(-.55,.25):m.barre((x1+.045,yv+.03,s),(x1+.045,yv+.62,s+.34),.012,NOIR,4)
    top=(et[1] if et else v1);yg=top+.07;pave(m,x1-.02,yg,yg+.22,-z*.80,z*.80,SOMB,.035,1,.04);nx and [pave(m,x1+.0,yg+.05,yg+.17,a_,b_,LUM,.040,1,.0) for a_,b_ in((-z*.70,-z*.52),(-z*.40,z*.66))]
    yp=q.get('yp',.80 if yb>1.0 else .68);hf=min(.40,yb-.88) if yb>1.0 else .16;yf=.72 if yb>1.0 else .60
    for s in(1,-1):
        zp=s*(w-rp*.9)
        if q['an']<1980:oeil(m,x1-.01,yp,zp,.12 if nx else .11);nx and not q.get('calb') and rp<.9 and oeil(m,x1-.02,yp,zp-s*.30,.085)
        else:pave(m,x1-.02,yp-.09,yp+.09,*sorted((zp-s*.26,zp+s*.06)),PHA,.035,1,.05)
        nx and pave(m,x1-.02,yp-.05,yp+.05,*sorted((zp+s*.14,zp+s*.24)),ORA,.020,1,.02)
        pave(m,x0+.02,yf,yf+hf,*sorted((s*(w-rp*.95-.10),s*(w-rp*.95+.05))),ROUG,.040,-1,.03);nx and pave(m,x0+.02,yf+hf+.02,yf+hf+.12,*sorted((s*(w-rp*.95-.10),s*(w-rp*.95+.05))),ORA,.036,-1,.02)
        # retroviseurs
        if nx and k!='navette':m.barre((x1-rp*.32,v1-.02,s*(w-rp*.32)),(x1+.16,v1-.08,s*(w+.10)),.020,SOMB,5);galet(m,x1+.10,x1+.20,v1-.42,v1-.08,*sorted((s*(w+.02),s*(w+.20))),SOMB,.04,2)
    for x,s in((x1,1),(x0,-1)):pave(m,x-s*.02,.38,.56,-w+rp*.5,w-rp*.5,q.get('pcb') or ((.42,.44,.47,0) if q['an']>1965 else CHR),.075,s,.05);nx and pave(m,x+s*.05,.42,.52,-.24,.24,PLQ if s>0 or q['an']<1960 or q['an']>2007 else JAU,.035,s,.01)
    if q.get('calb') and nx:g_=min(.42,w-rp*.9-.20);pave(m,x1-.01,.70,1.04,-g_,g_,CHR,.03,1,.08);[m.barre((x1+.04,y,-g_+.06),(x1+.04,y,g_-.06),.012,(.3,.32,.35,0),4) for y in np.linspace(.76,.98,4)]
    pave(m,x0+.02,v0+.05,v1,-w+rp,w-rp,VIT,.030,-1,.08)
    if nx and yb>1.0:pave(m,x0+.02,.66,yb-.12,-w+rp+.10,w-rp-.10,sb(c1,.92),.024,-1,.04);[pave(m,x0,y,y+.025,-w+rp+.25,w-rp-.25,sb(c1,.70),.030,-1,0) for y in np.arange(.76,1.05,.07)]
    for c,r in q['R']:      # passages de roue et roues
        A=np.linspace(0,pi,11 if nx else 5);e=.016
        for s in(1,-1):
            m.add([(c,r,s*(w+e))]+[(c+r*1.13*np.cos(t),r+r*1.13*np.sin(t),s*(w+e)) for t in A],(0,0,s),FOND,[[0,i+1,i+2] for i in range(len(A)-1)]);m.quad((c-r*1.13,y0-.02,s*(w+e)),(c+r*1.13,y0-.02,s*(w+e)),(c+r*1.13,r,s*(w+e)),(c-r*1.13,r,s*(w+e)),FOND,(0,0,s));nx and [m.barre((c+r*1.15*np.cos(a_),r+r*1.15*np.sin(a_),s*(w+.012)),(c+r*1.15*np.cos(b_),r+r*1.15*np.sin(b_),s*(w+.012)),.028,c1,5) for a_,b_ in zip(A[:-1],A[1:])];roue(m,c,r,r,w+.045,s,jante=CREM if q['an']<1975 else JANTE,fin=nx)
    for b_ in q.get('toit',[]):galet(m,cx+b_[0]*a,cx+b_[1]*a,H-.03,H+b_[2],-w*.66,w*.66,h_(q.get('cbo','#eef0ee')),.18,3 if nx else 2)
    if q.get('gal'):
        xa,xb=x0+.7,x1-1.3;[m.barre((xa,H+.16,s*w*.72),(xb,H+.16,s*w*.72),.025,CHR,6) for s in(1,-1)];nx and [m.barre((x,H+.12,-w*.72),(x,H+.12,w*.72),.02,CHR,5) for x in np.linspace(xa,xb,8)];nx and [m.barre((x,H-.06,s*w*.72),(x,H+.16,s*w*.72),.02,CHR,5) for x in np.linspace(xa,xb,5) for s in(1,-1)]
        g=np.random.default_rng(5);[galet(m,x,x+.62,H+.13,H+.13+.22+.16*g.random(),z_-.30,z_+.30,[BOF,ROF,h_('#c9a368'),h_('#3f6a8a'),h_('#5f7f52')][(i+j)%5],.06,2) for i,x in enumerate(np.arange(xa+.15,xb-.65,.78)) for j,z_ in enumerate((-.38,.36)) if g.random()<.8]
    if q.get('perche'):
        for s in(1,-1):m.barre((cx-.3,H-.02,s*.28),(x0-.30 if x0-.3>q['x0']-.6 else x0,q['perche'],s*.34),.028,NOIR,6)
        galet(m,cx-.7,cx+.1,H-.03,H+.16,-.45,.45,sb(ct,.9),.12,2)
    P,N,C,I=m.fin();return P.astype('f4'),N,C,I
bus('bus2',-5.05,5.14,3.03,2.93,[(-2.8,.56),(1.79,.56)],[(-2.15,-1.05),(2.45,3.55)],an=1938,c1='#c8492f',c2='#f6e9cc',rp=.95,rt=.42,calb=1,pas=1.05,yb=1.22,v=(1.38,2.35))
bus('bus3',-5.55,5.64,3.08,2.93,[(-3.3,.56),(3.19,.56)],[(-.35,.75),(3.85,4.95)],an=1965,c1='#c23f2c',c2='#f4ecd8',rp=.42,rt=.26,pas=1.35)
bus('somua',-5.16,5.24,3.08,2.93,[(-2.9,.56),(2.79,.56)],[(-.75,.35),(3.45,4.55)],an=1955,c1='#2f6a48',c2='#f1ead0',rp=.60,rt=.36,calb=1,pas=1.15)
bus('plr',-5.36,5.44,3.03,2.93,[(-3.1,.56),(2.69,.56)],[(-.95,.15),(3.35,4.45)],an=1955,c1='#2f5a8c',c2='#f1ead6',rp=.62,rt=.38,calb=1,pas=1.15)
bus('sg2',-3.15,3.24,2.83,2.58,[(-1.95,.44),(1.95,.44)],[(.45,1.55)] and [(.35,1.35)],an=1972,c1='#e0762c',c2='#f4ecdc',rp=.40,rt=.26,pas=1.0,v=(1.32,2.22),yb=1.22)
bus('pr100',-5.71,5.79,3.08,2.93,[(-3.45,.56),(3.29,.56)],[(-.75,.35),(3.95,5.05)],an=1971,c1='#e07a34',c2='#f6f0e2',rp=.36,rt=.24,pas=1.45,noir=1)
bus('cruisair',-6.05,6.14,3.59,2.93,[(-3.8,.56),(3.69,.56)],[(4.35,5.45)],an=1975,c1='#f1ece0',c2='#f1ece0',cb='#e0762c',ct='#f7f3ea',rp=.40,rt=.28,pas=1.6,noir=1,yb=1.55,v=(1.72,2.95),yv=1.45,toit=[(-.7,-.4,.12)])
bus('u55',-4.75,4.81,2.95,2.93,[(-2.5,.56),(1.99,.56)],[(2.65,3.75)],an=1956,c1='#c43a52',c2='#7fb6c6',ct='#a9d3de',cb='#f4ecd8',rp=1.0,rt=.45,pas=1.15,yb=1.20,v=(1.36,2.30),bulle=1)
bus('ap52',-5.66,5.71,3.02,2.93,[(-3.4,.56),(2.99,.56)],[(3.65,4.75)],an=1956,c1='#2f6f78',c2='#f3ead2',ct='#2f6f78',rp=.85,rt=.42,calb=1,pas=1.15,gal=1)
bus('gx107',-5.75,5.84,3.14,2.93,[(-3.5,.56),(3.39,.56)],[(-.45,.65),(4.05,5.15)],an=1983,c1='#2f7f5a',c2='#f4f0e6',rp=.32,rt=.22,pas=1.5,noir=1,toit=[(-.8,-.35,.13)])
bus('r312',-6.05,6.14,3.05,2.93,[(-3.8,.56),(3.69,.56)],[(-3.15,-2.05),(-.35,.75),(4.35,5.45)],an=1987,c1='#3f9f6f',c2='#f1f2ec',rp=.34,rt=.24,pas=1.5,noir=1,toit=[(-.45,-.15,.10)],v=(1.22,2.42),yb=1.08)
bus('agora',-6.05,6.14,3.05,2.93,[(-3.8,.56),(3.71,.56)],[(-3.15,-1.95),(-.25,1.05),(4.40,5.55)],an=1995,c1='#c23c30',c2='#f3eee2',rp=.42,rt=.28,pas=1.5,noir=1,v=(1.06,2.42),yb=.94,toit=[(-.1,.35,.18)])
bus('inter',-6.05,6.14,3.30,2.93,[(-3.8,.56),(3.79,.56)],[(-.75,.35),(4.45,5.55)],an=2008,c1='#2f6f94',c2='#f2efe6',rp=.40,rt=.28,pas=1.6,noir=1,yb=1.35,v=(1.50,2.66),yv=1.25,toit=[(-.5,.0,.17)])
bus('ebus',-6.05,6.11,3.12,2.93,[(-3.8,.56),(3.61,.56)],[(-3.15,-1.95),(-.25,1.05),(4.30,5.50)],an=2016,c1='#f2f3ee',c2='#f2f3ee',ct='#8fc046',cb='#8fc046',rp=.46,rt=.34,pas=1.5,noir=1,v=(.98,2.44),yb=.86,toit=[(-.75,-.2,.34),(.0,.6,.34)],cbo='#8fc046')
bus('navette',-2.35,2.44,2.78,2.48,[(-1.4,.38),(1.4,.38)],[(-.60,.60)],an=2021,c1='#f3f4f0',c2='#f3f4f0',ct='#4f9fc0',cb='#4f9fc0',rp=.62,rt=.42,pas=1.3,noir=1,v=(.96,2.10),yb=.84,montant=0)
bus('vetra35',-5.26,5.26,3.05,2.83,[(-1.68,.56),(2.61,.56)],[(-1.05,.05),(3.25,4.35)],an=1938,c1='#2f6a8a',c2='#f1ead6',rp=.80,rt=.40,calb=1,pas=1.1,perche=4.12)
bus('vetra60',-6.15,6.15,3.10,2.93,[(-2.79,.56),(3.5,.56)],[(-.05,1.05),(4.15,5.25)],an=1948,c1='#c23f34',c2='#f1ead6',ct='#c23f34',rp=.70,rt=.38,calb=1,pas=1.15,perche=4.34)
bus('er100',-6.34,6.34,3.10,2.93,[(-2.9,.56),(3.84,.56)],[(-.25,.95),(4.52,5.65)],an=1977,c1='#c8443a',c2='#f4efe4',rp=.36,rt=.24,pas=1.45,noir=1,perche=4.38)
bus('epcmr',-5.55,5.64,4.38,2.93,[(-3.3,.56),(3.19,.56)],[(-1.15,-.05),(3.85,4.95)],an=1968,c1='#2f6a48',c2='#f1ead6',rp=.42,rt=.26,pas=1.35,v=(1.30,2.20),yb=1.18,et=(2.86,3.80))
bus('dcar',-6.66,6.74,4.18,2.93,[(-4.6,.56),(-3.2,.56),(4.19,.56)],[(-1.05,.05),(4.85,5.95)],an=1990,c1='#5f3a7a',c2='#f4f0ea',rp=.44,rt=.28,pas=1.6,noir=1,v=(1.36,2.12),yb=1.20,et=(2.66,3.62))
# ---------------------------------------------------------------- les quatre autos decouvertes : vis-a-vis, phaeton, course, Mehari
CUI=(.50,.28,.18,0);CUF=(.40,.21,.13,0);LAI=(.90,.70,.30,0);BOI=(.62,.42,.26,0)
def loft(m,S,co,n=5,bouts=True):
    """une caisse tendue sur des sections : x, demi-largeur, bas, haut, arrondi (0 a 1)"""
    A=[]
    for sx,sy,t in((1,1,0),(-1,1,1),(-1,-1,2),(1,-1,3)):
        for q in np.linspace(0,pi/2,n+1):A.append((sx,sy,np.cos(t*pi/2+q),np.sin(t*pi/2+q)))
    k=len(A);P=[]
    for x,w,b,h,r in S:
        e=min(w,(h-b)/2)*r;c=(b+h)/2;d=(h-b)/2;P+=[(x,c+sy*(d-e)+e*v,sx*(w-e)+e*u) for sx,sy,u,v in A]
    P=np.array(P);I=[t for j in range(len(S)-1) for i in range(k) for t in((j*k+i,j*k+(i+1)%k,(j+1)*k+(i+1)%k),(j*k+i,(j+1)*k+(i+1)%k,(j+1)*k+i))]
    N=np.zeros_like(P);T=np.array(I);g=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);C_=np.repeat(P.reshape(len(S),k,3).mean(1),k,0);[np.add.at(N,T[:,j],g) for j in range(3)];o=((P-C_)*N).sum();N=(N if o>0 else -N);N/=np.maximum(1e-9,np.linalg.norm(N,axis=1))[:,None];m.add(P,N,co,I)
    if bouts:
        for j,sg in((0,-1),(len(S)-1,1)):Q=P[j*k:(j+1)*k];m.add(np.vstack([Q.mean(0)[None],Q]),(sg,0,0),co,[[0,i+1,(i+1)%k+1] for i in range(k)])
def rayons(m,x,y,z,r,s,co,nr=10,l=.075,fin=1):
    """une roue a rayons : pneu rond, jante et moyeu"""
    if not fin:return roue(m,x,y,r,z+l*.7,s,jante=co,fin=0)
    g=M();e=l/2
    g.tour(0,0,[(r*.84,-e),(r*.95,-e*.9),(r,0),(r*.95,e*.9),(r*.84,e),(r*.83,0),(r*.84,-e)],PNEU,18 if fin else 10)
    for y0,y1 in((-e*.9,e*.9),):A=np.arange(19 if fin else 11)*2*pi/(18 if fin else 10);[g.barre((r*.80*np.cos(a),0,r*.80*np.sin(a)),(r*.80*np.cos(b),0,r*.80*np.sin(b)),r*.055,co,5) for a,b in zip(A[:-1],A[1:])]
    [g.barre((0,0,0),(r*.80*np.cos(a),0,r*.80*np.sin(a)),r*.032,co,5 if fin else 3) for a in np.arange(nr if fin else 6)*2*pi/(nr if fin else 6)];g.tour(0,0,[(0,-e*1.2),(r*.15,-e*1.1),(r*.15,e*1.3),(0,e*1.6)],LAI if co[2]<.5 else CHR,9)
    P,N,C,I=g.fin();m.add(np.c_[P[:,0]+x,P[:,2]+y,s*P[:,1]+z],np.c_[N[:,0],N[:,2],s*N[:,1]],C,I)
def banquette(m,x,y,w,l=.44,h=.50,dos=-1,co=CUI):
    """un siege de cuir capitonne ; dos : de quel cote est le dossier"""
    d=x+dos*(l/2+.02);loft(m,[(x-l/2-.02,w*.93,y+.02,y+.13,.8),(x-l/2+.05,w,y,y+.17,.7),(x+l/2-.05,w,y,y+.17,.7),(x+l/2+.02,w*.93,y+.02,y+.13,.8)],co,3);loft(m,[(d-.085,w*.90,y+.10,y+h-.05,.45),(d-.05,w,y+.06,y+h,.35),(d+.05,w,y+.06,y+h,.35),(d+.085,w*.90,y+.10,y+h-.05,.45)],co,3)
    if FIN[0]:
        for z in np.arange(-w+.14,w-.05,.20):mo.boule(m,d-dos*.09,y+.32,z,.018,.036,CUF,5);mo.boule(m,x,y+.162,z,.018,.02,CUF,5)
def aile(m,x,y,r,z,w,co,a0,a1,n=9):
    """un garde-boue mince qui suit la roue"""
    A=np.linspace(a0,a1,n);P=[(x+r*np.cos(a),y+r*np.sin(a)) for a in A]
    for e,sg in((0,1),(-.025,-1)):
        Q=np.array([(x+(r+e)*np.cos(a),y+(r+e)*np.sin(a),z+q) for a in A for q in(-w/2,w/2)]);N=np.array([(sg*np.cos(a),sg*np.sin(a),0) for a in A for q in(0,1)]);m.add(Q,N,co,[t for i in range(n-1) for t in((2*i,2*i+1,2*i+3),(2*i,2*i+3,2*i+2))])
def volant(m,x,y,z,r,inc):
    A=np.linspace(0,2*pi,13);c,s=np.cos(inc),np.sin(inc);p=lambda a:(x-r*np.sin(a)*s,y+r*np.sin(a)*c,z+r*np.cos(a));[m.barre(p(a),p(b),.018,NOIR,5) for a,b in zip(A[:-1],A[1:])];[m.barre((x,y,z),p(a),.012,LAI,4) for a in(0,2.1,4.2)]
def lanterne(m,x,y,z,r=.10):
    g=M();g.tour(0,0,[(0,-r*.9),(r*.8,-r*.7),(r,0),(r*.98,r*.7),(r*.80,r*.75)],LAI,11);g.tour(0,0,[(r*.82,r*.70),(r*.5,r*.86),(0,r*.92)],PHA,11);P,N,C,I=g.fin();m.add(np.c_[P[:,1]+x,P[:,2]+y,P[:,0]+z],np.c_[N[:,1],N[:,2],N[:,0]],C,I)
def siege_(m,x,y,z,w,co):
    j=M();banquette(j,x,y,w,.46,.60,-1,co);P,N,C,I=j.fin();C=C.copy();m.add(P+[0,0,z],N,np.where(np.abs(C-CUF).max(1)[:,None]<.01,(.16,.16,.18,0),C),I)
def dess_ouv(k,g,W_,fin=1):
    FIN[0]=bool(fin);nx=fin;m=M();pe=PEINT if g['co']=='#ffffff' else h_(g['co']);R=[w for w in W_]
    if k in('vis','panhard'):
        co=(.93,.76,.32,0) if k=='vis' else (.78,.22,.16,0)
        for x,y,r,a,b in R:rayons(m,x,y,(a+b)/2,r,1 if a>0 else -1,co,12 if k=='panhard' else 10,fin=nx)
    X=sorted({w[0] for w in R})
    if k=='vis':      # on se fait face ; le conducteur est derriere, le moteur sous son siege
        [m.barre((-1.15,.50,s*.36),(1.10,.50,s*.36),.035,BOI,6) for s in(-1,1)];[m.barre((x,r,-.60),(x,r,.60),.028,(.25,.26,.28,0),6) for x,r in((X[0],.42),(X[1],.36))]
        loft(m,[(-1.22,.30,.58,.86,.9),(-1.10,.44,.52,.98,.7),(-.62,.50,.50,1.00,.45),(-.12,.50,.50,.92,.45),(-.02,.48,.50,.66,.6)],pe);loft(m,[(-.05,.46,.50,.60,.6),(.50,.46,.50,.60,.6)],BOI)
        loft(m,[(.46,.44,.50,.80,.45),(.92,.44,.52,.84,.55),(1.10,.38,.58,.98,.8),(1.17,.32,.66,1.06,.9)],pe);banquette(m,-.62,1.00,.46,.46,.60,-1);banquette(m,.70,.82,.40,.40,.44,1)
        m.barre((.10,.55,.0),(.02,1.32,0),.025,LAI,7);m.barre((.02,1.32,-.20),(.02,1.32,.20),.022,NOIR,6);galet(m,-.03,.07,1.30,1.35,-.05,.05,LAI,.02,2);[lanterne(m,1.10,1.02,s*.46,.10) for s in(-1,1)];[m.barre((1.05,.80,s*.42),(1.08,.96,s*.46),.015,LAI,4) for s in(-1,1)]
        [aile(m,X[0],.42,.50,s*.60,.16,NOIR,.35,2.7,9 if nx else 5) for s in(-1,1)];[aile(m,X[1],.36,.44,s*.58,.14,NOIR,.5,2.6,9 if nx else 5) for s in(-1,1)]
        if nx:[m.barre((-1.0,.74,s*.505),(-.2,.74,s*.505),.010,LAI,4) for s in(-1,1)];mo.boule(m,-1.24,.66,.2,.045,.09,ROUG,7)
    elif k=='panhard':
        [m.barre((-1.55,.50,s*.36),(1.45,.50,s*.36),.040,BOI,6) for s in(-1,1)];[m.barre((x,.42,-.60),(x,.42,.60),.030,(.25,.26,.28,0),6) for x in X]
        loft(m,[(.42,.36,.52,1.12,.55),(.80,.34,.54,1.06,.6),(1.34,.29,.58,.98,.65)],pe);loft(m,[(1.33,.31,.55,1.02,.55),(1.44,.31,.55,1.02,.55)],LAI);pave(m,1.43,.60,.96,-.24,.24,(.30,.32,.35,0),.02,1,.04)
        loft(m,[(-1.55,.40,.62,.98,.85),(-1.36,.50,.54,1.08,.55),(-.72,.52,.52,1.08,.35),(-.58,.52,.52,.80,.35),(-.05,.52,.52,1.02,.35),(.12,.50,.52,.78,.4),(.42,.44,.52,.78,.4)],pe)
        banquette(m,-1.02,1.04,.47,.46,.56,-1);banquette(m,-.20,1.00,.46,.44,.50,-1);loft(m,[(.36,.40,.70,1.20,.5),(.44,.40,.70,1.22,.5)],BOI);m.barre((.42,1.00,.18),(.20,1.30,.18),.020,LAI,6);volant(m,.18,1.32,.18,.19,1.0)
        for s in(-1,1):
            aile(m,X[0],.42,.51,s*.60,.19,NOIR,.45,2.75,9 if nx else 5);aile(m,X[1],.42,.51,s*.60,.19,NOIR,.55,2.6,9 if nx else 5);galet(m,-.62,.58,.40,.44,*sorted((s*.52,s*.70)),NOIR,.04,2);lanterne(m,1.34,1.10,s*.42,.125);m.barre((1.34,.80,s*.30),(1.34,1.0,s*.42),.018,LAI,4)
            if nx:[m.barre((.55+.11*j,.72,s*.352),(.55+.11*j,.95,s*.345),.010,sb(pe,.62) if pe[3]<.5 else NOIR,4) for j in range(6)];m.barre((-1.5,.84,s*.515),(-.7,.84,s*.525),.011,LAI,4);lanterne(m,.50,1.20,s*.50,.06)
        pave(m,-1.52,.60,.72,-.18,.18,PLQ,.04,-1,.02);mo.boule(m,-1.58,.72,.34,.045,.09,ROUG,7)
        if nx:A=np.linspace(0,2*pi,13);[m.barre((-.15+.05*0,.72+.26*np.sin(a),.66),(-.15,.72+.26*np.sin(b),.66),.0,NOIR,3) for a,b in()];[m.barre((.30+.10*np.cos(a),.92+.10*np.sin(a),.56),(.30+.10*np.cos(b),.92+.10*np.sin(b),.56),.02,LAI,5) for a,b in zip(A[:-1:2],A[2::2])]
    elif k=='course':
        BL=(.94,.93,.89,0)
        for x,y,r,a,b in R:rayons(m,x,y,(a+b)/2,r,1 if a>0 else -1,(.80,.82,.84,0),14,.13,nx)
        [m.barre((x,.42,-.64),(x,.42,.64),.035,(.40,.42,.45,0),7) for x in X]
        loft(m,[(-1.88,.03,.60,.68,1.),(-1.70,.13,.50,.78,1.),(-1.30,.27,.40,.92,.95),(-.80,.36,.34,1.00,.85),(-.35,.38,.32,.94,.75),(.10,.37,.32,.93,.75),(.70,.33,.34,.90,.8),(1.30,.27,.38,.84,.85),(1.58,.24,.40,.80,.9)],pe,6 if nx else 3)
        loft(m,[(1.55,.25,.38,.83,.85),(1.70,.25,.38,.82,.85)],CHR,5 if nx else 2);pave(m,1.69,.45,.76,-.17,.17,(.22,.24,.27,0),.02,1,.10)
        loft(m,[(-.72,.27,.95,1.005,.4),(-.12,.27,.93,.965,.4)],(.12,.12,.13,0),3);loft(m,[(-.80,.19,.90,1.18,.6),(-.76,.23,.90,1.24,.5),(-.68,.23,.90,1.24,.5),(-.64,.19,.90,1.18,.6)],CUI,3)
        # le pilote
        loft(m,[(-.60,.17,.90,1.12,.7),(-.48,.20,.90,1.20,.8),(-.36,.17,.90,1.12,.8)],(.90,.86,.76,0),4);mo.boule(m,-.47,1.16,0,.125,.25,(.93,.76,.62,0),10);mo.boule(m,-.49,1.235,0,.142,.19,CUI,10);[mo.boule(m,-.355,1.27,s*.05,.040,.06,(.55,.72,.80,0),7) for s in(-1,1)];m.barre((-.37,1.30,-.12),(-.37,1.30,.12),.018,CUF,5)
        [m.barre((-.46,1.10,s*.17),(-.14,1.02,s*.13),.050,(.90,.86,.76,0),7) for s in(-1,1)];volant(m,-.12,1.06,0,.16,1.2)
        g=M();m.barre((.95,.62,.33),(.55,.52,.44),.030,CHR,7);m.barre((.55,.52,.44),(-1.50,.54,.42),.045,CHR,8 if nx else 5)
        for x,y,w in((.52,.58,.385),(-.98,.62,.372)):
            for s in(-1,1):
                A=np.arange(17)*2*pi/16;r=.17;m.add([(x,y+.04,s*(w+.012))]+[(x+r*np.cos(a),y+.04+r*np.sin(a),s*(w+.012-.05*np.sin(a)**2-(.05*np.cos(a)**2 if x<0 and np.cos(a)<0 else 0))) for a in A],(0,.1,s),BL,[[0,i+1,i+2] for i in range(16)]);nx and [m.barre((x+p*s,y+.04+q,s*(w+.022)),(x+u*s,y+.04+v,s*(w+.022)),.016,NOIR,4) for p,q,u,v in((-.06,.09,.07,.09),(.07,.09,-.02,-.10))]
        if nx:
            for x,w,h0 in((.95,.31,.875),(.30,.365,.922)):A=np.linspace(-.1,pi+.1,11);[m.barre((x,.62+(h0-.60)*np.sin(a),(w+.012)*np.cos(a)),(x,.62+(h0-.60)*np.sin(b),(w+.012)*np.cos(b)),.016,CUI,4) for a,b in zip(A[:-1],A[1:])]
            [m.barre((.35+.09*j,.72,s*.352-s*.004*j),(.35+.09*j,.84,s*.325-s*.004*j),.009,NOIR,4) for j in range(5) for s in(-1,1)]
        pave(m,-1.70,.50,.58,-.12,.12,PLQ,.02,-1,.02)
    else:      # la Mehari : plastique nervure, pare-brise droit, bache noire
        for x,y,r,a,b in R:roue(m,x,y,r,max(abs(a),abs(b)),1 if a>0 else -1,jante=CREM,fin=nx)
        NO=(.15,.15,.16,0)
        loft(m,[(-1.80,.60,.42,.82,.5),(-1.66,.68,.34,.90,.35),(-.95,.70,.32,.92,.25),(-.90,.70,.32,.62,.25),(.20,.70,.32,.62,.25),(.30,.70,.32,.92,.25),(.62,.66,.33,.94,.3),(1.30,.56,.36,.84,.45),(1.66,.50,.40,.74,.7)],pe,4 if nx else 2);loft(m,[(-1.60,.56,.905,.925,.3),(-.92,.58,.925,.945,.3)],NO,2)
        for x,y,r,a,b in R:
            s=1 if a>0 else -1;aile(m,x,y,.46,s*.715,.17,pe,-.05,pi+.05,11 if nx else 6);A=np.linspace(0,pi,10);m.add([(x,y,s*.702)]+[(x+.45*np.cos(t),y+.45*np.sin(t),s*.702) for t in A],(0,0,s),FOND,[[0,i+1,i+2] for i in range(9)])
        for s in(-1,1):
            nx and [m.barre((x,.40,s*.705),(x,.60 if -.92<x<.25 else .86,s*.705),.014,pe,4) for x in(-.62,-.48,-.34,-.20,-.06,.08)];oeil(m,1.63,.68,s*.37,.115);nx and pave(m,1.63,.47,.53,*sorted((s*.36,s*.46)),ORA,.04,1,.02);pave(m,-1.78,.62,.76,*sorted((s*.44,s*.56)),ROUG,.03,-1,.03)
            m.barre((.42,.92,s*.62),(.26,1.44,s*.58),.030,NO,6);m.barre((-1.45,.90,s*.60),(-1.40,1.50,s*.58),.026,NO,6)
        m.quad((.415,.96,-.60),(.415,.96,.60),(.275,1.42,.57),(.275,1.42,-.57),VIT,(.96,.28,0));m.quad((.405,.96,-.60),(.405,.96,.60),(.265,1.42,.57),(.265,1.42,-.57),VIT,(-.96,-.28,0));m.barre((.26,1.44,-.60),(.26,1.44,.60),.030,NO,6);m.barre((.42,.94,-.62),(.42,.94,.62),.026,NO,6)
        loft(m,[(-1.48,.60,1.46,1.54,.9),(-1.0,.62,1.53,1.60,.9),(-.3,.62,1.55,1.62,.9),(.32,.61,1.46,1.52,.9)],NO,3);[banquette(m,-.42,.62,q,.46,.52,-1,(.22,.22,.24,0)) if 0 else None for q in()]
        for z in(-.32,.32):loft(m,[(-.64,.0+.23,.60,.77,.6),(-.18,.23,.60,.77,.6)],(.24,.24,.26,0),3) if 0 else siege_(m,-.40,.60,z,.23,(.24,.24,.26,0))
        volant(m,.10,1.00,.32,.17,1.0);m.barre((.10,1.00,.32),(.30,.86,.32),.018,NO,5);pave(m,1.64,.36,.44,-.50,.50,(.86,.87,.88,0),.07,1,.03);pave(m,-1.80,.36,.44,-.52,.52,(.86,.87,.88,0),.05,-1,.03);pave(m,1.66,.46,.58,-.20,.20,PLQ if 0 else (.12,.13,.15,0),.03,1,.02);nx and pave(m,1.72,.37,.43,-.17,.17,PLQ,.02,1,.01)
        if nx:
            for x,s in((-.27,1),(-.27,-1),(.60,1),(.60,-1)):      # ses marguerites
                y,w=(.47,.722) if x<0 else (.70,.69);[m.add([(x+.085*np.cos(a),y+.085*np.sin(a),s*w)]+[(x+.085*np.cos(a)+.052*np.cos(t),y+.085*np.sin(a)+.052*np.sin(t),s*(w+.004)) for t in np.arange(9)*2*pi/8],(0,0,s),(.98,.97,.93,0),[[0,i+1,i+2] for i in range(8)]) for a in np.arange(6)*pi/3];mo.boule(m,x,y-.04,s*w,.045,.08,JAU,7)
            [m.barre((.75+.0*j,.90-.0*j,-.40+.20*j),(1.45,.80,-.32+.16*j),.012,pe,4) for j in range(5)]
    P,N,C,I=m.fin();return P.astype('f4'),N,C,I
OUV=('vis','panhard','course','mehari')
import zlib
def rouler_anciens(J,O,G):
    """les formes d'avant (trains, trams, premiers bus) : leurs roues tournent aussi"""
    V=open(O+'/vehicules.mp4','rb').read();n=0;t=0;sans=[]
    for k,e in J['formes'].items():
        if k[:2] not in('b_','v_') or len(e[0])>11:continue
        q=e[0];b=zlib.decompress(V[q[0]:q[0]+q[1]]);m=q[3]
        if len(b)&1:continue
        P=np.frombuffer(b,'<f4',m*3).reshape(-1,3);No=np.frombuffer(b,'u1',m*4,m*12).reshape(-1,4);C=np.frombuffer(b,'u1',m*4,m*16).reshape(-1,4);I=np.frombuffer(b,'<u2',q[4],m*20).reshape(-1,3).astype(int)
        from mobiles import mobiles
        X=max((mobiles(P.astype(float),I,'',tr) for tr in(False,True)),key=lambda x:x[1])
        if not X[1]:sans.append(k);continue
        cu=np.c_[C,np.frombuffer(X[0].astype('<f4').tobytes(),'u1').reshape(m,16)].tobytes();r_=b[:m*16]+cu+b[m*20:];z=zlib.compress(r_,9);e[0]=[G.tell(),len(z),len(r_),m,q[4],*q[5:11],2];G.write(z);n+=1;t+=len(z)
    print('roues qui tournent',n,'formes, Mo',round(t/1e6,2),'sans roue',len(sans),*sans[:60])
if __name__=='__main__':
    O=sys.argv[1];J=json.load(open(O+'/sim.json'));W=json.loads(re.search(r'const R := (\{.*\})',open(D+'/../jeu/roues_autos.gd').read()).group(1));F=open(O+'/vehicules.mp4','ab');F.seek(0,2);n=0;to=0;tr=[]
    for g in J['garage']:
        k=g['id']
        if k in OUV:
            T=[]
            for fin in(1,0):P,N,C,I=dess_ouv(k,g,W['a_'+k],fin);z,e=range_(P,N,C,I);T.append([F.tell(),len(z),*e]);F.write(z);to+=len(z);tr.append(len(I))
            J['formes']['a_'+k]=T;n+=1;continue
        if k not in MOD and k not in CAM or 'a_'+k not in W:continue
        q=prendre(k,J,g,W['a_'+k]) if k in MOD else None;T=[];f0=J['formes']['a_'+k][0]
        for fin in(1,0):P,N,C,I=dessiner(q,fin) if q else dess_cam(k,g,W['a_'+k],f0,fin);z,e=range_(P,N,C,I);T.append([F.tell(),len(z),*e]);F.write(z);to+=len(z);tr.append(len(I))
        J['formes']['a_'+k]=T;n+=1
    # les trois camions de la compagnie : les memes, a leur couleur
    GA={g['id']:g for g in J['garage']}
    for b,k,c in(('b_cam1','berliet',None),('b_cam2','u23','#b8432f'),('b_cam3','semi','#b8432f')):
        f0=J['formes']['a_'+k][0];co=CAM[k].get('co');CAM[k]['co']=c or co;T=[]
        for fin in(1,0):P,N,C,I=dess_cam(k,GA[k],W['a_'+k],f0,fin);z,e=range_(P+np.float32([.04,0,0]),N,C,I);T.append([F.tell(),len(z),*e]);F.write(z)
        J['formes'][b]=T;CAM[k]['co']=co
    for k in BUS:
        if 'b_'+k not in J['formes']:continue
        T=[]
        for fin in(1,0):P,N,C,I=dess_bus(k,fin);z,e=range_(P,N,C,I);T.append([F.tell(),len(z),*e]);F.write(z);to+=len(z);tr.append(len(I))
        J['formes']['b_'+k]=T;n+=1
    F.close();G=open(O+'/neufs.mp4','ab');G.seek(0,2);rouler_anciens(J,O,G);G.close();json.dump(J,open(O+'/sim.json','w'),ensure_ascii=False,separators=(',',':'));print('autos redessinees',n,'triangles',int(np.mean(tr[::2])),int(np.mean(tr[1::2])),'Mo',round(to/1e6,2))
