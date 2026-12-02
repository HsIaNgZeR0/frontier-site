'use strict';
// Register event-only descriptions before battle modules capture the catalogue.
(()=>{
 const oldData=FrontierCurioData,entries={...oldData.entries};
 const items=[['E237M','華美容貌','每完成一個非戰鬥節點，獲得1希望；本事件本身不計。',5,'R138'],['E237A','《世間的美與醜》','本局一次：非首領戰全隊倒下時，所有出戰幹員以10%生命恢復並繼續戰鬥。',4,'R139'],['E237C','躁動的實驗樣本','每回合開始抽1張牌，隨後每名存活幹員失去2%最大生命（至少1）；不會因此倒下。',1,'R121'],['E237P','便攜經書','每場戰鬥開始時，存活幹員各獲得20護盾。接受時會引來一次追索。',2,'R139']];
 for(const[id,name,effect,category,icon]of items)entries[id]=Object.freeze({id,name,effect,category,rank:'rare',catalogType:'run_curio',storyOnly:true,noExchange:true,negative:id==='E237C',icon:entries[icon].icon});
 window.FrontierCurioData=Object.freeze({...oldData,entries:Object.freeze(entries),forRun:r=>r?.curios?.rules137===137?entries:oldData.forRun(r)});
})();
