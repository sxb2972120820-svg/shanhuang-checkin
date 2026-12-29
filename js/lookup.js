/* 运动手帐内的本机查找。只在手帐打开时读记录，合上就清空关键词和结果。 */
function rabbitLookup(app) {
  'use strict';
  const $=id=>document.getElementById(id);
  const input=$('find-text'),year=$('find-year'),month=$('find-month'),sport=$('find-sport');
  const list=$('find-results'),body=$('journal-body'),dialog=$('journal');
  const setSize=18;
  const diary=rabbitDiary;
  const looks=new Map(app.collection.map(item=>[item.id,item.name]));
  // 对照小兔实际手持的道具。旧记录如果没有拍到穿搭，不推测当天拿了什么。
  const props={
    original:'小哑铃',mint:'小哑铃',tennis:'小哑铃 网球',sprint:'小哑铃',dance:'小哑铃 耳机',
    skate:'小哑铃 轮滑鞋',snow:'小哑铃 滑雪',berry:'草莓',daisy:'雏菊花束',ocean:'小帆船 小船',
    lilac:'星星魔法杖 星杖',peach:'蜜桃珍珠奶茶',cocoa:'书本 手帐 手账',cherry:'蜡烛蛋糕',
    denim:'拍立得 相机',rain:'小黄鸭',matcha:'抹茶杯',mail:'爱心信封',artist:'画笔',
    teddy:'小熊玩偶',rose:'玫瑰花束',violet:'蝴蝶',honey:'蜂蜜罐',lagoon:'珍珠贝壳',
    moon:'月亮 月牙',soda:'橙子汽水',rock:'话筒 麦克风',cloud:'云朵抱枕 枕头 睡衣',
    holly:'礼物盒 圣诞树',spell:'南瓜灯 魔法杖',lily:'铃兰花束'
  };
  const pad=n=>String(n).padStart(2,'0');
  const normalize=s=>s.normalize('NFKC').toLowerCase();
  const option=(select,text,value)=>select.add(new Option(text,value));
  for(let i=1;i<=12;i++)option(month,i+' 月',pad(i));
  for(const [id,[name]] of Object.entries(diary.kinds))option(sport,name,id);
  option(sport,'未选运动','untagged');
  const bookmarks=$('find-bookmarks');
  let from=null,range=null,starred=false;
  let source,asOf,rows=[],hits=[],terms=[],offset=0,limit=setSize,early=false,composing=false;
  let selected=false,lastScroll=0,lastKey='',revision=0;
  const isHere=()=>dialog.open&&dialog.dataset.span==='find';

  const datesBox=$('find-dates'),start=$('find-since'),end=$('find-until'),issue=$('find-date-issue');
  let periods=new Map(),period=null,trail=null;

  // 日期均按手机上的本地日历移动。范围含两端，往年只认完全相同的月日。
  function calendar(today,dates,years) {
    const previous=year.value;
    if(/^\d{4}$/.test(previous))years.add(previous);
    year.replaceChildren(year.options[0]);
    const group=label=>{
      const node=document.createElement('optgroup');
      node.label=label;year.append(node);return node;
    };
    const recent=group('常用时间');
    const fixed=group('按年份');
    const short=key=>Number(key.slice(5,7))+'.'+key.slice(-2);
    const ago=n=>app.shiftDateKey(today,-n);
    const day=(app.parseDateKey(today).getDay()+6)%7;
    const first=today.slice(0,8)+'01',last=app.shiftDateKey(first,-1);
    periods=new Map();
    const add=(key,title,from,to=today)=>{
      if(!app.isDay(from)||!app.isDay(to))return;
      periods.set(key,{start:from,end:to});
      const caption=short(from)+(from===to?'':'–'+short(to));
      recent.append(new Option(title+' · '+caption,key));
    };
    for(const n of [7,30,90])add('days'+n,'近 '+n+' 天',ago(n-1));
    add('week','本周',ago(day));
    add('lastWeek','上周',ago(day+7),ago(day+1));
    add('month','本月',first);
    add('lastMonth','上月',last.slice(0,8)+'01',last);
    if(previous==='echo'||dates.some(k=>k<today&&k.slice(5)===today.slice(5))){
      periods.set('echo',{echo:today.slice(5)});
      recent.append(new Option('往年今天 · '+short(today),'echo'));
    }
    if(previous==='steps'||dates.length){
      periods.set('steps',{steps:true});
      recent.append(new Option('小兔足迹','steps'));
    }
    periods.set('custom',{custom:true});
    recent.append(new Option('自选日期','custom'));
    for(const value of [...years].sort().reverse())fixed.append(new Option(value+' 年',value));
    year.value=previous;
    start.max=end.max=today;
  }
  function pickedDates(){
    const picked=periods.get(year.value);
    if(!picked?.custom)return picked;
    if(!start.value&&!end.value){
      const initial=periods.get('days30')||periods.get('month');
      start.value=initial?.start||asOf;end.value=asOf;
    }
    const invalid=el=>!app.isDay(el.value)||el.value>asOf||el.value<'1000-01-01';
    let error='';
    if(invalid(start)||invalid(end))error='请选择截至今天的两个日期。';
    else if(start.value>end.value)error='开始日期需要早于或等于结束日期。';
    return {start:start.value,end:end.value,custom:true,error};
  }
  function showDates(){
    const custom=!!period?.custom;
    month.parentElement.hidden=!!period;
    year.parentElement.toggleAttribute('data-wide',!!period);
    datesBox.hidden=!custom;
    issue.hidden=!period?.error;
    issue.textContent=period?.error||'';
    for(const el of [start,end]){
      if(period?.error)el.setAttribute('aria-invalid','true');
      else el.removeAttribute('aria-invalid');
    }
  }
  function inPeriod(key){
    if(!period)return true;
    if(period.steps)return trail.marks.has(key);
    if(period.echo)return key<asOf&&key.slice(5)===period.echo;
    return !period.error&&key>=period.start&&key<=period.end;
  }

  function index(){
    const today=app.getTodayKey();
    if(source===app.state.records&&today===asOf)return false;
    asOf=today;
    source=app.state.records;
    const dates=app.checkinDays().sort().reverse();
    const years=new Set(dates.map(key=>key.slice(0,4)));
    const current=Number(today.slice(0,4));
    for(let i=0;i<10&&current-i>=1000;i++)years.add(String(current-i));
    calendar(today,dates,years);
    const style=new Map();
    rows=dates.map(key=>{
      const rec=source[key],tags=diary.tags(rec),minutes=diary.minutes(rec);
      const note=typeof rec.note==='string'?rec.note.trim():'';
      const fn=rec.look;
      let look='',extras='',crown='',companion='',who='';
      const guest=rabbitFriends.captured(rec);
      if(looks.has(fn)) {
        const ref=fn+(rec.tone===1?'-alt':'');
        if(!style.has(ref))style.set(ref,rabbitPalette.title(fn,rec.tone)||looks.get(fn));
        look=style.get(ref);
        extras=looks.get(fn)+' '+(props[fn]||'');
        if(guest){
          companion=rabbitFauna.names[guest];
          const nick={bird:'小鸟',cat:'小猫',fox:'狐狸',capy:'卡皮巴拉',shiba:'小狗',squirrel:'松鼠',none:'独自 只要小兔'};
          who=companion+' '+(guest==='none'?'':'公园伙伴 ')+(nick[guest]||'');
          extras+=' '+who;
        }
        const gem=rabbitCrowns.find(rec.crown===undefined?'gold':rec.crown);
        if(gem&&!rec.backfilled){
          crown=gem.name;
          extras+=' '+crown+' 皇冠 头饰';
        }
      }
      const month=key.slice(5,7),day=key.slice(-2),y=key.slice(0,4);
      const week='日一二三四五六'[app.parseDateKey(key).getDay()];
      const cn=(+month)+'月'+(+day)+'日';
      const when=[key,y+'年'+cn,month+'月'+day+'日','星期'+week,'周'+week,week==='日'?'周天 星期天':''].join(' ');
      const meta=[tags.map(id=>diary.kinds[id][0]).join(' '),minutes?minutes+'分钟':'',rec.backfilled?'补打':''].join(' ');
      return {key,y,month,tags,minutes,note,look,crown,companion,who,other:normalize(look+' '+extras),
        search:normalize([when,meta,note,look,extras].join(' '))};
    });
    return true;
  }

  function inRange(row){
    if(!range)return true;
    if(range.start)return row.key>=range.start&&row.key<=range.end;
    return row.minutes>=range.from&&row.minutes<=range.to;
  }
  // 先按日期算累计天数，书签、备注和统计范围只缩小结果，不改写「第几天」。
  // rows 按新到旧排列。同日多项运动在各自的足迹里只各算一天。
  function milestones(kind,items){
    const marks=new Map(),total=items.length;
    const add=n=>{if(n>0&&n<=total)marks.set(items[total-n].key,n);};
    for(const n of [1,7,14,30,50,total])add(n);
    for(const step of [100,365])for(let n=step;n<=total;n+=step)add(n);
    const label=kind==='untagged'?'未选运动':diary.kinds[kind]?.[0]||'打卡';
    return {marks,total,label};
  }
  function badge(words,rank){
    const badge=document.createElement('span');
    badge.className='trail-badge';
    const latest=rank===trail.total&&rank>1;
    badge.innerHTML='<svg viewBox="0 0 22 22" aria-hidden="true" fill="currentColor">'+
      '<path d="M6 13c1-2 2.5-4 5-4s4 2 5 4c3 3 1 7-3 5a5 5 0 0 0-4 0c-4 2-6-2-3-5Z"/>'+
      '<ellipse cx="3.5" cy="9" rx="2.1" ry="2.8" transform="rotate(-24 3.5 9)"/>'+
      '<ellipse cx="8" cy="4.5" rx="2.2" ry="3"/><ellipse cx="14" cy="4.5" rx="2.2" ry="3"/>'+
      '<ellipse cx="18.5" cy="9" rx="2.1" ry="2.8" transform="rotate(24 18.5 9)"/></svg>';
    badge.append('第 '+rank+' 天');
    if(latest)badge.append(' · 最近一次');
    words.prepend(badge);
    return badge.textContent;
  }
  function match(){
    terms=normalize(input.value).trim().split(/\s+/u).filter(Boolean).map(s=>{
      const day=/^(?:(\d{4})年)?(\d{1,2})月(?:(\d{1,2})日?)?$/.exec(s);
      if(day)return (day[1]||'')+'-'+pad(day[2])+'-'+(day[3]?pad(day[3]):'');
      const t=/^(?:(\d{4})[./-])?(\d{1,2})[./-](\d{1,2})$/.exec(s);
      if(t)return (t[1]?t[1]+'-':'-')+pad(t[2])+'-'+pad(t[3]);
      const m=/^(\d{4})[./-](\d{1,2})$/.exec(s);
      return m?m[1]+'-'+pad(m[2]):s;
    });
    period=pickedDates();
    const y=period?'':year.value,m=period?'':month.value,kind=sport.value;
    const chosen=app.bookmarks();
    const sameSport=row=>!kind||(kind==='untagged'?!row.tags.length:row.tags.includes(kind));
    const pool=period?.steps&&kind?rows.filter(sameSport):rows;
    trail=period?.steps?milestones(kind,pool):null;
    hits=pool.filter(row=>(!starred||chosen.has(row.key))&&(!y||y===row.y)&&(!m||m===row.month)&&
      (trail||sameSport(row))&&inPeriod(row.key)&&inRange(row)&&terms.every(t=>row.search.includes(t)));
    if(early)hits.reverse();
  }

  function marked(node,words){
    const lower=words.toLowerCase();
    const i=terms.find(term=>lower.includes(term));
    if(!i){node.textContent=words;return;}
    const offset=lower.indexOf(i);
    let before=words.slice(0,offset);
    const chars=Array.from(before);
    if(chars.length>8)before='…'+chars.slice(-5).join('');
    const mark=document.createElement('mark');
    mark.textContent=words.slice(offset,offset+i.length);
    node.replaceChildren(before,mark,words.slice(offset+i.length));
  }

  function visit(key){
    if(!isHere()||!app.state.records[key]||!hits.some(r=>r.key===key)){render(false);return;}
    selected=true;
    lastKey=key;
    lastScroll=body.scrollTop;
    app.go('day',key);
  }

  function row(entry){
    const {key,note,look,crown,companion,who,other}=entry;
    const button=app.entry(key,()=>visit(key));
    const words=button.querySelector('.entry-words');
    const first=words.firstElementChild;
    let front=entry.tags;
    const picked=sport.value||entry.tags.find(id=>terms.some(t=>diary.kinds[id][0].includes(t)));
    if(picked&&entry.tags.includes(picked)&&entry.tags[0]!==picked){
      front=[picked,...entry.tags.filter(id=>id!==picked)];
      button.querySelector('.entry-icon').innerHTML=diary.glyph(picked);
    }
    const details=diary.describe({sports:front,minutes:entry.minutes},2);
    const showLook=!!look&&terms.some(t=>other.includes(t)&&!normalize(note+' '+details).includes(t));
    if(look&&(showLook||!entry.tags.length)){
      const rec=source[key];
      const icon=button.querySelector('.entry-icon');
      const pos=app.portraitPosition(rec.look,rec.tone);
      if(pos||rec.look==='original'){
        icon.replaceChildren();
        icon.className='entry-look';
        icon.dataset.tone=rec.tone===1?'1':'0';
        if(pos)icon.style.backgroundPosition=pos;
        else icon.classList.add('original');
        icon.setAttribute('aria-hidden','true');
      }
    }
    if(front.length&&entry.minutes) {
      first.className='entry-facts';
      const activity=document.createElement('span'),time=document.createElement('span');
      marked(activity,diary.describe({sports:front},2));
      marked(time,entry.minutes+' 分钟');
      first.replaceChildren(activity,time);
    } else marked(first,details||note||look||'运动打卡');
    const byCrown=showLook&&crown&&terms.some(t=>(crown+' 皇冠 头饰').includes(t));
    const byFriend=showLook&&who&&terms.some(t=>who.includes(t));
    const second=byFriend?companion+' · '+look:byCrown?crown+' · '+look:showLook?look:details&&note?note:details||note?look:'';
    if(second&&second!==first.textContent){
      const caption=words.querySelector('small')||document.createElement('small');
      marked(caption,second);
      words.append(caption);
    }
    const rank=trail?.marks.get(key);
    if(rank)button.dataset.step=String(rank);
    const stamp=rank?trail.label+' · '+badge(words,rank):'';
    button.setAttribute('aria-label',[key,stamp,app.bookmarks().has(key)?'已加书签':'',diary.describe(source[key],10),note,look,crown,companion].filter(Boolean).join('，'));
    return button;
  }
  function append(start) {
    const page=document.createDocumentFragment();
    let group=start>offset?hits[start-1]?.key.slice(0,7):'';
    for(const hit of hits.slice(start,limit)){
      const prefix=hit.key.slice(0,7);
      if(prefix!==group) {
        group=prefix;
        const title=document.createElement('h3');
        title.textContent=hit.y+' 年 '+Number(hit.month)+' 月';
        page.append(title);
      }
      page.append(row(hit));
    }
    list.append(page);
    const before=$('find-before');
    before.hidden=offset===0;
    if(offset)before.textContent='往前看 '+Math.min(setSize,offset)+' 天';
    const more=$('find-more');
    more.hidden=limit>=hits.length;
    if(!more.hidden)more.textContent='再看 '+Math.min(setSize,hits.length-limit)+' 天';
  }

  function empty() {
    const box=document.createElement('div');
    box.className='find-empty';
    box.innerHTML='<svg viewBox="0 0 100 82" aria-hidden="true"><ellipse cx="51" cy="72" rx="40" ry="6" fill="var(--line)"/>'+
      '<g stroke="#99595a" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2">'+
      '<path fill="#fffcf6" d="M24 46C8 37 3 11 13 8 22 5 29 28 31 31Q38 26 45 27C46 10 49 2 56 4 69 7 59 30 57 33Q74 40 70 55 66 72 37 70 13 69 13 55 13 48 24 46Z"/>'+
      '<path stroke="#f4b5b5" stroke-width="5" d="M15 16q1 5 6 13M54 13l-2 13"/>'+
      '<path d="M26 49q3-5 6-1M48 46q2-5 6-2m-17 8q2 2 3-1 2 3 4-1" fill="none"/>'+
      '<path d="m73 56 14 13" stroke-width="11"/><path d="m73 56 14 13" stroke="#ffacb5" stroke-width="7"/>'+
      '<circle cx="67" cy="43" r="17" fill="#e1f5f9" fill-opacity=".82"/><path stroke="white" stroke-width="4" fill="none" d="M58 43q0-6 7-9"/>'+
      '<ellipse fill="#fffdfa" cx="74" cy="64" rx="8" ry="7"/></g><path d="M82 14v10m-5-5h10M7 54v7m-3-3h6" stroke="#e9ae64" stroke-width="3" stroke-linecap="round"/></svg>';
    const heading=document.createElement('p'),hint=document.createElement('small');
    heading.textContent=rows.length?'没找到匹配的记录':'还没有打卡记录';
    hint.textContent=rows.length?'换个关键词，或试试重置筛选。':'打卡后就能在这里找到那一天。';
    if(period?.echo&&rows.length&&!starred&&!terms.length&&!sport.value&&!range){
      heading.textContent='往年的今天没有打卡';
      hint.textContent='换个时间看看其他日记吧。';
    }
    if(starred&&!app.bookmarks().size&&rows.length){
      heading.textContent='还没有书签';
      hint.textContent='点日记照片左上角的小书签，就能把这一天留在这里。';
    }
    box.append(heading,hint);
    if(!rows.length){
      const now=document.createElement('button');
      now.type='button';now.className='find-again';now.textContent='回到今天';
      now.onclick=()=>{dialog.close();app.toDate(app.getTodayKey());app.toToday();};
      box.append(now);
    }
    list.append(box);
  }
  function render(reset=true,returning=false) {
    if(!isHere())return;
    const ticket=++revision;
    const y=reset?0:returning?lastScroll:body.scrollTop;
    if(reset){offset=0;limit=setSize;lastKey='';}
    index();
    match();
    showDates();
    const filtered=!!(starred||year.value||month.value||sport.value||terms.length||range);
    rabbitMemory.offer('find',filtered?hits.map(entry=>entry.key):[],{visit,starred,trail});
    const sum=hits.reduce((s,r)=>s+r.minutes,0);
    $('find-summary').textContent=trail?
      trail.label+' '+trail.total+' 天 · '+hits.length+' 张留影':
      hits.length+' 天'+(sum?' · 已记 '+sum.toLocaleString('zh-CN')+' 分钟':'');
    updatePath();
    $('find-note').hidden=!(sport.value&&hits.some(hit=>hit.minutes&&hit.tags.length>1));
    $('find-reset').hidden=!(input.value||year.value||month.value||sport.value||early||range||starred);
    bookmarks.hidden=!starred&&!rows.some(r=>app.bookmarks().has(r.key));
    bookmarks.setAttribute('aria-pressed',String(starred));
    input.placeholder=bookmarks.hidden?'搜备注、运动、日期或穿搭':'备注、运动或日期';
    const jump=$('find-jump');
    const prefix=year.value+'-'+month.value;
    jump.hidden=!!period||!year.value||!month.value||prefix>asOf.slice(0,7);
    if(!jump.hidden)jump.textContent='去 '+year.value+' 年 '+Number(month.value)+' 月的日历  ›';
    $('find-clear').hidden=!input.value;
    for(const field of [year,month,sport])field.toggleAttribute('data-on',!!field.value);
    const order=$('find-order');
    order.hidden=hits.length<2;
    order.toggleAttribute('data-early',early);
    order.setAttribute('aria-label',early?'最早在前，切换为最新在前':'最新在前，切换为最早在前');
    order.lastElementChild.textContent=early?'最早':'最新';
    list.replaceChildren();
    if(returning&&lastKey) {
      const pos=hits.findIndex(hit=>hit.key===lastKey);
      // 从很远的留影跳回日记时，先展开附近的日期，省下上千个不可见的按钮。
      if(pos>=limit||(pos>=0&&pos<offset)){
        const start=Math.floor(pos/setSize)*setSize;
        offset=pos>=setSize*6?start-setSize:0;
        limit=start+setSize;
      }
    }
    if(offset&&offset>=hits.length){
      offset=Math.max(0,(Math.ceil(hits.length/setSize)-2)*setSize);
      limit=offset+setSize*2;
    }
    append(offset);
    list.hidden=!!period?.error;
    if(!hits.length&&!period?.error)empty();
    body.scrollTop=y;
    if(returning)requestAnimationFrame(()=>{
      if(!isHere()||ticket!==revision)return;
      body.scrollTop=y;
      const row=list.querySelector('[data-day="'+lastKey+'"]');
      if(row){
        row.focus({preventScroll:true});
        const a=row.getBoundingClientRect(),b=body.getBoundingClientRect();
        if(a.top<b.top||a.bottom>b.bottom)row.scrollIntoView({block:'nearest',behavior:'instant'});
      }
    });
  }

  function reset() {
    period=range=trail=null;
    start.value=end.value='';
    input.value=year.value=month.value=sport.value='';
    starred=early=composing=false;
    lastKey='';
    lastScroll=0;
    offset=0;
    limit=setSize;
  }
  function clear(){
    ++revision;
    from=null;
    reset();
    updatePath();
    $('find-note').hidden=true;
    selected=false;
    bookmarks.hidden=true;
    bookmarks.setAttribute('aria-pressed','false');
    rows=[];hits=[];terms=[];
    source=asOf=null;
    list.replaceChildren();
    year.replaceChildren(year.options[0]);
    start.max=end.max='';periods.clear();showDates();list.hidden=false;
    $('find-summary').textContent='';
    $('find-jump').textContent='';
    $('back-results').textContent='';
  }
  function move(key,direction){
    const i=hits.findIndex(hit=>hit.key===key);
    if(i>=0)return hits[i+direction]?.key;
  }
  function route(scope,key,resetScroll){
    const find=scope==='find',back=$('back-results');
    const returning=selected&&find;
    if(scope!=='day')selected=false;
    if(!find&&!selected&&from){
      from=null;
      updatePath();
    }
    $('find-page').hidden=!find;
    $('journal-time').hidden=selected;
    back.hidden=!selected;
    for(const side of ['prev','next'])$('journal-'+side).setAttribute('aria-label',
      (side==='prev'?'上一':'下一')+(selected?'条结果':'篇'));
    if(find) {
      render(resetScroll&&!returning&&!lastKey,returning||!!lastKey);
      return true;
    }
    list.replaceChildren();
    if(selected) {
      if(index()||starred)match();
      const i=hits.findIndex(hit=>hit.key===key);
      back.textContent='返回查找'+(i>=0?' · '+(i+1)+' / '+hits.length:'');
      lastKey=key;
    }
    return false;
  }

  function updatePath(){
    const bar=$('find-path'),origin=$('find-source'),remove=$('find-range');
    bar.hidden=!from&&!range;
    origin.hidden=!from;
    remove.hidden=!range;
    origin.textContent=from?'‹  '+(from.scope==='year'?from.key.slice(0,4)+' 年 · 年记':Number(from.key.slice(5,7))+' 月 · 月记'):'';
    origin.setAttribute('aria-label',from?'回到'+(from.scope==='year'?'年记':'月记')+'的统计':'返回统计');
    remove.textContent=range?range.label+'  ×':'';
    remove.setAttribute('aria-label',range?'取消筛选，'+range.label:'取消筛选');
  }
  function preset(y,m,s){
    index();
    if(y&&![...year.options].some(o=>o.value===y))option(year,y+' 年',y);
    year.value=y;
    month.value=m;
    sport.value=s;
  }
  // 暂时借用查找页。回到统计时，恢复之前输入的条件。
  function browse(origin,kind,filter){
    const previous={q:input.value,y:year.value,m:month.value,s:sport.value,since:start.value,until:end.value,starred,early,range,lastKey,lastScroll,offset,limit};
    reset();
    from={...origin,previous};
    range=filter;
    preset(origin.key.slice(0,4),origin.scope==='month'?origin.key.slice(5,7):'',kind);
    app.go('find',origin.key);
    $('find-source').focus({preventScroll:true});
  }
  $('find-source').onclick=()=>{
    if(!from||!isHere())return;
    const origin=from,prior=from.previous;
    from=null;
    reset();
    input.value=prior.q;
    start.value=prior.since;end.value=prior.until;
    preset(prior.y,prior.m,prior.s);
    ({starred,early,range,lastKey,lastScroll,offset,limit}=prior);
    updatePath();
    app.go(origin.scope,origin.key,origin);
  };
  $('find-range').onclick=()=>{
    range=null;
    render();
    ($('find-source').hidden?sport:$('find-source')).focus({preventScroll:true});
  };

  $('back-results').onclick=()=>app.go('find',lastKey||app.getTodayKey());
  $('find-reset').onclick=()=>{reset();render();};
  bookmarks.onclick=()=>{
    if(!isHere())return;
    starred=!starred;
    render();
    if(bookmarks.hidden)input.focus({preventScroll:true});
  };
  $('find-order').onclick=()=>{early=!early;render();};
  $('find-before').onclick=()=>{
    if(!isHere()||!offset)return;
    offset=Math.max(0,offset-setSize);
    list.replaceChildren();
    append(offset);
    const top=list.querySelector('button');
    top?.focus({preventScroll:true});
    top?.scrollIntoView({block:'nearest',behavior:'instant'});
  };
  $('find-more').onclick=event=>{
    const from=limit;
    limit+=setSize;
    append(from);
    if(!event.detail)list.querySelectorAll('button')[from-offset]?.focus();
  };
  $('find-jump').onclick=()=>{
    const first=year.value+'-'+month.value+'-01';
    if(!app.isDay(first)||first>app.getTodayKey())return;
    dialog.close();
    app.toDate(first);
    document.querySelector('.calendar-card')?.scrollIntoView({block:'nearest',behavior:'instant'});
    $('cal-grid').querySelector('[data-date="'+first+'"]')?.focus({preventScroll:true});
  };
  $('find-clear').onclick=()=>{input.value='';render();input.focus();};
  input.addEventListener('compositionstart',()=>{composing=true;});
  input.addEventListener('compositionend',()=>{composing=false;render();});
  input.addEventListener('input',e=>{if(!composing&&!e.isComposing)render();});
  input.addEventListener('keydown',e=>{
    if(e.isComposing||composing||e.keyCode===229)return;
    if(e.key==='Enter'){e.preventDefault();input.blur();}
    if(e.key==='Escape'&&input.value){e.preventDefault();input.value='';render();}
  });
  for(const field of [start,end])field.onchange=()=>{
    if(isHere()&&year.value==='custom')render();
  };
  for(const field of [year,month,sport])field.onchange=()=>{
    if(field===year&&periods.has(year.value))month.value='';
    // 在选定的连续日期内仍可按项目筛选，手动改年月后解除日期限制。
    if(field!==sport&&range?.start)range=null;
    render();
  };
  return {route,move,clear,browse,selected:()=>selected};
}
