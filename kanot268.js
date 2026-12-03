'use strict';globalThis.FrontierKanotAsset268=true;
/* 268：洗劫詭意行商的商店戰鬥與特殊敵人「坎諾特」（PRTS enemy_2036_syshop）。
   原作（集成戰略 #3「探索者的銀淞止境」）：
   - 最高投資額達100後可「試探性碰碰商品」，激怒坎諾特後選擇「“請”坎諾特“降價”」進入商店戰鬥；
     到達第4層前為 ISW-SP 長期試用，第4層及之後為 ISW-SP 自然條款。
   - 坎諾特：無敵、無法阻擋、不進行攻擊；技能【藥劑噴灑】隨機二選一：
     ①場上所有不免疫沉睡的敵方單位沉睡10秒（無敵且無法行動，每秒恢復4%最大生命）；
     ②場上2名敵方單位獲得12秒「不死」（攻擊力＋100%、攻擊速度＋100，生命不低於1）。
   - 通關後可洗劫商店（當前所有商品免費），坎諾特離開，本次探索之後的詭意行商空無一物。
   回合卡牌改編：秒數換算為回合；敵人數量依卡牌戰場上限精簡，數值沿用本作緊急作戰預算。 */
globalThis.FrontierKanot268=(()=>{
 const X=globalThis.FrontierRegional75;if(!X)return null;
 const ID='enemy_2036_syshop';
 const units=()=>globalThis.FrontierEnemyData?.units||{};
 const living=e=>e&&e.hp>0&&!e.exited;
 const mine=s=>s?.region75?.kind==='kanot268'?s.region75:null;
 const isKanot=e=>!!e?.kanot268;
 const others=s=>s.enemies.filter(e=>living(e)&&!isKanot(e));
 /* FNV-1a 的最低位元只取決於字元奇偶，需再混合高位元，二選一與機率判定才不會固定。 */
 const hash=t=>{let h=2166136261;for(const c of String(t)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)>>>0}h^=h>>>16;h=Math.imul(h,0x85ebca6b)>>>0;h^=h>>>13;h=Math.imul(h,0xc2b2ae35)>>>0;h^=h>>>16;return h>>>0};
 const newUid=s=>{let n=(s.serial268||0)+1;while(s.enemies?.some(e=>e.uid==='e'+(20+n)||e.id==='e'+(20+n)))n++;s.serial268=n;return 'e'+(20+n);};

 /* 敵方情報依 PRTS 關卡頁；卡牌戰場最多同時 5 名，取各關代表單位。 */
 const STAGES={
  trial:{code:'ISW-SP',name:'長期試用',text:'你向坎諾特申請「試用」這些商品到這次探險結束。他好像不太樂意？沒關係，你總有辦法讓他點頭。',
   roster:[['enemy_1166_dusbr_2',false],['enemy_1169_duphlx_2',false],['enemy_1173_duspfr',true],['enemy_1174_duholy',true]]},
  clause:{code:'ISW-SP',name:'自然條款',text:'你在坎諾特不知情的情況下和他簽了個協議，內容就是拿走他所有的貨物。畢竟，自然就是弱肉強食，既然到了薩米，坎諾特會答應的。',
   roster:[['enemy_1099_nbkght_2',false],['enemy_2043_smsbr',false],['enemy_2046_smwar',true],['enemy_1104_lfkght_3',true]],
   /* 原作：每個散華騎士團精銳有50%機率替換為騎士領蟄伏者（本作未收錄散華騎士團精銳，僅保留替換後的單位）。 */
   chance:['enemy_1181_napkgt_2',true,.5]}};
 /* 傷害類型依 PRTS 各敵人頁「伤害类型」：深池焚燬者、「左手」泰特斯為法術，其餘為物理。 */
 const ARTS=new Set(['enemy_1173_duspfr','enemy_1104_lfkght_3']);
 const stageFor=r=>(r?.expedition?.layer||0)>=3?'clause':'trial';

 /* 坎諾特的圖鑑資料（依 PRTS 坎諾特頁：生命100000、防禦4000、法抗80、移速0.4、重量5、領袖）。 */
 function register(){const U=units();if(!U||U[ID])return;U[ID]={name:'坎諾特',wiki:'坎诺特',kind:'enemy',rarity:5,image:ID,card:'guard',boss:false,sourceId:ID,prefab:ID,
  originalDescription:'行走於荒野的神秘商人。只要付得起源石錠，他什麼都賣。',archetype:'guard',sourceStats:{hp:100000,atk:0,def:4000,res:80},captureSize:{w:2,h:2},
  asset:!!globalThis.FrontierKanotAsset268,sourceStage:'PRTS 敵人圖鑑',kanot268:true};const C=globalThis.FrontierCapture?.units;if(C&&!C[ID])C[ID]=U[ID];}
 register();

 function enemyFrom(id,elite,o){const d=units()[id];if(!d)return null;return {id:o.uid,uid:o.uid,species:id,name:d.name,icon:elite?'♜':'♞',hp:o.hp,max:o.hp,atk:o.atk,baseAttack:o.atk,def:o.def,res:o.res,block:0,vuln:0,poison:0,captureTries:0,
  boss:false,elite,regionBoss:false,intent:'attack',damageType:o.damageType,special:null,mechanicTier:o.tier,rulesVersion:o.rulesVersion,shopTrial268:true,
  action:{kind:'attack',damageType:o.damageType,breakable:false,breakWindow:false,breakRequired:0,breakProgress:0}};}

 /* 由 node-original215 在 startBattle('elite') 之後呼叫：換成商店戰鬥名單並加入坎諾特。 */
 function setup(r){const s=r?.battle;if(!s||s.kanot268)return false;const key=stageFor(r),st=STAGES[key],U=units();
  const base=s.enemies.filter(e=>!e.boss),ref=base.length?base:s.enemies,total=s.balance?.totalBodyHp||ref.reduce((n,e)=>n+(e.max||0),0)||100,
   atk=Math.max(1,Math.round(ref.reduce((n,e)=>n+(e.atk||0),0)/Math.max(1,ref.length))),def0=Math.min(...ref.map(e=>e.def||0)),res0=Math.min(...ref.map(e=>e.res||0)),tier=ref[0]?.mechanicTier||0,rules=ref[0]?.rulesVersion;
  const list=st.roster.slice();if(st.chance&&hash(s.operatorBattleId+':kanot-swap')%100<st.chance[2]*100)list.push([st.chance[0],st.chance[1]]);
  const rows=list.filter(([id])=>U[id]),src=rows.map(([id])=>U[id].sourceStats||{hp:3000,atk:300,def:100,res:0}),sumHp=src.reduce((n,x)=>n+x.hp,0),avgAtk=src.reduce((n,x)=>n+x.atk,0)/Math.max(1,src.length);
  const out=[];rows.forEach(([id,elite],i)=>{const x=src[i],d=U[id],hp=Math.max(1,Math.round(total*x.hp/sumHp)),a=Math.max(1,Math.round(atk*Math.min(1.4,Math.max(.75,x.atk/avgAtk)))),
   damageType=ARTS.has(id)?'arts':'physical',e=enemyFrom(id,elite,{uid:newUid(s),hp,atk:a,def:def0+(d.archetype==='guard'?30:x.def>=500?20:x.def>300?10:0),res:Math.min(60,res0+Math.round(x.res/2)),damageType,tier,rulesVersion:rules});if(e)out.push(e);});
  if(!out.length)return false;
  const k={id:newUid(s),uid:'',species:ID,name:'坎諾特',icon:'◆',hp:1,max:1,atk:0,def:0,res:0,block:0,vuln:0,poison:0,captureTries:0,boss:false,elite:false,regionBoss:true,kanot268:true,noCapture:true,targetable:false,
   intent:'defend',damageType:'none',special:null,mechanicTier:tier,action:{kind:'defend',damageType:'none',breakable:false,breakWindow:false,breakRequired:0,breakProgress:0}};k.uid=k.id;
  s.enemies=[...out,k];s.kanot268={version:1,stage:key};
  s.region75={version:75,kind:'kanot268',region:r.expedition?.regionId,layer:r.expedition?.layer||0,bossUid:null,charge:0,openUntil:0,phase:1,pressure:0,wave:0,round:0,shield:3,debt:0,circuit:0,kanot:k.uid,casts:0};
  for(const e of s.enemies)if(db.world?.seen)db.world.seen[e.species]=true;
  globalThis.FrontierOperatorGameV113?.plan?.();return true;}

 /* ---------- 無敵／無法被選為目標 ---------- */
 const baseBlocked=X.blocked;
 X.blocked=function(s,t){const m=mine(s);if(m&&t){if(isKanot(t))return true;if(t.sleep268)return true;}return baseBlocked(s,t);};
 const baseIntercept=X.intercept;
 X.intercept=function(s,a,t,raw,type,meta={}){if(mine(s)&&X.blocked(s,t))return {raw,damage:0,absorbed:0,hpLoss:0,hp:t.hp,block:t.block||0,poiseBreakValue:0,invulnerable75:true};return baseIntercept(s,a,t,raw,type,meta);};

 /* ---------- 不死：生命不低於1 ---------- */
 const baseLimit=X.limitLoss;
 X.limitLoss=function(s,t,loss){if(mine(s)&&t?.undying268)return Math.min(loss,Math.max(0,t.hp-1));return baseLimit(s,t,loss);};

 /* ---------- 全員倒下時坎諾特離場（勝利） ---------- */
 /* 沉睡期間無法被選為目標；醒來時恢復原本的可選狀態。 */
 function wake(e){if(!e?.sleep268)return;if(e.sleep268.targetable===false)e.targetable=false;else delete e.targetable;delete e.sleep268;}
 function leave(s){const m=mine(s);if(!m||others(s).length)return;const k=s.enemies.find(isKanot);if(k&&k.hp>0){k.hp=0;k.mechanicRemoved=true;k.left268=true;m.left=true;}}
 const baseAfter=X.afterDamage;
 X.afterDamage=function(s,t,loss,type,a){baseAfter(s,t,loss,type,a);leave(s);};

 /* ---------- 敵方階段開始：醒來、不死到期、施放藥劑噴灑 ---------- */
 const baseBegin=X.begin;
 X.begin=function(s){const m=mine(s),fresh=m&&m.kanotRound!==s.turn;baseBegin(s);if(!fresh)return;m.kanotRound=s.turn;
  for(const e of s.enemies.filter(living)){
   if(e.sleep268&&e.sleep268.from<s.turn)wake(e);
   if(e.undying268&&e.undying268.from<s.turn){if(!e.undying268.restored)e.atk=e.undying268.atk;delete e.undying268;}}
  const k=s.enemies.find(isKanot);if(!living(k))return;
  /* 原作技力0/25、每秒回復1、冷卻23秒；換算為第2回合起每兩回合施放一次。 */
  if(s.turn<2||s.turn%2)return;
  const pool=others(s);if(!pool.length)return;m.casts=(m.casts||0)+1;
  const sleep=hash(s.operatorBattleId+':spray:'+s.turn)%2===0;
  if(sleep){m.lastSpray={turn:s.turn,kind:'sleep'};
   /* 沉睡10秒＝本回合不行動，且直到下一個敵方階段前無敵；每秒恢復4%＝共恢復40%最大生命。 */
   for(const e of pool){e.sleep268={from:s.turn,targetable:e.targetable===false?false:true};e.targetable=false;e.hp=Math.min(e.max,e.hp+Math.floor(e.max*.4));}}
  else{const pick=pool.slice().sort((a,b)=>hash(s.operatorBattleId+':'+s.turn+':'+a.uid)-hash(s.operatorBattleId+':'+s.turn+':'+b.uid)).slice(0,2);m.lastSpray={turn:s.turn,kind:'undying',targets:pick.map(e=>e.uid)};
   /* 不死12秒＝本敵方階段與下一個我方回合；攻擊力＋100%，攻擊速度＋100＝本階段攻擊兩次。 */
   for(const e of pick){if(e.sleep268)continue;const base=e.undying268?.atk??e.atk;e.undying268={from:s.turn,atk:base};e.atk=base*2;}}};

 /* 沉睡時跳過行動；坎諾特不進行攻擊。 */
 const baseBeforeEnemy=X.beforeEnemy;
 X.beforeEnemy=function(s,e){if(mine(s)){if(isKanot(e))return false;if(e?.sleep268)return false;}return baseBeforeEnemy(s,e);};
 const baseIncoming=X.incoming;
 X.incoming=function(s,e,victim,raw,special=false){const out=baseIncoming(s,e,victim,raw,special);if(mine(s)&&e?.undying268&&e.undying268.from===s.turn)return {...out,hits75:Math.max(2,out?.hits75||1)};return out;};

 /* 意圖顯示：坎諾特與沉睡中的敵人不行動。 */
 const basePlan=X.plan;
 X.plan=function(s){basePlan(s);if(!mine(s))return;for(const e of s.enemies){if(isKanot(e)){e.intent='defend';if(e.action)e.action={...e.action,kind:'defend',damageType:'none'};}}};

 const baseRound=X.afterRound;
 X.afterRound=function(s){baseRound(s);if(mine(s))for(const e of s.enemies)if(e.undying268&&!e.undying268.restored){e.atk=e.undying268.atk;e.undying268.restored=true;}leave(s);};

 /* 收容、持續傷害等不經過傷害結算的擊倒，也要在勝負判定前讓坎諾特離場。 */
 if(typeof checkBattle==='function'){const baseCheck=checkBattle;checkBattle=function(...a){try{const b=R()?.battle;if(b?.kanot268)leave(b)}catch(e){}return baseCheck.apply(this,a)};}

 /* ---------- 說明 ---------- */
 const baseDetail=X.detail;
 X.detail=function(s,e){const m=mine(s);
  if(isKanot(e)){const st=STAGES[s?.kanot268?.stage||'trial'],next=s?.turn<2?2:s.turn%2?s.turn+1:s.turn+2;return '坎諾特：無敵，無法阻擋，不進行攻擊。\n【藥劑噴灑】第2回合起每兩回合於敵方階段開始時隨機施放其一：\n①場上所有敵方單位沉睡：本回合不行動，直到下一個敵方階段前無敵，並恢復40%最大生命。\n②場上2名敵方單位獲得「不死」：施放的敵方階段攻擊力＋100%並攻擊兩次，直到下一個敵方階段開始前生命不低於1。\n擊倒所有其他敵人即可勝利，坎諾特會離開。'+(m?'\n下次施放：第'+next+'回合。':'')+(st?'\n'+st.code+' '+st.name+'：'+st.text:'');}
  if(m&&e?.sleep268)return '沉睡（坎諾特【藥劑噴灑】）：不行動且無敵，下一個敵方階段醒來。';
  if(m&&e?.undying268)return '不死（坎諾特【藥劑噴灑】）：施放的敵方階段攻擊力＋100%並攻擊兩次；直到下一個敵方階段開始前生命不低於1。';
  return baseDetail(s,e);};

 /* 商店介面樣式：左下角「試探性碰碰商品」、激怒對話、洗劫後與離開後的畫面。 */
 const css=document.createElement('style');css.textContent='.kanot268-poke{position:sticky;bottom:72px;z-index:3;display:block;width:max-content;max-width:60%;margin:14px auto 0 0;min-height:40px;padding:8px 14px;font-size:13px;letter-spacing:.04em;background:#0d1714e6;border:1px solid #5d7b6c;color:#cfe3da;border-radius:2px;box-shadow:0 4px 14px #0008}.kanot268-poke:active{transform:translateY(1px)}'+
  '.kanot268-angry{display:grid;justify-items:center;gap:8px;text-align:center}.kanot268-angry img{width:96px;height:96px;object-fit:contain;filter:drop-shadow(0 4px 10px #000a)}.kanot268-angry p{margin:0;line-height:1.6}.kanot268-angry small{opacity:.75}'+
  '.kanot268-robbed{margin:6px 0 10px;padding:8px 10px;font-size:12px;line-height:1.5;border-left:3px solid #d4eb96;background:#d4eb9614;color:#dfe9c2}'+
  '.kanot268-gone{display:grid;justify-items:center;text-align:center;gap:10px}.kanot268-gone h1{justify-self:start}.kanot268-gone-art img{width:120px;height:120px;object-fit:contain;filter:grayscale(1) brightness(.55);opacity:.75}.kanot268-gone b{font-size:17px}.kanot268-gone p{margin:0;line-height:1.7;opacity:.85}.kanot268-gone button{justify-self:stretch}';
 document.head.append(css);

 /* 卡牌與圖鑑以外的地方需要的資訊 */
 function stageInfo(r=R()){const key=r?.battle?.kanot268?.stage||stageFor(r);return {key,...STAGES[key]};}
 return {ID,STAGES,stageFor,stageInfo,setup,register};
})();
