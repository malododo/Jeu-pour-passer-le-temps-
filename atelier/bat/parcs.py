# parcs.py : squares et jardins de toutes les villes, ronds, dessines comme ceux de Nice. parc(region, rayon, graine, niv)
import numpy as np,sys
sys.path.insert(0,__file__.rsplit('/',1)[0]);from pieces import *;import mobilier as mo,lieux_nice as ln
HE=(.47,.68,.32,0);SA=(.93,.84,.66,0);BD=(.93,.88,.78,0)
def disque(m,x,y,z,r,co,n=24):A=np.arange(n)*2*np.pi/n;m.add([(x,y,z)]+[(x+r*np.cos(a),y,z+r*np.sin(a)) for a in A],(0,1,0),co,[[0,i+1,(i+1)%n+1] for i in range(n)])
def parc(reg,r,g,niv=0):
    """un square rond : muret bas, pelouse, allees, un centre (bassin, kiosque, statue, manege ou grand massif), bancs, jeux et arbres"""
    FIN[0]=niv<1;rng=np.random.default_rng(g);m=M();n=40 if niv<1 else 20;m.tour(0,0,[(r,-2.2),(r,.16),(r-.05,.24),(r-.32,.24),(r-.36,.12)],BD,n);disque(m,0,.12,0,r-.3,HE,n)
    k=int(rng.integers(5));rc={0:min(3.2,r*.24),1:4.6,2:2.6,3:4.9,4:2.6}[k]
    if r<13 and k in(1,3):k=0;rc=min(3.2,r*.24)
    ra=rc+2.4;na=int(rng.integers(3,6));a0=rng.random()*6;An=a0+np.arange(na)*2*np.pi/na;disque(m,0,.15,0,ra,SA,24)
    for a in An:      # les allees, droites et larges
        u=np.array([np.cos(a),np.sin(a)]);v=np.array([-u[1],u[0]])*1.15;p=lambda d,s:(u[0]*d+v[0]*s,.155,u[1]*d+v[1]*s);m.quad(p(ra-.4,-1),p(r-.2,-1),p(r-.2,1),p(ra-.4,1),SA,(0,1,0))
    if r>15:          # l'allee qui fait le tour
        R0=(ra+r)*.52;A=np.linspace(0,2*np.pi,(36 if niv<1 else 18)+1)
        for a,b in zip(A[:-1],A[1:]):q=lambda t,d:(np.cos(t)*d,.15,np.sin(t)*d);m.quad(q(a,R0-.9),q(b,R0-.9),q(b,R0+.9),q(a,R0+.9),SA,(0,1,0))
    if k==0:mo.bassin(m,0,.12,0,rc)
    elif k==1:ln.coller(m,ln.kiosque()[0],0,.12,0,rng.random()*6)
    elif k==2:ln.dalle(m,1.5,1.5,.35);galet(m,-.8,.8,0,2.3,-.8,.8,BD,.3);ln.heros(m,0,2.3,0,2.5,[(.31,.50,.44,0),(.90,.86,.76,0)][rng.integers(2)],bool(rng.integers(2)))
    elif k==3:mo.manege(m,0,.12,0,4.0)
    else:mo.massif(m,0,.12,0,2.6,int(rng.integers(4)));mo.arbre(m,0,.1,0,1.25,rng,0,niv)
    ang=lambda a:min(abs((a-b+np.pi)%(2*np.pi)-np.pi) for b in An)
    if niv<1:
        for i in range(na):
            a=An[i]+np.pi/na;q=ra-.5;mo.banc(m,q*np.cos(a),.14,q*np.sin(a),float(np.arctan2(-np.cos(a),-np.sin(a))));a=An[i]+.42*np.pi/na*2;mo.lampadaire(m,(ra+.4)*np.cos(a),.12,(ra+.4)*np.sin(a),a,niv)
        if r>14:
            a=An[0]+np.pi/na;d=min((ra+r)*.5+(2.2 if r>15 else 0),r-4.4);mo.toboggan(m,d*np.cos(a-.16),.12,d*np.sin(a-.16),a);mo.balancoire(m,d*np.cos(a+.22),.12,d*np.sin(a+.22),a)
        for t in np.arange(0,2*np.pi,2.25/(r-.9)):       # la haie du tour, ouverte aux allees
            if ang(t)*(r-.9)>2.3:mo.haie(m,(r-.9)*np.cos(t),.1,(r-.9)*np.sin(t),float(-t+np.pi/2),2.1,.7)
    L=[];T={'nor':[0,0,0,1],'alp':[1,0,1,0],'pro':[1,2,0,3],'azu':[3,2,0,1],'rho':[0,0,2,1]}.get(reg,[0,0,0,3])
    for _ in range(300):
        a=rng.random()*2*np.pi;d=ra+1.2+(r-2.6-ra)*np.sqrt(rng.random());x,z=d*np.cos(a),d*np.sin(a)
        if ang(a)*d<2.0 or (r>15 and abs(d-R0)<1.7) or any((x-p)**2+(z-q)**2<e for p,q,e in L):continue
        if r>14 and abs((a-An[0]-np.pi/na+np.pi)%(2*np.pi)-np.pi)<.42 and d>(ra+r)*.42:continue
        if len(L)<r*.75:
            t=T[len(L)%4];(mo.palmier(m,x,.1,z,.85,rng,niv) if reg=='azu' and len(L)%3==0 else mo.arbre(m,x,.1,z,.75+.35*rng.random(),rng,t,niv));L.append((x,z,17))
        elif len(L)<r*1.25:mo.massif(m,x,.10,z,1.15,len(L));L.append((x,z,7))
        else:break
    return m.fin()
if __name__=='__main__':
    sys.path.insert(0,'/tmp');import r3,cv2;L=[]
    for i,(reg,r) in enumerate((('nor',12),('idf',16),('cen',20),('pro',14),('alp',16),('azu',20))):
        P,N,C,I=parc(reg,r,i*5+3);c=len(parc(reg,r,i*5+3,1)[3]);im=r3.rendu(P,C[:,:3]*255,I,.5,.6,700,520,N=N);cv2.putText(im,f'{reg} {r} {len(I)}/{c}',(8,18),0,.5,(0,0,0),1);L.append(im)
    cv2.imwrite(sys.argv[1],np.vstack([np.hstack(L[:3]),np.hstack(L[3:])]),[1,90])
