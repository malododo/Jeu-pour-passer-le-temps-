# plan_nice.py source sortie : redessine Nice a la main. Terrain, rues, ponts, immeubles et arbres. Tout le reste de la France est garde tel quel.
import numpy as np,cv2,sys,os,shutil
sys.path.insert(0,__file__.rsplit('/',1)[0]);from geo import *
S,O=sys.argv[1],sys.argv[2];os.makedirs(O,exist_ok=True)
for f in os.listdir(S):shutil.copy(S+'/'+f,O+'/'+f)
def doux(L,pas=4.):
    """courbe souple qui passe par tous les points"""
    P=np.array(L,'f8')
    if len(P)==2:n=max(1,int(np.hypot(*(P[1]-P[0]))/pas));return P[0]+(P[1]-P[0])*np.linspace(0,1,n+1)[:,None]
    Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);o=[]
    for i in range(1,len(Q)-2):
        a,b,c,d=Q[i-1:i+3];n=max(1,int(np.hypot(*(c-b))/pas));t=np.linspace(0,1,n+1)[:-1,None];o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.vstack(o+[P[-1:]])
PAI=[(24345,18290),(24318,18345),(24280,18415),(24235,18490),(24195,18560),(24153,18630),(24112,18705),(24075,18775),(24040,18850),(24018,18910),(24003,18985),(24000,19035)]
COL=(24212,18848,50,92,37.);BOR=(24522,18862,56,100,30.)
E=1.1;AV,RU,RL=(5.4/E,7.6/E,1),(3.6/E,5.2/E,2),(2.4/E,3.0/E,3)       # demi-chaussee, demi-largeur avec trottoirs, rang
R=[ # avenues et quais
('Promenade des Anglais',AV,[(23657.5,19024.1),(23760,19001),(23860,18986),(23945,18974),(24010,18968),(24060,18966),(24130,18967),(24185,18969),(24228,18973),(24262,18962),(24281,18930),(24286,18880),(24287,18800),(24290,18735),(24305,18695),(24362,18682),(24418,18694),(24438,18735),(24441,18800),(24442,18870),(24455,18925),(24490,18953),(24540,18950),(24583.6,18931.3)]),
('Avenue Jean-Médecin',AV,[(24003,18815),(23992,18740),(23984,18690),(23978,18620),(23965,18480),(23957,18385),(23955,18330),(23960,18250),(23972.8,18189.4)]),
('Avenue Thiers',AV,[(23545,18395),(23640,18392),(23740,18388),(23850,18386),(23957,18385),(24060,18390),(24120,18345),(24200,18305),(24244.6,18305.9)]),
('Boulevard Victor-Hugo',AV,[(23552,18705),(23650,18706),(23745,18705),(23870,18700),(23984,18690),(24085,18690)]),
('Quai Saint-Jean-Baptiste',AV,[(24003,18815),(24040,18760),(24085,18690),(24130,18618),(24172,18550),(24215,18480),(24258,18405),(24298,18340),(24329.6,18315)]),
('Boulevard Jean-Jaurès',AV,[(24060,18966),(24066,18890),(24092,18810),(24122,18740),(24152,18682),(24188,18612),(24232,18540),(24276,18470),(24320,18400),(24350,18345)]),
('Boulevard Gambetta',AV,[(23745,19004.4),(23742,18890),(23745,18705),(23742,18540),(23740,18388),(23736,18330),(23735,18270)]),
('Boulevard de la République',AV,[(24188,18612),(24255,18590),(24330,18562),(24420,18548),(24500,18580),(24553.2,18667),(24596.2,18687.2)]),
('Rue Cassini',AV,[(24188,18612),(24228,18655),(24268,18686),(24305,18695)]),
('Avenue de la Californie',AV,[(23533.1,18306.4),(23545,18395),(23548,18500),(23552,18620),(23552,18705),(23562,18790),(23592,18890),(23630,18970),(23657.5,19024.1)]),
('Rue de France',RU,[(23592,18890),(23665,18896),(23742,18890),(23870,18880),(23955,18868),(24003,18815)]),
('Raccord nord',AV,[(24244.6,18305.9),(24290.5,18301.5),(24329.6,18315)])]
for i,z in enumerate((18450,18515,18577,18638)):R.append(('Rue %d'%i,RU,[(23547,z),(23742,z),(23967+i*4,z),({18450:24232,18515:24194,18577:24155,18638:24118}[z],z)]))
for z in(18765,18828):R.append(('Rue',RU,[(23560,z),(23742,z),(23870,z),(23998,z-4 if z<18800 else z-13)]))
for x in(23800,23860,23918):R+=[('Rue',RU,[(x,18330),(x,18386),(x,18560),(x,18700),(x+2,18880),(x+3,{23800:18992.5,23860:18986,23918:18978}[x])])]
for x in(23610,23676):R.append(('Rue',RU,[(x,18330),(x,18392),(x,18560),(x,18706),(x,18893)]+([(x,18935)] if x<23650 else [(x+2,19012)])))
for x in(24036,24096):R.append(('Rue',RU,[(x,18333 if x<24050 else 18342),(x,18390),(x,18638),(x,18690 if x<24050 else 18670)]))
R+=[('Rue',RU,[(23540,18330),(23740,18330),(23955,18330),(24120,18345)]),('Rue',RU,[(23610,18330),(23625,18270),(23735,18270),(23860,18262),(23960,18250),(24040,18262),(24036,18330)])]
for x,a,b in((24330,18470,18688),(24388,18470,18686),(24445,18485,18700)):R.append(('Riquier',RU,[(x,a),(x,b if x<24440 else 18655)]))
R+=[('Riquier',RU,[(24276,18470),(24330,18470),(24388,18470),(24445,18485),(24500,18580)]),('Riquier',RU,[(24240,18527),(24330,18515),(24445,18515)]),('Riquier',RU,[(24228,18655),(24330,18618),(24388,18612),(24445,18612),(24500,18580)]),('Riquier',RU,[(24268,18686),(24330,18652),(24445,18655),(24418,18694)])]
# Mont Boron
R+=[('Mont Boron',RL,[(24442,18870),(24476,18846),(24494,18880),(24520,18905),(24548,18880),(24538,18835),(24505,18812),(24520,18775),(24555.4,18796),(24626.8,18835.2)]),('Mont Boron',RU,[(24445,18655),(24468,18700),(24480,18745),(24520,18775)]),('Mont Boron',RU,[(24500,18580),(24505,18650),(24480,18745)])]
# Vieux-Nice
V=[(24137,18707,24183,18716),(24116,18752,24171,18764),(24100,18791,24162,18803),(24084,18832,24157,18842),(24071,18872,24108,18876),(24063,18936,24160,18938)]
for i,(a,b,c,d) in enumerate(V):R.append(('Cours Saleya' if i==5 else 'Ruelle',RL,[(a,b),((a+c)/2,(b+d)/2+(3 if i%2 else -3)),(c,d)]))
R+=[('Rue Droite',RL,[(24172,18643),(24160,18711),(24142,18760),(24126,18798),(24115,18837),(24108,18876),(24106,18931),(24106,18967)]),('Pied du château',RL,[(24205,18630),(24200,18675),(24183,18716),(24171,18764),(24162,18803),(24157,18842),(24155,18880),(24160,18932),(24185,18969)]),
('Montée du château',RL,[(24200,18675),(24222,18725),(24242,18785),(24236,18812),(24222,18826)])]
# ponts sur le Paillon
PONT=[('Pont Neuf',AV,[(24003,18815),(24046,18812),(24092,18810)]),('Pont',RU,[(24040,18760),(24080,18750),(24122,18740)]),('Pont Vieux',RU,[(24085,18690),(24116,18690),(24147,18691)]),('Pont Garibaldi',AV,[(24130,18618),(24158,18616),(24188,18612)]),('Pont',RU,[(24194,18515),(24220,18518),(24245,18520)]),('Pont',RU,[(24232,18450),(24258,18452),(24288,18452)]),('Pont',RU,[(24298,18340),(24322,18340),(24350,18345)]),('Pont',RU,[(23955,18868),(24030,18872),(24071,18872)])]
# ---------------------------------------------------------------- terrain
h=np.fromfile(S+'/relief.bin','<i2').reshape(1761,2561)*.02;X,Z=np.meshgrid(np.arange(2561)*12.5,np.arange(1761)*12.5);j0,j1,i0,i1=1440,1530,1860,1985
x,z,a=X[j0:j1,i0:i1],Z[j0:j1,i0:i1],h[j0:j1,i0:i1].copy()
def sst(a,b,v):t=np.clip((v-a)/(b-a),0,1);return t*t*(3-2*t)
def dist(L,x,z):
    d=np.full(x.shape,1e9)
    for (ax,az),(bx,bz) in zip(L[:-1],L[1:]):
        dx,dz=bx-ax,bz-az;t=np.clip(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1);d=np.minimum(d,np.hypot(x-ax-dx*t,z-az-dz*t))
    return d
