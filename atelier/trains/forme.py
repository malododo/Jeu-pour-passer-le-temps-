# petit atelier de formes rondes pour les trains : metres reels, x vers l'avant, y vers le haut, z a droite
import numpy as np
def hexa(h):return np.array([int(h[i:i+2],16) for i in(1,3,5)],float)
class M:
    def __init__(s):s.P=[];s.C=[];s.I=[];s.n=0;s.part=[]
    def add(s,P,I,c):
        P=np.asarray(P,float);I=np.asarray(I,int).reshape(-1,3);c=hexa(c) if isinstance(c,str) else np.asarray(c,float)
        s.P.append(P);s.C.append(np.broadcast_to(c,P.shape).copy());s.I.append(I+s.n);s.n+=len(P);return s
    def fin(s):return np.concatenate(s.P),np.concatenate(s.C),np.concatenate(s.I)
    def tri(s):return sum(len(i) for i in s.I)
    # grille de sections : S (n,k,3), chaque section est une boucle
    def peau(s,S,c,bouts=(True,True)):
        S=np.asarray(S,float);n,k=S.shape[:2];i,j=np.meshgrid(np.arange(n-1),np.arange(k),indexing='ij');a=(i*k+j).ravel();b=(i*k+(j+1)%k).ravel();d=((i+1)*k+j).ravel();e=((i+1)*k+(j+1)%k).ravel()
        s.add(S.reshape(-1,3),np.r_[np.c_[a,b,e],np.c_[a,e,d]],c)
        for q,w in((0,bouts[0]),(n-1,bouts[1])):
            if w:s.add(np.r_[S[q],S[q].mean(0)[None]],[(z,(z+1)%k,k) for z in range(k)],w if isinstance(w,str) else c)
        return s
    # solide de revolution : profil [(le long de l'axe, rayon)...]
    def tour(s,o,axe,prof,c,k=24,bouts=(True,True),a0=0.):
        a=np.arange(k)*2*np.pi/k+a0;pr=np.asarray(prof,float);S=np.zeros((len(pr),k,3));u,v={'x':(1,2),'y':(0,2),'z':(0,1)}[axe];w={'x':0,'y':1,'z':2}[axe]
        S[:,:,w]=pr[:,0,None];S[:,:,u]=pr[:,1,None]*np.cos(a);S[:,:,v]=pr[:,1,None]*np.sin(a);return s.peau(S+np.asarray(o,float),c,bouts)
    # boite aux aretes rondes ; ay : seules les aretes verticales, longitudinales... toutes par defaut
    def boite(s,o,t,r,c,q=2):
        o,t=np.asarray(o,float),np.asarray(t,float)/2;r=min(r,t.min()*.98)
        def sec(e,z):# contour rond dans le plan x-y a la profondeur z, retreci de e
            L=[]
            for sx,sy,a0 in((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)):
                for i in range(q+1):
                    a=np.radians(a0+90*i/q);L.append((sx*(t[0]-r)+np.cos(a)*(r-e),sy*(t[1]-r)+np.sin(a)*(r-e),z))
            return L
        S=[]
        for i in range(q+1):a=np.pi/2*i/q;S.append(sec(r*(1-np.sin(a)),-t[2]+r*(1-np.cos(a))))
        for i in range(q+1):a=np.pi/2*i/q;S.append(sec(r*(1-np.cos(a)),t[2]-r*(1-np.sin(a))))
        return s.peau(np.array(S)+o,c)
    # tige ronde le long d'un chemin
    def tige(s,L,r,c,k=7):
        L=np.asarray(L,float);S=[]
        for i in range(len(L)):
            d=L[min(i+1,len(L)-1)]-L[max(i-1,0)];d/=np.linalg.norm(d);u=np.cross(d,[0,1,0] if abs(d[1])<.9 else [1,0,0]);u/=np.linalg.norm(u);v=np.cross(d,u);a=np.arange(k)*2*np.pi/k;S.append(L[i]+r*(np.cos(a)[:,None]*u+np.sin(a)[:,None]*v))
        return s.peau(np.array(S),c)
    # plaque : contour (x,y) epaissi en z
    def plaque(s,Q,z0,z1,c,b=.02):
        Q=np.asarray(Q,float);m=Q.mean(0);n=len(Q);f=1-b*2/np.ptp(Q,axis=0).max();S=[np.c_[(Q-m)*f+m,np.full(n,z0)],np.c_[Q,np.full(n,z0+np.sign(z1-z0)*b)],np.c_[Q,np.full(n,z1-np.sign(z1-z0)*b)],np.c_[(Q-m)*f+m,np.full(n,z1)]];return s.peau(np.array(S),c)
    # roue a rayons : c couleur, face vers +z ou -z
    def roue(s,x,z,R,cote,c,bandage='#b9bec2',rayons=0,contre=0.,ang=0.,lisere=None,k=28):
        y=R;e=.135;zz=z
        s.tour((x,y,zz),'z',[(-e/2*1,R-.10),(-e/2,R),(e/2-.02,R),(e/2,R-.02),(e/2,R-.10)] if cote>0 else [(-e/2,R-.10),(-e/2,R-.02),(-e/2+.02,R),(e/2,R),(e/2,R-.10)],bandage,k,(False,False))
        # boudin
        zb=zz-cote*(e/2);s.tour((x,y,zb),'z',[(-.02,R-.02),(-.012,R+.035),(.012,R+.035),(.02,R-.02)],bandage,k,(False,False))
        fa=zz+cote*e/2
        if rayons:
            s.tour((x,y,zz),'z',[(-.045,R-.17),(-.045,R-.09),(.045,R-.09),(.045,R-.17),(-.045,R-.17)],c,k,(False,False))
            for i in range(rayons):
                a=ang+2*np.pi*i/rayons;d=np.array([np.cos(a),np.sin(a),0]);t=np.array([-d[1],d[0],0]);w0,w1=.052,.035;S=[]
                for rr,w in((R*.13,w0),(R-.15,w1)):S.append([d*rr+t*w+[0,0,.035],d*rr-t*w+[0,0,.035],d*rr-t*w-[0,0,.035],d*rr+t*w-[0,0,.035]])
                s.peau(np.array(S)+[x,y,zz],c,(False,False))
        else:s.tour((x,y,zz),'z',[(-.05,R-.09),(-.02,R*.45),(-.05,R*.3),(.05,R*.3),(.02,R*.45),(.05,R-.09)],c,k,(True,True))
        s.tour((x,y,zz),'z',[(-.09,R*.17),(.09,R*.17),(.115,R*.12)] if cote>0 else [(-.115,R*.12),(-.09,R*.17),(.09,R*.17)],c,14)
        s.tour((x,y,fa+cote*.03),'z',[(-.03,.075),(.03,.06)] if cote>0 else [(-.03,.06),(.03,.075)],'#9aa1a6',10)
        if contre:
            a=np.linspace(ang+np.pi-contre,ang+np.pi+contre,9);Q=np.r_[np.c_[np.cos(a),np.sin(a)]*(R-.11),np.c_[np.cos(a[-2:0:-1]),np.sin(a[-2:0:-1])]*(R-.11)*.62]
            s.plaque(Q+[x,y],zz-cote*.02,zz+cote*.06,c,.015)
        if lisere:s.tour((x,y,zz+cote*.052),'z',[(-.004,R-.155),(.004,R-.155),(.004,R-.135),(-.004,R-.135),(-.004,R-.155)],lisere,k,(False,False))
        return s
