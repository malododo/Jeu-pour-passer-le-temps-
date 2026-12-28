# arbres.py : dix-sept arbres. Le feuillage est fait de houppes bosselees, claires au soleil et sombres dessous ; les branches se voient. Meme taille que les arbres d'avant.
import numpy as np
from pieces import M
pi=np.pi;TR=(.45,.33,.24,0);TRC=(.62,.52,.42,0)
def tronc(m,pts,co=TR,n=7):
    """un tronc ou une branche : points (x, y, z, rayon) relies, un peu plus sombre en bas"""
    P=np.array(pts,'f8');k=len(P);D=np.gradient(P[:,:3],axis=0) if k>2 else np.repeat(P[1:,:3]-P[:1,:3],2,0);A=np.arange(n)*2*pi/n;R=[];N=[]
    for p,d in zip(P,D):
        d=d/np.linalg.norm(d);u=np.cross(d,(1,0,0) if abs(d[0])<.7 else (0,0,1));u/=np.linalg.norm(u);v=np.cross(d,u);o=np.outer(np.cos(A),u)+np.outer(np.sin(A),v);R.append(p[:3]+o*p[3]);N.append(o)
    m.add(np.vstack(R),np.vstack(N),co,[t for e in range(k-1) for i in range(n) for t in((e*n+i,e*n+(i+1)%n,(e+1)*n+(i+1)%n),(e*n+i,(e+1)*n+(i+1)%n,(e+1)*n+i))])
def norm_(P,I):
    N=np.zeros_like(P);g=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);[np.add.at(N,I[:,k],g) for k in range(3)];return N/np.maximum(1e-9,np.linalg.norm(N,axis=1))[:,None]
def nuance(P,co,y0,y1,s,bas=.62,haut=1.16):
    """sombre dessous, clair et un peu plus chaud au soleil"""
    t=np.clip((P[:,1]-y0)/(y1-y0),0,1)**.85;f=bas+(haut-bas)*t+.045*np.sin(P[:,0]*3.1+s)*np.sin(P[:,2]*2.7+s*2)*np.sin(P[:,1]*2.3+s);C=np.asarray(co[:3])*f[:,None];C[:,0]+=.035*t;C[:,2]-=.02*t;return np.c_[np.clip(C,0,1),np.zeros(len(P))]
def houppe(m,c,r,co,y,s=0,n=10,h=7,bosse=.045):
    """une boule de feuilles : c centre, r (x, y, z), y : bas et haut de tout l'arbre pour la lumiere"""
    r=np.array(r,'f8') if np.ndim(r) else np.array([r,r*.86,r]);P=[(0,-1,0)];
    for j in range(1,h):
        f=-pi/2+pi*j/h
        for i in range(n):a=2*pi*(i+.5*(j%2))/n;P.append((np.cos(f)*np.cos(a),np.sin(f),np.cos(f)*np.sin(a)))
    P.append((0,1,0));P=np.array(P);d=1+bosse*(np.sin(P[:,0]*2.6+s*1.7)*np.sin(P[:,2]*2.4+s)+.8*np.sin(P[:,1]*2.9+s*2.3+P[:,0]*1.6));k=len(P)-1
    I=[(0,1+(i+1)%n,1+i) for i in range(n)]
    for j in range(h-2):
        a,b=1+j*n,1+(j+1)*n
        for i in range(n):
            q=(i+1)%n
            if j%2==0:I+=[(a+i,a+q,b+i),(a+q,b+q,b+i)]      # les rangs sont decales d'une demi-maille
            else:I+=[(a+i,a+q,b+q),(a+i,b+q,b+i)]
    a=1+(h-2)*n;I+=[(k,a+i,a+(i+1)%n) for i in range(n)];I=np.array(I);Q=P*d[:,None]*r+c;g=np.cross(Q[I[:,1]]-Q[I[:,0]],Q[I[:,2]]-Q[I[:,0]]);u=(g*(Q[I].mean(1)-c)).sum(1)<0;I[u]=I[u][:,[0,2,1]];m.add(Q,norm_(Q,I),nuance(Q,co,y[0],y[1],s),I)
