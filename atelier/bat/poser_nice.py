# poser_nice.py source base sortie : fabrique chaque immeuble de Nice (un modele par batiment), le mobilier, et met a jour les fichiers du jeu
import numpy as np,cv2,json,sys,os,zlib,subprocess,struct
D=__file__.rsplit('/',1)[0];sys.path.insert(0,D);from geo import *;import nice,mobilier as mo,lieux_nice as ln;from pieces import M
from multiprocessing import Pool
S,B,O=sys.argv[1:4];G=np.load(S+'/nice_grille.npz');BAT=json.load(open(S+'/nice_bat.json'));RUES=json.load(open(S+'/nice_rues.json'));PARCS=json.load(open(S+'/nice_parcs.json'));SO=np.load(S+'/nice_sol.npz');E=1.1;LX=json.load(open(S+'/nice_lieux.json'));X0,Z0,K=23440,18080,2;rng=np.random.default_rng(1902)
occ=G['occ'];hh=G['hh'];H_,W_=occ.shape;PAI,PR,COL,BOR=G['PAI'],Ligne(G['PR']),G['COL'],G['BOR'];pai=Ligne(PAI)
def sols(P):
    np.array(P,'<f4').tofile('/tmp/p.bin');subprocess.run(['/tmp/hauteurs',S,'/tmp/p.bin','/tmp/h.bin'],check=True,stderr=subprocess.DEVNULL);return np.fromfile('/tmp/h.bin','<f4').reshape(-1,3)
def occu(x,z):i,j=int((x-X0)*K),int((z-Z0)*K);return 0<=i<W_ and 0<=j<H_ and occ[j,i]
def oct(n):
    n=n.astype('f8');n/=np.maximum(1e-6,np.abs(n).sum(1))[:,None];a=n[:,0].copy();b=n[:,1].copy();m=n[:,2]<0;a[m]=(1-np.abs(n[m,1]))*np.where(n[m,0]>=0,1,-1);b[m]=(1-np.abs(n[m,0]))*np.where(n[m,1]>=0,1,-1);return np.stack([np.round((a*.5+.5)*65535),np.round((b*.5+.5)*65535)],1).astype('<u2')
def souder(P,N,C,I):
    """points identiques reunis, positions au 1/256 m"""
    q=np.c_[np.round(P*256),np.round(N*60),np.round(C*255)].astype('i4');u,i,r=np.unique(q,axis=0,return_index=True,return_inverse=True);r=r.reshape(-1);o=np.argsort(i);inv=np.empty(len(o),int);inv[o]=np.arange(len(o));i=i[o];I=inv[r[I]];I=I[(I[:,0]!=I[:,1])&(I[:,1]!=I[:,2])&(I[:,0]!=I[:,2])];return np.round(P[i]*256)/256,N[i],C[i],I
def range_(P,N,C,I):
    P,N,C,I=souder(P,N,C,I);assert len(P)<65536,len(P)
    # le jeu veut le sens horaire
    g=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);d=(g*N[I].sum(1)).sum(1)>0;I[d]=I[d][:,[0,2,1]]
    r=P.astype('<f4').tobytes()+oct(N).tobytes()+np.round(np.clip(C,0,1)*255).astype('u1').tobytes()+I.astype('<u2').tobytes();return zlib.compress(r,9),[len(r),len(P),int(I.size),*[float(v) for v in P.min(0)],*[float(v) for v in P.max(0)]]
def un(a):
    b,ang=a;st='villa' if b[0]=='villa' else b[0];o=[]
    for n in(0,1):o.append(range_(*nice.batir(st,b[5],b[6],b[7],b[11],n,b[0]=='villa',ang,b[-1])))
    return o,dict(nice.TOIT)
def leger(g):
    """vu de loin : on enleve les petites pieces (ferronneries, moulures, lattes)"""
    P,N,C,I=g;pa=np.arange(len(P))
    while True:
        m=pa[I].min(1);q=pa.copy();np.minimum.at(q,I.ravel(),np.repeat(m,3));q=q[q]
        if (q==pa).all():break
        pa=q
    lo=np.full((len(P),3),1e9);hi=np.full((len(P),3),-1e9);np.minimum.at(lo,pa,P);np.maximum.at(hi,pa,P);d=np.sort(np.clip(hi-lo,0,None),1);ok=((d[:,2]>.95)&(d[:,1]>.16))[pa];I=I[ok[I[:,0]]];u,inv=np.unique(I,return_inverse=True);return P[u],N[u],C[u],inv.reshape(-1,3)
