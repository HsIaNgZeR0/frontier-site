'use strict';
/* 331 遠征多樣性：
   1. 第三層首領輪替：中層首領改由該地區「命運的岔路／未竟的約定」首領輪替，不再與第五層一般結局首領相同；
      已在進行中的結局路線首領會被排除，避免同一趟打兩次。
   2. 劇情支線輪替：一般遠征原本每趟都固定放置「裝置調查／中繼修復／護送研究員」三條支線（共 9 個固定節點）。
      改為每趟只出現「中繼修復」或「護送研究員」其中一條；「裝置調查」與第五層隱藏結局入口只在謝拉格出現
      （熱源核心只在雪境有效果）。其餘固定節點恢復為一般「不期而遇」。
   3. 不期而遇事件池：一般事件節點原本永遠抽地區見聞（6 種固定選項模板），舊有的通用事件從未出現。
      現在約 38% 改抽本趟尚未遇過的通用事件，地區限定事件優先。
   所有抉擇都以本趟編號與節點雜湊決定，重新載入結果一致，不消耗遊戲亂數紀錄。 */
window.FrontierRunVariety331=(()=>{
 const VERSION=331;
 const CHAINS={device:['chain_device','chain_analyze','chain_decode','chain_core','ending'],relay:['chain_relay','chain_route','chain_repair'],escort:['escort']};
 const CHAIN_IDS=new Set(Object.values(CHAINS).flat());
 const RELAY_INFO='地區經驗：中繼通訊與特殊撤離線索。';
 const GENERAL=['abandoned_cart','sealed_lab','wounded_runner','broken_bridge','quiet_market','water_cache','supply_ledger','ore_seam','old_barricade','radio_fragment','field_clinic','damaged_crate','warning_marks','engineer'];
 const LOCAL={sponsor_offer:'kazimierz',family_letter:'siracusa',battlefield:'victoria',lighthouse:'iberia',anomaly_log:'sami'};
 const SNOW=['snow_shelter','frozen_rations','bell_keeper','ice_canyon','heated_pipe','mountain_herbs','pilgrim','rail_shed','survey_flag','snow_warning'];
 const GENERAL_SHARE=.38;

 // FNV-1a：以字串產生 0～1 的固定值，不動用遊戲的亂數紀錄。
 function roll(...parts){let h=2166136261;for(const ch of parts.join('|')){h^=ch.codePointAt(0);h=Math.imul(h,16777619)>>>0}return h/4294967296}
 const standard=r=>r?.expedition?.mode==='standard'&&!r.grayDepth156&&!r.expedition.grayDepth156;
 const allNodes=e=>e.layers.flatMap(l=>l.rows.flat());

 /* ---------- 1. 第三層首領輪替 ---------- */
 function branchBusy(r,kind){
  const route=r.endingRoute;if(!route)return false;
  const b=route.version===2?route.branches?.[kind]:route.path===kind?route:null;
  return !!b&&(b.phase==='ready'||b.phase==='fighting'||b.phase==='seeking'||(b.stage||0)>0);
 }
 function midBossPath(r,region){
  const spec=window.FrontierRegionalRoster?.[region];if(!spec?.bosses?.normal)return null;
  const layer=r.expedition.layer;
  if(r.midBoss331?.region===region&&r.midBoss331.layer===layer)return r.midBoss331.path;
  const normal=spec.bosses.normal.id,used=new Set([normal]);
  // 進行中的結局路線首領保留給結局戰。
  for(const kind of ['fate','exchange','fourth'])if(branchBusy(r,kind)&&spec.bosses[kind])used.add(spec.bosses[kind].id);
  if(r.story?.ending==='hidden'&&spec.bosses.exchange)used.add(spec.bosses.exchange.id);
  const pool=[];
  for(const kind of ['fate','exchange']){const b=spec.bosses[kind];if(b&&!used.has(b.id)&&!pool.some(p=>spec.bosses[p].id===b.id))pool.push(kind)}
  if(!pool.length&&spec.bosses.fourth&&!used.has(spec.bosses.fourth.id))pool.push('fourth');
  const path=pool.length?pool[Math.floor(roll(r.number,region,layer,'midboss')*pool.length)]:null;
  r.midBoss331={version:1,region,layer,path,species:path?spec.bosses[path].id:normal};
  return path;
 }
 const select=FrontierRegionalEnemies.select;
 FrontierRegionalEnemies.select=function(region,type,index,path,pick,mid){
  const r=R();
  if(type==='boss'&&index===0&&mid&&standard(r)&&r.expedition.layer<4){
   const alt=midBossPath(r,region);
   if(alt)return select.call(this,region,type,index,alt,pick,false);
  }
  return select.apply(this,arguments);
 };

 /* ---------- 2. 劇情支線輪替 ---------- */
 function arrange(r){
  const e=r?.expedition;
  if(!standard(r)||!r.story||e.variety331)return;
  const kjerag=e.regionId==='kjerag';
  const side=roll(r.number,e.regionId,'chain')<.5?'relay':'escort';
  const keep=new Set([...CHAINS[side],...(kjerag?CHAINS.device:[])]);
  for(const n of allNodes(e)){
   if(n.escortGoal&&side!=='escort')delete n.escortGoal;
   if(!CHAIN_IDS.has(n.storyEvent)||keep.has(n.storyEvent))continue;
   delete n.storyEvent;
   if(n.toolInfo===RELAY_INFO){delete n.toolInfo;delete n.toolRevealed}
  }
  e.variety331={version:VERSION,side,device:kjerag};
 }
 const previousStart=startRun;
 startRun=function(){const before=R();const out=previousStart.apply(this,arguments);const r=R();if(r&&r!==before){arrange(r);save();render()}return out};

 /* ---------- 3. 不期而遇事件池 ---------- */
 function generalPool(r){
  const region=r.expedition.regionId,events=FrontierAdventure.events||{};
  const used=new Set([...(r.variety331Events||[]),...(r.story?.log||[]).map(x=>x.id)]);
  const local=[...Object.entries(LOCAL).filter(([,reg])=>reg===region).map(([id])=>id),...(region==='kjerag'?SNOW:[])].filter(id=>events[id]&&!used.has(id));
  const common=GENERAL.filter(id=>events[id]&&!used.has(id));
  return{local,common};
 }
 const plainRegional=ev=>ev?.type==='frontierEvent'&&typeof ev.id==='string'&&ev.id.startsWith('encounter121:')&&!ev.claimed&&Object.keys(ev).every(k=>['type','id','roll','claimed'].includes(k));
 function swap(r,id){
  const e=r.expedition,node=e.layers[e.layer]?.rows[e.row]?.find(n=>n.id===id);
  const ev=r.event;
  if(!node||node.storyEvent||!plainRegional(ev))return false;
  if(roll(r.number,node.id,'event')>=GENERAL_SHARE)return false;
  const {local,common}=generalPool(r);
  const pick=local.length&&(roll(r.number,node.id,'local')<.6||!common.length)?local:common;
  if(!pick.length)return false;
  const chosen=pick[Math.floor(roll(r.number,node.id,'pick')*pick.length)];
  // 換掉的地區見聞放回池中，之後仍可能遇到。
  if(Array.isArray(r.story?.encounterSeen121))r.story.encounterSeen121=r.story.encounterSeen121.filter(x=>x!==ev.id);
  (r.variety331Events??=[]).push(chosen);
  r.event={type:'frontierEvent',id:chosen,claimed:false};
  return true;
 }
 const previousEnter=FrontierExpedition.enterNode;
 FrontierExpedition.enterNode=function(id){
  const before=R()?.event;const out=previousEnter.apply(this,arguments);const r=R();
  if(r&&standard(r)&&r.event&&r.event!==before&&!r.battle&&swap(r,id)){save();render()}
  return out;
 };

 // 舊通用事件的效果直接寫入素材，未同步背包格；結算後補做同步，避免存檔驗證失敗。
 const previousSelect=FrontierAdventure.select;
 FrontierAdventure.select=function(){
  const r=R(),ev=r?.event,mine=ev?.type==='frontierEvent'&&!ev.claimed&&(r.variety331Events||[]).includes(ev.id);
  const out=previousSelect.apply(this,arguments);
  if(mine&&R()===r){try{FrontierGrid.sync();FrontierCombat.sync()}catch(error){(window.FrontierDiagnostics??=[]).push({at:Date.now(),message:String(error?.message||error),stage:'variety331'})}}
  return out;
 };

 /* ---------- 存檔驗證 ---------- */
 const previousValid=validSave;
 validSave=function(v){
  if(!previousValid(v))return false;
  const r=v.run;if(!r)return true;
  const m=r.midBoss331;if(m&&(m.version!==1||typeof m.region!=='string'||!Number.isInteger(m.layer)))return false;
  const x=r.expedition?.variety331;if(x&&(x.version!==VERSION||!['relay','escort'].includes(x.side)))return false;
  if(r.variety331Events&&(!Array.isArray(r.variety331Events)||r.variety331Events.length>40))return false;
  return true;
 };

 return{version:VERSION,roll,midBossPath,arrange,generalPool,swap};
})();
