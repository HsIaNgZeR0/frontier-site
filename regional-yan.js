'use strict';
/* 大炎地區戰鬥機制（claude57）。包裝 FrontierRegional75 的各個掛點，不改動既有 12 地區。
   首領：歲相（一結局）、「睚」（二結局）、「祟」（三結局）、歲（四結局）。
   敵人：山海眾散兵、皮書生、山海眾窺魅人、小八界。回合卡牌改編，數值為本作平衡。 */
globalThis.FrontierYan=(()=>{
 const X=globalThis.FrontierRegional75;if(!X)return null;
 const KINDS={enemy_1526_sfsui:'suixiang',enemy_1538_ymmons:'ya',enemy_1550_dhnzzh:'chong',frontier75_yan_fourth:'sui'};
 const PART_NAMES={left:'歲・左爪',right:'歲・右爪',tail:'歲・尾'},PART_SPECIES={left:'enemy_1583_suizzh',right:'enemy_1584_suiyzh',tail:'enemy_1585_suiwei'};
 const PILLARS=['鎮歲柱・首','鎮歲柱・爪','鎮歲柱・尾'];
 const units=()=>globalThis.FrontierEnemyData?.units||{};
 const living=e=>e&&e.hp>0&&!e.exited;
 const mine=s=>s?.region75&&['suixiang','ya','chong','sui'].includes(s.region75.kind)?s.region75:null;
 const bossOf=s=>s.enemies.find(e=>e.uid===s.region75?.bossUid);
 const isBoss=(s,e)=>!!e&&e.uid===s.region75?.bossUid;
 const team=s=>(s.team||[]).filter(a=>living(a)&&!a.friendly75);
 const newUid=s=>{let n=(s.serial75||0)+1;while(s.enemies?.some(e=>e.uid==='e'+(9000+n)))n++;s.serial75=n;return 'e'+(9000+n);};
 const hurtOne=(s,a,raw,type='arts')=>{const D=globalThis.FrontierOperatorDamageV113?.create();if(!D||!living(a))return;D.takeDamage(s,a,D.calculate(a,Math.max(1,Math.floor(raw)),type).damage,{sourceKind:'region75'},type);};
 const hurtAll=(s,raw,type='arts')=>{for(const a of team(s))hurtOne(s,a,raw,type);};
 const initMob=e=>{const d=units()[e.species]?.frontier75;if(d&&d.role!=='boss'&&!e.mob75)e.mob75={kind:d.type,round:0};};
 function push(s,e){Object.assign(e,{icon:e.icon||'◇',block:e.block||0,poison:e.poison||0,vuln:e.vuln||0,captureTries:0});initMob(e);s.enemies.push(e);return e;}
 function summon(s,boss,count,cap=3){const m=s.region75,d=globalThis.FrontierRegionDesign75?.regions?.yan;if(!d||!boss)return;const room=cap-s.enemies.filter(e=>e.summoned75&&!e.yan75&&living(e)).length;for(let i=0;i<Math.min(count,room);i++){if(s.enemies.filter(living).length>=6)return;const row=d.mobs[[0,2,1,3][(m.wave||0)%4]],def=units()[row.id],elite=row.role==='elite',hp=Math.max(100,Math.floor(boss.max*(elite?.10:.065))),uid=newUid(s),tier=boss.mechanicTier||0;m.wave=(m.wave||0)+1;push(s,{id:uid,uid,species:row.id,name:def.name,regionRoster:'yan',regionalTrait:'arts',summoned75:true,boss:false,elite,regionBoss:false,hp,max:hp,atk:Math.max(30,Math.floor(boss.baseAtk75*(elite?.5:.35))),def:elite?30+tier*10:0,res:elite?15:0,intent:'attack',damageType:FrontierRegionalEnemies.damageOf(row.id),action:{kind:'attack',damageType:FrontierRegionalEnemies.damageOf(row.id),breakable:false,breakWindow:false},mechanicTier:tier});}}
 function extra(s,boss,kind,o){const uid=newUid(s);return push(s,{id:uid,uid,summoned75:true,regionBoss:true,boss:false,elite:false,yan75:kind,owner75:boss.uid,intent:'defend',damageType:'none',atk:0,def:0,res:0,action:{kind:'defend',damageType:'none'},mechanicTier:boss.mechanicTier||0,...o});}
 function resetBoss(t){t.special=null;t.statuses=[];t.ignite=[];t.counters={};t.counterExpiry={};if(t.resReduction){t.res=Math.min(100,t.res+t.resReduction.applied);delete t.resReduction;}for(const r of t.armorReductions||[])t.def+=r.applied;t.armorReductions=[];delete t.skipNextOrdinaryAction;delete t.skipNextControllableAction;}
 const rotation=s=>(Math.max(1,s.turn)-1)%4; // 0 首 1 雙爪 2 尾 3 休整
 const lifted=(s,part)=>{const m=s.region75,r=rotation(s);return m.over?.[part]===s.turn||(r===0&&part==='head')||(r===1&&['left','right'].includes(part))||(r===2&&part==='tail');};
 const partOf=(s,e)=>isBoss(s,e)?'head':e.yan75==='part'?e.part:null;

 /* ---------- start ---------- */
 const baseStart=X.start;
 X.start=function(r){const ok=baseStart(r),s=r?.battle;if(!ok||!s)return ok;const boss=s.enemies.find(e=>e.boss),kind=KINDS[boss?.species];if(!kind)return ok;
  s.region75={version:75,kind,region:r.expedition?.regionId||'yan',layer:r.expedition?.layer||0,bossUid:boss.uid,charge:0,openUntil:0,phase:1,pressure:0,wave:0,round:0,shield:3,debt:0,circuit:0};
  const m=s.region75;Object.assign(boss,{mechanic75:true,tacticsBoss:undefined,regionBoss:true,baseAtk75:boss.atk,baseDef75:boss.def||0,baseRes75:boss.res||0});delete boss.status;delete boss.statusStacks;
  if(kind==='suixiang'){m.form=1;m.forms=(r.expedition?.layer||0)>=4?3:2;m.breath=0;boss.damageType='arts';}
  if(kind==='ya'){m.winter=0;boss.damageType='arts';}
  if(kind==='chong'){m.form='chaos';m.hits=0;m.sheds=0;m.blight=0;m.marks=[];m.marksDown=[];boss.damageType='physical';}
  if(kind==='sui'){s.enemies=[boss];boss.damageType='arts';m.pillars=[false,false,false];m.over={};m.taken={};
   for(const part of ['left','right','tail'])extra(s,boss,'part',{part,species:PART_SPECIES[part],name:PART_NAMES[part],hp:boss.hp,max:boss.max,def:boss.def,res:boss.res});
   PILLARS.forEach((name,index)=>{const uid=newUid(s);s.enemies.push({id:uid,uid,name,species:'frontier75_device',icon:'◇',poison:0,vuln:0,device75:{kind:'suipillar',index,owner:boss.uid,charge:0,threshold:Math.max(100,Math.floor(boss.max*.05)),litUntil:0},hp:1,max:1,atk:0,def:0,res:0,block:0,damageType:'none',intent:'defend',boss:false,regionBoss:true,action:{kind:'defend',damageType:'none'},mechanicTier:boss.mechanicTier||0});});}
  return ok;};

 /* ---------- 無敵／隱匿 ---------- */
 const baseBlocked=X.blocked;
 X.blocked=function(s,t){const m=mine(s);if(m&&t&&!t.device75){
   if(m.kind==='suixiang'&&isBoss(s,t)&&m.hiddenTurn===s.turn)return true;
   if(m.kind==='chong'&&isBoss(s,t)&&m.form==='water')return true;
   if(m.kind==='ya'&&isBoss(s,t)&&m.swapTurn===s.turn&&s.enemies.some(e=>e.yan75==='wangjing'&&living(e)))return true;
   if(m.kind==='sui'){const p=partOf(s,t);if(p&&lifted(s,p))return true;}}
  return baseBlocked(s,t);};

 /* ---------- 直接命中：磷火計次、鎮歲柱充能 ---------- */
 const baseIntercept=X.intercept;
 X.intercept=function(s,a,t,raw,type,meta={}){const m=mine(s);
  if(m&&t?.yan75==='phosphor'){const n=raw>0&&!meta.equipmentDerived139?1:0;t.hp=Math.max(0,t.hp-n);if(t.hp<=0)t.mechanicRemoved=true;return {raw,damage:n,absorbed:0,hpLoss:n,hp:t.hp,block:0,poiseBreakValue:0};}
  if(m?.kind==='sui'&&t?.device75?.kind==='suipillar'){const d=t.device75,n=meta.dot||meta.equipmentDerived139?0:Math.max(0,Math.floor(raw));d.charge=Math.min(d.threshold,d.charge+n);if(d.charge>=d.threshold&&!m.pillars[d.index])raisePillar(s,t);return {raw,damage:0,absorbed:0,hpLoss:0,hp:t.hp,block:0,deviceCharge:n,poiseBreakValue:0};}
  if(m&&X.blocked(s,t))return {raw,damage:0,absorbed:0,hpLoss:0,hp:t.hp,block:t.block||0,poiseBreakValue:0,invulnerable75:true};
  return baseIntercept(s,a,t,raw,type,meta);};
 function raisePillar(s,t){const m=s.region75,b=bossOf(s),i=t.device75.index;m.pillars[i]=true;t.hp=0;t.mechanicRemoved=true;if(!b)return;
  if(i===0){b.atk=Math.floor(b.atk*.75);b.baseAtk75=Math.floor(b.baseAtk75*.75);}
  if(i===1)b.res=Math.max(0,(b.res||0)-20);
  if(i===2){const max=Math.floor(b.max*.85);b.hp=Math.min(b.hp,max);b.max=max;for(const p of s.enemies.filter(e=>e.yan75==='part'&&living(e))){p.max=b.max;p.hp=b.hp;}}}

 /* ---------- 生命保留（形態切換） ---------- */
 const baseLimit=X.limitLoss;
 X.limitLoss=function(s,t,loss){const m=mine(s);if(m&&t){
   if(t.yan75==='phosphor')return Math.min(loss,1,t.hp);
   if(t.yan75==='part')return Math.min(loss,Math.max(0,t.hp-1));
   if(isBoss(s,t)&&loss>=t.hp){if(m.kind==='suixiang'&&m.form<m.forms||m.kind==='chong'&&m.form==='chaos'){m.yanRevive=true;return Math.max(0,t.hp-1);}}}
  return baseLimit(s,t,loss);};

 /* ---------- 受到傷害修正 ---------- */
 const baseBefore=X.beforeDamage;
 X.beforeDamage=function(s,t,raw,type,a){let n=baseBefore(s,t,raw,type,a);const m=mine(s);if(!t||t.device75||n<=0)return n;let f=1;
  if(t.mob75?.kind==='emerge'&&s.turn===1)f*=.4;
  if(!m)return Math.max(0,Math.floor(n*f));
  if(m.kind==='suixiang'&&isBoss(s,t)){const order=team(s);if(a&&order.length>=3&&(a.uid===order[0].uid||a.uid===order.at(-1).uid))f*=.6;}
  if(m.kind==='chong'&&isBoss(s,t)){if(m.washTurn===s.turn)f*=1.3;else if(!m.blight)f*=1.15;}
  if(m.kind==='sui'&&(isBoss(s,t)||t.yan75==='part')&&!m.pillars.some(Boolean)&&type!=='true')f*=.7;
  return Math.max(0,Math.floor(n*f));};

 /* ---------- 受傷後 ---------- */
 const baseAfter=X.afterDamage;
 X.afterDamage=function(s,t,loss,type,a){baseAfter(s,t,loss,type,a);const m=mine(s);if(!t)return;
  const z=t.mob75;if(z&&loss>0){if(z.kind==='scholar'&&!z.healed&&t.hp>0&&t.hp<=t.max/2&&!t.skipNextOrdinaryAction&&!t.skipNextControllableAction){z.healed=true;t.hp=Math.min(t.max,t.hp+Math.floor(t.max*.25));}
   if(z.kind==='eight'){z.hits=(z.hits||0)+1;if(z.hits%5===0&&t.hp>0){hurtAll(s,35,'arts');const top=team(s).sort((x,y)=>y.atk-x.atk)[0];if(top)top.stunnedTurn=Math.max(top.stunnedTurn||0,s.turn+1);}}}
  if(!m)return;const b=bossOf(s);
  if(m.kind==='sui'&&t.yan75==='part'&&loss>0&&b&&living(b)){const n=X.limitLoss(s,b,Math.min(b.hp,loss));b.hp=Math.max(0,b.hp-n);const k=t.part;m.taken[k]=m.taken[k]?.turn===s.turn?{turn:s.turn,n:m.taken[k].n+loss}:{turn:s.turn,n:loss};if(m.taken[k].n>=b.max*.08)m.over[k]=s.turn;if(b.hp<=0)baseAfter(s,b,n,'true',a);}
  if(m.kind==='sui'&&isBoss(s,t)&&loss>0){m.taken.head=m.taken.head?.turn===s.turn?{turn:s.turn,n:m.taken.head.n+loss}:{turn:s.turn,n:loss};if(m.taken.head.n>=t.max*.08)m.over.head=s.turn;}
  if(m.kind==='sui'&&b){for(const p of s.enemies.filter(e=>e.yan75==='part'&&living(e))){p.max=b.max;p.hp=b.hp;}if(living(b)&&!m.allOutDone&&b.hp<=b.max*.35){m.allOutDone=true;m.allOutPending=true;summon(s,b,2,4);}}
  if(m.kind==='suixiang'&&isBoss(s,t)&&m.yanRevive){delete m.yanRevive;m.form++;resetBoss(t);t.hp=Math.floor(t.max*(m.form===2?.7:.5));t.atk=Math.floor(t.baseAtk75*(1+.15*(m.form-1)));t.damageType=m.form===2?'physical':'arts';m.hiddenTurn=s.turn;m.breath=0;}
  if(m.kind==='chong'&&isBoss(s,t)){if(m.yanRevive){delete m.yanRevive;m.form='water';m.waterUntil=s.turn+2;resetBoss(t);t.hp=Math.max(1,t.hp);}
   else if(loss>0&&m.form==='chaos'){m.hits++;if(m.hits%4===0&&m.sheds<4){m.sheds++;t.atk=Math.floor(t.atk*.88);t.def=Math.floor((t.def||0)*.8);t.res=Math.max(0,(t.res||0)-5);m.blight=Math.min(6,m.blight+1);}}
   else if(loss>0&&m.form==='clarity'&&a&&!m.marks.includes(a.uid))m.marks.push(a.uid);}
  if(m.kind==='ya'&&b){if(isBoss(s,t)&&m.phase===1&&t.hp>0&&t.hp<=t.max/2){m.phase=2;for(const e of s.enemies)if(e.yan75==='mirage'){e.hp=0;e.mechanicRemoved=true;}}
   if(t.yan75==='wangjing'&&t.hp<=0&&!t.resolved75){t.resolved75=true;t.mechanicRemoved=true;if(living(b)){const cut=Math.floor(b.max*.25);b.max=Math.max(1,b.max-cut);b.hp=Math.min(b.hp,b.max);}}
   if(t.yan75==='mirage'&&t.hp<=0)t.mechanicRemoved=true;}
  if(m.kind==='suixiang'&&t.yan75==='phosphor'&&t.hp<=0)t.mechanicRemoved=true;};

 /* ---------- 敵方階段開始 ---------- */
 const baseBegin=X.begin;
 X.begin=function(s){const r75=s.region75,fresh=r75&&r75.yanRound!==s.turn;baseBegin(s);if(!fresh)return;r75.yanRound=s.turn;
  for(const e of s.enemies.filter(living)){initMob(e);const z=e.mob75;if(!z)continue;
   if(z.kind==='peeper'&&s.turn%2===0&&!e.skipNextOrdinaryAction){e.special??={id:'yan:'+e.uid+':'+s.turn,kind:'charge',due:s.turn+1,threshold:Math.max(100,Math.floor(e.max*.2)),damage:0,control:0,points:2+(e.mechanicTier||0)*2,solved:false};if(e.action){e.action.breakable=true;e.action.breakWindow=true;}}}
  const m=mine(s),b=m&&bossOf(s);if(!b||!living(b))return;
  if(m.kind==='chong'&&m.form==='clarity'){delete b.skipNextOrdinaryAction;delete b.skipNextControllableAction;b.statuses=(b.statuses||[]).filter(x=>!['bind','stun','silence','freeze','sleep'].includes(x.id));}
  if(m.kind==='suixiang')b.damageType=m.form===2?'physical':'arts';
  if(m.kind==='sui')b.damageType=[1,2].includes(rotation(s))&&!m.allOutPending?'physical':'arts';};
 X.begin.yan=true;

 /* ---------- 敵人行動前 ---------- */
 const baseBeforeEnemy=X.beforeEnemy;
 X.beforeEnemy=function(s,e){const m=mine(s);
  if(e?.yan75&&e.yan75!=='wangjing'&&e.yan75!=='ember')return false;
  if(m&&isBoss(s,e)){
   if(m.kind==='suixiang'&&m.hiddenTurn===s.turn)return false;
   if(m.kind==='chong'&&m.form==='water')return false;
   if(m.kind==='suixiang'&&m.form===3&&m.forms===3){const order=team(s),raw=e.atk*.45*(1+.25*m.breath);order.forEach((a,i)=>{const shields=order.slice(0,i).filter(x=>(x.block||0)>0).length;hurtOne(s,a,raw*Math.max(.4,1-.2*shields),'arts');});m.breath=0;m.lastBreath=s.turn;return false;}}
  return baseBeforeEnemy(s,e);};

 /* ---------- 首領攻擊 ---------- */
 const baseIncoming=X.incoming;
 X.incoming=function(s,e,victim,raw,special=false){const m=mine(s),z=e?.mob75;
  if(z?.kind==='emerge'&&s.turn%2===0)return {raw,splash:2};
  if(z?.kind==='peeper'&&special){z.fired=(z.fired||0)+1;}
  if(!m||!isBoss(s,e))return baseIncoming(s,e,victim,raw,special);
  if(m.kind==='suixiang'){if(m.form===1)return {raw:Math.floor(raw*.9),splash:3};if(m.form===2)return {raw:Math.floor(raw*.75),splash:0,hits75:2};return {raw,splash:0};}
  if(m.kind==='ya')return m.phase===2?{raw:Math.floor(raw*.85),splash:2}:{raw,splash:0};
  if(m.kind==='chong')return m.form==='clarity'?{raw:Math.floor(raw*.7),splash:0,hits75:2}:{raw,splash:0};
  if(m.kind==='sui'){if(m.allOutPending){m.allOutPending=false;return {raw:Math.floor(raw*1.8),splash:5};}const r=rotation(s);
   if(r===0){for(const ember of s.enemies.filter(x=>x.yan75==='ember'&&living(x))){ember.hp=0;ember.mechanicRemoved=true;hurtAll(s,30,'arts');}return {raw:Math.floor(raw*1.2),splash:m.pillars[0]?2:5};}
   if(r===1)return {raw:Math.floor(raw*(m.pillars[1]?1.1:1.6)),splash:3};
   if(r===2)return {raw:Math.floor(raw*(m.pillars[2]?.45:.6)),splash:0,hits75:m.pillars[2]?2:3};
   return {raw,splash:0};}
  return baseIncoming(s,e,victim,raw,special);};

 /* ---------- 命中後 ---------- */
 const baseHit=X.afterHit;
 X.afterHit=function(s,e,a,special,loss){baseHit(s,e,a,special,loss);const m=mine(s),z=e?.mob75;
  if(z?.kind==='peeper'&&special&&!z.boosted){z.boosted=true;z.baseAtk=Math.floor((z.baseAtk??e.atk)*1.2);e.atk=z.baseAtk;}
  if(!m||!isBoss(s,e)||!a)return;
  if(m.kind==='suixiang'&&m.form===2&&loss>0){m.fall=Math.min(3,(m.fall||0)+1);globalThis.FrontierMedicine?.inflict(a,'burn',m.fall);}
  if(m.kind==='sui'){const r=rotation(s);if(r===0&&loss>0)globalThis.FrontierMedicine?.inflict(a,'burn',1);if(r===2&&a.hp<=0&&s.enemies.filter(x=>x.yan75==='ember'&&living(x)).length<2)ember(s,e);}};
 function ember(s,b){const hp=Math.max(100,Math.floor(b.max*.06));return extra(s,b,'ember',{species:'enemy_10172_sheart',name:'「未熄」',hp,max:hp,atk:Math.max(30,Math.floor(b.baseAtk75*.4)),intent:'attack',damageType:'physical',action:{kind:'attack',damageType:'physical'}});}

 /* ---------- 回合結束 ---------- */
 const baseRound=X.afterRound;
 X.afterRound=function(s){const m=mine(s),fresh=m&&m.yanAfter!==s.turn;baseRound(s);if(!fresh)return;m.yanAfter=s.turn;const b=bossOf(s);if(!b||!living(b))return;
  if(m.kind==='suixiang'){
   for(const p of s.enemies.filter(e=>e.yan75==='phosphor'&&living(e)&&e.due75<=s.turn)){p.hp=0;p.mechanicRemoved=true;if(m.form<3)b.hp=Math.min(b.max,b.hp+Math.floor(b.max*.05));else m.breath=Math.min(3,m.breath+1);}
   if(s.turn%2===1&&!s.enemies.some(e=>e.yan75==='phosphor'&&living(e)))extra(s,b,'phosphor',{species:'enemy_1211_msfsui',name:'磷火',hp:3,max:3,due75:s.turn+1});
   if(s.turn>=30)hurtAll(s,30*(s.turn-29),'true');}
  if(m.kind==='ya'){m.winter=Math.min(3,(m.winter||0)+1);if(m.phase===1?s.turn%2===0:s.turn%3===0)summon(s,b,m.phase===1&&m.winter>=3?2:1,m.phase===2?2:3);
   if(m.phase===1){const mirage=s.enemies.find(e=>e.yan75==='mirage'&&living(e));if(mirage&&mirage.due75<=s.turn){mirage.hp=0;mirage.mechanicRemoved=true;b.hp=Math.min(b.max,b.hp+Math.floor(b.max*.06));m.teleports=(m.teleports||0)+1;}else if(!mirage&&s.turn%4===1){const hp=Math.max(100,Math.floor(b.max*.08));extra(s,b,'mirage',{species:'frontier75_yan_mirage',name:'蜃景',hp,max:hp,due75:s.turn+2});}}
   else{let clone=s.enemies.find(e=>e.yan75==='wangjing');if(!clone){const hp=Math.max(100,Math.floor(b.max*.35));clone=extra(s,b,'wangjing',{species:'frontier75_yan_wangjing',name:'妄境',hp,max:hp,atk:Math.max(30,Math.floor(b.baseAtk75*.6)),res:b.res||0,intent:'attack',damageType:'arts',action:{kind:'attack',damageType:'arts'}});}
    if(s.turn%3===0){hurtAll(s,35,'arts');if(living(clone)){m.swapTurn=s.turn+1;m.swaps=(m.swaps||0)+1;}}else hurtAll(s,20,'arts');}}
  if(m.kind==='chong'){
   if(m.form==='water'){summon(s,b,1);if(s.turn>=m.waterUntil){m.form='clarity';resetBoss(b);b.hp=b.max;b.atk=Math.floor(b.baseAtk75*1.3);b.def=b.baseDef75;b.res=b.baseRes75;b.damageType='physical';m.blight=Math.min(6,m.blight+1);}}
   if(m.blight>0)hurtAll(s,m.blight*6,'arts');
   if(m.form==='clarity'){for(const uid of m.marks)if(!m.marksDown.includes(uid)&&!team(s).some(a=>a.uid===uid)){m.marksDown.push(uid);m.blight=Math.min(6,m.blight+3);}
    if(m.blight>=3){const marked=team(s).filter(a=>m.marks.includes(a.uid)),target=(marked.length?marked:team(s)).sort((x,y)=>y.atk-x.atk)[0];if(target)hurtOne(s,target,Math.floor(b.atk*.35)+25*m.blight,'arts');m.blight=0;m.spears=(m.spears||0)+1;}}}
  if(m.kind==='sui'){for(const p of s.enemies.filter(e=>e.yan75==='part'&&living(e))){p.max=b.max;p.hp=b.hp;}}};

 /* ---------- 目標選擇 ---------- */
 const baseTarget=X.target;
 X.target=function(s,e,list){const m=mine(s),z=e?.mob75;
  if(z?.kind==='peeper')return list.slice().sort((a,b)=>b.atk-a.atk)[0];
  if(m?.kind==='sui'&&isBoss(s,e)&&list.length){const r=rotation(s);if(r===0)return list[0];if(r===1)return list.at(-1);if(r===2)return list.slice().sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];}
  if(m?.kind==='chong'&&isBoss(s,e)&&m.form==='clarity'){const marked=list.filter(a=>m.marks.includes(a.uid));if(marked.length)return marked.sort((a,b)=>a.hp-b.hp)[0];}
  return baseTarget(s,e,list);};

 /* ---------- 計畫（意圖顯示） ---------- */
 const basePlan=X.plan;
 X.plan=function(s){basePlan(s);const m=mine(s);for(const e of s.enemies){if(e.yan75&&!['wangjing','ember'].includes(e.yan75)){e.intent='defend';if(e.action)e.action={...e.action,kind:'defend',damageType:'none'};}}
  if(!m)return;const b=bossOf(s);if(!b)return;
  if((m.kind==='suixiang'&&m.hiddenTurn===s.turn)||(m.kind==='chong'&&m.form==='water')){b.intent='defend';if(b.action)b.action={...b.action,kind:'defend',damageType:'none'};}
  else{b.intent='attack';if(m.kind==='suixiang')b.damageType=m.form===2?'physical':'arts';if(m.kind==='sui')b.damageType=[1,2].includes(rotation(s))&&!m.allOutPending?'physical':'arts';}};

 /* ---------- 裝置操作（祟：引水沖刷） ---------- */
 X.notices.chong='【病害】每層每回合對全隊造成 6 法傷。沒有病害時，「祟」受到的傷害 +15%。\n1 AP 引水沖刷（每回合 1 次）：清除病害，「祟」本回合受到的傷害 +30%。';
 const baseUse=X.use;
 X.use=function(s,mode){const m=mine(s);if(m?.kind==='chong'){const b=bossOf(s);if(!b||!living(b)||s.phase!=='player'||s.pending?.length)throw Error('請先完成目前行動');if(s.energy<1||m.usedTurn===s.turn)throw Error('需要 1 AP，每回合 1 次');s.energy--;m.usedTurn=s.turn;m.blight=0;m.washTurn=s.turn;return;}
  if(m)throw Error('攻擊鎮歲柱即可充能');return baseUse(s,mode);};

 /* ---------- 說明 ---------- */
 const NOTE={
  suixiang:'隊伍有 3 名以上幹員時，受到最前與最後一名幹員的傷害 -40%。\n第一形態【遠山驚雷】：攻擊造成法傷並波及 2 人（副目標傷害減半）。\n第二形態【天墜】：對單體造成 2 次物傷，並附加逐次遞增的灼燒。\n第三形態【十方吐納】：對全隊造成法傷；隊伍前方每有 1 名帶護盾的幹員，後方幹員受到的傷害 -20%（最多 -60%）。\n每次被擊倒後隱去一回合，以下一形態再起（70%、50% HP）並提高攻擊；在中段登場時只有兩個形態。\n【磷火】場上沒有磷火時，每 2 回合出現 1 團，需命中 3 次擊破。下回合仍在則被吸收：恢復 5% 最大 HP，第三形態改為使【十方吐納】傷害 +25%。\n第 30 回合起，每回合結束時全隊受到 30 真傷，每回合遞增 30。',
  ya:'第一形態每 2 回合召喚增援（冬意滿 3 層時一次 2 名），第二形態每 3 回合召喚 1 名。\n【春生】第一形態每 4 回合留下蜃景；2 回合內未擊破，「睚」傳送過去並恢復 6% 最大 HP。\n半血進入第二形態：攻擊造成法傷並波及 1 人（副目標傷害減半），並召出妄境。擊破妄境時，「睚」失去 25% 最大 HP。\n【裁剪春秋】第二形態每 3 回合對全隊造成 35 法傷，並與妄境交換位置，妄境在場時「睚」下回合無法被攻擊；其餘回合對全隊造成 20 法傷。',
  chong:'【病害】每層每回合對全隊造成 6 法傷。沒有病害時，「祟」受到的傷害 +15%。\n1 AP 引水沖刷（每回合 1 次）：清除病害，「祟」本回合受到的傷害 +30%。\n第一形態【混沌】：每受到 4 次傷害蛻皮一次（最多 4 次），攻擊、DEF、RES 降低，病害 +1。\n首次被擊倒後 2 回合無敵、不攻擊，並持續召喚敵人，之後滿血以第二形態重生。\n第二形態【明識】：攻擊 +30%，改為物理 2 連擊，免疫控制；標記攻擊過它的幹員，被標記者倒下時病害 +3。\n【如梭】第二形態回合結束時病害達 3 層，會對一名幹員（優先被標記者）造成大量法傷，並清空病害。',
  sui:'首、左爪、右爪、尾共享 HP，依序施放技能；施放技能的部位當回合無法被攻擊。\n首【十方懟怒】：對最前方的幹員造成法傷並波及全隊（傷害減半），附加灼燒，並引爆場上「未熄」。\n雙爪【掩月】【蔽日】：對最後方的幹員造成大量物傷並波及 2 人（副目標傷害減半）。\n尾【天傾地陷】：對 HP 比例最低的幹員攻擊 3 次，擊倒幹員時生成「未熄」。\n之後一回合為普通法術攻擊。\n單一部位一回合內受到 8% 最大 HP 以上的傷害時，該部位至回合結束無法被攻擊。\n【鎮歲柱】攻擊可充能。首柱：歲攻擊 -25%，縮小【十方懟怒】範圍；爪柱：RES -20，削弱爪擊；尾柱：最大 HP -15%，減少【天傾地陷】次數。任一柱立起前，歲受到的傷害 -30%。\n【柱折維絕】HP 首次低於 35% 時召喚增援，下一次攻擊對全隊造成更高傷害。'};
 const MOB={emerge:'第 1 回合受到的傷害 -60%；偶數回合攻擊波及 1 人（副目標傷害減半）。',scholar:'HP 首次低於一半時，恢復 25% 最大 HP；受控制時不會觸發。',peeper:'每 2 回合鎖定 ATK 最高的幹員並蓄力，命中後攻擊永久 +20%。破韌可取消。',eight:'每受到 5 次傷害，對全隊造成 35 法傷，並使 ATK 最高的幹員下回合無法出牌。'};
 const baseDetail=X.detail;
 X.detail=function(s,e){const m=mine(s);
  if(e?.yan75==='phosphor')return '再命中 '+e.hp+' 次可擊破。下回合仍在會被歲相吸收。';
  if(e?.yan75==='mirage')return '第 '+e.due75+' 回合結束前未擊破，「睚」會傳送至此並恢復 6% 最大 HP。';
  if(e?.yan75==='wangjing')return '攻擊造成法傷。擊破時，「睚」失去 25% 最大 HP。';
  if(e?.yan75==='ember')return '會攻擊。下一次【十方懟怒】時被引爆，對全隊造成 30 法傷。';
  if(e?.yan75==='part')return '與歲共享 HP。'+(m&&lifted(s,e.part)?'本回合無法被攻擊。':'');
  if(e?.device75?.kind==='suipillar'){const d=e.device75;return '攻擊可充能（'+d.charge+'/'+d.threshold+'，持續傷害無效），充滿後永久削弱歲的對應部位。';}
  if(e?.mob75&&MOB[e.mob75.kind])return MOB[e.mob75.kind];
  if(m&&isBoss(s,e))return NOTE[m.kind];
  return baseDetail(s,e);};
 function status(b,m){if(!mine(b))return '';const alive=b.enemies.filter(living);
  if(m.kind==='suixiang')return (m.hiddenTurn===b.turn?'隱去 · ':'')+'形態 '+m.form+'/'+m.forms+' · 磷火 '+alive.filter(e=>e.yan75==='phosphor').length+(m.form===3?' · 吐納 '+m.breath:'');
  if(m.kind==='ya')return (m.swapTurn===b.turn&&alive.some(e=>e.yan75==='wangjing')?'換位 · ':'')+(m.phase===1?'春生':'秋榮')+' · 冬意 '+(m.winter||0)+'/3'+(m.phase===2?' · 妄境 '+alive.filter(e=>e.yan75==='wangjing').length:'');
  if(m.kind==='chong')return ({chaos:'混沌',water:'化入水中',clarity:'明識'})[m.form]+' · 病害 '+m.blight+' · 蛻皮 '+m.sheds+'/4';
  if(m.kind==='sui')return ['十方懟怒','掩月・蔽日','天傾地陷','休整'][rotation(b)]+' · 鎮歲柱 '+m.pillars.filter(Boolean).length+'/3';return '';}
 function label(m){return m&&({suixiang:'歲相・三形態',ya:'無念之冬',chong:'田地病害',sui:'鎮歲柱'})[m.kind]||'';}
 /* ================= 大炎普通／菁英敵人：逐種還原原作能力（claude57c） ================= */
 const fam=e=>String(e?.species||'').replace(/^enemy_/,'').replace(/_\d+$/,''),v2=e=>/_2$/.test(e?.species||'');
 const POL=['明','晦'],epol=e=>(parseInt(String(e.uid).replace(/\D/g,''),10)||0)%2;
 const order=s=>(s.team||[]).filter(a=>!a.friendly75);
 const apol=(s,a)=>((order(s).findIndex(x=>x.uid===a?.uid)+(a?.yanFlip?1:0))%2+2)%2;
 const blightGet=s=>s.region75?.kind==='chong'?s.region75.blight||0:s.yanBlight||0;
 const blightAdd=(s,n)=>{if(s.region75?.kind==='chong')s.region75.blight=Math.max(0,Math.min(6,(s.region75.blight||0)+n));else s.yanBlight=Math.max(0,Math.min(6,(s.yanBlight||0)+n));};
 const SPAWN={'1195_sfyin':['enemy_1196_msfyin',2],'1197_sfshu':['enemy_1198_msfshu',2],'1203_sfhu':['enemy_1204_msfhu',2],'1205_sfpin':['enemy_1206_msfpin',1],'1209_sfden':['enemy_1210_msfden',1],'1199_sfjin':['enemy_1200_msfjin',1],'1201_sfzhi':['enemy_1202_msfzhi',2],'1207_sfji':['enemy_1208_msfji',1],'10050_cjmeat':['enemy_10059_cjgfod',1]};
 const TAG={'1296_ymknif':'emerge','1300_ymmir':'peeper'};
 function tag(s){for(const e of s.enemies||[]){const k=TAG[fam(e)];if(k&&!e.mob75)e.mob75={kind:k,round:0};}}
 function items(s,parent,id,n){if(!units()[id])return;for(let i=0;i<n;i++){if(s.enemies.filter(living).length>=6)return;const hits=units()[id].sourceStats.hp,uid=newUid(s);push(s,{id:uid,uid,species:id,name:units()[id].name,hp:hits,max:hits,atk:0,def:0,res:0,yanItem:true,due75:s.turn+2,intent:'defend',damageType:'none',boss:false,elite:false,action:{kind:'defend',damageType:'none'},mechanicTier:parent.mechanicTier||0});}}
 // 命中計次：器物
 const i2=X.intercept;X.intercept=function(s,a,t,raw,type,meta={}){if(t?.yanItem){const n=raw>0&&!meta.equipmentDerived139?1:0;t.hp=Math.max(0,t.hp-n);if(t.hp<=0)t.mechanicRemoved=true;return {raw,damage:n,absorbed:0,hpLoss:n,hp:t.hp,block:0,poiseBreakValue:0};}return i2(s,a,t,raw,type,meta);};
 const l2=X.limitLoss;X.limitLoss=function(s,t,loss){if(t?.yanItem)return Math.min(loss,1,t.hp);return l2(s,t,loss);};
 // 受到傷害
 const b2=X.beforeDamage;X.beforeDamage=function(s,t,raw,type,a){tag(s);let n=b2(s,t,raw,type,a);if(!t||t.device75||n<=0)return n;const k=fam(t);let f=1;
  if(['1199_sfjin','1392_dhshld'].includes(k))f*=1.25;if(['10052_cjshld','1125_spshld'].includes(k))f*=1.3;
  if(['1126_spslme','1127_sptrkg'].includes(k)&&a&&apol(s,a)!==epol(t))f*=.5;
  if(['1390_dhsbr','1395_dhxts'].includes(k)&&blightGet(s)>0)f*=.6;
  if(k==='1299_ymkilr'&&s.turn===1)f*=.4;
  if(t.yanVeilTurn===s.turn)f*=.5;
  return Math.max(0,Math.floor(n*f));};
 // 攻擊
 const n2=X.incoming;X.incoming=function(s,e,victim,raw,special=false){tag(s);const r={...n2(s,e,victim,raw,special)};const k=fam(e);
  if(k==='1129_spklr'&&victim&&apol(s,victim)!==epol(e))r.raw=Math.floor(r.raw*1.6);
  if(k==='1207_sfji'){e.yanBlades??=v2(e)?4:3;if(e.yanBlades>0){e.yanBlades--;e.atk=Math.floor(e.atk*1.1);r.raw=Math.floor(r.raw*1.25);}}
  if(k==='1299_ymkilr'&&s.turn>=2&&!e.yanAmbushed){e.yanAmbushed=true;r.raw=Math.floor(r.raw*1.6);}
  if(['1301_ymcnon'].includes(k)&&(victim?.block||0)>0)r.raw=Math.floor(r.raw*1.3);
  if(k==='1395_dhxts'&&(victim?.block||0)>0)r.raw=Math.floor(r.raw*1.5);
  if(k==='1391_dhbow'){e.damageType=blightGet(s)>0?'arts':'physical';}
  if(k==='1393_dhele'){r.splash=Math.max(r.splash||0,3);e.damageType=blightGet(s)>0?'arts':'physical';}
  if(k==='10056_cjfish'&&victim)r.raw=Math.floor(r.raw*(1+.1*Math.max(0,order(s).findIndex(x=>x.uid===victim.uid))));
  if(k==='10165_tjggb'){r.raw=Math.floor(r.raw*.45);r.hits75=3;r.splash=0;}
  if(victim?.yanMark>0){victim.yanMark--;r.raw=Math.floor(r.raw*1.15);}
  return r;};
 // 目標
 const t2=X.target;X.target=function(s,e,list){const k=fam(e);
  if(['1124_spbow','1129_spklr'].includes(k)){const opp=list.filter(a=>apol(s,a)!==epol(e));if(opp.length)return opp[0];}
  if(['1301_ymcnon','10165_tjggb'].includes(k))return list.slice().sort((a,b)=>(b.block||0)-(a.block||0))[0];
  if(k==='10056_cjfish')return list.at(-1);
  if(k==='2104_dycast')return list.slice().sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];
  return t2(s,e,list);};
 // 命中後
 const h2=X.afterHit;X.afterHit=function(s,e,a,special,loss){h2(s,e,a,special,loss);if(!a)return;const k=fam(e);
  if(k==='2103_dykens'){e.yanTalisman??=3;if(e.yanTalisman>0){e.yanTalisman--;a.yanMark=Math.min(3,(a.yanMark||0)+1);}}
  if(k==='2104_dycast')a.yanMark=Math.min(3,(a.yanMark||0)+1);
  if(k==='1205_sfpin'&&loss>0){e.yanHits=(e.yanHits||0)+1;if(e.yanHits%3===0){e.yanBurn=Math.min(3,(e.yanBurn||0)+1);globalThis.FrontierMedicine?.inflict(a,'burn',e.yanBurn);}}
  if(k==='1128_spmage'&&special)a.yanFlip=!a.yanFlip;
  if(k==='1393_dhele'&&blightGet(s)>0)blightAdd(s,1);};
 // 敵方階段開始：光環、隱匿、密語儀、操戈、蓄力
 const g2=X.begin;X.begin=function(s){tag(s);const st=s.yanState??={};const fresh=st.turn!==s.turn;g2(s);if(!fresh)return;st.turn=s.turn;
  for(const e of s.enemies.filter(x=>living(x)&&!x.yanItem)){const k=fam(e),others=s.enemies.filter(x=>x!==e&&living(x)&&!x.yanItem&&!x.device75);
   if(k==='10054_cjhot'){delete e.skipNextOrdinaryAction;e.statuses=(e.statuses||[]).filter(x=>!['stun','sleep','freeze'].includes(x.id));for(const a of team(s)){hurtOne(s,a,v2(e)?20:15,'arts');globalThis.FrontierMedicine?.inflict(a,'burn',1);}}
   if(k==='1209_sfden'&&s.turn%2===0)for(const o of others)o.yanVeilTurn=s.turn+1;
   if(k==='1297_ymflag'&&s.turn>=2&&!e.yanFlagDone){e.yanFlagDone=true;for(const o of others)o.atk=Math.floor(o.atk*(v2(e)?1.2:1.15));}
   if(k==='10164_tjgxb'&&s.turn>=2&&!e.yanJoined){const ally=others.filter(o=>(o.yanBuffs||0)<3).sort((a,b)=>b.atk-a.atk)[0];if(ally){e.yanJoined=true;ally.yanBuffs=(ally.yanBuffs||0)+1;ally.atk+=Math.floor(e.atk*.5);ally.def=(ally.def||0)+(v2(e)?15:10);ally.res=(ally.res||0)+5;e.hp=0;e.mechanicRemoved=true;}}
   if(k==='1128_spmage'&&s.turn%2===0&&!e.special){e.special={id:'yan:'+e.uid+':'+s.turn,kind:'charge',due:s.turn+1,threshold:Math.max(100,Math.floor(e.max*.2)),damage:0,control:0,points:2+(e.mechanicTier||0)*2,solved:false};if(e.action){e.action.breakable=true;e.action.breakWindow=true;}}}};
 // 倒下：器物、爆炸、病害、乘客
 const d2=X.afterDamage;X.afterDamage=function(s,t,loss,type,a){d2(s,t,loss,type,a);if(!t||t.hp>0||t.yanDead||t.mechanicRemoved||t.yanItem||t.captured)return;t.yanDead=true;const k=fam(t),sp=SPAWN[k];
  if(sp){const id=sp[0]+(v2(t)&&units()[sp[0]+'_2']?'_2':'');items(s,t,id,k==='1207_sfji'?Math.max(1,Math.min(2,t.yanBlades??3)):sp[1]);}
  if(k==='1203_sfhu'){for(const x of team(s)){hurtOne(s,x,v2(t)?50:35,'arts');x.regionalAttackWeaken=true;}}
  if(k==='1126_spslme'){const strong=s.enemies.some(o=>o!==t&&living(o)&&fam(o)==='1126_spslme'&&epol(o)!==epol(t));hurtAll(s,strong?60:30,'arts');}
  if(k==='1390_dhsbr')blightAdd(s,1);if(k==='1392_dhshld')blightAdd(s,2);
  if(k==='1302_ymtro'&&units().enemy_1296_ymknif)for(let i=0;i<2&&s.enemies.filter(living).length<6;i++){const uid=newUid(s),hp=Math.max(100,Math.floor(t.max*.3));push(s,{id:uid,uid,species:'enemy_1296_ymknif',name:'山海眾散兵',hp,max:hp,atk:Math.max(30,Math.floor(t.atk*.5)),def:0,res:0,intent:'attack',damageType:'physical',boss:false,elite:false,action:{kind:'attack',damageType:'physical'},mechanicTier:t.mechanicTier||0});}};
 // 回合結束：病害、器物散去
 const r2=X.afterRound;X.afterRound=function(s){const st=s.yanState??={};const fresh=st.after!==s.turn;r2(s);if(!fresh)return;st.after=s.turn;
  for(const e of s.enemies)if(e.yanItem&&living(e)&&e.due75<=s.turn){e.hp=0;e.mechanicRemoved=true;}
  if(s.region75?.kind!=='chong'&&s.yanBlight>0){hurtAll(s,s.yanBlight*5,'arts');s.yanBlight--;}};
 const e2=X.beforeEnemy;X.beforeEnemy=function(s,e){if(e?.yanItem)return false;return e2(s,e);};
 const p2=X.plan;X.plan=function(s){tag(s);p2(s);for(const e of s.enemies)if(e.yanItem){e.intent='defend';if(e.action)e.action={...e.action,kind:'defend',damageType:'none'};}};
 const BLURB={
  '1298_ymmonk':'沒有特殊能力。','1295_ymph':'每有 1 名其他敵人，普通攻擊傷害 +10，最多 +30。',
  '1123_spsbr':'沒有特殊能力。','1122_sphond':'沒有特殊能力。',
  '1124_spbow':'優先攻擊相反屬性的幹員。','1126_spslme':'受到相反屬性幹員的傷害減半。被擊倒時對全隊造成 30 法傷；場上有相反屬性的「得意」時，傷害加倍。',
  '1127_sptrkg':'受到相反屬性幹員的傷害減半。','1128_spmage':'每 2 回合蓄力，命中後翻轉目標的屬性。破韌可取消。',
  '1129_spklr':'優先攻擊相反屬性的幹員，對其傷害 +60%。','1125_spshld':'受到的傷害 +30%。',
  '1195_sfyin':'被擊倒後散落瑞印。','1197_sfshu':'被擊倒後散落卷軸。','1203_sfhu':'被擊倒時對全隊造成 35 法傷（強化型 50），並使下一張攻擊牌傷害 -20%；散落茶器。',
  '1205_sfpin':'每第 3 次命中附加逐次遞增的灼燒；被擊倒後散落花瓶。','1209_sfden':'偶數回合使其他敵人下回合受到的傷害減半；被擊倒後散落燈盤。',
  '1199_sfjin':'受到的傷害 +25%；被擊倒後散落銅鏡。','1201_sfzhi':'被擊倒後散落鎮紙。','1207_sfji':'攜帶 3 枚斷刃（強化型 4 枚）。每次攻擊消耗 1 枚，該次傷害 +25%，攻擊永久 +10%；倒下時，剩餘斷刃化為 1～2 個矛頭。',
  '1296_ymknif':'第 1 回合受到的傷害 -60%；偶數回合攻擊波及 1 人（副目標傷害減半）。','1297_ymflag':'第 2 回合使其他敵人攻擊永久 +15%（強化型 +20%）。',
  '1299_ymkilr':'第 1 回合隱匿，受到的傷害 -60%；解除後的第一次攻擊傷害 +60%。','1300_ymmir':'每 2 回合鎖定 ATK 最高的幹員並蓄力，命中後攻擊永久 +20%。破韌可取消。',
  '1301_ymcnon':'優先攻擊護盾最多的幹員，對有護盾者傷害 +30%。','1302_ymtro':'被擊倒時放出 2 名敵人。',
  '1390_dhsbr':'有病害時，受到的傷害 -40%。被擊倒時病害 +1。','1391_dhbow':'有病害時，攻擊改為法傷。',
  '1395_dhxts':'攻擊有護盾的幹員時，傷害 +50%。有病害時，受到的傷害 -40%。','1392_dhshld':'受到的傷害 +25%。被擊倒時病害 +2。',
  '1393_dhele':'攻擊波及 2 人（副目標傷害減半）。有病害時改為法傷，命中後病害 +1。',
  '10050_cjmeat':'被擊倒後留下飲啄。','10053_cjman':'沒有特殊能力。','10056_cjfish':'攻擊隊伍最後方的幹員，目標位置每後退一格，傷害 +10%。',
  '10054_cjhot':'每回合對全隊造成 15 法傷（強化型 20）並附加 1 層灼燒。免疫暈眩。','10052_cjshld':'受到的傷害 +30%。',
  '10164_tjgxb':'第 2 回合起消失，使攻擊最高的敵人獲得自身 50% 攻擊、DEF +10（強化型 +15）、RES +5（每名最多 3 次）。','10165_tjggb':'攻擊 3 次，每次造成 45% 傷害，優先攻擊護盾最多的幹員。',
  '2103_dykens':'攜帶 3 張便符，攻擊時附加 1 張，使目標下一次受到的傷害 +15%。','2104_dycast':'優先攻擊 HP 比例最低的幹員，造成法傷並附加便符。'};
 const i3=X.detail;X.detail=function(s,e){const k=fam(e);if(e?.yanItem)return '不攻擊。再命中 '+e.hp+' 次可擊破，第 '+e.due75+' 回合結束時消失。';
  if(BLURB[k]){const pol=['sp'].some(p=>/^\d+_sp/.test(k))?'\n屬性：'+POL[epol(e)]+'（幹員依隊伍順序為明、晦交替）':'';const extra=k==='1207_sfji'?'\n剩餘斷刃：'+(e.yanBlades??(v2(e)?4:3)):k==='2103_dykens'?'\n剩餘便符：'+(e.yanTalisman??3):'';return BLURB[k]+pol+extra+(/^\d+_dh/.test(k)&&s?.region75?.kind!=='chong'?'\n【病害】每回合結束時，每層對全隊造成 5 法傷，之後 -1 層（最多 6 層）。':'')+(blightGet(s)&&/^\d+_dh/.test(k)?'\n目前病害：'+blightGet(s):'');}
  return i3(s,e);};
 return {KINDS,status,label,rotation,lifted};
})();
