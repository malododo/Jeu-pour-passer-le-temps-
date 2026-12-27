# relief_nice.py : l'aeroport de Nice en ile aux coins ronds, et la fausse passe d'eau entre la ville et la Promenade comblee
import numpy as np,cv2,sys
F=sys.argv[1];r=np.fromfile(F,'<i2').reshape(1761,2561);h=r*.02;Z,X=np.mgrid[0:1761,0:2561]*12.5
q=(X>22900)&(X<24100)&(Z>18850)&(Z<19700)
# rectangle arrondi autour des pistes, elargi de 30 m, rayon 100 m, avec une plage en pente
cx,cz,a,b,R=23481,19318,286,148,100
dx,dz=np.abs(X-cx)-(a-R),np.abs(Z-cz)-(b-R);d=np.hypot(np.maximum(dx,0),np.maximum(dz,0))+np.minimum(np.maximum(dx,dz),0)-R
rect=(np.abs(X-cx)<262)&(np.abs(Z-cz)<124);mer=np.where(rect,-5.,h);t=np.clip((d+8)/38,0,1);t=t*t*(3-2*t);ile=3.4*(1-t)-5*t
n=np.where(d<34,np.maximum(ile,np.where(d>0,mer,ile)),h);n=np.where(rect&(d>=30),np.minimum(h,-3.),n)
# le reste de la cote ne bouge pas : seulement l'ile et 34 m autour
h2=np.where(q&((d<34)|rect),n,h)
# la passe de 25 m entre la ville et la plage
# seulement au nord de la Promenade (sa ligne, relevee dans le reseau)
zr=np.interp(X[0],[23466,23566,23700,23880,24060],[19055,19030,19004,18978,18966])[None]
c=(X>23472)&(X<24060)&(Z>18945)&(Z<zr+14)&(h2<1.7);h3=h2.copy();h3[c]=1.9;g=cv2.GaussianBlur(h3.astype('f4'),(0,0),1.1);z=cv2.dilate(c.astype('u1'),np.ones((3,3)))>0;h3=np.where(z&(h2<2.6),np.maximum(g,1.7),h3)
o=np.where(np.abs(h3-h)>.005,np.round(h3/.02),r).astype('<i2');print('cases changees',int((o!=r).sum()));o.tofile(sys.argv[2])
