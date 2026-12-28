# controle.py source sortie [pas du relief] : compte tout ce qui ne doit pas arriver sur la carte finie. Lance a chaque fabrication ; n'arrete rien, il dit les vrais nombres et les pires endroits.
import numpy as np,json,sys
from scipy.spatial import cKDTree as KD
from collections import Counter,defaultdict
S,O=sys.argv[1:3];UR=float(sys.argv[3]) if len(sys.argv)>3 else .04
J=json.load(open(O+'/modeles.json'));s=json.load(open(O+'/sim.json'));W,H=s.get('carte',[32000,22000]);nx,nz=int(W/12.5)+1,int(H/12.5)+1
h=np.fromfile(S+'/relief.bin','<i2').reshape(nz,nx)*UR;ro=np.fromfile(S+'/routes.bin','<f4').reshape(-1,8);pt=np.fromfile(S+'/points.bin','<f4').reshape(-1,3).astype(float);p=np.fromfile(O+'/pres.bin','<f4').reshape(-1,20).astype(float);mn=np.fromfile(O+'/monuments.bin','<f4').reshape(-1,17).astype(float);ar=np.fromfile(S+'/arbres.bin','<f4').reshape(-1,5).astype(float)
V=s['villes'];VX=np.array([[v[1],v[2],max(v[4],60)] for v in V])
def alt(x,z):
    u=np.clip(np.asarray(x)/12.5,0,nx-1.001);v=np.clip(np.asarray(z)/12.5,0,nz-1.001);i=u.astype(int);j=v.astype(int);u=u-i;v=v-j;return (h[j,i]*(1-u)+h[j,i+1]*u)*(1-v)+(h[j+1,i]*(1-u)+h[j+1,i+1]*u)*v
def ou(x,z):i=int(np.argmin(np.hypot(VX[:,0]-x,VX[:,1]-z)/VX[:,2]));return f'{V[i][0]} ({x:.0f} {z:.0f})'
def dis(t,k,n,pire=()):print(f'CONTROLE {t} : {k} sur {n}'+(' ; '+', '.join(pire) if len(pire) else ''))
# --- le milieu des chaussees au sol, un point tous les 1,5 m
X=[];L=[];deg=Counter();raide=[];km=0
for i,r in enumerate(ro):
    q=pt[int(r[0]):int(r[0]+r[1])]
    if len(q)<2:continue
    d=np.hypot(*np.diff(q[:,:2],axis=0).T);T=d.sum();km+=T
    for e in(q[0],q[-1]):deg[(round(e[0]*2),round(e[1]*2))]+=1
    if r[5]>.5:continue
    u=np.r_[0,np.cumsum(d)];t=np.arange(0,T+.01,1.5);c=np.c_[np.interp(t,u,q[:,0]),np.interp(t,u,q[:,1])];sol=(q[:,2]<-900);ok=np.interp(t,u,sol.astype(float))>.99;X.append(c[ok]);L.append(np.full(ok.sum(),r[2]))
    if T>24 and ok.all():
        y=alt(c[:,0],c[:,1]);k=16;g=np.abs(y[k:]-y[:-k])/(k*1.5)
        if len(g):raide.append((float(g.max()),i,c[int(g.argmax())]))
X=np.vstack(X);L=np.concatenate(L);A=KD(X);LM=L.max();print('CONTROLE carte',W,H,'routes',round(km/1000),'km, maisons',len(p),', lieux',len(mn),', arbres',len(ar))
im=[k for k,n in deg.items() if n==1];dis('rues en impasse, bouts',len(im),len(deg))
raide.sort(key=lambda q:-q[0]);dis('routes de plus de 16 % sur 24 m',sum(q[0]>.16 for q in raide),len(raide),[f'{100*g:.0f} % {ou(*c)}' for g,_,c in raide[:4]])
def dessus(cx,cz,an,w,l,marge=.15):
    """quels rectangles mordent la chaussee ?"""
    o=np.zeros(len(cx));R=np.hypot(w,l)/2+LM;P=A.query_ball_point(np.c_[cx,cz],R)
    for i,k in enumerate(P):
        if not k:continue
        q=X[k];dx,dz=q[:,0]-cx[i],q[:,1]-cz[i];co,si=np.cos(an[i]),np.sin(an[i]);a=np.abs(dx*co-dz*si)-w[i]/2;b=np.abs(dx*si+dz*co)-l[i]/2;d=np.hypot(np.maximum(a,0),np.maximum(b,0));o[i]=max(0,(L[k]-d).max())
    return o
