# modernes.py : les TGV et les TER d'apres de vraies photos. Execute par trains_neufs.py. Une seule caisse galbee, decoupee en bandes de couleur nettes :
# la motrice et ses remorques ont exactement la meme coupe et les memes bandes, donc tout se suit d'un bout a l'autre de la rame.
class Corps:
    """la caisse : s = distance depuis le bout du nez, tau = -1 dessous, 0 milieu, 1 faite"""
    def __init__(o,X,W,H,y0,nez=None,Lw=2.,kw=2.4,p=7.,pn=2.6,yc=None):
        o.X=X;o.W=W/2;o.H=H;o.y0=y0;o.Lw=Lw;o.kw=kw;o.p=p;o.pn=pn;o.yc=yc or (H+y0)/2-.15;o.nez=nez
        if nez:
            o.L=nez['t'][-1][0];a=np.linspace(0,o.L,400);T=np.array(nez['t'],'f8');h=T[:,0];d=np.diff(T[:,1])/np.diff(h);g=np.r_[d[0]*1.2,[0 if a_*b_<=0 else 2*a_*b_/(a_+b_) for a_,b_ in zip(d[:-1],d[1:])],0]
            i=np.clip(np.searchsorted(h,a,'right')-1,0,len(h)-2);dx=h[i+1]-h[i];u=(a-h[i])/dx;o.a=a
            o.T=(2*u**3-3*u**2+1)*T[i,1]+(u**3-2*u**2+u)*dx*g[i]+(3*u**2-2*u**3)*T[i+1,1]+(u**3-u**2)*dx*g[i+1]
        else:o.L=0
    def prof(o,s):
        s=np.maximum(np.asarray(s,'f8'),0);n=o.nez
        if not n:return o.W+0*s,o.H+0*s,o.y0+0*s,o.yc+0*s,o.p+0*s
        w=o.W*np.clip(1-np.clip(1-s/o.Lw,0,1)**2.3,0,1)**(1/o.kw);t=np.interp(s,o.a,o.T);B=n.get('b',((0,.55),(.5,.36),(2.2,.36),(2.7,o.y0)));b=np.interp(s,[q[0] for q in B],[q[1] for q in B]);k=np.clip(s/o.L,0,1);k=k*k*(3-2*k)
        return w,t,b,b+(t-b)*(.42+((o.yc-o.y0)/(o.H-o.y0)-.42)*k),o.pn+(o.p-o.pn)*k
    def tau(o,s,y):
        w,t,b,c,p=o.prof(s);y=np.asarray(y,'f8');r=np.where(y>=c,(y-c)/(t-c),(y-c)/(c-b));r=np.clip(r,-1,1);return np.sign(r)*(1-np.sqrt(1-np.abs(r)))
    def _p(o,s,ta):
        w,t,b,c,p=o.prof(s);r=1-(1-np.abs(ta))**2;y=np.where(ta>=0,c+(t-c)*r,c-(c-b)*r);pp=np.where(ta>=0,p,np.maximum(p,5.));z=w*np.sqrt(np.clip(1-r**pp,0,1));return np.stack([o.X-np.maximum(s,0),y,z],-1)
    def pn_(o,s,ta):
        s0=np.broadcast_to(np.asarray(s,'f8'),np.broadcast(s,ta).shape);s=np.broadcast_to(np.maximum(np.asarray(s,'f8'),.004),np.broadcast(s,ta).shape);ta=np.clip(np.broadcast_to(ta,s.shape),-1,1);e=np.minimum(.004,s*.5)
        a=o._p(s+e,ta)-o._p(s-e,ta);t0,t1=np.clip(ta-.004,-1,1),np.clip(ta+.004,-1,1);n=np.cross(o._p(s,t1)-o._p(s,t0),a);n/=np.maximum(1e-12,np.linalg.norm(n,axis=-1))[...,None];return o._p(s0,ta),n
    def face(o,y,z):
        """l'endroit du nez vu de face"""
        a=np.zeros(np.broadcast(y,z).shape);b=a+o.L;y=y+a;z=np.abs(z+a)
        for _ in range(34):
            s=(a+b)/2;w,t,bb,c,p=o.prof(s);r=np.where(y>=c,(y-c)/np.maximum(1e-6,t-c),(c-y)/np.maximum(1e-6,c-bb));pp=np.where(y>=c,p,np.maximum(p,5.));ok=(r<=1)&(z<=w*np.sqrt(np.clip(1-np.clip(r,0,1)**pp,0,1)));b=np.where(ok,s,b);a=np.where(ok,a,s)
        return b
def grille(m,P,N,co):
    a,b=P.shape[:2];i=np.arange(a*b).reshape(a,b);A,B,C_,D_=i[:-1,:-1].ravel(),i[1:,:-1].ravel(),i[1:,1:].ravel(),i[:-1,1:].ravel();m.add(P.reshape(-1,3),N.reshape(-1,3),co,np.r_[np.c_[A,B,C_],np.c_[A,C_,D_]].tolist())
MZ=np.array([1.,1.,-1.])
def ligne_(y,s):return np.interp(s,[q[0] for q in y],[q[1] for q in y]) if isinstance(y,(list,tuple)) else y+0*s
def peau(m,nx,c,bandes,dos):
    """bandes : (hauteur du bas ou courbe selon s, couleur[, couleur du nez, longueur du nez]), du bas vers le haut. c.pente penche la coupe du nez"""
    fin=c.X-dos;sc=max([b_[3] for b_ in bandes if len(b_)>3]+[c.L*.4]);s=np.array([0,fin])
    if c.L:s=np.unique(np.round(np.r_[c.L*np.linspace(0,1,26 if nx else 12)**1.7,[b_[3] for b_ in bandes if len(b_)>3],fin],5))
    def tord(ym):return np.maximum(0,s+(c.pente*(ym-2.)*np.where(s<sc,s/sc,np.clip(1-(s-sc)/2.,0,1)) if c.L and c.pente else 0))
    def bord(y):
        ym=min(float(ligne_(y,np.array(sc))),float(c.prof(np.array(sc))[1]));q=tord(ym);w,t,b,yc,p=c.prof(q);return q,np.clip(ligne_(y,q),b,t)
    B=[bord(b_[0]) for b_ in bandes]+[bord(99.)];q0,_=B[0];B[0]=(q0,c.prof(q0)[2])
    for i in range(1,len(B)):B[i]=(B[i][0],np.maximum(B[i][1],np.minimum(B[i-1][1],c.prof(B[i][0])[1])))
    for b_,(sa,ya),(sb_,yb) in zip(bandes,B[:-1],B[1:]):
        if (yb-ya).max()<1e-4:continue
        ta,tb=c.tau(sa,ya),c.tau(sb_,yb);k=max(1,int(np.ceil((tb-ta).max()/(.13 if nx else .5))));f=np.linspace(0,1,k+1);A=ta[:,None]+(tb-ta)[:,None]*f;S=sa[:,None]+(sb_-sa)[:,None]*f;P,N=c.pn_(S,A);j=int(np.searchsorted(s,b_[3]-1e-4)) if len(b_)>3 else 0
        for g,h,co in((0,j,b_[2] if j else 0),(j,len(s)-1,b_[1])):
            if h>g:[grille(m,P[g:h+1]*[1,1,z],N[g:h+1]*[1,1,z],h_(co) if isinstance(co,str) else co) for z in(1,-1)]
