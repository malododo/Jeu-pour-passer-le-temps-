# france.py source(dossier modifie par nice.sh) sortie : remplace toutes les maisons de France par des modeles neufs, choisis selon la region, la taille et le quartier
import numpy as np,json,sys,zlib,os
from multiprocessing import get_context;Pool=get_context('fork').Pool
D=__file__.rsplit('/',1)[0];sys.path.insert(0,D);S,O=sys.argv[1:3];import regions as rg,nice as ni
from pieces import hexa,FIN
from cuisson import range_s as range_,leger
from collections import Counter,defaultdict
import remplir as rp,parcs as pq,cv2,civils as cv,grands as gd
J=json.load(open(O+'/modeles.json'));V=json.load(open(O+'/sim.json'))['villes'];p=np.fromfile(O+'/pres.bin','<f4').reshape(-1,20);t=J['tab'];NM=J['nmod']
LB=np.array([4.6,5.6,6.5,7.3,8.1,8.8,9.5,10.2,11,12,13.5,15.5,18,21]);LH=np.array([3.4,5.8,8.9,11.8,14.8,17.8,21.0])
NI=[v[0] for v in V].index('Nice');rp.prepare(S,O,p,V)
def comble(i):return rp.ville(i) if i!=NI else ([],[],None,[],[])
NC={'cathedrale':3,'station_service':3,'chateau_eau':1,'moulin':3,'cinema':1,'kiosque':1,'hdv_simple':2,'statue':6,'fontaine':8}
def civil_(a):
    k,r,j=a;FIN[0]=True;P,N,c,I=cv.C[k](r,j*5+2).fin();c=c.copy();c[c[:,3]>.5]=(.97,.92,.80,0);c[:,3]=0;return a,[range_(P,N,c,I),range_(*leger((P,N,c,I)))]
def grand_(a):
    FIN[0]=True;P,N,c,I=(gd.barre_(a[1],a[2],a[3]) if a[0]=='barre' else gd.usine(*a[1:])).fin();c=c.copy();c[:,3]=0;return a,[range_(P,N,c,I),range_(*leger((P,N,c,I)))]
def parc_(a):r,ra,g=a;return a,[range_(*pq.parc(r,ra,g,n)) for n in(0,1)]
if __name__=='__main__':
    with Pool(int(os.environ.get('COEURS',os.cpu_count()))) as P:Q=P.map(comble,range(len(V)),chunksize=4)
    AJ=[q for a,_,_,_,_ in Q for q in a];import bord;AJ=np.array(AJ+bord.bord(S,O,p,V,rp.G['F'],AJ),'f8').reshape(-1,7);PA=[(*q,{'mon':'azu'}.get(V[i][9],V[i][9])) for i,(_,b,_,_,_) in enumerate(Q) for q in b];print('batiments ajoutes',len(AJ),'dont cours',int((AJ[:,6]>0).sum()),'squares',len(PA))
    ot=np.unique([k for q in Q for k in q[3]]).astype(int);json.dump([dict(j,v=i) for i,q in enumerate(Q) for j in q[4]],open(S+'/jardins.json','w'));tr=np.array([j['t'] for q in Q for j in q[4] if j['g']=='porches']);print('facades',int(tr[:,2].sum()),'m, trous',int(tr[:,0].sum()),'soit',int(tr[:,1].sum()),'m');print('maisons isolees retirees du coeur des villes',len(ot),'jardins et cours',sum(len(q[4]) for q in Q));p=np.delete(p,ot,0)
    z=np.zeros((len(AJ),20),'f4');z[:,1:4]=AJ[:,:3];z[:,4:6]=1;z[:,6:9]=AJ[:,3:6];z[:,17]=1;z[:,18]=.4;p=np.vstack([p,z])
    UR=np.zeros((12288,16384,2),'u1')
    for _,_,k,_,_ in Q:
        if k:a,b,c=k[0],k[1],np.dstack(k[2:]);h_,w_=UR[b:b+c.shape[0],a:a+c.shape[1]].shape[:2];UR[b:b+h_,a:a+w_]=np.maximum(UR[b:b+h_,a:a+w_],c[:h_,:w_])
    UR.tofile(S+'/urbain.bin');print('sol pave',(UR[:,:,0]>127).sum()*4/1e6,'km2')
    # carte de ce qui est neuf (cases de 4 m) : l'ancien decor et les anciens arbres s'y retirent
    OC=np.zeros((6144,8192),'u1');f=lambda P:np.round((np.asarray(P)/4-.5)*16).astype('i4')
    for q in AJ:cv2.fillPoly(OC,[f(rp.rect(q[0],q[1],q[2],q[3],q[4],.5))],1,8,4)
    for q in PA:cv2.circle(OC,tuple(int(k) for k in f(q[:2])),int((q[2]+1)*4),1,-1,8,4)
    c=np.fromfile(O+'/refaits.bin','<f4');cv2.fillPoly(OC,[f(c[1:].reshape(-1,2))],1,8,4)
    a=np.fromfile(S+'/arbres.bin','<f4').reshape(-1,5);k=OC[np.clip((a[:,1]/4).astype(int),0,6143),np.clip((a[:,0]/4).astype(int),0,8191)]>0;zn=(np.abs(a[:,0]-24060)<640)&(np.abs(a[:,1]-18560)<560);a=a[~k|zn];a.tofile(S+'/arbres.bin');print('arbres retires',int((k&~zn).sum()))
    open(O+'/occupe.bin','wb').write(zlib.compress(np.packbits(OC.ravel(),bitorder='little').tobytes(),9));np.array([q[:3] for q in PA] or [(-999,-999,1)],'<f4').tofile(S+'/parcs.bin')
