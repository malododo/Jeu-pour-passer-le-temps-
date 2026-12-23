/* Modèles 3D : arbres, bâtiments, industries, gares, véhicules */
'use strict';
const MOD={};
function cylZ(g,m,x,y,z,r,len,seg,col){const rot=new Float32Array([1,0,0,0,0,0,1,0,0,-1,0,0,x,y,z-len/2,1]);return g.cyl(m?M4.mul(m,rot):rot,0,0,0,r,r,len,seg,col)}

/* réserve de modèles : chacun n'est fabriqué qu'à sa première utilisation ($ = contenu brut, sans rien fabriquer) */
const reserve=()=>{const s=Object.create(null);return new Proxy(s,{get(o,k){if(k==='$')return s;const v=o[k];if(typeof v!=='function')return v;let m=null;try{m=v()}catch(e){console.error('modèle',String(k),e)}if(!m&&v.avant)m=typeof v.avant==='function'?v.avant():v.avant;return o[k]=m},set(o,k,v){if(typeof v==='function')v.avant=o[k];o[k]=v;return true}})};
function buildModels(){
 /* arbres */
 let g=new Geo();g.cyl(null,0,0,0,.38,.22,4,6,C('#4e3b2b'));g.cyl(M4.trs(0,3.2,0,0,1,1,1),0,0,0,.16,.08,2.2,4,C('#4e3b2b'));g.ball(null,0,5.9,0,3.1,C('#557f38',1),7);g.ball(null,1.6,5,.8,2.3,C('#4d7633',1),6);g.ball(null,-1.4,5.2,-.9,2.2,C('#5e8a3e',1),6);g.ball(null,.3,7.3,-.4,2,C('#64923f',1),6);MOD.treeD=E.mesh(g);
 g=new Geo();g.cyl(null,0,0,0,.3,.2,2.2,5,C('#4e3b2b'));g.cyl(null,0,1.5,0,3,0,4.2,7,C('#30573a',1));g.cyl(null,0,3.6,0,2.4,0,4,7,C('#35603e',1));g.cyl(null,0,5.6,0,1.7,0,3.6,7,C('#3a6942',1));g.cyl(null,0,7.4,0,1,0,2.8,6,C('#3f7046',1));MOD.treeC=E.mesh(g);
 g=new Geo();g.cyl(null,0,0,0,.3,.2,2.5,5,C('#5b4330'));g.ball(M4.trs(0,0,0,0,1,2.4,1),0,3.6,0,2.1,C('#5c8a3a',1),6);MOD.treeP=E.mesh(g);
 /* bâtiments : murs et toits unitaires */
 g=new Geo();g.box(null,0,0,0,1,1,1,C('#ffffff',1));MOD.wall=E.mesh(g);
 g=new Geo();g.roof(null,0,0,0,1.08,1,1.08,C('#ffffff',1));MOD.roof=E.mesh(g);
 g=new Geo();g.box(null,0,0,0,1.02,1,1.02,C('#ffffff',1));g.box(null,.2,1,.15,.18,1.2,.14,C('#9aa0a4'));MOD.flat=E.mesh(g);
 g=new Geo();{const a=-.54,b=.54,f=-.54,h=.54;const col=C('#ffffff',1);g.quad(null,[a,0,h],[b,0,h],[.26,1,0],[-.26,1,0],col);g.quad(null,[b,0,f],[a,0,f],[-.26,1,0],[.26,1,0],col);g.tri(null,[b,0,h],[b,0,f],[.26,1,0],col);g.tri(null,[a,0,f],[a,0,h],[-.26,1,0],col)}MOD.hip=E.mesh(g);
 g=new Geo();{const col=C('#ffffff',1),a=-.52,b=.52,f=-.52,h=.52,i=.36;g.quad(null,[a,0,h],[b,0,h],[i,.62,i],[-i,.62,i],col);g.quad(null,[b,0,f],[a,0,f],[-i,.62,-i],[i,.62,-i],col);g.quad(null,[b,0,h],[b,0,f],[i,.62,-i],[i,.62,i],col);g.quad(null,[a,0,f],[a,0,h],[-i,.62,i],[-i,.62,-i],col);g.quad(null,[-i,.62,-i],[-i,.62,i],[i,.62,i],[i,.62,-i],C('#5a5f66'))}
 g.box(null,.25,.55,.2,.08,.55,.08,C('#8a5a48'));g.box(null,-.2,.55,-.15,.08,.55,.08,C('#8a5a48'));MOD.mansard=E.mesh(g);
 g=new Geo();g.box(null,0,0,0,.08,1,.08,C('#8a5a48'));MOD.chim=E.mesh(g);
 g=new Geo();for(let k=0;k<4;k++){const x=-.375+k*.25;g.quad(null,[x-.125,0,-.52],[x-.125,0,.52],[x+.125,.55,.52],[x+.125,.55,-.52],C('#ffffff',1));g.quad(null,[x+.125,.55,-.52],[x+.125,.55,.52],[x+.125,0,.52],[x+.125,0,-.52],C('#cfe0e6'))}MOD.saw=E.mesh(g);
 g=new Geo();for(const x of[-.25,.25]){g.box(null,x,.05,.3,.16,.35,.22,C('#ffffff',1));g.roof(null,x,.4,.3,.2,.18,.26,C('#5a5f66'));g.box(null,x,.12,.415,.1,.2,.01,C('#26303a'))}MOD.dorm=E.mesh(g);
 g=new Geo();g.box(null,0,0,0,1.05,.1,1.05,C('#3d3f42'));g.box(null,0,.1,.52,1.04,.5,.02,C('#4a4c50'));g.box(null,0,.1,-.52,1.04,.5,.02,C('#4a4c50'));/* jardinières fleuries accrochées aux balcons */{const FLc=['#e0553a','#f2b632','#e86aa0','#ffffff','#c0392b'];for(const zz of[.5,-.5])for(let k=0;k<7;k++){if((k*3+(zz>0?1:0))%4===3)continue;const x=-.43+k*.143;g.box(null,x,.6,zz,.075,.16,.022,C('#9a6a3a'));g.box(null,x,.76,zz,.08,.12,.03,C('#4f8a3a'));g.box(null,x,.86,zz,.06,.06,.022,C(FLc[(k+(zz>0?2:0))%5]))}}MOD.balc=E.mesh(g);
 g=new Geo();g.box(null,0,0,0,1.06,.18,1.06,C('#ffffff',1));for(const s2 of[-1,1])g.quad(null,[-.53,.18,s2*.53],[.53,.18,s2*.53],[.53,-.25,s2*.68],[-.53,-.25,s2*.68],C('#ffffff',1));MOD.awn=E.mesh(g);
 g=new Geo();g.cyl(null,0,0,0,.5,.5,1,10,C('#ffffff',1));g.cyl(null,0,1,0,.6,0,.45,10,C('#4f5660'));g.cyl(null,0,1.45,0,.04,.02,.12,4,C('#3a3d40'));MOD.turret=E.mesh(g);
 MOD.cars=carGeos();
 MOD.port=E.mesh(portGeo());
 /* traverse, poteau caténaire, pile de pont */
 g=new Geo();g.box(null,0,-.16,0,.24,.16,2.5,C('#5d4a3b'));MOD.sleeper=E.mesh(g);
 g=new Geo();g.box(null,0,0,0,.3,7.2,.3,C('#7c8287'));g.box(null,0,6.6,-1.6,.18,.18,3.4,C('#7c8287'));MOD.pole=E.mesh(g);
 g=new Geo();g.box(null,0,0,0,2.2,1,3.2,C('#a59d8e'));MOD.pier=E.mesh(g);
 /* fumée */
 g=new Geo();g.ball(null,0,0,0,1,C('#ffffff',1),16);g.ball(null,.55,.25,.2,.62,C('#ffffff',1),12);g.ball(null,-.5,.15,-.25,.58,C('#ffffff',1),12);g.ball(null,.05,.55,-.1,.55,C('#ffffff',1),12);MOD.puff=E.mesh(g);
 g=new Geo();{const T=C('#ffffff',1),mt=C('#2d2f31'),wd=C('#7a5a3a'),cl=C('#eeeae0');for(let k=-1;k<=1;k++){const x=k*2.4;g.cyl(null,x,0,0,.05,.05,.72,5,mt);g.cyl(null,x,.72,0,.38,.38,.04,10,cl);for(const s of[-1,1]){g.box(null,x+s*.62,0,0,.38,.45,.38,wd);g.box(null,x+s*.8,.45,0,.06,.45,.38,wd)}
  g.cyl(null,x,.76,0,.03,.03,1.7,4,mt);g.cyl(null,x,2.2,0,1.15,0,.5,8,T);g.cyl(null,x,2.08,0,1.15,1.15,.12,8,T)}}MOD.terr=E.mesh(g);
 g=new Geo();{const gr=C('#2f4a38'),po=C('#e8dcc0');g.cyl(null,0,0,0,.72,.66,.35,12,gr);g.cyl(null,0,.35,0,.6,.6,2.5,12,po);for(let k=0;k<6;k++){const a=k/6*Math.PI*2;g.box(M4.trs(Math.cos(a)*.6,.9,Math.sin(a)*.6,-a,1,1,1),0,0,0,.03,1.2,.5,C(['#c0392b','#2c5d9a','#d9a52b','#3f7f4a','#8e3b6e','#d96d2b'][k]))}
  g.cyl(null,0,2.85,0,.7,.7,.15,12,gr);g.ball(M4.trs(0,0,0,0,1,.6,1),0,5.1,0,.62,gr,8);g.cyl(null,0,3.4,0,.08,.03,.5,4,gr)}MOD.morris=E.mesh(g);
 /* industries */
 MOD.ind={};for(const t of Object.keys(INDT))MOD.ind[t]=E.mesh(indGeo(t));
 /* véhicules */
 MOD.veh=reserve();MOD.load={};
 for(const v of VEH){MOD.veh[v.id]=()=>E.mesh(vehGeo(v))}
 g=new Geo();g.box(null,0,2.2,0,1,1,2.2,C('#1b1b1b'),C('#141414'));MOD.load.charbon=E.mesh(g);
 g=new Geo();for(let k=0;k<6;k++)g.cylX(null,0,1.9+(k%3)*.62+(k>2?.5:0),(k%3-1)*.62,.32,1,5,C('#a0703c'));MOD.load.bois=E.mesh(g);
 g=new Geo();g.box(null,0,2.9,0,1,.6,2.1,C('#d9b449'));MOD.load.cereales=E.mesh(g);
 g=new Geo();g.box(null,0,2.2,0,1,1,2.2,C('#7a3d2e'),C('#6a3426'));MOD.load.fer=E.mesh(g);
 g=new Geo();for(let k=0;k<4;k++)g.box(null,0,1.55+Math.floor(k/2)*.45,(k%2-.5)*1.2,1,.4,.9,C('#8c98a3'));MOD.load.acier=E.mesh(g);
 MOD.mark={};for(const t of['notredame','cathedrale','eglise','chapelle','mairie','beffroi','halle','chateau_eau','moulin','chateau','phare','tour_fer','arc'])lazyMark(t);
 g=new Geo();for(let k=0;k<4;k++){const a=k*Math.PI/2,c=Math.cos(a),s2=Math.sin(a);const m=new Float32Array([1,0,0,0,0,c,s2,0,0,-s2,c,0,0,0,0,1]);const wd=C('#6b4a30');g.box(m,0,0,0,.28,8.2,.32,wd);for(const z of[.25,1.75])g.box(m,0,1.4,z,.1,6.7,.1,wd);for(let y=1.4;y<=8.1;y+=.75)g.box(m,0,y,1,.1,.08,1.6,wd);g.box(m,.06,1.6,1,.04,6.2,1.4,C('#efe6d0'))}g.cyl(null,0,0,0,.4,.4,.5,8,C('#4a3a2a'));MOD.blades=E.mesh(g);
 MOD.bus=reserve();for(const v of RVEH)MOD.bus[v.id]=()=>E.mesh(busGeo(v));
 g=new Geo();g.box(null,0,0,0,.25,1.3,.25,C('#d8d8d8'));g.box(null,0,0,0,.4,.3,.4,C('#555555'));g.box(null,0,1.3,0,.3,1.6,.3,C('#e6e6e6'));g.box(null,0,2.9,0,.9,.05,.08,C('#c8372d'));MOD.bpost=E.mesh(g);
 g=new Geo();for(let k=0;k<6;k++)g.box(null,.2+k*.66+.33,-.06,0,.66,.12,.1,k%2?C('#f2f2f2'):C('#d32f2f'));MOD.barm=E.mesh(g);
 g=new Geo();g.box(null,-.2,2.2,0,.12,.35,.35,C('#ffffff',1));g.box(null,-.2,2.2,.42,.12,.35,.35,C('#ffffff',1));MOD.blight=E.mesh(g);
 g=new Geo();{const fr=C('#2f3a36'),gl=C('#bcd4dc'),pv=C('#a59f94'),LT=C('#fff2b3');
  g.box(null,0,-.05,-.7,5.6,.16,2.6,pv);g.box(null,0,0,.62,5.6,.14,.22,C('#d8d3c8'));
  for(const x of[-2.1,2.1])for(const z of[-1.55,-.15])g.box(null,x,0,z,.1,2.55,.1,fr);
  g.box(null,0,2.52,-.75,4.6,.1,1.9,fr);g.box(null,0,2.62,-.75,4.4,.06,1.7,C('#8fa7ad'));
  g.box(null,-.55,.18,-1.55,3,2.25,.04,gl);for(const x of[-2.1,2.1])g.box(null,x,.18,-.9,.04,2.2,1.2,gl);
  g.box(null,1.55,.12,-1.55,1.1,2.3,.14,fr);g.box(null,1.55,.25,-1.47,.95,2.05,.03,LT);g.box(null,1.55,.25,-1.63,.95,2.05,.03,C('#3b6ea5'));
  g.box(null,-.6,.45,-1.3,2.4,.06,.4,C('#7a5a3a'));for(const x of[-1.6,.4])g.box(null,x,0,-1.3,.08,.45,.3,fr);
  g.box(null,2.9,0,.35,.09,3.1,.09,C('#4a4f52'));g.box(null,2.9,2.55,.35,.07,.7,.62,C('#1f5fa6'));g.box(null,2.9,2.72,.35,.08,.34,.4,C('#ffffff'));g.box(null,2.9,1.25,.35,.07,.6,.4,C('#f2efe6'))}
MOD.stop=E.mesh(g);
}
/* un monument n'est fabriqué que lorsqu'on s'en approche pour la première fois */
function lazyMark(t){const cfg={configurable:true,enumerable:true};Object.defineProperty(MOD.mark,t,{...cfg,get(){const m=E.mesh(markGeo(t));Object.defineProperty(MOD.mark,t,{...cfg,writable:true,value:m});return m},set(v){Object.defineProperty(MOD.mark,t,{...cfg,writable:true,value:v})}})}
function markGeo(t){const g=new Geo(),st=C('#d8cdb5'),st2=C('#c9bda3'),sl=C('#4f5660'),br=C('#a5543e'),wh=C('#f2eee4'),dk=C('#2c3036');
 const tower=(x,z,w,h,sp,col,rc)=>{g.box(null,x,0,z,w,h,w,col);g.cyl(null,x,h,z,w*.72,0,sp,4,rc||sl)};
 const pyr=(x,y,z,w,h,col)=>{const a=w/2;g.quad(null,[x-a,y,z+a],[x+a,y,z+a],[x,y+h,z],[x,y+h,z],col);g.quad(null,[x+a,y,z-a],[x-a,y,z-a],[x,y+h,z],[x,y+h,z],col);g.tri(null,[x+a,y,z+a],[x+a,y,z-a],[x,y+h,z],col);g.tri(null,[x-a,y,z-a],[x-a,y,z+a],[x,y+h,z],col)};
 const beam=(a,b,th,col)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dy,dz);const m=M4.basis(a[0],a[1],a[2],dx,dy,dz);g.box(m,L/2,-th/2,0,L,th,th,col)};
 switch(t){
  case'tour_fer':{const bz=C('#6e5b45'),bz2=C('#5d4c3a'),lv=[[19,0],[10.5,19],[5.2,44],[1.9,84],[.6,93]];
   g.box(null,0,-.4,0,60,.8,60,C('#cfc6ae'));
   for(let k=0;k<lv.length-1;k++){const[s0,y0]=lv[k],[s1,y1]=lv[k+1],th=k<2?1.3:.8;
    for(const[cx,cz]of[[1,1],[1,-1],[-1,-1],[-1,1]]){beam([cx*s0,y0,cz*s0],[cx*s1,y1,cz*s1],th,bz);if(k<2){const o=k?2.2:3.4;beam([cx*(s0-o),y0,cz*(s0-o)],[cx*(s1-o*.6),y1,cz*(s1-o*.6)],th*.8,bz2)}}
    const sub=k<2?3:k===2?4:2;for(let q=0;q<sub;q++){const f0=q/sub,f1=(q+1)/sub,sA=s0+(s1-s0)*f0,sB=s0+(s1-s0)*f1,yA=y0+(y1-y0)*f0,yB=y0+(y1-y0)*f1;
     for(const[ax,az,bx,bz2_]of[[1,1,1,-1],[1,-1,-1,-1],[-1,-1,-1,1],[-1,1,1,1]]){beam([ax*sA,yA,az*sA],[bx*sB,yB,bz2_*sB],.45,bz2);beam([bx*sA,yA,bz2_*sA],[ax*sB,yB,az*sB],.45,bz2);beam([ax*sB,yB,az*sB],[bx*sB,yB,bz2_*sB],.5,bz2)}}}
   for(const[ax,az,bx,bz2_]of[[1,1,1,-1],[1,-1,-1,-1],[-1,-1,-1,1],[-1,1,1,1]]){let pr=null;for(let q=0;q<=8;q++){const f=q/8,s0=19-3.5,x=ax*s0+(bx-ax)*s0*f,z=az*s0+(bz2_-az)*s0*f,y=7+Math.sin(f*Math.PI)*8;const pt=[x,y,z];if(pr)beam(pr,pt,.9,bz);pr=pt}}
   g.box(null,0,18.5,0,24,2.2,24,bz);g.box(null,0,20.7,0,24.5,.6,24.5,C('#4a3d30'));g.box(null,0,43.5,0,12,1.6,12,bz);g.box(null,0,83,0,4.6,3.2,4.6,bz);g.cyl(null,0,86.2,0,.35,.15,12,5,bz2);break}
  case'arc':{const a=C('#ddd3bd'),b=C('#cbbfa6');g.box(null,0,-.4,0,26,.8,40,C('#cfc6ae'));for(const sz of[-1,1]){g.box(null,0,0,sz*11.5,11,25,9,a);g.box(null,0,0,sz*11.5,11.6,1.2,9.6,b);g.box(null,0,10,sz*11.5,11.4,.8,9.4,b)}
   g.box(null,0,25,0,11,5.5,32,a);g.box(null,0,24.6,0,11.6,.8,32.6,b);g.box(null,0,30.5,0,11.8,1.6,32.8,b);
   for(let q=0;q<=6;q++){const f=q/6,an=f*Math.PI,zz=-7*Math.cos(an),yy=18+7*Math.sin(an);g.box(null,0,yy,zz,11.2,25-yy+.5,1.3,a)}break}
  case'cathedrale':g.box(null,0,-.5,0,74,1,40,C('#b9b1a0'));g.box(null,0,0,0,52,20,16,st);g.roof(null,0,20,0,53,9,17,sl);g.box(null,4,0,0,14,22,38,st2);g.roof(null,4,22,0,15,8,39,sl);
   g.cyl(null,26,0,0,8,8,18,12,st);g.cyl(null,26,18,0,8.3,0,7,12,sl);for(const z of[-6,6]){tower(-30,z,9,40,18,st)}g.box(null,-26.2,6,0,.3,8,5,dk);g.cyl(null,4,30,0,3,0,16,8,sl);break;
  case'eglise':g.box(null,0,-.4,0,40,.8,22,C('#b9b1a0'));g.box(null,2,0,0,22,10,11,st);g.roof(null,2,10,0,23,5,12,sl);tower(-12,0,6.5,22,13,st);g.box(null,-15.3,3,0,.2,4,2,dk);break;
  case'chapelle':g.box(null,0,0,0,14,6.5,7,st);g.roof(null,0,6.5,0,15,3.6,8,C('#7a3b2e'));g.box(null,-7,6.5,0,1.2,4,2.6,st);g.box(null,-7.2,8.3,0,.4,1.2,1.2,dk);break;
  case'mairie':g.box(null,0,-.4,0,36,.8,26,C('#c4bba8'));g.box(null,0,0,0,26,11,13,wh);g.box(null,0,11,0,27,.6,14,st2);g.roof(null,0,11.6,0,26,4.2,13,sl);
   g.box(null,0,0,0,6,18,6,wh);g.cyl(null,0,18,0,3.4,0,5,8,sl);g.cyl(null,0,14,-3.05,1.4,1.4,.15,16,C('#f6f1e2'));g.box(null,0,22.5,0,.15,5,.15,C('#444444'));g.box(null,0,25.6,.9,.05,1.2,1.8,C('#2b4fa0'));break;
  case'beffroi':g.box(null,0,0,0,10,30,10,br);g.box(null,0,30,0,11,1,11,st);pyr(0,31,0,10,11,sl);for(const[x,z]of[[-5,-5],[5,-5],[-5,5],[5,5]]){g.cyl(null,x,26,z,1.1,1.1,5,8,br);g.cyl(null,x,31,z,1.2,0,3.5,8,sl)}g.cyl(null,0,22,-5.05,2,2,.15,16,C('#f6f1e2'));break;
  case'halle':for(let x=-16;x<=16;x+=8)for(const z of[-8,8])g.box(null,x,0,z,.8,6,.8,C('#6b4a32'));g.box(null,0,6,0,36,.8,20,C('#6b4a32'));g.roof(null,0,6.8,0,38,7,22,C('#8a4535'));break;
  case'chateau_eau':g.cyl(null,0,0,0,3,2.4,24,10,st);g.cyl(null,0,24,0,7,7,8,14,C('#cfc9bd'));g.cyl(null,0,32,0,7.2,0,3,14,C('#8f8a80'));break;
  case'moulin':g.cyl(null,0,0,0,5,3.6,13,10,C('#e7dfcc'));g.cyl(null,0,13,0,4,0,4.5,10,C('#5b4636'));g.box(null,0,0,-5,1.6,2.4,.3,C('#5b4636'));break;
  case'chateau':{const S=24;g.box(null,0,-.5,0,62,1,62,C('#a7a08f'));for(const[x,z]of[[-S,0],[S,0]])g.box(null,x,0,z,2.5,11,2*S,st);for(const z of[-S,S])g.box(null,0,0,z,2*S,11,2.5,st);
   for(const[x,z]of[[-S,-S],[S,-S],[-S,S],[S,S]]){g.cyl(null,x,0,z,5,5,17,12,st);g.cyl(null,x,17,z,5.6,0,8,12,sl)}g.box(null,4,0,3,18,24,16,st2);g.roof(null,4,24,3,19,7,17,sl);g.box(null,-S-1.4,0,0,.3,6,5,dk);g.cyl(null,-8,0,-8,4,4,30,10,st);g.cyl(null,-8,30,-8,4.4,0,9,10,sl);break}
  case'phare':g.box(null,6,0,0,9,4.5,7,wh);g.roof(null,6,4.5,0,10,2.6,8,C('#7a3b2e'));for(let k=0;k<4;k++)g.cyl(null,0,k*7,0,3.6-k*.25,3.35-k*.25,7,12,k%2?C('#c8372d'):wh);g.cyl(null,0,28,0,3.2,3.2,.6,12,dk);g.cyl(null,0,28.6,0,2.2,2.2,2.6,12,C('#f4e79a'));g.cyl(null,0,31.2,0,2.6,0,2,12,dk);break}
 return g}
