import sys,numpy as np,cv2,json
# zoom.py dossier W H pas x z rayon sortie
D,W,H,U=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),float(sys.argv[4]);I=[]
S=D+'/src/';nx,nz=int(W/12.5)+1,int(H/12.5)+1;h=(np.fromfile(S+'relief.bin','<i2').reshape(nz,nx)*U).astype('f4');ro=np.fromfile(S+'routes.bin','<f4').reshape(-1,8);pt=np.fromfile(S+'points.bin','<f4').reshape(-1,3);p=np.fromfile(D+'/pres.bin','<f4').reshape(-1,20)
for a in sys.argv[6:]:
    x0,z0,R=map(float,a.split(','));K=900/(2*R);X,Z=np.meshgrid(x0-R+np.arange(900)/K,z0-R+np.arange(900)/K);hh=cv2.remap(h,(X/12.5).astype('f4'),(Z/12.5).astype('f4'),1);im=cv2.applyColorMap(np.clip(hh*2,0,255).astype('u1'),cv2.COLORMAP_SUMMER);c=(hh//4).astype(int);e=(np.diff(c,axis=0,prepend=c[:1])!=0)|(np.diff(c,axis=1,prepend=c[:,:1])!=0);im[e]=(im[e]*.8).astype('u1');im[hh<.4]=(200,150,90);px=lambda q:np.round((q-[x0-R,z0-R])*K*16).astype('i4')
    for b in p[(np.abs(p[:,1]-x0)<R)&(np.abs(p[:,2]-z0)<R)&(p[:,6]>1.5)]:
        q,s=np.cos(b[3]),np.sin(b[3]);w,l=b[6]/2,b[7]/2;cv2.fillPoly(im,[px(np.array([(b[1]+u*q+v*s,b[2]-u*s+v*q) for u,v in((-w,-l),(w,-l),(w,l),(-w,l))]))],(150,190,245),8,4)
    for r in ro:
        q=pt[int(r[0]):int(r[0]+r[1])]
        if len(q)>1 and np.abs(q[:,0]-x0).min()<R and np.abs(q[:,1]-z0).min()<R:
            cv2.polylines(im,[px(q[:,:2])],0,(60,60,60) if (q[:,2]<-900).all() else (0,0,220),max(1,int(2*r[2]*K)),8,4);[cv2.circle(im,tuple(int(v) for v in px(k[:2])),int(1.2*K*16),(255,255,255),-1,8,4) for k in q] if R<200 else 0
    cv2.putText(im,a,(8,24),0,.7,(0,0,0),2);I.append(im)
cv2.imwrite(sys.argv[5],np.hstack(I))
