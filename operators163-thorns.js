'use strict';
(()=>{
 const X=FrontierOperators163,ID='char_293_thorns',L=X.lv,Q=X.state,alive=X.alive;
 const active=(s,a)=>Q(a).thornsMode===2||Q(a).thornsMode===1&&Q(a).modeUntil>=s.turn;
 const ranged=t=>t.attackType==='ranged'||t.attackRange==='ranged'||t.ranged===true||t.tags?.includes('ranged')||['ranged','caster'].includes(globalThis.FrontierEnemyData?.units?.[t.species||t.sourceId||t.id]?.archetype);X.isRanged=ranged;
 function poison(s,a,t,bonus=0,ad){if(L(a)<1||!alive(t))return;t.thornsCorrosion163??={};const old=t.thornsCorrosion163[a.uid];if(old?.settled===s.turn)return;t.thornsCorrosion163[a.uid]={owner:a.uid,turn:s.turn,until:Math.max(s.turn,old?.until||0),rate:[0,.25,.35][L(a)]+bonus,atk:a.atk,settled:old?.settled??0};if(ad&&s.receipts163?.['beginEnemyPhase:'+s.turn])settle(s,a,t,ad);}
 function settle(s,a,t,ad){const m=t.thornsCorrosion163?.[a.uid];if(!m||m.turn>s.turn||(m.until??m.turn)<s.turn||m.settled===s.turn)return;m.settled=s.turn;const out=X.hit(s,a,t,m.atk*m.rate*(ranged(t)?2:1),'arts',ad,{dot:true,operator163:'corrosion',sourceAction:'corrosion:'+a.uid+':'+t.uid+':'+s.turn});X.emit(s,'corrosion163',{source:a.uid,target:t.uid,damage:out?.damage||0});}
 function hit(s,a,t,c,rate,poisonBonus=0){const q=Q(a),bonus=active(s,a)?q.thornsMode===2?.2:.1:0;const r=c.damage(t,rate+bonus,0,'physical');if(r?.damage>0){q.attackTurn=s.turn;poison(s,a,t,poisonBonus)}return r}
 X.register(ID,{
  cost(s,a,d){return d.id==='THO-02'&&active(s,a)&&Q(a).discountTurn!==s.turn?-1:0},
  afterCard(s,a,d,p,c){if(d.id==='THO-02'&&active(s,a)&&Q(a).discountTurn!==s.turn)Q(a).discountTurn=s.turn},
  beginEnemyPhase(s,a,ad){for(const t of s.enemies)settle(s,a,t,ad)},
  startPlayerTurn(s,a,ad){const q=Q(a);if(L(a)===2&&q.attackTurn!==s.turn-1&&q.counterTurn!==s.turn-1)X.heal(s,a,a,a.max*.08,ad);if(q.thornsMode===1&&q.modeUntil<s.turn){q.thornsMode=0;delete q.modeUntil}for(const t of s.enemies)if((t.thornsCorrosion163?.[a.uid]?.until??t.thornsCorrosion163?.[a.uid]?.turn)<s.turn)delete t.thornsCorrosion163[a.uid]},
  afterIncoming(s,a,e,command,result,ad){const q=Q(a),c=q.counter;if(!alive(a)||!alive(e)||!c||c.turn!==s.turn||command.single!==true||command.special===true||result.absorbed+result.hpLoss<=0)return;if((c.used||0)>=c.cap)return;c.used=(c.used||0)+1;q.counterTurn=s.turn;const r=X.hit(s,a,e,a.atk*c.rate,'physical',ad,{operator163:'thorns-counter'});if(r?.damage>0)poison(s,a,e,0,ad);if(c.shield)globalThis.FrontierEquipmentTuning15?.shield(s,a,a,c.shield)},
  leave(s,a){const q=Q(a);q.thornsMode=0;delete q.modeUntil;delete q.counter}
 });
 (window.FrontierOperatorEffectExtensionsV113??=[]).push(({register})=>{
  register('THO-01','enemy',(s,a,t,c)=>{let n=[1.1,1.25,1.35,1.5,1.25][c.rank];if(c.rank===3&&Q(a).thornsMode===2)n+=.1;const r=hit(s,a,t,c,n);if(c.rank===4&&r?.damage>0&&ranged(t)&&X.once(a,'thorns-ranged-draw',s.turn))c.drawDiscard(1,1)});
  register('THO-02','enemy',(s,a,t,c)=>{const had=!!t.thornsCorrosion163?.[a.uid];hit(s,a,t,c,[.85,.95,1.1,active(s,a)?1.45:1.25,1.1][c.rank]);if(c.rank===4&&had&&X.once(a,'thorns-break',s.turn))X.breakOne(t)});
  register('THO-03','self',(s,a,t,c)=>{const old=Q(a).counter;Q(a).counter={turn:s.turn,rate:[.85,1,1.15,1.4,1.05][c.rank],cap:c.rank===4?2:1,used:old?.turn===s.turn?old.used||0:0,shield:c.rank===3?65:0}},{attack:false});
  register('THO-04','enemy',(s,a,t,c)=>{hit(s,a,t,c,[1.55,1.7,1.85,2,1.75][c.rank],[.1,.15,.2,.3,.15][c.rank]);if(c.rank===4){const other=c.enemies.find(e=>e!==t&&ranged(e)&&alive(e));if(other)poison(s,a,other)}});
  register('THO-05','enemy',(s,a,t,c)=>{hit(s,a,t,c,[1.75,1.9,2.1,2.25,1.95][c.rank]);if(Q(a).thornsMode===2){const uid=c.command.secondaryTarget||c.command.targets?.find(u=>u!==t.uid),other=c.enemies.find(e=>e.uid===uid&&e!==t&&alive(e))||X.highest(c.enemies.filter(e=>e!==t&&alive(e)));if(other){const r=c.damage(other,[.55,.65,.75,.9,.85][c.rank],0,'physical');if(c.rank===4&&r?.damage>0&&ranged(other))poison(s,a,other)}}});
 });
 X.caps.set('THO-05',(stage,a)=>Q(a||{}).thornsMode===2?2:1);
 (window.FrontierOperatorSignatureExtensionsV113??=[]).push(defs=>{defs[ID]={standard:{id:'signature:'+ID+':standard',name:'至高之術',type:'physical',threshold:3,cost:1,maxBattle:2,cardCountChargeEligible:true,
  onOrdinaryEvent(s,a,e){if(e.type!=='ordinaryCardPlayed'||e.actor!==a.uid||!e.attack||!(e.hitTargets?.length))return 0;return active(s,a)?0:1},
  validate(s,a){if(active(s,a))throw Error('至高之術第一階段結束後才可再次啟用');if(Q(a).castTurn===s.turn)throw Error('同回合不可再次啟用')},
  execute(s,a){const q=Q(a);q.thornsMode=(q.thornsCasts||0)+1;q.thornsCasts=q.thornsMode;q.castTurn=s.turn;if(q.thornsMode===1)q.modeUntil=s.turn+1;else delete q.modeUntil}
 }}});
})();
(window.FrontierSupportExtensions163??=[]).push(({skills,pseudo})=>{
 skills.char_293_thorns={name:'劍術研習',type:'P',text:e=>'第4回合起，每輪首張近衛專屬攻擊牌首次命中時，追加'+[30,40,50][e]+'%支援ATK法術傷害。',afterPlay163(s,m,ctx,hits){if(s.turn<4||!ctx.attack||ctx.profession!=='近衛'||!hits.some(h=>h.damage>0||h.hpLoss>0))return false;s.support163??={};if(s.support163[m.id]===s.turn)return false;const t=s.enemies.find(e=>e.uid===hits[0].target&&e.hp>0);if(!t)return false;s.support163[m.id]=s.turn;FrontierOperatorDamageV113.create().damage(s,pseudo(m),t,m.atk*[.3,.4,.5][m.e],'arts',{sourceKind:'support',chargeEligible:false});return true}};
});
