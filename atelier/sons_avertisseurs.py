# sons_avertisseurs.py sortie : de vrais avertisseurs. Une attaque, puis un accord tenu qui boucle tant que le doigt reste pose
import numpy as np,wave,sys,json
O=sys.argv[1];R=22050;rg=np.random.default_rng(3)
def corne(f,n,H,vib=0,brume=.0,ph=0):
    x=np.arange(n)/R;d=1+vib*np.sin(2*np.pi*5.2*x);p=2*np.pi*f*np.cumsum(np.full(n,1.)*d)/R;return sum(a*np.sin(k*p+ph*k) for k,a in enumerate(H,1))
LAI=[1,.75,.62,.42,.34,.22,.17,.12,.08,.05];TRO=[1,.95,.85,.7,.52,.4,.3,.2,.14,.1,.07];SIF=[1,.18,.10,.04]
def bruit(n,f0,l):
    f=np.fft.rfftfreq(n,1/R);H=np.exp(-((np.log(np.maximum(f,1)/f0))/l)**2);x=np.fft.irfft(H*np.exp(2j*np.pi*rg.random(len(f))),n);return x/np.abs(x).max()
B={}
def ecrit(k,o,a,b,v=.86):
    o=np.tanh(o/np.abs(o).max()*1.25);o=o/np.abs(o).max()*v
    with wave.open(O+'/'+k+'.wav','wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(R);w.writeframes((o*32767).astype('<i2').tobytes())
    B[k]=[a,b]
def tenu(k,F,att,cle,H,br=0,montee=.03,vib=0):
    # la boucle dure un nombre entier de periodes de chaque note : aucune couture
    n=R;F=[round(f) for f in F];a=int(att*R);N=a+n;x=np.arange(N)/R;o=np.zeros(N)
    for i,f in enumerate(F):e=np.clip((x-cle[i])/montee,0,1);o+=corne(f,N,H,ph=i)*e
    if br:b=bruit(n,1800,.9);b=np.r_[np.tile(b,3)[-a:],b] if a else b;o+=br*b*np.clip(x/.05,0,1)*np.abs(o).max()*.5
    ecrit(k,o,a,N)
tenu('h_tgv',[370,466,660],.55,[.0,.0,.22],LAI,.05)          # grave puis aigu ensemble, comme sur les rames
tenu('h_loco',[370,440],.30,[0,.02],TRO,.06)                 # trompe des locomotives electriques et diesel
tenu('h_autorail',[311,392],.30,[0,.03],TRO,.05)
tenu('h_vapeur',[523,622,784],.55,[0,.03,.05],SIF,.55,.12)   # sifflet a trois voix, plein de vapeur
tenu('h_bus',[330,415],.18,[0,.0],TRO,.04)
tenu('h_auto',[415,523],.12,[0,.0],LAI,.03)
tenu('h_tram',[1245,1865],.10,[0,.0],[1,.3,.5,.1,.2],0,.01)
# la poire de 1910 : elle glisse et s'essouffle
n=int(.42*R);x=np.arange(n)/R;f=np.interp(x,[0,.06,.28,.42],[250,310,285,205]);p=2*np.pi*np.cumsum(f)/R;e=np.interp(x,[0,.03,.25,.42],[0,1,.8,0]);o=sum(a*np.sin(k*p) for k,a in enumerate(TRO,1))*e+.12*bruit(n,900,.8)*e*3;ecrit('h_poire',o,0,0)
# le gong des vieux trams : trois coups au pied
n=int(1.4*R);o=np.zeros(n);x=np.arange(n)/R
for t in(0,.26,.52):
    y=np.maximum(x-t,0);o+=(x>=t)*sum(a*np.sin(2*np.pi*f*y)*np.exp(-y*d) for f,a,d in((830,1,5),(1390,.6,7),(2210,.45,10),(3320,.25,16)))
ecrit('h_gong',o,0,0)
print(B)
