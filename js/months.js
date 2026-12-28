/* 日历里的十二个月。只在打开时汇总日期，沿用花园画笔，不写入新的资料。 */
const rabbitMonths=(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const dialog=$('month-picker'),trigger=$('cal-month-title');
  const list=$('month-pages'),years=$('month-years');
  const tiles=[];
  let app,year,latest,counts,context;
  // 月记与花园借用同一本月份册，合上时仍回到手帐。
  function choose(y,m){
    if(!dialog.open)return;
    const target=context;
    context=null;
    dialog.close();
    if(target)target.choose(y,m);
    else app.jump(y,m);
  }
  function browse(key,choose){
    if(dialog.open)return;
    context=key&&choose?{key:key.slice(0,7),choose}:null;
    year=context?Number(key.slice(0,4)):app.state.calYear;
    flowers();
    updateSummary();
    dialog.showModal();
    dialog.scrollTop=0;
  }
  function flowers(){
    if(tiles.length)return;
    for(let i=0;i<12;i++){
      const button=document.createElement('button');
      button.type='button';
      button.dataset.month=String(i+1);
      const picture=document.createElement('canvas');
      picture.width=picture.height=150;
      picture.setAttribute('aria-hidden','true');
      try{rabbitFlowers.stamp(picture,i+1);}catch{picture.hidden=true;}
      const name=document.createElement('strong');
      name.textContent=(i+1)+' 月';
      const days=document.createElement('small');
      button.append(picture,name,days);
      tiles.push({button,days});
      list.append(button);
      button.onclick=()=>{
        if(!dialog.open||button.disabled)return;
        const now=app.getTodayKey();
        const chosen=year+'-'+String(i+1).padStart(2,'0');
        if(chosen>now.slice(0,7))return refresh();
        choose(year,i);
      };
    }
  }
  function draw(){
    const now=app.getTodayKey(),thisYear=Number(now.slice(0,4));
    const current=Number(now.slice(5,7))-1;
    const options=new Set(counts.keys());
    for(let n=0;n<12&&thisYear-n>=1000;n++)options.add(thisYear-n);
    for(let n=-2;n<=2;n++){
      const y=year+n;
      if(y>=1000&&y<=thisYear)options.add(y);
    }
    years.replaceChildren(...[...options].sort((a,b)=>b-a).map(y=>new Option(y+' 年',String(y))));
    years.value=String(year);
    $('month-before').disabled=year<=1000;
    $('month-after').disabled=year>=thisYear;
    const visits=counts.get(year);
    let total=0;
    for(const [i,{button,days}]of tiles.entries()){
      const count=visits?.[i]||0;
      total+=count;
      const future=year===thisYear&&i>current;
      const active=context
        ? context.key===year+'-'+String(i+1).padStart(2,'0')
        : year===app.state.calYear&&i===app.state.calMonth;
      const today=year===thisYear&&i===current;
      days.textContent=future?'—':count+' 天';
      button.disabled=future;
      button.classList.toggle('bloom',count>0);
      button.setAttribute('aria-pressed',String(active&&!future));
      if(today)button.setAttribute('aria-current','date');else button.removeAttribute('aria-current');
      button.setAttribute('aria-label',year+' 年 '+(i+1)+' 月，'+rabbitFlowers.names[i]+
        (today?'，本月':'')+(future?'，还没到':'，打卡 '+count+' 天'));
    }
    $('month-total').textContent=year+' 年 · 打卡 '+total+' 天';
  }
  function updateSummary(){
    const now=app.getTodayKey();
    latest=Number(now.slice(0,4));
    year=Math.min(latest,Math.max(1000,year));
    counts=new Map();
    for(const key of app.checkinDays()){
      const y=Number(key.slice(0,4));
      if(y<1000||y>latest)continue;
      if(!counts.has(y))counts.set(y,new Uint8Array(12));
      counts.get(y)[Number(key.slice(5,7))-1]++;
    }
    draw();
  }
  function turn(direction){
    if(!dialog.open)return;
    const next=year+direction;
    if(next<1000||next>latest)return;
    year=next;
    draw();
  }
  function refresh(){if(dialog.open)updateSummary();}
  function bind(options){
    app=options;
    trigger.onclick=()=>browse();
    $('month-before').onclick=()=>turn(-1);
    $('month-after').onclick=()=>turn(1);
    $('month-exit').onclick=()=>dialog.close();
    $('month-home').onclick=()=>choose();
    years.onchange=()=>{
      const selected=Number(years.value);
      if(!dialog.open||!Number.isInteger(selected)||selected<1000||selected>latest)return;
      year=selected;
      draw();
    };
    rabbitDiary.swipe(list,turn);
    dialog.addEventListener('close',()=>{
      if(dialog.open)return;
      context=null;
      counts=null;
      for(const {button,days}of tiles){
        button.classList.remove('bloom');
        button.removeAttribute('aria-label');
        button.removeAttribute('aria-current');
        button.removeAttribute('aria-pressed');
        days.textContent='';
      }
      years.replaceChildren();
      $('month-total').textContent='';
    });
    dialog.addEventListener('click',e=>{
      if(e.target!==dialog)return;
      const r=dialog.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
    });
    list.addEventListener('keydown',e=>{
      const i=Number(e.target.dataset.month)-1;
      if(!Number.isInteger(i)||!dialog.open)return;
      const columns=getComputedStyle(list).gridTemplateColumns.split(' ').length;
      const move={ArrowLeft:-1,ArrowRight:1,ArrowUp:-columns,ArrowDown:columns}[e.key];
      if(e.key==='PageDown'||e.key==='PageUp'){
        e.preventDefault();turn(e.key==='PageDown'?1:-1);
        const last=tiles.filter(t=>!t.button.disabled).at(-1);
        (tiles[i].button.disabled?last:tiles[i])?.button.focus();
      }else if(move){
        e.preventDefault();
        tiles[i+move]?.button.focus();
      }
    });
  }
  return {bind,refresh,browse};
})();
