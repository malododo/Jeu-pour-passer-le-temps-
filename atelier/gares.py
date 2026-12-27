# gares.py entree sortie : les batiments de toutes les gares d'origine (atelier/exporter_gares.js), en deux finesses.
# Chaque face recoit sa matiere dans la transparence : le jeu y dessine les pierres, les briques, les tuiles et les vitres (jeu/gare.gdshader)
import numpy as np,json,zlib,sys,subprocess,os,tempfile
E,O=sys.argv[1:3];J=json.load(open(E+'/gares.json'));G=[g for g in J['G'] if 'err' not in g];R=sys.argv[3] if len(sys.argv)>3 else '/tmp/reduire_g'
P_=np.fromfile(E+'/vp.bin','<f4').reshape(-1,3);N_=np.fromfile(E+'/vn.bin','i1').reshape(-1,3);C_=np.fromfile(E+'/vc.bin','u1').reshape(-1,4);I_=np.fromfile(E+'/vi.bin','<u4')
hx=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],float)
def oct(n):
    n=n.astype('f4');n=n/np.maximum(1e-6,np.abs(n).sum(1))[:,None];a=n[:,0].copy();b=n[:,1].copy();m=n[:,2]<0;a[m]=(1-np.abs(n[m,1]))*np.where(n[m,0]>=0,1,-1);b[m]=(1-np.abs(n[m,0]))*np.where(n[m,1]>=0,1,-1);return np.stack([np.round((a*.5+.5)*65535),np.round((b*.5+.5)*65535)],1).astype('<u2')
PIERRE,BRIQUE,ENDUIT,TUILE,ARDOISE,VITRE,PAVE,HAUT=[k/10 for k in range(1,9)]
def matieres(g,P,N,C,I):
    T=P[I];n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);a=np.linalg.norm(n,axis=1);s=(n*N[I].sum(1)).sum(1)<0;ny=n[:,1]/np.maximum(a,1e-9);ny[s]*=-1
    c=C[I[:,0]][:,:3].astype(float);y=T[:,:,1].mean(1);h=T[:,:,1].max(1);m=np.zeros(len(I));mu=hx(g['mur'])*.955
    L=c@[.3,.55,.15];r,v,b=c.T
    mur=(np.abs(ny)<.3)&(np.abs(c-mu).max(1)<9)
    brique=g['mat'] if 'mat' in g else ''
    m[mur]=BRIQUE if brique=='brique' else PIERRE if brique=='pierre' else ENDUIT
    # un mur rouge est de brique, meme dans une gare de pierre
    m[(np.abs(ny)<.3)&(r>v+45)&(v>b+4)&(r>130)&(r<215)&(m==0)&(a>.2)]=BRIQUE
    vert=(v>r+8)&(v>b+8);toit=(ny>.2)&(ny<.975)&(y>2.8)&(L<175)&~vert&(L>45)
    m[toit&(r>b+22)]=TUILE;m[toit&(r<=b+22)]=ARDOISE
    vi=np.zeros(len(I),bool)
    for q in('#3f5466','#8fc6e2','#b6dced','#7fb0c6','#a9c4d0','#e4f0f3','#3b4a50'):vi|=np.abs(c-hx(q)).max(1)<7
    m[vi]=VITRE;m[(ny>.9)&(y<.1)&~vert&(m==0)]=PAVE;m[(ny>.975)&(y>3.5)&~vert&(m==0)]=HAUT
    return m
D=tempfile.mkdtemp();M=[]
with open(D+'/i','wb') as F:
    F.write(np.array([len(G)],'<i4').tobytes())
    for g in G:
        s=slice(g['dv'],g['dv']+g['nv']);P,N,C=P_[s],N_[s]/127.,C_[s];I=I_[g['di']:g['di']+g['ni']].reshape(-1,3);m=matieres(g,P,N,C,I)
        J_=I.reshape(-1);c=np.c_[C[J_][:,:3]/255.,np.repeat(m,3)];M.append(m)
        F.write(np.array([len(J_),len(J_),1 if len(I)>70000 else 0],'<i4').tobytes());F.write(P[J_].astype('<f4').tobytes());F.write(N[J_].astype('<f4').tobytes());F.write(c.astype('<f4').tobytes());F.write(np.arange(len(J_)).astype('<u4').tobytes())
subprocess.check_call([R,D+'/i',D+'/o']);d=open(D+'/o','rb').read();p=0;T={};B=[];o=0;X=[]
for g in G:
    e=[]
    for q in range(2):
        n,m=map(int,np.frombuffer(d,'<i4',2,p));p+=8;P=np.frombuffer(d,'<f4',n*3,p).reshape(-1,3);p+=n*12;N=np.frombuffer(d,'<f4',n*3,p).reshape(-1,3);p+=n*12;C=np.frombuffer(d,'<f4',n*4,p).reshape(-1,4);p+=n*16;I=np.frombuffer(d,'<u4',m,p).reshape(-1,3).copy();p+=m*4
        # le telephone ne sait pas dessiner plus de 65 535 points d'un coup : les plus grandes gares sont en deux moities
        for w,z_ in enumerate([np.ones(len(I),bool)] if n<65536 else [P[I].mean(1)[:,0]<0,P[I].mean(1)[:,0]>=0]):
            u,j=np.unique(I[z_],return_inverse=True);p1,n1,c1,i1=P[u],N[u],C[u],j.reshape(-1,3);assert len(u)<65536,g['id']
            f=np.cross(p1[i1[:,1]]-p1[i1[:,0]],p1[i1[:,2]]-p1[i1[:,0]]);s=(f*n1[i1].sum(1)).sum(1)>0;i1[s]=i1[s][:,[0,2,1]]
            r=(np.round(p1*512)/512).astype('<f4').tobytes()+oct(n1).tobytes()+np.round(np.clip(c1,0,1)*255).astype('u1').tobytes()+i1.astype('<u2').tobytes();z=zlib.compress(r,9);k=[o,len(z),len(r),len(u),i1.size,*[round(float(v),3) for v in p1.min(0)],*[round(float(v),3) for v in p1.max(0)]];B.append(z);o+=len(z)
            if w:T['gb2_'+g['id']]=[k]
            else:e.append(k)
    T['gb_'+g['id']]=e;X.append((g['id'],e[0][4]//3,e[1][4]//3))
open(O+'/gares.mp4','wb').write(b''.join(B))
json.dump({'formes':T,'gares':[{k:g[k] for k in('id','n','v','y0','y1','pn','r','reg','mur','h','b')} for g in G]},open(O+'/gares.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(G),'gares',round(o/1e6,1),'Mo','triangles',np.mean([x[1] for x in X]),'puis',np.mean([x[2] for x in X]),'max',max(X,key=lambda x:x[1]),max(X,key=lambda x:x[2]))
