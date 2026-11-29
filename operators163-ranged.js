'use strict';
(()=>{
 const X=FrontierOperators163,Q=X.state,L=X.lv,A=X.alive,HOL='char_1013_chen2',RAY='char_4117_ray',LEM='char_4193_lemuen';
 function shallow(s,a,t,pct,until=s.turn){t.shallow163={owner:a.uid,until};X.reduce(s,a,t,'def',pct,until,'shallow')}
 function scatter(s,a,t,c,rate,sideRate=rate){const q=Q(a),active=q.holidayUntil>=s.turn&&q.ammo>0,pre=new Set(c.enemies.filter(e=>e.shallow163?.until>=s.turn).map(e=>e.uid));if(active){rate=[.9,1,1.1][L(a)];sideRate=rate;if(L(a)>=1&&q.savedTurn!==s.turn&&X.seed(s,a,c.command.id+':ammo')<[0,.2,.25][L(a)])q.savedTurn=s.turn;else q.ammo--;}
  const bonus=L(a)===2&&pre.size&&q.scatterTurn!==s.turn?.1:0;q.scatterTurn=s.turn;const es=[t,...c.enemies.filter(e=>e!==t&&A(e)).sort((a,b)=>b.hp-a.hp||String(a.uid).localeCompare(String(b.uid)))].slice(0,3);for(let i=0;i<es.length;i++){const e=es[i];for(let n=0;n<(i?1:2)&&A(e);n++)c.damage(e,(i?sideRate:rate)+bonus,0,'physical');if(active){if(pre.has(e.uid)&&X.once(a,'holBreak:'+e.uid,s.turn))X.breakOne(e);if(A(e))shallow(s,a,e,.2)}}if(active&&q.ammo<=0)q.holidayUntil=0;return es}
 function holSingle(s,a,t,c,rate){if(Q(a).holidayUntil>=s.turn&&Q(a).ammo>0){scatter(s,a,t,c,rate);return}for(let i=0;i<2&&A(t);i++)c.damage(t,rate,0,'physical')}
 X.register(HOL,{
  cost(s,a,d){return Q(a).discountTurn===s.turn&&(d.id==='HOL-02'||d.id==='HOL-05')&&d.cost>=2?-1:0},
  afterCard(s,a,d){if(['HOL-02','HOL-05'].includes(d.id)&&Q(a).discountTurn===s.turn)delete Q(a).discountTurn},
  observeCard(s,a,other,d,p,c){if(other===a||other.operator===RAY||other.profession!=='狙擊'||L(a)<1||Q(a).otherSaveTurn===s.turn)return;const old=c.before.team.find(x=>x.uid===other.uid)?.resources?.ammo,now=other.resources?.ammo;if(Number.isFinite(old)&&Number.isFinite(now)&&old>now){Q(a).otherSaveTurn=s.turn;if(X.seed(s,a,c.command.id+':other-ammo')<[0,.15,.2][L(a)])other.resources.ammo++}}
 });
 const cap=a=>[2,3,4][L(a)];function load(a,n){Q(a).ammo=Math.min(cap(a),Math.max(0,(Q(a).ammo||0)+n));a.resources??={};a.resources.hunterAmmo=Q(a).ammo}
 function refund(s,a){const p=Q(a).sandbeast;if(p){load(a,Math.min(p.limit,p.spent));delete Q(a).sandbeast}}
 function rayHit(s,a,t,c,rate){const q=Q(a),before=q.ammo;load(a,-1);q.attackTurn=s.turn;let bonus=0;const pet=q.sandbeast;if(pet?.target===t.uid&&pet.until>=s.turn){if(!pet.first)bonus+=.15+(pet.extra||0);}
  if(L(a)===2){if(q.chain&&q.chain.target!==t.uid)delete q.chain;const chain=q.chain;if(chain?.target===t.uid&&chain.turn>=s.turn-1){bonus+=Math.min(.2,chain.count*.1)}}
  let sig=false;if(q.lightTurn===s.turn&&(q.lightShots||0)<2){q.lightShots=(q.lightShots||0)+1;rate=[1.75,2,2.3][L(a)];sig=true}
  const r=c.damage(t,rate+bonus,0,'physical',{ignoreDef:q.ignoreTurn===s.turn?35:0});if(q.ignoreTurn===s.turn)delete q.ignoreTurn;
  if(r?.damage>0){if(pet?.target===t.uid&&pet.until>=s.turn){pet.first=true;pet.spent++}if(L(a)===2){const old=q.chain;q.chain={target:t.uid,count:old?.target===t.uid&&old.turn>=s.turn-1?old.count+1:1,turn:s.turn}}}if(sig&&r?.damage>0&&X.once(a,'raySigBind',s.turn))X.bind(s,a,t);if(sig&&r?.hp<=0&&!q.sigKillCharge){q.sigKillCharge=true;q.refundCharge=s.turn}return{...r,ammoBefore:before}
 }
 X.register(RAY,{
  init(s,a){load(a,cap(a));if(L(a)>=1){const t=X.enemies(s)[0];if(t)Q(a).sandbeast={target:t.uid,until:1,limit:1,spent:0,first:false}}},
  validate(s,a,d,p){if(p.attack&&(Q(a).ammo||0)<=0)throw Error('職分彈倉已空，請先裝填')},
  startPlayerTurn(s,a){const q=Q(a);if(q.lightPrepare===s.turn){load(a,cap(a));q.lightTurn=s.turn;q.lightShots=0;q.sigKillCharge=false}if(s.turn>1&&q.attackTurn!==s.turn-1)load(a,2);if(q.chain&&q.chain.turn<s.turn-1)delete q.chain},
  endPlayerTurn(s,a){const q=Q(a);if(q.sandbeast?.until<=s.turn)refund(s,a);if(q.refundCharge===s.turn){X.charge(s,a,1);delete q.refundCharge}},
  leave(s,a){delete Q(a).sandbeast}
 });
 function wanted(s,a){const q=Q(a);const existing=s.enemies.find(e=>e.uid===q.wanted&&A(e)&&e.targetable!==false);if(existing)return existing;const e=X.enemies(s).filter(e=>e.boss||e.elite).sort((a,b)=>Number(!!b.boss)-Number(!!a.boss)||b.hp-a.hp||String(a.uid).localeCompare(String(b.uid)))[0];q.wanted=e?.uid;return e}
 function accurate(s,a,t,raw,ad,kind){const before=t.evasion;t.evasion=0;try{return X.hit(s,a,t,raw,'physical',ad,{operator163:kind,ignoreEvasion:true})}finally{t.evasion=before}}
 X.register(LEM,{
  init(s,a){if(L(a)>=1)wanted(s,a)},
  validate(s,a,d,p,c,t){const q=Q(a);if(d.id==='LEM-02'&&!t.boss&&!t.elite)throw Error('通緝只可指定精英或首領');if(d.id==='LEM-03'&&(t.uid!==q.wanted||q.aim))throw Error(q.aim?'已有一發等待結算的瞄準':'請指定通緝者')},
  startPlayerTurn(s,a,ad){const q=Q(a);if(L(a)===2&&s.turn>=3&&!q.talent){q.talent=true;a.atk=Math.floor(a.atk*1.1);if(q.warrantUntil>=s.turn)q.warrantAmmo++}if(L(a)>=1)wanted(s,a);if(q.aim&&q.aim.turn<=s.turn){const aim=q.aim;delete q.aim;const t=s.enemies.find(e=>e.uid===aim.target&&A(e)&&e.targetable!==false&&!e.sleep163);if(t){const r=accurate(s,a,t,a.atk*aim.rate,ad,'aimed-shot');if(r?.damage>0)X.charge(s,a,1);}else if(aim.refund&&!q.refundUsed){q.refundUsed=true;s.energy=Math.min(10,s.energy+1)}}},
  endPlayerTurn(s,a,ad){const q=Q(a);for(const bomb of q.bombs||[]){if(bomb.turn!==s.turn)continue;const main=s.enemies.find(e=>e.uid===bomb.target&&A(e)&&e.targetable!==false&&!e.sleep163);if(!main)continue;const r=X.hit(s,a,main,bomb.atk*bomb.main,'physical',ad,{operator163:'explosive-main'});if(r?.damage>0)X.charge(s,a,1);for(const e of X.enemies(s).filter(e=>e!==main).sort((a,b)=>b.hp-a.hp||String(a.uid).localeCompare(String(b.uid))).slice(0,2))X.hit(s,a,e,bomb.atk*bomb.side,'physical',ad,{operator163:'explosive-side'})}q.bombs=(q.bombs||[]).filter(b=>b.turn>s.turn)},
  leave(s,a){delete Q(a).aim;Q(a).bombs=[];if(Q(a).talent){a.atk=Math.round(a.atk/1.1);Q(a).talent=false}}
 });
 (window.FrontierOperatorEffectExtensionsV113??=[]).push(({register})=>{
  register('HOL-01','enemy',(s,a,t,c)=>{const had=t.shallow163?.until>=s.turn;holSingle(s,a,t,c,[.55,.65,.75,.85,.65][c.rank]);if(c.rank===4&&had&&X.once(a,'hol01break',s.turn))X.breakOne(t)});
  register('HOL-02','enemies',(s,a,t,c)=>scatter(s,a,t,c,[.6,.7,.8,.95,.8][c.rank],c.rank===4&&c.enemies.length>=3?.9:[.6,.7,.8,.95,.8][c.rank]));X.caps.set('HOL-02',3);
  register('HOL-03','enemy',(s,a,t,c)=>{for(const e of[t,...(c.rank===4?c.enemies.filter(e=>e!==t&&A(e)).slice(0,1):[])])shallow(s,a,e,[.1,.15,.2,.25,.15][c.rank],s.turn+(c.rank===4?0:1));if(c.rank===3)X.breakOne(t)},{attack:false});
  register('HOL-04','self',(s,a,t,c)=>{const q=Q(a);const shouldRetain=c.rank===3&&q.holidayUntil>=s.turn&&!q.resupplyUsed&&q.ammo<[3,3,4][L(a)];c.drawDiscard([1,2,2,2,1][c.rank],1,shouldRetain?{mayRetainDrawn:'any'}:{});if(q.holidayUntil>=s.turn&&!q.resupplyUsed&&q.ammo<[3,3,4][L(a)]){q.ammo++;q.resupplyUsed=true;if(c.rank===4)q.discountTurn=s.turn;}},{attack:false});
  register('HOL-05','enemies',(s,a,t,c)=>{const before=new Set(c.enemies.filter(e=>e.shallow163?.until>=s.turn).map(e=>e.uid));const es=scatter(s,a,t,c,[.75,.85,.95,1.05,.9][c.rank]);for(const e of es)if(A(e)){shallow(s,a,e,c.rank===3?.2:.15);if(c.rank===4&&before.has(e.uid)&&X.once(a,'hol05break:'+e.uid,s.turn))X.breakOne(e)}});X.caps.set('HOL-05',3);
  register('RAY-01','enemy',(s,a,t,c)=>{const q=Q(a),n=q.ammo;const r=rayHit(s,a,t,c,[1.15,1.3,1.45,q.sandbeast?.target===t.uid?1.85:1.65,1.45][c.rank]);if(c.rank===4&&n===1&&r?.damage>0&&X.once(a,'rayDraw',s.turn))c.drawDiscard(1,1)});
  register('RAY-02','self',(s,a,t,c)=>{load(a,[1,2,2,3,2][c.rank]);if(c.rank===4)Q(a).ignoreTurn=s.turn},{attack:false});
  register('RAY-03','enemy',(s,a,t,c)=>{rayHit(s,a,t,c,[1.55,1.7,1.85,2.1,1.8][c.rank]);if(c.rank===3)X.breakOne(t);if(c.rank===4)X.bind(s,a,t)});
  register('RAY-04','enemy',(s,a,t,c)=>{refund(s,a);Q(a).sandbeast={target:t.uid,until:s.turn+(c.rank===4?2:1),limit:[1,1,2,2,1][c.rank],spent:0,first:false,extra:c.rank===3?.25:0}},{attack:false});
  register('RAY-05','enemy',(s,a,t,c)=>{const q=Q(a),full=q.ammo===cap(a);const hit=rayHit(s,a,t,c,[1.85,2,2.1,2.3,2.1][c.rank]+(full?[.25,.3,.35,.45,.25][c.rank]:0));if(c.rank===4&&hit?.damage>0&&q.sandbeast?.target===t.uid&&X.once(a,'rayDoubleRefund','battle'))q.sandbeast.spent++});
  register('LEM-01','enemy',(s,a,t,c)=>{const low=t.def===Math.min(...c.enemies.map(x=>x.def||0));c.damage(t,[1.05,1.2,1.35,low?1.6:1.5,1.25][c.rank],0,'physical');if(c.rank===4&&Q(a).wanted===t.uid&&X.once(a,'lemDraw',s.turn))c.drawDiscard(1,1)});
  register('LEM-02','enemy',(s,a,t,c)=>{const q=Q(a),old=q.wanted;q.wanted=t.uid;c.damage(t,[.65,.75,.85,1.05,.8][c.rank],0,'physical');if(c.rank===4&&old!==t.uid)q.quickTurn=s.turn});
  register('LEM-03','enemy',(s,a,t,c)=>{const q=Q(a);let quick=[1.55,1.7,1.85,1.9,2][c.rank],aim=[2.35,2.55,2.75,3.05,2.6][c.rank];if(q.aimBonus?.until>=s.turn){aim+=q.aimBonus.amount;delete q.aimBonus}if(q.warrantUntil>=s.turn&&q.warrantAmmo>0&&q.warrantTurn!==s.turn){q.warrantAmmo--;q.warrantTurn=s.turn;quick+=.25;aim+=.5}let lethal=false;if(!c.command.forecast163){const next=c.preview163({forecast163:true});lethal=(next.enemies.find(e=>e.uid===t.uid)?.hp??1)<=0;}const force=q.quickTurn===s.turn&&c.command.mode==='quick';if(c.command.forecast163||lethal||force){const old=t.evasion;t.evasion=0;try{c.damage(t,quick,0,'physical',{ignoreEvasion:true})}finally{t.evasion=old}}else q.aim={target:t.uid,turn:s.turn+1,rate:aim,refund:c.rank===4};if(q.quickTurn===s.turn)delete q.quickTurn});
  register('LEM-04','enemy',(s,a,t,c)=>{const was=Q(a).wanted===t.uid;c.damage(t,[1.4,1.55,1.7,1.85,1.6][c.rank],0,'physical');if(was){const e=X.highest(c.enemies.filter(e=>e!==t&&A(e)));if(e)c.damage(e,[.6,.7,.8,1,.75][c.rank],0,'physical')}if(c.rank===4&&A(t))X.breakOne(t)});
  register('LEM-05','enemy',(s,a,t,c)=>{const q=Q(a);(q.bombs??=[]).push({target:t.uid,turn:s.turn,atk:a.atk,main:[1.65,1.85,2,2.3,1.85][c.rank],side:[.55,.65,.75,.85,.85][c.rank]});if(c.rank===4&&q.wanted===t.uid)q.aimBonus={until:s.turn+1,amount:.35}});
 });
 (window.FrontierOperatorSignatureExtensionsV113??=[]).push(defs=>{
  const charge=(s,a,e)=>e.type==='ordinaryCardPlayed'&&e.actor===a.uid&&e.attack&&e.hitTargets?.length?1:0;
  defs[HOL]={standard:{id:'signature:'+HOL+':standard',name:'假日風暴',type:'physical',threshold:4,cost:2,maxBattle:1,cardCountChargeEligible:true,onOrdinaryEvent:charge,validate(){},execute(s,a){Q(a).ammo=[3,3,4][L(a)];Q(a).holidayUntil=s.turn+2}}};
  defs[RAY]={standard:{id:'signature:'+RAY+':standard',name:'尋見光明',type:'physical',threshold:(s,a)=>[4,4,3][L(a)],cost:2,maxBattle:2,cardCountChargeEligible:true,onOrdinaryEvent:(s,a,e)=>Q(a).lightPrepare>=s.turn||Q(a).lightTurn>=s.turn?0:charge(s,a,e),validate(){},execute(s,a){Q(a).lightPrepare=s.turn+1;a.attackLockedTurn=s.turn}}};
  defs[LEM]={standard:{id:'signature:'+LEM+':standard',name:'正式追緝',type:'physical',threshold:(s,a)=>[4,4,3][L(a)],cost:2,maxBattle:1,cardCountChargeEligible:true,onOrdinaryEvent:charge,validate(){},execute(s,a){Q(a).warrantUntil=s.turn+2;Q(a).warrantAmmo=2+(Q(a).talent?1:0)}}};
 });
})();
