# rames_neuves.py dossier : les trams, metros et RER redessines. Caisses au nez arrondi, grandes vitres, portes, bogies, toits equipes, chevaux du premier tram.
# A lancer avant autos_neuves.py, qui fait ensuite tourner leurs roues. L'avant regarde vers x+, le rail est a y = 0.
import numpy as np,json,sys,os
D=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[D,D+'/bat']
from pieces import FIN,galet;import mobilier as mo
from cuisson import range_
from autos_neuves import nappe,dehors,loft,roue,h_,sb,PEINT,NOIR,VIT,VITF,PHA,ORA,ROUG,CREM,CHR,JANTE
from bateaux_neufs import M,plan,gens,BLC,BUL,GRC,FER,LAI,BOI,BRU,NOI,TOI,ROU
pi=np.pi;SOM=(.17,.19,.22,0);LUM=(1.,.80,.30,0);ACI=(.60,.62,.65,0)
class Caisse:
    """le tour de la caisse vu de dessus ; av, ar : (longueur du nez, arrondi, recul du haut) ou rien pour un bout droit"""
    def __init__(s,x0,x1,w,av=None,ar=None,n=6,yn=(1.2,3.2)):
        A=[];s.x0,s.x1,s.w,s.av,s.ar,s.yn=x0,x1,w,av,ar,yn
        for bout,sx,sz in((ar,-1,1),(av,1,1),(av,1,-1),(ar,-1,-1)):
            l,r=(bout[0],min(bout[1],w)) if bout else (.10,.10);k=n if bout else 1;xe=x1 if sx>0 else x0;p=2.5 if bout and .5<bout[0]<4.5 else 2.;L=[]
            for t in np.linspace(0,pi/2,k+1):
                c_,s_=np.cos(t)**(2/p),np.sin(t)**(2/p);u,v=(np.cos(t)**(2-2/p))/l,(np.sin(t)**(2-2/p))/r;q=np.hypot(u,v);L.append((xe-sx*l+sx*l*c_,sz*(w-r+r*s_),sx*u/q,sz*v/q))
            A+=L if (sx<0 and sz<0) or (sx>0 and sz<0) else L[::-1]
        B=[]
        # tour complet : arriere droite, avant droite, avant gauche, arriere gauche
        q=(n if ar else 1)+1;p=(n if av else 1)+1;R=[A[:q],A[q:q+p],A[q+p:q+2*p],A[q+2*p:]];s.A=np.array(R[0][::-1]+R[1]+R[2]+R[3][::-1]);s.i=[q,q+p,q+2*p]
        # un bout droit reste droit : le toit se resserre en largeur, jamais en longueur
        s.D=s.A[:,2:].copy();f=((s.A[:,0]>(x0+x1)/2) & (av is None)) | ((s.A[:,0]<(x0+x1)/2) & (ar is None));s.D[f]=np.c_[np.zeros(f.sum()),np.sign(s.A[f,1])]
    def rec(s,y,x):      # le nez recule en montant
        o=0*x
        t=np.clip((y-s.yn[0])/(s.yn[1]-s.yn[0]),0,1.15)**1.35
        if s.av:o=o-s.av[2]*t*np.clip((x-(s.x1-s.av[0]))/s.av[0],0,1)
        if s.ar:o=o+s.ar[2]*t*np.clip((s.x0+s.ar[0]-x)/s.ar[0],0,1)
        return o
    def pts(s,d,y,A=None):A=s.A if A is None else A;V=s.D if A is s.A else A[:,2:];x=A[:,0]+V[:,0]*d;return np.c_[x+s.rec(y,A[:,0]),np.full(len(A),y),A[:,1]+V[:,1]*d]
    def anneau(s,m,prof,co,sel=None):
        A=s.A;k=len(A);pr=np.array(prof,'f8');t=np.gradient(pr,axis=0);no=np.c_[t[:,1],-t[:,0]];no/=np.maximum(1e-9,np.linalg.norm(no,axis=1))[:,None];E=[i for i in range(k) if sel is None or sel(A[i]) and sel(A[(i+1)%k])]
        P=np.vstack([s.pts(d,y) for d,y in pr]);N=np.vstack([np.c_[A[:,2]*a,np.full(k,b),A[:,3]*a] for a,b in no]);m.add(P,N,co,[q for e in range(len(pr)-1) for i in E for q in((e*k+i,e*k+(i+1)%k,(e+1)*k+(i+1)%k),(e*k+i,(e+1)*k+(i+1)%k,(e+1)*k+i))])
    def dessus(s,m,d,y,co,no=1):Q=s.pts(d,y);k=len(Q);m.add(np.vstack([Q.mean(0)[None],Q]),(0,no,0),co,[[0,i+1,(i+1)%k+1] for i in range(k)])
    def nez(s,sx,z,y,d=.02):
        """le point du nez a cette largeur et cette hauteur, et sa direction"""
        A=s.A[s.A[:,2]*sx>.02];A=A[np.argsort(A[:,1])];x=np.interp(z,A[:,1],A[:,0]);nx_=np.interp(z,A[:,1],A[:,2]);nz=np.interp(z,A[:,1],A[:,3]);return np.array([x+nx_*d+s.rec(y,np.array([x]))[0],y,z+nz*d]),nx_,nz
