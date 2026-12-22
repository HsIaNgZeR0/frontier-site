'use strict';
// Encounters adapted from IS2/IS3/IS4: stable original slot IDs, complete saved outcomes. Existing active events are never rewritten.
window.FrontierFamiliar136=(()=>{
 const entries={
  'encounter121:victoria:5':{region:'victoria',kind:'puppet',title:'善良的木偶',scene:'1-2',body:'牆角坐著一具快要散架的木偶。胸前的裂縫裡透出微光，看起來並不是普通的木頭。你可以取出裡面的物件，也可以讓它繼續安靜地坐著。',options:[{id:'extract',name:'拆取胸腔中的寶石',effect:'源石錠 +5。',hint:'gold',action:'coins',amount:5},{id:'leave',name:'不打擾它',effect:'',hint:'leave'}]},
  'encounter121:victoria:19':{region:'victoria',kind:'camp',title:'紮營',scene:'1-1',body:'牆垣背風的一角還能避開巡邏。隊員支起小小的火堆，暫時放下裝備；等暖意回到手指，再繼續趕路。',options:[{id:'rest',name:'在火旁休憩',effect:'全隊恢復 8% 最大 HP。',hint:'hp',action:'heal',ratio:.08},{id:'leave',name:'立即啟程',effect:'',hint:'leave'}]},
  'encounter121:iberia:5':{region:'iberia',kind:'singer',title:'海邊的歌者',scene:'2-3',body:'礁石上，一隻衰弱的恐魚撥動著人類的樂器。歌聲與刺耳的琴音一同飄過海面。水邊留下些難以辨認的物件，你可以付出幾枚源石錠，停步聽完這支曲子。',options:[{id:'listen',name:'付費聆聽',effect:'消耗 3 源石錠，從 2 件收藏品中選 1 件。',hint:'relic',action:'gift',cost:3,count:2},{id:'leave',name:'沿岸離開',effect:'',hint:'leave'}]},
  'encounter121:iberia:19':{region:'iberia',kind:'funeral',title:'懸高之葬',scene:'2-1',body:'海民在懸崖上送別逝者，沒有讓棺木沉入海裡。儀式結束後，他們願意送你一些旅費，並指出海岸附近仍可行走的路。',options:[{id:'pray',name:'向逝者致意',effect:'源石錠 +4，勘探點數 +1。',hint:'vision',action:'prayer',amount:4},{id:'leave',name:'不再停留',effect:'',hint:'leave'}]},
  'encounter121:sami:5':{kind:'dark',title:'昏黑之室',scene:'3-8',body:'小隊循著雪祀留下的路標走進木屋。探照燈照不透室內的黑暗，門卻在身後闔上了。屋角有幾枚硬幣，深處還有尚未辨明的物件。'},
  'encounter121:sami:19':{kind:'useless',title:'無用之物',scene:'3-20',body:'一位薩滿帶你們走出迷途，接著攤開隨身物件，表示可以分出一些幫助。她腳邊的枝葉正逐漸枯萎；那些饋贈與這片土地的異常，似乎並非毫無關係。'}
 };
 const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const current=()=>{const r=R(),e=r?.event,f=e?.familiar136,d=entries[e?.id];return d&&r?.expedition?.regionId===(d.region||'sami')&&r.environment?.region===(d.region||'sami')&&f&&f.kind===d.kind?{r,e,f,d}:null};
 const burden=(n)=>{const s=FrontierEnvironment.current();return Math.max(0,Math.min(FrontierEnvironment.definitions.sami.max,s.value+n))-s.value};
 const burdenText=n=>{const actual=burden(n);return actual?'坍縮 '+(actual>0?'+':'-')+Math.abs(actual):'坍縮不變（已達'+(n>0?'上限':'下限')+'）'};
 function options(c=current()){
  if(!c)return[];const {r,f,d}=c,survey=r.survey16?.surveyIndex||0;
  const row=(id,name,effect,hint,disabled=false)=>({id,name,effect,hint,disabled});
  if(f.phase==='result')return[row('finish','繼續前進','','leave')];
  if(f.phase==='offer')return r.curios?.offers?.some(o=>o.key===f.key)?[]:[row('finish','繼續前進','','leave')];
  if(f.phase==='search')return[row('deep','深入翻找',burdenText(3)+'，從 3 件收藏品中選 1 件。','relic'),row('probe','以設備確認','需有 6 勘探點數（不消耗），從 3 件收藏品中選 1 件。','relic',survey<6),row('leave','退出內室','','leave')];
  if(f.kind==='dark')return[row('look','撿拾屋角硬幣',burdenText(1)+'，源石錠 +5。','gold'),row('explore','走入內室','查看屋內的物件。','unknown'),row('leave','推門離開','','leave')];
  if(f.kind==='useless')return[row('coins','接受旅費',burdenText(1)+'，源石錠 +3。','gold'),row('knowledge','詢問路線',burdenText(2)+'，勘探點數 +1。','vision',!r.survey16||survey>=6),row('relief','接受祈禱',burdenText(-2)+'。','chaos_purify')];
  return (d.options||[]).map(o=>({...o,effect:o.action==='pressure'?(r.environment.region==='victoria'?'戰線推進 '+Math.abs(o.amount)+'。':r.environment.region==='siracusa'?'敵意 -'+Math.abs(o.amount)+'。':r.environment.region==='sargon'?'飲水補給 +'+Math.abs(o.amount)+'。':FrontierEnvironment.definitions[r.environment.region].name+' -'+Math.abs(o.amount)+'。'):o.effect,disabled:r.fieldPoints<(o.cost||0)||o.action==='survey'&&(!r.survey16||survey>=6)}));
 }
 function activate(){const r=R(),e=r?.event,d=entries[e?.id];if(!d||e.type!=='frontierEvent'||e.claimed||e.familiar136||r.expedition?.regionId!==(d.region||'sami')||r.environment?.region!==(d.region||'sami'))return false;e.familiar136={version:1,kind:d.kind,phase:'choose',key:'familiar136:'+r.number+':'+r.expedition.current+':'+e.id};return true}
 const enter=FrontierExpedition.enterNode;FrontierExpedition.enterNode=function(id){const before=R()?.event,result=enter(id);if(R()?.event!==before&&activate()){save();render()}return result};
 function applyBurden(n){const before=FrontierEnvironment.current().value;FrontierEnvironment.adjust(n,'不期而遇：'+current().d.title);const change=FrontierEnvironment.current().value-before;return '坍縮 '+(change>=0?'+':'-')+Math.abs(change)}
 function record(text){const {e,f,d}=current();if(f.logged)return;f.logged=true;FrontierAdventure.note(e.id,d.title+'：'+text,{choice:f.choice||'record'})}
 function resolve(text){const {e,f}=current();if(f.phase==='offer'&&f.result)text=f.result+' '+text;e.claimed=true;f.phase='result';f.result=text;record(text);FrontierGrid.sync();FrontierCombat.sync();save();render()}
 function offer(pressure,count=3,cost=0){const {r,e,f}=current();FrontierCurios.offer(f.key,count);const o=r.curios?.offers?.find(x=>x.key===f.key);if(!o){resolve('已沒有可取得的收藏品，未付出代價。');return}r.fieldPoints-=cost;const change=pressure?applyBurden(pressure):(r.expedition.regionId==='sami'?'坍縮不變':'');e.claimed=true;f.phase='offer';f.result=(cost?'消耗 '+cost+' 源石錠；':'')+(change?change+'；':'')+'請選擇 1 件收藏品。';save();render()}
 function choose(id){const c=current();if(!c||!options(c).some(o=>o.id===id&&!o.disabled))return false;const{r,e,f,d}=c;
  if(id==='finish'){record(f.result||'事件結束。');completeNode();return true}
  f.choice=id;
  if(f.kind==='dark'&&id==='explore'){f.phase='search';save();render();return true}
  if(id==='leave'){resolve(f.kind==='dark'?'你們退出木屋，繼續前進。':'你們繼續趕路。');return true}
  if(f.kind==='dark'&&(id==='deep'||id==='probe')){offer(id==='deep'?3:0);return true}
  if(f.kind==='dark'&&id==='look'||f.kind==='useless'&&id==='coins'){const amount=id==='look'?5:3,change=applyBurden(1);r.fieldPoints+=amount;resolve('收下硬幣後，小隊離開了。源石錠 +'+amount+'，'+change+'。');return true}
  if(f.kind==='useless'&&id==='knowledge'){if(!FrontierSurvey16.gain(1,'無用之物：路線指引',f.key+':knowledge'))return false;const change=applyBurden(2);resolve('薩滿指出一條可以辨識的路。勘探點數 +1，'+change+'。');return true}
  if(f.kind==='useless'&&id==='relief'){const change=applyBurden(-2);resolve('祈禱逐漸平息了隊員的不安。'+change+'。');return true}
  const choice=d.options?.find(o=>o.id===id);
  if(choice?.action==='coins'){r.fieldPoints+=choice.amount;resolve('你取出了可以交換的物件。源石錠 +'+choice.amount+'。');return true}
  if(choice?.action==='gift'){offer(0,choice.count,choice.cost);return true}
  if(choice?.action==='survey'){if(!FrontierSurvey16.gain(1,d.title+'：路線指引',f.key+':route'))return false;r.fieldPoints-=choice.cost||0;resolve('勘探點數 +1。');return true}if(choice?.action==='pressure'){FrontierCurios.environmentCost(choice.amount);resolve('小隊避開了最不穩定的區域。');return true}if(choice?.action==='heal'){r.fieldPoints-=choice.cost||0;let total=0;for(const a of r.team.filter(a=>a.hp>0)){const before=a.hp;a.hp=Math.min(a.max,a.hp+FrontierEnvironment.healing(Math.ceil(a.max*choice.ratio)));total+=a.hp-before}resolve('小隊重新整備，共恢復 '+total+' HP。');return true}
  if(choice?.action==='prayer'){r.fieldPoints+=choice.amount;const gained=(r.survey16?.surveyIndex||0)<6&&FrontierSurvey16.gain(1,'懸高之葬：海岸指引',f.key+':route');resolve('你們向逝者告別，再度踏上岸邊的小路。源石錠 +'+choice.amount+(gained?'，勘探點數 +1':'')+'。');return true}
  return false;
 }
 function take(id){const c=current();if(!c||c.f.phase!=='offer')return false;const {r,f}=c,o=r.curios?.offers?.find(x=>x.key===f.key);if(!o||id!=='skip'&&!o.ids.includes(id))return false;const name=FrontierCurioData.forRun(R())[id]?.name;if(id==='skip')FrontierCurios.decline(f.key);else if(FrontierCurios.claim(f.key,id)===false)return false;resolve(id==='skip'?'放棄了收藏品。':'取得收藏品「'+name+'」。');return true}
 const brief=text=>text.length>70?text.slice(0,65)+'…（長按查看）':text;
 const previous=eventView;eventView=function(){const c=current();if(!c)return previous();const{r,e,f,d}=c;let rows=options(c),body=f.phase==='search'?'燈光只照出一小片空間。更深處可能藏著有用的物件，也可能讓不安繼續累積。':f.phase==='result'?f.result:f.phase==='offer'?f.result:d.body;
  let html='';if(f.phase==='offer'){const o=r.curios?.offers?.find(x=>x.key===f.key);if(o)html=o.ids.map(id=>'<button data-curio="'+id+'" data-familiar-hint="relic" onclick="FrontierFamiliar136.take(\''+id+'\')">'+FrontierCurios.icon(id)+'<b>'+escape(FrontierCurioData.forRun(R())[id].name)+'</b><small>'+escape(brief(FrontierCurioData.forRun(R())[id].effect))+'</small></button>').join('')+'<button data-familiar-hint="leave" onclick="FrontierFamiliar136.take(\'skip\')"><b>放棄收藏品</b><small>付出的代價不退還。</small></button>';else{body='事件結束。';rows=[{id:'finish',name:'繼續前進',effect:'',hint:'leave'}];}}
  html+=rows.map(o=>'<button '+(o.disabled?'disabled ':'')+'data-familiar-hint="'+o.hint+'" onclick="FrontierFamiliar136.choose(\''+o.id+'\')"><b>'+escape(o.name)+'</b><small>'+escape(o.effect)+'</small></button>').join('');
  document.getElementById('app').innerHTML=runHeader()+'<section class="panel event-panel"><small>不期而遇</small><h2>'+d.title+'</h2><p>'+escape(body)+'</p><div class="row">'+html+'</div></section>'+bagHtml();
 };
 const priorValid=validSave;validSave=function(v){if(!priorValid(v))return false;const e=v.run?.event,f=e?.familiar136;if(!f)return true;const d=entries[e.id],phases=d?.kind==='dark'?['choose','search','offer','result']:d?.kind==='singer'||d?.options?.some(o=>o.action==='gift')?['choose','offer','result']:['choose','result'];return !!d&&v.run.expedition?.regionId===(d.region||'sami')&&v.run.environment?.region===(d.region||'sami')&&f.version===1&&f.kind===d.kind&&phases.includes(f.phase)&&typeof f.key==='string'&&f.key.length<=200&&(['choose','search'].includes(f.phase)?e.claimed===false:e.claimed===true)&&(f.logged===undefined||typeof f.logged==='boolean')&&(f.choice===undefined||typeof f.choice==='string'&&f.choice.length<40)&&(f.result===undefined&&!['offer','result'].includes(f.phase)||typeof f.result==='string'&&f.result.length<=300)};
 return{entries,activate,options,choose,take};
})();
