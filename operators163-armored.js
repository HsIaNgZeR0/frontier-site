'use strict';
(()=>{
 const X=FrontierOperators163,Q=X.state,L=X.lv,A=X.alive,MUD='char_311_mudrok',KAZ='char_4016_kazema',CHN='char_010_chen';
 const defBonus=(s,a,n)=>X.def(s,a,a,n);
 function mudHit(s,a,t,c,rate){const q=Q(a);if(q.wakeTurn===s.turn&&q.wakeAttack!==s.turn){q.wakeAttack=s.turn;for(const e of[t,...c.enemies.filter(e=>e!==t&&A(e))].slice(0,3))c.damage(e,[1.3,1.5,1.7][L(a)],0,'physical');return}return c.damage(t,rate,0,'physical')}
 X.register(MUD,{
  init(s,a){Q(a).rock=1},healAllowed:(s,a,t,m)=>a.uid===t.uid||m.regeneration===true||m.ignoreHealingRestriction===true,
  validate(s,a,d){if(d.id==='MUD-04'&&Q(a).hitTurn!==s.turn-1)throw Error('上回合受到攻擊後才能使用')},
  incomingAdjustment(s,a,e,c,raw,ad){const q=Q(a);if(q.hibernate===s.turn)return 0;if(raw<=0)return raw;q.hitTurn=s.turn;const action=c.actionId||c.id;if(!q.chargeActions?.includes(action)){q.chargeActions??=[];q.chargeActions.push(action);X.charge(s,a,1)}if(q.rock>0){q.rock--;q.rockTurn=s.turn;X.heal(s,a,a,a.max*[.1,.12,.15][L(a)],ad);X.emit(s,'rockShield163',{source:a.uid,enemy:e.uid,remaining:q.rock});return 0}let n=raw;if(L(a)>=1&&(globalThis.FrontierOperatorsB25?.sarkaz(e)||e.race==='sarkaz'||e.tags?.includes('sarkaz')))n*=1-[0,.1,.15][L(a)];if(q.flatPhysical===s.turn&&c.damageType==='physical'&&X.once(a,'mudFlat',s.turn))n-=35;return Math.max(0,Math.floor(n))},
  afterIncoming(s,a,e,c,r,ad){if(Q(a).healAfterHit===s.turn&&r.absorbed+r.hpLoss>0&&A(a)&&X.once(a,'mud05heal',s.turn))X.heal(s,a,a,a.max*.08,ad)},
  startPlayerTurn(s,a){const q=Q(a);if(s.turn>=3&&s.turn%2===1)q.rock=Math.min([2,2,3][L(a)],q.rock+1);if(q.hibernate===s.turn-1){q.wakeTurn=s.turn;for(const e of X.enemies(s).slice(0,3))X.breakOne(e);defBonus(s,a,[60,80,100][L(a)])}},
  untargetable:(s,a)=>Q(a).hibernate===s.turn
 });
 function kazPay(s,a,ratio){FrontierOperatorDamageV113.spendHP(a,Math.floor(a.hp*ratio));Q(a).paidTurn=s.turn}
 function kazEntry(s,a,t,ad){if(L(a)>=1&&A(t))X.hit(s,a,t,a.atk*[0,1.1,1.4][L(a)],'arts',ad,{operator163:'paper-entry'})}
 X.register(KAZ,{
  validate(s,a){if(Q(a).doll)throw Error('替身期間無法打出自身牌')},
  healAllowed:(s,a,t)=>!Q(t).doll,
  incomingAdjustment(s,a,e,c,raw){const q=Q(a);if(!q.doll&&!q.substituteUsed&&raw-(a.block||0)>=a.hp){q.transform={turn:s.turn,enemy:e.uid};q.substituteUsed=true;return(a.block||0)+Math.max(0,a.hp-1)}return raw},
  afterIncoming(s,a,e,c,r,ad){const q=Q(a);if(q.transform){delete q.transform;q.doll={max:a.max,returnTurn:s.turn+1};a.max=Math.ceil(a.max*[.45,.5,.55][L(a)]);a.hp=a.max;a.block=0;kazEntry(s,a,A(e)?e:X.highest(X.enemies(s)),ad);X.emit(s,'paperSubstitute163',{source:a.uid,hp:a.hp,max:a.max})}},
  afterCard(s,a,d,p,c){const q=Q(a),paper=q.paper;if(!paper||paper.turn!==s.turn||paper.used||!p.attack||!c.facts.hitTargets.length)return;const t=s.enemies.find(e=>e.uid===(paper.prefer||c.command.target)&&A(e));if(!t)return;paper.used=true;X.hit(s,a,t,a.atk*(paper.rate+(paper.boost||0)),'arts',FrontierOperatorDamageV113.create(),{operator163:'paper-follow'});if(q.healPaperTurn===s.turn)c.heal(a,50)},
  endPlayerTurn(s,a){const q=Q(a);if(q.doll&&q.doll.returnTurn<=s.turn){a.max=q.doll.max;a.hp=a.max;delete q.doll;X.emit(s,'paperReturn163',{source:a.uid})}if(q.paper?.turn<=s.turn)delete q.paper},
  leave(s,a){const q=Q(a);if(q.doll){a.max=q.doll.max;delete q.doll}delete q.paper}
 });
 X.register(CHN,{
  afterIncoming(s,a,e,c,r){if(r.absorbed+r.hpLoss<=0)return;const q=Q(a);if(X.once(a,'chen-hurt',s.turn))X.charge(s,a,1);if(q.extraChargeTurn===s.turn&&(q.extraChargeUses||0)<2&&X.once(a,'chen03extra',s.turn)){q.extraChargeUses=(q.extraChargeUses||0)+1;X.charge(s,a,1)}},
  startPlayerTurn(s,a){if(L(a)<1||s.turn%[99,3,2][L(a)]!==0)return;const q=Q(a);q.sent??={};const list=X.allies(s).filter(t=>t!==a&&X.compatibleCharge?.(s,t)&&(q.sent[t.uid]||0)<2);const defs=window.FrontierOperatorGameV113.rules;const missing=t=>{const d=defs[t.operator][t.form||'standard'],need=typeof d.threshold==='function'?d.threshold(s,t):d.threshold;return need-(s.signatureState?.actors[t.uid]?.charge||0)};list.sort((a,b)=>missing(b)-missing(a));if(list[0]){X.charge(s,list[0],1);q.sent[list[0].uid]=(q.sent[list[0].uid]||0)+1}},
  defenseBonus(s,a,e,c){return L(a)===2&&c.damageType==='physical'&&Q(a).defendTurn!==s.turn?(Q(a).defendTurn=s.turn,30):0}
 });
 (window.FrontierOperatorEffectExtensionsV113??=[]).push(({register})=>{
  register('MUD-01','enemy',(s,a,t,c)=>{mudHit(s,a,t,c,[.95,1.05,1.15,Q(a).rockTurn===s.turn-1?1.55:1.3,1.1][c.rank]);if(c.rank===4&&Q(a).rockTurn===s.turn-1&&X.once(a,'mud01Heal',s.turn))c.heal(a,a.max*.05)});
  register('MUD-02','self',(s,a,t,c)=>{defBonus(s,a,[60,80,100,125,90][c.rank]);if(c.rank===3)Q(a).flatPhysical=s.turn;if(c.rank===4){const other=c.allies.find(x=>x.uid===c.command.secondaryTarget&&x!==a);if(other)X.guard(s,a,other)}},{attack:false});
  register('MUD-03','self',(s,a,t,c)=>{c.heal(a,a.max*[.1,.12,.14,.18,.12][c.rank]);const q=Q(a);if(!q.restoreRock&&((c.rank===4&&q.rock<[2,2,3][L(a)])||!q.rock)){q.restoreRock=true;q.rock++}},{attack:false});
  register('MUD-04','enemies',(s,a,t,c)=>{const q=Q(a),wake=q.wakeTurn===s.turn&&q.wakeAttack!==s.turn;if(wake)mudHit(s,a,t,c,0);else for(const e of[t,...c.enemies.filter(e=>e!==t&&A(e))].slice(0,3))c.damage(e,[.95,1.05,1.15,1.3,1.1][c.rank],0,'physical');c.heal(a,a.max*[.05,.06,.07,.08,.07][c.rank]);if(c.rank===4){const e=[t,...c.enemies.filter(e=>e!==t)].find(A);if(e)X.breakOne(e)}});X.caps.set('MUD-04',3);
  register('MUD-05','enemy',(s,a,t,c)=>{mudHit(s,a,t,c,[1.6,1.75,1.9,2.1,1.8][c.rank]);defBonus(s,a,60);if(c.rank===3&&(t.operatorTarget===a.uid||t.target===a.id))X.breakOne(t);if(c.rank===4)Q(a).healAfterHit=s.turn});
  register('KAZ-01','enemy',(s,a,t,c)=>c.damage(t,[1.15,1.3,1.45,1.6,1.35+(Q(a).paper?.turn===s.turn?.15:0)][c.rank],0,'physical'));
  register('KAZ-02','enemy',(s,a,t,c)=>{kazPay(s,a,c.rank===3?.15:c.rank===4?.08:.1);c.damage(t,[1.3,1.45,1.55,1.75,1.5][c.rank],0,'physical');if(c.rank===4&&X.once(a,'kaz02draw',s.turn))c.drawDiscard(1,1)});
  register('KAZ-03','self',(s,a,t,c)=>{c.shield(a,[70,85,100,130+(Q(a).paidTurn===s.turn?25:0),95][c.rank]);if(c.rank===4)Q(a).healPaperTurn=s.turn},{attack:false});
  register('KAZ-04','enemy',(s,a,t,c)=>{const other=c.enemies.find(x=>x!==t&&A(x));c.damage(t,[1.3,1.45,1.6,1.8,1.55+(!other?.15:0)][c.rank],0,'physical');if(other)c.damage(other,[.6,.7,.8,.95,.85][c.rank],0,'arts')});
  register('KAZ-05','enemy',(s,a,t,c)=>{const q=Q(a),paper=q.paper;if(paper&&!paper.used&&paper.turn===s.turn){paper.prefer=t.uid;if(c.rank===3)paper.boost=.2}c.damage(t,[1.85,2,2.15,2.35,2.05][c.rank],0,'physical');if(c.rank===4&&(!paper||paper.used||paper.turn!==s.turn))c.heal(a,a.max*.06)});
  register('CHN-01','enemy',(s,a,t,c)=>{let n=0;for(let i=0;i<2&&A(t);i++)if(c.damage(t,[.6,.68,.75,.85,.7][c.rank],0,'physical')?.damage>0)n++;if(c.rank===4&&n===2&&X.once(a,'chn01break',s.turn))X.breakOne(t)});
  register('CHN-02','enemy',(s,a,t,c)=>{c.damage(t,[.95,1.1,1.2,1.4,1.15][c.rank],0,'physical');if(c.rank===3)X.breakOne(t);if(c.rank===4&&X.once(a,'chn02Control',s.turn))X.control(s,a,t)});
  register('CHN-03','self',(s,a,t,c)=>{c.shield(a,[70,85,100,130,95][c.rank]);if(c.rank===4)Q(a).extraChargeTurn=s.turn},{attack:false});
  register('CHN-04','enemies',(s,a,t,c)=>{for(const e of[t,...c.enemies.filter(e=>e!==t&&A(e))].slice(0,c.rank===4?2:3)){c.damage(e,[.7,.8,.9,1.05,.9][c.rank],0,'physical');if(A(e))c.damage(e,[.7,.8,.9,1,.9][c.rank],0,'arts')}if(c.rank===4)X.breakOne(t)});X.caps.set('CHN-04',[3,3,3,3,2]);
  register('CHN-05','enemy',(s,a,t,c)=>{const rate=[.95,1.05,1.15,1.3,1.05][c.rank];c.damage(t,rate,0,'physical');const next=A(t)?t:c.rank===4?c.enemies.filter(A).sort((a,b)=>a.hp-b.hp||String(a.uid).localeCompare(String(b.uid)))[0]:null;if(next)c.damage(next,rate,0,'physical')});
 });
 (window.FrontierOperatorSignatureExtensionsV113??=[]).push(defs=>{
  defs[MUD]={standard:{id:'signature:'+MUD+':standard',name:'穢壤的血脈',type:'protection',threshold:(s,a)=>[5,5,4][L(a)],cost:2,maxBattle:1,validate(){},execute(s,a){Q(a).hibernate=s.turn;a.attackLockedTurn=s.turn;delete a.guard}}};
  defs[KAZ]={standard:{id:'signature:'+KAZ+':standard',name:'摺紙術・雙影',type:'arts',threshold:3,cost:2,maxBattle:2,onOrdinaryEvent:(s,a,e)=>e.type==='ordinaryCardPlayed'&&e.actor===a.uid?1:0,validate(s,a,c){if(Q(a).doll)throw Error('替身期間無法施放');if(!X.enemies(s).some(e=>e.uid===c.target))throw Error('請選擇敵人')},execute(s,a,c,ad){kazPay(s,a,.25);const t=X.enemies(s).find(e=>e.uid===c.target);Q(a).paper={turn:s.turn,rate:[.6,.75,.9][L(a)],used:false};kazEntry(s,a,t,ad)}}};
  defs[CHN]={standard:{id:'signature:'+CHN+':standard',name:'赤霄・絕影',type:'physical',threshold:(s,a)=>[5,5,4][L(a)],cost:3,maxBattle:1,cardCountChargeEligible:true,onOrdinaryEvent(s,a,e){return e.type==='ordinaryCardPlayed'&&e.actor===a.uid&&e.attack&&e.hitTargets?.length&&X.once(a,'chen-hit',s.turn)?1:0},validate(s,a,c){if(!X.enemies(s).some(e=>e.uid===c.target))throw Error('請選擇敵人')},execute(s,a,c,ad){let t=X.enemies(s).find(e=>e.uid===c.target);for(let i=0;i<10;i++){if(!A(t))t=X.enemies(s).sort((a,b)=>a.hp-b.hp||String(a.uid).localeCompare(String(b.uid)))[0];if(!t)break;const r=X.hit(s,a,t,a.atk*[.45,.5,.55][L(a)],'physical',ad,{operator163:'chen-signature'});if(i===9&&r?.damage>0&&A(t))X.control(s,a,t)}}}};
 });
})();
