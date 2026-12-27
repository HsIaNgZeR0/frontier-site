'use strict';
/* 機制詞典：自動替畫面上的機制專有名詞加底線；點擊後在該詞正下方展開說明區塊（非彈窗）。
   來源對象由現有資料（幹員卡牌／天賦／招牌技能／支援技能、敵方特性、收藏品、戰術補給、裝備）即時掃描產生。 */
window.FrontierGlossary=(()=>{
 const T=[
  {id:'break113',name:'破韌',aliases:['破韌'],side:'幹員 → 敵人',effect:'敵人蓄力時，對其造成的傷害會累積破韌值；累積達標即取消該次特殊攻擊。'},
  {id:'imbalance',name:'失衡',aliases:['失衡'],side:'幹員 → 敵人',effect:'敵人蓄力時，附加的異常與控制會改為累積失衡；累積達標即取消該次特殊攻擊。未蓄力時無效。'},
  {id:'burn',name:'灼燒',aliases:['灼燒'],opTwin:'ignite',side:'敵人 → 幹員',effect:'回合結束時每層受到 20 傷害，之後減少 1 層。'},
  {id:'ignite',name:'灼燃',aliases:['灼燃'],side:'幹員 → 敵人',effect:'回合結束時每層受到法傷，最多 3 層。'},
  {id:'bleed',name:'流血',aliases:['流血'],side:'敵人 → 幹員',effect:'回合結束時每層受到 10 傷害，之後減少 1 層。'},
  {id:'poison',name:'中毒',aliases:['中毒'],side:'敵人 → 幹員',effect:'回合結束時每層受到 10 傷害，之後減少 1 層。'},
  {id:'cold',name:'寒冷',aliases:['寒冷'],side:'敵人 → 幹員',effect:'累積 3 層時轉為凍結。'},
  {id:'freeze',name:'凍結',aliases:['凍結'],side:'敵人 → 幹員',effect:'下回合無法施放招牌技能。'},
  {id:'neural',name:'神經損傷',aliases:['神經損傷'],side:'敵人 → 幹員',effect:'累積 3 層時清空，下回合 AP -1。'},
  {id:'mental',name:'精神損傷',aliases:['精神損傷'],side:'幹員 → 敵人',effect:'普通敵人 4 層、精英 6 層、首領 8 層時清空並崩潰：蓄力中立即破韌，否則下次特殊攻擊傷害 -25%。首領崩潰後，下回合免疫。'},
  {id:'corrosion',name:'腐蝕',aliases:['腐蝕'],side:'敵人 → 幹員',effect:'下次受到物理攻擊時，每層使傷害 +10（最多 +30），之後清除。'},
  {id:'venom',name:'毒蝕',aliases:['毒蝕'],side:'幹員 → 敵人',effect:'敵方行動前每層受到傷害，之後減少 1 層。'},
  {id:'embersFire',name:'殘焰',aliases:['殘焰'],side:'幹員 → 敵人',effect:'回合開始時每層受到 10 真傷，之後減少 1 層。'},
  {id:'fear',name:'恐懼',aliases:['恐懼'],side:'敵人 → 幹員',effect:'卡牌費用 +1。使扎羅再失去 20% 最大 HP 或將其擊倒時解除。'},
  {id:'weak',name:'虛弱',aliases:['虛弱'],side:'雙方',effect:'造成的傷害降低。'},
  {id:'silence',name:'沉默',aliases:['沉默'],side:'幹員 → 敵人',effect:'標記，使部分卡牌產生額外效果；敵人蓄力時改為失衡 +1。'},
  {id:'entangle',name:'纏繞',aliases:['纏繞','纏結'],side:'幹員 → 敵人',effect:'普通敵人 3 層、精英與首領 5 層時轉為束縛；敵人蓄力時改為失衡 +1。'},
  {id:'bind',name:'束縛',aliases:['束縛'],side:'幹員 → 敵人',effect:'跳過下一次行動；敵人蓄力時改為失衡 +1。'},
  {id:'stun',name:'暈眩',aliases:['暈眩','眩暈'],side:'雙方',effect:'敵人：跳過下一次普通攻擊，蓄力時改為失衡 +1；對精英與首領無效。幹員：無法出牌與施放招牌技能。'},
  {id:'vuln',name:'易傷',aliases:['易傷','脆弱'],side:'幹員 → 敵人',effect:'受到的傷害提高，多個來源取最高。'},
  {id:'armor',name:'破甲',aliases:['破甲'],side:'幹員 → 敵人',effect:'DEF 降低。'},
  {id:'weightless',name:'失重',aliases:['失重'],side:'幹員 → 敵人',effect:'標記，使部分卡牌產生額外效果；敵人蓄力時改為失衡 +1。'},
  {id:'slow',name:'遲滯',aliases:['遲滯'],side:'幹員 → 敵人',effect:'標記，使部分卡牌產生額外效果；敵人蓄力時改為失衡 +1。'},
  {id:'suppression',name:'壓制',aliases:['壓制'],side:'幹員 → 敵人',effect:'標記，使部分卡牌產生額外效果；敵人蓄力時改為失衡 +1。'},
  {id:'taunt',name:'嘲諷',aliases:['嘲諷'],side:'幹員',effect:'敵人的單體攻擊優先以此幹員為目標。'},
  {id:'embers',name:'餘燼',aliases:['餘燼'],side:'幹員',effect:'史爾特爾首次受到致命傷害時觸發：2 回合內不受傷害也無法被治療，之後退場。每場 1 次。'},
  {id:'disarm',name:'繳械',aliases:['繳械'],side:'敵人 → 幹員',effect:'無法使用攻擊牌。'},
  {id:'texasEcho',name:'殘響',aliases:['殘響'],side:'幹員 → 敵人',effect:'緘默德克薩斯的延遲傷害，於敵方行動後造成法傷。'},
  {id:'mapEcho',name:'戰場殘響',aliases:['戰場殘響'],side:'地區',effect:'卡茲戴爾的地區數值，交戰後上升；達到 4 時，最前方的敵人 ATK +25。情報與營地可使其下降。'},
  {id:'shock',name:'震盪',aliases:['震盪'],side:'幹員 → 敵人',effect:'下次攻擊時，每層使傷害 -20，之後清除。'},
  {id:'texasMark',name:'劍雨印記',aliases:['劍雨印記'],side:'幹員 → 敵人',effect:'德克薩斯的標記，使部分卡牌產生額外效果。'},
  {id:'ambrielLock',name:'遠距鎖定',aliases:['遠距鎖定'],side:'幹員 → 敵人',effect:'安比爾的標記，使部分卡牌產生額外效果。'},
  {id:'adnaLock',name:'弱點鎖定',aliases:['弱點鎖定'],side:'幹員 → 敵人',effect:'安德切爾的標記，部分攻擊牌會消耗 1 層以提高傷害。'},
  {id:'tacticalMark',name:'戰術鎖定',aliases:['戰術鎖定'],side:'幹員 → 敵人',effect:'銀灰對其造成的傷害每層 +5%，最多 3 層，持續 2 回合。'},
  {id:'control',name:'控制狀態',aliases:['控制狀態'],side:'幹員 → 敵人',effect:'暈眩、束縛、睡眠等限制行動的狀態。'}
 ];
 for(const term of window.FrontierOperatorTerms163||[])if(!T.some(t=>t.id===term.id))T.push(term);const byAlias=new Map();for(const t of T)for(const a of t.aliases)byAlias.set(a,t);
 const pattern=new RegExp([...byAlias].sort((a,b)=>b[0].length-a[0].length).map(([a,t])=>t.match&&a===t.name?t.match:a).join('|'),'g');
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 let sourceCache=null;
 function collect(){
  const out=new Map(T.map(t=>[t.id,new Set()]));
  // 幹員文字裡的「灼燒」施加在敵人身上，實際是灼燃；歸到 twin 詞條避免誤判。
  const scan=(text,label)=>{if(!text)return;const s=String(text),op=label.startsWith('幹員');for(const t of T)if(!(s.includes('殘焰')&&['burn','ignite'].includes(t.id))&&t.aliases.some(a=>s.includes(a)))out.get(op&&t.opTwin?t.opTwin:t.id).add(label)};
  const deep=(node,label,depth=0)=>{if(depth>6||node==null)return;if(typeof node==='string'){scan(node,label);return}if(typeof node==='object')for(const v of Object.values(node))deep(v,label,depth+1)};
  try{for(const f of window.FrontierOperatorCatalogV113?.forms||[]){const who='幹員 '+f.operatorName;for(const c of f.cards||[])deep(c.sourceEffects,who+'（卡牌「'+c.name+'」）');if(f.signature)deep(f.signature.sourceTiers,who+'（招牌技能「'+f.signature.name+'」）');for(const t of f.abilities?.talents||[])deep(t.stages,who+'（天賦「'+t.name+'」）');scan(f.abilities?.mechanic,who+'（特性）')}}catch{}
  try{const S=window.FrontierSupport175?.skills||{};for(const[id,d]of Object.entries(S)){const who='幹員 '+(window.FrontierCapture?.units?.[id]?.name||window.FrontierOperatorData?.units?.[id]?.name||id);let txt='';try{txt=typeof d.text==='function'?[0,1,2].map(e=>d.text(e)).join(" "):d.text}catch{}scan(txt,who+'（支援技能「'+d.name+'」）')}}catch{}
  try{for(const d of Object.values(window.FrontierRegionalEnemies?.traits||{}))scan((d.title||'')+d.text,'敵方特性「'+d.title+'」')}catch{}
  try{for(const d of Object.values(window.FrontierCurioData?.entries||{}))scan(d.name+d.effect,'收藏品「'+d.name+'」')}catch{}
  try{for(const d of Object.values(window.FrontierInventory?.definitions||{}))if(d.category==='medicine'&&/t3$/.test(d.id))scan(Object.values(window.FrontierInventory.definitions).filter(x=>x.family===d.family).map(x=>x.description).join(' '),'戰術補給「'+d.name+'」系列')}catch{}
  try{for(const d of window.FrontierEquipmentCatalogV139?.entries||[])scan(d.description+(d.base||''),(d.category==='runModule'?'裝備詞條':'裝備')+'「'+d.name+'」')}catch{}
  try{for(const d of Object.values(window.FrontierInventory?.definitions||{}))if(d.category==='collection')scan(d.description,'永久收藏品「'+d.name+'」')}catch{}
  try{for(const d of Object.values(window.FrontierCapture?.units||{}))if(d.kind==='enemy')deep({traits:d.traits,description:d.description,mechanic:d.mechanic,skills:d.skills},'敵方「'+d.name+'」')}catch{}
  try{const env={siesta:'灼燒',kjerag:'寒冷',iberia:'神經損傷',chernobog:'中毒'};for(const[r,term]of Object.entries(env)){const t=byAlias.get(term);if(t)out.get(t.id).add('地區環境（'+({siesta:'汐斯塔',kjerag:'謝拉格',iberia:'伊比利亞',chernobog:'切爾諾伯格'})[r]+'）')}}catch{}
  return out;
 }
 const sources=id=>{sourceCache??=collect();return [...(sourceCache.get(id)||[])]};
 let pop=null,anchor=null;
 function close(){pop?.remove();pop=null;anchor?.classList.remove('gl-open');anchor=null}
 function place(){if(!pop||!anchor)return;if(!anchor.isConnected){close();return}const r=anchor.getBoundingClientRect(),vw=document.documentElement.clientWidth,w=Math.min(360,vw-32);pop.style.width=w+'px';pop.style.left=Math.max(16,Math.min(r.left,vw-16-w))+'px';const below=window.innerHeight-r.bottom-16,above=r.top-16,up=below<180&&above>below,height=Math.min(360,Math.max(120,up?above:below));pop.style.maxHeight=height+'px';const top=up?Math.max(12,r.top-6-Math.min(pop.scrollHeight,height)):Math.max(12,Math.min(r.bottom+6,window.innerHeight-Math.min(pop.scrollHeight,height)-12));pop.style.top=top+'px';const got=pop.getBoundingClientRect(),dx=got.left-parseFloat(pop.style.left),dy=got.top-top;if(Math.abs(dx)>1||Math.abs(dy)>1){pop.style.left=(parseFloat(pop.style.left)-dx)+'px';pop.style.top=(top-dy)+'px'}pop.style.setProperty('--gl-arrow',Math.max(10,Math.min(w-18,r.left+r.width/2-parseFloat(pop.style.left)))+'px')}
 const sourceGroup=s=>s.startsWith('地區環境')||s==='卡茲戴爾'?'地圖機制':s.startsWith('敵方')?'敵方':'我方';
 function sections(list){return ['我方','敵方','地圖機制'].map(group=>{const rows=list.filter(s=>sourceGroup(s)===group);return rows.length?'<section class="gl-group"><h4>'+group+'</h4><ul>'+rows.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul></section>':''}).join('')}
 function open(el){const t=T.find(x=>x.id===el.dataset.gl);if(!t)return;if(anchor===el){close();return}close();anchor=el;el.classList.add('gl-open');const groups=new Map();for(const s of sources(t.id)){const m=s.match(/^(幹員 [^（]+)（(.+)）$/),k=m?m[1]:s;if(!groups.has(k))groups.set(k,[]);if(m)groups.get(k).push(m[2])}const list=[...groups].map(([k,parts])=>parts.length?k+'：'+parts.join('、'):k);pop=document.createElement('div');pop.className='gl-pop';pop.setAttribute('role','note');pop.innerHTML='<div class="gl-head"><b>'+esc(t.name)+'</b><span>'+esc(t.side)+'</span></div><p>'+esc(t.effect)+'</p>'+(list.length?'<details><summary>相關來源（'+list.length+'）</summary>'+sections(list)+'</details>':'');(el.closest('dialog[open]')||document.body).append(pop);place()}
 const SKIP='script,style,textarea,input,select,option,button:not(.play-card):not(.operator-card-detail),[contenteditable],.gl-term,.gl-pop,[data-narrating138],svg,code';
 function wrap(root){if(!root||root.nodeType!==1&&root.nodeType!==11)return;if(root.nodeType===1&&root.closest(SKIP))return;const w=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,{acceptNode:n=>{if(n.nodeType===1)return n.matches(SKIP)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_SKIP;pattern.lastIndex=0;return pattern.test(n.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT}});const nodes=[];while(w.nextNode())nodes.push(w.currentNode);for(const n of nodes){const s=n.nodeValue,frag=document.createDocumentFragment();let last=0;pattern.lastIndex=0;for(const m of s.matchAll(pattern)){if(m.index>last)frag.append(s.slice(last,m.index));const span=document.createElement('span');span.className='gl-term';const term=byAlias.get(m[0]);if(term.id==='texasEcho'&&!n.parentElement.closest('.play-card,.operator-card-detail')&&!/緘默德克薩斯|法術傷害|施加|結算/.test(s)){frag.append(m[0]);last=m.index+m[0].length;continue;}const operatorText=n.parentElement.closest('.play-card')&&!/受到|承受|解除|淨化|免疫/.test(s);span.dataset.gl=operatorText&&term.opTwin?term.opTwin:term.id;span.tabIndex=0;span.setAttribute('role','button');span.textContent=m[0];frag.append(span);last=m.index+m[0].length}if(last<s.length)frag.append(s.slice(last));n.replaceWith(frag)}}
 let queued=new Set(),scheduled=false;
 function flush(){scheduled=false;const pending=new Set([...queued].filter(r=>r.isConnected));const roots=[...pending].filter(r=>{for(let p=r.parentElement;p;p=p.parentElement)if(pending.has(p))return false;return true});queued.clear();observer.disconnect();try{for(const r of roots)if(r.isConnected)wrap(r)}finally{observer.observe(document.body,{childList:true,subtree:true,characterData:true})}if(anchor&&!anchor.isConnected)close()}
 const observer=new MutationObserver(list=>{for(const m of list){if(m.target.closest?.('.gl-pop')||m.target.parentElement?.closest?.('.gl-pop'))continue;if(m.type==='characterData')queued.add(m.target.parentElement);else for(const node of m.addedNodes)queued.add(node.nodeType===3?node.parentElement:node)}queued.delete(null);if(anchor&&!anchor.isConnected)close();if(queued.size&&!scheduled){scheduled=true;setTimeout(flush,16)}});
 const css=`.gl-term{text-decoration:underline dotted;text-decoration-thickness:1.5px;text-underline-offset:3px;cursor:help;color:inherit}.gl-term:hover,.gl-term.gl-open{text-decoration-style:solid;color:#ffd36b}.gl-term:focus-visible{outline:2px solid #ffd36b;outline-offset:1px}
.gl-pop{position:fixed;z-index:2147483000;box-sizing:border-box;overflow:auto;padding:10px 12px;border:1px solid #ffd36b;border-radius:6px;background:#15181d;color:#e8ecf1;font-size:13px;line-height:1.55;text-align:left;box-shadow:0 8px 24px rgba(0,0,0,.45)}
.gl-pop::before{content:'';position:absolute;top:-6px;left:var(--gl-arrow,16px);width:10px;height:10px;background:#15181d;border-left:1px solid #ffd36b;border-top:1px solid #ffd36b;transform:rotate(45deg)}
.gl-pop h4{margin:0;color:#ffd36b;font-size:13px}.gl-targets>section,.gl-group{border-top:1px solid #3d4650;padding:7px 0}.gl-pop summary{min-height:44px;display:flex;align-items:center;cursor:pointer}.gl-pop p{margin:4px 0}.gl-pop ul{margin:2px 0 0;padding-left:18px}.gl-pop li{margin:1px 0}.gl-head{display:flex;justify-content:space-between;gap:8px;align-items:baseline;border-bottom:1px solid #333a44;padding-bottom:4px;margin-bottom:4px}.gl-head b{font-size:15px;color:#ffd36b}.gl-head span{font-size:12px;color:#9aa5b1}.gl-note{color:#f0b37e;font-size:12px}`;
 function init(){const st=document.createElement('style');st.textContent=css;document.head.append(st);
  // Let the original drag recognizer receive the full pointer sequence; intercept only a completed term click.
  window.addEventListener('click',e=>{const t=e.target.closest?.('.gl-term');if(t){e.preventDefault();e.stopImmediatePropagation();if(!window.FrontierGestures?.suppressClick(e))open(t);return}if(pop&&!e.target.closest('.gl-pop'))close()},true);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&pop){close();e.stopPropagation()}else if((e.key==='Enter'||e.key===' ')&&e.target.classList?.contains('gl-term')){e.preventDefault();open(e.target)}},true);
  window.addEventListener('scroll',()=>place(),true);window.addEventListener('resize',()=>place());
  wrap(document.body);observer.observe(document.body,{childList:true,subtree:true,characterData:true})}
 if(document.body)init();else document.addEventListener('DOMContentLoaded',init);
 return{terms:T,sources,open,close,wrap};
})();
