/* Phase 11 — échelle commune : trains aux 4/5, quais allongés selon la ville et l'époque, rames simples et doubles, compositions réelles toutes prêtes. */
'use strict';
const ECH=.8;(()=>{
/* rames TGV : motrice + ses propres remorques + motrice */
const TG=TR11.tgv={tgv001:['vt'],tgv:['vt','vtpost'],tgva:['vta'],tgvr:['vr'],eurostar:['veuro'],thalys:['vthal'],tgvdx:['vdd','vbar'],tgvpos:['vr'],v150:['vdd'],tgv2n2:['v2n2','vbar'],agv:['vagv'],tgvm:['vtgvm','vbar']};
/* autorails et TER transportent des voyageurs sans voiture */
const PL={micheline:36,bugatti:52,x3800:60,pignes:50,x73500:62,etg:120,dion:28,vh:56,abj:64,a80d:32,x2400:88,rgp:110,x4200:72,x4630:70,x2200:78,x72500:144,z2:150,z5100:190,z5600:420,ter2n:330,ter2nng:360,agc:220,regiolis:220,regio2n:420,dualis:200};
for(const id in PL)if(VEHI[id]){VEHI[id].cap=PL[id];VEHI[id].cg='pax'}
TR11.auto=id=>id in PL;
/* mise à l'échelle : le dessin garde ses cotes réelles, le jeu le réduit */
for(const v of VEH){v.len0=v.len;v.len=Math.round(v.len*ECH*100)/100}
{const _g=vehGeo;vehGeo=function(v){RBL=1;let g;try{g=_g(v.len0?{...v,len:v.len0}:v)}finally{RBL=0}if(v.len0)for(let i=0;i<g.p.length;i++)g.p[i]*=ECH;return g}}
TR11.modele=id=>vehGeo(VEHI[id]||{id,len:26});
/* rails et caténaire à la même échelle */
PROF.r1=PROF.r1.map(q=>[q[0]+.04,q[1]]);PROF.r2=PROF.r2.map(q=>[q[0]-.04,q[1]]);PROF.wire=PROF.wire.map(q=>[q[0],4.72]);
/* seuls les TGV ont une motrice à chaque bout */
isPP=function(cons){return cons.length>1&&!!TG[cons[0]]};
{const _c=consInfo;consInfo=function(cons){const r=_c(cons);for(const id of cons){const v=VEHI[id];if(v.k==='loco'&&v.cap)r.cap[v.cg]=(r.cap[v.cg]||0)+v.cap}return r}}
/* une composition par époque */
const pris=(L,y)=>L.filter(id=>VEHI[id]&&VEHI[id].y<=y).sort((a,b)=>VEHI[a].y-VEHI[b].y).pop();
TR11.std=y=>[pris(['bourb','v220','pacific','chap231','p241','bb67000','cc72'],y),pris(['v1','vport','vbois3','v2','vdev','v3'],y)];
TR11.fret=(c,y)=>[pris(['bourb','c140','mikado','a150','r141','bb66000','cc72','bb75000'],y),pris(['t1','t2','g1','g2','c1','c2','m1','m2','m4','k1','k2','f1','f2','o1','o2','a1','a2','wtole'].filter(id=>VEHI[id].cg===c),y)];
const x=(id,n)=>Array(n).fill(id);
TR11.compos=[
 ['Omnibus de campagne',1900,['v230',...x('v1',4)]],['Banlieue à impériale',1900,['t131',...x('vimp',5)]],['Express de 1910',1910,['pacific','vfourg',...x('v2',5)]],
 ['Le Train Bleu Paris–Nice',1922,['pacific','vfourg',...x('vl',4),'vresto',...x('vl',2)]],['Côte d’Azur Pullman',1929,['chap231','vfourg',...x('vpul',5),'vobs']],['Train des Pignes',1935,['pignes']],
 ['Rapide de la reconstruction',1948,['p241','vfourg',...x('vdev',7)]],['Le Mistral inox',1957,['bb9200',...x('vinox',4),'vresto',...x('vinox',3)]],['Autos-couchettes Paris–Nice',1957,['bb9200',...x('vl',3),'vsalon',...x('vtaa',3)]],
 ['Train de nuit Paris–Nice',1968,['cc6500','vgen',...x('vauto',4),...x('vt2',2),'vsalon'],1970],['Capitole Grand Confort',1970,['cc6500',...x('vgc',7)]],['Turbotrain double',1970,['etg','etg']],['Corail',1976,['bb22200',...x('v3',7)]],
 ['Train de nuit Corail Paris–Nice',1981,['bb22200',...x('vlu',6),...x('vt2',2)]],['TGV Sud-Est',1981,['tgv',...x('vt',6)]],['TGV Sud-Est, double rame',1981,['tgv',...x('vt',6),'tgv','tgv',...x('vt',6)]],['TGV Postal',1984,['tgv',...x('vtpost',6)]],
 ['TGV Atlantique',1989,['tgva',...x('vta',8)]],['TGV Réseau',1993,['tgvr',...x('vr',6)]],['Eurostar',1994,['eurostar',...x('veuro',10)]],['Thalys',1996,['thalys',...x('vthal',6)]],['TGV Duplex',1996,['tgvdx',...x('vdd',2),'vbar',...x('vdd',3)]],['TGV Duplex, double rame',1996,['tgvdx',...x('vdd',2),'vbar',...x('vdd',3),'tgvdx','tgvdx',...x('vdd',2),'vbar',...x('vdd',3)]],
 ['TER X 73500 en double',1999,['x73500','x73500']],['TER 2 étages double',2004,['ter2nng','ter2nng']],['AGC en double',2005,['agc','agc']],['Euroduplex Océane',2011,['tgv2n2',...x('v2n2',2),'vbar',...x('v2n2',3)]],['Océane, double rame',2011,['tgv2n2',...x('v2n2',2),'vbar',...x('v2n2',3),'tgv2n2','tgv2n2',...x('v2n2',2),'vbar',...x('v2n2',3)]],['AGV',2012,['agv',...x('vagv',7)]],['Regio 2N double',2013,['regio2n','regio2n']],['Régiolis en double',2014,['regiolis','regiolis']],['TGV M',2026,['tgvm',...x('vtgvm',3),'vbar',...x('vtgvm',3)]],['TGV M, double rame',2026,['tgvm',...x('vtgvm',3),'vbar',...x('vtgvm',3),'tgvm','tgvm',...x('vtgvm',3),'vbar',...x('vtgvm',3)]],
 ['Train de charbon',1900,['c140',...x('t1',9)]],['Primeurs et fleurs du Midi',1902,['v230',...x('wprim',4),...x('wfleur',3)]],['Champagne et vins',1900,['v230',...x('wchamp',4),...x('wfoudre',3)]],['Marée de nuit',1908,['v230',...x('wmaree',6)]],['Conteneurs',1968,['cc72',...x('m4',8)]]].map(([n,y,cons])=>({n,cons,y:Math.max(y,...cons.map(id=>VEHI[id]?VEHI[id].y:9999)),fret:cons.some(id=>VEHI[id]&&VEHI[id].cg&&VEHI[id].cg!=='pax')}));
/* assemblage depuis le panneau */
TR11.cons=c=>{if(c.fix)return c.fix.slice();const w=[];for(const v of VEH)if(v.k==='wag')for(let i=0;i<(c.wag[v.id]||0);i++)w.push(v.id);const one=[c.loco,...w],n=c.um||1;if(TR11.auto(c.loco)){return[...Array(n).fill(c.loco),...w]}if(TG[c.loco]&&n>1){const o=one.slice();for(let k=1;k<n;k++)o.push(c.loco,...one);return o}return one};
{const _s=startComp;startComp=function(line){if(line&&!line.bus){const[l,w]=TR11.std(year());UI.comp={line:line.id,loco:l,wag:{[w]:4},liv:G.co.color};return openPanel(compPanel)}return _s(line)}}
lkRailCons=function(){const[l,w]=TR11.std(year());if(!l||!w)return null;const k=UI.link||{},T=Math.max(k.a&&k.a.tier||0,k.b&&k.b.tier||0),q=Math.min(...[k.a,k.b].filter(Boolean).map(t=>TR11.quais(t,year())[0]),200);/* le train proposé tient toujours le long des deux quais */let n=Math.max(2,Math.floor((q-VEHI[l].len-3)/(VEHI[w].len+.6)));n=Math.min(n,G.money>3e6?8:G.money>9e5?6:4);return[l,...Array(n).fill(w)]};
lkFretCons=function(c){const[l,w]=TR11.fret(c,year());return l&&w?[l,...Array(G.money>9e5?7:4).fill(w)]:null};
/* gares express : quais et voies selon la ville, l'époque et la caisse */
{const _n=newStation,_sp=lkSpot;TR11.quais=(t,y)=>{const riche=G.money>6e5,T=t?t.tier:3;/* des gares à l'échelle des villes : jamais plus d'un cinquième de leur largeur, sauf pour accueillir une double rame à grande vitesse */const L=!riche?[120,90]:y<1930?[[160,120,90],[140,110,90],[110,90],[90]][T]:y<1981?[[200,160,120,90],[160,120,90],[120,90],[90]][T]:[[260,200,160,120,90],[260,170,120,90],[170,120,90],[120,90]][T];if(y>=1981&&T===1&&!/Lyon|Marseille|Nice/.test(t.name))L.shift();return L};
 lkSpot=function(t,o){if(W.gv<7)return _sp(t,o);const y=year(),nv=FSC.depart(t),A=TR11.quais(t,y);window.__lkA=A;
  const by=Math.atan2(o.z-t.z,o.x-t.x),cds=FSC.terminus(t),bo=cds?Math.PI:0;let style=0;STYLES.forEach((s,i)=>{if(s.y<=y&&i<2)style=i});let fe=1;if(t.slots&&t.slots.length){const n=Math.max(1,townCount(t)),fs=t.slots.slice(0,n).map(s=>s.f).sort((a,b)=>a-b);fe=Math.max(.35,fs[Math.floor(fs.length*.85)]||1)}
  const RFS=window.__lkWide?[.8,1,1.2,1.45,1.75]:[fe*.9,fe*1.05,fe*1.2,fe*1.4,.8,1,1.2,1.45,1.75];
  let secours=null;/* jamais dans un jardin dessiné ; de préférence sans stade ni cimetière dans l'éventail des voies */const jardin=st=>{const f=stFrame(st.x,st.z,st.ang),r=stRect(st,8);for(const T of W.towns)for(const P of T.parkPoly||[])for(let i=0;i<=8;i++)for(let j=0;j<=4;j++){const u=r.x0+(r.x1-r.x0)*i/8,v=r.z0+(r.z1-r.z0)*j/4;if(PARIS7.dedans(P,st.x+f.d[0]*u+f.s[0]*v,st.z+f.d[1]*u+f.s[1]*v))return true}return false},gene=st=>{const f=stFrame(st.x,st.z,st.ang),H=VQ.demi(st);return W.marks.some(m=>{const u=(m.x-st.x)*f.d[0]+(m.z-st.z)*f.d[1],v=(m.x-st.x)*f.s[0]+(m.z-st.z)*f.s[1];if(Math.abs(u)>st.len/2+190||Math.abs(v)>H+60)return false;if(st.term&&u<0)return false;const q=markFootprint(m.type)||[-10,10,-10,10],R=Math.max(-q[0],q[1],-q[2],q[3]);return Math.abs(u)>st.len/2-R&&Math.abs(v)<H+R+4})};const NN=[nv,...[10,8,6,4,2].filter(q=>q<nv)];/* d'abord le nombre de voies, ensuite la longueur */for(const n of NN)for(const len of n>=6?A.slice(0,3):A)for(const rf of RFS)for(const dp of[0,.3,-.3,.6,-.6,1,-1,1.4,-1.4])for(const da of n>=6?[0,.3,-.3]:[0,.25,-.25,.5,-.5]){const a=by+dp,st=_n(Math.round(t.x+Math.cos(a)*t.Rs*rf),Math.round(t.z+Math.sin(a)*t.Rs*rf),by+bo+da,n,len,style);st.term=cds;if((window.__lkEv||[]).some(q=>Math.hypot(q[0]-st.x,q[1]-st.z)<150))continue;if(!stationCheck(st)){if(!jardin(st)&&!gene(st))return st;if(!secours&&!jardin(st))secours=st}}
  return secours}}
/* tracé refusé (usine, monument, relief) : on essaie d'autres emplacements de gare avant de dire non */
{const _r=lkPlanRail;lkPlanRail=function(P){window.__lkEv=[];let w='';try{for(let k=0;k<5;k++){_r(P);if(P.ok||!P.temp||!P.temp.length||G.money<P.cost)break;w=w||P.why;if(k===4)break;/* un bout à la fois, puis les deux */const T=P.temp.map(s=>[s.x,s.z]),L=lkState();if(k<2&&T.length>1)window.__lkEv.push(T[k?0:1]);else window.__lkEv.push(...T);linkUndoTemp(L);L.plan=P;P.ok=true;P.why='';P.items=[];P.cost=0;P.temp=null;P.track=null}}finally{window.__lkEv=null}if(!P.ok&&w&&/Pas de place/.test(P.why||''))P.why=w}}
})();
