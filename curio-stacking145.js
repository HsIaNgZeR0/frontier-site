'use strict';
// Visible and testable stacking policy; permanent collectibles and legacy runs remain separate.
globalThis.FrontierCurioStacking145=(()=>{
 const old=FrontierCurioData,curve='同類加成疊加時效果遞減，合計最多 +60%。';
 // 只列玩家需要知道的上限；計算細節見 curio-original137.js。
 function rules(d){const ms=d.mechanics137||[],has=f=>ms.some(f),out=[];if(has(m=>m.kind==='stats'&&['atk','def','max'].some(k=>m.values[k]>0))||has(m=>['damage','trueAmp143','healAmp143'].includes(m.kind)))out.push(curve);if(has(m=>m.kind==='stats'&&m.values.resFlat))out.push('收藏品的 RES 加成合計最多 +15。');if(has(m=>m.kind==='stats'&&m.values.defFlat))out.push('收藏品的固定 DEF 加成合計最多 +100。');return out.join('')}
 const entries=Object.fromEntries(Object.entries(old.entries).map(([id,d])=>{const rule=rules(d);return[id,Object.freeze(rule?{...d,stackRule145:rule}:{...d})]}));
 globalThis.FrontierCurioData=Object.freeze({...old,entries:Object.freeze(entries),forRun:r=>r?.curios&&!r.curios.rules137?old.legacyEntries:entries});return{rules,curve};
})();
