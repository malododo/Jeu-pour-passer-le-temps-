# france.py source(dossier modifie par nice.sh) sortie : remplace toutes les maisons de France par des modeles neufs, choisis selon la region, la taille et le quartier
import numpy as np,json,sys,zlib,os
from multiprocessing import Pool
D=__file__.rsplit('/',1)[0];sys.path.insert(0,D);S,O=sys.argv[1:3];import regions as rg,nice as ni
from pieces import hexa,FIN
from cuisson import range_
from collections import Counter,defaultdict
J=json.load(open(O+'/modeles.json'));V=json.load(open(O+'/sim.json'))['villes'];p=np.fromfile(O+'/pres.bin','<f4').reshape(-1,20);t=J['tab'];NM=J['nmod']
LB=np.array([4.6,5.6,6.5,7.3,8.1,8.8,9.5,10.2,11,12,13.5,15.5,18,21]);LH=np.array([3.4,5.8,8.9,11.8,14.8,17.8,21.0])
# les vieux modeles seulement ; les tres grands batiments (fermes, usines, barres) gardent les leurs pour l'instant
ok=(p[:,0]<NM)&(p[:,6]<22.5)&(p[:,7]<19)
X=np.array([[v[1],v[2],v[4],v[3]] for v in V]);R_=[v[9] for v in V]
def pres_ville(q):
    b=np.zeros(len(q),int);d=np.full(len(q),1e18)
    for i,(x,z,r,_) in enumerate(X):e=np.hypot(q[:,0]-x,q[:,1]-z)/max(r,120)*(1 if r>300 else 1.15);m=e<d;d[m]=e[m];b[m]=i
    return b,d
iv,dv=pres_ville(p[:,1:3]);reg=np.array([{'mon':'azu'}.get(R_[i],R_[i]) for i in iv])
# en montagne, au-dela des Alpes : la hauteur du lieu commande le chalet
u=np.random.default_rng(1900).random((len(p),4));ib=np.argmin(np.abs(p[:,6:7]-LB),1);h=p[:,8].copy();h[h<5]=3.4;ih=np.argmin(np.abs(h[:,None]-LH),1)
big=X[iv,2]>330;ih[big&(dv<.35)&(ih==2)&(u[:,0]<.45)]=3                       # le coeur des villes un peu plus haut
com=np.where((ih>=2)&(ih<=5)&(dv<.62)&(u[:,1]<np.where(dv<.3,.72,.42)),1,0)
cles=Counter(zip(reg[ok],ih[ok].tolist(),ib[ok].tolist(),com[ok].tolist()));tot=int(os.environ.get('MODELES','3000'));po={k:n**.5 for k,n in cles.items()};s=sum(po.values());NB={k:int(np.clip(round(v/s*tot),1,16)) for k,v in po.items()}
CO=['boulangerie']*3+['café']*4+['restaurant']*2+['épicerie']*2+['pharmacie','boucherie','librairie','coiffeur','tabac','quincaillerie','fleuriste','tailleur','droguerie','mode','chaussures','photographe','pâtisserie','primeur','bijoutier','chapelier','banque','hôtel','garage','fromager','brasserie']
print('familles',len(NB),'modeles',sum(NB.values()),'maisons',int(ok.sum()),'gardees',int((~ok&(p[:,0]<NM)).sum()))
def un(a):
    k,j=a;r,hh,b,c=k;g=(hash((hh,b,c,j))*7919+sum(map(ord,r))*104729)%(1<<30);q=np.random.default_rng(g);w=LB[b];l=float(np.clip(9.4+q.normal()*.7,8,12.5));H=LH[hh]+(q.random()-.5)*(1.6 if hh>1 else .5);cm=CO[q.integers(len(CO))] if c else '';o=[]
    for n in(0,1):o.append(range_(*rg.batiment(r,float(w),l,float(H),g,n,cm)))
    return k,o,[float(w),l,float(H)],dict(ni.TOIT)
if __name__=='__main__':
    L=[(k,j) for k in sorted(NB) for j in range(NB[k])]
    with Pool(int(os.environ.get('COEURS','2'))) as P:Q=P.map(un,L,chunksize=8)
    leg=J['leger'];leg+=[0]*(len(t)-len(leg));F=open(O+'/maisons.mp4','wb');off=0;M=defaultdict(list)
    for k,o,d,T in Q:
        i=len(t)
        for z,q in o:F.write(z);t.append([off,len(z),*q,'maisons.mp4']);off+=len(z)
        leg.extend([0]*(len(t)-len(leg)));leg[i]=i+1;M[k].append((i,d,T))
    F.close();print('modeles',len(Q),'Mo',off/1e6,'triangles',np.mean([o[0][1][2]/3 for _,o,_,_ in Q]),np.mean([o[1][1][2]/3 for _,o,_,_ in Q]))
    n=0;AZ=['#f3c98a','#eeb27c','#e6856c','#f4dcaa','#f5e3c4','#efb9a0','#f7efdc','#e9a07a']
    for i in np.where(ok)[0]:
        c=M[(reg[i],int(ih[i]),int(ib[i]),int(com[i]))];m,d,T=c[int(u[i,2]*len(c))];mu=hexa((rg.ST[reg[i]]['mu'] if reg[i] in rg.ST else AZ)[int(u[i,3]*(6 if reg[i] not in('alp','cen') else 3))]);v=.96+.08*u[i,0]
        # la parcelle garde sa largeur ; la facade reste a sa place quand la profondeur change
        w,l=p[i,6],p[i,7];sz=float(np.clip(l/d[1],.86,1.14));p[i,0]=m;p[i,4]=w/d[0];p[i,5]=sz;L_=d[1]*sz;e=(l-L_)/2;p[i,1]+=np.sin(p[i,3])*e;p[i,2]+=np.cos(p[i,3])*e;p[i,7]=L_;p[i,8]=d[2];p[i,11:14]=[min(1,q*v) for q in (T.get('mu') or mu)];p[i,14:17]=T['c'];p[i,17]=T['k'];p[i,18]=T['pe'];p[i,19]=T.get('zz',0);n+=1
    # les cases changent un peu : on range de nouveau
    c=(p[:,1:3]//64).astype(int);o=np.lexsort((c[:,1],c[:,0]));p=p[o];c=c[o];p.astype('<f4').tofile(O+'/pres.bin');a,b,k=np.unique(c,axis=0,return_index=True,return_counts=True);np.c_[a,b,k].astype('<i4').tofile(O+'/pres.idx')
    p[p[:,6]>1.5].astype('<f4').tofile(S+'/maisons.bin');json.dump(J,open(O+'/modeles.json','w'),separators=(',',':'));print('maisons remplacees',n)
