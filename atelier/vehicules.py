# vehicules de l'ancien jeu : forme complete et forme legere, dans un seul fichier. vehicules.py sim sortie
import numpy as np,json,zlib,sys,subprocess
S,O=sys.argv[1:3];SS=[S]+sys.argv[3:];J=[json.load(open(s+'/sim.json')) for s in SS];j=J[0];M=[];o1=o2=0
for q in J:
    for m in q['modeles']: M.append([m[0],m[1]+o1,m[2],m[3]+o2,m[4]])
    o1=sum(m[2] for m in M);o2=sum(m[4] for m in M)
lit=lambda n,t,k:np.concatenate([np.fromfile(s+'/'+n+'.bin',t).reshape(-1,k) for s in SS]);P_=lit('vp','<f4',3);N_=lit('vn','i1',3);C_=lit('vc','u1',4);I_=lit('vi','<u4',1)[:,0]
def oct(n):
    n=n.astype('f4');n=n/np.maximum(1e-6,np.abs(n).sum(1))[:,None];a=n[:,0].copy();b=n[:,1].copy();m=n[:,2]<0;a[m]=(1-np.abs(n[m,1]))*np.where(n[m,0]>=0,1,-1);b[m]=(1-np.abs(n[m,0]))*np.where(n[m,1]>=0,1,-1);return np.stack([np.round((a*.5+.5)*65535),np.round((b*.5+.5)*65535)],1).astype('<u2')
# les terrains des industries : coins ronds. On coupe les longs bords pres des coins, puis on ramene le coin carre sur un quart de cercle
CX,CZ,RC=55.,47.,13.
def zone(a,b):
    # le bord a-b passe-t-il dans un des quatre coins ?
    x0=np.minimum(np.abs(a[:,0]),np.abs(b[:,0]));lo=np.minimum(a[:,[0,2]],b[:,[0,2]]);hi=np.maximum(a[:,[0,2]],b[:,[0,2]]);r=np.zeros(len(a),bool)
    for sx in(-1,1):
        for sz in(-1,1):
            r|=((hi[:,0]>CX-RC) if sx>0 else (lo[:,0]<RC-CX))&((hi[:,1]>CZ-RC) if sz>0 else (lo[:,1]<RC-CZ))
    return r
def arrondir(P,N,C,I,pas=3.2):
    P=P.astype('f8');I=I.reshape(-1,3).astype('i8')
    for _ in range(7):
        E=np.stack([I,np.roll(I,-1,1)],2).reshape(-1,2);a,b=P[E[:,0]],P[E[:,1]]
        c=(np.linalg.norm(a-b,axis=1)>pas)&zone(a,b)
        if not c.any():break
        U=E[c];q=np.sort(U,1);u,inv=np.unique(q,axis=0,return_inverse=True);inv=inv.reshape(-1)
        mi=np.full(len(E),-1,'i8');mi[c]=len(P)+inv;mi=mi.reshape(-1,3)
        P=np.concatenate([P,(P[u[:,0]]+P[u[:,1]])/2]);N=np.concatenate([N,((N[u[:,0]].astype('f8')+N[u[:,1]])/2).astype(N.dtype)]);C=np.concatenate([C,((C[u[:,0]].astype('f8')+C[u[:,1]])/2).astype(C.dtype)])
        R=[]
        for (x,y,z),(m,n_,o_) in zip(I.tolist(),mi.tolist()):
            k=(m>=0)+(n_>=0)+(o_>=0)
            if k==0:R.append((x,y,z));continue
            if k==3:R+=[(x,m,o_),(m,y,n_),(o_,n_,z),(m,n_,o_)];continue
            while not(m>=0 and (k==1 or o_<0)):x,y,z,m,n_,o_=y,z,x,n_,o_,m
            if k==1:R+=[(x,m,z),(m,y,z)]
            else:R+=[(m,y,n_),(x,m,n_),(x,n_,z)]
        I=np.array(R,'i8')
    u=np.maximum(np.abs(P[:,0])-(CX-RC),0);v=np.maximum(np.abs(P[:,2])-(CZ-RC),0);h=np.hypot(u,v);f=np.where((u>0)&(v>0),np.maximum(u,v)/np.maximum(h,1e-6),1)
    P[:,0]=np.where((u>0)&(v>0),np.sign(P[:,0])*(CX-RC+u*f),P[:,0]);P[:,2]=np.where((u>0)&(v>0),np.sign(P[:,2])*(CZ-RC+v*f),P[:,2])
    return P.astype('<f4'),N,C,I.astype('<u4').reshape(-1)
