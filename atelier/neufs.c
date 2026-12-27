/* trois finesses par forme neuve : on elargit l'ecart permis jusqu'a tenir dans le budget de triangles */
#define main deco_main
#include "decov.c"
#undef main
int main(int c,char**v){FILE*F=fopen(v[1],"rb"),*O=fopen(v[2],"wb");int n;if(fread(&n,4,1,F)!=1)return 1;for(int k=0;k<n;k++){int h[5];if(fread(h,4,5,F)!=5)return 1;MOD_ s={0};s.nv=h[0];s.ni=h[1];s.p=malloc(s.nv*12+4);s.n=malloc(s.nv*12+4);s.c=malloc(s.nv*16+4);s.i=malloc(s.ni*4+4);if(fread(s.p,12,s.nv,F)!=(size_t)s.nv||fread(s.n,12,s.nv,F)!=(size_t)s.nv||fread(s.c,16,s.nv,F)!=(size_t)s.nv||fread(s.i,4,s.ni,F)!=(size_t)s.ni)return 1;
  for(int d=0;d<3;d++){int lim=h[2+d];f e=d==0?.002f:d==1?.02f:.08f;MOD_ o=reduit(&s,e,0);if(d)sans_petits(&o,d==1?.12f:.5f);while(o.ni/3>lim&&e<.6f){lib(&o);e*=1.18f;o=reduit(&s,e,d==2?lim:0);if(d)sans_petits(&o,d==1?.12f:.5f);}
   if(o.ni/3>lim){f cc=.1f;while(o.ni/3>lim){lib(&o);o=allege(&s,cc);sans_petits(&o,d==2?.6f:.2f);cc*=1.12f;}e=-cc;}
   fprintf(stderr,"%d:%d(%.3f) ",d,o.ni/3,e);fwrite(&o.nv,4,1,O);fwrite(&o.ni,4,1,O);fwrite(o.p,12,o.nv,O);fwrite(o.n,12,o.nv,O);fwrite(o.c,16,o.nv,O);fwrite(o.i,4,o.ni,O);lib(&o);}
  fprintf(stderr,"\n");lib(&s);}fclose(O);return 0;}
