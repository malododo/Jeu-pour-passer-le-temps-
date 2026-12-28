/* ATELIER : fabrique la France du nouveau moteur.
   Une seule regle pour toute la carte : le sol est une surface unique, decoupee le long du bord des routes, des trottoirs et de l'eau.
   Deux morceaux voisins partagent toujours les memes points : un trou est impossible par construction. */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <stdint.h>
#include <zlib.h>
typedef float f; typedef uint8_t u8; typedef uint32_t u32;
/* taille de la carte : le pays (MX x MZ), et le carre de tuiles qui le contient (LX x LZ) */
#ifndef MX_
#define MX_ 48800
#define MZ_ 33550
#define LX 49152
#define LZ 40960
#endif
#define MAX_ (LX/64)
#define MAZ_ (LZ/64)
#define SOX (MX_/50+1)
#define SOZ (MZ_/50+1)
#define COX (MX_/25+1)
#define COZ (MZ_/25+1)
#define URX (LX/2)
#define URZ (LZ/2)
static int N=128;/* mailles par tuile */static float CB;/* maille de base du niveau : 2, 4, 8 m... ; N double la ou une petite route passerait entre deux mailles */
#ifndef UR_
#define UR_ .04f /* une unite de relief.bin, en metres : 4 cm une fois les sommets poses (bat/sommets.py), 2 cm avant */
#endif
static const char*DIR; static int NXR=MX_*2/25+1,NZR=MZ_*2/25+1; static int16_t*REL;
static void*lis(const char*n,long*sz){char p[500];snprintf(p,500,"%s/%s.bin",DIR,n);FILE*F=fopen(p,"rb");if(!F){fprintf(stderr,"absent %s\n",p);exit(1);}fseek(F,0,2);*sz=ftell(F);rewind(F);void*b=malloc(*sz+8);if(fread(b,1,*sz,F)!=(size_t)*sz)exit(1);fclose(F);return b;}
static inline f cl(f v,f a,f b){return v<a?a:v>b?b:v;}
static inline f sst(f a,f b,f v){v=cl((v-a)/(b-a),0,1);return v*v*(3-2*v);}
static inline f rh(int i,int j){i=i<0?0:i>=NXR?NXR-1:i;j=j<0?0:j>=NZR?NZR-1:j;return REL[j*(long)NXR+i]*UR_;}
static inline f cr(f a,f b,f c,f d,f t){return b+.5f*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));}
static inline f bs(f a,f b,f c,f d,f t){f u=1-t;return(a*u*u*u+b*(3*t*t*t-6*t*t+4)+c*(-3*t*t*t+3*t*t+3*t+1)+d*t*t*t)/6;}
static f hb0(f x,f z);
static int NIV;static f CE;
static f hb(f x,f z){/* hors de France : le sol plonge sous la mer */f dx=fmaxf(fmaxf(-x,x-MX_),0),dz=fmaxf(fmaxf(-z,z-MZ_),0),h=hb0(x,z),o=hypotf(dx,dz);if(NIV>=3&&h<14){/* vu de loin, une riviere s'elargit en douceur : une fonction continue donne une rive lisse, sans marches */f m=h,pas=CB*.17f;for(int a=-5;a<=5;a++)for(int b=-5;b<=5;b++){if(!a&&!b)continue;f q=fmaxf(hb0(x+a*pas,z+b*pas),-1.5f)+hypotf(a,b)*pas*(2.0f/CB);if(q<m)m=q;}h+=(m-h)*(1-sst(7,14,h));}if(o>0)h=h*(1-sst(0,140,o))-o*.05f;return h;}
static f hb0(f x,f z){f u=x/12.5f,v=z/12.5f;int i=floorf(u),j=floorf(v);u-=i;v-=j;f r[4];for(int k=0;k<4;k++)r[k]=cr(rh(i-1,j-1+k),rh(i,j-1+k),rh(i+1,j-1+k),rh(i+2,j-1+k),u);f c=cr(r[0],r[1],r[2],r[3],v);if(c>9)return c;for(int k=0;k<4;k++)r[k]=bs(rh(i-1,j-1+k),rh(i,j-1+k),rh(i+1,j-1+k),rh(i+2,j-1+k),u);f b=bs(r[0],r[1],r[2],r[3],v)-.35f*sst(4,0,fabsf(c));return b+(c-b)*sst(4,9,c);}
/* ---------- routes : morceaux au sol assembles en longs traits ---------- */
typedef struct{f x,z,y,w,s,r;}P; typedef struct{P*p;int n;int rg;}T;
static T*TR;static int NT,CT; typedef struct{P*p;int n;f w,s;int tun;}D; static D*DK;static int ND;
typedef struct{int t,e;f dx,dz,w;int pris;}B; typedef struct{f x,z;int n;int b[12];}Nd; static Nd*NO;static int NN;
static int*HA;
#define HM (1<<20)
static int noeud(f x,f z){int a=lroundf(x*4),b=lroundf(z*4);for(int da=-1;da<=1;da++)for(int db=-1;db<=1;db++){u32 h=((a+da)*73856093u^(b+db)*19349663u)&(HM-1);for(int k=HA[h];k>=0;k=HA[HM+k])if(fabsf(NO[k].x-x)<.3f&&fabsf(NO[k].z-z)<.3f)return k;}
 u32 h=(a*73856093u^b*19349663u)&(HM-1);NO[NN].x=x;NO[NN].z=z;NO[NN].n=0;HA[HM+NN]=HA[h];HA[h]=NN;return NN++;}
static void ajT(P*p,int n,int rg){if(n<2)return;if(NT==CT){CT=CT?CT*2:4096;TR=realloc(TR,CT*sizeof(T));}TR[NT].p=malloc(n*sizeof(P));memcpy(TR[NT].p,p,n*sizeof(P));TR[NT].n=n;TR[NT++].rg=rg;}
static void coupe(P*p,int*n,f L){/* raccourcit la fin */while(*n>1&&L>0){f d=hypotf(p[*n-1].x-p[*n-2].x,p[*n-1].z-p[*n-2].z);if(d>L){f t=L/d;P*a=&p[*n-1],*b=&p[*n-2];a->x+=(b->x-a->x)*t;a->z+=(b->z-a->z)*t;return;}L-=d;(*n)--;}}
static void retourne(P*p,int n){for(int i=0;i<n/2;i++){P q=p[i];p[i]=p[n-1-i];p[n-1-i]=q;}}
/* vue de loin, on ne garde que les grandes routes : quand l'une d'elles s'arrete dans une ville ou un village,
   la rue qui la relie a la suivante est gardee aussi. Aucune route ne reste coupee. */
static int*UF;static int rac(int a){while(UF[a]!=a)a=UF[a]=UF[UF[a]];return a;}
static void continues(f*R,f*Q,int nr){int*en=malloc(nr*8),*G0=calloc(300002,4),*G1=malloc(nr*8);u8*gr=calloc(300000,1);
 for(int i=0;i<nr;i++){f*r=R+i*8;f*p=Q+(int)r[0]*3,*q=Q+((int)r[0]+(int)r[1]-1)*3;en[i*2]=noeud(p[0]*.3f,p[1]*.3f);en[i*2+1]=noeud(q[0]*.3f,q[1]*.3f);G0[en[i*2]]++;G0[en[i*2+1]]++;}
 for(int k=0;k<NN;k++)G0[k+1]+=G0[k];for(int i=0;i<nr*2;i++)G1[--G0[en[i]]]=i;
 f*lo=calloc(nr,4);for(int i=0;i<nr;i++){f*r=R+i*8;for(int k=1;k<(int)r[1];k++){f*p=Q+((int)r[0]+k)*3;lo[i]+=hypotf(p[0]-p[-3],p[1]-p[-2]);}}
 for(int i=0;i<nr*2;i++)if(R[i/2*8+4]>=5&&gr[en[i]]<2)gr[en[i]]++;
 f*di=malloc(NN*4);int*pr=malloc(NN*4),*vu=malloc(NN*4),*tas=malloc(nr*8);for(int k=0;k<NN;k++)di[k]=1e9f;int bouts=0,relie=0,seul=0;
 UF=malloc(NN*4);for(int k=0;k<NN;k++)UF[k]=k;for(int i=0;i<nr;i++)if(R[i*8+4]>=5)UF[rac(en[i*2])]=rac(en[i*2+1]);
 /* d'abord vers un autre morceau du reseau, ensuite au plus court */
 for(int tour=0;tour<2;tour++)for(int s=0;s<NN;s++){if(gr[s]!=1)continue;bouts+=!tour;int nv=0,nt=0,fin=-1;di[s]=0;pr[s]=-1;vu[nv++]=s;tas[nt++]=s;
  while(nt){int b=0;for(int k=1;k<nt;k++)if(di[tas[k]]<di[tas[b]])b=k;int n=tas[b];tas[b]=tas[--nt];if(n!=s&&gr[n]&&(tour||rac(n)!=rac(s))){fin=n;break;}if(di[n]>(tour?700:6000))break;
   for(int k=G0[n];k<G0[n+1];k++){int i=G1[k]/2,m=en[G1[k]^1];f c=di[n]+lo[i]*(R[i*8+4]==3?1.25f:1);if(R[i*8+4]>=5||c>=di[m])continue;if(di[m]>1e8f)vu[nv++]=m;int la=0;for(int q=0;q<nt;q++)if(tas[q]==m)la=1;di[m]=c;pr[m]=G1[k]^1;if(!la)tas[nt++]=m;}}
  if(fin>=0){relie++;for(int n=fin;pr[n]>=0;){int i=pr[n]/2;R[i*8+4]=5;gr[n]=2;n=en[pr[n]^1];}gr[s]=2;UF[rac(s)]=rac(fin);}else seul+=tour;
  for(int k=0;k<nv;k++)di[vu[k]]=1e9f;}
 fprintf(stderr,"grandes routes : %d bouts, %d relies, %d vrais culs-de-sac\n",bouts,relie,seul);
 NN=0;memset(HA,-1,(HM+400000)*4);free(en);free(G0);free(G1);free(gr);free(lo);free(di);free(pr);free(vu);free(tas);}
