'use strict';
(()=>{
 const X=FrontierOperators163,A=X.alive,Q=X.state;
 X.sleep=(s,a,t,rate=0)=>{if(!A(t))return;if(t.action?.breakable&&t.action.breakWindow||t.lastSleep163===s.turn-1||t.immuneSleep||t.boss||t.elite){X.breakOne(t);if(rate){s.wakes163??=[];s.wakes163.push({owner:a.uid,target:t.uid,raw:a.atk*rate,turn:s.turn})}return}if(t.sleep163)return;t.lastSleep163=s.turn;t.sleep163={owner:a.uid,until:s.turn,raw:a.atk*rate};X.emit(s,'sleep163',{source:a.uid,target:t.uid})};
 const original=X.beginEnemyPhase;
 X.beforeEnemyAction=(s,e)=>{if(e.sleep163){e.cancelled163=s.turn;return false}if((e.skipNextControllableAction||e.skipNextOrdinaryAction)&&!(e.special?.due<=s.turn))e.cancelled163=s.turn;return true};
 X.damageAllowed=(s,t,meta)=>!t.sleep163||meta.allowSleep===true;
 const after=X.endEnemyPhase;X.endEnemyPhase=(s,ad)=>{if(X.receipt(s,'wake163:'+s.turn)){const due=[];for(const t of s.enemies)if(t.sleep163?.until<=s.turn){const m=t.sleep163;delete t.sleep163;if(m.raw)due.push({owner:m.owner,target:t.uid,raw:m.raw,support:m.support})}due.push(...(s.wakes163||[]).filter(w=>w.turn<=s.turn));s.wakes163=(s.wakes163||[]).filter(w=>w.turn>s.turn);for(const w of due){const a=s.team.find(x=>x.uid===w.owner)||w.support,t=s.enemies.find(x=>x.uid===w.target);if(A(a)&&A(t))X.hit(s,a,t,w.raw,'arts',ad,{operator163:'wake'})}}return after(s,ad)};
})();
