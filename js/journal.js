/* 珊皇炼体阁 · 小兔的四季手帐。只读打卡记录，不保存图片或引入新的打卡规则。 */
const rabbitJournal = (() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const diary = rabbitDiary;
  const dialog = $('journal');
  const pad = n => String(n).padStart(2,'0');
  const seasons = ['初雪','春樱','盛夏','红枫','初雪'];
  let currentPhoto,lookup;
  let app, scope = 'month', cursor, revision = 0, pose = 0, rendering = false, queued;
  const el = (tag, cls, text='') => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    node.textContent = text;
    return node;
  };
  function control(cls, text, act) {
    const node=el('button',cls,text);
    node.type='button';
    node.addEventListener('click',act);
    return node;
  }
  function dateInMonth(key) {
    const today = app.getTodayKey();
    const [y,m] = key.split('-').map(Number);
    const day = Math.min(+key.slice(-2),new Date(y,m,0).getDate());
    const normal = key.slice(0,8)+pad(day);
    return normal > today ? today : normal;
  }
  function pageDate(delta) {
    if (scope==='find')return;
    if (scope==='week')return rabbitWeek.link(cursor,delta);
    if (scope==='day'&&lookup.selected())return lookup.move(cursor,delta);
    const d = app.parseDateKey(cursor);
    if (scope==='year') return (d.getFullYear()+delta)+'-01-01';
    if (scope==='month'||scope==='garden') return app.formatDateKey(new Date(d.getFullYear(),d.getMonth()+delta,1));
    const entries = app.checkinDays().sort();
    if (delta<0) return entries.filter(n=>n<cursor).pop();
    return entries.find(n=>n>cursor);
  }
  const available = key => key && key <= app.getTodayKey() && key >= '1000-01-01';
  function page(delta) {
    const next=pageDate(delta);
    if (available(next)) go(scope,next);
  }
  function go(span,key,back) {
    if (!app.isDay(key)) return;
    expanded=back?.field||'';
    scope=span;
    cursor=dateInMonth(key);
    if (span==='day' && !app.state.records[cursor]) {
      const last = app.checkinDays().filter(k=>k.startsWith(cursor.slice(0,7))).sort().pop();
      cursor = last || cursor;
    }
    pose=0;
    forgetStyle();
    render(true);
    if(back){
      const body=$('journal-body');
      body.scrollTop=back.top;
      const first=[...body.querySelectorAll('[data-filter]')].find(el=>el.dataset.filter===back.anchor);
      const fallback=body.querySelector('.tally-field[aria-expanded="true"]')||$('journal-title');
      const target=first||fallback;
      target.focus({preventScroll:true});
      const r=target.getBoundingClientRect(),box=body.getBoundingClientRect();
      if(r.top<box.top||r.bottom>box.bottom)target.scrollIntoView({block:'nearest',behavior:'instant'});
    }
  }

  function pageLight(key, rec) {
    const date=app.parseDateKey(key);
    let hour=15, minute=20;
    if (rec && !rec.backfilled) {
      const at=new Date(rec.checkedAt);
      if (Number.isInteger(rec.atMinute) && rec.atMinute>=0 && rec.atMinute<1440) {
        hour=Math.floor(rec.atMinute/60);
        minute=rec.atMinute%60;
      } else if (rec.checkedAt && app.formatDateKey(at)===key) {
        hour=at.getHours();minute=at.getMinutes();
      }
    }
    date.setHours(hour,minute,0,0);
    return date;
  }

  function photo(opts) {
    queued = { ...opts, revision:++revision };
    if (!rendering) drawNext();
  }

  // 翻页时只画最后一次选择，释放临时的风景和小兔画布。
  async function drawNext() {
    rendering = true;
    while (queued) {
      const { date, item, position, revision:ticket } = queued;
      queued=null;
      const out=$('journal-photo');
      const art = document.createElement('canvas');
      const bunny = document.createElement('canvas');
      art.width=960;art.height=scope==='day'?756:scope==='year'?448:532;
      bunny.width=bunny.height=646;
      try {
        const light = await parkPainting.picture(art,date);
        if (!dialog.open || ticket!==revision) continue;
        await bunnyLife.portrait(bunny,item,position);
        if (!dialog.open || ticket!==revision) continue;
        const c = art.getContext('2d');
        const w=art.width, h=art.height;
        const x=scope==='day' ? .704*w : .727*w, y=.903*h;
        c.save();
        c.translate(x,y);
        c.scale(.16*w,.043*h);
        const shade = c.createRadialGradient(0,0,0,0,0,1);
        shade.addColorStop(0,'#64354555');shade.addColorStop(1,'#783f4d00');
        c.fillStyle=shade;
        c.fillRect(-1,-1,2,2);
        c.restore();
        const size=h*(scope==='day' ? .946 : 1.036);
        if ('filter' in c && light.night>.33) c.filter='brightness(.955) saturate(.92)';
        c.imageSmoothingQuality='high';
        c.drawImage(bunny,x-size/2,y-size*.879,size,size);
        const paper=$('journal-paper');
        const dark=light.night>.49;
        paper.dataset.light=dark?'night':'day';
        paper.dataset.season=light.season;
        if (out.height!==art.height) out.height=art.height;
        out.getContext('2d').drawImage(art,0,0);
        out.dataset.look=item.id;
        out.dataset.tone=String(item.tone||0);
        out.dataset.crown=item.crown||'gold';
        out.dataset.pose=String(position);
        out.setAttribute('aria-label',seasons[Math.floor((date.getMonth()+1)/3)]+'公园 · '+item.name);
        $('journal-pose').hidden=false;
        paper.classList.remove('unpainted');
        const wear=$('journal-wear');
        wear.disabled=wear.hidden||wear.dataset.mode==='same';
      } catch {
        if (ticket===revision) {
          out.getContext('2d').clearRect(0,0,art.width,art.height);
          $('journal-paper').classList.add('unpainted');
          $('journal-pose').hidden=true;
          forgetStyle();
        }
      } finally {
        art.width=art.height=bunny.width=bunny.height=0;
      }
    }
    rendering=false;
  }

  // 日记里只有拍到了、而且当前拥有的造型可以再穿。翻页便放下撤销状态。
  let fitting;
  function forgetStyle() {
    fitting=null;
    const button=$('journal-wear');
    button.onclick=null;
    button.hidden=true;
    button.parentNode.classList.remove('has-look');
    $('journal-worn').textContent='';
  }
  function offerStyle(key,item,caption) {
    const button=$('journal-wear'), title=$('journal-caption');
    title.textContent=caption;
    if (fitting && (fitting.key!==key || !fitting.change.active())) forgetStyle();
    const change=scope==='day' && (fitting?.change || app.savedStyle(key));
    if (!change) {forgetStyle();return;}
    const label=rabbitPalette.title(item.id,item.tone)||item.name;
    const gem=rabbitCrowns.find(item.crown||'gold');
    const jewel=el('span','photo-jewel');
    const mark=el('canvas','');
    mark.width=96;mark.height=72;
    mark.setAttribute('aria-hidden','true');
    rabbitCrowns.paint(mark,gem.id);
    jewel.append(mark,gem.name);
    title.replaceChildren(el('span','',label),jewel);
    button.parentNode.classList.add('has-look');
    button.hidden=false;
    const details=label+'，'+gem.name;
    const update=()=>{
      const mode=fitting?'undo':change.same?'same':'apply';
      const text={undo:'换回去',same:'正穿着',apply:'再穿一次'}[mode];
      button.dataset.mode=mode;
      button.querySelector('span').textContent=text;
      button.disabled=change.same===true;
      button.setAttribute('aria-label',fitting?'换回之前的穿搭和皇冠':text+'，'+details);
    };
    update();
    // 翻页时先等相纸换好，避免在上一张还可见时穿错衣服。
    button.disabled=true;
    button.onclick=()=>{
      if (!dialog.open || scope!=='day' || key!==cursor || button.disabled || button.hidden || change.same) return;
      const back=!!fitting;
      $('journal-error').textContent='';
      if (!(back?change.undo():change.apply())) return;
      fitting=back?null:{key,change};
      update();
      $('journal-worn').textContent=back?'已换回之前的穿搭和皇冠':'已穿上'+details;
    };
  }

  function present(key,keys,summary) {
    const day=scope==='day';
    const sample=day ? key : (keys.at(-1)||key);
    const rec=app.state.records[sample];
    const lookId=rec?.look || (rec ? 'original' : app.state.wardrobe.wearing);
    const outfit=app.collection.find(x=>x.id===lookId) || app.collection[0];
    const tone=rec ? rec.tone : app.state.wardrobe.tones?.includes(outfit.id) ? 1:0;
    const style=outfit.id!=='original' && tone===1 ? {...outfit,tone} : outfit;
    const crown=rec?rec.crown:app.state.wardrobe.crown;
    const item=crown?{...style,crown}:style;
    const date=pageLight(sample,rec);
    const m=date.getMonth()+1;
    const time = rec?.backfilled ? '补打记录' : rec && Number.isInteger(rec.atMinute) ?
      pad(date.getHours())+':'+pad(date.getMinutes())+' 打卡' : rec ? '已打卡' : '还没有打卡';
    const dayNumber = +sample.slice(-2);
    $('journal-kicker').textContent=day ? date.getFullYear()+' 年 · 星期'+'日一二三四五六'[date.getDay()] :
      (scope==='year'?'这一年':'这个月')+' · 一起运动';
    $('journal-count').replaceChildren(
      el('strong','',day ? pad(m)+'.'+pad(dayNumber) : String(summary.count)),
      el('span','',day ? '' : ' 天')
    );
    $('journal-sub').textContent = day ? time :
      summary.count===0 ? '等第一颗爱心' : '最长连续 '+summary.longest+' 天';
    const theme=seasons[Math.floor(m/3)];
    $('photo-seal').textContent=theme;
    const caption = !rec ? '小兔的四季公园' : rec.look && item.id===rec.look ?
      (day ? '打卡穿搭' : m+'月'+dayNumber+'日')+' · '+(rabbitPalette.title(item.id,item.tone)||item.name) : '公园插画 · 原装小兔';
    offerStyle(sample,item,caption);
    const start = rec ? (date.getHours()>=21||date.getHours()<5 ? 5 : (dayNumber+m)%5) : 0;
    const position=(start+pose)%6;
    currentPhoto={date,item,position};
    photo(currentPhoto);
    $('journal-pose').onclick=() => {pose=(pose+1)%6;present(key,keys,summary)};
  }

  function dayView(parent,key) {
    const rec=app.state.records[key];
    const today=app.getTodayKey();
    if (!rec) {
      parent.append(el('p','book-empty',key===today?'今天还没打卡。':'这天没有打卡。'),
        control('book-primary',key===today?'去打卡':'补打卡',()=>{
          dialog.close();
          app.toDate(key);
          if (key===today) app.toToday();
          else app.edit(key);
        }));
      return;
    }
    const note=el('section','page-note');
    const list=diary.tags(rec);
    const chips=el('div','entry-sports');
    for (const id of list) {
      const chip=el('span','');
      chip.innerHTML=diary.glyph(id);
      chip.append(diary.kinds[id][0]);
      chips.append(chip);
    }
    if (diary.minutes(rec)) chips.append(el('span','logged-minutes',rec.minutes+' 分钟'));
    if (chips.childElementCount) note.append(chips);
    note.append(el('p','note-prose',typeof rec.note==='string' && rec.note.trim() ? rec.note : '这天完成了运动。'));
    const actions=el('div','entry-actions');
    actions.append(control('book-minor','取消打卡',()=>{
      dialog.close();
      app.toDate(key);
      app.remove(key);
    }),control('book-primary','编辑记录',()=>app.edit(key)));
    parent.append(note,actions);
  }
  // 月记和年记共用这三列，明细只在点击时展开，不留存筛选。
  let expanded='';
  function explore(sport='',range=null,anchor=''){
    if(!dialog.open||(scope!=='month'&&scope!=='year'))return;
    lookup.browse({scope,key:cursor,field:expanded,anchor,top:$('journal-body').scrollTop},sport,range);
  }
  function stats(parent,summary,keys) {
    const line=el('div','book-tally');
    const chart=el('section','tally-breakdown');
    chart.id='tally-breakdown';
    chart.hidden=true;
    const fields=[];
    const titles={days:'查看时长填写情况',time:'按每天的时长查看',sports:'按运动种类查看'};
    for(const [type,label,n,unit,enabled]of [
      ['days','填过时长',summary.timed||'—','天',summary.count],
      ['time','已记时长',summary.timed?summary.total.toLocaleString('zh-CN'):'—','分钟',summary.timed],
      ['sports','运动种类',summary.sports.length||'—','种',summary.count]
    ]){
      const field=control('tally-field','',()=>{
        expanded=expanded===type?'':type;
        draw();
        if(expanded){
          const container=$('journal-body');
          const bounds=container.getBoundingClientRect();
          const a=line.getBoundingClientRect(),b=chart.getBoundingClientRect();
          if(a.top<bounds.top||b.bottom>bounds.bottom){
            container.scrollTop+=a.top-bounds.top-6;
          }
        }
      });
      field.dataset.field=type;
      field.disabled=!enabled;
      field.setAttribute('aria-controls',chart.id);
      field.setAttribute('aria-label',label+'，'+(enabled?(n==='—'?'暂无数据':n+' '+unit)+'，'+titles[type]:'暂无数据'));
      field.append(el('small','',label),el('strong','',String(n)),unit);
      if(String(n).length>5)field.classList.add('long-number');
      fields.push(field);line.append(field);
    }
    function draw(){
      if(!fields.some(b=>b.dataset.field===expanded&&!b.disabled))expanded='';
      for(const button of fields)button.setAttribute('aria-expanded',String(button.dataset.field===expanded));
      chart.replaceChildren();
      chart.hidden=!expanded;
      chart.dataset.field=expanded;
      if(!expanded)return;
      const note=el('p','tally-context');
      chart.append(note);
      function row(label,count,of,{kind='',range=null,color='var(--pink-main)'}={}){
        if(!count)return;
        const marker=kind||'minutes-'+range.from;
        const btn=control('tally-line','',()=>explore(kind,range,marker));
        btn.dataset.filter=marker;
        btn.setAttribute('aria-label',label+'，'+count+' 天，查看记录');
        const name=el('span','tally-label');
        if(diary.kinds[kind])name.innerHTML=diary.glyph(kind);
        name.append(label);
        const track=el('span','tally-track');
        const bar=el('i');
        bar.style.width=(count/of*100)+'%';
        bar.style.backgroundColor=color;
        track.append(bar);
        btn.append(name,track,el('strong','',count+' 天'));
        chart.append(btn);
      }
      function byTime(label,from,to,count,of,color){
        row(label,count,of,{range:{label,from,to},color});
      }
      if(expanded==='days'){
        chart.setAttribute('aria-label','时长填写情况');
        note.textContent='打卡 '+summary.count+' 天，时长可选填';
        byTime('填过时长',1,1440,summary.timed,summary.count);
        byTime('未填时长',0,0,summary.count-summary.timed,summary.count,'var(--ink-sub)');
      }else if(expanded==='time'){
        chart.setAttribute('aria-label','每天的运动时长');
        const average=+(summary.total/summary.timed).toFixed(1);
        note.textContent='填过时长的 '+summary.timed+' 天，平均 '+average+' 分钟';
        const minutes=keys.map(key=>diary.minutes(app.state.records[key]));
        for(const [label,from,to]of [['1–14 分钟',1,14],['15–29 分钟',15,29],['30–59 分钟',30,59],['60 分钟及以上',60,1440]]){
          const count=minutes.filter(n=>n>=from&&n<=to).length;
          byTime(label,from,to,count,summary.timed);
        }
      }else{
        chart.setAttribute('aria-label','每种运动的打卡天数');
        const empty=keys.filter(key=>!diary.tags(app.state.records[key]).length).length;
        const multi=summary.sports.reduce((sum,[,n])=>sum+n,0)>summary.count-empty;
        note.textContent=multi?'按天统计，同一天可选多项运动':'打卡 '+summary.count+' 天，按运动查看';
        for(const [kind,n]of summary.sports)row(diary.kinds[kind][0],n,summary.count,{kind,color:diary.kinds[kind][1]});
        row('未选运动',empty,summary.count,{kind:'untagged',color:'var(--ink-sub)'});
      }
    }
    draw();
    parent.append(line,chart);
  }
  function entry(key,activate) {
    const row=control('entry','',activate);
    row.dataset.day=key;
    const rec=app.state.records[key];
    const d=app.parseDateKey(key);
    const title = el('span','entry-day');
    title.append(el('strong','',pad(d.getDate())),el('small','','周'+'日一二三四五六'[d.getDay()]));
    const words = el('span','entry-words');
    const note = typeof rec.note==='string' && rec.note.trim() ? rec.note.trim() : '';
    const details=diary.describe(rec,2);
    words.append(el('strong','',details || note || '运动打卡'));
    if (note && details) words.append(el('small','',note));
    const icon=el('span','entry-icon');
    const sport=diary.tags(rec)[0];
    icon.innerHTML=sport ? diary.glyph(sport) : '<svg aria-hidden="true"><use href="#heart"/></svg>';
    row.append(title,icon,words,el('span','entry-more','›'));
    return row;
  }
  function monthView(parent, keys) {
    const timeline=el('div','entries');
    for (const key of keys.slice().reverse())timeline.append(entry(key,()=>go('day',key)));
    parent.append(timeline);
  }
  function yearView(parent, year, keys) {
    const months=el('div','year-months');
    for (let m=1;m<=12;m++) {
      const prefix=year+'-'+pad(m);
      const sub=keys.filter(k=>k.startsWith(prefix));
      const month=control('year-month','',()=>go('month',sub.at(-1)||prefix+'-01'));
      month.disabled=prefix>app.getTodayKey().slice(0,7);
      month.dataset.month=m;
      month.append(el('b','',m+' 月'),el('span','',month.disabled?'—':sub.length+' 天'));
      const dots=el('span','month-stamps');
      const days=new Date(Number(year),m,0).getDate();
      for (let i=1;i<=days;i++) dots.append(el('i',sub.includes(prefix+'-'+pad(i))?'hit':''));
      month.append(dots);
      months.append(month);
    }
    parent.append(months);
  }

  function render(reset=false) {
    if (!dialog.open) return;
    const day=scope==='day',year=scope==='year',week=scope==='week';
    const today=app.getTodayKey();
    if (cursor>today) cursor=today;
    dialog.dataset.span=scope;
    if(!year&&scope!=='month')rabbitMemory.offer(scope);
    $('journal-turn').querySelectorAll('button').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.span===(week?'month':scope))));
    $('week-page').hidden=!week;
    if(!week)rabbitWeek.hide();
    if (lookup.route(scope,cursor,reset)){
      ++revision;
      queued=null;
      forgetStyle();
      rabbitGarden.close();
      $('journal-content').replaceChildren();
      $('journal-error').textContent='';
      return;
    }
    if(week){
      ++revision;
      queued=null;
      rabbitGarden.close();
      $('journal-paper').hidden=true;
      $('garden-page').hidden=true;
      $('journal-content').replaceChildren();
      $('journal-error').textContent='';
      for(const direction of [-1,1]){
        const arrow=$(direction<0?'journal-prev':'journal-next');
        arrow.disabled=!available(pageDate(direction));
        arrow.setAttribute('aria-label',direction<0?'上一周':'下一周');
      }
      $('journal-time').textContent=rabbitWeek.heading(cursor);
      rabbitWeek.show(cursor);
      if(reset)$('journal-body').scrollTop=0;
      return;
    }
    const prefix=cursor.slice(0,year?4:day?10:7);
    const keys=app.checkinDays().filter(key=>key.startsWith(prefix)).sort();
    if(year||scope==='month')rabbitMemory.offer(scope,keys);
    const info=diary.summary(keys,app.state.records,app.shiftDateKey);
    $('journal-prev').disabled=!available(pageDate(-1));
    $('journal-next').disabled=!available(pageDate(1));
    const header=cursor.slice(0,4)+' 年';
    const rank=day ? app.checkinDays().filter(d=>d<=cursor).length : 0;
    $('journal-time').textContent=year?header:day && keys.length ? '第 '+rank+' 次打卡' : header+' '+(+cursor.slice(5,7))+' 月';
    const garden=scope==='garden';
    $('journal-paper').hidden=garden;
    $('garden-page').hidden=!garden;
    if (garden) {
      ++revision;
      queued=null;
      rabbitGarden.open(cursor,app.checkinDays(),today);
    } else {
      rabbitGarden.close();
      present(cursor,keys,info);
    }
    $('journal-error').textContent='';
    const panel=$('journal-content');
    panel.replaceChildren();
    if (garden) {
      if (reset) $('journal-body').scrollTop=0;
      return;
    }
    if (day) dayView(panel,cursor);
    else {
      stats(panel,info,keys);
      if (!year)rabbitWeek.teaser(panel,cursor);
      if (year) {
        yearView(panel,prefix,keys);
        if (info.sports.length) {
          const favorites=el('div','year-sports');
          for (const [id,n] of info.sports.slice(0,3)) {
            const chip=control('year-kind','',()=>explore(id,null,'year-'+id));
            chip.dataset.filter='year-'+id;
            chip.setAttribute('aria-label',diary.kinds[id][0]+' '+n+' 天，查看记录');
            chip.innerHTML=diary.glyph(id);
            chip.append(diary.kinds[id][0]+' '+n+' 天');
            favorites.append(chip);
          }
          panel.append(favorites);
        }
      }
      else if (keys.length) monthView(panel,keys);
      else panel.append(el('p','book-empty','这个月的运动会记在这里。'));
    }
    if (reset) $('journal-body').scrollTop=0;
  }

  function open(span,key) {
    if (!dialog.open) {lookup.clear();dialog.showModal();}
    go(span,key);
  }

  function bind(options) {
    app=options;
    lookup=rabbitLookup({...app,go,entry});
    rabbitMemory.bind({...app,go,pageLight});
    rabbitWeek.bind({...app,go,page,pick:key=>{cursor=key;}});
    rabbitStudio.bind({state:app.state,collection:app.collection,scene:()=>{
      if (scope==='day' && app.state.records[cursor]) {
        const [sport]=diary.tags(app.state.records[cursor]);
        return {...currentPhoto,cheer:bunnyCheers.sticker(sport)};
      }
      if (scope==='garden'||scope==='month'||scope==='week') {
        const date=new Date();
        const target=app.parseDateKey(cursor);
        date.setFullYear(target.getFullYear(),target.getMonth(),15);
        return {date,garden:scope==='garden',gift:scope==='garden'&&rabbitGarden.holding()};
      }
    }});
    rabbitGarden.bind({show:key=>open('garden',key||app.getTodayKey()),page,wearingItem:app.wearingItem});
    $('open-journal').onclick=()=>open('month',app.getTodayKey());
    $('month-summary').onclick=()=>{
      const {calYear,calMonth}=app.state;
      open('month',app.formatDateKey(new Date(calYear,calMonth,1)));
    };
    $('close-journal').onclick=()=>dialog.close();
    dialog.addEventListener('click',event=>{
      if (event.target!==dialog) return;
      const r=dialog.getBoundingClientRect();
      if (event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom) dialog.close();
    });
    dialog.addEventListener('close',()=>{
      if (dialog.open) return;
      revision++;
      queued=null;
      rabbitGarden.close();
      currentPhoto=null;
      expanded='';
      forgetStyle();
      rabbitMemory.offer('closed');
      lookup.clear();
      rabbitWeek.hide();
      $('journal-content').replaceChildren();
      $('journal-photo').getContext('2d').clearRect(0,0,960,800);
    });
    $('journal-turn').addEventListener('click',e=>{
      const span=e.target.closest('[data-span]')?.dataset.span;
      if (span && span!==scope) go(span,cursor);
    });
    $('journal-prev').onclick=()=>page(-1);
    $('journal-next').onclick=()=>page(1);
    diary.swipe($('journal-paper'),page);
    dialog.addEventListener('keydown',e=>{
      if(scope==='find'||e.target.closest('input,select,textarea')||e.isComposing)return;
      if (e.key==='ArrowLeft'||e.key==='ArrowRight') {
        e.preventDefault();
        page(e.key==='ArrowLeft'?-1:1);
      }
    });
  }
  return { bind, open, refresh:()=>render(false) };
})();