static void routes(void){long a,b;f*R=lis("routes",&a),*Q=lis("points",&b);int nr=a/32;HA=malloc((HM+400000)*4);memset(HA,-1,(HM+400000)*4);NO=calloc(300000,sizeof(Nd));continues(R,Q,nr);DK=calloc(4000,sizeof(D));P*t=malloc(200000*sizeof(P));
 for(int i=0;i<nr;i++){f*r=R+i*8;int o=r[0],n=r[1],rg=r[4],m=0,dk=-1;f w=r[2],s=r[3]>w+.1f?r[3]:w-1;P*q=t;
  for(int k=0;k<=n;k++){int d=k<n&&Q[(o+k)*3+2]>-900;P c;if(k<n)c=(P){Q[(o+k)*3],Q[(o+k)*3+1],d?Q[(o+k)*3+2]:-999,w,s,rg};
   if(dk==-1)dk=k<n?d:0;
   if(k==n||d!=dk){if(!dk){if(k<n&&m)q[m++]=c;ajT(q,m,rg);}else if(m>=1){if(k<n){f h=hb(c.x,c.z);P e=c;e.y=h>.6f?h:.6f;/* le tablier rejoint le sol */}D*x=&DK[ND++];x->p=malloc(m*sizeof(P));memcpy(x->p,q,m*sizeof(P));x->n=m;x->w=w;x->s=r[3];x->tun=r[5]==2;}
    P der=m?q[m-1]:c;m=0;if(k==n)break;if(dk&&!d)q[m++]=der;dk=d;}
   q[m++]=c;}}
 /* noeuds : la rue qui continue tout droit est assemblee, les autres s'arretent contre elle */
 int nb=NT*2;B*BB=calloc(nb,sizeof(B));int*lien=malloc(nb*4);memset(lien,-1,nb*4);f*tr=calloc(nb,4);
 for(int i=0;i<NT;i++)for(int e=0;e<2;e++){T*q=&TR[i];int k=e?q->n-1:0,s=e?-1:1;f dx=0,dz=0,L=0;for(int j=k+s;j>=0&&j<q->n;j+=s){dx=q->p[j].x-q->p[k].x;dz=q->p[j].z-q->p[k].z;L=hypotf(dx,dz);if(L>6)break;}BB[i*2+e]=(B){i,e,dx/(L+1e-6f),dz/(L+1e-6f),q->p[k].w,0};int o=noeud(q->p[k].x,q->p[k].z);if(NO[o].n<12)NO[o].b[NO[o].n++]=i*2+e;}
 for(int o=0;o<NN;o++){Nd*q=&NO[o];f mw=0;for(;;){f best=-.86f;int A=-1,C=-1;for(int i=0;i<q->n;i++)for(int j=i+1;j<q->n;j++){B*a=&BB[q->b[i]],*c=&BB[q->b[j]];if(a->pris||c->pris||a->t==c->t||fabsf(a->w-c->w)>3)continue;f d=a->dx*c->dx+a->dz*c->dz-(a->w+c->w)*.004f;if(d<best){best=d;A=q->b[i];C=q->b[j];}}if(A<0)break;BB[A].pris=BB[C].pris=1;lien[A]=C;lien[C]=A;if(BB[A].w>mw)mw=BB[A].w;}
  if(mw>0)for(int i=0;i<q->n;i++)if(!BB[q->b[i]].pris)tr[q->b[i]]=mw*.95f;}
 T*V=TR;int nv=NT;TR=0;NT=CT=0;u8*fait=calloc(nv,1);for(int tour=0;tour<2;tour++)for(int i=0;i<nv;i++){if(fait[i])continue;int dep=-1;if(lien[i*2]<0)dep=0;else if(lien[i*2+1]<0)dep=1;else if(tour)dep=0;if(dep<0)continue;int m=0,c=i,e=dep;f fin=0;
   for(;;){fait[c]=1;P*z=t+(m?m-1:0);int k0=m?m-1:0;memcpy(z,V[c].p,V[c].n*sizeof(P));if(e)retourne(z,V[c].n);m=k0+V[c].n;int s=lien[c*2+(1-e)];fin=tr[c*2+(1-e)];if(s<0||fait[s/2])break;c=s/2;e=s&1;}
   coupe(t,&m,fin);retourne(t,m);coupe(t,&m,tr[i*2+dep]);if(m<2)continue;
   /* un point tous les 3 m, courbe adoucie, puis hauteur lissee : ni marche ni bosse */
   static P u[400000];int n=0;u[n++]=t[0];for(int k=1;k<m;k++){f d=hypotf(t[k].x-t[k-1].x,t[k].z-t[k-1].z);int q=ceilf(d/3);for(int j=1;j<=q;j++){f a=(f)j/q;P r;r.x=t[k-1].x+(t[k].x-t[k-1].x)*a;r.z=t[k-1].z+(t[k].z-t[k-1].z)*a;r.w=t[k-1].w+(t[k].w-t[k-1].w)*a;r.s=t[k-1].s+(t[k].s-t[k-1].s)*a;r.r=t[k-1].r>t[k].r?t[k-1].r:t[k].r;r.y=j==q?t[k].y:-999;u[n++]=r;}}
   for(int it=0;it<3;it++){P pr=u[0];for(int k=1;k<n-1;k++){P c=u[k];u[k].x=(pr.x+2*c.x+u[k+1].x)*.25f;u[k].z=(pr.z+2*c.z+u[k+1].z)*.25f;u[k].w=(pr.w+2*c.w+u[k+1].w)*.25f;u[k].s=(pr.s+2*c.s+u[k+1].s)*.25f;pr=c;}}
   static f y[400000],y2[400000];static u8 fx[400000];for(int k=0;k<n;k++){fx[k]=u[k].y>-900;f h=hb(u[k].x,u[k].z);y[k]=fx[k]?u[k].y:h>.7f?h:.7f;}
   /* la ou un pont touche la rue, la rue prend la hauteur du pont : jamais de marche */
   {f x0=1e9f,x1=-1e9f,z0=1e9f,z1=-1e9f;for(int k=0;k<n;k++){x0=fminf(x0,u[k].x);x1=fmaxf(x1,u[k].x);z0=fminf(z0,u[k].z);z1=fmaxf(z1,u[k].z);}
    for(int j=0;j<ND;j++)for(int e=0;e<2;e++){if(DK[j].tun)continue;P*b=&DK[j].p[e?DK[j].n-1:0];if(b->x<x0-5||b->x>x1+5||b->z<z0-5||b->z>z1+5)continue;f bd=5.5f;int bk=-1;for(int k=0;k<n;k++){f d=hypotf(u[k].x-b->x,u[k].z-b->z);if(d<bd){bd=d;bk=k;}}if(bk>=0&&!fx[bk]&&fabsf(y[bk]-b->y)<4){y[bk]=b->y;fx[bk]=1;}}}
   for(int it=0;it<24;it++){for(int k=0;k<n;k++)y2[k]=fx[k]||!k||k==n-1?y[k]:(y[k-1]+2*y[k]+y[k+1])*.25f;memcpy(y,y2,n*4);}for(int k=0;k<n;k++)u[k].y=y[k];
   ajT(u,n,V[i].rg);}
 /* la chaussee se prolonge de 6 m sous chaque bout de pont, en descendant : ni trottoir ni herbe en travers de l'entree */
 {int nt=NT;for(int j=0;j<ND;j++){D*d=&DK[j];if(d->tun||d->n<2)continue;f lg=0;for(int k=1;k<d->n;k++)lg+=hypotf(d->p[k].x-d->p[k-1].x,d->p[k].z-d->p[k-1].z);if(lg<8)continue;f pl=fminf(6,lg*.4f);
  for(int e=0;e<2;e++){int k=e?d->n-1:0,s=e?-1:1;P b=d->p[k];int touche=0;for(int i=0;i<nt&&!touche;i++){T*q=&TR[i];for(int h=0;h<q->n;h++)if(fabsf(q->p[h].x-b.x)<6&&fabsf(q->p[h].z-b.z)<6){touche=1;break;}}if(!touche)continue;
   P v[4];v[0]=b;int m=1;f a=0;P c=b;for(k+=s;k>=0&&k<d->n&&m<4;k+=s){P z=d->p[k];f l=hypotf(z.x-c.x,z.z-c.z);while(m<4&&l>1e-4f&&a+l>=pl*m/3){f g=(pl*m/3-a)/l;P r=z;r.x=c.x+(z.x-c.x)*g;r.z=c.z+(z.z-c.z)*g;r.y=c.y+(z.y-c.y)*g-.1f*pl*m/3;v[m++]=r;}a+=l;c=z;}
   if(m>1)ajT(v,m,3);}}}
 fprintf(stderr,"traits %d (morceaux %d), tabliers %d, noeuds %d\n",NT,nv,ND,NN);}
/* ---------- champ des routes, par niveau de detail ---------- */
typedef struct{f ax,az,ay,aw,as,dx,dz,dy,dw,ds,l2;int t;}Sg; static Sg*SG;static int NS;static u32*GS;static int*GI;static int GX,GZ;static f GC;static f REACH,KS;static void champ(int L){NIV=L;CB=2<<L;N=L==1||L==2?256:128;CE=CB*128/N;KS=L<2?3.2f:CB*.6f;REACH=12+CB*1.5f;GC=fmaxf(32,CB*4);GX=LX/GC+3;GZ=LZ/GC+3;free(SG);free(GS);free(GI);long c=0;for(int i=0;i<NT;i++)c+=TR[i].n;SG=malloc(c*sizeof(Sg));NS=0;
 static const f mn[7][8]={{0},{0},{0,5.4f,4.6f,4.2f,4,6,5.5f,5},{0,11.5f,0,0,0,11.5f,11.5f,11.5f},{0,0,0,0,0,23,23,23},{0,0,0,0,0,46,46,46},{0}};
 for(int i=0;i<NT;i++){int pas=L<2?1:1<<(L-1);for(int k=0;k+1<TR[i].n;k+=pas){int k2=k+pas;if(k2>TR[i].n-1)k2=TR[i].n-1;P*a=&TR[i].p[k],*b=&TR[i].p[k2];int q0=0;for(int q=k;q<=k2;q++)if(TR[i].p[q].r>q0)q0=TR[i].p[q].r;f m=mn[L][q0];if(L>=4||(L>=2&&m==0))continue;/* au-dela, les routes sont peintes */f wa=fmaxf(a->w,m),wb=fmaxf(b->w,m),sa=L<2?a->s:wa-1,sb=L<2?b->s:wb-1;Sg s={a->x,a->z,a->y,wa,sa,b->x-a->x,b->z-a->z,b->y-a->y,wb-wa,sb-sa,0,i};s.l2=s.dx*s.dx+s.dz*s.dz;SG[NS++]=s;}}
 GS=calloc(GX*GZ+1,4);for(int ps=0;ps<2;ps++){if(ps){for(int k=0;k<GX*GZ;k++)GS[k+1]+=GS[k];GI=malloc(GS[GX*GZ]*4+4);}for(int q=ps?NS-1:0;ps?q>=0:q<NS;q+=ps?-1:1){Sg*s=&SG[q];f r=fmaxf(s->aw,s->as)+REACH+1;int i0=cl((fminf(s->ax,s->ax+s->dx)-r)/GC,0,GX-1),i1=cl((fmaxf(s->ax,s->ax+s->dx)+r)/GC,0,GX-1),j0=cl((fminf(s->az,s->az+s->dz)-r)/GC,0,GZ-1),j1=cl((fmaxf(s->az,s->az+s->dz)+r)/GC,0,GZ-1);for(int j=j0;j<=j1;j++)for(int i=i0;i<=i1;i++){int k=j*GX+i;if(!ps)GS[k]++;else GI[--GS[k]]=q;}}if(!ps){}else{}}
}
static inline f smin(f a,f b,f k){f h=k-fabsf(a-b);return(a<b?a:b)-(h>0?h*h/(4*k):0);}
/* d : distance au bord de la chaussee, s : au bord du trottoir, y : hauteur du sol */
static void sol(f x,f z,f*d,f*s,f*y){int gi=cl(x/GC,0,GX-1),gj=cl(z/GC,0,GZ-1);u32 a=GS[gj*GX+gi],b=GS[gj*GX+gi+1];f D0=REACH,S0=REACH,sw=0,sy=0;int cur=-1;f bd=0,bs=0,by=0,bu=0;
 #define FIN if(cur>=0&&bs<REACH){D0=smin(D0,bd,KS);S0=smin(S0,bs,KS);f q=cl(1-bs/12,0,1);f o=q*q/(.04f+bu*bu);sw+=o;sy+=o*by;}
 for(u32 q=a;q<b;q++){Sg*g=&SG[GI[q]];f px=x-g->ax,pz=z-g->az,t=g->l2>0?cl((px*g->dx+pz*g->dz)/g->l2,0,1):0,e=hypotf(px-g->dx*t,pz-g->dz*t),w=g->aw+g->dw*t,dd=e-w,ss=e-(g->as+g->ds*t);if(g->t!=cur){FIN cur=g->t;bd=1e9;}if(dd<bd){bd=dd;bs=ss;by=g->ay+g->dy*t;bu=e/w;}}FIN
 *d=D0;*s=S0;f h=hb(x,z);if(sw>0){f m=1-sst(.4f,10+CB*.5f,fminf(S0,D0));h=h+(sy/sw-h)*m;}*y=h;}
/* ---------- grille globale d'un niveau ---------- */
static f*GD,*GSs,*GY;static u8*AC;static int gx0,gz0,gw,gh;
#define IX(i,j) ((long)((j)-gz0)*(gw)+((i)-gx0))
static void grille(int L,int x0,int z0,int x1,int z1){/* en tuiles */gx0=x0*N;gz0=z0*N;gw=(x1-x0)*N+1;gh=(z1-z0)*N+1;long n=(long)gw*gh;GD=realloc(GD,n*4);GSs=realloc(GSs,n*4);GY=realloc(GY,n*4);free(AC);AC=calloc(n,1);
 #pragma omp parallel for schedule(dynamic,16)
 for(int j=0;j<gh;j++)for(int i=0;i<gw;i++){long k=(long)j*gw+i;sol((gx0+i)*CE,(gz0+j)*CE,&GD[k],&GSs[k],&GY[k]);f e=.03f*CB;if(fabsf(GD[k])<e)GD[k]=0;if(fabsf(GSs[k])<e)GSs[k]=0;if(fabsf(GY[k])<.02f)GY[k]=0;}
 static const f EP[6]={.12f,.55f,1.3f,3,7,15};f eps=EP[L];
 for(int s=1;s<N;s*=2){
  #pragma omp parallel for schedule(static)
  for(int j=0;j<gh;j+=s)for(int i=0;i<gw;i+=s){int oi=(i/s)&1,oj=(j/s)&1;if(!oi&&!oj)continue;long k=(long)j*gw+i;if(AC[k])continue;f r=1.45f*s*CE;int fin=N>128&&s==1;/* demi-maille : seulement pour le bord des petites routes */f a=fabsf(GD[k]),b=L<2&&!fin&&GSs[k]<GD[k]?fabsf(GSs[k]):1e9f;int pres=a<r||b<r;if(fin&&!pres)continue;if(pres&&s*128>4*N){AC[k]=1;continue;}
   int di=oi?s:0,dj=oj?s:0;if(oi&&oj){/* diagonale de ce carre */int c=((i-s)/(2*s)+(j-s)/(2*s))&1;if(c)dj=-dj;}int a0=i-di,a1=i+di,b0=j-dj,b1=j+dj;if(a0<0||b0<0||a1>=gw||b1>=gh||b1<0||b0>=gh){if(pres)AC[k]=1;continue;}if(pres){/* le bord de route est-il droit ici ? sinon on affine */static const f ET[6]={.07f,.3f,.8f,1.6f,3.2f,6.5f};long q0=(long)b0*gw+a0,q1=(long)b1*gw+a1;if((a<r&&fabsf(GD[k]-(GD[q0]+GD[q1])*.5f)>(fin?L==1?.5f:1.f:ET[L]))||(b<r&&fabsf(GSs[k]-(GSs[q0]+GSs[q1])*.5f)>(fin?L==1?.8f:1.5f:ET[L]))){AC[k]=1;continue;}}if(fin)continue;f y0=GY[(long)b0*gw+a0],y1=GY[(long)b1*gw+a1],y=GY[k];if((y0<0)!=(y1<0)||(y<0)!=(y0<0)){AC[k]=1;continue;}if(y<0&&y0<0&&y1<0)continue;if(fabsf(y-(y0+y1)*.5f)>eps)AC[k]=1;}
  /* dependances */
  for(int j=0;j<gh;j+=s)for(int i=((j/s)&1)?0:s;i<gw;i+=2*s)if(AC[(long)j*gw+i]){if((i/s)&1){if(j>=s)AC[(long)(j-s)*gw+i]=1;if(j+s<gh)AC[(long)(j+s)*gw+i]=1;}else{if(i>=s)AC[(long)j*gw+i-s]=1;if(i+s<gw)AC[(long)j*gw+i+s]=1;}}
  if(s<N/2)for(int j=s;j<gh;j+=2*s)for(int i=s;i<gw;i+=2*s)if(AC[(long)j*gw+i]){for(int c=0;c<4;c++){int a=i+(c&1?s:-s),b=j+(c&2?s:-s);if(((a/(2*s))+(b/(2*s)))&1)AC[(long)b*gw+a]=1;}}}}
