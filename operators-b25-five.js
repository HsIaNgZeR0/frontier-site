'use strict';
/* batch25 五星：凜冬、慕斯、燧石、芙蘭卡、鞭刃、臨光、灰毫、隕星、熔泉、月禾、蜜蠟、赫默、初雪、格勞克斯、獅蠍。 */
(()=>{
 const B=FrontierOperatorsB25,X=B.X,Q=B.Q,L=B.L,A=B.A,T=B.T,E=B.E;
 const effects=[],sigs={},reg=(...a)=>effects.push(a);
 const ST=['M0','M1','M2','M3A','M3B'],rk=c=>ST.indexOf(c.stage);
 const hitCharge=(s,a,e)=>e.type==='ordinaryCardPlayed'&&e.actor===a.uid&&e.attack&&e.hitTargets?.length?1:0;
 const playCharge=(s,a,e)=>e.type==='ordinaryCardPlayed'&&e.actor===a.uid?1:0;
 const sig=(id,name,type,threshold,cost,maxBattle,extra)=>{sigs[id]={standard:{id:'signature:'+id+':standard',name,type,threshold:(s,a)=>E(a,threshold),cost,maxBattle,cardCountChargeEligible:true,validate(){},...extra}}};
 const healedSomeone=c=>(c.facts.heals||[]).some(h=>h.amount>0);
 const healAll=(s,a,rate,ad)=>{for(const t of X.allies(s))B.heal(s,a,t,a.atk*rate,ad,{direct:false,sourceKind:'talent'})};
 const vanguards=s=>X.allies(s).filter(x=>x.profession==='先鋒');
 const meleeAllies=s=>X.allies(s).filter(x=>B.melee.includes(x.profession));
 const topMelee=(s,a)=>meleeAllies(s).filter(x=>x!==a).sort((x,y)=>y.atk-x.atk||s.team.indexOf(x)-s.team.indexOf(y))[0];
 const all=c=>c.enemies.filter(A);

 /* ---------- 凜冬 ---------- */
 const ZIM='char_115_headbr';
 B.register(ZIM,{
  validate(s,a,d,p,c){if(d.id==='ZIM-02')B.limit(a,'zim02',[2,2,2,1,2][rk(c)],'「衝鋒號令」次數已用完')},
  otherCost(s,a,other,d){if(other.profession!=='先鋒'||d.cost<2)return 0;return Q(a).leader?.[other.uid]?0:-1},
  observeCard(s,a,other,d,p,c){const q=Q(a);if(other.profession==='先鋒'&&d.cost>=2){q.leader??={};q.leader[other.uid]=true}if(q.sigUntil>=s.turn&&other.profession==='先鋒'&&p.attack&&c.facts.kills.length&&q.sigKill!==s.turn){q.sigKill=s.turn;B.nextAP(s,1)}}
 });
 B.aura(s=>{const rows=[];for(const a of X.allies(s).filter(x=>x.operator===ZIM)){const q=Q(a);for(const v of vanguards(s)){if(q.roar?.turn===s.turn)rows.push({target:v,key:'zimRoar',atk:q.roar.pct,def:q.roar.pct});if(q.sigUntil>=s.turn)rows.push({target:v,key:'zimSig',atk:E(a,[.25,.3,.35]),def:E(a,[.25,.3,.35])})}}return rows});
 reg('ZIM-01','enemy',(s,a,t,c)=>{c.damage(t,T(c,[1,1.1,1.2,1.4,1.15]));if(c.rank===4)for(const v of vanguards(s).filter(v=>v!==a))B.buff(s,a,v.operator,.15,{expiresTurn:s.turn,group:'zim01:'+v.uid})});
 reg('ZIM-02','self',(s,a,t,c)=>{B.use(a,'zim02');B.nextAP(s,c.rank===3?2:1);if(c.rank===4)c.draw(1)},{attack:false});
 reg('ZIM-03','self',(s,a,t,c)=>{Q(a).roar={turn:s.turn,pct:T(c,[.1,.12,.15,.2,.15])};if(c.rank===4)c.shield(a,60)},{attack:false});
 reg('ZIM-04','enemy',(s,a,t,c)=>{c.damage(t,T(c,[1.5,1.65,1.8,2,1.65]));if(c.facts.kills.length){if(B.uses(a,'zim04ap')<2){B.use(a,'zim04ap');B.nextAP(s,1)}if(c.rank===4)c.draw(1)}});
 reg('ZIM-05','enemy',(s,a,t,c)=>{for(const e of [t,B.byHp(s,[t])[0]].filter(Boolean))if(A(e))c.damage(e,T(c,[1,1.1,1.2,1.4,1.15]));for(const v of vanguards(s))B.buff(s,a,v.operator,.1,{expiresTurn:s.turn,group:'zim05:'+v.uid});if(c.rank===4&&c.facts.kills.length&&!B.uses(a,'zim05ap')){B.use(a,'zim05ap');B.nextAP(s,1)}});
 X.caps.set('ZIM-05',2);
 sig(ZIM,'烏薩斯戰吼','physical',[4,4,3],2,1,{onOrdinaryEvent:playCharge,execute(s,a){Q(a).sigUntil=s.turn+1;B.nextAP(s,1)}});

 /* ---------- 慕斯 ---------- */
 const MOU='char_185_frncat';
 function combo(s,a,t,c,scale,extra=0){if(!A(t))return null;const r=c.damage(t,scale,0,'arts');const ch=Math.min(1,(E(a,[.2,.23,.26])+extra)*(Q(a).sigUntil>=s.turn?2:1));if(A(t)&&B.seed(s,a,c.command.id+':combo:'+c.facts.hitTargets.length+':'+(c.facts.mouSeg=(c.facts.mouSeg||0)+1))<ch){c.damage(t,scale,0,'arts');X.emit(s,'b25Combo',{source:a.uid,target:t.uid})}return r}
 function scratch(s,a,t,pct,until){if(!A(t))return;B.pctDown(s,a,t,'atk',pct*(t.boss?.5:1),until,'mouScratch');t.b25Scratch={owner:a.uid,until}}
 B.register(MOU,{
  startPlayerTurn(s,a){const q=Q(a);if(q.fur?.until>=s.turn)X.def(s,a,a,q.fur.def);if(q.sigUntil>=s.turn)X.def(s,a,a,60)},
  afterIncoming(s,a,e,c,r,ad){const q=Q(a);if(q.counter===s.turn&&(r?.absorbed||0)+(r?.hpLoss||0)>0&&A(e)){q.counter=-1;B.hit(s,a,e,a.atk*.7,'arts',ad,{operator163:'mou-counter'})}}
 });
 reg('MOU-01','enemy',(s,a,t,c)=>{combo(s,a,t,c,T(c,[1,1.1,1.2,1.4,1.15]),c.rank===4?.25:0)},{damageType:'arts'});
 reg('MOU-02','enemy',(s,a,t,c)=>{combo(s,a,t,c,T(c,[.85,.95,1.05,1.25,1]));scratch(s,a,t,T(c,[.2,.25,.3,.4,.25]),c.rank===4?s.turn+1:s.turn)},{damageType:'arts'});
 reg('MOU-03','self',(s,a,t,c)=>{const q=Q(a);B.buff(s,a,a.operator,T(c,[.1,.15,.2,.3,.15]),{remaining:null,expiresTurn:s.turn+1,group:'mou03'});q.fur={until:s.turn+1,def:T(c,[20,30,40,60,40])};X.def(s,a,a,q.fur.def);if(c.rank===4)q.counter=s.turn},{attack:false});
 reg('MOU-04','enemy',(s,a,t,c)=>{const rate=T(c,[.7,.78,.85,1,.8])+(c.rank===4&&t.b25Scratch?.until>=s.turn?.2:0);combo(s,a,t,c,rate);combo(s,a,t,c,rate)},{damageType:'arts'});
 reg('MOU-05','enemy',(s,a,t,c)=>{combo(s,a,t,c,T(c,[1.5,1.65,1.8,2,1.65]));scratch(s,a,t,c.rank===3?.3:.2,s.turn);if(c.rank===4){const o=B.byHp(s,[t])[0];if(o)scratch(s,a,o,.2,s.turn)}},{damageType:'arts'});
 sig(MOU,'炸毛・全開','arts',[3,3,3],1,2,{onOrdinaryEvent:hitCharge,execute(s,a){Q(a).sigUntil=s.turn+1;B.buff(s,a,a.operator,E(a,[.25,.3,.35]),{remaining:null,expiresTurn:s.turn+1,group:'mouSig'});X.def(s,a,a,60)}});

 /* ---------- 燧石 ---------- */
 const FLI='char_415_flint';
 function light(s,a,t){const q=Q(a);if(q.sigTurn===s.turn||q.allTurn===s.turn)return true;const tgt=t.action?.target||t.operatorTarget;return tgt!==a.uid&&q.attackedBy?.[t.uid]!==s.turn-1}
 function punch(s,a,t,c,scale){if(!A(t))return null;const amp=light(s,a,t)?E(a,[.2,.25,.3])*(Q(a).sigTurn===s.turn?1.5:1):0;const r=c.damage(t,scale*(1+amp),0,'physical');if(r?.damage>0)c.facts.b25Seg=(c.facts.b25Seg||0)+1;return r}
 B.register(FLI,{
  afterIncoming(s,a,e,c,r){if((r?.absorbed||0)+(r?.hpLoss||0)>0){Q(a).attackedBy??={};Q(a).attackedBy[e.uid]=s.turn}},
  incomingAdjustment(s,a,e,c,raw){const st=Q(a).step;if(st?.turn===s.turn&&!st.used&&raw>0){st.used=true;return Math.floor(raw*(1-st.pct))}return raw},
  afterCard(s,a,d,p,c,command){const q=Q(a);if(!p.attack)return;if(c.facts.b25Seg)X.charge(s,a,Math.min(3,c.facts.b25Seg));const main=s.enemies.find(e=>e.uid===command.target&&A(e))||B.pick(s)[0];if(q.edge?.until>=s.turn&&d.id!=='FLI-04'&&main){const r=B.hit(s,a,main,a.atk*.3,'physical',null,{operator163:'fli-edge'});if(q.edge.rank===4&&r?.damage>0&&q.edgeBrk!==s.turn&&A(main)){q.edgeBrk=s.turn;B.brk(main)}}if(q.sigNext===s.turn){delete q.sigNext;for(let i=0;i<2;i++){const m=s.enemies.find(e=>e.uid===command.target&&A(e))||B.pick(s)[0];if(m)B.hit(s,a,m,a.atk*.4,'physical',null,{operator163:'fli-sig'})}}}
 });
 B.intercept((s,a,e)=>{const p=e.b25Pushed;if(!p||p.until<s.turn||a.uid!==p.from)return null;const other=X.allies(s).find(x=>x!==a);if(!other)return null;delete e.b25Pushed;return other});
 reg('FLI-01','enemy',(s,a,t,c)=>{punch(s,a,t,c,T(c,[1.05,1.15,1.25,1.4,1.15]));if(A(t)){t.b25Pushed={from:a.uid,until:s.turn};if(c.rank===4)B.brk(t)}});
 reg('FLI-02','enemy',(s,a,t,c)=>{let n=0;for(let i=0;i<3;i++)if(punch(s,a,t,c,T(c,[.33,.37,.4,.47,.4]))?.damage>0)n++;if(c.rank===4&&n)B.buff(s,a,a.operator,Math.min(.15,.05*n),{group:'fli02'})});
 reg('FLI-03','self',(s,a,t,c)=>{const q=Q(a);q.step={turn:s.turn,pct:T(c,[.3,.4,.5,.7,.4]),used:false};c.drawDiscard(1,1);if(c.rank===4)q.allTurn=s.turn},{attack:false});
 reg('FLI-04','self',(s,a,t,c)=>{Q(a).edge={until:s.turn+1,rank:c.rank};B.buff(s,a,a.operator,T(c,[.15,.2,.25,.35,.2]),{remaining:null,expiresTurn:s.turn+1,group:'fli04'})},{attack:false});
 reg('FLI-05','enemy',(s,a,t,c)=>{const rate=T(c,[.32,.35,.38,.4,.38]);let last=null;for(let i=0;i<5;i++)last=punch(s,a,t,c,rate);if(c.rank===4&&A(t))B.brk(t)});
 sig(FLI,'無痕','physical',[8,8,8],1,2,{execute(s,a){Q(a).sigTurn=s.turn;Q(a).sigNext=s.turn}});

 /* ---------- 芙蘭卡 ---------- */
 const FRA='char_106_franka';
 function thermiteRoll(s,a,c,key,add=0){const q=Q(a);if(q.sigUntil>=s.turn)return true;let ch=E(a,[.2,.22,.25])+add;if(q.edge?.turn===s.turn)ch*=q.edge.mult;return B.seed(s,a,c.command.id+':thermite:'+key)<Math.min(1,ch)}
 const slashF=(s,a,t,c,scale,proc,half=false)=>A(t)?c.damage(t,scale,0,'physical',{ignoreDef:proc?(t.def||0):half?Math.floor((t.def||0)*.5):0}):null;
 B.register(FRA,{});
 B.aura(s=>X.allies(s).filter(a=>a.operator===FRA&&(Q(a).zeroTurn===s.turn||Q(a).sigUntil>=s.turn)).map(a=>({target:a,key:'fraZero',def:-1})));
 reg('FRA-01','enemy',(s,a,t,c)=>{slashF(s,a,t,c,T(c,[1.05,1.15,1.25,1.4,1.15]),thermiteRoll(s,a,c,'1',c.rank===4?.2:0))});
 reg('FRA-02','self',(s,a,t,c)=>{B.buff(s,a,a.operator,T(c,[.1,.15,.2,.3,.15]),{remaining:null,expiresTurn:s.turn+1,group:'fra02'});if(c.rank===4)c.drawDiscard(1,1)},{attack:false});
 reg('FRA-03','self',(s,a,t,c)=>{const q=Q(a);q.zeroTurn=s.turn;q.edge={turn:s.turn,mult:c.rank===4?2.5:2};B.buff(s,a,a.operator,T(c,[.2,.25,.3,.4,.25]),{remaining:null,expiresTurn:s.turn,group:'fra03'})},{attack:false});
 reg('FRA-04','enemy',(s,a,t,c)=>{const p=thermiteRoll(s,a,c,'4');slashF(s,a,t,c,T(c,[1.5,1.65,1.8,2,1.65]),p,true);if(c.rank===4&&p&&A(t))B.brk(t)});
 reg('FRA-05','enemy',(s,a,t,c)=>{let p1=thermiteRoll(s,a,c,'5a'),p2=thermiteRoll(s,a,c,'5b');if(c.rank===4&&(p1||p2))p1=p2=true;const rate=T(c,[.8,.88,.95,1,.9]);slashF(s,a,t,c,rate,p1);slashF(s,a,t,c,rate,p2)});
 sig(FRA,'熔芯','physical',[4,4,3],2,1,{onOrdinaryEvent:hitCharge,execute(s,a){Q(a).sigUntil=s.turn+1;B.buff(s,a,a.operator,E(a,[.35,.4,.45]),{remaining:null,expiresTurn:s.turn+1,group:'fraSig'})}});
 B.on('startPlayerTurn',s=>{if(s.b25Mods)s.b25Mods=s.b25Mods.filter(m=>!m.used&&m.until>=s.turn)});
 B.damageOption((s,a,t,scale,type,options,c)=>{for(const m of s.b25Mods||[]){if(m.kind!=='b25IgnorePct'||m.used||m.until<s.turn||m.owner!==a.uid)continue;if(!s.equipment139Probe)m.used=true;options={...options,ignoreDef:(options.ignoreDef||0)+Math.floor((t.def||0)*m.amount)}}return{scale,type,options}});

 /* ---------- 鞭刃 ---------- */
 const WHI='char_265_sophia';
 function lash(s,a,t,c,scale){if(!A(t))return null;const tgt=t.action?.target||t.operatorTarget;const r=c.damage(t,scale*(tgt!==a.uid?1.15:1));if(Q(a).sigUntil>=s.turn&&!c.facts.whiSig){c.facts.whiSig=true;for(const e of B.byHp(s,[t]).slice(0,2))B.hit(s,a,e,a.atk*.6,'physical',null,{operator163:'whi-sig'})}return r}
 B.aura(s=>{const rows=[];let pct=0;for(const a of X.allies(s).filter(x=>x.operator===WHI))pct=Math.max(pct,E(a,[.06,.08,.1]));const sp=B.supportLevel(s,WHI);if(sp)pct=Math.max(pct,[.04,.06,.08][sp.e]);if(pct)for(const t of X.allies(s).filter(x=>x.profession==='近衛'||x.profession==='重裝'))rows.push({target:t,key:'scold',def:pct});for(const a of X.allies(s).filter(x=>x.operator===WHI)){const q=Q(a);for(const t of meleeAllies(s)){if(q.inspire?.turn===s.turn)rows.push({target:t,key:'whiInspire',atk:q.inspire.pct});if(q.sigUntil>=s.turn)rows.push({target:t,key:'whiSig',atk:E(a,[.15,.18,.22]),def:E(a,[.15,.18,.22])})}}return rows});
 B.register(WHI,{validate(s,a,d,p,c,t){if(d.id==='WHI-02'&&!B.melee.includes(t?.profession))throw Error('請選擇近戰幹員')}});
 reg('WHI-01','enemy',(s,a,t,c)=>{lash(s,a,t,c,T(c,[1.05,1.15,1.25,1.4,1.2]));const top=topMelee(s,a);if(top)B.buff(s,a,top.operator,T(c,[.1,.12,.15,.2,.15]),{expiresTurn:s.turn,group:'whi01'});if(c.rank===4)c.draw(1)});
 reg('WHI-02','ally',(s,a,t,c)=>{X.def(s,a,t,Math.floor((t.def||0)*T(c,[.15,.2,.25,.35,.2])));if(c.rank===4){c.cleanse(t,1);B.buff(s,a,t.operator,.1,{group:'whi02'})}},{attack:false});
 reg('WHI-03','self',(s,a,t,c)=>{Q(a).inspire={turn:s.turn,pct:T(c,[.06,.08,.1,.15,.1])};if(c.rank===4&&!B.uses(a,'whi03')){const o=meleeAllies(s).find(x=>x!==a&&X.compatibleCharge?.(s,x));if(o){B.use(a,'whi03');X.charge(s,o,1)}}},{attack:false});
 reg('WHI-04','enemy',(s,a,t,c)=>{let n=0;for(const e of [t,...B.byHp(s,[t]).slice(0,2)])if(lash(s,a,e,c,T(c,[.9,1,1.1,1.25,1.05]))?.damage>0)n++;if(c.rank===4&&n){const top=topMelee(s,a);if(top)B.buff(s,a,top.operator,Math.min(.15,.05*n),{expiresTurn:s.turn,group:'whi04'})}});
 reg('WHI-05','enemy',(s,a,t,c)=>{lash(s,a,t,c,T(c,[1.5,1.6,1.7,1.9,1.6]));const top=topMelee(s,a);if(top&&A(t))B.hit(s,top,t,top.atk*T(c,[.5,.6,.7,.8,.65]),'physical',null,{operator163:'whi-follow'});if(c.rank===4&&A(t))B.brk(t)});
 X.caps.set('WHI-04',3);
 sig(WHI,'鞭刃','physical',[4,4,3],2,1,{onOrdinaryEvent:playCharge,execute(s,a){Q(a).sigUntil=s.turn+1}});

 /* ---------- 臨光 ---------- */
 const NEA='char_148_nearl';
 B.healBonus((s,a,t)=>{let pct=0;for(const n of X.allies(s).filter(x=>x.operator===NEA))pct=Math.max(pct,E(n,[.08,.1,.12])*(Q(n).sigUntil>=s.turn?2:1));const sp=B.supportLevel(s,NEA);if(sp)pct=Math.max(pct,[.05,.07,.1][sp.e]);return pct?{key:'pegasus',pct}:null});
 B.register(NEA,{
  validate(s,a,d,p){if(p.attack&&Q(a).mode?.until>=s.turn)throw Error('「急救模式」期間無法打出攻擊牌')},
  afterIncoming(s,a,e,c,r,ad){const q=Q(a);if(q.healHit===s.turn&&(r?.absorbed||0)+(r?.hpLoss||0)>0){q.healHit=-1;B.heal(s,a,a,a.max*.08,ad,{direct:false,sourceKind:'talent'})}},
  afterCard(s,a,d,p,c){if(healedSomeone(c))X.charge(s,a,1)},
  startPlayerTurn(s,a,ad){const q=Q(a);if(q.modeHeal?.turn===s.turn){healAll(s,a,q.modeHeal.rate,ad);if(q.modeHeal.extra){const low=B.lowestAllies(s,1)[0];if(low)B.heal(s,a,low,a.atk*.3,ad,{direct:false,sourceKind:'talent'})}delete q.modeHeal}if(q.sigHeal===s.turn){healAll(s,a,E(a,[.5,.6,.7]),ad);X.def(s,a,a,60)}}
 });
 reg('NEA-01','enemy',(s,a,t,c)=>{c.damage(t,T(c,[.95,1.05,1.15,1.35,1.1]));const low=B.lowestAllies(s,1)[0];if(low){c.heal(low,a.atk*T(c,[.35,.4,.45,.6,.45]),true);if(c.rank===4)X.def(s,a,low,30)}});
 reg('NEA-02','ally',(s,a,t,c)=>{const low=t.hp/t.max<.5;c.heal(t,a.atk*(low?T(c,[1.5,1.65,1.8,2.1,1.8]):T(c,[.9,1,1.1,1.25,1.1])),true);if(c.rank===4)X.def(s,a,t,40)},{attack:false});
 reg('NEA-03','otherAlly',(s,a,t,c)=>{X.guard(s,a,t);X.def(s,a,a,T(c,[40,50,60,90,60]));if(c.rank===4)Q(a).healHit=s.turn},{attack:false});
 reg('NEA-04','self',(s,a,t,c)=>{const q=Q(a),rate=T(c,[.35,.4,.45,.55,.45]);q.mode={until:s.turn+1};for(const x of X.allies(s))c.heal(x,a.atk*rate,true);if(c.rank===4){const low=B.lowestAllies(s,1)[0];if(low)c.heal(low,a.atk*.3)}q.modeHeal={turn:s.turn+1,rate,extra:c.rank===4}},{attack:false});
 reg('NEA-05','enemy',(s,a,t,c)=>{c.damage(t,T(c,[1.4,1.55,1.7,1.9,1.55]));for(const x of X.allies(s))c.heal(x,a.atk*T(c,[.25,.3,.35,.4,.35]),true);if(c.rank===4)X.def(s,a,a,60)});
 sig(NEA,'天馬之光','physical',[4,4,3],2,1,{execute(s,a,c,ad){const q=Q(a);q.sigUntil=s.turn+1;q.sigHeal=s.turn+1;healAll(s,a,E(a,[.5,.6,.7]),ad);X.def(s,a,a,60)}});

 /* ---------- 灰毫 ---------- */
 const ASH='char_431_ashlok';
 const fort=(s,a)=>Q(a).guardTurn!==s.turn||Q(a).sigUntil>=s.turn;
 const art=(s,a)=>1+(Q(a).guardTurn!==s.turn?E(a,[.1,.12,.14]):E(a,[.06,.08,.1]));
 B.aura(s=>X.allies(s).filter(a=>a.operator===ASH&&Q(a).sigUntil>=s.turn).map(a=>({target:a,key:'ashSig',def:-.3})));
 B.register(ASH,{
  validate(s,a,d){const q=Q(a);if(d.id==='ASH-02'&&(q.noGuard===s.turn||q.sigUntil>=s.turn))throw Error('本回合無法架盾');if(d.id==='ASH-04'&&q.guardTurn===s.turn)throw Error('本回合已架盾')},
  afterIncoming(s,a,e,c,r,ad){const q=Q(a);if(q.counter===s.turn&&(r?.absorbed||0)+(r?.hpLoss||0)>0&&A(e)){q.counter=-1;B.hit(s,a,e,a.atk*.8,'physical',ad,{operator163:'ash-counter'})}}
 });
 reg('ASH-01','enemy',(s,a,t,c)=>{const m=art(s,a),open=fort(s,a),others=B.byHp(s,[t]).slice(0,2);c.damage(t,T(c,[.85,.95,1.05,1.2,1])*m);if(open)for(const e of others)if(A(e))c.damage(e,T(c,[.4,.45,.5,.6,.5])*m);if(c.rank===4&&A(t))B.brk(t)});
 reg('ASH-02','otherAlly',(s,a,t,c)=>{X.guard(s,a,t);X.def(s,a,a,T(c,[50,60,70,100,70]));Q(a).guardTurn=s.turn;if(c.rank===4)Q(a).counter=s.turn},{attack:false});
 reg('ASH-03','self',(s,a,t,c)=>{B.buff(s,a,a.operator,T(c,[.2,.25,.3,.4,.25]),{group:'ash03'});c.drawDiscard(c.rank===4?2:1,1)},{attack:false});
 reg('ASH-04','enemy',(s,a,t,c)=>{Q(a).noGuard=s.turn;const m=art(s,a),rate=T(c,[.5,.55,.6,.7,.6]);for(const e of [t,...B.byHp(s,[t]).slice(0,2)]){for(let i=0;i<2&&A(e);i++)c.damage(e,rate*m);if(c.rank===4&&A(e))B.pctDown(s,a,e,'def',.1,s.turn,'ash04')}});
 reg('ASH-05','enemy',(s,a,t,c)=>{const m=art(s,a),rate=T(c,[.8,.9,1,1.2,.95]);if(!fort(s,a)){c.damage(t,rate*1.5*m);if(c.rank===4&&A(t)&&t.elite)B.brk(t);return}for(const e of all(c)){c.damage(e,rate*m);if(c.rank===4&&A(e)&&e.elite)B.brk(e)}});
 X.caps.set('ASH-01',3);X.caps.set('ASH-04',3);X.caps.set('ASH-05',6);
 sig(ASH,'全力轟擊','physical',[4,4,3],2,1,{onOrdinaryEvent:hitCharge,execute(s,a){Q(a).sigUntil=s.turn+1;B.buff(s,a,a.operator,E(a,[.4,.5,.6]),{remaining:null,expiresTurn:s.turn+1,group:'ashSig'})}});

 /* ---------- 隕星 ---------- */
 const MET='char_219_meteo';
 function blast(s,a,c){const q=Q(a);if(c.facts.metMult!=null)return c.facts.metMult;let p=false;if(q.fuse>0){q.fuse--;p=true}else p=B.seed(s,a,c.command.id+':met')<.3;c.facts.metMult=p?E(a,[1.4,1.5,1.6]):1;if(p)X.emit(s,'b25Blast',{source:a.uid});return c.facts.metMult}
 B.register(MET,{});
 const defDown=t=>Object.values(t.debuffs163?.def?.sources||{}).length>0||(t.armorReductions||[]).some(x=>x.applied>0);
 reg('MET-01','enemy',(s,a,t,c)=>{const m=blast(s,a,c),others=all(c).filter(e=>e!==t);c.damage(t,T(c,[.8,.88,.95,1.15,.95])*m);for(const e of others)c.damage(e,T(c,[.35,.4,.45,.55,.45])*m);if(c.rank===4&&A(t))B.brk(t)});
 reg('MET-02','enemy',(s,a,t,c)=>{const m=blast(s,a,c);for(const e of all(c)){c.damage(e,T(c,[.75,.85,.95,1.1,.9])*m);if(A(e)){B.pctDown(s,a,e,'def',T(c,[.15,.2,.25,.3,.25]),s.turn+1,'met02');if(c.rank===4&&e.elite)B.brk(e)}}});
 reg('MET-03','self',(s,a,t,c)=>{const q=Q(a);q.fuse=Math.max(q.fuse||0,c.rank===4?2:1);if(c.rank===3)B.buff(s,a,a.operator,.2,{group:'met03'});c.drawDiscard(T(c,[1,1,2,2,2]),1)},{attack:false});
 reg('MET-04','enemy',(s,a,t,c)=>{const m=blast(s,a,c);c.damage(t,T(c,[1,1.1,1.2,1.4,1.15])*m);if(c.rank===4&&A(t))B.pctDown(s,a,t,'def',.15,s.turn,'met04')});
 reg('MET-05','enemy',(s,a,t,c)=>{const m=blast(s,a,c);for(const e of all(c)){const had=defDown(e);c.damage(e,T(c,[.85,.95,1.05,1.25,1])*m);if(A(e)){B.burn(s,a,e,1,20,c);if(c.rank===4&&had)B.brk(e)}}});
 X.caps.set('MET-01',6);X.caps.set('MET-02',6);X.caps.set('MET-05',6);
 sig(MET,'彈幕覆蓋','physical',[8,8,7],2,1,{onOrdinaryEvent:(s,a,e)=>e.type==='ordinaryCardPlayed'&&e.actor===a.uid&&e.attack?(e.hitTargets?.length||0):0,execute(s,a,c,ad){for(const e of X.enemies(s)){for(let i=0;i<2&&A(e);i++)B.hit(s,a,e,a.atk*E(a,[.6,.7,.8]),'physical',ad,{operator163:'met-sig'});if(A(e))B.pctDown(s,a,e,'def',.3,s.turn+1,'metSig')}}});

 /* ---------- 熔泉 ---------- */
 const TOD='char_363_toddi';
 const siegeAmp=(a,t)=>(B.big(t)?E(a,[1.1,1.12,1.15]):1)*(B.sarkaz(t)?E(a,[1.3,1.35,1.4]):1);
 function bolt(s,a,t,c,scale){if(!A(t))return null;const q=Q(a);let extra=0,brk=false;if(q.aim!=null&&!c.facts.todAim){c.facts.todAim=true;if(B.big(t)){extra=q.aim;brk=true}delete q.aim}const r=c.damage(t,scale*siegeAmp(a,t)*(1+extra));if(brk&&A(t))B.brk(t);return r}
 B.vuln((s,a,t,type)=>{let v=t.b25Signal?.until>=s.turn?t.b25Signal.amount:0;if(type==='physical'&&t.b25SiegeMark?.until>=s.turn)v=Math.max(v,t.b25SiegeMark.amount);return v});
 B.register(TOD,{beginEnemyPhase(s,a,ad){const q=Q(a);for(const b of (q.bombs||[]).filter(b=>b.turn===s.turn))for(const uid of b.targets){const e=s.enemies.find(x=>x.uid===uid&&A(x));if(e)B.hit(s,a,e,a.atk*b.rate*siegeAmp(a,e),'physical',ad,{operator163:'tod-bomb'})}q.bombs=(q.bombs||[]).filter(b=>b.turn>s.turn)}});
 reg('TOD-01','enemy',(s,a,t,c)=>{bolt(s,a,t,c,c.rank===3&&B.big(t)?1.55:T(c,[1.05,1.15,1.25,1.4,1.15]));if(c.rank===4){const o=B.byHp(s,[t])[0];if(o)(Q(a).bombs??=[]).push({turn:s.turn,targets:[o.uid],rate:.4})}});
 reg('TOD-02','enemy',(s,a,t,c)=>{B.pctDown(s,a,t,'def',T(c,[.15,.2,.25,.3,.2]),s.turn+1,'todSignal');t.b25Signal={until:s.turn+1,amount:T(c,[.06,.08,.1,.12,.08])};if(c.rank===4)c.damage(t,.8*siegeAmp(a,t))},{attack:false});
 reg('TOD-03','self',(s,a,t,c)=>{Q(a).aim=T(c,[.25,.3,.35,.45,.3]);if(c.rank===4)c.draw(1)},{attack:false});
 reg('TOD-04','enemy',(s,a,t,c)=>{const others=B.byHp(s,[t]).slice(0,2).map(e=>e.uid);bolt(s,a,t,c,T(c,[1.5,1.65,1.8,2,1.65]));(Q(a).bombs??=[]).push({turn:s.turn,targets:[t.uid,...others],rate:T(c,[.3,.4,.5,.6,.5])});if(c.rank===4&&A(t))B.brk(t)});
 reg('TOD-05','enemy',(s,a,t,c)=>{const rate=T(c,[.8,.88,.95,1,.9]);bolt(s,a,t,c,rate);let second=t;if(!A(t))second=c.rank===4?B.byHp(s)[0]:null;if(A(second))bolt(s,a,second,c,rate)});
 sig(TOD,'熔岩破城','physical',[4,4,3],2,1,{onOrdinaryEvent:hitCharge,execute(s,a,c,ad){const main=X.enemies(s).find(B.big)||B.byHp(s)[0];if(!main)return;const others=X.enemies(s).filter(e=>e!==main);B.hit(s,a,main,a.atk*E(a,[2.8,3.1,3.4])*siegeAmp(a,main),'physical',ad,{operator163:'tod-sig'});for(const e of others)B.hit(s,a,e,a.atk*E(a,[.9,1,1.1])*siegeAmp(a,e),'physical',ad,{operator163:'tod-sig'});if(A(main))B.pctDown(s,a,main,'def',.3,s.turn+1,'todSig')}});

 /* ---------- 月禾 ---------- */
 const TSU='char_343_tknogi';
 B.reduce((s,a,e,c)=>{if(a.companion163||!s.team.some(x=>x.uid===a.uid))return null;let pct=0;const ratio=a.hp/a.max;for(const t of X.allies(s).filter(x=>x.operator===TSU)){const q=Q(t),sig=q.sigUntil>=s.turn,th=q.wide===s.turn||sig?.6:.4;if(ratio<th)pct=Math.max(pct,Math.min(.45,E(t,[.14,.17,.2])*(q.wideBoost===s.turn?1.5:1)*(sig?2:1)))}const sp=B.supportLevel(s,TSU);if(sp&&ratio<.4)pct=Math.max(pct,[.08,.1,.12][sp.e]);const f=a.b25First;if(f&&f.until>=s.turn&&c.single===true&&f.used!==s.turn){f.used=s.turn;pct=Math.max(pct,f.pct)}if(a.b25Ward?.until>=s.turn)pct=Math.max(pct,a.b25Ward.pct);if(a.b25Mountain?.until>=s.turn)pct=Math.max(pct,a.b25Mountain.pct);return pct?{key:'shelter',pct}:null});
 B.register(TSU,{startPlayerTurn(s,a,ad){const q=Q(a);if(q.sigHeal?.includes(s.turn))healAll(s,a,E(a,[.25,.3,.35]),ad)}});
 reg('TSU-01','enemy',(s,a,t,c)=>{c.damage(t,T(c,[.95,1.05,1.15,1.35,1.1]),0,'arts');if(c.rank===4){const low=B.lowestAllies(s,1)[0];if(low)c.heal(low,a.atk*.4)}},{damageType:'arts'});
 reg('TSU-02','self',(s,a,t,c)=>{for(const x of X.allies(s))x.b25First={until:c.rank===4?s.turn+1:s.turn,pct:T(c,[.25,.3,.35,.45,.3]),used:-1}},{attack:false});
 reg('TSU-03','self',(s,a,t,c)=>{for(const x of X.allies(s))c.heal(x,a.atk*T(c,[.25,.3,.35,.5,.35]),true);Q(a).wide=s.turn;if(c.rank===4)Q(a).wideBoost=s.turn},{attack:false});
 reg('TSU-04','ally',(s,a,t,c)=>{t.b25Ward={until:c.rank===4?s.turn+1:s.turn,pct:T(c,[.2,.25,.3,.4,.25])}},{attack:false});
 reg('TSU-05','self',(s,a,t,c)=>{for(const x of X.allies(s)){x.b25Mountain={until:s.turn+1,pct:T(c,[.1,.12,.15,.2,.15])};c.heal(x,a.atk*T(c,[.25,.3,.35,.45,.35]),true)}if(c.rank===4){const low=B.lowestAllies(s,1)[0];if(low)low.supportCamouflage163=s.turn}},{attack:false});
 sig(TSU,'森廻・永續','arts',[4,4,3],2,1,{onOrdinaryEvent:playCharge,execute(s,a,c,ad){const q=Q(a);q.sigUntil=s.turn+2;q.sigHeal=[s.turn+1,s.turn+2];healAll(s,a,E(a,[.25,.3,.35]),ad)}});

 /* ---------- 蜜蠟 ---------- */
 const BEE='char_344_beewax';
 const obelisk=a=>{const p=Q(a).obelisk;return A(p)?p:null};
 function raise(s,a,pct,until){const q=Q(a);const hp=Math.max(10,Math.floor(a.max*pct));q.obelisk={...X.pet(s,a,'obelisk',{hp,atk:0,def:a.def||0,res:a.res||0},null),until};X.emit(s,'b25Obelisk',{source:a.uid,hp});return q.obelisk}
 B.aura(s=>{const rows=[];for(const a of X.allies(s).filter(x=>x.operator===BEE)){const q=Q(a);if(q.atkTurn!==s.turn||q.sigUntil>=s.turn)rows.push({target:a,key:'phalanx',defFlat:E(a,[50,50,70]),resFlat:E(a,[20,20,25])});if(q.wall?.turn===s.turn)rows.push({target:a,key:'beeWall',resFlat:q.wall.res})}for(const t of X.allies(s))if(t.b25SupRes?.turn===s.turn)rows.push({target:t,key:'beeSupport',resFlat:t.b25SupRes.amount});return rows});
 B.intercept((s,a,e)=>{for(const b of X.allies(s).filter(x=>x.operator===BEE)){const p=obelisk(b);if(!p||p.until<s.turn||p.interceptTurn===s.turn)continue;return X.petIntercept(s,b,p,a,e,1)}return null});
 B.register(BEE,{
  validate(s,a,d,p,c){if(d.id==='BEE-05')B.limit(a,'bee05',[1,1,2,1,2][rk(c)],'「守衛尖碑」次數已用完')},
  afterCard(s,a,d,p){if(p.attack)Q(a).atkTurn=s.turn},
  afterIncoming(s,a,e,c,r,ad){const q=Q(a);if(q.healHit===s.turn&&(r?.absorbed||0)+(r?.hpLoss||0)>0){q.healHit=-1;B.heal(s,a,a,a.max*.08,ad,{direct:false,sourceKind:'talent'})}},
  startPlayerTurn(s,a,ad){const q=Q(a);if(q.atkTurn!==s.turn-1&&a.hp<a.max)B.heal(s,a,a,a.max*E(a,[.04,.05,.06]),ad,{direct:false,sourceKind:'talent'});const p=obelisk(a);if(p&&p.until<s.turn)p.hp=0},
  endPlayerTurn(s,a,ad){if(Q(a).sigUntil>=s.turn)for(const e of X.enemies(s))B.hit(s,a,e,a.atk*E(a,[.55,.65,.75]),'arts',ad,{operator163:'bee-sig'})},
  leave(s,a){const p=Q(a).obelisk;if(p)p.hp=0}
 });
 reg('BEE-01','enemy',(s,a,t,c)=>{for(const e of all(c))c.damage(e,T(c,[.45,.5,.55,.7,.55]),0,'arts');if(c.rank===4&&A(t))B.brk(t)},{damageType:'arts'});
 reg('BEE-02','enemy',(s,a,t,c)=>{for(const e of all(c))c.damage(e,T(c,[.85,.95,1.05,1.25,1]),0,'arts');if(c.rank===4)c.shield(a,60)},{damageType:'arts'});
 reg('BEE-03','enemy',(s,a,t,c)=>{raise(s,a,T(c,[.3,.35,.4,.5,.4]),s.turn+1);B.brk(t);if(c.rank===4)for(const e of all(c))c.damage(e,.4,0,'arts')},{attack:false,damageType:'arts'});
 reg('BEE-04','otherAlly',(s,a,t,c)=>{X.def(s,a,a,T(c,[60,80,100,130,80]));Q(a).wall={turn:s.turn,res:T(c,[10,15,20,25,20])};X.guard(s,a,t);if(c.rank===4)Q(a).healHit=s.turn},{attack:false});
 reg('BEE-05','enemy',(s,a,t,c)=>{B.use(a,'bee05');raise(s,a,.4,s.turn+1);for(const e of all(c)){c.damage(e,T(c,[.9,1,1.1,1.4,1.05]),0,'arts');if(A(e))B.stun(s,a,e)}},{damageType:'arts'});
 X.caps.set('BEE-01',6);X.caps.set('BEE-02',6);X.caps.set('BEE-05',6);
 sig(BEE,'荒漠沙暴','arts',[4,4,3],2,1,{onOrdinaryEvent:playCharge,execute(s,a){Q(a).sigUntil=s.turn+1}});

 /* ---------- 赫默 ---------- */
 const SIL='char_108_silent';
 B.healBonus((s,a,t)=>{if(a.profession!=='醫療'||!s.team.some(x=>x.uid===a.uid))return null;/* 只算出戰醫療（支援欄醫療的治療不吃） */let pct=0;for(const m of X.allies(s).filter(x=>x.operator===SIL))pct=Math.max(pct,E(m,[.05,.07,.1]));const sp=B.supportLevel(s,SIL);if(sp)pct=Math.max(pct,[.05,.07,.1][sp.e]);return pct?{key:'inject',pct}:null});
 B.register(SIL,{
  cost(s,a,d){return Q(a).healDisc===s.turn&&d.cost>=2&&d.id==='SIL-04'?-1:0},
  afterCard(s,a,d,p,c){if(d.id==='SIL-04'&&Q(a).healDisc===s.turn)delete Q(a).healDisc;if(healedSomeone(c))X.charge(s,a,1)},
  startPlayerTurn(s,a,ad){const q=Q(a);if(q.drone?.left>0){healAll(s,a,q.drone.rate,ad);q.drone.left--}if(q.swarm?.left>0){healAll(s,a,q.swarm.rate*2,ad);q.swarm.left--}}
 });
 reg('SIL-01','ally',(s,a,t,c)=>{c.heal(t,a.atk*T(c,[1.15,1.25,1.35,1.6,1.25]),true);if(c.rank===4)c.cleanse(t,1)},{attack:false});
 reg('SIL-02','self',(s,a,t,c)=>{Q(a).drone={left:c.rank===4?3:2,rate:T(c,[.15,.18,.2,.3,.2])};X.emit(s,'b25MedDrone',{source:a.uid})},{attack:false});
 reg('SIL-03','self',(s,a,t,c)=>{X.buff(s,a,{owner:a.operator,effect:'heal'},T(c,[.15,.2,.25,.35,.2]),{remaining:null,expiresTurn:s.turn+1,group:'sil03'});if(c.rank===4)Q(a).healDisc=s.turn},{attack:false});
 reg('SIL-04','ally',(s,a,t,c)=>{const raw=a.atk*T(c,[2,2.2,2.4,2.8,2.3]),missing=t.max-t.hp,got=c.heal(t,raw,true);const over=Math.floor(Math.max(0,raw-Math.max(got,missing)));if(over>0)c.shield(t,Math.min(over,Math.floor(t.max*.25)),false);if(c.rank===4)c.cleanse(t,99)},{attack:false});
 reg('SIL-05','self',(s,a,t,c)=>{for(const x of B.lowestAllies(s,2))c.heal(x,a.atk*T(c,[.85,.95,1.05,1.2,1]),true);if(c.rank===4&&Q(a).drone)Q(a).drone.left++},{attack:false});
 sig(SIL,'無人機群','arts',[4,4,3],2,1,{execute(s,a){Q(a).swarm={left:2,rate:E(a,[.25,.3,.35])};X.emit(s,'b25MedDrone',{source:a.uid,count:2})}});

 /* ---------- 初雪 ---------- */
 const PRA='char_174_slbell';
 const echo=(s,a,t,c,scale,extra=0)=>{const o=B.byHp(s,[t])[0];if(o)c.damage(o,scale*(E(a,[.5,.5,.55])+extra),0,'arts')};
 B.register(PRA,{});
 const praDown=(a,t)=>Object.keys(t.debuffs163?.def?.sources||{}).some(k=>k.startsWith(a.uid+':pra'));
 B.vuln((s,a,t)=>{if(t.hp/t.max>=.4)return 0;let v=0;for(const p of X.allies(s).filter(x=>x.operator===PRA&&L(x)>=1))v=Math.max(v,E(p,[0,.1,.15]));return v});
 reg('PRA-01','enemy',(s,a,t,c)=>{const rate=T(c,[1.05,1.15,1.25,1.45,1.2]);c.damage(t,rate,0,'arts');echo(s,a,t,c,rate,c.rank===4?.15:0)},{damageType:'arts'});
 reg('PRA-02','enemy',(s,a,t,c)=>{for(const e of [t,...B.byHp(s,[t]).slice(0,c.rank===4?2:1)])B.weaken(e,T(c,[.12,.15,.18,.25,.15]))},{attack:false});
 reg('PRA-03','self',(s,a,t,c)=>{const until=c.rank===3?s.turn+1:s.turn;for(const e of X.enemies(s)){B.pctDown(s,a,e,'def',T(c,[.2,.25,.3,.35,.25]),until,'praShock');B.resFlat(s,e,T(c,[15,20,25,30,20]),until);if(c.rank===4)c.damage(e,.4,0,'arts')}},{attack:false});
 reg('PRA-04','enemy',(s,a,t,c)=>{const had=c.rank===4?t.hp/t.max<.4:praDown(a,t),rate=T(c,[1.05,1.15,1.25,1.45,1.2]);c.damage(t,rate,0,'arts');echo(s,a,t,c,rate);if(had&&A(t))B.brk(t)},{damageType:'arts'});
 reg('PRA-05','enemy',(s,a,t,c)=>{for(const e of [t,B.byHp(s,[t])[0]].filter(Boolean)){c.damage(e,T(c,[1.1,1.2,1.3,1.5,1.25]),0,'arts');if(c.rank===4&&A(e)&&e.hp/e.max<.4)B.brk(e)}},{damageType:'arts'});
 X.caps.set('PRA-01',2);X.caps.set('PRA-04',2);X.caps.set('PRA-05',2);
 sig(PRA,'自然震懾・極寒','arts',[4,4,3],2,1,{onOrdinaryEvent:playCharge,execute(s,a){for(const e of X.enemies(s)){B.pctDown(s,a,e,'def',E(a,[.35,.4,.45]),s.turn+1,'praSig');B.resFlat(s,e,E(a,[25,30,35]),s.turn+1)}}});

 /* ---------- 格勞克斯 ---------- */
 const GLC='char_326_glacus';
 const amp=(a,t)=>B.flying(t)?E(a,[1.4,1.5,1.55]):1;
 B.register(GLC,{validate(s,a,d,p,c){if(d.id==='GLC-04')B.limit(a,'glc04',rk(c)===4?2:1,'「反制電磁脈衝」次數已用完')}});
 reg('GLC-01','enemy',(s,a,t,c)=>{c.damage(t,(T(c,[.95,1.05,1.15,1.35,1.1])+(c.rank===4&&B.flying(t)?.3:0))*amp(a,t),0,'arts');B.slow(s,a,t)},{damageType:'arts'});
 reg('GLC-02','enemy',(s,a,t,c)=>{const o=B.byHp(s,[t])[0];for(const e of [t,o].filter(Boolean))c.damage(e,T(c,[.65,.72,.8,.95,.8])*amp(a,e),0,'arts');B.slow(s,a,t);if(c.rank===4&&o)B.slow(s,a,o)},{damageType:'arts'});
 reg('GLC-03','enemy',(s,a,t,c)=>{B.weaken(t,T(c,[.15,.2,.25,.35,.2]));if((B.slowed(t)||c.rank===4)&&B.uses(a,'glc03bind')<2){B.use(a,'glc03bind');B.bind(s,a,t)}},{attack:false});
 reg('GLC-04','enemy',(s,a,t,c)=>{B.use(a,'glc04');for(const e of all(c)){const fly=B.flying(e);c.damage(e,T(c,[.8,.9,1,1.2,.9])*amp(a,e)*(fly&&c.rank!==4?2:1),0,'arts');if(A(e)){if(fly)B.stun(s,a,e);else B.bind(s,a,e)}}B.slow(s,a,t)},{damageType:'arts'});
 reg('GLC-05','enemy',(s,a,t,c)=>{const had=B.slowed(t);c.damage(t,T(c,[1.5,1.65,1.8,2,1.65])*amp(a,t),0,'arts');B.slow(s,a,t);if(had&&A(t))B.brk(t);if(c.rank===4)for(const e of B.byHp(s,[t]).slice(0,2))B.slow(s,a,e)},{damageType:'arts'});
 X.caps.set('GLC-02',2);X.caps.set('GLC-04',6);
 sig(GLC,'全頻干擾','arts',[4,4,3],2,1,{execute(s,a,c,ad){for(const e of X.enemies(s)){B.slow(s,a,e,true);if(B.flying(e)){B.hit(s,a,e,a.atk*E(a,[1.2,1.35,1.5]),'arts',ad,{operator163:'glc-sig'});if(A(e))B.stun(s,a,e)}else if(B.big(e))B.brk(e);else B.bind(s,a,e)}}});

 /* ---------- 獅蠍 ---------- */
 const MAN='char_215_mantic';
 const hidden=(s,a)=>Q(a).hidden===true||Q(a).lurkUntil>=s.turn;
 B.reduce((s,a)=>{if(a.operator!==MAN||!A(a))return null;const q=Q(a);let r=null;if(q.evadeTurn!==s.turn){q.evadeTurn=s.turn;r={key:'manEvade',pct:.5}}return r});
 B.reduce((s,a)=>a.operator===MAN&&Q(a).lurkGuard===s.turn?{key:'manLurk',pct:.2}:null);
 B.register(MAN,{
  init(s,a){Q(a).hidden=true},
  isCamouflage:(s,a)=>hidden(s,a),
  startPlayerTurn(s,a){const q=Q(a);if(q.attackTurn!==s.turn-1)q.hidden=true},
  afterCard(s,a,d,p,c){const q=Q(a);if(!p.attack)return;q.attackTurn=s.turn;if(q.ambushKeep===s.turn){delete q.ambushKeep}else if(!(q.lurkUntil>=s.turn))q.hidden=false;if(c.facts.manRehide)q.hidden=true}
 });
 /* 隱匿的殺手：「迷彩狀態」含其他來源給的迷彩（夜鶯／月禾 M3B 等 supportCamouflage163），與敵方點名判定一致。 */
 const ambush=(s,a)=>hidden(s,a)||a.supportCamouflage163>=s.turn?1+E(a,[.3,.35,.4]):1;
 reg('MAN-01','enemy',(s,a,t,c)=>{const m=ambush(s,a);for(const e of all(c)){c.damage(e,T(c,[.4,.45,.5,.65,.5])*m);if(c.rank===4)B.weaken(e,.1)}});
 reg('MAN-02','enemy',(s,a,t,c)=>{const m=ambush(s,a);for(const e of all(c)){c.damage(e,T(c,[.3,.35,.4,.55,.4])*m);if(A(e)){B.slow(s,a,e);if(c.rank===4)B.weaken(e,.15)}}});
 reg('MAN-03','self',(s,a,t,c)=>{const q=Q(a);q.lurkUntil=s.turn+1;q.hidden=true;c.drawDiscard(T(c,[1,1,2,2,1]),1);if(c.rank===3)B.buff(s,a,a.operator,.2,{group:'man03'});if(c.rank===4)q.lurkGuard=s.turn},{attack:false});
 reg('MAN-04','enemy',(s,a,t,c)=>{const m=ambush(s,a);for(const e of all(c)){c.damage(e,T(c,[.8,.9,1,1.25,.95])*m);if(c.rank===4&&A(e)&&!B.big(e))B.weaken(e,.2)}if(A(t))B.stun(s,a,t)});
 reg('MAN-05','enemy',(s,a,t,c)=>{const m=ambush(s,a);for(const e of all(c))c.damage(e,T(c,[.85,.95,1.05,1.3,1])*m);const low=B.pick(s).slice().sort((x,y)=>x.hp-y.hp||String(x.uid).localeCompare(String(y.uid)))[0];if(low)c.damage(low,T(c,[.6,.7,.8,.9,.8])*m);if(c.rank===4&&c.facts.kills.length)c.facts.manRehide=true});
 for(const id of ['MAN-01','MAN-02','MAN-04','MAN-05'])X.caps.set(id,6);
 sig(MAN,'暗夜伏擊','physical',[3,3,3],1,2,{onOrdinaryEvent:hitCharge,execute(s,a){Q(a).hidden=true;Q(a).ambushKeep=s.turn}});

 (window.FrontierOperatorEffectExtensionsV113??=[]).push(({register})=>{for(const args of effects)register(...args)});
 (window.FrontierOperatorSignatureExtensionsV113??=[]).push(defs=>Object.assign(defs,sigs));
 B.five={effects:effects.map(e=>e[0]),sigs:Object.keys(sigs)};
})();