def feuille(m,c,sx,z0,z1,y0,y1,co,d=.03,n=5,r=.05):
    """une piece plaquee sur le nez : pare-brise, phare, girouette"""
    G=[]
    for z in np.linspace(z0,z1,n):G.append([c.nez(sx,z,y,d)[0] for y in(y0,(y0+y1)/2,y1)])
    nappe(m,dehors(np.array(G),np.array([sx,.05,0.])),co,False)
def vitre(m,x0,x1,y0,y1,w,co=VIT,s=1,e=.02,r=.10,nx=1):
    r=min(r,(x1-x0)*.45,(y1-y0)*.45)
    if not nx:m.quad((x0,y0,s*(w+e)),(x1,y0,s*(w+e)),(x1,y1,s*(w+e)),(x0,y1,s*(w+e)),co,(0,0,s));return
    K=[(cx+r*np.cos(a),cy+r*np.sin(a)) for cx,cy,a0 in((x1-r,y1-r,0),(x0+r,y1-r,pi/2),(x0+r,y0+r,pi),(x1-r,y0+r,1.5*pi)) for a in(a0,a0+pi/4,a0+pi/2)];m.add([((x0+x1)/2,(y0+y1)/2,s*(w+e))]+[(x,y,s*(w+e)) for x,y in K],(0,0,s),co,[[0,i+1,(i+1)%12+1] for i in range(12)])
def bogie(m,x,r,nx,emp=.95,pneu=0,co=FER):
    m.boite(x-emp-.25,x+emp+.25,r*.75,r*1.45,-.98,.98,co,.06 if nx else 0)
    for d in(-emp,emp):
        for s in(-1,1):
            roue(m,x+d,r,r,.90 if pneu else .80,s,jante=ACI if not pneu else GRC,etr=not pneu,fin=nx) if nx else roue(m,x+d,r,r,.86,s,fin=0)
    if nx:[galet(m,x+d-.16,x+d+.16,r*.75,r*1.3,*sorted((s*.92,s*1.06)),sb(co,1.25),.05,2) for d in(-emp,emp) for s in(-1,1)];[mo.boule(m,x,r*.7,s*1.0,.16,.34,NOIR,8) for s in(-1,1)]
def panto(m,x,y,h,nx,co=SOM,z=.62):
    """un pantographe en losange"""
    if not nx:m.barre((x-.6,y,0),(x+.5,y+h*.55,0),.05,co,3);m.barre((x+.5,y+h*.55,0),(x-.1,y+h,0),.05,co,3);m.barre((x-.1,y+h,-.8),(x-.1,y+h,.8),.05,co,3);return
    for s in(-1,1):m.barre((x-.75,y+.08,s*z*.8),(x-.05,y+h*.5,s*z),.030,co,5);m.barre((x+.75,y+.08,s*z*.8),(x+.05,y+h*.5,s*z),.030,co,5) if 0 else 0;m.barre((x-.05,y+h*.5,s*z),(x+.0,y+h,s*z*.62),.026,co,5);m.barre((x+.65,y+.08,s*z*.8),(x-.05,y+h*.5,s*z),.030,co,5);m.barre((x-.75,y+.05,s*z*.8),(x+.65,y+.05,s*z*.8),.035,co,5);mo.boule(m,x-.75,y-.06,s*z*.8,.07,.16,(.55,.30,.22,0),7)
    for d in(-.14,.14):m.barre((x+d,y+h,-.78),(x+d,y+h,.78),.028,co,6);[m.barre((x+d,y+h,s*.78),(x+d,y+h-.12,s*.98),.026,co,5) for s in(-1,1)]
    m.barre((x-.05,y+h*.5,-z),(x-.05,y+h*.5,z),.024,co,5)
