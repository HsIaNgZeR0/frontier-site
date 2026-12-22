'use strict';
/* 敵人出場地區校正與補充（claude345lore）。
   1. 依官方關卡資料（各活動、主線、集成戰略的實際出場敵人與劇情舞台）重新分配敵人：專屬某地勢力或生態的只留在該地；
      源石蟲、機動衛兵、特工這類各地都用的敵人，留在官方關卡實際用過的地區。本作沒有的地區歸到最接近的鄰近地區。
   2. 人數因此變少的地區，補上該地區官方有、本作還沒有的敵人。
   3. 首領增援名單改用同地區的敵人。被移出輪替的敵人資料仍保留，舊存檔、收容與圖鑑不受影響。
   原作數值與圖像來源同 data/elites337.js；回合卡牌改編機制見 elites337.js。 */
(()=>{
 const E=window.FrontierEnemyData,RO=window.FrontierRegionalRoster;if(!E||!RO)return;
 const P='https://raw.githubusercontent.com/yuanyan3060/ArknightsGameResource/main/enemy/';
 const unit=(id,name,wiki,stats,o={})=>({name,wiki,kind:'enemy',rarity:o.rarity??3,image:id,card:o.ranged?'pierce':'strike',boss:false,sourceId:id,prefab:id,originalDescription:o.text||'',archetype:o.archetype||(o.ranged?'ranged':'fighter'),sourceStats:{hp:stats[0],atk:stats[1],def:stats[2],res:stats[3]},captureSize:o.small?{w:1,h:1}:{w:2,h:2},asset:true,ranged:!!o.ranged,sourceStage:o.stage||'PRTS 敵人圖鑑',portraitSource:P+id+'.png'});
 const u={
  enemy_10002_trtrsl:unit('enemy_10002_trtrsl','漿果蟲','浆果虫',[5400,0,0,0],{rarity:1,small:true,archetype:'bio',stage:'DT-2',text:'生活在溫和環境中的爬行動物，與一種特殊的植物共生，結出的漿果是難得的美食原料。受到傷害後會發出強烈閃光，然後嘗試挖地逃跑。'}),
  enemy_10003_trwlpl:unit('enemy_10003_trwlpl','暴走食蟲花','暴走食虫花',[10000,0,250,10],{archetype:'bio',stage:'DT-2',text:'某實驗室培育的食蟲植物，因為澆灌了錯誤的營養液而變異。會吞食周圍一個目標，每次吞食需要長時間原地消化。'}),
  enemy_10004_trdiam:unit('enemy_10004_trdiam','漿果磐蟹','浆果磐蟹',[5000,550,4000,90],{archetype:'guard',stage:'DT-7',text:'茁壯成長的磐蟹，身上附著的果實是牠的能量貯備。生命值低於一半時會吃掉攜帶的果實，回復自身生命。'}),
  enemy_1111_ucommd:unit('enemy_1111_ucommd','烏薩斯突擊者','乌萨斯突击者',[7500,550,500,50],{stage:'R8-5',text:'烏薩斯軍中兼顧機動性與突破能力的兵種，配備了護甲，擅長對抗缺乏武裝的敵對力量，也能使用遠程武器攻擊。'}),
  enemy_1186_bldbld:unit('enemy_1186_bldbld','凝血之刃','凝血之刃',[8000,800,300,80],{rarity:2,small:true,stage:'NL-10',text:'呼應血騎士的意志而活性化的血液，凝聚成了一把利刃的形狀。'}),
  enemy_1351_yhhshp:unit('enemy_1351_yhhshp','“好朋友”','“好朋友”',[500,500,50,50],{small:true,archetype:'bio',stage:'SL-5',text:'性情溫和、若隱若現的毛絨絨生物。受到洋紅蒸汽或純白水汽影響時爆炸，前者造成法術傷害，後者治療周圍單位。'}),
  enemy_10085_hllevi:unit('enemy_10085_hllevi','“薩科塔之鰭”','“萨科塔之鳍”',[60000,0,50,30],{archetype:'bio',stage:'MT-7',text:'長出光環的水棲生物，被「律法」判定為薩科塔。熱愛甜品，會以祈禱邀約降低全場我方單位的攻擊速度。'}),
  enemy_10086_hltigr:unit('enemy_10086_hltigr','“薩科塔之爪”','“萨科塔之爪”',[25000,1550,300,30],{archetype:'bio',stage:'MT-6',text:'長出光環的陸棲生物，被「律法」判定為薩科塔。時常像雕塑般呆立在街道上；生命值首次降至一半以下時陷入恐懼。'}),
  enemy_1219_mtrbty:unit('enemy_1219_mtrbty','尋路者信使','寻路者信使',[17000,600,500,60],{ranged:true,stage:'GA-7',text:'在尋路者隊伍中主動肩負起信使職責的戰士。攜帶彈藥時使用遠程攻擊，並使目標無法攻擊或治療一段時間。'}),
  enemy_1217_rescar:unit('enemy_1217_rescar','尋路者甜品商','寻路者甜品商',[17500,500,650,30],{ranged:true,stage:'GA-6',text:'似乎是街頭常見的甜品小販，然而甜品車中裝載的恐怕不止甜品。攜帶彈藥時每隔一段時間召喚一輛糖果車。'}),
  enemy_1218_bomscr:unit('enemy_1218_bomscr','糖果車','糖果车',[3500,300,100,20],{rarity:1,small:true,stage:'GA-6',text:'會自動追蹤目標的小車。你可以從這些小車得到糖果，當然，是在爆炸之後。'}),
  enemy_1342_frtuna:unit('enemy_1342_frtuna','墮天使福爾圖娜','堕天使福尔图娜',[35000,700,400,50],{ranged:true,stage:'HE-6',text:'墮天的薩科塔少女，純真無知的福爾圖娜。攜帶彈藥時遠程攻擊並造成高額物理傷害，但有一定機率未命中。'}),
  enemy_1341_bthtms:unit('enemy_1341_bthtms','賞金獵人擾亂者','赏金猎人扰乱者',[15000,650,500,50],{stage:'HE-7',text:'使用近戰武器的賞金獵人，懂一點點源石技藝，通過凶惡的外表向敵人施壓。在場時我方費用上限降低。'}),
  enemy_1337_bhrknf:unit('enemy_1337_bhrknf','荒原竊盜者','荒原窃盗者',[5500,350,400,0],{rarity:2,ranged:true,stage:'HE-3',text:'在荒原上行動的強盜集團成員，使用著偷搶來的刀具。攻擊數次後偷取我方幹員的費用。'}),
  enemy_1338_bhrjst:unit('enemy_1338_bhrjst','荒原潛伏者','荒原潜伏者',[5300,500,330,0],{rarity:2,stage:'HE-2',text:'在荒原上行動的強盜集團成員，潛伏在暗中活動。在場時，我方自然回復費用的速率下降。'}),
  enemy_10036_cnvpvd:unit('enemy_10036_cnvpvd','節日零食商販','节日零食商贩',[10000,300,500,20],{rarity:2,archetype:'guard',stage:'PV-7',text:'狂歡節期間隨處可見的零食商販，推著平平無奇的手推車。狂歡時刻失去減傷，每隔一段時間召喚一輛零食車。'}),
  enemy_2066_skzlcp:unit('enemy_2066_skzlcp','薩卡茲迷宮織咒者','萨卡兹迷宫织咒者',[15000,600,350,60],{ranged:true,archetype:'caster',stage:'薩卡茲的無終奇語',text:'警戒的巫妖，知識聖殿的眾多照管人之一。停止攻擊，持續在目標周圍創建年代印痕。'}),
  enemy_1417_mmdudu:unit('enemy_1417_mmdudu','自由傭兵“貝斯”','自由佣兵“贝斯”',[12000,600,300,60],{ranged:true,archetype:'caster',stage:'BB-7',text:'金屬樂隊的成員，為武器附加了演奏功能。選擇一個我方單位持續施法，造成法術傷害和灼燃損傷。'}),
  enemy_1419_mmcike:unit('enemy_1419_mmcike','裹骸死士','裹骸死士',[24000,1500,800,60],{stage:'BB-8',text:'拋卻名字、自斷犄角的薩卡茲刺客。隱匿失效後的下一次攻擊造成更高傷害，擁有物理與法術閃避。'}),
  enemy_7005_xbbull:unit('enemy_7005_xbbull','苔生獸','苔生兽',[15000,800,200,0],{rarity:2,archetype:'bio',stage:'生息演算',text:'身上長著苔類植物的野獸，看起來溫和，實際上脾氣暴躁。平時不攻擊，受到攻擊時反擊；會逐漸回復生命值。'}),
  enemy_7020_xbtor:unit('enemy_7020_xbtor','刺稜殼獸','刺棱壳兽',[35000,400,300,10],{archetype:'bio',stage:'生息演算',text:'一種很硬還愛戳人的殼獸。受到傷害後縮入殼中，免受傷害並反擊攻擊者。'}),
  enemy_10018_sgrobh:unit('enemy_10018_sgrobh','“獨輪車玩具”','“独轮车玩具”',[7500,450,280,50],{ranged:true,stage:'AS-5',text:'一種獨輪驅動的寶石構裝體。同時攻擊兩個目標，位於結晶上時進行超遠距離攻擊。'}),
  enemy_1322_wdgyht:unit('enemy_1322_wdgyht','“灰禮帽”','“灰礼帽”',[36000,2250,500,35],{stage:'12-13',text:'開斯特公爵手下不擇手段且絕對忠誠的執行者，「永遠兌現承諾」。數次攻擊後，下次攻擊會向前閃步。'}),
  enemy_1318_wdsmgc:unit('enemy_1318_wdsmgc','薩卡茲悖謬裂變學徒','萨卡兹悖谬裂变学徒',[9000,550,200,50],{rarity:2,ranged:true,archetype:'caster',stage:'12-10',text:'在變形者集群的教導下，學會利用源石技藝完成自身分裂的薩卡茲。生命值低於一半時產生虛像。'})
 };
 for(const[k,x]of Object.entries(u))if(!E.units[k])E.units[k]=x;
 const T=window.FrontierRegionalReinforcementTraits||(window.FrontierRegionalReinforcementTraits={});
 for(const[k,t]of Object.entries({enemy_10002_trtrsl:'veil',enemy_10003_trwlpl:'brace',enemy_10004_trdiam:'armor',enemy_1111_ucommd:'fast',enemy_1186_bldbld:'fast',enemy_1351_yhhshp:'veil',enemy_10085_hllevi:'arts',enemy_10086_hltigr:'brace',enemy_1219_mtrbty:'fast',enemy_1217_rescar:'armor',enemy_1342_frtuna:'snipe',enemy_1341_bthtms:'arts',enemy_1337_bhrknf:'fast',enemy_1338_bhrjst:'veil',enemy_10036_cnvpvd:'brace',enemy_2066_skzlcp:'arts',enemy_1417_mmdudu:'arts',enemy_1419_mmcike:'ambush',enemy_7005_xbbull:'brace',enemy_7020_xbtor:'armor',enemy_10018_sgrobh:'arts',enemy_1322_wdgyht:'fast',enemy_1318_wdsmgc:'arts'}))T[k]??=t;

 /* [出場地區, 敵人]：表中的敵人只在列出的地區出現；第一欄空白代表不再隨機出現（羅德島自家器材、萊塔尼亞的冬靈血巫）。 */
 const PLACE=[
  ['','1089_ltlntc 1089_ltlntc_2 10074_mpcata 10074_mpcata_2'],
  ['chernobog','1009_lurker 1014_rogue 1015_litamr 1019_jshoot 1019_jshoot_2 1021_bslime_2 1029_shdsbr 1023_jmage 1023_jmage_2 1029_shdsbr_2 1080_sotidp 1080_sotidp_2'+' '+
   '10203_mumag_2 10204_mudia_2 1014_rogue_2 1015_litamr_2 1030_wteeth 1030_wteeth_2 1039_breakr 1039_breakr_2 1018_aoemag 1018_aoemag_2 1085_sotiwz'+' '+
   '1084_sotidm_3 1085_sotiwz_3 1081_sotisd 1081_sotisd_2 1082_soticn 1082_soticn_2 10206_muveg_2 1084_sotidm 1084_sotidm_2 1085_sotiwz_2 1035_haxe'+' '+
   '1035_haxe_2 10126_rkbomb 10126_rkbomb_2 1112_emppnt 1112_emppnt_2 1114_rgrdmn 10203_mumag 10204_mudia 1077_sotihd 1077_sotihd_2 1078_sotisc'+' '+
   '1078_sotisc_2 1079_sotisp 1079_sotisp_2'],
  ['columbia','1355_mrfly 1117_liiprr 1117_liiprr_2 1116_liprr 1353_esabr 1356_egun 1356_egun_2 1359_ekulsr 1358_esheld 1357_erob 10230_agkiro 2134_shrshep'+' '+
   '2135_shkrbt'],
  ['iberia','10043_sailor 10043_sailor_2 10049_pcaptn 10049_pcaptn_2 10048_prtsld 10048_prtsld_2 10214_klgn 10214_klgn_2 10213_klbm_2 10220_kljbp 10215_klhjd'+' '+
   '10215_klhjd_2'],
  ['kazdel','1091_mdhmmr 1091_mdhmmr_2 1092_mdgint_2 1415_mmkabi 1073_dscout 1073_dscout_2 1072_dlancer 1072_dlancer_2'],
  ['kazimierz','1105_tyokai 1105_tyokai_2 1106_byokai 1180_aruass 1180_aruass_2'],
  ['kjerag','10138_xdsnow 10138_xdsnow_2 10139_xdseal 10139_xdseal_2 10140_xdbird 10140_xdbird_2 10141_xdpeng_2 1189_krgaxe_2 1190_krgbow_2 1192_krgscr_2'+' '+
   '10141_xdpeng 10142_xdturt_2 10143_xdmush 10143_xdmush_2 10145_xdrock 10145_xdrock_2 1191_krgrg 1191_krgrg_2 1193_krgbsk 1193_krgbsk_2 1194_krgmtr'+' '+
   '1194_krgmtr_2 10142_xdturt 10144_xdelk'],
  ['lungmen','1026_aghost 1036_amraoe 1066_snbow 1068_snmage 1065_snwolf 1065_snwolf_2 1066_snbow_2 1017_defdrn 1069_icebrk 1054_norshd 1054_norshd_2'],
  ['sami','10076_mpgrou 10076_mpgrou_2 10008_trbbox 10008_trbbox_2'],
  ['sargon','1261_dursho 1261_dursho_2 1263_durbus 1263_durbus_2 1264_durgrd 1264_durgrd_2 1262_durplc 1262_durplc_2 1136_redace 1136_redace_2 10155_mntjsd'+' '+
   '10156_mncrer 10156_mncrer_2 10155_mntjsd_2 10161_mnserv 10010_sgnja 10010_sgnja_2 10011_sgshot 10011_sgshot_2 10017_sgass 10017_sgass_2'],
  ['siesta','1158_divman 1158_divman_2 1164_bmbmot 1164_bmbmot_2 1164_bmbmot_3 1160_hvyslr 1160_hvyslr_2 1163_hvymot 1163_hvymot_2 1161_tidmag 1161_tidmag_2'+' '+
   '1162_magmot 1162_magmot_2'],
  ['siracusa','10033_cnvbsk 10033_cnvbsk_2 10184_pppsbr 10184_pppsbr_2 10031_cnvsld 10037_cnvpcar 10039_cnvber 10039_cnvber_2 10034_cnvsax 10034_cnvsax_2'+' '+
   '10038_cnvpiz 10038_cnvpiz_2 10087_hlchgr 10087_hlchgr_2 10088_hlsnip 10088_hlsnip_2 10083_hlbird 10083_hlbird_2 10084_hlegle 10084_hlegle_2'+' '+
   '1214_mtrmgc 10089_hlsprt 10089_hlsprt_2 10090_hlgrd 10090_hlgrd_2 10091_hlsttu 10091_hlsttu_2 1216_cansld'],
  ['victoria','10023_vtsnky_2 10104_mjcbln 10025_vtmstr 10025_vtmstr_2 10109_mjcgst 10109_mjcgst_2 10107_mjcdog 10107_mjcdog_2 10108_mjclun 10108_mjclun_2'+' '+
   '1223_dmech_2 10064_ftyzss_2 10065_ftzlc 10069_ftlsj 10069_ftlsj_2 10070_ftkbtt'],
  ['yan','10172_sheart 10165_tjggb 10165_tjggb_2 10170_wangz 10170_wangz_2 10173_tjgbsf 10173_tjgbsf_2 10171_ssttz 10166_tjgdlb 10166_tjgdlb_2 10167_tjgsfj'+' '+
   '10167_tjgsfj_2 10169_tjgtsz 10168_tjgly 10058_cjfrog 1397_dhtsxt 1207_sfji 1199_sfjin 1199_sfjin_2 1207_sfji_2'],
  ['chernobog kazimierz','1033_handax 1033_handax_2'],
  ['chernobog lungmen','1024_mortar 1024_mortar_2 1028_mocock'],
  ['chernobog sami','1021_bslime 1108_uterer 1108_uterer_2 1042_frostd 1113_empace'],
  ['chernobog sargon','1016_diaman'],
  ['columbia sargon','1146_defspd'],
  ['lungmen sami','1068_snmage_2 1064_snsbr 1067_snslime 1067_snslime_2 1069_icebrk_2 1070_iced'],
  ['lungmen siesta','1051_norwiz 1051_norwiz_2 1049_eagent 1049_eagent_2'],
  ['lungmen siracusa','1056_ganwar 1056_ganwar_2'],
  ['sargon columbia','1143_merrpg 1143_merrpg_2 1141_merbow 1141_merbow_2 1142_mershd 1142_mershd_2 1144_merlgd 1144_merlgd_2'],
  ['siesta kazimierz','1053_norgst 1053_norgst_2'],
  ['siesta sargon','1046_agent 1046_agent_2'],
  ['victoria kazdel','1229_darmy 1275_dwlock'],
  ['chernobog lungmen kazimierz','1027_mob 1027_mob_2 1028_mocock_2 1040_bombd 1040_bombd_2'],
  ['chernobog siesta kazimierz','1004_mslime 1007_slime_2'],
  ['chernobog siesta sami','1007_slime_3'],
  ['chernobog siesta sargon','1007_slime'],
  ['lungmen kazimierz siesta','1052_noramr 1052_noramr_2'],
  ['sargon kazimierz siesta','1140_merhd_2'],
  ['chernobog lungmen columbia kazimierz','1005_yokai'],
  ['sargon columbia kazimierz siesta','1140_merhd']
 ];
 const tiers=['common','elite'],full=x=>/^(enemy_|frontier)/.test(x)?x:'enemy_'+x,placed={};
 for(const[regions,ids]of PLACE)for(const short of ids.split(' ')){const id=full(short),tier=tiers.find(t=>Object.values(RO).some(r=>r[t]?.includes(id)));if(!tier)continue;placed[id]=regions.split(' ').filter(Boolean);
  for(const r of Object.values(RO))for(const t of tiers)if(r[t]?.includes(id))r[t]=r[t].filter(x=>x!==id);
  for(const region of placed[id])RO[region]?.[tier]?.push(id);}

 /* 新敵人。糖果車只由尋路者甜品商派出，不在名單內。 */
 const ADD={
  chernobog:{common:[],elite:['enemy_1111_ucommd']},
  siesta:{common:[],elite:['enemy_1351_yhhshp']},
  sargon:{common:['enemy_7005_xbbull'],elite:['enemy_7020_xbtor','enemy_10018_sgrobh']},
  kazimierz:{common:['enemy_1186_bldbld'],elite:[]},
  siracusa:{common:['enemy_1337_bhrknf','enemy_1338_bhrjst','enemy_10036_cnvpvd'],elite:['enemy_10085_hllevi','enemy_10086_hltigr','enemy_1219_mtrbty','enemy_1217_rescar','enemy_1342_frtuna','enemy_1341_bthtms']},
  victoria:{common:['enemy_1318_wdsmgc'],elite:['enemy_1322_wdgyht']},
  sami:{common:['enemy_10002_trtrsl'],elite:['enemy_10003_trwlpl','enemy_10004_trdiam','enemy_1111_ucommd']},
  kazdel:{common:[],elite:['enemy_2066_skzlcp','enemy_1417_mmdudu','enemy_1419_mmcike']}
 };
 for(const[region,add]of Object.entries(ADD))for(const t of tiers){const list=RO[region]?.[t];if(Array.isArray(list))for(const id of add[t])if(E.units[id]&&!list.includes(id))list.push(id);}

 /* 首領增援：搬走的敵人依序換成同地區、同階級的敵人。 */
 const MOBS={lungmen:{common:['enemy_1038_lunmag'],elite:['enemy_1060_emouse','enemy_1005_yokai_3']},kazimierz:{common:['enemy_1180_aruass'],elite:[]},kjerag:{common:[],elite:['enemy_9005_aicemn']},siracusa:{common:['enemy_1337_bhrknf','enemy_1278_sgbow'],elite:['enemy_1341_bthtms','enemy_1216_cansld']},sami:{common:['enemy_10005_trsmsb','enemy_2044_smwiz'],elite:['enemy_2046_smwar','enemy_10006_trsmgi']}};
 const design=window.FrontierRegionDesign75?.regions||{};
 for(const[region,swap]of Object.entries(MOBS)){const mobs=design[region]?.mobs||[],left={common:swap.common.slice(),elite:swap.elite.slice()};mobs.forEach((m,i)=>{if(RO[region]?.[m.role]?.includes(m.id))return;const id=left[m.role]?.shift();if(id&&E.units[id])mobs[i]={id,type:'lore345',role:m.role,text:E.units[id].originalDescription};});}
 E.pools=Object.fromEntries(Object.entries(RO).map(([id,r])=>[id,[...r.common,...r.elite]]));
 E.lore345={place:placed,add:ADD};
})();
