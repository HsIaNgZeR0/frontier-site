'use strict';
/* batch25 支援技能（支援欄只執行支援效果）。 */
(window.FrontierSupportExtensions163??=[]).push(({skills,actives,pseudo,foes,allies})=>{
 const B=FrontierOperatorsB25,X=B.X,D=()=>FrontierOperatorDamageV113.create(),lv=(m,x)=>x[m.e];
 const add=(id,name,target,text,run,extra={})=>{skills[id]={name,type:'A',ap:1,cd:3,target,text,...extra};actives[id]=(s,m,t,t2)=>{run(s,m,t,t2);return name}};
 const passive=(id,name,text,extra={})=>{skills[id]={name,type:'P',text,turnStart163(s,m){B.markSupport(s,{...m,key:id});extra.turnStart?.(s,m);return true},...extra.hooks}};
 const shot=(s,m,t,scale,type)=>D().damage(s,pseudo(m),t,m.atk*scale,type,{sourceKind:'support',chargeEligible:false});
 const pct=x=>Math.round(x*100)+'%';
 /* 主動 */
 add('char_134_ifrit','源石技藝共振','enemy',e=>'一名敵人本回合 RES -'+[15,20,25][e]+'。',(s,m,t)=>{B.resFlat(s,t,lv(m,[15,20,25]),s.turn)});
 add('char_248_mgllan','無人機巡航','enemy',e=>'造成 '+[60,80,100][e]+'% ATK 法傷，並附加遲滯。',(s,m,t)=>{shot(s,m,t,lv(m,[.6,.8,1]),'arts');if(B.A(t))B.slow(s,pseudo(m),t)});
 add('char_472_pasngr','雷鳴電弧','enemy',e=>'所有敵人各受 '+[25,35,45][e]+'% ATK 法傷。',(s,m)=>{for(const e of foes(s))shot(s,m,e,lv(m,[.25,.35,.45]),'arts')});
 add('char_4123_ela','預埋警戒','enemy',e=>'對一名敵人埋設地雷：其行動前引爆，造成 '+[50,70,90][e]+'% ATK 物傷，下次普通攻擊傷害 -20%。',(s,m,t)=>{if(t.b25Mine)throw Error('該敵人身上已有地雷');t.b25Mine={support:m.id,atk:m.atk,rate:lv(m,[.5,.7,.9]),pause:.2}});
 add('char_185_frncat','抓撓警告','enemy',e=>'一名敵人本回合 ATK -'+[10,15,20][e]+'%（首領減半）。',(s,m,t)=>{B.pctDown(s,pseudo(m),t,'atk',lv(m,[.1,.15,.2])*(t.boss?.5:1),s.turn,'mouSupport')});
 add('char_106_franka','熱能刃','ally',e=>'一名近衛幹員本回合下一張攻擊牌首段無視 '+[30,40,50][e]+'% DEF。',(s,m,t)=>{if(t.profession!=='近衛')throw Error('請選擇近衛幹員');s.b25Mods??=[];s.b25Mods.push({source:m.id,owner:t.uid,kind:'b25IgnorePct',amount:lv(m,[.3,.4,.5]),until:s.turn})/* 不放 supportMods163：163 支援加成會把清單內任何種類都標記已用 */});
 add('char_431_ashlok','火力支援','enemy',e=>'所有敵人各受 '+[25,35,45][e]+'% ATK 物傷。',(s,m)=>{for(const e of foes(s))shot(s,m,e,lv(m,[.25,.35,.45]),'physical')});
 add('char_219_meteo','彈道修正','enemy',e=>'一名敵人本回合 DEF -'+[10,15,20][e]+'%。',(s,m,t)=>{B.pctDown(s,pseudo(m),t,'def',lv(m,[.1,.15,.2]),s.turn,'metSupport')});
 add('char_363_toddi','攻城指引','enemy',e=>'一名精英或首領本回合受到的物傷 +'+[8,10,12][e]+'%。',(s,m,t)=>{if(!t.boss&&!t.elite)throw Error('請選擇精英或首領');t.b25SiegeMark={until:s.turn,amount:lv(m,[.08,.1,.12])}});
 add('char_344_beewax','沙原庇護','ally',e=>'一名幹員本回合 DEF +'+[30,40,50][e]+'、RES +10。',(s,m,t)=>{X.def(s,pseudo(m),t,lv(m,[30,40,50]));t.b25SupRes={turn:s.turn,amount:10};X.refreshAuras?.(s)/* 支援施放不經同步，立即刷新光環讓 RES +10 生效 */});
 add('char_174_slbell','震懾','enemy',e=>'一名敵人本回合 DEF -'+[10,15,20][e]+'%、RES -10。',(s,m,t)=>{B.pctDown(s,pseudo(m),t,'def',lv(m,[.1,.15,.2]),s.turn,'praSupport');B.resFlat(s,t,10,s.turn)});
 add('char_326_glacus','防空警戒','enemy',e=>'造成 '+[50,60,70][e]+'% ATK 法傷，對飛行敵人改為 '+[80,100,120][e]+'%。',(s,m,t)=>{shot(s,m,t,B.flying(t)?lv(m,[.8,1,1.2]):lv(m,[.5,.6,.7]),'arts')});
 add('char_215_mantic','伏擊情報','ally',e=>'一名特種幹員本回合獲得迷彩，下一張攻擊牌傷害 +'+[15,20,25][e]+'%。',(s,m,t)=>{if(t.profession!=='特種')throw Error('請選擇特種幹員');t.supportCamouflage163=s.turn;X.buff(s,pseudo(m),{owner:t.operator,attack:true},lv(m,[.15,.2,.25]),{expiresTurn:s.turn,group:'manSupport'})});
 /* 被動 */
 passive('char_179_cgbird','庇護和聲',e=>'全隊 RES +'+[5,8,10][e]+'。');
 passive('char_112_siege','萬獸之王',e=>'先鋒幹員 ATK +'+[5,8,10][e]+'%。');
 passive('char_340_shwaz','交叉火力',e=>'有 2 名以上狙擊幹員時，狙擊幹員 ATK +'+[5,7,10][e]+'%。');
 passive('char_188_helage','老兵的指點',e=>'回合開始時，一名 HP 低於 30% 的近衛幹員恢復 '+[10,15,20][e]+'% 最大 HP。每場 1 次。',{turnStart(s,m){if(s.b25Veteran)return;const t=allies(s).find(x=>x.profession==='近衛'&&x.hp/x.max<.3&&X.healAllowed(s,pseudo(m),x,{sourceKind:'support'})!==false);if(!t)return;s.b25Veteran=true;D().heal(s,pseudo(m),t,Math.floor(t.max*lv(m,[.1,.15,.2])),{sourceKind:'support',direct:true})}});
 passive('char_474_glady','阿戈爾的波濤',e=>'回合開始時，深海獵人幹員恢復 '+[2,3,4][e]+'% 最大 HP。',{turnStart(s,m){const H=['operator_v31_skadi','char_1012_skadi2','operator_v31_specter','char_474_glady','char_263_skadi','char_143_ghost'];for(const t of allies(s).filter(x=>H.includes(x.operator)&&x.hp<x.max))D().heal(s,pseudo(m),t,Math.floor(t.max*lv(m,[.02,.03,.04])),{sourceKind:'support',direct:false,regeneration:true})}});
 passive('char_213_mostma','技力光環',e=>'第 '+(e===2?3:4)+' 回合開始時，術師幹員的招牌技能充能 +1。',{turnStart(s,m){if(s.turn!==(m.e===2?3:4)||s.b25MosSupport)return;s.b25MosSupport=true;for(const t of allies(s).filter(x=>x.profession==='術師'))if(X.compatibleCharge?.(s,t))X.charge(s,t,1)}});
 passive('char_115_headbr','衝鋒領袖',e=>'每場'+(e===2?'前 2 張':'首張')+' 2 AP 以上的先鋒牌費用 -1'+(e===2?'（每回合 1 張）':'')+'。');
 passive('char_415_flint','拳路指點',e=>'每回合首張近衛攻擊牌傷害 +'+[10,15,20][e]+'%。');
 passive('char_265_sophia','責罵',e=>'重裝與近衛幹員 DEF +'+[4,6,8][e]+'%。');
 passive('char_148_nearl','天馬光環',e=>'全隊受到的治療 +'+[5,7,10][e]+'%。');
 passive('char_343_tknogi','祝',e=>'HP 低於 40% 的幹員獲得 '+[8,10,12][e]+'% 庇護。');
 passive('char_108_silent','強化注射',e=>'醫療幹員的治療量 +'+[5,7,10][e]+'%。');
});
(()=>{
 const B=FrontierOperatorsB25,X=B.X;
 /* 衝鋒領袖（支援）：本場第一張（E2 前兩張、每輪一張）先鋒 2 AP 以上專屬牌 −1 AP。 */
 const zimSupportDiscount=(s,a,d)=>{if(!Number.isFinite(s?.turn))return 0;const sp=B.supportLevel(s,'char_115_headbr');if(!sp||a?.profession!=='先鋒'||!(d?.cost>=2))return 0;const q=s.b25ZimSupport||{count:0,turn:0};if(q.count>=(sp.e===2?2:1)||q.turn===s.turn)return 0;return-1};
 const oldCost=X.cost;X.cost=(s,a,d)=>{const n=oldCost(s,a,d),extra=zimSupportDiscount(s,a,d);return n<0&&extra<0?Math.min(n,extra):n+extra};
 (window.FrontierOperatorAfterCardV113??=[]).push((s,a,d)=>{if(zimSupportDiscount(s,a,d)<0){const q=s.b25ZimSupport||{count:0,turn:0};s.b25ZimSupport={count:q.count+1,turn:s.turn}}});
 /* 拳路指點（支援）：每輪第一張近衛攻擊牌的全部段 +X%。 */
 B.damageOption((s,a,t,scale,type,options,c)=>{const sp=B.supportLevel(s,'char_415_flint');if(!sp||!c||a.profession!=='近衛'||!c.def||!FrontierOperatorGameV113.effects.describe(c.def.id,c.command.stage)?.attack)return{scale,type,options};if(s.b25Fist?.turn!==s.turn)s.b25Fist={turn:s.turn,cmd:c.command.id};if(s.b25Fist.cmd!==c.command.id)return{scale,type,options};return{scale:scale*(1+[.1,.15,.2][sp.e]),type,options}});
})();
