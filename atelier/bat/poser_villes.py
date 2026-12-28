# poser_villes.py source sortie : pose les vrais lieux de Paris, Marseille et Lyon le long de leurs rues, au plus pres de leur vraie place. A lancer apres poser_nice.py, avant france.py
import numpy as np,json,sys,cv2,os
from multiprocessing import get_context
D=__file__.rsplit('/',1)[0];sys.path.insert(0,D);import importlib;lv=importlib.import_module(sys.argv[3] if len(sys.argv)>3 else 'lieux_villes');BOURG=len(sys.argv)>3      # troisieme mot : un autre carnet de lieux (lieux_bourgs)
from cuisson import range_s as range_,leger
from remplir import rect
S,O=sys.argv[1:3]
# ou chercher : est et sud du centre de la ville, en metres
OU={'gare_lyon':(672,224),'gare_nord':(448,-653),'hdv_paris':(243,-56),'conciergerie':(-55,-60),'ste_chapelle':(60,60),'vendome':(19,-429),'bastille':(597,75),'st_jacques':(187,-131),'porte_denis':(336,-448),'st_sulpice':(-224,93),'st_germain':(-261,-19),'val_grace':(56,597),'orsay':(-261,-187),'institut':(-187,-56),'cabaret':(0,-858),'bazar':(149,-616),'bourse_paris':(224,-373),'cirque':(616,-187),'vosges':(578,-37),'opera_bastille':(709,131),'arche':(-1100,-1150),'bibliotheque':(896,522),
'st_charles':(-144,-509),'longchamp':(469,-496),'reformes':(235,-391),'porte_aix':(-235,-457),'charite':(-430,-130),'bourse_marseille':(52,-313),'radieuse':(574,470),'pharo':(52,470),'savonnerie':(-652,-340),
'fourviere':(-550,-13),'tour_metal':(-588,-77),'opera_lyon':(13,-358),'hotel_dieu':(154,51),'brotteaux':(563,-460),'perrache':(-13,512),'colonnes24':(-281,51),'crayon':(665,0),'bourse_lyon':(51,-128),'hdv_lyon':(-25,-294),'antique':(-524,102),'halle_lyon':(460,563),'cavalier':(0,205),'fontaine_lyon':(-38,-333)}
FIXE={'fourviere':(13928,13204,np.pi/2),'antique':(13864,13204,np.pi/2)}      # sur le plateau, au milieu de la boucle : la rue ne va pas jusqu'au parvis
if BOURG:OU=lv.OU;FIXE={}
def loin(k):
    lv.FIN[0]=False;P,N,C,I=lv.LIEUX[k]()[0].fin();C=C.copy();C[C[:,3]>.5]=(.97,.92,.80,0);C[:,3]=0;return P,N,C,I
def cuit(k):
    lv.FIN[0]=True;g,a0,a1=lv.LIEUX[k]();P,N,C,I=g if isinstance(g,tuple) else g.fin();C=C.copy();C[C[:,3]>.5]=(.97,.92,.80,0);C[:,3]=0;return k,a0,a1,[P[:,0].min(),P[:,0].max(),P[:,2].min(),P[:,2].max()],[range_(P,N,C,I),range_(*(leger((P,N,C,I)) if not BOURG else loin(k)))]
