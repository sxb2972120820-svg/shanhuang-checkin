/* 小兔的公园伙伴。扭蛋、花园和相机共用图稿，拍照选择单独留在临时状态。 */
const rabbitFriends=(()=>{
  'use strict';
  const {ids,names,draw}=rabbitFauna;
  const $=id=>document.getElementById(id);
  const reduced=rabbitScenes.motion;
  const dialog=$('friends');
  const cast=['none','bird',...ids];
  const signs={
    bird:'歪头跳近一点',cat:'抬爪洗洗脸',shiba:'摇摇卷尾巴',panda:'嚼一口竹叶',
    duck:'轻拍小翅膀',squirrel:'抱紧小橡果',fox:'躲进尾巴里',capy:'稳住小橘子',
    lamb:'晃一晃铃铛',fawn:'害羞地点点头',otter:'举起小贝壳',penguin:'左右踏小步',hedgehog:'抱成小毛球',
    none:'让小兔自己玩'
  };
  let app, option, context, choosePhoto, homeId;
  const frames=new Map();
  const month=()=>new Date().getMonth()+1;
  const current=()=>app.state.wardrobe;
  const selected=()=>current().guest||'bird';
  // 只有真正打卡时存下来的伙伴才进入日记。旧记录和补打不推测当时的选择。
  const captured=rec=>rec?.look&&!rec.backfilled&&cast.includes(rec.guest)?rec.guest:undefined;
  const met=w=>w.friends||[];

  // 旧版本满衣橱后的每次随机换装都保留。按固定次序补发小伙伴，不写入也不另扣次数。
  function read(w,owned,spent) {
    const archived=Array.isArray(w?.friends)?w.friends:[];
    const friends=[...new Set(archived.filter(id=>ids.includes(id)))];
    const previous=owned.length===outfits.styles.length?Math.min(ids.length,spent-owned.length):0;
    for(const id of ids) {
      if (friends.length>=previous)break;
      if (!friends.includes(id))friends.push(id);
    }
    const guest=w?.guest;
    return {...(friends.length?{friends}:{}),
      ...(guest==='bird'||guest==='none'||friends.includes(guest)?{guest}:{})};
  }
  function reward(w){
    const pool=ids.filter(id=>!met(w).includes(id));
    return pool.length?pool[Math.floor(Math.random()*pool.length)]:null;
  }
  function add(w,id){
    return id?{friends:[...met(w),id]}:{};
  }

  function paint(canvas,id,t=0,m=month()) {
    const g=canvas.getContext('2d');
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,canvas.width,canvas.height);
    canvas.dataset.friend=id;
    if(id==='none') {
      const {shape,pen}=rabbitFlowers.brush(g);
      g.setTransform(canvas.width/100,0,0,canvas.height/92,0,0);
      shape('M19 54Q19 32 36 32C22 -8 52 -7 49 31L54 31C62 -5 85 7 68 35Q88 43 80 65C72 89 15 87 19 54Z','#fffdf5','#ab745f',3.6);
      pen('M39 19L42 28M66 18L62 29','#ffabb6',5);
      pen('M36 52v3M62 52v3M44 61q5 7 10 0','#774945',4.5);
      return;
    }
    const base=canvas.height*.928;
    const size=Math.min(canvas.width*.827,canvas.height*.87);
    const near=canvas.id==='friend-portrait';
    draw(g,id,m,t,canvas.width*.492,base,id==='bird'?size*.84:size,near&&id==='bird');
  }
  function stop(canvas,rest=false) {
    const task=frames.get(canvas);
    if (!task)return;
    cancelAnimationFrame(task.frame);
    frames.delete(canvas);
    if (rest)paint(canvas,task.id);
  }
  function play(canvas,id,paired=false,delay=0) {
    if(!id||id==='none'||document.hidden||frames.has(canvas))return;
    if(reduced.matches) {
      const up=canvas.dataset.staticPose!=='1';
      canvas.dataset.staticPose=up?'1':'0';
      paint(canvas,id,up?1.15:0);
      return;
    }
    const start=performance.now()+delay;
    if(paired)app.respond(id,start);
    const token={id,frame:0};
    frames.set(canvas,token);
    let last=0;
    function tick(now) {
      if(frames.get(canvas)!==token)return;
      const t=(now-start)/1000;
      if (document.hidden||t>=2.72||reduced.matches||!canvas.getClientRects().length||
        (canvas.id==='friend-portrait'&&document.querySelector('dialog[open]'))) {
        stop(canvas,true);
        return;
      }
      if(t>=0&&now-last>=31){paint(canvas,id,t);last=now;}
      token.frame=requestAnimationFrame(tick);
    }
    token.frame=requestAnimationFrame(tick);
  }
  function availability(button) {
    const id=button.dataset.friend,valid=selectable(id);
    button.classList.toggle('waiting',!valid);
    button.setAttribute('aria-label',names[id]+(valid?'':'，还没遇见，可预览'));
  }
  function home() {
    if(dialog.open&&context!=='photo'){
      for(const button of $('friends-list').children)availability(button);
      preview(option);
    }
    const host=$('home-friend'), canvas=$('friend-portrait');
    const id=current().guest;
    if (homeId===id && canvas.dataset.month===String(month()))return;
    stop(canvas);
    homeId=id;
    delete canvas.dataset.staticPose;
    host.hidden=!id||id==='none';
    canvas.dataset.month=String(month());
    if (!host.hidden) {
      paint(canvas,id);
      host.setAttribute('aria-label','逗一逗'+names[id]+'，和小兔互动。在花园换伙伴');
    }
  }
  function cheer(){
    if(!reduced.matches&&!$('home-friend').hidden)play($('friend-portrait'),homeId,false,235);
  }
  function garden(canvas,m,t=0){
    const id=selected();
    canvas.dataset.friend=id;
    if (id==='bird') { rabbitFlowers.visitor(canvas,m,t);return; }
    const g=canvas.getContext('2d');
    g.setTransform(canvas.width/320,0,0,canvas.height/260,0,0);
    g.clearRect(0,0,320,260);
    if (id==='none') return;
    const near=Math.sin(Math.min(1,Math.max(0,t/2.72))*Math.PI)**2;
    draw(g,id,m,t,218-6*near,220,137);
  }
  function reveal(id) {
    const btn=$('prize-friend'),canvas=btn.querySelector('canvas');
    stop(canvas);
    btn.hidden=!id;
    if (id) {
      paint(canvas,id);
      btn.setAttribute('aria-label','看看刚遇见的'+names[id]);
      btn.onclick=()=>open('park',id);
      if(!reduced.matches)play(canvas,id);
    }
  }
  function selectable(id) {
    return context==='photo'||id==='none'||id==='bird'||met(current()).includes(id);
  }
  function preview(id,animate=false){
    option=id;
    const canvas=$('friends-picture');
    stop(canvas);
    if(canvas.width!==470){canvas.width=470;canvas.height=374;}
    paint(canvas,id);
    if(animate&&!reduced.matches)play(canvas,id);
    for (const button of $('friends-list').children) {
      button.setAttribute('aria-pressed',String(button.dataset.friend===id));
    }
    const valid=selectable(id),photo=context==='photo';
    $('friends-preview').disabled=id==='none';
    $('friends-preview').setAttribute('aria-label',id==='none'?'小兔独照':'逗逗'+names[id]);
    $('friends-name').textContent=names[id];
    $('friends-action').textContent=signs[id];
    $('friends-guide').textContent=photo?'这次合照随心选，不会变更公园里的伙伴。':
      met(current()).length===ids.length?'12 位都到齐啦，在花园随时可换。':
      '已遇见 '+met(current()).length+' / '+ids.length+' 位。集齐衣服后，每扭一次遇见一位。';
    if(!valid)$('friends-guide').textContent='集齐 30 套后，扭蛋能遇见新伙伴。现在也可以在手帐里邀请它合照。';
    $('friends-error').textContent='';
    $('friends-choose').textContent=photo?(id==='none'?'只拍小兔':'一起拍照'):
      !valid?'还没遇见':id==='none'?'让小兔自己玩':'一起去公园';
    $('friends-choose').disabled=!valid;
  }

  function open(mode='park',id=selected(),onPhoto) {
    if(dialog.open)return;
    context=mode;
    choosePhoto=onPhoto;
    $('friends-title').textContent=mode==='photo'?'邀请合照':'公园伙伴';
    $('friends-list').replaceChildren();
    const nodes=document.createDocumentFragment();
    for(const entry of cast) {
      const b=document.createElement('button');
      b.type='button';b.dataset.friend=entry;
      availability(b);
      const c=document.createElement('canvas');
      c.width=156;c.height=139;c.setAttribute('aria-hidden','true');
      const label=document.createElement('span');
      label.textContent=entry==='none'?'只要小兔':names[entry];
      b.append(c,label);
      paint(c,entry);
      nodes.append(b);
    }
    $('friends-list').append(nodes);
    dialog.showModal();
    dialog.querySelector('.friends-body').scrollTop=0;
    preview(id);
  }
  function bind(options) {
    app=options;
    $('friends-close').onclick=()=>dialog.close();
    $('friends-preview').onclick=()=>play($('friends-picture'),option);
    $('friends-list').onclick=event=>{
      const button=event.target.closest('button[data-friend]');
      if(button)preview(button.dataset.friend,true);
    };
    $('friends-choose').onclick=()=>{
      if (!dialog.open||!selectable(option))return;
      const callback=choosePhoto;
      if (context==='photo') {
        dialog.close(); callback(option);
      } else if (option===current().guest || app.pick(option)) dialog.close();
    };
    $('garden-friend').onclick=()=>open();
    $('home-friend').onclick=()=>play($('friend-portrait'),homeId,true);
    dialog.addEventListener('close',()=>{
      if (dialog.open)return;
      stop($('friends-picture'));
      for(const icon of dialog.querySelectorAll('canvas'))icon.width=icon.height=1;
      $('friends-list').replaceChildren();
      choosePhoto=null;
    });
    const settle=()=>{for(const item of frames.keys())stop(item,true);};
    document.addEventListener('visibilitychange',settle);
    window.addEventListener('pagehide',settle);
    reduced.addEventListener('change',settle);
  }
  return {bind,read,reward,add,selected,captured,paint,garden,reveal,home,open,cheer};
})();