/* ---------- maillage ---------- */
typedef struct{f p[3];int8_t dummy[0];u8 n[4];u8 c[4];}V; typedef struct{f p[3];u8 n[4];u8 c[4];f uv[2];}VB;
typedef struct{V*v;int nv,cv;u32*i;int ni,ci;}M; typedef struct{VB*v;int nv,cv;u32*i;int ni,ci;}MB;
static void oct(f x,f y,f z,u8*o){f l=fabsf(x)+fabsf(y)+fabsf(z);x/=l;y/=l;z/=l;f a=x,b=y;if(z<0){a=(1-fabsf(y))*(x>=0?1:-1);b=(1-fabsf(x))*(y>=0?1:-1);}uint16_t q[2]={(uint16_t)lroundf(cl(a*.5f+.5f,0,1)*65535),(uint16_t)lroundf(cl(b*.5f+.5f,0,1)*65535)};q[0]=(q[0]>>8)*257;q[1]=(q[1]>>8)*257;memcpy(o,q,4);}
static int vt(M*m,f x,f y,f z,f nx,f ny,f nz,u32 c){if(m->nv==m->cv){m->cv=m->cv?m->cv*2:4096;m->v=realloc(m->v,m->cv*sizeof(V));}V*v=&m->v[m->nv];{f qz=NIV==0?256:NIV==1?64:16;x=roundf(x*qz)/qz;y=roundf(y*qz)/qz;z=roundf(z*qz)/qz;}v->p[0]=x;v->p[1]=y;v->p[2]=z;oct(nx,ny,nz,v->n);memcpy(v->c,&c,4);return m->nv++;}
static void ti(M*m,int a,int b,int c){if(m->ni+3>m->ci){m->ci=m->ci?m->ci*2:16384;m->i=realloc(m->i,m->ci*4);}m->i[m->ni++]=a;m->i[m->ni++]=b;m->i[m->ni++]=c;}
#define RGB(r,g,b,a) ((u32)(r)|(u32)(g)<<8|(u32)(b)<<16|(u32)(a)<<24)
static M MS;static int*HV;static int HC;typedef struct{int x,z,r,v,s;}HE;static HE*HL;static int HN;static f TX,TZ,TT;
/* point du decoupage : position dans la tuile, champs */
typedef struct{double x,z;f d,s,y;}Q;
static void norm(f x,f z,f*n){f e=NIV==0?1.2f:CB*.7f,a,b,d,s;f h[4];sol(x+e,z,&d,&s,h);sol(x-e,z,&d,&s,h+1);sol(x,z+e,&d,&s,h+2);sol(x,z-e,&d,&s,h+3);a=(h[1]-h[0])/(2*e);b=(h[3]-h[2])/(2*e);f l=sqrtf(a*a+b*b+1);n[0]=a/l;n[1]=1/l;n[2]=b/l;}
static f haus(const Q*q){return .14f*cl(-q->s/1.1f,0,1);}
static int pt(const Q*q,int r){int a=lround(q->x*512),b=lround(q->z*512);u32 h=(a*73856093u^b*19349663u^r*83492791u)&(HC-1);for(int k=HV[h];k>=0;k=HL[k].s)if(HL[k].x==a&&HL[k].z==b&&HL[k].r==r)return HL[k].v;
 f n[3]={0,1,0},x=q->x,z=q->z,y=q->y;u32 c;if(r==3){f p=cl(-y*8,0,255);y=0;/* eau : la couleur suit la profondeur */f hh=hb(x,z);p=cl(-hh*9,NIV>=3?34:0,255);/* de loin, une riviere etroite garde une couleur unie */c=RGB((int)p,0,0,128);}else{norm(x,z,n);if(r==0)c=RGB(0,0,0,0);else if(r==1)c=RGB(84,87,97,255);else{c=RGB(226,214,192,255);y+=haus(q);}}
 int v=vt(&MS,x-TX,y,z-TZ,n[0],n[1],n[2],c);if(HN%65536==0)HL=realloc(HL,(HN+65536)*sizeof(HE));HL[HN]=(HE){a,b,r,v,HV[h]};HV[h]=HN++;return v;}
static void inter(const Q*a,const Q*b,int k,Q*o){/* meme calcul des deux cotes */if(a->x>b->x||(a->x==b->x&&a->z>b->z)){const Q*t=a;a=b;b=t;}f u=k==0?a->d:k==1?a->s:a->y,v=k==0?b->d:k==1?b->s:b->y;double t=(double)u/((double)u-v);o->x=a->x+(b->x-a->x)*t;o->z=a->z+(b->z-a->z)*t;o->d=a->d+(b->d-a->d)*t;o->s=a->s+(b->s-a->s)*t;o->y=a->y+(b->y-a->y)*t;if(k==0)o->d=0;else if(k==1)o->s=0;else o->y=0;}
static int coupeP(const Q*p,int n,int k,Q*pos,int*np,Q*neg,int*nn){*np=*nn=0;for(int i=0;i<n;i++){const Q*a=&p[i],*b=&p[(i+1)%n];f u=k==0?a->d:k==1?a->s:a->y,v=k==0?b->d:k==1?b->s:b->y;if(u>=0)pos[(*np)++]=*a;if(u<=0)neg[(*nn)++]=*a;if((u>0&&v<0)||(u<0&&v>0)){Q o;inter(a,b,k,&o);pos[(*np)++]=o;neg[(*nn)++]=o;}}
 int A=0,C=0;for(int i=0;i<*np;i++)A|=(k==0?pos[i].d:k==1?pos[i].s:pos[i].y)>0;for(int i=0;i<*nn;i++)C|=(k==0?neg[i].d:k==1?neg[i].s:neg[i].y)<0;if(!C)*nn=0;if(!A&&C)*np=0;return 0;}
static f SKI;
/* ---------- inspecteur : chaque bord de triangle du sol doit avoir exactement deux voisins, a la meme hauteur ---------- */
static uint64_t*EK;static long NE_,CE_;static uint64_t hq(const Q*a){uint64_t x=(uint64_t)(lround(a->x*256)+1000),z=(uint64_t)(lround(a->z*256)+1000),y=(uint64_t)(lround(fmax(a->y,-2)*100)+1000);return (x*0x9E3779B97F4A7C15ull)^(z*0xC2B2AE3D27D4EB4Full)^(y*0x165667B19E3779F9ull);}
static void arete(const Q*a,const Q*b){if(a->x==b->x&&a->z==b->z)return;Q p=*a,q=*b;if(p.y<0)p.y=0;if(q.y<0)q.y=0;if(NE_==CE_){CE_=CE_?CE_*2:1<<20;EK=realloc(EK,CE_*8);}EK[NE_++]=hq(&p)+hq(&q);}
static int cu(const void*a,const void*b){uint64_t x=*(uint64_t*)a,y=*(uint64_t*)b;return x<y?-1:x>y;}
static void inspecte(long bord){qsort(EK,NE_,8,cu);long seul=0,trop=0,ok=0;for(long i=0;i<NE_;){long j=i;while(j<NE_&&EK[j]==EK[i])j++;if(j-i==1)seul++;else if(j-i==2)ok++;else trop++;i=j;}fprintf(stderr,"   inspecteur : %ld bords bien cousus, %ld bords ouverts (%ld normaux au bord de la zone), %ld en trop\n",ok,seul,bord,trop);NE_=0;}
static long BORD;static f BX0,BX1,BZ0,BZ1;
static void poly(const Q*p0,int n0,int r){if(n0<3)return;Q p[24];int n=0,id[24];/* un point que le voisin a pose sur le bord commun est repris ici aussi */
 for(int i=0;i<n0;i++){const Q*a=&p0[i],*b=&p0[(i+1)%n0];p[n++]=*a;Q o[2];int m=0;int bd=a->d==0&&b->d==0,bs=NIV<2&&a->s==0&&b->s==0;if(r==1&&bd&&NIV<2&&((a->s>0&&b->s<0)||(a->s<0&&b->s>0)))inter(a,b,1,&o[m++]);if((r==1&&bd)||(r==2&&bs)){if((a->y>0&&b->y<0)||(a->y<0&&b->y>0)){if(!m||r!=1)inter(a,b,2,&o[m++]);else{const Q*g=a->s>0?a:b;if((g->y>0)!=(o[0].y>0)&&o[0].y!=0)inter(g,&o[0],2,&o[m++]);}}}
  if(m==2&&hypot(o[0].x-a->x,o[0].z-a->z)>hypot(o[1].x-a->x,o[1].z-a->z)){Q t=o[0];o[0]=o[1];o[1]=t;}for(int k=0;k<m;k++)p[n++]=o[k];}
 for(int i=0;i<n;i++)id[i]=pt(&p[i],r);for(int i=1;i+1<n;i++)if(id[0]!=id[i]&&id[i]!=id[i+1]&&id[0]!=id[i+1])ti(&MS,id[0],id[i],id[i+1]);
 for(int i=0;i<n;i++){const Q*a=&p[i],*b=&p[(i+1)%n];if(a->x==b->x&&a->z==b->z)continue;arete(a,b);if((a->x==BX0&&b->x==BX0)||(a->x==BX1&&b->x==BX1)||(a->z==BZ0&&b->z==BZ0)||(a->z==BZ1&&b->z==BZ1))BORD++;
  if(r==2&&a->d==0&&b->d==0){f ha=haus(a),hh=haus(b);if(ha>.001f||hh>.001f){/* bordure arrondie de trottoir : elle passe un peu sous le bord des dalles, sinon des trous d'un pixel font des points noirs */f dx=b->x-a->x,dz=b->z-a->z,l=hypotf(dx,dz),nx=dz/l,nz=-dx/l;/* vers la chaussee */u32 c=RGB(232,226,212,255);int q[4]={vt(&MS,a->x-TX,a->y,a->z-TZ,nx,.35f,nz,c),vt(&MS,b->x-TX,b->y,b->z-TZ,nx,.35f,nz,c),vt(&MS,b->x-TX-nx*.035f,b->y+hh+.004f,b->z-TZ-nz*.035f,nx*.4f,1,nz*.4f,c),vt(&MS,a->x-TX-nx*.035f,a->y+ha+.004f,a->z-TZ-nz*.035f,nx*.4f,1,nz*.4f,c)};ti(&MS,q[0],q[1],q[2]);ti(&MS,q[0],q[2],q[3]);}}
  /* jupe : ferme la vue entre deux niveaux de detail */
  int B=(a->x==TX&&b->x==TX)||(a->x==TX+TT&&b->x==TX+TT)||(a->z==TZ&&b->z==TZ)||(a->z==TZ+TT&&b->z==TZ+TT);if(B&&r!=3){V va=MS.v[id[i]],vb=MS.v[id[(i+1)%n]];int q0=vt(&MS,0,0,0,0,1,0,0),q1=vt(&MS,0,0,0,0,1,0,0);va.p[1]-=SKI;vb.p[1]-=SKI;MS.v[q0]=va;MS.v[q1]=vb;ti(&MS,id[(i+1)%n],id[i],q0);ti(&MS,id[(i+1)%n],q0,q1);}}}
static void triangle(int*a,int*b,int*c){Q p[3];int*t[3]={a,b,c};for(int i=0;i<3;i++){long k=IX(t[i][0],t[i][1]);p[i]=(Q){(double)t[i][0]*CE,(double)t[i][1]*CE,GD[k],GSs[k],GY[k]};}
 Q A[12],C[12],E[12],F[12],G[12],H[12];int na,nc,ne,nf,ng,nh;coupeP(p,3,0,A,&na,C,&nc);poly(C,nc,1);if(!na)return;if(NIV<2){coupeP(A,na,1,E,&ne,F,&nf);poly(F,nf,2);}else{memcpy(E,A,sizeof A);ne=na;}if(!ne)return;coupeP(E,ne,2,G,&ng,H,&nh);poly(G,ng,0);poly(H,nh,3);}
static void rec(int*a,int*b,int*c){/* c : sommet de l'angle droit, a-b : grand cote */int m[2]={(a[0]+b[0])/2,(a[1]+b[1])/2};if((abs(a[0]-c[0])+abs(a[1]-c[1]))>1||abs(a[0]-b[0])+abs(a[1]-b[1])>2){}
 int pair=((a[0]+b[0])&1)==0&&((a[1]+b[1])&1)==0;if(pair&&AC[IX(m[0],m[1])]){rec(c,a,m);rec(b,c,m);}else triangle(a,b,c);}
