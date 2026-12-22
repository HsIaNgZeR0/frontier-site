'use strict';
(()=>{
 const X=FrontierOperators163,Q=X.state,L=X.lv,A=X.alive,BKN='char_476_blkngt',DEE='char_110_deepcl';
 const beast=a=>A(Q(a).beast)?Q(a).beast:null;
 function deploy(s,a){Q(a).beast=X.pet(s,a,'slumberfoot',[{hp:300,atk:85,def:30},{hp:400,atk:110,def:40},{hp:500,atk:135,def:50}][L(a)],X.enemies(s)[0]?.uid);delete Q(a).revive}
 X.register(BKN,{
  init:deploy,revive(s,a){Q(a).revive=s.turn+2},
  validate(s,a,d,p,c){if(['BKN-04','BKN-05'].includes(d.id)&&!beast(a))throw Error('眠獸尚未回歸');if(d.id==='BKN-02'&&!beast(a)&&c.stage!=='M3B')throw Error('眠獸尚未回歸')},
  intercept(s,a,t,e){const p=beast(a);return p&&p.target===e.uid?X.petIntercept(s,a,p,t,e):null},
  petHit(s,a,p){if(p.hp<=0){Q(a).revive=s.turn+2;delete Q(a).sleepStrike}},
  endPlayerTurn(s,a,ad){const p=beast(a),q=Q(a);if(!p||p.lastAuto===s.turn)return;p.lastAuto=s.turn;
   if(q.sleepStrike?.turn===s.turn){for(const id of q.sleepStrike.targets){const t=s.enemies.find(e=>e.uid===id&&A(e)&&e.targetable!==false);if(t)X.petDamage(s,a,p,t,[.95,1.15,1.3][L(a)]*(t.sleep163?1.2:1),'arts',ad,{allowSleep:true})}}
   else {const t=s.enemies.find(x=>x.uid===p.target&&A(x)&&x.targetable!==false&&!x.sleep163);if(t)X.petDamage(s,a,p,t,.45+[0,.15,.25][L(a)]+(q.autoBoostTurn===s.turn?.2:0),'physical',ad)}
  },
  endEnemyPhase(s,a){const q=Q(a),p=beast(a);if(p&&q.healLater?.turn===s.turn)X.petHeal(s,a,p,p.max*q.healLater.rate)},
  startPlayerTurn(s,a){const q=Q(a);if(q.revive<=s.turn&&!beast(a))deploy(s,a);if(q.nextAP===s.turn){s.energy=Math.min(10,s.energy+1);delete q.nextAP}},
  leave(s,a){if(Q(a).beast)Q(a).beast.hp=0;delete Q(a).revive}
 });
 function tentacles(a){return(Q(a).tentacles||[]).filter(A)}
 function newTentacle(s,a,t,hp=1){const q=Q(a);const p=X.pet(s,a,'tentacle',[{hp:300,atk:80,def:35},{hp:390,atk:100,def:45},{hp:480,atk:120,def:55}][L(a)],null);p.guard=t.uid;p.hp=Math.ceil(p.max*hp);(q.tentacles??=[]).push(p);q.stock--;return p}
 function selectedPet(a,c){return tentacles(a).find(p=>p.uid===c.command.companionTarget)||tentacles(a)[0]}
 X.evade163=(s,a,e,c,raw)=>{const d=a.evade163;if(!d||d.turn!==s.turn||d.used||c.single!==true||c.special===true||c.damageType!=='physical'||c.evadable===false)return raw;d.used=true;if(X.seed(s,a,c.actionId||c.id)<d.chance)return 0;return Math.floor(raw*(1-(d.fallback||0)))};
 X.register(DEE,{
  init(s,a){Q(a).stock=[2,3,4][L(a)];Q(a).tentacles=[];newTentacle(s,a,a)},
  validate(s,a,d,p,c){const q=Q(a);if(d.id==='DEE-02'&&(tentacles(a).length>=[1,2,2][L(a)]||q.stock<=0)&&!(c.stage==='M3B'&&tentacles(a).length))throw Error('觸手已用完或已達同時在場上限');if(d.id==='DEE-03'&&!tentacles(a).length)throw Error('場上沒有觸手')},
  intercept(s,a,t,e){for(const p of tentacles(a).sort((a,b)=>a.created-b.created))if(p.guard===t.uid){const chosen=X.petIntercept(s,a,p,t,e);if(chosen)return chosen}return null},
  petHit(s,a,p,e,c,r){if(L(a)===2&&r.hpLoss>0&&!p.hurtBoostUsed){p.hurtBoostUsed=true;p.hurtBoost=true}},
  endPlayerTurn(s,a,ad){for(const p of tentacles(a)){const t=s.enemies.find(e=>e.uid===p.lastSource&&A(e)&&!e.sleep163);if(t){X.petDamage(s,a,p,t,.35+(p.hurtBoost?.1:0),'physical',ad);p.hurtBoost=false}}},
  leave(s,a){for(const p of tentacles(a))p.hp=0}
 });
 (window.FrontierOperatorEffectExtensionsV113??=[]).push(({register})=>{
  register('BKN-01','enemy',(s,a,t,c)=>{c.damage(t,[.9,1.05,1.2,1.4,1.1][c.rank],0,'physical');const p=beast(a);if(p){p.target=t.uid;if(c.rank===4)X.petHeal(s,a,p,p.max*.1)}if(c.rank===3)Q(a).autoBoostTurn=s.turn});
  register('BKN-02','self',(s,a,t,c)=>{const p=beast(a),q=Q(a);if(p){q.healLater={turn:s.turn,rate:[.15,.2,.25,.3,.2][c.rank]};if(!q.apRestUsed){q.apRestUsed=true;q.nextAP=s.turn+1;if(c.rank===3)c.shield(a,40,false)}}else if(c.rank===4&&!q.returnUsed){q.returnUsed=true;q.revive=s.turn+1}else throw Error('眠獸尚未回歸')},{attack:false});
  register('BKN-03','enemy',(s,a,t,c)=>{const p=beast(a);const r=c.damage(t,[1.05,1.15,1.3,t.uid===p?.target?1.6:1.45,1.2][c.rank],0,'physical');if(c.rank===4&&r?.damage>0&&t.uid!==p?.target&&X.once(a,'bknDraw',s.turn))c.drawDiscard(1,1)});
  register('BKN-04','enemy',(s,a,t,c)=>{const p=beast(a);X.petDamage(s,a,p,t,[1.1,1.25,1.4,1.65+(t.uid===p.target?.2:0),1.35][c.rank],'physical',FrontierOperatorDamageV113.create());if(c.rank===4&&A(t))X.petHeal(s,a,p,p.max*.15)});
  register('BKN-05','enemy',(s,a,t,c)=>{const p=beast(a);p.target=t.uid;const other=c.enemies.find(e=>e!==t&&A(e)&&e.sleep163);let count=0;for(const e of[t,other].filter(Boolean))if(X.petDamage(s,a,p,e,[1.2,1.35,1.5,e.sleep163?1.9:1.7,1.45][c.rank],'arts',FrontierOperatorDamageV113.create(),{allowSleep:true})?.damage>0)count++;if(c.rank===4&&count===2&&X.once(a,'bkn05Draw',s.turn))c.draw(1)},{damageType:'arts',allowSleep:true});
  register('DEE-01','enemy',(s,a,t,c)=>{const previous=tentacles(a).some(p=>p.lastTarget===t.uid);c.damage(t,[.95,1.05,1.2,previous?1.55:1.35,1.15][c.rank],0,'arts');if(c.rank===4){const p=selectedPet(a,c);if(p)X.petHeal(s,a,p,p.max*.1)}},{damageType:'arts'});
  register('DEE-02','ally',(s,a,t,c)=>{const q=Q(a),cap=[1,2,2][L(a)];if(c.rank===4&&tentacles(a).length>=cap){selectedPet(a,c).guard=t.uid;return}const p=newTentacle(s,a,t,[.7,.85,1,1,.85][c.rank]);if(c.rank===3)X.def(s,a,p,35)},{attack:false});
  register('DEE-03','self',(s,a,t,c)=>{const p=selectedPet(a,c);X.petHeal(s,a,p,p.max*[.15,.2,.25,.35,.2][c.rank]);X.def(s,a,p,[25,30,35,45,35][c.rank]);if(c.rank===4){const other=c.allies.find(x=>x.uid===c.command.secondaryTarget);if(other)p.guard=other.uid}},{attack:false});
  register('DEE-04','enemy',(s,a,t,c)=>{c.damage(t,[1.5,1.65,1.8,2,1.7][c.rank],0,'arts');for(const p of tentacles(a))X.petHeal(s,a,p,p.max*[.1,.12,.15,.2,.12][c.rank]);if(c.rank===4){const p=selectedPet(a,c);if(p)p.nextPetReduction163=.2}},{damageType:'arts'});
  register('DEE-05','ally',(s,a,t,c)=>{const other=c.allies.find(a=>a.uid===c.command.secondaryTarget&&a!==t);if(!other)throw Error('請選擇兩名不同幹員');for(const a of[t,other])a.evade163={turn:s.turn,chance:[.2,.25,.3,.4,.25][c.rank],fallback:c.rank===4?.15:0,used:false}},{attack:false});X.secondaries.set('DEE-05',{distinctPrimary:true});
 });
 (window.FrontierOperatorSignatureExtensionsV113??=[]).push(defs=>{
  const charge=(s,a,e)=>e.type==='ordinaryCardPlayed'&&e.actor===a.uid?1:0;
  defs[BKN]={standard:{id:'signature:'+BKN+':standard',name:'安眠',type:'arts',threshold:3,cost:2,maxBattle:2,onOrdinaryEvent:charge,validate(s,a,c){if(!beast(a))throw Error('眠獸尚未回歸');if(!X.enemies(s).some(t=>t.uid===c.target))throw Error('請選擇未睡眠的敵人')},execute(s,a,c){const p=beast(a),t=X.enemies(s).find(e=>e.uid===c.target),other=s.enemies.find(e=>e.uid===c.secondaryTarget&&e!==t&&A(e)&&e.targetable!==false);p.target=t.uid;const targets=[t,other].filter(Boolean);Q(a).sleepStrike={turn:s.turn,targets:targets.map(t=>t.uid)};for(const e of targets)if(!e.sleep163)X.sleep(s,a,e);Q(a).nextAP=s.turn+1}}};
  defs[DEE]={standard:{id:'signature:'+DEE+':standard',name:'光影之觸',type:'support',threshold:4,cost:1,maxBattle:2,onOrdinaryEvent:charge,validate(s,a,c){if(!X.allies(s).some(t=>t.uid===c.target))throw Error('請選擇隊友')},execute(s,a,c){const t=X.allies(s).find(x=>x.uid===c.target);t.evade163={turn:s.turn,chance:[.3,.4,.5][L(a)],used:false};for(const p of tentacles(a).filter(p=>!c.companions||c.companions.includes(p.uid)).slice(0,2)){p.evade163={turn:s.turn,chance:[.3,.4,.5][L(a)],used:false};X.def(s,a,p,35)}}}};
 });
})();
