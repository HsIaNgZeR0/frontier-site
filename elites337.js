'use strict';
/* 地區新敵人機制（claude337elite、claude338elite、claude340foes）：10 種本家精英、1 種一般敵人＋1 種分裂物，以原作能力為藍本改編成回合卡牌。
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
 function liberate(s,e,z,chain){if(z.free)return;z.free=true;e.atk=Math.max(1,Math.floor(e.atk*1.5));e.spineStage75='red';
  try{globalThis.FrontierEnemySpine?.transition(e.image||e.species,e.id,'red');}catch{}
  say(e.name+' 掙脫禁錮：攻擊＋50%，失去減傷。');
  if(chain||z.chained)return;z.chained=true;
  for(const o of active(s)){if(o===e)continue;const m=o.mob75;if(m?.kind==='prisoner'&&!m.freed){m.freed=true;m.baseAtk=Math.floor((m.baseAtk??o.atk)*1.25);o.atk=m.baseAtk;}
   if(o.species==='enemy_1121_lifbos'){const oz=Z(o);if(oz&&!oz.free)liberate(s,o,oz,true);}}
  say('重犯的第一次解放使場上所有敵人一同解放。');}

 /* 放歸馱獸：大摔一跤（失去減免、掉落貨物、本回合不行動、取消蓄力） */
 function tumble(s,e,z,why){if(z.fell)return;z.fell=true;z.trip=s.turn;e.spineStage75='B';
  if(e.special&&!e.special.solved){e.special=null;e.nextSpecialTurn=s.turn+2;}
  e.intent='defend';if(e.action)e.action={...e.action,kind:'defend',damageType:'none'};
  const H=globalThis.FrontierOperatorDamageV113?.create();if(H)for(const a of team(s))H.heal(s,a,a,Math.max(1,Math.floor(a.max*.06)),{direct:false,sourceKind:'region75'});
  say(e.name+why+'大摔一跤，掉落貨物：全隊回復6%最大生命。');}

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

 const SPEC={
  enemy_1133_harchn:{
   text:'變異巨岩蛛：薩爾貢獨有的巨岩蛛亞種，球腹儲存能量。\n【週期分裂】每第2、4、6…個敵方階段結束時分裂出1隻畸變贅生物（由牠分出的同時最多2隻）。\n【死亡分裂】被擊倒時分裂出2隻畸變贅生物；收容成功不會分裂。',
   status:(s,e,z)=>'下次分裂：第'+(s.turn%2?s.turn+1:s.turn+2)+'回合敵方階段結束',
   round(s,e){if(s.turn%2===0&&spawn(s,e,1,2))say(e.name+' 分裂出畸變贅生物。');},
   down(s,e){if(spawn(s,e,2,4,true))say(e.name+' 倒下時分裂出畸變贅生物。');}
  },
  enemy_1137_plasm:{
   text:'畸變贅生物：變異巨岩蛛分裂出的扭曲生物，攻擊微弱。\n【鑽入】出現後第2個敵方階段結束時若仍存活，會鑽進隊伍：生命比例最低的幹員受到相當其攻擊2倍的真實傷害，之後消失。',
   status:(s,e,z)=>z.due?'第'+z.due+'回合敵方階段結束時鑽入':'',
   round(s,e,z){if(!z.due||s.turn<z.due)return;const t=team(s).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];if(t){hurt(s,t,e.atk*2,'true');say(e.name+' 鑽進隊伍，'+opName(t)+' 受到真實傷害。');}e.hp=0;e.mechanicRemoved=true;}
  },
  enemy_1184_cadkgt_3:{
   text:'燭騎士薇薇安娜：散華騎士團的招牌。\n【隱匿】未蓄力時受到的物理與法術傷害降低40%。\n【微光之觸】她的蓄力特殊攻擊：蓄力期間失去隱匿，受到的傷害＋20%；施放時對目標與另外2名幹員造成大量法術傷害。破韌可取消。',
   status:(s,e)=>charging(e)?'蓄力中 · 失去隱匿':'隱匿中',
   before(s,e,z,raw,type){if(type==='true')return 1;return charging(e)?1.2:.6;},
   begin(s,e){if(due(s,e))e.special.targets=3;},
   incoming(s,e,z,victim,raw,special){if(special)return {raw:Math.floor(raw*1.15)};}
  },
  enemy_1576_spbell:{
   text:'喀蘭聖女：千萬里挑一的聖女，為雪山搖鈴。\n【虔心祈禱】第一形態不攻擊，只祈禱；她的蓄力特殊攻擊即祈禱完成：對全隊造成法術傷害，首名受擊幹員下一回合無法出牌。祈禱會被破韌打斷。\n【重生】第一次被擊倒時以60%生命重生，進入第二形態。\n【破障之心】第二形態開始攻擊，每次攻擊先擊碎目標全部護盾。',
   idleText:'祈禱中 · 不攻擊',
   init:()=>({phase:1,pray:0}),
   status:(s,e,z)=>z.phase===2?'第二形態 · 破障之心':'第一形態 · 祈禱'+(charging(e)?'將於第'+e.special.due+'回合完成':'中')+(e.baseAttack==null&&!e.special?' '+(z.pray||0)+'/2':''),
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
   text:'重犯：曼斯菲爾德監獄裡連獄警都畏懼的囚犯。\n【禁錮】開場處於禁錮：造成的原始傷害減半，受到的物理傷害降低50%。\n【解放】自身攻擊3次後解放：攻擊＋50%並失去減傷；第一次解放時同時解放場上所有敵人（囚犯類精英攻擊＋25%）。暈眩、束縛使牠無法攻擊，可延後解放。',
   init:()=>({count:0,free:false}),
   stage:z=>z.free?'red':'grey',
   status:(s,e,z)=>z.free?'已解放':'禁錮中 · 攻擊 '+z.count+'/3',
   act(s,e,z){if(!z.free&&attacking(s,e))z.count++;return true;},
   before(s,e,z,raw,type){return !z.free&&type==='physical'?.5:1;},
   incoming(s,e,z,victim,raw){if(!z.free)return {raw:Math.max(1,Math.floor(raw*.5))};},
   round(s,e,z){if(!z.free&&z.count>=3)liberate(s,e,z);}
  },
  enemy_1293_duswrd_3:{
   text:'「校官」：深池高級軍官、赤鐵近衛隊隊長。\n【點燃】普通攻擊造成生命損失時施加1層灼燒。\n【五重斬擊】每第2次普通攻擊改為對同一目標連續斬擊5次，每次為原始傷害的45%；護盾與防禦逐次計算。',
   init:()=>({count:0}),
   status:(s,e,z)=>(z.count||0)%2?'下一次普通攻擊：五重斬擊':'普通攻擊 '+((z.count||0)%2)+'/2',
   act(s,e,z){z.slash=false;if(attacking(s,e)&&!due(s,e)){z.count=(z.count||0)+1;z.slash=z.count%2===0;}return true;},
   incoming(s,e,z,victim,raw,special){if(z.slash&&!special){z.slash=false;z.slashTurn=s.turn;return {raw:Math.max(1,Math.floor(raw*.45)),hits75:5,splash:0};}},
   afterHit(s,e,z,a,special,loss){if(!special&&loss>0&&z.slashTurn!==s.turn)globalThis.FrontierMedicine?.inflict(a,'burn',1);}
  },
  enemy_10219_klhjdd:{
   text:'空盔甲：被塑能基質操控、從伊比利亞海中打撈起的盔甲。\n【塑能基質】開場4層、上限6層；每層使受到的物理與法術傷害降低8%、攻擊＋6%。每個敵方階段結束時吸收1層。\n【塑能力場】受到法術傷害時失去1層。\n【過載癱瘓】層數超過上限時陷入癱瘓：下一回合不行動，並失去全部層數。\n【橫掃】普通攻擊波及2人，副目標承受一半。',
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
   text:'放歸馱獸：曾服務於薩爾貢王酋，戰後馱著貨物逃回荒野。\n【厚皮】單次原始傷害低於其最大生命12%的物理、法術攻擊無效；真實傷害不受影響。\n【大摔一跤】受到一次達到門檻的攻擊，或被無效的傷害累計達其最大生命20%時觸發：掉落貨物使全隊回復6%最大生命，取消蓄力，本回合不行動，並永久失去厚皮。\n【重踏】攻擊原始傷害＋20%。',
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
   text:'匪幫轟擊者：手持壓縮空氣榴彈發射器的傭兵，總會提前加熱氣瓶。\n【能量】開場5點、上限6點；每次受到法術傷害＋1，每個敵方階段結束時－1。\n【過載】能量達到上限時進入過載，直到下一回合結束：受到的物理、法術傷害降低40%，普通攻擊改為對同一目標連射2次。結束後能量歸零。\n【榴彈】未過載時，普通攻擊波及2人，副目標承受一半。',
   damage:()=>'physical',
   init:()=>({energy:5}),
   status:(s,e,z)=>z.over?'過載中 · 至第'+z.over+'回合結束':'能量 '+(z.energy||0)+'/6',
   before:(s,e,z,raw,type)=>z.over&&type!=='true'?.6:1,
   after(s,e,z,loss,type){if(z.over||type!=='arts'||e.hp<=0)return;z.energy=(z.energy||0)+1;if(z.energy>=6){z.over=s.turn+1;say(e.name+' 能量達到上限，進入過載。');}},
   incoming(s,e,z,victim,raw,special){if(special)return;return z.over?{raw,hits75:2,splash:0}:{raw,splash:2};},
   round(s,e,z){if(z.over){if(s.turn>=z.over){delete z.over;z.energy=0;say(e.name+' 的過載結束。');}return;}z.energy=Math.max(0,(z.energy||0)-1);}
  },
  enemy_1273_stmgun:{
   text:'倫蒂尼姆城防自行炮：由倫蒂尼姆的工人組裝的城防武器，裝甲厚重。\n【鎖定】普通攻擊造成物理傷害，優先鎖定生命上限最高的幹員，嘲諷可轉移。\n【轟炸】蓄力特殊攻擊：首發對鎖定目標造成法術傷害，另有3發砲彈在敵方階段結束時依序落下，每發對當時生命比例最高的幹員造成法術傷害。破韌可取消整輪轟炸。',
   damage:(s,e)=>due(s,e)?'arts':'physical',
   status:(s,e,z)=>charging(e)?'轟炸裝填中 · 第'+e.special.due+'回合發射':'鎖定生命上限最高的幹員',
   target:(s,e,z,list)=>list.slice().sort((a,b)=>b.max-a.max)[0],
   plan(s,e){if(charging(e))delete e.special.targets;},
   begin(s,e){if(charging(e))delete e.special.targets;},
   incoming(s,e,z,victim,raw,special){if(!special)return;z.shells=3;z.shell=Math.max(1,Math.floor(raw*.5));return {raw:Math.floor(raw*.8)};},
   round(s,e,z){const n=z.shells||0,raw=z.shell||0;delete z.shells;delete z.shell;if(!n)return;for(let i=0;i<n;i++){const t=team(s).sort((a,b)=>b.hp/b.max-a.hp/a.max)[0];if(!t)break;hurt(s,t,raw,'arts');}say(e.name+' 的轟炸落下 '+n+' 發砲彈。');}
  },
  enemy_10169_tjgtsz:{
   text:'雲中墨賊：受歲的代理人影響而生的字倀，本字為「賊」。\n【取字】蓄力特殊攻擊，首次在登場當回合就發動：傷害降為70%，並取走棄牌堆中費用最高的1張牌。保留在手中的牌不會被取走，破韌可取消。\n【負字而行】成功取字後不再蓄力，受到的物理、法術傷害提高20%。擊倒或收容牠後，被取走的牌回到抽牌堆頂。',
   damage:()=>'physical',
   moves:['A_Skill_Begin','A_Skill_Loop','A_Skill_End'],
   status:(s,e,z)=>z.card?'帶走「'+cardLabel(z.card)+'」':z.took?'':charging(e)?'第'+e.special.due+'回合取字':'伺機取字',
   plan(s,e,z){if(z.took&&e.special){e.special=null;e.nextSpecialTurn=9999;}if(charging(e)){e.special.targets=1;if(!z.rush){z.rush=true;e.special.due=Math.min(e.special.due,s.turn);}}},
   before:(s,e,z,raw,type)=>z.took&&type!=='true'?1.2:1,
   incoming(s,e,z,victim,raw,special){if(!special)return;z.reach=true;return {raw:Math.floor(raw*.7),splash:0};},
   round(s,e,z){if(!z.reach)return;delete z.reach;steal(s,e,z);}
  },
  enemy_1159_swfmob:{
   text:'不法分子：混跡在多索雷斯的遊客之間，身手敏捷。\n【混跡人群】場上有其他敵人存活時，每回合受到的物理傷害中，每第2次會被完全閃避。落單、受控制時無法閃避；法術與真實傷害必定命中。',
   damage:()=>'physical',
   hidden:(s,e)=>!controlled(e)&&active(s).some(x=>x!==e),
   count:(s,z)=>z.dt===s.turn?z.dn||0:0,
   status(s,e,z){return !this.hidden(s,e)?'無法閃避':this.count(s,z)%2?'下一次物理傷害將被閃避':'下一次物理傷害會命中';},
   before(s,e,z,raw,type){delete z.phys;if(type!=='physical')return 1;z.phys=true;return this.hidden(s,e)&&this.count(s,z)%2?0:1;},
   after(s,e,z,loss,type){if(!z.phys)return;delete z.phys;const n=this.count(s,z);z.dt=s.turn;z.dn=n+1;}
  }
 };
 const D=e=>e&&SPEC[e.species];
 function Z(e){const d=D(e);if(!d)return null;if(!e.e337||e.e337.kind!==e.species)e.e337={kind:e.species,...(d.init?.()||{})};if(e.base337==null&&e.atk>0)e.base337=e.atk;return e.e337;}
 /* 傷害類型照官方圖鑑；首領增援與通用規則會預設成法術，所以每回合計畫與敵方階段開始時校正。 */
 const setType=(s,e,d,z)=>{if(!d.damage)return;e.damageType=d.damage(s,e,z);if(e.action&&e.action.kind==='attack')e.action.damageType=e.damageType;};
 const each=(s,fn)=>{for(const e of (s?.enemies||[]).slice())if(living(e)&&D(e))fn(e,D(e),Z(e));};

 /* ================= 開戰：初始化與 Spine 形態 ================= */
 const baseStart=X.start;
 X.start=function(r){const ok=baseStart.apply(this,arguments),s=r?.battle;if(s)each(s,(e,d,z)=>{if(d.stage)e.spineStage75=d.stage(z);setType(s,e,d,z);});return ok;};

 /* ================= 受到傷害修正 ================= */
 const baseBefore=X.beforeDamage;
 X.beforeDamage=function(s,t,raw,type,a){const n=baseBefore.apply(this,arguments),d=D(t);if(!d?.before||!(n>0)||!living(t))return n;const f=d.before(s,t,Z(t),n,type,a);return Math.max(0,Math.floor(n*(Number.isFinite(f)?f:1)));};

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
 X.incoming=function(s,e,victim,raw,special=false){let r={...baseIncoming.apply(this,arguments)};const d=D(e);if(d?.incoming){const x=d.incoming(s,e,Z(e),victim,r.raw,special);if(x)r={...r,...x};}return r;};

 /* ================= 命中後 ================= */
 const baseHit=X.afterHit;
 X.afterHit=function(s,e,a,special,loss){baseHit.apply(this,arguments);const d=D(e);if(d?.afterHit&&a)d.afterHit(s,e,Z(e),a,special,loss);};

 /* ================= 敵方階段開始／結束 ================= */
 const baseBegin=X.begin;
 X.begin=function(s){baseBegin.apply(this,arguments);giveBack(s);each(s,(e,d,z)=>{if(z.b===s.turn)return;z.b=s.turn;d.begin?.(s,e,z);setType(s,e,d,z);});};
 const baseRound=X.afterRound;
 X.afterRound=function(s){baseRound.apply(this,arguments);each(s,(e,d,z)=>{if(z.r===s.turn)return;z.r=s.turn;d.round?.(s,e,z);});giveBack(s);};

 /* ================= 意圖 ================= */
 const basePlan=X.plan;
 X.plan=function(s){basePlan.apply(this,arguments);giveBack(s);each(s,(e,d,z)=>{d.plan?.(s,e,z);setType(s,e,d,z);if(d.idle?.(s,e,z)){e.intent='defend';if(e.action)e.action={...e.action,kind:'defend',damageType:'none'};}});};
 if(typeof intentText==='function'){const prior=intentText;intentText=function(e){const b=run()?.battle,d=D(e);if(b&&d?.idle){const z=Z(e);if(d.idle(b,e,z))return d.idleText||'癱瘓 · 本回合不行動';}return prior(e);};}

 /* ================= 目標 ================= */
 const baseTarget=X.target;
 X.target=function(s,e,list){const d=D(e);return d?.target?.(s,e,Z(e),(list||[]).filter(living))||baseTarget.apply(this,arguments);};

 /* ================= 戰鬥中換形態 =================
    傷害結算也會被拖牌預覽呼叫，所以動畫不能放在受傷 hook；正式 render 後比對形態再播。 */
 const seen=new Map();
 function syncStage(){const b=run()?.battle;if(!b){seen.clear();return;}for(const e of b.enemies){const d=D(e);if(!d?.moves)continue;const k=(b.curioKey||'')+'|'+e.id;
   const held=e.e337?.card?cardLabel(e.e337.card):'',was=seen.get(k+'|card');seen.set(k+'|card',held);if(was!==undefined&&was!==held&&typeof toast==='function')toast(held?e.name+' 取走了「'+held+'」，擊倒或收容牠即可奪回。':'奪回「'+was+'」，已放回抽牌堆頂。');
   const stage=e.spineStage75||'A',old=seen.get(k);seen.set(k,stage);if(old&&old!==stage&&living(e))globalThis.FrontierEnemySpine?.transition(e.image||e.species,e.id,stage,d.moves);}}
 if(typeof render==='function'){const prior=render;render=function(){const out=prior.apply(this,arguments);try{syncStage();}catch{}return out;};}

 /* ================= 說明（戰鬥長按與圖鑑共用） ================= */
 const baseDetail=X.detail;
 X.detail=function(s,e){const d=D(e);if(!d)return baseDetail.apply(this,arguments);let now='';if(e.e337&&s?.enemies?.includes(e)){try{now=d.status?.(s,e,e.e337)||'';}catch{now='';}}return d.text+(now?'\n目前：'+now:'');};

 /* ================= Spine 索引 ================= */
 const index=window.FrontierEnemySpineIndex||(window.FrontierEnemySpineIndex={});
 for(const id of ['enemy_1133_harchn','enemy_1137_plasm','enemy_1184_cadkgt_3','enemy_1576_spbell','enemy_1121_lifbos','enemy_1293_duswrd_3','enemy_10219_klhjdd','enemy_7049_xbnum','enemy_1359_ekulsr','enemy_1273_stmgun','enemy_10169_tjgtsz','enemy_1159_swfmob'])index[id]??=1;

 return {SPEC,ADD:E.elite337,ADD338:E.elite338||{},ADD340:E.foes340||{}};
})();