const LAMP='#fff2b3';
function busGeo(v){if(v.m)return fleetGeo(v);const g=busGeo0(v);if(v.mod!=='omni'){const L=v.len;for(const s of[-1,1])g.box(null,L/2+.01,.75,s*.8,.08,.22,.34,C(LAMP));for(const s of[-1,1])g.box(null,-L/2-.01,.85,s*.85,.06,.18,.22,C('#c0281e'))}return g}
function busGeo0(v){const g=new Geo(),L=v.len,T=C('#ffffff',1),dk=C('#1f2326'),win=C('#2a3440'),wh=C('#1a1a1a');
 const wheels=(xs,r)=>{for(const x of xs)for(const s of[-1,1])cylZ(g,null,x,r,s*1.15,r,.35,10,wh)};
 if(v.mod==='omni'){g.box(null,-1.6,.9,0,5.4,2.4,2.2,T,C('#3a3a3a'));g.box(null,-1.6,2.1,0,5.6,.25,2.3,C('#2a2a2a'));for(const s of[-1,1])g.box(null,-1.6,1.9,s*1.12,4.4,.6,.05,win);wheels([-3.4,.2],.75);
  g.box(null,1.6,.9,0,1.2,.15,.15,C('#5b4636'));for(const z of[-.6,.6]){const c=C('#6b4a32');g.box(null,3.1,1.1,z,2,.9,.6,c);g.box(null,4.2,1.6,z,.6,.9,.4,c);g.box(null,4.6,2.1,z,.7,.4,.35,c);for(const x of[2.4,3.8])g.box(null,x,0,z,.2,1.1,.2,C('#3b2a1e'))}return g}
 const H=v.mod==='bus1'?2.6:2.9;g.box(null,0,.45,0,L-.2,.4,2.4,dk);g.box(null,0,.85,0,L,H,2.5,T,C('#d6d6d0'));
 for(const s of[-1,1])g.box(null,.2,H*.55+.6,s*1.26,L-1.6,.75,.04,win);g.box(null,L/2+.01,H*.55+.5,0,.04,.9,2.2,win);
 if(v.mod==='bus1'){g.box(null,L/2+.7,.6,0,1.4,1,1.9,T);wheels([-L/2+1.5,L/2-1.2],.55)}
 else if(v.mod==='bus4'){g.box(null,-L/2*.05,.85,0,.6,H,2.45,dk);wheels([-L/2+1.5,0,L/2-2],.5)}else wheels([-L/2+2,L/2-2],.5);
 if(v.mod==='bus2')g.box(null,0,.9,0,L+.05,.3,2.55,C('#e9e2c9'));
 return g}

