# Range le sol des villes en plusieurs fichiers, et l'ancien decor au nouveau format : couper.py villes sortie [ancien deco.idx]
import numpy as np,sys
A,O=sys.argv[1],sys.argv[2];t=np.fromfile(A+'/villes.bin','<i4').reshape(-1,15);f=open(A+'/villes.mp4','rb').read();o=np.lexsort((t[:,2],t[:,1]//16));n=0;k=0;F=open(O+'/villes-0.mp4','wb');R=[]
for q in t[o]:
    a,s=int(q[5]),int(q[6])
    if k+s>112e6:F.close();n+=1;k=0;F=open(O+'/villes-%d.mp4'%n,'wb')
    F.write(f[a:a+s]);R.append([q[1],q[2],q[3],q[4],k,s,q[7],n]);k+=s
F.close();np.array(R,'<i4').tofile(O+'/villes.bin');print('sol des villes :',len(R),'tuiles en',n+1,'fichiers')
if len(sys.argv)>3:
    d=np.fromfile(sys.argv[3],'<i4').reshape(-1,10);np.c_[d,np.zeros(len(d),int)].astype('<i4').tofile(O+'/deco.idx')
