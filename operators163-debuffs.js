'use strict';
(()=>{
 const X=FrontierOperators163;
 function refresh(t,stat){const q=t.debuffs163?.[stat];if(!q)return;const base=(t[stat]||0)+(q.applied||0),percent=Math.max(0,...Object.values(q.sources).map(x=>x.percent));q.applied=Math.floor(base*percent);t[stat]=Math.max(0,base-q.applied)}
 X.reduce=(s,a,t,stat,percent,until=s.turn,group='default')=>{t.debuffs163??={};const q=t.debuffs163[stat]??={sources:{},applied:0};q.sources[a.uid+':'+group]={owner:a.uid,percent,until};refresh(t,stat)};
 const end=X.endEnemyPhase;X.endEnemyPhase=(s,ad)=>{s=end(s,ad);for(const t of s.enemies)for(const stat of Object.keys(t.debuffs163||{})){const q=t.debuffs163[stat];for(const [k,m]of Object.entries(q.sources))if(m.until<=s.turn||!X.alive(s.team.find(a=>a.uid===m.owner)))delete q.sources[k];refresh(t,stat);if(!Object.keys(q.sources).length)delete t.debuffs163[stat]}return s};
})();