/* ---------- maisons, arbres ---------- */
static f*HO;static int NH;static f*AR;static int NA;static f*MO;static int NM;static u32*HG,*HGs;/* grille de 64 m */
static u8*COL;
static f solY(f x,f z,f*d,f*s){f a,b,y;sol(x,z,&a,&b,&y);if(d)*d=a;if(s)*s=b;if(a>=0&&b<0)y+=.14f*cl(-b/1.1f,0,1);return y;}
static f AN_=0;static int CL_=0;/* numero de la maison, de 1 a 499, range dans la hauteur de facade : le jeu peut enlever une maison entiere, et elle seule *//* annee ou la maison arrive : 1000 par an apres 1900, range dans la coordonnee de facade */
static int vb(MB*m,f x,f y,f z,f nx,f ny,f nz,u32 c,f u,f v){if(m->nv==m->cv){m->cv=m->cv?m->cv*2:4096;m->v=realloc(m->v,m->cv*sizeof(VB));}VB*q=&m->v[m->nv];{f qz=NIV==0?256:NIV==1?64:16;x=roundf(x*qz)/qz;y=roundf(y*qz)/qz;z=roundf(z*qz)/qz;}q->p[0]=x;q->p[1]=y;q->p[2]=z;q->p[0]+=0;f l=sqrtf(nx*nx+ny*ny+nz*nz);oct(nx/l,ny/l,nz/l,q->n);memcpy(q->c,&c,4);q->uv[0]=u+1000*AN_;q->uv[1]=v+100*CL_;return m->nv++;}
static void tb(MB*m,int a,int b,int c){if(m->ni+3>m->ci){m->ci=m->ci?m->ci*2:16384;m->i=realloc(m->i,m->ci*4);}m->i[m->ni++]=a;m->i[m->ni++]=b;m->i[m->ni++]=c;}
typedef struct{f x,z,co,si,y;f w,l,kl,kr;}R;/* repere d'une maison ; u le long de la facade, v vers la rue */
static void mo(const R*r,f u,f v,f*x,f*z){f t=cl((r->l/2-v)/r->l,0,1.2f);u+=(u<0?r->kl:r->kr)*t*fminf(1,fabsf(u)/(r->w/2));*x=r->x+r->co*u+r->si*v;*z=r->z-r->si*u+r->co*v;}
static int pv(MB*m,const R*r,f u,f y,f v,f nu,f ny,f nv,u32 c,f tu,f tv){f x,z;mo(r,u,v,&x,&z);return vb(m,x-TX,y,z-TZ,r->co*nu+r->si*nv,ny,-r->si*nu+r->co*nv,c,tu,tv);}
static void quad(MB*m,int a,int b,int c,int d){tb(m,a,b,c);tb(m,a,c,d);}
static u32 cf(const f*c,f k,int a){return RGB((int)cl(c[0]*255*k,0,255),(int)cl(c[1]*255*k,0,255),(int)cl(c[2]*255*k,0,255),a);}
static void assise(const f*h,f*y0,f*bas){f co=cosf(h[3]),si=sinf(h[3]),a=h[6]/2,b=h[7]/2;f lo=1e9,av=-1e9,hi=-1e9;for(int i=0;i<9;i++){f u=(i%3-1)*a,v=(i/3-1)*b,y=solY(h[1]+co*u+si*v,h[2]-si*u+co*v,0,0);if(y<lo)lo=y;if(y>hi)hi=y;if(i/3==2&&y>av)av=y;}*y0=fmaxf(av,fminf(hi,av+2.2f))+.06f;*bas=fmaxf(lo,-2)-.5f;}
static void socle(M*m,const f*h,f y0,f bas){R r={h[1],h[2],cosf(h[3]),sinf(h[3]),y0,h[6],h[7],h[9],h[10]};f a=h[6]/2+.06f,b=h[7]/2+.06f,q[4][2]={{-a,b},{a,b},{a,-b},{-a,-b}},nn[4][2]={{0,1},{1,0},{0,-1},{-1,0}};u32 c=RGB(188,178,160,255);for(int i=0;i<4;i++){int j=(i+1)&3;f A[3],B[3],C[3],D[3];mo(&r,q[i][0],q[i][1],&A[0],&A[2]);mo(&r,q[j][0],q[j][1],&B[0],&B[2]);A[1]=B[1]=bas;C[0]=B[0];C[2]=B[2];D[0]=A[0];D[2]=A[2];C[1]=D[1]=y0+.12f;f n[3]={r.co*nn[i][0]+r.si*nn[i][1],0,-r.si*nn[i][0]+r.co*nn[i][1]};int k[4]={vt(m,A[0]-TX,A[1],A[2]-TZ,n[0],0,n[2],c),vt(m,B[0]-TX,B[1],B[2]-TZ,n[0],0,n[2],c),vt(m,C[0]-TX,C[1],C[2]-TZ,n[0],0,n[2],c),vt(m,D[0]-TX,D[1],D[2]-TZ,n[0],0,n[2],c)};ti(m,k[0],k[1],k[2]);ti(m,k[0],k[2],k[3]);}
 f A[3],B[3],C[3],D[3];mo(&r,-a,b,&A[0],&A[2]);mo(&r,a,b,&B[0],&B[2]);mo(&r,a,-b,&C[0],&C[2]);mo(&r,-a,-b,&D[0],&D[2]);f y=y0+.12f;int k[4]={vt(m,A[0]-TX,y,A[2]-TZ,0,1,0,c),vt(m,B[0]-TX,y,B[2]-TZ,0,1,0,c),vt(m,C[0]-TX,y,C[2]-TZ,0,1,0,c),vt(m,D[0]-TX,y,D[2]-TZ,0,1,0,c)};ti(m,k[0],k[1],k[2]);ti(m,k[0],k[2],k[3]);}
static void maison(MB*m,const f*h,int det,f gr){AN_=(f)(((int)h[19])/2);CL_=1+(int)((lround(h[1]*4)*73+lround(h[2]*4)*179)%499);f y0,bas;assise(h,&y0,&bas);R r={h[1],h[2],cosf(h[3]),sinf(h[3]),y0,h[6]*gr,h[7]*gr,gr>1?0:h[9],gr>1?0:h[10]};f a=r.w/2,b=r.l/2,H=h[8]*(gr>1?1.25f:1),y1=y0+H;u32 cm=cf(h+11,1,255),ct=cf(h+14,1,128);int k=h[17];
 f c=det==0&&a>1.6f&&b>1.6f?.62f:0;/* coins arrondis */
 f pu[8],pw[8];int n=0;if(c>0){f q[8][2]={{-a+c,b},{a-c,b},{a,b-c},{a,-b+c},{a-c,-b},{-a+c,-b},{-a,-b+c},{-a,b-c}};for(;n<8;n++){pu[n]=q[n][0];pw[n]=q[n][1];}}else{f q[4][2]={{-a,b},{a,b},{a,-b},{-a,-b}};for(;n<4;n++){pu[n]=q[n][0];pw[n]=q[n][1];}}
 f per=0;f etg=fmaxf(1,roundf(H/3.1f));f base=det==0&&AN_<1?y0-.05f:bas;for(int i=0;i<n;i++){int j=(i+1)%n;f du=pu[j]-pu[i],dv=pw[j]-pw[i],L=hypotf(du,dv),nu=-dv/L*-1,nv=du/L;nu=-dv/L;/* normale vers l'exterieur */int coin=c>0&&(i&1);f n0u=nu,n0v=nv,n1u=nu,n1v=nv;if(coin){f s=.7071f;(void)s;f d0u=0,d0v=0,d1u=0,d1v=0;int p=(i+7)%8,q=(i+2)%8;(void)q;f au=pu[i]-pu[p],av=pw[i]-pw[p],al=hypotf(au,av);d0u=-av/al;d0v=au/al;int e=(j+1)%8;f bu=pu[e]-pu[j],bv=pw[e]-pw[j],bl=hypotf(bu,bv);d1u=-bv/bl;d1v=bu/bl;n0u=d0u;n0v=d0v;n1u=d1u;n1v=d1v;}
  if(!coin){n0u=-n0u;n1u=-n1u;}/* repere u vers la droite, v vers la rue ; l'angle arrondi a deja ses deux normales vers dehors */n0u=dv/L*(coin?0:1)+(coin?n0u:0);n1u=dv/L*(coin?0:1)+(coin?n1u:0);n0v=coin?n0v:-du/L;n1v=coin?n1v:-du/L;if(!coin){n0u=-n0u;n1u=-n1u;n0v=-n0v;n1v=-n1v;}
  f u0=coin?-50:0,u1=coin?-50:fmaxf(1,roundf(L/2.5f));int A=pv(m,&r,pu[i],base,pw[i],n0u,0,n0v,cm,u0,(base-y0)/3.1f),B=pv(m,&r,pu[j],base,pw[j],n1u,0,n1v,cm,u1,(base-y0)/3.1f),C=pv(m,&r,pu[j],y1,pw[j],n1u,0,n1v,cm,u1,etg),D=pv(m,&r,pu[i],y1,pw[i],n0u,0,n0v,cm,u0,etg);quad(m,A,B,C,D);per+=L;}
 #define PT(u,y,v,nu,ny,nv,c) pv(m,&r,u,y,v,nu,ny,nv,c,-90,0)
 f o=gr>1?0:.35f;if(k==0){/* toit plat : rebord */f e=.3f;u32 cr=cf(h+11,1.06f,128);f A=a+.12f,B=b+.12f,yb=y1-.25f,yh=y1+.45f;f q[4][2]={{-A,B},{A,B},{A,-B},{-A,-B}},nn[4][2]={{0,1},{1,0},{0,-1},{-1,0}};for(int i=0;i<4;i++){int j=(i+1)&3;f*p=q[i],*s=q[j],*z=nn[i];int a0=PT(p[0],yb,p[1],z[0],0,z[1],cr),b0=PT(s[0],yb,s[1],z[0],0,z[1],cr),c0=PT(s[0],yh,s[1],z[0],.8f,z[1],cr),d0=PT(p[0],yh,p[1],z[0],.8f,z[1],cr);quad(m,a0,b0,c0,d0);}
   int a0=PT(-A,yh,B,0,1,0,ct),b0=PT(A,yh,B,0,1,0,ct),c0=PT(A,yh,-B,0,1,0,ct),d0=PT(-A,yh,-B,0,1,0,ct);quad(m,a0,b0,c0,d0);(void)e;return;}
 f A=a+o,B=b+o,yb=y1,yt=y1;if(!(r.kl||r.kr)){}else A=a;
 if(k==3){/* comble a la Mansart */f in=1.0f,mh=2.6f;f q[4][2]={{-A,B},{A,B},{A,-B},{-A,-B}},nn[4][2]={{0,1},{1,0},{0,-1},{-1,0}},g=1;for(int i=0;i<4;i++){int j=(i+1)&3;f*p=q[i],*s=q[j],*z=nn[i];int a0=PT(p[0],yb,p[1],z[0],.35f,z[1],ct),b0=PT(s[0],yb,s[1],z[0],.35f,z[1],ct),c0=PT(s[0]-in*(s[0]>0?1:-1)*g,yb+mh,s[1]-in*(s[1]>0?1:-1),z[0],.5f,z[1],ct),d0=PT(p[0]-in*(p[0]>0?1:-1)*g,yb+mh,p[1]-in*(p[1]>0?1:-1),z[0],.5f,z[1],ct);quad(m,a0,b0,c0,d0);}A-=in;B-=in;yt=yb+mh;}
 int zz=(((int)h[19])&1);f pe=k==3?.25f:cl(h[18],.2f,1.3f);
 /* de pres : toits bombes comme les modeles, avec un faitage doux */
 if(det==0&&k!=3){enum{Q=4};f T[Q+1]={0,.28f,.55f,.8f,1};
  #define BO_(s) (.42f*(s)+.58f*(1.5f*(s)-.5f*(s)*(s)*(s)))
  #define DBO_(s) (.42f+.58f*(1.5f-1.5f*(s)*(s)))
  if(k==2){f sp=fminf(A,B),rh=pe*sp+.12f,ru=A>B?A-B:0,rv=B>A?B-A:0,rc=fminf(.8f+o,sp*.6f);f e[16][4];int n_=0;/* contour aux coins ronds */for(int c_=0;c_<4;c_++){f cx=(c_==0||c_==3?1:-1)*(A-rc),cz=(c_<2?1:-1)*(B-rc);for(int q=0;q<4;q++){f an=c_*1.5708f+q*.5236f;e[n_][0]=cx+rc*cosf(an);e[n_][1]=cz+rc*sinf(an);e[n_][2]=cosf(an);e[n_][3]=sinf(an);n_++;}}
   int av[16];for(int i=0;i<=Q;i++){int cu[16];f s=T[i],dy=DBO_(s)*rh/sp;for(int j=0;j<16;j++){f qx=cl(e[j][0],-ru,ru),qz=cl(e[j][1],-rv,rv),x=e[j][0]+(qx-e[j][0])*s,z=e[j][1]+(qz-e[j][1])*s,nx=e[j][0]-qx,nz=e[j][1]-qz,l=hypotf(nx,nz)+1e-4f;cu[j]=PT(x,yt-.1f+rh*BO_(s),z,nx/l*dy,1,nz/l*dy,ct);}if(i)for(int j=0;j<16;j++){int j2=(j+1)&15;quad(m,av[j2],av[j],cu[j],cu[j2]);}memcpy(av,cu,sizeof cu);}
   int b0[16];u32 cb=cf(h+14,.72f,128);for(int j=0;j<16;j++)b0[j]=PT(e[j][0],yt-.32f,e[j][1],e[j][2],-.2f,e[j][3],cb);for(int j=0;j<16;j++){int j2=(j+1)&15;int c0=PT(e[j][0],yt-.1f,e[j][1],e[j][2],.2f,e[j][3],cb),c1=PT(e[j2][0],yt-.1f,e[j2][1],e[j2][2],.2f,e[j2][3],cb);quad(m,b0[j2],b0[j],c0,c1);}return;}
  f W=zz?A:B,L_=zz?B:A,w0=zz?a:b,l0=zz?b:a,dr=o*pe*.6f,yb0=yb-dr+.1f,rh=yb+pe*w0+.18f-yb0;
  #define PZ(s,d,y,l_,ns,ny,nl,c) (zz?PT((s)*(d),y,l_,(s)*(ns),ny,nl,c):PT(l_,y,(s)*(d),nl,ny,(s)*(ns),c))
  u32 cb=cf(h+14,.72f,128);for(int s=-1;s<=1;s+=2){int p0=0,p1=0;for(int i=0;i<=Q;i++){f t_=T[i],d=W*(1-t_),y=yb0+rh*BO_(t_),dy=DBO_(t_)*rh/W;if(i==Q)dy*=.3f;int q0=PZ(s,d,y,-L_,dy,1,0,ct),q1=PZ(s,d,y,L_,dy,1,0,ct);if(i){if((s>0)!=(zz!=0))quad(m,p0,p1,q1,q0);else quad(m,p1,p0,q0,q1);}p0=q0;p1=q1;}
   {int e0=PZ(s,W,yb0-.2f,-L_,1,-.2f,0,cb),e1=PZ(s,W,yb0-.2f,L_,1,-.2f,0,cb),f0=PZ(s,W,yb0,-L_,1,.3f,0,cb),f1=PZ(s,W,yb0,L_,1,.3f,0,cb);if((s>0)!=(zz!=0))quad(m,e0,e1,f1,f0);else quad(m,e1,e0,f0,f1);}
   /* pignon rond, et la tranche du toit */int c0=zz?PT(0,y1-.25f,s*l0,0,0,s,cm):PT(s*l0,y1-.25f,0,s,0,0,cm),g0=-1;/* le pignon commence et finit au ras du mur : plus de jour sous le toit */for(int i=-Q-1;i<=Q+1;i++){int hors=i<-Q||i>Q;f t_=hors?0:T[Q-(i<0?-i:i)],d=(i<0?-1:1)*W*(1-t_);if(fabsf(d)>w0)d=d<0?-w0:w0;f y=hors?y1-.25f:fmaxf(y1,yb0+rh*BO_(1-fabsf(d)/W)-.03f);int g=zz?PT(d,y,s*l0,0,0,s,cm):PT(s*l0,y,d,s,0,0,cm);if(g0>=0){if((s>0)==(zz!=0))tb(m,c0,g0,g);else tb(m,c0,g,g0);}g0=g;}
   int r0=-1,r1=-1;for(int i=-Q;i<=Q;i++){f t_=T[Q-(i<0?-i:i)],d=(i<0?-1:1)*W*(1-t_),y=yb0+rh*BO_(t_);int u0=zz?PT(d,y-.2f,s*L_,0,0,s,cb):PT(s*L_,y-.2f,d,s,0,0,cb),u1=zz?PT(d,y,s*L_,0,.3f,s,cb):PT(s*L_,y,d,s,.3f,0,cb);if(r0>=0){if((s>0)==(zz!=0))quad(m,r0,u0,u1,r1);else quad(m,u0,r0,r1,u1);}r0=u0;r1=u1;}}
  return;}
if(k==3||k==2){/* croupes */f sp=fminf(A,B),rh=pe*sp,ru=A>B?A-B:0,rv=B>A?B-A:0,yy=yt+rh;f q[4][2]={{-A,B},{A,B},{A,-B},{-A,-B}},nn[4][2]={{0,1},{1,0},{0,-1},{-1,0}};f lv=1/fmaxf(pe,.05f);for(int i=0;i<4;i++){int j=(i+1)&3;f*p=q[i],*s=q[j],*z=nn[i];f au=p[0]>0?ru:-ru,av=p[1]>0?rv:-rv,bu=s[0]>0?ru:-ru,bv=s[1]>0?rv:-rv;int a0=PT(p[0],yt,p[1],z[0],lv,z[1],ct),b0=PT(s[0],yt,s[1],z[0],lv,z[1],ct),c0=PT(bu,yy,bv,z[0]*.5f,lv,z[1]*.5f,ct);tb(m,a0,b0,c0);if(au!=bu||av!=bv){int d0=PT(au,yy,av,z[0]*.5f,lv,z[1]*.5f,ct);tb(m,a0,c0,d0);}}}
 else{/* deux pans ; bord du toit epais, faitage adouci */f sp=zz?A:B,rh=pe*(zz?a:b),yy=yb+rh,dr=o*pe,lv=1/pe;for(int s=-1;s<=1;s+=2){int a0,b0,c0,d0;if(zz){a0=PT(s*A,yb-dr,s*B,s,lv,0,ct);b0=PT(s*A,yb-dr,-s*B,s,lv,0,ct);c0=PT(0,yy,-s*B,s*.4f,lv,0,ct);d0=PT(0,yy,s*B,s*.4f,lv,0,ct);}else{a0=PT(-s*A,yb-dr,s*B,0,lv,s,ct);b0=PT(s*A,yb-dr,s*B,0,lv,s,ct);c0=PT(s*A,yy,0,0,lv,s*.4f,ct);d0=PT(-s*A,yy,0,0,lv,s*.4f,ct);}quad(m,a0,b0,c0,d0);
   if(det<2&&o>0){/* dessous et tranche */u32 cb=cf(h+14,.72f,128);if(zz){int e=PT(s*A,yb-dr-.16f,s*B,s,-.3f,0,cb),g=PT(s*A,yb-dr-.16f,-s*B,s,-.3f,0,cb),a1=PT(s*A,yb-dr,s*B,s,.2f,0,cb),b1=PT(s*A,yb-dr,-s*B,s,.2f,0,cb);quad(m,e,g,b1,a1);}else{int e=PT(-s*A,yb-dr-.16f,s*B,0,-.3f,s,cb),g=PT(s*A,yb-dr-.16f,s*B,0,-.3f,s,cb),a1=PT(-s*A,yb-dr,s*B,0,.2f,s,cb),b1=PT(s*A,yb-dr,s*B,0,.2f,s,cb);quad(m,e,g,b1,a1);}}
   /* pignon */if(zz){int e=PT(-s*a,y1,s*b,0,0,s,cm),g=PT(s*a,y1,s*b,0,0,s,cm),t=PT(0,yy,s*b,0,0,s,cm);tb(m,e,g,t);}else{int e=PT(s*a,y1,s*b,s,0,0,cm),g=PT(s*a,y1,-s*b,s,0,0,cm),t=PT(s*a,yy,0,s,0,0,cm);tb(m,e,g,t);}}(void)sp;}}
