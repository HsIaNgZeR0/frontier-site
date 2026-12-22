'use strict';
// 傷害解析演出（正式版）：單次傷害 ≥ 1000 時，命中後慢動作逐項顯示計算過程。
// 分項來源：包裝 FrontierEnvironment／FrontierLinks／FrontierAdventure／FrontierEquipment／FrontierMedicine／FrontierArsenal
// 的回傳值（operator-game-v113 的 damage() 依序呼叫它們），收藏品逐件記錄 FrontierCurioEngine 對 e.mult 的改動。
// 由 curio-hands205.js 載入。
(()=>{
 if(globalThis.FrontierDmgBreakdown220)return;
 const THRESHOLD=1000;
 const runKey=()=>{const r=R();return 'frontier.dmg220.count:'+(r?.number??'')+':'+(r?.grayDepth156?'gray':'main')};
 const bump=()=>{let n=0;try{n=+(sessionStorage.getItem(runKey())||0)+1;sessionStorage.setItem(runKey(),n)}catch(e){}return n};
 const css=`
 .dmg205{position:fixed;inset:0;z-index:400;pointer-events:none;--c:#4fb6ff}
 .dmg205-dim{position:absolute;inset:0;background:radial-gradient(circle at 50% 30%,transparent 18%,#000b 78%);opacity:0;transition:opacity .25s}
 .dmg205-dim::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(0deg,#ffffff06 0 1px,transparent 1px 3px)}
 .dmg205.on .dmg205-dim{opacity:1}
 .dmg205-calc{position:absolute;left:12px;right:12px;top:40%;max-width:420px;margin:0 auto;padding:10px 12px 12px;background:#0d1418ee;border-left:3px solid var(--c);box-shadow:0 10px 30px #000a;opacity:0;transform:translateY(8px);transition:.2s;font-family:"Noto Sans TC",system-ui,sans-serif;color:#e9eef0}
 .dmg205.on .dmg205-calc{opacity:1;transform:none}.dmg205.done .dmg205-calc{opacity:0}
 .dmg205-calc header{display:flex;justify-content:space-between;font-size:10px;letter-spacing:.14em;color:#9fb0b6;margin-bottom:6px}.dmg205-calc header b{color:var(--c);font-size:12px;letter-spacing:.06em}
 .dmg205-row{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:8px;padding:4px 0;border-bottom:1px solid #ffffff1f;opacity:0;transform:translateX(-10px);transition:.22s ease-out}
 .dmg205-row.on{opacity:1;transform:none}
 .dmg205-ico{display:flex;gap:2px}.dmg205-ico img,.dmg205-ico span{width:24px;height:24px;object-fit:contain;background:#ffffff0d;border:1px solid #ffffff1a;display:grid;place-items:center;font-size:11px;font-weight:900;color:var(--c)}
 .dmg205-ico .curio-icon,.dmg205-ico svg{width:24px;height:24px}
 .dmg205-src{font-size:12px;line-height:1.25}.dmg205-src small{display:block;font-size:10px;color:#9fb0b6}
 .dmg205-v{font:900 14px/1 ui-monospace,Consolas,monospace;color:#fff;white-space:nowrap}.dmg205-v em{font-style:normal;color:var(--c)}
 .dmg205-total{display:flex;justify-content:space-between;margin-top:8px;font-size:11px;color:#9fb0b6}.dmg205-total b{font:900 22px/1 ui-monospace,Consolas,monospace;color:var(--c)}
 .dmg205-big{position:absolute;left:50%;top:22%;transform:translate(-50%,-50%);font:900 64px/1 "Noto Sans TC",system-ui;color:var(--c);opacity:0;-webkit-text-stroke:2px #000;paint-order:stroke fill;text-shadow:0 0 18px var(--c),0 4px 0 #000;white-space:nowrap}
 .dmg205-big small{display:block;font-size:13px;letter-spacing:.2em;text-align:center;-webkit-text-stroke:0;color:#fff;text-shadow:0 1px 3px #000}
 .dmg205.done .dmg205-big{animation:dmg205-slam .9s cubic-bezier(.2,1.4,.3,1) forwards}
 .dmg205.out .dmg205-big{animation:dmg205-out .5s ease-in forwards}
 .dmg205-flash{position:absolute;inset:0;background:var(--c);opacity:0;mix-blend-mode:screen}.dmg205.done .dmg205-flash{animation:dmg205-flash .35s ease-out}
 @keyframes dmg205-slam{0%{opacity:0;transform:translate(-50%,-50%) scale(2.4)}35%{opacity:1;transform:translate(-50%,-50%) scale(.92)}55%{transform:translate(-50%,-50%) scale(1.04)}100%{opacity:1;transform:translate(-50%,-50%) scale(1)}}
 @keyframes dmg205-out{from{opacity:1;transform:translate(-50%,-50%)}to{opacity:0;transform:translate(-50%,-80%)}}
 @keyframes dmg205-flash{0%{opacity:.45}100%{opacity:0}}
 .dmg205.dense .dmg205-calc{top:max(56px,calc(50% - 260px))}.dmg205.dense .dmg205-row{padding:2px 0;gap:6px}.dmg205.dense .dmg205-ico img,.dmg205.dense .dmg205-ico span,.dmg205.dense .dmg205-ico svg{width:18px;height:18px}.dmg205.dense .dmg205-src small{display:inline;margin-left:6px}
 .dmg205.fast *{transition-duration:.11s!important}.dmg205.fast.done .dmg205-big{animation-duration:.45s}.dmg205.fast.out .dmg205-big{animation-duration:.25s}
 @media(prefers-reduced-motion:reduce){.dmg205 *{animation:none!important;transition:none!important}}`;
 const style=document.createElement('style');style.textContent=css;document.head.append(style);
 const COLOR={physical:'#ff4a3d',arts:'#4fb6ff',true:'#f4f6f8'},NAME={physical:'物理',arts:'法術',true:'真實'};
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const fmt=n=>Math.round(n).toLocaleString();
 const img=src=>src?'<img src="'+esc(src)+'" alt="">':'';
 const iconOf=id=>{try{return globalThis.FrontierIcons?.html(id)||''}catch(e){return''}};
 const portraitOf=a=>{try{return FrontierAppearance80.src(a?.operator||a?.id,'portrait',a?.form)}catch(e){return''}};
 const nameOf=a=>a?.name||globalThis.FrontierCapture?.units?.[a?.operator]?.name||'幹員';

 // ── 分項記錄 ──
 let trace=null;
 const fresh=()=>({env:1,flats:{},gear:null,curios:[]});
 const wrap=(obj,key,fn)=>{if(!obj||typeof obj[key]!=='function'||obj[key].dmg220)return;const orig=obj[key];const w=function(...args){const out=orig.apply(this,args);try{fn(out,args)}catch(e){}return out};w.dmg220=true;obj[key]=w};
 function hookSources(){
  wrap(globalThis.FrontierEnvironment,'attackMultiplier',out=>{trace=fresh();trace.env=+out||1});
  const flat=k=>out=>{if(trace&&+out)trace.flats[k]=(trace.flats[k]||0)+(+out)};
  wrap(globalThis.FrontierLinks,'bonus',flat('links'));
  wrap(globalThis.FrontierAdventure,'attackBonus',flat('adventure'));
  wrap(globalThis.FrontierEquipment,'attackBonus',flat('equipment'));
  wrap(globalThis.FrontierMedicine,'attackBonus',flat('medicine'));
  wrap(globalThis.FrontierArsenal,'attack',(out,args)=>{if(trace&&out&&+args[2])trace.gear={in:+args[2],out:+out.raw}});
  // 收藏品之後的步驟：地區規則、敵方戰術、磁條（命中時的穿透）。寫進 pending.post。
  wrap(globalThis.FrontierRegionalEnemies,'beforeDamage',(out,args)=>{if(pending&&pending.t===args[0]&&+args[1])pending.post.regional=(+out)/(+args[1])});
  wrap(globalThis.FrontierEnemyTactics,'beforeDamage',(out,args)=>{if(pending&&pending.t===args[0]&&+args[2])pending.post.tactics=(+out)/(+args[2])});
  const EV=globalThis.FrontierEquipmentEvents139||globalThis.FrontierEquipmentEventsV139||Object.values(globalThis).find(v=>v&&typeof v==='object'&&typeof v.prepareHit==='function'&&typeof v.splitOutgoing==='function');
  wrap(globalThis.FrontierEquipmentTuning15,'actorBonus',out=>{if(pending&&out)pending.post.tuning={pp:out.physical_percent_pen||0,pf:out.physical_flat_pen||0,ar:out.arts_pen||0}});
  wrap(EV,'prepareHit',(out,args)=>{if(pending&&out&&pending.t===args[2]){let ids=[];try{ids=[...new Set(EV.entries(args[0],args[1],'hit').filter(x=>/^ignore/.test(x.r?.op||'')).map(x=>x.src?.id).filter(Boolean))]}catch(e){}pending.post.strip={ignoreDef:out.ignoreDef||0,ignoreDefPercent:out.ignoreDefPercent||0,ignoreRes:out.ignoreRes||0,blood:out.blood||0,ids}}});
  // 收藏品逐件記錄：每個掛鉤生效時都會改 e.mult；在寫入當下看引擎正在執行哪一件（c.chain.active 最後一項）。
  const E=globalThis.FrontierCurioEngine;
  if(E?.dispatch&&!E.dispatch.dmg220){const orig=E.dispatch;const w=function(s,e,c){
   if(e?.type!=='beforeDamage'||!c?.chain||Object.getOwnPropertyDescriptor(e,'mult')?.set)return orig.apply(this,arguments);
   let v=+e.mult||0;const base=c.chain.active.length,log=[];
   Object.defineProperty(e,'mult',{configurable:true,enumerable:true,get:()=>v,set:n=>{const id=c.chain.active.length>base?c.chain.active[c.chain.active.length-1]:'cap';log.push([id,(+n||0)-v]);v=+n||0}});
   try{return orig.apply(this,arguments)}finally{delete e.mult;e.mult=v;curioLog=log}};w.dmg220=true;E.dispatch=w}
 }
 let curioLog=null;

 function curiosFor(type){
  const r=R();const list=(r?.curios?.owned||[]).filter(x=>{try{return FrontierCurioEngine.active(r.curios,x.id)}catch(e){return false}}).map(x=>FrontierCurioData.entries[x.id]).filter(Boolean);
  const re=type==='arts'?/法傷|法術傷害|造成的傷害|傷害提升|傷害 ?\+|ATK ?\+|攻擊力/:type==='true'?/真傷|真實傷害|造成的傷害|傷害提升|傷害 ?\+/:/物傷|物理傷害|造成的傷害|傷害提升|傷害 ?\+|ATK ?\+|攻擊力/;
  return list.filter(d=>re.test(d.effect||''));
 }

 let busy=false,pending=null;
 const hidden=new Set();
 async function show(info){
  if(busy)return;busy=true;
  try{
  const fast=bump()>5,sp=fast?.5:1,wait=ms=>new Promise(r=>setTimeout(r,ms*sp));
  const {raw,out,a,type,def,res,final,tr}=info,col=COLOR[type]||COLOR.physical;
  const atk=Math.max(1,a?.atk||raw);
  const portrait=portraitOf(a);
  const flats=tr?.flats||{},env=tr?.env||1,gear=tr?.gear;
  const flatSum=Object.values(flats).reduce((x,y)=>x+y,0);
  const gearIn=gear?.in??raw;
  const power=Math.max(0,+a?.power||0);
  const scaled=Math.max(1,gearIn-flatSum-power); // = 卡牌原始值 × 技能係數 × 環境
  const r=R(),uid=a?.operator;
  const items=(r?.equipment?.items||[]).filter(i=>i.owner===uid);
  const ids=new Set(items.map(i=>i.uid));
  const mods=(r?.equipment139?.modules||[]).filter(m=>m.installedOn&&(ids.has(m.installedOn)||m.installedOn===a?.uid));
  const steps=[];
  steps.push({ico:img(portrait),name:nameOf(a),kind:'基礎 ATK',op:'=',v:atk});
  steps.push({ico:'<span>技</span>',name:'技能倍率',kind:'卡牌倍率、天賦',op:'×',v:scaled/env/atk,mult:true});
  if(Math.abs(env-1)>.005)steps.push({ico:'<span>環</span>',name:'環境',kind:'地區、天候效果',op:'×',v:env});
  if(flats.equipment)steps.push({ico:items.map(i=>iconOf(i.itemId)).slice(0,4).join('')||'<span>裝</span>',name:'裝備',kind:items.map(i=>i.name||'').filter(Boolean).slice(0,2).join('、')||'裝備加成',op:'+',v:flats.equipment});
  if(gear&&Math.abs(gear.out/gear.in-1)>.005)steps.push({ico:iconOf(uid+'-arsenal')||'<span>械</span>',name:'專屬裝備',kind:'武裝效果',op:'×',v:gear.out/gear.in,afterFlats:true});
  const curios=curiosFor(type);
  const curioRatio=out/Math.max(1,raw);
  const strip=mods.length?mods:null;
  // 磁條與收藏品同在 beforeDamage 內結算；有裝磁條時把磁條圖示列在收藏品之後一列顯示（倍率併入收藏品列）。
  const buffAmt=(flats.links||0)+(flats.adventure||0)+(flats.medicine||0)+power;
  const mates=(r?.team||[]).filter(x=>x!==a&&x.operator!==uid&&x.hp>0).slice(0,3);
  // 依實際計算順序：ATK→技能→環境→增益平值（各來源分列）→裝備→專屬裝備→收藏品（逐件）→地區／戰術→磁條穿透→防禦法抗→易傷→其他增益
  const ordered=[steps[0],steps[1]];if(steps.find(s=>s.name==='環境'))ordered.push(steps.find(s=>s.name==='環境'));
  if(power>0)ordered.push({ico:img(portrait),name:'自身強化',kind:'幹員自身 ATK 提升',op:'+',v:power});
  if(flats.links)ordered.push({ico:mates.map(x=>img(portraitOf(x))).join('')||'<span>連</span>',name:'隊友連結',kind:'隊友提供的加成',op:'+',v:flats.links});
  if(flats.medicine)ordered.push({ico:mates.map(x=>img(portraitOf(x))).join('')||'<span>醫</span>',name:'醫療增益',kind:'醫療幹員提供',op:'+',v:flats.medicine});
  if(flats.adventure)ordered.push({ico:'<span>冒</span>',name:'冒險加成',kind:'本趟冒險效果',op:'+',v:flats.adventure});
  const eq=steps.find(s=>s.name==='裝備');if(eq)ordered.push(eq);
  const ar=steps.find(s=>s.name==='專屬裝備');if(ar)ordered.push(ar);
  // 校正：技能列取「剩下的部分」，讓收藏品前的累計正好等於 raw（天賦等未記錄的平值併入技能列）。
  {const gr=ar?ar.v:1;ordered[1].v=Math.max(0,(raw/gr-buffAmt-(eq?eq.v:0))/env/atk)}
  // 收藏品：加法疊加（倍率 = 1 + 各件加成），逐件分列；上限截斷另列。
  const sums=new Map();for(const [id,d] of info.curioLog||[])if(Math.abs(d)>1e-6)sums.set(id,(sums.get(id)||0)+d);
  const entries=globalThis.FrontierCurioData?.entries||{};
  // 上限截斷由外層包裝在記錄之後套用：以實際總倍率與逐件總和的差額補一列。
  if(sums.size){const gap=(curioRatio-1)-[...sums.values()].reduce((x,y)=>x+y,0);if(Math.abs(gap)>.005)sums.set('cap',(sums.get('cap')||0)+gap);else sums.delete('cap')}
  if(sums.size){for(const [id,d] of sums){const c=entries[id];ordered.push(id==='cap'?{ico:'<span>限</span>',name:'收藏品上限',kind:'加成總和上限',op:'c%',v:d,base:raw}:{ico:img(c?.icon?.path)||'<span>藏</span>',name:c?.name||id,kind:'收藏品',op:'c%',v:d,base:raw})}}
  else if(Math.abs(curioRatio-1)>.005)ordered.push({ico:curios.slice(0,4).map(d=>img(d.icon?.path)).join('')||'<span>藏</span>',name:'收藏品',kind:curios.slice(0,3).map(d=>d.name).join('、')||'收藏品加成',op:'×',v:curioRatio});
  // 收藏品之後還有地區規則、敵方戰術（各自倍率）。
  const post=info.post||{};let cur=out;
  if(post.regional&&Math.abs(post.regional-1)>.005){ordered.push({ico:'<span>區</span>',name:'地區規則',kind:'地區敵人效果',op:'×',v:post.regional,set:cur*post.regional});cur*=post.regional}
  if(post.tactics&&Math.abs(post.tactics-1)>.005){ordered.push({ico:'<span>戰</span>',name:'敵方戰術',kind:'敵人戰術效果',op:'×',v:post.tactics,set:cur*post.tactics});cur*=post.tactics}
  // 防禦／法抗：先算磁條、裝備調校的穿透，再算剩下的減免。
  if(type!=='true'){
   const st=post.strip||{},tu=post.tuning||{};
   const pen=(pct,flatD,flatR)=>type==='physical'?{d:Math.max(0,def*(1-Math.min(1,pct))-flatD),r:res}:{d:def,r:Math.max(0,res-flatR)};
   const raw0=FrontierCombat.formula(cur,type,def,res);
   const p1=pen(st.ignoreDefPercent||0,st.ignoreDef||0,st.ignoreRes||0),a1=FrontierCombat.formula(cur,type,p1.d,p1.r);
   const p2=pen((st.ignoreDefPercent||0)+(tu.pp||0),(st.ignoreDef||0)+(tu.pf||0),(st.ignoreRes||0)+(tu.ar||0)),a2=FrontierCombat.formula(cur,type,p2.d,p2.r);
   if(Math.abs(raw0/cur-1)>.005)ordered.push({ico:'<span>防</span>',name:type==='arts'?'法抗 '+(res||0):'防禦 '+(def||0),kind:'敵方減免',op:'×',v:raw0/cur});
   if(a1>raw0+.5){const ids=st.ids||[],cat=globalThis.FrontierEquipmentCatalogV139?.entries,find=id=>(Array.isArray(cat)?cat.find(e=>e.id===id):cat?.[id]);
    const names=ids.map(id=>find(id)?.name||mods.find(m=>m.id===id)?.name).filter(Boolean);
    const isStrip=ids.length&&ids.every(id=>mods.some(m=>m.id===id));
    ordered.push({ico:ids.slice(0,4).map(iconOf).join('')||mods.slice(0,4).map(m=>iconOf(m.id)).join('')||'<span>穿</span>',name:isStrip?'磁條':ids.length?'戰術裝備':'磁條',kind:(names.slice(0,2).join('、')||'')+(names.length?' · ':'')+(type==='arts'?'法抗':'防禦')+'穿透',op:'×',v:a1/Math.max(1,raw0)})}
   if(a2>a1+.5)ordered.push({ico:items.map(i=>iconOf(i.itemId)).slice(0,2).join('')||'<span>調</span>',name:'裝備調校',kind:(type==='arts'?'法抗':'防禦')+'穿透',op:'×',v:a2/Math.max(1,a1)});
   cur=a2;
  }
  // 易傷：讀命中前敵人身上的易傷值；剩下的差額＝隊友或自身的狀態增益（含磁條失血等）。
  const vul=info.vuln||0;
  if(vul>0){ordered.push({ico:'<span>易</span>',name:'敵方易傷',kind:'敵人身上的易傷狀態',op:'×',v:1+vul});cur*=1+vul}
  const rest=final/Math.max(1,cur);
  if(Math.abs(rest-1)>.02)ordered.push({ico:rest>1?(mates.map(x=>img(portraitOf(x))).join('')||img(portrait)):'<span>敵</span>',name:rest>1?'狀態增益':'敵方減傷',kind:rest>1?'隊友或自身的增益狀態':'敵方減傷狀態',op:'×',v:rest});
  const root=document.createElement('div');root.className='dmg205'+(fast?' fast':'')+(ordered.length>8?' dense':'');root.style.setProperty('--c',col);
  root.innerHTML='<div class="dmg205-dim"></div><div class="dmg205-flash"></div><section class="dmg205-calc"><header><span>DAMAGE ANALYSIS · 傷害解析</span><b>'+NAME[type]+'傷害</b></header><div class="dmg205-rows"></div><div class="dmg205-total"><span>累計</span><b>0</b></div></section><div class="dmg205-big"></div>';
  document.body.append(root);const rows=root.querySelector('.dmg205-rows'),run=root.querySelector('.dmg205-total b');
  setTimeout(()=>root.classList.add('on'),16);await wait(250);
  let total=0;
  for(const s of ordered){
   const row=document.createElement('div');row.className='dmg205-row';
   const txt=s.op==='c%'?'<em>'+(s.v>=0?'+':'−')+Math.round(Math.abs(s.v)*100)+'%</em>':s.op==='note'?'—':s.op==='+'?'<em>+'+fmt(s.v)+'</em>':s.op==='×'?(s.mult?'× '+Math.round(s.v*100)+'%':'<em>'+(s.v>=1?'+':'−')+Math.round(Math.abs(s.v-1)*100)+'%</em>'):fmt(s.v);
   row.innerHTML='<span class="dmg205-ico">'+(s.ico||'<span>·</span>')+'</span><span class="dmg205-src">'+esc(s.name)+'<small>'+esc(s.kind)+'</small></span><span class="dmg205-v">'+txt+'</span>';
   rows.append(row);setTimeout(()=>row.classList.add('on'),16);
   const next=s.op==='c%'?total+s.base*s.v:s.op==='='?s.v:s.op==='×'?total*s.v:s.op==='+'?total+s.v:total,from=total,t0=performance.now();
   await new Promise(res=>{const f=()=>{const k=Math.min(1,(performance.now()-t0)/(320*sp));run.textContent=fmt(from+(next-from)*(1-Math.pow(1-k,3)));k<1?setTimeout(f,16):res()};f()});
   total=next;await wait(160);
  }
  run.textContent=fmt(final);await wait(250);
  root.querySelector('.dmg205-big').innerHTML=fmt(final)+'<small>'+NAME[type]+'傷害</small>';
  root.classList.add('done');try{globalThis.FrontierBattleFx?.shake?.(1.4)}catch(e){}
  await wait(1100);root.classList.add('out');await wait(500);root.remove();
  }finally{busy=false}
 }

 // 一般數字：真實傷害改白色；觸發大數字演出時隱藏原本的小數字。
 const recent=[];
 const mark=(n,type)=>{recent.push({n:String(Math.round(n)),type,at:Date.now()});while(recent.length>12)recent.shift()};
 new MutationObserver(ms=>{for(const m of ms)for(const el of m.addedNodes){if(el.nodeType!==1||!el.matches?.('.bfx-num'))continue;
  const txt=(el.textContent||'').replace(/\D/g,'');if(!txt)continue;
  if(hidden.has(txt)){el.style.visibility='hidden';continue}
  const hit=recent.find(x=>x.n===txt&&Date.now()-x.at<4000);
  if(hit?.type==='true'&&(el.dataset.type==='damage'||el.dataset.type==='arts'))el.style.color=COLOR.true}}).observe(document.documentElement,{subtree:true,childList:true});

 function install(){
  const C=globalThis.FrontierCurios;if(!C?.beforeDamage||!C.damage||!globalThis.FrontierCombat)return false;if(C.dmg220)return true;C.dmg220=true;
  hookSources();
  const before=C.beforeDamage;C.beforeDamage=function(t,raw,owner,type){try{hookSources()}catch(e){}// 有些模組比本檔晚載入，每次都補掛（已掛的會略過）
   const out=before.apply(this,arguments);
   try{const b=R()?.battle;const a=b?.team?.find(x=>x.operator===owner)||R()?.team?.find(x=>x.operator===owner);const ty=type||'physical',vuln=(ty==='arts'?(+t?.nextArtsVulnerability||0):0)+(+t?.nextDamageVulnerability||0);
   pending={t,raw:Math.max(1,raw),out:out??raw,a,type:ty,def:t?.def||0,res:t?.res||0,tr:trace,curioLog,vuln,post:{}}}catch(e){}trace=null;curioLog=null;return out};
  const afterHit=job=>{let done=false;const want=String(Math.round(job.final));hidden.add(want);
   const go=()=>{if(done)return;done=true;obs.disconnect();clearTimeout(timer);setTimeout(()=>{show(job);setTimeout(()=>hidden.delete(want),1500)},120)};
   const hit=n=>n.nodeType===1&&[n,...(n.querySelectorAll?.('.bfx-num')||[])].some(x=>x.matches?.('.bfx-num')&&(x.textContent||'').replace(/\D/g,'')===want);
   const obs=new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(hit(n))return go()});
   obs.observe(document.body,{subtree:true,childList:true});const timer=setTimeout(go,2500)};
  const dmg=C.damage;C.damage=function(t,n,owner,type){const r=dmg.apply(this,arguments);
   try{const ty=type||pending?.type||'physical';mark(n,ty);if(pending&&pending.t===t&&n>=THRESHOLD&&R()?.battle&&!busy)afterHit({...pending,type:ty,final:n})}catch(e){}pending=null;return r};
  return true;
 }
 if(!install()){const t=setInterval(()=>{if(install())clearInterval(t)},200)}
 globalThis.FrontierDmgBreakdown220={show,threshold:THRESHOLD,get lastCurioLog(){return curioLog}};
})();