def perche(m,x,y,h,nx,sens=-1,l=4.):m.barre((x,y,0),(x,y+.22,0),.12,SOM,7 if nx else 3);m.barre((x,y+.2,0),(x+sens*l,y+h,0),.030,SOM,5 if nx else 3);nx and mo.boule(m,x+sens*l,y+h-.05,0,.07,.13,LAI,7)
def porte(m,c,x0,x1,y0,y1,nx,q,s):
    """deux battants vitres"""
    co=h_(q['cp']) if q.get('cp') else SOM;w=c.w+.004;vitre(m,x0,x1,y0,y1,w,SOM if nx else co,s,.012,.06,nx);l=(x1-x0)/(2 if x1-x0>.85 else 1);k=2 if x1-x0>.85 else 1
    if not nx:vitre(m,x0+.12,x1-.12,y0+(y1-y0)*.4,y1-.16,w,VIT,s,.032,.09,0);return
    for i in range(k):
        a,b=x0+i*l+.035,x0+(i+1)*l-.02;nx and vitre(m,a,b,y0+.04,y1-.05,w,co,s,.022,.05,1);vitre(m,a+.09,b-.09,y0+(y1-y0)*(.40 if not q.get('gp') else .12),y1-.16,w,VIT,s,.032,.09,nx)
