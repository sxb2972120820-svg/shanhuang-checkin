/* 试插只在花瓶架上，选定后才在花园和花房照片里换掉旧花瓶。 */
const rabbitShelf=(()=>{
  'use strict';
  const $=id=>document.getElementById('vase-'+id);
  const box=$('box'),grid=$('grid'),art=rabbitPots;
  const openButton=document.getElementById('garden-pot');
  const prize=document.getElementById('prize-vase');
  const vase=document.getElementById('garden-vase');
  const buttons=[];
  let app,choice,fromGarden=false,frame=0,stamp='';
  const wardrobe=()=>app.state.wardrobe;
  const current=()=>app?.state.wardrobe.vase||'bunny';
  const bouquet=()=>{
    if(!fromGarden)return {month:new Date().getMonth()+1,n:7};
    const month=Number(vase.dataset.month?.slice(5));
    return {month:month||new Date().getMonth()+1,n:Number(vase.dataset.count)||0};
  };
  function build(){
    if(buttons.length)return;
    for(const pot of art.all){
      const b=document.createElement('button'),c=document.createElement('canvas');
      b.type='button';b.dataset.vase=pot.id;
      c.width=176;c.height=132;c.setAttribute('aria-hidden','true');
      b.append(c);
      b.addEventListener('click',()=>pick(pot.id));
      buttons.push(b);grid.append(b);
    }
  }
  function paint(){
    frame=0;
    if(!box.open)return;
    const {month,n}=bouquet();
    const c=$('sample'),name=art.find(choice).name;
    c.width=640;c.height=520;
    rabbitFlowers.postcard(c,month,n,false,choice);
    c.dataset.vase=choice;
    c.setAttribute('aria-label',name+'，'+(n?rabbitFlowers.names[month-1]:'小花苗'));
  }
  function pick(id){
    if(!box.open)return;
    const w=wardrobe(),pot=art.find(id)||art.all[0];
    choice=pot.id;
    const {month,n}=bouquet();
    const total=art.free+art.count(w),have=art.owns(w,choice),on=current()===choice;
    const fresh=stamp!==String(month);
    stamp=String(month);
    for(const [i,b] of buttons.entries()){
      const item=art.all[i],locked=i>=total;
      const used=item.id===current();
      if(fresh)art.thumbnail(b.firstChild,item.id,month);
      b.setAttribute('aria-label',item.name+(locked?'，还没收到':used?'，正在用':'，已拥有'));
      b.setAttribute('aria-pressed',String(item.id===choice));
      b.toggleAttribute('data-locked',locked);b.toggleAttribute('data-used',used);
    }
    $('total').textContent=total+' / '+art.all.length;
    $('season').textContent=month+' 月 · '+(n?rabbitFlowers.names[month-1]:'小花苗');
    $('name').textContent=pot.name;
    $('tint').textContent=on?'正在用':have?'已收到':'试一试';
    $('use').disabled=!have;
    $('use').textContent=!have?'还没收到':on?'就用这只':'换这只';
    const number=art.starts()+art.paid.indexOf(pot)+1;
    $('tip').textContent=have?'花园和花房照片一起换，花的数量不变。':
      '集齐皇冠后继续扭蛋，第 '+number+' 次可以收到。';
    $('error').textContent='';
    if(!frame)frame=requestAnimationFrame(paint);
  }
  function open(id,garden){
    if(box.open)return;
    fromGarden=garden;build();
    box.showModal();box.scrollTop=0;pick(id);
  }
  function update(){
    if(app&&box.open)pick(choice);
  }
  function badge(month){
    const id=current();
    if(openButton.dataset.vase!==id||Number(openButton.dataset.month)!==month){
      art.thumbnail(openButton.querySelector('canvas'),id,month);
      openButton.dataset.vase=id;openButton.dataset.month=String(month);
      openButton.setAttribute('aria-label','换花瓶，正在用'+art.find(id).name);
    }
    if(fromGarden)update();
  }
  function reveal(pot){
    prize.hidden=!pot;
    if(!pot){delete prize.dataset.vase;return;}
    prize.dataset.vase=pot.id;
    prize.setAttribute('aria-label','试用新花瓶，'+pot.name);
    art.thumbnail(prize.querySelector('canvas'),pot.id,new Date().getMonth()+1);
  }
  function bind(options){
    app=options;
    openButton.onclick=()=>open(current(),true);
    prize.onclick=()=>{if(!prize.hidden)open(prize.dataset.vase,false)};
    $('close').onclick=()=>box.close();
    $('use').onclick=()=>{
      if(!box.open||!art.owns(wardrobe(),choice))return;
      if(choice===current()||app.select(choice))box.close();
    };
    box.addEventListener('keydown',ev=>{
      if(ev.altKey||ev.ctrlKey||ev.metaKey||ev.shiftKey)return;
      const start=ev.target===box||ev.target===$('title');
      const n=start?buttons.findIndex(b=>b.dataset.vase===choice):buttons.indexOf(ev.target);
      const offset={ArrowLeft:-1,ArrowRight:1,ArrowUp:-5,ArrowDown:5}[ev.key];
      if(n<0||!offset)return;
      ev.preventDefault();
      const b=buttons[(n+offset+buttons.length)%buttons.length];
      b.focus({preventScroll:true});pick(b.dataset.vase);
    });
    box.addEventListener('click',e=>{
      if(e.target!==box)return;
      const r=box.getBoundingClientRect();
      if(e.clientX<r.x||e.clientY<r.y||e.clientX>r.right||e.clientY>r.bottom)box.close();
    });
    box.addEventListener('close',()=>{
      if(box.open)return;
      cancelAnimationFrame(frame);frame=0;fromGarden=false;
      $('sample').width=$('sample').height=1;
      delete $('sample').dataset.vase;
      for(const b of buttons)b.firstChild.width=b.firstChild.height=1;
      grid.replaceChildren();buttons.length=0;stamp='';
    });
  }
  return {current,bind,update,badge,reveal};
})();
