import numpy as np,cv2,json,sys
def dessine(D,ville,f,e=2.3,K=.42,lot=None):
    S=D+'/src';s=json.load(open(D+'/sim.json'));v=[q for q in s['villes'] if q[0]==ville][0];x0,z0,R=v[1],v[2],v[4]*e
    ro=np.fromfile(S+'/routes.bin','<f4').reshape(-1,8);pt=np.fromfile(S+'/points.bin','<f4').reshape(-1,3);p=np.fromfile(D+'/pres.bin','<f4').reshape(-1,20);h=np.fromfile(S+'/relief.bin','<i2').reshape(1761,2561)*.02
    W=int(2*R*K);X,Z=np.meshgrid(x0-R+np.arange(W)/K,z0-R+np.arange(W)/K);hh=cv2.remap(h.astype('f4'),(X/12.5).astype('f4'),(Z/12.5).astype('f4'),1);gx,gz=np.gradient(hh);sh=np.clip(200+gx*60+gz*60,120,240);im=np.dstack([sh*.62,sh,sh*.8]).astype('u1');im[hh<1]=(200,170,110)
    px=lambda q:np.round((np.asarray(q)[:,:2]-[x0-R,z0-R])*K*16).astype('i4')
    m=p[(np.abs(p[:,1]-x0)<R)&(np.abs(p[:,2]-z0)<R)]
    for a in m:
        c,s_=np.cos(a[3]),np.sin(a[3]);w,l=a[6]/2,a[7]/2;cv2.fillPoly(im,[px([(a[1]+u*c+t*s_,a[2]-u*s_+t*c) for u,t in((-w,-l),(w,-l),(w,l),(-w,l))])],(60,80,190) if a[6]>1.5 else (90,150,90),8,4)
    for r in ro:
        q=pt[int(r[0]):int(r[0]+r[1])]
        if len(q)>1 and abs(q[0,0]-x0)<R+300 and abs(q[0,1]-z0)<R+300:cv2.polylines(im,[px(q)],0,(50,50,50) if r[4]<6 else (90,140,180),max(1,int(2*r[3]*K)),8,4)
    cv2.circle(im,(W//2,W//2),int(v[4]*K),(0,0,255),1);cv2.putText(im,f'{ville} R={v[4]:.0f}',(8,20),0,.6,(0,0,255),2);cv2.imwrite(f,im,[1,88]);return im
if __name__=='__main__':
    I=[cv2.resize(dessine(sys.argv[1],n,'/tmp/loc/x.jpg'),(900,900),interpolation=3) for n in sys.argv[3:]];cv2.imwrite(sys.argv[2],np.hstack(I),[1,86])
