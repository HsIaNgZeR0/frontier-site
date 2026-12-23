'use strict';
(()=>{
 const X=FrontierOperators163,Q=X.state,L=X.lv,A=X.alive,ID='char_1012_skadi2';
 function covered(s,a){const q=Q(a),main=s.team.find(t=>t.uid===q.cover&&A(t)&&t!==a)||X.lowest(X.allies(s).filter(t=>t!==a));if(main)q.cover=main.uid;const sea=q.seaborn?.until>=s.turn?s.team.find(t=>t.uid===q.seaborn.target&&A(t)&&t!==a):null;return [...new Set([main,sea].filter(Boolean))]}
 function inspire(s,a){const q=Q(a);let pct=0,def=0;if(q.inspire?.until>=s.turn)pct=def=q.inspire.rate;if(q.permanent){pct=Math.max(pct,q.permanent.inspire);def=Math.max(def,q.permanent.inspire)}if(q.tide?.until>=s.turn)pct=Math.max(pct,[.35,.4,.45][L(a)]);return{atk:a.atk*pct,def:a.def*def}}
 X.refreshAuras=s=>{
  for(const t of s.team){const p=t.inspire163;if(p){t.atk-=p.atk;t.def-=p.def;delete t.inspire163}const q=t.o163;if(q?.bardOwnDelta){t.atk-=q.bardOwnDelta;q.bardOwnDelta=0}}
  for(const a of X.allies(s).filter(a=>a.operator===ID)){const q=Q(a);if(L(a)===2&&q.seaborn?.until>=s.turn){const hunters=['operator_v31_skadi','operator_v31_specter','char_263_skadi','char_143_ghost'];q.bardOwnDelta=Math.floor(a.atk*(X.allies(s).some(t=>t!==a&&hunters.includes(t.operator))?.15:.1));a.atk+=q.bardOwnDelta}}
  const requested=new Map(s.team.filter(t=>t.supportInspire163?.turn>=s.turn).map(t=>[t.uid,{atk:t.supportInspire163.atk,def:0}]));for(const a of X.allies(s).filter(a=>a.operator===ID)){const b=inspire(s,a);for(const t of covered(s,a)){const old=requested.get(t.uid)||{atk:0,def:0};old.atk=Math.max(old.atk,Math.floor(b.atk));old.def=Math.max(old.def,Math.floor(b.def));requested.set(t.uid,old)}}
  for(const t of s.team){const d=requested.get(t.uid);if(d&&(d.atk||d.def)){t.inspire163=d;t.atk+=d.atk;t.def+=d.def}}
 };
 X.shareDamage=(s,t,enemy,c,raw)=>{if(c.single!==true)return raw;let remaining=Math.max(0,raw-(t.block||0));for(const a of X.allies(s).filter(a=>a.operator===ID&&a!==t)){const q=Q(a),share=q.share;if(!share||share.turn!==s.turn||share.targets.includes(t.uid)||!covered(s,a).includes(t)||q.shared>=share.cap)continue;share.targets.push(t.uid);const n=Math.min(Math.floor(remaining*share.ratio),share.cap-(q.shared||0),a.hp);if(n>0){a.hp-=n;q.shared=(q.shared||0)+n;raw-=n;remaining-=n;X.emit(s,'bardShare163',{source:a.uid,target:t.uid,enemy:enemy.uid,hpLoss:n})}}return raw};
 X.register(ID,{
  init(s,a){const t=X.lowest(X.allies(s).filter(t=>t!==a));Q(a).cover=t?.uid;if(L(a)>=1&&t)Q(a).seaborn={target:t.uid,until:1}},
  validate(s,a,d){if(d.id==='SKH-05'&&Q(a).permanentUsed)throw Error('「同葬無光之願」每場限用 1 次')},
  startPlayerTurn(s,a,ad){const q=Q(a);if(q.permanentStart===s.turn)q.permanent=q.permanentPending;X.refreshAuras(s);if(q.tide?.until>=s.turn)return;const targets=covered(s,a);for(const t of targets){let rate=q.permanent?.heal||.2;if(q.nextRegen?.target===t.uid){rate+=.2;delete q.nextRegen}X.heal(s,a,t,a.atk*rate,ad,{regeneration:true,ignoreHealingRestriction:true})}if(q.permanent?.extra){const other=X.lowest(X.allies(s).filter(t=>t!==a&&!targets.includes(t)));if(other)X.heal(s,a,other,a.atk*.2,ad,{regeneration:true,ignoreHealingRestriction:true})}},
  endPlayerTurn(s,a,ad){const q=Q(a),tide=q.tide;if(tide?.until>=s.turn){FrontierOperatorDamageV113.spendHP(a,Math.floor(a.max*.08));if(!A(a))return;for(const target of[tide.main,...(q.seaborn?.until>=s.turn?[q.seaborn.tideTarget]:[])]){const t=s.enemies.find(t=>t.uid===target&&A(t)&&!t.sleep163&&t.targetable!==false);if(t)X.hit(s,a,t,a.atk*[.55,.65,.75][L(a)],'true',ad,{operator163:'tide'})}}},
  leave(s,a){delete Q(a).seaborn;delete Q(a).tide;delete Q(a).inspire;delete Q(a).permanent}
 });
 (window.FrontierOperatorEffectExtensionsV113??=[]).push(({register})=>{
  register('SKH-01','otherAlly',(s,a,t,c)=>{Q(a).cover=t.uid;c.heal(t,a.atk*[.8,.9,1,1.2,.95][c.rank],true);if(c.rank===3)Q(a).nextRegen={target:t.uid};if(c.rank===4){const other=covered(s,a).find(x=>x!==t);if(other)c.heal(other,a.atk*.6)}X.refreshAuras(s)},{attack:false});
  register('SKH-02','self',(s,a,t,c)=>{const q=Q(a);q.shared=0;q.share={turn:s.turn,ratio:[.2,.25,.3,.4,.25][c.rank],cap:Math.floor(a.max*(c.rank===3?.35:.25)),targets:[]};if(c.rank===4)for(const t of covered(s,a))c.heal(t,a.atk*.5)},{attack:false});
  register('SKH-03','self',(s,a,t,c)=>{Q(a).inspire={until:s.turn+1,rate:[.15,.2,.25,.3,.25][c.rank]};X.refreshAuras(s);if(c.rank===4){const t=X.lowest(covered(s,a).filter(t=>t.hp<t.max));if(t)c.heal(t,a.atk*.6)}},{attack:false});
  register('SKH-04','otherAlly',(s,a,t,c)=>{const q=Q(a),old=q.seaborn?.until>=s.turn?q.seaborn.tideTarget||null:null,on=q.tide?.until>=s.turn,foes=X.enemies(s),pick=foes.find(e=>e.uid===c.command.secondaryTarget)||foes.find(e=>e.uid===q.tide?.main)||X.highest(foes);q.seaborn={target:t.uid,until:s.turn+(c.rank===3?1:0),tideTarget:c.rank===4&&on?pick?.uid||null:old};c.heal(t,a.atk*[.65,.8,.95,1.05,.8][c.rank],true);X.refreshAuras(s)},{attack:false});
  register('SKH-05','self',(s,a,t,c)=>{const q=Q(a);q.permanentUsed=true;q.permanentStart=s.turn+1;q.permanentPending={inspire:[.15,.2,.25,.3,.25][c.rank],heal:[.25,.3,.35,.4,.35][c.rank],extra:c.rank===4}},{attack:false});
 });
 (window.FrontierOperatorSignatureExtensionsV113??=[]).push(defs=>{defs[ID]={standard:{id:'signature:'+ID+':standard',name:'潮湧，潮枯',type:'true',threshold:4,cost:2,maxBattle:1,onOrdinaryEvent:(s,a,e)=>e.type==='ordinaryCardPlayed'&&e.actor===a.uid?1:0,validate(s,a,c){if(!X.enemies(s).some(e=>e.uid===c.target))throw Error('請選擇敵人')},execute(s,a,c){Q(a).tide={until:s.turn+1,main:c.target};if(Q(a).seaborn)Q(a).seaborn.tideTarget=c.secondaryTarget||c.target;X.refreshAuras(s)}}}});
})();
