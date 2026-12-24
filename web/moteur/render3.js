function GEO_FREE(){this.array=null}
/* Points partagés : un modèle, ses copies et ses versions allégées lisent les mêmes points de la carte graphique, dont la copie en mémoire
   est déjà libérée. On ne les jette donc que lorsque PLUS PERSONNE ne s'en sert (sinon l'image suivante cherche des points disparus et tout s'arrête). */
function GEO_LACHE(S,g){if(S&&S.vues&&g)S.vues.delete(g);if(S&&--S.n<=0&&!S.mort){S.mort=true;Object.getPrototypeOf(S.g).dispose.call(S.g)}}
function GEO_PART(g,src){const S=src.userData.S;if(S){S.n++;g.userData.S=S;(S.vues||(S.vues=new Set())).add(g)}}
const GEO_K=['position','normal','aC'],GEO_PTS=(g,src)=>{if(!src.index)return;for(const k of GEO_K)g.setAttribute(k,src.getAttribute(k));g.setIndex(src.index)};
function GEO_JETE(){const S=this.userData.S;if(!S.f){S.f=true;GEO_LACHE(S)}}
/* Rendu three.js : remplace l'ancien moteur WebGL en gardant la même interface (E.mesh, E.inst, E.render…).
   Matériaux PBR, éclairage d'environnement calculé depuis le ciel, ombres douces, bloom, occlusion ambiante. */
'use strict';
window.installThree=function(){
const T=window.THREE,A=window.THREE_ADDONS;
const U3={uRG:{value:0},uMap:{value:new T.Vector2(1,1)},uHz:{value:new T.Vector3(.7,.8,.9)},uSolT:{value:null},uNight:{value:0},uSnow:{value:0},uAut:{value:0},uTime:{value:0},uWet:{value:0},uTexOn:{value:0},uTMk:{value:null},uMS:{value:new T.Vector2(1,1)},uTMon:{value:0},uToon:{value:0},uUY:{value:1900},uMo:{value:0},uCut:{value:new T.Vector4()}};
/* Rendu entièrement procédural : aucune texture image n'est chargée. */
const texReady=0;
{const d=new T.DataTexture(new Uint8Array(4),1,1,T.RGBAFormat);d.needsUpdate=true;U3.uSolT.value=d}
/* carte d'occupation du sol de la refonte (phase 6) : une texture lue au pixel près, sans filtrage */
/* sol unique : fenêtre de distances aux rues (sols7.js) */
{const mk=D=>{const t=new T.DataTexture(D,4,4,T.RGBAFormat,T.UnsignedByteType);t.minFilter=t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=T.ClampToEdgeWrapping;t.generateMipmaps=false;return t};U3.uUA={value:null};U3.uUB={value:null};U3.uUW={value:new T.Vector4(0,0,1,0)};
/* zone de desserte (zone16.js) : une image de 256 points posée sur la ville regardée. R : niveau de desserte, V : distance au bord */U3.uZT={value:mk(new Uint8Array(64))};U3.uZW={value:new T.Vector4(0,0,1,0)};U3.uZC={value:0};
E.zoneTex=(D,n,ox,oz,S)=>{let t=U3.uZT.value;if(t.image.width!==n){t=mk(D);t.image={data:D,width:n,height:n};U3.uZT.value=t}t.image.data=D;t.needsUpdate=true;U3.uZW.value.set(ox,oz,S,U3.uZW.value.w)};E.zoneOn=(v,c)=>{U3.uZW.value.w=v;U3.uZC.value=c?1:0};
E.urbTex=(A,B,n,ox,oz,S)=>{for(const[k,D]of[['uUA',A],['uUB',B]]){let t=U3[k].value;if(!t||t.image.width!==n){t=mk(D);t.image={data:D,width:n,height:n};U3[k].value=t}t.needsUpdate=true}U3.uUW.value.set(ox,oz,S,1)};E.urbOn=v=>{U3.uUW.value.w=v}}
window.__U3=U3;E.solTex=function(D,w,h){const t=new T.DataTexture(D,w,h,T.RGBAFormat,T.UnsignedByteType);t.minFilter=T.NearestFilter;t.magFilter=T.NearestFilter;t.wrapS=t.wrapT=T.MirroredRepeatWrapping;/* dehors, les mêmes champs, en miroir */t.generateMipmaps=false;t.needsUpdate=true;U3.uSolT.value=t;U3.uMap.value.set((w-1)*(C7.grid?C7.grid.CG:50),(h-1)*(C7.grid?C7.grid.CG:50))};
E.townMask=function(M,w,h,mw,md){let t=U3.uTMk.value;if(!t||t.image.width!==w||t.image.height!==h){t=new T.DataTexture(M,w,h,T.RedFormat,T.UnsignedByteType);t.minFilter=T.LinearFilter;t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=T.ClampToEdgeWrapping;t.generateMipmaps=false;t.onUpdate=()=>{t.image.data=null};U3.uTMk.value=t}else t.image.data=M;t.needsUpdate=true;U3.uMS.value.set(mw,md);U3.uTMon.value=1};
/* Feuillage : texture générée au lancement (amas de feuilles, rameaux de sapin, écorce) */
U3.uLeaf={value:null};(function(){const W=512,H=256,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');let sd=7;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const leafCol=(l)=>{const g=84+l*72+r()*24,rr=g*(.64+r()*.16),b=g*(.42+r()*.1);return`rgb(${rr|0},${g|0},${b|0})`};
 // amas de feuilles (zone 0..256)
 x.strokeStyle='rgba(66,50,34,1)';for(let i=0;i<9;i++){const a=r()*6.283,L=60+r()*50;x.lineWidth=2.4;x.beginPath();x.moveTo(128,128);const ex=128+Math.cos(a)*L,ey=128+Math.sin(a)*L;x.quadraticCurveTo(128+Math.cos(a+.4)*L*.5,128+Math.sin(a+.4)*L*.5,ex,ey);x.stroke();
  x.lineWidth=1.1;for(let k=0;k<4;k++){const t=.3+r()*.6,px=128+(ex-128)*t,py=128+(ey-128)*t,b2=a+(r()-.5)*2;x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.cos(b2)*22,py+Math.sin(b2)*22);x.stroke()}}
 const blobs=[];for(let i=0;i<11;i++){const a=r()*6.283,d=Math.sqrt(r())*78;blobs.push([128+Math.cos(a)*d,128+Math.sin(a)*d,22+r()*24])}
 for(let i=0;i<7000;i++){const B=blobs[(r()*blobs.length)|0],a=r()*6.283,d=Math.pow(r(),.7)*B[2],cx=B[0]+Math.cos(a)*d,cy=B[1]+Math.sin(a)*d;if(cx<4||cx>252||cy<4||cy>252)continue;
  const l=Math.min(1,Math.max(0,.25+.75*(1-(cy-10)/236)*(.55+.45*r())-(d/B[2])*.0));x.save();x.translate(cx,cy);x.rotate(r()*6.283);x.fillStyle=leafCol(l);x.beginPath();x.ellipse(0,0,2.6+r()*2.4,1.3+r()*1.2,0,0,6.283);x.fill();x.restore()}
 // rameau de sapin (zone 256..448)
 const sx=256,sw=192;x.strokeStyle='rgb(80,60,40)';x.lineWidth=3;x.beginPath();x.moveTo(sx+8,128);x.lineTo(sx+sw-10,128);x.stroke();
 for(let i=0;i<1700;i++){const t=r(),px=sx+8+t*(sw-20),half=(1-t)*100+12,py=128+(r()*2-1)*half*Math.sqrt(r());const l=.2+.6*r();
  x.strokeStyle=`rgb(${(40+l*40)|0},${(80+l*70)|0},${(50+l*40)|0})`;x.lineWidth=1.6;const a=(py<128?-1:1)*(.5+r()*.6);x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.cos(a)*7,py+Math.sin(a)*7);x.stroke()}
 // écorce (zone 448..512), opaque
 for(let yy=0;yy<H;yy++)for(let xx=448;xx<W;xx+=4){const v=70+r()*40+Math.sin(yy*.3+xx*.1)*12;x.fillStyle=`rgb(${(v*1.05)|0},${(v*.82)|0},${(v*.6)|0})`;x.fillRect(xx,yy,4,1)}
 const t=new T.CanvasTexture(cv);t.colorSpace=T.NoColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=4;t.flipY=false;U3.uLeaf.value=t})();
