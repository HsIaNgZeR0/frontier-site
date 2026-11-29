'use strict';
// Recovery is a validated, backed-up node exit, never a save-validator exemption.
window.FrontierSearchRecovery158=(()=>{
 let pending=false;
 const clone=structuredClone;
 const eligible=(r=R())=>!!(r&&!r.result&&!r.battle&&!r.reward&&(r.event?.searchScene||r.event?.type==='sealedContainer'||r.boxReturn));
 function diagnose(state=db){
  const copy=clone(state),r=copy.run;if(!eligible(r))return {eligible:false};
  r.event=null;delete r.boxReturn;delete r.searchGuard174;
  FrontierLootGrid?.reconcile(copy);
  return {eligible:true,searchValid:FrontierSearch141.valid(state.run),closedSceneValid:validSave(copy)};
 }
 function removeBoxes(state,ids){
  const copy=clone(state),r=copy.run,keep=x=>!ids.has(x.uid);
  if(copy.inventory?.items)copy.inventory.items=copy.inventory.items.filter(keep);
  if(r.itemCargo)r.itemCargo=r.itemCargo.filter(keep);
  if(r.grid){r.grid.items=r.grid.items.filter(keep);r.grid.groundItems=(r.grid.groundItems||[]).filter(keep);}
  if(r.secureGrid)r.secureGrid.items=r.secureGrid.items.filter(keep);
  return copy;
 }
 function plan(input){
  if(!eligible(input.run))throw Error('PRTS｜目前沒有需要退出的開箱現場。');
  const original=clone(input),r=original.run,scene=r.event?.searchScene||r.searchGuard174?.searchScene;
  const targets=Array.isArray(scene?.targets)?scene.targets:[];const ids=new Set([r.event?.box?.uid,r.boxReturn?.uid,...targets.map(t=>t.box?.uid)].filter(Boolean));
  let candidate=clone(original);candidate.run.event=null;delete candidate.run.boxReturn;delete candidate.run.searchGuard174;
  FrontierLootGrid?.reconcile(candidate);
  const owned=[...(candidate.inventory?.items||[]),...(candidate.run.itemCargo||[]),...(candidate.run.grid?.groundItems||[]),...(candidate.run.secureGrid?.items||[]).map(x=>x.instance)].filter(x=>x&&ids.has(x.uid)&&FrontierInventory.definitions[x.itemId]?.category==='container');
  const quarantine=[];
  if(!validSave(candidate)&&owned.length){
   // Only isolate containers from this interaction. Never guess rewards or repair currencies.
   const bad=new Set(owned.map(x=>x.uid));
   if(validSave(removeBoxes(candidate,bad))){
    for(const uid of [...bad]){const next=new Set(bad);next.delete(uid);if(validSave(removeBoxes(candidate,next)))bad.delete(uid);}
    for(const uid of bad){const source=[...(original.inventory?.items||[]),...(r.itemCargo||[]),...(r.grid?.groundItems||[]),...(r.secureGrid?.items||[]).map(x=>x.instance)].find(x=>x?.uid===uid);quarantine.push(clone(source));}
    candidate=removeBoxes(candidate,bad);
   }
  }
  if(!validSave(candidate))throw Error('PRTS｜異常不只在開箱現場。原始進度已保留，請匯出存檔以進行精確修復。');
  // Complete the existing node only on an isolated candidate. No views or writes before validation.
  const live=db,draw=render,write=save,show=modal,say=toast,oldPage=page,oldSelected=selected;
  try{db=candidate;render=save=()=>{};modal=toast=()=>{};if(R().expedition?.current)completeNode();candidate=db;}
  finally{db=live;render=draw;save=write;modal=show;toast=say;page=oldPage;selected=oldSelected;}
  if(!validSave(candidate))throw Error('PRTS｜返回路線尚未通過檢查，原始進度未改動。');
  const record={version:1,id:crypto.randomUUID(),run:r.number,node:r.expedition?.current||null,at:Date.now(),quarantined:quarantine};
  candidate.searchRecovery165??={version:1,records:[]};candidate.searchRecovery165.records.push(record);
  if(!validSave(candidate))throw Error('PRTS｜復原紀錄未通過檢查，原始進度未改動。');
  return {candidate,record};
 }
 async function prepare(input=db,sourceRaw=null){
  const raw=typeof sourceRaw==='string'?sourceRaw:JSON.stringify(input),hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw)))].map(x=>x.toString(16).padStart(2,'0')).join(''),key=FrontierStorage.key+'-before-search-recovery-'+hash;
  await FrontierStorage.backup(key,raw);
  const result=plan(input);result.record.backup=key;return result;
 }
 function confirm(){if(!eligible()||pending)return;modal('安全離開開箱現場','<p>先完整備份，再保留已取得物資、房卡消耗與本局進度，返回地圖。未領內容不重抽、不補發。</p><p>若攜帶中的容器本身資料異常，僅將該容器封存於復原紀錄，其他物品不動。</p>','<button onclick="FrontierSearchRecovery158.exit()">備份並返回地圖</button><button onclick="closeModal()">繼續搜索</button>')}
 async function exit(){
  if(!eligible()||pending)return false;
  if(!FrontierRuntime.active)return FrontierRuntime.perform('search-recovery165',exit);
  pending=true;try{
   const {candidate,record}=await prepare();db=candidate;selected=null;page='run';closeModal();save();render();
   toast('PRTS｜搜索現場已備份，已返回地圖。已取得物資與對局保留。'+(record.quarantined.length?' 異常容器已封存，可在存檔備份中查看。':''));return true;
  }finally{pending=false}
 }
 function mount(){
  document.querySelectorAll('.search-recovery158').forEach(x=>x.remove());if(!eligible())return;
  const roots=[document.querySelector('#app .screen-workspace-body'),document.querySelector('#modal[open] [data-search174-box]'),document.querySelector('#modal[open] [data-carried-box]')].filter(Boolean);
  for(const root of new Set(roots)){const b=document.createElement('button');b.className='search-recovery158';b.textContent='開箱異常？安全返回地圖';b.style.cssText='display:block;min-height:44px;width:100%;margin:8px 0;font-size:12px;position:sticky;bottom:4px;z-index:30;background:#20323d;border:1px solid #b8c78c';b.addEventListener('click',confirm);root.append(b);}
 }
 const back=FrontierContainers.suspendSearchBox;
 FrontierContainers.suspendSearchBox=async function(){
  if(!eligible())return back();if(!FrontierRuntime.active)return FrontierRuntime.perform('search-return165',()=>FrontierContainers.suspendSearchBox());
  const before=clone(db);try{FrontierLootGrid?.reconcile(db);const result=back();FrontierLootGrid?.reconcile(db);if(validSave(db))return result??true;}catch{}
  db=before;return exit();
 };
 const draw=render;render=function(...args){const value=draw.apply(this,args);mount();return value};
 const priorToast=toast;toast=function(message,...args){const value=priorToast(message,...args);if(/不合法資料|搜索.*不完整|容器.*不完整/.test(String(message))&&eligible())queueMicrotask(mount);return value};
 return{exit,confirm,eligible,mount,diagnose,plan,prepare};
})();
