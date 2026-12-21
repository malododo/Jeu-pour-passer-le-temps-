/* Économie logique : la demande vient de la population (travailleurs) et de l'attrait des villes (touristes) ;
   l'État verse des subventions de service public, car le rail seul ne peut pas être rentable */
'use strict';
function townAttr(t){if(t._attr!=null&&t._attrY===year())return t._attr;let a=0;for(const m of W.marks)if(m.town===t.name&&(!m.y0||year()>=m.y0))a+=({notredame:.18,cathedrale:.12,chateau:.1,tour_fer:.25,arc:.08,basilique:.1,opera:.08,abbaye:.08,arenes:.1,phare:.05,grande_roue:.06,theatre:.04,port:.06,plage:.12,cath_chartres:.14,cath_rouen:.14,cath_amiens:.13,cath_reims:.15,cath_orleans:.12,cath_nice:.1,palais_papes:.2,gros_horloge:.08,negresco:.1,carlton:.1,bastille_gre:.1,palais_isle:.1,st_joseph:.08,versailles:.25,chateau_royal:.14,citadelle:.1,rotonde:.05,basil_menton:.08,chateau_fort:.08,fort_vauban:.08,cath_laon:.12,cath_beauvais:.14,eglise_bois:.06,giverny:.12,fontaine_elephants:.04,marina:.08,falaises:.14}[m.type]||.015);
 if(t.coast)a+=.15;if(t.tier===0)a+=.2;t._attrY=year();return t._attr=Math.min(.7,a)}
function paxDemand(t,k){const pop=t.pop,m=G.month%12,big=Math.min(1,pop/15000);
 // travailleurs : les grandes villes ont plus d'emplois et plus de trajets domicile-travail
 const w=pop/12*(.72+.38*big);
 // touristes : monuments, côte, Paris ; l'été double l'affluence au bord de la mer
 const season=t.coast?(m>=5&&m<=7?2.4:m===4||m===8?1.3:.55):(m>=5&&m<=7?1.3:.9),tou=pop/12*townAttr(t)*season*(year()>=1936&&t.coast?1.5:1);
 t.dem={w:Math.round(w),tou:Math.round(tou)};return{w,tou}}
// les touristes paient plus (trajets plus longs, billets plein tarif)
{const _rm=revMult;revMult=function(st,rail){const b=_rm(st,rail);if(!st||!st.tq)return b;const sh=st.tq/Math.max(1,st.tq+(st.wq||0));return b*(1+.5*sh)}}
/* subventions de l'État : chaque ville desservie par tes voyageurs rapporte une aide mensuelle,
   plus forte pour le train ; une prime quand une ville est raccordée au rail pour la première fois */
const SUBV={bus:.6,rail:1.4,first:50000};
function subsidies(){const allSt=[...TK.sts.values(),...RD.stops.values()];let tot=0;G.subRail=G.subRail||{};
 W.towns.forEach((t,k)=>{const cov=allSt.filter(s=>s.served&&s.towns.includes(k));if(!cov.length)return;const rail=cov.some(s=>!s.bus);tot+=t.pop*(rail?SUBV.rail:SUBV.bus)*(DIFF[G.diff??1].rev<1?1.25:1);
  if(rail&&!G.subRail[t.name]){G.subRail[t.name]=1;const p=Math.round(SUBV.first*(t.tier===0?2:t.tier===1?1.5:1));earn(p,'sub');G.yr.sub=(G.yr.sub||0)+p;if(typeof showFeed==='function')showFeed('🏛 L’État verse '+fmt(p)+' pour le raccordement de '+t.name+' au chemin de fer')}});
 tot=Math.round(tot/12*(1+Math.max(0,year()-1900)*.02));if(tot>0){earn(tot,'sub');G.yr.sub=(G.yr.sub||0)+tot;G.subM=tot}else G.subM=0}
{const _mt=monthTick;monthTick=function(){const ly={...G.yr};_mt();try{subsidies()}catch(e){console.error(e)}if(G.month%12===0){G.lyr.sub=ly.sub||0;G.yr.sub=0;if(G.lyr.sub&&typeof showFeed==='function')showFeed('🏛 Subventions de l’État en '+(year()-1)+' : '+fmt(G.lyr.sub))}}}
// finances : ligne « Subventions de l'État » ; panneaux gare et arrêt : travailleurs et touristes
{const _mp=menuPanel;menuPanel=function(){_mp();const p=document.querySelector('#panel .kv:last-of-type');if(!p||(UI.ctab||'fin')!=='fin'||document.querySelector('#panel .subv'))return;
 const d=document.createElement('p');d.className='sub subv';d.innerHTML='🏛 <b>Subventions de l’État</b> : '+fmt(G.subM||0)+' / mois · '+fmt(G.yr.sub||0)+' cette année. Chaque ville desservie rapporte une aide (plus forte avec le train).';p.after(d)}}
