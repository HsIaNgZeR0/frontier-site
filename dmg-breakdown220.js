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
 }

 function curiosFor(type){
  const r=R();const list=(r?.curios?.owned||[]).filter(x=>{try{return FrontierCurioEngine.active(r.curios,x.id)}catch(e){return false}}).map(x=>FrontierCurioData.entries[x.id]).filter(Boolean);
  const re=type==='arts'?/法術傷害|造成的傷害|傷害提升|傷害 ?\+|ATK ?\+|攻擊力/:type==='true'?/真實傷害|造成的傷害|傷害提升|傷害 ?\+/:/物理傷害|造成的傷害|傷害提升|傷害 ?\+|ATK ?\+|攻擊力/;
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
  const buffSrc=(r?.team||[]).filter(x=>x!==a&&x.hp>0).slice(0,3);
  // 依實際計算順序排列：ATK→技能→環境→（增益、裝備平值）→專屬裝備→收藏品／磁條→敵方狀態→防禦法抗
  const ordered=[steps[0],steps[1]];if(steps.find(s=>s.name==='環境'))ordered.push(steps.find(s=>s.name==='環境'));
  if(buffAmt>0)ordered.push({ico:(flats.links||flats.medicine)?buffSrc.map(x=>img(portraitOf(x))).join('')||img(portrait):img(portrait),name:'增益',kind:[power&&'自身強化',flats.links&&'隊友連結',flats.medicine&&'醫療增益',flats.adventure&&'冒險加成'].filter(Boolean).join('、'),op:'+',v:buffAmt});
  const eq=steps.find(s=>s.name==='裝備');if(eq)ordered.push(eq);
  const ar=steps.find(s=>s.name==='專屬裝備');if(ar)ordered.push(ar);
  if(Math.abs(curioRatio-1)>.005)ordered.push({ico:curios.slice(0,4).map(d=>img(d.icon?.path)).join('')||'<span>藏</span>',name:'收藏品',kind:curios.slice(0,3).map(d=>d.name).join('、')||'收藏品加成',op:'×',v:curioRatio});
  if(strip)ordered.push({ico:strip.slice(0,4).map(m=>iconOf(m.id)).join('')||'<span>磁</span>',name:'磁條',kind:strip.map(m=>m.name||'').filter(Boolean).slice(0,2).join('、')||'已安裝磁條',op:'note'});
  const after=type==='true'?out:FrontierCombat.formula(out,type,def,res);
  // 校正：技能列取「剩下的部分」，讓 ATK→收藏品前的累計正好等於 raw（未記錄的平值併入技能列）。
  {const gr=ar?ar.v:1;ordered[1].v=Math.max(0,(raw/gr-buffAmt-(eq?eq.v:0))/env/atk)}
  if(Math.abs(final/Math.max(1,after)-1)>.02)ordered.push({ico:'<span>敵</span>',name:final>after?'敵方易傷／狀態':'敵方減傷／狀態',kind:'敵方狀態、地區規則',op:'×',v:final/Math.max(1,after)});
  if(type!=='true'&&Math.abs(after/out-1)>.005)ordered.push({ico:'<span>防</span>',name:type==='arts'?'法抗 '+(res||0):'防禦 '+(def||0),kind:'敵方減免',op:'×',v:after/out});
  const root=document.createElement('div');root.className='dmg205'+(fast?' fast':'');root.style.setProperty('--c',col);
  root.innerHTML='<div class="dmg205-dim"></div><div class="dmg205-flash"></div><section class="dmg205-calc"><header><span>DAMAGE ANALYSIS · 傷害解析</span><b>'+NAME[type]+'傷害</b></header><div class="dmg205-rows"></div><div class="dmg205-total"><span>累計</span><b>0</b></div></section><div class="dmg205-big"></div>';
  document.body.append(root);const rows=root.querySelector('.dmg205-rows'),run=root.querySelector('.dmg205-total b');
  setTimeout(()=>root.classList.add('on'),16);await wait(250);
  let total=0;
  for(const s of ordered){
   const row=document.createElement('div');row.className='dmg205-row';
   const txt=s.op==='note'?'—':s.op==='+'?'<em>+'+fmt(s.v)+'</em>':s.op==='×'?(s.mult?'× '+Math.round(s.v*100)+'%':'<em>'+(s.v>=1?'+':'−')+Math.round(Math.abs(s.v-1)*100)+'%</em>'):fmt(s.v);
   row.innerHTML='<span class="dmg205-ico">'+(s.ico||'<span>·</span>')+'</span><span class="dmg205-src">'+esc(s.name)+'<small>'+esc(s.kind)+'</small></span><span class="dmg205-v">'+txt+'</span>';
   rows.append(row);setTimeout(()=>row.classList.add('on'),16);
   const next=s.op==='='?s.v:s.op==='×'?total*s.v:s.op==='+'?total+s.v:total,from=total,t0=performance.now();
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
  const before=C.beforeDamage;C.beforeDamage=function(t,raw,owner,type){const out=before.apply(this,arguments);
   try{const b=R()?.battle;const a=b?.team?.find(x=>x.operator===owner)||R()?.team?.find(x=>x.operator===owner);pending={t,raw:Math.max(1,raw),out:out??raw,a,type:type||'physical',def:t?.def||0,res:t?.res||0,tr:trace}}catch(e){}trace=null;return out};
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
 globalThis.FrontierDmgBreakdown220={show,threshold:THRESHOLD};
})();
