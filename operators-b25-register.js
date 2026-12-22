'use strict';
/* batch25 登錄：只登錄有可執行模組的幹員；文字一律取自 FrontierOperatorSpecsB25（與設計資料同源）。 */
(()=>{
 const X=FrontierOperators163,B=FrontierOperatorsB25,meta=window.FrontierOperatorCardMetadataV113,prog=window.FrontierOperatorProgressionCatalogV113,D=window.FrontierTacticsData,O=window.FrontierOperatorData;
 window.FrontierOperatorProfiles163??={};window.FrontierOperatorBanners163??=[];window.FrontierOperatorArt163??={};window.FrontierOperatorInfo163??={};
 const stages=['M0','M1','M2','M3A','M3B'];
 const split3=m=>{const p=m.split('／'),s=(p[0].match(/^[+−-]/)||[''])[0];return p.map(x=>/^[+−-]/.test(x)?x:s+x)};
 const stageText=(text,e)=>Array.isArray(text)?text[e]||'':String(text).replace(/[+−-]?\d+(?:\.\d+)?(?:／[+−-]?\d+(?:\.\d+)?){2}/g,m=>split3(m)[e]);
 for(const src of window.FrontierOperatorSpecsB25||[]){
  if(!X.modules.has(src.id)||!B.ids.has(src.id))throw Error('batch25 缺少可執行模組 '+src.name);
  if(FrontierOperatorCatalogV113.forms.some(x=>x.operatorId===src.id))throw Error('重複幹員 '+src.id);
  const cards=src.cards.map(c=>({id:c.id,designId:c.id,name:c.name,cost:c.cost,unlock:{elite:c.unlock,trial:false},sourceEffects:c.sourceEffects,...(c.supportEffect140?{supportEffect140:c.supportEffect140}:{}),...(c.category139?{category139:c.category139}:{}),implementation:'authored'}));
  const info=src.info;
  FrontierOperatorInfo163[src.prefix]={mechanic:info.mechanic,talents:info.talents,charge:info.charge,signature:info.signature};
  const sourceTiers=Object.fromEntries([0,1,2].map(e=>['E'+e,stageText(info.signature,e)]));
  const talents=info.talents.map(([name,unlock,text])=>({name,unlock:'E'+unlock,stages:Object.fromEntries([0,1,2].map(e=>['E'+e,{sourceText:e<unlock?'未解鎖。':stageText(text,e)}]))}));
  const form={operatorId:src.id,operatorName:src.name,rarity:src.rarity,profession:src.profession,subProfession:src.subProfession,id:'standard',stats:src.stats,statsSource:'authoredB25-x10-once',sourceTextUnit163:61,stages:['E0','E1','E2'],cards,
   signature:{name:info.signatureName,sourceText:sourceTiers.E2,sourceTiers},eventPatches:{},implementation:'authored',
   abilities:{sourceFormat:'data-arrays',mechanic:info.mechanic,talents,signature:{name:info.signatureName,chargeSource:info.charge,costSource:info.cost+' AP',limitSource:info.limit,stages:Object.fromEntries(Object.entries(sourceTiers).map(([e,text])=>[e,{sourceText:text}]))},backpack:{rows:src.backpack,cells:src.backpack.join('').split('■').length-1}}};
  FrontierOperatorCatalogV113.forms.push(form);
  prog.operators.push({id:src.id,forms:[{id:'standard',cards:cards.map(c=>({...c,effectiveUnlock:c.unlock}))}]});
  D.stats[src.id]={...src.stats.E0,type:src.type==='arts'?'arts':'physical',skill:info.signatureName,cost:1,cooldown:3,personal:cards.slice(0,3).map(c=>c.id)};
  for(const c of src.cards){meta[c.id]=Object.fromEntries(stages.map(stage=>[stage,{target:c.target,attack:c.attack,damageType:c.damageType,maxTargets:1,aoe:false,secondary:null}]));prog.effects[c.id]=Object.fromEntries(stages.map(stage=>[stage,true]));D.cards[c.id]={name:c.name,owner:src.id,cost:c.cost,kind:c.attack?'attack':'support',text:c.sourceEffects.M0,operatorVersion:113,sourceTextUnit163:61}}
  FrontierOperatorProfiles163[src.id]={profession:src.professionId,branch:src.branch};
  if(!O.pool.includes(src.id))O.pool.push(src.id);
  O.units[src.id]={name:src.name,kind:'operator',rarity:src.rarity,image:src.id,card:cards[0].id,profession:src.professionId,role:src.profession};
  if(Array.isArray(window.FrontierActiveOperatorIdsV14)&&!FrontierActiveOperatorIdsV14.includes(src.id))FrontierActiveOperatorIdsV14.push(src.id);
  FrontierOperatorArt163[src.id+':standard']={id:src.id,form:'standard',official:src.id,basePortrait:'assets/'+src.id+'.png',baseFull:'assets/operators/'+src.id+'-full.png',e2Portrait:'assets/appearance80/'+src.id+'-e2-avatar.png',e2Full:'assets/appearance80/'+src.id+'-e2-full.webp'};
  if(src.rarity===6)FrontierOperatorBanners163.push({id:'operatorB25:'+src.id,operator:src.id,title:info.signatureName,tag:'限定尋訪',art:'assets/operators/'+src.id+'-full.png'});
 }
 /* 戰鬥 Spine 索引（PRTS defaultskin/front）。 */
 window.FrontierCharSpineIndexB25=Object.fromEntries((window.FrontierOperatorSpecsB25||[]).map(o=>[o.id,o.id]));
})();
