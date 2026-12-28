# bouts.py source sortie : une route ne s'arrete jamais net au milieu d'un champ. Un bout sans maison est raccourci jusqu'a la derniere maison, ou la route s'en va.
import numpy as np,json,sys
from collections import Counter
from scipy.spatial import cKDTree as KD
S,O=sys.argv[1:3];s=json.load(open(O+'/sim.json'));W,H=s['carte'];ro=np.fromfile(S+'/routes.bin','<f4').reshape(-1,8);pt=np.fromfile(S+'/points.bin','<f4').reshape(-1,3);p=np.fromfile(O+'/pres.bin','<f4').reshape(-1,20);m=np.fromfile(O+'/monuments.bin','<f4').reshape(-1,17)
R=[[r.copy(),pt[int(r[0]):int(r[0]+r[1])].astype('f8')] for r in ro];KH=KD(p[p[:,6]>1.5][:,1:3]);L=[(q[13],q[15]) for q in m]+[(d['x'],d['z']) for d in s['industries']]+[(d['x'],d['z']) for d in s.get('aeros',[])]+[(d.get('x',0),d.get('z',0)) for d in s.get('quais',[]) if isinstance(d,dict)];KL=KD(np.array(L,float));KU=KD(np.array([(d['x'],d['z']) for d in s['industries']],float));KA=KD(np.array([(d['x'],d['z']) for d in s.get('aeros',[])] or [(-9e9,0)],float))
# un aeroport et une usine ont toujours leur route : du carrefour ou du virage le plus proche jusqu'a leur cour
Hm=np.fromfile(S+'/relief.bin','<i2').reshape(int(H/12.5)+1,int(W/12.5)+1)*.02;nl=[0,0,0.];pas_=[]
CI=[(d['x'],d['z'],230.,430.,d['id']) for d in s.get('aeros',[])]+[(d['x'],d['z'],44.,58.,d['type']) for d in s['industries']];US=KD(np.array([c[:2] for c in CI]))
def haut(P):return Hm[np.clip((P[:,1]/12.5).round().astype(int),0,Hm.shape[0]-1),np.clip((P[:,0]/12.5).round().astype(int),0,Hm.shape[1]-1)]
for x_,z_,arr,seuil,nom in CI:
    c=np.array([x_,z_],float);PR=[k for k,(r,q) in enumerate(R) if len(q)>1 and r[4]<=4 and r[5]<.5 and np.abs(q[:,0]-x_).min()<2600 and np.abs(q[:,1]-z_).min()<2600]
    X=np.vstack([np.c_[R[k][1][:,:2],np.full(len(R[k][1]),k),np.arange(len(R[k][1])),R[k][1][:,2]] for k in PR]);d_=np.hypot(X[:,0]-x_,X[:,1]-z_)
    if d_.min()<seuil:continue
    X=X[(X[:,4]<-900)];d_=np.hypot(X[:,0]-x_,X[:,1]-z_);o=np.argsort(d_)[::3][:220];ok=None
    for k,rai in [(k,r_) for r_ in(.32,.75) for k in o]:      # en montagne, une pente plus forte : pentes.py l'adoucit ensuite
        e=X[k,:2];L_=np.hypot(*(c-e));u=(c-e)/L_
        for ang in(0.,.22,-.22,.45,-.45,.8,-.8):
            v=np.array([u[0]*np.cos(ang)-u[1]*np.sin(ang),u[0]*np.sin(ang)+u[1]*np.cos(ang)]);b=c-v*arr;l_=np.hypot(*(b-e))
            for cb in((.05,-.05,0.) if l_>160 else (0.,)):          # jamais une regle posee sur la carte : une courbe douce
                t=np.linspace(0,1,max(3,int(l_/8)));P_=e+(b-e)*t[:,None]+np.array([-(b-e)[1],(b-e)[0]])*(cb*np.sin(np.pi*t))[:,None];y=haut(P_)
                if y.min()<1. or KH.query(P_[2:])[0].min()<13 or (np.abs(np.diff(y))/(l_/len(t))).max()>rai:continue
                ou=US.query(P_[1:-1],k=2)[0][:,0] if len(P_)>2 else np.array([99.])
                if (ou<min(40.,arr-4)).any():continue          # pas a travers une autre usine
                ok=P_;break
            if ok is not None:break
        if ok is not None:break
    if ok is None:pas_.append((nom,round(float(d_.min()))));continue
    # la rue d'ou elle part se coupe a cet endroit : un vrai carrefour
    kr,iq=int(X[k,2]),int(X[k,3]);r,q=R[kr]
    if 0<iq<len(q)-1:R[kr]=[r,q[:iq+1]];R.append([r.copy(),q[iq:].copy()])
    R.append([np.array([0,0,3.2,4.6,3,0,0,0],'f4'),np.c_[ok,np.full(len(ok),-999.)]]);nl[0 if arr>100 else 1]+=1;nl[2]+=np.hypot(*np.diff(ok,axis=0).T).sum()
print('routes neuves : aeroports',nl[0],', usines',nl[1],', km',round(nl[2]/1000,1),'; pas relies',pas_)
cle=lambda e:(round(e[0]*2),round(e[1]*2));tot=0.;nr=0;nc=0
for tour in range(7):
    deg=Counter(cle(e) for r,q in R if len(q)>1 for e in(q[0],q[-1]));N=[];ch=0
    for r,q in R:
        if len(q)<2 or r[5]>1.5:N.append([r,q]);continue
        for bout in(0,1):
            e=q[-1] if bout else q[0]
            if len(q)<2 or deg[cle(e)]>1 or min(e[0],e[1],W-e[0],H-e[1])<260:continue
            z=q[::-1] if bout else q          # z[0] : le bout libre
            u=np.r_[0,np.cumsum(np.hypot(*np.diff(z[:,:2],axis=0).T))];v=(KH.query(z[:,:2])[0]<30)|(KL.query(z[:,:2])[0]<95)|(KA.query(z[:,:2])[0]<260)|(KU.query(z[:,:2])[0]<62)
            if v[0]:continue
            i=int(np.argmax(v)) if v.any() else len(z)
            if u[min(i,len(z)-1)]<14:continue
            i=max(0,i-1) if v.any() else len(z)          # on garde un pas apres la derniere maison
            if len(z)-i<2 or u[-1]-u[i]<16:tot+=u[-1];nr+=1;q=q[:0];ch+=1;break
            tot+=u[i];nc+=1;ch+=1;z=z[i:]
            if z[0,2]>-900:z[0,2]=-999.
            q=z[::-1] if bout else z
        if len(q)>1:N.append([r,q])
    R=N
    if not ch:break
P=[];Q=[];a=0
for i,(r,q) in enumerate(R):r[0]=a;r[1]=len(q);r[7]=i;a+=len(q);P.append(r);Q.append(q)
np.array(P,'<f4').tofile(S+'/routes.bin');np.vstack(Q).astype('<f4').tofile(S+'/points.bin');print('routes qui ne menaient nulle part : retirees',nr,'raccourcies',nc,'km',round(tot/1000,1),'en',tour+1,'tours ; routes',len(ro),'puis',len(R))
