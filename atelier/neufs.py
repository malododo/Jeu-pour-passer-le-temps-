# neufs.py entree sortie : les 10 trains et les 27 bus refaits a la main (atelier/trains), en trois finesses, dans un seul petit fichier
import numpy as np,json,zlib,sys,subprocess,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mobiles import mobiles
from scipy.spatial import cKDTree
E,O=sys.argv[1:3]
# forme du jeu : (fichier, trains ou bus)
BUS={'dedion':'b-dedion','schh':'b-schneider','kx':'b-kx','pn':'b-pn','tn4':'b-tn4','tn4h':'b-tn4h','c23':'b-c23','r4190':'b-r4190','s8':'b-s8','chausson':'b-ap52','aph':'b-aph','s45':'b-s45','pcm':'b-pcm','o305':'b-o305','o305g':'b-o305g','s215':'b-s215','sg220':'b-sg220','fr1':'b-fr1','o405':'b-o405','gx77':'b-gx77','tracer':'b-tracer','a300':'b-a300','o405n':'b-o405n','gx317':'b-gx317','gx217':'b-gx217','citaro':'b-citaro','gx317g':'b-gx317g'}
TR={'pacific':'pac','bugatti':'bug','r141':'r141','x3800':'pic','cc7107':'cc71','bb9200':'bb92','cc6500':'cc65','rtg':'rtg-m','tgv':'tgvse-m','tgvdx':'tgvdx-m','vt':'tgvse','vdd':'tgvdx','vrtg':'rtg','tgva':'tgvatl-m','vta':'tgvatl','tgvr':'tgvres-m','vr':'tgvres','vinox':'w-mistral','vgc':'w-confort','v3':'w-corail','vl':'w-lits'}
FE={'char1':'b-char1','char2':'b-char2','char3':'b-char3','geants':'b-geants','gp1a':'b-gp1','gp1b':'b-gp1','gp2a':'b-gp2','gp2b':'b-gp2','paille':'b-paille','tribune':'b-tribune'}
REM={'vt':('tgvse-m',15.7),'vdd':('tgvdx-m',15.7),'vrtg':('rtg-m',20.9),'vta':('tgvatl-m',15.7),'vr':('tgvres-m',15.7)}      # voitures : ce qui suit la motrice, a la longueur du jeu
def orienter(P,I,caisse=True):
    # chaque piece montre son exterieur : des rayons partent des deux cotes, le bon cote est celui d'ou l'on voit le ciel
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components as cc
    T=P[I];a=np.linalg.norm(np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]),axis=1);I=I[a>1e-8].copy();a=a[a>1e-8];T=P[I]
    n0,vp=cc(coo_matrix((np.ones(len(I)*2),(np.r_[I[:,0],I[:,1]],np.r_[I[:,1],I[:,2]])),shape=(len(P),len(P))),directed=False);f=vp[I[:,0]];rg=np.random.default_rng(1);o=np.argsort(f,kind='stable');b=np.r_[0,np.where(np.diff(f[o]))[0]+1,len(o)];R=[];W=[]
    for k,(x,y) in enumerate(zip(b[:-1],b[1:])):
        w=o[x:y];z=rg.choice(w,min(len(w),26),replace=False,p=a[w]/a[w].sum()) if len(w)>26 else w;R.extend(z);W.extend([k]*len(z))
    open('/tmp/neuf/d.in','wb').write(np.array([len(I),len(R)],'<i4').tobytes()+T.astype('<f4').tobytes()+np.array(R,'<i4').tobytes());subprocess.check_call(['/tmp/dehors','/tmp/neuf/d.in','/tmp/neuf/d.out']);O=np.fromfile('/tmp/neuf/d.out','<i4').reshape(-1,2);S=np.zeros((len(b)-1,2));np.add.at(S,np.array(W),O);nb=0;caches=0
    g=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);m=T.mean(1);garde=np.ones(len(I),bool);DB=[]
    for k,(x,y) in enumerate(zip(b[:-1],b[1:])):
        w=o[x:y];t=S[k].sum()
        if t==0 and a[w].sum()/2<.12:caches+=1;garde[w]=False;continue
        v=S[k,0]-S[k,1]
        # presque autant des deux cotes : une peau recouverte par ses vitres. Elle regarde a l'oppose de l'axe du vehicule
        if abs(v)<=.35*t:c=np.stack([np.clip(m[w,0],P[:,0].min()+1.2,P[:,0].max()-1.2),np.full(len(w),1.5),np.zeros(len(w))],1);h=((m[w]-c)*g[w]).sum()/(np.linalg.norm(m[w]-c,axis=1)*np.linalg.norm(g[w],axis=1)).sum();v=h if abs(h)>.25 else v
        if v<0:I[w]=I[w][:,[0,2,1]];nb+=1
        # grande peau cousue de deux moities : on verifie chaque face
        if caisse and a[w].sum()/2>3 and P[:,1].max()>2.5:
            tt=P[I[w]];gg=np.cross(tt[:,1]-tt[:,0],tt[:,2]-tt[:,0]);c=np.stack([np.clip(m[w,0],P[:,0].min()+1.2,P[:,0].max()-1.2),np.full(len(w),1.5),np.zeros(len(w))],1);r=m[w]-c;h=(r*gg).sum(1)/np.maximum(1e-9,np.linalg.norm(r,axis=1)*np.linalg.norm(gg,axis=1));z=w[h<-.10];I[z]=I[z][:,[0,2,1]]
        # grande piece dont le bon cote reste douteux : dessinee des deux cotes
        if abs(S[k,0]-S[k,1])<=.35*t and a[w].sum()/2>.4:DB.append(I[w][:,[0,2,1]].copy())
    I=np.concatenate([I[garde]]+DB)
    return I,nb,caches,len(b)-1