def lieu(k):
    ln.FIN[0]=True;g,a0,a1=ln.LIEU[k]();P,N,C,I=g.fin() if not isinstance(g,tuple) else g;C=C.copy();C[C[:,3]>.5]=(.97,.92,.80,0);C[:,3]=0;return k,a0,a1,[range_(P,N,C,I),range_(*leger((P,N,C,I)))]
# un immeuble dont un cote donne sur la rue a des fenetres de ce cote : le cote droit seul est dessine, on retourne au besoin
def coin(b):
    n=np.array([-np.sin(b[4]),-np.cos(b[4])]);d=np.array([np.cos(b[4]),-np.sin(b[4])]);p=np.array(b[2:4])+d*(b[5]/2+2.2);return not occu(*p) or G['libre'][int((p[1]-Z0)*K),int((p[0]-X0)*K)]>0
A=[bool(coin(b)) for b in BAT]
def aire(P):x,y=np.array(P).T;return .5*np.sum(x*np.roll(y,-1)-np.roll(x,-1)*y)
def doux_(P):
    for _ in range(2):Q=[];[Q.extend([P[i]*.75+P[i+1]*.25,P[i]*.25+P[i+1]*.75]) for i in range(len(P)-1)];P=np.array(Q+[Q[0]])
    return P
def ruban(m,cx,cz,X0_,Y0_,X1_,Y1_,co):
    p=lambda X,Y,k:(X[k][0]-cx,Y[k],X[k][1]-cz)
    for k in range(3):m.quad(p(X0_,Y0_,k),p(X1_,Y1_,k),p(X1_,Y1_,k+1),p(X0_,Y0_,k+1),(*co,0),(0,1,0))
    bo=tuple(c*.86 for c in co)
    for k,s in((0,-1),(3,1)):a,b=p(X0_,Y0_,k),p(X1_,Y1_,k);m.quad(a,b,(b[0],b[1]-.3,b[2]),(a[0],a[1]-.3,a[2]),(*bo,0))
