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
    function preview() {
      error.textContent = '';
      amount.removeAttribute('aria-invalid');
      lengthKeys.forEach(b => b.setAttribute('aria-pressed',String(b.dataset.minutes === amount.value.trim())));
    }
    root.addEventListener('click', event => {
      const b = event.target.closest('button');
      if (!b) return;
      const pressed = b.getAttribute('aria-pressed') === 'true';
      if (b.dataset.sport) b.setAttribute('aria-pressed',String(!pressed));
      if (b.dataset.minutes) {
        amount.value = pressed ? '' : b.dataset.minutes;
        preview();
      }
    });
    amount.addEventListener('input',preview);
    amount.addEventListener('keydown',e => {
      if (!e.isComposing && e.key === 'Enter') { e.preventDefault(); amount.blur(); }
    });
    function reset(rec) {
      const list = tags(rec);
      buttons.forEach(b => b.setAttribute('aria-pressed',String(list.includes(b.dataset.sport))));
      amount.value = String(minutes(rec) || '');
      preview();
    }
    function snapshot(note) {
      const sports=buttons.filter(b => b.getAttribute('aria-pressed')==='true').map(b => b.dataset.sport);
      return {sports,amount:amount.value,note};
    }
    function resume(raw) {
      reset(raw);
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
    return { reset, read, snapshot, resume, root, hasValue: () => !!(amount.value || root.querySelector('[data-sport][aria-pressed=true]')) };
  }

  function change(rec,fields,note) {
    const next = { ...rec, note: note.trim() };
    delete next.minutes;
    delete next.sports;
    return Object.assign(next,fields);
  }

  // 只合计填写过的时长。多项运动同一天也只计一次，跨月时从当前这一页重新计算。
  function summary(keys,records,shift) {
    let previous, run=0, longest=0, total=0, timed=0;
    const frequencies = new Map();
    for (const key of keys) {
      const rec = records[key];
      run = previous && shift(previous,1) === key ? run+1 : 1;
      longest = Math.max(run,longest);
      previous = key;
      const elapsed = minutes(rec);
      if (elapsed) { total += elapsed; timed++; }
      for (const id of tags(rec)) frequencies.set(id,(frequencies.get(id)||0)+1);
    }
    return { count:keys.length, longest, total, timed,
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
  return { kinds, tags, minutes, parseMinutes, describe, glyph, editor, summary, change, swipe };
})();
