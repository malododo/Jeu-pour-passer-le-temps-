/* TÂCHES : les gros calculs (sol des rues, mobilier, terrain, cours, ville entière) avancent par petits morceaux,
   quelques millièmes de seconde par image, au lieu de bloquer le jeu. Une tâche est une fonction génératrice. */
'use strict';
const TACHES={L:new Map(),ms:3,
 /* lance (ou remplace) une tâche : n = priorité, la plus petite passe d'abord */
 lance(cle,gen,fin,n=5){this.L.set(cle,{gen,fin,n,t:0})},
 a(cle){return this.L.has(cle)},ote(cle){this.L.delete(cle)},
 tour(ms){if(!this.L.size)return;let presse=false;for(const o of this.L.values())if(o.n===0)presse=true;/* ce que le joueur vient de construire passe devant, avec plus de temps */const t0=performance.now(),/* le temps donné suit la durée d'une image : un téléphone chargé ne laisse plus un travail inachevé pendant des secondes */dt=Math.min(400,Math.max(8,t0-(this.der||t0)));this.der=t0;const b=ms||(typeof window!=='undefined'&&window.POSE_VITE?1e9:presse?Math.max(8,dt*.5):Math.max(this.ms,dt*.18));do{let k=null,m=null;for(const[c,o]of this.L)if(!m||o.n<m.n){m=o;k=c}if(!m)return;const t1=performance.now();try{do{const r=m.gen.next();if(r.done){if(this.L.get(k)===m)this.L.delete(k);if(m.fin)m.fin(r.value);break}}while(performance.now()-t0<b&&this.L.get(k)===m)}catch(e){this.L.delete(k);console.error('tâche',k,e)}m.t+=performance.now()-t1}while(performance.now()-t0<b)},
 /* termine tout de suite une tâche (chargement, tests) */
 vite(gen){let r;do r=gen.next();while(!r.done);return r.value}};
