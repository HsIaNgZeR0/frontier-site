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
 function resize(){if(!cv)return;dpr=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cx.setTransform(dpr,0,0,dpr,0,0)}
 addEventListener('resize',resize,{passive:true});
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
 function impact(rect,kind,tint,o={}){
  if(reduced()||!ensure())return;const fam=families[kind]||'melee',x=rect.left+rect.width/2,y=rect.top+rect.height*.47,size=Math.max(60,Math.min(150,rect.width*.9)),heavy=!!o.heavy,count=Math.max(1,o.count||1),lite=mobile();
  const c=tint||'#ffb37a',ang=((o.angle||0)-28)*Math.PI/180,sp=lite?.6:1;
  for(let n=0;n<count;n++){const dl=n*.07,jx=n?R(-14,14):0,jy=n?R(-10,10):0;
   if(fam==='melee'){slash(x+jx,y+jy,size*1.25,ang+(n%2?.9:0),c,{delay:dl,width:heavy?18:13});if(heavy)slash(x,y,size*1.1,ang+1.6,c,{delay:dl+.06,width:11})}
   else if(fam==='thrust'){streak(x-size*.9,y+size*.1,x+size*.15,y-size*.05,c,{delay:dl,width:heavy?8:6,life:.14})}
   else if(fam==='blunt'){ring(x,y,size*.55,c,{delay:dl,width:9,life:.3})}
   else if(fam==='ranged'){streak(x-size*1.6,y+R(-8,8),x,y,c,{delay:dl,width:3})}
   else if(fam==='gun'){streak(x-size*1.8,y+R(-10,10),x+R(-6,6),y+R(-6,6),c,{delay:dl*.7,width:2.5,life:.08})}
   else if(fam==='arts'){orb(x-size*1.4,y-size*.5,x+jx,y+jy,c,{delay:dl})}
   else if(fam==='blast'){orb(x-size*1.2,y-size*1.2,x,y,c,{delay:dl,size:7})}
   const contact=dl+(fam==='arts'||fam==='blast'?.19:fam==='ranged'||fam==='thrust'?.09:fam==='gun'?.06:.05);
   flash(x+jx,y+jy,size*(heavy?.9:.62),c,{delay:contact});
   const ns=Math.round((heavy?22:13)*sp);
   for(let i=0;i<ns;i++){if(fam==='arts')shard(x+jx,y+jy,c,{delay:contact});else spark(x+jx,y+jy,c,{delay:contact,angle:fam==='ranged'||fam==='gun'||fam==='thrust'?R(-.9,.9):undefined,speed:R(220,heavy?720:520)})}
   if(fam==='arts')ring(x,y,size*.7,c,{delay:contact,width:4});
   if(fam==='blast'){ring(x,y,size*1.05,c,{delay:contact,width:8,life:.45});for(let i=0;i<Math.round(8*sp);i++)smoke(x,y,'#3a3030',{delay:contact+.03})}
  }
  const node=o.node,firstContact=(fam==='arts'||fam==='blast'?.19:.07)*1000;
  setTimeout(()=>{jolt(node,heavy?1.5:1);if(heavy){hitstop(70);shake(1.2)}else if(fam==='blast')shake(.8)},firstContact);
  return firstContact}
 function heal(rect,o={}){if(reduced()||!ensure())return;const c=o.tint||'#5ef09a',x=rect.left+rect.width/2,y=rect.top+rect.height*.5,w=Math.min(70,rect.width*.42),lite=mobile();
  ring(x,rect.top+rect.height*.86,w,c,{flat:true,width:4,life:.6});flash(x,y,Math.max(50,w),c,{life:.45});
  for(let i=0;i<(lite?5:8);i++)cross(x+R(-w,w),y+R(-6,rect.height*.3),c,{delay:i*.05});
  for(let i=0;i<(lite?8:14);i++)mote(x+R(-w,w),y+R(0,rect.height*.35),c,{delay:R(0,.25)});
  glowPulse(o.node,c)}
 function shield(rect,o={}){if(reduced()||!ensure())return;const c=o.tint||'#8fd4ff';hexShell(rect,c);for(let i=0;i<10;i++)spark(rect.left+rect.width/2,rect.top+rect.height/2,c,{speed:R(80,200),gravity:0,life:.4,width:1.4});glowPulse(o.node,c)}
 function absorb(rect,o={}){if(reduced()||!ensure())return;const c='#bfe6ff';hexShell(rect,c,{life:.4});for(let i=0;i<8;i++)shard(rect.left+rect.width/2,rect.top+rect.height/2,c)}
 function buff(rect,o={}){if(reduced()||!ensure())return;const c='#ffd86b',x=rect.left+rect.width/2,y=rect.top+rect.height*.8;ring(x,y,rect.width*.45,c,{flat:true,width:3,life:.5});for(let i=0;i<9;i++)mote(x+R(-rect.width*.4,rect.width*.4),y,c,{delay:R(0,.2)})}
 /* ── 傷害數字：本家風格粗斜體＋描邊，依傷害量放大 ── */
 const numColor={damage:'#ff9a52',arts:'#ff7ad9',heal:'#6dff9c',shield:'#8fd4ff',absorbed:'#c9d6e4',buff:'#ffe07a',hurt:'#ff5a4a'};
 function number(x,y,type,amount,o={}){const el=document.createElement('span');el.className='bfx-num';el.dataset.type=type;el.setAttribute('aria-hidden','true');
  const big=o.ratio>=.25||o.heavy;el.textContent=type==='buff'?'增益':(type==='heal'||type==='shield'?'+':'')+amount;if(type==='absorbed')el.textContent='護盾 −'+amount;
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
  for(const g of groups.values()){const enemy=enemies.find(x=>x.uid===g.source),start=at;at+=step;
   setTimeout(()=>{const card=enemy&&cardOf(enemy.id);let lead=140;
    const fig=card?.querySelector('[data-spine]'),spine=fig&&window.FrontierEnemySpine?.attack?.(fig.dataset.spine,enemy.id);if(spine)lead=Math.max(120,Math.min(380,spine));
    if(card?.animate)card.animate([{transform:'none'},{transform:'translateY(-6px) scale(1.04)',offset:.35},{transform:'translateY(14px) scale(1.06)',offset:.6},{transform:'none'}],{duration:lead+220,easing:'ease-out'});
    setTimeout(()=>{if(!ensure())return;let total=0;
     g.list.forEach((e,i)=>{const node=rowOf(e.target);if(!node)return;const r=node.getBoundingClientRect(),dmg=(e.hpLoss||0),abs=(e.absorbed||0);total+=dmg;
      const heavy=dmg>=(maxHp.get(e.target)||1)*.25;const x=r.left+r.width/2,y=r.top+r.height*.5;
      for(let s=0;s<(heavy?2:1);s++)slash(x,y,Math.min(160,r.width*.55),R(-.5,.5)+(s?1.4:0)+Math.PI*.85,'#ff5a3c',{delay:i*.04+s*.06,width:heavy?17:12});
      flash(x,y,90,'#ff4a2a',{delay:.04});for(let n=0;n<(heavy?18:10);n++)spark(x,y,'#ff8a5a',{delay:.04,speed:R(200,560)});
      if(abs>0)absorb(r);
      jolt(node,heavy?1.6:1,-1);
      if(dmg>0)number(x+R(-20,20),r.top+r.height*.3,'hurt',dmg,{heavy,delay:40});
      else if(abs>0)number(x,r.top+r.height*.3,'absorbed',abs,{delay:40});
     });
     if(total>0){shake(Math.min(1.6,.6+g.list.length*.25));if(g.list.some(e=>(e.hpLoss||0)>=(maxHp.get(e.target)||1)*.25)){hitstop(60);vignette('#d0201a')}}
    },lead)},start)}
 }
 return{impact,heal,shield,absorb,buff,number,shake,hitstop,jolt,enemyPhase,families}
})();
