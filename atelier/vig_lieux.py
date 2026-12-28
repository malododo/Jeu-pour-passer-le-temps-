# vig_lieux.py carte vig [noms] : les petites images des lieux, dessinees a partir des modeles de la carte finie (modeles.json, immeubles.mp4, monuments.bin, sim.json), entiers dans le cadre, sous un ciel clair
import json,zlib,sys,os,glob,numpy as np,cv2
D=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=['/tmp',D]
import r3      # petit moteur de rendu en C, compile a part
O,V=sys.argv[1:3];J=json.load(open(O+'/modeles.json'));T_=D+'/../donnees/tout/';F={'modeles.mp4':open(T_+'modeles.1','rb').read()+open(T_+'modeles.2','rb').read()};MQ=json.load(open(O+'/sim.json'))['marques'];mn=np.fromfile(O+'/monuments.bin','<f4').reshape(-1,17)
def forme(i):
    e=J['tab'][i];k=e[11] if len(e)>11 and isinstance(e[11],str) else 'modeles.mp4'
    if k not in F:F[k]=open(O+'/'+k,'rb').read()
    d=zlib.decompress(F[k][e[0]:e[0]+e[1]]);n,m=e[3],e[4];P=np.frombuffer(d,'<f4',n*3).reshape(-1,3).astype(float);P=np.cumsum(P,axis=0) if len(d)&1 and d[-1]==1 else P;C=np.frombuffer(d,'u1',n*4,n*16).reshape(-1,4)[:,:3].astype(float);r=d[n*20:]
    if len(r)>=m*4:I=np.frombuffer(r[:m*4],'<u4')
    else:I=np.cumsum(np.frombuffer(r[:m*2],'<u2').astype('i8'))%65536 if len(d)&1 else np.frombuffer(r[:m*2],'<u2')
    return P,C,I.reshape(-1,3).astype(int)
B=mn[:,[13,15]];VU={}
for m in MQ:VU.setdefault(m[0].split('~')[0],[]).append(m)
def modele(n):
    if n in('jardin','jardin2'):
        sys.path.insert(0,D+'/bat');import parcs;m=parcs.parc('idf',15,7 if n=='jardin' else 2);P,N,C,I=m if isinstance(m,tuple) else m.fin();return P.astype(float),C[:,:3]*255.,I
    for m in VU.get(n,[]):
        d=np.hypot(B[:,0]-m[1],B[:,1]-m[2])
        for i in np.argsort(d)[:4]:
            if d[i]<8:
                b=J['tab'][int(mn[i,0])][5:]
                if max(b[3]-b[0],b[5]-b[2])>1.5:return forme(int(mn[i,0]))
def tableau(P,C,I,W,H):
    P=P.copy();P[:,1]=np.maximum(P[:,1],-.35);P=P-[(P[:,0].min()+P[:,0].max())/2,0,(P[:,2].min()+P[:,2].max())/2];g=-np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);M=np.zeros_like(P);[np.add.at(M,I[:,j],g) for j in range(3)];M/=np.maximum(np.linalg.norm(M,axis=1),1e-9)[:,None]
    w,h=W*3,H*3;A=r3.rendu(P,C,I,.62,.36,w,h,N=M,fond=(255,0,255)).astype(float);m=np.abs(A-[255,0,255]).max(2)>6;ys,xs=np.where(m);bw,bh=np.ptp(xs)+1,np.ptp(ys)+1;k=min(W*.90/bw,H*.88/bh)*2;w2,h2=W*2,H*2
    Mt=np.float32([[k,0,w2/2-k*(xs.min()+bw/2)],[0,k,h2*.945-k*ys.max()]]);m_=cv2.erode(m.astype('u1'),np.ones((3,3),'u1'));A[~m]=0;num=cv2.warpAffine((A*m_[...,None]).astype('f4'),Mt,(w2,h2),flags=cv2.INTER_AREA);al=cv2.warpAffine(m_.astype('f4'),Mt,(w2,h2),flags=cv2.INTER_AREA);A=num/np.maximum(al,1e-3)[...,None]
    y=np.linspace(0,1,h2)[:,None,None];ci=np.array([232,190,142.])*(1-y/.62)+np.array([244,228,206.])*(y/.62);he=np.array([104,178,140.])*(1-(y-.62)/.38)+np.array([84,152,112.])*((y-.62)/.38);t=np.clip((y-.60)/.05,0,1);f=np.repeat(ci*(1-t)+he*t,w2,1)
    om=cv2.GaussianBlur(cv2.warpAffine(al,np.float32([[1,0,h2*.02],[0,.22,h2*.945*.80]]),(w2,h2)),(0,0),h2*.022)*.42;f=f*(1-om[...,None]*np.clip((y-.6)/.1,0,1))
    gr=cv2.GaussianBlur(A.astype('f4'),(0,0),1.);L_=gr.mean(2);e=np.hypot(cv2.Sobel(L_,5,1,0),cv2.Sobel(L_,5,0,1))/8;tr=np.clip((e-9)/26,0,1)*.38;bo=np.clip(cv2.dilate(al,np.ones((3,3)))-cv2.erode(al,np.ones((3,3))),0,1)*.75;A=A*(1-tr[...,None]);a=al[...,None];o=f*(1-a)+A*a;o=o*(1-bo[...,None])+np.array([58,48,44.])*bo[...,None]
    return cv2.resize(np.clip(o,0,255).astype('u1'),(W,H),interpolation=cv2.INTER_AREA)
if __name__=='__main__':
    N=sys.argv[3:] or sorted({os.path.basename(f)[2:-4] for f in glob.glob(V+'/m_*.jpg')}-{'gv_opera_verriere'}|{k for k in VU if k[:3]=='gv_' and k!='gv_opera_verriere'});ab=[]
    for n in N:
        q=modele(n)
        if q is None:ab.append(n);continue
        cv2.imwrite(f'{V}/m_{n}.jpg',tableau(*q,288,192),[1,90])
        if os.path.exists(f'{V}/x_m_{n}.jpg'):cv2.imwrite(f'{V}/x_m_{n}.jpg',tableau(*q,480,128),[1,90])
    print(len(N)-len(ab),'vignettes de lieux ; sans modele :',ab)
