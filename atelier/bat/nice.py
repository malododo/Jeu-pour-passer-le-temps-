# nice.py : les immeubles de Nice, famille par famille. batir(style, w, l, h, graine, niv) rend un maillage unique.
import numpy as np,sys
sys.path.insert(0,__file__.rsplit('/',1)[0]);from pieces import *
VOL=[(.24,.44,.31,0),(.30,.50,.38,0),(.20,.38,.33,0),(.36,.52,.58,0),(.30,.42,.52,0),(.46,.38,.30,0),(.55,.62,.58,0)]
MUR=(1,1,1,1);TUI=(.80,.44,.29,0);TUI2=(.74,.38,.25,0);TUI3=(.86,.53,.35,0)
def murs(m,a,b,y0,y1,r,co=MUR,bas=None):
    """quatre murs aux angles ronds ; bas : couleur du rez-de-chaussee"""
    n=3;A=[]
    for cx,cz,t in((a-r,b-r,0),(-a+r,b-r,1),(-a+r,-b+r,2),(a-r,-b+r,3)):
        for q in np.linspace(0,np.pi/2,n+1):A.append((cx+r*np.cos(t*np.pi/2+q),cz+r*np.sin(t*np.pi/2+q),np.cos(t*np.pi/2+q),np.sin(t*np.pi/2+q)))
    A=np.array(A);k=len(A);P=[];N=[];C=[]
    ys=[y0,y1] if bas is None else [y0,bas[0],bas[0],y1]
    for i,y in enumerate(ys):
        P.append(np.c_[A[:,0],np.full(k,y),A[:,1]]);N.append(np.c_[A[:,2],np.zeros(k),A[:,3]]);C.append(np.tile(co if bas is None or i>1 else bas[1],(k,1)))
    m.add(np.vstack(P),np.vstack(N),np.vstack(C),[t for e in range(0,len(ys),2) for i in range(k) for t in((e*k+i,e*k+(i+1)%k,(e+1)*k+(i+1)%k),(e*k+i,(e+1)*k+(i+1)%k,(e+1)*k+i))])
def bandeau(m,a,b,y,h,d,co,r=.3):
    """corniche ou bandeau qui fait le tour"""
    for x0,x1,z0,z1 in((-a-d,a+d,b-.02,b+d),(-a-d,a+d,-b-d,-b+.02)):
        m.quad((x0,y,z1 if z1>0 else z0),(x1,y,z1 if z1>0 else z0),(x1,y+h,z1 if z1>0 else z0),(x0,y+h,z1 if z1>0 else z0),co,(0,0,np.sign(z1+z0)))
        m.quad((x0,y+h,z0),(x1,y+h,z0),(x1,y+h,z1),(x0,y+h,z1),co,(0,1,0));m.quad((x0,y,z0),(x1,y,z0),(x1,y,z1),(x0,y,z1),tuple(c*.85 for c in co[:3])+(co[3],),(0,-1,0))
    for s in(-1,1):
        x=s*(a+d);m.quad((x,y,-b-d),(x,y,b+d),(x,y+h,b+d),(x,y+h,-b-d),co,(s,0,0));m.quad((s*a*.98,y+h,-b),(x,y+h,-b),(x,y+h,b),(s*a*.98,y+h,b),co,(0,1,0))
