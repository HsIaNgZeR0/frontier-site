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
  enemy_1159_swfmob:unit('enemy_1159_swfmob','不法分子','不法分子',[2800,280,100,0],{rarity:1,stage:'DH-1',text:'多索雷斯的不法分子最常見的打扮，混跡在遊客之間，隨時響應戰鬥。身手敏捷，未被阻擋時會閃避物理攻擊。'})
 };
 for(const[k,v]of Object.entries(u))if(!E.units[k])E.units[k]=v;
 /* 每區補一種：取代移出精英名單的第四結局原型（見 data/layer3-bosses333.js 的 endingOnly）。 */
 const ADD={sargon:'enemy_1133_harchn',kazimierz:'enemy_1184_cadkgt_3',kjerag:'enemy_1576_spbell',columbia:'enemy_1121_lifbos',victoria:'enemy_1293_duswrd_3',iberia:'enemy_10219_klhjdd'};
 /* claude338elite：取代 3 種與第四結局首領同模型的改編精英。 */
 const ADD338={sargon:'enemy_7049_xbnum',siracusa:'enemy_1359_ekulsr',victoria:'enemy_1273_stmgun'};
 /* claude340foes：取代 2 種與第四結局首領同模型的改編敵人；汐斯塔這隻是一般敵人。 */
 const ADD340={lungmen:['elite','enemy_10169_tjgtsz'],siesta:['common','enemy_1159_swfmob']};
 const TRAIT={enemy_1133_harchn:'armor',enemy_1184_cadkgt_3:'arts',enemy_1576_spbell:'arts',enemy_1121_lifbos:'brace',enemy_1293_duswrd_3:'brace',enemy_10219_klhjdd:'armor',enemy_7049_xbnum:'brace',enemy_1359_ekulsr:'brace',enemy_1273_stmgun:'armor',enemy_10169_tjgtsz:'veil',enemy_1159_swfmob:'fast'};
 const T=window.FrontierRegionalReinforcementTraits||(window.FrontierRegionalReinforcementTraits={});
 for(const[k,t]of Object.entries(TRAIT))if(!(k in T))T[k]=t;
 for(const[region,id]of [...Object.entries(ADD),...Object.entries(ADD338)]){const r=RO[region];if(r&&Array.isArray(r.elite)&&E.units[id]&&!r.elite.includes(id))r.elite.push(id);}
 for(const[region,[tier,id]]of Object.entries(ADD340)){const list=RO[region]?.[tier];if(Array.isArray(list)&&E.units[id]&&!list.includes(id))list.push(id);}
 E.elite337=ADD;E.elite338=ADD338;E.foes340=ADD340;
 /* 首領增援也從地區設計的 mobs 抽，同一格換成新精英。 */
 const design=window.FrontierRegionDesign75?.regions||{},OLD338={sargon:'frontier75_sargon_horn',siracusa:'frontier75_siracusa_auditor',victoria:'frontier75_victoria_cannon'};
 for(const[region,old]of Object.entries(OLD338)){const mobs=design[region]?.mobs||[],i=mobs.findIndex(m=>m.id===old);if(i>=0&&E.units[ADD338[region]])mobs[i]={id:ADD338[region],type:'elite338',role:'elite',text:E.units[ADD338[region]].originalDescription};}
 const OLD340={lungmen:'frontier75_lungmen_warden',siesta:'frontier75_siesta_heater'};
 for(const[region,old]of Object.entries(OLD340)){const mobs=design[region]?.mobs||[],i=mobs.findIndex(m=>m.id===old),[tier,id]=ADD340[region];if(i>=0&&E.units[id])mobs[i]={id,type:'foes340',role:tier,text:E.units[id].originalDescription};}
 E.pools=Object.fromEntries(Object.entries(RO).map(([id,r])=>[id,[...r.common,...r.elite]]));
})();
