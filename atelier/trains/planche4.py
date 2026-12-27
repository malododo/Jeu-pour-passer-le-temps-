# planche de quatre bus : chacun en trois quarts et de profil, a la meme echelle
import sys,numpy as np;sys.path.insert(0,'/tmp');import r3
from PIL import Image,ImageDraw,ImageFont
o,titre,st=sys.argv[1:4];L=[a.split('|') for a in sys.argv[4:]];G='/usr/share/fonts/truetype/google-fonts/ofl/firasans/FiraSans-';F_=lambda b,t:ImageFont.truetype(G+('Bold' if b else 'Regular')+'.ttf',t)
bg=(150,196,143);F=np.array([222,240,247],'u1');fond=lambda x:np.where(np.abs(x.astype(int)-bg).sum(-1,keepdims=True)<14,F,x)
W=1560;im=np.full((110+4*0+2*800,W,3),F,'u1');T=[]
for k,(f,nom,t1,t2) in enumerate(L):
    x,y=(k%2)*780,110+(k//2)*800;M_=r3.charge(f);im[y+90:y+500,x+15:x+765]=fond(r3.rendu(*M_,.78,.24,750,410,.05));l=int(330*np.ptp(M_[0][:,0])/8.2);im[y+530:y+770,x+15:x+395]=fond(r3.rendu(*M_,2.45,.22,380,240,.06));im[y+530:y+770,x+385:x+765]=fond(r3.rendu(*M_,0,.02,380,240,.06));T.append((x,y,nom,t1,t2))
p=Image.fromarray(im[:,:,::-1].copy());d=ImageDraw.Draw(p);d.rectangle((0,0,W,96),fill=(32,58,50));d.text((36,18),titre,font=F_(1,44),fill=(247,240,222));w=d.textlength(titre,font=F_(1,44));d.text((36+w+28,34),st,font=F_(0,28),fill=(204,214,204))
for x,y,n,a,b in T:d.text((x+36,y+14),n,font=F_(1,34),fill=(32,42,36));d.text((x+36,y+54),a+'  ·  '+b,font=F_(0,26),fill=(70,82,74))
d.line((780,120,780,110+1590),fill=(214,206,182),width=3);d.line((20,910,1540,910),fill=(214,206,182),width=3);p.save(o,quality=90)
