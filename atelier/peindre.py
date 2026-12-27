# La France vue de haut, peinte une fois pour toutes : champs, maisons et routes, a 8 m par point.
# peindre.py source dossier-de-loin sortie.jpg
import numpy as np,cv2,sys,zlib
S,C,O=sys.argv[1:4]
W,H,K=8192,6144,4.0      # dessinee deux fois plus fin, puis reduite
# le fond vient des morceaux du niveau 3 : la couleur est la meme des deux cotes de la frontiere
ix=np.fromfile(C+'/loin.bin','<i4').reshape(-1,15);F=open(C+'/loin.mp4','rb')
im=np.zeros((H,W,3),'u1');n=int(2048/K);d=np.float32([[127/n,0,63.5/n],[0,127/n,63.5/n]])
for t in ix:
    if t[0]!=3:continue
    F.seek(np.uint32(t[5]));b=zlib.decompress(F.read(int(t[6])));q=np.frombuffer(b[-49152:],'u1').reshape(128,128,3)
    x,y=int(t[1])*n,int(t[2])*n
    if x>=W or y>=H:continue
    im[y:y+n,x:x+n]=cv2.warpAffine(q,d,(n,n),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
h=np.fromfile(S+'/maisons.bin','<f4').reshape(-1,20)
co,si=np.cos(h[:,3]),np.sin(h[:,3]);a=np.maximum(h[:,6]*.5,4.0);b=np.maximum(h[:,7]*.5,4.0)
P=np.empty((len(h),4,2))
for i,(u,v) in enumerate(((-1,-1),(1,-1),(1,1),(-1,1))):
    P[:,i,0]=h[:,1]+co*u*a+si*v*b;P[:,i,1]=h[:,2]-si*u*a+co*v*b
Q=np.round(P/K*16).astype(np.int32);T=np.clip(h[:,14:17]*255*1.02,0,255)
R=np.fromfile(S+'/routes.bin','<f4').reshape(-1,8);X=np.fromfile(S+'/points.bin','<f4').reshape(-1,3)
L=[(int(r[4]),np.round(X[int(r[0]):int(r[0]+r[1]),:2]/K*16).astype(np.int32)) for r in R]
def traits(rangs,e,coul):
    cv2.polylines(im,[p for g,p in L if g in rangs],False,coul,e,cv2.LINE_AA,4)
ombre=np.round((P+[3.5,3.0])/K*16).astype(np.int32)
for q in ombre:cv2.fillConvexPoly(im,q,(120,128,104),cv2.LINE_AA,4)
for q,t in zip(Q,T):cv2.fillConvexPoly(im,q,tuple(map(int,t)),cv2.LINE_AA,4)
traits({1,2,3},4,(222,210,184));traits({1,2,3},2,(104,106,112))
traits({5,6,7},7,(232,222,198));traits({5,6,7},5,(84,87,97))
im=cv2.resize(im,(W//2,H//2),interpolation=cv2.INTER_AREA)
cv2.imwrite(O,im[:,:,::-1],[cv2.IMWRITE_JPEG_QUALITY,90]);print('peinture',im.shape)
