# cheminees.py : ou sort la fumee de chaque locomotive a vapeur -> sim.json « chem » {forme: [x, y]}
import json,zlib,numpy as np,sys
D=sys.argv[1]+'/';J=json.load(open(D+'sim.json'));F={n:open(D+n,'rb').read() for n in('neufs.mp4','vehicules.mp4')};O={}
L=[(v['id'],v) for v in J['veh'] if str(v.get('mod','')).startswith('steam')]
for k,v in L:
    e=J['formes'].get('v_'+k)
    if not e:print('sans forme',k);continue
    e=e[0];d=zlib.decompress(F['neufs.mp4' if len(e)>11 else 'vehicules.mp4'][e[0]:e[0]+e[1]]);P=np.frombuffer(d,'<f4',e[3]*3).reshape(-1,3);I=np.frombuffer(d,'<u2',e[4],len(d)-e[4]*2).reshape(-1,3).astype(int)
    T=P[I];u=np.random.default_rng(0).random((8,len(T),2));u=np.where(u.sum(2,keepdims=True)>1,1-u,u);Q=np.concatenate([T[:,0]+(T[:,1]-T[:,0])*a[:,:1]+(T[:,2]-T[:,0])*a[:,1:] for a in u]+[P]);Q=Q[np.abs(Q[:,2])<.45]
    x1=P[:,0].max();x0=P[:,0].min();b=np.arange(x1,x0+(x1-x0)*.45,-.12);h=np.array([Q[(Q[:,0]<=a)&(Q[:,0]>a-.24)][:,1].max(initial=0) for a in b])
    # la cheminee : le premier sommet net depuis l'avant, plus haut que ce qui le suit
    r=None
    for i in range(1,len(h)-6):
        if h[i]>=h[max(0,i-5):i+9].max() and h[i]-np.min(h[i:i+9])>.12 and h[i]>.55*h.max():r=i;break
    if r is None:r=int(np.argmax(h))
    y=h[r];S=Q[(Q[:,1]>y-.12)&(np.abs(Q[:,0]-b[r])<.7)];O['v_'+k]=[round(float((S[:,0].min()+S[:,0].max())/2),2),round(float(y),2)];print(k,O['v_'+k],'long',round(float(x1-x0),1),'haut',round(float(P[:,1].max()),2))
J['chem']=O;json.dump(J,open(D+'sim.json','w'),separators=(',',':'),ensure_ascii=False)