function brickRoof(g,m,x,y,z,w,h,d,wc,rc,rh){g.box(m,x,y,z,w,h,d,wc);g.roof(m,x,y+h,z,w+.6,rh||d*.35,d+.6,rc)}
function indGeo(t){const g=new Geo(),pad=C('#9b927f');
 g.box(null,0,-.6,0,96,.9,80,pad);
 if(t==='mine'){
  brickRoof(g,null,-18,0,-16,22,9,14,C('#8c4a37'),C('#4f4a48'));brickRoof(g,null,18,0,-22,14,6,10,C('#9a8c7a'),C('#5a524c'));
  for(const[x,z]of[[-4,6],[4,6],[-4,-2],[4,-2]])g.box(null,x,0,z,1.2,26,1.2,C('#3a3f45'));
  g.box(null,0,24,2,10,1.2,10,C('#3a3f45'));cylZ(g,null,0,27,2,3.2,1,12,C('#2f3337'));
  g.box(null,22,0,14,6,1.5,30,C('#4a4440'));
  for(const[x,z,r,h]of[[26,20,13,8],[38,8,10,6],[30,-4,8,5]])g.cyl(null,x,0,z,r,0,h,10,C('#202020'));
 }else if(t==='centrale'){
  brickRoof(g,null,-10,0,0,42,20,26,C('#8b5a44'),C('#5e5650'));
  for(const z of[-8,8])g.cyl(null,16,0,z,3.2,2.4,58,10,C('#a7a19a'));for(const z of[-8,8]){g.cyl(null,16,44,z,2.7,2.45,3,10,C('#b8432f'))}
  g.cyl(null,-24,0,30,16,11,18,16,C('#c9c5be'),false);g.cyl(null,-24,18,30,11,12.5,16,16,C('#c9c5be'),false);
  g.cyl(null,30,0,28,11,0,6,10,C('#1d1d1d'));g.box(null,30,0,-24,16,10,12,C('#7a7571'));
 }else if(t==='foret'){
  g.box(null,0,-.4,0,90,.9,74,C('#7d6649'));brickRoof(g,null,-26,0,-20,16,5,10,C('#7a5a3c'),C('#4a3a2a'));
  for(let r=0;r<4;r++)for(let k=0;k<7;k++)g.cylX(null,6+r*9,.5+(k%4)*.9,-10+(k>3?1:0)+(k%4)*0,.45,12,6,C('#9c6e3e'));
  for(let r=0;r<3;r++)for(let k=0;k<9;k++)g.cylX(null,-14+r*13,.5+Math.floor(k/3)*.9,14+(k%3)*.95,.45,11,6,C('#a3753f'));
  g.box(null,30,0,22,10,4,6,C('#6a5a3a'));
 }else if(t==='scierie'){
  brickRoof(g,null,-6,0,-10,54,9,18,C('#9a6b3e'),C('#5b4636'));brickRoof(g,null,24,0,-10,12,14,12,C('#86603d'),C('#4f4038'));
  g.cyl(null,30,0,-16,1.2,1,22,8,C('#6d6661'));
  for(let r=0;r<3;r++)for(let k=0;k<6;k++)g.cylX(null,-24+r*12,.5+Math.floor(k/3)*.9,16+(k%3)*.95,.45,11,6,C('#9c6e3e'));
  for(let k=0;k<4;k++)g.box(null,14+k*7,0,18,5,2.5+k%2,4,C('#d6b98a'));
 }else if(t==='puits'){
  for(const[x,z]of[[-20,-14],[12,-18],[-6,16]]){for(const[a,b]of[[-2,-2],[2,-2],[-2,2],[2,2]])g.box(null,x+a*.6,0,z+b*.6,.5,22,.5,C('#4a4f55'));g.cyl(null,x,0,z,3.2,.6,24,4,C('#5b6168'),false);g.box(null,x,22,z,1.6,1.2,1.6,C('#3a3f45'))}
  for(const[x,z]of[[22,10],[28,-6]]){g.box(null,x,0,z,6,1.2,2,C('#3a3a3a'));g.box(null,x,3,z,7,.6,.6,C('#2b2b2b'));g.box(null,x-1,1.2,z,.6,2.2,.6,C('#555'))}
  g.cyl(null,30,0,24,7,7,8,14,C('#cfc8b6'));g.cyl(null,30,8,24,7.2,0,1.5,14,C('#9a958b'))
 }else if(t==='raffinerie'){
  for(const[x,z]of[[-24,-18],[-24,4],[-8,-18]])g.cyl(null,x,0,z,8,8,9,16,C('#e4e0d6'));for(const[x,h]of[[10,34],[18,28],[26,40]])g.cyl(null,x,0,-12,2.2,2.2,h,10,C('#a7aaa8'));
  g.box(null,14,0,16,28,8,14,C('#9aa0a3'));g.cyl(null,34,0,22,1,.8,36,8,C('#7a7f84'));for(let k=0;k<4;k++)g.box(null,-4+k*8,4,4,.6,.6,22,C('#6d7275'))
 }else if(t==='minefer'){
  brickRoof(g,null,-18,0,-16,22,9,14,C('#7a4d3a'),C('#4f4a48'));for(const[x,z]of[[-4,6],[4,6],[-4,-2],[4,-2]])g.box(null,x,0,z,1.2,26,1.2,C('#5a3e34'));
  g.box(null,0,24,2,10,1.2,10,C('#5a3e34'));cylZ(g,null,0,27,2,3.2,1,12,C('#3c2d27'));for(const[x,z,r,h]of[[26,20,13,8],[38,8,10,6],[30,-4,8,5]])g.cyl(null,x,0,z,r,0,h,10,C('#8a4b3a'))
 }else if(t==='acierie'){
  brickRoof(g,null,-10,0,-8,40,18,24,C('#6b6e72'),C('#4c4f53'));g.cyl(null,18,0,-14,6,4.5,30,12,C('#5a4a42'));g.cyl(null,18,30,-14,3,2.4,10,10,C('#3c3330'));
  for(const x of[-20,-8,4])g.cyl(null,x,18,14,1.6,1.4,30,8,C('#8c7f76'));g.box(null,0,0,20,30,10,10,C('#7d8a96'));for(let k=0;k<5;k++)g.box(null,28,0,4+k*4,8,1.2+k%2,1.2,C('#7d8a96'))
 }else if(t==='ferme'){
  brickRoof(g,null,-14,0,-10,24,8,14,C('#a2392b'),C('#5a3a2e'),5);brickRoof(g,null,18,0,-18,12,6,10,C('#ece4d2'),C('#7a3b2e'));
  for(const[x,z]of[[10,12],[18,12],[26,12]]){g.cyl(null,x,0,z,3.6,3.6,16,12,C('#c4c9cc'));g.cyl(null,x,16,z,3.8,0,3,12,C('#8f979c'))}
  for(let k=0;k<5;k++)cylZ(g,null,-30+k*4,.9,22,.9,2,8,C('#d8bd5b'));
 }else{
  g.box(null,-6,0,-6,48,12,30,C('#b0a493'));for(let k=0;k<5;k++)g.roof(null,-24+k*9.4+4.7,12,-6,9.4,4,30,C('#6d7378'));
  for(const x of[24,32])g.cyl(null,x,0,-14,4,4,20,12,C('#d0d4d6'));g.cyl(null,28,0,10,1.5,1.2,32,8,C('#7a6a60'));
  g.box(null,-10,0,24,24,5,12,C('#8f8578'));
 }
 return g}

