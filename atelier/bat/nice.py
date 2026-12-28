# nice.py : les immeubles de Nice, famille par famille. batir(style, w, l, h, graine, niv) rend un maillage unique.
import numpy as np,sys
sys.path.insert(0,__file__.rsplit('/',1)[0]);from pieces import *
from boutiques import devanture
VOL=[(.24,.44,.31,0),(.30,.50,.38,0),(.20,.38,.33,0),(.36,.52,.58,0),(.30,.42,.52,0),(.46,.38,.30,0),(.55,.62,.58,0)]
MUR=(1,1,1,1);TUI=(.80,.44,.29,0);TUI2=(.74,.38,.25,0);TUI3=(.86,.53,.35,0)
def murs(m,a,b,y0,y1,r,co=MUR,bas=None):
    """quatre murs aux angles ronds ; bas : couleur du rez-de-chaussee"""
    m.r=r;A=contour(a,b,r,4);f=lambda ya,yb,c:balaye(m,a,b,r,[(0,ya),(0,yb)],c,4,A=A)
    if bas is None:f(y0,y1,co)
    else:f(y0,bas[0],bas[1]);f(bas[0],y1,co)
def niv_():return not FIN[0]
def bandeau(m,a,b,y,h,d,co,r=.3):
    """corniche ou bandeau au profil rond, qui suit les angles"""
    q=getattr(m,'r',.3);balaye(m,a,b,q,[(-.02,y),(d*.55,y+h*.08),(d*.95,y+h*.35),(d,y+h*.62),(d*.72,y+h*.92),(-.04,y+h)] if d>.09 else [(0,y),(d,y+h*.3),(d,y+h*.7),(-.02,y+h)],co,(2 if niv_() else 3) if q<.6 else 4 if not niv_() else 2)
# la couverture : canal (Midi), plate (tuiles plates, ardoises, bardeaux), zinc, chaume
COUV={'k':'canal'}
OPT={}      # ce qu'une autre ville impose au style : comble, volets
def pas_():return {'canal':.147,'plate':.62,'zinc':.22,'chaume':.8}[COUV['k']]
BOMBE=lambda t:.42*t+.58*(1.5*t-.5*t**3)
def pan_(m,P0,Q,y0,yf,co,s,per,niv,ferme):
    niv=max(niv,0 if FIN[0] else 1)
    """la couverture : de chaque point de l'egout P0 vers le faitage Q, bombee, avec ses rangs de tuiles rondes"""
    ck=COUV['k']
    if ck in('plate','chaume') and niv<1:T=np.repeat(np.linspace(0,1,8 if ck=='plate' else 6),2)[1:-1]
    else:T=np.array([0,.12,.3,.52,.74,.9,1.] if niv<1 else [0,.35,.7,1.])
    k=len(P0);d=Q-P0;ln=np.hypot(d[:,0],d[:,1]);H=yf-y0;u=s/.44;w=np.abs(np.sin(np.pi*u)) if niv<1 and ck=='canal' else np.where(np.arange(k)%5==0,.9,0.) if niv<1 and ck=='zinc' else np.zeros(k);sl=np.cos(np.pi*u)*np.sign(np.sin(np.pi*u))*.55 if niv<1 and ck=='canal' else np.zeros(k)
    tg=np.roll(P0,-1,0)-np.roll(P0,1,0) if ferme else np.gradient(P0,axis=0);tg/=np.maximum(1e-9,np.hypot(tg[:,0],tg[:,1]))[:,None];P=[];N=[];C=[];v=1+.05*np.sin(np.floor(u)*2.7)
    for t in T:
        p=P0+d*t;e=np.roll(p,-1,0)-p if ferme else np.gradient(p,axis=0);e0=np.roll(P0,-1,0)-P0 if ferme else np.gradient(P0,axis=0);am=np.clip(np.hypot(e[:,0],e[:,1])/np.maximum(1e-9,np.hypot(e0[:,0],e0[:,1])),0,1)
        pe=H*(BOMBE(min(1,t+.02))-BOMBE(max(0,t-.02)))/(min(1,t+.02)-max(0,t-.02))/np.maximum(.3,ln);o=-d/np.maximum(1e-9,ln)[:,None]
        P.append(np.c_[p[:,0],y0+H*BOMBE(t)+.085*w*am+(.05*(1-len(P)%2)*(1-t) if ck=='plate' and niv<1 else 0),p[:,1]]);N.append(np.c_[o[:,0]*pe-tg[:,0]*sl*am,np.ones(k),o[:,1]*pe-tg[:,1]*sl*am]);q_=len(C)//2;vv=v*(1+.05*t) if ck!='plate' or niv>0 else (1+.05*t)*(.93+.14*((np.sin(np.arange(k)*12.9+q_*78.2)*43758.5)%1));C.append(np.c_[np.outer(vv,co[:3]).clip(0,1),np.zeros(k)])
    n=k if ferme else k-1;m.add(np.vstack(P),np.vstack(N),np.vstack(C),[q for i in range(len(T)-1) for j in range(n) for q in((i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k),(i*k+j,(i+1)*k+(j+1)%k,(i+1)*k+j))])
    return P
