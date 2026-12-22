'use strict';
// Register event-only descriptions before battle modules capture the catalogue.
(()=>{
 const oldData=FrontierCurioData,entries={...oldData.entries};
 const items=[['E237M','華美容貌','每完成 1 個非戰鬥節點，獲得 1 希望。',5,'R138'],['E237A','《世間的美與醜》','每趟 1 次，非首領戰全隊倒下時，全隊以 10% HP 重新站起。',4,'R139'],['E237C','躁動的實驗樣本','每回合開始時抽 1，全隊各失去 2% 最大 HP（不會因此倒下）。',1,'R121'],['E237P','便攜經書','開戰時，全隊獲得 20 護盾。',2,'R139']];
 for(const[id,name,effect,category,icon]of items)entries[id]=Object.freeze({id,name,effect,category,rank:'rare',catalogType:'run_curio',storyOnly:true,noExchange:true,negative:id==='E237C',icon:entries[icon].icon});
 window.FrontierCurioData=Object.freeze({...oldData,entries:Object.freeze(entries),forRun:r=>r?.curios?.rules137===137?entries:oldData.forRun(r)});
})();