def normales(P,I,seuil=.76):
    # arete vive au-dela de 40 degres, sinon arrondi doux
    T=P[I];g=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);a=np.linalg.norm(g,axis=1);ok=a>1e-9;I=I[ok];g=g[ok];u=g/a[ok][:,None]
    _,q=np.unique(np.round(P*1000).astype(int),axis=0,return_inverse=True);q=q.reshape(-1);co=I.reshape(-1);f=np.repeat(np.arange(len(I)),3);k=q[co];o=np.argsort(k,kind='stable');N=np.zeros((len(co),3));b=np.r_[0,np.where(np.diff(k[o]))[0]+1,len(o)]
    for x,y in zip(b[:-1],b[1:]):
        w=o[x:y];F=f[w];U=u[F];m=(U@U.T)>seuil;N[w]=m@g[F]
    N/=np.maximum(1e-9,np.linalg.norm(N,axis=1))[:,None];return co,N
def teinte(P,C,I):
    # la carrosserie prend la couleur de la compagnie : la couleur vive qui couvre le plus de surface
    T=P[I];a=np.linalg.norm(np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]),axis=1);c=C[I[:,0]];s=c.max(1)-c.min(1);v=(s>38)&(np.abs(c-np.array([140,190,205])).max(1)>42)
    if not v.any():return None
    k=np.round(c[v]/6).astype(int);U,j=np.unique(k,axis=0,return_inverse=True);j=j.reshape(-1);w=np.bincount(j,a[v]);return c[v][j==w.argmax()].mean(0),w.max()/a.sum()