function leafDepthMat(){const m=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});m.onBeforeCompile=sh=>{sh.uniforms.uLeaf=U3.uLeaf;
 sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aC;varying vec2 vU3;').replace('#include <begin_vertex>','#include <begin_vertex>\nvU3=aC.rg;');
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uLeaf;varying vec2 vU3;').replace('#include <alphatest_fragment>','if(texture2D(uLeaf,vU3).a<.42)discard;')};return m}
let LEAFDEPTH=null;
const NOISE=`float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}`;
const ZONEG=`
vec3 zcol(float v){vec3 a=uZC>.5?vec3(.62,.2,.42):vec3(.86,.2,.15),b=uZC>.5?vec3(.86,.5,.42):vec3(.96,.55,.16),d=uZC>.5?vec3(.93,.86,.5):vec3(.98,.86,.28),e=uZC>.5?vec3(.16,.47,.78):vec3(.24,.68,.3);
 a=pow(a,vec3(2.2));b=pow(b,vec3(2.2));d=pow(d,vec3(2.2));e=pow(e,vec3(2.2));return v<.34?mix(a,b,v/.34):v<.67?mix(b,d,(v-.34)/.33):mix(d,e,(v-.67)/.33);}
/* c : sol déjà peint ; de : distance au bord de la chaussée (négatif = dessus) */
vec3 zone(vec3 c,vec3 w,float de){vec2 q=(w.xz-uZW.xy)/uZW.z;if(q.x<.002||q.y<.002||q.x>.998||q.y>.998)return c;vec2 z=texture2D(uZT,q).rg;float sd=(z.g-.5)*160.,px=max(length(fwidth(w.xz)),.05),k=min(1.,uZW.w*2.2);if(sd<-20.)return c;
 float ins=smoothstep(-px,px,sd),lu=dot(c,vec3(.3,.55,.15));vec3 g=zcol(z.r);
 /* l'eau garde sa couleur : de = 200 */if(de<150.)c=mix(mix(c,vec3(lu)*1.12,ins*min(1.,uZW.w*1.7)),g*(.66+lu*.9),ins*uZW.w);
 /* les rues, en clair avec un bord fin : jamais plus étroites que deux points de l'écran */
 float pr=min(px,2.1),e=de-max(0.,pr*1.1-1.6),t=max(.32,pr*.75);if(de<7.&&e<t*2.&&sd>0.){vec3 r=pow(vec3(.99,.96,.88),vec3(2.2));float on=k*ins;c=mix(c,pow(vec3(.33,.27,.22),vec3(2.2)),(1.-smoothstep(t,t*2.,e))*on);c=mix(c,r,(1.-smoothstep(-pr*.4,pr*.4,e))*on);}
 /* une seule ligne tout autour */
 float l=max(1.5,px*1.5),a=abs(sd);c=mix(c,pow(vec3(.99,.97,.9),vec3(2.2)),(1.-smoothstep(l*1.9,l*2.3,a))*k);c=mix(c,g*.8,(1.-smoothstep(l*.95,l*1.25,a))*k);return de<150.?c*(1.+uNight*1.7*smoothstep(-4.,1.,sd)*k):c;}`;
const VARS=`varying vec2 vU3;varying vec3 vC3;varying float vA3;varying vec3 vW3;varying vec3 vL3;varying vec3 vLN3;flat varying vec3 vT3;varying vec3 vH3;varying vec3 vWN3;`;
const SEG1=`
 float route7=0.,zde=99.;
 if(uMode==1&&uCut.x>0.){vec2 cb=uCut.zw-uCut.xy,ca=vW.xz-uCut.xy;float ct=dot(ca,cb)/dot(cb,cb);if(ct>0.&&ct<1.&&length(ca-cb*ct)<3.45)discard;}
 if(uMode==1){float d1=vn(vW.xz*.05),d2=vn(vW.xz*.23),d3=vn(vW.xz*1.1),d4=vn(vW.xz*4.3);c*=.8+(d1*.45+d2*.3+d3*.25)*.42;
  float dry=smoothstep(.58,.85,vn(vW.xz*.011+7.));c=mix(c,c*vec3(1.12,1.02,.72),dry*.4);c*=.9+.2*d4;
  float sl=1.-n.y;vec3 rock=pow(vec3(.5,.47,.42),vec3(2.2))*(.7+.55*vn(vec2(vW.x+vW.z,vW.y*2.6)*.4));if(uRG>.5&&vW.y<75.&&((vA<.1||vA>.65)||(vA>.4&&vA<.6))){/* falaises de craie (Normandie) et calcaire clair des calanques : lits de silex horizontaux, pied humide */
   float cal=step(.4,vA)*step(vA,.6),yb=vW.y+vn(vW.xz*.09)*1.6,st1=smoothstep(.36,.42,abs(fract(yb/6.2)-.5)),pl=vn(vec2((vW.x+vW.z)*.16,vW.y*.03));vec3 cr=pow(mix(vec3(.95,.93,.86),vec3(.88,.83,.72),cal),vec3(2.2))*(.84+.26*pl);cr=mix(cr,cr*vec3(.72,.7,.64),st1*.8);cr*=mix(.62,1.,smoothstep(0.,3.2,vW.y));rock=mix(cr,rock,smoothstep(55.,75.,vW.y));}
  float cote=uRG>.5&&vW.y<75.&&vA>.4&&vA<.6?.05:0.;c=mix(c,rock,smoothstep(.2+cote,.4+cote,sl+(d3-.5)*.14));
  float beach=1.-smoothstep(1.35,2.05,vW.y+(d2-.5)*.5);if(uRG>.5){vec2 bs=vec2(textureSize(uSolT,0)),bq=vW.xz/uMap*(bs-1.),b0=floor(bq),bf=bq-b0;beach*=mix(mix(texture(uSolT,(b0+.5)/bs).a,texture(uSolT,(b0+vec2(1.5,.5))/bs).a,bf.x),mix(texture(uSolT,(b0+vec2(.5,1.5))/bs).a,texture(uSolT,(b0+1.5)/bs).a,bf.x),bf.y);}c=mix(c,pow(vec3(.8,.74,.57),vec3(2.2))*(.9+.2*d4),beach*(1.-smoothstep(.3,.5,sl)));if(vW.y<.1)c*=uRG>.5?mix(vec3(.62),vec3(.34,.72,.74),(1.-smoothstep(-1.6,-.2,vW.y))):vec3(.62);/* fond marin : turquoise dès qu'il y a un peu d'eau */
  float hb=vn(vW.xz*.7),bx=vn(vW.xz*.7+vec2(.45,0.))-hb,bz=vn(vW.xz*.7+vec2(0.,.45))-hb;n=normalize(n+vec3(-bx,0.,-bz)*.8);
  if(fdT>0.){float rw=smoothstep(.2,.4,sl+(d3-.5)*.14),bw=beach*(1.-smoothstep(.3,.5,sl));vec2 uv=vW.xz/7.;
   vec3 gd=mix(tD(uv,8.),tD(uv*.29+.37,8.),.45);gd=mix(gd,tD(uv*.8,12.),dry*.6);vec2 ru=vec2(vW.x+vW.z,vW.y*1.4)/9.;vec3 rd=tD(ru,10.),sd=tD(uv*1.5,11.);
   vec3 dt=mix(mix(gd,rd,rw),sd,bw);c*=mix(vec3(1.),dt,.85*fdT);vec3 tn=mix(mix(tN(uv,8.),tN(ru,10.),rw),tN(uv*1.5,11.),bw);n=normalize(n+vec3(tn.x,0.,-tn.y)*.45*fdT);}
  if(uToon>.5){float um0=uTMon>0.?texture(uTMk,vW.xz/uMS).r:0.;
   // herbe cartoon : verts francs et variés, plus sombres dans les creux
   {vec3 gg=pow(mix(mix(vec3(.45,.68,.26),vec3(.6,.77,.32),d1),vec3(.34,.56,.21),smoothstep(.45,.85,vn(vW.xz*.03+5.))),vec3(2.2))*(.93+.14*d4)*(.95+.1*d3);float isg=smoothstep(-.04,.12,c.g-max(c.r,c.b)*.9)*(1.-smoothstep(.2,.4,sl))*(1.-beach);c=mix(c,gg*(.92+.16*smoothstep(.3,.8,vn(vW.xz*.013))),isg*.62);}
   float fld=0.;
   if(uRG>.5){float pxw=max(length(dFdx(vW.xz)),length(dFdy(vW.xz)));/* refonte : parcellaire par terroir et par région, lu sur la carte d'occupation du sol */
    vec4 so=texture(uSolT,vW.xz/uMap);float cls=floor(so.g*255./20.+.5),reg=floor(so.r*255./25.+.5);
    vec2 tq=vW.xz/uMap*(vec2(textureSize(uSolT,0))-1.);vec2 ti0=floor(tq),tf=tq-ti0;vec2 ts=vec2(textureSize(uSolT,0));
    float fm=mix(mix(texture(uSolT,(ti0+.5)/ts).b,texture(uSolT,(ti0+vec2(1.5,.5))/ts).b,tf.x),mix(texture(uSolT,(ti0+vec2(.5,1.5))/ts).b,texture(uSolT,(ti0+1.5)/ts).b,tf.x),tf.y);
    float fwarp=fm+(vn(vW.xz*.03)-.5)*.35;
    if(cls>.5&&um0<.05&&vW.y>.6){vec4 pc=parcel(vW.xz,cls,reg);vec4 so2=texture(uSolT,pcen/uMap);float c2=floor(so2.g*255./20.+.5);if(c2>.5&&c2<7.5)cls=c2;if(cls>7.5&&cls<8.5&&fwarp<.5)cls=2.;if(fwarp>.5)cls=8.;
     float id=pc.x,ed=pc.y,tr=pc.z,rv=pc.w;vec3 cr;bool rows=false;float rp=1.8;vec3 ra=vec3(0.),rb=vec3(0.);
     bool pro=reg>6.5&&reg<7.5,cha=reg>1.5&&reg<2.5;vec3 soil=pro?vec3(.72,.56,.4):cha?vec3(.74,.68,.54):vec3(.56,.44,.32);
     // même choix de culture que SOL.crop
     float k=0.;/* 1 blé 2 orge 3 colza 4 betterave 5 labour 6 pré 7 vigne 8 lavande 9 olive 10 friche 11 verger 12 garrigue 13 forêt 14 alpage 15 marais */
     if(cls<1.5){if(pro)k=id<.3?7.:id<.5?1.:id<.62?8.:id<.78?9.:10.;else k=id<.35?1.:id<.5?2.:id<.62?3.:id<.76?4.:id<.88?5.:6.;}
     else if(cls<2.5)k=6.;else if(cls<3.5)k=id<.72?6.:id<.86?11.:1.;else if(cls<4.5)k=id<.82?7.:1.;else if(cls<5.5)k=id<.62?8.:id<.82?1.:10.;
     else if(cls<6.5)k=id<.6?9.:id<.75?7.:10.;else if(cls<7.5)k=12.;else if(cls<8.5)k=13.;else if(cls<9.5)k=14.;else k=pro?15.:6.;
     float vr=hu(int(id*9973.),3)-.5;
     if(k<1.5)cr=vec3(.86,.74,.38);else if(k<2.5)cr=vec3(.82,.78,.5);else if(k<3.5)cr=vec3(.93,.84,.26);else if(k<4.5)cr=vec3(.36,.56,.26);else if(k<5.5){cr=soil;rows=true;rp=1.1;ra=soil*.86;rb=soil*1.06;}
     else if(k<6.5)cr=mix(vec3(.5,.64,.33),vec3(.58,.69,.37),id);else if(k<7.5){rows=true;rp=1.9;ra=vec3(.3,.46,.2);rb=soil;cr=soil;}else if(k<8.5){rows=true;rp=1.6;ra=vec3(.5,.37,.78);rb=vec3(.62,.6,.42);cr=ra;}
     else if(k<9.5)cr=vec3(.66,.64,.44);else if(k<10.5)cr=vec3(.64,.64,.42);else if(k<11.5)cr=vec3(.52,.64,.35);else if(k<12.5){cr=mix(vec3(.5,.52,.34),vec3(.78,.76,.68),smoothstep(.62,.72,vn(vW.xz*.08)));}
     else if(k<13.5)cr=mix(vec3(.31,.41,.24),vec3(.36,.44,.26),vn(vW.xz*.05));else if(k<14.5)cr=mix(vec3(.52,.64,.36),vec3(.62,.68,.42),vn(vW.xz*.02));else{float wt=smoothstep(.55,.62,vn(vW.xz*.012));cr=mix(vec3(.62,.67,.55),vec3(.42,.6,.64),wt);}
     /* cultures au fil de l'année : semis, blé vert, moisson, chaume, labour */
     {float m=uMo+vr*.7;
      if(k<2.5){vec3 v0=vec3(.46,.56,.27),v1=vec3(.42,.64,.24),ch=vec3(.84,.76,.5);cr=m<2.?mix(soil,v0,.62):m<5.?mix(v0,v1,smoothstep(2.,3.5,m)):m<7.6?mix(v1,cr,smoothstep(5.,6.,m)):m<9.2?ch:mix(soil,v0,m>11.?.45:0.);if(m>9.2&&m<11.){rows=true;rp=1.1;ra=soil*.86;rb=soil*1.06;}}
      else if(k<3.5){cr=m>2.7&&m<5.2?cr:m<2.7?vec3(.38,.58,.27):m<7.?vec3(.62,.66,.34):mix(soil,vec3(.5,.58,.3),m>9.5?.6:.1);}
      else if(k>6.5&&k<7.5){ra=m<2.6||m>10.8?vec3(.45,.35,.25):m>8.6?mix(vec3(.82,.45,.16),vec3(.75,.25,.14),fract(id*7.)):ra;}
      else if(k>7.5&&k<8.5){ra=m>4.9&&m<7.9?ra:vec3(.52,.58,.42);}
      else if(k>5.5&&k<6.5){cr=mix(cr,m>2.&&m<5.?vec3(.46,.72,.27):m>5.8&&m<8.6?vec3(.68,.7,.36):cr,.55);}}
     cr*=1.+vr*.14;{float lu=dot(cr,vec3(.3,.55,.15));cr=clamp(mix(vec3(lu),cr,1.22),0.,1.);}/* couleurs douces mais franches (bible) */
     if(rows){float s=sin(rv*6.2832/rp);cr=mix(mix(rb,ra,.47),mix(rb,ra,smoothstep(-.2,.35,s)),1.-smoothstep(.14,.36,pxw/rp));}
     if(k<1.5||k>1.5&&k<3.5)cr*=.94+.06*sin(rv*6.2832/.9)*(1.-smoothstep(.12,.32,pxw/.9));
     cr=pow(cr,vec3(2.2))*(.9+.18*vn(vW.xz*.05));
     // haies du bocage, lisières herbeuses, chemins ruraux entre les terroirs
     if(cls>2.5&&cls<3.5)cr=mix(pow(vec3(.2,.37,.16),vec3(2.2)),cr,smoothstep(1.2,2.4,ed));else if(k<12.5)cr=mix(pow(vec3(.5,.6,.33),vec3(2.2)),cr,smoothstep(.4,1.,ed));
     if(cls<6.5&&k<12.5)cr=mix(pow(vec3(.74,.65,.48),vec3(2.2))*(.9+.2*vn(vW.xz*.4)),cr,smoothstep(1.4,2.3,tr));
     float fa=(1.-smoothstep(.16,.3,sl))*(1.-beach);if(cls>7.5&&cls<9.5)fa=1.-smoothstep(.45,.6,sl);c=mix(c,cr,fa);}}
   else{
   // champs cultivés en damier avec sillons et haies
   vec2 fc=vW.xz/150.;vec2 fi=floor(fc),ff=fract(fc);float prv=(vA>.65&&vA<.85)?1.:0.;float fh=hs(fi+3.7);fld=max(step(vA,.1),prv)*step(prv>.5?.3:.38,vn(fi*.37+11.))*(1.-smoothstep(.12,.2,sl))*(1.-step(.05,um0))*step(2.,vW.y)*(1.-smoothstep(55.,75.,vW.y));
   if(fld>.5&&fh<.8){float ang=hs(fi+9.1)*3.14,st=sin(dot(vW.xz,vec2(cos(ang),sin(ang)))*1.3);vec3 cr=fh<.22?vec3(.86,.72,.36):fh<.42?vec3(.5,.7,.3):fh<.56?vec3(.52,.4,.3):fh<.68?vec3(.66,.78,.36):fh<.73?vec3(.9,.82,.32):vec3(.4,.6,.28);cr=mix(vec3(dot(cr,vec3(.3,.55,.15))),cr,prv>.5?.95:.8);
    if(prv>.5){/* Provence : rangs de lavande, vignes, blé, oliveraies */float rw2=sin(dot(vW.xz,vec2(cos(ang),sin(ang)))*1.7);
     float rw3=sin(dot(vW.xz,vec2(cos(ang),sin(ang)))*.95);if(fh<.2)cr=rw3>-.25?mix(vec3(.48,.3,.8),vec3(.58,.36,.86),hs(fi+2.2)):vec3(.5,.56,.36);
     else if(fh<.58)cr=rw2>.45?vec3(.32,.5,.22):vec3(.74,.6,.42);
     else if(fh<.7)cr=vec3(.88,.76,.38);
     else{vec2 og=fract(vW.xz/9.)-.5;cr=length(og)<.28?vec3(.36,.47,.3):vec3(.74,.66,.48);}st=1.;}
    cr=pow(cr,vec3(2.2))*(.8+.2*st)*(.88+.24*vn(vW.xz*.04));float hedge=1.-smoothstep(.0,.025,min(min(ff.x,1.-ff.x),min(ff.y,1.-ff.y)));c=mix(cr,pow(vec3(.2,.42,.18),vec3(2.2)),hedge);}
   }
   /* Riviera : garrigue plus sèche, vert olive plutôt que vert pré */if(vA>.4&&vA<.6&&fld<.5){float lu=dot(c,vec3(.3,.55,.15));c=mix(vec3(lu),c,.6)*vec3(1.05,1.,.8);}
   // montagnes : roche puis neige en altitude
   bool alp=vA>.2&&vA<.4;float alt=(vW.y+(vn(vW.xz*.012)-.5)*(alp?60.:25.))/(alp?3.4:vA>.4?1.5:uRG>.5?3.4:1.);float rk=max(smoothstep(.42,.6,sl)*smoothstep(50.,80.,alt),(vA>.2&&vA<.4)?smoothstep(165.,180.,alt):smoothstep(130.,160.,alt));c=mix(c,pow(vec3(.47,.45,.44),vec3(2.2))*(.85+.3*vn(vW.xz*.05)),rk*.85);c=mix(c,vec3(.86,.9,.95),smoothstep(175.,195.,alt)*(1.-smoothstep(.55,.8,sl)*.5)*(vA>.4?0.:1.));if(alp){c=mix(c,c*vec3(.92,.97,1.08),smoothstep(170.,190.,alt));c*=mix(1.,.74,smoothstep(.2,.75,sl));}}
  if(uTMon>0.){float um=texture(uTMk,vW.xz/uMS).r,pv=smoothstep(.6,.8,um),gr=smoothstep(.28,.42,um)*(1.-pv),hard=smoothstep(.8,.92,um);
   float pn=vn(vW.xz*.35);vec3 lawn=c*mix(vec3(.72,.86,.62),vec3(.62,.74,.5),pn);float veg=smoothstep(.58,.72,vn(vW.xz/7.+3.))*.6;lawn=mix(lawn,pow(vec3(.42,.33,.22),vec3(2.2))*(.8+.4*vn(vec2(vW.x*2.,vW.z*.3))),veg*.7);
   if(fdT>0.)lawn*=mix(vec3(1.),tD(vW.xz/4.,8.),.6*fdT);c=mix(c,lawn,gr);
   vec3 gv=pow(uToon>.5?vec3(.4,.38,.35):vec3(.56,.52,.46),vec3(2.2)),pa=pow(uToon>.5?vec3(.72,.69,.64):vec3(.62,.6,.56),vec3(2.2));if(fdT>0.){gv*=mix(vec3(1.),tD(vW.xz/2.,15.),.9*fdT);pa*=mix(vec3(1.),tD(vW.xz/2.4,17.),.9*fdT);}
   c=mix(c,mix(gv*1.9,pa,hard),pv);}
  if(uUW.w>.5){vec2 uq=(vW.xz-uUW.xy)/uUW.z;if(uq.x>.004&&uq.y>.004&&uq.x<.996&&uq.y<.996){vec4 ua=texture(uUA,uq),ub=texture(uUB,uq);
   float de=(ua.r-.5)*16.,sw=ua.b*8.,pv=(ub.r-.5)*16.,sf=ua.g,qd=ub.g*12.75;if(qd>1.&&qd<11.&&vW.y>.02&&distance(cameraPosition,vW)>1300.)discard;/* sol qui dépasserait devant un quai (le terrain proche est déjà coupé net derrière le mur) */
   float dc=length(vW-cameraPosition),fd=1.-smoothstep(60.,240.,dc),aa=clamp(length(fwidth(vW.xz)),.03,1.5),ns=.94+.12*vn(vW.xz*.15);
   // parvis : dalles claires et bordure
   if(pv<aa){vec2 f=fract(vW.xz/2.4)-.5;float j=smoothstep(.45,.485,max(abs(f.x),abs(f.y)));vec3 p=pow(vec3(.89,.81,.66),vec3(2.2))*ns*(.94+.1*hs(floor(vW.xz/2.4)));p=mix(p,p*.72,j*fd);if(ub.b>.02){vec2 q=vW.xz*vec2(.95,1.5);q.x+=floor(q.y)*.5;vec2 g=fract(q)-.5;float k=smoothstep(.36,.48,max(abs(g.x),abs(g.y)));vec3 w=pow(vec3(.80,.74,.63),vec3(2.2))*ns;w*=mix(1.,(.86+.26*hs(floor(q)+5.))*(1.-.3*k),fd);p=mix(p,w,ub.b);}p=mix(p,pow(vec3(.7,.6,.44),vec3(2.2)),smoothstep(-.9,-.8,pv));c=mix(c,p,1.-smoothstep(-aa,aa,pv));}
   // trottoir (villes) ou accotement (campagne)
   float bw=max(sw,1.1);if(de<bw+aa){vec3 s;if(sw>.6){vec2 f=fract(vW.xz/1.5)-.5;float j=smoothstep(.44,.49,max(abs(f.x),abs(f.y)));s=pow(uUY<1910.?vec3(.83,.77,.66):vec3(.88,.84,.77),vec3(2.2))*ns;s=mix(s,s*.74,j*fd);s=mix(s,s*.8,smoothstep(sw-.22,sw-.12,de));}else s=pow(vec3(.73,.7,.55),vec3(2.2))*ns;
    c=mix(c,s,(1.-smoothstep(bw-aa,bw+aa,de))*(sw>.6?1.:.75));}
   if(de<.45+aa){vec3 r;if(sf<.125)r=pow(vec3(.8,.65,.45),vec3(2.2))*(.86+.24*vn(vW.xz*.7)*(.4+.6*fd)+.06*vn(vW.xz*.05));
    else if(sf<.375){vec2 rr=vec2(vW.x+vW.z,vW.x-vW.z)*.7071;vec2 q=rr/vec2(1.3,.65);float row=floor(q.y);q.x+=mod(row,2.)*.5;vec2 f=fract(q)-.5;float j=smoothstep(.40,.48,max(abs(f.x),abs(f.y)));r=pow(vec3(.86,.77,.6),vec3(2.2));r=mix(r,mix(r*(.9+.18*hs(floor(q)+7.)),r*.7,j),fd);}
    else if(sf<.75){vec2 q=vW.xz*vec2(1.5,2.3);q.x+=floor(q.y)*.5;vec2 f=fract(q)-.5;float j=smoothstep(.34,.47,max(abs(f.x),abs(f.y)));r=pow(vec3(.61,.585,.56),vec3(2.2));r=mix(r*(.92+.1*vn(vW.xz*.15)),mix(r*(.82+.36*hs(floor(q)+3.)),r*.55,j),fd);}
    else{r=pow(uUY<1950.?vec3(.54,.55,.58):uUY<1975.?vec3(.37,.39,.44):vec3(.29,.31,.36),vec3(2.2))*(.93+.1*vn(vW.xz*1.9)*fd+.05*vn(vW.xz*.12));}
    if(sw>.6){r*=mix(.72,1.,smoothstep(0.,.5,-de));/* caniveau */vec3 k=pow(uUY<1910.?vec3(.74,.68,.57):vec3(.82,.78,.71),vec3(2.2));c=mix(c,k,1.-smoothstep(.34-aa,.34+aa,de));}
    c=mix(c,r,1.-smoothstep(-aa,aa,de));route7=1.-smoothstep(-1.1,-.3,de);}zde=de;
  }}}
 if(uZW.w>0.&&(uMode==1||(uMode==9&&vA>.25&&vA<.75)))c=zone(c,vW,uMode==9?-9.:zde);
 if(uMode==6){c*=.82+.36*vn(vW.xz*1.7+vW.y*1.3);c*=.75+.25*smoothstep(1.,6.,vW.y-vT.y);}

 if(uAut>0.&&(uMode==0||uMode==6)){float gd=vC.g-max(vC.r,vC.b);if(gd>.05){float h=hs(floor(vT.xz*.21)+floor(vW.xz*.05));vec3 au=pow(mix(vec3(.82,.36,.1),vec3(.93,.7,.18),h),vec3(2.2));c=mix(c,au*(.35+length(c)*1.6),uAut*smoothstep(.05,.14,gd)*(.55+.45*h));}}
 if(uMode==6&&uMo>2.6&&uMo<4.6&&distance(vC,vec3(.45,.66,.29))<.12&&vH.y<9.){c=mix(c,vec3(1.,.74,.9),step(.3,vn(vec2(vL.x*4.7+vL.y*3.1,vL.z*4.9-vL.y*3.7)))*smoothstep(2.6,3.2,uMo)*(1.-smoothstep(4.1,4.6,uMo)));}/* pommiers en fleur */
 /* neige éternelle sur les hauts sommets */if(uMode==1&&uRG>.5&&vW.y>400.){float ne=smoothstep(470.,560.,vW.y+(vn(vW.xz*.012)-.5)*150.)*smoothstep(.35,.7,n.y);c=mix(c,vec3(.86,.9,.97),ne);}
 if(uAut>0.&&uMode==1)c*=mix(vec3(1.),vec3(1.12,.98,.72),uAut*.45);
 float hiv=uRG>.5?max(1.-smoothstep(3.1,4.1,uMo),smoothstep(10.9,11.5,uMo)):0.;/* de décembre à mars, les Alpes sont blanches au-dessus des vallées */
 if((uSnow>0.||hiv>0.)&&(uMode==1||uMode==0||uMode==9||uMode==4||uMode==5||uMode==6||uMode==8)&&n.y>.55&&vW.y>.6){float k=smoothstep(.55,.8,n.y)*(uRG>.5?smoothstep(-.03,.09,uSnow*1.2-vn(vW.xz*.055)*.74-vn(vW.xz*.27+9.)*.26)*.94*smoothstep(.0,.06,uSnow):uSnow*(.75+.25*vn(vW.xz*.3)));/* neige légère = plaques nettes, neige forte = tout couvert */if(uMode==1&&vA>.4)k*=smoothstep(140.,260.,vW.y);/* pas de neige au bord de la Méditerranée */if(uMode==1&&vA>.2&&vA<.4)k=max(k,uSnow*smoothstep(260.,360.,vW.y+(vn(vW.xz*.01)-.5)*80.)*(1.-smoothstep(.6,.9,1.-n.y)*.6));if(hiv>0.){float ln=vW.y+(vn(vW.xz*.013)-.5)*46.+(vn(vW.xz*.09)-.5)*10.;if(uMode==1&&vA>.2&&vA<.4)k=max(k,hiv*smoothstep(108.,136.,ln)*(1.-smoothstep(.42,.62,1.-n.y)*.8));else if(uMode!=1&&vW.y>150.)k=max(k,hiv*smoothstep(165.,200.,ln)*.92);}if(uMode==1)k*=1.-.9*route7;/* chaussées dégagées */c=mix(c,uRG>.5?mix(vec3(.62,.77,1.),vec3(.86,.93,1.03),smoothstep(.25,.75,vn(vW.xz*.028)*.6+vn(vW.xz*.12+4.)*.4)):vec3(.92,.94,.97),k);}
`,SEG2=` if(uMode==4&&abs(vLN.y)<.5){bool sx=abs(vLN.x)>.5;float u=sx?vL.z:vL.x,y=vL.y,hw=sx?vH.z:vH.x;vec3 n0=n;
  if(fdT>0.){vec2 wu=vec2(u+hw,y);float ly=vA>.995?0.:vA>.985?3.:vA>.975?0.:vA>.955?0.:vA>.935?1.:vA>.85?0.:2.;float sc=(ly==1.||ly==2.)?1.5:ly==3.?3.4:3.;
   c*=mix(vec3(1.),tD(wu/sc,ly),(ly==0.?.6:.92)*fdT);if(y<.65&&vA>.9)c*=mix(vec3(1.),tD(wu/2.2,4.),.85*fdT);vec3 tn=tN(wu/sc,ly);n=normalize(n+(tangU(n)*tn.x+vec3(0.,1.,0.)*tn.y)*.55*fdT);nm=1.;}vec3 gl=mix(vec3(.05,.07,.1),vec3(.32,.4,.48),clamp(fract(y/3.1)*.6+.2,0.,1.));
  float th=hs(vT.xz*.013+vec2(3.1,7.7));vec3 SH=th<.25?vec3(.28,.42,.3):th<.45?vec3(.45,.55,.62):th<.6?vec3(.55,.24,.18):th<.8?vec3(.86,.85,.8):vec3(.3,.36,.5);
  float wl=step(.62,hs(floor(vec2((u+hw)/2.7,y/3.1))+floor(vT.xz*.37)));bool front=vLN.z>.5;
  float ao=.72+.28*smoothstep(0.,2.2,y);float grime=.94+.06*vn(vec2((u+vT.x)*1.7,y*.25));
  if(uToon>.5){ao=.9+.1*smoothstep(0.,1.2,y);grime=1.;float gy=clamp(fract(y/3.1)*1.6-.35,0.,1.);gl=mix(vec3(.1,.3,.62),vec3(.45,.75,.98),gy);if(abs(fract((u+hw)*.9+y*.6)-.5)<.07)gl=mix(gl,vec3(.9,.96,1.),.6);
   SH=th<.25?vec3(.12,.42,.2):th<.45?vec3(.15,.32,.7):th<.6?vec3(.62,.12,.08):th<.8?vec3(.85,.82,.76):vec3(.08,.14,.4);}
  if(vA>.75){vec3 cW0=c;
   float Nb=max(1.,floor(hw*2./2.7+.35)),sp=hw*2./Nb,bu=(u+hw)/sp,fu=fract(bu),bi=floor(bu),fv=fract(y/3.1),fl=floor(y/3.1);bool door=front&&bi==floor(Nb*.5)&&y<2.6;
   if(vA>.995){ // maison : volets, encadrements, porte, soubassement
    if(y<.65)c*=.7;
    else if(door){if(fu>.3&&fu<.7&&y<2.35)c=vec3(.2,.12,.07)*(fu>.49&&fu<.51?.6:1.);else if(fu>.26&&fu<.74&&y<2.5)c*=1.15;}
    else if(y>.8&&fv>.28&&fv<.8){if(fu>.32&&fu<.68){c=(fu<.345||fu>.655||fv<.3||fv>.78||abs(fv-.6)<.012||abs(fu-.5)<.01)?vec3(.85,.84,.8):gl;gz=1.;if(fu>.345&&fu<.655&&fv>.3&&fv<.78)em=wl;}else if(fu>.17&&fu<.83)c=SH*(.85+.15*step(.5,fract(fv*14.)));}
    else if(y>.8&&fu>.3&&fu<.7&&fv>.24&&fv<.84)c*=1.12;}
   else if(vA>.985){ // haussmannien
    if(y<4.){c*=.86+.14*step(.12,fract(y*2.));if(fu>.25&&fu<.75&&y>.3&&y<3.4){c=door?vec3(.18,.14,.1):mix(gl,vec3(.5,.42,.3),.2);em=door?0.:1.;}}
    else{float yy=y-4.,fv2=fract(yy/3.1),fl2=floor(yy/3.1);if(fv2<.06)c*=.82;
     if(fu>.3&&fu<.7&&fv2>.12&&fv2<.86){c=(fu<.32||fu>.68||abs(fu-.5)<.012)?vec3(.86,.84,.78):gl;gz=1.;em=wl;}else if(fu>.26&&fu<.74&&fv2>.08&&fv2<.9)c*=1.1;
     if((fl2==1.||fl2==4.)&&fv2>.1&&fv2<.3&&fu>.2&&fu<.8)c=mix(vec3(.08,.09,.1),c,step(.5,fract(fu*30.))*.6);}}
   else if(vA>.975){ // commerce
    if(y<3.3){float g2=fract((u+hw)/4.2);if(y>.25&&y<2.7&&g2>.12&&g2<.88){{gz=1.;c=mix(gl,vec3(.55,.45,.3),.15);}em=1.;}else if(y<.25)c*=.6;}
    else if(fu>.32&&fu<.68&&fv>.28&&fv<.8){c=gl;gz=1.;em=wl;}else if(fu>.18&&fu<.82&&fv>.28&&fv<.8)c=SH;}
   else if(vA>.955){ // colombages
    vec3 bm=vec3(.25,.16,.1);if(y<.7)c*=.68;
    else{bool win=fu>.36&&fu<.64&&fv>.32&&fv<.74&&y>.8;if(win){c=gl;gz=1.;em=wl;}
     else if(fu<.06||fu>.94||fv<.07||fv>.95||(mod(bi+fl,2.)<1.&&abs((fu-.5)-(fv-.5)*.75)<.05&&!(fu>.3&&fu<.7&&fv>.26&&fv<.8)))c=bm;}}
   else if(vA>.935){ // brique, chaînages et linteaux
    if(fdT<=0.)c*=.9+.1*step(.14,fract(y*4.))*step(.06,fract((u+hw)*2.+step(.5,fract(y*2.))*.5));
    if(hw-abs(u)<.55&&fract(y/1.)<.5)c=vec3(.86,.82,.74);
    if(y<.6)c*=.75;
    else if(door){if(fu>.3&&fu<.7&&y<2.35)c=vec3(.22,.15,.1);}
    else if(y>.8&&fu>.32&&fu<.68&&fv>.28&&fv<.78){c=(abs(fu-.5)<.012)?vec3(.85,.84,.8):gl;gz=1.;em=wl;}
    else if(y>.8&&fu>.28&&fu<.72&&fv>.78&&fv<.86)c=vec3(.88,.84,.76);}
   else if(vA>.85){if(y>.6&&fv>.32&&fv<.82){{gz=1.;c=mix(gl,vec3(.45,.55,.6),.25);}em=wl*step(.3,hs(floor(vec2(u/3.,y/3.1)+vT.xz*.07)));}else if(fv<.05)c*=.9;}
   else{float fu6=fract((u+40.)/6.),fv5=fract(y/5.);if(y>1.&&fu6>.15&&fu6<.85&&fv5>.25&&fv5<.7){gz=1.;c=mix(gl,vec3(.5,.6,.55),.3);}}
   c*=grime;
   /* au loin, les fenêtres se fondent dans la façade : plus de grain ni de moiré */float aaW=smoothstep(.28,.85,fwidth(y));c=mix(c,mix(cW0,gl,.22),aaW);em*=1.-aaW*.5;}
  if(gz>0.)n=n0;c*=ao;}
 if((uMode==0||uMode==9)&&vC.r>.99&&abs(vC.g-.949)<.012&&abs(vC.b-.702)<.014)em=uNight>.05?3.5:0.;
 if((uMode==0||uMode==10)&&distance(vC,vec3(.247,.329,.4))<.02){gz=1.;vec3 sk=mix(vec3(.04,.06,.09),vec3(.18,.26,.34),clamp(n.y*.5+.5,0.,1.));c=mix(c,sk,.35);em=uNight>.05?step(.45,hs(floor(vW.xz*.55)+vec2(floor(vW.y*.33))))*1.6:0.;}
 // routes : pavés, asphalte, dalles de trottoir et terre battue dessinés de près
 if(uMode==9&&uUW.w>.5&&vA>.25&&vA<.75){/* surface remplacée par le sol unique */vec2 uq=(vW.xz-uUW.xy)/uUW.z;if(uq.x>.004&&uq.y>.004&&uq.x<.996&&uq.y<.996)discard;}
 if(uMode==9){float dc=length(vW-cameraPosition),fd=1.-smoothstep(60.,240.,dc);
  if(distance(vC,vec3(.608,.584,.561))<.012){vec2 q=vW.xz*vec2(1.5,2.3);q.x+=floor(q.y)*.5;vec2 f=fract(q)-.5;float j=smoothstep(.34,.47,max(abs(f.x),abs(f.y)));float h=hs(floor(q)+3.);c=mix(c*(.92+.1*vn(vW.xz*.15)),mix(c*(.8+.4*h),c*.52,j),fd);}
  else if(distance(vC,vec3(.902,.863,.796))<.02||distance(vC,vec3(.847,.788,.678))<.02){vec2 f=fract(vW.xz/1.5)-.5;float j=smoothstep(.44,.49,max(abs(f.x),abs(f.y)));c=mix(c,c*.78,j*fd);}
  else if(distance(vC,vec3(.863,.773,.604))<.02){/* rue piétonne : dallage en chevrons, teintes chaudes alternées, caniveau central */vec2 r=vec2(vW.x+vW.z,vW.x-vW.z)*.7071;vec2 q=r/vec2(1.3,.65);float row=floor(q.y);q.x+=mod(row,2.)*.5;vec2 f=fract(q)-.5;float j=smoothstep(.40,.48,max(abs(f.x)*1.,abs(f.y)));float h=hs(floor(q)+7.);c=mix(c,mix(c*(.9+.18*h),c*.7,j),fd);}
  else if(distance(vC,vec3(.812,.659,.455))<.02){c*=.86+.24*vn(vW.xz*.7)*(.4+.6*fd)+.06*vn(vW.xz*.05);}
  else if(vC.g<.62&&abs(vC.r-vC.b)<.09&&abs(vC.r-vC.g)<.06){c*=.93+.1*vn(vW.xz*1.9)*fd+.05*vn(vW.xz*.12);}}
 if(uMode==5){if(fdT>0.){bool ax=abs(vLN.x)>abs(vLN.z);float ay=abs(vLN.y);bool chm=distance(vC,vec3(.541,.353,.282))<.02;vec2 ru=ay>.85?vL.xz/2.6:ay<.3?vec2(ax?vL.z:vL.x,vL.y)/(chm?1.3:2.6):vec2(ax?vL.z:vL.x,-vL.y*1.3)/2.6;float ly=chm?1.:vC.r>vC.b+.12?6.:5.;c*=mix(vec3(1.),tD(ru,ly),.92*fdT)*(.9+.14*vn(vW.xz*.9+vT.xz));
   vec3 tn=tN(ru,ly),Tn=tangU(n),Bn=cross(n,Tn);n=normalize(n+(Tn*tn.x+Bn*tn.y)*.6*fdT);nm=1.;}
  else{float tr=fract(vW.y*2.4+vn(vW.xz*.5)*.3);c*=mix(.8,1.04,smoothstep(0.,.3,tr))*(.88+.16*vn(vW.xz*.9+vT.xz));}}
 if(uMode==0&&fdT>0.&&n.y>.6){float ly=-1.,sc=4.;
  if(distance(vC,vec3(.435,.431,.42))<.012){ly=13.;sc=5.;}else if(distance(vC,vec3(.659,.624,.565))<.012){ly=14.;sc=2.6;}else if(distance(vC,vec3(.749,.682,.549))<.012){ly=12.;sc=5.;}
  else if(distance(vC,vec3(.761,.729,.663))<.012||distance(vC,vec3(.702,.663,.561))<.012||distance(vC,vec3(.851,.824,.761))<.012){ly=17.;sc=2.2;}
  else if(distance(vC,vec3(.545,.51,.451))<.012||distance(vC,vec3(.604,.588,.557))<.012){ly=15.;sc=1.6;}
  if(ly>=0.){c*=mix(vec3(1.),tD(vW.xz/sc,ly),.9*fdT);vec3 tn=tN(vW.xz/sc,ly);n=normalize(n+vec3(tn.x,0.,-tn.y)*.45*fdT);nm=1.;}}
`;
/* murs mitoyens : la quatrième ligne de la matrice d'une instance (toujours vide) porte le fuseau du bâtiment ;
   la façade ne bouge pas, les murs de côté rejoignent exactement ceux des voisins, même dans une rue courbe */
function FUSEAU(){const K=T.ShaderChunk;if(K.fuseau7)return;K.fuseau7='1';const M='mat4(vec4(m[0].xyz,0.),vec4(m[1].xyz,0.),vec4(m[2].xyz,0.),vec4(m[3].xyz,1.))'.replace(/m\[/g,'(m)[');
 for(const k of['project_vertex','worldpos_vertex'])K[k]=K[k].replace(/instanceMatrix \* /g,'FIM(instanceMatrix) * ');
 K.begin_vertex='#ifdef USE_INSTANCING\n#ifndef FIM\n#define FIM(m) '+M+'\n#endif\n#endif\n'+K.begin_vertex+'\n#ifdef USE_INSTANCING\ntransformed.x+=(instanceMatrix[2].w-transformed.z)*(instanceMatrix[0].w+instanceMatrix[1].w*transformed.x);\n#endif\n'}
/* l'air de chaque région : soleil doré sur la Côte d'Azur et en Provence, lumière grise et douce en Normandie, air net en montagne.
   soleil r v b, ombre r v b, lointain r v b, épaisseur de la brume ; on passe de l'une à l'autre en douceur */
const AIR={idf:[1,1,1,1,1,1,1,1,1,1],nor:[.86,.91,1.02,1.05,1.08,1.16,.95,.97,1,1.35],cha:[1,.99,.96,1,1,1,1,1,.99,1],rho:[1.03,1,.93,1,1,.98,1.01,1,.98,1],cen:[.95,.98,1,1,1.03,1.05,.97,1,1.01,1.15],pro:[1.11,1.02,.86,1.03,1,.94,1.04,1.01,.95,.85],azu:[1.13,1.03,.84,1.04,1.01,.95,1.05,1.02,.96,.75],mon:[1.13,1.03,.84,1.04,1.01,.95,1.05,1.02,.96,.75],alp:[1.05,1.04,1.04,.92,.98,1.12,.97,1.01,1.05,.55]};let airA=AIR.idf.slice(),airT=0,airR='idf';
const AMBIANCE=c=>{const t=performance.now();if(t-airT>900||!airT){airT=t;try{if(W.gv>=7&&C7.grid)airR=C7.region(Math.max(0,Math.min(WD.MW-1,c.tx)),Math.max(0,Math.min(WD.MD-1,c.tz)))}catch(e){}}const B=AIR[airR]||AIR.idf,k=window.__airvite?1:.03,n=Math.min(1,Math.max(0,((c.dist||0)-2500)/5000));for(let i=0;i<10;i++)airA[i]+=(B[i]*(1-n)+n-airA[i])*k;return airA};
/* un mur presque parallèle aux rayons du soleil reçoit une lumière douce et unie : plus de trame de petits points */
const LUMRAS=T.ShaderChunk.lights_fragment_begin.replace(/(directLight\.color \*= \( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap[^;]*;)/,(m)=>'{vec3 lc3=directLight.color;'+m+'float nl3=dot(geometryNormal,directLight.direction);directLight.color=mix(lc3*(.3+.55*smoothstep(-.12,.06,nl3)),directLight.color,max(smoothstep(.06,.3,nl3),smoothstep(.55,.8,abs(nW3.y))));if(uMode==6||uMode==8)directLight.color=lc3*(.42+.58*smoothstep(-.15,.45,nl3));/* arbres : lumière en dégradé doux, sans bande sombre */}');
function patch(sh){Object.assign(sh.uniforms,U3);sh.uniforms.uMode=this.userData.uMode;
 sh.vertexShader=sh.vertexShader.replace('#include <common>',`#include <common>
attribute vec4 aC;
#ifdef USE_INSTANCING
attribute vec4 iC;
#endif
uniform float uTime;uniform int uMode;
${VARS}`).replace('#include <begin_vertex>',`#include <begin_vertex>
mat4 IM3=mat4(1.);vec4 ic3=vec4(1.);
#ifdef USE_INSTANCING
IM3=FIM(instanceMatrix);ic3=iC;
#endif
vec3 sc3=vec3(length(IM3[0].xyz),length(IM3[1].xyz),length(IM3[2].xyz));
vC3=mix(aC.rgb,aC.rgb*ic3.rgb,aC.a);vU3=aC.rg;if(uMode==8)vC3=vec3(aC.b)*mix(vec3(1.),ic3.rgb,aC.a);vA3=(uMode==1||uMode==9)?aC.a:ic3.a;vL3=position*sc3;vLN3=normal;vT3=IM3[3].xyz;vH3=.5*sc3;
if((uMode==6||uMode==8)&&position.y>1.){float k=(position.y-1.)*(position.y-1.)*.0075,s=sin(uTime*1.3+IM3[3].x*.031+IM3[3].z*.017)+.45*sin(uTime*2.7+IM3[3].z*.05);transformed.xz+=vec2(s,s*.55+.3)*k;}
vW3=(modelMatrix*IM3*vec4(transformed,1.)).xyz;vWN3=mat3(modelMatrix*IM3)*normal;`);
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
uniform float uNight,uSnow,uAut,uTime,uWet,uRG,uUY,uMo;uniform vec4 uCut;uniform sampler2D uUA,uUB;uniform vec4 uUW;uniform sampler2D uZT;uniform vec4 uZW;uniform float uZC;uniform vec2 uMap;uniform vec3 uHz;uniform sampler2D uSolT;uniform int uMode;uniform sampler2D uLeaf;uniform sampler2D uTMk;uniform vec2 uMS;uniform float uTMon,uToon;
${VARS}
${NOISE}
${ZONEG}
uniform float uTexOn;
vec3 tD(vec2 uv,float l){return vec3(.92+.16*vn(uv*2.3+l*7.1));}
vec3 tN(vec2 uv,float l){return vec3(0.,0.,1.);}
vec3 tangU(vec3 n){vec3 c=cross(vec3(0.,1.,0.),n);return dot(c,c)>1e-4?normalize(c):vec3(1.,0.,0.);}
float gz3=0.,em3=0.,nm3=0.;vec3 nW3=vec3(0.,1.,0.);
float hu(int a,int b){uint h=(uint(a)*0x27d4eb2du)^(uint(b)*0x165667b1u);h=(h^(h>>15u))*0x85ebca6bu;h^=h>>13u;h*=0xc2b2ae35u;h^=h>>16u;return float(h)/4294967296.;}
float vn2(vec2 p){vec2 i=floor(p),f=p-i;vec2 s=f*f*(3.-2.*f);int x=int(i.x),y=int(i.y);float a=hu(x,y),b=hu(x+1,y),c=hu(x,y+1),d=hu(x+1,y+1);return a+(b-a)*s.x+(c-a)*s.y+(a-b-c+d)*s.x*s.y;}
vec2 psz(float r){return r<.5?vec2(300,150):r<1.5?vec2(140,90):r<2.5?vec2(320,160):r<3.5?vec2(190,110):r<4.5?vec2(170,110):r<5.5?vec2(200,150):r<6.5?vec2(95,60):r<7.5?vec2(115,55):vec2(95,60);}
vec2 pcen;vec4 parcel(vec2 p,float cls,float reg){vec2 P=psz(reg);float L=P.x,Wd=P.y;
 float wx=p.x+(vn2(p/310.)-.5)*70.,wz=p.y+(vn2(p/310.+vec2(17.,5.))-.5)*70.;float TZ=1700.,ti=floor(wx/TZ),tj=floor(wz/TZ),ang=hu(int(ti),int(tj))*3.1416,ca=cos(ang),sa=sin(ang);
 float u=wx*ca+wz*sa,v=-wx*sa+wz*ca,cu=floor(u/L),fu=u/L-cu,vv=v/Wd+hu(int(cu),77),cv=floor(vv),fv=vv-cv;float id=hu(int(cu),int(cv)*7+13),eu=min(fu,1.-fu)*L;
 float hl=.5;if(hu(int(cu),int(cv)+911)<.45){int hf=fu<.5?0:1;hl=fu<.5?.25:.75;id=hu(int(cu)*2+hf,int(cv)*7+29);eu=min(eu,abs(fu-.5)*L);}
 float uc=(cu+hl)*L,vc=(cv+.5-hu(int(cu),77))*Wd;pcen=vec2(uc*ca-vc*sa,uc*sa+vc*ca);
 float ev=min(fv,1.-fv)*Wd,fx=wx/TZ-ti,fz=wz/TZ-tj;return vec4(id,min(eu,ev),min(min(fx,1.-fx),min(fz,1.-fz))*TZ,v);}

`).replace('#include <color_fragment>',`#include <color_fragment>
{vec3 vC=vC3,vW=vW3,vL=vL3,vLN=vLN3,vT=vT3,vH=vH3;float vA=vA3;vec3 n=dot(vWN3,vWN3)>1e-10?normalize(vWN3):vec3(0.,1.,0.);vec3 vv=normalize(cameraPosition-vW);if(dot(n,vv)<0.&&uMode!=1)n=-n;vec3 c=pow(max(vC,vec3(0.)),vec3(2.2));float gz=0.,em=0.,nm=0.;float fdT=uTexOn*(1.-smoothstep(120.,1400.,length(cameraPosition-vW)));
 if(uMode==8){vec4 lt=texture(uLeaf,vU3);if(lt.a<.42)discard;c=pow(lt.rgb,vec3(2.2))*vC;n=dot(vWN3,vWN3)>1e-10?normalize(vWN3):vec3(0.,1.,0.);nm=1.;
  if(uAut>0.&&vU3.x<.86){float h=hs(floor(vT.xz*.21)+floor(vW.xz*.05));vec3 au=pow(mix(vec3(.82,.36,.1),vec3(.93,.7,.18),h),vec3(2.2));c=mix(c,au*(.3+dot(c,vec3(.3,.6,.1))*2.2),uAut*(.55+.45*h));}}
${SEG1}
${SEG2}
 if(uRG>.5){float ed=min(min(vW.x,uMap.x-vW.x),min(vW.z,uMap.y-vW.z));c=mix(c,pow(uHz,vec3(2.2))*.95,(1.-smoothstep(-200.,1700.,ed))*.92*smoothstep(500.,2600.,length(cameraPosition-vW)));}
 gz3=gz;em3=em;nm3=nm;nW3=n;diffuseColor.rgb=c;if(uMode==3)diffuseColor.a*=vA;}`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
if(uMode==1||nm3>0.)normal=normalize((viewMatrix*vec4(nW3,0.)).xyz);`).replace('#include <opaque_fragment>',`#include <opaque_fragment>
/* le sol se signale au dessin des contours : aucun trait noir dans l'herbe ni sur la chaussée */if(uMode==1||uMode==9&&nW3.y>.7)gl_FragColor.a=.4;`).replace('#include <lights_fragment_begin>',LUMRAS).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
roughnessFactor=gz3>0.?.1:uMode==1?mix(.97,.35,uWet):uMode==5?.8:uMode==4?.9:uMode==6?.92:uMode==8?.78:.86;`).replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
metalnessFactor=gz3>0.?.1:0.;`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
totalEmissiveRadiance+=vec3(1.,.55,.2)*em3*uNight*1.4;`)}
let TOONG=null;function toonGrad(){if(!TOONG){const d=new Uint8Array([105,105,105,255,178,178,178,255,232,232,232,255,255,255,255,255]);TOONG=new T.DataTexture(d,4,1,T.RGBAFormat);TOONG.minFilter=TOONG.magFilter=T.NearestFilter;TOONG.generateMipmaps=false;TOONG.needsUpdate=true}return TOONG}
function stdMat(mode){const o={color:0xffffff,side:T.DoubleSide,transparent:mode===3,depthWrite:mode!==3};const m=E.toon?new T.MeshToonMaterial(Object.assign(o,{gradientMap:toonGrad()})):new T.MeshStandardMaterial(Object.assign(o,{roughness:.8,metalness:0}));m.userData.uMode={value:mode};m.onBeforeCompile=patch;m.customProgramCacheKey=()=>'ldh3';return m}
/* ---------- eau ---------- */
function waterMat(){return new T.ShaderMaterial({transparent:true,depthWrite:true,side:T.DoubleSide,uniforms:Object.assign({uSun:{value:new T.Vector3()},uSunC:{value:new T.Vector3()},uFogC:{value:new T.Vector3()},uZen:{value:new T.Vector3()},uAmbS:{value:new T.Vector3()},uAmbG:{value:new T.Vector3()},uHm:{value:null},uMapS:{value:new T.Vector2(1,1)},uFogD:{value:3000}},U3),
 vertexShader:`varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`uniform vec3 uSun,uSunC,uFogC,uZen,uAmbS,uAmbG;uniform sampler2D uHm;uniform vec2 uMapS;uniform float uRG;uniform vec2 uMap;uniform vec3 uHz;uniform float uTime,uFogD;varying vec3 vW;uniform sampler2D uZT;uniform vec4 uZW;uniform float uZC,uNight;
${NOISE}
${ZONEG}
vec3 skyc(vec3 d){float h=max(d.y,0.);vec3 hz=pow(uFogC,vec3(2.2)),zn=pow(uZen,vec3(2.2));vec3 c=mix(hz,zn,pow(h,.5));float s=max(dot(d,uSun),0.);c+=uSunC*(pow(s,10.)*.06+pow(s,300.)*.9);if(d.y<0.)c=hz*.7;return c;}
void main(){vec3 vv=normalize(cameraPosition-vW);vec2 p=vW.xz;float t=uTime,th=texture2D(uHm,p/uMapS).r,depth=max(0.,vW.y-th);
 if(uRG>.5&&th>vW.y+1.2&&vW.x>0.&&vW.z>0.&&vW.x<uMapS.x&&vW.z<uMapS.y)discard;/* jamais d'eau par-dessus la terre ferme */
 float e1=vn(p*.045+t*vec2(.05,.03)),e2=vn(p*.19-t*vec2(.09,.05)),e3=vn(p*.8+t*.35),f1=vn(p*.045+31.-t*vec2(.03,.05)),f2=vn(p*.19+57.+t*vec2(.05,.1)),f3=vn(p*.8+83.-t*.35);
 vec3 nn=normalize(vec3((e1-.5)*.45+(e2-.5)*.25+(e3-.5)*.12,1.,(f1-.5)*.45+(f2-.5)*.25+(f3-.5)*.12));
 float fr=.02+.98*pow(1.-max(dot(nn,vv),0.),5.);vec3 sky=skyc(reflect(-vv,nn));
 vec3 wc=mix(pow(vec3(.3,.78,.76),vec3(2.2)),pow(vec3(.07,.36,.5),vec3(2.2)),1.-exp(-depth*.09));vec3 amb=mix(uAmbG,uAmbS,.8);
 vec3 hh=normalize(vv+uSun);float sp=pow(max(dot(nn,hh),0.),700.)*(.35+.65*e3);
 vec3 col=mix(wc*(amb*.8+uSunC*.3),sky,fr*.85)+uSunC*sp*3.;
 float fm=(1.-smoothstep(.05,.7,depth))*smoothstep(.45,.85,vn(p*.4+t*.25)*.55+vn(p*1.6-t*.45)*.45+(.6-depth)*.3);
 col=mix(col,pow(vec3(.9,.93,.95),vec3(2.2))*(amb+uSunC*.7),fm*.75);
 if(uZW.w>0.)col=zone(col,vW,200.);
 float a=max(mix(.55,1.,smoothstep(0.,6.,depth)),fm*.9);
 float dist=length(cameraPosition-vW),f=clamp(1.-exp(-pow(dist/uFogD,2.)),0.,1.);col=mix(col,pow(uFogC,vec3(2.2)),f);
 if(uRG>.5){float ed=min(min(vW.x,uMap.x-vW.x),min(vW.z,uMap.y-vW.z));col=mix(col,pow(uHz,vec3(2.2))*.95,(1.-smoothstep(-200.,1800.,ed))*.92*smoothstep(500.,2600.,length(cameraPosition-vW)));}
 gl_FragColor=vec4(col,a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`})}