/* gare : n voies, longueur, style */
const TRK=9;
/* disposition des voies : un quai, deux voies, un quai… (n : gare ou nombre de voies). Les gares d'avant la phase 11 gardent un quai par voie. */
const VQ={neuf:x=>typeof x==='object'?!!x.vp:window.__stObj?!!window.__stObj.vp:typeof W!=='undefined'&&W.gv>=7,nb:x=>typeof x==='object'?x.n:x,
 pos:(x,k)=>VQ.neuf(x)?(k>>1)*13+(k&1)*5:k*TRK,demi:x=>VQ.pos(x,VQ.nb(x)-1)/2,v:(x,k)=>VQ.pos(x,k)-VQ.demi(x),
 /* milieux des quais, d'un bord à l'autre */quais:x=>{const n=VQ.nb(x),h=VQ.demi(x);/* halte à une voie : un seul quai, côté bâtiment */if(n===1&&VQ.neuf(x))return[h+4];const q=[-h-(VQ.neuf(x)?4:4.5)];if(VQ.neuf(x))for(let k=1;k<n-1;k+=2)q.push(VQ.v(x,k)+4);else for(let k=0;k<n-1;k++)q.push(VQ.v(x,k)+4.5);q.push(h+(VQ.neuf(x)?4:4.5));return q}};
