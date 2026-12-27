'use strict';
/* 警戒機制 v310：難度倍率、搜索行動累積、換層冷卻與各階段實際效果。
   參數依 300 局×5 難度×3 種玩法的路線模擬校準（見 DEVELOPMENT-STATUS）。 */
globalThis.FrontierAlert310=(()=>{
 const bands=[
  {min:0,name:'靜默',enemy:0,price:0,evac:0,text:'無額外效果。'},
  {min:25,name:'注意',enemy:.05,price:.1,evac:0,text:'敵人 HP 與 ATK +5%；行商價格 +10%。'},
  {min:50,name:'戒備',enemy:.12,price:.2,evac:3,text:'敵人 HP 與 ATK +12%；行商價格 +20%；撤離需 3 源石錠。'},
  {min:75,name:'追緝',enemy:.2,price:.3,evac:6,text:'敵人 HP 與 ATK +20%；行商價格 +30%；撤離需 6 源石錠；每層第一次離開搜索房間會遭追兵攔截。'},
  {min:90,name:'封鎖',enemy:.3,price:.5,evac:10,text:'敵人 HP 與 ATK +30%；行商價格 +50%；撤離需 10 源石錠；每次離開搜索房間都會遭追兵攔截。'}
 ];
 const diffMult={normal:1,hard:1.5,extreme:1.75,torment:2};
 const searchGain={surface:1,normal:2,compartment:2,deep:3};
 const LAYER_COOL=12,coolByDiff={normal:5,hard:6,extreme:4,torment:2};
 // v312 實測：每層自然累積約 10～15，固定 −12 會把突襲以上的警戒幾乎抵銷，改為依難度遞減。
 function cool(r){const e=r?.expedition;if(!e)return LAYER_COOL;return e.mode==='highrisk'?0:(coolByDiff[e.difficulty]??LAYER_COOL)}
 const gray=()=>!!globalThis.FrontierGrayDepth156?.active?.();
 const live=r=>!!(r?.expedition&&!r.result&&!gray());
 function value(r){return r?.alert??(r?.expedition?.mode==='highrisk'?20:0)}
 function mult(r){const e=r?.expedition;if(!e)return 1;return e.mode==='highrisk'?2.75:(diffMult[e.difficulty]||1)}
 function band(r){const v=value(r);let b=bands[0];for(const x of bands)if(v>=x.min)b=x;return b}
 // 倍率後的小數會累積到下次（例如 ×1.5 的 +1 依序得到 1、2、1、2），避免四捨五入把倍率放大。
 function scale(r,amount){if(!(amount>0)||!r?.expedition)return amount;const total=amount*mult(r)+(r.alertCarry310||0),whole=Math.floor(total+1e-9);r.alertCarry310=Math.round((total-whole)*100)/100;return whole}
 function add(r,key,amount,reason){
  if(!live(r)||!amount)return false;r.alertLedger??=[];if(r.alertLedger.some(x=>x.key===key))return false;
  const before=value(r);r.alert=Math.min(100,Math.max(0,before+(amount>0?scale(r,amount):amount)));r.alertLedger.push({key,before,after:r.alert,reason});return true;
 }
 // 350 固定增減：說明直接寫出數字的補給、裝備、收容與事件，不套難度倍率。回傳實際變化量。
 function shift(r,n,reason){
  if(!live(r)||!n)return 0;r.alertLedger??=[];const before=value(r);r.alert=Math.min(100,Math.max(0,before+n));
  if(r.alert!==before)r.alertLedger.push({key:'shift350:'+r.alertLedger.length,before,after:r.alert,reason});return r.alert-before;
 }
 // 350 這次搜索實際會增加的警戒：難度倍率 → 裝備減免 → 靜音牽引索。
 function searchCost(r,mode){
  const gain=searchGain[mode];if(!gain)return 0;if(!live(r))return gain;
  let n=Math.min(100-value(r),scale({expedition:r.expedition,alertCarry310:r.alertCarry310},gain));const X=globalThis.FrontierEquipmentExplore139;
  if(n>0&&r.equipment139&&X)n=X.reduce({run:{...r,equipment139:{...r.equipment139,flags:structuredClone(r.equipment139.flags||{})}}},'searchAlarm',n);
  return mode==='deep'?Math.max(0,n-(r.deepSearchReduction||0)):n;
 }
 function describe(r){
  const v=value(r),b=band(r),m=mult(r),next=bands.find(x=>x.min>v);
  return '警戒 '+v+'/100（'+b.name+'）：'+b.text+(next?'達 '+next.min+' 進入「'+next.name+'」。':'')+
   (m!==1?'本難度累積倍率 ×'+m+'。':'')+'交戰、搜索容器、消耗勘探點數、收容失敗與部分事件會提高警戒。'+(cool(r)?'換層時警戒 -'+cool(r)+'；':'')+'在安全的角落選擇「隱蔽休整」可大幅降低。';
 }
 // 搜索房間：每個容器的搜索方式都會留下痕跡。
 const S=globalThis.FrontierSearch141;
 if(S?.begin&&!S.begin.alert310){
  const begin=S.begin;S.begin=function(mode='normal',...rest){
   const r=R(),s=r?.event?.searchScene,t=s?.targets?.[s.focus],uid=t?.box?.uid;
   const quiet=mode==='deep'?r?.deepSearchReduction||0:0,ok=begin.call(this,mode,...rest);
   if(ok&&uid&&searchGain[mode]){
    const n=R()||r,before=value(n);
    if(add(n,uid+':s310:'+mode,searchGain[mode],{surface:'掠過浮塵',normal:'清點遺存',compartment:'叩問夾層',deep:'追索深藏'}[mode])){
     const up=value(n)-before,X=globalThis.FrontierEquipmentExplore139,left=up>0&&n.equipment139&&X?X.reduce(db,'searchAlarm',up):up,cut=up-left+Math.min(left,quiet);
     if(cut>0)shift(n,-cut,'搜索減免');save();render()}
   }
   return ok};
  S.begin.alert310=true;
 }
 // 敵人強化：依開戰當下的警戒階段。
 if(typeof startBattle==='function'&&!startBattle.alert310){
  const old=startBattle;startBattle=function(...args){
   const start=R(),alert0=start?.expedition?value(start):0,out=old.apply(this,args);const r=R(),b=r?.battle;
   if(b&&r===start&&live(r)&&r.quietBattle350&&value(r)>alert0){shift(r,-Math.min(value(r)-alert0,r.quietBattle350),'靜音牽引索');delete r.quietBattle350}
   if(b&&live(r)&&!b.alert310){const k=band(r).enemy;b.alert310={band:band(r).name,bonus:k};
    if(k>0){for(const e of b.enemies||[]){e.max=Math.max(1,Math.round(e.max*(1+k)));e.hp=Math.max(1,Math.round(e.hp*(1+k)));if(e.atk){e.atk=Math.max(1,Math.round(e.atk*(1+k)));e.baseAttack=e.atk}}
     globalThis.FrontierCombat?.plan?.();save();render()}}
   return out};
  startBattle.alert310=true;
 }
 // 行商加價。
 const M=globalThis.FrontierMerchant143;
 if(M?.price&&!M.price.alert310){const old=M.price;M.price=function(base,r=R()){const p=old.call(this,base,r);if(!live(r)||!(p>0))return p;return Math.ceil(Math.round(p*(1+band(r).price)*100)/100)};M.price.alert310=true}
 // 換層冷卻。
 if(typeof completeNode==='function'&&!completeNode.alert310){
  const old=completeNode;completeNode=function(...args){
   const r=R(),layer=r?.expedition?.layer;const out=old.apply(this,args);
   const e=R()?.expedition;if(e&&live(R())&&layer!=null&&e.layer>layer&&value(R())>0&&cool(R())>0){add(R(),'layer310:'+e.layer,-cool(R()),'換層喘息');save();render()}
   return out};
  completeNode.alert310=true;
 }
 // 行商頁面說明加價原因。
 function storeNote(){const r=R(),host=document.querySelector('.screen-shell .field-store .store-heading');if(!host||!live(r))return;const b=band(r);let n=host.querySelector('.alert310-note');if(!(b.price>0)){n?.remove();return}const text='警戒「'+b.name+'」：行商價格 +'+Math.round(b.price*100)+'%';if(n?.textContent===text)return;if(!n){n=document.createElement('p');n.className='alert310-note';n.style.cssText='margin:4px 0 0;font-size:12px;color:#ffb35c';host.append(n)}n.textContent=text}
 // 戰鬥上方地區列標出警戒強化。
 function battleNote(){const r=R(),strip=document.querySelector('.screen-shell .battle-region-strip'),k=r?.battle?.alert310;if(!strip||!k)return;let n=strip.querySelector('.alert310-battle');if(!(k.bonus>0)){n?.remove();return}const text=' · 警戒「'+k.band+'」敵人 +'+Math.round(k.bonus*100)+'%';if(n?.textContent===text)return;if(!n){n=document.createElement('span');n.className='alert310-battle';n.style.color='#ffb35c';strip.append(n)}n.textContent=text}
 // 安全的角落：隱蔽休整（取代本次休整增益；每層一次）。目前的營地畫面原本沒有這個選項。
 const HIDE=25;
 function hideUsed(r){return (r.alertLedger||[]).some(x=>x.key==='hide310:'+r.expedition.layer)}
 function hide(){const r=R(),s=r?.event?.camp215;if(!live(r)||r.event?.type!=='camp'||!s||s.done||s.selecting||hideUsed(r)||!(value(r)>0))return false;add(r,'hide310:'+r.expedition.layer,-HIDE,'安全的角落：隱蔽休整');s.done=true;completeNode();save();render();toast('警戒已降低。');return true}
 function campNote(){const r=R(),s=r?.event?.camp215;const host=document.querySelector('.screen-shell .reward139-stage .event135-options, .screen-shell .reward139-stage .reward139-options');if(!host||!live(r)||r.event?.type!=='camp'||!s||s.done||s.selecting)return;if(host.querySelector('.alert310-hide')||document.querySelector('.fd-camp-alert'))return;const v=value(r),used=hideUsed(r),b=document.createElement('button');b.className='alert310-hide'+(host.classList.contains('event135-options')?' event135-choice':'');b.disabled=used||v<=0;b.innerHTML='<b class="event135-choice-title">隱蔽休整</b><small class="event135-choice-effect">'+(used?'本層已隱蔽過':'警戒 '+v+' → '+Math.max(0,v-HIDE)+'；取代休整效果，每層 1 次')+'</small>';b.setAttribute('onclick','FrontierAlert310.hide()');const skip=[...host.children].find(x=>/不休整/.test(x.textContent));if(skip)skip.before(b);else host.append(b)}
 const app=document.getElementById('app');if(app)new MutationObserver(()=>{storeNote();battleNote();campNote()}).observe(app,{childList:true,subtree:true});
 return{hide,bands,mult,band,value,scale,add,shift,searchCost,describe,preview:(r,n)=>n>0?Math.max(1,Math.round(n*mult(r))):n,searchGain,evac:r=>band(r).evac,LAYER_COOL,cool};
})();