def toit2(m,a,b,y,pe,co,o=.45,niv=0,rng=None):
    """deux pans, faitage le long de la rue, rangs de tuiles sous l'egout (genoise)"""
    A,B=a+.12,b+o;yf=y+pe*b;dr=pe*o
    for s in(1,-1):
        tuiles(m,(-s*A,y-dr+.12,s*B),(s*A,y-dr+.12,s*B),(s*A,yf+.12,0),(-s*A,yf+.12,0),co,niv)
        k=tuple(c*.8 for c in co[:3])+(0,);m.quad((-A,y-dr-.04,s*B),(A,y-dr-.04,s*B),(A,y-dr+.13,s*B),(-A,y-dr+.13,s*B),k,(0,0,s));m.quad((-A,y-dr-.04,s*B),(A,y-dr-.04,s*B),(A,y,s*b),(-A,y,s*b),(.90,.80,.64,0),(0,-1,s*.2))
        if niv<1:
            for j in range(2):m.boite(-a,a,y-.42+j*.17,y-.28+j*.17,0,1,(.88,.62,.45,0),0) if False else m.quad((-a,y-.40+j*.18,s*(b+.08+j*.10)),(a,y-.40+j*.18,s*(b+.08+j*.10)),(a,y-.24+j*.18,s*(b+.14+j*.10)),(-a,y-.24+j*.18,s*(b+.14+j*.10)),(.86,.58,.41,0),(0,-.4,s))
    for s in(-1,1):m.add([(s*a,y,b),(s*a,y,-b),(s*a,yf,0)],(s,0,0),MUR,[[0,1,2]]);m.quad((s*A,y-dr-.02,B),(s*A,yf-.02,0),(s*A,yf+.14,0),(s*A,y-dr+.14,B),(.80,.52,.37,0),(s,0,0));m.quad((s*A,y-dr-.02,-B),(s*A,yf-.02,0),(s*A,yf+.14,0),(s*A,y-dr+.14,-B),(.80,.52,.37,0),(s,0,0))
    if niv<1:m.barre((-A,yf+.16,0),(A,yf+.16,0),.13,tuple(c*.95 for c in co[:3])+(0,),6)
    return yf
def toit4(m,a,b,y,pe,co,o=.5,niv=0):
    """quatre pans"""
    A,B=a+o,b+o;s_=min(a,b);yf=y+pe*s_;rx,rz=max(0,a-s_),max(0,b-s_);y0=y-pe*o+.12;k=tuple(c*.8 for c in co[:3])+(0,)
    q=[(-A,B),(A,B),(A,-B),(-A,-B)];t=[(-rx,rz),(rx,rz),(rx,-rz),(-rx,-rz)]
    for i in range(4):
        j=(i+1)%4;tuiles(m,(q[i][0],y0,q[i][1]),(q[j][0],y0,q[j][1]),(t[j][0],yf,t[j][1]),(t[i][0],yf,t[i][1]),co,niv);n=[(0,0,1),(1,0,0),(0,0,-1),(-1,0,0)][i]
        m.quad((q[i][0],y0-.16,q[i][1]),(q[j][0],y0-.16,q[j][1]),(q[j][0],y0+.02,q[j][1]),(q[i][0],y0+.02,q[i][1]),k,n);p=[(-a,b),(a,b),(a,-b),(-a,-b)];m.quad((q[i][0],y0-.16,q[i][1]),(q[j][0],y0-.16,q[j][1]),(p[j][0],y,p[j][1]),(p[i][0],y,p[i][1]),(.90,.80,.64,0),(0,-1,0))
        if niv<1:m.barre((*q[i],0)[:1]+(y0+.05,q[i][1]),(t[i][0],yf+.05,t[i][1]),.10,co,5)
    if niv<1 and rx+rz>.2:m.barre((t[0][0],yf+.05,t[0][1]),(t[2][0],yf+.05,t[2][1]),.11,co,6)
    return yf
