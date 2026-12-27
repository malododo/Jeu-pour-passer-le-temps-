/* de quel cote est l'exterieur ? pour chaque piece, on lance des rayons des deux cotes et on regarde lesquels s'echappent */
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
typedef float f;
int main(int c,char**v){FILE*F=fopen(v[1],"rb");int h[2];if(fread(h,4,2,F)!=2)return 1;int nt=h[0],nr=h[1];f*T=malloc(nt*36L);int*R=malloc(nr*4L);if(fread(T,36,nt,F)!=(size_t)nt||fread(R,4,nr,F)!=(size_t)nr)return 1;fclose(F);
 f*A=malloc(nt*4L),*S[9];for(int e=0;e<9;e++)S[e]=malloc(nt*4L);for(int i=0;i<nt;i++)for(int e=0;e<3;e++){S[e][i]=T[i*9+e];S[3+e][i]=T[i*9+3+e]-T[i*9+e];S[6+e][i]=T[i*9+6+e]-T[i*9+e];}
 int*O=calloc(nr,8);
 #pragma omp parallel for schedule(dynamic,8)
 for(int r=0;r<nr;r++){f*t=T+R[r]*9;f a[3],b[3],g[3],m[3];for(int e=0;e<3;e++){a[e]=t[3+e]-t[e];b[e]=t[6+e]-t[e];m[e]=(t[e]+t[3+e]+t[6+e])/3;}g[0]=a[1]*b[2]-a[2]*b[1];g[1]=a[2]*b[0]-a[0]*b[2];g[2]=a[0]*b[1]-a[1]*b[0];f l=sqrtf(g[0]*g[0]+g[1]*g[1]+g[2]*g[2])+1e-12f;for(int e=0;e<3;e++)g[e]/=l;f u[3]={fabsf(g[0])<.9f?1:0,fabsf(g[0])<.9f?0:1,0};f w=u[0]*g[0]+u[1]*g[1];for(int e=0;e<3;e++)u[e]-=w*g[e];l=sqrtf(u[0]*u[0]+u[1]*u[1]+u[2]*u[2]);for(int e=0;e<3;e++)u[e]/=l;f k[3]={g[1]*u[2]-g[2]*u[1],g[2]*u[0]-g[0]*u[2],g[0]*u[1]-g[1]*u[0]};
  for(int s=0;s<2;s++)for(int q=0;q<8;q++){f an=q*2.399963f,z=.25f+.7f*(q+.5f)/8,rr=sqrtf(1-z*z),d[3],o[3];for(int e=0;e<3;e++){d[e]=(s?-1:1)*g[e]*z+rr*(cosf(an)*u[e]+sinf(an)*k[e]);o[e]=m[e]+(s?-1:1)*g[e]*.0015f;}
   int hit=0;for(int i0=0;i0<nt&&!hit;i0+=512){int i1=i0+512<nt?i0+512:nt,x=0;for(int i=i0;i<i1;i++){f px=d[1]*S[8][i]-d[2]*S[7][i],py=d[2]*S[6][i]-d[0]*S[8][i],pz=d[0]*S[7][i]-d[1]*S[6][i],de=S[3][i]*px+S[4][i]*py+S[5][i]*pz,id=1/(de+(de>=0?1e-12f:-1e-12f)),tx=o[0]-S[0][i],ty=o[1]-S[1][i],tz=o[2]-S[2][i],U=(tx*px+ty*py+tz*pz)*id,qx=ty*S[5][i]-tz*S[4][i],qy=tz*S[3][i]-tx*S[5][i],qz=tx*S[4][i]-ty*S[3][i],V=(d[0]*qx+d[1]*qy+d[2]*qz)*id,t_=(S[6][i]*qx+S[7][i]*qy+S[8][i]*qz)*id;x+=(U>=0)&(V>=0)&(U+V<=1)&(t_>1e-4f);}hit=x>0;}
   if(!hit)O[r*2+s]++;}}
 F=fopen(v[2],"wb");fwrite(O,8,nr,F);fclose(F);return 0;}
