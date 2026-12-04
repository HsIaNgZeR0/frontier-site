'use strict';
window.FrontierEnemyProfileUI285=(()=>{
 const E=FrontierEnemyProfiles285;let synced=null,pressed=null;
 function sync(){if(synced!==db){if(!E.validState(db))return;E.migrate(db);synced=db}E.ensureRun(db,R())}
 function html(profile){if(!E.valid(profile))return '';const p=E.byId[profile.personality],v=profile.raceValue;return '<section class="individual285" aria-label="個體資料"><div class="individual285-personality"><small>性格</small><b>'+p.name+'</b><p>'+p.description+'</p></div><div class="individual285-race'+(v>=9?' individual285-rare':'')+'"><small>種族值</small><b>'+v+'<em> / 10</em></b><div class="individual285-meter" role="meter" aria-label="種族值" aria-valuemin="1" aria-valuemax="10" aria-valuenow="'+v+'">'+Array.from({length:10},(_,n)=>'<i'+(n<v?' class="is-on"':'')+'></i>').join('')+'</div><p>征拓戰力隨族值提升</p></div></section>'}
 const priorValid=validSave;validSave=function(state){return priorValid(state)&&E.validState(state)};
 const priorRender=render;render=function(...args){sync();return priorRender(...args)};
 const priorSave=save;save=function(...args){sync();return priorSave(...args)};
 window.addEventListener('pointerdown',event=>{pressed=event.target.closest?.('[data-inspect-enemy]')?.dataset.inspectEnemy||null},true);
 for(const name of ['pointerup','pointercancel','blur'])window.addEventListener(name,()=>{pressed=null},true);
 const priorAttach=FrontierInspector.attach;FrontierInspector.attach=function(tip){sync();const e=pressed&&R()?.battle?.enemies.find(e=>e.id===pressed);if(e&&tip.classList.contains('hold-inspection')&&!tip.querySelector('.individual285')){const template=document.createElement('template');template.innerHTML=html(e.individual285);const title=tip.querySelector('b');if(title)title.after(template.content);else tip.prepend(template.content)}return priorAttach.call(this,tip)};
 sync();return{html,sync};
})();
