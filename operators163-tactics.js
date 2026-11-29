'use strict';
(()=>{
 const X=FrontierOperators163,Q=X.state,L=X.lv,A=X.alive,ELY='char_401_elysm',SHA='char_254_vodfox';
 function reveal(s,a,t,until){t.revealed163={owner:a.uid,until:Math.max(until,t.revealed163?.until??until)};if(t.stealth===true&&!t.invulnerable&&!t.phaseLocked){t.revealedStealth163=t.targetable===false||!!t.revealedStealth163;t.targetable=true}}
 function points(t,n){for(let i=0;i<n;i++)X.breakOne(t)}
 X.register(ELY,{
  otherCost(s,a,other,d){const q=Q(a);if(other.profession!=='狙擊'||d.cost<2||FrontierTacticsData.cards[d.id]?.kind!=='attack')return 0;if(L(a)>=1&&(q.discountUses||0)<[0,1,2][L(a)]&&q.discountTurn!==s.turn||q.extraDiscount===s.turn&&q.extraDiscountUsed!==s.turn)return-1;return 0},
  observeCard(s,a,other,d,p,c){const q=Q(a);if(p.attack&&other.profession==='狙擊'&&d.cost>=2){if(L(a)>=1&&(q.discountUses||0)<[0,1,2][L(a)]&&q.discountTurn!==s.turn){q.discountUses=(q.discountUses||0)+1;q.discountTurn=s.turn}if(q.extraDiscount===s.turn)q.extraDiscountUsed=s.turn}
   if(!p.attack||!c.facts.hitTargets.length)return;for(const id of c.facts.hitTargets){const t=s.enemies.find(e=>e.uid===id&&A(e));if(!t)continue;const lane=t.elyLane163;if(lane?.owner===a.uid&&lane.until>=s.turn&&lane.remaining>0&&other.profession==='狙擊'){lane.remaining--;X.hit(s,other,t,other.atk*lane.rate,'physical',FrontierOperatorDamageV113.create(),{operator163:'ely-follow'});continue}if(q.listenUntil>=s.turn&&L(a)>=1&&!q.listenFollow&&other.profession==='狙擊'&&t.revealed163?.owner===a.uid){q.listenFollow=true;X.hit(s,other,t,other.atk*[0,.35,.5][L(a)],'physical',FrontierOperatorDamageV113.create(),{operator163:'ely-talent'})}if(t.elyPhysical163?.owner===a.uid&&other!==a&&c.facts.damageTypes.includes('physical')){delete t.elyPhysical163;X.hit(s,a,t,a.atk*.6,'physical',FrontierOperatorDamageV113.create(),{operator163:'ely-physical'})}}
  },
  startPlayerTurn(s,a){const q=Q(a);if(q.ap?.turn===s.turn){s.energy=Math.min(10,s.energy+q.ap.amount);delete q.ap}},
  validate(s,a,d,p){if(p.attack&&Q(a).listenUntil>=s.turn)throw Error('聆聽期間不能攻擊')}
 });
 const endReveal163=X.endEnemyPhase;X.endEnemyPhase=(s,ad)=>{s=endReveal163(s,ad);for(const e of s.enemies){if(e.monSuppress163?.until<=s.turn){if(e.monSuppress163.amount==null&&e.nextSingleDamageReduction<=(e.boss?.15:.25))delete e.nextSingleDamageReduction;delete e.monSuppress163}}for(const e of s.enemies)if(e.revealed163?.until<=s.turn){if(e.revealedStealth163&&e.stealth===true)e.targetable=false;delete e.revealed163;delete e.revealedStealth163}return s};
 X.afterAnyIncoming=(s,t,e,c,r,ad)=>{const m=e.shaNeedle163;if(m?.turn===s.turn&&c.special!==true){delete e.shaNeedle163;const a=s.team.find(a=>a.uid===m.owner);if(A(a)&&A(e))X.hit(s,a,e,m.atk*.65,'arts',ad,{operator163:'sha-needle'})}};
 X.enemyRaw=(s,e,raw)=>{const m=e.supportAtk163;if(m?.until>=s.turn&&!m.used&&!e.fixedDamage&&!e.action?.fixedDamage){m.used=true;return raw*(1-m.percent)}return raw};
 X.vulnerability=(s,a,t,type)=>{if(type==='true'||t.hp/t.max>=.4)return 0;return Math.max(0,...X.allies(s).filter(a=>a.operator===SHA).map(a=>[.08,.12,.16][L(a)]+(Q(a).extraFragile||0)))};
 X.register(SHA,{
  afterCard(s,a,d,p,c){if(p.attack&&c.facts.hpDamage>0){}},
  leave(s,a){Q(a).dollUntil=0;for(const t of s.enemies)for(const stat of Object.keys(t.debuffs163||{})){const q=t.debuffs163[stat];for(const [key,m]of Object.entries(q.sources))if(m.owner===a.uid)delete q.sources[key];const base=t[stat]+q.applied;q.applied=Math.floor(base*Math.max(0,...Object.values(q.sources).map(m=>m.percent)));t[stat]=base-q.applied}},
 });
 function shaHit(s,a,t,c,rate){return c.damage(t,rate*(1+(Q(a).artsBonus||0)),0,'arts')}
 (window.FrontierOperatorEffectExtensionsV113??=[]).push(({register})=>{
  register('ELY-01','enemy',(s,a,t,c)=>{const r=c.damage(t,[1,1.15,1.25,1.45,1.15][c.rank],0,'physical');if(c.rank===3&&t.revealed163?.owner===a.uid)X.breakOne(t);if(c.rank===4&&r?.damage>0&&X.once(a,'elyDraw',s.turn))c.drawDiscard(1,1)});
  register('ELY-02','self',(s,a,t,c)=>{const q=Q(a),cap=[1,1,2,1,2][c.rank];if((q.apUses||0)>=cap)throw Error('本場支援號令次數已用完');q.apUses=(q.apUses||0)+1;q.ap={turn:s.turn+1,amount:(q.ap?.turn===s.turn+1?q.ap.amount:0)+(c.rank===3?3:2)};if(c.rank===4)q.extraDiscount=s.turn+1},{attack:false});
  register('ELY-03','enemy',(s,a,t,c)=>{for(const e of[t,...(c.rank===4?c.enemies.filter(e=>e!==t&&A(e)).slice(0,1):[])]){reveal(s,a,e,s.turn+(c.rank===3?1:0));points(e,[1,1,2,2,1][c.rank])}},{attack:false,allowStealth:true});
  register('ELY-04','enemy',(s,a,t,c)=>{X.reduce(s,a,t,'def',[.15,.2,.25,.3,.2][c.rank],s.turn+(c.rank===3&&t.revealed163?.owner===a.uid?1:0),'ely-defense');if(c.rank===4)t.elyPhysical163={owner:a.uid}},{attack:false});
  register('ELY-05','enemy',(s,a,t,c)=>{const es=[t,...(c.rank===4?c.enemies.filter(e=>e!==t&&A(e)).slice(0,1):[])];for(const e of es){reveal(s,a,e,s.turn);e.elyLane163={owner:a.uid,until:s.turn,rate:[.8,1,1.15,1.35,1][c.rank],remaining:c.rank===4?1:2}}},{attack:false});
  register('SHA-01','enemy',(s,a,t,c)=>{const low=t.hp/t.max<.4;shaHit(s,a,t,c,[.95,1.1,1.2,low?1.55:1.35,1.1][c.rank]);if(c.rank===4&&low)X.breakOne(t)},{damageType:'arts'});
  register('SHA-02','enemy',(s,a,t,c)=>{shaHit(s,a,t,c,[.7,.8,.9,1,.85][c.rank]);if(!Q(a).artsArmed){Q(a).artsArmed=true;Q(a).artsBonus=[.1,.15,.2,.25,.15][c.rank];if(c.rank===4)Q(a).extraFragile=.05}},{damageType:'arts'});
  register('SHA-03','enemy',(s,a,t,c)=>{X.reduce(s,a,t,'atk',[.1,.15,.2,.25,.15][c.rank]);if(c.rank===4)t.shaNeedle163={owner:a.uid,turn:s.turn,atk:a.atk}},{attack:false});
  register('SHA-04','enemy',(s,a,t,c)=>{for(const e of[t,...(c.rank===4?c.enemies.filter(e=>e!==t&&A(e)).slice(0,1):[])])X.reduce(s,a,e,'def',[.15,.2,.25,.3,.18][c.rank],s.turn+(c.rank===3&&t.hp/t.max<.4?1:0),'sha-defense')},{attack:false});
  register('SHA-05','enemies',(s,a,t,c)=>{for(const e of[t,...c.enemies.filter(e=>e!==t&&A(e))].slice(0,2)){const low=e.hp/e.max<.4;shaHit(s,a,e,c,[.8,.95,1.05,1.2,.95][c.rank]);if(c.rank===3&&low)X.breakOne(e);if(c.rank===4&&Q(a).dollTargets?.includes(e.uid)&&Q(a).dollUntil>=s.turn)e.nextOrdinaryDamageReduction=Math.max(e.nextOrdinaryDamageReduction||0,e.boss?.08:.15)}},{damageType:'arts'});X.caps.set('SHA-05',2);
 });
 (window.FrontierOperatorSignatureExtensionsV113??=[]).push(defs=>{
  defs[ELY]={standard:{id:'signature:'+ELY+':standard',name:'聆聽',type:'support',threshold:(s,a)=>[4,4,3][L(a)],cost:2,maxBattle:1,onOrdinaryEvent:(s,a,e)=>e.type==='ordinaryCardPlayed'&&e.actor===a.uid?1:0,validate(s,a,c){if(!X.enemies(s).some(e=>e.uid===c.target))throw Error('選擇合法敵人')},execute(s,a,c){const q=Q(a),t=X.enemies(s).find(e=>e.uid===c.target),other=X.enemies(s).find(e=>e!==t&&e.uid===c.secondaryTarget);for(const e of[t,...(L(a)>=1&&other?[other]:[])]){reveal(s,a,e,s.turn+1);X.reduce(s,a,e,'def',[.2,.25,.3][L(a)],s.turn+1,'ely-defense');X.breakOne(e)}q.listenUntil=s.turn+1;q.listenFollow=false;q.ap={turn:s.turn+1,amount:(q.ap?.turn===s.turn+1?q.ap.amount:0)+1}}}};
  defs[SHA]={standard:{id:'signature:'+SHA+':standard',name:'詛咒娃娃',type:'support',threshold:(s,a)=>[4,4,3][L(a)],cost:2,maxBattle:2,onOrdinaryEvent:(s,a,e)=>Q(a).dollUntil>=s.turn?0:e.type==='ordinaryCardPlayed'&&e.actor===a.uid?1:0,validate(s,a,c){if(Q(a).dollUntil>=s.turn)throw Error('娃娃尚未退場');if(!X.enemies(s).some(e=>e.uid===c.target))throw Error('選擇合法敵人')},execute(s,a,c){const q=Q(a),t=X.enemies(s).find(e=>e.uid===c.target),other=X.enemies(s).find(e=>e.uid===c.secondaryTarget&&e!==t);q.dollTargets=[t,...(L(a)>=1&&other?[other]:[])].map(t=>t.uid);q.dollUntil=s.turn+1;for(const e of s.enemies.filter(e=>q.dollTargets.includes(e.uid))){X.reduce(s,a,e,'atk',[.25,.3,.35][L(a)]*(e.boss?.5:1),s.turn+1,'curse-doll');X.reduce(s,a,e,'def',[.25,.3,.35][L(a)],s.turn+1,'curse-doll')}}}};
 });
})();