# les vieux modeles seulement ; les tres grands batiments (fermes, usines, barres) gardent les leurs pour l'instant
ok=(p[:,0]<NM)&(p[:,6]<22.5)&(p[:,7]<19)
X=np.array([[v[1],v[2],v[4],v[3]] for v in V]);R_=[v[9] for v in V]
def pres_ville(q):
    b=np.zeros(len(q),int);d=np.full(len(q),1e18)
    for i,(x,z,r,_) in enumerate(X):e=np.hypot(q[:,0]-x,q[:,1]-z)/max(r,120)*(1 if r>300 else 1.15);m=e<d;d[m]=e[m];b[m]=i
    return b,d
iv,dv=pres_ville(p[:,1:3]);BOU={'Auxerre','Dijon','Beaune','Vézelay','Semur-en-Auxois','Avallon','Besançon','Chenôve','Talant','Longvic','Quetigny','Fontaine-lès-Dijon','Saint-Apollinaire','Saint-Sauveur-en-Puisaye','Saulieu'};R_=['cha' if V[i][0] in BOU else r for i,r in enumerate(R_)];AUV={'Laguiole','Bort-les-Orgues','Mauriac','Conques','Rodez','Aubusson','Bourganeuf','Saint-Affrique','Lodève','Le Puy-en-Velay','Saint-Étienne','Clermont-Ferrand','Meyrueis','Langogne','Saugues','Le Chambon-sur-Lignon','La Chaise-Dieu','Marvejols','Florac','Bagnols-les-Bains','Ambert','Brioude','Yssingeaux','Tence','Villefort','Mende','Les Vans','Saint-Jean-du-Gard','Le Vigan','Anduze'}
APR={'Piène-Haute','Sisteron','Digne-les-Bains','Peillon','Sainte-Agnès','Coaraze','Lucéram','Utelle','Saorge','Sospel','Breil-sur-Roya','Tende','Puget-Théniers','Entrevaux','Castellane','Annot','Lantosque','Fontan','L’Escarène','Venanson','Saint-Sauveur-sur-Tinée','Berre-les-Alpes','La Brigue','Moulinet','Thorame','Belvédère','Ilonse','Saint-Dalmas-de-Tende','Roure','Thorenc','La Bollène-Vésubie','Touët-sur-Var','Roquebillière'}
# les maisons ont la pierre de leur pays : volcans d'Auvergne, arriere-pays nicois et provencal, Bourgogne
ALS={'Riquewihr','Eguisheim','Obernai','Sélestat','Phalsbourg','Thann','Gérardmer'};PIC={'Amiens','Beauvais','Saint-Quentin','Guise','Hirson','Rozoy-sur-Serre'}
RM=['als' if v[0] in ALS else 'tro' if v[0]=='Troyes' else 'sav' if v[0] in('Annecy','Chambéry') else 'pic' if v[0] in PIC else 'auv' if v[0] in AUV else 'apr' if v[0] in APR else 'bou' if v[0] in BOU or v[0] in('Clamecy','Corbigny','Lormes','Quarré-les-Tombes','Nevers') else {'mon':'azu'}.get(R_[i],R_[i]) for i,v in enumerate(V)];reg=np.array([RM[i] for i in iv])      # la Bourgogne et la Franche-Comte : pierre et tuiles plates, pas le Midi
# en montagne, au-dela des Alpes : la hauteur du lieu commande le chalet
u=np.random.default_rng(1900).random((len(p),4));gr=(p[:,0]<NM)&~ok
# les grands batiments : au-dessus de 18 m, un immeuble d'apres-guerre qui n'arrive qu'a son epoque ; plus bas, un atelier ou un entrepot
pro=lambda v,L:L[int(np.argmin(np.abs(np.array(L)-v)))]
GR={int(i):(('barre',pro(p[i,6],(23,40,45,50,56)),22.2 if p[i,8]<25 else 27.8,int(u[i,3]*6)) if p[i,8]>18 else ('usine',str(reg[i]),pro(p[i,6],(18,25,32,41)),pro(p[i,7],(13,20,25)),pro(p[i,8],(6,9)),int(u[i,3]*4))) for i in np.where(gr)[0]}
ib=np.argmin(np.abs(p[:,6:7]-LB),1);h=p[:,8].copy();h[h<5]=3.4;ih=np.argmin(np.abs(h[:,None]-LH),1)
# un vrai centre de grande ville : des immeubles, pas des maisonnettes. Plus la ville est grande, plus le coeur est haut et large ; les cours restent basses
cour=np.zeros(len(p),bool);cour[len(p)-len(AJ):]=AJ[:,6]>.5;pat=np.zeros(len(p),bool);pat[len(p)-len(AJ):]=True
rv=X[iv,2];big=rv>330;co_=np.where(rv>900,.74,np.where(rv>600,.6,np.where(big,.42,0.)));mi=np.where(rv>900,4,3)-(dv>co_*.62)-(p[:,6]<6.2)
m=big&(dv<co_)&~cour&(ih<mi)&(u[:,0]<.93);ih[m]=mi[m]+((u[m,0]<.25)&(rv[m]>600)&(dv[m]<co_[m]*.5));print('coeurs de ville rehausses',int(m.sum()))
# les pans de bois ne depassent pas quatre etages, les arcades cinq niveaux
ih=np.where(np.isin(reg,('als','tro')),np.minimum(ih,3),np.where(reg=='sav',np.minimum(ih,4),ih))
# deux batiments qui se touchent n'ont jamais leurs toits emmeles : le plus petit est plus bas que l'autre ; tout entier dans l'autre, il disparait
from scipy.spatial import cKDTree as KD
CH=np.zeros(len(p),bool)
def quad(a):c,s=np.cos(a[3]),np.sin(a[3]);w,l=a[6]/2,a[7]/2;return np.float32([(a[1]+u_*c+v_*s,a[2]-u_*s+v_*c) for u_,v_ in((-w,-l),(w,-l),(w,l),(-w,l))])
def emmeles():
    j=np.where(ok&(iv!=NI))[0];r=np.hypot(p[j,6],p[j,7])/2;Z=KD(p[j,1:3]).query_pairs(17.,output_type='ndarray');d=np.hypot(*(p[j[Z[:,0]],1:3]-p[j[Z[:,1]],1:3]).T);Z=Z[d<(r[Z[:,0]]+r[Z[:,1]])*.85];o=[]
    for a,b in j[Z]:
        s_=cv2.intersectConvexConvex(quad(p[a]),quad(p[b]))[0]/min(p[a,6]*p[a,7],p[b,6]*p[b,7])
        if s_>.12:o.append((s_,a,b) if p[a,6]*p[a,7]<p[b,6]*p[b,7] else(s_,b,a))
    return sorted(o,key=lambda q:-p[q[2],6]*p[q[2],7])