def toit2(m,a,b,y,pe,co,o=.45,niv=0,rng=None,mur=MUR):
    """deux pans bombes, faitage doux le long de la rue, rangs de tuiles sous l'egout (genoise)"""
    A,B=a+.10,b+o;y0=y-pe*o*.6+.10;yf=y+pe*b+.18;x=np.linspace(-A,A,(int(round(2*A/pas_()))+1) if niv<1 else 2);k_=tuple(c*.82 for c in co[:3])+(0,);T=np.linspace(0,1,7)
    for s in(1,-1):
        X=x*s;pan_(m,np.c_[X,np.full(len(X),s*B)],np.c_[X,np.zeros(len(X))],y0,yf,co,np.arange(len(X))*pas_(),0,niv,False)
        m.barre((-A,y0-.05,s*B),(A,y0-.05,s*B),.12,k_,6);m.quad((-A,y0-.10,s*B),(A,y0-.10,s*B),(A,y,s*b),(-A,y,s*b),(.90,.80,.64,0),(0,-1,s*.2))
        if niv<1:
            for j in range(2 if COUV['k']=='canal' else 0):m.barre((-a+.05,y-.34+j*.19,s*(b+.04+j*.12)),(a-.05,y-.34+j*.19,s*(b+.04+j*.12)),.10,(.88,.61,.44,0) if co[0]-co[2]>.27 else k_,6)
    for s in(-1,1):
        pr=[(z,y0+(yf-y0)*BOMBE(1-abs(z)/B)) for z in np.r_[B*(1-T),-B*T[1:]]];Q=[(s*a,h_-.05,z) for z,h_ in pr if abs(z)<b*.985];m.add([(s*a,y,b)]+[(s*a,y,-b)]+Q[::-1],(s,0,0),mur,[[0,i,i+1] for i in range(1,len(Q)+1)])
        for (z,h_),(z2,h2) in zip(pr[:-1],pr[1:]):m.barre((s*A,h_,z),(s*A,h2,z2),.13,(.82,.54,.39,0) if COUV['k']=='canal' and co[0]-co[2]>.27 else k_,5 if niv<1 else 4)
    if niv<1:m.barre((-A,yf+.03,0),(A,yf+.03,0),.15,tuple(c*.95 for c in co[:3])+(0,),7)
    return yf
