/* Reseau des rues pour les bus, les tramways et les camions : carrefours, rues, points avec leur hauteur (sol ou tablier de pont). */
#define main villes_main
#include "villes.c"
#undef main
typedef struct{f x,z;}NN_;
typedef struct{int a,b,deb,n,rg;f w,l;int id;}RU;
/* fichier : nn ne np gx gz | carrefours x,y,z | rues | points | voisins de chaque carrefour (deb,liste) | rues de chaque carre de 128 m (deb,liste) */
int main(int c,char**v){DIR=v[1];long a,b,s;REL=lis("relief",&s);routes();champ(0);NIV=0;f*R=lis("routes",&a),*Q=lis("points",&b);int nr=a/32;int H=1<<19;int*h=malloc(H*4),*sx=malloc(nr*8+8);memset(h,-1,H*4);NN_*N_=malloc(nr*2*sizeof(NN_));f*NY=calloc(nr*2,4);int nn=0,ne=0,np=0;RU*E_=malloc(nr*sizeof(RU));f*T=malloc(12L*900000);
 for(int i=0;i<nr;i++){f*r=R+i*8;int n=r[1];f*p=Q+(long)r[0]*3;if(n<2||r[6]>.5f)continue;int id[2];for(int e=0;e<2;e++){f*q=e?p+(n-1)*3:p;int k0=-1;int gi=floorf(q[0]/2),gj=floorf(q[1]/2);for(int di=-1;di<=1&&k0<0;di++)for(int dj=-1;dj<=1&&k0<0;dj++){u32 k=((u32)(gi+di)*73856093u^(u32)(gj+dj)*19349663u)&(H-1);for(int m=h[k];m>=0;m=sx[m])if(hypotf(N_[m].x-q[0],N_[m].z-q[1])<1.2f){k0=m;break;}}if(k0<0){k0=nn++;N_[k0]=(NN_){q[0],q[1]};u32 k=((u32)gi*73856093u^(u32)gj*19349663u)&(H-1);sx[k0]=h[k];h[k]=k0;}id[e]=k0;}
  int m0=np;f L=0;for(int k=0;k<n;k++){f x=p[k*3],z=p[k*3+1],dy=p[k*3+2],d,ss,y;if(k&&k<n-1&&hypotf(x-T[(np-1)*3],z-T[(np-1)*3+2])<2.5f)continue;if(dy>-900)y=dy;else sol(x,z,&d,&ss,&y);T[np*3]=roundf(x*16)/16;T[np*3+1]=roundf(y*64)/64;T[np*3+2]=roundf(z*16)/16;if(np>m0)L+=hypotf(T[np*3]-T[np*3-3],T[np*3+2]-T[np*3-1]);np++;}
  NY[id[0]]=T[m0*3+1];NY[id[1]]=T[np*3-2];E_[ne++]=(RU){id[0],id[1],m0,np-m0,(int)r[4]|(r[5]>.5f?256:0),r[2],L,(int)r[7]};}
 FILE*F=fopen(v[2],"wb");int GX_=LX/128,GZ_=LZ/128;int hd[5]={nn,ne,np,GX_,GZ_};fwrite(hd,20,1,F);for(int i=0;i<nn;i++){f q[3]={N_[i].x,NY[i],N_[i].z};fwrite(q,12,1,F);}fwrite(E_,sizeof(RU),ne,F);fwrite(T,12,np,F);
 int*dg=calloc(nn+1,4),*lg=malloc(ne*8);for(int i=0;i<ne;i++){dg[E_[i].a+1]++;dg[E_[i].b+1]++;}for(int i=0;i<nn;i++)dg[i+1]+=dg[i];int*q=malloc(nn*4);memcpy(q,dg,nn*4);for(int i=0;i<ne;i++){lg[q[E_[i].a]++]=i;lg[q[E_[i].b]++]=i;}fwrite(dg,4,nn+1,F);fwrite(lg,4,ne*2,F);
 int nc=GX_*GZ_;int*dc=calloc(nc+1,4);int*vu=malloc(nc*4);memset(vu,-1,nc*4);int*lc=0;for(int ps=0;ps<2;ps++){if(ps){for(int i=0;i<nc;i++)dc[i+1]+=dc[i];lc=malloc(dc[nc]*4+4);q=realloc(q,nc*4);memcpy(q,dc,nc*4);memset(vu,-1,nc*4);}for(int i=0;i<ne;i++)for(int k=0;k<E_[i].n;k++){f*p=T+(E_[i].deb+k)*3;int m=k+1<E_[i].n?(int)(hypotf(p[3]-p[0],p[5]-p[2])/40)+1:1;for(int e=0;e<m;e++){f u=(f)e/m,x=p[0]+(k+1<E_[i].n?(p[3]-p[0])*u:0),z=p[2]+(k+1<E_[i].n?(p[5]-p[2])*u:0);int g=(int)cl(z/128,0,GZ_-1)*GX_+(int)cl(x/128,0,GX_-1);if(vu[g]==i)continue;vu[g]=i;if(ps)lc[q[g]++]=i;else dc[g+1]++;}}}fwrite(dc,4,nc+1,F);fwrite(lc,4,dc[nc],F);fclose(F);
 fprintf(stderr,"reseau : %d carrefours, %d rues, %d points, %d liens de carres\n",nn,ne,np,dc[nc]);return 0;}
