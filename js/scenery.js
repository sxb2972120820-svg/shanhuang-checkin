/* 公园偏好只属于这台设备。打卡、衣橱、手帐用的风景和拍照都不受影响。 */
const rabbitScenes=(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const root=document.documentElement;
  const storeKey='shanhuang_park_v1';
  const available=['season','rain','balloon','stars','mill','lake'];
  const names=['四季原景','彩虹细雨','云朵热气球','星星灯','风车花田','湖畔白帆'];
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const changes=new EventTarget();
  let reported=media.matches;
  const modal=$('scenery');
  const pictures=[...modal.querySelectorAll('button[data-scene]')];
  const choices={calm:$('still-mode'),silent:$('hide-hello')};
  let memoryOnly=false,ticket=0;
  function read(){
    try{
      const stored=JSON.parse(localStorage.getItem(storeKey));
      if(stored?.v===1&&available.includes(stored.scene))return {
        v:1,scene:stored.scene,calm:stored.calm===true,silent:stored.silent===true
      };
    }catch{/* 禁用本机存储时使用默认的原画。 */}
    return {v:1,scene:'season',calm:false,silent:false};
  }
  let prefs=read();
  const motion={
    get matches(){return prefs.calm||media.matches;},
    addEventListener(type,callback){changes.addEventListener(type,callback);}
  };
  function render(){
    const scene=prefs.scene;
    root.dataset.scenery=scene;
    root.toggleAttribute('data-still',prefs.calm);
    root.toggleAttribute('data-quiet',prefs.silent);
    const title='公园小景，当前'+names[available.indexOf(scene)];
    $('open-scenery').setAttribute('aria-label',$('today-date-label').textContent+'，'+title+'，内有小兔指南');
    for(const el of pictures)el.setAttribute('aria-pressed',String(el.dataset.scene===scene));
    choices.calm.disabled=media.matches;
    choices.calm.setAttribute('aria-checked',String(motion.matches));
    choices.silent.setAttribute('aria-checked',String(prefs.silent));
    $('calm-copy').textContent=media.matches?'系统已开启减少动态效果':'减少动态效果';
    $('scenery-hint').textContent=memoryOnly?'本机暂时无法保存，只在这一页生效。':'保留四季和昼夜变化，设置只存在本机。';
  }
  function change(next){
    const redraw=next.scene!==prefs.scene;
    const adjust=next.calm!==prefs.calm;
    prefs=next;
    render();
    if(adjust)changes.dispatchEvent(new Event('change'));
    if(redraw)parkPainting.repaint();
  }
  function save(data){
    const next={...(memoryOnly?prefs:read()),...data};
    try{
      localStorage.setItem(storeKey,JSON.stringify(next));
      memoryOnly=false;
    }catch{memoryOnly=true;}
    change(next);
  }
  function checkMotion(){
    const next=media.matches;
    if(next===reported)return;
    reported=next;
    render();
    changes.dispatchEvent(new Event('change'));
  }
  function sync(){
    if(document.hidden)return;
    checkMotion();
    if(!memoryOnly)change(read());
  }
  async function previews(){
    if(!modal.open)return;
    const token=++ticket;
    const date=new Date();
    const layer=document.createElement('canvas');
    layer.width=400;layer.height=252;
    const g=layer.getContext('2d');
    try{
      if(!g)return;
      // 天空小景共用底图，风车和湖水则画在路灯后。
      const light=parkPainting.lightAt(date);
      await parkPainting.picture(layer,date,{sky:true});
      if(token!==ticket||!modal.open)return;
      for(const el of pictures){
        const c=el.querySelector('canvas');
        c.width=layer.width;c.height=layer.height;
        const ctx=c.getContext('2d');
        if(!ctx)continue;
        if(rabbitSky.land(el.dataset.scene)){
          await parkPainting.picture(c,date,{sky:true,field:el.dataset.scene});
          if(token!==ticket||!modal.open)return;
          continue;
        }
        ctx.drawImage(layer,0,0);
        ctx.translate(0,-70);
        rabbitSky.paint(ctx,el.dataset.scene,light);
      }
    } catch { /* 网络不完整时仍能通过名称挑选。 */ }
    finally {layer.width=layer.height=1;}
  }
  function open(){
    if(modal.open)return;
    sync();
    modal.showModal();
    modal.scrollTop=0;
    previews();
  }
  $('open-scenery').addEventListener('click',open);
  $('scenery-close').onclick=()=>modal.close();
  modal.addEventListener('click',event=>{
    if(event.target!==modal)return;
    const b=modal.getBoundingClientRect();
    if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom)modal.close();
  });
  // 后台页面可能延后派发 close 事件。跟随 open 属性及时归还缩略图画布。
  new MutationObserver(()=>{
    if(modal.open)return;
    ticket++;
    for(const el of pictures){
      const canvas=el.querySelector('canvas');
      canvas.width=canvas.height=1;
    }
  }).observe(modal,{attributes:true,attributeFilter:['open']});
  for(const el of pictures)el.onclick=()=>save({scene:el.dataset.scene});
  for(const [flag,el] of Object.entries(choices))el.onclick=()=>save({[flag]:!prefs[flag]});
  media.addEventListener('change',checkMotion);
  // 浏览器偶尔会更新媒体查询却漏掉 change。让 CSS 的尺寸变化也通知我们，无需轮询。
  if('ResizeObserver' in window){
    const mark=document.createElement('i');
    mark.id='motion-watch';
    mark.setAttribute('aria-hidden','true');
    document.body.append(mark);
    new ResizeObserver(checkMotion).observe(mark);
  }
  window.addEventListener('focus',checkMotion);
  window.addEventListener('storage',event=>{
    if(event.key!==storeKey&&event.key!==null)return;
    memoryOnly=false;
    sync();
  });
  window.addEventListener('pageshow',sync);
  document.addEventListener('visibilitychange',()=>{
    root.toggleAttribute('data-away',document.hidden);
    if(document.hidden)return;
    sync();
    if(modal.open)previews();
  });
  new MutationObserver(render).observe($('today-date-label'),{childList:true});
  render();
  return {motion,get scene(){return prefs.scene;}};
})();
