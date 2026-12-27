# terrain.raw -> terrain.bin (hauteurs tous les 8 m, + maison et rue) et cout.bin (cout de passage d'une voie, tous les 24 m)
import numpy as np,json,cv2,sys
from PIL import Image
R,O=sys.argv[1:3];a=np.fromfile(R,'<u2').reshape(3072,4096);h=(a>>3).astype('u2');f=(a&3).astype('u2')
v=h<<2|f;Image.fromarray(np.stack([(v>>8).astype('u1'),(v&255).astype('u1')],-1),'LA').save('/tmp/t.png');open(O+'/terrain.bin','wb').write(open('/tmp/t.png','rb').read())
H=h.astype('f4')/8-16;c=3;n,m=1024,1365;H3=H[:n*c,:m*c].reshape(n,c,m,c);mo=H3.mean((1,3));gz,gx=np.gradient(cv2.GaussianBlur(mo,(0,0),1.2),24);pe=np.hypot(gx,gz)
bat=(f&1)[:n*c,:m*c].reshape(n,c,m,c).mean((1,3));rue=((f>>1)&1)[:n*c,:m*c].reshape(n,c,m,c).mean((1,3));eau=(H3<.4).mean((1,3))
co=1+np.maximum(0,pe-.03)*45+pe*8+eau*9+np.minimum(rue*2,1)*3
co+=cv2.GaussianBlur((bat>0).astype('f4'),(0,0),2.5)*8
Z,X=np.mgrid[0:n,0:m]*24+12
for q in json.load(open(O+'/sim.json'))['villes']:
    d=np.hypot(X-q[1],Z-q[2])/(q[4]*.75);co+=np.where(d<1,6*(1-d)+2,0)
co=np.where(bat>0,60,np.minimum(co,45));co[:3]=co[-3:]=255;co[:,:3]=co[:,-3:]=255
Image.fromarray(np.clip(co*4,4,255).astype('u1'),'L').save('/tmp/c.png');open(O+'/cout.bin','wb').write(open('/tmp/c.png','rb').read())
import os;print('terrain',os.path.getsize(O+'/terrain.bin')/1e6,'cout',os.path.getsize(O+'/cout.bin')/1e6,'Mo ; pente moyenne',pe.mean());cv2.imwrite('/tmp/lot/cout.jpg',cv2.resize(np.clip(co*4,0,255).astype('u1'),None,fx=1,fy=1))
# eau.bin : cases de 16 m ou un bateau passe (255), plus sombre pres des rives
n,m=1536,2048;H2=H[:n*2,:m*2].reshape(n,2,m,2).max((1,3));w=(H2<-1.0).astype('u1');d=cv2.distanceTransform(w,cv2.DIST_L2,3);Image.fromarray(np.where(w>0,np.clip(80+d*40,0,255),0).astype('u1'),'L').save('/tmp/c.png');open(O+'/eau.bin','wb').write(open('/tmp/c.png','rb').read());print('eau',os.path.getsize(O+'/eau.bin')/1e6,'Mo',w.mean())
