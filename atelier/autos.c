/* Trajets des autos : les rues entieres, ponts et tunnels compris, d'un carrefour a l'autre.
   Avant, un trajet s'arretait au pied de chaque pont et l'auto faisait demi-tour. autos <src> <trafic.bin> */
#define main villes_main
#include "villes.c"
#undef main
typedef struct{int a,b,n,rg,pris;f w;f*p;}E8;
static f*OY;static int nTR;
int main(int c,char**v){DIR=v[1];long a,b,s;REL=lis("relief",&s);routes();champ(0);
 {double t=0;long k=0;int g=0;for(int i=0;i<NT;i++){if(TR[i].n>30&&TR[i].rg!=3)g++;for(int j=1;j<TR[i].n;j++){t+=hypotf(TR[i].p[j].x-TR[i].p[j-1].x,TR[i].p[j].z-TR[i].p[j-1].z);k++;}}fprintf(stderr,"avant : %d traits gardes sur %d, %d ponts et tunnels coupes, pas %.2f m\n",g,NT,ND,t/k*2);}
 f*R=lis("routes",&a),*Q=lis("points",&b);int nr=a/32;E8*E=calloc(nr,sizeof(E8));int ne=0;
 int H=1<<19;int*h=malloc(H*4),*sx=malloc(nr*8+8);memset(h,-1,H*4);f*N_=malloc(nr*16);int nn=0;int*dg=calloc(nr*2,4);
 for(int i=0;i<nr;i++){f*r=R+i*8;int n=r[1];f*p=Q+(long)r[0]*3;int rg=r[4];if(n<2||r[6]>.5f)continue;/* les petites rues aussi : sans elles, les ruelles restaient vides */int id[2];
  for(int e=0;e<2;e++){f*q=e?p+(n-1)*3:p;int k0=-1;int gi=floorf(q[0]/2),gj=floorf(q[1]/2);
   for(int di=-1;di<=1&&k0<0;di++)for(int dj=-1;dj<=1&&k0<0;dj++){u32 k=((u32)(gi+di)*73856093u^(u32)(gj+dj)*19349663u)&(H-1);for(int m=h[k];m>=0;m=sx[m])if(hypotf(N_[m*2]-q[0],N_[m*2+1]-q[1])<1.2f){k0=m;break;}}
   if(k0<0){u32 k=((u32)gi*73856093u^(u32)gj*19349663u)&(H-1);k0=nn;N_[nn*2]=q[0];N_[nn*2+1]=q[1];sx[nn]=h[k];h[k]=nn++;}id[e]=k0;}
  f*o=malloc(n*12);f y=0,d,ss;for(int k=0;k<n;k++){f x=p[k*3],z=p[k*3+1],dy=p[k*3+2];if(dy>-900)y=dy;else y=solY(x,z,&d,&ss);o[k*3]=x;o[k*3+1]=y;o[k*3+2]=z;}
  dg[id[0]]++;dg[id[1]]++;E[ne++]=(E8){id[0],id[1],n,rg,0,r[2],o};}
 int*deb=calloc(nn+1,4),*lg=malloc(ne*8);for(int i=0;i<nn;i++)deb[i+1]=deb[i]+dg[i];int*qq=malloc(nn*4);memcpy(qq,deb,nn*4);for(int i=0;i<ne;i++){lg[qq[E[i].a]++]=i;lg[qq[E[i].b]++]=i;}
 /* a chaque carrefour, la rue qui file tout droit continue ; les autres viennent s'y arreter */
 int*su=malloc(ne*8);for(int i=0;i<ne*2;i++)su[i]=-1;
 for(int no=0;no<nn;no++){int g=dg[no];if(g<2||g>12)continue;int*l=lg+deb[no];f dx[12],dz[12];int bo[12],pr[12]={0};
  for(int q=0;q<g;q++){E8*x=&E[l[q]];int fin=x->a!=no;for(int w=0;w<q;w++)if(l[w]==l[q])fin=1;bo[q]=l[q]*2+fin;f L_=0;int k0=fin?x->n-1:0,s_=fin?-1:1;for(int k=k0+s_;k>=0&&k<x->n;k+=s_){dx[q]=x->p[k*3]-x->p[k0*3];dz[q]=x->p[k*3+2]-x->p[k0*3+2];L_=hypotf(dx[q],dz[q]);if(L_>9)break;}dx[q]/=L_+1e-6f;dz[q]/=L_+1e-6f;}
  for(;;){f m=g==2?2:-.72f;int u=-1,v_=-1;for(int q=0;q<g;q++)for(int w=q+1;w<g;w++){if(pr[q]||pr[w]||l[q]==l[w])continue;f e=dx[q]*dx[w]+dz[q]*dz[w]+(E[l[q]].rg==E[l[w]].rg?0:.12f);if(e<m){m=e;u=q;v_=w;}}if(u<0)break;pr[u]=pr[v_]=1;su[bo[u]]=bo[v_];su[bo[v_]]=bo[u];}}
 FILE*F=fopen(v[2],"wb");int nt=0;fwrite(&nt,4,1,F);long tot=0;int courts=0;double km=0;f*L=malloc(12*4000000);
 for(int i0=0;i0<ne;i0++){if(E[i0].pris)continue;
  int z=i0*2;/* bout par lequel on entre */for(int g=0;g<20000&&su[z]>=0;g++){int o=su[z]^1;if(o/2==i0)break;z=o;}
  int m=0,rg=9;f D=0;for(;;){E8*x=&E[z/2];if(x->pris)break;x->pris=1;if(x->rg<rg)rg=x->rg;int inv=z&1;for(int k=0;k<x->n;k++){f*p=x->p+(inv?x->n-1-k:k)*3;if(m&&hypotf(L[m*3-3]-p[0],L[m*3-1]-p[2])<.05f)continue;if(m)D+=hypotf(L[m*3-3]-p[0],L[m*3-1]-p[2]);memcpy(L+m*3,p,12);m++;}
   int o=su[z^1];if(o<0)break;z=o;}
  if(D<40||m<2){courts++;continue;}
  /* un point tous les PAS_ metres, a l'arrondi */
  int k=roundf(D/PAS_);f st=D/k;int nb=k+1;fwrite(&nb,4,1,F);fwrite(&rg,4,1,F);f ac=0;int j=0;f*O=malloc(nb*12);
  for(int q=0;q<nb;q++){f s_=q*st;while(j<m-2){f l=hypotf(L[j*3+3]-L[j*3],L[j*3+5]-L[j*3+2]);if(ac+l>=s_)break;ac+=l;j++;}f l=hypotf(L[j*3+3]-L[j*3],L[j*3+5]-L[j*3+2]);f t=l>0?cl((s_-ac)/l,0,1):0;for(int w=0;w<3;w++)O[q*3+w]=L[j*3+w]+(L[j*3+3+w]-L[j*3+w])*t;}
  /* le sol entre deux points de la rue suit la route, pas le segment : on relit la hauteur sauf sur les ponts */
  for(int q=0;q<nb;q++){f d,ss,y=solY(O[q*3],O[q*3+2],&d,&ss);if(fabsf(y-O[q*3+1])<1.1f)O[q*3+1]=y;}
  /* ni marche ni bosse a l'entree des ponts */
  for(int tour=0;tour<3;tour++){f av=O[1];for(int q=1;q<nb-1;q++){f y=O[q*3+1];O[q*3+1]=(av+2*y+O[q*3+4])/4;av=y;}}
  fwrite(O,12,nb,F);free(O);nt++;tot+=nb;km+=D/1000;}
 fseek(F,0,0);fwrite(&nt,4,1,F);fclose(F);fprintf(stderr,"trajets des autos : %d, %ld points, %.0f km, %d trop courts\n",nt,tot,km,courts);return 0;}
