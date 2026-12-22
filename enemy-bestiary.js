'use strict';
window.FrontierBestiary=(()=>{
 const enemies=FrontierEnemyData.units,regional=FrontierRegionalEnemies,tactics=FrontierEnemyTactics;
 const roles={common:'普通怪',elite:'菁英怪',boss:'首領',special:'特殊'};
 const ranks={normal:'普通',hard:'突襲',extreme:'險境',torment:'磨難'};
 let region='',role='common',viewed=null;
 const EXTRA263=[
  ...['enemy_1583_suizzh','enemy_1584_suiyzh','enemy_1585_suiwei'].map(id=>['yan','boss',id]),
  ['sargon','special','enemy_1137_plasm'],
  ...['enemy_1211_msfsui','frontier75_yan_mirage','frontier75_yan_wangjing','enemy_10059_cjgfod','enemy_10060_cjbfod',
   ...['1196_msfyin','1198_msfshu','1200_msfjin','1202_msfzhi','1204_msfhu','1206_msfpin','1208_msfji','1210_msfden'].flatMap(k=>['enemy_'+k,'enemy_'+k+'_2'])].map(id=>['yan','special',id])
 ];
 // 263：首領在戰鬥中召出的單位，歸到該首領所在地區（尼盧火是我方裝置、戰場裝置不算敵人，不列入）。
 const SUMMONS263={enemy_1512_mcmstr:['frontier75_pilot'],enemy_1513_dekght:['enemy_1513_dekght_2'],enemy_1521_dslily:['frontier75_limb'],enemy_1552_mmamiy:['frontier75_portal'],enemy_1554_lrtsia:['frontier75_cage','frontier75_vortex'],enemy_2089_skzjkl:['frontier75_lotus'],enemy_1558_sgactr:['frontier75_crystal'],enemy_1531_bbrain:['frontier75_experiment'],enemy_1560_cnvlap:['frontier75_reveler'],enemy_2081_skztxs:['frontier75_afterimage']};
 // 264：圖鑑顯示與戰鬥長按同一來源的機制說明（首領機制、地區特化敵人、召喚物、大炎器物）。
 const EXTRA_KIND264={frontier75_limb:['limb','quintus'],frontier75_portal:['portal','soul'],frontier75_crystal:['crystal','crystals'],frontier75_lotus:['lotus','quilon'],frontier75_cage:['cage','theresa'],frontier75_vortex:['vortex','theresa'],frontier75_experiment:['experiment','awaken'],frontier75_reveler:['experiment','carnival'],frontier75_afterimage:['afterimage','regent']};
 const PART264={enemy_1583_suizzh:'歲・左爪',enemy_1584_suiyzh:'歲・右爪',enemy_1585_suiwei:'歲・尾'};
 const FIXED264={
   frontier75_pilot:'大祭司：「巨大的醜東西」倒下時彈出的駕駛員（14%最大HP）。2回合後的敵方階段自爆，使全隊受到90法術原始傷害；在倒數內擊倒可阻止。',
  enemy_1211_msfsui:'磷火：場上沒有磷火時，歲相每兩回合召出一團；需3次命中擊破（任何傷害只算1次）。未擊破會在下個敵方階段被吸收：第一／二形態歲相恢復5%最大HP，第三形態使【十方吐納】增強25%。',
  frontier75_yan_mirage:'蜃景：「睚」第一形態每四回合留下；兩回合內未擊破，「睚」便傳送過去並恢復6%最大HP。',
  frontier75_yan_wangjing:'妄境：「睚」進入第二形態時召出，與「睚」相似的法術攻擊；擊破使「睚」失去25%最大生命，「睚」倒下時消散。【裁剪春秋】時與「睚」交換位置，妄境存活時下一回合「睚」無法被攻擊。',
  enemy_1513_dekght_2:'凋零騎士：與腐敗騎士同場作戰；兩者其一被擊倒時，另一方攻擊＋50%。'
 };
 function mechanics(id){
  const X=window.FrontierRegional75,Y=window.FrontierYan,d=FrontierCapture.units[id],out=[];
  if(FIXED264[id])out.push(FIXED264[id]);
  else if(PART264[id])out.push(PART264[id]+'：與歲共享生命，攻擊任何部位都會扣除歲的生命。施放技能的回合會抬起、無法被攻擊；單一部位一回合內受到超過8%最大生命的傷害，也會抬起至回合結束。');
  else if(X?.detail){
   const e={uid:'codex264',id:'codex264',species:id,hp:1,max:1,atk:0},s={turn:0,enemies:[e],team:[],region75:null};
   const kind=Y?.KINDS?.[id]||X.bossKind?.(id),extra=EXTRA_KIND264[id],src=FrontierEnemyData.units[id],mob=src?.frontier75&&src.frontier75.role!=='boss'?src.frontier75.type:X.oldElite?.[id];
   if(/^enemy_(1196|1198|1200|1202|1204|1206|1208|1210)_msf|^enemy_100(59|60)_cj/.test(id))out.push(d.name+'：器物，不攻擊；需 '+(src?.sourceStats?.hp||1)+' 次命中擊破（任何傷害只算1次），出現兩回合後散去。');
   else{
    if(kind){s.region75={kind,bossUid:e.uid,phase:1,near:0,casts:0,form:1,forms:3,pillars:[false,false,false],over:{},taken:{}};e.mechanic75=true}
    else if(extra){e.extra75=extra[0];s.region75={kind:extra[1]}}
    else if(mob)e.mob75={kind:mob};
    try{const text=X.detail(s,e);if(text)out.push(text)}catch{}
   }
  }
  const T=tactics.bosses[id];
  if(T){const text=tactics.describeBoss(id);if(text&&!out.some(x=>x.includes(text)))out.push('第四層強化：'+text)}
  return out;
 }
 function catalogue(state){
  const rows=[];
  for(const [area,spec] of Object.entries(regional.roster)){
   for(const tier of ['common','elite'])for(const id of spec[tier])rows.push({area,tier,id});
   for(const id of new Set(Object.values(spec.bosses).map(x=>x.id)))rows.push({area,tier:'boss',id});
  }
  rows.push({area:'columbia',tier:'special',id:tactics.fragment});
  // 263：戰鬥中實際會出現、但不在地區名冊裡的部位／形態／召喚物（中立戰場裝置不列入）。
  for(const [area,tier,id] of EXTRA263)if(FrontierCapture.units[id]&&!rows.some(x=>x.id===id))rows.push({area,tier,id});
  for(const [area,spec] of Object.entries(regional.roster))for(const boss of new Set(Object.values(spec.bosses).map(x=>x.id)))for(const id of SUMMONS263[boss]||[])if(FrontierCapture.units[id]&&!rows.some(x=>x.id===id&&x.area===area))rows.push({area,tier:id==='enemy_1513_dekght_2'?'elite':'special',id});
  const tracked=new Set(rows.map(x=>x.id));
  const contained=new Set([...Object.keys(state.capture?.research||{}),...(state.capture?.instances||[]).map(x=>x.species),...Object.keys(state.world?.roster||{})]);
  for(const id of contained)if(!tracked.has(id)&&FrontierCapture.units[id]?.kind==='enemy'){
   const area=state.capture?.instances?.find(x=>x.species===id)?.origin?.region;
   const def=FrontierCapture.units[id];rows.push({area:regional.roster[area]?area:'legacy',tier:def.boss?'boss':def.rarity>=3?'elite':'common',id});
  }
  return rows;
 }
 function captured(state,id){return (state.capture?.research?.[id]?.count||0)>0||state.capture?.instances?.some(x=>x.species===id)||(state.world?.roster?.[id]?.copies||0)>0}
 function record(state,run){
  const rank=run?.expedition?.difficulty,b=run?.battle;
  if(!ranks[rank]||!b||run.contract?.mode==='simulation')return;
  for(const e of b.enemies){
   if(e.hp>0||e.captured||e.mechanicRemoved||e.bestiaryRecorded||!FrontierCapture.units[e.species]||!Number.isSafeInteger(e.max)||e.max<1)continue;
   const archive=state.enemyArchive??={},entry=archive[e.species]??={},row=entry[rank]??={min:e.max,max:e.max,damage:[],traits:[],phase:false,formation:false};
   row.min=Math.min(row.min,e.max);row.max=Math.max(row.max,e.max);
   for(const type of [e.tacticsOpeningDamage,e.damageType])if(tactics.tierNames[type]&&!row.damage.includes(type))row.damage.push(type);
   if(regional.traits[e.regionalTrait]&&!row.traits.includes(e.regionalTrait))row.traits.push(e.regionalTrait);
   row.phase||=!!e.tacticsBoss;
   row.formation||=!!b.enemyTacticsVersion&&!e.boss;
   e.bestiaryRecorded=true;
  }
 }
 function portrait(id){
  const d=FrontierCapture.units[id],src=({[tactics.fragment]:'planetary-fragment.svg',frontier75_crystal:'battle-crystal75.svg',frontier75_cage:'battle-cage75.svg'})[id]||(d.asset?d.image+'.png':null);
  return src?'<img class="enemy-index-art" src="assets/'+esc(src)+'" alt="" loading="lazy">':'<span class="enemy-index-unknown" aria-hidden="true">◇</span>';
 }
 function names(){return Object.fromEntries([...FrontierExpedition.regions.map(x=>[x.id,x.name]),['legacy','舊版收容檔案']])}
 function html(){
  const all=catalogue(db),areas=names(),available=[...new Set(all.map(x=>x.area))];if(!available.includes(region))region=available[0];
  const rows=all.filter(x=>x.area===region&&x.tier===role);
  const controls='<label>地區 <select data-bestiary-region data-native-select="true">'+available.map(id=>'<option value="'+id+'"'+(id===region?' selected':'')+'>'+esc(areas[id])+'</option>').join('')+'</select></label><div class="enemy-index-tabs" role="group" aria-label="敵人分類">'+Object.entries(roles).map(([id,label])=>'<button data-bestiary-role="'+id+'" aria-pressed="'+(id===role)+'">'+label+'</button>').join('')+'</div>';
  return controls+(rows.length?'<div class="enemy-index-grid">'+rows.map(({id})=>{
   const known=!!Object.keys(db.enemyArchive?.[id]||{}).length,hasCapture=captured(db,id),d=FrontierCapture.units[id];
   return '<button class="enemy-index-tile" data-bestiary-enemy="'+id+'" '+(known||hasCapture?'':'disabled')+'>'+ (known?portrait(id):'<span class="enemy-index-unknown" aria-hidden="true">?</span>')+(hasCapture?'<span class="enemy-index-captured">已收容</span>':'')+'<span>'+esc(known?d.name:'未擊敗')+'</span></button>';
  }).join('')+'</div>':'<p class="muted">本區目前沒有此類單位。</p>');
 }
 function ledgerHtml(id){
  const c=window.FrontierVariants?.counts?.(id);if(!c)return '';
  const total=c.normal+c.shiny+c.color;
  return '<div class="enemy-index-ledger"><div><b>累計收容</b>'+total+'</div><div><b>閃光</b>'+(c.shiny?'已收容':'未收容')+'</div><div><b>色違</b>'+(c.color?'已收容':'未收容')+'</div></div>';
 }
 function detail(id){
  viewed=id;
  const d=FrontierCapture.units[id],data=db.enemyArchive?.[id]||{},known=Object.keys(data).length>0;
  const types=[...new Set(Object.values(data).flatMap(x=>x.damage))].map(x=>tactics.tierNames[x]).filter(Boolean);
  const traitIds=[...new Set(Object.values(data).flatMap(x=>x.traits))];
  const details=traitIds.map(k=>regional.traits[k]).filter(Boolean).map(t=>t.title+'：'+t.text);
  for(const key of new Set(Object.values(data).filter(x=>x.formation).flatMap(x=>x.traits))){const extra=tactics.formationDetail({regionalTrait:key});if(extra)details.push(extra)}
  if(id===tactics.fragment&&known)details.push(tactics.detail({regionalFragment:true}));
  const mech=known||captured(db,id)?mechanics(id).filter(x=>!details.includes(x)):[];
  const rows=Object.entries(ranks).map(([rank,label])=>{const hp=data[rank];return '<div><b>'+label+'</b><span>'+(hp?(hp.min===hp.max?hp.min:hp.min+'–'+hp.max)+' HP':'未擊敗')+'</span></div>'}).join('');
  return '<button data-bestiary-back>‹ 返回圖鑑</button><div class="enemy-index-detail">'+(known?portrait(id):'')+'<div><h3>'+esc(known?d.name:'未擊敗的收容單位')+'</h3><p>'+esc(types.join('／')||'傷害類型未記錄')+(captured(db,id)?' · 已收容':'')+'</p></div></div>'+ledgerHtml(id)+'<div class="enemy-index-hp">'+rows+'</div>'+(mech.length?'<h4 class="enemy-index-mech">戰鬥機制</h4>'+mech.flatMap(text=>text.split(/\n|。(?=.)/)).filter(x=>x.trim()).map(text=>'<p>'+esc(text)+'</p>').join(''):'')+(details.length?'<h4 class="enemy-index-mech">遭遇詞條</h4>':'')+details.filter(Boolean).flatMap(text=>text.split(/\n|。(?=.)/)).map(text=>'<p>'+esc(text)+'</p>').join('')+'<p class="tiny muted">HP 為實際擊敗時記錄的區間。舊版沒有擊敗紀錄的敵人會在下次擊敗後解鎖。</p>';
 }
 function paint(){const host=document.querySelector('.enemy-index');if(host)host.innerHTML=viewed?detail(viewed):html()}
 function open(){
  viewed=null;modal('敵人圖鑑','<section class="enemy-index"></section>','');
  const host=document.querySelector('.enemy-index');
  host.addEventListener('click',event=>{
   const el=event.target.closest?.('[data-bestiary-role],[data-bestiary-enemy],[data-bestiary-back]');
   if(!el)return;
   if(el.dataset.bestiaryRole)role=el.dataset.bestiaryRole;
   viewed=el.dataset.bestiaryEnemy||null;paint();
  });
  host.addEventListener('change',event=>{
   if(!event.target.matches?.('[data-bestiary-region]'))return;
   region=event.target.value;viewed=null;paint();
  });
  paint();
 }
 document.addEventListener('click',event=>{if(event.target.closest?.('[data-home20-bestiary]'))open()});
 const oldStart=startBattle;startBattle=function(...args){const result=oldStart(...args);if(tactics.start(R())){save();render()}return result};
 const oldCheck=checkBattle;checkBattle=function(){
  const run=R(),b=run?.battle;
  if(b){
   for(const e of [...b.enemies])if(e.boss)tactics.afterDamage(e,b,0);
   record(db,run);
   b.enemies=b.enemies.filter(e=>e.hp>0||!e.regionalFragment&&!e.summoned75&&!e.extra75&&!e.device75);
  }
  return oldCheck();
 };
 const oldView=battleView;battleView=function(){
  oldView();
  const battle=R()?.battle;
  for(const button of document.querySelectorAll('.enemy-card')){
   const e=battle?.enemies.find(x=>x.id===button.dataset.enemyId);
   if(e?.regionalFragment){button.classList.add('enemy-fragment');const name=button.querySelector(':scope>b');if(name)name.textContent='星環';}
   if(e?.tacticsBoss){
    const phase=document.createElement('span');phase.className='enemy-phase-label';
    phase.textContent='形態 '+e.tacticsBoss+'／2';button.prepend(phase);
   }
  }
 };
 const oldValid=validSave;validSave=function(v){
  if(!oldValid(v))return false;
  const archive=v.enemyArchive;
  if(archive===undefined)return true;
  const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
  return object(archive)&&Object.entries(archive).every(([id,entry])=>FrontierCapture.units[id]?.kind==='enemy'&&object(entry)&&Object.entries(entry).every(([rank,h])=>Object.hasOwn(ranks,rank)&&object(h)&&Number.isSafeInteger(h.min)&&Number.isSafeInteger(h.max)&&h.min>0&&h.max>=h.min&&Array.isArray(h.damage)&&h.damage.every(x=>Object.hasOwn(tactics.tierNames,x))&&Array.isArray(h.traits)&&h.traits.every(x=>Object.hasOwn(regional.traits,x))&&typeof h.phase==='boolean'&&typeof h.formation==='boolean'));
 };
 {const st=document.createElement('style');st.textContent='.enemy-index .enemy-index-mech{margin:14px 0 4px;padding-top:8px;border-top:1px solid rgba(255,255,255,.14);font-size:13px;letter-spacing:.04em;color:#9fc9e0}';document.head.append(st);}
 return {open,catalogue,record,captured,mechanics};
})();
