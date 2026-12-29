/* 珊皇炼体阁 · 运动小记。日期仍是一条打卡、一张票，运动和分钟都是选填。 */
const rabbitDiary = (() => {
  'use strict';

  const kinds = {
    walk: ['散步','#fbc46b','M9 3c-4-2-6 6-4 8l5-1C11 8 12 5 9 3ZM5.5 14 6 16q.4 2 2.8 1.6 2.5-.4 2-3.9ZM16 7c-3 .9-3.1 5.5-2 8l5 1c2-3 1-9.8-3-9ZM13 18q-.6 3 1.8 3.3 2 .6 3.2-2.6Z'],
    run: ['跑步','#ff98a8','M3 16 5 6l5 2 1-3 4 6 5 2q2 .8 1 4.5H4q-1 0-1-1.5ZM3 15h17M10 10l2-1M12 12l2-1'],
    strength: ['力量','#e991be','M2 9h3v6H2ZM5 6h3v12H5ZM8 11h8v2H8ZM16 6h3v12h-3ZM19 9h3v6h-3Z'],
    yoga: ['瑜伽','#c2adeb','M12 19C6 15 8 8 12 4c4 4 6 11 0 15ZM12 19C6 19 3 15 2.5 9q3.4.4 6 3M12 19q8.5 0 9.5-10-3.4.4-6 3M6 20h12'],
    bike: ['骑行','#83d4ce','M8 16a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM23 16a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM4.5 16l4-7h7l-4 7h-7ZM7 6l4.5 10m8 0-6-11h3.4M5 6h4'],
    stretch: ['拉伸','#a6c6fa','M6 6h12q4 0 4 6t-4 6H6ZM6 6C.5 6 .5 18 6 18S11.5 6 6 6ZM6 10q-2 2 0 4M14 6v12'],
    swim: ['游泳','#9cd9f4','M2 13q2.5 2 5 0t5 0 5 0 5 0M2 18q2.5 2 5 0t5 0 5 0 5 0M9 12l3-3-4-3 1.5-2 5.8 4-3.4 5M20 7.6a1.8 1.8 0 1 1-3.6 0 1.8 1.8 0 0 1 3.6 0Z'],
    ball: ['球类','#bfd677','M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM6 5.5Q15 12 6 18.5M18 5.5Q9 12 18 18.5'],
    dance: ['舞蹈','#f89e97','M10 17a3.4 2.7 0 1 1-6.8 0 3.4 2.7 0 1 1 6.8 0ZM20 14a3.4 2.7 0 1 1-6.8 0 3.4 2.7 0 1 1 6.8 0ZM10 17V6l10-3v11M10 9l10-3'],
    other: ['其他','#ffcb94','M12 3l2.7 5.5 6.3.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.4l6.3-.9Z']
  };
  function glyph(id) {
    const [,fill,path] = kinds[id] || kinds.other;
    return '<svg viewBox="0 0 24 24" class="sport-glyph" aria-hidden="true"><path fill="'+fill+'" stroke="#794b51" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" d="'+path+'"/></svg>';
  }
  const tags = rec => Array.isArray(rec?.sports)
    ? [...new Set(rec.sports.filter(id => Object.hasOwn(kinds,id)))] : [];
  const minutes = rec => Number.isInteger(rec?.minutes) && rec.minutes > 0 && rec.minutes <= 1440
    ? rec.minutes : 0;
  function describe(rec,limit = 3) {
    const selected = tags(rec);
    const words = selected.slice(0,limit).map(id => kinds[id][0]).join('、');
    return [words + (selected.length > limit ? '等' : ''),minutes(rec) ? minutes(rec) + ' 分钟' : ''].filter(Boolean).join(' · ');
  }

  function parseMinutes(value) {
    const text=value.normalize('NFKC').trim();
    if (!text) return 0;
    const n=Number(text);
    return /^\d+$/.test(text)&&minutes({minutes:n})?n:null;
  }

  // 只从目标日期之前的打卡中找运动和时长。按日期查，补打的保存时间不参与排序。
  function earlier(state,days,date){
    const before=date;
    let version, keys;
    const cache=new Map();
    return (selected,time)=>{
      if(selected.length&&!time)return null;
      if(version!==state.records){
        version=state.records;
        keys=days().filter(day=>day<before).sort().reverse();
        cache.clear();
      }
      const key=(time?'time':'kind')+selected.join(',');
      if(cache.has(key))return cache.get(key);
      let match=null;
      for(const day of keys){
        const prev=state.records[day];
        const choices=tags(prev);
        const duration=time?minutes(prev):0;
        if(selected.length){
          if(!duration||selected.length!==choices.length||!selected.every(k=>choices.includes(k)))continue;
        } else if(!choices.length&&!duration)continue;
        match={date:day,sports:selected.length?[]:choices,minutes:duration};
        break;
      }
      cache.set(key,match);
      return match;
    };
  }

  // 只在已有时长的记录内加练。输入框始终是当日合计，未按保存前不写入记录。
  function addMinutes(root,amount,preview){
    const bar=document.createElement('div');
    bar.className='extra-minutes';
    bar.hidden=true;
    bar.setAttribute('role','group');
    bar.setAttribute('aria-label','在当前时长上增加分钟');
    bar.innerHTML='<span role="status" aria-live="polite"></span>'+
      [5,10,15].map(n=>'<button type="button" data-add="'+n+'" aria-label="再加 '+n+' 分钟">+'+n+'</button>').join('')+
      '<button type="button" data-back aria-label="撤回上一次加时"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10h10a5 5 0 1 1 0 10H9m0-5-5-5 5-5"/></svg></button>';
    root.querySelector('.duration').after(bar);
    const total=bar.querySelector('span');
    const choices=bar.querySelectorAll('[data-add]');
    const back=bar.querySelector('[data-back]');
    let enabled=false;
    const steps=[];
    function sync(){
      const n=parseMinutes(amount.value);
      if(steps.length && amount.value!==steps.at(-1).after)steps.length=0;
      bar.hidden=!enabled||!n;
      if(bar.hidden)return;
      const text=(steps.length?'合计 ':'已填 ')+n+' 分钟';
      if(total.textContent!==text)total.textContent=text;
      for(const b of choices)b.disabled=n+Number(b.dataset.add)>1440;
      back.disabled=!steps.length;
      bar.classList.toggle('changed',!!steps.length);
      const last=steps.at(-1);
      back.setAttribute('aria-label',last?'撤回上一次加时，回到 '+parseMinutes(last.before)+' 分钟':'撤回上一次加时');
    }
    bar.addEventListener('click',event=>{
      const b=event.target.closest('button');
      if(!b||bar.hidden||b.disabled)return;
      const n=parseMinutes(amount.value);
      if(!enabled||!n)return;
      if(b===back){
        const last=steps.at(-1);
        if(!last||last.after!==amount.value)return sync();
        amount.value=steps.pop().before;
      } else {
        const add=Number(b.dataset.add);
        if(![5,10,15].includes(add)||n+add>1440)return;
        const after=String(n+add);
        steps.push({before:amount.value,after});
        amount.value=after;
      }
      preview();
    });
    return {
      sync,
      reset(rec){enabled=!!minutes(rec);steps.length=0;},
      clear(){steps.length=0;}
    };
  }

  function editor(id) {
    const root = document.getElementById(id);
    root.className = 'exercise-editor';
    root.innerHTML = '<div class="sport-list" role="group" aria-label="运动类型，可多选">' +
      Object.entries(kinds).map(([id,[label]]) =>
        '<button type="button" data-sport="'+id+'" aria-pressed="false">'+glyph(id)+label+'</button>'
      ).join('') + '</div><div class="duration" role="group" aria-label="运动时长，单位为分钟">' +
      [15,30,45,60].map(n => '<button type="button" data-minutes="'+n+'" aria-pressed="false">'+n+'</button>').join('') +
      '<label><input type="text" autocomplete="off" inputmode="numeric" enterkeyhint="done" aria-label="运动分钟数" placeholder="自填"><span>分钟</span></label></div>' +
      '<p class="exercise-error" role="alert"></p>';
    const amount = root.querySelector('input');
    const error = root.querySelector('.exercise-error');
    const buttons = [...root.querySelectorAll('[data-sport]')];
    const lengthKeys = [...root.querySelectorAll('[data-minutes]')];
    const extra=['done-exercise','day-exercise'].includes(id)?addMinutes(root,amount,preview):null;
    const reuse=document.createElement('button');
    reuse.hidden=true;
    reuse.type='button';
    reuse.className='repeat-exercise';
    reuse.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="M3 10a9 9 0 1 1 2 8M3 4v6h6M12 7v5l3 2"/></svg><small></small><span></span><strong></strong>';
    root.append(reuse);
    let find, target, kindsOnly, shown, undo;
    const same=(a,b)=>a.amount===b.amount&&a.sports.join(',')===b.sports.join(',');
    const request=raw=>{
      const time=parseMinutes(raw.amount);
      if(!find||time===null)return null;
      return find(raw.sports,!kindsOnly&&time===0);
    };
    function offer(date,lookup,onlyKinds=false){
      if(date!==target)undo=null;
      target=date;
      find=lookup;
      kindsOnly=onlyKinds;
      refresh();
    }
    function refresh(){
      extra?.sync();
      const raw=snapshot();
      if(undo&&!same(raw,undo.after))undo=null;
      const entry=undo?.used||request(raw);
      shown=entry;
      reuse.hidden=!entry;
      if(!entry){
        reuse.removeAttribute('aria-label');
        reuse.querySelector('small').textContent=reuse.querySelector('span').textContent='';
        return;
      }
      const [year,month,day]=entry.date.split('-').map(Number);
      const date=(target.startsWith(year+'-')?'':year+'/')+month+'/'+day;
      reuse.querySelector('small').textContent=date;
      const facts=reuse.querySelector('span');
      const count=entry.sports.length;
      facts.textContent=count>2?kinds[entry.sports[0]][0]+'等'+count+'项':describe({sports:entry.sports});
      if(entry.minutes){
        const time=document.createElement('b');
        time.textContent=entry.minutes+' 分钟';
        if(count)facts.append(' · ');
        facts.append(time);
      }
      reuse.querySelector('strong').textContent=undo?'撤回':'沿用';
      reuse.classList.toggle('used',!!undo);
      reuse.setAttribute('aria-label',(undo?'撤回刚填入的':'沿用')+year+'年'+month+'月'+day+'日的'+describe(entry,10));
    }
    function repeat(){
      if(!shown||reuse.hidden)return;
      const before=snapshot();
      // 另一页改了历史时，只更新提示。本人点过的时长和文字都留在原位。
      if(undo){
        if(!same(before,undo.after))return refresh();
        const raw=undo.before;
        undo=null;
        select(raw.sports);
        amount.value=raw.amount;
      }else{
        const entry=request(before);
        if(JSON.stringify(entry)!==JSON.stringify(shown))return refresh();
        if(entry.sports.length)select(entry.sports);
        if(entry.minutes)amount.value=String(entry.minutes);
        undo={before,after:snapshot(),used:entry};
      }
      preview();
    }
    function select(list){
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(list.includes(b.dataset.sport))));
    }
    function preview() {
      refresh();
      error.textContent = '';
      amount.removeAttribute('aria-invalid');
      lengthKeys.forEach(b => b.setAttribute('aria-pressed',String(b.dataset.minutes === amount.value.trim())));
    }
    root.addEventListener('click', event => {
      const b = event.target.closest('button');
      if (!b) return;
      if (b===reuse) return repeat();
      const pressed = b.getAttribute('aria-pressed') === 'true';
      if (b.dataset.sport) {
        b.setAttribute('aria-pressed',String(!pressed));
        refresh();
      }
      if (b.dataset.minutes) {
        extra?.clear();
        amount.value = pressed ? '' : b.dataset.minutes;
        preview();
      }
    });
    amount.addEventListener('input',()=>{extra?.clear();preview();});
    amount.addEventListener('keydown',e => {
      if (!e.isComposing && e.key === 'Enter') { e.preventDefault(); amount.blur(); }
    });
    function reset(rec) {
      find=undo=target=null;
      extra?.reset(rec);
      select(tags(rec));
      amount.value = String(minutes(rec) || '');
      preview();
    }
    function snapshot(note) {
      const sports=buttons.filter(b => b.getAttribute('aria-pressed')==='true').map(b => b.dataset.sport);
      return {sports,amount:amount.value,note};
    }
    function resume(raw,record) {
      reset(record);
      select(raw.sports);
      amount.value=raw.amount;
      preview();
    }
    function read() {
      const {sports}=snapshot();
      const n=parseMinutes(amount.value);
      if (n===null) {
        error.textContent = '分钟数请填 1 到 1440 的整数，也可以留空';
        amount.setAttribute('aria-invalid','true');
        amount.focus();
        return null;
      }
      const fields = {};
      if (sports.length) fields.sports = sports;
      if (n) fields.minutes = n;
      return fields;
    }
    return { reset, read, snapshot, resume, offer, refresh, root, hasValue: () => !!(amount.value || root.querySelector('[data-sport][aria-pressed=true]')) };
  }

  function change(rec,fields,note) {
    const text=note.trim();
    const next={...rec,note:typeof rec.note==='string'&&rec.note.trim()===text?rec.note:text};
    delete next.minutes;
    delete next.sports;
    Object.assign(next,fields);
    // 只改时长时沿用以前的项目顺序，保留那天的第一个运动和对应的贴纸。
    if(fields.sports&&Array.isArray(rec.sports)&&rec.sports.length===fields.sports.length&&
       fields.sports.every(id=>rec.sports.includes(id)))next.sports=rec.sports;
    return next;
  }

  // 月记和年记沿用已有的日期顺序。只保留并列最长的段落，按最近的日期排在前面。
  function chains(keys,shift){
    const spans=[];
    let first=0, best=0;
    for(let i=0;i<keys.length;i++){
      if(i+1<keys.length&&shift(keys[i],1)===keys[i+1])continue;
      const size=i-first+1;
      if(size>best){spans.length=0;best=size;}
      if(size===best&&size>=2)spans.push({start:keys[first],end:keys[i]});
      first=i+1;
    }
    return {longest:best,spans:spans.reverse()};
  }

  // 只合计填写过的时长。多项运动同一天也只计一次，跨月时从当前这一页重新计算。
  function summary(keys,records,shift) {
    const {longest,spans}=chains(keys,shift);
    let total=0, timed=0;
    const frequencies = new Map();
    for (const key of keys) {
      const rec = records[key];
      const elapsed = minutes(rec);
      if (elapsed) { total += elapsed; timed++; }
      for (const id of tags(rec)) frequencies.set(id,(frequencies.get(id)||0)+1);
    }
    return { count:keys.length, longest, spans, total, timed,
      sports:[...frequencies].sort((a,b) => b[1]-a[1]) };
  }

  // 只有明显的横滑才翻页，滑动结束后不触发抬手处的按钮。
  function swipe(node,move) {
    let origin, until=0;
    node.addEventListener('touchstart',e => {
      origin = e.touches.length === 1 ? e.touches[0] : null;
    },{passive:true});
    node.addEventListener('touchcancel',() => { origin=null; },{passive:true});
    node.addEventListener('touchend',e => {
      const end = e.changedTouches[0], start=origin;
      origin=null;
      if (!start || !end || e.touches.length || start.identifier !== end.identifier) return;
      const dx=end.clientX-start.clientX, dy=end.clientY-start.clientY;
      if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy)*1.65) return;
      if (e.cancelable) e.preventDefault();
      until=performance.now()+260;
      move(dx > 0 ? -1 : 1);
    },{passive:false});
    node.addEventListener('click',e => {
      if (e.detail && performance.now()<until) { e.stopImmediatePropagation(); e.preventDefault(); }
    },true);
  }
  return { kinds, tags, minutes, parseMinutes, describe, glyph, earlier, editor, summary, change, swipe };
})();