m=p[(p[:,6]>1.5)&(p[:,17]>-.5)];o=dessus(m[:,1],m[:,2],m[:,3],m[:,6],m[:,7]);k=np.argsort(-o);dis('maisons qui mordent la chaussee de plus de 30 cm',int((o>.3).sum()),len(m),[f'{o[i]:.1f} m {ou(m[i,1],m[i,2])}' for i in k[:5] if o[i]>.3])
y=alt(m[:,1],m[:,2]);dis('maisons dans l eau',int((y<.4).sum()),len(m),[ou(m[i,1],m[i,2]) for i in np.where(y<.4)[0][:4]])
d,_=A.query(ar[:,:2]);e=np.zeros(len(ar));D,K=A.query(ar[:,:2],k=4);e=(L[K]-D).max(1);dis('arbres sur la chaussee',int((e>.2).sum()),len(ar))
# --- les lieux : leur vraie emprise
t=J['tab'];nm=J['noms'];N0=J['nmod'];Q=[]
for q in mn:
    b=t[int(q[0])][5:];k=int(q[0])-N0;n=nm[k].split('~')[0] if 0<=k<len(nm) else '?';sx,sz=np.hypot(q[1],q[3]),np.hypot(q[9],q[11]);c=[(b[0]+b[3])/2,(b[2]+b[5])/2];Q.append((n,q[13]+q[1]*c[0]+q[9]*c[1],q[15]+q[3]*c[0]+q[11]*c[1],float(np.arctan2(-q[3],q[1])),(b[3]-b[0])*sx,(b[5]-b[2])*sz))
G=np.array([q[1:] for q in Q]);o=dessus(G[:,0],G[:,1],G[:,2],G[:,3],G[:,4]);o_l=o;pe=np.maximum(G[:,3],G[:,4])<45;k=np.argsort(-o*pe);dis('petits lieux qui mordent la chaussee de plus de 1 m',int(((o>1)&pe).sum()),int(pe.sum()),[f'{Q[i][0]} {o[i]:.1f} m {ou(G[i,0],G[i,1])}' for i in k[:6] if o[i]>1])
M=[(q[0],q[1],q[2]) for q in s['marques']];mo=[q for q in M if q[0].split('~')[0]=='moulin'];cr=[]
for n,x,z in mo:
    a=np.arange(16)*np.pi/8;v=float(alt(x,z)-np.mean([alt(x+r*np.cos(a),z+r*np.sin(a)).mean() for r in(80,150)]))
    if v<-1.5:cr.append((v,ou(x,z)))
dis('moulins dans un creux',len(cr),len(mo),[f'{v:.0f} m {q}' for v,q in sorted(cr)[:5]])
SER={'mairie','eglise','cathedrale','halle','beffroi','phare','moulin','chateau_eau','chateau','ecole','gendarmerie','poste','hopital','cimetiere','lavoir','fontaine','statue','kiosque','stade','theatre','cinema','marche','station_service','hdv_simple','monument_morts','calvaire','gare','usine','port','pont','jardin','jardins','lac','collegiale','abbaye','fort','rempart','remparts'}
c=defaultdict(list);[c[q[0].split('~')[0]].append(q) for q in M];db=[]
for n,q in c.items():
    if n in SER or len(q)>6:continue
    db+=[f'{n} x{len(q)}'] if len(q)>1 else []
dis('lieux uniques presents deux fois',len(db),len(c),db[:12])
d_,_=KD(mn[:,[13,15]]).query(np.array([q[1:] for q in M],float));k=np.argsort(-d_);dis('reperes a plus de 8 m de leur batiment',int((d_>8).sum()),len(M),[f'{M[i][0]} {d_[i]:.0f} m' for i in k[:6] if d_[i]>8])
# --- les modeles de maisons
n=Counter(m[:,0].astype(int).tolist());print('CONTROLE maisons differentes',len(n),', la plus repetee',max(n.values()),'fois, en moyenne',round(len(m)/len(n),1));iv=np.argmin(np.hypot(m[:,1:2]-VX[None,:,0],m[:,2:3]-VX[None,:,1])/VX[None,:,2],1) if len(m)<4e5 else None
if iv is not None:
    b=np.bincount(iv,minlength=len(V));o=np.argsort(b);print('CONTROLE villes : les moins baties',[(V[i][0],int(b[i])) for i in o[:6]],'les plus baties',[(V[i][0],int(b[i])) for i in o[-6:]])