def etage(m,y,r,h,co,Y,s=0,n=10,cre=.80,tombe=.18):
    """un etage de sapin : une jupe en etoile dont le bord retombe, sombre dessous"""
    A=np.arange(n*2)*pi/n+s;R=r*np.where(np.arange(n*2)%2,cre,1.);P=np.array([(0,y+h,0)]+[(q*.45*np.cos(a),y+h*.46,q*.45*np.sin(a)) for a,q in zip(A,np.full(n*2,r))]+[(q*np.cos(a),y-(tombe*r if i%2==0 else 0),q*np.sin(a)) for i,(a,q) in enumerate(zip(A,R))]);k=n*2
    I=np.array([(0,1+(i+1)%k,1+i) for i in range(k)]+[t for i in range(k) for t in((1+i,1+(i+1)%k,1+k+(i+1)%k),(1+i,1+k+(i+1)%k,1+k+i))]);g=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);u=(g*(P[I].mean(1)-[0,y,0])).sum(1)<0;I[u]=I[u][:,[0,2,1]];C=nuance(P,co,Y[0],Y[1],s);C[1:1+k,:3]*=.93;C[1+k:,:3]*=1.05;m.add(P,norm_(P,I),np.clip(C,0,1),I)
    D=P[1+k:];m.add(np.r_[[(0,y+h*.10,0)],D],(0,-1,0),tuple(c*.48 for c in co[:3])+(0,),[(0,1+i,1+(i+1)%k) for i in range(k)])
def tacher(m,h,r,co,s,n=5):
    """les taches d'une ecorce"""
    g=np.random.default_rng(s)
    for _ in range(n):
        y=.3+g.random()*(h-.6);a=g.random()*6.28;w=.45+.5*g.random();e=.07+.10*g.random();q=[(r*1.03*np.cos(a+u),y+v,r*1.03*np.sin(a+u)) for u,v in((-w/2,0),(w/2,e*.3),(w/2,e),(-w/2,e*.8))];m.add(q,(np.cos(a),0,np.sin(a)),co,[[0,2,1],[0,3,2]])
def lobes(m,L,co,s,n=11,h=7,cs=None):
    y=(min(c[1]-(r if not np.ndim(r) else r[1])*.9 for c,r in L),max(c[1]+(r if not np.ndim(r) else r[1])*.9 for c,r in L));[houppe(m,np.array(c,'f8'),r,(cs or [co])[i%len(cs or [co])],y,s+i*1.9,n if i<1 else n-2,h if i<1 else h-1) for i,(c,r) in enumerate(L)]
