# pentes.py src : aucune route ne monte a plus de 17 %. Les profils trop raides s'etalent sur les rues voisines, puis le sol et les tabliers suivent.
import numpy as np,sys,subprocess
# avec les tailles de la grille (lignes colonnes) : apres l'agrandissement
SH=tuple(int(v) for v in sys.argv[3:5]) if len(sys.argv)>4 else (1761,2561)
if len(sys.argv)<3 or sys.argv[2]=='trois':
    S=sys.argv[1]
    for k in range(3):subprocess.run([sys.executable,sys.argv[0],S,'une',str(SH[0]),str(SH[1])],check=True)
    sys.exit()
S=sys.argv[1];PM=.145 if len(sys.argv)>4 else .165;ro=np.fromfile(S+'/routes.bin','<f4').reshape(-1,8);pt=np.fromfile(S+'/points.bin','<f4').reshape(-1,3);RB=np.fromfile(S+'/relief.bin','<i2').reshape(*SH);H=RB*.02
def sol(x,z):
    u,v=x/12.5,z/12.5;i=np.clip(u.astype(int),0,SH[1]-2);j=np.clip(v.astype(int),0,SH[0]-2);u=u-i;v=v-j
    return (H[j,i]*(1-u)+H[j,i+1]*u)*(1-v)+(H[j+1,i]*(1-u)+H[j+1,i+1]*u)*v
X=pt[:,0].astype('f8');Z=pt[:,1].astype('f8');pose=pt[:,2]<-900;n=len(pt)
de=np.zeros(n,bool);tun=np.zeros(n,bool);w=np.zeros(n);cl=np.zeros(n);A=[]
for r in ro:
    a,m=int(r[0]),int(r[1])
    if m<2:continue
    de[a:a+m]=True;tun[a:a+m]=r[5]==2;w[a:a+m]=max(r[2],r[3]);cl[a:a+m]=r[4];A.append(np.arange(a,a+m-1))
A=np.concatenate(A);L=np.maximum(np.hypot(X[A+1]-X[A],Z[A+1]-Z[A]),.05)
if len(sys.argv)>4 or 'doux' in sys.argv:PM=np.where(cl[A]<2.5,.07,.12)      # une grande route monte moins qu'une ruelle
Y=np.where(pose,sol(X,Z),pt[:,2])
Yb=Y.copy()
# le sol sous une rue est deja lisse par l'atelier : on regarde la moyenne avec les voisins
for k in range(6):
    s=Y.copy();c=np.ones(n)
    for a,b in((A,A+1),(A+1,A)):np.add.at(s,a,Y[b]);np.add.at(c,a,1)
    Y=np.where(pose,s/c,Y)
# les bouts de rue qui se touchent sont un meme point
K=np.round(X*2).astype(np.int64)*200000+np.round(Z*2).astype(np.int64);bouts=np.unique(np.r_[ro[:,0].astype(int),(ro[:,0]+ro[:,1]-1).astype(int)]);bouts=bouts[de[bouts]]
_,inv=np.unique(K[bouts],return_inverse=True);inv=inv.ravel();ng=inv.max()+1
def egal(V,f,ini):
    g=np.full(ng,ini);f.at(g,inv,V[bouts]);V[bouts]=g[inv]
def raide(V):
    g=np.abs(V[A+1]-V[A])/L;return g
o0=raide(Y);print('morceaux a plus de 18 % :',int(((o0>.18)&(L>2)).sum()),'le pire',round(float(o0[L>2].max()*100)),'%')
U=Y.copy();D=Y.copy()
for k in range(4000):
    u=U.copy();d=D.copy()
    np.minimum.at(U,A,U[A+1]+PM*L);np.minimum.at(U,A+1,U[A]+PM*L);np.maximum.at(D,A,D[A+1]-PM*L);np.maximum.at(D,A+1,D[A]-PM*L)
    egal(U,np.minimum,1e9);egal(D,np.maximum,-1e9)
    if max(np.abs(u-U).max(),np.abs(d-D).max())<.01:break
