import json,sys,numpy as np
from collections import Counter,defaultdict
D=sys.argv[2];S=D+'/src/';ro=np.fromfile(S+'routes.bin','<f4').reshape(-1,8);pt=np.fromfile(S+'points.bin','<f4').reshape(-1,3).astype(float);h=np.fromfile(S+'relief.bin','<i2').reshape(2685,3905)*.04
def alt(x,z):
    u,v=x/12.5,z/12.5;i=int(u);j=int(v);u-=i;v-=j;return (h[j,i]*(1-u)+h[j,i+1]*u)*(1-v)+(h[j+1,i]*(1-u)+h[j+1,i+1]*u)*v
G=defaultdict(list)
for k,r in enumerate(ro):
    q=pt[int(r[0]):int(r[0]+r[1])]
    for i in range(len(q)-1):
        for g in {(int(q[i,0]//64),int(q[i,1]//64)),(int(q[i+1,0]//64),int(q[i+1,1]//64))}:G[g].append((k,i))
P=[];C=Counter();T=Counter()
for a in json.load(open(sys.argv[1])):
    p=np.array(a['p'],float).reshape(-1,3)/10;n=len(p)
    for i in range(n-1):
        A,B=p[i],p[i+1];s=set()
        for gx in range(int(min(A[0],B[0])//64)-1,int(max(A[0],B[0])//64)+2):
            for gz in range(int(min(A[2],B[2])//64)-1,int(max(A[2],B[2])//64)+2):s|=set(G.get((gx,gz),()))
        for k,j in s:
            c,d=pt[int(ro[k][0])+j],pt[int(ro[k][0])+j+1];u=B[[0,2]]-A[[0,2]];v=d[:2]-c[:2];de=u[0]*v[1]-u[1]*v[0]
            if abs(de)<1e-6:continue
            e=c[:2]-A[[0,2]];t=(e[0]*v[1]-e[1]*v[0])/de;q=(e[0]*u[1]-e[1]*u[0])/de
            if 0<=t<1 and 0<=q<1:
                y=A[1]+(B[1]-A[1])*t;x_,z_=A[0]+u[0]*t,A[2]+u[1]*t;yr=alt(x_,z_) if c[2]<-900 else c[2]+(d[2]-c[2])*q;f=y-yr;cl='plat' if abs(f)<4 else 'dessus' if f>0 else 'dessous';C[cl]+=1;T[cl,int(ro[k][4])]+=1
                if cl=='plat':P.append((a['n'],a['de'],a['a'],i,n,round(f,1),int(ro[k][4]),round(float(ro[k][2]),1),round(x_),round(z_)))
print(C,T);[print(x) for x in P[:60]]
