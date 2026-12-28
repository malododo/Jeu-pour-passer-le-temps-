# fiche d'une rame : motrice en grand, rame de profil, avant
import sys,cv2,numpy as np;sys.path.insert(0,'/tmp');import r3
from PIL import Image,ImageDraw,ImageFont
o,m,r,nom,st,L=sys.argv[1:7];G='/usr/share/fonts/truetype/google-fonts/ofl/firasans/FiraSans-';b,g_=G+'Bold.ttf',G+'Regular.ttf'
bg=(150,196,143);F=np.array([222,240,247],'u1');fond=lambda x:np.where(np.abs(x.astype(int)-bg).sum(-1,keepdims=True)<14,F,x)
P,C,I=r3.charge(m);Q=r3.charge(r);W=1560;im=np.full((110+560+330+430+60,W,3),F,'u1')
im[110:670,30:1530]=fond(r3.rendu(P,C,I,.62,.22,1500,560));im[690:960,30:1530]=fond(r3.rendu(*Q,0.0,.01,1500,270,.02));im[1010:1440,20:780]=fond(r3.rendu(*Q,.95,.22,760,430,.04));im[1010:1440,770:1270]=fond(r3.rendu(P,C,I,1.38,.12,500,430,.06))
p=Image.fromarray(im[:,:,::-1].copy());d=ImageDraw.Draw(p);d.rectangle((0,0,W,96),fill=(32,58,50));d.text((36,18),nom,font=ImageFont.truetype(b,44),fill=(247,240,222));w=d.textlength(nom,font=ImageFont.truetype(b,44));d.text((36+w+28,34),st,font=ImageFont.truetype(g_,28),fill=(204,214,204))
for k,t in enumerate(L.split('|')):d.text((1290,1060+k*44),t,font=ImageFont.truetype(b if k==0 else g_,27),fill=(32,42,36))
p.save(o,quality=90)
