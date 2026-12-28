# etirer.py source sortie couleur.bin : agrandit la carte. Les villes gardent leur taille et glissent d'un bloc ; champs, forets et routes s'etirent entre elles (champ.py).
import numpy as np,json,sys,cv2,zlib,struct
from scipy.interpolate import LinearNDInterpolator
D=__file__.rsplit('/',1)[0];sys.path.insert(0,D);import champ as ch
S,O,CO=sys.argv[1:4];s=json.load(open(O+'/sim.json'));A,T=ch.champ(s['villes']);K,C=ch.K,ch.C;W,H=ch.W,ch.H;W2,H2=round(W*K),round(H*K);LX,LZ=49152,40960
A.astype('<f4').tofile(O+'/champ.bin');bouge=lambda x,z:ch.lire(A,x,z)
RU=ch.Rues(A,S);print('carrefours replaces',RU.libres,'rues redressees',RU.redressees)
def pose(a,i,j):q=RU.suivre(a[:,i],a[:,j]);a[:,i]+=q[:,0].astype(a.dtype);a[:,j]+=q[:,1].astype(a.dtype)
# --- le chemin inverse, tous les 12,5 m : d'ou vient ce point ?
nz,nx=A.shape[:2];X,Z=np.meshgrid(np.arange(nx)*C,np.arange(nz)*C);U,V=X+A[...,0],Z+A[...,1]
f=LinearNDInterpolator(np.c_[U.ravel(),V.ravel()],np.c_[X.ravel(),Z.ravel()]);nX,nZ=int(W2/12.5)+1,int(H2/12.5)+1
I=np.empty((nZ,nX,2),'f4')
for j in range(0,nZ,200):
    a,b=np.meshgrid(np.arange(nX)*12.5,np.arange(j,min(nZ,j+200))*12.5);I[j:j+200]=f(a,b)
m=np.isnan(I[...,0]);I[m]=np.stack([np.meshgrid(np.arange(nX)*12.5/K,np.arange(nZ)*12.5/K)[k] for k in(0,1)],-1)[m]
# dans une ville, le bloc est exact au centimetre
r=np.round(I*8)/8;I=np.where(np.abs(r-I)<.02,r,I).astype('f4');print('carte',W2,H2,'points perdus',int(m.sum()))
def tire(im,pas,dec,n,m,mode):      # im : une image de l'ancienne carte, un point tous les pas metres ; n x m points dans la nouvelle
    o=np.zeros((m,n)+im.shape[2:],im.dtype)
    for j in range(0,m,1024):
        for i in range(0,n,1024):
            b,a=min(m,j+1024),min(n,i+1024);gx=((np.arange(i,a)+dec)*pas/12.5).astype('f4');gz=((np.arange(j,b)+dec)*pas/12.5).astype('f4')
            gx,gz=np.meshgrid(np.minimum(gx,nX-1.001),np.minimum(gz,nZ-1.001));q=cv2.remap(I,gx,gz,cv2.INTER_LINEAR);u=(q[...,0]/pas-dec).astype('f4');v=(q[...,1]/pas-dec).astype('f4')
            x0,x1,y0,y1=max(0,int(u.min())-4),min(im.shape[1],int(u.max())+6),max(0,int(v.min())-4),min(im.shape[0],int(v.max())+6)
            if x1<=x0 or y1<=y0:continue
            o[j:b,i:a]=cv2.remap(np.ascontiguousarray(im[y0:y1,x0:x1]),u-x0,v-y0,mode,borderMode=cv2.BORDER_REPLICATE).reshape(o[j:b,i:a].shape)
    return o
