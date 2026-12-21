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
   case 'char_134_ifrit':if(q.sigUntil>=turn)add('b25sig','焚原','灼地・焚原：至第'+q.sigUntil+'輪己方回合末，每輪對全體法傷並自損 8% 最大 HP。');break;
   case 'char_179_cgbird':{const p=q.phantom;if(A(p))add('b25phantom','幻影 '+p.hp+'/'+p.max,'幻影：替隊友接下每個敵方階段第一個可攔截單體攻擊；每輪第一次物理攻擊歸零；己方回合末流失 25% 最大 HP。',p.hp,p.max);if(q.sanctUntil>=turn)add('b25sig','聖域','聖域至第'+q.sanctUntil+'輪敵方階段結束：法傷減免、每人每階段首次法傷歸零。');break}
   case 'char_112_siege':if(q.crushTurn===turn)add('b25crush','粉碎 '+q.crush,'本輪粉碎已充能 '+q.crush+'／'+[2,2,3][lv(a)]+' 次。',q.crush,[2,2,3][lv(a)]);if(q.doubleUntil>=turn)add('b25sig','萬獸×2','萬獸之王加成翻倍至第'+q.doubleUntil+'輪。');break;
   case 'char_340_shwaz':if(q.sigUntil>=turn)add('b25sig','終局','破甲箭頭必定觸發、攻擊牌傷害提升，至第'+q.sigUntil+'輪。');if(q.mark?.turn===turn)add('b25mark','觀測','本輪對 '+name(b,q.mark.uid)+' 必定觸發破甲箭頭。');break;
   case 'char_188_helage':{const l=1-a.hp/a.max,m=Math.min(28,Math.floor(Math.max(l,q.sigUntil>=turn?.5:0)*10+1e-9)*4);add('b25moon','堅忍 +'+m,'月盈星虧：攻擊牌每段倍率 +'+m+' 百分點（上限 +28）。武者：不接受其他來源治療。',m,28);break}
   case 'char_248_mgllan':{const d=q.drones||[];add('b25drone','無人機 '+d.length+'/3','龍騰無人機：在場 '+d.length+'/3 架，本場已用 '+(q.droneUsed||0)+'/'+(lv(a)===2?6:5)+' 架；模組 '+(modeName[q.mode]||'未設定')+'；目標 '+name(b,q.target)+'。',d.length,3);break}
   case 'char_472_pasngr':if(q.storm)add('b25storm','雷暴','第'+q.storm.turn+'回合開始再打 3 段雷暴。');if(q.sigTurns?.some(t=>t>=turn))add('b25sig','雷暴降臨','己方回合末對 HP 最高者發動鏈擊，剩餘 '+q.sigTurns.filter(t=>t>=turn).length+' 次。');break;
   case 'char_4123_ela':{const live=(b?.enemies||[]).filter(e=>A(e)&&e.b25Mine?.owner===a.uid).length;add('b25mine','地雷 '+(q.stock||0),'雷鳴地雷庫存 '+(q.stock||0)+' 枚；場上 '+live+'/3 枚。'+(q.stunNext===turn?'本輪第一枚觸發的地雷改為暈眩。':''),q.stock||0,6);break}
   case 'char_115_headbr':if(q.sigUntil>=turn)add('b25sig','戰吼','烏薩斯戰吼至第'+q.sigUntil+'輪：先鋒攻防提升。');break;
   case 'char_185_frncat':if(q.sigUntil>=turn)add('b25sig','炸毛','炸毛・全開至第'+q.sigUntil+'輪：傷害與 DEF 提升、連擊機率翻倍。');break;
   case 'char_415_flint':if(q.edge?.until>=turn)add('b25edge','鋒芒','鋒芒畢露至第'+q.edge.until+'輪：攻擊牌後追加一段 30% ATK。');break;
   case 'char_106_franka':if(q.zeroTurn===turn||q.sigUntil>=turn)add('b25zero','DEF 0','極致鋒度／熔芯：自身 DEF 降為 0。');break;
   case 'char_148_nearl':if(q.mode?.until>=turn)add('b25mode','急救模式','至第'+q.mode.until+'輪不能使用臨光攻擊牌。');break;
   case 'char_431_ashlok':add('b25fort',q.guardTurn===turn&&!(q.sigUntil>=turn)?'架盾':'轟擊',q.guardTurn===turn&&!(q.sigUntil>=turn)?'本輪已架盾：攻擊牌只打主敵。':'本輪未架盾：攻擊牌帶副段。');break;
   case 'char_219_meteo':if(q.fuse>0)add('b25fuse','引信 '+q.fuse,'接下來 '+q.fuse+' 張攻擊牌必定觸發爆破附著。',q.fuse,2);break;
   case 'char_363_toddi':if(q.aim!=null)add('b25aim','瞄準','下一張攻擊牌若指定精英／首領，傷害 +'+Math.round(q.aim*100)+'% 並 +1 失衡。');if((q.bombs||[]).length)add('b25bomb','延爆 '+q.bombs.length,'敵方階段開始的延遲爆炸。');break;
   case 'char_343_tknogi':if(q.sigUntil>=turn)add('b25sig','永續','森廻・永續至第'+q.sigUntil+'輪敵方階段：祝門檻 60%、庇護 ×2。');break;
   case 'char_344_beewax':{const p=q.obelisk;if(A(p))add('b25obelisk','方尖塔 '+p.hp,'方尖塔：吸收量 '+p.hp+'/'+p.max+'，至第'+p.until+'輪；攔截每個敵方階段第一個可攔截單體攻擊。',p.hp,p.max);add('b25phalanx',q.atkTurn===turn&&!(q.sigUntil>=turn)?'陣法解除':'陣法','陣法：本輪尚未打出蜜蠟攻擊牌時 DEF、RES 提升。');break}
   case 'char_108_silent':if(q.drone?.left>0)add('b25meddrone','無人機 '+q.drone.left,'醫療無人機：還會在 '+q.drone.left+' 個己方回合開始治療全隊。',q.drone.left,3);if(q.swarm?.left>0)add('b25swarm','無人機群 '+q.swarm.left,'兩台無人機：還有 '+q.swarm.left+' 次全隊治療。',q.swarm.left,2);break;
   case 'char_215_mantic':if(q.hidden||q.lurkUntil>=turn)add('b25hide','迷彩','隱匿的殺手：處於迷彩，下一張攻擊牌傷害提升。');break;
  }
  return out}
 const oldEntries=X.uiEntries;X.uiEntries=(a,b)=>{const base=oldEntries?oldEntries(a,b):[];if(!B.ids.has(a.operator))return base;try{return base.concat(rows(a,b))}catch(e){console.warn('b25 ui',e);return base}};
 const oldStatus=X.statusRows;X.statusRows=e=>{const out=oldStatus?oldStatus(e):[];const turn=R()?.battle?.turn||0;try{
  if(e.b25Mine)out.push({kind:'vulnerable',text:'雷鳴地雷：敵方階段開始時若預告攻擊或特殊行動便觸發，造成物傷並使下一次普通攻擊減傷。'});
  if(e.b25Triggered?.until>=turn)out.push({kind:'vulnerable',text:'已觸發地雷：艾拉對它的攻擊牌第一段必定正中靶心，至第'+e.b25Triggered.until+'輪。'});
  if(e.b25Fragile?.until>=turn)out.push({kind:'vulnerable',text:'脆弱：受到的傷害 +'+Math.round(e.b25Fragile.amount*100)+'%（易傷取最高），至第'+e.b25Fragile.until+'輪。'});
  if(e.b25Drag?.until>=turn&&!e.b25Drag.used)out.push({kind:'reduce',text:'被拖拽：本輪下一次可攔截單體攻擊若指向其他隊友，改打歌蕾蒂婭。'});
  if(e.b25PhysVuln?.until>=turn)out.push({kind:'vulnerable',text:'漩渦牽引：本輪受到的物傷 +'+Math.round(e.b25PhysVuln.amount*100)+'%。'});
  if(e.b25Signal?.until>=turn)out.push({kind:'vulnerable',text:'信號矢：受到的傷害 +'+Math.round(e.b25Signal.amount*100)+'%（易傷取最高），至第'+e.b25Signal.until+'輪。'});
  if(e.b25SiegeMark?.until>=turn)out.push({kind:'vulnerable',text:'攻城指引：本輪受到的物傷 +'+Math.round(e.b25SiegeMark.amount*100)+'%。'});
  if(e.b25Pushed?.until>=turn)out.push({kind:'reduce',text:'被推開：本輪下一次指向燧石的可攔截單體攻擊改打其他隊友。'});
  if(e.b25Scratch?.until>=turn)out.push({kind:'weak',text:'撓傷：攻擊力降低，至第'+e.b25Scratch.until+'輪。'});
  for(const m of Object.values(e.b25Analysis||{}))if(m.turn===turn)out.push({kind:'vulnerable',text:'機理分析：本輪受到異客的傷害 +'+Math.round(m.amt*100)+'%。'});
 }catch(err){console.warn('b25 status',err)}return out};
})();