function stationGeo(n,len,style){const g=new Geo(),L=len-8;
 const pc=style===2?C('#c8c4bb'):style===1?C('#cbbfa8'):C('#bfae94'),edge=C('#ece6d6');
 const half=(n-1)/2*TRK;
 const plats=[];for(let k=0;k<n-1;k++)plats.push((k+.5)*TRK-half);plats.push(-half-4.6,half+4.6);
 for(const z of plats){g.box(null,0,-.3,z,L,1.25,4.3,pc,pc);g.box(null,0,.95,z-2.05,L,.02,.25,edge,edge);g.box(null,0,.95,z+2.05,L,.02,.25,edge,edge);
  // abri sur quai
  const cl=style===2?L*.7:L*.4,rc=style===2?C('#8fa3ad'):style===1?C('#5b6a72'):C('#6e4a3a');
  for(let x=-cl/2;x<=cl/2;x+=12){g.box(null,x,.9,z,.25,3.6,.25,C('#55595c'))}
  g.box(null,0,4.5,z,cl,.25,4.8,rc,rc)}
 const bz=half+6.8+7;
 if(style===0){brickRoof(g,null,0,-.3,bz,26,7.5,11,C('#a8573f'),C('#5c4a44'),3.6);g.box(null,0,6.5,bz-5.6,4,1,.2,C('#f2e6c6'))}
 else if(style===1){brickRoof(g,null,0,-.3,bz+1,40,10,13,C('#d6cbb2'),C('#55606a'),4.2);g.box(null,0,-.3,bz+1,9,17,9,C('#d6cbb2'));g.roof(null,0,16.7,bz+1,9.6,4.5,9.6,C('#55606a'));
  g.box(null,0,12,bz-3.55,3.2,3.2,.2,C('#f4f0e2'));g.box(null,0,12.6,bz-3.7,.2,1.4,.15,C('#222222'))}
 else{g.box(null,0,-.3,bz,50,8,12,C('#7d98a6'),C('#d9dcdc'));for(let x=-22;x<=22;x+=4)g.box(null,x,0,bz-6.05,.3,7.6,.1,C('#d9dcdc'));g.box(null,0,7.6,bz,52,.6,13,C('#e8e8e4'))}
 // parvis
 g.box(null,0,-.5,bz+(style===1?12:10),style===2?60:40,.7,8,C('#a7a091'));
 return g}