function demandLine(o){const ts=o.towns||[];let w=0,tou=0;for(const k of ts){const t=W.towns[k];if(t&&t.dem){w+=t.dem.w;tou+=t.dem.tou}}if(!ts.length)return'';
 return '👷 Travailleurs ~'+Math.round(w).toLocaleString('fr-FR')+' /mois · 📷 Touristes ~'+Math.round(tou).toLocaleString('fr-FR')+' /mois (zone desservie)'}
{const _sp=stationPanel;stationPanel=function(){_sp();const o=UI.sel&&UI.sel.o;if(!o||document.querySelector('#panel .dem'))return;const s=demandLine(o);if(!s)return;const p=document.querySelector('#panel .sub');if(!p)return;const d=document.createElement('p');d.className='sub dem';d.textContent=s;p.after(d)}}
{const _sp=stopPanel;stopPanel=function(){_sp();const o=UI.sel&&UI.sel.o;if(!o||document.querySelector('#panel .dem'))return;const s=demandLine(o);if(!s)return;const p=document.querySelector('#panel .sub');if(!p)return;const d=document.createElement('p');d.className='sub dem';d.textContent=s;p.after(d)}}
// panneau de la ville : d'où viennent les voyageurs
{const _tp=townPanel;townPanel=function(){_tp();const t=UI.sel&&UI.sel.o;if(!t||document.querySelector('#panel .dem'))return;const p=document.querySelector('#panel .sub');if(!p)return;
 const D=t.dem||(()=>{const d=paxDemand(t,W.towns.indexOf(t));return{w:Math.round(d.w),tou:Math.round(d.tou)}})(),a=townAttr(t);
 const d=document.createElement('p');d.className='sub dem';d.innerHTML='👷 '+D.w.toLocaleString('fr-FR')+' travailleurs /mois · 📷 '+D.tou.toLocaleString('fr-FR')+' touristes /mois · attrait '+(a>=.35?'très fort':a>=.18?'fort':a>=.07?'moyen':'faible')+(t.coast?' (côte : affluence l’été)':'');p.after(d)}}
/* aide de l'État à la construction des voies : 25 % du prix de chaque voie posée */
{const _bp=buildPlan;buildPlan=function(p,...a){const r=_bp(p,...a);try{if(r&&p&&p.cost>0&&G.started){const aid=Math.round(p.cost*.25/100)*100;if(aid>0){earn(aid,"sub");G.yr.sub=(G.yr.sub||0)+aid;if(typeof UNDO!=='undefined'&&UNDO.last&&UNDO.last.kind==='track'&&UNDO.last.o===r)UNDO.last.cost-=aid;G.pops.push({x:E.cam.tx,y:W.hAt(E.cam.tx,E.cam.tz)+20,z:E.cam.tz,t:'+'+fmt(aid)+' État',c:'#9fe3b0',l:0})}}}catch(e){}return r}}
