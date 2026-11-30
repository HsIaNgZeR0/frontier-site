'use strict';
// 「之手」系列（原作超稀有收藏品）：原作綁定特定職業分支，這裡改成綁定職業，效果依卡牌戰鬥換算。
// 資料須在 curio-original137.js 之前注入；效果在原作規則（rules137）下以版本 137 掛鉤註冊。
globalThis.FrontierCurioHands205=(()=>{
 const P='PIONEER',W='WARRIOR',T='TANK',S='SNIPER',C='CASTER',M='MEDIC',U='SUPPORT',X='SPECIAL';
 const NAME={PIONEER:'先鋒',WARRIOR:'近衛',TANK:'重裝',SNIPER:'狙擊',CASTER:'術師',MEDIC:'醫療',SUPPORT:'輔助',SPECIAL:'特種'};
 // [id, 名稱, 職業, 分類, 效果, 原作 id, 原作效果]
 const rows=[
  ['R171','尖刺之手',T,2,'每回合開始時，每名重裝對隨機敵人造成自身 DEF 40% 的法術傷害。','rogue_2_relic_fight_81','【铁卫】、【驭法铁卫】和【决战者】对自身阻挡的敌人每秒造成自身防御力100%的法术伤害'],
  ['R172','扼喉之手',S,0,'狙擊造成傷害後，若非首領敵人生命低於 10%，直接將其擊倒。','rogue_2_relic_fight_82','【重射手】、【神射手】和【攻城手】的攻击会将生命值20%以下的敌人强制击败'],
  ['R173','扣撓之手',U,0,'輔助造成傷害後，追加目標當前生命 3% 的法術傷害（每名輔助每回合最多 2 次）。','rogue_2_relic_fight_83','【凝滞师】、【削弱者】和【护佑者】攻击时额外造成目标当前生命值3%的法术伤害'],
  ['R174','擴散之手',C,1,'每回合每名術師首次造成傷害時，對同一目標追加自身 ATK 20% 的法術傷害。','rogue_1_relic_p44','【扩散术师】、【链术师】和【轰击术师】每对一个单位造成伤害就回复2点技力值'],
  ['R175','撕扯之手',W,0,'近衛的物理傷害依目標 DEF 提升（目標 DEF 相對近衛 ATK 越高越多），最多 +25%。','rogue_1_relic_p45','【无畏者】、【剑豪】和【教官】攻击时无视目标70%的防御力'],
  ['R176','極速之手',X,0,'出戰幹員中只有一名特種時，該特種造成的傷害 +18%。','rogue_2_relic_fight_85','【处决者】、【伏击客】和【傀儡师】相邻四格内没有我方单位时，攻击速度+120'],
  ['R177','積攢之手',P,1,'開戰時先鋒卡牌計數型招牌蓄能 +1；先鋒擊倒敵人時再 +1（每名先鋒每回合一次）。','rogue_2_relic_fight_86','【冲锋手】、【尖兵】和【战术家】的部署费用-12，且击败敌人后额外获得6点部署费用'],
  ['R178','炸裂之手',T,1,'每回合每名重裝首次造成傷害時，獲得自身 ATK 60% 的護盾。','rogue_2_relic_fight_84','【要塞】、【链术师】和【轰击术师】每对一个单位造成伤害就回复2点技力值'],
  ['R179','淨塵之手',M,0,'每回合開始時，每名醫療對隨機敵人造成自身 ATK 20% 的法術傷害。','rogue_2_relic_fight_130','【吟游者】【阵法术师】【疗养师】对攻击范围内敌人每秒造成50%攻击力的法术伤害'],
  ['R180','刻勳之手',W,0,'近衛每擊倒一名敵人，本場所有近衛傷害 +2%（最多 +20%）。','rogue_2_relic_fight_131','【无畏者】【决战者】【武者】每次击败敌人时，上述职业全体干员永久获得1%攻击力、1攻击速度和1%最大生命值（最多可获得99次）'],
  ['R181','碎靶之手',S,0,'狙擊每造成一次傷害，本回合其傷害 +4%（最多 +20%），回合結束清空。','rogue_2_relic_fight_134','【炮手】【扩散术师】【投掷手】每对一个单位造成伤害就使自身攻击力+15%，最高+150%，5秒未造成伤害则使加成清空'],
  ['R182','永流之手',C,1,'術師每使用一次招牌技能，本場其傷害 +6%（最多 +24%）。','rogue_2_relic_fight_135','【中坚术师】【秘术师】【召唤师】每使用过一次技能，自身的技力自然回复速度+0.5/秒，最多叠加4层'],
  ['R183','纏鬥之手',T,2,'重裝受到敵人直接攻擊時，對攻擊者造成自身 ATK 30% 的真實傷害（每名重裝每回合一次）。','rogue_3_relic_hand_1','【铁卫】、【驭法铁卫】和【决战者】每2秒束缚自身附近所有敌人1秒，并造成相当于攻击力100%的真实伤害'],
  ['R184','應機之手',P,1,'先鋒擊倒敵人時抽 1 張牌（每回合一次）。','rogue_3_relic_hand_2','【冲锋手】、【尖兵】和【战术家】的部署费用-10，且击败敌人后使所有未部署干员下次部署费用-1'],
  ['R185','潰決之手',S,0,'狙擊對目標的傷害隨目標已損失生命提升，最多 +20%。','rogue_3_relic_hand_3','【重射手】、【神射手】和【攻城手】的攻击伤害随目标生命下降而提升最高50%，并对生命20%以下的敌人强制击败'],
  ['R186','堅實之手',U,2,'第 3 回合開始時，每名存活輔助獲得最大 HP 20% 的護盾（每場一次）。','rogue_3_relic_hand_4','【工匠】、【行商】和【怪杰】在场上停留30秒后，获得3点临时目标生命值（每名干员同一作战最多触发1次）'],
  ['R187','復還之手',M,4,'有醫療存活時，每場第一名生命降到 20% 以下的幹員立即恢復最大 HP 30%。','rogue_3_relic_hand_5','【群愈师】、【链愈师】和【行医】攻击范围内干员受到致命伤时，回复所有生命（每名干员同一作战最多触发1次）'],
  ['R188','掠食之手',P,0,'先鋒每使用一次招牌技能，本場其傷害 +5%（最多 +25%）。','rogue_4_relic_hand_1','【尖兵】【冲锋手】【战术家】每次开启技能时自身攻击力、防御力+10%（最多叠加10层）'],
  ['R189','裂岩之手',W,4,'近衛的物理傷害 +8%；每回合開始時近衛恢復最大 HP 3%。','rogue_4_relic_hand_2','【收割者】【武者】【斗士】攻击无视目标70%防御，拥有折戟-裂岩时，每秒恢复自身2.5%的生命值'],
  ['R190','波紋之手',C,0,'術師每次以法術傷害命中敵人，該敵人之後受到的術師法術傷害 +3%（每名敵人最多 +15%）。','rogue_4_relic_hand_3','【扩散术师】【链术师】【驭械术师】每对一个单位造成伤害就回复2点技力值，拥有断杖-波纹时，攻击速度+20'],
  ['R191','久居之手',X,0,'每經過一個回合，本場特種傷害 +4%（最多 +20%）。','rogue_4_relic_hand_4','【伏击客】【行商】【怪杰】每在场上存在30秒，攻击力+25%(最多叠加5层)，拥有锈刃-久居时，最多可以叠加8层'],
  ['R192','奧秘之手',U,1,'輔助使用過招牌技能後，之後每回合開始時，生命比例最低的隊友獲得該輔助 ATK 40% 的護盾。','rogue_4_relic_hand_5','【中坚术师】【本源术师】【巫役】每使用过一次技能，自身的技力自然回复速度+0.5/秒，最多叠加4层'],
  ['R193','轟鳴之手',C,0,'術師每造成一次傷害，本回合其傷害 +4%（最多 +20%），回合結束清空。','rogue_4_relic_hand_6','【炮手】【阵法术师】【投掷手】每对一个单位造成伤害就使自身攻击力+15%，最高+150%，5秒未造成伤害则使加成清空'],
  ['R194','煙花之手',S,0,'狙擊造成傷害時有 25% 機率對所有敵人追加自身 ATK 20% 的物理傷害（每名狙擊每回合最多 2 次）。','rogue_4_relic_hand_7','【速射手】【回环射手】【哨戒铁卫】每次攻击命中时，有25%概率发射一枚额外子弹，造成相当于攻击力200%的群体物理伤害'],
  ['R195','開拓之手',P,1,'開戰時先鋒卡牌計數型招牌蓄能 +2。','rogue_6_relic_hand_1','尖兵、冲锋手、策士的部署费用-6，技力需求-50%'],
  ['R196','誅戮之手',W,0,'近衛造成的傷害 +12%。','rogue_6_relic_hand_2','武者、无畏者、术战者对周围四格敌人造成的伤害提升至200%'],
  ['R197','堅禦之手',T,2,'戰鬥中重裝 ATK 與最大 HP +20%；開戰維持生命比例。','rogue_6_relic_hand_3','铁卫、哨戒铁卫、不屈者部署时和技能结束后攻击力和最大生命+100%，加成在60秒内递减'],
  ['R198','懾空之手',S,0,'狙擊使用招牌技能後，本回合其傷害 +30%。','rogue_6_relic_hand_4','炮手、散射手、裂空炮手开启技能时攻击力+150%，持续5秒'],
  ['R199','護愈之手',M,4,'有醫療存活時，全隊承受的持續傷害 −30%。','rogue_6_relic_hand_6','疗养师、行医、护佑者攻击范围内的我方干员免疫异常状态'],
  ['R200','剿襲之手',S,0,'開戰時若有狙擊存活，對所有敵人造成狙擊中最高 ATK 30% 的物理傷害。','rogue_6_relic_hand_7','敌人进入秘术师、神射手、猎手的攻击范围内时，受到一次攻击力300%的法术或物理伤害和50%的法术或物理脆弱（持续3秒）']
 ];
 const old=FrontierCurioData,added={};
 for(const [id,name,role,category,effect,oid,oeffect] of rows){
  if(old.entries[id])continue;
  added[id]=Object.freeze({id,name,effect:'限定'+NAME[role]+'：'+effect,category,catalogType:'run_curio',rank:'rare',hand205:role,
   icon:Object.freeze({path:'assets/curios/'+id+'.png',source:'official_game_asset',sourceTitle:name}),
   original137:Object.freeze({topic:oid.slice(0,7),id:oid,name,icon:oid,effect:oeffect,rarity:5}),
   ...(id==='R197'?{mechanics137:Object.freeze([Object.freeze({kind:'stats',values:{atk:.2,max:.2},roles:[T]})])}:{})});
 }
 // 自創收藏品全部改為原作收藏品：保留原 ID（舊存檔不失效），名稱／效果／圖示換成原作；
 // mechanics137 一律給值（空陣列也算），讓舊的自創掛鉤在原作規則下停用。舊規則局（legacyEntries）不受影響。
 const S2=(kind,extra)=>Object.freeze({kind,...extra});
 const replaced=[
  ['R002','突擊協議－利刃','開戰時每有一名存活先鋒或近衛，該戰先鋒與近衛造成的傷害 +3%（最多 +15%）。','rogue_1_relic_n18','战斗编队中每有一名先锋和近卫干员，所有先锋和近卫干员的攻击力+8%',[]],
  ['R009','遠程協議－遙擊','開戰時每有一名存活醫療或狙擊，該戰醫療與狙擊造成的傷害 +3%（最多 +15%）。','rogue_1_relic_n22','战斗编队中每有一名医疗和狙击干员，所有医疗和狙击干员的攻击力+8%',[]],
  ['R010','「游禽的右眼」','戰鬥中近衛與狙擊 ATK +8%，輔助與術師 ATK −3%。','rogue_1_relic_m01','所有近卫和狙击干员的攻击力+15%，所有辅助和术师干员的攻击力-5%',[S2('stats',{values:{atk:.08},roles:['WARRIOR','SNIPER']}),S2('stats',{values:{atk:-.03},roles:['SUPPORT','CASTER']})]],
  ['R011','黃金平原','每名幹員每場首次使用招牌技能後，卡牌計數型招牌蓄能 +1。','rogue_6_relic_fight_27','我方干员技能结束时获得2点技力',[]],
  ['R012','鐵衛－無鋒','重裝受到敵人直接攻擊後，獲得 20 護盾（每名重裝每回合一次）。','rogue_1_relic_p15','所有【重装】干员在受到攻击后获得2点技力',[]],
  ['R013','折戟－浴血','近衛造成傷害時，卡牌計數型招牌蓄能 +1（每名近衛每回合一次）。','rogue_1_relic_p08','所有【近卫】干员在攻击后获得2点技力',[]],
  ['R016','支柱－聯手','開戰時每有一名存活輔助，全隊卡牌計數型招牌蓄能 +1（最多 +2）。','rogue_3_relic_book_8','场上每有一名辅助干员，所有自然回复技能的技力恢复+0.2/秒（最多叠加8次）',[]],
  ['R017','斷杖－同調','術師使用招牌技能後，本回合所有術師傷害 +8%／每名存活術師（最多 +16%）。','rogue_6_relic_book_5','场上每有一名术师干员，术师干员技能结束时获得3点技力',[]],
  ['R019','第一法則','幹員每次使用招牌技能後，卡牌計數型招牌蓄能 +1。','rogue_6_relic_fight_28','我方干员技能结束时获得4点技力',[]],
  ['R020','「綻放」','幹員受到敵人直接攻擊時，卡牌計數型招牌蓄能 +1（每名幹員每回合一次）。','rogue_1_relic_q22','所有干员每次受到伤害时回复1点技力，每次受到元素损伤时回复1点技力',[]],
  ['R033','「見衡」','我方對已破招（失衡）的敵人造成的傷害 +15%。','rogue_5_relic_custog_7','敌人进入失衡状态后，防御力，法术抗性-30%，持续10秒',[]],
  ['R036','冰中火','我方法術傷害 +6%；敵人同時帶有兩種不同異常時改為 +12%。','rogue_6_relic_fight_21','敌人受到的元素损伤和元素伤害+75%',[S2('damage',{filter:'artsAnomaly',value:.06})]],
  ['R037','文學的開端','對卡茲戴爾地區敵人造成的傷害 +12%；其他地區為 +4%。','rogue_4_relic_fight_3','对【萨卡兹】敌人造成的物理与法术伤害提升50%',[]],
  ['R040','仇名錄','我方造成的傷害 +2%；本局每擊倒一名敵人再 +0.2%（最多 +20%）。','rogue_6_relic_artifact_7','我方干员的攻击力+2%，每击倒一名敌人永久额外+0.2%（最高+200%）',[]],
  ['R043','精選獸肉罐頭','每回合開始時，存活幹員各恢復 5 HP。','rogue_2_relic_grace_1','可携带干员+1，所有我方单位每秒回复3点生命',[S2('regen143',{value:5})]],
  ['R045','湧動之餐','幹員直接提供的治療與護盾量 +10%；全隊承受的持續傷害 −12%。','rogue_1_relic_sp05','所有我方单位受到的治疗和生命回复效果+30%，且受到的元素损伤-30%',[S2('healAmp143',{value:.1}),S2('reduce',{filter:'rangedDot',value:.12}),S2('reduce',{filter:'meleeDot',value:.12})]],
  ['R048','「枯木的回聲」','每回合開始時，存活幹員各恢復 20 HP；戰鬥中全隊最大 HP −10%。','rogue_3_relic_fight_7','所有干员每秒恢复50生命值，但最大生命-25%',[S2('regen143',{value:20}),S2('stats',{values:{max:-.1}})]],
  ['R050','湖中神盾','每場開戰時全隊獲得 30 護盾，且最大 HP +10%；開戰維持生命比例。','rogue_3_relic_fight_21','护盾值+1；战斗开始时如果拥有护盾值，所有我方单位的最大生命+60%',[S2('openingShield',{value:30}),S2('stats',{values:{max:.1}})]],
  ['R054','友誼之證','每場戰鬥勝利時，額外獲得 2 源石碇。','rogue_1_relic_m07','战斗掉落的源石锭+30%',[]],
  ['R056','財眼','取得時獲得 3 源石碇；每局只生效一次。','rogue_4_relic_explore_10','源石锭+5，被派遣的队员可以额外带回5源石锭',[S2('coins',{value:3})]],
  ['R060','至寶指環','每場戰鬥勝利時，額外獲得 3 源石碇。','rogue_1_relic_r32','战斗掉落的源石锭+50%',[]]
 ];
 const rules=globalThis.FrontierCurioStacking145?.rules;
 for(const [id,name,effect,oid,oeffect,ms] of replaced){
  const prev=old.entries[id];if(!prev)continue;
  const d={...prev,name,effect,mechanics137:Object.freeze(ms),original205:true,
   icon:Object.freeze({path:'assets/curios/O205_'+id+'.png',source:'official_game_asset',sourceTitle:name}),
   original137:Object.freeze({topic:oid.slice(0,7),id:oid,name,icon:oid,effect:oeffect})};
  const rule=rules?.(d);if(rule)d.effect+=' '+rule;
  added[id]=Object.freeze(d);
 }
 // —— 既有收藏品往原作機制還原 ——
 const BREAK={R141:'PIONEER',R066:'WARRIOR',R145:'TANK',R148:'SNIPER',R070:'CASTER',R155:'MEDIC',R153:'SUPPORT',R157:'SPECIAL'};
 const patch=(id,fn)=>{const prev=added[id]||old.entries[id];if(!prev)return;const d=fn({...prev});const rule=rules?.(d);d.effect=(d.baseEffect205||d.effect)+(rule?' '+rule:'');delete d.baseEffect205;added[id]=Object.freeze(d)};
 // 原作：被暈眩、冰凍、束縛的敵人每秒受法術傷害 → 回合結束時，受控敵人受到固定法術傷害。
 for(const [id,n] of [['R163',20],['R164',25],['R165',35]])patch(id,d=>({...d,mechanics137:Object.freeze([]),control205:n,baseEffect205:'我方回合結束時，處於暈眩、束縛、冰凍或已破招的敵人各受到 '+n+' 點法術傷害。'}));
 // 原作：術師生命 −40%、法術傷害 +70% → 改為法術傷害加成而非 ATK。
 patch('R152',d=>({...d,mechanics137:Object.freeze([Object.freeze({kind:'stats',values:{max:-.15},roles:['CASTER']})]),baseEffect205:'戰鬥中術師最大 HP −15%，術師造成的法術傷害 +20%；維持生命比例。'}));
 // 原作「突破」：部署費用 −X、生命 +Y → 部署費用換算為該職業每回合首張卡牌費用 −1。
 for(const [id,r] of Object.entries(BREAK))patch(id,d=>({...d,break205:r,baseEffect205:d.effect.split(' 同類百分比')[0].replace(/。$/,'')+'；每回合該職業打出的第一張卡牌費用 −1（最低 0）。'}));
 // 數值比例統一（原作 15%／25%／35% 三階、源石錠約五成換算）。
 const statPatch=(id,atk,rank,text)=>patch(id,d=>({...d,rank,mechanics137:Object.freeze([Object.freeze({...d.mechanics137[0],values:{atk}})]),baseEffect205:text}));
 statPatch('R030',.06,'normal','戰鬥中先鋒、近衛、重裝與特種 ATK +6%。');
 statPatch('R062',.14,'rare','戰鬥中先鋒、近衛、重裝與特種 ATK +14%。');
 for(const [id,v] of [['R058',5],['R104',3],['R105',3],['R167',9]])patch(id,d=>({...d,mechanics137:Object.freeze(d.mechanics137.map(m=>m.kind==='coins'?Object.freeze({...m,value:v}):m)),baseEffect205:d.effect.replace(/獲得 \d+ 源石碇/,'獲得 '+v+' 源石碇').split(' 同類百分比')[0]}));
 const entries=Object.freeze({...old.entries,...added});
 globalThis.FrontierCurioData=Object.freeze({...old,entries,forRun:r=>r?.curios&&!r.curios.rules137?old.legacyEntries:entries});

 let registered=false;
 function register(){
  if(registered||!globalThis.FrontierCurioOriginal137||!globalThis.FrontierCurioEngine?.registerOriginal)return false;registered=true;
  const E=FrontierCurioEngine,O=FrontierCurioOriginal137,role=O.role,charge=O.charge;
  const alive=c=>c.team.filter(a=>a.hp>0&&!a.exited&&!a.friendly75&&a.operator!=='flow');
  const of=(c,r)=>alive(c).filter(a=>role(a)===r);
  const actor=(c,id)=>id?c.team.find(a=>a.uid===id||a.operator===id||a.id===id):null;
  const ownerIs=(c,e,r)=>{const a=actor(c,e.owner);return a&&a.hp>0&&role(a)===r?a:null};
  const add=(e,n)=>{if(n>0)e.mult=(e.mult||0)+n};
  const key=a=>a.uid||a.id;
  const enemies=c=>c.battle?.enemies.filter(x=>x.hp>0&&!x.exited)||[];
  const reg=(id,ev,cond,fn,k='')=>E.registerOriginal(id,ev,null,cond,fn,k);
  const bump=(bag,k,max)=>{bag[k]=Math.min(max,(bag[k]||0)+1);return bag[k]};
  // 追加傷害（c.hit）由原有的遞迴防護處理，不會再觸發收藏品效果。
  reg('R171','turnStart',()=>true,(e,c)=>{for(const a of of(c,T)){const t=c.randomEnemy();if(t)c.hit(t,Math.round(a.def*.4),'arts')}});
  reg('R172','damage',(e,c)=>!!ownerIs(c,e,S)&&e.target?.hp>0&&!e.target.boss&&e.target.hp<=e.target.max*.1,(e,c)=>c.hit(e.target,e.target.hp+(e.target.block||0),'true'));
  reg('R173','damage',(e,c)=>{const a=ownerIs(c,e,U);return !!a&&e.target?.hp>0&&(c.turn['R173:'+key(a)]||0)<2},(e,c)=>{const a=actor(c,e.owner);bump(c.turn,'R173:'+key(a),2);c.hit(e.target,Math.max(1,Math.round(e.target.hp*.03)),'arts')});
  reg('R174','damage',(e,c)=>{const a=ownerIs(c,e,C);return !!a&&e.target?.hp>0&&!c.turn['R174:'+key(a)]},(e,c)=>{const a=actor(c,e.owner);c.turn['R174:'+key(a)]=1;c.hit(e.target,Math.round(a.atk*.2),'arts')});
  reg('R175','beforeDamage',(e,c)=>!!ownerIs(c,e,W)&&e.damageType==='physical',(e,c)=>{const a=actor(c,e.owner);add(e,Math.min(.25,.7*(e.target?.def||0)/Math.max(1,a.atk)))});
  reg('R176','beforeDamage',(e,c)=>!!ownerIs(c,e,X)&&of(c,X).length===1,e=>add(e,.18));
  reg('R177','originalStart137',()=>true,(e,c)=>{for(const a of of(c,P))charge(c,a,1)});
  reg('R177','kill',(e,c)=>{const a=ownerIs(c,e,P);return !!a&&!c.turn['R177:'+key(a)]},(e,c)=>{const a=actor(c,e.owner);c.turn['R177:'+key(a)]=1;charge(c,a,1)},':kill');
  reg('R178','damage',(e,c)=>{const a=ownerIs(c,e,T);return !!a&&!c.turn['R178:'+key(a)]},(e,c)=>{const a=actor(c,e.owner);c.turn['R178:'+key(a)]=1;c.shield(a,Math.round(a.atk*.6))});
  reg('R179','turnStart',()=>true,(e,c)=>{for(const a of of(c,M)){const t=c.randomEnemy();if(t)c.hit(t,Math.round(a.atk*.2),'arts')}});
  reg('R180','kill',(e,c)=>!!ownerIs(c,e,W),(e,c)=>bump(c.flags,'R180',10));
  reg('R180','beforeDamage',(e,c)=>!!ownerIs(c,e,W),(e,c)=>add(e,.02*(c.flags.R180||0)),':amp');
  reg('R181','damage',(e,c)=>!!ownerIs(c,e,S),(e,c)=>bump(c.turn,'R181:'+key(actor(c,e.owner)),5));
  reg('R181','beforeDamage',(e,c)=>!!ownerIs(c,e,S),(e,c)=>add(e,.04*(c.turn['R181:'+key(actor(c,e.owner))]||0)),':amp');
  reg('R182','signature137',(e,c)=>e.actor&&role(e.actor)===C,(e,c)=>bump(c.flags,'R182:'+key(e.actor),4));
  reg('R182','beforeDamage',(e,c)=>!!ownerIs(c,e,C),(e,c)=>add(e,.06*(c.flags['R182:'+key(actor(c,e.owner))]||0)),':amp');
  reg('R183','beforeIncoming',(e,c)=>e.direct&&!!e.target&&e.target.hp>0&&e.actor&&role(e.actor)===T&&!c.turn['R183:'+key(e.actor)],(e,c)=>{c.turn['R183:'+key(e.actor)]=1;c.hit(e.target,Math.round(e.actor.atk*.3),'true')});
  reg('R184','kill',(e,c)=>!!ownerIs(c,e,P)&&!c.turn.R184,(e,c)=>{c.turn.R184=1;c.draw(1)});
  reg('R185','beforeDamage',(e,c)=>!!ownerIs(c,e,S)&&e.target?.max>0,e=>add(e,.2*Math.max(0,1-e.target.hp/e.target.max)));
  reg('R186','turnStart',(e,c)=>(c.battle?.turn||0)>=3&&!c.flags.R186,(e,c)=>{c.flags.R186=1;for(const a of of(c,U))c.shield(a,Math.round(a.max*.2))});
  reg('R187','lowHp',(e,c)=>!c.flags.R187&&of(c,M).length>0&&e.actor?.hp>0&&e.actor.hp/e.actor.max<.2,(e,c)=>{c.flags.R187=1;c.heal(e.actor,Math.round(e.actor.max*.3))});
  reg('R188','signature137',(e,c)=>e.actor&&role(e.actor)===P,(e,c)=>bump(c.flags,'R188:'+key(e.actor),5));
  reg('R188','beforeDamage',(e,c)=>!!ownerIs(c,e,P),(e,c)=>add(e,.05*(c.flags['R188:'+key(actor(c,e.owner))]||0)),':amp');
  reg('R189','beforeDamage',(e,c)=>!!ownerIs(c,e,W)&&e.damageType==='physical',e=>add(e,.08));
  reg('R189','turnStart',()=>true,(e,c)=>{for(const a of of(c,W))c.heal(a,Math.ceil(a.max*.03),{silent:true})},':regen');
  // 敵方 RES 會被戰鬥引擎重算，改以「每名敵人疊層、術師法傷提升」等效呈現削抗。
  reg('R190','damage',(e,c)=>!!ownerIs(c,e,C)&&e.damageType==='arts'&&e.target&&(e.target.r190||0)<5,(e,c)=>{e.target.r190=(e.target.r190||0)+1});
  reg('R190','beforeDamage',(e,c)=>!!ownerIs(c,e,C)&&e.damageType==='arts'&&(e.target?.r190||0)>0,e=>add(e,.03*e.target.r190),':amp');
  reg('R191','turnStart',()=>true,(e,c)=>bump(c.flags,'R191',5));
  reg('R191','beforeDamage',(e,c)=>!!ownerIs(c,e,X),(e,c)=>add(e,.04*Math.max(0,(c.flags.R191||0)-1)),':amp');
  reg('R192','signature137',(e,c)=>e.actor&&role(e.actor)===U,(e,c)=>{c.flags['R192:'+key(e.actor)]=1});
  reg('R192','turnStart',()=>true,(e,c)=>{for(const a of of(c,U))if(c.flags['R192:'+key(a)]){const low=alive(c).sort((x,y)=>x.hp/x.max-y.hp/y.max)[0];if(low)c.shield(low,Math.round(a.atk*.4))}},':turn');
  reg('R193','damage',(e,c)=>!!ownerIs(c,e,C),(e,c)=>bump(c.turn,'R193:'+key(actor(c,e.owner)),5));
  reg('R193','beforeDamage',(e,c)=>!!ownerIs(c,e,C),(e,c)=>add(e,.04*(c.turn['R193:'+key(actor(c,e.owner))]||0)),':amp');
  reg('R194','damage',(e,c)=>{const a=ownerIs(c,e,S);return !!a&&(c.turn['R194:'+key(a)]||0)<2&&c.random()<.25},(e,c)=>{const a=actor(c,e.owner);bump(c.turn,'R194:'+key(a),2);for(const t of enemies(c))c.hit(t,Math.round(a.atk*.2),'physical')});
  reg('R195','originalStart137',()=>true,(e,c)=>{for(const a of of(c,P))charge(c,a,2)});
  reg('R196','beforeDamage',(e,c)=>!!ownerIs(c,e,W),e=>add(e,.12));
  reg('R198','signature137',(e,c)=>e.actor&&role(e.actor)===S,(e,c)=>{c.turn['R198:'+key(e.actor)]=1});
  reg('R198','beforeDamage',(e,c)=>{const a=ownerIs(c,e,S);return !!a&&!!c.turn['R198:'+key(a)]},e=>add(e,.3),':amp');
  reg('R199','beforeIncoming',(e,c)=>e.dot&&of(c,M).length>0,e=>{e.reduction=(e.reduction||0)+Math.floor(e.amount*.3)});
  reg('R200','originalStart137',(e,c)=>of(c,S).length>0,(e,c)=>{const atk=Math.max(...of(c,S).map(a=>a.atk));for(const t of enemies(c))c.hit(t,Math.round(atk*.3),'physical')});
  // —— 自創收藏品改為原作後的效果 ——
  const ownerIn=(c,e,list)=>{const a=actor(c,e.owner);return a&&a.hp>0&&list.includes(role(a))?a:null};
  const count=(c,list)=>alive(c).filter(a=>list.includes(role(a))).length;
  reg('R002','beforeDamage',(e,c)=>!!ownerIn(c,e,[P,W]),(e,c)=>add(e,Math.min(.15,.03*count(c,[P,W]))));
  reg('R009','beforeDamage',(e,c)=>!!ownerIn(c,e,[M,S]),(e,c)=>add(e,Math.min(.15,.03*count(c,[M,S]))));
  reg('R011','signature137',(e,c)=>!!e.actor&&!c.flags['R011:'+key(e.actor)],(e,c)=>{c.flags['R011:'+key(e.actor)]=1;charge(c,e.actor,1)});
  reg('R012','beforeIncoming',(e,c)=>e.direct&&e.actor&&role(e.actor)===T&&!c.turn['R012:'+key(e.actor)],(e,c)=>{c.turn['R012:'+key(e.actor)]=1;c.shield(e.actor,20)});
  reg('R013','damage',(e,c)=>{const a=ownerIs(c,e,W);return !!a&&!c.turn['R013:'+key(a)]},(e,c)=>{const a=actor(c,e.owner);c.turn['R013:'+key(a)]=1;charge(c,a,1)});
  reg('R016','originalStart137',(e,c)=>of(c,U).length>0,(e,c)=>{const n=Math.min(2,of(c,U).length);for(const a of alive(c))charge(c,a,n)});
  reg('R017','signature137',(e,c)=>!!e.actor&&role(e.actor)===C,(e,c)=>{c.turn.R017=Math.min(.16,.08*of(c,C).length)});reg('R017','beforeDamage',(e,c)=>!!ownerIs(c,e,C)&&!!c.turn.R017,(e,c)=>add(e,c.turn.R017),':amp');
  reg('R019','signature137',(e,c)=>!!e.actor,(e,c)=>charge(c,e.actor,1));
  reg('R020','beforeIncoming',(e,c)=>e.direct&&!!e.actor&&e.actor.hp>0&&!c.turn['R020:'+key(e.actor)],(e,c)=>{c.turn['R020:'+key(e.actor)]=1;charge(c,e.actor,1)});
  reg('R033','beforeDamage',e=>!!(e.target?.action?.broken||e.target?.special?.solved),e=>add(e,.15));
  reg('R037','beforeDamage',(e,c)=>!!actor(c,e.owner),(e,c)=>add(e,['kazdel','kazdel_wasteland'].includes(c.run?.expedition?.regionId)?.12:.04));
  reg('R040','kill',()=>true,(e,c)=>{c.s.routes??={};c.s.routes.r040=Math.min(90,(c.s.routes.r040||0)+1)});
  reg('R040','beforeDamage',(e,c)=>!!actor(c,e.owner),(e,c)=>add(e,.02+.002*(c.s.routes?.r040||0)),':amp');
  const income=(id,n)=>reg(id,'battleEnd',e=>!!e.won,(e,c)=>{if(c.run)c.run.fieldPoints=(c.run.fieldPoints||0)+n});
  income('R054',2);income('R060',3);
  // —— 既有收藏品還原 ——
  const controlled=t=>!!(t&&t.hp>0&&(t.skipNextOrdinaryAction||t.skipNextControllableAction||t.action?.broken||t.special?.solved||t.statuses?.some(x=>['stun','bind','freeze'].includes(x.id)&&x.stacks>0)));
  // 卡牌戰鬥的 battle.phase 常為 null，原有 turnEnding137 不一定送出；補送 turnEnd205（兩者擇一，不會重複）。
  const prevEnd=endTurn;endTurn=function(...args){const b=R()?.battle;if(R()?.curios?.rules137===137&&b&&!(b.phase==='player'&&b.operatorPending?.length===0)&&b.phase!=='enemy')FrontierCurios.emit('turnEnd205');const out=prevEnd.apply(this,args);const nb=R()?.battle;
   // 回合結束的收藏品傷害可能擊倒最後一名敵人；原流程不會再判定勝負，補判一次以免戰鬥卡住。
   if(nb&&nb.enemies?.length&&nb.enemies.every(e=>e.hp<=0||e.exited)&&typeof checkBattle==='function'&&checkBattle()){save();render()}return out};
  for(const id of ['R163','R164','R165'])for(const ev of ['turnEnding137','turnEnd205'])reg(id,ev,(e,c)=>!c.turn[id+':end'],(e,c)=>{c.turn[id+':end']=1;const n=FrontierCurioData.entries[id].control205||0;for(const t of enemies(c))if(controlled(t))c.hit(t,n,'arts')},':'+ev);
  reg('R152','beforeDamage',(e,c)=>!!ownerIs(c,e,C)&&e.damageType==='arts',e=>add(e,.2));
  const breakOf=d=>Object.values(FrontierCurioData.entries).filter(x=>x.break205&&E.active(R().curios,x.id)).map(x=>x.break205);
  const ownerActor=(r,d,card)=>{const owner=d.owner||globalThis.FrontierOperatorGameV113?.effects?.definitions?.get(card.id)?.owner;return owner&&owner!=='common'?r.team.find(a=>a.id===owner||a.uid===owner||a.operator===owner):null};
  // 查詢卡牌是純函式；折扣在卡牌實際打出（cardUsed）時才消耗。
  const prevStats=cardStats;cardStats=function(card){const d=prevStats(card);const r=R();if(!r?.battle||r.curios?.rules137!==137||card?.generated||!(d.cost>0))return d;const a=ownerActor(r,d,card),p=a&&role(a);if(p&&breakOf(d).includes(p)&&!r.curios.battle?.turn?.flags?.['break205:'+p]){d.cost=Math.max(0,d.cost-1);d.break205=true}return d};
  for(const [id,p] of Object.entries(BREAK))reg(id,'cardUsed',(e,c)=>{if(e.generated)return false;const a=actor(c,e.owner);return !!a&&role(a)===p&&!c.turn['break205:'+p]},(e,c)=>{c.turn['break205:'+p]=1},':break');
  for(const id of Object.keys(added))E.implemented.add(id);
  // 只在隊伍有對應職業時才會出現在候選中，避免拿到無效收藏品。
  // 純「卡牌計數型蓄能」的效果：隊伍裡沒有可蓄能的對應幹員時不出現（重裝、術師、醫療、輔助目前都沒有這類幹員）。
  const CHARGE_ONLY={R177:P,R195:P,R013:W,R011:'*',R019:'*',R020:'*',R016:'*'};
  const canCharge=a=>{const d=globalThis.FrontierOperatorGameV113?.rules?.[a.operator]?.[a.form||'standard'];return !!d?.cardCountChargeEligible&&!d.resource};
  const eligible=O.eligible;O.eligible=(r,id)=>{const d=FrontierCurioData.entries[id];if(d?.hand205&&r?.team&&!r.team.some(a=>a.hp>0&&role(a)===d.hand205))return false;const need=CHARGE_ONLY[id];if(need&&r?.curios?.rules137===137&&r?.team&&!r.team.some(a=>a.hp>0&&(need==='*'||role(a)===need)&&canCharge(a)))return false;return eligible(r,id)};
  return true;
 }
 if(!register()){const wait=()=>{if(!register())setTimeout(wait,0)};setTimeout(wait,0)}
 // 傷害解析演出預覽：只在本機開發環境載入，線上站台不會請求這支檔。
 if(/^(localhost|127\.0\.0\.1)$/.test(location.hostname)){const s=document.createElement('script');s.src='dmg-preview205.js?t='+Date.now();document.head.append(s)}
 return{ids:Object.keys(added),register};
})();