def lointain(P,C,I,N=14):
    # vue de loin : une coque simple, decoupee en tranches, chaque case prend la couleur moyenne du vrai modele a cet endroit
    rg=np.random.default_rng(3);T=P[I];g=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);a=np.linalg.norm(g,axis=1);k=rg.choice(len(I),60000,p=a/a.sum());u,v=rg.random((2,60000));w=u+v>1;u[w]=1-u[w];v[w]=1-v[w];q=T[k,0]*(1-u-v)[:,None]+T[k,1]*u[:,None]+T[k,2]*v[:,None];n=np.abs(g[k]/a[k][:,None]);c=C[I[k,0]]
    x0,x1=P[:,0].min(),P[:,0].max();b=np.clip(((q[:,0]-x0)/(x1-x0)*N).astype(int),0,N-1);H=[];W=[]
    for i in range(N):
        m=b==i;y=q[m,1];z=np.abs(q[m,2]);h=np.linspace(.3,y.max(),30);larg=np.array([np.percentile(z[np.abs(y-e)<.12],90) if (np.abs(y-e)<.12).sum()>25 else 0 for e in h]);W.append(np.percentile(z,93));ok=np.where(larg>.45*W[-1])[0];H.append(h[ok[-1]] if len(ok) else .6*y.max())
    H=np.array(H);W=np.array(W);Hs=np.r_[H[0]*.94,(H[1:]+H[:-1])/2,H[-1]*.94];Ws=np.r_[W[0]*.8,(W[1:]+W[:-1])/2,W[-1]*.8];X=np.linspace(x0,x1,N+1)
    prof=[(.12,.94),(.34,1),(.58,1),(.86,.97),(1.,.66)];VP=[];VC=[];VN=[];F=[]
    def quad(p,co,no):
        o=len(VP);VP.extend(p);VC.extend([co]*4);VN.extend([no]*4);F.extend([(o,o+1,o+2),(o,o+2,o+3)])
    for i in range(N):
        m=b==i
        for sg in(1,-1):
            for (y0,w0),(y1,w1) in zip(prof[:-1],prof[1:]):
                e=m&(q[:,2]*sg>.62*W[i])&(q[:,1]>=y0*H[i])&(q[:,1]<y1*H[i]) if y1<1 else m&(n[:,1]>.35)&(q[:,1]>.8*H[i]);e=e if e.sum()>8 else m&(q[:,1]>=y0*H[i]-.2)&(q[:,1]<y1*H[i]+.2);co=np.r_[c[e].mean(0) if e.any() else c[m].mean(0),0];t=np.median(AL[I[k,0]][e]) if e.any() else 0;co[3]=255*(t>.5)
                quad([(X[i],y0*Hs[i],sg*w0*Ws[i]),(X[i+1],y0*Hs[i+1],sg*w0*Ws[i+1]),(X[i+1],y1*Hs[i+1],sg*w1*Ws[i+1]),(X[i],y1*Hs[i],sg*w1*Ws[i])],co,(0,.7,.7*sg) if y1==1 else (0,.05,sg))
        e=m&(n[:,1]>.5)&(q[:,1]>.8*H[i]);e=e if e.any() else m;quad([(X[i],Hs[i],-.66*Ws[i]),(X[i],Hs[i],.66*Ws[i]),(X[i+1],Hs[i+1],.66*Ws[i+1]),(X[i+1],Hs[i+1],-.66*Ws[i+1])],np.r_[c[e].mean(0),255*(np.median(AL[I[k,0]][e])>.5)],(0,1,0))
    for i,j,sg in((0,0,-1),(N,N-1,1)):
        for (y0,w0),(y1,w1) in zip(prof[:-1],prof[1:]):
            e=(b==j)&(n[:,0]>.4)&(q[:,1]>=y0*H[j])&(q[:,1]<y1*H[j]);e=e if e.sum()>4 else b==j;quad([(X[i],y0*Hs[i],-w0*Ws[i]),(X[i],y0*Hs[i],w0*Ws[i]),(X[i],y1*Hs[i],w1*Ws[i]),(X[i],y1*Hs[i],-w1*Ws[i])],np.r_[c[e].mean(0),255*(np.median(AL[I[k,0]][e])>.5)],(sg,0,0))
    return np.array(VP,'f4'),np.array(VN,'f4'),np.array(VC,'f4')/255,np.array(F)
