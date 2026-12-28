# autoroutes.py source sortie routes|profil [plan.json]
# routes : chaque bout d'autoroute rejoint une vraie route, chaque ville traversee a sa bretelle. profil : la hauteur, une fois le terrain et les rues definitifs.
import numpy as np,json,sys,math
from scipy.spatial import cKDTree as KD
from scipy.ndimage import gaussian_filter1d
S,O,Q=sys.argv[1:4];s=json.load(open(O+'/sim.json'));W,H=s['carte'];nx,nz=int(W/12.5)+1,int(H/12.5)+1
UR=.02 if Q=='routes' else .04
if len(sys.argv)>5:UR=float(sys.argv[5])
h=np.fromfile(S+'/relief.bin','<i2').reshape(nz,nx)*UR;ro=np.fromfile(S+'/routes.bin','<f4').reshape(-1,8);pt=np.fromfile(S+'/points.bin','<f4').reshape(-1,3).astype(float)
def alt(P):
    u=np.clip(P[...,0]/12.5,0,nx-1.001);v=np.clip(P[...,1]/12.5,0,nz-1.001);i=u.astype(int);j=v.astype(int);u=u-i;v=v-j;return (h[j,i]*(1-u)+h[j,i+1]*u)*(1-v)+(h[j+1,i]*(1-u)+h[j+1,i+1]*u)*v
def bord(P):
    d=np.gradient(P,axis=0);d/=np.maximum(np.hypot(*d.T),1e-9)[:,None];return np.c_[-d[:,1],d[:,0]]
def ray(P):
    a,b,d=P[:-2],P[1:-1],P[2:];A=np.abs((b[:,0]-a[:,0])*(d[:,1]-a[:,1])-(b[:,1]-a[:,1])*(d[:,0]-a[:,0]))/2;return (np.hypot(*(b-a).T)*np.hypot(*(d-b).T)*np.hypot(*(d-a).T)/np.maximum(4*A,1e-6)).min()
