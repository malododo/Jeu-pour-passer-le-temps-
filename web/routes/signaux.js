/* Signalisation ferroviaire, en style dessin :
   avant 1950 sémaphores à palette, après 1950 feux lumineux ; panneaux de gare et de vitesse */
'use strict';
{const _bm=buildModels;buildModels=function(){_bm();if(typeof roundBox!=='function')return;
 const DK=C('#2b2f36'),GR=C('#5b6770'),WH=C('#fbf8f0'),RD2=C('#d9412b'),GN=C('#3cc46a'),YE=C('#f2c14e'),BK=C('#1d1f24'),CO=C('#b9b4aa');
 // sémaphore : socle, mât à treillis simplifié, palette rouge et blanche, lanterne, échelle
 let g=new Geo();roundBox(g,0,-.1,0,1,.4,1,.15,CO);g.cyl(null,0,.2,0,.14,.11,6.4,8,GR);g.ball(null,0,6.7,0,.2,GR,8);
 roundBox(g,.45,5.4,0,1.9,.55,.12,.2,RD2);roundBox(g,.95,5.47,.07,.5,.4,.04,.1,WH);g.cyl(new Float32Array([1,0,0,0,0,0,1,0,0,-1,0,0,-.05,5.65,.14,1]),0,0,0,.22,.22,.1,12,YE);
 for(let y=.6;y<5.2;y+=.5)roundBox(g,-.25,y,0,.4,.06,.06,.02,DK);MOD.sigS=E.mesh(g);
 // feu lumineux : mât, cible noire arrondie avec visière, trois feux (vert allumé)
 g=new Geo();roundBox(g,0,-.1,0,1,.4,1,.15,CO);g.cyl(null,0,.2,0,.12,.12,4.6,8,GR);roundBox(g,0,4.1,.12,.9,2.1,.35,.4,BK);roundBox(g,0,6.1,.12,1,.12,.5,.05,BK);
 const lamp=(y,c,on)=>{g.cyl(new Float32Array([1,0,0,0,0,0,1,0,0,-1,0,0,0,y,.31,1]),0,0,0,.22,.22,.06,12,on?c:C('#3a3d42'));roundBox(g,0,y+.26,.4,.5,.06,.18,.02,BK)};
 lamp(5.6,GN,true);lamp(5.0,YE,false);lamp(4.4,RD2,false);roundBox(g,.45,2,0,.08,1.2,.08,.02,WH);MOD.sigL=E.mesh(g);
 // panneau de vitesse (losange jaune) et poteau kilométrique
 g=new Geo();g.cyl(null,0,0,0,.07,.07,2.4,6,GR);g.box(new Float32Array([.7071,.7071,0,0,-.7071,.7071,0,0,0,0,1,0,0,2.4,0,1]),0,0,0,.7,.7,.08,YE);g.box(new Float32Array([.7071,.7071,0,0,-.7071,.7071,0,0,0,0,1,0,0,2.4,.02,1]),0,0,0,.5,.5,.08,BK);MOD.sigV=E.mesh(g);
 for(const m of[MOD.sigS,MOD.sigL,MOD.sigV])E.inst(m,8)}}
const SIG={key:'',n:0};
function sigBuild(){const y=year(),era=y>=1950?1:0;let mx=0;for(const id of TK.segs.keys())mx=Math.max(mx,id);const key=TK.segs.size+':'+mx+':'+era;if(key===SIG.key)return;SIG.key=key;
 const L=[],V=[];
 const at=(sg,s,side,flip)=>{const S=sg.sm;let i=1;while(i<S.length-1&&S[i].s<s)i++;const a=S[i-1],b=S[i],f=Math.max(0,Math.min(1,(s-a.s)/((b.s-a.s)||1))),x=a.x+(b.x-a.x)*f,z=a.z+(b.z-a.z)*f,yy=a.y+(b.y-a.y)*f;
  let tx=b.x-a.x,tz=b.z-a.z;const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;if(flip){tx=-tx;tz=-tz}const nx=tz,nz=-tx;return{x:x+nx*3.4*side,z:z+nz*3.4*side,y:yy,ry:-Math.atan2(tz,tx)+Math.PI/2}};
 for(const sg of TK.segs.values()){const S=sg.sm;if(!S||S.length<3||sg.st)continue;const len=S[S.length-1].s||sg.len||0;if(len<40)continue;
  // signal d'entrée à chaque bout (protège gares et aiguillages), puis un tous les 600 m
  const aN=TK.nodes.get(sg.a),bN=TK.nodes.get(sg.b),aJ=aN&&(aN.st||aN.segs.length>2),bJ=bN&&(bN.st||bN.segs.length>2);
  if(aJ)L.push(at(sg,14,1,true));if(bJ)L.push(at(sg,len-14,1,false));
  for(let s=300;s<len-150;s+=600)L.push(at(sg,s,1,false),at(sg,s+20,1,true));
  if(len>900)V.push(at(sg,len*.5,-1,false))}
 const M=era?MOD.sigL:MOD.sigS,O=era?MOD.sigS:MOD.sigL;E.inst(M,Math.max(8,L.length));for(const p of L)if(p.y>-1)E.put(M,M4.trs(p.x,p.y-.2,p.z,p.ry,1,1,1),1,1,1,1);E.flush(M);E.inst(O,8);E.flush(O);
 E.inst(MOD.sigV,Math.max(8,V.length));for(const p of V)E.put(MOD.sigV,M4.trs(p.x,p.y-.2,p.z,p.ry,1,1,1),1,1,1,1);E.flush(MOD.sigV);SIG.n=L.length+V.length}
{const _so=sceneObjs;sceneObjs=function(){const o=_so();if(MOD.sigS&&TK.segs.size){try{sigBuild()}catch(e){console.error(e)}if(E.cam.dist<1400)o.push({m:MOD.sigS,shadow:true},{m:MOD.sigL,shadow:true},{m:MOD.sigV,shadow:false})}return o}}
