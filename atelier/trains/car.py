# autobus et cars a caisse monocoque : boite arrondie generale (avant et arriere bombes), reutilisee pour tous les modeles de 1935 a 2000
from elec import *
from bus1 import aile,BOIS,BOISF
NO='#24282c';CH='#4a4f55';PNEU='#33373b';IN='#2b3035'
class Car:
    def __init__(s,L,W,H,b=.32,coul=None,F=None,av=None,ar=None,xf=None,xb=None):
        # F : rangs (y relatif 0..1, largeur relative) ; av/ar : rayon en plan, chute du toit, profondeur, recul par hauteur
        s.m=M();s.L,s.W,s.H,s.b=L,W,H,b;s.xf=L/2 if xf is None else xf;s.xb=-L/2 if xb is None else xb
        s.F=F or [(0,.90),(.03,.97),(.10,.995),(.22,1.),(.33,1.),(.36,1.),(.48,1.),(.62,.995),(.80,.975),(.86,.955),(.91,.90),(.955,.76),(.985,.50),(1.,.03)]
        s.av=dict(rp=.55,ch=.22,p=.60,rec=lambda y:0.);s.av.update(av or {});s.ar=dict(rp=.45,ch=.16,p=.45,rec=lambda y:0.);s.ar.update(ar or {});s.coul=coul;s.pt=[]
        pa,pr=s.av['p'],s.ar['p'];t=1-np.cos(np.linspace(0,np.pi/2,12));xs=np.r_[s.xb+pr*t,np.linspace(s.xb+pr,s.xf-pa,max(3,int(L/1.2)))[1:-1],(s.xf-pa*t)[::-1]];s.c=Caisse(s.m,xs,s.sec,coul)
    def sec(s,x):
        w=s.W/2;h=s.H-s.b;r=np.zeros(len(s.F));k=1.;ht=h
        for q,d,o in((1,s.xf-x,s.av),(-1,x-s.xb,s.ar)):
            if d<o['p']:e=1-max(d,0)/o['p'];u=1-np.sqrt(max(0,1-e*e));k-=u*o['rp']/w;ht-=u*o['ch'];r=np.array([-q*o['rec'](y)*np.clip(e*1.0,0,1) for y,_ in s.F])
        return np.array([(s.b+ht*y,w*z*k if z>.05 else w*z) for y,z in s.F]) if not r.any() else np.c_[np.array([(s.b+ht*y,w*z*k) for y,z in s.F]),x+r]
    def face(s,q,y,z):# x de la surface avant (q=1) ou arriere
        o=s.av if q>0 else s.ar;x0=s.xf if q>0 else s.xb;D=o['p']*(1-np.cos(np.linspace(0,np.pi/2,24)));Lx=[];Lw=[]
        for d in D:
            p=s.sec(x0-q*d);Lw.append(np.interp(y,p[:,0],p[:,1],right=0));Lx.append(np.interp(y,p[:,0],p[:,2]) if p.shape[1]==3 else x0-q*d)
        return Lx[0] if abs(z)<=Lw[0] else np.interp(abs(z),np.maximum.accumulate(Lw),Lx)
    def nor(s,q,y,z):# point de la face et normale sortante
        e=.02;x=s.face(q,y,z);dy=(s.face(q,y+e,z)-s.face(q,y-e,z))/(2*e);dz=(s.face(q,y,z+e)-s.face(q,y,z-e))/(2*e);n=np.array([q,-q*dy,-q*dz]);n/=np.linalg.norm(n);return np.array([x,y,z]),n
    def pt_(s,q,y,z,off):p,n=s.nor(q,y,z);return tuple(p+n*off)
    def dev(s,q,y0,y1,z0,z1,off,c,r=.3,K=None,an=None):# nappe collee sur l'avant (q=1) ou l'arriere (q=-1), bords arrondis
        G=[];cy,cz=(y0+y1)/2,(z0+z1)/2;gr=(z1-z0)>.5;K=K or(40 if gr else 20);an=an or(7 if gr else 3)
        for a in range(an,0,-1):
            f=a/an
            for t in np.linspace(0,2*np.pi,K,endpoint=False):
                y=cy+f*(y1-y0)/2*np.sign(np.sin(t))*abs(np.sin(t))**r;z=cz+f*(z1-z0)/2*np.sign(np.cos(t))*abs(np.cos(t))**r;G.append(s.pt_(q,y,z,off))
        G.append(s.pt_(q,cy,cz,off));I=[]
        for a in range(an-1):
            for j in range(K):k=(j+1)%K;I+=[(a*K+j,a*K+k,(a+1)*K+k),(a*K+j,(a+1)*K+k,(a+1)*K+j)]
        I+=[((an-1)*K+j,(an-1)*K+(j+1)%K,an*K) for j in range(K)];s.m.add(G,I,c)
    def glace(s,q,y0,y1,z0,z1,cadre=NO,e=.05,r=.28,c=VI):s.dev(q,y0-e,y1+e,z0-e,z1+e,.026,cadre,r);s.dev(q,y0,y1,z0,z1,.046,c,r)
    def phare(s,q,y,z,r=.13,c=PH,cadre=A):
        x=s.face(q,y,z);a=[(-.10,r+.01),(.03,r+.025),(.05,r+.01),(.055,r-.01)];a=a if q>0 else [(-u,v) for u,v in a][::-1];s.m.tour((x,y,z),'x',a,cadre,20);b=[(.03,r-.005),(.07,r*.8),(.085,r*.35)];b=b if q>0 else [(-u,v) for u,v in b][::-1];s.m.tour((x,y,z),'x',b,c,18)
    def baies(s,c_,xs,y0,y1,cadre=A,e=.035,r=.22):
        for a,b in xs:s.c.vitre(c_,a,b,y0,y1,cadre=cadre,e=e,r=r)
    def porte(s,c_,x0,x1,y0,y1,vit=(.45,.12),cadre=IN,ventaux=2,c=VI):
        s.pt.append((c_,x0-.05,x1+.05))
        s.c.nappe(c_,x0-.03,x1+.03,y0-.03,y1+.03,.010,cadre,r=.10);l=(x1-x0)/ventaux
        for i in range(ventaux):
            a,b=x0+i*l+.05,x0+(i+1)*l-.05;s.c.nappe(c_,a,b,y0+.03,y1-.02,.018,s.pc if hasattr(s,'pc') else A,r=.12,K=14);s.c.nappe(c_,a+.05,b-.05,y0+vit[0],y1-vit[1],.028,c,r=.18,K=14)
            z=c_*(s.c.la(b,1.5)+.05);s.m.tige([(b-.02,y0+.55,z),(b-.02,y0+1.15,z)],.012,A,5)
    def essieu(s,x,R,double=False,cj='#c9ccc6',arche=True,c_arche=None):
        w=s.W/2
        for q in(1,-1):
            if arche:# passage de roue sombre et bourrelet
                n=18;t=np.linspace(-.12*np.pi,1.12*np.pi,n);Ra=R+.09;G=[];y=[max(s.b+.0,R+Ra*np.sin(a)) for a in t]
                P=[(x+Ra*np.cos(a),yy,q*(s.c.la(x,max(yy,s.b+.02))+.008)) for a,yy in zip(t,y)];s.m.add(P+[(x,R+.1,q*(s.W/2+.006))],[(i,i+1,n) for i in range(n-1)]+[(n-1,0,n)],IN)
                s.m.tige([(a,b_,z+q*.004) for a,b_,z in P if b_>s.b+.01],.022,c_arche or s.coul[2],6)
            z=q*w
            h=[(-.24,R-.10),(-.24,R-.03),(-.20,R),(.0,R),(.04,R-.035),(.045,R-.14)];h=h if q>0 else [(-a,b_) for a,b_ in h][::-1];s.m.tour((x,R,z),'z',h,PNEU,26,(True,False))
            j=[(.02,R-.13),(.035,R-.16),(.014,R-.22) if double else (.05,R-.24),(.012,.13) if double else (.055,.13),(.03,.11),(.07,.10),(.08,.04)];j=j if q>0 else [(-a,b_) for a,b_ in j][::-1];s.m.tour((x,R,z),'z',j,cj,22)
            for a in np.linspace(0,2*np.pi,8,endpoint=False):s.m.tour((x+.165*np.cos(a),R+.165*np.sin(a),z+q*(.02 if double else .06)),'z',[(-.02,.018),(.03,.018)],AF,5)
        s.m.tour((x,R,0),'z',[(-w+.1,.07),(w-.1,.07)],CH,8)
    def bande(s,x0,x1,y0,y1,c,off=.008):
        for q in(1,-1):s.c.nappe(q,x0,x1,y0,y1,off,c,K=22,r=.08)
    def jonc(s,y,c=A,r=.014,x0=None,x1=None,tour=True):
        x0=s.xb+s.ar['p'] if x0 is None else x0;x1=s.xf-s.av['p'] if x1 is None else x1
        for q in(1,-1):
            c0=[x0]
            for _,a,b in sorted(p for p in s.pt if p[0]==q):c0+=[a,b]
            c0+=[x1]
            for a,b in zip(c0[::2],c0[1::2]):
                if b-a<.06 and b<x1:continue
                L=[(x,y,q*(s.c.la(x,y)+.008)) for x in np.linspace(a,b,4)]
                if tour and b==x1:L+=[(s.face(1,y,z)+.008,y,q*z) for z in np.linspace(s.c.la(s.xf-s.av['p'],y)-.004,0,12)]
                s.m.tige(L,r,c,5)
    def pare(s,q,y,c=A,e=.07,h=.16,av=.06,lz=None):# pare-chocs enveloppant
        w=s.c.la(s.xf-s.av['p'] if q>0 else s.xb+s.ar['p'],y);S=[]
        for u in np.linspace(-1,1,25):
            z=w*.995*np.sin(u*np.pi/2);p,n=s.nor(q,y,z);n=np.array([n[0],0,n[2]]);n/=np.linalg.norm(n);p[1]=0
            S.append([tuple(p+n*d+[0,y+k,0]) for d,k in((-.05,-h/2),(av*.7,-h/2),(av,-h*.28),(av,h*.28),(av*.7,h/2),(-.05,h/2))][::-q])
        if 1:# retours sur les flancs
            x=s.xf-s.av['p'] if q>0 else s.xb+s.ar['p']
            for k,sg in((0,-1),(len(S),1)):S.insert(k,[(x-q*.22,y+kk,sg*(w+d)) for d,kk in((-.05,-h/2),(av*.7,-h/2),(av,-h*.28),(av,h*.28),(av*.7,h/2),(-.05,h/2))][::-q])
        s.m.peau(np.array(S),c)
    def retro(s,y,c=NO):
        for q in(1,-1):x=s.xf-s.av['p']*.55;z=s.c.la(s.xf-s.av['p'],y);s.m.tige([(x,y+.12,q*(z-.05)),(x+.12,y+.14,q*(z+.16)),(x+.12,y,q*(z+.18))],.014,A,6);s.m.boite((x+.12,y-.08,q*(z+.18)),(.05,.30,.17),.03,c,2)
    def essuie(s,y,zs,h=.42):
        for z,a in zs:p=(s.face(1,y,z)+.05,y,z);z2=z+a;s.m.tige([p,(s.face(1,y+h,z2)+.05,y+h,z2)],.012,NO,5)
    def galerie(s,x0,x1,y=None,bag=True,c=A):
        y=s.H-.02 if y is None else y;w=s.W/2-.34
        for z in(-w,w):s.m.tige([(x0,y+.22,z),(x1,y+.22,z)],.018,c,6);[s.m.tige([(x,y-.06,z),(x,y+.22,z)],.014,c,5) for x in np.linspace(x0,x1,int((x1-x0)/.6)+1)]
        for x in np.linspace(x0,x1,int((x1-x0)/.45)+1):s.m.tige([(x,y+.05,-w),(x,y+.07,w)],.014,c,5)
        for x in(x0,x1):s.m.tige([(x,y+.22,-w),(x,y+.22,w)],.018,c,6)
        if bag:
            r=np.random.RandomState(3);x=x0+.35
            for co,l,h,z in(('#8a5230',.66,.34,-.3),('#b5743f',.55,.28,.36),('#3f6b7a',.60,.36,-.25),('#c79a4b',.50,.30,.32)):
                if x>x1-.3:break
                s.m.boite((x,y+.10+h/2,z*w/.75),(l,h,.62),.07,co,2);s.m.boite((x,y+.10+h/2,z*w/.75),(.05,h+.02,.64),.01,BOISF,1);s.m.boite((x+.18,y+.10+h/2,z*w/.75),(.05,h+.02,.64),.01,BOISF,1);x+=l*.55+.25
    def echelle(s,z=.55,y0=.75):
        X=lambda y:s.face(-1,min(y,s.H-.35),z)-.07
        for d in(-.17,.17):s.m.tige([(X(y),y,z+d) for y in np.linspace(y0,s.H+.05,6)],.017,A,6)
        for y in np.linspace(y0+.12,s.H-.05,7):s.m.tige([(X(y),y,z-.17),(X(y),y,z+.17)],.013,A,5)
    def giro(s,q,y0,y1,l,c=NO,t='#f4c542'):s.dev(q,y0,y1,-l,l,.014,c,.12);s.dev(q,y0+.045,y1-.045,-l+.06,l-.06,.026,t,.10)
    def fin(s,f,nom):P,C,I=s.m.fin();print(nom,s.m.tri(),np.ptp(P,0).round(2));np.savez(f,P=P,C=C,I=I)
def reg(x0,x1,n,e=.10):l=(x1-x0)/n;return [(x0+i*l+e/2,x0+(i+1)*l-e/2) for i in range(n)]