DEMI=10.4
smooth=lambda x:x*x*(3-2*x)
if Q=='routes':
    J=json.load(open(sys.argv[4]));p=np.fromfile(O+'/pres.bin','<f4').reshape(-1,20);p=p[p[:,6]>1.5];KM=KD(p[:,1:3]);R=[[r.copy(),pt[int(r[0]):int(r[0]+r[1])]] for r in ro];n0=len(R);BR=[];non=[]
    KV=[]
    for r,q in R:
        if len(q)<2 or r[5]>1.5:continue
        l=np.r_[0,np.cumsum(np.hypot(*np.diff(q[:,:2],axis=0).T))];t=np.arange(0,l[-1]+1,9.);KV.append(np.c_[np.interp(t,l,q[:,0]),np.interp(t,l,q[:,1])])
    KV=KD(np.vstack(KV));AU=KD(np.vstack([np.array(q['p']).reshape(-1,2) for q in J]))
    def lier(E,u,an,nom,mini,dist):
        """une route douce de E, partie dans la direction u, jusqu'a la grande route la plus commode"""
        for rgs,lim in(((1,2),1500),((1,2,3),1500)):
            X=[]
            for k,(r,q) in enumerate(R):
                if r[4] not in rgs or r[5]>.5 or len(q)<2 or np.hypot(*(q[:,:2]-E).T).min()>lim:continue
                ok=q[:,2]<-900
                for i in np.where(ok)[0]:X.append((q[i,0],q[i,1],k,i))
            if not X:continue
            X=np.array(X);d=np.hypot(X[:,0]-E[0],X[:,1]-E[1]);o=np.argsort(d);o=o[d[o]>mini][:260:2];B=None
            for i in o:
                T=X[i,:2];k,iq=int(X[i,2]),int(X[i,3]);q=R[k][1];t=q[min(iq+1,len(q)-1),:2]-q[max(iq-1,0),:2];t/=max(np.hypot(*t),1e-9);nn=np.array([-t[1],t[0]]);nn*=np.sign(nn@(T-E)) or 1
                D=np.hypot(*(T-E));w=(T-E)/D
                if w@u<-.15:continue
                a=np.linspace(0,1,max(8,int(D/8)))[:,None];f=min(D*1.1,260.);v=nn*.6+w*.4;v/=np.hypot(*v)
                P=(2*a**3-3*a**2+1)*E+(a**3-2*a**2+a)*u*f+(-2*a**3+3*a**2)*T+(a**3-a**2)*v*f
                y=alt(P)
                if y.min()<1. or KM.query(P)[0].min()<14.5:continue
                l=np.hypot(*np.diff(P,axis=0).T);pe=(np.abs(np.diff(y))/np.maximum(l,.1));r_=ray(P)
                if r_<26 or len(P)>14 and AU.query(P[10:])[0].min()<DEMI+7 and dist==0:continue
                c=l.sum()+max(0,pe.max()-.07)*4000+(200 if r_<45 else 0)
                if B is None or c<B[0]:B=(c,P,k,iq)
            if B:break
        else:B=None
        if not B:return None
        c,P,k,iq=B;r,q=R[k]
        if 0<iq<len(q)-1:R[k]=[r,q[:iq+1]];R.append([r.copy(),q[iq:].copy()])
        P[-1]=q[iq,:2] if iq<len(q) else P[-1]
        R.append([np.array([0,0,4.6,6.2,2,0,0,0],'f4'),np.c_[P,np.full(len(P),-999.)]]);BR.append({'an':an,'l':np.round(P,1).tolist()});return P
    for q in J:q['ech']=[0,0]
    km=0
    # un bout se pose sur un terrain presque plat : l'autoroute y descend sans marche ni tunnel
    def doux(Z,m=.05):
        y=alt(Z);return len(Z)<4 or max(abs(y[k+3]-y[k])/36 for k in range(len(y)-3))<m and abs(y[-1]-y[0])/(12*len(y))<m*.8
    PT=[np.array(q['p']).reshape(-1,2) for q in J]
    for i,q in enumerate(J):
        for b in(0,1):
            nom=q['n']+' '+q['de' if b==0 else 'a'];L=None
            if q['suite'][b]:
                if b==1:continue                 # le meme noeud est traite par le troncon suivant
                L=None;c0=0
                # l'echangeur glisse le long de l'autoroute jusqu'a l'endroit commode
                T=np.vstack([PT[i-1],PT[i][1:]]);c0=len(PT[i-1])-1
                for de,m_ in [(d,.06) for d in sorted(range(-160,161,8),key=abs)]+[(d,.1) for d in sorted(range(-240,241,8),key=abs)]:
                    c=c0+de
                    if c<60 or c>len(T)-60:continue
                    u=T[c+3]-T[c-3];u/=np.hypot(*u);nn=np.array([-u[1],u[0]])
                    if KM.query(T[c-10:c+11])[0].min()<24 or alt(T[c-10:c+11]).min()<1.2 or not doux(T[c-14:c+15],m_):continue
                    for sg in(1,-1):
                        E=T[c]+nn*sg*(DEMI+17)
                        if KM.query(E)[0]<20:continue
                        L=lier(E,nn*sg,min(q['an'],J[i-1]['an']),nom,30,0)
                        if L is not None:break
                    if L is not None:break
                if L is None:non.append(nom);continue
                PT[i-1]=T[:c+1];PT[i]=T[c:];q['ech'][0]=sg;J[i-1]['ech'][1]=sg
            else:
                # un bout mal place se raccourcit jusqu'a pouvoir rejoindre une route
                for m_,net,maxi in((.05,1,210),(.07,1,460),(.10,0,460)):
                    for ote in range(0,maxi,6):
                        Z=PT[i][::-1] if b==0 else PT[i];Z=Z[:len(Z)-ote]
                        if len(Z)<120:break
                        if not doux(Z[-26:],m_) or net and KV.query(Z[-17:])[0].min()<17:continue
                        u=Z[-1]-Z[-4];u/=np.hypot(*u);L=lier(Z[-1],u,q['an'],nom,70,0)
                        if L is not None:PT[i]=Z[::-1] if b==0 else Z;break
                    if L is not None:break
                if L is None:non.append(nom);continue
            km+=np.hypot(*np.diff(L,axis=0).T).sum()/1000
    for q,P in zip(J,PT):q['p']=np.round(P,1).ravel().tolist()
    a=0;A=[];B=[]
    for i,(r,q) in enumerate(R):r[0]=a;r[1]=len(q);r[7]=i;a+=len(q);A.append(r);B.append(q)
    np.array(A,'<f4').tofile(S+'/routes.bin');np.vstack(B).astype('<f4').tofile(S+'/points.bin')
    json.dump(BR,open(O+'/bretelles.json','w'));json.dump(J,open(O+'/autoroutes_plan.json','w'),ensure_ascii=False)
    print('autoroutes : bouts relies',len(BR),'km',round(km,1),'; sans route',non,'; routes',len(ro),'puis',len(R))
