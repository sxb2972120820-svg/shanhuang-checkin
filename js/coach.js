/* 小兔陪练 · 单次计时放在本机。只在操作计时器时写入，计时画面不依赖帧率。 */
const rabbitCoach=(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const dialog=$('coach');
  const key='shanhuang_practice_v1';
  const intervals=rabbitIntervals;
  const minute=60*1000,day=1440*minute,runway=5000;
  const pad=n=>String(n).padStart(2,'0');
  const set=(id,value)=>{
    const el=$(id);
    if(el.textContent!==value) el.textContent=value;
  };
  const error=message=>set('coach-error',message);
  const links=[...document.querySelectorAll('.trainer-link')];
  const editor=rabbitDiary.editor('coach-exercise');
  const goals=[...$('coach-presets').querySelectorAll('button')];
  const custom=$('coach-custom');
  // 开练前可以选一项。选项只随这次计时保留，记入日记前仍可重新勾选。
  const pick=$('coach-pick');
  const sportOf=id=>typeof id==='string'&&Object.hasOwn(rabbitDiary.kinds,id)?id:'';
  let planned='';
  for(const [id,[label]] of Object.entries(rabbitDiary.kinds))pick.add(new Option(label,id));
  function showSport(idle,active){
    const sport=idle?planned:active?sportOf(session?.sport):'';
    if(!idle)planned='';
    pick.hidden=!idle;
    if(pick.value!==sport)pick.value=sport;
    set('coach-heading',!sport?'小兔陪练':sport==='other'?'其他运动':rabbitDiary.kinds[sport][0]+'陪练');
  }
  pick.onchange=()=>{
    if(!dialog.open||pick.hidden||state().phase!=='idle'||!check())return;
    planned=sportOf(pick.value);
    showSport(true,false);
    error('');focusSetup();
  };
  function firstStep(fallback){
    const id=sportOf(session?.sport);
    if(id&&(!session.interval||session.interval.work>=4))app.move('done',id);
    else app.move(fallback);
  }
  let app,session=null,raw=null,blocked='',timer=0,mode='up',selected=10;
  let review,carried,resetting=false,segment=null;
  const drafts=new Map();
  const distance=rabbitDistance(()=>({id:session?.id,phase:state().phase}));
  const cues=rabbitCues(()=>({session,raw,info:state()}));
  function forgetReview(){
    review=carried=null;
    drafts.clear();
    $('coach-note').value='';
    editor.reset();
  }
  const now=()=>Date.now();
  function elapsed(s,at) {
    if(!s) return 0;
    return Math.min(s.goal||day,s.base+(s.since?Math.max(0,at-s.since):0));
  }
  function state(at=now()){
    if(blocked) return {phase:'blocked',ms:0};
    if(!session) return {phase:'idle',ms:0};
    const ms=elapsed(session,at);
    const full=ms===(session.goal||day);
    const end=session.end||(full?session.since+ms-session.base:0);
    const group=session.v===2?intervals.describe(session.interval,ms):null;
    // 准备只把起跑点放到未来，不占用任何运动或休息秒数。旧版照常从 since 算起。
    const ready=session.lead===runway&&session.since===session.start&&!session.base
      ?Math.max(0,Math.min(runway,session.since-at)):0;
    return {phase:end?'review':session.since?'running':'paused',ms,end,full,group,ready};
  }
  function display(seconds,compact=false){
    const h=Math.floor(seconds/3600),m=Math.floor(seconds/60)%60,s=seconds%60;
    if(compact&&h) return h+'时'+pad(m);
    return (h?h+':':'')+pad(m)+':'+pad(s);
  }
  function digits(info){
    if(info.phase==='idle')return display(mode==='down'&&selected?selected*60:0);
    if(info.ready)return display(Math.ceil(info.ready/1000));
    if(info.group)return display(info.end?Math.floor(info.group.moving/1000):Math.ceil(info.group.left/1000));
    return session?.goal && !info.end ? display(Math.ceil((session.goal-info.ms)/1000)) :
      display(Math.floor(info.ms/1000));
  }
  function parse(input){
    if(input===null) return null;
    const s=JSON.parse(input);
    const stamp=t=>Number.isSafeInteger(t)&&t>=0&&t<8640000000000000;
    const old=s?.v===1 && !('interval' in s);
    const grouped=s?.v===2 && s.goal>0 && s.goal===intervals.total(s.interval);
    if ((!old&&!grouped)||s.lead!=null&&s.lead!==runway||typeof s.id!=='string'||!/^\w{1,60}$/.test(s.id)||!app.isDay(s.day)||
        !stamp(s.start)||s.start<1||!stamp(s.since)||!stamp(s.end)||s.end&&s.since||
        !Number.isSafeInteger(s.goal)||s.goal<0||s.goal>day||old&&s.goal%minute||
        !Number.isSafeInteger(s.base)||s.base<0||s.base>(s.goal||day)||(!s.since&&!s.end&&s.base===(s.goal||day))) throw new Error('无法识别本次计时');
    if (s.skipped!==undefined&&(!grouped||!Number.isSafeInteger(s.skipped)||s.skipped<0||
        s.skipped>s.base-intervals.describe(s.interval,s.base).moving))throw new Error('无法识别休息时长');
    return s;
  }

  function load(){
    session=null;
    blocked='';
    try {
      raw=localStorage.getItem(key);
      session=parse(raw);
    } catch {
      blocked='上次的计时暂时读不到。重新打开页面，或只清空这次计时。';
    }
  }
  function check(){
    try {
      if(localStorage.getItem(key)===raw) return true;
      load();
      forgetReview();
      paint();
      error('计时刚在另一页更新，请核对。');
    } catch {
      error('暂时无法读取计时，请检查浏览器存储空间。');
    }
    return false;
  }
  function store(next){
    if(!check())return false;
    try {
      const text=next?JSON.stringify(next):null;
      if (text) localStorage.setItem(key,text);
      else localStorage.removeItem(key);
      session=next;
      raw=text;
      blocked='';
      error('');
      resetting=false;
      return true;
    } catch {
      error('计时未能保存，请检查存储空间后重试。');
      return false;
    }
  }

  function linkStatus(info){
    const active=info.phase==='running';
    const remain=session?.goal?Math.ceil((session.goal-info.ms)/1000):Math.floor(info.ms/1000);
    const step=info.ready?'ready':active&&info.group?info.group.step:'';
    // 计时器每秒给出目前这一段。小兔只读这份快照，绘制丢帧不影响计时。
    segment=step&&!info.ready?{id:session.id,step,round:info.group.round,length:session.interval[step]*1000,
      left:info.group.left,until:now()+info.group.left}:null;
    const label=info.ready?digits(info):active ? display(step?Math.ceil(info.group.left/1000):remain,true) :
      ({paused:'已暂停',review:'待确认',blocked:'计时',idle:'计时'})[info.phase];
    for(const el of links){
      if(el.dataset.phase!==info.phase||el.dataset.step!==step){
        el.dataset.phase=info.phase;
        el.dataset.step=step;
        const heading=step==='ready'?'准备中':step==='rest'?'组间休息':step==='work'?'分组运动中':active?'计时中':label;
        el.setAttribute('aria-label',heading+'，打开小兔陪练');
      }
      const caption=el.querySelector('span');
      if (caption.textContent!==label) caption.textContent=label;
    }
  }
  function configuration(report){
    if(mode==='down'){
      if(Number.isInteger(selected)&&selected>=1&&selected<=1440)return selected;
      if(report){
        error('请填 1 到 1440 的整分钟数。');
        custom.setAttribute('aria-invalid','true');
        custom.focus();
      }
      return null;
    }
    if(mode==='interval')return intervals.read(report?(message,field)=>{
      error(message);
      field.setAttribute('aria-invalid','true');
      field.focus();
    }:null);
    return null;
  }
  const routines=rabbitRoutines({
    read:configuration,error,redraw:focusSetup,
    sport:()=>planned,title:()=>planned?rabbitDiary.kinds[planned][0]:'',
    ready:()=>dialog.open&&state().phase==='idle'&&check(),
    fill(type,value){
      if(type==='down'){
        selected=value;
        custom.value=goals.some(el=>+el.dataset.goal===value)?'':String(value);
        custom.removeAttribute('aria-invalid');
      }else{
        for(const k of ['work','rest','rounds'])$('interval-'+k).value=String(value[k]);
        intervals.clearError();
      }
    }
  });
  function focusSetup(){
    $('coach-hint').hidden=false;
    routines.prepare(mode);
    const down=mode==='down',grouped=mode==='interval';
    $('count-up').setAttribute('aria-pressed',String(mode==='up'));
    $('count-interval').setAttribute('aria-pressed',String(grouped));
    $('interval-setup').hidden=$('interval-detail').hidden=!grouped;
    dialog.dataset.step=grouped?'setup':'';
    $('coach-state').hidden=!grouped;
    set('coach-hint',grouped?'最后一组结束即停，打卡只计运动时间。':'收起后继续计时，结束时再确认打卡。');
    $('count-down').setAttribute('aria-pressed',String(down));
    $('coach-presets').hidden=!down;
    for(const el of goals)el.setAttribute('aria-pressed',String(+el.dataset.goal===selected));
    if(grouped){
      const plan=intervals.read();
      const total=intervals.total(plan);
      set('coach-state','预计用时');
      set('coach-time',plan?display(total/1000):'--:--');
      set('interval-detail',plan?'运动 '+display(plan.work*plan.rounds)+' · 休息 '+display(plan.rest*(plan.rounds-1)):'请填好运动、休息时间和组数');
    } else set('coach-time',digits(state()));
    routines.show();
  }

  function begin(lead=0){
    const setup=configuration(true);
    if(mode!=='up'&&!setup)return;
    const goal=mode==='down'?setup:0;
    const group=mode==='interval'?setup:null;
    const t=now()+lead;
    const next={v:1,id:t.toString(36)+'_'+Math.random().toString(36).slice(2,11),
      day:app.formatDateKey(new Date(t)),start:t,since:t,base:0,goal:goal*minute,end:0};
    if(planned)next.sport=planned;
    if(lead)next.lead=lead;
    if(group)Object.assign(next,{v:2,interval:group,goal:intervals.total(group)});
    if(!store(next))return;
    if(borrowed){putBack();$('journal').close();}
    routines.started();
    forgetReview();
    paint();
    if(lead)app.move('warmup');
    else firstStep('warmup');
  }

  function startNow(){
    const t=now();
    if(!state(t).ready){paint();return;}
    const next={...session,day:app.formatDateKey(new Date(t)),start:t,since:t};
    delete next.lead;
    const before=raw;
    if(!store(next))return;
    cues.startNow?.(before,raw);
    paint();
    firstStep('step');
  }
  // 时钟沿用原来的分组坐标。提前开练只移到这一段休息的终点，
  // 未等完的毫秒另记，结算用时和休息时都要扣除，运动总量保持不变。
  function availableBreak(info){
    return info.phase==='running'&&!info.ready&&info.group?.step==='rest'&&session.interval.rest>=5;
  }
  function breakKey(info){
    return availableBreak(info)?session.id+'-'+info.group.round:'';
  }
  function advanceBreak(expected){
    if(!dialog.open||document.hidden||resetting||blocked||!expected)return;
    const at=now(),info=state(at);
    if(dialog.dataset.step!=='rest'||breakKey(info)!==expected){paint();return;}
    const untilWork=info.group.left;
    const next={...session,base:info.ms+untilWork,since:at,skipped:(session.skipped||0)+untilWork};
    delete next.lead;
    const before=raw;
    if(!store(next))return;
    cues.startNow?.(before,raw);
    paint();
    app.move('step');
  }


  // 只改这次计划的终点。时钟停在原处，暂停、准备和跳过的休息沿用原来的算法。
  // 撤回次数只在本页同一次暂停内有效，不能撤掉暂停之前已经练过的部分。
  let extension=null;
  function extendBy(step){
    if(!session?.goal)return null;
    if(session.v===2){
      const interval={...session.interval,rounds:session.interval.rounds+step};
      const goal=intervals.total(interval);
      return goal&&goal>session.base?{...session,interval,goal}:null;
    }
    const goal=session.goal+step*minute;
    return goal>session.base&&goal<=day?{...session,goal}:null;
  }
  function extensionBar(info){
    if(info.phase!=='paused'||extension?.revision!==raw)extension=null;
    const count=extension?.count||0;
    const plus=$('coach-plus'),less=$('coach-less');
    const canAdd=info.phase==='paused'&&!!extendBy(1);
    const show=canAdd||count>0;
    $('coach-links').toggleAttribute('data-extra',show);
    plus.hidden=!show;
    less.hidden=!count;
    if(!show)return;
    const unit=info.group?'组':'分钟';
    plus.disabled=!canAdd;
    const label=canAdd?'加 1 '+unit:'已达上限';
    const span=plus.querySelector('span');
    if(span.textContent!==label)span.textContent=label;
    less.setAttribute('aria-label','撤回刚加的 1 '+unit);
    if(count){
      set('coach-hint','已加 '+count+' '+unit+'，继续前可以逐次撤回。');
      if(!info.group)set('coach-state','已暂停 · 共 '+(session.goal/minute)+' 分钟');
    }
  }
  function adjust(step,revision){
    if(!dialog.open||document.hidden||resetting||blocked||revision!==raw||
       dialog.dataset.phase!=='paused'||state().phase!=='paused')return;
    const count=extension?.revision===raw?extension.count:0;
    if(step<0&&!count)return;
    const next=extendBy(step);
    if(!next||!store(next))return;
    extension=count+step?{revision:raw,count:count+step}:null;
    paint();
    if(step<0&&!extension)$('coach-plus').focus({preventScroll:true});
    if(step>0&&$('coach-plus').disabled)$('coach-less').focus({preventScroll:true});
  }
  function stop(finish){
    const at=now();
    const info=state(at);
    if(info.ready||!['running','paused'].includes(info.phase)){
      paint();
      return;
    }
    const next={...session,since:0,base:info.ms,end:finish?at:0};
    delete next.lead;
    if(!store(next))return;
    paint();
    app.move(finish?'done':'pet');
  }
  function resume(){
    const info=state();
    if(!['paused','review'].includes(info.phase)||info.full)return;
    if (review?.applied) return;
    if (review && !$('coach-exercise').hidden) {
      const fields=editor.read();
      if (!fields)return;
      carried={day:review.day,version:review.source.version,fields,note:$('coach-note').value,elapsed:review.added};
    }
    if (!store({...session,since:now(),end:0}))return;
    drafts.clear();
    review=null;
    paint();
    if(info.group?.step!=='rest')app.move('step');
  }
  function clear(){
    if(!store(null))return;
    forgetReview();
    paint();
    $('coach-main').focus({preventScroll:true});
  }

  function reviewDays(info){
    const saved=app.alreadySaved(session.id);
    if (saved) return [saved];
    const today=app.getTodayKey();
    const finish=app.formatDateKey(new Date(info.end));
    const options=new Set([finish,session.day].filter(d=>app.isDay(d)&&d<=today));
    if(!options.size)options.add(today);
    return [...options];
  }
  function prepare(info,requested){
    const options=reviewDays(info);
    const date=options.includes(requested)?requested:
      options.includes(carried?.day)?carried.day:options[0];
    const source=app.source(date);
    const moving=info.group?.moving??info.ms;
    const added=moving<minute?0:Math.round(moving/minute);
    const prior=source.minutes||0;
    const applied=source.record?.lastPractice===session.id;
    review={day:date,source,added,applied,id:session.id};
    const turn=$('coach-days');
    turn.hidden=options.length<2;
    turn.replaceChildren();
    for(const d of options){
      const b=document.createElement('button');
      b.type='button';
      b.textContent='记到'+(d===app.getTodayKey()?'今天':app.formatShortDate(d));
      b.dataset.workday=d;
      b.setAttribute('aria-pressed',String(d===date));
      turn.append(b);
    }
    const unavailable=!!source.error||applied;
    $('coach-exercise').hidden=$('coach-note').hidden=unavailable;
    $('coach-main').disabled=!!source.error;
    const when=date===app.getTodayKey()?'今天':app.formatShortDate(date);
    const title=applied?'完成':source.record?'保存到'+when:date===app.getTodayKey()?'确认打卡':'确认补打 '+when;
    set('coach-main',title);
    if (unavailable) {
      if (applied) $('coach-again').hidden=true;
      set('coach-summary',applied?'本次运动已经记好了。':source.error);
      return;
    }
    const values={...source, minutes:prior+added};
    const draft=drafts.get(date) || (carried?.day===date?carried:null);
    if(draft && draft.version===source.version) {
      values.note=draft.note;
      values.sports=draft.fields.sports;
      values.minutes=(draft.fields.minutes||0)+added-draft.elapsed;
    } else {
      const sport=sportOf(session.sport);
      if(sport)values.sports=[...new Set([...rabbitDiary.tags(values),sport])];
    }
    editor.reset(values);
    editor.offer(date,app.earlier(date),true);
    $('coach-note').value=values.note||'';
    let summary=when+(prior?'已有 '+prior+' 分钟':'');
    if (!added) summary+=' · 本次不足 1 分钟，可自行填写';
    else summary+=(prior?' ＋ 本次 ':' · 本次 ')+added+' 分钟';
    if (values.minutes>1440) {
      summary+='，请调整当天总时长';
      const field=editor.root.querySelector('input');
      field.value=String(values.minutes);
      field.dispatchEvent(new Event('input'));
    } else if (prior&&added) summary+='，下方填总时长';
    else if (source.record) summary+='，合并为一次打卡';
    set('coach-summary',summary);
  }

  function save(){
    if (!check()||!review||review.source.error||review.id!==session?.id) return;
    const fields=editor.read();
    if (!fields && !review.applied) return;
    if(!review.applied){
      const note=$('coach-note').value.trim();
      if(!app.save(review.day,fields,note,review.source.version,review.id)){
        review.stale=true;
        return;
      }
    }
    // 记录已保存后才移除计时。即使清理中断，原记录也能识别该次运动。
    if (store(null)) {
      forgetReview();
      dialog.close();
      paint();
    } else {
      prepare(state(),review.day);
      error('记录已保存，清空计时后可开始下一次。');
    }
  }

  function renderTimer(info){
    set('coach-time',digits(info));
    distance.width();
    const skip=$('coach-skip'),key=breakKey(info);
    if(skip.dataset.break!==key){
      if(!key&&document.activeElement===skip)$('coach-state').focus({preventScroll:true});
      skip.hidden=!key;
      skip.dataset.break=key;
    }
    if(info.ready){
      dialog.dataset.step='ready';
      dialog.style.setProperty('--progress',(100*(1-info.ready/runway)).toFixed(2)+'%');
      const length=session.goal?display(session.goal/1000):'';
      set('coach-state','准备一下');
      set('interval-detail',info.group?'分组 · '+session.interval.rounds+' 组 · '+length:length?'倒计时 · '+length:'正计时');
      return;
    }
    if(info.group){
      const {round,rounds,step,moving,completed}=info.group;
      const title=step==='rest'?'组间休息 · 下一组 '+(round+1)+' / '+rounds:'运动 · 第 '+round+' / '+rounds+' 组';
      const paused=info.phase==='paused'?'已暂停 · ':'';
      const result=info.full?rounds+' 组完成':completed+' / '+rounds+' 组完成';
      set('coach-state',info.end?result+' · 运动时长':paused+title);
      const duration=info.ms-(session.skipped||0);
      set('interval-detail',info.end?
        '共用时 '+display(Math.floor(duration/1000))+' · 休息 '+display(Math.floor((duration-moving)/1000)):
        '已运动 '+display(Math.floor(moving/1000))+' · 全程剩余 '+display(Math.ceil((session.goal-info.ms)/1000)));
      const next=info.end?'finished':step;
      if(dialog.dataset.step!==next)dialog.dataset.step=next;
    }
    if (!session?.goal||info.end)return;
    const omitted=session.skipped||0;
    const progress=(info.ms-omitted)/(session.goal-omitted);
    dialog.style.setProperty('--progress',(100*progress).toFixed(2)+'%');
  }
  function plan(info){
    clearTimeout(timer);
    if(document.hidden||info.phase!=='running') return;
    // 每次从起始时刻重算，后台和锁屏期间即便没有一次回调也能还原到正确秒数。
    const ms=(info.ready?runway-info.ready:info.ms)%1000;
    timer=setTimeout(tick,Math.max(70,1000-ms+12));
  }
  function tick(){
    const info=state();
    cues.sync(session,info,raw,true);
    if(info.phase!=='running') {
      paint();
      if(info.phase==='review'&&dialog.open)app.move('done');
      return;
    }
    if(dialog.open&&(dialog.dataset.step==='ready')!==!!info.ready){
      paint();
      if(!info.ready&&info.ms<1000&&!document.hidden)firstStep('step');
      return;
    }
    linkStatus(info);
    if(dialog.open)renderTimer(info);
    plan(info);
  }

  function paint(){
    const info=state();
    const {phase}=info;
    cues.sync(session,info,raw);
    linkStatus(info);
    plan(info);
    if(!dialog.open)return;
    const idle=phase==='idle', running=phase==='running',paused=phase==='paused',done=phase==='review';
    const changed=dialog.dataset.phase!==phase;
    if(changed){
      dialog.dataset.phase=phase;
      dialog.scrollTop=0;
      resetting=false;
    }
    distance.sync(info,session?.id,resetting);
    const failed=!!blocked;
    showSport(idle,running||paused);
    if(!idle){putBack();routines.hide();}
    $('coach-modes').hidden=!idle;
    $('coach-presets').hidden=!idle||mode!=='down';
    $('coach-state').hidden=idle;
    $('interval-setup').hidden=true;
    $('interval-detail').hidden=!info.group&&!info.ready;
    if(!info.group){
      dialog.dataset.step='';
      $('coach-skip').hidden=true;
      $('coach-skip').dataset.break='';
    }
    $('coach-time').hidden=failed;
    $('coach-line').hidden=!info.ready&&(!session?.goal||(!running&&!paused));
    $('coach-review').hidden=!done;
    $('coach-delay').hidden=!idle;
    $('coach-stop').hidden=!running&&!paused;
    set('coach-stop',info.ready?'取消':'结束');
    $('coach-actions').hidden=resetting||failed;
    $('coach-links').hidden=resetting||idle||running;
    $('coach-again').hidden=!done||info.full||!!review?.applied;
    $('coach-discard').hidden=!(done||paused||failed);
    $('coach-reset').hidden=!resetting;
    $('coach-hint').hidden=done||failed||resetting;
    if(!done)$('coach-main').disabled=false;
    if(failed){
      extensionBar(info);
      set('coach-state',blocked);
      return;
    }
    if(!idle)renderTimer(info);
    if(idle){
      focusSetup();
      set('coach-main','开始计时');
    } else if(info.ready){
      set('coach-main','现在开始');
      set('coach-hint','准备时间不计入运动，收起后也会准时开始。');
    } else if(done) {
      if(!info.group)set('coach-state',info.full&&session.goal?'倒计时结束':'本次运动');
      if(!review||review.id!==session.id||review.stale)prepare(info,review?.day);
    } else {
      if(!info.group)set('coach-state',paused?'已暂停':session.goal?'还剩':'已计时');
      set('coach-main',paused?'继续':'暂停');
      set('coach-hint',info.group?'休息和暂停的时间都不计入运动。':paused?'暂停的时间不计入运动。':session.goal?'收起后继续计时，到点自动停表。':'收起后继续计时，结束时再确认打卡。');
    }
    extensionBar(info);
  }

  function copyScene(){
    if(!dialog.open)return;
    const park=$('park-view'),c=$('coach-park');
    if(!park.dataset.season)return;
    if(c.width!==960)c.width=c.height=960;
    parkPainting.mirror(c);
  }
  // 只借用日记上的分钟。关掉预览时还回原本填的数字，按下开始才建立今天的计时。
  let borrowed=null;
  function putBack(){
    if(!borrowed)return;
    const prior=borrowed;
    borrowed=null;
    mode=prior.mode;
    selected=prior.selected;
    custom.value=prior.text;
    if(prior.invalid)custom.setAttribute('aria-invalid','true');
    else custom.removeAttribute('aria-invalid');
    prior.release();
  }
  function fromDay(minutes,sport){
    if(dialog.open||!$('journal').open||!Number.isInteger(minutes)||minutes<1||minutes>1440)return;
    open();
    // 原来的计时优先，包括准备、暂停和待确认。即使是另一页刚开始的也先接着用。
    if(state().phase!=='idle'){
      $('journal').close();
      return;
    }
    borrowed={mode,selected,text:custom.value,invalid:custom.getAttribute('aria-invalid')==='true',
      release:routines.borrowDown(selected)};
    planned=sportOf(sport);
    mode='down';
    selected=minutes;
    custom.value=goals.some(el=>Number(el.dataset.goal)===minutes)?'':String(minutes);
    custom.removeAttribute('aria-invalid');
    paint();
  }
  function open(){
    if(dialog.open)return;
    putBack();
    app.hideToast();
    const before=raw;
    load();
    if(before!==raw) forgetReview();
    if(review){
      const current=app.source(review.day);
      if(current.error||current.version!==review.source.version||review.source.error) review.stale=true;
    }
    resetting=false;
    error('');
    dialog.showModal();
    dialog.scrollTop=0;
    paint();
    app.paint();
    copyScene();
    app.move('hello');
  }
  function update(){
    if (document.hidden) {clearTimeout(timer);return;}
    const prior=raw;
    load();
    if (prior!==raw){
      forgetReview();
      resetting=false;
      error(dialog.open?'已同步另一页的计时。':'');
    }
    paint();
    copyScene();
  }
  function act(){
    if(!dialog.open||resetting||blocked)return;
    const current=state();
    // 刚好在按下暂停的瞬间到点，先让用户看过计时结果。
    if(current.phase!==dialog.dataset.phase||!!current.ready!==(dialog.dataset.step==='ready')){paint();return;}
    if(current.ready){startNow();return;}
    switch(current.phase){
      case 'idle':begin();break;
      case 'running':stop(false);break;
      case 'paused':resume();break;
      case 'review':save();break;
    }
  }
  function bind(options){
    app=options;
    for (const button of links) button.addEventListener('click',open);
    $('coach-close').onclick=()=>dialog.close();
    dialog.addEventListener('close',()=>{
      if(dialog.open)return;
      putBack();
      requested=stopping=leaving=null;
      planned='';
      resetting=false;
      $('coach-park').width=$('coach-park').height=1;
    });
    dialog.addEventListener('click',e=>{
      if(e.target!==dialog)return;
      const b=dialog.getBoundingClientRect();
      if(e.clientY<b.top||e.clientY>b.bottom||e.clientX<b.left||e.clientX>b.right)dialog.close();
    });
    dialog.addEventListener('cancel',e=>{
      if(resetting){e.preventDefault();resetting=false;paint();}
    });
    $('coach-bunny').addEventListener('click',app.pet);
    intervals.bind(()=>{routines.changed();error('');focusSetup();});
    for(const name of ['up','down','interval'])$('count-'+name).onclick=()=>{
      mode=name;
      custom.removeAttribute('aria-invalid');
      intervals.clearError();
      error('');
      focusSetup();
    };
    for(const button of goals)button.onclick=()=>{
      routines.changed();
      selected=Number(button.dataset.goal);
      custom.value='';
      custom.removeAttribute('aria-invalid');
      error('');
      focusSetup();
    };
    custom.oninput=()=>{
      routines.changed();
      const value=custom.value.normalize('NFKC').trim();
      selected=/^\d{1,4}$/.test(value)&&Number(value)<=1440?Number(value):0;
      custom.removeAttribute('aria-invalid');
      error('');
      focusSetup();
    };
    for(const el of [custom,$('coach-note')])el.addEventListener('keydown',e=>{
      if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229){e.preventDefault();el.blur();}
    });
    let requested=null,stopping=null,leaving=null;
    const main=$('coach-main'),finish=$('coach-stop');
    const action=()=>dialog.dataset.step==='ready'?'ready':dialog.dataset.phase;
    const target=()=>action()+'·'+(session?.id||'');
    // 手指或空格键按下时还是准备，抬起时已经开练。把这次触摸留在原来的状态里。
    function guard(button,remember){
      button.addEventListener('pointerdown',()=>remember(target()));
      button.addEventListener('pointercancel',()=>remember(null));
      button.addEventListener('keydown',e=>{if(e.key===' '&&!e.repeat)remember(target());});
      button.addEventListener('blur',()=>remember(null));
    }
    const skip=$('coach-skip');
    // 长按途中可能已经进入下一组。只接受按下时看见的那一次休息。
    const pressBreak=()=>{leaving={round:skip.dataset.break,raw};};
    skip.addEventListener('pointerdown',pressBreak);
    skip.addEventListener('pointercancel',()=>{leaving=null;});
    skip.addEventListener('keydown',e=>{
      if(e.key!==' '&&e.key!=='Enter')return;
      if(e.repeat)e.preventDefault();
      else pressBreak();
    });
    skip.onclick=()=>{
      const pressed=leaving;
      leaving=null;
      if(skip.hidden||pressed&&pressed.raw!==raw)return;
      advanceBreak(pressed?.round??skip.dataset.break);
    };

    for(const [key,step] of [['coach-plus',1],['coach-less',-1]]){
      const button=$(key);
      let editing;
      button.addEventListener('pointerdown',()=>{editing=raw;});
      button.addEventListener('pointercancel',()=>{editing=undefined;});
      button.addEventListener('keydown',e=>{
        if(e.key!==' '&&e.key!=='Enter')return;
        if(e.repeat)e.preventDefault();
        else editing=raw;
      });
      button.onclick=()=>{
        const before=editing;
        editing=undefined;
        if(!button.hidden&&!button.disabled)adjust(step,before??raw);
      };
    }
    guard(main,v=>{requested=v;});
    guard(finish,v=>{stopping=v;});
    main.addEventListener('click',()=>{
      const phase=requested;
      requested=null;
      if(phase&&phase!==target())return;
      act();
    });
    $('coach-delay').onclick=()=>{
      if(!dialog.open||resetting||state().phase!=='idle'||dialog.dataset.phase!=='idle')return;
      begin(runway);
    };
    finish.onclick=()=>{
      const phase=stopping,info=state();
      stopping=null;
      if(!dialog.open||resetting||phase&&phase!==target())return;
      if(!!info.ready!==(action()==='ready')){paint();return;}
      if(info.ready)clear();
      else stop(true);
    };
    $('coach-again').onclick=resume;
    $('coach-discard').onclick=()=>{resetting=true;paint();$('coach-keep').focus();};
    $('coach-erase').onclick=clear;
    $('coach-keep').onclick=()=>{resetting=false;paint();$('coach-discard').focus();};
    $('coach-days').onclick=e=>{
      const date=e.target.closest('button[data-workday]')?.dataset.workday;
      if(!review||!date||review.day===date||review.applied)return;
      if (!$('coach-exercise').hidden){
        const fields=editor.read();
        if(!fields)return;
        drafts.set(review.day,{version:review.source.version,fields,note:$('coach-note').value,elapsed:review.added});
      }
      error('');
      prepare(state(),date);
    };
    window.addEventListener('storage',e=>{if(e.key===key||e.key===null) update();});
    document.addEventListener('visibilitychange',update);
    window.addEventListener('pageshow',update);
    window.addEventListener('pagehide',()=>clearTimeout(timer));
    new MutationObserver(copyScene).observe($('park-view'),{attributes:true,attributeFilter:['data-season']});
    update();
  }
  return {bind,fromDay,get segment(){return segment;},get sport(){return sportOf(session?.sport);}};
})();