def toit4(m,a,b,y,pe,co,o=.5,niv=0,lisse=False):
    """toit a quatre pans, aretiers et faitage arrondis comme un coussin"""
    r=getattr(m,'r',.3)+o+.25;s_=min(a,b);y0=y-pe*o*.5+.08;yf=y+pe*s_+.12;rx,rz=max(0,a-s_),max(0,b-s_);A=contour(a+o,b+o,r,5,(pas_()*(1 if a*b<60 else 1.5)) if niv<1 and not lisse else None);P0=A[:,:2];Q=np.c_[np.clip(P0[:,0],-rx,rx),np.clip(P0[:,1],-rz,rz)]
    if rx+rz<.05:Q=P0*.02
    s=np.r_[0,np.cumsum(np.hypot(*np.diff(P0,axis=0).T))];pan_(m,P0[::-1],Q[::-1],y0,yf,co,s[::-1],0,1 if lisse else niv,True)
    k_=tuple(c*.82 for c in co[:3])+(0,);balaye(m,a+o,b+o,r,[(-o-.02,y-.05),(-.16,y0-.17),(.02,y0-.18),(.10,y0-.08),(.08,y0+.02),(-.02,y0+.07)],k_,5)
    if niv<1 and rx+rz>.2:m.barre((-rx,yf+.02,-rz),(rx,yf+.02,rz),.16,co,7);[mo_boule(m,x,yf-.16,z,.17,.34,co) for x,z in((-rx,-rz),(rx,rz))]
    return yf
def mo_boule(m,x,y,z,r,h,co,n=8):m.tour(x,z,[(0,y+h),(r*.62,y+h*.86),(r,y+h*.45),(r*.80,y+h*.12),(0,y)],co,n)
def terrasse(m,a,b,y,co,rng,niv=0,bal=False):
    """toit plat, parapet au bord roule, ou balustres"""
    r=getattr(m,'r',.3);h=.95 if bal else .62;f=[(.80,.62,.50,0),(.84,.74,.62,0),(.78,.70,.62,0)][int(abs(a*7+b*3))%3];balaye(m,a-.1,b-.1,r,[(0,y+.02),(-.01,y+.03)],co,4,f);T=lambda y0,y1:[(.02,y0),(.05,y1-.13),(.11,y1-.09),(.12,y1-.03),(.06,y1+.03),(-.12,y1+.03),(-.2,y1-.04),(-.19,y0)]
    if bal and niv<1:
        balaye(m,a,b,r,T(y,y+.17),co,4);balaye(m,a,b,r,[(.0,y+h-.2)]+T(y+h-.2,y+h)[1:],co,4);A=contour(a-.07,b-.07,r,2,.62)
        for x,z,_,_ in A:m.tour(x,z,[(.06,y+.14),(.13,y+.34),(.06,y+h-.16)],co,4)
    else:balaye(m,a,b,r,T(y,y+h) if niv<1 else [(.03,y),(.08,y+h-.05),(.02,y+h),(-.18,y+h),(-.19,y)],co,4 if niv<1 else 2)
def comble(m,a,b,y,H,co,e=1.1):
    """comble brise au galbe rond, dessus plat"""
    r=getattr(m,'r',.3)+.15;balaye(m,a,b,r,[(0,y),(-.10,y+H*.3),(-.30,y+H*.62),(-.62,y+H*.86),(-e,y+H)],co,4,tuple(min(1,k*1.14) for k in co[:3])+(0,));balaye(m,a,b,r,[(-.55,y+H*.84),(-.50,y+H*.93),(-.62,y+H*.99),(-.8,y+H*.97)],tuple(min(1,k*1.25) for k in co[:3])+(0,),4)
def cheminee(m,x,y,z,h,rng):
    galet(m,x-.45,x+.45,y-1.2,y+h,z-.3,z+.3,(.92,.84,.72,0),.16,2);balaye(m,.45,.3,.16,[(0,y+h-.3),(.09,y+h-.24),(.09,y+h-.12),(0,y+h-.06)],(.95,.88,.78,0),2,cx=x,cz=z)
    for d in(-.2,.2):m.tour(x+d,z,[(.11,y+h),(.09,y+h+.36),(.0,y+h+.36)],(.80,.42,.28,0),7)