zone=np.minimum(np.minimum(sst(23500,23560,x),1-sst(24560,24620,x)),np.minimum(sst(18225,18275,z),1-sst(18985,19010,z)))
plaine=3.2+np.clip(18960-z,0,900)*.0075;garde=sst(11,22,a)*(z<18330)
n=a*(1-zone)+(plaine*(1-garde)+a*garde)*zone
def bosse(c):
    q=np.hypot((x-c[0])/c[2],(z-c[1])/c[3]);return c[4]*(1-sst(.35,1.12,q))
n=np.maximum(n,n+bosse(COL));n+=bosse(BOR)*(z<18975)
# la cote : une plage droite devant la Promenade, le cap de Rauba-Capeu, le bassin du port
cote=9*sst(23700,23860,x)*(1-sst(24150,24190,x))+np.interp(x,[23470,23657,23860,24010,24180,24235,24275,24298,24428,24452,24500,24560,24640],[19060,19046,19012,18992,18990,18992,18984,18960,18960,18956,18976,18972,18950]);mer=(z>cote-26)&(x>23640)&(x<24560)&(z<19130);f=(z-cote)/28;n=np.where(mer,np.minimum(n,np.interp(f,[-.93,-.5,0,1,3],[3.4,1.7,.2,-4.5,-7])),n)
b=np.maximum(np.maximum(24300-x,x-24426),18712-z);n=np.where((x>24262)&(x<24462)&(z>18690)&(z<19020),n*sst(-2,10,b)-6*(1-sst(-2,10,b)),n)
d=dist(PAI,x,z);k=(z>18300)&(z<19040);n=np.where(k,n*sst(7,17,d)-2.6*(1-sst(7,17,d)),n)
fr=np.minimum(np.minimum(sst(i0*12.5,i0*12.5+60,x),1-sst(i1*12.5-75,i1*12.5-12,x)),np.minimum(sst(j0*12.5,j0*12.5+60,z),1-sst(j1*12.5-75,j1*12.5-12,z)));n=a*(1-fr)+n*fr
h[j0:j1,i0:i1]=n;np.round(h/.02).astype('<i2').tofile(O+'/relief.bin')
def haut(px,pz):return cv2.remap(h.astype('f4'),np.array(px,'f4').reshape(-1,1)/12.5,np.array(pz,'f4').reshape(-1,1)/12.5,1).ravel()
# ---------------------------------------------------------------- rues : on retire les anciennes, on coupe les nouvelles a chaque croisement
ro=np.fromfile(S+'/routes.bin','<f4').reshape(-1,8);pt=np.fromfile(S+'/points.bin','<f4').reshape(-1,3)
ZR=([(23478,18330),(23478,18900),(23560,18900),(23650,19012),(24235,19020),(24470,19010),(24560,18965),(24560,18700),(24500,18560),(24460,18420),(24352,18318),(24300,18290),(24290,18180),(24130,18180),(24060,18225),(23960,18205),(23780,18110),(23690,18060),(23536,18300)])
garde={34523,34531,34719};gl=[];np_=[];off=0;ote=0
for i,q in enumerate(ro):
    s=pt[int(q[0]):int(q[0]+q[1])]
    if q[1]>1 and i not in garde and s[:,0].max()>23400 and s[:,0].min()<24700 and s[:,1].max()>18000 and s[:,1].min()<19100:
        if dedans(ZR,s[:,0],s[:,1]).mean()>.35:ote+=1;continue
    if i in(39191,39325,34717,34716):continue
    gl.append([off,len(s),*q[2:]]);np_.append(s);off+=len(s)
