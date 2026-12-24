#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#define W 640
static float zb[W*W];static int ib[W*W];
int main(int ac,char**av){int part=atoi(av[1]);char nm[20];sprintf(nm,"v%d.bin",part);FILE*f=fopen("m.bin","rb"),*o=fopen(nm,"wb");int n,m=0;while(fread(&n,4,1,f)==1){float*P=malloc(n*36);if(!fread(P,36,n,f))return 1;int mm=m++;if(mm%2!=part){free(P);continue;}
 unsigned char*V=calloc(n,1);int*cv=calloc(n,4),*ct=calloc(n,4);float lo[3]={1e9,1e9,1e9},hi[3]={-1e9,-1e9,-1e9},c[3];for(int i=0;i<n*3;i++)for(int k=0;k<3;k++){float q=P[i*3+k];if(q<lo[k])lo[k]=q;if(q>hi[k])hi[k]=q;}for(int k=0;k<3;k++)c[k]=(lo[k]+hi[k])/2;
 float len=hi[0]-lo[0],sec=hypotf(hi[1]-lo[1],hi[2]-lo[2])/2;float st=len>60?20:7;int T=(int)ceilf(len/st);if(T<1)T=1;unsigned char*seen=calloc(n,1);
 float els[]={-30,-8,0.5,5,12,22,38,60,88};for(int e=0;e<9;e++){int na=e>=7?6:e==0?6:14;for(int a=0;a<na;a++){float el=els[e]*M_PI/180,az=(a+.37f)*2*M_PI/na;float d[3]={cosf(el)*cosf(az),sinf(el),cosf(el)*sinf(az)},r[3]={-sinf(az),0,cosf(az)},u[3]={-sinf(el)*cosf(az),cosf(el),-sinf(el)*sinf(az)};
  for(int t=0;t<T;t++){float cx=lo[0]+(t+.5f)*len/T;float half=len/T/2+sec;float s=W/(2*half);for(int i=0;i<W*W;i++)zb[i]=-1e9;memset(cv,0,n*4);memset(ct,0,n*4);
   for(int i=0;i<n;i++){float X[3],Y[3],Z[3];float*p=P+i*9;for(int k=0;k<3;k++){float q0=p[k*3]-cx,q1=p[k*3+1]-c[1],q2=p[k*3+2]-c[2];X[k]=(q0*r[0]+q2*r[2])*s+W/2;Y[k]=(q0*u[0]+q1*u[1]+q2*u[2])*s+W/2;Z[k]=q0*d[0]+q1*d[1]+q2*d[2];}
    float x0=fminf(X[0],fminf(X[1],X[2])),x1=fmaxf(X[0],fmaxf(X[1],X[2])),y0=fminf(Y[0],fminf(Y[1],Y[2])),y1=fmaxf(Y[0],fmaxf(Y[1],Y[2]));if(x1<0||y1<0||x0>=W||y0>=W)continue;float A=(X[1]-X[0])*(Y[2]-Y[0])-(X[2]-X[0])*(Y[1]-Y[0]);if(fabsf(A)<1e-4f)continue;int ix0=x0<0?0:(int)x0,ix1=x1>=W?W-1:(int)x1,iy0=y0<0?0:(int)y0,iy1=y1>=W?W-1:(int)y1;float iA=1/A;int c0=0;
    float a1=(Y[2]-Y[0])*iA,b1=-(X[2]-X[0])*iA,a2=-(Y[1]-Y[0])*iA,b2=(X[1]-X[0])*iA,dz1=Z[1]-Z[0],dz2=Z[2]-Z[0];
    for(int y=iy0;y<=iy1;y++){float py=y+.5f-Y[0];for(int x=ix0;x<=ix1;x++){float px=x+.5f-X[0],w1=px*a1+py*b1,w2=px*a2+py*b2;if(w1<0||w2<0||w1+w2>1)continue;c0++;float z=Z[0]+w1*dz1+w2*dz2;int q=y*W+x;if(z>zb[q]){zb[q]=z;ib[q]=i;}}}ct[i]=c0;}
   for(int i=0;i<W*W;i++)if(zb[i]>-1e8)cv[ib[i]]++;for(int i=0;i<n;i++){if(ct[i])seen[i]=1;if(cv[i]>=6||(cv[i]&&cv[i]>=.12f*ct[i]))V[i]=1;}}}}
 int k=0;for(int i=0;i<n;i++){if(!seen[i])V[i]=1;k+=V[i];}printf("%d %d %d\n",mm,n,k);fflush(stdout);fwrite(&mm,4,1,o);fwrite(&n,4,1,o);fwrite(V,1,n,o);free(P);free(V);free(cv);free(ct);free(seen);}fclose(o);return 0;}
