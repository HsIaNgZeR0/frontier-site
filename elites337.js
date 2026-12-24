'use strict';
/* 地區新敵人機制（claude337elite、claude338elite、claude340foes、claude342look、claude343native、claude345lore）：本家精英、一般敵人與分裂物，以原作能力為藍本改編成回合卡牌。
   持續時間改為回合、範圍改為波及人數、部署格與力場改為傷害類型或場上單位；可破韌的蓄力特殊攻擊沿用本作破韌系統。
   狀態存在 enemy.e337（隨戰鬥存檔），重新載入結果一致。 */
globalThis.FrontierElite337=(()=>{
 const X=globalThis.FrontierRegional75,E=globalThis.FrontierEnemyData;
 if(!X||!E?.elite337)return null;
 const units=()=>E.units||{};
 const run=()=>typeof R==='function'?R():null;
 const living=e=>!!e&&e.hp>0&&!e.exited;
 const team=s=>(s?.team||run()?.team||[]).filter(a=>living(a)&&!a.friendly75&&a.operator!=='flow');
 const active=s=>(s?.enemies||[]).filter(e=>living(e)&&!e.device75&&!e.t333);
 const controlled=e=>!!(e.skipNextOrdinaryAction||e.skipNextControllableAction);
 const due=(s,e)=>!!e.special&&!e.special.solved&&e.special.due<=s.turn;
 const charging=e=>!!e.special&&!e.special.solved;
 const say=t=>{try{if(typeof log==='function')log('PRTS｜'+t);}catch{}};
 const opName=a=>globalThis.FrontierCapture?.units?.[a?.id]?.name||a?.name||'幹員';
 const newUid=s=>{let n=(s.serial75||0)+1;while(s.enemies?.some(e=>e.uid==='e'+(9000+n)))n++;s.serial75=n;return 'e'+(9000+n);};
 const hurt=(s,a,raw,type='arts')=>{const D=globalThis.FrontierOperatorDamageV113?.create();if(!D||!living(a))return;D.takeDamage(s,a,D.calculate(a,Math.max(1,Math.floor(raw)),type).damage,{sourceKind:'region75'},type);};
 const stun=(s,a)=>{if(living(a))a.stunnedTurn=Math.max(a.stunnedTurn||0,s.turn+1);};
 const baseAtk=e=>e.base337??e.atk;
 /* 本次敵方行動是否真的出手：到期且未破韌的特殊攻擊，或意圖為攻擊且沒有被控制、沒有到期的特殊攻擊（已破韌者會被取消）。 */
 const attacking=(s,e)=>due(s,e)||e.intent==='attack'&&!controlled(e)&&!(e.special&&e.special.due<=s.turn);

 /* 分裂物：畸變贅生物 */
 function spawn(s,owner,count,cap,soon){const species='enemy_1137_plasm',def=units()[species];if(!def)return 0;let n=0;
  for(let i=0;i<count;i++){if(active(s).length>=5)break;if(s.enemies.filter(x=>living(x)&&x.owner337===owner.uid).length>=cap)break;
   const uid=newUid(s),hp=Math.max(60,Math.floor(owner.max*.14)),atk=Math.max(15,Math.floor(baseAtk(owner)*.4));
   s.enemies.push({id:uid,uid,species,name:def.name,icon:'◇',owner337:owner.uid,summoned75:true,boss:false,elite:false,regionBoss:false,hp,max:hp,atk,def:0,res:0,block:0,poison:0,vuln:0,intent:'attack',damageType:'physical',action:{kind:'attack',damageType:'physical',breakable:false,breakWindow:false},mechanicTier:owner.mechanicTier||0,captureTries:0,e337:{kind:species,due:s.turn+(soon?1:2)}});n++;}
  return n;}

 /* 重犯解放 */
 function liberate(s,e,z,chain){if(z.free)return;z.free=true;e.atk=Math.max(1,Math.floor(e.atk*1.5));if(e.mob75?.baseAtk!=null)e.mob75.baseAtk=e.atk;e.spineStage75='red';
  try{globalThis.FrontierEnemySpine?.transition(e.image||e.species,e.id,'red');}catch{}
  say(e.name+' 解放：攻擊 +50%，失去減傷。');
  if(chain||z.chained)return;z.chained=true;
  for(const o of active(s)){if(o===e)continue;const m=o.mob75;if(m?.kind==='prisoner'&&!m.freed){m.freed=true;m.baseAtk=Math.floor((m.baseAtk??o.atk)*1.25);o.atk=m.baseAtk;}
   if(o.species==='enemy_1121_lifbos'){const oz=Z(o);if(oz&&!oz.free)liberate(s,o,oz,true);}}
  say('場上所有敵人一同解放。');}

 /* 放歸馱獸：大摔一跤（失去減免、掉落貨物、本回合不行動、取消蓄力） */
 function tumble(s,e,z,why){if(z.fell)return;z.fell=true;z.trip=s.turn;e.spineStage75='B';
  if(e.special&&!e.special.solved){e.special=null;e.nextSpecialTurn=s.turn+2;}
  e.intent='defend';if(e.action)e.action={...e.action,kind:'defend',damageType:'none'};
  feast(s,.06);
  say(e.name+why+'大摔一跤：全隊恢復 6% 最大 HP。');}

 /* 雲中墨賊：取字與歸還。牌暫存在 z.card，離場時回到抽牌堆頂；擁有者倒下時交給 downedCards，救援後照原規則取回。 */
 const cardDef=c=>{try{return globalThis.FrontierOperatorGameV113?.effects?.definitions?.get(c.id)||(typeof cards==='object'&&cards[c.id])||null;}catch{return null;}};
 const cardLabel=c=>cardDef(c)?.name||'卡牌';
 const cardOwner=(s,c)=>{const o=cardDef(c)?.owner;return (s?.team||run()?.team||[]).find(a=>a.id===o||a.operator===o);};
 function steal(s,e,z){if(z.card||z.took)return;const total=(s.hand?.length||0)+(s.draw?.length||0)+(s.discard?.length||0);if(total<=5)return;
  const ok=c=>!c.virtual&&c.temporaryTurn==null&&living(cardOwner(s,c)),cost=c=>Number(cardDef(c)?.cost)||0;
  const from=(s.discard||[]).some(ok)?'discard':(s.draw||[]).some(ok)?'draw':null;if(!from)return;
  let at=-1;s[from].forEach((c,i)=>{if(ok(c)&&(at<0||cost(c)>=cost(s[from][at])))at=i;});
  z.card=s[from].splice(at,1)[0];z.took=true;e.spineStage75='B';e.special=null;e.nextSpecialTurn=9999;
  say(e.name+' 取走了「'+cardLabel(z.card)+'」，擊倒或收容牠即可奪回。');}
 function giveBack(s){for(const e of s?.enemies||[]){const z=e.e337;if(!z?.card||living(e))continue;const c=z.card;delete z.card;
   if([...(s.hand||[]),...(s.draw||[]),...(s.discard||[]),...(s.exhaust||[])].some(x=>x.uid===c.uid))continue;
   if(living(cardOwner(s,c)))(s.draw??=[]).push(c);else (s.downedCards??=[]).push({pile:'discard',card:c});
   say('奪回「'+cardLabel(c)+'」，放回抽牌堆頂。');}}

 const others=(s,e)=>active(s).filter(x=>x!==e);
 const drop=(s,e,turn)=>{if(e.special){e.special=null;e.nextSpecialTurn=turn??s.turn+2;}};
 const sameTurn=(s,z,k)=>z[k+'T']===s.turn?z[k]||0:0;
 const addTurn=(s,z,k,n)=>{z[k]=sameTurn(s,z,k)+n;z[k+'T']=s.turn;return z[k];};
 const chilled=(s,a)=>(a?.status?.cold||0)>0||(a?.status?.freeze||0)>0||(a?.drug?.freezeSkillLockedUntil||0)>=s.turn;
 /* 不會致死的範圍傷害：最多打到剩1生命。 */
 const graze=(s,a,raw,type)=>{const D=globalThis.FrontierOperatorDamageV113?.create();if(!D||!living(a))return;const n=Math.min(D.calculate(a,Math.max(1,Math.floor(raw)),type).damage,(a.block||0)+a.hp-1);if(n>0)D.takeDamage(s,a,n,{sourceKind:'region75'},type);};
 const inflict=(a,k,n)=>{if(living(a))globalThis.FrontierMedicine?.inflict(a,k,n);};

 /* claude343native 共用：登場回合、異常狀態、首領判定、停止行動、離場、擊倒數、改變目標、波及同伴、召喚。 */
 const born=(s,z)=>z.born??=s.turn;
 const sick=a=>['cold','freeze','burn','bleed','corrosion','neural','poison','fear','silence'].some(k=>(a?.status?.[k]||0)>0);
 const bossy=e=>!!(e.boss||e.regionBoss||e.mechanic75||e.extra75);
 const rest=e=>{e.intent='defend';if(e.action)e.action={...e.action,kind:'defend',damageType:'none'};};
 const leave=e=>{e.hp=0;e.mechanicRemoved=true;};
 const fallen=(s,e)=>(s.enemies||[]).filter(x=>x!==e&&!x.device75&&!x.t333&&x.hp<=0&&!x.captured&&!x.mechanicRemoved).length;
 /* 敵人的目標在回合開始就排定；出牌途中改變目標時同步更新意圖。隊伍有嘲諷時不改。 */
 const aim=(s,e,a)=>{if(!a||team(s).some(x=>x.taunt>0))return;e.operatorTarget=a.uid;e.target=a.id;if(e.action)e.action.target=a.uid;};
 const scorch=(s,e,k)=>{for(const o of others(s,e))o.hp=Math.max(1,o.hp-Math.floor(o.max*k*(bossy(o)?.25:1)));};
 function call(s,owner,species,count,cap,o={}){const def=units()[species],out=[];if(!def)return out;
  for(let i=0;i<count;i++){if(active(s).length>=5||s.enemies.filter(x=>living(x)&&x.owner337===owner.uid).length>=cap)break;
   const uid=newUid(s),hp=Math.max(60,Math.floor(owner.max*(o.hp||.15))),atk=Math.max(15,Math.floor(baseAtk(owner)*(o.atk||.4)));
   s.enemies.push({id:uid,uid,species,name:def.name,icon:'◇',owner337:owner.uid,summoned75:true,boss:false,elite:false,regionBoss:false,hp,max:hp,atk,def:0,res:0,block:0,poison:0,vuln:0,intent:'attack',damageType:'physical',action:{kind:'attack',damageType:'physical',breakable:false,breakWindow:false},mechanicTier:owner.mechanicTier||0,captureTries:0});out.push(uid);}
  return out;}

 /* claude345lore 共用：全隊回復、把本回合原本要攻擊的休憩敵人立刻叫醒。 */
 const feast=(s,k)=>{const H=globalThis.FrontierOperatorDamageV113?.create();if(H)for(const a of team(s))H.heal(s,a,a,Math.max(1,Math.floor(a.max*k)),{direct:false,sourceKind:'region75'});};
 const rouse=(s,e,z)=>{if(z.wish!==s.turn)return;delete z.wish;e.intent='attack';if(e.action)e.action={...e.action,kind:'attack',damageType:e.damageType};};

 const SPEC={
  enemy_1133_harchn:{
   text:'【週期分裂】每逢偶數回合結束時，分裂出 1 隻畸變贅生物（最多同時 2 隻）。\n【死亡分裂】被擊倒時分裂出 2 隻；收容則不會。',
   status:(s,e,z)=>'下次分裂：第 '+(s.turn%2?s.turn+1:s.turn+2)+' 回合結束',
   round(s,e){if(s.turn%2===0&&spawn(s,e,1,2))say(e.name+' 分裂出畸變贅生物。');},
   down(s,e){if(spawn(s,e,2,4,true))say(e.name+' 倒下時分裂出畸變贅生物。');}
  },
  enemy_1137_plasm:{
   text:'【鑽入】出現後第 2 回合結束時，對 HP 比例最低的幹員造成攻擊 200% 的真傷，然後消失。',
   status:(s,e,z)=>z.due?'第 '+z.due+' 回合結束時鑽入':'',
   round(s,e,z){if(!z.due||s.turn<z.due)return;const t=team(s).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];if(t){hurt(s,t,e.atk*2,'true');say(e.name+' 鑽進隊伍，'+opName(t)+' 受到真實傷害。');}e.hp=0;e.mechanicRemoved=true;}
  },
  enemy_1184_cadkgt_3:{
   text:'【隱匿】未蓄力時，受到的物傷與法傷 -40%。\n【微光之觸】蓄力特殊攻擊：對 3 名幹員造成大量法傷。蓄力期間失去隱匿，受到的傷害 +20%。破韌可取消。',
   status:(s,e)=>charging(e)?'蓄力中 · 失去隱匿':'隱匿中',
   before(s,e,z,raw,type){if(type==='true')return 1;return charging(e)?1.2:.6;},
   begin(s,e){if(due(s,e))e.special.targets=3;},
   incoming(s,e,z,victim,raw,special){if(special)return {raw:Math.floor(raw*1.15)};}
  },
  enemy_1576_spbell:{
   text:'【虔心祈禱】第一形態不攻擊，蓄力完成時對全隊造成法傷，首名受擊幹員下回合無法出牌。破韌可打斷。\n【重生】首次被擊倒時以 60% HP 進入第二形態。\n【破障之心】第二形態開始攻擊，每次先清除目標全部護盾。',
   idleText:'祈禱中 · 不攻擊',
   init:()=>({phase:1,pray:0}),
   status:(s,e,z)=>z.phase===2?'第二形態 · 破障之心':'第一形態 · 祈禱'+(charging(e)?'將於第 '+e.special.due+' 回合完成':'中')+(e.baseAttack==null&&!e.special?' '+(z.pray||0)+'/2':''),
   idle(s,e,z){return z.phase!==2&&!due(s,e);},
   /* 到期的特殊攻擊（含已被破韌者）一律交給破韌系統結算：未破韌則祈禱完成，已破韌則取消並重新排程。 */
   act(s,e,z){if(z.phase===2||e.special&&e.special.due<=s.turn)return true;if(e.baseAttack==null&&!e.special&&!controlled(e))z.pray=(z.pray||0)+1;return false;},
   begin(s,e,z){if(z.phase!==2&&due(s,e))e.special.targets=5;},
   incoming(s,e,z,victim,raw,special){if(z.phase!==2&&special){z.prayTurn=s.turn;return {raw:Math.floor(raw*.55)};}if(z.phase===2&&victim)victim.block=0;},
   afterHit(s,e,z,a,special){if(z.phase!==2&&special&&z.stunned!==s.turn){z.stunned=s.turn;stun(s,a);say('喀蘭聖女的祈禱完成，'+opName(a)+' 陷入癱瘓。');}},
   round(s,e,z){if(z.phase!==2&&e.baseAttack==null&&!e.special&&(z.pray||0)>=2){z.pray=0;for(const a of team(s))hurt(s,a,baseAtk(e)*.9,'arts');const t=team(s).sort((a,b)=>b.atk-a.atk)[0];if(t){stun(s,t);say('喀蘭聖女的祈禱完成，'+opName(t)+' 陷入癱瘓。');}}},
   limit(s,e,z,loss){if(z.phase!==2&&loss>=e.hp){z.reborn=true;return Math.max(0,e.hp-1);}return loss;},
   after(s,e,z){if(!z.reborn)return;delete z.reborn;z.phase=2;z.pray=0;e.hp=Math.max(1,Math.floor(e.max*.6));if(e.special){e.special=null;e.nextSpecialTurn=s.turn+2;}say('喀蘭聖女重生，進入第二形態：破障之心。');}
  },
  enemy_1121_lifbos:{
   text:'【禁錮】開場時造成的傷害減半，受到的物傷 -50%。\n【解放】攻擊 3 次後解放：攻擊 +50% 並失去減傷，首次解放時一併解放場上所有敵人（囚犯類精英攻擊 +25%）。暈眩、束縛可延後解放。',
   init:()=>({count:0,free:false}),
   stage:z=>z.free?'red':'grey',
   status:(s,e,z)=>z.free?'已解放':'禁錮中 · 攻擊 '+z.count+'/3',
   act(s,e,z){if(!z.free&&attacking(s,e))z.count++;return true;},
   before(s,e,z,raw,type){return !z.free&&type==='physical'?.5:1;},
   incoming(s,e,z,victim,raw){if(!z.free)return {raw:Math.max(1,Math.floor(raw*.5))};},
   round(s,e,z){if(!z.free&&z.count>=3)liberate(s,e,z);}
  },
  enemy_1293_duswrd_3:{
   text:'【點燃】普通攻擊造成 HP 損失時，附加 1 層灼燒。\n【五重斬擊】每第 2 次普通攻擊改為對同一目標斬擊 5 次，每次造成 45% 傷害。',
   init:()=>({count:0}),
   status:(s,e,z)=>(z.count||0)%2?'下一次普通攻擊：五重斬擊':'普通攻擊 '+((z.count||0)%2)+'/2',
   act(s,e,z){z.slash=false;if(attacking(s,e)&&!due(s,e)){z.count=(z.count||0)+1;z.slash=z.count%2===0;}return true;},
   incoming(s,e,z,victim,raw,special){if(z.slash&&!special){z.slash=false;z.slashTurn=s.turn;return {raw:Math.max(1,Math.floor(raw*.45)),hits75:5,splash:0};}},
   afterHit(s,e,z,a,special,loss){if(!special&&loss>0&&z.slashTurn!==s.turn)globalThis.FrontierMedicine?.inflict(a,'burn',1);}
  },
  enemy_10219_klhjdd:{
   text:'【塑能基質】開場 4 層，每層使受到的物傷與法傷 -8%、攻擊 +6%。每回合結束時 +1 層，受到法傷時 -1 層。\n【過載癱瘓】超過 6 層時失去全部層數，下回合不行動。\n【橫掃】普通攻擊波及 2 人，副目標傷害減半。',
   init:()=>({stacks:4}),
   status:(s,e,z)=>(z.paralyzed>=s.turn?'癱瘓中 · ':'')+'塑能基質 '+(z.stacks||0)+'/6',
   idle(s,e,z){return z.paralyzed>=s.turn;},
   before(s,e,z,raw,type){if(type==='true')return 1;return Math.max(.2,1-.08*(z.stacks||0));},
   after(s,e,z,loss,type){if(type==='arts'&&(z.stacks||0)>0&&e.hp>0)z.stacks--;},
   act(s,e,z){return !(z.paralyzed>=s.turn);},
   incoming(s,e,z,victim,raw,special){const k=1+.06*(z.stacks||0),n=Math.max(1,Math.floor(raw*k));return special?{raw:n}:{raw:n,splash:2};},
   round(s,e,z){if(z.paralyzed>=s.turn)return;z.stacks=(z.stacks||0)+1;if(z.stacks>6){z.stacks=0;z.paralyzed=s.turn+1;if(e.special&&!e.special.solved){e.special=null;e.nextSpecialTurn=s.turn+2;}say('空盔甲吸收過量塑能基質，陷入癱瘓。');}}
  },
  enemy_7049_xbnum:{
   text:'【厚皮】單次低於最大 HP 12% 的物傷與法傷無效。\n【大摔一跤】受到超過門檻的攻擊，或被無效的傷害累計達最大 HP 20% 時：永久失去厚皮、取消蓄力、本回合不行動，全隊恢復 6% 最大 HP。\n【重踏】攻擊傷害 +20%。',
   idleText:'摔倒 · 本回合不行動',
   /* 摔倒動作播完後換成沒有貨物的 B 形態。 */
   moves:['A_Skill'],
   damage:()=>'physical',
   init:()=>({acc:0}),
   gate:e=>Math.max(1,Math.ceil(e.max*.12)),
   status(s,e,z){return z.fell?(z.trip>=s.turn?'摔倒中':'已失去厚皮'):'厚皮 · 單次需達 '+this.gate(e)+' 原始傷害（累計 '+Math.floor(z.acc||0)+'/'+Math.ceil(e.max*.2)+'）';},
   before(s,e,z,raw,type){if(z.fell||type==='true')return 1;z.hit=raw;return raw<this.gate(e)?0:1;},
   after(s,e,z){const n=z.hit;delete z.hit;if(!(n>0)||z.fell)return;if(n>=this.gate(e))return tumble(s,e,z,'受到重擊，');z.acc=(z.acc||0)+n;if(z.acc>=e.max*.2)tumble(s,e,z,'受驚，');},
   idle:(s,e,z)=>z.trip>=s.turn,
   act:(s,e,z)=>!(z.trip>=s.turn),
   incoming:(s,e,z,victim,raw)=>({raw:Math.floor(raw*1.2)})
  },
  enemy_1359_ekulsr:{
   text:'【能量】開場 5 點；受到法傷時 +1，每回合結束時 -1。\n【過載】達 6 點時過載至下回合結束：受到的物傷與法傷 -40%，普通攻擊改為對同一目標連射 2 次。之後能量歸零。\n【榴彈】未過載時，普通攻擊波及 2 人，副目標傷害減半。',
   damage:()=>'physical',
   init:()=>({energy:5}),
   status:(s,e,z)=>z.over?'過載中 · 至第 '+z.over+' 回合結束':'能量 '+(z.energy||0)+'/6',
   before:(s,e,z,raw,type)=>z.over&&type!=='true'?.6:1,
   after(s,e,z,loss,type){if(z.over||type!=='arts'||e.hp<=0)return;z.energy=(z.energy||0)+1;if(z.energy>=6){z.over=s.turn+1;say(e.name+' 能量達到上限，進入過載。');}},
   incoming(s,e,z,victim,raw,special){if(special)return;return z.over?{raw,hits75:2,splash:0}:{raw,splash:2};},
   round(s,e,z){if(z.over){if(s.turn>=z.over){delete z.over;z.energy=0;say(e.name+' 的過載結束。');}return;}z.energy=Math.max(0,(z.energy||0)-1);}
  },
  enemy_1273_stmgun:{
   text:'【鎖定】普通攻擊優先攻擊最大 HP 最高的幹員。\n【轟炸】蓄力特殊攻擊：對目標造成法傷，回合結束時再落下 3 發砲彈，每發對 HP 比例最高的幹員造成法傷。破韌可取消。',
   damage:(s,e)=>due(s,e)?'arts':'physical',
   status:(s,e,z)=>charging(e)?'轟炸裝填中 · 第 '+e.special.due+' 回合發射':'鎖定最大 HP 最高的幹員',
   target:(s,e,z,list)=>list.slice().sort((a,b)=>b.max-a.max)[0],
   plan(s,e){if(charging(e))delete e.special.targets;},
   begin(s,e){if(charging(e))delete e.special.targets;},
   incoming(s,e,z,victim,raw,special){if(!special)return;z.shells=3;z.shell=Math.max(1,Math.floor(raw*.5));return {raw:Math.floor(raw*.8)};},
   round(s,e,z){const n=z.shells||0,raw=z.shell||0;delete z.shells;delete z.shell;if(!n)return;for(let i=0;i<n;i++){const t=team(s).sort((a,b)=>b.hp/b.max-a.hp/a.max)[0];if(!t)break;hurt(s,t,raw,'arts');}say(e.name+' 的轟炸落下 '+n+' 發砲彈。');}
  },
  enemy_10169_tjgtsz:{
   text:'【取字】蓄力特殊攻擊（登場當回合即發動）：造成 70% 傷害，並取走棄牌堆中費用最高的 1 張牌。破韌可取消。\n【負字而行】取字後不再蓄力，受到的物傷與法傷 +20%。擊倒或收容後，被取走的牌回到抽牌堆頂。',
   damage:()=>'physical',
   moves:['A_Skill_Begin','A_Skill_Loop','A_Skill_End'],
   status:(s,e,z)=>z.card?'帶走「'+cardLabel(z.card)+'」':z.took?'':charging(e)?'第 '+e.special.due+' 回合取字':'伺機取字',
   plan(s,e,z){if(z.took&&e.special){e.special=null;e.nextSpecialTurn=9999;}if(charging(e)){e.special.targets=1;if(!z.rush){z.rush=true;e.special.due=Math.min(e.special.due,s.turn);}}},
   before:(s,e,z,raw,type)=>z.took&&type!=='true'?1.2:1,
   incoming(s,e,z,victim,raw,special){if(!special)return;z.reach=true;return {raw:Math.floor(raw*.7),splash:0};},
   round(s,e,z){if(!z.reach)return;delete z.reach;steal(s,e,z);}
  },
  enemy_1159_swfmob:{
   text:'【混跡人群】場上有其他敵人時，每回合受到的第 2、4、6…次物傷會被閃避。受控制時無法閃避。',
   damage:()=>'physical',
   hidden:(s,e)=>!controlled(e)&&active(s).some(x=>x!==e),
   count:(s,z)=>z.dt===s.turn?z.dn||0:0,
   status(s,e,z){return !this.hidden(s,e)?'無法閃避':this.count(s,z)%2?'下一次物理傷害將被閃避':'下一次物理傷害會命中';},
   before(s,e,z,raw,type){delete z.phys;if(type!=='physical')return 1;z.phys=true;return this.hidden(s,e)&&this.count(s,z)%2?0:1;},
   after(s,e,z,loss,type){if(!z.phys)return;delete z.phys;const n=this.count(s,z);z.dt=s.turn;z.dn=n+1;}
  },
  enemy_10168_tjgly:{
   text:'【化字】奇數回合受到的物傷與法傷 -60%。\n【拓印】化字時同一回合受到 3 次傷害，會解除化字並暈眩：取消蓄力、本回合不行動，下次化字延後。',
   idleText:'暈眩 · 本回合不行動',
   damage:()=>'physical',
   dive:(s,z)=>s.turn%2===1&&!(z.out>=s.turn),
   status(s,e,z){return z.stun>=s.turn?'被拓印 · 暈眩中':this.dive(s,z)?'字形態 · 拓印 '+sameTurn(s,z,'hit')+'/3':'現形';},
   before(s,e,z,raw,type){return this.dive(s,z)&&type!=='true'?.4:1;},
   after(s,e,z,loss){if(!this.dive(s,z)||!(loss>0)||e.hp<=0)return;if(addTurn(s,z,'hit',1)<3)return;z.out=s.turn+2;z.stun=s.turn;drop(s,e);e.intent='defend';if(e.action)e.action={...e.action,kind:'defend',damageType:'none'};say(e.name+' 被拓印，脫離字形態並暈眩。');},
   idle:(s,e,z)=>z.stun>=s.turn,
   act:(s,e,z)=>!(z.stun>=s.turn)
  },
  enemy_10058_cjfrog:{
   text:'【吐銅幣】持有銅幣時，普通攻擊傷害 +60% 並用掉銅幣；沒有銅幣時傷害 -30%。\n【捕食】沒有銅幣時，回合結束時奪走 HP 比例最低的同伴 10% 最大 HP，換回 1 枚銅幣。',
   damage:()=>'physical',
   moves:stage=>stage==='B'?['Idle_b']:['Skill'],
   init:()=>({coin:1}),
   stage:z=>z.coin?'A':'B',
   status:(s,e,z)=>z.coin?'含著銅幣':'沒有銅幣 · 只能近身',
   incoming(s,e,z,victim,raw,special){if(special)return;if(z.coin){z.spat=true;return {raw:Math.floor(raw*1.6)};}return {raw:Math.floor(raw*.7)};},
   round(s,e,z){if(z.spat){delete z.spat;z.coin=0;e.spineStage75='B';}if(z.coin)return;const t=others(s,e).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];if(!t)return;t.hp=Math.max(1,t.hp-Math.floor(t.max*.1));z.coin=1;e.spineStage75='A';say(e.name+' 捕食 '+t.name+'，補回 1 枚銅幣。');}
  },
  enemy_1350_mgcshp:{
   text:'【洋紅蒸汽】開場 1 格，每回合結束時 +1 格。滿 2 格時，下一次普通攻擊波及 3 人（副目標傷害減半），受傷的幹員下一張攻擊牌傷害 -20%。\n【魔法帽】同一回合受到的物傷達最大 HP 15% 時，蒸汽歸零，本回合不再累積。',
   damage:()=>'arts',
   init:()=>({steam:1}),
   status:(s,e,z)=>z.hat===s.turn?'帽子被打落':z.steam>=2?'蒸汽已滿 · 下次普通攻擊波及 3 人':'洋紅蒸汽 '+(z.steam||0)+'/2',
   after(s,e,z,loss,type){if(type!=='physical'||!(loss>0)||e.hp<=0||z.hat===s.turn)return;if(addTurn(s,z,'phy',loss)>=e.max*.15){z.hat=s.turn;z.steam=0;say(e.name+' 的魔法帽被打落，蒸汽散去。');}},
   incoming(s,e,z,victim,raw,special){delete z.shot;if(special||z.steam<2)return;z.shot=true;return {raw,splash:3};},
   afterHit(s,e,z,a,special,loss){if(!special&&z.shot&&loss>0&&living(a))a.regionalAttackWeaken=true;},
   round(s,e,z){if(z.shot){delete z.shot;z.steam=0;}else if(z.hat!==s.turn)z.steam=Math.min(2,(z.steam||0)+1);}
  },
  enemy_10019_sgmum:{
   text:'【越打越硬】每受到 1 次物傷，之後受到的物傷 -7%；法傷同理。兩者分開計算，各最多 5 層。\n【揮舞石板】攻擊傷害 +25%。',
   damage:()=>'physical',
   init:()=>({p:0,m:0}),
   status:(s,e,z)=>'物理減傷 '+(z.p||0)*7+'% · 法術減傷 '+(z.m||0)*7+'%',
   before:(s,e,z,raw,type)=>type==='physical'?1-.07*(z.p||0):type==='arts'?1-.07*(z.m||0):1,
   after(s,e,z,loss,type){if(!(loss>0))return;if(type==='physical')z.p=Math.min(5,(z.p||0)+1);else if(type==='arts')z.m=Math.min(5,(z.m||0)+1);},
   incoming:(s,e,z,victim,raw)=>({raw:Math.floor(raw*1.25)})
  },
  enemy_1103_wdkght_3:{
   text:'【愈戰愈勇】每層攻擊 +8%，最多 10 層。開場 1 層，每回合結束時 +1 層，每有 1 名其他敵人被擊倒 +3 層。\n【殘暴】普通攻擊優先攻擊 HP 比例最低的幹員。',
   damage:()=>'physical',
   init:()=>({n:1,dead:0}),
   tally(s,e,z){const k=(s.enemies||[]).filter(x=>x!==e&&!x.device75&&!x.t333&&x.hp<=0&&!x.captured).length;if(k>(z.dead||0)){z.n=Math.min(10,(z.n||0)+3*(k-(z.dead||0)));z.dead=k;}},
   status:(s,e,z)=>'愈戰愈勇 '+(z.n||0)+'/10（攻擊 +'+(z.n||0)*8+'%）',
   plan(s,e,z){this.tally(s,e,z);},
   begin(s,e,z){this.tally(s,e,z);},
   target:(s,e,z,list)=>list.slice().sort((a,b)=>a.hp/a.max-b.hp/b.max)[0],
   incoming:(s,e,z,victim,raw)=>({raw:Math.floor(raw*(1+.08*(z.n||0)))}),
   round(s,e,z){this.tally(s,e,z);z.n=Math.min(10,(z.n||0)+1);}
  },
  enemy_1101_plkght_3:{
   text:'【呼嘯守衛】前 2 回合受到的物傷與法傷 -70%，受到控制會立刻解除。守衛結束後，受到的物傷與法傷 +30%。\n【防守反擊】守衛期間每受到 1 次物理攻擊，下一次攻擊傷害 +10%，最多 +50%。',
   damage:()=>'physical',
   guard:(s,e,z)=>s.turn<=2&&!z.broke&&!controlled(e),
   status(s,e,z){return (this.guard(s,e,z)?'呼嘯守衛 · 至第 2 回合':'守衛已解除')+(z.rage?' · 反擊 +'+z.rage*10+'%':'');},
   before(s,e,z,raw,type){delete z.ph;if(type==='true')return 1;if(!this.guard(s,e,z)){z.broke=true;return 1.3;}z.ph=type==='physical';return .3;},
   after(s,e,z){if(z.ph){delete z.ph;z.rage=Math.min(5,(z.rage||0)+1);}},
   begin(s,e,z){if(controlled(e))z.broke=true;},
   incoming(s,e,z,victim,raw){const n=z.rage||0;if(!n)return;z.used=true;return {raw:Math.floor(raw*(1+.1*n))};},
   round(s,e,z){if(z.used){delete z.used;z.rage=0;}}
  },
  enemy_1183_mlasrt:{
   text:'【侵蝕箭】攻擊造成 HP 損失時，附加 1 層腐蝕。\n【賞金】首次使一名幹員損失 HP 時，攻擊 +15%，最多 3 次。普通攻擊優先攻擊尚未受傷過的幹員。',
   damage:()=>'physical',
   init:()=>({paid:[]}),
   status:(s,e,z)=>'賞金 '+(z.paid||[]).length+'/3（攻擊 +'+(z.paid||[]).length*15+'%）',
   target:(s,e,z,list)=>(z.paid||[]).length<3?list.find(a=>!(z.paid||[]).includes(a.uid)):null,
   incoming:(s,e,z,victim,raw)=>({raw:Math.floor(raw*(1+.15*(z.paid||[]).length))}),
   afterHit(s,e,z,a,special,loss){if(!(loss>0))return;inflict(a,'corrosion',1);z.paid??=[];if(z.paid.length<3&&!z.paid.includes(a.uid)){z.paid.push(a.uid);say(e.name+' 領取賞金：攻擊 +15%。');}}
  },
  enemy_9001_ayokai:{
   text:'【巡場】場上有其他敵人時不攻擊，每回合結束時使其他敵人獲得 6% 最大 HP 的護盾。\n【驚喜墜落】被擊倒時爆炸：對全隊造成攻擊 80% 的物傷，其他敵人失去 15% 最大 HP（皆不致死）。收容則不會。',
   idleText:'盤旋巡場 · 不攻擊',
   damage:()=>'physical',
   status(s,e){return this.idle(s,e)?'盤旋巡場':'俯衝攻擊';},
   idle:(s,e)=>others(s,e).length>0,
   act(s,e){return !this.idle(s,e);},
   plan(s,e){if(this.idle(s,e))drop(s,e);},
   begin(s,e){if(this.idle(s,e))drop(s,e);},
   round(s,e){for(const o of others(s,e))o.block=(o.block||0)+Math.floor(o.max*.06);},
   down(s,e){for(const a of team(s))graze(s,a,baseAtk(e)*.8,'physical');for(const o of others(s,e))o.hp=Math.max(1,o.hp-Math.floor(o.max*.15));say(e.name+' 墜落爆炸，波及全場。');}
  },
  enemy_1216_cansld:{
   text:'【炮筒】開場 2 發彈藥。普通攻擊消耗 1 發並波及 3 人（副目標傷害減半）；蓄力特殊攻擊消耗全部彈藥，每發使傷害 +30%。\n【近身搏鬥】彈藥用完後只攻擊 1 人，傷害 +25%。',
   damage:()=>'physical',
   init:()=>({ammo:2}),
   status:(s,e,z)=>z.ammo?'彈藥 '+z.ammo+'/2':'彈藥用盡 · 近身搏鬥',
   incoming(s,e,z,victim,raw,special){const n=z.ammo||0;if(!n)return {raw:Math.floor(raw*1.25)};if(special){z.fire=n;return {raw:Math.floor(raw*(1+.3*n))};}z.fire=1;return {raw,splash:3};},
   round(s,e,z){if(z.fire){z.ammo=Math.max(0,(z.ammo||0)-z.fire);delete z.fire;}}
  },
  enemy_9024_acsgnt:{
   text:'【覆雪甦醒】奇數回合普通攻擊波及 2 人，造成 HP 損失時附加 1 層寒冷。\n【覆雪坐定】偶數回合受到的物傷與法傷 -40%；普通攻擊波及 3 人，目標帶有寒冷或凍結時傷害 +60%，並清除寒冷。\n副目標傷害減半。',
   damage:()=>'arts',
   moves:stage=>stage==='B'?['A_Change']:['B_Change'],
   stage:()=>'A',
   sit:s=>s.turn%2===0,
   status(s){return this.sit(s)?'覆雪坐定 · 減傷 40%':'覆雪甦醒 · 施加寒冷';},
   before(s,e,z,raw,type){return this.sit(s)&&type!=='true'?.6:1;},
   incoming(s,e,z,victim,raw,special){if(special)return;if(!this.sit(s))return {raw,splash:2};return {raw:Math.floor(raw*(chilled(s,victim)?1.6:1)),splash:3};},
   afterHit(s,e,z,a,special,loss){if(special||!living(a))return;if(this.sit(s)){if(a.status?.cold>0)a.status.cold=0;}else if(loss>0)inflict(a,'cold',1);},
   round(s,e){e.spineStage75=(s.turn+1)%2===0?'B':'A';}
  },
  enemy_9005_aicemn:{
   text:'【冰晶箭】普通攻擊波及 2 人（副目標傷害減半），造成 HP 損失時附加 1 層寒冷；蓄力特殊攻擊附加 2 層。\n【失溫】優先攻擊寒冷層數最高的幹員，目標帶有寒冷或凍結時傷害 +25%。',
   damage:()=>'physical',
   status:(s,e)=>{const t=team(s).sort((a,b)=>(b.status?.cold||0)-(a.status?.cold||0))[0];return t?.status?.cold>0?'追獵寒冷的 '+opName(t):'尋找目標';},
   target:(s,e,z,list)=>{const n=a=>a.status?.cold||0,t=list.slice().sort((a,b)=>n(b)-n(a))[0];return n(t)>0?t:null;},
   incoming(s,e,z,victim,raw,special){const n=Math.floor(raw*(chilled(s,victim)?1.25:1));return special?{raw:n}:{raw:n,splash:2};},
   afterHit(s,e,z,a,special,loss){if(loss>0)inflict(a,'cold',special?2:1);}
  },
  enemy_1358_esheld:{
   text:'【能量】開場 5 點；受到法傷時 +1，每回合結束時 -1。\n【過載】達 6 點時過載至下回合結束：自身受到的物傷與法傷 -50%，其他敵人 -20%。之後能量歸零。',
   damage:()=>'physical',
   init:()=>({energy:5}),
   status:(s,e,z)=>z.over?'過載掩護中 · 至第 '+z.over+' 回合結束':'能量 '+(z.energy||0)+'/6',
   before:(s,e,z,raw,type)=>z.over&&type!=='true'?.5:1,
   aura:(s,e,z)=>z.over?.8:1,
   after(s,e,z,loss,type){if(z.over||type!=='arts'||e.hp<=0)return;z.energy=(z.energy||0)+1;if(z.energy>=6){z.over=s.turn+1;say(e.name+' 能量達到上限，進入過載並掩護同伴。');}},
   round(s,e,z){if(z.over){if(s.turn>=z.over){delete z.over;z.energy=0;say(e.name+' 的過載結束。');}return;}z.energy=Math.max(0,(z.energy||0)-1);}
  },
  enemy_1357_erob:{
   text:'【奪取能量】開場 4 點。每回合結束時，每有 1 名其他敵人 +2 點（最多計 2 名），並使其能量 -1；落單時改為 -1。\n【過載】達 6 點時過載 2 回合：受到的物傷與法傷 -30%，普通攻擊改為對同一目標揮斧 2 次，每次造成 75% 傷害。之後能量歸零。',
   damage:()=>'physical',
   init:()=>({energy:4}),
   status:(s,e,z)=>z.over?'過載中 · 至第 '+z.over+' 回合結束':'能量 '+(z.energy||0)+'/6'+(others(s,e).length?'':' · 落單流失'),
   before:(s,e,z,raw,type)=>z.over&&type!=='true'?.7:1,
   incoming(s,e,z,victim,raw,special){if(z.over&&!special)return {raw:Math.max(1,Math.floor(raw*.75)),hits75:2,splash:0};},
   round(s,e,z){if(z.over){if(s.turn>=z.over){delete z.over;z.energy=0;say(e.name+' 的過載結束。');}return;}const near=others(s,e).slice(0,2);if(!near.length){z.energy=Math.max(0,(z.energy||0)-1);return;}
    for(const o of near)if(o.e337?.energy>0&&!o.e337.over)o.e337.energy--;z.energy=(z.energy||0)+2*near.length;if(z.energy>=6){z.over=s.turn+2;say(e.name+' 奪取能量後進入過載。');}}
  },
  enemy_10230_agkiro:{
   text:'【低空投送】普通攻擊傷害 -30%；每回合結束時對全隊造成攻擊 40% 的物傷。\n【免費招待】HP 比例最低的幹員不受此傷害，改為恢復 8% 最大 HP。',
   damage:()=>'physical',
   status:s=>{const t=team(s).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];return t?'本回合招待：'+opName(t):'';},
   incoming:(s,e,z,victim,raw,special)=>special?undefined:{raw:Math.floor(raw*.7)},
   round(s,e){if(controlled(e))return;const list=team(s).sort((a,b)=>a.hp/a.max-b.hp/b.max),guest=list.shift();for(const a of list)hurt(s,a,e.atk*.4,'physical');
    if(guest){const H=globalThis.FrontierOperatorDamageV113?.create();H?.heal(s,guest,guest,Math.max(1,Math.floor(guest.max*.08)),{direct:false,sourceKind:'region75'});say(e.name+' 投下披薩，'+opName(guest)+' 吃到了免費招待。');}}
  },
  enemy_10151_nspace:{
   text:'【使命必達】普通攻擊優先攻擊 ATK 最高的幹員。\n【墜落】首次被擊倒時變成殘骸：保留 20% 最大 HP、不再行動，受到的物傷 -50%。殘骸也可收容。',
   idleText:'殘骸 · 不會行動',
   damage:()=>'physical',
   moves:['Die'],
   stage:z=>z.wreck?'Die':'A',
   status:(s,e,z)=>z.wreck?'殘骸 · 受到的物傷 -50%':'飛行中',
   target:(s,e,z,list)=>list.slice().sort((a,b)=>b.atk-a.atk)[0],
   before:(s,e,z,raw,type)=>z.wreck&&type==='physical'?.5:1,
   limit(s,e,z,loss){if(!z.wreck&&loss>=e.hp){z.fall=true;return Math.max(0,e.hp-1);}return loss;},
   after(s,e,z){if(!z.fall)return;delete z.fall;z.wreck=true;e.hp=Math.max(1,Math.floor(e.max*.2));e.block=0;drop(s,e,9999);e.nextSpecialTurn=9999;e.spineStage75='Die';e.intent='defend';if(e.action)e.action={...e.action,kind:'defend',damageType:'none'};say(e.name+' 墜落，剩下一塊殘骸。');},
   plan(s,e,z){if(z.wreck)drop(s,e,9999);},
   idle:(s,e,z)=>!!z.wreck,
   act:(s,e,z)=>!z.wreck
  },
  /* ===== claude343native：39 種本家敵人取代自創敵人 ===== */
  /* 切爾諾伯格 */
  enemy_1109_uabone:{
   text:'【空降】登場第 1 回合不攻擊，受到的物傷 -50%。\n【突襲】落地後第一次攻擊傷害 +60%，並攻擊 DEF 最低的幹員。',
   idleText:'空降中 · 下回合落地',
   damage:()=>'physical',
   moves:stage=>stage==='B'?['Start']:['Idle'],
   air:(s,z)=>s.turn<=born(s,z),
   status(s,e,z){return this.air(s,z)?'空降中 · 受到的物傷 -50%':z.shot?'':'下一次攻擊：突襲';},
   before(s,e,z,raw,type){return this.air(s,z)&&type==='physical'?.5:1;},
   plan(s,e,z){born(s,z);if(!this.air(s,z))e.spineStage75='B';},
   idle(s,e,z){return this.air(s,z);},
   act(s,e,z){return controlled(e)||!this.air(s,z);},
   target:(s,e,z,list)=>z.shot?null:list.slice().sort((a,b)=>(a.def||0)-(b.def||0))[0],
   incoming(s,e,z,victim,raw){if(z.shot)return;z.fire=true;return {raw:Math.floor(raw*1.6)};},
   round(s,e,z){if(z.fire){delete z.fire;z.shot=true;}}
  },
  enemy_1107_uoffcr:{
   text:'【追緝】優先攻擊帶有異常或 HP 低於一半的幹員，對其傷害 +35%。',
   damage:()=>'physical',
   weak:a=>sick(a)||a.hp<a.max/2,
   status(s){const t=team(s).filter(a=>this.weak(a)).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];return t?'追緝 '+opName(t):'尚無追緝目標';},
   target(s,e,z,list){return list.filter(a=>this.weak(a)).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0]||null;},
   incoming(s,e,z,victim,raw){if(victim&&this.weak(victim))return {raw:Math.floor(raw*1.35)};}
  },
  enemy_1113_empace:{
   text:'【投擲】HP 高於一半時，普通攻擊波及 2 人，副目標傷害減半。\n【士氣高漲】HP 降到一半以下時只攻擊 1 人，傷害 +60%。',
   damage:()=>'physical',
   high:e=>e.hp<=e.max/2,
   status(s,e){return this.high(e)?'士氣高漲 · 攻擊 +60%':'投擲 · 波及 2 人';},
   incoming(s,e,z,victim,raw,special){if(this.high(e))return {raw:Math.floor(raw*1.6)};if(!special)return {raw,splash:2};}
  },
  enemy_10260_dsjzds:{
   text:'【潛行】開場不攻擊，受到的物傷與法傷 -60%。第 2 回合結束時破土而出，對全隊造成攻擊 70% 的物傷。\n【逼出地面】潛行時同一回合受到最大 HP 12% 的傷害會提前現身：本回合不行動，並取消破土攻擊。',
   idleText:(s,e,z)=>z.up?'暈眩 · 本回合不行動':'潛行中 · 準備破土',
   damage:()=>'physical',
   moves:['Out'],
   stage:z=>z.up?'B':'A',
   status(s,e,z){return z.stun>=s.turn?'被逼出地面 · 暈眩中':z.up?'':'潛行 · 第 '+(born(s,z)+1)+' 回合結束時破土（本回合已受傷 '+Math.floor(sameTurn(s,z,'dig'))+'/'+Math.ceil(e.max*.12)+'）';},
   before:(s,e,z,raw,type)=>!z.up&&type!=='true'?.4:1,
   after(s,e,z,loss){if(z.up||!(loss>0)||e.hp<=0)return;if(addTurn(s,z,'dig',loss)<e.max*.12)return;z.up=true;z.stun=s.turn;e.spineStage75='B';drop(s,e);rest(e);say(e.name+' 被逼出地面，陷入暈眩。');},
   plan(s,e,z){born(s,z);if(!z.up)drop(s,e);},
   idle:(s,e,z)=>!z.up||z.stun>=s.turn,
   act(s,e,z){return controlled(e)||!this.idle(s,e,z);},
   round(s,e,z){if(z.up||s.turn<born(s,z)+1)return;z.up=true;e.spineStage75='B';for(const a of team(s))hurt(s,a,baseAtk(e)*.7,'physical');say(e.name+' 破土而出，衝擊全隊。');}
  },
  /* 龍門 */
  enemy_1246_aslime:{
   text:'【湧出】第一次攻擊傷害 +40%，並攻擊最大 HP 最低的幹員。\n【惡臭】攻擊造成 HP 損失時，目標下一張攻擊牌傷害 -20%。',
   damage:()=>'physical',
   status:(s,e,z)=>z.out?'':'即將從後排湧出',
   target:(s,e,z,list)=>z.out?null:list.slice().sort((a,b)=>a.max-b.max)[0],
   incoming(s,e,z,victim,raw){if(z.out)return;z.fire=true;return {raw:Math.floor(raw*1.4)};},
   afterHit(s,e,z,a,special,loss){if(loss>0&&living(a))a.regionalAttackWeaken=true;},
   round(s,e,z){if(z.fire){delete z.fire;z.out=true;}}
  },
  enemy_1355_mrfly:{
   harmless:true,
   text:'【干擾】不攻擊。在場時，其他敵人受到的法傷 -30%（不疊加）。',
   idleText:'干擾源石技藝 · 不攻擊',
   auraOnce:true,
   aura:(s,e,z,type)=>type==='arts'?.7:1,
   status:(s,e)=>others(s,e).length?'同伴受到的法傷 -30%':'沒有可掩護的同伴',
   idle:()=>true,
   act:(s,e)=>controlled(e)
  },
  enemy_1397_dhtsxt:{
   text:'【拆卸】優先攻擊護盾最多的幹員，命中前奪走其一半護盾。\n【贓物】被擊倒時，全隊各獲得 8% 最大 HP 的護盾，並拿回被奪走的護盾。收容則不會。',
   damage:()=>'physical',
   status:(s,e,z)=>z.loot?'贓物：'+z.loot+' 護盾':'正在物色護盾',
   rich:list=>{const t=list.slice().sort((a,b)=>(b.block||0)-(a.block||0))[0];return t?.block>0?t:null;},
   target(s,e,z,list){return this.rich(list);},
   plan(s,e,z){const t=this.rich(team(s));if(t&&z.eye!==t.uid){z.eye=t.uid;aim(s,e,t);}},
   incoming(s,e,z,victim){const n=Math.floor((victim?.block||0)*.5);if(!(n>0))return;victim.block-=n;e.block=(e.block||0)+n;z.loot=(z.loot||0)+n;},
   down(s,e,z){const list=team(s),share=Math.floor((z.loot||0)/Math.max(1,list.length));for(const a of list)a.block=(a.block||0)+Math.floor(a.max*.08)+share;z.loot=0;say(e.name+' 掉出一地零件，全隊獲得護盾。');}
  },
  /* 汐斯塔 */
  enemy_17003_sabshp:{
   text:'【雲團】完全抵擋第一次受到的物傷或法傷。\n【下班】雲團消失後，攻擊傷害 +25%。',
   damage:()=>'physical',
   init:()=>({cloud:true}),
   stage:z=>z.cloud?'A':'B',
   moves:['Idle_B'],
   status:(s,e,z)=>z.cloud?'雲團會擋下下一次傷害':'雲團已散 · 攻擊 +25%',
   before(s,e,z,raw,type){if(!z.cloud||type==='true')return 1;z.pop=true;return 0;},
   after(s,e,z){if(!z.pop)return;delete z.pop;z.cloud=false;e.spineStage75='B';},
   incoming:(s,e,z,victim,raw)=>z.cloud?undefined:{raw:Math.floor(raw*1.25)}
  },
  enemy_1349_rckshp:{
   text:'【噴出「小個子」】吃飽時（開場即吃飽）普通攻擊傷害 +50%，並噴出 1 隻溫泉「淘氣包」（HP 18%、攻擊 50%）。\n【從不挑食】2 回合後「淘氣包」仍在場，會被吃回：恢復 12% 最大 HP 並再次吃飽，每場最多 2 次。',
   damage:()=>'physical',
   init:()=>({full:true}),
   status:(s,e,z)=>z.full?'吃飽了 · 下次普通攻擊噴出「淘氣包」':z.kid&&(z.ate||0)<2?'第 '+z.eat+' 回合結束時吃回「淘氣包」':'肚子空空',
   incoming(s,e,z,victim,raw,special){if(special||!z.full)return;z.spit=true;return {raw:Math.floor(raw*1.5)};},
   round(s,e,z){if(z.spit){delete z.spit;const id=call(s,e,'enemy_1344_ddlamb',1,1,{hp:.18,atk:.5})[0];if(id){z.full=false;z.kid=id;z.eat=s.turn+2;say(e.name+' 噴出了一隻「淘氣包」。');}return;}
    if(!z.kid)return;const k=s.enemies.find(x=>x.uid===z.kid);if(!living(k)){delete z.kid;return;}if(s.turn<z.eat||(z.ate||0)>=2)return;z.ate=(z.ate||0)+1;k.hp=0;k.mechanicRemoved=true;delete z.kid;z.full=true;e.hp=Math.min(e.max,e.hp+Math.floor(e.max*.12));say(e.name+' 把「淘氣包」吃了回去，恢復 HP。');}
  },
  enemy_17002_flgshp:{
   text:'【集合地點】每回合標記 HP 比例最高的幹員，所有非首領敵人該回合都攻擊該幹員。',
   damage:()=>'physical',
   mark(s,z){if(z.mt!==s.turn||!team(s).some(a=>a.uid===z.mark)){z.mt=s.turn;z.mark=team(s).sort((a,b)=>b.hp/b.max-a.hp/a.max)[0]?.uid;}return team(s).find(a=>a.uid===z.mark)||null;},
   status(s,e,z){const t=team(s).find(a=>a.uid===z.mark);return t?'集合地點：'+opName(t):'';},
   plan(s,e,z){this.mark(s,z);},
   rally(s,e,z){return controlled(e)?null:this.mark(s,z);}
  },
  /* 薩爾貢 */
  enemy_7001_blwzad:{
   text:'【咒印】普通攻擊傷害 -50%，造成 HP 損失時附加 1 層咒印（每人最多 5 層）。每回合結束時，每層造成攻擊 22% 的法傷。擊倒或收容後解除全部咒印。',
   damage:()=>'arts',
   init:()=>({curse:{}}),
   status:(s,e,z)=>{const l=team(s).filter(a=>z.curse?.[a.uid]).map(a=>opName(a)+' '+z.curse[a.uid]+'層');return l.length?'咒印：'+l.join('、'):'尚未施加咒印';},
   incoming:(s,e,z,victim,raw)=>({raw:Math.max(1,Math.floor(raw*.5))}),
   afterHit(s,e,z,a,special,loss){if(!(loss>0)||!a?.uid)return;z.curse??={};z.curse[a.uid]=Math.min(5,(z.curse[a.uid]||0)+1);},
   round(s,e,z){for(const a of team(s)){const n=z.curse?.[a.uid];if(n)hurt(s,a,e.atk*.22*n,'arts');}}
  },
  enemy_10014_sgrich:{
   text:'【裂痕】攻擊傷害 +30%，但每回合結束時失去 20% 最大 HP。\n【寶石飛濺】被擊倒時，對全隊造成攻擊 60% 的物傷（不致死）。自行碎裂或被收容則不會。',
   damage:()=>'physical',
   status:(s,e)=>'再過 '+Math.max(1,Math.ceil(e.hp/Math.max(1,Math.ceil(e.max*.2))))+' 個敵方階段會自行碎裂',
   incoming:(s,e,z,victim,raw)=>({raw:Math.floor(raw*1.3)}),
   round(s,e){e.hp=Math.max(0,e.hp-Math.ceil(e.max*.2));if(e.hp<=0){e.down337=true;say(e.name+' 裂痕擴大，自行碎裂。');}},
   down(s,e){for(const a of team(s))graze(s,a,baseAtk(e)*.6,'physical');say(e.name+' 碎裂，寶石四處飛濺。');}
  },
  enemy_7011_paki:{
   text:'【閃爍步法】同一回合內，同一名幹員從第 2 張攻擊牌起，造成的物傷與法傷 -50%。\n【連刺】普通攻擊改為攻擊 DEF 最低的幹員 2 次，每次造成 60% 傷害。',
   damage:()=>'physical',
   read(s,z){return z.byT===s.turn?z.by||{}:{};},
   status(s,e,z){const l=team(s).filter(a=>this.read(s,z)[a.uid]!=null).map(opName);return l.length?'已看穿：'+l.join('、')+'（傷害減半）':'尚未看穿任何人';},
   before(s,e,z,raw,type,a){delete z.cur;if(type==='true'||!a?.uid)return 1;z.cur=a.uid;const seq=this.read(s,z)[a.uid];return seq!=null&&seq!==(s.operatorSeq??0)?.5:1;},
   after(s,e,z){if(!z.cur)return;if(z.byT!==s.turn){z.byT=s.turn;z.by={};}z.by[z.cur]??=s.operatorSeq??0;delete z.cur;},
   target:(s,e,z,list)=>list.slice().sort((a,b)=>(a.def||0)-(b.def||0))[0],
   incoming(s,e,z,victim,raw,special){if(!special)return {raw:Math.max(1,Math.floor(raw*.6)),hits75:2,splash:0};}
  },
  /* 卡西米爾 */
  enemy_4002_syokai:{
   harmless:true,
   text:'【貨箱】不攻擊。被擊倒時，全隊各獲得 10% 最大 HP 的護盾。\n【飛離】第 3 回合結束時離場。',
   idleText:'運送貨箱 · 不攻擊',
   status:(s,e,z)=>'第 '+(born(s,z)+2)+' 回合結束時飛離',
   plan(s,e,z){born(s,z);},
   idle:()=>true,
   act:(s,e)=>controlled(e),
   round(s,e,z){if(s.turn<born(s,z)+2)return;leave(e);say(e.name+' 帶著貨箱飛走了。');},
   down(s,e){for(const a of team(s))a.block=(a.block||0)+Math.floor(a.max*.1);say(e.name+' 掉下貨箱，全隊獲得護盾。');}
  },
  enemy_1214_mtrmgc:{
   text:'【灼燃彈】持有彈藥時，普通攻擊傷害 +30%，造成 HP 損失時附加 2 層灼燒，並用掉彈藥。\n【裝填】沒有彈藥且整回合未受傷時，回合結束時重新裝填。',
   damage:()=>'arts',
   init:()=>({ammo:1}),
   status:(s,e,z)=>z.ammo?'灼燃彈已上膛':z.hitT===s.turn?'彈藥用盡 · 本回合無法裝填':'彈藥用盡 · 沒受傷就會裝填',
   incoming(s,e,z,victim,raw,special){if(special||!z.ammo)return;z.fire=true;return {raw:Math.floor(raw*1.3)};},
   afterHit(s,e,z,a,special,loss){if(z.fire&&loss>0)inflict(a,'burn',2);},
   after(s,e,z,loss){if(loss>0)z.hitT=s.turn;},
   round(s,e,z){if(z.fire){delete z.fire;z.ammo=0;}else if(!z.ammo&&z.hitT!==s.turn){z.ammo=1;say(e.name+' 重新裝填了灼燃彈。');}}
  },
  /* 謝拉格 */
  enemy_1303_mhshep:{
   text:'【休憩】開場不攻擊。\n【臨戰】任一角獸受傷時，全體角獸醒來，攻擊傷害 +40%。第 4 回合起會自行醒來。',
   idleText:'休憩中 · 不攻擊',
   wake:true,
   damage:()=>'physical',
   status:(s,e,z)=>z.awake?'臨戰 · 攻擊 +40%':'休憩中',
   plan(s,e,z){if(s.turn>=born(s,z)+3)z.awake=true;},
   after(s,e,z,loss){if(!(loss>0)||z.awake)return;for(const o of s.enemies)if(o.species===e.species&&living(o)&&o.uid!==e.uid)Z(o).awake=true;z.awake=true;say('角獸受到驚擾，進入臨戰狀態。');},
   idle:(s,e,z)=>!z.awake,
   act:(s,e,z)=>controlled(e)||!!z.awake,
   incoming:(s,e,z,victim,raw)=>z.awake?{raw:Math.floor(raw*1.4)}:undefined
  },
  enemy_10132_pyceat:{
   text:'【吞食】飢餓時，每回合結束時吃掉 1 名 HP 低於 40% 的一般敵人，恢復 20% 最大 HP 並吃飽。\n【飽食重擊】吃飽後的下一次普通攻擊波及 3 人（副目標傷害減半），傷害 +30%，之後恢復飢餓。',
   damage:()=>'physical',
   stage:z=>z.full?'B':'A',
   moves:stage=>stage==='B'?['Skill']:['Idle_A'],
   prey:(s,e)=>others(s,e).filter(o=>!o.elite&&!bossy(o)&&o.hp/o.max<.4).sort((a,b)=>a.hp-b.hp)[0],
   status(s,e,z){const t=!z.full&&this.prey(s,e);return z.full?'吃飽了 · 下次普通攻擊波及 3 人':t?'盯上了 '+t.name:'飢餓中';},
   incoming(s,e,z,victim,raw,special){if(special||!z.full)return;z.swing=true;return {raw:Math.floor(raw*1.3),splash:3};},
   round(s,e,z){if(z.swing){delete z.swing;z.full=false;e.spineStage75='A';}if(z.full)return;const t=this.prey(s,e);if(!t)return;leave(t);z.full=true;e.spineStage75='B';e.hp=Math.min(e.max,e.hp+Math.floor(e.max*.2));say(e.name+' 吃掉了 '+t.name+'。');}
  },
  enemy_1415_mmkabi:{
   text:'【緩步】每 2 回合普通攻擊一次，傷害 +70%，波及 2 人（副目標傷害減半）。\n【大摔一跤】同一回合受到 4 次傷害或被破韌時：取消蓄力、本回合不行動，其他敵人失去 12% 最大 HP（首領 3%，不致死）。下回合不會再觸發。',
   idleText:(s,e,z)=>z.trip>=s.turn?'摔倒 · 本回合不行動':'緩步前進 · 下回合攻擊',
   damage:()=>'physical',
   moves:stage=>stage==='B'?['Skill_Begin','Skill_Loop']:['Skill_End'],
   slow:(s,e,z)=>!due(s,e)&&(s.turn-born(s,z))%2===0,
   status(s,e,z){return z.trip>=s.turn?'摔倒中':z.trip===s.turn-1?'剛爬起來 · 不會再摔':'絆倒 '+sameTurn(s,z,'hit')+'/4';},
   fall(s,e,z){if(z.trip>=s.turn-1)return;z.trip=s.turn;e.spineStage75='B';drop(s,e);rest(e);scorch(s,e,.12);say(e.name+' 大摔一跤，壓到了身旁的同伴。');},
   after(s,e,z,loss){if(!(loss>0)||e.hp<=0)return;if(addTurn(s,z,'hit',1)>=4||e.special?.solved)this.fall(s,e,z);},
   plan(s,e,z){born(s,z);if(e.special?.solved)this.fall(s,e,z);},
   idle(s,e,z){return z.trip>=s.turn||this.slow(s,e,z);},
   act(s,e,z){return controlled(e)||!this.idle(s,e,z);},
   incoming(s,e,z,victim,raw,special){if(!special)return {raw:Math.floor(raw*1.7),splash:2};},
   round(s,e,z){if(z.trip>=s.turn)e.spineStage75='A';}
  },
  /* 敘拉古 */
  enemy_1353_esabr:{
   text:'【能量】每次受到傷害 +1 點。\n【過載】達 4 點時過載至下回合結束：受到的物傷與法傷 -30%，攻擊傷害 +50%。之後能量歸零。',
   damage:()=>'physical',
   init:()=>({energy:0}),
   status:(s,e,z)=>z.over?'過載中 · 至第 '+z.over+' 回合結束':'能量 '+(z.energy||0)+'/4',
   before:(s,e,z,raw,type)=>z.over&&type!=='true'?.7:1,
   after(s,e,z,loss){if(z.over||!(loss>0)||e.hp<=0)return;z.energy=(z.energy||0)+1;if(z.energy>=4){z.over=s.turn+1;say(e.name+' 能量達到上限，進入過載。');}},
   incoming:(s,e,z,victim,raw)=>z.over?{raw:Math.floor(raw*1.5)}:undefined,
   round(s,e,z){if(z.over&&s.turn>=z.over){delete z.over;z.energy=0;}}
  },
  enemy_10104_mjcbln:{
   text:'【吹氣球】在地面時不攻擊；回合結束時升空，獲得 20% 最大 HP 的護盾，每場最多 2 次。本回合受到最大 HP 20% 以上的傷害則無法升空。\n【懸浮】升空後開始攻擊，傷害 +20%，受到的物傷 -40%。護盾被打破時落地。氣球用完後改在地面攻擊。',
   idleText:'吹氣球 · 不攻擊',
   damage:()=>'physical',
   stage:z=>z.fly?'B':'A',
   moves:stage=>stage==='B'?['Takeoff']:['Down'],
   status:(s,e,z)=>z.fly?'懸浮中 · 打破護盾就會落下':(z.used||0)>=2?'氣球用完了':sameTurn(s,z,'hit')>=e.max*.2?'氣球吹破了':'吹氣球中 · 即將升空',
   before:(s,e,z,raw,type)=>z.fly&&type==='physical'?.6:1,
   after(s,e,z,loss){if(e.hp<=0)return;if(z.fly){z.sh=Math.max(0,e.block||0);if(z.sh<=0){z.fly=false;z.pop=s.turn;e.spineStage75='A';rest(e);say(e.name+' 的氣球破了，落回地面。');}return;}if(loss>0)addTurn(s,z,'hit',loss);},
   idle:(s,e,z)=>!z.fly&&(z.used||0)<2,
   act(s,e,z){return controlled(e)||!this.idle(s,e,z);},
   incoming:(s,e,z,victim,raw)=>z.fly?{raw:Math.floor(raw*1.2)}:undefined,
   round(s,e,z){if(z.fly){e.block=Math.max(e.block||0,z.sh||0);return;}if((z.used||0)>=2||z.pop===s.turn||sameTurn(s,z,'hit')>=e.max*.2)return;z.fly=true;z.used=(z.used||0)+1;e.block=Math.floor(e.max*.2);z.sh=e.block;e.spineStage75='B';say(e.name+' 乘著氣球升空。');}
  },
  /* 哥倫比亞 */
  enemy_4003_pbank:{
   harmless:true,
   text:'【供電】不攻擊。被擊倒時獲得 1 AP；在敵方行動時倒下則於下回合獲得。\n【自行離開】第 2 回合結束時離場。',
   idleText:'自動行駛 · 不攻擊',
   status:(s,e,z)=>'第 '+(born(s,z)+1)+' 回合結束時開走',
   plan(s,e,z){born(s,z);},
   idle:()=>true,
   act:(s,e)=>controlled(e),
   round(s,e,z){if(s.turn<born(s,z)+1)return;leave(e);say(e.name+' 沒人攔住，自己開走了。');},
   down(s,e){if(s.phase==='enemy')(s.b25AP??=[]).push({turn:s.turn+1,n:1});else s.energy=Math.min(10,(s.energy||0)+1);say(e.name+' 釋放電力，獲得 1 AP。');}
  },
  enemy_10148_nsmos:{
   text:'【持續吸力】普通攻擊改為對同一目標攻擊 3 次，每次造成 40% 傷害。\n【吸取技力】每第 2 次普通攻擊造成 HP 損失時，下回合 AP -1（不疊加）。',
   damage:()=>'physical',
   init:()=>({n:0}),
   status:(s,e,z)=>(z.n||0)%2?'下一次普通攻擊使下回合 AP -1':'集塵中',
   incoming(s,e,z,victim,raw,special){delete z.suck;if(special)return;z.n=(z.n||0)+1;if(z.n%2===0)z.suck=true;return {raw:Math.max(1,Math.floor(raw*.4)),hits75:3,splash:0};},
   afterHit(s,e,z,a,special,loss){if(!z.suck||!(loss>0))return;delete z.suck;s.b25AP??=[];if(s.b25AP.some(x=>x.turn===s.turn+1&&x.n<0))return;s.b25AP.push({turn:s.turn+1,n:-1});say(e.name+' 吸走了技力：下回合 AP -1。');}
  },
  enemy_10149_nscan:{
   text:'【加速】不攻擊，每回合結束時 +1 格並失去 6% 最大 HP；開場 1 格。受到控制時歸零。\n【全速衝撞】滿 2 格後的下一次普通攻擊清除目標全部護盾，造成 210% 傷害，並波及 1 人（傷害減半）。之後重新加速。',
   idleText:(s,e,z)=>z.sp===1?'加速中 · 下回合衝撞':'加速中 · 不攻擊',
   damage:()=>'physical',
   init:()=>({sp:1}),
   status:(s,e,z)=>z.sp>=2?'加速已滿 · 下次攻擊衝撞':'加速 '+(z.sp||0)+'/2',
   idle:(s,e,z)=>!(z.sp>=2)&&!due(s,e),
   act(s,e,z){return controlled(e)||!this.idle(s,e,z);},
   begin(s,e,z){if(controlled(e))z.sp=0;},
   incoming(s,e,z,victim,raw,special){if(special||!(z.sp>=2))return;z.ram=true;if(victim)victim.block=0;return {raw:Math.floor(raw*2.1),splash:2};},
   round(s,e,z){e.hp=Math.max(1,e.hp-Math.floor(e.max*.06));if(z.ram){delete z.ram;z.sp=0;}else z.sp=Math.min(2,(z.sp||0)+1);}
  },
  enemy_1402_tgshd:{
   text:'【反向追蹤】攻擊牠的幹員會暴露至本回合結束：所有敵人對其傷害 +25%，牠也優先攻擊暴露的幹員。',
   damage:()=>'physical',
   seen:(s,z)=>z.exT===s.turn?z.ex||[]:[],
   status(s,e,z){const l=team(s).filter(a=>this.seen(s,z).includes(a.uid)).map(opName);return l.length?'已暴露：'+l.join('、'):'正在追蹤攻擊者';},
   after(s,e,z,loss,type,a){if(!a?.uid||!team(s).some(x=>x.uid===a.uid))return;if(z.exT!==s.turn){z.exT=s.turn;z.ex=[];}if(!z.ex.includes(a.uid))z.ex.push(a.uid);aim(s,e,this.target(s,e,z,team(s)));},
   target(s,e,z,list){return list.filter(a=>this.seen(s,z).includes(a.uid)).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0]||null;},
   press(s,e,z,victim){return this.seen(s,z).includes(victim?.uid)?1.25:1;}
  },
  /* 維多利亞 */
  enemy_10021_vtcar:{
   harmless:true,
   text:'【運輸】不攻擊。每回合結束時，其他非首領敵人獲得 8% 最大 HP 的護盾。\n【脫軌】被擊倒時，其他非首領敵人跳過下一次普通行動。收容則不會。',
   idleText:'運送貨物 · 不攻擊',
   status:(s,e)=>others(s,e).length?'擊倒它可暈眩同伴':'空車行駛',
   idle:()=>true,
   act:(s,e)=>controlled(e),
   round(s,e){for(const o of others(s,e))if(!bossy(o))o.block=(o.block||0)+Math.floor(o.max*.08);},
   down(s,e){const l=others(s,e).filter(o=>!bossy(o)&&!o.immuneStun);for(const o of l)o.skipNextOrdinaryAction=true;if(l.length)say(e.name+' 脫軌撞向四周，其他敵人陷入暈眩。');}
  },
  enemy_10024_vtstrn:{
   text:'【撿拾裝備】其他敵人被擊倒時，獲得 20% 最大 HP 的護盾，之後受到的物傷與法傷 -25%。每場 1 次。\n【蓄力重擊】每第 2 次普通攻擊傷害 +40%，並波及 2 人（副目標傷害減半）。',
   damage:()=>'physical',
   init:()=>({n:0,dead:0}),
   tally(s,e,z){const k=fallen(s,e);if(k<=(z.dead||0))return;z.dead=k;if(z.gear)return;z.gear=true;e.block=(e.block||0)+Math.floor(e.max*.2);say(e.name+' 撿起了一件裝備。');},
   status:(s,e,z)=>((z.n||0)%2?'下一次普通攻擊：蓄力重擊':'蓄力中')+(z.gear?' · 持有裝備':''),
   plan(s,e,z){this.tally(s,e,z);},
   begin(s,e,z){this.tally(s,e,z);},
   before:(s,e,z,raw,type)=>z.gear&&type!=='true'?.75:1,
   incoming(s,e,z,victim,raw,special){if(special)return;z.n=(z.n||0)+1;if(z.n%2===0)return {raw:Math.floor(raw*1.4),splash:2};}
  },
  enemy_1274_stmram:{
   text:'【蒸汽過壓】HP 降到一半以下時，普通攻擊改為連撞 2 次，每次造成 75% 傷害，並免疫暈眩與束縛。',
   damage:()=>'physical',
   rage(s,e,z){if(!z.hot&&e.hp<=e.max/2){z.hot=true;say(e.name+' 蒸汽過壓，火力全開。');}if(z.hot){delete e.skipNextOrdinaryAction;delete e.skipNextControllableAction;}},
   status:(s,e,z)=>z.hot||e.hp<=e.max/2?'蒸汽過壓 · 連撞 2 次':'蒸汽蓄壓中',
   plan(s,e,z){this.rage(s,e,z);},
   begin(s,e,z){this.rage(s,e,z);},
   incoming(s,e,z,victim,raw,special){if(z.hot&&!special)return {raw:Math.max(1,Math.floor(raw*.75)),hits75:2,splash:0};}
  },
  /* 伊比利亞 */
  enemy_10216_kltwhp:{
   text:'【套索】攻擊造成 HP 損失時纏住目標（同時 1 人）。每回合結束時，被纏住的幹員受到攻擊 35% 的物傷，下一張攻擊牌傷害 -20%。\n【失活】受到法傷時鬆開套索，本回合不行動，受到的傷害 +25%；下回合不會再失活。',
   idleText:'失活 · 本回合不行動',
   damage:()=>'physical',
   stage:z=>z.off?'B':'A',
   moves:stage=>stage==='B'?['A_Skill_End']:['B_Revive'],
   bound:(s,z)=>team(s).find(a=>a.uid===z.tie),
   status(s,e,z){const t=this.bound(s,z);return z.off?'已失活':t?'纏住了 '+opName(t):'揮舞枝條';},
   before:(s,e,z)=>z.off?1.25:1,
   after(s,e,z,loss,type){if(z.off||type!=='arts'||!(loss>0)||e.hp<=0||s.turn<=(z.safe||0))return;z.off=true;delete z.tie;e.spineStage75='B';rest(e);say(e.name+' 失去活性，鬆開了套索。');},
   idle:(s,e,z)=>!!z.off,
   act:(s,e,z)=>controlled(e)||!z.off,
   afterHit(s,e,z,a,special,loss){if(loss>0&&living(a)&&!this.bound(s,z))z.tie=a.uid;},
   round(s,e,z){if(z.off){z.off=false;z.safe=s.turn+1;e.spineStage75='A';return;}const t=this.bound(s,z);if(!t)return;hurt(s,t,e.atk*.35,'physical');if(living(t))t.regionalAttackWeaken=true;}
  },
  enemy_2022_syzeni:{
   text:'【固守】登場後前 2 回合，受到的物傷與法傷 -40%，攻擊傷害 -30%。\n【鑿石】之後攻擊傷害 +25%，受到的物傷與法傷 +15%。',
   damage:()=>'physical',
   shell:(s,z)=>s.turn<=born(s,z)+1,
   status(s,e,z){return this.shell(s,z)?'固守 · 至第 '+(born(s,z)+1)+' 回合':'鑿石 · 防備鬆懈';},
   plan(s,e,z){born(s,z);},
   before(s,e,z,raw,type){return type==='true'?1:this.shell(s,z)?.6:1.15;},
   incoming(s,e,z,victim,raw){return {raw:Math.max(1,Math.floor(raw*(this.shell(s,z)?.7:1.25)))};}
  },
  enemy_2023_sypult:{
   text:'【投嗣】攻擊造成 HP 損失時，回合結束時召出 1 隻注亡擬嗣（HP 9%、攻擊 40%），最多同時 2 隻、每場 4 隻。',
   damage:()=>'physical',
   status:(s,e)=>'場上擬嗣 '+s.enemies.filter(x=>living(x)&&x.owner337===e.uid).length+'/2',
   afterHit(s,e,z,a,special,loss){if(loss>0)z.lay=true;},
   round(s,e,z){if(!z.lay)return;delete z.lay;if((z.laid||0)>=4)return;if(call(s,e,'enemy_2024_synut',1,2,{hp:.09,atk:.4}).length){z.laid=(z.laid||0)+1;say(e.name+' 留下了一隻注亡擬嗣。');}}
  },
  enemy_2024_synut:{
   text:'【侵蝕】攻擊造成 HP 損失時，附加 1 層腐蝕。\n【流逝】每回合結束時失去 34% 最大 HP。',
   damage:()=>'physical',
   status:(s,e)=>'再過 '+Math.max(1,Math.ceil(e.hp/Math.max(1,Math.ceil(e.max*.34))))+' 個敵方階段消逝',
   afterHit(s,e,z,a,special,loss){if(loss>0)inflict(a,'corrosion',1);},
   round(s,e){e.hp=Math.max(0,e.hp-Math.ceil(e.max*.34));if(e.hp<=0)leave(e);}
  },
  enemy_10218_klxl:{
   text:'【薰香】普通攻擊消耗 1 層基質，傷害 +30%；造成 HP 損失時，該幹員在本回合與下回合結束時各受到攻擊 35% 的法傷。沒有基質時傷害 -40%。\n【塑能基質】開場 4 層。每回合結束時 +1 層，其他敵人被擊倒時 +2 層，受到法傷時 -1 層。\n【過載癱瘓】超過 5 層時失去全部層數，跳過一次行動。',
   idleText:'過載癱瘓 · 本回合不行動',
   damage:()=>'arts',
   init:()=>({stacks:4,dead:0}),
   moves:stage=>stage==='B'?['Stun_Begin','Stun_Loop','Stun_End']:['Idle'],
   gain(s,e,z,n,turn){z.stacks=(z.stacks||0)+n;if(z.stacks<=5)return;z.stacks=0;z.para=turn;e.spineStage75='B';drop(s,e);if(turn===s.turn)rest(e);say(e.name+' 基質過載，陷入癱瘓。');},
   tally(s,e,z,turn){const k=fallen(s,e),n=k-(z.dead||0);if(n<=0)return;z.dead=k;this.gain(s,e,z,2*n,turn);},
   status(s,e,z){const t=z.smoke&&team(s).find(a=>a.uid===z.smoke.u);return (z.para>=s.turn?'癱瘓中 · ':'')+'塑能基質 '+(z.stacks||0)+'/5'+(t?' · 薰香 '+opName(t):'');},
   plan(s,e,z){this.tally(s,e,z,s.turn);},
   begin(s,e,z){this.tally(s,e,z,s.turn);},
   after(s,e,z,loss,type){if(type==='arts'&&loss>0&&e.hp>0&&z.stacks>0)z.stacks--;},
   idle:(s,e,z)=>z.para>=s.turn,
   act:(s,e,z)=>controlled(e)||!(z.para>=s.turn),
   incoming(s,e,z,victim,raw,special){if(special)return;if(!(z.stacks>0))return {raw:Math.max(1,Math.floor(raw*.6))};z.burn=true;return {raw:Math.floor(raw*1.3)};},
   afterHit(s,e,z,a,special,loss){if(z.burn&&loss>0&&living(a))z.smoke={u:a.uid,n:2};},
   round(s,e,z){if(z.burn){delete z.burn;z.stacks=Math.max(0,z.stacks-1);}const t=z.smoke&&team(s).find(a=>a.uid===z.smoke.u);if(t){hurt(s,t,e.atk*.35,'arts');if(--z.smoke.n<=0)delete z.smoke;}else delete z.smoke;
    if(z.para>=s.turn){delete z.para;e.spineStage75='A';return;}this.gain(s,e,z,1,s.turn+1);}
  },
  /* 薩米 */
  enemy_10065_ftzlc:{
   text:'【引燃】受到法傷時被點燃：攻擊傷害 +30%，造成 HP 損失時附加 1 層灼燒。\n【爆燃】點燃後被擊倒時爆炸：其他敵人失去 20% 最大 HP（首領 5%），全隊受到攻擊 50% 的法傷（皆不致死）。',
   damage:(s,e,z)=>z.lit?'arts':'physical',
   stage:z=>z.lit?'2':'A',
   moves:['1to2'],
   status:(s,e,z)=>z.lit?'燃燒中 · 倒下會爆炸':'尚未點燃',
   after(s,e,z,loss,type){if(z.lit||type!=='arts'||!(loss>0))return;z.lit=true;e.spineStage75='2';},
   incoming:(s,e,z,victim,raw)=>z.lit?{raw:Math.floor(raw*1.3)}:undefined,
   afterHit(s,e,z,a,special,loss){if(z.lit&&loss>0)inflict(a,'burn',1);},
   down(s,e,z){if(!z.lit)return;scorch(s,e,.2);for(const a of team(s))graze(s,a,baseAtk(e)*.5,'arts');say(e.name+' 帶著火焰爆開，波及全場。');}
  },
  enemy_2134_shrshep:{
   text:'【施洗】攻擊造成 HP 損失時，附加 1 層神經損傷。\n【退避】每回合首次受傷後，本回合之後受到的物傷 -50%。',
   damage:()=>'arts',
   status:(s,e,z)=>z.back===s.turn?'已退到後方 · 受到的物傷 -50%':'尚未退避',
   before:(s,e,z,raw,type)=>type==='physical'&&z.back===s.turn?.5:1,
   after(s,e,z,loss){if(loss>0&&e.hp>0)z.back=s.turn;},
   afterHit(s,e,z,a,special,loss){if(loss>0)inflict(a,'neural',1);}
  },
  enemy_10070_ftkbtt:{
   text:'【伏擊】整回合未受傷時，普通攻擊傷害 +50%。\n【灰燼】普通攻擊波及 2 人，副目標傷害減半。',
   damage:()=>'arts',
   stage:()=>'A',
   moves:stage=>stage==='base'?['A_Die']:['A_Idle'],
   status:(s,e,z)=>z.seen===s.turn?'已現形':'偽裝中 · 沒被識破會伏擊',
   after(s,e,z,loss){if(!(loss>0)||e.hp<=0||z.seen===s.turn)return;z.seen=s.turn;e.spineStage75='base';},
   incoming(s,e,z,victim,raw,special){if(!special)return {raw:Math.floor(raw*(z.seen===s.turn?1:1.5)),splash:2};},
   round(s,e){e.spineStage75='A';}
  },
  enemy_2135_shkrbt:{
   text:'【聆風】攻擊本回合最後一名打中牠的幹員。\n【反擊】該幹員本回合每打中牠 1 次，這次攻擊傷害 +15%，最多 +60%。',
   damage:()=>'physical',
   prey(s,z){return z.pt===s.turn?team(s).find(a=>a.uid===z.prey)||null:null;},
   power(s,z){return this.prey(s,z)?1+.15*Math.min(4,z.cnt?.[z.prey]||0):1;},
   status(s,e,z){const t=this.prey(s,z);return t?'盯上 '+opName(t)+'（+'+Math.round((this.power(s,z)-1)*100)+'%）':'聆聽風聲';},
   after(s,e,z,loss,type,a){if(!a?.uid||!team(s).some(x=>x.uid===a.uid))return;if(z.pt!==s.turn){z.pt=s.turn;z.cnt={};}z.prey=a.uid;z.cnt[a.uid]=(z.cnt[a.uid]||0)+1;aim(s,e,this.prey(s,z));},
   target(s,e,z){return this.prey(s,z);},
   incoming(s,e,z,victim,raw){const t=this.prey(s,z);if(t&&victim?.uid===t.uid)return {raw:Math.floor(raw*this.power(s,z)+1e-6)};}
  },
  /* 卡茲戴爾 */
  enemy_1365_spnwiz:{
   text:'【時空亂流】首次將被擊倒時，若有其他敵人在場，保留 1 HP 並暫時不攻擊、免疫物傷與法傷；回合結束時以 35% 最大 HP 回歸。',
   idleText:'時空亂流中 · 不行動',
   damage:()=>'arts',
   moves:stage=>stage==='B'?['Die']:['Revive'],
   cover:(s,e)=>others(s,e).some(o=>!o.e337?.drift),
   status(s,e,z){return z.drift?(this.cover(s,e)?'時空亂流中 · 本回合結束時回歸':'亂流消散 · 可以攻擊'):z.gone?'已無法再次躲避':'隨時能躲入亂流';},
   before(s,e,z,raw,type){return z.drift&&type!=='true'&&this.cover(s,e)?0:1;},
   limit(s,e,z,loss){if(!z.gone&&loss>=e.hp&&this.cover(s,e)){z.esc=true;return Math.max(0,e.hp-1);}return loss;},
   after(s,e,z){if(!z.esc)return;delete z.esc;z.gone=true;z.drift=true;e.hp=1;e.block=0;e.spineStage75='B';drop(s,e);rest(e);say(e.name+' 躲入了時空亂流。');},
   idle:(s,e,z)=>!!z.drift,
   act:(s,e,z)=>controlled(e)||!z.drift,
   round(s,e,z){if(!z.drift)return;z.drift=false;e.hp=Math.max(1,Math.floor(e.max*.35));e.spineStage75='A';say(e.name+' 從時空亂流中回歸。');}
  },
  enemy_1361_dthrow:{
   text:'【延時彈】普通攻擊傷害 -50%，並留下延時彈：下回合結束時爆炸，對該幹員造成攻擊 90% 的物傷，其他幹員 35%。擊倒或收容後拆除。',
   damage:()=>'physical',
   status:(s,e,z)=>{const l=(z.bombs||[]).map(b=>{const a=team(s).find(x=>x.uid===b.u);return a?opName(a)+'（第 '+b.t+' 回合爆炸）':null;}).filter(Boolean);return l.length?'延時彈：'+l.join('、'):'裝填中';},
   incoming(s,e,z,victim,raw){z.aim=victim?.uid;return {raw:Math.max(1,Math.floor(raw*.5))};},
   round(s,e,z){const now=(z.bombs||[]).filter(b=>b.t<=s.turn);z.bombs=(z.bombs||[]).filter(b=>b.t>s.turn);if(z.aim){z.bombs.push({u:z.aim,t:s.turn+1});delete z.aim;}
    for(const b of now){if(!team(s).some(a=>a.uid===b.u))continue;for(const a of team(s))hurt(s,a,e.atk*(a.uid===b.u?.9:.35),'physical');say(e.name+' 的延時彈爆炸了。');}}
  },
  enemy_1275_dwlock:{
   text:'【鎖定】鎖定 ATK 最高的幹員。每回合結束時對其造成攻擊 25% 的法傷，進度 +1（開場為 1）。普通攻擊傷害 -25%。\n【死亡之眼】進度滿 3 時，對全隊造成攻擊 45% 的法傷，被鎖定的幹員附加 1 層神經損傷，之後重新鎖定。\n【打斷】每次受到最大 HP 10% 以上的單次傷害，進度 -1；受控制的回合進度不增加。',
   damage:()=>'arts',
   init:()=>({n:1}),
   lock(s,z){let t=team(s).find(a=>a.uid===z.eye);if(!t){t=team(s).sort((a,b)=>b.atk-a.atk)[0];z.eye=t?.uid;}return t||null;},
   status(s,e,z){const t=team(s).find(a=>a.uid===z.eye);return (t?'鎖定 '+opName(t)+' · ':'')+'死亡之眼 '+(z.n||0)+'/3';},
   plan(s,e,z){this.lock(s,z);},
   after(s,e,z,loss){if(e.hp>0&&loss>=e.max*.1&&z.n>0){z.n--;say(e.name+' 的施法被打斷，進度 -1。');}},
   begin(s,e,z){if(controlled(e))z.held=s.turn;},
   incoming(s,e,z,victim,raw,special){if(!special)return {raw:Math.max(1,Math.floor(raw*.75))};},
   round(s,e,z){if(z.held===s.turn)return;const t=this.lock(s,z);if(t)hurt(s,t,e.atk*.25,'arts');z.n=(z.n||0)+1;if(z.n<3)return;z.n=0;delete z.eye;for(const a of team(s))hurt(s,a,e.atk*.45,'arts');if(t)inflict(t,'neural',1);say(e.name+' 釋放了死亡之眼。');}
  },
  enemy_1363_spnshd:{
   text:'【遲滯】攻擊牠的幹員，下一張攻擊牌傷害 -20%。\n【血珀】被擊倒時，其他非首領敵人各恢復 15% 最大 HP。收容則不會。',
   damage:()=>'physical',
   status:(s,e)=>others(s,e).length?'倒下時會治療同伴':'',
   after(s,e,z,loss,type,a){const t=a?.uid&&team(s).find(x=>x.uid===a.uid);if(t)t.regionalAttackWeaken=true;},
   down(s,e){const l=others(s,e).filter(o=>!bossy(o));for(const o of l)o.hp=Math.min(o.max,o.hp+Math.floor(o.max*.15));if(l.length)say(e.name+' 留下血珀，同伴恢復了 HP。');}
  },

  /* ===== claude345lore ===== */
  /* 薩米 */
  enemy_10002_trtrsl:{
   text:'【閃光】不攻擊。首次受傷時，使攻擊者下一張攻擊牌傷害 -20%。\n【挖地逃跑】首次受傷的下一回合結束時逃走，未受傷則在第 4 回合結束時離開。逃走前擊倒，全隊恢復 6% 最大 HP。',
   harmless:true,
   idleText:'背著漿果散步 · 不攻擊',
   moves:['Skill_Begin','Skill_Loop','Skill_End'],
   status:(s,e,z)=>z.flash?'第 '+(z.flash+1)+' 回合結束時逃走':'還沒受驚',
   plan(s,e,z){born(s,z);},
   idle:()=>true,
   act:(s,e)=>controlled(e),
   after(s,e,z,loss,type,a){if(!(loss>0)||z.flash||e.hp<=0)return;z.flash=s.turn;e.spineStage75='B';const t=a&&team(s).find(x=>x.uid===a.uid);if(t)t.regionalAttackWeaken=true;say(e.name+' 發出強烈閃光，準備挖地逃跑。');},
   round(s,e,z){if(z.flash?s.turn<=z.flash:s.turn<born(s,z)+3)return;leave(e);say(e.name+' 挖地逃走了。');},
   down(s,e){feast(s,.06);say(e.name+' 掉落漿果，全隊恢復 6% 最大 HP。');}
  },
  enemy_10003_trwlpl:{
   text:'【吞食】攻擊傷害 -60%，造成 HP 損失時吞下目標，使其下回合暈眩。\n【消化】吞食後 2 回合不攻擊，受到的傷害 +25%；每回合結束時對被吞的幹員造成攻擊 40% 的法傷（不致死），自身恢復 4% 最大 HP。同一回合受到最大 HP 12% 以上的傷害，會吐出幹員並解除暈眩。',
   idleText:'消化中 · 不攻擊',
   damage:()=>'physical',
   moves:stage=>stage==='B'?['Attack_Begin','Attack_Idle']:['Attack_End'],
   meal:(s,z)=>z.eat?team(s).find(a=>a.uid===z.eat.u)||null:null,
   status(s,e,z){const t=this.meal(s,z);return z.eat?'消化 '+(t?opName(t):'獵物')+'中 · 本回合再受到 '+Math.max(0,Math.ceil(e.max*.12-sameTurn(s,z,'hit')))+' 傷害就會吐出來':'飢餓中';},
   before:(s,e,z)=>z.eat?1.25:1,
   after(s,e,z,loss){if(!z.eat||!(loss>0))return;if(addTurn(s,z,'hit',loss)<e.max*.12)return;const t=this.meal(s,z);if(t&&z.eat.st&&t.stunnedTurn===s.turn)delete t.stunnedTurn;delete z.eat;z.rest=s.turn;e.spineStage75='A';if(e.hp>0)say(e.name+' 把'+(t?opName(t):'獵物')+'吐了出來。');},
   idle:(s,e,z)=>!!z.eat||z.rest===s.turn,
   act(s,e,z){return controlled(e)||!this.idle(s,e,z);},
   incoming:(s,e,z,victim,raw)=>({raw:Math.max(1,Math.floor(raw*.4))}),
   afterHit(s,e,z,a,special,loss){if(!(loss>0)||z.eat||!living(a))return;z.eat={u:a.uid,t:s.turn,st:(a.stunnedTurn||0)<s.turn+1};stun(s,a);e.spineStage75='B';drop(s,e,s.turn+3);say(e.name+' 吞下了'+opName(a)+'。');},
   round(s,e,z){if(!z.eat||s.turn<=z.eat.t)return;const t=this.meal(s,z);if(t)graze(s,t,e.atk*.4,'arts');e.hp=Math.min(e.max,e.hp+Math.floor(e.max*.04));if(!t||s.turn>=z.eat.t+2){delete z.eat;e.spineStage75='A';}}
  },
  enemy_10004_trdiam:{
   text:'【鋼鐵外殼】受到的物傷與法傷 -30%。\n【能量貯備】HP 低於一半時，回合結束時吃掉漿果，恢復 25% 最大 HP（1 次）。\n【搶食】漿果還在時，同一回合受到最大 HP 18% 以上的傷害會打落漿果，全隊恢復 6% 最大 HP。',
   damage:()=>'physical',
   stage:z=>z.fruit?'A':'B',
   init:()=>({fruit:true}),
   moves:stage=>stage==='B'?['Skill_A']:['Idle_A'],
   status:(s,e,z)=>z.fruit?(e.hp<e.max*.5?'即將吃掉漿果':'背著漿果')+' · 本回合再受到 '+Math.max(0,Math.ceil(e.max*.18-sameTurn(s,z,'hit')))+' 傷害就會掉落':'漿果沒有了',
   before:(s,e,z,raw,type)=>type==='true'?1:.7,
   after(s,e,z,loss){if(!(loss>0)||!z.fruit||addTurn(s,z,'hit',loss)<e.max*.18)return;z.fruit=false;e.spineStage75='B';feast(s,.06);say(e.name+' 的漿果被打落，全隊恢復 6% 最大 HP。');},
   round(s,e,z){if(!z.fruit||e.hp>=e.max*.5)return;z.fruit=false;e.spineStage75='B';e.hp=Math.min(e.max,e.hp+Math.floor(e.max*.25));say(e.name+' 吃掉漿果，恢復了 HP。');}
  },

  /* 切爾諾伯格 */
  enemy_1111_ucommd:{
   text:'【突破】攻擊沒有護盾的幹員時，傷害 +35%。\n【遠程武器】偶數回合改為攻擊 DEF 最低的幹員，並波及 2 人（副目標傷害減半）。',
   damage:()=>'physical',
   ranged:s=>s.turn%2===0,
   status(s,e,z){return this.ranged(s)?'遠程武器 · 波及 2 人':'近身突破 · 對無護盾者傷害 +35%';},
   target(s,e,z,list){return this.ranged(s)?list.slice().sort((a,b)=>(a.def||0)-(b.def||0))[0]:null;},
   incoming(s,e,z,victim,raw,special){const r={raw:Math.floor(raw*((victim?.block||0)>0?1:1.35))};if(this.ranged(s)&&!special)r.splash=2;return r;}
  },

  /* 卡西米爾 */
  enemy_1186_bldbld:{
   text:'【割裂】攻擊造成 HP 損失時，附加 1 層流血。\n【回流】登場後第 2 回合結束時消失，使 HP 比例最低的其他敵人恢復 20% 最大 HP（首領 6%）。\n【活性化】場上沒有其他敵人時不會回流，攻擊傷害每回合 +15%，最多 +45%。',
   damage:()=>'physical',
   host:(s,e)=>others(s,e).filter(o=>o.species!==e.species).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0]||null,
   status(s,e,z){const t=this.host(s,e);return t?'第 '+(born(s,z)+1)+' 回合結束時融入 '+t.name:'活性化 · 攻擊 +'+Math.round((z.heat||0)*15)+'%';},
   plan(s,e,z){born(s,z);},
   incoming:(s,e,z,victim,raw)=>z.heat?{raw:Math.floor(raw*(1+.15*z.heat)+1e-6)}:undefined,
   afterHit(s,e,z,a,special,loss){if(loss>0)inflict(a,'bleed',1);},
   round(s,e,z){const t=this.host(s,e);if(!t){z.heat=Math.min(3,(z.heat||0)+1);return;}if(s.turn<born(s,z)+1)return;t.hp=Math.min(t.max,t.hp+Math.floor(t.max*(bossy(t)?.06:.2)));leave(e);say(e.name+' 融入 '+t.name+'，使其恢復生命。');}
  },

  /* 汐斯塔 */
  enemy_1351_yhhshp:{
   text:'【若隱若現】不攻擊。被擊倒時或第 3 回合結束時爆炸。\n【洋紅蒸汽】最後受到的是物傷或從未受傷：對全隊造成攻擊 70% 的法傷。\n【純白水汽】最後受到的是法傷或真傷：全隊恢復 10% 最大 HP。',
   idleText:'若隱若現 · 不攻擊',
   color:z=>z.last&&z.last!=='physical',
   status(s,e,z){return '第 '+(born(s,z)+2)+' 回合爆炸 · '+(this.color(z)?'純白水汽（恢復）':'洋紅蒸汽（傷害）');},
   plan(s,e,z){born(s,z);drop(s,e,9999);},
   idle:()=>true,
   act:(s,e)=>controlled(e),
   after(s,e,z,loss,type){if(loss>0)z.last=type||'physical';},
   boom(s,e,z){if(this.color(z)){feast(s,.1);say(e.name+' 化作純白水汽，全隊恢復 10% 最大 HP。');}else{for(const a of team(s))hurt(s,a,e.atk*.7,'arts');say(e.name+' 化作洋紅蒸汽，全隊受到法傷。');}},
   round(s,e,z){if(s.turn<born(s,z)+2)return;this.boom(s,e,z);leave(e);},
   down(s,e,z){this.boom(s,e,z);}
  },

  /* 敘拉古（含鄰近的拉特蘭） */
  enemy_10085_hllevi:{
   text:'【祈禱邀約】不攻擊。每 2 回合使全隊下一張攻擊牌傷害 -20%。\n【不允許拒絕】邀約時仍帶有上次減益的幹員，受到攻擊 70% 的法傷。\n【恐懼】HP 首次降至一半以下時，至下回合結束無法祈禱，受到的傷害 +30%。',
   idleText:'準備祈禱 · 不直接攻擊',
   scared:(s,z)=>z.fear&&s.turn<=z.fear+1,
   prays:(s,z)=>(s.turn-born(s,z))%2===0,
   status(s,e,z){return this.scared(s,z)?'恐懼中 · 受到的傷害 +30%':this.prays(s,z)?'本回合結束時邀請祈禱':'下回合邀請祈禱';},
   plan(s,e,z){born(s,z);drop(s,e,9999);},
   idle:()=>true,
   act:(s,e)=>controlled(e),
   before(s,e,z){return this.scared(s,z)?1.3:1;},
   after(s,e,z){if(z.fear||e.hp<=0||e.hp>=e.max*.5)return;z.fear=s.turn;say(e.name+' 陷入恐懼，停止祈禱。');},
   round(s,e,z){if(!this.prays(s,z)||this.scared(s,z)||controlled(e))return;for(const a of team(s)){if(a.regionalAttackWeaken)hurt(s,a,e.atk*.7,'arts');a.regionalAttackWeaken=true;}say(e.name+' 邀請全隊祈禱：下一張攻擊牌傷害 -20%。');}
  },
  enemy_10086_hltigr:{
   text:'【雕塑】登場回合與之後每第 3 回合不攻擊，受到的物傷與法傷 -50%。\n【撲擊】其餘回合普通攻擊傷害 +40%。\n【恐懼】HP 首次降至一半以下時，至下回合結束不攻擊，受到的傷害 +30%。',
   idleText:'呆立不動 · 不攻擊',
   damage:()=>'physical',
   scared:(s,z)=>z.fear&&s.turn<=z.fear+1,
   still(s,z){return !this.scared(s,z)&&(s.turn-born(s,z))%3===0;},
   status(s,e,z){return this.scared(s,z)?'恐懼中 · 受到的傷害 +30%':this.still(s,z)?'呆立中 · 減傷 50%':'第 '+(s.turn+3-(s.turn-born(s,z))%3)+' 回合再次呆立';},
   plan(s,e,z){born(s,z);},
   before(s,e,z,raw,type){return this.scared(s,z)?1.3:this.still(s,z)&&type!=='true'?.5:1;},
   after(s,e,z){if(z.fear||e.hp<=0||e.hp>=e.max*.5)return;z.fear=s.turn;drop(s,e);rest(e);say(e.name+' 陷入恐懼。');},
   idle(s,e,z){return !!this.scared(s,z)||this.still(s,z);},
   act(s,e,z){return controlled(e)||!this.idle(s,e,z);},
   incoming:(s,e,z,victim,raw,special)=>special?undefined:{raw:Math.floor(raw*1.4)}
  },
  enemy_1219_mtrbty:{
   text:'【封鎖彈】持有彈藥時，普通攻擊改為攻擊 ATK 最高的幹員，造成 HP 損失時使其下回合無法打攻擊牌。\n【裝填】射擊後隔 2 回合裝填 1 發，期間為普通攻擊。',
   damage:()=>'arts',
   loaded:(s,z)=>!z.shot||s.turn>=z.shot+3,
   status(s,e,z){return this.loaded(s,z)?'彈藥 1/1 · 瞄準 ATK 最高的幹員':'裝填中 · 第 '+(z.shot+3)+' 回合完成';},
   target(s,e,z,list){return this.loaded(s,z)?list.slice().sort((a,b)=>(b.atk||0)-(a.atk||0))[0]:null;},
   incoming(s,e,z){if(this.loaded(s,z)){z.fire=s.turn;}},
   afterHit(s,e,z,a,special,loss){if(z.fire!==s.turn||!(loss>0)||!living(a))return;a.attackLockedTurn=Math.max(a.attackLockedTurn||0,s.turn+1);a.disarmed75=Math.max(a.disarmed75||0,s.turn+1);say(opName(a)+' 被封鎖彈命中，下回合無法打攻擊牌。');},
   round(s,e,z){if(z.fire===s.turn)z.shot=s.turn;delete z.fire;}
  },
  enemy_1217_rescar:{
   text:'【糖果車】攜帶 3 發彈藥，每 2 回合消耗 1 發，派出 1 輛糖果車（HP 12%，最多同時 2 輛）。\n【惹怒】攻擊本場對他造成最多傷害的幹員時，傷害 +40%。',
   damage:()=>'physical',
   init:()=>({ammo:3}),
   foe(s,z){const t=Object.entries(z.hate||{}).sort((a,b)=>b[1]-a[1])[0];return t?team(s).find(a=>a.uid===t[0])||null:null;},
   status(s,e,z){const t=this.foe(s,z);return '彈藥 '+z.ammo+'/3'+(t?' · 記恨 '+opName(t):'');},
   plan(s,e,z){born(s,z);},
   after(s,e,z,loss,type,a){if(loss>0&&a?.uid&&team(s).some(x=>x.uid===a.uid)){z.hate??={};z.hate[a.uid]=(z.hate[a.uid]||0)+loss;}},
   incoming(s,e,z,victim,raw,special){const t=this.foe(s,z);if(!special&&t&&victim?.uid===t.uid)return {raw:Math.floor(raw*1.4)};},
   round(s,e,z){if(z.ammo<=0||(s.turn-born(s,z))%2)return;if(call(s,e,'enemy_1218_bomscr',1,2,{hp:.12,atk:.8}).length){z.ammo--;say(e.name+' 派出了一輛糖果車。');}}
  },
  enemy_1218_bomscr:{
   text:'【自動追蹤】不攻擊。出現後的下一回合結束時爆炸，對 HP 比例最高的 2 名幹員造成攻擊 100% 的法傷，並附加 1 層灼燒。\n【糖果】提前擊倒時，全隊恢復 3% 最大 HP。',
   harmless:true,
   idleText:'追蹤中 · 即將爆炸',
   damage:()=>'arts',
   status:(s,e,z)=>'第 '+born(s,z)+' 回合結束時爆炸',
   plan(s,e,z){born(s,z);},
   idle:()=>true,
   act:(s,e)=>controlled(e),
   round(s,e,z){born(s,z);for(const t of team(s).sort((a,b)=>b.hp/b.max-a.hp/a.max).slice(0,2)){hurt(s,t,e.atk,'arts');inflict(t,'burn',1);}leave(e);say(e.name+' 爆炸了。');},
   down(s,e){feast(s,.03);}
  },
  enemy_1342_frtuna:{
   text:'【銃擊】攜帶 6 發彈藥。有彈藥時，普通攻擊改為攻擊 HP 比例最低的幹員，傷害 +50%。\n【失準】每第 3 發只造成 20% 傷害。\n【彈盡】彈藥用完後改為普通攻擊。',
   damage:()=>'physical',
   init:()=>({ammo:6}),
   miss:z=>z.ammo>0&&(7-z.ammo)%3===0,
   status(s,e,z){return z.ammo>0?'彈藥 '+z.ammo+'/6 · 下一發'+(this.miss(z)?'會打偏':'命中 +50%'):'彈藥用完 · 近身攻擊';},
   target:(s,e,z,list)=>z.ammo>0?list.slice().sort((a,b)=>a.hp/a.max-b.hp/b.max)[0]:null,
   incoming(s,e,z,victim,raw,special){if(special||!(z.ammo>0))return;z.fire=s.turn;return {raw:Math.max(1,Math.floor(raw*(this.miss(z)?.2:1.5)))};},
   round(s,e,z){if(z.fire===s.turn)z.ammo--;delete z.fire;}
  },
  enemy_1341_bthtms:{
   text:'【施壓】攻擊造成法傷。每 2 回合使下回合 AP -1（不疊加）。\n【識相】本回合受到最大 HP 15% 以上的傷害時，施壓無效。',
   damage:()=>'arts',
   on:(s,z)=>(s.turn-born(s,z))%2===0,
   status(s,e,z){return !this.on(s,z)?'下回合施壓':sameTurn(s,z,'hit')>=e.max*.15?'本回合施壓已化解':'本回合結束時施壓：下回合 AP -1';},
   plan(s,e,z){born(s,z);},
   after(s,e,z,loss){if(loss>0)addTurn(s,z,'hit',loss);},
   round(s,e,z){if(!this.on(s,z)||controlled(e)||sameTurn(s,z,'hit')>=e.max*.15)return;s.regionalApTax=Math.max(s.regionalApTax||0,1);say(e.name+' 施壓：下回合 AP -1。');}
  },
  enemy_1337_bhrknf:{
   text:'【偷竊】累計 2 次攻擊造成 HP 損失後，使下回合 AP -1（每場 1 次）。\n【失而復得】偷竊後將其擊倒，獲得 1 AP；在敵方行動時倒下則於下回合獲得。',
   damage:()=>'physical',
   status:(s,e,z)=>z.stole?'贓物：1 AP':'得手 '+(z.n||0)+'/2',
   afterHit(s,e,z,a,special,loss){if(!(loss>0)||z.stole)return;z.n=(z.n||0)+1;if(z.n<2)return;z.stole=true;s.regionalApTax=Math.max(s.regionalApTax||0,1);say(e.name+' 偷走了 1 AP。');},
   down(s,e,z){if(!z.stole)return;if(s.phase==='enemy')(s.b25AP??=[]).push({turn:s.turn+1,n:1});else s.energy=Math.min(10,(s.energy||0)+1);say('從 '+e.name+' 身上取回了 1 AP。');}
  },
  enemy_1338_bhrjst:{
   text:'【隱匿】登場時隱匿，受到的傷害 -45%；受傷或攻擊後現形。\n【拖慢補給】整回合未受傷時，回合結束時重新隱匿，並使下回合 AP -1（不疊加）。',
   damage:()=>'physical',
   init:()=>({hide:true}),
   status:(s,e,z)=>(z.hide?'隱匿中 · 減傷 45%':'已現形')+(sameTurn(s,z,'hit')>0?'':' · 本回合還沒受傷'),
   before:(s,e,z)=>z.hide?.55:1,
   after(s,e,z,loss){if(!(loss>0))return;addTurn(s,z,'hit',loss);z.hide=false;},
   incoming(s,e,z){z.hide=false;},
   round(s,e,z){if(sameTurn(s,z,'hit')>0||controlled(e))return;z.hide=true;s.regionalApTax=Math.max(s.regionalApTax||0,1);say(e.name+' 在暗中拖慢補給：下回合 AP -1。');}
  },
  enemy_10036_cnvpvd:{
   text:'【手推車】受到的物傷與法傷 -40%。\n【狂歡時刻】每第 3 回合失去減傷，回合結束時對 HP 比例最高的 2 名幹員造成攻擊 80% 的法傷，附加 1 層灼燒。該回合受到最大 HP 15% 以上的傷害則取消。',
   damage:()=>'arts',
   party:(s,z)=>(s.turn-born(s,z))%3===2,
   status(s,e,z){return this.party(s,z)?(sameTurn(s,z,'hit')>=e.max*.15?'狂歡時刻 · 零食車已被攔下':'狂歡時刻 · 失去減傷，即將推出零食車'):'第 '+(s.turn+2-(s.turn-born(s,z))%3)+' 回合狂歡';},
   plan(s,e,z){born(s,z);},
   before(s,e,z,raw,type){return type==='true'||this.party(s,z)?1:.6;},
   after(s,e,z,loss){if(loss>0)addTurn(s,z,'hit',loss);},
   round(s,e,z){if(!this.party(s,z)||controlled(e)||sameTurn(s,z,'hit')>=e.max*.15)return;for(const t of team(s).sort((a,b)=>b.hp/b.max-a.hp/a.max).slice(0,2)){hurt(s,t,e.atk*.8,'arts');inflict(t,'burn',1);}say(e.name+' 推出零食車，在隊伍中炸開。');}
  },

  /* 卡茲戴爾 */
  enemy_2066_skzlcp:{
   text:'【年代印痕】不攻擊。每回合結束時編織 1 道印痕（最多 4 道），每道對一名不同的幹員造成攻擊 45% 的法傷，優先 HP 比例最高者。\n【斷線】同一回合受到最大 HP 12% 以上的傷害，會失去 1 道印痕，本回合無法編織。',
   idleText:'編織年代印痕',
   status:(s,e,z)=>'印痕 '+(z.mark||0)+'/4'+(z.cut===s.turn?' · 絲線已斷，本回合不編織':' · 本回合再受到 '+Math.max(0,Math.ceil(e.max*.12-sameTurn(s,z,'hit')))+' 傷害會斷線'),
   plan(s,e){drop(s,e,9999);},
   idle:()=>true,
   act:(s,e)=>controlled(e),
   after(s,e,z,loss){if(!(loss>0)||z.cut===s.turn||addTurn(s,z,'hit',loss)<e.max*.12)return;z.cut=s.turn;z.mark=Math.max(0,(z.mark||0)-1);if(e.hp>0)say(e.name+' 的絲線斷了，抹去 1 道印痕。');},
   round(s,e,z){if(z.cut!==s.turn&&!controlled(e))z.mark=Math.min(4,(z.mark||0)+1);const n=z.mark||0;if(!n)return;for(const t of team(s).sort((a,b)=>b.hp/b.max-a.hp/a.max).slice(0,n))hurt(s,t,e.atk*.45,'arts');say(e.name+' 的 '+n+' 道年代印痕發作。');}
  },
  enemy_1417_mmdudu:{
   text:'【持續演奏】鎖定 HP 比例最高的幹員，每次普通攻擊附加 1 層灼燒；連續攻擊同一目標時，每次傷害 +25%，最多 +75%。\n【走音】同一回合受到最大 HP 15% 以上的傷害時，累積歸零並重新選擇目標。',
   damage:()=>'arts',
   tune:(s,z)=>team(s).find(a=>a.uid===z.at)||null,
   status(s,e,z){const t=this.tune(s,z);return t?'為 '+opName(t)+' 演奏 · +'+(z.n||0)*25+'%':'正在選擇聽眾';},
   target(s,e,z,list){return list.find(a=>a.uid===z.at)||list.slice().sort((a,b)=>b.hp/b.max-a.hp/a.max)[0];},
   after(s,e,z,loss){if(!(loss>0)||addTurn(s,z,'hit',loss)<e.max*.15||!z.at)return;delete z.at;z.n=0;say(e.name+' 走音了，演奏被打斷。');},
   incoming(s,e,z,victim,raw,special){if(!victim)return;if(z.at!==victim.uid){z.at=victim.uid;z.n=0;}z.play=s.turn;return z.n&&!special?{raw:Math.floor(raw*(1+.25*z.n))}:undefined;},
   afterHit(s,e,z,a){inflict(a,'burn',1);},
   round(s,e,z){if(z.play===s.turn&&z.at)z.n=Math.min(3,(z.n||0)+1);delete z.play;}
  },
  enemy_1419_mmcike:{
   text:'【隱匿】受到的物傷與法傷 -60%。隱匿後的第一次普通攻擊傷害 +60%，並攻擊 DEF 最低的幹員，之後現形。\n【閃避】現形後，每回合首次受到的物傷或法傷減半。\n【穿行】HP 首次降至一半以下時，回合結束時再次隱匿。',
   damage:()=>'physical',
   moves:stage=>stage==='B'?['Skill2_Begin']:['Skill2_End'],
   init:()=>({hide:true}),
   stage:z=>z.hide?'B':'A',
   status:(s,e,z)=>z.hide?'隱匿中 · 受到的物傷與法傷 -60%，下一擊 +60%':z.dodge===s.turn?'本回合閃避已用過':'下一次受傷減半',
   before:(s,e,z,raw,type)=>type==='true'?1:z.hide?.4:z.dodge===s.turn?1:.5,
   after(s,e,z,loss,type){if(!z.hide&&loss>0&&type!=='true')z.dodge=s.turn;},
   target:(s,e,z,list)=>z.hide?list.slice().sort((a,b)=>(a.def||0)-(b.def||0))[0]:null,
   incoming(s,e,z,victim,raw,special){if(!z.hide)return;z.strike=s.turn;return special?undefined:{raw:Math.floor(raw*1.6)};},
   round(s,e,z){if(z.strike===s.turn){z.hide=false;e.spineStage75='A';}delete z.strike;if(z.hide||z.again||e.hp>=e.max*.5)return;z.again=true;z.hide=true;e.spineStage75='B';say(e.name+' 再次隱匿。');}
  },

  /* 薩爾貢 */
  enemy_7005_xbbull:{
   text:'【反擊】平時不攻擊；受傷的回合會攻擊最後打中牠的幹員，傷害 +30%。第 4 回合起主動攻擊。\n【止血苔蘚】回合結束時恢復 6% 最大 HP。',
   idleText:'悠閒吃草 · 不攻擊',
   wake:true,
   damage:()=>'physical',
   angry:(s,z)=>s.turn>=born(s,z)+3,
   foe:(s,z)=>z.ft===s.turn?team(s).find(a=>a.uid===z.foe)||null:null,
   status(s,e,z){const t=this.foe(s,z);return t?'要反擊 '+opName(t)+'（+30%）':sameTurn(s,z,'hit')>0?'被激怒了':this.angry(s,z)?'不耐煩了 · 主動攻擊':'第 '+(born(s,z)+3)+' 回合起主動攻擊';},
   plan(s,e,z){born(s,z);},
   after(s,e,z,loss,type,a){if(!(loss>0))return;addTurn(s,z,'hit',loss);if(a?.uid&&team(s).some(x=>x.uid===a.uid)){z.foe=a.uid;z.ft=s.turn;aim(s,e,this.foe(s,z));}rouse(s,e,z);},
   idle(s,e,z){return !this.angry(s,z)&&!(sameTurn(s,z,'hit')>0);},
   act(s,e,z){return controlled(e)||!this.idle(s,e,z);},
   target(s,e,z){return this.foe(s,z);},
   incoming(s,e,z,victim,raw){const t=this.foe(s,z);if(t&&victim?.uid===t.uid)return {raw:Math.floor(raw*1.3)};},
   round(s,e){e.hp=Math.min(e.max,e.hp+Math.floor(e.max*.06));}
  },
  enemy_7020_xbtor:{
   text:'【縮殼】同一回合受到最大 HP 12% 以上的傷害時縮殼：至回合結束，受到的物傷與法傷 -75%。\n【尖刺】縮殼後每打中牠 1 次，攻擊者在回合結束時受到攻擊 20% 的物傷（每人最多計 3 次，不致死）。',
   damage:()=>'physical',
   moves:stage=>stage==='B'?['Skill_Begin','Skill_Loop']:['Skill_End'],
   shut:(s,z)=>z.shell===s.turn,
   status(s,e,z){return this.shut(s,z)?'縮殼中 · 受到的物傷與法傷 -75%':'再受到 '+Math.max(0,Math.ceil(e.max*.12-sameTurn(s,z,'hit')))+' 傷害就會縮殼';},
   before(s,e,z,raw,type){return this.shut(s,z)&&type!=='true'?.25:1;},
   after(s,e,z,loss,type,a){if(!(loss>0))return;if(this.shut(s,z)){if(a?.uid&&type!=='true'){z.poke??={};z.poke[a.uid]=Math.min(3,(z.poke[a.uid]||0)+1);}return;}if(addTurn(s,z,'hit',loss)<e.max*.12||e.hp<=0)return;z.shell=s.turn;e.spineStage75='B';say(e.name+' 縮進了殼裡。');},
   round(s,e,z){for(const[u,n]of Object.entries(z.poke||{})){const t=team(s).find(a=>a.uid===u);if(t)graze(s,t,e.atk*.2*n,'physical');}delete z.poke;e.spineStage75='A';}
  },
  enemy_10018_sgrobh:{
   text:'【雙線攻擊】普通攻擊波及 2 人，副目標傷害減半。\n【結晶彈跳】偶數回合改為攻擊 HP 比例最低的幹員，傷害 +25%，但受到的傷害 +20%。',
   damage:()=>'arts',
   high:s=>s.turn%2===0,
   status(s,e,z){return this.high(s)?'站上結晶 · 傷害 +25%、受到的傷害 +20%':'下回合跳上結晶';},
   before(s){return this.high(s)?1.2:1;},
   target(s,e,z,list){return this.high(s)?list.slice().sort((a,b)=>a.hp/a.max-b.hp/b.max)[0]:null;},
   incoming(s,e,z,victim,raw,special){const r={raw:Math.floor(raw*(this.high(s)?1.25:1))};if(!special)r.splash=2;return r;}
  },

  /* 維多利亞 */
  enemy_1322_wdgyht:{
   text:'【承諾】選定目標後不會更換，直到目標倒下。攻擊被護盾完全擋下時，下一次普通攻擊傷害 +50%。\n【閃步】每第 3 次攻擊無視目標一半的護盾。',
   damage:()=>'physical',
   mark(s,z,list){return (list||team(s)).find(a=>a.uid===z.at)||null;},
   status(s,e,z){const t=this.mark(s,z);return (t?'目標：'+opName(t):'挑選目標中')+(z.owe?' · 下一擊 +50%':'')+((z.n||0)%3===2?' · 下一擊閃步':'');},
   plan(s,e,z){if(!this.mark(s,z)){const t=team(s).sort((a,b)=>(b.atk||0)-(a.atk||0))[0];z.at=t?.uid;}},
   target(s,e,z,list){return this.mark(s,z,list);},
   incoming(s,e,z,victim,raw,special){z.hit=s.turn;let n=raw*(z.owe&&!special?1.5:1);if((z.n||0)%3===2)n+=(victim?.block||0)*.5;return {raw:Math.floor(n)};},
   afterHit(s,e,z,a,special,loss){z.lost=(z.lost||0)+(loss>0?loss:0);},
   round(s,e,z){if(z.hit===s.turn){z.n=(z.n||0)+1;z.owe=!(z.lost>0);}delete z.hit;delete z.lost;}
  },
  enemy_1318_wdsmgc:{
   text:'【虛像】HP 低於一半時，分裂出 1 個虛像（HP 25%、攻擊 50%），每場 1 次。\n【靶子】虛像在場時，本體受到的傷害 -50%。虛像受到的傷害 +30%。',
   damage:()=>'arts',
   image:(s,e)=>(s?.enemies||[]).find(x=>living(x)&&x.owner337===e.uid)||null,
   status(s,e,z){return e.owner337?'虛像 · 受到的傷害 +30%':this.image(s,e)?'虛像掩護中 · 減傷 50%':z.split?'已經分裂過':'HP 低於一半時分裂';},
   before(s,e){return e.owner337?1.3:this.image(s,e)?.5:1;},
   begin(s,e,z){if(e.owner337||z.split||e.hp<=0||e.hp>=e.max*.5)return;const ids=call(s,e,'enemy_1318_wdsmgc',1,1,{hp:.25,atk:.5});if(!ids.length)return;z.split=true;const x=s.enemies.find(o=>o.uid===ids[0]);if(x)x.name='虛像';say(e.name+' 分裂出了虛像。');},
   round(s,e){if(e.owner337&&!s.enemies.some(o=>o.uid===e.owner337&&living(o)))leave(e);},
   down(s,e){const x=!e.owner337&&this.image(s,e);if(x){leave(x);say('虛像隨本體一起消散。');}}
  }
 };
 const D=e=>e&&!e.bloodblade75&&SPEC[e.species];
 function Z(e){const d=D(e);if(!d)return null;if(!e.e337||e.e337.kind!==e.species)e.e337={kind:e.species,...(d.init?.()||{})};if(e.base337==null&&e.atk>0)e.base337=e.atk;return e.e337;}
 /* 傷害類型照官方圖鑑；首領增援與通用規則會預設成法術，所以每回合計畫與敵方階段開始時校正。 */
 const setType=(s,e,d,z)=>{if(!d.damage)return;e.damageType=d.damage(s,e,z);if(e.action&&e.action.kind==='attack')e.action.damageType=e.damageType;};
 /* 首領增援沒有地區專屬標記時補上，否則薩米充能與增援擊倒數不會計入；分裂與召喚物不算增援。 */
 const mark=(s,e)=>{if(s?.region75&&e.summoned75&&!e.owner337&&!e.mob75&&e.uid!==s.region75.bossUid)e.mob75={kind:'native',round:0};};
 const each=(s,fn)=>{for(const e of (s?.enemies||[]).slice())if(living(e)&&D(e)){mark(s,e);fn(e,D(e),Z(e));}};

 /* ================= 開戰：初始化與 Spine 形態 ================= */
 const baseStart=X.start;
 X.start=function(r){const ok=baseStart.apply(this,arguments),s=r?.battle;if(s)each(s,(e,d,z)=>{if(d.stage)e.spineStage75=d.stage(z);setType(s,e,d,z);});return ok;};

 /* ================= 受到傷害修正 ================= */
 const baseBefore=X.beforeDamage;
 X.beforeDamage=function(s,t,raw,type,a){let n=baseBefore.apply(this,arguments);const d=D(t);if(!(n>0)||!living(t))return n;
  if(d?.before){const f=d.before(s,t,Z(t),n,type,a);n=Math.max(0,Math.floor(n*(Number.isFinite(f)?f:1)+1e-6));}
  /* 掩護：同伴的光環減傷（匪幫防禦者過載）。 */
  if(n>0&&type!=='true'&&(s?.enemies||[]).some(x=>x.uid===t.uid)){const once=new Set();for(const o of active(s)){const od=o.uid!==t.uid&&D(o);if(!od?.aura||od.auraOnce&&once.has(o.species))continue;once.add(o.species);n=Math.floor(n*od.aura(s,o,Z(o),type));}}
  return n;};

 /* ================= 生命保留（重生） ================= */
 const baseLimit=X.limitLoss;
 X.limitLoss=function(s,t,loss){const n=baseLimit.apply(this,arguments),d=D(t);if(!d?.limit||!t||t.captured)return n;return d.limit(s,t,Z(t),n);};

 /* ================= 受傷後：重生、倒下分裂 ================= */
 const baseAfter=X.afterDamage;
 X.afterDamage=function(s,t,loss,type,a){baseAfter.apply(this,arguments);const d=D(t);if(!d||!t)return;const z=Z(t);
  d.after?.(s,t,z,loss,type,a);
  if(t.hp<=0&&!t.down337&&!t.captured&&!t.mechanicRemoved){t.down337=true;d.down?.(s,t,z,a);}
  if(t.hp<=0)giveBack(s);};

 /* ================= 敵人行動前 ================= */
 const baseBeforeEnemy=X.beforeEnemy;
 X.beforeEnemy=function(s,e){const ok=baseBeforeEnemy.apply(this,arguments);if(ok===false)return ok;const d=D(e);if(d?.act&&d.act(s,e,Z(e))===false)return false;return ok;};

 /* ================= 攻擊 ================= */
 const baseIncoming=X.incoming;
 X.incoming=function(s,e,victim,raw,special=false){let r={...baseIncoming.apply(this,arguments)};const d=D(e);if(d?.incoming){const x=d.incoming(s,e,Z(e),victim,r.raw,special);if(x)r={...r,...x};}
  /* 裝甲偵察兵：所有敵人對暴露的幹員傷害提高（多名不疊加）。 */
  let press=1;for(const o of active(s)){const od=D(o);if(od?.press)press=Math.max(press,od.press(s,o,Z(o),victim));}if(press>1)r.raw=Math.floor(r.raw*press);
  return r;};

 /* ================= 命中後 ================= */
 const baseHit=X.afterHit;
 X.afterHit=function(s,e,a,special,loss){baseHit.apply(this,arguments);const d=D(e);if(d?.afterHit&&a)d.afterHit(s,e,Z(e),a,special,loss);};

 /* ================= 敵方階段開始／結束 ================= */
 /* 本回合原本要攻擊、因休憩改成防禦的敵人，中途醒來就恢復攻擊。 */
 const wake=(s,e,d,z)=>{if(d.idle(s,e,z)){if(e.intent==='attack')z.wish=s.turn;}else if(z.wish===s.turn){delete z.wish;e.intent='attack';if(e.action)e.action={...e.action,kind:'attack',damageType:e.damageType};}};
 const baseBegin=X.begin;
 X.begin=function(s){baseBegin.apply(this,arguments);giveBack(s);each(s,(e,d,z)=>{if(z.b===s.turn)return;z.b=s.turn;d.begin?.(s,e,z);if(d.wake)wake(s,e,d,z);setType(s,e,d,z);});};
 const baseRound=X.afterRound;
 X.afterRound=function(s){baseRound.apply(this,arguments);each(s,(e,d,z)=>{if(z.r===s.turn)return;z.r=s.turn;d.round?.(s,e,z);});giveBack(s);};

 /* ================= 意圖 ================= */
 const basePlan=X.plan;
 X.plan=function(s){basePlan.apply(this,arguments);giveBack(s);each(s,(e,d,z)=>{d.plan?.(s,e,z);if(d.wake)wake(s,e,d,z);setType(s,e,d,z);if(d.idle?.(s,e,z)){e.intent='defend';if(e.action)e.action={...e.action,kind:'defend',damageType:'none'};}});};
 if(typeof intentText==='function'){const prior=intentText;intentText=function(e){const b=run()?.battle,d=D(e);if(b&&d?.idle){const z=Z(e);if(d.idle(b,e,z))return (typeof d.idleText==='function'?d.idleText(b,e,z):d.idleText)||'癱瘓 · 本回合不行動';}return prior(e);};}

 /* ================= 目標 ================= */
 const baseTarget=X.target;
 X.target=function(s,e,list){const d=D(e);
  /* 風情街“熱情導遊”：其他非首領敵人改為攻擊集合地點。 */
  if(!bossy(e))for(const o of active(s)){const od=D(o);if(!od?.rally)continue;const t=od.rally(s,o,Z(o)),hit=t&&(list||[]).find(a=>a.uid===t.uid&&living(a));if(hit)return hit;}
  return d?.target?.(s,e,Z(e),(list||[]).filter(living))||baseTarget.apply(this,arguments);};

 /* ================= 戰鬥中換形態 =================
    傷害結算也會被拖牌預覽呼叫，所以動畫不能放在受傷 hook；正式 render 後比對形態再播。 */
 const seen=new Map();
 function syncStage(){const b=run()?.battle;if(!b){seen.clear();return;}for(const e of b.enemies){const d=D(e);if(!d?.moves)continue;const k=(b.curioKey||'')+'|'+e.id;
   const held=e.e337?.card?cardLabel(e.e337.card):'',was=seen.get(k+'|card');seen.set(k+'|card',held);if(was!==undefined&&was!==held&&typeof toast==='function')toast(held?e.name+' 取走了「'+held+'」，擊倒或收容牠即可奪回。':'奪回「'+was+'」，已放回抽牌堆頂。');
   const stage=e.spineStage75||'A',old=seen.get(k);seen.set(k,stage);if(old&&old!==stage&&living(e))globalThis.FrontierEnemySpine?.transition(e.image||e.species,e.id,stage,typeof d.moves==='function'?d.moves(stage):d.moves);}}
 if(typeof render==='function'){const prior=render;render=function(){const out=prior.apply(this,arguments);try{syncStage();}catch{}return out;};}

 /* ================= 說明（戰鬥長按與圖鑑共用） ================= */
 const baseDetail=X.detail;
 X.detail=function(s,e){const d=D(e);if(!d)return baseDetail.apply(this,arguments);let now='';if(e.e337&&s?.enemies?.includes(e)){try{now=d.status?.(s,e,e.e337)||'';}catch{now='';}}return d.text+(now?'\n目前：'+now:'');};

 /* ================= Spine 索引 ================= */
 const index=window.FrontierEnemySpineIndex||(window.FrontierEnemySpineIndex={});
 for(const id of ['enemy_1133_harchn','enemy_1137_plasm','enemy_1184_cadkgt_3','enemy_1576_spbell','enemy_1121_lifbos','enemy_1293_duswrd_3','enemy_10219_klhjdd','enemy_7049_xbnum','enemy_1359_ekulsr','enemy_1273_stmgun','enemy_10169_tjgtsz','enemy_1159_swfmob',...Object.values(E.elite342||{}).flat(),...Object.values(E.native343||{}).flatMap(x=>[...x.common,...x.elite]),'enemy_2024_synut',...Object.values(E.lore345?.add||{}).flatMap(x=>[...x.common,...x.elite]),'enemy_1218_bomscr'])index[id]??=1;

 /* 變身後身形不同的敵人：取景要涵蓋每個形態。 */
 Object.assign(window.FrontierEnemySpineForms||(window.FrontierEnemySpineForms={}),{enemy_10260_dsjzds:['B'],enemy_17003_sabshp:['A','B'],enemy_10132_pyceat:['A','B'],enemy_10104_mjcbln:['A','B'],enemy_10216_kltwhp:['A','B'],enemy_10065_ftzlc:['A','2'],enemy_10070_ftkbtt:['A','base'],enemy_10004_trdiam:['A','B']});

 /* “好朋友”的官方待機是完全隱形（要靠蒸汽才會現身），改用現身的姿勢。 */
 (window.FrontierEnemySpineIdle||(window.FrontierEnemySpineIdle={})).enemy_1351_yhhshp='Default';

 return {SPEC,ADD:E.elite337,ADD338:E.elite338||{},ADD340:E.foes340||{},ADD342:E.elite342||{},ADD343:E.native343||{},ADD345:E.lore345?.add||{}};
})();