/* ---------- ponts et marques au sol ---------- */
static void bq(M*m,f*a,f*b,f*c,f*d,f*n,u32 k){int q[4];f*p[4]={a,b,c,d};for(int i=0;i<4;i++)q[i]=vt(m,p[i][0]-TX,p[i][1],p[i][2]-TZ,n[0],n[1],n[2],k);ti(m,q[0],q[1],q[2]);ti(m,q[0],q[2],q[3]);}
/* un muret ne traverse jamais la chaussee d'une autre rue : il s'arrete au carrefour */
static long MUR_OUI,MUR_NON;
static int murOk(f x,f z,f y,f ox,f oz,int moi){
 /* pas de vide derriere : pas de muret */{f d,ss,yg;sol(x+ox*1.7f,z+oz*1.7f,&d,&ss,&yg);if(y-yg<.7f)return 0;}
 /* ni la chaussee d'un autre pont */for(int j=0;j<ND;j++){D*o=&DK[j];if(j==moi||o->tun||o->n<2)continue;P*m=&o->p[o->n/2];if(fabsf(m->x-x)>400||fabsf(m->z-z)>400)continue;for(int k=0;k+1<o->n;k++){P*A=&o->p[k],*B=&o->p[k+1];f dx=B->x-A->x,dz=B->z-A->z,l2=dx*dx+dz*dz,px=x-A->x,pz=z-A->z,e=l2>0?cl((px*dx+pz*dz)/l2,0,1):0;if(fabsf(A->y-y)<2.5f&&hypotf(px-dx*e,pz-dz*e)<o->w+.12f)return 0;}}
 int gi=cl(x/GC,0,GX-1),gj=cl(z/GC,0,GZ-1);for(u32 u=GS[gj*GX+gi];u<GS[gj*GX+gi+1];u++){Sg*g=&SG[GI[u]];f px=x-g->ax,pz=z-g->az,e=g->l2>0?cl((px*g->dx+pz*g->dz)/g->l2,0,1):0;if(fabsf(g->ay+g->dy*e-y)<2.5f&&hypotf(px-g->dx*e,pz-g->dz*e)<g->aw+g->dw*e+.12f)return 0;}return 1;}
/* borne ronde au bout d'un muret : jamais d'arete vive */
static void borne(M*m,f x,f y,f z,f r,f h,u32 k){enum{S=10};for(int i=0;i<S;i++){f a0=i*6.2832f/S,a1=(i+1)*6.2832f/S,c0=cosf(a0),s0=sinf(a0),c1=cosf(a1),s1=sinf(a1),am=(a0+a1)/2;f A[3]={x+c0*r,y-.5f,z+s0*r},B[3]={x+c1*r,y-.5f,z+s1*r},C[3]={x+c1*r,y+h,z+s1*r},D[3]={x+c0*r,y+h,z+s0*r},n[3]={cosf(am),0,sinf(am)};bq(m,B,A,D,C,n,k);
  f q=.72f*r,y2=y+h+r*.38f,y3=y+h+r*.55f;f E[3]={x+c1*q,y2,z+s1*q},F[3]={x+c0*q,y2,z+s0*q},T[3]={x,y3,z},n2[3]={cosf(am)*.6f,.8f,sinf(am)*.6f},n3[3]={0,1,0};bq(m,C,D,F,E,n2,k);bq(m,E,F,T,T,n3,k);}}
static void ponts(M*m,int L){static const f mn[6]={0,0,4.5f,12.5f,10,11};for(int i=0;i<ND;i++){D*d=&DK[i];if(d->tun||d->n<2)continue;f w=fmaxf(d->s,mn[L]);if(L>=3&&d->p[0].r<5&&(L>3||d->w<5))continue;P*mi=&d->p[d->n/2];if(mi->x<TX||mi->x>=TX+TT||mi->z<TZ||mi->z>=TZ+TT)continue;int pas=L<2?1:L==2?3:8;f pr[4][3];f acc=0;int etait[2]={0,0};for(int k=0;k<d->n;k+=pas){int k0=k?k-1:0,k1=k<d->n-1?k+1:k;if(k+pas>=d->n&&k<d->n-1)pas=d->n-1-k>0?d->n-1-k:1;f dx=d->p[k1].x-d->p[k0].x,dz=d->p[k1].z-d->p[k0].z,l=hypotf(dx,dz)+1e-6f;dx/=l;dz/=l;f y=d->p[k].y+.03f,ex=0;if(k==0)ex=-2.5f;if(k==d->n-1)ex=2.5f;f x=d->p[k].x+dx*ex,z=d->p[k].z+dz*ex;if(ex!=0&&L<3){f ys=solY(x,z,0,0);if(ys>y-1.2f&&ys<y+1.2f)y=ys+.03f;}f lx=dz,lz=-dx,wb=ex!=0&&L<2?fminf(w,d->w+.02f):w;f q[4][3]={{x+lx*wb,y,z+lz*wb},{x-lx*wb,y,z-lz*wb},{x+lx*wb,y-1,z+lz*wb},{x-lx*wb,y-1,z-lz*wb}};
   if(k){f up[3]={0,1,0},g[3]={lx,0,lz},h[3]={-lx,0,-lz};u32 cr=RGB(84,87,97,255),cp=RGB(216,206,190,255);bq(m,pr[1],pr[0],q[0],q[1],up,cr);f n2[3]={0,-1,0};if(L<3){bq(m,pr[2],pr[3],q[3],q[2],n2,cp);
      for(int c=0;c<2;c++){f*o=c?h:g,sg=c?-1:1;int e=c,b=c+2;f ph=L<2?.95f:.8f,ep=L<2?.32f:.5f;f t0[3]={pr[e][0],pr[e][1]+ph,pr[e][2]},t1[3]={q[e][0],q[e][1]+ph,q[e][2]},i0[3]={pr[e][0]-lx*ep*sg,pr[e][1]+ph,pr[e][2]-lz*ep*sg},i1[3]={q[e][0]-lx*ep*sg,q[e][1]+ph,q[e][2]-lz*ep*sg},j0[3]={i0[0],pr[e][1],i0[2]},j1[3]={i1[0],q[e][1],i1[2]};f inn[3]={-o[0],0,-o[2]};
       int ok=1;for(int e_=0;e_<=4&&ok;e_++){f t_=e_*.25f;ok=murOk(pr[e][0]+(q[e][0]-pr[e][0])*t_-lx*ep*.5f*sg,pr[e][2]+(q[e][2]-pr[e][2])*t_-lz*ep*.5f*sg,pr[e][1],o[0],o[2],i);}
       if(ok)MUR_OUI++;else MUR_NON++;f av[3]={-dx,0,-dz},ar[3]={dx,0,dz};
       if(L<2){f rb=ep*.5f+.07f;if(ok!=etait[c])borne(m,pr[e][0]-lx*ep*.5f*sg,pr[e][1],pr[e][2]-lz*ep*.5f*sg,rb,ph+.1f,cp);if(ok&&k==d->n-1)borne(m,q[e][0]-lx*ep*.5f*sg,q[e][1],q[e][2]-lz*ep*.5f*sg,rb,ph+.1f,cp);}
       if(ok&&!etait[c]){f b0[3]={pr[e][0],pr[e][1],pr[e][2]};if(!c)bq(m,b0,t0,i0,j0,av,cp);else bq(m,j0,i0,t0,b0,av,cp);}
       if(!ok&&etait[c]){f b0[3]={pr[e][0],pr[e][1],pr[e][2]};if(!c)bq(m,j0,i0,t0,b0,ar,cp);else bq(m,b0,t0,i0,j0,ar,cp);}
       if(ok&&k==d->n-1){f b1[3]={q[e][0],q[e][1],q[e][2]};if(!c)bq(m,j1,i1,t1,b1,ar,cp);else bq(m,b1,t1,i1,j1,ar,cp);}
       etait[c]=ok;if(!ok)continue;
       if(!c){bq(m,pr[b],q[b],t1,t0,o,cp);bq(m,t0,t1,i1,i0,up,cp);bq(m,i0,i1,j1,j0,inn,cp);}else{bq(m,q[b],pr[b],t0,t1,o,cp);bq(m,t1,t0,i0,i1,up,cp);bq(m,i1,i0,j0,j1,inn,cp);}}
      acc+=hypotf(d->p[k].x-d->p[k-1].x,d->p[k].z-d->p[k-1].z);if(L<2&&acc>26&&k<d->n-5){acc=0;f gy=hb(x,z);if(gy<-3)gy=-3;if(y-gy>4){/* pile ronde */int S=10;for(int s=0;s<S;s++){f a0=s*6.2832f/S,a1=(s+1)*6.2832f/S,r=1.1f;f A[3]={x+cosf(a0)*r,gy-.6f,z+sinf(a0)*r},B0[3]={x+cosf(a1)*r,gy-.6f,z+sinf(a1)*r},C0[3]={B0[0],y-.9f,B0[2]},D0[3]={A[0],y-.9f,A[2]},nn[3]={cosf((a0+a1)/2),0,sinf((a0+a1)/2)};bq(m,B0,A,D0,C0,nn,cp);}}}}}
   memcpy(pr,q,sizeof q);if(k==d->n-1)break;}}}