print('rues retirees',ote)
T=[(n_,c,doux(L),0) for n_,c,L in R]+[(n_,c,doux(L,3.),1) for n_,c,L in PONT];G=[Ligne(t[2]) for t in T];coupes=[[] for _ in T]
for i in range(len(T)):
    for j in range(i+1,len(T)):
        A,B=G[i].P,G[j].P
        if A[:,0].min()>B[:,0].max()+2 or B[:,0].min()>A[:,0].max()+2 or A[:,1].min()>B[:,1].max()+2 or B[:,1].min()>A[:,1].max()+2:continue
        P=G[i].croise(G[j])
        for a_,b_ in((i,j),(j,i)):      # un bout pose sur l'autre rue
            for e in(0,-1):
                p=tuple(T[a_][2][e])
                if G[b_].distance(p)<.6 and not any(np.hypot(p[0]-u[0],p[1]-u[1])<3 for u in P):P.append(p)
        for p in P:coupes[i].append(p);coupes[j].append(p)
# les croisements tres proches n'en font qu'un
C=[];
def noeud(p):
    for c in C:
        if np.hypot(c[0]-p[0],c[1]-p[1])<5:return c
    C.append(p);return p
nid=ro[:,7].max()+1;RU2=[]
for t,cs,g in zip(T,coupes,G):
    D=sorted({round(g.project(p),1):noeud(p) for p in cs}.items());D=[(0,tuple(t[2][0]))]*int(not D or D[0][0]>5)+D+[(g.length,tuple(t[2][-1]))]*int(not D or D[-1][0]<g.length-5)
    for (s0,p0),(s1,p1) in zip(D[:-1],D[1:]):
        if s1-s0<4 or p0==p1:continue
        m=max(1,int(round((s1-s0)/4)));u=[g.interpolate(s0+(s1-s0)*k_/m) for k_ in range(1,m)];Q=np.array([p0]+u+[p1]);RU2.append((t[0],t[1],Q,t[3]))
for n_,c,Q,po in RU2:
    y=np.full(len(Q),-999.)
    # un tablier partout ou l'eau passe dessous
    dq=dist(PAI,Q[:,0],Q[:,1]);w=(dq<19)&(Q[:,1]>18300)
    if w.any() and (po or n_=='Promenade des Anglais'):
        k_=np.where(w)[0];a_,b_=max(0,k_[0]-1),min(len(Q)-1,k_[-1]+1);ha,hb_=haut([Q[a_,0],Q[b_,0]],[Q[a_,1],Q[b_,1]]);tt=np.linspace(0,1,b_-a_+1);y[a_:b_+1]=np.maximum(ha,.8)*(1-tt)+np.maximum(hb_,.8)*tt+.9*np.sin(tt*np.pi)
    gl.append([off,len(Q),c[0],c[1],c[2],0,0,nid]);nid+=1;np_.append(np.c_[Q,y]);off+=len(Q)
np.array(gl,'<f4').tofile(O+'/routes.bin');np.vstack(np_).astype('<f4').tofile(O+'/points.bin');print('rues neuves',len(RU2),'carrefours',len(C))
import json;json.dump([[n_,c[0],c[1],c[2],po,Q.round(2).tolist()] for n_,c,Q,po in RU2],open(O+'/nice_rues.json','w'))

