'use strict';
/* Additive UI adapter for the 22 authored units. Old battle layout and gestures are retained. */
(()=>{
 const X=FrontierOperators163,G=FrontierOperatorGameV113,A=X.alive,Q=X.state;
 const petNames={mon3tr:'Mon3tr',slumberfoot:'眠獸',tentacle:'觸手'};
 const petList=a=>[a?.o163?.mon,a?.o163?.beast,...(a?.o163?.tentacles||[])].filter(A);
 const unit=state=>state.virtualOwner?R()?.team.find(a=>a.uid===state.virtualOwner):R()?.team.find(a=>a.operator===G.effects.definitions.get(state.card?.id)?.owner);
 const stage=(state,a)=>G.mastery(a,state.card);
 const specialAlly=new Set(['char_222_bpipe','char_110_deepcl']);
 const signatureEnemy=new Set(['char_401_elysm','char_254_vodfox','char_1012_skadi2','char_010_chen','char_107_liskam','char_4016_kazema','char_214_kafka','char_476_blkngt','char_252_bibeak','char_469_indigo']);
 const secondaryEnemy=new Set(['char_401_elysm','char_254_vodfox','char_1012_skadi2','char_214_kafka','char_476_blkngt']);
 function plan(state){const owner=unit(state);if(!owner||!X.modules.has(owner.operator))return null;const id=state.card?.id,rank=state.virtualOwner?null:stage(state,owner);if(state.virtualOwner){const side=specialAlly.has(owner.operator)?'otherAlly':signatureEnemy.has(owner.operator)?'enemy':'self';return{owner,meta:{target:side,attack:side==='enemy',maxTargets:1},secondary:secondaryEnemy.has(owner.operator)?{enemy:true,optional:true}:null}}const meta={...G.effects.describe(id,rank)};meta.maxTargets=G.effects.targetCount(id,rank,owner,{...R().battle,team:R().team});let secondary=meta.secondary;
  if(['BAG-05','MUD-02','LIS-02'].includes(id)&&rank==='M3B')secondary={otherOwner:true,optional:true};
  if(id==='DEE-01'&&rank==='M3B'||id==='DEE-04'&&rank==='M3B'||id==='DEE-02'&&rank==='M3B'&&petList(owner).length>=(owner.elite?2:1))secondary={companion:true,optional:true};
  if(id==='DEE-03'){meta.target='ally';meta.companionPrimary=true;if(rank==='M3B')secondary={otherOwner:false,optional:true}};
  if(id==='KAL-01')meta.companionMixed=true;
  if(['ELY-03','ELY-05','SHA-04','SHA-05','BKN-05','HOL-03'].includes(id)&&(meta.maxTargets>1||rank==='M3B'))secondary={enemy:true,optional:true};
  return{owner,meta,secondary,stage:rank};
 }
 X.planForGesture=plan;X.gestureChoices=state=>{const p=plan(state);return p&&state.card.id==='LEM-03'&&Q(p.owner).quickTurn===R().battle.turn?[{key:'mode163',title:'架槍瞄準',labels:['依傷勢瞄準','立即速射']}]:[]};
 X.handlesGesture=state=>!!plan(state);
 X.signatureKind=state=>{const p=state.virtualOwner&&plan(state);return p?p.meta.attack?'attack':'draw':null};
 X.secondaryList=(state,primary)=>{const p=plan(state);if(!p?.secondary)return null;const r=p.secondary;if(r.companion)return petList(p.owner);const list=r.enemy?R().battle.enemies.filter(e=>A(e)&&e.targetable!==false&&!e.sleep163):R().team.filter(A);return list.filter(a=>(!r.distinctPrimary||a.uid!==primary)&&(!r.otherOwner||a.uid!==p.owner.uid)&&(!r.profession||a.profession===r.profession))};
 X.canTargetAllies=state=>{const p=plan(state);return p?['ally','otherAlly'].includes(p.meta.target)||p.meta.companionMixed||!!p.secondary:null};
 X.uiEntries=(a,b)=>{if(!X.modules.has(a.operator))return[];const q=Q(a),turn=b?.turn||1,rows=[];const add=(key,summary,detail,value,maximum)=>rows.push({key,summary,detail,value,maximum});
  for(const pet of petList(a)){const name=petNames[pet.companion163];add('companion163',name+' '+pet.hp+'/'+pet.max,name+'：HP '+pet.hp+'/'+pet.max+'，ATK '+pet.atk+'，DEF '+pet.def+'。本輪已攔截 '+(pet.interceptTurn===turn?pet.intercepts||0:0)+' 次。');rows.at(-1).pet163=pet}
  if(q.redeploy)add('companion163','Mon3tr ↻'+q.redeploy,'Mon3tr於第'+q.redeploy+'回合開始滿血回歸。');if(q.revive)add('companion163','眠獸 ↻'+q.revive,'眠獸於第'+q.revive+'回合開始滿血回歸。');
  const ammo=['char_222_bpipe','char_1013_chen2','char_4117_ray'].includes(a.operator);if(ammo&&Number.isFinite(q.ammo)){const max=a.operator==='char_4117_ray'?[2,3,4][a.elite]:a.operator==='char_1013_chen2'?[3,3,4][a.elite]:3;add('ammo','彈藥 '+q.ammo+'/'+max,a.operator==='char_4117_ray'?'職分子彈：每張攻擊耗1發；上輪沒用攻擊牌，本輪補2發。':'此幹員的獨立存彈；長按幹員可查看取得與消耗規則。',q.ammo,max)}
  if(Number.isFinite(q.rock))add('rock163','岩盾 '+q.rock,'岩盾：直接正傷害消耗1層歸零並恢復自身HP；多段逐層消耗，持續傷害不消耗。',q.rock,[2,2,3][a.elite]);
  if(Number.isFinite(q.beams))add('beam163','光束 '+q.beams,'蓄存光束：齊射消耗全部，每束追加55% ATK法傷。',q.beams,[1,2,3][a.elite]);
  if(Number.isFinite(q.stock))add('stock163','庫存 '+q.stock,'尚可部署的觸手庫存；死亡或撤回不返還。',q.stock,[2,3,4][a.elite]);
  if(q.doll)add('doll163','替身','替身不能使用本體牌；存活至第'+q.doll.returnTurn+'個己方回合結束，本體滿血返回。');
  if(q.window===turn||q.entryTurn===turn)add('window163','介入','本輪入場／介入窗口生效。');
  if(q.thornsMode)add('thorns163','至高 '+q.thornsMode,'至高之術第'+q.thornsMode+'階：'+(q.thornsMode===2?'常駐。':'至第'+q.modeUntil+'回合末。'));
  if(q.sandbeast)add('sand163','巡查','沙地獸巡查目標：'+(R().battle.enemies.find(e=>e.uid===q.sandbeast.target)?.name||'已失效')+'；退場最多返'+q.sandbeast.limit+'發。');
  if(q.wanted)add('wanted163','通緝','通緝：'+(R().battle.enemies.find(e=>e.uid===q.wanted)?.name||'目標失效，待下輪補標。'));
  if(q.aim)add('aim163','瞄準','第'+q.aim.turn+'回合開始對固定通緝者射擊。');
  return rows;
 };
 function targetImage(a){if(a.companion163)return'assets/operators163/'+a.companion163+'.png';if(a.operator)return FrontierAppearance80.src(a.id,'portrait',a.form);const node=[...document.querySelectorAll('.enemy-card')].find(n=>n.dataset.enemyId===a.uid||n.dataset.enemyId===a.id);return node?.querySelector('img')?.src||'assets/'+a.image+'.png'}
 X.createTargetOverlay=state=>{const p=plan(state);if(!p||!X.canTargetAllies(state))return null;const prior=document.querySelector('.v113-ally-drop-layer');if(prior)return prior;const layer=document.createElement('div');layer.className='v113-ally-drop-layer op163-targets';const er=document.querySelector('.enemy-line')?.getBoundingClientRect(),top=Math.max(100,Math.min(innerHeight-260,(er?.top||200)+16));let groups=[];
  if(p.meta.companionPrimary)groups.push(petList(p.owner));else if(['ally','otherAlly'].includes(p.meta.target)||p.meta.companionMixed)groups.push(R().team.filter(a=>A(a)&&(p.meta.target!=='otherAlly'||a!==p.owner)));
  if(p.meta.companionMixed)groups.push(petList(p.owner));if(p.secondary)groups.push(X.secondaryList(state)||[]);
  groups=groups.map(g=>[...new Map(g.map(a=>[a.uid,a])).values()]).filter(g=>g.length);const used=new Set();groups.forEach((group,row)=>{group=group.filter(a=>!used.has(a.uid));const count=group.length;if(!count)return;group.forEach((a,i)=>{used.add(a.uid);const box=document.createElement('div');box.className='v113-ally-drop';box.dataset.allyUid=a.uid;box.dataset.operator163=a.companion163||'target';box.setAttribute('aria-label',a.companion163?petNames[a.companion163]:a.name||FrontierCapture.units[a.id]?.name||'目標');box.style.left=(innerWidth/2-count*52/2+i*52+4)+'px';box.style.top=(top+row*64)+'px';const image=document.createElement('img');image.src=targetImage(a);image.alt='';image.draggable=false;box.append(image);layer.append(box)})});document.body.append(layer);return layer;
 };
 X.statusRows=e=>{const rows=[],turn=R()?.battle?.turn||0;for(const m of Object.values(e.thornsCorrosion163||{}))if(m.turn<=turn&&(m.until??m.turn)>=turn)rows.push({kind:'poison',text:'神經腐蝕：'+Math.floor(m.atk*m.rate*(X.isRanged(e)?2:1))+'原始法傷；'+(m.settled===turn?'本輪已結算。':'於敵方階段開始結算'+((m.until??m.turn)>turn?'，至第'+m.until+'輪':'')+'。')});if(e.sleep163)rows.push({kind:'stun',text:'睡眠：跳過本輪可控行動，不能被一般攻擊、群攻或持續傷害命中；敵相末醒來。'});if(e.shallow163?.until>=turn)rows.push({kind:'reduce',text:'淺水：同類降防取最高，至第'+e.shallow163.until+'輪末。'});for(const [stat,q]of Object.entries(e.debuffs163||{}))if(q.applied>0)rows.push({kind:stat==='atk'?'weak':'vulnerable',text:(stat==='atk'?'攻擊力':'防禦力')+'降低 '+q.applied+'；同類百分比取最高。'});if(e.inspire163)rows.push({kind:'attack',negative:false,text:'鼓舞：ATK+'+e.inspire163.atk+'，DEF+'+e.inspire163.def+'，各自取最強來源。'});return rows};
 X.resolveGesture=(state,enemy,ally)=>{const p=plan(state);if(!p)return false;const owner=p.owner,pet=petList(owner).find(p=>p.uid===(ally||state.primaryAlly)),secondary=state.secondaryTarget;let command={target:enemy||state.primaryAlly||ally||owner.uid,secondaryTarget:secondary,equipment139Choices:state.gearChoices,enhance:state.modePick===true,mode:state.mode163||'normal'};
  if(state.virtualOwner){if(p.meta.target==='otherAlly')command.target=ally||state.primaryAlly;else if(p.meta.target==='self')command.target=owner.uid;if(p.meta.attack&&!enemy)throw Error('請拖曳至敵人。');if(p.meta.target==='otherAlly'&&!R().team.some(a=>a.uid===command.target&&A(a)&&a!==owner))throw Error('請拖曳至隊友。');return G.cast(owner.uid,command)}
  const id=state.card.id,index=R().battle.hand.findIndex(c=>c.uid===state.card.uid);if(index<0)return false;
  if(p.meta.target==='self')command.target=owner.uid;
  if(p.meta.companionPrimary){if(!pet)throw Error('請拖曳至在場觸手。');command.target=owner.uid;command.companionTarget=pet.uid}
  if(p.meta.companionMixed&&pet){command.target=owner.uid;command.companionTarget=pet.uid}
  if(p.secondary?.companion&&secondary)command.companionTarget=secondary;
  if(p.secondary?.enemy&&secondary){command.targets=[command.target,secondary];command.secondaryTarget=secondary}
  if(p.secondary&&!p.secondary.optional&&!secondary)throw Error('請點選第二位隊友，再放開卡牌。');
  return G.play(index,command);
 };
})();
(()=>{
 const X=FrontierOperators163,G=FrontierOperatorGameV113,UI=FrontierOperatorUIV113;
 X.tapCard=(index,enemy,enhance,gear,secondary)=>{const card=R()?.battle?.hand[index],a=card&&R().team.find(a=>a.operator===G.effects.definitions.get(card.id)?.owner);if(!a||!X.modules.has(a.operator))return false;const state={card,modePick:enhance,gearChoices:gear,secondaryTarget:secondary},p=X.planForGesture(state);if(enemy){X.resolveGesture(state,enemy);return true}if(p.meta.target==='self'&&!p.secondary){X.resolveGesture(state,null,a.uid);return true}toast(p.meta.companionPrimary?'將卡牌拖到觸手圖示；可長按查看效果。':'將卡牌拖到目標；需要第二個目標時，再用另一指點選。');return true};
 X.tapSignature=(uid,target)=>{const actor=R()?.team.find(a=>a.uid===uid);if(!actor||!X.modules.has(actor.operator))return false;const card=R().battle.skills.find(c=>c.owner===uid);if(!card)return true;const state={card,virtualOwner:uid},p=X.planForGesture(state);if(target)X.resolveGesture(state,target);else if(p.meta.target==='self')X.resolveGesture(state,null,uid);else toast(p.meta.target==='otherAlly'?'將招牌拖到隊友頭像施放。':'將招牌拖到敵人施放；可用另一指選第二個目標。');return true};
 const mount=UI.mount;UI.mount=function(){const out=mount.apply(this,arguments),r=R(),b=r?.battle;if(!b)return out;const s={...b,phase:b.operatorPhase,pending:b.operatorPending||[],team:r.team};for(const node of document.querySelectorAll('.v113-hand [data-hand-index]')){const card=b.hand[Number(node.dataset.handIndex)],d=card&&G.effects.definitions.get(card.id),a=r.team.find(a=>a.operator===d?.owner);if(!a||!X.modules.has(a.operator))continue;const stage=G.mastery(a,card),p=G.effects.describe(card.id,stage);let unavailable=false;try{const target=['enemy','enemies'].includes(p.target)?b.enemies.find(e=>e.hp>0&&(!e.sleep163||p.allowSleep)&&e.targetable!==false):p.target==='otherAlly'?r.team.find(t=>t!==a&&t.hp>0):a;if(target)X.validate(s,a,d,p,{stage,target:target.uid},target);else unavailable=true}catch{unavailable=true}node.classList.toggle('op163-card-unavailable',unavailable);if(unavailable)node.setAttribute('aria-disabled','true');else node.removeAttribute('aria-disabled')}return out};
})();