h=np.fromfile(S+'/relief.bin','<i2').reshape(1761,2561).astype('f4');hh=tire(h,12.5,0,nX,nZ,cv2.INTER_CUBIC);l=tire(h,12.5,0,nX,nZ,cv2.INTER_LINEAR)
# la cote reste nette : la courbe douce ne depasse jamais dans l'eau
hh=np.where((l<100)|(np.abs(hh-l)>400),l,hh);np.round(hh).astype('<i2').tofile(S+'/relief.bin');del h,hh,l
q=np.fromfile(S+'/solt.bin','u1').reshape(441,641,4);n=(W2//50+1,H2//50+1);a=tire(q,50,0,*n,cv2.INTER_NEAREST);b=tire(q,50,0,*n,cv2.INTER_LINEAR);a[...,2:]=b[...,2:];a.tofile(S+'/solt.bin')
q=np.fromfile(CO,'u1').reshape(881,1281,4);tire(q,25,0,W2//25+1,H2//25+1,cv2.INTER_LINEAR).tofile(O+'/couleur.bin')
q=np.fromfile(S+'/urbain.bin','u1').reshape(12288,16384,2);u=tire(q,2,.5,LX//2,LZ//2,cv2.INTER_LINEAR);u.tofile(S+'/urbain.bin');print('sol pave',(q[...,0]>127).sum()*4/1e6,'puis',(u[...,0]>127).sum()*4/1e6,'km2');del q,u
q=np.unpackbits(np.frombuffer(zlib.decompress(open(O+'/occupe.bin','rb').read()),'u1'),bitorder='little').reshape(6144,8192);u=tire(q,4,.5,LX//4,LZ//4,cv2.INTER_NEAREST);open(O+'/occupe.bin','wb').write(zlib.compress(np.packbits(u.ravel(),bitorder='little').tobytes(),9))
# --- les routes : les longs morceaux droits prennent des points de plus, pour suivre l'etirement en douceur
ro=np.fromfile(S+'/routes.bin','<f4').reshape(-1,8);pt=np.fromfile(S+'/points.bin','<f4').reshape(-1,3);P=[];k=0;lo=[0,0]
for r in ro:
    a,n=int(r[0]),int(r[1]);p=pt[a:a+n].astype('f8');fi=bouge(p[:,0],p[:,1]);g=p[:,:2]+RU.D[a:a+n];ec=RU.D[a:a+n]-fi;L=[]
    for i in range(n):
        L.append((g[i,0],g[i,1],p[i,2]))
        if i<n-1:
            d=np.hypot(*(g[i+1]-g[i]));e=int(d//13);lo[0]+=np.hypot(*(p[i+1,:2]-p[i,:2]));lo[1]+=d
            if e>0 and d<900:
                t=np.arange(1,e+1)/(e+1);q=p[i,:2]+(p[i+1,:2]-p[i,:2])*t[:,None];q=q+bouge(q[:,0],q[:,1])+ec[i]*(1-t[:,None])+ec[i+1]*t[:,None] if np.abs(ec[i:i+2]).max()<.5 else g[i]+(g[i+1]-g[i])*t[:,None];y0,y1=p[i,2],p[i+1,2]
                L+=[(x,z,-999. if y0<-900 or y1<-900 else y0+(y1-y0)*w) for (x,z),w in zip(q,t)]
    r[0]=k;r[1]=len(L);k+=len(L);P+=L
import virages;ro,P=virages.adoucir(ro,np.array(P,'f8'))
np.array(P,'<f4').tofile(S+'/points.bin');ro.astype('<f4').tofile(S+'/routes.bin');print('routes',round(lo[0]/1000),'puis',round(lo[1]/1000),'km, points',len(pt),len(P))
# --- maisons, arbres, lieux
def range64(p):c=(p[:,1:3]//64).astype(int);o=np.lexsort((c[:,1],c[:,0]));return p[o],c[o]
q=np.fromfile(S+'/maisons.bin','<f4').reshape(-1,20);pose(q,1,2);q.tofile(S+'/maisons.bin')
q=np.fromfile(O+'/pres.bin','<f4').reshape(-1,20);pose(q,1,2);q,c=range64(q);q.tofile(O+'/pres.bin');a,b,n=np.unique(c,axis=0,return_index=True,return_counts=True);np.c_[a,b,n].astype('<i4').tofile(O+'/pres.idx')
q=np.fromfile(S+'/arbres.bin','<f4').reshape(-1,5);gx=np.gradient(A[...,0],C,axis=1)+1;gz=np.gradient(A[...,1],C,axis=0)+1;J=np.clip(gx*gz,1,6);rng=np.random.default_rng(5);d=J[np.clip((q[:,1]/C).round().astype(int),0,nz-1),np.clip((q[:,0]/C).round().astype(int),0,nx-1)]-1
n=np.floor(d*.95+rng.random(len(q))).astype(int);n[(q[:,3]>=4)&(q[:,3]!=8)]=0;e=np.repeat(q,n,axis=0);a0=len(q);pose(q,0,1);pose(e,0,1);w=rng.random(len(e))*6.283;t=9+rng.random(len(e))*34;e[:,0]+=np.cos(w)*t;e[:,1]+=np.sin(w)*t;e[:,2]*=.8+.4*rng.random(len(e));e[:,4]=rng.random(len(e));np.vstack([q,e]).astype('<f4').tofile(S+'/arbres.bin');print('arbres',a0,'puis',a0+len(e))
q=np.fromfile(S+'/parcs.bin','<f4').reshape(-1,3);pose(q,0,1);q.tofile(S+'/parcs.bin')
q=np.fromfile(O+'/monuments.bin','<f4').reshape(-1,17);MN0=q[:,[13,15]].astype(float);pose(q,13,15);MN1=q[:,[13,15]].astype(float);q.tofile(O+'/monuments.bin')
b=open(S+'/peint.bin','rb').read();w,h=struct.unpack('<2i',b[:8]);x,z,p=struct.unpack('<3f',b[8:20]);d=bouge(np.array([x+w*p/2]),np.array([z+h*p/2]))[0];open(S+'/peint.bin','wb').write(b[:8]+struct.pack('<3f',x+d[0],z+d[1],p)+b[20:])
b=open(O+'/batiments.bin','rb').read();gx,gz,n=struct.unpack('<3i',b[:12]);f_=np.frombuffer(b,'<f4',-1,12+(gx*gz+1)*4).reshape(-1,6).copy();pose(f_,0,1);gx,gz=W2//100+1,H2//100+1;c=((f_[:,1]//100)*gx+f_[:,0]//100).astype(int);o=np.argsort(c,kind='stable');open(O+'/batiments.bin','wb').write(struct.pack('<3i',gx,gz,len(f_))+np.r_[0,np.cumsum(np.bincount(c,minlength=gx*gz))].astype('<i4').tobytes()+f_[o].tobytes())
def un(x,z):d=bouge(np.array([x]),np.array([z]))[0];return float(x+d[0]),float(z+d[1])
# les noms sur la carte, la liste des villes et le bouton « aller » lisent modeles.json : memes villes, memes noms, meme place
J_=json.load(open(O+'/modeles.json'));K_=[(v[1],v[2],v[0]) for v in s['villes']]
for v in J_['villes']:
    x_,z_,n_=min(K_,key=lambda q:(q[0]-v[1])**2+(q[1]-v[2])**2);v[0]=n_ if abs(x_-v[1])+abs(z_-v[2])<4 else v[0];v[1],v[2]=un(v[1],v[2])
json.dump(J_,open(O+'/modeles.json','w'),separators=(',',':'))
for v in s['villes']:v[1],v[2]=un(v[1],v[2])
for m_ in s['marques']:      # le repere de la carte reste colle a son batiment
    d_=np.hypot(MN0[:,0]-m_[1],MN0[:,1]-m_[2]);i_=int(d_.argmin())
    if d_[i_]<8:m_[1],m_[2]=round(float(m_[1]+MN1[i_,0]-MN0[i_,0]),1),round(float(m_[2]+MN1[i_,1]-MN0[i_,1]),1)
    else:m_[1],m_[2]=un(m_[1],m_[2])
for k_ in('industries','aeros'):
    for m_ in s[k_]:m_['x'],m_['z']=un(m_['x'],m_['z'])
for m_ in s['cables']:
    # un cable garde sa longueur : ses deux bouts glissent ensemble
    d=bouge(np.array([(m_['x']+m_['x2'])/2]),np.array([(m_['z']+m_['z2'])/2]))[0]
    for a,b in(('x',0),('x2',0),('z',1),('z2',1)):m_[a]=float(m_[a]+d[b])
    if isinstance(m_.get('P'),list):m_['P']=[[q[0]+d[0],*q[1:-1],q[-1]+d[1]] if isinstance(q,list) and len(q)>=2 else q for q in m_['P']]
s['carte']=[W2,H2];json.dump(s,open(O+'/sim.json','w'),ensure_ascii=False,separators=(',',':'))
np.array([[m_['x'],m_['z'],m_['ry']] for m_ in s['industries']],'<f4').tofile(S+'/indu.bin');print('fini')
