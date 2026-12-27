/* 分组陪练 · 以一条连续时间线定位每段，不累计回调次数。 */
const rabbitIntervals=(()=>{
  'use strict';
  const limits={work:[1,3600],rest:[0,3600],rounds:[1,99]};
  function total(plan) {
    if(!plan || !Object.entries(limits).every(([k,[min,max]])=>
      Number.isInteger(plan[k]) && plan[k]>=min && plan[k]<=max))return 0;
    const ms=(plan.work*plan.rounds+plan.rest*(plan.rounds-1))*1000;
    return ms<=86400000?ms:0;
  }
  function describe(plan,ms){
    const cycle=(plan.work+plan.rest)*1000;
    const segment=plan.work*1000;
    const done=ms>=total(plan);
    const i=done?plan.rounds-1:Math.floor(ms/cycle);
    const offset=done?segment:ms-i*cycle;
    const rest=offset>=segment&&!done;
    return {
      round:i+1,
      rounds:plan.rounds,
      step:done?'complete':rest?'rest':'work',
      left:(rest?cycle:segment)-offset,
      moving:i*segment+Math.min(segment,offset),
      completed:i+Number(offset>=segment)
    };
  }

  const fields=Object.keys(limits).map(k=>document.getElementById('interval-'+k));
  function read(onError){
    const plan={};
    for(const el of fields){
      const k=el.id.slice(9);
      const val=el.value.normalize('NFKC').trim();
      const [min,max]=limits[k];
      const n=/^\d{1,4}$/.test(val)?Number(val):NaN;
      if(!(n>=min && n<=max)){
        const msg={work:'运动时间请填 1 到 3600 的整秒数。',rest:'休息时间请填 0 到 3600 的整秒数。',rounds:'请填 1 到 99 的整数组数。'};
        onError?.(msg[k],el);
        return null;
      }
      plan[k]=n;
    }
    if(!total(plan)){
      onError?.('整次计时最多 24 小时，请减少组数或缩短时间。',fields[2]);
      return null;
    }
    return plan;
  }
  function clearError(){
    for(const el of fields)el.removeAttribute('aria-invalid');
  }
  function bind(onEdit){
    fields.forEach((el,i)=>{
      el.addEventListener('input',()=>{clearError();onEdit();});
      el.addEventListener('focus',()=>el.select());
      el.addEventListener('keydown',e=>{
        if(e.key!=='Enter'||e.isComposing||e.keyCode===229)return;
        e.preventDefault();
        if(fields[i+1])fields[i+1].focus();
        else el.blur();
      });
    });
  }
  return {total,describe,read,clearError,bind};
})();

/* 两种常用设置分别保存，只在准备计时时读取。未点星标的输入仅留在当前页面。 */
function rabbitRoutines(controls) {
  'use strict';
  const {read,fill,ready,redraw,error}=controls;
  const $=id=>document.getElementById(id);
  const pin=$('coach-pin'), recall=$('coach-recall'), hint=$('coach-hint');
  const keys={down:'shanhuang_down_v1',interval:'shanhuang_interval_v1'};
  const names={down:'倒计时',interval:'分组'};
  const visited=new Set();
  const asText=(type,v)=>type==='down'?v+' 分钟':v.work+' 秒 / '+v.rest+' 秒 × '+v.rounds+' 组';
  let mode,shown,pressed;
  function get(type){
    try{
      const raw=localStorage.getItem(keys[type]);
      if(raw===null)return {raw,value:null};
      const value=JSON.parse(raw);
      if(type==='down' ? Number.isInteger(value)&&value>=1&&value<=1440 :
        rabbitIntervals.total(value)&&Object.keys(value).length===3)return {raw,value};
    }catch{/* 读不到常用设置时仍可按通常方式计时。 */}
    return {invalid:true};
  }
  function hide(){
    mode=shown=pressed=null;
    pin.hidden=recall.hidden=true;
  }
  function prepare(type){
    if(!keys[type]){hide();return;}
    mode=type;
    shown=get(type);
    if(!visited.has(type)){
      if(shown.value)fill(type,shown.value);
      visited.add(type);
    }
  }
  function show(){
    if(!mode)return;
    const value=read(false);
    const saved=shown.value;
    const match=!!(saved&&value&&asText(mode,value)===asText(mode,saved));
    const different=saved&&!match;
    pin.hidden=false;
    pin.setAttribute('aria-pressed',String(match));
    pin.setAttribute('aria-label',(match?'取消记住':saved?'更新常用':'记住这组')+names[mode]+(value?'，'+asText(mode,value):''));
    pin.querySelector('span').textContent=match?'已记住':saved?'更新':'记住';
    recall.hidden=!different;
    hint.hidden=!!different;
    if(different){
      recall.querySelector('span').textContent='用回 '+asText(mode,saved);
      recall.setAttribute('aria-label',mode==='interval'?
        '用回运动 '+saved.work+' 秒、休息 '+saved.rest+' 秒、共 '+saved.rounds+' 组':'用回 '+asText(mode,saved));
    }
  }
  function refresh(message){
    if(!mode)return;
    redraw();
    if(message)error(message);
  }
  function change(event){
    const down=pressed;
    pressed=null;
    if(event.currentTarget.hidden||!mode||!ready())return;
    const type=mode;
    const current=get(type);
    if(current.invalid){
      error('暂时读不到常用设置，仍可直接开始计时。');
      return;
    }
    if(current.raw!==shown.raw||event.detail&&down&&(down.type!==type||down.raw!==current.raw||down.action!==event.currentTarget)){
      refresh('常用设置有变化，请核对后再点一次。');
      return;
    }
    if(event.currentTarget===recall){
      if(current.value)fill(type,current.value);
      error('');
      redraw();
      return;
    }
    const value=read(true);
    if(!value)return;
    const clear=current.value&&asText(type,current.value)===asText(type,value);
    try{
      if(clear)localStorage.removeItem(keys[type]);
      else localStorage.setItem(keys[type],JSON.stringify(value));
    }catch{
      error('常用设置未能保存，仍可直接开始计时。');
      return;
    }
    error('');
    refresh();
    hint.textContent=clear?'已取消记住，本次设置不变。':'下次选「'+names[type]+'」时会用这组设置。';
  }
  for(const action of [pin,recall]){
    action.addEventListener('pointerdown',()=>{pressed={type:mode,raw:shown?.raw,action};});
    action.addEventListener('pointercancel',()=>{pressed=null;});
    action.addEventListener('click',change);
  }
  window.addEventListener('storage',event=>{
    if(mode&&(event.key===keys[mode]||event.key===null))refresh();
  });
  return {prepare,show,hide,started(){visited.clear();hide();}};
}