/* ---------- ciel ---------- */
function skyMat(){return new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,uniforms:Object.assign({uSun:{value:new T.Vector3()},uSunC:{value:new T.Vector3()},uHor:{value:new T.Vector3()},uZen:{value:new T.Vector3()},uCloud:{value:.3}},U3),
 vertexShader:`varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;gl_Position.z=gl_Position.w*.99999;}`,
 fragmentShader:`uniform vec3 uSun,uSunC,uHor,uZen;uniform float uTime,uNight,uCloud;varying vec3 vW;
${NOISE}
float fbm(vec2 p){float a=.5,r=0.;for(int i=0;i<5;i++){r+=a*vn(p);p=p*2.03+vec2(17.3,9.1);a*=.5;}return r;}
void main(){vec3 d=normalize(vW-cameraPosition);float h=max(d.y,0.);vec3 hz=pow(uHor,vec3(2.2)),zn=pow(uZen,vec3(2.2));vec3 c=mix(hz,zn,pow(h,.5));float s=max(dot(d,uSun),0.);
 c+=uSunC*(pow(s,6.)*.05+pow(s,60.)*.18);c+=uSunC*smoothstep(.9994,.9997,s)*14.;
 if(d.y>0.){vec2 cp=d.xz/(d.y+.12)*900.+uTime*vec2(9.,3.);float f=fbm(cp*.0011)*.75+fbm(cp*.004)*.25,cov=uCloud;
  float cl=smoothstep(1.-cov*.85-.12,1.-cov*.85+.18,f)*smoothstep(0.,.18,d.y);float lit=clamp(.55+(fbm(cp*.0011+uSun.xz*.6)-f)*2.2,0.,1.);
  vec3 base=mix(hz,zn,.3)*.85;vec3 cc=mix(base*.75,uSunC*.55+hz*.6,lit)*(1.-uNight*.85);cc+=uSunC*pow(s,8.)*.35*lit;c=mix(c,cc,cl*.92);
  if(uNight>0.){vec2 g=floor(d.xz/(d.y+.3)*260.);c+=vec3(step(.9965,hs(g))*hs(g+3.)*uNight*(1.-cl)*3.);}}
 else c=hz*mix(1.,.75,min(1.,-d.y*5.));
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`})}
const OUTLINE={uniforms:{tDiffuse:{value:null},tDepth:{value:null},res:{value:new T.Vector2(1,1)},near:{value:1},far:{value:1e5},th:{value:1},str:{value:1}},
 vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform sampler2D tDiffuse,tDepth;uniform vec2 res;uniform float near,far,th,str;varying vec2 vUv;
 float ld(vec2 uv){float z=texture2D(tDepth,uv).x;return near*far/(far-z*(far-near));}
 void main(){vec4 c=texture2D(tDiffuse,vUv);vec2 p=th/res;float d=ld(vUv);if(d>far*.98){c.a=1.;gl_FragColor=c;return;}
  float l=ld(vUv-vec2(p.x,0.)),r=ld(vUv+vec2(p.x,0.)),u=ld(vUv+vec2(0.,p.y)),b=ld(vUv-vec2(0.,p.y));
  float l2=max(l,ld(vUv-vec2(2.*p.x,0.))),r2=max(r,ld(vUv+vec2(2.*p.x,0.))),u2=max(u,ld(vUv+vec2(0.,2.*p.y))),b2=max(b,ld(vUv-vec2(0.,2.*p.y)));/* un trait n'entoure que ce qui a au moins deux pixels d'épaisseur : plus de croix autour des mâts */
  float i0=1./d,sil=max(1./l2+1./r2-2.*i0,1./u2+1./b2-2.*i0)/i0;/* en 1/profondeur un plan reste droit : le sol en vue rasante n'est plus pris pour un bord */float sd=clamp(d*.00016,0.,.05);float es=smoothstep(.015+sd,.04+sd*1.3,sil);
  float iw=1./d,lap=abs(1./l+1./r+1./u+1./b-4.*iw)/iw;float ec=smoothstep(.005,.014,lap);
  /* sol contre sol : pas de trait aux plis du terrain, seulement la ligne de crête des collines */
  float so=max(max(c.a,texture2D(tDiffuse,vUv-vec2(p.x,0.)).a),max(max(texture2D(tDiffuse,vUv+vec2(p.x,0.)).a,texture2D(tDiffuse,vUv+vec2(0.,p.y)).a),texture2D(tDiffuse,vUv-vec2(0.,p.y)).a));
  if(so<.7){ec=0.;es*=smoothstep(.12,.4,sil);}c.a=1.;
  float e=max(es*(1.-smoothstep(500.,2200.,d)),ec*.6*(1.-smoothstep(160.,650.,d)))*str;
  c.rgb=mix(c.rgb,vec3(.018,.011,.006),clamp(e,0.,.95));gl_FragColor=c;}`};
const GRADE={uniforms:{tDiffuse:{value:null},sat:{value:1.12},night:{value:0},toon:{value:0}},vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform sampler2D tDiffuse;uniform float sat,night,toon;varying vec2 vUv;void main(){vec3 c=texture2D(tDiffuse,vUv).rgb;float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,sat);c=mix(c,c*c*(3.-2.*c),.18*(1.-toon));c=mix(c,c*vec3(1.02,.99,.92)*.95+vec3(.045,.04,.025),toon*(1.-night*.8));c=mix(c,c*c*(3.-2.*c),.12*toon);c*=mix(vec3(1.02,1.,.97),vec3(.93,.97,1.07),night);vec2 q=vUv-.5;c*=1.-dot(q,q)*.36;gl_FragColor=vec4(c,1.);}`};

