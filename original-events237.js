'use strict';
// Event mechanics are run-local. Recruitment changes use the existing replay ledger.
window.FrontierOriginal237Rules=(()=>{
 const kinds={
  'encounter121:victoria:2':'veteran','encounter121:victoria:12':'music',
  'encounter143:chernobog:1':'advance','encounter143:kazimierz:0':'royal',
  'original237:commission':'commission','original237:art':'art','original237:scholar':'scholar',
  'original237:feeding':'feeding','original237:physician':'physician','original237:debt':'debt'
 };
 function apply(g,a,catalog,run){
  const e=run?.event,s=e?.original237,kind=kinds[e?.id];
  if(a.action==='hope'&&a.key?.startsWith('music-node:')){
   if(!run||run.grayDepth156||a.node!==run.expedition.current||a.event!==(e?.id||e?.type)||!run.curios?.owned.some(x=>x.id==='E237M'&&x.enabled)||run.musicAcquired237===a.node)throw Error('無效的音樂收藏品收益。');
   const receipt=run.number+':'+a.node+':'+a.event+':'+a.key;
   if(a.receipt!==receipt||g.receipts.some(x=>x.type==='original237'&&x.args.receipt===receipt))throw Error('收藏品收益已領取。');
   FrontierExpeditionRecruit144.gain(g,1,'original237',receipt);return;
  }
  if(!run||run.grayDepth156||!s||!kind||s.kind!==kind||a.node!==run.expedition.current||a.event!==e.id||s.phase==='result')throw Error('事件獎勵來源已失效。');
  const receipt=run.number+':'+a.node+':'+a.event+':'+a.key;
  if(g.receipts.some(x=>x.type==='original237'&&x.args.receipt===receipt))throw Error('事件獎勵已領取。');
  if(a.receipt!==receipt)throw Error('事件獎勵識別不符。');
  if(a.action==='promote'){
   const u=g.roster.find(x=>x.id===a.operator),max=u&&Math.min(catalog[u.id].rarity===3?1:2,g.snapshot.unlockedElite[u.id]||0);
   if(!['veteran','advance'].includes(kind)||!u||u.away153||u.elite>=max||kind==='advance'&&catalog[u.id].rarity>5)throw Error('此幹員不符合免費進階條件。');
   u.elite=max;
  }else if(a.action==='ticket'){
   if(!['commission','royal','feeding'].includes(kind)||!['pair','all','royal'].includes(a.key)||kind==='feeding'&&a.key!=='pair')throw Error('無效的事件招募券。');
   const t=FrontierExpeditionRecruit144.ticket(g,'original237:'+receipt);
   t.roles=a.key==='pair'?t.roles.slice(0,2):[...FrontierExpeditionRecruit144.roles];t.kind=a.key==='pair'?'eventPair':'universal';t.name=a.key==='pair'?'雙職招募券':a.key==='royal'?'皇家人事函':'高級人事調度函';
   if(a.key==='royal')t.free237=true;
   g.tickets.push(t);
  }else if(a.action==='hope'){
   const valid=kind==='feeding'&&a.key.startsWith('feed:')?s.phase==='feeding':a.key.startsWith('music-node:')&&run.curios?.owned.some(x=>x.id==='E237M'&&x.enabled);
   if(!valid)throw Error('無效的事件希望來源。');
   FrontierExpeditionRecruit144.gain(g,1,'original237',receipt);
  }else throw Error('無效的事件操作。');
 }
 return{kinds,apply};
})();
window.FrontierOriginal237=(()=>{
 const E=FrontierExpeditionRecruit144,U=FrontierCapture.units,K=FrontierOriginal237Rules.kinds;
 const active=(r=R())=>!!r&&!r.grayDepth156&&r.recruitment144?.snapshot.nodeRules215===1;
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const titles={veteran:'高盧老兵',advance:'先遣小隊',royal:'「皇家爭執」',music:'音樂挑戰',commission:'委託冒險者',art:'藝術與瘋狂',scholar:'海嗣學者',feeding:'設身處地',physician:'醫者之志',debt:'遺物的追索者'};
 const bodies={veteran:'老兵講述著早已消逝的榮耀。聽完故事後，他願意分出補給，協助一名幹員完成進階。',advance:'先遣隊與你交換沿路消息，並提供一次訓練支援。',royal:'兩位自稱皇帝的旅人爭執不休。他們各自提出招募支援，想請你為自己作證。',music:'樂手邀請你共同完成一首曲子。每次投入3源石碇，成功率依序為20%、40%、60%、80%、100%；成功便取得「華美容貌」。隨時可以離開。',commission:'即將離開的冒險者願意替你聯絡後援。完整招募券可以留待稍後使用；招募仍須支付對應希望。',art:'兩件作品似乎出自同一位作者。你可以補齊缺少的作品，或將《坎德之花》與《麻木與庸俗》交還，換取《世間的美與醜》。',scholar:'學者希望你協助測試實驗裝備。它可能是有用的收藏品，也可能是帶有副作用的活體樣本。',feeding:'你看見教徒餵食恐魚。每次由一名存活幹員付出目前生命的10%（至少1，必須能存活），換取一次餵食機會；第一次必定成功，後續成功率50%。成功後從三種報酬選一種。',physician:'行醫請你護送採藥。接受遺物可取得兩件收藏品，但下一個不期而遇會有人追索；只收藥草則讓存活幹員恢復10%生命。',debt:'追索者攔住隊伍，要求交出先前收下的經書。你可以支付旅費化解，或自行選擇一名幹員承擔衝突。原本的事件仍在前方等待。'};
 const additions=[['commission','victoria'],['art','victoria'],['scholar','iberia'],['feeding','iberia'],['physician','iberia']];
 for(const[k,region]of additions)FrontierAdventure.registerRegional143({id:'original237:'+k,region,index:0,original237:true,title:titles[k],body:bodies[k],profile:0});
 FrontierAdventure.events['original237:debt']={title:titles.debt,choice:bodies.debt};
 const entries=FrontierCurioData.entries;
 const eligible=FrontierCurioOriginal137.eligible;FrontierCurioOriginal137.eligible=(r,id)=>!id.startsWith('E237')&&eligible(r,id);
 FrontierCurioEngine.registerOriginal('E237M','event237',null,()=>false,()=>{});
 FrontierCurioEngine.registerOriginal('E237A','event237',null,()=>false,()=>{});
 FrontierCurioEngine.registerOriginal('E237P','battleStart','battle',()=>true,(e,c)=>{for(const a of c.team.filter(a=>a.hp>0))c.shield(a,20)});
 FrontierCurioEngine.registerOriginal('E237C','turnStart','turn',()=>true,(e,c)=>{c.draw(1);for(const a of c.team.filter(a=>a.hp>0))a.hp=Math.max(1,a.hp-Math.max(1,Math.ceil(a.max*.02)));FrontierCombat.sync()});
 const owned=id=>R().curios.owned.some(x=>x.id===id),available=id=>!owned(id)&&FrontierCurioEngine.implemented.has(id);
 function give(id){if(!id||!FrontierCurioEngine.gain(R().curios,id))return false;db.curioArchive??={version:1,ids:[]};if(!db.curioArchive.ids.includes(id))db.curioArchive.ids.push(id);FrontierCurios.emit('acquire',{id});return true}
 const ctx=()=>{const r=R(),e=r?.event,s=e?.original237;return active(r)&&s&&K[e.id]===s.kind?{r,e,s}:null};
 function activate(){const r=R(),e=r?.event,kind=K[e?.id];if(!active(r)||!kind||e.claimed||e.original237||e.familiar136&&e.familiar136.phase!=='choose')return false;delete e.familiar136;e.roll??=0;e.original237={version:1,kind,phase:'choose',attempts:0,feeds:0,result:'',offers:[]};return true}
 function command(action,key,operator){const{r,e}=ctx(),receipt=r.number+':'+r.expedition.current+':'+e.id+':'+key;r.recruitment144=E.command(r.recruitment144,{id:crypto.randomUUID(),seq:r.recruitment144.seq+1,type:'original237',args:{node:r.expedition.current,event:e.id,action,key,operator,receipt}},U,r);if(action==='promote')FrontierRecruitUI144.sync()}
 function finish(text){const{e,s}=ctx();s.phase='result';s.result=text;e.claimed=true;FrontierCombat.sync();FrontierAdventure.note(e.id,titles[s.kind]+'：'+text);save();render();return true}
 const promotable=()=>{const c=ctx();return c?c.r.recruitment144.roster.filter(u=>!u.away153&&u.elite<Math.min(U[u.id].rarity===3?1:2,c.r.recruitment144.snapshot.unlockedElite[u.id]||0)&&(c.s.kind!=='advance'||U[u.id].rarity<=5)):[]};
 const costHp=a=>Math.max(1,Math.ceil(a.hp*.1));
 function rows(){const c=ctx();if(!c)return[];const{r,s}=c,g=r.recruitment144,row=(id,name,effect,disabled=false)=>({id,name,effect,disabled});
  if(s.phase==='result')return[row('finish',s.kind==='debt'?'返回原本事件':'繼續前進','本次結果已保存，不會重複領取。')];
  if(s.phase==='operator')return(r.team.filter(a=>a.hp>costHp(a))).map(a=>row('operator:'+a.id,U[a.id]?.name||a.id,'失去 '+costHp(a)+' HP，不會倒下。')).concat(row('back','返回','尚未支付生命。'));
  if(s.phase==='promote')return promotable().map(u=>row('promote:'+u.id,U[u.id].name,'E'+u.elite+' → E'+Math.min(U[u.id].rarity===3?1:2,g.snapshot.unlockedElite[u.id])+'；不消耗希望與招募券。')).concat(row('back','返回','不進行進階。'));
  if(s.phase==='feeding')return[row('reward:coins','取走源石碇','源石碇 +4。'),row('reward:hope','換取希望','希望 +1。'),row('reward:ticket','聯絡後援','取得一張完整雙職招募券；仍須支付招募希望。',g.tickets.some(t=>t.id.includes(':feeding:pair')))];
  if(s.phase==='again')return[row('feed','繼續餵食','再付生命，50%成功；失敗沒有報酬。',s.feeds>=5||!r.team.some(a=>a.hp>costHp(a))),row('leave','就此收手','保留已取得的報酬。最多餵食5次。')];
  if(s.phase==='offer')return s.offers.map(id=>row('take:'+id,entries[id].name,entries[id].effect)).concat(row('skip','放棄物品','不退還已支付代價。'));
  if(['advance','veteran'].includes(s.kind))return[row('promote','選擇幹員進階',s.kind==='advance'?'五星以下；只提升至局外已解鎖階段。':'不限星級；只提升至局外已解鎖階段。',!promotable().length),row('leave','繼續前行','不進行進階。')];
  if(['royal','commission'].includes(s.kind))return[row('pair',s.kind==='royal'?'接受招募支援':'委託聯絡兩個職業',(s.kind==='royal'?'免費':'消耗2源石碇')+'；取得完整雙職券，使用時支付希望。',r.fieldPoints<(s.kind==='royal'?0:2)),row(s.kind==='royal'?'royal':'all',s.kind==='royal'?'請皇帝親自舉薦':'委託通用招募',s.kind==='royal'?'消耗8源石碇；取得一張免希望的通用券。僅能招募或晉升出發時已解鎖幹員。':'消耗5源石碇；取得完整通用券，使用時支付希望。',r.fieldPoints<(s.kind==='royal'?8:5)),row('leave','離開','不消耗資源。')];
  if(s.kind==='music')return[row('play','共同完成曲子','消耗3源石碇；本次成功率 '+Math.min(100,(s.attempts+1)*20)+'%；累計已花 '+s.attempts*3+'。',r.fieldPoints<3||!available('E237M')),row('leave','就此離開','保留源石碇；先前投入不退還。')];
  if(s.kind==='art')return[row('art:exchange','交還兩件作品','失去《坎德之花》《麻木與庸俗》，取得《世間的美與醜》。',!owned('R138')||!owned('R139')||!available('E237A')),row('art:R138','尋找《坎德之花》','消耗4源石碇，取得該收藏品。',r.fieldPoints<4||!available('R138')),row('art:R139','尋找《麻木與庸俗》','消耗4源石碇，取得該收藏品。',r.fieldPoints<4||!available('R139')),row('leave','離開','作品組合需要兩件收藏品；保留目前持有物。')];
  if(s.kind==='scholar')return[row('experiment','接受實驗品','75%獲得一件普通收藏品，25%取得帶副作用的實驗樣本。',!available('E237C')&&!FrontierNodeOriginal215.pool().length),row('leave','拒絕測試','不取得實驗品。')];
  if(s.kind==='feeding')return[row('feed','準備餵食','自行選擇付出生命的幹員；第一次必定成功。',!r.team.some(a=>a.hp>costHp(a))),row('leave','離開','不支付生命。')];
  if(s.kind==='physician')return[row('relics','接受遺物','取得便攜經書與一件隨機收藏品；引來一次追索。',!available('E237P')),row('herbs','只收藥草','存活幹員各恢復10%最大生命。'),row('leave','婉拒報酬','不取得物品。')];
  if(s.kind==='debt')return[row('pay','支付旅費','消耗5源石碇，保留經書。',r.fieldPoints<5),row('confront','掩護隊伍通過','自行選擇一名存活幹員，失去目前生命10%。',!r.team.some(a=>a.hp>costHp(a))),row('return','交出經書','失去便攜經書，化解追索。',!owned('E237P'))];
  return[];
 }
 function choose(id){const c=ctx();if(!c||!rows().some(x=>x.id===id&&!x.disabled))return false;const{r,e,s}=c;
  if(id==='finish'){if(s.resume){r.event=s.resume;activate();save();render();return true}completeNode();return true}
  if(id==='leave')return finish('你們保留已有物資，繼續前行。');
  if(id==='back'){s.phase=s.kind==='feeding'&&s.feeds?'again':'choose';save();render();return true}
  if(id==='promote'){s.phase='promote';save();render();return true}
  if(id.startsWith('promote:')){const op=id.slice(8);command('promote','promote',op);return finish(U[op].name+'已免費進階，卡牌與能力已更新。')}
  if(['pair','all','royal'].includes(id)){const cost=s.kind==='royal'?(id==='pair'?0:8):(id==='pair'?2:5);command('ticket',id);r.fieldPoints-=cost;return finish('取得'+(id==='pair'?'完整雙職招募券':id==='royal'?'皇家人事函（免希望）':'完整通用招募券')+'；消耗'+cost+'源石碇。可使用下方招募券按鈕招募。')}
  if(id==='play'){r.fieldPoints-=3;s.attempts++;if(random()<s.attempts*.2||s.attempts===5){give('E237M');r.musicAcquired237=r.expedition.current;return finish('曲子終於完成。取得華美容貌；共消耗'+s.attempts*3+'源石碇。')}s.result='這次沒有完成曲子。累計花費'+s.attempts*3+'源石碇。';save();render();return true}
  if(id.startsWith('art:')){if(id==='art:exchange'){if(!give('E237A'))return false;r.curios.owned=r.curios.owned.filter(x=>!['R138','R139'].includes(x.id));return finish('交還兩件作品，取得《世間的美與醜》。')}const curio=id.slice(4);if(!give(curio))return false;r.fieldPoints-=4;return finish('消耗4源石碇，取得'+entries[curio].name+'。')}
  if(id==='experiment'){const pool=FrontierNodeOriginal215.pool(),bad=available('E237C')&&(random()<.25||!pool.length),curio=bad?'E237C':pool[Math.floor(random()*pool.length)];if(!give(curio))return false;return finish('取得'+entries[curio].name+'。'+entries[curio].effect)}
  if(id==='feed'||id==='confront'){s.phase='operator';save();render();return true}
  if(id.startsWith('operator:')){const a=r.team.find(a=>a.id===id.slice(9));a.hp-=costHp(a);FrontierCombat.sync();if(s.kind==='debt'){delete r.physicianDebt237;return finish('隊伍付出代價後脫身，保留經書。')}s.feeds++;if(s.feeds===1||random()<.5){s.phase='feeding';s.result='餵食成功，請選一項報酬。'}else{s.phase='again';s.result='餵食失敗，沒有獲得報酬。'}save();render();return true}
  if(id.startsWith('reward:')){if(id==='reward:coins')r.fieldPoints+=4;else if(id==='reward:hope')command('hope','feed:'+s.feeds);else command('ticket','pair');s.phase='again';s.result='已取得'+({'reward:coins':'4源石碇','reward:hope':'1希望','reward:ticket':'完整雙職招募券'})[id]+'。';save();render();return true}
  if(id==='herbs'){for(const a of r.team.filter(a=>a.hp>0))a.hp=Math.min(a.max,a.hp+FrontierEnvironment.healing(Math.ceil(a.max*.1)));return finish('存活幹員各恢復10%最大生命（受地區治療效果影響）。')}
  if(id==='relics'){const pool=FrontierNodeOriginal215.pool(),other=pool[Math.floor(random()*pool.length)];give('E237P');if(other)give(other);r.physicianDebt237={node:r.expedition.current};return finish('取得便攜經書'+(other?'與'+entries[other].name:'；其他收藏品已收齊')+'。下一個不期而遇將出現追索者。')}
  if(id==='pay'||id==='return'){if(id==='pay')r.fieldPoints-=5;else r.curios.owned=r.curios.owned.filter(x=>x.id!=='E237P');delete r.physicianDebt237;return finish(id==='pay'?'支付5源石碇後化解追索，保留經書。':'交還經書，追索者讓開道路。')}
  return false;
 }
 const enter=FrontierExpedition.enterNode;FrontierExpedition.enterNode=function(...args){const before=R()?.event,out=enter(...args),r=R();if(active(r)&&r.event!==before){const debt=r.physicianDebt237;if(debt&&debt.node!==r.expedition.current&&r.event?.type==='frontierEvent'){const resume=structuredClone(r.event);r.event={type:'frontierEvent',id:'original237:debt',claimed:false};activate();r.event.original237.resume=resume;delete r.physicianDebt237;save();render()}else if(activate()){save();render()}}return out};
 const view=eventView;eventView=function(...args){const c=ctx();if(!c)return view(...args);const{s}=c;document.querySelector('#app').innerHTML=runHeader()+'<section class="panel event-panel original237"><small>不期而遇</small><h2>'+titles[s.kind]+'</h2><p>'+esc(s.phase==='result'?s.result:bodies[s.kind])+'</p>'+(s.result&&s.phase!=='result'?'<p class="original237-result" role="status">'+esc(s.result)+'</p>':'')+'<div class="original237-options">'+rows().map(o=>'<button '+(o.disabled?'disabled ':'')+(o.id.startsWith('take:')?'data-curio="'+o.id.slice(5)+'" ':'')+'onclick="FrontierOriginal237.choose(\''+o.id+'\')"><b>'+esc(o.name)+'</b><small>'+esc(o.effect)+'</small></button>').join('')+'</div></section>'+bagHtml()};
 const done=completeNode;completeNode=function(...args){const r=R(),e=r?.event,n=r?.expedition&&E.nodes(r).find(n=>n.id===r.expedition.current);if(active(r)&&e&&!r.battle&&n&&!['battle','elite','boss'].includes(n.type)&&r.curios.owned.some(x=>x.id==='E237M'&&x.enabled)&&r.musicAcquired237!==r.expedition.current){
   const key='music-node:'+r.expedition.current,event=e.id||e.type,receipt=r.number+':'+r.expedition.current+':'+event+':'+key;
   if(!r.recruitment144.receipts.some(x=>x.args?.receipt===receipt)){const args={node:r.expedition.current,event,action:'hope',key,receipt};r.recruitment144=E.command(r.recruitment144,{id:crypto.randomUUID(),seq:r.recruitment144.seq+1,type:'original237',args},U,r)}
  }return done(...args)};
 const check=checkBattle;checkBattle=function(...args){const r=R(),b=r?.battle;if(active(r)&&b&&b.type!=='boss'&&r.team.every(a=>a.hp<=0)&&owned('E237A')&&!r.curios.runUsed.E237A){r.curios.runUsed.E237A=1;for(const a of r.team){a.hp=Math.max(1,Math.ceil(a.max*.1));a.downed=false}FrontierCombat.sync();toast('《世間的美與醜》生效：全隊恢復10%生命。')}return check(...args)};
 const valid=validSave;validSave=function(v){if(!valid(v))return false;const r=v.run,s=r?.event?.original237;if(!s)return true;return active(r)&&K[r.event.id]===s.kind&&s.version===1&&['choose','promote','operator','feeding','again','offer','result'].includes(s.phase)&&Number.isInteger(s.attempts)&&s.attempts>=0&&s.attempts<=5&&Number.isInteger(s.feeds)&&s.feeds>=0&&s.feeds<=5&&typeof s.result==='string'&&s.result.length<800&&Array.isArray(s.offers)&&s.offers.every(id=>entries[id])&&r.event.claimed===(s.phase==='result')};
 const style=document.createElement('style');style.textContent='.original237{min-width:0}.original237 p{line-height:1.7;overflow-wrap:anywhere}.original237-options{display:grid;gap:10px;grid-template-columns:1fr}.original237-options>button{width:100%;min-width:0;min-height:52px;text-align:left;white-space:normal;padding:12px}.original237-options b,.original237-options small{display:block;overflow-wrap:anywhere}.original237-options small{font-size:12px;line-height:1.55;margin-top:5px}.original237-result{padding:10px;border-left:2px solid #79b7bf;background:#182b32}';document.head.append(style);
 return{active,activate,rows,choose,promotable,give,titles};
})();