V=dict(chene=(.38,.53,.23,0),tilleul=(.44,.62,.28,0),hetre=(.40,.58,.27,0),bouleau=(.56,.70,.34,0),erable=(.52,.66,.27,0),platane=(.45,.60,.31,0),sapin=(.21,.41,.27,0),epicea=(.18,.36,.25,0),sylvestre=(.31,.50,.33,0),meleze=(.47,.62,.31,0),olivier=(.52,.61,.45,0),vert=(.29,.43,.24,0),parasol=(.31,.50,.27,0),arbousier=(.35,.50,.25,0),peuplier=(.43,.61,.28,0),cypres=(.20,.37,.24,0),tremble=(.50,.65,.33,0))
def feu(m,k):
    if k==0:      # chene : large, tortueux, le tronc se divise
        tronc(m,[(0,-.3,0,.46),(0,.5,0,.34),(.06,1.9,0,.28)],TR,8);tronc(m,[(.06,1.8,0,.24),(1.1,3.1,.4,.13)],TR,5);tronc(m,[(.06,1.8,0,.24),(-1.0,3.2,-.4,.13)],TR,5);tronc(m,[(.06,1.8,0,.22),(.1,3.6,-.1,.14)],TR,5)
        lobes(m,[((0,5.0,0),(1.95,1.45,1.9)),((1.45,3.95,.5),(1.35,1.05,1.3)),((-1.45,4.05,-.4),(1.40,1.10,1.3)),((-.4,4.0,1.35),(1.2,.95,1.1)),((.4,4.2,-1.4),(1.2,1.0,1.1))],V['chene'],1.)
    elif k==1:    # tilleul : un bel oeuf haut
        tronc(m,[(0,-.3,0,.36),(0,.5,0,.26),(0,2.4,0,.20)],TR,8);lobes(m,[((0,4.2,0),(1.65,1.75,1.65)),((.1,5.7,.1),(1.15,1.20,1.15)),((.75,3.3,.55),(1.05,.90,1.0)),((-.75,3.4,-.5),(1.05,.95,1.0))],V['tilleul'],2.3)
    elif k==2:    # hetre : trois nuages empiles
        tronc(m,[(0,-.3,0,.42),(0,.4,0,.30),(.12,3.6,0,.18)],TRC,8);tronc(m,[(.1,2.2,0,.17),(-1.2,3.5,.3,.09)],TRC,5);lobes(m,[((.35,5.3,.1),(1.6,1.25,1.6)),((-.7,4.1,.5),(1.65,1.1,1.5)),((.9,3.7,-.6),(1.45,1.0,1.35)),((-.3,6.2,-.3),(1.0,.8,1.0))],V['hetre'],4.1)
    elif k==3:    # bouleau : blanc, fin, leger
        B=(.90,.89,.84,0);tronc(m,[(0,-.3,0,.20),(.05,2.6,0,.14),(-.05,5.2,.05,.06)],B,7);tacher(m,2.6,.185,(.22,.21,.20,0),3,8);tronc(m,[(.03,2.4,0,.09),(.85,3.7,.2,.04)],B,4)
        lobes(m,[((0,4.6,0),(1.15,1.35,1.15)),((.80,3.7,.25),(.85,.80,.80)),((-.70,3.8,-.3),(.85,.85,.80)),((0,5.95,.05),(.72,.85,.72)),((.05,3.1,.75),(.60,.50,.55))],V['bouleau'],.7,10,7)
    elif k==4:    # erable : rond, dore
        tronc(m,[(0,-.3,0,.36),(0,.4,0,.27),(0,3.2,0,.19)],TR,8);lobes(m,[((0,4.3,0),(2.0,1.65,2.0)),((1.15,3.6,.9),(1.05,.85,1.0)),((-1.2,3.5,.5),(1.05,.85,1.0)),((.1,3.5,-1.35),(1.05,.85,1.0)),((.2,5.5,.1),(1.2,.9,1.2))],V['erable'],5.5)
    else:         # platane : fut clair et tachete, houppe haute
        P=(.80,.74,.60,0);tronc(m,[(0,-.3,0,.42),(0,.5,0,.33),(.05,3.0,0,.27)],P,9);tacher(m,3.0,.315,(.56,.52,.38,0),8,9);tronc(m,[(.05,2.9,0,.20),(1.0,4.1,.3,.10)],P,5);tronc(m,[(.05,2.9,0,.20),(-.9,4.2,-.3,.10)],P,5)
        lobes(m,[((0,5.4,0),(1.75,1.35,1.75)),((1.2,4.6,.4),(1.25,.95,1.2)),((-1.15,4.7,-.4),(1.25,1.0,1.2)),((0,4.5,1.2),(1.0,.8,.95))],V['platane'],3.2)
