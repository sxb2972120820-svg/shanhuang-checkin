/* 小兔放映室。只读已经保存的打卡。没有照片存档，不读备注，也不记录播放进度。 */
const rabbitMemory=(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const room=$('memory'), film=$('memory-film'), screen=$('memory-picture');
  const fade=$('memory-fade');
  const home=$('open-memory'), play=$('memory-play'), retry=$('memory-retry');
  const strip=room.querySelector('.memory-strip'), detail=room.querySelector('.memory-detail');
  const reduced=rabbitScenes.motion;
  const frameTime=4100;
  let app, span, keys=[], items=[], index=0, playing=false, timer=0;
  let ticket=0, busy=false, pending=null, ready=false;

  // 年记只取每月最后一篇，用当月全部条目算天数和已填的时长。
  function collect(span,keys,records) {
    const pages=[];
    for(const key of keys){
      const group=span==='year'?key.slice(0,7):key;
      let page=pages.at(-1);
      if(page?.group!==group){
        page={group,days:0,minutes:0};
        pages.push(page);
      }
      page.key=key;
      page.days++;
      page.minutes+=rabbitDiary.minutes(records[key])||0;
    }
    return pages;
  }

  function controls(){
    const solo=items.length<2;
    room.dataset.playing=String(playing);
    detail.setAttribute('aria-live',playing?'off':'polite');
    room.querySelector('.memory-controls').hidden=solo;
    $('memory-prev').disabled=index===0;
    $('memory-next').disabled=index===items.length-1;
    play.disabled=reduced.matches;
    play.querySelector('span').textContent=reduced.matches?'手动翻看':playing?'暂停':
      index===items.length-1?'重播':index?'继续':'播放';
  }
  function pause(){
    clearTimeout(timer);
    playing=false;
    controls();
  }
  function schedule(){
    clearTimeout(timer);
    if(!playing||!ready)return;
    if(index===items.length-1||document.hidden||reduced.matches){pause();return;}
    timer=setTimeout(()=>{
      if(playing && room.open && !document.hidden && !reduced.matches)show(index+1);
      else pause();
    },frameTime);
  }
  function toggle(){
    if(!room.open||items.length<2||reduced.matches)return;
    if(playing){pause();return;}
    if(!ready)return;
    playing=true;
    if(index===items.length-1)show(0);
    else {controls();schedule();}
  }

  function release(){
    fade.classList.remove('fading');
    fade.width=fade.height=0;
  }

  // 只保留当前画面，连续滑动时仅处理最后一张，迟到的绘制结果不能覆盖另一天。
  async function paint(){
    busy=true;
    try{
      while(pending){
        const {photo,rev,key}=pending;
        pending=null;
        const frame=document.createElement('canvas');
        try{
          const light=await rabbitPrint.keepsake(frame,photo);
          if(rev!==ticket||!room.open)continue;
          if(screen.width&&!reduced.matches&&document.visibilityState==='visible'){
            release();
            fade.width=screen.width;
            fade.height=screen.height;
            fade.getContext('2d').drawImage(screen,0,0);
            // 打断转场快速翻页时，从刚显示的那张重新淡出。
            void fade.offsetWidth;
            fade.classList.add('fading');
          }
          screen.width=frame.width;
          screen.height=frame.height;
          screen.getContext('2d').drawImage(frame,0,0);
          screen.dataset.date=key;
          screen.dataset.look=photo.item.id;
          screen.dataset.tone=String(photo.item.tone||0);
          screen.dataset.crown=photo.item.crown||'gold';
          screen.dataset.park=light.season;
          screen.setAttribute('aria-label',key+' 的公园插画，'+photo.item.name+'和'+rabbitFlowers.names[photo.date.getMonth()]);
          film.dataset.status='ready';
          ready=true;
          controls();
          schedule();
        }catch{
          if(rev!==ticket||!room.open)continue;
          release();
          film.dataset.status='failed';
          retry.hidden=false;
          pause();
        }finally {frame.width=frame.height=0;}
      }
    } finally {busy=false;}
  }
  function show(place){
    if(!room.open||!items[place])return;
    index=place;
    const {key,days,minutes}=items[place];
    const rec=app.state.records[key];
    if(!rec){close();return;}
    const year=span==='year';
    const date=app.pageLight(key,rec);
    const month=date.getMonth()+1, day=date.getDate();
    const known=app.collection.find(x=>x.id===rec.look);
    const look=known||app.collection[0];
    const style=rec.tone===1&&look.id!=='original'?{...look,tone:1}:look;
    const item=rec.crown?{...style,crown:rec.crown}:style;
    const pose=date.getHours()>=21||date.getHours()<5?5:(index+month+day)%5;
    const time=rec.backfilled?'补打':Number.isInteger(rec.atMinute)&&rec.atMinute>=0&&rec.atMinute<1440?
      String(date.getHours()).padStart(2,'0')+':'+String(date.getMinutes()).padStart(2,'0'):'';
    const sports=rabbitDiary.tags(rec);
    const label=sports.length?sports.slice(0,2).map(id=>rabbitDiary.kinds[id][0]).join('、')+
      (sports.length>2?'等 '+sports.length+' 项':''):'';
    const duration=minutes?(year?'已记 ':'')+minutes.toLocaleString('zh-CN')+' 分钟':'';
    $('memory-calendar').textContent=year?month+' 月 '+day+' 日'+(time?' · '+time:''):
      (time&&time!=='补打'?time+' 打卡':time);
    $('memory-outfit').textContent=known?(rabbitPalette.title(item.id,item.tone)||item.name):'原装小兔插画';
    $('memory-counter').textContent=(index+1)+' / '+items.length;
    $('memory-date').textContent=year?month+' 月 · 打卡 '+days+' 天':
      month+' 月 '+day+' 日 · 星期'+'日一二三四五六'[date.getDay()];
    $('memory-summary').textContent=year?(duration||'本月的最后一次打卡'):
      ([label,duration].filter(Boolean).join(' · ')||'这一天打了卡');
    $('memory-jump').textContent=year?'查看 '+month+' 月记录':'翻开当天日记';
    for(let i=0;i<strip.children.length;i++)strip.children[i].classList.toggle('active',i===index);
    retry.hidden=true;
    ready=false;
    film.dataset.status='drawing';
    screen.removeAttribute('aria-label');
    delete screen.dataset.date;
    controls();
    pending={photo:{date,item,pose},rev:++ticket,key};
    if(!busy)paint();
  }
  function step(dir){
    if(!room.open)return;
    pause();
    show(index+dir);
  }
  function refresh(){
    const group=items[index]?.group;
    pause();
    items=collect(span,keys,app.state.records);
    if(!items.length){close();return;}
    const period=items[0].key.split('-');
    const year=span==='year';
    $('memory-title').textContent=period[0]+' 年'+(year?'':' '+Number(period[1])+' 月')+' · 小兔放映室';
    $('memory-source').textContent=year?'每月选用最后一次打卡的留影。':
      items.length>1?'按打卡日期排列，左右滑动翻看。':'这月的第一张留影。';
    strip.replaceChildren(...items.map(()=>document.createElement('i')));
    const found=items.findIndex(entry=>entry.group===group);
    show(found>=0?found:Math.min(index,items.length-1));
  }
  function offer(view,dates=[]){
    span=view;
    keys=view==='month'||view==='year'?dates:[];
    home.hidden=keys.length===0;
    if(!home.hidden)home.setAttribute('aria-label',view==='year'?'在放映室看这一年':'在放映室看这个月');
    if(room.open)refresh();
  }
  function clean(){
    ++ticket;
    pending=null;
    clearTimeout(timer);
    index=0;
    items=[];
    playing=ready=false;
    release();
    screen.width=screen.height=0;
    for(const name of ['date','look','tone','crown','park'])delete screen.dataset[name];
    screen.removeAttribute('aria-label');
    strip.replaceChildren();
    for(const id of ['memory-title','memory-source','memory-calendar','memory-counter','memory-outfit','memory-date','memory-summary'])$(id).textContent='';
  }
  function close(){
    if(room.open)room.close();
    clean();
  }
  function open(){
    if(room.open||!keys.length)return;
    clean();
    $('memory-title').textContent='小兔放映室';
    room.showModal();
    room.scrollTop=0;
    refresh();
  }
  function bind(options){
    app=options;
    home.onclick=open;
    $('memory-close').onclick=close;
    $('memory-prev').onclick=()=>step(-1);
    $('memory-next').onclick=()=>step(1);
    play.onclick=toggle;
    retry.onclick=()=>show(index);
    $('memory-jump').onclick=()=>{
      if(!room.open||!items[index])return;
      const key=items[index].key;
      const view=span==='year'?'month':'day';
      close();
      app.go(view,key);
      $('journal-title').focus({preventScroll:true});
    };
    rabbitDiary.swipe(film,step);
    room.addEventListener('close',()=>{if(!room.open)clean();});
    room.addEventListener('click',e=>{
      if(e.target!==room)return;
      const r=room.getBoundingClientRect();
      if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)close();
    });
    room.addEventListener('keydown',e=>{
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault();
        step(e.key==='ArrowLeft'?-1:1);
      }
    });
    fade.addEventListener('animationend',release);
    const interrupt=()=>{if(room.open){release();pause();}};
    reduced.addEventListener('change',interrupt);
    document.addEventListener('visibilitychange',interrupt);
    window.addEventListener('pagehide',interrupt);
  }
  return {bind,offer,collect};
})();
