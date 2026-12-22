'use strict';
/* 地區新精英（claude337elite）：第四結局首領的本家原型移出精英名單後，從原作各補一種同地區精英。
   原作數值與圖像來源：ArknightsGameData enemy_handbook_table / enemy_database、PRTS Spine、ArknightsGameResource 頭像。
   回合卡牌改編機制見 elites337.js；戰鬥數值仍依本作各層精英規則換算。 */
(()=>{
 const E=window.FrontierEnemyData,RO=window.FrontierRegionalRoster;if(!E||!RO)return;
 const P='https://raw.githubusercontent.com/yuanyan3060/ArknightsGameResource/main/enemy/';
 const unit=(id,name,wiki,stats,o={})=>({name,wiki,kind:'enemy',rarity:o.rarity??3,image:id,card:o.ranged?'pierce':'strike',boss:false,sourceId:id,prefab:id,originalDescription:o.text||'',archetype:o.archetype||(o.ranged?'ranged':'fighter'),sourceStats:{hp:stats[0],atk:stats[1],def:stats[2],res:stats[3]},captureSize:o.small?{w:1,h:1}:{w:2,h:2},asset:true,ranged:!!o.ranged,sourceStage:o.stage||'PRTS 敵人圖鑑',portraitSource:P+id+'.png'});
 const u={
  enemy_1133_harchn:unit('enemy_1133_harchn','變異巨岩蛛','变异巨岩蛛',[15000,600,300,0],{stage:'OD-7',text:'畸變感染的巨岩蛛，薩爾貢獨有的亞種，以巨大球腹儲存能量。週期分裂出畸變贅生物，死亡時再分裂。'}),
  enemy_1137_plasm:unit('enemy_1137_plasm','畸變贅生物','畸变赘生物',[1000,150,0,0],{rarity:1,small:true,stage:'OD-1',text:'在輻射變異與源石感染雙重作用下誕生的扭曲生物。'}),
  enemy_1184_cadkgt_3:unit('enemy_1184_cadkgt_3','燭騎士薇薇安娜','烛骑士薇薇安娜',[8500,450,350,60],{ranged:true,stage:'NL-4',text:'散華騎士團的招牌。隱匿於陣中，蓄力時失去隱匿，以微光之觸對目標周圍造成大量法術傷害。'}),
  enemy_1576_spbell:unit('enemy_1576_spbell','喀蘭聖女','喀兰圣女',[10000,1000,250,15],{ranged:true,stage:'OS-10',text:'被選拔而出、千萬里挑一的女孩。她搖鈴祈禱，祈禱完成時令敵人癱瘓；被擊倒時重生，以破障之心擊碎守護。'}),
  enemy_1121_lifbos:unit('enemy_1121_lifbos','重犯','重犯',[20000,800,400,0],{archetype:'guard',stage:'MB-6',text:'囚犯和獄警都相當懼怕的凶惡囚犯。禁錮時攻勢遲緩但極難傷及，攻擊數次後解放，同時解放全場敵人。'}),
  enemy_1293_duswrd_3:unit('enemy_1293_duswrd_3','「校官」','“校官”',[27000,800,700,40],{stage:'FC-7',text:'深池高級軍官、赤鐵近衛隊隊長。點燃經過的蘆葦叢，數次攻擊後對目標發動五次強力斬擊。'}),
  enemy_10219_klhjdd:unit('enemy_10219_klhjdd','空盔甲','空盔甲',[18000,850,950,10],{archetype:'guard',stage:'YW-5',text:'被塑能基質操控、從海中打撈起的空盔甲。每份基質都帶來減傷與攻擊加成，超過上限便陷入癱瘓。'}),
  /* claude338elite */
  enemy_7049_xbnum:unit('enemy_7049_xbnum','放歸馱獸','放归驮兽',[40000,1850,0,0],{stage:'生息演算',text:'曾經服務於王酋的馱獸，戰後帶著主人的貨物逃回荒野。不受低於一定值的傷害影響，受到重擊時會大摔一跤、掉落貨物並失去減免。'}),
  enemy_1359_ekulsr:unit('enemy_1359_ekulsr','匪幫轟擊者','匪帮轰击者',[20000,400,200,20],{ranged:true,stage:'CG-4',text:'被雇來製造混亂的傭兵，手持壓縮空氣驅動的榴彈發射器。會提前加熱氣瓶，能量達到上限時進入過載。'}),
  enemy_1273_stmgun:unit('enemy_1273_stmgun','倫蒂尼姆城防自行炮','伦蒂尼姆城防自行炮',[15000,600,1500,10],{ranged:true,archetype:'guard',stage:'11-13',text:'倫蒂尼姆的城防武器之一。鎖定生命上限最高的目標進行數次轟炸，每次對當前生命比例最高的單位造成法術傷害。'}),
  /* claude340foes */
  enemy_10169_tjgtsz:unit('enemy_10169_tjgtsz','雲中墨賊','云中墨贼',[10000,450,450,20],{stage:'TA-6',text:'受歲的代理人影響而生的化物，本字為「賊」的字倀。遇到第一個字後伺機將字取走，之後行動變慢。'}),
  enemy_1159_swfmob:unit('enemy_1159_swfmob','不法分子','不法分子',[2800,280,100,0],{rarity:1,stage:'DH-1',text:'多索雷斯的不法分子最常見的打扮，混跡在遊客之間，隨時響應戰鬥。身手敏捷，未被阻擋時會閃避物理攻擊。'}),
  /* claude342look */
  enemy_10168_tjgly:unit('enemy_10168_tjgly','浪裡玄條','浪里玄条',[35000,550,0,0],{stage:'TA-7',text:'受歲的代理人影響而生的化物，本字為「假」的字倀。能化為字形態潛行，被活字印章拓印後脫離字形態並暈眩。'}),
  enemy_10058_cjfrog:unit('enemy_10058_cjfrog','旺財','旺财',[15000,1200,700,20],{stage:'OR-8',text:'自百姓對美好生活的嚮往中誕生的化物。吐出銅幣造成高額傷害，之後只能近身攻擊，直到捕食同伴補回銅幣。'}),
  enemy_1350_mgcshp:unit('enemy_1350_mgcshp','風情街“星術師”','风情街“星术师”',[7000,380,250,50],{ranged:true,stage:'SL-7',text:'從神祕占卜店找到好東西的毛絨絨生物，會讓牠們注意到的人眼冒金星。處於洋紅蒸汽中時同時攻擊3個單位。'}),
  enemy_10019_sgmum:unit('enemy_10019_sgmum','“以板之名”','“以板之名”',[20000,1500,50,5],{archetype:'guard',stage:'AS-8',text:'混在寶石構裝體裡的奇妙存在。初始防禦與法抗很低，每次受到物理傷害提高防禦，受到法術傷害提高法抗。'}),
  enemy_1103_wdkght_3:unit('enemy_1103_wdkght_3','“鏽銅”奧爾默・英格拉','“锈铜”奥尔默·英格拉',[15000,700,800,0],{stage:'MN-3',text:'被稱為賽場屠夫的大騎士，愈戰愈勇的無情鬥士。每有一名敵人倒下，攻擊力與攻擊速度提升。'}),
  enemy_1101_plkght_3:unit('enemy_1101_plkght_3','“塑料”瑟奇亞克','“塑料”瑟奇亚克',[3800,600,100,0],{archetype:'guard',stage:'MN-2',text:'呼嘯騎士團特錦賽首發成員，堅韌護甲、防守反擊。開場防禦力與法抗大幅提升，持續一段時間。'}),
  enemy_1183_mlasrt:unit('enemy_1183_mlasrt','無冑盟清掃小隊','无胄盟清扫小队',[6500,700,200,40],{ranged:true,stage:'NL-7',text:'羅伊親自培養的清掃小隊，內部採取賞金機制。攻擊造成侵蝕損傷，數次攻擊後下一次攻擊傷害提升。'}),
  enemy_9001_ayokai:unit('enemy_9001_ayokai','驚喜贊助無人機','惊喜赞助无人机',[20000,650,150,20],{stage:'PRTS 敵人圖鑑',text:'出現在賽場上時總會引來如潮的歡呼聲。落地爆炸後會把錢幣炸得到處都是。'}),
  enemy_1216_cansld:unit('enemy_1216_cansld','尋路者陣地破壞者','寻路者阵地破坏者',[12000,800,1200,0],{archetype:'guard',stage:'AW-4',text:'站在第一線的強壯戰士。攜帶彈藥時遠程攻擊並造成濺射傷害，彈藥上限2；放下炮筒後也能近身搏鬥。'}),
  enemy_9024_acsgnt:unit('enemy_9024_acsgnt','“不眠雪山”','“不眠雪山”',[33000,1500,600,30],{ranged:true,archetype:'guard',stage:'PRTS 敵人圖鑑',text:'謝拉格人口中的神蹟。在覆雪甦醒與覆雪坐定之間切換，坐定時對受凍的目標造成更高法術傷害並解除其凍結。'}),
  enemy_9005_aicemn:unit('enemy_9005_aicemn','冰晶射手','冰晶射手',[16000,400,300,30],{ranged:true,stage:'PRTS 敵人圖鑑',text:'冰原上無情的射手，射出的箭矢會將人拖入失溫的深淵。攻擊造成物理濺射傷害並施加寒冷。'}),
  enemy_1358_esheld:unit('enemy_1358_esheld','匪幫防禦者','匪帮防御者',[12000,300,600,0],{archetype:'guard',stage:'CG-4',text:'被雇來製造混亂的傭兵，身著重型防護服，會提前將裝備充能。能量達到上限時進入過載，防禦與法抗大幅提升。'}),
  enemy_1357_erob:unit('enemy_1357_erob','匪幫斧手','匪帮斧手',[16000,500,250,20],{stage:'CV-5',text:'裝備的熱能斧功耗太高，會不斷奪取附近敵人的能量。能量達到上限時進入過載，攻擊速度大幅提升。'}),
  enemy_10230_agkiro:unit('enemy_10230_agkiro','好心腸老闆','好心肠老板',[25000,1000,600,20],{ranged:true,stage:'TO-8',text:'據說從敘拉古學成歸來的披薩店老闆，想免費提供披薩打響招牌。會持續轟炸自身所在位置，造成範圍物理傷害。'}),
  enemy_10151_nspace:unit('enemy_10151_nspace','行天衛生間','行天卫生间',[15000,800,1000,0],{archetype:'guard',stage:'UR-5',text:'沃爾沃特科欽斯基的飛行設施，僅生產半個月就停產。首次被擊倒時墜落為一塊防禦力極高的殘骸。'})
 };
 for(const[k,v]of Object.entries(u))if(!E.units[k])E.units[k]=v;
 /* 每區補一種：取代移出精英名單的第四結局原型（見 data/layer3-bosses333.js 的 endingOnly）。 */
 const ADD={sargon:'enemy_1133_harchn',kazimierz:'enemy_1184_cadkgt_3',kjerag:'enemy_1576_spbell',columbia:'enemy_1121_lifbos',victoria:'enemy_1293_duswrd_3',iberia:'enemy_10219_klhjdd'};
 /* claude338elite：取代 3 種與第四結局首領同模型的改編精英。 */
 const ADD338={sargon:'enemy_7049_xbnum',siracusa:'enemy_1359_ekulsr',victoria:'enemy_1273_stmgun'};
 /* claude340foes：取代 2 種與第四結局首領同模型的改編敵人；汐斯塔這隻是一般敵人。 */
 const ADD340={lungmen:['elite','enemy_10169_tjgtsz'],siesta:['common','enemy_1159_swfmob']};
 /* claude342look：取代 15 種與首領同模型或換色的精英。 */
 const ADD342={lungmen:['enemy_10168_tjgly','enemy_10058_cjfrog'],siesta:['enemy_1350_mgcshp'],sargon:['enemy_10019_sgmum'],kazimierz:['enemy_1103_wdkght_3','enemy_1101_plkght_3','enemy_1183_mlasrt','enemy_9001_ayokai','enemy_1216_cansld'],kjerag:['enemy_9024_acsgnt','enemy_9005_aicemn'],siracusa:['enemy_1358_esheld','enemy_1357_erob','enemy_10230_agkiro'],columbia:['enemy_10151_nspace']};
 const TRAIT={enemy_1133_harchn:'armor',enemy_1184_cadkgt_3:'arts',enemy_1576_spbell:'arts',enemy_1121_lifbos:'brace',enemy_1293_duswrd_3:'brace',enemy_10219_klhjdd:'armor',enemy_7049_xbnum:'brace',enemy_1359_ekulsr:'brace',enemy_1273_stmgun:'armor',enemy_10169_tjgtsz:'veil',enemy_1159_swfmob:'fast',
  enemy_10168_tjgly:'veil',enemy_10058_cjfrog:'brace',enemy_1350_mgcshp:'arts',enemy_10019_sgmum:'brace',enemy_1103_wdkght_3:'brace',enemy_1101_plkght_3:'armor',enemy_1183_mlasrt:'fast',enemy_9001_ayokai:'veil',enemy_1216_cansld:'armor',enemy_9024_acsgnt:'arts',enemy_9005_aicemn:'fast',enemy_1358_esheld:'armor',enemy_1357_erob:'brace',enemy_10230_agkiro:'veil',enemy_10151_nspace:'armor'};
 const T=window.FrontierRegionalReinforcementTraits||(window.FrontierRegionalReinforcementTraits={});
 for(const[k,t]of Object.entries(TRAIT))if(!(k in T))T[k]=t;
 for(const[region,id]of [...Object.entries(ADD),...Object.entries(ADD338)]){const r=RO[region];if(r&&Array.isArray(r.elite)&&E.units[id]&&!r.elite.includes(id))r.elite.push(id);}
 for(const[region,[tier,id]]of Object.entries(ADD340)){const list=RO[region]?.[tier];if(Array.isArray(list)&&E.units[id]&&!list.includes(id))list.push(id);}
 for(const[region,ids]of Object.entries(ADD342)){const list=RO[region]?.elite;if(Array.isArray(list))for(const id of ids)if(E.units[id]&&!list.includes(id))list.push(id);}
 E.elite337=ADD;E.elite338=ADD338;E.foes340=ADD340;E.elite342=ADD342;
 /* 首領增援也從地區設計的 mobs 抽，同一格換成新精英。 */
 const design=window.FrontierRegionDesign75?.regions||{},OLD338={sargon:'frontier75_sargon_horn',siracusa:'frontier75_siracusa_auditor',victoria:'frontier75_victoria_cannon'};
 for(const[region,old]of Object.entries(OLD338)){const mobs=design[region]?.mobs||[],i=mobs.findIndex(m=>m.id===old);if(i>=0&&E.units[ADD338[region]])mobs[i]={id:ADD338[region],type:'elite338',role:'elite',text:E.units[ADD338[region]].originalDescription};}
 const OLD340={lungmen:'frontier75_lungmen_warden',siesta:'frontier75_siesta_heater'};
 for(const[region,old]of Object.entries(OLD340)){const mobs=design[region]?.mobs||[],i=mobs.findIndex(m=>m.id===old),[tier,id]=ADD340[region];if(i>=0&&E.units[id])mobs[i]={id,type:'foes340',role:tier,text:E.units[id].originalDescription};}
 const OLD342={kazimierz:{frontier75_kazimierz_duelist:'enemy_1103_wdkght_3',frontier75_kazimierz_judge:'enemy_1183_mlasrt'},kjerag:{frontier75_kjerag_giant:'enemy_9024_acsgnt'},siracusa:{frontier75_siracusa_assassin:'enemy_1357_erob'}};
 for(const[region,map]of Object.entries(OLD342)){const mobs=design[region]?.mobs||[];mobs.forEach((m,i)=>{const id=map[m.id];if(id&&E.units[id])mobs[i]={id,type:'elite342',role:'elite',text:E.units[id].originalDescription};});}
 E.pools=Object.fromEntries(Object.entries(RO).map(([id,r])=>[id,[...r.common,...r.elite]]));
})();
