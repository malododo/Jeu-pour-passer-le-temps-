/* Modèles 3D externes (glTF/GLB, packs libres de droits CC0 de Kenney) convertis au format interne du moteur :
   positions, normales et couleurs par sommet (la texture palette est échantillonnée sommet par sommet). */
'use strict';
const AST={};
const GLB_CARS=['sedan','taxi','van','suv','truck','delivery','hatchback-sports','truck-flat'];
async function loadAssets(){const A=window.THREE_ADDONS,T=window.THREE;if(!A||!A.GLTFLoader)return;const L=new A.GLTFLoader(),cache=new Map();
 const pix=img=>{if(cache.has(img))return cache.get(img);const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const x=c.getContext('2d');x.drawImage(img,0,0);const d={w:img.width,h:img.height,a:x.getImageData(0,0,img.width,img.height).data};cache.set(img,d);return d};
 const conv=(scene,opt)=>{scene.updateMatrixWorld(true);const g=new Geo();const tmp=new T.Vector3(),nm=new T.Matrix3();
  scene.traverse(o=>{if(!o.isMesh)return;const geo=o.geometry,P=geo.getAttribute('position'),N=geo.getAttribute('normal'),UV=geo.getAttribute('uv'),VC=geo.getAttribute('color'),mat=Array.isArray(o.material)?o.material[0]:o.material;
   const map=mat&&mat.map&&mat.map.image?pix(mat.map.image):null,base=mat&&mat.color?mat.color:new T.Color(1,1,1);nm.getNormalMatrix(o.matrixWorld);
   const idx=geo.index?geo.index.array:null,cnt=idx?idx.length:P.count,k0=g.vc;
   for(let v=0;v<P.count;v++){tmp.fromBufferAttribute(P,v).applyMatrix4(o.matrixWorld);const p=[tmp.x,tmp.y,tmp.z];tmp.fromBufferAttribute(N,v).applyMatrix3(nm).normalize();const n=[tmp.x,tmp.y,tmp.z];
    let r=base.r,gg=base.g,b=base.b;if(map&&UV){let u=UV.getX(v),w=UV.getY(v);u=u-Math.floor(u);w=w-Math.floor(w);const px=Math.min(map.w-1,(u*map.w)|0),py=Math.min(map.h-1,(w*map.h)|0),i=(py*map.w+px)*4;
     // la texture est en sRGB ; le moteur attend des couleurs sRGB (il les linéarise lui-même)
     r=map.a[i]/255;gg=map.a[i+1]/255;b=map.a[i+2]/255}else{const c=new T.Color(r,gg,b).convertLinearToSRGB();r=c.r;gg=c.g;b=c.b}
    if(VC){r*=VC.getX(v);gg*=VC.getY(v);b*=VC.getZ(v)}
    // orientation : l'avant des modèles Kenney est en +Z, celui du moteur en +X
    const q=opt.rot?[p[2],p[1],-p[0]]:p,nn=opt.rot?[n[2],n[1],-n[0]]:n;g.v(null,q[0],q[1],q[2],nn[0],nn[1],nn[2],[r,gg,b,0])}
   for(let i=0;i<cnt;i+=3){const a=idx?idx[i]:i,b2=idx?idx[i+1]:i+1,c=idx?idx[i+2]:i+2;g.i.push(k0+a,k0+b2,k0+c)}});
  // recentrage, mise à l'échelle et posé au sol
  let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(let i=0;i<g.p.length;i+=3)for(let k=0;k<3;k++){mn[k]=Math.min(mn[k],g.p[i+k]);mx[k]=Math.max(mx[k],g.p[i+k])}
  const s=opt.len?opt.len/(mx[0]-mn[0]):1,cx=(mn[0]+mx[0])/2,cz=(mn[2]+mx[2])/2;for(let i=0;i<g.p.length;i+=3){g.p[i]=(g.p[i]-cx)*s;g.p[i+1]=(g.p[i+1]-mn[1])*s;g.p[i+2]=(g.p[i+2]-cz)*s}
  g.size=[(mx[0]-mn[0])*s,(mx[1]-mn[1])*s,(mx[2]-mn[2])*s];return g};
 const LEN={sedan:4.5,taxi:4.6,van:4.8,suv:4.7,truck:5.2,delivery:6.2,'hatchback-sports':4.2,'truck-flat':5};
 const jobs=GLB_CARS.map(n=>L.loadAsync('modeles/car-kit/'+n+'.glb').then(gl=>{AST['car:'+n]=conv(gl.scene,{rot:true,len:LEN[n]})}).catch(e=>console.warn('modèle',n,e)));
 await Promise.all(jobs)}
