/* ==========================================================================
   《珊皇炼体阁》· 每日打卡、日历与小兔衣橱
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEY = 'shanhuang_cute_v1';
  const LEGACY_KEY = 'shanhuang_liantige_v1';
  const NAME_KEY = 'shanhuang_bunny_name_v1';
  const { styles, svg } = outfits;
  const companion = typeof bunnyLife === 'undefined' ? null : bunnyLife;
  const original = { id: 'original', name: '原装小兔' };
  const collection = [original, ...styles];

  const IDLE_SPEECHES = [
    '珊皇，今天一起动一动？',
    '我热好身啦，等你呢！',
    '想练什么？今天听你的。',
    '珊皇，慢慢来，我陪你。'
  ];

  const DONE_SPEECHES = [
    '今天这颗心，给珊皇盖上啦！',
    '练完啦，过来击个掌！',
    '歇一会儿，喝口水吧。',
    '今天辛苦啦，抱一下！',
    '我的哑铃也可以下班啦。'
  ];
  const PET_SPEECHES = {
    pet: ['嗯……再摸一会儿。', '手心暖暖的，喜欢。', '低一点头，给你摸摸。'],
    ear: ['耳朵痒！它自己动的。', '听见啦，珊皇。', '嘘，我在听花开的声音。'],
    hello: ['击掌！说好一起练的。', '珊皇，看这里，耶！', '我也和你挥挥手。'],
    belly: ['呀，这里怕痒！', '刚刚藏了一颗草莓。', '被你发现小肚子啦。'],
    weight: ['看，稳稳的！', '这一下，算我们一起举的。', '这边再来一下？'],
    shy: ['好啦好啦，脸都热了。', '等一下，让我害羞一会儿。']
  };

  const WEEKDAY_CN = ['日', '一', '二', '三', '四', '五', '六'];

  const state = {
    records: {}, // { "YYYY-MM-DD": { date, note, checkedAt } }
    wardrobe: { owned: [], wearing: original.id, spent: 0, redeemed: [] },
    calYear: new Date().getFullYear(),
    calMonth: new Date().getMonth(),
    selectedDate: null,
    modalDate: null,
    toastTimer: null
  };

  // ---------------- Date Helpers (Local Timezone) ----------------
  function formatDateKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function parseDateKey(key) {
    const [y, m, d] = key.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  function getTodayKey() {
    return formatDateKey(new Date());
  }

  function shiftDateKey(key, delta) {
    const dt = parseDateKey(key);
    dt.setDate(dt.getDate() + delta);
    return formatDateKey(dt);
  }

  function formatShortDate(key) {
    const dt = parseDateKey(key);
    return `${dt.getMonth() + 1}月${dt.getDate()}日`;
  }

  function formatTodayTitle(key) {
    const dt = parseDateKey(key);
    return `${dt.getMonth() + 1}月${dt.getDate()}日 · 星期${WEEKDAY_CN[dt.getDay()]}`;
  }

  function formatTimeHM(iso) {
    if (!iso) return '';
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return '';
    return `${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`;
  }

  function pickByDate(list, dateKey) {
    let hash = 0;
    for (let i = 0; i < dateKey.length; i++) {
      hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
    }
    return list[hash % list.length];
  }

  // ---------------- Storage ----------------
  function loadData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.records && typeof parsed.records === 'object' && !Array.isArray(parsed.records)) {
          state.records = parsed.records;
          state.wardrobe = readWardrobe(parsed.wardrobe);
          return;
        }
      }
      // 兼容平滑迁移（如果有上一版打卡记录）
      const legacy = localStorage.getItem(LEGACY_KEY);
      if (legacy) {
        const parsed = JSON.parse(legacy);
        if (parsed?.records && typeof parsed.records === 'object' && !Array.isArray(parsed.records)) {
          for (const [k, rec] of Object.entries(parsed.records)) {
            if (isDay(k) && rec) {
              state.records[k] = {
                date: k,
                note: typeof rec.note === 'string' ? rec.note : '',
                checkedAt: rec.checkedAt || new Date().toISOString()
              };
            }
          }
          saveData();
        }
      }
    } catch (err) {
      console.warn('读取记录失败:', err);
    }
  }

  function saveData(records = state.records, wardrobe = state.wardrobe) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ records, wardrobe }));
      state.records = records;
      state.wardrobe = wardrobe;
      return true;
    } catch (err) {
      const msg = '保存失败，请检查浏览器存储空间或隐私设置';
      if ($('boutique').open) $('boutique-error').textContent = msg;
      else if ($('day-modal').open) $('day-modal-desc').textContent = msg;
      else showToast(msg);
      return false;
    }
  }

  // ---------------- Stats ----------------
  function computeStats() {
    const todayKey = getTodayKey();
    const total = checkinDays().length;
    let streak = 0;
    let cursor = state.records[todayKey] ? todayKey : shiftDateKey(todayKey, -1);
    while (state.records[cursor]) {
      streak++;
      cursor = shiftDateKey(cursor, -1);
    }
    return { total, streak };
  }

  // ---------------- DOM Helper ----------------
  const $ = (id) => document.getElementById(id);

  // 旧版只记了已用次数。用最早的打卡抵扣旧次数，其余日期各补一次。
  function isDay(key) {
    return typeof key === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(key) &&
      formatDateKey(parseDateKey(key)) === key;
  }

  function checkinDays() {
    const today = getTodayKey();
    return Object.keys(state.records).filter(key => key <= today && isDay(key) && state.records[key]);
  }

  function readWardrobe(data) {
    const inventory = Array.isArray(data?.owned) ? data.owned : [];
    const owned = [...new Set(inventory.filter(id => styles.some(item => item.id === id)))];
    const spent = Number.isSafeInteger(data?.spent) ? Math.max(owned.length, data.spent) : owned.length;
    const redeemed = Array.isArray(data?.redeemed)
      ? [...new Set(data.redeemed.filter(isDay))]
      : checkinDays().sort().slice(0, spent);
    return {
      owned,
      wearing: owned.includes(data?.wearing) ? data.wearing : original.id,
      spent: Math.max(spent, redeemed.length),
      redeemed
    };
  }

  // 一天只有一张票。撤销未使用的日期，票随之消失；已用日期一直保留，防止重复领取。
  function rewards() {
    const used = new Set(state.wardrobe.redeemed);
    const days = checkinDays().filter(day => !used.has(day)).sort();
    return { available: days.length, next: days[days.length - 1], usedToday: used.has(getTodayKey()) };
  }

  function dressBunny(id) {
    const bunny = $(id);
    const item = collection.find(item => item.id === state.wardrobe.wearing);
    if (bunny.dataset.wearing === item.id) return;
    bunny.dataset.wearing = item.id;
    bunny.querySelector('img').alt = item === original ? '穿草莓网球衫的兔耳女生' : `穿着${item.name}的兔耳女生`;
    companion?.wear(id, item);
  }

  function renderRewards() {
    const { available, usedToday } = rewards();
    $('open-gacha').classList.toggle('ready', available > 0);
    const count = available < 10 ? `可扭 ${available} 次` : `${available} 次`;
    $('gacha-count').textContent = available ? count : (usedToday ? '今日已扭' : '打卡可扭');
    $('closet-count').textContent = `${state.wardrobe.owned.length}/${styles.length} 套`;
    dressBunny('home-bunny');
  }

  // 衣橱列表共用一张三倍分辨率的缩略图，避免开门时同时渲染 30 套矢量细节。
  // 位置按固定 ID 匹配。没加载好、更新中或新增的款式仍能直接使用矢量纸样。
  const previews = new Image();
  previews.fetchPriority = 'low';
  previews.src = './icons/looks.webp';
  const previewIds = [
    'berry', 'mint', 'daisy', 'ocean', 'lilac', 'peach',
    'cocoa', 'cherry', 'tennis', 'dance', 'snow', 'sprint',
    'skate', 'denim', 'rain', 'matcha', 'mail', 'artist',
    'teddy', 'rose', 'violet', 'honey', 'lagoon', 'moon',
    'soda', 'rock', 'cloud', 'holly', 'spell', 'lily'
  ];
  function thumbnail(item) {
    const i = previewIds.indexOf(item.id);
    if (i < 0 || !previews.naturalWidth) return svg(item, 'thumbnail');
    const pos = `${i % 6 * 20}% ${Math.floor(i / 6) * 25}%`;
    return `<span class="mini" aria-hidden="true" style="background-position:${pos}"></span>`;
  }

  let ownedOnly = false;
  function renderCloset() {
    const { wearing, owned } = state.wardrobe;
    $('my-styles').textContent = `已拥有 ${owned.length}`;
    $('all-styles').textContent = `全部 ${styles.length}`;
    $('all-styles').setAttribute('aria-pressed', String(!ownedOnly));
    $('my-styles').setAttribute('aria-pressed', String(ownedOnly));
    $('reset-outfit').setAttribute('aria-pressed', String(wearing === original.id));
    $('closet-empty').classList.toggle('hidden', !ownedOnly || owned.length !== 0);
    $('closet-hint').textContent = rewards().available
      ? '来扭第一件新衣吧！' : '每天打卡，给小兔扭件新衣吧。';
    $('outfits').classList.toggle('hidden', ownedOnly && !owned.length);
    const visible = ownedOnly ? styles.filter(item => owned.includes(item.id)) : styles;
    $('outfits').innerHTML = visible.map(item => {
      const locked = !owned.includes(item.id);
      return `<button type="button" class="outfit" data-id="${item.id}"
        aria-pressed="${wearing === item.id}" ${locked ? 'disabled aria-label="' + item.name + '，未解锁"' : ''}>
        ${thumbnail(item)}<span>${item.name}</span>
      </button>`;
    }).join('');
    const selected = $('outfits').querySelector('[aria-pressed=true]');
    $('outfits').scrollTop = selected ? selected.offsetTop - $('outfits').clientHeight / 3 : 0;
  }

  let bunnyName = '';
  let previewSpeechTimer;
  function readName() {
    try {
      bunnyName = (localStorage.getItem(NAME_KEY) || '').trim().slice(0, 6);
    } catch {
      bunnyName = '';
    }
    $('mascot-wrap').setAttribute('aria-label', '摸摸' + (bunnyName || '小兔'));
    if ($('boutique').dataset.panel === 'closet') $('boutique-title').textContent = closetTitle();
  }
  function closetTitle() {
    return bunnyName ? bunnyName + '的衣橱' : '小兔衣橱';
  }

  function bindNameEditor() {
    const dialog = $('name-dialog');
    if (!dialog) return; // 离线缓存正在更新时，旧首页仍能打卡、换装。
    const input = $('bunny-name');
    $('name-bunny').addEventListener('click', () => {
      input.value = bunnyName;
      $('name-error').textContent = '';
      dialog.showModal();
      input.focus();
      input.select();
    });
    $('cancel-name').addEventListener('click', () => dialog.close());
    $('name-form').addEventListener('submit', event => {
      event.preventDefault();
      const name = input.value.trim();
      try {
        if (name) localStorage.setItem(NAME_KEY, name);
        else localStorage.removeItem(NAME_KEY);
      } catch {
        $('name-error').textContent = '名字没能保存，请检查浏览器存储设置';
        return;
      }
      readName();
      dialog.close();
      companion?.perform('preview-bunny', 'pet', -1);
      previewSpeech(`以后就叫我${bunnyName || '小兔'}吧！`);
    });
  }

  function previewSpeech(text) {
    if ($('boutique').dataset.panel !== 'closet') return;
    clearTimeout(previewSpeechTimer);
    $('boutique-message').textContent = text;
    previewSpeechTimer = setTimeout(renderWearing, 2800);
  }

  function renderWearing() {
    clearTimeout(previewSpeechTimer);
    const current = collection.find(item => item.id === state.wardrobe.wearing);
    $('boutique-message').textContent = `正在穿「${current.name}」`;
    dressBunny('preview-bunny');
  }

  let revealTimer;
  function showPanel(panel, justCompleted = false) {
    const dialog = $('boutique');
    const closet = panel === 'closet';
    const result = panel === 'result';
    const { available, usedToday } = rewards();
    const { wearing, owned } = state.wardrobe;
    const complete = owned.length === styles.length;
    dialog.dataset.panel = panel;
    clearTimeout(previewSpeechTimer);
    $('name-bunny')?.classList.toggle('hidden', !closet);
    $('boutique-error').textContent = '';
    const resultTitle = justCompleted ? `${styles.length} 套集齐啦！` : '叮！换好啦';
    $('boutique-title').textContent = closet ? closetTitle() : result ? resultTitle : '小兔扭蛋机';
    $('closet-panel').classList.toggle('hidden', !closet);
    $('gacha-panel').classList.toggle('hidden', closet);
    $('switch-panel').textContent = closet ? (available ? `去扭蛋 · ${available} 次` : '去扭蛋') : '去衣橱换装';
    $('switch-panel').className = !closet && !available ? 'jelly-btn' : 'link-pill';
    if (!dialog.open) {
      clearTimeout(state.toastTimer);
      $('toast').classList.add('hidden');
      dialog.showModal();
    }
    if (closet) {
      renderWearing();
      renderCloset();
    } else {
      if (result) {
        dressBunny('preview-bunny');
        companion?.perform('preview-bunny', 'show');
        const verb = complete && !justCompleted ? '换上了' : '扭到了';
        const prize = collection.find(item => item.id === wearing);
        $('boutique-message').textContent = `${verb}「${prize.name}」`;
      } else {
        $('boutique-message').textContent = complete
          ? '衣服集齐啦！再扭会随机换一套哦' : '每天打卡送 1 次，集齐前不重复';
      }
      $('album-count').textContent = `${owned.length} / ${styles.length} 套`;
      $('album-progress').max = styles.length;
      $('album-progress').value = owned.length;
      let hint = '没用完的次数可以攒着';
      if (!available) hint = usedToday ? '今天的扭蛋抽过啦，明天再来吧！' : '今天打个卡，就能扭一次啦！';
      else if (result) hint = complete ? '再扭一次，小兔会随机换装' : '已穿上新衣，随时可以换装';
      $('gacha-progress').textContent = hint;
      $('draw').disabled = !available;
      $('draw').classList.toggle('hidden', !available);
      $('draw').textContent = `${complete ? '随机换装' : result ? '再扭一次' : '扭一次'} · 剩 ${available} 次`;
    }
    dialog.scrollTop = 0;
  }

  function drawOutfit() {
    const dialog = $('boutique');
    const { next } = rewards();
    if (!next || dialog.classList.contains('drawing') || !dialog.open || dialog.dataset.panel === 'closet') return;
    const { owned, wearing, spent, redeemed } = state.wardrobe;
    const missing = styles.filter(item => !owned.includes(item.id));
    const pool = missing.length ? missing : styles.filter(item => item.id !== wearing);
    const prize = pool[Math.floor(Math.random() * pool.length)];
    // 先一次性保存扣次、解锁及穿戴，动画中关掉页面也能保留结果。
    if (!saveData(state.records, {
      owned: missing.length ? [...owned, prize.id] : owned,
      wearing: prize.id, spent: spent + 1, redeemed: [...redeemed, next]
    })) return;
    renderRewards();
    dialog.classList.add('drawing');
    $('draw').disabled = $('switch-panel').disabled = true;
    $('draw').textContent = '咕噜咕噜…';
    $('boutique-message').textContent = '小兔正在换衣服…';
    revealTimer = setTimeout(() => {
      finishDraw();
      if (dialog.open) showPanel('result', missing.length === 1);
    }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 950);
  }

  function finishDraw() {
    clearTimeout(revealTimer);
    $('boutique').classList.remove('drawing');
    $('switch-panel').disabled = false;
  }

  function bindBoutique() {
    const dialog = $('boutique');
    bindNameEditor();
    $('preview-bunny').addEventListener('click', pet);
    $('open-gacha').addEventListener('click', () => showPanel('gacha'));
    $('open-closet').addEventListener('click', () => showPanel('closet'));
    $('switch-panel').addEventListener('click', () =>
      showPanel(dialog.dataset.panel === 'closet' ? 'gacha' : 'closet'));
    $('close-boutique').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
      clearTimeout(previewSpeechTimer);
      finishDraw();
    });
    $('draw').addEventListener('click', drawOutfit);
    $('all-styles').addEventListener('click', () => {
      ownedOnly = false;
      renderCloset();
    });
    $('my-styles').addEventListener('click', () => {
      ownedOnly = true;
      renderCloset();
    });
    $('closet-panel').addEventListener('click', e => {
      const button = e.target.closest('button[data-id]');
      if (!button || button.disabled) return;
      const id = button.dataset.id;
      if (id !== original.id && !state.wardrobe.owned.includes(id)) return;
      if (id === state.wardrobe.wearing) {
        companion?.perform('preview-bunny', 'show', -1);
        return;
      }
      if (!saveData(state.records, { ...state.wardrobe, wearing: id })) return;
      $('boutique-error').textContent = '';
      renderRewards();
      renderWearing();
      companion?.perform('preview-bunny', 'show', collection.findIndex(item => item.id === id) % 2 ? -1 : 1);
      $('closet-panel').querySelectorAll('[data-id]').forEach(el =>
        el.setAttribute('aria-pressed', String(el.dataset.id === id)));
    });
  }

  // ---------------- Render ----------------
  function renderHeader() {
    const { total, streak } = computeStats();
    $('stat-streak').textContent = String(streak);
    $('stat-total').textContent = String(total);

    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    $('ios-tip').classList.toggle('hidden', isStandalone);
  }

  function greeting() {
    const today = getTodayKey();
    return pickByDate(state.records[today] ? DONE_SPEECHES : IDLE_SPEECHES, today);
  }

  let speechTimer;
  function say(text, duration = 4200) {
    clearTimeout(speechTimer);
    $('mascot-speech').textContent = text;
    speechTimer = setTimeout(() => { $('mascot-speech').textContent = greeting(); }, duration);
  }

  function renderTodayCard() {
    const todayKey = getTodayKey();
    const rec = state.records[todayKey];
    const done = Boolean(rec);

    $('today-date-label').textContent = formatTodayTitle(todayKey);

    $('mascot-wrap').classList.toggle('is-done', done);
    clearTimeout(speechTimer);
    $('mascot-speech').textContent = greeting();

    $('today-pending-area').classList.toggle('hidden', done);
    $('today-done-area').classList.toggle('hidden', !done);

    if (done) {
      const hm = formatTimeHM(rec.checkedAt);
      $('today-done-time').textContent = hm || '刚刚';

      const noteEl = $('today-done-note');
      if (typeof rec.note === 'string' && rec.note.trim()) {
        noteEl.textContent = `“${rec.note.trim()}”`;
        noteEl.classList.remove('hidden');
        $('toggle-edit-note-btn').textContent = '修改备注';
      } else {
        noteEl.classList.add('hidden');
        $('toggle-edit-note-btn').textContent = '写备注';
      }
      $('today-edit-row').classList.add('hidden');
    }
  }

  function renderCalendar() {
    const todayKey = getTodayKey();
    const now = new Date();
    const year = state.calYear;
    const month = state.calMonth;

    if (!state.selectedDate) state.selectedDate = todayKey;

    $('cal-month-title').textContent = `${year}年${month + 1}月`;
    const isCurrentMonth = year === now.getFullYear() && month === now.getMonth();
    $('cal-today-btn').classList.toggle('hidden', isCurrentMonth);

    // Count checked days in current displayed month
    const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}-`;
    let monthCount = 0;
    for (const k of checkinDays()) {
      if (k.startsWith(monthPrefix)) monthCount++;
    }
    $('cal-month-count').textContent = String(monthCount);

    // Build grid (Monday first)
    const firstDay = new Date(year, month, 1);
    const offset = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    let html = '';
    for (let i = 0; i < offset; i++) {
      html += `<div class="cal-cell empty"></div>`;
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const isToday = key === todayKey;
      const isFuture = key > todayKey;
      const isChecked = Boolean(state.records[key]);
      const isSelected = key === state.selectedDate;

      const cls = ['cal-cell'];
      if (isToday) cls.push('today');
      if (isFuture) cls.push('future');
      if (isChecked) cls.push('checked');
      if (isSelected) cls.push('selected');

      const stamp = isChecked ? '<svg class="date-heart" aria-hidden="true"><use href="#heart"/></svg>' : '';
      html += `<button type="button" class="${cls.join(' ')}" data-date="${key}"
        aria-label="${month + 1}月${d}日，${isChecked ? '已打卡' : '未打卡'}"
        aria-pressed="${isSelected}" ${isToday ? 'aria-current="date"' : ''} ${isFuture ? 'disabled' : ''}>
        ${stamp}<span>${d}</span></button>`;
    }

    $('cal-grid').innerHTML = html;
    const inView = state.selectedDate.startsWith(monthPrefix);
    $('selected-day-bar').classList.toggle('hidden', !inView);
    $('month-hint').classList.toggle('hidden', inView);
    if (inView) renderSelectedDayBar();
    else $('month-hint').textContent = monthPrefix > todayKey ? '还没到这个月哦。' : '点一天，看看那天的记录。';
  }

  function renderSelectedDayBar() {
    const key = state.selectedDate || getTodayKey();
    const todayKey = getTodayKey();
    const rec = state.records[key];
    const done = Boolean(rec);

    $('sel-date-label').textContent = key === todayKey ? `${formatShortDate(key)} (今天)` : formatShortDate(key);

    const tag = $('sel-status-tag');
    tag.textContent = done ? '已打卡' : '未打卡';
    tag.classList.toggle('done', done);

    const noteText = $('sel-note-text');
    const btn = $('sel-action-btn');

    if (done) {
      noteText.textContent = typeof rec.note === 'string' && rec.note.trim()
        ? rec.note.trim()
        : '这一天也留下了一颗心。';
      btn.textContent = '取消打卡';
      btn.classList.add('is-undo');
    } else {
      noteText.textContent = key === todayKey
        ? '练完来找小兔盖章吧。'
        : '这天练过了？可以补打哦。';
      btn.textContent = key === todayKey ? '去打卡' : '补打卡';
      btn.classList.remove('is-undo');
    }
  }

  function renderAll() {
    renderHeader();
    renderTodayCard();
    renderRewards();
    renderCalendar();
  }

  // ---------------- Actions ----------------
  function addCheckin(key, note, message) {
    if (state.records[key] || key > getTodayKey()) return;
    const before = rewards().available;
    const record = { date: key, note, checkedAt: new Date().toISOString() };
    if (!saveData({ ...state.records, [key]: record })) return;
    if (key === getTodayKey()) selectToday();
    else state.selectedDate = key;
    renderAll();
    if (key === getTodayKey()) {
      const cheer = pickByDate(['done', 'peace'], key);
      companion?.perform('home-bunny', cheer);
    }
    launchCuteConfetti();
    showToast(rewards().available > before ? '打卡成功！获得 1 次扭蛋机会 💗' : message);
    return true;
  }

  function checkinToday() {
    if (!addCheckin(getTodayKey(), $('today-note-input').value.trim(), '打卡成功！珊皇今天超级棒 💕')) return;
    $('today-note-input').value = '';
    setMemoOpen(false);
  }

  function setMemoOpen(open) {
    $('memo-wrap').classList.toggle('hidden', !open);
    $('add-note-btn').setAttribute('aria-expanded', String(open));
    $('add-note-btn').querySelector('span').textContent = open ? '收起' :
      $('today-note-input').value.trim() ? '已写' : '备注';
    if (open) $('today-note-input').focus();
  }

  function undoCheckin(dateKey) {
    const records = { ...state.records };
    delete records[dateKey];
    if (!saveData(records)) return;
    renderAll();
    showToast(dateKey === getTodayKey() ? '已取消今日打卡' : `已取消 ${formatShortDate(dateKey)} 的打卡`);
  }

  function openBackfillModal(dateKey) {
    state.modalDate = dateKey;
    $('day-modal-title').textContent = `补打 ${formatShortDate(dateKey)}`;
    $('day-modal-desc').textContent = '给这一天也盖上爱心吧？';
    $('day-modal').showModal();
  }

  function closeBackfillModal() {
    $('day-modal').close();
    state.modalDate = null;
  }

  function confirmBackfill() {
    if (!state.modalDate) return;
    const key = state.modalDate;
    if (addCheckin(key, '', `已补打 ${formatShortDate(key)} 啦 ✨`)) closeBackfillModal();
  }

  function showToast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      el.classList.add('hidden');
    }, 2300);
  }

  // ---------------- Pastel Hearts & Stars Confetti ----------------
  function launchCuteConfetti() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = $('confetti-canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 庆祝从两侧向外轻轻散开，不挡住脸或手势。
    const rect = $('home-bunny').getBoundingClientRect();
    const colors = ['#f96085', '#ffaabb', '#ffc963', '#f9829c'];
    const particles = Array.from({ length: 18 }, (_, i) => {
      const side = i % 2 ? 1 : -1;
      return {
        side,
        x: rect.left + rect.width * (.5 + side * (.46 + Math.random() * .25)),
        y: rect.top + rect.height * (.42 + Math.random() * .18),
        vx: 14 + Math.random() * 59,
        vy: 114 + Math.random() * 111,
        size: 4.5 + Math.random() * 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: (Math.random() - .5) * 1.2,
        vrot: (Math.random() - .5) * 3.8,
        isHeart: i % 3 !== 0,
        delay: Math.random() * .22
      };
    });

    function drawHeart(s) {
      ctx.beginPath();
      ctx.moveTo(0, s * 0.3);
      ctx.bezierCurveTo(-s, -s * 0.45, -s * 0.5, -s * 1.1, 0, -s * 0.45);
      ctx.bezierCurveTo(s * 0.5, -s * 1.1, s, -s * 0.45, 0, s * 0.3);
      ctx.fill();
    }

    const start = performance.now();
    function tick(now) {
      ctx.clearRect(0, 0, w, h);
      const time = (now - start) / 1000;
      if (time > 1.64 || document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      for (const p of particles) {
        const t = time - p.delay;
        if (t <= 0 || t >= 1.4) continue;
        ctx.save();
        ctx.globalAlpha = Math.min(.94, t * 6, (1.4 - t) * 1.85);
        ctx.translate(p.x + p.vx * p.side * (1 - Math.exp(-t * 2)), p.y - p.vy * t + 123 * t * t);
        ctx.rotate(p.rot + p.vrot * t);
        ctx.fillStyle = p.color;
        if (p.isHeart) drawHeart(p.size);
        else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * .38, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  // ---------------- Events ----------------
  function selectToday() {
    const now = new Date();
    state.calYear = now.getFullYear();
    state.calMonth = now.getMonth();
    state.selectedDate = formatDateKey(now);
  }

  // 轻触只改变表情和气泡，不写入打卡或衣橱。
  const petCounts = {};
  let previousTouch = -Infinity, touches = 0;
  function pet(event) {
    const preview = event.currentTarget.id === 'preview-bunny';
    const target = preview ? 'preview-bunny' : 'home-bunny';
    const rect = $(target).getBoundingClientRect();
    const x = event.detail ? (event.clientX - rect.left) / rect.width : .5;
    const y = event.detail ? (event.clientY - rect.top) / rect.height : .18;
    const now = performance.now();
    touches = now - previousTouch < 730 ? touches + 1 : 1;
    previousTouch = now;
    const touched = companion?.hit?.(target, x, y);
    let kind = 'pet';
    if (touches >= 3) kind = 'shy';
    else if (y < .122) kind = 'ear';
    else if (touched) kind = touched;
    else if (x < .34 && y < .55) kind = 'hello';
    else if (x >= .67 && y >= .33 && y <= .65) kind = 'weight';
    else if (y >= .31) kind = 'belly';
    const lines = PET_SPEECHES[kind];
    const index = petCounts[kind] || 0;
    const words = bunnyName && kind === 'pet' && index % 3 === 1
      ? `${bunnyName}最喜欢这样啦。` : lines[index % lines.length];
    if (preview) previewSpeech(words);
    else say(words);
    petCounts[kind] = index + 1;
    const action = kind === 'hello' && index % lines.length === 1 ? 'peace' : kind;
    companion?.perform(target, action, x < .49 ? -1 : 1);
  }

  function welcome() {
    const hour = new Date().getHours();
    const dates = checkinDays().sort();
    const away = dates.length && dates[dates.length - 1] <= shiftDateKey(getTodayKey(), -3);
    if (hour >= 22 || hour < 6) {
      say('哈欠……今晚也要睡个好觉呀。', 5500);
      companion?.perform('home-bunny', 'sleep');
    } else if (away) {
      say('你来啦！给你留了颗草莓。', 5500);
      companion?.perform('home-bunny', 'hello');
    }
  }

  function bindEvents() {
    bindBoutique();
    // 在本地午夜换日。主屏幕应用在后台可能被暂停，返回时再核对一次。
    let currentDay = getTodayKey();
    let hiddenAt = 0;
    let midnightTimer;
    function refreshDate() {
      clearTimeout(midnightTimer);
      if (document.hidden) {
        hiddenAt = Date.now();
        return;
      }
      const today = getTodayKey();
      if (currentDay !== today) {
        currentDay = today;
        closeBackfillModal();
        if ($('name-dialog')?.open) $('name-dialog').close();
        if ($('boutique').open) $('boutique').close();
        selectToday();
        renderAll();
      }
      if (hiddenAt && Date.now() - hiddenAt >= 30 * 60 * 1000 && !document.querySelector('dialog[open]')) {
        welcome();
      }
      hiddenAt = 0;
      const tomorrow = parseDateKey(shiftDateKey(today, 1));
      midnightTimer = setTimeout(refreshDate, Math.max(1000, tomorrow - Date.now() + 50));
    }
    document.addEventListener('visibilitychange', refreshDate);
    window.addEventListener('pageshow', refreshDate);
    refreshDate();
    $('add-note-btn').addEventListener('click', () => setMemoOpen($('memo-wrap').classList.contains('hidden')));
    $('mascot-wrap').addEventListener('click', pet);
    window.addEventListener('storage', e => {
      if (e.key === NAME_KEY) return readName();
      if (e.key !== STORAGE_KEY || !e.newValue) return;
      finishDraw();
      loadData();
      renderAll();
      if ($('boutique').open) showPanel($('boutique').dataset.panel === 'closet' ? 'closet' : 'gacha');
    });
    $('checkin-today-btn').addEventListener('click', checkinToday);
    $('today-note-input').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        checkinToday();
      }
    });

    $('toggle-edit-note-btn').addEventListener('click', () => {
      const row = $('today-edit-row');
      const isHidden = row.classList.contains('hidden');
      row.classList.toggle('hidden');
      if (isHidden) {
        const rec = state.records[getTodayKey()];
        const input = $('today-edit-input');
        input.value = rec?.note || '';
        input.focus();
      }
    });

    function saveTodayNote() {
      const todayKey = getTodayKey();
      if (!state.records[todayKey]) return;
      const edited = { ...state.records[todayKey], note: $('today-edit-input').value.trim() };
      if (!saveData({ ...state.records, [todayKey]: edited })) return;
      renderAll();
      showToast('备注已更新 ✨');
    }

    $('today-save-note-btn').addEventListener('click', saveTodayNote);
    $('today-edit-input').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        saveTodayNote();
      }
    });

    $('undo-today-btn').addEventListener('click', () => undoCheckin(getTodayKey()));

    // Calendar navigation
    $('cal-prev-btn').addEventListener('click', () => {
      state.calMonth--;
      if (state.calMonth < 0) {
        state.calMonth = 11;
        state.calYear--;
      }
      renderCalendar();
    });

    $('cal-next-btn').addEventListener('click', () => {
      state.calMonth++;
      if (state.calMonth > 11) {
        state.calMonth = 0;
        state.calYear++;
      }
      renderCalendar();
    });

    $('cal-today-btn').addEventListener('click', () => {
      selectToday();
      renderCalendar();
    });

    $('cal-grid').addEventListener('click', (e) => {
      const cell = e.target.closest('.cal-cell');
      if (!cell || !cell.dataset.date || cell.disabled) return;
      state.selectedDate = cell.dataset.date;
      renderCalendar();
    });

    $('sel-action-btn').addEventListener('click', () => {
      const key = state.selectedDate || getTodayKey();
      const todayKey = getTodayKey();
      if (state.records[key]) {
        undoCheckin(key);
      } else if (key === todayKey) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        $('checkin-today-btn').focus();
      } else {
        openBackfillModal(key);
      }
    });

    // Backfill modal
    $('day-modal-cancel').addEventListener('click', closeBackfillModal);
    $('day-modal-confirm').addEventListener('click', confirmBackfill);
    $('day-modal').addEventListener('cancel', () => { state.modalDate = null; });
    $('day-modal').addEventListener('click', (e) => {
      if (e.target === $('day-modal')) closeBackfillModal();
    });
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  function init() {
    loadData();
    readName();
    state.selectedDate = getTodayKey();
    bindEvents();
    renderAll();
    welcome();
    registerServiceWorker();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
