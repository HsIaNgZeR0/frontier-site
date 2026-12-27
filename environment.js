'use strict';
window.FrontierEnvironment=(()=>{
 const definitions={chernobog:{id:'originium_pollution',name:'源石污染',max:6,thresholds:[3,5],counter:'污染 3 起，受到的治療 -10%。營地與淨化補給可降低。'},lungmen:{id:'wanted',name:'通緝',max:5,thresholds:[3,5],counter:'3 星起遭到盤查，4 星起行商限制交易。交涉可降低。'},siesta:{id:'heat',name:'火山熱壓',max:6,thresholds:[3,5],counter:'熱壓 3 起，戰鬥出現灼熱地形。營地與抗灼補給可降低。'},sargon:{id:'water',name:'飲水補給',max:6,thresholds:[2,0],counter:'每 3 站消耗 1 份；缺水時部分支線無法辨識。營地可補水。'},kazimierz:{id:'exposure',name:'賽事曝光',max:5,thresholds:[3,5],counter:'曝光 3 起，勝利獲得額外源石錠，但會吸引挑戰者。'},kjerag:{id:'cold',name:'寒冷',max:6,thresholds:[3,5],counter:'3 起首回合 AP -1，5 起每回合 AP -1（最低 2）。營地與抗寒補給可降低。'},siracusa:{id:'families',name:'家族關係',max:5,thresholds:[3],counter:'信任降低行商價格；敵意 3 起，最前方的敵人攻擊提高。'},columbia:{id:'interference',name:'設施干擾',max:3,thresholds:[2,3],counter:'干擾 2 起，最前方的敵人開場獲得護盾。營地與淨化補給可降低。'},victoria:{id:'frontline',name:'戰線',max:2,thresholds:[-1,1],counter:'交付物資使戰線前進，撤離則後退；影響補給與敵人行動。'},iberia:{id:'tide',name:'潮汐',max:3,thresholds:[1,3],counter:'每 2 次行動推進潮汐；2～3 階段封閉右側淺灘，高潮時戰鬥附加神經損傷。燈塔與營地可重設。'},sami:{id:'collapse',name:'坍縮',max:12,thresholds:[4,8,12],counter:'4 起節點被遮蔽，8 起首回合卡牌費用增加，12 起敵人攻擊提高。營地與淨化補給可降低。'},kazdel:{id:'echoes',name:'戰場殘響',max:6,thresholds:[2,4],counter:'接受契約時，出牌傷害 +15%，但牌組加入負面牌。'},yan:{id:'suimeng',name:'歲夢',max:6,thresholds:[3,5],counter:'3 起最前方的敵人開場獲得護盾，5 起所有敵人攻擊提高。營地與已知事件可降低。'}};
 function current(){const r=R(),s=r?.environment;return s&&(!r.expedition||s.region===r.expedition.regionId)?s:undefined}
 function create(region){return{version:1,rulesVersion:3,region,id:definitions[region].id,value:region==='sargon'?4:['chernobog','siesta','kjerag'].includes(region)?1:0,actions:0,trust:0,hostility:0,front:0,forecasts:[],flags:{}}}
 function adjust(n,reason){const s=current();if(!s)return;s.value=Math.max(0,Math.min(definitions[s.region].max,s.value+n));s.forecasts.push({at:Date.now(),action:s.actions,value:s.value,reason});if(s.forecasts.length>40)s.forecasts.shift()}
 const tideNames=['低潮','漲潮','滿潮','退潮'];
 const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
 const regionalRules={
  chernobog:'戰鬥與搜索提高污染（緊急作戰 +2），已知事件與營地降低。\n3 起：受到的治療 -20%。\n5 起：受到的治療 -30%，開場時前 2 名幹員附加 3 層中毒，每回合再使 1 人附加 2 層中毒。',
  lungmen:'戰鬥與搜索提高通緝，已知事件、營地與交涉降低。\n3 星起：最前方的敵人 ATK +25。\n4 星起：行商停售封存箱。\n5 星：其餘敵人 ATK +15。',
  siesta:'搜索、緊急作戰與每 2 次行動提高熱壓，營地和行商降低。\n3 起：開場時全隊附加 2 層灼燒。\n5 起：每回合再使 1 人附加 2 層灼燒。',
  sargon:'每 2 次行動與開箱搜索消耗飲水，營地和行商可補水。\n剩 1 份：開場少抽 1 張。\n缺水：開場少抽 2 張，視野縮短。',
  kazimierz:'戰鬥提高曝光（緊急作戰 +2），已知事件與營地降低。\n3 起：最前方的敵人 ATK +25，勝利多得 8 源石錠。\n5 起：最前方的敵人再獲得 60 護盾，勝利多得 12 源石錠。',
  kjerag:'移動、搜索與緊急作戰提高寒冷，行商與營地降低。\n3 起：首回合 AP -1。\n5 起：每回合 AP -1（最低 2）。',
  siracusa:'戰鬥提高敵意，已知事件與營地降低；交涉提高信任。\n信任每層：行商價格 -5%。\n敵意 3 起：最前方的敵人 ATK +30，行商價格 +20%。',
  columbia:'戰鬥與搜索提高干擾，營地、行商與已知事件降低。\n2：最前方的敵人開場獲得 80 護盾。\n3：所有敵人開場獲得 100 護盾。',
  victoria:'緊急作戰與首領使戰線後退，已知事件與營地使其推進。\n推進：開場時全隊獲得 40／60 護盾，勝利獲得額外物資。\n後退：最前方的敵人 ATK +30；退至最低時改為所有敵人 ATK +30。',
  iberia:'每 2 次行動切換潮段，搜索與緊急作戰會加速，營地與燈塔可重設。\n低潮：開場時全隊獲得 40 護盾。\n滿潮：封閉部分淺灘，最前方的敵人獲得 100 護盾，每回合使最前方的幹員附加 2 層神經損傷。',
  sami:'緊急作戰、未知節點與移動提高坍縮，營地與行商降低。\n4 起：視野縮短。\n8 起：開場 2 張手牌費用 +1。\n12 起：所有敵人 ATK +25。',
  kazdel:'戰鬥與緊急作戰提高殘響，已知事件與營地降低。\n4 起：最前方的敵人 ATK +25。\n6：最前方的敵人再獲得 80 護盾。\n接受契約：牌組加入負面牌，出牌傷害 +15%。',
  yan:'戰鬥與未知路線提高歲夢（緊急作戰 +2），已知事件、行商與營地降低。\n3 起：最前方的敵人開場獲得 80 護盾，ATK +20。\n5 起：所有敵人 ATK +20。'
 };
 function travelPlan(s,node){
  const combat=['battle','elite','boss','ambush'].includes(node.type),heavy=['elite','boss','ambush'].includes(node.type);
  const search=node.searchAction||['search','container'].includes(node.type);
  const camp=node.type==='camp',merchant=node.type==='merchant',quiet=node.type==='event'&&!node.hidden;
  const even=(s.actions+1)%2===0;
  switch(s.region){
   case 'chernobog':return {delta:camp?-2:quiet?-1:heavy?2:search||combat?1:0};
   case 'lungmen':return {delta:camp||quiet?-1:heavy?2:combat||search?1:0};
   case 'siesta':return {delta:camp||merchant?-2:heavy||search||even?1:0};
   case 'sargon':return {delta:camp||merchant?1:-(Number(even)+Number(!!node.searchAction))};
   case 'kazimierz':return {delta:camp||quiet?-1:heavy?2:combat?1:0};
   case 'kjerag':return {delta:camp?-2:merchant?-1:heavy||search||even?1:0};
   case 'siracusa':return {key:'hostility',delta:camp?-2:quiet?-1:heavy?2:combat?1:0};
   case 'columbia':return {delta:camp?-2:merchant||quiet?-1:combat||search?1:0};
   case 'victoria':return {key:'front',delta:camp||quiet&&node.storyEvent!=='battlefield'?1:heavy?-1:0};
   case 'iberia':return {tide:true,tick:camp?0:((s.value===Math.floor((s.tideStep||0)/2)?s.tideStep||0:s.value*2)+1+Number(heavy||!!node.searchAction))%8};
   case 'sami':return {delta:camp?-2:merchant?-1:heavy?2:node.hidden||even?1:0};
   case 'kazdel':return {delta:camp?-2:quiet?-1:heavy?2:combat?1:0};
   case 'yan':return {delta:camp?-2:quiet||merchant?-1:heavy?2:combat||node.hidden?1:0};
  }
 }
 function travelValue(s,plan){
  if(plan.tide)return Math.floor(plan.tick/2);
  if(plan.key==='front')return clamp(s.front+plan.delta,-2,2);
  if(plan.key==='hostility')return clamp(s.hostility+plan.delta,0,5);
  return clamp(s.value+plan.delta,0,definitions[s.region].max);
 }
 const adjustText=(plan,next)=>plan.tide?tideNames[next]:plan.key==='front'?['退卻','僵持','推進'][Math.sign(next)+1]:next;
 function routeImpact(node){
  const s=current();if(!s||s.rulesVersion<3||!node)return '';
  const plan=travelPlan(s,node),now=s[plan.key||'value'],next=travelValue(s,plan);
  if(next===now)return '';
  const name=plan.key==='hostility'?'敵意':definitions[s.region].name;
  const delta=next-now,improves=plan.key==='front'||s.region==='sargon'?delta>0:delta<0;
  const upcoming=effect({...s,[plan.key||'value']:next}),change=upcoming!==effect(s);
  return {text:name+' '+adjustText(plan,now)+' → '+adjustText(plan,next)+(change&&upcoming?' · '+upcoming:''),mark:plan.tide?'≈':(delta>0?'+':'−')+Math.abs(delta),tone:plan.tide?'tide':improves?'relief':'pressure'};
 }
 function travelHint(node){
  return routeImpact(node)?.text||'';
 }
 function travel(node,s,r){
  const plan=travelPlan({...s,actions:s.actions-1},node),next=travelValue(s,plan);
  if(plan.tide){s.tideStep=plan.tick;if(next!==s.value)adjust(next-s.value,'海況變化');return}
  const key=plan.key||'value',delta=next-s[key];
  if(!delta)return;
  const worse=s.region==='sargon'||plan.key==='front'?delta<0:delta>0;
  if(s.region==='kjerag'&&worse&&s.actions%4===0&&r.story?.relics?.includes('thermal_core'))return;
  let left=Math.abs(delta),reason=node.type==='camp'?'營地環境緩解':node.searchAction?'開箱搜尋':'路線環境變化';
  if(worse){
   if(r.staminaWard){r.staminaWard--;left--;reason='行軍應變包抵銷 1 點'}
   if(left&&r.equipment139)left=globalThis.FrontierEquipmentExplore139?.reduce(db,'environmentAlarm',left)??left;
  }
  if(plan.key)s[key]+=Math.sign(delta)*left;else adjust(Math.sign(delta)*left,reason);
 }
 function rules(s=current()){return s&&(s.rulesVersion>=3?regionalRules[s.region]:definitions[s.region].counter)||'';}
 function visibilityPenalty(r){
  const s=r?.environment;
  return s?.rulesVersion>=3&&s.region===r.expedition?.regionId&&((s.region==='sami'&&s.value>=4)||(s.region==='sargon'&&!s.value))?1:0;
 }
 function enterBase(node){const s=current();if(!s)return;s.actions++;const r=R(),d=definitions[s.region];if(window.FrontierExplorer?.mitigation(s.region))return;if(bagSize()/capacity()>(window.FrontierExplorer?.has(13)? .935:.85)){if(r.weightWard)r.weightWard--;else r.alarm++;}if(s.rulesVersion>=3){travel(node,s,r);if(s.region==='sargon'&&s.value===0&&r.fatigueConvert){r.fatigueConvert=0;FrontierCombat.heal(20);FrontierMedicine.scout(2)}return}if(['kjerag','siesta','chernobog'].includes(s.region)&&s.actions%2===0){const insulated=s.region==='kjerag'&&R().story?.relics?.includes('thermal_core')&&Math.floor(s.actions/2)%2===0;if(!insulated){if(r.staminaWard){r.staminaWard--;adjust(0,'耐力補給抵銷環境暴露')}else adjust(1,'環境暴露')}}if(s.region==='sami'&&(node.hidden||node.type==='elite'||s.actions%2===0))adjust(node.type==='elite'?2:1,'異常接觸');if(s.region==='sargon'&&s.actions%3===0){if(r.staminaWard){r.staminaWard--;adjust(0,'耐力補給節水')}else adjust(-1,'沙海行軍')}if(s.region==='iberia')s.value=Math.floor(s.actions/2)%4;const combat=['battle','elite','boss','ambush'].includes(node.type);
 if(s.region==='columbia'&&(combat||node.type==='container'))adjust(1,'機械干擾');
 if(s.region==='lungmen'&&combat)adjust(1,'公開交戰');
 if(s.region==='kazimierz'&&combat)adjust(1,'賽事轉播');
 if(s.region==='siracusa'&&combat)s.hostility=Math.min(5,s.hostility+1);
 if(s.region==='victoria'&&['elite','boss'].includes(node.type))s.front=Math.max(-2,s.front-1);if(s.region==='sargon'&&s.value===0){if(r.fatigueConvert){r.fatigueConvert=0;FrontierCombat.heal(20);FrontierMedicine.scout(2)}else r.scoutLevel=Math.min(1,r.scoutLevel||0)}if(s.region==='sami'&&s.value>=4){const e=r.expedition,layer=e.layers[e.layer];for(const row of layer.rows.slice(e.row+1,e.row+2))for(const n of row)n.hidden=true}}
 function routeAccessible(node){const s=current();return !(s?.rulesVersion===2&&s.region==='iberia'&&s.value>=2&&node?.lane===2&&!node.storyEvent&&!node.requiredCombat&&['search','container','merchant'].includes(node.type))}
 function forceMove(reason){const r=R(),e=r?.expedition;if(!e)return false;if(r.forcedMoveShield){r.forcedMoveShield=0;return false}if(window.FrontierDefense?.blockDisplacement()){return false}e.lastLane=e.lastLane===1?0:1;r.alarm++;globalThis.FrontierAlert310?.shift(r,1,reason);return true}
 function needsRelief(s=current()){
  if(!s)return false;
  if(s.region==='victoria')return s.front<0;
  if(s.region==='siracusa')return s.hostility>=3;
  if(s.region==='sargon')return s.value<=2;
  if(s.region==='iberia')return s.value===2;
  return s.value>=definitions[s.region].thresholds[0];
 }
 function pressure(){
  const s=current();if(!s)return;
  if(s.region==='victoria')s.front=Math.max(-2,s.front-1);
  else if(s.region==='siracusa')s.hostility=Math.min(5,s.hostility+1);
  else if(s.region==='iberia'){adjust(Math.min(2,s.value+1)-s.value,'不期而遇暴露');s.tideStep=s.value*2;}
  else adjust(s.region==='sargon'?-1:1,'不期而遇暴露');
 }
 function energy(base,turn){const s=current();if(s?.region==='kjerag'&&(s.value>=5||s.value>=3&&turn===1))return Math.max(2,base-1);return base}
 function healing(n){const s=current();if(s?.region!=='chernobog'||s.value<3)return n;return Math.floor(n*(s.rulesVersion>=3?(s.value>=5?.7:.8):.9))}
 function battleV3(s,r,b){
  const enemies=b.enemies.filter(e=>e.hp>0),lead=enemies[0],team=r.team.filter(a=>a.hp>0&&!a.exited);
  if(!lead||!team.length)return;
  const shield=(targets,amount)=>targets.forEach(a=>a.block=(a.block||0)+amount);
  const attack=(targets,amount)=>targets.forEach(a=>a.atk+=amount);
  switch(s.region){
   case 'lungmen':
    if(s.value>=3)attack([lead],25);
    if(s.value>=5)attack(enemies.slice(1),15);
    break;
   case 'kazdel':
    if(s.value>=4)attack([lead],25);
    if(s.value===6)shield([lead],80);
    break;
   case 'yan':
    if(s.value>=3){shield([lead],80);attack(s.value>=5?enemies:[lead],20);}
    break;
   case 'kazimierz':
    if(s.value>=3)attack([lead],25);
    if(s.value>=5)shield([lead],60);
    break;
   case 'siracusa':
    if(s.hostility>=3)attack([lead],30);
    break;
   case 'sargon':
    for(let i=0;i<2-s.value&&b.hand.length>2;i++)b.draw.push(b.hand.pop());
    break;
   case 'columbia':
    if(s.value>=2)shield(s.value===3?enemies:[lead],s.value===3?100:80);
    break;
   case 'victoria':
    if(s.front<0)attack(s.front===-2?enemies:[lead],30);
    if(s.front>0)shield(team,s.front===2?60:40);
    break;
   case 'iberia':
    if(!s.value)shield(team,40);
    if(s.value===2)shield([lead],100);
    break;
   case 'siesta':
    if(s.value>=3)team.forEach(actor=>burn(actor));
    break;
   case 'chernobog':
    if(s.value>=5)pollute(team.slice(0,2),3);
    break;
   case 'sami':
    if(s.value>=8)for(const card of b.hand.slice(-2))card.environmentCost=1;
    if(s.value>=12)attack(enemies,25);
    break;
  }
 }
 function pollute(team,amount){
  if(amount>0&&FrontierMedicine.poisonFog(team,amount))for(const a of team)if(a.status?.poison>0)(a.regionalAilments??={}).poison=true;
 }
 function burn(a,amount=2){
  if(amount>0)FrontierMedicine.inflict(a,'burn',amount);
  if(a.status?.burn>0)(a.regionalAilments??={}).burn=true;
 }
 function battleBase(){const s=current(),r=R(),b=r?.battle;if(!s||!b||b.environmentReady||r.expedition&&!b.regionStatsReady||r.operatorSystemVersion===113&&b.operatorVersion!==113)return;b.environmentReady=true;b.energy=energy(b.energy,1);if(s.rulesVersion>=3){battleV3(s,r,b);return}if(s.region==='sami'&&s.value>=8&&b.hand.length){const c=b.hand[b.hand.length-1];c.environmentCost=1}if(s.region==='sami'&&s.value>=12)b.enemies.forEach(e=>{e.intent='attack';e.atk+=10});if(s.region==='lungmen'&&s.value>=3)b.enemies[0].intent='attack';if(s.region==='siracusa'&&s.hostility>=3){b.enemies[0].intent='attack';b.enemies[0].atk+=20}if(s.region==='columbia'&&s.value>=2)b.enemies[0].block+=40;if(s.region==='kazimierz'&&s.value>=3)b.enemies[0].atk+=10;if(s.region==='victoria'&&s.front<0){b.enemies[0].intent='attack';if(s.rulesVersion>=2)b.enemies[0].atk+=10}if(s.region==='victoria'&&s.front>0)r.team.filter(a=>a.hp>0).forEach(a=>a.block+=20)}
 function turnBase(){const s=current(),r=R(),b=r?.battle;if(!s||!b||b.environmentTurn===b.turn)return;b.environmentTurn=b.turn;const alive=r.team.filter(a=>a.hp>0&&!a.exited);
 if(s.rulesVersion>=3){
  const exposed=alive[(b.turn-1)%alive.length];
  if(!exposed)return;
  if(b.turn>1&&s.region==='siesta'&&s.value>=5)burn(exposed,Math.max(0,2-(exposed.status?.burn||0)));
  if(s.region==='iberia'&&s.value===2){
   const lead=alive[0];
   FrontierMedicine.inflict(lead,'neural',2);
   if(lead.status?.neural>=3){lead.status.neural-=3;b.regionalApTax=Math.max(b.regionalApTax||0,1);}
  }
  if(s.region==='chernobog'&&s.value>=5)pollute([exposed],Math.max(0,2-(exposed.status?.poison||0)));
  return;
 }
 if(s.region==='siesta'&&s.value>=3)alive.forEach(a=>FrontierMedicine.inflict(a,'burn',1));if(s.region==='iberia'&&s.value===3&&alive.length)FrontierMedicine.inflict(alive[0],'neural',1);if(s.region==='chernobog'&&s.value>=5&&alive.length)FrontierMedicine.poisonFog([alive[0]],1)}
 function treat(){const s=current();if(!s)return;if(s.region==='sargon')adjust(3,'補水');else if(s.region==='siracusa'){s.hostility=Math.max(0,s.hostility-2);s.trust=Math.min(5,s.trust+1)}else if(s.region==='victoria')s.front=Math.min(2,s.front+1);else if(s.region==='iberia'){s.value=0;s.tideStep=0;}else adjust(-3,'營地環境處理')}
 function attackMultiplier(){return current()?.region==='kazdel'&&R().story?.flags.pact?1.15:1}
 function effect(s){
  if(s.rulesVersion>=3){
   switch(s.region){
    case 'chernobog':return s.value>=5?'受到的治療 -30% · 中毒':s.value>=3?'受到的治療 -20%':'';
    case 'lungmen':return s.value>=3?'最前方敵人 ATK +25'+(s.value>=5?' · 其餘敵人 ATK +15':'')+(s.value>=4?' · 封存箱停售':''):'';
    case 'siesta':return s.value>=3?'開場全隊灼燒 2 層'+(s.value>=5?' · 每回合再使 1 人灼燒':''):'';
    case 'sargon':return s.value===0?'缺水 · 開場少抽 2 張':s.value===1?'開場少抽 1 張':'';
    case 'kazimierz':return s.value>=5?'最前方敵人 ATK +25、60 護盾 · 勝利 +12 源石錠':s.value>=3?'最前方敵人 ATK +25 · 勝利 +8 源石錠':'';
    case 'siracusa':return s.hostility>=3?'最前方敵人 ATK +30 · 行商價格 +20%':s.trust>0?'行商折扣':'';
    case 'columbia':return s.value===3?'所有敵人開場 +100 護盾':s.value===2?'最前方敵人開場 +80 護盾':'';
    case 'victoria':return s.front>0?'開場全隊 +'+(s.front===2?60:40)+' 護盾':s.front<0?(s.front===-2?'所有敵人':'最前方敵人')+' ATK +30':'';
    case 'iberia':return ['開場全隊 +40 護盾','','最前方敵人 +100 護盾 · 神經損傷',''][s.value];
    case 'sami':return s.value>=12?'所有敵人 ATK +25 · 開場 2 張手牌費用 +1':s.value>=8?'開場 2 張手牌費用 +1':s.value>=4?'視野縮短':'';
    case 'kazdel':return [s.value>=4?'最前方敵人 ATK +25'+(s.value===6?'、80 護盾':''):'',R().story?.flags.pact?'契約 · 出牌傷害 +15%':''].filter(Boolean).join(' · ');
    case 'yan':return s.value>=5?'最前方敵人 +80 護盾 · 所有敵人 ATK +20':s.value>=3?'最前方敵人 +80 護盾、ATK +20':'';
   }
  }
  const effects={chernobog:()=>s.value>=5?'受到的治療 -10%':s.value>=3?'受到的治療 -10%':'',
   lungmen:()=>s.value>=4?'封存箱停售':s.value>=3?'最前方敵人 ATK 提高':'',
   siesta:()=>s.value>=3?'敵方階段全隊受灼燒':'',
   sargon:()=>s.value===0?'缺水 · 偵察受限':'',
   kazimierz:()=>s.value>=3?'勝利 +5 源石錠':'',
   kjerag:()=>s.value>=5?'每回合 AP -1':s.value>=3?'首回合 AP -1':'',
   siracusa:()=>s.hostility>=3?'最前方敵人 ATK 提高':s.trust>0?'行商折扣':'',
   columbia:()=>s.value>=2?'最前方敵人開場獲得護盾':'',
   victoria:()=>s.front>0?'開場全隊獲得護盾':s.front<0?'最前方敵人 ATK 提高':'',
   iberia:()=>s.value===3?'高潮 · 神經損傷':s.value===2?'淺灘封鎖':'',
   sami:()=>s.value>=12?'追擊與卡牌干擾':s.value>=8?'開場 1 張手牌費用 +1':s.value>=4?'後續節點遮蔽':'',
   kazdel:()=>R().story?.flags.pact?'契約 · 出牌傷害 +15%':'',
   yan:()=>s.value>=3?'最前方敵人獲得護盾':''};
  return effects[s.region]();
 }
 function label(s=current()){
  if(!s)return '';
  const d=definitions[s.region],state=s.region==='siracusa'?'信任 '+s.trust+'／敵意 '+s.hostility:s.region==='victoria'?['退卻','僵持','推進'][Math.sign(s.front)+1]:s.region==='iberia'&&s.rulesVersion>=3?tideNames[s.value]:s.value+'/'+d.max;
  return d.name+' · '+state;
 }
 function view(){const s=current();if(!s)return'';const active=effect(s);return `<section class="panel environment-panel"><b>${label(s)}${active?' · '+active:''}</b><p class="tiny muted">${rules(s)}</p>${s.region==='sami'&&s.value>=4?'<p>坍縮範式：'+(s.value>=12?'遮蔽、認知干擾、追擊':s.value>=8?'遮蔽、認知干擾':'遮蔽')+'</p>':''}</section>`}
 function forecast(region){const d=definitions[region],level=db.exploration?.regions[region]?.level||0,brief={chernobog:['工業污染','抗毒、淨化補給與治療'],lungmen:['都市盤查','優先走事件節點，預留源石錠'],siesta:['火山熱流','抗灼補給'],sargon:['乾燥沙海','耐力補給，減輕負重'],kazimierz:['公開賽事','破盾攻擊'],kjerag:['持續降雪','抗寒補給、低費用卡牌'],siracusa:['家族巡查','優先走事件節點，減少戰鬥'],columbia:['設施干擾','淨化補給、破盾攻擊'],victoria:['交錯戰線','護盾與治療'],iberia:['週期潮汐','神經穩定補給，避開滿潮時戰鬥'],sami:['異常坍縮','淨化補給與情報工具'],kazdel:['戰場殘響','急救補給；簽約後記得移除負面牌'],yan:['歲夢侵擾','護盾與抗灼補給']}[region];return `<h3>${d.name}</h3><p style="white-space:pre-line">${regionalRules[region]}</p>${level>=2?`<section class="forecast-detail"><b>建議整備</b><p>${brief[1]}</p></section>`:'<p class="tiny muted">地區探索 Lv.2 解鎖整備建議。</p>'}${level>=5?'<p class="tiny">可能出現高階地區調查。</p>':''}`}

 function enter(node){return window.FrontierCurios?FrontierCurios.withEnvironment(()=>enterBase(node)):enterBase(node)}

 function battle(){return window.FrontierCurios?FrontierCurios.withEnvironment(()=>battleBase()):battleBase()}

 function turn(){return window.FrontierCurios?FrontierCurios.withEnvironment(()=>turnBase()):turnBase()}
 const oldStart=startRun;startRun=function(){const before=R();oldStart();if(R()&&R()!==before&&R().expedition){R().environment=create(R().expedition.regionId);save();render()}};
 const oldEnter=FrontierExpedition.enterNode;FrontierExpedition.enterNode=function(id){const e=R()?.expedition,n=e?.layers[e.layer].rows[e.row]?.find(n=>n.id===id);if(n&&FrontierExpedition.available(n)&&current())enter(n);return oldEnter(id)};
 const oldPreview=FrontierExpedition.preview;FrontierExpedition.preview=function(id){const exp=R()?.expedition,node=exp?.layers[exp.layer].rows[exp.row]?.find(n=>n.id===id);if(node&&!routeAccessible(node)){modal('淺灘封閉','<p>滿潮時無法通過右側淺灘，請改走其他路線。</p>','');return}return oldPreview(id)};
 const oldHeader=runHeader;runHeader=function(){return oldHeader()+view()};
 const oldBattle=battleView;battleView=function(){battle();oldBattle()};
 const oldStats=cardStats;cardStats=function(c){const d=oldStats(c);if(c.environmentCost)d.cost+=c.environmentCost;return d};
 const oldTurn=endTurn;endTurn=function(){const b=R()?.battle;if(b){turn();for(const pile of ['hand','draw','discard','exhaust'])for(const c of b[pile])delete c.environmentCost}return oldTurn()};
 const oldCheck=checkBattle;checkBattle=function(){const r=R(),b=r?.battle,s=current();if(b&&s&&r.hp>0&&b.enemies.every(e=>e.hp<=0)&&!b.envReward){b.envReward=true;if(s.region==='kazimierz'&&s.value>=3)r.fieldPoints+=s.rulesVersion>=3?(s.value>=5?12:8):5;if(s.region==='victoria'&&s.front>0)r.field.materials.mat_iron_t1=(r.field.materials.mat_iron_t1||0)+2}return oldCheck()};
 const oldUse=FrontierMedicine.use;FrontierMedicine.use=function(id,target){const r=R(),before=FrontierGrid.carriedCount(id,r);oldUse(id,target);if(current()&&R()===r&&FrontierGrid.carriedCount(id,r)<before){const family=FrontierInventory.definitions[id]?.family;if(family==='cold'&&current().region==='kjerag'||family==='fire'&&current().region==='siesta'||family==='purify'&&['sami','chernobog','columbia'].includes(current().region))adjust(-2,'環境使用補給');save();render()}};
 const oldPrepare=prepare;prepare=function(){oldPrepare();const select=document.querySelector('#exp-region');if(select){const panel=document.createElement('section');panel.className='panel';panel.id='environment-forecast';panel.innerHTML=forecast(select.value);select.after(panel);select.addEventListener('change',()=>{panel.innerHTML=forecast(select.value)})}};
 function marketPrice(price,s=current()){
  if(s?.region!=='siracusa')return price;
  return Math.max(1,Math.ceil(price*(100-Math.min(5,s.trust)*5+(s.hostility>=3?20:0))/100));
 }
 function marketAvailable(row,s=current()){return !(s?.region==='lungmen'&&s.value>=4&&row?.type==='container')}
 const oldBuy=FrontierTrading.fieldBuy;FrontierTrading.fieldBuy=function(id){
  const row=R()?.event?.rows?.find(row=>row.id===id);
  if(!marketAvailable(row)){toast('通緝 4 星以上，行商停售封存箱。');return}
  return oldBuy(id);
 };
 const oldSkill=FrontierCombat.skill;FrontierCombat.skill=function(id){const b=R()?.battle,before=b?.energy;oldSkill(id);if(b&&R()?.battle===b&&b.energy<before&&current()?.region==='columbia'&&current().value>=2){const a=R().team.find(a=>a.id===id);if(a)a.cooldown++;save();render()}};
 const oldValid=validSave;validSave=function(v){if(!oldValid(v))return false;const s=v.run?.environment;return !s||s.version===1&&(s.tideStep===undefined||s.region==='iberia'&&Number.isInteger(s.tideStep)&&s.tideStep>=0&&s.tideStep<8)&&definitions[s.region]?.id===s.id&&Number.isInteger(s.value)&&s.value>=0&&s.value<=definitions[s.region].max&&Number.isInteger(s.actions)&&s.actions>=0&&Array.isArray(s.forecasts)&&s.forecasts.length<=40&&Number.isInteger(s.trust)&&Number.isInteger(s.hostility)&&Number.isInteger(s.front)};
 return{marketPrice,marketAvailable,effect,label,rules,needsRelief,pressure,routeImpact,travelHint,visibilityPenalty,attackMultiplier,definitions,current,create,adjust,enter,forceMove,energy,healing,battle,turn,treat,view,forecast,routeAccessible};
})();