static void marques(M*m){for(int i=0;i<NT;i++){T*t=&TR[i];if(t->rg==3&&t->p[0].w<3.5f)continue;f a=0;for(int k=2;k+3<t->n;k++){P*p=&t->p[k];if(p->x<TX||p->x>=TX+TT||p->z<TZ||p->z>=TZ+TT){continue;}if(k%3)continue;P*q=&t->p[k+1];/* pas de trait dans les carrefours */int car=0;{int gi=cl(p->x/GC,0,GX-1),gj=cl(p->z/GC,0,GZ-1);for(u32 u=GS[gj*GX+gi];u<GS[gj*GX+gi+1]&&!car;u++){Sg*g=&SG[GI[u]];if(g->t==i)continue;f px=p->x-g->ax,pz=p->z-g->az,e=g->l2>0?cl((px*g->dx+pz*g->dz)/g->l2,0,1):0;if(hypotf(px-g->dx*e,pz-g->dz*e)<g->aw+p->w+2.5f)car=1;}}if(car)continue;
   f dx=q->x-p->x,dz=q->z-p->z,l=hypotf(dx,dz)+1e-6f;dx/=l;dz/=l;f w=.09f,lx=dz*w,lz=-dx*w;f c[4][3]={{p->x-lx,0,p->z-lz},{p->x+lx,0,p->z+lz},{q->x+lx,0,q->z+lz},{q->x-lx,0,q->z-lz}},up[3]={0,1,0};f ym=-1e9;for(int e=0;e<4;e++){c[e][1]=solY(c[e][0],c[e][2],0,0)+.045f;}(void)ym;(void)a;bq(m,c[0],c[1],c[2],c[3],up,RGB(250,248,240,254));}}}
/* ---------- couleur du sol : meme parcellaire que le jeu actuel, peint une fois pour toutes ---------- */
static u8*CO,*SO_;
static f hu(int a,int b){u32 h=((u32)a*0x27d4eb2du)^((u32)b*0x165667b1u);h=(h^(h>>15))*0x85ebca6bu;h^=h>>13;h*=0xc2b2ae35u;h^=h>>16;return h/4294967296.0f;}
static f vn2(f x,f y){f i=floorf(x),j=floorf(y),a=x-i,b=y-j;f s=a*a*(3-2*a),t=b*b*(3-2*b);int X=i,Y=j;f p=hu(X,Y),q=hu(X+1,Y),u=hu(X,Y+1),v=hu(X+1,Y+1);return p+(q-p)*s+(u-p)*t+(p-q-u+v)*s*t;}
typedef struct{f r,g,b;}RG;static inline RG mx(RG a,RG b,f t){return(RG){a.r+(b.r-a.r)*t,a.g+(b.g-a.g)*t,a.b+(b.b-a.b)*t};}static inline RG mu(RG a,f k){return(RG){a.r*k,a.g*k,a.b*k};}
static inline f bil(const u8*m,int nc,int c,f gx,f gz,int W_,int H_){int i=cl(floorf(gx),0,W_-2),j=cl(floorf(gz),0,H_-2);f u=cl(gx-i,0,1),v=cl(gz-j,0,1);const u8*p=m+(j*W_+i)*nc+c;return((p[0]*(1-u)+p[nc]*u)*(1-v)+(p[W_*nc]*(1-u)+p[W_*nc+nc]*u)*v)/255.f;}
static void parcelle(f x,f z,f reg,f*id,f*bord,f*chem,f*rv,f*cx,f*cz){static const f Pz[9][2]={{300,150},{140,90},{320,160},{190,110},{170,110},{200,150},{95,60},{115,55},{95,60}};int q=cl(roundf(reg),0,8);f L=Pz[q][0],Wd=Pz[q][1];f wx=x+(vn2(x/310,z/310)-.5f)*70,wz=z+(vn2(x/310+17,z/310+5)-.5f)*70,TZ_=1700,ti=floorf(wx/TZ_),tj=floorf(wz/TZ_),ang=hu(ti,tj)*3.1416f,ca=cosf(ang),sa=sinf(ang),u=wx*ca+wz*sa,v=-wx*sa+wz*ca,cu=floorf(u/L),fu=u/L-cu,vv=v/Wd+hu(cu,77),cv=floorf(vv),fv=vv-cv;*id=hu(cu,(int)cv*7+13);f eu=fminf(fu,1-fu)*L,hl=.5f;if(hu(cu,(int)cv+911)<.45f){int hf=fu>=.5f;hl=hf?.75f:.25f;*id=hu((int)cu*2+hf,(int)cv*7+29);eu=fminf(eu,fabsf(fu-.5f)*L);}f uc=(cu+hl)*L,vc=(cv+.5f-hu(cu,77))*Wd;*cx=uc*ca-vc*sa;*cz=uc*sa+vc*ca;f ev=fminf(fv,1-fv)*Wd,fx=wx/TZ_-ti,fz=wz/TZ_-tj;*bord=fminf(eu,ev);*chem=fminf(fminf(fx,1-fx),fminf(fz,1-fz))*TZ_;*rv=v;}
static u8*URB_;/* sol pave et pelouses des villes, tous les 2 m */
/* villes refaites : sol peint par le plan de la ville (pelouse, dalles, plage), un point par metre */
static u8*PB_;static int PBW,PBH;static f PBX,PBZ,PBP;
static void lisPeint(void){char q[500];snprintf(q,500,"%s/peint.bin",DIR);FILE*F=fopen(q,"rb");if(!F)return;int h[2];f o[3];if(fread(h,8,1,F)!=1||fread(o,12,1,F)!=1)return;PBW=h[0];PBH=h[1];PBX=o[0];PBZ=o[1];PBP=o[2];PB_=malloc((size_t)PBW*PBH*3);if(fread(PB_,(size_t)PBW*PBH*3,1,F)!=1){free(PB_);PB_=0;}fclose(F);}
/* squares des autres villes : pelouse ronde */
static f*PC_;static int NPC,PCL[256],NPL;static void presParcs(f x0,f z0,f t){NPL=0;for(int i=0;i<NPC&&NPL<256;i++)if(PC_[i*3]>x0-30&&PC_[i*3]<x0+t+30&&PC_[i*3+1]>z0-30&&PC_[i*3+1]<z0+t+30)PCL[NPL++]=i;}
static RG pave(f x,f z,f px){f k=.965f+.07f*vn2(x*.12f,z*.12f);if(px<3){int a=floorf(x/6),b=floorf(z/6);k*=.975f+.05f*hu(a*131+b*17,5);}return (RG){.845f*k,.795f*k,.705f*k};}
static int refait(f x,f z,f*v){if(!PB_)return 0;f u=(x-PBX)/PBP-.5f,w=(z-PBZ)/PBP-.5f;if(u<0||w<0||u>=PBW-1||w>=PBH-1)return 0;int i=u,j=w;u-=i;w-=j;const u8*a=PB_+(j*PBW+i)*3,*b=a+PBW*3;for(int k=0;k<3;k++)v[k]=((a[k]*(1-u)+a[k+3]*u)*(1-w)+(b[k]*(1-u)+b[k+3]*u)*w)/255;return 1;}
static RG peint(f x,f z,f px){f h=hb0(x,z),e=12,sx=(hb0(x+e,z)-hb0(x-e,z))/(2*e),sz=(hb0(x,z+e)-hb0(x,z-e))/(2*e),sl=1-1/sqrtf(sx*sx+sz*sz+1);f gx=x/50,gz=z/50;f d1=vn2(x*.05f,z*.05f),d2=vn2(x*.23f,z*.23f);int gi=cl(roundf(gx),0,SOX-1),gj=cl(roundf(gz),0,SOZ-1);const u8*so=SO_+(gj*SOX+gi)*4;f cls=roundf(so[1]/20.f),reg=roundf(so[0]/25.f),plage=bil(SO_,4,3,gx,gz,SOX,SOZ),foret=bil(SO_,4,2,gx,gz,SOX,SOZ),ville=bil(CO,4,3,x/25,z/25,COX,COZ);if(URB_&&x>4&&z>4&&x<LX-4&&z<LZ-4)ville=fmaxf(ville,bil(URB_,2,0,x/2-.5f,z/2-.5f,URX,URZ));f gazon=URB_&&x>4&&z>4&&x<LX-4&&z<LZ-4?bil(URB_,2,1,x/2-.5f,z/2-.5f,URX,URZ):0;
 f beach=(1-sst(1.35f,2.05f,h+(d2-.5f)*.5f))*plage;RG c=mx(mx((RG){.45f,.68f,.26f},(RG){.6f,.77f,.32f},d1),(RG){.34f,.56f,.21f},sst(.45f,.85f,vn2(x*.03f+5,z*.03f+5)));c=mu(c,.96f);
 int azu=reg==8||reg==6;(void)azu;f fw=foret+(vn2(x*.03f,z*.03f)-.5f)*.35f;
 if(cls>.5f&&h>.6f){f id,ed,tr,rv,cx,cz;parcelle(x,z,reg,&id,&ed,&tr,&rv,&cx,&cz);{int a=cl(roundf(cx/50),0,SOX-1),b=cl(roundf(cz/50),0,SOZ-1);f c2=roundf(SO_[(b*SOX+a)*4+1]/20.f);if(c2>.5f&&c2<7.5f)cls=c2;}if(cls>7.5f&&cls<8.5f&&fw<.5f)cls=2;if(fw>.5f)cls=8;int pro=reg==7,cha=reg==2;RG soil=pro?(RG){.72f,.56f,.4f}:cha?(RG){.74f,.68f,.54f}:(RG){.56f,.44f,.32f},cr;int k;
  if(cls<1.5f)k=pro?(id<.3f?7:id<.5f?1:id<.62f?8:id<.78f?9:10):(id<.35f?1:id<.5f?2:id<.62f?3:id<.76f?4:id<.88f?5:6);else if(cls<2.5f)k=6;else if(cls<3.5f)k=id<.72f?6:id<.86f?11:1;else if(cls<4.5f)k=id<.82f?7:1;else if(cls<5.5f)k=id<.62f?8:id<.82f?1:10;else if(cls<6.5f)k=id<.6f?9:id<.75f?7:10;else if(cls<7.5f)k=12;else if(cls<8.5f)k=13;else if(cls<9.5f)k=14;else k=pro?15:6;
  f vr=hu((int)(id*9973),3)-.5f;int rg=0;f rp=1.8f;RG ra=soil,rb=soil;switch(k){case 1:cr=(RG){.84f,.73f,.38f};break;case 2:cr=(RG){.80f,.77f,.46f};break;case 3:cr=(RG){.72f,.74f,.32f};break;case 4:cr=(RG){.36f,.56f,.26f};break;case 5:cr=soil;rg=1;rp=5;ra=mu(soil,.88f);rb=mu(soil,1.06f);break;case 6:cr=mx((RG){.5f,.66f,.3f},(RG){.62f,.70f,.36f},id);break;case 7:rg=1;rp=7;ra=(RG){.3f,.46f,.2f};cr=soil;break;case 8:rg=1;rp=6;ra=(RG){.5f,.37f,.78f};rb=(RG){.62f,.6f,.42f};cr=ra;break;case 9:cr=(RG){.66f,.64f,.44f};break;case 10:cr=(RG){.64f,.64f,.42f};break;case 11:cr=(RG){.52f,.64f,.35f};break;case 12:cr=mx((RG){.5f,.52f,.34f},(RG){.78f,.76f,.68f},sst(.62f,.72f,vn2(x*.08f,z*.08f)));break;case 13:cr=mx((RG){.31f,.43f,.22f},(RG){.37f,.48f,.26f},vn2(x*.05f,z*.05f));break;case 14:cr=mx((RG){.52f,.64f,.36f},(RG){.62f,.68f,.42f},vn2(x*.02f,z*.02f));break;default:cr=mx((RG){.62f,.67f,.55f},(RG){.42f,.6f,.64f},sst(.55f,.62f,vn2(x*.012f,z*.012f)));}
  cr=mu(cr,1+vr*.14f);{f lu=cr.r*.3f+cr.g*.55f+cr.b*.15f;cr=mx((RG){lu,lu,lu},cr,1.22f);}if(rg){f s=sinf(rv*6.2832f/rp);cr=px*2.5f<rp?mx(rb,ra,sst(-.2f,.35f,s)):mx(rb,ra,.47f);}
  static const f La[9]={150,90,160,110,110,150,60,55,60};f w=fminf(fmaxf(px,.6f),La[(int)cl(reg,0,8)]*.085f);/* vue de loin, une haie ne mange jamais un petit champ */if(cls>2.5f&&cls<3.5f)cr=mx(px>8?(RG){.33f,.50f,.23f}:(RG){.2f,.37f,.16f},cr,sst(w,w*2,ed));else if(k<13)cr=mx((RG){.5f,.6f,.33f},cr,sst(w*.7f,w*1.6f,ed));if(cls<6.5f&&k<13&&px<9)cr=mx((RG){.74f,.65f,.48f},cr,sst(fmaxf(1.4f,px*.6f),fmaxf(2.3f,px*1.3f),tr));
  f fa=(1-sst(.16f,.3f,sl))*(1-beach);if(cls>7.5f&&cls<9.5f)fa=1-sst(.45f,.6f,sl);c=mx(c,cr,fa*(1-sst(.05f,.35f,ville)));}
 if(gazon>.01f)c=mx(c,mx((RG){.45f,.65f,.30f},(RG){.53f,.71f,.34f},d1),gazon);/* dans une grande ville, ce qui n'est pas pave est une pelouse, jamais un champ */
 c=mx(c,(RG){.90f,.82f,.62f},beach*(1-sst(.3f,.5f,sl)));f alt=h/3.4f,rk=fmaxf(sst(.42f,.6f,sl)*sst(20,50,alt),sst(112,146,alt));c=mx(c,(RG){.60f,.58f,.54f},rk*.85f);c=mx(c,(RG){.94f,.96f,.98f},sst(160,190,alt)*(1-sst(.55f,.8f,sl)*.5f));
 /* villes : sol de dalles couleur sable */{f v[3];if(refait(x,z,v)){f s=v[0]+v[1]+v[2],k=sst(.15f,.6f,s);/* la ville refaite : dalles claires partout, pelouse dans les parcs seulement */RG d=pave(x,z,px),g=mx((RG){.47f,.67f,.31f},(RG){.55f,.73f,.35f},d1),p=mx((RG){.83f,.79f,.72f},(RG){.76f,.74f,.70f},d2);if(s>.01f){RG n={(d.r*v[1]+g.r*v[0]+p.r*v[2])/s,(d.g*v[1]+g.g*v[0]+p.g*v[2])/s,(d.b*v[1]+g.b*v[0]+p.b*v[2])/s};c=mx(c,n,k);}return c;}}c=mx(c,pave(x,z,px),sst(.25f,.75f,ville));for(int i=0;i<NPL;i++){f*q=PC_+PCL[i]*3,d=hypotf(x-q[0],z-q[1]);if(d<q[2]+2)c=mx(c,mx((RG){.47f,.67f,.31f},(RG){.55f,.73f,.35f},d1),1-sst(q[2]-1.5f,q[2]+1,d));}return c;}
