/* deux versions de chaque forme : complete (4 mm d'ecart) et legere (6 cm) */
#ifndef LIM
#define LIM (s.ni>70000?6000:1100)
#endif
#define main deco_main
#include "decov.c"
#undef main
int main(int c,char**v){FILE*F=fopen(v[1],"rb"),*O=fopen(v[2],"wb");int n;if(fread(&n,4,1,F)!=1)return 1;for(int k=0;k<n;k++){int h[3];if(fread(h,4,3,F)!=3)return 1;MOD_ s={0};s.nv=h[0];s.ni=h[1];s.p=malloc(s.nv*12+4);s.n=malloc(s.nv*12+4);s.c=malloc(s.nv*16+4);s.i=malloc(s.ni*4+4);if(fread(s.p,12,s.nv,F)!=(size_t)s.nv||fread(s.n,12,s.nv,F)!=(size_t)s.nv||fread(s.c,16,s.nv,F)!=(size_t)s.nv||fread(s.i,4,s.ni,F)!=(size_t)s.ni)return 1;int lim=LIM;for(int d=0;d<2;d++){MOD_ o=reduit(&s,d?.07f:h[2]?.02f:.004f,d?lim*9/11:0);if(d)sans_petits(&o,.25f);else if(h[2])sans_petits(&o,.16f);if(d&&o.ni/3>lim){f cc=.08f;while(o.ni/3>lim){lib(&o);o=allege(&s,cc);cc*=1.12f;}}fwrite(&o.nv,4,1,O);fwrite(&o.ni,4,1,O);fwrite(o.p,12,o.nv,O);fwrite(o.n,12,o.nv,O);fwrite(o.c,16,o.nv,O);fwrite(o.i,4,o.ni,O);lib(&o);}lib(&s);}fclose(O);return 0;}
