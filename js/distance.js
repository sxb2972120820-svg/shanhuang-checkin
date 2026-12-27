/* 远看计时只改变显示。亮屏由本人点开，限当前这轮正在显示的计时。 */
function rabbitDistance(read) {
  'use strict';
  const $=id=>document.getElementById(id);
  const dialog=$('coach'), time=$('coach-time'), wide=$('coach-wide');
  const controls=$('coach-light'), light=$('coach-awake'), feedback=$('coach-light-note');
  let api;
  try { if(window.isSecureContext&&typeof navigator.wakeLock?.request==='function')api=navigator.wakeLock; }
  catch { /* 设备不提供这项能力时照常计时。 */ }
  let current,expanded=false,token=0,lock=null,waiting=false,timeout;
  function display(){
    const label=waiting?'取消申请':lock?'亮屏中':'保持亮屏';
    light.setAttribute('aria-pressed',String(!!lock));
    light.setAttribute('aria-busy',String(waiting));
    light.setAttribute('aria-label',lock?'关闭亮屏':waiting?'取消亮屏申请':'本次计时保持亮屏');
    light.querySelector('span').textContent=label;
  }
  function available(){
    const s=read();
    return !!api && dialog.open && expanded && !document.hidden && !document.prerendering &&
      s.id===current && s.phase==='running';
  }
  async function release(old){
    if(!old||old.released)return;
    try {await old.release();}
    catch {
      if(!lock&&available())feedback.textContent='系统未确认关闭亮屏，可切到后台再返回。';
    }
  }
  function off(message=''){
    ++token;
    clearTimeout(timeout);
    const previous=lock;
    lock=null;
    waiting=false;
    display();
    feedback.textContent=message;
    release(previous);
  }
  async function toggleLight(){
    if(lock||waiting){off();return;}
    if(!available())return;
    const request=++token;
    feedback.textContent='';
    waiting=true;
    display();
    const fail=()=>{
      if(request===token)off('暂时不能保持亮屏，计时仍在继续。');
    };
    timeout=setTimeout(fail,8500);
    try{
      const next=await api.request('screen');
      if(request!==token||!available()){
        if(request===token)off();
        release(next);
        return;
      }
      clearTimeout(timeout);
      if(!next||next.released){fail();return;}
      waiting=false;
      lock=next;
      next.addEventListener('release',()=>{
        if(lock===next)off(available()?'系统已结束亮屏，计时仍在继续。':'');
      },{once:true});
      display();
    }catch{fail();}
  }
  function enlarge(yes){
    expanded=yes;
    dialog.classList.toggle('distance',yes);
    wide.setAttribute('aria-pressed',String(yes));
    wide.setAttribute('aria-label',yes?'还原计时大小':'放大计时');
    wide.querySelector('span').textContent=yes?'还原':'放大';
    if(!yes)off();
    controls.hidden=!(api&&yes&&read().phase==='running');
    dialog.scrollTop=0;
  }
  function sync(info,id,reset){
    const active=dialog.open&&!reset&&['running','paused'].includes(info.phase);
    if(expanded&&(!active||id!==current))enlarge(false);
    if(info.phase!=='running'&&(lock||waiting||feedback.textContent))off();
    current=active?id:null;
    wide.hidden=!active;
    controls.hidden=!(api&&expanded&&info.phase==='running');
  }
  function width(){
    const n=String(time.textContent.length);
    if(time.dataset.length!==n)time.dataset.length=n;
  }
  wide.onclick=()=>{
    const s=read();
    if(!dialog.open||wide.hidden||s.id!==current||!['running','paused'].includes(s.phase))return;
    enlarge(!expanded);
  };
  light.onclick=toggleLight;
  dialog.addEventListener('cancel',e=>{
    if(expanded){
      e.preventDefault();
      enlarge(false);
      wide.focus({preventScroll:true});
    }
  });
  // 关闭对话框和重新点开可能在同一次事件里发生。
  new MutationObserver(changes=>{
    if(changes.some(change=>change.oldValue!==null)){
      enlarge(false);
      if(!dialog.open)current=null;
    }
  }).observe(dialog,{attributes:true,attributeFilter:['open'],attributeOldValue:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)off();});
  window.addEventListener('pagehide',()=>off());
  return {sync,width};
}
