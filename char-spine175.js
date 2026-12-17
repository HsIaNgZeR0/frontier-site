'use strict';
/* 幹員戰鬥 Spine（v175）：出牌時在目標旁現身，播放 PRTS 官方 Attack／Skill 動作，
   命中格（OnAttack 事件）回傳給特效層同步打擊。單一全畫面 WebGL 畫布、骨架資料快取。
   素材 © Hypergryph，取自 torappu.prts.wiki（defaultskin/front）。不支援 WebGL 或未下載時回傳 0。 */
window.FrontierCharSpine=(()=>{
 const base='assets/char-spine/',cache=new Map(),loaded=new Set(),active=[];let lastPos=null;let cv,gl,ctx,renderer,raf=0,last=0,loading=null;
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const key=(op,form)=>{const I=window.FrontierCharSpineIndex||{};return I[op+':'+form]||I[op]||null};
 function lib(){if(window.spine?.webgl)return Promise.resolve(true);if(!loading)loading=new Promise((res,rej)=>{if(window.spine?.webgl)return res(true);let s=document.querySelector('script[src*="spine-webgl-3.8"]');if(!s){s=document.createElement('script');s.src='vendor/spine-webgl-3.8.js';document.head.append(s)}s.addEventListener('load',()=>res(true));s.addEventListener('error',rej)}).catch(()=>{loading=null;return false});return loading}
 function surface(){
  if(cv?.isConnected&&gl&&!gl.isContextLost())return true;
  cv=document.createElement('canvas');cv.className='csp-layer';cv.setAttribute('aria-hidden','true');
  cv.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;z-index:98;pointer-events:none';
  gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:true});if(!gl)return false;
  ctx=new spine.webgl.ManagedWebGLRenderingContext(gl);renderer=new spine.webgl.SceneRenderer(cv,ctx,true);cache.clear();loaded.clear();
  document.body.append(cv);return true}
 /* 載入一名幹員的骨架（同一個 GL context 內快取）。 */
 function load(ch){
  if(cache.has(ch))return cache.get(ch);
  const p=new Promise((res,rej)=>{const am=new spine.webgl.AssetManager(ctx,base+ch+'/');am.loadBinary(ch+'.skel');am.loadTextureAtlas(ch+'.atlas');
   const t0=performance.now();(function wait(){if(am.isLoadingComplete()){try{const atlas=am.get(ch+'.atlas'),bin=new spine.SkeletonBinary(new spine.AtlasAttachmentLoader(atlas));bin.scale=1;const data=bin.readSkeletonData(am.get(ch+'.skel'));
      const sk=new spine.Skeleton(data);sk.setToSetupPose();sk.updateWorldTransform();const off=new spine.Vector2(),size=new spine.Vector2();sk.getBounds(off,size,[]);loaded.add(ch);res({data,h:Math.max(60,size.y),w:size.x})}catch(e){rej(e)}}
    else if(am.hasErrors()||performance.now()-t0>8000)rej(Error('spine load '+ch));else setTimeout(wait,30)})()});
  p.catch(()=>{cache.delete(ch);loaded.delete(ch)});cache.set(ch,p);return p}
 const names=d=>d.animations.map(a=>a.name);
 function pick(data,kind){const n=names(data),f=re=>n.find(x=>re.test(x));
  if(kind==='skill')return f(/^Skill_3_Loop$/i)||f(/^Skill_2_Loop$/i)||f(/^Skill_Loop$/i)||f(/^Skill_?\d?$/i)||f(/^Skill/i)||pick(data,'attack');
  return f(/^Attack$/i)||f(/^Attack_Loop$/i)||f(/^Combat$/i)||f(/^Attack_?\d?$/i)||f(/attack/i)||f(/^Skill_Loop$/i)||null}
 function idle(data){const n=names(data);return n.find(x=>/^Idle$/i.test(x))||n.find(x=>/^Default$/i.test(x))||n.find(x=>/idle/i.test(x))||n[0]}
 function hitTime(anim){let t=null;for(const tl of anim.timelines)if(tl.events)for(const ev of tl.events)if(/attack/i.test(ev.data?.name||'')){t=t==null?ev.time:Math.min(t,ev.time)}return t??anim.duration*.45}
 /* 播放：rect＝目標（敵人卡或我方列）。回傳 Promise<命中毫秒>，失敗回傳 0。 */
 let viewW=innerWidth,viewH=innerHeight;
 const syncViewport=()=>{viewW=innerWidth;viewH=innerHeight};
 addEventListener('resize',syncViewport,{passive:true});addEventListener('pageshow',syncViewport);
 async function play(op,form,rect,o={}){
  if(reduced()||!rect)return 0;const ch=key(op,form);if(!ch)return cutin(op,form,rect,o);
  const asked=performance.now();try{if(!await lib()||!surface())return 0;const info=await load(ch);if(o.late&&performance.now()-asked>350)return 0;
   const data=info.data,name=pick(data,o.kind==='skill'?'skill':'attack');if(!name)return 0;const anim=data.findAnimation(name);
   const sk=new spine.Skeleton(data),st=new spine.AnimationState(new spine.AnimationStateData(data));st.data.defaultMix=.08;
   const speed=anim.duration>1.3?anim.duration/1.3:1;const entry=st.setAnimation(0,name,false);entry.timeScale=speed;const hitAt=hitTime(anim),from=o.snap?Math.max(0,hitAt-.1*speed):0;if(from)entry.trackTime=from;const id=idle(data);if(id)st.addAnimation(0,id,true,0);
   const W=viewW,H=viewH,targetH=Math.max(72,Math.min(124,(o.height||rect.height)*.85)),scale=targetH/info.h;
   const self=!!o.self;let side=self?1:(rect.left>W*.4?-1:1);const gap=self?0:rect.width*.42+info.w*scale*.18;
   let x=self?rect.left+Math.min(70,rect.width*.25):rect.left+rect.width/2-side*gap,y=Math.min(H-8,self?rect.bottom+targetH*.15:rect.bottom-4);
   x=Math.max(30,Math.min(W-30,x));sk.scaleX=scale*(self?1:side);sk.scaleY=scale;
   lastPos={x:x+side*targetH*.25,y:y-targetH*.55,t:performance.now()};
   const life=(anim.duration-from)/speed+.35;active.push({sk,st,x,y,t:0,life,fade:o.snap?.06:.18});loop();
   return Math.round((hitAt-from)/speed*1000)}catch(e){console.warn('char-spine',ch,e);return 0}}
 function loop(){if(!raf)raf=requestAnimationFrame(frame)}
 function frame(t){raf=0;const dt=last?Math.min(.05,(t-last)/1000):.016;last=t;if(!gl||gl.isContextLost()){active.length=0;return}
  const dpr=Math.min(viewW<=720?1.5:2,devicePixelRatio||1),W=viewW,H=viewH,pw=Math.round(W*dpr),ph=Math.round(H*dpr);if(cv.width!==pw||cv.height!==ph){cv.width=pw;cv.height=ph}
  gl.viewport(0,0,pw,ph);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  const cam=renderer.camera;cam.position.x=W/2;cam.position.y=H/2;cam.viewportWidth=W;cam.viewportHeight=H;cam.update();
  renderer.begin();
  for(let i=active.length-1;i>=0;i--){const a=active[i];a.t+=dt;if(a.t>=a.life){active.splice(i,1);continue}
   const inA=Math.min(1,a.t/a.fade),outA=Math.min(1,(a.life-a.t)/.25);a.sk.color.a=Math.min(inA,outA);
   a.st.update(dt);a.st.apply(a.sk);a.sk.x=a.x+(1-inA)*-18*Math.sign(a.sk.scaleX);a.sk.y=H-a.y;a.sk.updateWorldTransform();renderer.drawSkeleton(a.sk,true)}
  renderer.end();
  if(active.length)loop();else{last=0;gl.clear(gl.COLOR_BUFFER_BIT)}}
 const has=(op,form)=>!!(key(op,form)||noSpine[op])&&!reduced();
 /* ── 漫畫追擊框：沒有可用 Spine 的幹員（濁心斯卡蒂、雷蛇：PRTS 無檔、Aceship 為不相容的 3.5 版）──
    畫面側邊鋸齒框滑入，放立繪＋集中線＋網點，猛撞後命中。 */
 const noSpine={char_1012_skadi2:'char_1012_skadi2',char_107_liskam:'char_107_liskam'};
 const artOf=(op,form)=>{const ch=noSpine[op]||key(op,form);return ch?['assets/operators/'+ch+'-full.png','assets/'+ch+'.png']:null};
 let cutinStyle=false;
 /* 斜切框＋不規則爆裂鋸齒（靠畫面中央的內緣）。inset 往內縮，用來疊白邊／內框。 */
 function burst(fromLeft,inset){const d=[0,13,5,17,3,11,0,15,6,12,0],n=d.length-1,sl=10,top=inset*1.6,bot=100-inset*1.6,pts=[[0,top]];
  for(let i=0;i<=n;i++){const t=i/n;pts.push([100-sl*t-inset*1.4-d[i]*(1-inset/12),top+(bot-top)*t])}
  pts.push([0,bot]);return 'polygon('+pts.map(([x,y])=>(fromLeft?x:100-x).toFixed(1)+'% '+y.toFixed(1)+'%').join(',')+')'}
 function cutin(op,form,rect,o={}){
  const art=artOf(op,form);if(!art||reduced())return Promise.resolve(0);
  if(!cutinStyle){cutinStyle=true;const s=document.createElement('style');s.textContent=`
.csp-cutin{position:fixed;z-index:97;width:min(56vw,280px);height:148px;pointer-events:none;filter:drop-shadow(0 0 1px #000) drop-shadow(0 0 1px #000) drop-shadow(5px 6px 0 rgba(0,0,0,.5));will-change:transform,opacity}
.csp-cutin>*{position:absolute;inset:0}
.csp-cutin .acc{background:var(--cc);clip-path:var(--c0)}
.csp-cutin .rim{background:#fff;clip-path:var(--c0)}
.csp-cutin .box{overflow:hidden;clip-path:var(--c1);background:linear-gradient(var(--ang),var(--cd) 0%,var(--cc) 70%,#fff 120%)}
.csp-cutin .box::before{content:'';position:absolute;inset:0;background:repeating-linear-gradient(0deg,transparent 0 9px,rgba(255,255,255,.2) 9px 10px,transparent 10px 23px,rgba(255,255,255,.1) 23px 25px);animation:cspLines .5s linear infinite}
.csp-cutin .box::after{content:'';position:absolute;inset:0;background:radial-gradient(circle,rgba(255,255,255,.28) 1.1px,transparent 1.5px) 0 0/6px 6px;-webkit-mask:linear-gradient(var(--ang),transparent 35%,#000);mask:linear-gradient(var(--ang),transparent 35%,#000)}
.csp-cutin .band{position:absolute;z-index:1;top:-20%;bottom:-20%;width:26%;background:var(--cc);opacity:.5;left:var(--bx)}
.csp-cutin img{position:absolute;z-index:2;height:250%;top:-14%;left:var(--ix);transform:translateX(-50%);filter:drop-shadow(0 0 2px #fff) drop-shadow(0 0 8px var(--cc))}
@keyframes cspLines{to{background-position:0 25px}}`;document.head.append(s)}
  const W=innerWidth,fromLeft=(rect.left+rect.width/2)>W*.5,el=document.createElement('div');el.className='csp-cutin';el.setAttribute('aria-hidden','true');
  const pf=window.FrontierBattleFX?.profile?.({operator:op,form})||{},c=pf.c||'#ff4a5a';
  const dark='#'+(c.replace('#','').match(/../g)||['44','11','11']).map(h=>Math.round(parseInt(h,16)*.35).toString(16).padStart(2,'0')).join('');
  el.style.cssText=`--cc:${c};--cd:${dark};--c0:${burst(fromLeft,0)};--c1:${burst(fromLeft,3)};--ang:${fromLeft?'90deg':'270deg'};--bx:${fromLeft?'52%':'22%'};--ix:${fromLeft?'40%':'60%'};top:${Math.max(8,Math.min(innerHeight-186,rect.top+rect.height/2-88))}px;${fromLeft?'left:0':'right:0'}`;
  const mk=(t,cl)=>{const n=document.createElement(t);if(cl)n.className=cl;return n};
  const acc=mk('i','acc'),rim=mk('i','rim'),box=mk('div','box'),band=mk('i','band'),img=mk('img');
  img.src=art[0];img.onerror=()=>{img.onerror=null;img.src=art[1]};img.alt='';
  box.append(band,img);el.append(acc,rim,box);document.body.append(el);
  const dir=fromLeft?-1:1,sh=fromLeft?8:-8;
  el.animate([{transform:`translateX(${dir*115}%) skewX(${dir*-10}deg)`,opacity:.7,easing:'cubic-bezier(.2,.9,.3,1)'},{transform:`translateX(${dir*-5}%) skewX(${dir*2}deg)`,opacity:1,offset:.2},{transform:'translateX(0)',offset:.28},{transform:'translate(-3px,2px)',offset:.34},{transform:'translate(3px,-2px)',offset:.4},{transform:'translateX(0)',offset:.46},{transform:'translateX(0)',opacity:1,offset:.8,easing:'ease-in'},{transform:`translateX(${dir*45}%) skewX(${dir*-6}deg)`,opacity:0}],{duration:800,fill:'forwards'}).onfinish=()=>el.remove();
  /* 色邊在撞擊後錯位露出，做出疊色的漫畫感 */
  acc.animate([{transform:'translate(0,0)'},{transform:`translate(${sh}px,8px)`,offset:.3},{transform:`translate(${sh}px,8px)`}],{duration:800,easing:'ease-out',fill:'forwards'});
  img.animate([{transform:'translateX(-50%) scale(1.22)'},{transform:'translateX(-50%) scale(1.06)',offset:.3},{transform:'translateX(-50%) scale(1.02)'}],{duration:800,easing:'ease-out'});
  band.animate([{transform:`skewX(-14deg) translateX(${dir*-160}%)`},{transform:'skewX(-14deg) translateX(0)',offset:.35},{transform:'skewX(-14deg) translateX(0)'}],{duration:800,easing:'ease-out',fill:'forwards'});
  lastPos={x:fromLeft?Math.min(W*.62,330):W-Math.min(W*.62,330),y:rect.top+rect.height/2,t:performance.now()};
  return Promise.resolve(200)}
 /* 最近一次出手位置（1.5 秒內有效），讓彈道從幹員身上射出 */
 const origin=()=>lastPos&&performance.now()-lastPos.t<1500?lastPos:null;
 /* 265：開戰就先載入隊伍骨架，出牌時不必等下載。 */
 const ready=(op,form)=>{if(reduced())return false;const ch=key(op,form);return ch?loaded.has(ch)&&!!gl&&!gl.isContextLost():!!noSpine[op]};
 function warm(list){lib().then(ok=>{if(!ok||!surface())return;for(const [op,form] of list){const ch=key(op,form);if(ch)load(ch).catch(()=>{})}})}
 const run=(()=>{let f;return()=>{try{f??=Function('return typeof R==="function"?R():null');return f()}catch(e){return null}}})();let warmed=null;
 setInterval(()=>{if(reduced()||document.hidden)return;const r=run(),b=r?.battle;if(!b||warmed===b.operatorBattleId||!document.querySelector('.v113-battle-board'))return;warmed=b.operatorBattleId;warm((r.team||[]).filter(a=>a.operator).map(a=>[a.operator,a.form]))},1000);
 return{play,has,key,origin,cutin,ready,warm,active:()=>active.length}
})();