static void image(u8*p0){f px=TT/127;presParcs(TX,TZ,TT);
 #pragma omp parallel for schedule(dynamic,8)
 for(int j=0;j<128;j++){u8*p=p0+j*384;for(int i=0;i<128;i++){f x=TX+i*px,z=TZ+j*px;RG c={0,0,0};int n=NIV==0?2:NIV<3?3:2;/* chaque point est la moyenne de sa case : plus d'escaliers au bord des champs */for(int a=0;a<n*n;a++){RG q=peint(x+((a%n+.5f)/n-.5f)*px*1.3f,z+((a/n+.5f)/n-.5f)*px*1.3f,px);c.r+=q.r/(n*n);c.g+=q.g/(n*n);c.b+=q.b/(n*n);}p[0]=((int)(cl(c.r,0,1)*63))*255/63;p[1]=((int)(cl(c.g,0,1)*63))*255/63;p[2]=((int)(cl(c.b,0,1)*63))*255/63;p+=3;}}}
/* ---------- ecriture ---------- */
static FILE*FO;static long OFF;typedef struct{int L,i,j;f y0,y1;u32 off,sz,raw;u32 nv,ni,bv,bi,na,nh,ns;}TI;static TI*IDX;static int NI;
static int sf(const void*a,const void*b){return*(int*)a-*(int*)b;}
static long RET;static void deoct(const u8*o,f*n){uint16_t q[2];memcpy(q,o,4);f a=q[0]/32767.5f-1,b=q[1]/32767.5f-1,c=1-fabsf(a)-fabsf(b);if(c<0){f t=a;a=(1-fabsf(b))*(a>=0?1:-1);b=(1-fabsf(t))*(b>=0?1:-1);}n[0]=a;n[1]=b;n[2]=c;}
static void oriente(u8*v,int sz,u32*t){/* face visible du bon cote (sens horaire) */f*a=(f*)(v+sz*(long)t[0]),*b=(f*)(v+sz*(long)t[1]),*c=(f*)(v+sz*(long)t[2]),n[3],m[3]={0,0,0};for(int i=0;i<3;i++){deoct(v+sz*(long)t[i]+12,n);for(int k=0;k<3;k++)m[k]+=n[k];}f u[3],w[3];for(int k=0;k<3;k++){u[k]=b[k]-a[k];w[k]=c[k]-a[k];}f g[3]={u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]};if(g[0]*m[0]+g[1]*m[1]+g[2]*m[2]>0){u32 x=t[1];t[1]=t[2];t[2]=x;RET++;}}
static u8*ind(u8*p,u32*i,int n,int nv){if(nv<=65536){uint16_t*q=(uint16_t*)p;for(int k=0;k<n;k++)q[k]=i[k];p+=n*2L;if(n&1){p[0]=p[1]=0;p+=2;}return p;}memcpy(p,i,n*4L);return p+n*4L;}
static int essence(int t){/* 0 rond, 1 conifere, 2 mediterraneen, 3 elance */return t==1||t==9?1:t==3||t==4||t==5||t==8||t==10||t==12||t==13?2:t==2||t==6?3:0;}
/* le sol regarde vers le haut ; une jupe, dont les trois points sont sur un bord de la tuile, regarde toujours vers la tuile d'a cote : sinon le joint laisse voir des points noirs */
static void orienteSol(V*v,u32*t){f*a=v[t[0]].p,*b=v[t[1]].p,*c=v[t[2]].p,mx=0,mz=0;
 if(a[0]==0&&b[0]==0&&c[0]==0)mx=-1;else if(a[0]==TT&&b[0]==TT&&c[0]==TT)mx=1;else if(a[2]==0&&b[2]==0&&c[2]==0)mz=-1;else if(a[2]==TT&&b[2]==TT&&c[2]==TT)mz=1;else{oriente((u8*)v,sizeof(V),t);return;}
 f u[3],w[3];for(int k=0;k<3;k++){u[k]=b[k]-a[k];w[k]=c[k]-a[k];}if((u[1]*w[2]-u[2]*w[1])*mx+(u[0]*w[1]-u[1]*w[0])*mz>0){u32 x=t[1];t[1]=t[2];t[2]=x;}}
static void tuile(int L,int i,int j,const f*zn){TT=N*CE;TX=i*TT;TZ=j*TT;SKI=L==0?2.5f:CB*.9f;MS.nv=MS.ni=0;HN=0;if(!HV){HC=1<<17;HV=malloc(HC*4);}memset(HV,-1,HC*4);
 int a[2]={i*N,j*N},b[2]={(i+1)*N,j*N},c[2]={(i+1)*N,(j+1)*N},d[2]={i*N,(j+1)*N};/* diagonale selon la parite, comme la grille */if((i+j)&1){rec(b,d,a);rec(d,b,c);}else{rec(a,c,d);rec(c,a,b);}
 ponts(&MS,L);if(L==0)marques(&MS);
 static MB SB[16];int ng=L==0?4:1;f gt=TT/ng;for(int k=0;k<16;k++)SB[k].nv=SB[k].ni=0;static f*AE[4];static int cE[4];int nE[4]={0};int na=0;static f*HB;static int CH;int nh=0;
 int h0=TX/64,h1=(TX+TT)/64,k0=TZ/64,k1=(TZ+TT)/64;
 if(L<=3)for(int kz=k0;kz<k1;kz++)for(int kx=h0;kx<h1;kx++){int q=kz*MAX_+kx;for(u32 u=HGs[q];u<HGs[q+1];u++){int id=HG[u];f*h=HO+id*20;if(L==3&&(id*2654435761u>>16)%5)continue;int g=L==0?(int)cl((h[2]-TZ)/gt,0,3)*4+(int)cl((h[1]-TX)/gt,0,3):0;maison(&SB[g],h,L==0?0:L,L==3?1.9f:1);if(L==0){if(nh+8>CH){CH+=80000;HB=realloc(HB,CH*4);}f y0,bs;assise(h,&y0,&bs);if((int)h[19]<2)socle(&MS,h,y0,bs);/* une maison pas encore batie ne laisse pas de dalle */HB[nh++]=h[1];HB[nh++]=(bs+y0+h[8]+1)/2;HB[nh++]=h[2];HB[nh++]=h[3];HB[nh++]=h[6];HB[nh++]=(y0+h[8]+1-bs);HB[nh++]=h[7];HB[nh++]=(f)(((int)h[19])/2);}}}
 /* arbres : jamais sur une route, un trottoir, l'eau ou une maison */
 if(L<=3){static u32*AG=0,*AS=0;if(!AS){AS=calloc(MAX_*MAZ_+1,4);AG=malloc(NA*4+4);for(int k=0;k<NA;k++)AS[(int)cl(AR[k*5+1]/64,0,MAZ_-1)*MAX_+(int)cl(AR[k*5]/64,0,MAX_-1)+1]++;for(int k=0;k<MAX_*MAZ_;k++)AS[k+1]+=AS[k];u32*p=malloc(MAX_*MAZ_*4);memcpy(p,AS,MAX_*MAZ_*4);for(int k=0;k<NA;k++)AG[p[(int)cl(AR[k*5+1]/64,0,MAZ_-1)*MAX_+(int)cl(AR[k*5]/64,0,MAX_-1)]++]=k;free(p);}
  for(int kz=k0;kz<k1;kz++)for(int kx=h0;kx<h1;kx++){int q=kz*MAX_+kx;for(u32 u=AS[q];u<AS[q+1];u++){int id=AG[u];f*t=AR+id*5;f gs=1;u32 r=(id*2654435761u)>>8;if(L==2){if(r%3)continue;gs=1.5f;}if(L==3){if(r%14)continue;gs=2.8f;}f dd,ss,y=solY(t[0],t[1],&dd,&ss);if(L<2&&(ss<1.2f||dd<1.8f))continue;if(y<.25f)continue;int bad=0;if(L<2)for(int e=0;e<9&&!bad;e++){int x=kx+e%3-1,z=kz+e/3-1;if(x<0||z<0||x>=MAX_||z>=MAZ_)continue;for(u32 v=HGs[z*MAX_+x];v<HGs[z*MAX_+x+1];v++){f*h=HO+HG[v]*20;f px=t[0]-h[1],pz=t[1]-h[2],cc=cosf(h[3]),s2=sinf(h[3]);if(fabsf(px*cc-pz*s2)<h[6]/2+1.6f&&fabsf(px*s2+pz*cc)<h[7]/2+1.6f){bad=1;break;}}}if(bad)continue;
    int es=essence(t[3]);if(nE[es]+16>cE[es]){cE[es]+=160000;AE[es]=realloc(AE[es],cE[es]*4);}f sc=t[2]*gs*(t[3]==12||t[3]==13?.32f:t[3]==8||t[3]==5?.75f:1.15f),an=t[4]*40,cc=cosf(an)*sc,s3=sinf(an)*sc;f z[16]={cc,0,s3,t[0]-TX,0,sc*(.9f+.25f*t[4]),0,y-.12f,-s3,0,cc,t[1]-TZ,.86f+.28f*((r&255)/255.f),.9f+.2f*((r>>8&255)/255.f),.85f+.25f*((r>>4&255)/255.f),1};for(int e=0;e<16;e++)z[e]=roundf(z[e]*256)/256;memcpy(AE[es]+nE[es],z,64);nE[es]+=16;na++;}}}
 for(int k=0;k<MS.ni;k+=3)orienteSol(MS.v,MS.i+k);for(int g=0;g<16;g++)for(int k=0;k<SB[g].ni;k+=3)oriente((u8*)SB[g].v,sizeof(VB),SB[g].i+k);
 /* assemble : sol, puis groupes de maisons, arbres, hitbox */
 f y0=1e9,y1=-1e9;for(int k=0;k<MS.nv;k++){f y=MS.v[k].p[1];if(y<y0)y0=y;if(y>y1)y1=y;}u32 bv=0,bi=0;for(int k=0;k<ng*ng;k++){bv+=SB[k].nv;bi+=SB[k].ni;for(int e=0;e<SB[k].nv;e++){f y=SB[k].v[e].p[1];if(y>y1)y1=y;if(y<y0)y0=y;}}
 long raw=64+MS.nv*20L+MS.ni*4L+128+bv*28L+bi*4L+na*64L+nh*4L+49152;u8*B_=malloc(raw+64),*p=B_;u32 tete[16]={0x31444c47,MS.nv,MS.ni,ng*ng,na,nh/8,nE[0]/16,nE[1]/16,nE[2]/16,nE[3]/16};memcpy(p,tete,64);p+=64;
 for(int k=0;k<MS.nv;k++){memcpy(p,MS.v[k].p,12);p+=12;}for(int k=0;k<MS.nv;k++){memcpy(p,MS.v[k].n,4);p+=4;}for(int k=0;k<MS.nv;k++){memcpy(p,MS.v[k].c,4);p+=4;}p=ind(p,MS.i,MS.ni,MS.nv);
 for(int k=0;k<16;k++){u32 q[2]={k<ng*ng?SB[k].nv:0,k<ng*ng?SB[k].ni:0};memcpy(p,q,8);p+=8;}
 for(int g=0;g<ng*ng;g++){MB*m=&SB[g];for(int k=0;k<m->nv;k++){memcpy(p,m->v[k].p,12);p+=12;}for(int k=0;k<m->nv;k++){memcpy(p,m->v[k].n,4);p+=4;}for(int k=0;k<m->nv;k++){memcpy(p,m->v[k].c,4);memcpy(p+4,m->v[k].uv,8);p+=12;}p=ind(p,m->i,m->ni,m->nv);}
 for(int e=0;e<4;e++){memcpy(p,AE[e],nE[e]*4L);p+=nE[e]*4L;}memcpy(p,HB,nh*4L);p+=nh*4L;image(p);p+=49152;raw=p-B_;uLongf cs=compressBound(raw);u8*Z=malloc(cs);compress2(Z,&cs,B_,raw,L==0?6:7);fwrite(Z,1,cs,FO);
 IDX=realloc(IDX,(NI+1)*sizeof(TI));IDX[NI++]=(TI){L,i,j,y0,y1,OFF,cs,raw,MS.nv,MS.ni,bv,bi,na,nh/8,0};OFF+=cs;free(B_);free(Z);(void)zn;}
