'use strict';
window.FrontierGrayDepth156 = (() => {
  if(!document.getElementById('gray156-style')){const style=document.createElement('link');style.id='gray156-style';style.rel='stylesheet';style.href='gray-depth156.css?v=codex257modulebalance';document.head.append(style);}
  const rules = FrontierGrayDepthRules156;
  const eliteSpecies=new Set(Object.values(FrontierRegionalEnemies.roster).flatMap(roster=>roster.elite));
  const active = () => !!R()?.grayDepth156 && !R().result;
  const state = () => R().grayDepth156;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const action = (name, fn) => FrontierRuntime.perform('gray156-' + name, () => {fn();save();render();});
  // 鏽蝕的鐵錘（原作 rogue_2_relic_grace_49，buff shop_discount up:-0.5）：灰域縱深限定收藏品。
  const HAMMER='G156H';
  (()=>{
    const old=FrontierCurioData;if(old.entries[HAMMER])return;
    const entry=Object.freeze({id:HAMMER,name:'鏽蝕的鐵錘',effect:'詭異行商的商品售價 -50%（最低 1）。',category:4,catalogType:'run_curio',rank:'rare',rarity:4,gray156Only:true,
      icon:Object.freeze({path:'assets/curios/G156H.webp',source:'official_game_asset',sourceTitle:'鏽蝕的鐵錘'}),
      original:Object.freeze({topic:'rogue_2',id:'rogue_2_relic_grace_49',name:'锈蚀的铁锤',icon:'rogue_2_relic_grace_49',effect:'商店中购买道具所需源石锭-50%',rarity:'RARE'})});
    const entries=Object.freeze({...old.entries,[HAMMER]:entry});
    globalThis.FrontierCurioData=Object.freeze({...old,entries,forRun:r=>{const e=old.forRun(r);return r?.grayDepth156&&!e[HAMMER]?{...e,[HAMMER]:entry}:e;}});
    FrontierCurioEngine.implemented?.add(HAMMER);
  })();
  const data = () => FrontierCurioData.forRun(R());
  const SALE_CHANCE=0.25;
  const hasHammer=()=>!!R()?.curios?.owned?.some(x=>x.id===HAMMER);
  function priceOf(item){const base=item.base??item.price;return Math.max(1,Math.ceil(base*(item.sale?0.5:1)*(hasHammer()?0.5:1)));}
  let backdrop=null,backdropRun=null;
  function rememberBattle(){
    const source=document.querySelector('#app .v113-battle-board');if(!source)return;
    const copy=source.cloneNode(true),properties=['display','position','top','right','bottom','left','width','height','min-width','min-height','max-width','max-height','box-sizing','padding','margin','border','border-radius','background','background-image','background-size','background-position','color','font-family','font-size','font-weight','line-height','text-align','overflow','opacity','transform','transform-origin','flex','flex-direction','align-items','justify-content','gap','grid-template-columns','grid-template-rows','object-fit','z-index'];
    const originals=[source,...source.querySelectorAll('*')],copies=[copy,...copy.querySelectorAll('*')];
    originals.forEach((el,i)=>{const style=getComputedStyle(el),node=copies[i];for(const key of properties)node.style.setProperty(key,style.getPropertyValue(key),'important');node.removeAttribute('id');node.removeAttribute('class');for(const attr of [...node.attributes])if(attr.name.startsWith('data-')||attr.name.startsWith('on'))node.removeAttribute(attr.name);node.removeAttribute('onclick');node.removeAttribute('onpointerdown');node.removeAttribute('tabindex');if(el.classList.contains('enemy-line')||el.classList.contains('combat-hud')||el.matches('[data-battle-tool]')||el.tagName==='BUTTON'&&!el.classList.contains('play-card')&&/結束回合/.test(el.textContent))node.style.setProperty('visibility','hidden','important');if(el.classList.contains('play-card')){node.className='gray194-frozen-card';node.style.setProperty('opacity','1','important');}if(el.classList.contains('v113-hand')){node.className='gray194-frozen-hand';node.style.setProperty('visibility','hidden','important');node.style.setProperty('position','absolute','important');node.style.setProperty('top','auto','important');node.style.setProperty('bottom','8px','important');node.style.setProperty('margin','0','important');}if(el.classList.contains('team-panel')){node.className='gray194-frozen-team';node.style.setProperty('position','absolute','important');node.style.setProperty('top','0','important');}});
    copy.style.setProperty('position','relative','important');copy.style.setProperty('left','0','important');copy.style.setProperty('top','0','important');
    backdrop=document.createElement('div');backdrop.className='gray194-backdrop';backdrop.inert=true;backdrop.setAttribute('aria-hidden','true');backdrop.dataset.width=source.getBoundingClientRect().width;backdrop.append(copy);backdropRun=R().number;
  }
  function drawBackdrop(host){
    const between=!R().battle&&state().cleared>0;host.classList.toggle('gray194-between',between);
    if(!between){host.querySelector('.gray194-backdrop')?.remove();return;}
    if(!backdrop||backdropRun!==R().number){
      backdrop=document.createElement('div');backdrop.className='gray194-backdrop gray194-reloaded';backdrop.inert=true;backdrop.setAttribute('aria-hidden','true');backdropRun=R().number;
      backdrop.innerHTML='<div class="gray194-roster">'+R().team.map(a=>'<span><img src="'+esc(FrontierAppearance80.src(a.id,'portrait',a.form))+'" alt=""><b>'+esc(FrontierCapture.units[a.id]?.name||a.id)+'</b><small>'+a.hp+'／'+a.max+'</small></span>').join('')+'</div><div class="gray194-deck-preview">'+R().deck.slice(0,3).map(c=>'<article><b>'+esc(FrontierOperatorGameV113.effects.describe(c.id)?.name||c.id)+'</b><small>本趟牌組</small></article>').join('')+'</div>';
    }
    const previous=host.querySelector('.gray194-backdrop');if(previous&&previous!==backdrop)previous.remove();
    if(backdrop&&backdropRun===R().number){if(!backdrop.isConnected)host.prepend(backdrop);backdrop.style.setProperty('--gray194-scale',Math.min(1,(innerWidth-12)/Number(backdrop.dataset.width||innerWidth)));}
  }
  function waveNote(){const s=state();if(!s.cleared)return '';const d=rules.drops(s.cleared);return '<div class="gray194-wave-note" role="status"><b>第 '+s.cleared+' 波完成</b><ul>'+[['招募券',d.tickets],['希望',d.hope],['指揮經驗',d.exp],['詞條',d.modules]].map(([k,v])=>'<li><small>'+k+'</small>+'+v+'</li>').join('')+'</ul></div>';}
  function curioDetails(id){const d=data()[id];if(!d)return;const stage=document.querySelector('.gray156-choice');if(!stage)return;let detail=stage.querySelector('.gray194-curio-detail');if(!detail){detail=document.createElement('aside');detail.className='gray194-curio-detail';detail.setAttribute('role','status');stage.append(detail);}detail.innerHTML='<b>'+esc(d.name)+'</b><p>'+esc(d.effect||'')+'</p>';}

  function weeklyView(){
    const week=rules.week(Date.now()),paid=Math.min(3000,Math.max(0,db.grayDepth156?.weeks?.[week]||0));
    return '<section class="gray158-week"><small>本週合成玉</small><div><progress max="3000" value="'+paid+'" aria-label="本週合成玉進度"></progress><span>'+paid+'／3000</span></div></section>';
  }
  function entry(){
    const records=db.grayDepth156?.records||{};
    if(db.grayDepth156?.slot&&!db.grayDepth156.slot.result){
      modal('灰域縱深',weeklyView()+'<p>已暫停於第 '+db.grayDepth156.slot.grayDepth156.wave+' 波</p>','<button onclick="FrontierGrayDepth156.resume()">繼續灰域縱深</button><button onclick="closeModal()">返回</button>');return;
    }
    modal('灰域縱深',weeklyView()+'<p>三張招募券 · 12 希望 · 持續作戰直到全隊倒下</p><div class="gray156-difficulties">'+[['normal','普通','第 3 波開始獲得合成玉'],['torment','磨難','首波 4 合成玉，逐波翻倍']].map(([id,name,text])=>'<button class="gray196-diff gray196-'+id+'" onclick="FrontierGrayDepth156.launch(\''+id+'\')"><b>'+name+'</b><span>'+text+'</span><small>最高通關<strong>'+(records[id]||0)+'</strong>波</small></button>').join('')+'</div>','<button onclick="closeModal()">返回首頁</button>');
  }
  const selectEnemy=FrontierRegionalEnemies.select;
  FrontierRegionalEnemies.select=function(region,type,index,path,picker,mid){
    if(!active())return selectEnemy(region,type,index,path,picker,mid);
    const regions=Object.keys(FrontierRegionalEnemies.roster);
    const chosen=picker(regions);
    const roster=FrontierRegionalEnemies.roster[chosen];
    if(type==='boss'&&index===0)return picker(Object.values(roster.bosses));
    const id=picker([...roster.common,...roster.elite]);
    return {id,trait:FrontierRegionalEnemies.profile(id)};
  };
  function eligible(id) {
    const d = data()[id];
    if (!d || d.ending || d.storyOnly || d.noExchange || d.negative || d.category==='negative' || !FrontierCurioEngine.implemented.has(id) || !FrontierCurioOriginal137.eligible(R(), id)) return false;
    if(d.category===5&&!d.hope144&&!d.ticket144)return false;
    return !/後續節點|下一.{0,3}節點|撤離|撤退|搜索|容器|行囊|背包|勘探|隱藏路|情報節點|商店折扣/.test(d.effect || '');
  }
  function node(wave) {
    return {id:'gray156:' + wave, type:wave % 5 === 0 ? 'boss' : 'battle', layer:0, row:wave - 1, lane:0, links:[]};
  }
  function launch(difficulty) {
    return action('launch', () => {
      db.grayDepth156??={records:{},weeks:{}};
      if(db.grayDepth156.slot&&!db.grayDepth156.slot.result)throw Error('請先繼續已暫停的灰域縱深。');
      delete db.grayDepth156.slot;delete db.grayDepth156.slotRandom;
      db.grayDepth156.mainRun=structuredClone(db.run);
      db.grayDepth156.mainRandom=structuredClone(db.rng);
      db.grayDepth156.mainSeen=structuredClone(db.world.seen);
      db.world.seen=structuredClone(db.grayDepth156.seen||{});
      const seed=new Uint32Array(1);crypto.getRandomValues(seed);
      db.rng={version:1,seed:seed[0],counter:0,records:[]};
      const regionsBefore=structuredClone(db.regions);
      const medicineBefore=structuredClone(db.medicine?.loadout);
      db.run=null;

      for (const id of ['medicine-load-0','medicine-load-1']) {const input=document.getElementById(id);if(input)input.value='';}
      document.querySelectorAll('[id^="capture-load-"]').forEach(input => input.value='0');
      page='run';render();
      const region=document.getElementById('exp-region');if(region)region.value='chernobog';
      const diff=document.getElementById('exp-difficulty');if(diff)diff.value='normal';
      const check=document.getElementById('highrisk174-mode');if(check)check.checked=false;
      globalThis.FrontierGrayLaunch156 = true;
      try {startRun();} finally {delete globalThis.FrontierGrayLaunch156;}
      const r=R();if(!r?.recruitment144?.snapshot.grayDepth156)throw Error('灰域縱深初始化失敗。');
      db.regions=regionsBefore;
      if(db.medicine)db.medicine.loadout=medicineBefore;
      closeModal();
      backdrop=null;backdropRun=null;
      r.grayDepth156={version:1,difficulty,wave:1,cleared:0,phase:'prepare',choices:0,choiceIndex:0,kills:[],reward:0};
      r.expedition.layers=[{rows:[[node(1)]]}];r.expedition.layer=0;r.expedition.row=0;r.expedition.current=null;
      r.expedition.grayDepth156=true;r.expedition.graphVersion=0;delete r.endingRoute;delete r.survey16;
      r.recruitment144=FrontierExpeditionRecruit144.initial(r,r.recruitment144.snapshot);
      r.expedition.difficulty=difficulty;r.fieldPoints=0;r.alarm=0;r.event=null;r.reward=null;
      r.quickMeds=[];r.field.devices={};r.curios.rules137=137;
    });
  }
  function next() {
    return action('next', () => {
      if(!active()||R().battle||state().phase!=='prepare')return;
      if(!R().team.some(a=>a.hp>0))throw Error('請先招募並編入出戰幹員。');
      const r=R(),s=state(),n=node(s.wave);
      r.expedition.layers[0].rows[s.wave-1]=[n];r.expedition.row=s.wave-1;r.expedition.current=n.id;
      r.event=null;r.reward=null;s.phase='battle';startBattle(n.type);
    });
  }
  function scaleEnemies(battle){
      if(!active())return;
      const s=state();
      /* 361：整趟敵人的基準固定（原本取第一波第一隻，血量依抽到的隻數與地區相差四倍）。舊存檔只降不升。 */const D=FrontierBattleRules.difficulties[s.difficulty],total=FrontierBattleRules.budget('battle',0,s.difficulty,.5),k=total/(650*D.hp),base={hp:Math.round(total*.68),atk:Math.round(60*D.attack*k),def:25+D.def,rule:361};
      s.baseline??=base;if(s.baseline.rule!==361)s.baseline={hp:Math.min(s.baseline.hp,base.hp),atk:Math.min(s.baseline.atk,base.atk),def:Math.min(s.baseline.def,base.def),rule:361};
      const growth=rules.growth(s.wave);
      for(const enemy of battle.enemies){
        enemy.max=enemy.hp=Math.max(1,Math.round(s.baseline.hp*growth.hp));
        enemy.atk=Math.max(1,Math.round(s.baseline.atk*growth.atk));
        enemy.def=Math.round(s.baseline.def*growth.def);
        enemy.baseAttack=enemy.atk;
      }
  }
  function offer() {
    const r=R(),s=state(),key='gray156:'+s.cleared+':choice:'+s.choiceIndex;
    r.curios.offers??=[];
    if(!r.curios.offers.some(o=>o.key===key)){
      const pool=Object.keys(data()).filter(id=>eligible(id)&&!r.curios.owned.some(x=>x.id===id));
      const ids=FrontierCurios.select(pool,3);
      if(ids.length){r.curios.offers.push({key,ids});r.curios.rewards[key]={offered:true};}
      else {s.choices=0;afterChoices();}
    }
  }
  function choiceKey(){const s=state();return 'gray156:'+s.cleared+':choice:'+s.choiceIndex;}
  function shopKey(){const s=state();return s.cleared+':'+Number(s.refreshed);}
  function choose(id,expected=choiceKey()) {
    return action('choose',()=>{
      if(!active()||state().phase!=='choice'||expected!==choiceKey())return;
      const s=state(),key='gray156:'+s.cleared+':choice:'+s.choiceIndex;
      if(!R().curios.offers.find(o=>o.key===key)?.ids.includes(id))return;
      FrontierCurios.claim(key,id);
      if(!R().curios.rewards[key]?.completed)return;
      s.choices--;s.choiceIndex++;
      if(s.choices)offer();else afterChoices();
    });
  }
  function afterChoices(){
    const s=state();
    if(s.cleared%5===4){s.phase='merchant';s.shop=shop(0);s.refreshed=false;}
    else s.phase='prepare';
  }
  function shop(refresh) {
    const s=state(),rng=FrontierExpeditionRecruit144.random(R().recruitment144.seed+':shop:'+s.cleared+':'+refresh);
    const curios=Object.keys(data()).filter(id=>eligible(id)&&!R().curios.owned.some(x=>x.id===id));
    const modules=Object.values(FrontierEquipmentRegistry139.E.defs).filter(d=>d.category==='runModule'&&d.id!=='CAND-FM-190'&&!(globalThis.FrontierModuleExplore255?.(d.id)??(Number(d.id.slice(-3))>=91&&Number(d.id.slice(-3))<=100)));
    return Array.from({length:10},(_,i)=>{
      let kind=i<3?'ticket':i<7?'curio':'module';
      if(kind==='curio'&&!curios.length)kind='module';
      if(kind==='module'&&!modules.length)kind='ticket';
      const pool=kind==='curio'?curios:modules;
      const index=Math.floor(rng()*pool.length),item=pool[index];
      if(kind==='curio')pool.splice(index,1);
      const base=kind==='ticket'?8:kind==='curio'?12:6;
      // 原作：初始陳列不打折；刷新後新上架的商品各自判定一次 5 折。
      const sale=refresh>0&&rng()<SALE_CHANCE;
      return {kind,id:kind==='ticket'?'ticket':typeof item==='string'?item:item?.id,price:base,base,sale,sold:false,
        ...(kind==='ticket'?{ticket:FrontierExpeditionRecruit144.ticket(R().recruitment144,'gray156:shop:'+s.cleared+':'+refresh+':'+i)}:{})};
    });
  }
  function shopView(){
    const r=R(),s=state();
    const cards=s.shop.map((item,i)=>{
      const known=item.kind==='ticket'||item.kind==='curio'&&!!data()[item.id]||item.kind==='module'&&!!FrontierEquipmentRegistry139.E.defs[item.id];
      const name=!known?'本項供應已售罄':item.kind==='ticket'?'一般招募券':item.kind==='curio'?data()[item.id]?.name:FrontierEquipmentRegistry139.E.defs[item.id]?.name;
      const art=!known?'':item.kind==='curio'?FrontierCurios.icon(item.id):item.kind==='module'?FrontierIcons.html(item.id):FrontierRecruit152.art(item.ticket);
      const price=priceOf(item),base=item.base??item.price,off=Math.round((1-price/base)*100),disabled=item.sold||r.fieldPoints<price||!item.id||!known;
      return '<article class="store-card '+(item.sold?'sold154':disabled?'unaffordable154':'')+(off>0?' gray204-sale':'')+'" data-style154'+(item.sold||!known?'':' onclick="if(!event.target.closest(\'button\'))FrontierGrayDepth156.askBuy('+i+',&quot;'+shopKey()+'&quot;)"')+'>'+(off>0&&!item.sold?'<i class="gray204-off">-'+off+'%</i>':'')+'<b>'+esc(name)+'</b>'+(known?'<em class="gray200-kind gray200-'+item.kind+'">'+({ticket:'招募券',curio:'收藏品',module:'詞條'}[item.kind])+'</em>':'')+'<div class="store-picture">'+art+'</div><small class="quantity154">×1</small><button '+(disabled?'disabled':'')+' onclick="FrontierGrayDepth156.askBuy('+i+',&quot;'+shopKey()+'&quot;)"><span class="price-label154">'+(item.sold?'已售罄':'價格')+'</span><span class="price-value154">'+FrontierCurrencyIcons.html('ingot')+''+(off>0?'<s class="gray204-old">'+base+'</s>':'')+'<strong>'+price+'</strong></span></button>'+(item.sold?'<span class="sold-tag154">已售罄</span>':'')+'</article>';
    }).join('');
    return '<section class="gray156-stage gray156-shop field-store merchant154"><div class="store-heading"><h2>詭異行商<small>MERCHANT · 每 5 波出現</small></h2><span>'+FrontierCurrencyIcons.html('ingot')+r.fieldPoints+'</span></div><button class="talent-refresh43" '+(s.refreshed?'disabled':'')+' onclick="FrontierGrayDepth156.refresh(&quot;'+shopKey()+'&quot;)">'+(s.refreshed?'已刷新':'免費刷新一次 · 新商品有機率特價')+'</button>'+(hasHammer()?'<p class="gray204-hammer">'+FrontierCurios.icon(HAMMER)+'鏽蝕的鐵錘：全店 -50%</p>':'')+'<div class="store-grid">'+cards+'</div><button class="store-leave" onclick="FrontierGrayDepth156.leave()">離開行商</button></section>';
  }
  function buy(index,expected=shopKey()){return action('buy',()=>{
    if(!active()||state().phase!=='merchant'||expected!==shopKey())return;
    const r=R(),s=state(),item=s.shop[index];if(!item||item.sold||!item.id||r.fieldPoints<priceOf(item)||item.kind==='curio'&&!data()[item.id]||item.kind==='module'&&!FrontierEquipmentRegistry139.E.defs[item.id])return;
    if(item.kind==='ticket'){
      const g=r.recruitment144;FrontierExpeditionRecruit144.grayTicket156(g,'shop:'+s.cleared+':'+Number(s.refreshed)+':'+index);
    }else if(item.kind==='curio'){
      if(!FrontierCurioEngine.gain(r.curios,item.id))return;
      FrontierCurios.emit('acquire',{id:item.id});
    }else{
      const key='merchant:gray156:'+s.cleared+':'+Number(s.refreshed)+':'+index;
      FrontierEquipmentUI139.offer(key);const offer=r.equipment139.offers.find(o=>o.key===key);
      if(!offer)return;offer.ids=[item.id];FrontierEquipmentUI139.claim(key,item.id);
    }
    const cost=priceOf(item);r.fieldPoints-=cost;item.sold=true;FrontierCombat.sync();
    toast('購入 '+esc(item.kind==='ticket'?'一般招募券':item.kind==='curio'?data()[item.id]?.name:FrontierEquipmentRegistry139.E.defs[item.id]?.name),FrontierCurrencyIcons.html('ingot')+'−'+cost);
  });}
  function refresh(expected=shopKey()){return action('refresh',()=>{const s=state();if(!active()||s.phase!=='merchant'||s.refreshed||expected!==shopKey())return;s.shop=shop(1);s.refreshed=true;});}
  function leave(){return action('leave-shop',()=>{if(state().phase==='merchant')state().phase='prepare';});}
  function killRewards(){
    if(!active()||!R().battle)return;
    const r=R(),s=state();
    const gained=[];
    for(const enemy of r.battle.enemies){
      const key=s.wave+':'+(enemy.uid||enemy.id);
      if(enemy.hp>0||s.kills.includes(key))continue;
      s.kills.push(key);const amount=enemy.boss?10:eliteSpecies.has(enemy.species)?3:2;r.fieldPoints+=amount;
      gained.push({name:enemy.name,amount});
    }
    if(gained.length)s.lastKills={at:Date.now(),entries:gained};
    for(const g of gained)toast(esc(g.name),FrontierCurrencyIcons.html('ingot')+'+'+g.amount);
  }
  // 獲得提示：資源列下方由上往下依序淡入，數秒後依序淡出，不需點擊。
  function toast(label,value){
    let box=document.getElementById('gray231-toasts');
    if(!box){box=document.createElement('div');box.id='gray231-toasts';box.setAttribute('role','status');box.setAttribute('aria-live','polite');document.body.append(box);}
    const el=document.createElement('div');el.className='gray231-toast';el.innerHTML='<span>'+label+'</span><b>'+value+'</b>';box.append(el);
    // 只用 CSS 動畫做效果，移除時機由計時器決定，避免動畫被暫停時殘留。
    const order=box.children.length-1;
    setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),340);},2400+order*450);
  }
  const check=checkBattle;
  checkBattle=function(...args){
    if(!active())return check(...args);
    const r=R(),b=r.battle;if(!b)return false;
    killRewards();FrontierCombat.sync();
    if(!r.team.some(a=>a.hp>0)){endRun('loss');return true;}
    if(b.enemies.some(e=>e.hp>0))return false;
    const s=state(),wave=s.wave,d=rules.drops(wave),n=node(wave);
    FrontierCurios.emit('battleEnd',{won:true,noDowned:r.team.every(a=>a.hp>0)});
    FrontierOperatorGameV113.restoreActors(b);
    rememberBattle();
    r.battle=null;selected=null;r.event=null;r.reward=null;
    const ticketsBefore=r.recruitment144.tickets.length;
    FrontierExpeditionRecruit144.awardBattle(r.recruitment144,n,n.type,false);
    const newTickets=r.recruitment144.tickets.slice(ticketsBefore);
    r.expedition.visited.push(n.id);r.expedition.current=null;r.expedition.row=0;
    s.cleared=wave;s.wave++;s.reward+=rules.reward(wave,s.difficulty);
    db.grayDepth156??={records:{},weeks:{}};
    db.grayDepth156.records[s.difficulty]=Math.max(db.grayDepth156.records[s.difficulty]||0,wave);
    for(let i=0;i<d.modules;i++){
      const key='reward:gray156:'+wave+':'+i;FrontierEquipmentUI139.offer(key);
      const o=r.equipment139.offers.find(x=>x.key===key);if(o)FrontierEquipmentUI139.claim(key,o.ids[0]);
    }
    const ROLE={PIONEER:'先鋒',WARRIOR:'近衛',TANK:'重裝',SNIPER:'狙擊',CASTER:'術師',MEDIC:'醫療',SUPPORT:'輔助',SPECIAL:'特種'};
    if(newTickets.length)for(const t of newTickets){const roles=(t.roles||[]).map(x=>ROLE[x]||x);toast('招募券'+(roles.length&&roles.length<8?' · '+esc(roles.join('／')):roles.length>=8?' · 任意職業':''),'+1');}
    else if(d.tickets>0)toast('招募券','+'+d.tickets);
    if(d.hope>0)toast('<img class="gray231-ico" src="assets/ui-sami148/hope_icon.png" alt="">希望','+'+d.hope);
    for(const [k,v] of [['指揮經驗',d.exp],['詞條',d.modules],['合成玉',rules.reward(wave,s.difficulty)]])if(v>0)toast(k,'+'+v);
    s.choices=d.choices;s.choiceIndex=0;s.phase=s.choices?'choice':'prepare';
    if(s.choices)offer();else afterChoices();
    save();render();return true;
  };
  function finish(){return action('finish',()=>{if(active())endRun('loss');});}
  function resume(){return action('resume',()=>{
    const storage=db.grayDepth156;if(!storage?.slot||storage.slot.result)return;
    selected=null;storage.mainRun=structuredClone(db.run);db.run=storage.slot;delete storage.slot;
    storage.mainRandom=structuredClone(db.rng);db.rng=storage.slotRandom;delete storage.slotRandom;
    storage.mainSeen=structuredClone(db.world.seen);db.world.seen=structuredClone(storage.seen||{});
    preserveLegacyGear(db.run,storage.mainRun);
    db.session.paused=false;page='run';closeModal();
  });}
  function park(){return action('park',()=>{
    if(!R()?.grayDepth156)return;
    selected=null;preserveLegacyGear(db.run,db.grayDepth156.mainRun);
    db.grayDepth156.slot=db.run;db.run=db.grayDepth156.mainRun||null;
    db.grayDepth156.slotRandom=db.rng;db.rng=db.grayDepth156.mainRandom;
    delete db.grayDepth156.mainRandom;
    db.grayDepth156.seen=structuredClone(db.world.seen);
    if(db.grayDepth156.mainSeen)db.world.seen=db.grayDepth156.mainSeen;
    delete db.grayDepth156.mainSeen;
    delete db.grayDepth156.mainRun;db.session.paused=false;page='home';closeModal();
  });}
  function preserveLegacyGear(run,mainRun){
    if(run.recruitment144?.snapshot.gearItems158||run.grayDepth156.gearCopies158)return;
    const known=new Set([...(db.inventory?.items||[]),...(mainRun?.equipment?.items||[])].map(item=>item.uid));
    for(const original of run.borrowedEquipment144||[]){
      if(known.has(original.uid))continue;
      const item=structuredClone(original);delete item.owner;delete item.equipped;delete item.recruitSlot144;
      db.inventory.items.push(item);known.add(item.uid);
    }
    run.grayDepth156.gearItems158??=structuredClone([...(db.inventory?.items||[]),...(run.borrowedEquipment144||[])]);
    run.grayDepth156.stats158??=Object.fromEntries(Object.keys(run.recruitment144.snapshot.presets).map(id=>[id,[0,1,2].map(elite=>structuredClone(FrontierGrowth.stats(id,elite)))]));
    run.grayDepth156.gearCopies158=true;
  }
  const goBefore=go;
  go=function(destination){if(R()?.grayDepth156&&destination!=='run')return park();return goBefore(destination);};
  const end=endRun;
  endRun=function(...args){
    const r=R(),s=r?.grayDepth156;
    if(!s)return end(...args);
    if(r.result)return;
    r.result='loss';r.battle=null;r.event=null;r.reward=null;selected=null;
    r.settled={kept:[],credits:0,intel:0,lost:0,gearLost:false};
    FrontierExpeditionRecruit144.finish(r.recruitment144);
    r.curios.ended=true;r.curios.battle=null;
    s.phase='ended';
    r.equipment139.modules=[];r.equipment139.offers=[];
    const result=true;
    if(r.result&&!s.settled){
      db.grayDepth156??={records:{},weeks:{}};
      const key=rules.week(Date.now()),paid=db.grayDepth156.weeks[key]||0;
      s.paid=Math.max(0,Math.min(3000-paid,s.reward));
      db.grayDepth156.weeks[key]=paid+s.paid;db.wallet.synth+=s.paid;s.settled=true;
      save();render();
    }
    return result;
  };
  function open(kind){
    if(!active())return;
    if(['team','ticket','curio'].includes(kind)){FrontierFieldDock.toggle(kind);const empty=document.querySelector('.fd-sheet-curio .fd-empty');if(empty)empty.textContent='本趟尚未取得收藏品。每 5 波中，第 2、4、5 波結束後可三選一。';}
    if(kind==='module')FrontierEquipmentUI139.manage();
    if(kind==='supply')modal('戰術補給',FrontierMedicine.view(),'<button onclick="closeModal()">關閉</button>');
  }
  // 詞條管理：灰域內改成 HUD 與底欄之間的半透明浮出面板（比照收藏品三選一），點面板外或 ✕ 即收起。
  function moduleSheet(){
    const dialog=document.getElementById('modal'),root=dialog?.querySelector('.equipment72-manager');if(!root)return;
    dialog.classList.add('gray232-sheet');dialog.classList.toggle('gray232-main',!document.body.classList.contains('gray156-active'));
    const done=()=>{dialog.classList.remove('gray232-sheet','gray232-main');observer.disconnect();dialog.removeEventListener('close',done);dialog.removeEventListener('click',outside);};
    const outside=e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientY<b.top||e.clientY>b.bottom||e.clientX<b.left||e.clientX>b.right)closeModal();}};
    const defs=FrontierEquipmentRegistry139.E.defs;
    const enhance=()=>{
      if(!root.isConnected)return done();
      let noFrame=false;
      for(const row of root.querySelectorAll('[data-row72]')){
        const m=R()?.equipment139?.modules.find(x=>x.uid===row.dataset.row72),d=m&&defs[m.id],copy=row.querySelector('.equipment72-module-copy');
        if(d&&copy&&!copy.querySelector('.gray232-desc'))copy.insertAdjacentHTML('beforeend','<p class="gray232-desc">'+esc(d.description||'')+'</p>');
        const state=row.querySelector('.equipment72-module-state'),quiet=/沒有裝備/.test(state?.textContent||'');
        row.classList.toggle('gray232-quiet',quiet);if(quiet)noFrame=true;
      }
      let note=root.querySelector('.gray232-note');
      const anyGear=(R()?.equipment?.items||[]).some(i=>R().team.some(a=>a.id===i.owner)),text=anyGear?'此幹員沒有攜帶裝備，詞條需裝在裝備上，請切換上方幹員。':'目前隊伍都沒有攜帶裝備，詞條暫時無法安裝；出發前替幹員配上裝備即可使用。';
      if(noFrame){if(!note)root.querySelector('.equipment72-status')?.insertAdjacentHTML('afterend','<p class="gray232-note"></p>');note=root.querySelector('.gray232-note');if(note.textContent!==text)note.textContent=text;}
      else if(note)note.remove();
    };
    const observer=new MutationObserver(()=>{observer.disconnect();try{enhance();}finally{if(root.isConnected)observer.observe(root,{childList:true,subtree:true,characterData:true});}});
    enhance();observer.observe(root,{childList:true,subtree:true,characterData:true});
    dialog.addEventListener('close',done);dialog.addEventListener('click',outside);
  }
  function cardsView(){
    const o=R().curios.offers.find(o=>o.key==='gray156:'+state().cleared+':choice:'+state().choiceIndex);
    const s=state(),total=s.choiceIndex+s.choices,pips=Array.from({length:total},(_,i)=>'<i class="'+(i<s.choiceIndex?'done':i===s.choiceIndex?'now':'')+'"></i>').join('');
    return '<section class="gray156-choice gray197-choice" role="region" aria-label="選擇收藏品">'+'<div class="gray196-head"><small>CHOOSE · 選擇收藏品</small><h2>'+(s.choiceIndex+1)+' <span>／ '+total+'</span><span class="gray197-pips" aria-hidden="true">'+pips+'</span></h2></div><div class="gray197-cards">'+ (o?.ids||[]).map(id=>'<button data-gray-curio="'+id+'" aria-pressed="false" onclick="FrontierGrayDepth156.choose(\''+id+'\',&quot;'+o.key+'&quot;)">'+FrontierCurios.icon(id)+'<b>'+esc(data()[id].name)+'</b><small>'+esc(data()[id].effect||'')+'</small></button>').join('')+'</div><p class="gray200-tip">點選即獲得該收藏品</p></section>';
  }
  function prepTools(){
    const g=R().recruitment144,tickets=g.tickets.filter(t=>!t.used).length,mods=(R().equipment139?.modules||[]).filter(m=>!m.installedOn).length,alive=R().team.filter(a=>a.hp>0).length;
    return '<div class="gray200-tools" role="group" aria-label="波間整備">'+[['team','編隊',alive+' 名出戰',0],['ticket','招募',tickets+' 張券',tickets],['module','詞條',mods+' 未裝備',mods]].map(([k,l,sub,n])=>'<button type="button" class="'+(n?'gray200-has':'')+'" onclick="FrontierGrayDepth156.open(\''+k+'\')"><b>'+l+'</b><small>'+sub+'</small></button>').join('')+'</div>';
  }
  function roadmap(){
    const w=state().wave;
    return '<ol class="gray230-road" aria-label="接下來的波次">'+Array.from({length:5},(_,i)=>{const n=w+i,boss=n%5===0,shop=n%5===4;return '<li class="'+(i===0?'now ':'')+(boss?'boss':'')+'"><b>'+n+'</b><small>'+(boss?'首領':'戰鬥')+'</small>'+(shop?'<em>行商</em>':'')+'</li>';}).join('')+'</ol>';
  }
  function teamStrip(){
    const g=R().recruitment144,cap=FrontierExpeditionRecruit144.commandCapacity[g.commander148.level-1]?.[0]||5,team=R().team.slice(0,Math.max(cap,R().team.length));
    const n=Math.max(cap,team.length);
    return '<div class="gray230-team-head"><small>SQUAD · 出戰隊伍</small><span>'+R().team.filter(a=>a.hp>0).length+'／'+cap+'</span></div><div class="gray230-team" style="--slots:'+n+'" aria-label="出戰隊伍">'+Array.from({length:n},(_,i)=>{const a=team[i];return a?'<div class="slot"><img src="'+esc(FrontierAppearance80.src(a.id,'portrait',a.form))+'" alt=""><small>'+esc(FrontierCapture.units[a.id]?.name||a.id)+'</small></div>':'<button type="button" class="slot empty" onclick="FrontierGrayDepth156.open(\'ticket\')"><b aria-hidden="true">＋</b><small>招募</small></button>';}).join('')+'</div>';
  }
  function pick(id,key){
    const stage=document.querySelector('.gray197-choice');if(!stage||!data()[id])return;
    const card=stage.querySelector('[data-gray-curio="'+id+'"]');
    if(card?.getAttribute('aria-pressed')==='true')return choose(id,key);
    stage.querySelectorAll('[data-gray-curio]').forEach(b=>b.setAttribute('aria-pressed',String(b===card)));
    stage.querySelector('.gray197-empty')?.classList.remove('gray197-empty');curioDetails(id);
    const go=stage.querySelector('.gray197-confirm');go.disabled=false;go.textContent='確認選擇 · '+data()[id].name;go.onclick=()=>choose(id,key);
  }
  function askBuy(i,key){
    const item=state()?.shop?.[i];if(!item||item.sold)return;
    const defs=FrontierEquipmentRegistry139.E.defs,isCurio=item.kind==='curio',isMod=item.kind==='module';
    const name=isCurio?data()[item.id]?.name:isMod?defs[item.id]?.name:'一般招募券';
    const text=isCurio?data()[item.id]?.effect:isMod?(defs[item.id]?.description||defs[item.id]?.family||''):'可於招募券頁使用，招募一名幹員。';
    const art=isCurio?FrontierCurios.icon(item.id):isMod?FrontierIcons.html(item.id):FrontierRecruit152.art(item.ticket);
    const price=priceOf(item),left=(R().fieldPoints||0)-price;
    // 不跳彈窗：在商店底部浮出說明列，再點一次「購買」即完成。
    const stage=document.querySelector('.gray156-shop');if(!stage)return;
    stage.querySelectorAll('.store-card').forEach((c,n)=>c.classList.toggle('gray231-picked',n===i));
    stage.querySelector('.gray231-pick')?.remove();
    stage.insertAdjacentHTML('beforeend','<aside class="gray231-pick" role="status"><div class="store-picture">'+art+'</div><div class="gray231-pick-text"><b>'+esc(name)+'</b><p>'+esc(text||'')+'</p></div><div class="gray231-pick-act"><button class="primary" '+(left<0?'disabled':'')+' onclick="FrontierGrayDepth156.buy('+i+',&quot;'+key+'&quot;)">'+FrontierCurrencyIcons.html('ingot')+'<strong>'+price+'</strong> 購買</button><button class="gray231-cancel" aria-label="取消選擇" onclick="FrontierGrayDepth156.unpick()">取消</button></div></aside>');
  }
  function unpick(){const stage=document.querySelector('.gray156-shop');if(!stage)return;stage.querySelector('.gray231-pick')?.remove();stage.querySelectorAll('.gray231-picked').forEach(c=>c.classList.remove('gray231-picked'));}
  function commandDetails(){
    const g=R()?.recruitment144;if(!g)return;
    const E=FrontierExpeditionRecruit144;
    modal('指揮等級','<section class="command148-details"><p>初始希望 12。每波指揮經驗 +3，首領波 +6。</p>'+E.thresholdsFor(g).map((xp,i)=>'<div class="'+(g.commander148.level===i+1?'current':'')+'"><b>Lv.'+(i+1)+'</b><span>'+xp+' EXP</span><span>出戰 '+E.commandCapacity[i][0]+'／支援 '+E.commandCapacity[i][1]+'</span></div>').join('')+'</section>','<button onclick="closeModal()">關閉</button>');
  }
  function commandHud(){
    const g=R().recruitment144,c=g.commander148,T=FrontierExpeditionRecruit144.thresholdsFor(g),start=T[c.level-1],next=T[c.level],ratio=next?(c.exp-start)/(next-start):1,s=state();
    return '<section class="gray156-hud command148-hud" aria-label="灰域縱深作戰資源"><button class="command148-level" onclick="FrontierGrayDepth156.commandDetails()" aria-label="指揮等級 '+c.level+'"><span class="command-exp-ring" style="--command-exp:'+Math.max(0,Math.min(1,ratio))*100+'%"><b>'+c.level+'</b></span><span class="command-exp-copy"><small>指揮等級</small><em>'+(next?Math.max(0,c.exp-start)+' / '+(next-start):'MAX')+' EXP</em></span></button><button class="command148-survey gray223-pause" onclick="FrontierSession.pause()" aria-label="暫停灰域縱深"><b>第 '+s.wave+' 波</b><small>'+(s.wave%5===0?'首領作戰':s.difficulty==='torment'?'磨難':'普通')+'</small><span>暫停</span></button><div class="command148-wallet"><button onclick="FrontierGrayDepth156.open(\'ticket\')" class="command148-hope" aria-label="希望 '+g.hope+'" style="--hope-fill:'+Math.min(100,g.hope/12*100)+'%"><img src="assets/ui-sami148/hope_icon.png" alt=""><span><small>希望</small><b>'+g.hope+'</b></span></button><span class="command148-ingot"><i class="command148-ingot-mark" aria-hidden="true"></i><span><small>源石錠</small><b>'+(R().fieldPoints||0).toLocaleString()+'</b></span></span></div></section>';
  }
  function paint(){
    const inMode=!!R()?.grayDepth156&&page==='run';
    document.body.classList.toggle('gray156-active',inMode);
    let host=document.querySelector('#app');if(!host)return;
    if(!inMode){document.getElementById('gray156-overlay')?.remove();document.getElementById('gray231-toasts')?.remove();}
    if(page==='home'){
      if(!host.querySelector('.gray156-entry'))(host.querySelector('.home20-controls')||host).insertAdjacentHTML('beforeend','<button class="gray156-entry" onclick="FrontierGrayDepth156.entry()">灰域縱深</button>');
      return;
    }
    if(page!=='run')return;
    if(R()?.grayDepth156&&R().result){
      let result=document.getElementById('gray156-overlay');
      if(!result){result=document.createElement('div');result.id='gray156-overlay';document.body.append(result);}
      if(!result.querySelector('[data-gray-result]'))result.innerHTML='<section class="gray156-stage gray196-result" data-gray-result><div class="gray196-head"><small>MISSION END · 作戰結束</small><h2>灰域縱深<span>'+(state().difficulty==='torment'?'磨難':'普通')+'</span></h2></div><dl><div><dt>通關波次</dt><dd>'+state().cleared+'</dd></div><div><dt>合成玉</dt><dd>+'+(state().paid||0)+'</dd></div><div><dt>最高紀錄</dt><dd>'+(db.grayDepth156?.records?.[state().difficulty]||0)+'<small> 波</small></dd></div><div><dt>本週合成玉</dt><dd>'+Math.min(3000,db.grayDepth156?.weeks?.[rules.week(Date.now())]||0)+'<small>／3000</small></dd></div></dl>'+((state().paid||0)<(state().reward||0)?'<p class="gray196-hint">已達本週上限，超出的 '+((state().reward||0)-(state().paid||0))+' 合成玉未發放。</p>':'')+'<button class="primary gray196-go" onclick="FrontierGrayDepth156.park()">返回首頁</button></section>';
      return;
    }
    if(!R()||R().result){
      return;
    }
    if(!active())return;
    let overlay=document.getElementById('gray156-overlay');
    if(!overlay){overlay=document.createElement('div');overlay.id='gray156-overlay';document.body.append(overlay);}
    host=overlay;drawBackdrop(host);
    const support=document.querySelector('[data-battle-tool="support"] span');if(support&&support.textContent!=='戰術補給')support.textContent='戰術補給';
    const stamp=[R().number,state().wave,state().phase,R().fieldPoints,R().recruitment144.hope,R().recruitment144.commander148.level,state().choiceIndex,state().refreshed,state().shop?.filter(x=>x.sold).length,R().curios?.owned.length,R().recruitment144.tickets.filter(t=>!t.used).length,R().equipment139?.modules.length,R().equipment139?.modules.filter(m=>!m.installedOn).length,R().team.filter(a=>a.hp>0).length,R().recruitment144.commander148.exp].join('-');
    if(host.querySelector('.gray156-hud')?.dataset.grayPaint===stamp)return;
    const stageKey=state().phase+':'+state().wave+':'+state().choiceIndex,sameStage=host.dataset.grayStage===stageKey,stageScroll=host.querySelector('.gray156-stage,.gray156-choice')?.scrollTop||0;
    host.dataset.grayStage=stageKey;
    host.querySelectorAll('.gray156-hud,.gray156-dock,.gray156-stage,.gray156-choice,.gray156-supply,.gray156-kills').forEach(el=>el.remove());
    const r=R(),s=state(),g=r.recruitment144;
    host.insertAdjacentHTML('afterbegin',commandHud());
    host.querySelector('.gray156-hud').dataset.grayPaint=stamp;
    host.insertAdjacentHTML('beforeend','<nav class="gray156-dock screen-combat-actions fd-dock">'+[['team','編隊'],['ticket','招募券'],['curio','收藏品'],['module','詞條']].map(([key,label])=>'<button data-fd-key="'+key+'" onclick="FrontierGrayDepth156.open(\''+key+'\')">'+label+'</button>').join('')+'</nav>');

    FrontierFieldDock.decorate();
    if(s.phase==='choice')host.insertAdjacentHTML('beforeend',cardsView());
    else if(s.phase==='merchant'){
      host.insertAdjacentHTML('beforeend',shopView());
    }else if(!r.battle)host.insertAdjacentHTML('beforeend','<section class="gray156-stage gray194-ready'+(s.wave%5===0?' gray196-boss':'')+'">'+'<div class="gray196-head"><small>'+(s.cleared?'INTERMISSION · 波間整備':'PREPARATION · 作戰準備')+'</small><h2><span>第</span> '+s.wave+' <span>波</span>'+(s.wave%5===0?'<em>首領</em>':'')+'</h2></div>'+(s.cleared?'':teamStrip())+prepTools()+roadmap()+'<p class="gray196-reward">本趟合成玉 <b>'+s.reward+'</b>'+(s.difficulty!=='torment'&&s.wave<3?'<small>普通難度第 3 波起獲得</small>':'')+'</p>'+(!r.team.some(a=>a.hp>0)?'<p class="gray196-hint">先招募至少一名出戰幹員。</p><button class="primary gray196-go" onclick="FrontierGrayDepth156.open(\'ticket\')">使用招募券</button>':'<button class="primary gray196-go" onclick="FrontierGrayDepth156.next()">'+(s.wave%5===0?'迎戰首領':'開始行動 · 第 '+s.wave+' 波')+'</button>')+'<button class="gray196-quit" onclick="FrontierGrayDepth156.confirmFinish()">結束本趟</button></section>');
    const stage=host.querySelector('.gray156-stage,.gray156-choice');
    if(stage&&sameStage){stage.style.animation='none';stage.scrollTop=stageScroll;}
  }
  const modalBefore=modal;modal=function(...args){document.getElementById('modal')?.classList.remove('gray232-sheet','gray232-main');return modalBefore(...args);};
  // 主模式與灰域共用：任何地方打開詞條管理都改用浮出面板。
  if(FrontierEquipmentUI139?.manage&&!FrontierEquipmentUI139.manage.sheet232){const manageBefore=FrontierEquipmentUI139.manage;const wrapped=function(...args){const out=manageBefore.apply(this,args);moduleSheet();return out;};wrapped.sheet232=true;try{FrontierEquipmentUI139.manage=wrapped;}catch{}}
  const renderBefore=render;render=function(...args){const out=renderBefore(...args);paint();return out;};
  const host=document.getElementById('app');
  const observer=new MutationObserver(()=>{
    observer.disconnect();
    try{paint();}finally{observer.observe(host,{childList:true,subtree:true});}
  });
  observer.observe(host,{childList:true,subtree:true});
  const pauseBefore=FrontierSession.pause;
  FrontierSession.pause=function(){
    if(active())return park();
    if(!R()||R().result)return pauseBefore();
    return action('pause-main',()=>{page='home';db.session.paused=false;closeModal();});
  };
  FrontierMobile.pause=FrontierSession.pause;
  const validBefore=validSave;
  const integer=n=>Number.isSafeInteger(n)&&n>=0;
  function validRun(r){
    const s=r?.grayDepth156;
    if(!s)return true;
    return s.version===1&&['normal','torment'].includes(s.difficulty)&&integer(s.cleared)&&s.wave===s.cleared+1&&
      ['prepare','battle','choice','merchant','ended'].includes(s.phase)&&integer(s.reward)&&
      integer(s.choices)&&s.choices<=3&&integer(s.choiceIndex)&&s.choiceIndex<=3&&
      Array.isArray(s.kills)&&new Set(s.kills).size===s.kills.length&&s.kills.every(k=>typeof k==='string')&&
      !!r.recruitment144?.snapshot.grayDepth156&&!!r.expedition?.grayDepth156&&
      (s.phase!=='battle'||!!r.battle)&&(s.phase!=='ended'||!!r.result)&&
      (!s.shop||s.shop.length===10&&s.shop.every(item=>['ticket','curio','module'].includes(item.kind)&&integer(item.price)&&typeof item.sold==='boolean'));
  }
  validSave=function(input){
    if(!validBefore(input)||!validRun(input.run))return false;
    const storage=input.grayDepth156;if(!storage)return true;
    if(!storage.records||!storage.weeks||Object.values(storage.records).some(n=>!integer(n))||Object.values(storage.weeks).some(n=>!integer(n)||n>3000))return false;
    for(const run of [storage.slot,storage.mainRun])if(run&&(!validRun(run)||!validBefore({...input,run})))return false;
    return true;
  };
  let timer=null,held=false;
  document.addEventListener('pointerdown',event=>{
    const button=event.target.closest('[data-gray-curio]');if(!button)return;held=false;
    timer=setTimeout(()=>{held=true;const d=data()[button.dataset.grayCurio];curioDetails(button.dataset.grayCurio);},400);
  });
  for(const event of ['pointerup','pointercancel','pointermove'])document.addEventListener(event,()=>clearTimeout(timer));
  document.addEventListener('click',event=>{if(held&&event.target.closest('[data-gray-curio]')){held=false;event.preventDefault();event.stopImmediatePropagation();}},true);
  function confirmFinish(){modal('結束本趟','<p class="gray196-warn">結束後無法再推進，已獲得的合成玉 <b>'+(state()?.reward||0)+'</b> 依本週上限發放。</p>','<button class="gray196-danger" onclick="closeModal();FrontierGrayDepth156.finish()">確認結束</button><button onclick="closeModal()">繼續整備</button>');}
  return {active,entry,launch,next,choose,buy,refresh,leave,finish,confirmFinish,pick,askBuy,unpick,toast,open,eligible,paint,killRewards,resume,park,scaleEnemies,commandDetails,curioDetails};
})();