def flanc(m,nx,c,xa,xb,ya,yb,co,off=.02,r=.12,pen=0.,cotes=(1,-1)):
    """un panneau colle au flanc, coins ronds ; pen = inclinaison"""
    r=min(r,(yb-ya)/2-.001,(xb-xa)/2-.001);k=5 if nx and r>.03 else 1;e=np.linspace(0,1,k+1);q=r*(1-np.cos(e*pi/2));d=r*(1-np.sin(e*pi/2)) if k>1 else np.zeros(2)
    y=np.r_[ya+q,yb-q[::-1]];v=np.r_[d,d[::-1]]
    if yb-ya>.35:h=len(y)//2;g=2+int((yb-ya)/(.14 if nx else .5));y=np.r_[y[:h],np.linspace(y[h-1],y[h],g+1)[1:-1],y[h:]];v=np.r_[v[:h],np.zeros(g-1),v[h:]]
    n=(4 if nx else 2) if c.L and xb>c.X-c.L else 1;u=np.linspace(0,1,n+1);x=(xa+v)[:,None]+((xb-xa)-2*v)[:,None]*u+pen*((y-ya)/(yb-ya))[:,None]*(u if xb-xa>3 else 1);yy=y[:,None]+0*x;s=c.X-x;P,N=c.pn_(s,c.tau(s,yy));P=P+N*off
    for z in cotes:grille(m,P*[1,1,z],N*[1,1,z],co)
