'use strict';
(()=>{
 const X=FrontierOperators163,Q=X.state,L=X.lv,A=X.alive,LIS='char_107_liskam',BIB='char_252_bibeak';
 const compatibleIds=new Set(['char_103_angel','char_172_svrash','operator_v31_surtr','char_136_hsguma','operator_v31_hoshiguma','char_1013_chen2','char_4117_ray','char_4193_lemuen','char_293_thorns','char_365_aprl','char_4014_lunacu','char_204_platnm','char_222_bpipe','char_010_chen',LIS,BIB]);
 function compatible(s,a){const d=window.FrontierOperatorGameV113?.rules[a.operator]?.[a.form||'standard'];if(!d||!compatibleIds.has(a.operator))return false;const entry=s.signatureState?.actors[a.uid],limit=typeof d.maxBattle==='function'?d.maxBattle(s,a):d.maxBattle??Infinity;if((entry?.casts||0)>=limit)return false;const q=Q(a);if(a.operator==='char_293_thorns'&&(q.thornsMode===2||q.thornsMode===1&&q.modeUntil>=s.turn)||a.operator==='char_4117_ray'&&(q.lightPrepare>=s.turn||q.lightTurn>=s.turn))return false;const threshold=typeof d.threshold==='function'?d.threshold(s,a):d.threshold;return !d.resource&&(s.signatureState?.actors[a.uid]?.charge||0)<threshold}
 function recipient(s,a){const found=s.team.find(x=>x.uid===Q(a).recipient&&A(x)&&x!==a&&compatible(s,x));return found||s.team.find(x=>x!==a&&A(x)&&compatible(s,x))}
 X.compatibleCharge=compatible;
 X.register(LIS,{
  afterIncoming(s,a,e,c,r,ad){if(r.absorbed+r.hpLoss<=0)return;const q=Q(a),action=c.actionId||c.id;if(q.hurtTurn!==s.turn){q.hurtTurn=s.turn;q.hurtActions=[]}if(q.hurtActions.includes(action))return;q.hurtActions.push(action);if(q.hurtActions.length<=[1,1,2][L(a)])X.charge(s,a,1);if(L(a)>=1&&q.hurtActions.length===1){const other=recipient(s,a);if(other)X.charge(s,other,1)}if(q.refillShield?.turn===s.turn&&a.block===0&&A(a)&&!q.refillShield.used){q.refillShield.used=true;X.heal(s,a,a,45,ad)}}
 });
 function bibHit(s,a,t,c,rate,type='physical',first=true){const q=Q(a);let bonus=0;if(first&&q.firstAttack!==s.turn){bonus=(q.souls||0)*(L(a)===2?.06:.05);if(q.drawBoost?.turn===s.turn)bonus+=q.drawBoost.amount;q.firstAttack=s.turn}return c.damage(t,rate+bonus,0,type)}
 X.register(BIB,{
  afterCard(s,a,d,p,c){if(L(a)>=1&&p.attack&&c.facts.eligibleKills.length)Q(a).souls=Math.min(L(a)===2?4:3,(Q(a).souls||0)+c.facts.eligibleKills.length)},
  leave(s,a){Q(a).souls=0}
 });
 (window.FrontierOperatorEffectExtensionsV113??=[]).push(({register})=>{
  register('LIS-01','enemy',(s,a,t,c)=>{c.damage(t,[.95,1.05,1.15,1.35+(Q(a).hurtTurn===s.turn-1?.1:0),1.1][c.rank],0,'physical');if(c.rank===4){const other=recipient(s,a);if(other)c.shield(other,40,false)}});
  register('LIS-02','self',(s,a,t,c)=>{if(X.once(a,'lis-shield',s.turn)){c.shield(a,[90,115,140,175,135][c.rank]);if(c.rank===3)Q(a).refillShield={turn:s.turn,used:false}}if(c.rank===4){const other=c.allies.find(x=>x.uid===c.command.secondaryTarget&&x!==a)||recipient(s,a);if(other)X.guard(s,a,other)}},{attack:false});
  register('LIS-03','enemy',(s,a,t,c)=>{c.damage(t,[.95,1.1,1.25,1.45,1.15][c.rank],0,'arts');if(c.rank===3&&Q(a).hurtTurn===s.turn-1)X.breakOne(t);if(c.rank===4&&Q(a).hurtTurn!==s.turn-1)c.shield(a,45,false)},{damageType:'arts'});
  register('LIS-04','otherAlly',(s,a,t,c)=>{Q(a).recipient=t.uid;X.def(s,a,a,[50,65,80,100,75][c.rank]);if(c.rank===4)X.guard(s,a,t)},{attack:false});
  register('LIS-05','enemies',(s,a,t,c)=>{const ids=[t,...c.enemies.filter(x=>x!==t&&A(x))].slice(0,2);for(const e of ids)c.damage(e,[1,1.15,1.3,1.5,1.2][c.rank],0,'arts');if(c.rank===3&&Q(a).hurtTurn===s.turn-1)X.breakOne(t);if(c.rank===4)c.shield(a,65,false)},{damageType:'arts'});X.caps.set('LIS-05',2);
  register('BIB-01','enemy',(s,a,t,c)=>{for(let i=0;i<2&&A(t);i++)bibHit(s,a,t,c,[.55,.65,.73,.85,.7][c.rank],'physical',i===0);if(c.rank===4&&!A(t)&&X.once(a,'bib01Draw',s.turn))c.drawDiscard(1,1)});
  register('BIB-02','enemy',(s,a,t,c)=>{bibHit(s,a,t,c,[.9,1.05,1.2,1.4,1.15][c.rank]);const other=c.enemies.find(e=>e!==t&&A(e));if(other){c.damage(other,[.4,.45,.5,.6,.6][c.rank],0,'physical');if(c.rank===4)X.breakOne(other)}});
  register('BIB-03','self',(s,a,t,c)=>{c.drawDiscard([2,2,3,3,2][c.rank],1,c.rank===4?{mayRetainDrawn:'any',mayRetainOwner:BIB}:{});Q(a).drawBoost={turn:s.turn,amount:[.1,.15,.2,.25,.15][c.rank]}},{attack:false});
  register('BIB-04','enemy',(s,a,t,c)=>{let n=0;for(let i=0;i<2&&A(t);i++){let rate=[.85,.95,1.05,1.2,1][c.rank];if(c.rank===3&&i===0&&(Q(a).souls||0)>=2)rate+=.1;if(bibHit(s,a,t,c,rate,'physical',i===0)?.damage>0)n++}if(c.rank===4&&n===2&&X.once(a,'bib04Charge',s.turn)){a.resources??={};a.resources.swordDance=Math.min([6,6,9][L(a)],(a.resources.swordDance||0)+1)}});
  register('BIB-05','enemies',(s,a,t,c)=>{for(const e of [t,...c.enemies.filter(x=>x!==t&&A(x))].slice(0,3))bibHit(s,a,e,c,[.9,1.05,1.2,1.35,1.1][c.rank],'arts',e===t);if(c.rank===4)X.breakOne(t)},{damageType:'arts'});X.caps.set('BIB-05',3);
 });
 (window.FrontierOperatorSignatureExtensionsV113??=[]).push(defs=>{
  defs[LIS]={standard:{id:'signature:'+LIS+':standard',name:'反擊電弧',type:'arts',threshold:(s,a)=>[4,4,3][L(a)],cost:2,maxBattle:2,validate(s,a,c){if(!X.enemies(s).some(e=>e.uid===c.target))throw Error('選擇合法敵人')},execute(s,a,c,ad){const t=X.enemies(s).find(x=>x.uid===c.target);for(const e of [t,...X.enemies(s).filter(x=>x!==t)].slice(0,3))X.hit(s,a,e,a.atk*[1.1,1.3,1.5][L(a)],'arts',ad);X.control(s,a,t);a.cardsLockedTurn=s.turn+1}}};
  defs[BIB]={standard:{id:'signature:'+BIB+':standard',name:'換羽',type:'arts',threshold:3,resource:'swordDance',resourceCap:9,cost:1,maxBattle:99,onOrdinaryEvent(s,a,e){if(e.type!=='ordinaryCardPlayed'||e.actor!==a.uid||!e.attack||!e.hitTargets?.length)return 0;return (a.resources?.swordDance||0)<[6,6,9][L(a)]?1:0},validate(s,a,c){if(!X.enemies(s).some(e=>e.uid===c.target))throw Error('選擇合法敵人')},execute(s,a,c,ad){const t=X.enemies(s).find(x=>x.uid===c.target);for(const e of [t,...X.enemies(s).filter(x=>x!==t)].slice(0,[2,2,3][L(a)])){X.hit(s,a,e,a.atk*[.75,.9,1.05][L(a)],'arts',ad);e.bibControlled163??={};if(e.bibControlled163[a.uid]!==s.turn-1){e.bibControlled163[a.uid]=s.turn;X.control(s,a,e)}}}}};
 });
})();
