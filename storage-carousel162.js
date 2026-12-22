'use strict';
// Native horizontal momentum scrolling: no pointer-move layout, clones or JS animation.
window.FrontierStorageCarousel162=(()=>{
 let current=null,raf=0;const metrics={built:0,settles:0};
 function mount(body,section,tabs,build,commit){
  const nav=body.querySelector('.visual-storage-tabs'),content=body.querySelector(':scope>.visual-storage-content');
  if(!nav||!content||section==='containers'&&db.containers?.activeBox)return false;
  const track=document.createElement('div');track.className='storage162-track';track.dataset.storage162='';
  const state={body,nav,track,tabs,build,commit,section,index:tabs.findIndex(t=>t[0]===section),panes:[],scrolls:[],built:new Set(),touching:false};
  cancelAnimationFrame(raf);raf=0;current=state;body.classList.add('storage162-body');body.parentElement.classList.add('storage162-shell');
  for(const [id,name]of tabs){const pane=document.createElement('section');pane.className='storage162-pane';pane.dataset.storage162Page=id;pane.setAttribute('aria-label',name);pane.style.contentVisibility=id===section?'visible':'hidden';state.panes.push(pane);if(id===section){pane.append(content);state.built.add(id)}else pane.innerHTML='<div class="storage162-placeholder" aria-hidden="true"></div>';track.append(pane)}
  body.append(track);track.style.scrollBehavior='auto';
  // The first pane is already at scrollLeft 0. Measure on first input.
  state.width=0;
  if(state.index>0){state.width=track.clientWidth;track.scrollLeft=state.index*state.width}

  function ensure(i){const id=tabs[i]?.[0],pane=state.panes[i];if(!id||state.built.has(id)||!track.isConnected)return;pane.replaceChildren(build(id));state.built.add(id);metrics.built++}
  state.ensure=ensure;function visible(value){const first=Math.floor(value+.001),last=Math.ceil(value-.001);for(let i=0;i<state.panes.length;i++){const show=i>=first&&i<=last,pane=state.panes[i],visibility=show?'visible':'hidden';if(show)ensure(i);if(pane.style.contentVisibility!==visibility){if(!show)state.scrolls[i]=pane.scrollTop;pane.style.contentVisibility=visibility;if(show&&state.scrolls[i])pane.scrollTop=state.scrolls[i]}}}state.visible=visible;
  function changed(){state.lastScroll=performance.now();if(raf)return;raf=requestAnimationFrame(()=>{raf=0;if(current!==state||!track.isConnected)return;const width=state.width||=track.clientWidth;if(!width)return;const value=track.scrollLeft/width,index=Math.max(0,Math.min(tabs.length-1,Math.round(value))),requested=state.requestedIndex;visible(value);ensure(index);if(Math.abs(value-index)<.015&&!state.touching&&(requested==null||index===requested)){state.requestedIndex=null;if(index!==state.index){state.index=index;state.section=tabs[index][0];state.committing=true;try{go(state.section)}finally{state.committing=false}metrics.settles++}}})}
  track.addEventListener('scroll',changed,{passive:true});
  track.addEventListener('pointerdown',()=>{state.touching=true;state.requestedIndex=null},{passive:true});
  const release=()=>{if(!state.touching)return;state.touching=false;changed()};state.release=release;track.addEventListener('pointerup',release,{passive:true});track.addEventListener('pointercancel',release,{passive:true});track.addEventListener('scrollend',changed,{passive:true});
  // Warm just the virtual equipment window. Opening collections performs a scan, so keep it lazy.
  const equipment=tabs.findIndex(([id])=>id==='collection');
  if(equipment>=0&&Math.abs(state.index-equipment)===1){
   const warm=deadline=>{
    if(current!==state||!track.isConnected||state.touching||state.requestedIndex!=null||state.lastScroll||FrontierRuntime.busy||document.hidden)return;
    if(deadline&&deadline.timeRemaining()<14)return;
    ensure(equipment);
   };
   setTimeout(()=>{if(current!==state||!track.isConnected)return;
    if(window.requestIdleCallback)window.requestIdleCallback(warm);
    else requestAnimationFrame(()=>setTimeout(warm,0));
   },320);
  }
  return true;
 }
 function settle(next){const s=current;if(!s?.committing||!s.track.isConnected)return false;s.commit(next);return true}
 const oldGo=go;go=function(next){const s=current,index=s?.tabs.findIndex(t=>t[0]===next);if(s?.track.isConnected&&s.tabs.some(t=>t[0]===page)&&index>=0&&!s.committing){s.width||=s.track.clientWidth;s.ensure(index);s.requestedIndex=index;if(window.FrontierMotion?.reduced()){s.visible(index);s.track.scrollLeft=index*s.width;s.index=index;s.section=next;s.requestedIndex=null;s.committing=true;s.body.parentElement.classList.add('visual-storage-sliding');try{return oldGo(next)}finally{s.body.parentElement.classList.remove('visual-storage-sliding');s.committing=false}}s.track.scrollTo({left:index*s.width,behavior:'smooth'});return}if(s?.committing){s.body.parentElement.classList.add('visual-storage-sliding');try{return oldGo(next)}finally{s.body.parentElement.classList.remove('visual-storage-sliding')}}if(s){current=null;cancelAnimationFrame(raf);raf=0;}return oldGo(next)};
 for(const type of ['pointerup','pointercancel','blur'])window.addEventListener(type,()=>{if(current?.touching)current.release()},{capture:true,passive:true});
 window.addEventListener('resize',()=>{const s=current;if(s?.track.isConnected&&Math.abs(s.track.clientWidth-s.width)>1){s.width=s.track.clientWidth;s.track.scrollLeft=(s.requestedIndex??s.index)*s.width;FrontierStorageViewport148?.refresh()}},{passive:true});
 return{mount,settle,info:()=>({...metrics,index:current?.index,panes:current?.built.size})};
})();