AL=None
def lot():
    global AL
    L=[];CO={}
    for ix,(D,p) in enumerate(((BUS,'b_'),(TR,'v_'),(FE,'x_'))):
        for k,f in D.items():
            z=np.load(f'{E}/{f}.npz');P,C,I=z['P'].astype(float),z['C'].astype(float),z['I'];P=P-np.array([(P[:,0].min()+P[:,0].max())/2,0,0]);al=np.zeros(len(P))
            if k in REM:
                q=np.load(f'{E}/{REM[k][0]}.npz');n,t=len(q['P']),len(q['I']);P,C,I=z['P'][n:].astype(float),z['C'][n:].astype(float),z['I'][t:]-n;P=P-np.array([(P[:,0].min()+P[:,0].max())/2,0,0]);P[:,0]*=REM[k][1]/np.ptp(P[:,0])/.8;al=np.zeros(len(P))
            if ix==0:
                t=teinte(P,C,I)
                if t:
                    c0,part=t;m=np.abs(C-c0).max(1)<16;lum=lambda c:c@[.3,.55,.15];C=C.copy();r=np.clip(lum(C[m])/lum(c0),.6,1.25);C[m]=np.clip(r[:,None]*225,0,255);al[m]=1;CO[k]='#%02x%02x%02x'%tuple(int(round(v)) for v in c0);print(k,CO[k],'%.0f %%'%(part*100))
                lim=(5900,1500,280)
            elif ix==1:P=P*[.8,.88,.95];lim=(11900,2450,295)
            else:
                if k[:2]=='gp':
                    q=(P[I].mean(1)[:,2]>1.05)==(k[3]=='b');I=I[q];u,v=np.unique(I,return_inverse=True);P,C=P[u],C[u];I=v.reshape(-1,3);al=al[u];P=P-np.array([(P[:,0].min()+P[:,0].max())/2,0,(P[:,2].min()+P[:,2].max())/2])
                lim=(2600,900,280) if k[:2]=='gp' or k=='paille' else (6900,1800,280)
            # roues et bielles : marquees par une transparence a part (0,25), pour rester entieres quand on allege
            MO,nr,nbi=mobiles(P,I,k,ix==1) if k not in('geants','paille','tribune') else (np.zeros((len(P),4)),0,0);mo=MO[:,0]!=0;TA=al.copy();al=np.where(mo,.25,al);print('  roues',nr,'bielles',nbi)
            I,nb,ouv,np_=orienter(P,I,p!="x_");print(p+k,'pieces',np_,'retournees',nb,'jamais vues',ouv);co,N=normales(P,I);AL=al;L.append((p+k,P[co],N,np.c_[C[co]/255,al[co]],lim,lointain(P,C,I),(P[mo].astype('f4'),MO[mo],TA[mo])))
    return L,CO
def oct(n):
    n=n.astype('f4');n=n/np.maximum(1e-6,np.abs(n).sum(1))[:,None];a=n[:,0].copy();b=n[:,1].copy();m=n[:,2]<0;a[m]=(1-np.abs(n[m,1]))*np.where(n[m,0]>=0,1,-1);b[m]=(1-np.abs(n[m,0]))*np.where(n[m,1]>=0,1,-1);return np.stack([np.round((a*.5+.5)*65535),np.round((b*.5+.5)*65535)],1).astype('<u2')

def boucher(P,N,C,I,k,q):
    # une face vue de dos en premier plan laisse un trou dans le jeu : on lui ajoute son envers (atelier/bouche.c)
    def voir():
        open('/tmp/neuf/b.in','wb').write(np.array([len(P),len(I)],'<i4').tobytes()+P.astype('<f4').tobytes()+I.astype('<i4').tobytes());t=float(subprocess.check_output(['/tmp/bouche','/tmp/neuf/b.in','/tmp/neuf/b.out']));return t,np.fromfile('/tmp/neuf/b.out','<i4')
    t0,v=voir();w=np.flatnonzero(v>=(4 if q==0 else 8));J=I[w][:,[0,2,1]]
    if len(w):
        u,j=np.unique(J,return_inverse=True);J=j.reshape(-1,3)+len(P);P,N,C=np.r_[P,P[u]],np.r_[N,-N[u]],np.r_[C,C[u]];I=np.r_[I,J]
    t1,_=voir();print('  bouche',k,q,'%.2f %% -> %.2f %%, %d faces'%(t0,t1,len(w)));return P.astype('f4'),N.astype('f4'),C.astype('f4'),I.astype('<u4')
L,CO=lot()
with open('/tmp/neuf/n.in','wb') as F:
    F.write(np.array([len(L)],'<i4').tobytes())
    for k,P,N,C,lim,*_ in L:
        F.write(np.array([len(P),len(P),*lim],'<i4').tobytes());F.write(P.astype('<f4').tobytes());F.write(N.astype('<f4').tobytes());F.write(C.astype('<f4').tobytes());F.write(np.arange(len(P)).astype('<u4').tobytes())
