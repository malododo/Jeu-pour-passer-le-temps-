/* Carte des hauteurs pour poser les voies : un point tous les 8 m, hauteur au 1/16 m, + maison (1) et rue (2). terrain dossier maisons.bin monuments.bin sortie */
#define main villes_main
#include "villes.c"
#undef main
#define W8 (LX/8)
#define H8 (LZ/8)
static uint16_t*G_;
static void rect(f x,f z,f a,f w,f l,f m,int b){f co=cosf(a),si=sinf(a),r=hypotf(w,l)/2+m;for(int j=(z-r)/8;j<=(z+r)/8+1;j++)for(int i=(x-r)/8;i<=(x+r)/8+1;i++){if(i<0||j<0||i>=W8||j>=H8)continue;f dx=i*8-x,dz=j*8-z,u=co*dx-si*dz,v=si*dx+co*dz;if(fabsf(u)<w/2+m&&fabsf(v)<l/2+m)G_[j*W8+i]|=b;}}
int main(int c,char**v){DIR=v[1];long s;REL=lis("relief",&s);routes();champ(0);NIV=0;G_=calloc(W8*H8,2);f mx=0;
 for(int j=0;j<H8;j++)for(int i=0;i<W8;i++){f d,q,y;sol(i*8,j*8,&d,&q,&y);if(y>mx)mx=y;int h=lroundf(cl(y+16,0,1007)*16);G_[j*W8+i]=h<<2;f dd=fminf(d,1e9);if(dd<3)G_[j*W8+i]|=2;}
 FILE*F=fopen(v[2],"rb");f h[20];long n=0;while(fread(h,80,1,F)==1){rect(h[1],h[2],h[3],h[6],h[7],5,1);n++;}fclose(F);
 F=fopen(v[3],"rb");f k[17];long m=0;while(fread(k,68,1,F)==1){rect(k[1],k[2],0,70,70,0,1);m++;}
 F=fopen(v[4],"wb");fwrite(G_,2,W8*H8,F);fclose(F);long a=0,b=0,e=0;for(long i=0;i<W8*H8;i++){a+=G_[i]&1;b+=(G_[i]>>1)&1;e+=(G_[i]>>2)<(16*16+4);}
 fprintf(stderr,"terrain : plus haut %.0f m, %ld maisons, %ld monuments ; maison %.1f %%, rue %.1f %%, eau %.1f %%\n",mx,n,m,100.*a/W8/H8,100.*b/W8/H8,100.*e/W8/H8);return 0;}
