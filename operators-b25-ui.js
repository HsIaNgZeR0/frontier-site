'use strict';
/* batch25 介面：幹員資源列（血條旁常駐顯示）與敵方狀態列。只讀戰鬥狀態，不改規則。 */
(()=>{
 /* 招牌技能命中時的終結特效（FrontierBattleFX.finishers）：比照既有幹員，依技能意象登記；已有登記者不覆寫。 */
 const finishers25={char_134_ifrit:'pillar',char_148_nearl:'pillar',char_179_cgbird:'bloom',char_343_tknogi:'bloom',char_112_siege:'quake',char_115_headbr:'quake',char_415_flint:'quake',char_344_beewax:'quake',char_340_shwaz:'barrage',char_4123_ela:'barrage',char_188_helage:'sweep',char_185_frncat:'sweep',char_106_franka:'sweep',char_265_sophia:'sweep',char_215_mantic:'sweep',char_248_mgllan:'orbit',char_213_mostma:'orbit',char_108_silent:'orbit',char_472_pasngr:'storm',char_174_slbell:'storm',char_326_glacus:'storm',char_474_glady:'wave',char_431_ashlok:'rain',char_219_meteo:'rain',char_363_toddi:'rain'};
 const finish25=()=>{const S=window.FrontierBattleFX?.finishers;if(!S)return false;for(const[id,k]of Object.entries(finishers25))if(!S[id])S[id]=k;return true};if(!finish25())addEventListener('load',finish25,{once:true});
 const X=FrontierOperators163,B=FrontierOperatorsB25,Q=X.state,A=X.alive;
 const lv=a=>Math.max(0,Math.min(2,a.elite||0));
 const name=(b,uid)=>b?.enemies?.find(e=>e.uid===uid)?.name||'目標';
 const modeName={cold:'制冷',laser:'激光',arms:'武裝'};
 function rows(a,b){const q=Q(a),turn=b?.turn||1,out=[];const add=(key,summary,detail,value,maximum)=>out.push({key,summary,detail,value,maximum});
  switch(a.operator){
   case 'char_134_ifrit':if(q.sigUntil>=turn)add('b25sig','焚原','灼地・焚原：回合結束時對所有敵人造成法傷，持續至第 '+q.sigUntil+' 回合。');break;
   case 'char_179_cgbird':{const p=q.phantom;if(A(p))add('b25phantom','幻影 '+p.hp+'/'+p.max,'幻影：每回合承受首次對幹員的單體普通攻擊；回合結束時失去 25% 最大 HP。',p.hp,p.max);if(q.sanctUntil>=turn)add('b25sig','聖域','聖域：受到的法傷降低，各自每回合首次法傷無效，持續至第 '+q.sanctUntil+' 回合。');break}
   case 'char_112_siege':if(q.crushTurn===turn)add('b25crush','粉碎 '+q.crush,'本回合「粉碎」已觸發 '+q.crush+'/'+[2,2,3][lv(a)]+' 次。',q.crush,[2,2,3][lv(a)]);if(q.doubleUntil>=turn)add('b25sig','萬獸×2','「萬獸之王」效果翻倍，持續至第 '+q.doubleUntil+' 回合。');break;
   case 'char_340_shwaz':if(q.sigUntil>=turn)add('b25sig','終局','攻擊牌傷害提升，且必定觸發「破甲箭頭」，持續至第 '+q.sigUntil+' 回合。');if(q.mark?.turn===turn)add('b25mark','觀測','本回合對 '+name(b,q.mark.uid)+' 必定觸發「破甲箭頭」。');break;
   case 'char_188_helage':{const l=1-a.hp/a.max,m=Math.min(28,Math.floor(Math.max(l,q.sigUntil>=turn?.5:0)*10+1e-9)*4);add('b25moon','堅忍 +'+m,'月盈星虧：攻擊牌每段倍率 +'+m+'%。',m,28);break}
   case 'char_248_mgllan':{const d=q.drones||[];add('b25drone','無人機 '+d.length+'/3','無人機：在場 '+d.length+'/3 架，本戰已部署 '+(q.droneUsed||0)+'/'+(lv(a)===2?6:5)+' 架；'+(modeName[q.mode]||'無')+'模組，目標 '+name(b,q.target)+'。',d.length,3);break}
   case 'char_472_pasngr':if(q.storm)add('b25storm','雷暴','第 '+q.storm.turn+' 回合開始時，再對隨機敵人造成 3 段法傷。');if(q.sigTurns?.some(t=>t>=turn))add('b25sig','雷暴降臨','回合結束時對 HP 最高的敵人發動鏈擊，剩餘 '+q.sigTurns.filter(t=>t>=turn).length+' 次。');break;
   case 'char_4123_ela':{const live=(b?.enemies||[]).filter(e=>A(e)&&e.b25Mine?.owner===a.uid).length;add('b25mine','地雷 '+(q.stock||0),'剩餘地雷 '+(q.stock||0)+' 枚，已埋設 '+live+'/3 枚。'+(q.stunNext===turn?'本回合首枚引爆的地雷使目標暈眩。':''),q.stock||0,6);break}
   case 'char_115_headbr':if(q.sigUntil>=turn)add('b25sig','戰吼','烏薩斯戰吼：先鋒幹員 ATK 與 DEF 提升，持續至第 '+q.sigUntil+' 回合。');break;
   case 'char_185_frncat':if(q.sigUntil>=turn)add('b25sig','炸毛','炸毛・全開：傷害與 DEF 提升，「連擊」機率翻倍，持續至第 '+q.sigUntil+' 回合。');break;
   case 'char_415_flint':if(q.edge?.until>=turn)add('b25edge','鋒芒','鋒芒畢露：攻擊牌追加 1 段 30% ATK 物傷，持續至第 '+q.edge.until+' 回合。');break;
   case 'char_106_franka':if(q.zeroTurn===turn||q.sigUntil>=turn)add('b25zero','DEF 0','自身 DEF 變為 0。');break;
   case 'char_148_nearl':if(q.mode?.until>=turn)add('b25mode','急救模式','無法打出自身攻擊牌，持續至第 '+q.mode.until+' 回合。');break;
   case 'char_431_ashlok':add('b25fort',q.guardTurn===turn&&!(q.sigUntil>=turn)?'架盾':'轟擊',q.guardTurn===turn&&!(q.sigUntil>=turn)?'已架盾：攻擊牌只命中主目標。':'未架盾：攻擊牌會波及其他敵人。');break;
   case 'char_219_meteo':if(q.fuse>0)add('b25fuse','引信 '+q.fuse,'接下來 '+q.fuse+' 張攻擊牌必定觸發「爆破附著改裝」。',q.fuse,2);break;
   case 'char_363_toddi':if(q.aim!=null)add('b25aim','瞄準','下一張攻擊牌對精英或首領傷害 +'+Math.round(q.aim*100)+'%，並使其失衡 +1。');if((q.bombs||[]).length)add('b25bomb','延爆 '+q.bombs.length,'敵方行動前爆炸。');break;
   case 'char_343_tknogi':if(q.sigUntil>=turn)add('b25sig','永續','森廻・永續：「祝」於 HP 低於 60% 時生效且效果翻倍，持續至第 '+q.sigUntil+' 回合。');break;
   case 'char_344_beewax':{const p=q.obelisk;if(A(p))add('b25obelisk','方尖塔 '+p.hp,'方尖塔：HP '+p.hp+'/'+p.max+'，每回合承受首次對幹員的單體普通攻擊，持續至第 '+p.until+' 回合。',p.hp,p.max);add('b25phalanx',q.atkTurn===turn&&!(q.sigUntil>=turn)?'陣法解除':'陣法','陣法：本回合未打出自身攻擊牌時，DEF 與 RES 提升。');break}
   case 'char_108_silent':if(q.drone?.left>0)add('b25meddrone','無人機 '+q.drone.left,'醫療無人機：回合開始時治療全隊，剩餘 '+q.drone.left+' 次。',q.drone.left,3);if(q.swarm?.left>0)add('b25swarm','無人機群 '+q.swarm.left,'無人機群：回合開始時治療全隊，剩餘 '+q.swarm.left+' 次。',q.swarm.left,2);break;
   case 'char_215_mantic':if(q.hidden||q.lurkUntil>=turn)add('b25hide','迷彩','迷彩：攻擊牌傷害提升。');break;
  }
  return out}
 const oldEntries=X.uiEntries;X.uiEntries=(a,b)=>{const base=oldEntries?oldEntries(a,b):[];if(!B.ids.has(a.operator))return base;try{return base.concat(rows(a,b))}catch(e){console.warn('b25 ui',e);return base}};
 const oldStatus=X.statusRows;X.statusRows=e=>{const out=oldStatus?oldStatus(e):[];const turn=R()?.battle?.turn||0;try{
  if(e.b25Mine)out.push({kind:'vulnerable',text:'地雷：行動前引爆，受到物傷，且下次普通攻擊減弱。'});
  if(e.b25Triggered?.until>=turn)out.push({kind:'vulnerable',text:'「已觸發」：艾拉的攻擊牌必定觸發「正中靶心」，持續至第 '+e.b25Triggered.until+' 回合。'});
  if(e.b25Fragile?.until>=turn)out.push({kind:'vulnerable',text:'受到的傷害 +'+Math.round(e.b25Fragile.amount*100)+'%，持續至第 '+e.b25Fragile.until+' 回合。'});
  if(e.b25Drag?.until>=turn&&!e.b25Drag.used)out.push({kind:'reduce',text:'被拖拽：本回合下一次單體普通攻擊改為攻擊歌蕾蒂婭。'});
  if(e.b25PhysVuln?.until>=turn)out.push({kind:'vulnerable',text:'漩渦牽引：本回合受到的物傷 +'+Math.round(e.b25PhysVuln.amount*100)+'%。'});
  if(e.b25Signal?.until>=turn)out.push({kind:'vulnerable',text:'信號矢：受到的傷害 +'+Math.round(e.b25Signal.amount*100)+'%，持續至第 '+e.b25Signal.until+' 回合。'});
  if(e.b25SiegeMark?.until>=turn)out.push({kind:'vulnerable',text:'攻城指引：本回合受到的物傷 +'+Math.round(e.b25SiegeMark.amount*100)+'%。'});
  if(e.b25Pushed?.until>=turn)out.push({kind:'reduce',text:'被推開：本回合若以單體普通攻擊攻擊燧石，改為攻擊其他隊友。'});
  if(e.b25Scratch?.until>=turn)out.push({kind:'weak',text:'撓傷：ATK 降低，持續至第 '+e.b25Scratch.until+' 回合。'});
  for(const m of Object.values(e.b25Analysis||{}))if(m.turn===turn)out.push({kind:'vulnerable',text:'機理分析：本回合受到異客的傷害 +'+Math.round(m.amt*100)+'%。'});
 }catch(err){console.warn('b25 status',err)}return out};
})();
