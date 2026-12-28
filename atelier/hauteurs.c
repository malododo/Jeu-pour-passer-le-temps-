/* hauteurs.c : la hauteur exacte du sol fini (rue, trottoir, terrain) sous une liste de points. hauteurs source points.bin sortie.bin : x z -> y, distance chaussee, distance trottoir */
#define main villes_main
#include "villes.c"
#undef main
int main(int c,char**v){DIR=v[1];long s;REL=lis("relief",&s);routes();champ(0);FILE*F=fopen(v[2],"rb"),*G=fopen(v[3],"wb");f p[2];while(fread(p,8,1,F)==1){f o[3];o[0]=solY(p[0],p[1],&o[1],&o[2]);fwrite(o,12,1,G);}fclose(F);fclose(G);return 0;}
