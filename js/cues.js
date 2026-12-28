/* 陪练的两颗小木扣。只在这一轮、前台打开的计时面板里按需发声。 */
function rabbitCues(read) {
  'use strict';
  const panel=document.getElementById('coach'), button=document.getElementById('coach-sound');
  const note=document.getElementById('coach-sound-note');
  let Context, current=null, notice;
  try { Context=window.AudioContext||window.webkitAudioContext; } catch {}
  if(typeof Context!=='function')return {sync(){}};
  const unavailable='提示音暂不可用';
  const visible=()=>panel.open&&!document.hidden;
  function show(text){
    clearTimeout(notice);
    note.textContent=text;
    if(text)notice=setTimeout(()=>{note.textContent='';},2400);
  }
  function off(text=''){
    const cue=current;
    current=null;
    if(cue){
      clearTimeout(cue.limit);
      const audio=cue.audio;
      try{audio.onstatechange=null;}catch{}
      for(const sound of cue.playing){
        try{sound.stop();sound.disconnect();}catch{}
      }
      try{audio.close()?.catch(()=>{});}catch{}
    }
    button.removeAttribute('aria-busy');
    button.setAttribute('aria-pressed','false');
    show(text);
  }

  // 让一小撮白噪声通过两层滤波，敲击声有软边，不加载或录制任何音频。
  function wood(audio,soft){
    const rate=audio.sampleRate;
    const buffer=audio.createBuffer(1,Math.ceil(rate*.145),rate);
    const out=buffer.getChannelData(0);
    const k=2*Math.sin(Math.PI*Math.min(.12,(soft?865:1390)/rate));
    const h=2*Math.sin(Math.PI*Math.min(.18,(soft?1930:2740)/rate));
    let seed=25851,lo=0,rim=0,air=0,edge=0,peak=0;
    for(let i=0;i<out.length;i++){
      seed=Math.imul(seed,1664525)+1013904223|0;
      const t=i/rate,noise=seed/2147483648;
      lo+=k*rim;
      rim+=k*(noise-lo-.17*rim);
      air+=h*edge;
      edge+=h*(noise-air-.41*edge);
      const shape=(1-Math.exp(-t*970))*Math.exp(-t*36)*Math.min(1,(out.length-i-1)/(.018*rate));
      out[i]=shape*(rim+.28*edge*Math.exp(-t*84));
      peak=Math.max(peak,Math.abs(out[i]));
    }
    const volume=(soft ? .31 : .35)/Math.max(peak,.001);
    for(let i=0;i<out.length;i++)out[i]*=volume;
    return buffer;
  }
  function knock(cue,soft,delay=0){
    try{
      const a=cue.audio;
      if(a.state!=='running')throw new Error();
      const sound=a.createBufferSource();
      sound.buffer=cue.wood[+soft];
      sound.connect(a.destination);
      cue.playing.add(sound);
      sound.onended=()=>{cue.playing.delete(sound);sound.disconnect();};
      sound.start(a.currentTime+delay);
      return true;
    }catch{
      off(unavailable);
      return false;
    }
  }
  function until(s,info){
    if(info.ready)return s.since;
    return s.since-s.base+info.ms+(info.group?.left??(s.goal-info.ms));
  }
  function allowed(s,info){
    return visible()&&info.phase==='running'&&(s?.goal>0||!!info.ready);
  }
  async function toggle(){
    if(current){off('提示音已关');return;}
    const first=read();
    if(!allowed(first.session,first.info))return;
    let cue;
    try {
      const audio=new Context();
      current=cue={audio,playing:new Set(),raw:first.raw,ready:false,played:0};
      button.setAttribute('aria-busy','true');
      cue.limit=setTimeout(()=>{if(cue===current)off(unavailable);},2600);
      // resume 必须紧接开关的手势。暂停、收起或另一页改表后，旧请求不能重新打开声音。
      if(audio.state!=='running')await audio.resume();
      if(current!==cue)return;
      clearTimeout(cue.limit);
      if(audio.state!=='running'){off(unavailable);return;}
      const {session:s,info,raw}=read();
      if(!allowed(s,info)||raw!==cue.raw){off();return;}
      cue.wood=[wood(audio,false),wood(audio,true)];
      const plan=s.interval;
      cue.switches=plan&&plan.rounds>1&&plan.work>=4&&(!plan.rest||plan.rest>=4);
      cue.due=until(s,info);
      cue.intro=!!info.ready;
      cue.ready=true;
      audio.onstatechange=()=>{
        if(cue===current&&audio.state!=='running')off(visible()?'提示音已关':'');
      };
      button.removeAttribute('aria-busy');
      button.setAttribute('aria-pressed','true');
      if(info.ready)show(!s.goal?'开始时轻响一下':cue.switches?'开练、换组和结束':'开练和结束时响');
      else show(cue.switches?'换组和结束时轻响':'结束时轻响两下');
      if(cue.due-Date.now()>1050)knock(cue,true);
    } catch {
      if(!cue||current===cue)off(unavailable);
    }
  }
  // 复用计时器的时钟。只认本次正常跳秒抵达的下一处边界，恢复页面时不补响。
  function sync(s,info,raw,tick=false){
    const hide=!allowed(s,info);
    if(button.hidden!==hide)button.hidden=hide;
    const cue=current;
    if(!cue){if(hide&&note.textContent)show('');return;}
    if(!visible()||cue.raw!==raw){off();return;}
    if(cue.ending)return;
    const done=info.phase==='review'&&info.full;
    const begin=cue.intro&&info.phase==='running'&&!info.ready;
    const at=Date.now(),due=cue.due;
    if(cue.ready&&tick&&(!hide||done||begin)&&due>cue.played&&at>=due&&at-due<1200){
      cue.played=due;
      if(done){
        if(!knock(cue,false)||!knock(cue,false,.155))return;
        cue.ending=true;
        show('');
        cue.limit=setTimeout(()=>{if(cue===current)off();},470);
        return;
      }
      if(begin){
        if(!knock(cue,false))return;
        if(!s.goal){
          cue.ending=true;
          show('');
          cue.limit=setTimeout(()=>{if(cue===current)off();},330);
          return;
        }
      }else if(cue.switches&&!knock(cue,info.group.step==='rest'))return;
    }
    if(hide){off();return;}
    if(cue.ready){
      cue.due=until(s,info);
      cue.intro=!!info.ready;
    }
  }
  button.onclick=toggle;
  new MutationObserver(changes=>{
    if(changes.some(change=>change.oldValue!==null))off();
  }).observe(panel,{attributes:true,attributeFilter:['open'],attributeOldValue:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)off();});
  window.addEventListener('pagehide',()=>off());
  // 本页选择提前开练或跳过休息，沿用已打开的提示音。另一页更新时仍照常关闭。
  function startNow(before,after){
    if(current&&current.raw===before)current.raw=after;
  }
  return {sync,startNow};
}
