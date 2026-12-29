/* 皇冠盒 · 只在点「戴上这顶」时写回。试戴使用独立的小镜子，不重置公园动作。 */
const rabbitKeepsake=(()=>{
  'use strict';
  const box=document.getElementById('crown-box'),openButton=document.getElementById('open-crowns');
  const prize=document.getElementById('prize-crown');
  const $=key=>document.getElementById('crown-'+key);
  const art=rabbitCrowns,grid=$('grid'),picture=$('picture');
  const cards=[];
  let app,choice,revision=0,waiting,painting=false,last,frame=0;
  const wardrobe=()=>app.state.wardrobe;
  const wearing=()=>wardrobe().crown||'gold';

  async function paint(){
    frame=0;
    if(painting)return;
    painting=true;
    const source=document.createElement('canvas');
    try{
      while(box.open&&waiting){
        const task=waiting;
        waiting=null;
        try {
          source.width=source.height=1079;
          await bunnyLife.portrait(source,task.item,0);
          if(!box.open||task.id!==revision)continue;
          const unit=source.width/719;
          const size=772;
          picture.width=picture.height=size;
          picture.getContext('2d').drawImage(source,136*unit,22*unit,440*unit,440*unit,0,0,size,size);
          picture.dataset.crown=task.item.crown;
          picture.setAttribute('aria-label','试戴'+art.find(task.item.crown).name+'的小兔');
          picture.hidden=false;
          $('mirror').setAttribute('aria-busy','false');
        }catch{
          if(!box.open||task.id!==revision)continue;
          picture.hidden=true;
          $('mirror').setAttribute('aria-busy','false');
          $('error').textContent='试戴图还没准备好，点皇冠可以再试。';
        }
      }
    }finally{
      source.width=source.height=1;
      painting=false;
    }
  }
  function build(){
    if(cards.length)return;
    for(const gem of art.all){
      const b=document.createElement('button');
      b.type='button';
      b.dataset.crown=gem.id;
      const canvas=document.createElement('canvas');
      canvas.width=156;canvas.height=117;
      canvas.setAttribute('aria-hidden','true');
      const keyhole=document.createElement('i');
      keyhole.setAttribute('aria-hidden','true');
      b.append(canvas,keyhole);
      b.style.setProperty('--jewel',gem.paper);
      art.paint(canvas,gem.id);
      b.onclick=()=>pick(gem.id);
      grid.append(b);
      cards.push(b);
    }
  }
  function pick(id){
    const gem=art.find(id);
    if(!gem||!box.open)return;
    choice=id;
    const w=wardrobe(),have=art.owns(w,id),on=wearing()===id;
    $('name').textContent=gem.name;
    $('mirror').style.setProperty('--jewel',gem.paper);
    $('mirror').setAttribute('aria-busy','true');
    art.paint($('sample'),id);
    for(const b of cards){
      const design=art.find(b.dataset.crown);
      const got=art.owns(w,design.id);
      b.setAttribute('aria-pressed',String(design.id===id));
      b.classList.toggle('locked',!got);
      b.setAttribute('aria-label',design.name+(got?(design.id===wearing()?'，正在戴':''):'，试戴'));
    }
    $('total').textContent=(art.free+art.count(w))+' / '+art.all.length;
    const next=art.next(w);
    $('tip').textContent=have?(on?'正在戴这顶，点其他皇冠试戴。':'试戴不消耗扭蛋次数。'):
      next?.id===id?'下次扭蛋，就会收到这顶。':
      next?'继续扭蛋，每次会送一顶新皇冠。':'衣服、伙伴和印章集齐后，扭蛋还会送皇冠。';
    $('use').disabled=!have;
    $('use').textContent=!have?'还没收到':on?'戴好啦':'戴上这顶';
    $('error').textContent='';
    waiting={id:++revision,item:{...app.wearingItem(),crown:id}};
    if(!frame&&!painting)frame=requestAnimationFrame(paint);
  }
  function open(id){
    if(box.open)return;
    build();
    picture.hidden=true;
    box.showModal();
    box.scrollTop=0;
    pick(id);
  }
  function update(){
    if(!app)return;
    const id=wearing();
    if(last!==id){
      const simple=id==='gold';
      openButton.querySelector('svg').style.display=simple?'':'none';
      $('badge').hidden=simple;
      if(!simple)art.paint($('badge'),id);
      openButton.dataset.crown=id;
      last=id;
    }
    if(box.open)pick(choice);
  }
  function reveal(gem){
    prize.hidden=!gem;
    if(!gem){delete prize.dataset.crown;return;}
    prize.dataset.crown=gem.id;
    prize.setAttribute('aria-label','试戴新皇冠，'+gem.name);
    prize.style.setProperty('--jewel',gem.paper);
    art.paint(prize.querySelector('canvas'),gem.id);
  }
  function bind(options){
    app=options;
    openButton.onclick=()=>open(wearing());
    prize.onclick=()=>{if(!prize.hidden)open(prize.dataset.crown);};
    $('use').onclick=()=>{
      if(!box.open||!art.owns(wardrobe(),choice))return;
      if(choice===wearing()||app.select(choice))box.close();
    };
    $('close').onclick=()=>box.close();
    grid.addEventListener('keydown',event=>{
      const n=cards.indexOf(event.target);
      const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-5,ArrowDown:5}[event.key];
      if(n<0||!d)return;
      event.preventDefault();
      const b=cards[(n+d+cards.length)%cards.length];
      b.focus({preventScroll:true});pick(b.dataset.crown);
    });
    box.addEventListener('click',event=>{
      if(event.target!==box)return;
      const r=box.getBoundingClientRect();
      if(event.clientX<r.x||event.clientY<r.y||event.clientX>r.right||event.clientY>r.bottom)box.close();
    });
    box.addEventListener('close',()=>{
      if(box.open)return;
      ++revision;waiting=null;
      cancelAnimationFrame(frame);frame=0;
      picture.width=picture.height=1;delete picture.dataset.crown;
      for(const b of cards)b.firstChild.width=b.firstChild.height=1;
      grid.replaceChildren();cards.length=0;
      $('mirror').setAttribute('aria-busy','false');
    });
    update();
  }
  return {bind,update,reveal,open:()=>open(wearing())};
})();
