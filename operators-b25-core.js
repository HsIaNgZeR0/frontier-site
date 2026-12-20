'use strict';
/* 新增二十五名幹員（batch25）共用規則。數值皆為戰鬥內十倍尺度；不解析文字。
   掛在 FrontierOperators163 的既有擴充點上，舊幹員不受影響。 */
window.FrontierOperatorsB25=(()=>{
 const X=FrontierOperators163,Q=X.state,L=X.lv,A=X.alive;
 const B={ids:new Set(),X,Q,L,A};
 const melee=['先鋒','近衛','重裝','特種'];
 B.melee=melee;
 B.T=(c,xs)=>xs[c.rank];
 B.E=(a,xs)=>xs[L(a)];
 B.allies=s=>X.allies(s);
 B.foes=s=>X.enemies(s);
 /* 自動選目標（生命最低、隨機、目標倒下後轉移）：場上仍有一般敵人時排除地區中立裝置（HP 固定 1，不受傷害）。 */
 B.pick=s=>{const xs=X.enemies(s),real=xs.filter(e=>!e.device75);return real.length?real:xs};
 B.prof=(a,p)=>A(a)&&a.profession===p;
 B.byHp=(s,except=[])=>X.enemies(s).filter(e=>!except.includes(e)).sort((x,y)=>y.hp-x.hp||String(x.uid).localeCompare(String(y.uid)));
 B.lowestAllies=(s,n)=>X.allies(s).slice().sort((x,y)=>x.hp/x.max-y.hp/y.max||s.team.indexOf(x)-s.team.indexOf(y)).slice(0,n);
 B.after=(s,t,n)=>{const es=X.enemies(s),i=es.indexOf(t);return i<0?[]:es.slice(i+1,i+1+n)};
 B.unit=e=>globalThis.FrontierEnemyData?.units?.[e.species||e.sourceId||e.id]||{};
 /* 敵人類別（天賦條件用）：圖鑑 archetype／描述之外，補上本家同類但圖鑑文字沒寫明的敵人。
    飛行：描述標【飛行單位】、名稱為無人機、描述首句即「……的無人機」（呼叫無人機的傭兵不算），以及本家飛行的深池飛行兵、浮海飄航者、滿天飛空員。
    海嗣：伊比利亞稱海嗣為「恐魚」，寶箱海怪亦同。薩卡茲：特雷西斯、特蕾西婭的圖鑑文字未寫族裔。 */
 const FLY_IDS=new Set(['enemy_1171_durokt','enemy_1171_durokt_2','enemy_1150_dsjely','enemy_1150_dsjely_2','enemy_1347_fyshp_2']);
 const SARKAZ_IDS=new Set(['enemy_2081_skztxs','enemy_1554_lrtsia']);
 const uid=e=>e.species||e.sourceId||e.id;
 B.flying=e=>{if(!e)return false;if(e.flying===true||e.tags?.includes('flying'))return true;const u=B.unit(e),d=u.originalDescription||'',n=(u.name||'')+(e.name||'');return u.archetype==='flying'||FLY_IDS.has(uid(e))||/【飞行单位】|【飛行單位】/.test(d)||/無人機|无人机/.test(n)||/^[^，。,；]*(无人机|無人機)/.test(d)};
 B.sarkaz=e=>!!e&&(e.race==='sarkaz'||e.tags?.includes('sarkaz')||SARKAZ_IDS.has(uid(e))||/薩卡茲|萨卡兹/.test((B.unit(e).originalDescription||'')+(e.name||'')));
 B.seaborn=e=>!!e&&(e.tags?.includes('seaborn')||/海嗣|恐魚|恐鱼|海怪/.test((B.unit(e).originalDescription||'')+(B.unit(e).name||'')+(e.name||'')));
 B.big=e=>!!e&&(e.boss||e.elite);
 B.seed=(s,a,key)=>X.seed(s,a,key);
 B.once=(a,key,turn)=>X.once(a,key,turn);
 B.ad=()=>FrontierOperatorDamageV113.create();
 B.supportLevel=(s,key)=>s.b25Support?.[key]?.turn>=s.turn-1?s.b25Support[key]:null;
 /* 灼燒：沿用炎熔的 ignite 層（每層 amount 點法傷，上限 3 層，於敵方階段結束結算）。 */
 B.burn=(s,a,t,n,amount=20,c)=>{if(!A(t)||n<=0)return 0;t.ignite??=[];for(const l of t.ignite)l.expiresEnemyPhase=Math.max(l.expiresEnemyPhase,s.turn+1);const add=Math.min(n,Math.max(0,3-t.ignite.length));for(let i=0;i<add;i++)t.ignite.push({source:a.uid,tuning15DotBonus:globalThis.FrontierEquipmentTuning15?.actorBonus(s,a).dot_damage||0,amount,expiresEnemyPhase:s.turn+1,firstBonus:0});if(c)c.facts.igniteApplied=(c.facts.igniteApplied||0)+add;return add};
 B.burning=t=>(t?.ignite||[]).length;
 /* 固定值 DEF 降低：沿用 armorReductions（敵方階段末自動復原）。 */
 B.defFlat=(s,t,amount,until=s.turn,source='b25')=>{if(!A(t)||amount<=0)return 0;const applied=Math.min(t.def||0,amount);t.armorReductions??=[];t.armorReductions.push({source,amount,applied,expiresEnemyPhase:until});t.def=(t.def||0)-applied;return applied};
 /* 固定值 RES 降低：resReduction 只有一格，取最高。 */
 B.resFlat=(s,t,amount,until=s.turn)=>{if(!A(t)||amount<=0)return 0;const old=t.resReduction;if(old&&old.amount>=amount){old.expiresEnemyPhase=Math.max(old.expiresEnemyPhase,until);return 0}if(old){t.res=Math.min(100,(t.res||0)+old.applied);delete t.resReduction}const applied=Math.min(t.res||0,amount);t.res=(t.res||0)-applied;t.resReduction={amount,applied,expiresEnemyPhase:Math.max(until,old?.expiresEnemyPhase||0)};return applied};
 B.pctDown=(s,a,t,stat,pct,until=s.turn,group='b25')=>{if(!A(t)||pct<=0)return;X.reduce(s,a,t,stat,pct,until,group)};
 B.slow=(s,a,t,noCharge=false)=>{if(!A(t))return false;t.statuses??=[];if(!t.statuses.some(x=>x.id==='slow'&&x.stacks>0))t.statuses.push({id:'slow',source:a.uid,stacks:1,expiresEnemyPhase:s.turn});if(!noCharge&&a.operator==='char_326_glacus'&&A(a))X.charge(s,a,1);return true};
 B.slowed=t=>!!t?.statuses?.some(x=>x.id==='slow'&&x.stacks>0);
 B.weaken=(t,pct)=>{if(A(t)&&pct>0)t.nextOrdinaryDamageReduction=Math.max(t.nextOrdinaryDamageReduction||0,pct)};
 B.nextAP=(s,n,turn=s.turn+1)=>{s.b25AP??=[];s.b25AP.push({turn,n})};
 B.buff=(s,a,owner,amount,extra={})=>X.buff(s,a,{owner,attack:true},amount,extra);
 B.AD=ad=>ad&&typeof ad.heal==='function'&&typeof ad.damage==='function'?ad:FrontierOperatorDamageV113.create();
 B.heal=(s,a,t,amount,ad,meta={})=>X.heal(s,a,t,amount,B.AD(ad),meta);
 B.hit=(s,a,t,raw,type,ad,meta={})=>X.hit(s,a,t,raw,type,B.AD(ad),meta);
 /* 磁條試算（equipment139Probe）：出牌前會先在複本上試算整張卡。163 框架的追加打擊一律改走真實戰鬥介面，
    試算時會讓收藏品命中／擊倒事件、每回合一次的觸發與疊層提前發生一次。試算期間改用傳入的試算介面。 */
 {const coreHit=X.hit;X.hit=(s,a,t,raw,type='physical',ad,meta={})=>{if(s?.equipment139Probe){if(!A(a)||!A(t)||t.targetable===false||t.sleep163&&!meta.allowSleep)return null;const d=B.AD(ad);return d.damage(s,a,t,raw,type,{sourceKind:'delayed',chargeEligible:false,...meta})}return coreHit(s,a,t,raw,type,ad,meta)}}
 B.cleanse=(s,a,t,n)=>(globalThis.FrontierOperatorStatusDictionaryV31?.cleanse?.(s,a,t,n)||0);
 B.draw=(s,a,draw,discard=0)=>{s.pending??=[];s.pending.push({type:'drawDiscard',draw,discard,owner:a.uid,source:'b25:'+a.uid+':'+s.turn+':'+(s.pending.length),drawn:[],stage:(s.hand?.length||0)>=10?'discardFirst':'draw'})};
 B.stun=(s,a,t)=>X.control(s,a,t);
 B.bind=(s,a,t)=>X.bind(s,a,t);
 B.brk=(t,n=1)=>{let k=0;for(let i=0;i<n;i++)if(X.breakOne(t))k++;return k};
 B.living=(s,uid)=>s.team.find(x=>x.uid===uid&&A(x));
 B.pet=(s,a,kind,stats)=>X.pet(s,a,kind,stats,null);

 /* 團隊光環：每個來源有 key，同 key 取最高、不同 key 相加。 */
 const auraSources=[];B.aura=fn=>auraSources.push(fn);
 function applyAuras(s){
  for(const t of s.team){const d=t.b25Aura;if(d){t.atk=Math.max(0,t.atk-d.atk);t.def=Math.max(0,(t.def||0)-d.def);t.res=Math.max(0,(t.res||0)-d.res);delete t.b25Aura}}
  const want=new Map();
  for(const fn of auraSources){let rows=[];try{rows=fn(s)||[]}catch(e){console.warn('b25 aura',e);rows=[]}for(const r of rows){if(!A(r.target))continue;const m=want.get(r.target.uid)||new Map();const k=r.key||'default',o=m.get(k)||{atk:0,def:0,res:0,resFlat:0,defFlat:0};o.atk=Math.max(o.atk,r.atk||0);o.def=r.def<0?Math.min(o.def,r.def):Math.max(o.def,r.def||0);o.res=Math.max(o.res,r.res||0);o.resFlat=Math.max(o.resFlat,r.resFlat||0);o.defFlat=Math.max(o.defFlat,r.defFlat||0);m.set(k,o);want.set(r.target.uid,m)}}
  for(const t of s.team){const m=want.get(t.uid);if(!m)continue;let atk=0,def=0,res=0,defFlat=0;for(const o of m.values()){atk+=o.atk;def+=o.def;res+=o.resFlat+o.res;defFlat+=o.defFlat}const d={atk:Math.floor(t.atk*atk),def:Math.floor((t.def||0)*Math.max(-1,def))+defFlat,res:Math.max(0,Math.min(Math.floor(res),50-(t.res||0)))};if(d.def<0)d.def=-Math.min(t.def||0,-d.def);if(d.atk||d.def||d.res){t.b25Aura=d;t.atk+=d.atk;t.def=(t.def||0)+d.def;t.res=(t.res||0)+d.res}}
 }
 const oldAura=X.refreshAuras;X.refreshAuras=s=>{oldAura?.(s);applyAuras(s)};
 /* 開戰數值型收藏品（ATK／DEF／RES）只放大本體：結算前先撤下 batch25 光環，之後刷新時依新數值重算，光環不被收藏品放大後殘留。 */
 /* 於戰鬥同步時才安裝（此時收藏品原作規則已包好 dispatch），確保在最外層先撤光環。 */
 B.guardCurios=()=>{const CE=globalThis.FrontierCurioEngine;if(!CE||!globalThis.FrontierCurioOriginal137||CE.__b25Stats||typeof CE.dispatch!=='function')return;const d0=CE.dispatch;CE.dispatch=function(s,e,c){if(e?.type==='originalStart137'&&s?.rules137===137&&c?.battle&&!c.battle.curioStats137)for(const t of c.team||[]){const d=t.b25Aura;if(d){t.atk=Math.max(0,t.atk-d.atk);t.def=Math.max(0,(t.def||0)-d.def);t.res=Math.max(0,(t.res||0)-d.res);delete t.b25Aura}}return d0.apply(this,arguments)};Object.defineProperty(CE,'__b25Stats',{value:true})};

 /* 易傷：各來源取最高（與巫戀敗亡預兆一致）。 */
 const vulnSources=[];B.vuln=fn=>vulnSources.push(fn);
 const oldVuln=X.vulnerability;X.vulnerability=(s,a,t,type)=>{let v=oldVuln?.(s,a,t,type)||0;if(type==='true')return v;for(const fn of vulnSources){try{v=Math.max(v,fn(s,a,t,type)||0)}catch(e){console.warn('b25 vuln',e)}}return v};

 /* 受傷調整：歸零類→減傷（同類取最高、跨類相乘，合計上限 70%）→法術屏障。 */
 const reducers=[];B.reduce=fn=>reducers.push(fn);
 const oldIncoming=X.incomingAdjustment;X.incomingAdjustment=(s,a,e,c,raw,ad)=>{raw=oldIncoming(s,a,e,c,raw,ad);if(!(raw>0))return raw;const classes=new Map();let zero=false;for(const fn of reducers){let r;try{r=fn(s,a,e,c,raw)}catch(err){console.warn('b25 reduce',err)}if(!r)continue;if(r.zero){zero=true;continue}const k=r.key||'default';classes.set(k,Math.max(classes.get(k)||0,r.pct||0))}if(zero)return 0;let keep=1;for(const p of classes.values())keep*=1-Math.min(.9,p);keep=Math.max(.3,keep);raw=Math.floor(raw*keep);const bar=a.b25Barrier;if(bar&&c.damageType==='arts'&&bar.until>=s.turn&&bar.amount>0&&raw>0){const used=Math.min(raw,bar.amount);bar.amount-=used;raw-=used;X.emit(s,'b25Barrier',{target:a.uid,absorbed:used})}return raw};

 /* 治療增幅（operator-damage-v113 heal 呼叫）：各來源取最高後相加於不同類別。 */
 const healSources=[];B.healBonus=fn=>healSources.push(fn);
 X.healBonus=(s,a,t,meta)=>{if(!s.team?.some(x=>x.uid===t.uid)&&!t.companion163)return 0;const m=new Map();for(const fn of healSources){let r;try{r=fn(s,a,t,meta)}catch(e){console.warn('b25 heal',e)}if(r?.pct>0)m.set(r.key||'default',Math.max(m.get(r.key||'default')||0,r.pct))}let n=0;for(const v of m.values())n+=v;return n};

 /* 攔截／轉向：既有附屬單位優先，其後方尖塔＞幻影＞拖拽＞燧石推開。 */
 const interceptors=[];B.intercept=fn=>interceptors.push(fn);
 const oldIntercept=X.intercept;X.intercept=(s,a,e,c,ad)=>{const prior=oldIntercept(s,a,e,c,ad);if(prior)return prior;if(c.single!==true||c.special===true||c.interceptable!==true)return null;for(const fn of interceptors){let r=null;try{r=fn(s,a,e,c,ad)}catch(err){console.warn('b25 intercept',err)}if(r&&r!==a)return r}return null};

 /* 傷害選項：支援與光環的「下一張」加成、百分比穿防。 */
 const dmgOpts=[];B.damageOption=fn=>dmgOpts.push(fn);
 const oldOptions=X.damageOptions;X.damageOptions=(s,a,t,scale,type,options,c)=>{let out=oldOptions?oldOptions(s,a,t,scale,type,options,c):{scale,type,options};for(const fn of dmgOpts){try{out=fn(s,a,t,out.scale,out.type,out.options,c)||out}catch(e){console.warn('b25 option',e)}}return out};

 /* 相位：下回合 AP、地雷、附屬單位清理。 */
 const phaseFns={startPlayerTurn:[],endPlayerTurn:[],beginEnemyPhase:[],endEnemyPhase:[]};B.on=(name,fn)=>phaseFns[name].push(fn);
 for(const name of Object.keys(phaseFns)){const old=X[name];X[name]=(s,ad)=>{s=old(s,ad);if(!X.receipt(s,'b25:'+name+':'+s.turn))return s;for(const fn of phaseFns[name]){try{fn(s,ad||B.ad())}catch(e){console.warn('b25 phase',name,e)}}return s}}
 /* 暫時 DEF（X.def，下回合開始還原）：改為只撤回自身加上的差額。
    原本還原成「首次施加當下的 DEF」，同一回合內光環或其他來源改變的 DEF 會被一起蓋掉
    （例：蜜蠟先 BEE-04 再攻擊使方陣光環消失，下回合 DEF 每輪累積上升）。 */
 const sumDef=q=>Object.values(q?.by||{}).reduce((n,v)=>n+(v||0),0);
 const coreDef=X.def;X.def=(s,a,t,amount)=>{const q=t?.o163?.def;if(q&&q.turn===s.turn)q.base=(t.def||0)-sumDef(q);return coreDef(s,a,t,amount)};
 const defUnits=s=>(s.team||[]).flatMap(a=>[a,a.o163?.mon,a.o163?.beast,...(a.o163?.tentacles||[])].filter(Boolean));
 B.settleDef=s=>{for(const u of defUnits(s)){const q=u.o163?.def;if(!q)continue;let base=(u.def||0)-sumDef(q);const d=u.b25Aura;if(base<0&&d&&d.def<0){const k=Math.min(-base,-d.def);d.def+=k;base+=k}q.base=Math.max(0,base)}};
 {const coreStart=X.startPlayerTurn;X.startPlayerTurn=(s,ad)=>{try{B.settleDef(s)}catch(e){console.warn('b25 def',e)}return coreStart(s,ad)}}
 B.on('startPlayerTurn',s=>{const due=(s.b25AP||[]).filter(x=>x.turn===s.turn);if(due.length){const n=due.reduce((k,x)=>k+x.n,0);s.energy=Math.min(10,(s.energy||0)+n);X.emit(s,'b25NextAP',{amount:n})}s.b25AP=(s.b25AP||[]).filter(x=>x.turn>s.turn)});
 /* 地雷（艾拉與其支援）：敵方階段開始時，預告攻擊或特殊行動者觸發。 */
 B.acting=(s,e)=>A(e)&&!e.skipNextOrdinaryAction&&!e.sleep163&&(e.action?.kind==='attack'||e.intent==='attack'||!!e.special&&e.special.due!=null&&e.special.due<=s.turn);
 B.on('beginEnemyPhase',(s,ad)=>{for(const e of s.enemies){const m=e.b25Mine;if(!m||!A(e)||!B.acting(s,e))continue;delete e.b25Mine;const owner=m.support?{uid:'support175:'+m.support,id:m.support,operator:'support175',hp:1,max:1,atk:m.atk}:B.living(s,m.owner);if(!owner)continue;X.hit(s,owner,e,owner.atk*m.rate,'physical',ad,{operator163:'b25-mine',sourceKind:'delayed'});if(m.stun){B.stun(s,owner,e)}else B.weaken(e,m.pause);if(m.fragile)e.b25Fragile={amount:e.boss?.2:.35,until:s.turn+1};e.b25Triggered={owner:m.owner,until:s.turn+1};X.emit(s,'b25MineTriggered',{enemy:e.uid,owner:m.owner});const ela=B.living(s,m.owner);if(ela&&ela.operator==='char_4123_ela')X.charge(s,ela,1)}});
 B.vuln((s,a,t)=>t.b25Fragile?.until>=s.turn?t.b25Fragile.amount:0);
 B.triggered=(s,t)=>t?.b25Triggered?.until>=s.turn;

 /* 支援被動：turnStart163 寫入戰鬥狀態，光環依此讀取。 */
 B.markSupport=(s,m)=>{s.b25Support??={};s.b25Support[m.key||m.id]={e:m.e,atk:m.atk,turn:s.turn}};

 /* 共用：每輪一次、整場次數。 */
 B.uses=(a,key)=>Q(a).uses?.[key]||0;
 B.use=(a,key)=>{const q=Q(a);q.uses??={};q.uses[key]=(q.uses[key]||0)+1};
 B.limit=(a,key,cap,label)=>{if(B.uses(a,key)>=cap)throw Error(label||'本場使用次數已滿')};
 /* 地區機制保護：機制怪每回合把 ATK 重設回基準值、首領轉階段直接重設數值。
    1) 重設後重新套用仍有效的百分比降低（163 框架 debuffs163），避免降攻失效或結束時虛高；
    2) 首領轉階段（region75 階段／形態改變）比照既有規則清除減益並正確還原，清除 batch25 標記。 */
 const MARKS=['b25Mine','b25Triggered','b25Fragile','b25Drag','b25PhysVuln','b25Signal','b25SiegeMark','b25Pushed','b25Scratch','b25Analysis'];
 B.marked=e=>MARKS.some(k=>e[k]);
 const epoch=s=>{const m=s?.region75;return m?[m.kind,m.phase,m.form,m.throneBroken,m.bossUid].join('|'):''};
 function rebase(e,stat){const q=e.debuffs163?.[stat];if(!q)return;const p=Math.max(0,...Object.values(q.sources||{}).map(x=>x.percent||0));q.applied=Math.floor((e[stat]||0)*p);e[stat]=Math.max(0,(e[stat]||0)-q.applied)}
 function snap(s){if(!s||!Array.isArray(s.enemies))return null;const rows=new Map();for(const e of s.enemies)if(e.debuffs163||B.marked(e))rows.set(e.uid,{atk:e.atk,def:e.def,res:e.res,tb:e.tacticsBoss,st:(e.statuses?.length||0)+(e.armorReductions?.length||0)+(e.ignite?.length||0)+(e.resReduction?1:0)});return rows.size||s.region75?{epoch:epoch(s),rows}:null}
 function settle(s,z,name){if(!z)return;const changed=epoch(s)!==z.epoch;for(const e of s.enemies){const o=z.rows.get(e.uid);if(!o)continue;const st=(e.statuses?.length||0)+(e.armorReductions?.length||0)+(e.ignite?.length||0)+(e.resReduction?1:0),touched=e.atk!==o.atk||e.def!==o.def||e.res!==o.res||o.st>0&&st===0;const reset=changed&&(e.uid===s.region75?.bossUid||e.boss)&&touched||o.tb!==e.tacticsBoss;if(reset){for(const stat of ['atk','def','res']){const q=e.debuffs163?.[stat];if(!q)continue;if(e[stat]===o[stat])e[stat]=Math.max(0,(e[stat]||0)+(q.applied||0));delete e.debuffs163[stat]}if(e.debuffs163&&!Object.keys(e.debuffs163).length)delete e.debuffs163;for(const k of MARKS)delete e[k];X.emit(s,'b25BossReset',{enemy:e.uid,via:name});continue}for(const stat of ['atk','def','res']){const q=e.debuffs163?.[stat];if(!q||e[stat]===o[stat])continue;if(name==='begin'&&e.mob75&&stat==='atk')rebase(e,stat);else if(o[stat]>0)q.applied=Math.round((q.applied||0)*(e[stat]||0)/o[stat])}}}
 let depth=0;B.guardRegional=()=>{const R75=globalThis.FrontierRegional75;if(!R75||R75.__b25Guard)return!!R75;for(const [name,fn] of Object.entries(R75)){if(typeof fn!=='function')continue;R75[name]=function(...args){const s=args[0],z=!depth&&s&&Array.isArray(s.enemies)?snap(s):null;depth++;let out;try{out=fn.apply(this,args)}finally{depth--}if(z)try{settle(s,z,name)}catch(err){console.warn('b25 guard',name,err)}return out}}Object.defineProperty(R75,'__b25Guard',{value:true});return true};
 B.__settle=settle;B.__snap=snap;
 /* 相容招牌：163 的 X.compatibleCharge 只認 163 時期白名單（其中沒有術師），batch25 全員都是卡牌計數型、非資源型招牌，
    依同一規則（未充滿、未達場次上限）視為相容，否則莫斯提馬技力光環、鞭刃 WHI-03 等「相容招牌 +1 充能」對新幹員永遠不生效。
    163 防禦模組載入後才有 X.compatibleCharge，因此於戰鬥同步時才安裝。 */
 B.guardCompat=()=>{const f=X.compatibleCharge;if(typeof f!=='function'||f.__b25)return;const g=(s,a)=>{if(f(s,a))return true;if(!a||!B.ids?.has(a.operator))return false;const d=globalThis.FrontierOperatorGameV113?.rules?.[a.operator]?.[a.form||'standard'],entry=s?.signatureState?.actors?.[a.uid];if(!d||d.resource||!d.cardCountChargeEligible||!entry)return false;const limit=typeof d.maxBattle==='function'?d.maxBattle(s,a):d.maxBattle??Infinity;if((entry.casts||0)>=limit)return false;const th=typeof d.threshold==='function'?d.threshold(s,a):d.threshold;return(entry.charge||0)<th};Object.defineProperty(g,'__b25',{value:true});X.compatibleCharge=g};
 /* 坎諾特【藥劑噴灑】沉睡寫明「直到下一個敵方階段前無敵」，但地區機制要到 163 敵方階段開始效果（地雷、延遲爆炸等）之後才喚醒，
    本階段醒來行動的敵人在開始時仍無敵：艾拉地雷被消耗卻 0 傷害。敵方階段開始前依同一條件（上一階段以前入睡）先喚醒。
    163 敵方階段各層包裝於載入時完成，因此於戰鬥同步時才安裝在最外層。 */
 B.guardWake=()=>{const f=X.beginEnemyPhase;if(typeof f!=='function'||f.__b25)return;const g=(s,ad)=>{if(s?.region75?.kind==='kanot268')for(const e of s.enemies||[]){const z=e.sleep268;if(!z||!A(e)||!(z.from<s.turn))continue;if(z.targetable===false)e.targetable=false;else delete e.targetable;delete e.sleep268}return f(s,ad)};Object.defineProperty(g,'__b25',{value:true});X.beginEnemyPhase=g};
 const guardSync=X.sync;X.sync=s=>{B.guardRegional();B.guardCurios();B.guardCompat();B.guardWake();return guardSync(s)};
 /* 費用鉤子只在戰鬥中生效：戰鬥外（戰後獎勵、牌組檢視、營地、行商）cardStats 傳入的狀態沒有回合數，
    依戰鬥狀態的減費不適用，且不可在跑圖隊伍資料上建立戰鬥狀態（推進之王 otherCost 曾因此拋錯）。 */
 const inBattle=s=>Number.isFinite(s?.turn);
 B.register=(id,mod)=>{B.ids.add(id);for(const k of ['cost','otherCost']){const f=mod[k];if(typeof f==='function')mod[k]=function(s,...rest){return inBattle(s)?f.call(this,s,...rest):0}}X.register(id,mod)};
 return B;
})();
