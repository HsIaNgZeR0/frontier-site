'use strict';
/* 荒域征拓（DOMAIN CONQUEST）
   收容個體組成最多五人的分隊，自「收容前哨」向外攻佔相鄰的六角地塊。
   戰力只看兩項個體資料：性格（五種，決定定位）與種族值（1–10，決定資質基準 100–145%）；
   另外只有本模式內累積的征戰經驗與好感會小幅加成。與主模式技能、原作數值、稀有度完全無關。
   設計說明：CONQUEST-DESIGN.md */
window.FrontierConquest=(()=>{
 const R_MAX=15,SIZE=5,HEX=30,SQ3=Math.sqrt(3),HOUR=3600000,STA_MAX=100,YIELD_CAP=24,OPP_MAX=10,LOG_MAX=40;
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const roll=()=>typeof random==='function'?random():Math.random();
 const now=()=>Date.now();

 /* ---------- 性格與種族值 ----------
    正式資料：個體上的 individual285 = {personality, raceValue}（enemy-profiles285.js，GPT 設計）。
    五種性格的名稱與傾向沿用該模組；征拓依各性格的「傾向」給予本模式的定位效果。
    種族值只決定資質基準（1→100%、10→145%，與收容管理場顯示一致），差距刻意不大：喜歡哪隻就帶哪隻。
    資料缺漏時以 uid＋物種雜湊決定固定暫行值（不寫入存檔；正式模組會在下次存檔時補上）。 */
 const PERSONALITIES=[
  {id:'bloodthirsty',name:'嗜戰',role:'追擊',color:'#ef7f5f',stat:{hp:.9,atk:1.3,def:.8},desc:'攻擊高、身板薄。擊倒敵人後立刻追擊下一個目標。'},
  {id:'protective',name:'護群',role:'嘲諷',color:'#78b4e0',stat:{hp:1.3,atk:.8,def:1.5},desc:'生命與防禦高。守軍會優先攻擊護群成員，替隊友擋下傷害。'},
  {id:'cunning',name:'狡黠',role:'破綻',color:'#93d37a',stat:{hp:.95,atk:1.05,def:.9},desc:'攻擊時無視目標一半防禦，專門對付重甲。'},
  {id:'proud',name:'孤傲',role:'獨行',color:'#c79bff',stat:{hp:1.1,atk:1.1,def:1},desc:'分隊每少 1 人，自身攻擊與生命 +20%。少數精銳也能出戰。'},
  {id:'gluttonous',name:'貪食',role:'吞噬',color:'#f2c230',stat:{hp:1.2,atk:.95,def:.9},desc:'每次攻擊回復造成傷害 35% 的生命，越打越穩。'}
 ];
 const P_BY_ID=Object.fromEntries(PERSONALITIES.map(p=>[p.id,p]));
 const EMPTY_COUNT=()=>Object.fromEntries(PERSONALITIES.map(p=>[p.id,0]));
 function hash(s){let h=2166136261;s=String(s);for(let k=0;k<s.length;k++){h^=s.charCodeAt(k);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return h>>>0}
 const RACE_FALLBACK=[1,1,1,1,1,1,1,1,2,2,2,2,2,3,3,3,4,4,5,6];
 function traitsOf(i){
  const E=window.FrontierEnemyProfiles285,p=i?.individual285;
  if(p&&(E?E.valid(p):P_BY_ID[p.personality]&&p.raceValue>=1&&p.raceValue<=10))return{personality:p.personality,total:p.raceValue,official:true};
  const h=hash(String(i?.uid)+'|'+i?.species);
  return{personality:PERSONALITIES[h%5].id,total:RACE_FALLBACK[(h>>>8)%RACE_FALLBACK.length],official:false};
 }
 const aptitude=v=>{try{return(window.FrontierEnemyProfiles285?.basePercent(v)??100+(v-1)*5)/100}catch{return 1+(v-1)*.05}};

 /* ---------- 地圖 ---------- */
 const TERRAIN={
  plain:{name:'荒原',color:'#3b403c',def:1},
  dune:{name:'沙丘',color:'#544d3e',def:1.05},
  forest:{name:'密林',color:'#2b3631',def:1.1},
  ruins:{name:'城市廢墟',color:'#3c3f44',def:1.12},
  snow:{name:'凍原',color:'#5a6167',def:1.08},
  crystal:{name:'源石結晶區',color:'#38334d',def:1.18},
  mountain:{name:'險峻山嶺',color:'#1b1b1b',def:0,block:true}
 };
 const KIND={hq:'收容前哨',normal:'一般地塊',resource:'資源點',capture:'稀有捕獲點',relic:'遺跡',stronghold:'敵方據點'};
 const FAMILIES=['rock','iron','device','sugar','polyester','ketone','manganese','grindstone','rma','gel'];
 const RARITY_CLASS=['','r1','r2','r3','r4','r5','r6'];
 const RARITY_COLOR=['','#9aa3a8','#d9dde0','#8fd19e','#6fb6ea','#d0dce8','#f2cf76'];
 const DIRS=[[1,0],[1,-1],[0,-1],[-1,0],[-1,1],[0,1]];
 const idOf=(q,r)=>q+','+r;
 const dist=(a,b)=>(Math.abs(a.q-b.q)+Math.abs(a.r-b.r)+Math.abs(a.q+a.r-b.q-b.r))/2;
 let mapCache=null;
 function regions(){return window.FrontierExpedition?.regions||[{id:'chernobog',name:'切爾諾伯格廢墟',index:1}]}
 const poolCache=new Map();
 function speciesPool(regionId,level){
  const key=regionId+'|'+(level<5?0:1);if(poolCache.has(key))return poolCache.get(key);
  const res=speciesPoolRaw(regionId,level);if(res.length)poolCache.set(key,res);return res;
 }
 function speciesPoolRaw(regionId,level){
  const units=window.FrontierCapture?.units||{},pools=window.FrontierEnemyData?.pools||{};
  let pool=(pools[regionId]||[]).filter(id=>units[id]?.kind==='enemy'&&!units[id].boss);
  if(!pool.length)pool=Object.keys(units).filter(id=>units[id]?.kind==='enemy'&&!units[id].boss);
  const soft=pool.filter(id=>(units[id].rarity||1)<3);
  return level<5&&soft.length?soft:pool;
 }
 function generate(seed){
  const rnd=(q,r,salt)=>hash(seed+':'+q+':'+r+':'+salt)/4294967296;
  const blur=(q,r,salt)=>{let s=rnd(q,r,salt)*2,n=2;for(const[dq,dr]of DIRS){s+=rnd(q+dq,r+dr,salt);n++}return s/n};
  const tiles=new Map(),regs=regions();
  /* v8 地區劃分：第 0 區為收容前哨周邊核心（2 圈內），其餘地區每 6 個分成一圈扇區，外圈錯開半格；每圈整體微幅旋轉，邊界參差但各區保持連通 */
  const others=regs.length-1,bands=Math.max(1,Math.ceil(others/6)),CORE=2;
  const regionAt=(q,r,d)=>{if(d<=CORE||others<1)return regs[0];const b=Math.min(bands-1,Math.floor((d-CORE-1)*bands/(R_MAX-CORE))),start=1+b*6,cnt=Math.max(1,Math.min(6,others-b*6));const a=Math.atan2(r*SQ3/2,q+r/2)/(2*Math.PI)+(b%2?.5/cnt:0)+(rnd(d,b,'j')-.5)*.06;return regs[start+((Math.floor(a*cnt)%cnt)+cnt)%cnt]};
  const corners=new Set(DIRS.map(([dq,dr])=>idOf(dq*R_MAX,dr*R_MAX)));
  for(let q=-R_MAX;q<=R_MAX;q++)for(let r=Math.max(-R_MAX,-q-R_MAX);r<=Math.min(R_MAX,-q+R_MAX);r++){
   const id=idOf(q,r),d=dist({q,r},{q:0,r:0});
   const t={id,q,r,d,terrain:'plain',level:0,kind:'normal'};
   const region=regionAt(q,r,d);t.region=region.id;t.regionName=region.name;
   const m=blur(q,r,'m'),w=blur(q,r,'w'),v=rnd(q,r,'v');
   t.terrain=w>.62?'forest':w<.36?'dune':v<.07?'ruins':'plain';
   if(d>=7&&blur(q,r,'s')>.6)t.terrain='snow';
   if(blur(q,r,'c')>.64)t.terrain='crystal';
   if(d===0){t.kind='hq';t.terrain='ruins'}
   else if(corners.has(id)){t.kind='stronghold';t.level=10;t.terrain='ruins'}
   else{
    if(d>=3&&m>.655)t.terrain='mountain';
    t.level=clamp(1+Math.round((d-1)*8/(R_MAX-1)+(rnd(q,r,'l')-.5)*1.4),1,9);
    const k=rnd(q,r,'k');
    if(!TERRAIN[t.terrain].block)t.kind=k<.11?'resource':k<.15?'capture':k<.18?'relic':'normal';
   }
   if(d===1){t.terrain=t.terrain==='mountain'?'plain':t.terrain;if(q===1&&r===0)t.kind='resource';if(q===0&&r===1)t.kind='capture';if(t.kind==='relic')t.kind='normal'}
   if(t.kind==='resource'){
    t.family=d===1?'rock':FAMILIES[hash(seed+'f'+id)%FAMILIES.length];
    t.rich=d>1&&rnd(q,r,'rich')<.1;
    t.tier=clamp([1,1,2,2,3,3,4,4,5][t.level-1]+(t.rich?1:0),1,t.level>=8?6:5);
   }
   if(t.kind==='capture'){const pool=speciesPool(t.region,t.level);t.species=pool[hash(seed+'sp'+id)%pool.length]}
   tiles.set(id,t);
  }
  return tiles;
 }
 function map(){const s=state();const seed=s?.seed??0;if(!mapCache||mapCache.seed!==seed)mapCache={seed,tiles:generate(seed)};return mapCache.tiles}
 const tileOf=id=>map().get(id);
 const neighbors=t=>DIRS.map(([dq,dr])=>tileOf(idOf(t.q+dq,t.r+dr))).filter(Boolean);

 /* ---------- 狀態 ---------- */
 const HQ=[
  {cap:12,squads:2},
  {cap:20,squads:3,cost:{build:600,food:500}},
  {cap:30,squads:3,cost:{build:2400,food:1800}},
  {cap:42,squads:4,cost:{build:5500,food:4200}},
  {cap:56,squads:5,cost:{build:11000,food:8000}}
 ];
 const BUILD={
  outpost:{name:'前哨站',icon:'dorm',color:'#6fb6ea',desc:'領地上限 +2。',cost:{build:400},where:t=>t.kind!=='hq'},
  fortress:{name:'堡壘',icon:'control',color:'#e0645d',desc:'領地上限 +4；可攻擊堡壘 2 格內的地塊（越過山嶺與空隙）。最多 4 座，前哨 Lv2 解鎖。',cost:{build:1200},where:t=>t.kind!=='hq'&&t.kind!=='resource',max:4,hq:2},
  extractor:{name:'採集站',icon:'manu',color:'#f2c230',desc:'此資源點的建材與材料產量 ×1.6。',cost:{build:500},where:t=>t.kind==='resource'},
  lure:{name:'收容誘捕器',icon:'meet',color:'#c79bff',desc:'每 8 小時在此捕獲點產生 1 次捕獲機會（最多累積 2 次）。',cost:{build:900},where:t=>t.kind==='capture'},
  depot:{name:'補給站',icon:'power',color:'#8fd19e',desc:'徵兵所需糧草 −10%（最多 3 座生效）。',cost:{build:700},where:t=>t.kind!=='hq'}
 };
 const buildIcon=d=>'assets/conquest/room-'+d.icon+'.png';
 const buildBadge=(d,cls='')=>'<span class="cq-bicon '+cls+'" style="--bc:'+d.color+'"><img src="'+buildIcon(d)+'" alt=""></span>';
 const RANKS=[0,10,30,60,100,150];
 const MAT_RATE=[0,1.5,.6,.25,.1,.035,.012];
 const DEVICE_TIER={white:2,green:3,blue:4,silver:5,gold:6},DEVICE_CHANCE={white:.35,green:.45,blue:.55,silver:.68,gold:.8};
 const SQUAD_NAMES=['第一分隊','第二分隊','第三分隊','第四分隊','第五分隊'];
 const state=()=>db.conquest||null;
 function blank(){
  const t=now();
  return{version:1,seed:Math.floor(roll()*2147483647)>>>0,createdAt:t,hq:1,owned:{'0,0':{since:t,c:t,carry:{},b:null}},dmg:{},
   squads:SQUAD_NAMES.map((name,k)=>({id:'s'+(k+1),name,members:[],st:STA_MAX,stAt:t,station:null})),
   mapV:2,vet:{},scouted:[],opps:[],log:[],stats:{wins:0,losses:0,captures:0,tiles:1}};
 }
 /* v8 地圖擴建：舊存檔的地塊座標不變，但地區與等級重新劃分；變成山嶺或消失的地塊移除，不再適用的建設退還建材 */
 function migrateMap(s){
  mapCache=null;ctrlCache=null;passCache=null;s.mapV=2;s.dmg={};let refund=0,lost=0;
  for(const[id,o]of Object.entries(s.owned)){if(id==='0,0')continue;const t=tileOf(id),d=o.b&&BUILD[o.b];
   if(!t||TERRAIN[t.terrain].block){if(d)refund+=d.cost.build||0;delete s.owned[id];lost++;continue}
   if(d&&!d.where(t)){refund+=d.cost.build||0;o.b=null}}
  s.res.build+=refund;logLine(s,'地圖擴建：荒域擴大為 15 圈，13 個地區重新劃分'+(lost?'，'+lost+' 格因地形改變而失去':'')+(refund?'，不再適用的建設退還建材 '+refund:''));
 }
 function claimHistory(s){if(!s.claims287){s.claims287={};for(const[id,o]of Object.entries(s.owned))if(id!=='0,0')s.claims287[id]={at:o.since||s.createdAt,kind:tileOf(id)?.kind||'normal'}}return s.claims287}
 const distinctHolds=s=>Object.keys(s.claims287||{}).filter(id=>tileOf(id)?.kind==='stronghold').length;
 function ensure(){if(!db.conquest)db.conquest=blank();const s=db.conquest;if(!s.res)s.res={food:800,build:400,at:now()};s.fac??={};s.troops??={};linkOf(s);if(s.hurt)delete s.hurt;if(s.mapV!==2)migrateMap(s);claimHistory(s);prune(s);return s}
 function instances(){return(db.capture?.instances||[]).filter(i=>window.FrontierCapture?.units[i.species]?.kind==='enemy')}
 function instanceMap(){return new Map(instances().map(i=>[i.uid,i]))}
 function prune(s){const live=instanceMap(),seen=new Set();if(s.troops)for(const uid of Object.keys(s.troops))if(!live.has(uid))delete s.troops[uid];for(const q of s.squads)q.members=q.members.filter(uid=>live.has(uid)&&!seen.has(uid)&&seen.add(uid));for(const q of s.squads)if(q.station&&!s.owned[q.station])q.station=null;
  for(const[id,d]of Object.entries(s.dmg||{})){const low=Array.isArray(d?.hp)?Math.min(...d.hp,1):1-(d?.v||0);if(s.owned[id]||!d||low+Math.max(0,now()-d.at)/HOUR*RECOVER>=1)delete s.dmg[id]}}
 function logLine(s,text){s.log.unshift({at:now(),text});if(s.log.length>LOG_MAX)s.log.length=LOG_MAX}
 const busyOf=i=>String(i.assignment||'').startsWith('expedition:')?'遠征支援中':null;

 /* ---------- 數值：每個個體只有 生命／攻擊／防禦 ----------
    基礎 1000／200／80 × 性格配比 × 資質基準（種族值）× 征戰階級 × 好感 × 收容前哨。
    傷害沿用主模式物理公式：max(10, ⌈攻擊×5%⌉, ⌈攻擊−防禦⌉)。 */
 function rankOf(uid){const xp=state()?.vet[uid]||0;let r=0;for(let k=1;k<RANKS.length;k++)if(xp>=RANKS[k])r=k;return r}
 function affinity(i){try{return window.FrontierBaseEngine?.affinityOf(i)||0}catch{return 0}}
 const BASE={hp:1000,atk:200,def:80},RANK_BONUS=.06,HQ_BONUS=.05,ROUNDS=15,RECOVER=.25,SOLO=.2,FULL_SET=.1;
 const hqBonus=()=>HQ_BONUS*((state()?.hq||1)-1);
 function phys(atk,def){try{const f=window.FrontierCombat?.formula;if(typeof f==='function')return f(atk,'physical',def)}catch{}return Math.max(10,Math.ceil(atk*.05),Math.ceil(atk-def))}
 function unitStats(i,empty=0){
  const t=traitsOf(i),f=P_BY_ID[t.personality].stat,m=aptitude(t.total)*(1+rankOf(i.uid)*RANK_BONUS)*(1+Math.min(.2,affinity(i)/500))*(1+hqBonus()),solo=t.personality==='proud'?1+SOLO*empty:1;
  const rb=regionControl().buff,bk=1+BARRACKS*(state()?.fac?.barracks||0);
  return{p:t.personality,hp:Math.round(BASE.hp*f.hp*m*solo*(1+rb.hp)*bk),atk:Math.round(BASE.atk*f.atk*m*solo*(1+rb.atk)),def:Math.round(BASE.def*f.def*m*(1+rb.def))};
 }
 const unitPower=i=>{const s=unitStats(i);return Math.round(s.hp/5+s.atk+s.def)}; /* 只用於排序 */
 function depots(){const s=state();return Math.min(3,Object.values(s?.owned||{}).filter(o=>o.b==='depot').length)}
 function settle(){}
 /* ---------- 羅德島聯動：遠征 → 補給與情報；基建 → 建材；征拓 → 作戰紀錄與收容裝置 ---------- */
 const LINK_DIFF={normal:1,hard:1.4,extreme:1.8,torment:2.2},INTEL_MS=48*HOUR,INTEL_HP=.2,INTEL_ATK=.1;
 const TRANSFER=[['base_carbon',20],['base_carbon_stick',60],['base_carbon_pack',180],['base_reinforce_1',100],['base_reinforce_2',300],['base_reinforce_3',900]];
 const BUY={lmd:1000,food:150,max:5};
 const LINE=[['record_mid',2],['device_white',1]],LINE_HOLD=[['record_high',1]];
 const mainRaid293=r=>r&&!r.grayDepth156&&!r.expedition?.grayDepth156&&!r.recruitment144?.snapshot?.grayDepth156&&r.contractMode!=='simulation'&&r.contract?.mode!=='simulation';
 function raidRows(){const rows=(db.statistics?.raids||[]).filter(mainRaid293);for(const r of [db.run,db.grayDepth156?.mainRun])if(mainRaid293(r)&&r.result&&r.number&&!rows.some(x=>x.number===r.number))rows.push({number:r.number,result:r.result,region:r.expedition?.regionId,difficulty:r.expedition?.difficulty,fullClear:!!r.expedition?.fullClear,contractMode:r.contract?.mode});return rows}
 function linkOf(s){if(!s.link)s.link={seen:raidRows().reduce((m,r)=>Math.max(m,+r.number||0),0),intel:{},recent:[],buy:{day:'',n:0},line:now()};return s.link}
 const pendingRaids=s=>{const seen=s?.link?.seen;return seen==null?[]:raidRows().filter(r=>+r.number>seen&&r.contractMode!=='simulation')};
 const intelLeft=region=>{const u=state()?.link?.intel?.[region];return u>now()?u-now():0};
 let lastSync=null;
 function syncRaids(s){
  const L=linkOf(s),rows=pendingRaids(s);if(!rows.length)return 0;const out={food:0,build:0,intel:[],n:0};
  for(const r of rows.sort((a,b)=>a.number-b.number)){
   const ok=r.result==='extract'||r.result==='win',m=(LINK_DIFF[r.difficulty]||1)*(r.fullClear?1.5:1)*(ok?1:.3),fd=Math.round(300*m),bd=Math.round(150*m);
   s.res.food+=fd;s.res.build+=bd;out.food+=fd;out.build+=bd;out.n++;
   const g=regions().find(x=>x.id===r.region);if(ok&&g){L.intel[g.id]=now()+INTEL_MS;if(!out.intel.includes(g.name))out.intel.push(g.name)}
   L.recent.unshift({n:+r.number,name:g?.name||'邊境',ok,full:!!r.fullClear,food:fd,build:bd,at:now()});
   L.seen=Math.max(L.seen,+r.number);
  }
  L.recent.length=Math.min(L.recent.length,6);for(const[k,u]of Object.entries(L.intel))if(!(u>now()))delete L.intel[k];
  logLine(s,'遠征補給抵達：糧草 +'+out.food+'、建材 +'+out.build+(out.intel.length?'；前線情報：'+out.intel.join('、'):''));
  lastSync=out;return out.n;
 }
 function transfer(id,all){return act('transfer',s=>{const v=TRANSFER.find(x=>x[0]===id)?.[1];if(!v)return false;const have=Math.floor(db.progress.materials?.[id]||0),n=all?have:Math.min(1,have);if(n<=0)throw Error('倉庫沒有這項基建物資。');db.progress.materials[id]=have-n;s.res.build+=v*n;lastTransfer=v*n;logLine(s,'基建調撥：'+matName(id)+' ×'+n+' → 建材 +'+v*n)})}
 let lastTransfer=0;
 function buyFood(){return act('buyfood',s=>{const L=linkOf(s),d=dayKey();if(L.buy.day!==d)L.buy={day:d,n:0};if(L.buy.n>=BUY.max)throw Error('今日採購次數已用完。');if((db.wallet.lmd||0)<BUY.lmd)throw Error('龍門幣不足。');db.wallet.lmd-=BUY.lmd;s.res.food+=BUY.food;L.buy.n++})}
 const ctrlCount=()=>regionControl().list.filter(x=>x.tier>=1).length;
 const holdCount=s=>Object.keys(s.owned).filter(id=>tileOf(id)?.kind==='stronghold').length;
 function lineEntries(s){const L=linkOf(s),day=24*HOUR,entries=[],lines=L.lines||{};const starts={};for(const g of regionControl().list){const owned=Object.entries(s.owned).filter(([id])=>{const t=tileOf(id);return t&&t.kind!=='hq'&&t.region===g.id}).map(([,o])=>o.since||s.createdAt).sort((a,b)=>a-b);if(owned.length>=CONTROL)starts['region:'+g.id]={at:owned[CONTROL-1],items:LINE}}for(const[id,o]of Object.entries(s.owned))if(tileOf(id)?.kind==='stronghold')starts['hold:'+id]={at:o.since||s.createdAt,items:LINE_HOLD};for(const[key,v]of Object.entries(starts)){const start=Math.max(v.at,lines[key]??L.line),elapsed=Math.max(0,now()-start);entries.push({key,items:v.items,days:Math.min(3,Math.floor(elapsed/day)),next:now()-elapsed%day})}return entries}
 function lineDays(s){return Math.max(0,...lineEntries(s).map(x=>x.days))}
 /* ---------- 征拓經濟：糧草與建材只在本模式流通，形成「地 → 資源 → 兵力／建設 → 更高級的地」循環 ---------- */
 const FAC={
  granary:{name:'糧倉',icon:'power',color:'#8fd19e',desc:'糧草與建材儲存上限各 +1500。'},
  farm:{name:'屯田',icon:'manu',color:'#f2c230',desc:'糧草產量 +15%。'},
  workshop:{name:'工坊',icon:'train',color:'#e2b86a',desc:'建材產量 +15%。'},
  barracks:{name:'兵營',icon:'dorm',color:'#6fb6ea',desc:'全體個體兵力上限 +8%。'}
 };
 const BARRACKS=.08,STORE_BASE=3000,STORE_STEP=1500,RECRUIT=.05,TROOP_FLOOR=.5;
 const facLv=(s,k)=>s?.fac?.[k]||0;
 const facMax=s=>(s?.hq||1)*2;
 const facCost=lv=>({build:Math.round(300*Math.pow(1.6,lv)/10)*10,food:Math.round(200*Math.pow(1.6,lv)/10)*10});
 const storeCap=s=>STORE_BASE+STORE_STEP*facLv(s,'granary');
 function yieldOf(t,o){const L=t.level||1;if(t.kind==='hq')return{food:40,build:30};if(t.kind==='stronghold')return{food:80,build:50};if(t.kind==='resource')return{food:2*L,build:12*L*(o?.b==='extractor'?1.6:1)};return{food:8*L,build:3*L}}
 function resRate(s=state()){let food=0,build=0;if(!s)return{food,build};for(const[id,o]of Object.entries(s.owned)){if(raidOn(s,id))continue;const t=tileOf(id);if(!t)continue;const y=yieldOf(t,o);food+=y.food;build+=y.build}return{food:food*(1+.15*facLv(s,'farm')+regionControl().buff.food),build:build*(1+.15*facLv(s,'workshop'))}}
 function productiveMs(s,id,start,end){const r=s.raid;return Math.max(0,end-start-(r&&r.tile===id?Math.max(0,Math.min(end,r.until)-Math.max(start,r.at)):0))}
 function resNow(s=state()){if(!s?.res)return{food:0,build:0};let food=0,build=0;for(const[id,o]of Object.entries(s.owned)){const t=tileOf(id);if(!t)continue;const h=productiveMs(s,id,s.res.at,now())/HOUR,y=yieldOf(t,o);food+=y.food*h;build+=y.build*h}food*=1+.15*facLv(s,'farm')+regionControl().buff.food;build*=1+.15*facLv(s,'workshop');const cap=storeCap(s),grow=(v,x)=>v>=cap?v:Math.min(cap,v+x);return{food:grow(s.res.food,food),build:grow(s.res.build,build)}}
 function settleRes(s){if(!s?.res)return;const v=resNow(s);s.res={food:v.food,build:v.build,at:now()}}
 const affordNow=c=>{const v=resNow();return v.food>=(c.food||0)&&v.build>=(c.build||0)};
 function spend(s,c){if(s.res.food<(c.food||0)||s.res.build<(c.build||0))throw Error('糧草或建材不足。');s.res.food-=c.food||0;s.res.build-=c.build||0}
 const fmtN=v=>Math.floor(v||0).toLocaleString();
 function resCostHtml(c){const v=resNow();return '<ul class="cq-cost">'+(c.build?'<li class="'+(v.build>=c.build?'':'is-short')+'"><img class="cq-rico" src="assets/conquest/res-build.webp" alt=""><span>建材</span><b>'+fmtN(v.build)+' / '+fmtN(c.build)+'</b></li>':'')+(c.food?'<li class="'+(v.food>=c.food?'':'is-short')+'"><img class="cq-rico" src="assets/conquest/res-food.webp" alt=""><span>糧草</span><b>'+fmtN(v.food)+' / '+fmtN(c.food)+'</b></li>':'')+'</ul>'}
 const recruitRate=()=>RECRUIT*(1-.1*depots());
 const troopsOf=(uid,max)=>{const v=state()?.troops?.[uid];return v==null?max:clamp(v,0,max)};
 let lastRecruit=0;
 function recruit(squadId){return act('recruit',s=>{
  const q=s.squads.find(x=>x.id===squadId);if(!q)return false;const live=instanceMap(),rate=recruitRate();let food=s.res.food,added=0;
  for(const uid of q.members){const i=live.get(uid);if(!i)continue;const max=unitStats(i).hp,cur=troopsOf(uid,max),need=max-cur;if(need<=0)continue;const can=Math.min(need,Math.floor(food/rate));if(can<=0)break;const v=cur+can;if(v>=max)delete s.troops[uid];else s.troops[uid]=v;food-=can*rate;added+=can}
  if(!added)throw Error('糧草不足，無法徵兵。');s.res.food=Math.max(0,food);lastRecruit=added;
 })}
 function upgradeFac(k){return act('fac',s=>{const d=FAC[k];if(!d)return false;const lv=facLv(s,k);if(lv>=facMax(s))throw Error('已達目前上限，請先提升收容前哨。');spend(s,facCost(lv));s.fac[k]=lv+1;logLine(s,d.name+'升級至 Lv'+(lv+1))})}
 const MORALE=.2;
 function squadInfo(q){
  const live=instanceMap(),members=q.members.map(uid=>live.get(uid)).filter(Boolean),base=new Map(members.map(i=>[i.uid,unitStats(i).hp]));
  const active=members.filter(i=>troopsOf(i.uid,base.get(i.uid))>0),count=EMPTY_COUNT(),empty=SIZE-active.length;
  for(const i of active)count[traitsOf(i).personality]++;
  const balanced=active.length===5&&Object.values(count).every(Boolean);
  const units=active.map(i=>{const st=unitStats(i,empty),b=base.get(i.uid),r=troopsOf(i.uid,b)/b;const u={uid:i.uid,species:i.species,name:unitName(i),...st,base:b,max:st.hp,hp:Math.max(1,Math.round(st.hp*r)),atk:Math.round(st.atk*(TROOP_FLOOR+(1-TROOP_FLOOR)*r))};if(balanced)u.atk=Math.round(u.atk*(1+FULL_SET));if(q.morale)u.atk=Math.round(u.atk*(1+MORALE));return u});
  let troops=0,maxTroops=0;for(const i of members){const b=base.get(i.uid);maxTroops+=b;troops+=troopsOf(i.uid,b)}
  const sum=k=>units.reduce((a,u)=>a+u[k],0);
  return{members,active,hurt:members.length-active.length,count,balanced,empty,units,hp:sum('hp'),atk:sum('atk'),def:sum('def'),troops,maxTroops,missing:maxTroops-troops,morale:!!q.morale};
 }
 /* 守軍：每格依 seed 固定編成與物種；等級越高越強，地形提高生命與防禦 */
 const ARCH={
  balanced:{name:'均衡守軍',n:0,hp:1,atk:1,def:1,tip:'沒有明顯弱點。'},
  armored:{name:'重甲守軍',n:0,hp:.95,atk:.8,def:1.7,tip:'防禦極高，攻擊力不足的個體只能造成 5% 傷害——狡黠的破綻能無視一半防禦。'},
  swarm:{name:'群集守軍',n:2,hp:.62,atk:.8,def:.6,tip:'數量多但單體脆弱——嗜戰擊倒後會立刻追擊。'},
  brute:{name:'強攻守軍',n:-1,hp:1.35,atk:1.5,def:.8,tip:'攻擊力很高——護群會吸引火力，貪食能邊打邊回復。'}
 };
 /* 戰術：出擊時選一種，改變整場戰鬥的打法 */
 const TACTICS={
  none:{name:'標準',desc:'不使用戰術。'},
  assault:{name:'強攻',desc:'造成傷害 +30%，受到傷害 +30%。',out:1.3,in:1.3},
  guard:{name:'固守',desc:'受到傷害 −30%，造成傷害 −15%。',out:.85,in:.7},
  ambush:{name:'突襲',desc:'第 1 回合造成傷害 ×1.9，之後 −8%。',out:.92,first:1.9/.92},
  snipe:{name:'斬首',desc:'改為優先攻擊攻擊力最高的守軍，不理會站位。',snipe:true}
 };
 /* 守軍詞綴：Lv3 以上約半數地塊帶一個（據點必定有），各有對應的解法 */
 const MODS={
  regen:{name:'再生',color:'#7cf0a8',v:.1,desc:'守軍每回合結束回復 10% 最大生命。',tip:'拖越久越難打，用強攻或突襲速戰速決'},
  first:{name:'先制',color:'#ffb35c',desc:'每回合守軍先行動。',tip:'第一波很痛，固守或讓護群擋在前面'},
  thorns:{name:'荊棘',color:'#d98cff',v:.4,desc:'我方每次攻擊承受造成傷害 40% 的反彈。',tip:'反彈算受到傷害，固守能減輕，強攻會加重；貪食可抵銷'},
  wall:{name:'鐵壁',color:'#9fc3d6',v:.5,desc:'第 1–2 回合守軍受到的傷害 −50%。',tip:'突襲會被擋下，固守撐過前兩回合'},
  rage:{name:'狂暴',color:'#ff6b6b',v:1.6,desc:'守軍生命低於一半時攻擊 +60%。',tip:'殘血最危險，突襲一口氣收掉或固守硬吃'},
  elite:{name:'指揮',color:'#f2c230',hp:1.1,atk:1.2,v:1.45,desc:'後排有一名指揮官；指揮官存活時其他守軍攻擊 +45%。',tip:'斬首會直接鎖定指揮官'}
 };
 const MOD_KEYS=Object.keys(MODS);
 function modOf(t){if(!t||t.kind==='hq'||!(t.level>=3)||TERRAIN[t.terrain].block)return null;const k=hash((state()?.seed||0)+'|mod|'+t.id);if(t.kind!=='stronghold'&&k%100<45)return null;return MOD_KEYS[(k>>>8)%MOD_KEYS.length]}
 function withTactic(units,tac){const T=TACTICS[tac]||TACTICS.none;return units.map(u=>({...u,hp:Math.round(u.hp*(T.hp||1)),atk:Math.round(u.atk*(T.atk||1)),def:Math.round(u.def*(T.def||1))}))}
 /* 地區制霸：同一地區佔領 CONTROL 格 → 全分隊加成（可疊加） */
 const REGION_BUFF=[{k:'atk',v:.05,label:'攻擊 +5%'},{k:'hp',v:.06,label:'生命 +6%'},{k:'def',v:.08,label:'防禦 +8%'},{k:'food',v:.1,label:'糧草產量 +10%'}],CONTROL=5;
 /* 前線網路：佔領格數＋該區建設數決定等級；等級越高，羅德島遠征該地區時獲得的支援越多 */
 const FRONT=[{name:'未立足',en:'—'},{name:'立足',en:'FOOTHOLD'},{name:'前線據點',en:'OUTPOST',pct:.25,b:1},{name:'區域網路',en:'NETWORK',pct:.5,b:3}];
 const FRONT_FX=['','分隊加成・前線補給線','危急時可在「不期而遇」求援 ×1（傷員後送／環境處理）','危急求援 ×2、費用較低；此區有駐紮分隊時可調派掩護'];
 let passCache=null;
 function passCount(){const seed=state()?.seed??0;if(passCache?.seed===seed)return passCache.v;const v={};for(const t of map().values())if(t.kind!=='hq'&&!TERRAIN[t.terrain].block)v[t.region]=(v[t.region]||0)+1;passCache={seed,v};return v}
 function frontNext(x){return x.tier>=3?'已達最高等級':x.tier===2?'區域網路：佔領 '+x.n+'/'+x.need[3]+'、建設 '+x.b+'/'+FRONT[3].b:x.tier===1?'前線據點：佔領 '+x.n+'/'+x.need[2]+'、建設 '+x.b+'/'+FRONT[2].b:'立足：佔領 '+x.n+'/'+CONTROL}
 function frontList(list){return '<ul class="cq-front">'+list.map(x=>'<li class="is-t'+x.tier+'"><div><b>'+esc(x.name)+'</b><i>'+FRONT[x.tier].name+'</i></div><span>'+x.buff.label+(x.tier?'':'（立足後生效）')+'</span>'+(x.tier>=2?'<em>遠征：'+FRONT_FX[x.tier]+'</em>':'')+'<small>'+frontNext(x)+'</small></li>').join('')+'</ul>'}
 let ctrlCache=null;
 function regionControl(){
  const s=state(),key=s?(s.seed+'#'+Object.entries(s.owned).map(([id,o])=>id+(o.b?':'+o.b:'')).join('|')):'';if(ctrlCache?.key===key)return ctrlCache.v;
  const count={},nb={},pass=s?passCount():{};if(s)for(const[id,o]of Object.entries(s.owned)){const t=tileOf(id);if(t&&t.kind!=='hq'){count[t.region]=(count[t.region]||0)+1;if(o.b)nb[t.region]=(nb[t.region]||0)+1}}
  const list=regions().map((g,k)=>{const n=count[g.id]||0,b=nb[g.id]||0,P=pass[g.id]||0,need=FRONT.map(f=>f.pct?Math.max(CONTROL,Math.ceil(P*f.pct)):CONTROL);const tier=n>=need[3]&&b>=FRONT[3].b?3:n>=need[2]&&b>=FRONT[2].b?2:n>=CONTROL?1:0;return{id:g.id,name:g.name,n,b,pass:P,need,tier,buff:REGION_BUFF[(k+3)%REGION_BUFF.length]}}),buff={atk:0,hp:0,def:0,food:0};
  for(const x of list)if(x.tier>=1)buff[x.buff.k]+=x.buff.v;
  ctrlCache={key,v:{list,buff}};return ctrlCache.v;
 }
 function archOf(t){if(t.kind==='stronghold')return'balanced';const k=hash((state()?.seed||0)+'|arch|'+t.id)%10;return k<4?'balanced':k<6?'armored':k<8?'swarm':'brute'}
 const garrisonCache=new Map();
 function garrisonFull(t){
  const gk=(state()?.seed||0)+'|'+t.id;if(garrisonCache.has(gk))return garrisonCache.get(gk);
  const res=garrisonBuild(t);if(res.every(u=>u.species))garrisonCache.set(gk,res);return res;
 }
 function garrisonBuild(t){
  const a=ARCH[archOf(t)],L=t.level,ter=TERRAIN[t.terrain].def||1,n=Math.max(2,(L<=3?3:L<=6?4:L<=9?5:6)+a.n),s=1+.3*Math.pow(Math.max(0,L-1),1.15),pool=speciesPool(t.region,L),seed=state()?.seed||0;
  const g=Array.from({length:n},(_,k)=>{const lead=t.kind==='stronghold'&&k===0,m=lead?1.6:1;return{species:pool[hash(seed+'|g|'+t.id+'|'+k)%pool.length],hp:Math.round(520*s*a.hp*ter*m),atk:Math.round(110*s*a.atk*m),def:Math.round((20+26*(L-1))*a.def*ter),lead}});
  if(modOf(t)==='elite'&&g.length){const c=g[g.length-1];c.hp=Math.round(c.hp*MODS.elite.hp);c.atk=Math.round(c.atk*MODS.elite.atk);c.cmd=true}
  return g;
 }
 /* 受挫後守軍各自保留剩餘生命，每小時回復最大生命的 25% */
 function hpLeft(id,n){const d=state()?.dmg[id];if(!d)return Array(n).fill(1);const h=Math.max(0,now()-d.at)/HOUR*RECOVER,base=Array.isArray(d.hp)?d.hp:Array(n).fill(1-(d.v||0));return Array.from({length:n},(_,k)=>clamp((base[k]??1)+h,0,1))}
 function garrisonNow(t){const g=garrisonFull(t),f=hpLeft(t.id,g.length),intel=t.kind!=='stronghold'&&intelLeft(t.region)>0;const result=g.map((u,k)=>{const mx=intel?Math.round(u.hp*(1-INTEL_HP)):u.hp;return{...u,atk:intel?Math.round(u.atk*(1-INTEL_ATK)):u.atk,max:mx,hp:Math.max(0,Math.round(mx*f[k]))}});return window.FrontierConquestOps288?.adjust(t,result)||result}
 function garrisonRatio(t){const g=garrisonNow(t),max=g.reduce((a,u)=>a+u.max,0);return max?g.reduce((a,u)=>a+u.hp,0)/max:1}
 function damage(id){const t=tileOf(id);return t&&state()?.dmg[id]?1-garrisonRatio(t):0}
 /* 回合制自動戰鬥：我方依序攻擊最前方的守軍，之後守軍反擊。12 回合內未全滅守軍即撤退。 */
 function simulate(units,foes,rnd,opt={}){
  const T=TACTICS[opt.tactic]||TACTICS.none,M=opt.mod||null;
  const A=units.map((u,k)=>({...u,max:u.max??u.hp,side:'a',k})),D=foes.map((u,k)=>({...u,max:u.max??u.hp,side:'d',k})),ev=[],perk={chase:0,taunt:0,pierce:0,drain:0,reflect:0,regen:0};let r=0;
  const front=l=>l.find(u=>u.hp>0);
  const strongest=l=>{let b=null;for(const u of l)if(u.hp>0&&(!b||u.atk>b.atk))b=u;return b};
  const pickFoe=()=>T.snipe?strongest(D):front(D);
  const MP=M?MODS[M]:null,cmdAlive=()=>D.some(u=>u.cmd&&u.hp>0);
  const strike=(u,t,kind)=>{
   const pierce=u.p==='cunning',def=pierce?Math.round(t.def*.5):t.def;
   let atk=u.atk;
   if(u.side==='d'){if(M==='rage'&&u.hp<u.max/2)atk*=MP.v;if(M==='elite'&&!u.cmd&&cmdAlive())atk*=MP.v}
   let d=phys(Math.round(atk*(.8+rnd()*.4)),def);
   if(u.side==='a'){d*=(T.out||1)*(r===0&&T.first?T.first:1);if(M==='wall'&&r<2)d*=1-MP.v}else d*=T.in||1;
   d=Math.min(t.hp,Math.max(1,Math.round(d)));t.hp-=d;
   const e={r,side:u.side,a:u.k,t:t.k,d,hp:t.hp,kill:t.hp<=0};if(kind)e.kind=kind;if(pierce){e.pierce=1;perk.pierce++}
   if(u.side==='a'&&M==='thorns'&&d>0){const x=Math.min(u.hp,Math.round(d*MP.v*(T.in||1)));if(x>0){u.hp-=x;e.reflect=x;perk.reflect+=x}}
   if(u.p==='gluttonous'&&u.hp>0){const h=Math.min(u.max-u.hp,Math.round(d*.35));if(h>0){u.hp+=h;e.heal=h;perk.drain+=h}}
   if(e.reflect||e.heal)e.ahp=u.hp;
   ev.push(e);return t.hp<=0};
  const allyTurn=()=>{for(const u of A){if(u.hp<=0)continue;const t=pickFoe();if(!t)break;if(strike(u,t)&&u.p==='bloodthirsty'&&u.hp>0){const n=pickFoe();if(n){perk.chase++;strike(u,n,'chase')}}}};
  const foeTurn=()=>{for(const e of D){if(e.hp<=0)continue;const f=front(A);if(!f)break;const tank=A.find(u=>u.hp>0&&u.p==='protective'),taunt=!!tank&&tank!==f;if(taunt)perk.taunt++;strike(e,tank||f,taunt?'taunt':null)}};
  const RN=opt.rounds||ROUNDS;
  for(;r<RN;r++){
   if(M==='first'){foeTurn();if(!front(A))break}
   allyTurn();if(!front(D))break;
   if(M!=='first'){foeTurn();if(!front(A))break}
   if(M==='regen')for(const e of D){if(e.hp<=0||e.hp>=e.max)continue;const h=Math.min(e.max-e.hp,Math.round(e.max*MP.v));e.hp+=h;perk.regen+=h;ev.push({r,side:'r',t:e.k,heal:h,hp:e.hp})}
  }
  return{win:!front(D),rounds:Math.min(r+1,RN),events:ev,A:A.map(u=>Math.max(0,u.hp)),D:D.map(u=>Math.max(0,u.hp)),perk};
 }
 function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
 /* 佔領率：以固定種子模擬 40 次（同一隊伍與守軍狀態結果不跳動） */
 function raidOdds(info,t,tac='none'){if(!info.units.length)return 0;const foes=raidFoes(t),units=withTactic(info.units,tac),mod=modOf(t),rnd=mulberry(hash('raid|'+t.id+'|'+tac+'|'+units.map(u=>u.uid+u.atk+u.hp).join()));let w=0;for(let k=0;k<40;k++)if(simulate(units,foes,rnd,{tactic:tac,mod}).win)w++;return w/40}
 function odds(info,t,tac='none'){if(!info.units.length)return 0;const foes=garrisonNow(t),units=withTactic(info.units,tac),mod=modOf(t),rnd=mulberry(hash(t.id+'|'+tac+'|'+units.map(u=>u.uid+u.atk+u.hp).join()+'|'+foes.map(f=>f.hp).join()));let w=0;for(let k=0;k<40;k++)if(simulate(units,foes,rnd,{tactic:tac,mod}).win)w++;return w/40}
 function cost(t){return t.kind==='stronghold'?150:10*t.level}
 function defendCost(t){return 8*t.level}
 function capacity(){const s=state();if(!s)return HQ[0].cap;let c=HQ[s.hq-1].cap;for(const[id,o]of Object.entries(s.owned)){if(o.b==='outpost')c+=2;if(o.b==='fortress')c+=4;if(tileOf(id)?.kind==='stronghold')c+=3}return c}
 const ownedCount=()=>Object.keys(state()?.owned||{}).length;
 let revealCache=null;
 function revealed(){
  const s=state();if(!s)return new Set(['0,0']);const key=Object.keys(s.owned).join('|')+'#'+s.scouted.join('|');
  if(revealCache?.key===key)return revealCache.set;
  const set=new Set(),tiles=map(),centers=[...Object.keys(s.owned).map(id=>[tileOf(id),2]),...s.scouted.map(id=>[tileOf(id),3])].filter(([t])=>t);
  for(const t of tiles.values())if(centers.some(([c,r])=>dist(c,t)<=r))set.add(t.id);
  revealCache={key,set};return set;
 }
 function reach(t){
  const s=state();if(!s||!t||s.owned[t.id]||TERRAIN[t.terrain].block)return null;
  if(neighbors(t).some(n=>s.owned[n.id]))return'adjacent';
  for(const[id,o]of Object.entries(s.owned))if(o.b==='fortress'&&dist(tileOf(id),t)<=2)return'fortress';
  return null;
 }
 const reachAny=t=>reach(t);
 let attackCache=null;
 function attackSet(rev){
  const s=state(),key=Object.entries(s.owned).map(([id,o])=>id+(o.b==='fortress'?'F':'')).join('|')+'#'+rev.size;
  if(attackCache?.key===key)return attackCache.set;
  const set=new Set();for(const t of map().values())if(rev.has(t.id)&&!s.owned[t.id]&&reach(t))set.add(t.id);
  attackCache={key,set};return set;
 }
 /* ---------- 產出 ---------- */
 const matId=(f,tier)=>'mat_'+f+'_t'+tier;
 const matName=id=>window.FrontierInventory?.definitions[id]?.name||id;
 const matIcon=id=>window.FrontierItemIconAssets?.[id]?.iconPath||'assets/item-'+id+'.png';
 function stationBoost(id){const s=state();const q=s?.squads.find(x=>x.station===id);if(!q)return 1;const info=squadInfo(q);return 1+.1*info.members.length+.2*info.count.gluttonous}
 function rateOf(t,o){
  if(t.kind==='hq')return{lmd:20};
  if(t.kind==='resource')return{[matId(t.family,t.tier)]:MAT_RATE[t.tier]*(o?.b==='extractor'?1.6:1)*stationBoost(t.id)};
  return{lmd:3*t.level};
 }
 const RAID_GAP=6*HOUR,RAID_LEN=12*HOUR,DEFEND_COST=10;
 const raidOn=(s,id)=>!!s?.raid&&s.raid.tile===id&&s.raid.until>now()&&!!s.owned[id];
 /* 遭反撲的地塊產出凍結在反撲開始的時刻 */
 function pendingOf(id,endAt){
  const s=state(),o=s?.owned[id],t=tileOf(id);if(!o||!t)return{};
  const end=endAt??now();
  const h=productiveMs(s,id,Math.max(o.c,end-YIELD_CAP*HOUR),end)/HOUR,out={};
  for(const[k,v]of Object.entries(rateOf(t,o)))out[k]=v*h+(o.carry?.[k]||0);
  return out;
 }
 function pendingTotal(){const tot={};for(const id of Object.keys(state()?.owned||{}))for(const[k,v]of Object.entries(pendingOf(id)))tot[k]=(tot[k]||0)+v;return tot}
 function grant(gains,id,n){
  if(!(n>0))return;
  if(id==='lmd'){db.wallet.lmd=(db.wallet.lmd||0)+n}
  else if(id.startsWith('device_')){const c=window.FrontierContainment?.ensure();if(c)c.devices[id.slice(7)]=(c.devices[id.slice(7)]||0)+n}
  else if(id.startsWith('feed_')){db.capture.feed??={};db.capture.feed[id.slice(5)]=(db.capture.feed[id.slice(5)]||0)+n}
  else if(id.startsWith('record_')){db.progress.records??={};db.progress.records[id]=(db.progress.records[id]||0)+n}
  else{db.progress.materials[id]=(db.progress.materials[id]||0)+n}
  const g=gains.find(x=>x.id===id);if(g)g.qty+=n;else gains.push({id,qty:n});
 }
 function gainLabel(id){if(id==='lmd')return'龍門幣';if(id.startsWith('device_'))return window.FrontierContainment?.devices[id.slice(7)]?.name||id;if(id.startsWith('feed_'))return window.FrontierBaseEngine?.feedTypes.find(f=>f.id===id.slice(5))?.name||'飼料';return matName(id)}
 const lmdIcon=()=>'<span class="cq-lmd">'+(window.FrontierCurrencyIcons?.html?.('lmd')||'<img src="assets/currencies/lmd.png" alt="龍門幣">')+'</span>';
 function gainIcon(id){if(id==='lmd')return'';if(id.startsWith('feed_'))return'assets/feed-'+id.slice(5)+'.png';if(id.startsWith('device_'))return'';return matIcon(id)}
 function gainsHtml(gains){return gains.length?'<ul class="cq-gains">'+gains.map(g=>{const icon=gainIcon(g.id);return '<li>'+(g.id==='lmd'?lmdIcon():icon?'<img src="'+icon+'" alt="" loading="lazy">':'<i class="cq-gain-dot"></i>')+'<span>'+(g.id==='lmd'?'':esc(gainLabel(g.id)))+'</span><b>×'+g.qty+'</b></li>'}).join('')+'</ul>':''}
 function costRows(def,t){return def.mats.map(([f,tier,n])=>[matId(f==='$family'?t?.family||'rock':f,tier),n])}
 function canPay(lmd,rows){return(db.wallet.lmd||0)>=lmd&&rows.every(([id,n])=>(db.progress.materials[id]||0)>=n)}
 function pay(lmd,rows){if(!canPay(lmd,rows))throw Error('龍門幣或材料不足。');db.wallet.lmd-=lmd;for(const[id,n]of rows)db.progress.materials[id]-=n}
 function costHtml(lmd,rows){return '<ul class="cq-cost">'+(lmd?'<li class="'+((db.wallet.lmd||0)>=lmd?'':'is-short')+'">'+lmdIcon()+'<span></span><b>'+(db.wallet.lmd||0).toLocaleString()+' / '+lmd.toLocaleString()+'</b></li>':'')+rows.map(([id,n])=>{const have=db.progress.materials[id]||0;return '<li class="'+(have>=n?'':'is-short')+'"><img src="'+matIcon(id)+'" alt="" loading="lazy"><span>'+esc(matName(id))+'</span><b>'+have+' / '+n+'</b></li>'}).join('')+'</ul>'}

 /* ---------- 動作（全部經由 FrontierRuntime.perform 寫入存檔） ---------- */
 let lastBattle=null;
 function act(label,fn){return FrontierRuntime.perform('conquest:'+label,()=>{const s=ensure();settleRes(s);syncRaids(s);const r=fn(s);return r===false?false:true})}
 function attack(tileId,squadId,tac='none'){
  return act('attack',s=>{
   const t=tileOf(tileId),q=s.squads.find(x=>x.id===squadId);if(!t||!q)throw Error('找不到地塊或分隊。');
   if(s.squads.indexOf(q)>=HQ[s.hq-1].squads)throw Error('此分隊尚未解鎖。');
   if(q.station)throw Error('分隊駐紮中，請先撤回。');
   const info=squadInfo(q);if(!info.members.length)throw Error('分隊沒有成員。');
   if(!info.active.length)throw Error('分隊兵力已耗盡，請先徵兵。');
   if(info.active.some(busyOf))throw Error('有成員正在遠征支援。');
   const defend=raidOn(s,t.id),how=defend?'defend':reach(t);if(!how)throw Error('只能攻擊與領地相鄰的地塊。');
   if(!defend&&ownedCount()>=capacity())throw Error('領地已達上限，請升級收容前哨、建設前哨站／堡壘或放棄地塊。');
   const c=defend?defendCost(t):cost(t);if(s.res.food<c)throw Error('糧草不足（需要 '+c+'）。');
   if(!TACTICS[tac])tac='none';const mod=modOf(t),units=withTactic(info.units,tac),foes=defend?raidFoes(t):garrisonNow(t),res=simulate(units,foes,roll,{tactic:tac,mod}),win=res.win;window.FrontierConquestOps288?.consume(s,t,defend,win);
   s.res.food-=c;const morale=!!q.morale;q.morale=false;
   for(const i of info.active)s.vet[i.uid]=(s.vet[i.uid]||0)+(win?3:1);
   const hurt=[];let lost=0;s.troops??={};units.forEach((u,k)=>{const before=Math.round(u.hp/u.max*u.base),v=Math.max(0,Math.round(res.A[k]/u.max*u.base));lost+=Math.max(0,before-v);if(v>=u.base)delete s.troops[u.uid];else s.troops[u.uid]=v;if(v<=0)hurt.push(u.name)});
   const gains=[],opps=[],loot={food:0,build:0},addRes=(fd,bd)=>{s.res.food+=fd;s.res.build+=bd;loot.food+=fd;loot.build+=bd};let bounty=false,remain=0,choice=null,first=false;
   if(win&&defend){
    const o=s.owned[t.id];o.carry=pendingOf(t.id);o.c=now();s.raid=null;s.stats.defends=(s.stats.defends||0)+1;addRes(40*t.level,20*t.level);
    grant(gains,'lmd',300*t.level);grant(gains,matId(FAMILIES[hash(s.seed+'|def|'+t.id+'|'+s.stats.defends)%FAMILIES.length],clamp(Math.ceil(t.level/2),1,5)),2);if(roll()<.3)grant(gains,'feed_green',2);
    logLine(s,q.name+' 擊退反撲：'+KIND[t.kind]+' Lv'+t.level);
   }else if(win){
    const claims=claimHistory(s);first=!Object.hasOwn(claims,t.id);if(first)claims[t.id]={at:now(),kind:t.kind};
    s.owned[t.id]={since:now(),c:now(),carry:{},b:null,lureAt:now()};delete s.dmg[t.id];s.stats.wins++;s.stats.tiles=Math.max(s.stats.tiles||1,ownedCount());
    s.stats.maxLv=Math.max(s.stats.maxLv||0,t.level);if(t.kind==='stronghold')s.stats.strongholds=distinctHolds(s);
    if(s.bounty?.tile===t.id&&!s.bounty.done){bounty=true;s.bounty.done=true;s.stats.bounties=(s.stats.bounties||0)+1;grant(gains,'lmd',500*t.level);grant(gains,matId(FAMILIES[hash(s.bounty.day+t.id)%FAMILIES.length],clamp(Math.ceil(t.level/2),1,5)),3);if(roll()<.35)grant(gains,'device_'+(t.level>=7?'blue':t.level>=4?'green':'white'),1)}
    if(first){grant(gains,'lmd',40*t.level);if(mod)grant(gains,'lmd',20*t.level)}addRes(20*t.level*(t.kind==='stronghold'?5:1),10*t.level*(t.kind==='stronghold'?5:1)*(t.kind==='relic'?3:1));
    if(first&&t.kind==='resource')grant(gains,matId(t.family,t.tier),Math.max(1,Math.round(MAT_RATE[t.tier]*3)));
    if(first&&t.kind==='relic'){
     grant(gains,'lmd',300*t.level);
     const tier=clamp(Math.ceil(t.level/2),1,5),fam=FAMILIES[Math.floor(roll()*FAMILIES.length)];grant(gains,matId(fam,tier),Math.max(1,6-tier));
     if(roll()<.45)grant(gains,'device_'+(t.level>=7?'blue':t.level>=4?'green':'white'),1);else grant(gains,'feed_'+(t.level>=7?'silver':t.level>=4?'blue':'green'),2);
    }
    if(first&&t.kind==='stronghold'){grant(gains,'lmd',5000);grant(gains,'device_gold',1);grant(gains,matId(FAMILIES[Math.floor(roll()*FAMILIES.length)],5),2)}
    if(first&&t.kind==='capture'&&t.species)opps.push(makeOpp(s,t,t.species,0,.03,.015));
    else if(roll()<.04){const pool=speciesPool(t.region,t.level);opps.push(makeOpp(s,t,pool[Math.floor(roll()*pool.length)],0,.01,.005,true))}
    if(!s.choice&&(first&&(t.kind==='relic'||t.kind==='stronghold')||roll()<.25))choice=s.choice=makeChoice(s,t,q);
    logLine(s,q.name+' 佔領 '+t.regionName+' '+KIND[t.kind]+' Lv'+t.level+(bounty?'（懸賞達成）':''));
   }else if(defend){
    s.stats.losses++;logLine(s,q.name+' 迎擊失利：'+KIND[t.kind]+' Lv'+t.level+' 仍遭反撲');
   }else{
    s.dmg[t.id]={hp:res.D.map((h,k)=>+(h/foes[k].max).toFixed(4)),at:now()};s.stats.losses++;
    remain=Math.round(res.D.reduce((a,h)=>a+h,0)/foes.reduce((a,f)=>a+f.max,0)*100);
    logLine(s,q.name+' 攻勢受挫：'+KIND[t.kind]+' Lv'+t.level+'（守軍剩 '+remain+'%）');
   }
   if(!win&&defend)remain=Math.round(res.D.reduce((a,h)=>a+h,0)/foes.reduce((a,f)=>a+f.max,0)*100);
   const perks=[];
   if(morale)perks.push('士氣高昂：攻擊 +'+Math.round(MORALE*100)+'%');
   if(res.perk.chase)perks.push('嗜戰追擊 ×'+res.perk.chase);
   if(res.perk.taunt)perks.push('護群嘲諷：承受 '+res.perk.taunt+' 次攻擊');
   if(res.perk.pierce)perks.push('狡黠破綻 ×'+res.perk.pierce);
   if(info.count.proud&&info.empty)perks.push('孤傲獨行：攻擊與生命 +'+Math.round(SOLO*100*info.empty)+'%');
   if(res.perk.drain)perks.push('貪食吞噬：回復 '+res.perk.drain.toLocaleString()+' 生命');
   if(info.balanced)perks.push('五性俱全：攻擊 +10%');
   if(res.perk.reflect)perks.push('荊棘反彈：承受 '+res.perk.reflect.toLocaleString()+' 傷害');
   if(res.perk.regen)perks.push('守軍再生：回復 '+res.perk.regen.toLocaleString()+' 生命');
   if(tac!=='none')perks.unshift('戰術「'+TACTICS[tac].name+'」');
   lastBattle={tile:t.id,squad:q.id,win,how,first,gains,opps:opps.map(o=>o.id),cost:c,remain,perks,bounty,allies:units,foes,res,tactic:tac,mod,hurt,choice:!!choice,defend,lost,loot,recruitCost:Math.ceil(lost*recruitRate())};
  });
 }
 /* 反撲部隊：該地原守軍（滿編）＋ 1 名額外兵力 */
 function raidFoes(t){const g=garrisonFull(t).map(u=>({...u,max:u.hp}));const x=g[0];return x?[...g,{...x,cmd:false,lead:false}]:g}
 /* ---------- 戰地補給：勝利後三選一 ---------- */
 const CHOICES={
  stamina:{name:'徵集糧草',desc:'糧草 +{food}'},
  heal:{name:'補充兵員',desc:'本分隊兵力立即補滿'},
  build:{name:'收繳建材',desc:'建材 +{build}'},
  lmd:{name:'戰利物資',desc:'龍門幣 ×{lmd}'},
  mats:{name:'物資箱',desc:'{mat} ×3'},
  scout:{name:'前哨偵察',desc:'揭露此地周圍 3 格'},
  morale:{name:'乘勝追擊',desc:'本分隊下一場戰鬥攻擊 +20%'}
 };
 function makeChoice(s,t,q){
  const keys=Object.keys(CHOICES).filter(k=>k!=='heal'||Object.keys(s.troops||{}).length),pick=[];let h=hash(s.seed+'|ch|'+t.id+'|'+now());
  while(pick.length<3&&keys.length){const k=keys.splice(h%keys.length,1)[0];pick.push(k);h=hash(h+'|'+k)}
  return{tile:t.id,squad:q.id,level:t.level,fam:FAMILIES[h%FAMILIES.length],opts:pick,at:now()};
 }
 function choiceText(c,k){const d=CHOICES[k];return d.desc.replace('{food}',(60*c.level).toLocaleString()).replace('{build}',(40*c.level).toLocaleString()).replace('{lmd}',(150*c.level).toLocaleString()).replace('{mat}',matName(matId(c.fam,clamp(Math.ceil(c.level/2),1,5))))}
 let lastChoice=null;
 function choose(k){return act('choose',s=>{
  const c=s.choice;if(!c||!c.opts.includes(k))throw Error('沒有待選的補給。');const gains=[],q=s.squads.find(x=>x.id===c.squad);
  if(k==='stamina')s.res.food+=60*c.level;
  if(k==='build')s.res.build+=40*c.level;
  if(k==='heal'&&q)for(const uid of q.members)delete s.troops?.[uid];
  if(k==='lmd')grant(gains,'lmd',150*c.level);
  if(k==='mats')grant(gains,matId(c.fam,clamp(Math.ceil(c.level/2),1,5)),3);
  if(k==='scout'&&!s.scouted.includes(c.tile)){s.scouted.push(c.tile);if(s.scouted.length>30)s.scouted.shift()}
  if(k==='morale'&&q)q.morale=true;
  s.choice=null;lastChoice={k,gains};logLine(s,'戰地補給：'+CHOICES[k].name);
 })}
 

 function makeOpp(s,t,species,curious,shiny,color,wander){
  const r=roll(),variant=r<shiny?'shiny':r<shiny+color?'color':null;
  const o={id:'opp:'+now().toString(36)+':'+Math.floor(roll()*1e6).toString(36),tile:t.id,species,variant,curious,tries:0,at:now(),wander:!!wander,region:t.region};
  s.opps.push(o);if(s.opps.length>OPP_MAX)s.opps.shift();return o;
 }
 function captureChance(o,key){
  const u=FrontierCapture.units[o.species];if(!u||u.boss)return 0;
  const tier=DEVICE_TIER[key];if(o.variant&&tier<(window.FrontierVariants?.MIN_TIER||4))return 0;
  let p=DEVICE_CHANCE[key]-((u.rarity||1)>=3?.12:0)+.05*(o.curious||0);
  if(o.variant&&key!=='gold')p-=window.FrontierVariants?.PENALTY?.[o.variant]||0;
  return clamp(p,.05,.95);
 }
 let lastCapture=null;
 function tryCapture(oppId,key){
  return act('capture',s=>{
   const o=s.opps.find(x=>x.id===oppId);if(!o)throw Error('捕獲機會已消失。');
   const c=FrontierContainment.ensure();if(!(c.devices[key]>0))throw Error('沒有這種收容裝置。');
   const p=captureChance(o,key);if(p<=0)throw Error('閃光／色違個體只接受藍階以上收容裝置。');
   c.devices[key]--;o.tries++;
   const ok=roll()<p;
   if(ok){
    const caught=FrontierContainment.instance(o.species);caught.origin={region:o.region||'legacy',run:0,node:'conquest:'+o.tile};if(o.variant)caught.variant=o.variant;caught.unread143=true;
    c.instances.push(caught);const research=c.research[o.species]??={count:0,potential:0,firstAt:caught.capturedAt};research.count++;research.potential=Math.min(6,research.count);
    s.opps=s.opps.filter(x=>x!==o);s.stats.captures++;logLine(s,'收容成功：'+FrontierCapture.units[o.species].name+(o.variant?'（'+FrontierVariants.label(o.variant)+'）':''));
    lastCapture={ok:true,uid:caught.uid,species:o.species,variant:o.variant};
   }else{
    const fled=o.tries>=2;if(fled)s.opps=s.opps.filter(x=>x!==o);
    lastCapture={ok:false,fled,species:o.species};
   }
  });
 }
 function releaseOpp(oppId){return act('release',s=>{s.opps=s.opps.filter(x=>x.id!==oppId)})}
 let lastCollect=null;
 function collectAll(){
  return act('collect',s=>{
   const gains=[];
   for(const[id,o]of Object.entries(s.owned)){
    const p=pendingOf(id);o.carry={};
    for(const[k,v]of Object.entries(p)){const n=Math.floor(v);if(n>0)grant(gains,k,n);const rest=v-n;if(rest>.001)o.carry[k]=+rest.toFixed(4)}
    o.c=now();
    if(o.b==='lure'){const t=tileOf(id);const n=Math.min(2,Math.floor((now()-(o.lureAt||now()))/(8*HOUR)));const have=s.opps.filter(x=>x.tile===id&&!x.wander).length;for(let k=0;k<Math.min(n,2-have);k++)s.opps.push({id:'opp:'+now().toString(36)+':'+k+':'+Math.floor(roll()*1e6).toString(36),tile:id,species:t.species,variant:null,curious:0,tries:0,at:now(),region:t.region});if(n>0)o.lureAt=(o.lureAt||now())+n*8*HOUR;if(now()-o.lureAt>16*HOUR)o.lureAt=now()-16*HOUR;while(s.opps.length>OPP_MAX)s.opps.shift()}
   }
   {const L=linkOf(s);L.lines??={};for(const e of lineEntries(s))if(e.days>0){for(const[id,n]of e.items)grant(gains,id,n*e.days);L.lines[e.key]=e.next}}
   lastCollect=gains;
   if(gains.length)logLine(s,'收取領地產出');
  });
 }
 function settleTribute(id){const o=state()?.owned[id];if(o){o.carry=pendingOf(id);o.c=now()}}
 function build(tileId,type){
  return act('build',s=>{
   const t=tileOf(tileId),o=s.owned[tileId],d=BUILD[type];if(!t||!o||!d)throw Error('無法在此建設。');
   if(o.b)throw Error('此地塊已有建築。');if(!d.where(t))throw Error('此地塊不能建設'+d.name+'。');
   if(d.hq&&s.hq<d.hq)throw Error('需要收容前哨 Lv'+d.hq+'。');
   if(d.max&&Object.values(s.owned).filter(x=>x.b===type).length>=d.max)throw Error(d.name+'已達上限。');
   spend(s,d.cost);settleTribute(tileId);o.b=type;if(type==='lure')o.lureAt=now();logLine(s,'建設 '+d.name);
  });
 }
 function demolish(tileId){return act('demolish',s=>{const o=s.owned[tileId];if(!o?.b)return false;if(capacityAfter(s,tileId)<ownedCount())throw Error('拆除後領地會超過上限，請先放棄其他地塊。');settleTribute(tileId);o.b=null})}
 function capacityAfter(s,tileId){const b=s.owned[tileId].b;return capacity()-(b==='outpost'?2:b==='fortress'?4:0)}
 function abandon(tileId){return act('abandon',s=>{const t=tileOf(tileId);if(!s.owned[tileId]||t.kind==='hq')throw Error('收容前哨不可放棄。');delete s.owned[tileId];for(const q of s.squads)if(q.station===tileId)q.station=null;logLine(s,'放棄 '+KIND[t.kind]+' Lv'+t.level)})}
 function upgradeHq(){return act('hq',s=>{const next=HQ[s.hq];if(!next)throw Error('已達最高等級。');spend(s,next.cost);s.hq++;logLine(s,'收容前哨升級至 Lv'+s.hq)})}
 function setMember(squadId,slot,uid){
  return act('squad',s=>{
   const q=s.squads.find(x=>x.id===squadId);if(!q)return false;
   for(const x of s.squads){settle(x);if(x.station)settleTribute(x.station)}
   if(uid){for(const x of s.squads)x.members=x.members.filter(m=>m!==uid);const i=instanceMap().get(uid);if(!i)throw Error('找不到此個體。');if(busyOf(i))throw Error('此個體正在遠征支援。');if(slot>=q.members.length)q.members.push(uid);else q.members[slot]=uid;q.members=q.members.slice(0,SIZE)}
   else q.members.splice(slot,1);
  });
 }
 function autoFill(squadId){
  return act('squad-auto',s=>{
   const q=s.squads.find(x=>x.id===squadId);if(!q)return false;
   settle(q);if(q.station)settleTribute(q.station);
   const used=new Set(s.squads.flatMap(x=>x.members)),pool=instances().filter(i=>!used.has(i.uid)&&!busyOf(i));
   const have=new Set(q.members.map(uid=>traitsOf(instanceMap().get(uid)).personality));
   const pw=new Map(pool.map(i=>[i.uid,unitPower(i)]));pool.sort((a,b)=>pw.get(b.uid)-pw.get(a.uid));
   while(q.members.length<SIZE&&pool.length){let k=pool.findIndex(i=>!have.has(traitsOf(i).personality));if(k<0)k=0;const i=pool.splice(k,1)[0];have.add(traitsOf(i).personality);q.members.push(i.uid)}
  });
 }
 function moveMember(squadId,slot,dir){return act('squad-move',s=>{const q=s.squads.find(x=>x.id===squadId),j=slot+dir;if(!q||!(slot>=0)||j<0||j>=q.members.length||slot>=q.members.length)return false;[q.members[slot],q.members[j]]=[q.members[j],q.members[slot]]})}
 function station(squadId,tileId){
  return act('station',s=>{
   const q=s.squads.find(x=>x.id===squadId);if(!q)return false;
   if(!tileId){const old=q.station&&s.owned[q.station];if(old){old.carry=pendingOf(q.station);old.c=now()}q.station=null;return}
   const t=tileOf(tileId);if(!s.owned[tileId]||t.kind!=='resource')throw Error('只能駐紮在已佔領的資源點。');
   if(!q.members.length)throw Error('分隊沒有成員。');
   for(const id of new Set([q.station,tileId].filter(Boolean)))settleTribute(id);
   for(const x of s.squads)if(x.station===tileId)x.station=null;
   q.station=tileId;
  });
 }

 /* ---------- 征拓任務（一次性里程碑） ---------- */
 const regionCount=s=>new Set(Object.keys(s.owned).map(id=>tileOf(id)?.region).filter(Boolean)).size;
 const buildCount=s=>Object.values(s.owned).filter(o=>o.b).length;
 const GOALS=[
  {id:'tiles10',name:'立足荒域',desc:'領地達到 10 格',need:10,val:s=>ownedCount(),reward:[['lmd',3000],['device_green',1]]},
  {id:'wins20',name:'初露鋒芒',desc:'累計佔領 20 次',need:20,val:s=>s.stats.wins,reward:[['lmd',5000],['mat_rock_t3',3]]},
  {id:'lv5',name:'深入腹地',desc:'佔領 Lv5 以上的地塊',need:5,val:s=>s.stats.maxLv||0,reward:[['feed_blue',3],['device_green',1]]},
  {id:'capture3',name:'荒野收容',desc:'在征拓中收容 3 個個體',need:3,val:s=>s.stats.captures,reward:[['device_blue',1]]},
  {id:'build3',name:'築壘',desc:'領地上同時有 3 座設施',need:3,val:buildCount,reward:[['lmd',4000],['mat_iron_t3',3]]},
  {id:'hq3',name:'前哨擴編',desc:'收容前哨達到 Lv3',need:3,val:s=>s.hq,reward:[['lmd',8000],['mat_device_t3',4]]},
  {id:'tiles25',name:'開疆',desc:'領地達到 25 格',need:25,val:s=>ownedCount(),reward:[['lmd',8000],['device_blue',1]]},
  {id:'region5',name:'跨越邊界',desc:'領地橫跨 5 個地區',need:5,val:regionCount,reward:[['lmd',10000],['feed_silver',2]]},
  {id:'bounty5',name:'懸賞獵手',desc:'完成 5 次每日懸賞',need:5,val:s=>s.stats.bounties||0,reward:[['device_silver',1]]},
  {id:'lv9',name:'荒域盡頭',desc:'佔領 Lv9 地塊',need:9,val:s=>s.stats.maxLv||0,reward:[['device_silver',1],['mat_ketone_t5',2]]},
  {id:'stronghold1',name:'攻陷據點',desc:'攻下 1 座敵方據點',need:1,val:distinctHolds,reward:[['lmd',20000],['device_gold',1]]},
  {id:'capture15',name:'收容名錄',desc:'在征拓中收容 15 個個體',need:15,val:s=>s.stats.captures,reward:[['device_silver',2]]},
  {id:'wins100',name:'百戰',desc:'累計佔領 100 次',need:100,val:s=>s.stats.wins,reward:[['lmd',30000],['mat_gel_t5',2]]},
  {id:'tiles45',name:'荒域霸主',desc:'領地達到 45 格',need:45,val:s=>ownedCount(),reward:[['lmd',40000],['device_gold',1]]},
  {id:'region13',name:'遍歷十三區',desc:'領地橫跨全部 13 個地區',need:13,val:regionCount,reward:[['lmd',50000],['device_gold',1]]},
  {id:'stronghold6',name:'六角歸一',desc:'攻下全部 6 座敵方據點',need:6,val:s=>s.stats.strongholds||0,reward:[['lmd',100000],['device_gold',3]]}
 ];
 const goalDone=(s,g)=>Math.min(g.need,g.val(s))>=g.need;
 const claimable=s=>s?GOALS.filter(g=>!s.goals?.[g.id]&&goalDone(s,g)).length:0;
 let lastClaim=null;
 function claimGoal(id){
  return act('goal',s=>{const g=GOALS.find(x=>x.id===id);if(!g)return false;s.goals??={};if(s.goals[id])throw Error('已領取。');if(!goalDone(s,g))throw Error('尚未達成。');
   const gains=[];for(const[k,n]of g.reward)grant(gains,k,n);s.goals[id]=now();logLine(s,'完成征拓任務：'+g.name);lastClaim=gains});
 }

 /* ---------- 每日懸賞：每天在可出擊的地塊中指定一格，攻下時額外獎勵 ---------- */
 const dayKey=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
 function pickBounty(s){
  const rev=revealed(),own=Object.keys(s.owned).length,top=Math.max(1,...Object.keys(s.owned).map(id=>tileOf(id)?.level||0));
  const list=[...map().values()].filter(t=>rev.has(t.id)&&!s.owned[t.id]&&!TERRAIN[t.terrain].block&&t.kind!=='stronghold'&&reach(t,null)&&t.level<=top+1).sort((a,b)=>b.level-a.level||(a.id<b.id?-1:1));
  if(!list.length)return null;const best=list.filter(t=>t.level>=list[0].level-1);return best[hash(s.seed+'|'+dayKey()+'|'+own)%best.length].id;
 }
 /* 反撲：至少 6 格領地後，每 6 小時有一格邊境地塊遭到反撲（持續 12 小時，不會失去地塊） */
 function borderTiles(s){return Object.keys(s.owned).map(tileOf).filter(t=>t&&t.kind!=='hq'&&neighbors(t).some(n=>!s.owned[n.id]&&!TERRAIN[n.terrain].block))}
 function raidStale(s){if(!s)return false;if(s.raid&&!(s.raid.until>now()&&s.owned[s.raid.tile]))return true;return!s.raid&&ownedCount()>=6&&now()-(s.raidAt||s.createdAt||0)>=RAID_GAP&&borderTiles(s).length>0}
 function refreshRaid(){return act('raid',s=>{
  if(!raidStale(s))return false;
  if(s.raid){const o=s.owned[s.raid.tile];if(o){o.carry=pendingOf(s.raid.tile);o.c=now();logLine(s,'反撲結束：'+KIND[tileOf(s.raid.tile).kind]+' Lv'+tileOf(s.raid.tile).level+' 期間產出流失')}s.raid=null;s.raidAt=now();return}
  const list=borderTiles(s).sort((a,b)=>b.level-a.level||(a.id<b.id?-1:1)),top=list.filter(x=>x.level>=list[0].level-2),tt=top[hash(s.seed+'|raid|'+Math.floor(now()/RAID_GAP))%top.length];
  const o=s.owned[tt.id];o.carry=pendingOf(tt.id);o.c=now();
  s.raid={tile:tt.id,at:now(),until:now()+RAID_LEN};s.raidAt=now();logLine(s,'敵勢反撲：'+tt.regionName+' '+KIND[tt.kind]+' Lv'+tt.level+'遭到襲擊');
 })}
 function bountyStale(s){return!!s&&(s.bounty?.day!==dayKey()||(!s.bounty.done&&s.bounty.tile&&s.owned[s.bounty.tile]))}
 function refreshBounty(){return act('bounty',s=>{if(!bountyStale(s))return false;s.bounty={day:dayKey(),tile:pickBounty(s),done:false}})}

 /* ---------- 介面 ---------- */
 let root=null,canvas=null,cam={x:0,y:0,z:1},sel=null,dirty=true,raf=0,ui={panel:null,squad:0,filter:'all',sort:'total',speed:(()=>{try{return+localStorage.getItem('cq-speed')===2?2:1}catch{return 1}})()},pointers=new Map(),gesture=null,ticker=0;
 const imgs=new Map();
 function img(src){let im=imgs.get(src);if(!im){im=new Image();im.onload=()=>{dirty=true;schedule()};im.src=src;imgs.set(src,im)}return im.complete&&im.naturalWidth?im:null}
 const icon={
  back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  squad:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M2 20c0-3 3-6 6-6s6 3 6 6M12 20c0-3 2-6 4-6 3 0 6 3 6 6"/></svg>',
  collect:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 8l8-5 8 5v8l-8 5-8-5z"/><path d="M12 9v7m-3-3 3 3 3-3"/></svg>',
  hq:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 21V9l8-5 8 5v12M9 21v-6h6v6"/></svg>',
  capture:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M4 12h5m6 0h5"/><circle cx="12" cy="12" r="3"/></svg>',
  info:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
  log:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 3h9l4 4v14H6z"/><path d="M9 11h7M9 15h7"/></svg>',
  goal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 21V4M6 4h11l-2.5 4L17 12H6"/></svg>',
  locate:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg>',
  link:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 9a8 8 0 0 1 14.3-3.5M20 15a8 8 0 0 1-14.3 3.5"/><path d="M18.8 2.5v3.6h-3.6M5.2 21.5v-3.6h3.6"/><circle cx="12" cy="12" r="2.2"/></svg>',
  map:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M7 3.5l4 2.3v4.6L7 12.7 3 10.4V5.8zM17 3.5l4 2.3v4.6l-4 2.3-4-2.3V5.8zM12 12.2l4 2.3v4.6l-4 2.3-4-2.3v-4.6z"/></svg>'
 };
 function view(){
  return '<section class="cq" aria-label="荒域征拓"><div class="cq-stage"><canvas class="cq-map" aria-label="荒域地圖：點選地塊查看"></canvas></div>'
  +'<div class="cq-head"><button class="cq-icon-btn" data-cq-back aria-label="返回主頁">'+icon.back+'</button><div class="cq-title"><small data-cq-res>DOMAIN CONQUEST</small><b>荒域征拓</b></div><div class="cq-stat" data-cq-stat></div></div>'
  +'<div class="cq-float"><button class="cq-chip is-raid" data-cq-raid hidden>反撲！</button><button class="cq-chip is-choice" data-cq-panel="choice" hidden>補給待選</button><button class="cq-chip" data-cq-bounty hidden></button><button class="cq-icon-btn" data-cq-panel="help" aria-label="作戰說明">'+icon.info+'</button><button class="cq-icon-btn cq-locate" data-cq-locate aria-label="回到收容前哨">'+icon.locate+'</button></div>'
  +'<div class="cq-sheet" data-cq-sheet hidden></div>'
  +'<nav class="cq-bar" aria-label="征拓指令"><button data-cq-panel="squads">'+icon.squad+'<span>分隊</span></button><button data-cq-collect>'+icon.collect+'<span>收取</span><i data-cq-badge="collect" hidden></i></button><button data-cq-panel="hq">'+icon.hq+'<span>內政</span></button><button data-cq-panel="opps">'+icon.capture+'<span>捕獲</span><i data-cq-badge="opps" hidden></i></button><button data-cq-panel="goals">'+icon.goal+'<span>任務</span><i data-cq-badge="goals" hidden></i></button><button data-cq-panel="link">'+icon.link+'<span>羅德島</span><i data-cq-badge="link" hidden></i></button></nav>'
  +'<div class="cq-overlay" data-cq-overlay hidden></div></section>';
 }
 function ensureCss(){if(document.querySelector('link[data-cq-css]'))return;const l=document.createElement('link');l.rel='stylesheet';l.href='frontier-conquest.css?v='+CSS_V;l.dataset.cqCss='';document.head.append(l)}
 const CSS_V='codex294compact';
 function mount(){
  root=document.querySelector('.cq');if(!root)return;
  const navTop=document.querySelector('#nav')?.getBoundingClientRect().top;if(navTop>0&&navTop<innerHeight)root.style.bottom=(innerHeight-navTop)+'px';
  canvas=root.querySelector('.cq-map');
  const h=tileOf(sel||'0,0')||tileOf('0,0');const p=px(h);cam={x:p.x,y:p.y,z:cam.z||1};
  bindCanvas();refreshHud();dirty=true;schedule();
  clearInterval(ticker);ticker=setInterval(()=>{if(!root?.isConnected){clearInterval(ticker);return}refreshHud();if(sel)sheet();if(ui.panel==='squads'||ui.panel==='hq'||ui.panel==='link')panel(ui.panel,true)},30000);
 }
 const px=t=>({x:HEX*SQ3*(t.q+t.r/2),y:HEX*1.5*t.r});
 function fromPx(x,y){const q=(SQ3/3*x-y/3)/HEX,r=(2/3*y)/HEX;let rx=Math.round(q),rz=Math.round(r),ry=Math.round(-q-r);const dx=Math.abs(rx-q),dz=Math.abs(rz-r),dy=Math.abs(ry+q+r);if(dx>dy&&dx>dz)rx=-ry-rz;else if(dz>dy)rz=-rx-ry;return idOf(rx,rz)}
 function schedule(){if(!raf&&root?.isConnected)raf=requestAnimationFrame(()=>{raf=0;if(dirty){dirty=false;draw()}})}
 function hexPath(c,x,y,s){c.beginPath();for(let k=0;k<6;k++){const a=Math.PI/180*(60*k-30);const X=x+s*Math.cos(a),Y=y+s*Math.sin(a);k?c.lineTo(X,Y):c.moveTo(X,Y)}c.closePath()}
 function draw(){
  if(!canvas?.isConnected)return;const s=state();if(!s)return;
  const dpr=Math.min(2,devicePixelRatio||1),W=canvas.clientWidth,H=canvas.clientHeight;if(!W||!H)return;
  if(canvas.width!==Math.round(W*dpr)||canvas.height!==Math.round(H*dpr)){canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr)}
  const c=canvas.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle='#0f0f0f';c.fillRect(0,0,W,H);
  const z=cam.z,ox=W/2-cam.x*z,oy=H/2-cam.y*z,rev=revealed(),size=HEX*z,attackable=attackSet(rev);c.strokeStyle='rgba(255,255,255,.035)';c.lineWidth=1;c.beginPath();for(let x=(ox%40+40)%40;x<W;x+=40){c.moveTo(x,0);c.lineTo(x,H)}for(let y=(oy%40+40)%40;y<H;y+=40){c.moveTo(0,y);c.lineTo(W,y)}c.stroke();
  c.save();c.translate(ox,oy);c.scale(z,z);
  /* 背景網格氛圍 */
  for(const t of map().values()){
   const p=px(t),sx=ox+p.x*z,sy=oy+p.y*z;if(sx<-size*2||sx>W+size*2||sy<-size*2||sy>H+size*2)continue;
   const seen=rev.has(t.id),own=!!s.owned[t.id],ter=TERRAIN[t.terrain];
   hexPath(c,p.x,p.y,HEX-1.2);
   c.fillStyle=seen?ter.color:'#181818';c.fill();
   if(!seen){c.fillStyle='rgba(255,255,255,.03)';c.fill()}
   if(seen&&t.terrain==='mountain'){c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.moveTo(p.x-14,p.y+9);c.lineTo(p.x-4,p.y-9);c.lineTo(p.x+3,p.y+1);c.lineTo(p.x+8,p.y-5);c.lineTo(p.x+15,p.y+9);c.closePath();c.fill()}
   if(own){hexPath(c,p.x,p.y,HEX-1.2);c.fillStyle='rgba(0,152,220,.26)';c.fill();c.strokeStyle='#0098dc';c.lineWidth=2;hexPath(c,p.x,p.y,HEX-3);c.stroke()}
   else if(attackable.has(t.id)){c.save();c.setLineDash([5,4]);c.strokeStyle='rgba(255,210,0,.85)';c.lineWidth=1.6;hexPath(c,p.x,p.y,HEX-3);c.stroke();c.restore()}
   if(seen)glyph(c,t,p,s,z);
   else if(z>.55){c.fillStyle='rgba(255,255,255,.18)';c.font='700 13px FrontierBender284,Bender,system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('?',p.x,p.y)}
   const dmg=!own&&seen?damage(t.id):0;if(dmg>0){c.strokeStyle='#ef6a6a';c.lineWidth=3;c.beginPath();c.arc(p.x,p.y,HEX*.62,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-dmg));c.stroke()}
   if(seen&&!own&&s.bounty?.tile===t.id&&!s.bounty.done){c.save();c.shadowColor='#f2c230';c.shadowBlur=12;c.strokeStyle='#f2c230';c.lineWidth=2.5;hexPath(c,p.x,p.y,HEX-2);c.stroke();c.restore();c.fillStyle='#f2c230';c.beginPath();c.arc(p.x+15,p.y-15,7,0,7);c.fill();c.fillStyle='#14181c';c.font='700 9px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('懸',p.x+15,p.y-14.5)}
   if(own&&raidOn(s,t.id)){c.save();c.strokeStyle='#ff5a52';c.lineWidth=3;c.setLineDash([4,3]);hexPath(c,p.x,p.y,HEX-2.5);c.stroke();c.restore();c.fillStyle='#ff5a52';c.beginPath();c.arc(p.x+15,p.y-15,7,0,7);c.fill();c.fillStyle='#fff';c.font='800 10px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('!',p.x+15,p.y-14.5)}
   if(sel===t.id){c.strokeStyle='#fff';c.lineWidth=3;hexPath(c,p.x,p.y,HEX-1.5);c.stroke()}
  }
  /* 地區分界線 */
  c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=1.6;c.beginPath();
  for(const t of map().values()){if(!rev.has(t.id))continue;const p=px(t),sx=ox+p.x*z,sy=oy+p.y*z;if(sx<-size*2||sx>W+size*2||sy<-size*2||sy>H+size*2)continue;const[q,r]=t.id.split(',').map(Number);
   for(const[dq,dr]of DIRS){const n=tileOf((q+dq)+','+(r+dr));if(!n||n.region===t.region||!rev.has(n.id)||n.id<t.id)continue;const pn=px(n),mx=(p.x+pn.x)/2,my=(p.y+pn.y)/2,dx=pn.x-p.x,dy=pn.y-p.y,L=Math.hypot(dx,dy)||1,hx=-dy/L*HEX/2,hy=dx/L*HEX/2;c.moveTo(mx-hx,my-hy);c.lineTo(mx+hx,my+hy)}}
  c.stroke();
  /* 地名就近避開可見地塊與其他地名，保留等級、地標和旗標的可讀性。 */
  {const cen=regionCenters(),shown=new Set(),busy=[];for(const id of rev){const tt=tileOf(id);if(!tt)continue;shown.add(tt.region);const p=px(tt);if(Math.abs(ox+p.x*z-W/2)<W/2+size&&Math.abs(oy+p.y*z-H/2)<H/2+size)busy.push({x:p.x,y:p.y,w:HEX*.87,h:HEX})}const lv=new Map(regionControl().list.map(x=>[x.id,x.tier]));
   c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
   for(const g of cen){if(!shown.has(g.id))continue;{const ly=oy+g.y*z;if(ly<130||ly>H-70)continue}const fs=Math.max(11,Math.min(26,13/z)),tier=lv.get(g.id)||0;c.font='700 '+fs+'px system-ui,sans-serif';
    const w=Math.max(c.measureText(g.name).width/2,tier?fs*3:0)+5/z,h=fs*(tier?1.22:.72),sx=ox+g.x*z;
    if(sx-w*z<3||sx+w*z>W-3)continue;
    let cy;
    for(const off of [0,-.75,.75,-1.5,1.5,-2.25,2.25,-3,3]){
     const yy=g.y+HEX*off,sy=oy+yy*z;
     if(sy-h*z<122||sy+h*z>H-64||busy.some(b=>Math.abs(g.x-b.x)<w+b.w&&Math.abs(yy-b.y)<h+b.h))continue;
     cy=yy;break
    }
    if(cy===undefined)continue;busy.push({x:g.x,y:cy,w,h});
    const y=cy-(tier?fs*.47:0);c.fillStyle='rgba(12,18,23,.94)';c.fillRect(g.x-w,cy-h,2*w,2*h);c.lineWidth=3/z;c.strokeStyle='rgba(0,0,0,.75)';c.fillStyle='rgba(255,255,255,'+(tier?'1':'.86')+')';c.strokeText(g.name,g.x,y);c.fillText(g.name,g.x,y);
    if(tier){c.font='700 '+fs*.72+'px FrontierBender284,Bender,system-ui,sans-serif';c.fillStyle=tier>=3?'#ffd000':tier>=2?'#0098dc':'rgba(255,255,255,.6)';const tx=FRONT[tier].en;c.strokeText(tx,g.x,y+fs*.95);c.fillText(tx,g.x,y+fs*.95)}}}
  /* 駐紮分隊旗標 */
  for(const q of s.squads){if(!q.station)continue;const t=tileOf(q.station);if(!t)continue;const p=px(t);c.fillStyle='#0098dc';c.beginPath();c.moveTo(p.x+9,p.y-20);c.lineTo(p.x+9,p.y-8);c.stroke();c.fillRect(p.x+9,p.y-21,9,6)}
  c.restore();
 }
 let cenCache=null;
 function regionCenters(){const seed=state()?.seed??0;if(cenCache?.seed===seed)return cenCache.v;const acc={};for(const t of map().values()){if(t.kind==='hq')continue;const p=px(t),a=acc[t.region]??={x:0,y:0,n:0};a.x+=p.x;a.y+=p.y;a.n++}
  const v=regions().map((g,k)=>{const a=acc[g.id];if(!a)return null;let x=a.x/a.n,y=a.y/a.n;if(!k)y-=HEX*2.6;return{id:g.id,name:g.name,x,y}}).filter(Boolean);cenCache={seed,v};return v}
 function glyph(c,t,p,s,z){
  if(window.FrontierConquestOps288?.marked(t)){c.save();hexPath(c,p.x,p.y,HEX*.87);c.strokeStyle='#ffd000';c.lineWidth=1.7/z;c.stroke();c.restore()}
  const own=s.owned[t.id];c.textAlign='center';c.textBaseline='middle';
  if(t.kind==='hq'){const im=img('assets/rhodes-logo.png');if(im)c.drawImage(im,p.x-15,p.y-15,30,30);c.fillStyle='#fff';c.font='700 8px system-ui,sans-serif';c.fillText('Lv'+s.hq,p.x,p.y+20);return}
  if(t.kind==='resource'){
   const im=z>.5?img(matIcon(matId(t.family,t.tier))):null;
   c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.arc(p.x,p.y-2,13,0,7);c.fill();c.strokeStyle=RARITY_COLOR[t.tier];c.lineWidth=2;c.stroke();
   if(im)c.drawImage(im,p.x-11,p.y-13,22,22);else{c.fillStyle=RARITY_COLOR[t.tier];c.beginPath();c.arc(p.x,p.y-2,5,0,7);c.fill()}
   if(t.rich){c.fillStyle='#f2cf76';c.font='700 9px system-ui';c.fillText('★',p.x+13,p.y-14)}
  }else if(t.kind==='capture'){
   c.strokeStyle='#c79bff';c.lineWidth=2;c.beginPath();c.arc(p.x,p.y-2,11,0,7);c.stroke();c.beginPath();c.moveTo(p.x-11,p.y-2);c.lineTo(p.x+11,p.y-2);c.stroke();c.fillStyle='#c79bff';c.beginPath();c.arc(p.x,p.y-2,3.5,0,7);c.fill();
  }else if(t.kind==='relic'){
   c.fillStyle='#e2b86a';c.beginPath();c.moveTo(p.x,p.y-13);c.lineTo(p.x+9,p.y-2);c.lineTo(p.x,p.y+9);c.lineTo(p.x-9,p.y-2);c.closePath();c.fill();c.fillStyle='#4a3514';c.fillRect(p.x-1.5,p.y-7,3,10);
  }else if(t.kind==='stronghold'){
   c.fillStyle='#d4544f';c.beginPath();for(let k=0;k<10;k++){const a=Math.PI/5*k-Math.PI/2,r=k%2?6:14;c.lineTo(p.x+r*Math.cos(a),p.y-2+r*Math.sin(a))}c.closePath();c.fill();
  }
  if(own?.b){const d=BUILD[own.b],im=img(buildIcon(d));c.fillStyle=d.color;c.fillRect(p.x-22,p.y-23,16,16);c.strokeStyle='#14181c';c.lineWidth=1;c.strokeRect(p.x-22,p.y-23,16,16);if(im)c.drawImage(im,p.x-20.5,p.y-21.5,13,13)}
  if(!own&&t.kind!=='hq'&&t.kind!=='stronghold'&&z>.45&&intelLeft(t.region)){c.fillStyle='#0098dc';c.beginPath();c.moveTo(p.x+22,p.y+5);c.lineTo(p.x+22,p.y+16);c.lineTo(p.x+11,p.y+16);c.closePath();c.fill()}
  const md=!own&&modOf(t);if(md&&z>.45){c.fillStyle=MODS[md].color;c.beginPath();c.arc(p.x-15,p.y+12,4.5,0,7);c.fill();c.strokeStyle='#14181c';c.lineWidth=1;c.stroke()}
  if(t.level&&!TERRAIN[t.terrain].block&&z>.45){c.fillStyle=t.level>=10?'#ff8d86':'rgba(235,242,246,.85)';c.font='700 10px FrontierBender284,Bender,system-ui,sans-serif';c.fillText((t.level>=10?'★':'LV.')+t.level,p.x,p.y+18)}
 }
 function bindCanvas(){
  const to=(e)=>{const r=canvas.getBoundingClientRect();return{x:cam.x+(e.clientX-r.left-r.width/2)/cam.z,y:cam.y+(e.clientY-r.top-r.height/2)/cam.z}};
  const zoomAt=(z,cx,cy)=>{const r=canvas.getBoundingClientRect();const before=to({clientX:cx,clientY:cy});cam.z=clamp(z,.4,2.2);const after=to({clientX:cx,clientY:cy});cam.x+=before.x-after.x;cam.y+=before.y-after.y;limit();dirty=true;schedule()};
  canvas.onpointerdown=e=>{canvas.setPointerCapture?.(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2){const[a,b]=[...pointers.values()];gesture={type:'pinch',d:Math.hypot(a.x-b.x,a.y-b.y),z:cam.z}}else gesture={type:'press',x:e.clientX,y:e.clientY,cx:cam.x,cy:cam.y}};
  canvas.onpointermove=e=>{if(!pointers.has(e.pointerId))return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(!gesture)return;
   if(gesture.type==='pinch'&&pointers.size>=2){const[a,b]=[...pointers.values()];zoomAt(gesture.z*Math.hypot(a.x-b.x,a.y-b.y)/Math.max(1,gesture.d),(a.x+b.x)/2,(a.y+b.y)/2);return}
   if(gesture.type==='press'&&Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>8)gesture.type='pan';
   if(gesture.type==='pan'){cam.x=gesture.cx-(e.clientX-gesture.x)/cam.z;cam.y=gesture.cy-(e.clientY-gesture.y)/cam.z;limit();dirty=true;schedule()}};
  const end=e=>{if(!pointers.has(e.pointerId))return;pointers.delete(e.pointerId);const g=gesture;if(g?.type==='pinch'){gesture=pointers.size?{type:'pan-wait'}:null;return}gesture=null;if(g?.type==='press'&&e.type==='pointerup'){const w=to(e),id=fromPx(w.x,w.y);select(map().has(id)?id:null)}};
  canvas.onpointerup=end;canvas.onpointercancel=end;
  canvas.onwheel=e=>{e.preventDefault();zoomAt(cam.z*Math.exp(-e.deltaY*.0015),e.clientX,e.clientY)};
 }
 function limit(){const lim=HEX*SQ3*(R_MAX+1);cam.x=clamp(cam.x,-lim,lim);cam.y=clamp(cam.y,-HEX*1.5*(R_MAX+1),HEX*1.5*(R_MAX+1))}
 function select(id){sel=id;dirty=true;schedule();sheet();if(id)keepVisible(id)}
 function keepVisible(id){const t=tileOf(id),el=root?.querySelector('[data-cq-sheet]');if(!t||!canvas||!el||el.hidden)return;const cr=canvas.getBoundingClientRect(),H=cr.height,W=cr.width,z=cam.z,p=px(t),r=HEX*z,sy=H/2+(p.y-cam.y)*z,sx=W/2+(p.x-cam.x)*z,top=el.getBoundingClientRect().top-cr.top;let moved=false;
  if(sy+r>top-8||sy-r<140){const want=Math.max(150,Math.min(top*.55,top-r-24));cam.y=p.y-(want-H/2)/z;moved=true}
  if(sx<r||sx>W-r){cam.x=p.x;moved=true}if(moved){limit();dirty=true;schedule()}}
 function appNavShown(){const n=[...document.querySelectorAll('nav')].find(x=>!x.classList.contains('cq-bar')&&!root?.contains(x));return !!n&&getComputedStyle(n).display!=='none'&&n.offsetHeight>0}
 function refreshHud(){
  if(!root?.isConnected)return;const s=state();if(!s)return;root.classList.toggle('is-full',!appNavShown());
  {const v=resNow(s),cap=storeCap(s);root.querySelector('[data-cq-res]').innerHTML='<span class="cq-r is-food'+(v.food>=cap?' is-full':'')+'" title="糧草"><img src="assets/conquest/res-food.webp" alt="糧草">'+fmtN(v.food)+'</span><span class="cq-r is-build'+(v.build>=cap?' is-full':'')+'" title="建材"><img src="assets/conquest/res-build.webp" alt="建材">'+fmtN(v.build)+'</span>'}
  root.querySelector('[data-cq-stat]').innerHTML='<span>領地</span><b>'+ownedCount()+'<small>/'+capacity()+'</small></b>';
  const tot=pendingTotal(),has=Object.values(tot).some(v=>v>=1)||lureReady(s)>0;const b=root.querySelector('[data-cq-badge="collect"]');b.hidden=!has;
  const o=root.querySelector('[data-cq-badge="opps"]');o.hidden=!s.opps.length;o.textContent=s.opps.length||'';
  const gc=claimable(s),g=root.querySelector('[data-cq-badge="goals"]');g.hidden=!gc;g.textContent=gc||'';
  const bt=root.querySelector('[data-cq-bounty]'),bo=s.bounty,bTile=bo?.tile&&tileOf(bo.tile);
  bt.hidden=!bo||bo.day!==dayKey()||(!bo.done&&!bTile);
  bt.classList.toggle('is-done',!!bo?.done);bt.innerHTML=bo?.done?'今日懸賞 ✓':bTile?'今日懸賞 · Lv'+bTile.level:'';
  const rc=root.querySelector('[data-cq-raid]');rc.hidden=!raidOn(s,s.raid?.tile);root.querySelector('[data-cq-panel="choice"]').hidden=!s.choice;
  if(raidStale(s)&&!raiding){raiding=true;refreshRaid().finally(()=>{raiding=false;if(root?.isConnected){refreshHud();dirty=true;schedule();if(sel)sheet()}})}
  {const lb=root.querySelector('[data-cq-badge="link"]');if(lb)lb.hidden=!(lineDays(s)>0&&(ctrlCount()||holdCount(s)))}
  if(pendingRaids(s).length&&!syncing){syncing=true;act('link',()=>true).then(ok=>{syncing=false;if(ok&&lastSync&&root?.isConnected){const x=lastSync;lastSync=null;refreshHud();revealCache=null;dirty=true;schedule();if(sel)sheet();toast('遠征補給抵達：糧草 +'+fmtN(x.food)+'、建材 +'+fmtN(x.build)+(x.intel.length?'；取得 '+x.intel.join('、')+' 前線情報':''))}})}
  if(bountyStale(s)&&!refreshing){refreshing=true;refreshBounty().finally(()=>{refreshing=false;if(root?.isConnected){refreshHud();dirty=true;schedule()}})}
 }
 let refreshing=false,raiding=false,syncing=false;
 function lureReady(s){let n=0;for(const[id,o]of Object.entries(s.owned)){if(o.b!=='lure')continue;const have=s.opps.filter(x=>x.tile===id&&!x.wander).length;n+=Math.max(0,Math.min(2,Math.floor((now()-(o.lureAt||now()))/(8*HOUR)))-have)}return n}
 function focus(id){const t=tileOf(id);if(!t)return;const p=px(t);cam.x=p.x;cam.y=p.y;limit();select(id)}
 function bar(v,cls=''){return '<span class="cq-bar-meter '+cls+'"><i style="width:'+clamp(v*100,0,100).toFixed(1)+'%"></i></span>'}
 function sheet(){
  const el=root?.querySelector('[data-cq-sheet]');if(!el)return;const s=state(),t=sel&&tileOf(sel);
  if(!t){el.hidden=true;el.innerHTML='';return}
  const seen=revealed().has(t.id),own=s.owned[t.id],ter=TERRAIN[t.terrain];
  let h='<header><div><small>'+esc(t.regionName)+' · '+ter.name+'</small><b>'+(seen?KIND[t.kind]:'未偵察區域')+(t.level&&!ter.block?' <em>Lv'+(seen?t.level:'?')+'</em>':'')+'</b></div><button class="cq-icon-btn" data-cq-close-sheet aria-label="關閉">✕</button></header>';
  if(ter.block){h+='<p class="cq-note">山嶺無法通行。堡壘可攻擊 2 格內的地塊，能越過山嶺。</p>'}
  else if(!seen){h+='<p class="cq-note">尚未偵察。佔領周邊地塊後會揭露 2 格內的區域。</p>'}
  else{
   {const rc=regionControl().list.find(x=>x.id===t.region);if(rc&&t.kind!=='hq')h+='<p class="cq-note cq-ctrl-note">'+esc(rc.name)+'・前線網路「'+FRONT[rc.tier].name+'」｜'+frontNext(rc)+(rc.tier>=2?'<br>遠征此區：'+FRONT_FX[rc.tier]:'')+'</p>'}
   {const il=intelLeft(t.region);if(il&&!own&&t.kind!=='stronghold')h+='<p class="cq-note cq-intel-note">前線情報（遠征帶回）：守軍生命 −20%、攻擊 −10%，剩 '+fmtLeft(il)+'</p>'}
   {const y=yieldOf(t,own);h+='<p class="cq-note cq-yield">'+(own?'每小時產出':'佔領後每小時產出')+'：糧草 +'+fmtN(y.food)+'、建材 +'+fmtN(y.build)+(own&&raidOn(s,t.id)?'（反撲中暫停）':'')+'</p>'}
   if(t.kind==='resource'){const id=matId(t.family,t.tier),r=rateOf(t,own)[id];h+='<div class="cq-res"><img src="'+matIcon(id)+'" alt=""><div><b class="cq-rar-'+t.tier+'">'+esc(matName(id))+(t.rich?' · 富礦':'')+'</b><small>產量 '+fmtRate(r)+'／小時'+(own?.b==='extractor'?'（採集站 ×1.6）':'')+'</small></div></div>'}
   if(t.kind==='capture'&&t.species){const u=FrontierCapture.units[t.species];h+='<div class="cq-res"><img src="assets/'+u.image+'.png" alt=""><div><b>'+esc(u.name)+'</b><small>佔領後獲得捕獲機會；閃光 3%／色違 1.5%</small></div></div>'}
   if(t.kind==='relic')h+='<p class="cq-note">佔領後一次性取得龍門幣、材料，以及收容裝置或飼料。</p>';
   if(t.kind==='stronghold')h+='<p class="cq-note">敵方據點：佔領後領地上限 +3，並取得金階戰略收容裝置。</p>';
   if(t.kind==='normal')h+='<p class="cq-note">一般地塊：另上繳龍門幣 '+3*t.level+'／小時，可建設設施。</p>';
   if(!own&&s.bounty?.tile===t.id&&!s.bounty.done)h+='<p class="cq-note cq-bounty-note">今日懸賞：攻下此地額外獲得 '+(500*t.level).toLocaleString()+' 龍門幣與材料，並有機會取得收容裝置。</p>';
   if(own){
    const p=pendingOf(t.id),list=Object.entries(p).filter(([,v])=>v>=.01);
    h+='<div class="cq-own"><span>已佔領</span>'+(own.b?'<b>'+buildBadge(BUILD[own.b],'is-sm')+BUILD[own.b].name+'</b>':'')+(list.length?'<small>待收取：'+list.map(([k,v])=>esc(k==='lmd'?'龍門幣':matName(k))+' '+(Math.floor(v*10)/10)).join('、')+'</small>':'')+'</div>';
    const station=s.squads.find(q=>q.station===t.id);if(station)h+='<p class="cq-note">'+esc(station.name)+' 駐紮中：產量 ×'+stationBoost(t.id).toFixed(2)+'</p>';
    if(raidOn(s,t.id))h+='<div class="cq-raid-box"><b>遭到敵勢反撲</b><span>產出已凍結（剩 '+fmtLeft(s.raid.until-now())+'）。擊退後恢復產出並取得獎勵；放著不管則期間產出流失，不會失去地塊。</span><button class="is-primary" data-cq-attack="'+t.id+'">迎擊（糧草 '+defendCost(t)+'）</button></div>';
    h+='<div class="cq-actions">'+(t.kind!=='hq'?'<button data-cq-build="'+t.id+'">'+(own.b?'設施':'建設')+'</button>':'<button data-cq-panel="hq">前哨升級</button>')+(t.kind==='resource'?'<button data-cq-station="'+t.id+'">駐紮</button>':'')+(t.kind!=='hq'?'<button class="is-danger" data-cq-abandon="'+t.id+'">放棄</button>':'')+'</div>';
   }else{
    const how=reachAny(t),full=!!how&&ownedCount()>=capacity();
    h+=window.FrontierConquestOps288?.targetHTML(t,seen,own)||'';h+=garrisonHtml(t,true);
    h+='<div class="cq-actions"><button class="is-primary" data-cq-attack="'+t.id+'" '+(how&&!full?'':'disabled')+'>'+(full?'領地已滿 '+ownedCount()+'/'+capacity():'出擊')+'</button></div>'+(!how?'<p class="cq-note">只能攻擊與領地相鄰的地塊（或堡壘 2 格內）。</p>':full?'<p class="cq-note cq-warn-note">領地已達上限：升級收容前哨、建設前哨站／堡壘，或放棄低級地塊後再出擊。</p>':'');
   }
  }
  el.innerHTML=h;el.hidden=false;
 }
 function fmtLeft(ms){const m=Math.max(1,Math.ceil(ms/60000));return m>=60?Math.floor(m/60)+' 小時'+(m%60?' '+m%60+' 分':''):m+' 分'}
 function fmtRate(v){return v>=1?v.toFixed(1):v>=.1?v.toFixed(2):v.toFixed(3)}
 /* ----- 面板 ----- */
 function overlay(title,body,wide){const o=root.querySelector('[data-cq-overlay]'),same=!o.hidden&&o.querySelector('[role=dialog]')?.getAttribute('aria-label')===title,top=same?o.querySelector('.cq-panel-body')?.scrollTop||0:0;o.innerHTML='<div class="cq-panel'+(wide?' is-wide':'')+'" role="dialog" aria-label="'+esc(title)+'"><header><b><small>'+enTitle(title)+'</small>'+esc(title)+'</b><button class="cq-icon-btn" data-cq-close aria-label="關閉">✕</button></header><div class="cq-panel-body">'+body+'</div></div>';o.hidden=false;if(top)o.querySelector('.cq-panel-body').scrollTop=top}
 function enTitle(x){const m=[['出擊','DEPLOY'],['迎擊','DEFENSE'],['分隊','SQUAD'],['內政','LOGISTICS'],['羅德島','RHODES ISLAND'],['捕獲','CAPTURE'],['收容','CONTAINMENT'],['任務','MISSIONS'],['日誌','OPERATION LOG'],['補給','SUPPLY'],['收取','COLLECT'],['說明','BRIEFING'],['戰報','REPORT'],['建設','CONSTRUCT'],['設施','CONSTRUCT'],['駐紮','STATION'],['放棄','ABANDON']].find(([k])=>x.includes(k));return m?m[1]:'DOMAIN CONQUEST'}
 function closeOverlay(){ui.panel=null;const o=root?.querySelector('[data-cq-overlay]');if(o){o.hidden=true;o.innerHTML=''}}
 function unitName(i){const u=FrontierCapture.units[i.species];return(i.nickname||u.name)+(window.FrontierVariants?.suffix(FrontierVariants.of(i))||'')}
 function pchip(pid){const p=P_BY_ID[pid];return '<span class="cq-pchip" style="--pc:'+p.color+'">'+p.name+'</span>'}
 function pips(n){return '<span class="cq-pips" aria-label="種族值 '+n+'">'+Array.from({length:10},(_,k)=>'<i class="'+(k<n?'on':'')+'"></i>').join('')+'<b>'+n+'</b></span>'}
 function unitCard(i,attrs,extra=''){
  const u=FrontierCapture.units[i.species],t=traitsOf(i),r=rankOf(i.uid);
  return '<button class="cq-unit" '+attrs+'><img src="assets/'+u.image+'.png" alt="" loading="lazy"><span class="cq-unit-main"><b>'+esc(unitName(i))+'</b><span>'+pchip(t.personality)+(r?'<small class="cq-rank">征戰 '+'▲'.repeat(r)+'</small>':'')+'</span>'+pips(t.total)+'</span>'+statsHtml(unitStats(i))+extra+'</button>';
 }
 function statsHtml(s){return '<span class="cq-stats"><span><small>生命</small>'+s.hp+'</span><span><small>攻擊</small>'+s.atk+'</span><span><small>防禦</small>'+s.def+'</span></span>'}
 function garrisonHtml(t,compact){
  const g=garrisonNow(t),a=ARCH[archOf(t)],ratio=garrisonRatio(t),hurt=ratio<.999;
  const head='<div class="cq-def"><span>'+a.name+' × '+g.length+'</span><b>'+Math.round(ratio*100)+'%</b>'+bar(ratio,'is-red')+'<small>'+(hurt?'受挫後殘存，每小時回復 25%':'兵力完整')+' · '+TERRAIN[t.terrain].name+(TERRAIN[t.terrain].def>1?' 生命／防禦 ×'+TERRAIN[t.terrain].def:'')+'</small></div>';
  const rows=(compact?[g[0]]:g).map(u=>{const un=FrontierCapture.units[u.species];return '<li><img src="assets/'+un.image+'.png" alt="" loading="lazy"><span><b>'+esc(un.name)+(u.lead?' · 首領':'')+(u.cmd?' · 指揮官':'')+'</b>'+statsHtml({hp:u.max,atk:u.atk,def:u.def})+'</span>'+(compact?'':'<em>'+Math.round(u.hp/u.max*100)+'%</em>')+'</li>'}).join('');
  const md=modOf(t),mh=md?'<div class="cq-mod" style="--mc:'+MODS[md].color+'"><b>'+MODS[md].name+'</b><span>'+MODS[md].desc+'</span><small>'+MODS[md].tip+'</small></div>':'';
  return head+mh+'<ul class="cq-foes">'+rows+'</ul><p class="cq-note">'+a.tip+'</p>';
 }
 function panel(name,refresh){
  if(!root?.isConnected)return;ui.panel=name;const s=state();
  if(name==='squads')return squadsPanel(s);
  if(name==='hq')return hqPanel(s,refresh);
  if(name==='opps')return oppsPanel(s);
  if(name==='goals')return goalsPanel(s);
  if(name==='choice'){const c=s.choice;return overlay('戰地補給',c?'<p class="cq-note">勝利後取得的補給，選一項立即生效。</p>'+choiceHtml(c):'<p class="cq-note">目前沒有待選的補給。</p>')}
  if(name==='link')return linkPanel(s);
  if(name==='log')return overlay('作戰日誌',s.log.length?'<ol class="cq-log">'+s.log.map(l=>'<li><time>'+new Date(l.at).toLocaleString('zh-TW',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'})+'</time>'+esc(l.text)+'</li>').join('')+'</ol>':'<p class="cq-note">尚無紀錄。</p>');
  if(name==='help')return overlay('荒域征拓 · 作戰說明',helpHtml(),true);
 }
 const linkOpen294=new Set();
 document.addEventListener('toggle',e=>{const n=e.target;if(n.matches?.('.cq-link-section294')&&n.isConnected){if(n.open)linkOpen294.add(n.dataset.cqLink294);else linkOpen294.delete(n.dataset.cqLink294)}},true);
 const linkSection294=(id,title,note)=>'<details class="cq-link-section294" data-cq-link294="'+id+'"'+(linkOpen294.has(id)?' open':'')+'><summary><span>'+esc(title)+'</span><small>'+esc(note)+'</small></summary><div class="cq-link-content294">';
 function lineCargo294(s){const sum={};for(const e of lineEntries(s))for(const[id,n]of e.items)sum[id]=(sum[id]||0)+n*e.days;return Object.entries(sum).filter(([,qty])=>qty>0).map(([id,qty])=>({id,qty}))}
 function linkPanel(s){
  for(const n of document.querySelectorAll('.cq-link-section294')){if(n.open)linkOpen294.add(n.dataset.cqLink294);else linkOpen294.delete(n.dataset.cqLink294)}
  const L=s.link||{recent:[],intel:{},buy:{day:'',n:0}},bought=L.buy.day===dayKey()?L.buy.n:0,c=ctrlCount(),h=holdCount(s),days=lineDays(s);
  const ready294=lineCargo294(s),readyCount294=ready294.reduce((n,x)=>n+x.qty,0);
  const ico=k=>'<img class="cq-rimg" src="assets/conquest/res-'+k+'.webp" alt="">';
  let x='';
  x+=window.FrontierConquestOps288?.boardHTML()||'';
  x+=linkSection294('logistics','遠征後勤','近期 '+L.recent.length+' 次')+'<p class="cq-note">每完成一次主模式遠征（灰域與模擬作戰除外），下次開啟征拓時送達<b>後勤補給</b>：糧草 300、建材 150，普通 ×1、突襲 ×1.4、險境 ×1.8、磨難 ×2.2、全探索 ×1.5；撤離失敗只有 30%。成功時同時帶回該地區的<b>前線情報</b> 48 小時：該區守軍生命 −20%、攻擊 −10%（敵方據點除外）。</p>';
  x+=L.recent.length?'<ul class="cq-link-list">'+L.recent.map(r=>'<li><b>#'+r.n+' '+esc(r.name)+'</b><span class="'+(r.ok?'is-ok':'is-bad')+'">'+(r.ok?(r.full?'全探索':'成功'):'失敗')+'</span><em>'+ico('food')+'+'+fmtN(r.food)+' '+ico('build')+'+'+fmtN(r.build)+'</em></li>').join('')+'</ul>':'<p class="cq-note">尚無紀錄。完成一次遠征後，補給會在下次開啟征拓時送達。</p>';
  const intel=Object.entries(L.intel).filter(([,u])=>u>now());
  if(intel.length)x+='<ul class="cq-ctrl">'+intel.map(([id,u])=>'<li class="is-on is-intel"><b>'+esc(regions().find(g=>g.id===id)?.name||id)+'</b><span>前線情報</span><em>'+fmtLeft(u-now())+'</em></li>').join('')+'</ul>';
  x+='</div></details>'+linkSection294('supply','調撥與採購','今日採購 '+bought+'/'+BUY.max)+'<h4>基建調撥</h4><p class="cq-note">把基建加工站做出的碳系物資與加固建材運到前線，換成征拓建材（可超過儲存上限）。</p><div class="cq-xfer">'+TRANSFER.map(([id,v])=>{const have=Math.floor(db.progress.materials?.[id]||0);return '<article><img src="'+matIcon(id)+'" alt="" loading="lazy"><div><b>'+esc(matName(id))+'</b><small>持有 '+have+' · 每個 '+ico('build')+v+'</small></div><button data-cq-transfer="'+id+'" '+(have?'':'disabled')+'>調撥 1</button><button class="is-primary" data-cq-transfer="'+id+'" data-cq-all '+(have?'':'disabled')+'>全部</button></article>'}).join('')+'</div>';
  x+='<h4>龍門幣採購</h4><div class="cq-xfer"><article>'+lmdIcon()+'<div><b>採購糧草</b><small>'+BUY.lmd.toLocaleString()+' 龍門幣 → '+ico('food')+BUY.food+'（今日 '+bought+'/'+BUY.max+'）</small></div><button class="is-primary cq-span2" data-cq-buyfood '+(bought<BUY.max&&(db.wallet.lmd||0)>=BUY.lmd?'':'disabled')+'>採購</button></article></div>';
  x+='</div></details>'+linkSection294('line','前線補給線',readyCount294?'可領 '+fmtN(readyCount294)+' 件':'尚無可領')+'<p class="cq-note">每個立足地區每天送回羅德島：作戰紀錄（中級）×2、白階收容裝置 ×1；每座敵方據點每天再加高級作戰紀錄 ×1。按「收取」領取，最多累積 3 天。</p>';
  x+='<div class="cq-line"><div><small>立足地區</small><b>'+c+'</b></div><div><small>敵方據點</small><b>'+h+'</b></div><div><small>最長累積</small><b>'+(c||h?days+' 天':'—')+'</b></div></div>';
  if(c||h)x+=ready294.length?'<p class="cq-note">目前可領：</p>'+gainsHtml(ready294):'<p class="cq-note">尚未累積完整一天，之後再來領取。</p>';
  x+='</div></details>';
  {const fl=regionControl().list.filter(g=>g.tier>=1);x+=linkSection294('network','前線網路','立足 '+fl.length+' 區')+'<p class="cq-note">地區經營到「前線據點」以上，羅德島遠征該地區遇到危急情況（傷員、環境惡化）時，可在「不期而遇」事件向據點求援，費用從征拓糧草／建材扣除；「區域網路」次數更多、更便宜，還能調派駐紮分隊掩護。不是每局固定加成。</p>'+(fl.length?frontList(fl):'<p class="cq-note">尚無立足地區。</p>')}
  x+='</div></details><button class="cq-wide" data-cq-panel="log">作戰日誌</button>';
  overlay('羅德島聯動',x,true);
 }
 function recruitBtn(q,info){if(!info.missing)return'';const need=Math.ceil(info.missing*recruitRate()),have=resNow().food;return '<button class="cq-wide is-primary cq-recruit" data-cq-recruit="'+q.id+'" '+(have<recruitRate()?'disabled':'')+'>徵兵：補回 '+fmtN(info.missing)+' 兵力（糧草 '+fmtN(need)+(have<need?'，目前只夠補 '+Math.floor(have/need*100)+'%':'')+'）</button>'}
 function squadsPanel(s){
  const unlocked=HQ[s.hq-1].squads,q=s.squads[ui.squad]||s.squads[0];if(ui.squad>=unlocked)ui.squad=0;
  const info=squadInfo(q),used=new Map();s.squads.forEach(x=>x.members.forEach(uid=>used.set(uid,x)));
  const tabs='<div class="cq-tabs" role="tablist">'+s.squads.map((x,k)=>'<button role="tab" aria-selected="'+(k===ui.squad)+'" data-cq-squad-tab="'+k+'" '+(k>=unlocked?'disabled':'')+'>'+(k>=unlocked?'🔒 ':'')+esc(x.name)+'</button>').join('')+'</div>';
  const comp=PERSONALITIES.filter(p=>info.count[p.id]).map(p=>pchip(p.id)+'×'+info.count[p.id]).join(' ')||'<small>未編成</small>';
  const summary='<div class="cq-squad-sum"><div><small>生命／攻擊／防禦</small><b class="cq-sum3">'+info.hp.toLocaleString()+'<span>/</span>'+info.atk.toLocaleString()+'<span>/</span>'+info.def.toLocaleString()+'</b></div><div><small>兵力</small><b>'+fmtN(info.troops)+'<small>/'+fmtN(info.maxTroops)+'</small></b>'+bar(info.maxTroops?info.troops/info.maxTroops:0,'is-blue')+'</div><div class="cq-comp">'+comp+(info.balanced?'<em>五性俱全 攻擊 +10%</em>':'')+(info.hurt?'<em class="cq-hurt-t">兵力歸零 '+info.hurt+' 名</em>':'')+(info.morale?'<em class="cq-morale-t">士氣 +20%</em>':'')+(q.station?'<em>駐紮中</em>':'')+'</div></div>';
  const live=instanceMap(),sl=ui.slotSel!=null&&ui.slotSel<q.members.length?ui.slotSel:null,slots='<div class="cq-slots">'+Array.from({length:SIZE},(_,k)=>{const i=live.get(q.members[k]);const b0=i?unitStats(i).hp:0,tr=i?troopsOf(i.uid,b0):0,hl=!!i&&tr<b0;return i?unitCard(i,(i&&tr<=0?'data-hurt ':'')+'data-cq-slotsel="'+k+'" aria-pressed="'+(sl===k)+'" aria-label="第 '+(k+1)+' 位 '+esc(unitName(i))+'：點選調整站位"','<span class="cq-pos'+(k===0?' is-front':'')+'">'+(k===0?'前排':k+1)+'</span>'+(hl?'<span class="cq-hurt'+(tr>0?' is-part':'')+'">兵 '+Math.floor(tr/b0*100)+'%</span>':''))+(sl===k?'<div class="cq-slot-act"><button data-cq-move="-1" '+(k===0?'disabled':'')+'>前移</button><button data-cq-move="1" '+(k>=q.members.length-1?'disabled':'')+'>後移</button><button class="is-danger" data-cq-slot="'+k+'">移出</button></div>':''):'<div class="cq-slot-empty">空位</div>'}).join('')+'</div>';
  const filters='<div class="cq-filters"><button data-cq-filter="all" aria-pressed="'+(ui.filter==='all')+'">全部</button>'+PERSONALITIES.map(p=>'<button data-cq-filter="'+p.id+'" aria-pressed="'+(ui.filter===p.id)+'" style="--pc:'+p.color+'">'+p.name+'</button>').join('')+'<button data-cq-sort aria-label="排序">'+(ui.sort==='total'?'依種族值':'依名稱')+'</button></div>';
  let pool=instances().filter(i=>!q.members.includes(i.uid)&&(ui.filter==='all'||traitsOf(i).personality===ui.filter));
  if(ui.sort==='total'){const pw=new Map(pool.map(i=>[i.uid,unitPower(i)]));pool.sort((a,b)=>pw.get(b.uid)-pw.get(a.uid))}else pool.sort((a,b)=>unitName(a).localeCompare(unitName(b),'zh-Hant'));
  const roster=pool.length?'<div class="cq-roster">'+pool.map(i=>{const other=used.get(i.uid),busy=busyOf(i);return unitCard(i,'data-cq-add="'+i.uid+'" '+(busy||q.station?'disabled':''),other||busy?'<span class="cq-tag">'+esc(busy||other.name)+'</span>':'')}).join('')+'</div>':'<p class="cq-note">'+(instances().length?'沒有符合條件的個體。':'尚無收容個體。於遠征中收容敵人，或在稀有捕獲點捕獲。')+'</p>';
  overlay('分隊編成',tabs+summary+recruitBtn(q,info)+'<div class="cq-row"><small>第 1 位站前排、最先承受攻擊。點成員調整站位或移出；點下方個體加入</small><button data-cq-auto="'+q.id+'" '+(q.members.length>=SIZE||q.station?'disabled':'')+'>自動補滿</button></div>'+slots+filters+roster,true);
 }
 function hqPanel(s){
  const cur=HQ[s.hq-1],next=HQ[s.hq],v=resNow(s),r=resRate(s),cap=storeCap(s);
  let h='<div class="cq-econ"><div><img class="cq-econ-ico" src="assets/conquest/res-food.webp" alt=""><small>糧草</small><b>'+fmtN(v.food)+'<small>/'+fmtN(cap)+'</small></b>'+bar(v.food/cap,'is-gold')+'<small>+'+fmtN(r.food)+'／小時</small></div><div><img class="cq-econ-ico" src="assets/conquest/res-build.webp" alt=""><small>建材</small><b>'+fmtN(v.build)+'<small>/'+fmtN(cap)+'</small></b>'+bar(v.build/cap,'is-blue')+'<small>+'+fmtN(r.build)+'／小時</small></div></div>';
  h+='<div class="cq-hq"><div class="cq-hq-lv"><small>收容前哨</small><b>Lv'+s.hq+'</b></div><dl><dt>領地上限</dt><dd>'+capacity()+'（基礎 '+cur.cap+'）</dd><dt>可用分隊</dt><dd>'+cur.squads+'</dd><dt>設施上限</dt><dd>Lv'+facMax(s)+'</dd><dt>戰績</dt><dd>'+s.stats.wins+' 勝 '+s.stats.losses+' 挫 · 捕獲 '+s.stats.captures+'</dd></dl></div>';
  if(next){h+='<h4>升級至 Lv'+(s.hq+1)+'：領地上限 '+next.cap+'、分隊 '+next.squads+'、設施上限 Lv'+(s.hq+1)*2+'</h4>'+resCostHtml(next.cost)+(next.cost.build>cap||next.cost.food>cap?'<p class="cq-note cq-hurt-note">所需資源超過儲存上限，請先升級糧倉。</p>':'')+'<button class="cq-wide is-primary" data-cq-hq '+(affordNow(next.cost)?'':'disabled')+'>升級收容前哨</button>'}
  else h+='<p class="cq-note">收容前哨已達最高等級。</p>';
  h+='<h4>內政設施</h4><div class="cq-facs">'+Object.entries(FAC).map(([k,d])=>{const lv=facLv(s,k),c=facCost(lv),full=lv>=facMax(s);return '<article class="cq-build"><header>'+buildBadge(d)+'<b>'+d.name+' Lv'+lv+'</b><small>上限 Lv'+facMax(s)+'</small></header><p>'+d.desc+'</p>'+(full?'<p class="cq-note">已達目前上限，提升收容前哨後可再升級。</p>':resCostHtml(c))+'<button class="is-primary" data-cq-fac="'+k+'" '+(full||!affordNow(c)?'disabled':'')+'>'+(full?'已達上限':'升級')+'</button></article>'}).join('')+'</div>';
  const rc=regionControl();h+='<h4>前線網路</h4><p class="cq-note">同一地區佔領 '+CONTROL+' 格為<b>立足</b>：全分隊獲得該區加成並開通前線補給線。再佔領該區約 1/4 可通行地塊並建設 1 座，升級<b>前線據點</b>；佔領約一半並建設 3 座，升級<b>區域網路</b>——羅德島遠征該地區遇到危急情況時可向據點求援。</p>'+frontList(rc.list);
  overlay('內政',h,true);
 }
 function oppsPanel(s){
  const c=FrontierContainment.ensure();
  const body=(s.opps.length?s.opps.map(o=>{const u=FrontierCapture.units[o.species],t=tileOf(o.tile);return '<article class="cq-opp"><img src="assets/'+u.image+'.png" alt=""><div><b>'+esc(u.name)+(o.variant?' <span class="cq-variant is-'+o.variant+'">'+FrontierVariants.label(o.variant)+'</span>':'')+'</b><small>'+esc(t?.regionName||'')+' · '+(o.wander?'流浪個體':'捕獲點')+' · 剩 '+(2-o.tries)+' 次'+'</small><div class="cq-devices">'+Object.entries(FrontierContainment.devices).map(([key,d])=>{const p=captureChance(o,key);return '<button data-cq-capture="'+o.id+'" data-cq-device="'+key+'" '+(!(c.devices[key]>0)||p<=0?'disabled':'')+'><span class="cq-dev is-'+key+'"></span>'+(p>0?Math.round(p*100)+'%':'—')+'<small>×'+(c.devices[key]||0)+'</small></button>'}).join('')+'</div><button class="cq-link" data-cq-release="'+o.id+'">放走</button></div></article>'}).join(''):'<p class="cq-note">目前沒有捕獲機會。佔領稀有捕獲點、建設收容誘捕器，或在戰後遭遇流浪個體時會出現。</p>')+(lureReady(s)?'<p class="cq-note cq-bounty-note">收容誘捕器有 '+lureReady(s)+' 次捕獲機會待領取：按「收取」即可加入。</p>':'');
  overlay('捕獲機會',body+'<p class="cq-note">使用基建製造的五階收容裝置（白／綠／藍／銀／金）。閃光／色違需藍階以上；精英個體成功率 −12%。</p>',true);
 }
 function goalsPanel(s){
  const done=GOALS.filter(g=>s.goals?.[g.id]).length,list=[...GOALS].sort((a,b)=>{const r=g=>s.goals?.[g.id]?2:goalDone(s,g)?0:1;return r(a)-r(b)});
  const rows=list.map(g=>{const claimed=!!s.goals?.[g.id],ok=goalDone(s,g),v=Math.min(g.need,g.val(s));
   return '<article class="cq-goal'+(claimed?' is-claimed':ok?' is-ready':'')+'"><div><b>'+esc(g.name)+'</b><small>'+esc(g.desc)+'</small>'+bar(v/g.need,ok?'is-gold':'is-blue')+'<small class="cq-goal-num">'+v+' / '+g.need+'</small></div>'+gainsHtml(g.reward.map(([id,qty])=>({id,qty})))+(claimed?'<span class="cq-goal-tag">已領取</span>':'<button class="is-primary" data-cq-claim="'+g.id+'" '+(ok?'':'disabled')+'>'+(ok?'領取':'未達成')+'</button>')+'</article>'}).join('');
  overlay('征拓任務 · '+done+'/'+GOALS.length,rows,true);
 }
 function attackPanel(tileId){
  preloadSpine();ui.attackTile=tileId;ui.panel='attack';if(!TACTICS[ui.tactic])ui.tactic='none';
  const s=state(),t=tileOf(tileId),unlocked=HQ[s.hq-1].squads,defend=raidOn(s,t.id),c=defend?defendCost(t):cost(t),tac=ui.tactic,food=resNow(s).food;
  const tactics='<h4 class="cq-sub">戰術</h4><div class="cq-tactics">'+Object.entries(TACTICS).map(([k,x])=>'<button data-cq-tactic="'+k+'" aria-pressed="'+(k===tac)+'">'+x.name+'</button>').join('')+'</div><p class="cq-note">'+TACTICS[tac].desc+'</p>',gh=garrisonHtml(t,false),gi=gh.indexOf('<ul class="cq-foes">'),gTop=gh.slice(0,gi),gRest=gh.slice(gi);
  const rows=s.squads.slice(0,unlocked).map(q=>{const info=squadInfo(q),how=defend?'defend':reach(t),ok=how&&(defend||ownedCount()<capacity())&&info.active.length&&!q.station&&food>=c&&!info.active.some(busyOf),p=info.active.length?(defend?raidOdds(info,t,tac):odds(info,t,tac)):0;
   const why=!defend&&ownedCount()>=capacity()?'領地已滿':!info.members.length?'未編成':!info.active.length?'兵力耗盡':q.station?'駐紮中':!how?'距離過遠':food<c?'糧草不足':info.active.some(busyOf)?'成員支援中':'';
   return '<article class="cq-attack-row"><div><b>'+esc(q.name)+'</b><small>兵力 '+fmtN(info.troops)+'/'+fmtN(info.maxTroops)+' · 攻擊 '+info.atk.toLocaleString()+' · 糧草 '+c+(info.hurt?' · <em class="cq-hurt-t">歸零 '+info.hurt+'</em>':'')+(info.morale?' · <em class="cq-morale-t">士氣 +20%</em>':'')+'</small>'+(info.missing?'<button class="cq-link cq-recruit-link" data-cq-recruit="'+q.id+'">補兵（糧草 '+fmtN(Math.ceil(info.missing*recruitRate()))+'）</button>':'')+'<span class="cq-comp">'+PERSONALITIES.filter(p=>info.count[p.id]).map(p=>pchip(p.id)+'×'+info.count[p.id]).join(' ')+'</span></div><div class="cq-odds"><b class="'+(p>=.8?'is-good':p>=.4?'is-mid':'is-bad')+'">'+(info.members.length?Math.round(p*100)+'%':'—')+'</b><small>佔領率</small></div><button class="is-primary" data-cq-go="'+t.id+'" data-cq-squad="'+q.id+'" '+(ok?'':'disabled')+'>'+(why||'出擊')+'</button></article>'}).join('');
  overlay((defend?'迎擊反撲 · ':'出擊 · ')+KIND[t.kind]+' Lv'+t.level,(defend?'<p class="cq-note cq-raid-note">反撲部隊：此地原守軍滿編再加 1 名。擊退後恢復產出並取得獎勵。</p>':'')+gTop+tactics+rows+'<h4 class="cq-sub">守軍編成</h4>'+gRest+'<p class="cq-note">回合制自動戰鬥，最多 '+ROUNDS+' 回合。分隊第 1 位站前排，最先承受攻擊（護群會主動擋在前面）。傷害與主模式相同：攻擊 − 防禦，最低為攻擊的 5%。未能全滅時守軍保留剩餘生命，可多隊輪番進攻；兵力越少攻擊越低，損失的兵力要用糧草徵兵補回（個體本身不會流失）。</p>',true);
 }
 /* ----- 戰鬥動畫：直接播放敵人 Spine 模型的攻擊動作；沒有模型時用立繪與位移 ----- */
 let battleRun=null;
 const spineIdOf=species=>{const S=window.FrontierEnemySpine;if(!S)return null;for(const k of [species,FrontierCapture.units[species]?.image])if(k&&S.has(k))return k;return null};
 function fighterHtml(u,side,k,hp,max){const un=FrontierCapture.units[u.species];return '<div class="cq-fighter is-'+side+(hp<=0?' is-down':'')+(u.p?' p-'+u.p:'')+'" data-f="'+side+k+'"><div class="cq-fig" data-species="'+u.species+'"><img src="assets/'+un.image+'.png" alt=""></div><div class="cq-fhp"><i style="width:'+(hp/max*100).toFixed(1)+'%"></i></div><small>'+(u.p?'<em style="--pc:'+P_BY_ID[u.p].color+'">'+P_BY_ID[u.p].name+'</em>':'')+esc(u.name||un.name)+'</small></div>'}
 /* Spine 播放程式庫第一次使用時才載入：先觸發載入，之後每 250ms 重試掛載，最多約 4 秒 */
 function preloadSpine(){try{window.FrontierEnemySpine?.mount(document.createElement('div'),'_','_')}catch{}}
 function mountFigs(el){let tries=0;const go=()=>{if(!el.isConnected)return;let miss=0;for(const f of el.querySelectorAll('.cq-fig:not([data-spine])')){const sid=spineIdOf(f.dataset.species);if(!sid)continue;if(window.FrontierEnemySpine.mount(f,sid,'cq'+f.parentNode.dataset.f))f.dataset.spine=sid;else miss++}if(miss&&++tries<16)setTimeout(go,250)};go()}
 function playBattle(){
  const b=lastBattle;if(!b||!root?.isConnected)return;battleRun?.stop();const t=tileOf(b.tile);
  const el=document.createElement('div');el.className='cq-battle';el.style.setProperty('--cq-scene','url("assets/events136/scene-'+(t.kind==='stronghold'?'4-3':({dune:'desert',forest:'forest',snow:'3-28',crystal:'2-5',ruins:'2-39'})[t.terrain]||'messenger')+'.webp")');el.setAttribute('role','dialog');el.setAttribute('aria-label','戰鬥');
  el.innerHTML='<header><div><small>'+esc(t.regionName)+' · '+ARCH[archOf(t)].name+(b.mod?' · '+MODS[b.mod].name:'')+(b.tactic&&b.tactic!=='none'?' · 戰術 '+TACTICS[b.tactic].name:'')+'</small><b>'+KIND[t.kind]+' Lv'+t.level+'</b></div><span class="cq-round" data-round>第 1 回合</span></header>'
   +'<div class="cq-arena"><div class="cq-side is-ally">'+b.allies.map((u,k)=>fighterHtml(u,'a',k,u.hp,u.hp)).join('')+'</div><div class="cq-side is-foe">'+b.foes.map((u,k)=>fighterHtml(u,'d',k,u.hp,u.max)).join('')+'</div></div>'
   +'<footer><button data-cq-speed>'+(ui.speed===2?'2×':'1×')+'</button><button data-cq-skip>跳過</button></footer><div class="cq-result" hidden></div>';
  root.append(el);
  mountFigs(el);
  const slot=k=>el.querySelector('[data-f="'+k+'"]'),max={},cur={};
  b.allies.forEach((u,k)=>{max['a'+k]=u.hp;cur['a'+k]=u.hp});b.foes.forEach((u,k)=>{max['d'+k]=u.max;cur['d'+k]=u.hp});
  const setHp=(key,hp)=>{cur[key]=hp;const s=slot(key);if(!s)return;s.querySelector('.cq-fhp i').style.width=Math.max(0,hp/max[key]*100).toFixed(1)+'%';s.classList.toggle('is-down',hp<=0)};
  const pop=(key,text,cls)=>{const s=slot(key);if(!s)return;const n=document.createElement('span');n.className='cq-pop '+(cls||'');n.textContent=text;s.append(n);setTimeout(()=>n.remove(),1100)};
  const groups=[];for(const e of b.res.events){const g=groups[groups.length-1];if(g&&g.r===e.r&&g.side===e.side)g.list.push(e);else groups.push({r:e.r,side:e.side,list:[e]})}
  let stopped=false,done=false;const timers=new Set();const sp=()=>ui.speed===2?2:1;
  const later=(fn,ms)=>new Promise(res=>{const id=setTimeout(()=>{timers.delete(id);if(!stopped)fn?.();res()},ms);timers.add(id)});
  function strike(e){
   if(e.side==='r'){setHp('d'+e.t,e.hp);pop('d'+e.t,'+'+e.heal,'is-heal');return}
   const from=(e.side==='a'?'a':'d')+e.a,to=(e.side==='a'?'d':'a')+e.t,fs=slot(from);if(!fs)return;
   fs.classList.remove('is-atk');void fs.offsetWidth;fs.classList.add('is-atk');
   const sid=fs.querySelector('.cq-fig').dataset.spine;let ms=sid?window.FrontierEnemySpine.attack(sid,'cq'+from):0;if(!ms)ms=240;
   later(()=>{const ts=slot(to);if(ts){ts.classList.remove('is-hit');void ts.offsetWidth;ts.classList.add('is-hit')}
    setHp(to,e.hp);pop(to,(e.kind==='chase'?'追擊 ':'')+e.d.toLocaleString(),e.pierce?'is-pierce':e.side==='a'?'is-out':'is-in');
    if(e.kind==='taunt')pop(to,'嘲諷','is-tag');if(e.pierce)pop(to,'破綻','is-tag is-green');
    if(e.reflect)pop(from,'反彈 '+e.reflect,'is-in is-low');if(e.heal)pop(from,'+'+e.heal,'is-heal');if(e.ahp!=null)setHp(from,e.ahp)},Math.min(900,ms)/sp());
  }
  function finish(){
   if(done)return;done=true;stopped=true;for(const id of timers)clearTimeout(id);
   b.allies.forEach((u,k)=>setHp('a'+k,b.res.A[k]));b.foes.forEach((u,k)=>setHp('d'+k,b.res.D[k]));
   el.querySelector('[data-round]').textContent='共 '+b.res.rounds+' 回合';
   const box=el.querySelector('.cq-result');box.hidden=false;box.className='cq-result '+(b.win?'is-win':'is-lose');
   box.innerHTML='<b>'+(b.defend?(b.win?'擊退反撲':'迎擊失利'):b.win?'佔領成功':'攻勢受挫')+'</b><button class="is-primary" data-cq-result>查看戰果</button>';
   el.querySelector('footer').hidden=true;
  }
  (async()=>{await later(null,500/sp());for(const g of groups){if(stopped)return;el.querySelector('[data-round]').textContent='第 '+(g.r+1)+' 回合';
   g.list.forEach((e,k)=>later(()=>strike(e),k*170/sp()));await later(null,(g.list.length*170+700)/sp())}
   if(!stopped)finish()})();
  battleRun={el,stop(){stopped=true;for(const id of timers)clearTimeout(id);el.remove();battleRun=null},finish};
 }
 function choiceHtml(c){return '<div class="cq-choice"><h4>戰地補給 · 三選一</h4>'+c.opts.map(k=>'<button data-cq-choose="'+k+'"><b>'+CHOICES[k].name+'</b><span>'+esc(choiceText(c,k))+'</span></button>').join('')+'</div>'}
 function reportPanel(){
  const r=lastBattle;if(!r)return;battleRun?.stop();const t=tileOf(r.tile),alive=r.res.A.filter(h=>h>0).length;
  let h='<div class="cq-report '+(r.win?'is-win':'is-lose')+'"><div class="cq-banner">'+(r.defend?(r.win?'擊退反撲':'迎擊失利'):r.win?'佔領成功':'攻勢受挫')+'</div>'
   +'<div class="cq-vs"><div><small>回合</small><b>'+r.res.rounds+'</b></div><span>·</span><div><small>我方存活</small><b>'+alive+'/'+r.allies.length+'</b></div><span>·</span><div><small>守軍殘存</small><b>'+(r.win?0:r.remain)+'%</b></div></div>';
  if(r.perks?.length)h+='<ul class="cq-perks">'+r.perks.map(p=>'<li>'+esc(p)+'</li>').join('')+'</ul>';
  h+='<p class="cq-note cq-econ-note">損失兵力 '+fmtN(r.lost||0)+(r.lost?'（徵兵約需糧草 '+fmtN(r.recruitCost)+'）':'')+(r.loot&&(r.loot.food||r.loot.build)?'<br>繳獲：糧草 +'+fmtN(r.loot.food)+'、建材 +'+fmtN(r.loot.build):'')+'</p>';
  if(r.hurt?.length)h+='<p class="cq-note cq-hurt-note">兵力歸零（徵兵後才能再戰）：'+r.hurt.map(esc).join('、')+'</p>';
  if(r.choice&&state()?.choice)h+=choiceHtml(state().choice);
  if(r.win){if(!r.defend&&r.first===false)h+='<p class="cq-note">此地的首次佔領獎勵已領取；本次保留征拓物資繳獲與符合條件的懸賞。</p>';if(r.bounty)h+='<p class="cq-note cq-bounty-note">今日懸賞達成！</p>';h+=gainsHtml(r.gains);if(r.opps.length)h+='<button class="cq-wide is-primary" data-cq-panel="opps">出現捕獲機會 →</button>'}
  else h+=r.defend?'<p class="cq-note">反撲仍在持續，可換其他分隊再次迎擊。</p>':'<p class="cq-note">守軍保留剩餘生命（每小時回復 25%），可換其他分隊接力進攻。糧草消耗 '+r.cost+'。</p>';
  h+='<button class="cq-wide" data-cq-replay>重播戰鬥</button>';
  overlay('作戰報告 · '+KIND[t.kind]+' Lv'+t.level,h+'</div>');
 }
 function buildPanel(tileId){
  const s=state(),t=tileOf(tileId),o=s.owned[tileId];
  if(o.b){const d=BUILD[o.b];overlay(d.name,'<div class="cq-build-head">'+buildBadge(d)+'<p>'+d.desc+'</p></div><button class="cq-wide is-danger" data-cq-demolish="'+tileId+'">拆除（不退還建材）</button>');return}
  const list=Object.entries(BUILD).filter(([,d])=>d.where(t)).map(([key,d])=>{const count=Object.values(s.owned).filter(x=>x.b===key).length,lock=d.hq&&s.hq<d.hq?'需前哨 Lv'+d.hq:d.max&&count>=d.max?'已達上限':'';return '<article class="cq-build"><header>'+buildBadge(d)+'<b>'+d.name+'</b>'+(d.max?'<small>'+count+'/'+d.max+'</small>':'')+'</header><p>'+d.desc+'</p>'+resCostHtml(d.cost)+'<button class="is-primary" data-cq-do-build="'+tileId+'" data-cq-type="'+key+'" '+(lock||!affordNow(d.cost)?'disabled':'')+'>'+(lock||'建設')+'</button></article>'}).join('');
  overlay('建設 · '+KIND[t.kind],list,true);
 }
 function stationPanel(tileId){
  const s=state(),unlocked=HQ[s.hq-1].squads;
  overlay('駐紮資源點','<p class="cq-note">駐紮分隊無法出擊，但每名成員使此地產量 +10%。</p>'+s.squads.slice(0,unlocked).map(q=>{const info=squadInfo(q),here=q.station===tileId;return '<article class="cq-attack-row"><div><b>'+esc(q.name)+'</b><small>'+info.members.length+' 人'+(q.station&&!here?' · 駐紮他處':'')+'</small></div><button '+(here?'data-cq-unstation="'+q.id+'"':'class="is-primary" data-cq-set-station="'+tileId+'" data-cq-squad="'+q.id+'"')+' '+(!info.members.length?'disabled':'')+'>'+(here?'撤回':'駐紮')+'</button></article>'}).join(''));
 }
 function helpHtml(){
  return '<div class="cq-help"><p>以收容個體組成分隊，從中央的<b>收容前哨</b>向外擴張。只能攻擊與領地<b>相鄰</b>的地塊；越往外圍等級越高，地區也從切爾諾伯格一路延伸到大炎。</p>'
  +'<h4>核心循環</h4><p><b>佔地 → 產出糧草與建材 → 徵兵、建設 → 打更高級的地</b>。征拓的資源只在本模式流通；龍門幣與主模式材料是帶回羅德島的「上繳」。</p><ul class="cq-klist"><li><b>產出</b>：每塊領地每小時自動產出糧草與建材（一般地塊偏糧草、資源點偏建材，等級越高越多），存進糧倉，上限 '+STORE_BASE+'，糧倉每級 +'+STORE_STEP+'。</li><li><b>出征</b>：消耗糧草，地塊等級 ×10（據點 150）；勝利會繳獲糧草與建材。</li><li><b>兵力</b>：生命就是兵力。戰鬥中損失的生命就是損失的兵力；兵力越少攻擊越低（最低 50%），歸零就不能出戰。用糧草<b>徵兵</b>補回（每兵 0.05 糧草，補給站每座 −10%）。</li><li><b>內政</b>：用建材與糧草升級收容前哨（領地上限、分隊數、設施上限）、糧倉、屯田、工坊、兵營（兵力上限 +8%/級）。</li><li><b>領地設施</b>：用建材在地塊上建造前哨站、堡壘、採集站、收容誘捕器、補給站。</li></ul>'
  +'<h4>與羅德島的循環</h4><ul class="cq-klist"><li><b>遠征 → 征拓</b>：遠征捕獲的敵人是分隊兵源；每次完成主模式遠征（灰域與模擬作戰除外）都會送來後勤補給（糧草、建材），成功時再帶回該地區 48 小時的前線情報（守軍生命 −20%、攻擊 −10%）。想打哪一區，就先去那一區遠征。</li><li><b>基建 → 征拓</b>：加工站做的碳、碳素、加固建材可以調撥成征拓建材；龍門幣每天可採購 5 次糧草。</li><li><b>征拓 → 羅德島</b>：每個立足地區每天送回中級作戰紀錄 ×2 與白階收容裝置 ×1，每座敵方據點再送高級作戰紀錄 ×1；一般地塊與資源點持續上繳龍門幣和材料。作戰紀錄讓幹員變強，收容裝置讓遠征捕獲更多敵人。</li></ul>'
  +'<h4>戰鬥：生命 × 攻擊 × 防禦</h4><p>每個個體只有<b>生命、攻擊、防禦</b>三項數值，來自「性格」與「種族值」，與主模式技能、原作數值、稀有度無關——喜歡哪隻就帶哪隻。基礎 1000／200／80，乘上性格配比、資質基準（種族值 1 為 100%，每點 +5%）、征戰階級（每階 +6%）、好感（最多 +20%）與收容前哨（每級 +5%）。</p>'
  +'<p>出擊後自動進行回合制戰鬥：我方依序攻擊最前方的守軍，之後守軍反擊。傷害與主模式物理傷害相同：<b>攻擊 − 防禦，最低為攻擊的 5%</b>。15 回合內全滅守軍即佔領；否則撤退，守軍保留剩餘生命。</p>'
  +'<ul class="cq-plist">'+PERSONALITIES.map(p=>'<li>'+pchip(p.id)+'<b>'+p.role+'</b><span>'+p.desc+'<small>生命 ×'+p.stat.hp+' · 攻擊 ×'+p.stat.atk+' · 防禦 ×'+p.stat.def+'</small></span></li>').join('')+'</ul>'
  +'<p>五名成員性格各不相同時觸發<b>五性俱全</b>：全員攻擊 +10%。守軍分為均衡、重甲、群集、強攻四種，出擊前可查看編成，選擇克制的性格。</p>'
  +'<h4>站位</h4><p>分隊第 1 位站<b>前排</b>：守軍總是攻擊最前方的存活成員（隊中有護群時改打護群）。在分隊編成點選成員可前移／後移。</p>'
  +'<h4>戰術（出擊時選一種）</h4><ul class="cq-klist">'+Object.values(TACTICS).map(x=>'<li><b>'+x.name+'</b>'+x.desc+'</li>').join('')+'</ul>'
  +'<h4>守軍詞綴</h4><p>Lv3 以上的地塊約半數帶有一個詞綴（敵方據點必定有），地圖上以地塊左下的彩色圓點標示。詞綴地塊首次佔領額外 +50% 龍門幣。</p><ul class="cq-klist">'+Object.values(MODS).map(x=>'<li><b style="color:'+x.color+'">'+x.name+'</b>'+x.desc+'——'+x.tip+'。</li>').join('')+'</ul>'
  +'<h4>戰地補給</h4><p>勝利後有機會（遺跡與據點必定）從三個選項中挑一個：糧草、建材、補滿兵員、龍門幣、材料、偵察或下一戰士氣 +20%。</p>'
  +'<h4>敵勢反撲</h4><p>領地達 6 格後，每 6 小時會有一格邊境地塊遭到反撲（地圖紅色「!」）。反撲期間該地的糧草、建材與上繳全部暫停；派分隊<b>迎擊</b>（糧草＝等級 ×8，對手為該地原守軍滿編再加 1 名），獲勝可恢復產出並取得獎勵。12 小時內未擊退則期間產出流失，但不會失去地塊。</p>'
  +'<h4>前線網路</h4><p>荒域分為 13 個地區：收容前哨周圍是切爾諾伯格，內圈與外圈各 6 區，地圖上以白線分界。每區依佔領格數與建設數分三級：</p><ul class="cq-klist"><li><b>立足</b>佔領 '+CONTROL+' 格：全分隊獲得該區加成（攻擊、生命、防禦或糧草產量，可疊加），並開通前線補給線。</li><li><b>前線據點</b>佔領約 1/4 可通行地塊＋建設 1 座：羅德島遠征該地區遇到危急情況時，可在「不期而遇」事件向據點求援（每局 1 次）。</li><li><b>區域網路</b>佔領約一半＋建設 3 座：求援每局 2 次、費用較低，並多一種求援方式。</li></ul><p><b>前線求援不是固定加成</b>：只有符合情況時才會出現，選了就放棄該事件原本的選項，費用從征拓的糧草／建材扣除。</p><ul class="cq-klist"><li><b>傷員後送</b>有幹員生命低於 50%：存活幹員恢復 25%（網路 35%）最大生命；糧草 200（網路 120）。</li><li><b>據點工兵處理環境</b>地區環境負擔已需要處理：緩解一次；建材 150（網路 90）。</li><li><b>調派駐紮分隊</b>區域網路，且有征拓分隊駐紮在該區：下一場戰鬥全隊開場護盾；糧草 100，該分隊結束駐紮。</li></ul><p>領地上限有限，要在「每區都立足」與「把常跑的地區經營成網路」之間取捨；征拓存下的糧草建材，也就是遠征時的後備。</p>'
  +'<h4>地塊</h4><ul class="cq-klist"><li><b>資源點</b>持續產出材料，等級越高稀有度越高（綠→藍→銀→金），★為富礦。</li><li><b>稀有捕獲點</b>佔領後可用收容裝置捕獲該地物種，閃光／色違機率高於遠征。</li><li><b>遺跡</b>一次性獎勵。</li><li><b>敵方據點</b>位於六個角落的 ★10 地塊。</li><li><b>山嶺</b>不可通行；灰色「?」為未偵察區域。</li></ul>'
  +'<h4>消耗戰</h4><p>未能佔領時守軍保留剩餘生命，每小時回復 25%，可多隊輪番進攻。</p>'
  +'<h4>上繳主模式</h4><p>一般地塊產出龍門幣、資源點產出主模式材料，最多累積 24 小時，按「收取」領取。領地滿了可放棄低級地塊，把位置留給高級地。</p>'
  +'<h4>任務與懸賞</h4><p>「任務」列出 16 個一次性征拓目標，達成後領取龍門幣、材料、收容裝置等獎勵。每天會在可出擊的地塊中指定一格<b>今日懸賞</b>（地圖上標「懸」），攻下時額外獲得獎勵；點右上角的懸賞標籤可直接跳到該地塊。</p></div>';
 }
 /* ----- 事件 ----- */
 async function run(p,after){const ok=await p;if(!root?.isConnected)return ok;refreshHud();revealCache=null;dirty=true;schedule();if(sel)sheet();if(ok&&after)after();return ok}
 function onClick(e){
  const el=e.target.closest?.('[data-cq-back],[data-cq-panel],[data-cq-close],[data-cq-close-sheet],[data-cq-collect],[data-cq-attack],[data-cq-go],[data-cq-squad-tab],[data-cq-slot],[data-cq-add],[data-cq-filter],[data-cq-sort],[data-cq-auto],[data-cq-hq],[data-cq-capture],[data-cq-release],[data-cq-build],[data-cq-do-build],[data-cq-demolish],[data-cq-abandon],[data-cq-station],[data-cq-set-station],[data-cq-unstation],[data-cq-open],[data-cq-claim],[data-cq-locate],[data-cq-bounty],[data-cq-replay],[data-cq-skip],[data-cq-speed],[data-cq-result],[data-cq-raid],[data-cq-choose],[data-cq-recruit],[data-cq-fac],[data-cq-transfer],[data-cq-buyfood],[data-cq-slotsel],[data-cq-move],[data-cq-tactic]');
  if(!el)return;const d=el.dataset;
  if('cqOpen'in d){e.preventDefault();openPage();return}
  if(!root?.isConnected||!root.contains(el))return;
  if('cqBack'in d){go('home');return}
  if('cqClose'in d){closeOverlay();return}
  if('cqCloseSheet'in d){select(null);return}
  if(d.cqPanel){panel(d.cqPanel);return}
  if('cqCollect'in d){run(collectAll(),()=>{overlay('收取領地產出',lastCollect?.length?gainsHtml(lastCollect):'<p class="cq-note">目前沒有可收取的產出（未滿 1 單位的部分會保留累積）。</p>')});return}
  if(d.cqAttack){attackPanel(d.cqAttack);return}
  if(d.cqGo){el.disabled=true;run(attack(d.cqGo,d.cqSquad,ui.tactic||'none'),()=>{closeOverlay();playBattle()});return}
  if('cqReplay'in d){closeOverlay();playBattle();return}
  if('cqSkip'in d){battleRun?.finish();return}
  if('cqSpeed'in d){ui.speed=ui.speed===2?1:2;try{localStorage.setItem('cq-speed',ui.speed)}catch{}el.textContent=ui.speed===2?'2×':'1×';return}
  if('cqResult'in d){reportPanel();return}
  if(d.cqTactic){ui.tactic=d.cqTactic;attackPanel(ui.attackTile);return}
  if(d.cqSquadTab){ui.squad=+d.cqSquadTab;ui.slotSel=null;panel('squads');return}
  const q=state()?.squads[ui.squad];
  if(d.cqSlotsel){const k=+d.cqSlotsel;ui.slotSel=ui.slotSel===k?null:k;panel('squads');return}
  if(d.cqMove){const k=ui.slotSel,dir=+d.cqMove;run(moveMember(q.id,k,dir),()=>{const n=state()?.squads[ui.squad]?.members.length||1;ui.slotSel=clamp(k+dir,0,n-1);panel('squads')});return}
  if(d.cqSlot){ui.slotSel=null;run(setMember(q.id,+d.cqSlot,null),()=>panel('squads'));return}
  if(d.cqAdd){if(q.members.length>=SIZE){toast('分隊已滿 5 人，請先移出成員。');return}run(setMember(q.id,q.members.length,d.cqAdd),()=>panel('squads'));return}
  if(d.cqFilter){ui.filter=d.cqFilter;panel('squads');return}
  if('cqSort'in d){ui.sort=ui.sort==='total'?'name':'total';panel('squads');return}
  if(d.cqAuto){run(autoFill(d.cqAuto),()=>panel('squads'));return}
  if(d.cqClaim){el.disabled=true;run(claimGoal(d.cqClaim),()=>{panel('goals');if(lastClaim?.length)toast('已領取任務獎勵。')});return}
  if('cqLocate'in d){focus('0,0');return}
  if('cqRaid'in d){const r=state()?.raid;if(r?.tile)focus(r.tile);return}
  if(d.cqChoose){el.disabled=true;run(choose(d.cqChoose),()=>{const c=lastChoice;closeOverlay();toast('戰地補給：'+CHOICES[c.k].name+(c.gains.length?'，已入帳。':'。'));if(c.k==='scout'){revealCache=null;dirty=true;schedule()}});return}
  if(d.cqRecruit){el.disabled=true;run(recruit(d.cqRecruit),()=>{toast('徵兵完成：兵力 +'+fmtN(lastRecruit)+'。');if(ui.panel==='attack')attackPanel(ui.attackTile);else panel('squads')});return}
  if(d.cqTransfer){el.disabled=true;run(transfer(d.cqTransfer,'cqAll'in d),()=>{panel('link');toast('調撥完成：建材 +'+fmtN(lastTransfer)+'。')});return}
  if('cqBuyfood'in d){el.disabled=true;run(buyFood(),()=>{panel('link');toast('採購完成：糧草 +'+BUY.food+'。')});return}
  if(d.cqFac){el.disabled=true;const k=d.cqFac;run(upgradeFac(k),()=>{panel('hq');toast(FAC[k].name+'已升級。')});return}
  if('cqBounty'in d){const b=state()?.bounty;if(b?.tile)focus(b.tile);return}
  if('cqHq'in d){run(upgradeHq(),()=>{panel('hq');toast('收容前哨已升級。')});return}
  if(d.cqCapture){el.disabled=true;run(tryCapture(d.cqCapture,d.cqDevice),()=>{const r=lastCapture;if(r?.ok){const u=FrontierCapture.units[r.species];overlay('收容成功','<div class="cq-caught"><img src="assets/'+u.image+'.png" alt=""><b>'+esc(u.name)+(r.variant?' · '+FrontierVariants.label(r.variant):'')+'</b><p>已送往收容管理場，可立即編入分隊。</p>'+(()=>{const i=instanceMap().get(r.uid);if(!i)return'';const t=traitsOf(i);return '<div class="cq-caught-traits">'+pchip(t.personality)+pips(t.total)+'</div>'})()+'</div><button class="cq-wide" data-cq-panel="opps">返回捕獲機會</button>')}else{toast(r?.fled?'個體掙脫並逃離了。':'收容失敗，還剩 1 次機會。');panel('opps')}});return}
  if(d.cqRelease){run(releaseOpp(d.cqRelease),()=>panel('opps'));return}
  if(d.cqBuild){buildPanel(d.cqBuild);return}
  if(d.cqDoBuild){run(build(d.cqDoBuild,d.cqType),()=>{closeOverlay();toast('建設完成。')});return}
  if(d.cqDemolish){run(demolish(d.cqDemolish),()=>{closeOverlay()});return}
  if(d.cqAbandon){const t=tileOf(d.cqAbandon);overlay('放棄地塊','<p>放棄 '+KIND[t.kind]+' Lv'+t.level+'？地上的設施與未收取產出都會消失，之後可再次攻佔。</p><button class="cq-wide is-danger" data-cq-confirm-abandon="'+t.id+'">確認放棄</button>');root.querySelector('[data-cq-confirm-abandon]').onclick=()=>run(abandon(t.id),()=>{closeOverlay();select(null)});return}
  if(d.cqStation){stationPanel(d.cqStation);return}
  if(d.cqSetStation){run(station(d.cqSquad,d.cqSetStation),()=>{closeOverlay()});return}
  if(d.cqUnstation){run(station(d.cqUnstation,null),()=>{closeOverlay()});return}
 }
 document.addEventListener('click',onClick);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&root?.isConnected){if(battleRun?.el.isConnected&&battleRun.el.querySelector('.cq-result').hidden){battleRun.finish();return}if(ui.panel||!root.querySelector('[data-cq-overlay]').hidden)closeOverlay();else if(sel)select(null)}});
 addEventListener('resize',()=>{if(root?.isConnected){dirty=true;schedule()}});
 async function openPage(){
  ensureCss();
  if(db.conquest&&db.conquest.mapV!==2)await FrontierRuntime.perform('conquest:mapv2',()=>{ensure();return true});if(!db.conquest){const ok=await FrontierRuntime.perform('conquest:init',()=>{ensure();return true});if(!ok&&!db.conquest)return}
  FrontierRuntime.view(()=>go('conquest'));
 }
 /* ----- 首頁入口（不改動首頁模組，以觀察器補上按鈕） ----- */
 function injectHome(){
  if(typeof page==='undefined'||page!=='home')return;const yardBtn=document.querySelector('[data-home20-yard]');if(!yardBtn||document.querySelector('[data-cq-open]'))return;
  const row=yardBtn.closest('.home20-pair');if(!row)return;ensureCss();
  const wrap=document.createElement('div');wrap.className='home20-pair cq-home-row';wrap.innerHTML='<button class="home20-tile cq-home-tile" data-cq-open>'+icon.map+'<span><b>荒域征拓</b><small>DOMAIN CONQUEST</small></span><i aria-hidden="true">↗</i></button>';
  row.after(wrap);
 }
 new MutationObserver(()=>injectHome()).observe(document.querySelector('#app')||document.body,{childList:true,subtree:true});
 const prior=render;render=function(){
  if(page==='conquest'){document.body.classList.add('cq-mode');document.body.classList.remove('yard-mode');ensureCss();if(!db.conquest?.res){ensure()}if(root?.isConnected){nav();refreshHud();dirty=true;schedule();return}nav();$('#app').innerHTML=view();mount();return}
  if(root){clearInterval(ticker);root=null;canvas=null;sel=null;ui.panel=null}
  document.body.classList.remove('cq-mode');prior();injectHome();
 };
 /* 存檔驗證：只檢查本模式自己的結構 */
 const oldValid=validSave;validSave=function(v){
  if(!oldValid(v))return false;const c=v.conquest;if(!c)return true;
  if(c.version!==1||!Number.isInteger(c.seed)||!Number.isInteger(c.hq)||c.hq<1||c.hq>HQ.length||!c.owned||typeof c.owned!=='object'||!c.owned['0,0'])return false;
  if(!Array.isArray(c.squads)||c.squads.length!==SQUAD_NAMES.length)return false;
  const seen=new Set();for(const q of c.squads){if(!Array.isArray(q.members)||q.members.length>SIZE)return false;for(const uid of q.members){if(typeof uid!=='string'||seen.has(uid))return false;seen.add(uid)}if(!(q.st>=0&&q.st<=STA_MAX))return false}
  if(c.goals!==undefined&&(typeof c.goals!=='object'||c.goals===null||Array.isArray(c.goals)))return false;
  if(c.bounty!==undefined&&(typeof c.bounty!=='object'||c.bounty===null||typeof c.bounty.day!=='string'||(c.bounty.tile!==null&&typeof c.bounty.tile!=='string')))return false;
  if(c.res!==undefined&&(typeof c.res!=='object'||c.res===null||!Number.isFinite(c.res.food)||!Number.isFinite(c.res.build)||c.res.food<0||c.res.build<0))return false;
  if(c.troops!==undefined&&(typeof c.troops!=='object'||c.troops===null||Array.isArray(c.troops)))return false;
  if(c.link!==undefined&&(typeof c.link!=='object'||c.link===null||!Number.isFinite(c.link.seen)||typeof c.link.intel!=='object'||!Array.isArray(c.link.recent)))return false;
  if(c.fac!==undefined&&(typeof c.fac!=='object'||c.fac===null||Array.isArray(c.fac)))return false;
  if(c.raid!=null&&(typeof c.raid!=='object'||typeof c.raid.tile!=='string'||!Number.isFinite(c.raid.until)))return false;
  if(c.choice!=null&&(typeof c.choice!=='object'||!Array.isArray(c.choice.opts)))return false;
  return Array.isArray(c.opps)&&c.opps.length<=OPP_MAX&&Array.isArray(c.log)&&Array.isArray(c.scouted);
 };
 /* ---------- 前線網路 → 羅德島遠征（v10：情境支援） ----------
    不給每局固定加成。遠征「前線據點」以上的地區時，只有遇到特定情況，「不期而遇」事件才會多出對應的支援選項；
    選了支援就放棄該事件原本的選項，並用征拓的糧草／建材或駐紮分隊支付。次數：據點每局 1、網路每局 2（開局鎖定）。模擬作戰不適用。 */
 function frontline(region){const s=state();if(!s)return{tier:0,uses:0};const x=regionControl().list.find(g=>g.id===region);const tier=x?.tier||0;return{tier,name:FRONT[tier].name,uses:[0,0,1,2][tier]}}
 const AID={
  medevac:{name:'傷員後送',need:'有幹員生命低於 50%',cost:t=>({food:t>=3?120:200}),text:t=>'據點派車接走重傷員：存活幹員恢復 '+(t>=3?35:25)+'% 最大生命'},
  relief:{name:'據點工兵處理環境',need:'地區環境負擔已需要處理',cost:t=>({build:t>=3?90:150}),text:()=>'工兵到場清理：緩解地區環境負擔'},
  garrison:{name:'調派駐紮分隊',need:'區域網路，且此區有征拓分隊駐紮',cost:()=>({food:100}),text:q=>'「'+q.name+'」離開駐地前來掩護：下一場戰鬥全隊開場護盾（便攜路障）；該分隊結束駐紮'}
 };
 function frontBar(){const r=typeof R==='function'?R():null,f=r?.cqFront,h=document.querySelector('#app .ui-route-summary');document.querySelectorAll('#app .cq-front-run').forEach(x=>x.remove());if(!f||!h||r.result||r.expedition?.regionId!==f.region)return;const d=document.createElement('div');d.className='cq-front-run';d.style.cssText='margin:0 0 6px;padding:3px 8px;border-left:3px solid '+(f.tier>=3?'#ffd000':'#0098dc')+';background:rgba(0,0,0,.35);font-size:12px;line-height:1.5;color:#cfd8dc';d.textContent='前線網路「'+FRONT[f.tier].name+'」・危急支援 '+(f.uses-f.used)+'/'+f.uses;h.insertAdjacentElement('afterend',d)}
 if(typeof render==='function'){const old=render;render=function(){const out=old.apply(this,arguments);try{frontBar()}catch(_){}return out}}
 function aidOk(r){const e=r?.event,f=r?.cqFront,A=window.FrontierAdventure;if(r?.grayDepth156||r?.recruitment144?.snapshot?.grayDepth156||!f||!A||!state()||f.used>=f.uses||!e||e.type!=='frontierEvent'||e.claimed||r.battle||r.result||r.expedition?.regionId!==f.region||['gift_choice','gift_exchange'].includes(e.id))return false;return !!(A.events?.[e.id]||A.regionalCatalog?.[r.expedition?.regionId]?.some(x=>x.id===e.id))}
 const costText=c=>[c.food?'糧草 '+c.food:'',c.build?'建材 '+c.build:''].filter(Boolean).join('、');
 function aidList(r){
  if(!aidOk(r))return[];const f=r.cqFront,s=state(),out=[],have=resNow(s);
  if((r.team||[]).some(a=>a.hp>0&&a.hp<a.max*.5))out.push({id:'medevac'});
  try{if(window.FrontierEnvironment?.needsRelief?.())out.push({id:'relief'})}catch(_){}
  if(f.tier>=3){const q=s.squads.find(q=>q.station&&q.members.length&&tileOf(q.station)?.region===f.region),st=FrontierAdventure.story?.();if(q&&st&&!st.relics?.includes('barricade'))out.push({id:'garrison',q})}
  return out.map(x=>{const c=AID[x.id].cost(f.tier);return{...x,cost:c,afford:have.food>=(c.food||0)&&have.build>=(c.build||0),text:x.id==='garrison'?AID.garrison.text(x.q):AID[x.id].text(f.tier)}});
 }
 function frontAid(id){
  const r=typeof R==='function'?R():null,x=aidList(r).find(a=>a.id===id);if(!x)return;if(!x.afford){toast('征拓的'+costText(x.cost)+'不足。');return}
  const s=state(),e=r.event,f=r.cqFront;settleRes(s);spend(s,x.cost);f.used++;
  if(id==='medevac'){const p=f.tier>=3?.35:.25;for(const a of r.team||[])if(a.hp>0){const v=Math.ceil(a.max*p);a.hp=Math.min(a.max,a.hp+(window.FrontierEnvironment?.healing?FrontierEnvironment.healing(v):v))}}
  else if(id==='relief')FrontierEnvironment.treat();
  else if(id==='garrison'){FrontierAdventure.giveRelic('barricade');x.q.station=null;logLine(s,x.q.name+' 離開駐地，支援羅德島遠征')}
  const txt='前線網路・'+AID[id].name+'：'+x.text.split('：').slice(-1)[0]+'（征拓 '+costText(x.cost)+'）';
  e.claimed=true;try{FrontierAdventure.note(e.id,txt,{choice:'cqFront:'+id})}catch(_){}try{FrontierGrid.sync();FrontierCombat.sync()}catch(_){}
  toast('PRTS｜'+txt);completeNode();
 }
 function prepNote(region){if(!state())return'';const f=frontline(region),g=regions().find(x=>x.id===region);const head='荒域征拓・'+esc(g?.name||'')+'：前線網路「'+f.name+'」';if(f.tier<2)return head+'。經營到前線據點後，遠征遇到危急情況時可向據點求援。';return head+'——傷員危急或環境惡化時，「不期而遇」事件可求援 ×'+f.uses+(f.tier>=3?'；此區有駐紮分隊時還能調派掩護':'')+'，費用由征拓糧草／建材支付。'}
 if(typeof startRun==='function'){const old=startRun;startRun=function(){const before=typeof R==='function'?R():null;const out=old.apply(this,arguments);try{const r=R();if(r&&r!==before&&!globalThis.FrontierGrayLaunch156&&!r.grayDepth156&&!r.recruitment144?.snapshot?.grayDepth156&&r.expedition&&!r.cqFront&&r.contract?.mode!=='simulation'){const f=frontline(r.expedition.regionId);if(f.tier>=2){r.cqFront={region:r.expedition.regionId,tier:f.tier,uses:f.uses,used:0};save();render()}}}catch(err){console.warn('conquest frontline',err)}return out}}
 if(typeof eventView==='function'){const old=eventView;eventView=function(){const out=old.apply(this,arguments);try{const r=R(),list=aidList(r);if(list.length&&!document.querySelector('#app .cq-front-aid')){const leave=document.querySelector('#app [onclick="FrontierAdventure.chooseRegional(\'leave\')"],#app [onclick="FrontierAdventure.select(false)"]');if(leave){const f=r.cqFront,have=resNow(state());for(const x of list){const b=document.createElement('button');b.className='cq-front-aid';b.style.cssText='border-left:3px solid '+(f.tier>=3?'#ffd000':'#0098dc');if(!x.afford)b.disabled=true;b.setAttribute('onclick',"FrontierConquest.frontAid('"+x.id+"')");b.innerHTML='<b>前線求援：'+AID[x.id].name+'</b><small>'+esc(x.text)+'。支付征拓'+costText(x.cost)+'（現有 糧草 '+fmtN(have.food)+'、建材 '+fmtN(have.build)+'）；放棄本事件其他選項，本局剩 '+(f.uses-f.used)+' 次</small>';leave.before(b)}}}}catch(err){console.warn('conquest aid',err)}return out}}
 function prepMount(){const sel=document.querySelector('#exp-region');if(!sel||!state())return;const name=document.querySelector('.atlas-copy h3')?.textContent?.trim(),region=regions().find(g=>g.name===name)?.id||sel.value;let p=document.querySelector('.cq-front-prep');if(!p){p=document.createElement('p');p.className='tiny cq-front-prep';p.style.cssText='border-left:3px solid #0098dc;padding:2px 0 2px 8px;margin:6px 0;font-size:12px;line-height:1.5;color:#cfd8dc'}const anchor=document.querySelector('.atlas-copy')||sel;if(p.previousElementSibling!==anchor)anchor.insertAdjacentElement('afterend',p);p.innerHTML=prepNote(region)}
 if(typeof prepare==='function'){const old=prepare;prepare=function(){const out=old.apply(this,arguments);try{prepMount()}catch(err){console.warn('conquest prep',err)}setTimeout(()=>{try{prepMount()}catch(_){}},0);return out}}
 if(window.FrontierRegionAtlas?.focus){const old=FrontierRegionAtlas.focus;FrontierRegionAtlas.focus=function(){const out=old.apply(this,arguments);try{prepMount()}catch(err){console.warn('conquest prep',err)}return out}}
 return{focus,refreshOps(){if(root?.isConnected){refreshHud();if(sel)sheet();if(ui.panel==='link')panel('link',true);dirty=true;schedule()}},frontline,frontAid,raidRows,pendingRaids,intelLeft,transfer,buyFood,lineDays,ctrlCount,CHOICES,choose,recruit,upgradeFac,resNow,resRate,storeCap,FAC,troopsOf,yieldOf,refreshRaid,raidOn,raidFoes,TACTICS,MODS,modOf,regionControl,withTactic,moveMember,GOALS,claimGoal,refreshBounty,aptitude,PERSONALITIES,traitsOf,unitPower,squadInfo,unitStats,garrisonNow,simulate,odds,battle:()=>lastBattle,capacity,map,tileOf,reach,revealed,pendingOf,state,ensure,attack,tryCapture,collectAll,build,abandon,upgradeHq,setMember,autoFill,station,openPage,HQ,BUILD,TERRAIN};
})();
