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
  enemy_10151_nspace:unit('enemy_10151_nspace','行天衛生間','行天卫生间',[15000,800,1000,0],{archetype:'guard',stage:'UR-5',text:'沃爾沃特科欽斯基的飛行設施，僅生產半個月就停產。首次被擊倒時墜落為一塊防禦力極高的殘骸。'}),
  /* claude343native */
  enemy_1109_uabone:unit('enemy_1109_uabone','烏薩斯突襲弩手','乌萨斯突袭弩手',[4000,350,200,20],{rarity:2,ranged:true,stage:'DC-7',text:'擅長突擊敵人腹地的烏薩斯士兵，乘著空降裝備直接落到戰場中央。'}),
  enemy_1107_uoffcr:unit('enemy_1107_uoffcr','感染者糾察官','感染者纠察官',[3300,330,150,20],{rarity:2,stage:'FD-2',text:'在烏薩斯境內追緝感染者的糾察官，貪婪且冷血，專挑虛弱的目標下手。'}),
  enemy_1113_empace:unit('enemy_1113_empace','帝國前鋒精銳','帝国前锋精锐',[12000,900,800,50],{archetype:'guard',stage:'DC-7',text:'組成帝國軍侵略前鋒的強力步兵。擅長投擲與近身搏鬥，負傷後士氣反而更加高漲。'}),
  enemy_10260_dsjzds:unit('enemy_10260_dsjzds','“地鑽”','“地钻”',[25000,1000,800,30],{archetype:'bio',stage:'TL-9',text:'特轄局的獨特坐騎，雙眼被鋼鐵擠壓致盲的有甲馱獸。平時潛行於地下，伺機破土而出。'}),
  enemy_1246_aslime:unit('enemy_1246_aslime','黑水源石蟲','黑水源石虫',[2250,280,0,0],{rarity:2,small:true,archetype:'bio',stage:'BW-1',text:'棲息在移動城市下水道裡的源石蟲，因受刺激而湧上地表，渾身散發惡臭。'}),
  enemy_1355_mrfly:unit('enemy_1355_mrfly','護障','护障',[6000,0,80,40],{rarity:2,small:true,archetype:'flying',stage:'CV-1',text:'由敵方人員操縱的無人機。可以干擾源石技藝，掩護其他單位，沒有直接的攻擊能力。'}),
  enemy_1397_dhtsxt:unit('enemy_1397_dhtsxt','田鼷飛賊','田鼷飞贼',[19000,700,200,20],{stage:'FM-4',text:'不僅會破壞設備，還會把拆下來的零件搬回去築巢的飛賊。'}),
  enemy_17003_sabshp:unit('enemy_17003_sabshp','雲眾演員','云众演员',[6000,450,50,0],{rarity:2,archetype:'bio',stage:'DP-1',text:'在遊樂場裡舉著粉色雲團看板的毛絨絨生物，雲團能替牠擋下一次攻擊。'}),
  enemy_1349_rckshp:unit('enemy_1349_rckshp','“大個子”','“大个子”',[15000,1200,1200,20],{archetype:'bio',stage:'PM-1',text:'龐大又緩慢的毛絨絨生物，從不挑食。吃飽後會把“淘氣包”噴向遠處。'}),
  enemy_17002_flgshp:unit('enemy_17002_flgshp','風情街“熱情導遊”','风情街“热情导游”',[15000,300,100,20],{ranged:true,archetype:'bio',stage:'DP-3',text:'在遊樂場擔任導覽的毛絨絨生物，背上的風扇一響，大批人流就會湧過來集合。'}),
  enemy_7001_blwzad:unit('enemy_7001_blwzad','部族巫術師','部族巫术师',[5000,100,200,50],{rarity:2,ranged:true,archetype:'caster',stage:'生息演算',text:'學習部族古老法術的學徒。攻擊會在目標身上留下咒印，持續造成法術傷害。'}),
  enemy_10014_sgrich:unit('enemy_10014_sgrich','小型破損器皿','小型破损器皿',[20000,1000,200,20],{rarity:2,archetype:'guard',stage:'AS-6',text:'如馱獸般前進的寶石構裝體。裂痕逐漸擴大，它卻毫不在意，碎裂時寶石四處飛濺。'}),
  enemy_7011_paki:unit('enemy_7011_paki','薩爾貢契約刺客','萨尔贡契约刺客',[50000,400,120,50],{stage:'生息演算',text:'受雇的薩爾貢刺客，按小時收費。步法特殊、行動靈敏，難以被同一人連續命中。'}),
  enemy_1214_mtrmgc:unit('enemy_1214_mtrmgc','尋路者術師','寻路者术师',[6000,320,200,50],{rarity:2,ranged:true,archetype:'caster',stage:'AW-4',text:'攜帶特製彈藥的尋路者施術者。彈藥命中時附帶灼燒，用盡後需要時間裝填。'}),
  enemy_4002_syokai:unit('enemy_4002_syokai','二手廉價無人機','二手廉价无人机',[5000,0,100,20],{rarity:2,small:true,archetype:'flying',stage:'PRTS 敵人圖鑑',text:'從卡西米爾競技場淘汰的便宜貨，便宜到怎麼浪費都不可惜。擊落後會掉下貨箱。'}),
  enemy_1303_mhshep:unit('enemy_1303_mhshep','角獸','角兽',[5000,250,0,0],{rarity:2,archetype:'bio',stage:'CF-1',text:'山地常見的草食動物，性情溫順、成群活動，但受到驚擾時會用尖角反擊。'}),
  enemy_10132_pyceat:unit('enemy_10132_pyceat','大喰怪','大喰怪',[12000,550,800,20],{rarity:2,archetype:'bio',stage:'EE-01',text:'棲息在雪山上的大型野獸，能輕鬆抓起小型野獸乃至成年人，一口吞下。'}),
  enemy_1415_mmkabi:unit('enemy_1415_mmkabi','溫順的武裝馱獸','温顺的武装驮兽',[65000,1800,50,50],{archetype:'bio',stage:'EE-01',text:'體型巨大、行動緩慢的馱獸，受過訓練後被派來做牠並不擅長的工作，很容易被絆倒。'}),
  enemy_1353_esabr:unit('enemy_1353_esabr','匪幫混混','匪帮混混',[4500,250,100,0],{rarity:2,stage:'CG-4',text:'被雇來製造混亂的幫派成員，經常尋釁滋事。裝備能量滿載時進入過載。'}),
  enemy_10104_mjcbln:unit('enemy_10104_mjcbln','布景小丑','布景小丑',[4500,300,120,30],{rarity:2,archetype:'fighter',stage:'SS-1',text:'為不醒童話布景的奇異布偶，乘著自己吹出的氣球，努力要遮住月光。'}),
  enemy_10148_nsmos:unit('enemy_10148_nsmos','嘯天吸塵器','啸天吸尘器',[6000,200,200,50],{rarity:2,archetype:'flying',stage:'UR-2',text:'會飛的吸塵器，連天花板都能吸。從頭頂掠過時會把技力一起吸走。'}),
  enemy_4003_pbank:unit('enemy_4003_pbank','移動電源','移动电源',[7500,0,250,30],{rarity:2,archetype:'guard',stage:'PRTS 敵人圖鑑',text:'哥倫比亞科技公司早年的實驗產品，原本要用於戰地能源供給。擊倒後會釋放電力。'}),
  enemy_10149_nscan:unit('enemy_10149_nscan','掀天汽水桶','掀天汽水桶',[11000,550,400,10],{archetype:'flying',stage:'UR-3',text:'以飛天為賣點的汽水桶，上市第三天就因太過危險被取締。速度越快，撞擊越猛。'}),
  enemy_1402_tgshd:unit('enemy_1402_tgshd','裝甲偵察兵','装甲侦察兵',[11000,600,1200,0],{archetype:'guard',stage:'BD-3',text:'身上的裝甲可以反向追蹤，標記攻擊者的位置，讓同伴集中火力。'}),
  enemy_10024_vtstrn:unit('enemy_10024_vtstrn','“街區自治隊”成員','“街区自治队”成员',[12000,900,1100,10],{rarity:2,archetype:'guard',stage:'GO-2',text:'為保障本街區居民不擇手段的非法組織成員。會撿起同伴落下的裝備繼續戰鬥。'}),
  enemy_10021_vtcar:unit('enemy_10021_vtcar','貨運軌道車','货运轨道车',[3500,0,150,0],{rarity:2,archetype:'guard',stage:'GO-2',text:'維多利亞引以為傲的工業自動化成果，為了速度放棄了防護能力，脫軌時會撞傷周圍。'}),
  enemy_1274_stmram:unit('enemy_1274_stmram','蒸汽戰車','蒸汽战车',[10000,650,800,20],{archetype:'guard',stage:'KR-5',text:'用維多利亞的蒸汽技術製造的戰車，即將被擊垮時會爆發出強大的作戰能力。'}),
  enemy_10216_kltwhp:unit('enemy_10216_kltwhp','迎賓花瓶','迎宾花瓶',[7500,660,300,10],{rarity:2,archetype:'guard',stage:'YW-4',text:'被塑能基質控制、從伊比利亞海中打撈起的花瓶。以枝條纏住目標，受到法術傷害會失去活性。'}),
  enemy_2022_syzeni:unit('enemy_2022_syzeni','固海鑿石者','固海凿石者',[6000,300,200,10],{rarity:2,ranged:true,archetype:'bio',stage:'PM-3',text:'擁有堅固外殼的恐魚，棲居在大群外圍，為整個大群阻擋敵人。'}),
  enemy_2023_sypult:unit('enemy_2023_sypult','投嗣育母','投嗣育母',[16000,600,600,10],{ranged:true,archetype:'bio',stage:'TN-2',text:'以生育為主要職責的恐魚，會向敵人投擲擬嗣，好讓真正的幼崽逃離戰場。'}),
  enemy_10218_klxl:unit('enemy_10218_klxl','懺悔香爐','忏悔香炉',[12000,420,550,60],{ranged:true,archetype:'caster',stage:'YW-7',text:'被塑能基質控制、曾屬於國教會的儀式香爐，煙霧刺鼻得讓人痛哭流涕。'}),
  enemy_10065_ftzlc:unit('enemy_10065_ftzlc','卷心籽','卷心籽',[3800,240,0,5],{rarity:2,small:true,archetype:'bio',stage:'EA-1',text:'小而常見的精怪，只要將它們與火隔開就全然無害。點燃後倒下會爆炸。'}),
  enemy_2134_shrshep:unit('enemy_2134_shrshep','頌水賢者','颂水贤者',[8000,400,200,50],{rarity:2,ranged:true,archetype:'caster',stage:'黑流樹海',text:'生活在樹海中的虔誠居民，樂於為每個見到的人「施洗」。受到攻擊時會向後傳送。'}),
  enemy_10070_ftkbtt:unit('enemy_10070_ftkbtt','灰燼造物','灰烬造物',[10000,650,250,50],{ranged:true,archetype:'bio',stage:'EE-01',text:'從一陣狂風中來的灰燼，精怪們賦予它可怖的形貌，用來守護接納自己的林地。平時偽裝成無害的小動物。'}),
  enemy_2135_shkrbt:unit('enemy_2135_shkrbt','聆風獵手','聆风猎手',[15000,600,300,20],{stage:'黑流樹海',text:'生活在樹海中的居民，狂熱地練習追蹤敵人的狩獵技巧。受到攻擊時會傳送到攻擊者身邊。'}),
  enemy_1365_spnwiz:unit('enemy_1365_spnwiz','薩卡茲骸骨漂泊術師','萨卡兹骸骨漂泊术师',[5000,350,200,60],{rarity:2,ranged:true,archetype:'caster',stage:'13-8',text:'負責守護巨獸骸骨的術師，常年隨巨獸在時空中漂流，瀕死時會躲入時空亂流。'}),
  enemy_1361_dthrow:unit('enemy_1361_dthrow','薩卡茲子裔轟擊者','萨卡兹子裔轰击者',[6000,450,150,40],{rarity:2,ranged:true,stage:'13-5',text:'王庭軍的遠程轟擊手，投出延時引爆的炸彈，瞄準之處只留廢墟。'}),
  enemy_1275_dwlock:unit('enemy_1275_dwlock','薩卡茲王庭軍術師','萨卡兹王庭军术师',[12000,450,250,50],{ranged:true,archetype:'caster',stage:'11-1',text:'王庭軍的正規術師，作戰風格既有薩卡茲特色，又更具紀律性。會鎖定目標持續施法。'}),
  enemy_1363_spnshd:unit('enemy_1363_spnshd','薩卡茲骸骨衛士','萨卡兹骸骨卫士',[12000,900,1200,0],{archetype:'guard',stage:'13-10',text:'負責守護巨獸骸骨的衛士，不惜獻上自己的鮮血。倒下時留下的血珀會治療同伴。'}),
  enemy_2024_synut:unit('enemy_2024_synut','注亡擬嗣','注亡拟嗣',[2400,200,150,0],{small:true,rarity:1,archetype:'bio',stage:'TN-2',text:'投嗣育母投出的擬嗣，母體生命的延伸，外形與真正的幼崽沒有區別。很快就會自行消逝。'})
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
 /* claude343native：取代 39 種借用本家造型的自創敵人（23 種一般、16 種精英）。注亡擬嗣只由投嗣育母產生，不在名單內。 */
 const ADD343={
  chernobog:{common:['enemy_1109_uabone','enemy_1107_uoffcr'],elite:['enemy_1113_empace','enemy_10260_dsjzds']},
  lungmen:{common:['enemy_1246_aslime','enemy_1355_mrfly'],elite:['enemy_1397_dhtsxt']},
  siesta:{common:['enemy_17003_sabshp'],elite:['enemy_1349_rckshp','enemy_17002_flgshp']},
  sargon:{common:['enemy_7001_blwzad','enemy_10014_sgrich'],elite:['enemy_7011_paki']},
  kazimierz:{common:['enemy_1214_mtrmgc','enemy_4002_syokai'],elite:[]},
  kjerag:{common:['enemy_1303_mhshep','enemy_10132_pyceat'],elite:['enemy_1415_mmkabi']},
  siracusa:{common:['enemy_1353_esabr','enemy_10104_mjcbln'],elite:[]},
  columbia:{common:['enemy_10148_nsmos','enemy_4003_pbank'],elite:['enemy_10149_nscan','enemy_1402_tgshd']},
  victoria:{common:['enemy_10024_vtstrn','enemy_10021_vtcar'],elite:['enemy_1274_stmram']},
  iberia:{common:['enemy_10216_kltwhp','enemy_2022_syzeni'],elite:['enemy_2023_sypult','enemy_10218_klxl']},
  sami:{common:['enemy_10065_ftzlc','enemy_2134_shrshep'],elite:['enemy_10070_ftkbtt','enemy_2135_shkrbt']},
  kazdel:{common:['enemy_1365_spnwiz','enemy_1361_dthrow'],elite:['enemy_1275_dwlock','enemy_1363_spnshd']}
 };
 const TRAIT={enemy_1133_harchn:'armor',enemy_1184_cadkgt_3:'arts',enemy_1576_spbell:'arts',enemy_1121_lifbos:'brace',enemy_1293_duswrd_3:'brace',enemy_10219_klhjdd:'armor',enemy_7049_xbnum:'brace',enemy_1359_ekulsr:'brace',enemy_1273_stmgun:'armor',enemy_10169_tjgtsz:'veil',enemy_1159_swfmob:'fast',
  enemy_10168_tjgly:'veil',enemy_10058_cjfrog:'brace',enemy_1350_mgcshp:'arts',enemy_10019_sgmum:'brace',enemy_1103_wdkght_3:'brace',enemy_1101_plkght_3:'armor',enemy_1183_mlasrt:'fast',enemy_9001_ayokai:'veil',enemy_1216_cansld:'armor',enemy_9024_acsgnt:'arts',enemy_9005_aicemn:'fast',enemy_1358_esheld:'armor',enemy_1357_erob:'brace',enemy_10230_agkiro:'veil',enemy_10151_nspace:'armor',
  enemy_1109_uabone:'fast',enemy_1107_uoffcr:'fast',enemy_1113_empace:'brace',enemy_10260_dsjzds:'armor',enemy_1246_aslime:'fast',enemy_1355_mrfly:'veil',enemy_1397_dhtsxt:'brace',enemy_17003_sabshp:'veil',enemy_1349_rckshp:'brace',enemy_17002_flgshp:'veil',enemy_7001_blwzad:'arts',enemy_10014_sgrich:'brace',enemy_7011_paki:'fast',enemy_1214_mtrmgc:'arts',enemy_4002_syokai:'veil',enemy_1303_mhshep:'brace',enemy_10132_pyceat:'brace',enemy_1415_mmkabi:'armor',enemy_1353_esabr:'fast',enemy_10104_mjcbln:'veil',enemy_10148_nsmos:'fast',enemy_4003_pbank:'veil',enemy_10149_nscan:'fast',enemy_1402_tgshd:'armor',enemy_10024_vtstrn:'brace',enemy_10021_vtcar:'veil',enemy_1274_stmram:'armor',enemy_10216_kltwhp:'brace',enemy_2022_syzeni:'armor',enemy_2023_sypult:'veil',enemy_10218_klxl:'arts',enemy_10065_ftzlc:'fast',enemy_2134_shrshep:'arts',enemy_10070_ftkbtt:'arts',enemy_2135_shkrbt:'fast',enemy_1365_spnwiz:'arts',enemy_1361_dthrow:'brace',enemy_1275_dwlock:'arts',enemy_1363_spnshd:'armor'};
 const T=window.FrontierRegionalReinforcementTraits||(window.FrontierRegionalReinforcementTraits={});
 for(const[k,t]of Object.entries(TRAIT))if(!(k in T))T[k]=t;
 for(const[region,id]of [...Object.entries(ADD),...Object.entries(ADD338)]){const r=RO[region];if(r&&Array.isArray(r.elite)&&E.units[id]&&!r.elite.includes(id))r.elite.push(id);}
 for(const[region,[tier,id]]of Object.entries(ADD340)){const list=RO[region]?.[tier];if(Array.isArray(list)&&E.units[id]&&!list.includes(id))list.push(id);}
 for(const[region,ids]of Object.entries(ADD342)){const list=RO[region]?.elite;if(Array.isArray(list))for(const id of ids)if(E.units[id]&&!list.includes(id))list.push(id);}
 for(const[region,add]of Object.entries(ADD343))for(const tier of ['common','elite']){const list=RO[region]?.[tier];if(Array.isArray(list))for(const id of add[tier])if(E.units[id]&&!list.includes(id))list.push(id);}
 E.elite337=ADD;E.elite338=ADD338;E.foes340=ADD340;E.elite342=ADD342;E.native343=ADD343;
 /* 首領增援也從地區設計的 mobs 抽，同一格換成新精英。 */
 const design=window.FrontierRegionDesign75?.regions||{},OLD338={sargon:'frontier75_sargon_horn',siracusa:'frontier75_siracusa_auditor',victoria:'frontier75_victoria_cannon'};
 for(const[region,old]of Object.entries(OLD338)){const mobs=design[region]?.mobs||[],i=mobs.findIndex(m=>m.id===old);if(i>=0&&E.units[ADD338[region]])mobs[i]={id:ADD338[region],type:'elite338',role:'elite',text:E.units[ADD338[region]].originalDescription};}
 const OLD340={lungmen:'frontier75_lungmen_warden',siesta:'frontier75_siesta_heater'};
 for(const[region,old]of Object.entries(OLD340)){const mobs=design[region]?.mobs||[],i=mobs.findIndex(m=>m.id===old),[tier,id]=ADD340[region];if(i>=0&&E.units[id])mobs[i]={id,type:'foes340',role:tier,text:E.units[id].originalDescription};}
 const OLD342={kazimierz:{frontier75_kazimierz_duelist:'enemy_1103_wdkght_3',frontier75_kazimierz_judge:'enemy_1183_mlasrt'},kjerag:{frontier75_kjerag_giant:'enemy_9024_acsgnt'},siracusa:{frontier75_siracusa_assassin:'enemy_1357_erob'}};
 for(const[region,map]of Object.entries(OLD342)){const mobs=design[region]?.mobs||[];mobs.forEach((m,i)=>{const id=map[m.id];if(id&&E.units[id])mobs[i]={id,type:'elite342',role:'elite',text:E.units[id].originalDescription};});}
 /* claude343native：首領增援的格子裡，自創敵人依原本的階級依序換成同地區的新敵人。 */
 for(const[region,add]of Object.entries(ADD343)){const mobs=design[region]?.mobs||[],left={common:add.common.slice(),elite:add.elite.slice()};mobs.forEach((m,i)=>{if(!/^frontier75_/.test(m.id))return;const id=left[m.role]?.shift();if(id&&E.units[id])mobs[i]={id,type:'native343',role:m.role,text:E.units[id].originalDescription};});}
 E.pools=Object.fromEntries(Object.entries(RO).map(([id,r])=>[id,[...r.common,...r.elite]]));
})();
