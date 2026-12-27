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
