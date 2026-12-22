'use strict';
window.FrontierEmergency=(()=>{
 const E=FrontierRecoveryEngine;let busy=false;
 const oldStart=startRun;
 startRun=function(){const before=structuredClone(db),prior=R();oldStart();if(R()&&R()!==prior&&!R().result){R().recoveryDeparture=E.departure(before,db);save();render()}};
 function open(){if(!R()||R().result)return;const legacy=!R().recoveryDeparture;
  modal('緊急撤離？','<p>放棄目前的遠征並返回基地，不會取得戰利品、收容個體與獎勵。</p><p>'+(legacy?'歸還攜入的裝備與剩餘物資，已消耗的物品不補發。':'歸還出發時攜帶的物資與裝備。')+'</p>','<button class="primary" onclick="FrontierEmergency.confirm()">緊急撤離</button><button onclick="closeModal()">取消</button>');
 }
 async function confirm(){if(busy)return;busy=true;try{
  if(FrontierRuntime.busy)throw Error('目前操作仍在保存，請稍後再試。');
  if(window.FrontierCloud?.info().onlineRequired){db=await FrontierCloud.emergencyCancel();selected=null;closeModal();page='home';render();}
  else{const raw=JSON.stringify(db);await FrontierStorage.backup(FrontierStorage.key+'-before-emergency-cancel-'+Date.now(),raw);const ok=await FrontierRuntime.perform('FrontierSession.emergency-cancel',()=>{db=E.cancel(db,crypto.randomUUID());selected=null;closeModal();page='home';save();render()});if(!ok)return;}
  toast('已取消遠征，攜入的物資已歸還。');
 }catch(error){toast(error.message,{level:'error',details:error.stack})}finally{busy=false}}
 function mount(){if(!R()||R().result)return;const make=()=>{const b=document.createElement('button');b.className='emergency-escape';b.textContent='緊急撤離';b.style.minHeight='44px';b.setAttribute('onclick','FrontierEmergency.open()');return b};
  if(page==='home'&&!document.querySelector('#app .emergency-escape')){const anchor=[...document.querySelectorAll('#app button[onclick]')].find(b=>b.getAttribute('onclick')==="go('run')");if(anchor){const row=document.createElement('div');row.className='row emergency-actions';row.style.cssText='display:flex;gap:8px;flex-wrap:wrap';anchor.before(row);row.append(anchor,make())}}
  const pause=document.querySelector('#pause-overlay .panel');if(pause&&!pause.querySelector('.emergency-escape'))pause.append(make());
 }
 const oldRender=render;render=function(){oldRender();mount()};
 window.addEventListener('click',event=>{const code=event.target.closest?.('[onclick]')?.getAttribute('onclick');if(!['FrontierEmergency.open()','FrontierEmergency.confirm()'].includes(code))return;event.preventDefault();event.stopImmediatePropagation();if(code.endsWith('open()'))open();else confirm()},true);
 mount();return{open,confirm,mount,get busy(){return busy}};
})();