EM=emmeles();nb0=0
for s_,a,b in EM:
    if s_>.80 and not CH[a] and not CH[b]:CH[a]=True
for _ in range(3):
    for s_,a,b in EM:
        if CH[a] or CH[b] or ih[a]!=ih[b]:continue
        if ih[a]>0:ih[a]-=1
        else:ih[b]+=1
        nb0+=1
ok&=~CH;print('batiments emmeles',len(EM),'dont avales',int(CH.sum()),'hauteurs changees',nb0,'encore egaux',sum(ih[a]==ih[b] and not CH[a] and not CH[b] for _,a,b in EM))
com=np.where((ih>=2)&(ih<=5)&(dv<.62)&(u[:,1]<np.where(dv<.3,.72,.42)),1,0)
# les faubourgs se batissent peu a peu : plus on s'eloigne du centre, plus la maison arrive tard (0 : deja la en 1900)
rv_=X[iv,2];seuil=np.where(rv_>330,.60,np.where(rv_>200,.55,.62));tard=(dv>seuil)&ok&(u[:,1]<np.where(rv_>330,.72,.45))&(iv!=NI)&(np.hypot(p[:,1]-24060,p[:,2]-18640)>950);AN=np.where(tard,np.clip(6+48*(dv-seuil)/(1.02-seuil)+22*u[:,2]-6,4,72),0).astype(int)
AN[cour&(u[:,2]<.4)&~tard]=(5+50*u[cour&(u[:,2]<.4)&~tard,3]).astype(int);bo_=np.zeros(len(p),bool);bo_[len(p)-len(AJ):]=AJ[:,6]<-.5;AN[bo_]=np.where(u[bo_,1]<.62,8+62*u[bo_,2],0).astype(int);print('maisons qui arrivent apres 1900',int((AN>0).sum()))
# les murs de cote que l'on voit : le voisin manque a droite (1), a gauche (2) ou des deux cotes (3)
from scipy.spatial import cKDTree
HN=np.where(ok,LH[ih],p[:,8]);mai=np.where(p[:,6]>1.5)[0];Q_=p[mai];K_=cKDTree(Q_[:,1:3]);ex=np.zeros(len(p),int)
for bit,sg in((1,1),(2,-1)):
    for dz,nb in((.30,0),(-.25,0)):
        x=p[:,1]+np.cos(p[:,3])*sg*(p[:,6]/2+1.0)+np.sin(p[:,3])*p[:,7]*dz;z=p[:,2]-np.sin(p[:,3])*sg*(p[:,6]/2+1.0)+np.cos(p[:,3])*p[:,7]*dz;_,n=K_.query(np.c_[x,z],7,workers=-1);pris=np.zeros(len(p),bool)
        for c in range(7):
            q=Q_[n[:,c]];dx,dz_=x-q[:,1],z-q[:,2];u_=np.abs(dx*np.cos(q[:,3])-dz_*np.sin(q[:,3]));v_=np.abs(dx*np.sin(q[:,3])+dz_*np.cos(q[:,3]));pris|=(u_<q[:,6]/2)&(v_<q[:,7]/2)&(HN[mai[n[:,c]]]>HN-2.0)&(AN[mai[n[:,c]]]<=AN)&(mai[n[:,c]]!=np.arange(len(p)))
        ex|=np.where(pris,0,bit)