N=(U+D)/2;dy=N-Y;ch=de&((np.abs(dy)>.25)|(pose&(np.abs(N-Yb)>.3)))      # la ou le vrai sol fait une marche sous la rue, il prend lui aussi le profil adouci
o1=raide(N);print('apres :',int(((o1>.18)&(L>2)).sum()),'le pire',round(float(o1[L>2].max()*100)),'% ; points deplaces',int(ch.sum()),'au plus de',round(float(np.abs(dy).max()),1),'m,',k,'tours')
# les tabliers
t=ch&~pose;pt[t,2]=N[t]
# le terrain : sous une rue posee, ou au-dessus d'un tablier devenu trop bas
base=de&~tun&(pose|(ch&(N<sol(X,Z)+.3)&(N>sol(X,Z)-12)));mk=np.zeros((SH[1]*12//80+30,SH[0]*12//80+30),bool)
for i in np.where(ch&~tun)[0]:
    a,b=int(X[i]/80),int(Z[i]/80);mk[max(0,a-1):a+2,max(0,b-1):b+2]=True
q=np.where(base&mk[np.clip((X/80).astype(int),0,mk.shape[0]-1),np.clip((Z/80).astype(int),0,mk.shape[1]-1)])[0];W=np.zeros(H.shape);V=np.zeros(H.shape);M=np.zeros(H.shape)
for i in q:
    ci,cj=X[i]/12.5,Z[i]/12.5;R=5
    i0,i1,j0,j1=max(0,int(ci)-R),min(SH[1]-1,int(ci)+R+1),max(0,int(cj)-R),min(SH[0]-1,int(cj)+R+1)
    gx,gz=np.meshgrid(np.arange(i0,i1+1),np.arange(j0,j1+1));d=np.hypot(gx-ci,gz-cj)*12.5
    pl=w[i]+13;f=np.clip(1-(d-pl)/42,0,1);f=f*f*(3-2*f);p=np.exp(-(d/11)**2)+1e-9
    cible=N[i]-(0 if pose[i] else .35);s=np.s_[j0:j1+1,i0:i1+1]
    W[s]+=p*(f>0);V[s]+=p*(f>0)*cible
    if ch[i]:M[s]=np.maximum(M[s],f)
m=W>0;C=H.copy();C[m]=V[m]/W[m];H2=H*(1-M)+C*M
# jamais de mer creusee ni comblee
mer=H<.4;H2[mer]=H[mer];H2=np.where(m&~mer,np.maximum(H2,.6),H2)
# une chaussee posee ne trempe jamais : une berge la porte, large de deux cases
def eau2(x,z):
    global H
    h=H;H=H2;r=sol(x,z);H=h;return r
bas=np.where(base&pose&(eau2(X,Z)<.9))[0]
for i in bas:
    ci,cj=X[i]/12.5,Z[i]/12.5;i0,i1,j0,j1=max(0,int(ci)-2),min(SH[1]-1,int(ci)+3),max(0,int(cj)-2),min(SH[0]-1,int(cj)+3);gx,gz=np.meshgrid(np.arange(i0,i1+1),np.arange(j0,j1+1));f=np.hypot(gx-ci,gz-cj)*12.5<w[i]+13.5;s=np.s_[j0:j1+1,i0:i1+1];H2[s]=np.where(f,np.maximum(H2[s],1.1),H2[s])
print('berges sous une chaussee',len(bas))
print('cases du relief changees',int((np.abs(H2-H)>.05).sum()),'au plus',round(float(np.abs(H2-H).max()),1),'m')
np.where(np.abs(H2-H)>.01,np.round(H2*50),RB).astype('<i2').tofile(S+'/relief.bin');pt.astype('<f4').tofile(S+'/points.bin')