/* ---------- inspecteur : cherche les trous sur le maillage fini ---------- */
static u32 cmpE(const void*a,const void*b){return 0;}
/* terrains des 64 industries : aucune maison dessus */
static f INDU[64][3]={{14445.8f,18034.8f,3.1136f},{11663.4f,5220.9f,1.9286f},{15113.3f,8337.0f,-0.6549f},{10924.4f,11254.9f,2.7560f},{12173.0f,7824.8f,2.4068f},{12305.8f,3696.6f,2.2804f},{17191.8f,6112.6f,-3.1211f},{6619.6f,3908.8f,1.0534f},{3004.0f,6376.6f,1.9651f},{3432.7f,5380.7f,-0.1548f},{19021.3f,4979.6f,-3.0009f},{10419.5f,2305.4f,-0.6493f},{14042.8f,10687.7f,-0.5242f},{16283.7f,4315.6f,2.7539f},{12730.6f,3049.0f,0.2313f},{4237.2f,5783.4f,3.0440f},{12525.6f,10472.7f,0.6323f},{17033.5f,5202.5f,-1.6061f},{11297.0f,6969.2f,-2.3333f},{14829.9f,8914.4f,-2.5574f},{17625.3f,5534.5f,0.0009f},{15503.3f,6647.3f,0.0416f},{18595.2f,6221.2f,-1.9072f},{11583.4f,19030.8f,-2.8541f},{17555.4f,17706.4f,1.4263f},{13591.5f,11168.4f,0.2504f},{13033.5f,17464.2f,-0.0114f},{11593.6f,11090.7f,0.0435f},{1619.3f,5899.7f,-3.0176f},{15643.3f,8703.0f,3.1349f},{5001.8f,6670.5f,-0.5766f},{19031.0f,14651.3f,-0.5799f},{14355.0f,16549.3f,0.1747f},{6978.5f,2386.5f,-0.4989f},{18747.7f,19233.7f,-0.2812f},{20890.1f,14536.7f,0.1173f},{7504.5f,4844.6f,0.8569f},{9261.4f,3849.2f,-1.6648f},{17725.2f,4709.4f,-0.1006f},{7774.5f,3019.8f,-3.0992f},{1593.9f,6647.1f,-0.4499f},{11757.5f,19691.8f,-2.9950f},{14792.0f,2716.8f,-2.9299f},{22094.7f,15007.1f,1.6933f},{15703.2f,18979.2f,-2.3506f},{16942.0f,7789.7f,2.6681f},{11737.3f,2016.7f,-2.4221f},{22226.2f,17219.5f,1.3351f},{12898.3f,11841.1f,2.4339f},{16126.2f,7759.3f,-1.2914f},{16366.1f,9021.4f,-0.1885f},{10501.5f,3077.6f,-2.8021f},{21607.2f,2915.2f,-3.0788f},{15200.7f,18612.8f,-2.7440f},{19693.4f,7462.7f,0.6661f},{11647.7f,4125.0f,2.4188f},{17650.8f,19173.6f,-2.7035f},{10634.2f,4615.2f,-2.9432f},{13590.0f,7723.3f,0.3735f},{10618.5f,904.3f,-1.2224f},{13523.0f,9204.2f,0.5747f},{14208.4f,8770.8f,0.6011f},{6354.1f,5887.0f,2.9401f},{20388.9f,5559.8f,1.8167f}};
static int surIndu(const f*h){for(int i=0;i<64;i++){f dx=h[1]-INDU[i][0],dz=h[2]-INDU[i][1];if(fabsf(dx)>95||fabsf(dz)>95)continue;f c=cosf(INDU[i][2]),s=sinf(INDU[i][2]),u=dx*c-dz*s,v=dx*s+dz*c,r=(h[6]+h[7])*.25f;if(fabsf(u)<55+r&&fabsf(v)<47+r)return 1;}return 0;}
#ifndef SANS_MAIN
int main(int c,char**v){DIR=v[1];const char*out=v[2];f zx=c>3?atof(v[3]):24050,zz=c>4?atof(v[4]):18620,zr=c>5?atof(v[5]):2000;int l0=c>6?atoi(v[6]):0,l1=c>7?atoi(v[7]):5;long s;REL=lis("relief",&s);HO=lis("maisons",&s);NH=s/80;AR=lis("arbres",&s);NA=s/20;SO_=lis("solt",&s);lisPeint();{/* les industries ont glisse avec la carte agrandie */char q[500];snprintf(q,500,"%s/indu.bin",DIR);FILE*F=fopen(q,"rb");if(F){if(fread(INDU,12,64,F)!=64)return 1;fclose(F);}}{char q[500];snprintf(q,500,"%s/parcs.bin",DIR);FILE*F=fopen(q,"rb");if(F){fclose(F);long s_;PC_=lis("parcs",&s_);NPC=s_/12;}}{char q[500];snprintf(q,500,"%s/urbain.bin",DIR);FILE*F=fopen(q,"rb");if(F){fclose(F);long s_;URB_=lis("urbain",&s_);}}{char q[500];snprintf(q,500,"%s/couleur.bin",out);FILE*F=fopen(q,"rb");CO=malloc(COX*COZ*4);if(!F||fread(CO,1,COX*COZ*4,F)!=COX*COZ*4)return 1;fclose(F);}routes();
 /* aucune maison sur une route ou dans l'eau : meme regle partout */champ(0);{int k=0,rt=0,eau=0;for(int i=0;i<NH;i++){f*h=HO+i*20;f co=cosf(h[3]),si=sinf(h[3]);int bad=surIndu(h);for(int e=0;e<9&&bad!=1;e++){f u=(e%3-1)*h[6]*.44f,w=(e/3-1)*h[7]*.44f,d,ss,y;sol(h[1]+co*u+si*w,h[2]-si*u+co*w,&d,&ss,&y);if(d<-.3f||ss<-.9f)bad=1;else if(y<-.1f&&e==4)bad=2;}if(bad==1){rt++;continue;}if(bad==2){eau++;continue;}if(k!=i)memcpy(HO+k*20,h,80);k++;}fprintf(stderr,"maisons gardees %d, retirees : %d sur une route, %d dans l'eau\n",k,rt,eau);NH=k;}
 HGs=calloc(MAX_*MAZ_+1,4);HG=malloc(NH*4+4);for(int k=0;k<NH;k++)HGs[(int)cl(HO[k*20+2]/64,0,MAZ_-1)*MAX_+(int)cl(HO[k*20+1]/64,0,MAX_-1)+1]++;for(int k=0;k<MAX_*MAZ_;k++)HGs[k+1]+=HGs[k];{u32*p=malloc(MAX_*MAZ_*4);memcpy(p,HGs,MAX_*MAZ_*4);for(int k=0;k<NH;k++)HG[p[(int)cl(HO[k*20+2]/64,0,MAZ_-1)*MAX_+(int)cl(HO[k*20+1]/64,0,MAX_-1)]++]=k;}
 /* modeles detailles : poses avec la meme regle */champ(0);{char q[500];snprintf(q,500,"%s/pres.bin",out);FILE*F=fopen(q,"r+b");if(F){f h[20],y0,bs;while(fread(h,80,1,F)==1){assise(h,&y0,&bs);h[18]=h[6]<1.5f&&h[7]<1.5f?0:surIndu(h)?-400:y0;/* le mobilier des villes refaites porte deja sa hauteur *//* la case 19 garde la date de construction */fseek(F,-80,1);fwrite(h,80,1,F);fseek(F,0,1);}fclose(F);}snprintf(q,500,"%s/monuments.bin",out);F=fopen(q,"r+b");if(F){f h[17];while(fread(h,68,1,F)==1){f c=solY(h[13],h[15],0,0),lo=c;for(int a=0;a<8;a++){f y=solY(h[13]+7*cosf(a*.785f),h[15]+7*sinf(a*.785f),0,0);if(y<lo)lo=y;}h[14]=fminf(c-.1f,lo+.5f);if(h[14]<.1f)h[14]=.1f;fseek(F,-68,1);fwrite(h,68,1,F);fseek(F,0,1);}fclose(F);}}
 char p[500];snprintf(p,500,"%s/loin.mp4",out);FO=fopen(p,"wb");
 for(int L=l1;L>=l0;L--){champ(L);int t=256<<L,x0=0,z0=0,x1=LX/t,z1=LZ/t;if(L==0){x0=(zx-zr)/t;z0=(zz-zr)/t;x1=(zx+zr)/t+1;z1=(zz+zr)/t+1;}grille(L,x0,z0,x1,z1);BX0=x0*t;BX1=x1*t;BZ0=z0*t;BZ1=z1*t;BORD=0;long o0=OFF,nt=0,nb=0,mx=0;int n0=NI;for(int j=z0;j<z1;j++)for(int i=x0;i<x1;i++){tuile(L,i,j,0);TI*q=&IDX[NI-1];nt+=q->ni/3;nb+=q->bi/3;if(q->ni/3+q->bi/3>mx)mx=q->ni/3+q->bi/3;}
  fprintf(stderr,"  murets de pont : %ld poses, %ld coupes aux carrefours\n",MUR_OUI,MUR_NON);MUR_OUI=MUR_NON=0;
  fprintf(stderr,"niveau %d : %d tuiles, sol %ld tri, maisons %ld tri, max %ld, %.1f Mo\n",L,NI-n0,nt,nb,mx,(OFF-o0)/1e6);inspecte(BORD);}
 fclose(FO);snprintf(p,500,"%s/loin.bin",out);FO=fopen(p,"wb");fwrite(IDX,sizeof(TI),NI,FO);fclose(FO);
 /* circulation : les grands traits, pour les vehicules */champ(0);snprintf(p,500,"%s/ignore.bin",out);FO=fopen(p,"wb");int nt=0;for(int i=0;i<NT;i++)if(TR[i].n>30&&TR[i].rg!=3)nt++;fwrite(&nt,4,1,FO);for(int i=0;i<NT;i++)if(TR[i].n>30&&TR[i].rg!=3){int m=(TR[i].n+1)/2;fwrite(&m,4,1,FO);fwrite(&TR[i].rg,4,1,FO);for(int k=0;k<m;k++){P*q=&TR[i].p[k*2];f o[3]={q->x,solY(q->x,q->z,0,0),q->z};fwrite(o,4,3,FO);}}fclose(FO);
 (void)cmpE;(void)sf;return 0;}
#endif
