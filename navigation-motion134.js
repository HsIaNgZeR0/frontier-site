'use strict';
// Reference: BV1sFGZzQEED, hub -> map at 38–40s. Short fade, stationary shell.
window.FrontierNavigation134=(()=>{
 const running=new Set(),metrics={routes:0,lastRenderMs:0,lastCaptureMs:0,heavySnapshotsSkipped:0,deferredTaps:0};let routing=false,entry=null,pending=null,frame=0,frameFallback155=0,dragOffset=0;
 const reduced=()=>window.FrontierMotion?.reduced()||matchMedia('(prefers-reduced-motion:reduce)').matches;
 const content=()=>document.querySelector('#app .yard-stage,#app .screen-workspace-body')||document.getElementById('app')?.firstElementChild;
 function clear(){cancelAnimationFrame(frame);clearTimeout(frameFallback155);frameFallback155=0;frame=0;pending=null;entry=null;for(const a of running)a.cancel();running.clear()}
 function play(node,frames,duration=300){const a=node.animate(frames,{duration,easing:'cubic-bezier(.2,.7,.2,1)',fill:'backwards'});a.id='frontier-navigation134';running.add(a);a.finished.catch(()=>{}).finally(()=>running.delete(a));return a}
 const original=go;
 function route(next,fromTap=false){
  const from=page;entry=null;const previous=window.FrontierMotion?.routerActive;if(window.FrontierMotion)FrontierMotion.routerActive=true;routing=true;const t=performance.now();let out;
  try{out=original(next)}finally{routing=false;if(window.FrontierMotion)FrontierMotion.routerActive=previous;metrics.lastRenderMs=performance.now()-t}
  for(const a of running)a.cancel();running.clear();
  const target=content();watchYard260();if(page===from||!target||reduced()||document.hidden)return out;
  metrics.routes++;metrics.lastCaptureMs=0;const offset=dragOffset;dragOffset=0;const duration=offset?180:205;
  entry={page:next,target,start:fromTap?.42:.52,deadline:performance.now()+duration,animation:play(target,[{opacity:fromTap?.42:.52,transform:'translate3d('+(offset?Math.sign(offset)*6:0)+'px,4px,0)'},{opacity:1,transform:'none'}],duration)};
  return out;
 }
 go=function(next){
  if(routing||next===page||document.querySelector('.visual-storage-sliding')){if(pending)clear();return original(next)}
  const e=window.event,button=e?.target?.closest?.('[onclick]'),code=button?.getAttribute('onclick')||'';
  const direct=e?.type==='click'&&/^go\(['"][\w-]+['"]\)\s*;?$/.test(code);
  if(direct&&!reduced()&&!document.hidden){
   if(pending){pending.next=next;return}
   clear();pending={next};metrics.deferredTaps++;const source=content();if(source)play(source,[{opacity:1},{opacity:.42}],38);
   const commit=()=>{cancelAnimationFrame(frame);clearTimeout(frameFallback155);frame=frameFallback155=0;const task=pending;pending=null;if(task)route(task.next,true)};// Commit after a painted exit frame. Bound the delay on busy mobile compositors.
   frame=requestAnimationFrame(()=>{frame=requestAnimationFrame(commit)});
   frameFallback155=setTimeout(commit,38);return;
  }
  clear();return route(next);
 };
 const draw=render;render=function(...args){
  const current=entry,carry=!routing&&current&&current.page===page&&performance.now()<current.deadline&&current.target.isConnected;
  const progress=carry?current.animation.effect.getComputedTiming().progress:null;
  const out=draw.apply(this,args);
  if(progress!=null&&entry===current){const target=content(),remaining=current.deadline-performance.now();if(target&&target!==current.target&&remaining>0){current.animation.cancel();current.target=target;current.animation=play(target,[{opacity:current.start+(1-current.start)*progress,transform:'translate3d(0,'+(4*(1-progress))+'px,0)'},{opacity:1,transform:'none'}],remaining)}}return out;
 };
 // Actual reference frames: BV1Zx4y1R7xr 4.10–4.65s background dissolve,
 // 12.40–13.00s options enter laterally; durations below are mobile adaptations.
 const localAnimations=new Map();let sceneKey=null,sceneFrame=0,selectionFrame=0;
 function localEnter(node,kind='panel'){
  if(!node||reduced()||document.hidden||!node.isConnected)return;
  for(const a of node.getAnimations())if(a.id==='frontier-enter78')a.cancel();
  localAnimations.get(node)?.cancel();
  const a=node.animate([{opacity:kind==='return'?.72:kind==='selection'?.55:.25,transform:kind==='return'?'none':kind==='selection'?'translateY(3px)':'translateY(10px)'},{opacity:1,transform:'none'}],{duration:kind==='return'?180:kind==='selection'?220:320,easing:'cubic-bezier(.2,.7,.2,1)'});
  a.id='frontier-context258';localAnimations.set(node,a);a.finished.catch(()=>{}).finally(()=>{if(localAnimations.get(node)===a)localAnimations.delete(node)});
 }
 function scene258(){const r=typeof R==='function'?R():null;return page==='run'?[r?.number||0,r?.expedition?.current||'',r?.result?'result':r?.battle?'battle':r?.reward?'reward':r?.event?.type||'map',r?.event?.id||'',r?.event?.searchScene?.active??''].join(':'):page;}
 const priorRender258=render;render=function(...args){const before=sceneKey;const out=priorRender258.apply(this,args);const next=scene258();sceneKey=next;
  if(before&&before.includes(':')&&before!==next&&page==='run'&&!R()?.battle){
   cancelAnimationFrame(sceneFrame);sceneFrame=requestAnimationFrame(()=>{if(sceneKey===next){const panel=document.querySelector('.event135-panel'),existing=window.FrontierNodeEntry138?.info();if(!panel||!existing?.running&&!existing?.narrating)localEnter(panel||content())}});
  }return out;
 };
 // Same-dialog body replacements and first-open detail panels get an entry; no input lock.
 let lastModalContext260=null;function modalContext260(){const forge=window.FrontierForgeUI141?.draft,tuning=document.querySelector('.tuning15-panel'),uid=tuning?.dataset.tuning15Uid,item=uid&&db.inventory?.items?.find(i=>i.uid===uid),t=item?.tuning15;return document.querySelector('.forge141-settings')?['forge',forge?.slot,forge?.tier,forge?.kind].join(':'):tuning?['tuning',uid,t?.upgrade_level,t?.upgrade_pending_choices?.level,t?.reforge_pending?.level,!!document.querySelector('.tuning15-choices')].join(':'):'';}
 const priorModal258=modal;modal=function(...args){const beforeContext=lastModalContext260;const wasOpen=!!document.querySelector('#modal')?.open,title=document.querySelector('#modal .screen-tool-head b')?.textContent;const out=priorModal258.apply(this,args);const host=document.querySelector('#modal .screen-simple-dialog')||document.querySelector('#modal');const nextContext=modalContext260();lastModalContext260=nextContext;if(!wasOpen||title!==String(args[0]||''))localEnter(host);else if(beforeContext!==nextContext)localEnter(host?.querySelector('.tuning15-choices,.forge141-settings')||host,'selection');else{for(const a of host?.getAnimations()||[])if(a.id==='frontier-enter78'||a.id==='frontier-context258')a.cancel();}return out;};
 // BV1Mb4y1y7vU p2 36.8–37.1s: recruitment panel dissolves back to the hub.
 // Close immediately so focus and subsequent actions remain available; animate the revealed view only.
 const priorClose259=closeModal;closeModal=function(...args){const open=!!document.querySelector('#modal')?.open;const out=priorClose259.apply(this,args);if(open&&!document.querySelector('#modal')?.open)localEnter(content(),'return');return out;};
 window.addEventListener('click',e=>{const button=e.target.closest?.('[data-atlas-difficulty],.atlas-pin,.atlas-record-toggle,.atlas-confirm,.atlas-back');if(!button)return;
  cancelAnimationFrame(selectionFrame);selectionFrame=requestAnimationFrame(()=>{const host=document.querySelector('.atlas-detail');localEnter(button.matches('[data-atlas-difficulty]')?host?.querySelector('.atlas-actions'):host,'selection')});
 },true);
 // Shared vocabulary adapted to yard overlays. Opacity only preserves aim() transform.
 let yardWatch260=null,yardTools260=null,yardObserved260=null;
 function fadeOverlay260(node){if(!node)return;for(const a of node.getAnimations())if(a.constructor.name==='CSSAnimation')a.cancel();localAnimations.get(node)?.cancel();if(reduced()||document.hidden)return;const a=node.animate([{opacity:.15},{opacity:1}],{duration:220,easing:'cubic-bezier(.2,.7,.2,1)'});a.id='frontier-adapt260';localAnimations.set(node,a);a.finished.catch(()=>{}).finally(()=>{if(localAnimations.get(node)===a)localAnimations.delete(node)});}
 function watchYard260(){const layer=page==='yard'?document.querySelector('.yard-layer'):null;if(layer===yardObserved260)return;yardWatch260?.disconnect();yardTools260?.disconnect();yardObserved260=layer;if(!layer)return;
  yardWatch260=new MutationObserver(records=>{for(const record of records)for(const n of record.addedNodes)if(n.nodeType===1&&n.matches('.yard-bubble'))fadeOverlay260(n)});yardWatch260.observe(layer,{childList:true});
  const row=document.querySelector('.yard-feed-options');if(row){yardTools260=new MutationObserver(()=>{if(!row.hidden)fadeOverlay260(row)});yardTools260.observe(row,{attributes:true,attributeFilter:['hidden']});}
 }
 const cleanup258=()=>{cancelAnimationFrame(sceneFrame);cancelAnimationFrame(selectionFrame);for(const a of localAnimations.values())a.cancel();localAnimations.clear()};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cleanup258()});addEventListener('pagehide',cleanup258);
 const style=document.createElement('style');style.textContent='#app{background-color:#10191e}.growth-portraits>.growth-portrait{content-visibility:auto;contain-intrinsic-size:auto 200px}.equipment142-grid>.equipment60-instance{content-visibility:auto;contain-intrinsic-size:auto 132px}';document.head.append(style);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()});addEventListener('pagehide',clear);
 return{clear,info:()=>({...metrics,animations:running.size,overlay:false,pending:pending?.next||null}),setDragOffset:value=>{dragOffset=Number(value)||0}};
})();
