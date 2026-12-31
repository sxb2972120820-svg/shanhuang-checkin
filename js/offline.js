/* 手帐里的离线状态。只在用户主动选择时重开页面，不在书写、拍照或运动期间打断。 */
const rabbitOffline=(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const script=document.currentScript;
  const number=Number(script?.src&&new URL(script.src).searchParams.get('v'))||0;
  let sw;
  try {sw=navigator.serviceWorker;} catch { /* 隐私限制下仍可以在线使用。 */ }
  let registration,starting,busy=false,lastCheck=0,checkTicket=0,bundle,scheduled=0,reason,app;
  const text=(id,value)=>{const field=$(id);if(field.textContent!==value)field.textContent=value;};
  const protocol=location.protocol==='https:'||['localhost','127.0.0.1'].includes(location.hostname);
  const usable=sw&&protocol&&number>0;
  const supported=()=>!!usable;
  const newer=()=>!!bundle&&!bundle.failed&&!bundle.missing&&bundle.version>number;
  const setInfo=msg=>{text('offline-explain',msg);};
  // 恢复联网和新缓存接管时会再次核对。还有小记、计时或备份时，保留具体的等待原因。
  function explainUpdate() {
    const warning=$('backup').open&&app.locked();
    setInfo(warning||'现在这页可以继续用，想更新时再打开新版。');
  }
  function state(info) {
    if(info)bundle=info;
    const installed=bundle&&!bundle.failed;
    const pending=newer();
    let status='正在准备离线内容…';
    if (!usable) status='此处仅支持在线使用';
    else if (pending)status='第 '+bundle.version+' 版已备好';
    else if (installed)status=bundle.missing?'还差 '+bundle.missing+' 个文件':'已可离线使用';
    else if (reason || bundle?.failed)status='离线内容尚未备好';
    text('offline-state',status);
    text('offline-version',number?'第 '+number+' 版':'本地预览');
    $('offline-tools').dataset.status=pending?'new':!installed?'wait':bundle.missing?'partial':'ready';
    $('bundle-check').disabled=busy;
    $('bundle-check').hidden=!usable;
    text('bundle-check',busy?'核对中…':pending?'打开新版':installed&&bundle.missing?'补齐文件':'检查更新');
    $('bundle-news').hidden=!pending;
    if(pending)text('bundle-news','新版已备好，点这里打开');
  }
  function ask(worker,repair=false) {
    if (!worker||worker.state!=='activated')return Promise.reject(new Error('应用尚未准备完成'));
    return new Promise((resolve,reject)=>{
      const channel=new MessageChannel();
      const finish=(ok,answer)=>{
        clearTimeout(timer);
        channel.port1.close();
        if(ok)resolve(answer);
        else reject(new Error('未收到缓存状态'));
      };
      const timer=setTimeout(()=>finish(false),repair?26000:4200);
      channel.port1.onmessage=e=>{
        const i=e.data;
        finish(i&&Number.isSafeInteger(i.version)&&(i.failed||
          Number.isSafeInteger(i.total)&&i.total>0&&Number.isSafeInteger(i.missing)&&i.missing>=0),i);
      };
      try { worker.postMessage({type:'bunny-bundle',repair},[channel.port2]); }
      catch { finish(false); }
    });
  }
  function active() {
    return registration?.active?.state==='activated'?registration.active:sw?.controller;
  }
  async function inspect() {
    if (busy||!active())return;
    const ticket=++checkTicket;
    try {
      const info=await ask(active());
      if(ticket===checkTicket&&!busy) {
        const wasPartial=bundle?.missing||bundle?.failed;
        reason='';
        state(info);
        if(newer())explainUpdate();
        else if(info.missing)setInfo('联网后点「补齐文件」即可修复。');
        else if(wasPartial&&!info.failed)setInfo('离线内容已备好。');
      }
    } catch {
      if(ticket===checkTicket&&!busy){ reason='pending';state(); }
    }
  }
  function later(wait=140) {
    clearTimeout(scheduled);
    scheduled=setTimeout(inspect,wait);
  }
  function watch(worker) {
    if(!worker)return;
    worker.addEventListener('statechange',()=>{
      if(worker.state==='activated')later();
      else if(worker.state==='redundant'&&!busy){
        reason='incomplete';
        if(!newer())setInfo(active()?'更新还没完成，先用当前版。':'联网后点「检查更新」重试。');
        state();
      }
    });
  }
  async function register() {
    if(starting)return starting;
    starting=(async()=>{
      const reg=await sw.register('./sw.js',{scope:'./',updateViaCache:'none'});
      if(registration!==reg) {
        registration=reg;
        watch(reg.installing);
        reg.addEventListener('updatefound',()=>watch(reg.installing));
      }
      return reg;
    })();
    try {return await starting;}
    finally {starting=null;}
  }
  async function bounded(task) {
    let timer;
    try {
      return await Promise.race([task,new Promise((_,reject)=>{
        timer=setTimeout(()=>reject(new Error('联网超时')),16500);
      })]);
    } finally {clearTimeout(timer);}
  }
  function liveRegistration() {
    return registration&&(registration.active||registration.waiting||registration.installing)?registration:null;
  }
  function waitInstall(reg) {
    const worker=reg.installing||reg.waiting||reg.active;
    if(!worker)return Promise.resolve(false);
    if(worker.state==='activated')return Promise.resolve(true);
    return new Promise(resolve=>{
      const done=ok=>{
        clearTimeout(timer);worker.removeEventListener('statechange',listen);
        resolve(ok);
      };
      const listen=()=>{
        if(worker.state==='activated')done(true);
        else if(worker.state==='redundant')done(false);
      };
      const timer=setTimeout(()=>done(false),26000);
      worker.addEventListener('statechange',listen);
      listen();
    });
  }
  function reopen() {
    const message=app.locked();
    if(message) {
      if ($('backup').open)setInfo(message);
      else app.note(message,4800);
      return;
    }
    location.reload();
  }
  async function check() {
    if(busy||!usable)return;
    if(newer()) {reopen();return;}
    busy=true;
    ++checkTicket;
    lastCheck=Date.now();
    state();
    setInfo('正在核对离线文件…');
    let updated=false, repaired;
    try {
      if(navigator.onLine!==false) {
        try {
          const existing=liveRegistration();
          const reg=existing||await bounded(register());
          if(existing&&!reg.installing&&!reg.waiting)await bounded(reg.update());
          updated=await waitInstall(reg);
        } catch { /* 仍可检查已安装的那一版。 */ }
      }
      const worker=active();
      repaired=await ask(worker,navigator.onLine!==false);
      reason='';
      bundle=repaired;
      if(newer()) explainUpdate();
      else if(repaired.failed||repaired.missing) setInfo('没有补齐，请检查网络和存储空间后再试。');
      else if(navigator.onLine===false) setInfo('当前离线，联网后可以检查更新。');
      else if(!updated) setInfo('本机离线内容完整。暂时没能确认新版。');
      else setInfo('已核对 '+repaired.total+' 个文件，当前是最新版。');
    } catch {
      reason='unknown';
      setInfo('暂时没能核对，请稍后联网再试。');
    } finally {
      busy=false;
      state();
      if(repaired&&active()&&sw.controller!==active())later(500);
    }
  }

  function bind(options) {
    app=options;
    state();
    if(!usable)return;
    $('bundle-check').onclick=check;
    $('bundle-news').onclick=reopen;
    $('open-backup').addEventListener('click',()=>later());
    $('backup-inputs').addEventListener('input',()=>{
      if(!busy&&newer())explainUpdate();
    });
    sw.addEventListener('controllerchange',()=>later(40));
    const start=async()=>{
      lastCheck=Date.now();
      try {
        await register();
        if(active())later();
      } catch {
        reason='install';
        state();
        if(active())later();
      }
    };
    start();
    function returnToApp() {
      if(document.hidden||busy)return;
      later();
      // 恢复网络或较久后回来，仅检查网页版本，不提交打卡数据。
      if(navigator.onLine!==false&&(!liveRegistration()||Date.now()-lastCheck>=30*60*1000)){
        if(!liveRegistration())start();
        else {
          lastCheck=Date.now();
          registration.update().catch(()=>{});
        }
      }
    }
    window.addEventListener('online',returnToApp);
    document.addEventListener('visibilitychange',returnToApp);
    window.addEventListener('pageshow',e=>{if(e.persisted)returnToApp();});
  }
  return {bind,supported};
})();
