'use strict';
(()=>{
 const X=FrontierOperators163,Q=X.state,L=X.lv,A=X.alive,ID='char_222_bpipe';
 const ammo=(a,n)=>{Q(a).ammo=Math.min(3,Math.max(0,(Q(a).ammo||0)+n));a.resources??={};a.resources.bagpipeAmmo=Q(a).ammo};
 function strike(s,a,t,c,rate,opts={}){const q=Q(a);q.attackTurn=s.turn;if(q.lockedUntil>=s.turn){if(q.processedCard===c.command.id)return null;q.processedCard=c.command.id;let r;for(let i=0;i<3&&A(t);i++)r=normal(s,a,t,c,[.6,.7,.8][L(a)],i===0,opts);return r}return normal(s,a,t,c,rate,!c.facts.bagSegment,opts)}
 function normal(s,a,t,c,rate,first,opts){const q=Q(a),eligible=L(a)>=1&&q.precisionTurn!==s.turn,crit=eligible&&X.seed(s,a,c.command.id+':crit')<[0,.25,.3][L(a)],before=t.hp;const r=c.damage(t,rate*(crit?[1,1.2,1.25][L(a)]:1),0,'physical',opts);c.facts.bagSegment=true;
  if(r?.damage>0){q.attackTurn=s.turn;if(eligible){q.precisionTurn=s.turn;if(crit){const other=c.enemies.filter(e=>e!==t&&A(e)).sort((a,b)=>a.hp-b.hp||String(a.uid).localeCompare(String(b.uid)))[0];if(other)X.hit(s,a,other,a.atk*.6,'physical',FrontierOperatorDamageV113.create(),{operator163:'bagpipe-talent'})}}
   if(before>0&&r?.hp<=0&&!t.noKillReward&&!t.summonedNoReward&&(q.killAP||0)<3&&X.once(a,'bagKillAP',s.turn)){q.killAP=(q.killAP||0)+1;s.energy=Math.min(10,s.energy+1)}
  }return r}
 X.register(ID,{
  init(s,a){ammo(a,1)},
  validate(s,a,d,p){if(d.id==='BAG-02'&&!Q(a).ammo)throw Error('沒有存彈');if(d.id==='BAG-03'&&Q(a).handoffUsed)throw Error('「交回前線」每場限用 1 次');if(p.attack&&Q(a).lockedUntil>=s.turn&&Q(a).attackTurn===s.turn)throw Error('「閉鎖連發」期間每回合限用 1 張攻擊牌')},
  cost(s,a,d){return Q(a).discountTurn===s.turn&&Q(a).discountUsed!==s.turn&&d.cost>=1&&FrontierTacticsData.cards[d.id]?.kind==='attack'?-1:0},
  afterCard(s,a,d,p){if(p.attack&&Q(a).discountTurn===s.turn)Q(a).discountUsed=s.turn},
  startPlayerTurn(s,a){const q=Q(a);if(s.turn%2===0)ammo(a,1);if(q.nextAP===s.turn){s.energy=Math.min(10,s.energy+q.nextAPAmount);delete q.nextAP}if(q.lockedUntil>=s.turn){X.def(s,a,a,[70,90,110][L(a)]);const t=s.team.find(x=>x.uid===q.guardTarget&&A(x)&&x!==a);if(t)X.guard(s,a,t)}},
  postSync(s,a){if(L(a)!==2||Q(a).militaryInit)return;if(!s.team.every(x=>s.signatureState?.actors[x.uid]||!window.FrontierOperatorGameV113?.rules[x.operator]))return;Q(a).militaryInit=true;for(const t of X.allies(s).filter(t=>t.profession==='先鋒')){const d=window.FrontierOperatorGameV113?.rules[t.operator]?.[t.form||'standard'],e=s.signatureState.actors[t.uid];if(!d||!e||d.resource||!d.cardCountChargeEligible)continue;const n=typeof d.threshold==='function'?d.threshold(s,t):d.threshold;e.charge=Math.min(n-1,e.charge+1)}}
 });
 (window.FrontierOperatorEffectExtensionsV113??=[]).push(({register})=>{
  register('BAG-01','enemy',(s,a,t,c)=>{strike(s,a,t,c,[1.2,1.35,1.45,t.hp/t.max<=.3?1.85:1.6,1.35][c.rank]);if(c.rank===4&&!A(t)&&X.once(a,'bagDraw',s.turn))c.drawDiscard(1,1)});
  register('BAG-02','enemy',(s,a,t,c)=>{ammo(a,-1);const ignore=c.rank===3&&X.once(a,'bagIgnore',s.turn)?30:0;for(let i=0;i<2&&A(t);i++)strike(s,a,t,c,[.75,.85,.95,1.1,.9][c.rank],{ignoreDef:ignore});if(c.rank===4&&!A(t)&&X.once(a,'bagReturnAmmo',s.turn))ammo(a,1)});
  register('BAG-03','self',(s,a,t,c)=>{Q(a).handoffUsed=true;a.attackLockedTurn=s.turn;Q(a).nextAP=s.turn+1;Q(a).nextAPAmount=c.rank===3?2:1;if(c.rank===4)Q(a).discountTurn=s.turn+1},{attack:false});
  register('BAG-04','enemy',(s,a,t,c)=>{const was=Q(a).ammo;const r=strike(s,a,t,c,[1.05,1.15,1.3,1.45,1.2][c.rank]);if(r?.damage>0&&X.once(a,'bag04Ammo',s.turn))ammo(a,c.rank===3&&!was?2:1);if(c.rank===4&&Q(a).lockedUntil<s.turn||c.rank===4&&Q(a).lockedUntil==null){const other=c.enemies.find(e=>e!==t&&A(e));if(other)c.damage(other,.6,0,'physical')}});
  register('BAG-05','enemy',(s,a,t,c)=>{strike(s,a,t,c,[1.85,2,2.15,2.35,1.95][c.rank]);X.def(s,a,a,[50,60,70,90,70][c.rank]);if(c.rank===4){const other=c.allies.find(x=>x.uid===c.command.secondaryTarget&&x!==a);if(other)X.guard(s,a,other)}});
 });
 (window.FrontierOperatorSignatureExtensionsV113??=[]).push(defs=>{defs[ID]={standard:{id:'signature:'+ID+':standard',name:'閉鎖連發',type:'physical',threshold:4,cost:2,maxBattle:1,cardCountChargeEligible:true,onOrdinaryEvent:(s,a,e)=>e.type==='ordinaryCardPlayed'&&e.actor===a.uid&&e.attack&&e.hitTargets?.length?1:0,validate(s,a,c){if(!X.allies(s).some(t=>t.uid===c.target&&t!==a))throw Error('請選擇隊友')},execute(s,a,c){const q=Q(a);q.lockedUntil=s.turn+1;q.guardTarget=c.target;X.def(s,a,a,[70,90,110][L(a)]);X.guard(s,a,s.team.find(t=>t.uid===c.target))}}}});
})();
