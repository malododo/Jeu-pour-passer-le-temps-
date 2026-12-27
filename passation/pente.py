import numpy as np,struct,sys
for f in sys.argv[1:]:
    b=open(f,'rb').read();nn,ne,npp,gx,gz=struct.unpack('5i',b[:20]);p=20+nn*12
    R=np.frombuffer(b,'i4',ne*8,p).reshape(-1,8);p+=ne*32;P=np.frombuffer(b,'f4',npp*3,p).reshape(-1,3);o=[]
    for e in range(ne):
        q=P[R[e,2]:R[e,2]+R[e,3]]
        if len(q)<2:continue
        d=np.diff(q,axis=0);l=np.hypot(d[:,0],d[:,2]);s=np.r_[0,np.cumsum(l)]
        if s[-1]<16:continue
        x=np.arange(0,s[-1]-16,8);g=abs(np.interp(x+16,s,q[:,1])-np.interp(x,s,q[:,1]))/16
        if len(g):o.append((g.max(),e,R[e,4]&511,s[-1],*q[len(q)//2]))
    o.sort(reverse=True);g=np.array([x[0] for x in o]);print(f,[(t,int((g>t).sum())) for t in(.12,.15,.18,.22,.3,.4)]);[print([round(float(v),2) for v in x]) for x in o[:6]]