/* véhicules : x = avant, y = haut ; longueur v.len */
const VEH=[
 // locomotives
 {id:'crampton',k:'loco',n:'Crampton',y:1850,vmax:90,pw:450,wt:48,len:14,p:85000,run:14000,mod:'steam',col:'#2f5a3a',desc:'Vapeur rapide, idéale pour les voyageurs.'},
 {id:'bourb',k:'loco',n:'030 Bourbonnais',y:1855,vmax:60,pw:520,wt:52,len:15,p:75000,run:12000,mod:'steam',col:'#2b2b2b',desc:'Vapeur robuste pour les marchandises.'},
 {id:'pacific',k:'loco',n:'231 Pacific',y:1900,vmax:120,pw:1600,wt:140,len:23,p:230000,run:28000,mod:'steam2',col:'#1f3f66',desc:'La grande vapeur des express.'},
 {id:'mikado',k:'loco',n:'141 Mikado',y:1912,vmax:95,pw:1750,wt:135,len:22,p:210000,run:26000,mod:'steam2',col:'#2b2b2b',desc:'Puissante vapeur à marchandises.'},
 {id:'bb2d',k:'loco',n:'BB Diesel 63000',y:1936,vmax:90,pw:610,wt:68,len:14,p:180000,run:20000,mod:'diesel',col:'#d06a1e',desc:'Diesel polyvalente, aucune électrification requise.'},
 {id:'bb9200',k:'loco',n:'BB 9200',y:1957,vmax:160,pw:3850,wt:82,len:16,p:420000,run:36000,mod:'elec',col:'#2f6fb5',elec:1,desc:'Électrique rapide. Voie électrifiée requise.'},
 {id:'cc72',k:'loco',n:'CC Diesel 72000',y:1967,vmax:160,pw:2650,wt:114,len:20,p:480000,run:42000,mod:'diesel2',col:'#2e7d6b',desc:'Diesel puissante, partout sur le réseau.'},
 {id:'cc6500',k:'loco',n:'CC 6500',y:1970,vmax:200,pw:5900,wt:115,len:20,p:650000,run:50000,mod:'elec2',col:'#c58a2a',elec:1,desc:'Électrique de prestige. Voie électrifiée requise.'},
 {id:'tgv',k:'loco',n:'Motrice TGV',y:1981,vmax:270,pw:6400,wt:68,len:22,p:1200000,run:90000,mod:'tgv',col:'#e6702e',elec:1,desc:'Grande vitesse. Voie électrifiée requise, LGV conseillée.'},
 // voitures et wagons
 {id:'v1',k:'wag',n:'Voiture bois',y:1850,vmax:100,wt:10,len:11,p:14000,run:1200,cap:40,cg:'pax',mod:'coach',col:'#6b3a2a'},
 {id:'v2',k:'wag',n:'Voiture métallique',y:1910,vmax:150,wt:34,len:22,p:42000,run:2500,cap:72,cg:'pax',mod:'coach2',col:'#2f5d4a'},
 {id:'v3',k:'wag',n:'Voiture Corail',y:1975,vmax:200,wt:40,len:26,p:90000,run:3500,cap:88,cg:'pax',mod:'coach3',col:'#c9d0d6'},
 {id:'vt',k:'wag',n:'Remorque TGV',y:1981,vmax:300,wt:30,len:19,p:160000,run:5000,cap:60,cg:'pax',mod:'tgvc',col:'#e6702e'},
 {id:'t1',k:'wag',n:'Tombereau',y:1850,vmax:70,wt:7,len:8,p:9000,run:700,cap:16,cg:'charbon',mod:'hop',col:'#4b4b4b'},
 {id:'t2',k:'wag',n:'Trémie acier',y:1920,vmax:100,wt:20,len:12,p:26000,run:1400,cap:40,cg:'charbon',mod:'hop2',col:'#5a5f63'},
 {id:'g1',k:'wag',n:'Plat à grumes',y:1850,vmax:70,wt:7,len:9,p:8500,run:700,cap:15,cg:'bois',mod:'flat',col:'#6b5a48'},
 {id:'g2',k:'wag',n:'Plat à bogies',y:1925,vmax:100,wt:18,len:15,p:24000,run:1400,cap:38,cg:'bois',mod:'flat2',col:'#5a4a3b'},
 {id:'c1',k:'wag',n:'Wagon céréalier',y:1860,vmax:70,wt:8,len:8,p:10000,run:800,cap:16,cg:'cereales',mod:'grain',col:'#9b8b6b'},
 {id:'c2',k:'wag',n:'Céréalier à bogies',y:1930,vmax:100,wt:20,len:14,p:28000,run:1500,cap:42,cg:'cereales',mod:'grain2',col:'#b9a77c'},
 {id:'m1',k:'wag',n:'Wagon couvert',y:1850,vmax:70,wt:8,len:9,p:10000,run:800,cap:14,cg:'march',mod:'box',col:'#8a3b2b'},
 {id:'m2',k:'wag',n:'Couvert à bogies',y:1935,vmax:110,wt:22,len:16,p:30000,run:1600,cap:40,cg:'march',mod:'box2',col:'#6f3a2e'},
 {id:'k1',k:'wag',n:'Wagon-citerne',y:1880,vmax:70,wt:9,len:9,p:12000,run:900,cap:15,cg:'petrole',mod:'tank',col:'#2b2b2b'},
 {id:'k2',k:'wag',n:'Citerne à bogies',y:1932,vmax:100,wt:22,len:15,p:32000,run:1700,cap:42,cg:'petrole',mod:'tank2',col:'#2b2b2b'},
 {id:'f1',k:'wag',n:'Citerne carburant',y:1905,vmax:70,wt:9,len:9,p:13000,run:900,cap:14,cg:'carburant',mod:'tank',col:'#c98a2e'},
 {id:'f2',k:'wag',n:'Citerne carburant à bogies',y:1935,vmax:100,wt:22,len:15,p:34000,run:1700,cap:40,cg:'carburant',mod:'tank2',col:'#c98a2e'},
 {id:'o1',k:'wag',n:'Wagon minéralier',y:1880,vmax:70,wt:8,len:8,p:9500,run:750,cap:16,cg:'fer',mod:'hop',col:'#6d3a2c'},
 {id:'o2',k:'wag',n:'Minéralier à bogies',y:1928,vmax:100,wt:21,len:12,p:27000,run:1450,cap:42,cg:'fer',mod:'hop2',col:'#6d3a2c'},
 {id:'a1',k:'wag',n:'Plat à acier',y:1890,vmax:70,wt:8,len:10,p:10000,run:800,cap:14,cg:'acier',mod:'flat',col:'#4f5a63'},
 {id:'a2',k:'wag',n:'Plat à acier à bogies',y:1932,vmax:100,wt:20,len:16,p:29000,run:1500,cap:40,cg:'acier',mod:'flat2',col:'#4f5a63'}];
