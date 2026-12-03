'use strict';
/* 268：特殊敵人「坎諾特」（PRTS enemy_2036_syshop）的圖鑑資料。
   必須在 game.js 之前登記：game.js 載入時會檢查進行中戰鬥的每個敵人 species 是否存在，
   若坎諾特稍後才登記，在搶劫戰鬥中重新開啟遊戲會被存檔保護擋下。
   數值依 PRTS 坎諾特頁：生命100000、防禦4000、法抗80；戰鬥機制見 kanot268.js。 */
(()=>{
 const E=window.FrontierEnemyData;if(!E?.units)return;const ID='enemy_2036_syshop';if(E.units[ID])return;
 globalThis.FrontierKanotAsset268=true;
 E.units[ID]={name:'坎諾特',wiki:'坎诺特',kind:'enemy',rarity:5,image:ID,card:'guard',boss:false,sourceId:ID,prefab:ID,
  originalDescription:'行走於荒野的神秘商人。只要付得起源石錠，他什麼都賣。',archetype:'guard',sourceStats:{hp:100000,atk:0,def:4000,res:80},captureSize:{w:2,h:2},
  asset:true,sourceStage:'PRTS 敵人圖鑑',kanot268:true};
})();