# ---------------------------------------------------------------- immeubles : le long de chaque rue, quartier par quartier, serres comme dans une vraie ville
rng=np.random.default_rng(1860);X0,Z0,K=23440,18080,2;W_,H_=int(1240*K),int(1000*K);occ=np.zeros((H_,W_),'u1');px=lambda a:np.round((np.asarray(a,'f8')-[X0,Z0])*K*16).astype('i4')
xx,zz=np.meshgrid(X0+(np.arange(W_)+.5)/K,Z0+(np.arange(H_)+.5)/K);hh=cv2.remap(h.astype('f4'),(xx/12.5).astype('f4'),(zz/12.5).astype('f4'),1);occ[hh<1.5]=1
ro2=np.fromfile(O+'/routes.bin','<f4').reshape(-1,8);p2=np.fromfile(O+'/points.bin','<f4').reshape(-1,3)
for q in ro2:
    s=p2[int(q[0]):int(q[0]+q[1])]
    if s[:,0].max()>X0 and s[:,0].min()<X0+1240 and s[:,1].max()>Z0 and s[:,1].min()<Z0+1000:cv2.polylines(occ,[px(s[:,:2])],0,1,int(round(q[3]*2*K)),8,4)
cv2.polylines(occ,[px(PAI)],0,1,36*K,8,4)
for c,r in(((23990,18828),26),((24188,18612),25),((24362,18697),17)):cv2.circle(occ,tuple(px(c)),int(r*K*16),1,-1,8,4)      # Massena, Garibaldi, place Ile-de-Beaute
NU=occ.copy()
# lieux : nom, x, z, angle, echelle, puis l'emprise du modele (x0, z0, x1, z1)
LIEUX=[('cath_nice',24134,18884,np.pi/2,.92,-33,-14,29,14),('mairie',23830,18806,0,1,-19.5,-13.5,19.5,13.5),('halle',23997,18311,0,1,-19.5,-11.8,19.5,11.8),('fontaine',23968,18843,0,1,-4,-4,4,4),('abbaye',23939,18546,np.pi/2,1,-21,-12,21,25.3),('ecole',23889,18561,0,1,-16.5,-10.2,16.5,10.2),('poste',23889,18625,0,1,-10,-6.7,10,6.7),('theatre',24041,18944,0,1,-12.2,-10.8,12.2,10.8),('cimetiere',24208,18868,0,1,-14.4,-14.3,14.4,14.5),('bellanda',24196,18924,.2,.8,-15,-15,15,23),('jardins',24128,18425,.5,1,-13,-11,13,11),('commercial',23505,18789,-np.pi/2,.82,-33,-26,33,26),('negresco',23773,18970,.2,.8,-32.6,-14,32,22),
 ('gare_nice',23858,18313,0,1,-31,-30,31,10.5),('gare_sud',23927,18305,0,1,-15,-8,15,8),('russe',23706,18361,0,1,-12,-13,12,13),('massena',23817,18971,.14,1,-13,-9,13,9),('westend',23844,18968,.13,1,-14,-9,14,9),('mediterranee',23892,18961,.11,1,-25,-11,25,11),('jetee',23958,19046,0,1,-24,-22,24,22),('prefecture',24086.5,18900,0,1,-21,-8,21,8),('gesu',24153,18783,-.12,1,-6.5,-9,6.5,9),('justice',24098.5,18855,0,1,-14,-9,14,9),('port_eglise',24362,18665,0,1,-10,-15,10,15),('morts',24238,18950,-.25,1,-15,-5,15,5),('garibaldi',24210,18618,-.9,1,-3,-3,3,3),('lycee',24066,18607,np.pi/2,1,-22,-13,22,13),('mamac',24172,18421,0,1,-22,-20,22,20),('anglais',24508,18936,.2,1,-11,-7,11,7),('cascade',24212,18822,0,1,-7,-6,7,6),('kiosque',23958,18926,0,1,-4.5,-4.5,4.5,4.5),('misericorde',24119,18951,0,1,-6,-8,6,8),('augustin',24176,18660,0,1,-6,-9,6,9)]
LIEUX+=[('hopital',24127,18545,0,1,-21,-13,21,13),('jeanne',23770,18359,0,1,-13,-15,13,15),('cinema',23950,18727,np.pi/2,1,-11,-13,11,13),('magasin',24014,18660,-np.pi/2,1,-20,-13,20,13),('pompiers',23576,18608,0,1,-14,-9,14,9),('gazometre',24322,18468-40,0,1,-12,-12,12,12),('tram',24474,18625,1.2,1,-15,-10,15,10),('entrepot',24462,18812,np.pi/2,1,-20,-7,20,7),('ecole2',24416,18583,0,1,-16,-8,16,8),('synagogue',23830,18424,0,1,-7,-9,7,9)]
# les parcs et squares : les seuls endroits verts de la ville, avec les villas et la colline
M_=8.5
PARCS=[('Square Mozart',[(23800,18577),(23860,18577),(23860,18638),(23800,18638)]),('Jardin Alsace-Lorraine',[(23676,18705),(23742,18705),(23742,18765),(23676,18765)]),('Place Wilson',[(24036,18638),(24096,18638),(24092,18672),(24078,18690),(24036,18690)]),('Place Arson',[(24330,18612),(24388,18612),(24388,18652),(24330,18652)]),('Jardin de Magnan',[(23610,18577),(23676,18577),(23676,18638),(23610,18638)]),('Square Boyer',[(23960,18262),(24036,18262),(24036,18290),(23958,18290)])]
def rentre(P,e):
    P=np.array(P,'f8');c=P.mean(0);return [tuple(c+(p-c)*max(0,1-e*1.414/np.hypot(*(p-c)))) for p in P]
