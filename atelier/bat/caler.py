# caler.py source sortie : apres france.py. Aucune maison ne mord la chaussee, les petits lieux reculent, les moulins remontent sur leur colline.
import numpy as np,json,sys
from scipy.spatial import cKDTree as KD
S,O=sys.argv[1:3];J=json.load(open(O+'/modeles.json'));s=json.load(open(O+'/sim.json'));ro=np.fromfile(S+'/routes.bin','<f4').reshape(-1,8);pt=np.fromfile(S+'/points.bin','<f4').reshape(-1,3).astype(float);p=np.fromfile(O+'/pres.bin','<f4').reshape(-1,20);mn=np.fromfile(O+'/monuments.bin','<f4').reshape(-1,17);h=np.fromfile(S+'/relief.bin','<i2').reshape(1761,2561)*.02
def alt(x,z):
    u=np.clip(np.asarray(x,float)/12.5,0,2559.);v=np.clip(np.asarray(z,float)/12.5,0,1759.);i=u.astype(int);j=v.astype(int);u=u-i;v=v-j;return (h[j,i]*(1-u)+h[j,i+1]*u)*(1-v)+(h[j+1,i]*(1-u)+h[j+1,i+1]*u)*v
X=[];L=[]
for r in ro:
    q=pt[int(r[0]):int(r[0]+r[1])]
    if len(q)<2 or r[5]>.5:continue
    d=np.hypot(*np.diff(q[:,:2],axis=0).T);u=np.r_[0,np.cumsum(d)];t=np.arange(0,u[-1]+.01,1.5);ok=np.interp(t,u,(q[:,2]<-900).astype(float))>.99;X.append(np.c_[np.interp(t,u,q[:,0]),np.interp(t,u,q[:,1])][ok]);L.append(np.full(ok.sum(),r[2]))
X=np.vstack(X);L=np.concatenate(L);A=KD(X);LM=L.max()
def mord(x,z,a,w,l):
    """de combien ce rectangle mord la chaussee, et vers ou reculer"""
    k=A.query_ball_point((x,z),np.hypot(w,l)/2+LM)
    if not k:return 0.,(0.,0.)
    q=X[k];dx,dz=q[:,0]-x,q[:,1]-z;c,si=np.cos(a),np.sin(a);u=dx*c-dz*si;v=dx*si+dz*c;e=np.hypot(np.maximum(np.abs(u)-w/2,0),np.maximum(np.abs(v)-l/2,0));m=L[k]-e;i=int(m.argmax());t=m>max(0,m[i]*.5);g=-np.array([dx[t].mean(),dz[t].mean()]) if t.any() else np.zeros(2);n=np.hypot(*g);return float(m[i]),tuple(g/n) if n>1e-6 else (0.,0.)
# --- les maisons
i_=np.where((p[:,6]>1.5)&(p[:,17]>-.5))[0];D,_=A.query(p[i_,1:3]);c=i_[D<np.hypot(p[i_,6],p[i_,7])/2+LM];o=np.array([mord(*p[k,1:4],p[k,6],p[k,7])[0] for k in c]);ote=c[o>.3]
# --- les petits lieux
t=J['tab'];nm=J['noms'];N0=J['nmod'];LAISSE={'gros_horloge','porte_craffe','porte_noire','arc','pont'};bouge=0;reste=0;R=[]
nom=lambda k:nm[k-N0].split('~')[0] if 0<=k-N0<len(nm) else '?'
def emprise(q):
    b=t[int(q[0])][5:];c=[(b[0]+b[3])/2,(b[2]+b[5])/2];return q[13]+q[1]*c[0]+q[9]*c[1],q[15]+q[3]*c[0]+q[11]*c[1],float(np.arctan2(-q[3],q[1])),(b[3]-b[0])*np.hypot(q[1],q[3]),(b[5]-b[2])*np.hypot(q[9],q[11])
