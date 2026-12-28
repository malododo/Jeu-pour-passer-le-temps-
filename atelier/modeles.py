# modeles repris du jeu : maisons detaillees du quartier de Nice, monuments, autos
import numpy as np,json,zlib,struct,sys
S,O=sys.argv[1],sys.argv[2];X,Z,R=24050,18620,1300
inf=json.load(open(S+'/info.json'));J=inf['modeles'];mp=np.memmap(S+'/mp.bin','<f4').reshape(-1,3);mn=np.memmap(S+'/mn.bin','i1').reshape(-1,3);mc=np.memmap(S+'/mc.bin','u1').reshape(-1,4);mi=np.memmap(S+'/mi.bin','<u4')
H=np.fromfile(S+'/maisons.bin','<f4').reshape(-1,20);K=np.fromfile(S+'/monuments.bin','<f4').reshape(-1,17)
h=H[np.hypot(H[:,1]-X,H[:,2]-Z)<R];k=K[np.hypot(K[:,13]-X,K[:,15]-Z)<R+900]
U=sorted(set(h[:,0].astype(int)));V=sorted(set(k[:,0].astype(int)));A=[i for _,i in inf['autos']]
print('maisons',len(h),'modeles',len(U),'monuments',len(k),[J[i][0] for i in V])
out=[];tab=[];off=0
def oct(n):
    n=n.astype('f4');n/=np.maximum(1e-6,np.abs(n).sum(1))[:,None];a=n[:,0].copy();b=n[:,1].copy();m=n[:,2]<0;a[m]=(1-np.abs(n[m,1]))*np.where(n[m,0]>=0,1,-1);b[m]=(1-np.abs(n[m,0]))*np.where(n[m,1]>=0,1,-1);return np.stack([np.round((a*.5+.5)*65535),np.round((b*.5+.5)*65535)],1).astype('<u2')
for i in U+V+A:
    q=J[i];a,n,b,m=q[3:7] if (i in V or i in A or not q[8]) else q[7:11]
    P=np.array(mp[a:a+n]);N=np.array(mn[a:a+n]);C=np.array(mc[a:a+n]);I=np.array(mi[b:b+m]).reshape(-1,3)
    f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);s=(f*N[I].astype('f4').sum(1)).sum(1)>0;I[s]=I[s][:,[0,2,1]]
    P=np.round(P*512)/512;r=P.astype('<f4').tobytes()+oct(N).tobytes()+C.tobytes()+I.astype('<u2' if n<=65536 else '<u4').tobytes();z=zlib.compress(r,7)
    tab.append([off,len(z),len(r),n,m,*[float(v) for v in P.min(0)],*[float(v) for v in P.max(0)]]);out.append(z);off+=len(z)
# versions legeres
import subprocess
nu=len(U)+len(V)
with open('/tmp/ml.bin','wb') as F:
    F.write(np.array([nu],'<i4').tobytes())
    for kk,i in enumerate(U+V):
        q=J[i];a,n,b,m=q[3:7] if (i in V or not q[8]) else q[7:11]
        F.write(np.array([n,m,1500 if kk<len(U) else 3200],'<i4').tobytes());F.write(np.array(mp[a:a+n],'<f4').tobytes());F.write((np.array(mn[a:a+n],'<f4')/127).tobytes());F.write((np.array(mc[a:a+n],'<f4')/255).tobytes());F.write(np.array(mi[b:b+m],'<u4').tobytes())
subprocess.check_call(['/tmp/leger','/tmp/ml.bin','/tmp/mo.bin'])
d=open('/tmp/mo.bin','rb').read();p=0;leg=[]
for kk in range(nu):
    n,m=np.frombuffer(d,'<i4',2,p);p+=8;P=np.frombuffer(d,'<f4',n*3,p).reshape(-1,3);p+=n*12;N=np.frombuffer(d,'<f4',n*3,p).reshape(-1,3);p+=n*12;C=np.round(np.clip(np.frombuffer(d,'<f4',n*4,p).reshape(-1,4),0,1)*255).astype('u1');p+=n*16;I=np.frombuffer(d,'<u4',m,p).reshape(-1,3).copy();p+=m*4
    g=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);s=(g*N[I].sum(1)).sum(1)>0;I[s]=I[s][:,[0,2,1]];P=np.round(P*512)/512
    r=P.astype('<f4').tobytes()+oct(N).tobytes()+C.tobytes()+I.astype('<u2').tobytes();z=zlib.compress(r,7);leg.append(len(tab));tab.append([off,len(z),len(r),int(n),int(m),*[float(v) for v in P.min(0)],*[float(v) for v in P.max(0)]]);out.append(z);off+=len(z)
print('legers : maisons',np.mean([tab[l][4]/3 for l in leg[:len(U)]]),'monuments',np.mean([tab[l][4]/3 for l in leg[len(U):]]),'avant',np.mean([t[4]/3 for t in tab[len(U):nu]]))
ix={v:j for j,v in enumerate(U+V+A)}
print('tri maisons',np.mean([t[4]/3 for t in tab[:len(U)]]),'mon max',max([t[4]//3 for t in tab[len(U):len(U)+len(V)]]),'autos',len(A),'Mo',off/1e6)
open(O+'/modeles.mp4','wb').write(b''.join(out))
h=h.copy();h[:,0]=[ix[int(v)] for v in h[:,0]];h.astype('<f4').tofile(O+'/pres.bin')
k=k.copy();k[:,0]=[ix[int(v)] for v in k[:,0]];k.astype('<f4').tofile(O+'/monuments.bin')
json.dump({'tab':tab,'leger':leg,'autos':[[n,ix[i]] for n,i in inf['autos']],'nmod':len(U),'nmon':len(V),'villes':inf['villes']},open(O+'/modeles.json','w'))
# sol des villes : pave la ou il y a des maisons, d'apres leur densite
import cv2
c=np.fromfile(S+'/couleur.bin','u1').reshape(881,1281,4)[:,:,:3].astype('f4');d=np.zeros((881,1281),'f4');np.add.at(d,(np.clip(np.round(H[:,2]/25).astype(int),0,880),np.clip(np.round(H[:,1]/25).astype(int),0,1280)),H[:,6]*H[:,7]*np.minimum(H[:,8],16)/12)
k=cv2.GaussianBlur(d,(0,0),1.6)/625;f=np.clip((k-.10)/.22,0,1);f=(f*f*(3-2*f)*.9)[:,:,None];c=c*(1-f)+np.array([226,204,160],'f4')*f
c=np.clip(c*np.array([1.05,1.02,.86],'f4')+np.array([12,8,0],'f4'),0,255);np.dstack([np.round(c).astype('u1'),np.round(f[:,:,0]/.9*255).astype('u1')]).tofile(O+'/couleur.bin')