PARCS=[(n_,rentre(P_,M_/E if n_!='Square Boyer' else 7)) for n_,P_ in PARCS]
JARDIN=[(23925,18890),(23990,18884),(24000,18905),(23988,18962),(23926,18968)]       # jardin Albert-Ier
COURS=[(24066,18911),(24066,18932),(24150,18935),(24150,18914)]
cv2.fillPoly(occ,[px(COURS)],1,8,4)
for q in LIEUX:
    c_,s_=np.cos(q[3]),np.sin(q[3]);mg=1.2;PO=[(q[1]+(c_*u*q[4]+s_*v*q[4])/E,q[2]+(-s_*u*q[4]+c_*v*q[4])/E) for u,v in((q[5]-mg,q[6]-mg),(q[7]+mg,q[6]-mg),(q[7]+mg,q[8]+mg),(q[5]-mg,q[8]+mg))];oc_=np.zeros_like(occ);cv2.fillPoly(oc_,[px(PO)],1,8,4);co_=(oc_&NU).sum()/K/K
    if co_>8:print('lieu sur une rue ou dans l eau :',q[0],round(float(co_)),'m2')
    cv2.fillPoly(occ,[px(PO)],1,8,4)
for n_,P_ in PARCS:cv2.fillPoly(occ,[px(P_)],1,8,4)
cv2.fillPoly(occ,[px(JARDIN)],1,8,4);json.dump(LIEUX,open(O+'/nice_lieux.json','w'));json.dump([(n_,[list(map(float,p_)) for p_ in P_]) for n_,P_ in PARCS],open(O+'/nice_parcs.json','w'))
# rien entre la Promenade et la mer, ni sur la colline, ni entre les quais et le Paillon, ni devant le port
for i_ in range(len(T)):
    if T[i_][0]=='Promenade des Anglais':PR=Ligne(T[i_][2])
sud=[tuple(p_) for p_ in PR.P if p_[0]<24281]+[(24290,18930)]+[(24300,19100),(23600,19100)];cv2.fillPoly(occ,[px(sud)],1,8,4);cv2.fillPoly(occ,[px([(24281,18945),(24281,18740),(24305,18693),(24362,18682),(24418,18692),(24441,18740),(24446,18930),(24480,18958),(24560,18952),(24560,19060),(24281,19060)])],1,8,4)
cv2.ellipse(occ,tuple(px(COL[:2])),(int(46*K*16),int(86*K*16)),0,0,360,1,-1,8,4);cv2.polylines(occ,[px(PAI)],0,1,50*K,8,4)
LIBRE=occ.copy()
PAL={'vieux':[(.93,.70,.42),(.90,.55,.40),(.86,.44,.33),(.95,.82,.58),(.94,.76,.50),(.92,.64,.50),(.96,.88,.70)],'turin':[(.84,.42,.33),(.92,.68,.38),(.94,.80,.52),(.88,.52,.38),(.80,.38,.32)],'belle':[(.97,.93,.84),(.96,.88,.76),(.95,.84,.76),(.94,.90,.82),(.98,.92,.72),(.93,.80,.72)],'deco':[(.97,.94,.88),(.96,.86,.74),(.95,.80,.70),(.97,.90,.68),(.90,.92,.88)],'moderne':[(.96,.95,.91),(.95,.90,.82),(.93,.86,.76),(.97,.93,.86)],'villa':[(.97,.92,.80),(.95,.80,.62),(.93,.68,.52),(.97,.88,.68),(.96,.94,.90),(.90,.60,.48)]}
def quartier(x,z,nom):
    a=rng.random();q=lambda **k:list(k.items())[int(np.searchsorted(np.cumsum(list(k.values())),a*sum(k.values())))][0]
    if ((x-BOR[0])/62)**2+((z-BOR[1])/108)**2<1.25 or nom=='Mont Boron':return 'villa','Mont Boron'
    if 24040<x<24190 and z>18640 and dedans(VN,[x],[z])[0]:return 'vieux','Vieux-Nice'
    if nom=='Promenade des Anglais' and x>24270:return 'turin','Port'
    if nom=='Promenade des Anglais':return q(belle=5,deco=3,moderne=2),'Promenade'
    if np.hypot(x-23990,z-18828)<62 or np.hypot(x-24188,z-18612)<58:return 'turin','Places'
    if nom in('Avenue Jean-Médecin','Boulevard Victor-Hugo','Quai Saint-Jean-Baptiste','Avenue Thiers') and x>23700:return q(belle=8,turin=1.5,deco=1),'Centre'
    if x>24200:return q(turin=4,vieux=1.2,deco=2,moderne=2.2),'Riquier'
    if z<18395:return q(belle=3,deco=2,moderne=3,turin=1.5),'Libération'
    if x<23742:return q(deco=3,moderne=3.4,villa=2.2,belle=1.2),'Magnan'
    if x>24000:return q(turin=2,belle=4,deco=1),'Carabacel'
    return q(belle=5,deco=2.4,moderne=1.2,turin=.8),'Musiciens'
