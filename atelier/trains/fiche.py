# fiche.py sortie npz nom sous-titre "ligne|ligne|ligne"
import sys,cv2,numpy as np;sys.path.insert(0,'/tmp');import r3
from PIL import Image,ImageDraw,ImageFont
o,n,nom,st,L=sys.argv[1:6];P,C,I=r3.charge(n);F='/home/claude/godot/jeu/';import glob

G='/usr/share/fonts/truetype/google-fonts/ofl/firasans/FiraSans-';b,g_=G+'Bold.ttf',G+'Regular.ttf'
A=r3.rendu(P,C,I,.62,.22,1500,560);B=r3.rendu(P,C,I,0.0,.01,1500,330,.03);D=r3.rendu(P,C,I,-.8,.2,760,430,.04);E=r3.rendu(P,C,I,1.32,.10,500,430,.06)
bg=(150,196,143)
W=1560;im=np.full((110+560+330+430+60,W,3),(222,240,247),'u1');fond=lambda x:np.where(np.abs(x.astype(int)-bg).sum(-1,keepdims=True)<14,np.array([222,240,247],'u1'),x)
im[110:670,30:1530]=fond(A);im[670:1000,30:1530]=fond(B);im[1010:1440,20:780]=fond(D);im[1010:1440,770:1270]=fond(E)
p=Image.fromarray(im[:,:,::-1].copy());d=ImageDraw.Draw(p);d.rectangle((0,0,W,96),fill=(32,58,50));d.text((36,18),nom,font=ImageFont.truetype(b,44),fill=(247,240,222));w=d.textlength(nom,font=ImageFont.truetype(b,44));d.text((36+w+28,34),st,font=ImageFont.truetype(g_,28),fill=(204,214,204))
for k,t in enumerate(L.split('|')):d.text((1290,1060+k*44),t,font=ImageFont.truetype(b if k==0 else g_,27),fill=(32,42,36))
p.save(o,quality=90)
