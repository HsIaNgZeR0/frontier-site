'use strict';
/* 敵人 Spine 小模型（直接播放 PRTS 官方 Spine 3.8 素材）。
   只播待機動作、鎖定根骨骼位置，模型原地動、不左右移動。素材 © Hypergryph。
   沒有素材或 WebGL 不可用時回傳 false，由呼叫端退回 webp／靜態圖。 */
window.FrontierEnemySpine=(()=>{
 const base='assets/enemy-spine/',failed=new Map(),live=new Set(),byKey=new Map();let raf=0,last=0;const cost={n:0,ms:0,created:0,reused:0};
 /* 播放程式庫（約 420KB）在第一次需要時才載入；載入前先用原本的圖片，載完再重繪一次。 */
 let loading=null;
 function ensure(){if(window.spine?.webgl)return true;if(!loading){loading=new Promise((res,rej)=>{/* 與幹員、收容場共用同一份程式庫；重複載入會讓貼圖判斷失準而整個空白。 */let s=document.querySelector('script[src*="spine-webgl-3.8"]');if(!s){s=document.createElement('script');s.src='vendor/spine-webgl-3.8.js';document.head.append(s)}s.addEventListener('load',res);s.addEventListener('error',rej)}).then(()=>{if(typeof render==='function')render()}).catch(()=>{loading=null})}return false}
 const ok=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches&&ensure();
 /* 組長／強化型（_2、_4…）沒有獨立素材時沿用基本型。 */
 const resolve=id=>{const I=window.FrontierEnemySpineIndex||{};if(I[id])return id;const base=String(id).replace(/_\d+$/,'');return I[base]?base:null};
 const has=id=>{const r=resolve(id);return !!r&&!(failed.get(r)>performance.now())};
 const names=data=>data.animations.map(a=>a.name);
 /* 形態 A／B：B_Idle、Idle_B、Idle_BK 等命名都支援。 */
 const staged=(list,base,stage)=>stage==='base'?list.find(n=>new RegExp('^'+base+'$','i').test(n)):list.find(n=>new RegExp('^'+stage+'_'+base+'$','i').test(n))||list.find(n=>new RegExp('^'+base+'_'+stage+'K?$','i').test(n))||list.find(n=>new RegExp('^'+base+'_'+({A:1,B:2,C:3})[stage]+'$','i').test(n));
 /* 待機動作本身是隱形的模型（FrontierEnemySpineIdle 登記）：改用看得見的動作。 */
 function pickIdle(data,stage='A'){const n=names(data);if(data.idle345&&n.includes(data.idle345))return data.idle345;return staged(n,'Idle',stage)||(stage==='A'?null:staged(n,'Idle','A'))||n.find(x=>/^idle$/i.test(x))||n.find(x=>/idle/i.test(x))||n.find(x=>/default/i.test(x))||n[0]}
 /* 轉階段：Revive 系列 → A 形態倒下系列 → 單一 Die。回傳動作序列。 */
 function transitionSeq(data){const n=names(data),pick=re=>n.find(x=>re.test(x));
  const rv=['Begin','Loop','End'].map(s=>pick(new RegExp('^Revive_'+s+'$','i'))).filter(Boolean);if(rv.length)return rv;
  const a=[pick(/^A_Die_Start$/i)||pick(/^Die_Begin_AK?$/i),pick(/^A_Die_Loop$/i)||pick(/^Die_Loop_AK?$/i),pick(/^A_Die_End$/i)||pick(/^Die_End_AK?$/i)].filter(Boolean);if(a.length)return a;
  const d=pick(/^Die_AK?$/i)||pick(/^A_Die$/i);if(d)return [d];const plain=pick(/^Die$/i);return plain?[plain]:[]}

 // WebKit can composite an empty GL layer after a viewport change even though
 // the renderer has drawn a frame. Present the small sprites on a stable 2D layer.
 const bridge=/AppleWebKit/.test(navigator.userAgent)&&(!/Chrome\//.test(navigator.userAgent)||/iPhone|iPad|iPod/.test(navigator.userAgent));
 function backup(host,id){
  const source=host.querySelector('img');
  if(source&&!source.hidden&&(!source.complete||source.naturalWidth))return source;
  const img=new Image();img.className='enemy-art';img.alt=source?.alt||'';img.draggable=false;
  const still=window.FrontierEnemyIdleAssets?.[id]?.still;
  img.src=still||'assets/'+id+'.png';return img
 }
 function dispose(st,restore=false){
  if(!live.delete(st))return;
  if(st.key&&byKey.get(st.key)===st)byKey.delete(st.key);
  st.sizeObserver?.disconnect();clearTimeout(st.timeout);
  st.canvas.removeEventListener('webglcontextlost',st.lost);
  if(restore){
   const host=st.host;
   if(st.view.parentNode===host||host.contains(st.backup)){
    host.replaceChildren(st.backup);delete host.dataset.spine;
    host.dispatchEvent(new CustomEvent('spine-failed'));
   }
  }
  try{if(!st.ctx.gl.isContextLost())st.ctx.gl.getExtension('WEBGL_lose_context')?.loseContext()}catch{}
 }
 function fail(st){
  if(!live.has(st))return;
  failed.set(st.id,performance.now()+8000);dispose(st,true)
 }
 function attach(st,host){
  const prev=st.host;
  st.detachedAt=0;
  if(prev===host&&host.contains(st.painted?st.view:st.backup))return;
  if(prev&&prev!==host&&prev.contains(st.view))prev.replaceChildren(st.backup);
  st.host=host;st.backup=backup(host,st.id);
  host.replaceChildren(st.painted?st.view:st.backup);
  if(st.sizeObserver){st.sizeObserver.disconnect();st.sizeObserver.observe(host)}
  else st.resize(host.clientWidth,host.clientHeight)
 }
 function mount(host,id,key,stage='A'){
  if(!ok()||!has(id)||!host)return false;id=resolve(id);
  const k=key?id+'|'+key:null,old=k&&byKey.get(k);
  if(old&&live.has(old)){
   if(old.ctx.gl.isContextLost()){fail(old);return false}
   cost.reused++;attach(old,host);return true
  }
  const canvas=document.createElement('canvas'),view=bridge?document.createElement('canvas'):canvas;
  view.className='enemy-art enemy-spine-model';view.setAttribute('aria-hidden','true');
  let gl,st;
  try{
   const surface=bridge?view.getContext('2d',{alpha:true}):null;
   if(bridge&&!surface)return false;
   gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:false});
   if(!gl||gl.isContextLost())return false;
   const ctx=new spine.webgl.ManagedWebGLRenderingContext(gl),renderer=new spine.webgl.SceneRenderer(canvas,ctx,true),assets=new spine.webgl.AssetManager(ctx,base+id+'/');
   st={id,canvas,view,surface,ctx,renderer,assets,ready:false,stage,width:0,height:0,key:k};
   st.resize=(width,height)=>{const dpr=Math.min(1.5,devicePixelRatio||1);st.width=Math.round(width*dpr);st.height=Math.round(height*dpr)};
   if(window.ResizeObserver)st.sizeObserver=new ResizeObserver(entries=>{
    const e=entries[0];if(e&&e.target===st.host)st.resize(e.contentRect.width,e.contentRect.height)
   });
   live.add(st);if(k)byKey.set(k,st);attach(st,host);
   st.lost=()=>fail(st);canvas.addEventListener('webglcontextlost',st.lost);
   st.timeout=setTimeout(()=>{if(!st.painted)fail(st)},12000);
   assets.loadBinary(id+'.skel');assets.loadTextureAtlas(id+'.atlas');
   cost.created++;loop();return true
  }catch(e){
   if(st&&live.has(st))fail(st);
   else try{gl?.getExtension('WEBGL_lose_context')?.loseContext()}catch{}
   return false
  }
 }
 function setup(st){
  const atlas=st.assets.get(st.id+'.atlas'),loader=new spine.AtlasAttachmentLoader(atlas),bin=new spine.SkeletonBinary(loader);bin.scale=1;
  const raw=st.assets.get(st.id+'.skel'),data=raw[0]===123?new spine.SkeletonJson(loader).readSkeletonData(new TextDecoder().decode(raw)):bin.readSkeletonData(raw);data.idle345=window.FrontierEnemySpineIdle?.[st.id];const sk=new spine.Skeleton(data),anim=pickIdle(data,st.stage);st.data=data;
  const state=new spine.AnimationState(new spine.AnimationStateData(data));if(anim)state.setAnimation(0,anim,true);
  /* 以第 0 格的邊界框置中，之後不再重算，避免動作造成縮放跳動。 */
  // Some exports (e.g. Wizard) have a named skin but no default attachments.
  if(!data.defaultSkin&&data.skins.length)sk.setSkin(data.skins[0]);
  sk.setToSetupPose();state.apply(sk);sk.getRootBone().x=0;sk.getRootBone().y=0;sk.updateWorldTransform();const off=new spine.Vector2(),size=new spine.Vector2();sk.getBounds(off,size,[]);
  if(![off.x,off.y,size.x,size.y].every(Number.isFinite)||size.x<=0||size.y<=0)throw Error('Empty enemy bounds: '+st.id);
  /* 戰鬥中會變身的敵人（FrontierEnemySpineForms 登記）：以登記的形態合起來的範圍取景，換形態不會被裁切；埋在地下的部分也會算進範圍，所以潛行形態不要登記。 */
  const box=[Infinity,Infinity,-Infinity,-Infinity];
  for(const form of window.FrontierEnemySpineForms?.[st.id]||[]){const n=pickIdle(data,form);if(!n)continue;const t=new spine.AnimationState(new spine.AnimationStateData(data));t.setAnimation(0,n,true);sk.setToSetupPose();t.apply(sk);sk.getRootBone().x=0;sk.getRootBone().y=0;sk.updateWorldTransform();const o=new spine.Vector2(),z=new spine.Vector2();sk.getBounds(o,z,[]);if(![o.x,o.y,z.x,z.y].every(Number.isFinite)||z.x<=0||z.y<=0)continue;box[0]=Math.min(box[0],o.x);box[1]=Math.min(box[1],o.y);box[2]=Math.max(box[2],o.x+z.x);box[3]=Math.max(box[3],o.y+z.y);sk.setToSetupPose();}
  if(!box.every(Number.isFinite))box.splice(0,4,off.x,off.y,off.x+size.x,off.y+size.y);
  Object.assign(st,{sk,state,bounds:{x:box[0],y:box[1],w:Math.max(1,box[2]-box[0]),h:Math.max(1,box[3]-box[1]),ground:!!window.FrontierEnemySpineForms?.[st.id]},ready:true});if(st.want)applyMotion(st,st.want)}
 /* 收容管理場：在 Idle 與 Move 間切換；沒有 Move 的模型維持 Idle */
 function moveName(data){const n=names(data);return n.find(x=>/^move_loop$/i.test(x))||n.find(x=>/^move$/i.test(x))||n.find(x=>/^run_loop$/i.test(x))||n.find(x=>/^(a_)?move(_a)?$/i.test(x))||n.find(x=>/move/i.test(x)&&!/begin|start|end|die/i.test(x))||null}
 function applyMotion(st,want){const name=want==='move'?moveName(st.data)||pickIdle(st.data,'A'):pickIdle(st.data,'A');if(name&&st.current!==name){st.current=name;st.state.setAnimation(0,name,true)}}
 function motion(id,key,want){const r=resolve(id),st=r&&byKey.get(r+'|'+key);if(!st)return;st.want=want;if(st.ready)applyMotion(st,want)}
 function draw(st,dt,holdIdle){

  if(!st.host.isConnected||!st.host.contains(st.painted?st.view:st.backup)){
   if(!st.detachedAt)st.detachedAt=performance.now();
   if(performance.now()-st.detachedAt>=500)dispose(st);
   return
  }
  st.detachedAt=0;
  if(st.ctx.gl.isContextLost()){fail(st);return}
  if(!st.ready){
   if(st.assets.hasErrors()){fail(st);return}
   if(!st.assets.isLoadingComplete())return;
   setup(st)
  }
  const c=st.canvas,w=st.width,h=st.height;if(!w||!h)return;if(c.width!==w||c.height!==h){c.width=w;c.height=h}
  // 只暫停已顯示、尺寸未變的戰鬥待機畫格。首幀、攻擊、轉階、恢復待機與收容移動皆照常。
  const idle=st.state.tracks?.[0]?.loop&&!st.state.tracks[0].next;
  if(holdIdle&&idle&&st.wasIdle&&st.painted&&st.lastWidth===w&&st.lastHeight===h&&st.host.closest('.enemy-card'))return;
  st.wasIdle=idle;st.lastWidth=w;st.lastHeight=h;
  st.state.update(dt);st.state.apply(st.sk);const root=st.sk.getRootBone();root.x=0;root.y=0;st.sk.x=0;st.sk.y=0;st.sk.updateWorldTransform();
  const b=st.bounds,r=st.renderer,cam=r.camera,pad=1.08,scale=Math.max(b.w/w,b.h/h)*pad;
  cam.position.x=b.x+b.w/2;cam.position.y=b.ground?b.y-b.h*(pad-1)/2+h*scale/2:b.y+b.h/2;cam.viewportWidth=w*scale;cam.viewportHeight=h*scale;cam.update();
  const gl=st.ctx.gl;gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  r.begin();r.drawSkeleton(st.sk,true);r.end();
  if(st.surface){
   if(st.view.width!==w)st.view.width=w;
   if(st.view.height!==h)st.view.height=h;
   st.surface.clearRect(0,0,w,h);st.surface.drawImage(c,0,0);
   // Check the initial transfer only. Leave the fallback in place until a visible frame.
   if(!st.painted){
    const pixels=st.surface.getImageData(0,0,w,h).data;
    let i=3;while(i<pixels.length&&pixels[i]<=20)i+=4;
    if(i>=pixels.length){if((st.emptyFrames=(st.emptyFrames||0)+1)>=3)fail(st);return}
   }
  }
  if(!st.painted){st.painted=true;clearTimeout(st.timeout);st.host.replaceChildren(st.view)}
 }
 /* 每秒最多 30 格：待機動作看不出差別，手機負擔約減半。 */
 // 只在戰鬥中短時間多次繪製超過 100ms 時降低待機重繪。定期以真正重繪後的幀間隔判斷復原。
 let slow=0,probeAt=0,sample=0,windowStart=0;
 function frame(t){
  raf=0;
  if(last&&t-last<30){loop();return}
  const dt=last?Math.min(.1,(t-last)/1000):0;last=t;
  if(document.hidden){last=0;return}
  const battle=document.body.classList.contains('in-battle');
  if(!battle){slow=probeAt=sample=0}
  else if(sample){
   if(t-sample>95){
    if(!probeAt&&t-windowStart>2400){slow=0;windowStart=t}
    if(++slow>=4)probeAt=t+4500;
   }else if(probeAt){slow=0;probeAt=0}
   sample=0;
  }
  const hold=battle&&t<probeAt;
  if(battle&&!hold)sample=t;
  const t0=performance.now();
  for(const st of live){try{draw(st,dt,hold)}catch(e){fail(st)}}
  cost.n++;cost.ms+=performance.now()-t0;
  if(live.size)loop();else last=slow=probeAt=sample=0
 }
 function loop(){if(!raf&&live.size&&!document.hidden)raf=requestAnimationFrame(frame)}
 function resume(){cancelAnimationFrame(raf);raf=0;last=slow=probeAt=sample=0;loop()}
 window.addEventListener('pageshow',resume);
 document.addEventListener('visibilitychange',resume);
 /* 播放轉階段動畫，結束後換成 B 形態待機；回傳毫秒（0 表示沒有可播的動作）。總長超過 4 秒會加速。 */
 function transition(id,key,stage='B',moves){id=resolve(id);const st=byKey.get(id+'|'+key);if(!st)return 0;st.stage=stage;if(!st.ready)return 0;const own=(moves||[]).filter(n=>names(st.data).includes(n)),seq=own.length?own:transitionSeq(st.data);const idle=pickIdle(st.data,stage);if(!seq.length){st.state.setAnimation(0,idle,true);return 0}
  let total=seq.reduce((s,n)=>s+(st.data.findAnimation(n)?.duration||0),0);const speed=total>4?total/4:1;st.state.timeScale=speed;st.state.setAnimation(0,seq[0],false);for(const n of seq.slice(1))st.state.addAnimation(0,n,false,0);const back=st.state.addAnimation(0,idle,true,0);setTimeout(()=>{st.state.timeScale=1},total/speed*1000);return Math.round(total/speed*1000)}
 /* 第幾條命：精英再起、首領第二階段（tacticsBoss）、地區首領 phase。 */
 const lastLife=new Map();
 function lifeOf(e,b){const m=b?.region75;return 1+(e.mob75?.revived?1:0)+(e.tacticsBoss===2?1:0)+(m?.bossUid===e.uid&&m.phase>1?m.phase-1:0)}
 /* 轉換動畫期間鎖住所有操作。 */
 let lockTimer=0;
 function lock(ms,label){let el=document.querySelector('.fd-phase-lock');if(!el){el=document.createElement('div');el.className='fd-phase-lock';el.setAttribute('role','status');document.body.append(el);for(const ev of ['pointerdown','pointerup','click','touchstart','touchend','keydown','contextmenu'])el.addEventListener(ev,e=>{e.preventDefault();e.stopPropagation()},{capture:true,passive:false})}
  el.innerHTML='<b>'+label+'</b>';el.classList.add('is-on');document.documentElement.classList.add('fd-phase-locked');clearTimeout(lockTimer);lockTimer=setTimeout(()=>{el.classList.remove('is-on');document.documentElement.classList.remove('fd-phase-locked')},Math.max(800,ms))}
 document.addEventListener('keydown',e=>{if(document.documentElement.classList.contains('fd-phase-locked')){e.preventDefault();e.stopPropagation()}},true);
 /* 敵人回合攻擊：播一次 Attack 再回待機；回傳到命中點的毫秒（有 OnAttack 事件就用它）。 */
 function attackName(data,stage){const n=names(data);return staged(n,'Attack',stage)||n.find(x=>/^attack$/i.test(x))||n.find(x=>/^(a_)?attack(_a)?$/i.test(x))||n.find(x=>/attack/i.test(x)&&!/^on|begin|end|loop|start/i.test(x))||n.find(x=>/attack/i.test(x)&&!/^on/i.test(x))||null}
 /* 首領技能：只用官方骨架內實際存在的技能動作。依形態（A/B）與技能序號挑選，Begin/Start→Loop→End 依序播放。 */
 function skillSeq(data,stage,index){const n=names(data),has=x=>n.includes(x);
  const pre=[stage+'_',''],idx=index===2?['_2','_02','2','_1','_01','1','']:['_1','_01','1','','_2','_02','2'];
  for(const p of pre)for(const i of idx){const b='Skill'+i;
   const seq=[['_Begin','_Loop','_End'],['_Start','_Loop','_End'],['_Begin','_End']].map(parts=>parts.map(s=>p+b+s).filter(has)).find(q=>q.length>=2);if(seq)return seq;
   for(const cand of [p+b,p+b+'_Attack',b+'_'+stage])if(has(cand))return[cand]}
  const any=n.find(x=>/^((A|B|C)_)?Skill/i.test(x)&&!/end$/i.test(x));return any?[any]:[]}
 function attack(id,key,mode='attack'){id=resolve(id);const st=id&&byKey.get(id+'|'+key);if(!st?.ready)return 0;const stage=st.stage||'A';
  let seq=mode==='special'||mode==='special2'?skillSeq(st.data,stage,mode==='special2'?2:1):[];
  if(!seq.length){const name=attackName(st.data,stage);seq=name?[name]:skillSeq(st.data,stage,1);if(!seq.length)return 0}
  const anims=seq.map(n=>st.data.findAnimation(n)).filter(Boolean);if(!anims.length)return 0;
  /* 命中點：序列中第一個帶 OnAttack 事件的位置；沒有事件就取主要動作 45% */
  let before=0,hit=null;for(const a of anims){for(const tl of a.timelines)if(tl.events)for(const ev of tl.events)if(hit==null&&/attack/i.test(ev.data?.name||''))hit=before+ev.time;before+=a.duration}
  const total=before;if(hit==null)hit=(anims.length>1?anims[0].duration:0)+anims[anims.length>1?1:0].duration*.45;
  const cap=mode==='attack'?1.4:2.6,speed=total>cap?total/cap:1;
  const entry=st.state.setAnimation(0,anims[0].name,false);entry.timeScale=speed;for(const a of anims.slice(1)){const e=st.state.addAnimation(0,a.name,false,0);e.timeScale=speed}
  st.state.addAnimation(0,pickIdle(st.data,stage),true,0);st.current=null;loop();return Math.round(hit/speed*1000)}
 return{mount,motion,transition,attack,lifeOf,lastLife,lock,has,live:()=>live.size,cost:()=>({created:cost.created,reused:cost.reused,frames:cost.n,avgMs:cost.n?+(cost.ms/cost.n).toFixed(2):0})};
})();
