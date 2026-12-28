# recaler.py source sortie : apres l'agrandissement (etirer.py, sommets.py). Les maisons que la carte a poussees sur une rue ou dans l'eau s'en vont.
import numpy as np,json,sys
from scipy.spatial import cKDTree as KD
S,O=sys.argv[1:3];W,H=json.load(open(O+'/sim.json'))['carte'];nx,nz=int(W/12.5)+1,int(H/12.5)+1;h=np.fromfile(S+'/relief.bin','<i2').reshape(nz,nx)*.04;ro=np.fromfile(S+'/routes.bin','<f4').reshape(-1,8);pt=np.fromfile(S+'/points.bin','<f4').reshape(-1,3).astype(float);p=np.fromfile(O+'/pres.bin','<f4').reshape(-1,20)
def alt(x,z):
    u=np.clip(x/12.5,0,nx-1.001);v=np.clip(z/12.5,0,nz-1.001);i=u.astype(int);j=v.astype(int);u=u-i;v=v-j;return (h[j,i]*(1-u)+h[j,i+1]*u)*(1-v)+(h[j+1,i]*(1-u)+h[j+1,i+1]*u)*v
X=[];L=[]
for r in ro:
    q=pt[int(r[0]):int(r[0]+r[1])]
    if len(q)<2 or r[5]>.5:continue
    d=np.hypot(*np.diff(q[:,:2],axis=0).T);u=np.r_[0,np.cumsum(d)];t=np.arange(0,u[-1]+.01,1.5);ok=np.interp(t,u,(q[:,2]<-900).astype(float))>.99;X.append(np.c_[np.interp(t,u,q[:,0]),np.interp(t,u,q[:,1])][ok]);L.append(np.full(ok.sum(),r[2]))
X=np.vstack(X);L=np.concatenate(L);A=KD(X);LM=L.max();i_=np.where((p[:,6]>1.5)&(p[:,17]>-.5))[0];D,_=A.query(p[i_,1:3]);ote=[]
for u_,v_ in((0,0),(-1,-1),(1,-1),(1,1),(-1,1)):      # le milieu et les quatre coins : aucune maison n'a les pieds dans l'eau
    a_=p[i_].astype(float);c_,s_=np.cos(a_[:,3]),np.sin(a_[:,3]);w_,l_=u_*a_[:,6]*.5,v_*a_[:,7]*.5;ote+=list(i_[alt(a_[:,1]+c_*w_+s_*l_,a_[:,2]-s_*w_+c_*l_)<.5])
eau=len(set(ote))
for k in i_[D<np.hypot(p[i_,6],p[i_,7])/2+LM]:
    x,z,a,w,l=p[k,1],p[k,2],p[k,3],p[k,6],p[k,7];n=A.query_ball_point((x,z),np.hypot(w,l)/2+LM)
    if not n:continue
    dx,dz=X[n,0]-x,X[n,1]-z;c,s=np.cos(a),np.sin(a);e=np.hypot(np.maximum(np.abs(dx*c-dz*s)-w/2,0),np.maximum(np.abs(dx*s+dz*c)-l/2,0))
    if (L[n]-e).max()>.3:ote.append(k)
# --- les petits lieux que l'agrandissement a mis sur une rue, et les moulins tombes dans un creux : la place libre la plus proche
J=json.load(open(O+'/modeles.json'));sm=json.load(open(O+'/sim.json'));t=J['tab'];mn=np.fromfile(O+'/monuments.bin','<f4').reshape(-1,17);PORTE={'gros_horloge','porte_craffe','porte_noire','arc','pont'};MQ=sm['marques'];MP=np.array([m[1:3] for m in MQ],float);MK=KD(MP);A8=np.arange(16)*np.pi/8
def emprise(q):
    b=t[int(q[0])][5:];c=[(b[0]+b[3])/2,(b[2]+b[5])/2];return float(q[13]+q[1]*c[0]+q[9]*c[1]),float(q[15]+q[3]*c[0]+q[11]*c[1]),float(np.arctan2(-q[3],q[1])),float((b[3]-b[0])*np.hypot(q[1],q[3])),float((b[5]-b[2])*np.hypot(q[9],q[11]))
def mord(x,z,a,w,l):
    n=A.query_ball_point((x,z),np.hypot(w,l)/2+LM)
    if not n:return -9.
    dx,dz=X[n,0]-x,X[n,1]-z;c,s=np.cos(a),np.sin(a);return float((L[n]-np.hypot(np.maximum(np.abs(dx*c-dz*s)-w/2,0),np.maximum(np.abs(dx*s+dz*c)-l/2,0))).max())
