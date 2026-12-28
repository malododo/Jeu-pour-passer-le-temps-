# bouts.py source sortie : une route ne s'arrete jamais net au milieu d'un champ. Un bout sans maison est raccourci jusqu'a la derniere maison, ou la route s'en va.
import numpy as np,json,sys
from collections import Counter
from scipy.spatial import cKDTree as KD
S,O=sys.argv[1:3];s=json.load(open(O+'/sim.json'));W,H=s['carte'];ro=np.fromfile(S+'/routes.bin','<f4').reshape(-1,8);pt=np.fromfile(S+'/points.bin','<f4').reshape(-1,3);p=np.fromfile(O+'/pres.bin','<f4').reshape(-1,20);m=np.fromfile(O+'/monuments.bin','<f4').reshape(-1,17)
R=[[r.copy(),pt[int(r[0]):int(r[0]+r[1])].astype('f8')] for r in ro];KH=KD(p[p[:,6]>1.5][:,1:3]);L=[(q[13],q[15]) for q in m]+[(d['x'],d['z']) for d in s['industries']]+[(d['x'],d['z']) for d in s.get('aeros',[])]+[(d.get('x',0),d.get('z',0)) for d in s.get('quais',[]) if isinstance(d,dict)];KL=KD(np.array(L,float));KA=KD(np.array([(d['x'],d['z']) for d in s.get('aeros',[])] or [(-9e9,0)],float))
# un aeroport a toujours sa route : du carrefour le plus proche jusqu'a son parking
Hm=np.fromfile(S+'/relief.bin','<i2').reshape(int(H/12.5)+1,int(W/12.5)+1)*.02
for d in s.get('aeros',[]):
    c=np.array([d['x'],d['z']],float);X=np.vstack([q[:,:2] for r,q in R if len(q)>1 and r[5]<1.5]);m_=float(np.hypot(*(X-c).T).min())
    if m_<430:continue
    E_=np.array([e[:2] for r,q in R if len(q)>1 and r[4]<=4 and r[5]<.5 for e in(q[0],q[-1]) if e[2]<-900]);o=np.argsort(np.hypot(*(E_-c).T))[:60];ok=None
    for k in o:
        e=E_[k];L_=np.hypot(*(c-e))
        for ang in(0.,.25,-.25,.5,-.5):          # il arrive un peu de cote si une maison ou l'eau gene
            u=(c-e)/L_;v=np.array([u[0]*np.cos(ang)-u[1]*np.sin(ang),u[0]*np.sin(ang)+u[1]*np.cos(ang)]);b=c-v*230;P_=e+(b-e)*np.linspace(0,1,max(3,int(np.hypot(*(b-e))/8)))[:,None];y=Hm[np.clip((P_[:,1]/12.5).round().astype(int),0,Hm.shape[0]-1),np.clip((P_[:,0]/12.5).round().astype(int),0,Hm.shape[1]-1)]
            if y.min()<1. or KH.query(P_[2:])[0].min()<15:continue
            ok=P_;break
        if ok is not None:break
    if ok is not None:R.append([np.array([0,0,3.6,5.2,3,0,0,0],'f4'),np.c_[ok,np.full(len(ok),-999.)]])
    print('aeroport',d['id'],'etait a',round(m_),'m de la route',', relie sur %d m'%np.hypot(*(ok[-1]-ok[0])) if ok is not None else ', PAS relie')
cle=lambda e:(round(e[0]*2),round(e[1]*2));tot=0.;nr=0;nc=0
for tour in range(7):
    deg=Counter(cle(e) for r,q in R if len(q)>1 for e in(q[0],q[-1]));N=[];ch=0
    for r,q in R:
        if len(q)<2 or r[5]>1.5:N.append([r,q]);continue
        for bout in(0,1):
            e=q[-1] if bout else q[0]
            if len(q)<2 or deg[cle(e)]>1 or min(e[0],e[1],W-e[0],H-e[1])<260:continue
            z=q[::-1] if bout else q          # z[0] : le bout libre
            u=np.r_[0,np.cumsum(np.hypot(*np.diff(z[:,:2],axis=0).T))];v=(KH.query(z[:,:2])[0]<30)|(KL.query(z[:,:2])[0]<95)|(KA.query(z[:,:2])[0]<260)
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