VN=[(24066,18895),(24060,18962),(24190,18964),(24168,18880),(24164,18800),(24186,18715),(24205,18640),(24180,18628),(24150,18690),(24118,18752),(24088,18825)]
DIM_={'vieux':((5,7.4),(7.5,9.5),(12.5,18.5)),'turin':((9.5,14),(9.5,11.5),(13.5,17.5)),'belle':((11,16),(11,13),(16.5,21.5)),'deco':((11,15),(10.5,12.5),(16,21)),'moderne':((13,19),(11,13),(18,26)),'villa':((8.5,12.5),(8.5,11),(5.8,7.2))}
DIM={k_:tuple((a_/(E if i_<2 else 1),b_/(E if i_<2 else 1)) for i_,(a_,b_) in enumerate(v_)) for k_,v_ in DIM_.items()}
BAT=[];qu={}
ordre=sorted(range(len(RU2)),key=lambda i:(RU2[i][1][2],i))
def rect(x,z,n,w,l,e=0):
    t=np.array([-n[1],n[0]]);c=np.array([x,z]);return [c+t*(w/2-e)*a+n*(l/2-e)*b for a,b in((-1,-1),(1,-1),(1,1),(-1,1))]
def libre(P):
    q=px(P);i0_,j0_=q.min(0)//16-1;i1_,j1_=q.max(0)//16+2
    if i0_<0 or j0_<0 or i1_>=W_ or j1_>=H_:return False
    m=np.zeros((j1_-j0_,i1_-i0_),'u1');cv2.fillPoly(m,[q-[i0_*16,j0_*16]],1,8,4);return not (occ[j0_:j1_,i0_:i1_]&m).any()
for i in ordre:
    nom,c,Q,po=RU2[i];L=Ligne(Q)
    if po:continue
    for cote in(1,-1):
        u=1.5
        while u<L.length-3:
            p=L.interpolate(u);t=L.sens(u);n=np.array([-t[1],t[0]])*cote;st,qr=quartier(p[0]+n[0]*12,p[1]+n[1]*12,nom);dw,dl,dh=DIM[st];w=dw[0]+(dw[1]-dw[0])*rng.random();l=dl[0]+(dl[1]-dl[0])*rng.random();ok=False;rec=(3.5+3*rng.random()) if st=='villa' else .15
            for w_,l_ in((w,l),(w,l*.82),(w*.78,l*.82),(max(5.,w*.6),l*.72)):
                v=u+w_/2
                if v>L.length-.5:continue
                pc=np.array(L.interpolate(v));tc=np.array(L.sens(max(.1,v)));a_=np.array(L.interpolate(max(0,u)));b_=np.array(L.interpolate(min(L.length,u+w_)));tc=(b_-a_)/max(1e-6,np.hypot(*(b_-a_)));nc=np.array([-tc[1],tc[0]])*cote;fl=max((nc@(np.array(L.interpolate(k_))-pc)) for k_ in np.linspace(u,min(L.length,u+w_),5));m_=pc+nc*(c[1]+rec+max(0,fl)+l_/2)
                if libre(rect(*m_,nc,w_,l_,.45)):ok=True;break
            if not ok:u+=1.2;continue
            hz=haut([k_[0] for k_ in rect(*m_,nc,w_,l_)],[k_[1] for k_ in rect(*m_,nc,w_,l_)])
            if np.ptp(hz)>(4.5 if st=='villa' else 5):u+=2;continue
            H=dh[0]+(dh[1]-dh[0])*rng.random();cv2.fillPoly(occ,[px(rect(*m_,nc,w_+(5 if st=='villa' else 0),l_+(4 if st=='villa' else 0),.1))],1,8,4)
            BAT.append([st,qr,*m_,float(np.arctan2(-nc[0],-nc[1])),w_,l_,H,*PAL[st][rng.integers(len(PAL[st]))],int(rng.integers(1<<30)),nom]);qu[qr]=qu.get(qr,0)+1;u+=w_+(3+6*rng.random() if st=='villa' else 0 if rng.random()<.94 else 3.2)
urb_=cv2.blur(((occ>0)&(LIBRE==0)).astype('f4'),(141,141));nc_=0
for es in range(90000):
    x_,z_=X0+1240*rng.random(),Z0+1000*rng.random();i_,j_=int((x_-X0)*K),int((z_-Z0)*K)
    if occ[j_,i_] or urb_[j_,i_]<.17 or z_>18960:continue
    dv=min((abs(b[2]-x_)+abs(b[3]-z_),b[4]) for b in BAT if abs(b[2]-x_)<40 and abs(b[3]-z_)<40) if any(abs(b[2]-x_)<40 and abs(b[3]-z_)<40 for b in BAT) else None
    if dv is None:continue
    st_=['atelier','cour','cour'][rng.integers(3)];w_,l_=((8+5*rng.random())/E,(7+2.5*rng.random())/E) if st_=='atelier' else ((6+3*rng.random())/E,(6.5+2*rng.random())/E);a_=dv[1]+(np.pi if rng.random()<.5 else 0);n_=np.array([-np.sin(a_),-np.cos(a_)])
    if not libre(rect(x_,z_,n_,w_+2.6,l_+2.6)):continue
    cv2.fillPoly(occ,[px(rect(x_,z_,n_,w_,l_))],1,8,4);nc_+=1;pal=PAL['vieux'] if x_>24000 else PAL['villa'];BAT.append([st_,'Cours',x_,z_,float(a_),w_,l_,(3.4+1.2*rng.random()) if st_=='atelier' else 3.1*rng.integers(1,4)+.4,*pal[rng.integers(len(pal))],int(rng.integers(1<<30)),''])
    if nc_>=620:break
