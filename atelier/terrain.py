# terrain.raw -> terrain.bin (hauteurs tous les 8 m, + maison et rue) et cout.bin (cout de passage d'une voie, tous les 24 m)
import numpy as np,json,cv2,sys
from PIL import Image
R,O=sys.argv[1:3];a=np.fromfile(R,'<u2').reshape(4096,5120);h=(a>>3).astype('u2');f=(a&3).astype('u2')
# grands lieux du jeu d'origine : aeroports, triages, lotissements... rien ne se construit dessus
G={'aero':240,'triage':140,'corons':60,'citejardin':80,'versailles':130,'hortillonnages':80,'maraicher':60,'lac':90,'chantier_naval':90,'commercial':95,'centre_co':60,'station_service':42,'entrepots':60,'ateliers':60,'usine_camions':90,'falaises':60,'stade':60,'chateau_royal':70,'citadelle':70,'chateau_caen':80,'cimetiere':42}
for m in json.load(open(O+'/sim.json'))['marques']:
    r=G.get(m[0].split('~')[0].split('_')[0] if m[0].startswith('aero') else m[0].split('~')[0])
    if r:
        i0,i1,j0,j1=[int(q) for q in((m[1]-r)/8,(m[1]+r)/8+2,(m[2]-r)/8,(m[2]+r)/8+2)];Z,X=np.mgrid[max(0,j0):j1,max(0,i0):i1]*8;f[max(0,j0):j1,max(0,i0):i1][np.hypot(X-m[1],Z-m[2])<r]|=1
# emprise au sol de chaque monument, tourne comme dans le jeu
_j=json.load(open(O+'/modeles.json'));_n=0
for q in np.fromfile(O+'/monuments.bin','<f4').reshape(-1,17):
    t=_j['tab'][int(q[0])][5:];x,z=q[13],q[15]
    c=[[x+q[1]*u+q[9]*w,z+q[3]*u+q[11]*w] for u,w in((t[0],t[2]),(t[3],t[2]),(t[3],t[5]),(t[0],t[5]))]
    if max(t[3]-t[0],t[5]-t[2])<6 or max(t[3]-t[0],t[5]-t[2])>400:continue
    k=np.zeros_like(f,'u1') if _n==0 else k;_n+=1;cv2.fillPoly(k,[np.round(np.array(c)/8*16).astype('i4')],1,shift=4);cv2.polylines(k,[np.round(np.array(c)/8*16).astype('i4')],True,1,shift=4)
f|=k.astype('u2');print('monuments',_n,'cases',int(k.sum()))
v=h<<2|f;Image.fromarray(np.stack([(v>>8).astype('u1'),(v&255).astype('u1')],-1),'LA').save('/tmp/t.png');open(O+'/terrain.bin','wb').write(open('/tmp/t.png','rb').read())
H=h.astype('f4')/8-16;c=3;n,m=1365,1706;H3=H[:n*c,:m*c].reshape(n,c,m,c);mo=H3.mean((1,3));gz,gx=np.gradient(cv2.GaussianBlur(mo,(0,0),1.2),24);pe=np.hypot(gx,gz)
bat=(f&1)[:n*c,:m*c].reshape(n,c,m,c).mean((1,3));rue=((f>>1)&1)[:n*c,:m*c].reshape(n,c,m,c).mean((1,3));eau=(H3<.4).mean((1,3))
co=1+np.maximum(0,pe-.03)*45+pe*8+eau*24+np.minimum(rue*2,1)*3
co+=cv2.GaussianBlur((bat>0).astype('f4'),(0,0),2.5)*8
Z,X=np.mgrid[0:n,0:m]*24+12
for q in json.load(open(O+'/sim.json'))['villes']:
    d=np.hypot(X-q[1],Z-q[2])/(q[4]*.75);co+=np.where(d<1,6*(1-d)+2,0)
co=np.where(bat>0,60,np.minimum(co,45));co[:3]=co[-3:]=255;co[:,:3]=co[:,-3:]=255
Image.fromarray(np.clip(co*4,4,255).astype('u1'),'L').save('/tmp/c.png');open(O+'/cout.bin','wb').write(open('/tmp/c.png','rb').read())
import os;print('terrain',os.path.getsize(O+'/terrain.bin')/1e6,'cout',os.path.getsize(O+'/cout.bin')/1e6,'Mo ; pente moyenne',pe.mean());cv2.imwrite('/tmp/lot/cout.jpg',cv2.resize(np.clip(co*4,0,255).astype('u1'),None,fx=1,fy=1))
# eau.bin : cases de 16 m ou un bateau passe (255), plus sombre pres des rives
n,m=2048,2560;H2=H[:n*2,:m*2].reshape(n,2,m,2).min((1,3));w=(H2<-.4).astype('u1');k_,l_=cv2.connectedComponents(w,connectivity=4);c_=np.bincount(l_.ravel());c_[0]=0;w=(c_[l_]>300).astype('u1');d=cv2.distanceTransform(w,cv2.DIST_L2,3);Image.fromarray(np.where(w>0,np.clip(60+d*45,0,255),0).astype('u1'),'L').save('/tmp/c.png');open(O+'/eau.bin','wb').write(open('/tmp/c.png','rb').read());print('eau',os.path.getsize(O+'/eau.bin')/1e6,'Mo',w.mean(),'plans d eau',int((c_>300).sum()))