MQ={}
for i,m_ in enumerate(s['marques']):MQ.setdefault(m_[0].split('~')[0],[]).append(i)
def suivre(n,x,z,dx,dz):      # le repere de la carte suit son lieu
    for i in MQ.get(n,[]):
        m_=s['marques'][i]
        if np.hypot(m_[1]-x,m_[2]-z)<30:m_[1]+=dx;m_[2]+=dz
for q in mn:
    x,z,a,w,l=emprise(q);n=nom(int(q[0]))
    if max(w,l)>45 or n in LAISSE:continue
    e,_=mord(x,z,a,w,l)
    if e<=.6:continue
    x1,z1,tot=x,z,0.
    for _ in range(24):
        e,g=mord(x1,z1,a,w,l)
        if e<=.25 or tot>30:break
        k=max(.6,min(3.,e));x1+=g[0]*k;z1+=g[1]*k;tot+=k
    if mord(x1,z1,a,w,l)[0]<=.3:suivre(n,q[13],q[15],x1-x,z1-z);q[14]+=float(alt(x1,z1)-alt(x,z)) if q[14] else 0;q[13]+=x1-x;q[15]+=z1-z;bouge+=1;R.append((x1,z1,a,w,l))
    else:reste+=1
# --- les moulins : au sommet le plus proche, loin des rues et des maisons
B=KD(p[i_,1:3]);an=np.arange(16)*np.pi/8;mo=0;rm=0;creux=lambda x,z:float(alt(x,z)-np.mean([alt(x+r*np.cos(an),z+r*np.sin(an)).mean() for r in(80,150)]))
EM=np.array([emprise(q)[:2] for q in mn]);KM=KD(EM)      # leur dessin a deja change de numero : on les retrouve par leur repere
for i in MQ.get('moulin',[]):
    d,k=KM.query(s['marques'][i][1:3])
    if d>25:rm+=1;continue
    q=mn[k];x,z,a,w,l=emprise(q)
    if creux(x,z)>=-.5:continue
    m=None
    for r in np.arange(40,1500,40.):
        for u in np.arange(0,2*np.pi,40/max(r,60)):
            x1,z1=x+r*np.cos(u),z+r*np.sin(u)
            if not(200<x1<31800 and 200<z1<21800):continue
            y=float(alt(x1,z1))
            if y<3 or creux(x1,z1)<1.2 or A.query((x1,z1))[0]<20 or B.query((x1,z1))[0]<24:continue
            pe=np.ptp(alt(x1+9*np.cos(an),z1+9*np.sin(an)))
            if pe<4.5:m=(x1,z1);break
        if m:break
    if m:s['marques'][i][1]+=m[0]-x;s['marques'][i][2]+=m[1]-z;q[14]+=float(alt(*m)-alt(x,z)) if q[14] else 0;q[13]+=m[0]-x;q[15]+=m[1]-z;mo+=1;R.append((*m,a,w,l))
    else:rm+=1
# les maisons que ces lieux recouvrent maintenant s'en vont
for x,z,a,w,l in R:
    for k in B.query_ball_point((x,z),np.hypot(w,l)/2+9):
        k=i_[k];dx,dz=p[k,1]-x,p[k,2]-z;c_,si=np.cos(a),np.sin(a);r=min(p[k,6],p[k,7])/2-.4
        if abs(dx*c_-dz*si)<w/2+r and abs(dx*si+dz*c_)<l/2+r:ote=np.append(ote,k)
ote=np.unique(ote);p=np.delete(p,ote,0);c=(p[:,1:3]//64).astype(int);a,b,k=np.unique(c,axis=0,return_index=True,return_counts=True);p.tofile(O+'/pres.bin');np.c_[a,b,k].astype('<i4').tofile(O+'/pres.idx');p[(p[:,6]>1.5)&(p[:,17]>-.5)].tofile(S+'/maisons.bin');mn.tofile(O+'/monuments.bin');json.dump(s,open(O+'/sim.json','w'),ensure_ascii=False,separators=(',',':'))
print('maisons retirees',len(ote),', lieux recules',bouge,'restent',reste,', moulins remontes',mo,'restent',rm)
