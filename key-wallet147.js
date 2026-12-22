'use strict';
// Read-only projection of carried access items; no new inventory or save fields.
globalThis.FrontierKeyWallet147=(()=>{
 let expanded=false,runKey=null;
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function rows(){const r=R();if(!r||r.result)return[];return FrontierContainers.accessRows141(r).map(row=>({...row,definition:FrontierInventory.definitions[row.item.itemId],access:FrontierSearchLocks174.catalog[row.id]})).filter(row=>row.access)}
 function card(row){const {definition:d,item,access}=row,unit=row.points?'點':'次',remaining=Math.max(0,row.uses||0),el=document.createElement('article');el.className='key-wallet147-card'+(!remaining?' exhausted':'');el.dataset.itemId=item.itemId;el.dataset.keyWalletUid=item.uid;el.tabIndex=0;el.setAttribute('aria-label',d.name+'，剩餘 '+remaining+' '+unit);el.innerHTML=FrontierIcons.html(item.itemId,item)+'<b>'+esc(d.name)+'</b><span>剩餘 <strong>'+remaining+'</strong> '+unit+'</span>'+(row.points?'<small>本難度每次 '+row.cost+' 點</small>':'');return el}
 function create(){const r=R(),key=r?.number+':'+r?.started;if(runKey!==key){runKey=key;expanded=false}const list=rows(),host=document.createElement('section');host.className='key-wallet147';host.innerHTML='<div class="key-wallet147-tray" id="key-wallet147-tray" role="region" aria-label="本局攜帶房卡與鑰匙"><header><b>攜帶權限</b><button type="button" aria-label="收起房卡清單">×</button></header><div class="key-wallet147-body"></div></div><button class="key-wallet147-toggle" type="button" aria-controls="key-wallet147-tray"><img src="assets/search174/K01.png" alt=""><span>房卡／鑰匙</span><b>'+list.length+'</b><i aria-hidden="true">⌃</i></button>';
 const tray=host.firstElementChild,body=host.querySelector('.key-wallet147-body'),button=host.lastElementChild,groups=[['房卡 · 開啟房間',x=>!!x.access.key],['開鎖裝置 · 開啟容器',x=>/^T[1-4]$/.test(x.id)],['其他搜索工具',x=>!x.access.key&&!/^T[1-4]$/.test(x.id)]];
 for(const [name,test]of groups){const items=list.filter(test),section=document.createElement('section');if(!items.length&&name.startsWith('其他'))continue;const title=document.createElement('h4');title.textContent=name;section.append(title);if(items.length){const grid=document.createElement('div');grid.className='key-wallet147-grid';grid.append(...items.map(card));section.append(grid)}else{const empty=document.createElement('p');empty.className='key-wallet147-empty';empty.textContent=name.startsWith('房卡')?'未攜帶房卡':'未攜帶開鎖裝置';section.append(empty)}body.append(section)}
 const paint=()=>{tray.hidden=!expanded;button.setAttribute('aria-expanded',String(expanded));host.classList.toggle('expanded',expanded)};button.addEventListener('click',()=>{expanded=!expanded;if(expanded){const filter=host.closest('.bag-ux')?.querySelector('.bag-quality28');if(filter)filter.open=false}paint()});tray.querySelector('button').addEventListener('click',()=>{expanded=false;paint();button.focus({preventScroll:true})});paint();return host}
 const old=FrontierBagUX.create;FrontierBagUX.create=function(...a){const host=old.apply(this,a);if(R()&&!R().result){
  const wallet=create(),filter=host.querySelector('.bag-quality28');
  host.append(wallet);
  filter?.addEventListener('toggle',()=>{if(filter.open&&wallet.classList.contains('expanded'))wallet.querySelector('.key-wallet147-toggle').click()});
 }return host};return{rows,create};
})();
