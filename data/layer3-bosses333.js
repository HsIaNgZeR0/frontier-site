'use strict';
/* 第三層首領池（claude334midboss）：13 地區各 3 隻本家首領，第三層每次遠征隨機抽一隻。
   原作數值與圖像來源：ArknightsGameData enemy_handbook_table / enemy_database、PRTS Spine、ArknightsGameResource 頭像。
   回合卡牌改編機制見 layer3-bosses333.js。第五層與結局首領（normal／fate／exchange／fourth）不受影響。 */
(()=>{
 const E=window.FrontierEnemyData,RO=window.FrontierRegionalRoster;if(!E||!RO)return;
 const P='https://raw.githubusercontent.com/yuanyan3060/ArknightsGameResource/main/enemy/';
 const unit=(id,name,wiki,stats,o={})=>({name,wiki,kind:'enemy',rarity:o.rarity??4,image:o.image||id,card:o.ranged?'pierce':'strike',boss:o.boss??true,sourceId:o.source||id,prefab:o.source||id,originalDescription:o.text||'',archetype:o.archetype||(o.ranged?'ranged':'fighter'),sourceStats:{hp:stats[0],atk:stats[1],def:stats[2],res:stats[3]},captureSize:{w:2,h:2},asset:o.asset??true,sourceStage:o.stage||'PRTS 敵人圖鑑',ranged:!!o.ranged,...(o.asset===false?{}:{portraitSource:P+(o.image||o.source||id)+'.png'})});
 /* claude344official：裝置一律用官方名稱與官方圖；「寒意」官方沒有公開圖檔，維持示意圖。 */
 const token=(id,name,text,image)=>({name,wiki:name,kind:'enemy',rarity:1,image:image||'rhodes-logo',card:'strike',boss:false,sourceId:id,prefab:id,originalDescription:text,archetype:'guard',sourceStats:{hp:3,atk:0,def:0,res:0},captureSize:{w:1,h:1},asset:!!image,sourceStage:'本作機制',ranged:false});
 const u={
  enemy_1506_patrt:unit('enemy_1506_patrt','愛國者','爱国者',[45000,1600,500,45],{text:'整合運動的薩卡茲戰士，率領遊擊隊；倒下後以毀滅形態再起。',stage:'7-18'}),
  enemy_1503_talula:unit('enemy_1503_talula','塔露拉','塔露拉',[50000,1500,700,50],{text:'整合運動領袖。日冕焚燒四周，烈焚灼息持續灼燒目標。',stage:'JT8-2'}),
  enemy_1504_cqbw:unit('enemy_1504_cqbw','W','W',[10000,470,100,50],{text:'薩卡茲傭兵，幾乎只用活性源石爆破物與投擲物作戰。',stage:'PRTS 敵人圖鑑'}),
  enemy_1507_mephi:unit('enemy_1507_mephi','梅菲斯特','梅菲斯特',[28000,500,200,60],{ranged:true,text:'整合運動的醫療術師，治療宿主並提升牠們的再生速度。',stage:'5-10'}),
  enemy_1501_demonk:unit('enemy_1501_demonk','薩卡茲百夫長','萨卡兹百夫长',[15000,700,250,35],{text:'薩卡茲傭兵的指揮官，一次攻擊兩名目標。',stage:'PRTS 敵人圖鑑'}),
  enemy_1115_embald:unit('enemy_1115_embald','「皇帝的利刃」','“皇帝的利刃”',[50000,0,3000,90],{text:'烏薩斯皇帝的內衛。難以觸及，攻擊永久削弱目標。',stage:'R8-11'}),
  enemy_1546_cliff:unit('enemy_1546_cliff','「橋夾」克里夫','“桥夹”克里夫',[45000,1100,2500,60],{archetype:'guard',text:'攻擊撕裂護甲；閃電之手暈眩目標後連擊，熱力排氣時防禦降低。',stage:'CV-8'}),
  enemy_1522_captan:unit('enemy_1522_captan','潘喬・薩拉斯','潘乔·萨拉斯',[27000,1000,750,30],{ranged:true,text:'海盜船長，召喚船隊；水砲射擊最強壯的目標，倒下後以旋風與連射再起。',stage:'DH-9'}),
  enemy_1519_bgball:unit('enemy_1519_bgball','「進化的本質」','“进化的本质”',[50000,700,500,50],{text:'不斷進化的巨大生物，固定不動；各形態從不同方向受到的傷害降低。',stage:'OD-8'}),
  enemy_2058_smlion:unit('enemy_2058_smlion','路加薩爾古斯，曆法之王','路加萨尔古斯，历法之王',[180000,1000,1000,90],{text:'薩爾貢傳說中的王。閃身穿刺、頒布敕令，被擊倒後凱旋再起。'}),
  enemy_7031_ghking:unit('enemy_7031_ghking','湮滅者','湮灭者',[450000,800,900,70],{text:'湮滅一切的幽影之王，暈眩目標並灼燒所經之處。'}),
  enemy_1185_nmekgt_3:unit('enemy_1185_nmekgt_3','「最後的怯薛」，拓拉','“最后的怯薛”，拓拉',[18000,1200,700,20],{text:'恐懼凝集：襲擊所有沒有防備背後的目標。',stage:'NL-8'}),
  enemy_1182_flasrt_3:unit('enemy_1182_flasrt_3','青金，莫妮克','青金，莫妮克',[9000,600,200,40],{ranged:true,text:'腐蝕弩手，每隔幾次攻擊射出強力一擊。',stage:'NL-5'}),
  enemy_2038_sydonq:unit('enemy_2038_sydonq','最後的騎士','最后的骑士',[100000,2000,4000,70],{archetype:'guard',text:'童話裡的最後一名騎士。受傷時寒冷侵襲攻擊者，倒下後化為無法阻擋的衝鋒。'}),
  enemy_1575_xdmon:unit('enemy_1575_xdmon','耶拉岡德','耶拉冈德',[125000,600,600,40],{ranged:true,text:'雪山的神祇，以霜護庇佑同伴，白寂吹雪凍結一切。',stage:'OS-10'}),
  enemy_1574_xdagt:unit('enemy_1574_xdagt','披掛冰雪的少女','披挂冰雪的少女',[125000,600,600,40],{ranged:true,text:'凜冽寒意環繞的少女，久戰越強；寒潮侵襲時凝聚更多「寒意」。',stage:'OS-10'}),
  enemy_6033_skagod:unit('enemy_6033_skagod','冰滾獸','冰滚兽',[80000,800,1000,20],{text:'越滾越快的雪原巨獸，翻滾衝撞暈眩所經之處的目標。'}),
  enemy_1284_sgprst:unit('enemy_1284_sgprst','阿格尼爾神父','阿格尼尔神父',[22000,900,500,40],{text:'敘拉古秩序的建立者之一。清算時刻無視距離，聖銃彈藥削弱護甲。',stage:'IS-9'}),
  frontier333_sgkill:unit('frontier333_sgkill','家族暗影滅跡人','家族暗影灭迹人',[18000,1050,800,45],{image:'enemy_1283_sgkill_2',source:'enemy_1283_sgkill_2',text:'家族的頂尖殺手，暗影是他的僕從；清算時刻逐漸增強。',stage:'IS-S-1'}),
  enemy_2008_flking:unit('enemy_2008_flking','「墓碑」','“墓碑”',[60000,2000,330,55],{text:'窮追不捨的殘忍殺手，壓制對手的力量並定期刷新護盾。'}),
  enemy_1257_lydrty:unit('enemy_1257_lydrty','多蘿西','多萝西',[37500,650,600,0],{ranged:true,text:'萊茵生命的研究員，部署共振裝置暈眩並傷害目標。',stage:'DV-5'}),
  enemy_2147_shophm:unit('enemy_2147_shophm','洛倫茨，擾動之謬','洛伦茨，扰动之谬',[100000,550,700,50],{ranged:true,text:'源階方的首席研究者，以冰盾自保並以象限封鎖擾亂戰場。'}),
  enemy_7075_xbthdr:unit('enemy_7075_xbthdr','被通緝的研究員','被通缉的研究员',[800000,2500,700,20],{text:'受擊時召來雷暴，向攻擊最高的目標射出避雷針。'}),
  enemy_1540_wdncr:unit('enemy_1540_wdncr','愛布拉娜','爱布拉娜',[50000,1500,800,50],{ranged:true,text:'深池的領袖，焚盡偽裝的德拉克。',stage:'12-16'}),
  enemy_1542_wdslm:unit('enemy_1542_wdslm','「變形者集群」','“变形者集群”',[100000,550,750,50],{text:'游離於王庭之外的長生者，分裂出同構碎片同步攻擊。',stage:'12-20'}),
  enemy_1559_vtlionk:unit('enemy_1559_vtlionk','阿利斯泰爾，帝國餘暉','阿利斯泰尔，帝国余晖',[81000,920,1030,20],{text:'王權號令標記目標並生成帝國軍備，莫非王土使場上的裝備活化。',stage:'GO-9'}),
  enemy_1594_presaint:unit('enemy_1594_presaint','聖徒瓦列里奧','圣徒瓦列里奥',[90000,650,1700,20],{ranged:true,text:'累積火種增強自身；審判連射、報償暈眩，過載時陷入停頓。',stage:'YW-8'}),
  enemy_1556_dsbish:unit('enemy_1556_dsbish','瑪利圖斯，「海嗣」','玛利图斯，“海嗣”',[80000,100,0,90],{ranged:true,text:'不再為人的主教。不親自攻擊也無法被傷害，海怪倒下時一同失去生命。',stage:'BP-8'}),
  enemy_2039_syskad:unit('enemy_2039_syskad','伊莎瑪拉，腐化之心','伊莎玛拉，腐化之心',[90000,1600,1200,70],{text:'治療同伴並腐化出衝鋒的海嗣，轉化後以真實傷害攻擊。'}),
  enemy_2048_smgrd:unit('enemy_2048_smgrd','「邪魔的利刃」','“邪魔的利刃”',[50000,800,300,30],{text:'展開國度，國度內的目標受到加倍傷害並被拖慢。'}),
  enemy_2053_smgia2:unit('enemy_2053_smgia2','古老藤蔓','古老藤蔓',[100000,1200,1200,40],{archetype:'guard',text:'數次攻擊後暈眩目標；結構不穩定，很容易受到法術與火焰影響。'}),
  enemy_2007_flwitch:unit('enemy_2007_flwitch','「寒災」','“寒灾”',[27000,350,1500,80],{ranged:true,text:'薩米的雪祀，啟動源石冰晶凍結整個戰場。'}),
  enemy_2071_skzdny:unit('enemy_2071_skzdny','菈瑪蓮','菈玛莲',[55000,900,500,70],{ranged:true,text:'未來的女妖之主。攻擊造成凋亡損傷，召出飲泣之刺。'}),
  enemy_2074_skzgly:unit('enemy_2074_skzgly','歌利亞','歌利亚',[80000,2350,1000,25],{text:'蓄力後的下一擊造成重創；擊倒目標會立刻再次蓄力。'}),
  enemy_2080_skzlwy:unit('enemy_2080_skzlwy','弗萊蒙特，諸思之解答','弗莱蒙特，诸思之解答',[100000,1250,1500,80],{ranged:true,text:'凝聚思緒能量球減傷，傾瀉而出強化攻擊；痴愚懲戒打亂陣形。'}),
  enemy_1517_xi:unit('enemy_1517_xi','「自在」','“自在”',[30000,500,750,50],{ranged:true,text:'緯地經天翻轉晦明，破桎而出時護盾未被擊破便會爆發。',stage:'WR-10'}),
  enemy_1562_cjtaot:unit('enemy_1562_cjtaot','無饜','无餍',[45000,900,500,40],{text:'銅皮鐵骨受擊時剝落；吞食飲啄恢復並加快技能。',stage:'OR-9'}),
  enemy_2120_dywqgs:unit('enemy_2120_dywqgs','「望」','“望”',[200000,800,1200,60],{ranged:true,text:'謀臣、罪人，於歲陵置下的一手。以「瑕」圍困目標。'}),
  enemy_2073_skzrck:unit('enemy_2073_skzrck','飲泣之刺','饮泣之刺',[50000,0,1000,50],{boss:false,rarity:2,text:'菈瑪蓮召出的荊刺，死亡後掉落數縷構想。'}),
  frontier333_fragment:unit('frontier333_fragment','同構碎片','同构碎片',[20000,550,750,50],{boss:false,rarity:2,image:'enemy_1542_wdslm',source:'enemy_1542_wdslm_2',text:'變形者自分成的萬千碎片之一，與本體同步攻擊。',stage:'12-20'}),
  frontier333_c4:token('frontier333_c4','炸藥包','W 安置的炸藥包，未拆除便會引爆。','device344/cqbw'),
  frontier333_trap:token('frontier333_trap','共振裝置','多蘿西部署的陷阱，觸發時暈眩目標。','device344/recttp'),
  frontier333_cube:token('frontier333_cube','源階方','兩代洛倫茨研究的最終成果，啟動後會造成不可估量的擾動。','enemy_2148_shorbb'),
  frontier333_gear:token('frontier333_gear','未裝配刀片','倫蒂尼姆軍工廠生產的制式近戰武器組件，還沒有運輸到裝配車間。','enemy_10028_vtswd'),
  frontier333_gear_wand:token('frontier333_gear_wand','衝擊式施術單元','倫蒂尼姆軍工廠生產的制式法杖組件，容易出現故障。','enemy_10030_vtwand'),
  frontier333_gear_vest:token('frontier333_gear_vest','防護背心','倫蒂尼姆軍工廠生產的制式防護服面料，尺寸只夠防護身體的一面。','enemy_10029_vtshld'),
  frontier333_ice:token('frontier333_ice','「寒意」','一陣凜然的寒意，凝聚成形後便會爆裂。'),
  frontier333_crystal:token('frontier333_crystal','源石冰晶','「寒災」啟動的冰晶。','device344/frosts'),
  frontier333_flaw:token('frontier333_flaw','「瑕」','「望」落下的棋子，圍困目標。','device344/dychss')
 };
 for(const[k,v]of Object.entries(u))if(!E.units[k])E.units[k]=v;
 /* 每區三隻：鍵名 mid333a/b/c；第三層由 layer3-bosses333.js 依遠征序號抽選，選單只看 normal 的預設行為維持不變。 */
 const POOL={
  chernobog:[['enemy_1506_patrt','armor'],['enemy_1503_talula','burn'],['enemy_1504_cqbw','fast']],
  lungmen:[['enemy_1507_mephi','heal'],['enemy_1501_demonk','arts'],['enemy_1115_embald','brace']],
  siesta:[['enemy_10137_pycvol','burn'],['enemy_1546_cliff','charge'],['enemy_1522_captan','corrosion']],
  sargon:[['enemy_1519_bgball','arts'],['enemy_2058_smlion','tax'],['enemy_7031_ghking','burn']],
  kazimierz:[['enemy_1185_nmekgt_3','lancer'],['enemy_1182_flasrt_3','corrosion'],['enemy_2038_sydonq','cold']],
  kjerag:[['enemy_1575_xdmon','frostArts'],['enemy_1574_xdagt','iceCast'],['enemy_6033_skagod','fast']],
  siracusa:[['enemy_1284_sgprst','charge'],['frontier333_sgkill','bleed'],['enemy_2008_flking','armor']],
  columbia:[['enemy_1257_lydrty','arts'],['enemy_2147_shophm','gravity'],['enemy_7075_xbthdr','artillery']],
  victoria:[['enemy_1540_wdncr','flare'],['enemy_1542_wdslm','corrosion'],['enemy_1559_vtlionk','barrier']],
  iberia:[['enemy_1594_presaint','charge'],['enemy_1556_dsbish','foam'],['enemy_2039_syskad','neural']],
  sami:[['enemy_2048_smgrd','bleed'],['enemy_2053_smgia2','brace'],['enemy_2007_flwitch','frostArts']],
  kazdel:[['enemy_2071_skzdny','arts'],['enemy_2074_skzgly','armor'],['enemy_2080_skzlwy','arts']],
  yan:[['enemy_1517_xi','arts'],['enemy_1562_cjtaot','armor'],['enemy_2120_dywqgs','arts']]
 };
 /* 防重複（claude335dedupe）：
    1. 與任何地區的結局首領（第五層 normal／fate／exchange／fourth，第六層延伸也用這些）同一角色者剔除；以 id、圖像、sourceId 比對。
    2. 池中首領不再出現在任何地區的一般／精英生成名單（例：敘拉古精英的家族暗影滅跡人），單位資料保留供收容與圖鑑。 */
 const who=id=>{const u=E.units[id]||{};return [id,u.image,u.sourceId].filter(x=>typeof x==='string'&&x);};
 const ending=new Set();for(const r of Object.values(RO))for(const[k,b]of Object.entries(r.bosses||{}))if(!k.startsWith('mid333')&&b?.id)for(const x of who(b.id))ending.add(x);
 for(const list of Object.values(POOL))for(let i=list.length-1;i>=0;i--)if(who(list[i][0]).some(x=>ending.has(x)))list.splice(i,1);
 const taken=new Set(Object.values(POOL).flat().flatMap(([id])=>who(id)));
 /* 結局首領專屬（claude336elder）：第四結局首領的本家原型不再當一般／精英生成；本作改編的同模型敵人（如血契會計）不受影響。 */
 /* claude337elite：本區精英中的第四結局原型一併移出（一般雜兵保留），各區改補一種新精英（data/elites337.js）。 */
 const endingOnly=['enemy_1282_sgelder','enemy_10016_sggint_2','enemy_1104_lfkght_3','enemy_1388_wingnt_2','enemy_1256_lyacpa','enemy_1272_nhtank','enemy_1235_dsbskr',
   /* claude338elite：與第四結局首領同模型的改編精英（沙海號令者、血契會計、重砲指揮車）。 */
   'frontier75_sargon_horn','frontier75_siracusa_auditor','frontier75_victoria_cannon',
   /* claude340foes：鎮壓隊長（切爾諾伯格第四結局同模型）、熱源馱獸（汐斯塔第四結局同模型）。 */
   'frontier75_lungmen_warden','frontier75_siesta_heater'];for(const id of endingOnly)taken.add(id);
 for(const r of Object.values(RO))for(const k of ['common','elite'])if(Array.isArray(r[k]))for(let i=r[k].length-1;i>=0;i--)if(taken.has(r[k][i]))r[k].splice(i,1);
 /* claude342look：與任何首領同模型（或只差配色、配件）的精英；一般雜兵依使用者指定保留。替補見 data/elites337.js。 */
 const eliteLookalike=['enemy_1045_hammer','enemy_1045_hammer_2','enemy_1047_sagent_2','enemy_10016_sggint','enemy_1104_lfkght','enemy_1104_lfkght_2','frontier75_kazimierz_duelist','enemy_1185_nmekgt','frontier75_kazimierz_judge',
   'enemy_1388_wingnt','frontier75_kjerag_giant','enemy_1282_sgelder_2','enemy_1283_sgkill','frontier75_siracusa_assassin','enemy_1256_lyacpa_2'];
 for(const r of Object.values(RO))if(Array.isArray(r.elite))for(let i=r.elite.length-1;i>=0;i--)if(eliteLookalike.includes(r.elite[i]))r.elite.splice(i,1);
 /* claude343native：借用本家造型、自訂名稱的敵人移出普通與精英名單，改用本家原本的敵人（data/elites337.js 的 ADD343）；大炎的 4 種本來就是官方敵人，保留。
    單位資料仍留著，舊存檔裡的戰鬥與收容紀錄照常顯示。 */
 for(const r of Object.values(RO))for(const k of ['common','elite'])if(Array.isArray(r[k]))for(let i=r[k].length-1;i>=0;i--)if(/^frontier75_(?!yan_)/.test(r[k][i]))r[k].splice(i,1);
 E.layer3Pool333=POOL;
 for(const[region,list]of Object.entries(POOL)){const r=RO[region];if(!r?.bosses)continue;list.forEach(([id,trait],i)=>{if(E.units[id])r.bosses['mid333'+'abc'[i]]={id,trait};});}
 E.pools=Object.fromEntries(Object.entries(RO).map(([id,r])=>[id,[...r.common,...r.elite]]));
 E.bosses=Object.fromEntries(Object.entries(RO).map(([id,r])=>[id,[...new Set(Object.values(r.bosses).map(b=>b.id))]]));
})();