def terrasse(m,a,b,y,co,rng,niv=0,bal=False):
    """toit plat, parapet plein ou balustres"""
    m.quad((-a,y+.02,b),(a,y+.02,b),(a,y+.02,-b),(-a,y+.02,-b),(.80,.62,.50,0),(0,1,0));h=.9 if bal else .6
    for x0,x1,z0,z1 in((-a,a,b-.18,b+.04),(-a,a,-b-.04,-b+.18),(-a-.04,-a+.18,-b,b),(a-.18,a+.04,-b,b)):
        if bal and niv<1 and x1-x0>1 and z0>0:
            m.boite(x0,x1,y,y+.14,z0,z1,co,.02);m.boite(x0,x1,y+h-.16,y+h,z0,z1+.03,co,.03)
            for x in np.linspace(x0+.2,x1-.2,max(3,int((x1-x0)/.55))):m.tour(x,(z0+z1)/2,[(.06,y+.14),(.12,y+.34),(.06,y+h-.16)],co,5)
        else:
            m.quad((x0,y,z1),(x1,y,z1),(x1,y+h,z1),(x0,y+h,z1),co,(0,0,1));m.quad((x0,y,z0),(x1,y,z0),(x1,y+h,z0),(x0,y+h,z0),co,(0,0,-1));m.quad((x1,y,z0),(x1,y,z1),(x1,y+h,z1),(x1,y+h,z0),co,(1,0,0));m.quad((x0,y,z0),(x0,y,z1),(x0,y+h,z1),(x0,y+h,z0),co,(-1,0,0));m.quad((x0,y+h,z0),(x1,y+h,z0),(x1,y+h,z1),(x0,y+h,z1),co,(0,1,0))
def cheminee(m,x,y,z,h,rng):
    m.boite(x-.45,x+.45,y-1.2,y+h,z-.28,z+.28,(.92,.84,.72,0),.05);m.quad((x-.45,y-1.2,z-.28),(x+.45,y-1.2,z-.28),(x+.45,y+h,z-.28),(x-.45,y+h,z-.28),(.88,.80,.68,0),(0,0,-1));m.quad((x-.5,y+h,z-.33),(x+.5,y+h,z-.33),(x+.5,y+h,z+.33),(x-.5,y+h,z+.33),(.95,.88,.78,0),(0,1,0))
    for d in(-.2,.2):m.tour(x+d,z,[(.11,y+h),(.09,y+h+.36),(.0,y+h+.36)],(.80,.42,.28,0),7)
def linge(m,f,x0,x1,y,rng):
    """le linge qui seche entre deux fenetres"""
    g=M();g.barre((x0,y,.42),(x1,y,.42),.012,(.85,.85,.82,0),3)
    for x in np.arange(x0+.15,x1-.35,.42):
        c=[(.98,.97,.94,0),(.55,.70,.85,0),(.93,.60,.55,0),(.97,.85,.50,0),(.98,.97,.94,0)][rng.integers(5)];h=.4+.35*rng.random()
        for s in(1,-1):g.quad((x,y-h,.42+s*.004),(x+.34,y-h,.42+s*.004),(x+.34,y,.42+s*.004),(x,y,.42+s*.004),c,(0,.2,s))
    f.pose(g)
