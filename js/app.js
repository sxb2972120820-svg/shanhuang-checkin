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

  // ---------------- Storage ----------------
  let storedRaw, unreadable=false, savedExtras = {}, wardrobeExtras = {};
  const wardrobeFields=new Set(['owned','wearing','spent','redeemed','friends','guest','favorites','tones','stamps','stamp','crown','vase']);
  function loadData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      storedRaw = raw;
      unreadable = false;
      savedExtras = {};
      wardrobeExtras = {};
      if (raw !== null) {
        const parsed = JSON.parse(raw);
        if (parsed?.records && typeof parsed.records === 'object' && !Array.isArray(parsed.records)) {
          const { records, wardrobe, ...rest } = parsed;
          savedExtras = rest;
          // 手帐还在旧页打开时，新页添加的衣橱字段要原样带回，不能随换装被清空。
          if (wardrobe && typeof wardrobe==='object' && !Array.isArray(wardrobe)) {
            wardrobeExtras=Object.fromEntries(Object.entries(wardrobe).filter(([key])=>!wardrobeFields.has(key)));
          }
          state.records = records;
          state.wardrobe = readWardrobe(wardrobe);
          return;
        }
        throw new Error('记录格式无效');
      }
      state.records = {};
      state.wardrobe = readWardrobe();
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
      // 不让损坏或暂时无法读取的记录被一份空存档覆盖。
      unreadable=true;
      showToast('暂时读不到原记录，已暂停写入。请重新打开页面。',8500);
    }
  }

  function saveData(records = state.records, wardrobe = state.wardrobe, extras = savedExtras) {
    try {
      if (unreadable) {
        reportFailure('未能读取原记录，本次未写入。请重新打开页面。');
        return false;
      }
      if (localStorage.getItem(STORAGE_KEY)!==storedRaw) {
        loadData();
        syncEditors();
        renderAll();
        reportFailure('记录刚在另一页更新，请核对后再试。');
        return false;
      }
      const raw = JSON.stringify({ ...extras, records, wardrobe:{...wardrobeExtras,...wardrobe} });
      localStorage.setItem(STORAGE_KEY,raw);
      storedRaw = raw;
      savedExtras = extras;
      state.records = records;
      state.wardrobe = wardrobe;
      return true;
    } catch (err) {
      reportFailure('保存失败，请检查浏览器存储空间或隐私设置');
      return false;
    }
  }

  function reportFailure(msg) {
    if ($('vase-box').open) $('vase-error').textContent=msg;
    else if ($('crown-box').open) $('crown-error').textContent=msg;
    else if ($('stamp-book')?.open) $('stamp-error').textContent=msg;
    else if ($('friends')?.open) $('friends-error').textContent=msg;
    else if ($('pairs')?.open) $('pair-error').textContent=msg;
    else if ($('backup')?.open) $('backup-error').textContent=msg;
    else if ($('coach').open) $('coach-error').textContent=msg;
    else if ($('day-modal').open) $('day-modal-desc').textContent = msg;
    else if ($('boutique').open) $('boutique-error').textContent = msg;
    else if ($('journal').open && !$('week-page').hidden && !$('week-options').hidden) $('goal-error').textContent=msg;
    else if ($('journal').open) $('journal-error').textContent = msg;
    else showToast(msg,5000);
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
    const count = Math.max(spent, redeemed.length);
    const companions = rabbitFriends.read(data,owned,count);
    const wardrobe = {
      owned,
      wearing: owned.includes(data?.wearing) ? data.wearing : original.id,
      spent: count,
      redeemed,
      ...companions,
      ...rabbitStamps.read(data,owned,companions.friends,count),
      ...Object.fromEntries(['favorites','tones'].flatMap(key=>{
        const clean=Array.isArray(data?.[key]) ? [...new Set(data[key].filter(id=>owned.includes(id)))] : [];
        return clean.length?[[key,clean]]:[];
      }))
    };
    if(rabbitCrowns.owns(wardrobe,data?.crown))wardrobe.crown=data.crown;
    if(rabbitPots.owns(wardrobe,data?.vase))wardrobe.vase=data.vase;
    return wardrobe;
  }

  // 一天只有一张票。撤销未使用的日期，票随之消失；已用日期一直保留，防止重复领取。
  function rewards() {
    const used = new Set(state.wardrobe.redeemed);
    const days = checkinDays().filter(day => !used.has(day)).sort();
    return { available: days.length, next: days[days.length - 1], usedToday: used.has(getTodayKey()) };
  }

  function dressBunny(id) {
    const bunny = $(id);
    const item = wearingItem();
    const crown=item.crown||'gold';
    if (bunny.dataset.wearing===item.id && bunny.dataset.tone===String(item.tone||0) && bunny.dataset.crown===crown) return;
    bunny.dataset.crown=crown;
    bunny.dataset.tone=String(item.tone||0);
    bunny.dataset.wearing = item.id;
    bunny.querySelector('img').alt = item.id === original.id ? '戴小皇冠的白兔' : `穿着${rabbitPalette.title(item.id,item.tone)||item.name}的小白兔`;
    companion?.wear(id, item);
  }

  function renderRewards() {
    const { available, usedToday } = rewards();
    $('open-gacha').classList.toggle('ready', available > 0);
    const count = available < 10 ? `可扭 ${available} 次` : `${available} 次`;
    $('gacha-count').textContent = available ? count : (usedToday ? '今日已扭' : '打卡可扭');
    $('closet-count').textContent = `${state.wardrobe.owned.length}/${styles.length} 套`;
    dressBunny('home-bunny');
    if ($('coach').open) dressBunny('coach-bunny');
    rabbitFriends.home();
    rabbitKeepsake.update();
    rabbitShelf.update();
    rabbitPairs.update();
  }

  // 衣橱列表共用一张三倍分辨率的缩略图，避免开门时同时渲染 30 套矢量细节。
  // 位置按固定 ID 匹配。没加载好、更新中或新增的款式仍能直接使用矢量纸样。
  const previews = ['looks', 'tones'].map(kind=>{
    const image=new Image();
    image.fetchPriority='low';
    image.src='./icons/rabbit-'+kind+'.webp';
    return image;
  });
  const previewIds = [
    'berry', 'mint', 'daisy', 'ocean', 'lilac', 'peach',
    'cocoa', 'cherry', 'tennis', 'dance', 'snow', 'sprint',
    'skate', 'denim', 'rain', 'matcha', 'mail', 'artist',
    'teddy', 'rose', 'violet', 'honey', 'lagoon', 'moon',
    'soda', 'rock', 'cloud', 'holly', 'spell', 'lily'
  ];
  function portraitPosition(id,tone) {
    const i=previewIds.indexOf(id);
    if(i<0||!previews[tone===1?1:0].naturalWidth)return '';
    return `${i % 6 * 20}% ${Math.floor(i / 6) * 25}%`;
  }
  function thumbnail(item) {
    const alt=tones().includes(item.id);
    const pos=portraitPosition(item.id,alt?1:0);
    if (!pos) return svg(alt ? {...item,tone:1} : item, 'thumbnail');
    return `<span class="mini" aria-hidden="true" style="background-position:${pos}"></span>`;
  }

  // 同一件衣服可以记住上次选择的配色。收藏对象始终是已经获得的套装。
  let closetFilter='all';
  function tones() { return state.wardrobe.tones || []; }
  function favorites() { return state.wardrobe.favorites || []; }
  function wearingItem() {
    const item = collection.find(item=>item.id===state.wardrobe.wearing) || original;
    const outfit=tones().includes(item.id) ? { ...item,tone:1 } : item;
    const crown=state.wardrobe.crown;
    return crown && crown!=='gold' ? {...outfit,crown} : outfit;
  }
  function updateStyleTools() {
    const item = wearingItem();
    const {id,tone}=item;
    const available=id!==original.id;
    $('boutique').classList.toggle('has-style',available);
    const toggle=$('switch-color'), pin=$('pin-look');
    toggle.disabled=pin.disabled=!available;
    if (!available) return;
    const [first,second]=rabbitPalette.chips(id);
    toggle.style.setProperty('--base-color',first);
    toggle.style.setProperty('--alt-color',second);
    toggle.setAttribute('aria-pressed',String(!!tone));
    toggle.setAttribute('aria-label',tone ? '换回'+item.name+'的原色' : '换成「'+rabbitPalette.title(id,1)+'」配色');
    const liked=favorites().includes(id);
    pin.setAttribute('aria-pressed',String(liked));
    pin.setAttribute('aria-label',liked?'取消收藏'+item.name:'收藏'+item.name);
  }

  function toggleFeature(key) {
    const dialog=$('boutique');
    if (!dialog.open || dialog.dataset.panel!=='closet' || dialog.classList.contains('drawing')) return;
    const {wearing,owned}=state.wardrobe;
    if (!owned.includes(wearing)) return;
    const prior=state.wardrobe[key] || [];
    const add=!prior.includes(wearing);
    const next=add ? [...prior,wearing] : prior.filter(id=>id!==wearing);
    const wardrobe={...state.wardrobe};
    if (next.length) wardrobe[key]=next;
    else delete wardrobe[key];
    if (!saveData(state.records,wardrobe)) return;
    $('boutique-error').textContent='';
    if (key==='tones') dressBunny('home-bunny');
    renderWearing();
    const list=$('outfits');
    if (key==='favorites' && closetFilter==='favorite') {
      const top=list.scrollTop;
      renderCloset();
      list.scrollTop=top;
    } else {
      // 切配色时只替换这一格，保留其余缩略图、列表滚动位置和按钮焦点。
      const active=list.querySelector('[aria-pressed=true]');
      if (active) active.outerHTML=tile(wearingItem());
      countFavorites();
    }
  }

  function tile(item) {
    const { wearing,owned }=state.wardrobe;
    const liked=favorites();
    const id=item.id, locked=!owned.includes(id), fav=liked.includes(id), alt=tones().includes(id);
    const label=item.name+(locked?'，未解锁':'')+(fav?'，已收藏':'')+(alt?'，'+rabbitPalette.title(id,1):'');
    return '<button type="button" class="outfit" data-id="'+id+'" data-tone="'+(alt?1:0)+'" aria-label="'+label+
      '" aria-pressed="'+(wearing===id)+'" '+(locked?'disabled':'')+'>'+
      thumbnail(item)+(fav?'<svg class="pin-mark" aria-hidden="true"><use href="#heart"/></svg>':'')+
      '<span>'+item.name+'</span></button>';
  }
  function countFavorites() {
    const n=favorites().length;
    $('favorite-styles').textContent=n?'收藏 '+n:'收藏';
  }
  function renderCloset() {
    const { wearing, owned }=state.wardrobe;
    const liked=favorites();
    $('my-styles').textContent='已拥有 '+owned.length;
    $('all-styles').textContent='全部 '+styles.length;
    countFavorites();
    for(const key of ['all','my','favorite']) $(key+'-styles').setAttribute('aria-pressed',String(closetFilter===key));
    $('reset-outfit').setAttribute('aria-pressed',String(wearing===original.id));
    const visible = closetFilter==='all' ? styles : styles.filter(item=>
      (closetFilter==='my' ? owned : liked).includes(item.id));
    $('closet-empty').classList.toggle('hidden',!!visible.length);
    $('closet-hint').textContent = closetFilter==='favorite' && owned.length ?
      '穿上喜欢的衣服，点爱心收藏。' : rewards().available ?
      '可以扭第一件新衣了。' : '打卡可获得 1 次扭蛋机会。';
    $('outfits').classList.toggle('hidden',!visible.length);
    $('outfits').innerHTML=visible.map(tile).join('');
    const selected=$('outfits').querySelector('[aria-pressed=true]');
    $('outfits').scrollTop=selected?selected.offsetTop-$('outfits').clientHeight/3:0;
  }

  let bunnyName = '';
  let previewSpeechTimer;
  const savedName=() => (localStorage.getItem(NAME_KEY) || '').trim().slice(0, 6);
  function readName() {
    try {
      bunnyName = savedName();
    } catch {
      // 存储暂时不可用时，保留上一次读到的名字。
    }
    $('mascot-wrap').setAttribute('aria-label', '摸摸' + (bunnyName || '小兔'));
    if ($('boutique').dataset.panel === 'closet') $('boutique-title').textContent = closetTitle();
  }
  function closetTitle() {
    return bunnyName ? bunnyName + '的衣橱' : '小兔衣橱';
  }

  // 书签单独按日期存放。点书签不修改当天小记，正在编辑的内容也不会被判为冲突。
  let markedList,markedRecords,markedSet;
  function bookmarks(){
    const list=savedExtras.dayBookmarks;
    if(!markedSet||list!==markedList||markedRecords!==state.records){
      markedList=list;
      markedRecords=state.records;
      markedSet=new Set(Array.isArray(list)?list.filter(k=>isDay(k)&&!!state.records[k]):[]);
    }
    return markedSet;
  }
  function withBookmarks(dates,extras=savedExtras){
    const next={...extras};
    if(dates.length)next.dayBookmarks=dates;
    else delete next.dayBookmarks;
    return next;
  }
  function setBookmark(day,rec,on){
    if(!rec||!isDay(day)||day>getTodayKey()||rec!==state.records[day])return false;
    if(Object.hasOwn(savedExtras,'dayBookmarks')&&!Array.isArray(savedExtras.dayBookmarks)){
      reportFailure('书签暂时读不到，已保留原来的内容。');
      return false;
    }
    const dates=new Set(bookmarks());
    if(on)dates.add(day);else dates.delete(day);
    return saveData(state.records,state.wardrobe,withBookmarks([...dates]));
  }

  function goal(){
    return rabbitWeek.valid(savedExtras.weekGoal)?savedExtras.weekGoal:null;
  }
  function withGoal(value){
    const next={...savedExtras};
    if (value)next.weekGoal=value;
    else delete next.weekGoal;
    return next;
  }
  function setGoal(value){
    if(value&&!rabbitWeek.valid(value))return false;
    return saveData(state.records,state.wardrobe,withGoal(value));
  }

  // 预览留住当时的原始版本，确认时再比对记录与昵称，两者都未变才合入。
  function validPairs(){
    return !Object.hasOwn(savedExtras,'lookbook')||rabbitPairs.valid(savedExtras.lookbook,state.wardrobe);
  }
  function storePairs(wardrobe,list){
    if(!validPairs()||!rabbitPairs.valid(list,wardrobe))return false;
    const next={...savedExtras};
    if(list.length)next.lookbook=list;
    else delete next.lookbook;
    if(!saveData(state.records,wardrobe,next))return false;
    renderRewards();
    if($('boutique').open&&$('boutique').dataset.panel==='closet'){
      renderWearing();
      renderCloset();
    }
    return true;
  }
  function backupSource() {
    try {
      if (unreadable || localStorage.getItem(STORAGE_KEY)!==storedRaw)
        return {error:'本机记录刚有变化，请重新打开页面再试。'};
      if(!validPairs())return {error:'搭配册里有暂时读不出的款式，已保留原记录。请检查更新后重试。'};
      const rawName=localStorage.getItem(NAME_KEY);
      const name=(rawName||'').trim().slice(0,6);
      const marked=[...bookmarks()];
      return {raw:storedRaw,rawName,records:state.records,wardrobe:state.wardrobe,name,
        ...(savedExtras.lookbook?.length?{lookbook:savedExtras.lookbook}:{}),
        ...(marked.length?{dayBookmarks:marked}:{}),...(goal()?{weekGoal:goal()}:{})};
    } catch {
      return {error:'暂时无法读取本机数据，请检查浏览器存储设置。'};
    }
  }
  function restoreBackup(next,source) {
    const check=backupSource();
    if (check.error || check.raw!==source.raw || check.rawName!==source.rawName) {
      reportFailure('本机记录或名字有更新，请重新选择文件并核对。');
      return false;
    }
    const today=getTodayKey();
    if (JSON.stringify(next.records[today])!==JSON.stringify(state.records[today]) &&
        (inlineRecord || pending.hasValue() || $('today-note-input').value.trim())) {
      reportFailure('今天还有正在编辑的内容，请先保存或收起编辑，再来恢复。');
      return false;
    }
    const rename=next.name!==check.name;
    if (rename) {
      try { localStorage.setItem(NAME_KEY,next.name); }
      catch { reportFailure('暂时无法保存小兔名字，请检查存储空间。'); return false; }
    }
    const base=next.weekGoal?withGoal(next.weekGoal):savedExtras;
    const merged=next.dayBookmarks?withBookmarks(next.dayBookmarks,base):base;
    const extras=next.lookbook?{...merged,lookbook:next.lookbook}:merged;
    if (!saveData(next.records,next.wardrobe,extras)) {
      if (rename) {
        try {
          if (localStorage.getItem(NAME_KEY)===next.name) {
            if (check.rawName===null) localStorage.removeItem(NAME_KEY);
            else localStorage.setItem(NAME_KEY,check.rawName);
          }
        } catch { reportFailure('本次记录未写入，请到衣橱核对小兔名字。'); }
      }
      readName();
      return false;
    }
    readName();
    hideToast();
    renderAll();
    return true;
  }

  function bindNameEditor() {
    const dialog = $('name-dialog');
    if (!dialog) return; // 离线缓存正在更新时，旧首页仍能打卡、换装。
    const input = $('bunny-name');
    const submit = dialog.querySelector('[type=submit]');
    let originalName = '';
    $('name-bunny').addEventListener('click', () => {
      readName();
      originalName = bunnyName;
      submit.textContent = '就叫这个';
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
        const latest = savedName();
        if (latest !== originalName && latest !== name) {
          readName();
          originalName = latest;
          $('name-error').textContent = '另一页刚改为「' + (latest || '小兔') + '」。取消可保留它，确认可改用这里的名字。';
          submit.textContent = '确认更改';
          return;
        }
        if (name) localStorage.setItem(NAME_KEY, name);
        else localStorage.removeItem(NAME_KEY);
      } catch {
        $('name-error').textContent = '名字没能保存，请检查浏览器存储设置';
        return;
      }
      readName();
      dialog.close();
      companion?.perform('preview-bunny', 'pet', -1);
      previewSpeech('名字已保存');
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
    const current = wearingItem();
    updateStyleTools();
    const closer = $('boutique').classList.contains('closer');
    const alternate=rabbitPalette.title(current.id,current.tone);
    $('boutique-message').textContent=alternate || (closer ? current.name : '正在穿「'+current.name+'」');
    const onlyFavorite=closetFilter==='favorite' && favorites().length===1 && favorites()[0]===current.id;
    $('look-next').parentElement.classList.toggle('can-switch',state.wardrobe.owned.length>0 && !onlyFavorite);
    dressBunny('preview-bunny');
  }

  let revealTimer;
  function showPanel(panel, justCompleted = false, neighbor = null, badge = null, gem = null, vase = null) {
    const dialog = $('boutique');
    const closet = panel === 'closet';
    const result = panel === 'result';
    const { available, usedToday } = rewards();
    const { wearing, owned } = state.wardrobe;
    const complete = owned.length === styles.length;
    const buddies=state.wardrobe.friends||[];
    const full=buddies.length===rabbitFauna.ids.length;
    const marks=state.wardrobe.stamps?.length||0;
    const album=complete&&!justCompleted;
    dialog.dataset.panel = panel;
    clearTimeout(previewSpeechTimer);
    $('name-bunny')?.classList.toggle('hidden', !closet);
    $('boutique-error').textContent = '';
    const resultTitle = vase ? '新花瓶 · '+vase.name : gem ? '新皇冠 · '+gem.name : badge ? '收到'+rabbitFauna.names[badge]+'印章' : neighbor ? rabbitFauna.names[neighbor]+'来啦！' : justCompleted ? `${styles.length} 套集齐啦！` : '换好啦！';
    $('boutique-title').textContent = closet ? closetTitle() : result ? resultTitle : '小兔扭蛋机';
    $('closet-panel').classList.toggle('hidden', !closet);
    $('gacha-panel').classList.toggle('hidden', closet);
    $('switch-panel').textContent = closet ? (available ? `去扭蛋 · ${available} 次` : '去扭蛋') : '去衣橱换装';
    $('switch-panel').className = !closet && !available ? 'jelly-btn' : 'link-pill';
    if (!dialog.open) {
      hideToast();
      dialog.showModal();
    }
    rabbitFriends.reveal(neighbor);
    rabbitStamps.reveal(badge);
    rabbitKeepsake.reveal(gem);
    rabbitShelf.reveal(vase);
    if (closet) {
      renderWearing();
      renderCloset();
    } else {
      if (result) {
        dressBunny('preview-bunny');
        companion?.perform('preview-bunny', 'show');
        const verb = complete && !justCompleted ? '换上了' : '扭到了';
        const prize = wearingItem();
        $('boutique-message').textContent = `${verb}「${rabbitPalette.title(prize.id,prize.tone)||prize.name}」`;
      } else {
        $('boutique-message').textContent = complete
          ? (!full?'随机换装时，还会遇见新伙伴':
              marks<rabbitFauna.ids.length?'随机换装还会送印章 · '+marks+' / '+rabbitFauna.ids.length+' 枚':'都集齐啦，试试随机换装')
          : '每天打卡送 1 次，集齐前不重复';
      }
      if(!result&&rabbitCrowns.next(state.wardrobe)){
        $('boutique-message').textContent='随机换装还会送皇冠 · '+rabbitCrowns.count(state.wardrobe)+' / '+rabbitCrowns.paid.length+' 顶';
      }
      if(!result&&rabbitPots.next(state.wardrobe)){
        $('boutique-message').textContent='随机换装还会送花瓶 · '+rabbitPots.count(state.wardrobe)+' / '+rabbitPots.paid.length+' 只';
      }
      // 结果页进度跟着刚收到的礼物。重新进扭蛋机时仍可一键查看公园伙伴册。
      const [title,value,max,unit]=vase?
        ['花瓶架',rabbitPots.free+rabbitPots.count(state.wardrobe),rabbitPots.all.length,'只']:gem?
        ['皇冠盒',rabbitCrowns.free+rabbitCrowns.count(state.wardrobe),rabbitCrowns.all.length,'顶']:badge?
        ['伙伴印章',marks,rabbitFauna.ids.length,'枚']:album?
        ['公园伙伴',buddies.length,rabbitFauna.ids.length,'位']:['衣橱',owned.length,styles.length,'套'];
      const book=$('gacha-friends');
      book.hidden=!album;
      book.setAttribute('aria-label',vase?'试用新花瓶':gem?'试戴新皇冠':badge?'试盖新印章':'打开公园伙伴册');
      book.onclick=vase?()=>$('prize-vase').click():gem?()=>$('prize-crown').click():badge?()=>$('prize-stamp').click():()=>rabbitFriends.open();
      $('meter-title').textContent=title+(album?'  ›':'收集');
      $('album-count').textContent=value+' / '+max+' '+unit;
      $('album-progress').setAttribute('aria-label',title+'收集进度');
      $('album-progress').max=max;
      $('album-progress').value=value;
      let hint = '没用完的次数可以攒着';
      if (!available) hint = usedToday ? '今天已经扭过了' : '今天打卡后可扭 1 次';
      else if (result) hint = complete ? '再扭一次，小兔会随机换装' : '已穿上新衣，随时可以换装';
      if (result && !complete && !rabbitScenes.motion.matches) {
        hint = '轻点手里的小物，看穿搭彩蛋';
      }
      if (justCompleted)hint='下次扭蛋还能遇见公园伙伴';
      if (neighbor)hint=full?'下次扭蛋还会送新印章':'点新伙伴，可以带它去公园';
      if(badge)hint=marks===rabbitFauna.ids.length?'伙伴印章集齐啦，下次还有新皇冠':'点新印章，可以试盖在日历上';
      if(gem)hint=value===max?'皇冠集齐啦，点新皇冠试戴':'点新皇冠，给小兔试戴';
      if(vase)hint=value===max?'花瓶集齐啦，点花瓶试一试':'点新花瓶，试插这个月的花';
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
    const neighbor = missing.length?null:rabbitFriends.reward(state.wardrobe);
    const badge = missing.length||neighbor?null:rabbitStamps.reward(state.wardrobe);
    const gem=missing.length||neighbor||badge?null:rabbitCrowns.next(state.wardrobe);
    const vase=missing.length||neighbor||badge||gem?null:rabbitPots.next(state.wardrobe);
    // 先一次性保存扣次、解锁及穿戴，动画中关掉页面也能保留结果。
    if (!saveData(state.records, {
      ...state.wardrobe,
      ...rabbitFriends.add(state.wardrobe,neighbor),
      ...rabbitStamps.add(state.wardrobe,badge),
      owned: missing.length ? [...owned, prize.id] : owned,
      wearing: prize.id, spent: spent + 1, redeemed: [...redeemed, next]
    })) return;
    if (closetFilter==='favorite' && !favorites().includes(prize.id)) closetFilter='all';
    renderRewards();
    rabbitFriends.reveal(null);
    rabbitStamps.reveal(null);
    rabbitKeepsake.reveal(null);
    rabbitShelf.reveal(null);
    dialog.classList.add('drawing');
    $('draw').disabled = $('switch-panel').disabled = true;
    $('draw').textContent = '扭蛋中…';
    $('boutique-message').textContent = '小兔正在换衣服…';
    revealTimer = setTimeout(() => {
      finishDraw();
      if (dialog.open) showPanel('result', missing.length === 1,neighbor,badge,gem,vase);
    }, rabbitScenes.motion.matches ? 0 : 950);
  }

  function finishDraw() {
    clearTimeout(revealTimer);
    $('boutique').classList.remove('drawing');
    $('switch-panel').disabled = false;
  }

  // 只在手帐停留的这一页保留一次换装的前后状态，旧页不能覆盖别处的新选择。
  function savedStyle(key) {
    const rec=state.records[key],before=state.wardrobe;
    if (!rec?.look || rec.backfilled || key>getTodayKey()) return;
    const id=rec.look, crown=rec.crown===undefined?'gold':rec.crown;
    if (id!==original.id && !before.owned.includes(id)) return;
    if (![undefined,0,1].includes(rec.tone) || id===original.id && rec.tone===1) return;
    if (!rabbitCrowns.owns(before,crown)) return;
    const guest=rabbitFriends.captured(rec);
    if (guest&&guest!=='none'&&guest!=='bird'&&!before.friends?.includes(guest))return;
    const current=wearingItem();
    if ((!guest||guest===rabbitFriends.selected()) && current.id===id && (current.tone||0)===(rec.tone||0) && (current.crown||'gold')===crown)
      return {same:true};
    const next={...before,wearing:id};
    if (guest&&guest!==rabbitFriends.selected())next.guest=guest;
    if (crown!=='gold') next.crown=crown;
    else delete next.crown;
    const colors=before.tones||[];
    if (rec.tone===1 && !colors.includes(id)) next.tones=[...colors,id];
    if (rec.tone!==1 && colors.includes(id)) {
      next.tones=colors.filter(other=>other!==id);
      if (!next.tones.length) delete next.tones;
    }
    const valid=wardrobe=>state.wardrobe===wardrobe && state.records[key]===rec && key<=getTodayKey();
    function wear(from,to) {
      if (!valid(from) || !saveData(state.records,to)) return false;
      renderRewards();
      return true;
    }
    return {apply:()=>wear(before,next),undo:()=>wear(next,before),active:()=>valid(next)};
  }

  function wearFromCloset(id) {
    if (!$('boutique').open || $('boutique').dataset.panel !== 'closet') return;
    if (id !== original.id && !state.wardrobe.owned.includes(id)) return;
    if (id === state.wardrobe.wearing) {
      companion?.perform('preview-bunny', id === original.id ? 'show' : 'weight', 1);
      return;
    }
    if (!saveData(state.records, { ...state.wardrobe, wearing: id })) return;
    $('boutique-error').textContent = '';
    renderRewards();
    renderWearing();
    companion?.perform('preview-bunny', 'show', collection.findIndex(item => item.id === id) % 2 ? -1 : 1);
    $('closet-panel').querySelectorAll('[data-id]').forEach(el =>
      el.setAttribute('aria-pressed', String(el.dataset.id === id)));
  }

  // 放大和收起共用同一只小兔。只有主动换衣时才沿用衣橱的保存流程。
  function bindCloseUp(dialog) {
    const toggle=$('look-size');
    if (!toggle) return;
    const list=$('outfits');
    const stage=$('showcase');
    const enlarged=()=>dialog.classList.contains('closer');
    let scroll, firstId, press, swiped=false;
    function setSize(active) {
      if (active===enlarged()) return;
      if (active) {
        scroll=list.scrollTop;
        firstId=state.wardrobe.wearing;
      }
      press=null;
      dialog.classList.toggle('closer',active);
      toggle.setAttribute('aria-expanded', String(active));
      toggle.setAttribute('aria-label',active ? '返回衣橱' : '放大试衣');
      if (!dialog.open || dialog.dataset.panel!=='closet') return;
      renderWearing();
      if (!active) {
        const current=list.querySelector('[aria-pressed=true]');
        list.scrollTop=firstId===state.wardrobe.wearing || !current
          ? scroll : Math.max(0,current.offsetTop-list.clientHeight/3);
      }
      if (active) dialog.scrollTop=0;
      toggle.focus({preventScroll:true});
    }
    function change(step) {
      if (!enlarged() || !state.wardrobe.owned.length) return;
      const {owned,wearing}=state.wardrobe;
      const liked=favorites();
      const choices=closetFilter==='favorite' && liked.length>0 ?
        styles.filter(item=>liked.includes(item.id)) :
        collection.filter(item=>item.id===original.id||owned.includes(item.id));
      const index=choices.findIndex(item=>item.id===wearing);
      if (choices.length===1 && index===0) return;
      const target=index<0 ? (step===1?0:choices.length-1) : (index+step+choices.length)%choices.length;
      wearFromCloset(choices[target].id);
    }
    toggle.addEventListener('click',()=>setSize(!enlarged()));
    $('look-prev').addEventListener('click',()=>change(-1));
    $('look-next').addEventListener('click',()=>change(1));
    dialog.addEventListener('close',()=>setSize(false));
    dialog.addEventListener('cancel',e=>{
      if (!enlarged()) return;
      e.preventDefault();
      setSize(false);
    });
    dialog.addEventListener('keydown',e=>{
      if (!enlarged() || e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.key==='ArrowLeft'||e.key==='ArrowRight') {
        e.preventDefault();
        change(e.key==='ArrowLeft'?-1:1);
      }
    });
    // 保留轻点互动与系统双指缩放，水平划动只触发一次换装。
    stage.addEventListener('pointerdown',e=>{
      swiped=false;
      press=null;
      if (!enlarged() || !e.isPrimary || e.button!==0) return;
      press={id:e.pointerId,x:e.clientX,y:e.clientY};
      e.target.setPointerCapture?.(e.pointerId);
    });
    stage.addEventListener('pointercancel',()=>{press=null;});
    stage.addEventListener('pointerup',e=>{
      if (!press || press.id!==e.pointerId) return;
      const dx=e.clientX-press.x,dy=e.clientY-press.y;
      press=null;
      if (Math.abs(dx)<42 || Math.abs(dx)<1.45*Math.abs(dy)) return;
      swiped=true;
      change(dx<0?1:-1);
    });
    stage.addEventListener('click',e=>{
      if (swiped && e.detail) {
        e.preventDefault();
        e.stopPropagation();
        swiped=false;
      }
    },true);
  }

  function bindBoutique() {
    const dialog = $('boutique');
    bindNameEditor();
    bindCloseUp(dialog);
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
    for (const key of ['all','my','favorite']) {
      $(key+'-styles').addEventListener('click',()=>{
        closetFilter=key;
        renderCloset();
      });
    }
    $('switch-color').addEventListener('click',()=>toggleFeature('tones'));
    $('pin-look').addEventListener('click',()=>toggleFeature('favorites'));
    $('closet-panel').addEventListener('click', e => {
      const button = e.target.closest('button[data-id]');
      if (!button || button.disabled) return;
      const id = button.dataset.id;
      wearFromCloset(id);
    });
  }

  // ---------------- Render ----------------
  const earlier=day=>rabbitDiary.earlier(state,checkinDays,day);
  const pending = rabbitDiary.editor('pending-exercise');
  const doneEditor = rabbitDiary.editor('done-exercise');
  const dayEditor = rabbitDiary.editor('day-exercise');
  let editingRecord, inlineRecord;
  const noteOf = rec => typeof rec?.note === 'string' ? rec.note : '';
  function renderHeader() {
    const { total, streak } = computeStats();
    $('stat-streak').textContent = String(streak);
    $('stat-total').textContent = String(total);
    $('open-journal').setAttribute('aria-label','运动手帐，连续 '+streak+' 天，累计 '+total+' 天');

    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    $('ios-tip').classList.toggle('hidden', isStandalone);
  }

  function greeting() {
    if (state.records[getTodayKey()]) return '今天辛苦啦！';
    const h = new Date().getHours();
    if (h < 5 || h >= 22) return '晚安，做个好梦。';
    if (h < 11) return '早上好呀！';
    if (h < 14) return '中午好呀！';
    if (h < 18) return '下午好呀！';
    return '晚上好呀！';
  }

  let speechTimer,bonusTimer;
  function say(text, duration = 4200) {
    clearTimeout(speechTimer);
    $('mascot-speech').textContent = text;
    speechTimer = setTimeout(() => { $('mascot-speech').textContent = greeting(); }, duration);
  }

  function clearBonus(){
    clearTimeout(bonusTimer);
    $('today-bonus').textContent='';
  }

  function renderTodayCard() {
    clearBonus();
    const todayKey = getTodayKey();
    const rec = state.records[todayKey];
    const done = Boolean(rec);

    $('today-date-label').textContent = formatTodayTitle(todayKey);

    $('mascot-wrap').classList.toggle('is-done', done);
    $('mascot-wrap').setAttribute('aria-keyshortcuts',done?'ArrowLeft ArrowRight ArrowDown':'ArrowLeft ArrowRight');
    clearTimeout(speechTimer);
    $('mascot-speech').textContent = greeting();

    $('today-pending-area').classList.toggle('hidden', done);
    $('today-done-area').classList.toggle('hidden', !done);

    if (done) {
      const hm = formatTimeHM(rec.checkedAt);
      $('today-done-time').textContent = hm || '刚刚';

      const facts = rabbitDiary.describe(rec);
      $('today-exercise').textContent=facts;
      $('today-exercise').classList.toggle('hidden', !facts);
      const noteEl = $('today-done-note');
      if (typeof rec.note === 'string' && rec.note.trim()) {
        noteEl.textContent = `“${rec.note.trim()}”`;
        noteEl.classList.remove('hidden');
        $('toggle-edit-note-btn').textContent = facts ? '编辑记录' : '修改备注';
      } else {
        noteEl.classList.add('hidden');
        $('toggle-edit-note-btn').textContent = facts ? '编辑记录' : '写备注';
      }
      if (!inlineRecord || inlineRecord.date!==todayKey) {
        $('today-edit-row').classList.add('hidden');
        $('toggle-edit-note-btn').setAttribute('aria-expanded','false');
      } else $('toggle-edit-note-btn').textContent='收起';
    }
  }

  function renderCalendar() {
    const imprint=rabbitStamps.render();
    const todayKey = getTodayKey();
    const now = new Date();
    const year = state.calYear;
    const month = state.calMonth;

    if (!state.selectedDate) state.selectedDate = todayKey;

    $('cal-month-title').textContent = `${year}年${month + 1}月`;
    $('cal-month-title').setAttribute('aria-label',$('cal-month-title').textContent+'，选择月份');
    rabbitMonths.refresh();
    const isCurrentMonth = year === now.getFullYear() && month === now.getMonth();
    $('cal-today-btn').classList.toggle('hidden', isCurrentMonth);

    // Count checked days in current displayed month
    const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}-`;
    let monthCount = 0;
    for (const k of checkinDays()) {
      if (k.startsWith(monthPrefix)) monthCount++;
    }
    $('cal-month-count').textContent = String(monthCount);
    $('month-summary').disabled=monthPrefix>todayKey;
    $('month-summary').setAttribute('aria-label',year+'年'+(month+1)+'月打卡 '+monthCount+' 天，查看月记');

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

      const stamp = isChecked ? imprint : '';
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
      noteText.textContent = [rabbitDiary.describe(rec,2),noteOf(rec).trim()].filter(Boolean).join(' · ') || '这天已完成运动。';
      btn.textContent = '看手帐';
      btn.setAttribute('aria-haspopup','dialog');
      btn.classList.remove('is-undo');
    } else {
      noteText.textContent = key === todayKey
        ? '运动后可以在这里打卡。'
        : '这天运动过的话，可以补打卡。';
      btn.textContent = key === todayKey ? '去打卡' : '补打卡';
      if (key===todayKey) btn.removeAttribute('aria-haspopup');
      else btn.setAttribute('aria-haspopup','dialog');
      btn.classList.remove('is-undo');
    }
  }

  function renderAll(bloomDate) {
    renderHeader();
    renderTodayCard();
    renderRewards();
    renderCalendar();
    rabbitGarden.refresh(getTodayKey(),checkinDays(),bloomDate);
    rabbitJournal.refresh();
  }

  // ---------------- Actions ----------------
  function addCheckin(key, note, message, fields = {}) {
    const today=getTodayKey();
    if (!isDay(key) || state.records[key] || key > today) return;
    const before = rewards().available;
    const now=new Date();
    const record = { date:key, note, checkedAt:now.toISOString(), ...fields };
    if (key===today) {
      record.look=state.wardrobe.wearing;
      record.guest=rabbitFriends.selected();
      if (tones().includes(record.look)) record.tone=1;
      const crown=state.wardrobe.crown;
      if(crown&&crown!=='gold') record.crown=crown;
      record.atMinute=now.getHours()*60+now.getMinutes();
    } else record.backfilled=true;
    if (!saveData({ ...state.records, [key]: record })) return;
    if (key === today) selectToday();
    else state.selectedDate = key;
    renderAll(key);
    if(key===today){
      companion?.perform('home-bunny','done',1,rabbitDiary.tags(record)[0]);
      rabbitFriends.cheer();
    }
    launchCuteConfetti();
    const earned = rewards().available > before;
    if (key===today) {
      // 已有打卡时间和运动内容。奖励留在同一张卡片里，不盖住下方日历和手帐。
      hideToast();
      if (earned) {
        $('today-bonus').textContent='扭蛋 +1';
        bonusTimer=setTimeout(clearBonus,2800);
      }
    } else showToast(earned ? '打卡成功！获得 1 次扭蛋机会 💗' : message);
    return true;
  }

  function checkinToday() {
    if(!confirmCurrentDay())return;
    if(!homePending()&&drafts.first(currentDay))return openBackfillModal(currentDay);
    const fields = pending.read();
    if (!fields) {
      setMemoOpen(true);
      pending.root.querySelector('input').focus();
      return;
    }
    if (!addCheckin(currentDay,$('today-note-input').value.trim(),'今天已打卡',fields)) return;
    clearDraft();
  }

  function setMemoOpen(open) {
    $('memo-wrap').classList.toggle('hidden', !open);
    $('add-note-btn').setAttribute('aria-expanded', String(open));
    $('add-note-btn').querySelector('span').textContent = open ? '收起' :
      $('today-note-input').value.trim() || pending.hasValue() ? '已写' : '备注';
    if (open) {
      pending.offer(currentDay,earlier(currentDay));
      revealEditor($('today-pending-area'));
    }
  }

  function revealEditor(el) {
    requestAnimationFrame(()=>{
      const rect=el.getBoundingClientRect();
      if (rect.bottom>innerHeight-8 || rect.top<0) el.scrollIntoView({block:'nearest',behavior:'instant'});
    });
  }
  function clearDraft() {
    $('today-note-input').value='';
    pending.reset();
    setMemoOpen(false);
  }

  function endInline() {
    inlineRecord=null;
    doneEditor.reset();
    $('today-edit-input').value='';
    $('today-edit-row').classList.add('hidden');
    $('toggle-edit-note-btn').setAttribute('aria-expanded','false');
  }
  function undoCheckin(dateKey) {
    const rec = state.records[dateKey];
    if (!rec) return;
    const records = { ...state.records };
    delete records[dateKey];
    const marked=bookmarks().has(dateKey);
    const extras=marked?withBookmarks([...bookmarks()].filter(k=>k!==dateKey)):savedExtras;
    if (!saveData(records,state.wardrobe,extras)) return;
    if (dateKey===currentDay&&inlineRecord)shelveInline(dateKey);
    renderAll();
    showToast(dateKey === getTodayKey() ? '已取消今日打卡' : '已取消 '+formatShortDate(dateKey)+' 的打卡',9500,()=>{
      if (state.records[dateKey]) return showToast('当天已有新记录，已保留原样');
      const restored=marked?withBookmarks([...bookmarks(),dateKey]):savedExtras;
      if (!saveData({ ...state.records, [dateKey]:rec },state.wardrobe,restored)) return;
      toDate(dateKey);
      showToast('已恢复这一天的记录');
    });
  }

  // 只在本页留一份，按真正开始编辑的日期保管。换日时不重置其他面板。
  let currentDay=getTodayKey();
  const drafts=rabbitDrafts({today:getTodayKey,short:formatShortDate,open:openBackfillModal,close:closeBackfillModal});
  const snapshot=(editor,id)=>editor.snapshot($(id).value);
  const homePending=()=>pending.hasValue()||!!$('today-note-input').value.trim();
  function shelvePending(day) {
    const entry=homePending()&&drafts.keep(day,null,snapshot(pending,'today-note-input'));
    clearDraft();
    return entry;
  }
  function shelveInline(day) {
    const entry=inlineRecord&&drafts.keep(day,inlineRecord,snapshot(doneEditor,'today-edit-input'));
    endInline();
    return entry;
  }
  function alignDay() {
    const day=getTodayKey();
    if(currentDay===day)return false;
    const before=currentDay;
    currentDay=day;
    shelvePending(before);
    shelveInline(before);
    drafts.banner();
    selectToday();
    renderAll();
    if ($('day-modal').open && state.modalDate) {
      const resumed=drafts.current();
      drafts.present(state.modalDate,resumed,editingRecord);
      updateDraftButton();
    }
    return true;
  }
  function confirmCurrentDay(){
    if(!alignDay())return true;
    showToast(drafts.any()?'新的一天啦，未保存的小记还在下方。':'日期刚刚更新，请核对后再点一次。',4500);
    return false;
  }
  function syncEditors() {
    if(alignDay())return;
    const rec=state.records[currentDay];
    if(rec&&homePending())shelvePending(currentDay);
    if(inlineRecord&&!drafts.same(rec,inlineRecord))shelveInline(currentDay);
    for(const editor of [pending,doneEditor,dayEditor])editor.refresh();
  }
  function updateDraftButton(){
    drafts.dirty(drafts.changed(editingRecord,snapshot(dayEditor,'day-note-input')));
  }

  function openBackfillModal(dateKey,entry) {
    alignDay();
    if (!isDay(dateKey)||(!entry&&dateKey>getTodayKey()))return;
    if(dateKey===currentDay) {
      if (inlineRecord)shelveInline(dateKey);
      if (homePending())shelvePending(dateKey);
    }
    state.modalDate=dateKey;
    editingRecord=state.records[dateKey]||null;
    const resumed=entry||drafts.first(dateKey);
    drafts.present(dateKey,resumed,editingRecord);
    $('day-note-input').value=resumed?resumed.raw.note:noteOf(editingRecord);
    if (resumed)dayEditor.resume(resumed.raw,editingRecord);
    else dayEditor.reset(editingRecord);
    dayEditor.offer(dateKey,earlier(dateKey));
    $('day-modal').showModal();
    $('day-modal').scrollTop=0;
  }
  function closeBackfillModal(keep=true) {
    if(!state.modalDate)return;
    if(keep!==false)drafts.keep(state.modalDate,editingRecord,snapshot(dayEditor,'day-note-input'),drafts.current());
    $('day-modal').close();
    $('day-note-input').value='';
    dayEditor.reset();
    drafts.reset();
    editingRecord=null;
    state.modalDate=null;
  }
  function confirmBackfill() {
    alignDay();
    const key=state.modalDate;
    if (!key||!drafts.allowed()||key>getTodayKey()) return;
    const fields=dayEditor.read();
    if (!fields) return;
    const note=$('day-note-input').value.trim();
    if (!drafts.same(state.records[key],editingRecord)) {
      reportFailure('这条记录刚更新。先暂存，再打开就能核对两份内容。');
      $('day-modal-cancel').textContent='暂存';
      return;
    }
    const before=editingRecord;
    if (before) {
      const next=rabbitDiary.change(before,fields,note);
      if(!saveData({...state.records,[key]:next}))return;
      if (key===getTodayKey())endInline();
      renderAll();
    } else if (!addCheckin(key,note,'已补打 '+formatShortDate(key),fields)) return;
    const resumed=drafts.current();
    drafts.drop(resumed);
    closeBackfillModal(false);
    if(resumed&&!$('journal').open)toDate(key);
    if(before)editedNotice(key,before,state.records[key]);
  }

  // 计时结果只在用户确认后进入原有打卡。合并前再次核对备注、时长和另一页的修改。
  function practiceSource(key) {
    alignDay();
    const record=state.records[key]||null;
    const today=key===currentDay;
    const editing=today && record && inlineRecord;
    if (editing && !drafts.same(record,inlineRecord))
      return {error:'今天的记录刚有变化，请先收起首页的备注再核对。'};
    const memo=drafts.forPractice(key,record);
    if(memo?.error)return memo;
    let info=record || {},note=noteOf(record);
    if (memo){
      if (today && (editing||homePending()))return {error:'今天还留有一份小记，请先在首页核对。'};
      info=memo.info;
      note=memo.note;
    } else if (today && (!record||editing)) {
      info=(record?doneEditor:pending).read();
      if (!info) return {error:'请先修正首页备注里的分钟数，再回来保存。'};
      note=$(record?'today-edit-input':'today-note-input').value;
    }
    return {record,note,sports:rabbitDiary.tags(info),minutes:rabbitDiary.minutes(info),entry:memo?.entry,
      version:JSON.stringify([record,info,note])};
  }

  function savedPractice(id) {
    return checkinDays().find(key=>state.records[key]?.lastPractice===id);
  }
  function savePractice(key,fields,note,version,practiceId) {
    if (!isDay(key)||key>getTodayKey()) return false;
    const source=practiceSource(key);
    if (source.error||version!==source.version) {
      reportFailure(source.error||'这天的记录有更新，请收起陪练后重新打开核对。');
      return false;
    }
    if (savedPractice(practiceId)) return true;
    const entry={...fields,lastPractice:practiceId};
    if (source.record) {
      const rec=rabbitDiary.change(source.record,entry,note);
      if (!saveData({...state.records,[key]:rec})) return false;
      if (key===getTodayKey()) endInline();
      toDate(key);
      showToast('运动记录已更新');
    } else {
      if (!addCheckin(key,note,'运动记录已保存',entry)) return false;
      if (key===getTodayKey()) clearDraft();
      else toDate(key);
    }
    drafts.drop(source.entry);
    return true;
  }

  // 只给刚编辑过的那一天留一个短暂的撤销入口。原记录随提示消失，不另写一份。
  function editedNotice(key,before,after){
    const home=!$('journal').open;
    const same=(before.note||'')===(after.note||'')&&before.minutes===after.minutes&&
      JSON.stringify(before.sports||[])===JSON.stringify(after.sports||[]);
    if(same){
      if(home)showToast('记录已更新');
      return;
    }
    const date=key===getTodayKey()?'今天':formatShortDate(key);
    const message=text=>showToast(text,3000,null,true);
    const started=Date.now();
    showToast(date+'的记录已更新',10000,()=>{
      if(Date.now()-started>=10000||Date.now()<started)return message('提示已过期，已保留当前内容');
      if(!drafts.same(state.records[key],after))return message('记录有变化，已保留最新内容');
      if(state.modalDate===key||key===currentDay&&inlineRecord||drafts.first(key))return message('这天还有小记，请先核对');
      // 在原来的保存检查中再核对本机版本。只改这一条，保留其余日期、衣橱和书签。
      if(!saveData({...state.records,[key]:before})){
        if($('journal').open)message('未能撤销，请核对最新记录');
        return;
      }
      renderAll();
      message(date+'的修改已撤销');
    },true);
  }

  function hideToast() {
    clearTimeout(state.toastTimer);
    $('toast').classList.add('hidden');
    $('toast').replaceChildren();
    $('journal-edit').hidden=true;
    $('journal-edit').replaceChildren();
  }
  window.addEventListener('pagehide',()=>{if($('undo-edit'))hideToast();});
  $('journal').addEventListener('close',()=>{
    if(!$('journal').open&&!$('journal-edit').hidden)hideToast();
  });
  function showToast(msg, duration=2300, restore, edit=false) {
    hideToast();
    const book=edit&&$('journal').open;
    const el=$(book?'journal-edit':'toast');
    el.textContent=msg;
    if (restore) {
      const button=document.createElement('button');
      button.type='button';
      button.id=edit?'undo-edit':'restore-checkin';
      button.textContent=edit?'撤销修改':'恢复';
      button.addEventListener('click',event=>{
        if(!button.isConnected||book&&!$('journal').open)return;
        const keyboard=event.detail===0;
        hideToast();
        restore();
        if(keyboard){
          const focus=book?'journal-title':state.records[currentDay]?'toggle-edit-note-btn':'checkin-today-btn';
          $(focus).focus({preventScroll:true});
        }
      },{once:true});
      el.append(button);
    }
    if(book)el.hidden=false;
    else el.classList.remove('hidden');
    state.toastTimer=setTimeout(hideToast,duration);
  }

  function toDate(key) {
    const d=parseDateKey(key);
    state.calYear=d.getFullYear();
    state.calMonth=d.getMonth();
    state.selectedDate=key;
    renderAll();
  }
  function toToday() {
    window.scrollTo({top:0,behavior:rabbitScenes.motion.matches?'instant':'smooth'});
    $('checkin-today-btn').focus({preventScroll:true});
  }
  function turnMonth(delta) {
    const date=new Date(state.calYear,state.calMonth+delta,1);
    if (date.getFullYear()<1000 || date.getFullYear()>9999) return;
    state.calYear=date.getFullYear();
    state.calMonth=date.getMonth();
    renderCalendar();
  }

  let scatter=0;
  function clearHearts(){
    if(!scatter)return;
    cancelAnimationFrame(scatter);
    scatter=0;
    const canvas=$('confetti-canvas');
    canvas.width=canvas.height=1;
    for(const field of ['top','bottom','height'])canvas.style.removeProperty(field);
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clearHearts();});
  window.addEventListener('pagehide',clearHearts);
  window.addEventListener('resize',clearHearts);
  rabbitScenes.motion.addEventListener('change',clearHearts);

  function launchCuteConfetti() {
    clearHearts();
    if (document.hidden||rabbitScenes.motion.matches) return;
    const canvas = $('confetti-canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // y(t) = 123t² - vt，0 到 1.4 秒内最多上移 103、下移 82 像素。
    // 上下再给旋转的爱心留余量。只用这一带，不在日历下方保留空白大图。
    const rect = $('home-bunny').getBoundingClientRect();
    const top=Math.max(0,Math.floor(rect.top+rect.height*.42-122));
    const end=Math.min(window.innerHeight,Math.ceil(rect.top+rect.height*.60+103));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = end-top;
    if(h<=0||!w)return;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.top=top+'px';
    canvas.style.height=h+'px';
    canvas.style.bottom='auto';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ['#f96085', '#ffaabb', '#ffc963', '#f9829c'];
    const particles = Array.from({ length: 18 }, (_, i) => {
      const side = i % 2 ? 1 : -1;
      return {
        side,
        x: rect.left + rect.width * (.5 + side * (.46 + Math.random() * .25)),
        y: rect.top - top + rect.height * (.42 + Math.random() * .18),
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
      if (time > 1.64 || document.hidden || rabbitScenes.motion.matches) return clearHearts();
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
      scatter=requestAnimationFrame(tick);
    }
    scatter=requestAnimationFrame(tick);
  }

  // ---------------- Events ----------------
  function selectToday() {
    const now = new Date();
    state.calYear = now.getFullYear();
    state.calMonth = now.getMonth();
    state.selectedDate = formatDateKey(now);
  }

  // 轻触只改变表情和气泡，不写入打卡或衣橱。
  let previousTouch = -Infinity, touches = 0;
  function pet(event) {
    const preview = event.currentTarget.id !== 'mascot-wrap';
    const target = preview ? event.currentTarget.id : 'home-bunny';
    // 键盘和读屏激活按钮时没有触点，直接回应身上的这套穿搭。
    if (!event.detail && state.wardrobe.wearing !== original.id) {
      companion?.perform(target, 'weight');
      return;
    }
    const rect = $(target).getBoundingClientRect();
    const x = event.detail ? (event.clientX - rect.left) / rect.width : .5;
    const y = event.detail ? (event.clientY - rect.top) / rect.height : .18;
    const now = performance.now();
    touches = now - previousTouch < 730 ? touches + 1 : 1;
    previousTouch = now;
    const touched = companion?.hit?.(target, x, y);
    let kind = 'pet';
    // 连点小物不计入摸脸次数，换装后可以直接点新的小物。
    if (touched === 'weight') {
      touches = 0;
      kind = 'weight';
    } else if (touches >= 3) kind = 'shy';
    else if (y < .25) kind = 'ear';
    else if (touched) kind = touched;
    else if (x < .34 && y < .63) kind = 'hello';
    else if (x >= .65 && y >= .34 && y <= .73) kind = 'weight';
    else if (y >= .51) kind = 'belly';
    // 摸耳朵、脸颊和小道具时只用动作回应，试衣时始终能看清衣服名。
    if (kind === 'hello' && !preview) say('击掌！', 1500);
    companion?.perform(target, kind, x < .49 ? -1 : 1);
  }

  function welcome() {
    const hour = new Date().getHours();
    if (hour >= 22 || hour < 5) companion?.perform('home-bunny', 'sleep');
    else companion?.perform('home-bunny', 'hello');
  }

  function bindEvents() {
    bindBoutique();
    // 在本地午夜换日。主屏幕应用在后台可能被暂停，返回时再核对一次。
    let hiddenAt = 0;
    let clockTimer;
    // iOS 恢复主屏幕应用时，挂起期间的 storage 事件可能还没送达。
    // 先比对快照。内容没变就别中断扭蛋揭晓、试穿、陪练或尚未提交的输入。
    function syncFromStorage(key) {
      if (key === null || key === NAME_KEY) readName();
      if (key !== null && key !== STORAGE_KEY) return;
      try {
        if (!unreadable && localStorage.getItem(STORAGE_KEY) === storedRaw) return;
      } catch {
        // 暂时读不到存储时保留当前画面。保存前还会重新核对。
        return;
      }
      finishDraw();
      loadData();
      syncEditors();
      renderAll();
      if ($('boutique').open) showPanel($('boutique').dataset.panel === 'closet' ? 'closet' : 'gacha');
    }
    function refreshDate(event) {
      clearTimeout(clockTimer);
      if (document.hidden) {
        hiddenAt = Date.now();
        return;
      }
      if (event || hiddenAt) syncFromStorage(null);
      alignDay();
      clearTimeout(speechTimer);
      $('mascot-speech').textContent = greeting();
      if (hiddenAt && Date.now() - hiddenAt >= 30 * 60 * 1000 && !document.querySelector('dialog[open]')) {
        welcome();
      }
      hiddenAt = 0;
      // 只在本地问候时段切换和午夜唤醒，不反复刷新页面。
      const next = new Date();
      const hour = [5, 11, 14, 18, 22, 24].find(h => h > next.getHours());
      next.setHours(hour, 0, 0, 0);
      clockTimer = setTimeout(refreshDate, Math.max(1000, next - Date.now() + 50));
    }
    document.addEventListener('visibilitychange', refreshDate);
    window.addEventListener('pageshow', refreshDate);
    refreshDate();
    // 手指在 23:59:59 落下、次日才松开时，也不能把旧操作用在新日期。
    for (const id of ['checkin-today-btn','today-save-note-btn','undo-today-btn','add-note-btn','toggle-edit-note-btn']) {
      const control=$(id);
      let pressedOn;
      control.addEventListener('pointerdown',()=>{pressedOn=currentDay;});
      control.addEventListener('pointercancel',()=>{pressedOn=null;});
      control.addEventListener('click',event=>{
        const held=pressedOn;
        pressedOn=null;
        if(!event.detail||!held||held===getTodayKey())return;
        event.preventDefault();
        event.stopImmediatePropagation();
        alignDay();
        showToast('日期刚刚更新，请核对后再点一次。',4400);
      },true);
    }
    $('add-note-btn').addEventListener('click', () => {
      if(!confirmCurrentDay())return;
      if(!homePending()&&drafts.first(currentDay))return openBackfillModal(currentDay);
      setMemoOpen($('memo-wrap').classList.contains('hidden'));
    });
    $('mascot-wrap').addEventListener('click', pet);
    window.addEventListener('storage', e => syncFromStorage(e.key));
    $('checkin-today-btn').addEventListener('click', checkinToday);
    $('today-note-input').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) {
        e.preventDefault();
        checkinToday();
      }
    });

    $('toggle-edit-note-btn').addEventListener('click', () => {
      if (!confirmCurrentDay()) return;
      if (inlineRecord) { shelveInline(currentDay); renderTodayCard(); return; }
      if (drafts.first(currentDay))return openBackfillModal(currentDay);
      const rec = state.records[getTodayKey()];
      if (!rec) return;
      inlineRecord=rec;
      doneEditor.reset(rec);
      doneEditor.offer(currentDay,earlier(currentDay));
      $('today-edit-input').value=noteOf(rec);
      $('today-edit-row').classList.remove('hidden');
      $('toggle-edit-note-btn').textContent='收起';
      $('toggle-edit-note-btn').setAttribute('aria-expanded','true');
      revealEditor($('today-done-area'));
    });

    function saveTodayNote() {
      if (!confirmCurrentDay())return;
      const todayKey=currentDay;
      if (!inlineRecord) return;
      if (JSON.stringify(state.records[todayKey])!==JSON.stringify(inlineRecord)) {
        showToast('记录刚有变化，请收起后再核对。',4300);
        return;
      }
      const fields=doneEditor.read();
      if (!fields) return;
      const before=inlineRecord;
      const edited = rabbitDiary.change(before,fields,$('today-edit-input').value);
      if (!saveData({ ...state.records, [todayKey]: edited })) return;
      endInline();
      renderAll();
      editedNotice(todayKey,before,edited);
    }

    $('today-save-note-btn').addEventListener('click', saveTodayNote);
    $('today-edit-input').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) {
        e.preventDefault();
        saveTodayNote();
      }
    });

    $('undo-today-btn').addEventListener('click', () => {
      if(confirmCurrentDay())undoCheckin(currentDay);
    });

    // Calendar navigation
    $('cal-prev-btn').addEventListener('click', () => turnMonth(-1));
    $('cal-next-btn').addEventListener('click', () => turnMonth(1));
    rabbitDiary.swipe($('cal-grid'),turnMonth);
    $('cal-grid').addEventListener('keydown',event=>{
      const offset={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[event.key];
      if (!offset || !event.target.dataset.date) return;
      event.preventDefault();
      const key=shiftDateKey(event.target.dataset.date,offset);
      if (!isDay(key)||key>getTodayKey()) return;
      toDate(key);
      $('cal-grid').querySelector('[data-date="'+key+'"]')?.focus();
    });

    $('cal-today-btn').addEventListener('click', () => {
      selectToday();
      renderCalendar();
    });

    $('cal-grid').addEventListener('click', (e) => {
      const cell = e.target.closest('.cal-cell');
      if (!cell || !cell.dataset.date || cell.disabled) return;
      const key=cell.dataset.date;
      state.selectedDate = key;
      renderCalendar();
      if (!e.detail) $('cal-grid').querySelector('[data-date="'+key+'"]')?.focus();
    });

    $('sel-action-btn').addEventListener('click', () => {
      const key = state.selectedDate || getTodayKey();
      const todayKey = getTodayKey();
      if (state.records[key]) {
        rabbitJournal.open('day',key);
      } else if (key === todayKey) {
        toToday();
      } else {
        openBackfillModal(key);
      }
    });

    // Backfill modal
    $('day-modal-cancel').addEventListener('click', closeBackfillModal);
    $('day-modal-confirm').addEventListener('click', confirmBackfill);
    $('day-note-input').addEventListener('keydown',e=>{
      if (e.key==='Enter' && !e.isComposing && e.keyCode!==229) {e.preventDefault();confirmBackfill();}
    });
    $('day-modal').addEventListener('cancel', e=>{e.preventDefault();closeBackfillModal();});
    $('day-exercise').addEventListener('click',updateDraftButton);
    $('day-exercise').addEventListener('input',updateDraftButton);
    $('day-note-input').addEventListener('input',updateDraftButton);
    $('day-modal').addEventListener('click', (e) => {
      if(e.target!==$('day-modal'))return;
      const r=e.target.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeBackfillModal();
    });
  }

  function reloadGuard() {
    const backup=$('backup');
    if (backup.open && (backup.dataset.stage!=='input'|| $('backup-pass').value ||
        $('backup-again').value || $('backup-file').files.length ||
        $('backup-inputs').getAttribute('aria-busy')==='true'))return '请先保存好备份或退出这次操作。';
    if (drafts.any())return '还有暂存的小记，请先保存或放弃草稿。';
    if (homePending() || inlineRecord ||
        $('day-modal').open) return '还有正在编辑的小记，请先保存或收起。';
    // 面板关闭后可能停在上次的画面，首页按钮始终同步真实计时状态。
    if (['running','paused','review'].includes($('open-coach').dataset.phase))
      return '还有一轮计时，请先完成，再打开新版。';
    return '';
  }

  function init() {
    // 离线读取失败时 link.sheet 也可能存在。先确认基础样式实际生效，再启用打卡。
    if(getComputedStyle(document.documentElement).getPropertyValue('--park-base').trim()!=='ready')return;
    loadData();
    readName();
    state.selectedDate = getTodayKey();
    rabbitMonths.bind({state,getTodayKey,checkinDays,jump:(y,m)=>{
      if(y===undefined)selectToday();
      else {
        state.calYear=y;
        state.calMonth=m;
      }
      renderCalendar();
    }});
    rabbitJournal.bind({ state, collection, portraitPosition, wearingItem, savedStyle, goal, setGoal, getTodayKey, checkinDays, formatDateKey, parseDateKey,
      shiftDateKey, isDay, bookmarks, setBookmark, edit:openBackfillModal, remove:undoCheckin, toDate, toToday });
    bindEvents();
    rabbitFriends.bind({state,respond:(guest,at)=>companion?.perform('home-bunny','duet',-1,guest,at),pick:guest=>{
      if (!saveData(state.records,{...state.wardrobe,guest}))return false;
      renderAll();
      return true;
    }});
    rabbitShelf.bind({state,select:vase=>{
      if(!rabbitPots.owns(state.wardrobe,vase)||!saveData(state.records,{...state.wardrobe,vase}))return false;
      if($('journal').open)rabbitJournal.refresh();
      return true;
    }});
    rabbitKeepsake.bind({state,wearingItem,select:crown=>{
      if(!rabbitCrowns.owns(state.wardrobe,crown)||!saveData(state.records,{...state.wardrobe,crown}))return false;
      renderRewards();
      if($('boutique').open)dressBunny('preview-bunny');
      return true;
    }});
    rabbitStamps.bind({state,select:stamp=>{
      if (!saveData(state.records,{...state.wardrobe,stamp}))return false;
      renderCalendar();
      return true;
    }});
    rabbitPairs.bind({state,collection,read:()=>savedExtras.lookbook,write:storePairs});
    rabbitBackup.bind({isDay,formatDateKey,source:backupSource,save:restoreBackup});
    rabbitCoach.bind({isDay,getTodayKey,formatDateKey,formatShortDate,earlier,source:practiceSource,save:savePractice,alreadySaved:savedPractice,
      paint:()=>dressBunny('coach-bunny'),move:(kind,sport)=>companion?.perform('coach-bunny',kind,1,sport),
      pet,hideToast});
    renderAll();
    welcome();
    rabbitOffline.bind({locked:reloadGuard,note:showToast});
    document.documentElement.setAttribute('data-park-ready','');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
