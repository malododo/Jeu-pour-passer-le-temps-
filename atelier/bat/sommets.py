# sommets.py source sortie : de vraies montagnes sur la carte agrandie. La ou il n'y a ni ville, ni route, ni eau, le relief monte en aretes ; tout ce qui est construit garde sa hauteur au centimetre.
# A la fin, relief.bin passe a 4 cm par unite (UR_ dans les programmes) : jusqu'a 1 310 m au lieu de 655.
import numpy as np,json,sys,cv2
S,O=sys.argv[1:3];P=12.5;W,H=48800,33550;nx,nz=int(W/P)+1,int(H/P)+1
h=np.fromfile(S+'/relief.bin','<i2').reshape(nz,nx).astype('f4')*.02;s=json.load(open(O+'/sim.json'))
# --- ce qui ne bouge pas : 0 = occupe
m=np.full((nz,nx),255,'u1');px=lambda a:np.round(np.asarray(a,float)/P).astype(np.int32)
ro=np.fromfile(S+'/routes.bin','<f4').reshape(-1,8);pt=np.fromfile(S+'/points.bin','<f4').reshape(-1,3)
for r in ro:cv2.polylines(m,[px(pt[int(r[0]):int(r[0]+r[1]),:2])],False,0,3)
q=np.fromfile(S+'/maisons.bin','<f4').reshape(-1,20);a=px(q[:,1:3]);m[a[:,1].clip(0,nz-1),a[:,0].clip(0,nx-1)]=0
for v in s['villes']:cv2.circle(m,tuple(map(int,px(v[1:3]))),int(v[4]*.8/P),0,-1)
for v in s['marques']:cv2.circle(m,tuple(map(int,px(v[1:3]))),4,0,-1)
for v in s['industries']:cv2.circle(m,tuple(map(int,px([v['x'],v['z']]))),20,0,-1)
for v in s['aeros']:cv2.circle(m,tuple(map(int,px([v['x'],v['z']]))),70,0,-1)
for v in s['cables']:cv2.line(m,tuple(map(int,px([v['x'],v['z']]))),tuple(map(int,px([v['x2'],v['z2']]))),0,8)
m[h<2]=0;m[[0,-1]]=0;m[:,[0,-1]]=0 if False else m[:,[0,-1]]
d=cv2.distanceTransform(m,cv2.DIST_L2,5)*P
# --- ou sont les montagnes : le relief moyen a 1,2 km
b=cv2.GaussianBlur(h,(0,0),90);haut=np.clip((cv2.dilate(b,np.ones((41,41)))-85)/150,0,1);haut=cv2.GaussianBlur(haut*haut*(3-2*haut),(0,0),40)
# --- les aretes : la ligne la plus loin de tout devient une crete ; un bruit en plis la dechire
def bruit(n,g):
    r=np.random.default_rng(g).random((nz//n+4,nx//n+4),'f4');y,x=np.mgrid[0:nz,0:nx].astype('f4')/n;return cv2.remap(r,x+1,y+1,cv2.INTER_CUBIC)
pli=lambda n,g:1-np.abs(cv2.GaussianBlur(bruit(n,g),(0,0),n*.10)*2-1)
R=.62*pli(64,1)**2+.38*pli(30,2)**2
D=cv2.GaussianBlur(np.clip(d-45,0,None),(0,0),2.2);k=np.clip(D/420,0,1);k=k*k*(3-2*k)
doux=cv2.GaussianBlur(h,(0,0),7);w=np.clip(D/160,0,1)*haut
# les flancs des vallees etaient en escalier : une passe douce, loin des routes
h2=cv2.GaussianBlur(h,(0,0),2.4);w3=np.clip((d-30)/60,0,1)*np.clip(haut*3,0,1)
base=(h*(1-w3)+h2*w3)*(1-w)+doux*w
mont=haut*np.minimum(D*.62,460*(1-np.exp(-D/430)))*(.42+.95*R)*(.35+.65*k)
n=base+mont
# style du jeu : des cretes rondes, sans dents de scie
g=cv2.GaussianBlur(n,(0,0),3.2);w2=np.clip(D/90,0,1)*np.clip(mont/40,0,1);n=n*(1-w2)+g*w2
# --- jamais plus raide que 48 degres : on rabote ce qui depasse
lim=P*1.12
for t in range(60):
    p=np.pad(n,1,'edge');v=np.minimum.reduce([p[:-2,1:-1],p[2:,1:-1],p[1:-1,:-2],p[1:-1,2:]])+lim
    q=np.where((d>30)&(n>v),n+(v-n)*.7,n)
    if np.abs(q-n).max()<.05:break
    n=q
fixe=d<30;n=np.where(fixe,h,n);n=np.minimum(n,980)
np.round(n/.04).astype('<i2').tofile(S+'/relief.bin')
# --- les arbres s'arretent vers 480 m et laissent les parois nues
A=np.fromfile(S+'/arbres.bin','<f4').reshape(-1,5);i,j=(A[:,0]/P).round().astype(int).clip(0,nx-1),(A[:,1]/P).round().astype(int).clip(0,nz-1)
pe=np.hypot(*np.gradient(n,P));mo=n-h;g=(mo[j,i]<25)|((n[j,i]<430+90*A[:,4])&(pe[j,i]<.85));A[g].tofile(S+'/arbres.bin')
print('sommet',round(float(h.max())),'puis',round(float(n.max())),'m ; au-dessus de 600 m',round(float((n>600).sum()*P*P/1e6),1),'km2, de 900 m',round(float((n>900).sum()*P*P/1e6),1),'km2 ; pente maxi',round(float(pe[d>30].max()),2),'; arbres retires',int((~g).sum()),'sur',len(A),'; construit bouge de',float(np.abs(n-h)[fixe].max()),'m')
