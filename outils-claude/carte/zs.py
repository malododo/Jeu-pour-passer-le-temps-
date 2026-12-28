# zs.py src sortie x,z,r ... : rues seules, carte d'avant
import sys,numpy as np,cv2
S=sys.argv[1];ro=np.fromfile(S+'/routes.bin','<f4').reshape(-1,8);pt=np.fromfile(S+'/points.bin','<f4').reshape(-1,3);h=(np.fromfile(S+'/relief.bin','<i2').reshape(1761,2561)*.02).astype('f4');I=[]
n0=len(np.fromfile('/tmp/loc/so/routes.bin','<f4'))//8
for a in sys.argv[3:]:
    x,z,R=map(float,a.split(','));K=600/(2*R);X,Z=np.meshgrid(x-R+np.arange(600)/K,z-R+np.arange(600)/K);H=cv2.remap(h,(X/12.5).astype('f4'),(Z/12.5).astype('f4'),1);im=cv2.applyColorMap(np.clip(H*2,0,255).astype('u1'),cv2.COLORMAP_SUMMER);im[H<.45]=(200,150,90)
    for r in ro:
        q=pt[int(r[0]):int(r[0]+r[1])]
        if len(q)>1 and np.abs(q[:,0]-x).min()<R and np.abs(q[:,1]-z).min()<R:
            P=np.round((q[:,:2]-[x-R,z-R])*K*16).astype(int);cv2.polylines(im,[P],0,(0,0,220) if (q[:,2]>-900).any() else (40,40,40),max(1,int(2*r[2]*K)),8,4)
            for e in(P[0],P[-1]):cv2.circle(im,tuple(int(v) for v in e),40,(255,255,255),-1,8,4)
    I.append(im)
while len(I)%4:I.append(I[0]*0)
cv2.imwrite(sys.argv[2],np.vstack([np.hstack(I[i:i+4]) for i in range(0,len(I),4)]))
