/* 花园使用已有的本地打卡日期，过去的月份也能直接翻看。 */
const rabbitGarden=(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const home=$('home-flowers');
  const plots=[home.firstElementChild,$('flower-reflection')];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const flowers=rabbitFlowers;
  const canDraw=typeof Path2D==='function' && !!plots[0].getContext('2d');
  const pad=n=>String(n).padStart(2,'0');
  let last,homeMonth,homeTotal,homeFrame,month,birdFrame,quietPose=false;
  let yearTag='',visible=false;
  function bed(side,growth=1){
    flowers.meadow(plots[side],homeMonth,homeTotal,side,growth);
  }
  function settle(){
    if (homeFrame) {
      cancelAnimationFrame(homeFrame);
      homeFrame=0;
      bed((homeTotal-1)%2);
    }
    if (birdFrame) {
      cancelAnimationFrame(birdFrame);
      birdFrame=0;
      if (visible) rabbitFriends.garden($('garden-bird'),month);
    }
  }

  function refresh(today,days,bloomDate){
    if (!canDraw) return;
    const ym=today.slice(0,7);
    const count=days.filter(key=>key.startsWith(ym)).length;
    const tag=ym+'/'+count;
    if (last===tag) return;
    settle();
    last=tag;
    homeMonth=Number(ym.slice(-2));
    homeTotal=count;
    home.dataset.month=ym;
    home.dataset.count=String(count);
    home.setAttribute('aria-label','小兔的花园，'+homeMonth+' 月'+flowers.names[homeMonth-1]+' '+count+' 枝，打开花园');
    const side=(count-1)%2;
    const animate=count && bloomDate?.startsWith(ym) && !reduced.matches && !document.hidden && !$('journal').open;
    if(!animate){bed(0);bed(1);return;}
    bed(1-side);
    bed(side,0);
    const start=performance.now()+280;
    let painted=0;
    function frame(now){
      if(document.hidden||reduced.matches||document.querySelector('dialog[open]')){settle();return;}
      const t=Math.min(1,(now-start)/920);
      if (t>0 && (now-painted>=31||t===1)){
        // 先伸长花茎，再慢慢展开花瓣，末尾稍稍回落。
        const a=1-Math.pow(1-t,3)+.036*Math.sin(t*t*Math.PI);
        bed(side,a);
        painted=now;
      }
      homeFrame=t<1?requestAnimationFrame(frame):0;
    }
    homeFrame=requestAnimationFrame(frame);
  }

  function visit(){
    if (!visible||birdFrame||document.hidden) return;
    if (rabbitFriends.selected()==='none') { rabbitFriends.open();return; }
    const canvas=$('garden-bird');
    if (reduced.matches) {
      quietPose=!quietPose;
      rabbitFriends.garden(canvas,month,quietPose?1.14:0);
      return;
    }
    const start=performance.now();
    let painted=0;
    function tick(now){
      if (!visible||document.hidden||reduced.matches){settle();return;}
      const t=(now-start)/1000;
      if (now-painted>=25||t>=2.72){
        rabbitFriends.garden(canvas,month,t>=2.72?0:t);
        painted=now;
      }
      birdFrame=t>=2.72?0:requestAnimationFrame(tick);
    }
    birdFrame=requestAnimationFrame(tick);
  }

  function buttons(year,days,today){
    const wrap=$('garden-year');
    const counts=Array(12).fill(0);
    for (const key of days) if (key.startsWith(year+'-')) ++counts[Number(key.slice(5,7))-1];
    if (!wrap.firstElementChild){
      for (const i of flowers.names.keys()){
        const el=document.createElement('button');
        el.type='button';
        el.dataset.bloom=String(i+1);
        const icon=document.createElement('canvas');
        icon.width=icon.height=112;
        icon.setAttribute('aria-hidden','true');
        flowers.stamp(icon,i+1);
        const text=document.createElement('span');
        text.textContent=(i+1)+'月';
        const small=document.createElement('small');
        text.append(small);
        el.append(icon,text);
        wrap.append(el);
      }
    }
    for(const el of wrap.children){
      const m=Number(el.dataset.bloom);
      const n=counts[m-1];
      el.disabled=year+'-'+pad(m)>today.slice(0,7);
      el.setAttribute('aria-pressed',String(m===month));
      el.setAttribute('aria-label',m+' 月，'+flowers.names[m-1]+(el.disabled?'':n?'，'+n+' 枝':'，还没有打卡'));
      el.classList.toggle('in-bloom',!!n);
      el.querySelector('small').textContent=n?' · '+n+'枝':'';
    }
  }
  function open(cursor,days,today){
    settle();
    visible=true;
    quietPose=false;
    yearTag=cursor.slice(0,4);
    month=Number(cursor.slice(5,7));
    const ym=cursor.slice(0,7);
    const n=days.filter(key=>key.startsWith(ym)).length;
    const title=flowers.names[month-1];
    $('bouquet-title').textContent=title+' · '+(n?n+' 枝':'小花苗');
    const vase=$('garden-vase');
    vase.dataset.month=ym;
    vase.dataset.count=String(n);
    const friend=rabbitFriends.selected();
    const action=friend==='none'?'点一下，选一位小伙伴。':'点一下，逗逗'+rabbitFauna.names[friend]+'。';
    $('garden-portrait').setAttribute('aria-label',month+' 月花瓶，'+(n?n+' 枝'+title:title+'花苗')+'。'+action);
    $('garden-friend').querySelector('span').textContent=friend==='none'?'选伙伴':'换伙伴';
    flowers.postcard(vase,month,n);
    rabbitFriends.garden($('garden-bird'),month);
    buttons(yearTag,days,today);
  }
  function close(){
    if (!visible) return;
    visible=false;
    settle();
    for (const id of ['garden-vase','garden-bird']) {
      const canvas=$(id);
      canvas.width=canvas.width;
    }
  }
  function bind({show,page}){
    if (!canDraw) {
      home.hidden=plots[1].hidden=true;
      document.querySelector('#journal-turn [data-span=garden]').hidden=true;
      return;
    }
    // 两侧同一个入口，键盘与读屏只经过一次。
    home.onclick=()=>show();
    plots[1].onclick=()=>home.click();
    $('garden-year').addEventListener('click',e=>{
      const el=e.target.closest('button[data-bloom]');
      if (!el||el.disabled) return;
      const key=yearTag+'-'+pad(el.dataset.bloom)+'-01';
      show(key);
    });
    $('garden-portrait').onclick=visit;
    rabbitDiary.swipe($('garden-card'),page);
    document.addEventListener('visibilitychange',settle);
    window.addEventListener('pagehide',settle);
    reduced.addEventListener('change',settle);
  }
  return {bind,refresh,open,close};
})();