if len(sys.argv)>4:      # le detail
    print(Counter(Q[i][0] for i in np.where((o_l>1)&pe)[0]).most_common(40));[print(Q[i][0],round(o_l[i],1),G[i].round(1).tolist(),ou(G[i,0],G[i,1])) for i in np.where((o_l>1)&pe)[0][:80] if Q[i][0]!='?']
    print(sorted(db),[ (n,[ou(a[1],a[2]) for a in q]) for n,q in c.items() if n not in SER and 1<len(q)<=6])
# --- une rue dans l'eau sans pont, une rue pliee sur elle-meme, un objet en l'air
ye=alt(X[:,0],X[:,1]);dis('points de chaussee dans l eau sans pont',int((ye<.2).sum()),len(X),sorted({ou(*X[i]) for i in np.where(ye<.2)[0][::25]})[:8]);ep=[]
for r in ro:
    q=pt[int(r[0]):int(r[0]+r[1]),:2]
    if len(q)<3 or 5<=r[4]<=7:continue
    l=np.hypot(*np.diff(q,axis=0).T).sum();c=np.hypot(*(q[-1]-q[0]))
    if l-c>120 and l>3.2*max(c,20):ep.append((l/max(c,20),ou(*q[len(q)//2])))
ep.sort(reverse=True);dis('rues en epingle',len(ep),len(ro),[f'{a:.0f} fois {b}' for a,b in ep[:6]])
# --- les pentes, par sorte de route et par lieu (5.11), et la hauteur libre sous les tabliers (5.15)
try:
    pe=defaultdict(list);TX=[];TY=[];TR=[]
    for i,r in enumerate(ro):
        q=pt[int(r[0]):int(r[0]+r[1])]
        if len(q)<2:continue
        d=np.hypot(*np.diff(q[:,:2],axis=0).T);T=d.sum();u=np.r_[0,np.cumsum(d)]
        if T>24 and r[5]<.5 and (q[:,2]<-900).all():
            t=np.arange(0,T,12.);x,z=np.interp(t,u,q[:,0]),np.interp(t,u,q[:,1]);y=alt(x,z);g=np.abs(y[2:]-y[:-2])/24
            if len(g):
                vi=(np.hypot(VX[:,0]-x[0],VX[:,1]-z[0])<VX[:,2]).any();pe[('grande route' if r[4]<2.5 else 'rue')+(' en ville' if vi else ' hors des villes')].append(g)
        if r[5]>.5 and r[5]<1.5:
            t=np.arange(0,T,3.);TX.append(np.c_[np.interp(t,u,q[:,0]),np.interp(t,u,q[:,1])]);y=np.where(q[:,2]<-900,alt(q[:,0],q[:,1]),q[:,2]);TY.append(np.interp(t,u,y));TR.append(np.full(len(t),i))
    for k,g in sorted(pe.items()):
        g=np.concatenate(g);print(f'CONTROLE pentes, {k} : moyenne {100*g.mean():.1f} %, au plus {100*g.max():.0f} % ; '+', '.join(f'{100*(g>v).mean():.1f} % du trajet au-dessus de {100*v:.0f} %' for v in(.04,.06,.10)))
    if TX:
        TX=np.vstack(TX);TY=np.concatenate(TY);d,k=A.query(TX);ok=d<1.5;lib=TY[ok]-alt(X[k[ok]][:,0],X[k[ok]][:,1]);w=lib>1.0;e=alt(TX[:,0],TX[:,1]);eau=e<.4
        ba=np.where(w&(lib<3.8))[0];xy=TX[ok]
        dis('tabliers a moins de 3,8 m au-dessus d une rue',len(ba),int(w.sum()),[f'{lib[i]:.1f} m {ou(*xy[i])}' for i in ba[np.argsort(lib[ba])][:5]])
        if eau.any():h_=TY[eau]-e[eau].clip(0);print(f'CONTROLE tabliers au-dessus de l eau : {int(eau.sum())} points, le plus bas {h_.min():.1f} m, moyenne {h_.mean():.1f} m')
except Exception as x_:print('CONTROLE pentes en panne',repr(x_))