const VEHI={};for(const v of VEH)VEHI[v.id]=v;

function vehGeo(v){const g=vehGeo0(v);if(v.k==='loco'&&E.r3&&E.toon&&(v.mod==='tgv'||v.mod==='elec2')){const L=v.len;for(const s of[-1,1]){if(v.mod==='tgv')g.ball(null,L/2-.25,1.62,s*.62,.16,C(LAMP),8);else g.ball(null,L/2-.5,2.3,s*.85,.17,C(LAMP),8)}}else if(v.k==='loco'){const L=v.len;g.box(null,L/2+.02,2.6,0,.1,.38,.38,C(LAMP));for(const s of[-1,1])g.box(null,L/2+.02,1.25,s*.9,.1,.26,.26,C(LAMP))}return g}
function vehGeo0(v){const g=new Geo(),L=v.len,T=C('#ffffff',1),dk=C('#232628'),gr=C('#55595c'),blk=C('#1c1c1c'),red=C('#b0362a');
 const under=(h=1.15,w=2.6)=>{g.box(null,0,.35,0,L-1,h-.35,w,dk);for(const s of[-1,1])g.box(null,s*(L/2-.25),.9,0,.3,.5,2.8,red)};
 const bogie=x=>{g.box(null,x,.15,0,2.6,.7,2.4,blk)};
 const win=(y0,h,inset)=>{for(const s of[-1,1])g.box(null,0,y0,s*1.43,L-inset,h,.06,C('#2a3138'))};
 switch(v.mod){
  case 'steam':case 'steam2':{const big=v.mod==='steam2',tl=big?8:5,bl=L-tl-.6;under();
   g.cylX(null,L/2-bl/2-.3,2.75,0,big?1.25:1.05,bl-3,12,T);g.cylX(null,L/2-1.6,2.75,0,(big?1.25:1.05)+.05,2.6,12,blk);
   g.cyl(null,L/2-1.6,3.7,0,.38,.45,big?1.2:1.6,8,blk);g.cyl(null,L/2-bl*.45,3.8,0,.5,.4,.7,8,C('#b8933a'));
   g.box(null,-L/2+tl+2,1.1,0,3.2,3.4,2.9,T,C('#2a2a2a'));win(2.8,.8,L-2.2);
   g.box(null,-L/2+tl/2+.2,1.1,0,tl-.6,2.3,2.8,T,C('#141414'));
   const nd=big?4:3,r=big?.95:1.0;for(let k=0;k<nd;k++){const x=L/2-bl*.3-k*(r*2.1);for(const s of[-1,1])cylZ(g,null,x,r,s*1.2,r,.25,12,red)}
   for(const s of[-1,1])g.box(null,L/2-bl*.4,1,s*1.33,bl*.55,.18,.12,C('#9a9a9a'));break}
  case 'diesel':case 'diesel2':{under();bogie(L/2-3.2);bogie(-L/2+3.2);
   if(v.mod==='diesel'){g.box(null,-L/2+2.6,1.15,0,3.6,2.9,2.9,T,C('#3a3a3a'));g.box(null,1.2,1.15,0,L-6.2,2.2,2.3,T,C('#3a3a3a'));win(3.25,.7,L-1.8)}
   else{g.box(null,0,1.15,0,L-.6,3,2.95,T,C('#4a4f52'));g.box(null,0,2.1,0,L-.5,.35,3.0,C('#f1ead6'));win(3.2,.7,L-1)}break}
  case 'elec':case 'elec2':{under();bogie(L/2-3.4);bogie(-L/2+3.4);g.box(null,0,1.15,0,L-.6,3.1,3.0,T,C('#6d7275'));
   g.box(null,0,1.9,0,L-.5,.3,3.05,C('#e9e4d6'));win(3.35,.7,L-1.2);
   for(const x of[-L/4,L/4]){g.box(null,x,4.25,0,.2,1.1,1.6,blk);g.box(null,x,5.3,0,.6,.1,2.2,blk)}break}
  case 'tgv':{under(1,2.7);bogie(L/2-6);bogie(-L/2+3);g.box(null,-2,1.0,0,L-5,3.0,2.9,T,C('#d9dcde'));
   g.quad(null,[L/2-7.5,4,-1.45],[L/2-7.5,4,1.45],[L/2-.3,1.6,1.2],[L/2-.3,1.6,-1.2],C('#20262b'));
   for(const s of[-1,1])g.quad(null,[L/2-7.5,1,s*1.45],[L/2-.3,1,s*1.2],[L/2-.3,1.6,s*1.2],[L/2-7.5,4,s*1.45],T);
   g.box(null,-2,2.0,0,L-5,.25,2.95,C('#2b3a7a'));g.box(null,-L/4,4,0,.6,.9,.2,blk);break}
  case 'coach':case 'coach2':case 'coach3':case 'tgvc':{const lo=v.mod==='coach';under();if(!lo){bogie(L/2-3);bogie(-L/2+3)}
   g.box(null,0,1.15,0,L-.8,lo?2.5:2.8,2.9,T,C('#7c8287'));win(lo?2.25:2.45,lo?.75:.85,lo?1.6:2.2);
   if(v.mod!=='tgvc')g.box(null,0,lo?3.65:3.95,0,L-1,.35,2.6,C('#7a7f83'));
   if(v.mod==='coach3')g.box(null,0,1.45,0,L-.7,.35,2.95,C('#e06c2b'));if(v.mod==='tgvc')g.box(null,0,2.0,0,L-.7,.25,2.95,C('#2b3a7a'));break}
  case 'tank':case 'tank2':{under();if(v.mod==='tank2'){bogie(L/2-2.4);bogie(-L/2+2.4)}g.cylX(null,0,2.4,0,1.35,L-1.2,14,T);g.cyl(null,0,3.7,0,.5,.5,.4,8,C('#333'));g.box(null,0,1.15,0,L-.6,.3,2.6,C('#2a2a2a'));break}
  case 'hop':case 'hop2':{under();if(v.mod==='hop2'){bogie(L/2-2);bogie(-L/2+2)}g.box(null,0,1.15,0,L-.8,1.9,2.8,T,T);g.box(null,0,2.5,0,L-1.2,.6,2.4,C('#2a2a2a'));break}
  case 'flat':case 'flat2':{under();if(v.mod==='flat2'){bogie(L/2-2.2);bogie(-L/2+2.2)}g.box(null,0,1.15,0,L-.6,.35,2.8,T,T);for(let x=-L/2+.8;x<L/2;x+=L/4)for(const s of[-1,1])g.box(null,x,1.5,s*1.35,.18,1.6,.18,gr);break}
  case 'grain':case 'grain2':{under();if(v.mod==='grain2'){bogie(L/2-2.2);bogie(-L/2+2.2)}g.box(null,0,1.15,0,L-.8,2.3,2.8,T,T);g.box(null,0,3.45,0,L-1.4,.3,2.0,C('#8c8c84'));break}
  default:{under();if(v.mod==='box2'){bogie(L/2-2.4);bogie(-L/2+2.4)}g.box(null,0,1.15,0,L-.8,2.6,2.8,T,T);g.box(null,0,3.75,0,L-.6,.3,2.95,C('#5e5a56'));
   for(const s of[-1,1])g.box(null,0,1.4,s*1.43,2.4,2.1,.06,C('#00000040'.slice(0,7)))}
 }
 return g}

