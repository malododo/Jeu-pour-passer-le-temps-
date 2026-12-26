# Reunit le decor des villes : tuiles rangees d'ouest en est en plusieurs fichiers, et formes repetees une seule fois
import numpy as np,json,zlib,sys,glob,os
IN,O=sys.argv[1],sys.argv[2];MAX=150e6
def oct(n):
    n=n.astype('f4');n=n/np.maximum(1e-6,np.abs(n).sum(1))[:,None];a=n[:,0].copy();b=n[:,1].copy();m=n[:,2]<0;a[m]=(1-np.abs(n[m,1]))*np.where(n[m,0]>=0,1,-1);b[m]=(1-np.abs(n[m,0]))*np.where(n[m,1]>=0,1,-1);return np.stack([np.round((a*.5+.5)*65535),np.round((b*.5+.5)*65535)],1).astype('<u2')
TY={};tb=[];tz=[];to=0;G={};tab=[];blobs=[];off=0;R=[]
for D in sorted(glob.glob(IN+'/**/d.idx',recursive=True)):
    D=os.path.dirname(D);b=open(D+'/m.bin','rb').read();p=0;loc={}
    while p<len(b):
        m,_=np.frombuffer(b,'<i4',2,p);h=int(np.frombuffer(b,'<u8',1,p+8)[0]);p+=16;L=[]
        for d in range(2):
            nv,ni=map(int,np.frombuffer(b,'<i4',2,p));p+=8;P=np.frombuffer(b,'<f4',nv*3,p).reshape(-1,3);p+=nv*12;N=np.frombuffer(b,'<f4',nv*3,p).reshape(-1,3);p+=nv*12;C=np.frombuffer(b,'<f4',nv*4,p).reshape(-1,4);p+=nv*16;I=np.frombuffer(b,'<u4',ni,p).reshape(-1,3).copy();p+=ni*4;L.append((P,N,C,I))
        if h not in G:
            G[h]=len(tab);e=[]
            for P,N,C,I in L:
                if not len(I):e.append(0);continue
                g=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);s=(g*N[I].sum(1)).sum(1)>0;I[s]=I[s][:,[0,2,1]];P=np.round(P*512)/512
                r=P.astype('<f4').tobytes()+oct(N).tobytes()+np.round(np.clip(C,0,1)*255).astype('u1').tobytes()+I.astype('<u2' if len(P)<=65536 else '<u4').tobytes();z=zlib.compress(r,9)
                e.append([off,len(z),len(r),len(P),I.size,*[float(v) for v in P.min(0)],*[float(v) for v in P.max(0)]]);blobs.append(z);off+=len(z)
            tab.append(e)
        loc[int(m)]=G[h]
    f=open(D+'/d.mp4','rb').read();b=open(D+'/o.bin','rb').read();p=4;lo=np.zeros(int(np.frombuffer(b,'<i4',1)[0]),'<i4')
    for t in range(len(lo)):
        h=int(np.frombuffer(b,'<u8',1,p)[0]);p+=8;L=[]
        for d in range(2):
            nv,ni=map(int,np.frombuffer(b,'<i4',2,p));L.append((p+8,nv,ni));p+=8+nv*40+ni*4
        if h not in TY:
            TY[h]=len(tb);e=[];raw=[]
            for a,nv,ni in L:
                e.append(ni)
                if not ni:continue
                P=np.frombuffer(b,'<f4',nv*3,a).reshape(-1,3);N=np.frombuffer(b,'<f4',nv*3,a+nv*12).reshape(-1,3);C=np.frombuffer(b,'<f4',nv*4,a+nv*24).reshape(-1,4).copy();I=np.frombuffer(b,'<u4',ni,a+nv*40).reshape(-1,3).copy()
                g=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);s=(g*N[I].sum(1)).sum(1)>0;I[s]=I[s][:,[0,2,1]];I=I.ravel();C=np.round(C*255)/255
                raw+=[(np.round(P[I]*256)/256).astype('<f4').tobytes(),(np.round(N[I]*64)/64).astype('<f4').tobytes(),C[I].astype('<f4').tobytes()]
            r=b''.join(raw);z=zlib.compress(r,9);tb.append([to,len(z),len(r),*e]);tz.append(z);to+=len(z)
        lo[t]=TY[h]
    for q in np.fromfile(D+'/d.idx','<i4').reshape(-1,10):
        z=f[q[3]:q[3]+q[4]]
        if q[2]==2:
            r=bytearray(zlib.decompress(z));k=0
            for _ in range(q[6]):
                i,n=np.frombuffer(r,'<i4',2,k);r[k:k+4]=np.array([loc[int(i)]],'<i4').tobytes();k+=8+int(n)*64
            z=zlib.compress(bytes(r),9)
        if q[2]==4:
            r=np.frombuffer(zlib.decompress(z),'<i4').reshape(-1,5).copy();r[:,0]=lo[r[:,0]];r=r[np.argsort(r[:,0],kind='stable')];z=zlib.compress(r.tobytes(),9)
        R.append((int(q[0]),int(q[1]),int(q[2]),z,q))
assert len({r[:3] for r in R})==len(R),'tuile en double'
R.sort(key=lambda r:(r[0]//8,r[1],r[0],r[2]));os.makedirs(O,exist_ok=True);n=0;o=0;F=open(O+'/deco-0.mp4','wb');ix=[]
for x,z_,d,z,q in R:
    if o>MAX:F.close();n+=1;o=0;F=open(O+'/deco-%d.mp4'%n,'wb')
    F.write(z);ix.append(np.array([x,z_,d,o,len(z),q[5],q[6],q[7],q[8],q[9],n],'<i4').tobytes());o+=len(z)
F.close();open(O+'/deco.idx','wb').write(b''.join(ix));open(O+'/formes.mp4','wb').write(b''.join(blobs));json.dump(tab,open(O+'/formes.json','w'))
open(O+'/objets.mp4','wb').write(b''.join(tz));np.array(tb,'<u4').tofile(O+'/objets.idx');print('objets : %d formes, %.1f Mo'%(len(tb),to/1e6))
print('decor : %d tuiles, %d fichiers, %.1f Mo, %d formes repetees %.1f Mo'%(len({r[:2] for r in R}),n+1,sum(len(r[3]) for r in R)/1e6,len(tab),off/1e6))
