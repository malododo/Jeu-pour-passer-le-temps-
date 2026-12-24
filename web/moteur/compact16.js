/* COMPACT : les terrains à bâtir et les arbres se comptent par centaines de milliers. Leurs nombres vivent dans de grands tableaux serrés ;
   l'objet que le reste du jeu manipule ne garde que son numéro (et ce qu'on lui ajoute plus tard). */
'use strict';
const SLOT={n:0,cap:0,F:null};
class Parcelle{constructor(o){if(SLOT.n>=SLOT.cap){const c=Math.max(20000,Math.ceil(SLOT.cap*1.5)),F=new Float32Array(c*SLOT.K.length);if(SLOT.F)F.set(SLOT.F);SLOT.F=F;SLOT.cap=c}this._=SLOT.n++;for(const k of SLOT.K)this[k]=o[k];for(const k in o)if(!SLOT.S.has(k))this[k]=o[k]}
 toJSON(){const o={};for(const k of SLOT.K)if(this[k]!==undefined)o[k]=this[k];return Object.assign(o,this)}}
SLOT.K=['x','z','w','l','ry','f','zone','e','d','c','h','k','cap','ux','uz','hw','hl','s0','side','sb','gap','an',/* murs de côté : décalage des coins arrière gauche et droit */'kl','kr'];SLOT.S=new Set(SLOT.K);SLOT.Z=['core','inner','sub','fau','zi','ens'];
SLOT.K.forEach((k,j)=>{const N=SLOT.K.length;Object.defineProperty(Parcelle.prototype,k,k==='zone'?{get(){return SLOT.Z[SLOT.F[this._*N+j]]},set(v){let q=SLOT.Z.indexOf(v);if(q<0)q=SLOT.Z.push(v)-1;SLOT.F[this._*N+j]=q}}:{get(){const v=SLOT.F[this._*N+j];return v!==v?undefined:v},set(v){SLOT.F[this._*N+j]=v===undefined||v===null?NaN:v}})});
/* nouvelle carte : on repart de zéro ; fin de fabrication : on rend la place en trop */
SLOT.vide=()=>{SLOT.n=0};SLOT.serre=()=>{const n=SLOT.n*SLOT.K.length;if(SLOT.F&&SLOT.F.length>n*1.05){SLOT.F=SLOT.F.slice(0,n);SLOT.cap=SLOT.n}};
/* fuseau d'une parcelle pour un modèle de largeur W, profondeur D (repère du modèle), mis à l'échelle sx */
const FUZ=(m,S,W,D,sx)=>{const a=S.kl||0,b=S.kr||0;if(a||b){m[3]=(a+b)/2/(sx*D);m[7]=(b-a)/(sx*W*D);m[11]=D/2}else m[3]=m[7]=m[11]=0;return m};
