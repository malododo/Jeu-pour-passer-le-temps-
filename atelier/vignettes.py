# range toutes les petites images de l'interface dans un seul fichier
import glob,os,json,sys
o=0;ix={};F=open(sys.argv[2]+'/vig.mp4','wb')
for p in sorted(glob.glob(sys.argv[1]+'/*.jpg')):
    b=open(p,'rb').read();F.write(b);ix[os.path.basename(p)[:-4]]=[o,len(b)];o+=len(b)
json.dump(ix,open(sys.argv[2]+'/vig.json','w'));print('vignettes',len(ix),o/1e6,'Mo')
