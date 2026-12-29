/* 从真实日期生成周记。每周约定只在用户主动保存后存在，和扭蛋互相独立。 */
const rabbitWeek=(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const daysCN='一二三四五六日';
  const sheet=$('week-paper'),picture=$('week-flowers');
  const editor=$('week-options'),minutes=$('goal-minutes');
  const number=new Intl.NumberFormat('zh-CN');
  let app,chosen,weekKey,form,unit,draftDays=0,active=false;
  let revision=0,drawing=false,queued,stamp='';
  const still=document.createElement('canvas');
  const reduced=rabbitScenes.motion;
  let motion=0,painted;
  function settle(){
    if(!motion)return;
    cancelAnimationFrame(motion);
    motion=0;
    if(active&&painted)rabbitWeekArt.pots(picture,still,painted);
  }
  function touch(i){
    settle();
    if(!active||document.hidden||!painted||reduced.matches)return;
    const begin=performance.now();
    const sign=i%2?-1:1;
    let last=-50;
    function frame(now){
      const u=Math.min(1,Math.max(0,(now-begin)/820));
      if(!active||!painted||u>=1||document.hidden||reduced.matches){settle();return;}
      if(now-last>36){
        last=now;
        const bend=sign*.145*Math.sin(u*Math.PI*2.6)*Math.pow(1-u,1.6);
        rabbitWeekArt.pots(picture,still,painted,i,bend);
      }
      motion=requestAnimationFrame(frame);
    }
    motion=requestAnimationFrame(frame);
  }
  function compose(days,guest,art,night){
    still.width=picture.width;still.height=picture.height;
    rabbitWeekArt.paint(still,days,guest,art,night);
    rabbitWeekArt.pots(picture,still,days);
    painted=days;
  }
  const goalText=goal=>goal.unit==='days'?goal.value+' 天':number.format(goal.value)+' 分钟';
  const today=()=>app.getTodayKey();
  const monday=key=>app.shiftDateKey(key,-((app.parseDateKey(key).getDay()+6)%7));
  const dateText=key=>Number(key.slice(5,7))+'月'+Number(key.slice(8))+'日';
  const short=key=>Number(key.slice(5,7))+'.'+Number(key.slice(8));
  const weekday=key=>'周'+'日一二三四五六'[app.parseDateKey(key).getDay()];
  const same=(a,b)=>a?.unit===b?.unit&&a?.value===b?.value;
  function valid(x){
    return !!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===2&&
      Object.hasOwn(x,'unit')&&Object.hasOwn(x,'value')&&
      ['days','minutes'].includes(x.unit)&&Number.isSafeInteger(x.value)&&
      x.value>0&&x.value<=(x.unit==='days'?7:10080);
  }
  function collect(key){
    const start=monday(key),now=today();
    const days=Array.from({length:7},(_,i)=>{
      const date=app.shiftDateKey(start,i);
      const future=date>now||!app.isDay(date);
      const rec=future?null:app.state.records[date];
      return {date,month:Number(date.slice(5,7)),future,done:!!rec,today:now===date,
        minutes:rabbitDiary.minutes(rec)};
    });
    const end=days[6].date;
    const current=start<=now&&now<=end;
    const count=days.filter(x=>x.done).length;
    const total=days.reduce((sum,item)=>sum+item.minutes,0);
    return {start,end,days,current,count,total};
  }

  const prize=$('week-prize'),badge=$('week-pin'),coin=prize.firstElementChild;
  let winningDay='',shownWeek='',ribbonMotion=null;
  // 只从本周的七格现场计算。补打或改了分钟数，花章会跟着挪到正确的一天。
  function reached(days,goal){
    if(!goal)return;
    let n=0;
    for(const day of days){
      if(!day.done)continue;
      n+=goal.unit==='minutes'?day.minutes:1;
      if(n>=goal.value)return day;
    }
  }
  function steady(){
    ribbonMotion?.cancel();
    ribbonMotion=null;
  }
  function sway(){
    steady();
    if(prize.hidden||document.hidden||reduced.matches||!coin.animate||
       document.querySelector('dialog[open]:not(#journal)'))return;
    ribbonMotion=coin.animate([
      {transform:'rotate(0deg)'},
      {transform:'rotate(-5.5deg)',offset:.19},
      {transform:'rotate(3.7deg)',offset:.46},
      {transform:'rotate(-1.5deg)',offset:.72},
      {transform:'rotate(0deg)'}
    ].map(frame=>({...frame,easing:'ease-in-out'})),{duration:1390});
  }
  function removePrize(){
    steady();
    winningDay='';
    prize.hidden=badge.hidden=true;
    if(badge.width>1){badge.width=badge.height=coin.width=coin.height=1;}
    prize.removeAttribute('aria-label');
    prize.removeAttribute('title');
    $('week-goal').firstElementChild.removeAttribute('hidden');
  }
  function award(w,goal){
    const day=w.current&&reached(w.days,goal);
    if(!day){removePrize();return;}
    if(winningDay===day.date)return;
    removePrize();
    try{
      coin.width=320;coin.height=416;badge.width=240;badge.height=264;
      if(!rabbitWeekArt.ribbon(coin,day.month,true)||!rabbitWeekArt.ribbon(badge,day.month))return;
    }catch{return;}
    const name=rabbitFlowers.names[day.month-1]+'花章';
    winningDay=day.date;
    prize.setAttribute('aria-label',name+'，查看'+dateText(day.date)+'达成约定的记录');
    prize.title=name+' · '+dateText(day.date);
    prize.hidden=badge.hidden=false;
    $('week-goal').firstElementChild.setAttribute('hidden','');
    if(shownWeek!==w.start){
      shownWeek=w.start;
      sway();
    }
  }
  prize.onclick=()=>{
    if(!active||!winningDay||prize.hidden)return;
    const w=collect(chosen),day=w.current&&reached(w.days,app.goal());
    if(day?.date!==winningDay){show(chosen);return;}
    const i=w.days.indexOf(day),button=$('week-days').children[i];
    if(!button||button.disabled||button.dataset.date!==day.date)return;
    button.click();
    sway();
    button.focus({preventScroll:true});
    const body=$('journal-body').getBoundingClientRect(),note=$('week-note').getBoundingClientRect();
    if(note.bottom>body.bottom)$('week-note').scrollIntoView({block:'nearest',behavior:'instant'});
  };

  function teaser(parent,key) {
    const now=today();
    const date=key.slice(0,7)===now.slice(0,7)?now:key;
    const {days,count,current,total,start,end}=collect(date);
    const btn=document.createElement('button');
    btn.type='button';btn.id='open-week';
    btn.innerHTML='<span><strong></strong><small></small></span><canvas width="560" height="96" aria-hidden="true"></canvas>'+
      '<svg aria-hidden="true"><use href="#book-back"/></svg>';
    const goal=current&&app.goal();
    btn.querySelector('strong').textContent=current?'本周小花圃':'周记 · '+short(start)+' – '+short(end);
    btn.querySelector('small').textContent=goal?(goal.unit==='days'?count:number.format(total))+' / '+goalText(goal):
      count+' 天'+(total?' · '+number.format(total)+' 分钟':'');
    const won=reached(days,goal);
    btn.classList.toggle('met',!!won);
    btn.setAttribute('aria-label','打开周记，'+dateText(start)+'到'+dateText(end)+'，打卡'+count+'天'+
      (won?'，本周已达成，'+rabbitFlowers.names[won.month-1]+'花章':''));
    btn.onclick=()=>app.go('week',date);
    parent.append(btn);
    if(typeof Path2D==='function')rabbitWeekArt.strip(btn.querySelector('canvas'),days);
  }
  function heading(key) {
    const start=monday(key),end=app.shiftDateKey(start,6);
    const sameYear=start.slice(0,4)===end.slice(0,4);
    if(!sameYear)return start.replaceAll('-','.')+' – '+end.replaceAll('-','.');
    return start.slice(0,4)+' 年 '+short(start)+' – '+short(end);
  }
  function link(key0,delta){
    const first=app.shiftDateKey(monday(key0),7*delta);
    if(!app.isDay(first)||first>today())return;
    const day=(app.parseDateKey(key0).getDay()+6)%7;
    const key=app.shiftDateKey(first,day);
    return key>today()?today():key;
  }

  async function draw(){
    if (drawing)return;
    drawing=true;
    while(queued){
      const {id,days,item,guest,night,position}=queued;
      queued=null;
      const art=document.createElement('canvas');
      art.width=art.height=595;
      try {
        await bunnyLife.portrait(art,item,position);
        if(id===revision&&active){
          compose(days,guest,art,night);
          picture.dataset.look=item.id;
          picture.dataset.tone=String(item.tone||0);
          picture.dataset.crown=item.crown||'gold';
          picture.dataset.guest=guest;
        }
      } catch {
        if(id===revision&&active) {
          try {compose(days,guest,$('mascot-img'),night);}
          catch {picture.classList.add('unavailable');}
          stamp='';
        }
      } finally {art.width=art.height=0;}
    }
    drawing=false;
  }
  function scene({start,days,count}){
    if(typeof Path2D!=='function'){picture.classList.add('unavailable');return;}
    const item=app.wearingItem(),guest=rabbitFriends.selected();
    const night=document.documentElement.dataset.sky==='dark';
    const code=[start,today(),item.id,item.tone,item.crown,guest,night,...days.map(d=>d.done?1:0)].join('-');
    if(stamp===code)return;
    settle();
    painted=null;
    stamp=code;
    delete picture.dataset.look;delete picture.dataset.crown;
    picture.classList.remove('unavailable');
    const position=night?1:[0,4,2][(Number(start.slice(-2))+count)%3];
    queued={id:++revision,days,item,guest,night,position};
    draw();
  }

  function showDay(key){
    const rec=app.state.records[key];
    const isToday=key===today();
    $('week-day-title').textContent=dateText(key)+' · '+weekday(key);
    $('week-activity').textContent=!rec?(isToday?'今天还没打卡':'这天没有打卡记录'):rabbitDiary.describe(rec,10)||'已打卡';
    const note=typeof rec?.note==='string'?rec.note.trim():'';
    $('week-words').textContent=note;
    $('week-words').hidden=!note;
    $('week-edit').textContent=rec?'编辑记录':isToday?'去打卡':'补打卡';
  }
  function goalLine(w){
    const goal=app.goal();
    const progress=$('week-progress');
    $('week-box').hidden=!w.current;
    $('week-current').hidden=w.current;
    award(w,goal);
    if(!w.current)return;
    progress.hidden=!goal;
    $('week-change').textContent=editor.hidden?(goal?'修改':'设置'):'收起';
    const n=goal?.unit==='days'?w.count:w.total;
    $('week-label').textContent=goal?
      (n>=goal.value?'本周已达成 · ':'本周 · ')+number.format(n)+' / '+goalText(goal):'每周小约定';
    if(goal){
      const ratio=Math.min(1,n/goal.value);
      progress.firstElementChild.style.width=(100*ratio)+'%';
      progress.classList.toggle('complete',ratio===1);
    }
  }

  function clearForm(){
    editor.hidden=true;
    $('week-goal').setAttribute('aria-expanded','false');
    form=null;minutes.value='';draftDays=0;
    $('goal-error').textContent='';
    if(active)goalLine(collect(chosen));
  }
  function chooseUnit(next){
    unit=next;
    $('week-units')?.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.unit===unit)));
    $('week-numbers').hidden=unit!=='days';
    $('week-mins').hidden=unit!=='minutes';
    $('week-numbers').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.days)===draftDays)));
    $('goal-error').textContent='';
    minutes.removeAttribute('aria-invalid');
    $('goal-hint').textContent=unit==='days'?'按周一到周日统计，可以随时修改或关闭。':'只统计填写的分钟数，可随时修改或关闭。';
  }
  function options(){
    if(!editor.hidden){clearForm();return;}
    const goal=app.goal();
    form={goal,week:weekKey};
    draftDays=goal?.unit==='days'?goal.value:0;
    minutes.value=goal?.unit==='minutes'?String(goal.value):'';
    chooseUnit(goal?.unit||'days');
    editor.hidden=false;
    $('week-goal').setAttribute('aria-expanded','true');
    $('goal-clear').hidden=!goal;
    goalLine(collect(chosen));
    requestAnimationFrame(()=>{if(active&&!editor.hidden)$('week-box').scrollIntoView({block:'nearest',behavior:'instant'});});
  }
  function save(cancel=false){
    if(!active||!form||editor.hidden)return;
    if(form.week!==monday(today())||!same(form.goal,app.goal())){
      $('goal-error').textContent='约定或日期刚更新，请收起后再打开核对。';
      return;
    }
    const input=minutes.value.normalize('NFKC').trim();
    const value=unit==='days'?draftDays:/^\d+$/.test(input)?Number(input):0;
    const next=cancel?null:{unit,value};
    if(next&&!valid(next)){
      $('goal-error').textContent=unit==='days'?'请选每周的天数。':'请填 1 到 10080 之间的整分钟数。';
      if(unit==='minutes'){minutes.setAttribute('aria-invalid','true');minutes.focus();}
      return;
    }
    if(!same(next,form.goal)&&!app.setGoal(next))return;
    clearForm();
    $('week-goal').focus({preventScroll:true});
  }
  function show(key){
    const w=collect(key);
    if(!editor.hidden&&w.start!==weekKey)clearForm();
    if(picture.width!==980){picture.width=980;picture.height=580;}
    active=true;
    weekKey=w.start;
    chosen=key;
    $('week-total').textContent=w.count;
    $('week-time').textContent=w.total?'已记 '+number.format(w.total)+' 分钟':w.count?'没填时长':'等第一朵花';
    scene(w);
    const buttons=$('week-days').children;
    w.days.forEach(({date,month,future,today,done},i)=>{
      const b=buttons[i];
      b.dataset.date=date;
      b.classList.toggle('lit',done);
      b.disabled=future;
      b.setAttribute('aria-pressed',String(date===key));
      if(today)b.setAttribute('aria-current','date');
      else b.removeAttribute('aria-current');
      b.setAttribute('aria-label',dateText(date)+' 周'+daysCN[i]+(today?'，今天':'')+
        (future?'，还没到':done?'，已打卡，'+rabbitFlowers.names[month-1]:'，未打卡'));
      b.firstElementChild.textContent=daysCN[i];
      b.lastElementChild.textContent=Number(date.slice(8));
    });
    showDay(key);
    goalLine(w);
  }
  function hide(){
    if(!active)return;
    revision++;
    active=false;
    removePrize();
    settle();
    still.width=still.height=0;
    painted=null;
    queued=null;
    stamp='';
    clearForm();
    $('week-words').textContent='';
    $('week-activity').textContent='';
    delete picture.dataset.look;delete picture.dataset.crown;
    picture.width=picture.height=1;
    delete picture.dataset.tone;delete picture.dataset.guest;
  }
  function bind(optionsAPI){
    app=optionsAPI;
    for(let i=0;i<7;i++){
      const b=document.createElement('button');
      b.type='button';b.innerHTML='<small></small><b></b>';
      b.onclick=()=>{
        if(!active||b.disabled)return;
        app.pick(b.dataset.date);
        show(b.dataset.date);
        touch(i);
      };
      $('week-days').append(b);
      const day=document.createElement('button');
      day.type='button';day.dataset.days=String(i+1);day.textContent=(i+1)+'天';
      day.onclick=()=>{draftDays=i+1;chooseUnit('days');};
      $('week-numbers').append(day);
    }
    $('week-edit').onclick=()=>{
      if(!app.state.records[chosen]&&chosen===today()){
        $('journal').close();
        app.toDate(chosen);
        app.toToday();
      } else app.edit(chosen);
    };
    $('week-current').onclick=()=>app.go('week',today());
    $('week-month').onclick=()=>app.go('month',chosen);
    $('week-goal').onclick=options;
    $('week-units').onclick=e=>{
      const unit=e.target.closest('[data-unit]')?.dataset.unit;
      if(unit)chooseUnit(unit);
    };
    $('goal-cancel').onclick=()=>{clearForm();$('week-goal').focus({preventScroll:true});};
    $('goal-save').onclick=()=>save();
    $('goal-clear').onclick=()=>save(true);
    minutes.oninput=()=>{minutes.removeAttribute('aria-invalid');$('goal-error').textContent='';};
    minutes.onkeydown=e=>{
      if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229){e.preventDefault();save();}
    };
    rabbitDiary.swipe(sheet,app.page);
    reduced.addEventListener('change',steady);
    document.addEventListener('visibilitychange',steady);
    reduced.addEventListener('change',settle);
    document.addEventListener('visibilitychange',settle);
    new MutationObserver(()=>{if(active)scene(collect(chosen));})
      .observe(document.documentElement,{attributes:true,attributeFilter:['data-sky']});
  }
  return {valid,bind,teaser,show,hide,link,heading};
})();