def caisse(m,nx,q,x0,x1,av,ar,i,n):
    """une voiture complete"""
    H=q['H'];w=q['W']/2;yb=q.get('y0',.95);rt=q.get('rt',.42);L=q.get('ceint',(yb+.85));lv=q.get('liv') and q['liv'][i%len(q['liv'])] or (q['c1'],q['c2']);c1,c2=h_(lv[0]) if lv[0]!='L' else PEINT,h_(lv[1]) if lv[1]!='L' else PEINT;ct=h_(q.get('ct','#d9d6cc')) if q.get('ct')!='L' else PEINT
    N=q.get('nez',(.35,.5,.0));c=Caisse(x0,x1,w,N if av else None,N if ar else None,(14 if N[0]>4.5 else 8 if N[0]>.5 else 6) if nx else 5 if N[0]>4.5 else 2,q.get('yn',(L,H)))
    v0,v1=q['v'];cn=q.get('noir');yt=H-rt
    c.anneau(m,[(-.10,yb-.02),(0,yb+.10),(0,L)] if nx else [(0,yb),(0,L)],c1);c.anneau(m,[(0,L),(0,yt)],c2)
    if q.get('bande'):b0,b1,cb=q['bande'];c.anneau(m,[(.008,b0),(.008,b1)],h_(cb))
    ld=q.get('ligne',L-.10);c.anneau(m,[(.012,ld),(.012,ld+.075)],PEINT)
    if q.get('filet') and nx:c.anneau(m,[(.0,L-.03),(.022,L-.02),(.022,L+.02),(0,L+.03)],LAI if q['filet']==1 else h_(q['filet']))
    A=np.linspace(0,pi/2,6 if nx else 2);e=min(rt*q.get('cr',1.15),w*.8);c.anneau(m,[(-e*(1-np.cos(t)),yt+rt*np.sin(t)) for t in A],ct);c.dessus(m,-e,H,ct);c.dessus(m,-.10,yb-.02,SOM,-1)
    # vitres et portes des deux cotes
    P=q.get('portes',());PX=[(x0+(x1-x0)*f-lp/2,x0+(x1-x0)*f+lp/2) for f,lp in P];fx=x0+(N[0]*.95+.25 if ar else .30);tx=x1-(N[0]*.95+.25 if av else .30)
    if cn:
        f=lambda a:abs(a[3])>.5 or 1
        c.anneau(m,[(.010,v0-.10),(.010,v1+.08)],SOM if cn==1 else h_(cn),(lambda a:abs(a[2])<.9 or (a[2]>0 and av) or (a[2]<0 and ar)))
    for s in(-1,1):
        X=[fx]+[z for p in sorted(PX) for z in(p[0]-.10,p[1]+.10)]+[tx]
        if 'fen' in q:
            X=[]
            for f0,f1,b0,b1,ge in q['fen']:
                xa,xb=x0+(x1-x0)*f0,x0+(x1-x0)*f1
                if ge=='g':      # une grille d'aeration
                    vitre(m,xa,xb,b0,b1,w,SOM,s,.012,.05,nx);nx and [m.barre((xa+.05,y,s*(w+.028)),(xb-.05,y,s*(w+.028)),.022,sb(FER,1.5),4) for y in np.arange(b0+.07,b1-.03,.11)]
                elif ge=='o':      # un hublot
                    u=(b1-b0)/2;nx and vitre(m,xa-.05,xa+2*u+.05,b0-.05,b1+.05,w,CHR,s,.012,u);vitre(m,xa,xa+2*u,b0,b1,w,VIT,s,.024,u,nx)
                else:nx and vitre(m,xa-.05,xb+.05,b0-.05,b1+.05,w,h_(q['cv']) if q.get('cv') else SOM,s,.012,.13);vitre(m,xa,xb,b0,b1,w,VIT,s,.024,.10,nx)
        for a,b in zip(X[::2],X[1::2]):
            if b-a<.35:continue
            k=max(1,round((b-a)/q.get('pas',1.3))) if nx else 1;l=(b-a)/k
            for j in range(k):
                g=.05 if cn else q.get('mt',.09);xa,xb=a+j*l+g,a+(j+1)*l-g
                if nx and not cn:vitre(m,xa-.05,xb+.05,v0-.05,v1+.05,w,h_(q['cv']) if q.get('cv') else sb(c2,.88),s,.010,.13)
                if nx or j%1==0:vitre(m,xa,xb,v0,v1,w,VIT,s,.022,.10,nx)
                if nx and q.get('imposte'):m.barre((xa,v1-(v1-v0)*.26,s*(w+.03)),(xb,v1-(v1-v0)*.26,s*(w+.03)),.018,h_(q['cv']) if q.get('cv') else c2,4)
        if q.get('etage'):      # le deuxieme niveau
            e0,e1=q['etage'];ea,eb=fx+(2.6 if ar else 2.2),tx-(2.6 if av else 2.2);nx and vitre(m,ea-.12,eb+.12,e0-.08,e1+.08,w,SOM,s,.010,.18);k=max(1,round((eb-ea)/1.7)) if nx else 1;l=(eb-ea)/k;[vitre(m,ea+j*l+.05,ea+(j+1)*l-.05,e0,e1,w,VIT,s,.022,.12,nx) for j in range(k)]
        for p in PX:porte(m,c,p[0],p[1],q.get('yp',yb+.06),v1+.10,nx,q,s)
    # les bouts : nez ou soufflet
    for sx,ok in((1,av),(-1,ar)):
        if not ok:
            X=x1 if sx>0 else x0
            if (sx>0 and i>0) or (sx<0 and i<n-1):m.boite(*sorted((X-.02*sx,X+sx*q['jeu']*.55)),yb+.05,H-.22,-w*.80,w*.80,(.24,.25,.28,0),0);nx and [m.boite(*sorted((X+sx*(d),X+sx*(d+.05))),yb+.03,H-.18,-w*.84,w*.84,(.16,.17,.19,0),0) for d in np.arange(.03,q['jeu']*.5,.12)]
            continue
        vb,vh=q.get('pb',(v0,v1));zl=w*q.get('zl',.86)
        if q.get('tripl'):      # trois fenetres separees, a l'ancienne
            for a,b in((-zl,-zl*.36),(-zl*.28,zl*.28),(zl*.36,zl)):nx and feuille(m,c,sx,a-.04,b+.04,vb-.04,vh+.04,h_(q.get('cv','#c9a66a')),.022,3);feuille(m,c,sx,a,b,vb,vh,VIT,.034,3)
        else:
            nx and feuille(m,c,sx,-zl-.06,zl+.06,vb-.07,vh+.06,SOM,.022,9);feuille(m,c,sx,-zl,zl,vb,vh,VIT,.034,9 if nx else 3)
            if nx:[(lambda a,b:m.barre(a,b,.014,NOIR,4))(c.nez(sx,z,vb+.03,.055)[0],c.nez(sx,z+.38,vb+(vh-vb)*.62,.055)[0]) for z in(-zl*.6,zl*.15)]
        if q.get('gir',1):yg=q.get('yg',vh+.12);feuille(m,c,sx,-w*.52,w*.52,yg,yg+.24,SOM,.030,5);nx and [feuille(m,c,sx,a,b,yg+.05,yg+.19,LUM,.040,2) for a,b in((-w*.46,-w*.30),(-w*.2,w*.44))]
        yf=q.get('yf',yb+.42);zf=w*q.get('zf',.66)
        for s in(-1,1):
            if q['an']<1985:
                p,a,b=c.nez(sx,s*zf,yf,.0);g=M();g.tour(0,0,[(.17,-.02),(.17,.05),(.13,.07)],CHR,12 if nx else 7);g.tour(0,0,[(.13,.055),(.08,.085),(0,.095)],PHA if sx>0 else ROUG,10 if nx else 7);pp,no,cc,ii=g.fin();m.add(np.c_[sx*pp[:,1]+p[0],pp[:,0]+yf,pp[:,2]+s*zf],np.c_[sx*no[:,1],no[:,0],no[:,2]],cc,ii)
            else:feuille(m,c,sx,*sorted((s*(zf-.24),s*(zf+.10))),yf-.07,yf+.08,PHA if sx>0 else ROUG,.034,3);nx and feuille(m,c,sx,*sorted((s*(zf+.13),s*(zf+.21))),yf-.05,yf+.07,ROUG if sx>0 else ORA,.032,2)
        if q.get('un') and nx:p,_,_=c.nez(sx,0,yf,.0);g=M();g.tour(0,0,[(.20,-.02),(.21,.08),(.16,.11)],LAI,14);g.tour(0,0,[(.16,.09),(.09,.13),(0,.14)],PHA,12);pp,no,cc,ii=g.fin();m.add(np.c_[sx*pp[:,1]+p[0],pp[:,0]+yf+.0,pp[:,2]],np.c_[sx*no[:,1],no[:,0],no[:,2]],cc,ii)
        xe=x1 if sx>0 else x0
        if q.get('chasse'):galet(m,*sorted((xe-sx*.75,xe-sx*.12)),.13,min(.40,yb+.02),-w*.62,w*.62,(.24,.25,.28,0),.26,4 if nx else 2)
        elif not q.get('soc'):m.barre((xe-sx*.3,yb-.22,0),(xe+sx*.16,yb-.22,0),.10,SOM,8 if nx else 4);nx and mo.boule(m,xe+sx*.12,yb-.38,0,.17,.32,SOM,8)
    # sous la caisse
    bg=q.get('bog',(.16,.84));r=q.get('r',.43)
    for f in(bg if not q.get('jac') else (-.012,1-bg[0]) if i==0 else (bg[0],) if i==n-1 else (-.012,)):bogie(m,x0+(x1-x0)*f,r,nx,q.get('emp',.95 if x1-x0>9 else .8),q.get('pneu',0))
    if x1-x0>9 and not q.get('bas'):m.boite(x0+(x1-x0)*.36,x0+(x1-x0)*.64,.42,yb,-.95,.95,(.30,.31,.34,0),.05 if nx else 0)
    # sur le toit
    cx=(x0+x1)/2;t=q.get('toit','vent')
    if t=='lant':P_=plan(x0+.7,x1-.7,w*.52,.4,.4,None,3 if nx else 1);from bateaux_neufs import anneau,dessus;anneau(m,P_,[(0,H-.06),(0,H+.20)],h_(q.get('cv','#e8dcc0')));anneau(m,P_,[(.10,H+.18),(.12,H+.24),(-.10,H+.33)],ct);dessus(m,P_,H+.33,ct,-.10);nx and [vitre(m,x-.22,x+.22,H+.02,H+.15,w*.52,VIT,s,.012,.03) for x in np.arange(x0+1.3,x1-1.1,.62) for s in(-1,1)]
    elif t=='vent' and nx:[galet(m,x-.35,x+.35,H-.02,H+.13,-.26,.26,sb(ct,.90),.12,3) for x in np.linspace(x0+1.4+max(0,N[2] if ar else 0),x1-1.4-max(0,N[2] if av else 0),max(2,int((x1-x0)/4)))]
    elif t=='clim':galet(m,cx-min(2.2,(x1-x0)*.32),cx+min(2.2,(x1-x0)*.32),H-.03,H+.24,-w*.62,w*.62,sb(ct,.93),.18,4 if nx else 2);nx and [m.tour(cx+d,0,[(.36,H+.23),(.36,H+.27),(.28,H+.28),(0,H+.26)],SOM,14) for d in(-.8,.8) if x1-x0>4.5]
    if q.get('panto') is not None and i in np.atleast_1d(q['panto']).tolist():panto(m,cx+(0 if t!='clim' else (x1-x0)*.40 if x1-x0>6 else 0),H+(.33 if t=='lant' else .24 if t=='clim' and x1-x0<=6 else .02),q.get('hp',4.85)-H-.1,nx)
    if q.get('perche'):perche(m,cx,H+(.33 if t=='lant' else 0),q['perche']-H,nx,-1,min(4.4,x1-x0-1))
    return c