def visage(m,nx,c,B,co,off=.02,n=12,k=12):
    """un panneau colle au nez, dessine vu de face. B : (y, demi-largeur) ou (y, z interieur, z exterieur), de bas en haut"""
    B=np.array(B,'f8');y=np.linspace(B[0,0],B[-1,0],(n if nx else max(5,n//3))+1);dbl=B.shape[1]==3;b=np.interp(y,B[:,0],B[:,-1]);a=np.interp(y,B[:,0],B[:,1]) if dbl else -b;u=np.linspace(0,1,(k if nx else 6)+1);z=a[:,None]+(b-a)[:,None]*u;yy=y[:,None]+0*z
    s=c.face(yy,z);P,N=c.pn_(s,c.tau(s,yy));P[...,2]*=np.where(z<0,-1,1);N[...,2]*=np.where(z<0,-1,1);P=P+N*off
    for g in((1,-1) if dbl else (1,)):grille(m,P*[1,1,g],N*[1,1,g],co)
def ovale(y0,y1,zl,k=9,p=2.6):t=np.sin(np.linspace(-pi/2,pi/2,max(k,21)));return [(y0+(y1-y0)*(a+1)/2,zl*(1-abs(a)**p)**(1/p)+.001) for a in t]
def arrondi(y0,y1,z0,z1,r=.10):return [(y0,z0-r),(y0+r*.3,z0-r*.3),(y0+r,z0),(y1-r,z1),(y1-r*.3,z1-r*.3),(y1,z1-r)]
def moderne(m,nx,q):
    """q : X W H y0 nez, bandes, vitres, portes, masque... tete=1 pour une cabine a l'avant, sinon voiture intermediaire"""
    X=q['X'];tete=q.get('tete',0);c=Corps(X,q['W'],q['H'],q['y0'],q['nez'] if tete else None,q.get('Lw',2.),q.get('kw',2.4),q.get('p',7.),q.get('pn',2.6));w=c.W;H=q['H'];y0=q['y0'];c.pente=q.get('pente',0);demi=q.get('demi',0);dos=0 if demi else -X
    peau(m,nx,c,[b if tete else (b[0][-1][1] if isinstance(b[0],(list,tuple)) else b[0],b[1]) for b in q['bandes']],dos)
    so=(.20,.21,.24,0);j=q.get('souf',.30)
    for sx in(() if demi else (-1,) if tete else (-1,1)):      # le bout plat et le soufflet
        G=np.linspace(-1,1,13 if nx else 5);P,_=c.pn_(np.full(len(G),0. if sx>0 else 2*X),G);L_=np.r_[P,P[::-1]*MZ];m.add(np.r_[[[sx*X,(H+y0)/2,0]],L_],np.tile([sx*1.,0,0],(len(L_)+1,1)),SOM,[[0,i+1,(i+1)%len(L_)+1] for i in range(len(L_))])
        if j:      # le soufflet : la coupe de la caisse, un peu plus petite, jamais un coin qui depasse
            ym=(H+y0)/2
            for x0_,x1_,ec,co_ in((X-.02,X+j,.93,so),)+(((X+j*.18,X+j*.38,.95,(.13,.14,.16,0)),(X+j*.60,X+j*.80,.95,(.13,.14,.16,0))) if nx else ()):
                T_=np.r_[P,(P*MZ)[::-1]];T_=(T_-[0,ym,0])*[1,ec,ec]+[0,ym,0];N_=T_-[0,ym,0];N_[:,0]=0;N_/=np.maximum(1e-9,np.linalg.norm(N_,axis=1))[:,None];A_=T_.copy();B_=T_.copy();A_[:,0]=sx*x0_;B_[:,0]=sx*x1_;grille(m,np.stack([A_,B_],1),np.stack([N_,N_],1),co_)
                if ec>.94:A2=A_.copy();A2[:,1:]=(A2[:,1:]-[ym,0])*.97+[ym,0];grille(m,np.stack([A_,A2],1),np.tile([-sx*1.,0,0],(len(A_),2,1)),co_);B2=B_.copy();B2[:,1:]=(B2[:,1:]-[ym,0])*.97+[ym,0];grille(m,np.stack([B_,B2],1),np.tile([sx*1.,0,0],(len(B_),2,1)),co_)
    ga=q.get('gauche',.05 if demi else .6);dr=X-(q.get('droite',c.L*.95) if tete else .6);PO=sorted((x,l) for x,l in q.get('portes',()))
    if q.get('fond'):      # le bandeau sombre continu
        a,b,co=q['fond'];flanc(m,nx,c,dos+(.0 if demi else .03),dr+.35 if tete else X-.03,a,b,h_(co),.010,.16 if tete else .02,q.get('fpen',0) if tete else 0)
    for r_ in q.get('rangs',()):      # une rangee de fenetres : bas, haut, pas, option bord, debut, fin
        a,b,pas=r_[:3];o=r_[3] if len(r_)>3 else {};g=o.get('g',dos+ga);d=o.get('d',dr);T_=[g]
        if o.get('portes',1):
            for x,l in PO:T_+=[x-l/2-.14,x+l/2+.14]
        T_.append(d)
        for e,f in zip(T_[::2],T_[1::2]):
            if f-e<.5:continue
            k=max(1,round((f-e)/pas));l=(f-e)/k;t=o.get('t',.07)
            if not nx:flanc(m,0,c,e+.05,f-.05,a,b,VIT,.03,.1);continue
            for i in range(k):
                o.get('cadre') and flanc(m,1,c,e+i*l+t-.05,e+(i+1)*l-t+.05,a-.05,b+.05,h_(o['cadre']),.016,.16);flanc(m,1,c,e+i*l+t,e+(i+1)*l-t,a,b,VIT,.028,.12)
    y1=q.get('yporte',(y0+.10,q['rangs'][0][1]+.10 if q.get('rangs') else 2.9))
    for x,l in PO:
        flanc(m,nx,c,x-l/2-.05,x+l/2+.05,y1[0]-.04,y1[1]+.05,SOM,.022,.08);k=2 if l>1.1 else 1
        for i in range(k):a=x-l/2+i*l/k+.02;b=x-l/2+(i+1)*l/k-.02;flanc(m,nx,c,a,b,y1[0],y1[1],h_(q.get('cporte','#c9ced0')),.030,.06);flanc(m,nx,c,a+.12,b-.12,y1[0]+(y1[1]-y1[0])*.42,y1[1]-.18,VIT,.040,.10)
    for x0,x1,a,b,co,*r_ in q.get('panneaux',()):flanc(m,nx,c,x0,x1,a,b,h_(co) if isinstance(co,str) else co,r_[1] if len(r_)>1 else .024,r_[0] if r_ else .05,r_[2] if len(r_)>2 else 0)
    for x0,x1,a,b,k in q.get('grilles',()):
        l=(x1-x0)/k
        for i in range(k):
            flanc(m,nx,c,x0+i*l+.05,x0+(i+1)*l-.05,a,b,SOM,.018,.04)
            for s in(-1,1):nx and [m.barre((x0+i*l+.10,y,s*(c._p(c.X-x0,c.tau(c.X-x0,y))[2]+.03)),(x0+(i+1)*l-.10,y,s*(c._p(c.X-x0,c.tau(c.X-x0,y))[2]+.03)),.02,sb(FER,1.4),4) for y in np.arange(a+.07,b-.03,.11)]
    if tete:
        for B,co,off,*r_ in q.get('visage',()):visage(m,nx,c,B,co if not isinstance(co,str) else h_(co),off,r_[0] if r_ else 12)
        q.get('pointe') and pointe(m,nx,c,q)
        v=q['pare'];dp=(q.get('pointe')or{}).get('dec',0);visage(m,nx,c,[(a,b+.07) for a,b in v],SOM,.044+dp,14);visage(m,nx,c,v,VIT if not(q.get('pointe') or q.get('verre')) else (*PB_,VIT[3]),.062+dp,14)
        if nx:      # les essuie-glaces
            ym=v[0][0]+.05;Hv=v[-1][0]-v[0][0];zz=v[len(v)//2][1]
            for z in((-zz*.45,zz*.45) if q.get('essuie',2)==2 else (-zz*.2,)):
                A=np.array([ym,ym+Hv*.35,ym+Hv*.62]);Z=np.array([z,z+zz*.18,z+zz*.30]);s=c.face(A,Z);P,N=c.pn_(s,c.tau(s,A));P[:,2]*=np.where(Z<0,-1,1);N[:,2]*=np.where(Z<0,-1,1);P+=N*(.085+dp);[m.barre(P[i],P[i+1],.016,NOIR,4) for i in(0,1)]
        for y,z,l,h in q.get('phares',()):
            visage(m,nx,c,[(y-h-.04,z-l*.6-.04,z+l*.6+.04),(y,z-l-.05,z+l+.05),(y+h+.04,z-l*.6-.04,z+l*.6+.04)],SOM,.058,3,4);visage(m,nx,c,[(y-h,z-l*.6,z+l*.25),(y,z-l,z+l*.32),(y+h,z-l*.6,z+l*.25)],PHA,.070,3,3);visage(m,nx,c,[(y-h*.8,z+l*.42,z+l*.62),(y,z+l*.42,z+l*.95),(y+h*.8,z+l*.42,z+l*.62)],ROUG,.070,3,2)
        if q.get('afficheur'):a,b,z=q['afficheur'];visage(m,nx,c,arrondi(a,b,z,z,.05),SOM,.044,4);nx and visage(m,nx,c,arrondi(a+.06,b-.06,z*.62,z*.62,.03),rn.LUM,.06,3)
        if q.get('attelage'):y,z,h=q['attelage'];visage(m,nx,c,arrondi(y,y+h,z,z,.08),NOIR,.022,5);m.barre((X-.35,y+h*.45,0),(X+.10,y+h*.45,0),.12,SOM,8 if nx else 4);nx and 0
    for x in q.get('bog',()):bogie(m,x,q.get('r',.46),nx,q.get('emp',1.4))
    for x0,x1 in q.get('coffres',()):m.boite(x0,x1,.34,y0+.06,-w*.92,w*.92,h_(q.get('ccoffre','#4a4f56')),.10 if nx else 0)
    for x0,x1,h,co in q.get('toits',()):galet(m,x0,x1,H-.06,H+h,-w*.62,w*.62,h_(co),.14,4 if nx else 1)
    if q.get('panto') is not None:panto(m,q['panto'],H+.03,5.15-H,nx)
    if nx and q.get('ligne_porte'):[flanc(m,1,c,x-.012,x+.012,y0+.1,H-.7,sb(h_('#8a929a'),.9),.012,0) for x in q['ligne_porte']]
def mt(k,an,**q):R[k]=(moderne,dict(an=an,**q))
VR=dict(souf=.30,emp=1.5)
# ---- les formes de nez, d'apres photos
JUPE=((0,1.12),(.10,.93),(.35,.80),(.9,.72),(2.4,.70),(3.0,.49))          # le dessous du nez, arrondi ; le bas de caisse est une piece a part, en retrait
# une seule courbe lisse du bout du nez jusqu'au toit, sans cassure
NEZ_A=dict(t=((0,1.22),(.08,1.50),(.30,1.73),(.8,1.95),(1.7,2.22),(2.9,2.55),(4.3,2.99),(5.6,3.44),(7.0,3.75)),b=JUPE)
NEZ_D=dict(t=((0,1.22),(.08,1.56),(.30,1.86),(.70,2.10),(1.3,2.37),(2.1,2.70),(3.4,3.24),(4.6,3.72),(5.8,4.07),(7.0,4.25)),b=JUPE)
NEZ_P=dict(t=((0,1.22),(.08,1.54),(.30,1.81),(.70,2.03),(1.3,2.27),(2.1,2.55),(3.4,2.99),(4.6,3.38),(5.8,3.65),(7.0,3.75)),b=JUPE)
NEZ_M=dict(t=((0,1.25),(.25,1.72),(1.2,2.10),(3.0,2.86),(4.6,3.55),(6.0,4.03),(7.4,4.25)),b=((0,.80),(.35,.42),(2.2,.34),(2.8,.48)))         # TGV M : une goutte
def trapeze(y0,y1,z0,z1,r=.10):return [(y0,z0-r),(y0+r*.35,z0-r*.25),(y0+r,z0),(y1-r,z1),(y1-r*.35,z1-r*.25),(y1,z1-r)]
PB_=(.20,.29,.37)
PARE_A=trapeze(2.60,3.16,.98,.80,.08);PARE_D=trapeze(2.70,3.46,1.02,.80,.09);PARE_P=trapeze(2.60,3.18,1.00,.82,.08)
def pointe(m,nx,c,q):
    """le bout d'un TGV, d'apres photos : la trappe ronde de l'attelage, les phares et la grille sur une seule ligne droite, la grille noire collee au pare-brise"""
    e=q['pointe'];y0,y1,z0,z1=e['fente'];yc=e['cone'];tr=h_('#3a3f46');N_=h_('#1f2328');de=e.get('dec',0);X=c.X;w=c.W
    def sur(y,z,off):y=np.atleast_1d(np.asarray(y,'f8'));z=np.atleast_1d(np.asarray(z,'f8'));f=c.face(y,z);P,N=c.pn_(f,c.tau(f,y));P=P+N*off;P[...,2]*=np.where(z<0,-1,1);return P
    def trait(Y,Z,r,co,off=.003):P=sur(Y,Z,off+de*.8);[m.barre(a_,b_,r,co,4) for a_,b_ in zip(P[:-1],P[1:]) if np.linalg.norm(b_-a_)>1e-4]
    if nx:      # la trappe : un contour rond et le joint du milieu
        t=np.linspace(0,pi/2,9);zt=e.get('trappe',1.08);yy=np.r_[np.full(5,yc),yc-.34+.34*np.cos(t),np.linspace(yc-.36,.98,6)];zz=np.r_[np.linspace(0,zt-.34,5),zt-.34+.34*np.sin(t),np.linspace(zt,zt*.93,6)]
        yy=yy-.05*(zz/zt)**2;[trait(yy,g*zz,.012,tr) for g in(1,-1)];trait(np.linspace(.90,yc,14),np.zeros(14)+1e-3,.012,tr)
    # la ligne des phares : verre, grille, verre, tout a la meme hauteur
    visage(m,nx,c,trapeze(y0-.03,y1+.03,z1+.05,z1+.03,.05),h_(e.get('ligne','#8b9298')),.012+de,6,16)
    visage(m,nx,c,[(y0,z0,z1-.05),((y0+y1)/2,z0,z1+.01),(y1,z0,z1-.06)],N_,.020+de,5,6);za=z0+(z1-z0)*.34
    visage(m,nx,c,[(y0+.02,za,z1-.07),((y0+y1)/2,za,z1-.02),(y1-.02,za,z1-.08)],PHA,.030+de,4,6);visage(m,nx,c,[(y0+.03,z0+.04,za-.03),(y1-.03,z0+.04,za-.03)],ROUG,.030+de,3,3)
    if nx:
        for z in np.linspace(-z0+.05,z0-.05,11):visage(m,1,c,[(y0+.01,abs(z)-.012,abs(z)+.012),(y1-.01,abs(z)-.012,abs(z)+.012)],N_,.022+de,2,2) if z>=0 else 0
    # la grille noire au pied du pare-brise, dans le meme cadre
    g1=q['pare'][0][0]+.03;g0=g1-e.get('grille',.17);gz=max(b_ for _,b_ in q['pare'])
    visage(m,nx,c,[(g0,gz-.03),(g0+.03,gz+.03),(g1+.10,gz+.04)],N_,.034+de,5)
    if nx:[visage(m,1,c,[(g0+.03,a0,b0),(g1-.03,a0,b0)],h_('#434a52'),.050+de,3,3) for a0,b0 in((.02,gz*.31),(gz*.35,gz*.64),(gz*.68,gz*.96))]
    ht=q['pare'][-1][0];visage(m,nx,c,[(ht+.11,.18),(ht+.19,.16)],PHA,.022+de,3,3)      # le feu du haut
    # le bas de caisse : un tablier gris, etroit en haut et en retrait sous le nez
    n=15 if nx else 5;A=np.linspace(-1,1,n);G=[]
    for y,r,l in((.80,.62,.95),(.60,.62,.90),(.42,.72,.70),(.32,.74,.66)):
        Z=A*w*(r+.10);xx=X-l-1.15*np.abs(A)**2.6;G.append(np.c_[xx,np.full(n,y),Z])
    G=np.array(G);N1=np.cross(np.gradient(G,axis=1),np.gradient(G,axis=0));N1*=np.sign(N1[...,:1]+1e-9)*np.where(1,1,1);N1/=np.maximum(1e-9,np.linalg.norm(N1,axis=2))[...,None];co=h_(e.get('bas','#6a7076'));grille(m,G,N1,co)
    for g in(1,-1):F=G[:,-1 if g>0 else 0];B_=F.copy();B_[:,0]=X-3.35;grille(m,np.stack([F,B_],1),np.tile([0,0,g*1.],(4,2,1)),co)
def pt_(y0,y1,z0,z1,cone,**q):return dict(fente=(y0,y1,z0,z1),cone=cone,**q)
POI_D=pt_(2.10,2.24,.40,.98,2.01);POI_P=pt_(2.03,2.16,.40,.98,1.94);POI_A=pt_(1.90,2.02,.40,1.00,1.82,grille=.13)
# une remorque articulee : un bogie sous le soufflet arriere
def rem(k,an,c,**q):mt(k,an,**{**dict(X=9.25,souf=.18,bog=(-9.40,),emp=1.5,ga=0),**c,**q})
def gv(k,vk,an,c,tete,voit,X=10.95,Xv=9.25):
    mt(k,an,**{**dict(X=X,tete=1,souf=.18,bog=(X-5.6,-X+4.0),emp=1.5,essuie=1,Lw=2.9,kw=2.05,pn=2.35),**c,**tete})
    if vk:rem(vk,an,c,**{**dict(X=Xv,bog=(-Xv-.15,)),**voit})
def simple(corps,bleu,trait,toit,bas,haut=None):
    """les TGV a un niveau : bas, trait, bandeau, trait, haut, toit"""
    return [(0,bas),(1.02,corps),(1.60,trait),(1.68,bleu),(2.72,trait),(2.80,haut or corps),(3.36,toit)]
S1=dict(W=2.84,H=3.75,y0=.50,p=6.)
FEN1=dict(rangs=((1.88,2.54,1.75),),yporte=(.95,2.72))
def nezbleu(b,s0=4.6,s1=5.6):
    """le bandeau s'arrete en biais derriere la cabine"""
    o=[]
    for y,co in b:o.append((y,co))
    return o
def tetegv(corps,bleu,trait,toit,bas,**q):
    # sur la motrice le bandeau est un panneau : il finit en pointe derriere la cabine
    return {**dict(nez=NEZ_A,bandes=[(0,bas),([(0,.5),(2.6,.5),(3.4,1.02),(30,1.02)],corps),(3.36,toit,corps,6.2)],panneaux=((-10.93,4.4,1.60,2.80,trait,.02,.012,-.55),(-10.93,4.25,1.68,2.72,bleu,.02,.020,-.50),(4.55,5.25,1.05,3.10,SOM,.06,.024),(4.60,5.20,1.10,3.05,corps,.05,.032),(4.72,5.08,2.35,2.92,VIT,.08,.042),(5.42,6.08,2.62,3.08,SOM,.08,.026,-.26),(5.48,6.02,2.68,3.02,VIT,.06,.038,-.24)),
        grilles=((-8.6,2.4,2.95,3.28,8),),pare=PARE_A,pointe=POI_A,toits=((-9.5,-1.2,.16,'#6d7276'),(.2,3.2,.12,'#6d7276')),panto=-5.6,attelage=None),**q}
ARG='#cdd2d4';BLE='#2f4fa3';BLA='#f2f3f0';GRT='#7d858b'
gv('tgv','vt',1981,S1,tetegv('#dd5a22','#6b6763',BLA,'#6b6763','#55524f'),{**FEN1,'bandes':simple('#dd5a22','#6b6763',BLA,'#6b6763','#55524f'),'portes':((-7.9,.95),),'cporte':'#dd5a22'})
gv('tgva','vta',1989,S1,tetegv(ARG,BLE,BLA,GRT,'#8a9298'),{**FEN1,'bandes':simple(ARG,BLE,BLA,GRT,'#8a9298'),'portes':((-7.9,.95),),'cporte':'#d8c53a'})
gv('tgvr','vr',1993,S1,tetegv(ARG,BLE,BLA,GRT,'#8a9298'),{**FEN1,'bandes':simple(ARG,BLE,BLA,GRT,'#8a9298'),'portes':((-7.9,.95),),'cporte':'#5fb8a0'})
gv('tgv001','v001',1972,S1,tetegv('#d9541e','#4a4744','#d9541e','#4a4744','#4a4744',panto=None,grilles=((-9.8,3.2,2.95,3.28,10),),toits=((-9.0,-2.0,.30,'#4a4744'),(-1.0,3.2,.20,'#4a4744'))),{**FEN1,'bandes':simple('#d9541e','#4a4744','#d9541e','#4a4744','#4a4744'),'portes':((-7.9,.95),),'cporte':'#d9541e'})
gv('tgvpost','vtpost',1984,S1,tetegv('#f0bf1e',BLA,BLA,GRT,'#8a9298'),{'bandes':simple('#f0bf1e',BLA,BLA,GRT,'#8a9298'),'portes':((-4.2,2.0),(4.2,2.0)),'cporte':'#c9ced0','yporte':(.95,2.95)})
gv('eurostar','veuro',1994,S1,tetegv('#f1f2ee','#33404f','#f0bf1e','#4a5866','#33404f',bandes=[(0,'#33404f'),([(0,.5),(2.6,.5),(3.4,1.02),(30,1.02)],'#f1f2ee','#f0bf1e',4.3),(2.30,'#f1f2ee'),(3.36,'#4a5866','#f1f2ee',6.0)],pente=-.6,visage=(([(2.50,1.0),(2.58,1.10),(2.75,1.09),(3.16,.90),(3.27,.6)],'#23282f',.026,20),),pare=trapeze(2.62,3.12,.78,.66,.08),pointe={**POI_A,'ligne':'#3a3f46'}),{**FEN1,'bandes':simple('#f1f2ee','#33404f','#f0bf1e','#4a5866','#33404f'),'portes':((-7.9,.95),),'cporte':'#f0bf1e'})
gv('thalys','vthal',1996,S1,tetegv('#c3c9cc','#8d2433','#8d2433','#7e1c2b','#5c6166',nez=NEZ_P,bandes=[(0,'#5c6166','#8d2433',4.2),([(0,.2),(2.6,.2),(3.6,1.02),(30,1.02)],'#c3c9cc','#8d2433',4.2),(3.36,'#7e1c2b','#8d2433',6.0)],pente=.9,pare=PARE_P,pointe={**POI_P,'ligne':'#6d1626','bas':'#5c6166'}),{**FEN1,'bandes':simple('#c3c9cc','#3a3f46','#8d2433','#7e1c2b','#5c6166'),'portes':((-7.9,.95),),'cporte':'#8d2433'})
# ---- a deux niveaux
S2=dict(W=2.90,H=4.25,y0=.48,p=6.)
FEN2=dict(rangs=((1.12,1.76,1.75),(2.78,3.42,1.75,dict(portes=0,g=-7.2,d=7.2))),portes=((-7.7,1.0),),yporte=(.92,2.30))
def duplex(bande=0):
    # la ligne blanche descend du milieu du flanc jusqu'au bas du nez
    L=lambda d:[(0,1.24+d*.6),(.5,1.25+d*.6),(1.2,1.30+d*.8),(2.2,1.52+d),(3.4,1.92+d),(4.8,2.30+d),(6.0,2.42+d),(30,2.42+d)]
    return [(0,'#6d747a'),([(0,.5),(2.6,.5),(3.6,.95),(30,.95)],'#f2f3f0'),([(0,.52),(2.6,.52),(3.6,1.03),(30,1.03)],'#2e48a0'),(L(0),'#f2f3f0'),(L(.11),'#c3c9cd'),(3.78,'#8d969c','#c3c9cd',5.2)]
MOT2=dict(nez=NEZ_D,pare=PARE_D,pointe=POI_D,panto=-6.2,grilles=((-5.0,3.6,3.05,3.50,6),),toits=((-9.8,-2.6,.14,'#7d858b'),(-1.6,3.4,.10,'#7d858b')))
CAB2=lambda co:((3.95,4.65,1.10,3.35,SOM,.06,.024),(4.0,4.60,1.15,3.30,co,.05,.032),(4.12,4.48,2.55,3.10,VIT,.08,.042),(6.05,6.75,2.72,3.25,SOM,.09,.026,-.28),(6.12,6.68,2.78,3.19,VIT,.07,.038,-.26))
gv('tgvdx','vdd',1996,S2,{**MOT2,'bandes':duplex(),'panneaux':((-10.9,3.4,1.20,2.26,'#262c3a',.06,.014),)+CAB2('#2e48a0'),},{**FEN2,'bandes':duplex(),'cporte':'#5fb8a0'})
rem('vbar',1996,S2,**{**FEN2,'bandes':duplex(),'cporte':'#c23a5a','rangs':((1.12,1.76,2.6),(2.78,3.42,1.1,dict(portes=0,g=-7.2,d=7.2)))})
OUI=[(0,'#8f979c'),([(0,.5),(4.9,.6),(6.4,1.02),(30,1.02)],'#f2f3f1'),(2.44,'#c8283c','#f2f3f1',7.45),(2.56,'#f2f3f1'),(3.78,'#8d969c','#f2f3f1',5.2)]
OUV=[(0,'#8f979c'),(1.02,'#434954'),(2.44,'#c8283c'),(2.56,'#e6e8e8'),(3.78,'#8d969c')]
MASQ=(([(1.92,1.02),(2.10,1.30),(2.35,1.31),(2.8,1.21),(3.3,1.07),(3.7,.90),(3.92,.6)],'#c8283c',.018,24),([(1.94,.9),(2.10,1.20),(2.35,1.21),(2.8,1.12),(3.3,.97),(3.7,.79),(3.92,.45)],'#4b525c',.032,24))
gv('tgv2n2','v2n2',2011,S2,{**MOT2,'bandes':OUI,'panneaux':((-10.9,3.5,1.10,2.40,'#434954',.05,.014,.35),(-10.9,3.2,1.42,2.30,'#2b3038',.05,.022,.2))+CAB2('#f2f3f1'),'visage':MASQ,'pointe':{**POI_D,'dec':.024,'ligne':'#6a727b'}},{**FEN2,'bandes':OUV,'cporte':'#c8283c','fond':(2.70,3.50,'#2b3038'),'fond2':0})
gv('tgvpos','vpos',2006,{**S1,'H':3.75},tetegv(ARG,BLE,BLA,GRT,'#8a9298',nez=NEZ_P,pare=PARE_P,pointe=POI_P),{**FEN1,'bandes':simple(ARG,BLE,BLA,GRT,'#8a9298'),'portes':((-7.9,.95),),'cporte':'#c23a5a'})
gv('v150','v150v',2007,S2,{**MOT2,'bandes':[(0,'#3a3f46'),(1.0,'#1d2026'),(2.42,'#c9ced0'),(2.60,'#1d2026'),(3.78,'#2b2e33')],'panneaux':CAB2('#1d2026')},{**FEN2,'bandes':[(0,'#3a3f46'),(1.0,'#1d2026'),(2.42,'#c9ced0'),(2.60,'#1d2026'),(3.78,'#2b2e33')],'cporte':'#c9ced0'})
SM=dict(W=2.94,H=4.25,y0=.48,p=6.);BM=[(0,'#a9b0b4'),([(0,.50),(3,.55),(5,.92),(30,.92)],'#e9ebea'),(3.84,'#d3d7d9','#e9ebea',7.0)]
gv('tgvm','vtgvm',2026,SM,dict(nez=NEZ_M,Lw=2.6,pn=2.5,bandes=BM,pare=arrondi(2.62,3.62,.80,.60,.16),phares=((1.92,.66,.20,.075),),panto=-6.6,visage=((ovale(1.42,4.02,1.12,15,2.3),'#232a3d',.014,30),),panneaux=((-9.4,2.0,.95,3.60,'#d9dddf',.03,.010,.9),(.6,1.3,1.0,3.2,'#c9ced0',.05,.020),(.64,1.26,1.04,3.16,'#e9ebea',.05,.028),(.78,1.12,2.45,2.95,VIT,.1,.038),(3.55,4.10,2.55,3.20,'#232a3d',.26,.020,-.10)),toits=((-8.8,-3.6,.12,'#cfd4d6'),(-2.6,1.0,.10,'#cfd4d6'))),dict(bandes=BM,cporte='#a3203c',portes=((-7.0,1.05),),yporte=(.78,2.30),rangs=((1.14,1.80,1.45,dict(cadre='#2b3038',t=.09)),(2.78,3.42,1.45,dict(portes=0,g=-6.2,d=7.6,cadre='#2b3038',t=.09))),panneaux=((-6.2,-2.6,.95,3.60,'#d9dddf',.03,.008,.9),)),X=9.45)
SA=dict(W=2.96,H=3.80,y0=.48,p=6.);BA=[(0,'#3a3f46'),(.80,'#7b1626'),(1.50,'#7b1626'),(3.42,'#5c1420','#7b1626',6.6)]
gv('agv','vagv',2012,SA,dict(nez=dict(t=((0,1.30),(.22,1.72),(1.1,2.05),(2.6,2.62),(4.2,3.28),(5.6,3.66),(7.0,3.80)),b=NEZ_M['b']),Lw=2.5,pn=2.4,bandes=BA,pare=arrondi(2.52,3.30,.82,.62,.14),phares=((1.84,.70,.24,.075),),verre=1,visage=((ovale(1.55,3.60,1.10,13,2.4),'#1d2026',.014,26),),fond=(1.62,2.86,'#1d2026'),droite=7.6,rangs=((1.80,2.68,1.9),),portes=((1.0,1.0),),cporte='#b3b9bd',yporte=(.80,2.80),panneaux=((-9.4,3.2,1.42,1.50,'#c9a24a',.01,.016),(3.1,3.7,2.30,2.90,VIT,.12,.040,-.15)),panto=None),dict(bandes=BA,fond=(1.62,2.86,'#1d2026'),rangs=((1.80,2.68,1.9),),portes=((-6.4,1.0),),cporte='#b3b9bd',yporte=(.80,2.80),panneaux=((-8.7,8.7,1.42,1.50,'#c9a24a',.01,.016),),panto=5.0),X=9.45,Xv=8.75)
# ---- les TER : des rames toutes faites. xx = la tete (une seule cabine), xx_i et xx_j = les voitures du milieu
def ter(k,an,c,tete,inter=None,etage=None,X=9.5,Xi=8.0,art=1):
    mt(k,an,**{**dict(X=X,tete=1,souf=.17,emp=1.25,Lw=1.5,pn=3.2,bog=(X-3.6,)+((-X+3.0,) if not art else (-X+3.8,)),essuie=1,yporte=(c['y0']+.12,2.75),attelage=(.62,.42,.50)),**c,**tete})
    for n,d in(('_i',inter),('_j',etage)):
        if d is not None:mt(k+n,an,**{**dict(X=Xi,souf=.17,emp=1.25,bog=(-Xi-.17,) if art else (-Xi+3.0,Xi-3.0),yporte=(c['y0']+.12,2.75)),**{a:b for a,b in c.items() if a!='nez'},**d})
T1=dict(W=2.92,H=3.95,y0=.62,p=6.)
def nezt(H,l=2.2,y0=.62,k=1.):return dict(t=((0,1.15),(.08,1.55),(.35,1.95),(l*.42,2.75),(l*.72,3.42),(l,H-.12),(l*1.5,H)),b=((0,.62),(.15,.36),(1.5,.32),(1.9,y0)))
F1=((1.50,2.58,1.95),)
# AGC : nez bleu roi, caisse gris argent, bandeau noir
BG=[(0,'#8d959b'),(.86,'#d3d8da'),([(0,3.95),(1.9,3.95),(3.2,3.56),(30,3.56)],'#7d858b')];BLR='#2348a8'
ter('agc',2005,{**T1,'nez':nezt(3.95,2.3)},dict(bandes=[(0,'#8d959b'),([(0,.62),(2.0,.62),(3.2,.86),(30,.86)],'#d3d8da',BLR,1.25),(3.56,'#7d858b',BLR,2.2)],pente=.55,visage=(([(1.62,.82),(1.9,1.02),(2.8,1.0),(3.4,.80),(3.62,.5)],'#23282f',.022,14),),pare=arrondi(1.95,3.08,.94,.84,.14),afficheur=(3.18,3.46,.58),phares=((1.40,.92,.20,.10),),fond=(1.36,2.74,'#23282f'),droite=3.4,rangs=F1,portes=((-1.2,1.5),),cporte=BLR,panneaux=((7.2,8.0,1.75,2.55,VIT,.12,.036,-.12),),toits=((-7.5,-3.2,.22,'#8d959b'),(1.0,4.6,.22,'#8d959b')),panto=-1.6),
    dict(bandes=BG,fond=(1.36,2.74,'#23282f'),rangs=F1,portes=((0,1.5),),cporte=BLR,toits=((-5.5,-1.5,.22,'#8d959b'),(1.8,5.2,.22,'#8d959b'))),X=10.2,Xi=7.35)
# Regiolis : gris clair, vague bleue au-dessus des vitres
VAG=lambda a:[(0,2.2),(.8,2.55),(1.8,3.05+a),(3.4,3.02+a),(30,3.02+a)]
ter('regiolis',2014,{**T1,'H':4.10,'nez':dict(t=((0,1.10),(.08,1.45),(.45,1.80),(1.3,2.45),(2.5,3.35),(3.4,3.88),(4.6,4.10)),b=((0,.62),(.15,.34),(1.6,.32),(2.0,.62)))},dict(Lw=1.9,bandes=[(0,'#7d858b'),([(0,.55),(2,.6),(3.4,.86),(30,.86)],'#dfe3e5'),([(0,1.95),(.7,2.15),(1.6,2.85),(2.6,3.02),(30,3.02)],BLR),(3.62,'#aab1b5',BLR,3.0)],visage=(([(1.60,.55),(1.78,.84),(2.05,.98),(2.9,.94),(3.5,.80),(3.75,.5)],'#4b525c',.016,16),),pare=arrondi(1.95,3.38,.90,.74,.16),phares=((1.36,.96,.20,.13),),fond=(1.40,2.80,'#2b3038'),droite=4.75,rangs=((1.54,2.64,1.95),),portes=((-1.6,1.5),),cporte=BLR,panneaux=((6.05,6.65,1.0,2.85,SOM,.08,.02),(6.09,6.61,1.04,2.81,'#dfe3e5',.07,.028),(6.2,6.5,1.85,2.65,VIT,.08,.038)),toits=((-7.5,-1.5,.20,'#8d959b'),(.0,4.0,.20,'#8d959b')),attelage=(.56,.46,.52)),
    dict(bandes=[(0,'#7d858b'),(.86,'#dfe3e5'),(3.02,BLR),(3.62,'#aab1b5')],fond=(1.40,2.80,'#2b3038'),rangs=((1.54,2.64,1.95),),portes=((0,1.5),),cporte=BLR,panto=-3.4,toits=((-1.5,5.5,.20,'#8d959b'),)),X=10.4,Xi=7.65)
# Regio 2N : blanc, montants bleu ciel, masque sombre ; une voiture basse sur deux
R2=dict(W=3.0,H=4.32,y0=.50,p=6.);CIEL='#4aa0e6'
ter('regio2n',2013,{**R2,'nez':dict(t=((0,1.15),(.08,1.55),(.35,1.95),(1.0,2.75),(1.8,3.55),(2.7,4.08),(3.8,4.32)),b=((0,.60),(.15,.34),(1.5,.32),(1.9,.50)))},dict(bandes=[(0,'#8d959b'),([(0,.60),(2,.62),(3,.80),(30,.80)],'#f4f5f3'),(1.95,'#f4f5f3',CIEL,1.15),(3.86,'#6d747a',CIEL,2.4)],pente=.65,visage=(([(1.45,.35),(1.60,.72),(1.95,1.0),(2.9,1.04),(3.6,.92),(4.05,.62),(4.18,.3)],'#3a4048',.022,18),),pare=arrondi(2.12,3.32,.88,.82,.14),phares=((1.72,1.02,.22,.12),),rangs=((1.10,1.86,1.75),(2.72,3.40,1.75,dict(portes=0,g=-6.9,d=3.4))),fond=(2.60,3.52,'#2b3038'),droite=4.0,portes=((-6.4,1.5),),cporte=CIEL,yporte=(.62,2.45),panneaux=((-8.0,4.3,.98,1.98,'#2b3038',.1,.009),(5.9,6.5,1.9,2.8,VIT,.1,.036)),panto=-4.0,attelage=(.55,.44,.62)),
    dict(H=4.32,bandes=[(0,'#8d959b'),(.80,'#f4f5f3'),(3.86,'#6d747a')],rangs=((1.42,2.40,1.6),),fond=(1.28,2.54,'#2b3038'),portes=((-2.0,1.6),(2.0,1.6)),cporte=CIEL,yporte=(.62,2.50),panneaux=((-4.9,4.9,2.95,3.55,CIEL,.12,.012),)),
    dict(bandes=[(0,'#8d959b'),(.80,'#f4f5f3'),(3.86,'#6d747a')],rangs=((1.10,1.86,1.7),(2.72,3.40,1.7)),fond=(2.60,3.52,'#2b3038'),panneaux=((-5.1,5.1,.98,1.98,'#2b3038',.1,.009),)),X=8.2,Xi=5.3)
# TER 2N NG et TER 2N : joues bleues, facade grise, bas bleu
N2_=dict(W=2.82,H=4.30,y0=.72,p=6.)
def ter2(k,an,X,joue,gris,l,**q):
    b=[(0,'#7d858b'),(.92,joue),(1.06,gris,joue,l*.72),(3.84,'#8d959b',joue,l*1.2)]
    ter(k,an,{**N2_,'nez':dict(t=((0,1.25),(.08,1.70),(.35,2.10),(l*.45,2.95),(l*.8,3.75),(l*1.15,4.12),(l*1.7,4.30)),b=((0,.62),(.15,.36),(1.7,.34),(2.1,.72)))},dict(bandes=b,pente=.35,visage=(([(1.10,.62),(1.45,.80),(2.2,.80),(3.6,.72),(4.12,.52)],'#aab1b5',.022,16),),droite=4.95,pare=arrondi(2.28,3.18,.66,.60,.12),phares=((1.62,.98,.13,.13),),rangs=((1.16,1.86,1.55),(2.72,3.42,1.55,dict(portes=0,g=-X+4.0,d=X-4.8))),portes=((-X+2.9,1.35),(X-4.2,1.35)),cporte=gris,yporte=(.84,2.45),fond=None,panneaux=((-X+3.9,X-5.0,1.06,1.98,'#2b3038',.1,.009),(-X+3.9,X-4.6,2.62,3.52,'#2b3038',.12,.009),(X-2.75,X-2.25,1.9,2.75,VIT,.1,.036)),bog=(X-3.7,-X+3.4),panto=-X+2.4,grilles=((X-5.0,X-3.4,3.45,3.78,2),),attelage=(.62,.36,.5),**q),
        dict(bandes=b,rangs=((1.16,1.86,1.55),(2.72,3.42,1.55,dict(portes=0,g=-X+3.2,d=X-3.2))),portes=((-X+2.9,1.35),(X-2.9,1.35)),cporte=gris,yporte=(.84,2.45),panneaux=((-X+3.9,X-3.9,1.06,1.98,'#2b3038',.1,.009),(-X+3.1,X-3.1,2.62,3.52,'#2b3038',.12,.009))),X=X,Xi=X,art=0)
ter2('ter2nng',2004,13.1,'#3f55b8','#c3c9cd',2.0);ter2('ter2n',1998,12.7,'#1f3f95','#d3d8da',1.5);R.pop('ter2n_i')
# X 72500 et X 73500
B7=[(0,'#7d858b'),([(0,.62),(2,.62),(3,.95),(30,.95)],'#cfd4d6'),([(0,3.85),(1.8,3.85),(3.0,3.48),(30,3.48)],'#8d959b')]
ter('x72500',1997,{**T1,'H':3.85,'nez':nezt(3.85,2.4)},dict(bandes=[(0,'#7d858b'),([(0,.62),(2,.62),(3,.95),(30,.95)],'#cfd4d6','#1f3f95',1.25),(3.48,'#8d959b','#1f3f95',2.2)],pente=.5,visage=(([(1.72,.7),(1.9,.98),(3.0,.94),(3.42,.6)],'#23282f',.022,14),),pare=arrondi(1.95,3.02,.90,.80,.14),afficheur=(3.10,3.36,.5),phares=((1.42,.90,.18,.09),),fond=(1.40,2.62,'#23282f'),droite=3.4,rangs=((1.52,2.48,2.05),),portes=((-6.5,1.3),(2.2,1.3)),cporte='#1f3f95',panneaux=((10.2,10.95,1.75,2.5,VIT,.12,.036,-.12),(-12.8,8.6,1.02,1.16,'#1f3f95',.03,.012)),bog=(9.2,-9.6),coffres=((-6.8,6.4),),toits=((-10,-6,.2,'#8d959b'),(3,7,.2,'#8d959b'))),
    dict(bandes=B7,fond=(1.40,2.62,'#23282f'),rangs=((1.52,2.48,2.05),),portes=((-6.5,1.3),(6.5,1.3)),cporte='#1f3f95',panneaux=((-12.6,12.6,1.02,1.16,'#1f3f95',.03,.012),),coffres=((-6.8,6.8),)),X=13.0,Xi=12.8,art=0)
class Demi:
    """dessine chaque piece deux fois : devant, et retournee derriere"""
    def __init__(o,m):o.m=m
    def add(o,P,N,co,T):
        P=np.array(P,'f8');N=np.array(N,'f8')
        for s in(1,-1):o.m.add(P*[s,1,s],N*[s,1,s],co,T)
def deuxcab(m,nx,q):
    n=M();moderne(n,nx,{**q,'demi':1,'bog':(),'panto':None,'toits':()});P,N,C_,I=n.fin()
    for s in(1,-1):m.add(P*[s,1,s],N*[s,1,s],C_,I.tolist())
    for x in q['bog']:bogie(m,x,q.get('r',.46),nx,1.25)
    for x0,x1,h,co in q.get('toits',()):galet(m,x0,x1,q['H']-.06,q['H']+h,-q['W']*.31,q['W']*.31,h_(co),.14,4 if nx else 1)
    q.get('panto') is not None and panto(m,q['panto'],q['H']+.03,5.15-q['H'],nx)
R['x73500']=(deuxcab,dict(an=1999,X=14.0,tete=1,souf=0,Lw=1.4,pn=3.2,essuie=1,**{**T1,'H':3.80,'nez':nezt(3.80,1.9)},bandes=[(0,'#7d858b'),([(0,.62),(2,.62),(3,.95),(30,.95)],'#cfd4d6','#1f4fae',1.3),(3.44,'#8d959b','#1f4fae',2.0)],pente=.4,visage=(([(1.72,.7),(1.9,1.0),(3.0,.96),(3.42,.6)],'#23282f',.022,14),),pare=arrondi(1.95,3.02,.92,.82,.14),afficheur=(3.10,3.36,.5),phares=((1.42,.92,.18,.09),),fond=(1.40,2.62,'#23282f'),droite=3.2,rangs=((1.52,2.48,2.0),),portes=((5.4,1.4),),cporte='#1f4fae',yporte=(.74,2.75),panneaux=((11.35,12.0,1.75,2.5,VIT,.12,.036,-.12),(0,9.6,1.02,1.16,'#1f4fae',.03,.012)),bog=(9.9,-9.9),toits=((-9,-5,.2,'#8d959b'),(5,9,.2,'#8d959b')),attelage=(.62,.42,.50)))
# ---- les rames plus anciennes : leur dessin d'avant, une seule cabine en tete et de vraies voitures au milieu
def tete_v(m,nx,q):
    X=q['X'];rame(m,nx,{**q,'n':1,'sens':1});m.boite(-X-.17,-X+.02,q['y0']+.10,q['H']-.45,-.80,.80,(.20,.21,.24,0),0)
def mil_v(m,nx,q):
    X=q['X'];q={**q,'n':1,'jeu':.3};rn.caisse(m,nx,q,-X,X,False,False,0,1);[m.boite(*sorted((s*(X-.02),s*(X+.17))),q['y0']+.10,q['H']-.45,-.80,.80,(.20,.21,.24,0),0) for s in(-1,1)];q.get('plus2') and q['plus2'](m,nx,q)
def vieux(k,X,Xi=None,**c):
    q={**R[k][1],'X':X,**c};R[k]=(tete_v,q)
    if Xi:R[k+'_i']=(mil_v,{**q,'X':Xi})
vieux('z5100',12.65,12.6);vieux('rgp',12.85);vieux('x4630',10.35);vieux('etg',10.6,10.4);vieux('z2',12.4);vieux('z5600',12.6,12.3);vieux('dualis',6.6,5.2,bog=(.72,),portes=((.42,1.3),))
