# autos_neuves.py dossier : les autos du garage redessinees, carrosserie lisse et ronde, vitres, calandres, phares et pare-chocs de chaque modele.
# Le dossier contient vehicules.mp4 et sim.json : les nouvelles formes s'ajoutent au premier, le second les designe. Les roues gardent leur place.
import numpy as np,json,sys,re,os
D=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,D+'/bat')
from pieces import M,FIN,arc,galet;import mobilier as mo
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
def roue(m,x,y,r,z,s,ench=False,jante=JANTE,etr=False,fin=1):
    """s : le cote ; pneu gonfle, jante bombee, moyeu"""
    l=.20 if not etr else .13;g=M()
    if fin:g.tour(0,0,[(r*.86,-l/2),(r*.985,-l*.32),(r,0),(r*.985,l*.32),(r*.89,l/2),(r*.64,l/2)],PNEU,18);g.tour(0,0,[(r*.66,l/2+.002),(r*.52,l/2-.026),(r*.22,l/2-.012),(r*.18,l/2+.012),(0,l/2+.022)],jante,14)
    else:g.tour(0,0,[(r*.97,-l/2),(r,l*.4),(r*.62,l/2)],PNEU,9);g.tour(0,0,[(r*.64,l/2),(0,l/2+.01)],jante,9)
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
def moderne(q):
    m=M();K=Corps(q);sep=K.pl is not None;RO=K.R;K.R=[] if sep else K.R;pe=q['pe'];to=q.get('toitc') or pe;nx=q.get('fin',1)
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
            x=float(np.clip(x,cr[0]+cr[2]*ARC+.05,cf[0]-cf[2]*ARC-.06))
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
        m.barre((K.a+.06,K.y0+.02,K.w*.45),(K.a-.05,K.y0+.01,K.w*.45),.028,GRI,7)
    (vieux(m,K,q,nx,RO) if sep else face(m,K,q,nx))
    for c,cy,r in RO:
        for s in(1,-1):roue(m,c,cy,r,q['W']/2-.035 if sep else K.larg(c)-(.075 if q.get('cache') and c<0 else .005),s,jante=q.get('jante',JANTE),etr=q.get('etroit',False),fin=nx)
    return m