TOIT={}
def batir(st,w,l,h,gr,niv=0,isole=False,angle=False):
    TOIT.update(k=0,pe=.3,c=(.80,.62,.50))
    rng=np.random.default_rng(gr);m=M();a,b=w/2,l/2;R=lambda *q:q[rng.integers(len(q))];tu=R(TUI,TUI,TUI2,TUI3)
    av=Face(m,(0,0,b),(1,0,0),(0,0,1));ar=Face(m,(0,0,-b),(-1,0,0),(0,0,-1));cd=Face(m,(a,0,0),(0,0,-1),(1,0,0));cg=Face(m,(-a,0,0),(0,0,1),(-1,0,0))
    vo=VOL[rng.integers(len(VOL))];enc=R(PIERRE,BLANC,(.95,.90,.74,0),(.90,.93,.90,0))
    if st in('vieux','turin','belle','deco','moderne'):
        h0=min(R(3.5,3.8,4.1),h*.45) if st!='moderne' else 3.3;ne=max(1,int(round((h-h0)/(2.95 if st!='belle' else 3.25))));he=(h-h0)/ne
        rc={'vieux':.18,'turin':.15,'belle':.5,'deco':.9,'moderne':.12}[st]
        bas=(h0,R((.93,.85,.72,0),(.88,.78,.64,0),(.90,.87,.80,0))) if st in('turin','belle') or rng.random()<.4 else None
        murs(m,a,b,-.6,h,min(rc,a*.4),MUR,bas)
        nb=max(1,int(round(w/{'vieux':2.35,'turin':2.6,'belle':2.75,'deco':3.0,'moderne':3.2}[st])));tr=w/nb;xs=(np.arange(nb)+.5)*tr-a
        lf={'vieux':.95,'turin':1.05,'belle':1.15,'deco':1.5,'moderne':1.9}[st];hf=min(he*.62,{'vieux':1.75,'turin':1.9,'belle':2.15,'deco':1.7,'moderne':2.0}[st])
        # --- rez-de-chaussee
        if st=='turin' and w>7 and rng.random()<.8:       # arcades
            for x in xs:
                g=M();L=arc(-tr*.36,tr*.36,0,h0-.55,tr*.36,9);poly(g,L,.02,(.30,.25,.22,0));cadre(g,L,.24,0,.14,enc);av.o[0]=x;av.pose(g)
            av.o[0]=0
        else:
            ip=rng.integers(nb);lib=[i for i in range(nb) if i!=ip] if nb>1 else []
            av.o[0]=xs[ip];av.pose(porte(min(1.35,tr*.62),2.75 if h0>3.4 else 2.45,R((.36,.24,.15,0),(.18,.35,.28,0),(.20,.30,.42,0),(.45,.18,.15,0)),R(0,.35,.6),enc,niv))
            i=0;com=rng.random()<(.8 if st!='moderne' else .9)
            while i<len(lib):
                j=i
                while j+1<len(lib) and lib[j+1]==lib[j]+1 and j-i<2 and rng.random()<.75:j+=1
                x=(xs[lib[i]]+xs[lib[j]])/2;l_=(j-i+1)*tr-.35;av.o[0]=x
                if com and l_>1.7:av.pose(boutique(l_,h0-.35,int(rng.integers(8)),rng,niv))
                else:
                    for k in range(i,j+1):
                        av.o[0]=xs[lib[k]];g=fenetre(lf*.9,1.5,vo,enc,niv=niv);av.o[1]=1.05;av.pose(g);av.o[1]=0
                i=j+1
            av.o[0]=0
        # --- etages
        bal={'vieux':.22,'turin':.18,'belle':.75,'deco':.9,'moderne':.85}[st];cs=R(0,1,2);fb=R('fer','volute') if st!='moderne' else R('plein','bande','fer');cl=st=='vieux' and rng.random()<.35
        filant=set(rng.choice(ne,min(ne,R(1,2)),replace=False)) if st in('belle','deco') else set(range(ne)) if st=='moderne' and rng.random()<.6 else set()
        gf={}
        for e in range(ne):
            y=h0+e*he;yf=y+(he-hf)*.42;der=e==ne-1 and ne>2;hh=hf*(.78 if der and st in('turin','vieux','belle') else 1);full=e in filant and nb>1
            if full:
                av.o[1]=y+.12;av.pose(balcon(w-(.5 if st!='deco' else .2),1.0 if st!='moderne' else 1.35,fb,enc if st!='moderne' else (.93,.92,.88,0),niv));av.o[1]=0
            for i,x in enumerate(xs):
                r=rng.random();b1=not full and (r<bal if st in('vieux','turin') else (r<bal and (i+cs)%2==0));pf=full or b1;ouv=rng.random()<.86
                if pf:hy,yy=hh+(yf-y-.14),y+.14
                else:hy,yy=hh,yf
                f=.45 if cl and e==0 else .12 if st=='belle' and e==0 else 0
                v=None if st=='moderne' or (st=='belle' and rng.random()<.0) else vo
                ga=FER if (st=='belle' and not pf and rng.random()<.5) else None;ja=int(rng.integers(1,9)) if niv<1 and not pf and rng.random()<(.16 if st=='vieux' else .06) else None
                cle=(round(hy,2),f,bool(v),ouv,ga is not None,ja,pf);
                if cle not in gf:gf[cle]=fenetre(min(lf,tr*.48),hy,v,enc,f,0 if pf else 1,1,ouv,1,ga,ja,niv)
                av.o[0]=x;av.o[1]=yy;av.pose(gf[cle])
                if b1:av.o[1]=y+.12;av.pose(balcon(min(tr*.94,lf+1.1),.8,fb,enc,niv))
                if st=='moderne' and pf and niv<1 and rng.random()<.45:      # stores de toile
                    g=M();A,B=STO[gr%6];k=5;X=np.linspace(-tr*.42,tr*.42,k+1)
                    for q in range(k):
                        for s in(1,-1):g.quad((X[q],hy-.35,1.2),(X[q+1],hy-.35,1.2),(X[q+1],hy+.15,.05),(X[q],hy+.15,.05),A if q%2 else B,(0,s*.9,s*.4))
                    av.o[1]=yy;av.pose(g)
            av.o[0]=av.o[1]=0
            if st=='vieux' and niv<1 and e and rng.random()<.22 and nb>1:linge(m,av,xs[0]+.5,xs[-1]-.4,y+.02,rng)
            if (st in('belle','turin') and (e==0 or der)) or (st=='vieux' and e==0 and rng.random()<.4):bandeau(m,a,b,y-.10,.2,.10,enc)
        # --- dos et cotes
        lb=max(1,int(round(w/3.4)));gd=fenetre(lf*.85,hf*.82,vo if st!='moderne' and niv<1 else None,enc,0,1,0,1,0,None,None,1)
        for e in range(ne):
            for x in(np.arange(lb)+.5)*w/lb-a:ar.o[0]=x;ar.o[1]=h0+e*he+(he-hf)*.5;ar.pose(gd)
        if isole or angle:
            ls=max(1,int(round(l/3.1)))
            for F in((cd,cg) if isole else (cd,)):
                for e in range(ne):
                    for z in(np.arange(ls)+.5)*l/ls-b:F.o[2]=z;F.o[1]=h0+e*he+(he-hf)*.45;F.pose(gf[next(iter(gf))] if niv<1 and not isole else gd)
        # --- couronnement
        if st in('vieux','turin'):
            if st=='turin':bandeau(m,a,b,h-.5,.28,.22,enc)
            pe=.28+.12*rng.random();TOIT.update(k=2 if isole or angle else 1,pe=pe,c=tu[:3]);yf=toit2(m,a,b,h,pe,tu,.5,niv) if not isole and not angle else toit4(m,a,b,h,pe,tu,.5,niv)
            if niv<2:
                for i in range(R(1,2)):
                    z=(rng.random()-.5)*b;cheminee(m,(rng.random()-.5)*a*1.3,h+pe*(b-abs(z)),z,1.0+.4*rng.random(),rng)
        elif st=='belle':
            bandeau(m,a,b,h-.15,.35,.38,enc)
            if niv<1:
                for x in np.arange(-a+.3,a,.9):m.boite(x-.09,x+.09,h-.40,h-.14,b,b+.3,enc,.03)
            if rng.random()<.45:       # comble brise, ardoise ou zinc
                c=R((.44,.50,.56,0),(.40,.44,.50,0),(.52,.56,.58,0));TOIT.update(k=3,pe=.3,c=c[:3]);a1,b1=a-.05,b-.05;a2,b2=a-1.0,b-1.1;mh=2.7;q=[(-a1,b1),(a1,b1),(a1,-b1),(-a1,-b1)];t=[(-a2,b2),(a2,b2),(a2,-b2),(-a2,-b2)]
                for i in range(4):j=(i+1)%4;n=[(0,.35,1),(1,.35,0),(0,.35,-1),(-1,.35,0)][i];m.quad((q[i][0],h+.2,q[i][1]),(q[j][0],h+.2,q[j][1]),(t[j][0],h+mh,t[j][1]),(t[i][0],h+mh,t[i][1]),c,n)
                m.quad(*[(x,h+mh,z) for x,z in t],tuple(k*1.12 for k in c[:3])+(0,),(0,1,0));bandeau(m,a2,b2,h+mh-.05,.16,.10,enc)
                for x in xs:
                    g=M();g.boite(-.62,.62,0,1.75,-1.1,.12,enc,.04);poly(g,arc(-.42,.42,.18,1.35,.42,7),.13,VERRE);g.boite(-.75,.75,1.72,1.9,-1.1,.24,enc,.05);av.o[0]=x;av.o[1]=h+.35;av.o[2]=b-.25;av.pose(g)
                av.o[:]=(0,0,b)
                cheminee(m,a*.5*R(-1,1),h+mh,0,1.0,rng)
            else:terrasse(m,a,b,h+.2,enc,rng,niv,True)
            if (angle or rng.random()<.16) and w>9:       # rotonde d'angle et son dome
                r=1.75;x=(a-r*.55)*(1 if angle else R(-1,1));z=b-r*.55;m.tour(x,z,[(r,h0),(r,h+.1),(r+.3,h+.15),(r+.3,h+.45),(r,h+.5),(r,h+2.0),(r+.25,h+2.05),(r+.25,h+2.25)],MUR if True else enc,20);c=R((.42,.56,.55,0),(.46,.50,.56,0),(.80,.45,.32,0))
                m.tour(x,z,[(r+.2,h+2.25),(r*1.02,h+2.9),(r*.80,h+3.7),(r*.45,h+4.3),(.22,h+4.55),(.16,h+5.0),(.0,h+5.5)],c,20)
                for e in range(ne+1):
                    for t in(-.75,0,.75) if x>0 else(.75,0,-.75):
                        t2=t+.35*np.sign(x);F=Face(m,(x+r*np.sin(t2),h0+e*he+.5 if e<ne else h+.55,z+r*np.cos(t2)),(np.cos(t2),0,-np.sin(t2)),(np.sin(t2),0,np.cos(t2)));F.pose(fenetre(.72,min(hf,1.7) if e<ne else 1.2,None,enc,.36,1,0,niv=niv))
        elif st=='deco':
            bandeau(m,a,b,h-.1,.22,.22,enc);terrasse(m,a,b,h+.1,MUR,rng,niv)
            for y in(h-.75,h-.5):bandeau(m,a,b,y,.08,.05,enc)
        else:
            terrasse(m,a,b,h,(.93,.92,.88,0),rng,niv);m.boite(-a*.35,a*.05,h,h+2.2,-b*.5,b*.1,(.90,.88,.84,0),.08);m.quad((-a*.35,h+2.2,-b*.5),(a*.05,h+2.2,-b*.5),(a*.05,h+2.2,b*.1),(-a*.35,h+2.2,b*.1),(.80,.78,.74,0),(0,1,0));m.quad((-a*.35,h,-b*.5),(a*.05,h,-b*.5),(a*.05,h+2.2,-b*.5),(-a*.35,h+2.2,-b*.5),(.86,.84,.80,0),(0,0,-1))
    else:      # villas : volumes composes, tour ou loggia, perron
        ne=max(1,int(round(h/3.1)));he=h/ne;murs(m,a,b,-.6,h,.22,MUR,(.7,R((.78,.70,.60,0),(.86,.80,.70,0))));nb=max(2,int(round(w/3.0)));tr=w/nb;xs=(np.arange(nb)+.5)*tr-a;ip=rng.integers(nb)
        ls=max(2,int(round(l/3.2)));gg=fenetre(1.05,1.55,vo,enc,R(0,.15),1,1,1,1,None,None,niv);g2=fenetre(1.0,1.45,vo,enc,0,1,0,1,0,None,None,max(niv,1))
        for e in range(ne):
            for i,x in enumerate(xs):
                av.o[0]=x
                if e==0 and i==ip:av.o[1]=0;av.pose(porte(1.2,2.35,R((.36,.24,.15,0),(.18,.35,.28,0),(.20,.30,.42,0)),R(0,.4),enc,niv));continue
                av.o[1]=e*he+.95
                if e and rng.random()<.35:av.o[1]=e*he+.12;av.pose(fenetre(1.15,2.1,vo,enc,0,0,niv=niv));av.pose(balcon(2.3,.9,R('fer','volute','plein'),enc,niv))
                else:av.pose(gg)
            for x in xs:ar.o[0]=x;ar.o[1]=e*he+.95;ar.pose(g2)
            for F in(cd,cg):
                for z in(np.arange(ls)+.5)*l/ls-b:F.o[2]=z;F.o[1]=e*he+.95;F.pose(g2)
            if e:bandeau(m,a,b,e*he-.08,.16,.07,enc)
        s=rng.random()
        if s<.72:
            TOIT.update(k=2,pe=.4,c=tu[:3]);yf=toit4(m,a,b,h,.36+.12*rng.random(),tu,.65,niv);cheminee(m,a*.4*R(-1,1),h+.9,-b*.2,1.3,rng)
        else:terrasse(m,a,b,h,enc,rng,niv,True)
        if rng.random()<.42 and w>8:       # petite tour carree
            t=1.75;sx=R(-1,1);x=sx*(a-t+.35);z=b-t+.35;ht=h+2.7;tm=M();murs(tm,t,t,-.6,ht,.15,MUR,(.7,(.82,.75,.65,0)));toit4(tm,t,t,ht,.55,tu,.55,niv);bandeau(tm,t,t,ht-.35,.22,.14,enc)
            for F in(Face(tm,(0,0,t),(1,0,0),(0,0,1)),Face(tm,(t*sx,0,0),(0,0,-sx),(sx,0,0))):
                for e in range(ne):F.o[1]=e*he+.95;F.pose(gg)
                for d in(-.62,.62):F.o[1]=h+.45;q=F.o.copy();F.o=F.o+F.u*d;F.pose(fenetre(.75,1.5,None,enc,.37,1,0,niv=niv));F.o=q
            P,N,C,I=tm.fin();m.add(P+[x,0,z],N,C,I)
        if rng.random()<.4 and niv<2:      # veranda ou pergola
            sx=R(-1,1);L_=w*.45;x0=sx*a*.5;c=(.97,.95,.90,0)
            for x in np.linspace(x0-L_/2,x0+L_/2,4):m.barre((x,-.3,b+2.2),(x,2.6,b+2.2),.09,c,6);m.barre((x,2.65,b),(x,2.65,b+2.4),.07,c,4)
            for z in(b+.7,b+1.4,b+2.2):m.barre((x0-L_/2-.2,2.75,z),(x0+L_/2+.2,2.75,z),.05,c,4)
            for i in range(9):m.tour(x0+(rng.random()-.5)*L_,b+.6+1.5*rng.random(),[(.0,3.15),(.30,3.02),(.36,2.86),(.22,2.72)],R((.80,.32,.55,0),(.45,.60,.30,0),(.40,.56,.28,0)),7)
    return m.fin()
if __name__=='__main__':
    sys.path.insert(0,'/tmp');import r3,cv2
    T={'vieux':(6.5,9,15),'turin':(12,10,15),'belle':(14,12,19),'deco':(13,11,18),'moderne':(16,12,21),'villa':(11,10,6.4)};mu=[(.93,.72,.45),(.90,.55,.42),(.96,.86,.66),(.97,.93,.84),(.95,.80,.72),(.86,.42,.32),(.97,.88,.56)]
    R=[]
    for st in sys.argv[2:]:
        L=[]
        for g in range(4):
            w,l,h=T[st];rn=np.random.default_rng(g+77);w*=.8+.5*rn.random();h*=.85+.3*rn.random()
            P,N,C,I=batir(st,w,l,h,g+11,0,st=='villa',g==3);t=np.array(mu[(g*2+len(st))%7]);c=C[:,:3]*np.where(C[:,3:]>.5,t,1)*255
            i=r3.rendu(P,c,I,.55 if g<3 else .7,.28,480,420,ech=16 if st!='villa' else 24);cv2.putText(i,f'{st} {len(I)}',(6,16),0,.45,(0,0,0),1,16);L.append(i)
        R.append(np.hstack(L))
    cv2.imwrite(sys.argv[1],np.vstack(R))