if __name__=='__main__':
    with get_context('fork').Pool(int(os.environ.get('COEURS',os.cpu_count()))) as p_:R=p_.map(cuit,list(lv.LIEUX),chunksize=1)
    J=json.load(open(O+'/modeles.json'));s=json.load(open(O+'/sim.json'));t=J['tab'];leg=J['leger'];mn=np.fromfile(O+'/monuments.bin','<f4').reshape(-1,17);p=np.fromfile(O+'/pres.bin','<f4').reshape(-1,20);V={v[0]:v for v in s['villes']}
    ro=np.fromfile(S+'/routes.bin','<f4').reshape(-1,8);pt=np.fromfile(S+'/points.bin','<f4').reshape(-1,3);H=(np.fromfile(S+'/relief.bin','<i2').reshape(1761,2561)*.02).astype('f4');F=open(O+'/immeubles.mp4','ab');off=F.tell();NM=[];PLC=[];ou={k:v for v,l in lv.VILLES.items() for k in l};DIM={r[0]:r[3] for r in R};ID={};ote=np.zeros(len(p),bool);poses={}
    for k,a0,a1,_,o in R:
        i=ID[k]=len(t)
        for z,q in o:F.write(z);t.append([off,len(z),*q,'immeubles.mp4']);off+=len(z)
        leg.extend([0]*(len(t)-len(leg)));leg[i]=i+1
        if a0 or a1:J.setdefault('ans',{})[str(i)]=[a0,a1]
    if not BOURG:J['ans'][str(ID['opera_lyon'])]=[1831,1993]
    RL=H.copy()
    def aplatir(x,z,a,w,l):      # une terrasse plate sous chaque lieu, raccordee en douceur
        r=int((np.hypot(w,l)/2+45)//12.5)+1;i0,j0=int(x//12.5),int(z//12.5);ii,jj=np.meshgrid(np.arange(i0-r,i0+r+1),np.arange(j0-r,j0+r+1));dx,dz=(ii+.0)*12.5-x,(jj+.0)*12.5-z;u=np.abs(dx*np.cos(a)-dz*np.sin(a))-w/2;v_=np.abs(dx*np.sin(a)+dz*np.cos(a))-l/2;d=np.hypot(np.maximum(u,0),np.maximum(v_,0));k_=np.clip((36-d)/24,0,1);k_=k_*k_*(3-2*k_);y=float(cv2.remap(H,np.array([[x/12.5]],'f4'),np.array([[z/12.5]],'f4'),1)[0,0]);h_=RL[jj,ii];k_=k_*(h_>1.0);RL[jj,ii]=h_*(1-k_)+y*k_
    for ville,noms in lv.VILLES.items():
        v=V[ville];x0,z0,Rv=v[1],v[2],v[4]*1.35;W=int(2*Rv);ox,oz=x0-Rv,z0-Rv;px=lambda P:np.round((np.asarray(P,'f8')-[ox,oz])*16).astype('i4');dur=np.zeros((W,W),'u1');RU=[]
        for r in ro:
            q=pt[int(r[0]):int(r[0]+r[1])]
            if len(q)<2 or q[:,0].min()>x0+Rv or q[:,0].max()<x0-Rv or q[:,1].min()>z0+Rv or q[:,1].max()<z0-Rv:continue
            cv2.polylines(dur,[px(q[:,:2])],0,1,int(np.ceil(2*r[3]+.4)),8,4)
            if 1<=r[4]<=3 and r[5]<.5 and (q[:,2]<-900).mean()>.9:RU.append((r[3],q[:,:2].astype('f8')))
        for m in mn:
            if abs(m[13]-x0)<Rv+90 and abs(m[15]-z0)<Rv+90:
                b=t[int(m[0])][5:];cv2.fillPoly(dur,[px([(m[13]+m[1]*u+m[9]*w,m[15]+m[3]*u+m[11]*w) for u,w in((b[0]-1,b[2]-1),(b[3]+1,b[2]-1),(b[3]+1,b[5]+1),(b[0]-1,b[5]+1))])],1,8,4)
        X,Z=np.meshgrid(ox+np.arange(W)+.5,oz+np.arange(W)+.5);hh=cv2.remap(H,(X/12.5).astype('f4'),(Z/12.5).astype('f4'),1);dur[hh<1.2]=1
        C=[]
        for hw,q in RU:       # toutes les places possibles : tous les 5 m, des deux cotes de chaque rue
            d=np.diff(q,axis=0);l=np.hypot(*d.T);cu=np.r_[0,np.cumsum(l)]
            for u in np.arange(3,cu[-1]-2,5.):
                i=min(len(l)-1,int(np.searchsorted(cu,u))-1);T=d[i]/max(1e-6,l[i]);c=q[i]+T*(u-cu[i])
                for sg in(1,-1):n=np.array([-T[1],T[0]])*sg;C.append((*c,*n,hw))
        C=np.array(C);A=np.where((p[:,6]>1.5)&(np.abs(p[:,1]-x0)<Rv+40)&(np.abs(p[:,2]-z0)<Rv+40))[0]
        for k in sorted(noms,key=lambda k:(k not in FIXE,-np.ptp(DIM[k][:2])*np.ptp(DIM[k][2:]))):
            if k not in OU:continue
            b=DIM[k];w,l=b[1]-b[0],b[3]-b[2];ec,ok=1.0,None
            for ec in(() if k in FIXE else (1.0,.88,.78)):
                ww,ll=w*ec,l*ec;P=C[:,:2]+C[:,2:4]*(C[:,4:5]+1.6+ll/2);D_=np.hypot(P[:,0]-x0-OU[k][0],P[:,1]-z0-OU[k][1]);best=(1e9,)
                for i in np.argsort(D_)[:6000]:
                    if D_[i]>min(best[0],620):break
                    c=P[i];a=float(np.arctan2(-C[i,2],-C[i,3]));q=px(rect(*c,a,ww,ll,.4));x_,y_=q.min(0)//16-1;x1,y1=q.max(0)//16+2
                    if x_<0 or y_<0 or x1>=W or y1>=W:continue
                    m=np.zeros((y1-y_,x1-x_),'u1');cv2.fillPoly(m,[q-[x_*16,y_*16]],1,8,4)
                    if (dur[y_:y1,x_:x1]&m).any():continue
                    dh=np.ptp(hh[y_:y1,x_:x1][m>0])
                    if dh>(9 if k in('fourviere','antique','tour_metal') else 3.4):continue
                    sc=D_[i]+dh*25
                    if sc<best[0]:best=(sc,c,a,m,(x_,y_,x1,y1))
                if best[0]<(260 if ec>.8 else 1e8):break
            if k in FIXE:
                *c,a=FIXE[k];c=np.array(c);ec=1.0;q=px(rect(*c,a,w,l,.4));x_,y_=q.min(0)//16-1;x1,y1=q.max(0)//16+2;m=np.zeros((y1-y_,x1-x_),'u1');cv2.fillPoly(m,[q-[x_*16,y_*16]],1,8,4);best=(0,c,a,m,(x_,y_,x1,y1))
                if (dur[y_:y1,x_:x1]&m).any():print('ATTENTION',k,'touche une rue')
            if len(best)<2:print('PAS DE PLACE',ville,k);continue
            _,c,a,m,(x_,y_,x1,y1)=best;dur[y_:y1,x_:x1]|=m;co,si=np.cos(a)*ec,np.sin(a)*ec;cx,cz=(b[0]+b[1])/2,(b[2]+b[3])/2;x=c[0]-co*cx-si*cz;z=c[1]+si*cx-co*cz
            aplatir(*c,a,w*ec,l*ec)
            for n in([k,'opera_verriere'] if k=='opera_lyon' else [k]):
                NM.append([ID[n],co,0,-si,0,0,ec,0,0,si,0,co,0,x,0,z,1]);an=J['ans'].get(str(ID[n]),[0,0]);s['marques'].append(['gv_'+n,round(float(x),1),round(float(z),1),round(a,3),0,*an,ville])
            poses[k]=(int(best[0]),ec)
            q=rect(*c,a,w*ec,l*ec,.6)      # les maisons qui etaient la partent
            # une place devant chaque lieu : de l'autre cote de la rue aussi, pour qu'on le voie de loin
            pr=8. if BOURG else 26. if max(w,l)>30 else 20.;fr=np.array([np.sin(a),np.cos(a)]);pc=c+fr*(l*ec/2+(12+pr)/2);pw=max(16.,w*ec*.92);PLC.append([*pc,a,pw,12+pr]);q2=rect(*pc,a,pw,12+pr)
            for i in A:
                e=p[i];h_=rect(e[1],e[2],e[3],e[6],e[7]);
                if cv2.rotatedRectangleIntersection(cv2.minAreaRect(q.astype('f4')),cv2.minAreaRect(h_.astype('f4')))[0] or cv2.rotatedRectangleIntersection(cv2.minAreaRect(q2.astype('f4')),cv2.minAreaRect(h_.astype('f4')))[0]:ote[i]=True
    print('lieux poses',len(poses),'maisons retirees',int(ote.sum()),'loin de leur place :',{k:v for k,v in poses.items() if v[0]>150 or v[1]<1})
    np.round(RL/.02).astype('<i2').tofile(S+'/relief.bin')
    if BOURG and os.path.exists(S+'/places.bin'):PLC=[*np.fromfile(S+'/places.bin','<f4').reshape(-1,5),*PLC]
    np.array(PLC,'<f4').tofile(S+'/places.bin')
    p=p[~ote];c=(p[:,1:3]//64).astype(int);o=np.lexsort((c[:,1],c[:,0]));p=p[o];c=c[o];p.tofile(O+'/pres.bin');u,i,n=np.unique(c,axis=0,return_index=True,return_counts=True);np.c_[u,i,n].astype('<i4').tofile(O+'/pres.idx')
    np.vstack([mn,np.array(NM)]).astype('<f4').tofile(O+'/monuments.bin');json.dump(s,open(O+'/sim.json','w'),ensure_ascii=False,separators=(',',':'));json.dump(J,open(O+'/modeles.json','w'),separators=(',',':'));F.close()
