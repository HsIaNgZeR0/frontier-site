'use strict';
(()=>{
 const X=FrontierOperators163,Q=X.state,L=X.lv,A=X.alive,APR='char_365_aprl',LUN='char_4014_lunacu';
 const sig=(s,a)=>Q(a).ambushUntil>=s.turn;
 const lowDef=(s,t)=>t.def===Math.min(...X.enemies(s).map(x=>x.def||0));
 function enter(s,a){const q=Q(a);q.window=s.turn;q.lastEntry=s.turn;q.nextEntry=s.turn+[3,2,2][L(a)];q.camouflage=s.turn}
 function advance(s,a,key,cap){const q=Q(a);if(q.window===s.turn||q.advanceTurn===s.turn||(q[key]||0)>=cap)return false;const next=Math.max(s.turn+1,(q.lastEntry||1)+2,q.nextEntry-1);if(next>=q.nextEntry)return false;q.nextEntry=next;q[key]=(q[key]||0)+1;q.advanceTurn=s.turn;return true}
 function shot(s,a,t,c,scale,extra={}){const q=Q(a);let plus=0;if(a.operator===APR){if(q.window===s.turn&&q.firstShot!==s.turn)plus+=.2;if(q.nextShot?.turn===s.turn&&q.firstShot!==s.turn)plus+=q.nextShot.amount}else {if(sig(s,a)&&L(a)===2&&q.firstShot!==s.turn)plus+=.1;if(q.nextBoost?.until>=s.turn)plus+=q.nextBoost.amount;}
  const result=c.damage(t,scale+plus,0,'physical',{...extra,ignoreDef:(extra.ignoreDef||0)+(q.ignoreUntil>=s.turn?q.ignoreDef||0:0)});
  if(result?.damage>0){q.firstShot=s.turn;if(a.operator===LUN)delete q.nextBoost;if(a.operator===APR&&q.ignoreUntil>=s.turn){delete q.ignoreUntil;delete q.ignoreDef}if(a.operator===LUN){if(sig(s,a)&&q.discountTurn!==s.turn)q.discountTurn=s.turn;if(q.nextKillDraw?.until>=s.turn&&result?.hp<=0){c.draw(1);delete q.nextKillDraw}if(sig(s,a)&&result?.hp<=0&&!q.ambushKill){q.ambushKill=true;q.killTurn=s.turn;q.camouflage=q.ambushUntil}}}return result}
 X.register(APR,{init(s,a){const q=Q(a);q.window=1;q.lastEntry=1;q.nextEntry=[4,3,3][L(a)]},startPlayerTurn(s,a){if(Q(a).nextEntry<=s.turn)enter(s,a)},isCamouflage:(s,a)=>Q(a).window===s.turn||Q(a).camouflage>=s.turn,
  cost(s,a,d){return L(a)===2&&Q(a).window===1&&s.turn===1&&d.cost===2&&FrontierTacticsData.cards[d.id]?.kind==='attack'&&!Q(a).initialDiscount?-1:0},afterCard(s,a,d){if(L(a)===2&&s.turn===1&&d.cost===2&&FrontierTacticsData.cards[d.id]?.kind==='attack')Q(a).initialDiscount=true}
 });
 X.register(LUN,{isCamouflage:(s,a)=>Q(a).camouflage>=s.turn||L(a)>=1&&!sig(s,a),cost(s,a,d){return sig(s,a)&&d.id!=='LUN-03'&&d.cost>=2&&Q(a).discountTurn!==s.turn?-1:0}});
 (window.FrontierOperatorEffectExtensionsV113??=[]).push(({register})=>{
  register('APR-01','enemy',(s,a,t,c)=>{if(shot(s,a,t,c,[1.15,1.3,1.45,Q(a).window===s.turn?1.75:1.55,1.35][c.rank])?.damage>0&&c.rank===4)advance(s,a,'apr01Advance',2)});
  register('APR-02','enemy',(s,a,t,c)=>{if(shot(s,a,t,c,[.85,.95,1.1,1.25,1.05][c.rank])?.damage>0){Q(a).nextShot={turn:s.turn+1,amount:[.1,.15,.2,.25,.15][c.rank]};if(c.rank===4&&Q(a).window===s.turn&&X.once(a,'apr02draw',s.turn))c.drawDiscard(1,1)}});
  register('APR-03','self',(s,a,t,c)=>{c.shield(a,[60,75,90,120,75][c.rank]);advance(s,a,'apr03Advance',[1,1,2,2,2][c.rank]);if(c.rank===4)c.drawDiscard(1,1)},{attack:false});
  register('APR-04','enemy',(s,a,t,c)=>{shot(s,a,t,c,[.95,1.05,1.2,Q(a).window===s.turn?1.55:1.35,1.1][c.rank]);if(Q(a).window===s.turn||c.rank===4&&X.once(a,'apr04Camo','battle'))Q(a).camouflage=s.turn});
  register('APR-05','enemy',(s,a,t,c)=>{shot(s,a,t,c,[1.75,1.9,2.05,2.2,1.9][c.rank],{ignoreDef:c.rank===3&&Q(a).window===s.turn?60:0});if(c.rank===4&&Q(a).window===s.turn&&!A(t)){const other=c.enemies.filter(e=>e!==t&&A(e)).sort((a,b)=>a.hp-b.hp||String(a.uid).localeCompare(String(b.uid)))[0];if(other)c.damage(other,1,0,'physical')}});
  register('LUN-01','enemy',(s,a,t,c)=>{const out=shot(s,a,t,c,[1.1,1.2,1.3,lowDef(s,t)?1.55:1.4,1.25][c.rank]);if(c.rank===4&&out?.damage>0&&A(t)){t.intentRevealed=true;if(X.once(a,'lun01Draw',s.turn))c.drawDiscard(1,1)}});
  register('LUN-02','enemy',(s,a,t,c)=>{shot(s,a,t,c,[1.65,1.8,1.95,2.1,1.85][c.rank]);Q(a).nextBoost={until:s.turn+1,amount:[.15,.2,.25,.3,.25][c.rank]};if(c.rank===4)Q(a).nextKillDraw={until:s.turn+1}});
  register('LUN-03','self',(s,a,t,c)=>{Q(a).camouflage=s.turn+(c.rank===4?1:0);c.drawDiscard([1,1,2,2,1][c.rank],1);if(c.rank===3){Q(a).ignoreDef=30;Q(a).ignoreUntil=s.turn+1}},{attack:false});
  register('LUN-04','enemy',(s,a,t,c)=>{shot(s,a,t,c,[1.85,2,2.15,lowDef(s,t)&&t.hp/t.max<.5?2.55:2.3,2.05][c.rank]);if(c.rank===4&&!A(t))Q(a).camouflage=s.turn+1});
  register('LUN-05','enemy',(s,a,t,c)=>{const improved=c.rank===3&&sig(s,a)&&Q(a).killTurn===s.turn&&Q(a).lun05Boost!==s.turn;const out=shot(s,a,t,c,[1.05,1.15,1.25,improved?1.55:1.35,1.2][c.rank]);if(improved)Q(a).lun05Boost=s.turn;if(c.rank===4&&out?.damage>0&&!Q(a).ambushUsed&&X.once(a,'lun05Charge','battle'))X.charge(s,a,1)});
 });
 (window.FrontierOperatorSignatureExtensionsV113??=[]).push(defs=>{
  const charge=(s,a,e)=>e.type==='ordinaryCardPlayed'&&e.actor===a.uid&&e.attack&&e.hitTargets?.length?1:0;
  defs[APR]={standard:{id:'signature:'+APR+':standard',name:'獵手就位',type:'physical',threshold:(s,a)=>[4,4,3][L(a)],cost:1,maxBattle:2,cardCountChargeEligible:true,onOrdinaryEvent:charge,validate(s,a){if(Q(a).lastEntry===s.turn-1)throw Error('需間隔一回合才能再次施放')},execute(s,a){enter(s,a);Q(a).ignoreDef=[30,40,50][L(a)];Q(a).ignoreUntil=s.turn}}};
  defs[LUN]={standard:{id:'signature:'+LUN+':standard',name:'暗影伏擊',type:'physical',threshold:(s,a)=>[4,4,3][L(a)],cost:2,maxBattle:1,cardCountChargeEligible:true,onOrdinaryEvent:charge,validate(){},execute(s,a){const q=Q(a);q.ambushUsed=true;q.ambushUntil=s.turn+1;q.ambushKill=false;q.camouflage=s.turn}}};
 });
})();
