'use strict';
window.FrontierCommandHUD148=(()=>{
 const E=FrontierExpeditionRecruit144;
 function details(){const g=R()?.recruitment144,c=g?.commander148;if(!c)return;modal('指揮等級','<section class="command148-details"><p>首次勝利：'+(g.snapshot?.tuning149>=2?'普通 +2／緊急 +4／首領 +6':'普通 +3／緊急 +5／首領 +7')+' EXP。</p>'+(E.thresholdsFor?E.thresholdsFor(g):E.commandThresholds).map((xp,i)=>'<div class="'+(c.level===i+1?'current':'')+'"><b>Lv.'+(i+1)+'</b><span>'+xp+' EXP</span><span>'+(i?'希望 +'+(g.snapshot?.tuning149>=2?[0,3,3,4,4,4,3,2]:E.commandHope)[i]:'初始希望 6')+'</span><span>出戰 '+E.commandCapacity[i][0]+(g.formation175?'／支援 ':'／候補 ')+E.commandCapacity[i][1]+'</span></div>').join('')+'</section>','<button onclick="closeModal()">關閉</button>')}
 const prior=render;render=function(...args){const out=prior(...args),r=R(),g=r?.recruitment144,c=g?.commander148;const active=page==='run'&&!!r?.expedition&&!r.result;
 document.body.classList.toggle('expedition-active',active);
 if(!active||!c)return out;
 const old=document.querySelector('.recruit144-status');
 if(r.battle||r.event||r.reward){
  old?.remove();
  document.querySelectorAll('.command148-hud,.survey16-indicator').forEach(n=>n.remove());
  return out;
 }
 if(!old)return out;const T=E.thresholdsFor?E.thresholdsFor(g):E.commandThresholds,start=T[c.level-1],next=T[c.level],ratio=next?(c.exp-start)/(next-start):1;const hud=document.createElement('section');hud.className='command148-hud';hud.setAttribute('aria-label','遠征資源');hud.innerHTML='<button class="command148-level" onclick="FrontierCommandHUD148.details()" aria-label="指揮等級 '+c.level+'，查看升級資訊"><span class="command-exp-ring" style="--command-exp:'+Math.max(0,Math.min(1,ratio))*100+'%"><b>'+c.level+'</b></span><span class="command-exp-copy"><small>指揮等級</small><em>'+(next?Math.max(0,c.exp-start)+' / '+(next-start):'MAX')+' EXP</em></span></button><div class="command148-survey">'+(window.FrontierSurvey16?.indicator()||'')+'</div><div class="command148-wallet"><button onclick="FrontierRecruitUI144.open()" class="command148-hope" aria-label="希望 '+g.hope+'，開啟招募與編制"><img src="assets/ui-sami148/hope_icon.png" alt=""><span><small>希望</small><b>'+g.hope+'</b></span></button><span class="command148-ingot"><i class="command148-ingot-mark" aria-hidden="true"></i><span><small>源石錠</small><b>'+(r.fieldPoints||0).toLocaleString()+'</b></span></span></div>';const shell=document.querySelector("#app>.screen-shell"),workspace=shell?.querySelector(":scope>.screen-workspace-body");if(shell&&workspace){old.remove();shell.insertBefore(hud,workspace)}else old.replaceWith(hud);hud.querySelector(".command148-hope").style.setProperty("--hope-fill",Math.min(100,g.hope/12*100)+"%");hud.querySelector(".command148-hope").title="顯示刻度12，實際希望無上限";document.querySelectorAll('.survey16-indicator').forEach(n=>{if(!n.closest('.command148-hud'))n.remove()});return out};return{details};
})();

