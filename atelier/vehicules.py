# vehicules de l'ancien jeu : forme complete et forme legere, dans un seul fichier. vehicules.py sim sortie
import numpy as np,json,zlib,sys,subprocess
S,O=sys.argv[1:3];SS=[S]+sys.argv[3:];J=[json.load(open(s+'/sim.json')) for s in SS];j=J[0];M=[];o1=o2=0
for q in J:
    for m in q['modeles']: M.append([m[0],m[1]+o1,m[2],m[3]+o2,m[4]])
    o1=sum(m[2] for m in M);o2=sum(m[4] for m in M)
lit=lambda n,t,k:np.concatenate([np.fromfile(s+'/'+n+'.bin',t).reshape(-1,k) for s in SS]);P_=lit('vp','<f4',3);N_=lit('vn','i1',3);C_=lit('vc','u1',4);I_=lit('vi','<u4',1)[:,0]
def oct(n):
    n=n.astype('f4');n=n/np.maximum(1e-6,np.abs(n).sum(1))[:,None];a=n[:,0].copy();b=n[:,1].copy();m=n[:,2]<0;a[m]=(1-np.abs(n[m,1]))*np.where(n[m,0]>=0,1,-1);b[m]=(1-np.abs(n[m,0]))*np.where(n[m,1]>=0,1,-1);return np.stack([np.round((a*.5+.5)*65535),np.round((b*.5+.5)*65535)],1).astype('<u2')
with open('/tmp/lot/v.in','wb') as F:
    F.write(np.array([len(M)],'<i4').tobytes())
    for k,a,n,b,m,*_ in M:
        F.write(np.array([n,m,0],'<i4').tobytes());F.write(np.array(P_[a:a+n]).tobytes());F.write((N_[a:a+n]/127).astype('<f4').tobytes());F.write((C_[a:a+n]/255).astype('<f4').tobytes());F.write(np.array(I_[b:b+m]).tobytes())
subprocess.check_call(['/tmp/reduire','/tmp/lot/v.in','/tmp/lot/v.out'])
d=open('/tmp/lot/v.out','rb').read();p=0;T={};B=[];o=0;tt=[[],[]]
for k,*_ in M:
    e=[]
    for q in range(2):
        n,m=map(int,np.frombuffer(d,'<i4',2,p));p+=8;P=np.frombuffer(d,'<f4',n*3,p).reshape(-1,3);p+=n*12;N=np.frombuffer(d,'<f4',n*3,p).reshape(-1,3);p+=n*12;C=np.frombuffer(d,'<f4',n*4,p).reshape(-1,4);p+=n*16;I=np.frombuffer(d,'<u4',m,p).reshape(-1,3).copy();p+=m*4
        g=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);s=(g*N[I].sum(1)).sum(1)>0;I[s]=I[s][:,[0,2,1]];r=(np.round(P*512)/512).astype('<f4').tobytes()+oct(N).tobytes()+np.round(np.clip(C,0,1)*255).astype('u1').tobytes()+I.astype('<u2').tobytes();z=zlib.compress(r,9);e.append([o,len(z),len(r),n,m,*[round(float(v),3) for v in P.min(0)],*[round(float(v),3) for v in P.max(0)]]);B.append(z);o+=len(z);tt[q].append(m//3)
    T[k]=e
open(O+'/vehicules.mp4','wb').write(b''.join(B))
json.dump({'formes':T,**{k:j[k] for k in('rveh','veh','cargo','diff','indt','industries','marques')},'villes':j['villes'],'quais':J[-1].get('quais',[]),'aeros':J[-1].get('aeros',[]),'garage':J[-1].get('garage',[]),'cables':J[-1].get('cables',[]),'cabn':J[-1].get('cabn',{}),'ind':J[-1].get('ind',[]),'autos':J[-1].get('autos',[])},open(O+'/sim.json','w'),ensure_ascii=False,separators=(',',':'))
print('vehicules',len(M),'tri',np.mean(tt[0]),'->',np.mean(tt[1]),'max',max(tt[0]),max(tt[1]),o/1e6,'Mo')
