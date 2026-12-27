'use strict';
/* Authored mechanics: Platinum, Utage, Indigo. Tables are mastery coefficients, not prose parsing. */
(()=>{
 const X=FrontierOperators163,Q=X.state,L=X.lv,A=X.alive;const PLA='char_204_platnm',UTA='char_337_utage',LUX='char_469_indigo';
 const flying=t=>!!globalThis.FrontierOperatorsB25?.flying(t)||t.flying===true||t.tags?.includes('flying')||t.motion==='fly';
 const windowed=t=>t.action?.breakable&&t.action.breakWindow;
 const bound=t=>t.skipNextControllableAction||t.statuses?.some(x=>x.id==='bind'&&x.stacks>0);
 function bind(s,a,t){if(X.breakOne(t))return;if(t.immuneBind||t.boss||t.elite)return;t.skipNextControllableAction=true;t.statuses??=[];t.statuses.push({id:'bind',source:a.uid,stacks:1,expiresEnemyPhase:s.turn})}
 function firstPlatinum(s,a){const q=Q(a);if(q.arrowTurn===s.turn)return 0;let bonus=0;if(L(a)>=1&&s.turn>=2&&(q.attackTurn!==s.turn-1||q.freeArrowTurn===s.turn))bonus+=[0,.25,.35][L(a)];if(q.scopeStart<=s.turn)bonus+=[.2,.3,.4][L(a)];if(q.nextArrow?.turn===s.turn)bonus+=q.nextArrow.amount;return bonus}
 function arrow(s,a,t,c,rate,opts={}){const q=Q(a),bonus=firstPlatinum(s,a);q.arrowTurn=s.turn;q.attackTurn=s.turn;return c.damage(t,rate+bonus,0,'physical',opts)}
 X.register(PLA,{
  cost(s,a,d){const q=Q(a);return d.cost===2&&d.id.startsWith('PLA-')&&q.discount?.turn===s.turn&&!q.discount.used?-1:0},
  validate(s,a,d,p){const q=Q(a);if(d.id==='PLA-03'&&q.attackTurn===s.turn)throw Error('本回合已攻擊，無法使用');if(p.attack&&q.scopeStart<=s.turn&&q.attackTurn===s.turn)throw Error('「天馬視域」期間每回合限用 1 張攻擊牌')},
  afterCard(s,a,d){if(d.cost===2&&Q(a).discount?.turn===s.turn)Q(a).discount.used=true},
  leave(s,a){delete Q(a).scopeStart}
 });
 function utageHit(s,a,t,c,rate,type='physical',first=true,extra=0){const q=Q(a),pre=c.before.team.find(x=>x.uid===a.uid),low=pre.hp/pre.max<=.5,critical=pre.hp/pre.max<=.3;let bonus=0;if(first&&low&&c.def.cost===2&&q.lowCostTurn!==s.turn){bonus=L(a)>=1?(L(a)===2&&critical?.25:.1):0;q.lowCostTurn=s.turn}if(first&&q.utageSignature>=s.turn&&q.signatureHitTurn!==s.turn){q.signatureHitTurn=s.turn;type='arts';bonus+=[.25,.35,.45][L(a)]}const r=c.damage(t,rate+bonus,0,type);if(r?.damage>0){q.attackTurn=s.turn;if(q.lifeTurn!==s.turn){q.lifeTurn=s.turn;q.lifeCount=0}c.facts.utageLifeCount??=0;if(q.lifeCount<3&&c.facts.utageLifeCount<2){q.lifeCount++;c.facts.utageLifeCount++;c.heal(a,[25,35,45][L(a)]+extra)}}return r}
 X.register(UTA,{
  healAllowed(s,a,t,meta){return a.uid===t.uid||meta.regeneration===true||meta.ignoreHealingRestriction===true},
  cost(s,a,d){return d.cost===2&&d.id.startsWith('UTA-')&&a.hp/a.max<=.5&&Q(a).lowCostTurn!==s.turn?-1:0},
  beginEnemyPhase(s,a,ad){const q=Q(a);if(q.rest?.turn===s.turn&&q.rest.early)X.heal(s,a,a,a.max*.05,ad)},
  endEnemyPhase(s,a,ad){if(Q(a).rest?.turn===s.turn)X.heal(s,a,a,a.max*Q(a).rest.rate,ad)}
 });
 function beams(a,n){const q=Q(a);q.beams=Math.min([1,2,3][L(a)],Math.max(0,(q.beams||0)+n));a.resources??={};a.resources.beams=q.beams}
 function beamHit(s,a,t,c,rate,volley=false,extraRate=.55){const q=Q(a);let n=volley?q.beams||0:0;if(volley)beams(a,-n);const usedTalent=volley&&q.volleyTalentTurn!==s.turn;if(usedTalent)q.volleyTalentTurn=s.turn;const chance=[0,.15,.22][L(a)]+(q.labyrinth>=s.turn?.1:0);let all=0;for(let i=0;i<=n&&A(t);i++){const r=c.damage(t,i?extraRate:rate,0,'arts');if(r?.damage>0){all++;q.attackTurn=s.turn;if(usedTalent&&L(a)>=1&&q.bindTurn!==s.turn&&X.seed(s,a,c.command.id+':'+i)<chance){q.bindTurn=s.turn;bind(s,a,t)}}}return{n,hits:all}}
 X.register(LUX,{
  init(s,a){beams(a,0)},
  validate(s,a,d,p,c,t){if(p.attack&&d.id!=='LUX-04'&&bound(t))throw Error('無法選擇已被束縛的敵人');if(d.id==='LUX-04'&&!bound(t)&&!windowed(t))throw Error('請選擇被束縛或蓄力中的敵人');if(d.id==='LUX-03'&&Q(a).attackTurn===s.turn)throw Error('本回合已攻擊，無法使用')},
  startPlayerTurn(s,a){const q=Q(a);if(s.turn>1&&q.attackTurn!==s.turn-1)beams(a,1);if(q.load?.turn===s.turn){beams(a,q.load.n);delete q.load}},
  beginEnemyPhase(s,a,ad){if(Q(a).labyrinth>=s.turn)for(const t of X.enemies(s).filter(bound).sort((a,b)=>String(a.uid).localeCompare(String(b.uid))).slice(0,2))X.hit(s,a,t,a.atk*[.65,.8,.95][L(a)],'arts',ad,{operator163:'labyrinth'})}
 });
 (window.FrontierOperatorEffectExtensionsV113??=[]).push(({register})=>{
  register('PLA-01','enemy',(s,a,t,c)=>{const charged=firstPlatinum(s,a)>=.25;const r=arrow(s,a,t,c,[1.1,1.25,1.35,1.5+(charged?.1:0),1.3][c.rank]);if(c.rank===4&&r?.damage>0&&windowed(t)&&X.once(a,'pla-draw',s.turn))c.drawDiscard(1,1)});
  register('PLA-02','enemy',(s,a,t,c)=>{arrow(s,a,t,c,[1,1.15,1.3,flying(t)?1.65:1.45,1.3][c.rank]);if(c.rank===4&&flying(t))X.breakOne(t)});
  register('PLA-03','self',(s,a,t,c)=>{a.attackLockedTurn=s.turn;c.drawDiscard([2,2,3,3,2][c.rank],1);if(c.rank===3)Q(a).nextArrow={turn:s.turn+1,amount:.25};if(c.rank===4)Q(a).discount={turn:s.turn+1,used:false}},{attack:false});
  register('PLA-04','enemy',(s,a,t,c)=>{const charged=firstPlatinum(s,a)>=.25;arrow(s,a,t,c,[1.75,1.95,2.15,2.35,2.05][c.rank],{ignoreDef:c.rank===3&&charged?30:c.rank===4&&flying(t)?50:0})});
  register('PLA-05','enemy',(s,a,t,c)=>{arrow(s,a,t,c,[1.9,2.1,2.25,2.45,2.15][c.rank]);if(Q(a).scopeStart<=s.turn){if(c.rank===3&&windowed(t)&&(flying(t)||X.isRanged(t)))X.breakOne(t);if(c.rank===4&&X.once(a,'pla-free-arrow','battle'))Q(a).freeArrowTurn=s.turn+1}});
  register('UTA-01','enemy',(s,a,t,c)=>utageHit(s,a,t,c,[1.15,1.3,1.45,c.before.team.find(x=>x.uid===a.uid).hp/a.max<=.3?1.8:1.6,1.4][c.rank],'physical',true,c.rank===4?20:0));
  register('UTA-02','self',(s,a,t,c)=>{a.attackLockedTurn=s.turn;Q(a).rest={turn:s.turn,rate:[.1,.12,.14,.17,.13][c.rank],early:c.rank===4&&a.hp/a.max<=.5};X.def(s,a,a,[65,80,95,120,85][c.rank]);delete a.guard},{attack:false});
  register('UTA-03','enemy',(s,a,t,c)=>{let n=0;for(let i=0;i<2&&A(t);i++)if(utageHit(s,a,t,c,[.8,.9,1,1.15,.95][c.rank],'physical',i===0)?.damage>0)n++;if(c.rank===4&&n===2)c.heal(a,35)});
  register('UTA-04','enemy',(s,a,t,c)=>{FrontierOperatorDamageV113.spendHP(a,Math.floor(a.hp*(c.rank===3?.3:c.rank===4?.2:.25)));if(utageHit(s,a,t,c,[1.7,1.9,2.1,2.3,2][c.rank],'arts')?.damage>0&&c.rank===4)c.heal(a,35)},{damageType:'arts'});
  register('UTA-05','enemy',(s,a,t,c)=>{utageHit(s,a,t,c,[1.8,2,2.2,c.before.team.find(x=>x.uid===a.uid).hp/a.max<=.3?2.6:2.35,2.05][c.rank]);if(c.rank===4&&!A(t)&&X.once(a,'uta-kill-heal',s.turn))c.heal(a,a.max*.1)});
  register('LUX-01','enemy',(s,a,t,c)=>{const q=Q(a),full=q.beams===[1,2,3][L(a)],o=beamHit(s,a,t,c,[.85,.95,1.1,1.25,1.05][c.rank],true,c.rank===3&&full?.65:.55);if(c.rank===4&&!o.n&&(q.emptyLoads||0)<2){q.emptyLoads=(q.emptyLoads||0)+1;q.load={turn:s.turn+1,n:(q.load?.turn===s.turn+1?q.load.n:0)+1}}},{damageType:'arts'});
  register('LUX-02','enemy',(s,a,t,c)=>{beamHit(s,a,t,c,[.9,1.1,1.25,1.4,1.15][c.rank]);if(c.rank===3)X.breakOne(t);if(c.rank===4&&Q(a).beams<[1,2,3][L(a)]&&X.once(a,'lux-load',s.turn))Q(a).load={turn:s.turn+1,n:(Q(a).load?.turn===s.turn+1?Q(a).load.n:0)+1}},{damageType:'arts'});
  register('LUX-03','self',(s,a,t,c)=>{a.attackLockedTurn=s.turn;Q(a).load={turn:s.turn+1,n:(Q(a).load?.turn===s.turn+1?Q(a).load.n:0)+[1,1,2,2,1][c.rank]};if(c.rank===3)c.drawDiscard(1,1);if(c.rank===4)X.buff(s,a,{owner:LUX,attack:true},.3,{startsTurn:s.turn+1,expiresTurn:s.turn+1,group:'lux-first'})},{attack:false});
  register('LUX-04','enemy',(s,a,t,c)=>{beamHit(s,a,t,c,[1.4,1.6,1.8,bound(t)?2.25:2,1.75][c.rank]);if(c.rank===4)X.breakOne(t)},{damageType:'arts'});
  register('LUX-05','enemy',(s,a,t,c)=>{const n=Q(a).beams||0;beamHit(s,a,t,c,[1.4,1.55,1.7,1.9+(n>=2?.25:0),1.6][c.rank],true);if(c.rank===4&&n&&X.once(a,'lux-return',s.turn))beams(a,1)},{damageType:'arts'});
 });
 (window.FrontierOperatorSignatureExtensionsV113??=[]).push(defs=>{
  const ordinary=(s,a,e)=>e.type==='ordinaryCardPlayed'&&e.actor===a.uid?1:0;
  const base=(id,name,threshold,cost,maxBattle,execute,opts={})=>{defs[id]={standard:{id:'signature:'+id+':standard',name,threshold,cost,maxBattle,type:'physical',onOrdinaryEvent:ordinary,validate(){},execute,...opts}}};
  base(PLA,'天馬視域',(s,a)=>[4,4,3][L(a)],2,1,(s,a)=>{Q(a).scopeStart=s.turn+1},{cardCountChargeEligible:true,onOrdinaryEvent:(s,a,e)=>ordinary(s,a,e)&&e.attack&&e.hitTargets?.length?1:0});
  base(UTA,'落地斬・破門',3,1,1,(s,a)=>{FrontierOperatorDamageV113.spendHP(a,Math.floor(a.hp*.5));Q(a).utageSignature=s.turn+1});
  base(LUX,'光影迷宮',3,2,2,(s,a,c)=>{const t=X.enemies(s).find(x=>x.uid===c.target);if(!t||bound(t))throw Error('請選擇未睡眠且未被束縛的敵人');beams(a,1);bind(s,a,t);Q(a).labyrinth=s.turn+1},{type:'arts',validate(s,a,c){const t=X.enemies(s).find(x=>x.uid===c.target);if(!t||bound(t))throw Error('請選擇未睡眠且未被束縛的敵人')}});
 });
})();
