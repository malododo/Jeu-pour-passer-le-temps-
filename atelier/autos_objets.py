# autos_objets.py [sortie] : vehicules du decor composes de petits objets poses un par un (type 4). On les reconnait a leurs quatre roues.
import numpy as np,zlib,struct,sys,collections
DI='/tmp/di/'
I=np.fromfile(DI+'deco.idx','<i4').reshape(-1,11);TB=np.fromfile(DI+'objets.idx','<u4').reshape(-1,5);ob=open(DI+'objets.mp4','rb').read();D=[open(DI+f'deco-{k}.mp4','rb').read() for k in range(5)]
R={};EX=np.zeros((len(TB),4));PEAU=set()
for t in range(len(TB)):
    a,l,n,n0,n1=map(int,TB[t])
    if n==0 or n0==0:continue
    b=zlib.decompress(ob[a:a+l]);P=np.frombuffer(b,'<f4',n0*3).reshape(-1,3);C=np.frombuffer(b,'<f4',n0*4,n0*24).reshape(-1,4)[:,:3].mean(0)*255;e=np.ptp(P,0);EX[t]=[*e,n0//3]
    if np.abs(C-[238,193,152]).max()<9 and .15<e[1]<.35 and n0//3>30:PEAU.add(t)      # une tete
    if n0//3 in(30,32,34,36) and .5<e[1]<1.2 and np.abs(C-[51,56,63]).max()<12 and .75<np.hypot(e[0],e[2])/e[1]<1.6:R[t]=e[1]
print(len(R),'formes de roues');n_=0;out=[];tot=0;ex=[]
for r in I:
    if r[2]!=4:continue
    d=zlib.decompress(D[r[10]][r[3]:r[3]+r[4]]);q=np.frombuffer(d,'<i4').reshape(-1,5);f=np.frombuffer(d,'<f4').reshape(-1,5);w=np.where(np.isin(q[:,0],list(R)))[0]
    if len(w)<4:continue
    X=f[w][:,[1,3]].astype(float);h=np.array([R[t] for t in q[w,0]]);y=f[w,2];pris=np.zeros(len(w),bool);rows=np.zeros(len(q),bool)
    for a in range(len(w)):
        if pris[a]:continue
        dd=np.hypot(*(X-X[a]).T);v=np.where((dd<6.2)&(~pris)&(np.abs(h-h[a])<.06)&(np.abs(y-y[a])<1.2))[0];best=None
        for b in v:
            if not 1.1<dd[b]<2.5:continue
            u=X[b]-X[a]
            for c in v:
                g=X[c]-X[a]
                if c in(a,b) or not 1.7<dd[c]<5.8 or abs(g@u)/(dd[c]*dd[b])>.10:continue
                e=np.hypot(*(X-(X[b]+g)).T);k=[z for z in v if e[z]<.25 and z not in(a,b,c)]
                if k and (best is None or dd[c]<best[1]):best=((a,b,c,k[0]),dd[c],u/dd[b],g/dd[c],dd[b])
        if best is None:continue
        s,E,lu,lg,vo=best;s=list(s);pris[s]=True;m=X[s].mean(0);z=f[:,[1,3]]-m;yy=f[:,2]-y[s].min();ok=(np.abs(z@lg)<E/2+1.35)&(np.abs(z@lu)<vo/2+.36)&(yy>-.4)&(yy<(1.75 if E<2.95 else 3.4))&(np.maximum(EX[q[:,0],0],EX[q[:,0],2])<11)
        # les ecoliers qui montent dans un car arrete : ils partent avec lui
        if E>2.9:
            for k in np.where(np.isin(q[:,0],list(PEAU))&(np.abs(z@lg)<E/2+1.4)&(np.abs(z@lu)<vo/2+1.5)&(yy>.5)&(yy<2))[0]:
                ok|=(np.hypot(*(z-z[k]).T)<.42)&(yy>-.5)&(yy<2.2)&(np.maximum(EX[q[:,0],0],EX[q[:,0],2])<.9)
        rows|=ok;n_+=1;ex.append((r[0]*256+m[0],r[1]*256+m[1],E,vo,int(ok.sum())))
    if rows.any():
        x=np.where(rows)[0];c=np.where(np.diff(x)>1)[0];de=np.r_[x[0],x[c+1]];fi=np.r_[x[c],x[-1]];out.append((r[0],r[1],len(q),np.c_[de,fi-de+1]));tot+=len(x)
print(n_,'vehicules',tot,'objets',len(out),'tuiles');print(collections.Counter((round(e[2],1),round(e[3],1)) for e in ex).most_common(25))
for X0 in((14315.8,5464.4),(14356.1,5457.5)):print([e for e in ex if np.hypot(e[0]-X0[0],e[1]-X0[1])<3])
with open(sys.argv[1],'wb') as g:
    for i,j,n,L in out:g.write(struct.pack('<4i',i,j,n,len(L))+L.astype('<i4').tobytes())
np.save('/tmp/ex.npy',np.array(ex))