qu['Cours']=nc_
print('immeubles',len(BAT),qu)
# ce qu'on trouve au rez-de-chaussee : chaque quartier a ses commerces
COM={'Vieux-Nice':['restaurant']*5+['socca','glacier','pâtes fraîches','boulangerie','savonnerie','poissonnerie','café','épicerie','fleuriste','artisan'],'Places':['café']*4+['restaurant']*3+['glacier','pâtisserie'],'Port':['restaurant']*4+['café','antiquaire','articles de marine'],'Centre':['grand magasin','mode','chaussures','librairie','pâtisserie','café','brasserie','banque','pharmacie','bijoutier','chapelier'],'Promenade':['hôtel','hôtel','café','restaurant','casino'],'Riquier':['boulangerie','café','garage','épicerie','coiffeur','quincaillerie','boucherie','antiquaire'],'Libération':['primeur','boucherie','fromager','boulangerie','café','droguerie'],'Magnan':['boulangerie','café','tabac','épicerie','coiffeur','garage','pharmacie'],'Carabacel':['hôtel','restaurant','librairie','café','pharmacie','couturier','boulangerie'],'Musiciens':['hôtel','boulangerie','restaurant','café','pharmacie','fleuriste','coiffeur','tailleur','photographe']}
from collections import Counter
nc=Counter()
for b in BAT:
    k_=COM.get(b[1]);c_=k_[rng.integers(len(k_))] if k_ and b[0] not in('villa','atelier','cour') and rng.random()<(.95 if b[1] in('Places','Port','Promenade') or b[12] in('Avenue Jean-Médecin','Rue de France') else .72) else '';b.append(c_);nc[c_]+=1
print('commerces',sum(v for q_,v in nc.items() if q_),dict(nc))
json.dump(BAT,open(O+'/nice_bat.json','w'))
BATI=np.zeros_like(occ)
for b in BAT:cv2.fillPoly(BATI,[px(rect(b[2],b[3],np.array([-np.sin(b[4]),-np.cos(b[4])]),b[5],b[6]))],1,8,4)
RUE=np.zeros_like(occ)
for n_,c_,Q_,po_ in RU2:cv2.polylines(RUE,[px(Q_)],0,1,int(round(c_[1]*2*K)),8,4)
VERT=np.zeros_like(occ);PARC=np.zeros_like(occ)
for n_,P_ in PARCS:cv2.fillPoly(PARC,[px(P_)],1,8,4)
cv2.fillPoly(PARC,[px(JARDIN)],1,8,4);VIL=np.zeros_like(occ)
for b in BAT:
    if b[0]=='villa':cv2.fillPoly(VIL,[px(rect(b[2],b[3],np.array([-np.sin(b[4]),-np.cos(b[4])]),b[5]+9/E,b[6]+10/E))],1,8,4)
VIL=cv2.morphologyEx(VIL,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(21,21)));COLL=np.zeros_like(occ)
for c_ in(COL,BOR):cv2.ellipse(COLL,tuple(px(c_[:2])),(int(c_[2]*1.02*K*16),int(c_[3]*1.02*K*16)),0,0,360,1,-1,8,4)
BERGE=dedans([(23978,18962),(24330,18305),(24362,18325),(24044,18962)],xx,zz)&(cv2.distanceTransform(1-cv2.polylines(np.zeros_like(occ),[px(PAI)],0,1,1,8,4),cv2.DIST_L2,5)/K<25)
prz_=np.interp(xx,PR.P[PR.P[:,0]<24280,0],PR.P[PR.P[:,0]<24280,1]);LARGE=(zz>prz_)&(zz<prz_+20/E)&(xx>23560)&(xx<24284)
URB=cv2.morphologyEx(((BATI>0)|(RUE>0)).astype('u1'),cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(131,131)));URB=(cv2.GaussianBlur(URB.astype('f4'),(0,0),8)>.5)&(hh>1.2)|LARGE
_n,_l,_s,_c=cv2.connectedComponentsWithStats((~URB).astype('u1'),connectivity=4)
for _k in range(1,_n):
    if _s[_k,4]<9000*K*K and _s[_k,0]>0 and _s[_k,1]>0:URB|=(_l==_k)&(hh>.6)      # pas de champ oublie au milieu de la ville
QUAI=(xx>24236)&(xx<24484)&(zz>18672)&(zz<18992)&(COLL==0);URB|=QUAI      # les quais du port sont en pierre
VERT=(((PARC|VIL|COLL)>0)|BERGE)&~QUAI;VERT&=(BATI==0)&(RUE==0)&(hh>.6)
np.savez_compressed(O+'/nice_sol.npz',vert=VERT,urb=URB,parc=PARC>0,berge=BERGE)
im=np.full((H_,W_,3),(150,205,175),'u1');im[hh<0]=(170,140,60);im[URB]=(176,205,224);im[VERT]=(110,178,128);im[(PARC>0)&VERT]=(96,186,118);im[(hh>0)&(hh<1.9)&(zz>18950)]=(170,215,240);im=(im*(1+.05*np.clip(np.gradient(hh,axis=1)*K*4-np.gradient(hh,axis=0)*K*4,-6,6))[...,None]).clip(0,255).astype('u1')
for lv in range(6,100,4):
    c_,_=cv2.findContours((hh>lv).astype('u1'),1,2);cv2.drawContours(im,c_,-1,(110,160,130),1)
for q in ro2:
    s=p2[int(q[0]):int(q[0]+q[1])]
    if s[:,0].max()>X0 and s[:,0].min()<X0+1240 and s[:,1].max()>Z0 and s[:,1].min()<Z0+1000:cv2.polylines(im,[px(s[:,:2])],0,(225,228,232),int(round(q[3]*2*K)),16,4)