def con(m,k):
    if k==0:      # sapin
        tronc(m,[(0,-.4,0,.30),(0,1.4,0,.22)],TR,7);[etage(m,y,r,h,V['sapin'],(.7,7.6),i*.31,9) for i,(y,r,h) in enumerate(((.95,2.10,2.3),(2.25,1.75,2.2),(3.5,1.38,2.0),(4.7,1.0,1.8),(5.8,.62,1.8)))]
    elif k==1:    # epicea : etroit et serre
        tronc(m,[(0,-.4,0,.26),(0,1.2,0,.19)],TR,7);[etage(m,.75+i*1.06,1.62-.24*i,1.75-.05*i,V['epicea'],(.5,8.3),i*.4,8,.84,.26) for i in range(6)]
    elif k==2:    # pin sylvestre : fut orange et nu, nuages plats
        O=(.74,.47,.30,0);tronc(m,[(0,-.4,0,.30),(.10,2.0,0,.23),(-.05,4.2,.05,.17),(.15,5.8,0,.10)],O,8);tronc(m,[(0,3.6,.03,.12),(1.2,4.5,.3,.06)],O,5);tronc(m,[(-.05,4.1,.05,.12),(-1.1,5.0,-.3,.06)],O,5)
        lobes(m,[((.15,6.3,0),(1.45,.80,1.40)),((1.25,4.9,.3),(1.10,.58,1.0)),((-1.15,5.4,-.35),(1.15,.62,1.05)),((.05,5.5,1.0),(.9,.5,.8))],V['sylvestre'],2.9)
    else:         # meleze : clair, ajoure
        tronc(m,[(0,-.4,0,.24),(0,7.2,0,.04)],TR,6);[etage(m,1.5+i*1.25,1.55-.27*i,1.15,V['meleze'],(1.1,7.8),i*.55,7,.62,.10) for i in range(5)]
def bas(m,k):
    if k==0:      # olivier : tronc noue, feuillage argente
        T=(.55,.49,.42,0);tronc(m,[(0,-.3,0,.50),(.12,.5,.05,.34),(-.08,1.3,0,.28)],T,8);tronc(m,[(-.08,1.2,0,.22),(.9,2.1,.3,.11)],T,5);tronc(m,[(-.08,1.2,0,.22),(-.95,2.2,-.2,.11)],T,5)
        lobes(m,[((.0,3.3,0),(1.35,.95,1.3)),((1.1,2.7,.35),(1.05,.72,.95)),((-1.15,2.8,-.25),(1.10,.75,1.0)),((-.1,2.6,1.0),(.85,.6,.8))],V['olivier'],1.4,cs=[V['olivier'],(.57,.65,.50,0)])
    elif k==1:    # chene vert : un dome sombre et serre
        tronc(m,[(0,-.4,0,.38),(0,1.9,0,.24)],TR,7);lobes(m,[((0,3.4,0),(2.1,1.45,2.05)),((1.2,2.6,.6),(1.25,.85,1.15)),((-1.2,2.7,-.5),(1.3,.9,1.2)),((.3,4.3,-.3),(1.3,.8,1.25))],V['vert'],3.7)
    elif k==2:    # pin parasol
        O=(.60,.43,.31,0);tronc(m,[(0,-.4,0,.30),(.15,1.8,0,.22),(0,3.9,0,.17)],O,8);[tronc(m,[(0,3.6,0,.12),(1.3*np.cos(a),4.55,1.3*np.sin(a),.05)],O,4) for a in(.3,2.4,4.5)];lobes(m,[((0,5.05,0),(2.55,.78,2.45)),((.7,5.45,.4),(1.5,.62,1.4)),((-.9,5.3,-.5),(1.35,.60,1.3))],V['parasol'],.9,13,6)
    else:         # arbousier : petit, a fruits rouges
        tronc(m,[(0,-.3,0,.24),(.1,1.9,0,.13)],(.62,.36,.26,0),7);lobes(m,[((0,2.6,0),(1.35,1.15,1.3)),((.75,2.0,.5),(.85,.70,.8)),((-.75,2.1,-.4),(.85,.72,.8))],V['arbousier'],2.);g=np.random.default_rng(4)
        for _ in range(12):a=g.random()*6.28;f=-.4+1.3*g.random();c=np.array([1.33*np.cos(f)*np.cos(a),2.6+1.13*np.sin(f),1.28*np.cos(f)*np.sin(a)]);houppe(m,c,(.10,.10,.10),[(.86,.27,.18,0),(.95,.62,.20,0)][_%2],(0,3),0,5,4,0)
