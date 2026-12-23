/* ==========================================================================
   《珊皇炼体阁》· 现代可爱简约版 v1.1
   极简核心：每日打卡 + 日历记录，本地安全持久化
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEY = 'shanhuang_cute_v1';
  const LEGACY_KEY = 'shanhuang_liantige_v1';

  const IDLE_SPEECHES = [
    '今天也要元气满满动一动呀～',
    '小小动一下也是超棒的自律哟 ✨',
    '练完记得回来点我贴小爱心哦 💕',
    '今天的珊皇也是闪闪发光的呀～'
  ];

  const DONE_SPEECHES = [
    '珊皇今天超级棒！贴贴夸夸 💕',
    '耶！今日打卡完成，奖励一朵小红花 🌸',
    '练完啦～记得多喝温水好好拉伸哦 ✨',
    '自律又可爱，今天的你满分 100 分！💗',
    '又坚持了一天！悄悄变美进度 +1% 🍓'
  ];

  const WEEKDAY_CN = ['日', '一', '二', '三', '四', '五', '六'];

  const state = {
    records: {}, // { "YYYY-MM-DD": { date, note, checkedAt } }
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
        if (parsed && typeof parsed.records === 'object') {
          state.records = parsed.records;
          return;
        }
      }
      // 兼容平滑迁移（如果有上一版打卡记录）
      const legacy = localStorage.getItem(LEGACY_KEY);
      if (legacy) {
        const parsed = JSON.parse(legacy);
        if (parsed && typeof parsed.records === 'object') {
          for (const [k, rec] of Object.entries(parsed.records)) {
            if (/^\d{4}-\d{2}-\d{2}$/.test(k)) {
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

  function saveData() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ records: state.records }));
    } catch (err) {
      showToast('本地存储受限，请检查浏览器隐私模式');
    }
  }

  // ---------------- Stats ----------------
  function computeStats() {
    const todayKey = getTodayKey();
    const total = Object.keys(state.records).length;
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

  // ---------------- Render ----------------
  function renderHeader() {
    const { total, streak } = computeStats();
    $('stat-streak').textContent = String(streak);
    $('stat-total').textContent = String(total);

    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    $('ios-tip').classList.toggle('hidden', isStandalone);
  }

  function renderTodayCard() {
    const todayKey = getTodayKey();
    const rec = state.records[todayKey];
    const done = Boolean(rec);

    $('today-date-label').textContent = formatTodayTitle(todayKey);

    const chip = $('today-status-chip');
    chip.textContent = done ? '已打卡 ✨' : '待打卡';
    chip.classList.toggle('done', done);

    $('mascot-wrap').classList.toggle('is-done', done);
    $('mascot-speech').textContent = done
      ? pickByDate(DONE_SPEECHES, todayKey)
      : pickByDate(IDLE_SPEECHES, todayKey);

    $('today-pending-area').classList.toggle('hidden', done);
    $('today-done-area').classList.toggle('hidden', !done);

    if (done) {
      const hm = formatTimeHM(rec.checkedAt);
      $('today-done-time').textContent = hm || '刚刚';

      const noteEl = $('today-done-note');
      if (rec.note && rec.note.trim()) {
        noteEl.textContent = `“${rec.note.trim()}”`;
        noteEl.classList.remove('hidden');
        $('toggle-edit-note-btn').textContent = '✏️ 改备注';
      } else {
        noteEl.classList.add('hidden');
        $('toggle-edit-note-btn').textContent = '✏️ 写点备注';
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
    for (const k of Object.keys(state.records)) {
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

      html += `<button type="button" class="${cls.join(' ')}" data-date="${key}" ${isFuture ? 'disabled' : ''}>${d}</button>`;
    }

    $('cal-grid').innerHTML = html;
    renderSelectedDayBar();
  }

  function renderSelectedDayBar() {
    const key = state.selectedDate || getTodayKey();
    const todayKey = getTodayKey();
    const rec = state.records[key];
    const done = Boolean(rec);

    $('sel-date-label').textContent = key === todayKey ? `${formatShortDate(key)} (今天)` : formatShortDate(key);

    const tag = $('sel-status-tag');
    tag.textContent = done ? '已打卡 💕' : '未打卡';
    tag.classList.toggle('done', done);

    const noteText = $('sel-note-text');
    const btn = $('sel-action-btn');

    if (done) {
      noteText.textContent = rec.note && rec.note.trim()
        ? `备注：${rec.note.trim()}`
        : '这天乖乖打卡啦，给自己比个心～';
      btn.textContent = '取消打卡';
      btn.classList.add('is-undo');
    } else {
      noteText.textContent = key === todayKey
        ? '今天还没打卡，点上面打卡吧～'
        : '忘记打卡啦？点右边补打哦';
      btn.textContent = key === todayKey ? '去打卡' : '补打卡';
      btn.classList.remove('is-undo');
    }
  }

  function renderAll() {
    renderHeader();
    renderTodayCard();
    renderCalendar();
  }

  // ---------------- Actions ----------------
  function checkinToday() {
    const todayKey = getTodayKey();
    const note = $('today-note-input').value.trim();
    state.records[todayKey] = {
      date: todayKey,
      note,
      checkedAt: new Date().toISOString()
    };
    $('today-note-input').value = '';
    state.selectedDate = todayKey;
    saveData();
    renderAll();
    launchCuteConfetti();
    showToast('打卡成功！珊皇今天超级棒 💕');
  }

  function undoCheckin(dateKey) {
    delete state.records[dateKey];
    saveData();
    renderAll();
    showToast(dateKey === getTodayKey() ? '已取消今日打卡' : `已取消 ${formatShortDate(dateKey)} 的打卡`);
  }

  function openBackfillModal(dateKey) {
    state.modalDate = dateKey;
    $('day-modal-title').textContent = `补打 ${formatShortDate(dateKey)} 💗`;
    $('day-modal-desc').textContent = '那天也运动啦？确认补打这一天吧～';
    $('day-modal').classList.remove('hidden');
  }

  function closeBackfillModal() {
    $('day-modal').classList.add('hidden');
    state.modalDate = null;
  }

  function confirmBackfill() {
    if (!state.modalDate) return;
    const key = state.modalDate;
    state.records[key] = {
      date: key,
      note: '',
      checkedAt: new Date().toISOString()
    };
    saveData();
    closeBackfillModal();
    renderAll();
    launchCuteConfetti();
    showToast(`已补打 ${formatShortDate(key)} 啦 ✨`);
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
    const canvas = $('confetti-canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ['#FF6B97', '#FFA3C0', '#FFD65C', '#7AD8B6', '#C9A8FF'];
    const particles = Array.from({ length: 40 }, () => ({
      x: w * (0.25 + Math.random() * 0.5),
      y: h * 0.34,
      vx: (Math.random() - 0.5) * 8.5,
      vy: -Math.random() * 9.5 - 3.5,
      size: 6 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.18,
      isHeart: Math.random() > 0.35,
      life: 1
    }));

    function drawHeart(s) {
      ctx.beginPath();
      ctx.moveTo(0, s * 0.3);
      ctx.bezierCurveTo(-s, -s * 0.45, -s * 0.5, -s * 1.1, 0, -s * 0.45);
      ctx.bezierCurveTo(s * 0.5, -s * 1.1, s, -s * 0.45, 0, s * 0.3);
      ctx.fill();
    }

    let frame = 0;
    function tick() {
      ctx.clearRect(0, 0, w, h);
      let alive = false;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.24;
        p.vx *= 0.985;
        p.rot += p.vrot;
        p.life -= 0.015;
        if (p.life > 0 && p.y < h + 20) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          if (p.isHeart) {
            drawHeart(p.size);
          } else {
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }
      frame++;
      if (alive && frame < 105) {
        requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, w, h);
      }
    }
    requestAnimationFrame(tick);
  }

  // ---------------- Events ----------------
  function bindEvents() {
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
      state.records[todayKey].note = $('today-edit-input').value.trim();
      saveData();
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
      const now = new Date();
      state.calYear = now.getFullYear();
      state.calMonth = now.getMonth();
      state.selectedDate = getTodayKey();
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
    state.selectedDate = getTodayKey();
    bindEvents();
    renderAll();
    registerServiceWorker();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
