/* Version allegee de chaque modele, pour quand il est a plus de quelques dizaines de metres. */
#define main deco_main
#include "deco.c"
#undef main
int main(int c,char**v){FILE*F=fopen(v[1],"rb"),*O=fopen(v[2],"wb");int n;if(fread(&n,4,1,F)!=1)return 1;for(int k=0;k<n;k++){int h[3];if(fread(h,4,3,F)!=3)return 1;MOD_ s={0};s.nv=h[0];s.ni=h[1];s.p=malloc(s.nv*12);s.n=malloc(s.nv*12);s.c=malloc(s.nv*16);s.i=malloc(s.ni*4);if(fread(s.p,12,s.nv,F)!=(size_t)s.nv||fread(s.n,12,s.nv,F)!=(size_t)s.nv||fread(s.c,16,s.nv,F)!=(size_t)s.nv||fread(s.i,4,s.ni,F)!=(size_t)s.ni)return 1;f cc=.09f;MOD_ o=allege(&s,cc);while(o.ni/3>h[2]){lib(&o);cc*=1.13f;o=allege(&s,cc);}fwrite(&o.nv,4,1,O);fwrite(&o.ni,4,1,O);fwrite(o.p,12,o.nv,O);fwrite(o.n,12,o.nv,O);fwrite(o.c,16,o.nv,O);fwrite(o.i,4,o.ni,O);lib(&o);lib(&s);}fclose(O);return 0;}
