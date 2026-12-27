// bouche.c : regarde un modele de 26 cotes ; toute face vue de dos en premier plan (donc un trou dans le jeu) est signalee
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#define S 640
int main(int c,char**v){FILE*f=fopen(v[1],"rb");int n,m;if(!f||fread(&n,4,1,f)!=1||fread(&m,4,1,f)!=1)return 1;float*P=malloc(n*12);int*I=malloc(m*12);if(fread(P,12,n,f)!=(size_t)n||fread(I,12,m,f)!=(size_t)m)return 1;fclose(f);
 int*vu=calloc(m,4),*B=malloc(S*S*4);float*Z=malloc(S*S*4);long tot=0,ko=0;float a[3]={1e9,1e9,1e9},b[3]={-1e9,-1e9,-1e9};for(int i=0;i<n*3;i++){if(P[i]<a[i%3])a[i%3]=P[i];if(P[i]>b[i%3])b[i%3]=P[i];}
 float e=(S-4)/sqrtf((b[0]-a[0])*(b[0]-a[0])+(b[1]-a[1])*(b[1]-a[1])+(b[2]-a[2])*(b[2]-a[2])),cx=(a[0]+b[0])/2,cy=(a[1]+b[1])/2,cz=(a[2]+b[2])/2;
 for(int k=0;k<26;k++){float ya=k<24?k%12*M_PI/6+.13:k*1.7,pi=k<12?.12f:k<24?.62f:1.45f,sy=sinf(ya),cyw=cosf(ya),sp=sinf(pi),cp=cosf(pi);float d[3]={sy*cp,sp,cyw*cp},r[3]={cyw,0,-sy},u[3]={-sy*sp,cp,-cyw*sp};
  for(int i=0;i<S*S;i++){Z[i]=-1e9;B[i]=0;}
  for(int t=0;t<m;t++){float X[3],Y[3],W[3];for(int j=0;j<3;j++){float*p=P+I[t*3+j]*3,x=p[0]-cx,y=p[1]-cy,z=p[2]-cz;X[j]=S/2+e*(x*r[0]+z*r[2]);Y[j]=S/2-e*(x*u[0]+y*u[1]+z*u[2]);W[j]=x*d[0]+y*d[1]+z*d[2];}
   float A=(X[1]-X[0])*(Y[2]-Y[0])-(X[2]-X[0])*(Y[1]-Y[0]);if(fabsf(A)<1e-6)continue;int dos=A<0; // a l'ecran (y vers le bas) sens horaire = A>0 = visible
   int x0=fmaxf(0,floorf(fminf(X[0],fminf(X[1],X[2])))),x1=fminf(S-1,ceilf(fmaxf(X[0],fmaxf(X[1],X[2])))),y0=fmaxf(0,floorf(fminf(Y[0],fminf(Y[1],Y[2])))),y1=fminf(S-1,ceilf(fmaxf(Y[0],fmaxf(Y[1],Y[2]))));
   for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){float px=x+.5f,py=y+.5f,w0=((X[1]-px)*(Y[2]-py)-(X[2]-px)*(Y[1]-py))/A,w1=((X[2]-px)*(Y[0]-py)-(X[0]-px)*(Y[2]-py))/A,w2=1-w0-w1;if(w0<0||w1<0||w2<0)continue;float z=w0*W[0]+w1*W[1]+w2*W[2]-(dos?.012f:0);if(z>Z[y*S+x]){Z[y*S+x]=z;B[y*S+x]=dos?-(t+1):t+1;}}}
  for(int i=0;i<S*S;i++){if(B[i])tot++;if(B[i]<0){ko++;vu[-B[i]-1]++;}}}
 f=fopen(v[2],"wb");fwrite(vu,4,m,f);fclose(f);printf("%.3f\n",tot?100.*ko/tot:0);return 0;}