for q in ro2:
    s=p2[int(q[0]):int(q[0]+q[1])]
    if s[:,0].max()>X0 and s[:,0].min()<X0+1240 and s[:,1].max()>Z0 and s[:,1].min()<Z0+1000:cv2.polylines(im,[px(s[:,:2])],0,(90,90,96) if s[len(s)//2,2]<-900 else (60,60,150),int(round(q[2]*2*K)),16,4)
CO={'vieux':(70,120,225),'turin':(50,70,190),'belle':(190,225,245),'deco':(150,190,240),'moderne':(215,215,215),'villa':(90,150,235),'atelier':(120,120,150),'cour':(140,190,230)}
for b in BAT:
    n=np.array([-np.sin(b[4]),-np.cos(b[4])]);P=px(rect(b[2],b[3],n,b[5],b[6]));cv2.fillPoly(im,[P],CO[b[0]],16,4);cv2.polylines(im,[P],1,(40,50,70),1,16,4)
    if b[-1]:       # la devanture, sur la rue
        g_=b[-1];cc=(60,60,215) if g_ in('restaurant','café','brasserie','socca','glacier') else (40,150,240) if g_ in('boulangerie','pâtisserie','épicerie','boucherie','poissonnerie','fromager','primeur','pâtes fraîches') else (190,80,150) if g_ in('hôtel','casino') else (200,120,30);f_=rect(b[2],b[3],n,b[5],b[6]);u_=np.array(f_[3])-np.array(f_[0]);u_=u_/max(1e-6,np.hypot(*u_));cv2.fillPoly(im,[px([f_[3],f_[2],tuple(np.array(f_[2])-u_*2.2),tuple(np.array(f_[3])-u_*2.2)])],cc,16,4)
# allees et arbres des parcs, arbres des avenues, palmiers de la Promenade
def rond_(x_,z_,r_,co_):cv2.circle(im,tuple(px((x_,z_))),int(r_*K*16),co_,-1,16,4);cv2.circle(im,tuple(px((x_,z_))),int(r_*K*16),(50,95,60),1,16,4)
for n_,P_ in PARCS+[('',JARDIN)]:
    c_=np.mean(P_,0)
    for p_ in P_:cv2.line(im,tuple(px(p_)),tuple(px(c_)),(175,215,235),int(3.2*K),16,4)
    cv2.circle(im,tuple(px(c_)),int(6*K*16),(175,215,235),-1,16,4);cv2.circle(im,tuple(px(c_)),int(2.6*K*16),(190,160,70),-1,16,4)
arb=[];jj_,ii_=np.where(VERT&(cv2.distanceTransform(VERT.astype('u1'),cv2.DIST_L2,5)/K>1.9))
for q_ in rng.permutation(len(jj_)):
    x_,z_=X0+ii_[q_]/K,Z0+jj_[q_]/K
    if len(arb)>1500:break
    if (im[jj_[q_],ii_[q_]]==(175,215,235)).all():continue
    if all((x_-a_)**2+(z_-b_)**2>30 for a_,b_ in arb[-400:]) and all((x_-a_)**2+(z_-b_)**2>30 for a_,b_ in arb[:-400]):arb.append((x_,z_));rond_(x_,z_,2.1+rng.random(),[(70,150,85),(85,165,95),(60,135,80)][len(arb)%3])
for n_,c_,L_ in R:
    if n_ in('Avenue Jean-Médecin','Boulevard Victor-Hugo','Avenue Thiers','Boulevard Gambetta','Quai Saint-Jean-Baptiste','Boulevard Jean-Jaurès','Boulevard de la République','Promenade des Anglais'):
        g_=Ligne(doux(L_));pr_=n_[0]=='P'
        for u_ in np.arange(6,g_.length-6,11):
            p_=np.array(g_.interpolate(u_));t_=g_.sens(u_);m_=np.array([-t_[1],t_[0]])
            for e_ in((10,15) if pr_ else (5.7,-5.7)):
                q_=p_+m_*e_
                if pr_ and (not 23690<p_[0]<24190 or abs(p_[0]-24000)<26):continue
                rond_(*q_,1.7,(60,170,120) if pr_ else (80,160,92))
for q in LIEUX:
    c_,s_=np.cos(q[3]),np.sin(q[3]);P=px([(q[1]+(c_*u*q[4]+s_*v*q[4])/E,q[2]+(-s_*u*q[4]+c_*v*q[4])/E) for u,v in((q[5],q[6]),(q[7],q[6]),(q[7],q[8]),(q[5],q[8]))]);cv2.fillPoly(im,[P],(60,175,235),16,4);cv2.polylines(im,[P],1,(20,60,120),3,16,4)
cv2.imwrite('/tmp/nice_plan.png',im);json.dump([LIEUX,[(n_,*np.mean(P_,0)) for n_,P_ in PARCS]],open('/tmp/nice_lieux_dessin.json','w'))

np.savez_compressed(O+'/nice_grille.npz',occ=occ,libre=LIBRE,hh=hh.astype('f4'),PAI=np.array(PAI),VN=np.array(VN),JARDIN=np.array(JARDIN),COURS=np.array(COURS),ZR=np.array(ZR),PR=PR.P,COL=np.array(COL),BOR=np.array(BOR))
