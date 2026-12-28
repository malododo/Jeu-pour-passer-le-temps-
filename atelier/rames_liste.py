# les trams, les metros et les RER, un par un. X : demi-longueur, W : largeur, H : hauteur du toit
M2=((.25,1.25),(.75,1.25));M3=((.17,1.3),(.5,1.3),(.83,1.3));M4=((.14,1.3),(.38,1.3),(.62,1.3),(.86,1.3))
# ---- le metro
r('mbois',15.1,2.42,3.42,1900,n=2,c1='#8a5230',c2='#a9683c',ct='#d8cdb4',cv='#d9b26a',v=(1.95,2.85),ceint=1.80,filet=1,portes=((.25,1.05),(.75,1.05)),cp='#7a4426',pas=1.15,imposte=1,tripl=1,un=1,nez=(.18,.25,0),rt=.40,toit='vent',jeu=.6,gir=0)
r('met1',21.2,2.50,3.45,1908,n=3,c1='#2f6a45',c2='#f1e8cf',liv=[('#2f6a45','#f1e8cf'),('#b8402f','#f1e2c4'),('#2f6a45','#f1e8cf')],ct='#c9c4b6',cv='#2f6a45',v=(1.92,2.88),ceint=1.78,filet=1,portes=M3,cp='#2f6a45',pas=1.1,imposte=1,tripl=1,un=1,nez=(.20,.28,0),rt=.42,jeu=.6,v1=dict(cp='#a83a2c',cv='#a83a2c'))
r('nordsud',21.2,2.50,3.45,1910,n=3,c1='#3f6f9c',c2='#dfe6e6',liv=[('#3f6f9c','#dfe6e6'),('#e0b53c','#f4ead0'),('#3f6f9c','#dfe6e6')],ct='#b9bcb8',cv='#c9a24a',v=(1.92,2.88),ceint=1.78,filet=1,portes=M3,cp='#345f88',pas=1.1,imposte=1,tripl=1,un=1,nez=(.20,.28,0),rt=.42,jeu=.6,panto=0,hp=4.75)
def _tracteur(m,nx):
    q=dict(X=13.4,W=2.34,H=3.35,an=1931)
    for x0,x1,s in((.3,13.2,1),(-13.2,-.3,-1)):
        m.boite(x0,x1,.78,1.02,-1.12,1.12,FER,.05 if nx else 0);[bogie(m,x0+(x1-x0)*f,.43,nx) for f in(.18,.82)];xc=x1-1.9 if s>0 else x0+1.9;c=Caisse(xc-1.55,xc+1.55,1.14,(.22,.3,0),(.22,.3,0),5 if nx else 2,(1.8,3.3));J_=h_('#e2b23a')
        c.anneau(m,[(0,1.0),(0,2.95)],J_);c.anneau(m,[(-.35*(1-np.cos(t)),2.95+.36*np.sin(t)) for t in np.linspace(0,pi/2,5 if nx else 2)],h_('#c9b487'));c.dessus(m,-.35,3.31,h_('#c9b487'));[feuille(m,c,sx,a,b,2.0,2.8,VIT,.03,3) for sx in(-1,1) for a,b in((-.95,-.1),(.1,.95))];[vitre(m,xc-.95,xc-.1,2.0,2.8,1.14,VIT,z,.02,.1,nx) or vitre(m,xc+.1,xc+.95,1.12,2.85,1.14,sb(J_,.85),z,.02,.08,nx) or vitre(m,xc+.25,xc+.80,2.0,2.7,1.14,VIT,z,.03,.08,nx) for z in(-1,1)]
        if nx:[feuille(m,c,sx,-1.0+i*.36,-1.0+i*.36+.18,1.15,1.40,NOI,.03,2) for sx in(-1,1) for i in range(6)]
        a,b=(x0+.3,xc-1.9) if s>0 else (xc+1.9,x1-.3);m.boite(a,b,1.02,1.95,-1.05,1.05,sb(J_,.92) if 0 else FER,.08);n=5 if nx else 2
        if s>0:[m.barre((a+.4,2.1+.20*(i//3),-.8+.55*(i%3)+.2*(i//3)),(b-.4,2.1+.20*(i//3),-.8+.55*(i%3)+.2*(i//3)),.13,ACI,7 if nx else 3) for i in range(6)]
        else:[m.boite(a+.5+i*1.5,a+1.7+i*1.5,1.95,2.75,-.75,.75,(BOI,h_('#4f6a7c'),h_('#8a4a34'))[i%3],.08) for i in range(int((b-a-1)/1.5))]
        for sx,xe in((1,x1),(-1,x0)):[(lambda g:(g.tour(0,0,[(.15,0),(.15,.06),(.11,.08),(0,.09)],PHA if sx>0 else ROUG,10 if nx else 6),(lambda p:m.add(np.c_[sx*p[0][:,1]+xe,p[0][:,0]+1.2 if 0 else p[0][:,0]+.92,p[0][:,2]+z],np.c_[sx*p[1][:,1],p[1][:,0],p[1][:,2]],p[2],p[3]))(g.fin())))(M()) for z in(-.8,.8)];m.barre((xe-.2*sx,.8,0),(xe+.18*sx,.8,0),.10,SOM,7 if nx else 3)
    m.barre((-.5,.8,0),(.5,.8,0),.09,SOM,6)
R['meteor']=_tracteur
r('zsceaux',21.0,2.86,3.90,1937,n=2,c1='#3a6a52',c2='#3a6a52',ct='#b9bcb6',cv='#e9dfc4',v=(2.05,3.05),ceint=1.86,filet='#e9dfc4',portes=M3,cp='#335e48',pas=1.45,nez=(.55,.9,.10),zl=.80,rt=.52,jeu=.6,panto=1,hp=5.15,y0=1.0,r=.46,emp=1.1,yf=1.42)
r('ma51',18.3,2.44,3.45,1952,n=3,c1='#3f7a9c',c2='#d8e4e2',ct='#c3c7c4',cv='#3f7a9c',v=(1.90,2.85),ceint=1.76,filet='#f4f0e2',portes=M3,cp='#366c8a',pas=1.2,nez=(.55,.85,.08),zl=.80,rt=.46,jeu=.45,jac=1,bog=(.15,.85))
r('mp55',22.4,2.44,3.45,1956,n=3,c1='#5fa39a',c2='#e6eee4',ct='#c6cac4',cv='#4f8f86',v=(1.86,2.86),ceint=1.72,filet='#4f8f86',portes=M4,cp='#4f8f86',pas=1.2,nez=(.40,.6,.06),rt=.44,jeu=.55,pneu=1,r=.50)
r('met2',23.3,2.44,3.45,1963,n=3,c1='#3c6fae',c2='#dbe6ee',liv=[('#3c6fae','#dbe6ee'),('#3c6fae','#f0e6c0'),('#3c6fae','#dbe6ee')],ct='#c6cac8',cv='#3c6fae',v=(1.86,2.86),ceint=1.72,portes=M4,cp='#345f96',pas=1.2,nez=(.40,.6,.10),rt=.44,jeu=.55,pneu=1,r=.50)
r('mf67',23.5,2.44,3.45,1967,n=3,c1='#3a62a4',c2='#eef0ea',ct='#c9ccc8',cv='#c9ccc8',v=(1.86,2.86),ceint=1.62,portes=M4,cp='#3a62a4',pas=1.25,nez=(.34,.45,.08),rt=.40,jeu=.55)
r('ms61',30.8,2.88,4.05,1967,n=3,c1='#2f5a94',c2='#dfe6ea',ct='#b9bdbd',cv='#2f5a94',v=(2.05,3.10),ceint=1.86,portes=M4,cp='#2a4f82',pas=1.45,nez=(.50,.65,.12),rt=.52,jeu=.65,panto=1,hp=5.15,y0=1.0,r=.46,emp=1.15)
r('mp73',23.3,2.44,3.45,1974,n=3,c1='#dfe4e2',c2='#f2f3ee',ct='#bfc4c2',cv='#3f7a66',bande=(1.40,1.62,'#3f8a72'),v=(1.86,2.86),ceint=1.62,portes=M4,cp='#4f8fb0',pas=1.25,nez=(.40,.55,.14),rt=.42,jeu=.55,pneu=1,r=.50)
r('crem',8.8,2.66,3.50,1974,n=2,c1='#e07a34',c2='#f6efe0',ct='#d6d2c6',cv='#c9682a',v=(1.80,2.80),ceint=1.62,portes=M2,cp='#c9682a',pas=1.2,nez=(.45,.6,.14),rt=.42,jeu=.45,panto=0,hp=4.80,emp=.75)
r('mpm76',25.1,2.66,3.45,1977,n=3,c1='#e8e6dc',c2='#f4f3ec',ct='#e07a34',cv='#e07a34',bande=(1.36,1.66,'#e07a34'),v=(1.84,2.84),ceint=1.70,noir=1,portes=M3,cp='#e07a34',pas=1.5,nez=(.60,.7,.26),rt=.42,jeu=.55,pneu=1,r=.50)
r('met3',24.1,2.50,3.45,1978,n=3,c1='#2f5fae',c2='#f3f4f0',ct='#c9cdcc',cv='#2f5fae',v=(1.82,2.86),ceint=1.50,portes=M4,cp='#2f5fae',pas=1.3,nez=(.75,.75,.34),rt=.46,jeu=.55,gp=1)
r('mpl75',25.6,2.88,3.45,1978,n=3,c1='#e0702c',c2='#e0702c',ct='#d8d4c8',cv='#f4ead6',v=(1.80,2.80),ceint=1.62,noir=1,portes=M3,cp='#c95f22',pas=1.6,nez=(.50,.65,.18),rt=.42,jeu=.55,pneu=1,r=.50)
r('val',13.2,2.14,3.25,1983,n=2,c1='#f2f2ec',c2='#f2f2ec',ct='#d9dbd8',cv='#c43c30',bande=(1.30,1.52,'#c43c30'),v=(1.70,2.66),ceint=1.60,noir=1,portes=M3,cp='#e6e6e0',pas=1.4,nez=(.60,.65,.30),pb=(1.55,2.66),rt=.38,jeu=.45,pneu=1,r=.48,gp=1)
r('mi79',40.1,2.88,4.10,1980,n=4,c1='#2f5a9c',c2='#f1f2ee',ct='#c1c5c6',cv='#2f5a9c',bande=(1.56,1.70,'#c43c30'),v=(2.05,3.10),ceint=1.76,portes=M4,cp='#2f5a9c',pas=1.5,nez=(.95,.85,.45),pb=(2.05,3.0),rt=.52,jeu=.65,panto=(1,2),hp=5.15,y0=1.0,r=.46,emp=1.15,ligne=1.45)
r('mpl85',18.5,2.74,3.45,1991,n=2,c1='#f1f1ec',c2='#f1f1ec',ct='#d6d8d4',cv='#e07a34',bande=(1.28,1.50,'#e07a34'),v=(1.70,2.82),ceint=1.60,noir=1,portes=M4,cp='#e07a34',pas=1.6,nez=(.90,.9,.42),pb=(1.45,2.86),rt=.44,jeu=.5,pneu=1,r=.50,gp=1)
r('mf88',23.9,2.44,3.45,1993,n=3,c1='#f1f3ee',c2='#f1f3ee',ct='#c4c8c6',cv='#3f9f86',bande=(1.24,1.46,'#4fb096'),v=(1.72,2.86),ceint=1.56,noir=1,portes=M3,cp='#4fb096',pas=1.4,nez=(.70,.75,.32),pb=(1.62,2.80),rt=.44,jeu=.5,gp=1)
r('mi2n',33.8,2.96,4.62,1997,n=3,c1='#2f5a9c',c2='#f3f3ef',ct='#c9cccb',cv='#2f5a9c',bande=(2.32,2.46,'#c43c30'),v=(1.20,2.10),ceint=1.02 if 0 else 1.10,noir=1,portes=M3,cp='#c43c30',pas=1.6,nez=(1.0,.9,.50),pb=(2.35,3.45),yf=1.62,yg=3.60,y0=.72,rt=.46,jeu=.65,panto=1,hp=5.65,r=.46,emp=1.15,ligne=2.20,yp=1.05,etage=(2.72,3.72))
r('met4',30.8,2.44,3.45,1998,n=4,c1='#f1f3ee',c2='#f1f3ee',ct='#c6cac8',cv='#4fb096',bande=(1.22,1.46,'#4fb096'),v=(1.72,2.86),ceint=1.56,noir=1,portes=M3,cp='#4fb096',pas=1.4,nez=(.85,.8,.40),pb=(1.50,2.86),rt=.44,jeu=.5,pneu=1,r=.50,gp=1)
r('mf01',31.6,2.44,3.45,2008,n=4,c1='#f4f5f1',c2='#f4f5f1',ct='#4fb096',cv='#4fb096',bande=(1.16,1.40,'#4fb096'),v=(1.66,2.88),ceint=1.50,noir=1,portes=M3,cp='#f4f5f1',pas=1.5,nez=(.85,.85,.36),pb=(1.46,2.88),rt=.44,jeu=.5,gp=1,toit='clim')
r('mi09',42.1,2.96,4.66,2011,n=4,c1='#f3f4f1',c2='#f3f4f1',ct='#3a78b8',cv='#3a78b8',bande=(2.30,2.50,'#3a78b8'),v=(1.18,2.10),ceint=1.10,noir=1,portes=M3,cp='#3a78b8',pas=1.6,nez=(1.35,1.1,.72),pb=(2.30,3.55),yf=1.62,yg=3.66,y0=.72,rt=.48,jeu=.65,panto=(1,2),hp=5.65,r=.46,emp=1.15,ligne=2.18,yp=1.05,etage=(2.76,3.76))
r('mp14',38.5,2.44,3.45,2020,n=5,c1='#f4f6f3',c2='#f4f6f3',ct='#3fa58e',cv='#3fa58e',bande=(1.14,1.36,'#3fa58e'),v=(1.60,2.88),ceint=1.46,noir=1,portes=M3,cp='#3fa58e',pas=1.6,nez=(1.0,.9,.42),pb=(1.40,2.92),rt=.44,jeu=.5,pneu=1,r=.50,gp=1,toit='clim')
r('rerng',47.9,3.0,4.40,2023,n=5,c1='#3f8fd0',c2='#f4f6f6',ct='#e6eaea',cv='#3f8fd0',v=(1.55,2.75),ceint=1.36,noir=1,portes=M2,cp='#2f6fb0',pas=1.8,nez=(1.9,1.25,.95),pb=(1.95,3.20),yf=1.40,yg=3.36,y0=.80,rt=.70,jeu=.6,panto=(1,3),hp=5.35,r=.46,emp=1.15,ligne=1.28,gp=1,toit='clim',v1=dict(v=(1.30,2.15),etage=(2.62,3.40)),v3=dict(v=(1.30,2.15),etage=(2.62,3.40)))
r('gpe',35.8,2.80,3.72,2025,n=4,c1='#f4f5f3',c2='#f4f5f3',ct='#3a4f94',cv='#3a4f94',bande=(1.22,1.44,'#4fa0c8'),v=(1.66,2.96),ceint=1.52,noir=1,portes=M3,cp='#4fa0c8',pas=1.7,nez=(1.3,1.05,.60),pb=(1.55,3.02),yg=3.10,rt=.50,jeu=.5,panto=(1,2),hp=4.85,gp=1,toit='clim')
# ---- le tram
r('mekarski',5.0,2.10,2.98,1879,c1='#6e3f2a',c2='#e9dcb8',ct='#d6cbb0',cv='#c9a24a',v=(1.45,2.28),ceint=1.30,filet=1,portes=((.13,.75),(.87,.75)),cp='#6e3f2a',pas=.95,imposte=1,tripl=1,un=1,nez=(.40,.6,0),rt=.42,y0=.55,bog=(.5,),emp=1.15,r=.40,chasse=1,gir=0,ligne=1.02,plus=lambda m,nx,q:nx and [m.barre((x,.50,s*.92),(x+1.1,.50,s*.92),.17,LAI,9) for x in(-3.6,2.4) for s in(-1,1)])
r('tnl1',5.1,2.10,3.20,1900,c1='L',c2='#f3ead0',ct='#d9d0b8',cv='#8a5a34',v=(1.42,2.32),ceint=1.26,filet='#2f4f7a',portes=((.11,.80),(.89,.80)),cp='#8a5a34',pas=1.0,imposte=1,tripl=1,un=1,nez=(.45,.7,0),rt=.42,y0=.55,bog=(.5,),emp=1.0,r=.42,chasse=1,yg=2.52,toit='lant',perche=5.1,ligne=.78)
r('tmars',4.9,2.10,3.20,1905,c1='#2f6f9c',c2='#f2ead2',ct='#d6d0bc',cv='#8a5a34',v=(1.42,2.32),ceint=1.26,filet=1,portes=((.11,.80),(.89,.80)),cp='#2f6f9c',pas=1.0,imposte=1,tripl=1,un=1,nez=(.40,.6,0),rt=.42,y0=.55,bog=(.5,),emp=1.0,r=.42,chasse=1,yg=2.52,perche=5.3)
r('tram2',6.7,2.12,3.20,1910,c1='#a83a2c',c2='#f1e6c8',ct='#cfc8b6',cv='#8a5a34',v=(1.46,2.34),ceint=1.30,filet=1,portes=((.09,.85),(.91,.85)),cp='#a83a2c',pas=1.05,imposte=1,tripl=1,un=1,nez=(.45,.7,0),rt=.40,y0=.60,bog=(.24,.76),emp=.75,r=.38,chasse=1,yg=2.54,toit='lant',panto=0,hp=4.62)
r('mongy',7.2,2.26,3.30,1950,c1='#c23f34',c2='#f4ecd8',ct='#c23f34',cv='#d8cba8',v=(1.46,2.40),ceint=1.30,filet='#f4ecd8',portes=((.13,1.0),(.5,1.1),(.87,1.0)),cp='#a8342a',pas=1.15,nez=(.75,.95,.18),zl=.78,rt=.46,y0=.55,bog=(.22,.78),emp=.80,r=.36,chasse=1,yg=2.60,panto=0,hp=4.72)
r('pcc',7.1,2.10,3.15,1958,c1='#3f8a5c',c2='#f3ecd6',ct='#3f8a5c',cv='#d8cba8',v=(1.42,2.30),ceint=1.26,filet='#c23f34',portes=((.10,1.1),(.55,1.1)),cp='#377a50',pas=1.0,nez=(.95,.95,.30),zl=.74,rt=.50,y0=.50,bog=(.24,.76),emp=.80,r=.34,chasse=1,yg=2.50,perche=5.3,un=1)
r('tfs',14.6,2.30,3.30,1985,n=3,prop=(5,1.6,5),c1='#e4e6e4',c2='#f3f4f1',ct='#b9bebe',cv='#3f86b8',bande=(.80,1.02,'#3f86b8'),v=(1.25,2.45),ceint=1.10,noir=1,portes=((.30,1.3),(.72,1.3)),cp='#3f86b8',pas=1.5,nez=(.60,.7,.34),pb=(1.20,2.55),yg=2.68,rt=.34,y0=.40,yp=.42,jeu=.35,bog=(.22,.85),emp=.85,r=.33,chasse=1,yf=.86,gp=1,toit='clim',panto=0,hp=4.72,v1=dict(portes=(),bog=(.5,),panto=None))
r('eurotram',16.6,2.40,3.20,1994,n=5,prop=(3.2,4,3.2,4,3.2),c1='#4f9f86',c2='#e6ece6',ct='#4f9f86',cv='#4f9f86',v=(.95,2.55),ceint=.86,noir=1,portes=((.5,1.5),),cp='#4f9f86',pas=1.9,nez=(1.25,1.0,.80),pb=(1.0,2.62),rt=.34,y0=.32,yp=.34,jeu=.35,bog=(.5,),emp=.85,r=.31,chasse=1,yf=.66,gir=0,gp=1,nac=1,toit='clim',panto=2,hp=4.72,v0=dict(portes=()),v2=dict(portes=()),v4=dict(portes=()),v1=dict(portes=((.27,1.4),(.73,1.4))),v3=dict(portes=((.27,1.4),(.73,1.4))))
r('tram3',16.1,2.40,3.25,2000,n=5,prop=(3.4,4,2.6,4,3.4),c1='#c8443a',c2='#f4f4ef',ct='#d3d6d4',cv='#c8443a',v=(1.10,2.52),ceint=.98,noir=1,portes=((.5,1.4),),cp='#c8443a',pas=1.7,nez=(1.0,.95,.58),pb=(1.08,2.60),rt=.36,y0=.34,yp=.36,jeu=.35,bog=(.5,),emp=.85,r=.31,chasse=1,yf=.74,yg=2.68,gp=1,nac=1,toit='clim',panto=2,hp=4.80,v0=dict(portes=((.24,.85),)),v2=dict(portes=()),v4=dict(portes=((.76,.85),)),v1=dict(portes=((.27,1.3),(.73,1.3))),v3=dict(portes=((.27,1.3),(.73,1.3))))
r('translohr',12.6,2.22,3.05,2006,n=3,c1='#6a4a94',c2='#f3f2f0',ct='#6a4a94',cv='#6a4a94',v=(1.02,2.42),ceint=.90,noir=1,portes=((.3,1.3),(.72,1.3)),cp='#6a4a94',pas=1.6,nez=(1.15,.95,.62),pb=(1.0,2.46),rt=.36,y0=.32,yp=.34,jeu=.35,bog=(.09,.91),emp=.30,r=.33,chasse=1,yf=.70,yg=2.52,gp=1,toit='clim',panto=1,hp=4.42,jac=1)
def cheval(m,x,z,co,nx,ph=0.,cr=(.16,.12,.10,0),y=0.):
    """un cheval de trait : corps rond, encolure, criniere, queue, balzanes"""
    if not nx:
        g=M();loft(g,[(x-.85,.22,.95+y,1.55+y,.8),(x+.55,.26,.95+y,1.62+y,.8)],co,1);loft(g,[(x+.45,.12,1.35+y,1.75+y,.8),(x+1.0,.10,1.85+y,2.2+y,.8)],co,1);loft(g,[(x+.85,.10,1.9+y,2.2+y,.8),(x+1.4,.07,1.7+y,1.95+y,.8)],co,1);[g.barre((x+a,1.1+y,s*.17),(x+a,.02+y,s*.17),.07,co,3) for a in(-.65,.45) for s in(-1,1)];P,N,C,I=g.fin();m.add(P+[0,0,z],N,C,I);return
    g=M();loft(g,[(x-1.02,.10,1.18,1.46,.9),(x-.92,.25,1.0,1.60,.9),(x-.60,.31,.92,1.66,.95),(x-.1,.30,.90,1.58,.95),(x+.35,.30,.92,1.62,.95),(x+.62,.24,1.02,1.62,.95),(x+.74,.12,1.15,1.5,.9)],co,4)
    A=np.array([[x+.45,1.38,.24,.30],[x+.66,1.66,.17,.25],[x+.86,1.92,.13,.20],[x+1.00,2.12,.11,.15]])      # encolure
    n=9;T=np.linspace(0,2*pi,n+1);d=np.array([.62,.78]);G=[[(px-d[1]*b*np.sin(t)*1.,py+d[0]*b*np.sin(t),a*np.cos(t)) for t in T] for px,py,a,b in A];G=np.array(G);nn=np.cross(np.gradient(G,axis=0),np.gradient(G,axis=1));o=((G-A[:,None,[0,1,0]]*[1,1,0])*nn).sum();nappe(g,G if o>0 else G[::-1],co,False)
    loft(g,[(x+.86,.08,2.0,2.22,.9),(x+.96,.125,1.94,2.28,.9),(x+1.14,.115,1.88,2.20,.9),(x+1.34,.085,1.80,2.03,.9),(x+1.46,.085,1.76,1.95,.9),(x+1.50,.05,1.79,1.91,.9)],co,3);[g.barre((x+.95,2.22,s*.07),(x+.93,2.40,s*.09),.035,co,5) for s in(-1,1)];[mo.boule(g,x+1.13,2.08,s*.108,.022,.045,NOIR,6) for s in(-1,1)]
    loft(g,[(x+1.46,.075,1.77,1.93,.9),(x+1.52,.05,1.80,1.90,.9)],sb(co,.62),3);P=[(x+.30,1.66),(x+.55,1.90),(x+.76,2.12),(x+.92,2.30),(x+1.04,2.27)];[g.barre((*a,0),(*b,0),.06,cr,6) for a,b in zip(P[:-1],P[1:])];P=[(x-1.0,1.42),(x-1.16,1.28),(x-1.20,.95),(x-1.16,.62)];[g.barre((*a,0),(*b,0),.075-.012*i,cr,6) for i,(a,b) in enumerate(zip(P[:-1],P[1:]))]
    for i,(a,s) in enumerate(((-.70,1),(-.70,-1),(.48,1),(.48,-1))):
        b=.20*np.sin(ph+(i%2)*pi+(i//2)*1.6);h=max(0,b)*.35;g.barre((x+a,1.15,s*.17),(x+a+b*.45-(.06 if i<2 else 0),.60+h,s*.17),.085 if i>1 else .10,co,7);mo.boule(g,x+a,.98,s*.17,.13 if i<2 else .11,.34,co,9);mo.boule(g,x+a+b*.45-(.06 if i<2 else 0),.53+h,s*.17,.072,.15,co,8);g.barre((x+a+b*.45-(.06 if i<2 else 0),.60+h,s*.17),(x+a+b,.16+h,s*.17),.052,co,6);g.tour(x+a+b,s*.17,[(.07,.08+h),(.075,.22+h),(.055,.30+h)],BLC,7);g.tour(x+a+b,s*.17,[(.095,.0+h),(.08,.09+h),(0,.10+h)],NOIR,7)
    g.barre((x+.52,1.1,.0),(x+.52,1.1,0.01),.01,co,3);T=np.linspace(0,2*pi,13);[g.barre((x+.60+.10*np.sin(a),1.36+.34*np.sin(a),.30*np.cos(a)),(x+.60+.10*np.sin(b),1.36+.34*np.sin(b),.30*np.cos(b)),.045,(.42,.24,.16,0),5) for a,b in zip(T[:-1],T[1:])];[g.barre((x+.60,1.25,s*.31),(x-1.25,1.10,s*.31),.025,(.36,.22,.16,0),5) for s in(-1,1)]
    P,N,C,I=g.fin();m.add(P+[0,y,z],N,C,I)
def _plateforme(m,nx,x0,x1,w,y,co,h=.95,fer=1):
    """une plate-forme ouverte et son garde-corps ventru"""
    m.boite(*sorted((x0,x1)),y-.10,y+.02,-w,w,BOI,.03 if nx else 0);xe=x1;s=np.sign(x1-x0);A=np.linspace(-pi/2,pi/2,11 if nx else 5);P=[(xe-s*.28+s*.28*np.cos(a),w*np.sin(a)) for a in A]
    for e in(1,-1):m.add([(px,yy,z) for px,z in P for yy in(y,y+h)],[(s*np.cos(a)*e,0,np.sin(a)*e) for a in A for _ in(0,1)],co if e>0 else sb(BOI,.8),[t for i in range(len(A)-1) for t in((2*i,2*i+1,2*i+3),(2*i,2*i+3,2*i+2))])
    nx and [m.barre((a[0],y+h,a[1]),(b[0],y+h,b[1]),.035,LAI,6) for a,b in zip(P[:-1],P[1:])]
def _tramouvert(m,nx,X,xc,w,H,c1,c2,ct,y0=.55,imp=0,g=1.,cv='#c9a24a',v=(1.35,2.15)):
    """une caisse entre deux plates-formes sous un toit qui deborde ; imp : l'imperiale"""
    q=dict(X=X,W=2*w,H=H,an=1880,c1=c1,c2=c2,ct=ct,cv=cv,v=v,ceint=v[0]-.13,filet=1,portes=(),pas=.92,imposte=1,y0=y0,toit='rien',bog=(.5,),emp=g,r=.40,jeu=.1,rt=.10,cr=.5);c=Caisse(-xc,xc,w,None,None,1,(1,3));L=q['ceint']
    c.anneau(m,[(-.14,y0),(-.06,y0+.35),(0,L)] if nx else [(0,y0),(0,L)],h_(c1) if c1!='L' else PEINT);c.anneau(m,[(0,L),(0,H)],h_(c2));c.anneau(m,[(.012,L-.17),(.012,L-.09)],PEINT);nx and c.anneau(m,[(0,L-.03),(.022,L-.02),(.022,L+.02),(0,L+.03)],LAI)
    k=max(2,round((2*xc-.3)/q['pas']));l=(2*xc-.3)/k
    for s in(-1,1):
        for j in range(k):a=-xc+.15+j*l+.07;b=a+l-.14;nx and vitre(m,a-.045,b+.045,v[0]-.045,v[1]+.045,w,h_(cv),s,.010,.12);vitre(m,a,b,*v,w,VIT,s,.022,.10,nx)
        for sx in(-1,1):X_=sx*xc;P=[(X_+sx*.02,y0+.05,-.36),(X_+sx*.02,y0+.05,.36),(X_+sx*.02,H-.25,.36),(X_+sx*.02,H-.25,-.36)];s>0 and (m.add(P,(sx,0,0),sb(BRU,1.2),[[0,1,2],[0,2,3]]),m.add([(p[0]+sx*.01,a,b) for p,a,b in zip(P,(L,L,H-.4,H-.4),(-.26,.26,.26,-.26))],(sx,0,0),VIT,[[0,1,2],[0,2,3]]))
    [_plateforme(m,nx,sx*xc,sx*X,w*.96,y0+.05,h_(c1) if c1!='L' else PEINT) for sx in(-1,1)]
    from bateaux_neufs import anneau,dessus
    A=plan(-X-.05,X+.05,w+.10,.5,.5,None,5 if nx else 2);T=TOI if ct is None else h_(ct);anneau(m,A,[(-.05,H-.02),(.04,H),(.04,H+.07),(-.16,H+.13)] if nx else [(0,H),(0,H+.1)],T);dessus(m,A,H+.13 if nx else H+.1,BOI if imp else T,-.16 if nx else 0)
    if nx:[m.barre((sx*(X-.14),y0+.95,s*w*.80),(sx*(X-.14),H,s*w*.80),.035,LAI,6) for sx in(-1,1) for s in(-1,1)]
    bogie(m,0,.40,nx,g,0,sb(FER,.8));return c
def _tramch(m,nx):
    P=M();_tramouvert(P,nx,3.05,1.85,1.02,2.62,'#a8372a','#f1e2bd','#d9cda8');p,N,C,I=P.fin();m.add(p+[-1.70,0,0],N,C,I);[cheval(m,3.05,z,c,nx,ph) for z,c,ph in((.48,(.52,.32,.20,0),.6),(-.48,(.74,.72,.68,0),2.2))]
    m.barre((1.4,.62,0),(4.0,.92,0),.045,BOI,6);m.barre((1.5,.70,-.75),(1.5,.70,.75),.04,BOI,5);gens(m,nx,[(.75,.62,.12),(-4.35,.62,-.3)]);nx and [m.barre((.95,1.5,.12+s*.1),(3.65,2.0,s*.42),.014,BRU,3) for s in(-1,1)]
R['tramch']=_tramch
def _tram1(m,nx):
    X=4.75;_tramouvert(m,nx,X,3.1,1.08,2.72,'#a8372a','#f2e6c6','#d9cda8',imp=1,g=.95);y=2.86
    if nx:
        for x in np.arange(-3.4,3.5,1.05):m.boite(x-.2,x+.2,y+.36,y+.45,-.62,.62,BOI,.03);m.boite(x-.24,x-.18,y+.45,y+.88,-.62,.62,BOI,.02);[m.boite(x-.15,x+.12,y,y+.36,z-.03,z+.03,BRU,0) for z in(-.5,.5)]
        gens(m,nx,[(-2.9,y,.3),(-1.9,y,-.35),(-.8,y,.25),(.2,y,-.3),(1.3,y,.4),(2.4,y,-.2),(4.25,.62,.0),(-4.2,.62,.4)])
        from bateaux_neufs import rambarde;q=plan(-X+.1,X-.1,1.06,.4,.4,None,3);q=[(a[0],y,a[1]) for a in q];rambarde(m,q+q[:1],.92,LAI,.8)
        for s in(-1,1):P=[(-X+.35+.30*i,.62+.28*i) for i in range(8)];[m.boite(sx*(X-.35-.17*i)-.10,sx*(X-.35-.17*i)+.10,.70+.27*i,.74+.27*i,*sorted((s*.62*sx,s*1.02*sx)),BRU,0) for i in range(8) for sx in((1,) if s>0 else ())]
    from bateaux_neufs import anneau,dessus
    m.boite(-X+.2,X-.2,y+.02,y+.52,-1.09,-1.05,PEINT,0);m.boite(-X+.2,X-.2,y+.02,y+.52,1.05,1.09,PEINT,0);A=plan(-X+.1,X-.1,1.10,.45,.45,None,5 if nx else 2);anneau(m,A,[(-.05,4.80),(.05,4.82),(.05,4.88),(-.25,4.98)] if nx else [(0,4.8),(0,4.95)],TOI);dessus(m,A,4.98 if nx else 4.95,TOI,-.25 if nx else 0);[m.barre((x,y,s*1.02),(x,4.85,s*1.02),.04,LAI,6 if nx else 3) for x in(-X+.4,-1.5,1.5,X-.4) for s in(-1,1)]
R['tram1']=_tram1
def _balad(m,nx):
    X=4.7;w=1.12;y0=.62;from bateaux_neufs import anneau,dessus
    m.boite(-X,X,y0-.12,y0,-w,w,BOI,.04 if nx else 0);bogie(m,0,.40,nx,1.0);[m.boite(-X+.5,X-.5,.36,.44,*sorted((s*w,s*(w+.24))),BOI,.03 if nx else 0) for s in(-1,1)]
    for x in np.arange(-3.6,3.7,.9 if nx else 1.8):m.boite(x-.2,x+.2,y0+.38,y0+.47,-w+.06,w-.06,BOI,.03 if nx else 0);m.boite(x-.03,x+.03,y0,y0+.95,-w+.04,w-.04,PEINT,.02 if nx else 0)
    [_plateforme(m,nx,sx*(X-1.0),sx*X,w*.96,y0,h_('#f1e8cc')) for sx in(-1,1)];n=13;A=plan(-X-.15,X+.15,w+.14,.4,.4,None,5 if nx else 2);anneau(m,A,[(0,2.72),(.04,2.76),(.0,2.86),(-.30,2.98)] if nx else [(0,2.75),(0,2.95)],h_('#f1e8cc'));dessus(m,A,2.98 if nx else 2.95,h_('#f1e8cc'),-.30 if nx else 0)
    for x in np.arange(-4.05,4.2,.9 if nx else 2.7):[m.barre((x,y0,s*(w-.03)),(x,2.78,s*(w-.03)),.036,LAI,6 if nx else 3) for s in(-1,1)]
    if nx:
        E=np.linspace(-X-.1,X+.1,24);[m.add([(a,2.78,s*(w+.15)),(b,2.78,s*(w+.15)),(b,2.56,s*(w+.17)),((a+b)/2,2.47,s*(w+.17)),(a,2.56,s*(w+.17))],(0,0,e*s),(PEINT if i%2 else BLC),[[0,1,2],[0,2,3],[0,3,4]]) for i,(a,b) in enumerate(zip(E[:-1],E[1:])) for s in(-1,1) for e in(1,-1)]
        gens(m,nx,[(-3.25+.9*i,y0,(-.7,.5,-.2,.8,-.6,.3,.0)[i]) for i in range(7)]+[(4.3,y0,.1)]);[(lambda g:(g.tour(0,0,[(.16,0),(.17,.07),(.12,.10),(0,.11)],PHA if sx>0 else ROUG,12),(lambda p:m.add(np.c_[sx*(p[0][:,1]+X+.0),p[0][:,0]+1.1,p[0][:,2]],np.c_[sx*p[1][:,1],p[1][:,0],p[1][:,2]],p[2],p[3]))(g.fin())))(M()) for sx in(-1,1)]
R['balad']=_balad
def _tramvap(m,nx):
    from bateaux_neufs import anneau,dessus
    P=M();q=dict(X=4.35,W=2.1,H=2.98,an=1880,c1='#a8372a',c2='#f1e4c2',ct='#d6caa6',cv='#c9a24a',v=(1.45,2.28),ceint=1.30,filet=1,portes=((.10,.75),(.90,.75)),cp='#a8372a',pas=.95,imposte=1,tripl=1,nez=(.20,.3,0),rt=.42,y0=.60,bog=(.2,.8),emp=.0 if 0 else .55,r=.36,gir=0,toit='vent',ligne=1.02);rame(P,nx,q);p,N,C,I=P.fin();m.add(p+[-2.40,0,0],N,C,I)
    c=Caisse(2.45,6.65,1.05,(.35,.5,0),(.2,.3,0),6 if nx else 2,(1,3));V_=h_('#2f4a3c')      # la petite machine carenee
    c.anneau(m,[(-.05,.22),(0,.30),(0,1.35)],V_);c.anneau(m,[(.02,1.33),(.02,1.40)],LAI);[c.anneau(m,[(0,a),(0,b)],V_) for a,b in((1.40,1.5),(2.35,2.62))];A=[2.95,3.75,4.6,5.45,6.15]
    [m.barre((x,1.4,s*1.02),(x,2.5,s*1.02),.05,V_,6 if nx else 3) for x in A for s in(-1,1)];[feuille(m,c,sx,a,b,1.52,2.32,VIT,.0,3) for sx in(-1,1) for a,b in((-.88,-.10),(.10,.88))];[vitre(m,x+.08,x+.74,1.52,2.32,1.05,VIT,s,-.01,.08,nx) for x in A[:-1] for s in(-1,1)]
    B=plan(2.30,6.85,1.16,.5,.4,None,5 if nx else 2);anneau(m,B,[(-.05,2.60),(.03,2.64),(.03,2.72),(-.25,2.84)] if nx else [(0,2.6),(0,2.8)],NOI);dessus(m,B,2.84 if nx else 2.8,NOI,-.25 if nx else 0)
    m.tour(5.75,0,[(.15,2.78),(.14,3.42),(.24,3.50),(.23,3.60),(.12,3.64),(0,3.62)],NOI,14 if nx else 6);nx and m.tour(5.75,0,[(.245,3.50),(.25,3.55),(.24,3.585)],LAI,14);mo.boule(m,4.7,2.80,0,.28,.42,LAI,12 if nx else 6);nx and (m.barre((3.7,2.8,.3),(3.7,3.10,.3),.05,LAI,7),mo.boule(m,3.7,3.05,.3,.08,.16,LAI,7))
    [roue(m,x,.42,.42,.80,s,jante=ROU,etr=True,fin=nx) for x in(3.55,4.55,5.55) for s in(-1,1)];[(lambda g:(g.tour(0,0,[(.15,0),(.16,.06),(.11,.09),(0,.10)],PHA,12 if nx else 6),(lambda p:m.add(np.c_[p[0][:,1]+6.64,p[0][:,0]+1.05,p[0][:,2]+z],np.c_[p[1][:,1],p[1][:,0],p[1][:,2]],p[2],p[3]))(g.fin())))(M()) for z in(-.62,.62)];nx and gens(m,nx,[(3.15,.75,.2)]);m.barre((1.95,.62,0),(2.5,.62,0),.08,NOI,6)
R['tramvap']=_tramvap
