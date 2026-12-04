'use strict';
/* 荒域征拓（DOMAIN CONQUEST）
   收容個體組成最多五人的分隊，自「收容前哨」向外攻佔相鄰的六角地塊。
   戰力只看兩項個體資料：性格（五種，決定定位）與種族值（1–10，決定資質基準 100–145%）；
   另外只有本模式內累積的征戰經驗與好感會小幅加成。與主模式技能、原作數值、稀有度完全無關。
   設計說明：CONQUEST-DESIGN.md */
window.FrontierConquest=(()=>{
 const R_MAX=12,SIZE=5,HEX=30,SQ3=Math.sqrt(3),HOUR=3600000,STA_MAX=100,YIELD_CAP=24,OPP_MAX=10,LOG_MAX=40;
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
  {id:'bloodthirsty',name:'嗜戰',role:'突擊',color:'#ef7f5f',desc:'每名成員使分隊戰力 +8%；佔領成功後乘勝追擊，每名返還體力 4。'},
  {id:'protective',name:'護群',role:'援護',color:'#78b4e0',desc:'每名成員使出擊體力消耗 −2；攻勢受挫時對守軍的削減 +15%。'},
  {id:'cunning',name:'狡黠',role:'干擾',color:'#93d37a',desc:'每名成員使捕獲率 +5%、戰後遭遇流浪個體 +2%；1 名以上勝利後偵察周圍 3 格；2 名以上可越過一格突襲。'},
  {id:'proud',name:'孤傲',role:'單挑',color:'#c79bff',desc:'分隊每少 1 人，孤傲成員自身戰力 +15%；征戰經驗加倍。'},
  {id:'gluttonous',name:'貪食',role:'積蓄',color:'#f2c230',desc:'每名成員使戰利品 +15%、分隊體力恢復 +10%；駐紮資源點時產量再 +20%。'}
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
  plain:{name:'荒原',color:'#46554a',def:1},
  dune:{name:'沙丘',color:'#77684a',def:1.05},
  forest:{name:'密林',color:'#2e5240',def:1.1},
  ruins:{name:'城市廢墟',color:'#525963',def:1.12},
  snow:{name:'凍原',color:'#7a8b97',def:1.08},
  crystal:{name:'源石結晶區',color:'#3e3d68',def:1.18},
  mountain:{name:'險峻山嶺',color:'#24272a',def:0,block:true}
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
 function speciesPool(regionId,level){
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
  const corners=new Set(DIRS.map(([dq,dr])=>idOf(dq*R_MAX,dr*R_MAX)));
  for(let q=-R_MAX;q<=R_MAX;q++)for(let r=Math.max(-R_MAX,-q-R_MAX);r<=Math.min(R_MAX,-q+R_MAX);r++){
   const id=idOf(q,r),d=dist({q,r},{q:0,r:0});
   const t={id,q,r,d,terrain:'plain',level:0,kind:'normal'};
   const region=regs[clamp(Math.floor(Math.max(0,d-1)*regs.length/R_MAX),0,regs.length-1)];t.region=region.id;t.regionName=region.name;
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
  {cap:20,squads:3,lmd:5000,mats:[['rock',2,10],['iron',2,10]]},
  {cap:30,squads:3,lmd:15000,mats:[['device',3,8],['polyester',3,8]]},
  {cap:42,squads:4,lmd:40000,mats:[['rma',4,5],['manganese',4,5]]},
  {cap:56,squads:5,lmd:90000,mats:[['gel',5,3],['ketone',5,3]]}
 ];
 const BUILD={
  outpost:{name:'前哨站',mark:'哨',desc:'領地上限 +2。',lmd:1500,mats:[['rock',2,4],['iron',2,4]],where:t=>t.kind!=='hq'},
  fortress:{name:'堡壘',mark:'堡',desc:'領地上限 +4；可攻擊堡壘 2 格內的地塊（越過山嶺與空隙）。最多 4 座，前哨 Lv2 解鎖。',lmd:6000,mats:[['iron',3,5],['device',3,4]],where:t=>t.kind!=='hq'&&t.kind!=='resource',max:4,hq:2},
  extractor:{name:'採集站',mark:'採',desc:'此資源點產量 ×1.6。',lmd:2500,mats:[['$family',2,6]],where:t=>t.kind==='resource'},
  lure:{name:'收容誘捕器',mark:'誘',desc:'每 8 小時在此捕獲點產生 1 次捕獲機會（最多累積 2 次）。',lmd:4000,mats:[['device',3,3],['gel',3,3]],where:t=>t.kind==='capture'},
  depot:{name:'補給站',mark:'補',desc:'全分隊體力恢復 +20%（最多 3 座生效）。',lmd:3000,mats:[['sugar',3,4],['polyester',2,6]],where:t=>t.kind!=='hq'}
 };
 const RANKS=[0,10,30,60,100,150];
 const MAT_RATE=[0,1.5,.6,.25,.1,.035,.012];
 const DEVICE_TIER={white:2,green:3,blue:4,silver:5,gold:6},DEVICE_CHANCE={white:.35,green:.45,blue:.55,silver:.68,gold:.8};
 const SQUAD_NAMES=['第一分隊','第二分隊','第三分隊','第四分隊','第五分隊'];
 const state=()=>db.conquest||null;
 function blank(){
  const t=now();
  return{version:1,seed:Math.floor(roll()*2147483647)>>>0,createdAt:t,hq:1,owned:{'0,0':{since:t,c:t,carry:{},b:null}},dmg:{},
   squads:SQUAD_NAMES.map((name,k)=>({id:'s'+(k+1),name,members:[],st:STA_MAX,stAt:t,station:null})),
   vet:{},scouted:[],opps:[],log:[],stats:{wins:0,losses:0,captures:0,tiles:1}};
 }
 function ensure(){if(!db.conquest)db.conquest=blank();prune(db.conquest);return db.conquest}
 function instances(){return(db.capture?.instances||[]).filter(i=>window.FrontierCapture?.units[i.species]?.kind==='enemy')}
 function instanceMap(){return new Map(instances().map(i=>[i.uid,i]))}
 function prune(s){const live=instanceMap(),seen=new Set();for(const q of s.squads)q.members=q.members.filter(uid=>live.has(uid)&&!seen.has(uid)&&seen.add(uid));for(const q of s.squads)if(q.station&&!s.owned[q.station])q.station=null}
 function logLine(s,text){s.log.unshift({at:now(),text});if(s.log.length>LOG_MAX)s.log.length=LOG_MAX}
 const busyOf=i=>String(i.assignment||'').startsWith('expedition:')?'遠征支援中':null;

 /* ---------- 數值 ---------- */
 function rankOf(uid){const xp=state()?.vet[uid]||0;let r=0;for(let k=1;k<RANKS.length;k++)if(xp>=RANKS[k])r=k;return r}
 function affinity(i){try{return window.FrontierBaseEngine?.affinityOf(i)||0}catch{return 0}}
 const BASE_POWER=200,RANK_BONUS=.06,HQ_BONUS=.05,SPREAD=.15;
 function unitPower(i){const t=traitsOf(i);return Math.round(BASE_POWER*aptitude(t.total)*(1+rankOf(i.uid)*RANK_BONUS)*(1+Math.min(.2,affinity(i)/500)))}
 function depots(){const s=state();return Math.min(3,Object.values(s?.owned||{}).filter(o=>o.b==='depot').length)}
 function gluttons(q){const live=instanceMap();return q.members.filter(uid=>{const i=live.get(uid);return i&&traitsOf(i).personality==='gluttonous'}).length}
 function regen(q){return 12*(1+.2*depots())*(1+(q?.1*gluttons(q):0))}
 function stamina(q){return Math.min(STA_MAX,q.st+Math.max(0,now()-q.stAt)/HOUR*regen(q))}
 function settle(q){q.st=stamina(q);q.stAt=now()} /* 改變恢復速度前先結算，避免回溯套用 */
 const hqBonus=()=>HQ_BONUS*((state()?.hq||1)-1);
 function squadInfo(q){
  const live=instanceMap(),members=q.members.map(uid=>live.get(uid)).filter(Boolean),count=EMPTY_COUNT(),empty=SIZE-members.length;
  let base=0;for(const i of members){const p=traitsOf(i).personality;count[p]++;base+=unitPower(i)*(p==='proud'?1+.15*empty:1)}
  const distinct=Object.values(count).filter(Boolean).length,balanced=members.length===5&&distinct===5;
  const mult=1+.08*count.bloodthirsty+(balanced?.12:0)+hqBonus();
  return{members,count,base:Math.round(base),balanced,power:Math.round(base*mult),stamina:stamina(q),spread:SPREAD,empty};
 }
 function defFull(t){return Math.round((150+120*Math.pow(Math.max(0,t.level-1),1.35))*(TERRAIN[t.terrain].def||1))}
 function damage(id){const d=state()?.dmg[id];if(!d)return 0;return clamp(d.v-(now()-d.at)/HOUR*.5,0,.95)}
 function defNow(t){return Math.max(1,Math.round(defFull(t)*(1-damage(t.id))))}
 function cost(t,info){return Math.max(8,(t.level<=3?15:t.level<=6?20:t.level<=9?25:30)-2*(info?.count.protective||0))}
 function winChance(P,D,spread){if(P<=0)return 0;const need=D/P;return clamp((1+spread-need)/(2*spread),0,1)}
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
 function reach(t,info){
  const s=state();if(!s||!t||s.owned[t.id]||TERRAIN[t.terrain].block)return null;
  if(neighbors(t).some(n=>s.owned[n.id]))return'adjacent';
  for(const[id,o]of Object.entries(s.owned))if(o.b==='fortress'&&dist(tileOf(id),t)<=2)return'fortress';
  if(info&&info.count.cunning>=2)for(const id of Object.keys(s.owned))if(dist(tileOf(id),t)<=2)return'raid';
  return null;
 }
 function reachAny(t){const s=state();if(!s)return null;const r=reach(t,null);if(r)return r;return s.squads.slice(0,HQ[s.hq-1].squads).some(q=>reach(t,squadInfo(q))==='raid')?'raid':null}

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
 function pendingOf(id){
  const s=state(),o=s?.owned[id],t=tileOf(id);if(!o||!t)return{};
  const h=Math.min(YIELD_CAP,Math.max(0,now()-o.c)/HOUR),out={};
  for(const[k,v]of Object.entries(rateOf(t,o)))out[k]=v*h+(o.carry?.[k]||0);
  return out;
 }
 function pendingTotal(){const tot={};for(const id of Object.keys(state()?.owned||{}))for(const[k,v]of Object.entries(pendingOf(id)))tot[k]=(tot[k]||0)+v;return tot}
 function grant(gains,id,n){
  if(!(n>0))return;
  if(id==='lmd'){db.wallet.lmd=(db.wallet.lmd||0)+n}
  else if(id.startsWith('device_')){const c=window.FrontierContainment?.ensure();if(c)c.devices[id.slice(7)]=(c.devices[id.slice(7)]||0)+n}
  else if(id.startsWith('feed_')){db.capture.feed??={};db.capture.feed[id.slice(5)]=(db.capture.feed[id.slice(5)]||0)+n}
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
 let lastReport=null;
 function act(label,fn){return FrontierRuntime.perform('conquest:'+label,()=>{const s=ensure();const r=fn(s);return r===false?false:true})}
 function attack(tileId,squadId){
  return act('attack',s=>{
   const t=tileOf(tileId),q=s.squads.find(x=>x.id===squadId);if(!t||!q)throw Error('找不到地塊或分隊。');
   if(s.squads.indexOf(q)>=HQ[s.hq-1].squads)throw Error('此分隊尚未解鎖。');
   if(q.station)throw Error('分隊駐紮中，請先撤回。');
   const info=squadInfo(q);if(!info.members.length)throw Error('分隊沒有成員。');
   if(info.members.some(busyOf))throw Error('有成員正在遠征支援。');
   const how=reach(t,info);if(!how)throw Error('只能攻擊與領地相鄰的地塊。');
   if(ownedCount()>=capacity())throw Error('領地已達上限，請升級收容前哨、建設前哨站／堡壘或放棄地塊。');
   const c=cost(t,info),st=stamina(q);if(st<c)throw Error('分隊體力不足（需要 '+c+'）。');
   const full=defFull(t),D=defNow(t),factor=1+(roll()*2-1)*info.spread,dealt=Math.round(info.power*factor),win=dealt>=D;
   q.st=st-c;q.stAt=now();
   for(const i of info.members)s.vet[i.uid]=(s.vet[i.uid]||0)+(win?3:1)*(traitsOf(i).personality==='proud'?2:1);
   const gains=[],opps=[],perks=[];let scouted=false,bounty=false;
   if(win){
    s.owned[t.id]={since:now(),c:now(),carry:{},b:null,lureAt:now()};delete s.dmg[t.id];s.stats.wins++;s.stats.tiles=Math.max(s.stats.tiles||1,ownedCount());
    s.stats.maxLv=Math.max(s.stats.maxLv||0,t.level);if(t.kind==='stronghold')s.stats.strongholds=(s.stats.strongholds||0)+1;
    if(info.count.bloodthirsty){const back=Math.min(STA_MAX-q.st,4*info.count.bloodthirsty);if(back>0){q.st+=back;perks.push('嗜戰追擊：返還體力 '+Math.round(back))}}
    const greed=1+.15*info.count.gluttonous;
    if(info.count.gluttonous)perks.push('貪食積蓄：戰利品 +'+15*info.count.gluttonous+'%');
    if(s.bounty?.tile===t.id&&!s.bounty.done){bounty=true;s.bounty.done=true;s.stats.bounties=(s.stats.bounties||0)+1;grant(gains,'lmd',Math.round(500*t.level*greed));grant(gains,matId(FAMILIES[hash(s.bounty.day+t.id)%FAMILIES.length],clamp(Math.ceil(t.level/2),1,5)),2+Math.round(greed));if(roll()<.35)grant(gains,'device_'+(t.level>=7?'blue':t.level>=4?'green':'white'),1)}
    grant(gains,'lmd',Math.round(40*t.level*greed));
    if(t.kind==='resource')grant(gains,matId(t.family,t.tier),Math.max(1,Math.round(MAT_RATE[t.tier]*3*greed)));
    if(t.kind==='relic'){
     grant(gains,'lmd',Math.round(300*t.level*greed));
     const tier=clamp(Math.ceil(t.level/2),1,5),fam=FAMILIES[Math.floor(roll()*FAMILIES.length)];grant(gains,matId(fam,tier),Math.max(1,Math.round((6-tier)*greed)));
     const r=roll();if(r<.45)grant(gains,'device_'+(t.level>=7?'blue':t.level>=4?'green':'white'),1);else grant(gains,'feed_'+(t.level>=7?'silver':t.level>=4?'blue':'green'),Math.max(1,Math.round(2*greed)));
    }
    if(t.kind==='stronghold'){grant(gains,'lmd',Math.round(5000*greed));grant(gains,'device_gold',1);grant(gains,matId(FAMILIES[Math.floor(roll()*FAMILIES.length)],5),2)}
    if(t.kind==='capture'&&t.species)opps.push(makeOpp(s,t,t.species,info.count.cunning,.03,.015));
    else if(roll()<.03+.02*info.count.cunning){const pool=speciesPool(t.region,t.level);opps.push(makeOpp(s,t,pool[Math.floor(roll()*pool.length)],info.count.cunning,.01,.005,true))}
    if(info.count.cunning>=1&&!s.scouted.includes(t.id)){s.scouted.push(t.id);if(s.scouted.length>60)s.scouted.shift();scouted=true}
    logLine(s,q.name+' 佔領 '+t.regionName+' '+KIND[t.kind]+' Lv'+t.level+(bounty?'（懸賞達成）':''));
   }else{
    const chip=dealt*(.55+.15*info.count.protective)/full;
    if(info.count.protective)perks.push('護群援護：削減 +'+15*info.count.protective+'%');
    s.dmg[t.id]={v:clamp(damage(t.id)+chip,0,.95),at:now()};s.stats.losses++;
    logLine(s,q.name+' 攻勢受挫：'+KIND[t.kind]+' Lv'+t.level+'（守軍剩 '+Math.round((1-s.dmg[t.id].v)*100)+'%）');
   }
   if(info.count.proud&&info.empty)perks.push('孤傲單挑：孤傲成員戰力 +'+15*info.empty+'%');
   if(info.balanced)perks.push('五性俱全：分隊戰力 +12%');
   lastReport={tile:t.id,squad:q.id,win,power:info.power,dealt,defense:D,full,how,gains,opps:opps.map(o=>o.id),scouted,cost:c,members:info.members.map(i=>i.uid),remain:win?0:Math.round((1-s.dmg[t.id].v)*100),perks,bounty};
  });
 }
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
   lastCollect=gains;
   if(gains.length)logLine(s,'收取領地產出');
  });
 }
 function build(tileId,type){
  return act('build',s=>{
   const t=tileOf(tileId),o=s.owned[tileId],d=BUILD[type];if(!t||!o||!d)throw Error('無法在此建設。');
   if(o.b)throw Error('此地塊已有建築。');if(!d.where(t))throw Error('此地塊不能建設'+d.name+'。');
   if(d.hq&&s.hq<d.hq)throw Error('需要收容前哨 Lv'+d.hq+'。');
   if(d.max&&Object.values(s.owned).filter(x=>x.b===type).length>=d.max)throw Error(d.name+'已達上限。');
   pay(d.lmd,costRows(d,t));o.b=type;if(type==='lure')o.lureAt=now();logLine(s,'建設 '+d.name);
  });
 }
 function demolish(tileId){return act('demolish',s=>{const o=s.owned[tileId];if(!o?.b)return false;if(capacityAfter(s,tileId)<ownedCount())throw Error('拆除後領地會超過上限，請先放棄其他地塊。');o.b=null})}
 function capacityAfter(s,tileId){const b=s.owned[tileId].b;return capacity()-(b==='outpost'?2:b==='fortress'?4:0)}
 function abandon(tileId){return act('abandon',s=>{const t=tileOf(tileId);if(!s.owned[tileId]||t.kind==='hq')throw Error('收容前哨不可放棄。');delete s.owned[tileId];for(const q of s.squads)if(q.station===tileId)q.station=null;logLine(s,'放棄 '+KIND[t.kind]+' Lv'+t.level)})}
 function upgradeHq(){return act('hq',s=>{const next=HQ[s.hq];if(!next)throw Error('已達最高等級。');pay(next.lmd,next.mats.map(([f,tier,n])=>[matId(f,tier),n]));s.hq++;logLine(s,'收容前哨升級至 Lv'+s.hq)})}
 function setMember(squadId,slot,uid){
  return act('squad',s=>{
   const q=s.squads.find(x=>x.id===squadId);if(!q)return false;
   for(const x of s.squads)settle(x);
   if(uid){for(const x of s.squads)x.members=x.members.filter(m=>m!==uid);const i=instanceMap().get(uid);if(!i)throw Error('找不到此個體。');if(busyOf(i))throw Error('此個體正在遠征支援。');if(slot>=q.members.length)q.members.push(uid);else q.members[slot]=uid;q.members=q.members.slice(0,SIZE)}
   else q.members.splice(slot,1);
  });
 }
 function autoFill(squadId){
  return act('squad-auto',s=>{
   const q=s.squads.find(x=>x.id===squadId);if(!q)return false;
   settle(q);
   const used=new Set(s.squads.flatMap(x=>x.members)),pool=instances().filter(i=>!used.has(i.uid)&&!busyOf(i));
   const have=new Set(q.members.map(uid=>traitsOf(instanceMap().get(uid)).personality));
   pool.sort((a,b)=>unitPower(b)-unitPower(a));
   while(q.members.length<SIZE&&pool.length){let k=pool.findIndex(i=>!have.has(traitsOf(i).personality));if(k<0)k=0;const i=pool.splice(k,1)[0];have.add(traitsOf(i).personality);q.members.push(i.uid)}
  });
 }
 function station(squadId,tileId){
  return act('station',s=>{
   const q=s.squads.find(x=>x.id===squadId);if(!q)return false;
   if(!tileId){const old=q.station&&s.owned[q.station];if(old){old.carry=pendingOf(q.station);old.c=now()}q.station=null;return}
   const t=tileOf(tileId);if(!s.owned[tileId]||t.kind!=='resource')throw Error('只能駐紮在已佔領的資源點。');
   if(!q.members.length)throw Error('分隊沒有成員。');
   for(const x of s.squads)if(x.station===tileId)x.station=null;
   /* 先結算舊倍率，避免新駐紮倍率回溯套用 */
   const o=s.owned[tileId],p=pendingOf(tileId);o.carry=p;o.c=now();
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
  {id:'stronghold1',name:'攻陷據點',desc:'攻下 1 座敵方據點',need:1,val:s=>s.stats.strongholds||0,reward:[['lmd',20000],['device_gold',1]]},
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
 function bountyStale(s){return!!s&&(s.bounty?.day!==dayKey()||(!s.bounty.done&&s.bounty.tile&&s.owned[s.bounty.tile]))}
 function refreshBounty(){return act('bounty',s=>{if(!bountyStale(s))return false;s.bounty={day:dayKey(),tile:pickBounty(s),done:false}})}

 /* ---------- 介面 ---------- */
 let root=null,canvas=null,cam={x:0,y:0,z:1},sel=null,dirty=true,raf=0,ui={panel:null,squad:0,filter:'all',sort:'total'},pointers=new Map(),gesture=null,ticker=0;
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
  map:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M7 3.5l4 2.3v4.6L7 12.7 3 10.4V5.8zM17 3.5l4 2.3v4.6l-4 2.3-4-2.3V5.8zM12 12.2l4 2.3v4.6l-4 2.3-4-2.3v-4.6z"/></svg>'
 };
 function view(){
  return '<section class="cq" aria-label="荒域征拓"><div class="cq-stage"><canvas class="cq-map" aria-label="荒域地圖：點選地塊查看"></canvas></div>'
  +'<div class="cq-head"><button class="cq-icon-btn" data-cq-back aria-label="返回主頁">'+icon.back+'</button><div class="cq-title"><small>DOMAIN CONQUEST</small><b>荒域征拓</b></div><div class="cq-stat" data-cq-stat></div></div>'
  +'<div class="cq-float"><button class="cq-chip" data-cq-bounty hidden></button><button class="cq-icon-btn" data-cq-panel="help" aria-label="作戰說明">'+icon.info+'</button><button class="cq-icon-btn cq-locate" data-cq-locate aria-label="回到收容前哨">'+icon.locate+'</button></div>'
  +'<div class="cq-sheet" data-cq-sheet hidden></div>'
  +'<nav class="cq-bar" aria-label="征拓指令"><button data-cq-panel="squads">'+icon.squad+'<span>分隊</span></button><button data-cq-collect>'+icon.collect+'<span>收取</span><i data-cq-badge="collect" hidden></i></button><button data-cq-panel="hq">'+icon.hq+'<span>前哨</span></button><button data-cq-panel="opps">'+icon.capture+'<span>捕獲</span><i data-cq-badge="opps" hidden></i></button><button data-cq-panel="goals">'+icon.goal+'<span>任務</span><i data-cq-badge="goals" hidden></i></button><button data-cq-panel="log">'+icon.log+'<span>日誌</span></button></nav>'
  +'<div class="cq-overlay" data-cq-overlay hidden></div></section>';
 }
 function ensureCss(){if(document.querySelector('link[data-cq-css]'))return;const l=document.createElement('link');l.rel='stylesheet';l.href='frontier-conquest.css?v='+CSS_V;l.dataset.cqCss='';document.head.append(l)}
 const CSS_V='cq4';
 function mount(){
  root=document.querySelector('.cq');if(!root)return;
  const navTop=document.querySelector('#nav')?.getBoundingClientRect().top;if(navTop>0&&navTop<innerHeight)root.style.bottom=(innerHeight-navTop)+'px';
  canvas=root.querySelector('.cq-map');
  const h=tileOf(sel||'0,0')||tileOf('0,0');const p=px(h);cam={x:p.x,y:p.y,z:cam.z||1};
  bindCanvas();refreshHud();dirty=true;schedule();
  clearInterval(ticker);ticker=setInterval(()=>{if(!root?.isConnected){clearInterval(ticker);return}refreshHud();if(sel)sheet();if(ui.panel==='squads'||ui.panel==='hq')panel(ui.panel,true)},30000);
 }
 const px=t=>({x:HEX*SQ3*(t.q+t.r/2),y:HEX*1.5*t.r});
 function fromPx(x,y){const q=(SQ3/3*x-y/3)/HEX,r=(2/3*y)/HEX;let rx=Math.round(q),rz=Math.round(r),ry=Math.round(-q-r);const dx=Math.abs(rx-q),dz=Math.abs(rz-r),dy=Math.abs(ry+q+r);if(dx>dy&&dx>dz)rx=-ry-rz;else if(dz>dy)rz=-rx-ry;return idOf(rx,rz)}
 function schedule(){if(!raf&&root?.isConnected)raf=requestAnimationFrame(()=>{raf=0;if(dirty){dirty=false;draw()}})}
 function hexPath(c,x,y,s){c.beginPath();for(let k=0;k<6;k++){const a=Math.PI/180*(60*k-30);const X=x+s*Math.cos(a),Y=y+s*Math.sin(a);k?c.lineTo(X,Y):c.moveTo(X,Y)}c.closePath()}
 function draw(){
  if(!canvas?.isConnected)return;const s=state();if(!s)return;
  const dpr=Math.min(2,devicePixelRatio||1),W=canvas.clientWidth,H=canvas.clientHeight;if(!W||!H)return;
  if(canvas.width!==Math.round(W*dpr)||canvas.height!==Math.round(H*dpr)){canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr)}
  const c=canvas.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle='#0a1014';c.fillRect(0,0,W,H);
  const z=cam.z,ox=W/2-cam.x*z,oy=H/2-cam.y*z,rev=revealed(),size=HEX*z,attackable=new Set();
  for(const t of map().values())if(rev.has(t.id)&&!s.owned[t.id]&&reachAny(t))attackable.add(t.id);
  c.save();c.translate(ox,oy);c.scale(z,z);
  /* 背景網格氛圍 */
  for(const t of map().values()){
   const p=px(t),sx=ox+p.x*z,sy=oy+p.y*z;if(sx<-size*2||sx>W+size*2||sy<-size*2||sy>H+size*2)continue;
   const seen=rev.has(t.id),own=!!s.owned[t.id],ter=TERRAIN[t.terrain];
   hexPath(c,p.x,p.y,HEX-1.2);
   c.fillStyle=seen?ter.color:'#151c21';c.fill();
   if(!seen){c.fillStyle='rgba(255,255,255,.03)';c.fill()}
   if(seen&&t.terrain==='mountain'){c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.moveTo(p.x-14,p.y+9);c.lineTo(p.x-4,p.y-9);c.lineTo(p.x+3,p.y+1);c.lineTo(p.x+8,p.y-5);c.lineTo(p.x+15,p.y+9);c.closePath();c.fill()}
   if(own){hexPath(c,p.x,p.y,HEX-1.2);c.fillStyle='rgba(76,196,230,.28)';c.fill();c.strokeStyle='#4cc4e6';c.lineWidth=2;hexPath(c,p.x,p.y,HEX-3);c.stroke()}
   else if(attackable.has(t.id)){c.save();c.setLineDash([5,4]);c.strokeStyle='rgba(242,194,48,.85)';c.lineWidth=1.6;hexPath(c,p.x,p.y,HEX-3);c.stroke();c.restore()}
   if(seen)glyph(c,t,p,s,z);
   else if(z>.55){c.fillStyle='rgba(150,175,190,.25)';c.font='600 13px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('?',p.x,p.y)}
   const dmg=!own&&seen?damage(t.id):0;if(dmg>0){c.strokeStyle='#ef6a6a';c.lineWidth=3;c.beginPath();c.arc(p.x,p.y,HEX*.62,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-dmg));c.stroke()}
   if(seen&&!own&&s.bounty?.tile===t.id&&!s.bounty.done){c.save();c.shadowColor='#f2c230';c.shadowBlur=12;c.strokeStyle='#f2c230';c.lineWidth=2.5;hexPath(c,p.x,p.y,HEX-2);c.stroke();c.restore();c.fillStyle='#f2c230';c.beginPath();c.arc(p.x+15,p.y-15,7,0,7);c.fill();c.fillStyle='#14181c';c.font='700 9px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('懸',p.x+15,p.y-14.5)}
   if(sel===t.id){c.strokeStyle='#fff';c.lineWidth=3;hexPath(c,p.x,p.y,HEX-1.5);c.stroke()}
  }
  /* 駐紮分隊旗標 */
  for(const q of s.squads){if(!q.station)continue;const t=tileOf(q.station);if(!t)continue;const p=px(t);c.fillStyle='#4cc4e6';c.beginPath();c.moveTo(p.x+9,p.y-20);c.lineTo(p.x+9,p.y-8);c.stroke();c.fillRect(p.x+9,p.y-21,9,6)}
  c.restore();
 }
 function glyph(c,t,p,s,z){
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
  if(own?.b){c.fillStyle='#f2c230';c.fillRect(p.x-20,p.y-21,13,13);c.fillStyle='#14181c';c.font='700 9px system-ui,sans-serif';c.fillText(BUILD[own.b].mark,p.x-13.5,p.y-14)}
  if(t.level&&!TERRAIN[t.terrain].block&&z>.45){c.fillStyle=t.level>=10?'#ff8d86':'rgba(235,242,246,.85)';c.font='700 9px system-ui,sans-serif';c.fillText((t.level>=10?'★':'Lv')+t.level,p.x,p.y+18)}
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
 function select(id){sel=id;dirty=true;schedule();sheet()}
 function refreshHud(){
  if(!root?.isConnected)return;const s=state();if(!s)return;
  root.querySelector('[data-cq-stat]').innerHTML='<span>領地</span><b>'+ownedCount()+'<small>/'+capacity()+'</small></b>';
  const tot=pendingTotal(),has=Object.values(tot).some(v=>v>=1);const b=root.querySelector('[data-cq-badge="collect"]');b.hidden=!has;
  const o=root.querySelector('[data-cq-badge="opps"]');o.hidden=!s.opps.length;o.textContent=s.opps.length||'';
  const gc=claimable(s),g=root.querySelector('[data-cq-badge="goals"]');g.hidden=!gc;g.textContent=gc||'';
  const bt=root.querySelector('[data-cq-bounty]'),bo=s.bounty,bTile=bo?.tile&&tileOf(bo.tile);
  bt.hidden=!bo||bo.day!==dayKey()||(!bo.done&&!bTile);
  bt.classList.toggle('is-done',!!bo?.done);bt.innerHTML=bo?.done?'今日懸賞 ✓':bTile?'今日懸賞 · Lv'+bTile.level:'';
  if(bountyStale(s)&&!refreshing){refreshing=true;refreshBounty().finally(()=>{refreshing=false;if(root?.isConnected){refreshHud();dirty=true;schedule()}})}
 }
 let refreshing=false;
 function focus(id){const t=tileOf(id);if(!t)return;const p=px(t);cam.x=p.x;cam.y=p.y;limit();select(id)}
 function bar(v,cls=''){return '<span class="cq-bar-meter '+cls+'"><i style="width:'+clamp(v*100,0,100).toFixed(1)+'%"></i></span>'}
 function sheet(){
  const el=root?.querySelector('[data-cq-sheet]');if(!el)return;const s=state(),t=sel&&tileOf(sel);
  if(!t){el.hidden=true;el.innerHTML='';return}
  const seen=revealed().has(t.id),own=s.owned[t.id],ter=TERRAIN[t.terrain];
  let h='<header><div><small>'+esc(t.regionName)+' · '+ter.name+'</small><b>'+(seen?KIND[t.kind]:'未偵察區域')+(t.level&&!ter.block?' <em>Lv'+(seen?t.level:'?')+'</em>':'')+'</b></div><button class="cq-icon-btn" data-cq-close-sheet aria-label="關閉">✕</button></header>';
  if(ter.block){h+='<p class="cq-note">山嶺無法通行。可由堡壘或狡黠分隊的突襲越過。</p>'}
  else if(!seen){h+='<p class="cq-note">尚未偵察。佔領周邊地塊或派出含「狡黠」成員的分隊取勝後可揭露。</p>'}
  else{
   if(t.kind==='resource'){const id=matId(t.family,t.tier),r=rateOf(t,own)[id];h+='<div class="cq-res"><img src="'+matIcon(id)+'" alt=""><div><b class="cq-rar-'+t.tier+'">'+esc(matName(id))+(t.rich?' · 富礦':'')+'</b><small>產量 '+fmtRate(r)+'／小時'+(own?.b==='extractor'?'（採集站 ×1.6）':'')+'</small></div></div>'}
   if(t.kind==='capture'&&t.species){const u=FrontierCapture.units[t.species];h+='<div class="cq-res"><img src="assets/'+u.image+'.png" alt=""><div><b>'+esc(u.name)+'</b><small>佔領後獲得捕獲機會；閃光 3%／色違 1.5%</small></div></div>'}
   if(t.kind==='relic')h+='<p class="cq-note">佔領後一次性取得龍門幣、材料，以及收容裝置或飼料。</p>';
   if(t.kind==='stronghold')h+='<p class="cq-note">敵方據點：佔領後領地上限 +3，並取得金階戰略收容裝置。</p>';
   if(t.kind==='normal')h+='<p class="cq-note">一般地塊：產出少量龍門幣（'+3*t.level+'／小時），可建設設施。</p>';
   if(!own&&s.bounty?.tile===t.id&&!s.bounty.done)h+='<p class="cq-note cq-bounty-note">今日懸賞：攻下此地額外獲得 '+(500*t.level).toLocaleString()+' 龍門幣與材料，並有機會取得收容裝置。</p>';
   if(own){
    const p=pendingOf(t.id),list=Object.entries(p).filter(([,v])=>v>=.01);
    h+='<div class="cq-own"><span>已佔領</span>'+(own.b?'<b>'+BUILD[own.b].name+'</b>':'')+(list.length?'<small>待收取：'+list.map(([k,v])=>esc(k==='lmd'?'龍門幣':matName(k))+' '+(Math.floor(v*10)/10)).join('、')+'</small>':'')+'</div>';
    const station=s.squads.find(q=>q.station===t.id);if(station)h+='<p class="cq-note">'+esc(station.name)+' 駐紮中：產量 ×'+stationBoost(t.id).toFixed(2)+'</p>';
    h+='<div class="cq-actions">'+(t.kind!=='hq'?'<button data-cq-build="'+t.id+'">'+(own.b?'設施':'建設')+'</button>':'<button data-cq-panel="hq">前哨升級</button>')+(t.kind==='resource'?'<button data-cq-station="'+t.id+'">駐紮</button>':'')+(t.kind!=='hq'?'<button class="is-danger" data-cq-abandon="'+t.id+'">放棄</button>':'')+'</div>';
   }else{
    const full=defFull(t),cur=defNow(t),how=reachAny(t);
    h+='<div class="cq-def"><span>守軍戰力</span><b>'+cur.toLocaleString()+'</b>'+bar(cur/full,'is-red')+'<small>'+(cur<full?'受削減，每小時恢復 50%':'完整')+'</small></div>';
    h+='<div class="cq-actions"><button class="is-primary" data-cq-attack="'+t.id+'" '+(how?'':'disabled')+'>出擊</button></div>'+(how?'':'<p class="cq-note">只能攻擊與領地相鄰的地塊（或堡壘 2 格內／狡黠突襲）。</p>');
   }
  }
  el.innerHTML=h;el.hidden=false;
 }
 function fmtRate(v){return v>=1?v.toFixed(1):v>=.1?v.toFixed(2):v.toFixed(3)}
 /* ----- 面板 ----- */
 function overlay(title,body,wide){const o=root.querySelector('[data-cq-overlay]');o.innerHTML='<div class="cq-panel'+(wide?' is-wide':'')+'" role="dialog" aria-label="'+esc(title)+'"><header><b>'+esc(title)+'</b><button class="cq-icon-btn" data-cq-close aria-label="關閉">✕</button></header><div class="cq-panel-body">'+body+'</div></div>';o.hidden=false}
 function closeOverlay(){ui.panel=null;const o=root?.querySelector('[data-cq-overlay]');if(o){o.hidden=true;o.innerHTML=''}}
 function unitName(i){const u=FrontierCapture.units[i.species];return(i.nickname||u.name)+(window.FrontierVariants?.suffix(FrontierVariants.of(i))||'')}
 function pchip(pid){const p=P_BY_ID[pid];return '<span class="cq-pchip" style="--pc:'+p.color+'">'+p.name+'</span>'}
 function pips(n){return '<span class="cq-pips" aria-label="種族值 '+n+'">'+Array.from({length:10},(_,k)=>'<i class="'+(k<n?'on':'')+'"></i>').join('')+'<b>'+n+'</b></span>'}
 function unitCard(i,attrs,extra=''){
  const u=FrontierCapture.units[i.species],t=traitsOf(i),r=rankOf(i.uid);
  return '<button class="cq-unit" '+attrs+'><img src="assets/'+u.image+'.png" alt="" loading="lazy"><span class="cq-unit-main"><b>'+esc(unitName(i))+'</b><span>'+pchip(t.personality)+(r?'<small class="cq-rank">征戰 '+'▲'.repeat(r)+'</small>':'')+'</span>'+pips(t.total)+'</span><span class="cq-unit-pow">'+unitPower(i)+'</span>'+extra+'</button>';
 }
 function panel(name,refresh){
  if(!root?.isConnected)return;ui.panel=name;const s=state();
  if(name==='squads')return squadsPanel(s);
  if(name==='hq')return hqPanel(s,refresh);
  if(name==='opps')return oppsPanel(s);
  if(name==='goals')return goalsPanel(s);
  if(name==='log')return overlay('作戰日誌',s.log.length?'<ol class="cq-log">'+s.log.map(l=>'<li><time>'+new Date(l.at).toLocaleString('zh-TW',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'})+'</time>'+esc(l.text)+'</li>').join('')+'</ol>':'<p class="cq-note">尚無紀錄。</p>');
  if(name==='help')return overlay('荒域征拓 · 作戰說明',helpHtml(),true);
 }
 function squadsPanel(s){
  const unlocked=HQ[s.hq-1].squads,q=s.squads[ui.squad]||s.squads[0];if(ui.squad>=unlocked)ui.squad=0;
  const info=squadInfo(q),used=new Map();s.squads.forEach(x=>x.members.forEach(uid=>used.set(uid,x)));
  const tabs='<div class="cq-tabs" role="tablist">'+s.squads.map((x,k)=>'<button role="tab" aria-selected="'+(k===ui.squad)+'" data-cq-squad-tab="'+k+'" '+(k>=unlocked?'disabled':'')+'>'+(k>=unlocked?'🔒 ':'')+esc(x.name)+'</button>').join('')+'</div>';
  const comp=PERSONALITIES.filter(p=>info.count[p.id]).map(p=>pchip(p.id)+'×'+info.count[p.id]).join(' ')||'<small>未編成</small>';
  const summary='<div class="cq-squad-sum"><div><small>分隊戰力</small><b>'+info.power.toLocaleString()+'</b></div><div><small>體力</small><b>'+Math.floor(info.stamina)+'<small>/100</small></b>'+bar(info.stamina/STA_MAX,'is-blue')+'</div><div class="cq-comp">'+comp+(info.balanced?'<em>五性俱全 +12%</em>':'')+(q.station?'<em>駐紮中</em>':'')+'</div></div>';
  const live=instanceMap(),slots='<div class="cq-slots">'+Array.from({length:SIZE},(_,k)=>{const i=live.get(q.members[k]);return i?unitCard(i,'data-cq-slot="'+k+'" aria-label="移出 '+esc(unitName(i))+'"','<span class="cq-x" aria-hidden="true">−</span>'):'<div class="cq-slot-empty">空位</div>'}).join('')+'</div>';
  const filters='<div class="cq-filters"><button data-cq-filter="all" aria-pressed="'+(ui.filter==='all')+'">全部</button>'+PERSONALITIES.map(p=>'<button data-cq-filter="'+p.id+'" aria-pressed="'+(ui.filter===p.id)+'" style="--pc:'+p.color+'">'+p.name+'</button>').join('')+'<button data-cq-sort aria-label="排序">'+(ui.sort==='total'?'依種族值':'依名稱')+'</button></div>';
  let pool=instances().filter(i=>!q.members.includes(i.uid)&&(ui.filter==='all'||traitsOf(i).personality===ui.filter));
  pool.sort(ui.sort==='total'?(a,b)=>unitPower(b)-unitPower(a):(a,b)=>unitName(a).localeCompare(unitName(b),'zh-Hant'));
  const roster=pool.length?'<div class="cq-roster">'+pool.map(i=>{const other=used.get(i.uid),busy=busyOf(i);return unitCard(i,'data-cq-add="'+i.uid+'" '+(busy||q.station?'disabled':''),other||busy?'<span class="cq-tag">'+esc(busy||other.name)+'</span>':'')}).join('')+'</div>':'<p class="cq-note">'+(instances().length?'沒有符合條件的個體。':'尚無收容個體。於遠征中收容敵人，或在稀有捕獲點捕獲。')+'</p>';
  overlay('分隊編成',tabs+summary+'<div class="cq-row"><small>點成員可移出；點下方個體加入（已在其他分隊者會轉移）</small><button data-cq-auto="'+q.id+'" '+(q.members.length>=SIZE||q.station?'disabled':'')+'>自動補滿</button></div>'+slots+filters+roster,true);
 }
 function hqPanel(s){
  const cur=HQ[s.hq-1],next=HQ[s.hq];
  let h='<div class="cq-hq"><div class="cq-hq-lv"><small>收容前哨</small><b>Lv'+s.hq+'</b></div><dl><dt>領地上限</dt><dd>'+capacity()+'（基礎 '+cur.cap+'）</dd><dt>可用分隊</dt><dd>'+cur.squads+'</dd><dt>體力恢復</dt><dd>'+regen().toFixed(1)+'／小時</dd><dt>戰績</dt><dd>'+s.stats.wins+' 勝 '+s.stats.losses+' 挫 · 捕獲 '+s.stats.captures+'</dd></dl></div>';
  if(next){const rows=next.mats.map(([f,tier,n])=>[matId(f,tier),n]);h+='<h4>升級至 Lv'+(s.hq+1)+'：領地上限 '+next.cap+'、分隊 '+next.squads+'</h4>'+costHtml(next.lmd,rows)+'<button class="cq-wide is-primary" data-cq-hq '+(canPay(next.lmd,rows)?'':'disabled')+'>升級收容前哨</button>'}
  else h+='<p class="cq-note">已達最高等級。</p>';
  overlay('收容前哨',h);
 }
 function oppsPanel(s){
  const c=FrontierContainment.ensure();
  const body=s.opps.length?s.opps.map(o=>{const u=FrontierCapture.units[o.species],t=tileOf(o.tile);return '<article class="cq-opp"><img src="assets/'+u.image+'.png" alt=""><div><b>'+esc(u.name)+(o.variant?' <span class="cq-variant is-'+o.variant+'">'+FrontierVariants.label(o.variant)+'</span>':'')+'</b><small>'+esc(t?.regionName||'')+' · '+(o.wander?'流浪個體':'捕獲點')+' · 剩 '+(2-o.tries)+' 次'+(o.curious?' · 狡黠 +'+o.curious*5+'%':'')+'</small><div class="cq-devices">'+Object.entries(FrontierContainment.devices).map(([key,d])=>{const p=captureChance(o,key);return '<button data-cq-capture="'+o.id+'" data-cq-device="'+key+'" '+(!(c.devices[key]>0)||p<=0?'disabled':'')+'><span class="cq-dev is-'+key+'"></span>'+(p>0?Math.round(p*100)+'%':'—')+'<small>×'+(c.devices[key]||0)+'</small></button>'}).join('')+'</div><button class="cq-link" data-cq-release="'+o.id+'">放走</button></div></article>'}).join(''):'<p class="cq-note">目前沒有捕獲機會。佔領稀有捕獲點、建設收容誘捕器，或在戰後遭遇流浪個體時會出現。</p>';
  overlay('捕獲機會',body+'<p class="cq-note">使用基建製造的五階收容裝置（白／綠／藍／銀／金）。閃光／色違需藍階以上；精英個體成功率 −12%。</p>',true);
 }
 function goalsPanel(s){
  const done=GOALS.filter(g=>s.goals?.[g.id]).length,list=[...GOALS].sort((a,b)=>{const r=g=>s.goals?.[g.id]?2:goalDone(s,g)?0:1;return r(a)-r(b)});
  const rows=list.map(g=>{const claimed=!!s.goals?.[g.id],ok=goalDone(s,g),v=Math.min(g.need,g.val(s));
   return '<article class="cq-goal'+(claimed?' is-claimed':ok?' is-ready':'')+'"><div><b>'+esc(g.name)+'</b><small>'+esc(g.desc)+'</small>'+bar(v/g.need,ok?'is-gold':'is-blue')+'<small class="cq-goal-num">'+v+' / '+g.need+'</small></div>'+gainsHtml(g.reward.map(([id,qty])=>({id,qty})))+(claimed?'<span class="cq-goal-tag">已領取</span>':'<button class="is-primary" data-cq-claim="'+g.id+'" '+(ok?'':'disabled')+'>'+(ok?'領取':'未達成')+'</button>')+'</article>'}).join('');
  overlay('征拓任務 · '+done+'/'+GOALS.length,rows,true);
 }
 function attackPanel(tileId){
  const s=state(),t=tileOf(tileId),unlocked=HQ[s.hq-1].squads,full=defFull(t),D=defNow(t);
  const rows=s.squads.slice(0,unlocked).map(q=>{const info=squadInfo(q),how=reach(t,info),c=cost(t,info),ok=how&&info.members.length&&!q.station&&info.stamina>=c&&!info.members.some(busyOf),p=winChance(info.power,D,info.spread);
   const why=!info.members.length?'未編成':q.station?'駐紮中':!how?'距離過遠':info.stamina<c?'體力不足':info.members.some(busyOf)?'成員支援中':'';
   return '<article class="cq-attack-row"><div><b>'+esc(q.name)+'</b><small>戰力 '+info.power.toLocaleString()+' · 體力 '+Math.floor(info.stamina)+'（消耗 '+c+'）'+(how==='raid'?' · 突襲':'')+'</small><span class="cq-comp">'+PERSONALITIES.filter(p=>info.count[p.id]).map(p=>pchip(p.id)+'×'+info.count[p.id]).join(' ')+'</span></div><div class="cq-odds"><b class="'+(p>=.8?'is-good':p>=.4?'is-mid':'is-bad')+'">'+(info.members.length?Math.round(p*100)+'%':'—')+'</b><small>佔領率</small></div><button class="is-primary" data-cq-go="'+t.id+'" data-cq-squad="'+q.id+'" '+(ok?'':'disabled')+'>'+(why||'出擊')+'</button></article>'}).join('');
  overlay('出擊 · '+KIND[t.kind]+' Lv'+t.level,'<div class="cq-def"><span>守軍戰力</span><b>'+D.toLocaleString()+'</b>'+bar(D/full,'is-red')+'<small>'+TERRAIN[t.terrain].name+' 守備 ×'+TERRAIN[t.terrain].def+'</small></div>'+rows+'<p class="cq-note">未能佔領時仍會削減守軍（約為造成傷害的 55%，護群成員再提高），守軍每小時恢復 50%。分隊不會損失成員。</p>');
 }
 function reportPanel(){
  const r=lastReport;if(!r)return;const t=tileOf(r.tile),s=state(),q=s.squads.find(x=>x.id===r.squad),live=instanceMap();
  const names=r.members.map(uid=>live.get(uid)).filter(Boolean),foes=speciesPool(t.region,t.level),pick=k=>FrontierCapture.units[foes[hash(r.tile+k)%foes.length]]?.name||'敵方部隊';
  const parts=[.3,.33,.37].map(x=>Math.round(r.dealt*x));
  const lines=[
   '先遣：'+esc(names[0]?unitName(names[0]):'成員')+' 率先突入，與守軍「'+esc(pick('a'))+'」交戰，造成 '+parts[0],
   '交鋒：分隊合擊「'+esc(pick('b'))+'」所在陣地，造成 '+parts[1],
   r.win?'突破：守軍潰散，'+esc(q?.name||'分隊')+' 控制地塊（本次輸出 '+r.dealt+' ≥ 守軍 '+r.defense+'）':'僵持：守軍「'+esc(pick('c'))+'」穩住防線（本次輸出 '+r.dealt+' ＜ 守軍 '+r.defense+'），分隊撤回'
  ];
  let h='<div class="cq-report '+(r.win?'is-win':'is-lose')+'"><div class="cq-vs"><div><small>我方</small><b>'+r.power.toLocaleString()+'</b></div><span>VS</span><div><small>守軍</small><b>'+r.defense.toLocaleString()+'</b></div></div><ol>'+lines.map((l,k)=>'<li style="--d:'+(k*.45)+'s">'+l+'</li>').join('')+'</ol><div class="cq-banner" style="--d:1.4s">'+(r.win?'佔領成功':'攻勢受挫')+'</div>';
  if(r.perks?.length)h+='<ul class="cq-perks">'+r.perks.map(p=>'<li>'+esc(p)+'</li>').join('')+'</ul>';
  if(r.win){if(r.bounty)h+='<p class="cq-note cq-bounty-note">今日懸賞達成！</p>';h+=gainsHtml(r.gains);if(r.scouted)h+='<p class="cq-note">狡黠成員完成偵察，周圍 3 格已揭露。</p>';if(r.opps.length)h+='<button class="cq-wide is-primary" data-cq-panel="opps">出現捕獲機會 →</button>'}
  else h+='<p class="cq-note">守軍剩餘 '+r.remain+'%。體力消耗 '+r.cost+'。</p>';
  overlay('作戰報告',h+'</div>');
 }
 function buildPanel(tileId){
  const s=state(),t=tileOf(tileId),o=s.owned[tileId];
  if(o.b){const d=BUILD[o.b];overlay(d.name,'<p>'+d.desc+'</p><button class="cq-wide is-danger" data-cq-demolish="'+tileId+'">拆除（不退還材料）</button>');return}
  const list=Object.entries(BUILD).filter(([,d])=>d.where(t)).map(([key,d])=>{const rows=costRows(d,t),count=Object.values(s.owned).filter(x=>x.b===key).length,lock=d.hq&&s.hq<d.hq?'需前哨 Lv'+d.hq:d.max&&count>=d.max?'已達上限':'';return '<article class="cq-build"><header><b>'+d.name+'</b>'+(d.max?'<small>'+count+'/'+d.max+'</small>':'')+'</header><p>'+d.desc+'</p>'+costHtml(d.lmd,rows)+'<button class="is-primary" data-cq-do-build="'+tileId+'" data-cq-type="'+key+'" '+(lock||!canPay(d.lmd,rows)?'disabled':'')+'>'+(lock||'建設')+'</button></article>'}).join('');
  overlay('建設 · '+KIND[t.kind],list,true);
 }
 function stationPanel(tileId){
  const s=state(),unlocked=HQ[s.hq-1].squads;
  overlay('駐紮資源點','<p class="cq-note">駐紮分隊無法出擊，但每名成員使此地產量 +10%，貪食成員再 +20%。</p>'+s.squads.slice(0,unlocked).map(q=>{const info=squadInfo(q),here=q.station===tileId;return '<article class="cq-attack-row"><div><b>'+esc(q.name)+'</b><small>'+info.members.length+' 人 · 貪食 '+info.count.gluttonous+(q.station&&!here?' · 駐紮他處':'')+'</small></div><button '+(here?'data-cq-unstation="'+q.id+'"':'class="is-primary" data-cq-set-station="'+tileId+'" data-cq-squad="'+q.id+'"')+' '+(!info.members.length?'disabled':'')+'>'+(here?'撤回':'駐紮')+'</button></article>'}).join(''));
 }
 function helpHtml(){
  return '<div class="cq-help"><p>以收容個體組成分隊，從中央的<b>收容前哨</b>向外擴張。只能攻擊與領地<b>相鄰</b>的地塊；越往外圍等級越高，地區也從切爾諾伯格一路延伸到大炎。</p>'
  +'<h4>個體定位：性格 × 種族值</h4><p>征拓戰力<b>只看</b>每個個體的「性格」與「種族值（1–10）」，與主模式的技能、原作數值、稀有度無關——喜歡哪隻就帶哪隻。單體戰力 = 200 × 資質基準（種族值 1 為 100%，每點 +5%，10 為 145%），再依征戰階級（每階 +6%，最多 5 階）與好感（最多 +20%）加成；收容前哨每升 1 級，全分隊戰力再 +5%。</p>'
  +'<ul class="cq-plist">'+PERSONALITIES.map(p=>'<li>'+pchip(p.id)+'<b>'+p.role+'</b><span>'+p.desc+'</span></li>').join('')+'</ul>'
  +'<p>五名成員性格各不相同時觸發<b>五性俱全</b>：分隊戰力 +12%。</p>'
  +'<h4>地塊</h4><ul class="cq-klist"><li><b>資源點</b>持續產出材料，等級越高稀有度越高（綠→藍→銀→金），★為富礦。</li><li><b>稀有捕獲點</b>佔領後可用收容裝置捕獲該地物種，閃光／色違機率高於遠征。</li><li><b>遺跡</b>一次性獎勵。</li><li><b>敵方據點</b>位於六個角落的 ★10 地塊。</li><li><b>山嶺</b>不可通行；灰色「?」為未偵察區域。</li></ul>'
  +'<h4>體力與守軍</h4><p>每隊體力上限 100、每小時恢復 12；出擊依地塊等級消耗 15／20／25／30。未能佔領也會削減守軍，守軍每小時恢復 50%，可多隊輪番進攻。</p>'
  +'<h4>產出與建設</h4><p>領地產出最多累積 24 小時，按「收取」領取。可在領地上建設前哨站、堡壘、採集站、收容誘捕器、補給站；升級收容前哨可提高領地上限與分隊數。領地滿了可放棄地塊。</p>'
  +'<h4>任務與懸賞</h4><p>「任務」列出 16 個一次性征拓目標，達成後領取龍門幣、材料、收容裝置等獎勵。每天會在可出擊的地塊中指定一格<b>今日懸賞</b>（地圖上標「懸」），攻下時額外獲得獎勵；點右上角的懸賞標籤可直接跳到該地塊。</p></div>';
 }
 /* ----- 事件 ----- */
 async function run(p,after){const ok=await p;if(!root?.isConnected)return ok;refreshHud();revealCache=null;dirty=true;schedule();if(sel)sheet();if(ok&&after)after();return ok}
 function onClick(e){
  const el=e.target.closest?.('[data-cq-back],[data-cq-panel],[data-cq-close],[data-cq-close-sheet],[data-cq-collect],[data-cq-attack],[data-cq-go],[data-cq-squad-tab],[data-cq-slot],[data-cq-add],[data-cq-filter],[data-cq-sort],[data-cq-auto],[data-cq-hq],[data-cq-capture],[data-cq-release],[data-cq-build],[data-cq-do-build],[data-cq-demolish],[data-cq-abandon],[data-cq-station],[data-cq-set-station],[data-cq-unstation],[data-cq-open],[data-cq-claim],[data-cq-locate],[data-cq-bounty]');
  if(!el)return;const d=el.dataset;
  if('cqOpen'in d){e.preventDefault();openPage();return}
  if(!root?.isConnected||!root.contains(el))return;
  if('cqBack'in d){go('home');return}
  if('cqClose'in d){closeOverlay();return}
  if('cqCloseSheet'in d){select(null);return}
  if(d.cqPanel){panel(d.cqPanel);return}
  if('cqCollect'in d){run(collectAll(),()=>{overlay('收取領地產出',lastCollect?.length?gainsHtml(lastCollect):'<p class="cq-note">目前沒有可收取的產出（未滿 1 單位的部分會保留累積）。</p>')});return}
  if(d.cqAttack){attackPanel(d.cqAttack);return}
  if(d.cqGo){el.disabled=true;run(attack(d.cqGo,d.cqSquad),reportPanel);return}
  if(d.cqSquadTab){ui.squad=+d.cqSquadTab;panel('squads');return}
  const q=state()?.squads[ui.squad];
  if(d.cqSlot){run(setMember(q.id,+d.cqSlot,null),()=>panel('squads'));return}
  if(d.cqAdd){if(q.members.length>=SIZE){toast('分隊已滿 5 人，請先移出成員。');return}run(setMember(q.id,q.members.length,d.cqAdd),()=>panel('squads'));return}
  if(d.cqFilter){ui.filter=d.cqFilter;panel('squads');return}
  if('cqSort'in d){ui.sort=ui.sort==='total'?'name':'total';panel('squads');return}
  if(d.cqAuto){run(autoFill(d.cqAuto),()=>panel('squads'));return}
  if(d.cqClaim){el.disabled=true;run(claimGoal(d.cqClaim),()=>{panel('goals');if(lastClaim?.length)toast('已領取任務獎勵。')});return}
  if('cqLocate'in d){focus('0,0');return}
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
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&root?.isConnected){if(ui.panel||!root.querySelector('[data-cq-overlay]').hidden)closeOverlay();else if(sel)select(null)}});
 addEventListener('resize',()=>{if(root?.isConnected){dirty=true;schedule()}});
 async function openPage(){
  ensureCss();
  if(!db.conquest){const ok=await FrontierRuntime.perform('conquest:init',()=>{ensure();return true});if(!ok&&!db.conquest)return}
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
  if(page==='conquest'){document.body.classList.add('cq-mode');document.body.classList.remove('yard-mode');ensureCss();if(!db.conquest){ensure()}if(root?.isConnected){nav();refreshHud();dirty=true;schedule();return}nav();$('#app').innerHTML=view();mount();return}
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
  return Array.isArray(c.opps)&&c.opps.length<=OPP_MAX&&Array.isArray(c.log)&&Array.isArray(c.scouted);
 };
 return{GOALS,claimGoal,refreshBounty,aptitude,PERSONALITIES,traitsOf,unitPower,squadInfo,defFull,defNow,winChance,capacity,map,tileOf,reach,revealed,pendingOf,state,ensure,attack,tryCapture,collectAll,build,abandon,upgradeHq,setMember,autoFill,station,openPage,report:()=>lastReport,HQ,BUILD,TERRAIN};
})();
