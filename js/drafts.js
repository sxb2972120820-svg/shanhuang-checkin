/* 翻日与收起时的运动小记。只留在本页内存里，绝不代替本人打卡。 */
function rabbitDrafts(options) {
  'use strict';
  const {today,short,open,close}=options;
  const $=id=>document.getElementById(id);
  const entries=[];
  const same=(a,b)=>JSON.stringify(a||null)===JSON.stringify(b||null);
  const label=day=>(day.slice(0,4)===today().slice(0,4)?'':Number(day.slice(0,4))+'年')+short(day);
  const first=day=>entries.find(entry=>entry.day===day);
  const active=()=>entries.find(entry=>entry.day<=today())||entries[0];
  const changed=(rec,raw)=>{
    const tags=rabbitDiary.tags(rec);
    return (rec?.note||'')!==raw.note ||
      raw.amount!==String(rabbitDiary.minutes(rec)||'') ||
      raw.sports.length!==tags.length||raw.sports.some(id=>!tags.includes(id));
  };
  function banner(){
    const next=active();
    $('resume-draft').hidden=!next;
    $('draft-label').textContent=next?
      (entries.length>1?'有 '+entries.length+' 篇小记未保存':label(next.day)+'的小记未保存'):'';
  }
  function keep(day,rec,raw,was){
    if(was){was.raw=raw;return was;}
    if (!changed(rec,raw))return;
    const entry={day,rec,raw};
    entries.push(entry);
    banner();
    return entry;
  }
  function drop(entry) {
    const i=entries.indexOf(entry);
    if(i<0)return;
    entries.splice(i,1);
    banner();
  }
  // 计时确认页可接上同一天尚未保存的草稿。发生冲突时，先让本人看过两份内容。
  function forPractice(day,rec) {
    const entry=first(day);
    if(!entry)return;
    if(!same(rec,entry.rec)||entries.some(e=>e!==entry&&e.day===day))
      return {error:'这一天还有待核对的小记。收起陪练，先看一下首页的草稿吧。'};
    const {sports,amount,note}=entry.raw;
    const minutes=rabbitDiary.parseMinutes(amount);
    if(minutes===null)return {error:'请先核对'+label(day)+'的小记里的分钟数。'};
    const info={};
    if(sports.length)info.sports=sports;
    if(minutes)info.minutes=minutes;
    return {entry,info,note};
  }

  const discard=$('discard-draft'),review=$('draft-review'),check=$('review-draft');
  let resumed,blocked=false,armed=false,resetArm;
  function disarm() {
    clearTimeout(resetArm);
    armed=false;
    discard.textContent='放弃草稿';
  }
  function syncButton(){
    $('day-modal-confirm').disabled=blocked||(!review.hidden&&!check.checked);
  }
  function present(day,entry,rec) {
    resumed=entry;
    disarm();
    const conflict=entry&&!same(rec,entry.rec);
    blocked=day>today();
    $('day-modal-title').textContent=(entry?'继续写 ':rec?'编辑 ':'补打 ')+label(day);
    $('day-modal-desc').textContent=blocked?'这个日期还没到，可以先留在本页。':
      conflict?'这天的记录有变化，请核对后再保存。':
      entry?'草稿只留在本页，关闭或刷新前记得保存。':
      rec?'运动和时长可以留空':'确认运动过就能补打，下面都可以不填。';
    $('day-modal-confirm').textContent=rec?'保存修改':day===today()?'确认打卡':'确认补打';
    $('day-modal-cancel').textContent=entry?'暂存':'取消';
    discard.hidden=!entry;
    review.hidden=!conflict||blocked;
    check.checked=false;
    $('draft-saved-content').textContent=conflict?(rec?
      [rabbitDiary.describe(rec,10),rec.note].filter(Boolean).join(' · ')||'已打卡，未填其他内容。':
      '这天的打卡已取消。保存会重新打卡。'):'';
    $('draft-accept').textContent=rec?'我已核对，用下方内容更新记录':'我已核对，重新记下这一天';
    syncButton();
  }
  function reset(){
    disarm();
    resumed=undefined;
    $('draft-saved-content').textContent='';
  }
  function dirty(value){
    if(!resumed)$('day-modal-cancel').textContent=value?'暂存':'取消';
    if(armed)disarm();
  }
  check.addEventListener('change',()=>{syncButton();disarm();});
  discard.onclick=()=>{
    if(!resumed)return;
    if(armed){drop(resumed);close(false);}
    else {armed=true;discard.textContent='再点一次放弃这份草稿';resetArm=setTimeout(disarm,5200);}
  };
  $('resume-draft').onclick=()=>{
    const entry=active();
    if(entry)open(entry.day,entry);
  };
  return {keep,drop,first,changed,banner,present,reset,same,label,dirty,forPractice,
    current:()=>resumed,any:()=>entries.length>0,allowed:()=>!$('day-modal-confirm').disabled};
}