def fus(m,k):
    if k==0:tronc(m,[(0,-.4,0,.28),(0,1.6,0,.19)],TR,7);lobes(m,[((0,4.6,0),(.98,3.35,.95)),((.30,3.0,.2),(.72,1.6,.70)),((-.28,3.4,-.2),(.72,1.8,.70))],V['peuplier'],1.1,10,10)
    elif k==1:tronc(m,[(0,-.4,0,.18),(0,.9,0,.13)],TR,6);lobes(m,[((0,3.9,0),(.68,3.35,.68)),((.10,2.4,.08),(.60,1.7,.58))],V['cypres'],2.6,9,9)
    else:tronc(m,[(0,-.4,0,.24),(0,3.0,0,.15)],(.78,.77,.70,0),7);tacher(m,1.9,.225,(.40,.38,.34,0),5,5);lobes(m,[((0,4.3,0),(1.12,2.1,1.1)),((.2,6.0,.1),(.82,1.5,.80)),((-.3,3.2,.3),(.85,1.0,.80))],V['tremble'],3.3,9,7)
# de loin : une ou deux boules, avec la meme lumiere
def loin(n,m):
    e,k=n[2:5],int(n[5:]);
    if e=='con' and k!=2:Y=(.7,7.8);c=V[('sapin','epicea','','meleze')[k]];w=(2.0,1.6,0,1.5)[k];tronc(m,[(0,-.4,0,.22),(0,1.3,0,.2)],TR,4);[etage(m,y,r*w,h,c,Y,i*.5,4,.9,.1) for i,(y,r,h) in enumerate(((.9,1.,3.4),(3.6,.62,4.0)))];return
    f={'feu':[((0,4.4,0),(2.3,1.95,2.25),'chene'),((0,4.4,0),(1.7,2.3,1.7),'tilleul'),((0,4.7,0),(2.0,2.0,1.95),'hetre'),((0,4.5,0),(1.25,2.1,1.2),'bouleau'),((0,4.4,0),(2.2,1.9,2.2),'erable'),((0,5.1,0),(2.1,1.6,2.0),'platane')],'con':[0,0,((0,5.6,0),(1.7,1.3,1.6),'sylvestre')],'bas':[((0,2.9,0),(1.8,1.2,1.6),'olivier'),((0,3.3,0),(2.2,1.6,2.1),'vert'),((0,5.1,0),(2.5,.95,2.4),'parasol'),((0,2.4,0),(1.4,1.25,1.35),'arbousier')],'fus':[((0,4.6,0),(1.0,3.5,1.0),'peuplier'),((0,3.8,0),(.70,3.5,.70),'cypres'),((0,4.7,0),(1.15,2.8,1.1),'tremble')]}[e][k]
    c,r,v=f;tronc(m,[(0,-.4,0,.24),(0,c[1],0,.16)],(.88,.87,.82,0) if v=='bouleau' else TR,4);houppe(m,np.array(c,'f8'),r,V[v],(c[1]-r[1],c[1]+r[1]),k,7,5,.03)
def commun(m,e):
    """la forme de loin de toute une famille : le jeu l'etire et la teinte selon l'espece (jeu/arbres.gd)"""
    if e==1:loin('t_con0',m);return
    c,r,v=[((0,4.5,0),(2.0,1.9,2.0),'hetre'),0,((0,3.2,0),(2.0,1.4,1.9),'vert'),((0,4.6,0),(1.0,3.5,1.0),'peuplier')][e];tronc(m,[(0,-.4,0,.26),(0,c[1],0,.16)],TR,4);houppe(m,np.array(c,'f8'),r,V[v],(c[1]-r[1],c[1]+r[1]),e,7,5,.03)
def pose(f,e,m,avant=None):
    """le meme arbre, a une autre taille"""
    if avant:avant(m)
    b=M();f(b);P,N,C,I=b.fin();m.add(P*e,N,C,I)
F=[('t_%s%d'%(n,k),(lambda f,k:lambda m:f(m,k))(f,k),None,None) for n,f,q in(('feu',feu,6),('con',con,4),('bas',bas,4),('fus',fus,3)) for k in range(q)]
F+=[('t_loin%d'%e,(lambda e:lambda m:commun(m,e))(e),None,None) for e in range(4)]