def linge(m,f,x0,x1,y,rng):
    """le linge qui seche entre deux fenetres"""
    g=M();g.barre((x0,y,.42),(x1,y,.42),.012,(.85,.85,.82,0),3)
    for x in np.arange(x0+.15,x1-.35,.42):
        c=[(.98,.97,.94,0),(.55,.70,.85,0),(.93,.60,.55,0),(.97,.85,.50,0),(.98,.97,.94,0)][rng.integers(5)];h=.4+.35*rng.random()
        for s in(1,-1):g.quad((x,y-h,.42+s*.004),(x+.34,y-h,.42+s*.004),(x+.34,y,.42+s*.004),(x,y,.42+s*.004),c,(0,.2,s))
    f.pose(g)
def arcade_(m,av,l,h,x,k,rng,niv):
    """sous l'arcade : vitrine eclairee, porte de bois et nom peint"""
    c=[(.46,.20,.17,0),(.17,.36,.30,0),(.18,.32,.46,0),(.40,.27,.17,0)][rng.integers(4)];g=M();a=l/2-.12;g.boite(-a,a,0,.55,.03,.10,c,.02);g.quad((-a,.55,.05),(a*.1,.55,.05),(a*.1,h-.45,.05),(-a,h-.45,.05),(.80,.72,.50,0) if k else VERRE,(0,0,1));g.quad((a*.2,.1,.05),(a,.1,.05),(a,h-.45,.05),(a*.2,h-.45,.05),VERRE,(0,0,1));g.boite(a*.1,a*.2,0,h-.4,.04,.11,c,0);g.boite(-a,a,h-.45,h,.04,.13,c,.03)
    if niv<1:
        for q in np.linspace(-a*.85,-a*.05,4):g.tour(q,.07,[(.0,.95),(.09,.85),(.10,.68),(.07,.57)],[(.90,.72,.38,0),(.80,.30,.25,0),(.50,.66,.42,0),(.93,.90,.82,0)][rng.integers(4)],5,-1.5,1.5)
    av.pose(g)
