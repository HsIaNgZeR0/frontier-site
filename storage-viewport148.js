'use strict';
// Presentation only: all item buttons retain their UID and original handlers.
window.FrontierStorageViewport148=(()=>{
 const views=new WeakMap();let frame=0;
 const metrics={mounts:0,updates:0};
 let viewportWidth=innerWidth,viewportHeight=innerHeight;
 const dimensions=()=>({columns:viewportWidth<380?3:viewportWidth<700?4:Math.min(8,Math.max(4,Math.floor((viewportWidth-48)/112))),height:156,gap:6});
 const gridClass='visual-item-grid ui-stock-grid equipment60-grid equipment142-grid';
 function equipmentGrid(items,build){
  const d=dimensions(),count=items.length<32?items.length:(Math.ceil(viewportHeight/(d.height+d.gap))+3)*d.columns;
  const ids=items.map(i=>i.uid),encoded=JSON.stringify(ids).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  return '<div class="'+gridClass+'" data-equipment184-uids="'+encoded+'" style="--equipment142-columns:'+d.columns+';--equipment148-height:'+d.height+'px">'+items.slice(0,count).map(build).join('')+'</div>';
 }
 function layout188(grid,d=dimensions()){
  grid.style.setProperty('--equipment148-height',d.height+'px');grid.style.setProperty('--equipment142-columns',String(d.columns));
  grid.style.setProperty('gap',d.gap+'px','important');grid.style.setProperty('grid-template-columns','repeat('+d.columns+',minmax(0,1fr))','important');
 }
 function materialize(state,first,end){
  if(!state.ids)return;const missing=[];
  for(let i=first;i<end;i++)if(!state.items[i])missing.push(i);
  if(!missing.length)return;
  const box=document.createElement('template');box.innerHTML=FrontierEquipmentUI139.tiles184(missing.map(i=>state.ids[i]));
  const byUid=new Map([...box.content.children].map(n=>[n.dataset.equipmentUid,n]));
  for(const i of missing){const node=byUid.get(state.ids[i]);if(node)state.items[i]=node;}
 }
 function paint(grid,state,first=0){
  const d=dimensions(),rows=Math.ceil(state.items.length/d.columns),count=Math.ceil(viewportHeight/(d.height+d.gap))+3;
  first=Math.max(0,Math.min(Math.max(0,rows-count),first));
  const end=Math.min(rows,first+count),key=[d.columns,d.height,first,end].join(':');if(key===state.key)return;
  state.key=key;state.first=first;state.columns=d.columns;state.height=d.height;
  layout188(grid,d);
  const nodes=[];
  if(first){state.before.style.height=(first*(d.height+d.gap)-d.gap)+'px';nodes.push(state.before)}
  materialize(state,first*d.columns,end*d.columns);
  nodes.push(...state.items.slice(first*d.columns,end*d.columns).filter(Boolean));
  if(end<rows){state.after.style.height=((rows-end)*(d.height+d.gap)-d.gap)+'px';nodes.push(state.after)}
  const desired=new Set(nodes);
  for(const child of [...grid.children])if(!desired.has(child))child.remove();
  let cursor=grid.firstChild;
  for(const node of nodes){
   if(node===cursor){cursor=cursor.nextSibling;continue}
   grid.insertBefore(node,cursor);
  }
  metrics.updates++;
 }
 function prepare(root){for(const grid of root.querySelectorAll('.equipment142-grid')){
  layout188(grid);if(views.has(grid))continue;let ids=null;try{ids=JSON.parse(grid.dataset.equipment184Uids||'null')}catch{}
  const children=[...grid.children],items=ids?Array(ids.length).fill(null):children;if(items.length<32)continue;
  if(ids){const byUid=new Map(children.map(n=>[n.dataset.equipmentUid,n]));ids.forEach((uid,i)=>items[i]=byUid.get(uid)||null);}
  const spacer=()=>{const n=document.createElement('div');n.className='equipment148-spacer';n.setAttribute('aria-hidden','true');return n};
  const state={items,ids,before:spacer(),after:spacer(),key:null};views.set(grid,state);grid.classList.add('equipment148-window');paint(grid,state);metrics.mounts++;
 }schedule()}
 function update(){frame=0;const jobs=[],tops=new Map();for(const grid of document.querySelectorAll('#app .equipment148-window,#app .equipment142-grid[data-equipment184-uids]')){
  const pane=grid.closest('.storage162-pane');if(pane?.style.contentVisibility==='hidden')continue;const state=views.get(grid);if(!state){layout188(grid);continue;}
  const scroller=grid.closest('.storage162-pane,.screen-workspace-body');if(!tops.has(scroller))tops.set(scroller,scroller?.getBoundingClientRect().top||0);const top=tops.get(scroller),rect=grid.getBoundingClientRect(),d=dimensions();
  jobs.push([grid,state,Math.floor(Math.max(0,top-rect.top)/(d.height+d.gap))-2]);
 }for(const args of jobs)paint(...args)}
 function schedule(){if(!frame)frame=requestAnimationFrame(update)}
 document.addEventListener('scroll',e=>{if(e.target?.classList?.contains('visual-storage')||e.target?.classList?.contains('storage162-pane'))schedule()},{capture:true,passive:true});
 window.addEventListener('resize',()=>{viewportWidth=innerWidth;viewportHeight=innerHeight;schedule()},{passive:true});
 return{prepare,equipmentGrid,refresh:schedule,info:()=>({...metrics}),all:grid=>{const s=views.get(grid);if(!s)return [...grid.children];materialize(s,0,s.items.length);return s.items.filter(Boolean)}};
})();
