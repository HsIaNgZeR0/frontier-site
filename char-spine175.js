'use strict';
/* 幹員戰鬥 Spine（v175）：出牌時在目標旁現身，播放 PRTS 官方 Attack／Skill 動作，
   命中格（OnAttack 事件）回傳給特效層同步打擊。單一全畫面 WebGL 畫布、骨架資料快取。
   素材 © Hypergryph，取自 torappu.prts.wiki（defaultskin/front）。不支援 WebGL 或未下載時回傳 0。 */
window.FrontierCharSpine=(()=>{
 const base='assets/char-spine/',cache=new Map(),active=[];let lastPos=null;let cv,gl,ctx,renderer,raf=0,last=0,loading=null;
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const key=(op,form)=>{const I=window.FrontierCharSpineIndex||{};return I[op+':'+form]||I[op]||null};
 function lib(){if(window.spine?.webgl)return Promise.resolve(true);if(!loading)loading=new Promise((res,rej)=>{const s=document.createElement('script');s.src='vendor/spine-webgl-3.8.js';s.onload=()=>res(true);s.onerror=rej;document.head.append(s)}).catch(()=>{loading=null;return false});return loading}
 function surface(){
  if(cv?.isConnected&&gl&&!gl.isContextLost())return true;
  cv=document.createElement('canvas');cv.className='csp-layer';cv.setAttribute('aria-hidden','true');
  cv.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;z-index:98;pointer-events:none';
  gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:true});if(!gl)return false;
  ctx=new spine.webgl.ManagedWebGLRenderingContext(gl);renderer=new spine.webgl.SceneRenderer(cv,ctx,true);cache.clear();
  document.body.append(cv);return true}
 /* 載入一名幹員的骨架（同一個 GL context 內快取）。 */
 function load(ch){
  if(cache.has(ch))return cache.get(ch);
  const p=new Promise((res,rej)=>{const am=new spine.webgl.AssetManager(ctx,base+ch+'/');am.loadBinary(ch+'.skel');am.loadTextureAtlas(ch+'.atlas');
   const t0=performance.now();(function wait(){if(am.isLoadingComplete()){try{const atlas=am.get(ch+'.atlas'),bin=new spine.SkeletonBinary(new spine.AtlasAttachmentLoader(atlas));bin.scale=1;const data=bin.readSkeletonData(am.get(ch+'.skel'));
      const sk=new spine.Skeleton(data);sk.setToSetupPose();sk.updateWorldTransform();const off=new spine.Vector2(),size=new spine.Vector2();sk.getBounds(off,size,[]);res({data,h:Math.max(60,size.y),w:size.x})}catch(e){rej(e)}}
    else if(am.hasErrors()||performance.now()-t0>8000)rej(Error('spine load '+ch));else setTimeout(wait,30)})()});
  p.catch(()=>cache.delete(ch));cache.set(ch,p);return p}
 const names=d=>d.animations.map(a=>a.name);
 function pick(data,kind){const n=names(data),f=re=>n.find(x=>re.test(x));
  if(kind==='skill')return f(/^Skill_3_Loop$/i)||f(/^Skill_2_Loop$/i)||f(/^Skill_Loop$/i)||f(/^Skill_?\d?$/i)||f(/^Skill/i)||pick(data,'attack');
  return f(/^Attack$/i)||f(/^Attack_Loop$/i)||f(/^Combat$/i)||f(/^Attack_?\d?$/i)||f(/attack/i)||f(/^Skill_Loop$/i)||null}
 function idle(data){const n=names(data);return n.find(x=>/^Idle$/i.test(x))||n.find(x=>/^Default$/i.test(x))||n.find(x=>/idle/i.test(x))||n[0]}
 function hitTime(anim){let t=null;for(const tl of anim.timelines)if(tl.events)for(const ev of tl.events)if(/attack/i.test(ev.data?.name||'')){t=t==null?ev.time:Math.min(t,ev.time)}return t??anim.duration*.45}
 /* 播放：rect＝目標（敵人卡或我方列）。回傳 Promise<命中毫秒>，失敗回傳 0。 */
 async function play(op,form,rect,o={}){
  if(reduced()||!rect)return 0;const ch=key(op,form);if(!ch)return cutin(op,form,rect,o);
  try{if(!await lib()||!surface())return 0;const info=await load(ch);
   const data=info.data,name=pick(data,o.kind==='skill'?'skill':'attack');if(!name)return 0;const anim=data.findAnimation(name);
   const sk=new spine.Skeleton(data),st=new spine.AnimationState(new spine.AnimationStateData(data));st.data.defaultMix=.08;
   const speed=anim.duration>1.3?anim.duration/1.3:1;const entry=st.setAnimation(0,name,false);entry.timeScale=speed;const id=idle(data);if(id)st.addAnimation(0,id,true,0);
   const W=innerWidth,H=innerHeight,targetH=Math.max(96,Math.min(170,(o.height||rect.height)*1.15)),scale=targetH/info.h;
   const self=!!o.self;let side=self?1:(rect.left>W*.4?-1:1);const gap=self?0:rect.width*.42+info.w*scale*.18;
   let x=self?rect.left+Math.min(70,rect.width*.25):rect.left+rect.width/2-side*gap,y=Math.min(H-8,self?rect.bottom+targetH*.15:rect.bottom-4);
   x=Math.max(30,Math.min(W-30,x));sk.scaleX=scale*(self?1:side);sk.scaleY=scale;
   lastPos={x:x+side*targetH*.25,y:y-targetH*.55,t:performance.now()};
   const life=anim.duration/speed+.35;active.push({sk,st,x,y,t:0,life,fade:.18});loop();
   return Math.round(hitTime(anim)/speed*1000)}catch(e){console.warn('char-spine',ch,e);return 0}}
 function loop(){if(!raf)raf=requestAnimationFrame(frame)}
 function frame(t){raf=0;const dt=last?Math.min(.05,(t-last)/1000):.016;last=t;if(!gl||gl.isContextLost()){active.length=0;return}
  const dpr=Math.min(2,devicePixelRatio||1),W=innerWidth,H=innerHeight,pw=Math.round(W*dpr),ph=Math.round(H*dpr);if(cv.width!==pw||cv.height!==ph){cv.width=pw;cv.height=ph}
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
 function cutin(op,form,rect,o={}){
  const art=artOf(op,form);if(!art||reduced())return Promise.resolve(0);
  if(!cutinStyle){cutinStyle=true;const s=document.createElement('style');s.textContent=`
.csp-cutin{position:fixed;z-index:97;width:min(64vw,320px);height:170px;pointer-events:none;filter:drop-shadow(0 0 0 #000) drop-shadow(4px 4px 0 #000);will-change:transform,opacity}
.csp-cutin>div{position:absolute;inset:0;overflow:hidden;background:var(--cc);clip-path:var(--clip)}
.csp-cutin>div::before{content:'';position:absolute;inset:-40%;background:repeating-conic-gradient(from 0deg at var(--fx) 50%,rgba(255,255,255,.55) 0 2deg,transparent 2deg 9deg);animation:cspSpin .6s linear}
.csp-cutin>div::after{content:'';position:absolute;inset:0;background:radial-gradient(circle,rgba(0,0,0,.35) 1.2px,transparent 1.6px) 0 0/7px 7px;mix-blend-mode:multiply}
.csp-cutin img{position:absolute;z-index:1;height:260%;top:-18%;left:50%;transform:translateX(-50%);object-fit:contain;filter:drop-shadow(0 0 6px rgba(0,0,0,.6))}
.csp-cutin .edge{position:absolute;inset:0;z-index:2;clip-path:var(--clip);box-shadow:inset 0 0 0 4px #fff}
.csp-cutin b{position:absolute;z-index:3;bottom:8px;font:900 italic 26px system-ui;color:#fff;-webkit-text-stroke:2px #000;paint-order:stroke fill;letter-spacing:2px}
@keyframes cspSpin{to{transform:rotate(12deg)}}`;document.head.append(s)}
  const W=innerWidth,fromLeft=(rect.left+rect.width/2)>W*.5,el=document.createElement('div');el.className='csp-cutin';el.setAttribute('aria-hidden','true');
  const pf=window.FrontierBattleFX?.profile?.({operator:op,form})||{},c=pf.c||'#ff4a5a';
  /* 內緣鋸齒：靠畫面中央那一側做成尖刺 */
  const teeth=[];for(let i=0;i<=8;i++){const yy=i*12.5,xx=i%2?86:100;teeth.push(fromLeft?`${xx}% ${yy}%`:`${100-xx}% ${yy}%`)}
  const clip=fromLeft?`polygon(0 0,${teeth.join(',')},0 100%)`:`polygon(100% 0,${teeth.join(',')},100% 100%)`;
  el.style.cssText+=`;--cc:${c};--clip:${clip};--fx:${fromLeft?'90%':'10%'};top:${Math.max(8,Math.min(innerHeight-180,rect.top+rect.height/2-85))}px;${fromLeft?'left:0':'right:0'}`;
  const box=document.createElement('div'),img=document.createElement('img'),edge=document.createElement('i'),tag=document.createElement('b');edge.className='edge';
  img.src=art[0];img.onerror=()=>{img.onerror=null;img.src=art[1]};img.alt='';tag.textContent=o.kind==='skill'?'SKILL!':'追擊！';tag.style[fromLeft?'right':'left']='16%';
  box.append(img);el.append(box,edge,tag);document.body.append(el);
  const dir=fromLeft?-1:1;
  el.animate([{transform:`translateX(${dir*110}%) skewX(${dir*-8}deg)`,opacity:.6},{transform:`translateX(${dir*-4}%) skewX(0)`,opacity:1,offset:.22},{transform:'translateX(0)',offset:.3},{transform:'translate(-3px,2px)',offset:.36},{transform:'translate(3px,-2px)',offset:.42},{transform:'translateX(0)',offset:.48},{transform:'translateX(0)',opacity:1,offset:.8},{transform:`translateX(${dir*40}%)`,opacity:0}],{duration:780,easing:'cubic-bezier(.2,.9,.3,1)',fill:'forwards'}).onfinish=()=>el.remove();
  img.animate([{transform:'translateX(-50%) scale(1.25)'},{transform:'translateX(-50%) scale(1.08)',offset:.3},{transform:'translateX(-50%) scale(1.02)'}],{duration:780,easing:'ease-out'});
  lastPos={x:fromLeft?Math.min(W*.6,320):W-Math.min(W*.6,320),y:rect.top+rect.height/2,t:performance.now()};
  return Promise.resolve(200)}
 /* 最近一次出手位置（1.5 秒內有效），讓彈道從幹員身上射出 */
 const origin=()=>lastPos&&performance.now()-lastPos.t<1500?lastPos:null;
 return{play,has,key,origin,cutin,active:()=>active.length}
})();