TOIT={}
AUTOUR=['boulangerie','tailleur','librairie','café','coiffeur','fleuriste','photographe','pâtisserie','tabac','épicerie','artisan','chapelier']
def petit(m,st,w,l,h,R,rng,tu,vo,enc,niv):
    """les batiments des cours : ateliers a verriere, petites maisons, remises"""
    a,b=w/2,l/2;F=[Face(m,(0,0,b),(1,0,0),(0,0,1)),Face(m,(0,0,-b),(-1,0,0),(0,0,-1))];cd=Face(m,(a,0,0),(0,0,-1),(1,0,0));cg=Face(m,(-a,0,0),(0,0,1),(-1,0,0));bo_=R((.36,.24,.15,0),(.20,.40,.34,0),(.22,.34,.46,0),(.52,.24,.18,0))
    if st=='atelier':
        murs(m,a,b,-.6,h,.4,MUR,(.6,(.76,.52,.42,0)));n=max(1,int(w/3.4))
        for i in range(n):      # une grande porte de bois, des verrieres a petits carreaux
            x=(i+.5)*w/n-a;g=M();lw=w/n-.7
            if i==0:
                poly(g,arc(-lw/2,lw/2,0,h*.8,.3,7),.03,bo_);cadre(g,arc(-lw/2,lw/2,0,h*.8,.3,7),.16,0,.12,enc);g.boite(-.03,.03,0,h*.78,.03,.10,tuple(c*.6 for c in bo_[:3])+(0,),0)
                for s in(-1,1):g.quad((s*lw*.25-lw*.18,h*.46,.05),(s*lw*.25+lw*.18,h*.46,.05),(s*lw*.25+lw*.18,h*.70,.05),(s*lw*.25-lw*.18,h*.70,.05),VERRE,(0,0,1))
            else:
                g.quad((-lw/2,1.0,.03),(lw/2,1.0,.03),(lw/2,h*.82,.03),(-lw/2,h*.82,.03),VERRE,(0,0,1));cadre(g,[(-lw/2,1.0),(lw/2,1.0),(lw/2,h*.82),(-lw/2,h*.82)],.12,0,.10,enc);g.boite(-lw/2-.1,lw/2+.1,.88,1.0,0,.18,enc,.03)
                if niv<1:
                    for x_ in np.linspace(-lw/2,lw/2,5)[1:-1]:g.boite(x_-.025,x_+.025,1,h*.82,.03,.07,FER,0)
                    g.boite(-lw/2,lw/2,h*.55,h*.55+.05,.03,.07,FER,0)
            o=F[0].o.copy();F[0].o=o+F[0].u*x;F[0].pose(g);F[0].o=o
        pe=.30;yf=toit2(m,a,b,h,pe,tu,.35,niv);TOIT.update(k=1,pe=pe,c=tu[:3])
        for s in((1,-1) if niv<2 else ()):       # verriere sur le toit
            q=[(-a*.5,h+pe*b*.32+.22,s*b*.68),(a*.5,h+pe*b*.32+.22,s*b*.68),(a*.5,h+pe*b*.74+.22,s*b*.26),(-a*.5,h+pe*b*.74+.22,s*b*.26)];m.quad(*q,(.60,.76,.82,0),(0,1,s*pe))
        return
    ne=max(1,int(round(h/3.1)));he=h/ne;murs(m,a,b,-.6,h,.45,MUR);nb=max(1,int(round(w/2.7)));g1=fenetre(.95,1.35,vo,enc,0,1,1,1,1,None,None,niv);g2=fenetre(.85,1.2,vo,enc,0,1,0,1,0,None,None,1);ip=int(rng.integers(nb))
    for e in range(ne):
        for i in range(nb):
            x=(i+.5)*w/nb-a
            for f,g in zip(F,(g1,g2)):
                o=f.o.copy();f.o=o+f.u*x+[0,e*he+.95,0]
                if f is F[0] and e==0 and i==ip:f.o=o+f.u*x;f.pose(porte(1.05,2.2,bo_,R(0,.3),enc,niv))
                else:f.pose(g)
                f.o=o
        for f in(cd,cg):f.o[1]=e*he+.95;f.pose(g2);f.o[1]=0
    if ne>1 and niv<1 and rng.random()<.5:linge(m,F[0],-a+.5,a-.5,he+.55,rng)
    pe=.28+.1*rng.random();TOIT.update(k=1,pe=pe,c=tu[:3]);toit2(m,a,b,h,pe,tu,.4,niv);z=(rng.random()-.5)*b
    if niv<2:cheminee(m,a*.5*R(-1,1),h+pe*(b-abs(z)),z,.9,rng)
    if niv<1 and rng.random()<.6:      # treille devant la porte
        x0=(ip+.5)*w/nb-a
        for s in(-1,1):m.barre((x0+s*1.0,-.3,b+1.5),(x0+s*1.0,2.35,b+1.5),.05,(.55,.40,.28,0),4);m.barre((x0+s*1.0,2.4,b),(x0+s*1.0,2.4,b+1.7),.04,(.55,.40,.28,0),4)
        for i in range(6):m.tour(x0+(rng.random()-.5)*2,b+.3+1.2*rng.random(),[(0,2.75),(.28,2.6),(.32,2.45),(.18,2.32)],R((.42,.60,.30,0),(.50,.66,.32,0),(.62,.32,.52,0)),6)
