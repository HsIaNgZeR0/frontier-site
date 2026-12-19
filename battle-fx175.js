'use strict';
/* 戰鬥打擊特效（v175）：全畫面單一 canvas 粒子層 + 受擊震動／閃白 + 敵人回合攻擊演出。
   取代原本 0.3 秒的小色塊；風格參照本家：物理＝白芯刀光＋放射火花，法術＝光球＋碎晶爆散，
   治療＝綠色上升光點與十字，護盾＝藍色六角護罩。敵人攻擊時播放 PRTS Spine 的 Attack 動作。 */
window.FrontierBattleFX=(()=>{
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const mobile=()=>matchMedia('(max-width:720px)').matches;
 {const st=document.createElement('style');st.textContent='.bfx-layer{position:fixed;inset:0;width:100vw;height:100vh;z-index:99;pointer-events:none}.bfx-num{position:fixed;z-index:100;pointer-events:none;white-space:nowrap;font-weight:900;font-style:italic;font-family:"Novecento","Bender",system-ui,sans-serif;letter-spacing:-.5px;-webkit-text-stroke:1.2px #1a0d06;paint-order:stroke fill;text-shadow:0 2px 0 #000,0 0 10px rgba(0,0,0,.7);transform:translate(-50%,0);will-change:transform,opacity}.bfx-num[data-type=buff]{font-style:normal;font-weight:800;-webkit-text-stroke:0}';document.head.append(st)}
 let cv,cx,raf=0,last=0,W=0,H=0,dpr=1,freezeUntil=0;const parts=[];
 function ensure(){
  if(cv&&cv.isConnected)return true;
  cv=document.createElement('canvas');cv.className='bfx-layer';cv.setAttribute('aria-hidden','true');
  document.body.append(cv);cx=cv.getContext('2d');resize();return !!cx}
 function resize(){if(!cv)return;W=fxWidth;H=fxHeight;dpr=Math.min(W<=720?1.5:2,devicePixelRatio||1);const w=Math.round(W*dpr),h=Math.round(H*dpr);if(cv.width!==w)cv.width=w;if(cv.height!==h)cv.height=h;cx.setTransform(dpr,0,0,dpr,0,0)}
 let fxWidth=innerWidth,fxHeight=innerHeight;const syncFx=()=>{fxWidth=innerWidth;fxHeight=innerHeight;resize()};addEventListener('resize',syncFx,{passive:true});addEventListener('pageshow',syncFx)
 const R=(a,b)=>a+Math.random()*(b-a);
 function hex(c){c=String(c||'#fff').replace('#','');if(c.length===3)c=c.replace(/./g,m=>m+m);const n=parseInt(c.slice(0,6),16)||0xffffff;return [n>>16&255,n>>8&255,n&255]}
 const rgba=(c,a)=>{const [r,g,b]=hex(c);return `rgba(${r},${g},${b},${Math.max(0,Math.min(1,a))})`};
 function add(p){p.t=0;parts.push(p);if(parts.length>520)parts.splice(0,parts.length-520);loop()}
 function loop(){if(!raf)raf=requestAnimationFrame(frame)}
 function frame(t){raf=0;const dt=last?Math.min(.05,(t-last)/1000):.016;last=t;
  if(!cx){parts.length=0;return}
  cx.clearRect(0,0,W,H);
  const frozen=t<freezeUntil;
  for(let i=parts.length-1;i>=0;i--){const p=parts[i];if(p.delay>0){p.delay-=dt;continue}
   if(!frozen)p.t+=dt;const k=p.t/p.life;if(k>=1){parts.splice(i,1);continue}
   cx.save();cx.globalCompositeOperation=p.blend||'lighter';p.draw(p,k,dt,frozen);cx.restore()}
  if(parts.length)loop();else last=0}
 /* ── 基本粒子 ── */
 function spark(x,y,c,o={}){const a=o.angle??R(0,Math.PI*2),s=o.speed??R(260,620);add({life:o.life??R(.22,.42),delay:o.delay||0,x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,g:o.gravity??520,w:o.width??R(1.4,2.6),len:o.len??R(.025,.05),draw(p,k,dt,fz){if(!fz){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt;p.vx*=.93;p.vy*=.93}
   cx.strokeStyle=rgba(k<.3?'#ffffff':c,1-k);cx.lineWidth=p.w*(1-k*.6);cx.lineCap='round';cx.beginPath();cx.moveTo(p.x,p.y);cx.lineTo(p.x-p.vx*p.len,p.y-p.vy*p.len);cx.stroke()}})}
 function flash(x,y,r,c,o={}){add({life:o.life??.18,delay:o.delay||0,draw(p,k){const rr=r*(.55+k*.7),g=cx.createRadialGradient(x,y,0,x,y,rr);g.addColorStop(0,rgba('#ffffff',(1-k)*.95));g.addColorStop(.35,rgba(c,(1-k)*.75));g.addColorStop(1,rgba(c,0));cx.fillStyle=g;cx.beginPath();cx.arc(x,y,rr,0,Math.PI*2);cx.fill()}})}
 function ring(x,y,r,c,o={}){add({life:o.life??.36,delay:o.delay||0,draw(p,k){const e=1-Math.pow(1-k,3);cx.strokeStyle=rgba(c,(1-k)*.9);cx.lineWidth=(o.width||5)*(1-k)+.5;cx.beginPath();if(o.flat)cx.ellipse(x,y,r*e,r*e*.32,0,0,Math.PI*2);else cx.arc(x,y,r*e,0,Math.PI*2);cx.stroke()}})}
 /* 刀光：白芯月牙＋外圈染色，掃過後殘留拖影。 */
 function slash(x,y,len,ang,c,o={}){const w=o.width||14;add({life:o.life??.26,delay:o.delay||0,draw(p,k){const sweep=Math.min(1,k/.35),fade=k<.35?1:1-(k-.35)/.65;cx.translate(x,y);cx.rotate(ang);const L=len*(.6+sweep*.5),cur=o.curve??.22;
   for(const [col,ww,al] of [[c,w*1.8,.35],[c,w,.85],['#ffffff',w*.38,1]]){cx.fillStyle=rgba(col,al*fade);cx.beginPath();cx.moveTo(-L/2,0);cx.quadraticCurveTo(0,-L*cur-ww*.5,L/2*sweep,0);cx.quadraticCurveTo(0,-L*cur+ww*.5,-L/2,0);cx.fill()}}})}
 /* 法術光球：由施放方向飛入，帶拖尾。 */
 function orb(x0,y0,x,y,c,o={}){const life=o.life??.2;add({life,delay:o.delay||0,trail:[],draw(p,k){const e=k*k,px=x0+(x-x0)*e,py=y0+(y-y0)*e;p.trail.push([px,py]);if(p.trail.length>9)p.trail.shift();p.trail.forEach(([tx,ty],i)=>{const a=i/p.trail.length;cx.fillStyle=rgba(c,a*.55);cx.beginPath();cx.arc(tx,ty,(o.size||9)*a,0,Math.PI*2);cx.fill()});const g=cx.createRadialGradient(px,py,0,px,py,(o.size||9)*2);g.addColorStop(0,'#fff');g.addColorStop(.4,rgba(c,.95));g.addColorStop(1,rgba(c,0));cx.fillStyle=g;cx.beginPath();cx.arc(px,py,(o.size||9)*2,0,Math.PI*2);cx.fill()}})}
 function streak(x0,y0,x,y,c,o={}){add({life:o.life??.12,delay:o.delay||0,draw(p,k){const hx=x0+(x-x0)*Math.min(1,k*1.4),hy=y0+(y-y0)*Math.min(1,k*1.4),tx=x0+(x-x0)*Math.max(0,k*1.4-.45),ty=y0+(y-y0)*Math.max(0,k*1.4-.45);const g=cx.createLinearGradient(tx,ty,hx,hy);g.addColorStop(0,rgba(c,0));g.addColorStop(.7,rgba(c,.9));g.addColorStop(1,'#fff');cx.strokeStyle=g;cx.lineWidth=o.width||3.5;cx.lineCap='round';cx.beginPath();cx.moveTo(tx,ty);cx.lineTo(hx,hy);cx.stroke()}})}
 function shard(x,y,c,o={}){const a=R(0,Math.PI*2),s=R(140,380),rot=R(-12,12),sz=R(3,7);add({life:R(.3,.55),delay:o.delay||0,x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,r:R(0,6),draw(p,k,dt,fz){if(!fz){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.9;p.vy*=.9;p.r+=rot*dt}cx.translate(p.x,p.y);cx.rotate(p.r);cx.fillStyle=rgba(k<.2?'#fff':c,1-k);cx.beginPath();cx.moveTo(0,-sz*1.6);cx.lineTo(sz*.6,0);cx.lineTo(0,sz*1.6);cx.lineTo(-sz*.6,0);cx.fill()}})}
 function smoke(x,y,c,o={}){const a=R(0,Math.PI*2),s=R(30,110);add({life:R(.5,.8),blend:'source-over',delay:o.delay||0,x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-30,r:R(10,20),draw(p,k,dt,fz){if(!fz){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.95;p.vy*=.95}cx.fillStyle=rgba(c,(1-k)*.35);cx.beginPath();cx.arc(p.x,p.y,p.r*(1+k*1.4),0,Math.PI*2);cx.fill()}})}
 /* 治療：底部光環＋上升綠點＋十字。 */
 function cross(x,y,c,o={}){const sz=o.size||R(5,9),vy=R(-120,-60);add({life:R(.6,.95),delay:o.delay||0,x,y,draw(p,k,dt){p.y+=vy*dt;const a=k<.2?k/.2:1-(k-.2)/.8;cx.fillStyle=rgba(c,a);cx.fillRect(p.x-sz*.3,p.y-sz,sz*.6,sz*2);cx.fillRect(p.x-sz,p.y-sz*.3,sz*2,sz*.6);cx.fillStyle=rgba('#ffffff',a*.8);cx.fillRect(p.x-sz*.12,p.y-sz*.7,sz*.24,sz*1.4)}})}
 function mote(x,y,c,o={}){const vy=R(-160,-70),vx=R(-18,18),sz=R(1.5,3.2);add({life:R(.5,.9),delay:o.delay||0,x,y,draw(p,k,dt){p.y+=vy*dt;p.x+=vx*dt;const g=cx.createRadialGradient(p.x,p.y,0,p.x,p.y,sz*4);g.addColorStop(0,rgba('#fff',1-k));g.addColorStop(.4,rgba(c,(1-k)*.9));g.addColorStop(1,rgba(c,0));cx.fillStyle=g;cx.beginPath();cx.arc(p.x,p.y,sz*4,0,Math.PI*2);cx.fill()}})}
 function hexShell(r,c,o={}){const x=r.left+r.width/2,y=r.top+r.height/2,rw=r.width*.56,rh=r.height*.62;add({life:o.life??.7,delay:o.delay||0,draw(p,k){const pop=k<.18?k/.18:1,a=k<.18?1:1-(k-.18)/.82;cx.translate(x,y);cx.scale(pop*(1+(1-pop)*.2),pop);
   cx.strokeStyle=rgba(c,a);cx.lineWidth=2.5;cx.fillStyle=rgba(c,a*.12);cx.beginPath();for(let i=0;i<6;i++){const t=Math.PI/3*i+Math.PI/6;cx[i?'lineTo':'moveTo'](Math.cos(t)*rw,Math.sin(t)*rh)}cx.closePath();cx.fill();cx.stroke();
   /* 內部蜂巢格與掃光 */
   cx.clip();cx.strokeStyle=rgba(c,a*.35);cx.lineWidth=1;const s=13;for(let gy=-rh;gy<rh;gy+=s*1.5)for(let gx=-rw;gx<rw;gx+=s*1.73){const ox=gx+((Math.round((gy+rh)/(s*1.5))%2)?s*.86:0);cx.beginPath();for(let i=0;i<6;i++){const t=Math.PI/3*i+Math.PI/6;cx[i?'lineTo':'moveTo'](ox+Math.cos(t)*s*.55,gy+Math.sin(t)*s*.55)}cx.closePath();cx.stroke()}
   const sx=-rw*1.4+k*rw*3.4,g=cx.createLinearGradient(sx-30,0,sx+30,0);g.addColorStop(0,rgba('#fff',0));g.addColorStop(.5,rgba('#fff',a*.7));g.addColorStop(1,rgba('#fff',0));cx.fillStyle=g;cx.fillRect(-rw,-rh,rw*2,rh*2)}})}
 function vignette(c,o={}){add({life:o.life??.35,delay:o.delay||0,blend:'source-over',draw(p,k){const g=cx.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.75);g.addColorStop(0,rgba(c,0));g.addColorStop(1,rgba(c,(1-k)*(o.alpha||.45)));cx.fillStyle=g;cx.fillRect(0,0,W,H)}})}
 /* ── DOM 受擊回饋 ── */
 function jolt(node,power=1,dir=1){if(!node?.animate)return;const d=6*power;node.animate([{transform:'translate(0,0)',filter:'brightness(2.4) saturate(.4)'},{transform:`translate(${d*dir}px,${-d*.4}px)`,filter:'brightness(1.6)',offset:.15},{transform:`translate(${-d*.6*dir}px,${d*.3}px)`,offset:.4},{transform:`translate(${d*.3*dir}px,0)`,offset:.65},{transform:'translate(0,0)',filter:'none'}],{duration:300,easing:'ease-out'})}
 function shake(power=1){const el=document.querySelector('.v113-battle-board');if(!el?.animate||power<=0)return;const d=Math.min(9,3+power*3);el.animate([{transform:'translate(0,0)'},{transform:`translate(${-d}px,${d*.6}px)`},{transform:`translate(${d*.8}px,${-d*.5}px)`},{transform:`translate(${-d*.5}px,${d*.3}px)`},{transform:`translate(${d*.25}px,0)`},{transform:'translate(0,0)'}],{duration:260,easing:'ease-out'})}
 function hitstop(ms){freezeUntil=Math.max(freezeUntil,performance.now()+ms)}
 function glowPulse(node,c){if(!node?.animate)return;node.animate([{boxShadow:`0 0 0 0 ${rgba(c,0)}`},{boxShadow:`0 0 22px 4px ${rgba(c,.75)}, inset 0 0 18px ${rgba(c,.45)}`,offset:.25},{boxShadow:`0 0 0 0 ${rgba(c,0)}`}],{duration:620,easing:'ease-out'})}
 /* ── 對外：命中 ── */
 const families={hit:'melee',rose:'melee',saw:'melee','silver-cut':'melee',thrust:'thrust',arc:'melee','shield-bash':'blunt',bolts:'ranged',pierce:'ranged','gun-burst':'gun',arts:'arts','arts-burst':'arts',blast:'blast'};
 /* ── 幹員專屬特效設定（參照本家各幹員攻擊與技能的配色、武器、招牌粒子）──
    f 型態：melee 刀光｜cross 交叉斬｜multi 連斬｜claw 爪擊｜thrust 突刺｜blunt 重擊｜ranged 箭矢｜gun 連射｜snipe 狙擊
            arts 法術光球｜blast 爆炸｜beam 光束｜chain 連鎖閃電
    c 主色、c2 芯色、m 招牌粒子、h 治療色、n 預設段數 */
 const P={
  'amiya:caster':{f:'arts',c:'#8a5cff',c2:'#1a0b33',m:'curse',n:3},'amiya:guard':{f:'cross',c:'#ff3f6c',c2:'#3a0a1c',m:'ember'},'amiya:medic':{f:'arts',c:'#7ef0d0',h:'#7ef0d0',m:'mote'},amiya:{f:'arts',c:'#8a5cff',c2:'#1a0b33',m:'curse',n:3},
  char_123_fang:{f:'thrust',c:'#79baff'},operator_v31_vanilla:{f:'thrust',c:'#b9dd86'},operator_v31_plume:{f:'thrust',c:'#f1ca87',m:'feather'},
  char_208_melan:{f:'melee',c:'#f67da6',m:'petal'},operator_v31_popukar:{f:'multi',c:'#ff9d85',n:3},operator_v31_midnight:{f:'melee',c:'#be9cf0',m:'petal'},
  operator_v31_cardigan:{f:'blunt',c:'#a7cbe9'},operator_v31_spot:{f:'blunt',c:'#e1ba79'},char_124_kroos:{f:'ranged',c:'#ffd084',n:2},
  operator_v31_adnachiel:{f:'ranged',c:'#d9c2ff',m:'feather'},operator_v31_catapult:{f:'blast',c:'#f4a747'},operator_v31_lava:{f:'blast',c:'#ff6a3c',m:'ember'},
  char_210_stward:{f:'arts',c:'#99cefb'},hibiscus:{f:'arts',c:'#b99dff',h:'#9ff0b0'},operator_v31_ansel:{f:'arts',c:'#82e3bb',h:'#82e3bb'},
  operator_v31_orchid:{f:'arts',c:'#d9b3f2',m:'petal'},char_151_myrtle:{f:'melee',c:'#c0ec9a',m:'leaf'},char_355_ethan:{f:'beam',c:'#92e3c9',m:'leaf'},
  char_272_strong:{f:'multi',c:'#6fd6e8',m:'bubble',n:2},operator_v31_ambriel:{f:'snipe',c:'#ff99b4',m:'feather'},operator_v31_vigna:{f:'thrust',c:'#ff7e70',m:'ember'},
  char_102_texas:{f:'multi',c:'#ff5a6a',c2:'#ffd0d6',m:'blade',n:2},operator_v31_lapluma:{f:'melee',c:'#e9a4bd',m:'feather'},char_140_whitew:{f:'cross',c:'#d0e2fb',c2:'#6b4bd6',m:'curse'},
  operator_v31_cantabile:{f:'ranged',c:'#86e7e0'},char_128_plosis:{f:'arts',c:'#9ccfff',h:'#8fd0ff'},operator_v31_projektred:{f:'claw',c:'#ff3b30'},
  operator_v31_heavyrain:{f:'blunt',c:'#c8e3f4',m:'bubble'},operator_v31_warfarin:{f:'arts',c:'#ff3f5e',h:'#ff8aa0',m:'blood'},char_103_angel:{f:'gun',c:'#ffbd65',m:'halo',n:5},
  char_202_demkni:{f:'blunt',c:'#fed69a',h:'#ffe39a',m:'halo'},char_172_svrash:{f:'cross',c:'#c2e5f9',c2:'#ffffff',m:'ice'},operator_v31_surtr:{f:'melee',c:'#ff4a1c',c2:'#ffd27a',m:'ember'},
  operator_v31_eyjafjalla:{f:'blast',c:'#ff5a2a',m:'ember'},operator_v31_hoshiguma:{f:'blunt',c:'#a5ed82',m:'rock'},operator_v31_skadi:{f:'melee',c:'#ff4a5a',c2:'#88cfc7',m:'bubble'},
  operator_v31_angelina:{f:'beam',c:'#ffc993',m:'halo'},operator_v31_mlynar:{f:'cross',c:'#ffd56a',c2:'#fff6d8',m:'halo'},operator_v31_specter:{f:'multi',c:'#ecd6e3',m:'blood',n:3},
  operator_v31_muelsyse:{f:'beam',c:'#7ee5f3',m:'bubble'},operator_v31_aak:{f:'gun',c:'#d4f08a',n:4},texas_the_omertosa:{f:'multi',c:'#a5a8ff',m:'blade',n:3},
  char_377_gdglow:{f:'chain',c:'#ff8fd0',c2:'#fff0fa',m:'bolt'},
  char_003_kalts:{f:'claw',c:'#3dffb4',c2:'#e6fff4',h:'#5ef0a8',m:'leaf'},char_401_elysm:{f:'ranged',c:'#7fc8ff',m:'feather'},char_222_bpipe:{f:'thrust',c:'#ffcc4a',m:'ember'},
  char_254_vodfox:{f:'arts',c:'#9a4dff',c2:'#2a0b3d',m:'curse'},char_1012_skadi2:{f:'arts',c:'#ff2e4d',c2:'#3a0010',h:'#ff6b80',m:'note'},char_365_aprl:{f:'ranged',c:'#ff9ad0',n:2},
  char_4014_lunacu:{f:'snipe',c:'#ffd27a',m:'feather'},char_4193_lemuen:{f:'snipe',c:'#fff1b8',c2:'#ffffff',m:'halo'},char_311_mudrok:{f:'blunt',c:'#d9a35a',m:'rock'},
  char_293_thorns:{f:'thrust',c:'#7ee06a',m:'poison'},char_010_chen:{f:'cross',c:'#ff3a5a',c2:'#ffd6e0',m:'ember'},char_1013_chen2:{f:'gun',c:'#4fb8ff',m:'bubble',n:4},
  char_4117_ray:{f:'snipe',c:'#ff9a3c',m:'leaf'},char_204_platnm:{f:'snipe',c:'#e8eef5'},char_107_liskam:{f:'blunt',c:'#ffe25a',m:'bolt'},
  char_4016_kazema:{f:'multi',c:'#ff8fb0',m:'petal',n:2},char_214_kafka:{f:'melee',c:'#8fe0ff',c2:'#ffffff',m:'ice'},char_476_blkngt:{f:'arts',c:'#6ad6c8',m:'leaf'},
  char_252_bibeak:{f:'multi',c:'#b88cff',m:'feather',n:3},char_110_deepcl:{f:'arts',c:'#3a7bff',c2:'#0b1a40',m:'bubble'},char_469_indigo:{f:'chain',c:'#6a8dff',m:'bolt'},
  char_337_utage:{f:'cross',c:'#ff4f6a',m:'petal'},
  char_134_ifrit:{f:'blast',c:'#ff6a2a',m:'ember'},char_179_cgbird:{f:'arts',c:'#9fd6ff',h:'#bfe7ff',m:'feather'},char_112_siege:{f:'blunt',c:'#ffd166',m:'rock'},char_340_shwaz:{f:'snipe',c:'#c9a6ff',c2:'#ffffff'},char_188_helage:{f:'cross',c:'#dfe6f0',c2:'#ff5a5a',m:'blood'},char_248_mgllan:{f:'beam',c:'#8fe3ff',m:'ice'},char_472_pasngr:{f:'chain',c:'#ffe066',c2:'#fff7cc',m:'bolt'},char_4123_ela:{f:'gun',c:'#9ad15a',n:3},char_474_glady:{f:'thrust',c:'#4fd1c5',m:'bubble'},char_213_mostma:{f:'arts',c:'#7a8cff',c2:'#1a1f4d',m:'halo'},char_115_headbr:{f:'blunt',c:'#9ecbff',m:'ice'},char_185_frncat:{f:'claw',c:'#ff9ecb',n:2},char_415_flint:{f:'multi',c:'#ffb347',n:3},char_106_franka:{f:'melee',c:'#ff7a3c',m:'ember'},char_265_sophia:{f:'cross',c:'#b78cff',m:'petal'},char_148_nearl:{f:'blunt',c:'#ffe9a8',h:'#fff3c4',m:'halo'},char_431_ashlok:{f:'gun',c:'#ff8f5a',n:3},char_219_meteo:{f:'blast',c:'#ffb35a',m:'ember'},char_363_toddi:{f:'snipe',c:'#ff6b4a',m:'ember'},char_343_tknogi:{f:'arts',c:'#b8f0d0',h:'#c9ffe0',m:'leaf'},char_344_beewax:{f:'blast',c:'#e8c27a',m:'rock'},char_108_silent:{f:'arts',c:'#8ee3c8',h:'#9ff0d4'},char_174_slbell:{f:'arts',c:'#cfe8ff',m:'ice'},char_326_glacus:{f:'chain',c:'#7fd7ff',m:'bolt'},char_215_mantic:{f:'multi',c:'#9a7dff',m:'poison',n:2}
 };
 const famOf={melee:'melee',cross:'melee',multi:'melee',claw:'melee',thrust:'thrust',blunt:'blunt',ranged:'ranged',gun:'gun',snipe:'ranged',arts:'arts',blast:'blast',beam:'arts',chain:'arts'};
 function profile(o){return o.operator&&(P[o.operator+':'+o.form]||P[o.operator])||null}
 /* ── 招牌粒子 ── */
 function motif(m,x,y,c,n,dl){if(!m)return;for(let i=0;i<n;i++){const a=R(0,Math.PI*2),s=R(90,300),d={delay:dl+R(0,.06)};
  if(m==='ember')spark(x,y,i%2?'#ffd27a':c,{...d,gravity:-260,speed:R(80,260),life:R(.5,.8),width:R(2,3.2),len:.02});
  else if(m==='petal'||m==='feather'||m==='leaf'||m==='blade'){const col=m==='blade'?'#ffffff':c,w=m==='feather'?3:m==='blade'?1.6:4,h=m==='feather'?11:m==='blade'?16:7,spin=R(-9,9);add({life:R(.6,.95),delay:d.delay,x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-60,r:R(0,6),draw(p,k,dt,fz){if(!fz){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.92;p.vy=p.vy*.92+(m==='blade'?0:40*dt);p.r+=spin*dt}cx.translate(p.x,p.y);cx.rotate(p.r);cx.fillStyle=rgba(col,1-k);cx.beginPath();cx.ellipse(0,0,w,h,0,0,Math.PI*2);cx.fill();if(m==='feather'){cx.strokeStyle=rgba('#fff',(1-k)*.8);cx.lineWidth=.8;cx.beginPath();cx.moveTo(0,-h);cx.lineTo(0,h);cx.stroke()}}})}
  else if(m==='bubble'){const sz=R(3,8);add({life:R(.5,.9),delay:d.delay,x,y,vx:Math.cos(a)*s*.5,vy:-R(60,180),draw(p,k,dt,fz){if(!fz){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.95}cx.strokeStyle=rgba(c,(1-k)*.9);cx.lineWidth=1.4;cx.beginPath();cx.arc(p.x,p.y,sz*(1+k*.4),0,Math.PI*2);cx.stroke();cx.fillStyle=rgba('#fff',(1-k)*.6);cx.beginPath();cx.arc(p.x-sz*.35,p.y-sz*.35,sz*.25,0,Math.PI*2);cx.fill()}})}
  else if(m==='curse'||m==='poison'||m==='blood'){smoke(x+R(-12,12),y+R(-12,12),m==='poison'?'#4fbf3a':m==='blood'?'#a0101e':c,d);if(i%2)shard(x,y,c,d)}
  else if(m==='note'){const ch=i%2?'♪':'♫',vy=-R(60,140),vx=R(-60,60);add({life:R(.7,1),delay:d.delay,x,y,blend:'source-over',draw(p,k,dt){p.x+=vx*dt;p.y+=vy*dt;cx.fillStyle=rgba(c,1-k);cx.font='bold 18px serif';cx.shadowColor=c;cx.shadowBlur=8;cx.fillText(ch,p.x,p.y)}})}
  else if(m==='rock'){add({life:R(.5,.8),delay:d.delay,blend:'source-over',x,y,vx:Math.cos(a)*s*.7,vy:-R(150,330),sz:R(3,7),draw(p,k,dt,fz){if(!fz){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=900*dt}cx.fillStyle=rgba(i%2?'#6b5536':c,1-k*.6);cx.fillRect(p.x,p.y,p.sz,p.sz*.8)}});if(i%3===0)smoke(x,y+10,'#8a7350',d)}
  else if(m==='ice')shard(x,y,i%2?'#ffffff':c,d);
  else if(m==='halo'){if(i===0)ring(x,y,70,c,{delay:dl,width:3,life:.5,flat:true});mote(x+R(-30,30),y+R(-20,20),c,d)}
  else if(m==='bolt'){if(i<3)zap(x+R(-50,50),y-R(40,90),x+R(-12,12),y+R(-8,8),c,d)}
  else if(m==='mote')mote(x+R(-30,30),y+R(-10,20),c,d)}}
 /* 閃電折線 */
 function zap(x0,y0,x1,y1,c,o={}){const pts=[];for(let i=0;i<=7;i++){const t=i/7;pts.push([x0+(x1-x0)*t+(i&&i<7?R(-12,12):0),y0+(y1-y0)*t+(i&&i<7?R(-8,8):0)])}add({life:o.life??.2,delay:o.delay||0,draw(p,k){for(const [col,w,a] of [[c,7,.35],[c,3,.9],['#ffffff',1.2,1]]){cx.strokeStyle=rgba(col,a*(1-k));cx.lineWidth=w;cx.lineJoin='round';cx.beginPath();pts.forEach(([px,py],i)=>cx[i?'lineTo':'moveTo'](px,py));cx.stroke()}}})}
 /* 光束：由畫面下方（我方）射向目標 */
 function beam(x,y,c,o={}){const x0=x+R(-40,40),y0=innerHeight*.78;add({life:o.life??.32,delay:o.delay||0,draw(p,k){const w=(o.width||10)*(k<.2?k/.2:1-(k-.2)/.8);for(const [col,ww,a] of [[c,w*2.2,.3],[c,w,.85],['#ffffff',w*.35,1]]){cx.strokeStyle=rgba(col,a);cx.lineWidth=Math.max(.5,ww);cx.lineCap='round';cx.beginPath();cx.moveTo(x0,y0);cx.lineTo(x,y);cx.stroke()}}})}
 function claw(x,y,len,c,o={}){for(let i=0;i<3;i++)slash(x+(i-1)*len*.16,y+(i-1)*len*.05,len,1.15+R(-.05,.05),c,{delay:(o.delay||0)+i*.025,width:o.width||8,curve:.08,life:.24})}
 /* ── 技能終結演出：依本家招牌技能的意象 ──
    pillar 火柱／光柱｜rain 天降彈雨｜wave 浪潮橫掃｜sweep 全畫面斬線｜orbit 浮游機環繞齊射｜quake 地裂｜storm 落雷｜bloom 花瓣綻放｜barrage 箭雨 */
 const S={
  operator_v31_surtr:'pillar',operator_v31_eyjafjalla:'rain',operator_v31_lava:'pillar',operator_v31_catapult:'rain',operator_v31_skadi:'wave',char_1012_skadi2:'wave',
  char_172_svrash:'sweep',char_010_chen:'sweep',operator_v31_mlynar:'sweep',char_102_texas:'sweep',texas_the_omertosa:'sweep',char_337_utage:'sweep',char_214_kafka:'sweep',
  char_377_gdglow:'orbit',char_103_angel:'barrage',operator_v31_aak:'barrage',char_1013_chen2:'barrage',char_365_aprl:'barrage',char_124_kroos:'barrage',
  char_311_mudrok:'quake',operator_v31_hoshiguma:'quake',char_202_demkni:'quake',operator_v31_cardigan:'quake',operator_v31_spot:'quake',operator_v31_heavyrain:'quake',
  char_469_indigo:'storm',char_107_liskam:'storm',char_476_blkngt:'storm',
  char_208_melan:'bloom',operator_v31_midnight:'bloom',char_4016_kazema:'bloom',operator_v31_orchid:'bloom',
  char_4014_lunacu:'pillar',char_4193_lemuen:'pillar',char_204_platnm:'pillar',char_4117_ray:'pillar',operator_v31_ambriel:'pillar',
  operator_v31_muelsyse:'wave',char_272_strong:'wave',char_110_deepcl:'wave',operator_v31_angelina:'orbit',char_355_ethan:'bloom',
  char_003_kalts:'quake',char_222_bpipe:'pillar',char_293_thorns:'bloom',char_252_bibeak:'sweep',operator_v31_specter:'sweep',operator_v31_projektred:'sweep',
  char_254_vodfox:'storm','amiya:caster':'storm','amiya:guard':'sweep',char_140_whitew:'storm',operator_v31_warfarin:'bloom'
 };
 let lastFinisher=0;
 function finisher(kind,x,y,c,c2,size){const W=innerWidth,H=innerHeight;
  if(kind==='pillar'){add({life:.55,draw(p,k){const w=size*.55*(k<.15?k/.15:1-(k-.15)/.85*.7),g=cx.createLinearGradient(x-w,0,x+w,0);g.addColorStop(0,rgba(c,0));g.addColorStop(.35,rgba(c,.7*(1-k)));g.addColorStop(.5,rgba('#fff',.95*(1-k)));g.addColorStop(.65,rgba(c,.7*(1-k)));g.addColorStop(1,rgba(c,0));cx.fillStyle=g;cx.fillRect(x-w,0,w*2,y+size*.4)}});for(let i=0;i<18;i++)spark(x+R(-20,20),y,c,{angle:-Math.PI/2+R(-.4,.4),speed:R(300,700),gravity:-200,delay:R(0,.15)})}
  else if(kind==='rain'){for(let i=0;i<9;i++){const tx=x+R(-size,size),ty=y+R(-20,20),dl=i*.05;orb(tx-R(40,120),-30,tx,ty,c,{delay:dl,size:7,life:.22});flash(tx,ty,size*.5,c,{delay:dl+.22});for(let j=0;j<4;j++)spark(tx,ty,c,{delay:dl+.22});smoke(tx,ty,'#3a2a24',{delay:dl+.24})}}
  else if(kind==='wave'){add({life:.6,draw(p,k){const fx=-W*.2+k*W*1.4;for(let b=0;b<3;b++){cx.strokeStyle=rgba(b?c:'#fff',(1-k)*(b?.55:.8));cx.lineWidth=b?16-b*4:3;cx.beginPath();for(let xx=fx-W*.5;xx<fx;xx+=12){const yy=y+Math.sin(xx/38+k*10+b)*14+b*18-18;xx===fx-W*.5?cx.moveTo(xx,yy):cx.lineTo(xx,yy)}cx.stroke()}}});motif('bubble',x,y,c,14,.15)}
  else if(kind==='sweep'){for(let i=0;i<4;i++)add({life:.32,delay:i*.06,draw(p,k){const yy=y+(i-1.5)*size*.28,ang=(i%2?-1:1)*.12;cx.translate(W/2,yy);cx.rotate(ang);const L=W*1.3*Math.min(1,k*3);for(const [col,w,a] of [[c,10,.5],['#fff',2.5,1]]){cx.strokeStyle=rgba(col,a*(1-k));cx.lineWidth=w;cx.beginPath();cx.moveTo(-L/2,0);cx.lineTo(L/2,0);cx.stroke()}}});flash(x,y,size*1.3,c2,{delay:.08,life:.25})}
  else if(kind==='orbit'){for(let i=0;i<4;i++){const a0=i*Math.PI/2;add({life:.6,draw(p,k){const a=a0+k*7,r=size*.9*(1-k*.3),px=x+Math.cos(a)*r,py=y-size*.4+Math.sin(a)*r*.4;cx.fillStyle=rgba(c,1-k*.5);cx.beginPath();cx.moveTo(px,py-6);cx.lineTo(px+7,py);cx.lineTo(px,py+6);cx.lineTo(px-7,py);cx.fill()}});zap(x+Math.cos(a0)*size*.9,y-size*.4,x,y,c,{delay:.35+i*.04})}flash(x,y,size,c,{delay:.4})}
  else if(kind==='barrage'){for(let i=0;i<14;i++){const sy=y+R(-size*.4,size*.4);streak(x-W*.6,sy+R(-30,30),x+R(-14,14),sy,c,{delay:i*.03,width:2.5,life:.09});spark(x,sy,c,{delay:i*.03+.08,angle:R(-.8,.8)})}}
  else if(kind==='quake'){add({life:.5,draw(p,k){cx.strokeStyle=rgba(c,(1-k));cx.lineWidth=3;for(let i=0;i<6;i++){const a=Math.PI*(.05+i*.18);cx.beginPath();let px=x,py=y+size*.35;cx.moveTo(px,py);for(let s=0;s<4;s++){px+=Math.cos(a+R(-.3,.3))*size*.25*Math.min(1,k*4);py+=Math.sin(a)*8;cx.lineTo(px,py)}cx.stroke()}}});ring(x,y+size*.3,size*1.3,c,{flat:true,width:10,life:.45});motif('rock',x,y+size*.3,c,14,0)}
  else if(kind==='storm'){for(let i=0;i<5;i++){const tx=x+R(-size*.8,size*.8);zap(tx+R(-20,20),0,tx,y+R(-10,10),c,{delay:i*.06,life:.18});flash(tx,y,size*.5,c,{delay:i*.06})}}
  else if(kind==='bloom'){for(let i=0;i<3;i++)ring(x,y,size*(.6+i*.35),c,{delay:i*.07,width:3,life:.5});motif('petal',x,y,c,22,.05)}}
 function impact(rect,kind,tint,o={}){
  if(reduced()||!ensure())return;const pf=profile(o)||{},form=pf.f||null,fam=form?famOf[form]:families[kind]||'melee',x=rect.left+rect.width/2,y=rect.top+rect.height*.47,size=Math.max(60,Math.min(150,rect.width*.9)),heavy=!!o.heavy,lite=mobile();
  const count=Math.max(1,o.count>1?o.count:(pf.n||1)*(heavy&&pf.n?1:1)),c=pf.c||tint||'#ffb37a',c2=pf.c2||'#ffffff',ang=((o.angle||0)-28)*Math.PI/180,sp=lite?.6:1;
  const og=window.FrontierCharSpine?.origin?.(),ox=og?og.x:null,oy=og?og.y:null;
  if(o.signature){flash(x,y,size*1.15,c2==='#ffffff'?c:c2,{life:.2});vignette(c,{alpha:.18,life:.35});const fk=S[o.operator+':'+o.form]||S[o.operator];if(fk&&performance.now()-lastFinisher>400){lastFinisher=performance.now();finisher(fk,x,y,c,c2,size)}}
  for(let n=0;n<count;n++){const dl=n*(form==='gun'?.055:.08),jx=n?R(-14,14):0,jy=n?R(-10,10):0;
   if(form==='cross'){slash(x+jx,y+jy,size*1.35,ang,c,{delay:dl,width:heavy?18:14});slash(x+jx,y+jy,size*1.35,ang+1.75,c,{delay:dl+.07,width:heavy?18:14});slash(x,y,size*.9,ang+.9,c2,{delay:dl+.12,width:5})}
   else if(form==='claw'){claw(x+jx,y+jy,size*1.1,c,{delay:dl,width:heavy?11:8})}
   else if(form==='beam'){beam(x+jx,y+jy,c,{delay:dl,width:heavy?14:9})}
   else if(form==='chain'){zap(ox??x-size*1.5,oy??y-size*.9,x+jx,y+jy,c,{delay:dl});if(n===0)zap(x+size*1.3,y-size*.8,x,y,c,{delay:dl+.05})}
   else if(form==='snipe'){streak(ox??x-size*3,oy??y+R(-4,4),x,y,c,{delay:dl,width:heavy?7:5,life:.1});ring(x,y,size*.42,c,{delay:dl,width:2,life:.25})}
   else if(fam==='melee'){slash(x+jx,y+jy,size*1.25,ang+(n%2?.9:0),c,{delay:dl,width:heavy?18:13});if(heavy)slash(x,y,size*1.1,ang+1.6,c,{delay:dl+.06,width:11})}
   else if(fam==='thrust'){streak(x-size*.9,y+size*.1,x+size*.15,y-size*.05,c,{delay:dl,width:heavy?8:6,life:.14})}
   else if(fam==='blunt'){ring(x,y,size*.55,c,{delay:dl,width:9,life:.3})}
   else if(fam==='ranged'){streak(ox??x-size*1.6,(oy??y)+R(-8,8),x,y,c,{delay:dl,width:3})}
   else if(fam==='gun'){streak(ox??x-size*1.8,(oy??y)+R(-10,10),x+R(-6,6),y+R(-6,6),c,{delay:dl*.7,width:2.5,life:.08})}
   else if(fam==='arts'){orb(ox??x-size*1.4,oy??y-size*.5,x+jx,y+jy,c,{delay:dl,size:heavy?12:9})}
   else if(fam==='blast'){orb(ox??x-size*1.2,(oy??y)-size*.6,x,y,c,{delay:dl,size:7})}
   const contact=dl+(form==='beam'||form==='chain'?.06:form==='snipe'?.07:form==='cross'?.1:fam==='arts'||fam==='blast'?.19:fam==='ranged'||fam==='thrust'?.09:fam==='gun'?.06:.05);
   if(pf.c2&&fam==='arts')flash(x+jx,y+jy,size*.5,pf.c2,{delay:contact,life:.25});
   flash(x+jx,y+jy,size*(heavy?.9:.62),c,{delay:contact});
   if(n===0||o.signature)motif(pf.m,x+jx,y+jy,c,Math.round((o.signature?16:heavy?11:7)*sp),contact);
   const ns=Math.round((heavy?22:13)*sp);
   for(let i=0;i<ns;i++){if(fam==='arts')shard(x+jx,y+jy,c,{delay:contact});else spark(x+jx,y+jy,c,{delay:contact,angle:fam==='ranged'||fam==='gun'||fam==='thrust'?R(-.9,.9):undefined,speed:R(220,heavy?720:520)})}
   if(fam==='arts')ring(x,y,size*.7,c,{delay:contact,width:4});
   if(fam==='blast'){ring(x,y,size*1.05,c,{delay:contact,width:8,life:.45});for(let i=0;i<Math.round(8*sp);i++)smoke(x,y,'#3a3030',{delay:contact+.03})}
  }
  const node=o.node,firstContact=(form==='beam'||form==='chain'?.06:form==='cross'?.1:fam==='arts'||fam==='blast'?.19:.07)*1000;
  setTimeout(()=>{jolt(node,heavy?1.5:1);if(heavy){hitstop(70);shake(1.2)}else if(fam==='blast')shake(.8)},firstContact);
  return firstContact}
 function heal(rect,o={}){if(reduced()||!ensure())return;const pf=profile(o)||{},c=pf.h||o.tint||'#5ef09a';if(pf.m&&pf.h)motif(pf.m,rect.left+rect.width/2,rect.top+rect.height*.5,c,6,.05);const x=rect.left+rect.width/2,y=rect.top+rect.height*.5,w=Math.min(70,rect.width*.42),lite=mobile();
  ring(x,rect.top+rect.height*.86,w,c,{flat:true,width:4,life:.6});flash(x,y,Math.max(50,w),c,{life:.45});
  for(let i=0;i<(lite?5:8);i++)cross(x+R(-w,w),y+R(-6,rect.height*.3),c,{delay:i*.05});
  for(let i=0;i<(lite?8:14);i++)mote(x+R(-w,w),y+R(0,rect.height*.35),c,{delay:R(0,.25)});
  glowPulse(o.node,c)}
 function shield(rect,o={}){if(reduced()||!ensure())return;const c=o.tint||'#8fd4ff';hexShell(rect,c);for(let i=0;i<10;i++)spark(rect.left+rect.width/2,rect.top+rect.height/2,c,{speed:R(80,200),gravity:0,life:.4,width:1.4});glowPulse(o.node,c)}
 function absorb(rect,o={}){if(reduced()||!ensure())return;const c='#bfe6ff';hexShell(rect,c,{life:.4});for(let i=0;i<8;i++)shard(rect.left+rect.width/2,rect.top+rect.height/2,c)}
 function buff(rect,o={}){if(reduced()||!ensure())return;const c='#ffd86b',x=rect.left+rect.width/2,y=rect.top+rect.height*.8;ring(x,y,rect.width*.45,c,{flat:true,width:3,life:.5});for(let i=0;i<9;i++)mote(x+R(-rect.width*.4,rect.width*.4),y,c,{delay:R(0,.2)})}
 /* ── 幹員血條回饋：受傷延遲掉血＋跳動、治療綠光掃過、護盾藍光掃過 ── */
 function hpPulse(node,type,amount,max){if(reduced()||!node)return;const fill=node.querySelector('.v113-actor-hp-fill');if(!fill)return;const host=fill.parentElement,cs=getComputedStyle(fill),pct=parseFloat(fill.style.width)||0,d=Math.max(1.5,Math.min(100,(amount/(max||1))*100));
  const seg=(left,width,bg,z=1)=>{const s=document.createElement('span');s.setAttribute('aria-hidden','true');s.style.cssText=`position:absolute;top:${cs.top};bottom:${cs.bottom};left:${left}%;width:${width}%;background:${bg};pointer-events:none;z-index:${z}`;host.append(s);return s};
  if(type==='damage'){const g=seg(pct,Math.min(d,100-pct),'#ffffff',1);
   g.animate([{background:'#ffffff',opacity:1},{background:'#ff4a3a',opacity:1,offset:.25},{background:'#ff4a3a',width:g.style.width,opacity:1,offset:.45},{background:'#c0202a',width:'0%',opacity:.9}],{duration:760,easing:'ease-in',fill:'forwards'}).onfinish=()=>g.remove();
   fill.animate([{filter:'brightness(2.2)'},{filter:'brightness(1)'}],{duration:260});
   host.animate?.([{transform:'translate(0,0)'},{transform:'translate(-4px,2px)'},{transform:'translate(4px,-1px)'},{transform:'translate(-2px,1px)'},{transform:'translate(0,0)'}],{duration:280,easing:'ease-out'})}
  else if(type==='heal'){const g=seg(Math.max(0,pct-d),Math.min(d,pct),'linear-gradient(90deg,#5ef09a,#c8ffd8)',1);g.animate([{opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.6},{opacity:0}],{duration:900,fill:'forwards'}).onfinish=()=>g.remove();
   const sw=seg(-30,30,'linear-gradient(90deg,transparent,rgba(190,255,210,.85),transparent)',3);sw.animate([{left:'-30%'},{left:'100%'}],{duration:700,easing:'ease-out'}).onfinish=()=>sw.remove();
   fill.animate([{boxShadow:'0 0 0 0 rgba(94,240,154,0)'},{boxShadow:'0 0 10px 2px rgba(94,240,154,.9)',offset:.3},{boxShadow:'0 0 0 0 rgba(94,240,154,0)'}],{duration:900})}
  else if(type==='shield'){const sf=node.querySelector('.v113-actor-shield-fill');(sf||fill).animate([{filter:'brightness(1)'},{filter:'brightness(2) drop-shadow(0 0 6px #8fd4ff)',offset:.3},{filter:'brightness(1)'}],{duration:800});
   const sw=seg(-30,30,'linear-gradient(90deg,transparent,rgba(160,220,255,.9),transparent)',3);sw.animate([{left:'-30%'},{left:'100%'}],{duration:650,easing:'ease-out'}).onfinish=()=>sw.remove();
   const edge=seg(0,100,'transparent',2);edge.style.boxShadow='inset 0 0 0 2px rgba(143,212,255,.9)';edge.animate([{opacity:0},{opacity:1,offset:.2},{opacity:0}],{duration:800,fill:'forwards'}).onfinish=()=>edge.remove()}}
 /* ── 行動點增加與抽牌：每次重繪後比對前後狀態，只對新增的部分播放 ── */
 /* 注意：本模組的 R 是隨機數函式，會遮住遊戲的全域 R()；用全域範圍取得遊戲狀態 */
 const gameRun=(()=>{let f;return()=>{try{f??=Function('return typeof R==="function"?R():null');return f()}catch(e){return null}}})();
 const watch={battle:null,turn:null,ready:0,hand:new Set(),busy:false};
 function scanBoard(){watch.busy=false;const run=gameRun(),b=run?.battle,board=document.querySelector('.v113-battle-board');
  if(!b||!board){watch.battle=null;return}
  const segs=[...board.querySelectorAll('.v113-ap-meter .v113-ap-segment')],ready=segs.filter(s=>s.classList.contains('ready')).length;
  const cards=[...board.querySelectorAll('.v113-hand [data-hand-index]')],uids=cards.map(c=>b.hand?.[+c.dataset.handIndex]?.uid||b.hand?.[+c.dataset.handIndex]?.id);
  const same=watch.battle===b.operatorBattleId;
  if(same&&!reduced()){
   /* 行動點條在同一回合會被重繪多次：等重繪穩定後，再依序號找當下的格子播放 */
   if(ready>watch.ready){const from=watch.ready,to=ready,refill=watch.turn!==b.turn;clearTimeout(watch.apTimer);watch.apTimer=setTimeout(()=>{const now=[...document.querySelectorAll('.v113-battle-board .v113-ap-meter .v113-ap-segment.ready')],list=now.slice(from,to);if(refill)list.forEach((s,i)=>apPop(s,i));else apBonus(list)},140)}
   const freshIds=uids.filter(u=>u&&!watch.hand.has(u));if(freshIds.length){clearTimeout(watch.drawTimer);watch.drawTimer=setTimeout(()=>{const hand=gameRun()?.battle?.hand||[];const now=[...document.querySelectorAll('.v113-battle-board .v113-hand [data-hand-index]')].filter(c=>freshIds.includes(hand[+c.dataset.handIndex]?.uid||hand[+c.dataset.handIndex]?.id));drawBatch(now)},140)}
  }
  watch.battle=b.operatorBattleId;watch.turn=b.turn;watch.ready=ready;watch.hand=new Set(uids.filter(Boolean))}
 /* 265：回合開始補滿行動點＝低調版（縮小、降低亮度）；技能／支援額外回復＝華麗版（apBonus）。 */
 function apPop(seg,i){seg.animate?.([{transform:'scale(1)',filter:'brightness(1)'},{transform:'scale(1.22)',filter:'brightness(1.45) drop-shadow(0 0 3px #ffd86a)',offset:.35},{transform:'scale(1)',filter:'brightness(1)'}],{duration:420,delay:i*70,easing:'cubic-bezier(.2,1.3,.4,1)',composite:'add'});
  if(!ensure())return;const r=seg.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;setTimeout(()=>{flash(x,y,12,'#ffd86a',{life:.2});for(let n=0;n<3;n++)spark(x,y,'#ffe08a',{speed:R(40,100),gravity:120,life:R(.2,.32),width:1.2})},i*70)}
 function apBonus(list){if(!list.length)return;list.forEach((seg,i)=>seg.animate?.([{transform:'scale(.4) rotate(-30deg)',filter:'brightness(3) drop-shadow(0 0 10px #fff2a8)'},{transform:'scale(1.9) rotate(8deg)',filter:'brightness(2.6) drop-shadow(0 0 12px #ffd86a)',offset:.3},{transform:'scale(.92)',filter:'brightness(1.4)',offset:.6},{transform:'scale(1)',filter:'brightness(1)'}],{duration:760,delay:i*120,easing:'cubic-bezier(.2,1.4,.4,1)',composite:'add'}));
  if(!ensure())return;const rs=list.map(s=>s.getBoundingClientRect()),l=Math.min(...rs.map(r=>r.left)),rr=Math.max(...rs.map(r=>r.right)),top=Math.min(...rs.map(r=>r.top)),bot=Math.max(...rs.map(r=>r.bottom)),cxm=(l+rr)/2,cym=(top+bot)/2;
  flash(cxm,cym,Math.max(46,(rr-l)*.9),'#ffd86a',{life:.32});ring(cxm,cym,Math.max(54,(rr-l)*1.1),'#ffe08a',{width:4,life:.5});ring(cxm,cym,Math.max(34,(rr-l)*.7),'#ffffff',{width:2,life:.42,delay:.08});
  rs.forEach((r,i)=>{const x=r.left+r.width/2,y=r.top+r.height/2,d=i*.12;flash(x,y,28,'#fff2a8',{life:.28,delay:d});for(let n=0;n<12;n++)spark(x,y,n%3?'#ffd86a':'#ffffff',{speed:R(140,320),gravity:200,life:R(.32,.55),width:2,delay:d});for(let n=0;n<4;n++)mote(x+R(-10,10),y,'#ffe08a',{delay:d+R(0,.15)})});
  number(cxm,top-6,'ap',list.length,{heavy:list.length>1})}
 function drawBatch(cards){
  if(!cards.length||reduced())return;
  const mobile=fxWidth<=720;
  cards.forEach((card,i)=>{
   const frames=[{transform:'translateY(-18px) scale(.94)'},{transform:'translateY(-4px) scale(1.01)',offset:.7},{transform:'translateY(0) scale(1)'}];
   if(!mobile)frames.forEach((f,j)=>{f.filter='brightness('+[1.4,1.15,1][j]+')'});
   card.animate?.(frames,{duration:240,delay:Math.min(i,9)*28,easing:'cubic-bezier(.2,.9,.3,1)',fill:'backwards',composite:'add'});
  });
  // Read positions together before writing the effects layer. Never flash a discarded card.
  setTimeout(()=>{
   if(reduced())return;
   const rects=cards.filter(c=>c.isConnected&&!c.matches('.picked,.fan-focused')).map(c=>c.getBoundingClientRect());
   if(!rects.length||!ensure())return;
   rects.forEach((r,i)=>flash(r.left+r.width/2,r.top+r.height*.4,Math.max(40,r.width*.6),'#ffffff',{life:.22,delay:Math.min(i,9)*.028}));
  },180);
 }
 new MutationObserver(()=>{if(watch.busy)return;watch.busy=true;setTimeout(scanBoard,30)}).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['class','aria-label']});
 /* ── 傷害數字：本家風格粗斜體＋描邊，依傷害量放大 ── */
 const numColor={damage:'#ff4a3d',arts:'#4fb6ff',heal:'#6dff9c',shield:'#8fd4ff',absorbed:'#c9d6e4',buff:'#ffe07a',hurt:'#ff5a4a',ap:'#ffd86a'};
 function number(x,y,type,amount,o={}){const el=document.createElement('span');el.className='bfx-num';el.dataset.type=type;el.setAttribute('aria-hidden','true');
  const big=o.ratio>=.25||o.heavy;el.textContent=type==='buff'?'增益':type==='ap'?'行動點 +'+amount:(type==='heal'||type==='shield'?'+':'')+amount;if(type==='absorbed')el.textContent='護盾 −'+amount;
  el.style.cssText=`left:${x}px;top:${y}px;color:${numColor[type]||'#fff'};font-size:${big?34:type==='buff'?18:25}px`;document.body.append(el);
  const dx=o.dx||0;if(reduced()||!el.animate){setTimeout(()=>el.remove(),700);return el}
  el.animate([{transform:`translate(calc(-50% + ${dx}px),6px) scale(${big?2.1:1.6})`,opacity:0},{transform:`translate(calc(-50% + ${dx}px),-6px) scale(.92)`,opacity:1,offset:.14},{transform:`translate(calc(-50% + ${dx}px),-10px) scale(1)`,opacity:1,offset:.26},{transform:`translate(calc(-50% + ${dx*1.6}px),-22px) scale(1)`,opacity:1,offset:.7},{transform:`translate(calc(-50% + ${dx*2}px),-40px) scale(.9)`,opacity:0}],{duration:1150,delay:o.delay||0,easing:'cubic-bezier(.2,.8,.3,1)',fill:'both'}).onfinish=()=>el.remove();
  return el}
 /* ── 敵人回合：依序播放每名敵人的攻擊 ── */
 const rowOf=uid=>[...document.querySelectorAll('.v113-battle-board .v113-actor-row')].find(n=>n.dataset.operatorUid===uid);
 const cardOf=id=>[...document.querySelectorAll('.v113-battle-board .enemy-card[data-enemy-id]')].find(n=>n.dataset.enemyId===String(id));
 function enemyPhase(events,enemies,team){
  if(!events?.length||reduced())return;const groups=new Map();
  for(const e of events){if(e.type!=='enemyDamage')continue;const k=e.actionId||e.source;if(!groups.has(k))groups.set(k,{source:e.source,list:[]});groups.get(k).list.push(e)}
  const maxHp=new Map((team||[]).map(a=>[a.uid,a.max||1]));let at=120;const step=groups.size>5?260:420;
  for(const g of groups.values()){const enemy=enemies.find(x=>x.uid===g.source),start=at,bossy=!!enemy?.boss,special=bossy&&!!enemy.special;at+=special?1700:bossy?760:step;
   setTimeout(()=>{const card=enemy&&cardOf(enemy.id);let lead=140;const theme=bossy?bossTheme(enemy):null;
    const fig=card?.querySelector('[data-spine]'),spine=fig&&window.FrontierEnemySpine?.attack?.(fig.dataset.spine,enemy.id,special?(enemy.phase2?'special2':'special'):'attack');
    if(spine)lead=Math.max(120,Math.min(special?1300:bossy?520:380,spine));else if(special)lead=650;
    if(special){const rows=g.list.map(e=>rowOf(e.target)).filter(Boolean);bossTelegraph(card,rows,theme,lead)}
    else if(bossy&&card)glowPulse(card,theme.c);
    if(card?.animate&&!special)card.animate([{transform:'none'},{transform:'translateY(-6px) scale(1.04)',offset:.35},{transform:'translateY(14px) scale(1.06)',offset:.6},{transform:'none'}],{duration:lead+220,easing:'ease-out'});
    setTimeout(()=>{if(!ensure())return;let total=0;const st=bossy?{...enemyStyle(enemy),...theme.style}:enemyStyle(enemy),cr=card?.getBoundingClientRect(),from=cr?{x:cr.left+cr.width/2,y:cr.top+cr.height*.55}:{x:innerWidth/2,y:innerHeight*.2};
     const regFx=bossy&&regionalFx[enemy?.species];
     if(regFx){try{regFx(card,g.list.map(e=>rowOf(e.target)).filter(Boolean).map(n=>n.getBoundingClientRect()),special)}catch(e){console.warn('regional fx',e)}if(special){hitstop(80);vignette(theme.c,{alpha:.3})}}
     else if(special)bossImpact(theme,card,g.list.map(e=>rowOf(e.target)).filter(Boolean),enemy);
     const obs=!!regFx||(special&&!!observed[enemy?.species]&&!keepHit.has(enemy?.species)),travel=obs?0:(st.travel||0);
     g.list.forEach((e,i)=>{const node=rowOf(e.target);if(!node)return;const r=node.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height*.5;
      if(travel)launch(st,from,x+R(-10,10),y,i*.05);
      setTimeout(()=>{const dmg=(e.hpLoss||0),abs=(e.absorbed||0);const heavy=dmg>=(maxHp.get(e.target)||1)*.25||!!enemy?.boss;
       if(!obs)enemyHit(st,x,y,r,heavy,i*.04);
       if(abs>0)absorb(r);
       jolt(node,heavy?1.6:1,-1);
       if(dmg>0)hpPulse(node,'damage',dmg,maxHp.get(e.target));else if(abs>0)hpPulse(node,'shield',abs,maxHp.get(e.target));
       if(dmg>0)number(x+R(-20,20),r.top+r.height*.3,st.arts?'arts':'hurt',dmg,{heavy,delay:40});
       else if(abs>0)number(x,r.top+r.height*.3,'absorbed',abs,{delay:40});
      },travel*1000+i*50);
      total+=(e.hpLoss||0);
     });
     setTimeout(()=>{if(total>0){shake(Math.min(1.6,(st.shake||.6)+g.list.length*.25));if(enemy?.boss||g.list.some(e=>(e.hpLoss||0)>=(maxHp.get(e.target)||1)*.25)){hitstop(60);vignette(st.arts?'#7a20c0':'#d0201a')}}},travel*1000);
    },lead)},start)}
 }
 /* ── 敵人攻擊型態（參照本家：依敵人名稱／武器判斷，其次看資料的 archetype、遠程與法術傷害）── */
 const enemyKinds=[
  [/海嗣|海怪|深海|蠕|觸手|触手|浮游|寄生/,'tentacle'],[/源石蟲|源石虫|酸液|蟲|虫/,'acid'],[/獵狗|猎狗|犬|狼|豺|獸|兽|鼠|鳥|鸟|蛇|貓|猫|熊|蜥/,'bite'],
  [/深溟|裂礁/,'tentacle'],
  [/無人機|无人机|飛行|飞行|浮游炮|機器|机器|機械|机械|裝置|装置|炮台|砲台|塔/,'laser'],[/炮|砲|榴彈|榴弹|迫擊|迫击|投擲|投掷|擲|爆破|爆彈|爆弹|火箭|導彈|导弹|戰車|战车/,'artillery'],
  [/槍|枪|銃|铳|狙擊手|狙击手|射擊|射击|步兵/,'bullet'],[/弩|弓|射手|獵人|猎人|狙擊|狙击|投矛|標槍|标枪|投槍/,'bolt'],
  [/冰|寒|霜|雪|凍|冻/,'ice'],[/火|焰|燃|熔|炎|燒|烧|灼/,'flame'],[/結晶|结晶|晶|坍縮|坍缩|源石巨像|源石/,'crystal'],
  [/術師|术师|術士|术士|法師|法师|巫|祭司|咒|詠唱|咏唱|薩滿|萨满|魔|積怨|积怨/,'arts'],
  [/重裝|重装|盾|防禦者|防御者|衛士|卫士|堡壘|堡垒|裝甲|装甲/,'bash'],[/錘|鎚|锤|破城|拳|巨像|大鮑勃|毆|粉碎|攻堅|攻坚|蹬踏/,'smash'],[/大劍|大剑|劍|剑|刀|武士|騎士|骑士|斬|斩|斧|鐮|镰|角頭|角头|左手/,'heavy']
 ];
 const enemyLook={
  slash:{c:'#ff5a3c'},heavy:{c:'#ff3a2a',c2:'#ffd0b0'},bite:{c:'#ff4a4a'},bash:{c:'#d8c8a8',shake:.9},smash:{c:'#ffb070',shake:1.2},
  bolt:{c:'#ffc46a',travel:.16},bullet:{c:'#ffe08a',travel:.07},arts:{c:'#b44cff',c2:'#ff5ad0',travel:.22,arts:true},acid:{c:'#9cff4a',travel:.2},
  artillery:{c:'#ff8a3a',travel:.32,shake:1.3},laser:{c:'#ff3050',travel:.05},tentacle:{c:'#38d8c8',c2:'#0b4a5a'},crystal:{c:'#ffb02e',c2:'#fff0c0'},
  ice:{c:'#a8e8ff',travel:.2,arts:true},flame:{c:'#ff6a1c',travel:.18,arts:true}
 };
 function enemyStyle(enemy){
  const u=window.FrontierEnemyData?.units?.[enemy?.species]||{},name=(enemy?.name||'')+(u.name||'');
  /* 改名的敵人（如地區第四首領）先用原作名稱（wiki，簡體）判斷，再看遊戲內名稱 */
  const wiki=u.wiki&&u.wiki!==u.name?u.wiki:'';
  let kind=enemyKinds.find(([re])=>re.test(wiki||name))?.[1];
  if(!kind)kind=u.ranged||u.archetype==='ranged'?(enemy?.damageType==='arts'?'arts':'bolt'):u.archetype==='guard'?'bash':u.archetype==='bio'?'bite':u.archetype==='flying'?'laser':u.archetype==='caster'?'arts':'slash';
  if(kind==='bolt'&&enemy?.damageType==='arts')kind='arts';
  return {kind,...enemyLook[kind]}}
 /* 遠程：從敵人卡射向幹員 */
 function launch(st,from,x,y,dl){const c=st.c;
  if(st.kind==='bolt')streak(from.x,from.y,x,y,c,{delay:dl,width:3,life:st.travel});
  else if(st.kind==='bullet'){for(let i=0;i<3;i++)streak(from.x,from.y,x+R(-8,8),y+R(-6,6),c,{delay:dl+i*.03,width:2,life:st.travel})}
  else if(st.kind==='arts')orb(from.x,from.y,x,y,c,{delay:dl,size:9,life:st.travel});
  else if(st.kind==='acid')orb(from.x,from.y,x,y,c,{delay:dl,size:7,life:st.travel});
  else if(st.kind==='ice'||st.kind==='flame')orb(from.x,from.y,x,y,c,{delay:dl,size:8,life:st.travel});
  else if(st.kind==='artillery'){add({life:st.travel,delay:dl,draw(p,k){const px=from.x+(x-from.x)*k,py=from.y+(y-from.y)*k-Math.sin(k*Math.PI)*120;cx.fillStyle=rgba('#fff',1);cx.beginPath();cx.arc(px,py,5,0,Math.PI*2);cx.fill();cx.fillStyle=rgba(c,.5);cx.beginPath();cx.arc(px,py,10,0,Math.PI*2);cx.fill()}})}
  else if(st.kind==='laser')beam2(from,x,y,c,dl)}
 function beam2(from,x,y,c,dl){add({life:.28,delay:dl,draw(p,k){const w=8*(k<.2?k/.2:1-(k-.2)/.8);for(const [col,ww,a] of [[c,w*2.4,.35],[c,w,.9],['#fff',w*.35,1]]){cx.strokeStyle=rgba(col,a);cx.lineWidth=Math.max(.5,ww);cx.lineCap='round';cx.beginPath();cx.moveTo(from.x,from.y);cx.lineTo(x,y);cx.stroke()}}})}
 /* 命中：各型態的打擊畫面 */
 function enemyHit(st,x,y,r,heavy,dl){const c=st.c,c2=st.c2||'#fff',L=Math.min(160,r.width*.55),n=heavy?16:9;
  switch(st.kind){
   case 'heavy':slash(x,y,L*1.2,Math.PI*.82,c,{delay:dl,width:heavy?22:17});slash(x,y,L*.8,Math.PI*.82,c2,{delay:dl+.02,width:5});break;
   case 'bite':claw(x-12,y,L*.7,c,{delay:dl,width:7});claw(x+12,y+6,L*.7,c,{delay:dl+.06,width:7});break;
   case 'bash':ring(x,y,L*.55,c,{delay:dl,width:10,life:.3});break;
   case 'smash':ring(x,y,L*.8,c,{delay:dl,width:12,life:.4,flat:true});motif('rock',x,y+10,'#b08a5a',n,dl);break;
   case 'tentacle':for(let i=0;i<3;i++)slash(x+(i-1)*18,y,L*.9,Math.PI*(.6+i*.12),c,{delay:dl+i*.05,width:9,curve:.4});motif('bubble',x,y,c,n,dl);break;
   case 'crystal':for(let i=0;i<n;i++)shard(x,y,i%2?c:c2,{delay:dl});break;
   case 'acid':motif('poison',x,y,c,n,dl);break;
   case 'ice':for(let i=0;i<n;i++)shard(x,y,i%2?c:'#fff',{delay:dl});ring(x,y,L*.5,c,{delay:dl,width:4});break;
   case 'flame':motif('ember',x,y,c,n+4,dl);break;
   case 'arts':ring(x,y,L*.6,c,{delay:dl,width:5});for(let i=0;i<n;i++)shard(x,y,i%2?c:c2,{delay:dl});break;
   case 'artillery':ring(x,y,L*.9,c,{delay:dl,width:9,life:.45});for(let i=0;i<8;i++)smoke(x,y,'#3a2a24',{delay:dl+.03});break;
   case 'laser':ring(x,y,L*.35,c,{delay:dl,width:3,life:.2});break;
   case 'bolt':case 'bullet':break;
   default:slash(x,y,L,R(-.5,.5)+Math.PI*.85,c,{delay:dl,width:heavy?17:12});if(heavy)slash(x,y,L,Math.PI*.85+1.4,c,{delay:dl+.06,width:12})}
  flash(x,y,heavy?110:85,c,{delay:dl});
  for(let i=0;i<n;i++)spark(x,y,c,{delay:dl,speed:R(200,560),angle:st.travel?R(-1.2,1.2)+(Math.PI/2):undefined})}
 /* ── 首領：主題取自遊戲內該首領的機制資料（FrontierEnemyTactics.bosses：異常狀態、傷害類型、波及、護盾、回復、星環…）── */
 const statusLook={cold:{c:'#8fdcff',c2:'#ffffff',kind:'ice'},burn:{c:'#ff6a1c',c2:'#ffd27a',kind:'flame'},bleed:{c:'#e0103a',c2:'#ff8a9a',kind:'heavy'},
  neural:{c:'#6a5cff',c2:'#3fe0d0',kind:'tentacle'},corrosion:{c:'#9cff4a',c2:'#e8ffb0',kind:'acid'}};
 function bossTheme(enemy){const T=window.FrontierEnemyTactics?.bosses?.[enemy.species],p=T?.[1]||{},name=T?.[0]||'';
  const s=statusLook[p.status]||(p.damage==='true'?{c:'#ffffff',c2:'#202020',kind:'arts'}:p.damage==='arts'?{c:'#b44cff',c2:'#ff5ad0',kind:'arts'}:{c:'#ff4a2a',c2:'#ffd0b0',kind:'heavy'});
  const base=enemyStyle(enemy);
  return {c:s.c,c2:s.c2,p,name,style:{kind:base.travel&&!statusLook[p.status]?base.kind:s.kind,c:s.c,c2:s.c2,arts:p.damage!=='physical'&&!!p.damage,travel:base.travel&&!statusLook[p.status]?base.travel:(s.kind==='heavy'||s.kind==='tentacle'?0:.24),shake:1.2}}}
 /* 技能預警：目標列出現紅色危險框（本家技能範圍警示），首領身上聚能 */
 function bossTelegraph(card,rows,th,lead){if(!ensure())return;const dur=lead/1000;
  for(const n of rows){const r=n.getBoundingClientRect();add({life:dur,draw(p,k){const a=.35+.35*Math.sin(k*Math.PI*6);cx.strokeStyle=rgba('#ff2a2a',a+.2);cx.lineWidth=2.5;cx.setLineDash([10,6]);cx.lineDashOffset=-k*60;cx.strokeRect(r.left+2,r.top+2,r.width-4,r.height-4);cx.setLineDash([]);cx.fillStyle=rgba('#ff2a2a',a*.18);cx.fillRect(r.left,r.top,r.width,r.height)}})}
  if(card){const r=card.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
   add({life:dur,draw(p,k){const rr=Math.max(r.width,r.height)*.75*(1-k*.6),g=cx.createRadialGradient(x,y,0,x,y,rr);g.addColorStop(0,rgba(th.c,.05+k*.5));g.addColorStop(1,rgba(th.c,0));cx.fillStyle=g;cx.beginPath();cx.arc(x,y,rr,0,Math.PI*2);cx.fill()}});
   for(let i=0;i<22;i++){const a=R(0,Math.PI*2),d=R(90,160);add({life:R(.35,.6),delay:R(0,Math.max(0,dur-.5)),draw(p,k){const e=k*k,px=x+Math.cos(a)*d*(1-e),py=y+Math.sin(a)*d*(1-e);cx.fillStyle=rgba(i%2?th.c:th.c2,1-e*.3);cx.beginPath();cx.arc(px,py,2.2,0,Math.PI*2);cx.fill()}})}
   card.animate?.([{filter:'none'},{filter:`drop-shadow(0 0 10px ${th.c}) brightness(1.3)`,offset:.7},{filter:`drop-shadow(0 0 18px ${th.c}) brightness(1.6)`,offset:.95},{filter:'none'}],{duration:lead+200})}}
 /* 技能命中：依機制資料疊加 */
 /* ── 依實機影片逐格對照過的首領（來源與時間點記在 BOSS-VFX-REFERENCES.md）── */
 const observed={
  /* 霜星 4-10（YouTube Aj5GPHU1e6s 3:50–3:54）：以霜星為中心的細白圓形範圍線；身前幹員被半透明淡藍橢圓冰殼包覆（凍結），殼緣較亮、內有白色反光，持續約 1–2 秒 */
  enemy_1505_frstar(card,rects){const W=innerWidth,H=innerHeight;
   if(card){const r=card.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height*.6;add({life:.9,draw(p,k){const rr=Math.max(W,H)*.45*Math.min(1,k*3);cx.strokeStyle=rgba('#ffffff',(1-k)*.85);cx.lineWidth=1.6;cx.beginPath();cx.ellipse(x,y,rr,rr*.62,0,0,Math.PI*2);cx.stroke()}})}
   for(const r of rects){const x=r.left+r.width/2,y=r.top+r.height/2,rw=Math.min(r.width*.38,90),rh=Math.max(r.height*.9,40);
    add({life:1.6,blend:'source-over',draw(p,k){const a=k<.08?k/.08:k>.8?(1-k)/.2:1;const g=cx.createRadialGradient(x-rw*.25,y-rh*.3,2,x,y,rw);g.addColorStop(0,rgba('#e8f8ff',.55*a));g.addColorStop(.6,rgba('#7fc8ee',.35*a));g.addColorStop(1,rgba('#4aa6dc',.5*a));cx.fillStyle=g;cx.beginPath();cx.ellipse(x,y,rw,rh,0,0,Math.PI*2);cx.fill();
     cx.strokeStyle=rgba('#d6f2ff',.9*a);cx.lineWidth=2;cx.stroke();cx.strokeStyle=rgba('#ffffff',.8*a);cx.lineWidth=2.5;cx.beginPath();cx.ellipse(x-rw*.2,y-rh*.25,rw*.45,rh*.3,-.5,Math.PI*1.1,Math.PI*1.6);cx.stroke()}})}
   return true},
  /* 霜星冬痕 6-16（YouTube AUm5q26WOZk 1:51–1:54）：霜星被多面淡藍冰晶整塊封住；全場每名幹員頭上出現藍色雪花標記（寒冷），整個畫面飄雪並有淡白霧 */
  enemy_1510_frstar2(card,rects){const W=innerWidth,H=innerHeight;
   if(card){const r=card.getBoundingClientRect();crystal(r.left+r.width/2,r.top+r.height*.55,Math.min(r.width*.42,90),Math.min(r.height*.6,110),1.8)}
   const all=[...document.querySelectorAll('.v113-battle-board .v113-actor-row')].map(n=>n.getBoundingClientRect());
   for(const r of (all.length?all:rects))snowMark(r.left+Math.min(40,r.width*.15),r.top-6,1.8);
   /* 飄雪與白霧可能是 6-16 場地天氣，複查後不套用 */
   return true},
  /* 浮士德 5-10（YouTube PpFxkest2Ro 3:30）：從浮士德位置射出一道細長洋紅紫色弩箭，白色箭頭、紫色拖尾，水平貫穿飛向幹員 */
  enemy_1508_faust(card,rects){const r0=card?.getBoundingClientRect(),fx=r0?r0.left+r0.width/2:innerWidth*.8,fy=r0?r0.top+r0.height*.45:innerHeight*.25;
   rects.forEach((r,i)=>{const x=r.left+r.width/2,y=r.top+r.height/2;bolt(fx,fy,x,y,'#c45cff',i*.05);flash(x,y,50,'#c45cff',{delay:.14+i*.05,life:.2});for(let n=0;n<8;n++)spark(x,y,'#e0a0ff',{delay:.14+i*.05,speed:R(150,380)})});
   return true},
  /* 弒君者（YouTube T2bCjmD0khk 0:38–0:41）：頭上小紅色標記；貼近幹員時目標上方出現數道短促紅色直向斬痕，無大型閃光 */
  enemy_1502_crowns(card,rects){if(card){const r=card.getBoundingClientRect();add({life:1.2,blend:'source-over',draw(p,k){const a=k>.8?(1-k)/.2:1,x=r.left+r.width/2,y=r.top+8;cx.fillStyle=rgba('#e0202a',a);cx.beginPath();cx.moveTo(x,y+8);cx.lineTo(x-6,y);cx.lineTo(x-3,y-4);cx.lineTo(x,y);cx.lineTo(x+3,y-4);cx.lineTo(x+6,y);cx.closePath();cx.fill()}})}
   rects.forEach((r,i)=>{const x=r.left+r.width/2,y=r.top+r.height/2;for(let s=0;s<4;s++){const sx=x+(s-1.5)*9+R(-3,3);add({life:.28,delay:i*.05+s*.045,draw(p,k){const L=26*(k<.3?k/.3:1);cx.strokeStyle=rgba('#ff3a3a',1-k);cx.lineWidth=2.4;cx.lineCap='round';cx.beginPath();cx.moveTo(sx+3,y-L*.6);cx.lineTo(sx-3,y+L*.4);cx.stroke()}})}});
   return true},
  /* 鼠王 CB-10（YouTube _HbPsOo858E 1:52–1:57）：被選中的幹員各被半透明琥珀色沙暴圓罩包住，罩內有旋轉的弧形沙紋，同時落在多名幹員身上，約 1–2 秒 */
  /* 克麗斯騰 CW-10（YouTube NjZ1UECFpHA 3:18–3:23）：身旁漂浮 2–4 顆深灰金屬球（星環）；攻擊時由她向目標展開半透明橙金色光錐，內有斜向白金光紋，身周有橙色弧形波紋 */
  enemy_1543_cstlrs(card,rects){const r0=card?.getBoundingClientRect(),bx=r0?r0.left+r0.width/2:innerWidth/2,by=r0?r0.top+r0.height*.5:innerHeight*.25;
   /* 深灰金屬球從關卡一開始就在場上，應為場地物件，複查後不套用 */
   rects.forEach((r,i)=>lightCone(bx,by,r.left+r.width/2,r.top+r.height/2,Math.max(40,r.width*.35),i*.06));return true},
  /* 血騎士（YouTube NGikWMMjfiw 1:06–1:12）：全身被濃厚深紅血霧包覆，霧中向外飛出紅色菱形刃片；目標腳下竄出紅色結晶刃刺 */
  enemy_1524_bldkgt(card,rects){if(card){const r=card.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height*.5;
    for(let i=0;i<10;i++)smoke(x+R(-r.width*.25,r.width*.25),y+R(-20,20),'#8a0a18',{delay:R(0,.2)});
    for(let i=0;i<10;i++){const a=R(0,Math.PI*2),s=R(160,320),rot=R(-8,8);add({life:R(.45,.7),delay:R(0,.15),blend:'source-over',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,r:a,draw(p,k,dt,fz){if(!fz){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.92;p.vy*=.92;p.r+=rot*dt}cx.translate(p.x,p.y);cx.rotate(p.r);cx.fillStyle=rgba('#e0102a',1-k);cx.beginPath();cx.moveTo(0,-9);cx.lineTo(4,0);cx.lineTo(0,9);cx.lineTo(-4,0);cx.closePath();cx.fill()}})}}
   rects.forEach((r,i)=>bloodSpike(r.left+r.width/2,r.top+r.height*.95,Math.max(40,r.height*1.3),.15+i*.06));return true},
  /* 特蕾西婭 14-21（YouTube fKH7iQIP9zY 2:01、6:25–6:35）：幹員身上泛起柔和粉白光暈；二階段全場地格邊框亮起金色；攻擊為一道細長深紅直線射向目標，末端粉白火花 */
  enemy_1554_lrtsia(card,rects){const W=innerWidth,H=innerHeight,r0=card?.getBoundingClientRect(),bx=r0?r0.left+r0.width/2:W/2,by=r0?r0.top+r0.height*.5:H*.25;
   add({life:1.4,blend:'source-over',draw(p,k){const a=(k<.15?k/.15:k>.7?(1-k)/.3:1)*.5,s=Math.max(56,Math.min(W,H)/7);cx.strokeStyle=rgba('#ffd27a',a);cx.lineWidth=1.4;for(let x=(W%s)/2;x<=W;x+=s){cx.beginPath();cx.moveTo(x,0);cx.lineTo(x,H);cx.stroke()}for(let y=(H%s)/2;y<=H;y+=s){cx.beginPath();cx.moveTo(0,y);cx.lineTo(W,y);cx.stroke()}}});
   rects.forEach((r,i)=>{const x=r.left+r.width/2,y=r.top+r.height/2;add({life:.35,delay:.1+i*.05,draw(p,k){cx.strokeStyle=rgba('#c8102a',1-k);cx.lineWidth=2.2;cx.beginPath();cx.moveTo(bx,by);cx.lineTo(bx+(x-bx)*Math.min(1,k*4),by+(y-by)*Math.min(1,k*4));cx.stroke()}});
    flash(x,y,46,'#ffc8e0',{delay:.18+i*.05,life:.25});add({life:1.2,delay:.2,blend:'source-over',draw(p,k){const a=(k<.2?k/.2:1-(k-.2)/.8)*.45,g=cx.createRadialGradient(x,y,4,x,y,Math.max(40,r.width*.3));g.addColorStop(0,rgba('#fff0f6',a));g.addColorStop(1,rgba('#e8a8d8',0));cx.fillStyle=g;cx.beginPath();cx.arc(x,y,Math.max(40,r.width*.3),0,Math.PI*2);cx.fill()}})});return true},
  /* 蔓德拉 9-19（YouTube HjGqK1szPHE 0:57–1:02）：發出紫羅蘭色半透明法術球；命中處洋紅粉色火花爆散，地面浮現粉紅色圓環 */
  enemy_1523_mandra(card,rects){const r0=card?.getBoundingClientRect(),bx=r0?r0.left+r0.width/2:innerWidth/2,by=r0?r0.top+r0.height*.45:innerHeight*.25;
   rects.forEach((r,i)=>{const x=r.left+r.width/2,y=r.top+r.height/2,d=i*.06;orb(bx,by,x,y,'#9a5cff',{delay:d,size:11,life:.26});flash(x,y,60,'#ff4fb0',{delay:d+.26,life:.25});for(let n=0;n<14;n++)spark(x,y,n%2?'#ff6ac8':'#ffd0f0',{delay:d+.26,speed:R(160,420)});ring(x,y+r.height*.3,Math.max(36,r.width*.25),'#ff5a8a',{delay:d+.26,flat:true,width:3,life:.6})});return true},
  /* 曼弗雷德 10-17（YouTube lO1mzND5nag 3:42–3:48）：打擊範圍先以發光橙色矩形框標出；落下後整片範圍被灰色煙塵覆蓋，沒有大火球 */
  enemy_1528_manfri(card,rects){if(!rects.length)return true;const L=Math.min(...rects.map(r=>r.left))-8,T=Math.min(...rects.map(r=>r.top))-8,Rr=Math.max(...rects.map(r=>r.right))+8,B=Math.max(...rects.map(r=>r.bottom))+8;
   add({life:.7,blend:'source-over',draw(p,k){const a=k>.6?(1-k)/.4:1;cx.strokeStyle=rgba('#ffa040',a);cx.lineWidth=3;cx.shadowColor='#ff8a20';cx.shadowBlur=10;cx.strokeRect(L,T,Rr-L,B-T)}});
   for(let i=0;i<26;i++){const x=R(L,Rr),y=R(T,B);add({life:R(1,1.5),delay:.2+R(0,.15),blend:'source-over',draw(p,k){const rr=R(0,0)+14+k*34,a=(k<.15?k/.15:1-(k-.15)/.85)*.45;cx.fillStyle=rgba('#9a9a98',a);cx.beginPath();cx.arc(x,y-k*12,rr,0,Math.PI*2);cx.fill()}})}
   shake(1.4);return true},
  /* 最後的蒸汽騎士 11-20（YouTube 4YVN95Q4otU 1:58–2:01、3:01）：蓄力時身周細金色弧線；出招為大範圍半圓橫掃——半透明深青色圓罩，外緣奶白色月牙掃過，伴隨暗紅煙霧 */
  enemy_1533_stmkgt(card,rects){if(card){const r=card.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height*.55;add({life:.6,draw(p,k){cx.strokeStyle=rgba('#ffd27a',(1-k)*.9);cx.lineWidth=1.8;cx.beginPath();cx.arc(x,y,Math.max(40,r.width*.45),-Math.PI*.9+k*2,-Math.PI*.1+k*2);cx.stroke()}})}
   rects.forEach((r,i)=>{const x=r.left+r.width/2,y=r.top+r.height/2,R0=Math.max(60,Math.min(150,r.width*.6)),d=.08+i*.05;
    add({life:.55,delay:d,blend:'source-over',draw(p,k){const a=k<.15?k/.15:1-(k-.15)/.85;cx.fillStyle=rgba('#0c3a40',.45*a);cx.beginPath();cx.arc(x,y,R0,Math.PI,0);cx.closePath();cx.fill();const s=Math.PI+Math.min(1,k*1.8)*Math.PI;cx.strokeStyle=rgba('#fff3dc',.95*a);cx.lineWidth=8;cx.lineCap='round';cx.beginPath();cx.arc(x,y,R0*.92,Math.PI,s);cx.stroke()}});
    for(let n=0;n<6;n++)smoke(x+R(-30,30),y,'#5a0c12',{delay:d+.1})});shake(1.3);return true},
  /* 昆圖斯 SV-9（YouTube GK83z_j1N1o 0:36–0:44）：施放時本體由深紫觸手轉為整體泛深紅，身上浮現兩朵大型紅黑螺旋花紋。（目標命中畫面影片未看清，命中維持通用演出） */
  enemy_1521_dslily(card){if(!card)return true;const r=card.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height*.45,s=Math.min(r.width*.32,70);
   card.animate?.([{filter:'none'},{filter:'sepia(1) saturate(6) hue-rotate(-50deg) brightness(.8)',offset:.15},{filter:'sepia(1) saturate(6) hue-rotate(-50deg) brightness(.8)',offset:.8},{filter:'none'}],{duration:1600});
   for(const dx of [-.5,.5])add({life:1.6,blend:'source-over',draw(p,k){const a=k<.12?k/.12:k>.8?(1-k)/.2:1,cx0=x+dx*s*1.4;cx.save();cx.translate(cx0,y);cx.rotate(k*1.5*(dx<0?-1:1));for(let i=0;i<5;i++){cx.rotate(Math.PI*2/5);cx.fillStyle=rgba(i%2?'#c8102a':'#5a0410',.75*a);cx.beginPath();cx.moveTo(0,0);cx.bezierCurveTo(s*.6,-s*.2,s*.9,s*.3,s*.2,s*.9);cx.bezierCurveTo(s*.3,s*.4,s*.1,s*.2,0,0);cx.fill()}cx.restore()}});
   return true},
  /* 凋零騎士（YouTube QqaVStK4XvI 0:14 資訊欄確認身分、0:20–0:24）：狂怒後身周深紅火焰光環；揮出一道寬大的紅色弧形斬擊 */
  enemy_1513_dekght_2(card,rects){if(card){const r=card.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height*.6;for(let i=0;i<14;i++)spark(x+R(-r.width*.3,r.width*.3),y,i%2?'#ff2a2a':'#a00818',{angle:-Math.PI/2+R(-.3,.3),speed:R(60,180),gravity:-120,life:R(.5,.9),width:R(2.5,4),len:.02,delay:R(0,.3)});flash(x,y,Math.max(60,r.width*.45),'#c8102a',{life:.6})}
   rects.forEach((r,i)=>slash(r.left+r.width/2,r.top+r.height/2,Math.min(220,r.width*.85),Math.PI*.85,'#e0102a',{delay:.12+i*.05,width:20,curve:.32,life:.32}));return true},
  /* 傑斯頓（YouTube tzqE9NDsvFg 1:38–1:43，旁白確認為第 4 擊特殊攻擊、對阻擋者造成兩次物理傷害）：目標身周一道紅色月牙揮弧，接著兩次白色星芒衝擊並冒白煙 */
  enemy_1516_jakill(card,rects){rects.forEach((r,i)=>{const x=r.left+r.width/2,y=r.top+r.height/2,L=Math.min(170,r.width*.7);slash(x,y+6,L,Math.PI*.95,'#ff2a2a',{delay:i*.05,width:14,curve:.35,life:.3});
    for(const h of [0,1]){const d=.22+h*.18+i*.05;flash(x+R(-10,10),y,70,'#ffffff',{delay:d,life:.22});for(let n=0;n<10;n++)spark(x,y,'#ffffff',{delay:d,speed:R(220,520),gravity:0,width:2.4});for(let n=0;n<4;n++)smoke(x,y,'#e8e8e8',{delay:d+.03})}});return true},
  /* 歲・爪（IS6 結局二，YouTube nVu-kIDwh-4 1:58–2:02）：巨爪身後向上竄出橙金色火焰狀羽流，附著在本體 */
  /* 杜卡雷「君主之紅」（原作 enemy_1547_blord；bilibili BV1Gm4y1g7ki 2:30，1v1 僅有他一名敵人）：多處地格竄出暗紅結晶尖刺叢並濺血 */
  frontier75_kazdel_fourth(card,rects){rects.forEach((r,i)=>{const x=r.left+r.width/2,y=r.top+r.height*.95;for(const dx of [-16,0,16])bloodSpike(x+dx,y,Math.max(34,r.height*(dx?0.9:1.25)),.1+i*.06+Math.abs(dx)*.002);motif('blood',x,r.top+r.height/2,'#8a0a18',8,.15+i*.06)});return true},
  /* 潮汐合唱體（原作深溟裂礁者 enemy_1235_dsbskr；bilibili BV1Lm421n73U 0:32，1v1）：命中時目標被深藍近黑的墨狀煙霧整團吞沒 */
  frontier75_iberia_fourth(card,rects){rects.forEach((r,i)=>{const x=r.left+r.width/2,y=r.top+r.height/2;for(let n=0;n<14;n++)add({life:R(.7,1.1),delay:.05+i*.05+R(0,.08),blend:'source-over',x:x+R(-r.width*.18,r.width*.18),y:y+R(-14,14),draw(p,k){const a=(k<.15?k/.15:1-(k-.15)/.85)*.75,rr=16+k*34;cx.fillStyle=rgba(n%3?'#0a1226':'#16243f',a);cx.beginPath();cx.arc(p.x,p.y-k*10,rr,0,Math.PI*2);cx.fill()}})});return true},
  /* 試作型統合中樞（原作 R-11 突擊動力裝甲 enemy_1256_lyacpa；bilibili BV1qx4y197KR 0:30–0:33 vs 2:00）：發動時整台機甲通紅發光並迸出紅色火花，之後回復原色。（命中未看清，命中維持通用演出） */
  frontier75_columbia_fourth(card){if(!card)return true;card.animate?.([{filter:'none'},{filter:'sepia(1) saturate(8) hue-rotate(-40deg) brightness(1.1) drop-shadow(0 0 8px #ff2020)',offset:.15},{filter:'sepia(1) saturate(8) hue-rotate(-40deg) brightness(1.1) drop-shadow(0 0 8px #ff2020)',offset:.85},{filter:'none'}],{duration:1500});
   const c=centerOf(card);for(let n=0;n<16;n++)spark(c.x+R(-c.r.width*.3,c.r.width*.3),c.y+R(-20,20),'#ff3a2a',{delay:R(0,.6),speed:R(80,220),life:R(.3,.5)});return true},
  /* 火山共鳴體（原作城市「風行者」enemy_1348_rllamb；YouTube 4V7hSeXMm8U 1080p 0:42–0:56，PRTS：首次攻擊後爆炸、生成洋紅蒸汽）：
     爆炸時噴出白粉色火花，之後地塊留下一團團洋紅粉色蒸汽雲 */
  frontier75_siesta_fourth(card,rects){rects.forEach((r,i)=>{const x=r.left+r.width/2,y=r.top+r.height/2,d=i*.05;flash(x,y,64,'#ffd0f0',{delay:d,life:.22});for(let n=0;n<16;n++)spark(x,y,n%2?'#ffffff':'#ff7ad0',{delay:d,speed:R(160,420)});
    for(let n=0;n<10;n++){const px=x+R(-r.width*.3,r.width*.3),py=y+R(-12,14);add({life:R(1.4,2),delay:d+.08+R(0,.2),blend:'source-over',draw(p,k){const a=(k<.15?k/.15:1-(k-.15)/.85)*.5,rr=14+k*26;const g=cx.createRadialGradient(px,py-k*8,1,px,py-k*8,rr);g.addColorStop(0,rgba('#ffc0ec',a));g.addColorStop(1,rgba('#e040b0',0));cx.fillStyle=g;cx.beginPath();cx.arc(px,py-k*8,rr,0,Math.PI*2);cx.fill()}})}});return true},
  enemy_1583_suizzh(card){return suiPlume(card)},
  enemy_1584_suiyzh(card){return suiPlume(card)},
  /* 歲・尾 辭歲行最終關（YouTube -6q0t6XQ97k 1:13:05→1:13:15，1080p）：尾巴由平躺抬成直立，金白色長槍狀尾尖向下刺入目標格；
     打擊範圍地塊整片泛暗紅、外圈亮起橘色發光框；PRTS：以 0.62 秒間隔連續戳擊 3 次 */
  enemy_1585_suiwei(card,rects){if(!rects.length)return true;const L=Math.min(...rects.map(r=>r.left))-10,T=Math.min(...rects.map(r=>r.top))-10,Rr=Math.max(...rects.map(r=>r.right))+10,B=Math.max(...rects.map(r=>r.bottom))+10;
   add({life:2.2,blend:'source-over',draw(p,k){const a=k<.1?k/.1:k>.85?(1-k)/.15:1;cx.fillStyle=rgba('#a0101a',.32*a);cx.fillRect(L,T,Rr-L,B-T);cx.strokeStyle=rgba('#ff8a2a',.9*a);cx.lineWidth=3;cx.shadowColor='#ff7a1a';cx.shadowBlur=12;cx.strokeRect(L,T,Rr-L,B-T)}});
   for(let h=0;h<3;h++)rects.forEach((r,i)=>{const x=r.left+r.width/2,y=r.top+r.height*.55,d=.35+h*.62+i*.03,len=Math.max(70,r.height*1.6);
    add({life:.42,delay:d,blend:'source-over',draw(p,k){const t=k<.3?k/.3:1,a=k>.6?(1-k)/.4:1,tipY=y-len*(1-t)*.6;const g=cx.createLinearGradient(x,tipY-len,x,tipY);g.addColorStop(0,rgba('#c8902a',0));g.addColorStop(.5,rgba('#e8c060',a));g.addColorStop(1,rgba('#fffbe8',a));cx.fillStyle=g;cx.beginPath();cx.moveTo(x-9,tipY-len);cx.lineTo(x+9,tipY-len);cx.lineTo(x+5,tipY-16);cx.lineTo(x,tipY);cx.lineTo(x-5,tipY-16);cx.closePath();cx.fill()}});
    flash(x,y,58,'#fff0c8',{delay:d+.12,life:.2});for(let n=0;n<8;n++)spark(x,y,n%2?'#ff9a3a':'#fff0c0',{delay:d+.12,speed:R(140,340)})});
   shake(1.2);return true},
  enemy_1509_mousek(card,rects){rects.forEach((r,i)=>sandDome(r.left+r.width/2,r.top+r.height/2,Math.min(r.width*.4,95),Math.max(r.height*.95,46),i*.06));return true}
 };
 /* 複查後撤回（無法確定是首領本身特效，可能是幹員攻擊、選取幹員的範圍顯示或場地效果），回到機制通用演出：
    鼠王沙罩（左側敵人也被覆蓋）、特蕾西婭金格線與粉光（場景／場地增益）、蔓德拉火花（打在她身上，應為我方攻擊）、
    曼弗雷德橙色矩形（選取幹員時的攻擊範圍顯示）、蒸汽騎士深青圓罩（出現在我方召喚物群中，來源不明） */
 /* 只對照到首領本體、沒看清命中畫面的首領：目標仍播通用命中 */
 const keepHit=new Set(['enemy_1521_dslily','enemy_1583_suizzh','enemy_1584_suiyzh','frontier75_columbia_fourth']);
 for(const k of ['enemy_1509_mousek','enemy_1554_lrtsia','enemy_1523_mandra','enemy_1528_manfri','enemy_1533_stmkgt'])delete observed[k];
 function metalOrb(cx0,cy0,rad,ph,life){add({life,blend:'source-over',draw(p,k){const a=k<.1?k/.1:k>.85?(1-k)/.15:1,t=ph+k*3,x=cx0+Math.cos(t)*rad,y=cy0+Math.sin(t)*rad*.35-8,s=9;const g=cx.createRadialGradient(x-s*.35,y-s*.35,1,x,y,s);g.addColorStop(0,rgba('#d9dde2',a));g.addColorStop(.5,rgba('#5a5f66',a));g.addColorStop(1,rgba('#1c1e22',a));cx.fillStyle=g;cx.beginPath();cx.arc(x,y,s,0,Math.PI*2);cx.fill()}})}
 function lightCone(x0,y0,x1,y1,w,dl){add({life:.55,delay:dl,draw(p,k){const a=k<.2?k/.2:1-(k-.2)/.8,ang=Math.atan2(y1-y0,x1-x0),L=Math.hypot(x1-x0,y1-y0)+w;cx.translate(x0,y0);cx.rotate(ang);const g=cx.createLinearGradient(0,0,L,0);g.addColorStop(0,rgba('#fff2c8',.55*a));g.addColorStop(1,rgba('#ff9a3a',.1*a));cx.fillStyle=g;cx.beginPath();cx.moveTo(0,-6);cx.lineTo(L,-w);cx.lineTo(L,w);cx.lineTo(0,6);cx.closePath();cx.fill();
  cx.strokeStyle=rgba('#fff6dc',.7*a);cx.lineWidth=1.5;for(let s=0;s<4;s++){const o=((k*2+s/4)%1)*L;cx.beginPath();cx.moveTo(o,-w*o/L*.8);cx.lineTo(o+18,w*o/L*.5);cx.stroke()}}})}
 function bloodSpike(x,y,h,dl){for(let s=0;s<3;s++){const ox=(s-1)*10,hh=h*(s===1?1:.65),lean=(s-1)*.18;add({life:.9,delay:dl+s*.03,blend:'source-over',draw(p,k){const g=k<.15?k/.15:1,a=k>.7?(1-k)/.3:1;cx.translate(x+ox,y);cx.rotate(lean);cx.fillStyle=rgba('#b80c22',a);cx.beginPath();cx.moveTo(-6,0);cx.lineTo(0,-hh*g);cx.lineTo(6,0);cx.closePath();cx.fill();cx.fillStyle=rgba('#ff5a6a',a*.8);cx.beginPath();cx.moveTo(-1,0);cx.lineTo(0,-hh*g);cx.lineTo(3,0);cx.closePath();cx.fill()}})}}
 /* ── 地區首領（本作自創，原作無對應，無影片可對照）：依各地區機制設計，標註為自創 ──
    參數：card 首領卡、rects 目標列、big＝特殊行動（機制爆發） */
 const centerOf=n=>{const r=n.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,r}};
 /* 地區第四首領是原作敵人改名（見 REGIONAL-EXPANSION75.md、data/regional-enemies.js 的 wiki／sourceId），
    先前依地區機制自行設計的特效屬推測，已移除；改依原作敵人名稱分類並播放原作官方 Spine。 */
 const regionalFx={};
 function suiPlume(card){if(!card)return true;const r=card.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height*.6;
  for(let i=0;i<9;i++){const ox=R(-r.width*.35,r.width*.35),h=R(.8,1.4)*r.height,sw=R(-1,1);add({life:R(1,1.5),delay:i*.06,blend:'source-over',draw(p,k){const a=(k<.2?k/.2:1-(k-.2)/.8)*.8,top=y-h*Math.min(1,k*1.6);const g=cx.createLinearGradient(0,y,0,top);g.addColorStop(0,rgba('#ff8a2a',a));g.addColorStop(.6,rgba('#ffc860',a*.8));g.addColorStop(1,rgba('#fff0c0',0));cx.fillStyle=g;cx.beginPath();cx.moveTo(x+ox-7,y);cx.quadraticCurveTo(x+ox+sw*30,y-(y-top)*.5,x+ox+sw*18,top);cx.quadraticCurveTo(x+ox+sw*30+6,y-(y-top)*.5,x+ox+7,y);cx.closePath();cx.fill()}})}
  return true}
 function sandDome(x,y,rw,rh,dl){add({life:1.6,delay:dl,blend:'source-over',draw(p,k){const a=k<.12?k/.12:k>.75?(1-k)/.25:1;const g=cx.createRadialGradient(x,y,rw*.2,x,y,rw*1.05);g.addColorStop(0,rgba('#e8c27a',.18*a));g.addColorStop(.75,rgba('#c8913e',.32*a));g.addColorStop(1,rgba('#a8702a',.05*a));cx.fillStyle=g;cx.beginPath();cx.ellipse(x,y,rw,rh,0,0,Math.PI*2);cx.fill();
  for(let s=0;s<6;s++){const a0=k*9+s*1.05,sy=y+(s-2.5)*rh*.28;cx.strokeStyle=rgba(s%2?'#f3d79a':'#b98543',.55*a);cx.lineWidth=2;cx.beginPath();cx.ellipse(x,sy,rw*.9*(1-Math.abs(s-2.5)*.12),rh*.16,0,a0,a0+2.2);cx.stroke()}}})}
 /* 細長箭矢：白色箭頭＋長拖尾 */
 function bolt(x0,y0,x1,y1,c,dl){add({life:.22,delay:dl,draw(p,k){const t=Math.min(1,k/.65),hx=x0+(x1-x0)*t,hy=y0+(y1-y0)*t,L=.35,tx=x0+(x1-x0)*Math.max(0,t-L),ty=y0+(y1-y0)*Math.max(0,t-L);const g=cx.createLinearGradient(tx,ty,hx,hy);g.addColorStop(0,rgba(c,0));g.addColorStop(.75,rgba(c,.95*(1-Math.max(0,k-.65)/.35)));g.addColorStop(1,'#fff');cx.strokeStyle=g;cx.lineCap='round';cx.lineWidth=7;cx.globalAlpha=.35;cx.beginPath();cx.moveTo(tx,ty);cx.lineTo(hx,hy);cx.stroke();cx.globalAlpha=1;cx.lineWidth=2.6;cx.beginPath();cx.moveTo(tx,ty);cx.lineTo(hx,hy);cx.stroke()}})}
 /* 多面冰晶（以頂點多邊形繪出切面，亮面／暗面交錯） */
 function crystal(x,y,rw,rh,life){const pts=[[0,-1],[.55,-.62],[.82,.05],[.5,.78],[0,1],[-.52,.74],[-.85,.02],[-.5,-.66]];
  add({life,blend:'source-over',draw(p,k){const a=k<.1?k/.1:k>.85?(1-k)/.15:1;const P=pts.map(([u,v])=>[x+u*rw,y+v*rh]);
   for(let i=0;i<P.length;i++){const q=P[(i+1)%P.length];cx.fillStyle=rgba(i%2?'#bfe8ff':'#6fb8e6',(i%2?.42:.32)*a);cx.beginPath();cx.moveTo(x,y);cx.lineTo(P[i][0],P[i][1]);cx.lineTo(q[0],q[1]);cx.closePath();cx.fill()}
   cx.strokeStyle=rgba('#eaf8ff',.9*a);cx.lineWidth=1.6;cx.beginPath();P.forEach(([px,py],i)=>cx[i?'lineTo':'moveTo'](px,py));cx.closePath();cx.stroke();
   cx.strokeStyle=rgba('#ffffff',.5*a);cx.lineWidth=1;for(const [px,py] of P){cx.beginPath();cx.moveTo(x,y);cx.lineTo(px,py);cx.stroke()}}})}
 /* 藍色雪花標記（六芒） */
 function snowMark(x,y,life){add({life,blend:'source-over',draw(p,k){const a=k<.1?k/.1:k>.8?(1-k)/.2:1,s=7;cx.save();cx.translate(x,y-Math.min(1,k*6)*4);cx.strokeStyle=rgba('#ffffff',a);cx.lineWidth=3.2;cx.lineCap='round';for(let i=0;i<3;i++){cx.rotate(Math.PI/3);cx.beginPath();cx.moveTo(-s,0);cx.lineTo(s,0);cx.stroke()}cx.strokeStyle=rgba('#4fb6ff',a);cx.lineWidth=1.6;for(let i=0;i<3;i++){cx.rotate(Math.PI/3);cx.beginPath();cx.moveTo(-s,0);cx.lineTo(s,0);cx.stroke()}cx.restore()}})}
 function snowfall(life){const W=innerWidth,H=innerHeight;for(let i=0;i<(mobile()?40:70);i++){const x0=R(0,W),sp=R(40,110),dr=R(-20,20),sz=R(1.2,2.8);add({life,delay:R(0,.4),blend:'source-over',draw(p,k){const y=-10+k*life*sp*1.6+R(0,0),x=x0+Math.sin(k*8+x0)*10+dr*k;cx.fillStyle=rgba('#ffffff',.85*(k>.85?(1-k)/.15:1));cx.beginPath();cx.arc(x,(y+x0)%H,sz,0,Math.PI*2);cx.fill()}})}}
 function bossImpact(th,card,rows,enemy){if(reduced()||!ensure())return;const p=th.p||{},c=th.c,c2=th.c2,W=innerWidth,H=innerHeight;
  const ob=observed[enemy?.species];if(ob){hitstop(70);shake(1);ob(card,rows.map(n=>n.getBoundingClientRect()));return}
  add({life:.3,blend:'source-over',draw(p2,k){cx.fillStyle=rgba(c,(1-k)*.16);cx.fillRect(0,0,W,H)}});vignette(c,{alpha:.4,life:.6});hitstop(90);shake(1.6);
  const rects=rows.map(n=>n.getBoundingClientRect());for(const r of rects)flash(r.left+r.width/2,r.top+r.height/2,Math.min(120,r.width*.45),c,{life:.25});
  if(p.status==='cold'){for(const r of rects){for(let i=0;i<14;i++)shard(r.left+R(0,r.width),r.top+r.height/2,i%2?c:'#fff');ring(r.left+r.width/2,r.top+r.height/2,r.width*.4,c,{width:5,life:.5})}
   add({life:.9,blend:'source-over',draw(p2,k){const g=cx.createLinearGradient(0,0,0,H*.2);g.addColorStop(0,rgba('#dff6ff',(1-k)*.45));g.addColorStop(1,rgba('#dff6ff',0));cx.fillStyle=g;cx.fillRect(0,0,W,H*.2);cx.save();cx.translate(0,H);cx.scale(1,-1);cx.fillRect(0,0,W,H*.2);cx.restore()}})}
  if(p.status==='burn'){for(const r of rects){const x=r.left+r.width/2;finisher('pillar',x,r.top+r.height/2,c,c2,Math.min(140,r.width*.6));motif('ember',x,r.top+r.height/2,c,16,.05)}}
  if(p.status==='bleed'){for(const r of rects){const x=r.left+r.width/2,y=r.top+r.height/2;slash(x,y,r.width*.7,Math.PI*.8,c,{width:20});slash(x,y,r.width*.6,Math.PI*.8+1.5,c,{delay:.06,width:16});motif('blood',x,y,c,10,.05)}}
  if(p.status==='neural'){add({life:.7,draw(p2,k){for(let b=0;b<3;b++){const rr=(k+b*.22)%1*Math.max(W,H)*.7;cx.strokeStyle=rgba(b%2?c:c2,(1-k)*.5);cx.lineWidth=6;cx.beginPath();cx.arc(W/2,H*.35,rr,0,Math.PI*2);cx.stroke()}}});for(const r of rects)motif('bubble',r.left+r.width/2,r.top+r.height/2,c2,12,.05)}
  if(p.status==='corrosion'){for(const r of rects)motif('poison',r.left+r.width/2,r.top+r.height/2,c,14,.03)}
  if(p.damage==='true'){add({life:.18,blend:'difference',draw(){cx.fillStyle='#ffffff';cx.fillRect(0,0,W,H)}})}
  if(p.rings&&card){const r=card.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;for(let i=0;i<3;i++)add({life:1,delay:i*.08,draw(p2,k){cx.strokeStyle=rgba(i%2?c2:c,(1-k)*.9);cx.lineWidth=2;cx.beginPath();cx.ellipse(x,y,r.width*(.5+i*.18),r.height*(.18+i*.05),k*2+i,0,Math.PI*2);cx.stroke();const a=k*9+i*2;cx.fillStyle=rgba('#fff',1-k);cx.beginPath();cx.arc(x+Math.cos(a)*r.width*(.5+i*.18),y+Math.sin(a)*r.height*(.18+i*.05),3,0,Math.PI*2);cx.fill()}})}
  if(card&&(p.shield||p.ward)){const r=card.getBoundingClientRect();hexShell(r,p.ward?'#d8c8ff':'#8fd4ff',{life:.9,delay:.2})}
  if(card&&p.recover){const r=card.getBoundingClientRect();heal(r,{tint:'#5ef09a',node:card})}
  if(card&&(p.rally||p.attack)){const r=card.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height*.85;ring(x,y,r.width*.5,'#ff3a2a',{flat:true,width:4,life:.7,delay:.15});for(let i=0;i<12;i++)spark(x+R(-r.width*.4,r.width*.4),y,'#ff5a3a',{angle:-Math.PI/2,speed:R(120,300),gravity:-100,delay:.15})}
  if(p.fear)vignette('#30005a',{alpha:.6,life:1});
  if(p.weaken)for(const r of rects)for(let i=0;i<8;i++)shard(r.left+r.width/2,r.top+r.height/2,'#c8c8c8',{delay:.08});
  if(p.tax&&card){const r=card.getBoundingClientRect();for(let i=0;i<10;i++)orb(R(W*.3,W*.7),H*.95,r.left+r.width/2,r.top+r.height/2,'#ffd84a',{delay:.1+i*.04,size:5,life:.35})}}
 /* 轉入第二形態：全畫面衝擊（配合官方 Revive／Die 轉場動作） */
 function bossPhase(card,enemy){if(reduced()||!ensure()||!card)return;const th=bossTheme(enemy||{}),r=card.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,W=innerWidth,H=innerHeight;
  vignette(th.c,{alpha:.55,life:1.4});
  for(let i=0;i<3;i++)ring(x,y,Math.max(W,H)*(.5+i*.25),i?th.c:'#fff',{delay:.25+i*.12,width:10-i*3,life:.7});
  flash(x,y,Math.max(W,H)*.5,th.c,{delay:.25,life:.35});setTimeout(()=>{shake(1.8);hitstop(120)},250);
  for(let i=0;i<30;i++)spark(x,y,i%2?th.c:th.c2,{delay:.25,speed:R(300,900),gravity:0,life:R(.4,.8)})}
 const enemyPreview=(enemy,x,y,r,from,heavy)=>{const st=enemyStyle(enemy);if(reduced()||!ensure())return st;if(st.travel)launch(st,from,x,y,0);setTimeout(()=>{enemyHit(st,x,y,r,heavy,0);number(x,r.top+r.height*.3,st.arts?'arts':'hurt',heavy?180:60,{heavy})},(st.travel||0)*1000);return st};
 const isArts=o=>{const pf=profile(o);return pf?famOf[pf.f]==='arts':null};
 const regional=(k,card,rects,big)=>{if(reduced()||!ensure()||!regionalFx[k])return false;return regionalFx[k](card,rects,big)};
 return{hpPulse,regional,regionalFx,bossTheme,bossTelegraph,bossImpact,bossPhase,enemyStyle,enemyPreview,enemyKinds,finishers:S,finisher,profile,profiles:P,isArts,impact,heal,shield,absorb,buff,number,shake,hitstop,jolt,enemyPhase,families}
})();
