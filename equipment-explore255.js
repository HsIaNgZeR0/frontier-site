'use strict';
// 255：探索詞條的新觸發點。只讀寫本趟 run；規則來源仍是 FrontierEquipmentRules139（on:nodeDone／camp／merchantPrice／surveyScan）。
globalThis.FrontierExplore255=(()=>{
 const X=()=>globalThis.FrontierEquipmentExplore139,cur=()=>globalThis.R?.();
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
 function nodeDone(r,type,id){if(!type)return false;const f=X().flags({run:r});let hit=false;for(const e of list(r,'nodeDone')){if(!(e.r.node||[]).includes(type))continue;const k=X().key({run:r},e)+':n255';f[k]=(f[k]||0)+1;if(f[k]%(e.r.every||1))continue;if(apply(r,e.r,e.src.uid+':'+id)){X().use({run:r},e);hit=true}}return hit}
 // 安全的角落：選定休整項目後追加收益
 function camp(r,action){let hit=false;for(const e of list(r,'camp'))if(e.r.action===action&&apply(r,e.r,e.src.uid+':camp:'+(r.expedition?.current||'')+':'+action)){X().use({run:r},e);hit=true}return hit}
 // 詭異行商：固定減價（最低 1）與百分比減價，只算目前持有的詞條
 function price(base,r){if(!live(r)||!(base>0))return base;let flat=0,pct=0;for(const e of list(r,'merchantPrice')){if(e.r.op==='flat')flat+=e.r.value;else if(e.r.op==='pct')pct+=e.r.value}if(!flat&&!pct)return base;return Math.max(1,Math.ceil(base*(1-Math.min(.3,pct)))-flat)}
 // 精準掃描成功後返還勘探點數
 function scanned(r,id){let hit=false;for(const e of list(r,'surveyScan'))if(apply(r,{op:'survey',value:e.r.value},e.src.uid+':scan:'+id)){X().use({run:r},e);hit=true}return hit}
 // 戰鬥開始：代價／詛咒（第一回合 AP、全隊或其他隊友失去最大生命比例；最低保留 1 HP）
 function battleStart(r){const b=r?.battle;if(!b||b.x255)return false;b.x255=1;let hit=false;for(const e of list(r,'battleStart255')){const q=e.r,owner=e.src.owner;
   if(q.op==='apFirst'){b.energy=Math.max(1,(b.energy||0)+q.value);hit=true}
   else if(q.op==='teamHpPct'||q.op==='othersHpPct'){for(const a of r.team||[]){if(a.hp<=0||a.exited||q.op==='othersHpPct'&&a.id===owner)continue;a.hp=Math.max(1,a.hp-Math.ceil(a.max*q.value));hit=true}}}
  return hit}
 // 詛咒鑰匙：從第四層（layer 3）起每個完成的節點都裝著，第五層首領前把「遠方的回聲」標為就緒
 function curseTrack(r,type){const e=r?.expedition,x=r?.equipment139;if(!e||!x||!live(r))return;const on=list(r,'curse255').length>0;if(!on){delete x.curse255;return}const layer=e.layer??0;if(x.curse255==null)x.curse255=layer;
  if(type==='boss'&&layer===4&&x.curse255<=3&&e.mode==='standard'){const four=r.endingRoute?.version===2?r.endingRoute.branches?.fourth:null;if(four&&['open','seeking','abandoned'].includes(four.phase)&&!(e.extension?.paths||[]).includes('fourth')){four.phase='ready';four.stage=2;four.slots=Array.isArray(four.slots)?four.slots:[];x.curseOpened255=r.number;say('PRTS｜殘響烙印共鳴：第六層「遠方的回聲」已開啟')}}}
 let done=false;
 function install(){if(done)return true;if(!globalThis.FrontierMerchant143&&typeof globalThis.completeNode==='function')globalThis.FrontierMerchant143={price:b=>b,stub255:true};const M=globalThis.FrontierMerchant143,W=globalThis.FrontierRewards139,S=globalThis.FrontierSurveyIndex16;if(typeof globalThis.completeNode!=='function'||!M?.price||!W?.camp||!S?.scan)return false;done=true;
  const oldComplete=globalThis.completeNode;globalThis.completeNode=function(...a){const r=cur(),t=nodeType(r),id=r?.expedition?.current;try{if(id)curseTrack(r,t)}catch(err){console.warn('explore255 curse',err)}const out=oldComplete.apply(this,a);try{const n=cur();if(t&&id&&n===r&&n.expedition?.visited?.includes(id)&&nodeDone(n,t,id)){globalThis.save?.();globalThis.render?.()}}catch(err){console.warn('explore255 nodeDone',err)}return out};
  const oldPrice=M.price;M.price=function(base,r=cur()){return price(oldPrice.call(this,base,r),r)};
  const oldCamp=W.camp;W.camp=function(action,...a){const r=cur(),node=r?.expedition?.current,before=r?.event?.type==='camp'&&!r.event.reward139?node:null;const out=oldCamp.call(this,action,...a);try{const n=cur();if(before&&n===r&&n.expedition?.visited?.includes(before)&&camp(n,action)){globalThis.save?.();globalThis.render?.()}}catch(err){console.warn('explore255 camp',err)}return out};
  const oldScan=S.scan;S.scan=function(r,id,...a){const ok=oldScan.call(this,r,id,...a);try{if(ok)scanned(r,id)}catch(err){console.warn('explore255 scan',err)}return ok};
  if(typeof globalThis.startBattle==='function'){const oldBattle=globalThis.startBattle;globalThis.startBattle=function(...a){const before=cur()?.battle,out=oldBattle.apply(this,a);try{const r=cur();if(r?.battle&&r.battle!==before&&battleStart(r)){globalThis.FrontierCombat?.sync?.();globalThis.save?.();globalThis.render?.()}}catch(err){console.warn('explore255 battle',err)}return out}}
  return true}
 if(!install()){let n=0;const t=setInterval(()=>{if(install()||++n>80)clearInterval(t)},250);globalThis.addEventListener?.('load',install)}
 return{install,nodeDone,camp,price,scanned,nodeType,apply,battleStart,curseTrack};
})();