Object.assign(E,{
 init(cv){this.cv=cv;let r;try{r=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance',stencil:false})}catch(e){return false}
  /* perte du contexte graphique (appli mise en arrière-plan sur Android) : on sauvegarde, puis on recharge proprement au retour */cv.addEventListener('webglcontextlost',e=>{e.preventDefault();window.__ctxLost=true;try{if(typeof save==='function')save()}catch(_){}},false);
  if(!r.capabilities.isWebGL2)return false;this.r=r;r.outputColorSpace=T.SRGBColorSpace;FUSEAU();T.ShaderChunk.tonemapping_pars_fragment=T.ShaderChunk.tonemapping_pars_fragment.replace(/vec3 CustomToneMapping\( vec3 color \) \{ return color; \}/,'vec3 CustomToneMapping( vec3 color ) { color*=toneMappingExposure;float p=max(color.r,max(color.g,color.b));if(p<.62)return color;float q=1.-.1444/(p-.24);return mix(vec3(q),color*(q/p),.94); }');r.toneMapping=T.CustomToneMapping/* les hautes lumières sont adoucies sans changer la teinte : un toit orange reste orange en plein soleil */;r.toneMappingExposure=1;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.setClearColor(0x9fb8cc);
  const S=this.scene=new T.Scene();this.cam3=new T.PerspectiveCamera(45,1,1,10000);
  this.sunL=new T.DirectionalLight(0xffffff,3);this.sunL.castShadow=true;this.sunL.shadow.mapSize.set(2048,2048);this.sunL.shadow.bias=-.0004;this.sunL.shadow.normalBias=.6;this.sunL.shadow.radius=2.5;S.add(this.sunL);S.add(this.sunL.target);
  this.hemi=new T.HemisphereLight(0xbcd0e0,0x5a5040,1);S.add(this.hemi);S.fog=new T.FogExp2(0xbcd0e0,.0003);
  this.skyM=skyMat();this.skyMesh=new T.Mesh(new T.SphereGeometry(1,32,16),this.skyM);this.skyMesh.frustumCulled=false;this.skyMesh.renderOrder=-1000;S.add(this.skyMesh);
  this.envScene=new T.Scene();this.envSky=new T.Mesh(new T.SphereGeometry(50,32,16),this.skyM);this.envScene.add(this.envSky);this.pmrem=new T.PMREMGenerator(r);this.envT=-99;
  this.mats={};this.toon=((window.SET&&SET.style)||'dessin')==='dessin';for(const k of[0,1,3,4,5,6,8])this.mats[k]=stdMat(k);this.mats[9]=stdMat(9);Object.assign(this.mats[9],{polygonOffset:true,polygonOffsetFactor:-1.5,polygonOffsetUnits:-4});this.r3=true;this.mats[2]=waterMat();
  this.hm=new T.DataTexture(new Uint16Array([T.DataUtils.toHalfFloat(-10)]),1,1,T.RedFormat,T.HalfFloatType);this.hm.needsUpdate=true;this.mapS=[1,1];
  this.leafDepth=()=>LEAFDEPTH||(LEAFDEPTH=leafDepthMat());TRI.lie();this.live=new Set();this.cbf=true;this.postOk=true;
  const s=[.55,.62,.45],l=Math.hypot(...s);this.sun=s.map(v=>v/l);return true},
 resize(){const d=this.dpr=Math.min(this.maxDpr||1.6,window.devicePixelRatio||1);this.W=innerWidth;this.H=innerHeight;this.r.setPixelRatio(d);this.r.setSize(this.W,this.H,false);this.cv.width=Math.round(this.W*d);this.cv.height=Math.round(this.H*d);this.compKey=null},
 setHeightMap(H,nx,nz,w,d){const a=new Uint16Array(H.length);for(let i=0;i<H.length;i++)a[i]=T.DataUtils.toHalfFloat(Math.max(-60000,Math.min(60000,H[i])));
  const t=new T.DataTexture(a,nx,nz,T.RedFormat,T.HalfFloatType);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;t.onUpdate=()=>{t.image.data=null};if(this.hm)this.hm.dispose();this.hm=t;this.mapS=[w,d]},
 /* ---------- maillages ---------- */
 geo(P,N,Cc,I){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3,N instanceof Int8Array));g.setAttribute('aC',new T.BufferAttribute(Cc,4,Cc instanceof Uint8Array));g.setIndex(new T.BufferAttribute(I,1));g.computeBoundingSphere();g.userData.S={n:1,g,mort:false,f:false};g.dispose=GEO_JETE;
  /* mobile : une fois la géométrie envoyée à la carte graphique, on libère la copie en mémoire (jamais relue ensuite) */if(!window.__keepGeo){for(const k of['position','normal','aC'])g.getAttribute(k).onUpload(GEO_FREE);g.index.onUpload(GEO_FREE)}return g},
 /* géométrie sans points (rangée sur le stockage), et retour de ses points */
 geoVide(g){if(g){const S=g.userData.S,D=T.BufferGeometry.prototype.dispose;for(const v of[g,...(S&&S.vues||[])]){D.call(v);v.setIndex(null);for(const k of GEO_K)v.deleteAttribute(k)}return g}g=new T.BufferGeometry();g.userData.S={n:1,g,mort:false,f:false};g.dispose=GEO_JETE;return g},
 geoMet(g,[P,N,Cc,I]){g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3,N instanceof Int8Array));g.setAttribute('aC',new T.BufferAttribute(Cc,4,Cc instanceof Uint8Array));g.setIndex(new T.BufferAttribute(I,1));for(const k of['position','normal','aC'])g.getAttribute(k).onUpload(GEO_FREE);g.index.onUpload(GEO_FREE);const S=g.userData.S;if(S&&S.vues)for(const v of S.vues)GEO_PTS(v,g)},
 /* mémoire : normales sur 1 octet, couleurs sur 1 octet, index sur 2 octets quand c'est possible (≈ moitié moins de mémoire) */
 /* les triangles sans surface (pôles des boules, pointes des cônes) ne servent à rien : jamais envoyés */
 plein(g){const P=g.p,I=g.i,q=(a,b)=>P[a]===P[b]&&P[a+1]===P[b+1]&&P[a+2]===P[b+2];let k=0;for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3;let nul=q(a,b)||q(b,c)||q(a,c);if(!nul){const ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;nul=x*x+y*y+z*z<1e-14}if(nul)continue;if(k!==i){I[k]=I[i];I[k+1]=I[i+1];I[k+2]=I[i+2]}k+=3}if(k<I.length){if(Array.isArray(I))I.length=k;else g.i=I.slice(0,k)}},
 pack(g){if(g.pk)return g.pk;/* déjà rangé */this.plein(g);const nv=g.p.length/3,N=new Int8Array(nv*3),Cc=new Uint8Array(nv*4),gn=g.n,gc=g.c;
  for(let i=0;i<nv*3;i++){const v=gn[i];N[i]=v>=1?127:v<=-1?-127:Math.round(v*127)}
  for(let i=0;i<nv*4;i++){const v=gc[i];Cc[i]=v>=1?255:v<=0?0:Math.round(v*255)}
  return[new Float32Array(g.p),N,Cc,nv<65535?new Uint16Array(g.i):new Uint32Array(g.i)]},
 mesh(g,dyn){const m={geo:this.geo(...this.pack(g)),n:g.i.length,o3:{},icap:0,ic:0,inst:false};return m},
 meshRaw(P,N,Cc,I){return{geo:this.geo(P,N,Cc,I),n:I.length,o3:{},icap:0,ic:0,inst:false,raw:true}},
 clone(src){const g=new T.BufferGeometry();GEO_PTS(g,src.geo);g.boundingSphere=src.geo.boundingSphere;g.userData.leaf=src.geo.userData.leaf;GEO_PART(g,src.geo);return{geo:g,n:src.n,o3:{},icap:0,ic:0,inst:false,src}},
 free(m){if(!m)return;if(m.los){for(const l of m.los.values())this.free(l);m.los=null}for(const k in m.o3){const o=m.o3[k];o.removeFromParent();this.live.delete(o)}m.o3={};if(!m.src)m.geo.dispose();else if(!m.lache){m.lache=true;GEO_LACHE(m.geo.userData.S,m.geo)}},
 update(m,g){const old=m.geo;m.geo=this.geo(...this.pack(g));m.n=g.i.length;for(const k in m.o3)m.o3[k].geometry=m.geo;old.dispose()},
 updateArr(m,which,arr){const k={pb:'position',nb:'normal',cb:'aC'}[which];const a=m.geo.getAttribute(k);a.array.set(arr);a.needsUpdate=true},
 inst(m,cap){if(cap>m.icap||!m.im){m.icap=Math.max(cap,1);m.im=new T.InstancedBufferAttribute(new Float32Array(m.icap*16),16);m.im.setUsage(T.DynamicDrawUsage);m.icA=new T.InstancedBufferAttribute(new Float32Array(m.icap*4),4);m.icA.setUsage(T.DynamicDrawUsage);
  m.geo.setAttribute('iC',m.icA);for(const k in m.o3){const o=m.o3[k];o.removeFromParent();this.live.delete(o)}m.o3={}}m.ic=0;m.inst=true;return m.im.array},
 put(m,mat,r,g,b,a){if(m.ic>=m.icap){this.drop=(this.drop||0)+1;return}m.im.array.set(mat,m.ic*16);const o=m.ic*4,d=m.icA.array;d[o]=r;d[o+1]=g;d[o+2]=b;d[o+3]=a;m.ic++},
 flush(m){if(!m.im)return;m.im.needsUpdate=true;m.icA.needsUpdate=true;m.inst=true},
 /* niveau de détail : version allégée d'un maillage instancié, qui partage ses instances */
 lod(m,src){if(!src||!m)return m;if(!m.los)m.los=new Map();let l=m.los.get(src);if(!l){l=this.clone(src);m.los.set(src,l)}if(l.icA!==m.icA){for(const k in l.o3){const o=l.o3[k];o.removeFromParent();this.live.delete(o)}l.o3={};if(m.icA)l.geo.setAttribute('iC',m.icA)}l.im=m.im;l.icA=m.icA;l.icap=m.icap;l.ic=m.ic;l.inst=m.inst;return l},
 obj(m,mode,blend){if(m.geo.userData.leaf)mode=8;const key=mode+(blend?'b':'');let o=m.o3[key];if(o)return o;const mat=this.mats[mode]||this.mats[0];
  if(m.inst&&m.im){o=new T.InstancedMesh(m.geo,mat,m.icap);o.instanceMatrix=m.im}else o=new T.Mesh(m.geo,mat);
  o.matrixAutoUpdate=false;o.frustumCulled=false;if(mode===8){if(!LEAFDEPTH)LEAFDEPTH=leafDepthMat();o.customDepthMaterial=LEAFDEPTH}o.receiveShadow=mode!==2&&mode!==3;if(mode===2)o.renderOrder=5;if(mode===3)o.renderOrder=6;m.o3[key]=o;this.scene.add(o);return o},
 /* ---------- rendu ---------- */
 postSetup(){const r=this.r,key=[this.cv.width,this.cv.height,this.post,this.bloom,this.msaa,this.ssao,this.toon].join();if(this.compKey===key)return;this.compKey=key;
  if(this.comp){this.comp.dispose&&this.comp.dispose();this.comp=null}if(!this.post||!A)return;
  const rt=new T.WebGLRenderTarget(this.cv.width,this.cv.height,{type:T.HalfFloatType,samples:this.msaa&&!this.toon?4:0});if(this.toon){rt.depthTexture=new T.DepthTexture(this.cv.width,this.cv.height);rt.stencilBuffer=true;rt.depthTexture.format=T.DepthStencilFormat;rt.depthTexture.type=T.UnsignedInt248Type}const c=this.comp=new A.EffectComposer(r,rt);c.setPixelRatio(1);c.setSize(this.cv.width,this.cv.height);
  c.addPass(new A.RenderPass(this.scene,this.cam3));
  if(this.toon){const op=this.outP=new A.ShaderPass(OUTLINE);const orig=op.render.bind(op);op.render=(rr,w,rd,dt,mk)=>{op.uniforms.tDepth.value=rd.depthTexture;orig(rr,w,rd,dt,mk)};
   op.uniforms.res.value.set(this.cv.width,this.cv.height);op.uniforms.th.value=Math.max(1.6,Math.min(3,this.cv.width/620));c.addPass(op)}else this.outP=null;
  if(this.ssao&&A.GTAOPass){const g=new A.GTAOPass(this.scene,this.cam3,this.cv.width,this.cv.height);g.blendIntensity=.85;g.updateGtaoMaterial({radius:6,distanceExponent:1.5,thickness:4,scale:1,samples:12});c.addPass(g);this.gtao=g}else this.gtao=null;
  if(this.bloom){this.bloomP=new A.UnrealBloomPass(new T.Vector2(this.cv.width>>1,this.cv.height>>1),.22,.5,1.05);c.addPass(this.bloomP)}
  c.addPass(new A.OutputPass());this.gradeP=new A.ShaderPass(GRADE);c.addPass(this.gradeP);if((!this.msaa||this.toon)&&A.SMAAPass)c.addPass(new A.SMAAPass(this.cv.width,this.cv.height))},
 render(objs){const r=this.r,S=this.scene,c=this.cam,cm=this.cam3;
  U3.uTexOn.value=(texReady>=2&&this.tex!==false&&!this.toon)?1:0;U3.uRG.value=(typeof W!=='undefined'&&W.gv>=7&&U3.uSolT.value&&U3.uSolT.value.image.width>1)?1:0;{const sk=this.sky||[.74,.83,.9];U3.uHz.value.set(sk[0],sk[1],sk[2])}U3.uToon.value=this.toon?1:0;U3.uNight.value=this.night;U3.uMo.value=typeof G!=='undefined'&&G.month!=null&&typeof MONTH!=='undefined'?(G.month%12)+Math.min(1,(G.acc||0)/MONTH):5.5;U3.uUY.value=typeof year==='function'&&typeof G!=='undefined'&&G.month!=null?year():1900;U3.uSnow.value=this.snow;U3.uAut.value=this.aut||0;U3.uTime.value=this.time;U3.uWet.value=this.wet||0;this.cut15=U3.uCut.value;
  const near=this.near15||Math.max(1,c.dist*.02),far=c.dist*6+6000;cm.near=near;cm.far=far;cm.fov=c.fov*180/Math.PI;cm.aspect=this.W/this.H;cm.position.set(...this.eye);cm.up.set(0,1,0);cm.lookAt(c.tx,c.ty,c.tz);cm.updateProjectionMatrix();cm.updateMatrixWorld();
  // lumières
  const am=AMBIANCE(c);const sc=[this.sunC[0]*am[0],this.sunC[1]*am[1],this.sunC[2]*am[2]],mx=Math.max(sc[0],sc[1],sc[2],1e-4),sun=this.sun;this.sunL.color.setRGB(sc[0]/mx,sc[1]/mx,sc[2]/mx,T.LinearSRGBColorSpace);this.sunL.intensity=mx*Math.PI*.95;
  const tx=c.tx,tz=c.tz;this.sunL.position.set(tx+sun[0]*800,c.ty+sun[1]*800,tz+sun[2]*800);this.sunL.target.position.set(tx,c.ty,tz);this.sunL.target.updateMatrixWorld();
  this.sunL.castShadow=!!this.shadowOn;
  const a=[this.ambS[0]*am[3],this.ambS[1]*am[4],this.ambS[2]*am[5]],g=this.ambG;this.hemi.color.setRGB(a[0],a[1],a[2],T.LinearSRGBColorSpace);this.hemi.groundColor.setRGB(g[0],g[1],g[2],T.LinearSRGBColorSpace);this.hemi.intensity=Math.PI*.55;
  S.environmentIntensity=.45;
  S.fog.color.setRGB(Math.min(1,this.sky[0]*am[6]),Math.min(1,this.sky[1]*am[7]),Math.min(1,this.sky[2]*am[8]),T.SRGBColorSpace);S.fog.density=am[9]/((c.dist*3.4+1600)*(this.fogK||1));
  const su=this.skyM.uniforms;su.uSun.value.set(...sun);su.uSunC.value.set(...sc);su.uHor.value.set(...this.sky);su.uZen.value.set(...this.zen);su.uCloud.value=this.cloud==null?.3:this.cloud;
  this.skyMesh.position.copy(cm.position);this.skyMesh.scale.setScalar(far*.9);this.skyMesh.updateMatrixWorld();
  const wu=this.mats[2].uniforms;wu.uSun.value.set(...sun);wu.uSunC.value.set(...sc);wu.uFogC.value.set(...this.sky);wu.uZen.value.set(...this.zen);wu.uAmbS.value.set(...a);wu.uAmbG.value.set(...g);wu.uHm.value=this.hm;wu.uMapS.value.set(this.mapS[0],this.mapS[1]);wu.uFogD.value=(c.dist*3.4+1600)*(this.fogK||1);
  // éclairage d'environnement recalculé depuis le ciel de temps en temps
  if(this.time-this.envT>40||Math.abs((this.envNight??-1)-this.night)>.08){this.envT=this.time;this.envNight=this.night;const prev=this.envRT;this.envSky.updateMatrixWorld();this.envRT=this.pmrem.fromScene(this.envScene,0,.1,200);S.environment=this.envRT.texture;if(prev)prev.dispose()}
  // objets
  TRI.image(objs,c);
  r.toneMappingExposure=(this.exposure||.55)*(1+this.night*.3)*(this.toon?1:1.2);
  this.postSetup();
  if(this.comp){if(this.outP){this.outP.uniforms.near.value=cm.near;this.outP.uniforms.far.value=cm.far}if(this.gradeP){this.gradeP.uniforms.toon.value=this.toon?1:0;this.gradeP.uniforms.night.value=this.night;this.gradeP.uniforms.sat.value=this.toon?1.3:(this.sat||1.12)}this.comp.render()}else r.render(S,cm)}
});
TRI.installe(T);
};;
