/* 珊皇炼体阁 · 在手帐里做备份。解开文件只生成差异预览，另点确认才会改动本机。 */
const rabbitBackup = (() => {
  'use strict';
  const get=id=>document.getElementById(id);
  const $=name=>get('backup-'+name);
  const put=(key,value)=>{ $(key).textContent=value; };
  const archive=rabbitArchive;
  const dialog=get('backup');
  const chosen=new Set();
  let app, importing=false, operation=0, busy=false, plan, source, systemFile;
  const format=data=>Object.keys(data.records).length+' 天打卡 · '+data.wardrobe.owned.length+' 套衣服';
  const failed=msg=>{ put('error',msg); $('error').scrollIntoView({block:'nearest'}); };
  const clearInputs=()=>{ $('pass').value=''; $('again').value=''; };
  const stage=value=>{ dialog.dataset.stage=value; };
  function clean() {
    operation++;
    clearInputs();
    $('file').value='';
    if ($('download').hasAttribute('href')) URL.revokeObjectURL($('download').href);
    $('download').removeAttribute('href');
    systemFile=plan=source=null;
    chosen.clear();
    $('days').replaceChildren();
    $('conflicts').open=false;
    $('check').open=false;
    $('check').removeAttribute('data-same');
    $('checks').replaceChildren();
    put('status','');
    $('diff').hidden=false;
    for(const name of ['error','detail','summary','count','diff','guide']) put(name,'');
    put('pick','选择 .bunny 文件');
    setBusy(false);
  }
  function setBusy(on) {
    busy=on;
    for (const field of ['go','pick','file','pass','again']) $(field).disabled=on;
    $('inputs').setAttribute('aria-busy',String(on));
  }
  function title(summary,detail,guide) {
    put('summary',summary);
    put('detail',detail);
    put('guide',guide);
    dialog.querySelector('.backup-body').scrollTop=0;
  }
  function reset(mode=importing) {
    clean();
    importing=mode;
    stage('input');
    $('export').setAttribute('aria-pressed',String(!mode));
    $('import').setAttribute('aria-pressed',String(mode));
    $('inputs').hidden=false;
    $('repeat').hidden=mode;
    get('choose-archive').hidden=!mode;
    for (const id of ['download','system','reset','preview']) $(id).hidden=true;
    $('go').hidden=false;
    const here=app.source();
    if (!archive.supported()||here.error) {
      title('暂时不能备份',here.error||'请从原来的 HTTPS 网址打开，使用支持本机加密的浏览器。','这里不会导出未加密的记录。');
      $('inputs').hidden=$('go').hidden=true;
      return;
    }
    put('pass-label',mode?'备份密码':'设置备份密码');
    $('pass').placeholder=mode?'输入备份时的密码':'至少 10 个字符';
    $('pass').enterKeyHint=mode?'done':'next';
    if (mode) {
      title('打开一份备份','本机已有 '+format(here),'解锁后可以核对文件和本机的区别。只有点「确认合并」才会修改本机记录。');
      put('go','解锁并预览');
    } else {
      const contents=['备注','名字','衣橱','伙伴','扭蛋'];
      if(here.wardrobe.stamp||here.wardrobe.stamps)contents.push('印章');
      if(here.wardrobe.crown||rabbitCrowns.count(here.wardrobe))contents.push('皇冠');
      if(here.wardrobe.vase||rabbitPots.count(here.wardrobe))contents.push('花瓶');
      if(here.weekGoal)contents.push('每周约定');
      if(here.lookbook?.length)contents.push('搭配册');
      if(here.dayBookmarks?.length)contents.push('日记书签');
      title(format(here),'包含'+contents.slice(0,-1).join('、')+'和'+contents.at(-1)+'。','只在本机加密。请记好密码，忘了就打不开文件。正在进行的计时和草稿不打包。');
      put('go','生成加密备份');
    }
  }
  function showFile(blob,local) {
    source=local;
    const now=new Date();
    const stamp=app.formatDateKey(now)+'-'+String(now.getHours()).padStart(2,'0')+String(now.getMinutes()).padStart(2,'0');
    const filename='小兔手帐-'+stamp+'.bunny';
    $('download').href=URL.createObjectURL(blob);
    $('download').download=filename;
    $('download').hidden=false;
    try {
      const file=new File([blob],filename,{type:blob.type});
      if (navigator.share && navigator.canShare?.({files:[file]})) {
        systemFile=file;
        $('system').hidden=false;
      }
    } catch { /* 没有系统文件选择菜单时，保留下载链接。 */ }
    title('备份已加密并核对',format(local),'还差一步，保存文件后再关闭。换手机时，回到这里选「从文件恢复」。');
    $('go').hidden=$('inputs').hidden=true;
    $('reset').hidden=false;
    put('reset','再存一份');
    stage('ready');
    currentSource();
  }
  function describe(r) {
    const time=r.backfilled?'补打':r.atMinute!=null?
      String(Math.floor(r.atMinute/60)).padStart(2,'0')+':'+String(r.atMinute%60).padStart(2,'0'):'已打卡';
    const style=r.look && (rabbitPalette.title(r.look,r.tone)||outfits.styles.find(s=>s.id===r.look)?.name||'原装小兔');
    const crown=r.crown && rabbitCrowns.find(r.crown)?.name;
    const guest=rabbitFriends.captured(r);
    return [time,rabbitDiary.describe(r,10),r.note,style,crown,guest&&rabbitFauna.names[guest]].filter(Boolean).join(' · ');
  }
  function updateButton() {
    const n=chosen.size;
    $('go').disabled=!plan.update&&!n;
    put('go',n?'确认合并，替换 '+n+' 天':plan.update?'确认合并':'无需更改');
  }
  function more() {
    const shown=$('days').childElementCount;
    for (const day of plan.conflicts.slice(shown,shown+10)) {
      const field=document.createElement('fieldset');
      const label=document.createElement('legend');
      label.textContent=day;
      field.append(label);
      for (const fromFile of [false,true]) {
        const line=document.createElement('label');
        const option=document.createElement('input');
        option.type='radio';
        option.name='choice-'+day;
        option.checked=!fromFile;
        option.value=fromFile?'file':'local';
        option.addEventListener('change',()=>{
          if (fromFile) chosen.add(day); else chosen.delete(day);
          updateButton();
        });
        const span=document.createElement('span');
        const mark=document.createElement('strong');
        mark.textContent=fromFile?'备份':'本机';
        const record=(fromFile?plan.incoming:plan.current).records[day];
        const other=(fromFile?plan.current:plan.incoming).records[day];
        const label=describe(record);
        const same=label===describe(other);
        const info=same?' · '+new Date(record.checkedAt).toLocaleString('zh-CN',{hour12:false}):'';
        span.append(mark,document.createTextNode(label+info));
        line.append(option,span);
        field.append(line);
      }
      $('days').append(field);
    }
    $('next').hidden=$('days').childElementCount>=plan.conflicts.length;
  }
  function showCheck(info){
    const report=archive.inventory(info);
    const details=$('check'),rows=$('checks');
    details.toggleAttribute('data-same',report.same);
    put('status',report.summary);
    rows.replaceChildren();
    for(const copy of report.lines){
      const row=document.createElement('p');
      row.textContent=copy;
      rows.append(row);
    }
    const foot=document.createElement('small');
    foot.textContent='不含计时中的运动和未保存的草稿。';
    rows.append(foot);
    return report.same;
  }
  // 切到另一个窗口打卡或改名后，旧对照表立即失效，不给出过时的一致提示。
  function currentSource(){
    if(!source||!dialog.open)return true;
    const live=app.source();
    if(!live.error&&live.raw===source.raw&&live.rawName===source.rawName)return true;
    if(plan){
      reset(true);
      failed('本机记录或名字有更新，请重新选择文件并核对。');
    }else{
      source=null;
      put('summary','这份文件是更新前的备份');
      put('guide','本机内容刚有更新。可以保存这一份，再点「再存一份」备份最新内容。');
    }
    return false;
  }

  function preview(data,local) {
    const info=archive.compare(local,data,app.isDay);
    source=local;
    plan=info;
    const same=showCheck(info);
    $('diff').hidden=same;
    $('inputs').hidden=true;
    $('file').value='';
    $('preview').hidden=$('reset').hidden=false;
    const next=info.result(chosen);
    const today=app.formatDateKey(new Date());
    const used=new Set(next.wardrobe.redeemed);
    const available=Object.keys(next.records).filter(k=>k<=today&&!used.has(k)).length;
    const additions=[
      info.added.length?'新增 '+info.added.length+' 天':'',
      info.extra?'新衣 '+info.extra+' 套':'',
      info.newFriends?'新伙伴 '+info.newFriends+' 位':'',
      info.newStamps?'新印章 '+info.newStamps+' 枚':'',
      info.newCrowns?'新皇冠 '+info.newCrowns+' 顶':'',
      info.newVases?'新花瓶 '+info.newVases+' 只':'',
      info.newPairs?'新搭配 '+info.newPairs+' 身':'',
      info.newBookmarks?'新书签 '+info.newBookmarks+' 枚':'',
      info.incoming.wardrobe.crown?(info.current.wardrobe.crown?'保留本机皇冠':'带入佩戴的皇冠'):'',
      info.incoming.wardrobe.vase?(info.current.wardrobe.vase?'保留本机花瓶':'带入选好的花瓶'):'',
      info.addGoal?'带入每周约定':info.incoming.weekGoal?'保留本机的每周约定':''
    ].filter(Boolean);
    put('diff',[additions.join(' · '),'合并后可扭蛋 '+available+' 次'].filter(Boolean).join('\n'));
    if(!info.update&&!info.conflicts.length)$('diff').hidden=true;
    $('conflicts').hidden=!info.conflicts.length;
    if (info.conflicts.length) {
      put('count',info.conflicts.length+' 天有差异，点开选择');
      more();
    }
    put('reset','重新选择');
    const clock=new Date(data.createdAt);
    const date=clock.toLocaleDateString('zh-CN',{year:'numeric',month:'long',day:'numeric'});
    const stamp=String(clock.getHours()).padStart(2,'0')+':'+String(clock.getMinutes()).padStart(2,'0');
    const guide=(info.conflicts.length?'同一天默认保留本机记录。':'')+
      (info.newPairs?'同一身搭配只收一张。':'')+(info.newBookmarks?'日记书签按日期合并。':'');
    title(date+' '+stamp+' 的备份','文件内有 '+format(data),
      same?'可以直接关闭，留好这份加密文件。':
      !info.update&&!info.conflicts.length?'这份文件没有可以补入的内容。要保留本机的变化，请到「存一份」重新备份。':
      guide+'保留本机的名字、穿搭、配色和陪伴选择。收藏、伙伴和印章合并，扭蛋次数不重发。');
    stage('plan');
    updateButton();
    currentSource();
  }
  function apply() {
    if (!plan || !currentSource() || (!plan.update&&!chosen.size)) return;
    put('error','');
    const next=plan.result(chosen);
    const summary='新增 '+plan.added.length+' 天 · 新衣 '+plan.extra+' 套'+(plan.newPairs?' · 新搭配 '+plan.newPairs+' 身':'')+(plan.newBookmarks?' · 新书签 '+plan.newBookmarks+' 枚':'')+(chosen.size?' · 替换 '+chosen.size+' 天':'');
    if (!app.save(next,source)) {
      $('error').scrollIntoView({block:'nearest'});
      return;
    }
    clean();
    title('已合并到这台设备',summary,'现在有 '+format(next)+'。原备份文件可以留着。');
    $('preview').hidden=$('reset').hidden=true;
    put('go','回到手帐');
    stage('done');
  }
  async function submit() {
    if (busy || !dialog.open) return;
    if (dialog.dataset.stage==='done') { dialog.close(); return; }
    if (dialog.dataset.stage==='plan') { apply(); return; }
    if (dialog.dataset.stage!=='input') return;
    const file=$('file').files[0];
    const password=$('pass').value;
    if (importing&&!file) return failed('请先选择一个备份文件。');
    if (!password) return failed('请先输入备份密码。');
    if (!importing) {
      if ([...password.trim()].length<10) return failed('密码至少需要 10 个字符。');
      if (password!==$('again').value) return failed('两次密码不同，请再核对一下。');
    }
    const local=app.source();
    if (local.error) return failed(local.error);
    const ticket=++operation;
    const mode=importing;
    const current=()=>dialog.open&&ticket===operation;
    put('error','');
    clearInputs();
    setBusy(true);
    put('go',mode?'正在本机解锁…':'正在加密和核对…');
    try {
      if (mode) {
        const data=await archive.read(file,password,app.isDay);
        if (current()) preview(data,local);
      } else {
        const blob=await archive.pack(local,password,app.isDay);
        if (current()) showFile(blob,local);
      }
    } catch (err) {
      if(current()&&mode&&['NotReadableError','NotFoundError'].includes(err?.name)){
        failed('文件暂时读不到。请确认已下载到本机，再重新选择。现有记录未改动。');
      } else if (current()) failed(err instanceof archive.FormatError ? err.message :
        '这次没能完成，请检查文件或重新打开页面。');
    } finally {
      if (current()) {
        setBusy(false);
        if (plan) updateButton();
        else put('go',mode?'解锁并预览':'生成加密备份');
      }
    }
  }
  function bind(options) {
    app=options;
    get('open-backup').onclick=()=>{
      reset(false);
      dialog.showModal();
    };
    $('close').onclick=()=>dialog.close();
    $('export').onclick=()=>{ if (importing) reset(false); };
    $('import').onclick=()=>{ if (!importing) reset(true); };
    $('go').onclick=submit;
    $('next').onclick=more;
    $('reset').onclick=()=>reset();
    $('pick').onclick=()=>$('file').click();
    $('file').onchange=()=>{
      clearInputs();
      put('error','');
      put('pick',$('file').files[0]?.name||'选择 .bunny 文件');
    };
    $('system').onclick=async()=>{
      if (!systemFile) return;
      const id=operation;
      try { await navigator.share({files:[systemFile]}); }
      catch (err) {
        if (id===operation&&err.name!=='AbortError') failed('系统菜单不可用，请点「下载加密文件」。');
      }
    };
    $('inputs').onkeydown=e=>{
      if (!e.isComposing && e.key==='Enter') {
        if (e.target.id!=='backup-pass'&&e.target.id!=='backup-again') return;
        e.preventDefault();
        if (e.target===$('pass')&&!importing) $('again').focus();
        else { e.target.blur(); submit(); }
      }
    };
    dialog.addEventListener('close',()=>{if(!dialog.open) clean();});
    window.addEventListener('storage',currentSource);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)currentSource();});
    window.addEventListener('pagehide',()=>{
      if (dialog.open) { dialog.close(); clean(); }
    });
  }
  return { bind };
})();
