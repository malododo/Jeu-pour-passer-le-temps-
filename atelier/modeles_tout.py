# modeles repris du jeu : maisons detaillees du quartier de Nice, monuments, autos
import numpy as np,json,zlib,struct,sys
S,O=sys.argv[1],sys.argv[2];import base64,os,hashlib
inf=json.load(open(S+'/info.json'));J=inf['modeles']
# les monuments repris apres coup se rangent a la suite des autres
A2=json.load(open(S+'/monuments2.json'));dec=lambda t,d:np.frombuffer(base64.b64decode(t),d);nv0=os.path.getsize(S+'/mp.bin')//12;ni0=os.path.getsize(S+'/mi.bin')//4;K2=[]
for n,sz in(('mp',12),('mn',3),('mc',4),('mi',4)):
    with open(S+'/t'+n+'.bin','wb') as F:
        F.write(open(S+'/'+n+'.bin','rb').read())
        for a in A2:F.write(base64.b64decode(a[{'mp':'p','mn':'n','mc':'c','mi':'i'}[n]]))
for a in A2:
    nv=len(dec(a['p'],'<f4'))//3;ni=len(dec(a['i'],'<u4'));J.append(['mon|'+a['t'],0,0,nv0,nv,ni0,ni,0,0,0,0]);nv0+=nv;ni0+=ni;K2+=[[len(J)-1]+M for M in a['M']]
mp=np.memmap(S+'/tmp.bin','<f4').reshape(-1,3);mn=np.memmap(S+'/tmn.bin','i1').reshape(-1,3);mc=np.memmap(S+'/tmc.bin','u1').reshape(-1,4);mi=np.memmap(S+'/tmi.bin','<u4')
H=np.fromfile(S+'/maisons.bin','<f4').reshape(-1,20);K=np.vstack([np.fromfile(S+'/monuments.bin','<f4').reshape(-1,17),np.array(K2,'<f4').reshape(-1,17)])
h=H;k=K
U=sorted(set(h[:,0].astype(int)));V=sorted(set(k[:,0].astype(int)));A=[i for _,i in inf['autos']]
print('maisons',len(h),'modeles',len(U),'monuments',len(k),'dont rattrapes',len(K2))
out=[];tab=[];off=0
import subprocess
# les tres gros monuments : version complete ramenee a 40 000 triangles, invisible a l'oeil au-dela d'un metre
def alleger(L,nom):
    with open('/tmp/lot/%s.in'%nom,'wb') as F:
        F.write(np.array([len(L)],'<i4').tobytes())
        for i,bud in L:
            q=J[i];a,n,b,m=q[3:7] if (i in VS or not q[8]) else q[7:11]
            F.write(np.array([n,m,bud],'<i4').tobytes());F.write(np.array(mp[a:a+n],'<f4').tobytes());F.write((np.array(mn[a:a+n],'<f4')/127).tobytes());F.write((np.array(mc[a:a+n],'<f4')/255).tobytes());F.write(np.array(mi[b:b+m],'<u4').tobytes())
    return subprocess.Popen(['/tmp/leger','/tmp/lot/%s.in'%nom,'/tmp/lot/%s.out'%nom])
def relire(nom,nb):
    d=np.memmap('/tmp/lot/%s.out'%nom,'u1');p=0
    for _ in range(nb):
        n,m=map(int,np.frombuffer(d,'<i4',2,p));p+=8;P=np.frombuffer(d,'<f4',n*3,p).reshape(-1,3);p+=n*12;N=np.frombuffer(d,'<f4',n*3,p).reshape(-1,3);p+=n*12;C=np.round(np.clip(np.frombuffer(d,'<f4',n*4,p).reshape(-1,4),0,1)*255).astype('u1');p+=n*16;I=np.frombuffer(d,'<u4',m,p).reshape(-1,3).copy();p+=m*4;yield P,N,C,I
VS=set(V);gros=[i for i in V if J[i][6]>120000];nu=len(U)+len(V)
a1=alleger([(i,40000) for i in gros],'gros');a2=alleger([(i,1500) for i in U]+[(i,1<<30 if J[i][0]=='mon|tour_fer' else int(np.clip(J[i][6]/3*.35,3200,14000))) for i in V],'leg');assert a1.wait()==0;print('gros allege',len(gros),flush=True)
GR=dict(zip(gros,relire('gros',len(gros))))
def oct(n):
    n=n.astype('f4');n/=np.maximum(1e-6,np.abs(n).sum(1))[:,None];a=n[:,0].copy();b=n[:,1].copy();m=n[:,2]<0;a[m]=(1-np.abs(n[m,1]))*np.where(n[m,0]>=0,1,-1);b[m]=(1-np.abs(n[m,0]))*np.where(n[m,1]>=0,1,-1);return np.stack([np.round((a*.5+.5)*65535),np.round((b*.5+.5)*65535)],1).astype('<u2')
for i in U+V+A:
    q=J[i];a,n,b,m=q[3:7] if (i in V or i in A or not q[8]) else q[7:11]
    P=np.array(mp[a:a+n]);N=np.array(mn[a:a+n]);C=np.array(mc[a:a+n]);I=np.array(mi[b:b+m]).reshape(-1,3)
    if i in GR:P,N,C,I=GR.pop(i);n=len(P);m=I.size
    f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);s=(f*N[I].astype('f4').sum(1)).sum(1)>0;I[s]=I[s][:,[0,2,1]]
    P=np.round(P*512)/512;r=P.astype('<f4').tobytes()+oct(N).tobytes()+C.tobytes()+I.astype('<u2' if n<=65536 else '<u4').tobytes();z=zlib.compress(r,7)
    tab.append([off,len(z),len(r),n,m,*[float(v) for v in P.min(0)],*[float(v) for v in P.max(0)]]);out.append(z);off+=len(z)
# versions legeres
assert a2.wait()==0;leg=[]
for P,N,C,I in relire('leg',nu):
    n=len(P);m=I.size
    g=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);s=(g*N[I].sum(1)).sum(1)>0;I[s]=I[s][:,[0,2,1]];P=np.round(P*512)/512
    r=P.astype('<f4').tobytes()+oct(N).tobytes()+C.tobytes()+I.astype('<u2').tobytes();z=zlib.compress(r,7);leg.append(len(tab));tab.append([off,len(z),len(r),int(n),int(m),*[float(v) for v in P.min(0)],*[float(v) for v in P.max(0)]]);out.append(z);off+=len(z)
print('legers : maisons',np.mean([tab[l][4]/3 for l in leg[:len(U)]]),'monuments',np.mean([tab[l][4]/3 for l in leg[len(U):]]),'avant',np.mean([t[4]/3 for t in tab[len(U):nu]]))
ix={v:j for j,v in enumerate(U+V+A)}
print('tri maisons',np.mean([t[4]/3 for t in tab[:len(U)]]),'mon max',max([t[4]//3 for t in tab[len(U):len(U)+len(V)]]),'autos',len(A),'Mo',off/1e6)
open(O+'/modeles.mp4','wb').write(b''.join(out))
h=h.copy();h[:,0]=[ix[int(v)] for v in h[:,0]];h.astype('<f4').tofile(O+'/pres.bin')
k=k.copy();k[:,0]=[ix[int(v)] for v in k[:,0]];k.astype('<f4').tofile(O+'/monuments.bin')
json.dump({'noms':[J[i][0][4:] for i in V],'tab':tab,'leger':leg,'autos':[[n,ix[i]] for n,i in inf['autos']],'nmod':len(U),'nmon':len(V),'villes':inf['villes']},open(O+'/modeles.json','w'))