def rame(m,nx,q):
    n=q.get('n',1);T=2*q['X'];q.setdefault('jeu',.55);PR=q.get('prop',[1]*n);L=(T-.10-q['jeu']*(n-1));L=[L*p/sum(PR) for p in PR];x=q['X']-.05
    for i in range(n):
        x0=x-L[i];s={**q,**q.get('v%d'%i,{})};f=q.get('nac') and i%2==1      # nacelle suspendue entre deux caisses
        if f:s={**s,'bog':()}
        caisse(m,nx,s,x0,x,i==0,i==n-1,i,n);x=x0-q['jeu']
    q.get('plus') and q['plus'](m,nx,q)
R={}
def r(k,X,W,H,an,**q):R[k]=dict(X=X,W=W,H=H,an=an,**q)
exec(open(D+'/rames_liste.py').read())
exec(open(D+'/attelages.py').read())
exec(open(D+'/rue_neuve.py').read())
def dessiner(k,fin=1):
    FIN[0]=bool(fin);m=M();q=R[k]
    if callable(q):q(m,bool(fin))
    else:rame(m,bool(fin),dict(q))
    P,N,C,I=m.fin();return P.astype('f4'),N,C,I
if __name__=='__main__':
    O=sys.argv[1];J=json.load(open(O+'/sim.json'));F=open(O+'/vehicules.mp4','ab');F.seek(0,2);to=0;tr=[]
    for k in R:
        if 'b_'+k not in J['formes']:print('rame inconnue',k);continue
        T=[]
        for fin in(1,0):P,N,C,I=dessiner(k,fin);z,e=range_(P,N,C,I);T.append([F.tell(),len(z),*e]);F.write(z);to+=len(z);tr.append(len(I))
        J['formes']['b_'+k]=T
    for k in RUE:      # la rue : livreurs, deux-roues, engins
        T=[]
        for fin in(1,0):P,N,C,I=dessiner_rue(k,fin);z,e=range_(P,N,C,I);T.append([F.tell(),len(z),*e]);F.write(z);to+=len(z);tr.append(len(I))
        J['formes']['a_'+k]=T
    F.close();json.dump(J,open(O+'/sim.json','w'),ensure_ascii=False,separators=(',',':'));print('rames redessinees',len(R),'triangles',int(np.mean(tr[::2])),'au plus',max(tr[::2]),'de loin',int(np.mean(tr[1::2])),'Mo',round(to/1e6,2))