def batir(st,w,l,h,gr,niv=0,isole=False,angle=False,commerce=None):
    FIN[0]=niv<1;TOIT.update(k=0,pe=.3,c=(.80,.62,.50))
    rng=np.random.default_rng(gr);m=M();a,b=w/2,l/2;R=lambda *q:q[rng.integers(len(q))];tu=R(*OPT.get('tuiles',(TUI,TUI,TUI2,TUI3)))
    av=Face(m,(0,0,b),(1,0,0),(0,0,1));ar=Face(m,(0,0,-b),(-1,0,0),(0,0,-1));cd=Face(m,(a,0,0),(0,0,-1),(1,0,0));cg=Face(m,(-a,0,0),(0,0,1),(-1,0,0))
    vo=VOL[rng.integers(len(VOL))];enc=R(PIERRE,BLANC,(.95,.90,.74,0),(.90,.93,.90,0))
    if st in('atelier','cour'):petit(m,st,w,l,h,R,rng,tu,vo,enc,niv);return m.fin()
    if st in('vieux','turin','belle','deco','moderne'):
        h0=min(R(3.5,3.8,4.1),h*.45) if st!='moderne' else 3.3;ne=max(1,int(round((h-h0)/(2.95 if st!='belle' else 3.25))));he=(h-h0)/ne
        rc={'vieux':.38,'turin':.42,'belle':.75,'deco':1.25,'moderne':.6}[st]
        bas=(h0,R((.93,.85,.72,0),(.88,.78,.64,0),(.90,.87,.80,0))) if st in('turin','belle') or rng.random()<.4 else None
        murs(m,a,b,-.6,h,min(rc,a*.3),MUR,bas)
        nb=max(1,int(round(w/{'vieux':2.35,'turin':2.6,'belle':2.75,'deco':3.0,'moderne':3.2}[st])));tr=w/nb;xs=(np.arange(nb)+.5)*tr-a
        lf={'vieux':.95,'turin':1.05,'belle':1.15,'deco':1.5,'moderne':1.9}[st];hf=min(he*.62,{'vieux':1.75,'turin':1.9,'belle':2.15,'deco':1.7,'moderne':2.0}[st])
        # --- rez-de-chaussee
        if st=='turin' and (w>7 and rng.random()<.8 or OPT.get('arcades')):       # arcades
            for x in xs:
                g=M();L=arc(-tr*.36,tr*.36,0,h0-.55,tr*.36,9);poly(g,L,.02,(.30,.25,.22,0));cadre(g,L,.24,0,.14,enc);av.o[0]=x;av.pose(g);arcade_(m,av,tr*.72,h0-.55-tr*.36,x,commerce,rng,niv)
            av.o[0]=0
        else:
            ip=rng.integers(nb);lib=[i for i in range(nb) if i!=ip] if nb>1 else []
            av.o[0]=xs[ip];av.pose(porte(min(1.35,tr*.62),2.75 if h0>3.4 else 2.45,R((.36,.24,.15,0),(.18,.35,.28,0),(.20,.30,.42,0),(.45,.18,.15,0)),R(0,.35,.6),enc,niv))
            i=0;com=(rng.random()<(.8 if st!='moderne' else .9)) if commerce is None else bool(commerce);faits=0;hotel=commerce in('hôtel','casino','banque','grand magasin')
            while i<len(lib):
                j=i
                while j+1<len(lib) and lib[j+1]==lib[j]+1 and j-i<2 and rng.random()<.75:j+=1
                x=(xs[lib[i]]+xs[lib[j]])/2;l_=(j-i+1)*tr-.35;av.o[0]=x
                if com and l_>1.7:av.pose(devanture(l_,h0-.38,commerce if commerce and (not faits or hotel) else AUTOUR[rng.integers(len(AUTOUR))],rng,niv));faits+=1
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
                v=None if st=='moderne' or OPT.get('nu') else vo
                ga=FER if (st=='belle' and not pf and (OPT.get('nu') or rng.random()<.5)) else None;ja=int(rng.integers(1,9)) if niv<1 and not pf and rng.random()<(.16 if st=='vieux' else .06) else None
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
            for F in((cd,cg) if isole else [q for q,k in((cd,1),(cg,2)) if int(angle)&k]):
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
            if OPT.get('comble',rng.random()<.45):       # comble brise, ardoise ou zinc
                c=R((.44,.50,.56,0),(.40,.44,.50,0),(.52,.56,.58,0));TOIT.update(k=3,pe=.3,c=c[:3]);mh=2.7;comble(m,a-.05,b-.05,h+.2,mh-.2,c)
                for x in xs:
                    g=M();g.boite(-.62,.62,0,1.75,-1.1,.12,enc,.04);poly(g,arc(-.42,.42,.18,1.35,.42,7),.13,VERRE);g.boite(-.75,.75,1.72,1.9,-1.1,.24,enc,.05);av.o[0]=x;av.o[1]=h+.35;av.o[2]=b-.25;av.pose(g)
                av.o[:]=(0,0,b)
                cheminee(m,a*.5*R(-1,1),h+mh,0,1.0,rng)
            else:terrasse(m,a,b,h+.2,enc,rng,niv,True)
            if (int(angle)&5==1 or rng.random()<(.13 if int(angle)&4 else .16)) and w>9:       # rotonde d'angle et son dome
                r=1.75;x=(a-r*.55)*(1 if int(angle)&5==1 else R(-1,1));z=b-r*.55;m.tour(x,z,[(r,h0),(r,h+.1),(r+.3,h+.15),(r+.3,h+.45),(r,h+.5),(r,h+2.0),(r+.25,h+2.05),(r+.25,h+2.25)],MUR if True else enc,20);c=R((.42,.56,.55,0),(.46,.50,.56,0),(.80,.45,.32,0))
                m.tour(x,z,[(r+.2,h+2.25),(r*1.02,h+2.9),(r*.80,h+3.7),(r*.45,h+4.3),(.22,h+4.55),(.16,h+5.0),(.0,h+5.5)],c,20)
                for e in range(ne+1):
                    for t in(-.75,0,.75) if x>0 else(.75,0,-.75):
                        t2=t+.35*np.sign(x);F=Face(m,(x+r*np.sin(t2),h0+e*he+.5 if e<ne else h+.55,z+r*np.cos(t2)),(np.cos(t2),0,-np.sin(t2)),(np.sin(t2),0,np.cos(t2)));F.pose(fenetre(.72,min(hf,1.7) if e<ne else 1.2,None,enc,.36,1,0,niv=niv))
        elif st=='deco':
            bandeau(m,a,b,h-.1,.22,.22,enc);terrasse(m,a,b,h+.1,MUR,rng,niv)
            for y in(h-.75,h-.5):bandeau(m,a,b,y,.08,.05,enc)
        else:
            terrasse(m,a,b,h,(.93,.92,.88,0),rng,niv);galet(m,-a*.35,a*.05,h,h+2.2,-b*.5,b*.1,(.90,.88,.84,0),.5)
    else:      # villas : volumes composes, tour ou loggia, perron
        ne=max(1,int(round(h/3.1)));he=h/ne;murs(m,a,b,-.6,h,.7,MUR,(.7,R((.78,.70,.60,0),(.86,.80,.70,0))));nb=max(2,int(round(w/3.0)));tr=w/nb;xs=(np.arange(nb)+.5)*tr-a;tt=rng.random()<.42 and w>8;sx_=R(-1,1);ip=rng.integers(nb) if not tt else (0 if sx_>0 else nb-1) if nb<3 else nb//2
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
        if tt:       # petite tour carree
            t=1.75;sx=sx_;x=sx*(a-t+.35);z=b-t+.35;ht=h+2.7;tm=M();murs(tm,t,t,-.6,ht,.5,MUR,(.7,(.82,.75,.65,0)));toit4(tm,t,t,ht,.55,tu,.55,niv);bandeau(tm,t,t,ht-.35,.22,.14,enc)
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
