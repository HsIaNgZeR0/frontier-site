'use strict';
// 255：探索詞條的新觸發點。只讀寫本趟 run；規則來源仍是 FrontierEquipmentRules139（on:nodeDone／camp／merchantPrice／surveyScan）。
globalThis.FrontierExplore255=(()=>{
 const X=()=>globalThis.FrontierEquipmentExplore139,EQ=()=>globalThis.FrontierEquipmentRegistry139?.E,cur=()=>{try{return typeof R==='function'?R():undefined}catch{return undefined}};
 const live=r=>!!(r?.equipment139&&!r.result&&X());
 const list=(r,on)=>live(r)?X().entries({run:r},on).filter(e=>X().available({run:r},e)):[];
 const say=t=>{try{globalThis.toast?.(t)}catch{}};
 function nodeType(r){const e=r?.expedition;if(!e?.current)return null;for(const L of e.layers||[])for(const row of L.rows||[])for(const n of row||[])if(n?.id===e.current)return n.type;return null}
 function apply(r,q,tag){const v=q.value;
  if(q.op==='survey'){if(!r.survey16||!globalThis.FrontierSurveyIndex16)return false;const ok=FrontierSurveyIndex16.change(r,v,'探索詞條','x255:'+tag);if(ok)say('PRTS｜勘探點數 +'+v);return ok}
  if(q.op==='ingot'){r.fieldPoints=(r.fieldPoints||0)+v;say('取得 '+v+' 源石錠');return true}
  if(q.op==='alertDown'){const b=Number(r.alert)||0;if(b<=0)return false;r.alert=Math.max(0,b-v);(r.alertLedger??=[]).push({key:'x255:'+tag,before:b,after:r.alert,reason:'探索詞條'});say('警戒降低 '+(b-r.alert));return true}
  if(q.op==='healPct'){let any=false;for(const a of r.team||[])if(a.hp>0&&!a.exited&&a.hp<a.max){a.hp=Math.min(a.max,a.hp+Math.ceil(a.max*v));any=true}return any}
  if(q.op==='medkit'){if(!r.field?.materials)return false;r.field.materials.med_aid_t3=(r.field.materials.med_aid_t3||0)+v;try{FrontierGrid.sync()}catch{}say('取得急救藥品 ×'+v);return true}
  return false}
 // 節點完成：依節點類型累計，每 every 次觸發一次
 function nodeDone(r,type,id){if(!live(r)||!type||!id)return false;const f=X().flags({run:r});const seen=f.nodes269??=[];if(seen.includes(id))return false;seen.push(id);let hit=false;for(const e of list(r,'nodeDone')){if(!(e.r.node||[]).includes(type))continue;const k=X().key({run:r},e)+':n255';f[k]=(f[k]||0)+1;if(f[k]%(e.r.every||1))continue;if(apply(r,e.r,e.src.uid+':'+id)){X().use({run:r},e);hit=true}}return hit}
 // 安全的角落：選定休整項目後追加收益
 function camp(r,action){if(!live(r))return false;const node=r.expedition?.current;if(!node)return false;const seen=X().flags({run:r}).camps269??=[];if(seen.includes(node))return false;seen.push(node);let hit=false;for(const e of list(r,'camp'))if(e.r.action===action&&apply(r,e.r,e.src.uid+':camp:'+(r.expedition?.current||'')+':'+action)){X().use({run:r},e);hit=true}return hit}
 // 詭異行商：固定減價（最低 1）與百分比減價，只算目前持有的詞條
 function price(base,r){if(!live(r)||!(base>0))return base;let flat=0,pct=0;for(const e of list(r,'merchantPrice')){if(e.r.op==='flat')flat+=e.r.value;else if(e.r.op==='pct')pct+=e.r.value}if(!flat&&!pct)return base;return Math.max(1,Math.ceil(base*(1-Math.min(.3,pct)))-flat)}
 // 精準掃描成功後返還勘探點數
 function scanned(r,id){if(!live(r)||!id)return false;const seen=X().flags({run:r}).scans269??=[];if(seen.includes(id))return false;seen.push(id);let hit=false;for(const e of list(r,'surveyScan'))if(apply(r,{op:'survey',value:e.r.value},e.src.uid+':scan:'+id)){X().use({run:r},e);hit=true}return hit}
 // 戰鬥開始：代價／詛咒（第一回合 AP、全隊或其他隊友失去最大生命比例；最低保留 1 HP）
 function battleStart(r){const b=r?.battle;if(!b||b.x255)return false;b.x255=1;let hit=false;for(const e of list(r,'battleStart255')){const q=e.r,owner=e.src.owner;
   if(q.op==='apFirst'){b.energy=Math.max(1,(b.energy||0)+q.value);hit=true}
   else if(q.op==='teamHpPct'||q.op==='othersHpPct'||q.op==='selfHpPct'){for(const a of r.team||[]){if(a.hp<=0||a.exited||q.op==='othersHpPct'&&a.id===owner||q.op==='selfHpPct'&&a.id!==owner)continue;a.hp=Math.max(1,a.hp-Math.ceil(a.max*q.value));hit=true}}}
  if(hit){r.hp=r.teamTotal=(r.team||[]).reduce((n,a)=>n+a.hp,0);r.max=(r.team||[]).reduce((n,a)=>n+a.max,0)}
  return hit}
 // 257：殘響烙印＝「遠方的回聲」的結局線索本體。只能由行商購買結局線索取得，購入當下立刻裝上探索裝備並鎖定到本趟結束；不提供任何額外觸發條件。
 const KEY='CAND-FM-190';
 function keyFrame(r){const x=r?.equipment139;if(!x)return{legacy:true};const E=EQ();if(!E)return{error:'裝備系統尚未就緒'};const items=(r.equipment?.items||[]).filter(i=>{const d=E.all[i.itemId];return (d?.equipmentKind||d?.slot)==='explore'});if(!items.length)return{frame:null};
  const fits=(frame,off=[])=>{const free=m=>{if(!off.includes(m.uid))return m;const {slot252,grid254,...q}=m;return{...q,installedOn:null}},probe={run:{...r,...(r.survey16?{survey16:{...r.survey16,freshModules:[...(r.survey16.freshModules||[]),'probe257']}}:{}),equipment139:{...x,modules:[...x.modules.map(free),{uid:'probe257',id:KEY,installedOn:null}]}}};try{E.install(probe,{module:'probe257',frame});return true}catch{return false}},on=i=>x.modules.filter(m=>m.installedOn===i.uid).map(m=>m.uid);
  for(const i of items)if(fits(i.uid))return{frame:i.uid};
  /* claude358：格子被占時改為卸下最少的詞條；80 件探索裝備有 36 件連空著都裝不下，這時放入詞條欄，不擋第四結局。 */
  for(let n=1;n<4;n++)for(const i of items){const all=on(i),sets=n===1?all.map(m=>[m]):n<all.length?all.map(m=>all.filter(x=>x!==m)):n===all.length?[all]:[];for(const off of sets)if(fits(i.uid,off))return{frame:i.uid,displace:off}}
  return{frame:null}}
 function bindKey(){const r=cur(),x=r?.equipment139,k=keyFrame(r);if(k.legacy)return null;if(k.error)throw Error(k.error);const uid='module139:'+r.number+':'+x.next++;x.modules.push({uid,id:KEY,installedOn:null});x.key257=uid;if(r.survey16&&Array.isArray(r.survey16.freshModules)&&!r.survey16.freshModules.includes(uid))r.survey16.freshModules.push(uid);if(!k.frame){say('PRTS｜沒有裝得下的探索裝備，「殘響烙印」已放入詞條欄');return uid}const moved=(k.displace||[]).map(u=>x.modules.find(m=>m.uid===u)).filter(Boolean).map(m=>[m,{...m}]);for(const [m]of moved){m.installedOn=null;delete m.slot252;delete m.grid254}try{db=EQ().install(db,{module:uid,frame:k.frame})}catch(err){for(const [m,old]of moved)Object.assign(m,old);x.modules=x.modules.filter(m=>m.uid!==uid);x.next--;delete x.key257;if(r.survey16?.freshModules)r.survey16.freshModules=r.survey16.freshModules.filter(u=>u!==uid);throw err}db.run.equipment139.key257=uid;try{FrontierEquipmentUI139.syncModules()}catch{}return uid}
 const locked=r=>{const x=r?.equipment139;return x?.key257?x.modules.find(m=>m.uid===x.key257):null};
 let done=false;
 function install(){if(done)return true;if(!globalThis.FrontierMerchant143&&typeof globalThis.completeNode==='function')globalThis.FrontierMerchant143={price:b=>b,stub255:true};const M=globalThis.FrontierMerchant143,W=globalThis.FrontierRewards139,S=globalThis.FrontierSurveyIndex16;if(typeof globalThis.completeNode!=='function'||!EQ()?.install||!M?.price||!W?.camp||!S?.scan)return false;done=true;
  const E=EQ(),oldInstall=E.install;E.install=function(s,cmd){const k=locked(s?.run);if(k&&cmd?.module===k.uid&&k.installedOn)throw Error('「殘響烙印」為結局線索，本趟無法卸下。');return oldInstall.call(this,s,cmd)};
  const oldComplete=globalThis.completeNode;globalThis.completeNode=function(...a){const r=cur(),t=nodeType(r),id=r?.expedition?.current;const out=oldComplete.apply(this,a);try{const n=cur();if(t&&id&&n===r&&live(n)&&n.expedition?.visited?.includes(id)&&!X().flags({run:n}).nodes269?.includes(id)){const hit=nodeDone(n,t,id);globalThis.save?.();if(hit)globalThis.render?.()}}catch(err){console.warn('explore255 nodeDone',err)}return out};
  const oldPrice=M.price;M.price=function(base,r=cur()){return price(oldPrice.call(this,base,r),r)};
  const oldCamp=W.camp;W.camp=function(action,...a){const r=cur(),node=r?.expedition?.current,before=r?.event?.type==='camp'&&!r.event.reward139?node:null;const out=oldCamp.call(this,action,...a);try{const n=cur();if(before&&n===r&&n.expedition?.visited?.includes(before)&&camp(n,action)){globalThis.save?.();globalThis.render?.()}}catch(err){console.warn('explore255 camp',err)}return out};
  const oldScan=S.scan;S.scan=function(r,id,...a){const ok=oldScan.call(this,r,id,...a);try{if(ok)scanned(r,id)}catch(err){console.warn('explore255 scan',err)}return ok};
  if(typeof globalThis.startBattle==='function'){const oldBattle=globalThis.startBattle;globalThis.startBattle=function(...a){const before=cur()?.battle,out=oldBattle.apply(this,a);try{const r=cur();if(r?.battle&&r.battle!==before&&battleStart(r)){globalThis.FrontierCombat?.sync?.();globalThis.save?.();globalThis.render?.()}}catch(err){console.warn('explore255 battle',err)}return out}}
  return true}
 if(!install()){let n=0;const t=setInterval(()=>{if(install()||++n>80)clearInterval(t)},250);globalThis.addEventListener?.('load',install)}
 return{install,nodeDone,camp,price,scanned,nodeType,apply,battleStart,keyFrame,bindKey,KEY};
})();