subprocess.check_call(['/tmp/neufsc','/tmp/neuf/n.in','/tmp/neuf/n.out'])
d=open('/tmp/neuf/n.out','rb').read();p=0;T={};B=[];o=0
for k,*_,LO,MB in L:
    e=[];tr=[]
    for q in range(3):
        n,m=map(int,np.frombuffer(d,'<i4',2,p));p+=8;P=np.frombuffer(d,'<f4',n*3,p).reshape(-1,3);p+=n*12;N=np.frombuffer(d,'<f4',n*3,p).reshape(-1,3);p+=n*12;C=np.frombuffer(d,'<f4',n*4,p).reshape(-1,4);p+=n*16;I=np.frombuffer(d,'<u4',m,p).reshape(-1,3).copy();p+=m*4
        if q==2:P,N,C,I=LO[0],LO[1],LO[2],LO[3].copy();n,m=len(P),I.size
        g=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);s=(g*N[I].sum(1)).sum(1)>0;I[s]=I[s][:,[0,2,1]]
        if q<2:P,N,C,I=boucher(P,N,C,I,k,q);n,m=len(P),I.size
        # de pres, chaque point de roue ou de bielle sait autour de quoi il tourne ; ailleurs il redevient ordinaire
        X=b'';fl=np.abs(C[:,3]-.25)<.01
        if fl.any():
            C=C.copy();_,j=cKDTree(MB[0]).query(P[fl]);C[fl,3]=MB[2][j]
            if q==0:Z=np.zeros((n,4),'<f4');Z[fl]=MB[1][j];X=Z
        cu=np.round(np.clip(C,0,1)*255).astype('u1');cu=cu.tobytes() if q or not len(X) else np.c_[cu,np.frombuffer(X.tobytes(),'u1').reshape(n,16)].tobytes()
        r=(np.round(P*512)/512).astype('<f4').tobytes()+oct(N).tobytes()+cu+I.astype('<u2').tobytes();z=zlib.compress(r,9);e.append([o,len(z),len(r),n,m,*[round(float(v),3) for v in P.min(0)],*[round(float(v),3) for v in P.max(0)],2 if len(X) else 1]);B.append(z);o+=len(z);tr.append(m//3)
    T[k]=e;print(k,tr,[round(float(e[0][8+i]-e[0][5+i]),2) for i in range(3)])
open(O+'/neufs.mp4','wb').write(b''.join(B));json.dump({'formes':T,'couleurs':CO},open(O+'/neufs.json','w'),separators=(',',':'));print(len(L),'formes',o/1e6,'Mo')

# fiches : annees et places du plan ; prix et frais dans la suite des bus deja en jeu
F="""dedion|Autobus De Dion-Bouton|1911|1930|33|31|7.2|21000|1800|Des centaines à Paris avant 1914.
schh|Autobus Schneider H|1922|1938|38|38|7.7|26000|2000|Le bus parisien des années folles, roues en fonte.
kx|Autobus Renault KX|1924|1940|42|38|7.9|28000|2100|Le premier Renault commandé pour Paris.
pn|Autobus Renault PN|1927|1950|48|39|8.2|32000|2300|Plancher bas, on monte par l’arrière.
tn4|Autobus Renault TN4|1931|1971|55|50|9|36000|2700|Long capot et plate-forme ouverte.
tn4h|Autobus Renault TN4H|1935|1971|58|50|9|39000|2800|Sa plate-forme est fermée : on voyage au chaud.
c23|Car Citroën 23|1935|1960|65|18|6.6|24000|1900|Petit car des villages et des montagnes.
r4190|Car Renault R4190|1949|1970|70|45|9.7|48000|3200|Rustique, il a roulé très longtemps.
s8|Car Setra S 8|1951|1972|85|43|9.8|62000|3600|Sans châssis séparé : plus léger, plus rapide.
chausson|Car Chausson AP 52|1952|1975|75|45|10.2|52000|3400|Le célèbre « nez de cochon ».
aph|Autobus Chausson APH|1953|1975|62|65|10.2|54000|3300|La version pour Paris, à trois portes.
s45|Car Saviem S45|1964|2005|80|60|9.6|62000|3500|Le car scolaire de toute une génération.
pcm|Autobus Berliet PCM|1965|1994|65|78|11.1|74000|4000|Le grand pare-brise des rues de Paris.
o305|Autobus Heuliez-Mercedes O 305|1976|2005|72|96|11.2|94000|4400|Nantes, Bordeaux et Aix l’ont adopté.
s215|Car Setra S 215 HD|1977|2010|110|51|12.1|140000|5600|Le grand voyage, assis en hauteur.
sg220|Autobus articulé Saviem SG 220|1978|2008|75|150|16.7|158000|7700|Trois portes, une longue avenue pour lui.
o305g|Autobus articulé O 305 G|1979|2010|75|155|17.4|164000|7800|Dix-sept mètres et quatre portes.
fr1|Car Renault FR1|1983|2018|110|51|12.1|160000|5800|Grand tourisme, pour les longues distances.
o405|Autobus Mercedes O 405|1984|2015|78|100|11.7|108000|4700|Rare en France : Lille et Narbonne.
gx77|Petit bus Heuliez GX 77 H|1990|2020|70|60|9.3|78000|3300|Il se faufile dans les rues étroites.
tracer|Car Renault Tracer|1991|2020|95|59|12.1|128000|4900|Il remplace le bon vieux S45.
a300|Autobus Van Hool A300|1992|2020|75|100|12.1|128000|4900|Plancher très bas, venu de Belgique.
o405n|Autobus Mercedes O 405 N|1993|2020|78|100|11.9|126000|4900|Plancher bas : Marseille, Rouen, Cannes.
gx317|Autobus Heuliez GX 317|1994|2028|75|102|12.1|130000|5000|Une carrosserie légère, un plancher bas.
gx217|Autobus Heuliez GX 217|1996|2030|75|104|12.1|134000|5000|Trois portes : on monte plus vite.
citaro|Autobus Mercedes Citaro|1998|2035|80|105|12.1|142000|5100|Bientôt partout en France.
gx317g|Autobus au gaz Heuliez GX 317|1998|2032|75|100|12.1|150000|4300|Sept réservoirs sur le toit, moins de fumée."""
S='donnees/tout/sim.json';J=json.load(open(S));R=J['rveh'];ix={v['id']:v for v in R}
for l in F.split('\n'):
    i,n,y,fin,vm,cap,ln,p_,run,de=l.split('|');v=ix.get(i)
    if v is None:v={'id':i};R.append(v)
    for q in('reg',):v.pop(q,None)
    v.update(n=n,y=int(y),fin=int(fin),vmax=int(vm),cap=int(cap),len=float(ln),p=int(p_),run=int(run),mod='bus11',desc=de)
    if i in CO:v['liv']=CO[i]
R.sort(key=lambda v:v['y']);V={v['id']:v for v in J['veh']}
for i,q in {'bugatti':dict(vmax=140,cap=48),'x3800':dict(cap=62,len=17.5),'cc7107':dict(len=15.2),'bb9200':dict(len=13),'cc6500':dict(len=16.2),'pacific':dict(len=18),'r141':dict(len=19.3)}.items():V[i].update(q)
if 'rtg' not in V:J['veh'].append({'id':'rtg','k':'loco','n':'Turbotrain RTG','y':1973,'vmax':160,'pw':1700,'wt':66,'len':20.8,'p':520000,'run':52000,'mod':'railcar1','col':'#e6702e','cap':52,'cg':'pax','len0':26});J['veh'].append({'id':'vrtg','k':'wag','n':'Voiture RTG','y':1973,'vmax':160,'wt':40,'len':20.4,'p':140000,'run':4200,'cap':80,'cg':'pax','mod':'coach3','col':'#e6702e','len0':25.5})
J['formes'].update(T);json.dump(J,open(S,'w'),ensure_ascii=False,separators=(',',':'));print('fiches',len(R),len(J['veh']))