if __name__=='__main__':
    with Pool(2) as p:R=p.map(un,list(zip(BAT,A)),chunksize=16);LI=p.map(lieu,list(ln.LIEU),chunksize=1)
    J=json.load(open(B+'/modeles.json'));tab=J['tab'];leg=J['leger'];leg+=[0]*(len(tab)-len(leg));off=0;F=open(O+'/immeubles.mp4','wb');ids=[]
    def ecrit(o):
        global off
        i=len(tab)
        for k,(z,q) in enumerate(o):F.write(z);tab.append([off,len(z),*q,'immeubles.mp4']);off+=len(z)
        leg.extend([0]*(len(tab)-len(leg)));leg[i]=i+1;return i
    ML=[];PL=[]
    for b,(o,t) in zip(BAT,R):
        i=ecrit(o);x,z,a,w,l,h=b[2:8];r=[i,x,z,a,1,1,w,l,h,0,0,*b[8:11],*t['c'],t['k'],t['pe'],0];ML.append(r);PL.append(r)
    tri=[np.mean([o[k][1][2]/3 for o,_ in R]) for k in(0,1)];print('immeubles',len(BAT),'triangles',tri,'Mo',off/1e6)
    # ------------------------------------------------ mobilier
    ln.FIN[0]=True;ob=[];pts=[]
    def met(f,x,z,*a,dy=0,mini=None,leger=True):ob.append((f,x,z,a,dy,mini,leger));pts.append((x,z))
    def ligne(L,ec,pas,dep=6):
        u=dep
        while u<L.length-dep:p=np.array(L.interpolate(u));t=L.sens(u);n=np.array([-t[1],t[0]]);yield p+n*ec,n*np.sign(ec),t;u+=pas
    AR=('Avenue Jean-Médecin','Boulevard Victor-Hugo','Avenue Thiers','Boulevard Gambetta','Quai Saint-Jean-Baptiste','Boulevard Jean-Jaurès','Boulevard de la République')
    for n_,w,s,rg,po,Q in RUES:
        if po:continue
        L=Ligne(Q)
        if w>5:
            for c in(1,-1):
                for p,n,t in ligne(L,c*(w+.5),30,8 if c>0 else 20):met(mo.lampadaire,*p,float(np.arctan2(-n[1],-n[0])),mini=.2)
                if n_ in AR:
                    for p,n,t in ligne(L,c*(w+.75),15,14):met(mo.arbre_ville,*p,.62,rng,0,mini=.25)
        elif w>3:
            for p,n,t in ligne(L,w+.4,32,12):met(mo.lampadaire,*p,float(np.arctan2(-n[1],-n[0])),mini=.2)
    # la Promenade : deux rangs de palmiers, bancs bleus, puis la plage et ses parasols
    for e,pas,d in((9.6,14,4),(16.5,14,11)):
        for p,n,t in ligne(PR,e,pas,d):
            if 23700<p[0]<24180 and abs(p[0]-24000)>26:met(mo.palmier,*p,1,rng,mini=1.5)
    for p,n,t in ligne(PR,13,22,9):
        if 23700<p[0]<24180 and abs(p[0]-24000)>26:met(mo.banc,*p,float(np.arctan2(n[0],n[1])),mini=1.5,leger=False)
    k=0
    for rang in(0,1,2):
        for p,n,t in ligne(PR,0,4.6,3+rang):
            if not 23710<p[0]<24170 or abs(p[0]-24000)<24 or int(p[0]/46)%4==0:continue
            # la plage descend : on cherche ou elle est a la bonne hauteur
            for d in np.arange(18,60,1.):
                q=p+n*d;i,j=int((q[0]-X0)*K),int((q[1]-Z0)*K)
                if n[1]>0 and hh[j,i]<[1.75,1.35,.95][rang]:met(mo.parasol,*q,int(p[0]/46)%6,dy=-.1);met(mo.transat,q[0]+1.1,q[1]+.4,float(np.arctan2(n[0],n[1])),int(p[0]/46)%6,leger=False);break
    # les parcs dessines : allees, bassin, massifs, haies, bancs, jeux
    RB=[]          # rubans : allees posees sur le sol
    def seme(P,n,ec,f,garde=lambda x,z:True):
        x0,z0=np.min(P,0);x1,z1=np.max(P,0);L=[]
        for _ in range(n*14):
            x,z=x0+(x1-x0)*rng.random(),z0+(z1-z0)*rng.random()
            if len(L)>=n:break
            if dedans(P,[x],[z])[0] and garde(x,z) and all((x-a)**2+(z-b)**2>ec*ec for a,b in L):L.append((x,z));f(x,z,len(L))
    JA=G['JARDIN'];SOL_AL=(.93,.84,.66)
    for ip,(nm,P_) in enumerate([tuple(q) for q in PARCS]+[('Jardin Albert-Ier',JA)]):
        P_=np.array(P_,'f8');c=P_.mean(0);n_=len(P_);grand=nm.startswith('Jardin Albert');r0=min(np.hypot(*(P_-c).T))
        kio=grand;rb=min(3.4,r0*.16) if not kio else 0;tour=6.4 if kio else rb+2.6
        if kio:c=np.array([23958.,18926.])
        AL=[[np.array(p),c+(np.array(p)-c)/np.hypot(*(np.array(p)-c))*tour] for p in P_]+[[(P_[i]+P_[(i+1)%n_])/2,None] for i in range(n_)][::2]
        for q in AL:
            if q[1] is None:q[1]=c+(q[0]-c)/np.hypot(*(q[0]-c))*tour
            RB.append((np.array(q),1.35,SOL_AL))
        K_=np.array([c+(tour+.2)*np.array([np.cos(a),np.sin(a)]) for a in np.linspace(0,2*np.pi,25)]);RB.append((K_,1.6,SOL_AL))
        # allee qui fait le tour, a mi-distance
        T_=np.vstack([c+(P_-c)*.62,(c+(P_-c)*.62)[:1]]);T_=doux_(T_);RB.append((T_,1.1,SOL_AL));gt=Ligne(T_)
        libre=lambda x,z,d=1.6:all(Ligne(q[0]).distance((x,z))>q[1]+d for q in RB[-(len(AL)+2):]) and np.hypot(x-c[0],z-c[1])>tour+2+d
        if not kio:met(mo.bassin,*c,rb,mini=1)
        for i in range(8):
            a=i*np.pi/4+.39;q=c+(tour+2.9)*np.array([np.cos(a),np.sin(a)])
            if i%2:met(mo.banc,*q,float(np.arctan2(c[0]-q[0],c[1]-q[1])),mini=1,leger=False)
            else:met(mo.massif,*q,1.05,i+ip,mini=1)
        for i in range(n_):          # la bordure : haie basse, grille aux grands parcs, ouverte devant chaque allee
            A_,B_=P_[i],P_[(i+1)%n_];l=np.hypot(*(B_-A_));u=(B_-A_)/l;k=max(1,int((l-4)//2.25))
            for j in range(k):
                q=A_+u*(l/2+(j-(k-1)/2)*2.25)
                if all(Ligne(w[0]).distance(q)>w[1]+1.1 for w in RB[-(len(AL)+2):]):met(mo.grille if ip%2==0 and not grand else mo.haie,*q,float(np.arctan2(-u[1],u[0])),mini=.6)
        if not grand and r0>17:      # le coin des enfants
            for f_,a in((mo.toboggan,.55),(mo.balancoire,.55+np.pi)):
                for r in(.80,.74,.86,.4):
                    for da in(0,.3,-.3,.6,-.6):
                        q=c+np.array([np.cos(a+da),np.sin(a+da)])*r*r0
                        if libre(*q,1.2) and dedans(P_,[q[0]],[q[1]])[0]:break
                    else:continue
                    met(f_,*q,a,mini=1);break
        if grand:met(mo.manege,23941,18948,mini=1);met(mo.journaux,23975,18897,.6,mini=1)
        inte=c+(P_-c)*.93;nb=int(abs(aire(P_))/62)
        ar=[mo.palmier,mo.arbre,mo.arbre] if grand else [mo.arbre]
        seme(inte,nb,5.6,lambda x,z,i:(met(mo.palmier,x,z,1.0,rng,mini=1) if ar[i%len(ar)] is mo.palmier else met(mo.arbre,x,z,.72+.3*rng.random(),rng,[0,0,3,0,2][i%5],mini=1)),lambda x,z:libre(x,z,.9) and not(grand and np.hypot(x-23941,z-18948)<7))
        seme(inte,nb//2,3.4,lambda x,z,i:met(mo.massif,x,z,1.3,i,mini=1),lambda x,z:libre(x,z,1.5) and all(np.hypot(x-q[0],z-q[1])>2.6 for q in pts[-nb-60:]))
        for i,u in enumerate(np.arange(6,gt.length-4,13)):
            q=np.array(gt.interpolate(u));s=gt.sens(u);n=np.array([-s[1],s[0]])*(1 if i%2 else -1);met(mo.lampadaire if i%3==0 else mo.banc,*(q+n*1.75),float(np.arctan2(-n[0],-n[1])) if i%3 else 0.,mini=1,leger=i%3==0)
    # colonnes a affiches et kiosques a journaux sur les trottoirs des avenues
    kj=0
    for n_,w,s,rg,po,Q in RUES:
        if n_ in AR and not po and len(Q)>1:
            L=Ligne(Q)
            if L.length>40:
                for p,n,t in ligne(L,(w+1.0)*(1 if kj%2 else -1),1e9,L.length*.45):kj+=1;met(mo.morris if kj%3 else mo.journaux,*p,*(() if kj%3 else (float(np.arctan2(n[0],n[1])),)),mini=.1)
    # terrasses devant les cafes et les restaurants
    nt=0
    for b in BAT:
        if b[-1] in('café','restaurant','brasserie','glacier','socca','pâtisserie','hôtel') and b[1]!='Promenade':
            n=np.array([-np.sin(b[4]),-np.cos(b[4])])*-1;d=np.array([np.cos(b[4]),-np.sin(b[4])]);f=1
            for i,u in enumerate(np.arange(-b[5]/2+1.4,b[5]/2-1.2,2.5)):
                if i>3:break
                q=np.array(b[2:4])+np.array([np.sin(b[4]),np.cos(b[4])])*(b[6]/2+1.45)+d*u;met(mo.terrasse_cafe,*q,int(b[11])%6,rng,mini=-.2,leger=False);nt+=1
    print('tables de terrasse',nt)
    bord=np.array([(23960,18990),(24330,18290),(24370,18330),(24050,18990)]);riv=lambda x,z:17<pai.distance((x,z))<34 and not any(np.hypot(x-c[0],z-c[1])<9 for c in((24046,18812),(24080,18750),(24116,18690),(24158,18616),(24220,18518),(24258,18452),(24322,18340),(24030,18872)))
    seme(bord,60,8,lambda x,z,i:met(mo.arbre,x,z,.85,rng,[0,0,3,1][i%4],mini=1.6),riv);seme(bord,40,7,lambda x,z,i:met(mo.massif,x,z,1.5,i,mini=1.6),riv);seme(bord,34,9,lambda x,z,i:met(mo.palmier,x,z,.9,rng,mini=1.6),riv)
    for c,r,n in(((23990,18828),24,9),((24188,18612),23,8),((24362,18699),14,5)):
        for i in range(n):a=i*2*np.pi/n+.3;met(mo.terrasse_cafe,c[0]+r*.86*np.cos(a),c[1]+r*.86*np.sin(a),i,rng,mini=1.2,leger=False)
        for i in range(n):a=i*2*np.pi/n;met(mo.arbre if c[0]>24100 else mo.palmier,c[0]+r*.62*np.cos(a),c[1]+r*.62*np.sin(a),*((.8,rng,3) if c[0]>24100 else (.85,rng)),mini=1.6)
    k=0
    for z in(18917.5,18924.5):
        for x in np.arange(24071,24150,4.4):
            if abs(x-24107)<5:continue
            met(mo.etal,x,z,0 if z>18920 else np.pi,k,rng,mini=1);k+=1
    for i,x in enumerate(np.arange(24072,24150,5)):
        if abs(x-24107)>5:met(mo.terrasse_cafe,x,18930.3,i,rng,mini=.8,leger=False)
    # cours pavees : un arbre dans son rond de terre, des massifs, un banc
    lib=cv2.distanceTransform((occ==0).astype('u1'),cv2.DIST_L2,5)/K;urb=cv2.blur((G['libre']==0).astype('f4')*(occ>0),(121,121))
    jj,ii=np.where((lib>2.4)&(urb>.13)&~cv2.dilate(SO['parc'].astype('u1'),np.ones((5,5))).astype(bool)&~SO['berge']);o=rng.permutation(len(jj));L=[]
    pris=np.zeros(occ.shape,'u1')
    for q in o:
        if len(L)>=1500:break
        if pris[jj[q],ii[q]]:continue
        x,z=X0+ii[q]/K,Z0+jj[q]/K;r=len(L)%7;cv2.circle(pris,(int(ii[q]),int(jj[q])),int((5.2 if r<5 else 3.4)*K),1,-1);L.append(1)
        if r<5:met(mo.arbre_ville if not SO['vert'][jj[q],ii[q]] else mo.arbre,x,z,min(1,.45+lib[jj[q],ii[q]]*.12),rng,[0,0,3,1,2][r] if lib[jj[q],ii[q]]>3.5 else 3,mini=1.2)
        elif r==5:met(mo.massif,x,z,1.4,len(L),mini=1.2)
        else:met(mo.banc,x,z,rng.random()*6,mini=1.2,leger=False)
    # les deux collines
    for c,n in((COL,170),(BOR,150)):
        P=np.array([(c[0]+c[2]*1.05*np.cos(a),c[1]+c[3]*1.05*np.sin(a)) for a in np.linspace(0,2*np.pi,24)[:-1]]);bl=[(q[1],q[2]) for q in LX if q[0] in('cimetiere','bellanda')]
        seme(P,n,5.4,lambda x,z,i:met(mo.arbre,x,z,.8+.5*rng.random(),rng,[2,2,1,0][i%4],mini=1.8),lambda x,z:all(np.hypot(x-a,z-b)>19 for a,b in bl) and not (occu(x,z) and G['libre'][int((z-Z0)*K),int((x-X0)*K)]==0 and c is BOR))
    HP=sols(pts);cel={};nb=0
    # les allees : trois hauteurs par point, un ruban a peine au-dessus du sol
    for L_,w,co in RB:
        g=Ligne(L_);U=np.linspace(0,g.length,max(2,int(g.length/1.6)+1));Q=np.array([g.interpolate(u) for u in U]);S_=np.array([g.sens(min(g.length-.01,max(.01,u))) for u in U]);N_=np.c_[-S_[:,1],S_[:,0]];W=np.array([-w,-w*.33,w*.33,w]);X=Q[:,None]+N_[:,None]*W[None,:,None];Y=sols(X.reshape(-1,2))[:,0].reshape(-1,4)+.075
        for i in range(len(U)-1):cel.setdefault((int(Q[i,0]//64),int(Q[i,1]//64)),[]).append(('ruban',Q[i,0],Q[i,1],(X[i],Y[i],X[i+1],Y[i+1],co),0,True))
    for (f,x,z,a,dy,mini,lg),(y,dc,dt) in zip(ob,HP):
        if mini is not None and (dc<mini or (mini>1 and dt<mini-1)):continue
        if y<.3:continue
        nb+=1;cel.setdefault((int(x//64),int(z//64)),[]).append((f,x,z,a,y+dy,lg))
    for i,(x0,sg) in enumerate(((24306,1),(24420,-1))):
        for k,z in enumerate(np.arange(18728,18950,4.2)):
            if rng.random()<.86:cel.setdefault((int(x0//64),int(z//64)),[]).append((None,x0,z,(rng.random()*.14-.07+(np.pi if sg<0 else 0),int(rng.integers(5))),0,True));nb+=1
    tn=[]
    for (i,j),L in cel.items():
        cx,cz=i*64+32,j*64+32;paq=[[]]
        for q in L:
            if len(paq[-1])>=130:paq.append([])
            paq[-1].append(q)
        for L_ in paq:
            if all(q[0] is mo.arbre for q in L_):continue
            o=[]
            for niv in(0,1):
                m=M();r2=np.random.default_rng(i*1000+j)
                for f,x,z,a,y,lg in L_:
                    if niv and not lg:continue
                    if f is mo.arbre:continue            # les arbres sont ceux du jeu, visibles a toutes les distances
                    if f is mo.arbre_ville:f,a=mo.fosse,(.75,)
                    a=[r2 if isinstance(v,np.random.Generator) else v for v in a]
                    if f=='ruban':ruban(m,cx,cz,*a)
                    elif f is None:mo.barque(m,x-cx,z-cz,a[0],a[1],r2)
                    elif f in(mo.lampadaire,mo.palmier,mo.arbre,mo.arbre_ville):f(m,x-cx,y,z-cz,*a,niv=niv)
                    else:f(m,x-cx,y,z-cz,*a)
                o.append(range_(*m.fin()) if m.P else o[0]);tn.append(o[-1][1][2]/3)
            PL.append([ecrit(o),cx,cz,0,1,1,1,1,3,0,0,1,1,1,.8,.6,.5,0,0,0])
    ecrit_l={k:ecrit(o) for k,_,_,o in LI};print('lieux',{k:(o[0][1][2]//3,o[1][1][2]//3) for k,_,_,o in LI})
    F.close();print('mobilier',nb,'objets,',len(cel),'carres, triangles',np.mean(tn[0::2]),np.mean(tn[1::2]),'max',max(tn),'Mo en tout',off/1e6)
    # ------------------------------------------------ fichiers du jeu
    ZR=G['ZR'];ZR=np.vstack([ZR[:4],[(24570,19060),(24640,18940),(24640,18700)],ZR[8:]]);dz=lambda q:dedans(ZR,q[:,1],q[:,2])
    m=np.fromfile(S+'/../src/maisons.bin' if os.path.exists(S+'/../src/maisons.bin') else S+'/maisons.bin','<f4').reshape(-1,20);d=dz(m);
    # les vieilles maisons des anciennes rues retirees, au nord, partent aussi
    d|=dedans([(23470,18060),(23800,18060),(23800,18216),(23470,18216)],m[:,1],m[:,2])|dedans([(24100,18170),(24320,18170),(24340,18300),(24100,18300)],m[:,1],m[:,2])
    np.vstack([m[~d],np.array(ML)]).astype('<f4').tofile(S+'/maisons.bin');print('anciennes maisons retirees',d.sum())
    p=np.fromfile(B+'/pres.bin','<f4').reshape(-1,20);d2=dz(p)|dedans([(23470,18060),(23800,18060),(23800,18216),(23470,18216)],p[:,1],p[:,2])|dedans([(24100,18170),(24320,18170),(24340,18300),(24100,18300)],p[:,1],p[:,2]);p=np.vstack([p[~d2],np.array(PL)]).astype('<f4')
    c=(p[:,1:3]//64).astype(int);o=np.lexsort((c[:,1],c[:,0]));p=p[o];c=c[o];p.tofile(O+'/pres.bin');u,i,n=np.unique(c,axis=0,return_index=True,return_counts=True);np.c_[u,i,n].astype('<i4').tofile(O+'/pres.idx')
    s=json.load(open(B+'/sim.json'));iv=[k for k,v in enumerate(s['villes']) if v[0]=='Nice'][0];mn=np.fromfile(B+'/monuments.bin','<f4').reshape(-1,17);dep={q[0]:q for q in LX};dep['maraicher']=dep['commercial']
    ancien={q[0]:q[1:4] for q in s['marques'] if q[7]=='Nice'}
    for q in s['marques']:
        if q[7]!='Nice':continue
        if q[0]=='jardin':q[1:4]=[23958,18926,0]
        elif q[0] in dep:q[1:4]=[round(float(v),2) for v in dep[q[0]][1:4]]
    fait=set();ans={};NM=[]
    for k,a0,a1,o in LI:
        i=ecrit_l[k];q=dep[k];e=q[4]/E;co,si=np.cos(q[3])*e,np.sin(q[3])*e;NM.append([i,co,0,-si,0,0,e,0,0,si,0,co,0,q[1],0,q[2],1]);s['marques'].append(['nice_'+k,round(q[1],1),round(q[2],1),round(q[3],3),0,a0,a1,'Nice'])
        if a0 or a1:ans[str(i)]=[a0,a1]
    J['ans']=ans
    for k in range(len(mn)):
        nom=J['noms'][int(mn[k,0])-J['nmod']].split('~')[0]
        if dedans([(23450,18200),(23450,19060),(24570,19060),(24570,18200)],[mn[k,13]],[mn[k,15]])[0] and mn[k,13]<24560:
            if nom in dep and nom not in fait:
                q=dep[nom];a,e=q[3],q[4]/E;fait.add(nom);co,si=np.cos(a)*e,np.sin(a)*e;mn[k,1:13]=[co,0,-si,0,0,e,0,0,si,0,co,0];mn[k,13]=q[1];mn[k,15]=q[2]
            elif nom not in('aero_azur2',):print('monument laisse',nom,mn[k,13:16])
    mn=np.array([q for q in mn if not(J['noms'][int(q[0])-J['nmod']].split('~')[0] in('jardin','port') and dedans(ZR,[q[13]],[q[15]])[0])]);s['marques']=[q for q in s['marques'] if not(q[7]=='Nice' and q[0] in('jardin','port'))];mn=np.vstack([mn,np.array(NM)]);mn.astype('<f4').tofile(O+'/monuments.bin');print('monuments deplaces',sorted(fait))
    s['villes'][iv][4]=560
    b=open(B+'/batiments.bin','rb').read();gx,gz,nt=struct.unpack('<3i',b[:12]);f=np.frombuffer(b,'<f4',-1,12+(gx*gz+1)*4).reshape(-1,6);f=f[f[:,4]!=iv]
    CAP={'vieux':3.2,'turin':4.2,'belle':5.2,'deco':4.6,'moderne':5.0,'villa':1.4,'atelier':.8,'cour':1.2};ct=np.array([24000,18700]);r=np.array([[q[2],q[3],CAP[q[0]],float(q[1] in('Vieux-Nice','Places','Centre')),iv,0] for q in BAT]);an={'vieux':0,'turin':1,'belle':1.4,'villa':2.2,'deco':3,'moderne':4,'atelier':.6,'cour':.3};o=np.argsort([an[q[0]]+np.hypot(q[2]-24090,q[3]-18780)/420 for q in BAT]);r[o,5]=np.arange(len(r));r[:,2]*=3505/r[:,2].sum();s['villes'][iv][7]=len(r)
    f=np.vstack([f,r]);c=((f[:,1]//100)*gx+f[:,0]//100).astype(int);o=np.argsort(c,kind='stable');f=f[o];d_=np.r_[0,np.cumsum(np.bincount(c,minlength=gx*gz))].astype('<i4');open(O+'/batiments.bin','wb').write(struct.pack('<3i',gx,gz,len(f))+d_.tobytes()+f.astype('<f4').tobytes())
    json.dump(s,open(O+'/sim.json','w'),ensure_ascii=False,separators=(',',':'));json.dump(J,open(O+'/modeles.json','w'),separators=(',',':'))
    np.r_[len(ZR),ZR.ravel()].astype('<f4').tofile(O+'/refaits.bin')
    a=np.fromfile(S+'/../src/arbres.bin','<f4').reshape(-1,5);a=a[~dedans(ZR,a[:,0],a[:,1])]
    # les arbres vus de loin : les memes endroits que de pres
    T=[(x,z,.62*(a_[0] if len(a_)>1 else 1),{0:0,1:3,2:0,3:2}.get(a_[2] if len(a_)>2 else 0,0),rng.random()) for (f_,x,z,a_,dy,mi,lg),(y,dc,dt) in zip(ob,HP) if f_ in(mo.arbre,mo.arbre_ville) and y>.3 and dc>.3];np.vstack([a,np.array(T)]).astype('<f4').tofile(S+'/arbres.bin')
    # ------------------------------------------------ sol peint : pelouses, places dallees, plage de galets
    n=lambda a_:cv2.GaussianBlur(a_.astype('f4'),(0,0),2.2);W2,H2=W_//2,H_//2;bat=(occ>0)&(G['libre']==0);near=cv2.dilate(((occ>0)).astype('u1'),np.ones((5,5)));urbain=cv2.GaussianBlur((bat*1.).astype('f4'),(0,0),28)>.05
    xx,zz=np.meshgrid(X0+(np.arange(W_)+.5)/K,Z0+(np.arange(H_)+.5)/K);pr=np.interp(xx,PR.P[PR.P[:,0]<24280,0],PR.P[PR.P[:,0]<24280,1]);vert=SO['vert'].copy();dalle=SO['urb']&~vert
    plage=(zz>pr+17)&(xx>23690)&(xx<24282)&(hh<3.0)&(hh>-3)&~vert&~dalle;bati=dalle;bord=cv2.distanceTransform((~(dalle|vert)).astype('u1'),cv2.DIST_L2,5)/K;lis=np.clip(1-bord/75,0,1)*(hh>1.2)*.62*~(dalle|vert|plage)      # une lisiere d'herbe entre la ville et les champs
    im=np.stack([np.maximum(n(vert),cv2.GaussianBlur(lis.astype('f4'),(0,0),6)*(~dalle)),n(bati|dalle),n(plage)],-1);im=cv2.resize(im,(W2,H2),interpolation=cv2.INTER_AREA);im=(np.clip(im,0,1)*255).round().astype('u1')
    open(S+'/peint.bin','wb').write(struct.pack('<ii3f',W2,H2,X0,Z0,2*1./K)+im.tobytes());cv2.imwrite('/tmp/peint.png',im)
