'use strict';
window.FrontierPack=(()=>{
 const patterns={PIONEER:['##','.#'],DEFENDER:['#.','##'],MEDIC:['#','#','#','#'],SNIPER:['####'],CASTER:['.#.','###'],SPECIAL:['##','.#','.#'],SUPPORT:['##','##'],WARRIOR:['##.','.##']};let draft=null,selected='core',drag=null;
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function shape(id,rotation=0,flip=false){const authored=globalThis.FrontierOperators163?.modules.has(id)?globalThis.FrontierOperatorCatalogV113?.forms.find(f=>f.operatorId===id)?.abilities?.backpack?.rows:null;let rows=(authored?authored.map(row=>row.replace(/■/g,'#').replace(/[^#]/g,'.')):patterns[FrontierCapture.units[id]?.profession]||patterns.PIONEER).map(row=>row.split(''));if(flip&&!authored)rows=rows.map(row=>row.reverse());for(let n=0;n<rotation;n++)rows=rows[0].map((_,x)=>rows.map(row=>row[x]).reverse());const cells=[];rows.forEach((row,y)=>row.forEach((v,x)=>{if(v==='#')cells.push([x,y])}));return{width:rows[0].length,height:rows.length,cells}}
 function core(plan){const w=plan?.core?.width||6,h=plan?.core?.height||6;return{width:w,height:h,cells:Array.from({length:w*h},(_,i)=>[i%w,Math.floor(i/w)])}}
 function pieces(plan){return[{id:'core',x:plan.core.x,y:plan.core.y,shape:core(plan)},...plan.pieces.map(p=>({...p,shape:shape(p.id,p.rotation,p.flip)}))]}
 function evaluate(plan){if(!plan||plan.version!==1||!plan.core||!Array.isArray(plan.pieces)||plan.pieces.length>12)return{ok:false,error:'背包配置格式不正確。'};if(!['6x6','6x7','7x7'].includes(core(plan).width+'x'+core(plan).height))return{ok:false,error:'核心尺寸未登錄。'};const cells=new Map(),all=pieces(plan);for(const [index,p]of all.entries()){if(!Number.isInteger(p.x)||!Number.isInteger(p.y)||p.x<0||p.y<0||p.x+p.shape.width>15||p.y+p.shape.height>15)return{ok:false,error:'背包任何一邊都不能超過15格。'};for(const [dx,dy]of p.shape.cells){const key=(p.x+dx)+','+(p.y+dy);if(cells.has(key))return{ok:false,error:'背包格子不可重疊。'};cells.set(key,index)}}const seed=plan.core.x+','+plan.core.y,seen=new Set([seed]),queue=[seed];for(let i=0;i<queue.length;i++){const [x,y]=queue[i].split(',').map(Number);for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){const key=(x+dx)+','+(y+dy);if(cells.has(key)&&!seen.has(key)){seen.add(key);queue.push(key)}}}if(seen.size!==cells.size)return{ok:false,error:'每個擴充包需以一條邊連到核心或其他擴充包。'};const coords=[...cells.keys()].map(key=>key.split(',').map(Number)),minX=Math.min(...coords.map(c=>c[0])),minY=Math.min(...coords.map(c=>c[1])),maxX=Math.max(...coords.map(c=>c[0])),maxY=Math.max(...coords.map(c=>c[1])),width=maxX-minX+1,height=maxY-minY+1,mask=Array.from({length:height},(_,y)=>Array.from({length:width},(_,x)=>cells.has((x+minX)+','+(y+minY))?'#':'.').join(''));return{ok:true,cells,width,height,mask,offset:{x:minX,y:minY},capacity:cells.size}}
 // 用現有格的邊界篩選落點，避免每個空座標都重算全隊形狀及連通性。
 function attach(plan,id){
  const used=evaluate(plan).cells;
  if(!used)return false;
  for(let rotation=0;rotation<4;rotation++){
   const part=shape(id,rotation);
   for(let y=0;y<=15-part.height;y++)for(let x=0;x<=15-part.width;x++){
    let adjacent=false,blocked=false;
    for(const [dx,dy] of part.cells){
     const a=x+dx,b=y+dy;
     if(used.has(a+','+b)){blocked=true;break}
     adjacent ||= used.has((a-1)+','+b)||used.has((a+1)+','+b)||used.has(a+','+(b-1))||used.has(a+','+(b+1))
    }
    if(blocked||!adjacent)continue;
    plan.pieces.push({id,x,y,rotation,flip:false});
    if(evaluate(plan).ok)return true;
    plan.pieces.pop()
   }
  }
  return false
 }
 function auto(ids=db.squad,base){
  const size=globalThis.FrontierTalent43?.effects(db).pack||0;
  const plan={version:1,core:{x:4,y:4,width:base?core(base).width:size===7?7:6,height:base?core(base).height:size?7:6},pieces:[]};
  for(const id of ids)if(!attach(plan,id))throw Error('自動拼接找不到空間，請調整編隊。');
  return plan
 }
 function ensure(){const size=globalThis.FrontierTalent43?.effects(db).pack||0,w=size===7?7:6,h=size?7:6;if(db.packPlan&&(core(db.packPlan).width!==w||core(db.packPlan).height!==h)){db.packPlanTalentArchive43??=structuredClone(db.packPlan);db.packPlan=auto()}if(!db.packPlan||JSON.stringify(db.packPlan.pieces.map(p=>p.id))!==JSON.stringify(db.squad)||!evaluate(db.packPlan).ok)db.packPlan=auto();return db.packPlan}
 // 局內編輯：以本局背包配置為草稿，戰鬥中不可調整。
 let runEdit=false;
 function open(){const r=R();if(r&&!r.result){if(r.battle){toast('戰鬥中不能調整背包。');return}runEdit=true;draft=structuredClone(r.grid?.packPlan||ensure())}else{runEdit=false;draft=structuredClone(ensure())}selected='core';editor()}
 /* 遠征招募模式：本局仍在招募名單內的每位幹員都提供格子，與出戰、支援及先行探索狀態無關。保留原位置，新幹員自動接上，無法接上時整體重排。 */
 function rosterPlan(plan,ids){
  if(!plan)return auto(ids);
  const keep=structuredClone(plan);
  keep.pieces=keep.pieces.filter(p=>ids.includes(p.id));
  if(!evaluate(keep).ok)return auto(ids,plan);
  for(const id of ids)if(!keep.pieces.some(p=>p.id===id)&&!attach(keep,id))return auto(ids,plan);
  return keep
 }
 function rosterIds(r=R()){return r?.recruitment144?.roster?.map(u=>u.id)||null}
 function needsRosterSync(r=R()){const ids=rosterIds(r),plan=r?.grid?.packPlan;if(!ids||!r.grid||r.result||r.battle)return false;if(!plan)return true;const cur=plan.pieces.map(p=>p.id);return cur.length!==ids.length||cur.some(id=>!ids.includes(id))}
 function syncRoster(){const r=R();if(!needsRosterSync(r))return false;applyRun(rosterPlan(r.grid.packPlan,rosterIds(r)));return true}
 function applyRun(plan){const r=R(),g=r.grid,oldCore=g.coreRect,layout=evaluate(plan);if(!layout.ok)throw Error(layout.error);g.width=layout.width;g.height=layout.height;g.mask=layout.mask;g.owners=Array.from({length:layout.height},(_,y)=>Array.from({length:layout.width},(_,x)=>(layout.cells.get((x+layout.offset.x)+','+(y+layout.offset.y))??'.').toString(36)).join(''));g.packPlan=structuredClone(plan);g.coreRect={x:plan.core.x-layout.offset.x,y:plan.core.y-layout.offset.y,w:core(plan).width,h:core(plan).height};if(FrontierExplorer.has(29))g.blocked=[[g.coreRect.x,g.coreRect.y],[g.coreRect.x+g.coreRect.w-1,g.coreRect.y],[g.coreRect.x,g.coreRect.y+g.coreRect.h-1],[g.coreRect.x+5,g.coreRect.y+5]];// 以核心為錨點，只重新安置落在失效格上的物品。側袋、保險箱保留原座標。
  for(const item of g.items){
   if((item.zone||'main')!=='main'||item.x==null)continue;
   if(!oldCore){item.x=item.y=null;continue}
   item.x+=g.coreRect.x-oldCore.x;item.y+=g.coreRect.y-oldCore.y
  }
  FrontierGrid.sync()}
 function editor(){if(!draft)return;const state=evaluate(draft),cells=Array.from({length:225},(_,i)=>{const x=i%15,y=Math.floor(i/15);return '<span class="pack-editor-cell" style="grid-column:'+(x+1)+';grid-row:'+(y+1)+'"></span>'}).join(''),parts=pieces(draft).map((p,index)=>p.shape.cells.map(([x,y])=>'<button class="pack-piece-cell '+(selected===p.id?'selected':'')+'" data-pack-piece="'+p.id+'" aria-label="'+(p.id==='core'?core(draft).width+'×'+core(draft).height+'核心':esc(FrontierCapture.units[p.id].name))+'" style="--piece-color:'+['#647f86','#8caf8d','#bba477','#819ec2','#b18eac','#bb957f','#79acb7','#ba9399','#a69cc1','#b1b781','#85ac9a','#889fbe','#b89178'][index]+';grid-column:'+(p.x+x+1)+';grid-row:'+(p.y+y+1)+'"></button>').join('')).join('');modal((runEdit?'編輯幹員背包':'五人背包拼裝')+' · 最長15×15','<p class="pack-editor-help">拖曳核心或彩色幹員包；點選後可旋轉／翻轉。只需不重疊、邊界內且互相連接。</p><div class="pack-editor" id="pack-editor">'+cells+parts+'</div><p class="pack-editor-status '+(state.ok?'':'invalid')+'">'+(state.ok?state.width+'×'+state.height+' 外框 · '+state.capacity+' 可用格':state.error)+'</p><div class="pack-owner-list">'+pieces(draft).map(p=>'<span>'+(p.id==='core'?'核心'+core(draft).cells.length+'格':esc(FrontierCapture.units[p.id].name)+' '+p.shape.cells.length+'格')+'</span>').join('')+'</div><div class="pack-editor-controls"><button onclick="FrontierPack.rotate()" '+(selected==='core'?'disabled':'')+'>旋轉90°</button><button onclick="FrontierPack.flip()" '+(selected==='core'||globalThis.FrontierOperators163?.modules.has(selected)?'disabled':'')+'>鏡像翻轉</button><button onclick="FrontierPack.reset()">自動拼接</button><button class="primary" '+(state.ok?'':'disabled')+' onclick="FrontierPack.confirm()">確認拼裝</button></div>','')}
 function rotate(){const p=draft?.pieces.find(p=>p.id===selected);if(p){p.rotation=(p.rotation+1)%4;const size=shape(p.id,p.rotation,p.flip);p.x=Math.min(p.x,15-size.width);p.y=Math.min(p.y,15-size.height)}editor()}
 function flip(){const p=draft?.pieces.find(p=>p.id===selected);if(p&&!globalThis.FrontierOperators163?.modules.has(p.id))p.flip=!p.flip;editor()}
 function reset(){draft=runEdit&&rosterIds()?auto(rosterIds(),R().grid.packPlan):auto();selected='core';editor()}
 function confirm(){const result=evaluate(draft);if(!result.ok){toast(result.error);return}if(runEdit){const plan=structuredClone(draft);draft=null;drag=null;selected=null;runEdit=false;FrontierRuntime.perform('pack-edit-run',()=>{applyRun(plan);save();return true}).then(ok=>{closeModal();render();if(ok)setTimeout(()=>FrontierScreen.openTool('bag'),0)});return}db.packPlan=structuredClone(draft);draft=null;drag=null;selected=null;save();closeModal();render()}
 document.addEventListener('pointerdown',event=>{const cell=event.target.closest?.('[data-pack-piece]'),board=cell?.closest('.pack-editor');if(!cell||!draft||!board?.closest('dialog')?.open)return;selected=cell.dataset.packPiece;drag={id:selected,x:event.clientX,y:event.clientY,pointer:event.pointerId,board};board.setPointerCapture(event.pointerId);event.preventDefault();board.querySelectorAll('.pack-piece-cell').forEach(el=>el.classList.toggle('selected',el.dataset.packPiece===selected))});
 document.addEventListener('pointermove',event=>{if(!drag||drag.pointer!==event.pointerId)return;event.preventDefault();for(const cell of drag.board.querySelectorAll('[data-pack-piece]'))if(cell.dataset.packPiece===drag.id){cell.style.transform='translate('+(event.clientX-drag.x)+'px,'+(event.clientY-drag.y)+'px)';cell.style.zIndex=5}},{passive:false});
 document.addEventListener('pointerup',event=>{if(!drag||drag.pointer!==event.pointerId)return;const state=drag;drag=null;if(!draft||!state.board.closest('dialog')?.open)return;const pitch=state.board.getBoundingClientRect().width/15,p=state.id==='core'?draft.core:draft.pieces.find(p=>p.id===state.id),dimensions=state.id==='core'?core(draft):shape(p.id,p.rotation,p.flip);p.x=Math.max(0,Math.min(15-dimensions.width,p.x+Math.round((event.clientX-state.x)/pitch)));p.y=Math.max(0,Math.min(15-dimensions.height,p.y+Math.round((event.clientY-state.y)/pitch)));editor()});document.addEventListener('pointercancel',event=>{if(!drag||drag.pointer!==event.pointerId)return;const board=drag.board;drag=null;if(draft&&board?.closest('dialog')?.open)editor()});
 const oldStart=startRun;startRun=function(){if((!R()||R().result)&&db.squad?.length===5)ensure();const previous=R();oldStart();const r=R();if(r&&r!==previous&&r.team?.length===5){const ids=r.team.map(a=>a.id),saved=ensure(),plan=JSON.stringify(saved.pieces.map(p=>p.id))===JSON.stringify(ids)?saved:auto(ids),layout=evaluate(plan),g=r.grid;g.width=layout.width;g.height=layout.height;g.mask=layout.mask;g.owners=Array.from({length:layout.height},(_,y)=>Array.from({length:layout.width},(_,x)=>String(layout.cells.get((x+layout.offset.x)+','+(y+layout.offset.y))??'.')).join(''));g.formationVersion=2;g.packPlan=structuredClone(plan);g.coreRect={x:plan.core.x-layout.offset.x,y:plan.core.y-layout.offset.y,w:core(plan).width,h:core(plan).height};if(FrontierExplorer.has(29))g.blocked=[[g.coreRect.x,g.coreRect.y],[g.coreRect.x+g.coreRect.w-1,g.coreRect.y],[g.coreRect.x,g.coreRect.y+g.coreRect.h-1],[g.coreRect.x+5,g.coreRect.y+5]];for(const item of g.items)item.x=item.y=null;FrontierGrid.sync();save();render()}};
 const oldRender=render;render=function(){oldRender();if(false&&page==='run'&&!R()){const root=document.querySelector('.context-prep'),minor=root?.querySelector('.context-prep-minor');if(root&&minor&&!root.querySelector('.pack-config-button')){const plan=ensure(),s=evaluate(plan),button=document.createElement('button');button.className='pack-config-button';button.setAttribute('onclick','FrontierPack.open()');button.textContent='拼裝背包 · '+s.capacity+'格';minor.append(button)}}};
 // Older saves allow up to eight pieces. Extended formations must match the recruited roster.
 function validRosterPieces323(parts,st){
  if(parts.length<=8)return true;
  const ids=new Set(parts.map(p=>p.id));
  return !!st.formation175&&parts.length===st.roster.length&&ids.size===parts.length&&st.roster.every(u=>ids.has(u.id))
 }
 const oldValid=validSave;validSave=function(v){if(!oldValid(v))return false;if(v.packPlan){try{if(v.packPlan.pieces.length>8||!evaluate(v.packPlan).ok||v.packPlan.pieces.some(p=>!FrontierCombat.operators[p.id]||!Number.isInteger(p.rotation)||p.rotation<0||p.rotation>3||typeof p.flip!=='boolean')||new Set(v.packPlan.pieces.map(p=>p.id)).size!==v.packPlan.pieces.length)return false}catch{return false}}const g=v.run?.grid;if(g?.mask&&g.packPlan){try{const expected=evaluate(g.packPlan);if(!expected.ok||JSON.stringify(expected.mask)!==JSON.stringify(g.mask)||(v.run.recruitment144?!validRosterPieces323(g.packPlan.pieces,v.run.recruitment144):g.packPlan.pieces.length!==5)||!v.run.recruitment144&&JSON.stringify(g.packPlan.pieces.map(p=>p.id))!==JSON.stringify(v.run.team.map(a=>a.id)))return false}catch{return false}}if(g?.mask&&(!Array.isArray(g.mask)||g.mask.length!==g.height||g.mask.some(row=>typeof row!=='string'||row.length!==g.width||!/^[#.]+$/.test(row))||!g.coreRect||!['6x6','6x7','7x7'].includes(g.coreRect.w+'x'+g.coreRect.h)))return false;return true};
 return{shape,pieces,evaluate,auto,ensure,open,rotate,flip,reset,confirm,applyRun,syncRoster,needsRosterSync};
})();
