'use strict';
/* 第三層首領池（claude334midboss）：13 地區各 3 隻本家首領，依遠征序號抽一隻（重新載入結果一致）。
   只影響一般遠征第三層（mid）首領；第五層首領與結局綁定不變，灰域縱深不經過此抽選。
   各首領機制以原作能力為藍本，轉譯成回合卡牌：持續時間改為回合、範圍改為隊伍順序（最前／最後）、
   部署格改為「圍住某名幹員」的場上單位；招牌技能綁在首領既有的可破韌特殊攻擊上，破韌即可取消。
   數值為本作平衡（第三層首領約 2500～3000 HP、攻擊約 150），不直接沿用原作數值。 */
globalThis.FrontierMidBoss333=(()=>{
 const X=globalThis.FrontierRegional75,REG=globalThis.FrontierRegionalEnemies,E=globalThis.FrontierEnemyData;
 if(!X||!REG||!E?.layer3Pool333)return null;
 const POOL=E.layer3Pool333,units=()=>E.units||{};
 const run=()=>typeof R==='function'?R():null;
 const roll=(...parts)=>{let h=2166136261;for(const ch of parts.join('|')){h^=ch.codePointAt(0);h=Math.imul(h,16777619)>>>0}return h/4294967296};
 const living=e=>!!e&&e.hp>0&&!e.exited;
 const mine=s=>s?.region75?.kind==='mid333'?s.region75:null;
 const bossOf=s=>s?.enemies?.find(e=>e.uid===s.region75?.bossUid);
 const team=s=>(s?.team||run()?.team||[]).filter(a=>living(a)&&!a.friendly75);
 const others=(s,b)=>s.enemies.filter(e=>living(e)&&e.uid!==b.uid&&!e.t333&&!e.device75);
 const minions=(s,b)=>s.enemies.filter(e=>living(e)&&e.minion333&&e.owner333===b.uid);
 const tokens=(s,k)=>s.enemies.filter(e=>living(e)&&e.t333&&(!k||e.t333===k));
 const opBy=(s,uid)=>team(s).find(a=>a.uid===uid);
 const opName=a=>globalThis.FrontierCapture?.units?.[a?.id]?.name||a?.name||'幹員';
 const newUid=s=>{let n=(s.serial75||0)+1;while(s.enemies?.some(e=>e.uid==='e'+(9000+n)))n++;s.serial75=n;return 'e'+(9000+n);};
 const hurtOne=(s,a,raw,type='arts')=>{const D=globalThis.FrontierOperatorDamageV113?.create();if(!D||!living(a))return;D.takeDamage(s,a,D.calculate(a,Math.max(1,Math.floor(raw)),type).damage,{sourceKind:'region75'},type);};
 const hurtAll=(s,raw,type='arts')=>{for(const a of team(s))hurtOne(s,a,raw,type);};
 const inflict=(a,k,n=1)=>{if(living(a)&&n>0)globalThis.FrontierMedicine?.inflict(a,k,n);};
 const stun=(s,a)=>{if(living(a))a.stunnedTurn=Math.max(a.stunnedTurn||0,s.turn+1);};
 const weaken=a=>{if(living(a))a.regionalAttackWeaken=true;};
 const tax=(s,n=1)=>{s.regionalApTax=Math.max(s.regionalApTax||0,n);};
 const heal=(e,r)=>{if(living(e))e.hp=Math.min(e.max,e.hp+Math.max(1,Math.floor(e.max*r)));};
 const kill=t=>{t.hp=0;t.mechanicRemoved=true;};
 const frozen=(s,a)=>a?.status?.freeze>0||a?.drug?.freezeSkillLockedUntil>=s.turn;
 const shred=(m,a,n,cap)=>{m.shred??={};m.shred[a.uid]=Math.min(n*cap,(m.shred[a.uid]||0)+n);};
 const A=b=>b.baseAtk333||b.atk;
 const scaleAtk=(b,k)=>{b.atk=Math.max(1,Math.floor(A(b)*k));};
 const TOKEN={c4:'frontier333_c4',trap:'frontier333_trap',cube:'frontier333_cube',gear:'frontier333_gear',ice:'frontier333_ice',crystal:'frontier333_crystal',flaw:'frontier333_flaw',food:'enemy_10059_cjgfod'};
 const TOKEN_ART={ice:'crystal'};/* 其餘裝置由單位本身的官方圖或 Spine 模型顯示 */
 function push(s,e){Object.assign(e,{icon:e.icon||'◇',block:e.block||0,poison:e.poison||0,vuln:e.vuln||0,captureTries:0});s.enemies.push(e);return e;}
 function place(s,b,k,o={}){if(s.enemies.filter(living).length>=8)return null;const uid=newUid(s),species=o.species||TOKEN[k],def=units()[species],hp=o.hits||o.hp||1;
  return push(s,{id:uid,uid,species,name:o.name||def?.name||'裝置',t333:k,hits333:!!o.hits,owner333:b.uid,target333:o.target,due333:o.due,summoned75:true,regionBoss:true,boss:false,elite:false,hp,max:hp,atk:0,def:0,res:0,intent:'defend',damageType:'none',action:{kind:'defend',damageType:'none'},mechanicTier:b.mechanicTier||0});}
 /* 阿利斯泰爾的裝備：三種官方裝備輪流生成，活化效果各不相同。 */
 const GEAR344=['frontier333_gear','frontier333_gear_wand','frontier333_gear_vest'];
 const dropGear=(s,b,m)=>{if(tokens(s,'gear').length<3&&place(s,b,'gear',{hits:3,species:GEAR344[(m.gearSeq||0)%3]}))m.gearSeq=(m.gearSeq||0)+1;};
 function minion(s,b,species,o={},cap=3){const def=units()[species];if(!def||!living(b))return null;if(s.enemies.filter(e=>e.minion333&&living(e)&&e.species===species).length>=cap)return null;if(s.enemies.filter(e=>living(e)&&!e.t333&&!e.device75).length>=5)return null;
  const uid=newUid(s),hp=Math.max(80,Math.floor(b.max*(o.hp||.1))),dmg=o.dmg||FrontierRegionalEnemies.damageOf(species);
  return push(s,{id:uid,uid,species,name:o.name||def.name,minion333:true,owner333:b.uid,summoned75:true,boss:false,elite:false,regionBoss:false,hp,max:hp,atk:Math.max(25,Math.floor(A(b)*(o.atk||.4))),def:def.sourceStats.def>300?15:0,res:Math.min(25,Math.round(def.sourceStats.res/3)),intent:'attack',damageType:dmg,action:{kind:'attack',damageType:dmg,breakable:false,breakWindow:false},mechanicTier:b.mechanicTier||0,...(o.charge?{charge333:o.charge}:{})});}
 function resetBoss(t){t.special=null;t.statuses=[];t.ignite=[];t.counters={};t.counterExpiry={};if(t.resReduction){t.res=Math.min(100,t.res+t.resReduction.applied);delete t.resReduction;}for(const r of t.armorReductions||[])t.def+=r.applied;t.armorReductions=[];delete t.skipNextOrdinaryAction;delete t.skipNextControllableAction;t.nextSpecialTurn=Math.min(t.nextSpecialTurn||99,(run()?.battle?.turn||0)+2);}
 const counts=s=>{const c={};for(const t of tokens(s,'flaw'))c[t.target333]=(c[t.target333]||0)+1;return c;};
 const pol=(s,m,a)=>{const i=(s.team||[]).filter(x=>!x.friendly75).findIndex(x=>x.uid===a?.uid);return ((i<0?0:i)+(m.flip?.[a?.uid]?1:0))%2;};
 const POL=['明','晦'];

 /* ================= 39 隻首領 ================= */
 const SPEC={
  /* ---------- 切爾諾伯格：污染與工業殘骸 ---------- */
  enemy_1506_patrt:{label:'行軍・毀滅',dmg:'physical',reborn:.5,hpScale:.75,
   text:'【遊擊隊長】其他敵人攻擊 +15%。\n【行軍】第一形態：每回合結束時獲得 40 護盾；特殊攻擊【投矛】單體攻擊隊伍最後方的幹員。\n【毀滅】首次被擊倒後隔一回合，以 50% HP 再起：攻擊 +20%、DEF +20，不再行軍；每回合敵方行動前對全隊造成 12 真傷，普通攻擊波及 1 人（副目標傷害減半）。',
   begin(s,b,m){for(const e of others(s,b))if(!e.patriot333){e.patriot333=1;e.atk=Math.floor(e.atk*1.15);}if(m.phase===2)hurtAll(s,12,'true');},
   round(s,b,m){if(m.phase===1)b.block=(b.block||0)+40;},
   target(s,b,m,list,sp){if(sp&&m.phase===1)return list.at(-1);},
   incoming(s,b,m,v,raw,sp){if(sp&&m.phase===1)return {raw:Math.floor(raw*.9),hits75:1};if(m.phase===2&&!sp)return {raw,splash:2};},
   phase2(s,b,m){scaleAtk(b,1.2);b.def=(b.def||0)+20;b.block=0;},
   status:(s,m)=>m.phase===1?'行軍':'毀滅'},
  enemy_1503_talula:{label:'烈焚灼息',dmg:'arts',
   text:'攻擊造成法傷，並附加灼燒。\n【烈焚灼息】普通攻擊造成 HP 損失時，附加 1 層龍焰（第二階段 2 層，最多 5 層）；每回合結束時，每層造成 6 真傷，然後 -1 層。\n特殊攻擊【日冕】：攻擊 3 名幹員，命中者再附加 1 層灼燒與 1 層龍焰。\n半血進入第二階段：DEF +20、RES +10。',
   afterHit(s,b,m,a,sp,loss){m.fire??={};m.fire[a.uid]=Math.min(5,(m.fire[a.uid]||0)+(sp?1:m.phase===2?2:1));if(sp)inflict(a,'burn',1);},
   round(s,b,m){for(const a of team(s)){const k=m.fire?.[a.uid]||0;if(k>0){hurtOne(s,a,6*k,'true');m.fire[a.uid]=k-1;}}},
   phase2(s,b,m){b.def=(b.def||0)+20;b.res=Math.min(60,(b.res||0)+10);},
   status:(s,m)=>'龍焰 '+Object.values(m.fire||{}).reduce((n,x)=>n+x,0)+' 層'},
  enemy_1504_cqbw:{label:'炸藥包',dmg:'physical',
   text:'【炸藥包】偶數回合結束時（第二階段每回合），在 HP 最高的幹員身上安置 1 個炸藥包，最多 2 個。需命中 2 次拆除；否則下回合結束時引爆，對目標造成攻擊 120% 的物傷，其他幹員受到一半。\n半血進入第二階段。',
   round(s,b,m){for(const t of tokens(s,'c4'))if(t.due333<=s.turn){kill(t);const v=opBy(s,t.target333);if(v){hurtOne(s,v,b.atk*1.2,'physical');for(const o of team(s))if(o.uid!==v.uid)hurtOne(s,o,b.atk*.6,'physical');}}
    const cap=m.phase===2?2:1;if((m.phase===2||s.turn%2===0)&&tokens(s,'c4').length<cap){const used=new Set(tokens(s,'c4').map(t=>t.target333)),v=team(s).filter(a=>!used.has(a.uid)).sort((x,y)=>y.hp-x.hp)[0];if(v)place(s,b,'c4',{hits:2,due:s.turn+1,target:v.uid});}},
   status:(s,m)=>'炸藥包 '+tokens(s,'c4').length},
  /* ---------- 龍門：都市追擊與情報 ---------- */
  enemy_1507_mephi:{label:'宿主再生',dmg:'arts',
   text:'開戰時召喚 1 名宿主士兵組長。\n【宿主再生】其他敵人每回合恢復 4% 最大 HP。\n【指揮】行動時先使 HP 比例最低的同伴恢復 5% 最大 HP；攻擊只造成 60% 傷害。\n特殊攻擊【號令】：其他敵人攻擊永久 +10%（最多 3 次），並召喚 1 名宿主士兵（最多同時 3 名）。\n半血進入第二階段：治療提高為 8%，攻擊恢復完整傷害。',
   start(s,b,m){minion(s,b,'enemy_1043_zomsbr_2',{hp:.14,atk:.5},1);},
   begin(s,b,m){for(const e of others(s,b))heal(e,.04);},
   incoming(s,b,m,v,raw,sp){/* 360：只治療同伴；連自己也補時，倒下幾人的隊伍會打不完 */const low=others(s,b).sort((x,y)=>x.hp/x.max-y.hp/y.max)[0];if(low)heal(low,m.phase===2?.08:.05);
    if(sp){if((m.orders||0)<3){m.orders=(m.orders||0)+1;for(const e of others(s,b))e.atk=Math.floor(e.atk*1.1);}minion(s,b,'enemy_1043_zomsbr',{hp:.1,atk:.4},3);}
    return {raw:Math.floor(raw*(m.phase===2?1:.6))};},
   status:(s,m)=>'號令 '+(m.orders||0)+'/3'},
  enemy_1501_demonk:{label:'百夫長',dmg:'arts',
   text:'攻擊造成法傷並波及 1 人，副目標傷害減半。\n特殊攻擊【血之斬擊】：附加 2 層流血。\n半血進入第二階段：召喚 2 名薩卡茲刀兵，攻擊 +20%，普通攻擊改為波及 2 人。',
   incoming(s,b,m,v,raw,sp){if(!sp)return {raw,splash:m.phase===2?3:2};},
   afterHit(s,b,m,a,sp){if(sp)inflict(a,'bleed',2);},
   phase2(s,b,m){scaleAtk(b,1.2);for(let i=0;i<2;i++)minion(s,b,'enemy_1071_dftman',{hp:.08,atk:.45},2);}},
  enemy_1115_embald:{label:'無法觸及',dmg:'physical',
   text:'【無法觸及】受到的傷害 -50%。施放特殊攻擊後的下一回合失去減傷；被破韌則失去減傷 2 回合，且受到的傷害 +20%。\n【削弱】攻擊造成 HP 損失時，使目標受到的敵方傷害 +10%（最多 3 層，整場持續）。\n半血進入第二階段：攻擊 +15%，特殊攻擊使目標下一張攻擊牌傷害 -20%。',
   before(s,b,m,t,f){if(t!==b)return f;if(m.breakOpen>=s.turn)return f*1.2;if(m.castOpen>=s.turn)return f;return f*.5;},
   broken(s,b,m){m.breakOpen=s.turn+2;},
   incoming(s,b,m,v,raw,sp){if(sp)m.castOpen=s.turn+1;},
   afterHit(s,b,m,a,sp){m.weak??={};m.weak[a.uid]=Math.min(3,(m.weak[a.uid]||0)+1);if(sp&&m.phase===2)weaken(a);},
   phase2(s,b,m){scaleAtk(b,1.15);},
   status:(s,m)=>m.breakOpen>=s.turn?'破綻（受到的傷害 +20%）':m.castOpen>=s.turn?'破綻':'減傷 50%'},
  /* ---------- 炎國熔岩帶：灼燒與火山研究 ---------- */
  enemy_10137_pycvol:{label:'熔岩汙染',dmg:'arts',
   text:'攻擊造成法傷並波及 3 人（主目標 80%，其餘減半），附加灼燒。\n特殊攻擊【熔岩汙染】：命中者 2 回合內，每回合結束時受到 15 法傷。\n半血進入第二階段：普通攻擊恢復完整傷害並 +25%，灼燒再 +1 層。',
   incoming(s,b,m,v,raw,sp){if(!sp)return {raw:Math.floor(raw*(m.phase===2?1.25:.8)),splash:4};},
   afterHit(s,b,m,a,sp){if(m.phase===2)inflict(a,'burn',1);if(sp){m.lava??={};m.lava[a.uid]=s.turn+1;}},
   round(s,b,m){for(const a of team(s))if(m.lava?.[a.uid]>=s.turn)hurtOne(s,a,15,'arts');},
   status:(s,m)=>'熔岩 '+team(s).filter(a=>m.lava?.[a.uid]>=s.turn).length+' 人'},
  enemy_1546_cliff:{label:'熱力排氣',dmg:'physical',
   text:'【撕裂】攻擊造成 HP 損失時附加 1 層破甲（最多 5 層），每層使目標受到的敵方傷害 +8。\n【熱力排氣】每第 3 回合受到的傷害 +30%。\n特殊攻擊【閃電之手】：連擊 3 次，並使目標下回合無法出牌。\n半血進入第二階段【雷霆之手】：特殊攻擊改為連擊 4 次；擊倒幹員時立刻開始下一次蓄力。',
   before(s,b,m,t,f){return t===b&&s.turn%3===0?f*1.3:f;},
   incoming(s,b,m,v,raw,sp){if(sp){stun(s,v);const n=m.phase===2?4:3;return {raw:Math.floor(raw*(n===4?.28:.33)),hits75:n};}},
   afterHit(s,b,m,a,sp){shred(m,a,8,5);if(sp&&m.phase===2&&a.hp<=0)b.nextSpecialTurn=s.turn+1;},
   status:(s,m)=>s.turn%3===0?'熱力排氣（受到的傷害 +30%）':'下次排氣：第 '+(Math.ceil((s.turn+1)/3)*3)+' 回合'},
  enemy_1522_captan:{label:'船隊',dmg:'arts',reborn:.5,hpScale:.75,
   text:'開戰時召喚 1 艘水手重艇，之後每第 3 回合再召喚 1 艘（最多同時 2 艘）。\n【水砲】第一形態：攻擊最大 HP 最高的幹員，造成法傷並附加腐蝕。\n首次被擊倒後隔一回合，以 50% HP 再起：【連射】改為物理攻擊 DEF 最高的幹員並附加 1 層破甲（每層使受到的敵方傷害 +10，最多 3 層）；【旋風】偶數回合結束時對全隊造成 20 物傷。\n每有 1 名幹員倒下，所有敵人攻擊永久 +10%。',
   dmgOf:m=>m.phase===2?'physical':'arts',
   start(s,b,m){minion(s,b,'enemy_1163_hvymot',{hp:.12,atk:.45},2);},
   round(s,b,m){if(s.turn%3===0)minion(s,b,'enemy_1163_hvymot',{hp:.12,atk:.45},2);if(m.phase===2&&s.turn%2===0)hurtAll(s,20,'physical');},
   target(s,b,m,list){return m.phase===1?list.slice().sort((x,y)=>y.max-x.max)[0]:list.slice().sort((x,y)=>(y.def||0)-(x.def||0))[0];},
   afterHit(s,b,m,a){if(m.phase===2)shred(m,a,10,3);},
   opDown(s,b,m){for(const e of [b,...others(s,b)])e.atk=Math.floor(e.atk*1.1);},
   phase2(s,b,m){b.damageType='physical';},
   status:(s,m)=>m.phase===1?'水砲':'連射・旋風'},
  /* ---------- 薩爾貢：沙塵、補水與疲勞 ---------- */
  enemy_1519_bgball:{label:'進化',dmg:'physical',noAutoPhase:true,
   text:'HP 降至 60% 與 20% 時進化，當回合不行動也無法被攻擊。\n第一形態：受到隊伍最前方幹員的傷害 -60%。\n第二形態：受到隊伍最後方幹員的傷害 -60%。\n完美形態：受到的所有傷害 -60%，但每回合結束時失去 5% 最大 HP。\n偶數回合結束時對全隊造成真傷，三個形態分別為 15、20、25。',
   start(s,b,m){m.form=1;},
   before(s,b,m,t,f,type,a){if(t!==b)return f;if(m.form===3)return f*.4;const o=team(s);if(a&&o.length>=2){if(m.form===1&&a.uid===o[0].uid)return f*.4;if(m.form===2&&a.uid===o.at(-1).uid)return f*.4;}return f;},
   after(s,b,m,t){if(t!==b||b.hp<=0)return;const r=b.hp/b.max;if(m.form===1&&r<=.6){m.form=2;m.phase=2;m.hideTurn=s.turn;}else if(m.form===2&&r<=.2){m.form=3;m.phase=3;m.hideTurn=s.turn;}},
   round(s,b,m){if(s.turn%2===0)hurtAll(s,[0,15,20,25][m.form],'true');if(m.form===3)b.hp=Math.max(1,b.hp-Math.floor(b.max*.05));},
   status:(s,m)=>['','第一形態（受前方傷害 -60%）','第二形態（受後方傷害 -60%）','完美形態'][m.form]},
  enemy_2058_smlion:{label:'敕令',dmg:'physical',reborn:.5,hpScale:.75,
   text:'【閃身】普通攻擊同時命中隊伍中的下一名幹員，副目標傷害減半。\n特殊攻擊【敕令】：使主目標下回合無法出牌，且下回合 AP -1。\n【凱旋】首次被擊倒後隔一回合，以 50% HP 再起：DEF +30、RES +20，普通攻擊改為單體 2 連擊。',
   incoming(s,b,m,v,raw,sp){if(sp){stun(s,v);return;}if(m.phase===2)return {raw:Math.floor(raw*.6),hits75:2};return {raw,splash:2};},
   phase2(s,b,m){b.def=(b.def||0)+30;b.res=Math.min(70,(b.res||0)+20);},
   status:(s,m)=>m.phase===1?'閃身':'凱旋'},
  enemy_7031_ghking:{label:'湮滅',dmg:'arts',
   text:'攻擊造成法傷，並附加灼燒。\n特殊攻擊【湮滅】：攻擊 3 名幹員並附加 2 層灼燒，主目標下回合無法出牌；施放後的下一回合，受到的傷害 -40%。\n半血進入第二階段：攻擊 +25%，普通攻擊改為單體 2 連擊。',
   incoming(s,b,m,v,raw,sp){if(sp){stun(s,v);m.ghost=s.turn+1;return;}if(m.phase===2)return {raw:Math.floor(raw*.6),hits75:2};},
   afterHit(s,b,m,a,sp){if(sp)inflict(a,'burn',2);},
   before(s,b,m,t,f){return t===b&&m.ghost===s.turn?f*.6:f;},
   phase2(s,b,m){scaleAtk(b,1.25);},
   status:(s,m)=>m.ghost===s.turn?'幽影（減傷 40%）':'實體'},
  /* ---------- 卡西米爾：騎士、穿甲與賞金 ---------- */
  enemy_1185_nmekgt_3:{label:'恐懼凝集',dmg:'physical',
   text:'【背襲】普通攻擊隊伍最後方的幹員，目標沒有護盾時傷害 +30%。\n特殊攻擊【恐懼凝集】：攻擊 3 名幹員，沒有護盾的幹員附加 1 層流血，下一張攻擊牌傷害 -20%。\n半血進入第二階段：攻擊 +20%。',
   target(s,b,m,list,sp){if(!sp)return list.at(-1);},
   incoming(s,b,m,v,raw,sp){if(sp){m.guarded=team(s).filter(a=>(a.block||0)>0).map(a=>a.uid);return;}if(!((v?.block||0)>0))return {raw:Math.floor(raw*1.3)};},
   afterHit(s,b,m,a,sp){if(sp&&!(m.guarded||[]).includes(a.uid)){inflict(a,'bleed',1);weaken(a);}},
   phase2(s,b,m){scaleAtk(b,1.2);}},
  enemy_1182_flasrt_3:{label:'強力射擊',dmg:'physical',
   text:'攻擊造成 HP 損失時，附加腐蝕。\n【強力射擊】每第 3 次普通攻擊（第二階段每第 2 次）傷害 +50%，並再附加 2 層腐蝕。\n半血進入第二階段：攻擊 +10%。',
   incoming(s,b,m,v,raw,sp){if(sp)return;m.shots=(m.shots||0)+1;m.power=m.shots%(m.phase===2?2:3)===0;if(m.power)return {raw:Math.floor(raw*1.5)};},
   afterHit(s,b,m,a,sp){if(!sp&&m.power)inflict(a,'corrosion',2);},
   phase2(s,b,m){scaleAtk(b,1.1);},
   status:(s,m)=>'距強力射擊 '+((m.phase===2?2:3)-((m.shots||0)%(m.phase===2?2:3)))+' 次'},
  enemy_2038_sydonq:{label:'寒鐵',dmg:'physical',reborn:.5,hpScale:.75,
   text:'【寒鐵】每名幹員每回合首次傷害他時，自身附加 1 層寒冷（他半血以下時 2 層）。攻擊凍結的幹員時，傷害 +40%。\n【衝鋒】首次被擊倒後隔一回合，以 50% HP 再起：免疫暈眩與束縛，攻擊 +25%，普通攻擊波及 1 人（副目標傷害減半）。',
   after(s,b,m,t,loss,type,a){if(t!==b||!a||!a.operator&&!a.uid||loss<=0||!team(s).some(x=>x.uid===a.uid))return;m.chill??={};if(m.chill[a.uid]===s.turn)return;m.chill[a.uid]=s.turn;inflict(a,'cold',b.hp<=b.max/2?2:1);},
   incoming(s,b,m,v,raw,sp){const r=frozen(s,v)?Math.floor(raw*1.4):raw;if(m.phase===2&&!sp)return {raw:r,splash:2};return {raw:r};},
   begin(s,b,m){if(m.phase===2){delete b.skipNextOrdinaryAction;delete b.skipNextControllableAction;b.statuses=(b.statuses||[]).filter(x=>!['bind','stun','freeze','sleep'].includes(x.id));}},
   phase2(s,b,m){scaleAtk(b,1.25);},
   status:(s,m)=>m.phase===1?'寒鐵':'衝鋒（免疫控制）'},
  /* ---------- 謝拉格：低溫、凍結與搜救 ---------- */
  enemy_1575_xdmon:{label:'白寂吹雪',dmg:'arts',
   text:'攻擊造成法傷並波及 1 人（副目標傷害減半），附加寒冷。\n【霜護】每第 3 回合結束時，其他敵人獲得 60 護盾。\n特殊攻擊【白寂吹雪】：總傷害為 220%，由命中的幹員平分，並各附加 2 層寒冷。\n半血進入第二階段：召喚 2 隻冰爆源石蟲·α，攻擊 +10%。',
   incoming(s,b,m,v,raw,sp){if(sp)return {raw:Math.floor(raw*2.2),equalShare75:true};return {raw,splash:2};},
   afterHit(s,b,m,a,sp){if(sp)inflict(a,'cold',1);},
   round(s,b,m){if(s.turn%3===0)for(const e of others(s,b))e.block=(e.block||0)+60;},
   phase2(s,b,m){scaleAtk(b,1.1);for(let i=0;i<2;i++)minion(s,b,'enemy_1067_snslime_2',{hp:.06,atk:.35},2);},
   status:(s,m)=>s.turn%3===0?'霜護展開':'下次霜護：第 '+(Math.ceil((s.turn+1)/3)*3)+' 回合'},
  enemy_1574_xdagt:{label:'凜冽寒意',dmg:'physical',
   text:'【凜冽寒意】開戰時凝聚 2 道「寒意」，在場時她無法被攻擊。每道需命中 3 次擊破；2 回合後會在回合結束時爆裂，對全隊造成 25 法傷並附加 1 層寒冷。\n每逢偶數回合攻擊 +6%、DEF +5（最多 5 次）。\n第 12 回合起，每回合結束時全隊受到 10 真傷，每回合遞增 10。\n半血進入第二階段【寒潮侵襲】：再凝聚 2 道「寒意」。',
   start(s,b,m){for(let i=0;i<2;i++)place(s,b,'ice',{hits:3,due:s.turn+2});},
   blocked(s,b,m){return tokens(s,'ice').length>0;},
   blockedText:'無敵 · 擊破「寒意」',
   round(s,b,m){for(const t of tokens(s,'ice'))if(t.due333<=s.turn){kill(t);for(const a of team(s)){hurtOne(s,a,25,'arts');inflict(a,'cold',1);}}
    if(s.turn%2===0&&(m.grow||0)<5){m.grow=(m.grow||0)+1;b.atk=Math.floor(b.atk*1.06);b.def=(b.def||0)+5;}
    if(s.turn>=12)hurtAll(s,10*(s.turn-11),'true');},
   phase2(s,b,m){for(let i=0;i<2;i++)place(s,b,'ice',{hits:3,due:s.turn+2});},
   status:(s,m)=>'寒意 '+tokens(s,'ice').length+' · 成長 '+(m.grow||0)+'/5'},
  enemy_6033_skagod:{label:'翻滾',dmg:'physical',
   text:'【翻滾】累積速度（最多 5 層），每層使每回合首次受到的直接傷害 -10%。\n特殊攻擊【滾動衝撞】：攻擊 3 名幹員，主目標下回合無法出牌，速度 +1。\n半血進入第二階段：速度歸零，攻擊 +20%。',
   before(s,b,m,t,f){if(t!==b)return f;if(m.dodgeTurn!==s.turn){m.dodgeTurn=s.turn;return f*(1-.1*(m.speed||0));}return f;},
   incoming(s,b,m,v,raw,sp){if(sp){stun(s,v);m.speed=Math.min(5,(m.speed||0)+1);}},
   phase2(s,b,m){m.speed=0;scaleAtk(b,1.2);},
   status:(s,m)=>'速度 '+(m.speed||0)+'/5'},
  /* ---------- 敘拉古：追蹤、伏擊與幫派 ---------- */
  enemy_1284_sgprst:{label:'清算時刻',dmg:'physical',
   text:'【血債】每回合 +1 點（第二階段 +2），敵人倒下時再 +1。達 3 點時進入【清算時刻】2 回合：所有敵人傷害 +20%，他的普通攻擊波及 1 人（副目標傷害減半）；之後歸零。\n【聖銃】裝填 6 發，每次攻擊消耗 1 發並附加 1 層破甲（每層使受到的敵方傷害 +10，最多 3 層）；打空後的下一回合不攻擊。\n半血進入第二階段：攻擊 +15%。',
   start(s,b,m){m.ammo=6;m.debt=0;},
   begin(s,b,m){if(!(m.reckon>=s.turn)){m.debt=(m.debt||0)+(m.phase===2?2:1);if(m.debt>=3){m.debt=0;m.reckon=s.turn+1;}}},
   enemyDown(s,b,m){if(!(m.reckon>=s.turn))m.debt=Math.min(3,(m.debt||0)+1);},
   idle:(s,b,m)=>m.ammo<=0,
   act(s,b,m){if(m.ammo<=0){m.ammo=6;return false;}return true;},
   incoming(s,b,m,v,raw,sp){m.ammo=Math.max(0,(m.ammo??6)-1);if(m.reckon>=s.turn&&!sp)return {raw,splash:2};},
   anyRaw:(s,b,m)=>m.reckon>=s.turn?1.2:1,
   afterHit(s,b,m,a){shred(m,a,10,3);},
   phase2(s,b,m){scaleAtk(b,1.15);},
   status:(s,m)=>(m.reckon>=s.turn?'清算時刻':'血債 '+(m.debt||0)+'/3')+' · 彈藥 '+(m.ammo??6)+'/6'},
  frontier333_sgkill:{label:'清算時刻',dmg:'physical',
   text:'開戰時召出 2 名家族滅跡人。\n【隱匿】他與家族滅跡人每回合首次受到的傷害 -60%。\n【清算時刻】每回合結束時 +1 層（第二階段 +2，最多 5 層），每層攻擊 +8%、DEF +5。\n特殊攻擊【處決】：對 HP 比例最低的幹員攻擊 2 次，並附加流血。\n半血進入第二階段：再召出 1 名家族滅跡人。',
   start(s,b,m){for(let i=0;i<2;i++)minion(s,b,'enemy_1283_sgkill',{hp:.09,atk:.4},3);},
   before(s,b,m,t,f){if(t!==b&&!(t.minion333&&t.owner333===b.uid))return f;if(t.veil333!==s.turn){t.veil333=s.turn;return f*.4;}return f;},
   target(s,b,m,list,sp){if(sp)return list.slice().sort((x,y)=>x.hp/x.max-y.hp/y.max)[0];},
   incoming(s,b,m,v,raw,sp){if(sp)return {raw:Math.floor(raw*.55),hits75:2};},
   afterHit(s,b,m,a,sp){if(sp)inflict(a,'bleed',1);},
   round(s,b,m){for(let i=0;i<(m.phase===2?2:1);i++)if((m.stack||0)<5){m.stack=(m.stack||0)+1;b.atk=Math.floor(b.atk*1.08);b.def=(b.def||0)+5;}},
   phase2(s,b,m){minion(s,b,'enemy_1283_sgkill',{hp:.09,atk:.4},3);},
   status:(s,m)=>'清算 '+(m.stack||0)+'/5 · 滅跡人 '+s.enemies.filter(e=>living(e)&&e.minion333).length},
  enemy_2008_flking:{label:'追獵',dmg:'physical',
   text:'【恐怖的追獵】受到的傷害 -25%；偶數回合結束時，使下回合 AP -1。\n【刷新護盾】每第 3 回合結束時，獲得 10% 最大 HP 的護盾。\n特殊攻擊【追殺】：重擊上一回合對他造成最多傷害的幹員。\n半血進入第二階段：攻擊 +15%。',
   before(s,b,m,t,f){return t===b?f*.75:f;},
   after(s,b,m,t,loss,type,a){if(t!==b||!a||loss<=0)return;if(m.dmgTurn!==s.turn){m.dmgTurn=s.turn;m.lastDmg=m.dmg||{};m.dmg={};}m.dmg[a.uid]=(m.dmg[a.uid]||0)+loss;},
   target(s,b,m,list,sp){if(!sp)return;const d=m.dmgTurn===s.turn?m.lastDmg:m.dmg;if(!d)return;const top=list.slice().sort((x,y)=>(d[y.uid]||0)-(d[x.uid]||0))[0];if(top&&d[top.uid])return top;},
   incoming(s,b,m,v,raw,sp){if(sp)return {raw:Math.floor(raw*.85),hits75:1};},
   round(s,b,m){if(s.turn%2===0)tax(s,1);if(s.turn%3===0)b.block=(b.block||0)+Math.floor(b.max*.1);},
   phase2(s,b,m){scaleAtk(b,1.15);},
   status:(s,m)=>s.turn%2===0?'本回合結束時使下回合 AP -1':'減傷 25%'},
  /* ---------- 哥倫比亞：機械、科研與改裝 ---------- */
  enemy_1257_lydrty:{label:'共振裝置',dmg:'physical',
   text:'【部署陷阱】偶數回合結束時（第二階段每回合），對 ATK 最高的幹員部署 1 個共振裝置，最多 2 個。需命中 2 次拆除；否則下回合結束時觸發，造成 40 法傷，並使該幹員下回合無法出牌。\n半血進入第二階段：攻擊 +10%。',
   round(s,b,m){for(const t of tokens(s,'trap'))if(t.due333<=s.turn){kill(t);const v=opBy(s,t.target333);if(v){hurtOne(s,v,40,'arts');stun(s,v);}}
    const cap=m.phase===2?2:1;if((m.phase===2||s.turn%2===0)&&tokens(s,'trap').length<cap){const used=new Set(tokens(s,'trap').map(t=>t.target333)),v=team(s).filter(a=>!used.has(a.uid)).sort((x,y)=>y.atk-x.atk)[0];if(v)place(s,b,'trap',{hits:2,due:s.turn+1,target:v.uid});}},
   phase2(s,b,m){scaleAtk(b,1.1);},
   status:(s,m)=>'共振裝置 '+tokens(s,'trap').length},
  enemy_2147_shophm:{label:'源階方',dmg:'arts',
   text:'開戰時放出源階方（15% 最大 HP，不攻擊）。每回合結束時推進 1 格，滿 4 格引發【擾動】：全隊受到 35 法傷，下回合 AP -1。擊破後 3 回合重新出現。\n【冰盾】3 層，每層抵銷一次直接攻擊；偶數回合恢復 1 層。\n特殊攻擊【象限封鎖】：使下回合 AP -1。\n半血進入第二階段：攻擊 +10%。',
   phase2(s,b,m){scaleAtk(b,1.1);},
   start(s,b,m){m.ice=3;m.push=0;place(s,b,'cube',{hp:Math.max(100,Math.floor(b.max*.15))});},
   intercept(s,b,m,a,t,raw,type,meta){if((m.ice||0)>0&&raw>0&&!meta.dot&&!meta.equipmentDerived139){m.ice--;return {raw,damage:0,absorbed:0,hpLoss:0,hp:t.hp,block:t.block||0,poiseBreakValue:0,iceShield333:true};}},
   round(s,b,m){if(tokens(s,'cube').length){m.push=(m.push||0)+1;if(m.push>=4){m.push=0;hurtAll(s,35,'arts');tax(s,1);}}else if((m.cubeAt||0)<=s.turn){m.push=0;place(s,b,'cube',{hp:Math.max(100,Math.floor(b.max*.15))});}
    /* 360：原本第二階段每回合補盾，攻擊牌少的隊伍永遠打不穿 */if(s.turn%2===0)m.ice=Math.min(3,(m.ice||0)+1);},
   tokenDown(s,b,m,t){if(t.t333==='cube'){m.cubeAt=s.turn+3;m.push=0;}},
   status:(s,m)=>'冰盾 '+(m.ice||0)+'/3 · '+(tokens(s,'cube').length?'源階方 '+(m.push||0)+'/4':'源階方第 '+(m.cubeAt||0)+' 回合出現')},
  enemy_7075_xbthdr:{label:'雷暴天氣',dmg:'physical',
   text:'普通攻擊波及 1 人（副目標傷害減半）。\n【雷暴天氣】每回合首次受傷時雷暴 +1；敵方行動前達 3 層時歸零，對全隊造成 24 法傷。\n特殊攻擊【避雷針】：單體攻擊 ATK 最高的幹員，並使其下回合無法出牌。\n半血進入第二階段：攻擊 +15%、DEF +20。',
   after(s,b,m,t,loss){if(t===b&&loss>0&&m.stormTurn!==s.turn){m.stormTurn=s.turn;m.storm=Math.min(6,(m.storm||0)+1);}},
   begin(s,b,m){if((m.storm||0)>=3){hurtAll(s,8*m.storm,'arts');m.storm=0;}},
   target(s,b,m,list,sp){if(sp)return list.slice().sort((x,y)=>y.atk-x.atk)[0];},
   incoming(s,b,m,v,raw,sp){if(sp){stun(s,v);return {raw:Math.floor(raw*.8),hits75:1};}},
   phase2(s,b,m){scaleAtk(b,1.15);b.def=(b.def||0)+20;},
   status:(s,m)=>'雷暴 '+(m.storm||0)+'/3'},
  /* ---------- 維多利亞：複合戰線與精英 ---------- */
  enemy_1540_wdncr:{label:'焚盡偽裝',dmg:'arts',
   text:'攻擊造成法傷並附加灼燒，普通攻擊波及 1 人（副目標傷害減半）。\n特殊攻擊【焚盡偽裝】：先清除全隊護盾，再攻擊 3 名幹員。\n半血進入第二階段【德拉克之怒】：攻擊 +10%，每回合敵方行動前對全隊造成 15 法傷並附加 1 層灼燒。',
   incoming(s,b,m,v,raw,sp){if(sp)for(const a of team(s)){a.block=0;a.shieldLayers=[];}},
   begin(s,b,m){if(m.phase===2)for(const a of team(s)){hurtOne(s,a,15,'arts');inflict(a,'burn',1);}},
   phase2(s,b,m){scaleAtk(b,1.1);},
   status:(s,m)=>m.phase===1?'深池之火':'德拉克之怒'},
  enemy_1542_wdslm:{label:'同構碎片',dmg:'physical',
   text:'HP 首次降至 70% 與 40% 時，各分裂出 2 枚同構碎片（8% 最大 HP，會攻擊）。每枚碎片使本體受到的傷害 -15%（最多 -45%）。\n特殊攻擊【次生迭代】：每枚碎片對主目標追加 20 真傷。\n攻擊造成 HP 損失時，附加腐蝕。',
   after(s,b,m,t){if(t!==b||b.hp<=0)return;const r=b.hp/b.max;m.split??=[];[.7,.4].forEach((th,i)=>{if(!m.split[i]&&r<=th){m.split[i]=1;for(let k=0;k<2;k++)minion(s,b,'frontier333_fragment',{hp:.08,atk:.3},4);}});},
   before(s,b,m,t,f){if(t!==b)return f;return f*(1-.15*Math.min(3,minions(s,b).length));},
   incoming(s,b,m,v,raw,sp){if(sp){const n=minions(s,b).length;if(n)hurtOne(s,v,20*n,'true');}},
   status:(s,m)=>'碎片 '+s.enemies.filter(e=>living(e)&&e.minion333).length},
  enemy_1559_vtlionk:{label:'莫非王土',dmg:'physical',
   text:'特殊攻擊【王權號令】命中後生成 1 件裝備（最多同時 3 件，需命中 3 次擊破）。\n【莫非王土】每回合結束時，場上裝備依序發動：未裝配刀片對 HP 最低的幹員造成 25 物傷；衝擊式施術單元造成 20 法傷，並使其下一張攻擊牌傷害 -20%；防護背心使他獲得 40 護盾。\n【斥退】第 10 回合起，每回合結束時對全隊造成 20 物傷。\n半血進入第二階段：DEF +20、RES +10，並立刻生成 2 件裝備。',
   incoming(s,b,m,v,raw,sp){if(sp)dropGear(s,b,m);},
   round(s,b,m){for(const g of tokens(s,'gear')){if(g.species===GEAR344[2]){b.block=(b.block||0)+40;continue;}const v=team(s).sort((x,y)=>x.hp-y.hp)[0];if(!v)continue;if(g.species===GEAR344[1]){hurtOne(s,v,20,'arts');weaken(v);}else hurtOne(s,v,25,'physical');}if(s.turn>=10)hurtAll(s,20,'physical');},
   phase2(s,b,m){b.def=(b.def||0)+20;b.res=Math.min(60,(b.res||0)+10);for(let i=0;i<2;i++)dropGear(s,b,m);},
   status:(s,m)=>'裝備 '+tokens(s,'gear').length+'/3'},
  /* ---------- 伊比利亞：海嗣與神經損傷 ---------- */
  enemy_1594_presaint:{label:'火種',dmg:'physical',
   text:'【火種】每回合 +1 層（最多 5 層），每層使受到的傷害 -6%、攻擊傷害 +6%。被破韌時 -2 層，幹員倒下時 +2 層。\n【過載】火種已滿仍增加時，該回合不行動，火種降為 2 層。\n特殊攻擊【審判】：對主目標 3 連擊，並使其下回合無法出牌。\n半血進入第二階段：改為法傷，攻擊 +10%。',
   dmgOf:m=>m.phase===2?'arts':'physical',
   seed(s,b,m,n){m.seed=(m.seed||0)+n;if(m.seed>5){m.seed=2;m.overload=true;}},
   begin(s,b,m){this.seed(s,b,m,1);},
   broken(s,b,m){m.seed=Math.max(0,(m.seed||0)-2);},
   before(s,b,m,t,f){return t===b?f*(1-.06*(m.seed||0)):f;},
   idle:(s,b,m)=>!!m.overload,
   act(s,b,m){if(m.overload){m.overload=false;return false;}return true;},
   incoming(s,b,m,v,raw,sp){const k=1+.06*(m.seed||0);if(sp){stun(s,v);return {raw:Math.floor(raw*k*.4),hits75:3};}return {raw:Math.floor(raw*k)};},
   opDown(s,b,m){this.seed(s,b,m,2);},
   phase2(s,b,m){scaleAtk(b,1.1);b.damageType='arts';},
   status:(s,m)=>(m.overload?'過載 · ':'')+'火種 '+(m.seed||0)+'/5'},
  enemy_1556_dsbish:{label:'海嗣',dmg:'arts',
   text:'第一階段不攻擊，也無法被攻擊。開戰時召出 2 隻海怪，每逢偶數回合再召出 1 隻（最多同時 3 隻），並使 HP 最高的海怪攻擊與最大 HP +25%（每隻最多 2 次）。\n海怪每倒下 1 隻，瑪利圖斯失去 15% 最大 HP。\n半血進入第二階段：可以被攻擊並開始造成法傷；【哺育生機】海怪每回合恢復 10% 最大 HP。\n特殊攻擊【人性之囚】：附加 1 層神經損傷。',
   start(s,b,m){m.savedBase=b.baseAttack??b.atk;b.special=null;delete b.baseAttack;for(let i=0;i<2;i++)this.monster(s,b,m);},
   monster(s,b,m){const id=(m.spawned=(m.spawned||0)+1)%2?'enemy_1231_dsrunr':'enemy_1148_dssbr_2';return minion(s,b,id,{hp:.14,atk:.45},2)||minion(s,b,id==='enemy_1231_dsrunr'?'enemy_1148_dssbr_2':'enemy_1231_dsrunr',{hp:.14,atk:.45},2);},
   blocked(s,b,m){return m.phase===1;},
   blockedText:'無敵 · 擊倒海怪',
   idle:(s,b,m)=>m.phase===1,
   act(s,b,m){return m.phase!==1;},
   begin(s,b,m){if(m.phase===1){b.special=null;delete b.baseAttack;}else for(const e of minions(s,b))heal(e,.1);},
   round(s,b,m){if(m.phase===1&&s.turn%2===0){if(minions(s,b).length<3)this.monster(s,b,m);const top=minions(s,b).filter(e=>(e.evo333||0)<2).sort((x,y)=>y.max-x.max)[0];if(top){top.evo333=(top.evo333||0)+1;top.atk=Math.floor(top.atk*1.25);const add=Math.floor(top.max*.25);top.max+=add;top.hp+=add;}}},
   minionDown(s,b,m){if(!living(b))return;b.hp=Math.max(1,b.hp-Math.floor(b.max*.15));if(m.phase===1&&b.hp<=b.max/2)this.toPhase2(s,b,m);},
   toPhase2(s,b,m){m.phase=2;b.baseAttack=m.savedBase;b.nextSpecialTurn=s.turn+1;},
   noAutoPhase:true,
   afterHit(s,b,m,a,sp){if(sp)inflict(a,'neural',1);},
   status:(s,m)=>m.phase===1?'不再為人（無敵）· 海怪 '+s.enemies.filter(e=>living(e)&&e.minion333).length:'哺育生機'},
  enemy_2039_syskad:{label:'腐化之心',dmg:'arts',
   text:'行動時先使 HP 比例最低的 3 名同伴各恢復 5% 最大 HP；攻擊只造成 70% 傷害，造成 HP 損失時附加神經損傷。\n【腐化】偶數回合結束時召出 1 隻退行的獵食者（最多同時 2 隻），第一次攻擊傷害 +50%。\n【轉化】半血進入第二階段：當回合不行動也無法被攻擊，之後攻擊改為真傷並命中 3 人（主目標 60%、其餘 30%）。',
   dmgOf:m=>m.phase===2?'true':'arts',
   incoming(s,b,m,v,raw,sp){if(m.phase===1){for(const e of others(s,b).sort((x,y)=>x.hp/x.max-y.hp/y.max).slice(0,3))heal(e,.05);return {raw:Math.floor(raw*.7)};}if(!sp)return {raw:Math.floor(raw*.6),splash:3};},
   round(s,b,m){if(s.turn%2===0)minion(s,b,'enemy_1231_dsrunr_4',{hp:.08,atk:.4,charge:1.5},2);},
   phase2(s,b,m){m.hideTurn=s.turn;b.damageType='true';},
   status:(s,m)=>m.phase===1?'腐化之心':'轉化'},
  /* ---------- 薩米：低溫、異常與隱藏調查 ---------- */
  enemy_2048_smgrd:{label:'國度',dmg:'physical',
   text:'【國度】籠罩隊伍最前方 2 名幹員（第二階段為全隊）：普通攻擊對其傷害 +40%；每回合結束時，使其下一張攻擊牌傷害 -20%。\n攻擊造成 HP 損失時附加流血，特殊攻擊再附加 1 層。\n半血進入第二階段。',
   inside(s,m,a){return m.phase===2||team(s).slice(0,2).some(x=>x.uid===a?.uid);},
   incoming(s,b,m,v,raw,sp){if(!sp&&this.inside(s,m,v))return {raw:Math.floor(raw*1.4)};},
   afterHit(s,b,m,a,sp){if(sp)inflict(a,'bleed',1);},
   round(s,b,m){for(const a of team(s))if(this.inside(s,m,a))weaken(a);},
   status:(s,m)=>m.phase===2?'國度：全隊':'國度：最前方 2 名'},
  enemy_2053_smgia2:{label:'纏繞',dmg:'physical',
   text:'受到的法傷 +50%、物傷 -30%。\n【纏繞】每第 3 次攻擊（第二階段每第 2 次）使目標下回合無法出牌。\n特殊攻擊【絞殺】：主目標下回合無法出牌，命中者下一張攻擊牌傷害 -20%。\n半血進入第二階段：攻擊 +15%。',
   before(s,b,m,t,f,type){if(t!==b)return f;return type==='arts'?f*1.5:type==='physical'?f*.7:f;},
   incoming(s,b,m,v,raw,sp){m.hits=(m.hits||0)+1;if(sp){stun(s,v);return;}if(m.hits%(m.phase===2?2:3)===0)stun(s,v);},
   afterHit(s,b,m,a,sp){if(sp)weaken(a);},
   phase2(s,b,m){scaleAtk(b,1.15);},
   status:(s,m)=>'距纏繞 '+((m.phase===2?2:3)-((m.hits||0)%(m.phase===2?2:3)))+' 次'},
  enemy_2007_flwitch:{label:'源石冰晶',dmg:'arts',
   text:'開戰時佈下 2 枚源石冰晶（需命中 3 次擊破）。偶數回合結束時，每枚對全隊造成 20 法傷並附加 1 層寒冷。\n攻擊凍結的幹員時傷害 +40%；幹員在凍結中倒下時，下回合 AP -1。\n半血進入第二階段：每回合啟動冰晶，並再佈下 1 枚（最多 3 枚）。',
   start(s,b,m){for(let i=0;i<2;i++)place(s,b,'crystal',{hits:3});},
   round(s,b,m){if(m.phase===2||s.turn%2===0)for(const c of tokens(s,'crystal'))for(const a of team(s)){hurtOne(s,a,20,'arts');inflict(a,'cold',1);}},
   incoming(s,b,m,v,raw,sp){if(frozen(s,v))return {raw:Math.floor(raw*1.4)};},
   opDown(s,b,m,a){if(frozen(s,a))tax(s,1);},
   phase2(s,b,m){if(tokens(s,'crystal').length<3)place(s,b,'crystal',{hits:3});},
   status:(s,m)=>'冰晶 '+tokens(s,'crystal').length+(m.phase===2||s.turn%2===0?' · 本回合啟動':'')},
  /* ---------- 卡茲戴爾：薩卡茲、詛咒與高危研究 ---------- */
  enemy_2071_skzdny:{label:'凋亡',dmg:'arts',
   text:'【凋亡】攻擊造成 HP 損失時，附加 1 層凋亡損傷（第二階段 2 層）；滿 3 層時造成 40 真傷，並使其下一張攻擊牌傷害 -20%。\n每第 3 回合結束時召出 1 根飲泣之刺（最多同時 2 根）。\n半血進入第二階段【女妖之主】：普通攻擊波及 1 人（副目標傷害減半）。',
   afterHit(s,b,m,a){m.apo??={};m.apo[a.uid]=(m.apo[a.uid]||0)+(m.phase===2?2:1);if(m.apo[a.uid]>=3){m.apo[a.uid]=0;hurtOne(s,a,40,'true');weaken(a);}},
   round(s,b,m){if(s.turn%3===0)minion(s,b,'enemy_2073_skzrck',{hp:.07,atk:.35,dmg:'arts'},2);},
   incoming(s,b,m,v,raw,sp){if(m.phase===2&&!sp)return {raw,splash:2};},
   status:(s,m)=>'凋亡 '+Object.values(m.apo||{}).reduce((n,x)=>n+x,0)+' 層'},
  enemy_2074_skzgly:{label:'蓄力重擊',dmg:'physical',
   text:'【蓄力重擊】普通攻擊輪流蓄力與重擊，重擊傷害 +60%。\n擊倒幹員時立刻完成蓄力，下一次特殊攻擊提前。\n半血進入第二階段：攻擊 +15%。',
   incoming(s,b,m,v,raw,sp){if(sp)return;if(m.charged){m.charged=false;return {raw:Math.floor(raw*1.6)};}m.charged=true;},
   opDown(s,b,m){m.charged=true;b.nextSpecialTurn=Math.min(b.nextSpecialTurn||99,s.turn+1);},
   phase2(s,b,m){scaleAtk(b,1.15);},
   status:(s,m)=>m.charged?'已蓄力：下一擊重擊':'蓄力中'},
  enemy_2080_skzlwy:{label:'思緒',dmg:'arts',
   text:'【思緒】每回合凝聚 1 顆能量球（最多 3 顆），每顆使受到的傷害 -12%。特殊攻擊消耗所有能量球，每顆使傷害 +25%；被破韌時全部消散。\n半血進入第二階段【痴愚懲戒】：偶數回合所有敵人改為攻擊隊伍最後方的幹員。',
   begin(s,b,m){m.orb=Math.min(3,(m.orb||0)+1);},
   broken(s,b,m){m.orb=0;},
   before(s,b,m,t,f){return t===b?f*(1-.12*(m.orb||0)):f;},
   incoming(s,b,m,v,raw,sp){if(sp){const k=1+.25*(m.orb||0);m.orb=0;return {raw:Math.floor(raw*k)};}},
   anyTarget(s,b,m,e,list){if(m.phase===2&&s.turn%2===0)return list.at(-1);},
   status:(s,m)=>'能量球 '+(m.orb||0)+'/3'+(m.phase===2&&s.turn%2===0?' · 痴愚懲戒':'')},
  /* ---------- 大炎：歲獸殘識、墨魎與天災工事 ---------- */
  enemy_1517_xi:{label:'晦明',dmg:'arts',
   text:'幹員依隊伍順序為明、晦交替。她受到同屬性幹員的傷害 -40%。\n【緯地經天】普通攻擊波及 1 人（副目標傷害減半），並翻轉主目標的屬性。\n特殊攻擊【破桎而出】：施放前一回合結束時獲得 12% 最大 HP 的護盾，施放時護盾仍在則傷害 +50%。施放後翻轉自身屬性。\n半血進入第二階段：普通攻擊改為單體 2 連擊。',
   start(s,b,m){m.pol=0;m.flip={};},
   before(s,b,m,t,f,type,a){if(t!==b||!a||!team(s).some(x=>x.uid===a.uid))return f;return pol(s,m,a)===m.pol?f*.6:f;},
   begin(s,b,m){m.burst=!!b.special&&!b.special.solved&&b.special.due<=s.turn&&m.wardFor===b.special.id&&(b.block||0)>0;},
   round(s,b,m){if(b.special&&!b.special.solved&&b.special.due===s.turn+1&&m.wardFor!==b.special.id){m.wardFor=b.special.id;b.block=(b.block||0)+Math.floor(b.max*.12);}},
   incoming(s,b,m,v,raw,sp){if(sp){const k=m.burst?1.5:1;m.burst=false;m.pol=1-m.pol;return {raw:Math.floor(raw*k)};}if(v){m.flip??={};m.flip[v.uid]=!m.flip[v.uid];}if(m.phase===2)return {raw:Math.floor(raw*.6),hits75:2};return {raw,splash:2};},
   status:(s,m)=>'屬性：'+POL[m.pol||0]},
  enemy_1562_cjtaot:{label:'銅皮鐵骨',dmg:'arts',
   text:'【銅皮鐵骨】6 層，每層使受到的傷害 -8%。每次受傷 -1 層，每回合恢復 2 層（第二階段 3 層）。\n【吞食】偶數回合結束時擺出 1 份飲啄（需命中 3 次擊破）；下回合結束時仍在，則無饜恢復 6% 最大 HP，下一次特殊攻擊提前。\n半血進入第二階段【饕餮】：特殊攻擊改為對主目標 3 連擊，並使下回合 AP -1。',
   start(s,b,m){m.hide=6;},
   before(s,b,m,t,f){return t===b?f*(1-.08*(m.hide||0)):f;},
   after(s,b,m,t,loss){if(t===b&&(m.hide||0)>0)m.hide--;},
   begin(s,b,m){m.hide=Math.min(6,(m.hide||0)+(m.phase===2?3:2));},
   round(s,b,m){for(const f of tokens(s,'food'))if(f.due333<=s.turn){kill(f);heal(b,.06);b.nextSpecialTurn=Math.min(b.nextSpecialTurn||99,s.turn+1);}if(s.turn%2===0&&!tokens(s,'food').length)place(s,b,'food',{hits:3,due:s.turn+1});},
   incoming(s,b,m,v,raw,sp){if(sp&&m.phase===2){tax(s,1);return {raw:Math.floor(raw*.4),hits75:3};}},
   status:(s,m)=>'銅皮 '+(m.hide||0)+'/6 · 飲啄 '+tokens(s,'food').length},
  enemy_2120_dywqgs:{label:'瑕',dmg:'arts',reborn:.5,hpScale:.75,spine:m=>m.phase>=2?'C':'B',
   text:'【落】偶數回合結束時，在一名幹員身邊落下 1 枚「瑕」（需命中 3 次擊破，最多同時 4 枚）。每枚使「望」受到的傷害 -12%，並在每回合結束時對該幹員造成 10 法傷；被 2 枚以上圍住的幹員下回合無法出牌（不會連續發生）。\n【征】有幹員被 2 枚以上圍住時，普通攻擊波及 2 人（副目標傷害減半），並優先攻擊該幹員。\n首次被擊倒後隔一回合，以 50% HP 再起，在每名幹員身邊各落下 1 枚「瑕」；之後場上「瑕」全部擊破時，「望」失去 15% 最大 HP，2 回合內受到的傷害 +25%。',
   before(s,b,m,t,f){if(t!==b)return f;let k=1-.12*Math.min(4,tokens(s,'flaw').length);if(m.exposed>=s.turn)k*=1.25;return f*k;},
   round(s,b,m){const c=counts(s);for(const a of team(s)){const n=c[a.uid]||0;if(!n)continue;hurtOne(s,a,10*n,'arts');m.qi??={};if(n>=2&&m.qi[a.uid]!==s.turn-1){stun(s,a);m.qi[a.uid]=s.turn;}}
    if(s.turn%2===0&&tokens(s,'flaw').length<4){const v=team(s).sort((x,y)=>(c[x.uid]||0)-(c[y.uid]||0))[0];if(v)place(s,b,'flaw',{hits:3,target:v.uid});}},
   target(s,b,m,list){const c=counts(s),sur=list.filter(a=>(c[a.uid]||0)>=2);if(sur.length)return sur[0];},
   incoming(s,b,m,v,raw,sp){if(!sp&&Object.values(counts(s)).some(n=>n>=2))return {raw,splash:3};},
   phase2(s,b,m){for(const a of team(s))if(tokens(s,'flaw').length<4)place(s,b,'flaw',{hits:3,target:a.uid});},
   tokenDown(s,b,m,t){if(t.t333==='flaw'&&m.phase===2&&!tokens(s,'flaw').length&&living(b)){b.hp=Math.max(1,b.hp-Math.floor(b.max*.15));m.exposed=s.turn+2;}},
   status:(s,m)=>'瑕 '+tokens(s,'flaw').length+'/4'+(m.exposed>=s.turn?' · 退場破綻':'')}
 };
 const NEW_SPINE=['enemy_1506_patrt','enemy_1503_talula','enemy_1504_cqbw','enemy_1507_mephi','enemy_1501_demonk','enemy_1115_embald','enemy_1546_cliff','enemy_1522_captan','enemy_1519_bgball','enemy_2058_smlion','enemy_7031_ghking','enemy_1185_nmekgt_3','enemy_1182_flasrt_3','enemy_2038_sydonq','enemy_1575_xdmon','enemy_1574_xdagt','enemy_6033_skagod','enemy_1284_sgprst','enemy_2008_flking','enemy_1257_lydrty','enemy_2147_shophm','enemy_7075_xbthdr','enemy_1540_wdncr','enemy_1542_wdslm','enemy_1559_vtlionk','enemy_1594_presaint','enemy_1556_dsbish','enemy_2039_syskad','enemy_2048_smgrd','enemy_2053_smgia2','enemy_2007_flwitch','enemy_2071_skzdny','enemy_2074_skzgly','enemy_2080_skzlwy','enemy_1517_xi','enemy_1562_cjtaot','enemy_2120_dywqgs','enemy_2073_skzrck','enemy_2148_shorbb','enemy_10028_vtswd','enemy_10029_vtshld','enemy_10030_vtwand'];
 const index=window.FrontierEnemySpineIndex||(window.FrontierEnemySpineIndex={});for(const id of NEW_SPINE)index[id]??=1;
 const dmgOf=(D,m)=>D.dmgOf?.(m)||D.dmg||'physical';
 /* 原作分形態的模型（如「望」的 A 形態是全黑墨影）：指定每個階段用哪一組待機動作。 */
 const stage=(D,b,m)=>{const x=D.spine?.(m);if(x)b.spineStage75=x;};
 const SP=globalThis.FrontierEnemySpine;
 if(SP?.transition){const prior=SP.transition;SP.transition=function(id,key,next,...rest){const b=run()?.battle,m=mine(b),e=m&&b.enemies.find(x=>x.id===key);if(e&&e.uid===m.bossUid&&e.spineStage75)next=e.spineStage75;return prior.call(this,id,key,next,...rest);};}

 /* ================= 抽選 ================= */
 const baseSelect=REG.select;
 REG.select=function(region,type,i,path,pick,mid){const r=run();
  if(type==='boss'&&i===0&&mid&&r&&!r.grayDepth156&&r.expedition?.mode==='standard'&&Array.isArray(POOL[region])){const list=POOL[region].filter(([id])=>units()[id]&&SPEC[id]);if(list.length){const k=Math.min(list.length-1,Math.floor(roll(r.number??0,region,'mid333')*list.length));return {id:list[k][0],trait:list[k][1]};}}
  return baseSelect.apply(this,arguments);};
 const pick=(number,region)=>{const list=POOL[region]||[];return list[Math.min(list.length-1,Math.floor(roll(number??0,region,'mid333')*list.length))]?.[0]||null;};

 /* ================= 開戰 ================= */
 const baseStart=X.start;
 X.start=function(r){const ok=baseStart(r),s=r?.battle;if(!ok||!s||s.region75?.kind!=='roster')return ok;const boss=s.enemies.find(e=>e.boss),D=SPEC[boss?.species];if(!D)return ok;
  s.region75={version:75,kind:'mid333',id:boss.species,region:s.region75.region,layer:s.region75.layer,bossUid:boss.uid,phase:1,round:0};
  const m=s.region75;Object.assign(boss,{mechanic75:true,tacticsBoss:undefined,regionBoss:true,baseAtk333:boss.atk});
  if(D.hpScale){boss.max=Math.max(1,Math.floor(boss.max*D.hpScale));boss.hp=Math.min(boss.hp,boss.max);}
  boss.damageType=dmgOf(D,m);D.start?.call(D,s,boss,m);stage(D,boss,m);return ok;};

 /* ================= 無敵 ================= */
 const baseBlocked=X.blocked;
 X.blocked=function(s,t){const m=mine(s);if(m&&t&&!t.device75&&t.uid===m.bossUid){if(m.hideTurn===s.turn)return true;const D=SPEC[m.id],b=bossOf(s);if(b&&D?.blocked?.call(D,s,b,m,t))return true;}return baseBlocked(s,t);};

 /* ================= 命中計次／冰盾 ================= */
 function tokenDown(s,b,m,t,a){if(t.down333)return;t.down333=true;t.mechanicRemoved=true;const D=SPEC[m.id];if(b)D?.tokenDown?.call(D,s,b,m,t,a);}
 const baseIntercept=X.intercept;
 X.intercept=function(s,a,t,raw,type,meta={}){const m=mine(s);
  if(m&&t?.t333&&t.hits333){const n=raw>0&&!meta.equipmentDerived139?1:0;t.hp=Math.max(0,t.hp-n);if(t.hp<=0)tokenDown(s,bossOf(s),m,t,a);return {raw,damage:n,absorbed:0,hpLoss:n,hp:t.hp,block:0,poiseBreakValue:0};}
  if(m&&t&&X.blocked(s,t))return {raw,damage:0,absorbed:0,hpLoss:0,hp:t.hp,block:t.block||0,poiseBreakValue:0,invulnerable75:true};
  if(m&&t?.uid===m.bossUid){const D=SPEC[m.id],b=bossOf(s),x=b&&D?.intercept?.call(D,s,b,m,a,t,raw,type,meta);if(x)return x;}
  return baseIntercept(s,a,t,raw,type,meta);};

 /* ================= 生命保留（再起） ================= */
 const baseLimit=X.limitLoss;
 X.limitLoss=function(s,t,loss){const m=mine(s);if(m&&t?.species){
   if(t.t333&&t.hits333)return Math.min(loss,1,t.hp);
   if(t.uid===m.bossUid&&loss>=t.hp&&m.phase===1&&SPEC[m.id]?.reborn){m.revive=true;return Math.max(0,t.hp-1);}}
  return baseLimit(s,t,loss);};

 /* ================= 受到傷害修正 ================= */
 const baseBefore=X.beforeDamage;
 X.beforeDamage=function(s,t,raw,type,a){const n=baseBefore(s,t,raw,type,a);const m=mine(s);if(!m||!t||t.device75||t.t333||!(n>0))return n;const D=SPEC[m.id],b=bossOf(s);if(!D?.before||!b)return n;
  const f=D.before.call(D,s,b,m,t.uid===b.uid?b:t,1,type,a);return Math.max(0,Math.floor(n*(Number.isFinite(f)?f:1)));};

 /* ================= 受傷後：階段、再起、倒下 ================= */
 function bossDown(s,b){for(const e of s.enemies)if(living(e)&&(e.t333||e.minion333&&e.owner333===b.uid)){e.hp=0;e.mechanicRemoved=true;}}
 const baseAfter=X.afterDamage;
 X.afterDamage=function(s,t,loss,type,a){baseAfter(s,t,loss,type,a);const m=mine(s);if(!m||!t)return;const D=SPEC[m.id],b=bossOf(s);if(!D||!b)return;
  const self=t.uid===b.uid;
  if(self){
   if(m.revive){delete m.revive;m.phase=2;resetBoss(b);b.hp=Math.max(1,Math.floor(b.max*D.reborn));m.hideTurn=s.turn;D.phase2?.call(D,s,b,m);}
   else if(!D.reborn&&!D.noAutoPhase&&m.phase===1&&b.hp>0&&b.hp<=b.max/2){m.phase=2;D.phase2?.call(D,s,b,m);}
   if(b.special?.solved&&m.brokenSeen!==b.special.id){m.brokenSeen=b.special.id;D.broken?.call(D,s,b,m);}}
  D.after?.call(D,s,b,m,self?b:t,loss,type,a);stage(D,b,m);
  if(self&&b.hp<=0){bossDown(s,b);return;}
  if(!self&&t.hp<=0&&!t.down333&&!t.captured){if(t.t333)tokenDown(s,b,m,t,a);else{t.down333=true;if(t.minion333&&t.owner333===b.uid)D.minionDown?.call(D,s,b,m,t);D.enemyDown?.call(D,s,b,m,t);}}};

 /* ================= 敵方階段開始 ================= */
 const baseBegin=X.begin;
 X.begin=function(s){const m=mine(s),fresh=m&&m.round333!==s.turn;baseBegin(s);if(!fresh)return;m.round333=s.turn;const D=SPEC[m.id],b=bossOf(s);if(!D||!living(b))return;
  if(b.special?.solved&&m.brokenSeen!==b.special.id){m.brokenSeen=b.special.id;D.broken?.call(D,s,b,m);}
  b.damageType=dmgOf(D,m);D.begin?.call(D,s,b,m);stage(D,b,m);};

 /* ================= 敵人行動前 ================= */
 const baseBeforeEnemy=X.beforeEnemy;
 X.beforeEnemy=function(s,e){const m=mine(s);if(m&&e){if(e.t333)return false;if(e.uid===m.bossUid){if(m.hideTurn===s.turn)return false;const D=SPEC[m.id],b=bossOf(s);if(b&&D?.act&&D.act.call(D,s,b,m)===false)return false;}}return baseBeforeEnemy(s,e);};

 /* ================= 攻擊 ================= */
 const baseIncoming=X.incoming;
 X.incoming=function(s,e,victim,raw,special=false){let r={...baseIncoming(s,e,victim,raw,special)};const m=mine(s);if(!m||!e)return r;const D=SPEC[m.id],b=bossOf(s);if(!D||!b)return r;
  if(e.charge333){r.raw=Math.floor(r.raw*e.charge333);delete e.charge333;}
  if(e.uid===b.uid&&D.incoming){const x=D.incoming.call(D,s,b,m,victim,r.raw,special);if(x)r={...r,...x};}
  if(victim){const w=m.weak?.[victim.uid]||0,sh=m.shred?.[victim.uid]||0,g=D.anyRaw?.call(D,s,b,m,e,victim,special)||1;if(w||sh||g!==1)r.raw=Math.max(1,Math.floor((r.raw+sh)*(1+.1*w)*g));}
  return r;};

 /* ================= 命中後 ================= */
 const baseHit=X.afterHit;
 X.afterHit=function(s,e,a,special,loss){baseHit(s,e,a,special,loss);const m=mine(s);if(!m||!e||!a)return;const D=SPEC[m.id],b=bossOf(s);if(!D||!b)return;
  if(e.uid===b.uid)D.afterHit?.call(D,s,b,m,a,special,loss);
  if(a.hp<=0){m.downs??=[];if(!m.downs.includes(a.uid)){m.downs.push(a.uid);D.opDown?.call(D,s,b,m,a,e);}}};

 /* ================= 回合結束 ================= */
 const baseRound=X.afterRound;
 X.afterRound=function(s){const m=mine(s),fresh=m&&m.after333!==s.turn;baseRound(s);if(!fresh)return;m.after333=s.turn;const D=SPEC[m.id],b=bossOf(s);if(!D||!living(b))return;D.round?.call(D,s,b,m);};

 /* ================= 目標 ================= */
 const baseTarget=X.target;
 X.target=function(s,e,list){const m=mine(s);if(m&&e&&list?.length){const D=SPEC[m.id],b=bossOf(s);if(D&&b){const sp=!!e.special&&e.special.due<=s.turn&&!e.special.solved;let x=e.uid===b.uid?D.target?.call(D,s,b,m,list,sp):null;x??=D.anyTarget?.call(D,s,b,m,e,list);if(x&&list.includes(x))return x;}}return baseTarget(s,e,list);};

 /* ================= 意圖 ================= */
 const basePlan=X.plan;
 X.plan=function(s){basePlan(s);const m=mine(s);if(!m)return;for(const e of s.enemies)if(e.t333&&living(e)){e.intent='defend';if(e.action)e.action={...e.action,kind:'defend',damageType:'none'};}
  const D=SPEC[m.id],b=bossOf(s);if(!D||!living(b))return;
  if(m.hideTurn===s.turn||D.idle?.call(D,s,b,m)){b.intent='defend';if(b.action)b.action={...b.action,kind:'defend',damageType:'none'};}
  else{b.intent='attack';b.damageType=dmgOf(D,m);}};

 /* ================= 說明 ================= */
 function status(s,m){const D=SPEC[m.id];let text='';try{text=D?.status?.call(D,s,m)||'';}catch{text='';}return (m.hideTurn===s.turn?'隱去 · ':'')+'第 '+m.phase+' 階段'+(text?' · '+text:'');}
 function label(m){return SPEC[m?.id]?.label||'首領機制';}
 function tokenText(s,e){const who=e.target333&&(s?.team||run()?.team||[]).find(a=>a.uid===e.target333),target=who?'目標：'+opName(who)+'。':'',hits=e.hits333?'再命中 '+e.hp+' 次可擊破。':'',when=e.due333?'第 '+e.due333+' 回合結束時':'';
  return ({c4:'炸藥包：'+target+when+'引爆，對目標造成攻擊 120% 的物傷，其他幹員受到一半。',trap:'共振裝置：'+target+when+'觸發，造成 40 法傷，並使目標下回合無法出牌。',cube:'源階方：不攻擊。每回合推進 1 格，滿 4 格引發【擾動】；擊破後 3 回合重新出現。',gear:({frontier333_gear_wand:'衝擊式施術單元：每回合結束時，對 HP 最低的幹員造成 20 法傷，並使其下一張攻擊牌傷害 -20%。',frontier333_gear_vest:'防護背心：每回合結束時，阿利斯泰爾獲得 40 護盾。'})[e.species]||'未裝配刀片：每回合結束時，對 HP 最低的幹員造成 25 物傷。',ice:'「寒意」：在場時少女無法被攻擊；'+when+'爆裂，對全隊造成 25 法傷並附加 1 層寒冷。',crystal:'源石冰晶：啟動時對全隊造成 20 法傷並附加 1 層寒冷。',flaw:'「瑕」：'+target+'每回合造成 10 法傷；被 2 枚以上圍住的幹員下回合無法出牌。',food:'飲啄：'+when+'若仍在，無饜恢復 6% 最大 HP，下一次特殊攻擊提前。'})[e.t333]+hits;}
 const baseDetail=X.detail;
 X.detail=function(s,e){const m=mine(s);if(e?.t333)return tokenText(s,e);
  if(e?.minion333&&m){const d=units()[e.species];return (e.name||d?.name||'召喚物')+'：由首領召出，首領倒下時消散。'+(e.charge333?'第一次攻擊傷害 +50%。':'')+(e.evo333?'已進化 '+e.evo333+' 次。':'');}
  const D=SPEC[e?.species];if(D&&(!m||e.uid===m.bossUid))return D.text+(m&&e.uid===m.bossUid?'\n目前：'+status(s,m):'');
  return baseDetail(s,e);};
 const Y=globalThis.FrontierYan;if(Y){const ys=Y.status,yl=Y.label;Y.status=(b,m)=>m?.kind==='mid333'?status(b,m):ys(b,m);Y.label=m=>m?.kind==='mid333'?label(m):yl(m);}

 /* ================= 介面：裝置圖示、意圖文字 ================= */
 if(typeof intentText==='function'){const prior=intentText;intentText=function(e){const b=run()?.battle,m=mine(b);if(m&&e?.t333)return e.hits333?'裝置 · 剩 '+e.hp+' 次命中':'裝置 · 不攻擊';if(m&&e?.uid===m.bossUid&&X.blocked(b,e))return m.hideTurn===b.turn?'隱去 · 本回合無法被攻擊':SPEC[m.id]?.blockedText||'無敵';return prior(e);};}
 function paint(){const b=run()?.battle;if(!mine(b))return;for(const card of document.querySelectorAll('.enemy-card[data-enemy-id]')){const e=b.enemies.find(x=>x.id===card.dataset.enemyId);if(!e?.t333||!TOKEN_ART[e.t333])continue;const fig=card.querySelector('.enemy-figure');if(!fig||fig.querySelector('img.mid333-token'))continue;const img=document.createElement('img');img.className='enemy-art mid333-token';img.alt='';img.src='assets/battle-'+TOKEN_ART[e.t333]+'75.svg';fig.replaceChildren(img);}}
 if(typeof render==='function'){const prior=render;render=function(...args){const out=prior.apply(this,args);try{paint();}catch{}return out;};}

 return {SPEC,POOL,pick,status,label};
})();
