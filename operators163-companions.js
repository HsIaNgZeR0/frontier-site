'use strict';
/* Companions live under the owning actor, never in team/loadout/inventory. */
(()=>{
 const X=FrontierOperators163,Q=X.state,L=X.lv,A=X.alive;
 X.pet=(s,a,kind,stats,target)=>{const q=Q(a);q.nextPet=(q.nextPet||0)+1;return{uid:a.uid+':'+kind+':'+q.nextPet,owner:a.uid,companion163:kind,operator:'companion163',id:kind,hp:stats.hp,max:stats.hp,atk:stats.atk,def:stats.def,res:stats.res||0,block:0,target,created:q.nextPet}};
 X.petHeal=(s,a,p,raw)=>{if(!p||!A(p))return 0;const n=Math.min(p.max-p.hp,Math.max(0,Math.floor(raw)));p.hp+=n;X.emit(s,'companionHeal163',{source:a.uid,target:p.uid,amount:n});return n};
 X.petDamage=(s,a,p,t,scale,type,ad,extra={})=>{if(!A(p))return null;const r=X.hit(s,a,t,p.atk*scale,type,ad,{sourceKind:'derived',operator163:p.companion163,companion:p.uid,...extra});if(r?.damage>0){p.lastTarget=t.uid;p.lastHit=s.turn}return r};
 X.petTarget=(s,p)=>X.enemies(s).find(x=>x.uid===p.target)||X.highest(X.enemies(s));
 X.petIntercept=(s,a,p,t,e,limit=1)=>{if(!p||!A(p))return null;if(p.interceptTurn!==s.turn){p.interceptTurn=s.turn;p.intercepts=0}if(p.intercepts>=limit)return null;p.intercepts++;p.lastSource=e.uid;X.emit(s,'companionIntercept163',{source:a.uid,target:t.uid,pet:p.uid,enemy:e.uid});return p};
 const KAL='char_003_kalts';
 function monStats(a){return[{hp:560,atk:140,def:60},{hp:680,atk:170,def:80},{hp:800,atk:200,def:100}][L(a)]}
 function deploy(s,a){Q(a).mon=X.pet(s,a,'mon3tr',monStats(a),null);Q(a).mon.guard=a.uid;delete Q(a).redeploy;}
 function mon(s,a){return A(Q(a).mon)?Q(a).mon:null}
 function med(s,a,p,scale,card=true){if(!p)return 0;let n=a.atk*scale;const q=Q(a);if(L(a)===2&&card&&p.hp/p.max<.5&&q.priorityHealTurn!==s.turn&&p.hp<p.max){q.priorityHealTurn=s.turn;n*=1.25}return X.petHeal(s,a,p,n)}
 function command(s,a,c,hitOrHeal){if(hitOrHeal>0&&Q(a).meltUntil<s.turn&&X.once(a,'monCommand',s.turn))X.charge(s,a,1);else if(hitOrHeal>0&&Q(a).meltUntil==null&&X.once(a,'monCommand',s.turn))X.charge(s,a,1)}
 X.register(KAL,{
  init(s,a){deploy(s,a)},revive(s,a){Q(a).redeploy=s.turn+2},
  validate(s,a,d,p,c,t){if(['KAL-02','KAL-04','KAL-05'].includes(d.id)&&!mon(s,a))throw Error('Mon3tr尚未回歸')},
  endPlayerTurn(s,a,ad){const p=mon(s,a);if(!p)return;const t=X.petTarget(s,p);if(!t)return;const q=Q(a),melt=q.meltUntil>=s.turn,step=s.turn-q.meltStart;const rate=melt?[[1.4,.8],[1.6,.95],[1.8,1.1]][L(a)][Math.min(1,step)]:.35;
   const r=X.petDamage(s,a,p,t,rate,melt?'true':'physical',ad);if(r?.damage>0&&!melt)X.charge(s,a,1);if(melt){const n=[[60,30],[80,40],[100,50]][L(a)][Math.min(1,step)];X.def(s,a,p,n)}
  },
  intercept(s,a,t,e){const p=mon(s,a);if(!p)return null;const guarded=s.team.find(x=>x.uid===p.guard&&A(x))||a;if(guarded.uid!==t.uid)return null;const limit=p.twoInterceptTurn===s.turn?2:1;const result=X.petIntercept(s,a,p,t,e,limit);if(result&&p.firstDefTurn===s.turn&&p.firstPhysicalUsed!==s.turn&&e.damageType==='physical'){p.firstPhysicalUsed=s.turn;p.def+=40;p.extraDef163=40}return result},
  petHit(s,a,p,e,c,r,ad){if(p.extraDef163){p.def-=p.extraDef163;delete p.extraDef163}if(p.hp<=0){const q=Q(a);q.redeploy=s.turn+2;q.meltUntil=0;const charge=s.signatureState?.actors[a.uid];if(charge)charge.charge=0;if(L(a)>=1&&!p.deathSettled){p.deathSettled=true;if(A(e)){X.hit(s,a,e,p.atk*.9,'true',ad,{operator163:'mon3tr-death'});X.control(s,a,e)}}}},
  startPlayerTurn(s,a){if(Q(a).redeploy<=s.turn&&!mon(s,a))deploy(s,a)},
  leave(s,a){if(Q(a).mon)Q(a).mon.hp=0;Q(a).redeploy=null;Q(a).meltUntil=0}
 });
 (window.FrontierOperatorEffectExtensionsV113??=[]).push(({register})=>{
  register('KAL-01','ally',(s,a,t,c)=>{const p=mon(s,a),selected=p&&c.command.companionTarget===p.uid?p:t;const before=selected.hp,rate=selected===p?[1.45,1.55,1.7,c.rank===3&&p.hp/p.max<.5&&X.once(a,'kal01Low',s.turn)?2.15:1.95,1.55][c.rank]:[1.15,1.25,1.35,1.5,1.25][c.rank];const n=selected===p?med(s,a,p,rate):c.heal(t,a.atk*rate,true);if(selected===p)command(s,a,c,n);if(c.rank===4&&n>0){const second=[p,a,...c.allies.slice().sort((x,y)=>x.hp/x.max-y.hp/y.max||String(x.uid).localeCompare(String(y.uid)))].find(x=>x&&x!==selected&&A(x)&&x.hp<x.max);if(second===p)command(s,a,c,med(s,a,p,.65));else if(second)c.heal(second,a.atk*.65)}},{attack:false});
  register('KAL-02','enemy',(s,a,t,c)=>{const p=mon(s,a);let rate=[1.05,1.2,1.35,1.55,1.25][c.rank];if(c.rank===3&&p.lastTarget===t.uid&&p.lastHit===s.turn-1&&X.once(a,'kal02Repeat',s.turn))rate=1.75;p.target=t.uid;const r=X.petDamage(s,a,p,t,rate,'physical',FrontierOperatorDamageV113.create());command(s,a,c,r?.damage||0);if(c.rank===4&&A(t)){t.nextSingleDamageReduction=Math.max(t.nextSingleDamageReduction||0,t.boss?.15:.25);t.monSuppress163={until:s.turn+1}}});
  register('KAL-03','ally',(s,a,t,c)=>{const p=mon(s,a),rate=[1,1.15,1.3,1.5,1.2][c.rank],def=[90,100,110,130,110][c.rank];c.heal(a,a.atk*rate);X.def(s,a,a,def);if(p){p.guard=t.uid;command(s,a,c,med(s,a,p,rate));X.def(s,a,p,def);if(c.rank===3)p.firstDefTurn=s.turn;if(c.rank===4)p.twoInterceptTurn=s.turn}},{attack:false});
  register('KAL-04','enemies',(s,a,t,c)=>{const p=mon(s,a),es=[t,...c.enemies.filter(e=>e!==t&&A(e)).sort((x,y)=>y.hp-x.hp||String(x.uid).localeCompare(String(y.uid)))].slice(0,3);p.target=t.uid;const rate=[.85,.95,1.05,es.length===3?1.25:1.1,.95][c.rank];let hit=0;for(const e of es)hit+=X.petDamage(s,a,p,e,rate,'physical',FrontierOperatorDamageV113.create())?.damage||0;command(s,a,c,hit);if(c.rank===4)med(s,a,p,.85)});X.caps.set('KAL-04',3);
  register('KAL-05','enemy',(s,a,t,c)=>{const p=mon(s,a),q=Q(a);let rate=[1.2,1.35,1.5,1.7,1.35][c.rank];if(c.rank===3&&q.meltUntil>=s.turn&&X.once(a,'kal05Melt',s.turn))rate=2;p.target=t.uid;const r=X.petDamage(s,a,p,t,rate,'true',FrontierOperatorDamageV113.create());command(s,a,c,r?.damage||0);if(c.rank===4)med(s,a,p,.65)},{damageType:'true'});
 });
 (window.FrontierOperatorSignatureExtensionsV113??=[]).push(defs=>{defs[KAL]={standard:{id:'signature:'+KAL+':standard',name:'指令・熔毀',type:'true',threshold:(s,a)=>[5,5,4][L(a)],cost:2,maxBattle:1,validate(s,a){if(!mon(s,a))throw Error('Mon3tr尚未回歸')},execute(s,a){Q(a).meltStart=s.turn;Q(a).meltUntil=s.turn+1}}}});
})();