coins=lambda x,z,a,w,l:(x+np.cos(a)*np.array([-w,0,w,-w,0,w,-w,0,w])/2+np.sin(a)*np.array([-l,-l,-l,0,0,0,l,l,l])/2,z-np.sin(a)*np.array([-w,0,w,-w,0,w,-w,0,w])/2+np.cos(a)*np.array([-l,-l,-l,0,0,0,l,l,l])/2)
creux=lambda x,z:float(alt(x,z)-np.mean([alt(x+r*np.cos(A8),z+r*np.sin(A8)).mean() for r in(80,150)]))
EM=np.array([emprise(q) for q in mn]);HK=KD(p[i_,1:3]);RH=np.hypot(p[i_,6],p[i_,7])/2
def noms(x,z):return {MQ[i][0].split('~')[0] for i in MK.query_ball_point((x,z),25)}
def gene(x,z,w,l,marge=0.):r=np.hypot(w,l)/2;n=np.array(HK.query_ball_point((x,z),r+30),int);return [] if not len(n) else i_[n[np.hypot(p[i_[n],1]-x,p[i_[n],2]-z)<(r+RH[n])*.86+marge]]
deplace=[0,0];reste=0
for k in np.where(np.maximum(EM[:,3],EM[:,4])<45)[0]:
    x,z,a,w,l=EM[k];N_=noms(x,z);moul='moulin' in N_ and creux(x,z)<-1.5
    if N_&PORTE or not(moul or mord(x,z,a,w,l)>.6):continue
    m=None
    for tour in range(3):      # d'abord sans rien demolir, puis deux maisons, puis cinq
        for r in(np.arange(40,2600,40.) if moul else np.arange(3,170,4.)):
            for u in np.arange(0,2*np.pi,max(.12,(40 if moul else 5)/r)):
                x1,z1=x+r*np.cos(u),z+r*np.sin(u)
                if not(200<x1<W-200 and 200<z1<H-200) or mord(x1,z1,a,w,l)>-.4:continue
                y=alt(*map(np.asarray,coins(x1,z1,a,w,l)))
                if y.min()<1.5 or np.ptp(y)>(4.5 if moul else 2.2+tour) or (moul and(creux(x1,z1)<1.2 or A.query((x1,z1))[0]<20)):continue
                if (np.hypot(EM[:,0]-x1,EM[:,1]-z1)<(np.hypot(EM[:,3],EM[:,4])+np.hypot(w,l))/2*.9)[np.arange(len(EM))!=k].any():continue
                g=gene(x1,z1,w,l)
                if len(g)<=(0,2,5)[tour]:m=(x1,z1,g);break
            if m:break
        if m or moul:break
    if m is None:reste+=1;continue
    x1,z1,g=m;dy=float(alt(np.asarray(x1),np.asarray(z1))-alt(np.asarray(x),np.asarray(z)))
    for i in MK.query_ball_point((x,z),25):
        if len(N_)==1 or MQ[i][0]=='moulin':MQ[i][1]=round(MQ[i][1]+x1-x,1);MQ[i][2]=round(MQ[i][2]+z1-z,1)
    if mn[k,14]:mn[k,14]+=dy
    mn[k,13]+=x1-x;mn[k,15]+=z1-z;EM[k,:2]=x1,z1;ote+=list(g);deplace[moul]+=1
mn.tofile(O+'/monuments.bin');json.dump(sm,open(O+'/sim.json','w'),ensure_ascii=False,separators=(',',':'));print('petits lieux deplaces',deplace[0],', moulins remontes',deplace[1],', sans place',reste)
ote=np.unique(ote).astype(int);p=np.delete(p,ote,0);c=(p[:,1:3]//64).astype(int);a,b,k=np.unique(c,axis=0,return_index=True,return_counts=True);assert (np.diff(b)!=0).all() and k.sum()==len(p)
o=np.lexsort((c[:,1],c[:,0]));p=p[o];c=c[o];a,b,k=np.unique(c,axis=0,return_index=True,return_counts=True);p.tofile(O+'/pres.bin');np.c_[a,b,k].astype('<i4').tofile(O+'/pres.idx');p[(p[:,6]>1.5)&(p[:,17]>-.5)].tofile(S+'/maisons.bin')
print('apres agrandissement : maisons retirees',len(ote),'dont dans l eau',eau)
a=np.fromfile(S+'/arbres.bin','<f4').reshape(-1,5);D,K=A.query(a[:,:2].astype(float),k=4);g=((L[K]+.7-D).max(1)<0)&(alt(a[:,0].astype(float),a[:,1].astype(float))>.5);a[g].tofile(S+'/arbres.bin');print('arbres sur une rue ou dans l eau, retires',int((~g).sum()))

# --- le decor : rien ne flotte sur l'eau, rien ne reste sur une chaussee neuve
import zlib
ix=np.frombuffer(open(O+'/deco.idx','rb').read(),'u1').reshape(-1,44).copy();f_=open(O+'/deco-0.mp4','rb').read();B=[];IX=[];off=0;nd=[0,0];AR=KD(X)
def garder(x,z):x=np.asarray(x,float);z=np.asarray(z,float);d,g=AR.query(np.c_[x,z]);e=alt(x,z)<.35;b=d<L[g]-.25;nd[0]+=int(e.sum());nd[1]+=int((b&~e).sum());return ~(e|b)
for e in ix:
    i=np.frombuffer(e[:32].tobytes(),'<i4').copy();r=zlib.decompress(f_[i[3]:i[3]+i[4]])
    if i[2]==2:
        o=0;N=[]
        while o<len(r):
            k,n=np.frombuffer(r[o:o+8],'<i4');M=np.frombuffer(r[o+8:o+8+64*n],'<f4').reshape(-1,16);o+=8+64*n;g=garder(M[:,3]+i[0]*256,M[:,11]+i[1]*256)
            if g.any():N.append(np.array([k,g.sum()],'<i4').tobytes()+M[g].tobytes())
        i[6]=len(N);r=b''.join(N)
    elif i[2]==3 and len(r):
        M=np.frombuffer(r,'<f4').reshape(-1,7);a_,b_=nd;g=garder(M[:,0]+i[0]*256,M[:,2]+i[1]*256);nd=[a_,b_];i[6]=int(g.sum());r=M[g].tobytes()
    z=zlib.compress(r,9);i[3],i[4],i[5]=off,len(z),len(r);off+=len(z);B.append(z);IX.append(i.astype('<i4').tobytes()+e[32:].tobytes())
open(O+'/deco-0.mp4','wb').write(b''.join(B));open(O+'/deco.idx','wb').write(b''.join(IX));print('objets du decor retires : dans l eau',nd[0],', sur une chaussee',nd[1])
