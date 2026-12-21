/* ---------- Véhicules régionaux : réservés aux lignes de leur région, livrée d'époque, attrait touristique ---------- */
'use strict';
const REG_N={1:'Alpes',2:'Côte d’Azur',3:'Provence'};
/* région d'une ligne : celle de la majorité de ses arrêts (0 = Île-de-France) */
function lineRegion(l){if(!l||!(W.gv>=6))return 0;const c={};for(const id of l.stops){const s=anyStop(id);if(!s)continue;let t=null,bd=1e9;for(const o of W.towns){const d=Math.hypot(o.x-s.x,o.z-s.z)-o.Rs;if(d<bd){bd=d;t=o}}const r=t?(t.reg||0):0;c[r]=(c[r]||0)+1}let best=0,bn=-1;for(const k in c)if(c[k]>bn){bn=c[k];best=+k}return best}
function regOK(v,l){if(!v||!v.reg)return true;return!!l&&lineRegion(l)===v.reg}
RVEH.push(
 {id:'tnl1',n:'Tramway de Nice (TNL)',y:1900,vmax:30,cap:60,len:11,p:34000,run:2300,mod:'tram1',reg:2,liv:'#e2c25a',desc:'Les trams crème et or de la Côte d’Azur, de Menton à Cagnes. Côte d’Azur uniquement.'},
 {id:'saurer',n:'Autocar alpin Saurer',y:1925,vmax:55,cap:28,len:9,p:30000,run:2600,mod:'bus2',reg:1,liv:'#c8402c',desc:'Le car des cols, puissant en montée. Alpes uniquement.'},
 {id:'chausson',n:'Car Chausson de Provence',y:1950,vmax:75,cap:42,len:10,p:52000,run:3600,mod:'bus3',reg:3,liv:'#d98a2b',desc:'Le car des villages perchés. Provence uniquement.'});
for(const v of RVEH)RVEHI[v.id]=v;
for(const v of[
 {id:'montenvers',k:'loco',n:'Crémaillère du Montenvers',y:1908,vmax:35,pw:900,wt:30,len:9,p:95000,run:9000,mod:'steam',col:'#3a3f3a',reg:1,desc:'Locomotive à crémaillère des pentes de Chamonix. Alpes uniquement.'},
 {id:'pignes',k:'loco',n:'Autorail du Train des Pignes',y:1935,vmax:75,pw:400,wt:24,len:16,p:120000,run:11000,mod:'diesel',col:'#d8b13a',reg:3,desc:'L’autorail jaune entre Nice et Digne. Provence uniquement.'},
 {id:'mistral1',k:'loco',n:'Express de la Côte d’Azur',y:1922,vmax:110,pw:1500,wt:120,len:21,p:240000,run:27000,mod:'steam2',col:'#1d4f8a',reg:2,desc:'La vapeur bleue des trains de luxe vers la Riviera. Côte d’Azur uniquement.'}])if(!VEHI[v.id]){VEH.push(v);VEHI[v.id]=v}
/* livrée d'époque par défaut */
{const _bb=buyBus;buyBus=function(line,id,liv){const v=RVEHI[id];if(v&&v.liv&&(!liv||liv===G.co.color))liv=v.liv;return _bb(line,id,liv)}}
/* attrait touristique : +15 % de recettes sur une ligne servie par un véhicule de sa région */
function lineHasReg(l){if(!l)return false;if(l.bus)return G.buses.some(b=>b.line===l.id&&RVEHI[b.v]&&RVEHI[b.v].reg);return G.trains.some(t=>t.line===l.id&&t.cons&&VEHI[t.cons[0]]&&VEHI[t.cons[0]].reg)}
{const _lf=lineFare;lineFare=function(l){const f=_lf(l);return lineHasReg(l)?f*1.15:f}}
