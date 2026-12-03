'use strict';
window.FrontierVisualUI=(()=>{
 const tabs=[['warehouse','倉庫'],['collection','戰術裝備'],['containers','待開封'],['collections','收藏櫃']],catalog=FrontierInventory.definitions;let storageFilter='all',storageSearch='',sorted=false,expanded=new Set(),hold=null,tip=null,suppress=0;
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const wallets={'wallet:green':['綠資格憑證','每日商店兌換素材與補給。','每日委託、敵人研究與收藏委託。',()=>db.wallet.green],'wallet:yellow':['黃資格憑證','高級商店兌換稀有物資與定向招募。','每週委託、重複招募與指定收藏委託。',()=>db.wallet.yellow],'wallet:synth':['合成玉','幹員尋訪使用，每次600合成玉。','每週委託、遊戲內獎勵與源石轉換。',()=>db.wallet.synth],'wallet:exp':['博士經驗','提升博士等級，最高120級。','完成每日委託、遠征及其他行動。',()=>db.doctor.total],'wallet:ticket':['尋訪憑證','進行幹員尋訪，優先於合成玉消耗。','每週高級商店及指定獎勵。',()=>FrontierRecruitment.ensure().tickets]};
 function walletTile(id,n){return '<span class="visual-wallet-tile" data-item-id="'+id+'" role="img" aria-label="'+wallets[id][0]+' ×'+n+'">'+(id==='wallet:ticket'?FrontierIcons.html(id):(window.FrontierCurrencyIcons?.html(id)||'<i>'+wallets[id][0]+'</i>'))+'<b>'+n+'</b></span>'}
 let storageCounts149=null;
 function quantity(id){if(storageCounts149?.has(id))return storageCounts149.get(id);const d=catalog[id];if(!d)return 0;return d.category==='legacyRelic'?db.stock[id]||0:FrontierMobile.count(id)}
 function total(id){let n=quantity(id);const r=R();if(r&&!r.result){n+=(r.field?.materials?.[id]||0)+(r.bag||[]).filter(x=>x===id).length;for(const item of [...r.equipment?.items||[],...r.itemCargo||[]])if(item.itemId===id)n+=item.qty||1;for(const item of r.secureGrid?.items||[])if(item.id===id)n+=item.qty||1}return n}
 function tile(id,n=quantity(id),click=true){const d=catalog[id];return '<button class="visual-item rarity-'+(d?.rarity||2)+'" data-visual-item="'+esc(id)+'" aria-label="'+esc(d?.name||id)+' ×'+n+'" '+(click?'onclick="FrontierVisualUI.details(\''+esc(id)+'\')"':'')+'>'+FrontierIcons.html(id)+'<span class="visual-item-count">'+n.toLocaleString()+'</span></button>'}
 function related(id){const match=id.match(/^(mat_.+_t|med_.+_t)(\d)$/);return match?Object.values(catalog).filter(d=>d.id.startsWith(match[1])&&/^\d$/.test(d.id.slice(match[1].length))).sort((a,b)=>a.rarity-b.rarity):[]}
 function info(id,instanceUid){if(id.startsWith('survey_pack_'))return '<h3>'+ (id.endsWith('silver')?'銀':'藍')+'色材料自選包</h3><p>'+FrontierSurveyV27.packDescription(id.slice('survey_pack_'.length))+' 取消不消耗。</p>';if(wallets[id]){const w=wallets[id];return '<h3>'+w[0]+'</h3><p>目前總量 '+w[3]().toLocaleString()+'</p><h4>用途</h4><p>'+w[1]+'</p><h4>獲得途徑</h4><p>'+w[2]+'</p><p>獨立資源，沒有上下位合成關係。</p>'}const d=catalog[id];if(!d){const story=window.FrontierAdventure?.relics[id];if(story)return '<h3>'+esc(story.name)+'</h3><p>本局持有 '+(R()?.story?.relics.includes(id)?1:0)+' · '+(db.exploration?.relicArchive[id]?'調查已記錄':'尚未記錄')+'</p><h4>用途</h4><p>'+esc(story.text)+'</p><h4>取得途徑</h4><p>遠征中的指定事件。調查紀錄保留，效果限本局；沒有上下位合成。</p>';const relic=relics.find(x=>x.id===id);return relic?'<h3>'+esc(relic.name)+'</h3><p>持有 '+(db.stock[id]||0)+(id==='compass'?' · 標準配發':'')+'</p><p>'+esc(relicEffects[id]||relic.desc||'紀念遺物')+'</p>':'';}if(d.category==='equipment'&&d.equipmentKind)return equipmentInfo58(d,instanceUid);const chain=related(id),recipe=FrontierInventory.recipes[d.recipe];return '<div class="visual-item-detail">'+FrontierIcons.html(id)+'<h3>'+esc(d.name)+'</h3><p>持有總量 <b>'+total(id)+'</b> · 倉庫 '+quantity(id)+'</p><p>'+esc(d.description)+'</p>'+(d.category==='collection'?collectionInfo(d):'')+'<h4>獲得途徑</h4><p>'+esc((d.sources||[]).map(key=>key.startsWith('recipe:')?'基建製作':FrontierInventory.sources[key]?.name||key).join('、')||'依物品事件取得')+'</p><h4>製作與用途</h4><p>'+esc(recipe?recipe.materials.map(m=>(catalog[m.item]?.name||m.item)+' ×'+m.qty).join('、')+'；輸出 '+(recipe.output?.qty||1)+'份':'沒有通用製作配方；'+d.description)+'</p>'+(chain.length?'<h4>同系列上下位階</h4><div class="visual-tier-chain">'+chain.map(x=>'<span class="'+(x.id===id?'current':'')+'">'+FrontierIcons.html(x.id)+'<small>'+esc(x.name)+'</small></span>').join('')+'</div><p class="tiny muted">實際合成依各物品配方，不會自動向上轉換。</p>':'<p class="tiny muted">此物品沒有同族上下位轉換；以指定來源或獨立配方取得。</p>')+'</div>'}
 function equipmentInfo58(d,instanceUid){const item=instanceUid?[...db.inventory.items,...(R()?.equipment?.items||[])].find(i=>i.uid===instanceUid):null,recipe=FrontierInventory.recipes[d.recipe],kind=d.equipmentKind==='explore'?'探索裝備':'戰術裝備',source=(d.sources||[]).map(key=>key.startsWith('recipe:')?'基建製作':FrontierInventory.sources[key]?.name||key).join('、'),stats=Object.entries(item?FrontierEquipmentRegistry139.E.stats(item):d.stats||{}).filter(([,n])=>n).map(([k,n])=>'<span>'+esc(({atk:'攻擊',def:'防禦',hp:'生命',res:'法抗'})[k]||k)+' <b>+'+Math.round(n*100)/100+'</b></span>').join('');return '<article class="visual-item-detail equipment-detail58"><div class="equipment-detail58-art">'+FrontierIcons.html(d.id)+'</div><header><p class="equipment-detail58-kicker">'+esc(FrontierInventory.qualityName(d.rarity))+' <i>／</i> '+kind+'</p><h3>'+esc(d.name)+'</h3>'+FrontierEquipmentUI139.slotMarks(d.capacity,d)+'</header>'+(stats?'<div class="equipment-detail58-stats">'+stats+'</div>':'')+'<section class="equipment-detail58-effect"><h4>裝備效果</h4><p>'+esc(d.description)+'</p></section><div class="equipment-detail58-meta"><span>持有 <b>'+total(d.id)+'</b> · 倉庫 '+quantity(d.id)+'</span></div><section class="equipment-detail58-provenance"><h4>獲得與製作</h4><p>'+esc(source||'遠征裝備補給')+'</p>'+(recipe?'<p>'+esc(recipe.materials.map(m=>(catalog[m.item]?.name||m.item)+' ×'+m.qty).join('、'))+'</p>':'')+'</section></article>'}
 function collectionInfo(d){const info=FrontierCollections.dropInfo(d);return '<p><b>'+info.rarity+'</b> · '+info.size+' 格</p><p>'+esc(info.text)+'</p>'+(d.originalSource?'<p>原作：<a href="'+esc(d.originalSource)+'" target="_blank" rel="noopener noreferrer">'+esc(d.originalEvent)+'</a></p>':d.artReference?'<p>原作圖像參照：<a href="'+esc(d.artReference.source)+'" target="_blank" rel="noopener noreferrer">'+esc(d.artReference.name)+'</a></p><p>'+esc(d.artReference.note)+'</p>':'');}
 function accessDetails(uid){
  const item=db.inventory.items.find(i=>i.uid===uid),d=item&&catalog[item.itemId];
  if(d?.category!=='searchTool')return;
  modal(d.name,'<div class="search174-access-detail">'+FrontierIcons.access(item)+'</div><p>'+esc(d.description)+'</p>','');
 }
 function details(id){if(id.startsWith('survey_pack_')){FrontierSurveyV27.choosePack(id.replace('survey_pack_',''));return}const d=catalog[id];if(!d){if(window.FrontierAdventure?.relics[id])modal(FrontierAdventure.relics[id].name,info(id),'');return}const items=db.inventory.items.filter(i=>i.itemId===id);modal(d.name,info(id)+(d.category==='equipment'?items.map(i=>'<section class="panel"><div class="visual-button-wrap">'+Object.keys(FrontierCombat.operators).map(op=>'<button onclick="FrontierEquipment.equip(\''+i.uid+'\',\''+op+'\');FrontierVisualUI.details(\''+id+'\')">給'+esc(FrontierCapture.units[op].name)+'</button>').join('')+'</div></section>').join(''):'')+(d.category==='collection'?items.map(i=>'<div class="visual-button-wrap"><button onclick="FrontierCollections.exhibit(\''+i.uid+'\');FrontierVisualUI.details(\''+id+'\')">'+(db.collections.display.includes(i.uid)?'撤下展示':'放入展示櫃')+'</button><button onclick="FrontierCollections.unlock(\''+i.uid+'\');FrontierVisualUI.details(\''+id+'\')">'+(i.locked?'解除鎖定':'鎖定收藏')+'</button>'+(d.kind==='貿'?'<button onclick="FrontierCollections.trade(\''+i.uid+'\')">收藏委託</button>':'')+'</div>').join(''):'')+(false?'<p>'+esc(relics.find(r=>r.id===id)?.story||'')+'</p>'+(relicEffects[id]?'<button '+(id!=='compass'&&!db.stock[id]?'disabled':'')+' onclick="equip(\''+id+'\')">'+(db.equipped===id?'已選為攜帶遺物':'選為下次攜帶遺物')+'</button>':''):'')+'<button onclick="FrontierInventory.describe(\''+id+'\')">完整物品與配方資料</button>','')}
 let orderInput=null,orderList=null,orderLength=0,orderCounter=null,orderCatalogSize=0;
 function order(){db.visualInventory??={version:1,order:[]};const list=db.visualInventory.order,size=Object.keys(catalog).length,input=JSON.stringify([db.progress?.materials,db.progress?.records,db.medicine?.stock,db.capture?.devices,db.stock,db.survey27?.tickets,(db.inventory?.items||[]).map(i=>[i.itemId,i.qty])]);if(input===orderInput&&orderList===list&&orderLength===list.length&&orderCounter===FrontierMobile.count&&orderCatalogSize===size)return list;const known=new Set(list),physical=new Map();for(const item of db.inventory.items)physical.set(item.itemId,(physical.get(item.itemId)||0)+(item.qty||0));for(const d of Object.values(catalog)){const n=['material','record','medicine','captureDevice','feed','legacyRelic'].includes(d.category)?quantity(d.id):(physical.get(d.id)||0);if(n>0&&!known.has(d.id)){list.push(d.id);known.add(d.id)}}orderInput=input;orderList=list;orderLength=list.length;orderCounter=FrontierMobile.count;orderCatalogSize=size;return list}
 function sort(){sorted=!sorted;render()}
 function group(id){const match=id.match(/^(mat_.+)_t\d$/)||id.match(/^(med_.+)_t\d$/);return match?.[1]||catalog[id]?.slot||catalog[id]?.category||id}
 function shelf(region){expanded.has(region)?expanded.delete(region):expanded.add(region);render()}
 function filterStorage(value){storageFilter=value;render()}
 function searchStorage(value){storageSearch=value;const q=value.trim().toLocaleLowerCase();let count=0;for(const node of document.querySelectorAll('.ui-stock-item')){const d=catalog[node.dataset.stockId],yes=!q||(d.name+' '+d.description).toLocaleLowerCase().includes(q);node.hidden=!yes;if(yes)count++}const label=document.querySelector('.ui-stock-count');if(label)label.textContent=count+'種持有物品'}
 function preciousTiles(){if(!['all','other'].includes(storageFilter))return '';const q=FrontierSurveyEngineV27.ensure(db),cards=[['wallet:ticket','尋訪憑證',db.recruitment?.tickets||0,"go('recruitment')"],...['silver','blue'].map(k=>['survey_pack_'+k,(k==='silver'?'銀':'藍')+'色材料自選包',q.packs[k],"FrontierSurveyV27.choosePack('"+k+"')"])];return '<div class="visual-item-grid ui-stock-grid precious-grid">'+cards.filter(x=>x[2]>0&&(!storageSearch||x[1].includes(storageSearch))).map(([id,name,n,click])=>'<button class="visual-item rarity-'+(id.includes('silver')?5:id.includes('blue')?4:6)+'" data-visual-item="'+id+'" aria-label="'+name+' ×'+n+'" onclick="'+click.replaceAll('"','&quot;')+'">'+FrontierIcons.html(id)+'<span class="visual-item-count">'+n+'</span></button>').join('')+'</div>'}
 const windowPage=()=>page;
 function commitStoragePage162(next){page=next;selected=null}
 function storage(body,page=windowPage(),preview=false){
  const prior=storageCounts149,counts=new Map();
  for(const item of db.inventory.items)counts.set(item.itemId,(counts.get(item.itemId)||0)+(item.qty||1));
  for(const d of Object.values(catalog))if(!['material','record','medicine','captureDevice','legacyRelic'].includes(d.category)&&!counts.has(d.id))counts.set(d.id,0);
  storageCounts149=counts;
  try{return buildStorage149(body,page,preview)}finally{storageCounts149=prior}
 }
 function buildStorage149(body,page,preview){const sequence=order(),positions=new Map(sequence.map((id,i)=>[id,i]));let html='<div class="visual-storage-head"><h2>'+tabs.find(([p])=>p===page)[1]+'</h2>'+(page==='warehouse'?'<button onclick="FrontierVisualUI.sort()">'+(sorted?'入庫順序':'快速整理')+'</button>':'')+'</div><nav class="visual-storage-tabs">'+tabs.map(([p,name])=>'<button class="'+(page===p?'active':'')+'" onclick="go(\''+p+'\')">'+name+'</button>').join('')+'</nav>';
 if(page==='warehouse'){let rows=Object.values(catalog).filter(d=>!d.balance?.legacy&&!d.retired139&&!['container','collection','legacyRelic','equipment','runModule'].includes(d.category)&&quantity(d.id)>0&&(storageFilter==='all'||storageFilter==='material'&&['material','record'].includes(d.category)||storageFilter==='other'&&!['material','record','equipment','medicine','device'].includes(d.category)||d.category===storageFilter));rows.sort((a,b)=>sorted?b.rarity-a.rarity||group(a.id).localeCompare(group(b.id))||a.id.localeCompare(b.id):(positions.get(a.id)??-1)-(positions.get(b.id)??-1));html+='<label class="ui-stock-search">搜尋名稱或用途<input type="search" aria-label="搜尋持有物品" value="'+esc(storageSearch)+'" oninput="FrontierVisualUI.searchStorage(this.value)"></label><nav class="ui-stock-filters" aria-label="庫存品類">'+[['all','全部'],['material','材料和 EXP'],['medicine','戰術補給'],['other','珍貴物品']].map(([id,name])=>'<button class="'+(storageFilter===id?'active':'')+'" aria-pressed="'+(storageFilter===id)+'" onclick="FrontierVisualUI.filterStorage(\''+id+'\')">'+name+'</button>').join('')+'</nav><p class="ui-stock-count">'+rows.length+'種持有物品</p><div class="visual-item-grid ui-stock-grid">'+rows.flatMap(d=>d.category==='searchTool'?db.inventory.items.filter(item=>item.itemId===d.id).map(item=>'<div class="ui-stock-item" data-stock-id="'+d.id+'" data-access-instance="'+esc(item.uid)+'"><button class="visual-item rarity-'+d.rarity+'" data-visual-item="'+d.id+'" aria-label="'+esc(d.name)+'" onclick="FrontierVisualUI.accessDetails(&quot;'+esc(item.uid)+'&quot;)">'+FrontierIcons.access(item)+'</button></div>'):['<div class="ui-stock-item" data-stock-id="'+d.id+'">'+tile(d.id)+'</div>']).join('')+'</div>'+(rows.length?'':'<p class="visual-empty">安全帶回的物資會顯示在這裡。</p>')+preciousTiles()}
 if(page==='containers'){const boxes=db.inventory.items.filter(i=>catalog[i.itemId]?.category==='container');html+='<div class="visual-item-grid">'+boxes.map(i=>'<button class="visual-item rarity-'+catalog[i.itemId].rarity+'" data-visual-item="'+i.itemId+'" aria-label="'+esc(catalog[i.itemId].name)+'" onclick="FrontierContainers.openBase(\''+i.uid+'\')">'+FrontierIcons.html(i.itemId)+'<span class="visual-item-count">1</span></button>').join('')+'</div>'+(boxes.length?'':'<p class="visual-empty">目前沒有待開封存箱。</p>')}
 if(page==='collections'){const c=FrontierCollections.scan();html+='<p class="ui-stock-count">收藏需安全帶回才登錄。展開地區可查稀有度、大小和掉落來源。</p>'+FrontierExpedition.regions.map(region=>{const rows=FrontierCollections.entries.filter(d=>d.region===region.id);return '<section class="visual-collection-shelf"><button class="visual-shelf-heading" aria-expanded="'+expanded.has(region.id)+'" onclick="FrontierVisualUI.shelf(\''+region.id+'\')"><b>'+esc(region.name)+'</b><span>'+rows.filter(d=>c.archive[d.id]).length+' / '+rows.length+'　'+(expanded.has(region.id)?'−':'+')+'</span></button>'+(expanded.has(region.id)?'<div class="visual-item-grid">'+rows.map(d=>c.archive[d.id]?tile(d.id):'<div style="opacity:.55">'+tile(d.id,0)+'</div>').join('')+'</div>':'')+'</section>'}).join('')}
 if(page==='collection')html+=FrontierEquipmentUI139.shelf60();body.innerHTML=html;body.classList.add('visual-scroll-page','visual-storage');if(page==='warehouse'&&!preview)searchStorage(storageSearch);if(page==='containers'&&db.containers.activeBox){body.innerHTML='<nav class="visual-storage-tabs">'+tabs.map(([p,name])=>'<button onclick="go(\''+p+'\')">'+name+'</button>').join('')+'</nav>'+FrontierContainers.boxView(db.inventory.items.find(i=>i.uid===db.containers.activeBox))}
 window.FrontierStorageViewport148?.prepare(body);
 const nav=body.querySelector('.visual-storage-tabs'),content=document.createElement('div');
 content.className='visual-storage-content';
 while(nav.nextSibling)content.append(nav.nextSibling);
 nav.after(content);
 if(!preview){if(window.FrontierStorageCarousel162?.mount(body,page,tabs,id=>{const view=document.createElement('div');storage(view,id,true);return view.querySelector('.visual-storage-content')},next=>{commitStoragePage162(next);const tab=tabs.find(t=>t[0]===next),head=body.querySelector('.visual-storage-head');if(head)head.innerHTML='<h2>'+tab[1]+'</h2>'+(next==='warehouse'?'<button onclick="FrontierVisualUI.sort()">'+(sorted?'入庫順序':'快速整理')+'</button>':'');for(const [i,b]of [...nav.querySelectorAll('button')].entries())b.classList.toggle('active',tabs[i][0]===next);FrontierStorageViewport148?.refresh()}))return;storagePreviews.delete(body);prepareStorage(body,page);}
 }
 function equipment(){modal('裝備整備',FrontierEquipment.view(),'')}
 let dispatchType=null;
 function dispatchOpen(type){
  const t=FrontierDispatch.templates[type];if(!t)return;
  dispatchType=type;FrontierDispatch.clearSelection();
  const portraits=FrontierDispatch.eligible().map(u=>{
   const name=FrontierCapture.units[u.id].name;
   return `<button class="dispatch-portrait" data-dispatch-uid="${esc(u.uid)}" aria-label="${esc(name)}" aria-pressed="false" onclick="FrontierVisualUI.dispatchPick(this.dataset.dispatchUid)">${portrait(u.id)}<b aria-hidden="true">✓</b></button>`;
  }).join('');
  modal(t.name,'<p>可同時在基建工作與出戰。</p><div class="visual-dispatch-people">'+(portraits||'<p>目前沒有可外派的幹員。</p>')+'</div><p data-dispatch-preview aria-live="polite"></p>','<button class="primary visual-dispatch-launch" disabled onclick="FrontierVisualUI.dispatchStart()">確認出勤</button>');
  dispatchPreview();
 }
 function dispatchPreview(){
  const t=FrontierDispatch.templates[dispatchType], selected=FrontierDispatch.selected, jobs=FrontierDispatch.ensure().jobs.length, capacity=FrontierDispatch.capacity();
  const plan=FrontierDispatch.plan(dispatchType,selected), dialog=document.querySelector('#modal[open]');
  const preview=dialog?.querySelector('[data-dispatch-preview]');if(!preview)return;
  const ready=jobs<capacity&&(db.base151?.rulesVersion===600||db.basev2.dispatch>0);
  preview.textContent=`已選 ${selected.length}／${t.members} 人 · 隊位 ${jobs}／${capacity}`+(plan?` · 約 ${Number(plan.hours.toFixed(1))} 小時 · 成功率 ${Math.round(plan.success*100)}%`:'');
  for(const button of dialog.querySelectorAll('[data-dispatch-uid]')){
   const chosen=selected.includes(button.dataset.dispatchUid);
   button.setAttribute('aria-pressed',String(chosen));
   button.disabled=!chosen&&selected.length>=t.members;
  }
  dialog.querySelector('.visual-dispatch-launch').disabled=!plan||!ready;
 }
 function dispatchPick(uid){FrontierDispatch.choose(uid,FrontierDispatch.templates[dispatchType].members);dispatchPreview()}
 function dispatchStart(){const before=FrontierDispatch.ensure().jobs.length;FrontierDispatch.start(dispatchType);if(FrontierDispatch.ensure().jobs.length>before){closeModal();dispatchType=null}else dispatchPreview()}
 function dispatchBody(body){body.classList.add('visual-scroll-page','visual-dispatch');body.innerHTML=FrontierDispatch.view()}
 function fanHand(){if(R()?.operatorSystemVersion===113){document.querySelector('.screen-combat-body .hand')?.classList.add('fan-hand');return}const hand=document.querySelector('.screen-combat-body .hand');if(!hand)return;const cards=[...hand.querySelectorAll('.play-card')],n=cards.length,width=hand.clientWidth,spread=Math.min(57,(width-104)/Math.max(1,n-1)),arc=Math.max(4,28-n*1.5);hand.classList.add('fan-hand');cards.forEach((card,i)=>{const p=i-(n-1)/2;card.style.left=((width-78)/2+p*spread)+'px';card.style.top=(Math.abs(p)/Math.max(1,n/2)*9)+'px';card.style.transform='rotate('+(p/Math.max(1,n-1)*arc)+'deg)';card.style.zIndex=10+i});}
 document.addEventListener('pointerdown',event=>{const card=event.target.closest?.('.fan-hand .play-card');if(card&&!document.querySelector('#modal')?.open){document.querySelectorAll('.fan-focused').forEach(c=>c.classList.remove('fan-focused'));card.classList.add('fan-focused')}},true);function clearFan(){document.querySelectorAll('.fan-focused').forEach(c=>c.classList.remove('fan-focused'))}window.addEventListener('pointerup',clearFan);window.addEventListener('pointercancel',clearFan);
 let medkitChoice=false,contractDraft=null;
 function prep(){const root=document.querySelector('.context-prep');if(!root||root.dataset.visualPrep)return;root.dataset.visualPrep='true';const minor=root.querySelector('.context-prep-minor');minor.innerHTML='<button onclick="FrontierScreen.openForecast()">環境預報</button><button onclick="FrontierScreen.doctorCards()">博士通用牌<br><b id="doctor-card-count">'+FrontierOperatorGameV113.tacticalLoadout().length+' / 5 張</b></button>';const box=document.createElement('div');box.className='visual-prep-checks';const original=document.getElementById('medkit'),label=document.createElement('label');if(original){original.checked=medkitChoice&&!original.disabled;original.addEventListener('change',()=>{medkitChoice=original.checked});label.append(original,document.createTextNode('急救包 · '+medPrice()+'龍門幣'));box.append(label)}box.insertAdjacentHTML('beforeend','<label><input type="checkbox" '+(FrontierContracts.ensure().selected.length?'checked':'')+' onchange="FrontierVisualUI.contractCheck(this.checked)">危機合約</label>');minor.after(box)}
 function relicPicker(){toast('舊版攜行遺物已停用，持有紀錄保留。');return;modal('選擇攜帶遺物','<div class="visual-item-grid">'+relics.filter(d=>relicEffects[d.id]&&(d.id==='compass'||db.stock[d.id]>0)).map(d=>'<button class="visual-item" data-visual-item="'+d.id+'" aria-label="'+esc(d.name)+'" onclick="FrontierVisualUI.relicPick(\''+d.id+'\')">'+FrontierIcons.html(d.id)+(db.equipped===d.id?'<b class="visual-item-count">✓</b>':'')+'</button>').join('')+'</div>','')}
 function relicPick(id){equip(id);closeModal()}
 function contractCheck(on){if(!on){FrontierContracts.ensure().selected=[];save();render();return}const c=FrontierContracts.ensure();contractDraft={selected:[...c.selected],mode:c.mode};contractDialog()}
 function contractDialog(){if(!contractDraft)return;modal('危機合約 · '+FrontierContracts.score(contractDraft.selected)+'分','<p>模擬不帶回物資且不產生住院；真實遠征物資照常結算，倒地者依星級住院，沒有永久死亡。</p><div class="visual-button-wrap"><button onclick="FrontierVisualUI.contractMode(\'simulation\')">'+(contractDraft.mode==='simulation'?'✓ ':'')+'標準模擬</button><button onclick="FrontierVisualUI.contractMode(\'real\')">'+(contractDraft.mode==='real'?'✓ ':'')+'真實遠征</button></div><div class="visual-contract-list">'+FrontierContracts.definitions.map(d=>'<button class="'+(contractDraft.selected.includes(d.id)?'chosen':'')+'" onclick="FrontierVisualUI.contractToggle(\''+d.id+'\')"><b>'+(contractDraft.selected.includes(d.id)?'✓ ':'')+esc(d.name)+' ＋'+d.points+'</b><small>'+esc(d.counter)+'</small></button>').join('')+'</div>','<button class="primary" onclick="FrontierVisualUI.contractConfirm()">確定詞條</button>')}
 function contractToggle(id){const next=contractDraft.selected.includes(id)?contractDraft.selected.filter(x=>x!==id):[...contractDraft.selected,id],error=FrontierContracts.validate(next);if(error){toast(error);return}contractDraft.selected=next;contractDialog()}
 function contractMode(mode){contractDraft.mode=mode;contractDialog()}
 function contractConfirm(){const c=FrontierContracts.ensure();c.selected=[...contractDraft.selected];c.mode=contractDraft.mode;contractDraft=null;save();closeModal();render()}
 function taskRewards(body){const state=FrontierTasks.ensure();for(const task of state.board){const button=body.querySelector('[onclick="FrontierTasks.claim(\''+task.id+'\')"]'),card=button?.closest('article');if(card)card.insertAdjacentHTML('beforeend','<div class="visual-rewards">'+(task.item?tile(task.item,task.target,false):'')+walletTile('wallet:green',task.green)+walletTile('wallet:exp',10)+'</div>')}for(const [id,d]of Object.entries(FrontierTasks.weekTasks)){const button=body.querySelector('[onclick="FrontierTasks.claimWeekly(\''+id+'\')"]');button?.insertAdjacentHTML('beforebegin','<div class="visual-rewards">'+walletTile('wallet:synth',d.synth)+(d.yellow?walletTile('wallet:yellow',d.yellow)+tile('mat_device_t5',1,false):'')+'</div>')}}
 function shopBody(body){body.innerHTML=window.FrontierAppearance80?.view()??FrontierTrading.view();window.FrontierAppearance80?.refreshShop(body);body.classList.add('visual-scroll-page','visual-shop')}
 function baseDiagrams(body){const patterns=['0010000/0111100/0100100/1111110/1000010/1011010/1111111','0000000/0011100/0100010/1111111/1000001/1010101/1111111','0010100/0111110/1100011/1001001/1100011/0111110/0010100','0011100/0010100/0011100/0001000/0111110/0100010/0100010','0111110/0100010/0110110/0101010/0110110/0100010/0111110','0011100/0011100/1111111/1111111/0011100/0011100/0000000','1111111/1000001/1011101/1010101/1011101/1000001/1111111','0001000/0011100/0101010/0001000/0001000/0011100/0111110','1111111/1000001/1011101/1010101/1011101/1000001/1111111'];body.querySelectorAll('.context-facilities>button,.ui-facility-row').forEach((b,i)=>{if(b.querySelector('.visual-pixel-diagram'))return;const el=document.createElement('span');el.className='visual-pixel-diagram';el.setAttribute('aria-hidden','true');el.innerHTML=(patterns[b.dataset.uiFacility?Object.keys(FrontierBase.facilities).indexOf(b.dataset.uiFacility):i]||patterns[0]).replaceAll('/','').split('').map(bit=>'<i class="'+(bit==='1'?'lit':'')+'"></i>').join('');const mark=b.querySelector('.ui-facility-mark');if(mark)mark.replaceChildren(el);else b.prepend(el)})}
 function itemSurfaces(){const r=R();if(page==='run'&&r?.event?.type==='loot'&&catalog[r.event.id]){const icon=document.querySelector('.event-panel .reward');if(icon){icon.dataset.itemId=r.event.id;icon.innerHTML=FrontierIcons.html(r.event.id)}}if(page==='run'&&r?.reward?.strategy?.stage==='choose'&&!r.equipment139){const button=document.querySelector('[onclick="FrontierStrategy.choose(\'material\')"]'),card=button?.closest('section');if(card&&!card.querySelector('[data-visual-item]'))card.insertAdjacentHTML('afterbegin',tile('mat_iron_t2',3,false))}for(const button of document.querySelectorAll('[onclick]')){const code=button.getAttribute('onclick'),id=code.match(/(?:FrontierInventory\.describe|FrontierMedicine\.use(?:Selected)?|FrontierTrading\.sellMaterial)\('([^']+)'/)?.[1];if(id&&catalog[id]){button.dataset.itemId=id;if(code.startsWith('FrontierMedicine.use')&&!button.querySelector('img')){const text=button.textContent;button.innerHTML=FrontierIcons.html(id)+'<span>'+esc(text)+'</span>';button.classList.add('ui-medicine-icon')}}if(code==="FrontierStrategy.camp('supply')")button.dataset.itemId='med_aid_t3';}}
 function decorate(){const body=document.querySelector('.screen-workspace-body');if(!body)return;if(page==='run'&&R()?.battle)fanHand();if(page==='run'&&!R())prep();document.body.classList.toggle('visual-non-exploration',page!=='run');if(page==='base')baseDiagrams(body);if(page==='shop'){shopBody(body);return}if(page==='dispatch'){dispatchBody(body);return}if(page==='tasks'){body.innerHTML=FrontierTasks.view();taskRewards(body);body.classList.add('visual-scroll-page','visual-full-rows');return}if(tabs.some(([p])=>p===page)){body.parentElement.querySelector('.terminal-subnav')?.remove();storage(body)}else if(['tasks','dispatch','doctor','statistics'].includes(page))body.classList.add('visual-scroll-page','visual-full-rows');if(page==='shop')body.classList.add('visual-scroll-page','visual-shop');}
 const oldDeposit=FrontierProgress.deposit;FrontierProgress.deposit=function(...args){const value=oldDeposit(...args);order();return value};const oldPhysicalDeposit=FrontierEquipment.deposit;FrontierEquipment.deposit=function(...args){const value=oldPhysicalDeposit(...args);order();return value};order();const previous=render;render=function(){previous();order();decorate();FrontierIcons.decorate();itemSurfaces()};
 const storagePreviews=new WeakMap();
 function prepareStorage(body,section){
  const previews=storagePreviews.get(body)||new Map();
  previews.delete(section);const generation={};body.__storageGeneration148=generation;
  storagePreviews.set(body,previews);
  const index=tabs.findIndex(([id])=>id===section);
  for(const adjacent of [tabs[index-1],tabs[index+1]])if(adjacent){
   const build=()=>{if(body.__storageGeneration148===generation&&body.isConnected&&body.closest('#app')&&windowPage()===section&&!swipe&&!FrontierRuntime.busy)storagePreview(body,adjacent[0])};
   const ready=()=>{
    if(body.__storageGeneration148!==generation||!body.isConnected)return;
    if(swipe||FrontierRuntime.busy){setTimeout(ready,80);return}
    build();
   };
   if(!previews.has(adjacent[0])){
    if(window.requestIdleCallback)requestIdleCallback(ready,{timeout:180});
    else setTimeout(ready,30);
   }
  }
 }
 function storagePreview(body,id){
  const previews=storagePreviews.get(body);
  if(previews.has(id))return previews.get(id);
  const view=document.createElement('div');
  storage(view,id,true);
  const content=view.querySelector('.visual-storage-content');
  previews.set(id,content);
  return content;
 }
 function settleStorage(next){
  if(window.FrontierStorageCarousel162?.settle(next))return true;
  const gesture=swipe,body=gesture?.body,content=gesture?.preview;
  const tab=tabs.find(([id])=>id===next);
  if(!gesture?.settling||!tab||gesture.destination!==next||!content||!body.isConnected||next==='containers'&&db.containers.activeBox)return false;
  const current=page,bar=gesture.tabs;
  gesture.content.replaceWith(content);
  content.style.removeProperty('translate');
  page=next;
  selected=null;
  body.scrollTop=0;window.FrontierStorageViewport148?.refresh();
  const head=body.querySelector('.visual-storage-head');
  if(head)head.innerHTML='<h2>'+tab[1]+'</h2>'+(next==='warehouse'?'<button onclick="FrontierVisualUI.sort()">'+(sorted?'入庫順序':'快速整理')+'</button>':'');
  for(const [i,button]of [...bar.querySelectorAll('button')].entries())button.classList.toggle('active',tabs[i][0]===next);
  storagePreviews.get(body).set(current,gesture.content);
  prepareStorage(body,next);
  return true;
 }
 let swipe=null;
 function positionStorage(gesture,offset){
  gesture.offset=offset;
  if(gesture.paint)return;
  gesture.paint=requestAnimationFrame(()=>{
   gesture.paint=0;
   gesture.content.style.translate=gesture.offset+'px 0';
   if(gesture.preview)gesture.preview.style.translate=(gesture.offset+gesture.step*gesture.width)+'px 0';
   gesture.tabs.style.setProperty('--storage-slide',gesture.index-(gesture.destination?gesture.offset/gesture.width:0));
  });
 }
 function finishStorage(gesture,commit){
  const destination=commit?gesture.destination:null;
  const target=destination?-gesture.step*gesture.width:0;
  if(gesture.offset===undefined){swipe=null;return}
  cancelAnimationFrame(gesture.paint);
  const panels=[gesture.content,gesture.preview].filter(Boolean);
  gesture.tabs.style.setProperty('--storage-slide',gesture.index-(destination?target/gesture.width:0));
  const duration=document.hidden||FrontierMotion.reduced()?0:155;
  const animationOptions={duration,easing:'cubic-bezier(.2,.7,.25,1)',fill:'forwards'};
  const animations=panels.map((panel,index)=>{
   const adjacent=index?gesture.step*gesture.width:0;
   return panel.animate([{translate:(gesture.offset+adjacent)+'px 0'},{translate:(target+adjacent)+'px 0'}],animationOptions);
  });
  Promise.allSettled(animations.map(animation=>animation.finished)).then(()=>{
   try{if(destination&&gesture.body.isConnected)go(destination)}
   finally{
    animations.forEach(animation=>animation.cancel());
    gesture.content.style.removeProperty('translate');
    gesture.content.style.removeProperty('will-change');
    gesture.tabs.style.removeProperty('--storage-slide');
    gesture.preview?.style.removeProperty('will-change');
    gesture.frame?.remove();
    gesture.shell.classList.remove('visual-storage-sliding');
    swipe=null;
    try{if(gesture.body.hasPointerCapture(gesture.pointer))gesture.body.releasePointerCapture(gesture.pointer)}catch{}
   }
  });
 }
 document.addEventListener('pointerdown',e=>{
  const body=e.target.closest?.('.visual-storage');
  if(body?.classList.contains('storage162-body')||swipe||!e.isPrimary||e.button!==0||!body||e.target.closest('input,select,textarea')||document.querySelector('#modal')?.open)return;
  const content=body.querySelector('.visual-storage-content'),tabsBar=body.querySelector('.visual-storage-tabs');
  if(!content||!tabsBar)return;
  swipe={body,content,tabs:tabsBar,shell:body.parentElement,pointer:e.pointerId,x:e.clientX,y:e.clientY,index:tabs.findIndex(([id])=>id===page),width:content.clientWidth};
 },true);
 document.addEventListener('pointermove',e=>{
  const gesture=swipe;
  if(!gesture||gesture.settling||gesture.pointer!==e.pointerId)return;
  if(!gesture.body.isConnected){finishStorage(gesture,false);return}
  const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
  if(gesture.offset===undefined){
   if(Math.abs(dy)>10&&Math.abs(dy)>=Math.abs(dx)){swipe=null;return}
   if(Math.abs(dx)<12||Math.abs(dx)<Math.abs(dy)*1.25)return;
   gesture.shell.classList.add('visual-storage-sliding');
   gesture.bounds=gesture.content.getBoundingClientRect();
   gesture.content.style.willChange='translate';
   try{gesture.body.setPointerCapture(e.pointerId)}catch{}
  }
  e.preventDefault();
  const step=dx>0?-1:1;
  if(gesture.step!==step){
   gesture.frame?.remove();
   gesture.frame=gesture.preview=null;
   gesture.step=step;
   gesture.destination=tabs[gesture.index+step]?.[0];
   if(gesture.destination){
    const rect=gesture.bounds,frame=document.createElement('div'),preview=storagePreview(gesture.body,gesture.destination);
    const top=Math.max(rect.top,gesture.tabs.getBoundingClientRect().bottom);
    frame.className='visual-storage visual-storage-neighbor';
    frame.inert=true;
    frame.setAttribute('aria-hidden','true');
    Object.assign(frame.style,{left:rect.left+'px',top:top+'px',width:rect.width+'px',height:Math.max(0,gesture.body.getBoundingClientRect().bottom-top)+'px'});
    preview.style.willChange='translate';
    preview.style.translate=gesture.step*gesture.width+'px 0';
    frame.append(preview);
    gesture.shell.append(frame);
    gesture.frame=frame;
    gesture.preview=preview;
   }
  }
  positionStorage(gesture,Math.max(-gesture.width,Math.min(gesture.width,gesture.destination?dx:dx*.23)));
 },{capture:true,passive:false});
 function releaseStorage(e){
  const gesture=swipe;
  if(!gesture||gesture.settling||gesture.pointer!==e.pointerId)return;
  if(gesture.offset!==undefined){gesture.settling=true;suppress=performance.now()+650}
  finishStorage(gesture,e.type==='pointerup'&&Math.abs(gesture.offset)>Math.min(75,gesture.width*.23));
 }
 document.addEventListener('pointerup',releaseStorage,true);
 document.addEventListener('pointercancel',releaseStorage,true);
 document.addEventListener('lostpointercapture',e=>{if(swipe?.pointer===e.pointerId&&!swipe.settling)releaseStorage({type:'pointercancel',pointerId:e.pointerId})},true);
 const cancelStorage151=()=>{if(swipe&&!swipe.settling)releaseStorage({type:'pointercancel',pointerId:swipe.pointer})};
 window.addEventListener('blur',cancelStorage151);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelStorage151()});
 function clear(){if(hold?.shown)suppress=performance.now()+600;if(hold)clearTimeout(hold.timer);hold=null;tip?.remove();tip=null}
 document.addEventListener('pointerdown',e=>{const el=e.target.closest?.('[data-visual-item],[data-item-id]'),id=el?.dataset.visualItem||el?.dataset.itemId;if(!catalog[id]&&!wallets[id]&&!id?.startsWith('survey_pack_')&&!relics.some(x=>x.id===id)&&!window.FrontierAdventure?.relics[id])return;clear();hold={x:e.clientX,y:e.clientY};hold.timer=setTimeout(()=>{if(!hold)return;suppress=performance.now()+10000;tip=document.createElement('aside');tip.className='visual-held-item';tip.setAttribute('role','tooltip');tip.innerHTML=info(id,el.closest('[data-equipment-uid]')?.dataset.equipmentUid);FrontierInspector.attach(tip);hold.shown=true},380)},true);
 document.addEventListener('pointermove',e=>{if(hold&&Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>15){if(hold.shown)suppress=performance.now()+600;clear()}},true);document.addEventListener('pointerup',()=>{if(hold?.shown)suppress=performance.now()+600;clear()},true);document.addEventListener('pointercancel',clear,true);window.addEventListener('blur',clear);
 window.addEventListener('click',e=>{if(performance.now()<suppress&&e.target.closest?.('.visual-storage,[data-visual-item],[data-item-id]')){e.preventDefault();e.stopImmediatePropagation()}},true);
 const oldClose=closeModal;closeModal=function(){if(contractDraft){contractDraft=null;const checkbox=document.querySelector('.visual-prep-checks label:last-child input');if(checkbox)checkbox.checked=FrontierContracts.ensure().selected.length>0}return oldClose()};document.querySelector('#modal')?.addEventListener('cancel',event=>{if(contractDraft){event.preventDefault();closeModal()}});
 document.addEventListener('contextmenu',event=>{if(event.target.closest?.('[data-visual-item],[data-item-id]'))event.preventDefault()});
 const priorValid=validSave;validSave=function(v){return priorValid(v)&&(!v.visualInventory||v.visualInventory.version===1&&Array.isArray(v.visualInventory.order)&&new Set(v.visualInventory.order).size===v.visualInventory.order.length&&v.visualInventory.order.every(id=>catalog[id]))};
 window.addEventListener('pointerdown',()=>{suppress=0},true);
 return{settleStorage,tile,info,total,details,accessDetails,filterStorage,searchStorage,sort,shelf,equipment,dispatchOpen,dispatchPick,dispatchStart,prep,relicPicker,relicPick,contractCheck,contractToggle,contractMode,contractConfirm,decorate};
})();