else:
    J=json.load(open(O+'/autoroutes_plan.json'));A=[]
    for r in ro:
        q=pt[int(r[0]):int(r[0]+r[1])]
        if len(q)<2 or r[5]>1.5:continue
        z=np.where(q[:,2]<-900,alt(q[:,:2]),q[:,2]);A.append(np.c_[q[:-1,:2],z[:-1],q[1:,:2],z[1:]])
    A=np.vstack(A);KA=KD((A[:,:2]+A[:,3:5])/2);LA=np.hypot(*(A[:,3:5]-A[:,:2]).T).max()/2+9;ll=np.hypot(*(A[:,3:5]-A[:,:2]).T);nk=np.maximum(1,(ll/6).astype(int));ix=np.repeat(np.arange(len(A)),nk);tt=(np.arange(len(ix))-np.repeat(np.r_[0,np.cumsum(nk)[:-1]],nk)+.5)/nk[ix];LP=A[ix,:3]+(A[ix,3:6]-A[ix,:3])*tt[:,None];KL=KD(LP[:,:2])
    # d'un seul tenant : les troncons d'une meme autoroute ont un seul profil
    G=[];i=0
    while i<len(J):
        k=[i]
        while J[k[-1]]['suite'][1]:k.append(k[-1]+1)
        G.append(k);i=k[-1]+1
    AV=[];tot=np.zeros(5);pire=[]
    PAS=.6;N=170
    for K in G:
        P=np.vstack([np.array(J[k]['p']).reshape(-1,2)[(0 if k==K[0] else 1):] for k in K]);n=len(P);no=[0]
        for k in K:no.append(no[-1]+len(J[k]['p'])//2-1)
        t=bord(P);h0=alt(P);hm=np.max([alt(P+t*u) for u in(-DEMI,-5,0,5,DEMI)],0);bas=np.min([alt(P+t*u) for u in(-DEMI,0,DEMI)],0)
        rue=[[] for _ in range(n)]
        for i in range(n-1):
            a,b=P[i],P[i+1];d=b-a
            for q in KA.query_ball_point((a+b)/2,LA):
                s_=A[q];e=s_[3:5]-s_[:2];de=d[0]*e[1]-d[1]*e[0]
                if abs(de)<1e-6:continue
                w=s_[:2]-a;x=(w[0]*e[1]-w[1]*e[0])/de;v=(w[0]*d[1]-w[1]*d[0])/de
                if -.05<=x<=1.05 and -.02<=v<=1.02:
                    y=s_[2]+(s_[5]-s_[2])*v
                    if i<6 or i>n-8:continue            # au bout, c'est la route qui prend la suite
                    for z in(i-1,i,i+1,i+2):
                        if 0<=z<n:rue[z].append(y)
            if 8<=i<=n-10:            # une rue qui longe l'autoroute compte aussi : jamais deux chaussees l'une dans l'autre
                for q in KL.query_ball_point(a,DEMI+4.5):rue[i].append(LP[q,2])
            for F in AV:
                d2=np.hypot(*(F[:,[0,2]]-a).T)
                if d2.min()<24:
                    y=F[int(d2.argmin()),1]
                    for z in range(max(0,i-1),min(n,i+3)):rue[z].append(y+.8)
        c0=gaussian_filter1d(hm,22,mode='nearest');base=np.round(c0/PAS).astype(int)-N//2;lev=np.arange(N);g=np.full(N,1e9);g[np.clip(round((h0[0]+.4)/PAS)-base[0],0,N-1)]=0;D=np.zeros((n,N),'i1');pro=np.zeros(n,bool)
        for b in no:pro[max(0,b-10):b+11]=True
        for i in range(n):
            y=(base[i]+lev)*PAS;e=y-hm[i]
            if hm[i]<.8:c=np.where(y>5.2,6.,np.where(e<-10,20.,400.))
            else:c=np.where(e<-9,24.,np.where(e<-6.6,20+(-6.6-e)*4,np.where(e<.1,2.2-e*2.4,np.where(e<3.5,e*.8,3+(e-3.5)*.45))))
            for r in rue[i]:c=c+np.where((y<r+6.2)&(y>r-9.2),260.,0)
            if pro[i]:c=c+np.abs(e-.5)*9
            if i:
                dec=base[i]-base[i-1];M=[]
                for q_ in(0,-1,1):
                    k=lev+dec+q_;ok=(k>=0)&(k<N);M.append(np.where(ok,g[np.clip(k,0,N-1)],1e9)+(0 if q_==0 else .25))
                M=np.array(M);b_=M.argmin(0);g=M[b_,lev]+c;D[i]=np.array([0,-1,1])[b_]
        k=int(np.clip(round((h0[-1]+.4)/PAS)-base[-1],0,N-1));k=min(range(N),key=lambda x:g[x]+abs(x-k)*3);y=np.zeros(n)
        for i in range(n-1,-1,-1):
            y[i]=(base[i]+k)*PAS
            if i:k=k+base[i]-base[i-1]+D[i][k]
        y=gaussian_filter1d(y,2.6,mode='nearest');e=y-hm;y=np.where((e<.35)&(e>-1.2),hm+.35,y);y=gaussian_filter1d(y,1.2,mode='nearest')
        # le dernier pas descend au niveau de la route qui prend la suite : pas de marche
        he=np.max([alt(P+t*u) for u in(-4.6,0,4.6)],0)
        for j in range(8):
            for z in(j,n-1-j):y[z]=y[z]*smooth(j/8)+(he[z]+.06)*(1-smooth(j/8))
        lieu=[tuple(P[i].round().astype(int)) for i in range(n) for r in rue[i][:1] if r-8.<y[i]<r+5.3][:2];gi=int(np.abs(np.diff(y)).argmax())
        gene=sum(1 for i in range(n) for r in rue[i][:1] if r-8.<y[i]<r+5.3)
        e=y-hm;tot+=[n*12,(e<-7.5).sum()*12,((e<-1)&(e>=-7.5)).sum()*12,(e>5).sum()*12,gene];pe=np.abs(np.diff(y)).max()/12
        if gene:pire.append((gene,J[K[0]]['n']))
        AV.append(np.c_[P[:,0],y,P[:,1]])
        for z,k in enumerate(K):
            a,b=no[z],no[z+1]+1;J[k]['p']=np.round(np.c_[P[a:b,0],y[a:b],P[a:b,1]]*10).astype(int).ravel().tolist()
        print('autoroute',J[K[0]]['n'],'km',round(n*.012,1),'tunnel',int((e<-7.5).sum()*12),'m, tranchee',int(((e<-1)&(e>=-7.5)).sum()*12),'viaduc',int((e>5).sum()*12),'pente',round(pe*100,1),'% ; points trop pres d une rue',gene,lieu,'pire pente au point',gi,'sur',n)
    json.dump(J,open(O+'/autoroutes.json','w'),ensure_ascii=False,separators=(',',':'))
    print('CONTROLE autoroutes : km',round(tot[0]/1000),', tunnel',int(tot[1]),'m, tranchee',int(tot[2]),'m, viaduc',int(tot[3]),'m, trop pres d une rue',int(tot[4]),sorted(pire)[::-1][:4])