with open('/tmp/lot/v.in','wb') as F:
    F.write(np.array([len(M)],'<i4').tobytes())
    for k,a,n,b,m,*_ in M:
        p_,n_,c_,i_=np.array(P_[a:a+n]),np.array(N_[a:a+n]),np.array(C_[a:a+n]),np.array(I_[b:b+m])
        F.write(np.array([len(p_),len(i_),0],'<i4').tobytes());F.write(p_.astype('<f4').tobytes());F.write((n_/127).astype('<f4').tobytes());F.write((c_/255).astype('<f4').tobytes());F.write(i_.astype('<u4').tobytes())
subprocess.check_call(['/tmp/reduire','/tmp/lot/v.in','/tmp/lot/v.out'])
d=open('/tmp/lot/v.out','rb').read();p=0;T={};B=[];o=0;tt=[[],[]]
for k,*_ in M:
    e=[]
    for q in range(2):
        n,m=map(int,np.frombuffer(d,'<i4',2,p));p+=8;P=np.frombuffer(d,'<f4',n*3,p).reshape(-1,3);p+=n*12;N=np.frombuffer(d,'<f4',n*3,p).reshape(-1,3);p+=n*12;C=np.frombuffer(d,'<f4',n*4,p).reshape(-1,4);p+=n*16;I=np.frombuffer(d,'<u4',m,p).reshape(-1,3).copy();p+=m*4
        if k[:2]=='i_':P,N,C,I=arrondir(P,N,C,I,3.2 if q==0 else 6.0);I=I.reshape(-1,3).copy();n=len(P);m=I.size
        g=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);s=(g*N[I].sum(1)).sum(1)>0;I[s]=I[s][:,[0,2,1]];r=(np.round(P*512)/512).astype('<f4').tobytes()+oct(N).tobytes()+np.round(np.clip(C,0,1)*255).astype('u1').tobytes()+I.astype('<u2').tobytes();z=zlib.compress(r,9);e.append([o,len(z),len(r),n,m,*[round(float(v),3) for v in P.min(0)],*[round(float(v),3) for v in P.max(0)]]);B.append(z);o+=len(z);tt[q].append(m//3)
    T[k]=e
open(O+'/vehicules.mp4','wb').write(b''.join(B))
# dates verifiees (plan, point 9) : elles different du jeu d'origine
for v in j['veh']+j['rveh']:v.update({'pacific':{'y':1907},'cc6500':{'y':1969},'chausson':{'y':1952},'pr100':{'y':1971,'n':'Autobus Berliet PR100'}}.get(v['id'],{}))
json.dump({'formes':T,**{k:j[k] for k in('rveh','veh','cargo','diff','indt','industries','marques')},'villes':j['villes'],'quais':J[-1].get('quais',[]),'aeros':J[-1].get('aeros',[]),'garage':J[-1].get('garage',[]),'cables':J[-1].get('cables',[]),'cabn':J[-1].get('cabn',{}),'ind':J[-1].get('ind',[]),'autos':J[-1].get('autos',[])},open(O+'/sim.json','w'),ensure_ascii=False,separators=(',',':'))
print('vehicules',len(M),'tri',np.mean(tt[0]),'->',np.mean(tt[1]),'max',max(tt[0]),max(tt[1]),o/1e6,'Mo')
