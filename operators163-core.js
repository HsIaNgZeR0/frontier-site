'use strict';
/* Pure battle-state extensions. Values here are in current battle units, already x10.
   Never execute text descriptions. Submodules author their own rules. */
window.FrontierOperators163=(()=>{
 const modules=new Map(),caps=new Map(),secondaries=new Map();
 const alive=x=>!!x&&x.hp>0&&!x.exited;
 const enemies=s=>s.enemies.filter(x=>alive(x)&&x.targetable!==false&&!x.sleep163);
 const allies=s=>s.team.filter(alive);
 const lv=a=>Math.max(0,Math.min(2,a.elite||0));
 const v=(xs,i)=>xs[Math.min(xs.length-1,i)]||0;
 function state(a){return a.o163??={version:1,used:{}}}
 function once(a,key,turn){const q=state(a);if(q.used[key]===turn)return false;q.used[key]=turn;return true}
 function receipt(s,key){s.receipts163??={};if(s.receipts163[key])return false;s.receipts163[key]=true;return true}
 function emit(s,type,fields={}){s.events??=[];s.events.push({type,sourceKind:'operator163',turn:s.turn,...fields})}
 function highest(xs){return xs.slice().sort((a,b)=>b.hp-a.hp||String(a.uid).localeCompare(String(b.uid)))[0]}
 function lowest(xs){return xs.slice().sort((a,b)=>a.hp/a.max-b.hp/b.max||String(a.uid).localeCompare(String(b.uid)))[0]}
 function hit(s,a,t,raw,type='physical',ad,meta={}){if(!alive(a)||!alive(t)||t.targetable===false||t.sleep163&&!meta.allowSleep)return null;const adapter=s.operatorVersion===113&&globalThis.FrontierOperatorGameV113?.adapters?FrontierOperatorGameV113.adapters(!!s.operatorMetricsPreview):ad;return adapter.damage(s,a,t,raw,type,{sourceKind:'delayed',chargeEligible:false,...meta})}
 function heal(s,a,t,amount,ad,meta={}){if(!alive(t))return 0;return ad.heal(s,a,t,Math.floor(amount),{sourceKind:'talent',direct:false,...meta})}
 function breakOne(t){if(t.action?.breakable&&t.action?.breakWindow){t.action.breakProgress=Math.min(t.action.breakRequired,(t.action.breakProgress||0)+1);if(t.action.breakProgress>=t.action.breakRequired)t.breakWeakness=.15;return true}return false}
 function control(s,a,t){if(!alive(t))return;if(breakOne(t))return;if(!t.boss&&!t.elite&&!t.immuneStun){t.skipNextOrdinaryAction=true;t.statuses??=[];t.statuses.push({id:'stun',stacks:1,source:a.uid,expiresEnemyPhase:s.turn})}}
 function bind(s,a,t){if(!alive(t)||breakOne(t))return;if(!t.boss&&!t.elite&&!t.immuneBind){t.skipNextControllableAction=true;t.statuses??=[];t.statuses.push({id:'bind',source:a.uid,stacks:1,expiresEnemyPhase:s.turn})}}
 function guard(s,a,t){t.guard={source:a.uid,remaining:1,expiresEnemyPhase:s.turn}}
 function buff(s,a,filter,amount,extra={}){s.cardBuffs??=[];if(extra.group)s.cardBuffs=s.cardBuffs.filter(b=>b.source!==a.uid||b.group!==extra.group);s.cardBuffs.push({source:a.uid,filter,amount,remaining:1,...extra})}
 function def(s,a,t,amount){const q=state(t);q.def??={base:t.def,by:{},turn:s.turn};if(q.def.turn!==s.turn)throw Error('Unsettled defense modifier');q.def.by[a.uid]=Math.max(q.def.by[a.uid]||0,amount);t.def=q.def.base+Object.values(q.def.by).reduce((a,b)=>a+b,0)}
 function charge(s,a,n){const entry=s.signatureState?.actors?.[a.uid];if(!entry)return;const d=window.FrontierOperatorGameV113?.rules[a.operator]?.[a.form||'standard'];if(!d)return;const threshold=typeof d.threshold==='function'?d.threshold(s,a):d.threshold;entry.charge=Math.min(threshold,entry.charge+n)}
 function seed(s,a,key){const str=[s.enemies.map(x=>x.uid).join(','),a.uid,s.turn,key].join('|');let h=2166136261;for(const x of str){h^=x.charCodeAt(0);h=Math.imul(h,16777619)}return (h>>>0)/4294967296}
 function register(id,module){if(modules.has(id))throw Error('Duplicate operator extension '+id);modules.set(id,module)}
 function sync(s){for(const a of s.team){const m=modules.get(a.operator);if(!m)continue;const q=state(a);if(!q.initialized){q.initialized=true;m.init?.(s,a)}if(!alive(a)){q.ownerDead=true;m.leave?.(s,a)}else{if(q.ownerDead){q.ownerDead=false;m.revive?.(s,a)}m.sync?.(s,a)}}}
 function phase(s,name,ad){sync(s);const key=name+':'+s.turn;if(!receipt(s,key))return s;if(name==='startPlayerTurn')for(const a of s.team.flatMap(a=>[a,a.o163?.mon,a.o163?.beast,...(a.o163?.tentacles||[])].filter(Boolean))){const q=a.o163;if(q?.def){a.def=q.def.base;delete q.def}}for(const a of s.team)if(alive(a))modules.get(a.operator)?.[name]?.(s,a,ad);return s}
 const api={modules,register,alive,enemies,allies,lv,v,state,once,receipt,emit,highest,lowest,hit,heal,control,bind,breakOne,guard,buff,def,charge,seed,
  sync,postSync(s){for(const a of allies(s))modules.get(a.operator)?.postSync?.(s,a);api.refreshAuras?.(s)},defenseBonus:(s,a,e,c)=>modules.get(a.operator)?.defenseBonus?.(s,a,e,c)||0,endPlayerTurn:(s,ad)=>phase(s,'endPlayerTurn',ad),beginEnemyPhase:(s,ad)=>phase(s,'beginEnemyPhase',ad),startPlayerTurn:(s,ad)=>phase(s,'startPlayerTurn',ad),endEnemyPhase:(s,ad)=>phase(s,'endEnemyPhase',ad),
  cost:(s,a,d)=>{if(!a)return 0;let n=modules.get(a.operator)?.cost?.(s,a,d)||0;for(const observer of allies(s)){const extra=modules.get(observer.operator)?.otherCost?.(s,observer,a,d)||0;n=n<0&&extra<0?Math.min(n,extra):n+extra}return n},
  retarget(s,a,e){if(!a)return a;const unavailable=x=>modules.get(x.operator)?.untargetable?.(s,x),hidden=x=>modules.get(x.operator)?.isCamouflage?.(s,x)||x.supportCamouflage163>=s.turn;if(unavailable(a))return allies(s).find(x=>x!==a&&!unavailable(x))||null;if(e.ignoreCamouflage||e.forcedTarget||e.special?.due<=s.turn||!hidden(a))return a;return allies(s).find(x=>x!==a&&!unavailable(x)&&!hidden(x))||a},
  validate(s,a,d,p,c,t){try{return modules.get(a.operator)?.validate?.(s,a,d,p,c,t)}catch(error){if(error?.constructor===Error)error.operator163Eligibility=true;throw error}},
  targetCount:(id,stage,a,s)=>{const cap=caps.get(id);return typeof cap==='function'?cap(stage,a,s):Array.isArray(cap)?cap[['M0','M1','M2','M3A','M3B'].indexOf(stage)]:cap},
  secondary:(id,stage)=>{const p=secondaries.get(id);return typeof p==='function'?p(stage):p},caps,secondaries,
  afterIncoming(s,a,e,c,r,ad){if(a.companion163){const owner=s.team.find(x=>x.uid===a.owner);if(owner)modules.get(owner.operator)?.petHit?.(s,owner,a,e,c,r,ad);api.afterAnyIncoming?.(s,a,e,c,r,ad);return}modules.get(a.operator)?.afterIncoming?.(s,a,e,c,r,ad);api.afterAnyIncoming?.(s,a,e,c,r,ad)},
  intercept(s,a,e,c,ad){if(c.single!==true||c.special===true||c.interceptable!==true)return null;for(const kind of ['char_003_kalts','char_476_blkngt','char_110_deepcl'])for(const owner of allies(s).filter(x=>x.operator===kind)){const pet=modules.get(kind)?.intercept?.(s,owner,a,e,c,ad);if(pet)return pet}return null},
  incomingAdjustment(s,a,e,c,raw,ad){raw=api.evade163?.(s,a,e,c,raw)??raw;if(a.nextPetReduction163&&raw>0){raw=Math.floor(raw*(1-a.nextPetReduction163));delete a.nextPetReduction163}raw=modules.get(a.operator)?.incomingAdjustment?.(s,a,e,c,raw,ad)??raw;return api.shareDamage?.(s,a,e,c,raw)??raw},
  beforeIncoming(s,a,e,c,ad){return modules.get(a.operator)?.beforeIncoming?.(s,a,e,c,ad)},
  afterCard(s,a,d,p,c,command){modules.get(a.operator)?.afterCard?.(s,a,d,p,c,command);for(const observer of s.team)if(alive(observer))modules.get(observer.operator)?.observeCard?.(s,observer,a,d,p,c,command)},
  healAllowed:(s,a,t,meta)=>modules.get(t.operator)?.healAllowed?.(s,a,t,meta)!==false
 };
 (window.FrontierOperatorAfterCardV113??=[]).push((...args)=>api.afterCard(...args));return api;
})();