ex[ex>0]=7;ex[(ih<3)&(reg!='azu')]=0        # les petites maisons ont toujours leurs fenetres de cote
print('cotes visibles : aucun, droite, gauche, deux',np.bincount(ex[ok],minlength=8))
cles=Counter(zip(reg[ok],ih[ok].tolist(),ib[ok].tolist(),com[ok].tolist(),ex[ok].tolist()));tot=int(os.environ.get('MODELES','52000'));po={k:n**.5 for k,n in cles.items()};NB={}
# au plus une version pour 2 maisons, au plus 90 par format : on repartit jusqu'a tomber sur le total voulu
def part(f):return {k:int(np.clip(round(v*f),1,max(1,min(420,(cles[k]+1)//2)))) for k,v in po.items()}
f0,f1=0.,float(tot)
for _ in range(50):
    fm=(f0+f1)/2;NB=part(fm);f0,f1=(fm,f1) if sum(NB.values())<tot else (f0,fm)
CO=['boulangerie']*3+['café']*4+['restaurant']*2+['épicerie']*2+['pharmacie','boucherie','librairie','coiffeur','tabac','quincaillerie','fleuriste','tailleur','droguerie','mode','chaussures','photographe','pâtisserie','primeur','bijoutier','chapelier','banque','hôtel','garage','fromager','brasserie']
print('familles',len(NB),'modeles',sum(NB.values()),'maisons',int(ok.sum()),'gardees',int((~ok&(p[:,0]<NM)).sum()))
def un(a):
    k,j=a;r,hh,b,c,e=k;g=(hash((hh,b,c,j,e))*7919+sum(map(ord,r))*104729)%(1<<30);q=np.random.default_rng(g);w=LB[b];l=float(np.clip(9.4+q.normal()*.7,8,12.5));H=LH[hh]+(q.random()-.5)*(1.6 if hh>1 else .5);cm=CO[q.integers(len(CO))] if c else '';o=[]
    for n in(0,1):o.append(range_(*rg.batiment(r,float(w),l,float(H),g,n,cm,e)))
    return k,o,[float(w),l,float(H)],dict(ni.TOIT)
if __name__=='__main__':
    L=[(k,j) for k in sorted(NB) for j in range(NB[k])]
    mn=np.fromfile(O+'/monuments.bin','<f4').reshape(-1,17);ty=[J['noms'][int(q)-J['nmod']].split('~')[0] if int(q)-J['nmod']<len(J['noms']) and q>=J['nmod'] else '' for q in mn[:,0]];iw,_=pres_ville(mn[:,[13,15]]);KC={i:(k,{'mon':'azu'}.get(R_[iw[i]],R_[iw[i]]),hash((round(float(mn[i,13])),round(float(mn[i,15]))))%NC.get(k,5)) for i,k in enumerate(ty) if k in cv.C}
    with Pool(int(os.environ.get('COEURS',os.cpu_count()))) as P:Q=P.map(un,L,chunksize=8);KP=sorted({(q[3],q[2],hash((round(q[0]),round(q[1])))%5) for q in PA});QP=P.map(parc_,KP,chunksize=2);QC=P.map(civil_,sorted(set(KC.values())),chunksize=2);QG=P.map(grand_,sorted(set(GR.values()),key=str),chunksize=2)
    leg=J['leger'];leg+=[0]*(len(t)-len(leg));off=0;M=defaultdict(list);NF=[];TO=[0]
    class Fic:      # plusieurs fichiers : aucun ne depasse 700 Mo
        f=None
        def write(s,z):
            global off
            if s.f is None or off+len(z)>7e8:
                if s.f:s.f.close()
                NF.append('maisons-%d.mp4'%len(NF));s.f=open(O+'/'+NF[-1],'wb');off=0
            s.f.write(z);TO[0]+=len(z)
        def close(s):s.f.close()
    F=Fic()
    for k,o,d,T in Q:
        i=len(t)
        for z,q in o:F.write(z);t.append([off,len(z),*q,NF[-1]]);off+=len(z)
        leg.extend([0]*(len(t)-len(leg)));leg[i]=i+1;M[k].append((i,d,T))
    MP={}
    for a,o in QP:
        MP[a]=len(t);i=len(t)
        for z,q in o:F.write(z);t.append([off,len(z),*q,NF[-1]]);off+=len(z)
        leg.extend([0]*(len(t)-len(leg)));leg[i]=i+1
    print('squares dessines',len(KP));MC={}
    for a,o in QC:
        MC[a]=len(t);i=len(t)
        for z,q in o:F.write(z);t.append([off,len(z),*q,NF[-1]]);off+=len(z)
        leg.extend([0]*(len(t)-len(leg)));leg[i]=i+1
        if a[0] in('station_service','cinema','chateau_eau'):J.setdefault('ans',{})[str(i)]=[{'station_service':1922,'cinema':1912,'chateau_eau':1926}[a[0]],0]
    for i,a in KC.items():      # meme place, meme sens, une taille qui tient dans l'ancien terrain
        q=mn[i];e=t[int(q[0])][5:];n=t[MC[a]][5:];s=float(np.hypot(q[1],q[3]));c=[(e[0]+e[3])/2,(e[2]+e[5])/2];x=q[13]+q[1]*c[0]+q[9]*c[1];z=q[15]+q[3]*c[0]+q[11]*c[1];k=float(np.clip(min((e[3]-e[0])*s/(n[3]-n[0]),(e[5]-e[2])*s/(n[5]-n[2])),.72,1.0));d=[(n[0]+n[3])/2*k,(n[2]+n[5])/2*k];R=[q[1]/s,q[3]/s,q[9]/s,q[11]/s];q[0]=MC[a];q[1:13]=[R[0]*k,0,R[1]*k,0,0,k,0,0,R[2]*k,0,R[3]*k,0];q[13]=x-R[0]*d[0]-R[2]*d[1];q[15]=z-R[1]*d[0]-R[3]*d[1]
    MG={};NB_=[];fini=CH.copy()
    for a,o in QG:
        MG[a]=len(t);i=len(t)
        for z,q in o:F.write(z);t.append([off,len(z),*q,NF[-1]]);off+=len(z)
        leg.extend([0]*(len(t)-len(leg)));leg[i]=i+1
        if a[0]=='barre':J.setdefault('ans',{})[str(i)]=[1954+(a[3]*5+int(a[1]))%19,0]
    for i,a in GR.items():
        x,z,r=p[i,1:4];w,l=p[i,6:8]
        if a[0]=='barre':k=w/a[1];co,si=np.cos(r),np.sin(r);NB_.append([MG[a],co*k,0,-si*k,0,0,1,0,0,si*(l/11.5),0,co*(l/11.5),0,x,0,z,1]);fini[i]=True
        else:p[i,0]=MG[a];p[i,4]=w/a[2];p[i,5]=l/a[3];p[i,8]=a[4];p[i,11:14]=gd.MURS.get(a[1],gd.MURS['cen'])[0][:3];p[i,14:17]=(.54,.59,.64);p[i,17]=1;p[i,18]=.3;p[i,19]=1
    print('immeubles longs dates',int(fini.sum()),'ateliers',len(GR)-int(fini.sum()),'modeles',len(MG));mn=np.vstack([mn,np.array(NB_)])
    mn.astype('<f4').tofile(O+'/monuments.bin');print('lieux refaits',len(KC),'en',len(MC),'modeles')
    F.close();print('modeles',len(Q),'Mo',TO[0]/1e6,len(NF),'fichiers','triangles',np.mean([o[0][1][2]/3 for _,o,_,_ in Q]),np.mean([o[1][1][2]/3 for _,o,_,_ in Q]))
    n=0;AZ=['#f3c98a','#eeb27c','#e6856c','#f4dcaa','#f5e3c4','#efb9a0','#f7efdc','#e9a07a']
    for i in np.where(ok)[0]:
        c=M[(reg[i],int(ih[i]),int(ib[i]),int(com[i]),int(ex[i]))];m,d,T=c[int(u[i,2]*len(c))];mu=hexa((rg.ST[reg[i]]['mu'] if reg[i] in rg.ST else AZ)[int(u[i,3]*(6 if reg[i] not in('alp','cen') else 3))]);v=.96+.08*u[i,0]
        # la parcelle garde sa largeur ; la facade reste a sa place quand la profondeur change
        w,l=p[i,6],p[i,7];sz=float(np.clip(l/d[1],.55 if pat[i] else .86,1.14));p[i,0]=m;p[i,4]=w/d[0];p[i,5]=sz;L_=d[1]*sz;e=(l-L_)/2;p[i,1]+=np.sin(p[i,3])*e;p[i,2]+=np.cos(p[i,3])*e;p[i,7]=L_;p[i,8]=d[2];p[i,11:14]=[min(1,q*v) for q in (T.get('mu') or mu)];p[i,14:17]=T['c'];p[i,17]=T['k'];p[i,18]=T['pe'];p[i,19]=T.get('zz',0)+2*AN[i];n+=1
    b=np.zeros((len(PA),20),'f4')
    for i,q in enumerate(PA):b[i]=[MP[(q[3],q[2],hash((round(q[0]),round(q[1])))%5)],q[0],q[1],(i*2.4)%6.28,1,1,2*q[2]*.7,2*q[2]*.7,.05,0,0,1,1,1,.5,.6,.4,-1,0,0]
    p=np.vstack([p[~fini],b])
    # les cases changent un peu : on range de nouveau
    c=(p[:,1:3]//64).astype(int);o=np.lexsort((c[:,1],c[:,0]));p=p[o];c=c[o];p.astype('<f4').tofile(O+'/pres.bin');a,b,k=np.unique(c,axis=0,return_index=True,return_counts=True);np.c_[a,b,k].astype('<i4').tofile(O+'/pres.idx')
    p[(p[:,6]>1.5)&(p[:,17]>-.5)].astype('<f4').tofile(S+'/maisons.bin');json.dump(J,open(O+'/modeles.json','w'),separators=(',',':'));print('maisons remplacees',n)
