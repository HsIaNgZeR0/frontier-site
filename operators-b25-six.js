'use strict';
/* batch25 六星：伊芙利特、夜鶯、推進之王、黑、赫拉格、麥哲倫、異客、艾拉、歌蕾蒂婭、莫斯提馬。 */
(()=>{
 const B=FrontierOperatorsB25,X=B.X,Q=B.Q,L=B.L,A=B.A,T=B.T,E=B.E;
 const effects=[],sigs={};
 const reg=(...args)=>effects.push(args);
 const hitCharge=(s,a,e)=>e.type==='ordinaryCardPlayed'&&e.actor===a.uid&&e.attack&&e.hitTargets?.length?1:0;
 const playCharge=(s,a,e)=>e.type==='ordinaryCardPlayed'&&e.actor===a.uid?1:0;
 const sig=(id,name,type,threshold,cost,maxBattle,extra)=>{sigs[id]={standard:{id:'signature:'+id+':standard',name,type,threshold:(s,a)=>E(a,threshold),cost,maxBattle,cardCountChargeEligible:true,validate(){},...extra}}};
 const isAttackCard=d=>FrontierTacticsData.cards[d.id]?.kind==='attack';
 const selfLoss=(s,a,pct)=>{const loss=Math.min(Math.max(0,a.hp-1),Math.floor(a.max*pct));if(loss>0){a.hp-=loss;X.emit(s,'b25SelfLoss',{source:a.uid,hpLoss:loss})}};

 /* ---------- 伊芙利特 ---------- */
 const IFR='char_134_ifrit';
 const ifrSig=(s,a)=>Q(a).sigUntil>=s.turn;
 const ray=(s,a,t)=>[t,...B.after(s,t,2+(ifrSig(s,a)?1:0))].filter(A);
 B.register(IFR,{
  sync(s,a){for(const e of X.enemies(s))B.pctDown(s,a,e,'res',E(a,[.15,.2,.25]),s.turn,'ifrMelt')},
  startPlayerTurn(s,a){if(L(a)>=1&&s.turn%(L(a)===2?2:3)===0)X.charge(s,a,1)},
  cost(s,a,d){return Q(a).frenzyDisc===s.turn&&d.cost>=2&&isAttackCard(d)?-1:0},
  afterCard(s,a,d,p){if(p.attack&&d.cost>=2&&Q(a).frenzyDisc===s.turn)delete Q(a).frenzyDisc},
  endPlayerTurn(s,a,ad){if(!ifrSig(s,a))return;for(const e of X.enemies(s)){B.hit(s,a,e,a.atk*E(a,[.9,1.05,1.2]),'arts',ad,{operator163:'ifr-sig'});if(A(e)){B.resFlat(s,e,20,s.turn);B.burn(s,a,e,1)}}selfLoss(s,a,.08)}
 });
 reg('IFR-01','enemy',(s,a,t,c)=>{const rate=T(c,[.55,.62,.7,.85,.68]);for(const e of ray(s,a,t)){const had=B.burning(e)>0;c.damage(e,rate,0,'arts');if(c.rank===4&&had&&A(e))B.burn(s,a,e,1,20,c)}},{damageType:'arts'});
 reg('IFR-02','enemy',(s,a,t,c)=>{c.damage(t,T(c,[1.05,1.2,1.3,1.5,1.25]),0,'arts');if(A(t)){B.defFlat(s,t,T(c,[40,50,60,80,60]),s.turn,'ifr02');B.burn(s,a,t,c.rank===4?2:1,20,c)}},{damageType:'arts'});
 reg('IFR-03','self',(s,a,t,c)=>{B.buff(s,a,a.operator,T(c,[.1,.15,.2,.25,.15]),{remaining:null,expiresTurn:s.turn+1,group:'ifr03'});if(c.rank===4)Q(a).frenzyDisc=s.turn},{attack:false});
 reg('IFR-04','enemy',(s,a,t,c)=>{const rate=T(c,[.85,.95,1.05,1.2,1]);for(const e of ray(s,a,t)){const had=B.burning(e)>0;c.damage(e,rate,0,'arts');if(A(e)){B.resFlat(s,e,c.rank===3?15:10,s.turn);if(c.rank===4&&had)B.brk(e)}}selfLoss(s,a,c.rank===4?.03:.05)},{damageType:'arts'});
 reg('IFR-05','enemy',(s,a,t,c)=>{const next=B.after(s,t,1)[0];c.damage(t,T(c,[1.65,1.8,1.95,2.15,1.8]),0,'arts');const n=Math.min(3,B.burning(t)),per=T(c,[.3,.35,.4,.45,.4]);for(let i=0;i<n&&A(t);i++)c.damage(t,per,0,'arts');t.ignite=[];if(c.rank===4&&n>=2&&A(next))B.burn(s,a,next,Math.floor(n/2),20,c)},{damageType:'arts'});
 X.caps.set('IFR-01',3);X.caps.set('IFR-04',3);
 sig(IFR,'灼地・焚原','arts',[4,4,3],2,1,{onOrdinaryEvent:hitCharge,execute(s,a){Q(a).sigUntil=s.turn+1}});

 /* ---------- 夜鶯 ---------- */
 const NGT='char_179_cgbird';
 const sanct=(s,a)=>Q(a).sanctUntil>=s.turn;
 const phantom=a=>{const p=Q(a).phantom;return A(p)?p:null};
 function deployPhantom(s,a,pct,deathHeal=false){const q=Q(a),hp=Math.max(10,Math.floor(a.max*pct)),old=phantom(a);if(old){old.max=hp;old.hp=hp;old.deathHeal=old.deathHeal||deathHeal;return old}q.phantom={...X.pet(s,a,'phantom',{hp,atk:0,def:0,res:75},null),deathHeal};X.emit(s,'b25Phantom',{source:a.uid,hp});return q.phantom}
 function phantomGone(s,a,p,ad){if(p.goneSettled)return;p.goneSettled=true;p.hp=0;if(p.deathHeal&&A(a))for(const t of X.allies(s))B.heal(s,a,t,a.atk*.4,ad,{direct:false,sourceKind:'talent'})}
 const groupHeal=(s,a,c)=>sanct(s,a)?X.allies(s):B.lowestAllies(s,3);
 B.register(NGT,{
  init(s,a){if(L(a)>=1)deployPhantom(s,a,.3)},
  validate(s,a,d,p,c){if(d.id==='NGT-03')B.limit(a,'ngt03',[1,1,2,2,2][['M0','M1','M2','M3A','M3B'].indexOf(c.stage)],'幻影本場次數已用完')},
  endPlayerTurn(s,a,ad){const p=phantom(a);if(p){p.hp=Math.max(0,p.hp-Math.floor(p.max*.25));if(p.hp<=0)phantomGone(s,a,p,ad)}},
  petHit(s,a,p,e,c,r,ad){if(p.hp<=0)phantomGone(s,a,p,ad)},
  startPlayerTurn(s,a,ad){const q=Q(a);if(q.sanctHeal?.includes(s.turn))for(const t of X.allies(s))B.heal(s,a,t,a.atk*E(a,[.5,.6,.7]),ad,{direct:false,sourceKind:'signature'})},
  leave(s,a){const p=Q(a).phantom;if(p)p.hp=0}
 });
 B.aura(s=>{const rows=[];const own=X.allies(s).filter(a=>a.operator===NGT);const sp=B.supportLevel(s,NGT);const pct=Math.max(0,...own.map(a=>E(a,[5,8,10])),sp?[5,8,10][sp.e]:0);if(pct)for(const t of X.allies(s))rows.push({target:t,key:'ngtTalent',resFlat:pct});for(const t of X.allies(s))if(t.b25ResUp?.turn===s.turn)rows.push({target:t,key:'ngtResUp',resFlat:t.b25ResUp.amount});return rows});
 B.intercept((s,a,e,c)=>{for(const n of X.allies(s).filter(x=>x.operator===NGT)){const p=phantom(n);if(!p||p.interceptTurn===s.turn)continue;return X.petIntercept(s,n,p,a,e,1)}return null});
 B.reduce((s,a,e,c)=>{if(a.companion163==='phantom'&&c.damageType==='physical'&&a.dodgeTurn!==s.turn){a.dodgeTurn=s.turn;return{zero:true}}if(c.damageType!=='arts'||a.companion163)return null;const n=X.allies(s).find(x=>x.operator===NGT&&sanct(s,x));if(n){if(a.b25SanctZero!==s.turn){a.b25SanctZero=s.turn;return{zero:true}}return{key:'ngtSanct',pct:E(n,[.4,.5,.6])}}if(a.b25ArtsReduce?.turn===s.turn)return{key:'ngtPrayer',pct:a.b25ArtsReduce.pct};return null});
 reg('NGT-01','self',(s,a,t,c)=>{for(const x of groupHeal(s,a,c)){const rate=c.rank===4&&x.hp/x.max<.4?1.1:T(c,[.6,.7,.8,.95,.75]);c.heal(x,a.atk*rate,true)}},{attack:false});
 reg('NGT-02','self',(s,a,t,c)=>{for(const x of B.lowestAllies(s,3)){x.b25Barrier={amount:Math.floor(a.atk*T(c,[.6,.7,.8,1,.75])),until:s.turn,source:a.uid};x.b25ResUp={turn:s.turn,amount:Math.max(x.b25ResUp?.turn===s.turn?x.b25ResUp.amount:0,c.rank===3?20:10)};if(c.rank===4)c.heal(x,a.atk*.35)}},{attack:false});
 reg('NGT-03','self',(s,a,t,c)=>{B.use(a,'ngt03');deployPhantom(s,a,T(c,[.3,.35,.4,.5,.4]),c.rank===4)},{attack:false});
 reg('NGT-04','self',(s,a,t,c)=>{const amt=T(c,[10,12,15,20,15]);for(const x of X.allies(s)){x.b25ResUp={turn:s.turn,amount:Math.max(x.b25ResUp?.turn===s.turn?x.b25ResUp.amount:0,amt)};c.cleanse(x,c.rank===4?2:1)}},{attack:false});
 reg('NGT-05','self',(s,a,t,c)=>{for(const x of X.allies(s)){c.heal(x,a.atk*T(c,[.6,.7,.8,.95,.8]),true);x.b25ArtsReduce={turn:s.turn,pct:c.rank===3?.2:.15}}if(c.rank===4){const low=B.lowestAllies(s,1)[0];if(low)low.supportCamouflage163=s.turn}},{attack:false});
 sig(NGT,'聖域','arts',[5,5,4],3,1,{onOrdinaryEvent:playCharge,execute(s,a,c,ad){const q=Q(a);q.sanctUntil=s.turn+2;q.sanctHeal=[s.turn+1,s.turn+2];for(const t of X.allies(s))B.heal(s,a,t,a.atk*E(a,[.5,.6,.7]),ad||B.ad(),{direct:false,sourceKind:'signature'})}});

 /* ---------- 推進之王 ---------- */
 const SIE='char_112_siege';
 const vanguards=s=>X.allies(s).filter(x=>x.profession==='先鋒');
 B.aura(s=>{const rows=[];const own=X.allies(s).filter(a=>a.operator===SIE);const sp=B.supportLevel(s,SIE);let atk=0,def=0;for(const a of own){const k=E(a,[.06,.08,.1])*(Q(a).doubleUntil>=s.turn?2:1);atk=Math.max(atk,k);def=Math.max(def,k)}if(sp)atk=Math.max(atk,[.05,.08,.1][sp.e]);if(atk||def)for(const v of vanguards(s))rows.push({target:v,key:'siegeKing',atk,def});return rows});
 B.register(SIE,{
  validate(s,a,d,p,c){if(d.id==='SIE-03')B.limit(a,'sie03',[2,2,2,1,2][['M0','M1','M2','M3A','M3B'].indexOf(c.stage)],'衝鋒號令本場次數已用完')},
  cost(s,a,d){const q=Q(a);return d.id==='SIE-02'&&q.sie02Disc===true?-1:0},
  otherCost(s,a,other,d){const q=Q(a);if(other.profession!=='先鋒'||q.sieDisc?.turn!==s.turn||!(q.sieDisc.left>0)||d.cost<2)return 0;return-Math.min(q.sieDisc.left,d.cost-1)},
  observeCard(s,a,other,d,p,c,command){const q=Q(a);if(other.profession==='先鋒'&&q.sieDisc?.turn===s.turn&&q.sieDisc.left>0&&d.cost>=2&&q.sieDisc.src!==command?.id)q.sieDisc.left=0},
  afterCard(s,a,d,p,c){const q=Q(a);if(d.id==='SIE-02'&&q.sie02Disc===true&&!c.facts.sie02First)q.sie02Disc='used';if(!p.attack)return;const kills=c.facts.kills.length;if(!kills)return;if(q.crushTurn!==s.turn){q.crushTurn=s.turn;q.crush=0}const n=Math.min(kills,E(a,[2,2,3])-q.crush);if(n>0){q.crush+=n;X.charge(s,a,n)}if(L(a)===2&&!q.firstCrush){q.firstCrush=true;B.nextAP(s,1)}},
  startPlayerTurn(s,a){const q=Q(a);if(q.sie03Buff?.turn===s.turn){for(const v of vanguards(s))B.buff(s,a,v.operator,q.sie03Buff.amount,{expiresTurn:s.turn,group:'sie03:'+v.uid});delete q.sie03Buff}}
 });
 reg('SIE-01','enemy',(s,a,t,c)=>{c.damage(t,c.rank===3&&B.big(t)?1.65:T(c,[1.05,1.2,1.3,1.5,1.2]));if(c.rank===4)for(const v of vanguards(s).filter(v=>v!==a))B.buff(s,a,v.operator,.15,{expiresTurn:s.turn,group:'sie01:'+v.uid})});
 reg('SIE-02','enemy',(s,a,t,c)=>{const es=[t,...B.byHp(s,[t]).slice(0,2)];for(const e of es)if(A(e))c.damage(e,T(c,[.95,1.05,1.15,1.3,1.1]));if(c.facts.kills.length&&B.uses(a,'sie02ap')<2){B.use(a,'sie02ap');B.nextAP(s,1)}const q=Q(a);if(c.rank===4&&!B.uses(a,'sie02cast')){q.sie02Disc=true;c.facts.sie02First=true}B.use(a,'sie02cast')});
 reg('SIE-03','self',(s,a,t,c)=>{B.use(a,'sie03');B.nextAP(s,c.rank===3?2:1);Q(a).sie03Buff={turn:s.turn+1,amount:T(c,[.2,.25,.3,.3,.25])};if(c.rank===4)c.draw(1)},{attack:false});
 reg('SIE-04','enemy',(s,a,t,c)=>{c.damage(t,T(c,[1.6,1.75,1.9,2.1,1.75]));if(A(t)){const before=!!t.skipNextOrdinaryAction;B.stun(s,a,t);if(c.rank===4&&!before&&t.skipNextOrdinaryAction)X.def(s,a,a,60)}});
 reg('SIE-05','enemy',(s,a,t,c)=>{for(const e of c.enemies.filter(A)){c.damage(e,T(c,[.75,.85,.95,1.15,.9]));if(c.rank===4&&A(e)&&B.big(e))B.brk(e)}const k=c.facts.kills.length;if(k)Q(a).sieDisc={turn:s.turn,left:Math.min(2,k),src:c.command.id}});
 X.caps.set('SIE-02',3);X.caps.set('SIE-05',6);
 sig(SIE,'王者的號令・破城','physical',[4,4,3],3,1,{onOrdinaryEvent:hitCharge,execute(s,a,c,ad){ad=ad||B.ad();const main=B.byHp(s)[0];if(!main)return;const others=X.enemies(s).filter(e=>e!==main);B.hit(s,a,main,a.atk*E(a,[3,3.4,3.8]),'physical',ad,{operator163:'sie-sig'});for(const e of others)B.hit(s,a,e,a.atk*E(a,[1.5,1.7,1.9]),'physical',ad,{operator163:'sie-sig'});for(const e of [main,...others])if(A(e)){if(B.big(e))B.brk(e,2);else B.stun(s,a,e)}Q(a).doubleUntil=s.turn+1}});

 /* ---------- 黑 ---------- */
 const SWZ='char_340_shwaz';
 const snipers=s=>X.allies(s).filter(x=>x.profession==='狙擊');
 function pierce(s,a,t,c,scale,chance,force){const q=Q(a);let p=!!force||q.sigUntil>=s.turn||q.mark?.uid===t.uid&&q.mark.turn===s.turn;if(!p){const ch=Math.min(1,chance+(q.eyeUntil>=s.turn?.2:0));p=B.seed(s,a,c.command.id+':pierce:'+t.uid+':'+c.facts.hitTargets.length)<ch}let bonus=0;if(p){B.pctDown(s,a,t,'def',.2,s.turn,'swzPierce');bonus=E(a,[.4,.4,.5])}const r=c.damage(t,scale+bonus,0,'physical');if(p)X.emit(s,'b25Pierce',{source:a.uid,target:t.uid});return{r,p}}
 const swzBase=a=>E(a,[.2,.2,.25]);
 B.aura(s=>{const rows=[];const sn=snipers(s);if(sn.length<2)return rows;let pct=0;for(const a of X.allies(s).filter(x=>x.operator===SWZ))if(L(a)>=1)pct=Math.max(pct,E(a,[0,.08,.12])*(Q(a).sigUntil>=s.turn?2:1));const sp=B.supportLevel(s,SWZ);if(sp)pct=Math.max(pct,[.05,.07,.1][sp.e]);if(pct)for(const x of sn)rows.push({target:x,key:'crossfire',atk:pct});return rows});
 B.register(SWZ,{validate(s,a,d){if(d.id==='SWZ-02'&&Q(a).swz02===s.turn)throw Error('強弩每輪限一次')}});
 reg('SWZ-01','enemy',(s,a,t,c)=>{pierce(s,a,t,c,T(c,[1.1,1.22,1.35,1.55,1.25]),swzBase(a)+(c.rank===4?.3:0))});
 reg('SWZ-02','enemy',(s,a,t,c)=>{Q(a).swz02=s.turn;const out=pierce(s,a,t,c,T(c,[1,1.1,1.2,1.25,1.15]),T(c,[.6,.7,.8,1,.8]),c.rank===3);if(c.rank===4&&out.p)c.draw(1)});
 reg('SWZ-03','self',(s,a,t,c)=>{const q=Q(a);B.buff(s,a,a.operator,T(c,[.15,.2,.25,.35,.2]),{remaining:null,expiresTurn:s.turn+1,group:'swz03'});q.eyeUntil=s.turn+1;if(c.rank===4){const o=snipers(s).find(x=>x!==a);if(o)B.buff(s,a,o.operator,.1,{remaining:null,expiresTurn:s.turn+1,group:'swz03o'})}},{attack:false});
 reg('SWZ-04','enemy',(s,a,t,c)=>{Q(a).mark={uid:t.uid,turn:s.turn};s.supportMods163??=[];for(const o of snipers(s).filter(x=>x!==a))s.supportMods163.push({source:'b25:SWZ-04',owner:o.uid,target:t.uid,kind:'powerPP',amount:T(c,[.2,.25,.3,.4,.25]),until:s.turn});if(c.rank===4)B.brk(t)},{attack:false});
 reg('SWZ-05','enemy',(s,a,t,c)=>{const rate=T(c,[.7,.75,.8,.9,.8]);pierce(s,a,t,c,rate,1,true);let second=t;if(!A(t)){if(c.rank===4)second=X.enemies(s).slice().sort((x,y)=>x.hp-y.hp||String(x.uid).localeCompare(String(y.uid)))[0];else second=null}if(A(second))pierce(s,a,second,c,rate,1,true)});
 sig(SWZ,'戰術的終結・終局','physical',[4,4,3],2,1,{onOrdinaryEvent:hitCharge,execute(s,a){Q(a).sigUntil=s.turn+1;B.buff(s,a,a.operator,E(a,[.4,.5,.6]),{remaining:null,expiresTurn:s.turn+1,group:'swzSig'})}});

 /* ---------- 赫拉格 ---------- */
 const HEL='char_188_helage';
 const lost=a=>1-a.hp/a.max;
 const moon=(s,a)=>{let l=lost(a);if(Q(a).sigUntil>=s.turn)l=Math.max(l,.5);return Math.min(.28,Math.floor(l*10+1e-9)*.04)};
 function slash(s,a,t,c,scale,m){if(!A(t))return null;const r=c.damage(t,scale+m,0,'physical');if(r?.damage>0)c.heal(a,a.max*E(a,[.025,.03,.035])*(Q(a).sigUntil>=s.turn?2:1));return r}
 B.register(HEL,{
  healAllowed:(s,a,t,m)=>a.uid===t.uid||m.regeneration===true||m.ignoreHealingRestriction===true,
  incomingAdjustment(s,a,e,c,raw){const q=Q(a);if(c.damageType!=='physical'||!(raw>0))return raw;if(q.dodge===s.turn){q.dodge=-1;return 0}const st=q.stance;if(st?.turn===s.turn&&st.n<(st.zero?2:1)){st.n++;if(st.zero)return st.n===1?0:Math.floor(raw*.5);return Math.floor(raw*(1-st.pct))}return raw},
  afterIncoming(s,a,e,c,r){if((r?.absorbed||0)+(r?.hpLoss||0)<=0)return;const q=Q(a);q.hitTurn=s.turn;if(q.hitCharge!==s.turn){q.hitCharge=s.turn;X.charge(s,a,1)}},
  startPlayerTurn(s,a,ad){if(L(a)>=1&&Q(a).hitTurn!==s.turn-1&&a.hp<a.max)B.heal(s,a,a,a.max*E(a,[0,.06,.08]),ad,{direct:false,sourceKind:'talent'})}
 });
 reg('HEL-01','enemy',(s,a,t,c)=>{const m=moon(s,a),rate=T(c,[.6,.68,.75,.85,.7]);let hits=0;for(let i=0;i<2;i++)if(slash(s,a,t,c,rate,m)?.damage>0)hits++;if(c.rank===4&&hits===2)c.heal(a,a.max*.03)});
 reg('HEL-02','enemy',(s,a,t,c)=>{const m=moon(s,a);slash(s,a,t,c,c.rank===3&&a.hp/a.max<.5?1.7:T(c,[1.05,1.18,1.3,1.5,1.2]),m);if(c.rank===4)Q(a).dodge=s.turn});
 reg('HEL-03','self',(s,a,t,c)=>{Q(a).stance={turn:s.turn,pct:T(c,[.4,.5,.6,0,.5]),zero:c.rank===3,n:0};if(c.rank===4)B.buff(s,a,a.operator,.15,{group:'hel03'})},{attack:false});
 reg('HEL-04','enemy',(s,a,t,c)=>{const m=moon(s,a),deep=lost(a)>=.5,rate=T(c,[.9,1,1.1,1.25,1.05]);for(const e of [t,...B.byHp(s,[t]).slice(0,c.rank===4&&deep?3:2)])slash(s,a,e,c,rate,m)});
 reg('HEL-05','enemy',(s,a,t,c)=>{const m=moon(s,a),extra=lost(a)>=.5?.3:0;slash(s,a,t,c,T(c,[1.65,1.8,1.95,2.15,1.8])+extra,m);if(c.rank===4&&!A(t))c.heal(a,a.max*.1)});
 X.caps.set('HEL-04',4);
 sig(HEL,'月蝕','physical',[5,5,4],2,1,{onOrdinaryEvent(s,a,e){if(!hitCharge(s,a,e))return 0;const q=Q(a);if(q.cardCharge===s.turn)return 0;q.cardCharge=s.turn;return 1},execute(s,a){Q(a).sigUntil=s.turn+1;B.buff(s,a,a.operator,E(a,[.3,.4,.5]),{remaining:null,expiresTurn:s.turn+1,group:'helSig'})}});

 /* ---------- 麥哲倫 ---------- */
 const MAG='char_248_mgllan';
 const rates={cold:[.25,.3,.35,.4,.35],laser:[.35,.4,.45,.55,.45],arms:[.18,.2,.22,.28,.22]};
 const drones=a=>Q(a).drones||[];
 const droneCap=a=>L(a)===2?6:5,droneLife=a=>L(a)===2?4:3;
 const droneRate=(a,mode)=>rates[mode][Q(a).rank?.[mode]??0];
 function droneTarget(s,a){return X.enemies(s).find(e=>e.uid===Q(a).target)||B.byHp(s)[0]}
 function setMode(s,a,mode,rank,t){const q=Q(a);q.mode=mode;q.rank??={};q.rank[mode]=rank;if(t)q.target=t.uid;q.drones??=[];q.droneUsed??=0;if(q.drones.length<3&&q.droneUsed<droneCap(a)){q.droneUsed++;q.serial=(q.serial||0)+1;const d={id:q.serial,created:s.turn,expires:s.turn+droneLife(a)-1};q.drones.push(d);X.emit(s,'b25Drone',{source:a.uid,mode});return d}return null}
 function droneStrike(s,a,ad,opts={}){const q=Q(a),mode=q.mode||'laser',sig=q.sigUntil>=s.turn,maxSlow=(q.rank?.cold??0)===3?2:1,brk=new Set();let hits=0,slowed=0;for(const d of drones(a)){const t=droneTarget(s,a);if(!t)break;const rate=droneRate(a,mode)+(opts.bonus||0);if(mode==='arms'||mode==='laser'&&sig){for(const e of X.enemies(s)){const r=B.hit(s,a,e,a.atk*rate*(sig?2.5:1),mode==='arms'?'physical':'arts',ad,{operator163:'mag-drone'});if(r?.damage>0){hits++;if(opts.breakElite&&B.big(e)&&!brk.has(e.uid)){brk.add(e.uid);B.brk(e)}}}}else{const r=B.hit(s,a,t,a.atk*rate*(mode==='laser'&&sig?2.5:1),'arts',ad,{operator163:'mag-drone'});if(r?.damage>0){hits++;if(mode==='cold'&&A(t)){if(slowed<maxSlow){B.slow(s,a,t);slowed++}if(sig){if(B.big(t))B.brk(t);else B.bind(s,a,t)}}}}}return hits}
 B.register(MAG,{
  isCamouflage:(s,a)=>L(a)>=1&&drones(a).length>0,
  validate(s,a,d){if(d.id==='MAG-03'&&!drones(a).length)throw Error('場上沒有無人機')},
  endPlayerTurn(s,a,ad){const q=Q(a);if(!drones(a).length)return;const bonus=q.rateBonus?.turn===s.turn?q.rateBonus.amount:0;const hits=droneStrike(s,a,ad,{bonus});if(hits&&!(q.sigUntil>=s.turn))X.charge(s,a,Math.min(3,hits));q.drones=drones(a).filter(d=>d.expires>s.turn);if(q.sigUntil===s.turn){q.drones=[];X.emit(s,'b25DroneRecall',{source:a.uid})}},
  leave(s,a){Q(a).drones=[]}
 });
 reg('MAG-01','enemy',(s,a,t,c)=>{const d=setMode(s,a,'cold',c.rank,t);if(c.rank===4&&d&&A(t)){B.hit(s,a,t,a.atk*droneRate(a,'cold'),'arts',null,{operator163:'mag-drone'});if(A(t))B.slow(s,a,t)}},{attack:false,damageType:'arts'});
 reg('MAG-02','enemy',(s,a,t,c)=>{setMode(s,a,'laser',c.rank,t);if(c.rank===4)c.damage(t,.7,0,'arts')},{attack:false,damageType:'arts'});
 reg('MAG-03','self',(s,a,t,c)=>{const q=Q(a),mode=q.mode||'laser',n=drones(a).length,rate=T(c,[.8,.9,1,1.2,1]);for(let i=0;i<n;i++){const e=droneTarget(s,a);if(e)c.damage(e,rate,0,mode==='arms'?'physical':'arts')}q.drones=[];if(c.rank===4&&!B.uses(a,'mag03refund')){B.use(a,'mag03refund');q.droneUsed=Math.max(0,(q.droneUsed||0)-1)}},{attack:false,damageType:'arts'});
 reg('MAG-04','enemy',(s,a,t,c)=>{setMode(s,a,'arms',c.rank,t);droneStrike(s,a,B.ad(),{breakElite:c.rank===4})},{attack:false,damageType:'physical'});
 reg('MAG-05','enemy',(s,a,t,c)=>{c.damage(t,T(c,[1,1.1,1.2,1.35,1.15]),0,'arts');Q(a).rateBonus={turn:s.turn,amount:T(c,[.1,.15,.2,.25,.15])};if(c.rank===4){const d=drones(a).slice().sort((x,y)=>x.created-y.created||x.id-y.id)[0];if(d){d.created=s.turn;d.expires=s.turn+droneLife(a)-1}}},{damageType:'arts'});
 sig(MAG,'模組超載','arts',[6,6,5],2,1,{validate(s,a){if(!drones(a).length)throw Error('場上沒有無人機')},execute(s,a){Q(a).sigUntil=s.turn+1}});

 /* ---------- 異客 ---------- */
 const PAS='char_472_pasngr';
 function zap(s,a,e,c,scale,ad){if(!A(e))return null;if(e.hp/e.max>=.8){e.b25Analysis??={};e.b25Analysis[a.uid]={turn:s.turn,amt:E(a,[.15,.2,.25])}}const m=e.b25Analysis?.[a.uid],amp=(m?.turn===s.turn?1+m.amt:1)*(L(a)===2&&Q(a).hitTurn!==s.turn-1?1.1:1);return c?c.damage(e,scale*amp,0,'arts'):B.hit(s,a,e,a.atk*scale*amp,'arts',ad||B.ad(),{operator163:'pas-chain'})}
 function chain(s,a,t,c,{main,max,decay,noDecayOnKill=false},ad){const q=Q(a),hit=new Set();let cur=t,rate=main,count=0;const conductors=q.conductors?.turn===s.turn?q.conductors.list:[];while(A(cur)&&count<max){zap(s,a,cur,c,rate,ad);hit.add(cur.uid);count++;const killed=!A(cur);let next=null,keep=false;const ci=conductors.findIndex(uid=>!hit.has(uid)&&X.enemies(s).some(e=>e.uid===uid));if(ci>=0){next=X.enemies(s).find(e=>e.uid===conductors[ci]);conductors.splice(ci,1);keep=true}else next=B.byHp(s).find(e=>!hit.has(e.uid));if(!next)break;if(!keep&&!(noDecayOnKill&&killed))rate*=decay;cur=next}return count}
 const chainMax=(s,a,n)=>n+(Q(a).focusUntil>=s.turn?1:0);
 B.register(PAS,{
  afterIncoming(s,a,e,c,r){if((r?.absorbed||0)+(r?.hpLoss||0)>0)Q(a).hitTurn=s.turn},
  startPlayerTurn(s,a,ad){const q=Q(a);if(q.storm?.turn===s.turn){storm(s,a,null,q.storm.rate,q.storm.prefer,ad,'b');delete q.storm}},
  endPlayerTurn(s,a,ad){const q=Q(a);if(q.sigTurns?.includes(s.turn)){const m=B.byHp(s)[0];if(m)chain(s,a,m,null,{main:E(a,[1.1,1.25,1.4]),max:5,decay:1},ad)}}
 });
 function storm(s,a,c,rate,prefer,ad,tag,first){for(let i=0;i<3;i++){let pool=X.enemies(s);if(prefer){const hi=pool.filter(e=>e.hp/e.max>=.8);if(hi.length)pool=hi}pool=pool.slice().sort((x,y)=>String(x.uid).localeCompare(String(y.uid)));if(!pool.length)return;const e=i===0&&A(first)?first:pool[Math.floor(B.seed(s,a,'pas04:'+tag+':'+i)*pool.length)];zap(s,a,e,c,rate,ad)}}
 reg('PAS-01','enemy',(s,a,t,c)=>{if(c.rank===4&&X.enemies(s).length===1){zap(s,a,t,c,.95);zap(s,a,t,c,.6);return}chain(s,a,t,c,{main:T(c,[.75,.82,.9,1.2,.95]),max:chainMax(s,a,c.rank===3?4:3),decay:.85})},{damageType:'arts'});
 reg('PAS-02','self',(s,a,t,c)=>{Q(a).focusUntil=s.turn+1;B.buff(s,a,a.operator,T(c,[.1,.15,.2,.25,.15]),{remaining:null,expiresTurn:s.turn+1,group:'pas02'});if(c.rank===4)c.drawDiscard(1,1)},{attack:false});
 reg('PAS-03','enemy',(s,a,t,c)=>{zap(s,a,t,c,T(c,[1.1,1.2,1.3,1.5,1.25]));const list=A(t)?[t.uid]:[];if(c.rank===4){const o=B.byHp(s,[t])[0];if(o)list.push(o.uid)}Q(a).conductors={turn:s.turn,list}},{damageType:'arts'});
 reg('PAS-04','enemy',(s,a,t,c)=>{const rate=T(c,[.6,.65,.7,.85,.7]);storm(s,a,c,rate,c.rank===4,null,'a',t);Q(a).storm={turn:s.turn+1,rate,prefer:c.rank===4}},{damageType:'arts'});
 reg('PAS-05','enemy',(s,a,t,c)=>{chain(s,a,t,c,{main:T(c,[1.65,1.8,1.95,2.15,1.8]),max:chainMax(s,a,5),decay:.9,noDecayOnKill:c.rank===4})},{damageType:'arts'});
 X.caps.set('PAS-01',3);X.caps.set('PAS-05',5);
 sig(PAS,'雷暴降臨','arts',[8,8,7],2,1,{onOrdinaryEvent:(s,a,e)=>e.type==='ordinaryCardPlayed'&&e.actor===a.uid&&e.attack?Math.min(3,e.hitTargets?.length||0):0,execute(s,a){Q(a).sigTurns=[s.turn,s.turn+1,s.turn+2]}});

 /* ---------- 艾拉 ---------- */
 const ELA='char_4123_ela';
 const mineRates=[.6,.7,.8,.8,.8],pauses=[.2,.25,.3,.4,.25];
 function place(s,a,e,rank){const q=Q(a);if(!A(e)||e.b25Mine)return false;const live=X.enemies(s).filter(x=>x.b25Mine&&x.b25Mine.owner===a.uid).length;if(live>=3||(q.stock||0)<=0)return false;q.stock--;e.b25Mine={owner:a.uid,rate:mineRates[rank],pause:pauses[rank]};X.emit(s,'b25MinePlaced',{source:a.uid,enemy:e.uid});return true}
 function bullseye(s,a,t,c,scale,first,opts={}){let bonus=0;if(first&&L(a)>=1){const sure=B.triggered(s,t)||opts.sure;if(sure||B.seed(s,a,c.command.id+':eye:'+t.uid)<.3)bonus=E(a,[0,.4,.5])}return c.damage(t,scale+bonus,0,'physical',opts.ignoreDef?{ignoreDef:opts.ignoreDef}:{})}
 B.register(ELA,{
  init(s,a){Q(a).stock=E(a,[4,4,5])},
  validate(s,a,d,p,c,t){if(d.id==='ELA-01'){const q=Q(a);if((q.stock||0)<=0)throw Error('沒有地雷庫存');if(t?.b25Mine)throw Error('該敵人身上已有地雷');if(X.enemies(s).filter(x=>x.b25Mine&&x.b25Mine.owner===a.uid).length>=3)throw Error('場上地雷已達 3 枚')}}
 });
 reg('ELA-01','enemy',(s,a,t,c)=>{place(s,a,t,c.rank);Q(a).mineRank=c.rank;if(c.rank===4)c.draw(1)},{attack:false});
 reg('ELA-02','enemy',(s,a,t,c)=>{const rate=T(c,[.55,.62,.7,.85,.7])+(c.rank===4&&B.triggered(s,t)?.15:0);bullseye(s,a,t,c,rate,true);if(A(t))bullseye(s,a,t,c,rate,false)});
 reg('ELA-03','self',(s,a,t,c)=>{X.def(s,a,a,T(c,[60,80,100,130,80]));Q(a).stunNext=s.turn;if(c.rank===4){const e=B.byHp(s).find(x=>!x.b25Mine);if(e)place(s,a,e,Q(a).mineRank??0)}},{attack:false});
 reg('ELA-04','enemy',(s,a,t,c)=>{const others=B.byHp(s,[t]).slice(0,c.rank===4?2:1);bullseye(s,a,t,c,T(c,[1.5,1.65,1.8,2,1.65]),true,{ignoreDef:40});for(const e of others)if(A(e))c.damage(e,T(c,[.5,.6,.7,.8,.7]),0,'physical')});
 reg('ELA-05','enemy',(s,a,t,c)=>{const rate=T(c,[.45,.5,.55,.6,.55]);for(let i=0;i<4;i++){const tr=X.enemies(s).filter(e=>B.triggered(s,e));const e=tr.find(x=>x===t)||tr[0]||(A(t)?t:null);if(!e)break;bullseye(s,a,e,c,rate,i===0)}if(c.rank===4)Q(a).stock=Math.min(6,(Q(a).stock||0)+1)});
 X.caps.set('ELA-04',3);
 sig(ELA,'博薩克風暴','physical',[5,5,4],2,1,{onOrdinaryEvent:hitCharge,execute(s,a,c,ad){ad=ad||B.ad();const q=Q(a),rate=E(a,[.55,.6,.65]),crit=E(a,[0,.4,.5]);for(const e of X.enemies(s).filter(e=>e.b25Mine||B.triggered(s,e)))for(let i=0;i<3&&A(e);i++)B.hit(s,a,e,a.atk*(rate+(i===0?crit:0)),'physical',ad,{operator163:'ela-sig'});q.fragileUntil=s.turn+1;q.stock=Math.min(6,(q.stock||0)+2)}});
 /* 地雷效果旗標由艾拉狀態決定（暈眩／脆弱）。 */
 const mineBegin=X.beginEnemyPhase;X.beginEnemyPhase=(s,ad)=>{for(const e of s.enemies){const m=e.b25Mine;if(!m||m.support)continue;const ela=B.living(s,m.owner);if(!ela)continue;const q=Q(ela);if(q.stunNext===s.turn&&B.acting(s,e)&&!q.stunUsed?.[s.turn]){m.stun=true;q.stunUsed={[s.turn]:true}}if(q.fragileUntil>=s.turn)m.fragile=true}return mineBegin(s,ad)};

 /* ---------- 歌蕾蒂婭 ---------- */
 const GLA='char_474_glady';
 const HUNTERS=['operator_v31_skadi','char_1012_skadi2','operator_v31_specter','char_474_glady','char_263_skadi','char_143_ghost'];
 const prey=(a,t)=>B.big(t)?1:E(a,[1.3,1.33,1.36]);
 function drag(s,a,t){if(!A(t))return;const i=s.enemies.indexOf(t);if(i>0){s.enemies.splice(i,1);s.enemies.unshift(t)}B.brk(t);if(!t.boss)t.b25Drag={owner:a.uid,until:s.turn};X.emit(s,'b25Drag',{source:a.uid,target:t.uid});if(a.operator===GLA&&A(a))X.charge(s,a,1)}
 B.intercept((s,a,e)=>{const d=e.b25Drag;if(!d||d.until<s.turn||d.used)return null;const g=B.living(s,d.owner);if(!g||g===a)return null;d.used=true;X.emit(s,'b25Taunt',{source:g.uid,enemy:e.uid,from:a.uid});return g});
 B.vuln((s,a,t,type)=>type==='physical'&&t.b25PhysVuln?.until>=s.turn?t.b25PhysVuln.amount:0);
 B.reduce((s,a,e)=>{let pct=0;for(const g of X.allies(s).filter(x=>x.operator===GLA)){const w=Q(g).ward;if(w?.turn===s.turn&&(a.uid===g.uid||a.uid===w.ally))pct=Math.max(pct,w.pct)}return pct?{key:'glaWard',pct}:null});
 B.reduce((s,a,e)=>{if(!HUNTERS.includes(a.operator)||!B.seaborn(e))return null;const g=X.allies(s).find(x=>x.operator===GLA&&L(x)>=1);return g?{key:'agir',pct:E(g,[0,.15,.25])}:null});
 B.register(GLA,{
  startPlayerTurn(s,a,ad){if(L(a)>=1)for(const t of X.allies(s).filter(x=>HUNTERS.includes(x.operator)))if(t.hp<t.max)B.heal(s,a,t,t.max*.025,ad,{direct:false,sourceKind:'talent',regeneration:true});for(const card of [...(s.draw||[]),...(s.discard||[])])if(card.id==='GLA-01'){delete card.b25Held;delete card.b25Mark}for(const card of s.hand||[])if(card.id==='GLA-01'&&card.b25Mark===s.turn-1){card.b25Held=(card.b25Held||0)+1;delete card.b25Mark}},
  endPlayerTurn(s,a,ad){const q=Q(a);for(const card of s.hand||[])if(card.id==='GLA-01')card.b25Mark=s.turn;if(!q.sigTurns?.includes(s.turn))return;for(const e of X.enemies(s)){B.hit(s,a,e,a.atk*E(a,[1,1.15,1.3]),'arts',ad,{operator163:'gla-sig'});if(A(e))drag(s,a,e)}if(s.turn===q.sigTurns[1]){const m=B.byHp(s)[0];if(m)B.hit(s,a,m,a.atk*E(a,[2,2.2,2.4]),'physical',ad,{operator163:'gla-sig'})}}
 });
 reg('GLA-01','enemy',(s,a,t,c)=>{const inst=c.before.hand?.find(h=>h.uid===c.command.instance?.uid)||c.command.instance||{};const held=Math.min(c.rank===4?.45:.3,(inst.b25Held||0)*.1);c.damage(t,(T(c,[1.1,1.22,1.35,1.55,1.25])+held)*prey(a,t));drag(s,a,t)});
 reg('GLA-02','enemy',(s,a,t,c)=>{const es=[t,B.byHp(s,[t])[0]].filter(Boolean);for(const e of es){if(!A(e))continue;c.damage(e,T(c,[1.1,1.2,1.3,1.5,1.25])*prey(a,e));if(A(e)){drag(s,a,e);if(c.rank===4)B.pctDown(s,a,e,'def',.15,s.turn,'gla02')}}});
 reg('GLA-03','self',(s,a,t,c)=>{const ally=X.allies(s).find(x=>x!==a&&HUNTERS.includes(x.operator));Q(a).ward={turn:s.turn,pct:T(c,[.15,.2,.25,.35,.2]),ally:ally?.uid};if(c.rank===4)for(const x of [a,ally].filter(Boolean))c.heal(x,x.max*.06)},{attack:false});
 reg('GLA-04','enemy',(s,a,t,c)=>{drag(s,a,t);t.b25PhysVuln={until:s.turn,amount:T(c,[.1,.12,.15,.2,.12])};if(c.rank===4)c.damage(t,.7,0,'arts')},{attack:false});
 reg('GLA-05','enemy',(s,a,t,c)=>{B.bind(s,a,t);const hit=[];for(const e of c.enemies.filter(A)){c.damage(e,T(c,[.7,.8,.9,1.1,.85])*prey(a,e),0,'arts');if(A(e))hit.push(e)}if(c.rank===4)for(const e of hit.reverse())drag(s,a,e)},{damageType:'arts'});
 X.caps.set('GLA-02',2);X.caps.set('GLA-05',6);
 sig(GLA,'怒潮','arts',[4,4,3],2,1,{execute(s,a){Q(a).sigTurns=[s.turn,s.turn+1]}});

 /* ---------- 莫斯提馬 ---------- */
 const MOS='char_213_mostma';
 const casters=s=>X.allies(s).filter(x=>x.profession==='術師');
 const splash=(s,t)=>[t,...B.byHp(s,[t]).slice(0,2)];
 const chrono=(s,a,e)=>{if(L(a)>=1&&A(e)&&!B.big(e))B.weaken(e,E(a,[0,.1,.15]))};
 function casterCharge(s,a,key,cap){for(const t of casters(s)){const q=Q(a);q[key]??={};if((q[key][t.uid]||0)>=cap||!X.compatibleCharge?.(s,t))continue;q[key][t.uid]=(q[key][t.uid]||0)+1;X.charge(s,t,1)}}
 B.register(MOS,{
  startPlayerTurn(s,a){if(s.turn%(L(a)===2?2:3)===0)casterCharge(s,a,'auraCount',3)},
  validate(s,a,d,p,c){const k=['M0','M1','M2','M3A','M3B'].indexOf(c.stage);if(d.id==='MOS-03'){B.limit(a,'mos03',[1,2,2,2,2][k],'回溯本場次數已用完');if(!rewind(s,k,true))throw Error('棄牌堆沒有可回溯的術師牌');if((s.hand?.length||0)>=10)throw Error('手牌已滿')}if(d.id==='MOS-04')B.limit(a,'mos04',k===4?2:1,'荒時之鎖本場次數已用完')},
  otherCost(s,a,other,d){return other!==a&&other.profession==='術師'&&d.cost>=2&&Q(a).otherDisc===s.turn?-1:0},
  observeCard(s,a,other,d){if(other!==a&&other.profession==='術師'&&d.cost>=2&&Q(a).otherDisc===s.turn)delete Q(a).otherDisc}
 });
 function rewind(s,k,probe){const limit=k===3?2:1;for(let i=(s.discard||[]).length-1;i>=0;i--){const card=s.discard[i],d=FrontierTacticsData.cards[card.id];if(!d||card.id==='MOS-03'||card.virtual)continue;const owner=s.team.find(x=>x.operator===d.owner);if(owner?.profession!=='術師'||d.cost>limit)continue;if(!probe){s.discard.splice(i,1);s.hand.push(card)}return card}return null}
 reg('MOS-01','enemy',(s,a,t,c)=>{for(const e of splash(s,t)){c.damage(e,T(c,[.6,.68,.75,.85,.7]),0,'arts');chrono(s,a,e)}if(c.rank===4&&A(t))B.brk(t)},{damageType:'arts'});
 reg('MOS-02','self',(s,a,t,c)=>{B.buff(s,a,a.operator,T(c,[.15,.2,.25,.35,.2]),{remaining:null,expiresTurn:s.turn+1,group:'mos02'});if(c.rank===4)Q(a).otherDisc=s.turn},{attack:false});
 reg('MOS-03','self',(s,a,t,c)=>{B.use(a,'mos03');rewind(s,c.rank,false);if(c.rank===4)c.draw(1)},{attack:false});
 reg('MOS-04','enemy',(s,a,t,c)=>{B.use(a,'mos04');for(const e of c.enemies.filter(A)){c.damage(e,T(c,[.7,.8,.9,1.1,.6]),0,'arts');chrono(s,a,e);if(A(e))B.stun(s,a,e)}},{damageType:'arts'});
 reg('MOS-05','enemy',(s,a,t,c)=>{const es=splash(s,t);es.forEach((e,i)=>{c.damage(e,i===0?T(c,[1.8,1.95,2.1,2.3,1.95]):T(c,[.6,.7,.8,.9,.8]),0,'arts');chrono(s,a,e);if(c.rank===4&&A(e))B.brk(e)})},{damageType:'arts'});
 X.caps.set('MOS-01',3);X.caps.set('MOS-04',6);X.caps.set('MOS-05',3);
 sig(MOS,'時之封印','arts',[4,4,3],3,1,{onOrdinaryEvent:hitCharge,execute(s,a,c,ad){ad=ad||B.ad();for(const e of X.enemies(s)){B.hit(s,a,e,a.atk*E(a,[1.4,1.6,1.8]),'arts',ad,{operator163:'mos-sig'});if(!A(e))continue;if(B.big(e)){B.brk(e,2);e.nextOrdinaryDamageReduction=Math.max(e.nextOrdinaryDamageReduction||0,.3)}else{B.stun(s,a,e);B.bind(s,a,e)}}}});

 (window.FrontierOperatorEffectExtensionsV113??=[]).push(({register})=>{for(const args of effects)register(...args)});
 (window.FrontierOperatorSignatureExtensionsV113??=[]).push(defs=>Object.assign(defs,sigs));
 B.six={effects:effects.map(e=>e[0]),sigs:Object.keys(sigs)};
})();
