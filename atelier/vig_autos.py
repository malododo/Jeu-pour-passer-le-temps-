# vig_autos.py dossier vig : petites images des autos redessinees (le dossier contient sim.json et vehicules.mp4 apres autos_neuves.py)
import sys,json,re,zlib,cv2,numpy as np
D,V=sys.argv[1:3];sys.argv_=sys.argv[3:];sys.argv=['x','donnees/tout',V];import vig_neufs as v,autos_neuves as a
S=json.load(open(D+'/sim.json'));F=open(D+'/vehicules.mp4','rb').read();FN=open(D+'/neufs.mp4','rb').read()
T=dict(vis='#2f6a48',panhard='#a8412f',typeh='#8d979c',estafette='#3f8a7a',latil='#2f5f9a',p201='#5d6f8a',rosalie='#7a3f3a',p402='#5f7f8c',juva='#8a9a86',cv2='#aab0ae',taxiag='#a8412f',limou='#2f5a4a',ctypea='#c9b27a',p203='#b9c4bb',r4cv='#e9dcb8',dyna='#8fb0c4',aronde='#d9b8a0',fregate='#5f6f7c',p403='#c9b48c',dauphine='#c8493c',ds='#3f7f86',dsbreak='#8d9aa4',ami6='#9cc0c4',p404='#e6dcc4',r4='#8fae7a',simca1000='#d98a3c',floride='#7fb3cf',r16='#c7b27c',p504='#6f8fae',r12='#e0a63c',gs='#8a5a3c',sm='#7a3a3c',cx='#a9a293',bagheera='#e2603a',p104='#d84c34',bx='#e8e2d2',espace='#7f97ad',clio='#c23a34',xantia='#2f6a6a',scenic='#7d2f4c',kangoo='#e6b73c',smart='#e8c43c',p206='#4f79b8',suv='#3c5f48',zoe='#8fb8d6',berlinee='#c0c6cc')
def modele(k,q=0):
    k=k if k[:2]!='a_' or k[2:4]!='b_' else k[2:];e=S['formes'][k][q];n,m=e[3],e[4];mb=len(e)>11 and e[11]==2;d=zlib.decompress((FN if len(e)>11 else F)[e[0]:e[0]+e[1]]);st=36 if mb else 20;P=np.frombuffer(d,'<f4',n*3).reshape(-1,3).astype(float);c=np.frombuffer(d,'u1',n*(st-16),n*16).reshape(n,-1)[:,:4].astype(float);t=v.hx(T.get(k[2:],'#d8a23a'));al=c[:,3:]/255;return P,c[:,:3]*(1-al)+c[:,:3]/255*t*al,np.frombuffer(d,'<u2',m,n*st).reshape(-1,3).astype(int)
v.modele=modele
for k in(sys.argv_ or [*a.MOD,*a.CAM,*a.OUV]):cv2.imwrite(f'{V}/a_{k}.jpg',v.dessin('a_'+k,False,288,192,1.16 if k not in a.CAM else 1.0,hc=.80 if k in a.OUV else .95 if k in a.MOD else 1.35),[1,88]);cv2.imwrite(f'{V}/x_a_{k}.jpg',v.dessin('a_'+k,False,480,128,.50,hc=.95 if k not in a.CAM else 1.35),[1,88])
print(len(sys.argv_ or [*a.MOD,*a.CAM,*a.OUV]),'images')

if 0 if sys.argv_ else 1:
    for k in('b_cam1','b_cam2','b_cam3'):cv2.imwrite(f'{V}/{k}.jpg',v.dessin(k,False,288,192,1.0,hc=1.35),[1,88]);cv2.imwrite(f'{V}/x_{k}.jpg',v.dessin(k,False,480,128,.5,hc=1.35),[1,88])
    for k in a.BUS:h=a.BUS[k]['H']*.46;z=min(1.05,11.6/(a.BUS[k]['x1']-a.BUS[k]['x0'])*.92);cv2.imwrite(f'{V}/b_{k}.jpg',v.dessin('b_'+k,False,288,192,z,hc=h),[1,88]);cv2.imwrite(f'{V}/x_b_{k}.jpg',v.dessin('b_'+k,False,480,128,.5,hc=h),[1,88])
