'use strict';
(()=>{
 const X=FrontierOperators163,Q=X.state,L=X.lv,A=X.alive,ID='char_214_kafka';
 const entered=(s,a)=>Q(a).entryTurn===s.turn;
 function entry(s,a){const q=Q(a);if(q.entryTurn===s.turn)return;q.entryTurn=s.turn;q.nextEntry=s.turn+3;if(L(a)>=1)q.camouflage=s.turn}
 function queue(a,row){(Q(a).timers??=[]).push(row)}
 function delayed(s,a,when,ad){const q=Q(a),remaining=[];for(const d of q.timers||[]){if(d.when!==when||d.turn>s.turn){remaining.push(d);continue}let t=s.enemies.find(e=>e.uid===d.target&&A(e)&&!e.sleep163&&e.targetable!==false);if(!t&&d.retarget)t=X.highest(X.enemies(s));if(!t)continue;if(d.cancelOnly&&t.cancelled163!==s.turn&&!s.events?.some(e=>['enemyOrdinaryActionSkipped','enemyBoundActionSkipped','enemySpecialBroken','enemySpecialSilenced'].includes(e.type)&&e.enemy===t.uid&&e.turn===s.turn))continue;const r=X.hit(s,a,t,d.raw,'arts',ad,{operator163:'kafka-delayed'});if(d.discount&&r?.damage>0)q.discountTurn=s.turn+1}q.timers=remaining}
 X.register(ID,{
  init(s,a){entry({...s,turn:1},a)},
  startPlayerTurn(s,a,ad){if(Q(a).nextEntry<=s.turn)entry(s,a);delayed(s,a,'start',ad)},
  endEnemyPhase(s,a,ad){delayed(s,a,'end',ad)},
  isCamouflage:(s,a)=>Q(a).camouflage>=s.turn,
  cost(s,a,d){return d.cost>=2&&Q(a).discountTurn===s.turn&&Q(a).discountUsed!==s.turn?-1:0},
  afterCard(s,a,d,p,c){if(d.cost>=2&&Q(a).discountTurn===s.turn)Q(a).discountUsed=s.turn;if(L(a)===2&&entered(s,a)&&X.once(a,'kafka-entry-draw',s.turn))c.drawDiscard(1,1)},
  leave(s,a){Q(a).timers=[]}
 });
 (window.FrontierOperatorEffectExtensionsV113??=[]).push(({register})=>{
  register('KAF-01','enemy',(s,a,t,c)=>{c.damage(t,[1,1.15,1.3,entered(s,a)?1.65:1.45,1.25][c.rank],0,'physical');if(c.rank===4&&entered(s,a))a.nextIncomingReduction={amount:.25,turn:s.turn}});
  register('KAF-02','enemy',(s,a,t,c)=>queue(a,{when:'end',turn:s.turn,target:t.uid,raw:a.atk*[1.2,1.35,1.5,1.7+(entered(s,a)?.2:0),1.45][c.rank],discount:c.rank===4}),{damageType:'arts'});
  register('KAF-03','self',(s,a,t,c)=>{c.drawDiscard([1,2,2,3,2][c.rank],1);const q=Q(a),cap=[1,1,2,2,1][c.rank];if(!entered(s,a)&&(q.advances||0)<cap&&q.advanceTurn!==s.turn&&q.nextEntry>s.turn+1){q.nextEntry--;q.advances=(q.advances||0)+1;q.advanceTurn=s.turn}if(c.rank===4)q.camouflage=s.turn},{attack:false});
  register('KAF-04','enemy',(s,a,t,c)=>{c.damage(t,[.95,1.1,1.25,1.4,1.2][c.rank],0,'arts');queue(a,{when:'start',turn:s.turn+1,target:t.uid,raw:a.atk*[.6,.7,.8,1,.8][c.rank],retarget:c.rank===4})},{damageType:'arts'});
  register('KAF-05','enemy',(s,a,t,c)=>{queue(a,{when:'end',turn:s.turn,target:t.uid,raw:a.atk*[1.45,1.65,1.85,2.15,1.75][c.rank],cancelOnly:true});if(c.rank===4)X.breakOne(t)},{damageType:'arts'});
 });
 (window.FrontierOperatorSignatureExtensionsV113??=[]).push(defs=>{defs[ID]={standard:{id:'signature:'+ID+':standard',name:'荒誕方塊',type:'arts',threshold:3,cost:2,maxBattle:2,onOrdinaryEvent:(s,a,e)=>e.type==='ordinaryCardPlayed'&&e.actor===a.uid?1:0,validate(s,a,c){if(!entered(s,a))throw Error('僅能在入場的回合使用');if(!X.enemies(s).some(e=>e.uid===c.target))throw Error('請選擇未睡眠的敵人')},execute(s,a,c){const t=X.enemies(s).find(e=>e.uid===c.target),other=X.enemies(s).find(e=>e.uid===(c.secondaryTarget||c.targets?.find(id=>id!==t.uid))&&e!==t);for(const e of [t,...(L(a)===2&&other?[other]:[])])X.sleep(s,a,e,[1.1,1.35,1.5][L(a)])}}}});
})();