/* voitures de la circulation urbaine : fiacre, voiture des années 20, 50 et 70 */
function carGeos(){const out=[],T=C('#ffffff',1),dk=C('#1d2125'),gl=C('#2a3440'),wh=C('#151515'),cr=C('#c9c9c4'),L=C(LAMP),R=C('#b3241b');
 const wheels=(g,xs,r,z)=>{for(const x of xs)for(const s of[-1,1])cylZ(g,null,x,r,s*z,r,.22,8,wh)};
 let g=new Geo();g.box(null,-.4,.55,0,2.4,1.2,1.5,T,dk);g.box(null,-.4,1.75,0,2.5,.12,1.6,dk);for(const s of[-1,1])g.box(null,-.4,1.2,s*.76,1.6,.45,.03,gl);wheels(g,[-1.2,.5],.55,.78);
  g.box(null,1.4,.75,0,1.6,.1,.1,C('#5b4636'));g.box(null,2.4,.9,0,1.6,.85,.5,C('#6b4a32'));g.box(null,3.2,1.35,0,.5,.8,.35,C('#6b4a32'));for(const x of[1.9,2.9])for(const z of[-.15,.15])g.box(null,x,0,z,.14,.95,.14,C('#3b2a1e'));out.push(E.mesh(g));
 g=new Geo();g.box(null,0,.45,0,3.9,.55,1.6,T,dk);g.box(null,1.25,.95,0,1.3,.5,1.3,T);g.box(null,-.55,.95,0,1.8,.95,1.45,T);g.box(null,-.55,1.9,0,1.9,.08,1.5,dk);for(const s of[-1,1])g.box(null,-.4,1.35,s*.73,1.4,.4,.03,gl);g.box(null,.4,1.3,0,.05,.45,1.3,gl);
  wheels(g,[-1.25,1.25],.38,.8);for(const s of[-1,1])g.box(null,1.95,.95,s*.5,.08,.2,.2,L);out.push(E.mesh(g));
 g=new Geo();g.box(null,0,.35,0,4.3,.65,1.75,T,dk);g.box(null,-.2,1,0,2.3,.65,1.6,T);g.box(null,-.2,1.33,0,2.1,.05,1.5,T);for(const s of[-1,1])g.box(null,-.2,1.05,s*.81,2,.42,.03,gl);g.box(null,1,1.05,0,.05,.4,1.4,gl);g.box(null,-1.35,1.05,0,.05,.4,1.4,gl);
  wheels(g,[-1.4,1.35],.34,.84);g.box(null,2.16,.55,0,.05,.18,1.5,cr);for(const s of[-1,1]){g.box(null,2.16,.72,s*.62,.06,.22,.22,L);g.box(null,-2.16,.72,s*.65,.05,.16,.22,R)}out.push(E.mesh(g));
 g=new Geo();g.box(null,0,.3,0,4.1,.6,1.7,T,dk);g.box(null,-.35,.9,0,2.1,.55,1.55,T);for(const s of[-1,1])g.box(null,-.35,.95,s*.78,1.9,.38,.03,gl);g.box(null,.72,.95,0,.05,.38,1.4,gl);g.box(null,-1.42,.95,0,.05,.38,1.4,gl);
  wheels(g,[-1.35,1.3],.32,.82);for(const s of[-1,1]){g.box(null,2.06,.5,s*.55,.05,.16,.34,L);g.box(null,-2.06,.55,s*.6,.05,.14,.32,R)}out.push(E.mesh(g));
 // voitures modernes (années 1980-2000), entièrement construites ici : citadine, berline, utilitaire
 out.modern=[];
 g=new Geo();g.box(null,0,.28,0,3.7,.62,1.62,T,dk);g.box(null,-.25,.88,0,2.3,.62,1.5,T);for(const s of[-1,1])g.box(null,-.25,.92,s*.76,2.1,.4,.03,gl);g.box(null,.92,.9,0,.05,.42,1.36,gl);g.box(null,-1.42,.9,0,.05,.44,1.36,gl);
  wheels(g,[-1.2,1.2],.3,.8);for(const s of[-1,1]){g.box(null,1.86,.52,s*.52,.05,.15,.34,L);g.box(null,-1.86,.62,s*.6,.05,.2,.2,R)}g.box(null,1.87,.22,0,.06,.16,1.6,dk);g.box(null,-1.87,.22,0,.06,.16,1.6,dk);out.modern.push(out.length);out.push(E.mesh(g));
 g=new Geo();g.box(null,0,.3,0,4.5,.6,1.75,T,dk);g.box(null,-.15,.85,0,2.4,.55,1.6,T);g.box(null,1.55,.65,0,1.3,.12,1.6,T);g.box(null,-1.85,.65,0,.8,.12,1.6,T);for(const s of[-1,1])g.box(null,-.15,.88,s*.8,2.2,.36,.03,gl);g.box(null,1.06,.88,0,.05,.38,1.45,gl);g.box(null,-1.36,.88,0,.05,.38,1.45,gl);
  wheels(g,[-1.45,1.4],.32,.85);for(const s of[-1,1]){g.box(null,2.26,.52,s*.55,.05,.14,.4,L);g.box(null,-2.26,.58,s*.6,.05,.16,.3,R)}g.box(null,2.27,.22,0,.06,.16,1.7,dk);out.modern.push(out.length);out.push(E.mesh(g));
 g=new Geo();g.box(null,0,.35,0,4.8,.5,1.85,T,dk);g.box(null,-.45,1.3,0,3.8,1.5,1.85,T);g.box(null,1.85,.95,0,1,.75,1.8,T);g.box(null,1.55,1.35,0,.6,.5,1.78,gl);for(const s of[-1,1])g.box(null,1.4,1.3,s*.93,.7,.45,.03,gl);
  wheels(g,[-1.6,1.55],.34,.9);for(const s of[-1,1]){g.box(null,2.36,.75,s*.6,.05,.18,.3,L);g.box(null,-2.36,.8,s*.75,.05,.3,.18,R)}g.box(null,-2.36,1.3,0,.04,1.2,.05,dk);out.modern.push(out.length);out.push(E.mesh(g));
 return out}