def face(m,K,q,nx):
    """phares, calandre, feux, pare-chocs, plaques"""
    pe=q['pe'];pc=q.get('pc','c');co={'c':CHR,'n':(.24,.25,.27,0),'p':pe,'g':(.42,.44,.47,0)}[pc];yh=lambda s:K.haut(K.b-.20 if s>0 else K.a+.18)
    for s in(1,-1):      # pare-chocs : une barre ronde qui epouse le nez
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
        if q.get('chevrons'):[m.barre((x+e+.03,yy,-w*.8*s),(x+e+.03,yy+.12,0),.018,CREM,5) for yy in(.52,.62) for s in(1,-1)]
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
auto('rosalie',[(-.5,.80),(-.3,.92),(0,.98),(.14,1.0),(.3,.96),(.44,.92)],[(-.44,.90),(-.36,1.52),(-.05,1.66),(.09,1.57),(.14,.98)],plan=P1,nez=.10,cul=.40,L_=.93,mont=[-.10],chevrons=1,cal=(.21,.44,.96),yp_=.84,zp=.46,bas=.38,ep=.11,bomb=.08,vb=1.2,vh=.66,portes=[-.11,.08],poig=[-.05],jante=CREM)
auto('traction',[(-.5,.74),(-.34,.88),(0,.94),(.12,.95),(.3,.92),(.42,.88)],[(-.42,.84),(-.30,1.40),(-.06,1.52),(.07,1.44),(.12,.94)],plan=[(-.5,.60),(-.3,.74),(.03,.76),(.14,.62),(.28,.46),(.5,.32)],nez=.10,cul=.50,L_=.90,mont=[-.11],chevrons=1,cal=(.24,.38,.92),yp_=.78,zp=.50,rp=.13,bas=.30,ep=.13,bomb=.08,vb=1.2,vh=.68,la=.34,portes=[-.12,.06],poig=[-.06],jante=CREM)
auto('tracab',[(-.5,.78),(-.34,.88),(0,.92),(.12,.94),(.3,.92),(.42,.88)],[(-.4,.8),(0,1.4),(.1,.9)],plan=[(-.5,.60),(-.3,.74),(.03,.76),(.14,.62),(.28,.46),(.5,.32)],nez=.10,cul=.50,L_=.90,chevrons=1,cal=(.24,.38,.92),yp_=.78,zp=.50,rp=.13,bas=.30,ep=.13,bomb=.05,la=.34,pb=.09*4.5,sieges=[-.50],cuir=(.90,.80,.62,0),toile=(.88,.82,.70,0),jante=CREM)
auto('p402',[(-.5,.66),(-.34,.86),(0,.94),(.12,.95),(.3,.88),(.44,.72)],[(-.42,.80),(-.26,1.46),(-.05,1.61),(.07,1.52),(.13,.94)],plan=[(-.5,.56),(-.3,.74),(.03,.78),(.14,.68),(.30,.52),(.5,.34)],nez=.55,cul=1.0,L_=.94,mont=[-.10],cal=(.20,.40,.74),yp_=.62,zp=.16,xp=.02,rp=.09,bas=.30,ep=.18,bomb=.10,vb=1.2,vh=.68,la=.38,portes=[-.11,.07],poig=[-.05])
auto('juva',[(-.5,.70),(-.34,.84),(0,.92),(.12,.93),(.3,.88),(.45,.78)],[(-.44,.80),(-.28,1.38),(-.05,1.50),(.08,1.42),(.14,.92)],plan=[(-.5,.54),(-.3,.68),(.03,.70),(.14,.60),(.30,.46),(.5,.32)],nez=.30,cul=.70,L_=.95,mont=[-.08],cal=(.18,.44,.80),yp_=.72,zp=.50,rp=.105,xp=.22,bas=.32,ep=.15,bomb=.09,vb=1.2,vh=.62,la=.32,portes=[-.09,.08],poig=[-.03])
auto('cv2',[(-.5,.74),(-.36,.86),(0,.90),(.13,.92),(.3,.86),(.48,.66)],[(-.47,.80),(-.32,1.42),(-.06,1.58),(.08,1.48),(.15,.91)],plan=[(-.5,.52),(-.3,.64),(.05,.66),(.16,.58),(.32,.44),(.5,.30)],nez=.55,cul=.55,L_=.97,mont=[-.24,-.05],cal=(.17,.46,.72),calc=(.72,.74,.76,0),yp_=.80,zp=.44,rp=.105,xp=.30,bas=.34,ep=.13,bomb=.10,vb=1.2,vh=.62,la=.28,ar_=1.05,portes=[-.06,.09],poig=[-.19,-.02],jante=CREM,phc=(.72,.74,.76,0),nbc=5,chevrons=0)
auto('taxiag',[(-.5,.90),(-.3,1.02),(-.02,1.04),(.12,1.02),(.17,.98),(.30,.92),(.42,.84)],[(-.45,1.0),(-.43,1.86),(-.20,1.98),(-.06,1.96),(-.02,1.02)],plan=CAB,nez=.55,cul=.12,L_=.92,mont=[-.24],cal=(.16,.52,.70),yp_=.86,zp=.42,rp=.11,bas=.50,ep=.09,bomb=.06,vb=1.2,vh=.72,rt=.08,ymp=.44,etroit=True,jante=h_('#c8433a'),choc=0,ailes=NOIR,portes=[-.24],poig=[-.10],calc=h_('#d2a94e'),phc=h_('#d2a94e'),toitc=(.18,.18,.20,0),av=.5,retro2=0)
auto('fordt',[(-.5,.92),(-.3,1.02),(0,1.04),(.12,1.04),(.17,.98),(.42,.92)],[(-.45,1.0),(-.42,1.88),(-.10,2.0),(.08,1.96),(.11,1.03)],plan=CAB,nez=.06,cul=.14,L_=.90,mont=[-.10],cal=(.20,.52,1.02),yp_=.92,zp=.42,rp=.115,bas=.54,ep=.08,bomb=.05,vb=1.2,vh=.68,rt=.09,ymp=.46,etroit=True,jante=h_('#c9a368'),choc=0,ailes=NOIR,portes=[-.11,.06],poig=[-.05],calc=h_('#d2a94e'),phc=h_('#d2a94e'),toitc=(.18,.18,.20,0),av=.5,retro2=0)
auto('limou',[(-.5,.94),(-.3,1.08),(0,1.10),(.10,1.10),(.16,1.02),(.42,.96)],[(-.45,1.06),(-.43,2.16),(-.20,2.29),(.04,2.26),(.09,1.10)],plan=[(-.5,.66),(-.36,.78),(.03,.80),(.10,.70),(.16,.48),(.5,.38)],nez=.06,cul=.12,L_=.91,mont=[-.26,-.07],cal=(.22,.54,1.06),yp_=.96,zp=.50,rp=.135,bas=.54,ep=.09,bomb=.06,vb=1.2,vh=.80,rt=.10,ymp=.46,etroit=True,jante=h_('#d8b45a'),choc=0,ailes=NOIR,portes=[-.27,-.08],poig=[-.22,-.02],calc=h_('#d2a94e'),phc=h_('#d2a94e'),toitc=(.18,.18,.20,0),roue_s='av',av=.5,retro2=0)
auto('ctypea',[(-.5,.80),(-.4,.92),(-.05,.96),(.10,.98),(.2,.94),(.42,.88)],[(-.4,.8),(0,1.4),(.1,.9)],plan=[(-.5,.42),(-.36,.62),(0,.66),(.14,.52),(.30,.38),(.5,.28)],nez=.08,cul=.35,L_=.92,cal=(.20,.46,.94),yp_=.84,zp=.44,bas=.44,ep=.09,bomb=.02,pb=.08*4,sieges=[-.10,-1.05],ymp=.40,jante=h_('#e2c878'),choc=0,ailes=NOIR,etroit=True,chevrons=0,roue_s='av')
auto('trefle',[(-.5,.60),(-.4,.80),(-.1,.90),(.08,.92),(.2,.88),(.42,.82)],[(-.4,.8),(0,1.4),(.1,.9)],plan=[(-.5,.14),(-.38,.36),(-.12,.56),(.06,.54),(.22,.38),(.5,.26)],nez=.08,cul=.55,L_=.92,cal=(.18,.44,.88),yp_=.80,zp=.42,rp=.11,bas=.42,ep=.10,bomb=.02,pb=.08*3.3,sieges=[-.16],capt=0,ymp=.38,jante=h_('#c8433a'),choc=0,ailes=NOIR,etroit=True)
auto('delahaye',[(-.5,.50),(-.38,.76),(-.1,.88),(.08,.90),(.25,.86),(.45,.70)],[(-.4,.8),(0,1.4),(.1,.9)],plan=[(-.5,.40),(-.3,.68),(0,.74),(.14,.62),(.30,.44),(.5,.26)],nez=.45,cul=1.2,L_=.94,cal=(.16,.36,.72),yp_=.60,zp=.60,rp=.12,xp=.40,bas=.28,ep=.17,bomb=.06,la=.42,pb=.06*5,sieges=[-.50],cuir=(.86,.72,.52,0),toile=(.86,.80,.68,0),ar_=.05)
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

if __name__=='__main__':
    O=sys.argv[1];J=json.load(open(O+'/sim.json'));W=json.loads(re.search(r'const R := (\{.*\})',open(D+'/../jeu/roues_autos.gd').read()).group(1));F=open(O+'/vehicules.mp4','ab');F.seek(0,2);n=0;to=0;tr=[]
    for g in J['garage']:
        k=g['id']
        if k not in MOD or 'a_'+k not in W:continue
        q=prendre(k,J,g,W['a_'+k]);T=[]
        for fin in(1,0):P,N,C,I=dessiner(q,fin);z,e=range_(P,N,C,I);T.append([F.tell(),len(z),*e]);F.write(z);to+=len(z);tr.append(len(I))
        J['formes']['a_'+k]=T;n+=1
    F.close();json.dump(J,open(O+'/sim.json','w'),ensure_ascii=False,separators=(',',':'));print('autos redessinees',n,'triangles',int(np.mean(tr[::2])),int(np.mean(tr[1::2])),'Mo',round(to/1e6,2))
